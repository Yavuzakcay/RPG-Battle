/**
 * Görev DELTA-GORSEL: Delta jetonlarının kontrol görüntüsü (gerçek tarayıcı, Chromium; yalnız belge, oyuna girmez).
 * Üstte /onizleme-delta.html (`src/preview/deltaOnizleme.tsx`: savaş çizim yolu, 5 ft ve 3 ft ızgara), altta gerçek Dungeondex
 * vitrini (Canavarlar ▸ ara "Delta" ▸ dört kayıt). Çıktı: harita/belgeler/ejderha-kontrol/delta-v2.jpg.
 *   node scripts/delta-kontrol.mjs   (tarayıcı yolu `PW_CHROMIUM` ile)
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const OUT = 'harita/belgeler/ejderha-kontrol';
mkdirSync(OUT, { recursive: true });
const ADLAR = ['Deltadust', 'Deltashard', 'Deltalith', 'Deltatain'];
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hazir = async (page) => {
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 60_000 });
  await page.waitForLoadState('networkidle'); await page.waitForTimeout(600);
};
try {
  const p1 = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await p1.goto(`${url}onizleme-delta.html`);
  await p1.waitForSelector('[data-testid="delta"]'); await hazir(p1);
  const savas = await p1.screenshot({ type: 'png', fullPage: true });

  const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await p2.goto(url); await p2.waitForTimeout(6000); // açılış ekranı
  await p2.mouse.click(640, 400); await p2.waitForTimeout(800);
  await p2.getByRole('button', { name: /Dungeondex/ }).first().click();
  await p2.waitForTimeout(2500); await p2.mouse.click(640, 400); await p2.waitForTimeout(4000); // kapak
  await p2.getByRole('button', { name: /Canavarlar/ }).first().click(); await p2.waitForTimeout(1500);
  await p2.getByPlaceholder(/Ara/).fill('Delta'); await p2.waitForTimeout(1500);
  const vitrin = [];
  for (const ad of ADLAR) {
    await p2.getByText(ad, { exact: true }).first().click();
    await p2.waitForTimeout(1200); await hazir(p2);
    vitrin.push(await p2.locator('.ddk-frame').first().screenshot({ type: 'png' }));
    await p2.getByRole('button', { name: /Geri/ }).first().click(); await p2.waitForTimeout(1000);
  }
  const sm = await sharp(savas).metadata();
  const vs = await Promise.all(vitrin.map((b) => sharp(b).resize({ height: 300 }).png().toBuffer()));
  const vw = await Promise.all(vs.map(async (b) => (await sharp(b).metadata()).width));
  const W = Math.max(sm.width, vw.reduce((n, w) => n + w + 10, 0)), H = sm.height + 340;
  const comp = [{ input: savas, left: 0, top: 0 }]; let x = 0;
  vs.forEach((b, i) => { comp.push({ input: b, left: x, top: sm.height + 30 }); x += vw[i] + 10; });
  comp.push({ input: Buffer.from(`<svg width="${W}" height="30"><text x="12" y="21" font-size="16" font-family="sans-serif" fill="#ddd">Dungeondex vitrini: ${ADLAR.join(', ')}</text></svg>`), left: 0, top: sm.height });
  const yol = `${OUT}/delta-v2.jpg`;
  await sharp({ create: { width: W, height: H, channels: 3, background: '#1c1f26' } }).composite(comp).jpeg({ quality: 85 }).toFile(yol);
  console.log(yol, W, H);
} finally { await browser.close(); await server.close(); }
