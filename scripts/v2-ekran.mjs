/**
 * Görev V2-HARITA-MEKANIK: oynanır v2 haritaların savaş ekranı (gerçek tarayıcı): kayıtlı savaş açılır, tehlike katmanı
 * (`--tehlike`) açılabilir; `--yer s,a`: ilk kahraman o altıgene konur, `--dokun s,a`: o altıgene dokunulur (hareket önizlemesi).
 * `node scripts/v2-ekran.mjs <kimlik>[:varyant] … [--boyut 1440x900,390x844] [--tehlike] [--yer s,a] [--dokun s,a] [--cikti test-results/v2]`
 * (sütun,satır 0 tabanlı). Sayfa hatası varsa çıkış kodu 1.
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const a = process.argv.slice(2);
const al = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
const OUT = al('--cikti', 'test-results/v2'), SIZES = al('--boyut', '1440x900,390x844').split(',').map((s) => s.split('x').map(Number));
const yer = al('--yer', ''), dokun = al('--dokun', '');
const tehlike = a.includes('--tehlike');
const maps = a.filter((x) => !x.startsWith('--'));
mkdirSync(OUT, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error', optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let hata = 0;
for (const m of maps) for (const [w, h] of SIZES) {
  const [mapId, variantId] = m.split(':');
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < h });
  page.setDefaultTimeout(60_000);
  page.on('pageerror', (e) => { hata++; console.log(`HATA ${m}: ${e}`); });
  await page.addInitScript(() => { try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); } catch { /* yok */ } });
  try {
    await page.goto(url);
    await page.evaluate(async ({ mapId, variantId, yer }) => {
      const data = await import('/src/data/index.ts');
      await Promise.all([data.loadMonsters(), data.loadClassData()]);
      const setup = await import('/src/app/setup.ts'), session = await import('/src/ui/session.ts'), save = await import('/src/app/battleSave.ts');
      const f = await import('/src/screens/fixtures.ts'), maps = await import('/src/map/maps.ts');
      const chars = f.demoCharacters();
      localStorage.setItem('rpg-battle-characters', JSON.stringify(chars));
      const plan = { party: chars.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: data.getMonster('wolf'), count: 2 }, { monster: data.getMonster('ogre'), count: 1 }], mapId, variantId: variantId ?? maps.getMap(mapId).variants[0].id };
      let n = 7;
      const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
      let s = setup.createMapBattle(setup.planParticipants(plan), plan, rnd);
      const ilk = Object.values(s.state.combatants).find((c) => c.side === 'party');
      if (yer) { const [col, row] = yer.split(',').map(Number); s = session.dispatch(s, { type: 'place', actorId: ilk.id, at: { col, row } }, rnd, session.GM_CONTEXT); if (s.error) console.warn('yer', s.error); }
      s = session.dispatch(s, { type: 'start_battle' }, rnd);
      for (let i = 0; i < 20; i++) { const id = s.state.order[s.state.turnIndex]; if (yer ? id === ilk.id : s.state.combatants[id].side === 'party') break; s = session.dispatch(s, { type: 'end_turn', actorId: id }, rnd); }
      save.saveBattle(s);
    }, { mapId, variantId, yer });
    await page.reload();
    await page.click('[data-testid="home-resume"]');
    await page.waitForSelector('[data-testid="battle-stage"]');
    await page.waitForTimeout(900);
    for (const b of await page.locator('button', { hasText: /^(Kapat|Close)$/ }).all()) await b.click().catch(() => {});
    const ad = `${OUT}/${m.replace(':', '-')}-${w}x${h}`;
    if (tehlike) {
      await page.locator('.hud-corner.tl .hud-btn').click();
      await page.locator('.hud-pop button, .hud-pop label', { hasText: /Tehlike/ }).first().click();
      await page.mouse.click(w / 2, 4).catch(() => {});
      await page.waitForTimeout(200);
      if (await page.locator('.hud-pop').count()) await page.locator('.hud-corner.tl .hud-btn').click();
    }
    if (dokun) { await page.locator(`[data-hex="${dokun}"]`).first().click({ force: true }); await page.waitForTimeout(400); }
    await page.screenshot({ path: `${ad}.png` });
    console.log(`tamam ${ad}.png`);
  } catch (e) { hata++; console.log(`HATA ${m} ${w}x${h}: ${String(e?.message ?? e).split('\n')[0]}`); await page.screenshot({ path: `${OUT}/hata.png` }).catch(() => {}); }
  await page.close();
}
await browser.close(); await server.close();
process.exit(hata ? 1 : 0);
