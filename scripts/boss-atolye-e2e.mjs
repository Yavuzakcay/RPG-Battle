/**
 * Görev BOSS-ATOLYESI (B5) arayüz testi, uçtan uca (npm test dışında; gerçek tarayıcı): Game Master kurulumunda Boss atölyesi.
 * Şablondan kur (Lich) → değerleri değiştir, bir yeteneği kapat, faz ekle → kaydet → sayfayı yenile (çık → gel) → kayıt duruyor →
 * dışa aktar (indirilen JSON) → sil (onaylı) → içe aktar → kayıt geri geldi → savaşa ekle → savaşı başlat → savaşçı şablonun
 * kimliğiyle ve kaydın değerleriyle savaşta. İsteğe bağlı tek ekran görüntüsü `docs/boss-atolye/atolye.png` (`--ekran`).
 *
 * Çalıştırma: `node scripts/boss-atolye-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const ekran = process.argv.includes('--ekran');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: ekran ? 2 : 1, acceptDownloads: true });
await ctx.addInitScript(() => {
  try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); } catch { /* yok */ }
});
const hatalar = [];
const adim = (s) => console.log(`· ${s}`);
const AD = 'Kara Büyücü';
let sonuc = 1;
try {
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(url);
  await p.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 1)));
  });
  const kurulum = async () => {
    await p.reload();
    await p.click('[data-testid="home-room-create"]');
    await p.click('[data-testid="oda-create"]');
    await p.waitForSelector('[data-testid="map-region"]');
  };
  const atolyeAc = async () => {
    await p.getByRole('button', { name: 'Boss atölyesi' }).click();
    await p.waitForSelector('.boss-atolye');
  };
  const A = () => p.locator('.boss-atolye');
  await kurulum();
  await atolyeAc();
  await A().getByRole('button', { name: 'Şablondan kur' }).click();
  await A().getByLabel('Canavar ara').fill('Lich');
  await A().getByRole('button', { name: 'Seç: Lich', exact: true }).click();
  await A().getByLabel('Ad', { exact: true }).fill(AD);
  await A().getByLabel('HP', { exact: true }).fill('1200');
  await A().locator('.at-abl label', { hasText: 'Spirit Jar' }).locator('input').uncheck();
  await A().getByRole('button', { name: 'Faz ekle' }).click();
  await A().getByLabel('Büyüsüz silah saldırısı (B/P/S)').selectOption('direnc');
  adim('şablondan kuruldu: Lich → Kara Büyücü, HP 1200, Spirit Jar kapalı, 1 faz, büyüsüz silaha direnç');
  if (ekran) {
    mkdirSync('docs/boss-atolye', { recursive: true });
    await A().screenshot({ path: 'docs/boss-atolye/atolye.png' });
    adim('ekran görüntüsü docs/boss-atolye/atolye.png');
  }
  await A().getByRole('button', { name: 'Kaydet' }).click();
  await A().getByText(`${AD} kaydedildi.`).waitFor();
  adim('kaydedildi');

  await kurulum();
  await atolyeAc();
  await A().locator('.at-row', { hasText: AD }).waitFor();
  const sayi = await A().locator('.at-row').count();
  if (sayi !== 1) throw new Error(`yenilemeden sonra ${sayi} kayıt`);
  adim('sayfa yenilendi: kayıt duruyor');

  const dir = mkdtempSync(join(tmpdir(), 'boss-atolye-'));
  const [indirme] = await Promise.all([p.waitForEvent('download'), A().getByRole('button', { name: 'Dışa aktar', exact: true }).click()]);
  const dosya = join(dir, indirme.suggestedFilename());
  await indirme.saveAs(dosya);
  const paket = JSON.parse(readFileSync(dosya, 'utf8'));
  if (paket.tur !== 'dice-and-hex-canavar-paketi' || paket.canavarlar?.[0]?.ad !== AD) throw new Error('paket içeriği beklenmedik');
  adim(`dışa aktarıldı: ${indirme.suggestedFilename()}`);

  await A().getByRole('button', { name: `${AD} kaydını sil` }).click();
  await A().getByRole('button', { name: 'Silmeyi onayla' }).click();
  await A().getByText('Henüz kayıtlı canavar yok.').waitFor();
  adim('silindi (onaylı)');

  await A().getByLabel('İçe aktar').setInputFiles(dosya);
  await A().getByText('1 canavar içe aktarıldı.').waitFor();
  await A().locator('.at-row', { hasText: AD }).waitFor();
  adim('içe aktarıldı: kayıt geri geldi');

  await A().locator('.at-row', { hasText: AD }).getByRole('button', { name: 'Savaşa ekle' }).click();
  await A().getByRole('button', { name: 'Kapat' }).click();
  await p.locator('.monster-row', { hasText: AD }).first().waitFor();
  adim('savaşa eklendi (düşman listesinde)');

  await p.click('[data-testid="map-start"]');
  await p.click('[data-testid="battle-start"]');
  await p.waitForSelector('[data-testid="battle-stage"]');
  const kayit = await p.waitForFunction((ad) => {
    const raw = localStorage.getItem('rpg-battle-save');
    if (!raw) return null;
    // Kayıt dosyası olay listesi; ilk olay savaşın başlangıç durumunu taşır (`src/app/battleSave.ts`).
    const st = JSON.parse(raw).events?.[0]?.state ?? {};
    const all = Object.values(st.combatants ?? {});
    const c = all.find((x) => typeof x.name === 'string' && x.name.startsWith(ad));
    return c ? { monsterId: c.monsterId, maxHp: c.maxHp, ozel: !!c.ozel, guard: c.buyusuzSilah, fazlar: c.fazlar?.length ?? 0, kural: st.kuralSurumu } : null;
  }, AD).then((h) => h.jsonValue());
  if (kayit.monsterId !== 'lich' || kayit.maxHp !== 1200 || !kayit.ozel || kayit.guard !== 'direnc' || kayit.fazlar !== 1) throw new Error(`savaşçı beklenmedik: ${JSON.stringify(kayit)}`);
  adim(`savaşta: ${JSON.stringify(kayit)}`);
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: Boss atölyesi akışı');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
