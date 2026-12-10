/**
 * ARENA-SEYIRCI (yalnız görünüm; kural ve kayıt sürümü değişmez): tribün seyircilerinin saf yerleşim planı. React, DOM ve
 * `Math.random` yok; aynı tribün + aynı tohum her zaman aynı seyirciyi verir. Koordinatlar KAYNAK GÖRSELİN pikselleri
 * (ızgaradan bağımsız); oyundaki görsele `kirpmaEslemesi` ile (ortadan kırpma, cover) eşlenir. Çizim `SeyirciLayer.tsx`.
 */

export type Bakis = 'on' | 'arka' | 'sol' | 'sag';
export type SpriteYon = 'on' | 'arka';
export type Nokta = [number, number];

export interface TribunPoligon {
  id: string;
  /** Seyircinin baktığı yön: on (uzak tribün, yüzü dönük), arka (yakın tribün, sırtı dönük), sol/sag (yan tribün). */
  bakis: Bakis;
  /** 10 000 kaynak px² başına seyirci. */
  yogunluk: number;
  noktalar: Nokta[];
}

/** Haritanın `seyirci` alanı (harita JSON'una gömülebilir; `data/seyirci.json` `tribunler` aynı biçimde). */
export interface SeyirciAlani {
  /** Poligonların çizildiği kaynak görsel (yalnız belge/önizleme). */
  gorsel?: string;
  /** Kaynak görselin boyutu [genişlik, yükseklik] px. */
  boyut: [number, number];
  /** false: taslak (önizleme onay bekliyor). */
  kesin?: boolean;
  onizleme?: string;
  poligonlar: TribunPoligon[];
  /** Seyirci konmayan alanlar (tünel ağzı gibi). */
  haric?: Array<{ id: string; noktalar: Nokta[] }>;
}

export interface BakisAyar { yonler: SpriteYon[]; ayna?: boolean; /** Sprite genişliğinin oranı (+ sağa). */ kaydir?: number }

export interface SeyirciAyar {
  enCokAnimasyonlu: number;
  enCokSeyirci: number;
  /** [görselin üst kenarında, alt kenarında] seyirci boyu (kaynak px; uzak küçük, yakın büyük). */
  boyPx: [number, number];
  kareMs: number;
  tohum: string;
  bakislar: Record<Bakis, BakisAyar>;
}

/** Kesilmiş atlas (data/sprite-esleme.json `seyirci.atlaslar`). */
export interface SeyirciAtlas {
  dosya: string;
  sayfa: string;
  yon: SpriteYon;
  kolon: number;
  satir: number;
  kare: [number, number];
  cinsiyet: string;
  turler: string[];
}

export interface Seyirci {
  /** Ayak noktası (kaynak px; sprite alt ortası). */
  x: number;
  y: number;
  /** Boy (kaynak px). */
  boy: number;
  poligon: string;
  bakis: Bakis;
  atlas: string;
  yon: SpriteYon;
  satir: number;
  /** Sabit kare (animasyonsuzken ya da animasyon kapalıyken). */
  kare: number;
  /** Döngüde oynayabilir mi (en çok `enCokAnimasyonlu`). */
  animasyonlu: boolean;
  /** Döngü başlangıç kayması (ms, 0 ≤ g < döngü); seyirciler senkron oynamaz. */
  gecikmeMs: number;
  ayna: boolean;
  /** Yatay kayma (kaynak px; yan bakışta yarım adım). */
  kaydirPx: number;
}

