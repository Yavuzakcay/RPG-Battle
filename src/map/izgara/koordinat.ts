/**
 * Görev V2-HARITA-MEKANIK Aşama 1B: v1 harita koordinatlarını v2 (ince, görsele hizalı) ızgaraya taşıyan saf modül.
 * Dosya yazmaz; `scripts/v2-koordinat.ts` (`--kuru`) ve testler kullanır, uygulama içe aktarmaz.
 *
 * Yöntem: v1 altıgeni önce v1 ızgara düzlemine, oradan v2 düzlemine gider (ızgara verisindeki `v1Hiza` çiftleriyle:
 * görselde aynı yere düşen sütun/satırlar; ekrandaki yeri v2 homografisi verir). İnce altıgen ≈ 3 ft, eski 5 ft: bir v1 altıgeni 2–4 v2 altıgeni kaplar, bu yüzden
 * - `alan` listeleri (başlangıç, hedef, yüzey, çadır…) v1 altıgenlerinin kapladığı **bütün** v2 altıgenlerine genişler
 *   (sıra korunur: önce her v1 altıgeninin temsilcisi, sonra kalanı);
 * - `nokta` (nesne, ışık, devriye, kat geçişi) merkezin düştüğü tek altıgene;
 * - `kapi` aynı hedefe giden (yoksa en yakın) çıkış poligonunun altıgenlerine;
 * - ızgara verisinin `yerler` listesinde yolu yazan alan görseldeki poligona ya da noktalara;
 * - giriş alanı görseldeki çıkışından `girisUzakligi` altıgenden uzağa düşerse çıkışın önüne alınır;
 * - ızgara verisinin `nesneler` listesinde aynı kimlikle yeri olan nesne o yere.
 * Alan kataloğu `data/v2-koordinat.json`; katalogda olmayan altıgen görünümlü değer `bilinmeyen` listesine düşer ve dönüşüm
 * reddedilir. Aynı girdi her zaman aynı çıktıyı verir (v1 dosyası okunur, değişmez).
 */
import katalog from '../../../data/v2-koordinat.json';
import { distance, type Offset } from '../../rules/hex';
import { duzlemBoyutu, duzlemdenHex, hexMerkezi, type Nokta } from './geometri';
import type { HexBilgi, IzgaraModeli } from './model';

export type KoordinatTuru = 'nokta' | 'alan' | 'kapi' | 'sutunAralik' | 'kutu';
export interface AlanTanimi { yol: string; tur: KoordinatTuru; taban?: number; yurunur?: boolean; hedefHarita?: boolean }
export interface KoordinatKaydi {
  /** Değerin dosyadaki somut yeri (ör. `variants[0].rules[2].hexes`). */
  yol: string;
  tanim: AlanTanimi;
  /** Dosyadaki yerin kalıbı (varyant ve kural sırası olmadan; ızgaranın `yerler` listesi bununla eşleşir). */
  kalip?: string;
  deger: unknown;
  /** `hedefHarita` alanında koordinatın ait olduğu harita. */
  hedef?: string;
  /** `kapi`: geçişin hedefi (harita kimliği ya da hub için null); `girisler` alanında girilen haritanın kimliği. */
  kapiHedefi?: string | null;
  /** Nesne koordinatında nesnenin kimliği. */
  nesne?: string;
}
export interface Tasima {
  yol: string;
  tur: KoordinatTuru;
  v1: unknown;
  v2: unknown;
  /** Kaynak ve sonuç altıgen sayısı. */
  v1Hex: number;
  v2Hex: number;
  /** Yerinde uygun altıgen olmadığı için kaydırılanlar (v1 altıgeni, uzaklık). */
  kayan: { v1: readonly [number, number]; adim: number }[];
  notlar: string[];
}

const KATALOG = katalog.harita as AlanTanimi[];
const sayiCifti = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number');
const hexDizge = (v: unknown): v is string => typeof v === 'string' && /^\d+,\d+$/.test(v);
const uyar = (kalip: string, yol: string): boolean => {
  const a = kalip.split('.'), b = yol.split('.');
  return a.length === b.length && a.every((p, i) => p === '*' || p === b[i]);
};

