/**
 * Görev DONUSUM-ANIM PR-2 (yalnız görünüm): boss faz geçişi, boyut değişimi, Göksel Uyanış, uyuyan ejderha, likantrop ve ek paketin
 * biçim güçleri. Olaylar gerçek motordan; süreler veride, Hızlı hızda yarısı, ayar kapalıyken oynamaz.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import pilot from '../../../tests/fixtures/paket-pilot.json';
import paketler from '../../../data/efekt-baglama.json';
import { createMapBattle } from '../../app/setup';
import { applyEvents, execute } from '../../battle';
import { AWAKEN_KEY, CELESTIAL } from '../../battle/celestial';
import { combatantFromMonster, combatantFromSheet, DRAGON_ID, startBattle } from '../../battle/create';
import { GM, mk, P1, scripted } from '../../battle/fixtures';
import { kitArena } from '../../battle/k54bKit';
import { formId } from '../../battle/paket/core';
import type { BattleEvent, BattleState, Combatant, Command, CommandContext } from '../../battle/types';
import { applyPackSubclasses } from '../../content/paket';
import { validatePack } from '../../content/schema';
import { classData, getMonster } from '../../data';
import { blankCharacter, suggestedScores } from '../../rules/builder';
import type { Rng } from '../../rules/dice';
import type { CharacterSheet } from '../../rules/stats';
import { tokenScale } from '../tokenSize';
import type { DonusumKaydi, FigurProps } from '../donusumDepo';
import { DonusumCizim } from './DonusumCizim';
import { deathShots, FX, fxShots } from './fxPlan';
import { hexHue } from './monsterFx';
import { monsterField, phaseRun } from './canavarDogrula';
import { donusumAdimi, donusumOlaylari, donusumPlan, donusumSuresi, donusumSuz, VERI, type DonusumTuru } from './donusum';

const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const low: Rng = () => 0.01;
interface Adim { once: BattleState; sonra: BattleState; olay: BattleEvent[] }
const planOf = (x: Adim) => donusumPlan(x.olay, x.once, x.sonra);
const turler = (x: Adim) => planOf(x).map((p) => [p.id, p.tur]);
const sure = (t: DonusumTuru) => VERI.sureMs[t];
/** Savaş ekranının çizdiği efektler (`FxShots` ile aynı sıra). */
const efektler = (x: Adim) => { const plan = planOf(x); return donusumSuz([...fxShots(donusumOlaylari(x.olay, plan), x.once), ...deathShots(x.once, x.sonra)], plan, sure); };
function yap(s: BattleState, cmd: Command, ctx: CommandContext = P1, rng: Rng = low): Adim {
  const r = execute(s, cmd, ctx, rng);
  if (!r.ok) throw new Error(r.error);
  return { once: s, sonra: r.state, olay: r.events };
}
const uygula = (s: BattleState, olay: BattleEvent[]): Adim => ({ once: s, olay, sonra: applyEvents(s, olay) });
const degistir = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...s.combatants[id]!, ...p } } });
const adim = (x: Adim, p: Partial<Parameters<typeof donusumAdimi>[0]> = {}) => {
  const gunluk: BattleEvent[] = [{ type: 'battle_started', state: x.once } as BattleEvent];
  return donusumAdimi({ onceki: { state: x.once, events: gunluk }, state: x.sonra, events: [...gunluk, ...x.olay], acik: true, an: 1000, hiz: 'normal', suren: new Map(), merkez: () => ({ x: 0, y: 0 }), lead: () => 0, ...p });
};
/** Küçük alan: A (3,3), B (4,3), C (2,3). */
function arena(a: Combatant, b: Combatant = mk('B', { side: 'enemies', hp: 60, maxHp: 60, saves: LOW })): BattleState {
  const s = startBattle('don2', 'd-z-zemin', [a, b, mk('C', { ownerId: 'p1', hp: 20, maxHp: 20, saves: LOW })], () => 0.5, { map: { id: 'col' } }).state;
  const col = { A: 3, B: 4, C: 2 } as Record<string, number>;
  const combatants = Object.fromEntries(Object.entries(s.combatants).map(([id, x]) => [id, { ...(x as Combatant), pos: { col: col[id]!, row: 3 } }]));
  return { ...s, status: 'active', order: ['A', 'B', 'C'], turnIndex: 0, combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
}
const kisi = (raceId: string, patch: Partial<CharacterSheet> = {}) => combatantFromSheet({ ...blankCharacter('d').sheet, name: 'Ayla', raceId, classId: 'fighter', subclassId: 'champion', level: 8, baseScores: suggestedScores('fighter'), ...patch }, { id: 'A', ownerId: 'p1' });
const ciz = (x: Adim, id: string, boylar: [number, number] = [1, 1], ek: Partial<FigurProps> = {}) => {
  const k = { ...adim(x).yaz.find(([y]) => y === id)![1]!, no: 1, Ciz: DonusumCizim } as DonusumKaydi, c = x.sonra.combatants[id]!;
  return renderToStaticMarkup(<svg><DonusumCizim kayit={k} c={c} figur={{ avatar: c.avatar, cx: 100, cy: 80, r: 20, scale: boylar[1], ...ek } as FigurProps} boy={(y) => (y === c ? boylar[1] : boylar[0])} /></svg>);
};
const say = (html: string, ne: string) => html.split(ne).length - 1;

describe('boss faz geçişi', () => {
  const faz = (id: string): Adim => { const s = monsterField(id); return uygula(s, phaseRun(s, 3)!); };
  /** Boss atölyesinde faz görseli verilmiş boss. */
  const gorselli = (): Adim => {
    const s = arena(mk('A', { ownerId: 'p1' }), { ...combatantFromMonster({ ...getMonster('ogre'), fazlar: [{ esik: 0.5, gorsel: 'boss/cimbombom.webp', not: { tr: 'Uyanış', en: 'Awakening' } }] }, { id: 'B' }) });
    return yap(s, { type: 'adjust_hp', targetId: 'B', hp: 20 } as Command, GM);
  };
  it('dönüşümün uzun hâli oynar; yaratığın hasar türü, kendi satırı ya da kâğıdı rengi belirler', () => {
    const renk = (id: string) => planOf(faz(id)).filter((p) => p.tur === 'faz').map((p) => [p.id, p.renk]);
    const T = paketler.darbeTon;
    expect(renk('wolfgang')).toEqual([['D', T.cold]]);
    expect(renk('cimbombom')).toEqual([['D', T.fire]]);
    expect(renk('mirage')).toEqual([['D', '#8ff0e0']]);
    expect(renk('kagit:hex')).toEqual([['D', T.necrotic]]);
    expect(renk('kagit:malek-azurit')).toEqual([['D', '#4a9cff']]);
    expect(sure('faz')).toBe(sure('donusum'));
  });
  it('görsel değişiyorsa eski ve yeni figür yer değiştirir, silüet bossun renginde; ayrıca flaş çizilmez', () => {
    const x = gorselli();
    expect(x.sonra.combatants.B!.avatar.src).toBe('boss/cimbombom.webp');
    expect(turler(x)).toEqual([['B', 'faz']]);
    const html = ciz(x, 'B');
    expect(html).toContain('class="don don-donusum" data-donusum="faz"');
    expect(html).toContain('--sure:1600ms');
    expect(say(html, 'class="don-isik renkli')).toBe(2);
    expect(html).not.toContain('donusum-flas');
  });
  it('patlama tek, silüetin çözüldüğü anda ve bossun renginde', () => {
    const p = efektler(faz('kagit:malek-azurit')).filter((s) => s.sprite.id === 'faz-patlama');
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ targetId: 'D', gizli: true, delay: 960, hue: hexHue('#4a9cff'), sprite: { ms: 640 } });
    expect([hexHue('#ff0000'), hexHue('#00ff00'), hexHue('#0000ff'), hexHue('#ffffff')]).toEqual([0, 120, 240, 0]);
  });
});

