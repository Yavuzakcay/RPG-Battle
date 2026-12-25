/**
 * Görev DONUSUM-ANIM uçtan uca (npm test dışında; gerçek tarayıcı): 1) savaş ekranında düğmeyle Wild Shape: animasyon oynar, süresi dolunca
 * jeton yeni biçimde kalır, kayıttan dönünce geçmiş oynamaz; 2) odadaki izleyici yolu (`watch`): Polymorph, dönüş ve Revivify canlı oynar,
 * Hızlı hızda yarı sürede; art arda iki değişimde son biçim doğru; 3) efekt ayarı kapalı ve hareketi azaltta jeton doğrudan değişir;
 * 4) 20 hızlı olayda her efekt kendi süresinde kalkar; 5) PR-2'nin değişimleri: boss fazı, Size Shift, Göksel Uyanış, likantrop, uyuyan ejderha.
 * Görüntü: `--ekran <klasör>` (kareler; `donusum-kareler.jpg` dönüşümün, `faz-kareler.jpg` boss fazının dört karesi yan yana).
 *
 * Çalıştırma: `node scripts/donusum-e2e.mjs [--ekran <klasör>] [--yalniz dugmeyle,izleyici,kapali,hizliOlay,yeniler,kareSahnesi,kareYeni] [--kare <ad,…>]` (Vite geliştirme sunucusu kendiliğinden açılır; tarayıcı `PW_CHROMIUM`).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const adim = (s) => console.log(`· ${s}`);
const bekle = (k, m) => { if (!k) throw new Error(m); };

async function sayfa({ viewport = { width: 1280, height: 800 }, azalt = false, efekt = 'on', zar = 'off', olcek = 1 } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: olcek, reducedMotion: azalt ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(([efekt, zar]) => {
    for (const [k, v] of [['effects', efekt], ['dice-anim', zar], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, v);
    // Görülen animasyonlar: eklenme ve kalkma anı (yaratığın jetonu, tür).
    window.__don = [];
    const bak = () => {
      for (const e of document.querySelectorAll('[data-donusum]')) if (!e.__g) { e.__g = { tur: e.dataset.donusum, t0: performance.now(), t1: null, e }; window.__don.push(e.__g); }
      for (const g of window.__don) if (g.t1 === null && !g.e.isConnected) g.t1 = performance.now();
    };
    new MutationObserver(bak).observe(document, { subtree: true, childList: true });
  }, [efekt, zar]);
  const p = await ctx.newPage();
  p.setDefaultTimeout(20_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(url);
  return p;
}

/** Savaş: soylu ve kanatlı druid (dragonborn), cleric; karşıda ogre. Durum `window.__s`, komut `window.__yap`. */
const kur = (p) => p.evaluate(async () => {
  const [veri, i18n, setup, oturum, haritalar, denge, uretim] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/map/maps.ts', '/src/sim/balance.ts', '/src/rules/builder.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const kisi = (id, sheet) => ({ ...uretim.blankCharacter(id), id, sheet: { ...uretim.blankCharacter(id).sheet, level: 8, ...sheet } });
  const cs = [
    kisi('ayla', { name: 'Ayla', raceId: 'dragonborn', lineageId: 'red', classId: 'druid', subclassId: 'circle-of-the-land', gender: 'kadin', baseScores: uretim.suggestedScores('druid'), spellNames: ['Polymorph', 'Cure Wounds'], wildShapeForms: ['wolf', 'black-bear', 'giant-spider', 'brown-bear'] }),
    kisi('doruk', { name: 'Doruk', raceId: 'human', classId: 'cleric', subclassId: 'life-domain', gender: 'erkek', baseScores: uretim.suggestedScores('cleric'), spellNames: ['Revivify', 'Cure Wounds'] }),
  ];
  localStorage.setItem('rpg-battle-characters', JSON.stringify(cs));
  const plan = { party: cs.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: veri.getMonster('ogre'), count: 1 }], mapId: 'orman', variantId: haritalar.getMap('orman').variants[0].id };
  const rng = denge.seeded(5);
  let s = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rng), { type: 'start_battle' }, rng);
  if (s.error) throw new Error(s.error);
  const { applyEvents } = await import('/src/battle/index.ts');
  const olay = (x, ek) => ({ ...x, events: [...x.events, ...ek], state: applyEvents(x.state, ek) });
  const id = (ad) => Object.values(s.state.combatants).find((c) => c.name === ad || c.monsterId === ad).id;
  const K = { druid: id('Ayla'), cleric: id('Doruk'), ogre: id('ogre') };
  const { neighbors } = await import('/src/rules/hex.ts');
  const { terrainAt } = await import('/src/map/terrain.ts');
  void terrainAt;
  const d = s.state.combatants[K.druid].pos;
  // Cleric druidin yanında, ogre iki altıgen ötede (boş zemin).
  const bos = (h, dolu) => h.row >= 0 && h.col >= 0 && s.state.map.tiles[h.row]?.[h.col] === '.' && !dolu.some((x) => x.col === h.col && x.row === h.row);
  const yan = neighbors(d).find((h) => bos(h, [d]));
  const uzak = neighbors(d).flatMap((h) => neighbors(h)).find((h) => bos(h, [d, yan]) && Math.abs(h.col - d.col) === 2);
  s = olay(s, [{ type: 'teleported', actorId: K.cleric, to: yan }, { type: 'teleported', actorId: K.ogre, to: uzak }]);
  const sira = (x, kim) => { for (let n = 0; n < 6 && x.state.order[x.state.turnIndex] !== kim; n++) x = oturum.dispatch(x, { type: 'end_turn', actorId: x.state.order[x.state.turnIndex] }, rng); return x; };
  s = sira(s, K.druid);
  window.__k = { K, sira, olay, oturum, rng, denge };
  window.__s = s;
}, null);
/** Komut (kim'in sırasında); `hazir` olayları önceden eklenir. Sonuç izleyen ekrana gider. */
const yap = (p, kim, cmd, { zar = 0.01, hazir = null, zarOlayi = false } = {}) => p.evaluate(([kim, cmd, zar, hazir, zarOlayi]) => {
  const { K, sira, olay, oturum } = window.__k;
  const kimlik = (x) => (typeof x === 'string' && x in K ? K[x] : x);
  const c = Object.fromEntries(Object.entries(cmd).map(([a, b]) => [a, kimlik(b)]));
  let s = sira(window.__s, K[kim]);
  if (hazir) s = olay(s, hazir.map((e) => Object.fromEntries(Object.entries(e).map(([a, b]) => [a, kimlik(b)]))));
  window.__s = s; window.__yay?.(s);
  let y = oturum.dispatch(s, { actorId: K[kim], ...c }, () => zar);
  if (y.error) throw new Error(`${cmd.type}: ${y.error}`);
  // Arayüzden gelen adımın zar kaydı (tepsi döner, animasyon ardından başlar).
  if (zarOlayi) y = olay(y, [{ type: 'dice_rolled', rolls: [{ sides: 20, values: [5], kind: 'save', by: K[kim] }] }]);
  window.__s = y;
  window.__yay?.(y);
}, [kim, cmd, zar, hazir, zarOlayi]);
/** Odadaki izleyicinin savaş ekranı: gerçek `Battle`, oturum `watch` aboneliğinden. */
async function izle(p) {
  await p.evaluate(async () => {
    const [React, dom, { Battle }] = await Promise.all([import('/node_modules/.vite/deps/react.js').catch(() => null), import('/node_modules/.vite/deps/react-dom_client.js').catch(() => null), import('/src/MapBattle.tsx')]);
    const R = React.default ?? React, D = dom.default ?? dom;
    document.querySelector('#root').remove();
    const kok = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));
    const abone = new Set();
    window.__yay = (s) => { for (const f of abone) f(s); };
    const watch = { current: () => window.__s, subscribe: (f) => { abone.add(f); return () => abone.delete(f); } };
    D.createRoot(kok).render(R.createElement(R.Suspense, { fallback: null }, R.createElement(Battle, { initial: window.__s, watch, restored: true, onExit: () => {} })));
  });
  await p.waitForSelector('[data-testid="battle-stage"]');
  // Tembel efekt parçası yüklenmeden gelen değişim animasyonsuzdur (jeton doğrudan değişir).
  await p.waitForSelector('.fx-shots', { state: 'attached' });
  await p.waitForTimeout(600);
}
const jeton = (p, ad) => p.evaluate((ad) => {
  const g = document.querySelector(`[data-testid="token-${window.__k.K[ad]}"], .token[data-id="${window.__k.K[ad]}"]`);
  return g ? { don: g.querySelector('[data-donusum]')?.dataset.donusum ?? null, res: [...g.querySelectorAll('image')].map((x) => x.getAttribute('href')?.slice(0, 80)) } : null;
}, ad);
const goruldu = (p) => p.evaluate(() => window.__don.map((g) => ({ tur: g.tur, sure: g.t1 === null ? null : Math.round(g.t1 - g.t0) })));
/** Animasyonun belli anlarını dondurup jetonun çevresini çeker. */
async function kareler(p, anlar, ad, ek = {}) {
  const kutu = await p.locator('[data-donusum]').evaluate((e, pay) => {
    const h = e.closest('.token').querySelector('.ring'), m = e.closest('.token').getScreenCTM();
    const o = new DOMPoint(h.cx.baseVal.value, h.cy.baseVal.value).matrixTransform(m), cx = o.x, cy = o.y, r = pay * h.r.baseVal.value * m.a * 1.6;
    // Kare ekranın dışına taşmaz (büyük jeton harita kenarında olabilir).
    const x = Math.max(0, cx - r), y = Math.max(0, cy - r * 1.05);
    return { x, y, width: Math.min(innerWidth, cx + r) - x, height: Math.min(innerHeight, cy + r * 0.95) - y };
  }, ek.pay ?? 1.5);
  const out = [];
  for (const [n, a] of anlar.entries()) {
    await p.evaluate((a) => { for (const x of document.getAnimations()) if (x.effect?.target?.closest?.('[data-donusum], .fx-shots')) { x.pause(); x.currentTime = a; } }, a);
    await p.waitForTimeout(120);
    const dosya = join(ekran, `${ad}-${n + 1}.png`);
    await p.screenshot({ path: dosya, clip: kutu });
    out.push(dosya);
  }
  return out;
}
async function yanYana(dosyalar, cikti) {
  const m = await sharp(dosyalar[0]).metadata(), ara = 8;
  await sharp({ create: { width: dosyalar.length * m.width + (dosyalar.length - 1) * ara, height: m.height, channels: 3, background: '#14110d' } })
    .composite(dosyalar.map((input, n) => ({ input, left: n * (m.width + ara), top: 0 }))).jpeg({ quality: 88 }).toFile(cikti);
}
/** Kayıtların süre dolunca silinmesi durur (kare çekerken). */
const dondur = (p, efekt = false) => p.evaluate((efekt) => { document.head.append(Object.assign(document.createElement('style'), { textContent: `.hud { visibility: hidden !important; } ${efekt ? '' : '.fx-shots { display: none; }'}` })); const st = window.setTimeout; window.setTimeout = (f, ms, ...x) => st(f, ms >= 500 && ms < 6000 ? 600_000 : ms, ...x); }, efekt);