/** Harita JSON'undaki bütün koordinat alanları; katalogda olmayan altıgen görünümlü değerler `bilinmeyen`. */
export function koordinatlariTopla(harita: unknown): { kayitlar: KoordinatKaydi[]; bilinmeyen: string[] } {
  const kayitlar: KoordinatKaydi[] = [];
  const bilinmeyen: string[] = [];
  const gez = (v: unknown, yol: string, kalip: string, ust: Record<string, unknown> | null): void => {
    const tanim = KATALOG.find((k) => uyar(k.yol, kalip));
    if (tanim) {
      const hedef = tanim.hedefHarita && typeof ust?.to === 'string' ? ust.to : undefined;
      const nesne = kalip === 'objects[].at' && typeof ust?.id === 'string' ? ust.id : undefined;
      // Bir haritada çok kat geçişi olabilir: her biri gittiği haritanın çıkışına oturur.
      const kapiHedefi = kalip === 'rules.#floorLink.at' && typeof ust?.to === 'string' ? ust.to : undefined;
      kayitlar.push({ yol, tanim, kalip, deger: v, ...(hedef ? { hedef } : {}), ...(nesne ? { nesne } : {}), ...(kapiHedefi ? { kapiHedefi } : {}) });
      return;
    }
    if (katalog.koordinatDegil.some((k) => uyar(k, kalip))) return;
    if (sayiCifti(v) || hexDizge(v) || (Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === 'number'))) { bilinmeyen.push(yol); return; }
    if (Array.isArray(v)) {
      const kuralListesi = kalip === 'rules';
      v.forEach((x, i) => {
        const id = kuralListesi && x && typeof x === 'object' ? (x as { id?: unknown }).id : undefined;
        gez(x, `${yol}[${i}]`, typeof id === 'string' ? `rules.#${id}` : `${kalip}[]`, ust);
      });
    } else if (v && typeof v === 'object') {
      const varyant = kalip === 'variants[]';
      for (const [k, x] of Object.entries(v)) {
        if (hexDizge(k)) { bilinmeyen.push(`${yol}.${k}`); continue; }
        gez(x, yol ? `${yol}.${k}` : k, varyant || !kalip ? k : `${kalip}.${k}`, v as Record<string, unknown>);
      }
    }
  };
  // Zemin, yükseklik ve boyut tablo olarak taşınır (`ornekle`), koordinat değil.
  const { tiles: _t, heights: _h, size: _s, ...kalan } = (harita ?? {}) as Record<string, unknown>;
  gez(kalan, '', '', null);
  return { kayitlar, bilinmeyen };
}

/** Kat bağının iniş listesi (`arrive`): görselde geldiği haritaya dönen çıkıştan uzağa düşerse o çıkışın önüne alınır. */
export const inisKaydi = (k: KoordinatKaydi, kaynakHarita: string): KoordinatKaydi => (k.yol.endsWith('.arrive') ? { ...k, kapiHedefi: kaynakHarita, tanim: { ...k.tanim, tur: 'alan', yurunur: true } } : k);

export interface Donusturucu {
  /** v1 altıgeninin merkezinin düştüğü v2 altıgeni (ızgaraya sıkıştırılır; maske/engel denetlenmez). */
  merkez(o: Offset): Offset;
  /** v2 altıgeninin merkezinin düştüğü v1 altıgeni (v1 haritasına sıkıştırılır). */
  kaynak(o: Offset): Offset;
  tasi(k: KoordinatKaydi): Tasima;
  /** v1 satır tablosunu (zemin harfleri, yükseklik) v2 boyutunda örnekler. */
  ornekle<T>(tablo: readonly ArrayLike<T>[]): T[][];
}

const anahtar = (o: Offset): string => `${o.col},${o.row}`;

type Dugum = readonly [number, number];
/** Parçalı doğrusal eşleme (düğümler artan); uçların dışı son parçanın eğimiyle. `yon` 0: ilk → ikinci, 1: tersi. */
function parcali(d: readonly Dugum[], v: number, yon: 0 | 1): number {
  const b = (1 - yon) as 0 | 1;
  let i = 1;
  while (i < d.length - 1 && v > (d[i] as Dugum)[yon]) i++;
  const p = d[i - 1] as Dugum, q = d[i] as Dugum;
  return p[b] + ((v - p[yon]) / (q[yon] - p[yon])) * (q[b] - p[b]);
}
/** Sütun merkezinin x'i; satır merkezinin y'si (tek/çift sütun yarım satır kayması ortalanır). */
const sutunX = (c: number): number => hexMerkezi({ col: c - 1, row: 0 })[0];
const satirY = (r: number): number => (hexMerkezi({ col: 0, row: r - 1 })[1] + hexMerkezi({ col: 1, row: r - 1 })[1]) / 2;

