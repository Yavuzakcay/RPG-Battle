/**
 * Görev ODA-7: internet taşıma katmanı (ODA-TASARIM.md §10). Saf parçalar: 8 karakter kod ve GM anahtarı, internet
 * adresi (yalnız wss), aktarıcı çekirdeğinin Durable Object kancaları (kod deseni, nabız, host ayrılma olayı, uykudan
 * geri yükleme, devralma). Gerçek `ws` aktarıcısı üstünde internet bağdaştırıcısı: parçalı mesaj, nabız, GM'in
 * bağlantısı kopunca aynı kodla yeniden sahiplenme ve oyuncunun eksik olaylarla dönmesi. Susturma (Play kullanıcı
 * içeriği). Cloudflare sarmalayıcısının kendisi `scripts/oda-cf-e2e.ts` ile yerel `wrangler dev` üstünde sınanır.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { createServer, type Server } from 'node:http';
import { WebSocket as NodeWS } from 'ws';
import { seeded } from '../sim/balance';
import { Aktarici, INTERNET_KOD_DESENI, type AktariciOlayi, type AktariciSoket } from './aktarici';
import { odaAktarici, type NodeAktarici } from './aktariciNode';
import { internetAdresi, internetBaglantisi } from './adapters/internet';
import { bellekHub } from './adapters/memory';
import { gmAnahtariUret, internetKodMu, internetKodUret, kodGecerli, kodGoster, kodTemizle, yerelKodMu } from './code';
import { OdaHost, type HostOlayi } from './host';
import { OdaIstemci, type IstemciOlayi } from './client';
import type { SurumBilgisi } from './protocol';

const SURUM: SurumBilgisi = { protokol: 2, uygulama: 'o7-test', kuralSurumu: 156 };
const ODA = { ad: 'İnternet', gmAdi: 'G', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function kadar(f: () => boolean, ms = 4000): Promise<void> {
  const son = Date.now() + ms;
  while (!f()) { if (Date.now() > son) throw new Error('zaman aşımı'); await bekle(5); }
}

describe('ODA-7: kod, anahtar, adres', () => {
  it('internet kodu 8 karakter, karışmayan alfabe; yerel kod 6 hane; temizleme ve gösterim', () => {
    const rng = seeded(7);
    for (let i = 0; i < 200; i++) {
      const k = internetKodUret(rng);
      expect(k).toMatch(INTERNET_KOD_DESENI);
      expect(k).not.toMatch(/[01OIL]/);
      expect(internetKodMu(k) && kodGecerli(k) && !yerelKodMu(k)).toBe(true);
    }
    expect(kodTemizle(' abcd-efgh ')).toBe('ABCDEFGH');
    expect(kodTemizle('123 456')).toBe('123456');
    expect(kodGoster('ABCDEFGH')).toBe('ABCD-EFGH');
    expect(kodGoster('123456')).toBe('123456');
    expect(kodGecerli('ABCDEFG1')).toBe(false);
    expect(gmAnahtariUret(rng)).toMatch(/^[0-9a-f]{32}$/);
  });

  it('internet adresi yalnız wss (yerel makinede ws), yol /oda', () => {
    expect(internetAdresi('https://dice-hex-oda.ornek.workers.dev')).toBe('wss://dice-hex-oda.ornek.workers.dev/oda');
    expect(internetAdresi('wss://ornek.example/oda?x=1')).toBe('wss://ornek.example/oda');
    expect(internetAdresi('ws://ornek.example/oda')).toBeNull();
    expect(internetAdresi('http://192.168.1.5:8787')).toBeNull();
    expect(internetAdresi('http://127.0.0.1:8787')).toBe('ws://127.0.0.1:8787/oda');
    expect(internetAdresi('ws://localhost:8787/oda')).toBe('ws://localhost:8787/oda');
    expect(internetAdresi('')).toBeNull();
    expect(internetAdresi('çöp')).toBeNull();
    expect(() => internetBaglantisi({ url: 'ws://ornek.example' })).toThrow();
  });
});

/** Bellek içi soket (çekirdek testleri). */
function soket(id: string, kaynak = id): AktariciSoket & { gelen: Array<Record<string, unknown>>; kapali: boolean } {
  const s = { id, kaynak, gelen: [] as Array<Record<string, unknown>>, kapali: false, gonder: (v: string) => { s.gelen.push(JSON.parse(v) as Record<string, unknown>); }, kapat: () => { s.kapali = true; } };
  return s;
}
const son = (s: { gelen: Array<Record<string, unknown>> }) => s.gelen.at(-1);

