/**
 * Görev YUZEY-GECIS-IKI-YUZ (yalnız görünüm): iki yüzlü geçiş şeridinin çizimi. Doku listesi (`data/sprite-mevcut.json`
 * `doku`) burada yüz dosyalarını içerecek biçimde taklit edilir (dosyalar diskte olmasa da çizim yolu sınanır; görsel okunmaz).
 * Kenar başına iki şerit: kenarın sahibinin yüzü (çevrilmez) ve komşunun yüzü (yatay çevrilir), ikisi de yüz maskesiyle (`-sf`).
 */
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import type { Offset } from '../rules/hex';

vi.mock('../../data/sprite-mevcut.json', async (orig) => {
  const m = (await orig()) as { default: { sprites: string[]; doku?: string[] } };
  return { default: { ...m.default, doku: [...new Set([...(m.default.doku ?? []), 'doku/gecis-su-yag', 'doku/gecis-yag-su', 'doku/gecis-su-gres'])] } };
});

const { zoneLook } = await import('./sprites');
const { SurfaceLayer } = await import('./SpriteZone');

const W = 40;
const center = (h: Offset) => ({ x: h.col * W * 0.75, y: h.row * W * 0.866 + (h.col % 2 ? W * 0.433 : 0) });
const pts = (h: Offset, scale = 1) => {
  const c = center(h);
  return Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return `${(c.x + Math.cos(a) * (W / 2) * scale).toFixed(1)},${(c.y + Math.sin(a) * (W / 2) * scale).toFixed(1)}`; }).join(' ');
};
const ZONE: Record<string, { spellId: string; surface?: 'water' | 'oil' }> = {
  su: { spellId: 'surface:water', surface: 'water' }, yag: { spellId: 'surface:oil', surface: 'oil' }, gres: { spellId: 'spells:grease' },
};
/** İki altıgen (sol A, sağ B); dönen: şerit öğeleri (ad, yüz, çevrik mi, maske). */
function strips(a: string, b: string) {
  const ha = [{ col: 0, row: 0 }], hb = [{ col: 1, row: 0 }];
  const item = (k: string, hs: Offset[]) => ({ id: k, look: zoneLook(ZONE[k]!, hs)!, hexes: hs });
  const html = renderToStaticMarkup(createElement(SurfaceLayer, { items: [item(a, ha), item(b, hb)], animate: true, hexW: W, base: '/', hexPoints: pts, hexCenter: center }));
  return [...html.matchAll(/<g transform="([^"]*)" data-strip="([^"]*)" data-face="([^"]*)"><rect [^>]*mask="url\(#[^)]*-(\w+)\)"/g)]
    .map((m) => ({ name: m[2]!, face: m[3]!, flip: m[1]!.includes('scale(-1 1)'), mask: m[4]! }))
    .sort((x, y) => x.face.localeCompare(y.face));
}

describe('YUZEY-GECIS-IKI-YUZ: çizim', () => {
  it('su|yağ: su yüzü gecis-su-yag, yağ yüzü gecis-yag-su; iki yönde aynı yüzler, yüz maskesi', () => {
    // Sahip (over kenarı) öncelikle belirlenir; hangi tür sahip olursa olsun her yüz kendi altıgeninin tarafında.
    for (const [a, b] of [['su', 'yag'], ['yag', 'su']] as const) {
      const s = strips(a, b);
      expect(s).toHaveLength(2);
      expect(s.every((x) => x.mask === 'sf')).toBe(true);
      expect(s.find((x) => !x.flip)!.face).toBe('own');
      expect(s.find((x) => x.flip)!.face).toBe('nb');
      expect(s.map((x) => x.name).sort()).toEqual(['doku/gecis-su-yag', 'doku/gecis-yag-su']);
    }
  });

  it('su|gres: su yüzü gecis-su-gres, gres yüzü gecis-su-yag (paylaşılan dosya)', () => {
    for (const [a, b] of [['su', 'gres'], ['gres', 'su']] as const) {
      const s = strips(a, b);
      expect(s.map((x) => x.name).sort()).toEqual(['doku/gecis-su-gres', 'doku/gecis-su-yag']);
      expect(s.every((x) => x.mask === 'sf')).toBe(true);
    }
  });

  it('yüzün türü kendi altıgeniyle eşleşir (sahibin yüzü sahibin türünden)', () => {
    const own = (a: string, b: string) => strips(a, b).find((x) => x.face === 'own')!.name;
    const nb = (a: string, b: string) => strips(a, b).find((x) => x.face === 'nb')!.name;
    // Hangisi sahip olursa olsun: sahip su ise own = su yüzü, değilse nb = su yüzü.
    const suYuz = (a: string, b: string, f: string) => (own(a, b) === f) !== (nb(a, b) === f);
    expect(suYuz('su', 'yag', 'doku/gecis-su-yag')).toBe(true);
    expect(suYuz('su', 'gres', 'doku/gecis-su-gres')).toBe(true);
  });
});
