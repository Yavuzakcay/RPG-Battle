/**
 * Görev ODA-7: internet aktarıcısı (`oda-sunucu-cf/`, Cloudflare Worker + Durable Object) uçtan uca, yerel `wrangler dev`
 * üstünde (npm test dışında). İki bölüm:
 *  A) Ham çerçeveler: 8 karakter kod, GM anahtarı (aynı kodu başka anahtar alamaz, 10 yanlışta kilit), nabız, host
 *     kopunca oyuncuya `host_gitti` ve kod ayrılı (oda_yok), aynı anahtarla geri alma, eski bağlantıyı devralma
 *     (`degisti`), açık kapanışta kodun boşalması, geçersiz kod, IP başına katılım hız sınırı.
 *  B) Gerçek `OdaHost`/`OdaIstemci` + `internetBaglantisi`: katılım onayı, kopya, savaş anlığı (parçalı), özel mesaj,
 *     susturma, GM'in ağı kopunca aynı kodla yeniden sahiplenme ve oyuncuların eksik olaylarla dönmesi.
 *
 * Çalıştırma (PowerShell):  npx vite-node scripts/oda-cf-e2e.ts
 * Hazır bir aktarıcıya karşı:  npx vite-node scripts/oda-cf-e2e.ts -- --url ws://127.0.0.1:8787/oda
 * (Dağıtılmış aktarıcıda hız sınırı adımı atlanır: `--hiz-yok`.)
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { loadClassData, loadMonsters, getMonster } from '../src/data';
import { demoCharacters } from '../src/screens/fixtures';
import { SCENARIOS, seeded } from '../src/sim/balance';
import { createMapBattle } from '../src/app/setup';
import { combatantFromMonster, combatantFromSheet } from '../src/battle';
import { dispatch } from '../src/ui/session';
import { characterProblems, type SavedCharacter } from '../src/rules/builder';
import { OdaHost, type HostOlayi } from '../src/room/host';
import { OdaIstemci, type IstemciOlayi } from '../src/room/client';
import { internetBaglantisi } from '../src/room/adapters/internet';
import { gmAnahtariUret, guvenliRng, internetKodUret } from '../src/room/code';
import type { SurumBilgisi } from '../src/room/protocol';
import { loadTrExtra } from '../src/i18n';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
const arg = (ad: string) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : undefined; };
const rng = guvenliRng();
const adim = (s: string) => console.log(`· ${s}`);
const uyku = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function bekle(kosul: () => boolean, ad: string, ms = 10_000): Promise<void> {
  const son = Date.now() + ms;
  while (!kosul()) { if (Date.now() > son) throw new Error(`zaman aşımı: ${ad}`); await uyku(50); }
}
function dogru(x: unknown, ad: string): void { if (!x) throw new Error(`başarısız: ${ad}`); }

// ---- aktarıcı ----
let wrangler: ChildProcess | null = null;
let URL_ODA = arg('--url');
if (!URL_ODA) {
  const port = 8700 + Math.floor(Math.random() * 90);
  wrangler = spawn('npx', ['wrangler', 'dev', '--port', String(port), '--ip', '127.0.0.1'], { cwd: 'oda-sunucu-cf', stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  await new Promise<void>((r, j) => {
    const t = setTimeout(() => j(new Error('wrangler dev açılmadı')), 90_000);
    const oku = (d: Buffer) => { if (String(d).includes('Ready on')) { clearTimeout(t); r(); } };
    wrangler!.stdout!.on('data', oku); wrangler!.stderr!.on('data', oku);
    wrangler!.on('exit', () => j(new Error('wrangler dev kapandı')));
  });
  URL_ODA = `ws://127.0.0.1:${port}/oda`;
}
adim(`aktarıcı: ${URL_ODA}`);

// ---- A) ham çerçeveler ----
interface Ham { ws: WebSocket; gelen: Array<Record<string, unknown>>; kapandi: boolean }
async function ham(kod: string): Promise<Ham> {
  const ws = new WebSocket(`${URL_ODA}?kod=${kod}`);
  const h: Ham = { ws, gelen: [], kapandi: false };
  ws.addEventListener('message', (e) => { try { h.gelen.push(JSON.parse(String(e.data)) as Record<string, unknown>); } catch { /* yok */ } });
  ws.addEventListener('close', () => { h.kapandi = true; });
  await new Promise<void>((r, j) => { ws.addEventListener('open', () => r()); ws.addEventListener('error', () => j(new Error('bağlanamadı'))); });
  return h;
}
const yolla = (h: Ham, x: unknown) => h.ws.send(JSON.stringify(x));
const geldi = (h: Ham, k: string) => h.gelen.some((f) => f.k === k);
async function hostKatil(kod: string, anahtar: string, id = 'gm'): Promise<Ham> {
  const h = await ham(kod);
  yolla(h, { k: 'katil', kod, uye: { istemciId: id, rol: 'host' }, gmAnahtar: anahtar });
  await bekle(() => geldi(h, 'bagli') || geldi(h, 'kod_dolu') || h.kapandi, 'host yanıtı');
  return h;
}
async function oyuncuKatil(kod: string, id: string): Promise<Ham> {
  const h = await ham(kod);
  yolla(h, { k: 'katil', kod, uye: { istemciId: id, rol: 'oyuncu' } });
  await bekle(() => geldi(h, 'bagli') || geldi(h, 'oda_yok') || geldi(h, 'hiz') || h.kapandi, 'oyuncu yanıtı');
  return h;
}

