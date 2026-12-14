// Görev V2-HARITA-MEKANIK: v2 ham görselini oyun görseline çevirir: ızgara dikdörtgenine kırpar (savaş ekranı görseli ızgaranın
// bütün alanına gerer), gece/kademe görselini `hiza` ile ilk görselin çerçevesine örnekler, WebP yazar. Eğik (perspektif)
// ızgara desteklenmez: o haritaların kırpması ayrı adım. Ham görseller depo dışı (assets-ham/harita-v2; ana klasörde aranır).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { RawMap } from '../../src/map/maps';
import { v2Gorsel } from '../../src/map/izgara/derle';
import { duzlemBoyutu, type IzgaraVeri } from '../../src/map/izgara';

/** En büyük kenar (px): büyük haritada kamera yakınlaştırır; dosya boyu telefon bütçesi. */
const EN = 2048;

export function hamKok(root: string): string {
  for (const k of [root, path.join(path.resolve(root, execSync('git rev-parse --git-common-dir', { cwd: root }).toString().trim()), '..'), path.join(root, '..', 'RPG-Battle-birlesik')]) {
    if (fs.existsSync(path.join(k, 'assets-ham', 'harita-v2'))) return path.join(k, 'assets-ham', 'harita-v2');
  }
  throw new Error('assets-ham/harita-v2 bulunamadı');
}

/** Izgara köşeleri eksene paralel dikdörtgen mi (kırpma yeter). */
export function duzMu(v: IzgaraVeri, pay = 0.02): boolean {
  const [a, b, c, d] = v.izgara.kose, [w, h] = v.gorseller[0]!.boyut;
  const yakin = (x: number, y: number, n: number): boolean => Math.abs(x - y) <= n * pay;
  return yakin(a[0], d[0], w) && yakin(b[0], c[0], w) && yakin(a[1], b[1], h) && yakin(d[1], c[1], h);
}

export async function gorselYaz(root: string, v: IzgaraVeri, harita: RawMap, raw: RawMap): Promise<void> {
  if (!duzMu(v)) throw new Error(`${v.id}: ızgara eğik, düz kırpma olmaz`);
  const ham = hamKok(root);
  const [a, b, c] = v.izgara.kose;
  const kutu = { x0: a[0], y0: a[1], x1: b[0], y1: c[1] };
  const { g, y } = duzlemBoyutu(harita.size.cols, harita.size.rows);
  const en = Math.round(Math.min(EN, Math.max(kutu.x1 - kutu.x0, 1400))), boy = Math.round((en * y) / g);
  for (const va of raw.variants) {
    const gr = v.gorseller.find((x) => x.varyant === va.id) ?? v.gorseller[0]!;
    if (gr.varyant !== va.id) console.log(`  not: "${va.id}" varyantının kendi görseli yok, "${gr.varyant}" kullanıldı`);
    const [ox, oy] = gr.hiza?.olcek ?? [1, 1], [kx, ky] = gr.hiza?.kayma ?? [0, 0];
    const meta = await sharp(path.join(ham, gr.dosya)).metadata();
    const W = meta.width!, H = meta.height!;
    if (!gr.hiza && (W !== gr.boyut[0] || H !== gr.boyut[1])) throw new Error(`${gr.dosya}: boyut ${W}×${H}, ızgarada ${gr.boyut.join('×')}`);
    const x0 = kutu.x0 * ox + kx, x1 = kutu.x1 * ox + kx, y0 = kutu.y0 * oy + ky, y1 = kutu.y1 * oy + ky;
    const pay = { left: Math.max(0, Math.ceil(-x0)), top: Math.max(0, Math.ceil(-y0)), right: Math.max(0, Math.ceil(x1 - W)), bottom: Math.max(0, Math.ceil(y1 - H)) };
    const dolgu = await sharp(path.join(ham, gr.dosya)).extend({ ...pay, extendWith: 'copy' }).toBuffer();
    const cikti = path.join(root, 'public', v2Gorsel(va.image));
    await sharp(dolgu).extract({ left: Math.round(x0 + pay.left), top: Math.round(y0 + pay.top), width: Math.round(x1 - x0), height: Math.round(y1 - y0) })
      .resize(en, boy, { fit: 'fill' }).webp({ quality: 76, effort: 6 }).toFile(cikti);
    console.log(`  görsel: ${gr.dosya} → public/${v2Gorsel(va.image)} ${en}×${boy} (${Math.round(fs.statSync(cikti).size / 1024)} kB)`);
  }
}
