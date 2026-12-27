/**
 * Görev DOKUNMA uçtan uca (npm test dışında), telefon dikey (390×844, dokunmatik). 3 ft haritada (Kemik Açıklığı) hazır savaş kayıttan açılır:
 * gövdenin tam ortasına (üç altıgenin birleştiği nokta) gerçek dokunuşla kendi menüsü, düşman hedefi ve dost; hedefin üç
 * altıgeni de boyalı; Fire Bolt boş yere iki dokunuş; geri tuşunun sırası ve ana ekrandan çıkış; kendiliğinden oynayan düşman; baygın
 * karakterin menüsü; sihirbazdan kaydetmeden çıkma sorusu; büyüye bağışık hedefte tepki sorusu; Power Word Stun, Prismatic Spray ve
 * Reverse Gravity'nin hedef ya da nişan sorması (HEDEF-SOR); özel ok istemi ve "Bu tur sorma" (KATALOG-GUC; 390 ve 320 px). Ekran görüntüsü `--ekran <klasör>`.
 *
 * Çalıştırma: `node scripts/dokunma-e2e.mjs [--ekran <klasör>] [--bolum savas|sihirbaz|tepki|soz|ok]` (Vite geliştirme sunucusu kendiliğinden
 * açılır; bölümler birbirinden bağımsızdır, verilmezse hepsi sırayla).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const b = process.argv.indexOf('--bolum');
const bolum = (ad) => b < 0 || process.argv[b + 1] === ad;
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: ekran ? 2 : 1 });
await ctx.addInitScript(() => { for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali'], ['ilk-savas', 'atlandi']]) localStorage.setItem(`rpg-battle-${k}`, v); });
const p = await ctx.newPage();
p.setDefaultTimeout(30_000);
const hatalar = [];
p.on('pageerror', (e) => hatalar.push(String(e)));
const adim = (s) => console.log(`· ${s}`);
const bekle = (k, m) => { if (!k) throw new Error(m); };
const cek = async (n) => { if (ekran) { await p.waitForTimeout(350); await p.screenshot({ path: join(ekran, `${n}.png`) }); } };

/** Hazır savaş: sırada Mira (Wizard), yanında Bor, iki kurt; kayda yazılır. `baygin`: Mira 0 HP'de başlar. `bagisik` N: Mira'da Hellish
 * Rebuke var, N. seviye ve altı büyüye bağışık kurt yanında, hep isabet eder ve sıra onda. */
