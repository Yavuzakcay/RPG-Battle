/**
 * Görev MENU-HASAR-HAK uçtan uca (npm test dışında; gerçek tarayıcı): Büyü, Saldır, Özel ve Eşya menülerinde özet ve hak görünür,
 * bitmiş güç "Hak kalmadı" yazar, "Saldır, sonra hedef" akışı ek dokunuş istemez, 360 px'te hiçbir satır taşmaz ve en çok iki satırdır.
 * ⓘ açıklama kartı: hedef seçmeden açılır, menüyü ve satırı değiştirmez, kapalı satırda nedeni yazar, dışarı dokununca, Esc ile ve geri tuşuyla kapanır.
 * Çalıştırma: `node scripts/menu-ozet-e2e.mjs [--ekran <klasör>] [--en] [--yalniz-ekran] [--yalniz <sahne,…>]` (tarayıcı `PW_CHROMIUM`, yoksa Playwright'ınki).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (ad) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('--ekran');
const en = process.argv.includes('--en');
const yalnizEkran = process.argv.includes('--yalniz-ekran');
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (k, m) => { if (!k) throw new Error(m); };

/** Sıra `parti`nin ilk karakterinde; `degis`: savaşçıya yazılan alanlar (harcanmış hak). */
const kur = (p, s) => p.evaluate(async (s) => {
  const [veri, i18n, setup, oturum, haritalar, denge, motor, zemin, kayit] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/map/maps.ts', '/src/sim/balance.ts', '/src/battle/index.ts', '/src/battle/movement.ts', '/src/app/battleSave.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  await import('/src/content/store.ts').then((m) => { m.applyStoredContent(); return m.loadLocalFolder(); });
  const sheet = { ...denge.partyAt(s.seviye, `k18-${s.sinif}`).find((x) => x.classId === s.sinif), name: 'Kahraman', ...s.sheet };
  if (s.esya) sheet.itemNames = [...(sheet.itemNames ?? []), ...s.esya];
  localStorage.setItem('rpg-battle-characters', JSON.stringify([{ id: 'a', sheet }]));
  const plan = { party: [{ id: 'a', sheet }], enemies: [{ monster: veri.getMonster('ogre'), count: 1 }], mapId: 'orman', variantId: haritalar.getMap('orman').variants[0].id };
  const rng = denge.seeded(5);
  let o = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rng), { type: 'start_battle' }, rng);
  if (o.error) throw new Error(o.error);
  const ben = Object.values(o.state.combatants).find((c) => c.side === 'party').id, ogre = Object.values(o.state.combatants).find((c) => c.monsterId === 'ogre').id;
  const cols = o.state.map.tiles[0].length, rows = o.state.map.tiles.length;
  const sigar = (kim, h) => !zemin.bodyFitProblem(o.state, o.state.combatants[kim], h, [kim]);
  const hepsi = Array.from({ length: cols * rows }, (_, n) => ({ col: n % cols, row: Math.floor(n / cols) }));
  const yakin = (kim, h) => hepsi.filter((x) => sigar(kim, x)).sort((a, b) => Math.abs(a.col - h.col) + Math.abs(a.row - h.row) - Math.abs(b.col - h.col) - Math.abs(b.row - h.row))[0];
  const isinla = (kim, h) => { const ek = [{ type: 'teleported', actorId: kim, to: yakin(kim, h) }]; o = { ...o, events: [...o.events, ...ek], state: motor.applyEvents(o.state, ek) }; };
  const orta = { col: Math.floor(cols / 2), row: Math.floor(rows / 2) };
  isinla(ben, orta); isinla(ogre, { col: orta.col + 3, row: orta.row });
  for (let n = 0; n < 4 && o.state.order[o.state.turnIndex] !== ben; n++) o = oturum.dispatch(o, { type: 'end_turn', actorId: o.state.order[o.state.turnIndex] }, rng);
  const c = o.state.combatants[ben];
  // Harcanmış hak olayla (kayıt olaylardan yeniden oynatılır).
  const harca = [...Object.entries(s.kaynak ?? {}).map(([feature, remaining]) => ({ type: 'feature_used', actorId: ben, feature, remaining })),
    ...(s.slot ?? []).flatMap((n, i) => (n === c.spellSlots[i] ? [] : [{ type: 'slot_spent', actorId: ben, level: i + 1, remaining: n }]))];
  o = { ...o, events: [...o.events, ...harca], state: motor.applyEvents(o.state, harca) };
  if (!kayit.saveBattle(o)) throw new Error('kayıt yazılamadı');
}, s);

