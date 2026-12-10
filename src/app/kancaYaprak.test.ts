/**
 * Görev KALE-DONGU-DUZELT: döngüsel içe aktarma önlemi (hata sınıfı: modül düzeyi kanca kaydı TDZ'ye düşer).
 *
 * `src/battle` bilinçli olarak büyük bir döngüsel bileşen (madge yüzlerce döngü raporlar; "sıfır döngü" kapısı uygulanamaz).
 * Döngünün güvenli kalmasının koşulu: modül düzeyinde çağrılan her `register*` kayıt fonksiyonu ve tuttuğu durum, çalışma
 * anı içe aktarması yalnız JSON ya da başka yaprak modül olan bir yaprak modülde durmalı (`reactionHooks.ts`,
 * `moduleHooks.ts`, `turnHooks.ts`…). Kayıt sahibi döngünün içindeyse, döngüye başka bir modülden girildiğinde (KALE-GECE-KAPISI:
 * `MapBattle` → `kaleKapi`) kayıt çağrısı dizi başlatılmadan çalışır: "Cannot access 'afterHooks' before initialization".
 * Bu test kaynak metni statik tarar (çalışma sırasından bağımsız); `modulBaslatma.test.ts` giriş noktalarını gerçekten yükler.
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(__dirname, '..');

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...sourceFiles(p));
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) && !name.endsWith('.d.ts')) out.push(p);
  }
  return out;
}

const IMPORT_RE = /^import\s+(?!type\b)([\s\S]*?)\s+from\s+'([^']+)';/gm;
/** Çalışma anı içe aktarmaları: [adlar metni, yol]. `import type` ve yalnız `type` adlı olanlar sayılmaz. */
function runtimeImports(src: string): Array<{ names: string; spec: string }> {
  const out: Array<{ names: string; spec: string }> = [];
  for (const m of src.matchAll(IMPORT_RE)) {
    const names = m[1] ?? '';
    const inner = names.match(/\{([\s\S]*)\}/)?.[1];
    const defaultPart = names.replace(/\{[\s\S]*\}/, '').replace(/,/g, '').trim();
    const valueNames = inner ? inner.split(',').map((s) => s.trim()).filter((s) => s && !s.startsWith('type ')) : [];
    if (!defaultPart && !valueNames.length) continue;
    out.push({ names, spec: m[2] ?? '' });
  }
  return out;
}

function resolveSpec(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}

const leafMemo = new Map<string, boolean>();
/** Yaprak: çalışma anı içe aktarmaları yalnız JSON ya da başka yaprak modül. */
function isLeaf(file: string, seen = new Set<string>()): boolean {
  if (leafMemo.has(file)) return leafMemo.get(file)!;
  if (seen.has(file)) return false;
  seen.add(file);
  const src = readFileSync(file, 'utf8');
  const ok = runtimeImports(src).every(({ spec }) => {
    if (spec.endsWith('.json')) return true;
    const target = resolveSpec(file, spec);
    return target !== null && isLeaf(target, seen);
  });
  leafMemo.set(file, ok);
  return ok;
}

describe('KALE-DONGU-DUZELT: modül düzeyi kanca kayıtları yaprak modülde', () => {
  it('her üst düzey register* çağrısının kayıt sahibi yaprak modül', () => {
    const bad: string[] = [];
    let count = 0;
    for (const file of sourceFiles(ROOT)) {
      const src = readFileSync(file, 'utf8');
      const calls = [...src.matchAll(/^(register[A-Za-z0-9_]+)\(/gm)].map((m) => m[1]);
      if (!calls.length) continue;
      const imports = runtimeImports(src);
      for (const name of new Set(calls)) {
        count++;
        const imp = imports.find((i) => new RegExp(`\\b${name}\\b`).test(i.names));
        if (!imp) continue; // aynı dosyada tanımlı kayıt
        const owner = resolveSpec(file, imp.spec);
        if (!owner || !isLeaf(owner)) bad.push(`${relative(ROOT, file)}: ${name} ← ${imp.spec}`);
      }
    }
    expect(count).toBeGreaterThan(10);
    expect(bad).toEqual([]);
  });
});
