/**
 * Görev KARAKTER-SABLON uçtan uca (npm test dışında), telefon dikey 360×780, dokunmatik, derlenmiş sayfada (önce `npm run build`):
 * Yeni karakter → "Hazır karakterden başla" → 24 kart (şablon parçası ancak o an iner, jetonlar yüklü, yatay taşma yok) → arama, sonuçsuz arama
 * ve "Sıfırdan yarat", geri tuşu → şablon seçilir, seviye değişir, kaydedilir, listede görünür. TR ve EN.
 *
 * Çalıştırma: `node scripts/sablon-e2e.mjs [--ekran <klasör>]`.
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const bekle = (k, m) => { if (!k) throw new Error(m); };
let hata = null;
try {
  for (const lang of ['tr', 'en']) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await ctx.addInitScript((l) => { for (const [k, v] of [['acilis', 'off'], ['lang', l], ['oda-sunucu', 'kapali'], ['ilk-savas', 'atlandi']]) localStorage.setItem(`rpg-battle-${k}`, v); }, lang);
    const p = await ctx.newPage();
    p.setDefaultTimeout(20_000);
    const hatalar = [], parca = [];
    p.on('pageerror', (e) => hatalar.push(String(e)));
    p.on('request', (r) => { if (/Sablonlar-.*\.js/.test(r.url())) parca.push(r.url()); });
    const cek = async (ad) => { if (ekran) { await p.waitForTimeout(400); await p.screenshot({ path: join(ekran, `${lang}-${ad}.png`) }); } };
    const tasma = async (ad) => bekle(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.sablon-kart, .quick-card')].every((x) => x.scrollWidth <= x.clientWidth + 1)), `${lang} ${ad}: yatay taşma`);
    const kart = () => p.locator('[data-sablon]');
    await p.goto(url);
    await p.locator('.home-card.player').tap();
    await p.getByRole('button', { name: lang === 'tr' ? 'Yeni karakter' : 'New character' }).tap();
    await p.waitForSelector('.quick-sablon');
    bekle(parca.length === 0, `${lang}: şablon parçası düğmeye basmadan indi`);
    await tasma('Hızlı kur');
    await cek('1-hizli-kur');
    await p.tap('.quick-sablon');
    await kart().first().waitFor();
    bekle(await kart().count() === 24 && parca.length === 1, `${lang}: ${await kart().count()} kart`);
    await tasma('şablonlar');
    await p.waitForFunction(() => [...document.querySelectorAll('[data-sablon]')].slice(0, 4).every((x) => { const g = x.querySelector('.avatar img'); return g?.complete && g.naturalWidth > 0; }));
    await cek('2-sablonlar');
    // Bütün jetonlar kaydırınca yüklenir.
    for (const k of await kart().all()) await k.scrollIntoViewIfNeeded();
    await p.waitForFunction(() => [...document.querySelectorAll('[data-sablon] .avatar img')].filter((g) => g.complete && g.naturalWidth > 0).length === 24);
    await p.fill('.sablon-ara', lang === 'tr' ? 'CÜCE' : 'dwarf');
    bekle(await kart().count() === 3, `${lang}: cüce aramasında ${await kart().count()} kart`);
    await cek('3-arama');
    await p.fill('.sablon-ara', 'korzan');
    bekle(await kart().count() === 3 && await kart().first().getAttribute('data-sablon') === 'korsan-kaptan', `${lang}: en yakın üç`);
    await cek('4-sonuc-yok');
    await p.tap('.sablon-sifirdan');
    await p.waitForSelector('.quick-sablon');
    await p.tap('.quick-sablon');
    await kart().first().waitFor();
    await p.goBack();
    await p.waitForSelector('.quick-sablon');
    await p.tap('.quick-sablon');
    await p.locator('[data-sablon="dagin-baltasi"]').tap();
    await p.waitForSelector('.quick-build select');
    const ad = await p.locator('.wiz-identity input').inputValue();
    bekle(ad.length > 0 && await p.locator('.wiz-missing').count() === 0, `${lang}: ad boş ya da eksik var`);
    await p.selectOption('.quick-build select', '11');
    bekle(await p.locator('.wiz-missing').count() === 0 && /11/.test(await p.locator('.token-preview').textContent()), `${lang}: 11. seviye`);
    await tasma('seçimden sonra');
    await cek('5-secildi');
    await p.locator('.quick-nav .cta').tap();
    await p.waitForSelector('.quick-build', { state: 'detached' });
    const kayit = await p.evaluate(() => Object.entries(localStorage).filter(([k]) => /karakter|character/.test(k)).map(([, v]) => v).join());
    bekle(kayit.includes(ad) && kayit.includes('varis-yolu'), `${lang}: kayıtta yok`);
    bekle(hatalar.length === 0, `${lang}: ${hatalar.join(' | ')}`);
    console.log(`· ${lang}: ${ad} kaydedildi (Barbarian 11)`);
    await ctx.close();
  }
} catch (e) { hata = e; }
await browser.close();
await new Promise((r) => { server.httpServer.close(r); server.httpServer.closeAllConnections?.(); });
if (hata) { console.error(hata); process.exit(1); }
console.log('tamam');
process.exit(0);
