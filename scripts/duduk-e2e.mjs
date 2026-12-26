/**
 * Görev YOLDAS-DUDUK uçtan uca (npm test dışında), telefon boyutunda (390 px):
 * - `akin`: karakter kartındaki düdükler; Akın savaşında "Yoldaş çağır" penceresi (süzgeç, arama, yıldız, soluk kart), yer seçme, yoldaşın
 *   turunu yapay zekânın oynaması, geri alma; dar haritada Dragon of Hexonia'nın küçülerek gelmesi.
 * - `oda`: Game Master ve oyuncu ayrı sekmelerde: izinsiz düğme soluk ve nedeniyle; Game Master savaşta izin verir, oyuncu kendi cihazından
 *   çağırır, iki ekranda da yoldaş görünür; izin geri alınınca savaştaki yoldaş kalır.
 *
 * Çalıştırma: `node scripts/duduk-e2e.mjs [--ekran <klasör>] [--bolum akin|oda]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const arg = (x) => { const i = process.argv.indexOf(`--${x}`); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('ekran'), bolum = arg('bolum');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };
const TELEFON = { viewport: { width: 390, height: 844 }, deviceScaleFactor: ekran ? 2 : 1, hasTouch: true, isMobile: true };
const sayfalar = {};
const sayfa = async (ctx, ad) => {
  const p = await ctx.newPage();
  sayfalar[ad] = p;
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  // Sekmelerin deposu ayrı (aynı tarayıcıda iki cihaz).
  await p.addInitScript((on) => {
    const g = Storage.prototype.getItem, s = Storage.prototype.setItem, r = Storage.prototype.removeItem;
    const k = (o, x) => (o === localStorage ? `${on}:${x}` : x);
    Storage.prototype.getItem = function (x) { return g.call(this, k(this, x)); };
    Storage.prototype.setItem = function (x, v) { s.call(this, k(this, x), v); };
    Storage.prototype.removeItem = function (x) { r.call(this, k(this, x)); };
    for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['son-video', 'off'], ['reactions', '{"player":"never","enemy":"ai"}']]) localStorage.setItem(`rpg-battle-${x}`, v);
  }, ad);
  await p.goto(url);
  return p;
};
const resim = async (p, ad) => { if (ekran) { await p.bringToFront(); await p.waitForTimeout(700); await p.screenshot({ path: join(ekran, `duduk-${ad}.png`) }); } };
const adim = (s) => console.log(`· ${s}`);
const tasmaz = async (p, yer) => bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${yer} yana taşıyor`);
const cekmeceAc = async (p) => { const t = p.locator('[data-testid="sheet-handle"][aria-expanded="false"]'); if (await t.count()) await t.click(); };
/** Özel ▸ Çağrılar'daki öğe. */
const cagriOgesi = async (p, key) => {
  await cekmeceAc(p);
  await p.locator('.radial-btn', { hasText: 'Özel' }).first().click();
  await p.waitForSelector('.menu-scroll');
  const sekme = p.getByRole('tab', { name: 'Büyü ve çağrılar' });
  if (await sekme.count()) await sekme.click();
  return p.locator('.menu-satir, .menu-scroll button', { hasText: key === 'companionCall' ? 'Yoldaş çağır' : 'Geri al' }).first();
};
/** Kadro: ilk karakter düdüklü. */
const kadroYaz = (p, seviye, dudukler) => p.evaluate(async ([sv, d]) => {
  const [f, r, v] = await Promise.all(['/src/screens/fixtures.ts', '/src/rules/duduk.ts', '/src/data/index.ts'].map((x) => import(/* @vite-ignore */ x)));
  await v.loadClassData();
  localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 4).map((c, i) => ({ ...c, id: `k${i + 1}`, sheet: (i ? [] : d).reduce((s, id) => r.dudukVer(s, id), { ...c.sheet, level: sv }) }))));
}, [seviye, dudukler]);
/** Süren Akın savaşının yerine seçilen haritada aynı kadroyla, düdüklünün sırasında bir savaş. */
const savasKur = (p, mapId, variantId, dusman) => p.evaluate(async ([harita, varyant, foe]) => {
  const [veri, i18n, akin, kur, motor, oturum, zar, durak] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinSave.ts', '/src/app/setup.ts', '/src/battle/index.ts', '/src/ui/session.ts', '/src/rules/dice.ts', '/src/app/durakSavasi.ts'].map((x) => import(/* @vite-ignore */ x)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const k = akin.loadAkin(), rng = zar.seededRng(4);
  const l = [...durak.durakPartisi(k.state), ...foe.flatMap(([id, n]) => Array.from({ length: n }, (_, i) => motor.combatantFromMonster(veri.getMonster(id), { id: `${id}${i}`, name: `${veri.getMonster(id).name} ${i + 1}` })))];
  let s = oturum.dispatch(kur.createMapBattle(l, { mapId: harita, variantId: varyant }, rng), { type: 'start_battle' }, rng, oturum.GM_CONTEXT);
  const ben = Object.values(s.state.combatants).find((c) => c.duduk).id, olay = { type: 'turn_ended', actorId: s.state.order[s.state.turnIndex], nextActorId: ben, round: 1 };
  s = { ...s, events: [...s.events, olay], state: motor.applyEvents(s.state, [olay]) };
  akin.saveAkinSavas(s);
  return ben;
}, [mapId, variantId, dusman]);
const akinSavasi = async (p) => {
  await p.goto(url);
  await p.click('[data-testid="home-akin"]');
  await p.click('[data-testid="akin-savas"]');
  await p.waitForSelector('.strip-item.now');
};
const akinBasla = async (p) => {
  await p.goto(url);
  await p.click('[data-testid="home-akin"]');
  await p.click('[data-testid="akin-basla"]:not([disabled])');
  await p.waitForSelector('.strip-item.now');
  await p.goto(url);
};
/** Parlayan yerlerden sahibine en yakın olmayan ama görünen birine dokunur. */
const yereDokun = async (p) => {
  await p.waitForSelector('.hx.summon');
  const nokta = await p.evaluate(() => {
    const l = [...document.querySelectorAll('.hx.summon')].map((x) => x.getBoundingClientRect()).filter((r) => r.width && r.top > 90 && r.bottom < window.innerHeight * 0.55 && r.left > 10 && r.right < window.innerWidth - 10)
      .map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })).filter((q) => document.elementFromPoint(q.x, q.y)?.closest('svg'));
    return l[Math.floor(l.length / 2)] ?? null;
  });
  bekle(nokta, 'görünen parlayan yer yok');
  await p.touchscreen.tap(nokta.x, nokta.y);
};
const simdiki = (p) => p.locator('.turn-strip .strip-item.now').first().getAttribute('aria-label').catch(() => null);
const sirada = (p, ad) => p.waitForFunction((a) => document.querySelector('.turn-strip .strip-item.now')?.getAttribute('aria-label')?.includes(a), ad);

