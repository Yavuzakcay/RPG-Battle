#!/usr/bin/env node
/**
 * Görev YAYIN-OTO: birlesik'e her yayında oda aktarıcısının (Cloudflare Worker, `oda-sunucu-cf/`) da yeniden yayınlanması
 * gerekiyor mu? `.github/workflows/yayin.yml` çağırır; yerelde de çalışır (yalnız git okur, hiçbir şey yayınlamaz).
 *
 *   node scripts/yayin-degisim.mjs --once <sha|boş> [--sonra <sha>] [--girdiler <esbuild metafile>] [--zorla]
 *
 * - `--once`: en son BAŞARIYLA yayınlanmış commit (iş akışı GitHub'dan sorar). Boşsa ya da alınamazsa aktarıcı yayınlanır
 *   (güvenli taraf: aynı kodu yeniden yayınlamak zararsız).
 * - `--girdiler`: `wrangler deploy --dry-run --metafile` çıktısı; Worker paketine giren her dosya (ör. `../src/room/aktarici.ts`)
 *   değişmişse aktarıcı yayınlanır. Ayrıca `oda-sunucu-cf/` altındaki her değişiklik (wrangler.toml, package-lock.json…).
 * - `src/room/protocol.ts` `ODA_PROTOKOL` değeri değiştiyse aktarıcı her durumda yayınlanır (önce sunucu, sonra oyun).
 *
 * Çıktı `GITHUB_OUTPUT` varsa oraya (`sunucu`, `protokol`, `neden`), her durumda konsola.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const al = (ad) => { const i = args.indexOf(ad); return i >= 0 ? (args[i + 1] ?? '') : undefined; };
const once = (al('--once') ?? '').trim();
const sonra = (al('--sonra') ?? '').trim() || 'HEAD';
const girdiDosyasi = al('--girdiler');
const zorla = args.includes('--zorla');

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const varMi = (sha) => { try { git('cat-file', '-e', `${sha}^{commit}`); return true; } catch { return false; } };
const protokolOf = (ref) => {
  try { return /export const ODA_PROTOKOL\s*=\s*(\d+)/.exec(git('show', `${ref}:src/room/protocol.ts`))?.[1] ?? null; } catch { return null; }
};

/** Worker paketine giren dosyalar, depo köküne göre (metafile yolları `oda-sunucu-cf/`'e göredir). */
function paketGirdileri() {
  if (!girdiDosyasi) return [];
  const meta = JSON.parse(fs.readFileSync(girdiDosyasi, 'utf8'));
  return Object.keys(meta.inputs ?? {}).map((p) => path.posix.normalize(path.posix.join('oda-sunucu-cf', p.replaceAll('\\', '/'))));
}

function karar() {
  if (zorla) return { sunucu: true, protokol: false, neden: 'elle istendi (sunucuyu da yayınla)' };
  if (!once || /^0+$/.test(once)) return { sunucu: true, protokol: false, neden: 'önceki başarılı yayın bulunamadı (ilk yayın)' };
  if (!varMi(once)) {
    try { git('fetch', '--no-tags', '--depth=1', 'origin', once); } catch { /* aşağıda */ }
    if (!varMi(once)) return { sunucu: true, protokol: false, neden: `önceki yayın commit'i alınamadı (${once.slice(0, 8)})` };
  }
  const pOnce = protokolOf(once);
  const pSonra = protokolOf(sonra);
  if (pOnce !== pSonra) return { sunucu: true, protokol: true, neden: `ODA_PROTOKOL ${pOnce ?? '?'} → ${pSonra ?? '?'}` };
  const degisen = git('diff', '--name-only', once, sonra).split('\n').filter(Boolean);
  const girdiler = new Set(paketGirdileri());
  const sunucuyu = degisen.filter((f) => f.startsWith('oda-sunucu-cf/') || girdiler.has(f));
  if (sunucuyu.length) return { sunucu: true, protokol: false, neden: `aktarıcıyı etkileyen değişiklik: ${sunucuyu.slice(0, 6).join(', ')}${sunucuyu.length > 6 ? ` (+${sunucuyu.length - 6})` : ''}` };
  return { sunucu: false, protokol: false, neden: `aktarıcı değişmedi (${once.slice(0, 8)} → ${sonra.slice(0, 8)}, ${degisen.length} dosya)` };
}

const k = karar();
console.log(`sunucu=${k.sunucu} protokol=${k.protokol} · ${k.neden}`);
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `sunucu=${k.sunucu}\nprotokol=${k.protokol}\nneden=${k.neden.replace(/\n/g, ' ')}\n`);
}
