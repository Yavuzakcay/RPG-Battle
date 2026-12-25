/**
 * Görev BOYUT-GERCEK-2 uçtan uca (npm test dışında; gerçek tarayıcı, 3 ft harita): 1) "Korku Kılığı" düğmesi: `boy` geçişi oynar, jeton
 * ayak çizgisi yerinde 2,3 kat enine, 3,2 kat boyuna uzar; haritanın üst sırasında başı kesilmez; arkasındaki jetona dokunulur; 2) Large
 * Form eylemsiz "bitir" düğmesiyle biter; 3) Titan Süvarisi ejderha yokken kapalıdır ve nedenini yazar.
 * Çalıştırma: `node scripts/boyut2-e2e.mjs [--ekran <klasör>]` (tarayıcı `PW_CHROMIUM`, yoksa Playwright'ınki).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (k, m) => { if (!k) throw new Error(m); };

async function sayfa() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: ekran ? 2 : 1 });
  await ctx.addInitScript(() => {
    for (const [k, v] of [['effects', 'on'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, v);
    window.__don = [];
    new MutationObserver(() => { for (const e of document.querySelectorAll('[data-donusum]')) if (!e.__g) { e.__g = true; window.__don.push(e.dataset.donusum); } }).observe(document, { subtree: true, childList: true });
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(url);
  return p;
}
/** Tek kahraman (`sheet`) ve arkasında bir çakal, uzakta bir ogre; `ust`: kahraman haritanın en üstünde durabildiği yerde. Sıra kahramanda. */
const kur = (p, sheet, ust = false) => p.evaluate(async ([sheet, ust]) => {
  const [veri, i18n, setup, oturum, haritalar, denge, uretim, motor, zemin, kayit, ekran] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/map/maps.ts', '/src/sim/balance.ts', '/src/rules/builder.ts', '/src/battle/index.ts', '/src/battle/movement.ts', '/src/app/battleSave.ts', '/src/ui/mapView.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  await import('/src/content/store.ts').then((m) => { m.applyStoredContent(); return m.loadLocalFolder(); });
  const c = { ...uretim.blankCharacter('a'), id: 'a', sheet: { ...uretim.blankCharacter('a').sheet, name: 'Kahraman', baseScores: uretim.suggestedScores(sheet.classId), ...sheet } };
  localStorage.setItem('rpg-battle-characters', JSON.stringify([c]));
  const plan = { party: [{ id: c.id, sheet: c.sheet }], enemies: [{ monster: veri.getMonster('ogre'), count: 1 }, { monster: veri.getMonster('jackal'), count: 1 }], mapId: 'orman', variantId: haritalar.getMap('orman').variants[0].id };
  const rng = denge.seeded(5);
  let s = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rng), { type: 'start_battle' }, rng);
  if (s.error) throw new Error(s.error);
  const id = (ad) => Object.values(s.state.combatants).find((x) => x.name === ad || x.monsterId === ad).id;
  const K = { a: id('Kahraman'), ogre: id('ogre'), jackal: id('jackal') };
  const cols = s.state.map.tiles[0].length, rows = s.state.map.tiles.length;
  const olay = (ek) => { s = { ...s, events: [...s.events, ...ek], state: motor.applyEvents(s.state, ek) }; };
  const sigar = (kim, h) => !zemin.bodyFitProblem(s.state, s.state.combatants[kim], h, [kim]);
  const hepsi = Array.from({ length: cols * rows }, (_, n) => ({ col: n % cols, row: Math.floor(n / cols) }));
  const yakin = (kim, h) => hepsi.filter((x) => sigar(kim, x)).sort((a, b) => Math.abs(a.col - h.col) + Math.abs(a.row - h.row) - Math.abs(b.col - h.col) - Math.abs(b.row - h.row))[0];
  const yer = ust ? hepsi.filter((h) => sigar(K.a, h)).sort((a, b) => a.row - b.row || Math.abs(a.col - cols / 2) - Math.abs(b.col - cols / 2))[0] : yakin(K.a, { col: Math.floor(cols / 2), row: Math.floor(rows * 0.7) });
  olay([{ type: 'teleported', actorId: K.a, to: yer }]);
  olay([{ type: 'teleported', actorId: K.jackal, to: yakin(K.jackal, ust ? { col: yer.col + 6, row: yer.row + 2 } : { col: yer.col, row: yer.row - 4 }) }]);
  olay([{ type: 'teleported', actorId: K.ogre, to: yakin(K.ogre, { col: cols - 2, row: rows - 2 }) }]);
  for (let n = 0; n < 6 && s.state.order[s.state.turnIndex] !== K.a; n++) s = oturum.dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex] }, rng);
  if (!kayit.saveBattle(s)) throw new Error('kayıt yazılamadı');
  return { ...K, src: s.state.combatants[K.a].avatar.src, hexFeet: s.state.hexFeet };
}, [sheet, ust]);
const ac = async (p) => {
  await p.goto(url); await p.click('[data-testid="home-resume"]'); await p.waitForSelector('[data-testid="battle-stage"]');
  await p.locator('button', { hasText: /^Kapat$/ }).first().click({ timeout: 2500 }).catch(() => {});
  await p.waitForSelector('.fx-shots', { state: 'attached' });
};
/** Kahramanın figürünün ekrandaki kutusu. */
const kutu = (p, src) => p.evaluate((ad) => {
  const r = [...document.querySelectorAll('.token.party image')].filter((x) => !x.closest('.look-wing')).map((x) => x.getBoundingClientRect()).sort((a, b) => b.height - a.height)[0];
  const s = document.querySelector('[data-testid="battle-stage"]').getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, alt: r.y + r.height, sahneUst: s.y, ad };
}, src);
async function dugme(p, metin) {
  await p.locator('[data-eylem="special"]').click();
  const b = p.locator('.bubble button', { hasText: metin }).first();
  for (const sekme of await p.locator('.bubble [role="tab"], [role="tab"]').all()) { if (await b.count()) break; await sekme.click().catch(() => {}); await p.waitForTimeout(100); }
  if (!(await b.count()) && ekran) await p.screenshot({ path: join(ekran, 'dugme-yok.png') });
  bekle(await b.count(), `düğme yok: ${metin}`);
  return b;
}
const gecis = async (p) => { await p.waitForSelector('[data-donusum="boy"]'); await p.waitForSelector('[data-donusum]', { state: 'detached' }); await p.waitForTimeout(400); };

