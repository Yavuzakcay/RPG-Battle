/**
 * EFEKT-BAGLA-1: canavar efekt kontak görüntüsü (`onizleme-canavar-efekt.html`) → harita/belgeler/EFEKT-BAGLA-1/kontak.jpg.
 * Kullanım: node scripts/canavar-efekt-kontak.mjs [çıktı] ["cerbones:Crematorium Breath,…" ya da "?kume=kesim2" (EFEKT-KESIM-2, 11 efekt)]
 */
import { createServer } from 'vite';
import { chromium } from 'playwright';

const out = process.argv[2] ?? 'harita/belgeler/EFEKT-BAGLA-1/kontak.jpg';
const server = await createServer({ server: { port: 5299 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1960, height: 1220 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.log('HATA', e.message));
// Tek seferlik efektler sönme süresinde kaldırılmasın: uzun zamanlayıcılar çalışmaz (yalnız bu görüntüde).
await page.addInitScript(() => { const t = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms > 300 && ms < 20000 ? 0 : t(f, ms, ...a)); });
await page.goto(`${server.resolvedUrls.local[0]}onizleme-canavar-efekt.html${process.argv[3]?.startsWith('?') ? process.argv[3] : process.argv[3] ? `?eylem=${encodeURIComponent(process.argv[3])}` : ''}`, { waitUntil: 'load', timeout: 120000 });
await page.waitForSelector('[data-testid=kontak]', { timeout: 120000 });
await page.waitForTimeout(5000);
await page.locator('[data-testid=kontak]').screenshot({ path: out, type: 'jpeg', quality: 82 });
await browser.close();
await server.close();
console.log('yazıldı', out);
