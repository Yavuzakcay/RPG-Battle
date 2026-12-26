/**
 * Görev EFEKT-BAGLA-1: canavar efekt bağlamalarının (data/canavar-efekt.json) gerçek motordan doğrulanması. Her bağlama anahtarı
 * için onu kullanan bir yaratık motorla oynatılır (saldırı, yetenek, efsanevi eylem, tur başı ve komut sonu kancaları, tepkiler) ve
 * `fxShots`/`groundFx` çıktısında beklenen efektin çizildiği denetlenir. Yalnız `scripts/canavar-efekt-dogrula.ts` ve testler içe aktarır.
 */
import canavarEfekt from '../../../data/canavar-efekt.json';
import kagitData from '../../../data/kagit-dusmanlar.json';
import { applyEvents, execute, startBattle } from '../../battle';
import { legendaryEvents, legendaryOf } from '../../battle/boss';
import { combatantFromMonster } from '../../battle/create';
import { mk, sword } from '../../battle/fixtures';
import { abilitiesOf } from '../../battle/monsterAbilities';
import { afterStepEvents, commandEndHookEvents, turnStartHookEvents } from '../../battle/turnHooks';
import type { BattleEvent, BattleState, Combatant, Command } from '../../battle/types';
import { sheetFoeCombatant } from '../../app/sheetFoe';
import { getMonster, katalogMonsters, monsters } from '../../data';
import { seededRng } from '../../rules/dice';
import { areaHexes } from '../../rules/area';
import type { Offset } from '../../rules/hex';
import { FX, fxShots, groundFx, NEFES } from './fxPlan';
import { M } from './monsterFx';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const GM = { playerId: 'gm', isGm: true };
const P1 = { playerId: 'p1', isGm: false };
const o = (col: number, row: number): Offset => ({ col, row });
const fill = (ch: string) => Array.from({ length: 21 }, () => ch.repeat(31));
const kagit = (kagitData as unknown as { kagitlar: Record<string, { sheet: Any }> }).kagitlar;
/** `taban:<canavar>:<silah>`: canavar tabanlı, imza silahlı kâğıt boss (Mahşer kadrosu; kendi kaydı gelmeden denenebilsin). */
const sheetOf = (id: string): Any => { const [k, a, silah] = id.split(':'); return k === 'taban' ? { ...kagit.tarvok!.sheet, bossProfili: { canavarTabani: { kimlik: a, ...(silah ? { silah } : {}) } } } : k === 'kagit' ? kagit[a!]!.sheet : undefined; };

export interface FieldOpts { pos?: Record<string, Offset>; tile?: string; hero?: Partial<Combatant>; boss?: Partial<Combatant>; prep?: (s: BattleState) => BattleState; order?: string[];
  /** `start_battle` komutu da çalışsın (savaş başı imza kurulumu: kılık, kopya, saklı baş, kıvrım, kalp). */
  setup?: boolean; /** Çok altıgenli gövde kapalı (çekme gibi uzaklık isteyen eylemler). */ single?: boolean }
/** Yaratık (`D`) düz bir 31×21 alanda üç kahramana (A bitişik, B yakın, C uzak) karşı, D'nin turunda. */
export function monsterField(id: string, opts: FieldOpts = {}): BattleState {
  const base = sheetOf(id) ? sheetFoeCombatant(sheetOf(id), { id: 'D' }) : combatantFromMonster(getMonster(id), { id: 'D' });
  const low = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
  const hero = (k: string) => mk(k, { ownerId: 'p1', ac: 1, hp: 3000, maxHp: 3000, level: 10, saves: low, speed: 30, weaponOptions: [{ ...sword, attackBonus: 40, weaponId: 'longsword' }] as Any, ...opts.hero });
  const D = { ...base, id: 'D', initiativeBonus: 90, ...opts.boss } as Combatant;
  const st = startBattle('dogrula', 'd-z-zemin', [D, hero('A'), hero('B'), hero('C'), mk('E', { side: 'enemies', hp: 10, maxHp: 200, ac: 1 })], seededRng(3), { map: { id: 'volkan', variantId: undefined } } as Any).state;
  const pos: Record<string, Offset> = { D: o(15, 10), A: o(16, 10), B: o(17, 10), C: o(20, 10), E: o(0, 20), ...opts.pos };
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([k, c]) => [k, pos[k] ? { ...c, pos: pos[k]!, movementUsed: 0 } : c]));
  let s = { ...st, combatants,
    map: { ...st.map!, tiles: fill(opts.tile ?? '.'), heights: undefined, ramps: undefined, objects: [], zones: (st.map!.zones ?? []).filter((z) => z.anchorId) } } as BattleState;
  if (opts.single) s = { ...s, multiHex: false } as BattleState;
  if (opts.setup) { const r = execute(s, { type: 'start_battle' }, GM, seededRng(3)); if (!r.ok) throw new Error(r.error); s = r.state; }
  const first = ['D', 'A', 'B', 'C', 'E'];
  s = { ...s, status: 'active', order: opts.order ?? [...first, ...s.order.filter((x) => !first.includes(x))], turnIndex: 0, round: 2 } as BattleState;
  return opts.prep ? opts.prep(s) : s;
}