describe('boyut değişimi: silüetsiz', () => {
  /** Dragon of Hexonia'nın Size Shift'i: kendi boyundan `to` boyuna. */
  const kaydir = (to: string, s = monsterField('dragon-of-hexonia-a', { single: true })): Adim => yap({ ...s, turnIndex: 0 }, { type: 'monster_ability', actorId: 'D', abilityId: 'size-shift', option: to } as Command, GM);
  it('Size Shift: küçülür, sonra büyür; tek figür, silüet ve flaş yok, 0,6 sn', () => {
    const x = kaydir('L');
    expect([x.once.combatants.D!.size, x.sonra.combatants.D!.size, turler(x)]).toEqual(['G', 'L', [['D', 'boy']]]);
    expect(turler(kaydir('H', x.sonra))).toEqual([['D', 'boy']]);
    const html = ciz(x, 'D', [4, 1.5]);
    expect(html).toContain('data-donusum="boy" data-oran="2.667"');
    expect(html).toContain('--sure:600ms');
    expect(html).not.toMatch(/don-isik|data-fx/);
    expect(say(html, 'class="initials"')).toBe(1);
  });
  it('Enlarge/Reduce ve Large Form (189+): jeton gerçekten büyür, geçiş kendiliğinden oynar; bitince geri; 188de oynayacak bir şey yok', () => {
    const buyucu = mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, spellNames: ['Enlarge/Reduce'], spellSlots: [4, 4, 4], spellSaveDc: 30, spellAttack: 9, spellMod: 5 });
    const ogre = { ...combatantFromMonster(getMonster('ogre'), { id: 'B' }), saves: LOW };
    const buyut = (s: BattleState) => yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Enlarge/Reduce', slotLevel: 2, targetId: 'B', choice: 'Enlarge', crossSide: true } as Command);
    const dev = (s: BattleState) => yap(s, { type: 'use_feature', actorId: 'A', feature: 'srd19:large-form' } as Command);
    const olcek = (x: Adim, id: string) => [x.once, x.sonra].map((s) => tokenScale(s.combatants[id]!));
    const x = buyut(arena(buyucu, ogre)), y = dev(arena(kisi('goliath')));
    expect([turler(x), turler(y)]).toEqual([[['B', 'boy']], [['A', 'boy']]]);
    // Ogre Large → Huge; Goliath kendi ırk ölçeğinden (1,4) boyut sınıflarının oranıyla (1 → 1,5).
    expect([olcek(x, 'B'), olcek(y, 'A')]).toEqual([[1.5, 2], [1.4, 1.4 * 1.5]]);
    const geri = uygula(y.sonra, [{ type: 'effect_ended', targetId: 'A', effectId: 'srd19:large-form', name: 'Large Form', reason: 'expired' }]);
    expect([turler(geri), olcek(geri, 'A')[1]]).toEqual([[['A', 'boy']], 1.4]);
    for (const [z, id] of [[buyut({ ...arena(buyucu, ogre), kuralSurumu: 188 }), 'B'], [dev({ ...arena(kisi('goliath')), kuralSurumu: 188 }), 'A']] as const) {
      expect(z.sonra.combatants[id]!.effects?.some((e) => e.size === 1)).toBe(true);
      expect([turler(z), olcek(z, id)[0] === olcek(z, id)[1]]).toEqual([[], true]);
    }
  });
  it('süren dönüşümü kesmez; bitince ya da başka boyut değişiminden sonra yeniden oynar', () => {
    const x = kaydir('L'), once = x.once.combatants.D!;
    const suren = (tur: DonusumTuru) => new Map([['D', { tur, once, an: 0, gecikme: 0, sure: 1600 }]]);
    expect(adim(x, { suren: suren('donusum') }).yaz).toEqual([]);
    expect(adim(x, { suren: suren('donusum'), an: 1700 }).yaz).toHaveLength(1);
    expect(adim(x, { suren: suren('boy') }).yaz).toHaveLength(1);
  });
});