/** `v1`: eski haritanın boyutu (`tiles` verilirse kuru yerdeki yürünür alan derin suya taşınmaz). Hiza ızgara verisindeki `v1Hiza`; yoksa iki ızgara kenardan kenara eşlenir. */
export function donusturucu(model: IzgaraModeli, v1: { cols: number; rows: number; tiles?: readonly string[] }): Donusturucu {
  const { sutun, satir } = model.veri.izgara;
  const eski = duzlemBoyutu(v1.cols, v1.rows), yeni = duzlemBoyutu(sutun, satir);
  const hiza = model.veri.v1Hiza;
  const dx: Dugum[] = hiza ? hiza.sutun.map(([a, b]) => [sutunX(a), sutunX(b)]) : [[0, 0], [eski.g, yeni.g]];
  const dy: Dugum[] = hiza ? hiza.satir.map(([a, b]) => [satirY(a), satirY(b)]) : [[0, 0], [eski.y, yeni.y]];
  const ileri = ([x, y]: Nokta): Nokta => [parcali(dx, x, 0), parcali(dy, y, 0)];
  const geri = ([x, y]: Nokta): Nokta => [parcali(dx, x, 1), parcali(dy, y, 1)];
  const sikistir = (o: Offset, c: number, r: number): Offset => ({ col: Math.min(c - 1, Math.max(0, o.col)), row: Math.min(r - 1, Math.max(0, o.row)) });
  const merkez = (o: Offset): Offset => sikistir(duzlemdenHex(ileri(hexMerkezi(o))), sutun, satir);
  const kaynak = (o: Offset): Offset => sikistir(duzlemdenHex(geri(hexMerkezi(o))), v1.cols, v1.rows);

  // v1 altıgeni → içine düşen v2 altıgenleri. Kenardaki yarım satır boşluğuna düşen, komşu kenar altıgenine sayılır.
  const kapsam = new Map<string, HexBilgi[]>();
  for (const b of model.hepsi()) {
    const ham = duzlemdenHex(geri(hexMerkezi(b.hex))), ic = sikistir(ham, v1.cols, v1.rows);
    if (distance(ham, ic) > 1) continue;
    const k = anahtar(ic);
    kapsam.set(k, [...(kapsam.get(k) ?? []), b]);
  }
  // Kendi köşeleri olan rampa başka yerde çizilir: düz alan dönüşümünün hedefi olamaz.
  const ayriRampa = new Set((model.veri.rampa ?? []).filter((r) => r.kose).map((r) => r.ad));
  const alanda = (b: HexBilgi): boolean => b.icerde && !(b.rampa && ayriRampa.has(b.rampa));
  const yurunur = (b: HexBilgi): boolean => alanda(b) && !b.engel && !b.yariEngel;
  const enYakin = (o: Offset, uygun: (b: HexBilgi) => boolean, dolu: ReadonlySet<string>): { b: HexBilgi; adim: number } | null => {
    let iyi: HexBilgi | null = null, d = Infinity;
    for (const b of model.hepsi()) {
      if (!uygun(b) || dolu.has(anahtar(b.hex))) continue;
      const u = distance(o, b.hex);
      if (u < d) { d = u; iyi = b; }
    }
    return iyi && d <= katalog.enCokKayma ? { b: iyi, adim: d } : null;
  };

  const tasi = (k: KoordinatKaydi): Tasima => {
    const { tanim, deger, yol } = k;
    const taban = tanim.taban ?? 1;
    const dizge = Array.isArray(deger) && deger.some(hexDizge);
    const tek = sayiCifti(deger) && tanim.tur !== 'sutunAralik';
    const t: Tasima = { yol, tur: tanim.tur, v1: deger, v2: null, v1Hex: 0, v2Hex: 0, kayan: [], notlar: [] };
    if (/^su\.(ekle|haric)\./.test(yol) && model.veri.zemin?.some((z) => z.harf === 'w' || z.harf === 'n')) {
      // v1 görseliyle zemin harfi arasındaki farkın görünüm düzeltmesi; v2'de su zaten görselden çizildi.
      return { ...t, v2: [], v1Hex: (deger as unknown[]).length, notlar: ['su görselden çizildi: düzeltme listesi boşalır'] };
    }
    const yaz = (o: Offset): [number, number] => [o.col + taban, o.row + taban];

    if (tanim.tur === 'sutunAralik') {
      const [a, b] = deger as [number, number];
      const icinde = model.hepsi().filter((h) => { const c = duzlemdenHex(geri(hexMerkezi(h.hex))).col + taban; return c >= a && c <= b; }).map((h) => h.hex.col + taban);
      t.v2 = icinde.length ? [Math.min(...icinde), Math.max(...icinde)] : [merkez({ col: a - taban, row: 0 }).col + taban, merkez({ col: b - taban, row: 0 }).col + taban];
      return t;
    }
    let kaynaklar: Offset[];
    if (tanim.tur === 'kutu') {
      const [a, b, c, d] = deger as [number, number, number, number];
      kaynaklar = [];
      for (let col = a; col <= c; col++) for (let row = b; row <= d; row++) kaynaklar.push({ col: col - taban, row: row - taban });
    } else {
      const liste: unknown[] = tek ? [deger] : (deger as unknown[]);
      kaynaklar = liste.map((p) => { const [c, r] = hexDizge(p) ? p.split(',').map(Number) as [number, number] : p as [number, number]; return { col: c - taban, row: r - taban }; });
    }
    t.v1Hex = kaynaklar.length;

    const suda = kaynaklar.some((o) => v1.tiles?.[o.row]?.[o.col] === 'w');
    // Saz ve çalılık (g) yürünür ama zorludur: v1'de de oradaysa ya da görseldeki yer elle verilmişse başlangıç yeri olabilir.
    const sazda = kaynaklar.some((o) => v1.tiles?.[o.row]?.[o.col] === 'g') || !!(k.kalip && model.veri.yerler?.some((y) => y.yol === k.kalip));
    const basilir = (b: HexBilgi): boolean => yurunur(b) || (sazda && alanda(b) && !b.engel && b.harf === 'g');
    const uygun = tanim.yurunur || tanim.tur === 'kapi' ? (b: HexBilgi): boolean => basilir(b) && (b.harf !== 'w' || suda || !v1.tiles) : alanda;
    const dolu = new Set<string>();
    const sonuc: Offset[] = [];
    /** Noktanın koordinat dışı üçüncü öğesi (belirme noktasının görünümü) yeni yerine taşınır. */
    const ekler = new Map<string, unknown>();
    const ekle = (o: Offset): void => { if (!dolu.has(anahtar(o))) { dolu.add(anahtar(o)); sonuc.push(o); } };
    const kaydir = (o: Offset): void => {
      const y = enYakin(merkez(o), uygun, dolu);
      if (!y) { t.notlar.push(`[${yaz(o).join(', ')}] için ${katalog.enCokKayma} altıgen içinde uygun yer yok`); return; }
      if (y.adim > 0) t.kayan.push({ v1: yaz(o), adim: y.adim });
      ekle(y.b.hex);
    };

    const tumCikislar = model.hepsi().filter((b) => b.icerde && b.cikis && !b.engel && !b.yariEngel);
    const hedefli = k.kapiHedefi === undefined ? [] : tumCikislar.filter((b) => model.veri.cikis?.find((c) => c.ad === b.cikis)?.hedef === k.kapiHedefi);
    const cikislar = hedefli.length ? hedefli : tumCikislar;
    // Tek kaydın yolu (`objects[0].at`) kalıptan önce gelir: kimliksiz nesnelere de görselde yer verilebilir.
    const yer = model.veri.yerler?.find((y) => y.yol === k.yol) ?? (k.kalip ? model.veri.yerler?.find((y) => y.yol === k.kalip) : undefined);
    // Çok altıgenli nesnenin (çadır, köprü) tek kaydı poligonun ortasına en yakın altıgende durur.
    const np = k.nesne ? model.veri.nesneler?.find((n) => n.id === k.nesne)?.poligon : undefined;
    const orta: Nokta | undefined = np && [np.reduce((s, p) => s + p[0], 0) / np.length, np.reduce((s, p) => s + p[1], 0) / np.length];
    const ortaya = (o: Offset): number => { const [x, y] = model.hexEkran(o); return Math.hypot(x - orta![0], y - orta![1]); };
    const nesneYeri = orta && [...model.nesneHexleri(k.nesne as string)].sort((a, b) => ortaya(a) - ortaya(b))[0];
    if (yer) {
      if (yer.poligon) for (const b of model.hepsi()) { if (uygun(b) && model.poligonTutar(b, yer.poligon)) ekle(b.hex); }
      for (const p of yer.noktalar ?? []) { const o = model.ekrandanHex(p); if (o) ekle(o); else t.notlar.push(`görseldeki nokta [${p.join(', ')}] oyun alanı dışında`); }
      t.notlar.push(sonuc.length ? `görseldeki yer: ${yer.yol}` : `görseldeki yer altıgen tutmuyor: ${yer.yol}`);
    } else if (nesneYeri) {
      ekle(nesneYeri);
      t.notlar.push(`görseldeki nesne yeri: ${k.nesne}`);
    } else if (tanim.tur === 'nokta' && hedefli.length) {
      for (const b of hedefli) ekle(b.hex);
      t.notlar.push(`görseldeki çıkış: ${[...new Set(hedefli.map((b) => b.cikis))].join(', ')}`);
    } else if (tanim.tur === 'kapi' && cikislar.length) {
      const hedefler = new Set(kaynaklar.map((o) => { const m = merkez(o); return [...cikislar].sort((a, b) => distance(m, a.hex) - distance(m, b.hex))[0]!.cikis as string; }));
      for (const b of cikislar) if (hedefler.has(b.cikis as string)) ekle(b.hex);
      t.notlar.push(`görseldeki çıkış: ${[...hedefler].join(', ')}`);
    } else if (tanim.tur === 'nokta') {
      for (const [i, o] of kaynaklar.entries()) {
        const m = merkez(o);
        const b = model.bilgi(m);
        if (!tanim.yurunur && b && alanda(b) && (b.engel || b.yariEngel)) t.notlar.push(`[${yaz(o).join(', ')}] görselde "${b.engel ?? b.yariEngel}" üstünde`);
        const n = sonuc.length;
        kaydir(o);
        const ek = dizge || tek ? undefined : (deger as unknown[][])[i]?.[2];
        if (sonuc[n] && ek !== undefined) ekler.set(anahtar(sonuc[n]), ek);
      }
    } else {
      const kalan: Offset[] = [];
      for (const o of kaynaklar) {
        const m = merkez(o);
        const ic = (kapsam.get(anahtar(o)) ?? []).filter(uygun).map((b) => b.hex).sort((a, b) => distance(m, a) - distance(m, b));
        if (!ic.length) { kaydir(o); continue; }
        ekle(ic[0] as Offset);
        kalan.push(...ic.slice(1));
      }
      kalan.forEach(ekle);
    }
    if (tanim.tur === 'alan' && hedefli.length && sonuc.length) {
      const uzak = Math.min(...sonuc.flatMap((o) => hedefli.map((b) => distance(o, b.hex))));
      if (uzak > katalog.girisUzakligi) {
        const n = sonuc.length, cikisUzak = (o: Offset): number => Math.min(...hedefli.map((b) => distance(o, b.hex)));
        const yeni = model.hepsi().filter((b) => yurunur(b) && !b.cikis).map((b) => b.hex).sort((a, b) => cikisUzak(a) - cikisUzak(b)).slice(0, n);
        sonuc.splice(0, n, ...yeni);
        t.notlar.push(`giriş görseldeki çıkıştan ${uzak} altıgen uzağa düşüyordu: çıkışın önüne alındı`);
      }
    }
    t.v2Hex = sonuc.length;
    if (tanim.tur === 'kutu') {
      const c = sonuc.map((o) => o.col + taban), r = sonuc.map((o) => o.row + taban);
      t.v2 = sonuc.length ? [Math.min(...c), Math.min(...r), Math.max(...c), Math.max(...r)] : null;
    } else if (tek) t.v2 = sonuc[0] ? yaz(sonuc[0]) : null;
    else t.v2 = sonuc.map((o) => (dizge ? yaz(o).join(',') : ekler.has(anahtar(o)) ? [...yaz(o), ekler.get(anahtar(o))] : yaz(o)));
    return t;
  };

  const ornekle = <T,>(tablo: readonly ArrayLike<T>[]): T[][] => Array.from({ length: satir }, (_, row) => Array.from({ length: sutun }, (_, col) => {
    const o = kaynak({ col, row });
    return (tablo[o.row] as ArrayLike<T>)[o.col] as T;
  }));

  return { merkez, kaynak, tasi, ornekle };
}

