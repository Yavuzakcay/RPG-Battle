/** Görev ODA-8d: sis arayüzü odasız (tek cihaz) hiçbir şey çizmez; panel oda yokken sisi açtırmaz. */
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import SisKatmani, { SisKalemi, SisPaneli, VARSAYILAN_SIS_ARACI } from './SisKatmani';
import { createMapBattle } from '../../app/setup';
import { combatantFromSheet } from '../../battle';
import { demoCharacters } from '../fixtures';
import { seeded } from '../../sim/balance';
import { hexCenter, hexPoints } from '../../ui/mapView';

describe('ODA-8d: sis arayüzü', () => {
  const ch = demoCharacters()[0]!;
  const s = createMapBattle([combatantFromSheet(ch.sheet, { id: 'pc0', ownerId: ch.id })], { mapId: 'buzul-acik', variantId: 'gunduz' }, seeded(1));
  it('odasız sis katmanı yok', () => {
    expect(renderToStaticMarkup(<svg><SisKatmani gm={false} durum={s.state} hexPoints={hexPoints} onSisli={() => {}} onizle={false} dunya={{ w: 10, h: 10 }} /></svg>)).toBe('<svg></svg>');
    expect(renderToStaticMarkup(<svg><SisKatmani gm odaId="yok" durum={s.state} hexPoints={hexPoints} onSisli={() => {}} onizle dunya={{ w: 10, h: 10 }} /></svg>)).toBe('<svg></svg>');
  });
  it('panel oda yokken sisi açtırmaz; kalem düzenleme kapalıyken yakalamaz', () => {
    const html = renderToStaticMarkup(<SisPaneli odaId="yok" arac={VARSAYILAN_SIS_ARACI} onArac={() => {}} onClose={() => {}} />);
    expect(html).toContain('data-testid="masa-sis-etkin"');
    expect(html).toMatch(/data-testid="masa-sis-etkin"[^>]*disabled/);
    expect(html).not.toContain('masa-sis-hepsini-ac');
    expect(renderToStaticMarkup(<svg><SisKalemi durum={s.state} arac={{ ...VARSAYILAN_SIS_ARACI, duzenle: false }} dunya={{ w: 10, h: 10 }} hexCenter={hexCenter} hexPoints={hexPoints} /></svg>)).toBe('<svg></svg>');
  });
});
