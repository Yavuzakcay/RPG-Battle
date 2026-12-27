/**
 * Görev KARADUL-ADLARI: Karadul Çemberi'nin dört biçiminin ve 14. seviye özelliğinin görünen adı değişti; kimlikler aynı. Kayıtlı savaşta
 * yazılı ad, kimliğinden (`shape_changed` biçimi, özellik anahtarı) bugünkü ada çevrilir; olay günlüğündeki özellik adı (`label`, `what`)
 * da kaydın kendi eski adıyla eşleşiyorsa. Yalnız görünen ad; kural ve kayıt sürümü aynı.
 */
import { ANA_KEY } from '../battle/karadul';
import { KARADUL_ANA, KARADUL_BICIMLERI } from '../battle/karadulBicim';

const AD = new Map(KARADUL_BICIMLERI.map((b) => [b.id, b.tr]));
type Kayit = Record<string, unknown>;

const gez = (x: unknown, is: (o: Kayit) => void): void => {
  if (!x || typeof x !== 'object') return;
  if (!Array.isArray(x)) is(x as Kayit);
  for (const v of Object.values(x)) gez(v, is);
};

/** Ayrıştırılmış kaydı yerinde düzeltir. Kendi adı eski ada eşit olan karaktere dokunulmaz (yalnız kimliği tutan ad). */
export function karadulAdlariniYenile(x: unknown): void {
  const eski = new Set<string>();
  gez(x, (o) => {
    if (typeof o.name !== 'string') return;
    const yeni = o.key === ANA_KEY ? KARADUL_ANA.tr : typeof o.form === 'string' ? AD.get(o.form) : undefined;
    if (!yeni || yeni === o.name) return;
    if (o.key === ANA_KEY) eski.add(o.name);
    o.name = yeni;
  });
  if (eski.size) gez(x, (o) => { for (const k of ['label', 'what']) if (typeof o[k] === 'string' && eski.has(o[k] as string)) o[k] = KARADUL_ANA.tr; });
}