/** Çizilen efektler: tek seferlikler (bağ çizgisi `bag`), sonra yeni kalıcı doku/auralar (`zemin:<sprite>`). */
export function drawn(before: BattleState, events: BattleEvent[]): string[] {
  const shots = fxShots(events, before).map((s) => (s.link ? 'bag' : s.sprite.id));
  let after: BattleState;
  try { after = applyEvents(before, events); } catch { return shots; }
  const keys = (g: ReturnType<typeof groundFx>) => [...g.auras, ...g.walls, ...g.patches];
  const old = new Set(keys(groundFx(before)).map((x) => x.key));
  return [...new Set([...shots, ...keys(groundFx(after)).filter((x) => !old.has(x.key)).map((x) => `zemin:${x.sprite.id}`)])];
}

type Run = (s: BattleState, seed: number) => BattleEvent[] | null;
const near: FieldOpts[] = [
  {}, { pos: { A: o(17, 10), B: o(18, 10) } }, { pos: { A: o(18, 10), B: o(19, 10) } }, { pos: { A: o(19, 10), B: o(19, 11) } }, { pos: { A: o(21, 10), B: o(21, 11), C: o(22, 10) } },
  { prep: (s) => ({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, grapple: { by: 'D', escapeDc: 30, restrained: false }, conditions: ['Grappled'] } } }) as BattleState },
  { prep: (s) => ({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, conditions: ['Restrained', 'Poisoned', 'Frightened'] } } }) as BattleState }, { tile: 'w' },
  { hero: { size: 'T' } as Partial<Combatant> }, { pos: { A: o(20, 10), B: o(21, 10), C: o(22, 10) } }, { single: true }, { single: true, pos: { A: o(20, 10), B: o(21, 10), C: o(22, 10) } },
];
export interface Proof { key: string; ok: boolean; how: string; /** Bağlama hazır, eylem (ya da kipi) henüz oyunda yok; hata değil. */ bekliyor?: true }
/** Beklenen efektlerin hepsi çizilene dek düzen ve tohum dener. */
export function prove(key: string, id: string, what: string, want: string[], run: Run, fields: FieldOpts[] = near): Proof {
  let last = '';
  for (const f of fields) for (const seed of [11, 12, 13]) {
    try {
      const s = monsterField(id, f);
      const ev = run(s, seed);
      if (!ev?.length) continue;
      const got = drawn(s, ev);
      last = got.join('+');
      if (want.every((w) => got.includes(w))) return { key, ok: true, how: `${id} / ${what}: ${want.join(' + ')}` };
    } catch (x) { last = String(x).slice(0, 120); }
  }
  return { key, ok: false, how: `${id} / ${what}: beklenen ${want.join(' + ')}, çizilen ${last || 'yok'}` };
}

