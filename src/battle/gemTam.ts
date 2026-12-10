/**
 * Görev GEM-TAM Faz 1 (kural sürümü 132; `gemTamSurum.ts` `GEM_TAM1_VERSION`): taş ejderha hatlarının kaynaktan eksik
 * kalan iki tetikli gücü (KATALOG-F2-OZELLIKLER.md §6). Diğer Faz 1 güçleri veriyle (`data/katalog-gucler.json` `s132`):
 * Alfa AC +2 aurası (`acBonus`), Gamma ışınlanma engeli (`noTeleport`), Alfa +2d10 Aberration eki (`riders.ts` `aberration`),
 * bağlar (`ozel.binekBag.etki`: Delta `saveAdvKind`, Gamma `fallMult`, Sigma `gemReroll`), Sea Camouflage (`checkAdvSkill`).
 *
 * - Omega Attribute 20 (Yetişkin, Kadim; `data/gem-imza.json` `s132.dusenGecici`): 60 ft içinde düşen (0 HP'ye inen) rakipten
 *   Omega 25 geçici can alır (geçici can birikmez) ve o rakip bu savaş boyunca iyileşemez (`noHeal` etkisi; ⚠ "yenilenme kilidi"
 *   iyileşme engeli olarak okundu: düşen oyuncu büyüyle/iksirle kaldırılamaz, ölüm save'leri sürer). Faz 2 (134+): menzil
 *   30 ft (`data/gem-tam2.json` `kilit`), kilit yalnız yenilenme türü süregelen iyileşme (`noRegen`); iksir, Healing Word,
 *   Cure Wounds, Lay On Hands, Hit Die, Second Wind çalışır.
 * - Alfa bağı (Genç ve üstü; `binekBag.tepkiSaldiri`): binicisi (Taşıyıcı) yakın dövüşle isabet ettirince Alfa tepkisiyle
 *   aynı hedefe bir Bite saldırısı yapar (erişimi varsa). ⚠ "tepkiyle müttefik saldırısı" bu yorumla.
 * 131 ve altında hiçbiri işlemez (veri `s132` katmanında; kancalar sürüme bakar). Saf.
 */
import { gap64 } from './adjacency';
import { hexToFt } from '../rules/hexScale';
import { gemSpec } from './gemImzaCore';
import { gemTam1On } from './gemTamSurum';
import { GEM2 } from './gemTam2Core';
import { gemTam2On } from './gemTam2Surum';
import { gucKimligi, gucOf } from './katalog109Data';
import { applyEvents } from './reduce';
import { canReact, reactionUsed, strikeApi } from './reactions';
import { registerAfterAttack } from './reactionHooks';
import { registerCommandEnd } from './turnHooks';
import type { BattleEvent, BattleState } from './types';

export const gemKilitId = (ownerId: string): string => `gem132:kilit:${ownerId}`;

/** Omega: komutla 0 HP'ye inen rakip (60 ft içinde) → 25 geçici can + iyileşme kilidi. */
export function omegaFallenEvents(before: BattleState, next: BattleState): BattleEvent[] {
  if (!gemTam1On(next)) return [];
  const out: BattleEvent[] = [];
  for (const o of Object.values(next.combatants)) {
    const spec = gemSpec(next, o);
    if (!spec?.dusenGecici || o.hp <= 0 || !o.pos) continue;
    // GEM-TAM Faz 2 (134+): menzil 30 ft, kilit yalnız yenilenme (`noRegen`); 132–133 eski 60 ft + `noHeal`.
    const v2 = gemTam2On(next);
    const ft = v2 ? GEM2.kilit.dusenMenzilFt : spec.dusenMenzilFt ?? 60;
    for (const t of Object.values(next.combatants)) {
      const was = before.combatants[t.id];
      if (t.side === o.side || !was || was.hp <= 0 || t.hp > 0 || !t.pos) continue;
      if (hexToFt(gap64(next, o, t), next) > ft) continue;
      out.push({ type: 'temp_hp', targetId: o.id, amount: spec.dusenGecici, label: 'Attribute 20 Lock' });
      if (!t.effects?.some((e) => e.id === gemKilitId(o.id))) {
        out.push({ type: 'effect_added', targetId: t.id, effect: { id: gemKilitId(o.id), name: 'Yenilenme Kilidi', sourceId: o.id, ...(v2 ? { noRegen: true } : { noHeal: true }), icon: '⛔' } });
      }
    }
  }
  return out;
}

/** Alfa bağı: binici yakın dövüşle isabet ettirince bağlı Alfa tepkisiyle aynı hedefe Bite. */
export function alfaBondEvents(state: BattleState, attackerId: string, targetId: string, info: { melee: boolean; hit: boolean }, rng: import('../rules/dice').Rng): BattleEvent[] {
  if (!gemTam1On(state) || !info.melee || !info.hit) return [];
  const rider = state.combatants[attackerId];
  const mount = rider?.riding ? state.combatants[rider.riding] : undefined;
  const target = state.combatants[targetId];
  if (!mount || !target || target.hp <= 0 || !canReact(mount)) return [];
  const bag = gucOf(state, gucKimligi(mount))?.ozel?.binekBag as { tepkiSaldiri?: string } | undefined;
  const api = strikeApi();
  if (!bag?.tepkiSaldiri || !api || !api.can(state, mount.id, target.id)) return [];
  const react = reactionUsed(mount, { id: 'gem-bag-alfa', name: 'Mount Bond' }, 'ally', rider!.id);
  return [react, ...api.strike(applyEvents(state, [react]), mount.id, target.id, rng, bag.tepkiSaldiri)];
}

registerCommandEnd((before, next) => omegaFallenEvents(before, next));
registerAfterAttack((state, attackerId, targetId, info, rng) => alfaBondEvents(state, attackerId, targetId, info, rng));
