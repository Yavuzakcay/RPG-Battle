// Görev YADIGAR-IKON (yalnız görünüm): alt sınıf yadigârı, ikinci eşya, Wizard 7. evre asası ve Bard çalgısı ikonlarının kesimi.
// Düzen data/yadigar-ikon-sayfalar.json (sayfa → kolon × satır, hücre → kimlik; ham sayfalar assets-ham/esya/ altında, depo dışı).
// Kesim hattı eşya ikonlarıyla aynı (scripts/esya-ikon.mjs `sayfaIsle`: köşeden zemin, taşkın dolgu, despill, 256 + 96 px).
// Çıktı: public/esya/yadigar/<kimlik>.webp (+ kucuk/), çalgılar public/esya/calgi/ (+ kucuk/). Kimlikler:
//   yadigar-<sınıf>-<alt sınıf>[-2|-3] (asıl yadigâr, varsa ikinci/üçüncü eşya), asa-wizard-<alt sınıf>, calgi-<alet>-<1..3>.
// --esleme <yadigar-esleme.json>: yerel kontrol eşlemesinden (harita/belgeler/ALT-SINIF-KONTROL, depo dışı) sayfa hücrelerini yeniler;
//   çalgı sayfaları ve `duzen` elle kalır. --sayfa a,b: yalnız bu sayfalar. --kontrol <klasör>: kontrol görselleri. --kuru: yazmaz.
// Kullanım: node scripts/alt-sinif-yadigar.mjs [--esleme <json>] [--kaynak <klasör>] [--sayfa a,b] [--kontrol <klasör>] [--kuru]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kontrolGorseli, sayfaAdi, sayfaIsle } from './esya-ikon.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = path.join(ROOT, 'data/yadigar-ikon-sayfalar.json');
const KLASOR = 'alt-sinif-yadigar/';
const arg = (ad) => { const i = process.argv.indexOf(ad); return i >= 0 ? process.argv[i + 1] : undefined; };
const kuru = process.argv.includes('--kuru');
const oku = (yol) => JSON.parse(fs.readFileSync(yol, 'utf8'));

/** Kimliğin çıktı klasörü (public/ altında). */
const klasorOf = (id) => (id.startsWith('calgi-') ? 'esya/calgi' : 'esya/yadigar');

/** Yerel eşlemeden (satır/hücre) sayfa öğeleri: evreli sayfada satırın en sağı, tekil sayfada hücre numarası. */
function eslemeden(m, es) {
  const og = new Map(); // dosya → Map(hücre no → kimlik)
  const hata = [];
  const koy = (e, id) => {
    if (e.dosya) return; // depodaki hazır ikon (Anka Çemberi meşalesi): kesilmez
    const d = m.duzen[e.sayfa];
    if (!d) { hata.push(`${e.sayfa}: duzen kaydı yok (${id})`); return; }
    const no = e.hucre ?? e.satir * d[0];
    const s = og.get(e.sayfa) ?? og.set(e.sayfa, new Map()).get(e.sayfa);
    if (s.has(no)) hata.push(`${e.sayfa}#${no}: ${s.get(no)} ve ${id} aynı hücre`);
    s.set(no, id);
  };
  for (const [c, alt] of Object.entries(es.esleme)) for (const [a, e] of Object.entries(alt)) koy(e, `yadigar-${c}-${a}`);
  for (const [c, alt] of Object.entries(es.ek.esleme)) for (const [a, liste] of Object.entries(alt)) {
    let n = 2;
    for (const e of liste) koy(e, c === 'wizard' && /asa/.test(e.nesne) ? `asa-wizard-${a}` : `yadigar-${c}-${a}-${n++}`);
  }
  if (hata.length) throw new Error(hata.join('\n'));
  const yeni = [...og].sort(([a], [b]) => (a < b ? -1 : 1)).map(([dosya, h]) => {
    // `duzen` [kolon, satır, "bilesen", boş ızgara yerleri]: ızgaraya oturmayan sayfa (satır başına hücre sayısı farklı) nesne kutusuyla
    // kesilir; boş yer sayfada nesne taşımaz, öğe listesine girmez. Hücre numarası eşlemede yine kolon × satır ızgarasından.
    const [kolon, satir, yerlesim, bos = []] = m.duzen[dosya];
    const no = Array.from({ length: yerlesim ? kolon * satir : Math.max(...h.keys()) }, (_, i) => i + 1).filter((i) => !bos.includes(i));
    return { dosya: KLASOR + dosya, kolon, satir, ...(yerlesim ? { yerlesim } : {}), ogeler: no.map((i) => (h.has(i) ? { id: h.get(i) } : null)) };
  });
  return { ...m, sayfalar: [...yeni, ...m.sayfalar.filter((s) => !s.dosya.startsWith(KLASOR))] };
}

