// Kuyruk 14 SP1: Gemini sprite'larını içe aktarır. Çalıştırma:
//   npm run sprite-ice [klasör] [--golge-sil] [--tolerans N] [--boyut N] [--cikti klasör]
//   npm run sprite-ice -- --efekt [--kontrol <klasör>] [--yalniz <sayfa,…>]   (Kuyruk E2: kontrol görseli; Görev E1: assets-ham/efekt/ siyah zeminli efekt sayfaları ve macenta durum ikonları;
//                                    kesim data/efekt-kesim.json, çıktı public/sprites/efekt-*.webp + data/sprite-esleme.json `efektler`)
//   npm run sprite-ice -- --doku [--boyut N] [--kaynak klasör]   (Görev YUZEY-HEX-2: assets-ham/sprite/doku/*.jpg dikişsiz dokular →
//                                    public/sprites/doku/<ad>.webp (kare dokular N px, varsayılan 512; gecis-* 512×1024); scripts/doku-kesim.mjs)
//   npm run sprite-ice -- --sayfa [manifest] [--kaynak klasör]   (Görev NESNE-SPRITE: sayfa kipi; manifest varsayılan data/nesne-sayfalar.json:
//                                    sayfa kolon × satır hücreye bölünür (esya-ikon `hucreler`), hücre `pay` oranında genişletilip kesilir,
//                                    asıl hücreye değmeyen bileşenler (komşu hücrenin taşan ucu) atılır; çıktı public/sprites/<ad>.webp, `boyut` px)
//   npm run sprite-ice -- --sayfa --yalniz nesne-sayfa-3.jpg   (Görev NESNE-DURUM-BAGLA: yalnız verilen sayfa(lar), virgüllü; diğer
//                                    sayfaların sprite'ları yeniden yazılmaz)
// assets-ham/sprite/*.(png|jpg|jpeg) → public/sprites/<ad>.webp (kayıpsız) + data/sprite-mevcut.json (üretilen adlar).
// Zemin rengi her görselin köşesinden seçilir: macenta köşede macenta anahtarı, değilse yeşil anahtar.
// Adımlar: köşe renginden zemin (toleranslı), dışarıdan doldurma + iç boşluklar (ağ delikleri), yeşil ya da magenta
// (Kuyruk 16 K16A) hale temizliği,
// isteğe bağlı koyu yeşil düşme gölgesi silme, içeriğe kırpma (+2 px), en yakın komşuyla hedef boya küçültme.
// Boyut/oran sorunlarında uyarır, düzeltmez. Hedefler: yuzey- 128 px, nesne- 96 px (docs/sprite-boyutlari.md).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const SRC = args.find((a, i) => !a.startsWith('--') && !['--tolerans', '--boyut', '--cikti', '--sayfa', '--kaynak', '--liste', '--yalniz'].includes(args[i - 1])) ?? 'assets-ham/sprite';
const OUT = opt('--cikti', 'public/sprites');
const LIST = opt('--liste', path.join(OUT === 'public/sprites' ? 'data' : OUT, 'sprite-mevcut.json'));
const TOL = Number(opt('--tolerans', 70));
const SHADOW = flag('--golge-sil');
const PAD = 2;
const sizeFor = (name) => Number(opt('--boyut', 0)) || (name.startsWith('nesne-') ? 96 : 128);
const NAME_RE = /^(yuzey|nesne)-[a-z0-9]+(?:-[a-z0-9]+)*$/;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const greenish = (r, g, b) => g > 110 && g - Math.max(r, b) > 45;
/** Magenta anahtar: R ve B yüksek, G ikisinden belirgin düşük (Kuyruk 16 K16A). */
const magentish = (r, g, b) => r > 110 && b > 110 && Math.min(r, b) - g > 60;
/** Magenta taşması: R ve B'nin küçüğü G'den bu kadar fazlaysa piksel anahtar rengiyle karışmış sayılır. */
const MAGENTA_SPILL = 10;

