// Düz zeminli (macenta, yeşil ya da nötr gri) çizimlerden zemin ayırma: tek çekirdek.
// BOSS-GORSEL-1'in scripts/boss-gorsel.mjs içindeki adımları buraya taşındı (EJDERHA-ICE-AKTAR); davranış aynı:
//   zemin dört köşeden ayrı ölçülür ve çift doğrusal karışımla yerel zemin; kenardan erişilen zemin benzeri bölge, iç boşluklar,
//   gölgeli kapalı boşluklar, yarı saydam kenarda dekontaminasyon ve kenar sızıntısı bastırma.
// Ek (EJDERHA-ICE-AKTAR, IBLIS-CUGGUL-KES): bağlı bileşen etiketleme ve çok figürlü sayfayı figürlere ayırma (`figurler`),
//   arka kanat/bacak mor tonunu gövdenin koyu rengine kaydırma (`morKaydir`), kare tuvale yerleştirip yazma (`kareYaz`).
import path from 'node:path';
import sharp from 'sharp';

function cornerColors(px, w, h) {
  const k = Math.max(6, Math.round(Math.min(w, h) * 0.02));
  const at = (x0, y0) => {
    const rs = [], gs = [], bs = [];
    for (let y = y0; y < y0 + k; y++) for (let x = x0; x < x0 + k; x++) { const i = (y * w + x) * 4; rs.push(px[i]); gs.push(px[i + 1]); bs.push(px[i + 2]); }
    const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    const c = [med(rs), med(gs), med(bs)];
    let v = 0; for (let j = 0; j < rs.length; j++) v += (rs[j] - c[0]) ** 2 + (gs[j] - c[1]) ** 2 + (bs[j] - c[2]) ** 2;
    return { c, sd: Math.sqrt(v / rs.length) };
  };
  return [at(0, 0), at(w - k, 0), at(0, h - k), at(w - k, h - k)];
}
export const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

/**
 * Zemini saydam yapar. `kaynak`: dosya yolu; `work`: işlem boyu (uzun kenar, en çok kaynak boyu); `icKip`: 'varsayilan' | 'yok' |
 * 'saf' | 'saf+ton' (boss-gorsel ANA_IC); `koseler`: köşe ölçüm penceresi (oran; yoksa %2). Döner: { px (RGBA), w, h, meta, cs, noise,
 * T0, T1, dist, holes, edge, leak }.
 */
