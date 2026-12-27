/**
 * Görev METIN-DUZELT PR B (kural sürümü 201): "saldırına ekle" diyen eşya güçleri büyü saldırısında da. Kip, isabet eki ve isabet
 * kancası silah saldırısının kendi yolundan (`paket/p136hook.ts` `attackMods136`, `hitHooks.ts` `hitHookResults`) sorulur; büyüye
 * yalnız verisi büyüyü de söyleyen eşya ilkelleri gider (`saldiri: hepsi` ya da `buyu`; türsüz `saldiriEtkisi`). Alt sınıf
 * paketlerinin güçleri bu yola girmez (verileri büyüyü ayırmıyor; METIN-DENETIM-2 4. grup). 200 ve altında boş. Saf.
 */
import type { Rng } from '../rules/dice';
import type { ModeSource } from '../rules/modes';
import { dealtOf, hitHookResults, type HitAfter } from './hitHooks';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { attackMods136 } from './paket/p136hook';
import { applyEvents } from './reduce';
import type { AttackOption, BattleEvent, BattleState, Combatant, ExtraDamage } from './types';

type Ilkeller = NonNullable<Combatant['paket']>['ozellikler'][number]['ilkeller'];
/** Büyüye işlemeyen ilkelin yer tutucusu: sıra değişmez ("turda bir" anahtarı ve etki kimliği sıradan, silah yolundakiyle aynı kalır). */
const BOS = { tur: 'kaynak' } as Ilkeller[number];
const buyuye = (p: Ilkeller[number]): Ilkeller[number] => {
  if (p.saldiri === 'hepsi' || p.saldiri === 'buyu') return p;
  // Türsüz "saldırı zarlarına" (Zehir Keskinliği): ilkelin varsayılanı yalnız silah.
  return p.tur === 'saldiriEtkisi' && p.saldiri === undefined && p.yon !== 'bana' ? { ...p, saldiri: 'hepsi' } : BOS;
};

/** Büyücünün, büyü saldırısına işleyen eşya güçleriyle görünümü; öyle gücü ve "sonraki saldırı" etkisi yoksa null. */
function gorunum(c: Combatant): Combatant | null {
  const ozellikler = (c.paket?.ozellikler ?? []).flatMap((f) => {
    const ilkeller = f.key.startsWith('esya:') ? f.ilkeller.map(buyuye) : [];
    return ilkeller.some((p) => p !== BOS) ? [{ ...f, ilkeller }] : [];
  });
  const effects = (c.effects ?? []).filter((e) => !(e.p136Next || e.attackBonus136) || e.id.startsWith('pk:esya:'));
  if (!ozellikler.length && !effects.some((e) => e.p136Next || e.attackBonus136)) return null;
  return { ...c, effects, ...(c.paket ? { paket: { ...c.paket, ozellikler } } : {}) };
}

/** Saldırı zarından önce: avantaj/dezavantaj kaynakları ve isabet eki. */
export function esyaBuyuKipi(state: BattleState, c: Combatant, t: Combatant, o: { label: string; ranged: boolean }): { sources: ModeSource[]; bonus: number; /** Yok sayılan siper (217+ büyü saldırısında uygulanır). */ coverIgnore?: number } | null {
  const g = metinDuzelt2On(state) ? gorunum(c) : null;
  return g ? attackMods136(state, g, t, { label: o.label, attackBonus: 0, damage: '0', ranged: o.ranged, spell: true, tag: '' } as AttackOption, false) : null;
}

/** İsabette: ek hasar ve saldırı olayından sonraki olaylar (harcanan "sonraki saldırı" etkisi, yük, turda bir işareti). */
export function esyaBuyuIsabeti(state: BattleState, c: Combatant, t: Combatant, o: { ranged: boolean; critical: boolean; advantage: boolean; type: string; rolls: number[]; dice: string }, rng: Rng): { extras: ExtraDamage[]; after: HitAfter[] } | null {
  const g = metinDuzelt2On(state) ? gorunum(c) : null;
  return g ? hitHookResults(state, g, t, { spell: true, melee: !o.ranged, ranged: o.ranged, critical: o.critical, advantage: o.advantage, weaponType: o.type, rolls: o.rolls, dice: o.dice }, rng) : null;
}

/** İsabet sonrası olaylar: kancalar büyücünün yine süzülmüş görünümünü okur, olaylar gerçek duruma uygulanır. */
export function esyaBuyuSonrasi(state: BattleState, casterId: string, after: HitAfter[], ev: Extract<BattleEvent, { type: 'attack_resolved' }>): { events: BattleEvent[]; state: BattleState } {
  const events: BattleEvent[] = [];
  let cur = state;
  for (const h of after) {
    const c = cur.combatants[casterId];
    const g = c ? gorunum(c) : null;
    const evs = h(c && g ? { ...cur, combatants: { ...cur.combatants, [casterId]: g } } : cur, dealtOf(ev));
    if (evs.length) { events.push(...evs); cur = applyEvents(cur, evs); }
  }
  return { events, state: cur };
}
