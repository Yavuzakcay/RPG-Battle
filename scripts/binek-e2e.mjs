/**
 * Görev BINEK-DENIZ-HAVA uçtan uca (npm test dışında; gerçek tarayıcı, Ada'nın 3 ft haritası): 1) on bir eğitimli binek binicisiyle, yüzenler
 * suda, uçanlar havada; binicinin kalçası bineğin görselinin içinde; 2) Mercan Ejderi'nin üç evresi yan yana; 3) binicinin turunda bineğin
 * suda yürüyüşü ve "Mount" bölümündeki Water Jet ile alan nişanı; 4) düdük penceresinde aile ve "Binek" süzgeci.
 * 5) Görev BIYOM-BINEK: kara binekleri binicisiz eyersiz, binicili eyerli; 6) Lav Ejderi ve Kor Aksolotl binicisiyle lavda, binicinin turunda
 * lavda ilerler, kimse yanmaz; kıyısız lava saplanan dost için Çek, kendisi için Çık düğmesi görünür.
 * Çalıştırma: `node scripts/binek-e2e.mjs [--ekran <klasör>] [--bolum biyom]` (tarayıcı `PW_CHROMIUM`, yoksa Playwright'ınki).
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
const adim = (s) => console.log(`· ${s}`);

async function sayfa(viewport = { width: 1500, height: 900 }) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: ekran ? 1.5 : 1 });
  await ctx.addInitScript(() => { for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, v); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(40_000); p.setDefaultNavigationTimeout(150_000); // ilk açılışta Vite bağımlılıkları derler
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(url);
  return p;
}
/** `liste`: { id, yer: [col, row], ft?, binici } — binekler partide; `binici` false ise yalnız yaratık. Sıra ilk binicide. */
const kur = (p, liste, dusman, dudukler = [], harita = ['ada', 'gunes']) => p.evaluate(async ([liste, dusman, dudukler, harita]) => {
  const [veri, i18n, setup, oturum, denge, uretim, motor, zemin, kayit] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts', '/src/sim/balance.ts',
    '/src/rules/builder.ts', '/src/battle/index.ts', '/src/battle/movement.ts', '/src/app/battleSave.ts'].map((m) => import(m)));
  const { dudukVer } = await import('/src/rules/duduk.ts');
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const SINIF = [['human', 'fighter', 'erkek'], ['elf', 'ranger', 'kadin'], ['human', 'paladin', 'kadin'], ['dwarf', 'cleric', 'erkek'], ['human', 'wizard', 'erkek'], ['elf', 'druid', 'kadin'], ['human', 'rogue', 'kadin']];
  const binenler = liste.filter((x) => x.binici !== false).map((x, n) => { const [raceId, classId, gender] = SINIF[n % SINIF.length], b = uretim.blankCharacter(`r${n}`);
    return { id: `r${n}`, sheet: (n ? [] : dudukler).reduce((sh, id) => dudukVer(sh, id), { ...b.sheet, name: `Binici ${n + 1}`, raceId, classId, gender, level: dudukler.length ? 15 : 5, baseScores: uretim.suggestedScores(classId) }) }; });
  localStorage.setItem('rpg-battle-characters', JSON.stringify(binenler.slice(0, 4).map((c) => ({ ...uretim.blankCharacter(c.id), ...c }))));
  const plan = { party: binenler, enemies: [{ monster: veri.getMonster('ogre'), count: 1 }], mapId: harita[0], variantId: harita[1] }, rng = denge.seeded(5);
  const parcalar = setup.planParticipants(plan), sahip = parcalar.find((c) => c.side === 'party').ownerId;
  const binekler = liste.map((x, n) => ({ ...motor.combatantFromMonster(veri.getMonster(x.id), { id: `b${n}` }), side: 'party', ownerId: sahip, yoldas: { no: '' } }));
  let s = setup.createMapBattle([...parcalar, ...binekler], plan, rng);
  const olay = (ek) => { s = { ...s, events: [...s.events, ...ek], state: motor.applyEvents(s.state, ek) }; };
  const pc = Object.values(s.state.combatants).filter((c) => c.name.startsWith('Binici'));
  const ogre = Object.values(s.state.combatants).find((c) => c.monsterId === 'ogre');
  // Önce herkes yerine, sonra savaş başlar; binicinin yeri bineğininki.
  const binenYer = liste.filter((x) => x.binici !== false);
  olay([...liste.map((x, n) => ({ type: 'teleported', actorId: `b${n}`, to: { col: x.yer[0], row: x.yer[1] } })), ...pc.map((c, n) => ({ type: 'teleported', actorId: c.id, to: { col: binenYer[n].yer[0], row: binenYer[n].yer[1] } })),
    { type: 'teleported', actorId: ogre.id, to: { col: dusman[0], row: dusman[1] } }]);
  // Binmiş başlar: bineksiz binici lavda savaş başında lav denetimine takılır.
  let k = 0;
  const cift = [];
  liste.forEach((x, n) => { if (x.binici === false) return; const b = pc[k++]; cift.push([b.id, `b${n}`]); olay([{ type: 'mounted', actorId: b.id, mountId: `b${n}`, cost: 0, control: 'kontrollu' }]); });
  s = oturum.dispatch(s, { type: 'start_battle' }, rng, oturum.GM_CONTEXT);
  if (s.error) throw new Error(s.error);
  liste.forEach((x, n) => { if (x.ft) olay([{ type: 'altitude_changed', targetId: `b${n}`, altitudeFt: x.ft, label: 'x' }]); });
  if (pc[0]) for (let n = 0; n < 40 && s.state.order[s.state.turnIndex] !== pc[0].id; n++) olay([{ type: 'turn_ended', actorId: s.state.order[s.state.turnIndex], nextActorId: s.state.order[(s.state.turnIndex + 1) % s.state.order.length], round: 1 }]);
  if (!kayit.saveBattle(s)) throw new Error('kayıt yazılamadı');
  return { cift, ogre: ogre.id };
}, [liste, dusman, dudukler, harita]);
const ac = async (p) => {
  await p.goto(url); await p.click('[data-testid="home-resume"]'); await p.waitForSelector('[data-testid="battle-stage"]');
  await p.locator('button', { hasText: /^Kapat$/ }).first().click({ timeout: 2500 }).catch(() => {});
  await p.waitForTimeout(1500);
};
/** Verilen ekran noktasına tekerlekle yakınlaşır. */
const yakinlas = async (p, x, y, n) => { await p.mouse.move(x, y); for (let k = 0; k < n; k++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(80); } await p.mouse.move(5, 895); };
/** Haritayı sürükleyerek üst satırlara kaydırır (orta tuş). */
const ortala = async (p, dx, dy) => { await p.mouse.move(750, 300); await p.mouse.down({ button: 'middle' }); await p.mouse.move(750 + dx * 60, 300 + dy * 60, { steps: 8 }); await p.mouse.up({ button: 'middle' }); };
const resim = async (p, ad) => { if (ekran) { await p.waitForTimeout(600); await p.screenshot({ path: join(ekran, `binek-${ad}.png`) }); } };

