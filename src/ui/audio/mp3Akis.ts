/**
 * Görev HAFIF-ACILIS: menü müziği çalarken iner. MP3 bütün indirilip açılmaz; sırası gelen ≈8 sn'lik parça `Range` ile istenir,
 * çözülür ve `AkisDongu` (akisDongu.ts) parçaları uç uca ekler. `<audio>` öğesi bilerek yok: telefonda başka uygulamanın sesini
 * keser, bildirim çıkarır ve otomatik oynatma kuralı Web Audio'dan farklıdır.
 *
 * Parça eki duyulmaz: her parça başta ve sonda birkaç fazladan kare ile çözülür (MP3 kareleri öncekilere dayanır). Çözücünün
 * eklediği gecikme her parçada aynıdır; konum çözülen sesin SONUNDAN ölçülür, çözücü baştaki eksik kareleri atsa da kaymaz.
 *
 * İndirme ve çözme dışarıdan verilir (test: mp3Akis.test.ts).
 */

const KBPS_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const KBPS_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
const HIZ = [44100, 48000, 32000];

export interface Kare { boy: number; ornek: number; hiz: number }
/** `i`deki MP3 (Layer III) kare başlığı; değilse null. */
export function kareOku(b: Uint8Array, i: number): Kare | null {
  if (i + 4 > b.length || b[i] !== 0xff || (b[i + 1]! & 0xe0) !== 0xe0) return null;
  const surum = (b[i + 1]! >> 3) & 3, katman = (b[i + 1]! >> 1) & 3, br = b[i + 2]! >> 4, sr = (b[i + 2]! >> 2) & 3;
  if (surum === 1 || katman !== 1 || br === 0 || br === 15 || sr === 3) return null;
  const v1 = surum === 3;
  const hiz = HIZ[sr]! / (v1 ? 1 : surum === 2 ? 2 : 4);
  const ornek = v1 ? 1152 : 576;
  return { boy: Math.floor((ornek / 8) * (v1 ? KBPS_V1 : KBPS_V2)[br]! * 1000 / hiz) + ((b[i + 2]! >> 1) & 1), ornek, hiz };
}

/** ID3v2 etiketi ve ses taşımayan Xing/Info karesi atlanır: ilk ses karesinin yeri ve kodlayıcının baştaki boşluğu (örnek). */
export function sesBasi(b: Uint8Array): { yer: number; bosluk: number } | null {
  let i = 0;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) i = 10 + ((b[6]! << 21) | (b[7]! << 14) | (b[8]! << 7) | b[9]!);
  const k = kareOku(b, i);
  if (!k || i + k.boy > b.length) return null;
  const metin = String.fromCharCode(...b.subarray(i, i + Math.min(k.boy, 200)));
  const x = Math.max(metin.indexOf('Xing'), metin.indexOf('Info'));
  if (x < 0) return { yer: i, bosluk: 0 };
  // LAME etiketi: 'Xing' + bayraklar(4) + kare(4) + bayt(4) + tablo(100) + kalite(4) + 21 → 12 bit baş, 12 bit son boşluk.
  const d = i + x + 141;
  const bosluk = d + 1 < i + k.boy ? (b[d]! << 4) | (b[d + 1]! >> 4) : 0;
  return { yer: i + k.boy, bosluk };
}

/** Bir parçanın uzunluğu, baştaki ve sondaki fazladan kareler, bir istekte inen bayt. */
export const PARCA_KARE = 306;
export const ON_KARE = 12;
export const SON_KARE = 3;
export const ISTEK_BAYT = 160 * 1024;

export interface Parca { ses: AudioBuffer; /** Parçanın kendi başlangıcı, çözülen seste (sn; eksi: ses bu kadar geç başlar). */ bas: number; /** Kendi uzunluğu (sn; sondaki fazlalık hariç). */ sure: number; son: boolean }
/** `[a, b)` baytları; `toplam` dosya boyu. Sunucu aralık tanımazsa `a` 0 ve bütün dosya dönebilir. */
export type AralikOku = (a: number, b: number) => Promise<{ a: number; veri: Uint8Array; toplam: number } | null>;
export type Coz = (veri: ArrayBuffer) => Promise<AudioBuffer>;

/**
 * Tarayıcıda okuma. Sunucu aralık tanıyorsa (206) yalnız istenen baytlar iner. Tanımıyorsa (200) gövde akarken okunur: ilk
 * parçadan sonra bağlantı kesilir (dokunuş beklenirken dosyanın tamamı inmesin), sonraki istekte açık kalıp sırayla okunur.
 */
