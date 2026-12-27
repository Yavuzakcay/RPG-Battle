/**
 * Görev ARAYUZ-SADE-5 (yalnız arayüz): savaş ekranının bağlam satırındaki "başlatıcı" eylemler (duvar dibinde tırman, yerden uç,
 * kaz, dal, yerinde zıpla, Levitate'le kaldır; silah bırak, büyü kitabı, yerden al) ilk görünümde açık değil: halka menünün Hareket
 * (`vert-`) ve Eşya (`held-`) alt menülerine gider (`placeOf`, `src/ui/actionMenu.ts`). Komutlar satırdakilerle aynı; süren durumun
 * düğmeleri (havada, duvarda, yer altında, batıkken) satırda kalır. Saf işlev: React, DOM yok; `check: true` olanın nedeni çağıranın
 * kuru çalıştırmasıyla (`tryWhy`) bulunur, yapılamayan alt menüde gizlenir.
 */
import type { BattleState, Combatant, Command } from '../battle/types';
import { altitudeCapFt, climbingAloft, wallHex } from '../battle/altitude';
import { climbStartInfo } from '../battle/climbing';
import { helpFor } from '../battle/helpCheck';
import { beceriSrdOn } from '../battle/beceriSrdSurum';
import { skillBonus } from '../rules/skills';
import { climbs, fliesOrHovers, flySpeed } from '../battle/flight';
import { BURROW_DEPTH_FT, canBurrow, diggable } from '../battle/burrow';
import { k73cOn } from '../battle/k73cSurum';
import { inWater } from '../battle/underwaterCore';
import { highJumpFt, highJumpProblem } from '../battle/movement';
import { groundItemsNear } from '../battle/heldItems';
import { ruleVersion } from '../battle/ruleVersion';
import { adjacentFt, dikeyHexes } from '../rules/hexScale';
import { droppableWeapons, heldItemName, isNaturalWeapon } from './heldItemName';
import { savasSilahAdi } from './esyaGorunumu';
import { moverFor } from './mountUi';
import { t } from '../i18n';
import { nesneUzak166 } from '../battle/mesafe166';

export interface ContextStarter {
  key: string;
  label: string;
  cmd: Command;
  /** Ayrıntılı açıklama (kısa etiketin uzun hâli, DC…). */
  tip?: string;
  /** Doğruysa yapılabilirliği kuru çalıştırmayla denetlenir (menüde yapılamayan gizlenir). */
  check?: boolean;
}

/** Sıradaki yaratığın bağlam başlatıcıları (yoksa boş). */
export function contextStarters(state: BattleState, sira: Combatant | undefined): ContextStarter[] {
  if (!sira?.pos) return [];
  const B = t().battle;
  // Görev BINEK-DENIZ-HAVA: kontrollü bineğin binicisinde havalanma, dalma ve tırmanma bineğin (yürüyüş gibi); elindekiler binicinin.
  const actor = state.combatants[moverFor(state, sira.id)] ?? sira;
  if (!actor.pos) return [];
  const actorId = actor.id;
  const out: ContextStarter[] = [];
  const alt = actor.altitudeFt ?? 0;
  const up: Command = { type: 'vertical_move', actorId, toFt: alt + 5 };
  if (ruleVersion(state) >= 41 && flySpeed(actor) > 0 && alt === 0) out.push({ key: 'vert-flyUp', label: B.sade5.flyUp, cmd: up, check: true });
  if (ruleVersion(state) >= 52 && !fliesOrHovers(actor) && climbs(actor, state) && wallHex(state, actor.pos) && !climbingAloft(actor)) {
    out.push({ key: 'vert-climbUp', label: B.k68.climbUp, cmd: up, check: true });
  }
  const st = climbStartInfo(state, actor);
  // Görev BECERI-SRD (144+): açıklamada Strength (Athletics) bonusu; 143 ve altı yetkinliksiz Çeviklik.
  if (st) out.push({ key: 'vert-climbStart', label: B.sade5.climb(st.dc), cmd: up,
    tip: beceriSrdOn(state) ? `${B.k71.confirmAth(st.dc, dikeyHexes(5, st.carpan, state), st.topFt, skillBonus(actor, 'athletics'))}${helpFor(state, actor, 'athletics') ? ` ${B.preview.helpAdv}.` : ''}` : B.k71.confirm(st.dc, dikeyHexes(5, st.carpan, state), st.topFt), check: true });
  if (canBurrow(state, actor) && !actor.burrowed && alt === 0 && diggable(state, actor.pos)) {
    out.push({ key: 'vert-burrow', label: B.k73c.burrow, cmd: { type: 'vertical_move', actorId, toFt: -BURROW_DEPTH_FT }, tip: B.k73c.burrowHint, check: true });
  }
  if (k73cOn(state) && inWater(state, actor) && alt >= 0) {
    out.push({ key: 'vert-dive', label: B.k73c.dive, cmd: { type: 'vertical_move', actorId, toFt: alt - 5 }, tip: B.k73c.diveHint, check: true });
  }
  if (ruleVersion(state) >= 52 && !highJumpProblem(state, actor)) {
    out.push({ key: 'vert-highJump', label: B.sade5.highJump, cmd: { type: 'jump', actorId, to: actor.pos },
      tip: B.k68.highJump(Math.min(highJumpFt(state, actor), altitudeCapFt(state, actor))) });
  }
  if (ruleVersion(state) >= 41) for (const c of Object.values(state.combatants)) {
    if ((c.altitudeFt ?? 0) === 0 && c.effects?.some((e) => e.levitate && e.sourceId === sira.id)) {
      out.push({ key: `vert-lev-${c.id}`, label: `${c.name} ${B.s2.up}`, cmd: { type: 'vertical_move', actorId: sira.id, targetId: c.id, toFt: 5 } });
    }
  }
  // Doğal/biçim silahı (Wild Shape `beast:`, Karadul) bırakılmaz (`droppableWeapons`).
  const dw = ruleVersion(state) >= 41 && !sira.shape?.possession ? droppableWeapons(sira)[0] : undefined;
  if (dw) out.push({ key: 'held-drop', label: B.s2.drop(savasSilahAdi(sira, heldItemName(dw, sira.weaponOptions))), cmd: { type: 'drop_item', actorId: sira.id, item: dw } });
  for (const o of state.map?.objects ?? []) {
    if (o.kind !== 'spellbook' || o.hp <= 0) continue;
    const put = o.carriedBy === sira.id;
    if (put || (!o.carriedBy && adjacentFt(nesneUzak166(state, sira, o), state))) {
      out.push({ key: `held-book-${o.id}`, label: put ? B.p12.bookPut : B.p12.bookTake, cmd: { type: 'object_use', actorId: sira.id, objectId: o.id, action: put ? 'put' : 'take' } });
    }
  }
  if (ruleVersion(state) >= 41) for (const o of groundItemsNear(state, sira).filter((x) => !isNaturalWeapon(x.item ?? ''))) {
    out.push({ key: `held-pick-${o.id}`, label: B.s2.pick(savasSilahAdi(sira, heldItemName(o.item ?? ''))), cmd: { type: 'pick_up', actorId: sira.id, objectId: o.id } });
  }
  return out;
}
