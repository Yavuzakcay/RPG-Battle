/**
 * Görev ALT-SINIF-ESYA: kalkan ailesi (`knight-shield`) ve beş yeni silah ailesi savaşta: AC eki, uyum, menzilliye dezavantaj, Mermi
 * Saptırma, Ayna Yansıtması, taş yuvası; evre yükselince harcanan yük ve taş taşınır; silahların bonusu ve taş hasarı her evrede.
 */
import { afterEach, describe, expect, it } from 'vitest';
import aileler from '../../data/esya-aileleri.json';
import { items } from '../data';
import { yuvaDuzelt } from '../rules/kusanma';
import { itemResources, rechargeItems } from '../rules/itemCharges';
import { socketHosts, socketProblem } from '../rules/sockets';
import { activeItemNames, deriveStats, type CharacterSheet } from '../rules/stats';
import { setDefaultRuleVersion } from './create';
import { buyucu, esyaAdi, esyaSahnesi, isabet, o, olay, opsiyon, vur, zar, type Kahraman, type Zarlar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY, type AttackOption, type Command } from './types';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const K = (n: number) => `knight-shield-l${n}`;
const UZAK = { place: { B: o(9, 3) } };
/** Uyumu doldurmak için etkisi bu testlere karışmayan üç uyumlu eşya. */
const DOLU = ['cloak-of-elvenkind', 'eyes-of-the-eagle', 'ring-of-jumping'].map((x) => items.find((i) => i.id === x || i.srd?.endsWith(`:${x}`))!.id);
const S = (n: number, k: Kahraman & { once?: string[] } = {}, x = UZAK as { surum?: number; place?: Record<string, ReturnType<typeof o>> }) =>
  esyaSahnesi([...(k.once ?? []), K(n)], { ...k, sheet: { armorName: 'Chain Mail', weapons: [{ name: 'Longsword' }], ...k.sheet } }, { surum: CURRENT_RULES, ...x });
const OK = { label: 'Ok', attackBonus: 5, damage: '1d6', damageType: 'piercing', ranged: true, spell: false, range: [80, 320], tag: 'ok' } as unknown as AttackOption;
type Sahne = ReturnType<typeof S>;
const okla = (r: Sahne, z: Zarlar) => { if (r.sira() !== 'B') r.turaGel('B'); r.taze('B'); const s = r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: OK } as unknown as Command, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const yuk = (r: Sahne, h: string) => r.c('A').resources[`pk-esya-knight-shield-${h}`];