export async function zeminAyir(kaynak, { work = 1024, icKip = 'varsayilan', safT = 48, safMin = 40, zeminModel = 'kose', holeMin, esik } = {}) { // zeminModel: kose | satir | izgara; holeMin (KESIM-VE-EKLEME): iç boşluk alt sınırı (px; yoksa eski kural); esik (KUL-KESIM): [tam zemin, tam opak] uzaklığı (yoksa eski kural)
  const meta = await sharp(kaynak).metadata();
  const scale = Math.min(1, work / Math.max(meta.width, meta.height));
  const w = Math.round(meta.width * scale), h = Math.round(meta.height * scale);
  const { data: rgb } = await sharp(kaynak).removeAlpha().resize(w, h).raw().toBuffer({ resolveWithObject: true });
  const px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { px[i * 4] = rgb[i * 3]; px[i * 4 + 1] = rgb[i * 3 + 1]; px[i * 4 + 2] = rgb[i * 3 + 2]; px[i * 4 + 3] = 255; }
  const cs = cornerColors(px, w, h);
  const [tl, tr, bl, br] = cs.map((x) => x.c);
  const noise = Math.max(...cs.map((x) => x.sd));
  // `zeminModel: 'satir'` (EJDERHA-ICE-AKTAR, dragon-gamma-yavru): zemin yukarıdan aşağı doğrusal değil (üstte koyu geçiş): her satırın
  // zemini sol ve sağ kenar şeritlerinin medyanından (±12 satır yumuşatma), satır içinde doğrusal. Varsayılan dört köşe modeli aynı.
  let satir = null;
  if (zeminModel === 'satir') {
    const k = Math.max(6, Math.round(w * 0.015));
    const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    const kenar = (x0) => Array.from({ length: h }, (_, y) => [0, 1, 2].map((c) => { const a = []; for (let x = x0; x < x0 + k; x++) a.push(px[(y * w + x) * 4 + c]); return med(a); }));
    const yum = (arr) => arr.map((_, y) => [0, 1, 2].map((c) => { const a = []; for (let d = -12; d <= 12; d++) { const q = arr[Math.max(0, Math.min(h - 1, y + d))]; a.push(q[c]); } return med(a); }));
    satir = { L: yum(kenar(0)), R: yum(kenar(w - k)) };
  }
  // `zeminModel: 'izgara'`: vinyetli nötr zemin (dragon-gamma-yavru: üst kenar koyu, ortası açık). Zemin 24×24 ızgarada, nötr ve orta
  // parlaklıktaki (kroma < 12, 30 < L < 140) piksellerin ortalamasından; örneksiz hücre komşulardan doldurulur; hücreler arası çift doğrusal.
  let izg = null;
  if (zeminModel === 'izgara') {
    const N = 24, sum = new Float64Array(N * N * 3), cnt = new Float64Array(N * N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; const r = px[i], g = px[i + 1], b = px[i + 2];
      const L = 0.299 * r + 0.587 * g + 0.114 * b; if (Math.max(r, g, b) - Math.min(r, g, b) >= 12 || L <= 30 || L >= 140) continue;
      const c = Math.min(N - 1, (y * N / h) | 0) * N + Math.min(N - 1, (x * N / w) | 0); sum[c * 3] += r; sum[c * 3 + 1] += g; sum[c * 3 + 2] += b; cnt[c]++; }
    const g = Array.from({ length: N * N }, (_, c) => (cnt[c] > 20 ? [sum[c * 3] / cnt[c], sum[c * 3 + 1] / cnt[c], sum[c * 3 + 2] / cnt[c]] : null));
    for (let it = 0; it < N * 2 && g.some((v) => !v); it++) { const prev = g.map((v) => v && [...v]);
      for (let c = 0; c < N * N; c++) { if (prev[c]) continue; const cx = c % N, cy = (c / N) | 0; const ns = [];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && prev[ny * N + nx]) ns.push(prev[ny * N + nx]); }
        if (ns.length) g[c] = [0, 1, 2].map((k) => ns.reduce((a, v) => a + v[k], 0) / ns.length); } }
    izg = { N, g };
  }
  const bgAt = izg ? (x, y, out) => { const { N, g } = izg; const fx = Math.max(0, Math.min(N - 1.001, x * N / w - 0.5)), fy = Math.max(0, Math.min(N - 1.001, y * N / h - 0.5));
      const x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0; const a = g[y0 * N + x0], b = g[y0 * N + x0 + 1], c = g[(y0 + 1) * N + x0], d = g[(y0 + 1) * N + x0 + 1];
      for (let k = 0; k < 3; k++) out[k] = (a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v; return out; }
    : satir ? (x, y, out) => { const u = x / (w - 1); for (let c = 0; c < 3; c++) out[c] = satir.L[y][c] * (1 - u) + satir.R[y][c] * u; return out; }
    : (x, y, out) => {
      const u = x / (w - 1), v = y / (h - 1);
      for (let c = 0; c < 3; c++) out[c] = (tl[c] * (1 - u) + tr[c] * u) * (1 - v) + (bl[c] * (1 - u) + br[c] * u) * v;
      return out;
    };
  // Nötr (gri) zemin (GORSEL-MUCEVHER-EJDERHA): gövdenin gri/koyu tonları zemine yakın; geniş eşik gövdeyi ve koyu konturu yer.
  // Düz, gürültüsüz gri zeminde dar eşik (kontur bariyer kalır) ve iç boşlukta büyük bileşen şartı. Renkli zemin aynı.
  const cMean = [0, 1, 2].map((c) => (tl[c] + tr[c] + bl[c] + br[c]) / 4);
  const notr = Math.max(...cMean) - Math.min(...cMean) < 24;
  const T0 = esik?.[0] ?? (notr ? Math.max(10, noise * 4) : Math.max(28, noise * 2.5)), T1 = esik?.[1] ?? T0 + (notr ? 35 : 55); // tam zemin < T0 ≤ geçiş < T1 ≤ tam opak
  const HOLE_MIN = holeMin ?? (notr ? Math.max(150, Math.round(w * h * 0.0005)) : 12);
  const dist = new Float32Array(w * h);
  const B = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    bgAt(x, y, B); const i = (y * w + x) * 4;
    dist[y * w + x] = Math.hypot(px[i] - B[0], px[i + 1] - B[1], px[i + 2] - B[2]);
  }
  // Kenardan erişilen zemin benzeri bölge (d < T1), 4 komşu taşma.
  const outside = new Uint8Array(w * h);
  const stack = [];
  const seed = (x, y) => { const j = y * w + x; if (!outside[j] && dist[j] < T1) { outside[j] = 1; stack.push(j); } };
  for (let x = 0; x < w; x++) { seed(x, 0); seed(x, h - 1); }
  for (let y = 0; y < h; y++) { seed(0, y); seed(w - 1, y); }
  while (stack.length) {
    const j = stack.pop(); const x = j % w, y = (j / w) | 0;
    if (x > 0) seed(x - 1, y); if (x < w - 1) seed(x + 1, y); if (y > 0) seed(x, y - 1); if (y < h - 1) seed(x, y + 1);
  }
  // İç boşluklar: zemine çok yakın (d < T0) ve en az 0,05 % alan kaplayan bileşenler de zemin.
  // BOSS-IMZA-GORSEL: `yok` kipinde iç boşluk yok; `saf` kipinde ölçüt saf macentaya uzaklık (< SAF_T).
  const saf = new Float32Array(w * h);
  for (let j = 0; j < w * h; j++) saf[j] = Math.hypot(px[j * 4] - 255, px[j * 4 + 1], px[j * 4 + 2] - 255);
  const safKip = icKip === 'saf' || icKip === 'saf+ton';
  const icZemin = (j) => (safKip ? saf[j] < safT : dist[j] < T0);
  const seen = new Uint8Array(w * h); let holes = 0;
  for (let j0 = 0; j0 < w * h; j0++) {
    if (icKip === 'yok') break;
    if (outside[j0] || seen[j0] || !icZemin(j0)) continue;
    const comp = []; const st = [j0]; seen[j0] = 1;
    while (st.length) { const j = st.pop(); comp.push(j); const x = j % w, y = (j / w) | 0;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (!seen[k] && !outside[k] && icZemin(k)) { seen[k] = 1; st.push(k); } } }
    // Zemine çok yakın (d < T0) kapalı boşluk (kaburga arası, kristaller arası): HOLE_MIN'den (renkli zeminde 12 px) büyükse zemin; çevresindeki
    // geçiş pikselleri (d < T1) de zemine taşar.
    if (comp.length >= (safKip ? safMin : HOLE_MIN)) { holes++; for (const j of comp) { outside[j] = 1; stack.push(j); } }
  }
  while (stack.length) {
    const j = stack.pop(); const x = j % w, y = (j / w) | 0;
    if (x > 0) seed(x - 1, y); if (x < w - 1) seed(x + 1, y); if (y > 0) seed(x, y - 1); if (y < h - 1) seed(x, y + 1);
  }
  // Gölgeli kapalı boşluklar (kaburga arası koyu macenta gibi): zeminin tonunda, doygun (macentada min(R,B) − G > 80, |R − B| < 70)
  // ve 12 px'ten büyük kapalı bileşen saydam; çevresindeki daha az doygun geçiş (> 50) tona göre yarı saydam. Pembe ama doygun
  // olmayan çizim renkleri (hidra kuyruğu tonları) bu ölçüte girmez.
  const bgM = [0, 1, 2].map((c) => (tl[c] + tr[c] + bl[c] + br[c]) / 4);
  const KH = [0, 1, 2].filter((c) => bgM[c] > 128), OH = [0, 1, 2].filter((c) => bgM[c] <= 128);
  // BOSS-IMZA-GORSEL: `saf+ton` kipinde (Mora) eşikler sıkı: tohum > 120, büyüme > 90, |R − B| < 40, tam saydam ≥ 130.
  const TON = icKip === 'saf+ton' ? { tohum: 120, buyume: 90, fark: 40, tam: 130 } : { tohum: 80, buyume: 50, fark: 70, tam: 90 };
  const hueSpill = (j) => { const i = j * 4; if (!KH.length || !OH.length) return 0; const ks = KH.map((c) => px[i + c]);
    return (Math.max(...ks) - Math.min(...ks) < TON.fark) ? Math.min(...ks) - Math.max(...OH.map((c) => px[i + c])) : 0; };
  const shade = new Float32Array(w * h).fill(-1);
  const seen2 = new Uint8Array(w * h); let shadeHoles = 0;
  for (let j0 = 0; j0 < w * h; j0++) {
    if (icKip === 'saf' || icKip === 'yok') break;
    if (outside[j0] || seen2[j0] || hueSpill(j0) <= TON.tohum) continue;
    const comp = []; const st = [j0]; seen2[j0] = 1;
    while (st.length) { const j = st.pop(); comp.push(j); const x = j % w, y = (j / w) | 0;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (!seen2[k] && !outside[k] && hueSpill(k) > TON.buyume) { seen2[k] = 1; st.push(k); } } }
    // İnce halka (çizgi ile zemin arasındaki koyu macenta kenar) değil, geniş gölgeli boşluk olmalı: 3×3 komşuluğunun hepsi
    // doygun olan "çekirdek" piksel en az 15.
    let core = 0;
    for (const j of comp) {
      const x = j % w, y = (j / w) | 0; if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || hueSpill(j) <= TON.tohum) continue;
      let all = true; for (let dy = -1; dy <= 1 && all; dy++) for (let dx = -1; dx <= 1; dx++) if (hueSpill((y + dy) * w + x + dx) <= TON.buyume) { all = false; break; }
      if (all) core++;
    }
    if (core < 15) continue;
    shadeHoles++;
    for (const j of comp) { const sp = hueSpill(j); shade[j] = sp >= TON.tam ? 0 : 1 - (sp - TON.buyume) / (TON.tam - TON.buyume); }
  }
  for (let j = 0; j < w * h; j++) if (shade[j] >= 0) { const i = j * 4; px[i + 3] = Math.round(255 * shade[j]); }
  holes += shadeHoles;
  // Saydamlık + dekontaminasyon.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, i = j * 4;
    if (!outside[j]) continue;
    const d = dist[j];
    const a = d <= T0 ? 0 : d >= T1 ? 1 : (d - T0) / (T1 - T0);
    if (a <= 0) { px[i + 3] = 0; continue; }
    bgAt(x, y, B);
    for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(255, (px[i + c] - (1 - a) * B[c]) / a));
    px[i + 3] = Math.round(a * 255);
  }
  // Kenar renk sızıntısı (despill): saydama 3 px yakın piksellerde zeminin baskın kanallarının fazlası bastırılır (macenta zeminde
  // min(R,B) − G, yeşil zeminde G − max(R,B)). Erozyon yok; çizgi kalınlığı aynı. İç renkler (kenardan uzak) dokunulmaz.
  const K = KH, O = OH;
  const spillOf = (i) => (K.length && O.length ? Math.min(...K.map((c) => px[i + c])) - Math.max(...O.map((c) => px[i + c])) : 0);
  const band = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (px[(y * w + x) * 4 + 3] >= 128) continue;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h) band[ny * w + nx] = 1; }
  }
  let leak = 0, edge = 0;
  for (let j = 0; j < w * h; j++) {
    const i = j * 4;
    if (!band[j] || px[i + 3] === 0) continue;
    edge++;
    const sp = spillOf(i);
    if (sp > 0) { for (const c of K) px[i + c] = Math.max(0, px[i + c] - sp); }
    if (spillOf(i) > 30) leak++;
  }
  return { px, w, h, meta, cs, noise, T0, T1, dist, holes, edge, leak, notr, zemin: cMean };
}