/** PR-2 sahnesi: Celestial savaşçı, lanetli hedef, werewolf ve ek düşman (`boss`: canavar kimliği ya da `kagit:<ad>`; `faz`: Boss atölyesindeki gibi faz görseli). */
const kurYeni = (p, { uyanis = 'parlayan-ruh', boss = 'wolfie', faz = null, ejderha = null } = {}) => p.evaluate(async ({ uyanis, boss, faz, ejderha }) => {
  const [veri, i18n, setup, oturum, haritalar, denge, uretim, foe, hex, { applyEvents }] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/map/maps.ts', '/src/sim/balance.ts', '/src/rules/builder.ts', '/src/app/sheetFoe.ts', '/src/rules/hex.ts', '/src/battle/index.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const kisi = (id, sheet) => ({ ...uretim.blankCharacter(id), id, sheet: { ...uretim.blankCharacter(id).sheet, classId: 'fighter', subclassId: 'champion', level: 8, baseScores: uretim.suggestedScores('fighter'), ...sheet } });
  const cs = [kisi('ayla', { name: 'Ayla', raceId: 'celestial', gender: 'kadin', celestialAwakening: uyanis }), kisi('doruk', { name: 'Doruk', raceId: 'human', gender: 'erkek' })];
  const kagit = boss.startsWith('kagit:') ? (await (await fetch('/data/kagit-dusmanlar.json')).json().catch(async () => (await import('/data/kagit-dusmanlar.json')).default)).kagitlar[boss.slice(6)].sheet : null;
  const harita = ejderha ? 'volkan' : 'orman';
  const plan = { party: cs.map((c) => ({ id: c.id, sheet: c.sheet })), mapId: harita, variantId: ejderha ? 'uyuyan-ejderha' : haritalar.getMap(harita).variants[0].id, ...(ejderha ? { dragon: ejderha } : {}),
    enemies: ejderha ? [{ monster: veri.getMonster('werewolf'), count: 1 }] : [{ monster: veri.getMonster('werewolf'), count: 1 }, ...(kagit ? [] : [{ monster: { ...veri.getMonster(boss), ...(faz ? { fazlar: [{ esik: 0.5, gorsel: faz, not: { tr: 'Uyanış', en: 'Awakening' } }] } : {}) }, count: 1 }])] };
  const parts = [...setup.planParticipants(plan), ...(kagit ? [{ ...foe.sheetFoeCombatant(kagit, { id: 'boss' }) }] : [])];
  const rng = denge.seeded(5);
  let s = oturum.dispatch(setup.createMapBattle(parts, plan, rng), { type: 'start_battle' }, rng);
  if (s.error) throw new Error(s.error);
  const olay = (x, ek) => ({ ...x, events: [...x.events, ...ek], state: applyEvents(x.state, ek) });
  const hepsi = Object.values(s.state.combatants), id = (f) => hepsi.find(f)?.id;
  const K = { celestial: id((c) => c.name === 'Ayla'), kurban: id((c) => c.name === 'Doruk'), kurt: id((c) => c.monsterId === 'werewolf'), boss: ejderha ? id((c) => c.asleep) : kagit ? 'boss' : id((c) => c.monsterId === boss) };
  const sira = (x, kim) => { for (let n = 0; n < 9 && x.state.order[x.state.turnIndex] !== kim; n++) x = oturum.dispatch(x, { type: 'end_turn', actorId: x.state.order[x.state.turnIndex] }, rng); return x; };
  // Ejderha ekranda olsun: kahraman yanına gelir, sıra onda (kamera ona bakar).
  if (ejderha) {
    const e = s.state.combatants[K.boss].pos, yerler = s.state.map.tiles.flatMap((row, r) => [...row].flatMap((t, c) => (t === '.' ? [{ col: c, row: r }] : [])));
    s = sira(olay(s, [{ type: 'teleported', actorId: K.celestial, to: yerler.filter((x) => hex.distance(x, e) >= 5).sort((a, b) => hex.distance(a, e) - hex.distance(b, e))[0] }]), K.celestial);
  }
  // Kahraman ortada, kurt kurbanın yanında, boss üç altıgen ötede (boş zemin).
  if (!ejderha) {
    const boy = haritalar.getMap(harita), d = s.state.combatants[K.celestial].pos, dolu = [d], uz = (a, b) => hex.distance(a, b);
    const bos = [];
    s.state.map.tiles.forEach((row, r) => [...row].forEach((t, c) => { if (t === '.') bos.push({ col: c, row: r }); }));
    void boy;
    const koy = (kim, ok) => { const h = bos.filter((x) => dolu.every((y) => uz(x, y) >= 1) && ok(x)).sort((a, b) => uz(a, d) - uz(b, d))[0]; dolu.push(h); s = olay(s, [{ type: 'teleported', actorId: K[kim], to: h }]); return h; };
    const kb = koy('kurban', (x) => uz(x, d) >= 5); koy('kurt', (x) => uz(x, kb) === 1); koy('boss', (x) => uz(x, d) >= 5 && uz(x, kb) >= 6);
  }
  window.__k = { K, sira, olay, oturum, rng, denge };
  window.__s = s;
}, { uyanis, boss, faz, ejderha });
/** Game Master komutu ya da hazır olay (sıra gözetmez). */
const gm = (p, cmd, zar = 0.5) => p.evaluate(([cmd, zar]) => {
  const { K, olay, oturum } = window.__k, kimlik = (x) => (typeof x === 'string' && x in K ? K[x] : x);
  const c = Object.fromEntries(Object.entries(cmd).map(([a, b]) => [a, kimlik(b)]));
  const y = c.olay ? olay(window.__s, c.olay.map((e) => Object.fromEntries(Object.entries(e).map(([a, b]) => [a, kimlik(b)])))) : oturum.dispatch(window.__s, c, () => zar);
  if (y.error) throw new Error(`${cmd.type}: ${y.error}`);
  window.__s = y; window.__yay?.(y);
}, [cmd, zar]);
const yariCan = (p) => p.evaluate(() => { const { K } = window.__k; return Math.floor(window.__s.state.combatants[K.boss].maxHp / 2) - 1; });
const LANET = { olay: [{ type: 'effect_added', targetId: 'kurban', effect: { id: 'likantropi', name: 'Likantropi', sourceId: 'x', until: 1000000, lycanthropy: 'werewolf' } }] };
const UYAN = { type: 'use_feature', feature: 'ev:celestial/awakening' };

