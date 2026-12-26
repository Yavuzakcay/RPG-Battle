/**
 * Görev BOSS-ATOLYESI (A3, kural sürümü 124+): faz listesi ve iki savunmanın savaşçıya kopyalanması (canavar kaydı, `bossProfili`,
 * Game Master'ın kayıtlı canavarı aynı yoldan). Faz görseli kurulumda çözülür (`boss-gorsel.json` anahtarı → `public/` yolu; yol ya
 * da data URL olduğu gibi); faz olayı görsel taşımaz, reducer savaşçının kopyasından okur (replay veri dosyasından bağımsız). Saf.
 */
import gorselData from '../../data/boss-gorsel.json';
import type { BuyusuzSilah, FazBlock } from '../data';
import type { Avatar, Combatant } from './types';

type GorselKaydi = { dosya?: string | null; ortak?: string; olcek?: number };
const GORSEL = gorselData as unknown as Record<string, unknown>;
const SECTIONS = ['ana', 'mahser', 'gorseller', 'kadim', 'mucevher'] as const;

/** `boss-gorsel.json` anahtarının kaydı (bölümler sırayla; `ortak` bir kez izlenir). */
export function bossGorsel(key: string): GorselKaydi | undefined {
  for (const s of SECTIONS) {
    const e = (GORSEL[s] as Record<string, GorselKaydi> | undefined)?.[key];
    if (e) return e.ortak && e.ortak !== key ? bossGorsel(e.ortak) ?? e : e;
  }
  return undefined;
}

/**
 * Boss profilinin jetonu (`gorsel` anahtarından): savaş (`withBossProfil`) ve kartlar (`sheetFoeAvatar`) aynı işlevi kullanır.
 * Anahtar yoksa ya da görseli hazır değilse `undefined`: jeton kâğıttan (`sheetAvatar`).
 */
export function bossAvatar(gorsel: string | undefined, name: string): Avatar | undefined {
  const g = gorsel ? bossGorsel(gorsel) : undefined;
  if (!g?.dosya) return undefined;
  const words = name.split(' ');
  const label = words.length > 1 ? `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}` : name.slice(0, 2);
  return { src: g.dosya, bg: '#6b2a2f', label, ...(g.olcek ? { scale: g.olcek } : {}) };
}

/** Görsel değeri yol ya da data URL mi (anahtar değil). */
const isPath = (g: string): boolean => g.startsWith('data:image/') || g.includes('/') || /\.(webp|png|jpe?g)$/i.test(g);

/** Faz görselinin jeton yolu (çözülemezse `undefined`: jeton değişmez). */
export function fazGorselSrc(g: string | undefined): string | undefined {
  if (!g) return undefined;
  if (isPath(g)) return g;
  return bossGorsel(g)?.dosya ?? undefined;
}

/** Doğrulama için: görsel anahtarı biliniyor ya da yol/data URL. */
export const fazGorselOk = (g: string): boolean => isPath(g) || !!bossGorsel(g)?.dosya;

/** Savunma ve faz alanları olan kaynak (canavar kaydı ya da boss profili). */
export interface BossGuardSource { fazlar?: FazBlock[]; buyusuzSilah?: BuyusuzSilah; buyuSeviyeBagisik?: number }

/** Savaşçıya kopyalanacak alanlar (124+ çağıran kapılar). */
export function bossGuardsOf(src: BossGuardSource): Partial<Combatant> {
  return {
    ...(src.fazlar?.length ? { fazlar: src.fazlar.map((f) => { const g = fazGorselSrc(f.gorsel); const { gorsel: _g, ...rest } = f; return { ...rest, ...(g ? { gorsel: g } : {}) }; }) } : {}),
    ...(src.buyusuzSilah ? { buyusuzSilah: src.buyusuzSilah } : {}),
    ...(typeof src.buyuSeviyeBagisik === 'number' ? { buyuSeviyeBagisik: src.buyuSeviyeBagisik } : {}),
  };
}

/** 123 ve altı savaşta bu görevin alanları taşınmaz. */
export function stripBossGuards(c: Combatant): Combatant {
  if (c.fazlar === undefined && c.buyusuzSilah === undefined && c.buyuSeviyeBagisik === undefined && c.buyuluSilahlar === undefined) return c;
  const { fazlar: _f, buyusuzSilah: _b, buyuSeviyeBagisik: _s, buyuluSilahlar: _m, ...rest } = c;
  return rest;
}

/** Savaşçının faz geçişleri (124+): `fazlar`, yoksa tek geçişli liste gibi `faz2`. */
export const fazlarOf = (c: Pick<Combatant, 'fazlar' | 'faz2'>): FazBlock[] => c.fazlar ?? (c.faz2 ? [c.faz2] : []);
