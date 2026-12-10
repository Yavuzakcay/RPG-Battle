// ARENA-SEYIRCI: arena seyircisi sprite sayfalarını atlasa keser ve tribün önizlemesini üretir (yalnız görünüm).
//   node scripts/seyirci-kesim.mjs              sayfalar → public/sprites/arena-seyirci/<sayfa>-<yon>.webp + data/sprite-esleme.json `seyirci`
//                                                + harita/belgeler/ARENA-SEYIRCI-KESIM.md (kare raporu)
//   node scripts/seyirci-kesim.mjs --onizleme   tribün poligonları kaynak görselin üstünde → tribün kaydının `onizleme` yolu
//   --kuru                                      dosya yazmaz, yalnız rapor
//   --sayfa a-arka[,b-on]                       bütün sayfalar incelenir (ortak hücre, eşleşme, rapor) ama yalnız bu atlaslar
//                                                yazılır; ortak hücre boyu eşlemedekinden farklı çıkarsa durur (öbür atlaslar uyumsuz kalırdı)
// Girdi data/seyirci.json `sayfalar` (4×8 macenta sayfa; satır = bir seyirci, kolon = tezahürat karesi, okuma sırası soldan sağa
// üstten alta). Izgara sayfadan sayılır (içerik sütun/satır kümeleri) ve veriyle karşılaştırılır; uymazsa sayfa kesilmez.
// Her kare `processSprite` ile temizlenir (macenta zemin, hale, kırpma); kırpma kutusu hücre içinde korunur, bir seyircinin dört
// karesinin birleşik kutusu çıktı hücresine ayak hizasında (alt orta) oturur. Bütün sayfalar aynı hücre boyunu paylaşır.
// Hatalı kare: boş, hücre kenarına değen (taşan/kesilmiş), satır ortancasından çok küçük/büyük, uyarılı.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { processSprite } from './sprite-ice.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const deger = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const VERI = 'data/seyirci.json';
const ESLEME = 'data/sprite-esleme.json';
const OUT = 'public/sprites/arena-seyirci';
const RAPOR = 'harita/belgeler/ARENA-SEYIRCI-KESIM.md';
/** Çıktı hücresinin yüksekliği (px); genişlik orantılı. */
const HUCRE_BOY = 96;

const magentish = (r, g, b) => r > 110 && b > 110 && Math.min(r, b) - g > 60;

/** true dizisinde `enAz` uzunluktan kısa olmayan, aralarında `bosluk`tan kısa boşluk olanları birleştiren kümeler: [[a, b], …]. */
export function kumeler(dolu, { bosluk = 12, enAz = 20 } = {}) {
  const out = [];
  let a = -1, son = -1;
  for (let i = 0; i < dolu.length; i++) {
    if (!dolu[i]) continue;
    if (a >= 0 && i - son > bosluk) { if (son - a + 1 >= enAz) out.push([a, son]); a = i; }
    if (a < 0) a = i;
    son = i;
  }
  if (a >= 0 && son - a + 1 >= enAz) out.push([a, son]);
  return out;
}

/** Sayfanın içerik ızgarası: içerik (macenta olmayan) piksel sütun/satır profillerinden kolon ve satır kümeleri. */
export function izgaraSay(data, W, H, kanal = 4) {
  const sut = new Uint32Array(W), sat = new Uint32Array(H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * kanal;
    if (!magentish(data[i], data[i + 1], data[i + 2])) { sut[x]++; sat[y]++; }
  }
  // JPG gürültüsü: birkaç piksellik içerik sayılmaz.
  const esik = 3;
  return { kolonlar: kumeler(Array.from(sut, (n) => n > esik)), satirlar: kumeler(Array.from(sat, (n) => n > esik)) };
}

const kimlik = (s) => `${s.sayfa}-${s.yon}`;
/** Ton histogramı dilim sayısı (+1 dilim: soluk/gri pikseller). */
const TON = 24;
const ortanca = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? 0; };

