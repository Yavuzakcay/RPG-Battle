/**
 * Görev SILAH-AILELERI PR 3a (plan §4.7; yalnız görünüm): takılı element taşının ikon üstü ışıması. Renk taşın türünden, şiddet
 * kademeden (Sv.1 hafif, Sv.2 orta, Sv.3 güçlü; `data/esya-aileleri.json` `isima`); altın yüzeyli ikonda zayıf; taşsızken, efekt
 * ayarı kapalıyken ve "hareketi azalt"ta yok. Saf.
 */
import veri from '../../data/esya-aileleri.json';

const I = (veri as unknown as { isima: { renkler: Record<string, string>; kademe: Record<string, number>; altinCarpan: number } }).isima;

export interface StoneGlow { color: string; strength: number; tier: 1 | 2 | 3 }

export function stoneGlow(stone: { kademe: 1 | 2 | 3; tur: string } | undefined | null,
  opts: { effects: boolean; reducedMotion: boolean; altin?: boolean }): StoneGlow | null {
  if (!stone || !opts.effects || opts.reducedMotion) return null;
  const color = I.renkler[stone.tur];
  const base = I.kademe[String(stone.kademe)];
  if (!color || base === undefined) return null;
  return { color, strength: Math.round(base * (opts.altin ? I.altinCarpan : 1) * 100) / 100, tier: stone.kademe };
}

/** Işıma katmanının CSS'i (ikonun üstüne; tıklamayı geçirir). */
export function stoneGlowStyle(g: StoneGlow): Record<string, string | number> {
  const px = Math.round(4 + 14 * g.strength);
  return {
    position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: '50%', mixBlendMode: 'screen',
    background: `radial-gradient(circle, ${g.color}00 35%, ${g.color} 100%)`, opacity: g.strength, boxShadow: `0 0 ${px}px ${Math.round(px / 2)}px ${g.color}`,
  };
}
