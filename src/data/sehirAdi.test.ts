/**
 * Görev SEHIR-ADI (kullanıcı): şehrin görünen tek adı TR "Saf Kent", EN "Marble City". Eski adlar ("Beyaz Şehir", "White City", "Pure City") görünen
 * metinde yok; kimlikler (`beyaz-sehir*`, `pure-city`) ve geliştirici notları (`not`/`note`) kapsam dışı.
 */
import { describe, expect, it } from 'vitest';

const DATA = { ...import.meta.glob('../../data/**/*.json', { query: '?raw', import: 'default' }), ...import.meta.glob('../../harita/yerlesim/**/*.json', { query: '?raw', import: 'default' }) } as Record<string, () => Promise<string>>;
const CODE = { ...import.meta.glob('../i18n/strings*.ts', { query: '?raw', import: 'default' }), ...import.meta.glob(['../journey/*.ts', '!../journey/*.test.ts'], { query: '?raw', import: 'default' }) } as Record<string, () => Promise<string>>;
const OLD = /Beyaz Şeh|White City|Pure City/i;

const bad: string[] = [];
let pairs = 0;
function walk(o: unknown, path: string): void {
  if (typeof o === 'string') { if (OLD.test(o)) bad.push(`${path}: ${o.slice(0, 80)}`); return; }
  if (!o || typeof o !== 'object') return;
  const { tr, en } = o as { tr?: unknown; en?: unknown };
  if (typeof tr === 'string' && typeof en === 'string' && (/Saf Kent/.test(`${tr}${en}`) || /Marble City/.test(`${tr}${en}`))) {
    pairs += 1;
    if (!/Saf Kent/.test(tr) || /Marble City/.test(tr) || !/Marble City/.test(en) || /Saf Kent/.test(en)) bad.push(`${path}: TR/EN ad karışık`);
  }
  for (const [k, v] of Object.entries(o)) if (k !== 'not' && k !== 'note') walk(v, `${path}/${k}`);
}

describe('SEHIR-ADI: TR Saf Kent, EN Marble City', () => {
  it('veri metinlerinde eski ad yok; TR/EN çiftlerinde ad doğru dilde', async () => {
    await Promise.all(Object.entries(DATA).map(async ([f, load]) => { const raw = await load(); if (OLD.test(raw) || /Saf Kent|Marble City/.test(raw)) walk(JSON.parse(raw), f); }));
    expect(bad).toEqual([]);
    expect(pairs).toBeGreaterThanOrEqual(8);
  });
  it('ekran metinlerinde ve Serüven iletilerinde eski ad yok', async () => {
    for (const [f, load] of Object.entries(CODE)) {
      const src = (await load()).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      expect(OLD.test(src), f).toBe(false);
      if (/strings\.en\.ts$/.test(f)) expect(src).not.toContain('Saf Kent');
      if (/strings(\.tr2)?\.ts$/.test(f)) expect(src).not.toContain('Marble City');
    }
  });
});
