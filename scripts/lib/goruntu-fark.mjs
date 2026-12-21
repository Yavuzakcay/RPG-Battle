// Görev APK-BOYUT: iki RGBA görüntü arasındaki fark ölçüleri (sharp raw çıktısı: { data, info: { width, height } }).
// Renk gri (128) zemine alfayla bindirilerek karşılaştırılır (saydam piksellerin rengi görünmez, sayılmaz).
// ssim: parlaklık (Y) üzerinde 8×8 pencere, 4 piksel adım, integral görüntüyle; psnr: bindirilmiş RGB; psnrAlfa: alfa kanalı.
// Kayıpsız eşitlikte PSNR 99 yazılır.

function bindir(d, w, h) {
  const Y = new Float64Array(w * h);
  const R = new Float64Array(w * h * 3);
  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    const a = d[i + 3] / 255;
    const r = d[i] * a + 128 * (1 - a), g = d[i + 1] * a + 128 * (1 - a), b = d[i + 2] * a + 128 * (1 - a);
    R[p * 3] = r; R[p * 3 + 1] = g; R[p * 3 + 2] = b;
    Y[p] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  return { Y, R };
}

function integral(w, h, f) {
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = 0; x < w; x++) { s += f(y * w + x); I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; }
  }
  return I;
}

const psnrOf = (mse) => (mse === 0 ? 99 : Math.min(99, 10 * Math.log10(65025 / mse)));

/** @returns {{ ssim: number, psnr: number, psnrAlfa: number, alfaVar: boolean }} */
export function goruntuFarki(a, b) {
  const w = a.info.width, h = a.info.height;
  if (w !== b.info.width || h !== b.info.height) throw new Error(`boyut farklı: ${w}×${h} / ${b.info.width}×${b.info.height}`);
  const pa = bindir(a.data, w, h), pb = bindir(b.data, w, h);
  let se = 0, sa = 0, alfaVar = false;
  for (let k = 0; k < pa.R.length; k++) se += (pa.R[k] - pb.R[k]) ** 2;
  for (let i = 3; i < a.data.length; i += 4) { sa += (a.data[i] - b.data[i]) ** 2; if (a.data[i] < 255) alfaVar = true; }
  const YA = pa.Y, YB = pb.Y;
  const Ia = integral(w, h, (p) => YA[p]), Ib = integral(w, h, (p) => YB[p]);
  const Iaa = integral(w, h, (p) => YA[p] * YA[p]), Ibb = integral(w, h, (p) => YB[p] * YB[p]), Iab = integral(w, h, (p) => YA[p] * YB[p]);
  const W = w + 1;
  const S = (I, x, y) => I[(y + 8) * W + x + 8] - I[y * W + x + 8] - I[(y + 8) * W + x] + I[y * W + x];
  const C1 = 6.5025, C2 = 58.5225;
  let ss = 0, n = 0;
  for (let y = 0; y + 8 <= h; y += 4) {
    for (let x = 0; x + 8 <= w; x += 4) {
      const ma = S(Ia, x, y) / 64, mb = S(Ib, x, y) / 64;
      const va = (S(Iaa, x, y) - 64 * ma * ma) / 63, vb = (S(Ibb, x, y) - 64 * mb * mb) / 63, cv = (S(Iab, x, y) - 64 * ma * mb) / 63;
      ss += ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2));
      n++;
    }
  }
  return { ssim: n ? ss / n : 1, psnr: psnrOf(se / pa.R.length), psnrAlfa: psnrOf(sa / (w * h)), alfaVar };
}

/** Sıralı dizinin q yüzdeliği (0–1). */
export const yuzdelik = (dizi, q) => {
  const s = [...dizi].sort((x, y) => x - y);
  return s.length ? s[Math.floor(q * (s.length - 1))] : NaN;
};
