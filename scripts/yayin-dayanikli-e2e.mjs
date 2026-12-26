/**
 * Görev SAGLAMLIK uçtan uca (npm test dışında), derlenmiş oyunla: yayın sırasında inmeyen parçalar. Sunucu Cloudflare Pages gibi
 * davranır (bilinmeyen dosyaya 200 + index.html) ve iki yayın verir: "yeni"de bütün parça adları değişir, eskiler HTML döner.
 *
 *  1 gecici    : parça iki kez HTML gelir, kendiliğinden yeniden denenir, kayıtlı savaş açılır
 *  2 kalici    : parça hiç gelmez: "Bu bölüm açılamadı", sunucu düzelince "Yeniden dene" açar; sayfa kendiliğinden yenilenmez
 *  3 yeniEkran : yeni yayın varken Dungeondex: sayfa yenilenir, Dungeondex açılır
 *    yaris     : yenilemeyi arkada inen bir parça başlatmış, yeni sayfa gelmeden Dungeondex'e dokunulmuş: yine Dungeondex açılır
 *  4 yeniSavas : yeni yayın varken başlatılan Akın savaşı: kaydedilir, sayfa yenilenir, aynı savaş açılır
 *  5 bitis     : savaş eski yayında açılmışken yeni yayın çıkar, savaş biter: video ve sonuç ekranı önceden inmiş parçalarla;
 *                çıkışta kurulum ekranı gelir (orada eksik parça varsa sayfa yenilenip aynı ekrana döner)
 *  6 dongu     : sunucu hep başka sürüm gösterir, parça hiç gelmez: en çok bir kendiliğinden yenileme, sonra kutu
 *  7 ana       : ana betik iki kez HTML gelir: sayfa kendini yeniler; hiç gelmezse "Yeniden dene" çıkar
 *  8 cokme     : savaş ekranı çöker: sayfa boşalmaz; hata günlüğe yazılır, "Kaldığın yerden devam et" aynı savaşı açar
 *  9 satir     : ana ekranda "Yeni sürüm hazır, yenile"; dokununca yeni yayın açılır
 * 10 geri      : yenilemeden sonra geri tuşu: açık ekran kapanır, ana ekranda tek basış siteden çıkarır (Görev DOKUNMA nöbetçileri)
 * 11 taslak    : sihirbaz açıkken sayfa yenilenir: taslak ve adım geri gelir, çıkarken "Kaydetmeden çıkılsın mı?" sorulur
 *
 * Çalıştırma: önce `npm run build`, sonra
 *   node scripts/yayin-dayanikli-e2e.mjs [--dist <klasör>] [--tarayici chromium|firefox|webkit] [--yalniz gecici,ana] [--ekran <klasör>]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { tarayiciAc } from './lib/tarayici.mjs';

const arg = (k, y = null) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : y; };
const DIST = path.resolve(arg('dist', 'dist')), TUR = arg('tarayici', 'chromium'), EKRAN = arg('ekran'), YALNIZ = arg('yalniz')?.split(',');
const { kayit } = JSON.parse(zlib.gunzipSync(fs.readFileSync('tests/fixtures/kayit/v45.json.gz')).toString());
const KAYIT = typeof kayit === 'string' ? kayit : JSON.stringify(kayit);
const TIPLER = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const PARCA = /(-[\w-]{8})\.(js|css)/g;
const bekle = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** `d.yeni`: ikinci yayın; `d.html(ad, kaçıncı istek)`: parçaya HTML dön; `d.sayfaEski`: sayfa hep eski, denetim isteği yeni. */
async function sunucu() {
  const d = { yeni: false, html: () => false, cokert: () => false, sayfaEski: false, gecikme: 0, sayfa: 0, istek: {} };
  const metin = (f, yeni) => { const s = fs.readFileSync(f, 'utf8'); return yeni ? s.replace(PARCA, '$1zz.$2') : s; };
  const s = http.createServer(async (q, r) => {
    const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const ver = (tip, govde) => { r.setHeader('content-type', tip); r.setHeader('cache-control', 'public, max-age=0, must-revalidate'); r.end(q.method === 'HEAD' ? undefined : govde); };
    const sayfaMi = yol === '/' && q.headers['sec-fetch-dest'] !== 'empty' && !/\*\/\*/.test(q.headers.accept?.split(',')[0] ?? '');
    if (sayfaMi) { d.sayfa++; await bekle(d.gecikme); }
    const kok = () => ver(TIPLER['.html'], metin(`${DIST}/index.html`, d.sayfaEski ? !sayfaMi : d.yeni));
    if (yol === '/') { kok(); return; }
    const ad = path.basename(yol), parca = yol.startsWith('/assets/') && /\.(js|css)$/.test(ad);
    if (parca) {
      const yeni = /zz\.(js|css)$/.test(ad), f = `${DIST}/assets/${ad.replace(/zz\.(js|css)$/, '.$1')}`;
      const n = d.istek[ad] = (d.istek[ad] ?? 0) + 1;
      if ((d.sayfaEski ? false : yeni !== d.yeni) || d.html(ad, n) || !fs.existsSync(f)) { kok(); return; }
      const govde = metin(f, yeni);
      // Dışa aktardığı her şeyi çizilirken çöken bir bileşene çevirir.
      const cokuk = () => `function B(){throw new Error("deneme çökmesi")}export{${/export\{([^}]*)\};?\s*$/.exec(govde)[1].split(',').map((x) => `B as ${x.split(' as ').pop().trim()}`).join(',')}};`;
      ver(TIPLER[path.extname(f)], d.cokert(ad) ? cokuk() : govde);
      return;
    }
    const f = path.join(DIST, yol);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { kok(); return; }
    ver(TIPLER[path.extname(f)] ?? 'application/octet-stream', fs.readFileSync(f));
  });
  await new Promise((ok) => { s.listen(0, '127.0.0.1', ok); });
  return { d, url: `http://127.0.0.1:${s.address().port}/`, kapat: () => { s.closeAllConnections(); s.close(); } };
}

