/**
 * Görev YUZEY-HEX-1: yüzey katmanı başarım ölçümü (K16A yöntemi: rAF kare süresi, gerçek tarayıcı).
 * Geliştirme sunucusunu kendisi açar, /onizleme-yuzey.html?harita=48x28 sayfasında 4 sn kare aralıklarını ölçer
 * (ortalama, p95), yüzey katmanındaki öğe sayısını sayar; ayrıca 4× CPU yavaşlatmasıyla (telefon kabası).
 *   node scripts/yuzey-olcum.mjs [--etiket önce|sonra] [--ekran <png>]  (--ekran: 13×9 vitrin ekran görüntüsü)
 * PowerShell'de de aynı komut. Sonuç ekrana ve isteğe bağlı JSON'a (--json <yol>).
 */
import { createServer } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs';

const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const etiket = arg('--etiket') ?? 'olcum';
const port = 5199;
const server = await createServer({ server: { port, strictPort: true }, logLevel: 'error' });
await server.listen();
const exe = process.env.PW_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const out = { etiket, olcumler: [] };
try {
  const ekran = arg('--ekran');
  if (ekran) {
    const p = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
    await p.goto(`http://localhost:${port}/onizleme-yuzey.html?anim=0`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    await p.locator('svg[data-yuzey-onizleme]').screenshot({ path: ekran });
    await p.close();
  }
  for (const [ad, throttle] of [['masaüstü', 1], ['telefon kabası (4× CPU)', 4]]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const cdp = await p.context().newCDPSession(p);
    if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
    await p.goto(`http://localhost:${port}/onizleme-yuzey.html?harita=48x28`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    const ilkMs = await p.evaluate(() => window.__yuzeyIlkMs ?? null);
    // Değişim: bir alev lekesi bir altıgen büyür (yalnız o lekenin maskesi yeniden hesaplanır).
    const degisMs = await p.evaluate(async () => { if (!window.__yuzeyDegistir) return null; window.__yuzeyDegistir(); await new Promise((r) => setTimeout(r, 300)); return window.__yuzeyDegisMs ?? null; });
    const r = await p.evaluate(() => new Promise((done) => {
      const ts = []; let last = performance.now(); const end = last + 4000;
      const tick = (t) => { ts.push(t - last); last = t; if (t < end) requestAnimationFrame(tick); else {
        const s = [...ts].sort((a, b) => a - b); const L = document.querySelector('.surface-layer');
        done({ kare: ts.length, ortMs: ts.reduce((a, b) => a + b, 0) / ts.length, p95Ms: s[Math.floor(s.length * 0.95)],
          oge: L ? L.querySelectorAll('*').length : 0, gorsel: L ? L.querySelectorAll('image').length : 0,
          desen: L ? L.querySelectorAll('pattern').length : 0, maske: L ? L.querySelectorAll('mask').length : 0 });
      } };
      requestAnimationFrame(tick);
    }));
    if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    out.olcumler.push({ ad, ilkCizimMs: ilkMs, degisimMs: degisMs, ...r });
    console.log(`${etiket} · ${ad}: ort ${r.ortMs.toFixed(1)} ms, p95 ${r.p95Ms.toFixed(1)} ms, ${r.kare} kare; öğe ${r.oge}, görsel ${r.gorsel}, desen ${r.desen}, maske ${r.maske}; ilk çizim ${ilkMs == null ? '—' : ilkMs.toFixed(0) + ' ms'}, tek alan değişimi ${degisMs == null ? '—' : degisMs.toFixed(0) + ' ms'}`);
    await p.close();
  }
} finally {
  await browser.close();
  await server.close();
}
const json = arg('--json');
if (json) fs.writeFileSync(json, JSON.stringify(out, null, 2) + '\n');