describe('Göksel Uyanış', () => {
  const uyan = (celestialAwakening?: string) => yap(arena(kisi('celestial', celestialAwakening ? { celestialAwakening } : {})), { type: 'use_feature', actorId: 'A', feature: AWAKEN_KEY } as Command);
  it('her uyanışın kendi ışığı ve rengi var; ışık figürün arkasında ve önünde bir sprite', () => {
    const ids = Object.keys(CELESTIAL.awakening.secenekler);
    expect(Object.keys(VERI.uyanis).sort()).toEqual([...ids].sort());
    expect(new Set(ids.map((id) => VERI.uyanis[id]!.renk)).size).toBe(ids.length);
    for (const id of ids) {
      const x = uyan(id), v = VERI.uyanis[id]!;
      expect(planOf(x)).toMatchObject([{ id: 'A', tur: 'uyanis', uyanis: id, renk: v.renk }]);
      expect(FX[v.sprite], id).toBeTruthy();
      const html = ciz(x, 'A');
      expect(html).toContain(`data-uyanis="${id}"`);
      expect(say(html, `data-fx="${v.sprite}"`)).toBe(2);
      expect(efektler(x).filter((s) => s.targetId === 'A' && s.sprite.id === v.sprite)).toEqual([]);
    }
    expect(planOf(uyan())[0]!.uyanis).toBe(CELESTIAL.awakening.default);
  });
});

