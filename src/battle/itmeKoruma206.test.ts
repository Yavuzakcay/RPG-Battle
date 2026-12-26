/**
 * Görev METIN-DUZELT PR E (kural sürümü 206): Shove, yakalayanın sürüklemesi ve Telekinesis eşyanın ve özelliğin itilme korumasına
 * bakar. 205 ve altı aynen (koruma yalnız öbür itme ve çekmelerde).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { distance, neighbors } from '../rules/hex';
import { setDefaultRuleVersion } from './create';
import { shovePush, shoveSave } from './forced';
import { ITME_KORUMA_VERSION } from './itmeKorumaSurum';
import { esyaSahnesi, guc, mk, o, olay, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { moveCostFn } from './movement';
import { CURRENT_RULES } from './ruleVersion';

const V = ITME_KORUMA_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => {
  const r = esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, place: { C: o(10, 7) }, ...x });
  // Indomitable kurtarmayı yeniden attırmasın.
  r.yama('A', { resources: { ...r.c('A').resources, indomitable: 0 } });
  return r;
};
const GUCLU = { modifiers: { str: 5, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } };
/** Shove, sürükleme ve kurtarma zarları (Shove'un zarı türsüz istenir: `kontrol`). */
const kz = (n: number): Zarlar => ({ kurtulma: n, kontrol: n });
/** B, A'yı iter ya da devirir (kurtarma zarları verilen değer). */
const it2 = (r: Sahne, effect: 'push' | 'prone' = 'push', z: Zarlar = kz(1)) => { if (r.sira() !== 'B') r.turaGel('B'); r.taze('B'); return r.yap({ type: 'shove', actorId: 'B', targetId: 'A', effect }, zar(z)); };
const kendiYeri = (r: Sahne) => r.c('A').pos?.col === 3 && r.c('A').pos?.row === 3;
/** Sayfasına göre eşyayı takan A (Hex takımı taşı zırh yuvasında). */
const TASLI: Kahraman = { level: 17, sheet: { armorName: 'Plate Armor', yuvalar: { 'kaltakkirans-paladin-armor': ['void-fracture'] } } as Kahraman['sheet'] };

describe('Shove: yerinden oynatılamayan yaratık itilmez, yalnız devrilebilir', () => {
  const KART: Array<[string, string | string[], Kahraman, ((r: Sahne) => void)?]> = [
    ['Altın Duruş (yük harcanınca)', 'golden-poise-greatsword', { silah: 'Greatsword' }, (r) => { expect(guc(r, 'golden-poise-greatsword/o1').hata).toBeUndefined(); }],
    ['Kaya Kütlesi', 'verdigris-bastion-plate', { sheet: { armorName: 'Plate Armor' } }],
    ['Yıkılmaz Duruş', 'champions-crag-harness', { sheet: { armorName: 'Plate Armor' } }],
    ['Boşluk Kırığı', ['kaltakkirans-paladin-armor', 'void-fracture'], TASLI],
    ['Köklü Odak (konsantrasyondayken)', 'steadyfocus-boots', {}, (r) => { r.yama('A', { concentration: { spell: 'Bless' } as never }); r.yap({ type: 'dodge', actorId: 'A' }); }],
  ];
  for (const [ad, id, k, once] of KART) it(ad, () => {
    const dene = (v: number) => { const r = S(id, v, { ...k, B: GUCLU }); once?.(r); const s = it2(r); return [!!s.hata, kendiYeri(r)]; };
    expect(iki(dene)).toEqual([[false, false], [true, true]]);
    const r = S(id, V, { ...k, B: GUCLU }); once?.(r); r.turaGel('B');
    expect(shovePush(r.state, r.c('B'), r.c('A')).out).toEqual({ ok: false, reason: 'yerinden oynatılamaz' });
    expect(it2(r).hata).toBe('İtilemez (yerinden oynatılamaz); yalnızca yere düşürülebilir.');
    // Devirmek denenebilir (Prone'a bağışık olan yine düşmez).
    expect(it2(r, 'prone').hata).toBeUndefined();
  });
});

