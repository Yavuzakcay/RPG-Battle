/** Görev YOLDAS-DUDUK (kural sürümü 215): yoldaşın düdükle çağrılması, yapay zekânın yönettiği yoldaş, düşme, geri alma. Yalnız v2 haritalar. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dudukYaratiklari } from '../app/duduk';
import { applyBattleResult } from '../app/partyStatus';
import { createMapBattle, planParticipants, type BattlePlan } from '../app/setup';
import { getMonster } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { DUDUK_IDS, dudukDurumYaz, dudukVer, type YoldasIzni } from '../rules/duduk';
import { distance, type Offset } from '../rules/hex';
import { demoCharacters } from '../screens/fixtures';
import { partyAt, seeded } from '../sim/balance';
import { contextFor, GM_CONTEXT } from '../ui/session';
import { chooseCommand } from './ai';
import { gap } from './body';
import { yerlesmeSorunu } from './movement';
import { cagriSigar, cagriYeriSorunu, savastakiYoldas } from './duduk';
import { currentActorId, execute, replay, type BattleEvent, type BattleState, type Combatant, type Command } from './index';
import { darGiren } from './yoldasYeri';

beforeEach(() => setVarsayilanIzgara(2));
afterEach(() => setVarsayilanIzgara(1));

const TABAN = demoCharacters()[0] as SavedCharacter;
const sahip = (seviye: number, dudukler: readonly string[], ek: Partial<SavedCharacter> = {}): SavedCharacter =>
  ({ ...TABAN, id: 'k0', sheet: dudukler.reduce((s, d) => dudukVer(s, d), { ...(partyAt(seviye, 'boss-hedef')[0]!), itemNames: [] as string[] }), ...ek });
type Ek = Partial<Pick<BattlePlan, 'mapId' | 'variantId' | 'yoldasIzinGerek' | 'yoldasSeviyesiz' | 'enemies'>>;
function basla(parti: SavedCharacter[], ek: Ek = {}): BattleState {
  const plan: BattlePlan = { party: parti, enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'orman-aciklik', variantId: 'gunduz', ...ek };
  const s = createMapBattle(planParticipants(plan), { mapId: plan.mapId, variantId: plan.variantId }, seeded(5)).state;
  const r = execute(s, { type: 'start_battle' }, GM_CONTEXT, seeded(7));
  if (!r.ok) throw new Error(r.error);
  return { ...r.state, turnIndex: r.state.order.indexOf('pc1') };
}
const yap = (s: BattleState, cmd: Command, rng = seeded(3), ctx = 'actorId' in cmd && typeof cmd.actorId === 'string' ? contextFor(s, cmd.actorId) : GM_CONTEXT) => execute(s, cmd, ctx, rng);
const tamam = (s: BattleState, cmd: Command, rng = seeded(3)): { state: BattleState; events: BattleEvent[] } => { const r = yap(s, cmd, rng); if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`); return r; };
const hata = (s: BattleState, cmd: Command): string | null => { const r = yap(s, cmd); return r.ok ? null : r.error; };
const cagri = (s: BattleState, duduk: string, canavar: string, targetHex?: Offset, ad?: string): Extract<Command, { type: 'call_companion' }> =>
  ({ type: 'call_companion', actorId: 'pc1', duduk, canavar, targetHex: targetHex ?? cagriSigar(s, s.combatants.pc1!, canavar)?.yerler[0] ?? s.combatants.pc1!.pos!, ...(ad ? { ad } : {}) });
const koy = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), ...p } } });

/** Yapay zekâ `id`'nin bir turunu oynar; olayları döner. */
function yzTuru(s0: BattleState, id: string, rng = seeded(11)): { state: BattleState; events: BattleEvent[] } {
  let s: BattleState = { ...s0, turnIndex: s0.order.indexOf(id) };
  const events: BattleEvent[] = [];
  for (let k = 0; k < 30 && currentActorId(s) === id && s.status === 'active'; k++) {
    const r = yap(s, chooseCommand(s), rng);
    if (!r.ok) throw new Error(r.error);
    s = r.state; events.push(...r.events);
  }
  if (s.status === 'active' && currentActorId(s) === id) throw new Error(`${id} turunu bitirmedi`);
  return { state: s, events };
}