/**
 * `inner` (Görev NESNE-SPRITE, sayfa kipi): görseldeki asıl hücre { x0, y0, x1, y1 } (x1/y1 hariç); bu dikdörtgene hiç pikseli değmeyen
 * opak bileşenler (8 komşu) atılır, `minArea` px'ten küçük bileşenler de (JPG kırıntısı). `strictHoles`: kenara bağlı olmayan iç boşluk
 * yalnız zemin rengine çok yakınsa (anahtar genişlemesi olmadan) silinir; nesnenin kendi pembe/mor tonu kalır. `bgColor`: zemin
 * rengi dışarıdan (sayfa kipinde sayfanın köşelerinden; genişletilmiş hücrenin köşesi komşu nesneye denk gelebilir).
 */
export async function processSprite(file, { tol = TOL, shadow = SHADOW, size, inner = null, minArea = 0, strictHoles = false, bgColor = null } = {}) {
  const warnings = [];
  const img = sharp(file).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x, y) => (y * w + x) * 4;
  // Zemin rengi: dört köşenin (3×3) ortalaması.
  const corners = [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]].map(([cx, cy]) => {
    let r = 0, g = 0, b = 0;
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) { const i = px(cx + dx, cy + dy); r += data[i]; g += data[i + 1]; b += data[i + 2]; }
    return [r / 9, g / 9, b / 9];
  });
  const bg = bgColor ?? [0, 1, 2].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4);
  if (!bgColor && Math.max(...corners.map((c) => dist(c, bg))) > tol) warnings.push('köşe renkleri farklı (zemin tek renk değil)');
  const magentaKey = magentish(bg[0], bg[1], bg[2]);
  const keyish = magentaKey ? magentish : greenish;
  const isBg = (i, t) => dist([data[i], data[i + 1], data[i + 2]], bg) <= t || (keyish(data[i], data[i + 1], data[i + 2]) && dist([data[i], data[i + 1], data[i + 2]], bg) <= t * 2.2);
  // Dışarıdan doldurma (kenara bağlı zemin).
  const clear = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push([x, 0], [x, h - 1]);
  for (let y = 0; y < h; y++) stack.push([0, y], [w - 1, y]);
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h || clear[y * w + x] || !isBg(px(x, y), tol)) continue;
    clear[y * w + x] = 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  // İç boşluklar (ağ delikleri): kenara bağlı olmayan, zemine daha sıkı benzeyen pikseller.
  const holeBg = strictHoles ? (i) => dist([data[i], data[i + 1], data[i + 2]], bg) <= tol * 0.8 : (i) => isBg(i, tol * 0.8);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!clear[y * w + x] && holeBg(px(x, y))) clear[y * w + x] = 2;
  // Koyu yeşil düşme gölgesi.
  if (shadow) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = px(x, y); const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (!clear[y * w + x] && g > r + 15 && g > b + 15 && (r + g + b) / 3 < 90) clear[y * w + x] = 3;
  }
  for (let k = 0; k < w * h; k++) if (clear[k]) data[k * 4 + 3] = 0;
  // Hale: şeffafa komşu yeşilimsi pikseller silinir, kalan yeşil taşma bastırılır.
  const nearClear = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= w || Y >= h || clear[Y * w + X]; });
  if (!magentaKey) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (clear[y * w + x] || !nearClear(x, y)) continue;
    const i = px(x, y); const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (greenish(r, g, b) && dist([r, g, b], bg) <= tol * 2.5) { data[i + 3] = 0; continue; }
    if (g > Math.max(r, b)) data[i + 1] = Math.max(r, b);
  }
  // Magenta hale (Kuyruk 16 K16A): şeffafa komşu halkada (iki tur, içe doğru) magentaya yakın piksel silinir; anahtarla
  // karışmış kenar pikseli (R ve B, G'den belirgin yüksek) içerideki magentasız komşuların ortalamasıyla boyanır, böylece
  // sprite'ın kendi tonu (ör. zehirde zeytin-sarı) korunur. Komşu yoksa silinir.
  // İlk turdan sonra yalnızca düzeltilmiş pikselin komşusundaki magenta taşmaları (halka içe doğru ilerler).
  const touched = new Uint8Array(w * h);
  const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const spilled = (x, y) => N8.some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && touched[Y * w + X]; });
  const nearClear8 = (x, y) => N8.some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= w || Y >= h || clear[Y * w + X]; });
  if (magentaKey) for (let ring = 0; ring < 4; ring++) {
    const fix = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (clear[y * w + x] || touched[y * w + x] || !(nearClear8(x, y) || spilled(x, y))) continue;
      const i = px(x, y); const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (magentish(r, g, b) && dist([r, g, b], bg) <= tol * 2.5) { fix.push([x, y, null]); continue; }
      if (Math.min(r, b) - g <= MAGENTA_SPILL) continue;
      let n = 0; const acc = [0, 0, 0];
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy;
        if ((!dx && !dy) || X < 0 || Y < 0 || X >= w || Y >= h || clear[Y * w + X]) continue;
        const j = px(X, Y);
        if (Math.min(data[j], data[j + 2]) - data[j + 1] > MAGENTA_SPILL) continue;
        acc[0] += data[j]; acc[1] += data[j + 1]; acc[2] += data[j + 2]; n++;
      }
      fix.push([x, y, n ? acc.map((v) => Math.round(v / n)) : null]);
    }
    if (!fix.length) break;
    for (const [x, y, c] of fix) {
      const i = px(x, y);
      touched[y * w + x] = 1;
      if (c) { data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; } else { data[i + 3] = 0; clear[y * w + x] = 4; }
    }
  }
  if (inner || minArea > 0) dropStray(data, w, h, inner, minArea);
  // İçeriğe kırp.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[px(x, y) + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < 0) throw new Error('boş görsel (her şey zemin sayıldı; --tolerans düşür)');
  const left = Math.max(0, x0 - PAD), top = Math.max(0, y0 - PAD);
  const cw = Math.min(w, x1 + PAD + 1) - left, ch = Math.min(h, y1 + PAD + 1) - top;
  const ratio = cw / ch;
  if (ratio > 2.5 || ratio < 0.4) warnings.push(`oran sıra dışı (${cw}×${ch})`);
  const target = size ?? 128;
  if (Math.max(cw, ch) < target) warnings.push(`kaynak hedeften küçük (${cw}×${ch} < ${target}); büyütülmedi`);
  let out = sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left, top, width: cw, height: ch });
  if (Math.max(cw, ch) > target) out = out.resize({ width: cw >= ch ? target : undefined, height: ch > cw ? target : undefined, kernel: 'nearest' });
  const webp = await out.webp({ lossless: true }).toBuffer({ resolveWithObject: true });
  // ARENA-SEYIRCI: kırpma kutusu (kaynak px) da döner; sayfa hücresinde karelerin yerini korumak için.
  return { buffer: webp.data, width: webp.info.width, height: webp.info.height, warnings, bg, crop: { left, top, width: cw, height: ch } };
}