describe('Shove: itilmeye karşı STR avantajı ve kısalan mesafe', () => {
  for (const [id, k] of [['barbed-monolith-shield', { sheet: { shield: true } }], ['boots-of-unyielding', {}], ['skyvault-boots', {}], ['reapers-iron-plate', { sheet: { armorName: 'Plate Armor' } }]] as Array<[string, Kahraman]>) it(items.find((i) => i.id === id)!.katalog!.tr, () => {
    const zarlar = (v: number, effect: 'push' | 'prone') => olay(it2(S(id, v, { ...k, B: GUCLU }), effect), 'shove_resolved').map((e) => [e.ability, e.d20.length])[0];
    expect(iki((v) => zarlar(v, 'push'))).toEqual([['str', 1], ['str', 2]]);
    // Avantaj yalnız itmeye karşı; devirmede yok.
    expect(zarlar(V, 'prone')).toEqual(['str', 1]);
    // Tutmazsa yine itilir.
    const r = S(id, V, { ...k, B: GUCLU }); it2(r); expect(kendiYeri(r)).toBe(false);
  });
  it('hedef, avantajla tutma olasılığı yüksek olan yeteneği seçer (DEX çok yüksekse DEX)', () => {
    const r = S('boots-of-unyielding', V, { B: GUCLU });
    const sec = (str: number, dex: number) => { r.yama('A', { saves: { ...r.c('A').saves, str, dex } }); return shoveSave(r.state, r.c('B'), r.c('A'), 'push'); };
    expect(sec(2, 4)).toEqual({ ability: 'str', mode: 'advantage' });
    expect(sec(0, 9)).toEqual({ ability: 'dex', mode: 'normal' });
    expect(shoveSave(r.state, r.c('B'), r.c('A'), 'prone').ability).toBe('dex');
  });
  it('Kaya Duruşu: kurtarma avantajlı; tutmasa da 5 ft itme yerinde bırakır', () => {
    const dene = (v: number) => { const r = S('plate-of-endurance', v, { sheet: { armorName: 'Plate Armor' }, B: GUCLU }); const s = it2(r); return [olay(s, 'shove_resolved')[0]?.d20.length, olay(s, 'pushed').length, kendiYeri(r)]; };
    expect(iki(dene)).toEqual([[1, 1, false], [2, 0, true]]);
  });
});

it('Altıgen Bilardosu: Shove ile çarptırınca da +3d6 ezici, ikisi de Prone', () => {
  const dene = (v: number) => {
    // B, A'nın önünde; arkasındaki altıgende D duruyor.
    const r = S(['champions-crag-harness', 'chained-obelisk-of-the-colossus'].filter((x) => items.some((i) => i.id === x)), v, { level: 17, sheet: { armorName: 'Plate Armor' } });
    const to = shovePush({ ...r.state, combatants: { ...r.state.combatants, D: { ...r.c('D'), pos: o(12, 7) } } }, r.c('A'), r.c('B')).to!;
    r.yama('D', { pos: to });
    if (!r.c('A').effects?.some((e) => e.carpmaEk136)) r.yama('A', { effects: [...(r.c('A').effects ?? []), { id: 'ek', name: 'Altıgen Bilardosu', sourceId: 'A', carpmaEk136: '3d6' }] });
    const s = r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'push' }, zar(kz(1)));
    return [!!s.hata, ...['B', 'D'].map((id) => [300 - r.c(id).hp, r.c(id).conditions.includes('Prone')])];
  };
  const [eski, yeni] = iki(dene);
  // Çarpma (ev kuralı, 1d6 → 3) iki sürümde; ek 3d6 (9) ve Prone yalnız 206'da.
  expect(eski).toEqual([false, [3, false], [3, false]]);
  expect(yeni).toEqual([false, [12, true], [12, true]]);
});

