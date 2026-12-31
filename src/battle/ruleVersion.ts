/**
 * Kuyruk 16 K16E: kural sürümü (`data/kural-surumu.json`). Savaş durumunda `kuralSurumu` (başlangıç olayında); yoksa 1:
 * eski kayıtlar ve replay eski kurallarla aynı oynar. Sürüm 2'nin SRD 5.2.1 durum düzeltmeleri buradaki yardımcılarla.
 */
import data from '../../data/kural-surumu.json';
import { distance } from '../rules/hex';
import { withinFt } from '../rules/hexScale';
import { lineOfFire } from './cover';
import { globalRule } from './ruleControl';
import type { Skill } from '../rules/skills';
import { soyCheckHook } from './altSoySurum';
import { genel96On } from './genel96Surum';
import { ilkKontrolKipi } from './ilkZar';
import { moduleSlots } from './moduleHooks';
import type { BattleState, Combatant } from './types';
import { uzak166 } from './mesafe166';

export const CURRENT_RULES: number = data.surum;
export const ruleVersion = (s: Pick<BattleState, 'kuralSurumu'>): number => s.kuralSurumu ?? 1;
/** Sürüm 2 (SRD 5.2.1 durum düzeltmeleri) geçerli mi. */
export const srdConditions = (s: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(s) >= 2;
/** A1 (sürüm 29): Grappled yaratık, yakalayanı dışındaki hedeflere saldırıda dezavantajlı (SRD 5.2.1 Grappled). */
export const grappleAttackRule = (s: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(s) >= 29;

/**
 * Korku kaynakları: Frightened'ı veren yaratıklar (süreli durum sayacının `sourceId`'si, durumu veren süren etki,
 * konsantrasyonla bağlı durum). Kaynağı bilinmeyen korkuda boş liste.
 */
export function fearSources(state: BattleState, c: Combatant): Combatant[] {
  if (!c.conditions.includes('Frightened')) return [];
  const ids = new Set<string>();
  for (const t of c.conditionTimers ?? []) if (t.condition === 'Frightened' && t.sourceId) ids.add(t.sourceId);
  for (const e of c.effects ?? []) if (e.grants?.includes('Frightened') && e.sourceId) ids.add(e.sourceId);
  for (const o of Object.values(state.combatants)) {
    if (o.concentration?.conditions?.some((x) => x.targetId === c.id && x.condition === 'Frightened')) ids.add(o.id);
  }
  ids.delete(c.id);
  return [...ids].map((id) => state.combatants[id]).filter((x): x is Combatant => !!x && x.hp > 0 && !x.summon?.gone);
}

/**
 * Frightened'ın dezavantajı şu an geçerli mi (SRD 5.2.1: "while the source of fear is within line of sight"). Sürüm 1:
 * durum varsa hep. Sürüm 2: kaynaklardan biri görüş hattındaysa (haritasız savaşta hep); kaynağı bilinmeyen korkuda hep
 * (eski davranış).
 */
const INCAP = ['Incapacitated', 'Stunned', 'Paralyzed', 'Unconscious', 'Petrified'];
/** Kuyruk 19: dost Paladin'in aurasında mı (10 ft; anahtar `featuresK19`). (mind.ts `conditionAura`'nın etkisizleştiren eşi.) */
export function inProtectiveAura(state: BattleState, c: Combatant, trait: string): boolean {
  if (!globalRule(state, 'featuresK19')) return false;
  return Object.values(state.combatants).some((p) => p.hp > 0 && p.side === c.side && p.traits?.includes(trait) && !p.conditions.some((x) => INCAP.includes(x))
    // Aura Expansion (Paladin 18): 30 ft.
    && (p.id === c.id || (!!p.pos && !!c.pos && withinFt(uzak166(state, p, c), (p.level ?? 0) >= 18 ? 30 : 10, state))));
}

export function frightenedNow(state: BattleState, c: Combatant): boolean {
  if (!c.conditions.includes('Frightened')) return false;
  // Kuyruk 19 (featuresK19): Frightened dost Aura of Courage'a girince durum orada etkisiz (Paladin ayakta, Incapacitated değil).
  if (inProtectiveAura(state, c, 'aura-of-courage')) return false;
  if (!srdConditions(state)) return true;
  const src = fearSources(state, c);
  if (!src.length || !state.map) return true;
  return src.some((s) => !!s.pos && !!c.pos && !lineOfFire(state, c, s).blocked);
}

/**
 * Sürüm 2: korkan yaratık korku kaynağına isteyerek yaklaşamaz: adım, kaynaklardan herhangi birine uzaklığı azaltıyorsa
 * yasak (zorlama hareketi bu yoldan geçmez).
 */
export function fearBlocksStep(state: BattleState, c: Combatant): ((to: { col: number; row: number }, from: { col: number; row: number }) => boolean) | null {
  if (!srdConditions(state) || !c.conditions.includes('Frightened')) return null;
  const src = fearSources(state, c).filter((s) => s.pos);
  if (!src.length) return null;
  return (to, from) => src.some((s) => distance(to, s.pos as { col: number; row: number }) < distance(from, s.pos as { col: number; row: number }));
}

/**
 * Atılan yetenek kontrolünün temel kipi: `checkBasePasif` + ilk zar etkisi (Yıldız Falı, 200+; `ilkZar.ts`). Zar atılmayan pasif
 * skorlar `checkBasePasif` ile hesaplanır.
 */
export const checkBase = (state: BattleState, c: Combatant, base: 'normal' | 'advantage' | 'disadvantage' = 'normal', skill?: Skill): 'normal' | 'advantage' | 'disadvantage' =>
  ilkKontrolKipi(c, checkBasePasif(state, c, skill === 'perception' && moduleSlots.yagis?.(state, c) ? (base === 'advantage' ? 'normal' : 'disadvantage') : base, skill));

/** Yetenek kontrolünün temel kipi: sürüm 2'de korku kaynağı görüş hattındaki Frightened yaratık dezavantajlı. */
export function checkBasePasif(state: BattleState, c: Combatant, base: 'normal' | 'advantage' | 'disadvantage' = 'normal', skill?: Skill): 'normal' | 'advantage' | 'disadvantage' {
  // Kuyruk AS1b (sürüm 71+ alt soy etkisi): beceri ve koşula (ışık, su, yerleşim) bağlı kontrol dezavantajı.
  const soyDis = !!skill && soyCheckHook(state, c, skill);
  const fear = srdConditions(state) && frightenedNow(state, c);
  // GENEL96 B32 (sürüm 96+; SRD 5.2.1 s. 186 Poisoned "You have Disadvantage on attack rolls and ability checks").
  const poisoned = genel96On(state) && c.conditions.includes('Poisoned');
  // Görev YAKINDA-SIFIR (136+): eşya gücünün beceri avantajı (koşulsuz `checkAdvSkill` kaydı; `beceriBonusu.avantaj`).
  const adv136 = !!skill && ruleVersion(state) >= 136 && !!c.effects?.some((e) => e.checkAdvSkill?.some((r) => r.skill === skill && !r.when && !r.ability));
  if (!soyDis && !fear && !poisoned) return !adv136 ? base : base === 'normal' ? 'advantage' : base === 'disadvantage' ? 'normal' : base;
  if (adv136) return 'normal';
  return base === 'advantage' ? 'normal' : 'disadvantage';
}