describe('yapay zekânın oynattığı yoldaş saldırır', () => {
  const HEX = 'dragon-of-hexonia-a';
  it.each([['wooden-whistle', 'wolf', 5], ['diamond-whistle', 'tuskbear', 5], ['ruby-whistle', 'omegawyrm', 20], ['emerald-whistle', 'deltawyrm', 20], ['whistle-of-hexonia', HEX, 20]])('%s: %s yaklaşır ve hasar verir', (d, id, sv) => {
    let s = basla([sahip(sv as number, [d as string])]);
    s = tamam(s, cagri(s, d as string, id as string)).state;
    s = koy(s, 'foe1', { hp: 900, maxHp: 900 });
    const y = savastakiYoldas(s, 'pc1')!, once = distance(y.pos!, s.combatants.foe1!.pos!);
    const ev: BattleEvent[] = [];
    for (let tur = 0; tur < 4 && s.combatants.foe1!.hp === 900; tur++) { const t = yzTuru(s, y.id, seeded(20 + tur)); s = { ...t.state }; ev.push(...t.events); }
    expect(ev.some((e) => e.type === 'attack_resolved' || e.type === 'area_used'), `${id} (${once} altıgen)`).toBe(true);
    expect(s.combatants.foe1!.hp, id as string).toBeLessThan(900);
  });
  it('taş ejderha ve Dragon of Hexonia nefesini de kullanır', () => {
    for (const [d, id] of [['ruby-whistle', 'omegawyrm'], ['whistle-of-hexonia', HEX]] as const) {
      let s = basla([sahip(20, [d])], { enemies: [{ monster: getMonster('ogre'), count: 4 }] });
      s = tamam(s, cagri(s, d, id)).state;
      for (const n of [1, 2, 3, 4]) s = koy(s, `foe${n}`, { hp: 900, maxHp: 900 });
      const ev: BattleEvent[] = [];
      for (let tur = 0; tur < 5; tur++) { const t = yzTuru(s, savastakiYoldas(s, 'pc1')!.id, seeded(40 + tur)); s = t.state; ev.push(...t.events); }
      expect(ev.some((e) => e.type === 'area_used'), id).toBe(true);
    }
  });
  it('bütün savaş kendiliğinden: karakter ciddi savaşın ilk iki turunda çağırır, yoldaş vurur, savaş biter, replay aynı', () => {
    const p = createMapBattle(planParticipants({ party: [0, 1, 2, 3].map((i) => ({ ...sahip(9, i ? [] : ['steel-whistle']), id: `k${i}`, sheet: i ? partyAt(9, 'boss-hedef')[i]! : dudukVer(partyAt(9, 'boss-hedef')[0]!, 'golden-whistle') })),
      enemies: [{ monster: getMonster('ogre'), count: 6 }], mapId: 'orman-aciklik', variantId: 'gunduz' }), { mapId: 'orman-aciklik', variantId: 'gunduz' }, seeded(5));
    let s = p.state; const olaylar: BattleEvent[] = [...p.events];
    const rng = seeded(99);
    const git = (cmd: Command) => { const r = execute(s, cmd, 'actorId' in cmd ? contextFor(s, cmd.actorId as string) : GM_CONTEXT, rng); if (!r.ok) throw new Error(r.error); s = r.state; olaylar.push(...r.events); };
    git({ type: 'start_battle' });
    let cagriTuru = 0; let vurus = 0;
    for (let k = 0; k < 1500 && s.status === 'active'; k++) {
      const id = currentActorId(s), cmd = chooseCommand(s), n = olaylar.length;
      if (cmd.type === 'call_companion') cagriTuru = s.round;
      git(cmd);
      if (s.combatants[id]?.yoldas?.duduk) vurus += olaylar.slice(n).filter((e) => e.type === 'attack_resolved').length;
    }
    expect(s.status).toBe('finished');
    expect([1, 2]).toContain(cagriTuru);
    expect(vurus).toBeGreaterThan(0);
    expect(replay(olaylar)).toEqual(s);
  }, 60_000);
});

