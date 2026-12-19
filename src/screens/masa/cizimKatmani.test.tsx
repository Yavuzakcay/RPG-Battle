/** Görev ODA-8e: çizim arayüzü odasız (tek cihaz) hiçbir şey çizmez; kalem dokunuş yakalamaz, panel kilitli der. */
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import CizimKatmani, { CIZIM_RENKLERI, CizimKalemi, CizimPaneli, VARSAYILAN_CIZIM_ARACI } from './CizimKatmani';
import { CIZIM_RENK_SAYISI } from '../../room/masa/cizim';
import { createMapBattle } from '../../app/setup';
import { combatantFromSheet } from '../../battle';
import { demoCharacters } from '../fixtures';
import { seeded } from '../../sim/balance';

describe('ODA-8e: çizim arayüzü', () => {
  const ch = demoCharacters()[0]!;
  const s = createMapBattle([combatantFromSheet(ch.sheet, { id: 'pc0', ownerId: ch.id })], { mapId: 'buzul-acik', variantId: 'gunduz' }, seeded(1));
  it('palet protokolün renk sayısında', () => expect(CIZIM_RENKLERI).toHaveLength(CIZIM_RENK_SAYISI));
  it('odasız katman ve kalem yok', () => {
    expect(renderToStaticMarkup(<svg><CizimKatmani gm={false} durum={s.state} /></svg>)).toBe('<svg></svg>');
    expect(renderToStaticMarkup(<svg><CizimKatmani gm odaId="yok" durum={s.state} /></svg>)).toBe('<svg></svg>');
    expect(renderToStaticMarkup(<svg><CizimKalemi gm={false} arac={VARSAYILAN_CIZIM_ARACI} dunya={{ w: 10, h: 10 }} /></svg>)).toBe('<svg></svg>');
  });
  it('odasız panel kilitli; "Hepsini sil" yalnız Game Master panelinde', () => {
    const oyuncu = renderToStaticMarkup(<CizimPaneli gm={false} arac={VARSAYILAN_CIZIM_ARACI} onArac={() => {}} onClose={() => {}} />);
    expect(oyuncu).toContain('masa-cizim-kapali');
    expect(oyuncu).not.toContain('masa-cizim-hepsi');
    expect(oyuncu).not.toContain('masa-cizim-oyuncular');
    const gm = renderToStaticMarkup(<CizimPaneli gm odaId="yok" arac={VARSAYILAN_CIZIM_ARACI} onArac={() => {}} onClose={() => {}} />);
    expect(gm).toContain('masa-cizim-hepsi');
  });
});
