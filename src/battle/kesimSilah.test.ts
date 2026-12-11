/**
 * Görev KESIM-VE-EKLEME C: beş yeni katalog silahı (Twins of Night and Day iki kayıt: motor bir eşyayı tek silaha bağlar).
 * Çalışan güçler mevcut alanlarla: `onHit` (silah süzgeci `weaponId`, `vs`, `replaceType`), `passive` ışık, `paket.s110` ekHasar
 * (`hedefYariCan`, `hedefBoyut:H`), `paket.s113` alanKurtulma (taban katmanda uzun dinlenmeli yük). KANCA-121 isteyen güçler
 * veride `planli`; kural sürümü değişmedi.
 * Görev KANCA-122 D: planlı güçler A alanlarıyla bağlandı (kural sürümü 122+, `paket.s122` + `onHit.forceType`); 121 ve altı eski.
 * Planlı kalan yok: Twins Tek Uyum (ortak uyum yuvası `uyumGrubu`) ve Bükrek Fang Kum Duyusu (`algi.titresimFt`) YAKINDA-SIFIR Tur 5'te (136) bağlandı.
 */
import { describe, expect, it } from 'vitest';
import katalog from '../../data/items-katalog.json';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { itemBag } from './paket/bag';
import { P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { itemResources } from '../rules/itemCharges';
import { CURRENT_RULES } from './ruleVersion';
import { KANCA122_VERSION } from './kanca122Surum';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import type { CharacterSheet } from '../rules/stats';

type K = { id: string; name: string; katalog: { taban: string; ozellikler: Array<{ ad: string; durum: string; not?: string }> } };
const KAT = (katalog as unknown as { esyalar: K[] }).esyalar;
const IDS = ['twins-of-night-and-day-day', 'twins-of-night-and-day-night', 'under-flame', 'sacred-yataghan', 'bukrek-fang', 'bukrek-blade'];

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames }) as CharacterSheet;

function arena(itemNames: string[], weapons: string[], foe: Partial<Combatant> = {}, v = CURRENT_RULES): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames, weapons), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, ...foe })];
  const s0 = startBattle('kesim-c', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const combatants = { ...s0.combatants };
  for (const [id, p] of Object.entries({ A: { col: 4, row: 3 }, B: { col: 5, row: 3 } })) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
/** Bu silahla vuruşun ek hasarları: etiket → tür. */
const extras = (s: BattleState, weaponId: string): Array<{ label: string; type: string }> => {
  const o = s.combatants.A!.weaponOptions.find((x) => x.weaponId === weaponId && !x.ranged && !x.offhand) as AttackOption;
  const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 30 } }, P1, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  return ((r.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>).extra ?? []).map((x) => ({ label: x.label, type: x.type }));
};
const has = (xs: Array<{ label: string; type: string }>, label: string, type: string) => xs.some((x) => x.label === label && x.type === type);