describe('çağırma', () => {
  it('Magic eylemi; savaşta bir kez, kaç düdük olursa olsun; sahibinin hemen ardından oynar; hayvan verilen adla gelir', () => {
    const s = basla([sahip(20, ['wooden-whistle', 'steel-whistle'])]);
    const r = tamam(s, cagri(s, 'wooden-whistle', 'wolf', undefined, 'Boz')), y = savastakiYoldas(r.state, 'pc1')!;
    expect([y.name, y.ownerId, r.state.combatants.pc1!.duduk!.cagrildi]).toEqual(['Boz', 'k0', true]);
    expect(r.state.combatants.pc1!.economy.action).toBeTruthy();
    expect(hata(koy(r.state, 'pc1', { economy: s.combatants.pc1!.economy }), cagri(s, 'steel-whistle', 'lion'))).toBe('Bu savaşta yoldaş çağrıldı.');
    expect(hata(koy(s, 'pc1', { economy: { ...s.combatants.pc1!.economy, action: true } }), cagri(s, 'wooden-whistle', 'wolf'))).toMatch(/^Eylem/);
    expect(hata(koy(s, 'pc1', { economy: { ...s.combatants.pc1!.economy, surged: true } }), cagri(s, 'wooden-whistle', 'wolf'))).toMatch(/Magic/);
    // Sahibinin oyuncusu yönetir; başka oyuncu sahibin yerine çağıramaz.
    expect(execute(s, cagri(s, 'wooden-whistle', 'wolf'), { playerId: 'k1', isGm: false }, seeded(1)).ok).toBe(false);
    expect(contextFor(r.state, y.id)).toEqual({ playerId: 'k0', isGm: false });
  });
  it('düdüğün sınırı, türü ve seviye şartı; Game Master seviye şartını kaldırabilir', () => {
    const s = basla([sahip(9, ['wooden-whistle', 'ruby-whistle', 'tarrasque-whistle'])]);
    expect(hata(s, cagri(s, 'wooden-whistle', 'lion'))).toBe('Düdüğün gücü yetmiyor (en çok CR 1/2).');
    expect(hata(s, cagri(s, 'ruby-whistle', 'wolf'))).toBe('Bu düdük bu yaratığı çağıramaz.');
    expect(hata(s, cagri(s, 'golden-whistle', 'lion'))).toBe('Bu düdük karakterde yok.');
    expect(hata(s, cagri(s, 'tarrasque-whistle', 'tarrasque'))).toBe('Sahibi en az 20. seviye olmalı.');
    const serbest = basla([sahip(9, ['tarrasque-whistle'])], { yoldasSeviyesiz: true });
    expect(hata(serbest, cagri(serbest, 'tarrasque-whistle', 'tarrasque'))).toBeNull();
  });
  it('60 ft içinde görülen boş yer; uzak, dolu ve sığmayan yer reddedilir, eylem ve hak yanmaz', () => {
    const s = basla([sahip(20, ['amethyst-whistle', 'wooden-whistle'])], { mapId: 'buzul-tapinak', variantId: 'gunduz' }), pc = s.combatants.pc1!;
    const uzak = s.map!.tiles.flatMap((r, row) => [...r].map((_, col) => ({ col, row }))).find((h) => distance(h, pc.pos!) > 21)!;
    expect(hata(s, cagri(s, 'wooden-whistle', 'wolf', uzak))).toMatch(/menzil dışında/);
    expect(hata(s, cagri(s, 'wooden-whistle', 'wolf', pc.pos!))).toMatch(/buraya sığmıyor/);
    expect(cagriSigar(s, pc, 'gammawyrm')).toBeNull();
    expect(hata(s, cagri(s, 'amethyst-whistle', 'gammawyrm'))).toMatch(/hiçbir yere sığmıyor/);
    expect(cagriYeriSorunu(koy(s, 'pc1', { conditions: ['Blinded'] }), { ...pc, conditions: ['Blinded'] }, { col: pc.pos!.col + 1, row: pc.pos!.row })).toMatch(/görülmüyor/);
    expect([s.combatants.pc1!.duduk!.cagrildi, s.combatants.pc1!.economy.action]).toEqual([undefined, pc.economy.action]);
  });
  it('Size Shift\'i olan dar haritada sığdığı en büyük boyda çıkar; geniş yerde kendi boyunda', () => {
    const dar = basla([sahip(20, ['whistle-of-hexonia'])], { mapId: 'buzul-tapinak', variantId: 'gunduz' });
    const g = cagriSigar(dar, dar.combatants.pc1!, 'dragon-of-hexonia-a')!;
    expect(g.boy).not.toBe('G');
    const y = savastakiYoldas(tamam(dar, cagri(dar, 'whistle-of-hexonia', 'dragon-of-hexonia-a')).state, 'pc1')!;
    expect([y.size, darGiren(y)]).toEqual([g.boy, true]);
    const acik = basla([sahip(20, ['whistle-of-hexonia'])]);
    expect(savastakiYoldas(tamam(acik, cagri(acik, 'whistle-of-hexonia', 'dragon-of-hexonia-a')).state, 'pc1')!.size).toBe('G');
  });
  it('eski kurulumla aynı savaşçı değerleri: can, AC, saldırılar, dirençler, günlük haklar', () => {
    const s = basla([sahip(20, ['ruby-whistle'])], { enemies: [{ monster: getMonster('omegawyrm'), count: 1 }] });
    const y = savastakiYoldas(tamam(s, cagri(s, 'ruby-whistle', 'omegawyrm')).state, 'pc1')! as unknown as Record<string, unknown>, d = s.combatants.foe1! as unknown as Record<string, unknown>;
    const atla = new Set(['id', 'name', 'side', 'ownerId', 'initiative', 'pos', 'summon', 'yoldas', 'economy', 'movementUsed', 'effects', 'avatar', 'faz2', 'rechargeUsed', 'k104', 'altitudeFt', 'reactionUsed']);
    const fark = [...new Set([...Object.keys(y), ...Object.keys(d)])].filter((k) => !atla.has(k) && JSON.stringify(y[k]) !== JSON.stringify(d[k]));
    expect(fark).toEqual([]);
  });
});