/** Opak bileşenleri (8 komşu) etiketler; asıl hücreye değmeyen ya da `minArea`'dan küçük olanları saydamlaştırır. */
function dropStray(data, w, h, inner, minArea) {
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || !data[s * 4 + 3]) continue;
    const comp = []; let touches = !inner;
    seen[s] = 1; stack.push(s);
    while (stack.length) {
      const p = stack.pop(); comp.push(p);
      const x = p % w; const y = (p - x) / w;
      if (!touches && x >= inner.x0 && x < inner.x1 && y >= inner.y0 && y < inner.y1) touches = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const q = Y * w + X;
        if (!seen[q] && data[q * 4 + 3]) { seen[q] = 1; stack.push(q); }
      }
    }
    if (!touches || comp.length < minArea) for (const p of comp) data[p * 4 + 3] = 0;
  }
}

/**
 * Görev NESNE-SPRITE: sayfa kipi. `sayfa` = { kolon, satir, ogeler: [{ kind, ad }] } (okuma sırası; boş hücre `{}`); hücreler
 * esya-ikon `hucreler` ile, her hücre `pay` (hücre kenarı oranı) kadar genişletilip kesilir, `processSprite` asıl hücreye değmeyen
 * bileşenleri atar. Dönen: [{ kind, ad, hucre (1'den), buffer, width, height, warnings }]. Dosya yazmaz.
 */
