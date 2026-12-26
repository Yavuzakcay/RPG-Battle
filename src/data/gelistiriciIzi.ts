/**
 * Yalnız testler (uygulama içe aktarmaz): oyuncunun okuduğu yazıda geliştirici izi ölçütleri. Kartlar `dungeondex/kartIzi.test.ts`
 * (hepsi), arayüz metinleri, veri ve motor `i18n/gelistiriciIzi.test.ts` (`KODLAR`: numaralı sürüm, görev adı ve kodu, dosya adı).
 */
export type Iz = [string, RegExp];
const GOREV: Iz = ['görev adı', /(?<!\p{L})((Görev|Task) \p{Lu}{2}|(Kuyruk|Queue) (\d|\p{Lu}+\d))|(?<!\p{L})\p{Lu}{3,}(-[\p{Lu}\d]+)*-[\p{Lu}\d]{2,}/u];
/** Kısa görev kodları (U1a, K71b, MC3…); taş kademesi (L7) ve oyun yazıları (Sv.3, 2d6) değil. */
const KOD: Iz = ['görev kodu', /(?<![\p{L}\d/#.-])([KUBSH]\d{1,3}[a-z]|K\d{2,3}|MC\d|MB\d|TE99|WS\d+|AS\d|PR [A-Z\d])(?![\p{L}\d-])/u];
const DOSYA: Iz = ['dosya adı', /[\w-]\.(json|tsx?|mjs|cjs|py|md|css)(?!\w)/];
export const IZLER: Iz[] = [
  ['kural sürümü', /kural sürüm|(?<!\p{L})sürüm[üu]? \d|rules? version/iu], GOREV, KOD, DOSYA,
  ['kod sözcüğü', /`|(?<!\p{L})paket\.\p{L}|(?<![\p{L}\d])[a-z]+[A-Z][A-Za-z]+/u],
];
/** Numara taşımayan "kural sürümü" (oda uyuşmazlığı, eski kayıt uyarısı) oyuncu yazısıdır. */
export const KODLAR: Iz[] = [['sürüm numarası', /(?<!\p{L})sürüm[üu]? \d|rules? version \d|(?<!\d)\d{2,3}\+(?=\)| savaş| battle)/iu], GOREV, KOD, DOSYA];
export const izBul = (s: string, l: Iz[]): string | null => l.find(([, re]) => re.test(s))?.[0] ?? null;