describe('Game Master izni', () => {
  const izinli = (yoldasIzni?: YoldasIzni, dudukler = ['golden-whistle']) => basla([sahip(9, dudukler, yoldasIzni ? { yoldasIzni } : {})], { yoldasIzinGerek: true });
  it('izinsiz çağrı doğrudan komutla da reddedilir; tek, toplu, hat ve renk izni', () => {
    const s = izinli();
    expect(hata(s, cagri(s, 'golden-whistle', 'wolf'))).toBe('Game Master bu yaratığı vermedi.');
    const tek = izinli({ canavarlar: ['wolf'] });
    expect([hata(tek, cagri(tek, 'golden-whistle', 'wolf')), hata(tek, cagri(tek, 'golden-whistle', 'lion'))]).toEqual([null, 'Game Master bu yaratığı vermedi.']);
    const hepsi = izinli({ hepsi: true });
    expect([hata(hepsi, cagri(hepsi, 'golden-whistle', 'lion')), hata(hepsi, cagri(hepsi, 'golden-whistle', 'tyrannosaurus-rex'))]).toEqual([null, 'Düdüğün gücü yetmiyor (en çok CR 6).']);
    const hat = izinli({ hatlar: ['gamma'] }, ['amethyst-whistle', 'ruby-whistle']);
    expect([hata(hat, cagri(hat, 'amethyst-whistle', 'gamlet')), hata(hat, cagri(hat, 'ruby-whistle', 'omeglet'))]).toEqual([null, 'Game Master bu yaratığı vermedi.']);
  });
  it('savaşta izin verir ve geri alır; oyuncu değiştiremez; savaştaki yoldaş kalır; izin savaş sonunda karaktere yazılır', () => {
    const s = izinli(), ver: Command = { type: 'companion_permission', targetId: 'pc1', izin: { canavarlar: ['wolf'] } };
    expect(execute(s, ver, { playerId: 'k0', isGm: false }, seeded(1)).ok).toBe(false);
    const v = tamam(s, ver).state;
    const c = tamam(v, cagri(v, 'golden-whistle', 'wolf')).state;
    const geri = tamam(c, { type: 'companion_permission', targetId: 'pc1', izin: {} }).state;
    expect(savastakiYoldas(geri, 'pc1')!.hp).toBeGreaterThan(0);
    expect(hata(koy({ ...geri, combatants: { ...v.combatants, pc1: { ...v.combatants.pc1!, duduk: geri.combatants.pc1!.duduk! } } }, 'pc1', { duduk: { ...geri.combatants.pc1!.duduk!, cagrildi: undefined } as never }), cagri(v, 'golden-whistle', 'wolf'))).toBe('Game Master bu yaratığı vermedi.');
    const ch = sahip(9, ['golden-whistle']);
    expect(applyBattleResult([ch], { ...v, status: 'finished', winner: 'party' })[0]!.yoldasIzni).toEqual({ canavarlar: ['wolf'] });
    expect(applyBattleResult([{ ...ch, yoldasIzni: { hepsi: true } }], { ...geri, status: 'finished', winner: 'party' })[0]!.yoldasIzni).toBeUndefined();
  });
});

