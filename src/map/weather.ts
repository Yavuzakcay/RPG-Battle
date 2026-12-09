/**
 * HAVA-H1 (sürümsüz, yalnız görsel): Game Master'ın seçtiği hava katmanının verisi (`data/hava.json`). Kural sürümü,
 * kayıt sürümü, olay ve komut yok; savaş durumunda yalnız `map.weather` (yoksa "Yok"). Mekanik H3'te.
 * Saf modül: çizim `src/ui/weather/WeatherLayer.tsx` (tembel parça). Ana parçaya girmez (Game Master ekranı ve savaş
 * ekranı tembel).
 */
import data from '../../data/hava.json';
import spriteData from '../../data/hava-sprite.json';

export type WeatherBlend = 'screen' | 'normal';

export interface WeatherLayerSpec {
  /** Karo çarpanı (karo = `karoPx` × ölçek, dünya pikseli). */
  olcek: number;
  /** Bir karo boyu kayma süresi (sn). */
  sureSn: number;
  /** Karo adımı [x, y] (tam sayı: döngü kesintisiz). */
  yon: [number, number];
}

export interface WeatherDef {
  dosya: string;
  /** HAVA-H2: doku `public/hava/` altında hazır (yoksa bu hava çizilmez). */
  hazir?: boolean;
  karisim: WeatherBlend;
  /** Bu havaya özel opaklık (yoksa genel `opaklik`). */
  opaklik?: number;
  katmanlar: WeatherLayerSpec[];
  /** Şimşek: görseller (çakış sırasıyla döner), görsel opaklığı, beyaz parlama opaklığı, süre. */
  simsek?: { dosyalar: string[]; opaklik: number; parlama: number; sureMs: number };
}

interface WeatherData {
  opaklik: number;
  azamiPx: number;
  karoPx: number;
  sira: string[];
  havalar: Record<string, WeatherDef>;
}

export const WEATHER = data as unknown as WeatherData;

/** HAVA-H2: sprite boyutları [en, boy] (`npm run hava-sprite`). */
const SPRITE_SIZE = (spriteData as unknown as { boyut: Record<string, [number, number]> }).boyut;

/** Dokunun boy / en oranı (boyut kaydı yoksa kare). */
export const spriteAspect = (file: string): number => {
  const b = SPRITE_SIZE[file];
  return b ? b[1] / b[0] : 1;
};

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
  /** Karo eni ve boyu (ekran pikseli; dokunun oranıyla, en uzun kenar en çok `azamiPx`). */
  tile: number;
  tileH: number;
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
  const aspect = spriteAspect(def.dosya);
  return def.katmanlar.map((l) => {
    const w = WEATHER.karoPx * l.olcek;
    const k = Math.min(1, WEATHER.azamiPx / Math.max(w, w * aspect));
    const tile = Math.round(w * k);
    const tileH = Math.round(w * aspect * k);
    const steps = Math.max(1, Math.abs(l.yon[0]), Math.abs(l.yon[1]));
    const total = l.sureSn * steps;
    return {
      tile,
      tileH,
      xSec: l.yon[0] ? total / Math.abs(l.yon[0]) : 0,
      ySec: l.yon[1] ? total / Math.abs(l.yon[1]) : 0,
      xDir: sign(l.yon[0]),
      yDir: sign(l.yon[1]),
    };
  });
}

/** Doku adresi (HAVA-H2: `hazir` havada `public/hava/<dosya>.webp`; değilse null, katman çizilmez). */
export const weatherSprite = (def: WeatherDef): string | null => (def.hazir ? `hava/${def.dosya}.webp` : null);

/** Şimşek görseli: `n`. çakışın dosyası (sırayla döner). */
export const lightningSprite = (def: WeatherDef, n: number): string | null => {
  const files = def.simsek?.dosyalar ?? [];
  return files.length ? `hava/${files[(Math.max(1, n) - 1) % files.length]}.webp` : null;
};
