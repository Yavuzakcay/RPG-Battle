/**
 * Görev ODA-8e (ODA-TASARIM §11.6): işaret (ping) ve çizim katmanı, saf çekirdek. Masa katmanı: savaşa, olaylara,
 * replay'e ve savaş kaydına girmez; savaş motoru bu modülü içe aktarmaz. React, DOM, i18n yok; saat çağırana ait.
 *
 * - **İşaret:** dünya koordinatında (savaş SVG'si) bir nokta + renk; herkese gider, kaydedilmez, ekranda
 *   {@link ISARET_OMUR_MS} yaşar.
 * - **Çizgi:** bitmiş tek çizgi tek mesaj (nokta nokta değil). Noktalar 1 birime nicemlenir, en çok
 *   {@link CIZGI_NOKTA_AZAMI} nokta. Renk 8'lik paletin sırası, kalınlık 3 kademe. Ömür `tur` (sıra değişince silinir)
 *   ya da `savas` (savaş bitince). Host en çok {@link CIZGI_HOST_AZAMI} çizgi tutar (en eskisi düşer).
 */

/** Paletteki renk sayısı ve kalınlık kademeleri (renklerin kendisi arayüzde). */
export const CIZIM_RENK_SAYISI = 8, CIZIM_KALINLIK_SAYISI = 3;
/** Bir çizginin en çok noktası, host'un tuttuğu en çok çizgi, koordinat sınırı (dünya birimi). */
export const CIZGI_NOKTA_AZAMI = 200, CIZGI_HOST_AZAMI = 300, CIZIM_KOORD_AZAMI = 100_000;
/** Hız kovaları (§11.0): üye başına saniyede işaret, dakikada çizgi. */
export const ISARET_SANIYEDE = 2, CIZGI_DAKIKADA = 20;
/** İşaretin ekranda kalma süresi. */
export const ISARET_OMUR_MS = 3000;
/** Çizgi kimliği ve silme hedefi uzunluğu. */
export const CIZGI_ID_AZAMI = 40;

export type CizimOmru = 'tur' | 'savas';
export const CIZIM_OMURLERI: readonly CizimOmru[] = ['tur', 'savas'];

/** Üyenin gönderdiği çizgi (kimliği ve sahibini host verir). `noktalar`: düz dizi `[x0, y0, x1, y1, …]`. */
export interface CizgiGirdisi {
  noktalar: number[];
  renk: number;
  kalinlik: number;
  omur: CizimOmru;
}

/** Odadaki çizgi: host'un verdiği kimlik, çizen üye ve çizildiği harita. */
export interface Cizgi extends CizgiGirdisi {
  id: string;
  kimden: string;
  haritaAnahtari: string;
}

/** Ekranda kısa süre görünen işaret. */
export interface Isaret {
  kimden: string;
  ad: string;
  x: number;
  y: number;
  renk: number;
}

/** Silme hedefi: çizgi kimliği, çizenin bütün çizgileri ya da (yalnız Game Master) hepsi. */
export type CizimSilHedefi = 'benimkiler' | 'hepsi' | (string & {});

const int = (v: unknown): v is number => Number.isInteger(v);
const str = (v: unknown): v is string => typeof v === 'string';
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const koord = (v: unknown): v is number => int(v) && Math.abs(v) <= CIZIM_KOORD_AZAMI;
const aralik = (v: unknown, n: number): v is number => int(v) && v >= 0 && v < n;
const kimlik = (v: unknown): v is string => str(v) && v.length > 0 && v.length <= CIZGI_ID_AZAMI;

/**
 * Ham noktaları gönderilecek biçime getirir: 1 birime yuvarlar, art arda yinelenenleri atar, sınır dışını kırpar;
 * {@link CIZGI_NOKTA_AZAMI}'yi aşarsa ilk ve son nokta kalacak biçimde eşit aralıkla seyreltir.
 */
export function nicemle(ham: ReadonlyArray<{ x: number; y: number }>): number[] {
  const n: Array<[number, number]> = [];
  const kirp = (v: number) => Math.max(-CIZIM_KOORD_AZAMI, Math.min(CIZIM_KOORD_AZAMI, Math.round(v)));
  for (const p of ham) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    const q: [number, number] = [kirp(p.x), kirp(p.y)];
    const son = n[n.length - 1];
    if (!son || son[0] !== q[0] || son[1] !== q[1]) n.push(q);
  }
  let secili = n;
  if (n.length > CIZGI_NOKTA_AZAMI) {
    secili = [];
    for (let i = 0; i < CIZGI_NOKTA_AZAMI; i++) secili.push(n[Math.round((i * (n.length - 1)) / (CIZGI_NOKTA_AZAMI - 1))]!);
  }
  return secili.flat();
}