describe('KESIM-VE-EKLEME C: beş silah', () => {
  it('kayıtlar: taban silah, uyum, planlı güçler KANCA-121 notuyla', () => {
    for (const id of IDS) {
      const k = KAT.find((x) => x.id === id);
      expect(k, id).toBeDefined();
      for (const o of k!.katalog.ozellikler.filter((x) => x.durum === 'planli' && x.ad !== 'Tek Uyum' && x.ad !== 'Kum Duyusu')) expect(o.not, `${id}/${o.ad}`).toContain('KANCA-121');
    }
    expect(KAT.filter((x) => IDS.includes(x.id)).map((x) => x.katalog.taban)).toEqual(['scimitar', 'shortsword', 'longsword', 'longsword', 'dagger', 'greatsword']);
  });

  it('Twins: gündüz alevi yalnız Scimitar, gece ayazı yalnız Shortsword ile', () => {
    const s = arena(['Twin of Day', 'Twin of Night'], ['Scimitar', 'Shortsword']);
    const sc = extras(s, 'scimitar');
    const ss = extras(s, 'shortsword');
    expect(has(sc, 'Twin of Day', 'fire')).toBe(true);
    expect(has(sc, 'Twin of Night', 'cold')).toBe(false);
    expect(has(ss, 'Twin of Night', 'cold')).toBe(true);
    expect(has(ss, 'Twin of Day', 'fire')).toBe(false);
  });

  it('Under Flame: yarı canın altındaki hedefe +2d10 nekrotik; silah seçeneğine nekrotik tür', () => {
    const full = arena(['Under Flame'], ['Longsword']);
    expect(has(extras(full, 'longsword'), 'Under Flame', 'necrotic')).toBe(false);
    const half = arena(['Under Flame'], ['Longsword'], { hp: 90 });
    expect(has(extras(half, 'longsword'), 'Under Flame', 'necrotic')).toBe(true);
    // KANCA-122 D: 122+ zorunlu tür (`forceType`), 121 ve altı TE99 en iyi tür seçeneği.
    expect(full.combatants.A!.weaponOptions.filter((o) => o.weaponId === 'longsword').every((o) => o.damageType === 'necrotic' && !o.altDamageType)).toBe(true);
    const old = arena(['Under Flame'], ['Longsword'], {}, KANCA122_VERSION - 1);
    expect(old.combatants.A!.weaponOptions.filter((o) => o.weaponId === 'longsword').every((o) => o.altDamageType === 'necrotic')).toBe(true);
    // 109 savaşta s110 katmanı yok.
    expect(itemBag(['Under Flame'], 109)).toBeUndefined();
  });

  it('Sacred Yataghan: Fiend/Undead\'e +2d10 ışıltı, 30 + 30 ft ışık, günde bir Nur Patlaması (113+)', () => {
    expect(has(extras(arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'undead' }), 'longsword'), 'Sacred Yataghan', 'radiant')).toBe(true);
    const beast = arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'beast' });
    expect(has(extras(beast, 'longsword'), 'Sacred Yataghan', 'radiant')).toBe(false);
    expect(beast.combatants.A!.effects?.find((e) => e.id === 'item:sacred-yataghan')).toMatchObject({ light: 6, lightDim: 6 });
    const b113 = itemBag(['Sacred Yataghan'], 113)!;
    expect(b113.bag.ozellikler.find((f) => f.key === 'esya:sacred-yataghan/nur')?.ilkeller[0]).toMatchObject({ tur: 'alanKurtulma', sekil: 'yayilim', boyFt: 30 });
    expect(b113.resources['pk-esya-sacred-yataghan-nur-patlamasi']).toBe(1);
    expect(itemBag(['Sacred Yataghan'], 112)!.bag.ozellikler.some((f) => f.key.endsWith('/nur'))).toBe(false);
    // Yük karakter durumunda tutulur, uzun dinlenmede dolar (günde bir).
    expect(itemResources(sheet(['Sacred Yataghan'], ['Longsword']))['pk-esya-sacred-yataghan-nur-patlamasi']).toBe(1);
  });

  it('Bükrek Fang +1d6 asit; Bükrek Blade yalnız Huge ve büyüğüne +2d10 asit', () => {
    expect(has(extras(arena(['Bükrek Fang'], ['Dagger']), 'dagger'), 'Bükrek Fang', 'acid')).toBe(true);
    expect(has(extras(arena(['Bükrek Blade'], ['Greatsword'], { size: 'H' }), 'greatsword'), 'Bükrek Blade', 'acid')).toBe(true);
    expect(has(extras(arena(['Bükrek Blade'], ['Greatsword'], { size: 'L' }), 'greatsword'), 'Bükrek Blade', 'acid')).toBe(false);
  });
});

// ------------------------------------------------------------------ KANCA-122 D

const OLD = KANCA122_VERSION - 1;
/** İlk çağrı `first`, sonrakiler `rest` (kritik vuruş + başarısız kurtulma). */
const seq = (first: number, rest: number): Rng => { let i = 0; return () => (i++ === 0 ? first : rest); };
const opt = (s: BattleState, weaponId: string): AttackOption =>
  ({ ...(s.combatants.A!.weaponOptions.find((x) => x.weaponId === weaponId && !x.ranged && !x.offhand) as AttackOption), attackBonus: 30 });