const HEPSI = [['manta-otter', 0, [4, 1]], ['coral-tortoise', 0, [5, 7]], ['coral-seadragon-young', 0, [9, 1]], ['coral-seadragon', 0, [14, 1]], ['coral-seadragon-elder', 0, [10, 5]], ['skyelk', 10, [17, 4]],
  ['hippogriff', 10, [21, 6]], ['griffon', 10, [2, 5]], ['pegasus', 10, [9, 9]], ['night-raven', 10, [14, 8]], ['white-eagle', 10, [18, 9]]];
const EVRE = ['coral-seadragon-young', 'coral-seadragon', 'coral-seadragon-elder'];
const gizle = (p) => p.addStyleTag({ content: '.radial, .radial-btn, .hx.reach, .minimap { visibility: hidden !important }' });
/** Bineğin sürerken konumu kayıttan (kayıt her adımda yazılır). */
const durum = (p) => p.evaluate(async () => { const m = await import('/src/app/battleSave.ts'); const r = m.loadBattle(); const s = (r.session ?? r).state; return Object.fromEntries(Object.values(s.combatants).map((c) => [c.id, { pos: c.pos, riding: c.riding, hp: c.hp, eko: c.economy, ft: c.altitudeFt }])); });
const LAV = ['derinlikler-lav-salonu', 'varsayilan'];
/** Jetonların çizdiği görseller (`boss/<ad>.webp`). */
const gorseller = (p) => p.evaluate(() => [...document.querySelectorAll('.token image, .token img')].map((e) => (e.getAttribute('href') ?? e.getAttribute('src') ?? '').replace(/^.*\/(boss\/)/, '$1')).filter((x) => x.startsWith('boss/')));
async function biyom(p) {
  const KARA = [['polar-kangal', 'polar-horse', 'polar-camel', 'crag-goat'], ['scaled-ox', 'ember-axolotl', 'basalt-rhino', 'ember-oryx']];
  for (const [n, grup] of KARA.entries()) {
    await kur(p, grup.flatMap((id, k) => [{ id, yer: [4 + (k % 2) * 17, 8 + Math.floor(k / 2) * 4], binici: false }, { id, yer: [9 + (k % 2) * 17, 8 + Math.floor(k / 2) * 4] }]), [30, 14], [], LAV);
    await ac(p); await gizle(p); await resim(p, `biyom-${n + 1}`);
    const g = await gorseller(p);
    for (const id of grup) for (const f of [`boss/${id}.webp`, `boss/${id}-eyerli.webp`]) bekle(g.includes(f), `${f} çizilmedi: ${g}`);
  }
  adim('sekiz kara bineği: binicisiz eyersiz, binicili eyerli');
  const s = await kur(p, [{ id: 'lava-seadragon', yer: [17, 5] }, { id: 'ember-axolotl', yer: [17, 11] }, { id: 'swarm-of-cinder-piranhas', yer: [18, 15], binici: false }, { id: 'basalt-rhino', yer: [23, 10] }], [30, 14], [], LAV);
  await ac(p); await gizle(p); await ortala(p, 0, -4); await resim(p, 'lav');
  const once = await durum(p), [b, m] = s.cift[0];
  await p.evaluate(async (binici) => {
    const [oturum, kayit] = await Promise.all([import('/src/ui/session.ts'), import('/src/app/battleSave.ts')]);
    const r = kayit.loadBattle(); let x = r.session ?? r;
    x = oturum.dispatch(x, { type: 'move', actorId: binici, to: { col: 17, row: 2 } }, () => 0.5, oturum.contextFor(x.state, binici));
    if (x.error) throw new Error(x.error);
    kayit.saveBattle(x);
  }, b);
  const sonra = await durum(p);
  bekle(sonra[m].pos.row === 2 && sonra[b].pos.row === 2, `lavda ilerlemedi ${JSON.stringify([sonra[m], sonra[b]])}`);
  bekle([b, m].every((x) => sonra[x].hp === once[x].hp), 'lavda hasar aldı');
  adim('Lav Ejderi binicisiyle lavda ilerledi, hasar yok');
  // Lav kuralı: kıyısız lavda saplanan dost (ateşe bağışık) çekilir, kendi turunda çıkmayı dener; düğmeler lav haritasında da görünür.
  for (const kim of ['cek', 'cik']) {
    await kur(p, [{ id: 'ember-axolotl', yer: [17, 3] }, { id: 'ember-oryx', yer: [17, 0], binici: false }], [30, 14], [], LAV);
    await p.evaluate(async ([kim]) => {
      const [oturum, kayit, lav, motor] = await Promise.all(['/src/ui/session.ts', '/src/app/battleSave.ts', '/src/battle/lav.ts', '/src/battle/index.ts'].map((m) => import(m)));
      const r = kayit.loadBattle(); let x = r.session ?? r;
      const o = x.state.combatants.b1, sonuc = lav.lavSonucu(x.state, o);
      if (sonuc !== 'saplanir') throw new Error(`oriks saplanmadı: ${sonuc}`);
      const ek = lav.lavaGeldi(x.state, 'b1', o.pos, () => 0.5);
      x = { ...x, events: [...x.events, ...ek], state: motor.applyEvents(x.state, ek) };
      for (let n = 0; kim === 'cik' && x.state.order[x.state.turnIndex] !== 'b1' && n < 6; n++) x = oturum.dispatch(x, { type: 'end_turn', actorId: x.state.order[x.state.turnIndex] }, () => 0.5, oturum.contextFor(x.state, x.state.order[x.state.turnIndex]));
      if (x.error) throw new Error(x.error);
      kayit.saveBattle(x);
    }, [kim]);
    await ac(p);
    const dugme = p.locator('button', { hasText: kim === 'cek' ? /^\W*Çek/ : /^\W*Çık/ });
    // Çık: Hareket menüsü; Çek: Özel ▸ Diğer.
    await p.locator(`[data-eylem="${kim === 'cek' ? 'special' : 'move'}"]`).first().click(); await p.waitForTimeout(300);
    const alt = p.getByRole('tab', { name: 'Diğer' }), daha = p.locator('button', { hasText: 'Daha fazla' }).first();
    if (kim === 'cek' && await alt.count()) await alt.click(); else if (!(await dugme.count()) && await daha.count()) await daha.click();
    await p.waitForTimeout(300);
    await resim(p, `lav-${kim}`);
    bekle(await dugme.count(), `${kim} düğmesi yok`);
    adim(`lav haritasında "${kim === 'cek' ? 'Çek' : 'Çık'}" düğmesi görünüyor`);
  }
}