export function aralikIste(url: string): AralikOku {
  let akis: { oku: ReadableStreamDefaultReader<Uint8Array>; yer: number; toplam: number } | null = null;
  /** Açık gövdeden `[a, b)`; `a` öncesi atlanır. */
  const akistan = async (a: number, b: number) => {
    const s = akis!;
    const parcalar: Uint8Array[] = [];
    const bas = Math.max(a, s.yer);
    while (s.yer < Math.min(b, s.toplam)) {
      const { done, value } = await s.oku.read();
      if (done) break;
      if (s.yer + value.length > a) parcalar.push(value.subarray(Math.max(0, a - s.yer)));
      s.yer += value.length;
    }
    const veri = new Uint8Array(parcalar.reduce((n, x) => n + x.length, 0));
    let i = 0;
    for (const x of parcalar) { veri.set(x, i); i += x.length; }
    return { a: bas, veri, toplam: s.toplam };
  };
  return async (a, b) => {
    try {
      if (akis) return await akistan(a, b);
      const r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } });
      if (!r.ok) return null;
      const m = r.status === 206 ? /bytes (\d+)-\d+\/(\d+)/.exec(r.headers.get('content-range') ?? '') : null;
      if (m) return { a: Number(m[1]), veri: new Uint8Array(await r.arrayBuffer()), toplam: Number(m[2]) };
      if (r.status !== 200) return null;
      const toplam = Number(r.headers.get('content-length') ?? 0);
      if (!r.body || !toplam || r.headers.get('content-encoding')) {
        const veri = new Uint8Array(await r.arrayBuffer());
        return { a: 0, veri, toplam: veri.length };
      }
      akis = { oku: r.body.getReader(), yer: 0, toplam };
      const sonuc = await akistan(a, b);
      if (a === 0) { void akis.oku.cancel().catch(() => undefined); akis = null; }
      return sonuc;
    } catch {
      akis = null;
      return null;
    }
  };
}

export class Mp3Akisi {
  private veri: Uint8Array | null = null;
  private inen = 0;
  /** Bulunan karelerin başlangıçları; sonuncusundan sonraki yer `sonraki`. */
  private kareler: number[] = [];
  private sonraki = 0;
  private hiz = 44100;
  private ornek = 1152;
  private bosluk = 0;
  private istek: Promise<boolean> | null = null;
  private parcalar = new Map<number, Promise<Parca | null>>();

  constructor(private oku: AralikOku, private coz: Coz) {}

  /** İnen bayt (ölçüm ve doğrulama). */
  get baytlar(): number { return this.inen; }

  /** Sıradaki aralığı indirir; dosya bittiyse ya da inmediyse false. Aynı anda tek istek. */
  private devam(): Promise<boolean> {
    this.istek ??= (async () => {
      if (this.veri && this.inen >= this.veri.length) return false;
      const r = await this.oku(this.inen, this.inen + ISTEK_BAYT).catch(() => null);
      if (!r || r.veri.length === 0 || r.a > this.inen || (this.veri && r.toplam !== this.veri.length)) return false;
      this.veri ??= new Uint8Array(r.toplam);
      if (r.a + r.veri.length <= this.inen || r.a + r.veri.length > this.veri.length) return false;
      this.veri.set(r.veri, r.a);
      this.inen = Math.max(this.inen, r.a + r.veri.length);
      this.tara();
      return true;
    })().finally(() => { this.istek = null; });
    return this.istek;
  }

  private tara(): void {
    const b = this.veri!.subarray(0, this.inen);
    if (this.sonraki === 0) {
      const s = sesBasi(b);
      const k = s && kareOku(b, s.yer);
      if (!s || !k) return;
      this.sonraki = s.yer; this.bosluk = s.bosluk; this.hiz = k.hiz; this.ornek = k.ornek;
    }
    for (;;) {
      const k = kareOku(b, this.sonraki);
      if (!k || this.sonraki + k.boy > b.length) return;
      this.kareler.push(this.sonraki);
      this.sonraki += k.boy;
    }
  }

  private get bitti(): boolean { return !!this.veri && this.inen >= this.veri.length; }

  /** `n`. parça (0'dan); dosya bitince `son`. İnmez ya da çözülmezse null; sonraki istek yeniden dener. */
  parca(n: number): Promise<Parca | null> {
    const var_ = this.parcalar.get(n);
    if (var_) return var_;
    const p = this.hazirla(n).catch(() => null);
    this.parcalar.set(n, p);
    void p.then((x) => { if (!x) this.parcalar.delete(n); });
    return p;
  }

  /** Çalınmış parçanın çözülmüş sesi bellekten atılır (sıkıştırılmış baytlar kalır: döngü yeniden indirmez). */
  birak(n: number): void { this.parcalar.delete(n); }

  /** Çözülmüş bütün parçalar bellekten atılır (müzik sustu). */
  bosalt(): void { this.parcalar.clear(); }

  private async hazirla(n: number): Promise<Parca | null> {
    const ilk = n * PARCA_KARE;
    while (!this.bitti && this.kareler.length < ilk + PARCA_KARE + SON_KARE) if (!await this.devam()) return null;
    if (ilk >= this.kareler.length) return null;
    // Sonda kısa parça kalmasın: bundan sonra yarım parçadan az kaldıysa (bayttan tahmin) hepsi bu parçada.
    const ortalama = (this.sonraki - this.kareler[0]!) / this.kareler.length;
    const son = this.veri!.length - this.kareler[0]! < (ilk + PARCA_KARE * 1.5) * ortalama;
    if (son) while (!this.bitti) if (!await this.devam()) return null;
    const hepsi = this.kareler.length;
    const bitis = son ? hepsi : ilk + PARCA_KARE;
    const a = Math.max(0, ilk - ON_KARE), b = Math.min(hepsi, bitis + SON_KARE);
    const ses = await this.coz(this.veri!.slice(this.kareler[a], b < hepsi ? this.kareler[b] : this.sonraki).buffer);
    const kare = this.ornek / this.hiz;
    // Sondan ölçülür (dosya başındaki açıklama). İlk parçada kodlayıcının baştaki boşluğu atlanır.
    const kirpma = n === 0 ? this.bosluk / this.hiz : 0;
    return { ses, bas: ses.duration - (b - ilk) * kare + kirpma, sure: (bitis - ilk) * kare - kirpma, son };
  }
}