describe('uyuyan ejderha', () => {
  it('titreme ve doğrulma: yatan ve uyanık figür, silüet ve flaş yok', () => {
    const s = { ...createMapBattle([mk('A', { ownerId: 'p1' })], { mapId: 'volkan', variantId: 'uyuyan-ejderha', mirrored: false, dragon: 'tutsak-dragon' }, scripted()).state, status: 'active' } as BattleState;
    const x = yap(s, { type: 'wake_dragon' } as never, GM, scripted([20, 10], [20, 10]));
    expect(turler(x)).toEqual([[DRAGON_ID, 'uyanma']]);
    const html = ciz(x, DRAGON_ID);
    expect(html).toMatch(/don-uyku.*don-titre.*don-uyanik.*don-dogrul/s);
    expect(html).not.toMatch(/don-isik|data-fx/);
  });
});

describe('likantrop', () => {
  it('0 HP’de dönüşüm: insan silüetinden canavara; çağrı ışığı ve ölüm tozu ayrıca çizilmez', () => {
    const lanet = { id: 'likantropi', name: 'Likantropi', sourceId: 'B', until: 1_000_000, lycanthropy: 'werewolf' };
    const s = arena(mk('A', { ownerId: 'p1', hp: 3, maxHp: 30, ac: 5, effects: [lanet] } as Partial<Combatant>), combatantFromMonster(getMonster('werewolf'), { id: 'B' }));
    const x = yap({ ...s, turnIndex: 1 }, { type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: s.combatants.B!.attacks.findIndex((a) => a.name === 'Scratch') } as Command, GM, () => 0.9);
    expect(x.sonra.combatants['A-likantrop']).toMatchObject({ hp: 10, pos: { col: 3, row: 3 } });
    const plan = planOf(x);
    expect(plan).toMatchObject([{ id: 'A-likantrop', tur: 'donusum', once: { id: 'A', name: x.once.combatants.A!.name } }]);
    const ham = [...fxShots(x.olay, x.once), ...deathShots(x.once, x.sonra)].map((y) => y.sprite.id), son = efektler(x).map((y) => y.sprite.id);
    expect(ham).toContain('olum-toz');
    expect(ham.some((y) => y.startsWith('cagir'))).toBe(true);
    expect(son).not.toContain('olum-toz');
    expect(son.some((y) => y.startsWith('cagir'))).toBe(false);
    const html = ciz(x, 'A-likantrop');
    expect(say(html, `>${x.once.combatants.A!.avatar.label}</text>`)).toBeGreaterThanOrEqual(2);
    expect(say(html, 'data-fx="donusum-flas"')).toBe(1);
  });
});

