/**
 * Görev HAZIR-24 uçtan uca (npm test dışında), telefon dikey 360×780, dokunmatik, derlenmiş sayfada (önce `npm run build`), TR ve EN:
 * Yeni karakter → ilk seçim → "Hazır karakter" (parça ancak o an iner) → 32 kart, jetonlar yüklü, yatay taşma yok → sınıf süzgeci, 1. seviye
 * notu → kart → Kaydet; Düzenle → ad ve seviye değişir, "Hazır hâline dön" → kaydedilir; Zehirli Çiçek erkek yapılınca uyarı; geri tuşu;
 * Akın kurulumundan yeni karakter (önerilen seviye, koşuya dönüş).
 *
 * Çalıştırma: `node scripts/hazir-karakter-e2e.mjs [--ekran <klasör>] [--dil tr|en]`.
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('--ekran');
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const bekle = (k, m) => { if (!k) throw new Error(m); };

async function dene(lang) {
  const tr = lang === 'tr';
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript((l) => { for (const [k, v] of [['acilis', 'off'], ['lang', l], ['oda-sunucu', 'kapali'], ['ilk-savas', 'atlandi']]) localStorage.setItem(`rpg-battle-${k}`, v); }, lang);
  const p = await ctx.newPage();
  p.setDefaultTimeout(20_000);
  const hatalar = [], parca = [];
  p.on('pageerror', (e) => hatalar.push(String(e)));
  p.on('request', (r) => { if (/Hazirlar-.*\.js/.test(r.url())) parca.push(r.url()); });
  const cek = async (ad, tam = false) => { if (ekran) { await p.waitForTimeout(400); await p.screenshot({ path: join(ekran, `${lang}-${ad}.png`), fullPage: tam }); } };
  const tasma = async (ad) => bekle(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.hazir-kart, .hazir-secilen, .hazir-ust, .wiz-card')].every((x) => x.scrollWidth <= x.clientWidth + 1)), `${lang} ${ad}: yatay taşma`);
  /** Uzun tanıtım kesilmez: metnin tamamı kartın içinde, kart uzar. */
  const metinTam = async (ad) => bekle(await p.evaluate(() => [...document.querySelectorAll('.hazir-kart .hazir-tanitim, .hazir-secilen .hazir-metin > span')].every((x) => { const r = document.createRange(); r.selectNodeContents(x); const m = r.getBoundingClientRect(), k = x.closest('.hazir-kart, .hazir-secilen').getBoundingClientRect(); return m.height > 0 && m.top >= k.top && m.bottom <= k.bottom && m.left >= k.left && m.right <= k.right && x.scrollHeight <= x.clientHeight + 1; })), `${lang} ${ad}: tanıtım kesik`);
  const kart = () => p.locator('[data-hazir]');
  const dugme = (a, b) => p.getByRole('button', { name: tr ? a : b, exact: true });
  const kayit = () => p.evaluate(() => Object.entries(localStorage).filter(([k]) => /karakter|character/.test(k)).map(([, v]) => { try { return JSON.parse(v); } catch { return []; } }).flat().filter((x) => x?.sheet));
  const yeni = async () => { await dugme('Yeni karakter', 'New character').tap(); await p.waitForSelector('.ilk-secim'); };
  const hazir = async () => { await p.tap('[data-testid="hazir-karakter"]'); await kart().first().waitFor(); };

  await p.goto(url);
  await p.locator('.home-card.player').tap();
  await yeni();
  bekle(parca.length === 0, 'hazır karakter parçası seçilmeden indi');
  await tasma('ilk seçim');
  await cek('1-ilk-secim');
  await hazir();
  bekle(await kart().count() === 32 && parca.length === 1, `${await kart().count()} kart, ${parca.length} parça`);
  await tasma('kartlar');
  await metinTam('kartlar');
  for (const k of await kart().all()) await k.scrollIntoViewIfNeeded();
  await p.waitForFunction(() => [...document.querySelectorAll('[data-hazir] .avatar img')].filter((g) => g.complete && g.naturalWidth > 0).length === 32);
  await p.evaluate(() => scrollTo(0, 0));
  await cek('2-kartlar');
  await cek('2-kartlar-tam', true);
  await p.selectOption('[data-testid="hazir-sinif"]', 'monk');
  bekle(await kart().count() === 6, `monk: ${await kart().count()}`);
  await p.selectOption('[data-testid="hazir-seviye"]', '1');
  bekle(await p.locator('.hazir-kart .hazir-alt').count() === 6, '1. seviyede alt sınıf notu yok');
  await cek('3-suzgec-1-seviye');
  await p.selectOption('[data-testid="hazir-sinif"]', '');
  await p.selectOption('[data-testid="hazir-seviye"]', '11');

  // Kaydet: karttan doğrudan.
  // En uzun tanıtım seçilen ekranında da tam.
  await p.locator('[data-hazir="neseli-usta"]').tap();
  await p.waitForSelector('.hazir-secilen');
  await metinTam('uzun tanıtım');
  await cek('4-uzun');
  await p.goBack();
  await kart().first().waitFor();
  await p.locator('[data-hazir="dagin-baltasi"]').tap();
  await p.waitForSelector('.hazir-secilen');
  await tasma('seçilen');
  await metinTam('seçilen');
  await cek('4-secilen', true);
  await p.goBack();
  await kart().first().waitFor();
  await p.locator('[data-hazir="dagin-baltasi"]').tap();
  await dugme('Kaydet', 'Save').tap();
  await p.waitForSelector('.hazirlar', { state: 'detached' });
  let [k] = await kayit();
  bekle(k?.sheet.subclassId === 'varis-yolu' && k.sheet.level === 11 && k.sheet.itemNames.length === 6 && !k.hazirIz, `kayıt: ${JSON.stringify(k?.sheet)?.slice(0, 200)}`);

  // Zehirli Çiçek: erkek yapılınca uyarı ve druid önerisi, kadın yapılınca plan.
  await yeni();
  await hazir();
  await p.locator('[data-hazir="zehirli-cicek"]').tap();
  const cins = (g) => p.locator('.hazir-secilen [role="radio"]').nth(g === 'erkek' ? 0 : 1).tap();
  await cins('erkek');
  await p.waitForSelector('.hazir-secilen .warn');
  await cek('5-karadul-uyari');
  await cins('kadin');
  await p.waitForSelector('.hazir-secilen .warn', { state: 'detached' });

  // Düzenle: ad değişir, seviye değişince ad kalır, "Hazır hâline dön" hepsini geri alır.
  await p.goBack();
  await p.locator('[data-hazir="sessiz-okcu"]').tap();
  const ad = await p.locator('.hazir-secilen input').inputValue();
  await dugme('Düzenle', 'Edit').tap();
  await p.waitForSelector('.wizard:not(.hazirlar) .wiz-identity');
  await p.locator('.wiz-identity input').first().fill('Deneme Adı');
  await p.locator('.wiz-identity select').first().selectOption('12');
  bekle(await p.locator('.wiz-identity input').first().inputValue() === 'Deneme Adı' && await p.locator('.wiz-mobile-sum .ok').count() === 1, `seviye değişince ad gitti ya da eksik var: ${await p.locator('.wiz-identity input').first().inputValue()} / ${await p.locator('.wiz-mobile-sum').textContent()} / ${(await p.locator('.wiz-missing').allTextContents()).join()}`);
  await tasma('düzenleme');
  await cek('6-duzenle');
  await p.locator('.hazir-not button').tap();
  await p.tap('[data-testid="cikis-onay"]');
  bekle(await p.locator('.wiz-identity input').first().inputValue() === ad, 'hazır hâline dönmedi');
  await p.locator('.wiz-identity input').first().fill('Deneme Adı');
  await dugme('Kaydet', 'Save').first().tap();
  await p.waitForSelector('.wizard', { state: 'detached' });
  k = (await kayit()).find((x) => x.sheet.name === 'Deneme Adı');
  bekle(k?.sheet.level === 12 && k.sheet.subclassId === 'sahin-gozlu' && !k.hazirIz, 'düzenlenen kayıt yok');

  // Akın: koşunun seviyesi önerilir, kaydedince kuruluma dönülür.
  await p.goto(url);
  await p.locator('.home-card.akin, [data-testid="home-akin"]').first().tap();
  await p.locator('[data-testid="akin-biyom-orman"]').tap();
  const oneri = Number(/\d+/.exec(await p.locator('[data-testid="akin-yeni"]').textContent())[0]);
  await p.locator('[data-testid="akin-yeni"]').tap();
  await hazir();
  bekle(Number(await p.locator('[data-testid="hazir-seviye"]').inputValue()) === oneri, 'Akın seviyesi önerilmedi');
  await cek('7-akin-onerisi');
  await kart().first().tap();
  await dugme('Kaydet', 'Save').tap();
  await p.waitForSelector('[data-testid="akin-biyom-orman"][aria-checked="true"]');
  bekle(hatalar.length === 0, hatalar.join(' | '));
  console.log(`· ${lang}: 32 kart, kayıt, düzenleme, cinsiyet uyarısı, Akın önerisi (${oneri}. seviye) tamam`);
  await ctx.close();
}

let hata = null;
try { await Promise.all((arg('--dil') ? [arg('--dil')] : ['tr', 'en']).map((l) => dene(l).catch((e) => { throw new Error(`${l}: ${e.message}`); }))); } catch (e) { hata = e; }
await browser.close();
await new Promise((r) => { server.httpServer.close(r); server.httpServer.closeAllConnections?.(); });
if (hata) { console.error(hata); process.exit(1); }
console.log('tamam');
process.exit(0);
