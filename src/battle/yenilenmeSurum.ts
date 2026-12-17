/**
 * Görev YENILENME-149 (kural sürümü 149; DECISIONS.md YENILENME-149; SRD 5.2.1 düzeltmesi, yeni mekanik değil): canavar
 * Regeneration'ında 0 HP'den kalkma (`regen_pending`) yalnız SRD metni bunu söyleyen canavarlarda (Troll: "dies only if it starts
 * its turn with 0 Hit Points and doesn't regenerate"; Troll Limb); liste `data/yenilenme.json` `sifirdanKalkar`. Ötekiler (Oni,
 * Shield Guardian: "if it has at least 1 Hit Point"; özgün Lighty, Lightaur) 0 HP'de ölür. 149+ kurulan canavar savaşçısında
 * `regenSifir` yazılır (`create.ts`); alan yoksa (148 ve altı kayıt/replay) eski davranış: her yenilenen 0 HP'den kalkar. Tek sabit.
 */
import data from '../../data/yenilenme.json';

export const YENILENME_VERSION = 149;
/**
 * Görev YENILENME-151 (kural sürümü 151; DECISIONS.md YENILENME-151; SRD 5.2.1 düzeltmesi): ateş/asit hasarının yenilenmeyi
 * bir tur kesmesi ("If the troll takes Acid or Fire damage, this trait doesn't function on the troll's next turn") yalnız aynı
 * listedeki canavarda (Troll ailesi: `sifirdanKalkar`). 151+ kurulan canavar savaşçısında `regenAtesAsit` yazılır; alan yoksa (150 ve
 * altı) eski davranış: her yenilenen ateş/asitle kesilir.
 */
export const YENILENME151_VERSION = 151;
const SIFIRDAN = new Set((data as { sifirdanKalkar: string[] }).sifirdanKalkar);
/** 149+ canavarın 0 HP'den kalkıp kalkmadığı (kimlik veride). */
export const sifirdanKalkar = (monsterId: string): boolean => SIFIRDAN.has(monsterId);