describe('kalkan ailesi', () => {
  it('yedi evre: AC eki, uyumsuz, kademe ve fiyat; dükkânda ve listede sınıf şartı yok', () => {
    const f = aileler.zirh[0]!;
    aileler.evreler.forEach((e, i) => {
      const it = items.find((x) => x.id === K(e.evre))!;
      expect([it.effects.shieldAcBonus ?? 0, !!it.attunement, it.katalog?.nadirlik, it.katalog?.fiyatGp, it.uyumSinif], K(e.evre)).toEqual([[0, 1, 1, 1, 2, 2, 3][i], false, e.nadirlik, e.fiyatGp, undefined]);
      expect(it.name).toBe(f.evreler[i]!.en);
      const duz = deriveStats({ ...kagit([]), shield: true }).ac;
      expect(deriveStats(kagit([K(e.evre)])).ac - duz, `${K(e.evre)} AC`).toBe([0, 1, 1, 1, 2, 2, 3][i]);
      // Kalkan eğitimi olmayan (Wizard) AC'sini alamaz.
      const w = { classId: 'wizard', armorName: 'Zırhsız', weapons: [] };
      expect(deriveStats(kagit([K(e.evre)], w)).ac, `${K(e.evre)} eğitimsiz`).toBe(deriveStats(kagit([], w)).ac);
    });
  });
  it('aile eşyalarının adı hiçbir eşyayla çakışmaz', () => {
    const say = new Map<string, number>(); for (const i of items) say.set(i.name, (say.get(i.name) ?? 0) + 1);
    expect(items.filter((i) => i.aile && say.get(i.name) !== 1).map((i) => i.name)).toEqual([]);
  });
  it('evre 5, 6, 7: menzilli silah saldırısı dezavantajlı; evre 4te değil; uyum hakkı doluyken de (216 ve altında değil)', () => {
    const mod = (r: Sahne) => isabet(okla(r, { saldiri: 14 }))[0]!;
    for (const n of [5, 6, 7]) expect(mod(S(n)).mode, `evre ${n}`).toBe('disadvantage');
    expect(mod(S(4)).mode).not.toBe('disadvantage');
    expect(activeItemNames(kagit([...DOLU, K(5)]))).toContain(esyaAdi(K(5)));
    expect(mod(S(5, { once: DOLU })).mode).toBe('disadvantage');
    expect(activeItemNames(kagit([...DOLU, K(5)], { dortYerEski: true }))).not.toContain(esyaAdi(K(5)));
    expect(mod(S(5, { once: DOLU }, { ...UZAK, surum: 216 })).mode).not.toBe('disadvantage');
  });
  it('evre 5 ve 6: Mermi Saptırma ıskalayan oku geri yansıtır, 1 yük; evre 7de yok', () => {
    const dene = (r: Sahne) => { const s = okla(r, { saldiri: 2, kurtulma: 1, hasar: 'max' }); return [isabet(s)[0]!.hit, 300 - r.c('B').hp, yuk(r, 'saptirma')]; };
    for (const n of [5, 6]) expect(dene(S(n)), `evre ${n}`).toEqual([false, 12, 1]);
    expect(dene(S(7))).toEqual([false, 0, undefined]);
    const r = S(5); r.yama('A', { resources: { ...r.c('A').resources, 'pk-esya-knight-shield-saptirma': 0 } });
    expect(dene(r)).toEqual([false, 0, 0]);
  });
  it('evre 7: Ayna Yansıtması yalnız büyüde: +4 AC ya da yarı hasar, 3d8 ışın, 1 yük', () => {
    const at = (r: Sahne) => { r.turaGel('B'); r.yama('B', buyucu(['Fire Bolt'])); r.taze('B'); const s = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Fire Bolt', targetId: 'A' } as unknown as Command, zar({ saldiri: 19, kurtulma: 1, hasar: 'max' })); if (s.hata) throw new Error(s.hata); return s; };
    const yakin = { place: { B: o(4, 3) } };
    const r = S(7, {}, yakin), s = at(r);
    expect(isabet(s)[0]!.reacted?.ac).toBe(4);
    expect([300 - r.c('B').hp, yuk(r, 'ayna')]).toEqual([24, 2]);
    const kilic = S(7, {}, yakin); okla(kilic, { saldiri: 19 }); expect(kilic.c('B').hp).toBe(300);
  });
  it('harcanan yük evre 5ten 6ya taşınır, uzun dinlenmede dolar; evre 7nin yükü ayrı', () => {
    const ad = (n: number) => esyaAdi(K(n)), anahtar = 'pk-esya-knight-shield-saptirma';
    const durum = { [anahtar]: 0 };
    expect(itemResources(kagit([K(5)]))).toEqual({ [anahtar]: 2 });
    expect(itemResources(kagit([K(6)]))).toEqual({ [anahtar]: 2 });
    expect(rechargeItems(kagit([K(6)]), durum, 'short')).toEqual(durum);
    expect(rechargeItems(kagit([K(6)]), durum, 'long', () => 0.99)[anahtar]).toBe(2);
    expect(itemResources({ itemNames: [ad(7)] })).toEqual({ 'pk-esya-knight-shield-ayna': 3 });
  });
  it('taş yuvası: evre 1–2 yok, 3–4 Sv.1, 5–6 Sv.2, 7 Sv.3; evre yükselince taş yerinde, evre düşünce geçersiz', () => {
    const yuva = (n: number) => socketHosts(kagit([K(n)])).filter((h) => h.key !== '$armor');
    for (const n of [1, 2]) expect(yuva(n)).toEqual([]);
    for (const [n, tier] of [[3, 1], [4, 1], [5, 2], [6, 2], [7, 3]]) expect(yuva(n!)).toEqual([{ key: 'knight-shield', name: esyaAdi(K(n!)), slots: 1, tier, family: 'knight-shield', yer: 'kalkan' }]);
    expect([socketProblem(yuva(4)[0]!, 'awakened-elemental-stone-fire'), socketProblem(yuva(6)[0]!, 'ember-core'), socketProblem(yuva(7)[0]!, 'ember-core'), socketProblem(yuva(7)[0]!, 'cracked-elemental-stone-fire')]).toEqual(['kademe', 'ozel', null, null]);
    const s = kagit([K(4)], { yuvalar: { 'knight-shield': ['cracked-elemental-stone-cold'] } });
    for (const n of [5, 6, 7]) expect(yuvaDuzelt({ ...s, itemNames: [esyaAdi(K(n))] })).toEqual({ sheet: { ...s, itemNames: [esyaAdi(K(n))] }, taslar: [] });
  });
  it('takılı taş savaşta: Sv.1 −3, Sv.2 direnç, Sv.3 bağışıklık; silaha ek hasar yalnız 216 ve altında', () => {
    const ates = (n: number, tas?: string) => {
      const r = S(n, { sheet: tas ? { yuvalar: { 'knight-shield': [tas] } } : {} }, { place: { B: o(4, 3) } });
      r.turaGel('B'); const once = r.c('A').hp;
      const s = r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: { ...OK, ranged: false, range: undefined, label: 'Alev', damage: '1d10', damageType: 'fire', attackBonus: 40 } } as unknown as Command, zar({ saldiri: 15, hasar: 'max' })); if (s.hata) throw new Error(s.hata);
      return once - r.c('A').hp;
    };
    expect([ates(3), ates(3, 'cracked-elemental-stone-fire'), ates(5, 'cracked-elemental-stone-fire'), ates(5, 'awakened-elemental-stone-fire'), ates(7, 'ember-core')]).toEqual([10, 7, 7, 5, 0]);
    const kur = (surum: number) => S(5, { sheet: { yuvalar: { 'knight-shield': ['awakened-elemental-stone-fire'] } } }, { surum, place: { B: o(4, 3) } });
    const ek = (r: Sahne) => { r.yama('A', { economy: FRESH_ECONOMY }); return (isabet(vur(r, 'longsword', { saldiri: 19 }))[0]!.extra ?? []).filter((x) => x.type === 'fire').length; };
    expect([ek(kur(CURRENT_RULES)), ek(kur(216))]).toEqual([0, 1]);
  });
});