async function sayfaKes(sayfa) {
  const file = path.join(sayfa.kaynak, sayfa.dosya);
  if (!fs.existsSync(file)) return { sayfa, hata: `${file} yok` };
  const src = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = src.info;
  const iz = izgaraSay(src.data, W, H);
  const notlar = [];
  if (iz.kolonlar.length !== sayfa.kolon || iz.satirlar.length !== sayfa.satir) {
    return { sayfa, hata: `ızgara uymuyor: sayfada ${iz.kolonlar.length}×${iz.satirlar.length} içerik kümesi, veride ${sayfa.kolon}×${sayfa.satir}` };
  }
  if (sayfa.turler.length !== sayfa.satir) notlar.push(`tür listesi ${sayfa.turler.length}, satır ${sayfa.satir}`);
  const bg = [0, 1, 2].map((k) => {
    let t = 0;
    for (const [cx, cy] of [[0, 0], [W - 3, 0], [0, H - 3], [W - 3, H - 3]]) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) t += src.data[((cy + dy) * W + cx + dx) * 4 + k];
    return t / 36;
  });
  const cw = W / sayfa.kolon, ch = H / sayfa.satir;
  const kareler = [];
  for (let r = 0; r < sayfa.satir; r++) for (let c = 0; c < sayfa.kolon; c++) {
    const x = Math.round(c * cw), y = Math.round(r * ch);
    const w = Math.round((c + 1) * cw) - x, h = Math.round((r + 1) * ch) - y;
    const hucre = await sharp(src.data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x, top: y, width: w, height: h }).png().toBuffer();
    const k = { satir: r, kolon: c, no: r * sayfa.kolon + c + 1, hatalar: [] };
    try {
      const p = await processSprite(hucre, { size: 100000, bgColor: bg, strictHoles: true, minArea: 40, shadow: false });
      const alpha = await sharp(p.buffer).ensureAlpha().extractChannel(3).raw().toBuffer();
      k.alan = alpha.reduce((n, a) => n + (a > 0 ? 1 : 0), 0);
      // Ön ↔ arka eşleşmesi için öz: doygun piksellerin 24 dilimli ton histogramı + gri dilimi, silüet alanı ve boyu (hücreye oranla).
      const rgba = await sharp(p.buffer).ensureAlpha().raw().toBuffer();
      const ton = new Array(TON + 1).fill(0);
      for (let j = 0; j < rgba.length; j += 4) {
        if (rgba[j + 3] < 128) continue;
        const R = rgba[j] / 255, G = rgba[j + 1] / 255, B = rgba[j + 2] / 255;
        const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn;
        if (mx <= 0.2) continue;
        if (!mx || d / mx <= 0.25) { ton[TON]++; continue; }
        const h = mx === R ? ((G - B) / d + 6) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
        ton[Math.floor((h / 6) * TON) % TON]++;
      }
      k.oz = { ton, alan: k.alan / (w * h), boy: p.crop.height / h };
      k.buffer = p.buffer; k.crop = p.crop;
      const cr = p.crop;
      // processSprite 2 px pay bırakır: kenara 2 px'ten yakın içerik hücreden taşmış ya da kesilmiştir.
      if (cr.left <= 0 || cr.top <= 0 || cr.left + cr.width >= w || cr.top + cr.height >= h) k.hatalar.push('hücre kenarına değiyor (kesilmiş olabilir)');
      for (const u of p.warnings) if (!u.startsWith('kaynak hedeften küçük')) k.hatalar.push(u);
    } catch (e) { k.hatalar.push(`boş kare (${e.message})`); k.alan = 0; }
    kareler.push(k);
  }
  for (let r = 0; r < sayfa.satir; r++) {
    const satir = kareler.filter((k) => k.satir === r && k.alan > 0);
    const m = ortanca(satir.map((k) => k.alan));
    for (const k of satir) if (k.alan < m * 0.6 || k.alan > m * 1.6) k.hatalar.push(`alan sıra dışı (${k.alan} px, satır ortancası ${m})`);
  }
  return { sayfa, W, H, izgara: iz, kareler, notlar };
}