describe('düşme, geri alma ve savaş sonu', () => {
  const bitir = (s: BattleState): BattleState => ({ ...s, status: 'finished', winner: 'party' });
  it('0 HP: ölüm kurtarması yok, düdüğe döner; hayvanda kayıt kalmaz, özel düdük uzun dinlenme ister', () => {
    for (const [d, id, kayit] of [['wooden-whistle', 'wolf', undefined], ['ruby-whistle', 'omeglet', { 'ruby-whistle': { canavar: 'omeglet', dustu: true } }]] as const) {
      const ch = sahip(9, [d]);
      const s0 = basla([ch]), s = tamam(s0, cagri(s0, d, id)).state, y = savastakiYoldas(s, 'pc1')!;
      const r = tamam(koy(s, y.id, { hp: 0 }), { type: 'end_turn', actorId: 'pc1' });
      expect(r.events, id).toContainEqual({ type: 'summon_vanished', actorId: y.id, ownerId: 'pc1', reason: 'hp' });
      expect(r.events.some((e) => e.type === 'death_save'), id).toBe(false);
      expect(applyBattleResult([ch], bitir(r.state))[0]!.dudukDurum, id).toEqual(kayit);
    }
    const s = basla([dudukDurumYaz(sahip(9, ['ruby-whistle']), 'ruby-whistle', { canavar: 'omeglet', dustu: true })]);
    expect(hata(s, cagri(s, 'ruby-whistle', 'omeglet'))).toMatch(/^Uzun dinlenme/);
  });
  it('geri alma Magic eylemi; canı ve hakları kaydolur, bu savaşta yeniden çağrılmaz; sonraki savaşa kaldığı yerden', () => {
    const ch = sahip(20, ['whistle-of-hexonia']), HEX = 'dragon-of-hexonia-a';
    const s0 = basla([ch]), s1 = tamam(s0, cagri(s0, 'whistle-of-hexonia', HEX)).state, y = savastakiYoldas(s1, 'pc1')!;
    expect(hata(s1, { type: 'recall_companion', actorId: 'pc1' })).toMatch(/^Eylem/);
    const s2 = koy(koy(s1, y.id, { hp: 50, exhaustion: 1, resources: { ...y.resources, legendaryResistance: 1 } }), 'pc1', { economy: s0.combatants.pc1!.economy });
    const r = tamam(s2, { type: 'recall_companion', actorId: 'pc1' });
    expect(savastakiYoldas(r.state, 'pc1')).toBeUndefined();
    expect(hata(koy(r.state, 'pc1', { economy: s0.combatants.pc1!.economy }), cagri(s0, 'whistle-of-hexonia', HEX))).toBe('Bu savaşta yoldaş çağrıldı.');
    const kayit = applyBattleResult([ch], bitir(r.state))[0]!;
    expect(kayit.dudukDurum!['whistle-of-hexonia']).toMatchObject({ canavar: HEX, hp: 50, tam: y.maxHp, bitkinlik: 1, kaynak: { legendaryResistance: 1 } });
    const t0 = basla([kayit]), t = savastakiYoldas(tamam(t0, cagri(t0, 'whistle-of-hexonia', HEX)).state, 'pc1')!;
    expect([t.hp, t.exhaustion, t.resources.legendaryResistance]).toEqual([50, 1, 1]);
  });
  it('partiyi ayakta tutmaz: karakterler düşünce savaş biter', () => {
    const s0 = koy(basla([sahip(20, ['whistle-of-hexonia'])]), 'foe1', { hp: 900, maxHp: 900 }), s = tamam(s0, cagri(s0, 'whistle-of-hexonia', 'dragon-of-hexonia-a')).state;
    const r = tamam(koy(s, 'pc1', { hp: 0, life: 'dead' }), { type: 'end_turn', actorId: 'pc1' }, seeded(1));
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'enemies']);
  });
  it('Anka küllerinden doğar: yumurtası ayaktayken düdüğe dönmez; savaş yumurtayla biterse doğuş canıyla kaydolur', () => {
    const ch = sahip(20, ['phoenix-whistle']);
    const s0 = koy(basla([ch]), 'foe1', { hp: 900, maxHp: 900 });
    let s = tamam(s0, cagri(s0, 'phoenix-whistle', 'kozmik-anka')).state;
    const y = savastakiYoldas(s, 'pc1')!;
    s = tamam(koy(s, y.id, { hp: 0 }), { type: 'end_turn', actorId: 'pc1' }).state;
    const yumurta = Object.values(s.combatants).find((c) => c.effects?.some((e) => e.k109?.eggOf === y.id))!;
    expect([yumurta.side, yumurta.ownerId, yumurta.yoldas?.ayaktaTutmaz, s.combatants[y.id]!.summon!.gone]).toEqual(['party', 'k0', true, undefined]);
    expect(applyBattleResult([ch], bitir(s))[0]!.dudukDurum!['phoenix-whistle']).toMatchObject({ canavar: 'kozmik-anka', hp: y.yoldas!.dogus });
    let dogdu = false;
    for (let k = 0; k < 40 && s.status === 'active' && !dogdu; k++) { s = tamam(s, { type: 'end_turn', actorId: currentActorId(s) }, seeded(k + 1)).state; dogdu = s.combatants[y.id]!.hp > 0; }
    expect(dogdu).toBe(true);
    expect(s.combatants[y.id]!.life).toBe('alive');
  });
});

