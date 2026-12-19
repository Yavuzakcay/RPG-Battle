/**
 * Görev ODA-8b uçtan uca (npm test dışında): Game Master kurulumunda hazır karşılaşma. Oda kurulur (yerel karakterler
 * partide), düşmanlar bölümünde "Hazır karşılaşma" açılır, Orta zorlukta üretilir, liste önizlemesi (XP, bütçe) görünür,
 * "Yerleştir" seçili canavarları bu listeyle değiştirir (başlıktaki düşman sayısı = önizlemedeki toplam), "Yenile" yeni
 * liste verir, Yüksek zorluk bütçeyi büyütür; sonra savaş kurulup başlar. Ekran görüntüsü `docs/oda-8/` (`--ekran`).
 *
 * Çalıştırma: `node scripts/oda8b-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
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
const adim = (s) => console.log(`· ${s}`);
let sonuc = 1;
try {
  const gm = await ctx.newPage();
  gm.setDefaultTimeout(60_000);
  gm.on('pageerror', (e) => hatalar.push(String(e)));
  await gm.goto(url);
  await gm.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await gm.reload();
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="hazir-karsilasma"]');
  const bolum = gm.locator('[data-testid="hazir-karsilasma"]');
  await bolum.locator('summary').click();
  await gm.click('[data-testid="hazir-uret"]');
  await gm.waitForSelector('[data-testid="hazir-onizleme"]');
  const satirlar = async () => (await bolum.locator('.hazir-liste li').allTextContents());
  const toplam = (ls) => ls.reduce((n, l) => n + Number(/^(\d+) ×/.exec(l)?.[1] ?? 0), 0);
  const orta = await satirlar();
  const butce = async () => Number(/bütçe (\d+)/.exec((await bolum.locator('.hazir-onizleme > p').first().textContent()) ?? '')?.[1] ?? 0);
  const ortaButce = await butce();
  adim(`Orta: ${orta.join(', ')} (bütçe ${ortaButce})`);
  if (orta.length === 0) throw new Error('liste boş');
  await gm.click('[data-testid="hazir-yerlestir"]');
  const baslik = (await gm.locator('section.panel h2').filter({ hasText: /Düşman/ }).first().textContent()) ?? '';
  adim(`Yerleştir: başlık "${baslik.trim()}"`);
  if (!baslik.includes(String(toplam(orta)))) throw new Error(`düşman sayısı ${toplam(orta)} başlıkta yok`);
  await bolum.getByRole('radio', { name: 'Yüksek' }).click();
  const yuksekButce = await butce();
  adim(`Yüksek: bütçe ${yuksekButce}`);
  if (!(yuksekButce > ortaButce)) throw new Error('Yüksek bütçe büyümedi');
  await bolum.getByRole('radio', { name: 'Orta' }).click();
  let farkli = false;
  for (let i = 0; i < 8 && !farkli; i++) { await gm.click('[data-testid="hazir-yenile"]'); farkli = (await satirlar()).join('|') !== orta.join('|'); }
  adim(`Yenile: ${farkli ? 'yeni liste' : 'aynı liste (havuz dar)'}`);
  await gm.click('[data-testid="hazir-yerlestir"]');
  const son = await satirlar();
  if (ekran) {
    // Kurulumun bildirimleri (ör. alt soy uyarısı) görüntüyü örtmesin.
    for (const b of await gm.getByRole('button', { name: 'Kapat' }).all()) await b.click().catch(() => {});
    mkdirSync('docs/oda-8', { recursive: true });
    await bolum.evaluate((el) => el.closest('section')?.scrollIntoView({ block: 'start' }));
    await gm.mouse.move(5, 5);
    const kutu = await gm.locator('section.panel', { has: bolum }).boundingBox();
    await gm.screenshot({ path: 'docs/oda-8/hazir-karsilasma.png', clip: { x: kutu.x, y: kutu.y, width: kutu.width, height: Math.min(kutu.height, 700) } });
    adim('ekran görüntüsü docs/oda-8/hazir-karsilasma.png');
  }
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  adim(`savaş ${toplam(son)} hazır düşmanla başladı`);
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8b hazır karşılaşma');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