const AYAR = { fn: (kayit) => { try { if (localStorage.getItem('rpg-battle-e2e')) return; for (const [k, v] of [['e2e', '1'], ['acilis', 'off'], ['dice-anim', 'off'], ['oda-sunucu', 'kapali'], ['ilk-savas', 'kapatildi'], ['save', kayit]]) localStorage.setItem(`rpg-battle-${k}`, v); } catch { /* boş sayfa */ } }, deger: KAYIT };
const HATA = (m) => { throw new Error(m); };

async function sahne(t, ad, fn) {
  const sv = await sunucu();
  const s = await t.yeni({ w: 412, h: 860, olcek: EKRAN ? 2 : 1, kur: AYAR });
  /** Sayfa yenilenirken düşen çağrı yeniden sorulur. */
  const sor = async (f, x) => { try { return await s.kos(f, x); } catch { return undefined; } };
  const gor = async (secici, ms = 25_000, metin = '') => {
    for (const son = Date.now() + ms; Date.now() < son; await bekle(150)) if (await sor(([q, m]) => [...document.querySelectorAll(q)].some((e) => (e.textContent ?? '').includes(m)), [secici, metin])) return;
    HATA(`"${secici}" ${metin} görünmedi: ${await sor(() => document.body.innerText.slice(0, 300))}`);
  };
  const y = {
    ...sv, sayfa: s, gor, var: (q) => sor((x) => !!document.querySelector(x), q), metin: (q) => sor((x) => document.querySelector(x)?.textContent ?? null, q),
    dokun: async (q, metin = '') => { await gor(q, 25_000, metin); await s.kos(([x, m]) => { [...document.querySelectorAll(x)].find((e) => (e.textContent ?? '').includes(m)).click(); }, [q, metin]); },
    // Gerçek dokunuş: tarayıcılar dokunuş olmadan eklenen geçmiş girdisini geri tuşunda atlar.
    tikla: async (q, metin = '') => {
      await gor(q, 25_000, metin);
      const n = await s.kos(async ([x, m]) => {
        const e = [...document.querySelectorAll(x)].find((k) => (k.textContent ?? '').includes(m));
        e.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise((ok) => { setTimeout(ok, 250); });
        const k = e.getBoundingClientRect();
        return { x: k.x + k.width / 2, y: k.y + k.height / 2 };
      }, [q, metin]);
      await s.tikla(n.x, n.y);
    },
    ac: async (secici = '[data-testid="home-resume"]') => { await s.git(sv.url); if (secici) await gor(secici); },
    /** Arkada inen parçalar bitsin: yayın değişince yalnız denenen ekranın parçası düşsün (öbür hâli `yaris` sahnesi). */
    durul: async () => { const say = () => Object.values(sv.d.istek).reduce((a, b) => a + b, 0); for (let n = -1, i = 0; n !== say() && i < 20; i++) { n = say(); await bekle(1000); } },
    resim: async (x) => { if (EKRAN) { await bekle(400); await s.ekran(path.join(EKRAN, `yayin-${x}.png`)); } },
  };
  const z = Date.now();
  try { await fn(y); console.log(`· ${ad}: tamam (${((Date.now() - z) / 1000).toFixed(1)} sn, ${sv.d.sayfa} sayfa)`); return true; }
  catch (e) { console.log(`✗ ${ad}: ${e.message}`); return false; }
  finally { await s.kapat(); sv.kapat(); }
}

