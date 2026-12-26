/**
 * Görev DUSMAN-KAGIT-1: karakter kâğıdından düşman. Genel yetenek: kod hiçbir karakter adı ya da kimliği bilmez.
 * - Game Master kurulumu kayıtlı karakteri düşman seçer (`BattlePlan.sheetEnemies`); savaşçı kâğıdın tam (dinlenmiş)
 *   kopyasıdır, sahibi yoktur (`ownerId: null`), savaş sonu karaktere yazılmaz (`applyBattleResult` yalnız partiye bakar).
 * - Serüven/sefer düşman listesinde `kagit:<kimlik>` anahtarı `data/kagit-dusmanlar.json` kaydına gider.
 * - CR (Serüven XP'si) özel canavar tahmininin aynısıyla (`estimateCr`): kâğıdın savaştaki can, AC ve en iyi saldırısı.
 */
import registry from '../../data/kagit-dusmanlar.json';
import { combatantFromSheet, type Combatant } from '../battle';
import { sheetAvatar } from '../battle/avatar';
import { bossAvatar } from '../battle/bossFazlar';
import type { Avatar } from '../battle/types';
import { spells } from '../data';
import type { CarryRule } from '../rules/carry';
import { averageDamage, estimateCr, type CrEstimate } from '../rules/crEstimate';
import type { CharacterSheet } from '../rules/stats';

export const KAGIT_PREFIX = 'kagit:';
export const isKagitKey = (key: string): boolean => key.startsWith(KAGIT_PREFIX);

/** Seçicideki boss grupları, görünüş sırasıyla (kayıtta `grup`). */
export const KAGIT_GRUPLARI = ['ana', 'malek', 'iblis', 'melek'] as const;
export type KagitGrubu = (typeof KAGIT_GRUPLARI)[number];
interface KagitKaydi { sheet: CharacterSheet; cr?: string; grup: KagitGrubu; uyari?: string }
const KAYITLAR = (registry as unknown as { kagitlar: Record<string, KagitKaydi> }).kagitlar;

/** `kagit:<kimlik>` anahtarının kaydı (yoksa undefined). */
export function kagitKaydi(key: string): KagitKaydi | undefined {
  return isKagitKey(key) ? KAYITLAR[key.slice(KAGIT_PREFIX.length)] : undefined;
}

/**
 * Görev DUSMAN-KAGIT-2 (A): kaydın kâğıdı; kayıttaki `cr` kâğıdın boss profilindeki `cr`'yi ezer (profil yoksa yalnız `cr`'li
 * profil: efsanevi/LR/Faz 2 yok, yalnız XP).
 */
export function kagitSheet(key: string): CharacterSheet | undefined {
  const k = kagitKaydi(key);
  return k ? kayitSheet(k) : undefined;
}
export interface KagitBoss { id: string; sheet: CharacterSheet; grup: KagitGrubu; uyari?: string }
/** Kayıttaki bütün kâğıt bosslar, dosya sırasıyla; kimlik `kagit:<kimlik>`, grup ve uyarı veriden. */
export const kagitBosslar = (): KagitBoss[] =>
  Object.entries(KAYITLAR).map(([id, k]) => ({ id: `${KAGIT_PREFIX}${id}`, sheet: kayitSheet(k), grup: k.grup, ...(k.uyari ? { uyari: k.uyari } : {}) }));
/** Seçilen kâğıt bossların kendi haritaları (harita kimliği = profildeki `katalog`; Görev MALEK-HARITA-V2). Şu anki harita çıkmaz. */
export const bossMapsOf = <M extends { id: string }>(sheets: CharacterSheet[], all: readonly M[], current: string): M[] =>
  all.filter((m) => m.id !== current && sheets.some((s) => s.bossProfili?.katalog === m.id));
/** Kaydın kâğıdı (saf): kayıttaki `cr` profildekini ezer. */
export function kayitSheet(k: { sheet: CharacterSheet; cr?: string }): CharacterSheet {
  return k.cr ? { ...k.sheet, bossProfili: { ...(k.sheet.bossProfili ?? {}), cr: k.cr } } : k.sheet;
}

