/**
 * ARENA-SEYIRCI (yalnız görünüm; kural ve kayıt sürümü değişmez): tribün seyircilerinin saf yerleşim planı. React, DOM ve
 * `Math.random` yok; aynı tribün + aynı tohum her zaman aynı seyirciyi verir. Koordinatlar KAYNAK GÖRSELİN pikselleri
 * (ızgaradan bağımsız); oyundaki görsele `kirpmaEslemesi` ile (ortadan kırpma, cover) eşlenir. Çizim `SeyirciLayer.tsx`.
 * ARENA-SEYIRCI-SIRA: rastgele nokta serpme yerine SIRA TABANLI: seyirciler yalnız tribün sıralarının (kavisli çizgi,
 * `alan.siralar`) üstünde, yay uzunluğu boyunca eşit aralıkla; ayak noktası = çizgi üstündeki nokta (sprite alt orta çıpa).
 */

export type Bakis = 'on' | 'arka' | 'sol' | 'sag';
export type SpriteYon = 'on' | 'arka';
export type Nokta = [number, number];

export interface TribunPoligon {
  id: string;
  /**
   * Seyircinin baktığı yön: on (uzak tribün), arka (yakın tribün), sol/sag (yan tribün: ayna ve kayma `ayar.bakislar`).
   * ARENA-SEYIRCI-DUZELT: ön/arka KARESİ poligondan değil, seyircinin arena merkezine göre konumundan (`yonSec`).
   */
  bakis: Bakis;
  /** Tribünün sınırı (sıra üretimi `scripts/seyirci-siralar.mjs` ve önizleme; yerleşim sıralardan). */
  noktalar: Nokta[];
}

/**
 * ARENA-SEYIRCI-SIRA: bir seyirci sırası: basamağın yatay kenarını izleyen kavisli çizgi (kontrol noktaları; çizimde ve yerleşimde
 * Catmull-Rom ile yumuşatılır). `tribun` poligon kimliği (bakış/ayna/kayma oradan), `derinlik` 0 iç (arena) kenar → 1 dış kenar.
 * Başlangıç `node scripts/seyirci-siralar.mjs` ile poligonun iki kenarından üretilir, sonra elle düzenlenebilir.
 */
export interface TribunSira {
  id: string;
  tribun: string;
  derinlik: number;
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
  /** ARENA-SEYIRCI-DUZELT: arena merkezi (kaynak px); yön buna göre. Yoksa görselin ortası. */
  merkez?: Nokta;
  /** ARENA-SEYIRCI-SIRA: seyirci sıraları (yoksa seyirci yok). */
  siralar?: TribunSira[];
  /** Sıra üreticisinin parametreleri (yalnız `scripts/seyirci-siralar.mjs` okur). */
  siraUretimi?: unknown;
}

export interface BakisAyar { ayna?: boolean; /** Sprite genişliğinin oranı (+ sağa). */ kaydir?: number }

export interface SeyirciAyar {
  enCokAnimasyonlu: number;
  enCokSeyirci: number;
  /** [görselin üst kenarında, alt kenarında] seyirci boyu (kaynak px); sıranın ortalama y'sinden (yakın sıra büyük). */
  boyPx: [number, number];
  kareMs: number;
  tohum: string;
  bakislar: Record<Bakis, BakisAyar>;
  /**
   * ARENA-SEYIRCI-DUZELT: |merkez.y − ayak.y| bu eşiğin (kaynak px) üstündeyse merkez yukarıda → arka kare (sırtı kameraya),
   * aşağıda → ön kare; altındaysa (yan tribün) hep `yanYon` (yan yana duranlar tutarlı).
   */
  yonEsikPx: number;
  yanYon: SpriteYon;
  /**
   * ARENA-SEYIRCI-SIRA: sıra boyunca iki seyirci ayağı arası (kaynak px) en büyük boyda (`boyPx[1]`); sıranın boyuyla orantılı
   * küçülür (aralık ≈ sprite genişliğinin sabit bir oranı). Yoğunluk buradan.
   */
  aralikPx: number;
  /** Çizgi BOYUNCA (dik değil) en çok ± kayma (kaynak px); ayak hep çizgi üstünde. */
  kaymaPx: number;
  /** Catmull-Rom yumuşatmasında iki kontrol noktası arası örnek sayısı. */
  egriAdim: number;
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
  /** Çizim noktası (kaynak px): sprite alt ortası `x + kaydirPx` = sıra çizgisindeki ayak noktası. */
  x: number;
  y: number;
  /** Boy (kaynak px). */
  boy: number;
  poligon: string;
  /** ARENA-SEYIRCI-SIRA: üstünde durduğu sıra. */
  sira: string;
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
  /** Yatay kayma (kaynak px; yan bakışta). Çizilen ayak `x + kaydirPx` çizgide kalır. */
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

const karistir = <T,>(xs: T[], r: () => number): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
};