const SAHNELER = [
  { ad: 'buyu', sinif: 'wizard', seviye: 7, slot: [4, 1, 2, 1, 0, 0, 0, 0, 0], menu: 'spell', sekme: 3, metin: ['●●○', '2/3', '8d6 ateş · ort. 28 · 20 ft küre · DEX DC 15', '150 ft'], kart: ['Fireball', 'kurtarma tutarsa yarı hasar', '4. seviye: 9d6 ateş · ort. 31,5', '2/3', '20 ft küre'] },
  { ad: 'buyu-pact', sinif: 'warlock', seviye: 11, slot: [0, 0, 0, 0, 1, 0, 0, 0, 0], menu: 'spell', sekme: 0, metin: ['Pact', '1/3', 'sınırsız'] },
  { ad: 'saldir', sinif: 'barbarian', seviye: 7, esya: ['Weapon of Warning'], menu: 'attack', metin: ['Weapon of Warning (Greataxe)', 'Bu tur kalan vuruş: 2', 'ort. 12,5', '+2 koşullu (Rage)', 'erişim 5 ft', '20/60 ft'], kart: ['Weapon of Warning', 'ort. 12,5', '+2 koşullu (Rage)', 'Attack eyleminin bir saldırısı'] },
  { ad: 'saldir-rogue', sinif: 'rogue', seviye: 7, menu: 'attack', metin: ['+4d6 koşullu (Sneak Attack)', '80/320 ft'] },
  { ad: 'saldir-cok', sinif: 'barbarian', seviye: 7, esya: ['Weapon of Warning', 'Vicious Weapon', 'Dagger of Venom'], menu: 'attack', metin: ['Bu tur kalan vuruş: 2'], kart: ['Greataxe', 'ort. 12,5'] },
  { ad: 'nefes', sinif: 'fighter', seviye: 7, sheet: { raceId: 'dragonborn' }, menu: 'special', ikinci: /Nefes|Breath/, metin: ['uzun dinlenmede dolar'], kart: ['koni', 'kurtarma tutarsa yarı hasar', 'DEX DC'] },
  { ad: 'ozel', sinif: 'paladin', seviye: 7, kaynak: { channelDivinity: 0, layOnHands: 20 }, menu: 'special', metin: ['Hak kalmadı · kısa dinlenme +1, uzun hepsi', '0/2'], kart: ['Divine Sense', 'Şu an yapılamaz: Hak kalmadı', '0/2'] },
  { ad: 'ozel-monk', sinif: 'monk', seviye: 7, kaynak: { wholenessOfBody: 0 }, menu: 'special', metin: ['1d8+4 ezici · ort. 8,5'], kart: ['Flurry of Blows', 'Bonus eylem', 'ort. 17'] },
  { ad: 'ozel-druid', sinif: 'druid', seviye: 7, kaynak: { wildShape: 0 }, menu: 'special', metin: ['Hak kalmadı'], kart: ["Land's Aid", 'Şu an yapılamaz: Hak kalmadı', '0/3'] },
  { ad: 'esya', sinif: 'cleric', seviye: 7, esya: ['Potion of Healing', 'Acid (vial)'], menu: 'items', metin: ['1 adet', '2d4+2 can · ort. 7', '2d6 asit · ort. 7'], kart: ['Potion of Healing', '2d4+2 can · ort. 7', 'Bonus eylem', '1 adet'] },
];
const EKRANLAR = [['masaustu', { width: 1280, height: 800 }], ['telefon', { width: 360, height: 740 }]];
try {
  const isler = SAHNELER.filter((s) => !arg('--yalniz') || arg('--yalniz').split(',').includes(s.ad)).flatMap((s) => EKRANLAR.map(([cihaz, viewport]) => ({ s, cihaz, viewport })));
  const calis = async ({ s, cihaz, viewport }) => {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: ekran ? 2 : 1, hasTouch: cihaz === 'telefon' });
    await ctx.addInitScript((dil) => {
      for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali'], ...(dil ? [['lang', 'en']] : [])]) localStorage.setItem(`rpg-battle-${k}`, v);
    }, en);
    const p = await ctx.newPage();
    p.setDefaultTimeout(30_000);
    p.on('pageerror', (e) => hatalar.push(`${s.ad} ${cihaz}: ${e}`));
    await p.goto(url);
    await kur(p, s);
    await p.goto(url); await p.click('[data-testid="home-resume"]'); await p.waitForSelector('[data-testid="battle-stage"]');
    await p.locator('button', { hasText: /^(Kapat|Close)$/ }).first().click({ timeout: 1200 }).catch(() => {});
    if (!(await p.locator(`[data-eylem="${s.menu}"]`).first().isVisible().catch(() => false))) await p.locator('[data-testid="sheet"] button').first().click().catch(() => {});
    await p.locator(`[data-eylem="${s.menu}"]`).first().click();
    if (s.ikinci) await p.locator('.menu-satir', { hasText: s.ikinci }).first().click();
    if (s.sekme !== undefined) await p.locator(`[data-seviye="${s.sekme}"]`).click();
    await p.waitForTimeout(300);
    if (ekran) await p.screenshot({ path: join(ekran, `${s.ad}-${cihaz}.png`) });
    if (s.kart) await kart(p, s, cihaz);
    if (cihaz === 'telefon' && !yalnizEkran) await tara(p, s);
    if (!yalnizEkran) await denetle(p, s, cihaz);
    await ctx.close();
    console.log(`tamam: ${s.ad} ${cihaz}`);
  };
  // İlk sahne tek başına (geliştirme sunucusu modülleri derler), sonrakiler dörder dörder.
  await calis(isler.shift());
  await Promise.all(Array.from({ length: 4 }, async () => { for (let is = isler.shift(); is; is = isler.shift()) await calis(is); }));
  bekle(!hatalar.length, hatalar.join('\n'));
} finally { await browser.close(); await server.close(); }