async function akinBolumu() {
  const ctx = await browser.newContext(TELEFON), p = await sayfa(ctx, 'akin');
  await kadroYaz(p, 9, ['steel-whistle', 'golden-whistle', 'ruby-whistle']);
  await p.goto(url);
  await p.click('.home-card.player');
  const kart = p.locator('.char-card').first();
  await kart.locator('[data-testid="duduk-kati"] > summary').click();
  await p.waitForSelector('[data-testid="duduk-satir"]');
  bekle(await kart.locator('[data-testid="duduk-satir"]').count() === 3, 'kartta üç düdük yok');
  await tasmaz(p, 'karakter kartı');
  adim('karakter kartında üç düdük, sınırlarıyla');

  await akinBasla(p);
  await savasKur(p, 'orman-aciklik', 'gunduz', [['ogre', 3]]);
  await akinSavasi(p);
  await (await cagriOgesi(p, 'companionCall')).click();
  await p.waitForSelector('[data-testid="duduk-pencere"] [data-testid="duduk-kart"]');
  await p.click('[data-testid="duduk-golden-whistle"]');
  await tasmaz(p, 'çağırma penceresi');
  await resim(p, '1-pencere');
  await p.fill('[data-testid="duduk-ara"]', 'polar bear');
  await p.locator('.duduk-kart', { has: p.locator('[data-yoldas="polar-bear"]') }).locator('.duduk-yildiz').click();
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].sikYoldas?.[0]?.canavar === 'polar-bear');
  await p.fill('[data-testid="duduk-ara"]', 'tyrannosaurus');
  bekle(await p.locator('[data-yoldas="tyrannosaurus-rex"]').getAttribute('aria-disabled') === 'true', 'düdüğün gücünü aşan yaratık seçilebiliyor');
  await p.fill('[data-testid="duduk-ara"]', '');
  await p.click('[data-testid="duduk-suz-sik"]');
  await p.click('[data-yoldas="polar-bear"]');
  await p.waitForSelector('[data-testid="duduk-pencere"]', { state: 'detached' });
  await yereDokun(p);
  await p.waitForFunction(() => [...document.querySelectorAll('.turn-strip .strip-item')].some((x) => x.getAttribute('aria-label')?.includes('Polar Bear')));
  adim('pencere: süzgeç, yıldız kayda geçti, gücü aşan soluk; yer haritadan seçildi, Polar Bear geldi');
  bekle(/Eylem bu tur kullanıldı/.test(await (await cagriOgesi(p, 'companionRecall')).innerText()), 'geri alma aynı turda eylemsiz açık');
  await p.getByRole('button', { name: 'Vazgeç' }).first().click();
  await cekmeceAc(p);
  await p.getByRole('button', { name: /^Turu bitir/ }).first().click();
  await sirada(p, 'Polar Bear');
  await cekmeceAc(p);
  const yz = p.getByRole('button', { name: /Yapay zekâ oynasın/ }).first();
  await yz.waitFor();
  await resim(p, '2-savas');
  await yz.click();
  await p.waitForFunction(() => !document.querySelector('.turn-strip .strip-item.now')?.getAttribute('aria-label')?.includes('Polar Bear'));
  adim('yoldaş sahibinin hemen ardından oynadı; turunu yapay zekâ bitirdi');

  // Dar harita: Dragon of Hexonia küçülerek gelir.
  await p.goto(url);
  await p.evaluate(() => { for (const k of ['rpg-battle-akin', 'rpg-battle-akin-savas']) localStorage.removeItem(k); });
  await kadroYaz(p, 20, ['whistle-of-hexonia']);
  await akinBasla(p);
  await savasKur(p, 'kanyon-koprusu', 'varsayilan', [['ogre', 4]]);
  await akinSavasi(p);
  await (await cagriOgesi(p, 'companionCall')).click();
  await p.waitForSelector('[data-testid="duduk-boy"]');
  adim(`dar haritada kart: ${(await p.locator('[data-testid="duduk-boy"]').innerText()).trim()}`);
  await resim(p, '3a-dar-pencere');
  await p.click('[data-yoldas="dragon-of-hexonia-a"]');
  await yereDokun(p);
  await p.waitForFunction(() => [...document.querySelectorAll('.turn-strip .strip-item')].some((x) => x.getAttribute('aria-label')?.includes('Dragon of Hexonia')));
  await cekmeceAc(p);
  await p.getByRole('button', { name: /^Turu bitir/ }).first().click();
  await sirada(p, 'Dragon of Hexonia');
  const acik = p.locator('[data-testid="sheet-handle"][aria-expanded="true"]');
  if (await acik.count()) await acik.click();
  await p.waitForTimeout(5000);
  await resim(p, '3-dar-harita');
  const boy = await p.evaluate(async () => { const m = await import('/src/app/akinSave.ts'); return Object.values(m.loadAkinSavas().state.combatants).find((c) => c.yoldas)?.size; });
  bekle(['M', 'L', 'H'].includes(boy), `dar haritada boy ${boy}`);
  adim(`Dragon of Hexonia dar haritada küçülerek geldi (${boy})`);
  await ctx.close();
}

