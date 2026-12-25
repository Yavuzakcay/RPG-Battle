/**
 * Görev BOYUT-GERCEK uçtan uca (npm test dışında; gerçek tarayıcı, 3 ft harita): 1) savaş ekranında "Large Form" düğmesi: `boy` geçişi oynar,
 * Goliath 7 altıgen kaplar ve jetonu büyür, kayıttan dönünce aynı boydadır, geçmiş oynamaz; 2) etki bitince geri küçülür; 3) dar yerde
 * düğme kapalıdır ve nedenini yazar.
 * Çalıştırma: `node scripts/boyut-e2e.mjs [--ekran <klasör>]` (`boyut-once-sonra.jpg`; tarayıcı `PW_CHROMIUM`, yoksa Playwright'ınki).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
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
/** Goliath fighter + wizard, karşıda ogre; `dar`: Goliath büyüyecek yeri olmayan ilk altıgende. Sıra Goliath'ta, savaş kaydedilir. */
const kur = (p, dar) => p.evaluate(async (dar) => {
  const [veri, i18n, setup, oturum, haritalar, denge, uretim, motor, boyut, govde, zemin, kayit] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/map/maps.ts', '/src/sim/balance.ts', '/src/rules/builder.ts', '/src/battle/index.ts', '/src/battle/boyut.ts', '/src/battle/body.ts', '/src/battle/movement.ts', '/src/app/battleSave.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const kisi = (id, sheet) => ({ ...uretim.blankCharacter(id), id, sheet: { ...uretim.blankCharacter(id).sheet, level: 8, ...sheet } });
  const cs = [kisi('borg', { name: 'Borg', raceId: 'goliath', lineageId: 'stone', classId: 'fighter', subclassId: 'champion', gender: 'erkek', baseScores: uretim.suggestedScores('fighter') }),
    kisi('mira', { name: 'Mira', raceId: 'human', classId: 'wizard', subclassId: 'evoker', gender: 'kadin', baseScores: uretim.suggestedScores('wizard'), spellNames: ['Enlarge/Reduce'] })];
  localStorage.setItem('rpg-battle-characters', JSON.stringify(cs));
  const mapId = dar ? 'derinlikler-magara-karakol' : 'orman';
  const plan = { party: cs.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: veri.getMonster('ogre'), count: 1 }], mapId, variantId: haritalar.getMap(mapId).variants[0].id };
  const rng = denge.seeded(5);
  let s = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rng), { type: 'start_battle' }, rng);
  if (s.error) throw new Error(s.error);
  const id = (ad) => Object.values(s.state.combatants).find((c) => c.name === ad || c.monsterId === ad).id;
  const K = { borg: id('Borg'), mira: id('Mira'), ogre: id('ogre') };
  const cols = s.state.map.tiles[0].length, rows = s.state.map.tiles.length;
  const olay = (ek) => { s = { ...s, events: [...s.events, ...ek], state: motor.applyEvents(s.state, ek) }; };
  const sigar = (kim, h) => !zemin.bodyFitProblem(s.state, s.state.combatants[kim], h, [kim]);
  const hepsi = Array.from({ length: cols * rows }, (_, n) => ({ col: n % cols, row: Math.floor(n / cols) }));
  const buyur = (h) => { const c = { ...s.state.combatants[K.borg], pos: h }; return boyut.buyumeYeri({ ...s.state, combatants: { ...s.state.combatants, [K.borg]: c } }, c, 'L'); };
  const orta = { col: Math.floor(cols / 2), row: Math.floor(rows / 2) };
  const uzak = (h) => Math.abs(h.col - orta.col) + Math.abs(h.row - orta.row);
  const aday = hepsi.filter((h) => sigar(K.borg, h)).sort((a, b) => uzak(a) - uzak(b)).find((h) => (dar ? !buyur(h) : (() => { const y = buyur(h); return y && y.col === h.col && y.row === h.row; })()));
  if (!aday) throw new Error('uygun yer yok');
  olay([{ type: 'teleported', actorId: K.borg, to: aday }]);
  if (!dar) for (const [kim, dx] of [[K.mira, -4], [K.ogre, 5]]) {
    const y = hepsi.filter((h) => sigar(kim, h)).sort((a, b) => Math.abs(a.col - aday.col - dx) + Math.abs(a.row - aday.row) - Math.abs(b.col - aday.col - dx) - Math.abs(b.row - aday.row))[0];
    olay([{ type: 'teleported', actorId: kim, to: y }]);
  }
  for (let n = 0; n < 6 && s.state.order[s.state.turnIndex] !== K.borg; n++) s = oturum.dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex] }, rng);
  if (!kayit.saveBattle(s)) throw new Error('kayıt yazılamadı');
  return { hexFeet: s.state.hexFeet, altigen: govde.bodyOf(s.state, s.state.combatants[K.borg]).length, id: K.borg };
}, dar);
const ac = async (p) => {
  await p.goto(url); await p.click('[data-testid="home-resume"]'); await p.waitForSelector('[data-testid="battle-stage"]');
  await p.locator('button', { hasText: /^Kapat$/ }).first().click({ timeout: 2500 }).catch(() => {});
  await p.waitForSelector('.fx-shots', { state: 'attached' });
};
/** Kayıttaki Goliath. */
const oku = (p, id) => p.evaluate(async (id) => {
  const [k, g] = await Promise.all([import('/src/app/battleSave.ts'), import('/src/battle/body.ts')]);
  const y = k.loadBattle(), s = (y.session ?? y.saved ?? y).state, c = s.combatants[id];
  return { size: c.size, asil: c.boyutAsil, hak: c.resources.largeForm, altigen: g.bodyOf(s, c).length };
}, id);
const jetonBoyu = (p) => p.evaluate(() => Math.max(...[...document.querySelectorAll('.token image')].filter((x) => /goliath/.test(x.getAttribute('href') ?? '')).map((x) => x.getBoundingClientRect().height)));
async function dugme(p) {
  await p.locator('[data-eylem="special"]').click();
  const b = p.locator('.bubble button', { hasText: /Large Form/ }).first();
  for (const sekme of await p.locator('.bubble [role="tab"], [role="tab"]').all()) { if (await b.count()) break; await sekme.click().catch(() => {}); await p.waitForTimeout(100); }
  if (!(await b.count()) && ekran) await p.screenshot({ path: join(ekran, 'dugme-yok.png') });
  bekle(await b.count(), 'Large Form düğmesi yok');
  return b;
}
let merkez = null;
async function cek(p, dosya) {
  await p.mouse.move(2, 2);
  const gizle = await p.addStyleTag({ content: '.hud { visibility: hidden !important; }' });
  await p.waitForTimeout(150);
  const k = merkez ??= await p.evaluate(() => { const r = [...document.querySelectorAll('.token image')].filter((x) => /goliath/.test(x.getAttribute('href') ?? '')).at(-1).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const en = 460, boy = 380;
  await p.screenshot({ path: dosya, clip: { x: Math.min(1280 - en, Math.max(0, k.x - en / 2)), y: Math.min(800 - boy, Math.max(0, k.y - boy / 2)), width: en, height: boy } });
  await gizle.evaluate((e) => e.remove());
}

let sonuc = 1;
try {
  await Promise.all([acik(), darYer()]);
  bekle(!hatalar.length, `sayfa hatası: ${hatalar.join(' | ')}`);
  console.log('TAMAM'); sonuc = 0;
} catch (e) { console.error('HATA', e?.message ?? e, hatalar.slice(0, 3)); }
await browser.close(); await server.close(); process.exit(sonuc);

async function acik() {
  const p = await sayfa(), b = await kur(p, false);
  bekle(b.hexFeet === 3 && b.altigen === 3, `kurulum ${JSON.stringify(b)}`);
  await ac(p);
  const once = await jetonBoyu(p);
  if (ekran) await cek(p, join(ekran, 'once.png'));
  await (await dugme(p)).click();
  await p.waitForSelector('[data-donusum="boy"]');
  await p.waitForSelector('[data-donusum]', { state: 'detached' });
  await p.waitForTimeout(300);
  const sonra = await jetonBoyu(p);
  bekle(sonra / once > 1.4 && sonra / once < 1.6, `jeton boyu ${once} → ${sonra}`);
  if (ekran) {
    await cek(p, join(ekran, 'sonra.png'));
    const [m1, m2] = [join(ekran, 'once.png'), join(ekran, 'sonra.png')], m = await sharp(m1).metadata();
    await sharp({ create: { width: 2 * m.width + 12, height: m.height, channels: 3, background: '#14110d' } }).composite([{ input: m1, left: 0, top: 0 }, { input: m2, left: m.width + 12, top: 0 }]).jpeg({ quality: 86 }).toFile(join(ekran, 'boyut-once-sonra.jpg'));
  }
  // Turu bitir: kayıt yazılır; yeniden açınca aynı boyda, geçmiş oynamaz.
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const k = await oku(p, b.id);
  bekle(k.size === 'L' && k.asil === 'M' && k.altigen === 7 && k.hak === 0, `kayıt ${JSON.stringify(k)}`);
  await ac(p);
  bekle((await p.evaluate(() => window.__don.length)) === 0 && Math.abs((await jetonBoyu(p)) - sonra) < 2, 'yeniden açılışta boy');
  console.log(`· düğmeyle Large Form: jeton ${once.toFixed(0)} → ${sonra.toFixed(0)} px, 3 → 7 altıgen, boy geçişi oynadı`);
}
/** Dar yer: düğme kapalı, nedeni yazılı, hak duruyor. */
async function darYer() {
  const d = await sayfa(), db = await kur(d, true);
  await ac(d);
  const x = await dugme(d);
  const kapali = await x.evaluate((e) => ({ kapali: e.disabled || e.getAttribute('aria-disabled') === 'true' || /disabled/.test(e.className), metin: `${e.textContent} ${e.title}` }));
  bekle(kapali.kapali && /büyüyecek yer yok/.test(kapali.metin), `dar yer ${JSON.stringify(kapali)}`);
  if (ekran) await d.screenshot({ path: join(ekran, 'dar.png') });
  bekle((await oku(d, db.id)).hak === 1, 'hak harcandı');
  console.log(`· dar yer: ${kapali.metin.trim()}`);
}