/** Dizeden 32 bit tohum (FNV-1a). */
export function tohumSayi(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** Tohumlu üreteç (mulberry32): [0, 1). Yalnız görünüm; savaş Rng'sinden bağımsız. */
export function tohumlu(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nokta poligonun içinde mi (çift-tek kuralı). */
export function poligondaMi([x, y]: Nokta, ps: Nokta[]): boolean {
  let ic = false;
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const [xi, yi] = ps[i]!, [xj, yj] = ps[j]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

export function poligonAlani(ps: Nokta[]): number {
  let s = 0;
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) s += ps[j]![0] * ps[i]![1] - ps[i]![0] * ps[j]![1];
  return Math.abs(s) / 2;
}

const karistir = <T,>(xs: T[], r: () => number): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
};

/** Bakışa göre sprite yönü: bakış ayarındaki yönlerden atlası olan biri; hiçbiri yoksa ön (arka sayfa gelmeden önce). */
export function yonSec(bakis: Bakis, ayar: SeyirciAyar, mevcut: ReadonlySet<SpriteYon>, r: () => number): SpriteYon {
  const yonler = (ayar.bakislar[bakis]?.yonler ?? ['on']).filter((y) => mevcut.has(y));
  if (!yonler.length) return mevcut.has('on') ? 'on' : 'arka';
  return yonler[Math.floor(r() * yonler.length)]!;
}

/**
 * Yerleşim: poligon başına sarsılmış ızgara (hücre kenarı √(10 000 / yoğunluk)); hücre başına bir aday, poligonda ve hariç
 * alanların dışındaysa seyirci. Toplam `enCokSeyirci`'yi aşarsa tohumlu seçimle kırpılır. Sıra: uzaktan yakına (y artan;
 * yakındaki önde çizilir). Animasyonlu olanlar tohumlu seçimle en çok `enCokAnimasyonlu`.
 */
export function seyirciPlani(alan: SeyirciAlani, ayar: SeyirciAyar, atlaslar: Record<string, SeyirciAtlas>, anahtar = ''): Seyirci[] {
  const r = tohumlu(tohumSayi(`${ayar.tohum}:${anahtar}`));
  const [, H] = alan.boyut;
  const sayfalar = [...new Set(Object.values(atlaslar).map((a) => a.sayfa))].sort();
  const yonlerOf = (sayfa: string) => new Set(Object.values(atlaslar).filter((a) => a.sayfa === sayfa).map((a) => a.yon));
  const atlasOf = (sayfa: string, yon: SpriteYon) => Object.entries(atlaslar).find(([, a]) => a.sayfa === sayfa && a.yon === yon);
  const haric = alan.haric ?? [];
  const out: Seyirci[] = [];
  if (!sayfalar.length) return out;
  for (const p of alan.poligonlar) {
    if (!(p.yogunluk > 0) || p.noktalar.length < 3) continue;
    const hucre = Math.sqrt(10000 / p.yogunluk);
    const xs = p.noktalar.map((n) => n[0]), ys = p.noktalar.map((n) => n[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const b = ayar.bakislar[p.bakis] ?? { yonler: ['on'] };
    for (let y = y0; y < y1; y += hucre) for (let x = x0; x < x1; x += hucre) {
      const n: Nokta = [x + r() * hucre, y + r() * hucre];
      // Her hücre aynı sayıda zar çeker (kabul/ret sonraki hücreyi kaydırmaz).
      const rs = [r(), r(), r(), r(), r(), r()];
      if (!poligondaMi(n, p.noktalar) || haric.some((h) => poligondaMi(n, h.noktalar))) continue;
      const sayfa = sayfalar[Math.floor(rs[0]! * sayfalar.length)]!;
      const yon = yonSec(p.bakis, ayar, yonlerOf(sayfa), () => rs[1]!);
      const [id, a] = atlasOf(sayfa, yon)!;
      const boy = ayar.boyPx[0] + (ayar.boyPx[1] - ayar.boyPx[0]) * Math.min(1, Math.max(0, n[1] / H));
      const gen = boy * (a.kare[0] / a.kare[1]);
      out.push({
        x: n[0], y: n[1], boy, poligon: p.id, bakis: p.bakis, atlas: id, yon,
        satir: Math.floor(rs[2]! * a.satir), kare: Math.floor(rs[3]! * a.kolon), animasyonlu: false,
        gecikmeMs: Math.floor(rs[4]! * ayar.kareMs * a.kolon), ayna: !!b.ayna, kaydirPx: (b.kaydir ?? 0) * gen,
      });
    }
  }
  let secili = out;
  if (secili.length > ayar.enCokSeyirci) {
    const tut = new Set(karistir(secili.map((_, i) => i), r).slice(0, ayar.enCokSeyirci));
    secili = secili.filter((_, i) => tut.has(i));
  }
  const anim = new Set(karistir(secili.map((_, i) => i), r).slice(0, Math.max(0, ayar.enCokAnimasyonlu)));
  return secili.map((s, i) => ({ ...s, animasyonlu: anim.has(i) })).sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * Ortadan kırpma (cover): kaynak görsel [W, H] hedef orana (genişlik / yükseklik) kırpılınca kaynak pikselin hedefteki oranı
 * (0–1). Harita görseli `npm run harita-gorsel` ile kaynaktan ortadan kırpılır; katman haritanın dünya oranına göre eşler.
 */
export function kirpmaEslemesi([W, H]: [number, number], hedefOran: number): (x: number, y: number) => Nokta {
  const kaynakOran = W / H;
  // Kırpılan pencerenin kaynaktaki boyu.
  const kw = kaynakOran > hedefOran ? H * hedefOran : W;
  const kh = kaynakOran > hedefOran ? H : W / hedefOran;
  const ox = (W - kw) / 2, oy = (H - kh) / 2;
  return (x, y) => [(x - ox) / kw, (y - oy) / kh];
}

/** Animasyonun açık olup olmadığı: "Efekt animasyonu" açık, hareketi azalt kapalı, sekme görünür. */
export const seyirciAnimasyonu = (o: { spriteAnim: boolean; reduceMotion: boolean; tabHidden?: boolean }): boolean =>
  o.spriteAnim && !o.reduceMotion && !o.tabHidden;
