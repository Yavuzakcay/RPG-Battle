/**
 * Kuyruk K54b G3: Birlik Manastırı (Cleric imza alt sınıfı; ev kuralı değil, her zaman; kural sürümü 27):
 * - Omuz Ver (3): Bağlı dostun başarısız kurtulmasına 30 ft içindeki başka bir Bağlı dost tepkisiyle WIS (en az 1)
 *   ekler; yalnız başarıya çevirecekse kullanılır (tepki harcanmaz yoksa). `syncAuras` → `shoulderBy`, `saveDice` ikinci
 *   şans (`plus`; Burst of Ingenuity ile aynı yol).
 * - Ortak Şifa (8): rahip büyüyle (200+: her yolla) bir Bağlı dostu iyileştirince diğer Bağlı dostlar WIS (en az 1) can kazanır;
 *   turda bir (havuz açıksa can havuza gider: `trackPools`).
 * - Barış Azizi (17): havuz kurulurken `guard` (2 × seviye); havuz 0'a düşecekken bir kez ayakta (reducer
 *   `trackPools`; kaynak + tepki). Bağ sayısının 6'ya çıkması yok (açık).
 * Saf.
 */
import { gap64 } from './adjacency';
import { hexToFt } from '../rules/hexScale';
import { hasImza, imzaOn, imzaPasifler, imzaLevelOf } from './imzaCore';
import { ruleVersion } from './ruleVersion';
import { metinDuzeltOn } from './metinDuzeltSurum';
import { registerCommandEnd } from './turnHooks';
import { isIncapacitated } from '../rules/conditions';
import type { BattleEvent, BattleState, Combatant } from './types';

export const BIRLIK_VERSION = 27;
const BOND = 'imza:imza_birlik/forge-bond:';
const modOf = (c: Combatant, a: string) => (c.modifiers as Record<string, number>)[a] ?? 0;
/** Savaşçının bağı (bağı kuran rahibin kimliği); yoksa null. */
export const bondOwner = (c: Combatant): string | null => c.effects?.find((e) => e.id.startsWith(BOND))?.id.slice(BOND.length) ?? null;
function pasif(state: BattleState, cleric: Combatant | undefined, ozellik: string): Record<string, unknown> | null {
  if (!cleric || !hasImza(cleric, 'imza_birlik') || ruleVersion(state) < BIRLIK_VERSION || !imzaOn(state, 'imza_birlik')) return null;
  return imzaPasifler(cleric).find((p) => p.ozellik === ozellik)?.etki ?? null;
}

/**
 * Omuz Ver: bu Bağlı dostun başarısız kurtulmasına destek verebilecek başka Bağlı dost (tepkisi hazır, 30 ft). Görev METIN-DUZELT
 * (200+): tutmayan saldırı zarına ve kontrole de (`hepsi`; doğal 1'le ıskalayan saldırıya yaramaz), destek verene sorularak.
 */
export function shoulderOf(state: BattleState, c: Combatant): Combatant['shoulderBy'] {
  const owner = bondOwner(c);
  if (!owner || c.hp <= 0 || !c.pos) return undefined;
  const prm = pasif(state, state.combatants[owner], 'lend-shoulder')?.omuz as { menzilFt: number } | undefined;
  if (!prm) return undefined;
  for (const b of Object.values(state.combatants)) {
    if (b.id === c.id || bondOwner(b) !== owner || b.hp <= 0 || !b.pos || b.economy.reaction || isIncapacitated(b.conditions)) continue;
    if (hexToFt(gap64(state, b, c), state) > prm.menzilFt) continue;
    return { id: b.id, bonus: Math.max(1, modOf(b, 'wis')), ...(metinDuzeltOn(state) ? { hepsi: true as const } : {}) };
  }
  return undefined;
}
/** Hesap gerekir mi (savaşta Birlik rahibi var). */
export const anyBirlik = (state: BattleState): boolean => ruleVersion(state) >= BIRLIK_VERSION && Object.values(state.combatants).some((c) => hasImza(c, 'imza_birlik'));