describe('Grapple: sürüklemek de zorla harekettir', () => {
  /** A'yı tutan B, A'dan uzağa iki altıgen yürür; [A kımıldadı mı, hâlâ yakalı mı, STR zarı atıldı mı]. */
  const surukle = (id: string, k: Kahraman, v: number, kurtulma = 1) => {
    const r = S(id, v, { ...k, B: { ...GUCLU, speed: 60 } });
    r.turaGel('B');
    r.yama('A', { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: 15 } as never });
    const s = r.yap({ type: 'move', actorId: 'B', to: o(6, 3) }, zar(kz(kurtulma)));
    if (s.hata) throw new Error(s.hata);
    return [!kendiYeri(r), r.c('A').conditions.includes('Grappled'), olay(s, 'map_note').some((e) => /zorla harekete direndi/.test(e.text))];
  };
  it('yerinden oynatılamayan sürüklenmez, araları açılınca yakalama biter', () => {
    expect(iki((v) => surukle('verdigris-bastion-plate', { sheet: { armorName: 'Plate Armor' } }, v))).toEqual([[true, true, false], [false, false, false]]);
  });
  it('yerinden oynatılamayanın yanında kalan yakalayan onu tutmayı sürdürür', () => {
    const r = S('verdigris-bastion-plate', V, { sheet: { armorName: 'Plate Armor' } });
    r.turaGel('B');
    r.yama('A', { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: 15 } as never });
    const yan = neighbors(o(3, 3)).find((h) => distance(h, o(4, 3)) === 1 && !['A', 'B', 'C', 'D'].some((id) => r.c(id).pos?.col === h.col && r.c(id).pos?.row === h.row))!;
    expect(r.yap({ type: 'move', actorId: 'B', to: yan }).hata).toBeUndefined();
    expect([kendiYeri(r), r.c('A').conditions.includes('Grappled')]).toEqual([true, true]);
  });
  it('itilmeye dirençli olan avantajlı STR kurtarması atar: tutarsa kalır, tutmazsa sürüklenir', () => {
    expect(iki((v) => surukle('boots-of-unyielding', {}, v, 20))).toEqual([[true, true, false], [false, false, true]]);
    expect(surukle('boots-of-unyielding', {}, V, 1)).toEqual([true, true, false]);
  });
  it('sürüklenmeyen için yakalayan ek hareket ödemez', () => {
    const adim = (v: number) => { const r = S('verdigris-bastion-plate', v, { sheet: { armorName: 'Plate Armor' } }); r.turaGel('B'); r.yama('A', { conditions: ['Grappled'], grapple: { by: 'B', escapeDc: 15 } as never }); return moveCostFn(r.state, r.c('B'))(o(5, 3), o(4, 3)); };
    const [eski, yeni] = iki(adim);
    expect(eski).toBe((yeni as number) * 2);
  });
});

it('Telekinesis: yerinden oynatılamayan taşınmaz, dirençlinin kurtarması avantajlı', () => {
  const dene = (id: string, k: Kahraman, v: number) => {
    const r = S(id, v, { ...k, B: { spellNames: ['Telekinesis'], spellSlots: [9, 9, 9, 9, 9, 9, 9, 9, 9], spellSaveDc: 18, spellAttack: 9, spellMod: 5, level: 17 } });
    r.turaGel('B');
    const s = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Telekinesis', targetId: 'A', targetHex: o(3, 6), slotLevel: 5 } as never, zar(kz(1)));
    return [!!s.hata, kendiYeri(r)];
  };
  expect(iki((v) => dene('champions-crag-harness', { sheet: { armorName: 'Plate Armor' } }, v))).toEqual([[false, false], [true, true]]);
});

it('koruması olmayan yaratıkta Shove ve sürükleme 205 ile aynı', () => {
  const sahne = (v: number) => { const r = S('focus-surge-helm', v, { B: GUCLU }); const s = it2(r); return JSON.stringify(s.events); };
  const [a, b] = iki(sahne);
  expect(b).toBe(a);
  void mk;
});
