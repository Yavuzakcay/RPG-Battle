/**
 * Görev METIN-DUZELT PR G (kural sürümü 211): kalkanla saldırı, koşarken vurma, tepkide ikinci etki, isabeti kritiğe çevirme,
 * başkasını ışınlama (`harita/belgeler/METIN-DENETIM-2.md` 2. bölümün sonu). Her güç 210'da eskisi gibi, 211'da kartındaki gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { METIN_DUZELT7_VERSION } from './metinDuzelt7Surum';
import { buyucu, esyaSahnesi, guc, o, olay, vur, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { surfacesAt } from './surfaces';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const V = METIN_DUZELT7_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, ...x });
const KILIC = { label: 'Longsword', weaponId: 'longsword', attackBonus: 8, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword', ability: 'str' } as unknown as AttackOption;
const yap = (r: Sahne, cmd: Record<string, unknown>, z: Zarlar = {}) => { const s = r.yap({ actorId: 'A', ...cmd } as unknown as Command, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const bas = (r: Sahne, key: string, x: Parameters<typeof guc>[2] = {}) => { const s = guc(r, key, x); if (s.hata) throw new Error(s.hata); return s; };
const buyu = (r: Sahne, actorId: string, spellName: string, targetId: string, z: Zarlar = {}) => yap(r, { type: 'cast_spell', actorId, spellName, targetId }, z);
/** B sıraya gelir ve A'ya vurur (`z.saldiri` zarı). */
const bVurur = (r: Sahne, z: Zarlar = {}, option: AttackOption = KILIC) => { const once = r.c('A').hp; const s = yap(r, { type: 'attack', actorId: 'B', targetId: 'A', option }, z); return { s, kayip: once - r.c('A').hp }; };
const isabet = (s: { events: BattleEvent[] }) => olay(s, 'attack_resolved')[0];
const tur = (r: Sahne, at = o(4, 3)) => surfacesAt(r.state, at).map((z) => z.surface);
const kalan = (r: Sahne, ad: RegExp) => Object.entries(r.c('A').resources).find(([k]) => ad.test(k))?.[1];

describe('kalkanla saldırı', () => {
  const KALKAN = 'piercing-knight-shield';
  const kur = (v: number) => S(KALKAN, v, { silah: undefined, sheet: { shield: true, weapons: [{ name: 'Longsword' }] } });
  const opt = (r: Sahne) => r.c('A').weaponOptions.find((x) => x.weaponId === `shield#${KALKAN}`);
  it('Delici Şövalye Kalkanı tek elli savaş silahıdır (1d8 + 2, STR/DEX); çıkarılınca saldırılmaz, düşürülmez', () => {
    const [once, simdi] = iki((v) => { const q = opt(kur(v)); return q ? [q.damage, q.damageType, q.ranged, q.attackBonus] : null; });
    expect(once).toBeNull();
    const r = kur(V), a = r.c('A');
    expect(simdi).toEqual([`1d8+${a.modifiers.str + 2}`, 'piercing', false, a.modifiers.str + 4]);
    r.yama('A', { shieldOff: true });
    expect(r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: opt(r) } as unknown as Command).hata).toMatch(/kalkan takılı değil/);
  });
  it('Siperli Saplama: yalnız kalkanla saldırınca (tutmasa da) ve yalnız ilk silah darbesi 4 azalır', () => {
    const dene = (saldiri: number, option?: AttackOption) => {
      const r = kur(V); yap(r, { type: 'attack', targetId: 'B', option: option ?? opt(r) }, { saldiri });
      r.turaGel('B'); r.yama('B', { attacksPerAction: 3 }); r.taze('B');
      return [bVurur(r, { saldiri: 19 }).kayip, bVurur(r, { saldiri: 19 }).kayip];
    };
    expect(dene(14)).toEqual([3, 7]);
    expect(dene(2)).toEqual([3, 7]);
    const kilicla = kur(V).c('A').weaponOptions.find((x) => x.weaponId === 'longsword') as AttackOption;
    expect(dene(14, kilicla)).toEqual([7, 7]);
  });
});

