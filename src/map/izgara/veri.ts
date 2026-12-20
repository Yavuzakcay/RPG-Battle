/**
 * Görev V2-HARITA A (Aşama 1): v2 ızgara dosyalarının yükleyicisi. Dosyalar `harita/<bolge>/izgara/<kimlik>.json`
 * (v1 harita JSON'larından ayrı: `harita/*\/*.json` tarayan yükleyici ve betikler bunları görmez). Uygulama bu modülü
 * içe aktarmaz (yalnız testler ve `scripts/v2-izgara.ts`); ana parçaya girmez.
 */
import { izgaraHatalari } from './dogrula';
import { izgaraModeli, type IzgaraModeli, type IzgaraVeri } from './model';
import { cmpCode } from '../../rules/order';

/** Depo kökünden göreli yol → veri. */
export const IZGARA_DOSYALARI: Readonly<Record<string, IzgaraVeri>> = Object.fromEntries(
  Object.entries(import.meta.glob<IzgaraVeri>(['../../../harita/*/izgara/*.json', '!**/*.tasima.json', '!**/*.harita.json'], { eager: true, import: 'default' }))
    .map(([p, v]) => [p.replace(/^(\.\.\/)+/, ''), v]),
);

/** Çalışılan ızgaralar (`ertelendi` olanlar yok: test, tablo ve önizleme onları beklemez). */
export const IZGARALAR: readonly IzgaraVeri[] = Object.values(IZGARA_DOSYALARI).filter((v) => v.durum !== 'ertelendi').sort((a, b) => cmpCode(a.id, b.id));

/** Kimliğe göre doğrulanmış ızgara modeli; yoksa ya da geçersizse hata. */
export function izgaraYukle(id: string, opts: Parameters<typeof izgaraHatalari>[1] = {}): IzgaraModeli {
  const v = IZGARALAR.find((x) => x.id === id);
  if (!v) throw new Error(`Izgara "${id}" yok (harita/<bolge>/izgara/${id}.json)`);
  const e = izgaraHatalari(v, opts);
  if (e.length) throw new Error(e.join('\n'));
  return izgaraModeli(v);
}