const kur = (secim) => p.evaluate(async ({ baygin: yatan, bagisik, soz, oklar }) => {
  const [{ loadMonsters, loadClassData, getMonster }, kurulum, oturum, kayit, zar, ornek] = await Promise.all([import('/src/data/index.ts'), import('/src/app/setup.ts'),
    import('/src/ui/session.ts'), import('/src/app/battleSave.ts'), import('/src/rules/dice.ts'), import('/src/screens/fixtures.ts')]);
  await Promise.all([loadMonsters(), loadClassData()]);
  const party = ornek.demoCharacters();
  const plan = { party: party.map((c) => ({ id: c.id, sheet: c.id === party[0].id ? oklar ? { ...c.sheet, classId: 'fighter', level: 5, subclassId: undefined, spellNames: [], weapons: [{ name: 'Longbow' }], itemNames: oklar } : { ...c.sheet, spellNames: bagisik ? ['Fire Bolt', 'Hellish Rebuke'] : [...new Set([...c.sheet.spellNames, 'Fire Bolt'])] } : c.sheet })), enemies: [{ monster: getMonster('wolf'), count: 2 }], mapId: 'orman-kemik-acikligi', variantId: 'gunduz' };
  for (let tohum = 1; tohum < 200; tohum++) {
    const rng = zar.seededRng(tohum);
    let s = kurulum.createMapBattle(kurulum.planParticipants(plan), plan, rng);
    for (const [id, col, row] of [['pc1', 14, 7], ['pc2', 11, 7], ['foe1', bagisik ? 16 : 17, 7], ['foe2', 27, 7]]) {
      s = oturum.dispatch(s, { type: 'place', actorId: id, at: { col, row } }, rng, oturum.GM_CONTEXT);
      if (s.error) return s.error;
    }
    s = oturum.dispatch(s, { type: 'start_battle' }, rng);
    if (s.error) return s.error;
    if (s.state.order[s.state.turnIndex] !== (bagisik ? 'foe1' : 'pc1')) continue;
    if (!kayit.saveBattle(s)) return 'kayıt yazılamadı';
    if (yatan) {
      const k = JSON.parse(localStorage.getItem('rpg-battle-save'));
      const c = k.events.find((e) => e.type === 'battle_started').state.combatants.pc1;
      Object.assign(c, { hp: 0, life: 'dying', conditions: ['Unconscious', 'Prone'] });
      localStorage.setItem('rpg-battle-save', JSON.stringify(k));
    }
    if (soz) {
      const k = JSON.parse(localStorage.getItem('rpg-battle-save'));
      const { pc1, foe1 } = k.events.find((e) => e.type === 'battle_started').state.combatants;
      Object.assign(pc1, { spellNames: soz, spellSlots: [4, 3, 3, 3, 3, 1, 1, 1, 1] });
      Object.assign(foe1, { hp: 120, maxHp: 120 });
      localStorage.setItem('rpg-battle-save', JSON.stringify(k));
    }
    if (oklar) {
      const k = JSON.parse(localStorage.getItem('rpg-battle-save'));
      Object.assign(k.events.find((e) => e.type === 'battle_started').state.combatants.foe1, { hp: 300, maxHp: 300, ac: 5 });
      localStorage.setItem('rpg-battle-save', JSON.stringify(k));
    }
    if (bagisik) {
      const k = JSON.parse(localStorage.getItem('rpg-battle-save'));
      const { foe1 } = k.events.find((e) => e.type === 'battle_started').state.combatants;
      Object.assign(foe1, { buyuSeviyeBagisik: bagisik, attacks: foe1.attacks.map((a) => ({ ...a, bonus: 40 })) });
      localStorage.setItem('rpg-battle-save', JSON.stringify(k));
    }
    return null;
  }
  return 'beklenen yaratık ilk sırayı alamadı';
}, { baygin: false, bagisik: 0, soz: null, oklar: null, ...secim });
const ac = async (secim = {}) => {
  await p.goto(url);
  const h = await kur(secim);
  bekle(h === null, `kurulum: ${h}`);
  await p.reload();
  await p.tap('[data-testid="home-resume"]');
  await p.waitForSelector('[data-testid="sheet"]');
  await p.waitForTimeout(300);
};
/** Yaratığın gövde altıgenlerinin ekrandaki ortası (px) ve altıgen merkezleri. `yer`: çapa. */
const govde = (id, yer) => p.evaluate(async ([kim, at]) => {
  const [{ bodyOf }, { hexCenter }, { loadBattle }, { loadMonsters, loadClassData }] = await Promise.all([import('/src/battle/body.ts'), import('/src/ui/mapView.ts'), import('/src/app/battleSave.ts'), import('/src/data/index.ts')]);
  await Promise.all([loadMonsters(), loadClassData()]);
  const st = loadBattle().session.state;
  const c = { ...st.combatants[kim], ...(at ? { pos: at } : {}) };
  const m = document.querySelector('.body-base polygon').getScreenCTM();
  const px = (o) => ({ x: o.x * m.a + m.e, y: o.y * m.d + m.f });
  const hex = bodyOf(st, c).map((h) => ({ ...h, ...px(hexCenter(h)) }));
  const orta = { x: hex.reduce((n, h) => n + h.x, 0) / hex.length, y: hex.reduce((n, h) => n + h.y, 0) / hex.length };
  return { orta, hex, uzerinde: document.elementFromPoint(orta.x, orta.y)?.tagName ?? null };
}, [id, yer ?? null]);
const dokun = async (n) => {
  bekle(n.x > 0 && n.x < 390 && n.y > 48 && n.y < 844, `ekran dışına dokunuş: ${Math.round(n.x)},${Math.round(n.y)}`); await p.touchscreen.tap(n.x, n.y); await p.waitForTimeout(200); };
