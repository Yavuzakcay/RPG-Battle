/**
 * KADRO-YEDEK uçtan uca (npm test dışında): Game Master ve oyuncu ayrı sekmelerde, ayrı depoyla. Odasız Yedeğe al / Kadroya al →
 * savaş sürerken kapalı → savaşta ölen karakter Ölü sekmesinde nedeniyle, "Geri getir" → odada yalnız Game Master değiştirir →
 * odadan atılınca yine oyuncuda.
 *
 * Çalıştırma: `node scripts/kadro-e2e.mjs [--ekran <klasör>]` (Vite geliştirme sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const i = process.argv.indexOf('--ekran');
const ekran = i > 0 ? process.argv[i + 1] : null;
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 900, height: 1100 }, deviceScaleFactor: ekran ? 2 : 1 });
const hatalar = [];
const sayfa = async (ad) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(30_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  await p.addInitScript((on) => {
    const g = Storage.prototype.getItem, s = Storage.prototype.setItem, r = Storage.prototype.removeItem;
    const k = (o, x) => (o === localStorage ? `${on}:${x}` : x);
    Storage.prototype.getItem = function (x) { return g.call(this, k(this, x)); };
    Storage.prototype.setItem = function (x, v) { s.call(this, k(this, x), v); };
    Storage.prototype.removeItem = function (x) { r.call(this, k(this, x)); };
    for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali']]) localStorage.setItem(`rpg-battle-${x}`, v);
  }, ad);
  await p.goto(url);
  return p;
};
const adim = (s) => console.log(`· ${s}`);
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };
let sonuc = 1, gm, oy;
/** Karakter deposundaki karakter (ada göre). */
const kayit = (p, ad) => p.evaluate((a) => JSON.parse(localStorage.getItem('rpg-battle-characters')).find((c) => c.sheet.name === a) ?? null, ad);
const kadroda = (p, ad, d) => p.waitForFunction(([a, x]) => {
  const c = JSON.parse(localStorage.getItem('rpg-battle-characters')).find((k) => k.sheet.name === a);
  return !!c && (c.status?.dead ? 'olu' : c.kadro ?? 'aktif') === x;
}, [ad, d]);
const liste = async (p, sekme) => { await p.goto(url); await p.click('.home-card.player'); await p.click(`[data-testid="kadro-sekme-${sekme}"]`); };
const resim = async (p, ad) => { if (ekran) { await p.bringToFront(); await p.screenshot({ path: join(ekran, `${ad}.png`) }); } };
/** Gerçek kurulumdan kayıtlı savaş; `bitti`: karakter bir isabetle ölür ve savaş biter. */
const savasYaz = (p, bitti) => p.evaluate(async (son) => {
  const [veri, i18n, setup, oturum, kayitli, haritalar, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/setup.ts', '/src/ui/session.ts', '/src/app/battleSave.ts', '/src/map/maps.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const c = JSON.parse(localStorage.getItem('rpg-battle-characters'))[0];
  const m = haritalar.getMap('col');
  const plan = { party: [{ id: c.id, sheet: c.sheet }], enemies: [{ monster: veri.getMonster('ogre'), count: 1 }], mapId: 'col', variantId: m.variants[0].id };
  let s = setup.createMapBattle(setup.planParticipants(plan), plan, Math.random);
  s = oturum.dispatch(s, { type: 'start_battle' }, Math.random);
  if (s.error) throw new Error(s.error);
  if (son) {
    const olay = [
      { type: 'extra_damage', actorId: 'foe1', targetId: 'pc1', label: 'Greataxe', rolls: [99], raw: 99, applied: 99, damageType: 'slashing', damageNote: 'normal', targetHpAfter: 0, effects: [{ kind: 'instant_death' }] },
      { type: 'battle_finished', winner: 'enemies' }];
    s = { ...s, events: [...s.events, ...olay], state: indir.applyEvents(s.state, olay) };
  }
  if (!kayitli.saveBattle(s)) throw new Error('kayıt yazılamadı');
  return s.state.combatants.foe1.name;
}, bitti);
try {
  gm = await sayfa('gm'); oy = await sayfa('oyuncu');
  await oy.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
  const [ad, ad2] = await oy.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters')).map((c) => c.sheet.name));

  await liste(oy, 'aktif');
  await oy.locator('.char-card', { hasText: ad2 }).locator('[data-testid="kadro-ver"]').click();
  await kadroda(oy, ad2, 'yedek');
  bekle(await oy.locator('.char-card').count() === 1, 'Yedek karakter Aktif sekmesinde kaldı');
  await oy.click('[data-testid="kadro-sekme-yedek"]');
  await oy.click('[data-testid="kadro-al"]');
  await kadroda(oy, ad2, 'aktif');
  adim('odasız: Yedeğe al ve Kadroya al');

  const dusman = await savasYaz(oy, false);
  await liste(oy, 'aktif');
  bekle(await oy.locator('[data-testid="kadro-ver"]').first().isDisabled(), 'savaş sürerken kadro açık');
  adim('savaş sürerken kapalı');
  await savasYaz(oy, true);
  await oy.goto(url);
  await oy.click('[data-testid="home-room-create"]');
  await oy.click('[data-testid="oda-resume-unbound"]');
  await oy.getByRole('button', { name: /Yeni savaş|kurulum/i }).last().click();
  await kadroda(oy, ad, 'olu');
  const olum = (await kayit(oy, ad)).status.olum;
  bekle(olum.kim === dusman && olum.neyle === 'Greataxe' && olum.harita === 'col', `ölüm kaydı eksik: ${JSON.stringify(olum)}`);
  await liste(oy, 'olu');
  await oy.locator('.kadro-olum', { hasText: `${dusman} (Greataxe)` }).waitFor();
  await oy.locator('.kadro-olum', { hasText: 'Çöl' }).waitFor();
  bekle(await oy.getByRole('button', { name: 'Düzenle', exact: true }).count() === 0, 'ölü kâğıt düzenlenebiliyor');
  await resim(oy, 'kadro-olu');
  await oy.click('[data-testid="kadro-getir"]');
  await kadroda(oy, ad, 'yedek');
  bekle((await kayit(oy, ad)).status.hp === 1, 'geri gelen 1 HP değil');
  await oy.click('[data-testid="kadro-sekme-yedek"]');
  await oy.click('[data-testid="kadro-al"]');
  await kadroda(oy, ad, 'aktif');
  adim('savaşta öldü, Ölü sekmesinde nedeni yazdı, geri getirildi');

  await gm.click('[data-testid="home-room-create"]');
  await gm.click('[data-testid="oda-create"]');
  await gm.click('[data-testid="oda-cevrimici-ac"]');
  await gm.waitForSelector('[data-testid="oda-kod"]');
  const kod = (await gm.locator('[data-testid="oda-kod"]').textContent()).trim();
  await oy.goto(url); await oy.click('.home-card.join'); await oy.fill('[data-testid="oda-kod-gir"]', kod); await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await oy.locator('[data-testid="oda-kopya-gonder"]').first().click();
  await oy.waitForSelector('.oda-ready');
  await gm.locator('[data-testid="party-chip"]', { hasText: ad }).waitFor();
  await gm.click('[data-testid="gm-kadro"] > summary');
  await gm.click('[data-testid="gm-kadro-ver"]');
  await kadroda(oy, ad, 'yedek');
  await gm.locator('[data-testid="party-chip"]').waitFor({ state: 'detached' });
  await resim(gm, 'kadro-gm');
  await liste(oy, 'yedek');
  bekle(await oy.locator('[data-testid="kadro-al"]').isDisabled(), 'odadaki oyuncu kadrosunu değiştirebiliyor');
  await resim(oy, 'kadro-odada');
  adim('odada: Game Master Yedeğe aldı, oyuncuda kilitli');
  await oy.goto(url); await oy.click('.home-card.join'); await oy.fill('[data-testid="oda-kod-gir"]', kod); await oy.click('[data-testid="oda-katil"]');
  await oy.waitForSelector('[data-testid="oda-lobi"]');
  await gm.click('[data-testid="gm-kadro-al"]');
  await kadroda(oy, ad, 'aktif');
  await gm.locator('[data-testid="party-chip"]', { hasText: ad }).waitFor();
  adim('Game Master kadroya aldı, karakter partiye döndü');
  await gm.click('[data-testid="oda-at"]');
  await oy.locator('.oda-error', { hasText: 'odadan attı' }).waitFor();
  await liste(oy, 'aktif');
  bekle(await oy.locator('.char-card', { hasText: ad }).locator('[data-testid="kadro-ver"]').isEnabled(), 'atılınca kadro açılmadı');
  adim('odadan atılınca kadro yine oyuncuda');
  bekle(!hatalar.length, hatalar[0]);
  console.log('tamam: KADRO-YEDEK');
  sonuc = 0;
} catch (e) {
  console.error(`HATA: ${String(e?.stack ?? e).split('\n').slice(0, 6).join('\n')}`);
  if (process.env.HATA_EKRAN) for (const [n, p] of [['gm', gm], ['oy', oy]]) await p?.screenshot({ path: join(process.env.HATA_EKRAN, `hata-${n}.png`), fullPage: true }).catch(() => {});
  for (const h of hatalar) console.error(`  sayfa hatası ${h}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(sonuc);