const cmd = (s: BattleState, c: Any, seed: number): BattleEvent[] | null => { const r = execute(s, c as Command, ['A', 'B', 'C'].includes(c.actorId) || s.combatants[c.actorId]?.ownerId === 'p1' ? P1 : GM, seededRng(seed)); return r.ok ? r.events : null; };
const aims = (s: BattleState): Any[] => [{ targetId: 'A' }, { targetId: 'A', targetHex: s.combatants.A!.pos }, { targetId: 'C' }, { targetId: 'C', targetHex: s.combatants.C!.pos }, { targetId: 'D' }];
/** `sekil`: aynı adlı iki kipten (ışın / koni) alanı bu şekilde olan. */
export const attackRun = (name: string, sekil?: keyof typeof SEKIL): Run => (s, seed) => {
  const i = (s.combatants.D!.attacks ?? []).findIndex((a) => a.name === name && (!sekil || a.area?.shape === SEKIL[sekil]));
  for (const t of aims(s)) { const ev = i >= 0 ? cmd(s, { type: 'monster_attack', actorId: 'D', attackIndex: i, ...t }, seed) : null; if (ev) return ev; }
  return null;
};
export const abilityRun = (en: string): Run => (s, seed) => {
  const a = abilitiesOf(s, s.combatants.D!).find((x) => x.en === en) as Any;
  if (!a) return null;
  const opts = a.kind === 'resize' ? ['M', 'H'] : a.grant?.length > 1 ? a.grant : a.spells?.length > 1 ? a.spells : [undefined];
  for (const option of opts) for (const t of [{}, ...aims(s), { targetId: 'E' }]) { const ev = cmd(s, { type: 'monster_ability', actorId: 'D', abilityId: a.id, ...(option ? { option } : {}), ...t }, seed); if (ev) return ev; }
  return null;
};
export const legendRun = (en: string): Run => (s, seed) => {
  const D = s.combatants.D!;
  const spec = legendaryOf(s, D); const a = spec?.actions.find((x) => x.en === en);
  if (!spec || !a) return null;
  const x = { ...s, turnIndex: 1, combatants: { ...s.combatants, D: { ...D, legendaryUsed: spec.actions.filter((z) => z.id !== a.id && z.oncePerTurn).map((z) => z.id),
    effects: [...(D.effects ?? []), { id: 'first', name: 'x', sourceId: 'D', k109: { legendFirst: a.id } }] } } } as BattleState;
  const ev = legendaryEvents(x, 'A', seededRng(seed));
  const i = ev.findIndex((e) => e.type === 'legendary_used' && e.actorId === 'D');
  return i >= 0 && (ev[i] as Any).actionId === a.id ? ev.slice(i) : null;
};
const hurt = (s: BattleState, hp: (c: Combatant) => number): BattleState => ({ ...s, combatants: { ...s.combatants, D: { ...s.combatants.D!, hp: hp(s.combatants.D!) } } });
export const phaseRun: Run = (s, seed) => commandEndHookEvents(s, hurt(s, (c) => Math.max(1, Math.floor(c.maxHp * 0.3))), [], { type: 'end_turn', actorId: 'D' } as Command, seededRng(seed), applyEvents as Any);
const turnRun: Run = (s, seed) => turnStartHookEvents(s, 'D', seededRng(seed), applyEvents as Any);
const melee = { ...sword, attackBonus: 40, weaponId: 'longsword' } as Any;
const bow = { ...sword, label: 'Longbow', ranged: true, range: [150, 600], attackBonus: 40, weaponId: 'longbow', damageType: 'piercing' } as Any;
export const heroHit = (option: Any = melee): Run => (s, seed) => cmd({ ...s, turnIndex: 1 }, { type: 'attack', actorId: 'A', targetId: 'D', option }, seed);
const heroSpell: Run = (s, seed) => cmd({ ...s, turnIndex: 1 }, { type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', slotLevel: 0, targetId: 'D' }, seed);
const caster = { spellNames: ['Fire Bolt'], spellAttack: 5, spellSaveDc: 20, spellMod: 5 } as Any;
const away = { A: o(19, 10) };
const endHook = (events: (s: BattleState) => BattleEvent[], c: Any): Run => (s, seed) => { const ev = events(s); return [...ev, ...commandEndHookEvents(s, applyEvents(s, ev), ev, c as Command, seededRng(seed), applyEvents as Any)]; };
const patch = (id: string, p: Partial<Combatant>) => (s: BattleState): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...s.combatants[id]!, ...p } } });
/** Kâğıt bossun paket özelliğini (eşya gücü) düğmesiyle kullanır. */
const featureRun = (ad: string): Run => (s, seed) => {
  const D = s.combatants.D!;
  for (const f of paketFeatures(D).filter((x) => x.ad.includes(ad))) for (const t of [{}, ...aims(s), { to: s.combatants.A!.pos }, { to: s.combatants.C!.pos }]) {
    const ev = cmd(s, { type: 'use_feature', actorId: 'D', feature: f.key, ...t }, seed); if (ev) return ev;
  }
  return null;
};
const paketFeatures = (c: Combatant): Array<{ key: string; ad: string }> => (c.features ?? []).filter((f) => f.effect?.kind === 'paket').map((f) => ({ key: f.key, ad: f.name }));

