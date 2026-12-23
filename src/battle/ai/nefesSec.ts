/**
 * Görev NEFES-IKI-KIP (kural sürümü 171): yapay zekâ ortak şarjlı nefeslerde (aynı `sarj` grubu: kipler ve eylemler) beklenen toplam
 * değeri en yüksek olan kip + eylem + yönü seçer. Değer = düşmanlara beklenen hasar (hedefin canıyla sınırlı) + dostların kazanacağı HP
 * (eksik canla sınırlı) + ayağa kaldırma ve diriltme değeri. Eşitlikte sınırsız beklenen hasar (tek hedefte ışın), sonra listedeki sıra (ışın önce, Judgment Ten Seals'tan
 * önce). Dost ateşi kuralı `bestAim` ile aynı: dosta zarar veren yön seçilmez. Saldırılar genel alanlardan okunur, yaratık adı yok.
 */
import { autoFailsStrDexSave } from '../../rules/conditions';
import { adjustDamage } from '../../rules/damage';

import { ftToHex } from '../../rules/hexScale';
import type { AttackArea } from '../../rules/areaParse';
import type { Offset } from '../../rules/hex';
import { areaOriginFt, areaReachesAltitude } from '../altitude';
import { areaHarmlessTo, bestAim, monsterAreaOf, pickArea, type AreaPick, type AreaSave } from '../areaAttack';
import { gap } from '../body';
import { damageProfile } from '../common';
import { saveMode } from '../durations';
import { govde158On } from '../govde158Surum';
import { katmanOn } from '../heights';
import { saveExtraParts } from '../katalog109Hit';
import { direncsizProfil, dirilirDurum, herZayiflikProfili, iyilesmeMiktari, sarjBekler } from '../nefesKip';
import yapayZeka from '../../../data/yapay-zeka.json';
import type { BattleState, Combatant, Command } from '../types';
import { profileIn } from '../zones';
import { diceAvg } from './power';

const { kaldirma: KALDIRMA, diriltme: DIRILTME } = yapayZeka.nefes171;

interface Aday { index: number; spec: AttackArea; save: AreaSave }

/** Kurtarmanın başarısız olma olasılığı (kurtarma zarı ekleri hariç; bütün adaylarda aynı). */
function basarisizlik(t: Combatant, actor: Combatant, save: AreaSave, cover: number): number {
  if ((save.ability === 'str' || save.ability === 'dex') && autoFailsStrDexSave(t.conditions)) return 1;
  const p = Math.min(1, Math.max(0, (save.dc - t.saves[save.ability] - (save.ability === 'dex' ? cover : 0) - 1) / 20));
  const mode = saveMode('normal', t, save.ability, actor, { damage: save.damageType, ...(save.herZayiflik ? { herHasar: true as const } : {}) });
  return mode === 'advantage' ? p * p : mode === 'disadvantage' ? 1 - (1 - p) ** 2 : p;
}

/** Hedefe beklenen hasar: `sinirli` hedefin canıyla sınırlı, `ham` sınırsız. */
export function beklenenHasar(state: BattleState, actor: Combatant, save: AreaSave, t: Combatant, cover = 0): { sinirli: number; ham: number } {
  const zayif = (p: ReturnType<typeof damageProfile>) => (tur?: string) => (save.herZayiflik ? herZayiflikProfili(p, tur) : p);
  const gelen = profileIn(state, t, false, actor);
  const ana = zayif(save.direncYokSay ? direncsizProfil(gelen, t) : gelen)(save.damageType);
  const ekler = save.monster ? saveExtraParts(state, actor, save.monster.attackName, save.monster.saveEk) : [];
  // Ek zar hedefin kendi listelerinden (`katalog109Hit.ts` `saveExtraEvents` ile aynı).
  const own = { ...damageProfile(t), resistances: t.resistances, immunities: t.immunities };
  const toplam = (k: number) => Math.max(0, adjustDamage(Math.floor(diceAvg(save.damageDice ?? '0') * k), save.damageType, ana).amount)
    + ekler.reduce((n, e) => n + Math.max(0, adjustDamage(Math.floor(diceAvg(e.dice) * k), e.type,
      save.herZayiflik ? herZayiflikProfili(own, e.type) : { resistances: t.resistances, immunities: t.immunities, vulnerabilities: t.vulnerabilities }).amount), 0);
  const p = basarisizlik(t, actor, save, cover);
  const tam = toplam(1), yari = save.halfOnSave ? toplam(0.5) : 0;
  const can = Math.max(0, t.hp) + (t.tempHp ?? 0);
  return { sinirli: p * Math.min(can, tam) + (1 - p) * Math.min(can, yari), ham: p * tam + (1 - p) * yari };
}

/** Dostun bu nefesten kazanacağı değer: HP (eksik canla sınırlı), 0 HP'den kalkana ve dirilene ek (`data/yapay-zeka.json` `nefes171`). */
function dostDegeri(save: AreaSave, c: Combatant): { deger: number; kalkar: boolean } {
  const d = save.dostIyilestir;
  if (!d) return { deger: 0, kalkar: false };
  if (c.life === 'dead') return d.diriltir ? { deger: Math.min(c.maxHp, d.hp) + DIRILTME, kalkar: true } : { deger: 0, kalkar: false };
  const hp = iyilesmeMiktari(c, d);
  return hp > 0 && c.hp <= 0 ? { deger: hp + KALDIRMA, kalkar: true } : { deger: hp, kalkar: false };
}