let sonuc = 1;
try {
  const yalniz = process.argv[process.argv.indexOf('--yalniz') + 1 || Infinity]?.split(',');
  await Promise.all(Object.entries({ dugmeyle, izleyici, kapali, hizliOlay, yeniler, ...(ekran ? { kareSahnesi, kareYeni } : {}) }).filter(([ad]) => !yalniz || yalniz.includes(ad)).map(([, f]) => f()));
  bekle(!hatalar.length, `sayfa hatası: ${hatalar.join(' | ')}`);
  console.log('TAMAM'); sonuc = 0;
} catch (e) { console.error('HATA', e?.message ?? e, hatalar.slice(0, 3)); }
await browser.close(); await server.close(); process.exit(sonuc);

async function dugmeyle() {
  const p = await sayfa();
  await kur(p);
  await p.evaluate(async () => { const { saveBattle } = await import('/src/app/battleSave.ts'); if (!saveBattle(window.__s)) throw new Error('kayıt yazılamadı'); });
  const ac = async () => {
    await p.goto(url); await p.click('[data-testid="home-resume"]'); await p.waitForSelector('[data-testid="battle-stage"]');
    await p.locator('button', { hasText: /^Kapat$/ }).first().click({ timeout: 2500 }).catch(() => {});
    await p.waitForSelector('.fx-shots', { state: 'attached' });
  };
  await ac();
  bekle((await goruldu(p)).length === 0, 'yüklemede animasyon');
  await p.locator('[data-eylem="special"]').click();
  await p.locator('[role="tab"]', { hasText: 'Hayvan formu' }).click();
  await p.locator('.bubble button', { hasText: /Wild Shape: Wolf/ }).first().click();
  await p.waitForSelector('[data-donusum="donusum"]');
  await p.waitForSelector('[data-donusum]', { state: 'detached' });
  const g = await goruldu(p);
  bekle(g.length === 1 && g[0].sure >= 1500 && g[0].sure < 2400, `düğmeyle Wild Shape ${JSON.stringify(g)}`);
  const kurt = await p.evaluate(() => [...document.querySelectorAll('.token image')].filter((x) => /monsters\/wolf/.test(x.getAttribute('href') ?? '')).length);
  bekle(kurt === 1, `kurt jetonu ${kurt}`);
  await p.locator('button', { hasText: /^Turu bitir/ }).first().click().catch(() => {});
  await p.waitForTimeout(400);
  await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await ac();
  const sonra = await p.evaluate(() => [window.__don.length, [...document.querySelectorAll('.token image')].filter((x) => /monsters\/wolf/.test(x.getAttribute('href') ?? '')).length]);
  bekle(sonra[0] === 0 && sonra[1] === 1, `kayıttan dönünce ${JSON.stringify(sonra)}`);
  adim(`düğmeyle Wild Shape ${g[0].sure} ms; kayıttan dönünce kurt duruyor, animasyon yok`);
  await p.context().close();
}

