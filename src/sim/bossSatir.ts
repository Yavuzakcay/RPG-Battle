/**
 * `data/sim-boss.json` boss satırları, düşman listeleri çözülmüş hâliyle. Mahşer kadro satırı (`kadro: "<ad>"`) listesini
 * oyunun da okuduğu ortak veriden alır (`data/mahser-kadro.json`; Game Master seçicisi `src/app/kadro.ts`): Normal ve Kolay
 * aynı liste. Ölçüm betikleri ve testler satırları buradan okur.
 */
import kadro from '../../data/mahser-kadro.json';
import data from '../../data/sim-boss.json';

type Liste = Record<string, number>;
const KADROLAR = kadro.kadrolar as unknown as Record<string, { dusmanlar: Liste }>;

export interface BossSatiri { id: string; ad: string; senaryo: string; seviye: number; normal: Liste; kolay: Liste; [alan: string]: unknown }

const satirlar = (data as unknown as { bosslar: Array<Partial<BossSatiri> & { id: string; kadro?: string }> }).bosslar;
export const bossSatirlari = satirlar.map((b): BossSatiri => {
  if (!b.kadro) return b as BossSatiri;
  const liste = KADROLAR[b.kadro]?.dusmanlar;
  if (!liste) throw new Error(`Mahşer kadrosu yok: ${b.kadro} (${b.id})`);
  return { ...b, normal: { ...liste }, kolay: { ...liste } } as BossSatiri;
});
/** `data/sim-boss.json` ile aynı biçim. */
export default { ...data, bosslar: bossSatirlari };