export async function sliceSheet(file, sayfa, { size = 256, pay = 0.06, minArea = 12, tol = TOL } = {}) {
  const { hucreler } = await import('./esya-ikon.mjs');
  const src = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = src.info;
  const rects = hucreler(W, H, sayfa);
  // Zemin: sayfanın dört köşesi (3×3 ortalama).
  const bgColor = [0, 1, 2].map((ch) => {
    let t = 0;
    for (const [cx, cy] of [[0, 0], [W - 3, 0], [0, H - 3], [W - 3, H - 3]]) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) t += src.data[((cy + dy) * W + cx + dx) * 4 + ch];
    return t / 36;
  });
  const out = [];
  for (let k = 0; k < rects.length; k++) {
    const oge = sayfa.ogeler?.[k];
    if (!oge?.ad) continue;
    if (!NAME_RE.test(oge.ad)) throw new Error(`${oge.ad}: ad kuralına uymuyor (nesne-<ad>)`);
    const c = rects[k];
    const m = Math.round(pay * Math.min(c.w, c.h));
    const left = Math.max(0, c.x - m), top = Math.max(0, c.y - m);
    const width = Math.min(W, c.x + c.w + m) - left, height = Math.min(H, c.y + c.h + m) - top;
    const cell = await sharp(src.data, { raw: { width: W, height: H, channels: 4 } }).extract({ left, top, width, height }).png().toBuffer();
    // NESNE-KAZAN-YANAN: sayfada isteğe bağlı `ic` (hücrenin 0–1 oranında iç kutusu): kutuya değmeyen kopuk parçalar (buhar kırıntısı) atılır.
    const ic = sayfa.ic ?? { x0: 0, y0: 0, x1: 1, y1: 1 };
    const inner = { x0: c.x - left + Math.round(ic.x0 * c.w), y0: c.y - top + Math.round(ic.y0 * c.h), x1: c.x - left + Math.round(ic.x1 * c.w), y1: c.y - top + Math.round(ic.y1 * c.h) };
    const r = await processSprite(cell, { size, tol, shadow: false, minArea, strictHoles: true, bgColor, inner });
    out.push({ ...oge, hucre: k + 1, ...r });
  }
  return out;
}

async function importSheets() {
  const given = opt('--sayfa', '');
  const manPath = given && !given.startsWith('--') ? given : 'data/nesne-sayfalar.json';
  const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
  const dir = opt('--kaynak', man.kaynak ?? 'assets-ham/sprite');
  fs.mkdirSync(OUT, { recursive: true });
  let n = 0;
  const only = opt('--yalniz', '').split(',').map((x) => x.trim()).filter(Boolean);
  const unknown = only.filter((d) => !man.sayfalar.some((s) => s.dosya === d));
  if (unknown.length) throw new Error(`--yalniz: manifestte olmayan sayfa: ${unknown.join(', ')}`);
  for (const sayfa of man.sayfalar) {
    if (only.length && !only.includes(sayfa.dosya)) continue;
    // NESNE-KAZAN-YANAN: sayfa başına `kaynak` (tek görselli sayfa başka klasörde olabilir).
    const file = path.join(sayfa.kaynak ?? dir, sayfa.dosya);
    if (!fs.existsSync(file)) { console.warn(`⚠ ${file} yok; atlandı`); continue; }
    const parts = await sliceSheet(file, sayfa, { size: Number(opt('--boyut', 0)) || sayfa.boyut || man.boyut || 256, pay: sayfa.pay ?? man.pay ?? 0.06 });
    for (const p of parts) {
      fs.writeFileSync(path.join(OUT, `${p.ad}.webp`), p.buffer);
      n++;
      console.log(`${sayfa.dosya} #${p.hucre} ${p.kind ?? ''} → ${OUT}/${p.ad}.webp ${p.width}×${p.height}${p.warnings.length ? ` ⚠ ${p.warnings.join('; ')}` : ''}`);
    }
  }
  const all = writeList();
  console.log(`${n} nesne sprite'ı kesildi; liste ${LIST} (${all.length}).`);
}

