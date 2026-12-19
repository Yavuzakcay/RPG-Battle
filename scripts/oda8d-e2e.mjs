/**
 * Görev ODA-8d uçtan uca (npm test dışında): savaş sisi. Aynı tarayıcıda iki sekme: GM oda açar, oyuncu katılır ve
 * kopyalarını gönderir, savaş başlar. GM ≡ menüsünden "Sis"i açar: oyuncu sekmesinde bütün harita sisli, düşman jetonu
 * yok, partinin jetonları görünür. GM bir düşmanın üstüne fırçayla dokunur: oyuncuda o bölge açılır ve düşman görünür;
 * "Her yeri kapat" yeniden gizler. Oyuncuya giden sis iletisi yalnız açık altıgenleri taşır (istemci görünümü). Ekran
 * görüntüleri `--ekran` ile geçici klasöre (GM ve oyuncu; `docs/oda-8/sis.png` ikisinin yan yana birleşimi).
 *
 * Çalıştırma: `node scripts/oda8d-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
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
  // ---- savaş ve sis ----
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  await oy.click('[data-testid="oda-izle"]').catch(() => {});
  await oy.waitForSelector('[data-testid="battle-stage"]');
  const kimlikler = (p) => p.evaluate(() => [...new Set([...document.querySelectorAll('.token-hits [data-id]')].map((e) => e.getAttribute('data-id')))]);
  await oy.waitForFunction(() => document.querySelectorAll('.token-hits [data-id]').length > 0);
  const once = await kimlikler(oy);
  adim(`oyuncu savaşta ${once.length} jeton görüyor, sis yok`);
  if (await oy.locator('[data-testid="masa-sis"]').count()) throw new Error('sis açılmadan sis var');

  await gm.click('.hud-corner.tl > .hud-btn');
  await gm.click('[data-testid="masa-sis-menu"]');
  await gm.click('[data-testid="masa-sis-etkin"]');
  await oy.waitForSelector('[data-testid="masa-sis"]');
  const toplam = Number(await oy.locator('[data-testid="masa-sis"]').getAttribute('data-sisli'));
  const kapali = await kimlikler(oy);
  adim(`sis açıldı: oyuncuda ${toplam} altıgen sisli, ${kapali.length} jeton görünür`);
  if (kapali.length >= once.length) throw new Error('sisteki düşman oyuncuda görünüyor');
  const parti = new Set(kapali);
  const istemciSis = await oy.evaluate(async () => { const m = await import('/src/screens/odaCanli.ts'); return m.aktifIstemci()?.sis; });
  if (!istemciSis || Object.keys(istemciSis).sort().join() !== 'acik,haritaAnahtari,satir,sutun') throw new Error(`oyuncu görünümü: ${JSON.stringify(istemciSis)}`);
  adim('oyuncunun sis görünümü yalnız anahtar, boyut ve açık bit dizisi');

  // GM bir düşmanın üstüne fırçayla dokunur (GM her jetonu görür; kalem en üstte).
  const dusman = (await kimlikler(gm)).find((id) => !parti.has(id));
  if (!dusman) throw new Error('düşman yok');
  const kutu = await gm.locator(`.token-hits [data-id="${dusman}"]`).first().boundingBox();
  await gm.mouse.click(kutu.x + kutu.width / 2, kutu.y + kutu.height / 2);
  await oy.waitForFunction((id) => !!document.querySelector(`.token-hits [data-id="${id}"]`), dusman, { timeout: 15_000 });
  const acilan = Number(await oy.locator('[data-testid="masa-sis"]').getAttribute('data-sisli'));
  adim(`GM fırçayla açtı: oyuncuda ${toplam - acilan} altıgen açık, düşman ${dusman} görünür`);
  if (toplam - acilan < 1 || toplam - acilan > 7) throw new Error(`fırça ${toplam - acilan} altıgen açtı`);
  const gmSisli = Number(await gm.locator('[data-testid="masa-sis"]').getAttribute('data-sisli'));
  if (gmSisli !== acilan) throw new Error(`GM ${gmSisli}, oyuncu ${acilan}`);
  if (!(await gm.locator('[data-testid="masa-sis"].gm').count())) throw new Error('GM sisi yarı saydam değil');
  if (ekran) {
    await gm.mouse.move(640, 790); await oy.mouse.move(640, 790);
    await gm.waitForTimeout(300);
    await gm.bringToFront(); await gm.screenshot({ path: join(tmpdir(), 'sis-gm.png') });
    await oy.bringToFront(); await oy.screenshot({ path: join(tmpdir(), 'sis-oyuncu.png') });
    adim(`ekran görüntüleri ${join(tmpdir(), 'sis-gm.png')}, sis-oyuncu.png (docs/oda-8/sis.png: GM solda, oyuncu sağda yan yana)`);
  }
  await gm.click('[data-testid="masa-sis-hepsini-kapa"]');
  await oy.waitForFunction((id) => !document.querySelector(`.token-hits [data-id="${id}"]`), dusman, { timeout: 15_000 });
  adim('"Her yeri kapat": düşman yeniden gizli');
  await gm.click('[data-testid="masa-sis-etkin"]');
  await oy.waitForFunction(() => !document.querySelector('[data-testid="masa-sis"]'), null, { timeout: 15_000 });
  adim('sis kapatıldı: oyuncuda sis yok');
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8d savaş sisi');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
