/**
 * Görev KATALOG-F0 (kural sürümü 107): yarı can fazı (Faz 2). Komut sonu kancası: `faz2` bloğu olan, canlı, henüz faza
 * geçmemiş yaratığın canı ⌊maxHp × eşik⌋'e indiyse bir kez `phase_changed`. Olay çözülmüş değerleri taşır (geçici HP zarı
 * burada atılır); reducer zar atmaz, replay aynı durumu verir. Kodda canavar adıyla koşul yok; blok veriden (canavar
 * kaydı → `combatantFromMonster` kopyası). Tasarım harita/belgeler/KATALOG-F-TASARIM.md §3.
 * - Tek vuruşta 0 HP'ye düşen yaratık faza girmez; biçim değişimindeyse (`shape`) biçim bitene dek bekler.
 * - Saldırı ve hasar eki süresiz etkide zar olarak (`dice` saldırıya, `hitDie` isabete; sabit sayı da zar ifadesidir).
 */
import { rebirthReplacesPhase } from './katalog109Ozel';
import { gucKimligi, gucOf, k109Auras } from './katalog109Data';
import type { HexScaleSrc } from '../rules/hexScale';
import { k109PhaseEvents } from './katalog109Faz';
import { cagirmaFaz } from './cagirma';
import { applyEvents } from './reduce';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import type { FazBlock } from '../data';
import { faz2On } from './faz2Surum';
import { bossAtolyeOn } from './bossAtolyeSurum';
import { fazlarOf } from './bossFazlar';
import { registerCommandEnd } from './turnHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const DEFAULT_ESIK = 0.5;

/** Yaratık şu an faza girmeli mi (eşik dahil; 0 HP'de değil). */
export function faz2Due(c: Combatant): boolean {
  const f = c.faz2;
  if (!f || c.faz === 2 || c.hp <= 0 || c.life === 'dead' || c.summon?.gone || c.shape) return false;
  return c.hp <= Math.floor(c.maxHp * (f.esik ?? DEFAULT_ESIK));
}

/**
 * Görev BOSS-ATOLYESI (124+): sıradaki faz geçişi (faz numarası ve bloğu) şu an işlemeli mi. `faz`: şu anki faz (1'den).
 * Liste `fazlar` (yoksa tek geçişli `faz2`); eşik dahil, 0 HP'de ve biçim değişiminde değil.
 */
export function nextPhaseDue(c: Combatant, faz = c.faz ?? 1): { phase: number; block: FazBlock } | null {
  const block = fazlarOf(c)[faz - 1];
  if (!block || c.hp <= 0 || c.life === 'dead' || c.summon?.gone || c.shape) return null;
  return c.hp <= Math.floor(c.maxHp * (block.esik ?? DEFAULT_ESIK)) ? { phase: faz + 1, block } : null;
}

const asDice = (v: number | string): string => String(v);
const nonEmpty = (xs: string[] | undefined): string[] | undefined => (xs?.length ? [...xs] : undefined);