describe('ODA-7: aktarıcı çekirdeğinin Durable Object kancaları', () => {
  it('kod deseni ayarlanır; nabız yanıtlanır; host ayrılınca olay (ağ kopması / açık kapanış)', () => {
    const olaylar: AktariciOlayi[] = [];
    const a = new Aktarici(undefined, undefined, Date.now, { kod: INTERNET_KOD_DESENI, olay: (e) => olaylar.push(e) });
    const h = soket('h'); a.baglandi(h);
    a.mesaj(h, JSON.stringify({ k: 'katil', kod: '123456', uye: { istemciId: 'gm', rol: 'host' } }));
    expect(son(h)).toEqual({ k: 'gecersiz' });
    const h2 = soket('h2'); a.baglandi(h2);
    a.mesaj(h2, JSON.stringify({ k: 'katil', kod: 'ABCDEFGH', uye: { istemciId: 'gm', rol: 'host' }, gmAnahtar: 'x' }));
    expect(son(h2)).toEqual({ k: 'bagli' });
    a.mesaj(h2, JSON.stringify({ k: 'p' }));
    expect(son(h2)).toEqual({ k: 'pp' });
    const p = soket('p'); a.baglandi(p);
    a.mesaj(p, JSON.stringify({ k: 'katil', kod: 'ABCDEFGH', uye: { istemciId: 'P', rol: 'oyuncu' } }));
    a.kapandi(h2);
    expect(olaylar).toEqual([{ tur: 'host_gitti', kod: 'ABCDEFGH', acik: false }]);
    expect(p.gelen.some((f) => f.k === 'host_gitti')).toBe(true);
    const h3 = soket('h3'); a.baglandi(h3);
    a.mesaj(h3, JSON.stringify({ k: 'katil', kod: 'ABCDEFGH', uye: { istemciId: 'gm', rol: 'host' } }));
    a.mesaj(h3, JSON.stringify({ k: 'ayril' }));
    expect(olaylar.at(-1)).toEqual({ tur: 'host_gitti', kod: 'ABCDEFGH', acik: true });
  });

  it('uykudan dönüş: bağlantı hâlleri yeni çekirdekte geri kurulur, yönlendirme sürer', () => {
    const kod = 'KMNPQRST';
    const a = new Aktarici(undefined, undefined, Date.now, { kod: INTERNET_KOD_DESENI });
    const h = soket('h'), p = soket('p'), q = soket('q');
    for (const s of [h, p, q]) a.baglandi(s);
    a.mesaj(h, JSON.stringify({ k: 'katil', kod, uye: { istemciId: 'gm', rol: 'host' } }));
    a.mesaj(p, JSON.stringify({ k: 'katil', kod, uye: { istemciId: 'P', rol: 'oyuncu' } }));
    a.mesaj(p, JSON.stringify({ k: 'z', m: { t: 'katil' } }));
    const bag = (son(h)!.z as { bag: string }).bag;
    a.mesaj(h, JSON.stringify({ k: 'z', kime: 'P', bag, m: { t: 'kabul' } }));
    a.mesaj(q, JSON.stringify({ k: 'katil', kod, uye: { istemciId: 'Q', rol: 'oyuncu' } })); // aday kalır
    const kayit = new Map([h, p, q].map((s) => [s.id, a.baglantiDurumu(s.id)!]));
    expect(kayit.get('p')).toEqual({ oda: kod, istemciId: 'P', rol: 'oyuncu', bagli: true });
    expect(kayit.get('q')).toMatchObject({ istemciId: 'Q', bagli: false });

    // Yeni çekirdek (nesne uykudan uyandı): oyuncular önce gelse de host'lar önce kurulur.
    const b = new Aktarici(undefined, undefined, Date.now, { kod: INTERNET_KOD_DESENI });
    const [h2, p2, q2] = [soket('h'), soket('p'), soket('q')];
    b.geriYukle(h2, kayit.get('h')!);
    b.geriYukle(p2, kayit.get('p')!);
    b.geriYukle(q2, kayit.get('q')!);
    expect(b.hostVar(kod)).toBe(true);
    expect(b.uyeler(kod)).toEqual(['P']);
    b.mesaj(h2, JSON.stringify({ k: 'z', m: { t: 'oda_kapandi', neden: 'x' } }));
    expect(son(p2)).toMatchObject({ k: 'z', z: { kimden: 'gm' } });
    expect(q2.gelen).toEqual([]);
    b.mesaj(p2, JSON.stringify({ k: 'z', m: { t: 'nabiz' } }));
    expect(son(h2)).toMatchObject({ k: 'z', z: { kimden: 'P' } });
  });

  it('devralma: koddaki host düşer (degisti), üyelere host_gitti; kod boşalır', () => {
    const kod = 'ZZZZ2222';
    const a = new Aktarici(undefined, undefined, Date.now, { kod: INTERNET_KOD_DESENI });
    const h = soket('h'), p = soket('p');
    a.baglandi(h); a.baglandi(p);
    a.mesaj(h, JSON.stringify({ k: 'katil', kod, uye: { istemciId: 'gm', rol: 'host' } }));
    a.mesaj(p, JSON.stringify({ k: 'katil', kod, uye: { istemciId: 'P', rol: 'oyuncu' } }));
    a.hostuDusur(kod);
    expect(h.gelen.at(-1)).toEqual({ k: 'degisti' });
    expect(h.kapali).toBe(true);
    expect(p.gelen.some((f) => f.k === 'host_gitti')).toBe(true);
    expect(a.hostVar(kod)).toBe(false);
  });
});

