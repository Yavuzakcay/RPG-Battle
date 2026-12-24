/** MALEK-HARITA-V2 eki: seçicide Kara Malek Krateri boss sırasıyla (`data/boss-kademe.json`), son haritada "Final"; kilit yok. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GmScreen, mapRegions, regionOf } from './GmScreen';
import { demoCharacters } from './fixtures';
import { getLang, setLang } from '../i18n';
import { newRoom } from '../oda/model';
import { getMap, isWideMap, maps, pickerVisible, setVarsayilanIzgara } from '../map/maps';
import kademe from '../../data/boss-kademe.json';

/** Boss zinciri + ESKI-HARITA'nın boss'suz ara haritası: teklif sahnesi, son savaştan hemen önce. */
const SIRA = [...kademe.zincirler.malek.sira.slice(0, -1), 'malek-teklif', kademe.zincirler.malek.sira.at(-1)!];
const chars = demoCharacters();
const ekran = (mapId: string) => renderToStaticMarkup(<GmScreen characters={chars} room={newRoom('a', 'Masa', 'now')} onStart={() => {}} onBack={() => {}}
  initial={{ mapId, variantId: getMap(mapId).variants[0]!.id } as never} />);
/** Ekrandaki harita kartları, çizim sırasıyla. */
const kartlar = (html: string) => [...html.matchAll(/<button[^>]*data-map="([^"]+)"[^>]*>.*?<\/button>/gs)]
  .map((m) => ({ id: m[1]!, secili: /aria-checked="true"/.test(m[0]), kapali: /\sdisabled|aria-disabled/.test(m[0]), final: /data-testid="map-final">([^<]*)</.exec(m[0])?.[1] ?? null }));

const lang = getLang();
beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));
afterEach(async () => { await setLang(lang); });

describe('Kara Malek Krateri seçicide', () => {
  it('kartlar boss sırasıyla, teklif sahnesi Saat Kulesi ile Çekirdek Taht arasında; bölge açılınca ilk harita ilk boss', () => {
    expect(kartlar(ekran('malek-ak')).map((k) => k.id)).toEqual(SIRA);
    expect(SIRA.slice(-3)).toEqual(['malek-mor', 'malek-teklif', 'malek-kara']);
    expect(kademe.zincirler.malek.sira).not.toContain('malek-teklif');
    expect(mapRegions(maps.filter((m) => pickerVisible(m))).find((g) => g.id === 'malek')!.list[0]!.id).toBe(SIRA[0]);
  });
  it('öteki bölgelerin sırası değişmedi (kayıt sırası; önce Klasik, sonra geniş, sonra alt bölge)', () => {
    const acik = maps.filter((m) => pickerVisible(m));
    const eski = (m: (typeof maps)[number]) => (regionOf(m) !== (m.bolge ?? '') ? 2 : 0) + Number(isWideMap(m));
    const oteki = mapRegions(acik).filter((g) => g.id !== 'malek');
    expect(oteki.length).toBeGreaterThan(8);
    for (const g of oteki) {
      expect(g.list.map((m) => m.id), g.id).toEqual(acik.filter((m) => regionOf(m) === g.id).sort((a, b) => eski(a) - eski(b)).map((m) => m.id));
    }
  });
  it.each([['tr', 'Final'], ['en', 'Final']] as const)('%s: "Final" yalnız Çekirdek Taht kartında; seçili değilken de seçiliyken de', async (dil, metin) => {
    await setLang(dil);
    for (const secili of ['malek-azurit', 'malek-kara']) {
      const k = kartlar(ekran(secili));
      expect(k.filter((x) => x.secili).map((x) => x.id)).toEqual([secili]);
      expect(k.filter((x) => x.final !== null).map((x) => [x.id, x.final])).toEqual([['malek-kara', metin]]);
    }
    expect(kartlar(ekran('volkan')).some((x) => x.final !== null)).toBe(false);
  });
  it('kilit yok: sekiz harita sondan başa da seçilir, hiçbir kart kapalı değil', () => {
    for (const id of [...SIRA].reverse()) {
      const k = kartlar(ekran(id));
      expect(k.some((x) => x.kapali), id).toBe(false);
      expect(k.find((x) => x.secili)?.id).toBe(id);
    }
  });
});
