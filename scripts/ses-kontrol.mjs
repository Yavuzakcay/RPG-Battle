/**
 * Ses akışı kontrolü (Görev S, gerçek tarayıcıda): ilk dokunuşta AudioContext çalışıyor mu, kanallar kurulu mu,
 * menüde menü müziği, Game Master kurulumunda da yalnızca menü müziği (harita/varyant değişse de ortam yok), savaş
 * ekranında ortam + savaş müziği, savaştan çıkınca menü müziği, kayıtlı savaşı yüklemek, sekme gizlenince askıya alma.
 * Kulakla dinleme yerine motorun durumunu (`window.__rpgSes.debug()`) okur. Çalıştırma: `node scripts/ses-kontrol.mjs`
 * (Chromium yolu gerekiyorsa PW_CHROMIUM). SES-ISINMA: önce tek ısınma sayfası (sayılmaz), ilk açılış sınırı 90 sn.
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';

// SES-ISINMA: bağımlılıklar baştan taranır (check:harita gibi); yoksa Vite tembel parçada yeni bağımlılık bulunca sayfayı yeniden yükler.
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}),
  args: ['--autoplay-policy=user-gesture-required'],
});
/** İlk açılışların sınırı (ms): soğuk Vite, yüklü makinede Playwright'ın 30 sn varsayılanını aşıyordu. Sonraki adımlar varsayılanla. */
const ILK_ACILIS_MS = 90_000;
// SES-ISINMA: tek ısınma sayfası (ayrı bağlam, kontrole karışmaz): Vite modülleri dönüştürür. Isınmanın kendisi sayılmaz.
{
  const t0 = Date.now();
  const warm = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await warm.goto(url, { timeout: ILK_ACILIS_MS });
    await warm.evaluate(async () => {
      await Promise.all(['/src/screens/GmScreen.tsx', '/src/screens/OdaLobi.tsx', '/src/MapBattle.tsx', '/src/screens/fixtures.ts', '/src/app/setup.ts', '/src/app/battleSave.ts', '/src/ui/session.ts', '/src/data/index.ts']
        .map((m) => import(/* @vite-ignore */ m)));
    });
    console.log(`ısınma  ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
  } catch (e) {
    console.log(`ısınma  tamamlanmadı (${String(e?.message ?? e).split('\n')[0]}); kontrol yine sürer`);
  } finally {
    await warm.close().catch(() => {});
  }
}
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript(() => { try { localStorage.setItem('rpg-battle-theme', 'light'); } catch { /* yok */ } });
// Otomatik oynatma kısıtı (Chrome'un "user gesture required" davranışı): headless kabuk bayrağı yok saydığı için taklit
// edilir; dokunuşa dek bağlam askıda, resume() beklemede kalır.
await page.addInitScript(() => {
  const AC = window.AudioContext;
  if (!AC) return;
  let gesture = false;
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { gesture = true; }, { capture: true });
  const resume = AC.prototype.resume;
  AC.prototype.resume = function () { return gesture ? resume.call(this) : new Promise(() => {}); };
  window.AudioContext = class extends AC { constructor(...a) { super(...a); if (!gesture) void this.suspend(); } };
});
await page.goto(url, { timeout: ILK_ACILIS_MS });
await page.evaluate(async () => {
  const f = await import('/src/screens/fixtures.ts');
  localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
});
await page.reload({ timeout: ILK_ACILIS_MS });
const debug = () => page.evaluate(() => window.__rpgSes.debug());
const wait = (ms) => page.waitForTimeout(ms);
const checks = [];
const check = (name, ok, info) => { checks.push({ name, ok, info }); console.log(`${ok ? 'tamam' : 'HATA '}  ${name}  ${JSON.stringify(info)}`); };

await wait(1200);
let d = await debug();
// Görev U: motor sayfa açılınca yüklenir ve menü müziğini önyükler; otomatik oynatma kısıtı varsa çalmaz, bekler.
check('dokunmadan önce çalmıyor (otomatik oynatma engeli), menü müziği önyüklendi', !d.unlocked && d.playing.length === 0 && d.state !== 'running' && d.prefetched.includes('menu-light'), d);
await page.mouse.click(5, 5);
await wait(2500);
d = await debug();
check('ilk dokunuşta bağlam çalışıyor, kanallar kurulu', d.state === 'running' && d.buses.join() === 'master,ambient,music,effects', d);
check('menüde menü müziği (açık tema)', d.playing.join() === 'menu:menu-light', d);

// Tema değişince menü müziği çapraz geçişle değişir.
// Görev M1: tema düğmesi ana menünün araç çubuğunda (çip; erişilebilir adı "Tema: …").
await page.click('.home2-tools button.home-chip[aria-label^="Tema"]');
await wait(2500);
d = await debug();
check('tema koyu: menü müziği menu-dark', d.playing.join() === 'menu:menu-dark', d);

/** Kuyruk 25: iki adımlı seçici (bölge çipleri → harita kartı). */
async function pickMap(page, id) {
  // Game Master ekranı tembel parça: çipler gelmeden sayılırsa liste boş kalır.
  await page.waitForSelector('[data-region]');
  for (const chip of await page.locator('[data-region]').all()) {
    if (await page.locator(`[data-map="${id}"]`).count()) break;
    await chip.click();
  }
  await page.click(`[data-map="${id}"]`);
}
// Görev D3: OD1'den beri Game Master kartı "Oda kur"u açar. ANA-MENU-SADELESTIR: Hızlı savaş kartı kalktı; harita seçiciye
// Oda kur → yeni oda yoluyla (KH1 `check:harita` gibi).
await page.click('[data-testid="home-room-create"]');
await page.click('[data-testid="oda-create"]');
// Partiye ilk dört karakter (eski Hızlı savaş varsayılanı; check:harita `kara-ekran.mjs` ile aynı). Parti boşken "Savaşı kur" kapalı kalır.
await page.waitForSelector('[data-testid="map-region"]');
const partyChips = page.locator('[data-testid="party-chip"] input');
const nParty = Math.min(4, await partyChips.count());
for (let i = 0; i < nParty; i++) await partyChips.nth(i).check();
await wait(1500);
d = await debug();
check('Game Master kurulumunda yalnızca menü müziği', d.playing.join() === 'menu:menu-dark', d);
await pickMap(page, 'orman');
await page.check('[aria-label="Varyant"] input[value="gece"]');
await wait(1500);
await pickMap(page, 'volkan');
await page.check('[aria-label="Varyant"] input[value="uyuyan-ejderha"]');
await wait(2500);
d = await debug();
check('kurulumda harita ve varyant değişince de ortam sesi yok', d.playing.join() === 'menu:menu-dark', d);

// Görev ODA-1: oda düzenleyicisinde "Çevrimiçi aç" da `cta`; savaşı kuran düğme test kimliğiyle seçilir.
await page.click('[data-testid="map-start"]');
await page.waitForSelector('.hud-cta');
await wait(3000);
d = await debug();
check('savaş ekranına girince menü kapanır; ortam + gece müziği (uyuyan ejderha kuralı)', d.playing.sort().join() === 'a:ortam-volkan-a,a:ortam-volkan-b,m:muzik-savas-gece', d);
await page.click('.hud-cta');
await wait(2000);
// İnisiyatif zarları: atış ve durma (3D'de sekme) sesleri çaldı.
const groups = new Set(d.effects.map((e) => e.replace(/-\d+$/, '')));
check('zar sesleri çaldı (atış, durma)', (groups.has('zar-tekli') || groups.has('zar-coklu')) && groups.has('zar-dur'), d.effects);

await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await wait(500);
d = await debug();
check('sekme gizlenince askıya alınır', d.state === 'suspended', d);
await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await wait(500);
d = await debug();
check('geri gelince devam eder', d.state === 'running', d);

// Kayıtlı savaş: savaşı kaydet, ana ekrana dön (menü müziği, ortam kapalı), kayıttan devam et (ortam + müzik).
await page.evaluate(async () => {
  const data = await import('/src/data/index.ts');
  await data.loadMonsters();
  const setup = await import('/src/app/setup.ts');
  const session = await import('/src/ui/session.ts');
  const save = await import('/src/app/battleSave.ts');
  const f = await import('/src/screens/fixtures.ts');
  const plan = { party: f.demoCharacters().map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: data.getMonster('wolf'), count: 2 }],
    mapId: 'volkan', variantId: 'normal', mirrored: false };
  const s = session.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, Math.random), { type: 'start_battle' }, Math.random);
  save.saveBattle(s);
});
// Yeniden yüklemede tema yine açık (başlangıç betiği).
await page.reload();
await page.waitForSelector('button.role');
await page.mouse.click(5, 5);
await wait(2500);
d = await debug();
check('ana ekranda menü müziği, ortam yok', d.playing.join() === 'menu:menu-light', d);
await page.click('text=Kayıtlı savaşa devam et');
await page.waitForSelector('.mb-stage');
await wait(3000);
d = await debug();
check('kayıtlı savaşı yüklemek: ortam + gündüz müziği (Volkan, ejderha yok), menü kapalı', d.playing.sort().join() === 'a:ortam-volkan-a,a:ortam-volkan-b,m:muzik-savas-gunduz', d);
// Savaştan çıkış (menüdeki "Kuruluma dön"): ortam ve müzik kapanır, menü müziği döner.
await page.click('button.hud-btn[aria-label]:has-text("≡")');
await page.click('.hud-pop button:has-text("Kuruluma dön")');
await wait(3000);
d = await debug();
check('savaştan çıkınca menü müziği döner, ortam kapalı', d.playing.join() === 'menu:menu-light', d);

check('sayfa hatası yok', errors.length === 0, errors);
await browser.close();

// Görev U: tarayıcı otomatik oynatmaya izin veriyorsa menü müziği dokunuşsuz başlar.
const free = await chromium.launch({
  ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}),
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const p2 = await free.newPage({ viewport: { width: 1280, height: 800 } });
await p2.addInitScript(() => { try { localStorage.setItem('rpg-battle-theme', 'light'); } catch { /* yok */ } });
await p2.goto(url, { timeout: ILK_ACILIS_MS });
await p2.waitForTimeout(3000);
d = await p2.evaluate(() => window.__rpgSes.debug());
check('otomatik oynatma serbestse menü müziği dokunuşsuz başlar', d.unlocked && d.state === 'running' && d.playing.join() === 'menu:menu-light', d);
await free.close();
await server.close();
const bad = checks.filter((c) => !c.ok).length;
console.log(`\n${checks.length} kontrol, ${bad} hata.`);
process.exit(bad ? 1 : 0);