describe('koşarken vurma', () => {
  it('Kızgın Hücum: koşar, ilk düşmanı sürükler, geçtiği yer yanar; kurtulan sürüklenmez', () => {
    const kur = (v: number) => S('cinderdrag-maul', v, { silah: 'Maul' }, { place: { A: o(3, 3), B: o(5, 3), D: o(5, 7), C: o(1, 1) } });
    const r = kur(V), s = bas(r, 'cinderdrag-maul/o1', { to: o(5, 3), z: { kurtulma: 1 } });
    expect([r.c('A').pos, r.c('B').pos]).not.toEqual([o(3, 3), o(5, 3)]);
    const yol = (i: number) => olay(s, 'moved').flatMap((e) => e.path.slice(-1))[i - 1] ?? o(0, 0);
    expect(r.c('A').pos?.col).toBe(7);
    expect(r.c('B').pos?.col).toBe(8);
    expect(300 - r.c('B').hp).toBe(9 + 6);
    expect([r.c('B').conditions.includes('Prone'), r.c('D').hp, tur(r, yol(2)), tur(r, o(3, 3))]).toEqual([true, 300, ['fire'], []]);
    expect(r.c('A').movementUsed).toBe(0);
    expect(olay(s, 'save_resolved')).toHaveLength(1);
    const k = kur(V); bas(k, 'cinderdrag-maul/o1', { to: o(5, 3), z: { kurtulma: 30 } });
    expect([k.c('B').hp, k.c('B').pos, k.c('A').pos?.col]).toEqual([300, o(5, 3), 4]);
    const once = kur(ONCE); bas(once, 'cinderdrag-maul/o1', { to: o(5, 3), z: { kurtulma: 1 } });
    expect(once.c('A').pos).toEqual(o(3, 3));
  });
  it('Çelik Dansı: yolun yanındaki düşmanlara toplam dört kesim, aynı hedefe en çok iki', () => {
    const kur = (v: number) => S('whirlwind-katana', v, { silah: 'Longsword' }, { place: { A: o(3, 3), B: o(5, 3), D: o(6, 5), C: o(1, 1) } });
    const vurulan = (v: number) => { const r = kur(v), s = bas(r, 'whirlwind-katana/o1', { to: o(7, 4), z: { kurtulma: 1 } }); return { r, n: olay(s, 'attack_resolved').map((e) => e.targetId).sort() }; };
    const { r, n } = vurulan(V);
    expect(n).toEqual(['B', 'B', 'D', 'D']);
    expect(r.c('A').pos).toEqual(o(7, 4));
    expect((r.c('B').effects ?? []).some((e) => e.ongoing?.dice === '1d4')).toBe(true);
    expect(vurulan(ONCE).n.length).toBeLessThan(4);
  });
  it('Dikenli Temas: Dash turunda yanından geçilen her düşman, düşman başına turda bir; Shove aynı haktan', () => {
    const dene = (v: number) => {
      const r = S('bramble-iron-plate', v, {}, { place: { A: o(3, 3), B: o(5, 3), D: o(7, 4), C: o(1, 1) } });
      yap(r, { type: 'dash' }); yap(r, { type: 'move', to: o(8, 5) });
      return [300 - r.c('B').hp, 300 - r.c('D').hp];
    };
    const [once, simdi] = iki(dene);
    expect(once).toEqual([0, 0]);
    expect(simdi).toEqual([3, 3]);
    const it2 = S('bramble-iron-plate', V); yap(it2, { type: 'shove', targetId: 'B', effect: 'prone' }, { kurtulma: 1 });
    expect(300 - it2.c('B').hp).toBe(3);
    const yurur = S('bramble-iron-plate', V, {}, { place: { A: o(3, 3), B: o(5, 3), D: o(7, 4), C: o(1, 1) } }); yap(yurur, { type: 'move', to: o(5, 5) });
    expect(yurur.c('B').hp).toBe(300);
  });
});

