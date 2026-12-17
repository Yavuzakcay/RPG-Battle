/**
 * Görev LAV-GOLU-153 (kural sürümü 153, kayıt sürümü 43): Lav Gölü (`volkan`) v2 ızgarası 35×17 → 62×31, Gargantuan (37 altıgen)
 * krater ağzına sığar. Eski v2 hâli `volkan.s145.harita.json` olarak dondu: 152 ve altında başlamış savaş ve kayıt onu açar.
 * Krater ağzı Alev (`f`), lav denizi ölümcül (`~`); uyuyan ejderha yuvası ağzın ortası, `tutsak-dragon` seçilebilir.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import kural from '../../data/kural-surumu.json';
import { V2_DONMUS_FILES, getMap, haritaOf, haritaSecimi, setVarsayilanIzgara } from '../map/maps';
import { dragonSetup } from '../app/setup';
import { bodyOf } from './body';
import { LAV_GOLU_VERSION } from './lavGoluSurum';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from '../sim/balance';

const boyut = (m: { tiles: string[][] | string[] }) => `${m.tiles[0]!.length}×${m.tiles.length}`;

describe('LAV-GOLU-153: Lav Gölü sürümlü harita', () => {
  beforeAll(() => setVarsayilanIzgara(2));
  afterAll(() => setVarsayilanIzgara(1));

  it('güncel kural sürümü 153, dondurulmuş eski hâl 153 altında', () => {
    expect(LAV_GOLU_VERSION).toBe(153);
    expect(kural.surum).toBeGreaterThanOrEqual(LAV_GOLU_VERSION);
    const donmus = Object.values(V2_DONMUS_FILES).filter((m) => m.id === 'volkan');
    expect(donmus.map((m) => m.donmus?.surumAlti)).toEqual([LAV_GOLU_VERSION]);
  });

  it('152 savaşı eski 35×17, 153 savaşı yeni 62×31 haritayı açar', () => {
    const eski = getMap('volkan', { izgara: 2, surum: 152 });
    const yeni = getMap('volkan', { izgara: 2, surum: 153 });
    expect(boyut(eski)).toBe('35×17');
    expect(eski.haritaSurum).toBeUndefined();
    expect(boyut(yeni)).toBe('62×31');
    expect(yeni.haritaSurum).toBe(LAV_GOLU_VERSION);
    // Seçici ve kurulum (sürümsüz): güncel hâl.
    expect(boyut(getMap('volkan', { izgara: 2 }))).toBe('62×31');
    // Varyant kurulurken harita sürümü kaybolmaz.
    expect(getMap('volkan', { izgara: 2, surum: 153, variantId: 'uyuyan-ejderha' }).haritaSurum).toBe(LAV_GOLU_VERSION);
  });

  it('savaş durumundaki harita: haritaSurum yoksa (eski kayıt) dondurulmuş hâl', () => {
    expect(boyut(haritaOf({ id: 'volkan', izgara: 2 })!)).toBe('35×17');
    expect(boyut(haritaOf({ id: 'volkan', izgara: 2, haritaSurum: 153 })!)).toBe('62×31');
    expect(haritaSecimi({ izgara: 2 })).toEqual({ izgara: 2, surum: 0 });
    expect(haritaSecimi({ izgara: 2, haritaSurum: 153 })).toEqual({ izgara: 2, surum: 153 });
    expect(haritaSecimi(undefined)).toEqual({ izgara: 1 });
  });

  it('krater ağzı Alev, lav ölümcül; uyuyan ejderha yuvası ağızda ve Captive Dragon seçilebilir', () => {
    const m = getMap('volkan', { izgara: 2, surum: 153, variantId: 'uyuyan-ejderha' });
    const say = (ch: string) => m.tiles.reduce((n, r) => n + [...r].filter((x) => x === ch).length, 0);
    expect(say('f')).toBe(22);
    expect(say('~')).toBeGreaterThan(1000);
    expect(dragonSetup('volkan', 'uyuyan-ejderha')?.dragons).toContain('tutsak-dragon');
  });
});

describe('LAV-GOLU-153: Gargantuan krater ağzında', () => {
  beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
  afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

  it('uyuyan Kadim Kızıl 37 altıgeniyle ağzın ortasında, hiçbiri lav ya da engel değil', () => {
    const base = SCENARIOS.find((s) => s.id === 'volkan-ejder-ancient')!;
    const st = setupBattle(base, seeded(1), 20);
    expect(st.kuralSurumu).toBeGreaterThanOrEqual(LAV_GOLU_VERSION);
    expect(st.map?.haritaSurum).toBe(LAV_GOLU_VERSION);
    const ejder = Object.values(st.combatants).find((c) => c.asleep)!;
    expect(ejder.size).toBe('G');
    const govde = bodyOf(st, ejder);
    expect(govde).toHaveLength(37);
    const harfler = govde.map((h) => st.map!.tiles[h.row]![h.col]!);
    expect(harfler.filter((h) => h === 'f').length).toBeGreaterThanOrEqual(20);
    expect(harfler.every((h) => h === 'f' || h === '.' || h === 'r')).toBe(true);
  });
});
