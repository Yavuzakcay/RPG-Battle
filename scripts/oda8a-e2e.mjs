/**
 * Görev ODA-8a uçtan uca (npm test dışında): GM'in masa özeti. Aynı tarayıcıda iki sekme: GM oda açar, oyuncu katılır ve
 * iki karakterinin kopyasını gönderir; GM bir kopyanın durumunu değiştirir (hasar, harcanan yuva, Exhaustion). Lobide
 * "Masa özeti" iki satırı ve değerleri gösterir; savaş başlayınca ≡ menüsünden açılan pencere değerleri savaşçıdan
 * ("savaşta") gösterir; oyuncu sekmesinde masa özeti yoktur. Ekran görüntüleri `docs/oda-8/` (`--ekran`).
 *
 * Çalıştırma: `node scripts/oda8a-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const ekran = process.argv.includes('--ekran');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: ekran ? 2 : 1 });
await ctx.addInitScript(() => {
  try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); localStorage.setItem('rpg-battle-oda-sunucu', 'kapali'); } catch { /* yok */ }
});
const hatalar = [];
const sayfa = async (ad) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  return p;
};
const adim = (s) => console.log(`· ${s}`);
let sonuc = 1;
try {
  const gm = await sayfa('gm');
  await gm.goto(url);
  // Oyuncunun karakterleri (aynı tarayıcı: ortak localStorage; GM partisi yalnız gelen kopyalardan).
  await gm.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await gm.reload();
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="map-region"]');
  // Kurulumdaki yerel karakter işaretini kaldır: partide yalnız kopya olsun.
  for (let i = 0; i < 6 && await gm.locator('[data-testid="party-chip"] input:checked').count(); i++) await gm.locator('[data-testid="party-chip"] input:checked').first().uncheck();
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent())?.trim() ?? '';
  adim(`GM oda açtı, kod ${kod}`);
  if (!/^[1-9]\d{5}$/.test(kod)) throw new Error(`kod geçersiz: ${kod}`);

  const oy = await sayfa('oyuncu');
  await oy.goto(url);
  await oy.click('.home-card.join');
  await oy.fill('[data-testid="oda-kod-gir"]', kod);
  await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  // İki karakterin ikisi de gönderilir (gönderilen satırda düğme "geri al" olur; sıradaki ilk "gönder" düğmesi).
  for (let i = 1; i <= 2; i++) {
    await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
    await oy.waitForFunction((k) => document.querySelectorAll('.oda-ready').length >= k, i, { timeout: 30_000 });
  }
  await gm.waitForFunction(() => document.querySelector('[data-testid="oda-cevrimici"]')?.textContent?.includes('2 karakter kopyası'), null, { timeout: 30_000 })
    .catch(async () => { await gm.bringToFront(); await gm.screenshot({ path: '/tmp/claude-0/s/365779551034/scratchpad/gm.png' }); throw new Error('kopyalar GM\'e ulaşmadı'); });
  adim('oyuncu kodla katıldı, kopyaları gönderdi');
  // GM ilk kopyanın durumunu değiştirir (arayüzdeki yol sihirbaz; burada aynı host işlevi).
  await gm.evaluate(async () => {
    const m = await import('/src/screens/odaCanli.ts');
    const r = await import('/src/rules/characterRest.ts');
    const h = m.aktifHost();
    const { kopya } = h.kopyalar()[0];
    const full = r.fullStatus(kopya.sheet);
    const slots = [...full.slots]; if (slots[0]) slots[0] -= 1;
    const oda = JSON.parse(localStorage.getItem('rpg-battle-oda')).odalar.find((o) => o.kod === h.kod);
    const s = m.hostKopyaDuzenle(oda.id, { ...kopya, status: { ...full, hp: Math.max(1, Math.floor(full.hp / 3)), slots, exhaustion: 1 } });
    if (s !== 'tamam') throw new Error(`düzenleme: ${s}`);
  });
  await gm.click('[data-testid="masa-ozet-ac"] summary');
  await gm.waitForFunction(() => document.querySelectorAll('[data-testid="masa-ozet-satir"]').length >= 2, null, { timeout: 15_000 })
    .catch(async () => { await gm.bringToFront(); await gm.screenshot({ path: '/tmp/claude-0/s/365779551034/scratchpad/oda8a-hata.png' }); throw new Error(`masa özeti satırı: ${await gm.locator('[data-testid="masa-ozet-satir"]').count()}`); });
  const n = await gm.locator('[data-testid="masa-ozet-satir"]').count();
  adim(`lobide masa özeti: ${n} satır`);
  if (n < 1) throw new Error('masa özeti boş');
  if (!(await gm.locator('.masa-ozet-kart.dikkat').count())) throw new Error('hasarlı kopya vurgulanmadı');
  if (await oy.locator('[data-testid="masa-ozet"]').count()) throw new Error('oyuncuda masa özeti var');
  if (ekran) {
    mkdirSync('docs/oda-8', { recursive: true });
    await gm.bringToFront();
    // Panelin üstü görünür alanın başına; alttaki yapışkan kurulum çubuğu kartları örtmesin diye yalnız panel kırpılır.
    await gm.locator('[data-testid="masa-ozet-ac"]').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const kutu = await gm.locator('[data-testid="masa-ozet-ac"]').boundingBox();
    await gm.screenshot({ path: 'docs/oda-8/masa-ozeti-lobi.png', clip: { x: kutu.x, y: kutu.y, width: kutu.width, height: Math.min(kutu.height, 640) } });
    adim('ekran görüntüsü docs/oda-8/masa-ozeti-lobi.png');
  }
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await gm.click('.hud-corner.tl > .hud-btn');
  await gm.click('[data-testid="masa-ozet-menu"]');
  await gm.waitForSelector('.masa-ozet-pop [data-testid="masa-ozet-satir"]');
  const savasta = await gm.locator('.masa-ozet-pop .chip.on').count();
  adim(`savaş ekranında pencere açıldı, ${savasta} satır savaşçıdan`);
  if (savasta < 1) throw new Error('savaş değerleri yok');
  if (ekran) { await gm.mouse.move(400, 760); await gm.waitForTimeout(300); await gm.bringToFront(); await gm.screenshot({ path: 'docs/oda-8/masa-ozeti-savas.png' }); adim('ekran görüntüsü docs/oda-8/masa-ozeti-savas.png'); }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8a masa özeti');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
