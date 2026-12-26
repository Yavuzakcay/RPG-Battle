/**
 * Kara ekran kontrolü (Kuyruk 19: hafif): her harita × mod (varyant) için tek kez, yalnızca telefon yatay görünümünde,
 * efektler kapalı savaş ekranını gerçek tarayıcıda (Chromium) açar; önce tek ısınma sayfası, sayfa başına 60 sn,
 * başarısız denetim bir kez yeniden denenir. Sahnenin ekran görüntüsünden
 * ortalama parlaklığı ve "boş" (neredeyse siyah) piksel oranını ölçer, aynı ölçümü harita
 * görselinin kendisi için de yapar ve karşılaştırır. Görsel yüklenemezse (arayüzdeki uyarı),
 * sayfa hatası olursa ya da sahne görselden belirgin biçimde karanlıksa başarısız olur.
 *
 * Çalıştırma: `npm run check:harita` (önce bir kez `npx playwright install chromium`).
 * Tarayıcı yolu `PW_CHROMIUM` ile verilebilir. Harita kimlikleri
 * verilirse yalnızca onlar (`npm run check:harita -- col magara`).
 * Menü videosu (H.264) savaş ekranında yok; başsız Chromium'da oynatılamaması kontrolü etkilemez.
 *
 * KARA-EKRAN-V2: eski v1 kayıtları (`harita/<bolge>/<ad>.json`) ve derlenmiş v2 kayıtları (`harita/<bolge>/izgara/<kimlik>.harita.json`;
 * dondurulmuş eski hâller `*.s<N>.harita.json` ve `data/v2-harita.json` `kapali` hariç); v1'i olmayan v2 haritalar
 * (Ejder Mezarı, Kadim Açıklık, Büyük Mağara) yalnız buradan gelir. Satır adı v2'de `<kimlik>-<varyant>-v2-<boyut>`, ölçüt aynı;
 * görsel karşılaştırması v2 varyantın kendi görseliyle. Yeni savaş v2'si olan haritayı v2 hâliyle açar; v1 satırları eskisi gibi
 * (aynı yol, v1 varyantı ve v1 görseliyle) kalır. Varsayılan yalnız v2; eskiler `-- --v1` (yalnız v1) ya da
 * `-- --hepsi` (ikisi de) yazılınca denenir (kimliklerle birlikte de).
 * APK-SERUVEN-GIZLE: `-- --apk` sunucuyu APK kipinde açar (`.env.apk`, `VITE_APK=1`; Serüven ve Dünya haritası kapalı).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { readFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

const OUT = 'test-results/kara-ekran';
const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith('--'));
// Eski (v1) haritalar yok sayılır (kullanıcı kararı 2026-12-26): yalnız `--v1` ya da `--hepsi` yazılınca denenir.
const hepsi = args.includes('--hepsi');
const want = { v1: hepsi || args.includes('--v1'), v2: hepsi || args.includes('--v2') || !args.includes('--v1') };
const regions = readdirSync('harita').filter((d) => d !== 'belgeler' && d !== '_ortak');
// Kuyruk 19C: harita/<bolge>/<ad>.json (belgeler ve _ortak hariç).
const mapFiles = regions.flatMap((d) => readdirSync(`harita/${d}`).filter((f) => f.endsWith('.json')).map((f) => `harita/${d}/${f}`));
// KARA-EKRAN-V2: derlenmiş v2 kayıtları (yükleyicinin `V2_FILES` seçimiyle aynı: dondurulmuş ve kapatılmış olanlar yok).
const v2Kapali = new Set(JSON.parse(readFileSync('data/v2-harita.json', 'utf8')).kapali ?? []);
const v2Files = regions.filter((d) => existsSync(`harita/${d}/izgara`))
  .flatMap((d) => readdirSync(`harita/${d}/izgara`).filter((f) => f.endsWith('.harita.json') && !/\.s\d+\.harita\.json$/.test(f)).map((f) => `harita/${d}/izgara/${f}`));
const load = (files, v2) => files.map((f) => ({ map: JSON.parse(readFileSync(f, 'utf8')), v2 }))
  .filter(({ map }) => !map.donmus && !(v2 && v2Kapali.has(map.id)))
  .filter(({ map }) => only.length === 0 || only.includes(map.id))
  .sort((a, b) => a.map.id.localeCompare(b.map.id));
const maps = [...(want.v1 ? load(mapFiles, false) : []), ...(want.v2 ? load(v2Files, true) : [])];
const sizes = [['telefon', 844, 390]];

/** Sahne görüntüsü görselin parlaklığının en az bu oranında olmalı. */
const MIN_RATIO = 0.55;
/** Boş piksel oranı görseldekinden en çok bu kadar fazla olabilir. */
const MAX_EXTRA_EMPTY = 0.2;
/** Mutlak alt sınırlar: en karanlık görsel (mağara) ~32; altı görsel boş ya da çözülemedi demek. */
const MIN_ART = 15;
const MIN_STAGE = 25;

