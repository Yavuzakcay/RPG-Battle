/**
 * KAYIT-41: kayıtlı savaş sürüm fikstürleri (`tests/fixtures/kayit/v<N>.json.gz`, test `src/app/kayitSurumleri.test.ts`).
 * Her kayıt sürümü için `birlesik`'in ilk ebeveyn zincirinde o sürümün son commit'ini bulur (yoksa bütün geçmişte),
 * orada geçici worktree açar (node_modules bağlantıyla), `scripts/kayit-fikstur-uret.ts`'i kopyalayıp o commit'in
 * koduyla çalıştırır, sonucu sıkıştırıp yazar. 41 ve üstünde ayrıca v2 Uçurum Köprüsü (`v<N>-kopru`).
 * Var olan fikstüre dokunmaz (`--zorla` ezer). Güncel sürüm (henüz commit'lenmemiş olabilir) çalışma ağacından üretilir.
 *
 *   node scripts/kayit-fikstur.mjs                 # eksik bütün sürümler
 *   node scripts/kayit-fikstur.mjs --surum 44      # yalnız 44 (SAVE_VERSION artınca)
 *
 * Tam geçmiş gerekir (sığ klonda: git fetch --unshallow origin birlesik).
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const kok = resolve(import.meta.dirname, '..');
const hedef = join(kok, 'tests', 'fixtures', 'kayit');
const arg = process.argv.slice(2);
const zorla = arg.includes('--zorla');
const tekSurum = arg.includes('--surum') ? Number(arg[arg.indexOf('--surum') + 1]) : null;
const dal = arg.includes('--dal') ? arg[arg.indexOf('--dal') + 1] : 'origin/birlesik';
const git = (...a) => execFileSync('git', a, { cwd: kok, encoding: 'utf8', maxBuffer: 1 << 28 });

const surumOku = (metin) => { const m = /^export const SAVE_VERSION = (\d+);/m.exec(metin ?? ''); return m ? Number(m[1]) : null; };
const surumAt = (h) => {
  for (const f of ['src/app/saveKey.ts', 'src/app/battleSave.ts']) {
    try { const v = surumOku(git('show', `${h}:${f}`)); if (v !== null) return v; } catch { /* dosya yok */ }
  }
  return null;
};
const guncel = surumOku(readFileSync(join(kok, 'src/app/saveKey.ts'), 'utf8'));
const istenen = tekSurum !== null ? [tekSurum] : Array.from({ length: guncel - 2 }, (_, i) => i + 3);
const eksik = istenen.filter((v) => zorla || !existsSync(join(hedef, `v${v}.json.gz`)));
if (!eksik.length) { console.log('Bütün fikstürler var.'); process.exit(0); }

// Sürüm → commit (güncel sürüm çalışma ağacından).
const commit = new Map();
for (const liste of [git('log', '--first-parent', dal, '--format=%h'), git('log', dal, '--format=%h')]) {
  for (const h of liste.split('\n').filter(Boolean)) {
    if (eksik.every((v) => commit.has(v) || v === guncel)) break;
    const v = surumAt(h);
    if (v !== null && eksik.includes(v) && !commit.has(v) && v !== guncel) commit.set(v, h);
  }
}
mkdirSync(hedef, { recursive: true });
const uret = (agac, cikti, ek = []) => {
  if (agac !== kok) copyFileSync(join(kok, 'scripts/kayit-fikstur-uret.ts'), join(agac, 'scripts/kayit-fikstur-uret.ts'));
  const gecici = join(mkdtempSync(join(tmpdir(), 'kayit-')), 'f.json');
  execFileSync('npx', ['vite-node', 'scripts/kayit-fikstur-uret.ts', '--', gecici, ...ek], { cwd: agac, stdio: 'inherit', shell: process.platform === 'win32', timeout: 600_000 });
  writeFileSync(cikti, gzipSync(readFileSync(gecici), { level: 9 }));
};
for (const v of eksik) {
  const h = v === guncel ? null : commit.get(v);
  if (v !== guncel && !h) { console.warn(`v${v}: commit bulunamadı (sığ klon mu?)`); continue; }
  let agac = kok;
  if (h) {
    agac = mkdtempSync(join(tmpdir(), `kayit-wt-${v}-`));
    git('worktree', 'add', '-f', '--detach', agac, h);
    symlinkSync(join(kok, 'node_modules'), join(agac, 'node_modules'), 'junction');
  }
  try {
    uret(agac, join(hedef, `v${v}.json.gz`));
    if (v >= 41) uret(agac, join(hedef, `v${v}-kopru.json.gz`), ['dag-kopru', 'gunduz', '2']);
    console.log(`v${v} ${h ?? 'çalışma ağacı'} tamam`);
  } finally {
    if (h) { try { git('worktree', 'remove', '--force', agac); } catch { rmSync(agac, { recursive: true, force: true }); } }
  }
}
