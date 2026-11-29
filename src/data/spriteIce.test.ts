/**
 * Kuyruk 16 K16A: `npm run sprite-ice` magenta anahtar halesi. Görsel dosyası yok: zeytin gövde + magenta zemin +
 * magenta/yeşil karışık yumuşak kenarlı sentetik görüntü bellekte üretilir.
 */
import { describe, expect, it } from 'vitest';

type Sharp = (input: Uint8Array, o?: { raw: { width: number; height: number; channels: 4 } }) => {
  png(): { toBuffer(): Promise<Uint8Array> };
  ensureAlpha(): { raw(): { toBuffer(o: { resolveWithObject: true }): Promise<{ data: Uint8Array; info: { width: number; height: number } }> } };
};

describe('sprite-ice magenta hale', () => {
  it('zeytin gövdenin kenarında magenta kalmaz; gövdenin kendi tonu korunur', async () => {
    const sharpMod = 'sharp';
    const sharp = ((await import(/* @vite-ignore */ sharpMod)) as { default: Sharp }).default;
    const ice = 'scripts/sprite-ice.mjs';
    const { processSprite } = (await import(/* @vite-ignore */ `../../${ice}`)) as { processSprite: (f: Uint8Array, o: { size: number; tol?: number; shadow?: boolean }) => Promise<{ buffer: Uint8Array }> };
    const W = 96, H = 96, cx = 48, cy = 48, R = 30;
    const raw = new Uint8Array(W * H * 4);
    const olive = [154, 147, 72], mag = [255, 0, 255], green = [40, 200, 60];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, y - cy);
      // İçeride zeytin; 2 px'lik yumuşak kenarda zeytin + magenta karışımı, bazı kenar piksellerinde yeşil de karışık.
      const t = Math.max(0, Math.min(1, (d - (R - 1)) / 2.5));
      const mix = (x + y) % 5 === 0 ? mag.map((m, k) => (m + green[k]!) / 2) : mag;
      const c = olive.map((o, k) => Math.round(o * (1 - t) + mix[k]! * t));
      raw.set([c[0]!, c[1]!, c[2]!, 255], (y * W + x) * 4);
    }
    const png = await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
    const out = await processSprite(png, { size: 128, shadow: false });
    const { data, info } = await sharp(out.buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let opaque = 0, magenta = 0, offTone = 0;
    for (let i = 0; i < info.width * info.height * 4; i += 4) {
      if (data[i + 3]! < 128) continue;
      opaque++;
      const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
      if (Math.min(r, b) - g > 10) magenta++;
      // Zeytin-sarı tonu: R ≈ G > B.
      if (!(r >= b && g >= b - 10)) offTone++;
    }
    expect(opaque).toBeGreaterThan(Math.PI * (R - 3) ** 2);
    expect(magenta).toBe(0);
    expect(offTone).toBe(0);
  }, 30000);

  it('NESNE-SPRITE sayfa kipi: hücre okuma sırası, boş hücre atlanır, komşunun taşan ucu atılır, iç delik silinir, nesnenin pembe tonu kalır', async () => {
    const sharpMod = 'sharp';
    const sharp = ((await import(/* @vite-ignore */ sharpMod)) as { default: Sharp }).default;
    const ice = 'scripts/sprite-ice.mjs';
    type Part = { ad: string; hucre: number; buffer: Uint8Array; width: number; height: number };
    const { sliceSheet } = (await import(/* @vite-ignore */ `../../${ice}`)) as { sliceSheet: (f: Uint8Array, s: object, o: object) => Promise<Part[]> };
    // 2 × 2 sayfa, hücre 100 px, macenta zemin. Hücre 1: 40×40 kahverengi kare (10 px iç macenta delik, köşesinde pembe vurgu),
    // hücre 2: sol kenarı x 103'te başlayan gri kare (hücre 1'in %10 payına girer), hücre 3 boş, hücre 4: 20×30 mavi dikdörtgen.
    const W = 200, H = 200;
    const raw = new Uint8Array(W * H * 4);
    const set = (x: number, y: number, c: number[]) => raw.set([c[0]!, c[1]!, c[2]!, 255], (y * W + x) * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, [253, 0, 251]);
    for (let y = 30; y < 70; y++) for (let x = 30; x < 70; x++) set(x, y, [120, 80, 40]);
    for (let y = 45; y < 55; y++) for (let x = 45; x < 55; x++) set(x, y, [255, 0, 255]);
    for (let y = 33; y < 36; y++) for (let x = 33; x < 36; x++) set(x, y, [200, 60, 200]);
    for (let y = 40; y < 60; y++) for (let x = 103; x < 160; x++) set(x, y, [128, 128, 128]);
    for (let y = 135; y < 165; y++) for (let x = 140; x < 160; x++) set(x, y, [40, 60, 200]);
    const png = await sharp(raw, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
    const sayfa = { kolon: 2, satir: 2, ogeler: [{ kind: 'chest', ad: 'nesne-chest' }, { kind: 'rock', ad: 'nesne-rock' }, {}, { kind: 'key', ad: 'nesne-key' }] };
    const parts = await sliceSheet(png, sayfa, { size: 256, pay: 0.1 });
    expect(parts.map((p) => [p.ad, p.hucre])).toEqual([['nesne-chest', 1], ['nesne-rock', 2], ['nesne-key', 4]]);
    // Hücre 1: yalnız kendi karesi (40 + 2 × 2 px pay), komşunun ucu yok.
    expect([parts[0]!.width, parts[0]!.height]).toEqual([44, 44]);
    expect([parts[2]!.width, parts[2]!.height]).toEqual([24, 34]);
    const { data, info } = await sharp(parts[0]!.buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const at = (x: number, y: number) => Array.from(data.slice((y * info.width + x) * 4, (y * info.width + x) * 4 + 4));
    expect(at(22, 22)[3]).toBe(0); // iç delik (kenara bağlı değil, saf macenta) saydam
    expect(at(6, 6)).toEqual([200, 60, 200, 255]); // nesnenin pembe vurgusu korunur
    expect(at(10, 30)).toEqual([120, 80, 40, 255]);
    expect(at(0, 0)[3]).toBe(0);
  }, 30000);
});