describe('ek paketin biçim güçleri', () => {
  afterEach(() => applyPackSubclasses([]));
  const bicimle = (kuralSurumu?: number): Adim => {
    const r = validatePack(pilot, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    applyPackSubclasses(r.pack.subclasses);
    const k = kitArena({ cls: 'cleric', sub: 'safak-bekcisi', level: 10, ...(kuralSurumu ? { kuralSurumu } : {}) });
    return yap(k.state, { type: 'use_feature', actorId: 'A', feature: 'pk:safak-bekcisi/safak-bicimi:bonus' } as Command, P1, () => 0.5);
  };
  it('güç açılınca dönüşüm, bitince kısa dönüş (figür aynı kalsa da)', () => {
    const x = bicimle(189);
    expect(turler(x)).toEqual([['A', 'donusum']]);
    expect(adim(x).yaz).toHaveLength(1);
    const biter = uygula(x.sonra, [{ type: 'effect_ended', targetId: 'A', effectId: formId('A', 'safak'), name: 'x', reason: 'expired' } as unknown as BattleEvent]);
    expect(turler(biter)).toEqual([['A', 'donus']]);
  });
  it('BOYUT-GERCEK-2 (190+): güç yaratığı büyütüyorsa silüetsiz boy geçişi', () => {
    const x = bicimle();
    expect([x.sonra.combatants.A!.size, turler(x)]).toEqual(['L', [['A', 'boy']]]);
  });
  it('eşyanın biçim ilkeli ve beden değiştirmeyen güçler (paketHaric) dönüşüm değildir', () => {
    const x = bicimle(), a = x.once.combatants.A!, P = a.paket!;
    const ile = (key: string, id: string): Adim => {
      const s = degistir(x.once, 'A', { paket: { ...P, ozellikler: [{ key, ad: 'x', ilkeller: [{ tur: 'bicim', id }] }] } as Combatant['paket'] });
      return uygula(s, [{ type: 'effect_added', targetId: 'A', effect: { id: formId('A', id), name: 'x', sourceId: 'A' } } as BattleEvent]);
    };
    expect(turler(ile('alt/oz', 'deneme'))).toEqual([['A', 'donusum']]);
    expect(turler(ile('esya:oil-of-precision/o0', 'deneme'))).toEqual([]);
    for (const id of VERI.paketHaric) expect(turler(ile('alt/oz', id))).toEqual([]);
  });
});

describe('ortak kurallar', () => {
  it('süreler veride, Hızlı hızda yarısı; ayar kapalı ya da hareketi azaltta hiçbiri oynamaz', () => {
    expect(VERI.sureMs).toEqual({ donusum: 1600, donus: 800, diriltme: 1200, faz: 1600, boy: 600, uyanis: 900, uyanma: 900 });
    for (const t of Object.keys(VERI.sureMs) as DonusumTuru[]) expect(donusumSuresi(t, 'fast')).toBe(VERI.sureMs[t] / 2);
    const s = monsterField('wolfgang'), x = uygula(s, phaseRun(s, 3)!);
    expect(adim(x).yaz).toHaveLength(1);
    expect(adim(x, { acik: false })).toMatchObject({ plan: [], yaz: [] });
    expect(adim(x, { gecmisSonu: x.olay.length + 1 })).toMatchObject({ canli: false, plan: [], yaz: [] });
  });
});