/** Bağlı bileşenler (8 komşu, alfa ≥ esik). Döner: { lab (Int32Array, −1 = boş), comps: [{ n, x0, y0, x1, y1, cx, cy, px: number[] }] }. */
export function bilesenler(px, w, h, esik = 24) {
  const lab = new Int32Array(w * h).fill(-1); const comps = [];
  for (let j0 = 0; j0 < w * h; j0++) {
    if (lab[j0] >= 0 || px[j0 * 4 + 3] < esik) continue;
    const list = []; const st = [j0]; lab[j0] = comps.length;
    let x0 = w, y0 = h, x1 = 0, y1 = 0, sx = 0, sy = 0;
    while (st.length) { const j = st.pop(); list.push(j); const x = j % w, y = (j / w) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; sx += x; sy += y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (lab[k] < 0 && px[k * 4 + 3] >= esik) { lab[k] = comps.length; st.push(k); } } }
    comps.push({ n: list.length, x0, y0, x1, y1, cx: sx / list.length, cy: sy / list.length, px: list });
  }
  return { lab, comps };
}

/**
 * Sayfayı figürlere ayırır: en büyük `adet` bileşen figürün gövdesi. Diğer bileşenler en yakın gövdeye bağlanır, yalnız kutusu
 * gövdenin kutusunun (pay `pay` px) içinde kalıyorsa (kopuk pençe, diken); kutunun dışına taşan kopuk parça (ağızdan çıkan şimşek,
 * sıçrama, parıltı yıldızı) atılır. Döner: figürler [{ govde, parcalar: comp[], atilan: comp[] }] ve atılan toplam piksel.
 * `sirala`: 'izgara2x2' (sol üst, sağ üst, sol alt, sağ alt; merkezden) ya da 'soldanSaga'.
 */
