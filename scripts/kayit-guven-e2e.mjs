/**
 * Görev SAGLAMLIK PR-2 uçtan uca (npm test dışında), derlenmiş oyunla: kayıtların güvenliği.
 *
 *  gizle : savaşta sıra değişir değişmez sayfa terk edilir; son hâl kayıttadır, dönünce savaş açılır
 *  akin  : aynısı Akın savaşında (kendi yuvası; sıradan kayıt aynı kalır)
 *  oda   : aynısı çevrimiçi odanın host'unda (canlı oda kaydı da durur)
 *  sira  : sayfa açıkken de her sıra değişiminde yazılır (tur bitmeden)
 *  bozuk : listedeki okunamayan karakter ötekileri götürmez, adıyla bildirilir, Ayarlar'da durur
 *  dolu  : depo dolunca uyarı çıkar, "Yedek al" dosyasında yazılamayan savaş vardır, yer açılınca "Yeniden dene" yazar
 *  yedek : yedek alınır, kayıtlar silinir, yedekten dönülür (önce sayılar; vazgeçince hiçbir şey değişmez): bütün kayıtlar aynı
 *  sekme : başka sekmede eklenen karakter bu sekmede görünür; bu sekmenin sonraki kaydı onu silmez
 *
 * Çalıştırma: önce `npm run build`, sonra
 *   node scripts/kayit-guven-e2e.mjs [--dist <klasör>] [--tarayici chromium|firefox|webkit] [--yalniz gizle,dolu] [--ekran <klasör>]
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
const OLAY = JSON.parse(KAYIT).events.length;
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const bekle = (ms) => new Promise((r) => { setTimeout(r, ms); });
const HATA = (m) => { throw new Error(m); };
const esit = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) HATA(`${m}: ${JSON.stringify(a)?.slice(0, 200)} ≠ ${JSON.stringify(b)?.slice(0, 200)}`); };

const kisi = (id, name, ek = {}) => ({ id, method: 'standard', classSkills: [], otherSkills: [], sheet: { name, raceId: 'human', classId: 'fighter', level: 1, gender: 'erkek', baseScores: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 }, backgroundBonuses: {}, armorName: 'Zırhsız', shield: false, itemNames: [], spellNames: [], weapons: [] }, ...ek });

const s = http.createServer((q, r) => {
  const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(DIST, yol === '/' ? 'index.html' : yol);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', TIP[path.extname(f)] ?? 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => { s.listen(0, '127.0.0.1', ok); });
const URL0 = `http://127.0.0.1:${s.address().port}/`;

/** Sayfada: ilk açılışta depo (yalnız bir kez). */
const KUR = (kayitlar) => {
  try {
    if (localStorage.getItem('rpg-battle-e2e')) return;
    for (const [k, v] of Object.entries({ e2e: '1', acilis: 'off', 'dice-anim': 'off', 'oda-sunucu': 'kapali', 'ilk-savas': 'kapatildi', ...kayitlar })) localStorage.setItem(`rpg-battle-${k}`, v);
  } catch { /* boş sayfa */ }
};