/** Hedef balonunun ilk satırı (yoksa boş). */
const balon = () => p.locator('.pt-body .bubble').first().textContent({ timeout: 1000 }).catch(() => '');
const acikMi = () => p.locator('[data-testid="sheet"].open').count().then((n) => n > 0);
const cubuk = () => p.locator('.pt-label').textContent();
const geri = async () => { await p.goBack({ waitUntil: 'commit' }).catch(() => null); await p.waitForTimeout(250); };
const eylemHarcandi = () => p.locator('.economy span').first().evaluate((e) => e.className.includes('spent'));
let sonuc = 1;
try {
  if (bolum('savas')) {
  await ac();
  // 1) Kendi ortası: menü açılır, yürümez.
  const ben = await govde('pc1');
  bekle(ben.hex.length === 3, `Medium 3 altıgen değil: ${ben.hex.length}`);
  if (await acikMi()) await dokun(ben.orta);
  bekle(!(await acikMi()), 'menü kapalı başlamadı');
  const m0 = await govde('pc1');
  adim(`gövde ortasında ${m0.uzerinde} (${ben.hex.map((h) => `${h.col},${h.row}`).join(' ')})`);
  await dokun(m0.orta);
  bekle(await acikMi(), 'kendi ortasına dokununca menü açılmadı');
  await cek('kendi-menusu');
  adim('kendi ortasına dokunuş menüyü açtı');

  // 2) Saldırı kipinde kurdun ortası: hedef seçilir; üç altıgeni de boyalı. Dostun ortası hiçbir şey yapmaz.
  await p.locator('[data-eylem="spell"]').tap();
  await p.locator('[data-buyu="fire-bolt"]').first().tap();
  const kurt = await govde('foe1');
  const boyali = await p.evaluate((hs) => { const pol = [...document.querySelectorAll('polygon.hx')]; return hs.map((h) => pol.filter((q) => { const r = q.getBoundingClientRect(); return Math.hypot(r.x + r.width / 2 - h.x, r.y + r.height / 2 - h.y) < 3; }).map((q) => q.getAttribute('class')).join('|')); }, kurt.hex);
  bekle(boyali.length === 3 && boyali.every((x) => /pick/.test(x)), `hedefin altıgenleri boyalı değil: ${JSON.stringify(boyali)}`);
  adim(`hedefin üç altıgeni boyalı (${boyali[0]})`);
  const dost = await govde('pc2');
  await dokun(dost.orta);
  bekle(/^Bor/.test(await balon()), `dostun ortası Bor'u seçmedi: ${await balon()}`);
  await dokun((await govde('foe1')).orta);
  bekle(/Wolf/.test(await balon()), `kurdun ortasına dokununca hedef seçilmedi: ${await balon()}`);
  await cek('kurt-hedef');
  adim('dostun (onaylı dost hedefi) ve kurdun ortasına dokunuş onları seçti');

  // 3) Boş yere Fire Bolt: ilk dokunuş nişan, ikincisi atış. Geri: önce balon, sonra kip.
  await geri();
  bekle(await p.locator('.pt-body .bubble').count() === 0, 'geri tuşu hedef balonunu kapatmadı');
  const bos = await govde('pc1', { col: 14, row: 4 });
  await dokun(bos.hex[0]);
  bekle(await p.locator('[data-testid="bos-atis"]').count() === 1, 'ilk dokunuş nişan almadı');
  bekle(!(await eylemHarcandi()), 'ilk dokunuş eylemi harcadı');
  await cek('bos-atis');
  await geri();
  bekle(await p.locator('[data-testid="bos-atis"]').count() === 0, 'geri tuşu nişanı bırakmadı');
  await dokun((await govde('pc1', { col: 14, row: 4 })).hex[0]);
  await dokun((await govde('pc1', { col: 14, row: 4 })).hex[0]);
  bekle(await eylemHarcandi(), 'ikinci dokunuş büyüyü atmadı');
  adim('boş altıgene Fire Bolt: ilk dokunuş nişan, ikincisi atış');

  // 4) Geri tuşu sırası: çekmece → alt çekmece → soru → (vazgeç) → soru → çık → ana ekran → çıkış.
  await p.locator('.turn-strip .strip-item').first().tap();
  bekle(await p.locator('.drawer').count() > 0, 'yaratık çekmecesi açılmadı');
  await geri();
  bekle(await p.locator('.drawer').count() === 0, 'geri tuşu yaratık çekmecesini kapatmadı');
  if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
  bekle(await acikMi(), 'alt çekmece açılmadı');
  await geri();
  bekle(!(await acikMi()) && await p.locator('[data-testid="cikis-soru"]').count() === 0, 'geri tuşu alt çekmeceyi kapatmadı');
  await geri();
  bekle(/kayıtlı/.test(await p.locator('[data-testid="cikis-soru"]').textContent()), 'çıkış sorusu gelmedi');
  await cek('cikis-sorusu');
  await geri();
  bekle(await p.locator('[data-testid="cikis-soru"]').count() === 0, 'geri tuşu soruyu kapatmadı');
  bekle(await p.locator('[data-testid="sheet"]').count() === 1, 'savaştan çıkıldı');
  await geri();
  await p.tap('[data-testid="cikis-onay"]');
  await p.waitForSelector('[data-testid="map-region"]');
  await geri();
  await p.waitForSelector('[data-testid="home-room-create"]');
  await p.waitForTimeout(300);
  const derin = await p.evaluate(() => history.state?.geri);
  bekle(derin === 0, `ana ekranda nöbetçi kaldı: ${derin}`);
  adim('geri tuşu: çekmece → alt çekmece → soru → kurulum → ana ekran; ana ekranda bir geri çıkarır');
  await p.tap('[data-testid="home-dex"]');
  await p.waitForSelector('.menu-screen, .ddk');
  await p.waitForTimeout(300);
  await geri();
  await p.waitForSelector('[data-testid="home-room-create"]');
  adim('Dungeondex\'ten geri ana ekrana döndü');

  // 5) Baygın karakterin sırası.
  await ac({ baygin: true });
  if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
  const pasif = await p.locator('.radial-btn.disabled').count(), hepsi = await p.locator('.radial-btn').count();
  bekle(pasif === hepsi - 1, `baygın menüde ${pasif}/${hepsi} pasif`);
  bekle(/Baygın/.test(await cubuk()) || await p.locator('.radial-btn.onde').count() === 1, 'neden ya da öne çıkan Turu bitir yok');
  await cek('baygin');
  adim(`baygın: ${pasif}/${hepsi} düğme pasif, "Turu bitir" önde`);

  // 6) Düşmanlar kendiliğinden: anahtar açılınca kurtlar düğmesiz oynar.
  await p.locator('.hud-corner.tl > .hud-btn').tap();
  await p.tap('[data-testid="oto-dusman"]');
  await geri();
  bekle(await p.locator('.hud-pop').count() === 0, 'geri tuşu ≡ menüsünü kapatmadı');
  await p.tap('[data-testid="engel-bitir"]').catch(() => p.locator('.radial-btn.onde').tap());
  for (let k = 0; k < 60 && await p.locator('.turn-strip .strip-item').first().getAttribute('data-side') === 'enemies'; k++) await p.waitForTimeout(250);
  const taraf = await p.locator('.turn-strip .strip-item').first().getAttribute('data-side');
  bekle(taraf === 'party' || await p.locator('.hud-banner.summary').count() > 0, `düşmanlar kendiliğinden oynamadı (${taraf})`);
  adim('düşmanlar kendiliğinden oynadı');

  // 7) Savaş bitince (düşmanlar teslim): çekmece ve zar tepsisi yok, sonuç tablosu bütün alanda.
  await p.locator('.turn-strip [data-side="enemies"]').first().tap();
  await p.locator('[data-testid="teslim-satiri"] button').last().tap();
  await p.locator('[data-testid="teslim-onay"] button').last().tap();
  await p.waitForSelector('.hud-banner.summary');
  bekle(await p.locator('[data-testid="sheet"]').count() === 0 && await p.locator('.dice-tray').count() === 0, 'biten savaşta çekmece ya da zar tepsisi kaldı');
  const sonucKutusu = await p.locator('.hud-banner.summary').boundingBox();
  bekle(sonucKutusu.y >= 48 && sonucKutusu.y + sonucKutusu.height <= 844, 'sonuç tablosu ekrana sığmıyor');
  await cek('sonuc');
  adim(`sonuç tablosu ${Math.round(sonucKutusu.height)} px, çekmece yok`);
  }

  if (bolum('sihirbaz')) {
  // 8) Sihirbazdan çıkış: değişiklik yoksa sormaz; varsa ‹ ve geri tuşu sorar, vazgeçince değişiklik durur.
  const soru = () => p.locator('[data-testid="cikis-soru"]').count();
  const yeniKarakter = async () => { await p.getByRole('button', { name: 'Yeni karakter' }).tap(); await p.tap('[data-testid="sifirdan"]'); await p.waitForSelector('.quick-build .wiz-back'); await p.waitForTimeout(300); };
  // Hızlı kurdan önce ilk seçime ("Hazır karakter" / "Sıfırdan yarat"), oradan listeye dönülür.
  await p.goto(url);
  await p.locator('.home-card.player').tap();
  await yeniKarakter();
  await p.tap('.wiz-back');
  await p.tap('.ilk-secim .wiz-back');
  await p.waitForSelector('.wiz-back', { state: 'detached' });
  await yeniKarakter();
  await geri();
  await p.waitForSelector('.ilk-secim');
  await geri();
  bekle(await p.locator('.wiz-back').count() === 0, 'değişiklik yokken geri tuşu sihirbazdan çıkmadı');
  await yeniKarakter();
  await p.locator('.race-card-small[aria-pressed="false"]').first().tap();
  const tur = await p.locator('.race-card-small[aria-pressed="true"]').textContent();
  await p.tap('.wiz-back');
  bekle(/Kaydetmeden çıkılsın mı/.test(await p.locator('[data-testid="cikis-soru"]').textContent()), '‹ kaydedilmemiş değişikliği sormadı');
  await cek('kaydetmeden-cikis');
  await geri();
  bekle(await soru() === 0 && await p.locator('.race-card-small[aria-pressed="true"]').textContent() === tur, 'vazgeçince sihirbaz ya da seçim durmadı');
  await geri();
  bekle(await soru() === 1, 'geri tuşu kaydedilmemiş değişikliği sormadı');
  await p.tap('[data-testid="cikis-onay"]');
  await p.waitForSelector('.wiz-back', { state: 'detached' });
  adim(`sihirbaz: değişiklik yokken sormadan çıktı; tür ${tur} olunca ‹ ve geri tuşu sordu`);

  }

  // 9) Büyüye bağışık hedefe tepki: kapalı seçenek nedenini söyler, sonucu yazılmaz; açık slot sonucunu gösterir. Odak ilk açık düğmede.
  for (const bagisik of bolum('tepki') ? [1, 6] : []) {
    await p.goto(url);
    await p.evaluate(() => localStorage.removeItem('rpg-battle-oto-dusman'));
    await ac({ bagisik });
    await p.evaluate(() => { Math.random = () => 0.5; }); // Doğal 1 ıskalar, istem gelmezdi.
    // Game Master elle ısırtır (yapay zekâ Hellish Rebuke'tan sakınıp itebiliyor).
    if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
    await p.locator('[data-eylem="attack"]').tap();
    await dokun((await govde('pc1')).orta);
    await p.locator('.pt-body .bubble').getByRole('button', { name: 'Vur' }).tap();
    await p.waitForSelector('.reaction-prompt [data-testid="tepki-bagisik"]');
    const dug = await p.locator('.reaction-prompt .dice-actions button').evaluateAll((bs) => bs.map((b) => ({ yazi: b.textContent, kapali: b.disabled, odak: b === document.activeElement })));
    const kapali = dug.filter((d) => d.kapali), acik = dug.filter((d) => !d.kapali && /Hellish/.test(d.yazi));
    bekle(kapali.length > 0 && kapali.every((d) => /hedef bağışık/.test(d.yazi) && !/DC/.test(d.yazi)), `kapalı seçenek: ${JSON.stringify(dug)}`);
    bekle(acik.every((d) => /DEX DC \d+, tutturamazsa .* hasar/.test(d.yazi)) && (bagisik === 6 ? acik.length === 0 : acik.length > 0), `açık seçenek: ${JSON.stringify(dug)}`);
    bekle(dug.findIndex((d) => d.odak) === dug.findIndex((d) => !d.kapali), `odak yanlış: ${JSON.stringify(dug)}`);
    await cek(`tepki-bagisik-${bagisik}`);
    adim(`bağışık hedef (≤ ${bagisik}): ${dug.map((d) => `${d.kapali ? '✕ ' : ''}${d.yazi}${d.odak ? ' ◂' : ''}`).join(' | ')}`);
  }

  // 10) HEDEF-SOR: büyüye dokunmak hiçbir şey harcamaz; hedef (Power Word), yön (Prismatic Spray) ya da nokta (Reverse Gravity) sorulur.
  const durum = () => p.evaluate(async () => { const { loadBattle } = await import('/src/app/battleSave.ts'); const { combatants: c } = loadBattle().session.state;
    return { yuva: c.pc1.spellSlots.join(''), kurt: { hp: c.foe1.hp, durum: c.foe1.conditions } }; });
  for (const [ad, seviye] of bolum('soz') ? [['power-word-stun', 8], ['prismatic-spray', 7], ['reverse-gravity', 7]] : []) {
    await p.goto(url);
    await ac({ soz: ['Power Word Stun', 'Prismatic Spray', 'Reverse Gravity'] });
    await p.evaluate(() => { Math.random = () => 0.3; });
    if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
    await p.locator('[data-eylem="spell"]').tap();
    await p.locator(`[data-seviye="${seviye}"]`).tap();
    await p.locator(`[data-buyu="${ad}"]`).tap();
    await p.waitForTimeout(300);
    bekle(!(await eylemHarcandi()), `${ad}: menüden dokununca hemen yapıldı`);
    const yap = p.locator('.pt-body .bubble button.cta');
    if (ad === 'power-word-stun') {
      await dokun((await govde('foe1')).orta);
      bekle(/Wolf/.test(await balon()), `${ad}: kurt seçilmedi: ${await balon()}`);
      await cek(ad);
      await p.locator('.pt-body .bubble .choice button').first().tap();
    } else {
      bekle(await yap.isDisabled(), `${ad}: nişansız yapılabiliyor`);
      if (ad === 'prismatic-spray') { if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]'); await p.locator('.pt-body .dir-pad .d1').tap(); }
      await dokun((await govde('foe1')).orta);
      if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
      await cek(ad);
      bekle(/Wolf/.test(await balon()), `${ad}: önizlemede kurt yok: ${await balon()}`);
      await yap.tap();
    }
    await p.waitForTimeout(600);
    bekle(await eylemHarcandi(), `${ad}: hedef seçildi ama yapılmadı`);
    // Kayıt tur sonunda yazılır: ≡ ▸ Kaydet ile şimdi yazılsın.
    await p.locator('.hud-corner.tl > .hud-btn').tap();
    await p.getByRole('button', { name: 'Kaydet', exact: true }).tap();
    const d = await durum();
    bekle(d.yuva[seviye - 1] === '0' && (ad === 'power-word-stun' ? d.kurt.durum.includes('Stunned') : d.kurt.hp < 120 || d.kurt.durum.length > 0), `${ad}: etki yok ${JSON.stringify(d)}`);
    adim(`${ad}: menüde harcamadı, hedef sordu; sonuç ${JSON.stringify(d.kurt)}`);
  }

  // 11) KATALOG-GUC: altı özel ok taşıyan okçu (Extra Attack). İstem dar ekrana sığar; "Bu tur sorma" ikinci atışı ve yalnız bu turu susturur.
  if (bolum('ok')) {
    await p.goto(url);
    await p.evaluate(() => localStorage.setItem('rpg-battle-oto-dusman', '1'));
    await ac({ oklar: ['Steamveil Arrow', 'Hoarfrost Arrow', 'Roaring Knockback Arrow', 'Blightbone Arrow', 'Arcing Bolt Arrow', 'Shadowpierce Arrow'] });
    await p.evaluate(() => { Math.random = () => 0.5; });
    const istem = p.locator('.reaction-prompt');
    const kalan = () => p.evaluate(async () => { const { loadBattle } = await import('/src/app/battleSave.ts'); const s = loadBattle().session; return { ok: Object.entries(s.state.combatants.pc1.resources).filter(([k]) => /arrow/.test(k)).map(([, n]) => n).join(''), atis: s.events.filter((e) => e.type === 'attack_resolved' && e.actorId === 'pc1').length }; });
    const at = async () => {
      if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
      if (await p.locator('[data-eylem="attack"]').count()) await p.locator('[data-eylem="attack"]').tap();
      await dokun((await govde('foe1')).orta);
      await p.locator('.pt-body .bubble').getByRole('button', { name: 'Vur' }).first().tap();
      await p.waitForTimeout(500);
    };
    const kaydet = async () => { await p.locator('.hud-corner.tl > .hud-btn').tap(); await p.getByRole('button', { name: 'Kaydet', exact: true }).tap(); return kalan(); };
    await at();
    bekle(await istem.count() === 1, 'ok istemi gelmedi');
    for (const [w, h] of [[320, 568], [360, 640], [390, 844]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
      // Görünür: düğmenin ortasındaki öğe kendisi (çekmecenin kaydırma alanında kesilmiyor, üstü örtülmüyor).
      const olcu = await istem.evaluate((e) => { const q = (x) => { const r = x.getBoundingClientRect(), u = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { ad: x.textContent, boy: Math.round(r.height), alt: Math.round(r.bottom), gorunur: !!u && x.contains(u), tasma: x.scrollWidth > x.clientWidth }; }; return { alt: [...e.querySelectorAll('.reaction-alt button')].map(q), ok: [...e.querySelectorAll('.reaction-actions button')].map(q) }; });
      await cek(`ok-istemi-${w}`);
      bekle(olcu.ok.length === 6 && olcu.alt.length === 2 && olcu.alt.every((r) => r.gorunur && !r.tasma && r.boy >= 44 && r.alt <= h) && olcu.ok.every((r) => !r.tasma) && (h < 600 || olcu.ok.filter((r) => r.gorunur).length >= (h < 700 ? 2 : 6)), `${w}×${h} sığmıyor: ${JSON.stringify(olcu)}`);
      adim(`ok istemi ${w}×${h}: ${olcu.alt.map((r) => r.ad).join(' | ')} görünür, ${olcu.ok.filter((r) => r.gorunur).length}/6 ok kaydırmadan`);
    }
    await p.locator('.reaction-alt button').last().tap();
    await p.waitForTimeout(500);
    await at();
    bekle(await istem.count() === 0, 'aynı turda yine soruldu');
    const d = await kaydet();
    bekle(d.ok === '111111' && d.atis === 2, `iki düz ok atılmadı: ${JSON.stringify(d)}`);
    adim('"Bu tur sorma": iki atış da düz ok, ikincisinde sorulmadı');
    for (let tur = 0; tur < 8; tur++) {
      if (!(await acikMi())) await p.tap('[data-testid="sheet-handle"]');
      await p.locator('[data-eylem="end"]').tap();
      for (let k = 0; k < 60 && await p.locator('.turn-strip .strip-item').first().getAttribute('data-side') === 'enemies'; k++) await p.waitForTimeout(250);
      if (/Mira/.test(await p.locator('.turn-strip .strip-item').first().getAttribute('aria-label') ?? await p.locator('.turn-strip .strip-item').first().textContent() ?? '')) break;
    }
    await at();
    bekle(await istem.count() === 1, 'sonraki turunda sorulmadı');
    adim('sonraki turunda yine soruldu');
  }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: DOKUNMA');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split('\n').slice(0, 4).join('\n')}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
  if (ekran) await p.screenshot({ path: join(ekran, 'hata.png') }).catch(() => undefined);
} finally { await browser.close(); await server.close(); }
process.exit(sonuc);