const imza = [['Toprak Asası', 'earthen-staff'], ['Yakamoz Orağı', 'moonglade-sickle'], ['Şefkat Eli', 'hand-of-mercy'], ['Şafak Çekici', 'dawnhammer'], ['Medcezir Mızrağı', 'tidal-spear'], ['Kar Yemini', 'oath-of-snow'], ['Serdengeçti Yatağanı', 'vanguard-yatagan']] as const;
/** Kâğıt bossun imza silahı: canavar saldırısı satırından ya da silah seçeneğinden. */
const weaponRun = (ad: string): Run => (s, seed) => {
  const ev = attackRun(ad)(s, seed); if (ev) return ev;
  const w = s.combatants.D!.weaponOptions.find((x) => x.label === ad);
  return w ? cmd(s, { type: 'attack', actorId: 'D', targetId: 'A', option: w }, seed) : null;
};

/** Kendi sahnesi gereken bağlamalar (tepki, kanca, tur başı, biçim). */
type Special = [key: string, id: string, what: string, want: string[], run: Run, fields?: FieldOpts[]];
const SPECIAL: Special[] = [
  // Hazır yaratıklarda yalnız nefeste görülen türler: Game Master'ın özel canavarı gibi menzilli saldırıyla.
  ...(['cold', 'acid'] as const).map((t): Special => [`mermi:${t}`, 'manticore', `özel canavar, menzilli ${t} saldırısı`, [M.mermi[t]!.sprite!], attackRun('Tail Spike'),
    [{ pos: away, prep: (s) => patch('D', { attacks: s.combatants.D!.attacks!.map((a) => ({ ...a, damageType: t })) as Any })(s) }]]),
  ['faz', 'cimbombom', 'faz geçişi', ['faz-patlama'], phaseRun],
  ['zemin:k109:faz:Kör Güneş Işığı', 'lightaur', 'Kör Güneş Işığı', ['zemin:zemin-gunisigi'], phaseRun],
  ['zemin:k109:faz:Erime Gölü', 'hydraxe', 'Erime Gölü', ['zemin:zemin-yag'], phaseRun],
  ['eylem:Frozen Dread', 'gammawyrm', 'Frozen Dread (tur başı)', ['circle-of-death'], turnRun],
  ['gunluk:Ferman — ', 'cursed-judge', 'Edict ilanı', ['ferman-tomar'], turnRun],
  ['gunluk:mobilyalar saldırıyor', 'han-i-yagma', 'Living Inn', ['carpma-enkaz'], turnRun],
  ['gunluk:Lightless — ', 'zulmet', 'Lightless', ['zemin-kara-halka'], turnRun, [{ prep: patch('A', { effects: [{ id: 'isik', name: 'Light', sourceId: 'A', light: 4 }] as Any }) }]],
  ['gunluk:Old Friend — ', 'yar-i-kadim', 'Old Friend (maske düşer)', ['donusum-flas'], turnRun, [{ setup: true }, { setup: true, hero: { skills: { insight: 40 } } as Any }]],
  ['ortu', 'deltlet', 'Storm Veil (ıskalayan menzilli saldırı)', ['kalkan-kure'], heroHit({ ...bow, attackBonus: -30 }), [{ pos: away }]],
  ['diken', 'quill-pard', 'Quills', ['zemin-dikenli'], heroHit()],
  ['yansima', 'sigmlet', 'Prism Ward', ['shatter'], heroSpell, [{ hero: { ...caster, spellAttack: 40 }, pos: away }]],
  ['gunluk:Spell-Reflecting Crystal Shell', 'dragon-of-hexonia-a', 'Spell-Reflecting Crystal Shell', ['shatter'],
    (s, seed) => cmd({ ...s, turnIndex: 1 }, { type: 'cast_spell', actorId: 'A', spellName: 'Levitate', slotLevel: 2, targetId: 'D' }, seed), [{ hero: { ...caster, spellNames: ['Levitate'], spellSlots: [4, 3], spellSaveDc: 1 }, pos: away, boss: { traitTurns: { 'k109:negate': 'r2' } } as Any }]],
  ['gunluk:Out-of-Time Storm', 'dragon-of-hexonia-a', 'Out-of-Time Storm', ['zaman-kadran'], heroHit()],
  ["eylem:Stone's Endurance", 'kagit:tarvok', "Stone's Endurance", ['koruma-kalkan'], heroHit()],
  ['eylem:Kaya Yankısı', 'kagit:tarvok', 'Kaya Yankısı', ['alan-ses'], heroHit()],
  ['gunluk:Rebirth from Ashes — Supernova!', 'kozmik-anka', 'Supernova', ['alan-supernova'], heroHit(), [{ boss: { hp: 1 } }]],
  ['gunluk:küllerinden doğuyor', 'kozmik-anka', 'Hatching (Ember Egg)', ['shatter'], (s, seed) => {
    const egg = Object.values(s.combatants).find((c) => c.name.startsWith('Ember Egg'));
    return egg ? turnStartHookEvents(s, egg.id, seededRng(seed), applyEvents as Any) : null;
  }, [{ boss: { hp: 1 }, prep: (s) => applyEvents(s, cmd({ ...s, turnIndex: 1 }, { type: 'attack', actorId: 'A', targetId: 'D', option: melee }, 11) ?? []) }]],
  ['gunluk:(Hidden Head)', 'cursed-executioner', 'Hidden Head', ['cagir-ruh'], (s, seed) => turnStartHookEvents(s, 'D-bas', seededRng(seed), applyEvents as Any), [{ setup: true, prep: patch('D', { hp: 0, life: 'dead' }) }]],
  ['gunluk:(Kidnap)', 'snatcher', 'Kidnap', ['isinlan-cikis'], endHook(() => [], { type: 'end_turn', actorId: 'D' }), [{ pos: { D: o(0, 10), A: o(1, 10) }, prep: patch('A', { civilian: true, grapple: { by: 'D', escapeDc: 13, restrained: false } }) }]],
  ['gunluk:Adhesive Hide', 'lake-horse', 'Adhesive Hide: Touch', ['ag'], heroHit()],
  ['gunluk:Edict (', 'cursed-judge', 'Edict cezası', ['ferman-tomar'],
    (s, seed) => cmd({ ...s, turnIndex: 1 }, { type: 'cast_spell', actorId: 'A', spellName: 'Bane', slotLevel: 1, targetId: 'D' }, seed), [{ hero: { ...caster, spellNames: ['Bane'], spellSlots: [4] }, prep: (s) => { const n = applyEvents(s, turnStartHookEvents(s, 'D', seededRng(1), applyEvents as Any)); return n; } }]],
  ['kilik', 'scarecrow', 'False Appearance (açığa çıkar)', ['donusum-flas'], attackRun('Sickle'), [{ setup: true }]],
  ['etkiKimligi:yeni:kopya', 'nazire', 'Mirror Copy', ['donusum-flas'], (s) => { const r = execute({ ...s, status: 'setup' } as BattleState, { type: 'start_battle' }, GM, seededRng(3)); return r.ok ? r.events : null; }, [{}]],
  ['etkiKimligi:yeni:ferman', 'cursed-judge', 'Edict', ['ferman-tomar'], turnRun],
  ['etkiKimligi:gem130:gorunmez', 'sigmlet', 'Crystal Invisibility', ['rozet-gorunmezlik'], abilityRun('Crystal Invisibility')],
  ['etkiKimligi:gem130:sig', 'omeglet', 'Burrow In (sığ)', ['alan-toprak'], abilityRun('Burrow In')],
  ['kazma', 'omegadrake', 'Burrow In (derin)', ['alan-toprak'], abilityRun('Burrow In')],
  ['kazma:yuruyus', 'omegyr', 'Earth Bending (yer altında yürüyüş)', ['alan-toprak'], (s, seed) => cmd(s, { type: 'move', actorId: 'D', to: o(11, 10) }, seed), [{ prep: (s) => applyEvents(s, abilityRun('Burrow In')(s, 11) ?? []) }]],
  ['yukselme', 'deltawyrm', 'Soar', ['yukselen-toz'], abilityRun('Soar')],
  ['dalis', 'alphawyrm', 'Deep Dive', ['alan-su'], (s, seed) => cmd(s, { type: 'dive', actorId: 'D' }, seed),
    [{ tile: 'w', prep: (s) => applyEvents(s, attackRun('Bite')(s, 11) ?? []) }]],
  ['dalisVurus', 'deltawyrm', 'Dalış (alçalışta vuruş)', ['carpma-sok'], attackRun('Bite'), [{ prep: (s) => patch('D', { effects: [...(s.combatants.D!.effects ?? []), { id: 'gem131:dalis:D', name: 'Dalış', sourceId: 'D' }] as Any })(s) }]],
  ['yutma', 'mire-catfish', 'Swallow', ['yutma-agiz'], attackRun('Bite'), [{ prep: patch('A', { size: 'T', grapple: { by: 'D', escapeDc: 30, restrained: true }, conditions: ['Grappled', 'Restrained'] } as Any) }, { hero: { size: 'S' } as Any }]],
  ['zihin', 'kagit:mora', 'Zihin Bükücü (zihin atlama)', ['emme-akis', 'donusum-flas'], (s, seed) => cmd(s, { type: 'mind_jump', actorId: 'D' }, seed)],
  ['cekim', 'kongark', 'Gravity Pull', ['bag', 'emme-akis'], abilityRun('Gravity Pull'), [{ single: true, pos: { A: o(20, 10), B: o(28, 10), C: o(28, 11) }, prep: patch('A', { conditions: ['Restrained'] }) }]],
  ['eylem:Seal Pull', 'tutsak-dragon', 'Seal Pull', ['bag', 'emme-akis'], legendRun('Seal Pull'), [{ single: true, pos: { A: o(20, 10), B: o(28, 10), C: o(28, 11) }, hero: { carried: ['ember-core'] } as Any }]],
  ['eylem:Hidden Head', 'cursed-executioner', 'Hidden Head (kurulum)', ['cagir-ruh'], (s) => { const r = execute({ ...s, status: 'setup' } as BattleState, { type: 'start_battle' }, GM, seededRng(3)); return r.ok ? r.events : null; }, [{}]],
  ['eylem:Bükrek Coils', 'gonca-i-bukrek', 'Bükrek Coils (kurulum)', ['alan-toprak'], (s) => { const r = execute({ ...s, status: 'setup' } as BattleState, { type: 'start_battle' }, GM, seededRng(3)); return r.ok ? r.events : null; }, [{}]],
  ['pusu:Under the Ice', 'ice-lurker', 'Under the Ice (buz altından pusu)', ['alan-su'], (s, seed) => afterStepEvents(s, 'A', o(17, 10), seededRng(seed)), [{ setup: true, hero: { size: 'S' } as Any }]],
  ['dalis:Drag Under', 'lake-horse', 'Drag Under (tur başı)', ['alan-su'], turnRun, [{ tile: 'w', boss: { rider: 'A' } as Any, prep: patch('A', { riding: 'D', pos: o(15, 10), grapple: { by: 'D', escapeDc: 30, restrained: false }, conditions: ['Grappled'] } as Any) }]],
  ['cagri:iskelet', 'cerbones', 'tur başı iskelet çağrısı (Faz 2)', ['animate-dead'], turnRun, [{ prep: (s) => applyEvents(s, phaseRun(s, 3) ?? []) }]],
  ['eylem:Unnerving Gaze', 'chain-devil', 'Unnerving Gaze (tur başı tepkisi)', ['eyebite'], (s, seed) => cmd(s, { type: 'end_turn', actorId: 'D' }, seed)],
  ['kurtarma:fire', 'koro-yi-nisyan', 'Burning Note (tepki)', ['alan-ates'], heroHit()],
  ['eylem:Zihin Perdesi', 'kagit:mora', 'Zihin Perdesi', ['rozet-gorunmezlik'], featureRun('Zihin Perdesi')],
  ['eylem:Yüzyıllık Ninni', 'kagit:mora', 'Yüzyıllık Ninni', ['brass-dragon-sleep'], featureRun('Yüzyıllık Ninni')],
  ['eylem:Kör Nokta Perdesi', 'kagit:mora', 'Kör Nokta Perdesi', ['iptal-muhur'], heroHit()],
  ['eylem:Zincirli Mermi', 'kagit:tarvok', 'Zincirli Mermi', ['isin-zincir'], featureRun('Zincirli Mermi')],
  ['eylem:Dairesel Yıkım', 'kagit:tarvok', 'Dairesel Yıkım', ['supurme-yay'], featureRun('Dairesel Yıkım')],
  // Mahşer imza silahları (kural sürümü 164): fırlatma ve çengel.
  ...imza.map(([ad, silah]): Special => [`eylem:${ad} (menzilli)`, `taban:solar:${silah}`, `${ad} (fırlatma)`, ['mermi-silah'], weaponRun(`${ad} (menzilli)`), [{ pos: away }]]),
  ['eylem:Kasap Çengeli', 'taban:pit-fiend:butchers-hook', 'Kasap Çengeli', ['isin-zincir'], weaponRun('Kasap Çengeli'), [{ single: true, pos: { A: o(17, 10) } }, {}]],
  ['eylem:"Sağlam Oyuncak!" Meydan Okuması', 'kagit:tarvok', '"Sağlam Oyuncak!"', ['rozet-command'], featureRun('Sağlam Oyuncak')],
  ['zemin:ad:Sütun Sarsıntısı', 'kagit:tarvok', 'Sütun Sarsıntısı (kritik)', ['zemin:zemin-deprem-yarigi'], (s, seed) => { const w = s.combatants.D!.weaponOptions.find((x) => !x.ranged && !x.spell); return w ? cmd(s, { type: 'attack', actorId: 'D', targetId: 'A', option: w }, seed) : null; }, [{ hero: { conditions: ['Paralyzed'] } as Any }]],
  ['eylem:Çift Form', 'kagit:hex', 'Çift Form', ['donusum-flas'], featureRun('Çift Form')],
  ['eylem:Boğucu Kıskaç ve Zaaf Akımı', 'kagit:hex', 'Boğucu Kıskaç', ['isin-zincir'], featureRun('Boğucu Kıskaç')],
  ['zemin:yeni:curut', 'hullworm', 'Deck Breaker', ['zemin:zemin-deprem-yarigi'], (s, seed) => cmd(s, { type: 'move', actorId: 'D', to: o(11, 10) }, seed), [{ tile: 'p' }]],
];

