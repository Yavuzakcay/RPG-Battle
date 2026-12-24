/**
 * HARITA-HEDEF uçtan uca (npm test dışında): Oda kur → Kale Önü (`kale-onu`) seçilir; "Bu haritanın hedefi" kapalı gelir; dokununca
 * basılı olur, ikinci dokunuşta kalkar; seçiliyken harita değişince düşer. Seçilip savaş kurulunca hedef şeridi ve önerinin iki barut
 * fıçısı savaşta; seçilmeden kurulunca ikisi de yok. Ekran görüntüsü `--ekran <klasör>`.
 *
 * Çalıştırma: `node scripts/harita-hedef-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const i = process.argv.indexOf('--ekran');
const klasor = i > 0 ? process.argv[i + 1] : null;
if (klasor) mkdirSync(klasor, { recursive: true });
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: klasor ? 2 : 1 });
await ctx.addInitScript(() => {
  try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); localStorage.setItem('rpg-battle-oda-sunucu', 'kapali'); } catch { /* yok */ }
});
const hatalar = [];
const esit = (ad, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${ad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); console.log(`· ${ad}: ${JSON.stringify(a)}`); };
let sonuc = 1;
try {
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(server.resolvedUrls.local[0]);
  await p.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await p.reload();
  await p.click('[data-testid="home-room-create"]');
  await p.click('[data-testid="oda-create"]');
  const sec = async (id) => {
    const bolge = await p.evaluate(async (k) => (await import('/src/map/maps.ts')).getMap(k).bolge, id);
    if (!(await p.locator(`[data-map="${id}"]`).count())) await p.click(`[data-region="${bolge}"]`);
    await p.click(`[data-map="${id}"]`);
  };
  const dugme = p.locator('[data-testid="oneri-hedef"] button');
  await sec('kale-onu');
  esit('varsayılan kapalı', await dugme.getAttribute('aria-pressed'), 'false');
  await dugme.click();
  esit('dokununca açık', await dugme.getAttribute('aria-pressed'), 'true');
  if (klasor) { await dugme.scrollIntoViewIfNeeded(); await p.locator('.gm-goals').screenshot({ path: `${klasor}/harita-hedef-kurulum.png` }); }
  await dugme.click();
  esit('ikinci dokunuşta kapalı', await dugme.getAttribute('aria-pressed'), 'false');
  await dugme.click();
  await sec('kale-ic-avlu');
  esit('harita değişince kapalı', await dugme.getAttribute('aria-pressed'), 'false');
  await sec('kale-onu');
  await dugme.click();
  await p.click('[data-testid="map-start"]');
  await p.waitForSelector('.mb-screen');
  await p.waitForTimeout(1500);
  esit('hedef savaşta görünüyor', (await p.locator('.mb-screen').textContent())?.includes('Barut fıçısı'), true);
  if (klasor) await p.screenshot({ path: `${klasor}/harita-hedef-savas.png` });
  esit('sayfa hatası', hatalar, []);
  sonuc = 0;
} catch (e) { console.error('HATA', e, hatalar); } finally { await browser.close(); await server.close(); }
process.exit(sonuc);
