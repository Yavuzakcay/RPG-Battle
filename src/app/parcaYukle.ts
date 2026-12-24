/**
 * Görev SAGLAMLIK: inmeyen tembel parça. Derlemede bütün `import()` çağrıları buradan geçer (vite.config.ts `parcaDayanikli`),
 * ekranlarda ayrıca bir şey yazmak gerekmez.
 *
 * - Yayında yeni sürüm varsa (eski parça adı artık yok): savaş kaydedilir, sayfa yenilenir, aynı yere dönülür.
 * - Sürüm aynıysa parça birkaç saniye arayla kendiliğinden yeniden denenir; yine gelmezse "Bu bölüm açılamadı, yeniden dene".
 *   Çağrı bu sırada askıda kalır (ekran çökmez, savaş bellekte durur), parça gelince kaldığı yerden sürer.
 * - Chromium ve Firefox başarısız parçayı yeniden indirir; WebKit (Safari, iPhone) hatayı sayfa kapanana dek saklar. Dosyalar
 *   gelmeye başladığı hâlde `import()` yine düşüyorsa sayfa yenilenir.
 *
 * `sessizce(...)`: olmasa da olan parça (ön yükleme, süs efekti): kullanıcıya bir şey sorulmaz, sayfa yenilenmez, hata çağırana döner.
 */

/** Türü burada: oda aktarıcısının (Worker) tür denetimi bu dosyaya ulaşır, `surumDenetimi.ts`'in tarayıcı türlerini tanımaz. */
export type SurumDurumu = 'ayni' | 'yeni' | 'ulasilamadi';

export interface ParcaOrtami {
  surum: () => Promise<SurumDurumu>;
  /** Dosyaların hepsi betik/stil olarak geliyor mu (HTML yanıtı = parça yok). */
  yokla: (dosyalar: readonly string[]) => Promise<boolean>;
  bekle: (ms: number) => Promise<void>;
  /** Savaşı kaydedip sayfayı yeniler; döngü korumasına takılırsa false. `elle`: kullanıcı istedi, koruma sorulmaz. */
  yenile: (dosya: string, elle?: boolean) => Promise<boolean>;
  /** Kullanıcıya görünen durum; `tekrar`: "Yeniden dene" düğmesi. null: kapat. */
  goster: (id: number, durum: 'bekleniyor' | 'acilamadi' | null, tekrar?: () => void) => void;
}

/** Otomatik denemeler arası (ms); bittikten sonra kutu açıkken `ARKA_ARA_MS`'de bir sürer. */
export const ARALAR_MS: readonly number[] = [2000, 3000, 5000];
export const ARKA_ARA_MS = 10_000;
/** Yanıtı hiç gelmeyen parça: önce "hâlâ iniyor", sonra "açılamadı". */
export const TAKILMA_MS = 8000;
export const TAKILMA_KUTU_MS = 30_000;

let ortam: ParcaOrtami | null = null;
export const parcaOrtamiAyarla = (o: ParcaOrtami | null): void => { ortam = o; };

const PARCA_HATASI = /dynamically imported module|importing a module script failed|is not a valid javascript mime type|unable to preload css/i;
export const parcaHatasiMi = (e: unknown): boolean => e instanceof Error && PARCA_HATASI.test(e.message);

let sessiz = false;
/** İçindeki `import()` çağrıları sessiz yüklenir (yalnız eşzamanlı başlatılanlar). */
export function sessizce<T>(fn: () => T): T {
  const once = sessiz;
  sessiz = true;
  try { return fn(); } finally { sessiz = once; }
}

const gidiyor = <T>(): Promise<T> => new Promise<T>(() => { /* sayfa yenileniyor */ });
let sayac = 0;

export function parcaYukle<T>(yukle: () => Promise<T>, dosyalar: () => readonly string[]): Promise<T> {
  const arka = sessiz;
  const p = yukle();
  const o = ortam;
  if (!o) return p;
  if (arka) return p.catch((e: unknown) => (parcaHatasiMi(e) ? sessizKurtar(o, yukle, dosyalar(), e) : Promise.reject(e)));
  const id = ++sayac;
  const izle = takilmaIzle(o, id, dosyalar);
  return p.then((m) => { izle(); return m; }, (e: unknown) => { izle(); return parcaHatasiMi(e) ? kurtar(o, id, yukle, dosyalar()) : Promise.reject(e); });
}

/** Sessiz parça: aynı aralıklarla dener, olmazsa hatayı çağırana verir (yeni sürümde beklemeden). */
async function sessizKurtar<T>(o: ParcaOrtami, yukle: () => Promise<T>, dosyalar: readonly string[], ilk: unknown): Promise<T> {
  let hata = ilk;
  for (const ara of ARALAR_MS) {
    if (await o.surum() === 'yeni') break;
    await o.bekle(ara);
    if (!await o.yokla(dosyalar)) continue;
    try { return await yukle(); } catch (e) { hata = e; if (!parcaHatasiMi(e)) break; }
  }
  throw hata;
}

async function kurtar<T>(o: ParcaOrtami, id: number, yukle: () => Promise<T>, dosyalar: readonly string[]): Promise<T> {
  const dosya = dosyalar[dosyalar.length - 1] ?? '';
  let elle = false;
  let uyan: (() => void) | null = null;
  const tekrar = () => { elle = true; uyan?.(); };
  for (let i = 0; ; i++) {
    const istendi = elle;
    elle = false;
    if (await o.surum() === 'yeni' && await o.yenile(dosya, istendi)) return gidiyor<T>();
    // İlk düşüşte beklenir; "Yeniden dene" beklemeden yoklar.
    if (i > 0 && await o.yokla(dosyalar)) {
      try {
        const m = await yukle();
        o.goster(id, null);
        return m;
      } catch (e) {
        if (!parcaHatasiMi(e)) { o.goster(id, null); throw e; }
        // Dosya geliyor ama tarayıcı eski hatayı veriyor (WebKit): yalnız yeni sayfa açar.
        if (await o.yenile(dosya, istendi)) return gidiyor<T>();
      }
    }
    o.goster(id, i < ARALAR_MS.length ? 'bekleniyor' : 'acilamadi', tekrar);
    if (!elle) await Promise.race([o.bekle(ARALAR_MS[i] ?? ARKA_ARA_MS), new Promise<void>((r) => { uyan = r; })]);
  }
}

/** Hiç yanıt gelmeyen parça (ne indi ne düştü): bekleyen `import()` yeniden başlatılamaz, "Yeniden dene" sayfayı yeniler. */
function takilmaIzle(o: ParcaOrtami, id: number, dosyalar: () => readonly string[]): () => void {
  let bitti = false, gosterildi = false;
  const yenile = () => { const d = dosyalar(); void o.yenile(d[d.length - 1] ?? '', true); };
  const goster = (durum: 'bekleniyor' | 'acilamadi') => { if (!bitti) { gosterildi = true; o.goster(id, durum, yenile); } };
  const a = setTimeout(() => goster('bekleniyor'), TAKILMA_MS);
  const b = setTimeout(() => goster('acilamadi'), TAKILMA_KUTU_MS);
  return () => { bitti = true; clearTimeout(a); clearTimeout(b); if (gosterildi) o.goster(id, null); };
}
