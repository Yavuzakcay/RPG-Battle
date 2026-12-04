/**
 * Görev KESIM-VE-EKLEME F: yeni görsellerin temas sayfaları ve boss giriş kartının ekran görüntüleri (gerçek tarayıcı, Chromium).
 * Sayfa: /onizleme-boss-giris.html (`src/preview/bossGirisOnizleme.tsx`): `?v=temas&grup=gorsel|harita|malek|fuzyon&zemin=koyu|acik`
 * ve `?v=giris&kal=1` (Gonca-i Bükrek giriş kartı, 1280×720; açılış animasyonu bitince).
 *
 * Çalıştırma: `node scripts/kesim-temas.mjs [--cikti <klasör>] [--grup gorsel,harita,malek,fuzyon,giris]`
 * Çıktı (varsayılan): harita/belgeler/yeni-canavar-kontrol/temas/<grup>-<zemin>.jpg, giris.jpg. Tarayıcı yolu `PW_CHROMIUM` ile.
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = arg('--cikti', 'harita/belgeler/yeni-canavar-kontrol/temas');
const GRUPLAR = arg('--grup', 'gorsel,harita,malek,fuzyon,giris').split(',');
mkdirSync(OUT, { recursive: true });

const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['onizleme-boss-giris.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

/** Sayfadaki bütün görseller (HTML img ve SVG image) yüklenene dek bekle. */
async function gorsellerHazir(page) {
  await page.waitForFunction(() => {
    const imgs = [...document.images];
    const svg = [...document.querySelectorAll('image')];
    return imgs.length + svg.length > 0 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  }, null, { timeout: 60_000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);
}

try {
  for (const grup of GRUPLAR) {
    if (grup === 'giris') {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await page.goto(`${url}onizleme-boss-giris.html?v=giris&kal=1`);
      await page.waitForSelector('[data-testid="boss-intro"]');
      await gorsellerHazir(page);
      await page.waitForTimeout(3200); // açılış (0,45 sn), ad (0,95 sn) ve yakınlaşma (2,6 sn) biter
      const op = await page.evaluate(() => getComputedStyle(document.querySelector('.boss-intro')).opacity);
      const yol = path.join(OUT, 'giris.jpg');
      await page.screenshot({ path: yol, type: 'jpeg', quality: 85 });
      console.log(yol, 'opaklık', op);
      await page.close();
      continue;
    }
    for (const zemin of ['koyu', 'acik']) {
      const page = await browser.newPage({ viewport: { width: grup === 'malek' ? 1880 : 1600, height: 900 } });
      await page.goto(`${url}onizleme-boss-giris.html?v=temas&grup=${grup}&zemin=${zemin}`);
      await page.waitForSelector('[data-testid="temas"]');
      await gorsellerHazir(page);
      const yol = path.join(OUT, `${grup}-${zemin}.jpg`);
      await page.screenshot({ path: yol, type: 'jpeg', quality: 82, fullPage: true });
      console.log(yol);
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