const SAVAS = '.strip-item.now';
const SAHNELER = {
  async gecici(y) {
    y.d.html = (ad, n) => /^(battleSave|MapBattle)-/.test(ad) && n <= 2;
    await y.ac();
    await y.dokun('[data-testid="home-resume"]');
    await y.gor('[data-testid="kurtarma-bekleniyor"]');
    await y.gor(SAVAS, 40_000);
    if (await y.var('.kurtarma')) HATA('bildirim kapanmadı');
    // WebKit düşen parçayı aynı sayfada yeniden istemez: orada bir yenileme beklenir.
    if (y.d.sayfa > (TUR === 'webkit' ? 3 : 1)) HATA(`${y.d.sayfa} sayfa açıldı`);
  },
  async kalici(y) {
    let bozuk = true;
    y.d.html = (ad) => bozuk && /^Dungeondex-.*js$/.test(ad);
    await y.ac();
    await y.dokun('[data-testid="home-dex"]');
    await y.gor('[data-testid="kurtarma-acilamadi"]', 30_000, 'Bu bölüm açılamadı');
    if (/Bağlantı/.test(await y.metin('.kurtarma') ?? '')) HATA('metin bağlantıyı suçluyor');
    if (y.d.sayfa !== 1) HATA('sayfa kendiliğinden yenilendi');
    await y.resim('kalici');
    bozuk = false;
    await y.dokun('[data-testid="kurtarma-tekrar"]');
    await y.gor('.dex, .dexbook, [class*="dex"]', 25_000);
    await bekle(300);
    if (await y.var('.kurtarma')) HATA('bildirim kapanmadı');
  },
  async yeniEkran(y) {
    await y.ac();
    await y.durul();
    y.d.yeni = true;
    await y.dokun('[data-testid="home-dex"]');
    await y.gor('.dex, .dexbook, .dex-screen, [class^="dex"]');
    if (y.d.sayfa !== 2 || !Object.keys(y.d.istek).some((a) => /^Dungeondex-.*zz\.js/.test(a))) HATA(`yeni yayına geçilmedi (${y.d.sayfa} sayfa)`);
  },
  async yaris(y) {
    y.d.html = (ad) => /^mcImpl-/.test(ad) && !/zz\./.test(ad);
    await y.ac();
    y.d.gecikme = 2500;
    // Gezinti başlayınca sürücü sayfaya ulaşamaz: dokunuş sayfanın içinden, dönüş yeri yazılır yazılmaz.
    await y.sayfa.kos(() => { const z = setInterval(() => { if (sessionStorage.getItem('rpg-battle-donus')) { clearInterval(z); document.querySelector('[data-testid="home-dex"]').click(); } }, 20); });
    y.d.yeni = true;
    await y.gor('.dex, .dexbook, .dex-screen, [class^="dex"]');
    if (y.d.sayfa !== 2) HATA(`${y.d.sayfa} sayfa`);
  },
  async yeniSavas(y) {
    y.d.html = (ad) => /^MapBattle-/.test(ad) && !/zz\./.test(ad);
    await y.ac();
    const once = await y.sayfa.kos(() => localStorage.getItem('rpg-battle-save'));
    await y.dokun('[data-testid="home-akin"]');
    await y.dokun('[data-testid="akin-basla"]:not([disabled])');
    await y.gor('[data-testid="kurtarma-bekleniyor"]');
    y.d.yeni = true;
    await y.gor(SAVAS, 40_000);
    if (y.d.sayfa !== 2) HATA(`${y.d.sayfa} sayfa`);
    if (await y.sayfa.kos(() => localStorage.getItem('rpg-battle-save')) !== once) HATA('Akın savaşı sıradan kaydı ezdi');
  },
  async bitis(y) {
    await y.ac();
    await y.dokun('[data-testid="home-resume"]');
    await y.gor(SAVAS);
    for (let i = 0; i < 100 && !['EndVideo', 'EndFx', 'teslimSonuc', 'GmScreen'].every((n) => Object.keys(y.d.istek).some((a) => a.startsWith(n))); i++) await bekle(200);
    await bekle(500);
    y.d.yeni = true;
    await y.sayfa.kos(() => { const e = document.querySelector('.turn-strip [data-side="enemies"], .strip-item[data-side="enemies"]'); (e.querySelector('button') ?? e).click(); });
    await y.dokun('[data-testid="teslim-satiri"] button:last-of-type');
    await y.dokun('[data-testid="teslim-onay"] button:last-of-type');
    await y.gor('.end-video, [class*="end-video"], .hud-banner.summary', 15_000);
    await y.gor('.hud-banner.summary', 30_000);
    if (y.d.sayfa !== 1 || await y.var('.kurtarma')) HATA(`bitişte parça eksik (${y.d.sayfa} sayfa)`);
    await y.sayfa.kos(() => { [...document.querySelectorAll('.hud-banner.summary .summary-head button')].pop().click(); });
    await y.gor('[data-testid="map-start"]');
    if (y.d.sayfa > 2) HATA(`çıkışta ${y.d.sayfa - 1} yenileme`);
  },
  async dongu(y) {
    y.d.sayfaEski = true;
    y.d.html = (ad) => /^Dungeondex-.*js$/.test(ad);
    await y.ac();
    await y.dokun('[data-testid="home-dex"]');
    await y.gor('[data-testid="kurtarma-acilamadi"]', 40_000);
    await bekle(12_000);
    if (y.d.sayfa !== 2) HATA(`${y.d.sayfa - 1} yenileme (en çok 1 olmalı)`);
  },
  async ana(y) {
    y.d.html = (ad, n) => /^index-.*js$/.test(ad) && n <= 2;
    await y.ac();
    if (y.d.sayfa !== 3) HATA(`${y.d.sayfa} sayfa (3 olmalı)`);
    y.d.html = (ad) => /^index-.*js$/.test(ad);
    await y.ac('');
    await y.gor('[role="alert"] button', 40_000, 'Yeniden dene');
    const n = y.d.sayfa;
    await bekle(3000);
    if (y.d.sayfa !== n) HATA('yenileme sürüyor');
    y.d.html = () => false;
    await y.dokun('[role="alert"] button');
    await y.gor('[data-testid="home-resume"]');
  },
  async cokme(y) {
    y.d.cokert = (ad) => /^EffectsLayer-/.test(ad);
    await y.ac();
    await y.dokun('[data-testid="home-resume"]');
    await y.gor('[data-testid="kok-hata"]');
    await y.dokun('[data-testid="kok-kopyala"]');
    await bekle(300);
    await y.resim('cokme');
    const { gunluk, metin } = await y.sayfa.kos(() => ({ gunluk: JSON.parse(localStorage.getItem('rpg-battle-hatalar')), metin: document.querySelector('.kok-metin')?.textContent ?? '' }));
    if (!gunluk.some((h) => h.where === 'kok:battle' && h.message === 'deneme çökmesi')) HATA(`günlük: ${JSON.stringify(gunluk).slice(0, 300)}`);
    if (metin && !/^Dice & Hex \S+\nbattle\ndeneme çökmesi$/.test(metin)) HATA(`kopya metni: ${metin}`);
    y.d.cokert = () => false;
    await y.dokun('[data-testid="kok-devam"]');
    await y.gor(SAVAS);
    if (y.d.sayfa !== 2) HATA(`${y.d.sayfa} sayfa`);
  },
  async satir(y) {
    await y.ac();
    await bekle(2000);
    if (await y.var('[data-testid="yeni-surum"]')) HATA('sürüm aynıyken satır çıktı');
    y.d.yeni = true;
    await y.sayfa.kos(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await y.gor('[data-testid="yeni-surum"]', 10_000, 'Yeni sürüm hazır, yenile');
    await y.resim('satir');
    await y.dokun('[data-testid="yeni-surum"] button');
    for (let i = 0; i < 60 && y.d.sayfa < 2; i++) await bekle(200);
    await y.gor('[data-testid="home-resume"]');
    if (y.d.sayfa !== 2 || await y.var('[data-testid="yeni-surum"]')) HATA('yeni yayın açılmadı');
  },
  async geri(y) {
    const ANA = '[data-testid="home-resume"]', DIS = '/favicon.ico';
    const konum = () => y.sayfa.kos(() => history.state?.geri ?? null);
    const tekBasistaCikar = async (neden) => {
      await y.gor(ANA);
      for (let i = 0; i < 40 && await konum() !== 0; i++) await bekle(100);
      if (await konum() !== 0) HATA(`${neden}: ana ekranda nöbetçi kaldı (${await konum()})`);
      await y.sayfa.geri();
      await bekle(1000);
      const yol = await y.sayfa.kos(() => location.pathname);
      if (yol !== DIS) HATA(`${neden}: tek basışta çıkmadı (${yol})`);
    };
    const basla = async () => { await y.sayfa.git(new URL(DIS, y.url).href); await y.ac(); };
    // Çöken savaştan "Ana ekran": yenileme sıra numarasını silmez.
    y.d.cokert = (ad) => /^EffectsLayer-/.test(ad);
    await basla();
    await y.tikla(ANA);
    await y.gor('[data-testid="kok-hata"]');
    if (!(await konum() > 0)) HATA('savaş ekranında nöbetçi yok');
    y.d.cokert = () => false;
    await y.tikla('[data-testid="kok-ana"]');
    await tekBasistaCikar('çökmeden sonra');
    // Yeni yayında yenilenip açılan ekran: geri ana ekrana, bir geri daha dışarı.
    await basla();
    await y.durul();
    y.d.yeni = true;
    const once = y.d.sayfa;
    await y.tikla('[data-testid="home-dex"]');
    await y.gor('.dex, .dexbook, .dex-screen, [class^="dex"]');
    if (y.d.sayfa !== once + 1) HATA(`${y.d.sayfa - once} yenileme`);
    await y.sayfa.geri();
    await tekBasistaCikar('yeni yayından sonra');
  },
  async taslak(y) {
    const secili = () => y.metin('.race-card-small[aria-pressed="true"]');
    await y.ac();
    await y.tikla('.home-card.player');
    await y.tikla('button', 'Yeni karakter');
    await y.tikla('[data-testid="sifirdan"]');
    await y.tikla('.race-card-small[aria-pressed="false"]');
    const tur = await secili();
    await y.tikla('button', 'Ayrıntılı düzenle');
    await y.dokun('.wiz-step:last-of-type');
    await y.durul();
    y.d.yeni = true;
    await y.tikla('.wiz-nav button', 'Karakter kâğıdı');
    for (let i = 0; i < 100 && y.d.sayfa < 2; i++) await bekle(100);
    await y.gor('.wiz-step.current:last-of-type');
    await y.tikla('.wiz-back');
    await y.gor('[data-testid="cikis-soru"]', 5000, 'Kaydetmeden çıkılsın mı');
    await y.resim('taslak');
    await y.sayfa.geri();
    await bekle(400);
    if (await y.var('[data-testid="cikis-soru"]')) HATA('geri tuşu soruyu kapatmadı');
    // Son adımdan ilk adıma, oradan Hızlı kura: seçilen tür duruyor.
    await y.dokun('.wiz-step:first-of-type');
    await y.gor('.wiz-step.current:first-of-type');
    await y.sayfa.geri();
    await y.gor('.race-card-small[aria-pressed="true"]');
    if (await secili() !== tur || y.d.sayfa !== 2) HATA(`taslak: ${await secili()} (${tur} olmalı), ${y.d.sayfa} sayfa`);
  },
};

const t = await tarayiciAc(TUR);
const adlar = Object.keys(SAHNELER).filter((a) => !YALNIZ || YALNIZ.includes(a));
let iyi = true;
try {
  // Chromium sahneleri ayrı pencerelerde birlikte; WebDriver'da sırayla.
  const n = TUR === 'chromium' ? 4 : 1;
  const kuyruk = [...adlar];
  await Promise.all(Array.from({ length: n }, async () => { for (let a = kuyruk.shift(); a; a = kuyruk.shift()) if (!await sahne(t, a, SAHNELER[a])) iyi = false; }));
  console.log(`${iyi ? 'tamam' : 'HATA'}: SAGLAMLIK yayın · ${TUR} ${t.surum}`);
} finally { await t.kapat(); }
process.exit(iyi ? 0 : 1);
