/**
 * Görev GORUNUM-SIRASI uçtan uca (npm test dışında; gerçek tarayıcı): savaş ekranı sonucu zar durmadan göstermez. Gerçek savaş (orman,
 * büyücü ve dört ogre), gerçek komutlar: can çubuğu, düşen jeton, durum rozeti ve yaratılan zemin ✔/✖ işaretinin belirdiği ana dek eski
 * hâlinde; tıklama alanı hemen güncel. Yeni komutta, sekme gizlenince, zar animasyonu kapalıyken ve başka kayıt açılınca hemen son hâl;
 * odanın gizli can ayarında hiçbir anda can görünmez. GORUNUM-SIRASI-2: dört ogrelik "Düşmanlar oynasın" zinciri (kendi cihazında ve
 * izleyicide): canlar sırayla ve işaretiyle, oyundan en çok 1,5 sn geride; dokununca hemen son hâl.
 *
 * Çalıştırma: `node scripts/gorunum-sirasi-e2e.mjs [--ekran <klasör>] [--yalniz normal,kapali,gizli,zincir,izleyici,dokunus]` (Vite sunucusu kendiliğinden açılır; tarayıcı `PW_CHROMIUM` ile).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';

const ekran = process.argv.includes('--ekran') ? process.argv[process.argv.indexOf('--ekran') + 1] : null;
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];

/** Sayfada: savaşı kurar, `window.savas` = { yap(cmd), izle(ms) … }. */
const kur = async (gizliCan) => {
  const [React, dom, veri, i18n, battle, { seededRng }, { recordingRng, newBook }, { Battle }, { createSession, dispatch, GM_CONTEXT }, setup, haritalar, uretim, hex, oda, { FRESH_ECONOMY }] = await Promise.all(['/node_modules/.vite/deps/react.js',
    '/node_modules/.vite/deps/react-dom_client.js', '/src/data/index.ts', '/src/i18n/index.ts', '/src/battle/index.ts', '/src/rules/dice.ts', '/src/rules/manualDice.ts', '/src/MapBattle.tsx', '/src/ui/session.ts',
    '/src/app/setup.ts', '/src/map/maps.ts', '/src/rules/builder.ts', '/src/rules/hex.ts', '/src/oda/active.ts', '/src/battle/types.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const R = React.default ?? React, D = dom.default ?? dom;
  const c = { ...uretim.blankCharacter('ayla'), id: 'ayla' };
  c.sheet = { ...c.sheet, name: 'Ayla', raceId: 'human', classId: 'sorcerer', subclassId: 'draconic-sorcery', gender: 'kadin', level: 9, baseScores: uretim.suggestedScores('sorcerer'), spellNames: ['Fireball', 'Scorching Ray', 'Hold Person', 'Wall of Fire'] };
  const plan = { party: [{ id: 'ayla', sheet: c.sheet }], enemies: [{ monster: veri.getMonster('ogre'), count: 4 }], mapId: 'orman', variantId: haritalar.getMap('orman').variants[0].id };
  let tohum = 5;
  const zar = () => { const r = seededRng(tohum++); return recordingRng(newBook(), { ask: () => false, auto: r, rng: r }); };
  let s = setup.createMapBattle(setup.planParticipants(plan), plan, seededRng(5));
  s = dispatch(s, { type: 'start_battle' }, seededRng(5));
  const hep = Object.values(s.state.combatants), A = hep.find((x) => x.name === 'Ayla').id, O = hep.filter((x) => x.monsterId === 'ogre').map((x) => x.id);
  const T = s.state.map.tiles, bos = T.flatMap((r, y) => [...r].flatMap((t, x) => (t === '.' ? [{ col: x, row: y }] : []))), orta = { col: Math.floor(T[0].length / 2), row: Math.floor(T.length / 2) };
  const h = [...bos].sort((x, y) => hex.distance(x, orta) - hex.distance(y, orta)), sec = [h[0]];
  for (const x of h) if (sec.length < 4 && sec.every((y) => hex.distance(x, y) >= 2 && hex.distance(x, h[0]) <= 4)) sec.push(x);
  const uzak = h.find((x) => sec.every((y) => hex.distance(x, y) >= 10));
  const isinla = [...O.map((id, i) => [id, sec[i]]), [A, uzak]].map(([actorId, to]) => ({ type: 'teleported', actorId, to }));
  s = { ...s, state: battle.applyEvents(s.state, isinla), events: [...s.events, ...isinla] };
  for (let n = 0; n < 6 && s.state.order[s.state.turnIndex] !== A; n++) s = dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex] }, seededRng(9));
  // Aynı turda birkaç büyü sınanacak: her komuttan önce eylem ve slotlar taze (çizilen durumla ilgisi yok).
  const taze = (x) => ({ ...x, error: null, state: { ...x.state, combatants: { ...x.state.combatants, [A]: { ...x.state.combatants[A], spellSlots: [4, 3, 3, 3, 1, 0, 0, 0, 0], economy: FRESH_ECONOMY, concentration: null } } } });
  let ot = s; const ab = new Set(), yay = () => { for (const f of ab) f(ot); };
  if (gizliCan) oda.setViewerHpVis('gizli');
  document.querySelector('#root')?.remove();
  const kap = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));
  D.createRoot(kap).render(R.createElement(R.Suspense, { fallback: null }, R.createElement(Battle, { initial: ot, watch: { current: () => ot, subscribe: (f) => { ab.add(f); return () => ab.delete(f); } }, restored: true, onExit: () => {} })));
  while (!kap.querySelector('.fx-shots')) await new Promise(requestAnimationFrame);
  await new Promise((f) => setTimeout(f, 800));
  // Jeton, kendi tıklama alanının yerindeki figürdür (ölünce tıklama alanı hemen kalkar, jeton işaretini bekler).
  const yer = Object.fromEntries([A, ...O].map((id) => { const e = kap.querySelector(`.hit[data-id="${id}"]`); return [id, [Number(e.getAttribute('cx')), Number(e.getAttribute('cy'))]]; }));
  const jeton = (id) => [...kap.querySelectorAll('.token')].find((g) => { const im = g.querySelector('image'), n = (k) => Number(im.getAttribute(k)); return im && Math.abs(n('x') + n('width') / 2 - yer[id][0]) < 2 && Math.abs(n('y') + n('height') / 2 - yer[id][1]) < 90; });
  const gorunen = (id) => {
    const g = jeton(id);
    return { jeton: !!g, can: Math.round(Number(g?.querySelector('rect.hp')?.getAttribute('width') ?? -1)), rozet: g?.querySelector('.status-icons')?.textContent ?? '', sinif: (g?.getAttribute('class') ?? '').split(/\s+/).filter((x) => x.startsWith('st-') || x === 'down').join(' ') };
  };
  /** ✔/✖ işaretlerinin belireceği anlar (ms; çizimdeki kendi gecikmeleri). */
  const isaretler = (eski) => [...kap.querySelectorAll('.outcome-anim')].filter((e) => !eski?.has(e)).map((e) => parseFloat(e.style.animationDelay));
  window.savas = { A, O, sec, kap, gorunen, isaretler,
    hazirla: (hp = {}) => { ot = taze(ot); ot = { ...ot, state: { ...ot.state, combatants: Object.fromEntries(Object.entries(ot.state.combatants).map(([id, x]) => [id, id in hp ? { ...x, hp: hp[id] } : x])) } }; yay(); return new Promise((f) => setTimeout(f, 300)); },
    durum: () => ot.state,
    yap: (cmd, gm) => { const y = dispatch(ot, cmd, zar(), gm ? GM_CONTEXT : undefined); if (y.error) throw new Error(`${cmd.type}: ${y.error} (${ot.events.slice(-12).map((e) => e.type)}; ${Object.values(ot.state.combatants).map((x) => `${x.id} ${x.hp} ${x.life}`)})`); const n = ot.events.length; ot = y; yay(); return y.events.slice(n).map((e) => e.type); },
    baskaKayit: (hp) => { const st = { ...ot.state, combatants: Object.fromEntries(Object.entries(ot.state.combatants).map(([id, x]) => [id, id in hp ? { ...x, hp: hp[id] } : x])) }; ot = { ...createSession(st, [{ type: 'map_note', text: 'başka' }, ...ot.events.slice(1), { type: 'dice_rolled', rolls: [{ sides: 20, values: [5] }] }]) }; yay(); } };
};
/** Komut verir ve kare kare izler: her jetonun görünümü ve ✔/✖ işaretinin anı ne zaman değişti (ms). */
const izle = async ({ cmd, ms, ids }) => {
  const S = window.savas, ilk = Object.fromEntries(ids.map((id) => [id, JSON.stringify(S.gorunen(id))])), an = {}, zeminSayisi = () => S.kap.querySelectorAll('.surface-zone, .spell-zone, .fx-ground svg').length, zemin0 = zeminSayisi();
  const kare = () => new Promise(requestAnimationFrame);
  let t0 = await kare(); const eski = new Set(S.kap.querySelectorAll('.outcome-anim')); S.yap(cmd); const zemin = []; let vurus = null, isaret = [];
  for (let t = t0; t - t0 < ms; t = await kare()) {
    for (const id of ids) if (!(id in an) && JSON.stringify(S.gorunen(id)) !== ilk[id]) an[id] = Math.round(t - t0);
    if (!isaret.length) isaret = S.isaretler(eski);
    if (!zemin.length && zeminSayisi() !== zemin0) zemin.push(Math.round(t - t0));
    vurus ??= t - t0 > 60 ? ids.filter((id) => !S.kap.querySelector(`.hit[data-id="${id}"]`)) : null;
  }
  return { an, isaret, zemin: zemin[0] ?? null, tiklanmayan: vurus, kalan: S.isaretler().length };
};
const sayfaAc = async (ayar = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 760 } });
  await ctx.addInitScript((a) => { for (const [k, d] of Object.entries({ effects: 'on', 'dice-anim': 'normal', acilis: 'off', 'oda-sunucu': 'kapali', kesif: '{}', ...a })) localStorage.setItem(`rpg-battle-${k}`, d); }, ayar);
  const p = await ctx.newPage(); p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(server.resolvedUrls.local[0]);
  return p;
};
const sayfa = async (ayar = {}, gizliCan = false) => { const p = await sayfaAc(ayar); await p.evaluate(kur, gizliCan); return p; };
const say = (ad, kosul, ayrinti) => { console.log(`${kosul ? '·' : '✗'} ${ad}: ${ayrinti}`); if (!kosul) hatalar.push(ad); };
/** Görünümün değiştiği an, işaretin anı (yavaş makinede birkaç kare geç olabilir, erken olamaz). */
const aninda = (an, isaret) => an !== undefined && an !== null && isaret !== undefined && an >= isaret - 20 && an <= isaret + 350;
const buyu = (S, spellName, slotLevel, hedef) => ({ type: 'cast_spell', actorId: S.A, spellName, slotLevel, ...hedef });