function hit(s: BattleState, weaponId: string, rng: Rng = () => 0.5): { s: BattleState; a: Extract<BattleEvent, { type: 'attack_resolved' }>; evs: BattleEvent[] } {
  const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: opt(s, weaponId) }, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return { s: r.state, a: r.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>, evs: r.events };
}
const patchA = (s: BattleState, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), ...p } } });

describe('KANCA-122 D: KESIM-VE-EKLEME silahlarının bağlanan güçleri', () => {
  it('kayıtlar: planlı güç yok (Tek Uyum ve Kum Duyusu Tur 5\'te bağlandı); s122 katmanı 121\'de yüklenmez', () => {
    const planned = KAT.filter((x) => IDS.includes(x.id)).flatMap((k) => k.katalog.ozellikler.filter((o) => o.durum === 'planli').map((o) => o.ad));
    expect(planned).toEqual([]);
    for (const n of ['Under Flame', 'Bükrek Blade']) {
      const tur = (v: number) => (itemBag([n], v)?.bag.ozellikler ?? []).flatMap((f) => f.ilkeller.map((p) => p.tur));
      expect(tur(KANCA122_VERSION).length, n).toBeGreaterThan(tur(OLD).length);
    }
    expect(itemBag(['Bükrek Fang'], OLD)).toBeUndefined();
  });

  it('İkiz Bağı: aynı turda Gündüz ve Gece aynı hedefe → hedef tepkisiz; tek ikiz ya da 121 → yok', () => {
    for (const v of [KANCA122_VERSION, OLD]) {
      const s = arena(['Twin of Day', 'Twin of Night'], ['Scimitar', 'Shortsword'], {}, v);
      const day = hit(s, 'scimitar');
      expect(day.s.combatants.B!.effects?.some((e) => e.noReactions) ?? false, `gündüz ${v}`).toBe(false);
      const night = hit(day.s, 'shortsword');
      const nr = night.s.combatants.B!.effects?.find((e) => e.noReactions);
      expect(!!nr, `ikiz ${v}`).toBe(v >= KANCA122_VERSION);
      if (nr) expect(nr.untilOwnTurnStart).toBe(true);
    }
    // Yalnız Gece İkizi iki kez: bağ yok.
    const s = arena(['Twin of Night'], ['Shortsword']);
    expect(hit(hit(s, 'shortsword').s, 'shortsword').s.combatants.B!.effects?.some((e) => e.noReactions) ?? false).toBe(false);
  });

  it('Under Flame: Kapanmayan Yara (hedefin sonraki turunun başına dek) ve Can Çalma (turda bir, nekrotiğin yarısı)', () => {
    const s = patchA(arena(['Under Flame'], ['Longsword']), { hp: 10 });
    const h1 = hit(s, 'longsword');
    const wound = h1.s.combatants.B!.effects?.find((e) => e.noHeal);
    expect(wound).toMatchObject({ untilOwnTurnStart: true });
    expect(h1.a.damageType).toBe('necrotic');
    // Uygulanan toplam (ekler dahil); bütün ekler de nekrotik (Söndüren Yara) ya da yok.
    const nec = h1.a.appliedDamage - (h1.a.extra ?? []).filter((x) => x.type !== 'necrotic').reduce((n, x) => n + x.applied, 0);
    const heal = h1.evs.find((e) => e.type === 'healed' && e.targetId === 'A') as Extract<BattleEvent, { type: 'healed' }> | undefined;
    expect(heal?.amount).toBe(Math.min(Math.floor(nec / 2), s.combatants.A!.maxHp - 10));
    // Turda bir: ikinci isabette can yok.
    const h2 = hit(h1.s, 'longsword');
    expect(h2.evs.some((e) => e.type === 'healed' && e.targetId === 'A')).toBe(false);
    // 121: ikisi de yok.
    const o = hit(patchA(arena(['Under Flame'], ['Longsword'], {}, OLD), { hp: 10 }), 'longsword');
    expect(o.s.combatants.B!.effects?.some((e) => e.noHeal) ?? false).toBe(false);
    expect(o.evs.some((e) => e.type === 'healed')).toBe(false);
  });

  it('Sacred Yataghan: silah hasarı ışıltı (Nur Ağzı), kritikte Blinded (DC 18 CON), Nur Patlaması Fiend/Undead dezavantajı', () => {
    const s = arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'beast' });
    expect(s.combatants.A!.weaponOptions.filter((o) => o.weaponId === 'longsword').every((o) => o.damageType === 'radiant')).toBe(true);
    expect(arena(['Sacred Yataghan'], ['Longsword'], {}, OLD).combatants.A!.weaponOptions.find((o) => o.weaponId === 'longsword')?.damageType).toBe('slashing');
    const crit = hit(s, 'longsword', seq(0.99, 0.01));
    expect(crit.a.critical).toBe(true);
    expect(crit.s.combatants.B!.effects?.find((e) => e.grants?.includes('Blinded'))).toMatchObject({ untilOwnTurnEnd: true });
    expect(hit(s, 'longsword').s.combatants.B!.effects?.some((e) => e.grants?.includes('Blinded')) ?? false).toBe(false);
    const old = hit(arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'beast' }, OLD), 'longsword', seq(0.99, 0.01));
    expect(old.s.combatants.B!.effects?.some((e) => e.grants?.includes('Blinded')) ?? false).toBe(false);
    const nur = itemBag(['Sacred Yataghan'], KANCA122_VERSION)!.bag.ozellikler.find((f) => f.key.endsWith('/nur'))!.ilkeller[0];
    expect(nur?.dezavantajTur).toEqual(['fiend', 'undead']);
  });

  it('Bükrek Fang: tutulmuşken yalnız hançerle avantaj (Kurtuluş Dişi), seni tutana +2d6 asit (Eriten Diş)', () => {
    const base = arena(['Bükrek Fang'], ['Dagger', 'Shortsword']);
    const held = patchA(base, { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: 12, restrained: false } });
    // Koşullu pasif komut sonunda eşitlenir: ilk saldırıdan sonra etki var.
    const first = hit(held, 'shortsword');
    const fx = first.s.combatants.A!.effects?.find((e) => e.attackAdvWeapon !== undefined);
    expect(fx?.attackAdvWeapon).toBe('dagger');
    expect(fx?.attackAdv).toBeUndefined();
    const dag = hit(first.s, 'dagger');
    expect(dag.a.mode).toBe('advantage');
    expect(dag.a.extra?.filter((x) => x.label === 'Bükrek Fang' && x.type === 'acid').length).toBe(2); // Asit Salgısı + Eriten Diş
    const sw = hit(patchA(first.s, { economy: first.s.combatants.A!.economy }), 'shortsword');
    expect(sw.a.mode).toBe('normal');
    // Tutulmamışken: avantaj yok, tek asit eki.
    const free = hit(base, 'dagger');
    expect(free.a.mode).toBe('normal');
    expect(free.a.extra?.filter((x) => x.label === 'Bükrek Fang' && x.type === 'acid').length).toBe(1);
    // 121: etki yok.
    const old = hit(patchA(arena(['Bükrek Fang'], ['Dagger', 'Shortsword'], {}, OLD), { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: 12, restrained: false } }), 'shortsword');
    expect(old.s.combatants.A!.effects?.some((e) => e.attackAdvWeapon !== undefined || e.attackAdv) ?? false).toBe(false);
  });

  it('Bükrek Blade: kritikte hedefin AC\'si -2 (hedefin sonraki turunun sonuna dek)', () => {
    const s = arena(['Bükrek Blade'], ['Greatsword']);
    const crit = hit(s, 'greatsword', seq(0.99, 0.01));
    expect(crit.a.critical).toBe(true);
    expect(crit.s.combatants.B!.effects?.find((e) => e.ac === -2)).toMatchObject({ untilOwnTurnEnd: true });
    expect(hit(s, 'greatsword').s.combatants.B!.effects?.some((e) => e.ac === -2) ?? false).toBe(false);
    expect(hit(arena(['Bükrek Blade'], ['Greatsword'], {}, OLD), 'greatsword', seq(0.99, 0.01)).s.combatants.B!.effects?.some((e) => e.ac === -2) ?? false).toBe(false);
  });
});