async function izleyici() {
  const p = await sayfa({ zar: 'fast' });
  await kur(p); await izle(p);
  const son = async (beklenen) => {
    await p.waitForFunction((n) => window.__don.length >= n && window.__don.every((x) => x.t1 !== null), beklenen).catch(async () => { throw new Error(`${beklenen}. animasyon beklenirken ${JSON.stringify(await goruldu(p))}`); });
    return (await goruldu(p)).slice(-1)[0];
  };
  await yap(p, 'druid', { type: 'cast_spell', spellName: 'Polymorph', slotLevel: 4, targetId: 'ogre' });
  const a = await son(1);
  bekle(a.tur === 'donusum', JSON.stringify(a));
  await yap(p, 'druid', { type: 'wild_shape', form: 'wolf' });
  const b = await son(2);
  bekle(b.tur === 'donusum' && b.sure >= 750 && b.sure < 1500, `Hızlı ${JSON.stringify(b)}`);
  // Biçim canı bitince.
  await yap(p, 'cleric', { type: 'end_turn' }, { hazir: [{ type: 'temp_hp', targetId: 'ogre', amount: 0, label: 'x' }], zar: 0.5 }).catch(() => {});
  await p.evaluate(() => { const { olay, K } = window.__k; window.__s = olay(window.__s, window.__s.state.combatants[K.ogre].shape ? [{ type: 'shape_changed', actorId: K.ogre, stats: null, reason: 'Polymorph bitti' }] : []); window.__yay(window.__s); });
  const c = await son(3);
  bekle(c.tur === 'donus' && c.sure < 1000, JSON.stringify(c));
  // Ölen druid Revivify ile kalkar.
  await yap(p, 'cleric', { type: 'cast_spell', spellName: 'Revivify', slotLevel: 3, targetId: 'druid' }, { hazir: [{ type: 'shape_changed', actorId: 'druid', stats: null }, { type: 'hp_adjusted', targetId: 'druid', hpAfter: 0, life: 'dead' }] });
  const d = await son((await goruldu(p)).length);
  bekle((await goruldu(p)).some((x) => x.tur === 'diriltme'), `diriltme yok ${JSON.stringify(d)}`);
  adim(`izleyici: Polymorph ${a.sure}, Wild Shape (Hızlı) ${b.sure}, dönüş ${c.sure}, diriltme ${d.sure} ms`);
  // Art arda: kurt → bırak → ayı, animasyonlar bitmeden; ekrandaki son jeton ayı.
  const tazele = () => p.evaluate(() => { const { K } = window.__k; const x = window.__s.state.combatants[K.druid]; window.__s = { ...window.__s, state: { ...window.__s.state, combatants: { ...window.__s.state.combatants, [K.druid]: { ...x, economy: { ...x.economy, bonus: false, action: false }, conditions: [], hp: 30 } } } }; });
  for (const form of ['wolf', undefined, 'brown-bear']) { await tazele(); await yap(p, 'druid', { type: 'wild_shape', ...(form ? { form } : {}) }); await p.waitForTimeout(150); }
  await p.waitForFunction(() => window.__don.every((x) => x.t1 !== null));
  const son2 = await p.evaluate(() => [...document.querySelectorAll('.token image')].map((x) => x.getAttribute('href') ?? '').filter((x) => /monsters\/(wolf|brown-bear)/.test(x)));
  bekle(son2.length === 1 && /brown-bear/.test(son2[0]), `art arda ${JSON.stringify(son2)}`);
  adim('art arda üç değişim: ekrandaki son jeton ayı');
  // Zarlar dönerken ekranda eski hâl durur, flaş görünmez; animasyon ardından.
  await tazele(); await yap(p, 'druid', { type: 'wild_shape' }, { zarOlayi: true });
  const bek = await p.waitForSelector('[data-donusum="donus"]').then((e) => e.evaluate((g) => {
    const op = (q) => { const x = getComputedStyle(g.querySelector(q)); return x.visibility === 'hidden' ? 0 : Number(x.opacity); };
    return { eski: op('.don-eski'), yeni: op('.don-yeni'), isik: op('.don-eski .don-isik'), flas: op('[data-fx="donusum-flas"]') };
  }));
  bekle(bek.eski === 1 && bek.yeni === 0 && bek.isik === 0 && bek.flas === 0, `zar beklerken ${JSON.stringify(bek)}`);
  await p.waitForFunction(() => window.__don.every((x) => x.t1 !== null));
  const z = (await goruldu(p)).slice(-1)[0];
  bekle(z.sure >= 1100 && z.sure < 1900, `zarlı dönüş ${JSON.stringify(z)}`);
  adim(`zar kaydıyla dönüş ${z.sure} ms (bekleme + animasyon); beklerken eski hâl, flaş gizli`);
  await p.context().close();
}

