/**
 * Görev V2-HARITA-MEKANIK: oynanır v2 haritalar. Derlenmiş dosya ızgaradan yeniden üretilenle aynı (elle düzenlenmez), geçerli,
 * her onaylı ızgara derlenmiş, Medium gövde ana yolları yürür, görseller yerinde.
 */
import { describe, expect, it } from 'vitest';
import { RAW_MAPS, V2_FILES, disHexler, loadMap, validateMap, type RawMap } from '../maps';
import { izgaraModeli } from './index';
import { IZGARALAR } from './veri';
import { derleHarita } from './derle';
import { hariciOf } from './harici';
import { gecitRaporu } from './gecit';

const GORSELLER = new Set(Object.keys(import.meta.glob('../../../public/maps/*/*.webp')).map((p) => p.replace('../../../public/', '')));
const modeller = new Map(IZGARALAR.filter((v) => v.durum === 'onayli').map((v) => [v.id, izgaraModeli(v)]));
const rawOf = (id: string): RawMap => RAW_MAPS.find((m) => m.id === id) as RawMap;

describe('oynanır v2 haritalar', () => {
  it('onaylı ızgaraların hepsi derlenmiş; derlenmişlerin hepsi onaylı', () => {
    expect(Object.values(V2_FILES).map((m) => m.id).sort()).toEqual([...modeller.keys()].filter((id) => IZGARALAR.find((v) => v.id === id)?.v1 === id).sort());
  });
  for (const [yol, dosya] of Object.entries(V2_FILES)) {
    it(`${dosya.id}: güncel, geçerli, geçitler açık`, () => {
      const { harita, sorunlar } = derleHarita(modeller.get(dosya.id)!, rawOf(dosya.id), (id) => (rawOf(id) ? { raw: rawOf(id), model: modeller.get(id) ?? null } : null), hariciOf(dosya.id));
      expect(sorunlar).toEqual([]);
      const { note: _n, ...d } = dosya as RawMap & { note?: string };
      expect(JSON.parse(JSON.stringify(harita)), `${yol}: npm run v2-derle -- ${dosya.id}`).toEqual(d);
      expect(validateMap(dosya, { images: GORSELLER })).toEqual([]);
      expect(gecitRaporu(dosya).sorunlar).toEqual([]);
      const m = loadMap(dosya);
      expect(m.hexFeet).toBe(3);
      expect(m.startZones.players.length).toBeGreaterThanOrEqual(10);
      // Serüven/sefer/yerleşim/hapishane verisinin her listesi oyun içinde bu haritanın altıgenlerine çevrilir.
      for (const k of hariciOf(dosya.id)) for (const [c, r] of disHexler(dosya.id, (typeof (k.deger as unknown[])[0] === 'number' ? [k.deger] : k.deger) as Array<[number, number]>, 2)) expect(c <= m.size.cols && r <= m.size.rows, k.yol).toBe(true);
      expect(Object.keys(dosya.dis ?? {}).length > 0).toBe(hariciOf(dosya.id).length > 0);
    });
  }
});