/** Faz bloğundan olay (geçici HP burada atılır). */
export function phaseChangedEvent(c: Combatant, f: FazBlock, rng: Rng, /** Görev KATALOG-GUC-TAM: savaşın kural sürümü. */ k109v = 0,
  /** Görev BOSS-ATOLYESI (124+): girilen faz (2–4). */ phase = 2,
  /** Görev V2-HARITA B2: ızgara ölçeği (katalog aura yarıçapı ft → altıgen). */ hex: HexScaleSrc): BattleEvent {
  const tempHp = f.geciciCan !== undefined ? Math.max(0, rollDice(asDice(f.geciciCan), rollTag(rng, { by: c.id })).total) : 0;
  const fx: Partial<ActiveEffect> = {
    ...(f.ac ? { ac: f.ac } : {}),
    ...(f.saldiri !== undefined ? { dice: { die: asDice(f.saldiri), sign: 1 as const, on: ['attack' as const] } } : {}),
    ...(f.hasar !== undefined ? { hitDie: asDice(f.hasar), ...(f.hasarTuru ? { hitType: f.hasarTuru } : {}) } : {}),
    ...(nonEmpty(f.direncEkle) ? { resist: nonEmpty(f.direncEkle) } : {}),
    ...(nonEmpty(f.zayiflikEkle) ? { vulnerable: nonEmpty(f.zayiflikEkle) } : {}),
    ...(nonEmpty(f.bagisiklikEkle) ? { immuneDamage: nonEmpty(f.bagisiklikEkle) } : {}),
  };
  const remove = {
    ...(nonEmpty(f.direncKaldir) ? { resistances: nonEmpty(f.direncKaldir) } : {}),
    ...(nonEmpty(f.zayiflikKaldir) ? { vulnerabilities: nonEmpty(f.zayiflikKaldir) } : {}),
    ...(nonEmpty(f.bagisiklikKaldir) ? { immunities: nonEmpty(f.bagisiklikKaldir) } : {}),
  };
  // Görev KATALOG-GUC-TAM (109+): katalog faz eklemeleri (auralar, süren etki alanları, saldırı tekrarı/sırası, ilk efsanevi).
  const k = gucKimligi(c) && phase === 2 ? gucOf({ kuralSurumu: k109v }, gucKimligi(c))?.faz2 : undefined;
  if (k) {
    if (k.auralar?.length) fx.auras = k109Auras(k.auralar, hex);
    Object.assign(fx, k.etki ?? {});
    const kk = { ...((k.etki?.k109 as object) ?? {}), ...(k.tekrar ? { repeat: k.tekrar } : {}), ...(k.oncelik ? { order: k.oncelik } : {}), ...(k.efsaneviOnce ? { legendFirst: k.efsaneviOnce } : {}) };
    if (Object.keys(kk).length) fx.k109 = kk;
  }
  // Görev BOSS-ATOLYESI (124+): faz görseli (savaşçının kopyasında çözülmüş), hız farkı, açılan/kapanan savunmalar.
  const guard = {
    ...(f.buyusuzSilah !== undefined ? { buyusuzSilah: f.buyusuzSilah === 'yok' ? null : f.buyusuzSilah } : {}),
    ...(f.buyuSeviyeBagisik !== undefined ? { buyuSeviyeBagisik: f.buyuSeviyeBagisik } : {}),
  };
  return {
    type: 'phase_changed', targetId: c.id, phase,
    ...(tempHp > 0 ? { tempHp } : {}),
    ...(Object.keys(fx).length ? { effect: { id: `faz${phase}:${c.id}`, name: f.not?.tr ?? `Faz ${phase}`, sourceId: c.id, ...fx } } : {}),
    ...(f.gorsel ? { image: true as const } : {}),
    ...(f.hiz ? { speedDelta: f.hiz } : {}),
    ...(Object.keys(guard).length ? { guard } : {}),
    ...(Object.keys(remove).length ? { remove } : {}),
    ...(f.nefesDoldur ? { rechargeReset: true } : {}),
    ...(f.nefesAlan && f.nefesAlan !== 1 ? { areaScale: f.nefesAlan } : {}),
    ...(f.efsaneviEk ? { legendaryExtra: f.efsaneviEk } : {}),
    ...(f.not ? { note: f.not } : {}),
  };
}

/** Komut sonunda faza giren yaratıkların olayları (sıra: savaşçı sırası). */
export function faz2Events(state: BattleState, rng: Rng): BattleEvent[] {
  if (!faz2On(state)) return [];
  if (bossAtolyeOn(state)) return fazlarEvents(state, rng);
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    if (!c.faz2 || !faz2Due(c)) continue;
    // Görev KATALOG-GUC-TAM (109+): yeniden doğuşu olan (Kozmik Anka) eski %5 can yaklaşığı yerine Rebirth from Ashes.
    if (rebirthReplacesPhase(state, c)) continue;
    out.push(phaseChangedEvent(c, c.faz2, rng, state.kuralSurumu ?? 1, 2, state));
    // Görev KATALOG-GUC-TAM (109+): faz anında harita/çağırma eklemeleri.
    out.push(...k109PhaseEvents(state, c));
  }
  return out;
}

/**
 * Görev BOSS-ATOLYESI (124+): sıralı fazlar. Tek komutta birden çok eşik geçildiyse geçişler sırayla (her biri kendi olayı).
 * Faz 2'nin katalog eklemeleri ve Rebirth kuralı eskisi gibi yalnız ilk geçişte.
 */
function fazlarEvents(state: BattleState, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    let faz = c.faz ?? 1;
    for (let due = nextPhaseDue(c, faz); due; due = nextPhaseDue(c, faz)) {
      if (due.phase === 2 && rebirthReplacesPhase(state, c)) break;
      out.push(phaseChangedEvent(c, due.block, rng, state.kuralSurumu ?? 1, due.phase, state));
      if (due.phase === 2) out.push(...k109PhaseEvents(state, c));
      // Görev MALEK-CAGIRMA (185+): boss profilinin faz çağırması.
      if (c.bossProfil?.cagirma) out.push(...cagirmaFaz(applyEvents(state, out), c.id, due.phase, rng));
      faz = due.phase;
    }
  }
  return out;
}

registerCommandEnd((_before, next, _events, _cmd, rng) => faz2Events(next, rng));