/** Barış Azizi koruması (havuz kurulurken; 17. seviye, kaynak duruyorsa). */
export function unbrokenGuard(state: BattleState, cleric: Combatant): { ownerId: string; hp: number; resource: string } | undefined {
  const prm = pasif(state, cleric, 'unbroken-union')?.yikilmaz as { carpan: number; kaynak: string } | undefined;
  if (!prm || (cleric.resources[prm.kaynak] ?? 0) < 1) return undefined;
  return { ownerId: cleric.id, hp: prm.carpan * imzaLevelOf(cleric, 'imza_birlik'), resource: prm.kaynak };
}

// Ortak Şifa: komut sonu (rahibin büyüsüyle Bağlı dost iyileşti). Görev METIN-DUZELT (200+): Divine Spark, iksir ve rahibin öbür
// iyileştirmeleri de ("birini iyileştirince"); 199 ve altında yalnız büyü. Rahibin kendine gelen can yalnız kendi büyüsü, gücü ya da
// iksiriyle sayılır (isabetle can emme gibi yollar başkasını iyileştirmek değil).
const SIFA_KOMUTU = new Set(['cast_spell', 'use_feature', 'use_item']);
registerCommandEnd((_before, next, events, cmd) => {
  if (!metinDuzeltOn(next)) return cmd.type === 'cast_spell' ? ortakSifa(next, events, next.combatants[cmd.actorId]) : [];
  return Object.values(next.combatants).filter((c) => hasImza(c, 'imza_birlik')).flatMap((c) =>
    ortakSifa(next, SIFA_KOMUTU.has(cmd.type) && 'actorId' in cmd && cmd.actorId === c.id ? events : events.filter((e) => e.type === 'healed' && e.targetId !== c.id), c));
});

/** Ortak Şifa'nın olayları: `cleric` bu komutta bir Bağlı dostu iyileştirdiyse öbür Bağlı dostlar da can kazanır (turda bir). */
function ortakSifa(next: BattleState, events: BattleEvent[], cleric: Combatant | undefined): BattleEvent[] {
  const prm = pasif(next, cleric, 'common-cure')?.ortakSifa as { enAz: number } | undefined;
  if (!prm || !cleric) return [];
  const healed = events.filter((e): e is Extract<BattleEvent, { type: 'healed' }> => e.type === 'healed' && e.actorId === cleric.id && e.amount > 0);
  const touched = healed.map((e) => next.combatants[e.targetId]).filter((c): c is Combatant => !!c && bondOwner(c) === cleric.id);
  if (!touched.length || cleric.traitTurns?.['imza:ortak-sifa'] === String(next.round)) return [];
  const amount = Math.max(prm.enAz, modOf(cleric, 'wis'));
  const skip = new Set(touched.map((c) => c.id));
  const out: BattleEvent[] = [{ type: 'trait_turn', actorId: cleric.id, trait: 'imza:ortak-sifa', key: String(next.round) }];
  for (const c of Object.values(next.combatants)) {
    if (skip.has(c.id) || bondOwner(c) !== cleric.id || c.life === 'dead' || c.hp >= c.maxHp) continue;
    // Havuzdaki üyenin payı havuza eklenir (`trackPools`).
    const gain = Math.min(amount, c.maxHp - c.hp);
    out.push({ type: 'healed', actorId: cleric.id, targetId: c.id, label: 'Ortak Şifa', amount: gain, targetHpAfter: c.hp + gain });
  }
  return out.length > 1 ? out : [];
}

// Görev METIN-DUZELT (200+): Barış Azizi havuzu tuttu (reducer `holdPools`; olayı yok): günlükte görünsün.
registerCommandEnd((before, next) => (metinDuzeltOn(next) ? Object.values(next.hpPools ?? {}).filter((p) => p.held && p.guard && !before.hpPools?.[p.id]?.held)
  .map((p) => ({ type: 'map_note', text: `Barış Azizi: can havuzu biterken ${p.guard?.hp ?? p.hp} canla ayakta kaldı` })) : []));
