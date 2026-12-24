/**
 * HIZALANMA-DUZENLE uçtan uca (npm test dışında): Game Master ve oyuncu ayrı sekmelerde ama ayrı depoyla (iki cihaz gibi;
 * BroadcastChannel aynı bağlamda çalıştığından oyuncunun karakter/oda anahtarları sayfa içinde önekle ayrılır). Odasız karakter
 * kaydırıcılı → kopya gönderilir, kilitli → bağlantı kesilir, kilit sürer → GM kopuk oyuncuyu odadan atar, odayı kapatıp yeniden
 * açar → oyuncu bağlanınca öğrenir, kilit açılır → yeniden katılır, kilitlenir → GM "Kampanyayı bitir" der, kilit açılır.
 *
 * Çalıştırma: `node scripts/hizalanma-duzenle-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: ekran ? 2 : 1 });
const hatalar = [];
const sayfa = async (ad) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  await p.addInitScript((on) => {
    const g = Storage.prototype.getItem, s = Storage.prototype.setItem, r = Storage.prototype.removeItem;
    const k = (o, x) => (o === localStorage ? `${on}:${x}` : x);
    Storage.prototype.getItem = function (x) { return g.call(this, k(this, x)); };
    Storage.prototype.setItem = function (x, v) { s.call(this, k(this, x), v); };
    Storage.prototype.removeItem = function (x) { r.call(this, k(this, x)); };
    for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${x}`, v);
  }, ad);
  await p.goto(url);
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };
let sonuc = 1, gm, oy;
try {
  gm = await sayfa('gm'); oy = await sayfa('oyuncu');
  await oy.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 1)));
  });
  await oy.reload();
  const odaAc = async () => { await gm.click('[data-testid="oda-cevrimici-ac"]'); await gm.waitForSelector('[data-testid="oda-kod"]'); return (await gm.locator('[data-testid="oda-kod"]').textContent()).trim(); };
  const katil = async (kod) => { await oy.goto(url); await oy.click('.home-card.join'); await oy.fill('[data-testid="oda-kod-gir"]', kod); await oy.click('[data-testid="oda-katil"]'); };
  /** Karakterlerim → Düzenle → son adım → Alignment katı: kaydırıcı sayısı. */
  const kaydirici = async (resim) => {
    await oy.goto(url);
    await oy.click('.home-card.player');
    await oy.getByRole('button', { name: 'Düzenle', exact: true }).first().click();
    await oy.locator('.wiz-step').last().click();
    const kat = oy.locator('details:has(.align-step)').last();
    await kat.waitFor();
    if (!(await kat.evaluate((d) => d.open))) await kat.locator('summary').first().click();
    await oy.locator('.align-axes > summary').first().click();
    if (ekran && resim) await oy.bringToFront().then(() => kat.screenshot({ path: join(ekran, `${resim}.png`) }));
    return oy.locator('.align-range').count();
  };

  bekle(await kaydirici('hizalanma-acik') === 12, 'odasız karakterde kaydırıcı yok');
  await oy.locator('.align-range').last().fill('55');
  await oy.getByRole('button', { name: 'Kaydet', exact: true }).first().click();
  await oy.waitForFunction(() => JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].hizalanma?.eksenler?.cesaret === 55);
  adim('odasız: cesaret 55 kaydedildi');

  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.click('[data-testid="kampanya-kat"] > summary');
  await gm.click('[data-testid="kampanya-baslat"]');
  await gm.waitForSelector('[data-testid="kampanya-bitir"]');
  let kod = await odaAc();
  if (await gm.locator('.oda-onay input').isChecked()) await gm.click('.oda-onay input');
  await katil(kod);
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await oy.waitForSelector('.oda-ready');
  await oy.waitForFunction(() => !!JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].uyelikler);
  await gm.waitForSelector('[data-testid="oda-at"]');
  if (ekran) { await gm.bringToFront(); await gm.locator('[data-testid="oda-cevrimici"]').screenshot({ path: join(ekran, 'odadan-at.png') }); }
  // Sayfa kapanır (kopma): kilit sürer.
  bekle(await kaydirici('hizalanma-kilitli') === 0 && await oy.locator('[data-testid="align-locked"]').count() > 0, 'üyeyken (kopuk) kilitli değil');
  adim('üye: bağlantı kopukken de kilitli');

  await gm.click('[data-testid="oda-at"]');
  await gm.waitForSelector('[data-testid="oda-atilan-bekleyen"]');
  bekle(await kaydirici() === 0, 'atıldığını öğrenmeden kilit açıldı');
  await gm.click('[data-testid="oda-cevrimici-kapat"]');
  await gm.waitForSelector('[data-testid="oda-cevrimici-ac"]');
  bekle(await gm.locator('[data-testid="oda-atilan-bekleyen"]').count() === 1, 'oda kapanınca atılanlar listesi kayboldu');
  kod = await odaAc();
  await katil(kod);
  await oy.locator('.oda-error', { hasText: 'odadan attı' }).waitFor();
  await gm.waitForSelector('[data-testid="oda-atilan-bekleyen"]', { state: 'detached' });
  bekle(await kaydirici() === 12, 'atılınca kilit açılmadı');
  adim('kopukken atıldı, oda yeniden açıldı: oyuncu bağlanınca öğrendi, kilit açıldı');

  await katil(kod);
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  bekle(await oy.locator('.oda-ready').count() === 0, 'atılan karakter kendiliğinden geri geldi');
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await oy.waitForFunction(() => !!JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].uyelikler);
  if (!(await gm.locator('[data-testid="kampanya-bitir"]').isVisible())) await gm.click('[data-testid="kampanya-kat"] > summary');
  await gm.click('[data-testid="kampanya-bitir"]');
  await oy.locator('.oda-error', { hasText: 'odadan attı' }).waitFor();
  bekle(await oy.evaluate(() => !JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].uyelikler), 'kampanya bitince kilit açılmadı');
  bekle(await gm.evaluate(() => { const o = JSON.parse(localStorage.getItem('rpg-battle-oda')); return !(o.odalar ?? o.list ?? o)[0].kampanyaId; }), 'oda kampanyaya bağlı kaldı');
  adim('yeniden katıldı ve kilitlendi; "Kampanyayı bitir" kilidi açtı');
  bekle(!hatalar.length, hatalar[0]);
  console.log('tamam: HIZALANMA-DUZENLE');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.stack ?? e).split('\n').slice(0, 6).join('\n')}`);
  if (process.env.HATA_EKRAN) for (const [n, p] of [['gm', gm], ['oy', oy]]) await p?.screenshot({ path: join(process.env.HATA_EKRAN, `hata-${n}.png`), fullPage: true }).catch(() => {});
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
