/**
 * Görev YZ-STRATEJI-1 (plan adımı 0a): yapay zekâ zorluk karşılaştırması, eşli tohumlarla (self-play ölçütü).
 *
 *   npm run sim:yz-karsi -- [tohum=100] --a P:D --b P:D [--senaryo kale,orman,col,magara] [--seviye 3] [--parti standart] [--is N] [--ilk 1]
 *   npm run sim:yz-karsi -- [tohum=100] --merdiven dusman|parti [...]
 *
 * Ayar `P:D` = parti zorluğu : düşman zorluğu (kolay | normal | usta). Aynı senaryo × tohum iki ayarda oynanır; sonuç parti
 * kazanma oranı, farkı (A − B, puan), eşli uyuşmayanlar (b: yalnız A'da parti kazandı, c: yalnız B'de), farkın standart
 * hatası ve McNemar p. `--merdiven dusman`: parti Normal, düşman Kolay/Normal/Usta (fark = zayıf düşmanda − güçlü düşmanda
 * parti kazanma); `--merdiven parti`: düşman Normal, parti basamak basamak (fark = güçlü partide − zayıf partide). Hedefler
 * `data/yapay-zeka.json` `olcut` (bugünkü Usta = gelecekteki Zor); yalnız gösterilir, eşik uygulanmaz.
 * Her (ayar, senaryo, tohum dilimi) ayrı süreçte (`--is`, varsayılan çekirdek sayısı); sonuç `sim-sonuc/yz-karsi-*.md`.
 */
import aiData from '../../data/yapay-zeka.json';

declare const process: { argv: string[]; exitCode?: number; stderr: { write(s: string): void } };
type Proc = { stdout: { on(e: 'data', f: (d: unknown) => void): void }; stderr: { on(e: 'data', f: (d: unknown) => void): void }; on(e: 'close', f: (code: number) => void): void };
const dyn = async <T>(m: string): Promise<T> => (await import(/* @vite-ignore */ m)) as T;

type Zor = 'kolay' | 'normal' | 'usta';
const ZORLAR: Zor[] = ['kolay', 'normal', 'usta'];
interface Ayar { party: Zor; enemies: Zor }
const parseAyar = (s: string): Ayar => {
  const [p, d] = s.split(':') as [string, string | undefined];
  if (!ZORLAR.includes(p as Zor) || !ZORLAR.includes((d ?? '') as Zor)) throw new Error(`ayar P:D (kolay|normal|usta): ${s}`);
  return { party: p as Zor, enemies: d as Zor };
};
const ayarAd = (a: Ayar) => `${a.party}:${a.enemies}`;

const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };

// ---- İşçi kipi: bir (ayar, senaryo, tohum dilimi) oynatır, satır başına `SONUC <json>` basar. ----
const parca = opt('--parca');
if (parca) {
  const [ayarS, scId, firstS, countS, levelS, kind] = parca.split(',') as [string, string, string, string, string, string];
  const { loadTrExtra } = await import('../i18n');
  const { loadClassData, loadMonsters } = await import('../data');
  await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
  await (await import('./simIcerik')).loadSimContent();
  const { SCENARIOS, roundLimit, setPartyKind, setSimYz, simulate } = await import('./balance');
  const a = parseAyar(ayarS);
  const level = Number(levelS);
  setPartyKind(kind);
  // İki taraf Normal: durumun `yz` alanına dokunulmaz (bugünkü varsayılan koşuyla aynı).
  setSimYz(a.party === 'normal' && a.enemies === 'normal' ? undefined : { zorluk: { party: a.party, enemies: a.enemies } });
  const sc = SCENARIOS.find((s) => s.id === scId);
  if (!sc) throw new Error(`senaryo yok: ${scId}`);
  const w: string[] = [];
  for (let i = 0; i < Number(countS); i++) {
    const r = simulate(sc, Number(firstS) + i, roundLimit(level), level);
    w.push(r.winner === 'party' ? 'p' : r.winner === 'enemies' ? 'd' : 't');
  }
  console.log(`SONUC ${JSON.stringify({ ayar: ayarS, sc: scId, ilk: Number(firstS), w: w.join('') })}`);
} else {
  await main();
}