describe('tepkide ikinci etki', () => {
  const cagir = (r: Sahne, z: Zarlar, spell = 'Fire Bolt') => { r.turaGel('B'); r.yama('B', { ...buyucu(['Fire Bolt', 'Fireball', 'Magic Missile']), attackBonus: 8 } as Partial<Combatant>); r.taze('B'); const once = r.c('A').hp; const s = buyu(r, 'B', spell, 'A', z); return { s, kayip: once - r.c('A').hp }; };
  it('Ayna Yansıtması: yalnız büyüde; +4 AC ya da yarı hasar, ardından 3d8 ışın', () => {
    const kur = (v: number, uzak = false) => S('spellmirror-greatshield', v, { sheet: { shield: true } }, uzak ? { place: { B: o(14, 3) } } : {});
    const r = kur(V), { s, kayip } = cagir(r, { saldiri: 19, kurtulma: 1, hasar: 'max' });
    const h = isabet(s);
    expect(h?.reacted?.ac).toBe(4);
    expect(kayip).toBe(h?.hit ? Math.floor((h.damageRolls ?? []).reduce((a, b) => a + b, 0) / 2) : 0);
    expect(300 - r.c('B').hp).toBe(24);
    const silah = kur(V); silah.turaGel('B'); expect(bVurur(silah, { saldiri: 19 }).kayip).toBe(7); expect(silah.c('B').hp).toBe(300);
    const fuze = kur(V); const m = cagir(fuze, { kurtulma: 30, hasar: 'max' }, 'Magic Missile'); expect(300 - fuze.c('B').hp).toBe(12); expect(m.kayip).toBeGreaterThan(0);
  });
  it('Buhar Kaçışı: +2 AC ve çevrede 2 tur buhar', () => {
    const dene = (v: number) => { const r = S('steamshell-cloak', v); r.turaGel('B'); const { s } = bVurur(r, { saldiri: 14 }); return [olay(s, 'reaction_used').length + (isabet(s)?.reacted ? 1 : 0) > 0, tur(r, o(3, 2))]; };
    expect(iki(dene)).toEqual([[true, []], [true, ['steam']]]);
  });
  it('Element Emme: sonraki ilk isabete +1d6 emilen element, bir kez', () => {
    const dene = (v: number) => {
      const r = S('weavefold-cloak', v, { silah: undefined, sheet: { weapons: [{ name: 'Longsword' }] } }); cagir(r, { saldiri: 19 });
      r.turaGel('A'); const w = r.c('A').weaponOptions.find((x) => x.weaponId === 'longsword'); const ek = () => { r.taze('A'); return isabet(yap(r, { type: 'attack', targetId: 'B', option: w }))?.extra?.filter((x) => x.type === 'fire').length ?? 0; };
      return [ek(), ek()];
    };
    expect(iki(dene)).toEqual([[0, 0], [1, 0]]);
  });
  it("Kaya Yankısı: Uncanny Dodge'un azalttığı hasar da artar ve yankılanır", () => {
    const dene = (v: number) => { const r = S('champions-crag-harness', v, { cls: 'rogue' }); r.turaGel('B'); const { s, kayip } = bVurur(r, { saldiri: 19, hasar: 'max' }); return [isabet(s)?.reacted?.name, kayip, 300 - r.c('B').hp]; };
    const [once, simdi] = iki(dene);
    expect(once?.[0]).toBe('Uncanny Dodge');
    expect(once?.[2]).toBe(0);
    expect(simdi?.[1] as number).toBeLessThan(once?.[1] as number);
    expect(simdi?.[2] as number).toBeGreaterThan(0);
  });
});