function writeList() {
  const all = fs.readdirSync(OUT).filter((f) => f.endsWith('.webp')).map((f) => f.replace(/\.webp$/, '')).sort();
  // Görev YUZEY-HEX-2: doku alt klasörü ayrı liste (`doku/<ad>`; çizim yalnızca bunları kullanır).
  const dk = path.join(OUT, 'doku');
  const doku = fs.existsSync(dk) ? fs.readdirSync(dk).filter((f) => f.endsWith('.webp')).map((f) => `doku/${f.replace(/\.webp$/, '')}`).sort() : [];
  fs.writeFileSync(LIST, `${JSON.stringify({ note: 'npm run sprite-ice üretir: public/sprites/ içindeki sprite adları (çizim yalnızca bunları kullanır); doku: public/sprites/doku/ (YUZEY-HEX-2, --doku).', sprites: all, ...(doku.length ? { doku } : {}) }, null, 2)}\n`);
  return all;
}

async function main() {
  if (flag('--sayfa')) { await importSheets(); return; }
  if (flag('--doku')) {
    const { importTextures } = await import('./doku-kesim.mjs');
    const made = await importTextures({ src: opt('--kaynak', 'assets-ham/sprite/doku'), out: path.join(OUT, 'doku'), size: Number(opt('--boyut', 0)) || 512 });
    writeList();
    console.log(`${made.length} doku; toplam ${(made.reduce((n, m) => n + m.bytes, 0) / 1024).toFixed(0)} kB; liste ${LIST}.`);
    return;
  }
  if (flag('--efekt')) {
    const { importEffects } = await import('./efekt-sayfa.mjs');
    const r = await importEffects({ src: args.find((a, i) => !a.startsWith('--') && !['--kontrol', '--yalniz'].includes(args[i - 1])) ?? 'assets-ham/efekt', out: OUT, processSprite, kontrol: opt('--kontrol', null), yalniz: opt('--yalniz', null)?.split(',') ?? null });
    if (!r) return;
    for (const n of r.notes) console.log(`ℹ ${n}`);
    if (r.missing.length) console.warn(`⚠ tabloda olup klasörde olmayan sayfa: ${r.missing.join(', ')}`);
    if (r.unmatched.length) console.warn(`⚠ tabloda karşılığı olmayan dosya (işlenmedi): ${r.unmatched.join(', ')}`);
    const all = writeList();
    console.log(`${Object.keys(r.records).length} efekt şeridi, ${Object.keys(r.icons).length} ikon; E2: ${Object.keys(r.e2.efektler).length} şerit, ${Object.values(r.e2.simgeler).reduce((n, o) => n + Object.keys(o).length, 0)} simge; liste ${LIST} (${all.length}).`);
    return;
  }
  if (!fs.existsSync(SRC)) { console.log(`${SRC} yok; işlenecek sprite yok.`); return; }
  const files = fs.readdirSync(SRC).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort();
  fs.mkdirSync(OUT, { recursive: true });
  const made = [];
  for (const f of files) {
    const name = f.replace(/\.(png|jpe?g)$/i, '').toLowerCase();
    if (!NAME_RE.test(name)) { console.warn(`${f}: ad kuralına uymuyor (yuzey-<ad>[-n] ya da nesne-<ad>); atlandı`); continue; }
    try {
      const r = await processSprite(path.join(SRC, f), { size: sizeFor(name) });
      fs.writeFileSync(path.join(OUT, `${name}.webp`), r.buffer);
      made.push(name);
      console.log(`${f} → ${OUT}/${name}.webp ${r.width}×${r.height}${r.warnings.length ? ` ⚠ ${r.warnings.join('; ')}` : ''}`);
    } catch (e) { console.warn(`${f}: ${e.message}`); }
  }
  const all = writeList();
  console.log(`${made.length} sprite işlendi; liste ${LIST} (${all.length}).`);
}

if (process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) await main();