async function kapali() {
  for (const [ad, o] of [['efekt ayarı kapalı', { efekt: 'off' }], ['hareketi azalt', { azalt: true, efekt: 'on' }]]) {
    const p = await sayfa(o);
    await kur(p); await izle(p);
    await yap(p, 'druid', { type: 'wild_shape', form: 'wolf' });
    // Kurdun görseli ilk kez yüklenir; o arada animasyon kaydı da oluşmamalı.
    await p.waitForFunction(() => [...document.querySelectorAll('.token image')].some((y) => /monsters\/wolf/.test(y.getAttribute('href') ?? '')));
    const x = await p.evaluate(() => [window.__don.length, [...document.querySelectorAll('.token image')].filter((y) => /monsters\/wolf/.test(y.getAttribute('href') ?? '')).length]);
    bekle(x[0] === 0 && x[1] === 1, `${ad}: ${JSON.stringify(x)}`);
    adim(`${ad}: animasyon yok, jeton doğrudan kurt`);
    await p.context().close();
  }
}

/** PR-2: art arda 20 hızlı olay: her efekt kendi süresinde kalkar; sonra gelen efekt yine oynar. Efekt kapalıyken de sabit kare ekranda kalmaz. */
async function hizliOlay() {
  for (const efekt of ['on', 'off']) {
    const p = await sayfa({ efekt });
    await kur(p); await izle(p);
    const r = await p.evaluate(async () => {
      const { olay, K } = window.__k, bekle = (ms) => new Promise((r) => setTimeout(r, ms));
      const say = () => document.querySelectorAll('.fx-shots > *:not(defs)').length;
      const ver = (id) => { const c = window.__s.state.combatants[id]; window.__s = olay(window.__s, [{ type: 'healed', actorId: K.cleric, targetId: id, label: 'x', amount: 1, targetHpAfter: c.hp }]); window.__yay(window.__s); };
      let enCok = 0;
      for (let n = 0; n < 20; n++) { ver([K.druid, K.cleric, K.ogre][n % 3]); await bekle(100); enCok = Math.max(enCok, say()); }
      await bekle(1500);
      const kalan = say();
      ver(K.druid); await bekle(60);
      const yeni = document.querySelector('.fx-shots > *:last-child')?.dataset.animated;
      return { enCok, kalan, yeni };
    });
    bekle(r.kalan === 0 && r.enCok < 20 && r.yeni === (efekt === 'on' ? '1' : '0'), `20 hızlı olay (efekt ${efekt}) ${JSON.stringify(r)}`);
    adim(`20 hızlı olay (efekt ${efekt}): aynı anda en çok ${r.enCok}, süre dolunca ${r.kalan} efekt`);
    await p.context().close();
  }
}

