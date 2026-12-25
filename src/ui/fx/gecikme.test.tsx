/**
 * Görev EFEKT-GECIKME (yalnız görünüm): gecikmesi olan efekt, animasyonlu da olsa, sırası gelene dek görünmez. `FxShots`ın bütün çizim
 * yolları gerçek tarayıcıda: `scripts/efekt-gecikme-e2e.mjs`.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FX } from './fxPlan';
import { gelinceGor, Strip } from './Strip';

const ciz = (ek: Partial<Parameters<typeof Strip>[0]>) => renderToStaticMarkup(<svg><Strip s={FX['alan-fireball']!} x={0} y={0} w={10} h={10} animated {...ek} /></svg>);
/** Şeridin kutusunun stili (içindeki görüntünün değil). */
const kutu = (html: string) => /<svg class="fx-e1[^>]*?style="([^"]*)"/.exec(html)?.[1] ?? '';

describe('gecikmeli efekt sırası gelene dek görünmez', () => {
  it('tek seferlik, döngülü ve sabit kare: gecikmede gizli başlar, gecikmesizde ve zincirin eksi gecikmesinde aynen', () => {
    for (const ek of [{}, { loop: true }, { hold: true }, { animated: false }]) {
      expect(kutu(ciz({ ...ek, delay: 700 })), JSON.stringify(ek)).toContain('animation:fx-appear 1ms step-end 700ms backwards');
      for (const delay of [0, -40]) expect(ciz({ ...ek, delay }), JSON.stringify(ek)).not.toContain('fx-appear');
    }
    expect(gelinceGor(0)).toBeUndefined();
  });
  it('saydamlık ve renk korunur; kendi belirişi olan simge kendi animasyonuyla bekler', () => {
    expect(kutu(ciz({ delay: 700, style: { opacity: 0.65 } }))).toMatch(/fx-appear.*opacity:0\.65/);
    expect(kutu(ciz({ delay: 700, hue: 40 }))).toMatch(/fx-appear.*hue-rotate\(40deg\)/);
    expect(kutu(ciz({ delay: 700, style: { animation: 'fx-simge 1.1s ease-out 700ms both' } }))).not.toContain('fx-appear');
  });
  it('bekleyiş yalnız görünürlükle (saydamlığa dokunmaz) ve hareketi azaltta da işler', async () => {
    const { readFileSync } = await import('node:fs');
    const [genel, fxCss] = ['src/styles.css', 'src/ui/fx/fx.css'].map((d) => readFileSync(d, 'utf8') as string);
    expect(genel).toContain('@keyframes fx-appear { from { visibility: hidden; } }');
    expect(fxCss).not.toContain('@keyframes fx-appear');
    // Hareketi azaltta animasyonu kapatan kurallar sabit (`.still`) parçanın bekleyişini kapatmaz.
    for (const ad of ['fx-simge', 'fx-link', 'fx-kor']) expect(fxCss).toMatch(new RegExp(`prefers-reduced-motion: reduce\\).*\\.${ad}:not\\(\\.still\\)`));
  });
});
