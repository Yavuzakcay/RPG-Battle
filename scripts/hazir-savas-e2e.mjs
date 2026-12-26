/**
 * Görev HAZIR-SAVAS uçtan uca (npm test dışında), gerçek tarayıcıda, telefon (360×740) ve masaüstü: Oda kur → harita → "Hazır savaş" →
 * bant partiden, dört kart → seçince düşmanlar ve görev kurulur → düşman çıkar/ekle, görevi kapat/aç, bant dışında uyarı → "Kendim
 * kurayım" eski listeyi geri verir → harita değişince seçim düşer, Malek haritasında seçenek yok → savaş: canlar ölçekli, görev şeritte →
 * görev başarısızken yalnız görevin sonucu (ödül ve koşu cümlesi yok). Aynısı odasız kurulumda; EN kartlar.
 *
 * Çalıştırma: `node scripts/hazir-savas-e2e.mjs [--ekran <klasör>] [--yalniz telefon|masaustu] [--bolum oda|tek]` (Vite sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('ekran');
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };

/** Dört kişilik 5. seviye parti (tablonun ölçek partisi). */
const partiYaz = (p) => p.evaluate(async () => {
  const d = (await import('/src/screens/fixtures.ts')).demoCharacters();
  localStorage.setItem('rpg-battle-characters', JSON.stringify([0, 1, 2, 3].map((i) => { const c = d[i % d.length]; return { ...c, id: `e2e-${i}`, sheet: { ...c.sheet, name: `${c.sheet.name} ${i + 1}` } }; })));
});

