/**
 * Görev HASAR-YUZEY (kural sürümü 220): hasar verince ya da isabetle açılan buz kartındaki gibi (Snowburst Ring, Hoarfrost Staff,
 * Frostcrescent Greatsword); 219 ve altı aynen. İki tarama: kendiliğinden çalışan bütün eşya güçlerinde (a) menzil ve yarıçap
 * veride açıkça yazar ve kartta geçer, (b) büyü yapınca, hasar verince, öldürünce, kritikte ve vurulunca (tepkiler) olanlar 25 ft'te
 * de 35 ve 60 ft'te de aynıdır.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { ILKELLER } from '../content/ilkelSema';
import { kusanmaTuru, tabanAdaylari } from '../rules/kusanma';
import { setDefaultRuleVersion } from './create';
import { HASAR_YUZEY_VERSION } from './hasarYuzeySurum';
import { buyucu, esyaSahnesi, guc, o, opsiyon, zar, type Kahraman, type Zarlar } from './metinKit';
import { itemBag } from './paket/bag';
import { bag155 } from './paket/paket155';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, BattleEvent } from './types';

const V = HASAR_YUZEY_VERSION, ONCE = V - 1;
/** Altıgen 5 ft: 25 ft, 30 ft, 35 ft, 60 ft. */
const MESAFE = [6, 7, 8, 13];
const DUZ = Array.from({ length: 9 }, () => '.'.repeat(24));
/** B'nin çevresi su (`w` derin: soğuk büyüsü kendisi dondurmaz; `n` sığ); A kıyıda, suyla yayılan yıldırım ona ulaşmaz. */
const su = (B: number, harf = 'w') => DUZ.map((r) => `${r.slice(0, B - 1)}${harf.repeat(3)}${r.slice(B + 2)}`);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
type R = ReturnType<typeof esyaSahnesi>;
const yer = (B: number) => ({ A: o(1, 3), B: o(B, 3), C: o(2, 6), D: o(B + 1, 3) });
const buyuYap = (r: R, ad: string, z: Zarlar = {}, x: { by?: string; hedef?: string; choice?: string; slot?: number } = {}) => {
  const s = r.yap({ type: 'cast_spell', actorId: x.by ?? 'A', spellName: ad, slotLevel: x.slot ?? 0, targetId: x.hedef ?? 'B', ...(x.choice ? { choice: x.choice } : {}) }, zar(z));
  return s;
};
const buzlar = (r: R) => (r.state.map!.zones ?? []).filter((q) => q.surface === 'ice' || q.spec?.ground).map((q) => q.hexes.length);

describe('buz kartındaki gibi', () => {
  const soguk = (esya: string, v: number, B: number, tiles: string[]) => {
    const r = esyaSahnesi(esya, { cls: 'wizard' }, { surum: v, tiles, place: yer(B) });
    r.yama('A', buyucu(['Ray of Frost']));
    const s = buyuYap(r, 'Ray of Frost');
    if (s.hata) throw new Error(s.hata);
    return r;
  };
  it('Snowburst Ring: hedefin altıgeni ve çevresi (7), her menzilde; 219 ve altında yalnız 30 ft içinde', () => {
    expect(MESAFE.map((B) => buzlar(soguk('snowburst-ring', V, B, DUZ)))).toEqual([[7], [7], [7], [7]]);
    expect(MESAFE.map((B) => buzlar(soguk('snowburst-ring', ONCE, B, DUZ)))).toEqual([[7], [7], [], []]);
  });
  it('Hoarfrost Staff: yalnız hedefin su altıgeni, her menzilde; 219 ve altında 7 altıgen ve 30 ft', () => {
    expect(MESAFE.map((B) => buzlar(soguk('hoarfrost-staff', V, B, su(B))))).toEqual([[1], [1], [1], [1]]);
    expect(MESAFE.map((B) => buzlar(soguk('hoarfrost-staff', ONCE, B, su(B))))).toEqual([[7], [7], [], []]);
    expect((soguk('hoarfrost-staff', V, 13, su(13)).state.map!.zones ?? []).find((q) => q.surface === 'ice')!.hexes).toEqual([o(13, 3)]);
    expect(buzlar(soguk('hoarfrost-staff', V, 6, DUZ))).toEqual([]);
  });
  it('Frostcrescent Greatsword: hilal yalnız hedefin su altıgenini dondurur', () => {
    const hilal = (v: number) => {
      const r = esyaSahnesi('frostcrescent-greatsword', { silah: 'Greatsword' }, { surum: v, tiles: su(6), place: yer(6) });
      guc(r, 'frostcrescent-greatsword/o2', { tetik: 'bonus' });
      const s = guc(r, 'frostcrescent-greatsword/o2', { tetik: 'eylem' });
      if (s.hata) throw new Error(s.hata);
      return buzlar(r);
    };
    expect([hilal(V), hilal(ONCE)]).toEqual([[1], [7]]);
  });
});