/**
 * ARENA-SEYIRCI-DUZELT: sprite yönü arena merkezine göre. Merkez ayağın yukarısındaysa (fark eşik üstü) arka kare (seyirci
 * kameraya yakın, arenaya sırtı dönük), aşağısındaysa ön kare; eşik altında (yan tribün) `yanYon`. Atlas yoksa öbür yön.
 */
export function yonSec(ayakY: number, merkezY: number, ayar: SeyirciAyar, mevcut: ReadonlySet<SpriteYon>): SpriteYon {
  const dy = ayakY - merkezY;
  const yon: SpriteYon = dy > ayar.yonEsikPx ? 'arka' : dy < -ayar.yonEsikPx ? 'on' : ayar.yanYon;
  if (mevcut.has(yon)) return yon;
  return mevcut.has('on') ? 'on' : 'arka';
}

export const merkezOf = (alan: SeyirciAlani): Nokta => alan.merkez ?? [alan.boyut[0] / 2, alan.boyut[1] / 2];

/**
 * ARENA-SEYIRCI-SIRA: kontrol noktalarından yumuşak eğri (düzgün Catmull-Rom; uçlar tekrarlanır, eğri kontrol noktalarından
 * geçer). Önizleme ve yerleşim aynı örneklemeyi kullanır: ayak noktası çizilen eğrinin üstünde.
 */
export function egri(ps: Nokta[], adim: number): Nokta[] {
  if (ps.length < 3 || adim < 2) return ps.map((p) => [p[0], p[1]]);
  const out: Nokta[] = [];
  const P = (i: number) => ps[Math.max(0, Math.min(ps.length - 1, i))]!;
  for (let i = 0; i < ps.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < adim; k++) {
      const t = k / adim, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const son = ps[ps.length - 1]!;
  out.push([son[0], son[1]]);
  return out;
}

/** Polyline üstünde yay uzunluğu tablosu. */
export function yayBoylari(ps: Nokta[]): number[] {
  const uz = [0];
  for (let i = 1; i < ps.length; i++) uz.push(uz[i - 1]! + Math.hypot(ps[i]![0] - ps[i - 1]![0], ps[i]![1] - ps[i - 1]![1]));
  return uz;
}

/** Polyline üstünde yay uzunluğu d'deki nokta (0 ≤ d ≤ toplam). */
export function yayNoktasi(ps: Nokta[], uz: number[], d: number): Nokta {
  let lo = 1, hi = ps.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (uz[m]! < d) lo = m + 1; else hi = m; }
  const i = lo, a = ps[i - 1]!, b = ps[i]!;
  const f = Math.max(0, Math.min(1, (d - uz[i - 1]!) / ((uz[i]! - uz[i - 1]!) || 1)));
  return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])];
}

