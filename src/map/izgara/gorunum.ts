/**
 * Görev V2-HARITA-MEKANIK (Açık Deniz): su yüzeyi çizgisine bağlı görünüm katmanı. Mantık ızgarası (komşuluk, mesafe,
 * engel sınıflandırması) düz kalır; yalnız altıgenin çizildiği yer, dokunma noktasının altıgene çevrilmesi, jeton ölçeği ve
 * yüzey dalgası değişir. Saf.
 *
 * Yerleşim: üstte `yuzeySatir` yüzey sırası, altında su altı satırları. İlk su altı satırının ekseni `cizgi`nin (kullanıcının
 * görsele çizdiği su yüzeyi eğrisi) üstündedir, son satır görselin altındaki düz taban çizgisine oturur. Satır boyu çizgide
 * `ustOlcek`, tabanda 1, arada doğrusal; satırların yeri eğri ile taban arasında aynı oranla dağılır. Çizginin üstündeki yüzey
 * sıraları da eğriyi izler, çizgiden uzaklaştıkça aynı adımla büyür (suya alttan bakınca yakın yüzey).
 *
 * Kesintisizlik: ızgara düzlemi yarım satırlık dilimlere ve altıgen köşelerinin düştüğü sütun şeritlerine bölünür; parça
 * içinde dönüşüm doğrusaldır. Komşular aynı köşeleri paylaşır (yarık ya da üst üste binme yok), ters dönüşüm tamdır.
 *
 * Dalga (ışık kırılması) yalnız yüzey sıralarının çizimindedir: kaydırma konumun fonksiyonu olduğu için ortak kenarlar yine
 * birleşir. Dokunma dalgasız yerden çözülür. "Hareketi azalt"ta çağıran `hareketAz` verir: bozulma yok.
 */
import ayar from '../../../data/v2-izgara.json';
import type { Offset } from '../../rules/hex';
import { duzlemBoyutu, duzlemdenHex, hexKoseleri, hexMerkezi, type Nokta } from './geometri';
import type { IzgaraModeli, IzgaraVeri } from './model';

export interface DerinlikGorunumu {
  /** Su yüzeyi çizgisi: görsel pikselinde, soldan sağa artan x; görselin enini kaplar. */
  cizgi: readonly Nokta[];
  /** Çizgideki satırın dikey ölçeği (taban 1). */
  ustOlcek: number;
  /** Çizgide ve yüzeyde jeton ölçeği (taban 1; en az `data/v2-izgara.json` `jetonEnAz`). */
  jetonUst: number;
}

/** Jetonun dalga bozulması: eğim (derece) ve ölçek çarpanları. */
export interface JetonDalgasi { egimDerece: number; olcekX: number; olcekY: number }

export interface GorunumModeli {
  hexEkran(o: Offset): Nokta;
  hexKoseEkran(o: Offset): Nokta[];
  /** Dokunma noktasının altıgeni; ızgara ya da oyun alanı dışıysa null. */
  ekrandanHex(p: Nokta): Offset | null;
  /** Satırın dikey ölçeği (0 tabanlı ızgara satırı; çizgide `ustOlcek`, tabanda 1). */
  satirOlcegi(satir: number): number;
  jetonOlcegi(satir: number): number;
  /** Altıgenin çizilecek çevresi: yüzey sırasında dalgalı, su altında 6 köşe. `t` saniye. */
  hexCevre(o: Offset, t?: number, hareketAz?: boolean): Nokta[];
  jetonDalgasi(o: Offset, t?: number, hareketAz?: boolean): JetonDalgasi;
}

const YARIM = Math.sqrt(3) / 2;
const D = ayar.dalga;

/** Satır su yüzeyinde mi (0 tabanlı). */
export const yuzeyde = (v: IzgaraVeri, satir: number): boolean => satir < (v.izgara.yuzeySatir ?? 0);
/** Satırın derinliği (ft): yüzey 0, ilk su altı satırı bir satır boyu. */
export const derinlikFt = (v: IzgaraVeri, satir: number): number => Math.max(0, satir - (v.izgara.yuzeySatir ?? 0) + 1) * ayar.inceHexFt;

const ara = (noktalar: readonly Nokta[], x: number): number => {
  let i = 1;
  while (i < noktalar.length - 1 && x > (noktalar[i] as Nokta)[0]) i++;
  const [x0, y0] = noktalar[i - 1] as Nokta, [x1, y1] = noktalar[i] as Nokta;
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};

