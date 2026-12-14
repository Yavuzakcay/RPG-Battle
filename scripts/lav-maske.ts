// Görev LAV-ANIM-1 (yalnız görünüm): harita görselinden lav maskesi. Çalıştırma:
//   npm run lav-maske -- <harita-kimliği> [...]           oyundaki harita görseli (public/<varyant image>)
//   npm run lav-maske -- --kaynak <klasör> [--cikti <klasör>]   bağlanmamış görseller (ör. v2 ham jpg'ler; önizleme için)
// Çıktı (kimlik): public/maps/<bolge>/maske/<ad>-lav.webp (alfa = lav, en 768 px, harita oranında), kontrol görseli
// harita/<bolge>/onizleme/<ad>-lav-maske.png (yarı saydam yeşil maske) ve kapsama yüzdesi.
// Çıktı (--kaynak): <cikti>/<ad>.webp (en 1600 px görsel) + <ad>-lav.webp (varsayılan public/_onizleme-lav/, git dışı;
// /onizleme-lav.html?harita=<ad> okur) ve kontrol harita/belgeler/LAV-MASKE/<ad>-lav-maske.png, özet LAV-MASKE/kapsama.json.
// Elle düzeltme: harita/<bolge>/duzeltme/<ad>-lav-maske.png (beyaz = lav, siyah = değil) varsa otomatik maske yerine o;
// betik o dosyaya hiç yazmaz. Parametreler data/lav-maske.json, çekirdek src/map/lavMask.ts.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { lavaMask, maskFromManual, type LavMaskOpts } from '../src/map/lavMask';

const ROOT = path.join(import.meta.dirname ?? '.', '..');
const OPTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/lav-maske.json'), 'utf8')) as LavMaskOpts & { en: number };
const args = process.argv.slice(2);
const arg = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const kaynak = arg('--kaynak');
const cikti = arg('--cikti') ?? path.join(ROOT, 'public/_onizleme-lav');
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--kaynak' && args[i - 1] !== '--cikti');

interface Job { ad: string; bolge: string; src: string; maskOut: string; control: string; imageOut?: string }

/** Görsel → (en × boy) RGBA. */
async function rgbaOf(file: string, w: number, h: number): Promise<Buffer> {
  return sharp(file).resize(w, h, { fit: 'fill' }).removeAlpha().ensureAlpha().raw().toBuffer();
}

async function run(job: Job): Promise<{ ad: string; kapsama: number; elle: boolean }> {
  const meta = await sharp(job.src).metadata();
  const w = OPTS.en;
  const h = Math.round((w * (meta.height ?? 1)) / (meta.width ?? 1));
  const manual = path.join(ROOT, 'harita', job.bolge, 'duzeltme', `${job.ad}-lav-maske.png`);
  const elle = fs.existsSync(manual);
  const { mask, coverage } = elle
    ? maskFromManual(await rgbaOf(manual, w, h), w, h)
    : lavaMask(await rgbaOf(job.src, w, h), w, h, OPTS);
  // Maske: beyaz, alfa = maske (CSS mask-image alfayı okur).
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { out[i * 4] = 255; out[i * 4 + 1] = 255; out[i * 4 + 2] = 255; out[i * 4 + 3] = mask[i]!; }
  fs.mkdirSync(path.dirname(job.maskOut), { recursive: true });
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 80, alphaQuality: 70 }).toFile(job.maskOut);
  // Kontrol: görselin üstüne %45 yeşil maske.
  const base = await rgbaOf(job.src, w, h);
  const ctl = Buffer.from(base);
  for (let i = 0; i < w * h; i++) {
    const a = (mask[i]! / 255) * 0.45;
    ctl[i * 4] = Math.round(ctl[i * 4]! * (1 - a));
    ctl[i * 4 + 1] = Math.round(ctl[i * 4 + 1]! * (1 - a) + 255 * a);
    ctl[i * 4 + 2] = Math.round(ctl[i * 4 + 2]! * (1 - a));
  }
  fs.mkdirSync(path.dirname(job.control), { recursive: true });
  await sharp(ctl, { raw: { width: w, height: h, channels: 4 } }).removeAlpha().png({ compressionLevel: 9, palette: true, colours: 128 }).toFile(job.control);
  if (job.imageOut) {
    fs.mkdirSync(path.dirname(job.imageOut), { recursive: true });
    await sharp(job.src).resize({ width: 1600 }).webp({ quality: 82 }).toFile(job.imageOut);
  }
  return { ad: job.ad, kapsama: coverage, elle };
}

