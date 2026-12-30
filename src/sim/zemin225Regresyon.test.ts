/**
 * Kural sürümü 225 (ZEMIN-SRD) regresyonu: zorlu buz ve kum, rüzgâr, yağış, sıcak ve partinin yurt zemini olmayan savaşta **225 = 224**
 * (Kale, Mağara; 1 tohum, 5 ft). 224 savaşı işaretlenmiş dokuz haritanın dondurulmuş eski hâlini açar. 3 ft'te de: `$env:ZEMIN225_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ZEMIN225_VERSION } from '../battle/zemin225Surum';
import { V2_DONMUS_FILES, V2_FILES, getMap, haritaOf, setVarsayilanIzgara } from '../map/maps';
import { terrainOf } from '../map/terrain';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.ZEMIN225_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('ZEMIN-SRD: değişen zemini olmayan savaş aynı', () => {
  it('güncel sürüm en az ZEMIN225_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(ZEMIN225_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, ZEMIN225_VERSION)).toBe(signature(id, 1, ZEMIN225_VERSION - 1));
    }, 1_800_000);
  }
});

describe('ZEMIN-SRD: işaretlenen haritalar', () => {
  const donmus = Object.values(V2_DONMUS_FILES).filter((m) => m.donmus?.surumAlti === ZEMIN225_VERSION);
  it('dokuz harita (Buzul dört, Çöl beş) eski hâliyle dondu', () => {
    expect(donmus.map((m) => m.id).sort()).toEqual(['buzul-acik', 'buzul-kamp', 'buzul-kayalik', 'buzul-tapinak', 'col-ejder-mezari', 'col-gemi-enkazi', 'col-kanyon-nehri', 'col-sutun-harabesi', 'col-vaha']);
  });
  it.each(donmus.map((m) => [m.id, m] as const))('%s: 224 eski zemin, 225 yalnız düz zeminde derin kar/kum; başlangıçlar aynı; zorlu alan en çok üçte bir', (id, eski) => {
    const yeni = Object.values(V2_FILES).find((m) => m.id === id)!;
    const satir = (surum: number) => getMap(id, { izgara: 2, surum }).tiles.map((r) => [...r].join(''));
    expect(satir(224)).toEqual([...eski.tiles]);
    expect(satir(225)).toEqual([...yeni.tiles]);
    expect(haritaOf({ id, izgara: 2 })!.tiles.map((r) => [...r].join(''))).toEqual([...eski.tiles]);
    const fark = eski.tiles.flatMap((r, i) => [...(r as string)].map((ch, j) => [ch, (yeni.tiles[i] as string)[j]!] as const)).filter(([a, b]) => a !== b);
    expect(fark.length).toBeGreaterThan(10);
    expect(new Set(fark.map(([a, b]) => `${a}${b}`)).size).toBeLessThanOrEqual(2);
    for (const [a, b] of fark) expect([a, (id.startsWith('buzul') ? 'q' : 'dD').includes(b)]).toEqual(['.', true]);
    expect(yeni.startZones).toEqual(eski.startZones);
    // Yürünebilir alan: geçilmez, düşülen ve yüzülen altıgen hariç.
    const yurunur = yeni.tiles.flatMap((r) => [...(r as string)]).filter((ch) => !['blocked', 'deadly'].includes(terrainOf(ch).movement) && ch !== 'w' && ch !== 'u');
    const zorlu = yurunur.filter((ch) => terrainOf(ch).movement === 'difficult');
    expect(zorlu.length / yurunur.length).toBeLessThanOrEqual(1 / 3);
  });
});