describe('boss olarak yazılmış yaratıklar ve taş ejderha güçleri', () => {
  it('yarı can fazı ve takviye yok; efsanevi eylemini kullanır, dosta zarar verenini kullanmaz', () => {
    for (const [d, id] of [['phoenix-whistle', 'kozmik-anka'], ['bukrek-whistle', 'gonca-i-bukrek'], ['tarrasque-whistle', 'tarrasque'], ['whistle-of-hexonia', 'dragon-of-hexonia-a']] as const) {
      const s0 = basla([sahip(20, [d]), { ...sahip(20, []), id: 'k1' }]);
      let s = tamam(s0, cagri(s0, d, id)).state;
      const y = savastakiYoldas(s, 'pc1')!;
      expect(y.faz2, id).toBeUndefined();
      // Düşman yaratığın dibinde.
      const yer = s.map!.tiles.flatMap((r, row) => [...r].map((_, col) => ({ col, row }))).find((h) => gap(s, y, { size: 'L', pos: h }) === 2 && yerlesmeSorunu(s, s.combatants.foe1!, h) === null)!;
      s = koy(koy(s, y.id, { hp: 40 }), 'foe1', { hp: 900, maxHp: 900, pos: yer });
      const ev: BattleEvent[] = [];
      for (let k = 0; k < 24 && s.status === 'active'; k++) {
        const r = tamam(s, { type: 'end_turn', actorId: currentActorId(s) }, seeded(60 + k));
        // Turlar yalnız bitiriliyor: hasar ancak yoldaşın efsanevi eylemlerinden gelir ve partiye değmez.
        expect(['pc1', 'pc2'].map((p) => r.state.combatants[p]!.hp), id).toEqual(['pc1', 'pc2'].map((p) => s.combatants[p]!.hp));
        s = koy(r.state, y.id, { hp: 40 }); ev.push(...r.events);
      }
      expect(ev.some((e) => e.type === 'phase_changed' || (e.type === 'summoned' && e.combatant.side === 'party')), id).toBe(false);
      expect(ev.some((e) => e.type === 'legendary_used' && e.actorId === y.id), id).toBe(true);
      expect(ev.some((e) => e.type === 'save_resolved' && e.actorId === y.id && e.targetId === y.id), id).toBe(false);
      expect(['pc1', 'pc2'].some((p) => s.combatants[p]!.conditions.includes('Prone')), id).toBe(false);
    }
  }, 60_000);
  it('Gamma ve Alfa gücü çağrılınca; Sigma zafer gücü düdük taşındıkça (çağrılmadan)', () => {
    const s = basla([sahip(20, ['amethyst-whistle', 'sapphire-whistle'])]);
    expect(s.combatants.pc1!.tempHp ?? 0).toBe(0);
    expect(tamam(s, cagri(s, 'amethyst-whistle', 'gammawyrm')).state.combatants.pc1!.tempHp).toBeGreaterThan(0);
    expect(tamam(s, cagri(s, 'sapphire-whistle', 'alphawyrm')).state.combatants.pc1!.effects!.some((e) => e.id.startsWith('yoldas:tide-passage'))).toBe(true);
    const z0 = basla([sahip(9, ['crystal-whistle'])]);
    const z = koy(koy(z0, 'foe1', { hp: 0, life: 'dead' }), 'pc1', { hp: 5 });
    const r = tamam(z, { type: 'end_turn', actorId: 'pc1' });
    expect([r.state.status, r.state.combatants.pc1!.hp > 5]).toEqual(['finished', true]);
  });
});

