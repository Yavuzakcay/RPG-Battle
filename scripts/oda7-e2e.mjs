/**
 * Görev ODA-7 uçtan uca (npm test dışında): yerel `wrangler dev` (internet aktarıcısı, `oda-sunucu-cf/`) + Vite
 * geliştirme sunucusu + iki ayrı tarayıcı bağlamı (iki "cihaz"). İnternet aktarıcısı adresi `rpg-battle-oda-sunucu`
 * ayarıyla verilir (build'de `VITE_ODA_URL`). GM oda açar (8 karakter kod, İnternet), oyuncu kodu küçük harf ve tireyle
 * yazar, katılım onayı GM'de bekler; özel mesaj, oyuncu susturur (sonraki mesaj görünmez), Bildir; GM sayfayı yeniler:
 * oyuncu "Game Master bekleniyor" görür, oda aynı kod ve GM anahtarıyla geri açılır, oyuncu kendiliğinden döner. Tek
 * ekran görüntüsü `docs/oda-7/internet-oda.png` (`--ekran`).
 *
 * Çalıştırma (PowerShell):  node scripts/oda7-e2e.mjs --ekran   (Chromium yolu gerekirse $env:PW_CHROMIUM)
 * Canlı (dağıtılmış) aktarıcıyla, `data/oda-sunucu.json` adresi:  node scripts/oda7-e2e.mjs --canli
 * (başka adres: --url wss://…/oda). `--uyku <sn>` (canlıda varsayılan 90, yerelde 0): ilk mesajdan sonra yalnız
 * uygulamanın nabzı giderken beklenir, sonra iki yönde mesaj: Durable Object uyuyup uyandıktan sonra oda çalışıyor mu.
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const ekran = process.argv.includes('--ekran');
const adim = (s) => console.log(`· ${s}`);
const arg = (ad) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : undefined; };
const canli = process.argv.includes('--canli') || !!arg('--url');
const UYKU_SN = Number(arg('--uyku') ?? (canli ? 90 : 0));
let wrangler = null;
let ODA_URL = arg('--url') ?? (canli ? JSON.parse(readFileSync('data/oda-sunucu.json', 'utf8')).internet : null);
if (!ODA_URL) {
  const PORT = 8800 + Math.floor(Math.random() * 90);
  wrangler = spawn('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1'], { cwd: 'oda-sunucu-cf', stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  await new Promise((r, j) => {
    const t = setTimeout(() => j(new Error('wrangler dev açılmadı')), 90_000);
    const oku = (d) => { if (String(d).includes('Ready on')) { clearTimeout(t); r(); } };
    wrangler.stdout.on('data', oku); wrangler.stderr.on('data', oku);
    wrangler.on('exit', () => j(new Error('wrangler dev kapandı')));
  });
  ODA_URL = `ws://127.0.0.1:${PORT}/oda`;
}
adim(`${wrangler ? 'wrangler dev' : 'canlı aktarıcı'}: ${ODA_URL}`);
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
async function cihaz(ad) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(url).origin }).catch(() => {});
  await ctx.addInitScript((u) => {
    try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); localStorage.setItem('rpg-battle-oda-sunucu', u); } catch { /* yok */ }
  }, ODA_URL);
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  await p.goto(url);
  return p;
}
const metinVar = (p, sec, s, timeout = 30_000) => p.waitForFunction(([a, b]) => document.querySelector(a)?.textContent?.includes(b), [sec, s], { timeout });