/** Kendiliğinden çalışan eşya ilkelleri (düğme ve pasif dışı), güncel kuralla. */
const DUGME = new Set(['pasif', 'eylem', 'bonus', 'serbest']);
type P = Record<string, unknown> & { tur: string };
const otomatik = () => items.flatMap((e) => (['silah', 'zirh', 'tilsim'] as const).flatMap((yuva) => {
  const b = itemBag([e.name], V, () => undefined, () => (JSON.stringify((e as { paket?: unknown }).paket ?? {}).includes('"yuva"') ? yuva : undefined));
  return !b ? [] : bag155(b.bag, V).ozellikler.flatMap((f) => f.ilkeller.map((p) => ({ e, ad: f.ad, p: p as P, tetik: (p.tetik as string | undefined) ?? ILKELLER[p.tur]!.tetikler[0] as string })));
})).filter((x) => !DUGME.has(x.tetik));
const kart = (e: (typeof items)[number]): string => `${e.text ?? ''} ${((e as { katalog?: { ozellikler?: Array<{ metin: string }> } }).katalog?.ozellikler ?? []).map((g) => g.metin).join(' ')}`;

describe('tarama', () => {
  it('kendiliğinden çalışan güçte gizli menzil ya da yarıçap yok; yazılan sayı kartta geçer', () => {
    /** 5 ft içinden ya da kendi çevrende olan tetikler: varsayılan 30 ft'e takılamaz. */
    const YAKIN = new Set(['yakinVuruldum', 'iskalandim', 'ziplayinca', 'temas']);
    const l = otomatik(), kusur = new Set<string>();
    expect(l.length).toBeGreaterThan(300);
    for (const { e, ad, p, tetik } of l) {
      const h = (p.hedef as string | undefined) ?? ILKELLER[p.tur]!.hedefler?.[0], yuzey = p.tur === 'yuzeyOlustur';
      const yaz = (n: string) => kusur.add(`${e.id} / ${ad} / ${p.tur} ${tetik}: ${n}`);
      const yakinSilah = tetik === 'isabet' && kusanmaTuru(e) === 'silah' && p.saldiriTuru === undefined && !tabanAdaylari(e).some((t) => esyaSahnesi(e.id, { sheet: { itemNames: [e.name], weapons: [{ name: t, esya: e.name }], esyaTaban: { [e.name]: t }, kusanma: 1 } } as Kahraman, { surum: V }).c('A').weaponOptions.some((q) => q.ranged && !q.spell));
      const menzilli = yuzey || ['dusman', 'dost', 'dostVeyaKendi', 'alan'].includes(h ?? '') || (p.tur === 'tepki' && p.olay === 'dusmanBuyuAtiyor' && p.tekHedef !== true);
      if (menzilli && p.menzilFt === undefined && !YAKIN.has(tetik) && !yakinSilah) yaz('menzil yazmıyor');
      if ((yuzey || ['dusmanlar', 'dostlar', 'alan'].includes(h ?? '')) && p.yaricapFt === undefined) yaz('yarıçap yazmıyor');
      const metin = kart(e);
      for (const f of ['menzilFt', 'yaricapFt'] as const) {
        const v = p[f];
        // Ek Güdümlü Ok (`olayBuyu`): Magic Missile'ın kendi menzili (120 ft).
        if (p.olayBuyu === 'Magic Missile' && v === 120) continue;
        // 600: sınırsız; 0: tek altıgen; 5: "bitişik" da denir.
        if (v === undefined || v === 600 || v === 0 || (v === 5 && /bitişik/.test(metin))) continue;
        if (!new RegExp(`(?<!\\d)${String(v)}[- ]?(ft|foot|feet)`).test(metin)) yaz(`${f} ${String(v)} kartta yok`);
      }
    }
    expect([...kusur]).toEqual([]);
  });

  const iz = (e: BattleEvent): string => {
    const x = e as unknown as { type: string; actorId?: string; targetId?: string; label?: string; condition?: string; appliedDamage?: number; amount?: number; effect?: { name: string }; zone?: { surface?: string; hexes: unknown[] } };
    return JSON.stringify([x.type, x.actorId, x.targetId, x.label, x.condition, x.appliedDamage, x.amount, x.effect?.name, x.zone?.surface, x.zone?.hexes.length]);
  };
  /** Eşyaların 25 ft'teki sonucu 35 ve 60 ft'tekiyle karşılaştırılır; farklı olanlar ve en az bir kez çalışanlar. */
  const tara = (surum: number, liste: Iterable<(typeof items)[number]>) => {
    const yay = opsiyon(esyaSahnesi([], { sheet: { weapons: [{ name: 'Longbow' }] } } as Kahraman, { surum }), 'longbow', true) as AttackOption;
    const BUYU: Array<[string, number, string?]> = [['Ray of Frost', 0], ['Fire Bolt', 0], ['Eldritch Blast', 0], ['Vicious Mockery', 0], ['Guiding Bolt', 1], ['Finger of Death', 7], ['Magic Missile', 1],
      ...['Acid', 'Lightning', 'Poison', 'Thunder'].map((t): [string, number, string] => ['Chromatic Orb', 1, t.toLowerCase()])];
    const adlar = BUYU.map((x) => x[0]);
    const otomatikler = otomatik(), fark = new Set<string>(), calisan = new Set<string>();
    for (const e of liste) {
      const guclar = otomatikler.filter((x) => x.e === e).map((x) => x.ad);
      const tur = kusanmaTuru(e);
      const t = tur === 'silah' ? tabanAdaylari(e)[0] : undefined;
      const kur = (B: number, can: number) => {
        const r = esyaSahnesi(e.id, { level: 17, ...(t ? { sheet: { itemNames: [e.name], weapons: [{ name: t, esya: e.name }], esyaTaban: { [e.name]: t }, kusanma: 1 } } : {}) } as Kahraman, { surum, tiles: su(B, 'n'), place: yer(B) });
        r.yama('A', { ...buyucu([...adlar, 'Healing Word']), hp: 60 }); r.yama('B', { ...buyucu([...adlar, 'Sacred Flame']), hp: can, weaponOptions: [yay], /* Finger of Death'in zombisi (Humanoid) sahneye karışmasın. */ ...(can === 1 ? { creatureType: 'beast' } : {}) });
        return r;
      };
      const dene = (ad: string, f: (B: number) => { hata?: string; events: BattleEvent[] }) => {
        const [yakin, ...uzak] = [6, 8, 13].map(f);
        if (yakin!.hata) throw new Error(`${e.id} ${ad}: ${yakin!.hata}`);
        const yazi = JSON.stringify(yakin!.events);
        if (yazi.includes(e.id) || guclar.some((g) => yazi.includes(JSON.stringify(g)))) calisan.add(e.id);
        uzak.forEach((s, i) => { if (s.hata ? true : s.events.map(iz).join() !== yakin!.events.map(iz).join()) fark.add(`${e.id}: ${ad} ${[35, 60][i]} ft${s.hata ? ` (${s.hata})` : ''}`); });
      };
      for (const [ad, slot, choice] of BUYU) for (const [saldiri, can] of [[20, 300], [20, 1]] as const) {
        dene(`${ad}${choice ? ` ${choice}` : ''} ${saldiri}/${can}`, (B) => buyuYap(kur(B, can), ad, { saldiri, kurtulma: 1 }, { slot, choice }));
      }
      dene('Healing Word', (B) => { const r = kur(B, 300); r.yama('C', { pos: o(B, 6) }); return buyuYap(r, 'Healing Word', {}, { hedef: 'C', slot: 1 }); });
      // Düşmandan gelen: ok ve büyü (isabet, ıska, kritik; kurtulma tutar, tutmaz).
      const gelen = (B: number, f: (r: R) => { hata?: string; events: BattleEvent[] }) => { const r = kur(B, 300); r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') }; return f(r); };
      for (const saldiri of [2, 19, 20]) {
        dene(`B ok ${saldiri}`, (B) => gelen(B, (r) => r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: yay }, zar({ saldiri }))));
        for (const ad of ['Fire Bolt', 'Ray of Frost']) dene(`B ${ad} ${saldiri}`, (B) => gelen(B, (r) => buyuYap(r, ad, { saldiri }, { by: 'B', hedef: 'A' })));
      }
      for (const kurtulma of [1, 20]) dene(`B Sacred Flame ${kurtulma}`, (B) => gelen(B, (r) => buyuYap(r, 'Sacred Flame', { kurtulma }, { by: 'B', hedef: 'A' })));
    }
    return { fark: [...fark], calisan };
  };
  it('hasar verince, büyü yapınca, öldürünce, kritikte, vurulunca: 35 ve 60 ft, 25 ft ile aynı', () => {
    const { fark, calisan } = tara(V, new Set(otomatik().map((x) => x.e)));
    expect(fark).toEqual([]);
    // Üç "bu kılıçla" gücü büyüyle öldürünce artık çalışmaz (`buSilahla220.test.ts`): 58.
    expect(calisan.size).toBeGreaterThan(55);
    for (const id of ['hoarfrost-staff', 'snowburst-ring', 'sunburst-breastplate', 'devouring-bone-plate', 'spellmirror-greatshield', 'rod-of-absorption']) expect([id, calisan.has(id)]).toEqual([id, true]);
    // Tarama hatayı görüyor: 219'da bu iki eşya uzakta buz açmıyordu.
    const eski = tara(ONCE, items.filter((e) => ['hoarfrost-staff', 'snowburst-ring', 'sunburst-breastplate'].includes(e.id))).fark;
    expect([...new Set(eski.map((x) => x.split(':')[0]))].sort()).toEqual(['hoarfrost-staff', 'snowburst-ring']);
  }, 600_000);
});