export function gorunumModeli(model: IzgaraModeli, gorunum: DerinlikGorunumu | undefined = model.veri.izgara.gorunum): GorunumModeli {
  if (!gorunum) throw new Error(`${model.veri.id}: izgara.gorunum yok`);
  const { sutun, satir, kose } = model.veri.izgara;
  const S = model.veri.izgara.yuzeySatir ?? 0;
  const { g: en } = duzlemBoyutu(sutun, satir);
  const sol = kose[3][0], px = (kose[2][0] - sol) / en, taban = kose[2][1];
  const son = Math.max(1, satir - S - 1);
  const satirOlcegi = (r: number): number => gorunum.ustOlcek + (1 - gorunum.ustOlcek) * (Math.abs(r - S) / son);

  // Dilim j'nin ölçeği, ortasına düşen satırınki; birikimli boy çizgide (ilk su altı satırının ekseni) 0, tabanda 1.
  const dilim = 2 * satir + 1;
  const birikim: number[] = [0];
  for (let j = 0; j < dilim; j++) birikim.push((birikim[j] as number) + satirOlcegi((j - 0.5) / 2));
  const sifir = ((birikim[2 * S + 1] as number) + (birikim[2 * S + 2] as number)) / 2;
  const boy = (birikim[dilim] as number) - sifir;
  const sinir = birikim.map((b) => (b - sifir) / boy);
  // Eğri, altıgen köşelerinin sütunlarında (1,5k ve 1,5k + 0,5) okunur, arası doğrusal: çizilen kenarlar düz.
  const egri = (x: number): number => {
    const k = Math.min(sutun, Math.max(0, Math.floor(x / 1.5 + 1e-9))), b = 1.5 * k;
    const [x0, x1] = x <= b + 0.5 ? [b, b + 0.5] : [b + 0.5, b + 1.5];
    const y0 = ara(gorunum.cizgi, sol + x0 * px), y1 = ara(gorunum.cizgi, sol + x1 * px);
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  };
  const ekrana = ([x, y]: Nokta): Nokta => {
    const u = y / YARIM, j = Math.min(dilim - 1, Math.max(0, Math.floor(u + 1e-9)));
    const a = sinir[j] as number, f = a + (u - j) * ((sinir[j + 1] as number) - a), c = egri(x);
    return [sol + x * px, c + (taban - c) * f];
  };
  const duzleme = ([X, Y]: Nokta): Nokta => {
    const x = (X - sol) / px, c = egri(x), f = (Y - c) / (taban - c);
    let j = 0;
    while (j < dilim - 1 && f >= (sinir[j + 1] as number)) j++;
    const a = sinir[j] as number;
    return [x, YARIM * (j + (f - a) / ((sinir[j + 1] as number) - a))];
  };

  /** Dalga kaydırması (piksel): genlik o satırın boyuyla orantılı, çizgiye doğru söner, su altında 0. */
  const dalga = (p: Nokta, t: number): Nokta => {
    const [X, Y] = ekrana(p), u = p[1] / YARIM, sinirU = 2 * S;
    if (u >= sinirU) return [X, Y];
    const c = egri(p[0]), satirPx = ((taban - c) * 2 * satirOlcegi((u - 1) / 2)) / boy;
    const A = D.genlikOran * satirPx * Math.min(1, (sinirU - u) / 2);
    return [X, Y + A * Math.sin(2 * Math.PI * (X / D.boyPx + u * D.satirFaz - t / D.sureSn))];
  };

  return {
    hexEkran: (o) => ekrana(hexMerkezi(o)),
    hexKoseEkran: (o) => hexKoseleri(o).map(ekrana),
    ekrandanHex: (p) => {
      const q = duzleme(p);
      if (q[0] < 0 || q[0] > en || q[1] < 0 || q[1] > YARIM * dilim) return null;
      const o = duzlemdenHex(q);
      return model.bilgi(o)?.icerde ? o : null;
    },
    satirOlcegi,
    jetonOlcegi: (r) => Math.max(ayar.jetonEnAz, gorunum.jetonUst + (1 - gorunum.jetonUst) * (Math.max(0, r - S) / son)),
    hexCevre: (o, t = 0, hareketAz = false) => {
      const k = hexKoseleri(o);
      if (hareketAz || !yuzeyde(model.veri, o.row)) return k.map(ekrana);
      return k.flatMap((p, i) => {
        const q = k[(i + 1) % 6] as Nokta;
        return Array.from({ length: D.kenarParca }, (_, n): Nokta => dalga([p[0] + ((q[0] - p[0]) * n) / D.kenarParca, p[1] + ((q[1] - p[1]) * n) / D.kenarParca], t));
      });
    },
    jetonDalgasi: (o, t = 0, hareketAz = false) => {
      if (hareketAz || !yuzeyde(model.veri, o.row)) return { egimDerece: 0, olcekX: 1, olcekY: 1 };
      const [X] = ekrana(hexMerkezi(o)), a = 2 * Math.PI * (X / D.boyPx + 2 * o.row * D.satirFaz - t / D.sureSn);
      return { egimDerece: D.jetonEgim * Math.cos(a), olcekX: 1 + D.jetonOlcek * Math.sin(a), olcekY: 1 - D.jetonOlcek * Math.sin(a) };
    },
  };
}
