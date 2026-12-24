/**
 * Görev ILK-SAVAS uçtan uca (npm test dışında): yeni cihazda ana menü kartı → eğitim savaşı; betik yalnız parlayan öğeye
 * dokunarak altı adımı bitirir (parlayan yer gerçekten doğru ve erişilebilir), savaş sonuna dek oynar. Önce/sonra yerel depo aynı
 * (yalnız kart işareti); atlama ve Ayarlar'dan yeniden açma. Masaüstü ve telefon dikey. Ekran görüntüsü `--ekran <klasör>`.
 *
 * Çalıştırma: `node scripts/ilk-savas-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (k, m) => { if (!k) throw new Error(m); };
// `--animasyon`: zar animasyonu açık (gerçek süreye yakın alt sınır; yalnız dokunma süresi eksik).
const ANIM = process.argv.includes('--animasyon');
const AYAR = [['effects', 'off'], ['dice-anim', ANIM ? 'normal' : 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']];
/** Menü ve ses gibi eğitimle ilgisiz anahtarlar dışındaki yerel depo. */
const depo = (p) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => /save|characters|kesif|zar|dice-|boss|yolculuk|oda|ilk/.test(k)).sort()));
const dene = async (ad, viewport) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: ekran ? 2 : 1 });
  await ctx.addInitScript((a) => { for (const [k, v] of a) localStorage.setItem(`rpg-battle-${k}`, v); }, AYAR);
  const p = await ctx.newPage();
  p.setDefaultTimeout(40_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  const cek = async (n) => { if (ekran) await p.screenshot({ path: join(ekran, `ilk-${ad}-${n}.png`) }); };
  await p.goto(url);
  await p.waitForSelector('[data-testid="home-ilk-savas"]');
  await cek('menu');
  const once = await depo(p);
  await p.click('[data-testid="home-ilk-savas"]');
  await p.waitForSelector('[data-testid="egitim"]');
  const basla = Date.now();
  const gorulen = [];
  let son = '';
  let takili = 0;
  while (Date.now() - basla < (ANIM ? 90_000 : 40_000) && takili < (ANIM ? 100 : 25)) {
    const { adim, ipucu, xy } = await p.evaluate(() => {
      const e = document.querySelector('[data-testid="egitim"]');
      const css = [...document.querySelectorAll('.mb-screen > style, .mb-screen style')].map((x) => x.textContent).join('');
      const sec = /no-preference\) \{ (.*?) \{ animation/.exec(css)?.[1];
      const o = sec ? [...document.querySelectorAll(sec)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }) : null;
      let xy = null;
      if (o) { o.scrollIntoView?.({ block: 'nearest' }); const r = o.getBoundingClientRect(); xy = [r.left + r.width / 2, r.top + r.height / 2]; }
      return { adim: e?.dataset.adim, ipucu: e?.dataset.ipucu, xy, sec };
    });
    if (gorulen.at(-1) !== adim) { gorulen.push(adim); if (['yuru', 'saldir', 'bonus'].includes(adim)) await cek(adim); }
    if (adim === 'serbest' || adim === 'son') break;
    const iz = `${adim}:${ipucu}:${xy}`;
    if (xy) { await p.mouse.click(xy[0], xy[1]); if (iz !== son) await p.waitForTimeout(150); }
    takili = iz === son && ipucu !== 'dusman' ? takili + 1 : 0;
    son = iz;
    await p.waitForTimeout(150);
  }
  if (gorulen.at(-1) !== 'serbest' && gorulen.at(-1) !== 'son') await cek('hata');
  console.log(`· ${ad}: ${gorulen.join(' → ')} (${((Date.now() - basla) / 1000).toFixed(0)} sn, ${ANIM ? 'animasyonlu' : 'animasyonsuz'})`);
  const beklenen = ['yuru', 'saldir', 'bitir', 'buyu', 'bonus', 'bitir2', 'serbest'];
  // Şanslı zarla savaş erken bitebilir; o hâlde görülen adımlar yine sırayla olmalı.
  bekle(gorulen.at(-1) === 'son' ? gorulen.slice(0, -1).every((a, k) => a === beklenen[k]) : JSON.stringify(gorulen) === JSON.stringify(beklenen), `${ad}: adımlar ${gorulen.join(',')} (son ipucu ${son})`);
  const sonra = await depo(p);
  bekle(JSON.stringify(sonra) === JSON.stringify(once), `${ad}: depo değişti ${JSON.stringify(sonra).slice(0, 200)}`);
  await p.click(gorulen.at(-1) === 'son' ? '[data-testid="egitim"] button' : '[data-testid="egitim-atla"]');
  await p.waitForSelector('.home2-panel');
  bekle(await p.locator('[data-testid="home-ilk-savas"]').count() === 0, `${ad}: kart eğitimden sonra kalktı`);
  bekle(await p.locator('[data-testid="home-resume"]').count() === 0, `${ad}: kayıtlı savaş oluştu`);
  await p.locator('.home2-secondary .home-sec').last().click();
  await p.click('[data-testid="ayar-ilk-savas"]');
  await p.waitForSelector('[data-testid="egitim"][data-adim="yuru"]');
  // Savaş sonu: kahraman tur geçirir (düşman sırasında menü yok), düşman zarları hep yüksek; kahraman düşer ve "Yeniden dene" çıkar.
  await p.evaluate(() => { window.__zar = Math.random; Math.random = () => 0.97; });
  for (const t0 = Date.now(); Date.now() - t0 < 30_000 && await p.locator('[data-testid="egitim"][data-adim="son"]').count() === 0;) {
    await p.evaluate(() => { document.querySelector('.pt-handle[aria-expanded="false"]')?.click(); document.querySelector('.radial-btn[data-eylem="end"]')?.click(); });
    await p.waitForTimeout(60);
  }
  if (await p.locator('[data-testid="egitim"][data-adim="son"]').count() === 0) {
    await cek('hata');
    throw new Error(`${ad}: savaş bitmedi: ${await p.locator('[data-testid="egitim"]').getAttribute('data-ipucu')}, ${(await p.locator('.log-box li, .toast').allTextContents()).slice(-3).join(' | ')}`);
  }
  await p.evaluate(() => { Math.random = window.__zar; });
  await cek('son');
  if (await p.locator('[data-testid="egitim-tekrar"]').count()) await p.click('[data-testid="egitim-tekrar"]');
  else { await p.click('[data-testid="egitim-bitir"]'); await p.click('[data-testid="ayar-ilk-savas"]'); }
  await p.waitForSelector('[data-testid="egitim"][data-adim="yuru"]');
  await p.click('[data-testid="egitim-atla"]');
  await p.waitForSelector('[data-testid="ayar-ilk-savas"]');
  const enSon = await depo(p);
  delete enSon['rpg-battle-ilk-savas'];
  bekle(JSON.stringify(enSon) === JSON.stringify(once), `${ad}: son depo ${JSON.stringify(enSon).slice(0, 200)}`);
  console.log(`· ${ad}: depo aynı, kart kalktı, Ayarlar'dan yeniden açıldı, sonuna dek oynandı, yeniden başladı ve atlandı`);
  await ctx.close();
};
let sonuc = 1;
try {
  // İki ekran aynı anda (birbirinden bağımsız tarayıcı bağlamları).
  await Promise.all([dene('masaustu', { width: 1280, height: 800 }), dene('telefon', { width: 390, height: 844 })]);
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ILK-SAVAS');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n').slice(0, 6).join('\n')}`);
  for (const h of hatalar.slice(0, 3)) console.error(`  sayfa hatası ${h}`);
} finally { await browser.close(); await server.close(); }
process.exit(sonuc);