async function sahne(t, ad, { kayitlar = {}, fn }) {
  const p = await t.yeni({ w: 412, h: 860, olcek: EKRAN ? 2 : 1, kur: { fn: KUR, deger: kayitlar } });
  const sor = async (f, x) => { try { return await p.kos(f, x); } catch { return undefined; } };
  const gor = async (q, metin = '', ms = 25_000) => {
    for (const son = Date.now() + ms; Date.now() < son; await bekle(120)) if (await sor(([a, m]) => [...document.querySelectorAll(a)].some((e) => (e.textContent ?? '').includes(m)), [q, metin])) return;
    HATA(`"${q}" ${metin} görünmedi: ${await sor(() => document.body.innerText.slice(0, 400))}`);
  };
  const y = {
    p, sor, gor, ac: async (q = '[data-testid="home-akin"]') => { await p.git(URL0); await gor(q); },
    yok: async (q, ms = 1500) => { await bekle(ms); if (await sor((x) => !!document.querySelector(x), q)) HATA(`"${q}" görünmemeliydi: ${await sor((x) => document.querySelector(x).textContent, q)}`); },
    dokun: async (q, metin = '') => { await gor(q, metin); await p.kos(([a, m]) => { [...document.querySelectorAll(a)].find((e) => (e.textContent ?? '').includes(m)).click(); }, [q, metin]); },
    /** Bundan sonra indirilen dosyanın metni `window.__yedek`. */
    yakala: () => sor(() => { const asil = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob && b.type === 'application/json') void b.text().then((m) => { window.__yedek = m; }); return asil(b); }; }),
    al: (k) => sor((x) => localStorage.getItem(`rpg-battle-${x}`), k),
    olay: async (k = 'save') => JSON.parse(await sor((x) => localStorage.getItem(`rpg-battle-${x}`), k) ?? '{"events":[]}').events,
    /** Telefonda eylem çekmecesi kapalı başlar. */
    cekmece: async () => { for (let i = 0; i < 40; i++) { if (await sor(() => { if (document.querySelector('[data-eylem="end"]')) return true; [...document.querySelectorAll('button')].find((e) => /Eylemler/.test(e.textContent ?? ''))?.click(); return false; })) return; await bekle(400); } HATA(`"Turu bitir" yok: ${await sor(() => document.body.innerText.slice(-300))}`); },
    /** Sırayı bitirir ve aynı anda sayfadan çıkar: sıra kaydının zamanlayıcısı (400 ms) hiç çalışmaz. */
    bitirVeCik: async () => { await y.cekmece(); await sor(() => { document.querySelector('[data-eylem="end"]').click(); location.href = '/favicon.ico'; }); await bekle(1200); },
    resim: async (x) => { if (EKRAN) { await bekle(400); await p.ekran(path.join(EKRAN, `kayit-${x}.png`)); } },
  };
  const z = Date.now();
  try { await fn(y); console.log(`· ${ad}: tamam (${((Date.now() - z) / 1000).toFixed(1)} sn)`); return true; }
  catch (e) { console.log(`✗ ${ad}: ${e.message}`); return false; }
  finally { await p.kapat().catch(() => null); }
}

const SIRA = '.strip-item.now';
const sonKomut = (l, n) => l.slice(n).map((e) => e.type);
const ODA = { surum: 2, odalar: [{ id: 'oda1', kod: '123456', ad: 'Perşembe', parti: [], ayarlar: {}, kilit: { baslangic: '2026-01-01T00:00:00Z' } }] };