async function atlasYaz(sonuclar, kuru, yalniz) {
  const iyi = sonuclar.filter((s) => !s.hata);
  // Satır başına dört karenin birleşik kutusu (hücre koordinatı); bütün sayfaların en büyüğü ortak hücre boyu.
  let UW = 0, UH = 0;
  for (const s of iyi) for (let r = 0; r < s.sayfa.satir; r++) {
    const ks = s.kareler.filter((k) => k.satir === r && k.crop);
    if (!ks.length) continue;
    const u = { x0: Math.min(...ks.map((k) => k.crop.left)), y0: Math.min(...ks.map((k) => k.crop.top)), x1: Math.max(...ks.map((k) => k.crop.left + k.crop.width)), y1: Math.max(...ks.map((k) => k.crop.top + k.crop.height)) };
    s.birlesik = { ...(s.birlesik ?? {}), [r]: u };
    UW = Math.max(UW, u.x1 - u.x0); UH = Math.max(UH, u.y1 - u.y0);
  }
  const olcek = HUCRE_BOY / UH;
  const kw = Math.round(UW * olcek), kh = HUCRE_BOY;
  const atlaslar = {};
  if (!kuru) fs.mkdirSync(OUT, { recursive: true });
  for (const s of iyi) {
    const { kolon, satir } = s.sayfa;
    const parcalar = [];
    for (const k of s.kareler) {
      const u = s.birlesik?.[k.satir];
      if (!k.buffer || !u) continue;
      const ox = k.kolon * UW + Math.round((UW - (u.x1 - u.x0)) / 2) - u.x0;
      const oy = k.satir * UH + (UH - (u.y1 - u.y0)) - u.y0;
      parcalar.push({ input: k.buffer, left: ox + k.crop.left, top: oy + k.crop.top });
    }
    const tam = await sharp({ create: { width: kolon * UW, height: satir * UH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(parcalar).png().toBuffer();
    const buf = await sharp(tam).resize({ width: kolon * kw, height: satir * kh, fit: 'fill', kernel: 'lanczos3' }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toBuffer();
    if (!kuru && (!yalniz || yalniz.has(kimlik(s.sayfa)))) fs.writeFileSync(path.join(OUT, `${kimlik(s.sayfa)}.webp`), buf);
    s.bayt = buf.length;
    atlaslar[kimlik(s.sayfa)] = { dosya: `sprites/arena-seyirci/${kimlik(s.sayfa)}.webp`, sayfa: s.sayfa.sayfa, yon: s.sayfa.yon, kolon, satir, kare: [kw, kh], cinsiyet: s.sayfa.cinsiyet, turler: s.sayfa.turler };
  }
  return { atlaslar, kare: [kw, kh] };
}

/** İki satır özünün uzaklığı: ton histogramı (oransal) L1 + 3 × alan farkı + 2 × boy farkı. */
export function ozUzaklik(a, b) {
  const ta = a.ton.reduce((x, y) => x + y, 0) || 1, tb = b.ton.reduce((x, y) => x + y, 0) || 1;
  return a.ton.reduce((t, v, i) => t + Math.abs(v / ta - b.ton[i] / tb), 0) + 3 * Math.abs(a.alan - b.alan) + 2 * Math.abs(a.boy - b.boy);
}

/**
 * Ön ve arka sayfanın aynı satırı aynı karakter olmalı (veri sırası). Denetim: satır özleri (dört karenin toplamı) arasında toplam
 * uzaklığı en küçük bire bir eşleme (n ≤ 8: bütün sıralamalar). Dönen: eşleme dizisi (ön satır → arka satır, 0 tabanlı).
 */
export function onArkaEsles(onOz, arkaOz) {
  const n = onOz.length;
  const D = onOz.map((a) => arkaOz.map((b) => ozUzaklik(a, b)));
  if (n > 8) return D.map((row) => row.indexOf(Math.min(...row)));
  let en = null, enT = Infinity;
  const yol = [], kul = new Array(n).fill(false);
  const ara = (i, t) => {
    if (t >= enT) return;
    if (i === n) { en = [...yol]; enT = t; return; }
    for (let j = 0; j < n; j++) if (!kul[j]) { kul[j] = true; yol.push(j); ara(i + 1, t + D[i][j]); yol.pop(); kul[j] = false; }
  };
  ara(0, 0);
  return en;
}

const satirOzu = (s) => Array.from({ length: s.sayfa.satir }, (_, r) => {
  const ks = s.kareler.filter((k) => k.satir === r && k.oz);
  const ton = new Array(TON + 1).fill(0);
  for (const k of ks) k.oz.ton.forEach((v, i) => { ton[i] += v; });
  const n = ks.length || 1;
  return { ton, alan: ks.reduce((t, k) => t + k.oz.alan, 0) / n, boy: ks.reduce((t, k) => t + k.oz.boy, 0) / n };
});

function eslesmeSatirlari(sonuclar) {
  const L = [];
  for (const on of sonuclar.filter((s) => !s.hata && s.sayfa.yon === 'on')) {
    const arka = sonuclar.find((s) => !s.hata && s.sayfa.yon === 'arka' && s.sayfa.sayfa === on.sayfa.sayfa);
    if (!arka) { L.push(`- ${kimlik(on.sayfa)}: arka sayfa yok (arka tribün ön kareyi kullanır)`); continue; }
    const farkli = on.sayfa.turler.some((t, i) => arka.sayfa.turler[i] !== t) || on.sayfa.satir !== arka.sayfa.satir;
    const es = onArkaEsles(satirOzu(on), satirOzu(arka));
    const uymayan = es.map((j, i) => [i, j]).filter(([i, j]) => i !== j);
    L.push(`- ${kimlik(on.sayfa)} ↔ ${kimlik(arka.sayfa)}: veride satır sırası ${farkli ? 'FARKLI' : 'aynı'}; görsel denetim (ton histogramı + silüet, en iyi bire bir eşleme) ${uymayan.length ? `UYMUYOR: ${uymayan.map(([i, j]) => `ön ${i + 1} ↔ arka ${j + 1}`).join(', ')}` : `${es.length}/${es.length} satır kendi sırasıyla eşleşti`}`);
  }
  return L;
}

function raporYaz(sonuclar, kare) {
  const L = ['# ARENA-SEYIRCI kesim raporu', '', '`node scripts/seyirci-kesim.mjs` üretir; elle düzenlenmez. Sayfa başına ızgara sayımı ve hatalı kareler (boş, kenara değen, alanı satır ortancasından %40+ sapan).', '', `Çıktı hücresi ${kare[0]}×${kare[1]} px (kolon = kare, satır = seyirci).`, ''];
  L.push('| sayfa | boyut | ızgara (sayılan) | kare | hatalı | atlas |', '|---|---|---|---|---|---|');
  for (const s of sonuclar) {
    if (s.hata) { L.push(`| ${kimlik(s.sayfa)} | — | — | — | ${s.hata} | — |`); continue; }
    const hat = s.kareler.filter((k) => k.hatalar.length);
    L.push(`| ${kimlik(s.sayfa)} | ${s.W}×${s.H} | ${s.izgara.kolonlar.length}×${s.izgara.satirlar.length} | ${s.kareler.filter((k) => k.alan > 0).length}/${s.kareler.length} | ${hat.length} | ${(s.bayt / 1024).toFixed(0)} kB |`);
  }
  const hatali = sonuclar.flatMap((s) => (s.kareler ?? []).filter((k) => k.hatalar.length).map((k) => `- ${kimlik(s.sayfa)} kare ${k.no} (satır ${k.satir + 1} ${s.sayfa.turler[k.satir] ?? '?'}, kolon ${k.kolon + 1}): ${k.hatalar.join('; ')}`));
  L.push('', '## Ön ↔ arka eşleşmesi', '', ...eslesmeSatirlari(sonuclar));
  L.push('', '## Hatalı kareler', '', ...(hatali.length ? hatali : ['Yok.']));
  // Göz notları: otomatik denetimin yakalamadığı, elle bakılarak görülen farklar (`sayfalar[].notlar`).
  const goz = sonuclar.flatMap((s) => (s.sayfa.notlar ?? []).map((n) => `- ${kimlik(s.sayfa)}: ${n}`));
  L.push('', '## Göz notları', '', ...(goz.length ? goz : ['Yok.']), '');
  return L.join('\n');
}

/** Tribün önizlemesi: poligonlar (yeşil ön, mavi arka, sarı sola, mor sağa bakan) ve hariç alanlar (kırmızı) kaynak görselin üstünde, yarı boy. */
const RENK = { on: 'rgba(0,255,0,0.25)', arka: 'rgba(0,120,255,0.3)', sol: 'rgba(255,200,0,0.32)', sag: 'rgba(255,0,255,0.28)' };
async function onizleme(veri, kuru) {
  for (const [anahtar, t] of Object.entries(veri.tribunler)) {
    if (!fs.existsSync(t.gorsel)) { console.warn(`⚠ ${t.gorsel} yok; ${anahtar} önizlemesi atlandı`); continue; }
    const [W, H] = t.boyut;
    const nk = (ps) => ps.map(([x, y]) => `${x},${y}`).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${t.poligonlar.map((p) => `<polygon points="${nk(p.noktalar)}" fill="${RENK[p.bakis] ?? 'rgba(255,255,255,0.3)'}" stroke="#f00" stroke-width="4"/>`).join('')}${(t.haric ?? []).map((p) => `<polygon points="${nk(p.noktalar)}" fill="rgba(255,0,0,0.35)" stroke="#f00" stroke-width="3"/>`).join('')}</svg>`;
    const meta = await sharp(t.gorsel).metadata();
    if (meta.width !== W || meta.height !== H) console.warn(`⚠ ${anahtar}: görsel ${meta.width}×${meta.height}, veride ${W}×${H}`);
    const hedef = t.onizleme;
    const buf = await sharp(t.gorsel).composite([{ input: Buffer.from(svg) }]).png().toBuffer();
    const kucuk = await sharp(buf).resize({ width: Math.round(W / 2) }).png({ compressionLevel: 9, palette: true }).toBuffer();
    if (!kuru) fs.writeFileSync(hedef, kucuk);
    console.log(`${anahtar}: ${t.poligonlar.length} poligon, ${(t.haric ?? []).length} hariç → ${hedef}${t.kesin ? '' : ' (taslak, onay bekliyor)'}`);
  }
}

async function main() {
  const veri = JSON.parse(fs.readFileSync(VERI, 'utf8'));
  const kuru = flag('--kuru');
  if (flag('--onizleme')) { await onizleme(veri, kuru); return; }
  const sonuclar = [];
  for (const sayfa of veri.sayfalar) sonuclar.push(await sayfaKes(sayfa));
  for (const s of sonuclar) if (s.hata) console.warn(`⚠ ${kimlik(s.sayfa)}: ${s.hata}`);
  const yalniz = deger('--sayfa') ? new Set(deger('--sayfa').split(',')) : null;
  if (yalniz) {
    const bilinmeyen = [...yalniz].filter((id) => !veri.sayfalar.some((s) => kimlik(s) === id));
    if (bilinmeyen.length) throw new Error(`bilinmeyen sayfa: ${bilinmeyen.join(', ')}`);
    // Tek sayfa yeniden kesilirken öbür atlaslar diskte kalır: ortak hücre boyu değişmemeli (kuru çalıştırmayla önce sınanır).
    const eski = JSON.parse(fs.readFileSync(ESLEME, 'utf8')).seyirci?.atlaslar ?? {};
    const sinama = await atlasYaz(sonuclar, true);
    for (const [id, a] of Object.entries(eski)) if (!yalniz.has(id) && String(a.kare) !== String(sinama.kare)) throw new Error(`ortak hücre ${a.kare} → ${sinama.kare}: ${id} de yeniden kesilmeli (--sayfa olmadan çalıştır)`);
  }
  const { atlaslar, kare } = await atlasYaz(sonuclar, kuru, yalniz);
  const rapor = raporYaz(sonuclar, kare);
  console.log(rapor);
  if (kuru) return;
  // Kare kimlikleri <sayfa>-<yon>-<satir>-<kare> (1 tabanlı) → [atlas, satır, kolon] (0 tabanlı).
  const kareler = {};
  for (const [id, a] of Object.entries(atlaslar)) for (let r = 0; r < a.satir; r++) for (let c = 0; c < a.kolon; c++) kareler[`${id}-${r + 1}-${c + 1}`] = [id, r, c];
  const blok = { not: 'ARENA-SEYIRCI: node scripts/seyirci-kesim.mjs yazar (data/seyirci.json sayfalar). Atlas: kolon = tezahürat karesi, satır = karakter (turler sırası; ön ve arka sayfada aynı satır aynı karakter), kare = hücre px. kareler: <sayfa>-<yon>-<satir>-<kare> → [atlas, satır, kolon] (0 tabanlı).', atlaslar, kareler };
  // Eşleme dosyasının kalanı elle biçimli: yalnız son anahtar `seyirci` metin olarak yazılır (varsa değiştirilir); kısa diziler tek satır.
  const govde = JSON.stringify(blok, null, 2)
    .replace(/\[[^[\]{}]*\]/g, (m) => m.replace(/\s*\n\s*/g, ' ').replace('[ ', '[').replace(' ]', ']'))
    .replace(/\n/g, '\n  ');
  let metin = fs.readFileSync(ESLEME, 'utf8');
  const i = metin.indexOf(',\n  "seyirci": ');
  metin = `${i >= 0 ? metin.slice(0, i) : metin.replace(/\s*}\s*$/, '')},\n  "seyirci": ${govde}\n}\n`;
  JSON.parse(metin);
  fs.writeFileSync(ESLEME, metin);
  fs.writeFileSync(RAPOR, rapor);
}

if (process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) await main();