export function figurler(comps, w, h, adet, { pay = 2, sirala = 'izgara2x2', tutAlan = 0 } = {}) {
  const sorted = comps.map((c, i) => ({ ...c, i })).sort((a, b) => b.n - a.n);
  const govdeler = sorted.slice(0, adet);
  const figs = govdeler.map((g) => ({ govde: g, parcalar: [g], atilan: [] }));
  const icinde = (c, g) => c.x0 >= g.x0 - pay && c.y0 >= g.y0 - pay && c.x1 <= g.x1 + pay && c.y1 <= g.y1 + pay;
  const uzak = (c, g) => Math.max(0, g.x0 - c.x1, c.x0 - g.x1) + Math.max(0, g.y0 - c.y1, c.y0 - g.y1);
  let atilanPx = 0; const atilanlar = [];
  for (const c of sorted.slice(adet)) {
    const f = figs.reduce((best, f) => (uzak(c, f.govde) < uzak(c, best.govde) ? f : best), figs[0]);
    if (icinde(c, f.govde) || (tutAlan && c.n >= tutAlan && uzak(c, f.govde) <= pay * 3)) f.parcalar.push(c);
    else { f.atilan.push(c); atilanPx += c.n; atilanlar.push(c); }
  }
  if (sirala === 'izgara2x2') {
    const at = (f) => (f.govde.cy > h / 2 ? 2 : 0) + (f.govde.cx > w / 2 ? 1 : 0);
    figs.sort((a, b) => at(a) - at(b));
    const yer = figs.map(at);
    if (new Set(yer).size !== figs.length) throw new Error(`figürler 2×2 ızgaraya oturmuyor: ${yer.join(',')}`);
  } else figs.sort((a, b) => a.govde.cx - b.govde.cx);
  return { figs, atilanPx, atilanlar };
}

/** Figürün piksellerinden yalnız onu içeren RGBA tampon (tam sayfa boyunda; diğer her şey saydam). */
export function figurTampon(px, w, h, fig) {
  const out = new Uint8ClampedArray(w * h * 4);
  for (const c of fig.parcalar) for (const j of c.px) { const i = j * 4; out[i] = px[i]; out[i + 1] = px[i + 1]; out[i + 2] = px[i + 2]; out[i + 3] = px[i + 3]; }
  // Bileşen eşiğinin altındaki (alfa < 24) yumuşak kenar pikselleri: figür piksellerine komşuysa eklenir.
  for (const c of fig.parcalar) for (const j of c.px) { const x = j % w, y = (j / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const k = (ny * w + nx) * 4; if (out[k + 3] === 0 && px[k + 3] > 0) { out[k] = px[k]; out[k + 1] = px[k + 1]; out[k + 2] = px[k + 2]; out[k + 3] = px[k + 3]; } } }
  return out;
}

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
/** Macenta tonu ölçüsü: min(R,B) − G − |R − B| / 2 (mor/macenta pozitif). */
export const morluk = (r, g, b) => Math.min(r, b) - g - Math.abs(r - b) / 2;

