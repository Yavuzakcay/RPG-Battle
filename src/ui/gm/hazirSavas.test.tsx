/** Görev HAZIR-SAVAS: kurulumdaki seçici, tek savaşın kartı ve savaş sonunda yalnız görevin sonucu. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { hazirSavasi } from '../../app/hazirSavas';
import type { BattleState } from '../../battle/types';
import { getLang, setLang, t } from '../../i18n';
import { TABLO_ZORLUKLAR } from '../../journey/akinTablo';
import { AkinKarti } from '../../screens/akin/AkinKarti';
import { GorevSonucu } from '../GorevSeridi';
import HazirSavas from './HazirSavas';

const lang = getLang();
afterEach(async () => { await setLang(lang); });
const ciz = (mapId: string, secili: Parameters<typeof HazirSavas>[0]['secili'], seviyeler = [5, 5, 5, 5]) =>
  renderToStaticMarkup(<HazirSavas mapId={mapId} variantId="v" seviyeler={seviyeler} secili={secili} dokunulmadi sigar={() => true} onSec={() => {}} onKendim={() => {}} />);

describe('HAZIR-SAVAS seçici', () => {
  it('kapalı gelir ("Kendim kurayım"); tabloda olmayan haritada yok', () => {
    const h = ciz('kale-onu', null);
    expect(h).toMatch(/aria-checked="true" class="on">Kendim kurayım/);
    expect(h).not.toContain('akin-tkart');
    expect(ciz('malek-kara', null)).toBe('');
  });
  it('seçiliyken bant, dört zorluk kartı ve can notu; bant dışında uyarı', () => {
    const h = ciz('kale-onu', { bant: 2, zorluk: 'normal', can: 1.3 });
    for (const z of TABLO_ZORLUKLAR) expect(h).toContain(`data-testid="akin-kart-${z}"`);
    expect(h.match(/aria-checked="true" data-testid="akin-kart-normal"/)).toBeTruthy();
    expect(h).toContain('Canları partine göre %130.');
    expect(h).not.toContain('akin-bant-uyari');
    expect(ciz('kale-onu', { bant: 5, zorluk: 'kabus', can: 1 })).toContain('akin-bant-uyari');
  });
  it('kart yalnız bu savaşı anlatır: tema, düşmanlar, görev; derece ve savaş sayısı yok', async () => {
    for (const dil of ['tr', 'en'] as const) {
      await setLang(dil);
      const h = hazirSavasi('kale-onu', 2, 'normal', [5, 5, 5, 5])!;
      const k = renderToStaticMarkup(<AkinKarti akin={h.akin} savas={h} secili={false} onPick={() => {}} />);
      expect(k).toMatch(/\d\s×\s/);
      for (const yok of [t().akin.noBest, t().akin.finalLabel, h.akin.ad[dil], t().akin.battles(h.akin.savaslar.length)]) expect(k).not.toContain(yok);
    }
  });
});

describe('HAZIR-SAVAS savaş sonu', () => {
  it('ödül ve koşu cümlesi yok; başarısız görevde yalnız görevin sonucu', () => {
    const pc = { id: 'pc1', side: 'party', hp: 5, life: 'alive' };
    const s = { status: 'finished', winner: 'enemies', round: 7, combatants: { pc1: pc }, order: ['pc1'],
      goals: { ad: { tr: 'Köprüyü tut', en: 'Hold the bridge' }, mode: 'all', list: [{ id: 'a', kind: 'reach', hexes: [] }], fail: [{ kind: 'rounds', rounds: 6 }] } } as unknown as BattleState;
    const h = renderToStaticMarkup(<GorevSonucu state={s} akin={false} />);
    expect(h).toContain('Görev başarısız:');
    expect(h).toContain('Köprüyü tut');
    expect(h).not.toMatch(/ödül|akın|parti/i);
  });
});