/** Kâğıt düşmanın jetonu, savaşçı kurmadan (kartlar): savaştakiyle aynı, boss profilinin görseli yoksa karakter jetonu. */
export const sheetFoeAvatar = (sheet: CharacterSheet): Avatar => bossAvatar(sheet.bossProfili?.gorsel, sheet.name) ?? sheetAvatar(sheet);

/** Kâğıttan düşman savaşçı (tam can, dolu kaynak; sahibi yok). */
export function sheetFoeCombatant(sheet: CharacterSheet, opts: { id: string; name?: string; carryRule?: CarryRule }): Combatant {
  const c = combatantFromSheet(sheet, { id: opts.id, ownerId: '', side: 'enemies', ...(opts.carryRule ? { carryRule: opts.carryRule } : {}) });
  return opts.name ? { ...c, name: opts.name } : c;
}

/**
 * Kâğıdın tahmini CR'si: savaşçının can ve AC'si, en yüksek ortalamalı saldırısı (silah: Attack eyleminin saldırı sayısıyla;
 * hasar cantrip'i ölçeğiyle). Slotlu büyüler hesaba girmez (KARAR GEREKİYOR: büyücülerde düşük kalabilir).
 */
export function sheetFoeCr(sheet: CharacterSheet): CrEstimate {
  return combatantCr(combatantFromSheet(sheet, { id: 'cr', ownerId: '', side: 'enemies' }));
}

/** Savaştaki kâğıt düşmanın CR tahmini (savaş başındaki can ve AC; `sheetFoeCr` ile aynı hesap). */
export function combatantCr(c: Combatant): CrEstimate {
  // Görev DUSMAN-KAGIT-2 (A): profildeki elle CR (kayıttaki `cr` kurulumda profile yazılır) tahminin yerine.
  if (c.bossProfil?.cr) return { defensive: c.bossProfil.cr, offensive: c.bossProfil.cr, cr: c.bossProfil.cr };
  let best = { attackBonus: 0, damage: '1', perRound: 1 };
  let bestDpr = -1;
  const consider = (attackBonus: number, damage: string, per: number) => {
    let avg = 0;
    try { avg = averageDamage(damage); } catch { return; }
    if (avg * per > bestDpr) { bestDpr = avg * per; best = { attackBonus, damage, perRound: per }; }
  };
  for (const o of c.weaponOptions) consider(o.attackBonus, o.damage.replace(/\s/g, ''), o.spell ? 1 : Math.max(1, c.attacksPerAction));
  // Bilinen hasar cantrip'leri (SRD cantrip ölçeği: 5/11/17. seviyede zar ya da ışın artar). Save'li cantrip'te bonus yerine
  // büyü saldırısı (= DC − 8). Slotlu büyüler hesaba girmez.
  const tier = 1 + (c.level >= 5 ? 1 : 0) + (c.level >= 11 ? 1 : 0) + (c.level >= 17 ? 1 : 0);
  for (const sp of spells.filter((x) => x.level === 0 && c.spellNames.includes(x.name))) {
    const m = sp.mechanics;
    if ((m.kind !== 'attack' && m.kind !== 'save') || !m.damage || c.spellAttack === null) continue;
    const d = /^(\d+)d(\d+)([+-]\d+)?$/.exec(m.damage.replace(/\s/g, ''));
    if (!d) continue;
    const count = Number(d[1]) * (m.scalesWithLevel ? tier : 1);
    const flat = Number(d[3] ?? 0) + (m.addCastingMod ? c.spellMod : 0);
    consider(c.spellAttack, `${count}d${d[2]}${flat ? (flat > 0 ? `+${flat}` : `${flat}`) : ''}`, m.raysByLevel ? tier : 1);
  }
  return estimateCr({ hp: c.maxHp, ac: c.ac, attackBonus: best.attackBonus, damage: best.damage, attacksPerRound: best.perRound });
}

/** Listedeki `kagit:` anahtarının CR'si (kayıttaki `cr`, yoksa profildeki `cr`, yoksa tahmin; kayıt yoksa null). */
export function kagitCr(key: string): string | null {
  const s = kagitSheet(key);
  return s ? s.bossProfili?.cr ?? sheetFoeCr(s).cr : null;
}
