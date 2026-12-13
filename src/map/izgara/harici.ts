/**
 * Görev V2-HARITA-MEKANIK: harita dosyası dışındaki (Serüven, sefer, yerleşim, hapishane) v1 koordinatları harita kimliğine göre
 * (derleme betiği ve test; uygulama içe aktarmaz). Derlenen haritanın `dis` tablosuna gider. Su efekti listeleri yok: v2'de su
 * harfleri görselden çizildi (su dokusu listeleri geçmez).
 */
import hapishane from '../../../data/hapishane.json';
import seferler from '../../../data/seferler.json';
import seruven from '../../../data/seruven.json';
import senaryolar from '../../../data/sim-senaryolar.json';
import yerlesim from '../../../data/yerlesim.json';
import { hariciKoordinatlar, type KoordinatKaydi } from './koordinat';

const veri = {
  yerlesim, seruven, seferler, hapishane, efekt: {},
  senaryoHarita: new Map((senaryolar as unknown as { scenarios: { id: string; map?: { mapId: string } }[] }).scenarios.flatMap((s) => (s.map ? [[s.id, s.map.mapId] as const] : []))),
};
export const hariciOf = (id: string): KoordinatKaydi[] => hariciKoordinatlar(id, veri).map((x) => x.kayit);