// Kuyruk 19: bağımlılıklar baştan bütün kaynaklardan taranır. Yoksa Vite tembel parçalarda (three.js, Game Master,
// savaş ekranı) yeni bağımlılık bulunca sayfayı yeniden yükler ve ilk denetimler rastgele zaman aşımına düşer.
const server = await createServer({
  ...(args.includes('--apk') ? { mode: 'apk' } : {}),
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
mkdirSync(OUT, { recursive: true });

const measure = (page, b64) => page.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 320; c.height = Math.round((320 * img.height) / img.width);
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let sum = 0; let empty = 0;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    sum += l; if (l < 10) empty++;
  }
  return { mean: sum / (d.length / 4), empty: empty / (d.length / 4) };
}, b64);

/** Kuyruk 25: seçicide haritayı seç (bölge çiplerini sırayla dener). Gizli haritalar kayıtlı savaş yolundan açılır. */
export async function pickMap(page, id) {
  // Game Master ekranı tembel parça: çipler gelmeden sayılırsa liste boş kalır.
  await page.waitForSelector('[data-testid="map-region"]');
  for (const chip of await page.locator('[data-testid="map-region"]').all()) {
    if (await page.locator(`[data-map="${id}"]`).count()) break;
    await chip.click();
  }
  await page.click(`[data-map="${id}"]`);
}

/**
 * KH1: OD1'den beri ana menüde Game Master girişi yok. ANA-MENU-SADELESTIR: "Hızlı savaş" kartı da kalktı; girişsiz tek cihaz yolu
 * Oda kur: yeni oda (her sayfa yeni bağlam, depo boş) → kurulum, partiye ilk dört hazır karakter işaretlenir (eski Hızlı savaşın varsayılanı).
 */
async function openQuick(page) {
  await page.click('[data-testid="home-room-create"]');
  await page.click('[data-testid="oda-create"]');
  await page.waitForSelector('[data-testid="map-region"]');
  const chips = page.locator('[data-testid="party-chip"] input');
  const n = Math.min(4, await chips.count());
  for (let i = 0; i < n; i++) await chips.nth(i).check();
}

/** Kuyruk 19 (-2): her denetimde sayfa en çok bu kadar beklenir (ilk yükleme Windows'ta yavaş olabiliyor). */
const TIMEOUT_MS = 60_000;
const [size, width, height] = sizes[0];

/** Örnek karakterler arayüzde yok (Görev G): test fikstürü Vite üzerinden belleğe yazılır. */
async function seedCharacters(page) {
  await page.evaluate(async () => {
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters()));
  });
}

async function newPage() {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(TIMEOUT_MS);
  page.setDefaultNavigationTimeout(TIMEOUT_MS);
  // Efekt ve zar animasyonu kapalı (efekt yalnızca görsel; Kuyruk 19: efekt varyantı denenmez), açılış ekranı atlanır.
  await page.addInitScript(() => {
    try { localStorage.setItem('rpg-battle-effects', 'off'); localStorage.setItem('rpg-battle-dice-anim', 'off'); localStorage.setItem('rpg-battle-acilis', 'off'); } catch { /* yok */ }
  });
  return page;
}