/** EFEKT-KESIM-2: şekle göre bağlı nefesler (`nefes` tablosundaki { cizgi, koni, sutun } satırları). */
const SEKIL = { cizgi: 'line', koni: 'cone', sutun: 'sphere' } as const;
export const breathRows = NEFES.satirlar.flatMap((r) => r.kimlikler.flatMap((id) => Object.entries(r.eylemler).flatMap(([ad, x]) => (typeof x === 'string' ? []
  : (Object.keys(SEKIL) as Array<keyof typeof SEKIL>).flatMap((sekil) => (x[sekil] ? [{ id, ad, sekil, sprite: x[sekil]!, key: `nefes:${id}:${ad}:${sekil}` }] : []))))));
/** Elle kurulan `area_used` (yalnız çizim): eylemi ya da kipi henüz oyunda olmayan nefes. */
export const breathEvent = (s: BattleState, ad: string, sekil: keyof typeof SEKIL, sizeFt: number, widthFt?: number): BattleEvent[] => {
  const from = s.combatants.D!.pos!; const aim = s.combatants.A!.pos!; const shape = SEKIL[sekil];
  const hexes = areaHexes({ shape, sizeFt, origin: 'self', widthFt }, from, aim, { cols: s.map!.tiles[0]!.length, rows: s.map!.tiles.length }, s);
  return [{ type: 'area_used', actorId: 'D', label: ad, shape, sizeFt, widthFt, aim, hexes, targetIds: ['A'], damageType: 'force', dc: 20 } as unknown as BattleEvent];
};
function proveBreath({ id, ad, sekil, sprite, key }: (typeof breathRows)[number]): Proof {
  const s = monsterField(id);
  if (s.combatants.D!.attacks?.some((a) => a.name === ad && a.area?.shape === SEKIL[sekil])) return prove(key, id, `${ad} (${sekil})`, [sprite], attackRun(ad, sekil));
  const got = drawn(s, breathEvent(s, ad, sekil, 60));
  return { key, ok: got.includes(sprite), bekliyor: true, how: `${id} / ${ad} (${sekil}): eylem bekliyor; elle kurulan olayda ${got.join('+')}` };
}