/** Ortak şarj grubunun en değerli nefesi; hiçbir yön işe yaramıyorsa (düşman yok, dost vuruluyor, hasar yok) null. */
export function nefesSec(state: BattleState, actor: Combatant, sarj: string, gorunen: ReadonlySet<string>): Command | null {
  const adaylar = actor.attacks.flatMap((a, index): Aday[] => {
    if (a.sarj !== sarj || sarjBekler(actor, index)) return [];
    const area = monsterAreaOf(actor, index, state);
    return area?.save.damageDice ? [{ index, ...area }] : [];
  });
  // Aynı biçimdeki adaylar (Judgment ile Ten Seals'ın ışını) yönleri tek taramada paylaşır.
  const bicimler = new Map<string, Aday[]>();
  for (const a of adaylar) {
    const k = [a.spec.shape, a.spec.sizeFt, a.spec.widthFt ?? 5, a.spec.origin, a.spec.targets, a.spec.rangeFt ?? 0].join('|');
    bicimler.set(k, [...(bicimler.get(k) ?? []), a]);
  }
  let best: { index: number; aim: Offset | null; puan: number } | null = null;
  for (const grup of bicimler.values()) {
    const spec = (grup[0] as Aday).spec;
    const reach = Math.floor(ftToHex(spec.sizeFt, state)) + Math.floor(ftToHex(spec.rangeFt ?? 0, state)) + 1;
    const diriltir = grup.some((a) => a.save.dostIyilestir?.diriltir);
    const dostlu = grup.some((a) => a.save.dostIyilestir);
    const ilgili = (f: Combatant) => gorunen.has(f.id) || (dostlu && f.side === actor.side && f.id !== actor.id && f.hp <= 0);
    if (!Object.values(state.combatants).some((f) => ilgili(f) && f.pos && gap(state, f, actor) <= reach)) continue;
    // Dirilebilecek ölüler alan taramasında ayakta sayılır; değer gerçek hâllerinden.
    const tarama = diriltir ? dirilirDurum(state, actor.side) : state;
    // Dostlar da sayılsın diye alan herkesle taranır; yalnız düşmana işleyen nefeste dost vurulmuş sayılmaz.
    const all: AttackArea = { ...spec, targets: 'all' };
    const bellek = new Map<string, { sinirli: number; ham: number }>();
    const puanlar = (pick: AreaPick) => {
      const fromFt = katmanOn(state) ? areaOriginFt(state, actor, all, pick.origin) : undefined;
      const icinde = pick.reached.filter((x) => fromFt === undefined || areaReachesAltitude(state, all, x.c, fromFt));
      return grup.map((a) => {
        let deger = 0, ham = 0, kalkan = false;
        for (const { c, cover } of icinde) {
          if (c.side === actor.side) {
            if (c.id === actor.id) continue;
            const x = dostDegeri(a.save, state.combatants[c.id] as Combatant);
            deger += x.deger;
            kalkan ||= x.kalkar;
            continue;
          }
          if (c.civilian || c.hp <= 0 || !gorunen.has(c.id)) continue;
          const k = `${a.index}|${c.id}|${cover}`;
          let h = bellek.get(k);
          if (!h) { h = beklenenHasar(state, actor, a.save, c, cover); bellek.set(k, h); }
          deger += h.sinirli;
          ham += h.ham;
        }
        // Yalnız can tamamlamak için nefes harcanmaz: bir düşman hasar almalı ya da bir dost ayağa kalkmalı (0 HP, diriltme).
        return ham > 0 || kalkan ? deger + ham * 1e-6 : 0;
      });
    };
    const aim = bestAim(tarama, actor, all, spec.rangeFt ?? 0, (c) => gorunen.has(c.id), {
      harmless: (c) => spec.targets === 'enemies' || (govde158On(state) && areaHarmlessTo(state, actor, (grup[0] as Aday).index, c)),
      deger: (pick) => Math.max(...puanlar(pick)), dusmansiz: dostlu,
    });
    if (!aim || aim.allies > 0) continue;
    const pick = pickArea(tarama, actor, all, spec.rangeFt ?? 0, aim.aim);
    if ('ok' in pick) continue;
    puanlar(pick).forEach((puan, i) => {
      const index = (grup[i] as Aday).index;
      if (puan > 0 && (!best || puan > best.puan + 1e-9 || (Math.abs(puan - best.puan) <= 1e-9 && index < best.index))) best = { index, aim: aim.aim, puan };
    });
  }
  const b = best as { index: number; aim: Offset | null } | null;
  return b ? { type: 'monster_attack', actorId: actor.id, targetId: '', attackIndex: b.index, ...(b.aim ? { targetHex: b.aim } : {}) } : null;
}
