/**
 * Görev EFEKT-GECIKME uçtan uca (npm test dışında; gerçek tarayıcı): zar dönerken ya da önündeki parça sürerken bekleyen savaş efekti
 * sırası gelene dek görünmez, gelince kendi saydamlığında görünür. Olaylar gerçek motordan, `FxShots`ın her çizim yolu (mermi, ışın, zincir,
 * koni, alan, çok nokta, alev ve kor, hedef, simge, bağ, nefes çizgisi ve konileri), animasyonlu ve hareketi azaltta; ayrıca savaş
 * ekranının hasar sprite'ı.
 *
 * Çalıştırma: `node scripts/efekt-gecikme-e2e.mjs` (Vite geliştirme sunucusu kendiliğinden açılır; tarayıcı `PW_CHROMIUM` ile seçilebilir).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];

/** Sahneler yan yana çizilir (hepsi aynı anda ölçülür): sonuç, efekt başına bekleyişteki ve sonraki en yüksek görünürlük (0–1). */
const olc = (azalt) => async () => {
  const al = (m) => import(m);
  const [React, dom, veri, i18n, , battle, v, cd, { seededRng }, { FxShots }, { Battle }, { createSession }] = await Promise.all(['/node_modules/.vite/deps/react.js', '/node_modules/.vite/deps/react-dom_client.js',
    '/src/data/index.ts', '/src/i18n/index.ts', '/src/ui/fx/fx.css', '/src/battle/index.ts', '/src/ui/fx/e2Verify.ts', '/src/ui/fx/canavarDogrula.ts', '/src/rules/dice.ts', '/src/ui/fx/FxLayer.tsx', '/src/MapBattle.tsx', '/src/ui/session.ts'].map(al));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const R = React.default ?? React, D = dom.default ?? dom;
  const o = (col, row) => ({ col, row }), B = { targetId: 'B' };
  const buyu = (ad, ek) => {
    const sp = veri.spells.find((x) => x.name === ad), s = v.field(sp);
    const r = battle.execute(s, { type: 'cast_spell', actorId: 'A', spellName: ad, slotLevel: Math.max(1, sp.level), ...ek }, { role: 'player', playerId: 'p1' }, seededRng(11));
    if (!r.ok) throw new Error(`${ad}: ${r.error}`);
    return { s, ev: r.events };
  };
  const nefes = (id, ad) => { const s = cd.monsterField(id); for (let n = 1; n < 30; n++) { const ev = cd.attackRun(ad)(s, n); if (ev) return { s, ev }; } throw new Error(`${id}: ${ad}`); };
  const sahneler = {
    mermi: buyu('Fire Bolt', B), ışın: buyu('Ray of Frost', B), zincir: buyu('Chain Lightning', B), koni: buyu('Color Spray', { targetHex: o(9, 5) }),
    alan: buyu('Fireball', { targetHex: o(12, 5) }), 'geniş alan': buyu('Sunburst', { targetHex: o(12, 5) }), 'çok nokta': buyu('Meteor Swarm', { targetHexes: [o(3, 2), o(17, 2), o(3, 9), o(17, 9)] }),
    alev: buyu('Fire Storm', { targetHexes: [o(10, 4), o(11, 4), o(10, 5), o(11, 5), o(12, 5), o(12, 4)] }), hedef: buyu('Cure Wounds', { targetId: 'C' }), 'saydam hedef': buyu('Command', B), 'simge ve bağ': buyu('Hex', B),
    'nefes çizgisi': nefes('adult-blue-dragon', 'Lightning Breath'), 'nefes konisi': nefes('adult-red-dragon', 'Fire Breath'), 'yaylı nefes konisi': nefes('adult-white-dragon', 'Cold Breath'),
  };
  /** Koşul sağlanana dek kare kare bekler (en çok 15 sn). */
  const bekle = async (ne, kosul) => { for (const son = performance.now() + 15_000; !kosul(); await new Promise(requestAnimationFrame)) if (performance.now() > son) throw new Error(`beklenen gelmedi: ${ne}`); };
  const kutu = () => document.body.appendChild(document.createElement('div'));
  /** Öğenin ekrandaki görünürlüğü: görünürlük ve üstündekilerin saydamlığı. */
  const gorunur = (e) => { let k = getComputedStyle(e).visibility === 'hidden' ? 0 : 1; for (let x = e; k && x; x = x.parentElement) k *= Number(getComputedStyle(x).opacity); return k; };
  const izle = async (kap, secici, ad, bekleme, bas = null) => {
    // Saat, karenin zamanı (animasyonların saati): sahneler aynı karede ölçüldüğü için `performance.now()` kayardı.
    const m = new Map(), son = performance.now() + 20_000; let t0 = bas;
    for (;;) {
      const t = await new Promise(requestAnimationFrame), ogeler = [...kap.querySelectorAll(secici)];
      if (ogeler.length) t0 ??= t;
      if (t0 === null ? t > son : t - t0 > bekleme + 700) return [...m].map(([k, r]) => ({ sahne: ad, efekt: k, ...r }));
      for (const e of ogeler) {
        const k = e.dataset.fx ?? e.classList[0] ?? 'görüntü', r = m.get(k) ?? { once: 0, sonra: 0 }, an = t - t0 < bekleme - 40 ? 'once' : 'sonra';
        r[an] = Math.max(r[an], gorunur(e)); m.set(k, r);
      }
    }
  };
  const W = 60, H = (W * Math.sqrt(3)) / 2, LEAD = 900;
  const hexCenter = (h) => ({ x: 60 + h.col * W * 0.75, y: 60 + (h.row + (h.col & 1 ? 0.5 : 0)) * H });
  const geo = { hexCenter, tokenCenter: (c) => hexCenter(c.pos), hexW: W, hexH: H };
  const olculer = Object.entries(sahneler).map(async ([ad, { s, ev }]) => {
    const kap = kutu(), kok = D.createRoot(kap);
    const ciz = (state, events) => kok.render(R.createElement('svg', { width: 1300, height: 760 }, R.createElement(FxShots, { state, events, enabled: true, reduceMotion: azalt, geo, lead: () => LEAD, onActive: () => {} })));
    ciz(s, []);
    await new Promise((f) => setTimeout(f, 200));
    ciz(battle.applyEvents(s, ev), ev);
    return izle(kap, '.fx-shots svg.fx-e1, .fx-shots .fx-kor, .fx-shots .fx-link', ad, LEAD);
  });
  const sonuc = (await Promise.all(olculer)).flat();
  // Savaş ekranı: hasar sprite'ı zar tepsisi dönerken bekler (hareketi azaltta hiç çizilmez). Bekleme, sprite'ın kendi gecikmesi.
  if (!azalt) {
    document.querySelector('#root').remove();
    const { s, ev } = sahneler.mermi, abone = new Set(), kap = kutu();
    let oturum = createSession(s, []);
    const watch = { current: () => oturum, subscribe: (f) => { abone.add(f); return () => abone.delete(f); } };
    D.createRoot(kap).render(R.createElement(R.Suspense, { fallback: null }, R.createElement(Battle, { initial: oturum, watch, restored: true, onExit: () => {} })));
    await bekle('savaş ekranı', () => kap.querySelector('.fx-shots'));
    await new Promise((f) => setTimeout(f, 400));
    // Sprite'ı zemin ve tur hasarı çizer.
    const yanma = { type: 'map_effect', rule: 'lava', targetId: 'B', text: 'Lav', damage: { rolls: [5], raw: 5, applied: 5, type: 'fire', note: null }, hpAfter: 200 };
    const yeni = [...ev, yanma, { type: 'dice_rolled', rolls: [{ sides: 20, values: [15], kind: 'attack', by: 'A' }] }];
    oturum = { ...oturum, state: battle.applyEvents(s, yeni), events: [...oturum.events, ...yeni] };
    for (const f of abone) f(oturum);
    await bekle("hasar sprite'ı", () => kap.querySelector('.fx-sprite image'));
    const anim = kap.querySelector('.fx-sprite image').getAnimations()[0], { delay } = anim.effect.getTiming();
    if (delay < 300) throw new Error(`hasar sprite'ı beklemedi (${delay} ms)`);
    // Başlangıç animasyonun kendi saatinden (yüklü makinede sprite birkaç kare geç yakalanır).
    await anim.ready;
    sonuc.push(...await izle(kap, '.fx-sprite image', "hasar sprite'ı", delay, Number(anim.startTime)));
  }
  return sonuc;
};

