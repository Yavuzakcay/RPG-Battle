/**
 * Görev METIN-DUZELT PR H (kural sürümü 211): raporda "orta" kalan eşya güçleri (`harita/belgeler/METIN-DENETIM-2.md` 2. bölümün sonu):
 * eşyanın açtığı gerçek zemin, hedefe göre büyü DC'si, oklar ve yağlar, Zayıf Nokta Aurası, seçilen direnç, nesneye ek hasar.
 * Her güç 210'de eskisi gibi, 211'de kartındaki gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { METIN_DUZELT6_VERSION } from './metinDuzelt6Surum';
import { buyucu, esyaSahnesi, guc, hasarlar, o, olay, vur, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { damageProfile } from './common';
import { CURRENT_RULES } from './ruleVersion';
import { applyEvents } from './reduce';
import { surfacesAt } from './surfaces';
import { panelId } from './walls';
import type { AttackOption, BattleEvent, BattleState, Command, SpellZone } from './types';

const V = METIN_DUZELT6_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, ...x });
const ZIRH = 'kaltakkirans-paladin-armor';
const tasli = (v: number, taslar: string[], k: Kahraman = {}) => S(ZIRH, v, { cls: 'paladin', ...k, sheet: { armorName: 'Plate Armor', yuvalar: { [ZIRH]: taslar }, ...k.sheet } });
const YAY = { label: 'Shortbow', weaponId: 'shortbow', attackBonus: 8, damage: '1d6+3', damageType: 'piercing', ranged: true, range: [80, 320], spell: false, tag: 'shortbow', ability: 'dex' } as unknown as AttackOption;
const HANCER = { ...YAY, label: 'Dagger', weaponId: 'dagger', tag: 'dagger', ranged: false, range: undefined } as unknown as AttackOption;
const yap = (r: Sahne, cmd: Record<string, unknown>, z: Zarlar = {}) => { const s = r.yap({ actorId: 'A', ...cmd } as unknown as Command, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const ok = (r: Sahne, z: Zarlar = {}, hedef = 'B', option = YAY, actorId = 'A') => yap(r, { type: 'attack', actorId, targetId: hedef, option }, z);
const buyu = (r: Sahne, spellName: string, x: Record<string, unknown> = {}, z: Zarlar = {}) => yap(r, { type: 'cast_spell', spellName, targetId: 'B', ...x }, z);
const bas = (r: Sahne, key: string, x: Parameters<typeof guc>[2] = {}) => { const s = guc(r, key, x); if (s.hata) throw new Error(s.hata); return s; };
const ver = (r: Sahne, ...ev: BattleEvent[]) => { r.state = applyEvents(r.state, ev); };
const dc = (s: { events: BattleEvent[] }) => olay(s, 'save_resolved')[0]?.dc;
const tur = (r: Sahne, at = o(4, 3)) => surfacesAt(r.state, at).map((z) => z.surface);
const etki = (r: Sahne, id: string, ad: RegExp) => (r.c(id).effects ?? []).filter((e) => ad.test(e.name) || ad.test(e.id));
const tutuldu = (r: Sahne, id: string) => r.c(id).conditions.includes('Restrained') || (r.c(id).effects ?? []).some((e) => e.grants?.includes('Restrained'));

describe('eşyanın açtığı gerçek zemin', () => {
  it('Kırağı Halkası: buz yüzeyi, ateşle erir; Prone kurtarması aynı', () => {
    const dene = (v: number) => {
      const r = S('snowburst-ring', v, { cls: 'wizard' });
      r.yama('A', buyucu(['Ray of Frost', 'Fire Bolt'])); buyu(r, 'Ray of Frost');
      const ilk = tur(r);
      r.taze('A'); yap(r, { type: 'cast_spell', spellName: 'Fire Bolt', targetHex: o(4, 3) });
      return [ilk, tur(r).includes('ice')];
    };
    const [once, simdi] = iki(dene);
    expect(once[0]).toEqual([]);
    expect(simdi).toEqual([['ice'], false]);
    const kayar = (v: number) => { const r = S('snowburst-ring', v, { cls: 'wizard' }); r.yama('A', buyucu(['Ray of Frost'])); buyu(r, 'Ray of Frost'); r.turaGel('B', zar({ kurtulma: 1 })); return r.c('B').conditions.includes('Prone'); };
    expect(iki(kayar)).toEqual([true, true]);
  });
  it('İpek Bağ: hedef hemen kurtarma atar, ağ yanar; dostu tutmaz, eylemle kurtulunur', () => {
    const kur = (v: number) => { const r = S('webrender-longsword', v, { silah: 'Longsword' }); bas(r, 'webrender-longsword/o3', { to: o(4, 3) }); return r; };
    expect(iki((v) => tutuldu(kur(v), 'B'))).toEqual([false, true]);
    const r = kur(V);
    expect(tutuldu(r, 'C')).toBe(false);
    r.turaGel('B'); r.taze('B');
    expect(r.yap({ type: 'escape', actorId: 'B' } as unknown as Command, zar({ kontrol: 20 })).hata).toBeUndefined();
    expect(tutuldu(r, 'B')).toBe(false);
    const yanar = (v: number) => { const x = kur(v); x.yama('A', buyucu(['Fire Bolt'])); x.taze('A'); yap(x, { type: 'cast_spell', spellName: 'Fire Bolt', targetHex: o(4, 3) }); return tur(x).some((q) => q === 'burningWeb' || q === 'fire'); };
    expect(iki(yanar)).toEqual([false, true]);
  });
  it('Ağ Kesesi: turuna ağda başlayan tutulur, DC 13; eylemle Athletics', () => {
    const dene = (v: number) => {
      const r = S('websac-bomb', v); bas(r, 'websac-bomb/o0', { to: o(6, 3) }); const hemen = tutuldu(r, 'B');
      r.turaGel('B', zar({ kurtulma: 1 })); const t = tutuldu(r, 'B'); r.taze('B');
      const k = r.yap({ type: 'escape', actorId: 'B' } as unknown as Command, zar({ kontrol: 20 }));
      return [hemen, t, k.hata === undefined, tutuldu(r, 'B')];
    };
    expect(iki(dene)).toEqual([[false, true, false, true], [false, true, true, false]]);
  });
  it('Sülfür Tufanı: geçenin AC\'si 1 düşer, yer 3 tur asit olur ve herkesi yakar', () => {
    const dene = (v: number) => {
      const r = tasli(v, ['dissolution-drop']); const ac = r.c('B').ac;
      bas(r, 'dissolution-drop/o1', { to: o(5, 3), z: { kurtulma: { B: 30, D: 1 } } });
      const fark = (id: string) => etki(r, id, /Tufan/).reduce((n, e) => n + (e.ac ?? 0), 0);
      const s = [fark('B'), fark('D'), tur(r)]; expect(ac).toBe(r.c('B').ac);
      const can = r.c('B').hp; r.turaGel('B'); return [...s, can - r.c('B').hp > 0];
    };
    expect(iki(dene)).toEqual([[0, -3, [], false], [-1, -3, ['acid'], true]]);
  });
  it('Çürük Darbesi: 2 tur asit yüzeyi; kendi altıgeninde yok', () => {
    const dene = (v: number) => { const r = S('scarlet-anvil-maul', v, { silah: 'Maul' }); bas(r, 'scarlet-anvil-maul/o1'); return [tur(r), tur(r, o(3, 3))]; };
    expect(iki(dene)).toEqual([[[], []], [['acid'], []]]);
    const sure = S('scarlet-anvil-maul', V, { silah: 'Maul' }); bas(sure, 'scarlet-anvil-maul/o1'); sure.turaGel('A'); expect(tur(sure)).toEqual(['acid']); sure.turaGel('A'); expect(tur(sure)).toEqual([]);
  });
  it('Yüzey Aktarımı: asitte duran büyücü +1d4 asit', () => {
    const dene = (v: number) => { const r = S('torment-conduit-amulet', v, { cls: 'wizard' }); r.yama('A', buyucu(['Ray of Frost'])); yap(r, { type: 'place_surface', actorId: undefined, kind: 'acid', hexes: [o(3, 3)] }); return hasarlar(buyu(r, 'Ray of Frost'), /Aktarım/); };
    expect(iki(dene)).toEqual([[], ['acid:2']]);
  });
  it('suda yıldırım: Sıçrayan Kıvılcım ve Şok Yansıması bağlı suya yayılır', () => {
    const su = [o(4, 3), o(5, 3), o(5, 4), o(6, 4)];
    const yer = { B: o(4, 3), D: o(5, 4), E: o(6, 4) };
    const kur = (id: string, v: number, k: Kahraman) => { const r = S(id, v, k, { place: yer, extra: [] }); yap(r, { type: 'place_surface', actorId: undefined, kind: 'water', hexes: su }); return r; };
    const zincir = (s: { events: BattleEvent[] }) => olay(s, 'surface_reacted').some((e) => e.reaction === 'chain');
    const kivilcim = (v: number) => { const r = kur('twinspark-greataxe', v, { silah: 'Greataxe' }); const s = vur(r, 'greataxe', { saldiri: 19 }); if (s.hata) throw new Error(s.hata); return zincir(s); };
    expect(iki(kivilcim)).toEqual([false, true]);
    const sok = (v: number) => { const r = kur('stormplate-scale', v, {}); r.turaGel('B'); r.taze('B'); return zincir(ok(r, { saldiri: 19 }, 'A', HANCER, 'B')); };
    expect(iki(sok)).toEqual([false, true]);
  });
});

describe('hedefe ve büyüye göre DC', () => {
  const DURUM = (r: Sahne, id: string) => ver(r, { type: 'condition_changed', targetId: id, condition: 'Frightened', present: true, reason: 'x', sourceId: 'A' } as BattleEvent);
  it('Filakteri Sarkacı: Frightened, Charmed ya da Unconscious hedefe DC 1 fazla; yalnız ona', () => {
    const dene = (v: number) => {
      const r = S('abandoned-phylactery-pendulum', v, { cls: 'wizard' }); r.yama('A', buyucu(['Sacred Flame', 'Fireball', 'Hold Person']));
      const duz = dc(buyu(r, 'Sacred Flame')); DURUM(r, 'B'); r.taze('A'); const korkan = dc(buyu(r, 'Sacred Flame')); r.taze('A');
      const alan = Object.fromEntries(olay(buyu(r, 'Fireball', { targetId: undefined, slotLevel: 3, targetHex: o(5, 3) }), 'save_resolved').map((e) => [e.targetId, e.dc]));
      return [duz, korkan, alan.B, alan.D];
    };
    expect(iki(dene)).toEqual([[16, 16, 16, 16], [16, 17, 17, 16]]);
  });
  it('korkana yapılan büyünün tur sonu kurtarması da 1 fazla', () => {
    const dene = (v: number, spellName: string, korkar: boolean) => { const r = S('abandoned-phylactery-pendulum', v, { cls: 'wizard' }); r.yama('A', buyucu([spellName])); if (korkar) DURUM(r, 'B');
      buyu(r, spellName, { slotLevel: 2 }, { kurtulma: 1 });
      const ev = [...r.turaGel('B', zar({ kurtulma: 1 })), ...r.turaGel('A', zar({ kurtulma: 1 }))];
      return ev.flatMap((e) => ((e.type === 'condition_save' || e.type === 'save_resolved') && e.targetId === 'B' ? [e.dc] : []))[0]; };
    expect(iki((v) => dene(v, 'Hold Person', true))).toEqual([16, 17]);
    expect(iki((v) => dene(v, 'Hold Person', false))).toEqual([16, 16]);
  });
  it('Kış İradesi: yalnız soğuk hasarı veren büyüde DC +1', () => {
    const dene = (v: number) => { const r = S('snow-witch-hat', v, { cls: 'wizard' }); r.yama('A', buyucu(['Cone of Cold', 'Fireball']));
      const soguk = dc(buyu(r, 'Cone of Cold', { targetId: undefined, slotLevel: 5, targetHex: o(4, 3) })); r.taze('A'); return [soguk, dc(buyu(r, 'Fireball', { targetId: undefined, slotLevel: 3, targetHex: o(5, 3) }))]; };
    expect(iki(dene)).toEqual([[16, 16], [17, 16]]);
  });
  it('Büyü Bozan Zehir: vurulanın büyü DC\'si ve büyü saldırısı −2; silah saldırısı aynı', () => {
    const dene = (v: number) => {
      const r = S('magebane-venom', v); bas(r, 'magebane-venom/o0'); r.taze('A'); ok(r, { saldiri: 19, kurtulma: 1 }, 'B', HANCER);
      r.yama('B', buyucu(['Sacred Flame', 'Fire Bolt'])); r.turaGel('B');
      const b = (x: Record<string, unknown>) => { r.taze('B'); return yap(r, { type: 'cast_spell', actorId: 'B', targetId: 'A', ...x }); };
      const d = dc(b({ spellName: 'Sacred Flame' })); const a = olay(b({ spellName: 'Fire Bolt' }), 'attack_resolved')[0];
      r.taze('B'); const s = olay(ok(r, {}, 'A', HANCER, 'B'), 'attack_resolved')[0];
      return [d, a?.total, s?.total];
    };
    expect(iki(dene)).toEqual([[16, 21, 20], [14, 21, 22]]);
  });
});

describe('oklar ve yağ', () => {
  const kalkanli = (r: Sahne, ...ids: Array<[string, string, string]>) => ver(r, ...ids.map(([id, name, sourceId]) => ({ type: 'effect_added', targetId: 'B', effect: { id, name, sourceId, ac: 1 } }) as BattleEvent));
  it('Büyükıran Ok: vurulanın 1–3. seviye bir büyü etkisini kaldırır; ıskada harcanır, büyü kalır', () => {
    const dene = (v: number, z: Zarlar = {}) => { const r = S('spellsever-arrow', v); kalkanli(r, ['spells:haste', 'Haste', 'D']); bas(r, 'spellsever-arrow/o0'); ok(r, z); return [etki(r, 'B', /Haste/).length, etki(r, 'A', /buyukiran/).length]; };
    expect(iki((v) => dene(v))).toEqual([[1, 0], [0, 0]]);
    expect(dene(V, { saldiri: 2 })).toEqual([1, 0]);
  });
  it('Büyükıran Ok: birden çok etkide sorulur; öneri düşmana yarayan, 4. seviye ve üstü kalkmaz', () => {
    const r = S('spellsever-arrow', V); kalkanli(r, ['spells:bane', 'Bane', 'A'], ['spells:haste', 'Haste', 'D'], ['spells:greater-invisibility', 'Greater Invisibility', 'D']);
    bas(r, 'spellsever-arrow/o0'); const sorulan: NonNullable<Zarlar['sorulan']> = []; ok(r, { sorulan });
    const q = sorulan.find((x) => x.trigger === 'choice');
    expect(q?.options[0]?.choices?.map((c) => c.id)).toEqual(['spells:haste', 'spells:bane']);
    expect((r.c('B').effects ?? []).map((e) => e.name)).toEqual(expect.arrayContaining(['Bane', 'Greater Invisibility'])); expect(etki(r, 'B', /Haste/)).toEqual([]);
    const y = S('spellsever-arrow', V); kalkanli(y, ['spells:bane', 'Bane', 'A']); bas(y, 'spellsever-arrow/o0'); ok(y, { tepki: () => null }); expect(etki(y, 'B', /Bane/)).toHaveLength(1);
  });
  it('Yer Değiştirme Oku: boş altıgene bir saldırının yerine; düşmana isabetle yanına, fırsat saldırısı yok', () => {
    const bos = (v: number) => { const r = S('transposition-arrow', v, { level: 5 }); bas(r, 'transposition-arrow/o0', { to: o(8, 5), tetik: 'eylem' }); return [r.c('A').pos, r.c('A').economy.attacksLeft > 0]; };
    expect(iki(bos)).toEqual([[o(8, 5), false], [o(8, 5), true]]);
    const dus = (z: Zarlar) => { const r = S('transposition-arrow', V, {}, { place: { B: o(10, 3), C: o(1, 1), D: o(4, 3) } }); bas(r, 'transposition-arrow/o0', { tetik: 'serbest' }); const s = ok(r, z); return { r, s }; };
    const a = dus({ saldiri: 19 }); expect(Math.abs((a.r.c('A').pos?.col ?? 0) - 10)).toBeLessThanOrEqual(1); expect(olay(a.s, 'teleported')).toHaveLength(1); expect(olay(a.s, 'attack_resolved')).toHaveLength(1);
    expect(dus({ saldiri: 2 }).r.c('A').pos).toEqual(o(3, 3));
    const uzak = S('transposition-arrow', V, {}, { tiles: Array.from({ length: 9 }, () => '.'.repeat(30)), place: { B: o(16, 3) } }); bas(uzak, 'transposition-arrow/o0', { tetik: 'serbest' }); ok(uzak, { saldiri: 19 }); expect(uzak.c('A').pos).toEqual(o(3, 3));
    const sorulan: NonNullable<Zarlar['sorulan']> = [];
    const g = dus({ saldiri: 19, sorulan, tepki: (q) => (q.trigger === 'choice' ? { option: 'choice', choice: '3' } : null) });
    expect(sorulan.find((q) => q.trigger === 'choice')?.options[0]?.choices?.map((c) => c.label)).toEqual(['Kuzey', 'Kuzeydoğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Kuzeybatı']);
    expect(g.r.c('A').pos).toEqual(o(10, 4));
    expect(dus({ saldiri: 19, tepki: () => null }).r.c('A').pos).toEqual(o(3, 3));
  });
  it('Yanıcı Reçine Yağı: işaretli hedef ateş hasarı alınca patlar; işaret biter, 2 tur sürer', () => {
    const kur = (v: number) => { const r = S('oil-of-combustion', v, {}, { place: { D: o(5, 3) } }); r.yama('A', buyucu(['Fire Bolt', 'Ray of Frost'])); bas(r, 'oil-of-combustion/o0'); r.taze('A'); ok(r, { saldiri: 19 }, 'B', HANCER); r.taze('A'); return r; };
    const pat = (s: { events: BattleEvent[] }) => olay(s, 'save_resolved').filter((e) => e.damageType === 'fire').map((e) => [e.targetId, e.dc, e.appliedDamage]);
    expect(iki((v) => pat(buyu(kur(v), 'Fire Bolt')))).toEqual([[], [['A', 14, 3], ['B', 14, 6], ['D', 14, 6]]]);
    const r = kur(V); expect(pat(buyu(r, 'Ray of Frost'))).toEqual([]); expect(etki(r, 'B', /Yanıcı|Combustion/)).toHaveLength(1);
    r.taze('A'); buyu(r, 'Fire Bolt'); r.taze('A'); expect(pat(buyu(r, 'Fire Bolt'))).toEqual([]);
    const gec = kur(V); gec.turaGel('A'); gec.turaGel('A'); gec.taze('A'); expect(pat(buyu(gec, 'Fire Bolt'))).toEqual([]);
  });
});

describe('yapay zekâ özel okları yerinde kullanır', () => {
  const tur = (r: Sahne) => { const l: string[] = []; for (let i = 0; i < 10; i++) { const c = chooseCommand(r.state); const s = r.yap(c, zar({ saldiri: 15 })); if (s.hata) throw new Error(s.hata); l.push(c.type === 'attack' ? `${c.option.label}→${c.targetId}` : c.type === 'use_feature' ? 'tak' : c.type); if (c.type === 'end_turn') break; } return l; };
  const kur = (id: string, uzak: boolean, buyulu = true) => { const r = S(id, V, { silah: 'Longsword' }, uzak ? { place: { B: o(12, 3), D: o(13, 5) } } : {}); r.yama('A', { weaponOptions: [...r.c('A').weaponOptions, YAY] });
    if (buyulu) ver(r, { type: 'effect_added', targetId: 'D', effect: { id: 'spells:haste', name: 'Haste', sourceId: 'D', ac: 2 } } as BattleEvent); return r; };
  it('Büyükıran Ok: büyülü düşmana; büyülü düşman yoksa takılmaz', () => {
    const r = kur('spellsever-arrow', true); expect(tur(r).slice(0, 2)).toEqual(['tak', 'Shortbow→D']); expect(etki(r, 'D', /Haste/)).toEqual([]);
    expect(tur(kur('spellsever-arrow', true, false))).not.toContain('tak'); expect(tur(kur('spellsever-arrow', false))).not.toContain('tak');
  });
  it('Ağ Kesesi Bombası: iki düşmanı alan, dosta değmeyen yere; tek düşmana atmaz', () => {
    const at = (D: ReturnType<typeof o>) => { const r = S('websac-bomb', V, { silah: 'Longsword' }, { place: { B: o(9, 3), D } }); const c = chooseCommand(r.state); return c.type === 'use_feature' && c.feature.includes('websac') ? c.to : null; };
    expect(at(o(10, 4))).not.toBeNull(); expect(at(o(16, 6))).toBeNull();
  });
  it('Yer Değiştirme Oku: yürüyerek yetişemeyen yakın dövüşçü okla yanına ışınlanıp kılıçla sürdürür', () => {
    expect(tur(kur('transposition-arrow', true)).slice(0, 3)).toEqual(['tak', 'Shortbow→B', 'Longsword→B']);
    expect(tur(kur('transposition-arrow', false))).not.toContain('tak');
  });
});

describe('Zayıf Nokta Aurası, seçilen direnç, nesneye hasar', () => {
  it('Kızıl Suikastçı Derisi: dostunun oku da +1d6 alır, direnci deler; hedef başına turda bir, uzaktakine yok', () => {
    const ek = (v: number, B: Record<string, unknown> = {}) => { const r = S('crimson-stalker-leather', v, { cls: 'rogue', B }); r.turaGel('C'); r.taze('C');
      const vurus = (h: string) => { r.taze('C'); const s = ok(r, { saldiri: 19 }, h, YAY, 'C'); return [hasarlar(s, /Zayıf/), olay(s, 'attack_resolved')[0]?.damageNote]; }; return [vurus('B'), vurus('B'), vurus('D')]; };
    const [once, simdi] = iki((v) => ek(v, { resistances: ['piercing'] }));
    expect(once).toEqual([[[], 'resistant'], [[], 'resistant'], [[], null]]);
    expect(simdi).toEqual([[['piercing:3'], null], [[], null], [[], null]]);
  });
  it('Koruyucu Ejderha Mührü: seçilen iki türe direnç; seçilmemişse ilk iki tür', () => {
    const dir = (v: number, sec?: string[]) => { const r = S('guardian-dragon-sigil', v, sec ? { sheet: { esyaDirenc: { 'guardian-dragon-sigil': sec } } } : {}); return ['acid', 'cold', 'radiant', 'force', 'slashing'].filter((t) => damageProfile(r.c('A')).resistances.includes(t)); };
    expect(iki((v) => dir(v, ['radiant', 'force']))).toEqual([[], ['radiant', 'force']]);
    expect([dir(V), dir(V, ['slashing', 'radiant'])]).toEqual([['acid', 'cold'], ['acid', 'radiant']]);
  });
  it('Kaya Yaran: büyü duvarı paneline de +1d8', () => {
    const dene = (v: number) => { const r = S('delvers-war-pick', v, { silah: 'War Pick' }); r.yama('B', buyucu(['Wall of Stone'])); r.turaGel('B'); r.taze('B');
      yap(r, { type: 'cast_spell', actorId: 'B', spellName: 'Wall of Stone', targetId: undefined, slotLevel: 5, targetHex: o(3, 5), direction: 0 });
      const z = (r.state.map?.zones ?? []).find((x) => x.spellId === 'wall-of-stone') as SpellZone; const hex = z.hexes[0] as { col: number; row: number };
      r.turaGel('A'); r.taze('A'); r.yama('A', { pos: { col: hex.col, row: hex.row - 1 } });
      const option = r.c('A').weaponOptions.find((x) => x.weaponId?.startsWith('war-pick'));
      const s = yap(r, { type: 'attack_object', objectId: panelId(z, hex), option }, { saldiri: 19 }); return Number(/(\d+) hasar/.exec(olay(s, 'map_note').map((e) => e.text).join(' '))?.[1]); };
    const [once, simdi] = iki(dene); expect(simdi - once).toBe(4);
  });
  it('Kaya Yaran: nesneye +1d8', () => {
    const dene = (v: number) => {
      const r = S('delvers-war-pick', v, { silah: 'War Pick' });
      r.state = { ...r.state, map: { ...(r.state.map as NonNullable<BattleState['map']>), objects: [{ id: 'k', kind: 'door', at: o(3, 4), hp: 50, state: 'closed' } as never] } };
      const option = r.c('A').weaponOptions.find((x) => x.weaponId?.startsWith('war-pick')); const s = yap(r, { type: 'attack_object', objectId: 'k', option }, { saldiri: 19 }); void s;
      return 50 - (r.state.map?.objects?.find((x) => x.id === 'k')?.hp ?? 0);
    };
    const [once, simdi] = iki(dene); expect(simdi - once).toBe(4);
  });
});