/** Okunur JSON: sayfa başına tek satır. */
function yazManifest(m) {
  const { sayfalar, duzen, ...bas } = m;
  const satir = (o) => JSON.stringify(o);
  return `{\n${Object.entries(bas).map(([k, v]) => ` ${satir(k)}: ${satir(v)},\n`).join('')} "duzen": {\n${Object.entries(duzen).map(([k, v]) => `  ${satir(k)}: ${satir(v)}`).join(',\n')}\n },\n "sayfalar": [\n${sayfalar.map((s) => `  ${satir(s)}`).join(',\n')}\n ]\n}\n`;
}

let m = oku(MANIFEST);
if (arg('--esleme')) {
  m = eslemeden(m, oku(path.resolve(arg('--esleme'))));
  if (!kuru) fs.writeFileSync(MANIFEST, yazManifest(m));
}
const kaynak = path.resolve(ROOT, arg('--kaynak') ?? 'assets-ham/esya');
const yalniz = arg('--sayfa')?.split(',');
const kontrol = arg('--kontrol') && path.resolve(arg('--kontrol'));
const kume = (ad) => new Set(m[ad] ?? []);
if (!kuru) for (const k of ['esya/yadigar/kucuk', 'esya/calgi/kucuk']) fs.mkdirSync(path.join(ROOT, 'public', k), { recursive: true });
if (kontrol) fs.mkdirSync(kontrol, { recursive: true });
const isler = m.sayfalar.filter((s) => !yalniz || yalniz.includes(sayfaAdi(path.basename(s.dosya))));
const sayac = {}; const uyari = [];
let bayt = 0;
/** Sayfalar dört iş parçasında (her sayfa bağımsız). */
const kuyruk = [...isler];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s = kuyruk.shift(); s; s = kuyruk.shift()) {
    const ad = sayfaAdi(path.basename(s.dosya)); const yol = path.join(kaynak, s.dosya);
    if (!fs.existsSync(yol)) { uyari.push(`${s.dosya}: ham sayfa yok`); continue; }
    const { out } = await sayfaIsle(yol, s, kume('hepsiniTut'), kume('tamDespill'), kume('cepTemizle'), kume('boslukKapali'), kume('boslukZorla'));
    for (const c of out) {
      if (!c.id) continue;
      if (!c.buyuk) { uyari.push(`${ad}#${c.hucre} ${c.id}: boş`); continue; }
      if (c.kenar) uyari.push(`${ad}#${c.hucre} ${c.id}: komşu hücreye değiyor`);
      const tur = c.id.split('-')[0]; sayac[tur] = (sayac[tur] ?? 0) + 1; bayt += c.buyuk.length + c.kucuk.length;
      if (kuru) continue;
      const k = path.join(ROOT, 'public', klasorOf(c.id));
      fs.writeFileSync(path.join(k, `${c.id}.webp`), c.buyuk);
      fs.writeFileSync(path.join(k, 'kucuk', `${c.id}.webp`), c.kucuk);
    }
    if (kontrol) await kontrolGorseli(ad, s, out, new Map(), new Set(), new Set(), path.join(kontrol, `${ad}.png`));
  }
}));
// Düzende artık karşılığı olmayan eski çıktı yalnız listelenir (silinmez).
const beklenen = new Set(m.sayfalar.flatMap((s) => s.ogeler.filter(Boolean).map((o) => `${o.id}.webp`)));
if (!yalniz) for (const k of ['esya/yadigar', 'esya/calgi']) {
  const d = path.join(ROOT, 'public', k);
  if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.webp') && !beklenen.has(f)) uyari.push(`${k}/${f}: düzende yok (eski dosya, silinmedi)`);
}
console.log(`${isler.length} sayfa; ${Object.entries(sayac).map(([k, v]) => `${k} ${v}`).join(', ')}; ${(bayt / 1024).toFixed(0)} kB (256 + 96 px)${kuru ? ' (kuru)' : ''}`);
for (const u of uyari) console.log(`  uyarı: ${u}`);
