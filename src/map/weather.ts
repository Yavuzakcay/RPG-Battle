/**
 * HAVA-H1 (sürümsüz, yalnız görsel): Game Master'ın seçtiği hava katmanının verisi (`data/hava.json`). Kural sürümü,
 * kayıt sürümü, olay ve komut yok; savaş durumunda yalnız `map.weather` (yoksa "Yok"). Mekanik H3'te.
 * Saf modül: çizim `src/ui/weather/WeatherLayer.tsx` (tembel parça). Ana parçaya girmez (Game Master ekranı ve savaş
 * ekranı tembel).
 */
import data from '../../data/hava.json';

export type WeatherBlend = 'screen' | 'normal';
export type PlaceholderKind = 'nokta' | 'cizgi' | 'bulut' | 'yaprak';

export interface WeatherLayerSpec {
  /** Karo çarpanı (karo = `karoPx` × ölçek, dünya pikseli). */
  olcek: number;
  /** Bir karo boyu kayma süresi (sn). */
  sureSn: number;
  /** Karo adımı [x, y] (tam sayı: döngü kesintisiz). */
  yon: [number, number];
}

export interface PlaceholderSpec {
  tur: PlaceholderKind;
  renkler: string[];
  sayi: number;
  boy: [number, number];
  /** Çizgi açısı (derece, yataydan). */
  aci?: number;
}

export interface WeatherDef {
  dosya: string;
  karisim: WeatherBlend;
  /** Bu havaya özel opaklık (yoksa genel `opaklik`). */
  opaklik?: number;
  katmanlar: WeatherLayerSpec[];
  yerTutucu: PlaceholderSpec;
  simsek?: { dosya: string; aralikSn: [number, number]; opaklik: number; sureMs: number };
}

interface WeatherData {
  opaklik: number;
  azamiPx: number;
  karoPx: number;
  yerTutucuPx: number;
  hazir: boolean;
  sira: string[];
  havalar: Record<string, WeatherDef>;
}

export const WEATHER = data as unknown as WeatherData;

/** Seçici sırası: "Yok" ilk. */
export const WEATHER_IDS = WEATHER.sira as readonly string[];
export type WeatherId = string;
export const NO_WEATHER = 'yok';

/** Seçilen hava (bilinmeyen ya da "Yok" → null: hiçbir şey çizilmez). */
export function weatherDef(id: string | undefined | null): WeatherDef | null {
  if (!id || id === NO_WEATHER) return null;
  return WEATHER.havalar[id] ?? null;
}

/** Havanın opaklığı (veri sabiti). */
export const weatherOpacity = (def: WeatherDef): number => def.opaklik ?? WEATHER.opaklik;

export interface LayerPlan {
  /** Karo boyu (ekran pikseli, en çok `azamiPx`). */
  tile: number;
  /**
   * Eksen başına bir karo kayma süresi (sn; 0 = o eksende kayma yok) ve yön işareti. İki eksen ayrı döngü (iç içe iki
   * öğe): her biri yalnız bir karo kayar, katman pencereden yalnız bir karo taşar (bellek), birleşik hız `yon` yönünde.
   */
  xSec: number;
  ySec: number;
  xDir: -1 | 0 | 1;
  yDir: -1 | 0 | 1;
}

const sign = (n: number): -1 | 0 | 1 => (n > 0 ? 1 : n < 0 ? -1 : 0);

/** Katmanların döşeme ve kayma planı: `yon` karo adımı `sureSn × en uzun adım` sürede alınır. */
export function layerPlans(def: WeatherDef): LayerPlan[] {
  return def.katmanlar.map((l) => {
    const tile = Math.min(WEATHER.azamiPx, WEATHER.karoPx * l.olcek);
    const steps = Math.max(1, Math.abs(l.yon[0]), Math.abs(l.yon[1]));
    const total = l.sureSn * steps;
    return {
      tile,
      xSec: l.yon[0] ? total / Math.abs(l.yon[0]) : 0,
      ySec: l.yon[1] ? total / Math.abs(l.yon[1]) : 0,
      xDir: sign(l.yon[0]),
      yDir: sign(l.yon[1]),
    };
  });
}

/** Doku adresi (H2'de `hazir: true`; o zamana dek yer tutucu). */
export const weatherSprite = (file: string): string | null => (WEATHER.hazir ? `hava/${file}.webp` : null);

export interface Particle { x: number; y: number; size: number; color: string; angle: number }

/**
 * Yer tutucu dokunun parçacıkları (deterministik; görsel, savaş Rng'sine dokunmaz): `px` boyutlu karede.
 * Kesintisiz döşenmesi için çizim karo kenarında sarar.
 */
export function placeholderParticles(spec: PlaceholderSpec, px: number, seed = 1): Particle[] {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0x100000000; };
  return Array.from({ length: spec.sayi }, () => ({
    x: rnd() * px,
    y: rnd() * px,
    size: spec.boy[0] + rnd() * (spec.boy[1] - spec.boy[0]),
    color: spec.renkler[Math.floor(rnd() * spec.renkler.length)] ?? '#ffffff',
    angle: spec.aci ?? rnd() * 180,
  }));
}
