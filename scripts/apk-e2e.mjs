/**
 * Görev APK-SERUVEN-GIZLE uçtan uca (npm test dışında): derlenmiş APK paketinde (`npm run build:apk` → dist-apk/) temel akış.
 * `vite preview` dist-apk/'i sunar (oda aktarıcısı eklentisiyle); Chromium ile:
 *  1. Giriş ekranında Serüven ve Yolculuk kartı yok; cihaz kaydında `seruvenMenu`/`yolculuk` açık olsa da yok.
 *  2. Ayarlar ▸ Geliştirici'de Serüven/Yolculuk anahtarları ve görsel galeri düğmesi yok.
 *  3. `#dunya` ve `#galeri` adresleri giriş ekranını açar (Dünya haritası, galeri yok).
 *  4. Dungeondex açılır; karakter sihirbazı (Yeni karakter) açılır.
 *     Görev AKIN: Akın kartı var, tek dokunuşla savaş açılır.
 *  5. Oda kur → Game Master kurulumu → savaş başlar (sahne çizilir); oda çevrimiçi açılır, ikinci sekme katılır (lobi).
 *  6. Görev APK-BOYUT: menü ve savaş sonu videolarının mp4'ü sunulur, webm yedeği pakette yok; görsellere 404 yok.
 * Bütün akışta sayfa hatası, 404 ya da hariç tutulan yola (data/apk-haric.json) istek olursa başarısız.
 *
 * Çalıştırma: `npm run build:apk` sonra `node scripts/apk-e2e.mjs [--ekran]` (PW_CHROMIUM tarayıcı yolu).
 * Örnek karakterler arayüzde yok: test fikstürü vite-node ile JSON'a yazılır, sayfaya önceden konur.
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ekran = process.argv.includes('--ekran');
if (!existsSync('dist-apk/index.html')) { console.error('apk-e2e: dist-apk/ yok (önce npm run build:apk).'); process.exit(1); }
const { haric } = JSON.parse(readFileSync('data/apk-haric.json', 'utf8'));

// Örnek karakterler (src/screens/fixtures.ts) → geçici JSON.
const tmp = path.join(os.tmpdir(), `apk-e2e-karakter-${process.pid}.json`);
const tmpTs = path.join(process.cwd(), `scripts/.apk-e2e-${process.pid}.ts`);
writeFileSync(tmpTs, `import { writeFileSync } from 'node:fs';\nimport { demoCharacters } from '../src/screens/fixtures';\nwriteFileSync(${JSON.stringify(tmp)}, JSON.stringify(demoCharacters()));\n`);
try { execSync(`npx vite-node ${tmpTs}`, { stdio: 'inherit' }); } finally { execSync(`rm -f ${tmpTs}`); }
const karakterler = readFileSync(tmp, 'utf8');

const server = await preview({ mode: 'apk', build: { outDir: 'dist-apk' }, preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: ekran ? 2 : 1 });
await ctx.addInitScript((chars) => {
  try {
    localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off');
    localStorage.setItem('rpg-battle-oda-sunucu', 'kapali');
    // Web sürümünden kalmış gibi: Serüven ve Yolculuk anahtarları açık (APK'da okunmamalı).
    localStorage.setItem('rpg-battle-deneysel', JSON.stringify({ seruvenMenu: true, yolculuk: true }));
    if (!localStorage.getItem('rpg-battle-characters')) localStorage.setItem('rpg-battle-characters', chars);
  } catch { /* yok */ }
}, karakterler);
const hatalar = [];
const sayfa = async (ad) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('response', (r) => {
    const u = new URL(r.url());
    if (r.status() >= 400 && u.origin === new URL(url).origin && !u.pathname.startsWith('/oda')) hatalar.push(`${ad}: ${r.status()} ${u.pathname}`);
  });
  p.on('request', (q) => {
    const yol = new URL(q.url()).pathname.slice(1);
    if (haric.some((h) => yol.startsWith(`${h.yol}/`))) hatalar.push(`${ad}: hariç tutulan yola istek ${yol}`);
  });
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const yok = async (p, sec, ne) => { if (await p.locator(sec).count()) throw new Error(`${ne} görünüyor`); };
let sonuc = 1;
try {
  const p = await sayfa('gm');
  await p.goto(url);
  await p.waitForSelector('[data-testid="home-room-create"]');
  await yok(p, '.home-card.seruven', 'Serüven kartı');
  await yok(p, '.home-card.journey', 'Yolculuk kartı');
  adim('giriş ekranı: Serüven ve Yolculuk kartı yok (anahtarlar kayıtta açık)');
  if (ekran) { mkdirSync('docs/apk', { recursive: true }); await p.screenshot({ path: 'docs/apk/giris.png' }); }

  await p.click('.home-sec:has-text("Ayarlar")');
  await p.waitForSelector('.settings-dev');
  await p.locator('.settings-dev summary').first().click().catch(() => {});
  const dev = (await p.locator('.settings-dev').innerText()).toLowerCase();
  if (dev.includes('serüven') || dev.includes('yolculuk') || dev.includes('galeri')) throw new Error(`Ayarlar ▸ Geliştirici'de Serüven/Yolculuk/galeri var: ${dev.slice(0, 200)}`);
  adim('Ayarlar ▸ Geliştirici: Serüven, Yolculuk ve galeri yok');

  for (const h of ['#dunya', '#galeri']) {
    await p.goto('about:blank');
    await p.goto(`${url}${h}`); // Tam yükleme (yalnız hash değişimi sayfayı yeniden açmaz; #dunya açılışta okunur).
    await p.waitForSelector('[data-testid="home-room-create"]');
    await yok(p, '.world-viewer, .wmv, .galeri', `${h} sayfası`);
  }
  adim('#dunya ve #galeri giriş ekranını açıyor');

  await p.goto(url);
  await p.click('[data-testid="home-dex"]');
  // Kapak (DD-Kitap): dokununca açılır; sonra içindekiler (kategori düğmeleri).
  await p.waitForSelector('[data-testid="dex-cover"], [data-testid^="dex-cat-"]', { state: 'attached' });
  if (await p.locator('[data-testid="dex-cover"]').count()) await p.click('[data-testid="dex-cover"]');
  await p.waitForSelector('[data-testid^="dex-cat-"]', { state: 'attached' });
  await p.click('[data-testid="dex-cat-canavar"], [data-testid^="dex-cat-"] >> nth=0');
  await p.waitForSelector('.dex-row', { state: 'attached' });
  adim('Dungeondex açıldı');

  // Görev AKIN: savaş zinciri APK'da açık (SERUVEN_AVAILABLE'a bağlı değil); savaş görselleri de pakette (404 sayılır).
  await p.goto(url);
  await p.click('[data-testid="home-akin"]');
  await p.click('[data-testid="akin-basla"]:not([disabled])');
  await p.waitForSelector('[data-testid="battle-stage"]');
  await p.waitForSelector('.strip-item.now');
  adim('Akın: tek dokunuşla savaş açıldı');

  // Videolar: APK'da yalnız mp4 (apk-sikistir `sil` webm yedeğini çıkarır; <source> sırasında mp4 önce, Android WebView H.264
  // oynatır). Playwright'ın Chromium'u H.264 oynatamaz: oynatma değil, mp4'ün sunulduğu ve webm'in pakette olmadığı denetlenir.
  const videolar = ['son', 'acilis'].flatMap((d) => (existsSync(`dist-apk/${d}`) ? readdirSync(`dist-apk/${d}`).filter((f) => /\.(mp4|webm)$/.test(f)).map((f) => `${d}/${f}`) : []));
  if (videolar.some((f) => f.endsWith('.webm'))) throw new Error(`APK'da webm kaldı: ${videolar.filter((f) => f.endsWith('.webm')).join(', ')}`);
  for (const f of videolar) {
    const r = await p.evaluate(async (a) => { const y = await fetch(`/${a}`); return { st: y.status, tur: y.headers.get('content-type') ?? '', bayt: (await y.arrayBuffer()).byteLength }; }, f);
    if (r.st !== 200 || !r.tur.includes('mp4') || r.bayt < 1000) throw new Error(`video ${f}: ${JSON.stringify(r)}`);
  }
  if (videolar.length < 8) throw new Error(`mp4 eksik: ${videolar.join(', ')}`);
  adim(`videolar: ${videolar.length} mp4 sunuluyor, webm yedeği yok`);

  await p.goto(url);
  await p.click('.home-card.player');
  await p.click('button:has-text("Yeni karakter")');
  await p.click('[data-testid="hazir-karakter"]');
  await p.waitForSelector('[data-hazir]');
  await p.goBack();
  await p.click('[data-testid="sifirdan"]');
  await p.waitForSelector('.quick-top', { state: 'attached' });
  adim('karakter sihirbazı açıldı');

  await p.goto(url);
  await p.click('[data-testid="home-room-create"]');
  await p.click('[data-testid="oda-create"]');
  await p.waitForSelector('[data-testid="map-region"]');
  const chips = p.locator('[data-testid="party-chip"] input');
  for (let i = 0; i < Math.min(4, await chips.count()); i++) await chips.nth(i).check();
  await p.click('[data-testid="oda-cevrimici-ac"]');
  const kod = (await p.locator('[data-testid="oda-kod"]').textContent())?.trim() ?? '';
  if (!kod) throw new Error('oda kodu yok');
  const oy = await sayfa('oyuncu');
  await oy.goto(url);
  await oy.click('.home-card.join');
  await oy.fill('[data-testid="oda-kod-gir"]', kod);
  await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  adim(`çevrimiçi oda ${kod}: oyuncu katıldı`);

  await p.bringToFront();
  await p.click('[data-testid="map-start"]');
  await p.click('[data-testid="battle-start"]');
  await p.waitForSelector('[data-testid="battle-stage"]');
  adim('Game Master kurulumu → savaş başladı');
  if (ekran) await p.screenshot({ path: 'docs/apk/savas.png' });
  await p.waitForTimeout(1500);

  if (hatalar.length) throw new Error(hatalar.join('\n'));
  console.log('tamam: APK temel akışı');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e)}`);
  for (const h of hatalar) console.error(`  ${h}`);
} finally {
  await browser.close();
  await server.close();
  execSync(`rm -f ${tmp}`);
}
process.exit(sonuc);