async function yeniler() {
  const oyna = async (p, bekle_, f) => {
    const n = (await goruldu(p)).length;
    await f();
    await p.waitForFunction((n) => window.__don.length > n && window.__don.every((x) => x.t1 !== null), n).catch(async () => { throw new Error(`${bekle_} beklenirken ${JSON.stringify(await goruldu(p))}`); });
    const g = (await goruldu(p)).slice(n);
    bekle(g.length === 1 && g[0].tur === bekle_, `${bekle_}: ${JSON.stringify(g)}`);
    return g[0].sure;
  };
  await Promise.all([async () => {
    const p = await sayfa(); await kurYeni(p, { faz: 'boss/wolfgang.webp' }); await izle(p);
    const can = await yariCan(p);
    const a = await oyna(p, 'faz', () => gm(p, { type: 'adjust_hp', targetId: 'boss', hp: can }));
    bekle(a >= 1500 && a < 2600, `faz ${a}`);
    bekle(await p.evaluate(() => [...document.querySelectorAll('.token image')].some((x) => /boss\/wolfgang/.test(x.getAttribute('href') ?? ''))), 'faz görseli yok');
    const b = await oyna(p, 'uyanis', () => yap(p, 'celestial', UYAN));
    await gm(p, LANET);
    const c = await oyna(p, 'donusum', () => gm(p, { type: 'adjust_hp', targetId: 'kurban', hp: 0 }));
    adim(`boss fazı ${a}, Göksel Uyanış ${b}, likantrop ${c} ms`);
    await p.context().close();
  }, async () => {
    const p = await sayfa({ zar: 'fast' }); await kurYeni(p, { boss: 'dragon-of-hexonia-a' }); await izle(p);
    const a = await oyna(p, 'boy', () => yap(p, 'boss', { type: 'monster_ability', abilityId: 'size-shift', option: 'L' }));
    bekle(a >= 250 && a < 900, `Hızlı boyut ${a}`);
    adim(`Size Shift (Hızlı) ${a} ms`);
    await p.context().close();
  }, async () => {
    const p = await sayfa(); await kurYeni(p, { ejderha: 'tutsak-dragon' }); await izle(p);
    const a = await oyna(p, 'uyanma', () => gm(p, { type: 'wake_dragon' }));
    adim(`uyuyan ejderha ${a} ms`);
    await p.context().close();
  }].map((f) => f()));
}

