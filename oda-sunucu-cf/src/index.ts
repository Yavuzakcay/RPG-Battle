/**
 * Görev ODA-7: Dice & Hex internet oda aktarıcısı (harita/belgeler/ODA-TASARIM.md §10). Cloudflare Worker + oda kodu
 * başına bir Durable Object (`OdaNesnesi`). Oyun mantığı yok: çekirdek `src/room/aktarici.ts` (yerel ağ aktarıcısıyla
 * aynı kod) zarfı yönlendirir, `kimden`'i kendisi yazar, adayı ancak host'un `kabul`'üyle bağlar.
 *
 * Bu sarmalayıcının ekledikleri:
 * - Yol `GET /oda?kod=XXXXXXXX` (WebSocket). Kod 8 karakter (`INTERNET_KOD_DESENI`); Worker IP başına katılım hız
 *   sınırına bakar (`KATILIM`), sonra odayı koddan seçer (`idFromName`).
 * - Game Master anahtarı: kodu ilk alan host'un anahtarının SHA-256 özeti nesnenin deposuna yazılır; sonra kodu yalnız
 *   aynı anahtar alır. 10 dakikada 10 yanlış anahtar → kod 10 dakika kilitli. Doğru anahtarla gelen yeni bağlantı eski
 *   (kopmuş ama kapanmamış) host bağlantısını düşürür.
 * - Host kopunca kod `BEKLEME_SAAT` (24) saat ayrılı kalır (alarm), oyuncular Game Master'ı bekler; GM odayı açıkça
 *   kapatırsa (`ayril`) kayıt hemen silinir. Sunucuda oyun durumu ve mesaj saklanmaz.
 * - WebSocket Hibernation: boşta nesne bellekten çıkar (ücret yok); uyanınca bağlantılar soket ekinden geri kurulur.
 *   Uygulama nabzı (`{"k":"p"}`) nesneyi uyandırmadan yanıtlanır.
 *
 * Hesap kimliği, anahtar ya da token bu dosyada ve depoda yok.
 */
import { DurableObject } from 'cloudflare:workers';
import { Aktarici, INTERNET_KOD_DESENI, type AktariciOlayi, type AktariciSoket, type BaglantiKaydi } from '../../src/room/aktarici';

export interface Env {
  ODA: DurableObjectNamespace<OdaNesnesi>;
  KATILIM?: RateLimit;
  BEKLEME_SAAT?: string;
  IZINLI_KOKENLER?: string;
}

/** Tek mesajın azami boyutu (karakter): istemci 300 000'de parçalar. */
const MESAJ_AZAMI = 310_000;
/** Nesne başına (tek oda) kaynak başına dakikada katılım ve bağlantı başına saniyede mesaj. */
const HIZ = { katilDk: 60, mesajSn: 60 };
const YANLIS_AZAMI = 10, YANLIS_PENCERE_MS = 10 * 60_000;
const ANAHTAR = /^[0-9a-f]{32}$/;

interface Rezervasyon { kod: string; ozet: string }
interface Yanlis { n: number; ilk: number }
/** Soket eki (uykudan dönüşte bağlantı geri kurulur; ≤ 2 KB). */
interface Ek { id: string; kod: string; kaynak?: string; k: BaglantiKaydi | null }

type KatilCercevesi = { k: 'katil'; kod?: unknown; uye?: { rol?: unknown }; gmAnahtar?: unknown };
function katilCercevesi(veri: string): KatilCercevesi | null {
  try {
    const f = JSON.parse(veri) as unknown;
    return f && typeof f === 'object' && (f as { k?: unknown }).k === 'katil' ? f as KatilCercevesi : null;
  } catch { return null; }
}