/** Satırlar en çok iki satır (ad + özet; hak ve neden kendi satırında), hiçbir parça kutusundan taşmaz; beklenen metin görünür. */
async function denetle(p, s, cihaz) {
  const r = await p.evaluate(() => {
    const kap = [...document.querySelectorAll('.bubble, .hedef-oncesi')].filter((e) => e.checkVisibility({ visibilityProperty: true }));
    const tasan = kap.flatMap((k) => [k, ...k.querySelectorAll('.menu-satir, .menu-ozet, .hedef-oncesi p')]).filter((e) => { const b = e.getBoundingClientRect(); return !e.closest('.menu-tabs') && (b.right > innerWidth + 1 || b.left < -1); }).length;
    const uzun = [...document.querySelectorAll('.bubble .menu-ozet, .hedef-oncesi p')].filter((e) => e.getBoundingClientRect().height > 2 * 13 * 1.35 + 2).length;
    return { tasan, uzun, yatay: document.documentElement.scrollWidth > innerWidth + 1, metin: kap.map((k) => k.innerText).join('\n') };
  });
  const yer = `${s.ad} ${cihaz}`;
  bekle(!r.tasan && !r.yatay, `${yer}: taşan öğe ${r.tasan}`);
  bekle(!r.uzun, `${yer}: iki satırdan uzun ${r.uzun}`);
  for (const m of en ? [] : s.metin ?? []) bekle(r.metin.includes(m), `${yer}: "${m}" yok\n${r.metin}`);
  if (s.menu !== 'attack') return;
  // Akışa ek dokunuş gelmedi: "Saldır"dan sonra tek dokunuşla hedef seçilir, liste yerini önizleme kartına bırakır.
  const k = await p.locator('.token.enemies image').first().boundingBox();
  await p.mouse.click(k.x + k.width / 2, k.y + k.height * 0.7);
  await p.waitForSelector('.bubble .choice');
  bekle(await p.locator('.hedef-oncesi').count() === 0, `${yer}: hedef seçilince liste kaldı`);
}