/** Ağdan gelen çizgi girdisi geçerli mi (en az bir nokta; tek nokta = nokta). */
export function cizgiGirdisiMi(v: unknown): v is CizgiGirdisi {
  if (!obj(v)) return false;
  const p = v.noktalar;
  return Array.isArray(p) && p.length >= 2 && p.length % 2 === 0 && p.length <= CIZGI_NOKTA_AZAMI * 2 && p.every(koord)
    && aralik(v.renk, CIZIM_RENK_SAYISI) && aralik(v.kalinlik, CIZIM_KALINLIK_SAYISI) && CIZIM_OMURLERI.includes(v.omur as CizimOmru);
}

/** Host'tan gelen çizgi geçerli mi. */
export const cizgiMi = (v: unknown): v is Cizgi =>
  cizgiGirdisiMi(v) && kimlik((v as unknown as Cizgi).id) && str((v as unknown as Cizgi).kimden) && str((v as unknown as Cizgi).haritaAnahtari);

/** Host'tan gelen işaret geçerli mi. */
export const isaretMi = (v: unknown): v is Isaret =>
  obj(v) && str(v.kimden) && str(v.ad) && v.ad.length <= 60 && koord(v.x) && koord(v.y) && aralik(v.renk, CIZIM_RENK_SAYISI);

/** Silme hedefi geçerli mi. */
export const silHedefiMi = (v: unknown): v is CizimSilHedefi => kimlik(v);

/** Kayan pencereli hız kovası: izin varsa yeni zaman listesi, yoksa null. */
export function kovaGec(zamanlar: readonly number[], simdi: number, pencereMs: number, azami: number): number[] | null {
  const son = zamanlar.filter((x) => simdi - x < pencereMs);
  return son.length >= azami ? null : [...son, simdi];
}

/** Çizgiyi listeye ekler; sınır aşılırsa en eskiler düşer (`dusen`: düşenlerin kimlikleri). */
export function cizgiEkle(liste: readonly Cizgi[], c: Cizgi, azami = CIZGI_HOST_AZAMI): { liste: Cizgi[]; dusen: string[] } {
  const yeni = [...liste, c];
  const fazla = Math.max(0, yeni.length - azami);
  return { liste: yeni.slice(fazla), dusen: yeni.slice(0, fazla).map((x) => x.id) };
}

/**
 * Silme: `hepsi` yalnız Game Master'a; `benimkiler` çizenin kendi çizgileri; kimlik ise kendi çizgisi (Game Master
 * herkesinkini). İzinsiz ya da bulunmayan hedefte `silinen` boş.
 */
export function cizgiSil(liste: readonly Cizgi[], hedef: CizimSilHedefi, kimden: string, gm: boolean): { liste: Cizgi[]; silinen: string[] } {
  const sil = (c: Cizgi): boolean =>
    hedef === 'hepsi' ? gm : hedef === 'benimkiler' ? c.kimden === kimden : c.id === hedef && (gm || c.kimden === kimden);
  const silinen = liste.filter(sil).map((c) => c.id);
  return silinen.length ? { liste: liste.filter((c) => !sil(c)), silinen } : { liste: [...liste], silinen: [] };
}

/** Noktanın çizgiye uzaklığı (dünya birimi; tek noktalı çizgide noktaya). */
export function cizgiyeUzaklik(c: CizgiGirdisi, x: number, y: number): number {
  const p = c.noktalar;
  let en = Infinity;
  if (p.length === 2) return Math.hypot(x - p[0]!, y - p[1]!);
  for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i]!, ay = p[i + 1]!, bx = p[i + 2]!, by = p[i + 3]!;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    en = Math.min(en, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return en;
}

/**
 * Silgi: noktaya {@link esik} içindeki en yakın silinebilir çizgi (`kimden` null: Game Master, herkesinki; değilse
 * yalnız o üyenin). Yoksa null.
 */
export function enYakinCizgi(liste: readonly Cizgi[], x: number, y: number, esik: number, kimden: string | null): Cizgi | null {
  let en: Cizgi | null = null, d = esik;
  for (const c of liste) {
    if (kimden !== null && c.kimden !== kimden) continue;
    const u = cizgiyeUzaklik(c, x, y);
    if (u <= d) { d = u; en = c; }
  }
  return en;
}

/** Sıra anahtarı: tur ya da sıradaki değişince `tur` ömürlü çizgiler silinir. */
export const siraAnahtari = (s: { round: number; turnIndex: number } | null): string | null => (s ? `${s.round}:${s.turnIndex}` : null);
