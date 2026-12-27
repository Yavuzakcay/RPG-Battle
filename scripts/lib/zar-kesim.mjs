// SD9b: zar sayfası bölütleme (saf; sharp/dosya yok, test edilebilir). Macenta zeminde yan yana yedi zar (soldan sağa d4, d6, d8,
// d10, d12, d20, d100). Temel yöntem: zeminden flood-fill + despill + bağlı bileşenler; yedi bileşen çıkmazsa sırayla:
//   0 kutu    : data/zar-kesim.json `kutular[tema]` (7 dikdörtgen, elle) varsa önce o
//   1 temel   : sıkı macenta eşiği
//   2 gevşek  : gevşek macenta eşiği (zemin temiz değilse; kenara değen artık zemin lekeleri de atılır)
//   3 aşındırma: ön plan 4-komşu aşındırılır (r = 1…ErodeMax) yedi çekirdek çıkana dek, çekirdekler özgün ön planda geri büyütülür
//   4 gevşek + aşındırma
//   5 şablon  : ön planın sınırlayıcı kutusu, başarılı sayfalardan (yoksa eşit) oransal şablonla yedi dikey şeride bölünür; doğrulanır
// Hiçbiri tutmazsa `ok: false` ("yeniden üretilmeli").
export const NAMES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];
export const ERODE_MAX = 60;

const STRICT = {
  magenta: (r, g, b) => g <= 70 && r >= 150 && b >= 150 && Math.abs(r - b) <= 60,
  pure: (r, g, b) => g <= 25 && r >= 230 && b >= 220,
  spill: (r, g, b) => Math.min(r, b) - g >= 60 && Math.abs(r - b) <= 90,
};
const RELAXED = {
  magenta: (r, g, b) => g <= 115 && r >= 110 && b >= 110 && Math.min(r, b) - g >= 45 && Math.abs(r - b) <= 100,
  pure: (r, g, b) => g <= 45 && r >= 200 && b >= 190,
  spill: (r, g, b) => Math.min(r, b) - g >= 40 && Math.abs(r - b) <= 120,
};