const SAHNELER = {
  gizle: { kayitlar: { save: KAYIT }, async fn(y) {
    await y.ac('[data-testid="home-resume"]');
    await y.dokun('[data-testid="home-resume"]');
    await y.gor(SIRA);
    await y.bitirVeCik();
    const l = await y.olay();
    if (l.length <= OLAY || !sonKomut(l, OLAY).includes('turn_ended')) HATA(`son hâl yazılmadı (${OLAY} → ${l.length} olay)`);
    await y.ac('[data-testid="home-resume"]');
    await y.dokun('[data-testid="home-resume"]');
    await y.gor(SIRA);
  } },
  akin: { kayitlar: { save: KAYIT }, async fn(y) {
    await y.ac('[data-testid="home-akin"]');
    await y.dokun('[data-testid="home-akin"]');
    await y.dokun('[data-testid="akin-basla"]:not([disabled])');
    await y.cekmece();
    const n = (await y.olay('akin-savas')).length;
    await y.bitirVeCik();
    const l = await y.olay('akin-savas');
    if (l.length <= n || !sonKomut(l, n).includes('turn_ended')) HATA(`son hâl yazılmadı (${n} → ${l.length} olay)`);
    esit((await y.olay()).length, OLAY, 'sıradan kayıt değişti');
  } },
  oda: { kayitlar: { save: KAYIT, oda: JSON.stringify(ODA), 'oda-canli': JSON.stringify({ odaId: 'oda1', kod: '123456', uyeler: [] }) }, async fn(y) {
    await y.ac();
    await y.sor(() => { sessionStorage.setItem('rpg-battle-donus', JSON.stringify({ ekran: { name: 'battle', oda: 'oda1' }, savas: 'rpg-battle-save', z: Date.now() })); });
    await y.ac(SIRA);
    await bekle(1500);
    await y.sor(() => { localStorage.removeItem('rpg-battle-oda-canli'); });
    await y.bitirVeCik();
    const l = await y.olay();
    if (l.length <= OLAY || !sonKomut(l, OLAY).includes('turn_ended')) HATA(`son hâl yazılmadı (${OLAY} → ${l.length} olay)`);
    esit(JSON.parse(await y.al('oda-canli') ?? '{}').odaId, 'oda1', 'canlı oda kaydı yazılmadı');
  } },
  sira: { kayitlar: { save: KAYIT }, async fn(y) {
    await y.ac('[data-testid="home-resume"]');
    await y.dokun('[data-testid="home-resume"]');
    await y.cekmece();
    await y.dokun('[data-eylem="end"]');
    await bekle(1200);
    const l = await y.olay();
    if (l.length <= OLAY) HATA('sıra değişince yazılmadı');
    if (sonKomut(l, OLAY).includes('round_started')) HATA('denemede tur da değişti: sıra kaydı ölçülmedi');
  } },
  bozuk: { kayitlar: { characters: JSON.stringify([kisi('a', 'Kael'), { id: 'b', sheet: { name: 'Mora' } }, kisi('c', 'Bor')]) }, async fn(y) {
    await y.ac();
    await y.gor('[data-testid="kayit-okunamadi"]', 'karakter "Mora"');
    await y.resim('bozuk');
    await y.dokun('[data-testid="kayit-okunamadi"] button');
    await y.dokun('.home-card.player');
    await y.gor('main', 'Kael');
    await y.gor('main', 'Bor');
    await y.ac();
    await y.yok('.kayit-uyari', 3000);
    await y.dokun('.home-sec', 'Ayarlar');
    await y.gor('[data-testid="okunamayanlar"]', 'karakter "Mora"');
    esit(JSON.parse(await y.al('characters')).map((c) => c.id), ['a', 'c'], 'liste');
  } },
  dolu: { kayitlar: { save: KAYIT }, async fn(y) {
    await y.ac('[data-testid="home-resume"]');
    await y.dokun('[data-testid="home-resume"]');
    await y.cekmece();
    await y.sor(() => { const a = Storage.prototype.setItem; window.__dolu = true; Storage.prototype.setItem = function (k, v) { if (window.__dolu && this === localStorage) throw new DOMException('dolu', 'QuotaExceededError'); a.call(this, k, v); }; });
    await y.dokun('[data-eylem="end"]');
    await y.gor('[data-testid="kayit-yazilamadi"]', 'Kayıt yazılamadı');
    await y.resim('dolu');
    await y.yakala();
    await y.dokun('[data-testid="kayit-yazilamadi"] button', 'Yedek al');
    await y.gor('[data-testid="kayit-yazilamadi"]', 'Yedek dosyası: dice-and-hex-yedek-');
    const n = await y.sor(() => JSON.parse(JSON.parse(window.__yedek).kayitlar['rpg-battle-save']).events.length);
    if (!(n > OLAY)) HATA(`yedekte son hâl yok (${n})`);
    esit((await y.olay()).length, OLAY, 'eski kayıt durmalı');
    await y.sor(() => { window.__dolu = false; });
    await y.dokun('[data-testid="kayit-yazilamadi"] button', 'Yeniden dene');
    await y.yok('.kayit-uyari', 500);
    if ((await y.olay()).length < n) HATA('yer açılınca yazılmadı');
  } },
  yedek: { kayitlar: { save: KAYIT, characters: JSON.stringify([kisi('a', 'Kael'), kisi('c', 'Bor')]), oda: JSON.stringify(ODA), theme: 'dark' }, async fn(y) {
    const hepsi = () => y.sor(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('rpg-battle-')).sort()));
    const sec = () => y.sor(() => { const i = document.querySelector('[data-testid="yedek-dosya"]'), d = new DataTransfer(); d.items.add(new File([sessionStorage.getItem('yedek')], 'y.json', { type: 'application/json' })); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); });
    await y.ac();
    await y.dokun('.home-sec', 'Ayarlar');
    // Açılıştaki alt soy göçü bitsin (yeni karakterde listeyi bir kez yeniden yazar).
    const goc = async (id) => { for (let i = 0; i < 60 && !(await y.al('altsoy-bildirildi') ?? '').includes(`"${id}"`); i++) await bekle(200); await bekle(300); };
    await goc('c');
    const once = await hepsi();
    await y.yakala();
    await y.dokun('[data-testid="yedek-al"]');
    await y.gor('[role="status"]', 'Yedek dosyası: dice-and-hex-yedek-');
    await y.sor(() => { sessionStorage.setItem('yedek', window.__yedek); for (const k of ['characters', 'oda', 'save', 'theme']) localStorage.removeItem(`rpg-battle-${k}`); localStorage.setItem('rpg-battle-akin-dereceler', '{"kolay:5":1}'); });
    await y.sor((k) => localStorage.setItem('rpg-battle-characters', k), JSON.stringify([kisi('z', 'Yeni')]));
    await y.ac();
    await y.dokun('.home-sec', 'Ayarlar');
    await y.gor('[data-testid="yedek-al"]');
    await goc('z');
    const bos = await hepsi();
    await sec();
    await y.gor('[data-testid="yedek-onay"]', '2 karakter, 1 oda, süren savaş');
    await y.gor('[data-testid="yedek-onay"]', 'şu an var: 1 karakter');
    await y.sor(() => document.querySelector('[data-testid="yedek-onay"]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await y.resim('yedek');
    await y.dokun('[data-testid="yedek-onay"] button', 'Vazgeç');
    esit(await hepsi(), bos, 'vazgeçince kayıt değişti');
    await sec();
    await y.dokun('[data-testid="yedek-don"]');
    await y.gor('[data-testid="home-resume"]');
    const son = await hepsi();
    delete son['rpg-battle-hatalar']; delete once['rpg-battle-hatalar'];
    esit(son, once, 'yedekten dönen kayıtlar');
    await y.dokun('.home-card.player');
    await y.gor('main', 'Kael');
  } },
  sekme: { kayitlar: { characters: JSON.stringify([kisi('a', 'Kael')]) }, async fn(y) {
    await y.ac();
    await y.dokun('.home-card.player');
    await y.gor('main', 'Kael');
    // Aynı kökende ikinci belge: depo olayları iki sekmedeki gibi gelir.
    await y.sor((l) => new Promise((ok) => { const f = document.createElement('iframe'); f.onload = () => { f.contentWindow.localStorage.setItem('rpg-battle-characters', l); ok(); }; f.src = '/favicon.ico'; document.body.append(f); }), JSON.stringify([kisi('a', 'Kael', { status: { hp: 3, slots: {}, resources: {}, hitDiceSpent: 0 } }), kisi('d', 'Deniz')]));
    await y.gor('main', 'Deniz');
    // Bu sekme uyurken (olay gelmeden) araya bir yazım daha: sonraki kayıt onu da korur.
    await y.sor((k) => { addEventListener('storage', (e) => e.stopImmediatePropagation(), true); const l = JSON.parse(localStorage.getItem('rpg-battle-characters')); localStorage.setItem('rpg-battle-characters', JSON.stringify([...l, JSON.parse(k)])); }, JSON.stringify(kisi('e', 'Efe')));
    await y.dokun('[data-kadro-islem="ver"], button', 'Yedeğe al');
    await bekle(500);
    const l = JSON.parse(await y.al('characters'));
    esit(l.map((c) => c.sheet.name).sort(), ['Deniz', 'Efe', 'Kael'], 'liste');
    esit(l.filter((c) => c.kadro === 'yedek').length, 1, 'bu sekmenin değişikliği');
    esit(l.find((c) => c.id === 'a').status?.hp, 3, 'öteki sekmenin canı');
  } },
};

const t = await tarayiciAc(TUR);
if (EKRAN) fs.mkdirSync(EKRAN, { recursive: true });
const liste = Object.entries(SAHNELER).filter(([a]) => !YALNIZ || YALNIZ.includes(a));
const sonuc = [];
// İkişer ikişer: dört çekirdekte sahneler birbirini yavaşlatmasın.
await Promise.all([0, 1].map(async (i) => { for (let j = i; j < liste.length; j += 2) sonuc.push(await sahne(t, liste[j][0], liste[j][1])); }));
console.log(`${TUR} ${typeof t.surum === 'string' ? t.surum : ''}: ${sonuc.filter(Boolean).length}/${sonuc.length}`);
await t.kapat();
s.closeAllConnections(); s.close();
process.exit(sonuc.every(Boolean) ? 0 : 1);