async function odaBolumu() {
  const ctx = await browser.newContext(TELEFON);
  const gm = await sayfa(ctx, 'gm'), oy = await sayfa(ctx, 'oyuncu');
  await kadroYaz(oy, 9, ['silver-whistle']);
  const ad = await oy.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].sheet.name);
  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  await gm.waitForSelector('[data-testid="oda-kod"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent()).trim();
  await oy.goto(url);
  await oy.click('.home-card.join');
  await oy.fill('[data-testid="oda-kod-gir"]', kod);
  await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await oy.waitForSelector('.oda-ready');
  await gm.locator('[data-testid="party-chip"]', { hasText: ad }).waitFor();
  bekle(/1 düdük · izin yok/.test(await gm.locator('[data-testid="duduk-dugme"]').first().innerText()), 'Game Master düğmesi izinsiz karakteri göstermiyor');
  await gm.click('[data-testid="map-start"]');
  await gm.click('[data-testid="battle-start"]');
  await gm.waitForSelector('[data-testid="battle-stage"]');
  await oy.waitForSelector('[data-testid="oda-izle-bar"]');
  // Düşmanın sırasında "oynat" (art arda gelen düşmanların hepsini oynar), partininkinde "Turu bitir"; oyuncunun sırasında ikisi de yok.
  for (let k = 0; k < 40 && !(await simdiki(gm))?.includes(ad); k++) {
    await cekmeceAc(gm).catch(() => {});
    const dusman = gm.locator('.hud-btn.enemy-play'), bitir = gm.getByRole('button', { name: /^Turu bitir/ });
    await ((await dusman.count()) ? dusman : bitir).first().click({ timeout: 1500 }).catch(() => {});
    await gm.waitForTimeout(400);
  }
  await sirada(oy, ad);
  await oy.bringToFront();
  const cagir = await cagriOgesi(oy, 'companionCall');
  bekle(/Game Master henüz yoldaş vermedi/.test(await cagir.evaluate((x) => x.parentElement.parentElement.innerText)), 'izinsiz düğmede neden yazmıyor');
  await resim(oy, 'oda-izinsiz');
  adim('oyuncu: "Yoldaş çağır" soluk, "Game Master henüz yoldaş vermedi"');

  await gm.bringToFront();
  await gm.locator('.turn-strip .strip-item.now').first().click();
  const izin = gm.locator('[data-testid="savas-izin"]');
  await izin.locator('> summary').click();
  await izin.locator('.duduk-tektek > summary').click();
  await izin.locator('[data-testid="izin-ara"]').fill('polar bear');
  await izin.locator('[data-izin="polar-bear"]').click();
  await izin.locator('[data-testid="izin-verildi"]').waitFor();
  await resim(gm, 'oda-gm-izin');
  adim('Game Master savaşta tek yaratık verdi');

  await oy.bringToFront();
  await oy.waitForFunction(() => !/Game Master henüz yoldaş vermedi/.test(document.body.innerText));
  await cagir.click();
  await oy.waitForSelector('[data-testid="duduk-kart"]');
  bekle(await oy.locator('[data-testid="duduk-kart"]').count() === 1, 'oyuncu yalnız izinli yaratığı görmüyor');
  await oy.click('[data-yoldas="polar-bear"]');
  await yereDokun(oy);
  for (const p of [oy, gm]) await p.waitForFunction(() => [...document.querySelectorAll('.turn-strip .strip-item')].some((x) => x.getAttribute('aria-label')?.includes('Polar Bear')));
  await gm.bringToFront();
  await izin.locator('[data-testid="izin-verildi"] button').first().click();
  await gm.waitForSelector('[data-testid="izin-hicbiri"]');
  await gm.waitForTimeout(400);
  for (const p of [oy, gm]) bekle(await p.evaluate(() => [...document.querySelectorAll('.turn-strip .strip-item')].some((x) => x.getAttribute('aria-label')?.includes('Polar Bear'))), 'izin geri alınınca savaştaki yoldaş kayboldu');
  adim('oyuncu kendi cihazından çağırdı, iki ekranda da var; izin geri alındı, yoldaş savaşta kaldı');
  await ctx.close();
}

let sonuc = 1;
try {
  const l = [...(bolum === 'oda' ? [] : [akinBolumu()]), ...(bolum === 'akin' ? [] : [odaBolumu()])];
  await Promise.all(l);
  sonuc = 0;
} catch (e) {
  console.error(e);
  if (ekran) for (const [ad, p] of Object.entries(sayfalar)) await p.screenshot({ path: join(ekran, `hata-${ad}.png`) }).catch(() => {});
} finally {
  if (hatalar.length) { console.error('sayfa hataları:', hatalar); sonuc = 1; }
  await browser.close();
  await server.close();
  process.exit(sonuc);
}