/** Harita dosyası dışındaki koordinatlar (yerleşim, Serüven, sefer, hapishane, su efekti) — hepsi 1 tabanlı. */
export interface HariciVeri {
  yerlesim: unknown; seruven: unknown; seferler: unknown; hapishane: unknown; efekt: unknown;
  /** Sim senaryosu → harita kimliği (Serüven ve sefer düğümleri senaryoyla bağlı). */
  senaryoHarita: ReadonlyMap<string, string>;
}
type Nesne = Record<string, unknown>;
const dizi = (v: unknown): Nesne[] => (Array.isArray(v) ? v as Nesne[] : []);

/** Verilen haritaya ait dış koordinatlar (`dosya` ile). */
export function hariciKoordinatlar(id: string, v: HariciVeri): { dosya: string; kayit: KoordinatKaydi }[] {
  const out: { dosya: string; kayit: KoordinatKaydi }[] = [];
  const ekle = (dosya: string, yol: string, deger: unknown, tur: KoordinatTuru, yurunurMu = true, kapiHedefi?: string | null, kalip?: string): void => {
    if (Array.isArray(deger) && deger.length) out.push({ dosya, kayit: { yol, deger, tanim: { yol, tur, ...(yurunurMu ? { yurunur: true } : {}) }, ...(kapiHedefi === undefined ? {} : { kapiHedefi }), ...(kalip ? { kalip } : {}) } });
  };
  const kapiGiris = (dosya: string, taban: string, n: Nesne): void => {
    dizi(n.kapilar).forEach((k, i) => ekle(dosya, `${taban}.kapilar[${i}].hexes`, k.hexes, 'kapi', true, typeof k.to === 'string' ? k.to : k.to === null ? null : undefined));
    for (const [h, x] of Object.entries((n.girisler ?? {}) as Nesne)) ekle(dosya, `${taban}.girisler.${h}`, x, 'alan', true, h === 'hub' ? null : h);
  };
  dizi((v.yerlesim as Nesne).yerlesimler).forEach((y, i) => dizi(y.haritalar).forEach((h, j) => {
    if (h.mapId === id) kapiGiris('data/yerlesim.json', `yerlesimler[${i}].haritalar[${j}]`, h);
  }));
  const hapis = new Set<string>();
  dizi((v.seruven as Nesne).pages).forEach((p, i) => dizi(p.nodes).forEach((n, j) => {
    if (v.senaryoHarita.get(String(n.scenario)) !== id) return;
    hapis.add(String(n.id));
    kapiGiris('data/seruven.json', `pages[${i}].nodes[${j}]`, n);
  }));
  dizi((v.seruven as Nesne).baglantilar).forEach((b, i) => {
    if (v.senaryoHarita.get(String(b.scenario)) !== id) return;
    for (const [u, x] of Object.entries((b.uclar ?? {}) as Nesne)) ekle('data/seruven.json', `baglantilar[${i}].uclar.${u}`, x, 'alan', true, undefined, `uclar.${u}`);
  });
  dizi((v.seferler as Nesne).seferler).forEach((s, i) => dizi(s.nodes).forEach((n, j) => {
    if (v.senaryoHarita.get(String(n.scenario)) !== id) return;
    const t = `seferler[${i}].nodes[${j}]`;
    ekle('data/seferler.json', `${t}.giris`, n.giris, 'alan', true, undefined, 'sefer.giris');
    ekle('data/seferler.json', `${t}.cikis`, n.cikis, 'kapi', true, undefined, 'sefer.cikis');
    for (const k of koordinatlariTopla({ goals: n.hedef }).kayitlar) ekle('data/seferler.json', `${t}.${k.yol.replace(/^goals/, 'hedef')}`, k.deger, 'alan', true, undefined, 'sefer.hedef');
  }));
  const h = v.hapishane as { hucreArkadasi?: { yer?: unknown }; mahkum?: { hucre?: unknown } };
  // İkisi de yalnız başlangıç düğümünde (hücre bloğu) yerleşir (`seruvenBattle.ts`).
  if (hapis.has('hucre-blogu')) {
    ekle('data/hapishane.json', 'hucreArkadasi.yer', h.hucreArkadasi?.yer, 'nokta');
    ekle('data/hapishane.json', 'mahkum.hucre', h.mahkum?.hucre, 'nokta');
  }
  const su = ((v.efekt as Nesne).su ?? {}) as { ekle?: Nesne; haric?: Nesne };
  ekle('data/efekt-baglama.json', `su.ekle.${id}`, su.ekle?.[id], 'alan', false);
  ekle('data/efekt-baglama.json', `su.haric.${id}`, su.haric?.[id], 'alan', false);
  return out;
}