try {
  const p = await sayfa();
  if (process.argv.includes('biyom')) { await biyom(p); if (hatalar.length) throw new Error(hatalar.join('\n')); await browser.close(); await server.close(); process.exit(0); }
  await kur(p, HEPSI.map(([id, ft, yer]) => ({ id, ft, yer })), [33, 18]);
  await ac(p); await gizle(p); await resim(p, 'hepsi');
  bekle(await p.locator('.token').count() >= 23, 'jetonlar eksik');
  bekle(await p.locator('.alt-pill').count() === 6, `irtifa rozeti ${await p.locator('.alt-pill').count()}, beklenen 6 (binici başına bir)`);
  adim('on bir binek binicisiyle çizildi, irtifa rozeti binici başına bir');

  await kur(p, [...EVRE.map((id, n) => ({ id, yer: [3 + n * 4, 2], binici: false })), { id: 'skyelk', yer: [7, 8] }], [33, 18]);
  await ac(p); await gizle(p); await ortala(p, 5, 8); await resim(p, 'evreler');
  adim('üç evre yan yana');

  const s3 = await kur(p, [{ id: 'coral-seadragon', yer: [5, 1] }, { id: 'pegasus', ft: 15, yer: [11, 4] }], [11, 1]);
  await ac(p); await resim(p, 'su-hava');
  const once = await durum(p);
  bekle(once[s3.cift[0][0]].riding === s3.cift[0][1], 'binici bineğinde değil');
  await p.locator('[data-eylem="move"], .radial-btn:has-text("Hareket")').first().click();
  const daha = p.locator('button', { hasText: 'Daha fazla' }).first();
  if (await daha.count()) await daha.click();
  await p.waitForTimeout(500); await resim(p, 'hareket-menusu');
  const jet = p.locator('button', { hasText: 'Water Jet' }).first();
  bekle(await jet.count(), 'Water Jet düğmesi yok');
  await jet.click(); await p.waitForTimeout(500);
  await p.mouse.click(1025 / 1.5, 240 / 1.5); await p.waitForTimeout(500);
  await resim(p, 'water-jet-nisan');
  const uygula = p.locator('button', { hasText: /^Uygula \(1 hedef\)$/ });
  bekle(await uygula.count() === 1, 'Water Jet ogreyi kapsamıyor');
  await uygula.click(); await p.waitForTimeout(2500); await resim(p, 'water-jet-sonra');
  await p.goto(url); // sayfadan çıkarken kayıt yazılır
  const sonra = await durum(p), [b, m] = s3.cift[0];
  bekle(sonra[s3.ogre].hp < once[s3.ogre].hp, 'ogre hasar almadı');
  bekle(sonra[m].eko.bonus && !sonra[b].eko.bonus && !sonra[b].eko.action, `ekonomi ${JSON.stringify([sonra[m].eko, sonra[b].eko])}`);
  adim(`Water Jet binicinin turunda bineğin bonus eylemiyle: ogre ${once[s3.ogre].hp} → ${sonra[s3.ogre].hp}`);
  await kur(p, [{ id: 'skyelk', yer: [6, 7] }], [33, 18], ['steel-whistle', 'golden-whistle', 'diamond-whistle']);
  await ac(p);
  await p.locator('[data-eylem="special"]').click();
  const sekme = p.getByRole('tab', { name: 'Büyü ve çağrılar' });
  if (await sekme.count()) await sekme.click();
  await p.locator('button', { hasText: 'Yoldaş çağır' }).first().click();
  await p.waitForSelector('[data-testid="duduk-pencere"] [data-testid="duduk-kart"]');
  await p.click('[data-testid="duduk-diamond-whistle"]');
  await p.click('[data-testid="duduk-suz-binek"]'); await p.waitForTimeout(500);
  const aile = p.locator('[data-testid="duduk-aile"]');
  bekle(await aile.count() === 1 && await aile.locator('[data-testid="duduk-kart"]').count() === 3, `aile ${await aile.count()}, kart ${await aile.locator('[data-testid="duduk-kart"]').count()}`);
  await aile.scrollIntoViewIfNeeded(); await resim(p, 'duduk');
  adim('düdük penceresinde Mercan Ejderi ailesi ve Binek süzgeci');
  await biyom(p);
  if (hatalar.length) throw new Error(hatalar.join('\n'));
} catch (e) { console.error(String(e)); process.exitCode = 1; } finally { await browser.close(); await server.close(); }
process.exit();