// ---- internet bağdaştırıcısı, gerçek ws aktarıcısı üstünde ----

let server: Server | null = null;
let aktarici: NodeAktarici | null = null;
let url = '';
afterEach(async () => {
  await aktarici?.kapat();
  await new Promise<void>((r) => (server ? server.close(() => r()) : r()));
  server = null; aktarici = null;
});
async function sunucu(): Promise<void> {
  server = createServer((_q, r) => { r.statusCode = 404; r.end(); });
  aktarici = odaAktarici(server, { nabizMs: 60_000 });
  await new Promise<void>((r) => server!.listen(0, '127.0.0.1', () => r()));
  const adr = server.address();
  url = `http://127.0.0.1:${typeof adr === 'object' && adr ? adr.port : 0}`;
}

describe('ODA-7: internet bağdaştırıcısı', () => {
  it('büyük mesaj parçalanır ve birleşir; GM kopunca aynı kodla döner, oyuncu eksik olaylarla gelir', async () => {
    await sunucu();
    const gmSoketleri: NodeWS[] = [];
    const gm = () => internetBaglantisi({ url, gmAnahtari: 'a'.repeat(32), parcaAzami: 2000, soket: (u) => { const w = new NodeWS(u); gmSoketleri.push(w); return w as never; } });
    const oy = () => internetBaglantisi({ url, parcaAzami: 2000, soket: (u) => new NodeWS(u) as never });
    const oh: HostOlayi[] = [];
    const host = new OdaHost({ transport: gm(), kod: '135790', hostId: 'gm', surum: SURUM, rng: seeded(1), oda: ODA, olay: (e) => oh.push(e) });
    await host.baslat();
    expect(host.kod).toBe('135790');
    const a = new OdaIstemci({ transport: oy(), kod: '135790', istemciId: 'A', ad: 'Ada', surum: SURUM, yeniBaglanti: oy });
    const oa: IstemciOlayi[] = [];
    a.abone((o) => oa.push(o));
    await a.baglan();
    await kadar(() => a.rol === 'oyuncu');
    const uzun = 'ş'.repeat(450);
    for (let i = 0; i < 20; i++) host.ozelGonder('A', `${i}:${uzun}`);
    await kadar(() => a.ozelMesajlar.length === 20);
    expect(a.ozelMesajlar[19]!.metin).toBe(`19:${uzun}`);
    // Büyük oda özeti (≈ 8 000 karakter, parça 2 000) parçalı gider, oyuncuda birleşir.
    host.odaAyarla({ kurallarOzeti: Array.from({ length: 200 }, (_, i) => ({ id: `kural-${i}-${'x'.repeat(20)}`, value: true })) });
    await kadar(() => (a.oda?.kurallarOzeti.length ?? 0) === 200);

    gmSoketleri.at(-1)!.terminate();
    await kadar(() => oh.some((e) => e.tur === 'koptu'));
    await kadar(() => oa.some((o) => o.tur === 'baglanti' && o.d.tur === 'koptu'));
    await host.yenidenBaglan(gm());
    let ok = false;
    for (let i = 0; i < 20 && !ok; i++) { ok = await a.yenidenBaglan(); if (!ok) await bekle(20); }
    expect(ok).toBe(true);
    await kadar(() => host.uyeler.get('A')?.bagli === true);
    host.ozelGonder('A', 'döndün');
    await kadar(() => a.ozelMesajlar.at(-1)?.metin === 'döndün');
    await a.ayril();
    await host.kapat();
  });
});

describe('ODA-7: susturma (Play kullanıcı içeriği)', () => {
  it('GM susturunca yanıt alınmaz; oyuncu susturunca mesaj saklanmaz ama alındı gider', async () => {
    const hub = bellekHub();
    const host = new OdaHost({ transport: hub.baglanti(), kod: '555555', hostId: 'gm', surum: SURUM, rng: seeded(1), oda: ODA });
    await host.baslat();
    const a = new OdaIstemci({ transport: hub.baglanti(), kod: '555555', istemciId: 'A', ad: 'A', surum: SURUM });
    await a.baglan(); hub.bosalt();
    host.sustur('A', true);
    a.ozelYanit('rahatsız edici'); hub.bosalt();
    expect(host.mesajlar('A')).toEqual([]);
    expect(host.okunmamis('A')).toBe(0);
    host.sustur('A', false);
    a.ozelYanit('normal'); hub.bosalt();
    expect(host.mesajlar('A').map((m) => m.metin)).toEqual(['normal']);
    a.susturuldu = true;
    const k = host.ozelGonder('A', 'görünmez');
    hub.bosalt();
    expect(a.ozelMesajlar.filter((m) => m.yon === 'gm')).toEqual([]);
    expect(a.okunmamis).toBe(0);
    expect(host.mesajlar('A').find((m) => m.id === k!.id)?.alindi).toBe(true);
  });
});