const GUL = { raceId: 'human', classId: 'warlock', subclassId: 'gulyabani', level: 5, gender: 'erkek' };
async function kilik() {
  const p = await sayfa(), b = await kur(p, GUL);
  bekle(b.hexFeet === 3, `kurulum ${JSON.stringify(b)}`);
  await ac(p);
  const once = await kutu(p, b.src);
  await (await dugme(p, /Korku Kılığı/)).click();
  await gecis(p);
  const sonra = await kutu(p, b.src);
  const en = sonra.w / once.w, boy = sonra.h / once.h;
  bekle(Math.abs(en - 2.3) < 0.12 && Math.abs(boy - 3.2) < 0.16, `kılık oranı ${en.toFixed(2)} × ${boy.toFixed(2)}`);
  if (ekran) await p.screenshot({ path: join(ekran, 'kilik.png') });
  bekle(await p.evaluate(() => [...document.querySelectorAll('.token.party .ring')].every((x) => getComputedStyle(x).display === 'none')), 'takım halkası görünüyor');
  // Arkadaki çakal figürün üstünde çizilir ve dokunulur.
  const j = await p.evaluate((id) => { const r = document.querySelector(`.token-hits [data-id="${id}"]`).getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e?.getAttribute('data-id'); }, b.jackal);
  bekle(j === b.jackal, `arkadaki jetona dokunulamıyor (${j})`);
  console.log(`· Korku Kılığı: en ×${en.toFixed(2)}, boy ×${boy.toFixed(2)}, boy geçişi oynadı, arkadaki jeton dokunulur`);
}
async function ustKenar() {
  const p = await sayfa(), b = await kur(p, GUL, true);
  await ac(p);
  await (await dugme(p, /Korku Kılığı/)).click();
  await gecis(p);
  const k = await kutu(p, b.src);
  // Kare jetonun üstünde ≈%7 saydam pay var: figürün başı sahnenin içinde.
  bekle(k.y + k.h * 0.06 >= k.sahneUst, `baş kesiliyor: ${JSON.stringify(k)}`);
  if (ekran) await p.screenshot({ path: join(ekran, 'ust-kenar.png') });
  console.log('· haritanın üst sırasında baş tam görünür');
}
async function largeForm() {
  const p = await sayfa(), b = await kur(p, { raceId: 'goliath', lineageId: 'stone', classId: 'fighter', subclassId: 'champion', level: 8, gender: 'erkek' });
  await ac(p);
  const once = await kutu(p, b.src);
  await (await dugme(p, /^Large Form/)).click();
  await gecis(p);
  const buyuk = await kutu(p, b.src);
  const d = await dugme(p, /Large Form'u bitir/);
  bekle(!(await d.isDisabled()), 'bitir düğmesi kapalı');
  await d.click();
  await gecis(p);
  const son = await kutu(p, b.src);
  bekle(Math.abs(buyuk.h / once.h - 1.5) < 0.1 && Math.abs(son.h - once.h) < 3, `Large Form ${once.h} ${buyuk.h} ${son.h}`);
  console.log("· Large Form bonus eylemden sonra eylemsiz bitti");
}
async function suvari() {
  const p = await sayfa();
  await kur(p, { raceId: 'human', classId: 'ranger', subclassId: 'ejder-muhafizi', level: 15, gender: 'erkek' });
  await ac(p);
  const x = await dugme(p, /Titan Süvarisi/);
  const k = await x.evaluate((e) => ({ kapali: e.disabled || e.getAttribute('aria-disabled') === 'true' || /disabled/.test(e.className), metin: `${e.textContent} ${e.title}` }));
  bekle(k.kapali && /savaşta değil/.test(k.metin), `Titan Süvarisi ${JSON.stringify(k)}`);
  console.log(`· ${k.metin.trim()}`);
}

let sonuc = 1;
try {
  for (const f of [kilik, ustKenar, largeForm, suvari]) await f();
  bekle(!hatalar.length, `sayfa hatası: ${hatalar.join(' | ')}`);
  console.log('TAMAM'); sonuc = 0;
} catch (e) { console.error('HATA', e?.message ?? e, hatalar.slice(0, 3)); }
await browser.close(); await server.close(); process.exit(sonuc);
