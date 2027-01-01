/** Hasar uygulanırken ortaya çıkan özel kurallar: Undead Fortitude, Regeneration ve konsantrasyon. */
import { resourceLevel } from './classLevel';
import { rollD20, rollDice, rollTag, type Rng } from '../rules/dice';
import { extrasTotal, rollExtras } from '../rules/attack';
import { saveDice } from './effectDice';
import { applyDamage } from '../rules/damage';
import type { Combatant, DamageEffect } from './types';
import { buyuAdiyla } from '../data';
import { stoneEnduranceFx } from './karar101';
import { sakatlikFor } from './sakatlik';

import { catlakAcilir, catlakta, kozmikVurus } from './etki218';
import { kabukKeser, type HasarParcasi } from './elmasKabuk';
import { REDUCE_HOOKS } from './damageReduceHook';
import { nefsEtkisi, nefsRuh } from './nefsSurum';

export function damageEffects(
  target: Combatant,
  applied: number,
  damageType: string,
  critical: boolean,
  rng: Rng,
  /** Görev SAKATLIK-S1: çok türlü vuruşun baskın türü (`dominantType`); yoksa `damageType`. Yalnız sakatlık türünü seçer. */
  injuryType?: string,
  /** Görev MAHSER-YOL-A PR2: doğrudan vuruşun ham parçaları (Elmas Kabuk eşiği); süregelen, aura ve zemin hasarı vermez. */
  vurus?: readonly HasarParcasi[],
): { hpAfter: number; effects: DamageEffect[] } {
  const type = damageType.trim().toLowerCase();
  const effects: DamageEffect[] = [];
  // Görev EMMARE-KAMILE (233+): çıplak ruh hasar almaz; varlığın canı 1'in altına inmez (aşağıda).
  if (nefsRuh(target)) return { hpAfter: target.hp, effects };
  // Görev KATALOG-GUC (218+ eşya verisi): Kozmik Alev Çatlağı bu vuruşun kendisinde de işler.
  const catlak = catlakta(target) || (kozmikVurus(vurus) && catlakAcilir(target));
  if (catlak && !catlakta(target)) effects.push({ kind: 'kozmik_catlak' });
  // Kuyruk 19 (Fire/Lightning/Acid Absorption): emilen hasar (eksi miktar) HP verir.
  if (applied < 0) return { hpAfter: Math.min(target.maxHp, target.hp - applied), effects: [...effects, { kind: 'absorbed', amount: -applied }] };
  // Görev MAHSER-YOL-A PR2: Elmas Kabuk (yalnız işaretli kâğıt boss): eşik dirençten önceki ham toplama bakar.
  const kesilen = kabukKeser(target, applied, vurus);
  if (kesilen > 0) { effects.push({ kind: 'reduced', label: 'Elmas Kabuk', effectId: 'elmas-kabuk', roll: kesilen, amount: kesilen }); applied -= kesilen; }
  // Kuyruk 19 (Freeze, Aversion to Fire; srdK19): belirli türde hasar alınca süreli etki (sonraki turunun sonuna dek).
  for (const e of target.effects ?? []) for (const fx of e.onDamageFx ?? []) {
    if (applied > 0 && fx.type === type) effects.push({ kind: 'trait_fx', name: fx.name, effect: fx.effect });
  }
  // Hydra (Multiple Heads): ateş hasarı yeni başları engeller.
  if (applied > 0 && type === 'fire' && target.heads !== undefined) effects.push({ kind: 'trait_fx', name: 'Multiple Heads', effect: {}, headsFire: true });
  // Hasar azaltma etkisi (Resistance; Görev R2): seçilen türde, turda bir, zar kadar.
  const red = applied > 0 ? (target.effects ?? []).find((e) => e.reduce && !e.reduce.spent && e.reduce.types.includes(type)) : undefined;
  if (red?.reduce) {
    const roll = rollDice(red.reduce.die, rollTag(rng, { kind: 'damage', by: target.id })).total;
    const amount = Math.min(applied, roll);
    effects.push({ kind: 'reduced', label: red.name, effectId: red.id, roll, amount });
    applied -= amount;
  }
  // KARAR101 (sürüm 101+; SRD 5.2.1 s. 85): Stone's Endurance her hasarda tepki (işaret `anyDamage` yalnız 101+ savaşta).
  const stone = stoneEnduranceFx(target, applied, rng);
  if (stone) { effects.push(stone); applied -= stone.amount; }
  else for (const h of REDUCE_HOOKS) { const r = h(target, applied, rng, type); if (r) { effects.push(r); applied -= r.amount; break; } }
  // Görev GEM-IMZA-HAREKET (130+; yalnız 130+ savaşta kurulan etki): Gamma kuvvet kalkanı geçici HP'den önce emer.
  const shield = applied > 0 ? (target.effects ?? []).find((e) => (e.gemKalkan ?? 0) > 0) : undefined;
  if (shield) {
    const amount = Math.min(applied, shield.gemKalkan ?? 0);
    effects.push({ kind: 'gem_kalkan', effectId: shield.id, amount, left: (shield.gemKalkan ?? 0) - amount });
    applied -= amount;
  }
  // Geçici HP önce harcanır (Heroism; Görev R2). Konsantrasyon DC'si alınan hasarın tamamıyla.
  const temp = Math.min(target.tempHp ?? 0, applied);
  if (temp > 0) effects.push({ kind: 'temp_absorbed', amount: temp, left: (target.tempHp ?? 0) - temp });
  const taken = applied;
  applied -= temp;
  let hpAfter = applyDamage(target.hp, applied);
  if (hpAfter < 1 && nefsEtkisi(target)) hpAfter = 1;
  // YENILENME-151 (151+ kurulan canavar, `regenAtesAsit`): ateş/asit yalnız Troll ailesinin yenilenmesini keser.
  const blockedNow = target.regeneration > 0 && target.regenAtesAsit !== false && applied > 0 && (type === 'acid' || type === 'fire');
  if (blockedNow) effects.push({ kind: 'regen_blocked' });

  // Undead Fortitude: 0 HP'ye düşünce CON save (DC 5 + hasar); radiant ve kritik vuruş bunu atlar.
  if (hpAfter === 0 && target.hp > 0 && target.undeadFortitude && type !== 'radiant' && !critical && applied > 0) {
    const dc = 5 + applied;
    // Eldritch Mind (Görev WARLOCK): konsantrasyon save'inde avantaj.
    const roll = rollD20(target.traits?.includes('eldritch-mind') ? 'advantage' : 'normal', rollTag(rng, { kind: 'save', by: target.id, bonus: target.saves.con }));
    const total = roll.kept + target.saves.con;
    const success = total >= dc;
    effects.push({ kind: 'undead_fortitude', dc, natural: roll.kept, total, success });
    if (success) hpAfter = 1;
  }

  // Kuyruk 41b: Death Ward (SRD 5.2.1): ilk kez 0 HP'ye düşecekken 1 HP'de kalır ve büyü biter.
  const ward = hpAfter === 0 && target.hp > 0 && applied > 0 ? (target.effects ?? []).find((e) => e.deathWard && !(catlak && e.e218?.catlakKapatir)) : undefined;
  if (ward) {
    hpAfter = 1;
    effects.push({ kind: 'death_ward', effectId: ward.id, name: ward.name });
  }

  // Kuyruk 19: Relentless Rage (Barbarian 11): öfkedeyken 0 HP'ye düşen CON save (DC 10, her kullanımda +5; dinlenmede 10'a
  // döner: kaynak `relentlessRage` kalan kullanım, DC = 10 + 5 × harcanan). Başarıda HP 2 × Barbarian seviyesi.
  // Görev B95-B (97+, SRD 5.2.1 s. 30 "…and don't die outright"): kalan HP'yi en büyük HP kadar aşan hasarda (anında ölüm) çalışmaz.
  const outright = !!target.sinif97 && applied - target.hp >= target.maxHp;
  if (hpAfter === 0 && target.hp > 0 && applied > 0 && target.rage && target.traits?.includes('relentless-rage') && !outright) {
    const used = 10 - Math.min(10, target.resources.relentlessRage ?? 10);
    const dc = 10 + 5 * used;
    // Kuyruk 19: Cloud of Insects (efsanevi eylem): konsantrasyon save'ine dezavantaj.
    const roll = rollD20(concMode(target), rollTag(rng, { kind: 'save', by: target.id, bonus: target.saves.con }));
    const extra = rollExtras(saveDice(target, 'con'), 'save', rollTag(rng, { by: target.id }));
    const total = roll.kept + target.saves.con + extrasTotal(extra);
    const hp = 2 * resourceLevel(target, 'relentlessRage');
    effects.push({ kind: 'relentless_rage', dc, natural: roll.kept, total, success: total >= dc, hp });
    if (total >= dc) hpAfter = Math.min(target.maxHp, hp);
  }

  // Kuyruk 19 (Orc Relentless Endurance): 0 HP'ye düşüp ölmeyen 1 HP'de kalır (uzun dinlenmede bir; `srdK19` savaş başı).
  if (hpAfter === 0 && target.hp > 0 && applied > 0 && target.traits?.includes('relentless-endurance') && (target.resources.relentlessEndurance ?? 0) > 0
    && applied - target.hp < target.maxHp) {
    effects.push({ kind: 'relentless_endurance' });
    hpAfter = 1;
  }

  // Yenilenme: 0 HP'de ama acid/fire ile engellenmediyse tur başında ayağa kalkabilir. YENILENME-149 (149+ kurulan canavar,
  // `regenSifir`): yalnız SRD'de 0 HP'den kalkan (Troll, Troll Limb); öteki yenilenen 0 HP'de ölür.
  if (hpAfter === 0 && target.regeneration > 0 && target.regenSifir !== false && !blockedNow && !target.regenBlocked && !target.effects?.some((e) => e.noRegen)) {
    effects.push({ kind: 'regen_pending' });
  }

  // Konsantrasyon (SRD 5.2.1): hasar alan CON save yapar, DC 10 veya hasarın yarısı (en çok 30).
  // 0 HP'ye düşen yaratığın konsantrasyonu zaten biter (reducer).
  // Relentless Hunter (Ranger; Görev F): hasar Hunter's Mark konsantrasyonunu bozmaz.
  const relentless = target.traits?.includes('relentless-hunter') && buyuAdiyla(target.concentration?.spell)?.mechanics.kind === 'mark';
  if (target.concentration && taken > 0 && hpAfter > 0 && !relentless) {
    const dc = Math.min(30, Math.max(10, Math.floor(taken / 2)));
    // Kuyruk 19: Cloud of Insects (efsanevi eylem): konsantrasyon save'ine dezavantaj.
    const roll = rollD20(concMode(target), rollTag(rng, { kind: 'save', by: target.id, bonus: target.saves.con }));
    // Konsantrasyon CON save'i de save: zar eklentileri (Bless) eklenir.
    // Görev KATALOG-GUC-TAM (109; Star Mark): konsantrasyon bonus zarı yok (yalnız eksiler kalır).
    const marked = !!target.effects?.some((e) => e.k109?.starMark);
    const extra = rollExtras(marked ? saveDice(target, 'con').filter((d) => d.sign < 0) : saveDice(target, 'con'), 'save', rollTag(rng, { by: target.id }));
    // Görev YZ-DUZELT (114; yalnız 114+ kurulan savaşçıda eşya `paket.s114`): konsantrasyon kurtulmasına sabit ek (en büyüğü).
    const concBonus = Math.max(0, ...(target.effects ?? []).map((e) => (catlak && e.e218?.catlakKapatir ? 0 : e.concBonus ?? 0)));
    const total = roll.kept + target.saves.con + extrasTotal(extra) + concBonus + (target.effects ?? []).reduce((n, e) => n + (e.concBonusEk ?? 0), 0);
    effects.push({ kind: 'concentration', spell: target.concentration.spell, dc, natural: roll.kept, total, success: total >= dc, ...(extra.length ? { extra } : {}) });
  }

  // Görev B3: hasar alınca etkinin kurtarma zarı (Hideous Laughter; avantajlı): başarıda etki biter (reducer).
  if (taken > 0 && hpAfter > 0) {
    for (const e of (target.effects ?? []).filter((x) => x.damageSave)) {
      const ds = e.damageSave as NonNullable<typeof e.damageSave>;
      const roll = rollD20(ds.advantage ? 'advantage' : 'normal', rollTag(rng, { kind: 'save', by: target.id, bonus: target.saves[ds.ability] }));
      const total = roll.kept + target.saves[ds.ability] + (target.auraSave ?? 0);
      effects.push({ kind: 'effect_save', effectId: e.id, name: e.name, dc: ds.dc, natural: roll.kept, total, success: total >= ds.dc });
    }
  }

  // Oyuncu karakterleri 0 HP'de ölmez: ölüm save'lerine başlar.
  // Çağrılmış yaratık 0 HP'de kaybolur (Görev R3; ölüm save'i yok).
  // Kuyruk 18 H1: yönetilen yaratık asıl tarafına göre (canavar ölüm save'i atmaz).
  if ((target.allegiance?.side ?? target.side) === 'party' && !target.civilian && !target.summon && applied > 0) {
    if (target.life === 'dying' || target.life === 'stable') {
      if (applied >= target.maxHp) {
        effects.push({ kind: 'instant_death' });
      } else {
        const failures = Math.min(3, target.deathSaves.failures + (critical ? 2 : 1));
        effects.push({ kind: 'death_save_failed', failures, died: failures >= 3 });
      }
    } else if (hpAfter === 0 && target.hp > 0) {
      // Görev SAKATLIK-S1 (111+, ev kuralı; yalnız `sakatlikOn` işaretli parti kâğıdı): artan ≥ azami HP / 2 → kalıcı sakatlık.
      const injury = target.sakatlikOn && applied - target.hp < target.maxHp ? sakatlikFor(target, applied, injuryType ?? type) : null;
      effects.push(applied - target.hp >= target.maxHp ? { kind: 'instant_death' } : injury ? { kind: 'dying', injury } : { kind: 'dying' });
    }
  }
  return { hpAfter, effects };
}

/** Konsantrasyon kurtulmasının kipi: Cloud of Insects dezavantajı, Görev P7 paket koruması avantajı (ikisi birden: normal). */
function concMode(t: Combatant): 'advantage' | 'disadvantage' | 'normal' {
  const dis = !!t.effects?.some((e) => e.concDis);
  // Görev KATALOG-GUC-TAM (109; Star Mark): konsantrasyon avantajı yok.
  const adv = !!t.effects?.some((e) => e.concAdv) && !t.effects?.some((e) => e.k109?.starMark);
  return dis === adv ? 'normal' : dis ? 'disadvantage' : 'advantage';
}