/** Noktanın polyline'a en kısa uzaklığı (px). */
export function cizgiUzakligi([x, y]: Nokta, ps: Nokta[]): number {
  let en = Infinity;
  for (let i = 1; i < ps.length; i++) {
    const [ax, ay] = ps[i - 1]!, [bx, by] = ps[i]!;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    en = Math.min(en, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return en;
}

/** Sıranın boyu: sıranın ortalama y'sinden perspektif (uzak sıra küçük, yakın büyük); sıradaki herkes aynı boyda. */
export function siraBoyu(s: TribunSira, ayar: SeyirciAyar, H: number): number {
  const y = s.noktalar.reduce((t, n) => t + n[1], 0) / Math.max(1, s.noktalar.length);
  return ayar.boyPx[0] + (ayar.boyPx[1] - ayar.boyPx[0]) * Math.min(1, Math.max(0, y / H));
}

/**
 * Yerleşim (ARENA-SEYIRCI-SIRA): her sırada yumuşatılmış eğri boyunca eşit aralık (`aralikPx` × boy / en büyük boy); sıra
 * ortalanır, her seyirci çizgi boyunca ±`kaymaPx` kayar. Ayak noktası eğrinin üstünde; yan kayma (`kaydirPx`) çizim noktasını
 * ters yöne alır, çizilen ayak yine eğride. Hariç alandaki ayak atlanır. Toplam `enCokSeyirci`'yi aşarsa tohumlu seçimle kırpılır.
 * Sıra: uzaktan yakına (y artan; yakındaki önde çizilir). Animasyonlu olanlar tohumlu seçimle en çok `enCokAnimasyonlu`.
 */
export function seyirciPlani(alan: SeyirciAlani, ayar: SeyirciAyar, atlaslar: Record<string, SeyirciAtlas>, anahtar = ''): Seyirci[] {
  const r = tohumlu(tohumSayi(`${ayar.tohum}:${anahtar}`));
  const [, H] = alan.boyut;
  const sayfalar = [...new Set(Object.values(atlaslar).map((a) => a.sayfa))].sort();
  const yonlerOf = (sayfa: string) => new Set(Object.values(atlaslar).filter((a) => a.sayfa === sayfa).map((a) => a.yon));
  const atlasOf = (sayfa: string, yon: SpriteYon) => Object.entries(atlaslar).find(([, a]) => a.sayfa === sayfa && a.yon === yon);
  const haric = alan.haric ?? [];
  const merkez = merkezOf(alan);
  const poligon = new Map(alan.poligonlar.map((p) => [p.id, p]));
  const out: Seyirci[] = [];
  if (!sayfalar.length) return out;
  for (const sira of alan.siralar ?? []) {
    if (sira.noktalar.length < 2) continue;
    const bakis: Bakis = poligon.get(sira.tribun)?.bakis ?? 'on';
    const b = ayar.bakislar[bakis] ?? {};
    const e = egri(sira.noktalar, ayar.egriAdim);
    const uz = yayBoylari(e);
    const L = uz[uz.length - 1]!;
    const boy = siraBoyu(sira, ayar, H);
    const aralik = Math.max(1, ayar.aralikPx * (boy / ayar.boyPx[1]));
    const n = Math.floor(L / aralik) + 1;
    const bas = (L - (n - 1) * aralik) / 2;
    for (let i = 0; i < n; i++) {
      // Her yuva aynı sayıda zar çeker (atlanan yuva sonrakileri kaydırmaz).
      const rs = [r(), r(), r(), r(), r(), r()];
      const d = Math.max(0, Math.min(L, bas + i * aralik + (rs[5]! * 2 - 1) * ayar.kaymaPx));
      const ayak = yayNoktasi(e, uz, d);
      if (haric.some((h) => poligondaMi(ayak, h.noktalar))) continue;
      const sayfa = sayfalar[Math.floor(rs[0]! * sayfalar.length)]!;
      const yon = yonSec(ayak[1], merkez[1], ayar, yonlerOf(sayfa));
      const [id, a] = atlasOf(sayfa, yon)!;
      const gen = boy * (a.kare[0] / a.kare[1]);
      const kaydirPx = (b.kaydir ?? 0) * gen;
      out.push({
        x: ayak[0] - kaydirPx, y: ayak[1], boy, poligon: sira.tribun, sira: sira.id, bakis, atlas: id, yon,
        satir: Math.floor(rs[2]! * a.satir), kare: Math.floor(rs[3]! * a.kolon), animasyonlu: false,
        gecikmeMs: Math.floor(rs[4]! * ayar.kareMs * a.kolon), ayna: !!b.ayna, kaydirPx,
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
 * ARENA-SEYIRCI-SIRA: denetim (önizleme sayacı ve testler). `cizgiDisi`: çizilen ayak noktası (x + kaydırma, y) kendi sırasının
 * yumuşatılmış eğrisinden `tolPx`'ten uzak seyirci (0 olmalı). Tribün başına sıra ve seyirci sayısı, ön/arka kare dağılımı.
 */
export function seyirciDenetimi(alan: SeyirciAlani, ayar: SeyirciAyar, plan: Seyirci[], tolPx = 0.75): {
  cizgiDisi: number;
  bolgeler: Record<string, { sira: number; seyirci: number; on: number; arka: number }>;
} {
  const egriler = new Map((alan.siralar ?? []).map((s) => [s.id, egri(s.noktalar, ayar.egriAdim)]));
  const d = { cizgiDisi: 0, bolgeler: {} as Record<string, { sira: number; seyirci: number; on: number; arka: number }> };
  const bolge = (id: string) => (d.bolgeler[id] ??= { sira: 0, seyirci: 0, on: 0, arka: 0 });
  for (const p of alan.poligonlar) bolge(p.id);
  for (const s of alan.siralar ?? []) bolge(s.tribun).sira++;
  for (const s of plan) {
    const e = egriler.get(s.sira);
    if (!e || cizgiUzakligi([s.x + s.kaydirPx, s.y], e) > tolPx) d.cizgiDisi++;
    const g = bolge(s.poligon);
    g.seyirci++;
    g[s.yon]++;
  }
  return d;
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