/** ⓘ kartı: açılır, tam okunur, menüyü bozmadan üç yoldan kapanır. */
async function kart(p, s, cihaz) {
  const yer = `${s.ad} ${cihaz} kart`;
  const menu = () => p.evaluate(() => [...document.querySelectorAll('.bubble .menu-satir, .hedef-oncesi p')].map((e) => e.innerText).join('|'));
  const once = await menu();
  const dugme = en ? p.locator('.menu-bilgi').first() : p.locator(`.menu-bilgi[aria-label*="${s.kart[0]}"]`).first();
  await dugme.scrollIntoViewIfNeeded();
  const b = await dugme.boundingBox();
  bekle(b.width >= 40 && b.height >= 40, `${yer}: ⓘ ${b.width}×${b.height}`);
  await dugme.click();
  const k = p.locator('[data-testid="bilgi-kart"]');
  await k.waitFor();
  await p.waitForTimeout(200);
  if (ekran) await p.screenshot({ path: join(ekran, `kart-${s.ad}-${cihaz}.png`) });
  const r = await k.evaluate((e) => { const c = e.getBoundingClientRect(); return { metin: e.innerText, sigar: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight,
    kesik: [...e.querySelectorAll('*')].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline').length, odak: e.contains(document.activeElement) }; });
  bekle(r.sigar && !r.kesik, `${yer}: taşıyor (kesik ${r.kesik})`);
  bekle(r.odak, `${yer}: odak kartta değil`);
  for (const m of en ? [] : s.kart) bekle(r.metin.includes(m), `${yer}: "${m}" yok\n${r.metin}`);
  await p.keyboard.press('Escape'); await k.waitFor({ state: 'detached' });
  bekle(await dugme.evaluate((e) => e === document.activeElement), `${yer}: odak ⓘ'ye dönmedi`);
  bekle(await menu() === once, `${yer}: Esc menüyü değiştirdi`);
  await p.keyboard.press('Enter'); await k.waitFor();
  await p.mouse.click(6, 6); await k.waitFor({ state: 'detached' });
  await dugme.click(); await k.waitFor(); await p.goBack(); await k.waitFor({ state: 'detached' });
  bekle(await menu() === once, `${yer}: kart menüyü değiştirdi`);
  const daha = p.locator('.daha-silah');
  if (await daha.count()) {
    bekle((await daha.boundingBox()).height >= 40, `${yer}: "+N silah" alçak`);
    await daha.click(); await p.waitForSelector('[data-testid="sheet"].open');
    bekle(await daha.count() === 0 && await p.locator('.hedef-oncesi .menu-bilgi').count() > 5, `${yer}: çekmece bütün silahları göstermedi`);
    if (ekran) await p.screenshot({ path: join(ekran, `cekmece-${s.ad}-${cihaz}.png`) });
    await p.click('[data-testid="sheet-handle"]');
  }
}

/** Menüdeki her satırın kartı (bütün sekmeler): açıklaması var, satırdaki (kesilen dahil) her parça kartta okunur, taşmaz. */
async function tara(p, s) {
  const r = await p.evaluate(async () => {
    const bekle = async (f) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((x) => setTimeout(x, 5)); return f(); };
    const kart = () => document.querySelector('[data-testid="bilgi-kart"]');
    const sorun = []; let n = 0;
    const sekme = () => [...document.querySelectorAll('.menu-tabs button')];
    const once = sekme().findIndex((b) => b.getAttribute('aria-selected') === 'true');
    const gez = async () => {
      for (const d of [...document.querySelectorAll('.menu-kap')].filter((e) => e.checkVisibility())) {
        const ad = d.querySelector('.menu-bilgi').getAttribute('aria-label');
        const satir = d.querySelector('.menu-ozet')?.title ?? d.querySelector('p span')?.textContent ?? '';
        d.querySelector('.menu-bilgi').click();
        if (!await bekle(kart)) { sorun.push(`${ad}: açılmadı`); continue; }
        await bekle(() => kart().querySelector('.bilgi-govde > p:not(.bilgi-neden):not(.bilgi-not)'));
        n++;
        const duz = (x) => x.replace(/\s+/g, ' ').toLocaleLowerCase('tr');
        const metin = duz(kart().innerText);
        if (!kart().querySelector('.bilgi-govde > p:not(.bilgi-neden):not(.bilgi-not)')) sorun.push(`${ad}: açıklama yok`);
        const yok = satir.split(/ · |\. /).map((x) => duz(x).replace(/^isabet (?=[+−-])| to hit$|\.$/g, '').trim()).filter((x) => x && !metin.includes(x));
        if (yok.length) sorun.push(`${ad}: kartta yok: ${yok.join(' | ')}`);
        if (/undefined|NaN|\[object|[a-z]:[a-z]+-[a-z]/.test(kart().innerText)) sorun.push(`${ad}: ham metin`);
        if (kart().scrollWidth > kart().clientWidth + 1) sorun.push(`${ad}: taşıyor`);
        kart().querySelector('header button').click();
        await bekle(() => !kart());
      }
    };
    if (!sekme().length) await gez();
    for (let i = 0; i < sekme().length; i++) { sekme()[i].click(); await new Promise((x) => setTimeout(x, 60)); await gez(); }
    if (once >= 0) { sekme()[once].click(); await new Promise((x) => setTimeout(x, 60)); }
    return { n, sorun };
  });
  console.log(`  ${s.ad}: ${r.n} kart`);
  if (r.sorun.length) hatalar.push(`${s.ad} kart taraması:\n${r.sorun.join('\n')}`);
}