/** PR-2 kareleri: `faz-kareler.jpg` (üstte faz görseli olan boss, altta görseli değişmeyen), öbürleri `<ad>-hepsi.jpg`. */
async function kareYeni() {
  const secili = process.argv[process.argv.indexOf('--kare') + 1 || Infinity]?.split(',');
  const cek = async (ad, kurulum, f, anlar, pay) => {
    if (secili && !secili.includes(ad)) return null;
    const p = await sayfa({ olcek: 2 }); await kurYeni(p, kurulum); await izle(p); await dondur(p, true);
    await f(p);
    await p.waitForSelector('[data-donusum]'); await p.waitForTimeout(700);
    const k = await kareler(p, anlar, ad, { pay });
    await yanYana(k, join(ekran, `${ad}-hepsi.jpg`));
    await p.context().close();
    return k;
  };
  const fazla = async (p) => gm(p, { type: 'adjust_hp', targetId: 'boss', hp: await yariCan(p) });
  const FAZ = [0, 420, 700, 1180, 1330, 1600], sec = (k) => [k[0], k[1], k[3], k[5]];
  const [ust, alt] = await Promise.all([cek('faz-gorselli', { faz: 'boss/wolfgang.webp' }, fazla, FAZ, 2.6), cek('faz-malek', { boss: 'kagit:malek-mor' }, fazla, FAZ, 2.6)]);
  const ara = join(ekran, 'faz-kareler');
  if (ust && alt) {
    await Promise.all([yanYana(sec(ust), `${ara}-1.jpg`), yanYana(sec(alt), `${ara}-2.jpg`)]);
    const m = await sharp(`${ara}-1.jpg`).metadata(), a = await sharp(`${ara}-2.jpg`).resize(m.width).toBuffer(), h = (await sharp(a).metadata()).height;
    await sharp({ create: { width: m.width, height: m.height + h + 8, channels: 3, background: '#14110d' } }).composite([{ input: `${ara}-1.jpg`, left: 0, top: 0 }, { input: a, left: 0, top: m.height + 8 }]).jpeg({ quality: 88 }).toFile(`${ara}.jpg`);
  }
  await Promise.all([
    ...['parlayan-ruh', 'gece-gozyasi', 'kirik-kanat'].map((u) => cek(`uyanis-${u}`, { uyanis: u }, (p) => yap(p, 'celestial', UYAN), [100, 300, 450, 600, 750, 900], 1.9)),
    cek('likantrop', {}, async (p) => { await gm(p, LANET); await gm(p, { type: 'adjust_hp', targetId: 'kurban', hp: 0 }); }, [0, 420, 760, 1180, 1330, 1600], 1.9),
    cek('boy', { boss: 'dragon-of-hexonia-a' }, (p) => yap(p, 'boss', { type: 'monster_ability', abilityId: 'size-shift', option: 'L' }), [0, 150, 300, 450, 600], 5),
    cek('uyanma', { ejderha: 'tutsak-dragon' }, (p) => gm(p, { type: 'wake_dragon' }), [0, 180, 330, 420, 600, 750, 900], 4),
  ]);
  adim(`PR-2 kareleri: ${ekran}`);
}

