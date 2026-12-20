/**
 * Görev ODA-8f-2 uçtan uca (npm test dışında): kampanya notları ve oturum özeti. GM odada kampanya başlatır, odayı
 * çevrimiçi açar; "Notlar" katında bir herkese açık ve bir yalnız Game Master notu yazar. Oyuncu katılır: yalnız herkese
 * açık notu görür; kendisi bir herkese açık ve bir "yalnız ben" notu yazar. GM oyuncunun herkese açık notunu görür,
 * "yalnız ben" notunu görmez. GM "Oturumu bitir" ile taslak özeti yayınlar; oyuncuda özet notu belirir, kampanyada
 * oturum kapanır. Ekran görüntüleri `--ekran` ile geçici klasöre (GM ve oyuncu; `docs/oda-8/notlar.png` ikisinin
 * yan yana birleşimi).
 *
 * Çalıştırma: `node scripts/oda8f2-e2e.mjs [--ekran]` (Vite geliştirme sunucusu kendiliğinden açılır).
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
const ctx = await browser.newContext({ viewport: { width: 900, height: 1300 }, deviceScaleFactor: ekran ? 2 : 1 });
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
const notSayisi = (p, n) => p.waitForFunction((x) => document.querySelectorAll('[data-testid="masa-not-kat"] [data-testid="masa-not"]').length === x, n, { timeout: 30_000 });
const notYaz = async (p, baslik, metin, gor) => {
  await p.click('[data-testid="masa-not-kat"] [data-testid="masa-not-yeni"]');
  await p.fill('[data-testid="masa-not-baslik"]', baslik);
  await p.fill('[data-testid="masa-not-metin"]', metin);
  await p.click(`[data-testid="masa-not-gor-${gor}"]`);
  await p.click('[data-testid="masa-not-kaydet"]');
  await p.waitForSelector('[data-testid="masa-not-yazici"]', { state: 'detached' });
};
let sonuc = 1;
try {
  const gm = await sayfa('gm');
  await gm.goto(url);
  await gm.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  await gm.reload();
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.waitForSelector('[data-testid="oda-cevrimici"]');
  await gm.click('[data-testid="kampanya-kat"] > summary');
  await gm.click('[data-testid="kampanya-baslat"]');
  await gm.waitForSelector('[data-testid="masa-not-kat"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent())?.trim() ?? '';
  if (!/^[1-9]\d{5}$/.test(kod)) throw new Error(`kod geçersiz: ${kod}`);
  if (await gm.locator('.oda-onay input').isChecked()) await gm.click('.oda-onay input');
  await gm.click('[data-testid="masa-not-kat"] > summary');
  await notYaz(gm, 'Görev: kervanı koru', 'Kervan şafakta yola çıkıyor.\nYol üstünde köprü yıkık.', 'herkes');
  await notYaz(gm, 'Sır', 'Kervanbaşı haydutlarla anlaşmalı.', 'gm');
  await notSayisi(gm, 2);
  adim(`GM kampanya başlattı, oda açtı (${kod}), iki not yazdı (herkese açık + yalnız Game Master)`);

  const oy = await sayfa('oyuncu');
  await oy.goto(url);
  await oy.click('.home-card.join');
  await oy.fill('[data-testid="oda-kod-gir"]', kod);
  await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await oy.waitForSelector('[data-testid="masa-not-kat"]');
  await oy.click('[data-testid="masa-not-kat"] > summary');
  await notSayisi(oy, 1);
  if (await oy.locator('text=haydutlarla').count()) throw new Error('gizli not oyuncuya gitti');
  adim('oyuncu katıldı: yalnız herkese açık not');
  await notYaz(oy, 'Ganimet', '30 altın, bir yüzük.', 'herkes');
  await notYaz(oy, 'Kendime', 'Kervanbaşına güvenme.', 'kendime');
  await notSayisi(oy, 3);
  await notSayisi(gm, 3);
  if (await gm.locator('text=güvenme').count()) throw new Error('"yalnız ben" notu GM\'e gitti');
  adim('oyuncu iki not yazdı; GM herkese açığı gördü, "yalnız ben" notunu görmedi');

  await gm.click('[data-testid="kampanya-oturum-bitir-ac"]');
  const taslak = await gm.inputValue('[data-testid="kampanya-ozet-metin"]');
  if (!taslak.includes('Savaşlar') && !taslak.includes('savaş')) throw new Error(`taslak beklenmedik: ${taslak.slice(0, 80)}`);
  await gm.fill('[data-testid="kampanya-ozet-metin"]', `${taslak}Köprüde pusu kurduk, kervan geçti.`);
  await gm.click('[data-testid="kampanya-ozet-yayinla"]');
  await gm.waitForSelector('[data-testid="kampanya-yeni-oturum"]');
  await notSayisi(oy, 4);
  await oy.waitForFunction(() => [...document.querySelectorAll('[data-testid="masa-not"]')].some((e) => e.textContent?.includes('pusu')), null, { timeout: 30_000 });
  const durum = await gm.evaluate(() => {
    const v = JSON.parse(localStorage.getItem('rpg-battle-kampanya') ?? '{}');
    const k = v.kampanyalar?.[0];
    return { notlar: k?.notlar?.length, acik: k?.oturumlar?.filter((o) => !o.bitis).length, ozet: k?.oturumlar?.[0]?.ozetNotId ?? null };
  });
  if (durum.notlar !== 4 || durum.acik !== 0 || !durum.ozet) throw new Error(`kampanya kaydı beklenmedik: ${JSON.stringify(durum)}`);
  adim('GM oturumu bitirdi, özet yayınlandı; oyuncuda özet notu, kampanyada 4 not ve kapalı oturum');

  if (ekran) {
    await gm.click('[data-testid="kampanya-kat"] > summary');
    // Görüntüde bütün notlar (liste normalde kaydırmalı).
    for (const p of [gm, oy]) await p.addStyleTag({ content: '.masa-not-liste { max-height: none !important; } .masa-not-metin { max-height: none !important; }' });
    await gm.locator('[data-testid="masa-not-kat"]').scrollIntoViewIfNeeded();
    await gm.bringToFront(); await gm.locator('[data-testid="masa-not-kat"]').screenshot({ path: join(tmpdir(), 'notlar-gm.png') });
    await oy.bringToFront(); await oy.locator('[data-testid="masa-not-kat"]').screenshot({ path: join(tmpdir(), 'notlar-oyuncu.png') });
    adim(`ekran görüntüleri ${join(tmpdir(), 'notlar-gm.png')}, notlar-oyuncu.png`);
  }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: ODA-8f-2 notlar ve oturum özeti');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n')[0]}`);
  if (process.env.HATA_EKRAN) for (const [i, p] of ctx.pages().entries()) await p.screenshot({ path: join(process.env.HATA_EKRAN, `hata-${i}.png`) }).catch(() => {});
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
