/**
 * Görev DOKUNMA (yalnız arayüz): tepki sorusunda seçeneğin sonucu ("AC 16, yine isabet", "ıska olur", "hasar 14 → 7").
 * Motorun isteğindeki bilgiden (`info`: toplam, AC, hasar) ve tepkiyi verenin `reactions` kaydından hesaplanır; istek biçimi
 * değişmez. Sonucu zara bağlı olan zar ifadesiyle yazılır; hesaplanamayan tepkide `null` (yalnız ad görünür).
 */
import type { BattleState, Combatant } from '../battle/types';
import { halfDamage } from '../rules/damage';
import type { ReactionRequest } from '../rules/reactionChoice';
import { t } from '../i18n';

/** Zar toplamının en az ve en çok değeri ("1d10+5"). */
const sinir = (dice: string): { min: number; max: number } | null => {
  const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec(dice.replace(/\s+/g, ''));
  if (!m) return null;
  const n = Number(m[1]), ek = Number(m[3] ?? 0);
  return { min: n + ek, max: n * Number(m[2]) + ek };
};

export function tepkiSonucu(req: ReactionRequest, state: Pick<BattleState, 'combatants'>, optionId: string, choice?: string): string | null {
  const S = t().battle.tepkiSonuc;
  const who: Combatant | undefined = state.combatants[req.reactorId];
  const spec = who?.reactions?.find((r) => r.id === optionId);
  const { total, ac, damage, feet } = req.info ?? {};
  /** Sabit AC artışı: isabet yeniden hesaplanır. */
  const acIle = (bonus: number) => (total === undefined || !ac ? null : total < ac + bonus ? S.iska : S.yineIsabet(ac + bonus));
  /** Toplamı ya da AC'yi zarla değiştiren tepki: ıskalatmak için gereken en küçük zar toplamı. */
  const zarla = (dice: string) => {
    const s = sinir(dice);
    if (!s || total === undefined || !ac) return null;
    const gerek = total - ac + 1;
    return gerek <= s.min ? S.iska : gerek > s.max ? S.yetmez(dice) : S.zar(dice, gerek);
  };
  const azalt = (dice: string) => (damage === undefined || damage <= 0 ? null : S.azalt(damage, dice));

  if (req.trigger === 'hit') {
    if (optionId === 'chain-resist' && damage) return S.hasar(damage, halfDamage(damage));
    // Paket: ilham ya da zar havuzu AC'ye (zar ifadesi seçenek adında).
    const acZar = /AC \+(\d+d\d+(?:[+-]\d+)?)$/.exec(req.options.find((o) => o.id === optionId)?.name ?? '')?.[1];
    if (acZar) return zarla(acZar);
    if (!spec) return null;
    if (spec.kind === 'shield' || spec.kind === 'parry') return acIle(spec.acBonus ?? 0);
    if (spec.kind === 'guard') return acIle(spec.acBonus ?? 5);
    if ((spec.kind === 'halve' || spec.kind === 'resist') && damage) return S.hasar(damage, halfDamage(damage));
    if (spec.kind === 'deflect' && who?.deflect) return azalt(who.deflect.bonus ? `${who.deflect.dice}${who.deflect.bonus > 0 ? '+' : ''}${who.deflect.bonus}` : who.deflect.dice);
    if (spec.kind === 'reduce' && spec.dice) return azalt(spec.dice);
    if (spec.kind === 'cutting') {
      const fx = who?.features?.find((f) => f.effect.kind === 'inspire')?.effect;
      const die = fx?.kind === 'inspire' ? fx.die : undefined;
      if (!die) return null;
      const zar = /^\d/.test(die) ? die : `1${die}`;
      if (choice === 'attack') return zarla(zar);
      // Seçimsiz sorular: hasar zarı (AC yok) ya da başarılı yetenek kontrolü (yalnız gereken bilinir).
      return azalt(zar);
    }
    return null;
  }
  // KUCUK-MOTOR 2 (Siper Ezgisi): yuva seviyesi × azaltma kadar hasar silinir (`paket/p199.ts`).
  if (req.trigger === 'damaged' && optionId.startsWith('p199yuva:') && damage) {
    const basina = Number(who?.paket?.ozellikler.flatMap((f) => f.ilkeller).find((p) => p.etki === 'yuvaKalkani')?.yuvaBasina ?? 5);
    return S.hasar(damage, Math.max(0, damage - Number(choice ?? 0) * basina));
  }
  if (!spec) return null;
  if (req.trigger === 'targeted' && spec.kind === 'shield') return S.hasarYok;
  if (req.trigger === 'cast' && spec.kind === 'counterspell') {
    const dc = spec.dc ?? who?.spellSaveDc;
    return dc ? S.karsiBuyu((spec.save ?? 'con').toUpperCase(), dc) : null;
  }
  if (req.trigger === 'damaged' && spec.kind === 'rebuke') {
    const dc = spec.dc ?? who?.spellSaveDc;
    return dc ? S.kurtarma((spec.save ?? 'dex').toUpperCase(), dc, `${2 + Math.max(0, Number(choice ?? 1) - 1)}d10`) : null;
  }
  if (req.trigger === 'damaged' && spec.kind === 'thunder') return S.verir(spec.dice ?? '1d8');
  if (req.trigger === 'fall' && feet) {
    if (spec.kind === 'featherFall') return S.dusmeYok;
    if (spec.kind === 'slowFall' && who?.fallReduction) return S.dusmeAz(who.fallReduction);
  }
  return null;
}
