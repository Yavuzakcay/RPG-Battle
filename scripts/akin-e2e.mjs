/**
 * Görev AKIN uçtan uca (npm test dışında), gerçek tarayıcıda: ana menü kartı → hazır partiyle tek dokunuş → Game Master araçları
 * olmayan, düşman turları kendiliğinden oynanan savaş → çıkış, sayfa yenileme, ana menüden sürdürme → savaş sonu (ölü üyeyle) →
 * Diriltme ödülü, dinlenme, sonraki savaş → boss → sonuç, açılan zar; biyom koşusu (kartlar, harita, kendi derecesi); Malek Koşusu
 * (kart, altı savaş, dinlenme ve teklif sahnesi, sayfa yenileme, yenilgiden dönüş, kabul, 2. denemede zafer). Sonra kendi karakterleriyle: 3 zaferden sonraki yenilgide bir
 * eşya asıl karaktere yazılır, başka hiçbir alanı değişmez; 7 savaşı bitiren iki eşya seçer. Savaş sonları olay eklenerek kurulur (savaşın kendisi birim testlerinde).
 *
 * Çalıştırma: `node scripts/akin-e2e.mjs [--ekran <klasör>] [--yalniz telefon|masaustu]` (Vite sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('ekran');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };

/** Süren Akın savaşını olay ekleyerek bitirir; `olen`: ölecek üyenin sırası. */
const savasiBitir = (p, { kazanan = 'party', olen = -1 } = {}) => p.evaluate(async ([win, o]) => {
  const [veri, i18n, kayit, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinSave.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const s = kayit.loadAkinSavas();
  if (!s) throw new Error('Akın savaş kaydı yok');
  const pc = Object.values(s.state.combatants).filter((c) => c.side === 'party' && !c.summon)[o];
  const foe = Object.values(s.state.combatants).find((c) => c.side === 'enemies');
  const olay = [...(pc ? [{ type: 'extra_damage', actorId: foe.id, targetId: pc.id, label: 'Claw', rolls: [99], raw: 99, applied: 99, damageType: 'slashing', damageNote: 'normal', targetHpAfter: 0, effects: [{ kind: 'instant_death' }] }] : []), { type: 'battle_finished', winner: win }];
  kayit.saveAkinSavas({ ...s, events: [...s.events, ...olay], state: indir.applyEvents(s.state, olay) });
  return pc?.name ?? null;
}, [kazanan, olen]);
/** İki kaydın farklı alanları (yol: önce → sonra). */
const alanFarki = (a, b, yol = '') => {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [`${yol}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => alanFarki(a[k], b[k], `${yol}/${k}`));
};
const akinAc = async (p) => { await p.goto(url); await p.click('[data-testid="home-akin"]'); };

async function senaryo(ad, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, ...(ad === 'telefon' ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  p.setDefaultTimeout(45_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  await p.addInitScript(() => { for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['reactions', '{"player":"never","enemy":"ai"}']]) localStorage.setItem(`rpg-battle-${x}`, v); });
  const adim = (s) => console.log(`· ${ad}: ${s}`);
  const resim = async (x, tam = false) => { if (ekran) { await p.waitForTimeout(500); await p.screenshot({ path: join(ekran, `akin-${ad}-${x}.png`), fullPage: tam }); } };

  /** Süren savaşı kazanır, ödülü alır, sonraki savaşı açar. */
  const gec = async (odul = 'kisa') => {
    await savasiBitir(p);
    await akinAc(p);
    await p.click(`[data-testid="akin-odul-${odul}"]`);
    await p.locator('[data-testid="akin-al"]').first().click();
    await p.click('[data-testid="akin-sonraki"]');
    await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  };

  await p.goto(url);
  await p.waitForSelector('[data-testid="home-akin"]');
  await resim('1-menu');
  await p.click('[data-testid="home-akin"]');
  await p.waitForSelector('[data-testid="akin-basla"]:not([disabled])');
  bekle(await p.locator('.akin-uye.on').count() === 4, 'hazır parti dört kişi değil');
  // AKIN-20: on bir kart ve ayrı Malek Koşusu kartı, görselleri yüklü; Karışık seçili; telefonda iki sütun (Karışık bütün satır), masaüstünde üç.
  const kartlar = await p.evaluate(() => [...document.querySelectorAll('.akin-biyom')].map((b) => { const r = b.getBoundingClientRect(); const i = b.querySelector('img'); return { id: b.dataset.testid.replace('akin-biyom-', ''), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), img: i.complete && i.naturalWidth > 0, on: b.getAttribute('aria-checked') === 'true', tasan: b.querySelector('strong').scrollWidth > r.width }; }));
  bekle(kartlar.length === 12 && kartlar.at(-1).id === 'malek' && kartlar.every((k) => k.img && !k.tasan && k.h >= 44), `biyom kartları eksik: ${JSON.stringify(kartlar)}`);
  bekle(kartlar.filter((k) => k.on).map((k) => k.id).join() === 'karisik', 'Karışık seçili gelmedi');
  bekle(new Set(kartlar.map((k) => k.x)).size === (ad === 'telefon' ? 2 : 3), `biyom kartlarının sütunu: ${JSON.stringify(kartlar.map((k) => k.x))}`);
  bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'kurulum yana taşıyor');
  await resim('2-kurulum', true);
  await p.click('[data-testid="akin-basla"]');
  // Boss girişi yoksa doğrudan savaş: parti sırası gelene dek düşman turları düğmesiz geçer.
  await p.waitForSelector('.strip-item.now');
  await p.waitForFunction(() => !!document.querySelector('.strip-item.now') && !document.querySelector('.enemy-play') && !document.querySelector('[data-testid="battle-start"]'));
  await p.waitForTimeout(1500);
  bekle(await p.locator('.enemy-play').count() === 0, 'düşman turu düğme bekliyor');
  await resim('3-savas');
  adim('tek dokunuşla savaş; düşman turları kendiliğinden');
  const menuAc = async () => { await p.locator('.hud-corner button', { hasText: '≡' }).first().click(); };
  await menuAc();
  const menu = await p.locator('.options-pop, .hud-pop').first().innerText().catch(() => p.locator('body').innerText());
  bekle(!/Game Master|Kaydet|Yükle/.test(menu), `savaş menüsünde Game Master / kayıt araçları var: ${menu}`);
  await p.getByRole('button', { name: 'Akın', exact: true }).last().click();
  await p.waitForSelector('[data-testid="akin-savas"]');
  bekle(/Savaşa dön/.test(await p.locator('[data-testid="akin-savas"]').innerText()), 'yarım savaşa dönüş yok');
  await p.goto(url);
  bekle(/Akın sürüyor/.test(await p.locator('[data-testid="home-akin"]').innerText()), 'ana menüde yarım koşu yok');
  await p.click('[data-testid="home-akin"]');
  await p.click('[data-testid="akin-savas"]');
  await p.waitForSelector('.strip-item.now');
  adim('sayfa yenilenince savaş ana menüden sürüyor');

  const olen = await savasiBitir(p, { olen: 1 });
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-odul-diriltme"]');
  bekle(await p.locator('[data-testid="akin-sonraki"][disabled]').count() === 1, 'ödül seçilmeden ilerleniyor');
  await p.click('[data-testid="akin-odul-diriltme"]');
  await resim('4-odul', true);
  await p.locator('[data-testid="akin-al"]', { hasText: olen }).click();
  bekle(/\b1\/\d+ HP/.test(await p.locator('.akin-kart', { hasText: olen }).innerText()), 'dirilen 1 HP değil');
  await p.getByRole('button', { name: /^Kısa dinlen \(2 hak\)/ }).click();
  await p.waitForSelector('text=Kısa dinlen (1 hak)');
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  adim(`ölen ${olen} Diriltme ödülüyle 1 HP döndü, dinlenme hakkı düştü, 2. savaş açıldı`);
  for (let i = 2; i <= 5; i++) {
    await savasiBitir(p);
    await akinAc(p);
    if (i === 5) break;
    await p.click('[data-testid="akin-odul-kisa"]'); await p.click('[data-testid="akin-al"]');
    if (i === 4) bekle(/Boss/.test(await p.locator('[data-testid="akin-sonraki"]').innerText()), 'son savaş boss değil');
    await p.click('[data-testid="akin-sonraki"]');
    await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
    if (i === 4) await resim('5-boss');
  }
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  const son = await p.locator('main').innerText();
  bekle(/Akın tamamlandı/.test(son) && /5\/5 savaş/.test(son) && /Yeni zar açıldı/.test(son), `sonuç ekranı eksik: ${son}`);
  bekle(await p.evaluate(() => localStorage.getItem('rpg-battle-characters')) === null || await p.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters')).length) === 0, 'hazır parti kayda yazıldı');
  await p.click('[data-testid="akin-yeni"]');
  await p.waitForSelector('[data-testid="akin-basla"]');
  bekle(/En iyi: 5\/5/.test(await p.locator('main').innerText()), 'en iyi derece yok');
  adim('boss yenildi: sonuç, zar teması, en iyi derece');

  // Tablo akını: seçilen biyomun haritalarında, tablodaki savaş sayısıyla başlar, başlıkta adı; derecesi kendi kartında, Karışık'ınki değişmez.
  await p.click('[data-testid="akin-biyom-orman"]');
  bekle(/Kadim Açıklık/.test(await p.locator('.akin-nerede').innerText()), 'biyomun boss haritası yazmıyor');
  bekle(await p.locator('.akin-secim', { hasText: 'Uzunluk' }).count() === 0 && await p.locator('.akin-secim', { hasText: 'Kâbus' }).count() === 1, 'tablo akınında uzunluk seçiliyor ya da Kâbus yok');
  await resim('8-biyom', true);
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  const rota = await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('rpg-battle-akin')).events.map((e) => e.route ?? e.state?.route).find(Boolean); return { biyom: l.kosu.biyom, bant: l.kosu.bant, haritalar: l.stops.map((x) => x.harita.mapId) }; });
  bekle(rota.biyom === 'orman' && rota.bant >= 1 && rota.haritalar.every((x) => x.startsWith('orman')) && rota.haritalar.at(-1) === 'orman-aciklik' && new Set(rota.haritalar).size === 6, `biyom güzergâhı: ${JSON.stringify(rota)}`);
  await savasiBitir(p);
  await akinAc(p);
  bekle(/Orman/.test(await p.locator('[data-testid="akin-biyom-adi"]').innerText()), 'koşu başlığında biyom adı yok');
  await p.click('[data-testid="akin-odul-kisa"]'); await p.click('[data-testid="akin-al"]');
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  await savasiBitir(p, { kazanan: 'enemies' });
  await akinAc(p);
  await p.click('[data-testid="akin-yeni"]');
  await p.waitForSelector('[data-testid="akin-basla"]');
  const kartYazi = async (id) => (await p.locator(`[data-testid="akin-biyom-${id}"]`).innerText()).replace(/\s+/g, ' ').trim();
  bekle(/1\/6/.test(await kartYazi('orman')) && /5\/5/.test(await kartYazi('karisik')) && !/\//.test(await kartYazi('dag')), `kart dereceleri: ${await kartYazi('orman')} | ${await kartYazi('karisik')} | ${await kartYazi('dag')}`);
  adim('tablo akını: Orman haritaları, final Kadim Açıklık, başlıkta ad, kendi derecesi');

  // Malek Koşusu: ayrı kart; zorluk ve uzunluk yok; altı savaş ödülsüz ve dinlenmesiz.
  const malekBasla = async () => { await p.click('[data-testid="akin-biyom-malek"]'); await p.click('[data-testid="akin-basla"]'); await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro')); };
  await p.click('[data-testid="akin-biyom-malek"]');
  bekle(/20\. seviye/.test(await p.locator('[data-testid="akin-biyom-malek"]').innerText()), 'Malek kartında uyarı yok');
  bekle(await p.locator('.akin-secim', { hasText: /Zorluk|Uzunluk/ }).count() === 0, 'Malek Koşusu\'nda zorluk ya da uzunluk seçiliyor');
  bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Malek kurulumu yana taşıyor');
  await resim('9-malek-kurulum', true);
  await malekBasla();
  await resim('10-malek-savas');
  /** Süren savaşı bitirip savaş arasına döner. */
  const bitirDon = async (x) => { await savasiBitir(p, x); await akinAc(p); };
  const altiSavas = async () => {
    for (let i = 1; i <= 6; i++) {
      await bitirDon({ olen: i === 6 ? 1 : -1 });
      await p.waitForSelector('[data-testid="akin-sonraki"]');
      bekle(await p.locator('.akin-odul, .akin-dinlen').count() === 0, `Malek ${i}: ödül ya da dinlenme sunuldu`);
      if (i === 1) await resim('11-malek-ara', true);
      if (i === 6) bekle(/Uzun dinlen/.test(await p.locator('[data-testid="akin-sonraki"]').innerText()) && await p.locator('.akin-kart.olu').count() === 1, 'altıncıdan sonra uzun dinlenme ya da ölü yok');
      await p.click('[data-testid="akin-sonraki"]');
      await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro') || !!document.querySelector('[data-testid="akin-teklif"]'));
    }
  };
  await altiSavas();
  await p.waitForSelector('[data-testid="akin-teklif"]');
  const can = () => p.evaluate(() => [...document.querySelectorAll('.akin-kart .akin-can')].map((x) => x.getAttribute('aria-label')));
  bekle((await can()).length === 4 && (await can()).every((x) => { const [a, b] = x.match(/\d+/g); return a === b; }), `dinlenmeden sonra herkes tam canda değil: ${await can()}`);
  await resim('12-malek-teklif', true);
  await p.goto(url);
  bekle(/7\/7\. savaş · Malek Koşusu/.test(await p.locator('[data-testid="home-akin"]').innerText()), 'ana menüde teklif sahnesindeki koşu yok');
  await p.click('[data-testid="home-akin"]');
  await p.waitForSelector('[data-testid="akin-teklif"]');
  bekle(await p.evaluate(() => [...document.querySelectorAll('.akin-sahne img')].every((i) => i.complete && i.naturalWidth > 0) && document.documentElement.scrollWidth <= window.innerWidth), 'teklif sahnesinin görseli ya da eni bozuk');
  adim('Malek Koşusu: altı savaş ödülsüz ve dinlenmesiz, ölen dirildi, teklif sahnesi sayfa yenilenince sürüyor');
  await p.click('[data-testid="akin-ret"]');
  await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  await bitirDon({ kazanan: 'enemies' });
  await p.waitForSelector('[data-testid="akin-deneme"]');
  bekle(/2\. deneme/.test(await p.locator('[data-testid="akin-teklif"]').innerText()) && /6\/7 ile bitir/.test(await p.locator('[data-testid="akin-bitir"]').innerText()), 'yenilgiden dönüş: deneme sayısı ya da bitirme yok');
  await resim('13-malek-donus', true);
  await p.click('[data-testid="akin-ret"]');
  await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  await bitirDon();
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  bekle(/7\/7 savaş kazanıldı · 2\. deneme/.test(await p.locator('main').innerText()), `Malek sonucu: ${await p.locator('main').innerText()}`);
  await resim('14-malek-zafer', true);
  await p.click('[data-testid="akin-yeni"]');
  bekle(/7\/7 · 2\. deneme/.test(await kartYazi('malek')) && /5\/5/.test(await kartYazi('karisik')), `Malek derecesi: ${await kartYazi('malek')}`);
  await malekBasla();
  await altiSavas();
  await p.click('[data-testid="akin-kabul"]');
  bekle(await p.locator('[data-testid="akin-sonuc"]').count() === 0, 'kabul sormadan bitirdi');
  await p.click('[data-testid="akin-onayla"]');
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  bekle(/Teklifi kabul ettin/.test(await p.locator('main').innerText()) && /6\/7 savaş/.test(await p.locator('main').innerText()) && !/Yeni zar/.test(await p.locator('main').innerText()), 'kabul sonucu yanlış');
  await resim('15-malek-kabul', true);
  await p.click('[data-testid="akin-yeni"]');
  bekle(/7\/7 · 2\. deneme/.test(await kartYazi('malek')), 'kabul iyi dereceyi ezdi');
  adim('Malek Koşusu: Kara\'ya yenilen 2. denemeyle döndü ve kazandı; ikinci koşuda teklif kabul edildi, derece korundu');

  // Kendi karakterleriyle: kopya oynar, sonda bir eşya asıl karaktere.
  await p.evaluate(async () => {
    const [veri, i18n, hazir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinHazir.ts'].map((x) => import(/* @vite-ignore */ x)));
    await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
    localStorage.setItem('rpg-battle-characters', JSON.stringify(hazir.hazirParti(5)));
  });
  await akinAc(p);
  // Uygulama yeni yazılmış kaydı açılışta sürümüyle bir kez yazar; karşılaştırma ondan sonra.
  await p.waitForFunction(() => !!JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].surum);
  const once = await p.evaluate(() => localStorage.getItem('rpg-battle-characters'));
  await p.waitForSelector('[data-testid="akin-basla"]');
  bekle(await p.locator('.akin-uye.on:not([disabled])').count() === 4, 'kendi kadrosu seçili gelmedi');
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  await savasiBitir(p, { olen: 0 });
  await akinAc(p);
  await p.click('[data-testid="akin-odul-esya"]');
  await p.locator('[data-testid="akin-al"]').first().click();
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  for (let i = 2; i <= 3; i++) await gec();
  const simdi = await p.evaluate(() => localStorage.getItem('rpg-battle-characters'));
  bekle(simdi === once, `koşu sürerken asıl karakter değişti: ${alanFarki(JSON.parse(once), JSON.parse(simdi)).join(', ')}`);
  await savasiBitir(p, { kazanan: 'enemies' });
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-ver"]');
  await resim('6-sonuc', true);
  const kim = await p.locator('[data-testid="akin-ver"]').first().innerText();
  await p.locator('[data-testid="akin-ver"]').first().click();
  await p.waitForSelector('.akin-verildi');
  const fark = await p.evaluate(([o, ad2]) => {
    const a = JSON.parse(o), b = JSON.parse(localStorage.getItem('rpg-battle-characters'));
    const i = b.findIndex((c) => c.sheet.name === ad2);
    const yeni = b[i].sheet.itemNames.filter((n) => !a[i].sheet.itemNames.includes(n));
    b[i].sheet.itemNames = a[i].sheet.itemNames;
    return { yeni, ayni: JSON.stringify(a) === JSON.stringify(b) };
  }, [once, kim]);
  bekle(fark.yeni.length === 1 && fark.ayni, `asıl karaktere yalnız bir eşya yazılmalıydı: ${JSON.stringify(fark)}`);
  bekle(await p.locator('[data-testid="akin-ver"]').count() === 0, 'ikinci eşya verilebiliyor');
  adim(`3 zaferden sonra yenilgide ${fark.yeni[0]} ${kim} karakterine yazıldı; ölüm ve başka alan yazılmadı`);

  // 7 savaş: bitiren, kazandıklarından birine ek olarak üç yeni eşyadan birini seçer.
  await p.click('[data-testid="akin-yeni"]');
  await p.getByRole('radio', { name: '7 savaş' }).click();
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  await gec('esya');
  for (let i = 2; i <= 6; i++) await gec();
  await savasiBitir(p);
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-ek-esya"]');
  bekle(await p.locator('[data-testid="akin-ek-esya"] .akin-odul').count() === 3, 'ek seçimde üç eşya yok');
  await resim('7-yedi', true);
  const say = () => p.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters')).flatMap((c) => c.sheet.itemNames).length);
  const ilk = await say();
  for (const x of ['akin-ek-esya', 'akin-esya']) { await p.locator(`[data-testid="${x}"] [data-testid="akin-ver"]`).first().click(); await p.waitForSelector(`[data-testid="${x}"] .akin-verildi`); }
  bekle(await say() === ilk + 2 && await p.locator('[data-testid="akin-ver"]').count() === 0, '7 savaşta iki eşya seçilmeliydi');
  adim('7 savaş bitti: ek seçimle birlikte iki eşya yazıldı');
  await ctx.close();
}

let sonuc = 0;
try {
  const yalniz = arg('yalniz');
  const l = [['telefon', { width: 390, height: 844 }], ['masaustu', { width: 1280, height: 800 }]].filter(([ad]) => !yalniz || ad === yalniz);
  for (const [ad, v] of l) await senaryo(ad, v);
  if (hatalar.length) throw new Error(`sayfa hataları:\n${hatalar.join('\n')}`);
  console.log('Akın uçtan uca: tamam');
} catch (e) { sonuc = 1; console.error(e); } finally { await browser.close(); await server.close(); }
process.exit(sonuc);