let sonuc = 1;
try {
  const gm = await cihaz('gm');
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="map-region"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  await gm.waitForSelector('[data-testid="oda-kod"]');
  const kod = await gm.locator('[data-testid="oda-kod"]').getAttribute('data-kod');
  const gorunen = (await gm.locator('[data-testid="oda-kod"]').textContent())?.trim();
  const tur = await gm.locator('.oda-kod small').textContent();
  if (!/^[A-HJKMNP-Z2-9]{8}$/.test(kod ?? '') || gorunen !== `${kod.slice(0, 4)}-${kod.slice(4)}` || !tur?.includes('İnternet')) throw new Error(`kod/tür: ${kod} ${gorunen} ${tur}`);
  await gm.waitForSelector('[data-testid="oda-davet"]');
  adim(`GM internet odası açtı: ${gorunen} (${tur.trim()}), davet bağlantısı görünüyor`);

  const oy = await cihaz('oyuncu');
  await oy.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 1)));
  });
  await oy.reload();
  await oy.click('.home-card.join');
  await oy.fill('[data-testid="oda-kod-gir"]', `${kod.slice(0, 4).toLowerCase()}-${kod.slice(4).toLowerCase()}`);
  await oy.click('[data-testid="oda-katil"]');
  await metinVar(oy, '[data-testid="oda-lobi"]', 'onayı bekleniyor');
  await gm.waitForSelector('[data-testid="oda-katilim-istekleri"]');
  await gm.locator('[data-testid="oda-katilim-istekleri"] button.cta').click();
  await oy.waitForSelector('[data-testid="oda-kopya-gonder"]:not([disabled])');
  adim('oyuncu küçük harf + tireyle katıldı; katılım onayı GM\'de bekledi, kabul edildi');
  await oy.click('[data-testid="oda-kopya-gonder"]');
  await gm.waitForSelector('[data-testid="party-chip"] input:checked');

  await gm.click('[data-testid="oda-mesaj-uye"]');
  await gm.fill('[data-testid="oda-gm-mesaj"] input', 'Kuzey kapısı açık.');
  await gm.locator('[data-testid="oda-gm-mesaj"] button.cta').click();
  await metinVar(oy, '[data-testid="oda-oyuncu-mesaj"]', 'Kuzey kapısı');
  await metinVar(gm, '[data-testid="oda-gm-mesaj"]', '✓');
  adim('özel mesaj internet aktarıcısından geçti (✓)');
  if (UYKU_SN > 0) {
    adim(`${UYKU_SN} sn hiçbir şey yapılmadan bekleniyor (yalnız uygulamanın nabzı; Durable Object bu arada uyuyabilir)`);
    await gm.waitForTimeout(UYKU_SN * 1000);
    await gm.fill('[data-testid="oda-gm-mesaj"] input', 'Uyandın mı?');
    await gm.locator('[data-testid="oda-gm-mesaj"] button.cta').click();
    await metinVar(oy, '[data-testid="oda-oyuncu-mesaj"]', 'Uyandın mı?', 20_000);
    await gm.waitForFunction(() => document.querySelector('[data-testid="oda-gm-mesaj"] li:last-child')?.textContent?.includes('✓'), null, { timeout: 20_000 });
    if (await oy.evaluate(() => !!document.querySelector('[data-testid="oda-baglanti"]'))) throw new Error('beklemeden sonra oyuncu bağlantısı koptu');
    adim(`beklemeden sonra GM → oyuncu mesajı ve ✓ geldi; bağlantılar koptu mu: hayır`);
  }
  await oy.click('[data-testid="oda-sustur"]');
  const gmLi = await gm.locator('[data-testid="oda-gm-mesaj"] li').count();
  await gm.fill('[data-testid="oda-gm-mesaj"] input', 'Bunu görmemeli.');
  await gm.locator('[data-testid="oda-gm-mesaj"] button.cta').click();
  await gm.waitForFunction((n) => document.querySelectorAll('[data-testid="oda-gm-mesaj"] li').length === n + 1 && document.querySelector('[data-testid="oda-gm-mesaj"] li:last-child')?.textContent?.includes('✓'), gmLi);
  if (await oy.evaluate(() => document.querySelector('[data-testid="oda-oyuncu-mesaj"]')?.textContent?.includes('görmemeli'))) throw new Error('susturulan mesaj göründü');
  await oy.click('[data-testid="oda-bildir"]');
  await oy.waitForSelector('.oda-guvenlik [role="status"]');
  adim(`oyuncu susturdu (sonraki mesaj görünmedi), Bildir: "${(await oy.locator('.oda-guvenlik [role="status"]').textContent())?.trim()}"`);
  if (ekran) {
    mkdirSync('docs/oda-7', { recursive: true });
    await gm.locator('[data-testid="oda-cevrimici"]').screenshot({ path: 'docs/oda-7/internet-oda.png' });
    adim('ekran görüntüsü docs/oda-7/internet-oda.png');
  }

  // GM sayfayı yeniler: oyuncu GM'i bekler; oda aynı kod + GM anahtarıyla geri açılır.
  const odaId = await gm.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-oda-canli')).odaId);
  await gm.reload();
  await metinVar(oy, '[data-testid="oda-baglanti"]', 'Game Master bağlı değil', 45_000);
  adim('GM gitti: oyuncu "Game Master bağlı değil, bekleniyor" görüyor');
  const yeniKod = await gm.evaluate(async (id) => { const m = await import('/src/screens/odaCanli.ts'); const h = await m.hostDirilt(id); return h?.kod ?? null; }, odaId);
  if (yeniKod !== kod) throw new Error(`diriltilen kod farklı: ${yeniKod}`);
  await oy.waitForFunction(() => !document.querySelector('[data-testid="oda-baglanti"]'), null, { timeout: 45_000 });
  await gm.waitForFunction(async () => { const m = await import('/src/screens/odaCanli.ts'); const h = m.aktifHost(); return !!h && [...h.uyeler.values()].some((u) => u.bagli); }, null, { timeout: 30_000 });
  adim('oda aynı kodla geri açıldı (GM anahtarı), oyuncu kendiliğinden döndü');
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log(`tamam: ODA-7 internet odası (${wrangler ? 'wrangler dev' : 'canlı aktarıcı'})`);
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
  if (wrangler) { try { process.kill(-wrangler.pid); } catch { /* kapalı */ } }
}
process.exit(sonuc);