let sonuc = 1;
const acik: WebSocket[] = [];
try {
  const kod = internetKodUret(rng), A = gmAnahtariUret(rng), B = gmAnahtariUret(rng);
  dogru(/^[A-HJKMNP-Z2-9]{8}$/.test(kod), 'kod biçimi');
  const h1 = await hostKatil(kod, A); acik.push(h1.ws);
  dogru(geldi(h1, 'bagli'), `GM kodu aldı ${JSON.stringify(h1.gelen)}`);
  adim(`A1 GM ${kod} kodunu anahtarıyla aldı`);
  const sahte = await hostKatil(kod, B);
  dogru(geldi(sahte, 'kod_dolu'), 'başka anahtar kodu alamaz');
  adim('A2 başka anahtarla aynı kod: kod_dolu');
  const p1 = await oyuncuKatil(kod, 'P1'); acik.push(p1.ws);
  dogru(geldi(p1, 'bagli'), 'oyuncu aday bağlandı');
  yolla(p1, { k: 'z', m: { t: 'katil', istemciId: 'P1', ad: 'P' } });
  await bekle(() => h1.gelen.some((f) => f.k === 'z'), 'host katil zarfını aldı');
  const z = h1.gelen.find((f) => f.k === 'z')!.z as { kimden: string; bag?: string };
  dogru(z.kimden === 'P1' && !!z.bag, 'kimden aktarıcıdan, bag var');
  yolla(h1, { k: 'z', kime: 'P1', bag: z.bag, m: { t: 'kabul', anahtar: 'x' } });
  await bekle(() => p1.gelen.some((f) => f.k === 'z'), 'oyuncu kabulü aldı');
  adim('A3 oyuncu aday → host kabul → bağlı');
  yolla(p1, { k: 'p' });
  await bekle(() => geldi(p1, 'pp'), 'nabız');
  adim('A4 nabız {k:p} → {k:pp}');
  h1.ws.close(); // ağ koptu (ayril yok)
  await bekle(() => geldi(p1, 'host_gitti'), 'oyuncuya host_gitti');
  const p1b = await oyuncuKatil(kod, 'P1');
  dogru(geldi(p1b, 'oda_yok'), 'GM yokken oda_yok');
  const sahte2 = await hostKatil(kod, B);
  dogru(geldi(sahte2, 'kod_dolu'), 'GM yokken de kod ayrılı');
  adim('A5 GM koptu: oyuncuya host_gitti, kod GM anahtarına ayrılı (başkası alamaz)');
  const h2 = await hostKatil(kod, A); acik.push(h2.ws);
  dogru(geldi(h2, 'bagli'), 'aynı anahtarla geri alındı');
  const h3 = await hostKatil(kod, A); acik.push(h3.ws);
  dogru(geldi(h3, 'bagli'), 'devralma: yeni bağlantı bağlı');
  await bekle(() => geldi(h2, 'degisti'), 'eski host bağlantısı degisti');
  adim('A6 aynı anahtarla geri alma; açık eski bağlantıyı devralma (degisti)');
  yolla(h3, { k: 'ayril' });
  await bekle(() => h3.kapandi, 'host ayrıldı');
  await uyku(300);
  const hB = await hostKatil(kod, B); acik.push(hB.ws);
  dogru(geldi(hB, 'bagli'), 'açık kapanıştan sonra kod boş');
  adim('A7 GM odayı kapattı (ayril): kod hemen boşaldı');
  const gecersiz = await ham('ABC');
  await bekle(() => geldi(gecersiz, 'gecersiz') || gecersiz.kapandi, 'geçersiz kod');
  dogru(geldi(gecersiz, 'gecersiz'), 'geçersiz kod reddi');
  const kod2 = internetKodUret(rng), K = gmAnahtariUret(rng);
  const hk = await hostKatil(kod2, K); hk.ws.close();
  for (let i = 0; i < 10; i++) await hostKatil(kod2, gmAnahtariUret(rng));
  const kilit = await hostKatil(kod2, K);
  dogru(geldi(kilit, 'kod_dolu'), '10 yanlış anahtardan sonra kilit');
  adim('A8 geçersiz kod reddi; 10 yanlış GM anahtarı → kod 10 dk kilitli (doğru anahtar da)');
  hB.ws.close();
  for (const w of acik) { try { w.close(); } catch { /* yok */ } }

  // ---- B) gerçek host + istemciler ----
  const SURUM: SurumBilgisi = { protokol: 2, uygulama: 'oda7-e2e', kuralSurumu: 156 };
  const ODA = { ad: 'İnternet masası', gmAdi: 'GM', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
  const [C1, C2] = demoCharacters() as [SavedCharacter, SavedCharacter];
  const kodB = internetKodUret(rng), anahtar = gmAnahtariUret(rng);
  /** GM tarafı soketleri (ağ kopmasını taklit için). */
  const gmSoketleri: WebSocket[] = [];
  const gmBag = () => internetBaglantisi({ url: URL_ODA!, gmAnahtari: anahtar, parcaAzami: 5_000, soket: (u) => { const w = new WebSocket(u); gmSoketleri.push(w); return w as never; } });
  const oyBag = () => internetBaglantisi({ url: URL_ODA!, parcaAzami: 5_000 });
  const oh: HostOlayi[] = [];
  const host = new OdaHost({ transport: gmBag(), kod: kodB, hostId: 'gm-1', surum: SURUM, rng: seeded(1), oda: ODA, olay: (e) => oh.push(e), katilimOnayi: true, karakterSorunlari: (k) => characterProblems(k) });
  await host.baslat();
  adim(`B1 OdaHost internetten açıldı: ${kodB} (katılım onayı açık)`);
  const a = new OdaIstemci({ transport: oyBag(), kod: kodB, istemciId: 'A', ad: 'Ada', surum: SURUM, yeniBaglanti: oyBag });
  const oa: IstemciOlayi[] = [];
  a.abone((o) => oa.push(o));
  await a.baglan();
  await bekle(() => host.katilimIstekleri().length === 1, 'katılım isteği');
  dogru(!oa.some((o) => o.tur === 'kabul'), 'onaysız kabul yok');
  host.katilimKarar('A', true);
  await bekle(() => oa.some((o) => o.tur === 'kabul'), 'kabul');
  adim('B2 katılım onayı: istek GM\'de bekledi, kabulle girdi');
  a.karakterGonder(C1);
  await bekle(() => host.kopyalar().length === 1, 'kopya');
  const sc = SCENARIOS.find((x) => x.id === 'volkan-ejder')!;
  const party = [combatantFromSheet(C1.sheet, { id: 'pc1', ownerId: C1.id }), combatantFromSheet(C2.sheet, { id: 'pc2', ownerId: C2.id })];
  const foes = Object.entries(sc.enemies).flatMap(([id, n]) => Array.from({ length: n }, (_, k) => combatantFromMonster(getMonster(id), { id: `${id}-${k}` })));
  const s0 = createMapBattle([...party, ...foes], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, seeded(3));
  const oturum = dispatch(s0, { type: 'start_battle' }, seeded(4));
  host.yayinla(oturum.events);
  const boy = JSON.stringify(oturum.events).length;
  await bekle(() => !!a.durum && a.durum.round === oturum.state.round, 'anlık oyuncuda', 20_000);
  adim(`B3 savaş anlığı (${Math.round(boy / 1000)} k karakter, 5 k'lık parçalarla) oyuncuda`);
  host.ozelGonder('A', 'Gizli kapıyı yalnız sen gördün.');
  await bekle(() => a.ozelMesajlar.length === 1, 'özel mesaj');
  await bekle(() => host.mesajlar('A')[0]?.alindi === true, 'alındı');
  a.ozelYanit('Tamam, sessiz kalıyorum.');
  await bekle(() => host.mesajlar('A').length === 2, 'yanıt');
  host.sustur('A', true);
  a.ozelYanit('Susturulduktan sonra');
  await uyku(500);
  dogru(host.mesajlar('A').length === 2 && host.okunmamis('A') === 0, 'susturulan yanıt alınmadı');
  a.susturuldu = true;
  host.ozelGonder('A', 'Oyuncu susturdu');
  await bekle(() => host.mesajlar('A').at(-1)?.alindi === true, 'susturulmuşta da alındı');
  dogru(a.ozelMesajlar.filter((x) => x.yon === 'gm').length === 1, 'oyuncu susturunca mesaj saklanmadı');
  adim('B4 özel mesaj + ✓ + yanıt; GM susturunca yanıt düşer, oyuncu susturunca mesaj görünmez');
  // GM'in ağı koptu: soket kapanır, host aynı kod + anahtarla yeniden sahiplenir, oyuncu kendiliğinden döner.
  const seqOnce = host.seq;
  gmSoketleri.at(-1)!.close();
  await bekle(() => oh.some((e) => e.tur === 'koptu'), 'host koptu olayı');
  await bekle(() => oa.some((o) => o.tur === 'baglanti' && o.d.tur === 'koptu'), 'oyuncu koptu');
  await host.yenidenBaglan(gmBag());
  for (let i = 0; i < 20 && !(await a.yenidenBaglan()); i++) await uyku(500);
  await bekle(() => host.uyeler.get('A')?.bagli === true, 'oyuncu döndü');
  const sira = oturum.state.order[oturum.state.turnIndex] as string;
  const sonra = dispatch(oturum, { type: 'end_turn', actorId: sira }, seeded(5));
  dogru(!sonra.error, `tur bitti ${sonra.error ?? ''}`);
  host.yayinla(sonra.events);
  await bekle(() => a.sonrakiSeq === host.seq, 'eksik olaylar');
  dogru(host.seq > seqOnce, 'savaş sürdü');
  adim('B5 GM ağı koptu → aynı kodla yeniden sahiplendi; oyuncu anahtarıyla döndü, savaş kaldığı yerden');
  await a.ayril();
  await host.kapat('gm');
  adim('B6 GM odayı kapattı');
  if (!process.argv.includes('--hiz-yok') && wrangler) {
    let hiz = false;
    for (let i = 0; i < 70 && !hiz; i++) { const h = await oyuncuKatil(internetKodUret(rng), `x${i}`); hiz = geldi(h, 'hiz'); try { h.ws.close(); } catch { /* yok */ } }
    dogru(hiz, 'IP başına dakikada 60 katılım sınırı');
    adim('A9 IP başına katılım hız sınırı: 60/dk aşılınca hiz');
  }
  console.log('TAMAM: ODA-7 internet aktarıcısı uçtan uca');
  sonuc = 0;
} catch (e) {
  console.error(e);
} finally {
  if (wrangler?.pid) { try { process.kill(-wrangler.pid); } catch { /* kapalı */ } }
  process.exit(sonuc);
}