/** Bütün bağlamalar; `filter` verilirse yalnız o anahtarlar. */
export function verifyMonsterFx(filter?: (key: string) => boolean): Proof[] {
  const out = new Map<string, Proof>();
  const add = (p: Proof) => { const q = out.get(p.key); if (!q || (!q.ok && p.ok)) out.set(p.key, p); };
  const want = (key: string) => (!filter || filter(key)) && !out.get(key)?.ok;
  for (const [key, id, what, w, run, fields] of SPECIAL) if (want(key)) add(prove(key, id, what, w, run, fields));
  for (const r of breathRows) if (want(r.key)) add(proveBreath(r));
  // Kesildi, eylemi oyunda henüz yok (`hazir` tablosu).
  for (const [ad, r] of Object.entries(canavarEfekt.hazir)) if (typeof r !== 'string' && want(`hazir:${ad}`)) add({ key: `hazir:${ad}`, ok: !!FX[r.sprite], bekliyor: true, how: `${r.sahip} / ${ad}: ${r.sprite} hazır, imza gücü bekleniyor` });
  const ids = [...katalogMonsters.map((m) => m.id), ...Object.keys(kagit).map((k) => `kagit:${k}`), ...monsters.map((m) => m.id)];
  const katalog = new Set(katalogMonsters.map((m) => m.id));
  const spriteOf = (r: { yol: string; sprite?: string }) => (r.yol === 'bag' ? ['isin-zincir'] : r.yol === 'cekim' ? ['bag', 'emme-akis'] : [r.sprite!]);
  for (const id of ids) {
    let s: BattleState;
    try { s = monsterField(id); } catch { continue; }
    const D = s.combatants.D!;
    const acts: Array<[string, Run, Any]> = [
      ...(D.attacks ?? []).map((a): [string, Run, Any] => [a.name, attackRun(a.name), { ...a, g: 'attack' }]),
      ...abilitiesOf(s, D).map((a): [string, Run, Any] => [a.en, abilityRun(a.en), { ...a, g: 'ability' }]),
      ...(legendaryOf(s, D)?.actions ?? []).map((a): [string, Run, Any] => [a.en, legendRun(a.en), { ...a, g: 'legendary' }]),
    ];
    for (const [en, run, a] of acts) {
      const r = M.eylem[en];
      // Eylemin bıraktığı alanın dokusu.
      if (katalog.has(id) && Object.keys(M.zemin).some((k) => want(`zemin:${k}`))) for (const f of [{}, { pos: { A: o(20, 10), B: o(21, 10), C: o(22, 10) } }]) {
        const fs = monsterField(id, f); const ev = run(fs, 11) ?? [];
        for (const e of ev) if (e.type === 'zone_created' && M.zemin[e.zone.spellId]) add(prove(`zemin:${e.zone.spellId}`, id, en, [`zemin:${M.zemin[e.zone.spellId]!.sprite}`], run, [f]));
      }
      if (r && want(`eylem:${en}`)) add(prove(`eylem:${en}`, id, en, spriteOf(r), run));
      if (r) continue;
      if (a.g === 'attack' && a.ranged && !a.area && !a.save && M.mermi[a.damageType] && want(`mermi:${a.damageType}`)) add(prove(`mermi:${a.damageType}`, id, en, [M.mermi[a.damageType]!.sprite!], run));
      if (a.kind === 'rays' && want(`efsanevi-isin:${a.damageType}`)) add(prove(`efsanevi-isin:${a.damageType}`, id, en, [(M.isin[a.damageType] ?? M.mermi[a.damageType])!.sprite!], run));
      if ((a.save || a.kind === 'save') && !a.area && M.kurtarma[a.damageType] && want(`kurtarma:${a.damageType}`)) add(prove(`kurtarma:${a.damageType}`, id, en, [M.kurtarma[a.damageType]!.sprite!], run));
      if (a.area?.shape === 'line' && M.cizgi[a.damageType] && want(`cizgi:${a.damageType}`)) add(prove(`cizgi:${a.damageType}`, id, en, [M.cizgi[a.damageType]!.sprite!], run));
      if (!a.damageType && (a.area || a.kind === 'save')) for (const [k, l] of Object.entries(M.durum)) for (const w of ['alan', 'hedef'] as const) {
        const sp = (l as Any)[w]?.sprite; const c = [a.condition, ...(a.conditions ?? []), ...(a.grants ?? [])];
        if (sp && (w === 'alan') === !!a.area && (c.includes(k) || JSON.stringify(a).includes(k)) && want(`durum:${k}:${w}`)) add(prove(`durum:${k}:${w}`, id, en, [sp], run));
      }
      if (a.kind === 'quake' && want('deprem')) add(prove('deprem', id, en, [M.eylem['Tectonic Shift']!.sprite!], run));
      for (const [k, l] of Object.entries(M.etkiAlani)) if ((k === 'sizeTo' && a.kind === 'resize') || (k === 'sealed' && a.kind === 'seal') || (k === 'gemKalkan' && en === 'Force Shield')) if (want(`etkiAlani:${k}`)) add(prove(`etkiAlani:${k}`, id, en, [l.sprite!], run));
    }
    for (const z of s.map!.zones ?? []) if (M.zemin[z.spellId] && want(`zemin:${z.spellId}`)) {
      const got = groundFx(s).auras.find((x) => x.key === `z:${z.id}`)?.sprite.id;
      add({ key: `zemin:${z.spellId}`, ok: got === M.zemin[z.spellId]!.sprite, how: `${id} / ${z.name} (bağlı alan): ${got}` });
    }
    for (const e of D.effects ?? []) if (M.etkiHalka[e.name] && want(`etkiHalka:${e.name}`)) {
      const ok = groundFx(s).auras.some((x) => x.key.includes(':canavar:') && x.sprite.id === M.etkiHalka[e.name]!.sprite);
      add({ key: `etkiHalka:${e.name}`, ok, how: `${id} / ${e.name}: ${M.etkiHalka[e.name]!.sprite}` });
    }
  }
  return [...out.values()];
}
