/**
 * Görev SAVAS-SONU uçtan uca (npm test dışında): 1) yapay zekânın iki tarafı da oynadığı gerçek savaş biter, sonuç ekranında öne çıkan
 * kartlar (en çok 3) masaüstü ve telefonda taşmadan görünür; 2) canlı savaşta düşen kahraman telefonu titretir (Vibration API'si
 * sahte), Ayarlar'dan kapatılınca ve hareketi azaltta titremez. Ekran görüntüsü `--ekran <klasör>`.
 *
 * Çalıştırma: `node scripts/savas-sonu-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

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
const sayfa = async (viewport, azalt = false) => {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: ekran ? 2 : 1, reducedMotion: azalt ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => {
    window.__titre = [];
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (d) => { window.__titre.push(d); return true; } });
    for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['son-video', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${k}`, v);
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60_000);
  p.on('pageerror', (e) => hatalar.push(String(e)));
  await p.goto(url);
  return p;
};
/** Kayıtlı savaş: `bitir` yapay zekâ iki tarafı da oynar; değilse ogre 1 HP'deki kahramanın yanında, sıra ogrede. */
const savas = (p, bitir) => p.evaluate(async (son) => {
  const [veri, i18n, setup, oturum, kayit, haritalar, yz, denge, fikstur] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts',
    '/src/app/battleSave.ts', '/src/map/maps.ts', '/src/battle/ai.ts', '/src/sim/balance.ts', '/src/screens/fixtures.ts'].map((m) => import(m)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const cs = fikstur.demoCharacters();
  localStorage.setItem('rpg-battle-characters', JSON.stringify(cs));
  const plan = { party: (son ? cs.slice(0, 2) : cs.slice(1, 2)).map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: veri.getMonster(son ? 'goblin-warrior' : 'ogre'), count: son ? 4 : 1 }], mapId: 'col', variantId: haritalar.getMap('col').variants[0].id };
  const rng = denge.seeded(5);
  let s = oturum.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, rng), { type: 'start_battle' }, rng);
  if (s.error) throw new Error(s.error);
  if (son) for (let n = 0; n < 900 && s.state.status === 'active'; n++) { s = oturum.dispatch(s, yz.chooseCommand(s.state), rng); if (s.error) s = oturum.dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex] }, rng); }
  else {
    const pc = Object.values(s.state.combatants).find((c) => c.side === 'party'), foe = Object.values(s.state.combatants).find((c) => c.side === 'enemies');
    if (s.state.order[s.state.turnIndex] !== foe.id) s = oturum.dispatch(s, { type: 'end_turn', actorId: pc.id }, rng);
    const yan = { col: foe.pos.col + 1, row: foe.pos.row };
    const ek = [{ type: 'hp_adjusted', targetId: pc.id, hpAfter: 1, life: 'alive' }, { type: 'teleported', actorId: pc.id, to: yan }];
    const { applyEvents } = await import('/src/battle/index.ts');
    s = { ...s, events: [...s.events, ...ek], state: applyEvents(s.state, ek) };
  }
  if (!kayit.saveBattle(s)) throw new Error('kayıt yazılamadı');
  return { status: s.state.status, tur: s.state.round };
}, bitir);
const devam = async (p) => {
  await p.goto(url);
  await p.click('[data-testid="home-resume"]');
  await p.waitForSelector('[data-testid="battle-stage"]');
  // Bir kerelik alt soy bildirimi kapatılır.
  await p.locator('button', { hasText: /^Kapat$/ }).first().click({ timeout: 3000 }).catch(() => {});
};
const adim = (s) => console.log(`· ${s}`);
const bekle = (k, m) => { if (!k) throw new Error(m); };
let sonuc = 1;
try {
  for (const [ad, v] of [['masaustu', { width: 1280, height: 800 }], ['telefon', { width: 390, height: 844 }]]) {
    const p = await sayfa(v);
    const s = await savas(p, true);
    bekle(s.status === 'finished', 'savaş bitmedi');
    await devam(p);
    const kart = p.locator('[data-testid="savas-kartlari"] li');
    await kart.first().waitFor();
    const n = await kart.count();
    bekle(n >= 1 && n <= 3, `kart sayısı ${n}`);
    const kutu = () => p.locator('.hud-banner.summary').evaluate((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), e.scrollWidth - e.clientWidth, innerWidth]; });
    const k = await kutu();
    bekle(k[0] >= 0 && k[1] <= k[3] && k[2] <= 1, `${ad}: panel ekrandan taşıyor ${JSON.stringify(k)}`);
    bekle((await p.evaluate(() => window.__titre.length)) === 0, 'yüklenen bitmiş savaş titretti');
    if (ekran) { await p.waitForTimeout(700); await p.screenshot({ path: join(ekran, `savas-sonu-${ad}.png`) }); }
    adim(`${ad}: ${n} kart (${(await kart.evaluateAll((l) => l.map((e) => e.dataset.kart))).join(', ')}), taşma yok`);
    await p.context().close();
  }
  for (const [ad, azalt, ayar, beklenen] of [['varsayılan', false, null, 1], ['Ayarlar\'da kapalı', false, 'off', 0], ['hareketi azalt', true, null, 0]]) {
    const p = await sayfa({ width: 844, height: 390 }, azalt);
    await savas(p, false);
    if (ayar) await p.evaluate((x) => localStorage.setItem('rpg-battle-titresim', x), ayar);
    await devam(p);
    await p.evaluate(() => { Math.random = () => 0.97; });
    await p.locator('.hud-btn.enemy-play').first().click();
    await p.waitForFunction(() => !document.querySelector('.hud-btn.enemy-play') || document.querySelector('.hud-banner.summary'));
    await p.waitForTimeout(1500);
    const t = await p.evaluate(() => window.__titre);
    bekle((t.length > 0 ? 1 : 0) === beklenen, `${ad}: titreşim ${JSON.stringify(t)}`);
    adim(`düşen kahraman, ${ad}: ${JSON.stringify(t)}`);
    await p.context().close();
  }
  if (hatalar.length) throw new Error(hatalar[0]);
  console.log('tamam: SAVAS-SONU');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.message ?? e).split("\n").slice(0, 14).join('\n')}`);
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally { await browser.close(); await server.close(); }
process.exit(sonuc);
