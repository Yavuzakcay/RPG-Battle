/**
 * Yolculuk durağının savaşı ile savaş motoru arasındaki ortak parça (Yolculuk, sefer ve Görev AKIN): kayıtlı durumuyla parti,
 * listeden düşmanlar, biten savaştan üye durumları. Simülasyon ya da Serüven verisi içe aktarmaz (Akın APK'da da çalışır).
 */
import { combatantFromMonster, combatantFromSheet, type BattleState, type Combatant } from '../battle';
import { getMonster, type Monster } from '../data';
import type { SavedCharacter } from '../rules/builder';
import type { CharacterStatus } from '../rules/characterRest';
import type { JourneyState } from '../journey/types';
import { applyBattleResult, withStatus } from './partyStatus';
import { KAGIT_PREFIX, isKagitKey, kagitSheet, sheetFoeCombatant } from './sheetFoe';

/** Savaşa girebilen üyeler (ölü ve 0 HP'deki savaşamaz). */
export const fighters = (j: JourneyState) => j.party.filter((m) => !m.status.dead && m.status.hp > 0);

/** Savaşabilen üyelerin savaşçıları (`pc1`…; `ownerId` üye kimliği). */
export const durakPartisi = (j: JourneyState): Combatant[] =>
  fighters(j).map((m, i) => withStatus(combatantFromSheet(m.sheet, { id: `pc${i + 1}`, ownerId: m.id }), m));

/** Düşman listesinden savaşçılar (Görev DUSMAN-KAGIT-1: `kagit:<kimlik>` karakter kâğıdından; kayıt yoksa atlanır). `ozel`: kendi adı ve jetonuyla gelen canavar (Mahşer kadrosunun hayvanı). */
export function durakDusmanlari(list: Record<string, number>, ozel: Record<string, { monster: Monster; name: string }> = {}): Combatant[] {
  const foes: Combatant[] = [];
  for (const [id, n] of Object.entries(list)) {
    if (isKagitKey(id)) {
      const k = kagitSheet(id);
      for (let i = 1; k && i <= n; i++) foes.push(sheetFoeCombatant(k, { id: `${id.slice(KAGIT_PREFIX.length)}-${i}`, name: n > 1 ? `${k.name} ${i}` : k.name }));
      continue;
    }
    if (n <= 0) continue;
    const { monster, name } = ozel[id] ?? { monster: getMonster(id), name: getMonster(id).name };
    for (let i = 1; i <= n; i++) foes.push(combatantFromMonster(monster, { id: `${id}-${i}`, name: n > 1 ? `${name} ${i}` : name }));
  }
  return foes;
}

/** Biten savaştan üyelerin yeni durumu (normal savaştakiyle aynı hesap). */
export function uyeDurumlari(j: JourneyState, final: BattleState): Record<string, CharacterStatus> {
  const statuses: Record<string, CharacterStatus> = {};
  for (const c of applyBattleResult(j.party as unknown as SavedCharacter[], final)) if (c.status) statuses[c.id] = c.status;
  return statuses;
}
