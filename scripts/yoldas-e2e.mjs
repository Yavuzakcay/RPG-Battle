/**
 * YOLDAS-SAVAS uçtan uca (npm test dışında): Game Master ve oyuncu ayrı sekmelerde, ayrı depoyla. Oyuncu kartında yoldaş ekler (arama, tür
 * süzgeci, ad, seçim) → odaya katılınca ekleme kapanır, Game Master verir → savaşta yoldaş haritada, turunu oyuncu cihazından "Yapay zekâ
 * oynasın" oynar (savaş sonu yazımı `src/room/masa/yoldasOda.test.ts`).
 *
 * Çalıştırma: `node scripts/yoldas-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: ekran ? 2 : 1 });
const hatalar = [];
const sayfa = async (ad) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  await p.addInitScript((on) => {
    const g = Storage.prototype.getItem, s = Storage.prototype.setItem, r = Storage.prototype.removeItem;
    const k = (o, x) => (o === localStorage ? `${on}:${x}` : x);
    Storage.prototype.getItem = function (x) { return g.call(this, k(this, x)); };
    Storage.prototype.setItem = function (x, v) { s.call(this, k(this, x), v); };
    Storage.prototype.removeItem = function (x) { r.call(this, k(this, x)); };
    for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['son-video', 'off']]) localStorage.setItem(`rpg-battle-${x}`, v);
  }, ad);
  await p.goto(url);
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };
let sonuc = 1, gm, oy;
const yoldaslar = (p, ad) => p.evaluate((a) => JSON.parse(localStorage.getItem('rpg-battle-characters')).find((c) => c.sheet.name === a)?.yoldaslar ?? [], ad);
const yoldasBekle = (p, ad, kosul) => p.waitForFunction(([a, k]) => {
  const l = JSON.parse(localStorage.getItem('rpg-battle-characters')).find((c) => c.sheet.name === a)?.yoldaslar ?? [];
  return l.some((y) => Object.entries(k).every(([x, v]) => (v === '*' ? y[x] !== undefined : y[x] === v)));
}, [ad, kosul]);
const liste = async (p) => { await p.goto(url); await p.click('.home-card.player'); };
const resim = async (p, ad) => { if (ekran) { await p.bringToFront(); await p.screenshot({ path: join(ekran, `${ad}.png`) }); } };
try {
  gm = await sayfa('gm'); oy = await sayfa('oyuncu');
  await oy.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  const ad = await oy.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].sheet.name);
  await liste(oy);
  const kart = oy.locator('.char-card', { hasText: ad });
  await kart.locator('[data-testid="yoldas-kati"] > summary').click();
  await kart.locator('[data-testid="yoldas-ekle"] > summary').click();
  await kart.locator('[data-testid="yoldas-tur-tas"]').click();
  bekle(await kart.locator('[data-testid="yoldas-aday"]').count() === 20, 'taş ejderha süzgeci 20 satır değil');
  await resim(oy, 'yoldas-ekle');
  await kart.locator('[data-testid="yoldas-tur-hepsi"]').click();
  await kart.locator('[data-testid="yoldas-ara"]').fill('brown bear');
  await kart.locator('[data-yoldas="brown-bear"]').click();
  await yoldasBekle(oy, ad, { canavar: 'brown-bear' });
  await kart.locator('.yoldas-ad').fill('Boz Ayı');
  await kart.locator('.yoldas-ad').blur();
  await yoldasBekle(oy, ad, { ad: 'Boz Ayı' });
  await kart.locator('[data-testid="yoldas-kati"] > summary', { hasText: 'savaşa: Boz Ayı' }).waitFor();
  adim('odasız: oyuncu arayıp ekledi, ad verdi, savaşa seçili');

  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  await gm.waitForSelector('[data-testid="oda-kod"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent()).trim();
  const katil = async () => { await oy.goto(url); await oy.click('.home-card.join'); await oy.fill('[data-testid="oda-kod-gir"]', kod); await oy.click('[data-testid="oda-katil"]'); await oy.waitForSelector('[data-testid="oda-lobi"]'); };
  await katil();
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await oy.waitForSelector('.oda-ready');
  await gm.locator('[data-testid="party-chip"]', { hasText: ad }).waitFor();
  await gm.click('[data-testid="gm-yoldas"] > summary');
  await gm.click('[data-testid="gm-yoldas-satir"] > summary');
  await gm.click('[data-testid="gm-yoldas"] [data-testid="yoldas-ekle"] > summary');
  await gm.fill('[data-testid="gm-yoldas"] [data-testid="yoldas-ara"]', 'gammatiny');
  await gm.click('[data-testid="gm-yoldas"] [data-yoldas="gamlet"]');
  await yoldasBekle(oy, ad, { canavar: 'gamlet' });
  await gm.locator('[data-testid="gm-yoldas"] [data-testid="yoldas-satir"]', { hasText: 'Gammatiny' }).locator('input[type="radio"]').check();
  await gm.locator('[data-testid="yoldas-uyari"]').first().waitFor();
  await gm.locator('[data-testid="gm-yoldas"]').scrollIntoViewIfNeeded();
  await resim(gm, 'yoldas-gm');
  adim('Game Master taş ejderha verdi, oyuncunun kaydına geçti; güçlü yoldaş uyarısı yalnız Game Master ekranında');
  await liste(oy);
  await kart.locator('[data-testid="yoldas-kati"] > summary').click();
  await kart.locator('[data-testid="yoldas-satir"]').first().waitFor();
  bekle(await kart.locator('[data-testid="yoldas-ekle"]').count() === 0, 'odadaki oyuncu yoldaş ekleyebiliyor');
  bekle(await kart.locator('[data-testid="yoldas-cikar"]').first().isDisabled(), 'odadaki oyuncu yoldaş çıkarabiliyor');
  await resim(oy, 'yoldas-odada');
  adim('odadaki oyuncuda ekleme ve çıkarma kapalı');
  await katil();
  await oy.waitForSelector('.oda-ready');

  await gm.locator('[data-testid="map-start"]').waitFor();
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  await oy.waitForSelector('[data-testid="battle-stage"]');
  const simdiki = (p) => p.locator('.turn-strip .strip-item.now').first().getAttribute('aria-label').catch(() => null);
  const degisti = (p, once) => p.waitForFunction((o) => document.querySelector('.turn-strip .strip-item.now')?.getAttribute('aria-label') !== o, once);
  for (let k = 0; k < 12 && !(await simdiki(gm))?.includes('Gammatiny'); k++) {
    const once = await simdiki(gm), dusman = gm.locator('.hud-btn.enemy-play');
    if (await dusman.count()) await dusman.first().click();
    else await gm.locator('.radial-btn', { hasText: 'Turu bitir' }).first().click();
    await degisti(gm, once);
  }
  const sira = await simdiki(gm);
  bekle(sira?.includes('Gammatiny'), `yoldaşın sırası gelmedi: ${sira}`);
  await oy.waitForFunction((x) => document.querySelector('.turn-strip .strip-item.now')?.getAttribute('aria-label') === x, sira);
  adim('savaş başladı, yoldaş sırada');
  await resim(oy, 'yoldas-savas');
  await oy.locator('.hud-btn.enemy-play').first().click();
  await degisti(oy, sira);
  await degisti(gm, sira);
  adim('yoldaşın turu oyuncu cihazından "Yapay zekâ oynasın" ile oynandı ve bitti');
  sonuc = 0;
} catch (e) {
  console.error(e);
  for (const [p, ad] of [[gm, 'gm'], [oy, 'oyuncu']]) if (p && ekran) await p.screenshot({ path: join(ekran, `hata-${ad}.png`) }).catch(() => {});
} finally {
  if (hatalar.length) { console.error('sayfa hataları:', hatalar); sonuc = 1; }
  await browser.close();
  await server.close();
  process.exit(sonuc);
}
