/**
 * Görev V2-HARITA-MEKANIK: oynanır v2 haritalar. Derlenmiş dosya ızgaradan yeniden üretilenle aynı (elle düzenlenmez), geçerli,
 * her onaylı ızgara derlenmiş, Medium gövde ana yolları yürür, görseller yerinde.
 */
import { describe, expect, it } from 'vitest';
import { RAW_MAPS, V2_FILES, disHexler, loadMap, validateMap, type RawMap } from '../maps';
import { izgaraModeli } from './index';
import { IZGARALAR } from './veri';
import { derleHarita, derleYeni } from './derle';
import { hariciOf } from './harici';
import { gecitRaporu } from './gecit';

const GORSELLER = new Set(Object.keys(import.meta.glob('../../../public/maps/*/*.webp')).map((p) => p.replace('../../../public/', '')));
const modeller = new Map(IZGARALAR.filter((v) => v.durum === 'onayli').map((v) => [v.id, izgaraModeli(v)]));
const rawOf = (id: string): RawMap => RAW_MAPS.find((m) => m.id === id) as RawMap;
/** Görev EJDER-MEZARI: v1'i olmayan yeni harita (`v1: null` + `harita` bloğu) kendi yolundan derlenir. */
const yeniMi = (id: string): boolean => { const v = IZGARALAR.find((x) => x.id === id); return !!v && v.v1 === null && !!v.harita; };

describe('oynanır v2 haritalar', () => {
  it('onaylı ızgaraların hepsi derlenmiş; derlenmişlerin hepsi onaylı', () => {
    expect(Object.values(V2_FILES).map((m) => m.id).sort()).toEqual([...modeller.keys()].filter((id) => IZGARALAR.find((v) => v.id === id)?.v1 === id || yeniMi(id)).sort());
  });
  for (const [yol, dosya] of Object.entries(V2_FILES)) {
    it(`${dosya.id}: güncel, geçerli, geçitler açık`, () => {
      const { harita, sorunlar } = yeniMi(dosya.id) ? derleYeni(modeller.get(dosya.id)!)
        : derleHarita(modeller.get(dosya.id)!, rawOf(dosya.id), (id) => (rawOf(id) ? { raw: rawOf(id), model: modeller.get(id) ?? null } : null), hariciOf(dosya.id));
      expect(sorunlar).toEqual([]);
      const { note: _n, ...d } = dosya as RawMap & { note?: string };
      expect(JSON.parse(JSON.stringify(harita)), `${yol}: npm run v2-derle -- ${dosya.id}`).toEqual(d);
      // EJDER-MEZARI (kullanıcı kararı 2026-12-17): v1'i olmayan haritanın görseli ham kaynaktan yalnız kullanıcının makinesinde
      // üretilir (`npm run v2-derle -- <kimlik> --gorsel`); görsel gelene dek yalnız "görsel yok" denetimi atlanır, gelince denetlenir.
      const gorselBekliyor = (e: string) => yeniMi(dosya.id) && /: görsel yok "/.test(e);
      expect(validateMap(dosya, { images: GORSELLER }).filter((e) => !gorselBekliyor(e))).toEqual([]);
      expect(gecitRaporu(dosya).sorunlar).toEqual([]);
      const m = loadMap(dosya);
      expect(m.hexFeet).toBe(3);
      expect(m.startZones.players.length).toBeGreaterThanOrEqual(10);
      // Serüven/sefer/yerleşim/hapishane verisinin her listesi oyun içinde bu haritanın altıgenlerine çevrilir.
      for (const k of hariciOf(dosya.id)) for (const [c, r] of disHexler(dosya.id, (typeof (k.deger as unknown[])[0] === 'number' ? [k.deger] : k.deger) as Array<[number, number]>, 2)) expect(c <= m.size.cols && r <= m.size.rows, k.yol).toBe(true);
      expect(Object.keys(dosya.dis ?? {}).length > 0).toBe(hariciOf(dosya.id).length > 0);
    });
  }
  it('NESNE-GORUNUM: köprü dışındaki nesnenin `resimde` kararı yoksa, nesne ya da varyant tanınmıyorsa derleme sorun yazar', () => {
    const m = modeller.get('dag-karakol')!, dene = (resimde: Record<string, boolean | string[]>) =>
      derleHarita({ ...m, veri: { ...m.veri, resimde } }, rawOf('dag-karakol'), () => null, hariciOf('dag-karakol'));
    expect(dene({ kapi: true, kol: false }).sorunlar).toEqual(['resimde: "balista" (ballista) için karar yok']);
    expect(dene({ kapi: ['aksam'], kol: false, balista: false, fici: true }).sorunlar).toEqual(['resimde: "kapi" için "aksam" varyantı yok', 'resimde: "fici" nesnesi yok']);
    expect(dene({ kapi: ['gece'], kol: false, balista: false }).harita.objects!.map((o) => o.resimde)).toEqual([['gece'], undefined, undefined]);
    const kopru = modeller.get('dag-kopru')!;
    expect(derleHarita({ ...kopru, veri: { ...kopru.veri, resimde: {} } }, rawOf('dag-kopru'), () => null, hariciOf('dag-kopru')).sorunlar).toEqual([]);
  });
});
