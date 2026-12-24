/**
 * Görev TESLIM uçtan uca (npm test dışında): Game Master'ın karakteri ve odadaki oyuncunun kopyası üç düşmana karşı.
 * Düşmanın çekmecesinde "Teslim oldu" → onay → düşman sıradan çıkar, savaş sürer; "Kalan düşmanların hepsi" → savaş zaferle biter;
 * sonuç ekranında akıbet yalnız Game Master'a sorulur; "Bağışla" çıkışta iki karakterin de Mercy eksenini artırır (oyuncununki
 * kendi cihazında). İki tarayıcı sayfası ayrı cihaz gibi (depo anahtarları ayrı). Ekran görüntüsü `--ekran <klasör>`.
 *
 * Çalıştırma: `node scripts/teslim-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: ekran ? 2 : 1 });
const hatalar = [];
const sayfa = async (ad, sira) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  await p.addInitScript((on) => {
    const { getItem: g, setItem: s, removeItem: r } = Storage.prototype;
    const k = (o, x) => (o === localStorage ? `${on}:${x}` : x);
    Storage.prototype.getItem = function (x) { return g.call(this, k(this, x)); };
    Storage.prototype.setItem = function (x, v) { s.call(this, k(this, x), v); };
    Storage.prototype.removeItem = function (x) { r.call(this, k(this, x)); };
    for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${x}`, v);
  }, ad);
  await p.goto(url);
  await p.evaluate(async (n) => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(n, n + 1)));
  }, sira);
  await p.reload();
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };
const resim = async (p, ad) => { if (ekran) { await p.bringToFront(); await p.waitForTimeout(400); await p.screenshot({ path: join(ekran, `${ad}.png`) }); } };
const mercy = (p) => p.evaluate(() => { const h = JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].hizalanma; return { deger: h?.eksenler?.merhamet ?? 0, olay: (h?.gunluk ?? []).map((e) => e.olay) }; });
const DUSMAN = '.turn-strip [data-side="enemies"]';
const dusmanlar = (p) => p.locator(DUSMAN).count();
let sonuc = 1;
try {
  const gm = await sayfa('gm', 1), oy = await sayfa('oyuncu', 0);
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="map-region"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent()).trim();
  await oy.click('.home-card.join'); await oy.fill('[data-testid="oda-kod-gir"]', kod); await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await gm.waitForFunction(() => document.querySelectorAll('[data-testid="party-chip"]').length === 2);
  for (const c of await gm.locator('[data-testid="party-chip"] input').all()) await c.check();
  await gm.locator('.monster-row button[aria-label*="Wolf"]', { hasText: '+' }).first().click();
  const once = [await mercy(gm), await mercy(oy)];
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  const n = await dusmanlar(gm);
  adim(`savaş başladı: ${n} düşman`);
  bekle(n === 3, 'üç düşman gerekir');

  await gm.locator(DUSMAN).first().click();
  await gm.locator('[data-testid="teslim-satiri"]').waitFor();
  await resim(gm, 'teslim-cekmece');
  await gm.locator('[data-testid="teslim-satiri"] button').first().click();
  await resim(gm, 'teslim-onay');
  await gm.locator('[data-testid="teslim-onay"] button').first().click();
  bekle(await dusmanlar(gm) === n, 'vazgeçince düşman çıktı');
  await gm.locator(DUSMAN).first().click();
  await gm.locator('[data-testid="teslim-satiri"] button').first().click();
  await gm.locator('[data-testid="teslim-onay"] button').last().click();
  await gm.waitForFunction((k) => document.querySelectorAll('.turn-strip [data-side="enemies"]').length === k, n - 1);
  await oy.waitForFunction((k) => document.querySelectorAll('.turn-strip [data-side="enemies"]').length === k, n - 1);
  bekle(await gm.locator('.hud-banner.summary').count() === 0, 'savaş erken bitti');
  adim('tek düşman teslim oldu, iki ekranda da sıradan çıktı, savaş sürüyor');

  await gm.locator(DUSMAN).first().click();
  await gm.locator('[data-testid="teslim-satiri"] button').last().click();
  await gm.locator('[data-testid="teslim-onay"] button').last().click();
  await gm.locator('[data-testid="teslim-akibet"] button').first().waitFor();
  await oy.locator('.hud-banner.summary').waitFor();
  bekle(await oy.locator('[data-testid="teslim-akibet"] button').count() === 0, 'akıbet oyuncuya da soruluyor');
  await resim(gm, 'teslim-akibet');
  adim('kalan düşmanların hepsi teslim oldu, savaş bitti; akıbet yalnız Game Master\'a soruldu');

  await gm.locator('[data-testid="teslim-akibet"] button').first().click();
  await gm.locator('[data-testid="teslim-akibet"] b').waitFor();
  await oy.locator('[data-testid="teslim-akibet"] b').waitFor();
  await gm.locator('.hud-banner.summary .summary-head button').last().click();
  for (const [p, o] of [[gm, once[0]], [oy, once[1]]]) {
    await p.waitForFunction(() => (JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].hizalanma?.gunluk ?? []).some((e) => e.olay === 'merhamet'));
    const s = await mercy(p);
    bekle(s.deger > o.deger && s.olay.filter((x) => x === 'merhamet').length === 1, `Mercy yazılmadı: ${JSON.stringify([o, s])}`);
    adim(`Mercy ${o.deger} → ${s.deger}`);
  }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: TESLIM');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n').slice(0, 4).join('\n')}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally { await browser.close(); await server.close(); }
process.exit(sonuc);
