/** Görev HAFIF-ACILIS: giriş ekranının küçük stil dosyası `src/styles.css` ile aynı kuralları taşır (elle düzenlenmez). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error tür tanımı olmayan betik
import { girisCss } from '../../scripts/giris-css.mjs';

describe('giriş ekranının stili', () => {
  it('src/giris.css güncel; değilse: node scripts/giris-css.mjs', () => {
    expect(readFileSync('src/giris.css', 'utf8').replace(/\r\n/g, '\n')).toBe(girisCss());
  });
  it('giriş, arka plan, yükleniyor ve kurtarma kuralları var; savaş kuralları yok', () => {
    const css = girisCss() as string;
    for (const s of ['.menu-bg-layer.on', '.home2-panel', '.home2 .home-card.resume', '.kurtarma', '.sound-panel', '.subclass-notice', ':root', '@font-face']) expect(css, s).toContain(s);
    expect(css).not.toContain('.mb-screen');
  });
});