function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, ss = 0;
  if (mx !== mn) { const d = mx - mn; ss = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
  return [hh, ss, l];
}
function hsl2rgb(hh, ss, l) {
  const q = l < 0.5 ? l * (1 + ss) : l + ss - l * ss, p = 2 * l - q, k = hh / 360;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(k + 1 / 3) * 255, f(k) * 255, f(k - 1 / 3) * 255];
}
const acı = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

/**
 * Arka kanat/bacak morluğu: çizimde arka uzuvlar macenta zeminle karışmış gibi morumsu. Gövdenin koyu rengi = macentadan uzak
 * (ton macentaya ≥ 70°, ya da B < G) opak piksellerin parlaklıkta %15–%40 dilimi medyanı. Tonu, gövde tonundan macentaya (300°)
 * giden kısa yayın üstünde olan ve B ≥ G (macenta katkısı) pikseller, yaydaki konumu t (0 gövde, 1 macenta) 0,22'den 0,45'e yumuşak
 * geçişle gövde tonuna döndürülür; doygunluk gövdeninkiyle sınırlanır, parlaklık %92 (arka yüz biraz gölgede). Gövde neredeyse
 * doygunsuzsa (siyah, beyaz, gümüş) mor yalnız doygunsuzlaştırılır. Yay 150°'den uzunsa (yeşil gibi) dokunulmaz.
 * `koru(i)` true dönen piksele dokunulmaz. Döner: { koyu, ton, degisen }.
 */
export function morKaydir(px, w, h, { koru, t0 = 0.22, t1 = 0.45 } = {}) {
  const govde = [];
  for (let j = 0; j < w * h; j++) { const i = j * 4; if (px[i + 3] < 250) continue;
    const [hh, ss] = rgb2hsl(px[i], px[i + 1], px[i + 2]);
    if (px[i + 2] >= px[i + 1] && ss > 0.08 && acı(hh, 300) < 70) continue; govde.push(j); }
  govde.sort((a, b) => lum(px[a * 4], px[a * 4 + 1], px[a * 4 + 2]) - lum(px[b * 4], px[b * 4 + 1], px[b * 4 + 2]));
  const dilim = govde.slice(Math.floor(govde.length * 0.15), Math.max(Math.floor(govde.length * 0.15) + 1, Math.floor(govde.length * 0.4)));
  const med = (c) => { const a = dilim.map((j) => px[j * 4 + c]).sort((p, q) => p - q); return a[a.length >> 1] ?? 60; };
  const koyu = [med(0), med(1), med(2)];
  const [Hb, Sb] = rgb2hsl(...koyu);
  const notr = Sb < 0.15;
  const yay = acı(Hb, 300);
  let degisen = 0;
  if (!notr && yay > 150) return { koyu, ton: Hb, degisen };
  for (let j = 0; j < w * h; j++) {
    const i = j * 4; if (px[i + 3] === 0) continue;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (b < g) continue;
    const [hh, ss, l] = rgb2hsl(r, g, b);
    if (ss < 0.06) continue;
    let t;
    if (notr) { const dm = acı(hh, 300); if (dm > 60) continue; t = 1 - dm / 60; }
    else { const db = acı(hh, Hb), dm = acı(hh, 300); if (Math.abs(db + dm - yay) > 2) continue; t = db / yay; }
    const wgt = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    if (wgt <= 0) continue;
    if (koru && koru(i, j)) continue;
    const yeni = notr ? hsl2rgb(hh, Math.min(ss, Sb), l * 0.92) : hsl2rgb(Hb, Math.min(ss, Sb * 1.05), l * 0.92);
    for (let c = 0; c < 3; c++) px[i + c] = Math.round(px[i + c] * (1 - wgt) + yeni[c] * wgt);
    degisen++;
  }
  return { koyu, ton: Math.round(Hb), degisen };
}

/** Saydam olmayan alanın kutusu (alfa > 8), `pad` payla. */
export function kutu(px, w, h, pad = 4) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  return { x0: Math.max(0, x0 - pad), y0: Math.max(0, y0 - pad), x1: Math.min(w - 1, x1 + pad), y1: Math.min(h - 1, y1 + pad) };
}

/** RGBA tamponu kutuya kırpar; `olcek` ile küçültür (sayfa içi ortak ölçek için), sharp nesnesi döner. */
export function kirp(px, w, h, k) {
  return sharp(Buffer.from(px.buffer, px.byteOffset, px.byteLength), { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: k.x0, top: k.y0, width: k.x1 - k.x0 + 1, height: k.y1 - k.y0 + 1 });
}

/**
 * Kare tuvale yerleştirip WebP: figür kutuya sığar (en uzun kenar `kenar · doluluk`), yatayda ortalanır, ayak tabana yakın (alt pay
 * `altPay`). Döner: Buffer.
 */
