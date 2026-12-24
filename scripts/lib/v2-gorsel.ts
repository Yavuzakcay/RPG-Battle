// Görev V2-HARITA-MEKANIK: v2 ham görselini oyun görseline çevirir: ızgara dikdörtgenine kırpar (savaş ekranı görseli ızgaranın
// bütün alanına gerer), gece/kademe görselini `hiza` ile ilk görselin çerçevesine örnekler, WebP yazar. Eğik (perspektif)
// ızgara düzleştirilir (`duzlestir`): çıktının her pikseli, altıgeninin seviyesi ve rampası dahil görseldeki yerinden alınır; altıgenler
// görseldeki zemine tam oturur, ayakta duran nesneler biraz uzar. Ham görseller depo dışı (assets-ham/harita-v2; ana klasörde aranır).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { RawMap } from '../../src/map/maps';
import { v2Gorsel } from '../../src/map/izgara/derle';
import { duzlemBoyutu, duzlemdenHex, izgaraModeli, type IzgaraVeri } from '../../src/map/izgara';
import { hamDosya, hamOlcek } from './v2-ham';

export { HAM_UZANTILAR, hamDosya, hamOlcek } from './v2-ham';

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

/** Eğik görseli ızgara düzlemine örnekler (çift doğrusal; görsel dışı en yakın kenar pikseli). */
async function duzlestir(v: IzgaraVeri, dosya: string, en: number, boy: number, hiza: (x: number, y: number) => [number, number]): Promise<Buffer> {
  const model = izgaraModeli(v), { sutun, satir } = v.izgara, { g, y } = duzlemBoyutu(sutun, satir);
  const { data, info } = await sharp(dosya).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, out = Buffer.alloc(en * boy * 3);
  const sik = (n: number, a: number, b: number): number => Math.min(b, Math.max(a, n));
  for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) {
    const p: [number, number] = [((i + 0.5) / en) * g, ((j + 0.5) / boy) * y];
    const h = duzlemdenHex(p);
    const [ex, ey] = model.noktaEkran({ col: sik(h.col, 0, sutun - 1), row: sik(h.row, 0, satir - 1) }, p);
    const [hx, hy] = hiza(ex, ey);
    const x = sik(hx - 0.5, 0, W - 1.001), z = sik(hy - 0.5, 0, H - 1.001), x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0;
    const k = (z0 * W + x0) * 3, o = (j * en + i) * 3;
    for (let n = 0; n < 3; n++) out[o + n] = Math.round((data[k + n]! * (1 - fx) + data[k + 3 + n]! * fx) * (1 - fz) + (data[k + W * 3 + n]! * (1 - fx) + data[k + W * 3 + 3 + n]! * fx) * fz);
  }
  return out;
}

export async function gorselYaz(root: string, v: IzgaraVeri, harita: RawMap, raw: RawMap): Promise<void> {
  const duz = duzMu(v);
  const ham = hamKok(root);
  const [a, b, c] = v.izgara.kose;
  const kutu = { x0: a[0], y0: a[1], x1: b[0], y1: c[1] };
  const { g, y } = duzlemBoyutu(harita.size.cols, harita.size.rows);
  // LAV-GOLU-153: ilk görselin `en` alanı varsayılan üst sınırı (2048) ezer (büyük ızgarada altıgen başına piksel düşmesin).
  const enUst = v.gorseller[0]?.en ?? EN;
  const en = duz ? Math.round(Math.min(enUst, Math.max(kutu.x1 - kutu.x0, 1400))) : enUst, boy = Math.round((en * y) / g);
  // Görev ESKI-HARITA: gece kapısının kademe görselleri (`kapiGecidi` kuralının `gorseller`'i); varyantla aynı yol bir kez yazılır.
  const yazilan = new Set<string>();
  const kapi = harita.variants.flatMap((va) => va.rules.filter((r) => r.id === 'kapiGecidi').map((r) => ({ va, gorseller: (r as unknown as { gorseller: Record<string, string> }).gorseller })));
  const isler = [...raw.variants.filter((va) => !kapi.some((k) => k.va.id === va.id)).map((va) => ({ id: va.id, image: va.image })),
    ...kapi.flatMap((k) => Object.entries(k.gorseller).map(([n, yol]) => ({ id: `gece-kademe${n}`, image: yol.replace(/-v2\.webp$/, '.webp') })))];
  for (const va of isler) {
    if (yazilan.has(va.image)) continue;
    yazilan.add(va.image);
    const gr = v.gorseller.find((x) => x.varyant === va.id) ?? v.gorseller[0]!;
    const karart = gr.varyant !== va.id && va.id === 'gece';
    if (gr.varyant !== va.id) console.log(`  not: "${va.id}" varyantının kendi görseli yok, "${gr.varyant}" ${karart ? 'karartılarak ' : ''}kullanıldı`);
    const [ox, oy] = gr.hiza?.olcek ?? [1, 1], [kx, ky] = gr.hiza?.kayma ?? [0, 0];
    const dosya = hamDosya(ham, gr.dosya);
    const meta = await sharp(dosya).metadata();
    const W = meta.width!, H = meta.height!;
    // Hizalı görselde boyut denetimi yok (bugünkü gibi); öbüründe aynı oranda başka boyut ölçeklenir.
    const s = gr.hiza ? 1 : hamOlcek(W, H, gr.boyut, gr.dosya);
    if (s !== 1) console.log(`  not: ${gr.dosya} ${W}×${H}, ızgara ${gr.boyut.join('×')} için yazılmış; ×${s.toFixed(4)} ölçeklendi`);
    if (!duz) {
      const cikti = path.join(root, 'public', v2Gorsel(va.image));
      await sharp(await duzlestir(v, dosya, en, boy, (x, y) => [(x * ox + kx) * s, (y * oy + ky) * s]), { raw: { width: en, height: boy, channels: 3 } })
        .linear(karart ? [0.44, 0.5, 0.68] : [1, 1, 1], [0, 0, 0]).webp({ quality: 76, effort: 6 }).toFile(cikti);
      console.log(`  görsel (düzleştirildi): ${gr.dosya} → public/${v2Gorsel(va.image)} ${en}×${boy} (${Math.round(fs.statSync(cikti).size / 1024)} kB)`);
      continue;
    }
    const x0 = (kutu.x0 * ox + kx) * s, x1 = (kutu.x1 * ox + kx) * s, y0 = (kutu.y0 * oy + ky) * s, y1 = (kutu.y1 * oy + ky) * s;
    const pay = { left: Math.max(0, Math.ceil(-x0)), top: Math.max(0, Math.ceil(-y0)), right: Math.max(0, Math.ceil(x1 - W)), bottom: Math.max(0, Math.ceil(y1 - H)) };
    const dolgu = await sharp(dosya).extend({ ...pay, extendWith: 'copy' }).toBuffer();
    const cikti = path.join(root, 'public', v2Gorsel(va.image));
    await sharp(dolgu).extract({ left: Math.round(x0 + pay.left), top: Math.round(y0 + pay.top), width: Math.round(x1 - x0), height: Math.round(y1 - y0) })
      .resize(en, boy, { fit: 'fill' }).webp({ quality: 76, effort: 6 }).toFile(cikti);
    console.log(`  görsel: ${gr.dosya} → public/${v2Gorsel(va.image)} ${en}×${boy} (${Math.round(fs.statSync(cikti).size / 1024)} kB)`);
  }
}