/** Zemin maskesi (1 = zemin). `data`: RGB (3 kanal). Sıcak döngü: piksel başına dizi ayırmaz. */
export function background(data, w, h, cls) {
  const n = w * h;
  const bg = new Uint8Array(n);
  const stack = new Int32Array(n);
  let sp = 0;
  const seed = (i) => { if (!bg[i] && cls.magenta(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) { bg[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  for (let i = 0; i < n; i++) if (cls.pure(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) seed(i);
  while (sp) {
    const i = stack[--sp]; const x = i % w, y = (i / w) | 0;
    if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
  }
  for (let pass = 0; pass < 2; pass++) {
    const add = [];
    for (let i = 0; i < n; i++) {
      if (bg[i]) continue;
      const x = i % w, y = (i / w) | 0;
      const near = (x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || (y < h - 1 && bg[i + w]);
      if (near && cls.spill(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) add.push(i);
    }
    for (const i of add) bg[i] = 1;
  }
  return bg;
}

/** 4-komşu bağlı bileşenler (`fg`: 1 = dolu). Dönen: etiketler (-1 boş) ve bileşen listesi. */
export function components(fg, w, h) {
  const n = w * h; const comp = new Int32Array(n).fill(-1); const parts = [];
  const q = new Int32Array(n);
  for (let s0 = 0; s0 < n; s0++) {
    if (!fg[s0] || comp[s0] >= 0) continue;
    const id = parts.length; const p = { id, count: 0, minX: w, minY: h, maxX: -1, maxY: -1 };
    let sp = 0; q[sp++] = s0; comp[s0] = id;
    while (sp) {
      const i = q[--sp]; const x = i % w, y = (i / w) | 0;
      p.count++; if (x < p.minX) p.minX = x; if (x > p.maxX) p.maxX = x; if (y < p.minY) p.minY = y; if (y > p.maxY) p.maxY = y;
      if (x > 0 && fg[i - 1] && comp[i - 1] < 0) { comp[i - 1] = id; q[sp++] = i - 1; }
      if (x < w - 1 && fg[i + 1] && comp[i + 1] < 0) { comp[i + 1] = id; q[sp++] = i + 1; }
      if (y > 0 && fg[i - w] && comp[i - w] < 0) { comp[i - w] = id; q[sp++] = i - w; }
      if (y < h - 1 && fg[i + w] && comp[i + w] < 0) { comp[i + w] = id; q[sp++] = i + w; }
    }
    parts.push(p);
  }
  return { comp, parts };
}

const significant = (parts, frac = 0.05) => { let big = 0; for (const p of parts) if (p.count > big) big = p.count; return parts.filter((p) => p.count >= big * frac); };

/** Ön planın zemine (ve çerçeve dışına) 4-komşu uzaklığı (L1); `r` kez aşındırma = uzaklık > r. İki geçişli, r'den bağımsız. */
export function distanceMap(fg, w, h) {
  const n = w * h; const INF = 65535; const d = new Uint16Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!fg[i]) { d[i] = 0; continue; }
    let v = INF;
    if (x === 0 || y === 0) v = 1; // çerçeve dışı zemin sayılır
    if (x > 0 && d[i - 1] + 1 < v) v = d[i - 1] + 1;
    if (y > 0 && d[i - w] + 1 < v) v = d[i - w] + 1;
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (!fg[i]) continue;
    let v = d[i];
    if (x === w - 1 || y === h - 1) v = Math.min(v, 1);
    if (x < w - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1;
    if (y < h - 1 && d[i + w] + 1 < v) v = d[i + w] + 1;
    d[i] = v;
  }
  return d;
}

/** Ön planı `r` kez 4-komşu aşındırır (testlerde doğrudan; sıcak yolda `distanceMap` bir kez hesaplanır). */
export function erode(fg, w, h, r) {
  const d = distanceMap(fg, w, h); const out = new Uint8Array(fg.length);
  for (let i = 0; i < out.length; i++) if (fg[i] && d[i] > r) out[i] = 1;
  return out;
}

/** Çekirdek etiketlerini özgün ön planda (en yakın çekirdek) büyütür; çok kaynaklı BFS. */
export function grow(fg, seeds, w, h) {
  const comp = new Int32Array(w * h).fill(-1); let frontier = [];
  for (let i = 0; i < comp.length; i++) if (seeds[i] >= 0) { comp[i] = seeds[i]; frontier.push(i); }
  while (frontier.length) {
    const next = [];
    for (const i of frontier) {
      const x = i % w, y = (i / w) | 0;
      if (x > 0 && fg[i - 1] && comp[i - 1] < 0) { comp[i - 1] = comp[i]; next.push(i - 1); }
      if (x < w - 1 && fg[i + 1] && comp[i + 1] < 0) { comp[i + 1] = comp[i]; next.push(i + 1); }
      if (y > 0 && fg[i - w] && comp[i - w] < 0) { comp[i - w] = comp[i]; next.push(i - w); }
      if (y < h - 1 && fg[i + w] && comp[i + w] < 0) { comp[i + w] = comp[i]; next.push(i + w); }
    }
    frontier = next;
  }
  return comp;
}

/** Etiket dizisinden (comp) bileşen listesi (id = etiket). */
export function partsOf(comp, w, h) {
  const m = new Map();
  for (let i = 0; i < comp.length; i++) {
    const id = comp[i]; if (id < 0) continue;
    const x = i % w, y = (i / w) | 0; const p = m.get(id) ?? { id, count: 0, minX: w, minY: h, maxX: -1, maxY: -1 };
    p.count++; if (x < p.minX) p.minX = x; if (x > p.maxX) p.maxX = x; if (y < p.minY) p.minY = y; if (y > p.maxY) p.maxY = y; m.set(id, p);
  }
  return [...m.values()];
}

const finish = (method, data, w, h, bg, comp, parts, note) => {
  const kept = parts.slice().sort((a, b) => a.minX - b.minX).map((p, k) => ({ ...p, order: k }));
  return { ok: kept.length === NAMES.length, method, w, h, data, bg, comp, kept, note };
};

/** Ön plan sınırlayıcı kutusu (x0..x1). */
const fgBox = (fg, w, h) => { let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let i = 0; i < fg.length; i++) if (fg[i]) { const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1 }; };

/** Başarılı sayfalardan oransal şablon: zar başına [başlangıç, bitiş] kesri (ön plan kutusu genişliğine göre; medyan). */
export function templateFrom(goods) {
  if (goods.length < 3) return Array.from({ length: 7 }, (_, k) => [k / 7, (k + 1) / 7]);
  const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s[(s.length / 2) | 0]; };
  const cuts = []; // 6 kesim: komşu iki zarın sınırlayıcı kutuları arasının ortası
  for (let k = 0; k < 6; k++) cuts.push(med(goods.map((g) => { const a = g.kept[k], b = g.kept[k + 1]; const x0 = g.kept[0].minX, x1 = g.kept[6].maxX; return ((a.maxX + b.minX) / 2 - x0) / (x1 - x0 + 1); })));
  return [0, ...cuts, 1].slice(0, 8).map((v, i, arr) => (i < 7 ? [v, arr[i + 1]] : null)).filter(Boolean);
}

/** Şerit bölmenin makullüğü: her parça yeterince dolu ve kabaca kare. */
const plausible = (parts, w, h) => {
  if (parts.length !== 7) return false;
  const area = parts.map((p) => p.count); const med = area.slice().sort((a, b) => a - b)[3];
  return parts.every((p) => { const bw = p.maxX - p.minX + 1, bh = p.maxY - p.minY + 1; return bw > 0 && bh > 0 && bw / bh > 0.45 && bw / bh < 2.2 && p.count > med * 0.2 && p.count < med * 4; });
};

/**
 * Sayfayı yedi zara böler. `opts`: { kutu: [[x0,y0,x1,y1] × 7] | undefined, sablon: [[a,b] × 7] | undefined, erodeMax }.
 * Dönen: { ok, method, kept (7 parça, soldan sağa), comp, bg, ... }. Başarısızsa ok=false (en iyi deneme `method: 'yok'`).
 * `opts.onStep(ad)`: her ağır adımdan önce çağrılır (takılan adımı raporlamak için): zemin-temel, zemin-gevsek, bilesen, asindirma, buyutme, sablon.
 */
export function segment(data, w, h, opts = {}) {
  const tried = [];
  const step = opts.onStep ?? (() => {});
  const memo = {};
  const bgOf = (name) => { if (opts.bgMask) return opts.bgMask; if (!memo[name]) { step(`zemin-${name === 'strict' ? 'temel' : 'gevsek'}`); memo[name] = background(data, w, h, name === 'strict' ? STRICT : RELAXED); } return memo[name]; };
  const fgOf = (bg) => Uint8Array.from(bg, (v) => (v ? 0 : 1));
  const plain = (bg) => { const fg = fgOf(bg); const { comp, parts } = components(fg, w, h); const kept = significant(parts); return { fg, comp, kept, parts }; };
  if (opts.kutu?.length === 7) {
    const bg = bgOf('relax'); const comp = new Int32Array(w * h).fill(-1);
    opts.kutu.forEach(([x0, y0, x1, y1], k) => { for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) { const i = y * w + x; if (!bg[i]) comp[i] = k; } });
    return finish('kutu', data, w, h, bg, comp, partsOf(comp, w, h), 'data/zar-kesim.json kutular');
  }
  for (const [name, key] of [['temel', 'strict'], ['gevsek', 'relax']]) {
    const bg = bgOf(key); step('bilesen'); const r = plain(bg); tried.push(`${name}: ${r.kept.length} bileşen`);
    if (r.kept.length === 7) { const keepIds = new Set(r.kept.map((p) => p.id)); const comp = Int32Array.from(r.comp, (v) => (keepIds.has(v) ? v : -1)); return finish(name, data, w, h, bg, comp, r.kept, tried.join('; ')); }
  }
  for (const [name, key] of [['asindirma', 'strict'], ['gevsek+asindirma', 'relax']]) {
    const bg = bgOf(key); const fg = fgOf(bg);
    step('asindirma'); const dist = distanceMap(fg, w, h);
    for (let r = 1; r <= (opts.erodeMax ?? ERODE_MAX); r++) {
      const e = new Uint8Array(fg.length); for (let i = 0; i < e.length; i++) if (fg[i] && dist[i] > r) e[i] = 1;
      const { comp: ec, parts } = components(e, w, h); const sig = significant(parts, 0.08);
      if (parts.length === 0) break; // çekirdekler yok oldu
      if (sig.length === 7) {
        const ids = new Map(sig.map((p, k) => [p.id, k])); const seeds = Int32Array.from(ec, (v) => (ids.has(v) ? ids.get(v) : -1));
        step('buyutme'); const comp = grow(fg, seeds, w, h);
        return finish(name, data, w, h, bg, comp, partsOf(comp, w, h), `${tried.join('; ')}; ${name} r=${r}`);
      }
    }
    tried.push(`${name}: 7 çekirdek yok`);
  }
  // şablon: ön plan kutusunu oransal yedi şeride böl (`sablonYok`: ilk geçiş; şablon başarılı sayfalardan çıkarılır)
  step('sablon'); const relaxBg = bgOf('relax'); const fg = fgOf(relaxBg); const box = fgBox(fg, w, h);
  if (!opts.sablonYok && box.x1 > box.x0) {
    const sab = opts.sablon?.length === 7 ? opts.sablon : templateFrom([]);
    const comp = new Int32Array(w * h).fill(-1); const span = box.x1 - box.x0 + 1;
    sab.forEach(([a, b], k) => { const xa = box.x0 + Math.round(a * span), xb = box.x0 + Math.round(b * span) - 1; for (let y = box.y0; y <= box.y1; y++) for (let x = xa; x <= xb; x++) { const i = y * w + x; if (fg[i]) comp[i] = k; } });
    const parts = partsOf(comp, w, h);
    if (plausible(parts, w, h)) return finish('sablon', data, w, h, relaxBg, comp, parts, `${tried.join('; ')}; oransal şablon (gözle doğrula)`);
    tried.push('şablon: parçalar makul değil');
  }
  const strictBg = bgOf('strict'); const r = plain(strictBg);
  return { ...finish('yok', data, w, h, strictBg, r.comp, r.kept, tried.join('; ')), ok: false };
}

// ---------------------------------------------------------------- ZAR-100-KES: köşeden ölçülen zemin (yeni sayfalar)
// Zemin rengi sabit varsayılmaz: sayfanın kenar şeridinin medyanı. Zemin = renk uzaklığı eşiği içi ya da zeminle aynı tonda
// (hue farkı küçük, doygun) koyulaşmış/açılmış piksel: JPEG halesi, yere düşen gölge (gölge kipinde daha koyusu da) ve soluk
// kutu izleri. Kenardan flood-fill (zarın siyah konturu durdurur) + her yerde zemine çok yakın pikseller (kapalı delikler).
// Seçim: en büyük yedi bileşen; sekizincisi belirgin küçükse kıvılcım/ince çizgi/piksel artığı atılır. Tutmazsa `segment`
// aynı zemin maskesiyle (aşındırma, şablon) denenir. Eski 63 tema bu yoldan geçmez (data/zar-kesim.json `oto` yalnız yeniler).

/** Kenar şeridinden zemin rengi (kanal medyanı) ve gürültü (uzaklığın 90. yüzdeliği). */
export function measureBg(data, w, h, band = 6) {
  const rs = [], gs = [], bs = [];
  const take = (x, y) => { const i = (y * w + x) * 3; rs.push(data[i]); gs.push(data[i + 1]); bs.push(data[i + 2]); };
  const step = Math.max(1, Math.floor(Math.max(w, h) / 1500));
  for (let b = 0; b < band; b++) {
    for (let x = 0; x < w; x += step) { take(x, b); take(x, h - 1 - b); }
    for (let y = 0; y < h; y += step) { take(b, y); take(w - 1 - b, y); }
  }
  const med = (a) => { const s = Float64Array.from(a).sort(); return s[(s.length / 2) | 0]; };
  const rgb = [med(rs), med(gs), med(bs)];
  const d = rs.map((r, k) => Math.hypot(r - rgb[0], gs[k] - rgb[1], bs[k] - rgb[2])).sort((a, b) => a - b);
  return { rgb, noise: d[Math.floor(d.length * 0.9)] ?? 0 };
}

/** RGB → [hue (derece), doygunluk 0–1, değer 0–255]. */
export function hsv(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
  let hh = 0;
  if (c > 0) hh = mx === r ? ((g - b) / c) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [(hh * 60 + 360) % 360, mx ? c / mx : 0, mx];
}

/**
 * Zemin maskesi (1 = zemin). `o`: { tol (renk uzaklığı; yoksa max(60, gürültü × 3)), tonFark (derece, 24), doyMin (0,45),
 * golge (true: zemin tonunda koyu gölge de zemin; değer tabanı 0,1 yerine 0,35), acik (true: zemin tonunda açık/soluk
 * pikseller de, doygunluk tabanı yarıya), delik (false: zemine çok yakın kapalı alanlar zemin sayılmaz; zemin renginde süsü olan
 * sayfa), hale (kenar halesi tur sayısı, 4), haleTaban (koyu kontur tabanı, 32) }.
 */
export function backgroundAuto(data, w, h, o = {}) {
  const { rgb, noise } = measureBg(data, w, h);
  const tol = o.tol ?? Math.max(60, noise * 3);
  const [bh, bsat] = hsv(rgb[0], rgb[1], rgb[2]);
  const hueTol = o.tonFark ?? 24;
  const satMin = (o.doyMin ?? 0.45) * (o.acik ? 0.5 : 1) * Math.min(1, bsat / 0.8);
  const valMin = (o.golge ? 0.1 : 0.35) * 255;
  const n = w * h;
  const like = new Uint8Array(n); // 1 = geçilebilir (zemin benzeri), 2 = zemine çok yakın (her yerde tohum)
  for (let i = 0; i < n; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const dist = Math.hypot(r - rgb[0], g - rgb[1], b - rgb[2]);
    if (dist <= tol * 0.6) { like[i] = 2; continue; }
    if (dist <= tol) { like[i] = 1; continue; }
    const [ph, ps, pv] = hsv(r, g, b);
    const dh = Math.min(Math.abs(ph - bh), 360 - Math.abs(ph - bh));
    if (dh <= hueTol && ps >= satMin && pv >= valMin) like[i] = 1;
  }
  const bg = new Uint8Array(n); const stack = new Int32Array(n); let sp = 0;
  const seed = (i) => { if (!bg[i] && like[i]) { bg[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  if (o.delik !== false) for (let i = 0; i < n; i++) if (like[i] === 2) seed(i);
  while (sp) {
    const i = stack[--sp]; const x = i % w, y = (i / w) | 0;
    if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
  }
  // Kenar halesi: zemine bitişik, zemin tonunda koyu karışım pikselleri (JPEG; konturla zemin arası) en çok `hale` tur soyulur.
  // Derinlik sınırlı (içeri sızmaz); çok koyu (değer < `haleTaban`) kontur pikseli kalır.
  const haleTur = o.hale ?? 4, haleTaban = o.haleTaban ?? 32;
  for (let pass = 0; pass < haleTur; pass++) {
    const add = [];
    for (let i = 0; i < n; i++) {
      if (bg[i]) continue;
      const x = i % w, y = (i / w) | 0;
      if (!((x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || (y < h - 1 && bg[i + w]))) continue;
      const [ph, ps, pv] = hsv(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]);
      const dh = Math.min(Math.abs(ph - bh), 360 - Math.abs(ph - bh));
      if (dh <= hueTol && ps >= 0.45 && pv >= haleTaban) add.push(i);
    }
    if (!add.length) break;
    for (const i of add) bg[i] = 1;
  }
  return { bg, rgb, tol, noise };
}

/**
 * Köşeden ölçülen zeminle yedi zar. Dönen `segment` ile aynı biçim (+ `zemin`: ölçülen renk, `atilan`: atılan küçük parça sayısı).
 * `o.oto`: backgroundAuto seçenekleri + `sil` (elle silinecek dikdörtgenler) + `oran` (sekizinci bileşen yedincinin bu oranından küçükse atılır; 0,25).
 */
export function autoSegment(data, w, h, o = {}) {
  const step = o.onStep ?? (() => {});
  step('zemin-oto');
  const a = backgroundAuto(data, w, h, o.oto ?? {});
  // Elle silinecek dikdörtgenler (kaynak pikseli [x0, y0, x1, y1]; zara yapışık tek artık için, data/zar-kesim.json `oto.<tema>.sil`).
  for (const [x0, y0, x1, y1] of o.oto?.sil ?? []) for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) a.bg[y * w + x] = 1;
  step('bilesen');
  const fg = Uint8Array.from(a.bg, (v) => (v ? 0 : 1));
  const { comp, parts } = components(fg, w, h);
  const byCount = parts.slice().sort((x, y) => y.count - x.count);
  const ratio = o.oto?.oran ?? 0.25;
  const extra = { zemin: a.rgb.map((v) => Math.round(v)), tol: Math.round(a.tol) };
  if (byCount.length >= 7 && (byCount.length === 7 || byCount[7].count < byCount[6].count * ratio)) {
    const kept = byCount.slice(0, 7); const ids = new Set(kept.map((p) => p.id));
    const c2 = Int32Array.from(comp, (v) => (ids.has(v) ? v : -1));
    return { ...finish('oto', data, w, h, a.bg, c2, kept, `oto: zemin ${extra.zemin.join(',')} tol ${extra.tol}; ${parts.length - 7} küçük parça atıldı`), ...extra, atilan: parts.length - 7 };
  }
  // Yedi belirgin bileşen yok (zarlar değiyor ya da büyük artık): aynı zemin maskesiyle eski geri dönüşler.
  const r = segment(data, w, h, { ...o, bgMask: a.bg });
  return { ...r, method: `oto/${r.method}`, ...extra, atilan: 0 };
}

// ---------------------------------------------------------------- ZAR-KESIM-7: dış çizgiden kesim
// Zemine karışmış parıltılı sayfalar: parıltı yumuşak geçişlidir, zarın pikselleri (koyu dış çizgi; çizgi dışındaki alev,
// yaprak, boynuz) keskin kenarlıdır. Kenardan dolgu keskin kenarda durur; parıltının tamamı zemindir. Dış çizgiyi eşikle
// aramak yetmez: kimi basamak kahverengi, kiminde çizginin yerinde yaprak ya da alev var. Yalnız data/zar-kesim.json `cizgi`.

/** Renk kutusu: { r, g, b: [en az, en çok], gr, gb: en az g−r, g−b }; verilmeyen sınır yok sayılır. */
export function colorMatch(r, g, b, k) {
  const inRange = (v, a) => !a || (v >= a[0] && v <= a[1]);
  return inRange(r, k.r) && inRange(g, k.g) && inRange(b, k.b) && g - r >= (k.gr ?? -255) && g - b >= (k.gb ?? -255);
}

/** Cam: zarın içinden görünen macenta zemin → açık mavi yarı saydam (parlaklık yeşil kanalından). Macenta değilse null. */
export function glassPixel(r, g, b, cam) {
  if (Math.min(r, b) - g < cam.fark || b < cam.mavi) return null;
  const t = g / 255;
  return [...cam.renk.map((c) => Math.round(c + (255 - c) * t)), Math.round(cam.alfa[0] + (cam.alfa[1] - cam.alfa[0]) * t)];
}

/**
 * `o`: { keskinlik (komşu piksel kanal farkı bundan büyükse kenar), koyu (dış çizgi: en büyük kanal ≤; soyulmaz), soy
 * (kenarda kalan parıltı tarafı piksel turu), sacak (kenardan bu kadar piksel içeride mor zemin karışımı yansızlanır), cam (bkz.
 * glassPixel; cam pikseline dokunulmaz), kopuk (renk kutusu: bu renkteki ayrık parça, hizasındaki zara katılır) }.
 * Dönen `segment` ile aynı biçim; `data` içindeki kenar saçağını yerinde düzeltir.
 */
export function outlineSegment(data, w, h, o = {}) {
  const step = o.onStep ?? (() => {});
  step('cizgi');
  const n = w * h, edge = o.keskinlik ?? 20, koyu = o.koyu ?? 45, soy = o.soy ?? 2;
  const wall = new Uint8Array(n);
  const differs = (i, j) => Math.abs(data[i * 3] - data[j * 3]) > edge || Math.abs(data[i * 3 + 1] - data[j * 3 + 1]) > edge || Math.abs(data[i * 3 + 2] - data[j * 3 + 2]) > edge;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (x < w - 1 && differs(i, i + 1)) wall[i] = wall[i + 1] = 1;
    if (y < h - 1 && differs(i, i + w)) wall[i] = wall[i + w] = 1;
  }
  const bg = new Uint8Array(n); const stack = new Int32Array(n); let sp = 0;
  const seed = (i) => { if (!bg[i] && !wall[i]) { bg[i] = 1; stack[sp++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  while (sp) {
    const i = stack[--sp]; const x = i % w, y = (i / w) | 0;
    if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
  }
  for (let pass = 0; pass < soy; pass++) {
    const add = [];
    for (let i = 0; i < n; i++) {
      if (bg[i] || Math.max(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]) <= koyu) continue;
      const x = i % w, y = (i / w) | 0;
      if ((x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || (y < h - 1 && bg[i + w])) add.push(i);
    }
    for (const i of add) bg[i] = 1;
  }
  step('bilesen');
  const { comp, parts } = components(Uint8Array.from(bg, (v) => (v ? 0 : 1)), w, h);
  const main = parts.slice().sort((a, b) => b.count - a.count).slice(0, NAMES.length);
  const owner = new Map(main.map((p) => [p.id, p.id]));
  if (o.kopuk) {
    const hit = new Int32Array(parts.length);
    for (let i = 0; i < n; i++) if (comp[i] >= 0 && colorMatch(data[i * 3], data[i * 3 + 1], data[i * 3 + 2], o.kopuk)) hit[comp[i]]++;
    for (const p of parts) {
      if (owner.has(p.id) || hit[p.id] < p.count * 0.5) continue;
      const cx = (p.minX + p.maxX) / 2;
      const die = main.find((m) => cx >= m.minX && cx <= m.maxX);
      if (die) owner.set(p.id, die.id);
    }
  }
  const c2 = Int32Array.from(comp, (v) => owner.get(v) ?? -1);
  // Kenar saçağı: koyu çizgiye karışmış macenta (JPEG). Kırmızı ve mavi yeşile indirilir; pikselin şekli değişmez.
  const depth = distanceMap(Uint8Array.from(c2, (v) => (v >= 0 ? 1 : 0)), w, h);
  for (let i = 0; i < n; i++) {
    if (c2[i] < 0 || depth[i] > (o.sacak ?? 8)) continue;
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    if (Math.min(r, b) - g >= 20 && !(o.cam && glassPixel(r, g, b, o.cam))) data[i * 3] = data[i * 3 + 2] = g;
  }
  return finish('cizgi', data, w, h, bg, c2, partsOf(c2, w, h), `çizgi: keskinlik ${edge}; ${parts.length - owner.size} parça atıldı`);
}
