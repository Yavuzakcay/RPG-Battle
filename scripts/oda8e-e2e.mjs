/**
 * Görev ODA-8e uçtan uca (npm test dışında): işaret ve çizim. Aynı tarayıcıda iki sekme: GM oda açar, oyuncu katılır ve
 * kopyalarını gönderir, savaş başlar. Oyuncu ≡ menüsünden "Çizim"i açar, haritaya bir çizgi çizer: GM'de de görünür.
 * Oyuncu işaret koyar: GM'de görünür. GM kendi çizgisini çizer; "Oyuncular çizebilir" kapalıyken oyuncunun kalemi
 * dokunuşu yakalamaz ve panel kilitli der; GM "Hepsini sil" ikisinden de siler. Ekran görüntüleri `--ekran` ile geçici
 * klasöre (GM ve oyuncu; `docs/oda-8/cizim.png` ikisinin yan yana birleşimi).
 *
 * Çalıştırma: `node scripts/oda8e-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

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
  // ---- savaş, işaret ve çizim ----
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  await oy.click('[data-testid="oda-izle"]').catch(() => {});
  await oy.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForFunction(() => document.querySelectorAll('.token-hits [data-id]').length > 0);
  const cizgi = (p) => p.evaluate(() => Number(document.querySelector('[data-testid="masa-cizim"]')?.getAttribute('data-cizgi') ?? 0));
  const ciz = async (p, x0, y0, dx, dy) => {
    await p.mouse.move(x0, y0); await p.mouse.down();
    for (let i = 1; i <= 12; i++) await p.mouse.move(x0 + (dx * i) / 12, y0 + Math.sin(i / 2) * dy);
    await p.mouse.up();
  };
  const sahne = await oy.locator('[data-testid="battle-stage"]').boundingBox();
  const cx = sahne.x + sahne.width / 2, cy = sahne.y + sahne.height / 2;

  await oy.click('.hud-corner.tl > .hud-btn');
  await oy.click('[data-testid="masa-cizim-menu"]');
  await oy.waitForSelector('[data-testid="masa-cizim-panel"]');
  await oy.click('[data-testid="masa-cizim-renk-3"]');
  await oy.click('[data-testid="masa-cizim-omur-savas"]');
  await ciz(oy, cx - 220, cy + 40, 260, 40);
  await gm.waitForFunction(() => Number(document.querySelector('[data-testid="masa-cizim"]')?.getAttribute('data-cizgi')) === 1, null, { timeout: 15_000 });
  adim('oyuncu çizdi: GM\'de 1 çizgi');
  await oy.waitForFunction(() => Number(document.querySelector('[data-testid="masa-cizim"]')?.getAttribute('data-cizgi')) === 1, null, { timeout: 10_000 })
    .catch(async () => { throw new Error(`oyuncu kendi çizgisini görmüyor: ${JSON.stringify(await oy.evaluate(async () => { const m = await import('/src/screens/odaCanli.ts'); const c = m.aktifIstemci(); return { n: c?.cizgiler.length, h: c?.cizimHaritasi }; }))}`); });

  await oy.click('[data-testid="masa-cizim-isaret"]');
  await oy.mouse.click(cx + 120, cy - 60);
  await gm.waitForSelector('[data-testid="masa-isaret"]', { timeout: 10_000 });
  adim('oyuncu işaret koydu: GM\'de görünür');

  await gm.click('.hud-corner.tl > .hud-btn');
  await gm.click('[data-testid="masa-cizim-menu"]');
  await gm.waitForSelector('[data-testid="masa-cizim-panel"]');
  await gm.click('[data-testid="masa-cizim-renk-5"]');
  await gm.click('[data-testid="masa-cizim-kalinlik-2"]');
  await ciz(gm, cx - 60, cy - 120, 220, 25);
  await oy.waitForFunction(() => Number(document.querySelector('[data-testid="masa-cizim"]')?.getAttribute('data-cizgi')) === 2, null, { timeout: 15_000 });
  adim('GM çizdi: oyuncuda 2 çizgi');
  if (ekran) {
    await gm.click('[data-testid="masa-cizim-isaret"]');
    await gm.mouse.click(cx + 120, cy - 60);
    await oy.waitForSelector('[data-testid="masa-isaret"]', { timeout: 10_000 });
    await gm.waitForTimeout(500);
    await gm.bringToFront(); await gm.screenshot({ path: join(tmpdir(), 'cizim-gm.png') });
    await oy.bringToFront(); await oy.screenshot({ path: join(tmpdir(), 'cizim-oyuncu.png') });
    adim(`ekran görüntüleri ${join(tmpdir(), 'cizim-gm.png')}, cizim-oyuncu.png (docs/oda-8/cizim.png: GM solda, oyuncu sağda yan yana)`);
  }

  await gm.click('[data-testid="masa-cizim-oyuncular"]');
  await oy.waitForSelector('[data-testid="masa-cizim-kapali"]', { timeout: 10_000 });
  if (await oy.locator('[data-testid="masa-cizim-kalem"]').count()) throw new Error('kilitliyken oyuncunun kalemi dokunuşu yakalıyor');
  adim('"Oyuncular çizebilir" kapalı: oyuncu paneli kilitli, kalem yok');
  await gm.click('[data-testid="masa-cizim-hepsi"]');
  await oy.waitForFunction(() => !document.querySelector('[data-testid="masa-cizim"]'), null, { timeout: 15_000 });
  if (await gm.locator('[data-testid="masa-cizim"]').count()) throw new Error('GM\'de çizgi kaldı');
  adim('"Hepsini sil": iki tarafta da çizgi yok');
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8e işaret ve çizim');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