const metinYanit = (s: string, status = 200): Response => new Response(s, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

async function sha256(s: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Tek çerçeve gönderip kapanan WebSocket yanıtı (hız sınırı ya da geçersiz istek; istemci nedeni okur). */
function tekCerceve(cerceve: object): Response {
  const [istemci, sunucu] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
  sunucu.accept();
  sunucu.send(JSON.stringify(cerceve));
  sunucu.close(1008, 'red');
  return new Response(null, { status: 101, webSocket: istemci });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/saglik') return metinYanit('Dice & Hex oda aktarıcısı çalışıyor.\n');
    if (url.pathname !== '/oda') return metinYanit('bulunamadı\n', 404);
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return metinYanit('WebSocket bekleniyor\n', 426);
    const izinli = (env.IZINLI_KOKENLER ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    const koken = request.headers.get('Origin');
    if (izinli.length && (!koken || !izinli.includes(koken))) return metinYanit('köken izinli değil\n', 403);
    const kod = url.searchParams.get('kod') ?? '';
    if (!INTERNET_KOD_DESENI.test(kod)) return tekCerceve({ k: 'gecersiz' });
    const ip = request.headers.get('CF-Connecting-IP') ?? 'yerel';
    if (env.KATILIM) {
      const { success } = await env.KATILIM.limit({ key: ip });
      if (!success) return tekCerceve({ k: 'hiz' });
    }
    return env.ODA.get(env.ODA.idFromName(kod)).fetch(request);
  },
} satisfies ExportedHandler<Env>;

export class OdaNesnesi extends DurableObject<Env> {
  private readonly core: Aktarici;
  private readonly soketler = new Map<string, { ws: WebSocket; s: AktariciSoket; kod: string; kaynak?: string }>();
  /** Mesajlar sırayla işlenir (GM anahtarı denetimi beklerken sıradakiler araya girmesin). */
  private sira: Promise<void> = Promise.resolve();
  /**
   * Tanı: bu bellek örneğinin kuruluş anı ve uykudan geri yüklenen soket sayısı. `{"k":"tani"}` çerçevesine yalnız
   * soran bağlantıya döner (oda içeriği yok). Uzun boşluktan sonra `dogum` değiştiyse nesne uyumuş ve uyanmıştır
   * (WebSocket Hibernation); `scripts/oda-cf-e2e.ts --uyku`.
   */
  private readonly dogum = Date.now();
  private geriYuklenen = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.core = new Aktarici(MESAJ_AZAMI, HIZ, Date.now, { kod: INTERNET_KOD_DESENI, olay: (e) => this.olay(e) });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"k":"p"}', '{"k":"pp"}'));
    // Uykudan dönüş: önce host'lar (oda kurulur), sonra üyeler ve adaylar.
    const eski = ctx.getWebSockets().map((ws) => ({ ws, ek: ws.deserializeAttachment() as Ek | null }));
    eski.sort((a, b) => Number(b.ek?.k?.rol === 'host') - Number(a.ek?.k?.rol === 'host'));
    for (const { ws, ek } of eski) {
      if (!ek) { try { ws.close(1011, 'ek yok'); } catch { /* kapalı */ } continue; }
      const s = this.soket(ws, ek.id, ek.kod, ek.kaynak);
      if (ek.k) this.core.geriYukle(s, ek.k); else this.core.baglandi(s);
      this.geriYuklenen++;
    }
  }

  async fetch(request: Request): Promise<Response> {
    const kod = new URL(request.url).searchParams.get('kod') ?? '';
    const [istemci, sunucu] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
    this.ctx.acceptWebSocket(sunucu);
    const kaynak = request.headers.get('CF-Connecting-IP') ?? undefined;
    const s = this.soket(sunucu, `b${crypto.randomUUID().slice(0, 12)}`, kod, kaynak);
    this.core.baglandi(s);
    this.ekYaz(s.id);
    return new Response(null, { status: 101, webSocket: istemci });
  }

  async webSocketMessage(ws: WebSocket, veri: string | ArrayBuffer): Promise<void> {
    if (typeof veri !== 'string') return;
    if (veri === '{"k":"tani"}') { try { ws.send(JSON.stringify({ k: 'tani', dogum: this.dogum, geriYuklenen: this.geriYuklenen })); } catch { /* kapalı */ } return; }
    this.sira = this.sira.then(() => this.isle(ws, veri)).catch(() => { /* tek mesajın hatası sırayı bozmasın */ });
    await this.sira;
  }

  /**
   * İstemci kapattı: kapanış el sıkışmasını tamamla (bu uyumluluk tarihinde çalışma ortamı kendiliğinden yanıtlamaz;
   * yanıtsız kalan istemcinin `close` olayı gecikir, GM'in yeniden bağlanması beklerdi). 1005/1006 gönderilemez.
   */
  async webSocketClose(ws: WebSocket, kod: number): Promise<void> {
    try { ws.close(kod === 1005 || kod === 1006 ? 1000 : kod, 'kapandi'); } catch { /* zaten kapalı */ }
    this.kapandi(ws);
  }
  async webSocketError(ws: WebSocket): Promise<void> { this.kapandi(ws); }

  /** Bekleme süresi doldu: host dönmediyse kod serbest. */
  async alarm(): Promise<void> {
    const r = await this.ctx.storage.get<Rezervasyon>('r');
    if (r && this.core.hostVar(r.kod)) return;
    await this.ctx.storage.deleteAll();
  }

  // ---- iç ----

  private soket(ws: WebSocket, id: string, kod: string, kaynak?: string): AktariciSoket {
    const s: AktariciSoket = {
      id, ...(kaynak ? { kaynak } : {}),
      gonder: (v) => ws.send(v),
      kapat: () => {
        try { ws.close(1000, 'kapandi'); } catch { /* zaten kapalı */ }
        queueMicrotask(() => this.kapandi(ws));
      },
    };
    this.soketler.set(id, { ws, s, kod, ...(kaynak ? { kaynak } : {}) });
    return s;
  }

  private kimlikOf(ws: WebSocket): string | null {
    for (const [id, x] of this.soketler) if (x.ws === ws) return id;
    return null;
  }

  private kapandi(ws: WebSocket): void {
    const id = this.kimlikOf(ws);
    if (!id) return;
    const x = this.soketler.get(id)!;
    this.soketler.delete(id);
    this.core.kapandi(x.s);
    this.ekleriYaz();
  }

  private async isle(ws: WebSocket, veri: string): Promise<void> {
    const id = this.kimlikOf(ws);
    if (!id) return;
    const x = this.soketler.get(id)!;
    // Host katılımı: kod adresteki kodla aynı olmalı ve GM anahtarı doğrulanır (çekirdek anahtarı görmez).
    if (veri.length < 4096 && veri.includes('"katil"')) {
      const f = katilCercevesi(veri);
      if (f) {
        if (f.kod !== x.kod) { x.s.gonder(JSON.stringify({ k: 'gecersiz' })); x.s.kapat(); return; }
        if (f.uye?.rol === 'host') {
          if (!(await this.hostDogrula(x.kod, f.gmAnahtar))) { x.s.gonder(JSON.stringify({ k: 'kod_dolu' })); x.s.kapat(); return; }
          if (!this.soketler.has(id)) return;
          const { gmAnahtar: _, ...temiz } = f;
          this.core.mesaj(x.s, JSON.stringify(temiz));
          if (this.core.hostVar(x.kod)) await this.ctx.storage.deleteAlarm();
          this.ekleriYaz();
          return;
        }
      }
    }
    this.core.mesaj(x.s, veri);
    this.ekleriYaz();
  }

  /** GM anahtarı: kod boşsa alır (özet saklanır), ayrılıysa özet eşleşmeli. Eşleşirse eski host bağlantısı düşer. */
  private async hostDogrula(kod: string, anahtar: unknown): Promise<boolean> {
    const st = this.ctx.storage;
    const simdi = Date.now();
    const y = await st.get<Yanlis>('y');
    if (y && y.n >= YANLIS_AZAMI && simdi - y.ilk < YANLIS_PENCERE_MS) return false;
    if (typeof anahtar !== 'string' || !ANAHTAR.test(anahtar)) return false;
    const ozet = await sha256(anahtar);
    const r = await st.get<Rezervasyon>('r');
    if (!r) { await st.put('r', { kod, ozet } satisfies Rezervasyon); return true; }
    if (r.ozet !== ozet) {
      const yeni: Yanlis = y && simdi - y.ilk < YANLIS_PENCERE_MS ? { n: y.n + 1, ilk: y.ilk } : { n: 1, ilk: simdi };
      await st.put('y', yeni);
      return false;
    }
    if (y) await st.delete('y');
    this.core.hostuDusur(kod);
    return true;
  }

  private olay(e: AktariciOlayi): void {
    if (e.tur !== 'host_gitti') return;
    const st = this.ctx.storage;
    if (e.acik) { void st.deleteAlarm(); void st.deleteAll(); return; }
    const saat = Number(this.env.BEKLEME_SAAT ?? '24');
    void st.setAlarm(Date.now() + (Number.isFinite(saat) && saat > 0 ? saat : 24) * 3_600_000);
  }

  private ekYaz(id: string): void {
    const x = this.soketler.get(id);
    if (!x) return;
    const ek: Ek = { id, kod: x.kod, ...(x.kaynak ? { kaynak: x.kaynak } : {}), k: this.core.baglantiDurumu(id) };
    try { x.ws.serializeAttachment(ek); } catch { /* kapanıyor */ }
  }

  private ekleriYaz(): void { for (const id of this.soketler.keys()) this.ekYaz(id); }
}
