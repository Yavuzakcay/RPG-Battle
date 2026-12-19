/**
 * Görev ODA-8c uçtan uca (npm test dışında): ortak zar günlüğü, aynı tarayıcıda iki sekme. GM oda açar, oyuncu kodla
 * katılır. Lobide oyuncu açık zar atar (GM görür, sonuç iki sekmede aynı), oyuncunun gizli zarını GM görür, GM'in gizli
 * zarını oyuncu görmez; hatalı ifade uyarı verir. Savaşta iki sekmede 🎲 düğmesi üstte; oyuncunun hızlı d20'si GM'in
 * düğmesinde "yeni" sayısı olur. Tek ekran görüntüsü `docs/oda-8/zar-gunlugu.png` (`--ekran`).
 *
 * Çalıştırma: `node scripts/oda8c-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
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
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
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
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 1)));
  });
  await gm.reload();
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="map-region"]');
  // Kurulumdaki yerel karakter işaretini kaldır: partide yalnız kopya olsun.
  for (const c of await gm.locator('[data-testid="party-chip"] input:checked').all()) await c.uncheck();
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
  await oy.click('[data-testid="oda-kopya-gonder"]');
  adim('oyuncu kodla katıldı, karakter kopyası gönderdi');
  await gm.waitForFunction(() => document.querySelector('[data-testid="oda-cevrimici"]')?.textContent?.includes('1'));
  await gm.waitForSelector('[data-testid="party-chip"] input:checked');
  adim('GM partisinde kopya işaretli');

  // ---- lobide zar günlüğü ----
  for (const p of [gm, oy]) await p.locator('[data-testid="masa-zar-kat"] > summary').click();
  const zarAt = async (p, ifade, etiket, gizli) => {
    const kok = p.locator('[data-testid="masa-zar-kat"] [data-testid="masa-zar"]');
    await kok.locator(`[data-testid="masa-zar-gor-${gizli ? 'gm' : 'herkes'}"]`).click();
    await kok.locator('input[aria-label]').nth(1).fill(etiket);
    await kok.locator('[data-testid="masa-zar-ifade"]').fill(ifade);
    await kok.locator('[data-testid="masa-zar-at"]').click();
  };
  const satirlar = (p, sec) => p.locator(`${sec} [data-testid="masa-zar-satir"]`).allTextContents();
  await zarAt(oy, '1d20+3 adv', 'Algı', false);
  await gm.waitForFunction(() => document.querySelector('[data-testid="masa-zar-kat"]')?.textContent?.includes('Algı'));
  const [g1, o1] = [await satirlar(gm, '[data-testid="masa-zar-kat"]'), await satirlar(oy, '[data-testid="masa-zar-kat"]')];
  if (g1[0]?.replace(/^.*?·/, '') !== o1[0]?.replace(/^.*?·/, '')) throw new Error(`sonuç farklı: ${g1[0]} / ${o1[0]}`);
  adim(`oyuncunun açık zarı iki sekmede aynı: ${o1[0]}`);
  await zarAt(oy, '2d8', 'Gizli iz', true);
  await gm.waitForFunction(() => document.querySelector('[data-testid="masa-zar-kat"]')?.textContent?.includes('Gizli iz'));
  adim('oyuncunun gizli zarını GM gördü');
  await zarAt(gm, '1d100', 'Rastgele karşılaşma', true);
  await gm.waitForFunction(() => document.querySelector('[data-testid="masa-zar-kat"]')?.textContent?.includes('Rastgele karşılaşma'));
  await zarAt(gm, '4d6kh3', 'Güç', false);
  await oy.waitForFunction(() => document.querySelector('[data-testid="masa-zar-kat"]')?.textContent?.includes('Güç'));
  if ((await oy.locator('[data-testid="masa-zar-kat"]').textContent())?.includes('Rastgele karşılaşma')) throw new Error('GM gizli zarı oyuncuya gitti');
  adim('GM\'in gizli zarı oyuncuya gitmedi, açık zarı gitti');
  await zarAt(oy, '30d6', '', false);
  await oy.waitForSelector('[data-testid="masa-zar-kat"] .masa-zar-hata');
  adim('hatalı ifade uyarı verdi');

  // ---- savaş ekranında 🎲 ----
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  await oy.click('[data-testid="oda-izle"]').catch(() => {});
  await oy.waitForSelector('[data-testid="battle-stage"]');
  for (const [ad, p] of [['GM', gm], ['oyuncu', oy]]) {
    const b = p.locator('[data-testid="masa-zar-ac"]');
    await b.waitFor();
    const ustte = await b.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
    if (!ustte) throw new Error(`${ad}: 🎲 düğmesi başka öğenin altında`);
  }
  await oy.click('[data-testid="masa-zar-ac"]');
  await oy.locator('.masa-zar-panel [data-testid="masa-zar-d20"]').click();
  await gm.waitForFunction(() => document.querySelector('[data-testid="masa-zar-ac"] .oda-mesaj-sayi')?.textContent === '1');
  adim('oyuncunun savaştaki d20\'si GM\'in 🎲 düğmesinde "1 yeni"');
  await gm.click('[data-testid="masa-zar-ac"]');
  await gm.waitForFunction(() => (document.querySelectorAll('.masa-zar-panel [data-testid="masa-zar-satir"]').length) >= 5);
  await oy.waitForFunction(() => (document.querySelectorAll('.masa-zar-panel [data-testid="masa-zar-satir"]').length) === 4);
  adim('savaşta GM 5, oyuncu 4 zar görüyor (GM\'in gizlisi yok)');
  if (ekran) {
    for (const x of await oy.getByRole('button', { name: 'Kapat' }).all()) await x.click().catch(() => {});
    await oy.click('[data-testid="masa-zar-ac"]').catch(() => {});
    if (!(await oy.locator('.masa-zar-panel').isVisible())) await oy.click('[data-testid="masa-zar-ac"]');
    await oy.evaluate(() => { const el = document.querySelector('.masa-zar-panel'); if (el) el.scrollTop = 0; });
    mkdirSync('docs/oda-8', { recursive: true });
    await oy.screenshot({ path: 'docs/oda-8/zar-gunlugu.png' });
    adim('ekran görüntüsü docs/oda-8/zar-gunlugu.png');
  }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8c ortak zar günlüğü');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
