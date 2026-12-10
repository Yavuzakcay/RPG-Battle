/**
 * Görev LAV-ANIM-1: lav katmanı başarım ölçümü (YUZEY-HEX-1 yöntemi: rAF kare aralığı, gerçek tarayıcı).
 * Geliştirme sunucusunu açar, /onizleme-lav.html?harita=<ad> sayfasında 4 sn kare aralıklarını ölçer (masaüstü ve 4× CPU
 * yavaşlatması = telefon kabası); animasyonsuz sayfayla karşılaştırır (lav katmanının kare başı ek maliyeti).
 *   node scripts/lav-olcum.mjs [--harita volkan-boss] [--ekran <klasör>] [--json <yol>]
 * --ekran: aynı haritanın önce (anim=0) / sonra ekran görüntüleri. Önce: npm run lav-maske -- --kaynak <v2 klasörü>.
 */
import { createServer } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const harita = arg('--harita') ?? 'volkan-boss';
const port = 5198;
const server = await createServer({ server: { port, strictPort: true }, logLevel: 'error' });
await server.listen();
const exe = process.env.PW_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const out = { harita, olcumler: [] };
const url = (q) => `http://localhost:${port}/onizleme-lav.html?harita=${harita}${q}`;
try {
  const ekran = arg('--ekran');
  if (ekran) {
    fs.mkdirSync(ekran, { recursive: true });
    for (const [ad, q] of [['once', '&anim=0'], ['sonra', '']]) {
      const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      await p.goto(url(q), { waitUntil: 'load', timeout: 90000 });
      await p.waitForSelector('[data-lava] canvas, #sahne img', { timeout: 60000 }); await p.waitForTimeout(3000);
      await p.locator('#sahne').screenshot({ path: path.join(ekran, `${harita}-${ad}.png`) });
      await p.close();
    }
  }
  for (const [ad, throttle] of [['masaüstü', 1], ['telefon kabası (4× CPU)', 4]]) {
    const row = { ad };
    for (const [k, q] of [['anim0', '&anim=0'], ['lav', '']]) {
      const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const cdp = await p.context().newCDPSession(p);
      if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
      await p.goto(url(q), { waitUntil: 'load', timeout: 90000 });
      await p.waitForTimeout(1500);
      await cdp.send('Performance.enable');
      const m0 = await cdp.send('Performance.getMetrics');
      const r = await p.evaluate(() => new Promise((done) => {
        const ts = []; let last = performance.now(); const end = last + 4000;
        const tick = (t) => { ts.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else {
          const s = [...ts].sort((a, b) => a - b);
          done({ kare: ts.length, ortMs: ts.reduce((a, b) => a + b, 0) / ts.length, p95Ms: s[Math.floor(s.length * 0.95)],
            oge: document.querySelectorAll('[data-lava] *').length });
        } };
        requestAnimationFrame(tick);
      }));
      const m1 = await cdp.send('Performance.getMetrics');
      const g = (m, n) => m.metrics.find((x) => x.name === n)?.value ?? 0;
      // Ana iş parçacığı meşguliyeti (script + stil + yerleşim + boya) kare başına.
      const busy = ['ScriptDuration', 'RecalcStyleDuration', 'LayoutDuration', 'TaskDuration'].map((n) => g(m1, n) - g(m0, n));
      row[k] = { ...r, fps: 1000 / r.ortMs, gorevMsKare: (busy[3] * 1000) / r.kare };
      if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await p.close();
    }
    out.olcumler.push(row);
    console.log(`${harita} · ${ad}: lav ${row.lav.fps.toFixed(1)} fps (ort ${row.lav.ortMs.toFixed(1)} ms, p95 ${row.lav.p95Ms.toFixed(1)} ms), ana iş ${row.lav.gorevMsKare.toFixed(2)} ms/kare, öğe ${row.lav.oge} · animasyonsuz ${row.anim0.fps.toFixed(1)} fps, ana iş ${row.anim0.gorevMsKare.toFixed(2)} ms/kare`);
  }
} finally {
  await browser.close();
  await server.close();
}
const json = arg('--json');
if (json) fs.writeFileSync(json, JSON.stringify(out, null, 2) + '\n');