async function senaryo(ad, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, ...(ad === 'telefon' ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  await p.addInitScript(() => { for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['reactions', '{"player":"never","enemy":"ai"}']]) localStorage.setItem(`rpg-battle-${x}`, v); });
  const adim = (s) => console.log(`· ${ad}: ${s}`);
  const resim = async (x, hedef) => { if (!ekran) return; await p.waitForTimeout(500); await (hedef ? p.locator(hedef) : p).screenshot({ path: join(ekran, `hazir-${ad}-${x}.png`) }); };
  const H = '[data-testid="hazir-savas"]';
  const dugme = (n) => p.locator(H).getByRole('radio', { name: n, exact: true });
  const harita = async (id) => {
    const bolge = await p.evaluate(async (k) => (await import('/src/map/maps.ts')).getMap(k).bolge, id);
    if (!(await p.locator(`[data-map="${id}"]`).count())) await p.click(`[data-region="${bolge}"]`);
    await p.click(`[data-map="${id}"]`);
  };
  /** Seçilen düşmanlar: ad → adet (canavar listesinin başındaki sayaçlar). */
  const secilen = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.monster-list > .monster-row')].filter((r) => !r.closest('.sheet-foes')).map((r) => [r.querySelector('b').textContent, Number(r.querySelector('.stepper b').textContent)])));
  const kartlar = () => p.evaluate(() => [...document.querySelectorAll('.akin-tkart')].map((k) => ({ z: k.dataset.testid.replace('akin-kart-', ''), on: k.getAttribute('aria-checked') === 'true', yazi: k.innerText, x: Math.round(k.getBoundingClientRect().x) })));
  const tasmaz = () => p.evaluate((en) => document.documentElement.scrollWidth <= en && window.innerWidth <= en && [...document.querySelectorAll('.hazir-savas *')].every((x) => x.scrollWidth <= x.clientWidth + 1 || getComputedStyle(x).display === 'inline'), viewport.width);
  const gorev = () => p.locator('[data-testid="oneri-hedef"] button');
  const resimler = () => p.waitForFunction(() => [...document.querySelectorAll('.akin-tkart img')].every((i) => i.complete && i.naturalWidth > 0));

  /** Kurulumu dener ve savaşı başlatıp görevi başarısız bitirir. `oda`: odadaki kurulum mu. */
  const kurulum = async (oda) => {
    const yer = oda ? 'oda' : 'tek';
    await harita('orman');
    await p.waitForSelector(H);
    const once = await secilen();
    const not = p.getByRole('button', { name: 'Kapat', exact: true }).first();
    if (await not.isVisible().catch(() => false)) await not.click();
    bekle(await dugme('Kendim kurayım').getAttribute('aria-checked') === 'true' && await p.locator('.akin-tkart').count() === 0, 'hazır savaş kapalı gelmedi');
    // Yapışkan "Savaşı kur" çubuğunun altında kalmasın.
    await p.evaluate(() => document.querySelector('[data-testid="hazir-savas"]').scrollIntoView({ block: 'center' }));
    await dugme('Hazır savaş').click();
    await p.waitForSelector('.akin-tkart');
    await resimler();
    const k = await kartlar();
    bekle(await dugme('5–8').getAttribute('aria-checked') === 'true', 'bant partinin seviyesiyle gelmedi');
    bekle(k.map((x) => x.z).join() === 'kolay,normal,zor,kabus' && k.every((x) => /\d\s×\s\S/.test(x.yazi) && !/Final|savaş|oynanmadı/.test(x.yazi) && !x.on), `kartlar: ${JSON.stringify(k)}`);
    bekle(new Set(k.map((x) => x.x)).size === (ad === 'telefon' ? 1 : 2) && await tasmaz(), 'kart sütunu yanlış ya da yana taşıyor');
    bekle(JSON.stringify(await secilen()) === JSON.stringify(once), 'kart seçilmeden liste değişti');
    await p.click('[data-testid="akin-kart-kolay"]');
    await p.waitForSelector('[data-testid="hazir-savas-kuruldu"]');
    await resim(`${yer}-1-kartlar`, H);
    const liste = await secilen();
    bekle(liste.Wereboar === 1 && liste.Wererat === 1 && liste.Wolf === 2 && Object.keys(liste).length === 3, `düşmanlar kurulmadı: ${JSON.stringify(liste)}`);
    bekle(await gorev().getAttribute('aria-pressed') === 'true' && /Savaşın görevi/.test(await gorev().innerText()), 'görev kurulmadı');
    await gorev().click();
    bekle(await gorev().getAttribute('aria-pressed') === 'false', 'görev kapanmadı');
    await gorev().click();
    bekle(await gorev().getAttribute('aria-pressed') === 'true', 'görev yeniden açılmadı');
    await p.getByRole('button', { name: /^Wolf sayısını azalt|^Wolf .*azalt/ }).first().click();
    bekle((await secilen()).Wolf === liste.Wolf - 1, 'düşman çıkarılamadı');
    await p.locator('.monster-list > .monster-row', { hasText: 'Wererat' }).first().getByRole('button').last().click();
    bekle((await secilen()).Wererat === 2, 'düşman eklenemedi');
    await resim(`${yer}-2-dusmanlar`);
    // Dokunulmuş liste bırakılınca kalır; yeniden seçilince tablonunki gelir ve dokunulmamışken eskisine döner.
    await p.click('[data-testid="akin-kart-normal"]');
    bekle(!('Wererat' in await secilen()), 'öbür zorluk listeyi değiştirmedi');
    await dugme('Kendim kurayım').click();
    bekle(JSON.stringify(await secilen()) === JSON.stringify(once) && await p.locator('.akin-tkart').count() === 0, `"Kendim kurayım" eski listeyi vermedi: ${JSON.stringify(await secilen())}`);
    adim(`${yer}: bant partiden, dört kart, düşman ve görev kuruldu; çıkar/ekle, görev kapa/aç, "Kendim kurayım" eski hâli`);

    await dugme('Hazır savaş').click();
    await dugme('17–20').click();
    bekle(/Partin 5\. seviye/.test(await p.locator('[data-testid="akin-bant-uyari"]').innerText()), 'bant dışında uyarı yok');
    await harita('buzul-acik');
    await p.waitForFunction(() => /Neredeyse yenilmez/.test(document.querySelector('[data-testid="akin-kart-kabus"]')?.innerText ?? ''));
    await resimler();
    bekle(await tasmaz() && !/yenilmez/.test((await kartlar())[0].yazi), '☠ yanlış kartta ya da taşıyor');
    await p.click('[data-testid="akin-kart-kabus"]');
    bekle(Object.keys(await secilen()).join() === 'Tutsak Ejderha' || Object.keys(await secilen()).length === 1, 'boss kurulmadı');
    bekle(!(await p.locator('[data-testid="map-start"]').isDisabled()), `boss savaşı kurulamıyor: ${await p.locator('.gm-startbar').innerText()}`);
    if (oda) await resim('oda-3-yenilmez', H);
    // Kâğıt boss kadrosuyla: boss kendi satırında, sayfa yana taşmaz.
    await harita('batak-kale');
    await p.waitForFunction(() => /Semiz/.test(document.querySelector('[data-testid="akin-kart-zor"]')?.innerText ?? ''));
    await p.click('[data-testid="akin-kart-zor"]');
    await p.waitForSelector('.monster-list > [data-boss="kagit:semiz"]');
    bekle(Object.keys(await secilen()).length === 3 && await tasmaz(), `kâğıt boss: ${JSON.stringify(await secilen())}`);
    if (oda) { await p.evaluate(() => document.querySelector('.monster-picked').scrollIntoView({ block: 'center' })); await resim('oda-3b-kagit-boss'); }
    await harita('malek-kara');
    await p.waitForFunction(() => !document.querySelector('[data-testid="hazir-savas"]'));
    bekle(JSON.stringify(await secilen()) === JSON.stringify(once), 'harita değişince hazır liste kaldı');
    adim(`${yer}: bant dışında uyarı, ☠ yalnız Kâbus, harita değişince seçim düştü, Malek haritasında seçenek yok`);

    await harita('orman');
    await p.waitForSelector(H);
    await dugme('5–8').click();
    await p.click('[data-testid="akin-kart-kolay"]');
    // Seçimden sonra parti tek kişiye iner: dokunulmamış liste yeni partiye göre kendiliğinden ölçeklenir.
    const dortlu = JSON.stringify(await secilen());
    for (let i = 0; i < 3; i++) await p.locator('[data-testid="party-chip"].on input').first().click();
    await p.waitForFunction(() => /%\d+/.test(document.querySelector('[data-testid="hazir-savas-kuruldu"]')?.innerText ?? ''), null, { timeout: 10_000 });
    bekle(JSON.stringify(await secilen()) !== dortlu && await gorev().getAttribute('aria-pressed') === 'true', 'parti değişince liste ölçeklenmedi ya da görev kalktı');
    const can = await p.evaluate(async () => { const m = await import('/src/data/index.ts'); return Math.round(m.getMonster('wereboar').hp); });
    const yuzde = Number(/%(\d+)/.exec(await p.locator('[data-testid="hazir-savas-kuruldu"]').innerText())?.[1] ?? 100);
    await p.click('[data-testid="map-start"]');
    await p.waitForSelector('.mb-screen');
    await p.getByRole('button', { name: 'Savaşı başlat' }).first().click();
    await p.waitForSelector('[data-testid="gorev-serit"]');
    await p.waitForTimeout(1200);
    await resim(`${yer}-4-savas`);
    await p.goto(url);
    // Görevin tur sınırı dolar, parti ayakta: savaş biter, yalnız görevin sonucu yazar.
    const kurulan = await p.evaluate(async () => {
      const [veri, i18n, kayit, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/battleSave.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
      await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
      const r = kayit.loadBattle(), s = r.session, st = s.state;
      const olay = [{ type: 'turn_ended', actorId: st.order[st.turnIndex], nextActorId: st.order[0], round: 99 }, { type: 'battle_finished', winner: 'enemies' }];
      const ham = JSON.parse(localStorage.getItem('rpg-battle-save'));
      localStorage.setItem('rpg-battle-save', JSON.stringify({ ...ham, events: [...ham.events, ...olay] }));
      indir.applyEvents(st, olay);
      return { boss: Object.values(st.combatants).find((c) => c.monsterId === 'wereboar')?.maxHp, ad: st.goals?.ad };
    });
    bekle(kurulan.boss === Math.round((can * yuzde) / 100), `can ölçeği savaşa geçmedi: ${JSON.stringify(kurulan)} ${can} %${yuzde}`);
    await p.reload();
    await p.click('[data-testid="home-resume"]');
    await p.waitForSelector('.summary');
    const son = (await p.locator('.summary').innerText()).replace(/\s+/g, ' ');
    bekle(new RegExp(`Görev başarısız: ${kurulan.ad.tr}`).test(son) && !/ödül|akın sür|parti ayakta|Düşmanlar kazandı/i.test(son) && await p.locator('[data-testid="gorev-sonuc"]').count() === 1, `savaş sonu: ${son.slice(0, 300)}`);
    await resim(`${yer}-5-son`);
    adim(`${yer}: savaşta canlar %${yuzde}, görev şeritte; sonuçta yalnız "Görev başarısız: ${kurulan.ad.tr}"`);
  };

  await p.goto(url);
  await partiYaz(p);
  await p.reload();
  const bolum = arg('bolum');
  if (bolum !== 'tek') {
    await p.click('[data-testid="home-room-create"]');
    await p.click('[data-testid="oda-create"]');
    await kurulum(true);
  }
  if (bolum === 'oda') { await ctx.close(); return; }

  // Odasız kurulum (Hızlı savaş): odasız kayıtlı savaştan çıkınca açılır.
  await p.evaluate(async () => {
    localStorage.clear();
    const f = await import('/src/screens/fixtures.ts');
    const [veri, i18n, setup, kayit] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/app/battleSave.ts'].map((x) => import(/* @vite-ignore */ x)));
    await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
    const c = f.demoCharacters()[0];
    kayit.saveBattle(setup.createMapBattle(setup.planParticipants({ party: [{ id: c.id, sheet: c.sheet }], enemies: [{ monster: veri.getMonster('wolf'), count: 1 }], mapId: 'orman', variantId: 'gunduz' }), { mapId: 'orman', variantId: 'gunduz' }, Math.random));
    const ham = JSON.parse(localStorage.getItem('rpg-battle-save'));
    localStorage.setItem('rpg-battle-save', JSON.stringify({ ...ham, events: [...ham.events, { type: 'battle_finished', winner: 'party' }] }));
  });
  await partiYaz(p);
  await p.reload();
  await p.click('[data-testid="home-resume"]');
  await p.waitForSelector('.mb-screen');
  await p.waitForSelector('.summary');
  await p.locator('.summary-head button').last().click();
  await p.waitForSelector('[data-testid="map-card"]');
  await kurulum(false);

  await p.evaluate(() => { localStorage.setItem('rpg-battle-lang', 'en'); localStorage.removeItem('rpg-battle-save'); });
  await p.reload();
  await p.click('[data-testid="home-room-create"]');
  await p.click('[data-testid="oda-create"]');
  await harita('sehir-meydani');
  await dugme('Ready-made battle').click();
  await dugme('1–4').click();
  await p.click('[data-testid="akin-kart-normal"]');
  await resimler();
  bekle(await tasmaz() && !/[ğışĞİŞ]/.test(await p.locator(H).innerText()), `EN: ${await p.locator(H).innerText()}`);
  bekle(await p.getByRole('button', { name: /This battle's mission/ }).getAttribute('aria-pressed') === 'true', 'EN görev yok');
  await resim('en', H);
  adim('EN kartlar tam ve taşmıyor');
  await ctx.close();
}

let sonuc = 1;
try {
  const yalniz = arg('yalniz');
  if (yalniz !== 'masaustu') await senaryo('telefon', { width: 360, height: 740 });
  if (yalniz !== 'telefon') await senaryo('masaustu', { width: 1366, height: 820 });
  bekle(hatalar.length === 0, `sayfa hatası: ${hatalar.join('\n')}`);
  console.log('HAZIR-SAVAS uçtan uca tamam');
  sonuc = 0;
} catch (e) {
  console.error('HATA', e, hatalar);
  for (const c of browser.contexts()) for (const x of c.pages()) if (ekran) await x.screenshot({ path: join(ekran, 'hazir-hata.png') }).catch(() => {});
} finally { await browser.close(); await server.close(); }
process.exit(sonuc);
