// ORMAN-ACIKLIK: v2 ham görseli yolu (uzantısız arama) ve ölçeği.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hamDosya, hamOlcek } from './v2-ham';

describe('v2 ham görseli', () => {
  it('uzantısız dosya jpg/png ile bulunur, uzantılı olduğu gibi kalır', () => {
    const kok = fs.mkdtempSync(path.join(os.tmpdir(), 'v2-ham-'));
    fs.mkdirSync(path.join(kok, 'orman'));
    fs.writeFileSync(path.join(kok, 'orman', 'a.png'), '');
    fs.writeFileSync(path.join(kok, 'orman', 'b.jpg'), '');
    expect(hamDosya(kok, 'orman/a')).toBe(path.join(kok, 'orman', 'a.png'));
    expect(hamDosya(kok, 'orman/b')).toBe(path.join(kok, 'orman', 'b.jpg'));
    expect(hamDosya(kok, 'orman/c.png')).toBe(path.join(kok, 'orman', 'c.png'));
    expect(() => hamDosya(kok, 'orman/yok')).toThrow(/ham görsel yok/);
    fs.rmSync(kok, { recursive: true });
  });

  it('aynı oranda başka boyut ölçeklenir, oran farklıysa hata', () => {
    expect(hamOlcek(2000, 1000, [2000, 1000], 'x')).toBe(1);
    expect(hamOlcek(4096, 2048, [2000, 1000], 'x')).toBeCloseTo(2.048);
    expect(hamOlcek(1000, 500, [2000, 1000], 'x')).toBe(0.5);
    expect(() => hamOlcek(2000, 1200, [2000, 1000], 'x')).toThrow(/oran farklı/);
  });
});