describe('yapay zekânın çağırması', () => {
  it('kolay savaşta ve üçüncü turdan sonra çağırmaz; en güçlülerden sığanı çağırır; uçan düşmana uçanı seçer', () => {
    const karar = (s: BattleState): Command => chooseCommand(s);
    const kolay = basla([sahip(9, ['golden-whistle'])], { enemies: [{ monster: getMonster('goblin-minion'), count: 1 }] });
    expect(karar(kolay).type).not.toBe('call_companion');
    const zor = basla([sahip(9, ['golden-whistle'])], { enemies: [{ monster: getMonster('ogre'), count: 4 }] });
    const k = karar(zor);
    expect(k.type === 'call_companion' && getMonster(k.canavar).cr).toMatch(/^[56]$/);
    expect(karar({ ...zor, round: 3 }).type).not.toBe('call_companion');
    const ucan = Object.keys(zor.combatants).filter((x) => x.startsWith('foe')).reduce((s, id) => koy(s, id, { altitudeFt: 30, fly: 20 }), zor);
    const u = karar(ucan);
    expect(u.type === 'call_companion' && (getMonster(u.canavar).fly ?? 0)).toBeGreaterThan(0);
  });
});

// Görev BINEK-DENIZ-HAVA (221): düdükle gelen eğitimli yaratığa binilince kontrollü; bağı çağrılan yaratıkta da çalışır.
describe('düdükle çağırıp binme (221)', () => {
  /** Çağırır, binici yanına konur, biner. */
  const cagirBin = (duduk: string, id: string, v = 221) => {
    let s: BattleState = { ...basla([sahip(20, [duduk])]), kuralSurumu: v };
    s = koy(s, 'foe1', { hp: 900, maxHp: 900 });
    s = tamam(s, cagri(s, duduk, id)).state;
    const y = savastakiYoldas(s, 'pc1')!;
    const yer = [...Array(13).keys()].flatMap((r) => [...Array(13).keys()].map((c) => ({ col: y.pos!.col - 6 + c, row: y.pos!.row - 6 + r })))
      .find((h) => !yerlesmeSorunu(s, s.combatants.pc1!, h) && gap(s, { ...s.combatants.pc1!, pos: h }, y) === 1)!;
    s = koy(s, 'pc1', { pos: yer });
    return { s, y, r: yap(s, { type: 'mount', actorId: 'pc1', mountId: y.id }) };
  };
  it.each([['steel-whistle', 'hippogriff'], ['steel-whistle', 'griffon'], ['steel-whistle', 'pegasus'], ['steel-whistle', 'night-raven'], ['steel-whistle', 'white-eagle'], ['wooden-whistle', 'skyelk'],
    ['steel-whistle', 'manta-otter'], ['golden-whistle', 'coral-tortoise'], ['steel-whistle', 'coral-seadragon-young'], ['golden-whistle', 'coral-seadragon'], ['diamond-whistle', 'coral-seadragon-elder']])('%s: %s çağrılır, binilir, kontrollü', (d, id) => {
    const { s, y, r } = cagirBin(d, id);
    expect(s.combatants[y.id]!.controlledBy).toBeUndefined();
    if (!r.ok) throw new Error(r.error);
    expect(r.state.combatants[y.id]!.controlledBy).toBe('pc1');
    // İnince yine kendi turunda (bugünkü gibi).
    const in_ = tamam(r.state, { type: 'dismount', actorId: 'pc1' }).state;
    expect(in_.combatants[y.id]!.controlledBy).toBeUndefined();
  });
  it('Mercan Kabuğu ve taş ejderhanın bağı çağrılanda da çalışır; bağlı ejderha da kontrollü', () => {
    const m = cagirBin('golden-whistle', 'coral-seadragon').r;
    if (!m.ok) throw new Error(m.error);
    expect(m.state.combatants.pc1!.effects?.some((e) => e.name === 'Mercan Kabuğu' && e.waterBreathing)).toBe(true);
    const e = cagirBin('sapphire-whistle', 'alphawyrm');
    if (!e.r.ok) throw new Error(e.r.error);
    expect(e.r.state.combatants[e.y.id]!.controlledBy).toBe('pc1');
    expect(e.r.state.combatants.pc1!.effects?.some((x) => x.sourceId === e.y.id)).toBe(true);
  });
  it('220: Hippogriff genel düdükle gelmez; çağrılan at kontrollü olmaz', () => {
    const s = { ...basla([sahip(20, ['steel-whistle'])]), kuralSurumu: 220 };
    expect(hata(s, cagri(s, 'steel-whistle', 'hippogriff'))).not.toBeNull();
    const { r, y } = cagirBin('steel-whistle', 'warhorse', 220);
    if (r.ok) expect(r.state.combatants[y.id]!.controlledBy).toBeUndefined();
  });
});