function mapJobs(): Job[] {
  const jobs: Job[] = [];
  for (const bolge of fs.readdirSync(path.join(ROOT, 'harita'))) {
    const dir = path.join(ROOT, 'harita', bolge);
    if (bolge === 'belgeler' || bolge === '_ortak' || !fs.statSync(dir).isDirectory()) continue;
    // v2 haritalar (`izgara/<kimlik>.harita.json`): kimlik aynı, görsel `<ad>-v2.webp`.
    const izgara = path.join(dir, 'izgara');
    const v2 = fs.existsSync(izgara) ? fs.readdirSync(izgara).filter((x) => x.endsWith('.harita.json')).map((x) => `izgara/${x}`) : [];
    for (const f of [...fs.readdirSync(dir).filter((x) => x.endsWith('.json')), ...v2]) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as { id?: string; variants?: Array<{ image?: string }> };
      if (!raw.id || !ids.includes(raw.id)) continue;
      const images = [...new Set((raw.variants ?? []).map((v) => v.image).filter((x): x is string => !!x))];
      for (const image of images) {
        const m = /^maps\/([^/]+)\/(.+)\.webp$/.exec(image);
        if (!m) { console.warn(`${raw.id}: görsel yolu tanınmadı (${image})`); continue; }
        const [, b, ad] = m as unknown as [string, string, string];
        jobs.push({ ad, bolge: b, src: path.join(ROOT, 'public', image),
          maskOut: path.join(ROOT, 'public/maps', b, 'maske', `${ad}-lav.webp`),
          control: path.join(ROOT, 'harita', b, 'onizleme', `${ad}-lav-maske.png`) });
      }
    }
  }
  const found = new Set(jobs.map((j) => j.ad));
  if (!jobs.length) throw new Error(`Harita bulunamadı: ${ids.join(', ')}`);
  return jobs.filter((j, i) => jobs.findIndex((x) => x.ad === j.ad) === i && found.has(j.ad));
}

function sourceJobs(dir: string): Job[] {
  return fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map((f) => {
    const ad = f.replace(/\.[^.]+$/, '');
    return { ad, bolge: ad.split('-')[0]!, src: path.join(dir, f),
      maskOut: path.join(cikti, `${ad}-lav.webp`), imageOut: path.join(cikti, `${ad}.webp`),
      control: path.join(ROOT, 'harita/belgeler/LAV-MASKE', `${ad}-lav-maske.png`) };
  });
}

if (!kaynak && !ids.length) throw new Error('Harita kimliği ya da --kaynak <klasör> ver: npm run lav-maske -- volkan');
const jobs = kaynak ? sourceJobs(path.resolve(kaynak)) : mapJobs();
const results = [];
for (const j of jobs) {
  const r = await run(j);
  results.push(r);
  console.log(`${r.ad}: kapsama %${(r.kapsama * 100).toFixed(1)}${r.elle ? ' (elle düzeltme)' : ''} → ${path.relative(ROOT, j.maskOut)}, kontrol ${path.relative(ROOT, j.control)}`);
}
if (kaynak) {
  const sum = path.join(ROOT, 'harita/belgeler/LAV-MASKE/kapsama.json');
  fs.writeFileSync(sum, JSON.stringify(Object.fromEntries(results.map((r) => [r.ad, { kapsama: +(r.kapsama * 100).toFixed(1), elle: r.elle }])), null, 2) + '\n');
}