async function main(): Promise<void> {
  const cp = await dyn<{ spawn(cmd: string, a: string[], o?: { shell?: boolean }): Proc }>('node:child_process');
  const os = await dyn<{ cpus(): unknown[]; platform(): string }>('node:os');
  const fs = await dyn<{ mkdirSync(p: string, o?: { recursive?: boolean }): void; writeFileSync(p: string, d: string): void }>('node:fs');
  const runs = Number(args.find((x, i) => /^\d+$/.test(x) && !(args[i - 1] ?? '').startsWith('--')) ?? 100);
  const first = Number(opt('--ilk') ?? 1);
  const level = Number(opt('--seviye') ?? 3);
  const kind = opt('--parti') ?? 'standart';
  const scen = (opt('--senaryo') ?? 'kale,orman,col,magara').split(',');
  const jobs = Math.max(1, Number(opt('--is') ?? os.cpus().length) || 1);
  const ladder = opt('--merdiven');
  const OLCUT = (aiData as unknown as { olcut: Record<string, number> }).olcut;

  // Karşılaştırma çiftleri: [A, B, hedef anahtarı].
  const pairs: Array<{ a: Ayar; b: Ayar; hedef?: string }> = [];
  if (ladder === 'dusman') {
    pairs.push({ a: parseAyar('normal:kolay'), b: parseAyar('normal:normal'), hedef: 'kolay-normal' });
    pairs.push({ a: parseAyar('normal:normal'), b: parseAyar('normal:usta'), hedef: 'normal-zor' });
  } else if (ladder === 'parti') {
    pairs.push({ a: parseAyar('normal:normal'), b: parseAyar('kolay:normal'), hedef: 'kolay-normal' });
    pairs.push({ a: parseAyar('usta:normal'), b: parseAyar('normal:normal'), hedef: 'normal-zor' });
  } else if (ladder) {
    throw new Error('--merdiven dusman|parti');
  } else {
    pairs.push({ a: parseAyar(opt('--a') ?? 'normal:normal'), b: parseAyar(opt('--b') ?? 'normal:usta') });
  }
  const ayarlar = [...new Map(pairs.flatMap((p) => [p.a, p.b]).map((a) => [ayarAd(a), a])).values()];

  // İş dilimleri: ayar × senaryo × tohum dilimi (en çok `jobs` süreç).
  const slice = Math.max(1, Math.ceil(runs / Math.max(1, Math.ceil(jobs * 2 / (ayarlar.length * scen.length)))));
  const units: string[] = [];
  for (const a of ayarlar) for (const sc of scen) for (let s = 0; s < runs; s += slice) units.push([ayarAd(a), sc, first + s, Math.min(slice, runs - s), level, kind].join(','));
  const win = os.platform() === 'win32';
  const bin = win ? 'node_modules\\.bin\\vite-node.cmd' : 'node_modules/.bin/vite-node';
  const res = new Map<string, string[]>(); // `${ayar}|${sc}` → tohum sırasıyla sonuç
  const t0 = Date.now();
  let next = 0, done = 0, failed = 0;
  const one = (u: string) => new Promise<void>((resolve) => {
    const p = cp.spawn(bin, ['src/sim/yzKarsiRun.ts', '--', '--parca', u], { shell: win });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += String(d); });
    p.stderr.on('data', (d) => { err += String(d); });
    p.on('close', (code) => {
      const line = out.split('\n').find((l) => l.startsWith('SONUC '));
      if (code !== 0 || !line) { failed++; process.stderr.write(`HATA ${u}: ${(err || out).split('\n').find((l) => /Error/.test(l)) ?? `çıkış ${code}`}\n`); resolve(); return; }
      const r = JSON.parse(line.slice(6)) as { ayar: string; sc: string; ilk: number; w: string };
      const k = `${r.ayar}|${r.sc}`;
      const arr = res.get(k) ?? new Array<string>(runs).fill('');
      for (let i = 0; i < r.w.length; i++) arr[r.ilk - first + i] = r.w[i] as string;
      res.set(k, arr);
      done++;
      process.stderr.write(`tamam ${done}/${units.length} (${u})\n`);
      resolve();
    });
  });
  await Promise.all(Array.from({ length: Math.min(jobs, units.length) }, async () => {
    while (next < units.length) await one(units[next++] as string);
  }));
  if (failed) process.exitCode = 1;

  const rate = (a: Ayar, sc?: string) => {
    const keys = sc ? [sc] : scen;
    let w = 0, n = 0;
    for (const s of keys) for (const x of res.get(`${ayarAd(a)}|${s}`) ?? []) { if (!x) continue; n++; if (x === 'p') w++; }
    return { w, n, pct: n ? 100 * w / n : 0 };
  };
  const f1 = (x: number) => x.toFixed(1);
  const lines: string[] = [];
  lines.push(`> Görev YZ-STRATEJI-1 self-play: parti ${kind}, seviye ${level}, ${runs} tohum (${first}–${first + runs - 1}) × ${scen.length} senaryo (${scen.join(', ')}), ${jobs} süreç, ${((Date.now() - t0) / 60000).toFixed(1)} dk${failed ? `, ${failed} dilim HATA` : ''}`);
  lines.push('');
  lines.push(`| Ayar (P:D) | ${scen.join(' | ')} | Toplam |`);
  lines.push(`|---|${scen.map(() => '---:').join('|')}|---:|`);
  for (const a of ayarlar) lines.push(`| ${ayarAd(a)} | ${scen.map((s) => `${f1(rate(a, s).pct)}%`).join(' | ')} | **${f1(rate(a).pct)}%** (${rate(a).w}/${rate(a).n}) |`);
  lines.push('');
  lines.push('| A − B | Fark (puan) | SE | Eşli n | b (yalnız A) | c (yalnız B) | McNemar p | Hedef (gösterim) |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|---|');
  for (const pr of pairs) {
    let b = 0, c = 0, n = 0;
    for (const s of scen) {
      const A = res.get(`${ayarAd(pr.a)}|${s}`) ?? [], B = res.get(`${ayarAd(pr.b)}|${s}`) ?? [];
      for (let i = 0; i < runs; i++) {
        const x = A[i], y = B[i];
        if (!x || !y) continue;
        n++;
        if (x === 'p' && y !== 'p') b++;
        else if (y === 'p' && x !== 'p') c++;
      }
    }
    const diff = n ? 100 * (b - c) / n : 0;
    const se = n ? 100 * Math.sqrt(Math.max(0, (b + c) - (b - c) ** 2 / n)) / n : 0;
    const chi = b + c ? (Math.abs(b - c) - 1) ** 2 / (b + c) : 0;
    const p = b + c ? erfc(Math.sqrt(Math.max(0, chi) / 2)) : 1;
    const h = pr.hedef ? OLCUT[pr.hedef] : undefined;
    const hedef = h === undefined ? '—' : `${pr.hedef} ≥ +${h} ${diff >= h ? '(tutuyor)' : '(tutmuyor)'}`;
    lines.push(`| ${ayarAd(pr.a)} − ${ayarAd(pr.b)} | ${diff >= 0 ? '+' : ''}${f1(diff)} | ${f1(se)} | ${n} | ${b} | ${c} | ${p < 0.001 ? '< 0,001' : p.toFixed(3)} | ${hedef} |`);
  }
  const text = lines.join('\n');
  console.log(text);
  fs.mkdirSync('sim-sonuc', { recursive: true });
  const file = `sim-sonuc/yz-karsi-${ladder ?? pairs.map((p) => `${ayarAd(p.a)}_${ayarAd(p.b)}`.replace(/:/g, '-')).join('+')}-sv${level}-${kind}.md`;
  fs.writeFileSync(file, `${text}\n`);
  process.stderr.write(`yazıldı: ${file}\n`);
}

/** Tamamlayıcı hata fonksiyonu (Abramowitz–Stegun 7.1.26; McNemar p için yeterli). */
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return y * Math.exp(-x * x);
}