// Isınma: Vite ilk istekte modülleri dönüştürür; tek sayfa Game Master ekranına ve savaş ekranına kadar açılıp kapatılır
// (sonraki sayfalar önbellekten gelir). Isınmanın kendisi sayılmaz.
{
  const t0 = Date.now();
  const page = await newPage();
  try {
    await page.goto(url);
    await seedCharacters(page);
    await page.evaluate(async () => {
      await Promise.all(['/src/screens/GmScreen.tsx', '/src/MapBattle.tsx', '/src/app/setup.ts', '/src/app/battleSave.ts', '/src/data/index.ts']
        .map((m) => import(/* @vite-ignore */ m)));
    });
    await page.reload();
    await openQuick(page);
    console.log(`ısınma  ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
  } catch (e) {
    console.log(`ısınma  tamamlanmadı (${String(e?.message ?? e).split('\n')[0]}); denetim yine sürer`);
  } finally {
    await page.close().catch(() => {});
  }
}

let failures = 0;
let tried = 0;
/** KARA-EKRAN-V2: denenen satırlar kaynağa göre (varyant sayısı). */
const triedBy = { v1: 0, v2: 0 };
const rows = [];
const failed = [];
for (const { map, v2 } of maps) {
  // Kuyruk 19: her harita × mod (varyant: gündüz, gece, fırtına, sis…) tek kez, yalnızca telefon görünümü; PC, efekt ve
  // ayna varyantı denenmez.
  for (const v of map.variants) {
    const name = `${map.id}-${v.id}${v2 ? '-v2' : ''}-${size}`;
    // Bir denetim başarısızsa bir kez daha denenir; yine olmazsa HATA yazılır ve sıradakine geçilir.
    for (let attempt = 1; attempt <= 2; attempt++) {
      let page;
      try {
        page = await newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(String(e)));
        await page.goto(url);
        await seedCharacters(page);
        if (!map.gizli) {
          await page.reload();
          await openQuick(page);
          // Kuyruk 25: iki adımlı seçici: haritanın kartını gösteren bölge çipi, sonra kart.
          await pickMap(page, map.id);
          await page.check(`[aria-label="Varyant"] input[value="${v.id}"]`);
          await page.click('[data-testid="map-start"]');
          await page.click('[data-testid="battle-start"]');
        } else {
          // Gizli haritalar seçicide yok: savaş kaydı üretilir ve "Kayıtlı savaşa devam et" ile açılır.
          await page.evaluate(async ({ mapId, variantId }) => {
            const data = await import('/src/data/index.ts');
            await data.loadMonsters();
            const setup = await import('/src/app/setup.ts');
            const session = await import('/src/ui/session.ts');
            const save = await import('/src/app/battleSave.ts');
            const f = await import('/src/screens/fixtures.ts');
            const plan = { party: f.demoCharacters().map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: data.getMonster('wolf'), count: 2 }], mapId, variantId };
            const s = session.dispatch(setup.createMapBattle(setup.planParticipants(plan), plan, Math.random), { type: 'start_battle' }, Math.random);
            if (s.error) throw new Error(s.error);
            save.saveBattle(s);
          }, { mapId: map.id, variantId: v.id });
          await page.reload();
          await page.click('[data-testid="home-resume"]');
        }
        await page.waitForSelector('[data-testid="battle-stage"]');
        await page.mouse.move(1, 1);
        await page.waitForTimeout(400);
        const shot = await page.locator('[data-testid="battle-stage"]').screenshot();
        const stage = await measure(page, `data:image/png;base64,${shot.toString('base64')}`);
        const art = await measure(page, `${url}${v.image}`).catch(() => ({ mean: 0, empty: 1 }));
        const artError = await page.locator('.art-error').count();
        const bad = [];
        if (artError) bad.push('görsel yüklenemedi');
        if (art.mean < MIN_ART) bad.push(`görsel boş ya da çözülemedi (parlaklık ${art.mean.toFixed(0)})`);
        if (stage.mean < MIN_STAGE) bad.push(`sahne kara (parlaklık ${stage.mean.toFixed(0)})`);
        if (errors.length) bad.push(`sayfa hatası: ${errors[0]}`);
        if (stage.mean < art.mean * MIN_RATIO) bad.push(`karanlık: parlaklık ${stage.mean.toFixed(0)} < ${(art.mean * MIN_RATIO).toFixed(0)}`);
        if (stage.empty > art.empty + MAX_EXTRA_EMPTY) bad.push(`boş piksel %${(stage.empty * 100).toFixed(0)} (görsel %${(art.empty * 100).toFixed(0)})`);
        if (bad.length && attempt === 1) { console.log(`yeniden  ${name.padEnd(42)} ${bad.join('; ')}`); continue; }
        tried++; triedBy[v2 ? 'v2' : 'v1']++;
        if (bad.length) { failures++; failed.push([name, bad[0]]); await page.screenshot({ path: `${OUT}/${name}.png` }); }
        rows.push(`${bad.length ? 'HATA' : 'tamam'}  ${name.padEnd(42)} parlaklık ${stage.mean.toFixed(0).padStart(3)} / görsel ${art.mean.toFixed(0).padStart(3)}  boş %${(stage.empty * 100).toFixed(0).padStart(2)}${bad.length ? `  ${bad.join('; ')}` : ''}`);
        console.log(rows[rows.length - 1]);
        break;
      } catch (e) {
        const msg = String(e?.message ?? e).split('\n')[0];
        if (page) await page.screenshot({ path: `${OUT}/${name}.png` }).catch(() => {});
        if (attempt === 1) { console.log(`yeniden  ${name.padEnd(42)} ${msg}`); continue; }
        failures++; tried++; triedBy[v2 ? 'v2' : 'v1']++; failed.push([name, msg]);
        rows.push(`HATA   ${name.padEnd(42)} ${msg}`);
        console.log(rows[rows.length - 1]);
      } finally {
        await page?.close().catch(() => {});
      }
    }
  }
}
await browser.close();
await server.close();
console.log(`\nDenenen ${tried} (v1 ${triedBy.v1}, v2 ${triedBy.v2} varyant; v2 harita ${new Set(maps.filter((m) => m.v2).map((m) => m.map.id)).size}), geçen ${tried - failures}, düşen ${failures}.${failures ? ` Ekran görüntüleri: ${OUT}/` : ''}`);
for (const [n, m] of failed) console.log(`  düştü  ${n}  ilk hata: ${m}`);
process.exit(failures ? 1 : 0);
