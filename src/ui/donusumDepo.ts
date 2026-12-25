/**
 * Görev DONUSUM-ANIM: oynayan biçim değişimi ve diriltme animasyonları (yaratık başına en çok bir). Yaprak modül: savaş ekranının
 * jetonu (`JetonFigur`) buradan okur, tembel efekt parçası (`donusumAkis.ts`) buraya yazar; çizen bileşen kaydın içinde gelir, böylece
 * animasyon kodu savaş ekranının parçasına girmez. Durum, kayıt ve oda bunu bilmez.
 */
import { useSyncExternalStore, type ComponentProps, type ComponentType } from 'react';
import type { Combatant } from '../battle/types';
import type { AvatarCircle } from './Avatar';
import type { Uzama } from './tokenSize';

export type FigurProps = ComponentProps<typeof AvatarCircle>;
/** `c` ve `figur`: jetonun güncel hâli; `boy`: bir yaratığın jeton ölçeği (eski biçiminki için). */
export interface CizimProps { kayit: DonusumKaydi; c: Combatant; figur: FigurProps; boy: (c: Combatant) => number; /** BOYUT-GERCEK-2: figürü şu an uzatan kılık (`JetonFigur` çizimi zaten uzatır). */ uzama?: Uzama | null }
/**
 * `donusum`/`donus`: biçime geçiş ve asıl hâle dönüş; `diriltme`; `faz`: bossun faz geçişi; `boy`: boyut değişimi; `uyanis`:
 * Celestial'ın Göksel Uyanış'ı; `uyanma`: uyuyan ejderha uyandı.
 */
export type DonusumTuru = 'donusum' | 'donus' | 'diriltme' | 'faz' | 'boy' | 'uyanis' | 'uyanma';
export interface DonusumKaydi {
  no: number; id: string; tur: DonusumTuru; once: Combatant;
  /** Silüetin rengi (`faz`: bossun kendi rengi); yoksa sıcak beyaz. */
  renk?: string;
  /** `uyanis`: seçilen uyanış (data/celestial.json kimliği; ışığı data/efekt-baglama.json `donusumAnim.uyanis`). */
  uyanis?: string;
  /** ms: süre, başlamadan önceki bekleme (zarlar dönerken eski hâl görünür), kaydın yazıldığı an. */
  sure: number; gecikme: number; an: number;
  /** Eski jeton merkezinin yenisine göre kayması (gövdesi büyüyen yaratıkta merkez kayar). */
  kay: { x: number; y: number };
  Ciz: ComponentType<CizimProps>;
}

let kayitlar: ReadonlyMap<string, DonusumKaydi> = new Map();
const aboneler = new Set<() => void>();
const degis = (m: Map<string, DonusumKaydi>) => { kayitlar = m; for (const f of [...aboneler]) f(); };
const abone = (f: () => void) => { aboneler.add(f); return () => { aboneler.delete(f); }; };

export const donusumKayitlari = (): ReadonlyMap<string, DonusumKaydi> => kayitlar;
/** Yazar (`null`: kaydı kaldırır). */
export function donusumYaz(liste: ReadonlyArray<readonly [string, DonusumKaydi | null]>): void {
  if (!liste.length) return;
  const m = new Map(kayitlar);
  for (const [id, k] of liste) { if (k) m.set(id, k); else m.delete(id); }
  degis(m);
}
/** Süresi dolan kayıt; arada aynı yaratık yeniden değiştiyse yenisine dokunmaz. */
export function donusumBitti(id: string, no: number): void { if (kayitlar.get(id)?.no === no) donusumYaz([[id, null]]); }
export function donusumTemizle(): void { if (kayitlar.size) degis(new Map()); }

const yok = () => undefined;
export const useDonusumKaydi = (id: string): DonusumKaydi | undefined => useSyncExternalStore(abone, () => kayitlar.get(id), yok);
export const useDonusumKayitlari = (): ReadonlyMap<string, DonusumKaydi> => useSyncExternalStore(abone, donusumKayitlari, donusumKayitlari);