export async function kareWebp(img, cw, ch, kenar, { doluluk = 0.96, altPay = 0.03, ayna = false, sil = [] } = {}) {
  const k = (kenar * doluluk) / Math.max(cw, ch);
  const ow = Math.max(1, Math.round(cw * k)), oh = Math.max(1, Math.round(ch * k));
  let r = img.resize(ow, oh, { kernel: 'lanczos3' }); if (ayna) r = r.flop();
  const buf = await r.png().toBuffer();
  const top = Math.max(0, Math.round(kenar - oh - kenar * altPay));
  const kare = sharp({ create: { width: kenar, height: kenar, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: buf, left: Math.round((kenar - ow) / 2), top }]);
  if (!sil.length) return kare.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  // `sil`: jeton koordinatında (0–1) elle ölçülmüş kutular; içleri saydam (ağız önündeki kopuk efekt), kenarda 2 px yumuşak.
  const { data } = await sharp(await kare.png().toBuffer()).raw().toBuffer({ resolveWithObject: true });
  for (const [x0, y0, x1, y1] of sil) {
    const X0 = x0 * kenar, Y0 = y0 * kenar, X1 = x1 * kenar, Y1 = y1 * kenar;
    for (let y = Math.max(0, Math.floor(Y0) - 2); y < Math.min(kenar, Math.ceil(Y1) + 2); y++) for (let x = Math.max(0, Math.floor(X0) - 2); x < Math.min(kenar, Math.ceil(X1) + 2); x++) {
      const d = Math.max(X0 - x, x - X1, Y0 - y, y - Y1); const f = d <= 0 ? 0 : Math.min(1, d / 2);
      data[(y * kenar + x) * 4 + 3] = Math.round(data[(y * kenar + x) * 4 + 3] * f);
    }
  }
  return sharp(data, { raw: { width: kenar, height: kenar, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
}

export const dosyaAdi = (p) => path.basename(p).replace(/\.[^.]+$/, '');

/** Kare yapı öğesiyle genişletme (r yarıçap), ikili maske. */
function genislet(m, w, h, r) {
  const tmp = new Uint8Array(w * h), out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { let n = 0; const o = y * w;
    for (let x = 0; x < Math.min(w, r); x++) n += m[o + x];
    for (let x = 0; x < w; x++) { if (x + r < w) n += m[o + x + r]; if (x - r - 1 >= 0) n -= m[o + x - r - 1]; tmp[o + x] = n > 0 ? 1 : 0; } }
  for (let x = 0; x < w; x++) { let n = 0;
    for (let y = 0; y < Math.min(h, r); y++) n += tmp[y * w + x];
    for (let y = 0; y < h; y++) { if (y + r < h) n += tmp[(y + r) * w + x]; if (y - r - 1 >= 0) n -= tmp[(y - r - 1) * w + x]; out[y * w + x] = n > 0 ? 1 : 0; } }
  return out;
}
/** Morfolojik kapama (genişlet, sonra daralt): gövde dışındaki boşlukları r'ye kadar kapatır, dış konturu korur. */
export function kapama(m, w, h, r) {
  const d = genislet(m, w, h, r);
  const inv = new Uint8Array(w * h); for (let j = 0; j < w * h; j++) inv[j] = d[j] ? 0 : 1;
  const e = genislet(inv, w, h, r); const out = new Uint8Array(w * h); for (let j = 0; j < w * h; j++) out[j] = e[j] ? 0 : 1;
  return out;
}

/**
 * Gövdenin dışına taşan efekti siler (ağız şimşeği, parıltı halesi, çizilmiş zemin gölgesi): `renk(r,g,b,a)` true dönen opak
 * pikseller efekt sayılır; gövde = opak ve efekt olmayan pikseller, `r` px morfolojik kapamayla; kapalı gövdenin dışında kalan efekt
 * pikselleri saydam olur. `alan` [x0,y0,x1,y1] (0–1) verilirse yalnız o kutuda. Kenarda 1 px yumuşatma. Döner: silinen piksel sayısı.
 */
export function efektSil(px, w, h, { renk, r = 6, alan } = {}) {
  const ef = new Uint8Array(w * h), govde = new Uint8Array(w * h);
  for (let j = 0; j < w * h; j++) { const i = j * 4; if (px[i + 3] < 24) continue; if (renk(px[i], px[i + 1], px[i + 2], px[i + 3])) ef[j] = 1; else govde[j] = 1; }
  const kapali = kapama(govde, w, h, r);
  const [ax0, ay0, ax1, ay1] = alan ? [alan[0] * w, alan[1] * h, alan[2] * w, alan[3] * h] : [0, 0, w, h];
  let n = 0; const sil = new Uint8Array(w * h);
  for (let y = Math.max(0, Math.floor(ay0)); y < Math.min(h, Math.ceil(ay1)); y++) for (let x = Math.max(0, Math.floor(ax0)); x < Math.min(w, Math.ceil(ax1)); x++) {
    const j = y * w + x; if (ef[j] && !kapali[j]) { sil[j] = 1; n++; }
  }
  // Yalnız dış zemine (kenardan erişilen saydam alan) aday pikseller üzerinden bağlı olanlar: gövdenin içine kapanmış efekt (boyun
  // üstündeki mor alev) silinmez, delik açılmaz.
  const dis = new Uint8Array(w * h); const st = [];
  const tohum = (j) => { if (!dis[j] && px[j * 4 + 3] < 24 && !ef[j]) { dis[j] = 1; st.push(j); } };
  for (let x = 0; x < w; x++) { tohum(x); tohum((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { tohum(y * w); tohum(y * w + w - 1); }
  while (st.length) { const j = st.pop(); const x = j % w, y = (j / w) | 0;
    for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1]) {
      if (k < 0 || dis[k]) continue; if (px[k * 4 + 3] < 24 && !ef[k]) { dis[k] = 1; st.push(k); } else if (sil[k]) { dis[k] = 2; st.push(k); } } }
  n = 0; for (let j = 0; j < w * h; j++) { if (sil[j] && dis[j] !== 2) sil[j] = 0; if (sil[j]) n++; }
  for (let j = 0; j < w * h; j++) if (sil[j]) px[j * 4 + 3] = 0;
  // Silinen bölgeye bitişik, yarı saydam kalan efekt pikselleri (hale kuyruğu): alfa yarıya.
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const j = y * w + x; if (sil[j] || !ef[j] || kapali[j]) continue;
    if (sil[j - 1] || sil[j + 1] || sil[j - w] || sil[j + w]) px[j * 4 + 3] = px[j * 4 + 3] >> 1; }
  return n;
}

/** Kopuk küçük parçaları siler: en büyük bileşen dışında alanı `oran`dan küçük olanlar (yıldız, kıvılcım). Döner: silinen parça. */
export function kopukSil(px, w, h, oran = 0.0005) {
  const { comps } = bilesenler(px, w, h);
  const enB = Math.max(...comps.map((c) => c.n)); let n = 0;
  for (const c of comps) if (c.n !== enB && c.n < w * h * oran) { n++; for (const j of c.px) px[j * 4 + 3] = 0; }
  return n;
}

/**
 * Düz nötr zeminde koyu konturlu, ışıltılı çizim (KESIM-MELEK-NUR): `zeminAyir`ın geniş geçiş bandı (d < T1) açık zeminde beyaz tüyün
 * içine sızar ve ışıltıyı yarı opak bırakır. Burada zemin kontura kadar dar eşikle (`esik`) taşar; üç bölge ayrılır:
 *   zemin → saydam; ışıltı (yumuşak geçişli, `hale` daireleri içinde ya da `hale: 'hepsi'`) → renk → alfa ayrıştırması (zemin payı tam
 *   çıkar: gri saçak kalmaz); yer gölgesi (`golge` [x0,y0,x1,y1] kutusunda nötr, zeminden koyu, yumuşak) → saydam.
 * Kapalı boşluk (halka içi, kol-kanat arası) yalnız `tohum` noktalarından açılır: beyaz zırh/tüy yüzeyi açık zeminle aynı renkte olduğundan
 * otomatik delik arama gövdeyi deler.
 * Kontur kenarı (2 px): alfa = yerel zemine uzaklık / komşu kontur çekirdeğinin uzaklığı, renkten zemin payı çıkar. Koordinatlar 0–1.
 * Döner: { px, w, h, zemin, bosTohum, haleYari } (bosTohum: figüre denk gelen tohum sayısı; haleYari: alfa ≥ 24 ışıltı pikseli).
 */
export async function konturAyir(kaynak, { esik = 10, egim = 7, hale = [], tohum = [], golge = null } = {}) {
  const { data: d, info: { width: w, height: h } } = await sharp(kaynak).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = w * h, px = new Uint8ClampedArray(N * 4);
  const orn = [[], [], []];
  for (let x = 0; x < w; x += 3) for (const y of [3, h - 4]) for (let c = 0; c < 3; c++) orn[c].push(d[(y * w + x) * 3 + c]);
  for (let y = 0; y < h; y += 3) for (const x of [3, w - 4]) for (let c = 0; c < 3; c++) orn[c].push(d[(y * w + x) * 3 + c]);
  const B = orn.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
  const { data: yum } = await sharp(kaynak).removeAlpha().blur(1).raw().toBuffer({ resolveWithObject: true });
  const dist = new Float32Array(N), eg = new Float32Array(N);
  for (let j = 0; j < N; j++) dist[j] = Math.hypot(yum[j * 3] - B[0], yum[j * 3 + 1] - B[1], yum[j * 3 + 2] - B[2]);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 3; let m = 0;
    for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(yum[i + 3 + c] - yum[i - 3 + c]), Math.abs(yum[i + w * 3 + c] - yum[i - w * 3 + c])); eg[y * w + x] = m; }
  const haleIci = hale === 'hepsi' ? () => true : (x, y) => hale.some(([cx, cy, r]) => Math.hypot(x / w - cx, y / h - cy) < r);
  const golgeIci = (x, y) => golge && x >= golge[0] * w && x <= golge[2] * w && y >= golge[1] * h && y <= golge[3] * h;
  const Lb = lum(...B);
  // 0 figür, 1 zemin, 2 ışıltı, 3 gölge
  const s = new Uint8Array(N), st = [];
  const sinif = (j) => {
    if (dist[j] < esik) return 1;
    const i = j * 3, x = j % w, y = (j / w) | 0, r = yum[i], g = yum[i + 1], b = yum[i + 2], L = lum(r, g, b);
    const kr = Math.max(r, g, b) - Math.min(r, g, b);
    if (golgeIci(x, y) && L < Lb && (Lb > 128 ? L > Lb * 0.52 && kr < 22 : L > Lb * 0.35 && kr < 14 && eg[j] < egim * 2)) return 3; // açık zeminde gölge koyu kontura kadar
    if (eg[j] >= egim) return 0;
    if (haleIci(x, y) && Math.max(r - B[0], g - B[1], b - B[2]) > 3) return 2;
    return 0;
  };
  const ek = (j) => { if (!s[j]) { const k = sinif(j); if (k) { s[j] = k; st.push(j); } } };
  const yay = () => { while (st.length) { const j = st.pop(), x = j % w; if (x > 0) ek(j - 1); if (x < w - 1) ek(j + 1); if (j >= w) ek(j - w); if (j < N - w) ek(j + w); } };
  for (let x = 0; x < w; x++) { ek(x); ek(N - 1 - x); } for (let y = 0; y < h; y++) { ek(y * w); ek(y * w + w - 1); }
  yay();
  let bosTohum = 0;
  for (const [tx, ty] of tohum) { const j = Math.round(ty * h) * w + Math.round(tx * w); if (!s[j]) { ek(j); if (!s[j]) bosTohum++; yay(); } }
  // Işıltı rengi yalnız ışıltı/zemin piksellerinden yumuşatılır (figüre 2 px yakın olan sayılmaz): kontur koyusu ışıltıya karışmaz.
  const uzakFig = new Uint8Array(N);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const j = y * w + x; if (!s[j]) continue; let t = 1;
    for (let dy = -2; dy <= 2 && t; dy++) for (let dx = -2; dx <= 2; dx++) if (!s[j + dy * w + dx]) { t = 0; break; } uzakFig[j] = t; }
  const haleRenk = (j) => { let n = 0, a = 0, b = 0, c = 0; const x = j % w, y = (j / w) | 0;
    for (const R of [3, 6]) { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const k = Y * w + X; if (!uzakFig[k]) continue; n++; a += d[k * 3]; b += d[k * 3 + 1]; c += d[k * 3 + 2]; }
      if (n >= 6) break; }
    return n ? [a / n, b / n, c / n] : [yum[j * 3], yum[j * 3 + 1], yum[j * 3 + 2]]; };
  let haleYari = 0;
  const alfaRenk = (r, g, b) => { let a = 0; [r, g, b].forEach((v, c) => { a = Math.max(a, v > B[c] ? (v - B[c]) / (255 - B[c]) : (B[c] - v) / B[c]); }); return a; };
  for (let j = 0; j < N; j++) { const i = j * 4, k = j * 3;
    if (s[j] === 0) { px[i] = d[k]; px[i + 1] = d[k + 1]; px[i + 2] = d[k + 2]; px[i + 3] = 255; }
    else if (s[j] === 2 || (s[j] === 1 && haleIci(j % w, (j / w) | 0))) { // ışıltı kuyruğu zemine sıfır alfayla iner (sert kenar yok)
      if (s[j] === 1 && dist[j] < 1.5) continue;
      const v = haleRenk(j), t = Math.max(0, Math.min(1, (Math.hypot(v[0] - B[0], v[1] - B[1], v[2] - B[2]) - 1.5) / 22));
      if (v[0] + v[1] + v[2] < B[0] + B[1] + B[2]) continue;
      const a = alfaRenk(...v) * t * t * (3 - 2 * t); if (a < 0.008) continue;
      for (let c = 0; c < 3; c++) { const a0 = alfaRenk(...v); px[i + c] = (v[c] - (1 - a0) * B[c]) / a0; } px[i + 3] = a * 255; if (a * 255 >= 24) haleYari++; } }
  // Kontur kenarı: figür pikseli, 2 px içinde zemin/ışıltı/gölge.
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    const j = y * w + x; if (s[j]) continue;
    let n = 0, b0 = 0, b1 = 0, b2 = 0, ha = 0, h0 = 0, h1 = 0, h2 = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const k = j + dy * w + dx; if (!s[k]) continue; n++; b0 += d[k * 3]; b1 += d[k * 3 + 1]; b2 += d[k * 3 + 2];
      const a = px[k * 4 + 3] / 255; ha += a; h0 += a * px[k * 4]; h1 += a * px[k * 4 + 1]; h2 += a * px[k * 4 + 2]; }
    if (!n) continue;
    b0 /= n; b1 /= n; b2 /= n; const uz = (k) => Math.hypot(d[k * 3] - b0, d[k * 3 + 1] - b1, d[k * 3 + 2] - b2);
    let mx = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const k = j + dy * w + dx; if (!s[k]) mx = Math.max(mx, uz(k)); }
    const a = Math.min(1, uz(j) / Math.max(12, mx * 0.85)); if (a >= 1) continue;
    const arka = ha / n, top = a + (1 - a) * arka, i = j * 4; if (top < 0.01) { px[i + 3] = 0; continue; }
    const hr = ha > 0 ? [h0 / ha, h1 / ha, h2 / ha] : [0, 0, 0], bb = [b0, b1, b2];
    for (let c = 0; c < 3; c++) { const f = a > 0.02 ? Math.max(0, Math.min(255, (d[j * 3 + c] - (1 - a) * bb[c]) / a)) : 0; px[i + c] = (f * a + hr[c] * (1 - a) * arka) / top; }
    px[i + 3] = Math.round(top * 255);
  }
  return { px, w, h, zemin: B, bosTohum, haleYari };
}
