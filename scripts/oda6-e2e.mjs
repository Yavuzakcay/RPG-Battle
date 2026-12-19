/**
 * Görev ODA-6 uçtan uca (npm test dışında): aynı tarayıcıda iki sekme. GM oda açar, oyuncu kodla katılır ve kopya
 * gönderir; GM üye satırındaki ✉ ile özel mesaj yollar, oyuncu lobisinde görünür ve yanıtlar, yanıt GM'e döner; GM
 * kopyayı değiştirir (adı), oyuncunun asıl karakteri anında güncellenir ve bildirim çıkar. Tek ekran görüntüsü
 * `docs/oda-6/canli-kagit-mesaj.png` (`--ekran`).
 *
 * Çalıştırma: `node scripts/oda6-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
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

  // ---- ODA-6b: özel mesaj ----
  await gm.click('[data-testid="oda-mesaj-uye"]');
  await gm.fill('[data-testid="oda-gm-mesaj"] input', 'Kapının ardında bir ses var.');
  await gm.locator('[data-testid="oda-gm-mesaj"] button.cta').click();
  await oy.waitForFunction(() => document.querySelector('[data-testid="oda-oyuncu-mesaj"]')?.textContent?.includes('Kapının ardında'));
  adim('oyuncu GM mesajını gördü');
  await oy.fill('[data-testid="oda-oyuncu-mesaj"] input', 'Kılıcımı çekiyorum.');
  await oy.locator('[data-testid="oda-oyuncu-mesaj"] button.cta').click();
  await gm.waitForFunction(() => document.querySelector('[data-testid="oda-gm-mesaj"]')?.textContent?.includes('Kılıcımı'));
  await gm.waitForFunction(() => document.querySelector('[data-testid="oda-gm-mesaj"]')?.textContent?.includes('✓'));
  adim('yanıt GM\'e döndü, mesaj ulaştı (✓)');

  // ---- ODA-6a: canlı karakter kâğıdı (GM kopyanın adını değiştirir; arayüzdeki düzenleme yolu sihirbaz) ----
  const id = await gm.evaluate(async () => {
    const m = await import('/src/screens/odaCanli.ts');
    const h = m.aktifHost();
    const { istemciId, kopya } = h.kopyalar()[0];
    void istemciId;
    const oda = JSON.parse(localStorage.getItem('rpg-battle-oda')).odalar.find((o) => o.kod === h.kod);
    const r = m.hostKopyaDuzenle(oda.id, { ...kopya, sheet: { ...kopya.sheet, name: 'Yeni Ad' } });
    if (r !== 'tamam') throw new Error(`düzenleme: ${r}`);
    return kopya.id;
  });
  await oy.waitForFunction(() => document.querySelector('.subclass-notice')?.textContent?.includes('Yeni Ad'));
  await oy.waitForFunction((cid) => JSON.parse(localStorage.getItem('rpg-battle-characters') ?? '[]').find((c) => c.id === cid)?.sheet?.name === 'Yeni Ad', id);
  adim('GM değişikliği oyuncunun karakterine yazıldı, bildirim çıktı');
  if (ekran) {
    mkdirSync('docs/oda-6', { recursive: true });
    await oy.screenshot({ path: 'docs/oda-6/canli-kagit-mesaj.png' });
    adim('ekran görüntüsü docs/oda-6/canli-kagit-mesaj.png');
  }
  // ---- savaş ekranında ✉ düğmesi (iki sekmede görünür ve üstte; tıklanınca panel açılır) ----
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  await oy.click('[data-testid="oda-izle"]').catch(() => {});
  await oy.waitForSelector('[data-testid="battle-stage"]');
  for (const [ad, p] of [['GM', gm], ['oyuncu', oy]]) {
    const b = p.locator('[data-testid="oda-mesaj-ac"]');
    await b.waitFor();
    const ustte = await b.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
    if (!ustte) throw new Error(`${ad}: ✉ düğmesi başka öğenin altında`);
    await b.click();
    await p.waitForSelector('.oda-mesaj-panel');
  }
  await oy.waitForFunction(() => document.querySelector('.oda-mesaj-panel')?.textContent?.includes('Kapının ardında'));
  if (ekran) await gm.screenshot({ path: '/tmp/claude-0/s/365779551034/scratchpad/oda6-savas-gm.png' });
  adim('savaş ekranında ✉ iki sekmede açılıyor');
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-6 canlı kâğıt ve özel mesaj');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
