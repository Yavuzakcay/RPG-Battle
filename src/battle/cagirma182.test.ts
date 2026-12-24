/**
 * Kural sürümü 182 (Görev MALEK-CAGIRMA, `cagirSurum.ts`): boss profilinin çağırması (`cagirma.ts`), süzülmesi (`suzulme.ts`) ve
 * Finger of Death zombisi. Sahne: açık alan; yedi Malek kâğıdı ve saf profil.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import kagitlar from '../../data/kagit-dusmanlar.json';
import { kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { katalogMonsters, monsters } from '../data';
import { distance, hexKey, type Offset } from '../rules/hex';
import { loadMap, RAW_MAPS } from '../map/maps';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { chooseCommand } from './ai';
import { bossProfilHatalari, type BossProfil } from './bossProfil';
import { belirmeYerleri, birimKaydi, cagriSayaclari, dalgaTuru } from './cagirma';
import { CAGIR_VERSION, cagirOn } from './cagirSurum';
import { currentActorId, winnerOf } from './common';
import { highGroundOf } from './cover';
import { setDefaultRuleVersion } from './create';
import { contextFor } from '../ui/session';
import { GM, mk } from './fixtures';
import { hovers } from './flight';
import { execute, startBattle } from './index';
import { CURRENT_RULES } from './ruleVersion';
import { suzulmeYasak } from './suzulme';
import { KANAT_ID, SUZULME_ID } from './suzulmeCore';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const RENKLER = ['azurit', 'kizil', 'yesim', 'altin', 'ak', 'mor'] as const;
const H = (col: number, row = 7): Offset => ({ col, row });
const profil = (hal: string) => (kagitlar.kagitlar as unknown as Record<string, { sheet: { bossProfili: BossProfil } }>)[`malek-${hal}`]!.sheet.bossProfili;
const malek = (hal: string): Combatant => sheetFoeCombatant(kagitSheet(`kagit:malek-${hal}`)!, { id: 'B' });
const kisi = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: id, hp: 9000, maxHp: 9000, ac: 17, level: 17, ...p });
beforeAll(() => registerFixtureMap());
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

/** Açık alan (31×15): boss (8,7), parti sağda; sıra boss, P1, P2…; tur 1, boss oynuyor. `zemin`: satır → harf dizisi. */
function sahne(boss: Combatant, o: { v?: number; bossYer?: Offset; parti?: Array<[Combatant, Offset]>; zemin?: (c: number, r: number) => string; tur?: number; sira?: string[] } = {}): BattleState {
  const parti = o.parti ?? [[kisi('P1'), H(16)], [kisi('P2'), H(17, 9)]];
  const parts = [boss, ...parti.map(([c]) => c)];
  const s = startBattle('cagir', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: o.v ?? CAGIR_VERSION, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false, heatWave: false } } } as never).state;
  const combatants: Record<string, Combatant> = { ...s.combatants, B: { ...(s.combatants.B as Combatant), pos: o.bossYer ?? H(8) } };
  for (const [c, p] of parti) combatants[c.id] = { ...(s.combatants[c.id] as Combatant), pos: p };
  return { ...s, status: 'active', round: o.tur ?? 1, order: o.sira ?? parts.map((c) => c.id), turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 15 }, (_, r) => Array.from({ length: 31 }, (_x, c) => o.zemin?.(c, r) ?? '.').join('')), objects: [], zones: [] } };
}
const dene = (s: BattleState, cmd: Command, rng: () => number = () => 0.5) => execute(s, cmd, contextFor(s, 'actorId' in cmd ? cmd.actorId : ''), rng);
const yap = (s: BattleState, cmd: Command, rng: () => number = () => 0.5): { state: BattleState; events: BattleEvent[] } => {
  const r = dene(s, cmd, rng);
  if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`);
  return r;
};
const bitir = (s: BattleState) => yap(s, { type: 'end_turn', actorId: currentActorId(s) }).state;
/** `tur`. turda B'nin sırasına dek herkes turunu bitirir. */
const bossaDek = (s0: BattleState, tur: number) => { let s = s0; for (let i = 0; i < 400 && !(s.round === tur && currentActorId(s) === 'B'); i++) s = bitir(s); expect([s.round, currentActorId(s)]).toEqual([tur, 'B']); return s; };
const kullar = (s: BattleState) => Object.values(s.combatants).filter((c) => c.summon?.by === 'B' && !c.summon.gone && c.hp > 0);

describe('veri', () => {
  it('altı renkli hâl aynı çağırma satırını, Kara iki Yankı satırını taşır; profil geçerli', () => {
    for (const h of RENKLER) {
      expect(profil(h).cagirma).toEqual([{ birim: 'cekirdek-kulu', gorunum: h, sayi: 4, ilkTur: 1, aralik: 4, ustSinir: 8 }]);
      expect(bossProfilHatalari(profil(h))).toEqual([]);
      expect(profil(h).suzulme).toEqual(h === 'altin' ? { ft: 5, ucusFt: 15 } : { ft: 5 });
    }
    expect(profil('kara').cagirma).toEqual([{ birim: 'cekirdek-yankisi', gorunum: [...RENKLER], sayi: 2, faz: 2, yer: 'yakin' }]);
    expect(bossProfilHatalari(profil('kara'))).toEqual([]);
  });

  it('Çekirdek Kulu: tek stat bloğu, hasar türü ve bağışıklık görünümden; SRD listesinde yok', () => {
    expect(monsters.some((m) => m.id.startsWith('cekirdek'))).toBe(false);
    const kul = katalogMonsters.find((m) => m.id === 'cekirdek-kulu')!;
    expect([kul.size, kul.creatureType, kul.hp, kul.ac, kul.speed, kul.attacks.length, kul.multiattack]).toEqual(['M', 'construct', 25, 14, 30, 1, false]);
    expect([kul.attacks[0]!.bonus, kul.attacks[0]!.damageDice]).toEqual([8, '1d8+4']);
    const turler = Object.fromEntries(RENKLER.map((h) => [h, birimKaydi(profil(h).cagirma![0]!, h)]));
    expect(RENKLER.map((h) => turler[h]!.attacks[0]!.damageType)).toEqual(['force', 'fire', 'acid', 'lightning', 'cold', 'psychic']);
    for (const h of RENKLER) expect(turler[h]!.immunities).toContain(turler[h]!.attacks[0]!.damageType);
    expect(turler.kizil!.attacks[0]!.damage).toBe('8 (1d8 + 4) Fire damage.');
    expect(turler.mor!.avatar).toBe('boss/cekirdek-kulu-mor.webp');
  });

  it('ayar düğmeleri: can ve hasar çarpanı', () => {
    const m = birimKaydi({ birim: 'cekirdek-kulu', gorunum: 'ak', sayi: 4, ilkTur: 1, aralik: 4, can: 12, hasarCarpani: 0.5 }, 'ak');
    expect([m.hp, m.attacks[0]!.damageDice]).toEqual([12, '1d8+2']);
  });

  it('doğrulama', () => {
    const hata = (cagirma: unknown) => bossProfilHatalari({ cagirma } as never);
    const iyi = { birim: 'cekirdek-kulu', sayi: 4, ilkTur: 1, aralik: 4 };
    expect(hata([iyi])).toEqual([]);
    for (const kotu of [{ ...iyi, birim: 'yok' }, { ...iyi, sayi: 0 }, { ...iyi, faz: 2 }, { birim: 'cekirdek-kulu', sayi: 1 }, { ...iyi, gorunum: 'pembe' }, { ...iyi, can: 9 }, { ...iyi, can: 41 }, { ...iyi, x: 1 },
      { birim: 'cekirdek-yankisi', sayi: 2, faz: 2, gorunum: ['ak'] }]) expect(hata([kotu]).length, JSON.stringify(kotu)).toBeGreaterThan(0);
    expect(hata([]).length).toBeGreaterThan(0);
    expect(bossProfilHatalari({ suzulme: { ft: 10 } } as never).length).toBe(1);
    expect(bossProfilHatalari({ suzulme: { ft: 5, ucusFt: 12 } } as never).length).toBe(1);
  });
});

describe('dalga', () => {
  it('1, 5, 9, 13… turda', () => {
    const spec = profil('ak').cagirma![0]!;
    expect(Array.from({ length: 14 }, (_, i) => i + 1).filter((r) => dalgaTuru(spec, r))).toEqual([1, 5, 9, 13]);
  });

  it('boss ilk sıradaysa savaşın başında, değilse kendi turunun başında; eylem harcamaz, Kul o tur oynamaz', () => {
    const s0 = sahne(malek('ak'), { sira: ['P1', 'B', 'P2'] });
    expect(kullar(s0)).toHaveLength(0);
    const r = yap(s0, { type: 'end_turn', actorId: 'P1' });
    const s = r.state;
    expect(kullar(s)).toHaveLength(4);
    expect(r.events.filter((e) => e.type === 'summoned')).toHaveLength(4);
    expect(s.combatants.B!.economy).toMatchObject({ action: false, bonus: false });
    // Sırada çağıranın hemen ardında, ama bu tur atlanır.
    expect(s.order.slice(0, 6)).toEqual(['P1', 'B', ...kullar(s).map((c) => c.id)]);
    let t = bitir(s);
    expect(currentActorId(t)).toBe('P2');
    t = bitir(bitir(bitir(t)));
    expect(t.round).toBe(2);
    expect(kullar(t).map((c) => c.id)).toContain(currentActorId(t));
    for (const k of kullar(s)) {
      expect([k.hp, k.ac, k.side, k.name.startsWith('Core Thrall')]).toEqual([25, 14, 'enemies', true]);
      expect(k.attacks).toHaveLength(1);
      expect(k.immunities).toContain('cold');
    }
  });

  it('start_battle: ilk sıradaki boss 1. tur dalgasını çağırır', () => {
    const s0 = startBattle('c', 'l-kavurucu-s-cak', [malek('altin'), kisi('P1')], () => 0.5, { kuralSurumu: CAGIR_VERSION, map: { id: 'col', variantId: 'gunduz' } } as never).state;
    const s1: BattleState = { ...s0, status: 'setup', combatants: { B: { ...s0.combatants.B!, pos: H(10, 3), initiative: 30 }, P1: { ...s0.combatants.P1!, pos: H(2, 3), initiative: 1 } }, order: ['B', 'P1'] };
    const r = execute(s1, { type: 'start_battle' }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect(currentActorId(r.state)).toBe('B');
    expect(kullar(r.state)).toHaveLength(4);
    expect(r.state.combatants.B!.effects!.some((e) => e.id === KANAT_ID)).toBe(true);
  });

  it('5. turda dört tane daha, sahada en çok 8; 9. turda ölenlerin yeri dolar', () => {
    let s = bossaDek(sahne(malek('mor'), { sira: ['P1', 'B', 'P2'] }), 1);
    s = bossaDek(s, 4);
    expect(kullar(s)).toHaveLength(4);
    s = bossaDek(s, 5);
    expect(kullar(s)).toHaveLength(8);
    const [a, b] = kullar(s);
    s = { ...s, combatants: { ...s.combatants, [a!.id]: { ...a!, hp: 0 }, [b!.id]: { ...b!, hp: 0 } } };
    s = bossaDek(s, 9);
    expect(kullar(s)).toHaveLength(8);
    expect(new Set(Object.values(s.combatants).filter((c) => c.pos && c.hp > 0).map((c) => hexKey(c.pos!))).size).toBe(Object.values(s.combatants).filter((c) => c.pos && c.hp > 0).length);
  });

  it('çağıran Incapacitated ise dalga atlanır, ertelenmez', () => {
    let s = sahne(malek('ak'), { sira: ['P1', 'B', 'P2'] });
    s = { ...s, combatants: { ...s.combatants, B: { ...s.combatants.B!, conditions: ['Stunned'], conditionTimers: [] } } };
    s = bitir(s);
    expect(kullar(s)).toHaveLength(0);
    s = { ...s, combatants: { ...s.combatants, B: { ...s.combatants.B!, conditions: [] } } };
    expect(kullar(bossaDek(s, 2))).toHaveLength(0);
    expect(kullar(bossaDek(s, 5))).toHaveLength(4);
  });

  it('yer yetmezse sığan kadarı: duvarla çevrili bossun yanında iki boş altıgen', () => {
    const bos = new Set(['8,7', '9,7', '10,7']);
    const s = bitir(sahne(malek('ak'), { sira: ['P1', 'B', 'P2'], zemin: (c, r) => (c < 14 && !bos.has(`${c},${r}`) ? 's' : '.') }));
    expect(kullar(s).map((c) => hexKey(c.pos!)).sort()).toEqual(['10,7', '9,7']);
  });

  it('belirme noktası olan haritada oradan; dolu noktanın yakınından; yoksa çağıranın yanı', () => {
    const raw = RAW_MAPS.find((m) => m.id === 'uc-ft-ornek')!;
    expect(loadMap({ ...raw, belirme: [[3, 3], [20, 10]] }).belirme).toEqual([{ col: 2, row: 2 }, { col: 19, row: 9 }]);
    expect(() => loadMap({ ...raw, belirme: [[13, 5]] })).toThrow(/belirme noktası/);
    const s = sahne(malek('ak'));
    const yakin = belirmeYerleri(s, s.combatants.B!, 'M', 4);
    expect(yakin).toHaveLength(4);
    for (const h of yakin) expect(distance(h, H(8))).toBe(1);
  });

  it('çağıran düşünce Kullar kaybolur; tarafı ayakta tutmazlar', () => {
    let s = bitir(sahne(malek('ak'), { sira: ['P1', 'B', 'P2'] }));
    s = { ...s, combatants: { ...s.combatants, B: { ...s.combatants.B!, hp: 0 } } };
    expect(winnerOf(s)).toBe('party');
    const r = dene(s, { type: 'end_turn', actorId: 'B' });
    expect(r.ok && kullar(r.state)).toEqual([]);
  });

  it('181: ne çağırma ne süzülme; profil kopyasında alanlar yok', () => {
    expect([cagirOn({ kuralSurumu: 182 }), cagirOn({ kuralSurumu: 181 }), cagirOn(undefined)]).toEqual([true, false, false]);
    setDefaultRuleVersion(181);
    const b = malek('altin');
    expect([b.bossProfil!.cagirma, b.bossProfil!.suzulme, b.effects, b.traits?.includes('hover') ?? false]).toEqual([undefined, undefined, undefined, false]);
    expect(kullar(bossaDek(sahne(b, { v: 181, sira: ['P1', 'B', 'P2'] }), 5))).toHaveLength(0);
  });
});

describe('Yankı (faz çağırması)', () => {
  const faza = (rng: () => number) => {
    let s = sahne(malek('kara'), { sira: ['P1', 'B', 'P2'] });
    const b = s.combatants.B!;
    s = { ...s, combatants: { ...s.combatants, B: { ...b, hp: Math.floor(b.maxHp / 2) } } };
    return yap(s, { type: 'end_turn', actorId: 'P1' }, rng).state;
  };
  it('Faz 2\'ye geçince iki farklı renkte iki Yankı: 40 can, AC 15, tek ışın 3d8, yarı saydam; Kul yok', () => {
    let i = 0;
    const s = faza(() => ((i++ * 7919) % 100) / 100);
    const y = kullar(s);
    expect(y).toHaveLength(2);
    expect(new Set(y.map((c) => c.avatar!.src)).size).toBe(2);
    for (const c of y) {
      expect([c.hp, c.ac, c.attacks.length, c.attacks[0]!.damageDice, c.attacks[0]!.ranged]).toEqual([40, 15, 1, '3d8', true]);
      expect(c.avatar!.src).toMatch(/^boss\/malek-(azurit|kizil|yesim|altin|ak|mor)\.webp$/);
      expect(c.avatar!.opacity).toBe(0.5);
      expect(c.name).toMatch(/ Echo$/);
    }
    // Bir kez: sonraki turlarda yenisi gelmez.
    expect(Object.values(bossaDek(s, 5).combatants).filter((c) => c.summon?.by === 'B')).toHaveLength(2);
  });
});

describe('geri sayım (arayüz)', () => {
  it('kalan tur ve bir tur kala belirme yerleri', () => {
    let s = sahne(malek('ak'), { sira: ['P1', 'B', 'P2'] });
    expect(cagriSayaclari(s)).toMatchObject([{ ownerId: 'B', birim: 'cekirdek-kulu', kalan: 0, sahada: 0, ustSinir: 8 }]);
    expect(cagriSayaclari(s)[0]!.yerler).toHaveLength(4);
    s = bitir(s);
    expect(cagriSayaclari(s)[0]).toMatchObject({ kalan: 4, sahada: 4, yerler: [] });
    s = bossaDek(s, 4);
    expect(cagriSayaclari(s)[0]!.kalan).toBe(1);
    expect(cagriSayaclari(s)[0]!.yerler.length).toBe(4);
    expect(cagriSayaclari(sahne(malek('kara')))).toEqual([]);
  });
});

describe('süzülme', () => {
  const uYol = (c: number) => (c >= 10 && c <= 12 ? 'u' : '.');
  it('yarığın üstünden geçer, yürüme hızında; zorlu arazi, buz işlemez', () => {
    const s = sahne(malek('ak'), { zemin: uYol });
    const b = s.combatants.B!;
    expect(hovers(b)).toBe(true);
    expect(b.effects!.find((e) => e.id === SUZULME_ID)).toMatchObject({ fly: b.speed, hover: true, flyCapFt: 5 });
    const r = yap(s, { type: 'move', actorId: 'B', to: H(13) });
    expect(r.state.combatants.B!.pos).toEqual(H(13));
    expect(r.state.combatants.B!.movementUsed).toBe(5);
    // Yürüyen geçemez.
    const y = { ...s, combatants: { ...s.combatants, B: { ...b, effects: [] } } };
    expect(dene(y, { type: 'move', actorId: 'B', to: H(13) }).ok).toBe(false);
    const zor = sahne(malek('ak'), { zemin: (c) => (c >= 9 && c <= 12 ? 'r' : '.') });
    expect(yap(zor, { type: 'move', actorId: 'B', to: H(12) }).state.combatants.B!.movementUsed).toBe(4);
  });

  it('en çok 5 ft; yakın dövüş erişiminde kalır, yüksek zemin almaz', () => {
    const kilic = { label: 'Longsword', attackBonus: 11, damage: '1d8+5', damageType: 'slashing', ranged: false, reach: 5, spell: false, tag: 'longsword', weaponId: 'longsword', ability: 'str', properties: [], enchant: 1 };
    let s = sahne(malek('ak'), { parti: [[kisi('P1', { weaponOptions: [kilic as never] }), H(9)], [kisi('P2'), H(20)]] });
    expect(dene(s, { type: 'vertical_move', actorId: 'B', toFt: 10 }).ok).toBe(false);
    s = yap(s, { type: 'vertical_move', actorId: 'B', toFt: 5 }).state;
    expect(s.combatants.B!.altitudeFt).toBe(5);
    s = { ...s, turnIndex: s.order.indexOf('P1') };
    expect(yap(s, { type: 'attack', actorId: 'P1', targetId: 'B', option: s.combatants.P1!.weaponOptions[0]! }).events.some((e) => e.type === 'attack_resolved')).toBe(true);
    expect(highGroundOf(s, s.combatants.B!, s.combatants.P1!)?.side ?? 0).toBe(0);
  });

  it('Incapacitated ve hızı 0 iken düşmez', () => {
    let s = sahne(malek('ak'));
    s = yap(s, { type: 'vertical_move', actorId: 'B', toFt: 5 }).state;
    const b = s.combatants.B!;
    const r = yap({ ...s, combatants: { ...s.combatants, B: { ...b, conditions: ['Stunned'] } } }, { type: 'end_turn', actorId: 'B' });
    expect(r.state.combatants.B!.altitudeFt).toBe(5);
    expect(r.events.some((e) => e.type === 'map_effect' && e.rule === 'fall')).toBe(false);
  });

  it('Altın: kendi turunda en çok 15 ft, tur sonunda hasarsız 5 ft; başkasının turunda uçuşu yok', () => {
    let s = bitir(sahne(malek('altin'), { sira: ['P1', 'B', 'P2'] }));
    expect(s.combatants.B!.effects!.some((e) => e.id === KANAT_ID)).toBe(true);
    expect(dene(s, { type: 'vertical_move', actorId: 'B', toFt: 20 }).ok).toBe(false);
    s = yap(s, { type: 'vertical_move', actorId: 'B', toFt: 15 }).state;
    expect(s.combatants.B!.altitudeFt).toBe(15);
    const can = s.combatants.B!.hp;
    s = bitir(s);
    expect([s.combatants.B!.altitudeFt, s.combatants.B!.hp, s.combatants.B!.effects!.some((e) => e.id === KANAT_ID)]).toEqual([5, can, false]);
    // Öteki hâllerde uçuş etkisi hiç yok.
    expect(bitir(sahne(malek('ak'), { sira: ['P1', 'B', 'P2'] })).combatants.B!.effects!.some((e) => e.id === KANAT_ID)).toBe(false);
  });

  it('Altın uçuş inişinde altı doluysa yanına iner', () => {
    let s = bitir(sahne(malek('altin'), { sira: ['P1', 'B', 'P2'], parti: [[kisi('P1'), H(18)], [kisi('P2'), H(9)]] }));
    s = yap(s, { type: 'move', actorId: 'B', to: H(9), toFt: 15 }).state;
    expect(s.combatants.B!.pos).toEqual(H(9));
    s = bitir(s);
    const b = s.combatants.B!;
    // 5 ft düzeyi Medium P2'nin üstünde boş: aynı altıgende kalabilir; yer düzeyini paylaşmaz.
    expect(b.altitudeFt === 5 || distance(b.pos!, H(9)) > 0).toBe(true);
  });

  /** Yapay zekâ bossun turunu bitirene dek oynatır. */
  const oyna = (s0: BattleState) => {
    let s = s0;
    for (let i = 0; i < 14 && currentActorId(s) === 'B' && s.status === 'active'; i++) {
      const cmd = chooseCommand(s);
      s = yap(s, cmd).state;
      if (cmd.type === 'end_turn') break;
    }
    return s;
  };
  it('yapay zekâ turunu yarığın, lavın üstünde bitirmez', () => {
    for (const harf of ['u', '~']) for (const hal of ['ak', 'altin', 'kizil']) {
      // Geniş engel: hız yetmez, ortasında durmak zorunda kalırdı.
      const s = oyna(sahne(malek(hal), { zemin: (c) => (c >= 10 && c <= 15 ? harf : '.'), parti: [[kisi('P1'), H(17)], [kisi('P2'), H(18, 9)]] }));
      const p = s.combatants.B!.pos!;
      expect(s.map!.tiles[p.row]![p.col], `${hal} ${harf}`).toBe('.');
    }
  });

  it('üstüne itilmişse turu bitirmeden çıkar', () => {
    const s0 = sahne(malek('ak'), { bossYer: H(11), zemin: uYol });
    expect(suzulmeYasak(s0, s0.combatants.B!, H(11))).toBe(true);
    const p = oyna(s0).combatants.B!.pos!;
    expect(p.col < 10 || p.col > 12).toBe(true);
  });

  it('partinin ulaşamadığı adada durmaz', () => {
    const ada = (c: number, r: number) => (c >= 2 && c <= 6 && r >= 5 && r <= 9 && !(c >= 3 && c <= 5 && r >= 6 && r <= 8) ? 'u' : '.');
    const s = sahne(malek('ak'), { zemin: ada });
    expect(suzulmeYasak(s, s.combatants.B!, H(4))).toBe(true);
    expect(suzulmeYasak(s, s.combatants.B!, H(9))).toBe(false);
  });
});

describe('Finger of Death', () => {
  const oldur = (v: number, p: Partial<Combatant>) => {
    setDefaultRuleVersion(v);
    const kara = malek('kara');
    let s = sahne(kara, { v, parti: [[kisi('P1', { hp: 20, maxHp: 20, ...p }), H(12)], [kisi('P2'), H(20)]] });
    s = { ...s, combatants: { ...s.combatants, B: { ...s.combatants.B!, spellNames: [...new Set([...s.combatants.B!.spellNames, 'Finger of Death'])] } } };
    return yap(s, { type: 'cast_spell', actorId: 'B', spellName: 'Finger of Death', targetId: 'P1', slotLevel: 7 } as Command, () => 0.3).state;
  };
  const zombi = (s: BattleState) => Object.values(s.combatants).find((c) => c.id === 'P1-zombie');
  it('kâğıt düşmanın öldürdüğü karakter Zombie olarak onun yanında kalkar; 181\'de kalkmaz', () => {
    const s = oldur(182, {});
    expect(s.combatants.P1!.life).toBe('dead');
    expect(zombi(s)).toMatchObject({ side: 'enemies', monsterId: 'zombie', summon: { by: 'B' } });
    expect(zombi(oldur(181, {}))).toBeUndefined();
  });
  it('0 HP\'de ölüm kurtarması atan (ölmemiş) karakter kalkmaz', () => {
    const s = oldur(182, { maxHp: 9000 });
    expect(s.combatants.P1!.hp).toBe(0);
    expect(s.combatants.P1!.life).toBe('dying');
    expect(zombi(s)).toBeUndefined();
  });
  it('tür yazılı canavar eskisi gibi: Humanoid kalkar, Beast kalkmaz (iki sürümde)', () => {
    for (const v of [181, 182]) {
      expect(!!zombi(oldur(v, { creatureType: 'humanoid', monsterId: 'bandit' })), `humanoid ${v}`).toBe(true);
      expect(!!zombi(oldur(v, { creatureType: 'beast', monsterId: 'wolf' })), `beast ${v}`).toBe(false);
    }
  });
});