describe('beş silah ailesi: bonus ve taş her evrede', () => {
  const YENI = [['knight-sword', 'fighter', 'longsword', false], ['throwing-star', 'fighter', 'dart', true], ['wrist-blade', 'rogue', 'dagger', false], ['crystal-dagger', 'rogue', 'dagger', false], ['duelist-rapier', 'rogue', 'rapier', false]] as const;
  const TAS = { 1: ['cracked-elemental-stone-cold', 1, 8], 2: ['awakened-elemental-stone-cold', 2, 6], 3: ['frost-heart', 2, 8] } as const;
  it.each(YENI)('%s', (aile, cls, taban, menzilli) => {
    for (const e of aileler.evreler) {
      const tas = e.yuva ? TAS[e.yuva as 1 | 2 | 3] : null, id = `${aile}-l${e.evre}`;
      const kur = (yuvalar?: Record<string, string[]>) => esyaSahnesi(id, { cls, level: 5, sheet: { armorName: 'Leather Armor', weapons: [], ...(yuvalar ? { yuvalar } : {}) } }, { surum: CURRENT_RULES, ...(menzilli ? { place: { B: o(6, 3) } } : {}) });
      const duz = esyaSahnesi(`${aile}-l1`, { cls, level: 5, sheet: { armorName: 'Leather Armor', weapons: [] } }, { surum: CURRENT_RULES }), o1 = opsiyon(duz, taban, menzilli);
      const r = kur(tas ? { [aile]: [tas[0]] } : undefined), q = opsiyon(r, taban, menzilli);
      const ekHasar = (x: AttackOption) => Number(/\+(\d+)$/.exec(x.damage)?.[1] ?? 0);
      expect([q.attackBonus - o1.attackBonus, ekHasar(q) - ekHasar(o1)], id).toEqual([e.bonus, e.bonus]);
      if (aile === 'throwing-star') expect([q.damage.slice(0, 3), q.damageType, q.range], id).toEqual(['1d6', 'piercing', [20, 60]]);
      // Aynı turda iki saldırı (Extra Attack yoksa yeni Attack eylemi): taş her isabette, 7. evrede de (TAS-VE-DORT-YER).
      const vurus = () => { r.yama('A', { economy: FRESH_ECONOMY }); const s = vur(r, taban, { saldiri: 19, hasar: 'max' }, 'B', menzilli); if (s.hata) throw new Error(`${id}: ${s.hata}`); const h = isabet(s)[0]!; expect(h.hit, id).toBe(true); return (h.extra ?? []).filter((x) => x.type === 'cold').map((x) => [x.rolls.length, x.applied]); };
      const bir = tas ? [[tas[1], tas[1] * tas[2]]] : [];
      expect([vurus(), vurus()], id).toEqual([bir, bir]);
      expect(olay(r.events, 'attack_resolved').length).toBe(2);
    }
  });
});

function kagit(ids: string[], p: Partial<CharacterSheet> = {}): CharacterSheet {
  const s = { name: 'A', raceId: 'human', classId: 'fighter', level: 9, baseScores: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 10 }, armorName: 'Chain Mail', shield: false, weapons: [{ name: 'Longsword' }], kusanma: 1, itemNames: ids.map(esyaAdi), ...p } as unknown as CharacterSheet;
  return s;
}
