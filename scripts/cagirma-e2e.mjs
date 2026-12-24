/**
 * Görev MALEK-CAGIRMA: çağırma arayüzünün gerçek tarayıcı denetimi (kayıtlı savaş açılır): boss kartında geri sayım, bir tur kala
 * belirme yerleri ve tur başı uyarısı, Kul jetonları, yarı saydam Yankı, süzülen Malek.
 * `node scripts/cagirma-e2e.mjs [--ekran <klasör>] [--boyut 1280x800]`. PW_CHROMIUM: tarayıcı yolu. Sorun varsa çıkış kodu 1.
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const a = process.argv.slice(2);
const al = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const OUT = al('--ekran', ''), [w, h] = al('--boyut', '1280x800').split('x').map(Number);
if (OUT) mkdirSync(OUT, { recursive: true });
const server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'error', optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let hata = 0;
const bak = (ok, ad) => { console.log(`${ok ? 'tamam' : 'HATA '} ${ad}`); if (!ok) hata++; };

/** `hal`: Malek; `tur`: o turun başına dek herkes turunu bitirir; `faz2`: boss yarı canda. */
async function ac(hal, tur, { faz2 = false, lang = 'tr' } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: OUT ? 2 : 1, hasTouch: w < h });
  page.setDefaultTimeout(60_000);
  page.on('pageerror', (e) => bak(false, `${hal}: ${e}`));
  await page.addInitScript((lang) => { try { for (const [k, v] of Object.entries({ 'rpg-battle-effects': 'off', 'rpg-battle-dice-anim': 'off', 'rpg-battle-acilis': 'off', 'rpg-battle-lang': lang })) localStorage.setItem(k, v); } catch { /* */ } }, lang);
  await page.goto(url);
  const bilgi = await page.evaluate(async ({ hal, tur, faz2 }) => {
    const data = await import('/src/data/index.ts');
    await Promise.all([data.loadMonsters(), data.loadClassData()]);
    const setup = await import('/src/app/setup.ts'), session = await import('/src/ui/session.ts'), save = await import('/src/app/battleSave.ts');
    const f = await import('/src/screens/fixtures.ts'), foe = await import('/src/app/sheetFoe.ts');
    const chars = f.demoCharacters();
    localStorage.setItem('rpg-battle-characters', JSON.stringify(chars));
    let sheet = foe.kagitSheet(`kagit:malek-${hal}`);
    // Uzun sahnede efsanevi eylem yok (parti düşmesin); geri sayım o zaman kendi satırında.
    sheet = { ...sheet, bossProfili: { ...sheet.bossProfili, ...(tur > 2 ? { efsanevi: undefined } : {}) } };
    const plan = { party: chars.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [], sheetEnemies: [{ id: 'malek', sheet }], mapId: 'kale-avlu', variantId: 'gunduz' };
    let n = 7;
    const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    let s = setup.createMapBattle(setup.planParticipants(plan), plan, rnd);
    s = session.dispatch(s, { type: 'start_battle' }, rnd);
    const B = Object.values(s.state.combatants).find((c) => c.bossProfil).id;
    if (faz2) s = session.dispatch(s, { type: 'adjust_hp', targetId: B, hp: Math.floor(s.state.combatants[B].maxHp / 2) }, rnd, session.GM_CONTEXT);
    for (let i = 0; i < 300 && s.state.round < tur; i++) s = session.dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex] }, rnd);
    save.saveBattle(s);
    return { round: s.state.round, hata: s.error, kul: Object.values(s.state.combatants).filter((c) => c.summon?.by === B).length };
  }, { hal, tur, faz2 });
  await page.reload();
  await page.click('[data-testid="home-resume"]');
  await page.waitForSelector('[data-testid="battle-stage"]');
  await page.waitForTimeout(700);
  return { page, bilgi };
}
const ekran = async (page, ad) => { if (OUT) await page.screenshot({ path: `${OUT}/${ad}.png` }); };

{
  const { page, bilgi } = await ac('ak', 4);
  bak(bilgi.round === 4 && bilgi.kul === 4, `Ak Malek 4. tur: ${JSON.stringify(bilgi)}`);
  const sayac = await page.locator('[data-testid="cagri-sayac"]').first().innerText();
  bak(/Kullar: 1 tur sonra/.test(sayac), `geri sayım: ${sayac}`);
  bak((await page.locator('[data-testid="cagri-yer"]').count()) === 4, 'dört belirme yeri işaretli');
  bak(/Kullar 1 tur sonra geliyor/.test(await page.locator('.toasts').innerText().catch(() => '')), 'tur başı uyarısı');
  bak((await page.locator('image[href*="cekirdek-kulu-ak"]').count()) >= 4, 'dört Kul jetonu');
  await ekran(page, 'cagirma-ak-tur4');
  await page.close();
}
{
  const { page } = await ac('kizil', 2, { lang: 'en' });
  bak(/Thralls: in 3 rounds/.test(await page.locator('[data-testid="cagri-sayac"]').first().innerText()), 'İngilizce geri sayım');
  bak((await page.locator('[data-testid="cagri-yer"]').count()) === 0, 'üç tur kala işaret yok');
  await page.close();
}
{
  const { page, bilgi } = await ac('kara', 1, { faz2: true });
  bak(bilgi.kul === 2, `Kara Malek Faz 2: ${JSON.stringify(bilgi)}`);
  bak((await page.locator('[data-testid="cagri-sayac"]').count()) === 0, 'Kara\'da geri sayım yok');
  bak(await page.evaluate(() => [...document.querySelectorAll('.token.enemies .token-filter')].filter((g) => g.style.opacity === '0.5').length) === 2, 'iki yarı saydam Yankı jetonu');
  await page.mouse.click(w * 0.9, h * 0.76); await page.waitForTimeout(500);
  await ekran(page, 'cagirma-kara-faz2');
  await page.close();
}
await browser.close(); await server.close();
process.exit(hata ? 1 : 0);
