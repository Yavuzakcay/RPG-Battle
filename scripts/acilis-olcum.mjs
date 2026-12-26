/**
 * Görev HAFIF-ACILIS: ilk açılış ölçümü. Üretim derlemesini gzip ve aralık (Range) destekli küçük bir sunucudan açar; boş
 * önbellekle inen her dosyayı sırası, zamanı ve telden geçen baytıyla yazar, giriş menüsünün göründüğü anı ölçer.
 *
 * Çalıştırma: `npm run build`, sonra `node scripts/acilis-olcum.mjs [klasör] [--dil en] [--tema dark] [--liste]`.
 *  - inen: 12 sn boyunca inenler (hızlı ağ). Dokunuş yok, tarayıcı sesi engelliyor (telefon ve ilk ziyaret böyle).
 *  - yavaş 4G: 1,6 Mbit/s, 150 ms, işlemci 4 kat yavaş; ilk çizim ve giriş menüsü, üç koşunun ortancası.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { chromium } from 'playwright';

const arg = (ad) => { const i = process.argv.indexOf(ad); return i < 0 ? null : process.argv[i + 1]; };
const kok = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist');
const DIL = arg('--dil'), TEMA = arg('--tema') ?? 'light', LISTE = process.argv.includes('--liste');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const sikisik = new Map();

const sunucu = http.createServer((q, r) => {
  let yol = path.join(kok, decodeURIComponent(q.url.split('?')[0]));
  if (yol.endsWith(path.sep)) yol = path.join(yol, 'index.html');
  if (!yol.startsWith(kok) || !fs.existsSync(yol) || fs.statSync(yol).isDirectory()) { r.writeHead(404).end(); return; }
  const uz = path.extname(yol);
  const bas = { 'content-type': TIP[uz] ?? 'application/octet-stream', 'cache-control': 'max-age=3600', 'accept-ranges': 'bytes' };
  let veri = fs.readFileSync(yol);
  if (['.html', '.js', '.css', '.json'].includes(uz)) {
    if (!sikisik.has(yol)) sikisik.set(yol, zlib.gzipSync(veri));
    veri = sikisik.get(yol);
    r.writeHead(200, { ...bas, 'content-encoding': 'gzip', 'content-length': veri.length }).end(veri);
    return;
  }
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? '');
  if (m) {
    const a = Number(m[1]), b = Math.min(m[2] ? Number(m[2]) : veri.length - 1, veri.length - 1);
    r.writeHead(206, { ...bas, 'content-range': `bytes ${a}-${b}/${veri.length}`, 'content-length': b - a + 1 }).end(veri.subarray(a, b + 1));
    return;
  }
  r.writeHead(200, { ...bas, 'content-length': veri.length }).end(veri);
});
await new Promise((ok) => sunucu.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${sunucu.address().port}/`;
const tarayici = await chromium.launch({ ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), args: ['--autoplay-policy=user-gesture-required'] });

async function sayfaAc(boy, yavas) {
  const ctx = await tarayici.newContext({ viewport: boy, colorScheme: TEMA });
  if (DIL) await ctx.addInitScript((d) => localStorage.setItem('rpg-battle-lang', d), DIL);
  await ctx.addInitScript(() => {
    const bak = () => {
      const p = document.querySelector('.home2-panel');
      if (p && p.getBoundingClientRect().width > 0) { window.__menu = performance.now(); return; }
      requestAnimationFrame(bak);
    };
    requestAnimationFrame(bak);
  });
  const sayfa = await ctx.newPage();
  const cdp = await ctx.newCDPSession(sayfa);
  await cdp.send('Network.enable');
  if (yavas) {
    await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8, latency: 150 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  const istek = new Map();
  let ilk = 0;
  cdp.on('Network.requestWillBeSent', (e) => { ilk ||= e.timestamp; istek.set(e.requestId, { ad: e.request.url.replace(url, '') || 'index.html', t: Math.round((e.timestamp - ilk) * 1000), bayt: 0 }); });
  cdp.on('Network.dataReceived', (e) => { const x = istek.get(e.requestId); if (x) x.bayt += e.encodedDataLength; });
  cdp.on('Network.loadingFinished', (e) => { const x = istek.get(e.requestId); if (x) x.bayt = Math.max(x.bayt, e.encodedDataLength); });
  return { ctx, sayfa, istek };
}

const ortanca = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const sonuc = await Promise.all([['masaüstü', { width: 1280, height: 800 }], ['telefon', { width: 390, height: 844 }]].map(async ([ad, boy]) => {
  const { ctx, sayfa, istek } = await sayfaAc(boy, false);
  await sayfa.goto(url);
  await sayfa.waitForTimeout(12000);
  await ctx.close();
  return { ad, boy, liste: [...istek.values()].filter((x) => x.bayt > 0) };
}));
for (const s of sonuc) {
  console.log(`\n${s.ad}: ${(s.liste.reduce((n, x) => n + x.bayt, 0) / 1e6).toFixed(2)} MB, ${s.liste.length} dosya`);
  const l = LISTE ? s.liste : [...s.liste].sort((a, b) => b.bayt - a.bayt).slice(0, 8);
  l.forEach((x, i) => console.log(`${String(i + 1).padStart(3)}. ${String(x.t).padStart(6)} ms ${(x.bayt / 1000).toFixed(1).padStart(8)} kB  ${x.ad}`));
}
for (const s of sonuc) { // art arda: işlemci paylaşılmasın
  const cizim = [], menu = [];
  for (let i = 0; i < 3; i++) {
    const { ctx, sayfa } = await sayfaAc(s.boy, true);
    await sayfa.goto(url, { waitUntil: 'commit' });
    await sayfa.waitForFunction(() => window.__menu, null, { timeout: 60000 });
    await sayfa.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0, null, { timeout: 60000 });
    menu.push(await sayfa.evaluate(() => window.__menu));
    cizim.push(await sayfa.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0));
    await ctx.close();
  }
  console.log(`\n${s.ad}, yavaş 4G: ilk çizim ${Math.round(ortanca(cizim))} ms, giriş menüsü ${Math.round(ortanca(menu))} ms (koşular ${menu.map(Math.round).join(', ')})`);
}
await tarayici.close();
sunucu.close();
const js = fs.readdirSync(path.join(kok, 'assets')).filter((f) => /^index-.*\.js$/.test(f)).map((f) => [f, fs.statSync(path.join(kok, 'assets', f)).size]);
const ana = js.find(([f]) => fs.readFileSync(path.join(kok, 'index.html'), 'utf8').includes(f));
console.log(`\nana parça: ${ana ? (ana[1] / 1000).toFixed(2) : '?'} kB`);