const normal = async () => {
  const p = await sayfa(), S = await p.evaluate(() => ({ A: window.savas.A, O: window.savas.O, sec: window.savas.sec }));
  // Alan büyüsü: biri ölür, ötekiler yaralanır.
  await p.evaluate((id) => window.savas.hazirla({ [id]: 1 }), S.O[0]);
  let r = await p.evaluate(izle, { cmd: buyu(S, 'Fireball', 3, { targetHex: S.sec[0] }), ms: 5300, ids: S.O });
  const anlar = S.O.map((id) => r.an[id]).filter((x) => x !== undefined);
  say('alan büyüsü', anlar.length >= 2 && S.O.every((id, i) => r.an[id] === undefined || aninda(r.an[id], r.isaret[i])), `can ${anlar.join(', ')} ms, işaretler ${r.isaret.join(', ')} ms`);
  say('ölen düşman', r.an[S.O[0]] > 1000 && r.tiklanmayan.includes(S.O[0]), `jeton ${r.an[S.O[0]]} ms'de kalktı, tıklama alanı hemen`);
  say('işaret kalıntısı', r.kalan === 0, `${r.kalan} öğe`);
  // Çok vuruş: can her vuruşta kendi işaretiyle.
  await p.evaluate((ids) => window.savas.hazirla(Object.fromEntries(ids.map((id) => [id, 59]))), S.O);
  const kareler = await p.evaluate(async (cmd) => {
    const S = window.savas, id = cmd.targetId, out = []; let son = S.gorunen(id).can; const kare = () => new Promise(requestAnimationFrame), t0 = await kare(); S.yap(cmd);
    for (let t = t0; t - t0 < 4300; t = await kare()) { const c = S.gorunen(id).can; if (c !== son) { out.push([Math.round(t - t0), c]); son = c; } }
    return out;
  }, buyu(S, 'Scorching Ray', 4, { targetId: S.O[1] }));
  say('çok vuruş', kareler.length >= 2 && kareler[0][0] > 1000 && kareler.every((k, i) => !i || k[1] < kareler[i - 1][1]), kareler.map(([t, c]) => `${t} ms → ${c}`).join(', '));
  // Durum rozeti ve filtresi.
  let oldu = false;
  for (let i = 0; i < 6 && !oldu; i++) {
    await p.evaluate(() => window.savas.hazirla());
    r = await p.evaluate(izle, { cmd: buyu(S, 'Hold Person', 2, { targetId: S.O[2] }), ms: 2200, ids: [S.O[2]] });
    oldu = r.an[S.O[2]] !== undefined;
    if (oldu) say('durum', aninda(r.an[S.O[2]], r.isaret[0]), `rozet ${r.an[S.O[2]]} ms, işaret ${r.isaret[0]} ms`);
  }
  if (!oldu) say('durum', false, 'altı denemede tutmadı');
  // Zemin: efektiyle birlikte.
  await p.evaluate(() => window.savas.hazirla());
  r = await p.evaluate(izle, { cmd: buyu(S, 'Wall of Fire', 4, { targetHex: S.sec[0] }), ms: 4400, ids: [] });
  say('yaratılan zemin', aninda(r.zemin, r.isaret[0]), `${r.zemin} ms, ilk işaret ${r.isaret[0]} ms`);
  if (ekran) await p.screenshot({ path: `${ekran}/gorunum-sirasi.png` });
  // Yeni komut: önceki sonuç hemen görünür.
  const hemen = (ne, ek) => p.evaluate(async ({ cmd, id, ek }) => {
    const S = window.savas, once = S.gorunen(id).can, kare = () => new Promise(requestAnimationFrame);
    S.yap(cmd); await new Promise((f) => setTimeout(f, 250)); const bekleyen = S.gorunen(id).can;
    if (ek === 'komut') S.yap({ type: 'end_turn', actorId: S.A });
    if (ek === 'sekme') { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }
    await new Promise((f) => setTimeout(f, 60)); await kare(); const sonra = S.gorunen(id).can;
    if (ek === 'sekme') { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); await new Promise((f) => setTimeout(f, 60)); }
    return { once, bekleyen, sonra, donunce: S.gorunen(id).can };
  }, { cmd: buyu(S, 'Fireball', 3, { targetHex: S.sec[0] }), id: S.O[1], ek }).then((x) => say(ne, x.once === x.bekleyen && x.sonra !== x.once && x.donunce === x.sonra, `zar dönerken ${x.bekleyen}, sonra hemen ${x.sonra}`));
  const doldur = () => p.evaluate((ids) => window.savas.hazirla(Object.fromEntries(ids.map((id) => [id, 59]))), S.O);
  await doldur(); await hemen('sekme gizlenince', 'sekme');
  await doldur();
  const kayit = await p.evaluate(async (id) => { window.savas.baskaKayit({ [id]: 20 }); const once = window.savas.gorunen(id).can; await new Promise((f) => setTimeout(f, 60)); return [once, window.savas.gorunen(id).can]; }, S.O[1]);
  say('kayıt açılınca', kayit[0] !== kayit[1], `${kayit[0]} → hemen ${kayit[1]}`);
  await doldur(); await hemen('yeni komut', 'komut');
};
const kapali = async () => {
  const p = await sayfa({ 'dice-anim': 'off' }), S = await p.evaluate(() => ({ A: window.savas.A, O: window.savas.O, sec: window.savas.sec }));
  await p.evaluate(() => window.savas.hazirla());
  const r = await p.evaluate(izle, { cmd: buyu(S, 'Fireball', 3, { targetHex: S.sec[0] }), ms: 1500, ids: S.O });
  const anlar = S.O.map((id) => r.an[id]).filter((x) => x !== undefined);
  say('zar animasyonu kapalı', anlar.length >= 2 && anlar.every((x) => x < 120), `can ${anlar.join(', ')} ms`);
};
const gizli = async () => {
  const p = await sayfa({}, true), S = await p.evaluate(() => ({ A: window.savas.A, O: window.savas.O, sec: window.savas.sec }));
  await p.evaluate(() => window.savas.hazirla());
  const r = await p.evaluate(async (cmd) => {
    const S = window.savas, gor = new Set(), kare = () => new Promise(requestAnimationFrame), t0 = await kare(); S.yap(cmd);
    for (let t = t0; t - t0 < 2600; t = await kare()) { for (const id of S.O) if (S.gorunen(id).jeton && S.gorunen(id).can !== -1) gor.add(id); for (const e of S.kap.querySelectorAll('.dmg-num')) if (/\d/.test(e.textContent)) gor.add(e.textContent); }
    return [...gor];
  }, buyu(S, 'Fireball', 3, { targetHex: S.sec[0] }));
  say('odada gizli can', r.length === 0, r.length ? `görünen: ${r.join(', ')}` : 'zar dönerken de sonra da düşman canı yok');
};
/** Sayfada: ogreler Ayla'nın çevresinde, sıra ilk ogrede; `izleyici` ise turlar 260 ms arayla dışarıdan gelir, değilse "Düşmanlar oynasın". */
const zincirKur = async (izleyici) => {
  const [React, dom, veri, i18n, battle, { seededRng }, { recordingRng, newBook }, { Battle }, { createSession, dispatch }, setup, haritalar, uretim, hex, { autoplayEnemyTurns }] = await Promise.all(['/node_modules/.vite/deps/react.js',
    '/node_modules/.vite/deps/react-dom_client.js', '/src/data/index.ts', '/src/i18n/index.ts', '/src/battle/index.ts', '/src/rules/dice.ts', '/src/rules/manualDice.ts', '/src/MapBattle.tsx', '/src/ui/session.ts',
    '/src/app/setup.ts', '/src/map/maps.ts', '/src/rules/builder.ts', '/src/rules/hex.ts', '/src/ui/autoplay.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const R = React.default ?? React, D = dom.default ?? dom;
  const c = uretim.blankCharacter('ayla');
  const plan = { party: [{ id: 'ayla', sheet: { ...c.sheet, name: 'Ayla', raceId: 'human', classId: 'sorcerer', subclassId: 'draconic-sorcery', gender: 'kadin', level: 9, baseScores: uretim.suggestedScores('sorcerer'), spellNames: ['Fireball'] } }],
    enemies: [{ monster: veri.getMonster('ogre'), count: 4 }], mapId: 'orman', variantId: haritalar.getMap('orman').variants[0].id };
  let st = dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, seededRng(5)), { type: 'start_battle' }, seededRng(5)).state;
  const hep = Object.values(st.combatants), A = hep.find((x) => x.name === 'Ayla').id, O = hep.filter((x) => x.monsterId === 'ogre').map((x) => x.id);
  const T = st.map.tiles, yerler = T.flatMap((r, y) => [...r].flatMap((t, x) => (t === '.' ? [{ col: x, row: y }] : []))), komsu = (p) => yerler.filter((x) => hex.distance(x, p) === 1);
  const orta = { col: Math.floor(T[0].length / 2), row: Math.floor(T.length / 2) }, m = yerler.filter((p) => komsu(p).length >= 4).sort((a, b) => hex.distance(a, orta) - hex.distance(b, orta))[0], cev = komsu(m);
  st = battle.applyEvents(st, [...O.map((id, i) => ({ type: 'teleported', actorId: id, to: cev[i] })), { type: 'teleported', actorId: A, to: m }]);
  st = { ...st, order: [...O, A], turnIndex: 0, combatants: { ...st.combatants, [A]: { ...st.combatants[A], hp: 200, maxHp: 200 } } };
  document.querySelector('#root')?.remove();
  const kap = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));
  const paketler = [], canlar = new Map();
  let ot = createSession(st, [{ type: 'map_note', text: 'başladı' }]), son = ot.events.length; const ab = new Set();
  const gelen = (events, state) => { if (events.length > son) { paketler.push({ t: performance.now(), n: events.length - son, can: state?.combatants[A].hp ?? battle.applyEvents(st, events.slice(1)).combatants[A].hp }); son = events.length; } };
  const ortak = { initial: ot, restored: true, onExit: () => {} };
  D.createRoot(kap).render(R.createElement(R.Suspense, { fallback: null }, R.createElement(Battle, izleyici ? { ...ortak, watch: { current: () => ot, subscribe: (f) => { ab.add(f); return () => ab.delete(f); } } } : { ...ortak, onEvents: (e) => gelen(e) })));
  while (!kap.querySelector('.fx-shots')) await new Promise(requestAnimationFrame);
  await new Promise((f) => setTimeout(f, 800));
  const cubuk = () => Number(kap.querySelector('.token.party rect.hp')?.getAttribute('width') ?? -1);
  const tam = cubuk(), can = () => Math.round((cubuk() / tam) * 200);
  let tohum = 5;
  const baslat = async () => {
    if (!izleyici) { kap.querySelector('.enemy-play').click(); return; }
    // Turlar önceden hesaplanır (motorun süresi arayı bozmasın), sonra odadaki gibi 260 ms arayla gelir.
    const l = []; let y = ot;
    for (let i = 0; i < 4; i++) { const r = seededRng(tohum++); y = autoplayEnemyTurns(y, recordingRng(newBook(), { ask: () => false, auto: r, rng: r }), 1); l.push(y); }
    for (const x of l) { ot = x; gelen(ot.events, ot.state); for (const f of ab) f(ot); await new Promise((f) => setTimeout(f, 260)); }
  };
  window.zincir = { kap, can, baslat, paketler, bekleyenIsaret: () => kap.querySelectorAll('.outcome-anim').length };
};
/** Zinciri oynatır ve can çubuğunun her değişimini yazar; `dokun`: dördüncü paketten bu kadar ms sonra haritaya dokunur. */
const zincirIzle = async (dokun) => {
  const Z = window.zincir, kare = () => new Promise(requestAnimationFrame), degisim = [], zarlar = []; let once = Z.can(), dokunuldu = null, zar = null;
  void Z.baslat();
  for (let t0 = performance.now(), t = t0; t - t0 < 12_000; await kare(), t = performance.now()) {
    const c = Z.can(); if (c !== once) { degisim.push([t, c]); once = c; }
    const z = Z.kap.querySelector('.dice-tray')?.textContent ?? null; if (!!z !== !!zar) zarlar.push([t, !!z]); zar = z;
    const p = Z.paketler[3]; if (!p) continue;
    if (dokun !== null && dokunuldu === null && t >= p.t + dokun) { dokunuldu = t; Z.kap.querySelector('svg').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); Z.kap.querySelector('svg').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }
    if (t > p.t + 3000) break;
  }
  return { paketler: Z.paketler, degisim, dokunuldu, zarlar, kalan: Z.bekleyenIsaret() };
};
const zincir = async (izleyici, dokun = null) => {
  const p = await sayfaAc(); await p.evaluate(zincirKur, izleyici);
  const r = await p.evaluate(zincirIzle, dokun), P = r.paketler, t0 = P[0]?.t ?? 0, ms = (t) => Math.round(t - t0), ad = `zincir${izleyici ? ' (izleyici)' : ''}`;
  const beklenen = P.map((x) => x.can).filter((x, i, l) => x !== (l[i - 1] ?? 200)), dokum = `paketler ${P.map((x) => `${ms(x.t)} ms → ${x.can}`).join(', ')}; can ${r.degisim.map(([t, c]) => `${ms(t)} ms → ${c}`).join(', ')}`;
  if (P.length !== 4 || beklenen.length < 2) return say(ad, false, `beklenmeyen zincir: ${dokum}`);
  const son = P[3];
  if (dokun !== null) return say(`${ad}, dokununca`, r.degisim.at(-1)[1] === son.can && r.degisim.at(-1)[0] - r.dokunuldu < 200 && r.degisim.at(-1)[0] >= r.dokunuldu - 20 && r.kalan === 0, `${ms(r.dokunuldu)} ms'de dokunuş; ${dokum}`);
  // Canlar motordaki sırayla, her biri kendi paketinden en az bir zar anı sonra ve en çok 1,5 sn (+ çizim payı) içinde.
  say(ad, r.degisim.length === beklenen.length && r.degisim.every(([t, c], i) => { const g = P.find((x) => x.can === beklenen[i]); return Math.abs(c - beklenen[i]) <= 1 && t - g.t > 120 && t - g.t < 1500 + 200; }), dokum);
  say(`${ad}: zar tepsisi`, r.zarlar.length > 0 && r.zarlar[0][1] && !r.zarlar.at(-1)[1] && r.zarlar.at(-1)[0] - son.t < 1500 + 250, r.zarlar.map(([t, a]) => `${ms(t)} ms ${a ? 'açıldı' : 'kapandı'}`).join(', '));
  say(`${ad}: işaret kalıntısı`, r.kalan === 0, `${r.kalan} öğe`);
};
const yalniz = process.argv.includes('--yalniz') ? process.argv[process.argv.indexOf('--yalniz') + 1] : null;
const sahneler = { normal, kapali, gizli, zincir: () => zincir(false), izleyici: () => zincir(true), dokunus: () => zincir(false, 60) };
await (async () => { for (const [ad, f] of Object.entries(sahneler)) if (!yalniz || yalniz.split(',').includes(ad)) await f(); })().catch((e) => hatalar.push(String(e)));
await browser.close();
await server.close();
if (hatalar.length) { console.error(`HATA:\n${hatalar.join('\n')}`); process.exit(1); }
console.log('Tamam: sonuç zar durmadan görünmüyor, oyun beklemiyor.');
process.exit(0);
