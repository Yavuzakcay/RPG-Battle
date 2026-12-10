/**
 * Görev LAV-ANIM-1: lav animasyonunun uçtan uca denetimi, gerçek savaş ekranında (Lav Adaları `volkan`, Oda kur yolu,
 * kara-ekran ile aynı akış). Denetler: efekt açıkken lav tuvali var ve maskeyle çiziyor (boş değil, zamanla değişiyor);
 * efekt kapalıyken ve "hareketi azalt"ta tuval yok; masaüstü ve 4× CPU (telefon kabası) kare hızı ve ana iş.
 *   node scripts/lav-e2e.mjs [--harita volkan] [--ekran <png>]
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';

const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const mapId = arg('--harita') ?? 'volkan';
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

async function openBattle({ effects, reduce }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(90_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript((fx) => {
    try {
      localStorage.setItem('rpg-battle-effects', fx ? 'on' : 'off'); localStorage.setItem('rpg-battle-sprite-anim', 'on');
      localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off');
    } catch { /* yok */ }
  }, effects);
  await page.goto(url);
  await page.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await page.reload();
  await page.click('[data-testid="home-room-create"]');
  await page.click('[data-testid="oda-create"]');
  await page.waitForSelector('[data-testid="map-region"]');
  const chips = page.locator('[data-testid="party-chip"] input');
  for (let i = 0; i < Math.min(4, await chips.count()); i++) await chips.nth(i).check();
  for (const chip of await page.locator('[data-testid="map-region"]').all()) {
    if (await page.locator(`[data-map="${mapId}"]`).count()) break;
    await chip.click();
  }
  await page.click(`[data-map="${mapId}"]`);
  await page.click('[data-testid="map-start"]');
  await page.click('[data-testid="battle-start"]');
  await page.waitForSelector('[data-testid="battle-stage"]');
  await page.waitForTimeout(2500);
  return { ctx, page, errors };
}

const sample = (page) => page.evaluate(() => {
  const c = document.querySelector('canvas[data-lava]');
  if (!c) return null;
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let lit = 0, sum = 0;
  for (let i = 3; i < d.length; i += 4) { if (d[i] > 8) lit++; sum += d[i - 3] + d[i - 2]; }
  return { lit: lit / (d.length / 4), sum, w: c.width, h: c.height, blend: getComputedStyle(c).mixBlendMode, pe: getComputedStyle(c).pointerEvents };
});
const fps = (page) => page.evaluate(() => new Promise((done) => {
  const ts = []; let last = performance.now(); const end = last + 4000;
  const tick = (t) => { ts.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else done(1000 / (ts.reduce((a, b) => a + b, 0) / ts.length)); };
  requestAnimationFrame(tick);
}));

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'tamam' : 'HATA '}  ${msg}`); if (!cond) fail++; };
try {
  {
    const { ctx, page, errors } = await openBattle({ effects: true, reduce: false });
    const a = await sample(page);
    await page.waitForTimeout(1200);
    const b = await sample(page);
    ok(!!a, `lav tuvali var (${mapId})`);
    if (a && b) {
      ok(a.lit > 0.05 && a.lit < 0.95, `maskeyle çiziyor: dolu piksel %${(a.lit * 100).toFixed(1)} (${a.w}×${a.h})`);
      ok(a.sum !== b.sum, 'zamanla değişiyor (animasyon)');
      ok(a.blend === 'screen' && a.pe === 'none', `karışım ${a.blend}, işaretçi ${a.pe}`);
    }
    const order = await page.evaluate(() => {
      const c = document.querySelector('canvas[data-lava]'); const art = document.querySelector('.map-art'); const grid = document.querySelector('[data-testid="battle-stage"] svg');
      return { afterArt: !!(art && c && (art.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING)), beforeGrid: !!(grid && c && (c.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING)) };
    });
    ok(order.afterArt && order.beforeGrid, 'katman sırası: harita görselinin üstünde, ızgaranın altında');
    ok(errors.length === 0, `sayfa hatası yok${errors.length ? `: ${errors[0]}` : ''}`);
    const ekran = arg('--ekran');
    if (ekran) await page.locator('[data-testid="battle-stage"]').screenshot({ path: ekran });
    const f1 = await fps(page);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const f4 = await fps(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log(`ölçüm  savaş ekranı (${mapId}): masaüstü ${f1.toFixed(1)} fps, 4× CPU ${f4.toFixed(1)} fps`);
    await ctx.close();
  }
  {
    const { ctx, page } = await openBattle({ effects: false, reduce: false });
    ok(await page.locator('canvas[data-lava]').count() === 0, 'efekt kapalıyken lav tuvali yok');
    await ctx.close();
  }
  {
    const { ctx, page } = await openBattle({ effects: true, reduce: true });
    ok(await page.locator('canvas[data-lava]').count() === 0, 'hareketi azalt açıkken lav tuvali yok');
    await ctx.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(fail ? `${fail} denetim başarısız` : 'hepsi tamam');
process.exit(fail ? 1 : 0);
