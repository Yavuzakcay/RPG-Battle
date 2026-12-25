/**
 * Görev SUZULME-GORUNUM uçtan uca (npm test dışında; gerçek tarayıcı): alçakta süzülen jeton gölgesinin tam üstünde durur. Yedi Malek kendi
 * haritasında, Altın Malek 15 ft'te ve inerken, 5 ft harita, harita üst kenarı, telefon dikey, yerdeki jeton, faz ve boyut geçişi
 * (kare kare: jeton zıplamaz), hareketi azalt ve yüksekten uçan (çizimi eskisi gibi) denetlenir.
 * Çalıştırma: `node scripts/suzulme-e2e.mjs [--ekran <klasör>] [--yalniz mor,ak,…] [--yalniz-ekran]` (`--yalniz-ekran`: ölçmeden
 * yalnız görüntü, eski kodla "önce" karesi için; tarayıcı `PW_CHROMIUM`, yoksa Playwright'ınki).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (ad) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('--ekran'), yalniz = arg('--yalniz')?.split(','), yalnizEkran = process.argv.includes('--yalniz-ekran');
if (ekran) mkdirSync(ekran, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let kirmizi = 0;
const bak = (k, m) => { if (yalnizEkran) return; console.log(`${k ? '·' : 'HATA'} ${m}`); if (!k) kirmizi++; };

/** `boss`: kâğıt kimliği; `ft`: ızgara (3 ya da 5); `ust`: boss üst kenarda; `olay`: kayda eklenen olaylar (`B` = boss, `P` = kahraman). */
async function sahne({ boss, harita, ft = 3, ust = false, olay = [], ekran: [w, h] = [1280, 800], azalt = false, canli = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < h, reducedMotion: azalt ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => { for (const [k, v] of [['effects', 'on'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['boss-giris', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, v); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => bak(false, `${boss}: ${e}`));
  await p.goto(url);
  await p.evaluate(async ({ boss, harita, ft, ust, olay }) => {
    const [veri, i18n, setup, oturum, haritalar, kayit, f, foe, motor, zemin, hex] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts', '/src/map/maps.ts',
      '/src/app/battleSave.ts', '/src/screens/fixtures.ts', '/src/app/sheetFoe.ts', '/src/battle/index.ts', '/src/battle/movement.ts', '/src/rules/hex.ts'].map((m) => import(m)));
    await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
    if (ft === 5) haritalar.setVarsayilanIzgara(1);
    const cs = f.demoCharacters();
    localStorage.setItem('rpg-battle-characters', JSON.stringify(cs));
    const mapId = harita ?? boss;
    const plan = { party: cs.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [], sheetEnemies: [{ id: 'boss', sheet: { ...foe.kagitSheet(`kagit:${boss}`) } }], mapId, variantId: haritalar.getMap(mapId).variants[0].id };
    let n = 7; const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    let s = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rnd), { type: 'start_battle' }, rnd);
    if (s.error) throw new Error(s.error);
    const ekle = (ek) => { s = { ...s, events: [...s.events, ...ek], state: motor.applyEvents(s.state, ek) }; };
    const B = Object.values(s.state.combatants).find((c) => c.bossProfil).id;
    const cols = s.state.map.tiles[0].length, rows = s.state.map.tiles.length;
    const yer = (kim, puan) => { const c = s.state.combatants[kim];
      const h = Array.from({ length: cols * rows }, (_, i) => ({ col: i % cols, row: Math.floor(i / cols) })).filter((h) => !zemin.bodyFitProblem(s.state, c, h, [kim])).sort((a, b) => puan(a) - puan(b))[0];
      ekle([{ type: 'teleported', actorId: kim, to: h }]); return h; };
    const orta = { col: Math.floor(cols / 2), row: Math.floor(rows / 2) };
    const h = yer(B, (x) => (ust ? x.row * 100 + Math.abs(x.col - orta.col) : hex.distance(x, orta)));
    const P = Object.values(s.state.combatants).find((c) => c.side === 'party').id;
    yer(P, (x) => Math.abs(hex.distance(x, h) - 5));
    const doldur = (x) => JSON.parse(JSON.stringify(x).replaceAll('"@B"', JSON.stringify(B)).replaceAll('"@P"', JSON.stringify(P)));
    // Sıra kahramanda (Altın sahnesinde boss'ta): kamera ona bakar, boss yanında.
    const sira = olay.some((e) => e.sira === 'boss') ? B : P;
    const su = s.state.order[s.state.turnIndex];
    if (su !== sira) ekle([{ type: 'turn_ended', actorId: su, nextActorId: sira, round: s.state.round }]);
    ekle(doldur(olay.filter((e) => !e.sira)));
    if (!kayit.saveBattle(s)) throw new Error('kayıt yazılamadı');
    window.__s = s; window.__B = B;
  }, { boss, harita, ft, ust, olay });
  if (canli) return p;
  await p.reload();
  await p.click('[data-testid="home-resume"]');
  await p.waitForSelector('[data-testid="battle-stage"]');
  for (let i = 0; i < 3; i++) await p.locator('button', { hasText: /^(Kapat|Geç)$/ }).first().click({ timeout: 700 }).catch(() => {});
  await p.waitForFunction((ad) => [...document.querySelectorAll('.token image')].some((x) => (x.getAttribute('href') ?? '').includes(ad)), boss);
  await p.waitForTimeout(500);
  return p;
}
/** Boss jetonunun ölçüsü, sallanmadan (px): figür kutusu, gölge, halka, can çubuğu, ip. */
const olc = (p, ad) => p.evaluate((ad) => {
  const st = Object.assign(document.createElement('style'), { textContent: '.salinir, .breathe { animation: none !important; }' });
  document.head.append(st);
  const img = [...document.querySelectorAll('.token image')].find((x) => (x.getAttribute('href') ?? '').includes(ad)), jeton = img.closest('.token');
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, ust: b.top, alt: b.bottom, en: b.width, boy: b.height }; };
  const golgeler = [...document.querySelectorAll('.alcak-golge')], f = r(img);
  const golge = golgeler.map(r).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0] ?? null;
  const out = { figur: f, golge, resimGolge: document.querySelectorAll('.air-shadow-img').length, ip: jeton.querySelectorAll('.air-tether').length,
    halka: [...document.querySelectorAll('.beam-turn .beam-foot, .beam-target .beam-foot')].map(r), can: r(jeton.querySelector('.hpbg')), sahne: r(jeton.closest('svg.layer')) };
  st.remove();
  return out;
}, ad);
/** Süren salınımlar: figür ve gölge aynı saatte ve aynı fazda mı. */
const salinim = (p) => p.evaluate(() => document.getAnimations().filter((a) => /^salin/.test(a.animationName ?? '')).map((a) => ({ ad: a.animationName, bas: a.startTime, bekle: a.effect.getTiming().delay, sure: a.effect.getTiming().duration })));
async function kes(p, ad, dosya, pay = 1.7) {
  if (!ekran) return;
  await p.addStyleTag({ content: '.hud, .toasts, .economy, .air-panel { visibility: hidden !important; }' });
  await p.mouse.move(2, 2);
  const { figur: f } = await olc(p, ad), v = p.viewportSize(), boy = Math.min(v.height, f.boy * pay), en = Math.min(v.width, f.boy * pay);
  await p.waitForTimeout(150);
  await p.screenshot({ path: join(ekran, `${dosya}.png`), clip: { x: Math.max(0, Math.min(v.width - en, f.x - en / 2)), y: Math.max(0, Math.min(v.height - boy, (f.ust + f.alt) / 2 - boy * 0.46)), width: en, height: boy } });
}
function denetle(ad, m) {
  const { figur: f, golge: g } = m;
  if (!g) { bak(false, `${ad}: alçak gölge yok`); return; }
  // Boss görseli kutusuna ayak çizgisinden yaslı ve eni boyundan dar: figür eni = boy × 0,941.
  const bosluk = (g.ust - f.alt) / f.boy, en = g.en / (f.boy * 0.941);
  bak(Math.abs(g.x - f.x) < 1.5, `${ad}: gölge figürün tam altında (fark ${(g.x - f.x).toFixed(1)} px)`);
  bak(bosluk > 0.15 && bosluk < 0.26, `${ad}: ayak ile gölge arası figür boyunun ${bosluk.toFixed(2)} katı`);
  bak(en > 0.42 && en < 0.58, `${ad}: gölge eni figür eninin ${en.toFixed(2)} katı`);
  bak(m.ip === 0, `${ad}: ip yok`);
}
const MALEK = ['azurit', 'kizil', 'yesim', 'altin', 'ak', 'mor', 'kara'];
const KANAT = [{ sira: 'boss' }, { type: 'effect_added', targetId: '@B', effect: { id: 'boss:suzulme:kanat', name: 'Uçuş', sourceId: '@B', until: 9, fly: 30, flyCapFt: 15 } }];
const isler = {
  ...Object.fromEntries(MALEK.map((k) => [k, async () => {
    const p = await sahne({ boss: `malek-${k}` });
    if (!yalnizEkran) {
      denetle(k, await olc(p, `malek-${k}`));
      await p.waitForTimeout(300);
      const s = await salinim(p);
      bak(s.length === 2 && s.every((x) => x.bas === 0) && s[0].bekle === s[1].bekle && s[0].sure >= 3000 && s[0].sure <= 4000, `${k}: figür ve gölge aynı adımda (${JSON.stringify(s[0])}, ${s.length} animasyon)`);
    }
    await kes(p, `malek-${k}`, k); await p.close();
  }])),
  altin15: async () => {
    const p = await sahne({ boss: 'malek-altin', olay: [...KANAT, { type: 'altitude_changed', targetId: '@B', altitudeFt: 15, byId: '@B' }] });
    const m = await olc(p, 'malek-altin');
    if (!yalnizEkran) {
      const bosluk = m.golge ? (m.golge.ust - m.figur.alt) / m.figur.boy : 0;
      bak(bosluk > 0.24 && bosluk < 0.4 && Math.abs(m.golge.x - m.figur.x) < 1.5 && !m.ip, `Altın 15 ft: aynı çizim, biraz daha yüksek (${bosluk.toFixed(2)})`);
      bak(m.halka.some((h) => Math.abs(h.x - m.golge.x) < 2 && h.ust < m.golge.alt && h.alt > m.golge.ust), 'Altın: sıra halkası gölgenin çevresinde');
    }
    await kes(p, 'malek-altin', 'altin-15ft', 2.1); await p.close();
    const q = await sahne({ boss: 'malek-altin', olay: [{ sira: 'boss' }] });
    if (!yalnizEkran) { const n = await olc(q, 'malek-altin'); denetle('Altın 5 ft (inmiş)', n); }
    await kes(q, 'malek-altin', 'altin-5ft', 2.1); await q.close();
  },
  besFt: async () => { const p = await sahne({ boss: 'malek-mor', harita: 'orman', ft: 5 }); if (!yalnizEkran) denetle('5 ft harita', await olc(p, 'malek-mor')); await kes(p, 'malek-mor', '5ft'); await p.close(); },
  ustKenar: async () => {
    for (const [ad, x] of [['3ft', { boss: 'malek-ak', harita: 'orman' }], ['5ft', { boss: 'malek-ak', harita: 'orman', ft: 5 }]]) {
      const p = await sahne({ ...x, ust: true });
      if (!yalnizEkran) { const m = await olc(p, 'malek-ak'); denetle(`üst kenar ${ad}`, m); bak(m.figur.ust >= m.sahne.ust - 1.5, `üst kenar ${ad}: baş kesilmiyor (${(m.figur.ust - m.sahne.ust).toFixed(1)} px)`); }
      await kes(p, 'malek-ak', `ust-${ad}`, 2.1); await p.close();
    }
  },
  telefon: async () => { const p = await sahne({ boss: 'malek-mor', ekran: [390, 844], olay: [{ sira: 'boss' }] }); if (!yalnizEkran) denetle('telefon dikey', await olc(p, 'malek-mor')); if (ekran) await p.screenshot({ path: join(ekran, 'telefon.png') }); await p.close(); },
  durgun: async () => {
    const p = await sahne({ boss: 'malek-ak', olay: [{ type: 'condition_changed', targetId: '@B', condition: 'Prone', present: true, reason: 'deneme' }] });
    bak((await salinim(p)).length === 0, 'yerdeki (Prone) jeton sallanmaz'); await p.close();
    const q = await sahne({ boss: 'malek-ak', azalt: true });
    bak((await salinim(q)).length === 0, 'hareketi azaltta sallanmaz'); await q.close();
  },
  gecis: async () => {
    // Canlı olay: gerçek `Battle`, oturum `watch` aboneliğinden; figürün merkezi ve ayağı kare kare izlenir.
    const p = await sahne({ boss: 'malek-mor', canli: true });
    await p.evaluate(async () => {
      const [React, dom, { Battle }] = await Promise.all([import('/node_modules/.vite/deps/react.js'), import('/node_modules/.vite/deps/react-dom_client.js'), import('/src/MapBattle.tsx')]);
      const R = React.default ?? React, D = dom.default ?? dom;
      document.querySelector('#root').remove();
      const kok = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' })), abone = new Set();
      window.__yay = (s) => { window.__s = s; for (const f of abone) f(s); };
      D.createRoot(kok).render(R.createElement(R.Suspense, { fallback: null }, R.createElement(Battle, { initial: window.__s, restored: true, onExit: () => {},
        watch: { current: () => window.__s, subscribe: (f) => { abone.add(f); return () => abone.delete(f); } } })));
    });
    await p.waitForSelector('.fx-shots', { state: 'attached' });
    await p.waitForTimeout(800);
    for (const [ad, tur] of [['boy', 'boyut değişimi'], ['faz', 'faz geçişi']]) {
      const r = await p.evaluate(async (ad) => {
        const [oturum, motor] = await Promise.all([import('/src/ui/session.ts'), import('/src/battle/index.ts')]);
        const olc = () => { const k = [...document.querySelectorAll('.token image')].filter((x) => (x.getAttribute('href') ?? '').includes('malek-mor')).filter((x) => { for (let e = x; e && !e.classList?.contains('token'); e = e.parentElement) if (getComputedStyle(e).opacity === '0') return false; return true; }).map((x) => x.getBoundingClientRect()); return k.length ? { y: Math.max(...k.map((b) => b.bottom)), x: k[0].x + k[0].width / 2, h: Math.max(...k.map((b) => b.height)) } : null; };
        const kare = () => new Promise((f) => requestAnimationFrame(f));
        const iz = [olc()]; let don = null;
        const s = window.__s, B = window.__B, ek = ad === 'boy' ? [{ type: 'effect_added', targetId: B, effect: { id: 'deneme', name: 'Boy', sourceId: B, until: 99, k109: { sizeTo: 'L' } } }] : null;
        window.__yay(ek ? { ...s, events: [...s.events, ...ek], state: motor.applyEvents(s.state, ek) }
          : oturum.dispatch(s, { type: 'adjust_hp', targetId: B, hp: Math.floor(s.state.combatants[B].maxHp / 2) - 1 }, () => 0.5, oturum.GM_CONTEXT));
        for (const t0 = performance.now(); performance.now() - t0 < 2600;) { await kare(); don ??= document.querySelector('[data-donusum]')?.dataset.donusum ?? null; const o = olc(); if (o) iz.push(o); }
        const adim = Math.max(...iz.slice(1).map((b, i) => Math.max(Math.abs(b.y - iz[i].y), Math.abs(b.x - iz[i].x)) / iz[0].h));
        return { don, adim, n: iz.length, boy: [iz[0].h, iz.at(-1).h], hata: window.__s.error };
      }, ad);
      bak(r.don === ad && r.adim < 0.12, `${tur}: jeton zıplamıyor (kareler arası en çok ${(r.adim * 100).toFixed(1)}% boy, ${r.n} kare, ${JSON.stringify(r.boy.map(Math.round))}, ${r.don}${r.hata ? `, ${r.hata}` : ''})`);
    }
    await p.close();
  },
  yuksek: async () => {
    const p = await sahne({ boss: 'malek-ak', olay: [{ type: 'effect_added', targetId: '@P', effect: { id: 'spells:fly', name: 'Fly', sourceId: '@P', until: 99, fly: 60, airborne: true } }, { type: 'altitude_changed', targetId: '@P', altitudeFt: 30, byId: '@P' }] });
    const m = await olc(p, 'malek-ak');
    bak(m.resimGolge === 1 && (await p.locator('.air-tether').count()) === 1, '30 ft uçan: eski çizim (resim gölgesi ve ip)'); await p.close();
  },
};
const secili = Object.entries(isler).filter(([k]) => !yalniz || yalniz.includes(k));
try { for (let i = 0; i < secili.length; i += 3) await Promise.all(secili.slice(i, i + 3).map(([ad, f]) => f().catch((e) => { kirmizi++; console.error('HATA', ad, String(e?.message ?? e).slice(0, 400)); }))); } finally { await browser.close(); await server.close(); }
console.log(kirmizi ? `KIRMIZI ${kirmizi}` : 'TAMAM');
process.exit(kirmizi ? 1 : 0);
