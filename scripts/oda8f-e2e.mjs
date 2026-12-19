/**
 * Görev ODA-8f (8f-1) uçtan uca (npm test dışında): kampanya ve cihaz kimliği. GM odada kampanya başlatır, odayı
 * çevrimiçi açar ve katılım onayını açar. Oyuncu (sekme 1) katılır: onay bekler, GM kabul eder; oyuncu bir karakter
 * kopyası gönderir. GM odayı kapatır (oturum biter) ve yeniden açar (yeni oturum). Oyuncu yeni sekmede (yeni istemci
 * kimliği, aynı cihaz) katılır: onaysız girer, kopyası kendiliğinden gelir. Başka cihaz (ayrı tarayıcı bağlamı) onay
 * bekler; GM onu reddeder. Kampanya katında 1 oyuncu ve 2 oturum. Ekran görüntüleri `--ekran` ile geçici klasöre (GM ve
 * oyuncu; `docs/oda-8/kampanya.png` ikisinin yan yana birleşimi).
 *
 * Çalıştırma: `node scripts/oda8f-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ekran = process.argv.includes('--ekran');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const baglam = async () => {
  const c = await browser.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: ekran ? 2 : 1 });
  await c.addInitScript(() => {
    try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); localStorage.setItem('rpg-battle-oda-sunucu', 'kapali'); } catch { /* yok */ }
  });
  return c;
};
const ctx = await baglam();
const hatalar = [];
const sayfa = async (c, ad) => {
  const p = await c.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const metinVar = (p, sec, m) => p.waitForFunction(([s, x]) => document.querySelector(s)?.textContent?.includes(x), [sec, m], { timeout: 30_000 });
let sonuc = 1;
try {
  const gm = await sayfa(ctx, 'gm');
  await gm.goto(url);
  await gm.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await gm.reload();
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="oda-cevrimici"]');
  await gm.click('[data-testid="kampanya-kat"] > summary');
  await gm.click('[data-testid="kampanya-baslat"]');
  await gm.waitForSelector('[data-testid="kampanya-oyuncular"]', { state: 'attached' });
  adim('GM kampanya başlattı');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent())?.trim() ?? '';
  if (!/^[1-9]\d{5}$/.test(kod)) throw new Error(`kod geçersiz: ${kod}`);
  if (!(await gm.locator('.oda-onay input').isChecked())) await gm.click('.oda-onay input');
  adim(`GM oda açtı (${kod}), katılım onayı açık`);

  const katil = async (p) => {
    await p.goto(url);
    await p.click('.home-card.join');
    await p.fill('[data-testid="oda-kod-gir"]', kod);
    await p.click('[data-testid="oda-katil"]');
  };
  // ---- oturum 1: yeni oyuncu onay bekler ----
  const oy1 = await sayfa(ctx, 'oyuncu-1');
  await katil(oy1);
  await gm.waitForSelector('[data-testid="oda-katilim-istekleri"]');
  await gm.locator('[data-testid="oda-katilim-istekleri"] .cta').first().click();
  await oy1.waitForSelector('[data-testid="oda-lobi"]');
  await oy1.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await metinVar(gm, '[data-testid="oda-cevrimici"]', '1 karakter kopyası');
  await gm.waitForFunction(() => document.querySelectorAll('[data-testid="kampanya-oyuncu"]').length === 1, null, { timeout: 15_000 });
  adim('oyuncu onayla girdi, kopya gönderdi; kampanyada 1 oyuncu');
  await gm.click('[data-testid="oda-cevrimici-kapat"]');
  await gm.waitForSelector('[data-testid="oda-cevrimici-ac"]');
  await oy1.close();
  adim('GM odayı kapattı (oturum 1 bitti)');

  // ---- oturum 2: aynı cihaz, yeni sekme: onaysız, kopya sürer ----
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  await gm.waitForSelector('[data-testid="oda-kod"]');
  const kod2 = (await gm.locator('[data-testid="oda-kod"]').textContent())?.trim() ?? '';
  if (kod2 !== kod) adim(`yeni kod ${kod2}`);
  if (!(await gm.locator('.oda-onay input').isChecked())) throw new Error('katılım onayı kapandı');
  const oy2 = await sayfa(ctx, 'oyuncu-2');
  await oy2.goto(url);
  await oy2.click('.home-card.join');
  await oy2.fill('[data-testid="oda-kod-gir"]', kod2);
  await oy2.click('[data-testid="oda-katil"]');
  await oy2.waitForSelector('[data-testid="oda-lobi"]');
  await oy2.waitForFunction(() => document.querySelectorAll('.oda-ready').length === 1, null, { timeout: 15_000 });
  if (await gm.locator('[data-testid="oda-katilim-istekleri"]').count()) throw new Error('bilinen oyuncu onay bekledi');
  await metinVar(gm, '[data-testid="oda-cevrimici"]', '★');
  await metinVar(gm, '[data-testid="oda-cevrimici"]', '1 karakter kopyası');
  adim('aynı cihaz yeni sekmede onaysız girdi, kopyası kaldığı yerden geldi');

  // ---- başka cihaz: onay bekler, GM reddeder ----
  const ctx2 = await baglam();
  const yabanci = await sayfa(ctx2, 'yabanci');
  await katil(yabanci);
  await gm.waitForSelector('[data-testid="oda-katilim-istekleri"]');
  await gm.locator('[data-testid="oda-katilim-istekleri"] .ghost').first().click();
  await yabanci.waitForSelector('.oda-error');
  // Reddedilen cihaz kendiliğinden yeniden bağlanıp isteği tekrarlamaz (yeniden bağlanma aralığı 4 sn).
  await gm.waitForTimeout(9000);
  if (await gm.locator('[data-testid="oda-katilim-istekleri"]').count()) throw new Error('reddedilen cihaz yeniden istek gönderdi');
  adim('başka cihaz onay bekledi, GM reddetti; yeniden istek yok');
  await gm.waitForFunction(() => document.querySelectorAll('[data-testid="kampanya-oturumlar"] li').length === 2, null, { timeout: 15_000 })
    .catch(async () => { await gm.click('[data-testid="kampanya-kat"] > summary'); await gm.click('[data-testid="kampanya-kat"] > summary'); await gm.waitForFunction(() => document.querySelectorAll('[data-testid="kampanya-oturumlar"] li').length === 2, null, { timeout: 15_000 }); });
  adim('kampanyada 2 oturum');
  if (ekran) {
    await oy2.click('[data-testid="kampanya-cihaz-kat"] > summary').catch(() => {});
    await gm.locator('[data-testid="oda-cevrimici"]').scrollIntoViewIfNeeded();
    await gm.bringToFront(); await gm.locator('[data-testid="oda-cevrimici"]').screenshot({ path: join(tmpdir(), 'kampanya-gm.png') });
    await oy2.bringToFront(); await oy2.screenshot({ path: join(tmpdir(), 'kampanya-oyuncu.png') });
    adim(`ekran görüntüleri ${join(tmpdir(), 'kampanya-gm.png')}, kampanya-oyuncu.png`);
  }
  await ctx2.close();
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8f kampanya ve cihaz kimliği');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  if (process.env.HATA_EKRAN) for (const [i, p] of ctx.pages().entries()) await p.screenshot({ path: join(process.env.HATA_EKRAN, `hata-${i}.png`) }).catch(() => {});
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