async function kareSahnesi() {
  await Promise.all([kareWild(), karePoly(), kareDirilt()]);
  adim(`kareler: ${ekran}`);
}
async function kareWild() {
  const p = await sayfa({ olcek: 2 });
  await kur(p); await izle(p); await dondur(p);
  await yap(p, 'druid', { type: 'wild_shape', form: 'brown-bear' });
  await p.waitForSelector('[data-donusum]'); await p.waitForTimeout(700);
  const tam = await kareler(p, [0, 420, 1000, 1240, 1400, 1600], 'wild', { pay: 1.9 });
  await yanYana([tam[0], tam[1], tam[3], tam[5]], join(ekran, 'donusum-kareler.jpg'));
  await yanYana(tam, join(ekran, 'wild-hepsi.jpg'));
  await p.context().close();
}
async function karePoly() {
  const q = await sayfa({ olcek: 2 });
  await kur(q); await izle(q); await dondur(q);
  await yap(q, 'druid', { type: 'cast_spell', spellName: 'Polymorph', slotLevel: 4, targetId: 'ogre' });
  await q.waitForSelector('[data-donusum]'); await q.waitForTimeout(700);
  await yanYana(await kareler(q, [120, 420, 760, 1000, 1240, 1600], 'poly'), join(ekran, 'poly-hepsi.jpg'));
  await q.context().close();
}
async function kareDirilt() {
  // Diriltme: Prone kalmayan ve kalan (savaşta ölen karakter yerde kalır; SRD, kalkmak hareketin yarısı).
  for (const [ad, yatik] of [['dirilt', false], ['dirilt-prone', true]]) {
    const r = await sayfa({ olcek: 2 });
    await kur(r); await izle(r); await dondur(r);
    await yap(r, 'cleric', { type: 'cast_spell', spellName: 'Revivify', slotLevel: 3, targetId: 'druid' }, { hazir: [{ type: 'hp_adjusted', targetId: 'druid', hpAfter: 0, life: 'dead' }, ...(yatik ? [{ type: 'condition_changed', targetId: 'druid', condition: 'Prone', present: true }] : [])] });
    await r.waitForSelector('[data-donusum]'); await r.waitForTimeout(700);
    await yanYana(await kareler(r, [120, 360, 600, 800, 1000, 1200], ad), join(ekran, `${ad}-hepsi.jpg`));
    await r.context().close();
  }
}
