/** BELGE-DIYET: her oturumda yüklenen belgeler sınırlı kalır; görev notu CLAUDE.md'ye yazılmaz. */
import { describe, it, expect } from 'vitest';

// Vite glob seçenekleri değişmez yazılmalı (değişkenden okunmaz).
const claude = import.meta.glob('/CLAUDE.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const kurallar = import.meta.glob('/.claude/rules/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const boy = (s: string) => s.replace(/\r\n/g, '\n').length;

describe('belge boyutu', () => {
  it('CLAUDE.md en çok 25.000 karakter', () => {
    const metinler = Object.values(claude);
    expect(metinler).toHaveLength(1);
    expect(boy(metinler.join(''))).toBeLessThanOrEqual(25_000);
  });

  it('her rules dosyası en çok 20.000 karakter ve paths taşır', () => {
    const dosyalar = Object.entries(kurallar);
    expect(dosyalar.length).toBeGreaterThan(0);
    expect(dosyalar.filter(([, s]) => boy(s) > 20_000).map(([f]) => f)).toEqual([]);
    expect(dosyalar.filter(([, s]) => !/^---\r?\npaths:\r?\n {2}- /.test(s)).map(([f]) => f)).toEqual([]);
  });
});