describe('isabeti kritiğe çevirme', () => {
  it('Son Hüküm: kritik + 6d8 kuvvet (dirençsiz), kılıç kırılır, sonraki savaşa kırık gelir', () => {
    const kur = (v: number, sheet: Record<string, unknown> = {}) => S('shattervow-greatsword', v, { silah: 'Greatsword', B: { resistances: ['force'] } as Partial<Combatant>, sheet });
    const silahi = (r: Sahne) => r.c('A').weaponOptions.filter((x) => x.weaponId === 'greatsword#shattervow-greatsword').length;
    const r = kur(V), s = vur(r, 'greatsword', { saldiri: 14 }); if (s.hata) throw new Error(s.hata);
    const h = isabet(s);
    expect([h?.critical, h?.damageRolls?.length, h?.extra?.find((x) => x.type === 'force')?.applied, silahi(r), kalan(r, /son|o1|shattervow/i)]).toEqual([true, 4, 24, 0, 0]);
    const once = kur(ONCE); const q = isabet(vur(once, 'greatsword', { saldiri: 14 }));
    expect([q?.critical, silahi(once)]).toEqual([false, 1]);
    const az = kur(V); az.yama('B', { hp: 10 }); expect(isabet(vur(az, 'greatsword', { saldiri: 14, tepki: (x) => x.suggested }))?.critical).toBe(false);
  });
  it('İnfaz Mührü: düşman düşünce 3 tur; tutan bir saldırıyı (büyü dahil) kritiğe çevirir', () => {
    const kur = (v: number) => { const r = S('high-command-ring', v, { cls: 'wizard', sheet: { weapons: [{ name: 'Dagger' }] } }); r.yama('A', buyucu(['Fire Bolt'])); return r; };
    const r = kur(V);
    expect(isabet(buyu(r, 'A', 'Fire Bolt', 'B'))?.critical).toBe(false);
    r.yama('D', { hp: 1 }); r.taze('A'); buyu(r, 'A', 'Fire Bolt', 'D'); expect(r.c('D').hp).toBe(0);
    r.taze('A'); expect(isabet(buyu(r, 'A', 'Fire Bolt', 'B'))?.critical).toBe(true);
    r.taze('A'); expect(isabet(buyu(r, 'A', 'Fire Bolt', 'B'))?.critical).toBe(false);
    const gec = kur(V); gec.yama('D', { hp: 1 }); buyu(gec, 'A', 'Fire Bolt', 'D'); for (let i = 0; i < 4; i++) gec.turaGel('A'); gec.taze('A');
    expect(isabet(buyu(gec, 'A', 'Fire Bolt', 'B'))?.critical).toBe(false);
  });
});

describe('başkasını ışınlama', () => {
  const GUC = 'compass-gloves/o1';
  it('Konum Kaydır: dost kurtarmasız, düşman DC 15 WIS; 20 ft içinde görülen boş altıgen', () => {
    const dene = (v: number, hedef: string, kurtulma: number) => { const r = S('compass-gloves', v); const s = guc(r, GUC, { hedef, to: o(6, 6), z: { kurtulma } }); return [s.hata === undefined, r.c('A').pos, r.c(hedef).pos, olay(s, 'save_resolved').map((e) => [e.ability, e.dc])]; };
    expect(dene(V, 'B', 1)).toEqual([true, o(3, 3), o(6, 6), [['wis', 15]]]);
    expect(dene(V, 'B', 30)[2]).toEqual(o(4, 3));
    const dost = S('compass-gloves', V); const s = guc(dost, GUC, { hedef: 'C', to: o(4, 4) });
    expect([s.hata, dost.c('C').pos, olay(s, 'save_resolved').length]).toEqual([undefined, o(4, 4), 0]);
    expect(guc(S('compass-gloves', V), GUC, { hedef: 'B', to: o(12, 3) }).hata).toBeTruthy();
    const kendi = S('compass-gloves', ONCE); guc(kendi, GUC, { to: o(6, 6) }); expect(kendi.c('A').pos).toEqual(o(6, 6));
  });
});

describe('yapay zekâ yeni güçleri kullanır', () => {
  const yz = (r: Sahne) => chooseCommand(r.state as BattleState) as unknown as { type: string; feature?: string; targetId?: string; to?: unknown };
  it('canı azalınca yanındaki tek düşmanı uzağa ışınlar', () => {
    const r = S('compass-gloves', V, {}, { place: { D: o(12, 7) } }); r.yama('A', { hp: 10 });
    // Second Wind harcanmış, eylemi duruyor.
    r.yama('A', { resources: { ...r.c('A').resources, secondWind: 0 } });
    expect(yz(r)).toMatchObject({ type: 'use_feature', feature: 'pk:esya:compass-gloves/o1:eylem', targetId: 'B' });
  });
  it('Çelik Dansı: yan yana düşmanların arasından', () => {
    const r = S('whirlwind-katana', V, { silah: 'Longsword', level: 5 }, { place: { A: o(2, 3), B: o(5, 3), D: o(6, 4), C: o(1, 1) } });
    expect(yz(r).feature).toMatch(/whirlwind-katana/);
  });
  it('Kızgın Hücum: önündeki düşmana koşar', () => {
    const r = S('cinderdrag-maul', V, { silah: 'Maul', level: 5 }, { place: { A: o(2, 3), B: o(4, 3), D: o(9, 7), C: o(1, 1) } });
    expect(yz(r).feature).toMatch(/cinderdrag-maul/);
  });
});