for (const azalt of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: 1300, height: 800 }, reducedMotion: azalt ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => { for (const [k, d] of [['effects', 'on'], ['dice-anim', 'normal'], ['acilis', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, d); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(server.resolvedUrls.local[0]);
  const sonuc = await p.evaluate(`(${olc})(${azalt})()`).catch((e) => { hatalar.push(String(e)); return []; });
  console.log(azalt ? 'Hareketi azalt:' : 'Animasyonlu:');
  for (const r of sonuc) {
    const tamam = r.once === 0 && r.sonra > 0.3;
    console.log(`${tamam ? '·' : '✗'} ${r.sahne}: ${r.efekt}, beklerken ${r.once.toFixed(2)}, sırası gelince ${r.sonra.toFixed(2)}`);
    if (!tamam) hatalar.push(`${r.sahne}: ${r.efekt}`);
  }
  if (new Set(sonuc.map((r) => r.sahne)).size !== (azalt ? 14 : 15)) hatalar.push('çizilmeyen sahne var');
  await ctx.close();
}
await browser.close();
await server.close();
if (hatalar.length) { console.error(`HATA:\n${hatalar.join('\n')}`); process.exit(1); }
console.log('Tamam: hiçbir efekt sırasından önce görünmüyor.');
process.exit(0);
