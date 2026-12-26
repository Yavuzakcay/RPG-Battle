/**
 * Görev HEX-TAKIM (kural sürümü 214): iki formlu silahın düğmeleri (`silahFormu`, `kiskac`), sarmalın ömrü ve zincirin çekmesi.
 * Veri yalnız `surumMin: 214` ilkelinde; 213 ve altı savaşta hiçbiri yok. Form, hasar ve seçimler `../ikiForm214.ts`.
 */
import type { Rng } from '../../rules/dice';
import { hexToFt } from '../../rules/hexScale';
import { isIncapacitated } from '../../rules/conditions';
import { gap64 } from '../adjacency';
import type { Kurtulma } from './p212';
import { ADAPTIF, birak, etkinForm, formGecisi, kilitNedeni, sarmalOf, type SilahFormu } from '../ikiForm214';
import { forcedMove } from '../motion';
import { registerCekme, type Strikes } from '../reactionHooks';
import { applyEvents } from '../reduce';
import { surfaceEvent } from '../surfaces';
import { registerCommandEnd } from '../turnHooks';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant, SurfaceKind } from '../types';
import { alive, effId, formul, type Ilkel, type PaketOzellik } from './core';

registerCekme((state, targetId, ft, by, rng) => {
  const origin = state.combatants[by]?.pos;
  return origin && state.combatants[targetId]?.pos ? forcedMove(state, targetId, 'pull', ft, by, rng, { origin }) : [];
});

const formSecenegi = (a: Combatant, feat: PaketOzellik, form: SilahFormu): AttackOption | undefined =>
  a.weaponOptions.find((o) => o.ikiForm?.form === form && (!feat.silah || o.weaponId === feat.silah));

/** Düğmenin engeli: silahın zırhı yok ya da istenen formda. */
export function ikiFormEngeli214(a: Combatant, feat: PaketOzellik, prims: Ilkel[]): string | null {
  const k = a.kilitliSilah;
  if (k && feat.silah === k.silah) return kilitNedeni(k);
  const f = prims[0];
  if (f?.tur !== 'silahFormu') return null;
  const o = formSecenegi(a, feat, f.form as SilahFormu);
  return !o ? 'Silah elinde değil.' : etkinForm(a, o.weaponId) === f.form ? 'Silah zaten bu formda.' : null;
}

export function formDugmesi(state: BattleState, a: Combatant, feat: PaketOzellik, p: Ilkel): BattleEvent[] | string {
  const o = formSecenegi(a, feat, p.form as SilahFormu);
  return o ? formGecisi(state, a, o, p.form as SilahFormu) : 'Silah elinde değil.';
}

/** Boğucu Kıskaç: zincirle saldırı; isabette kurtulma, geçemeyen sarmalanır (tür saldırıda seçilen adaptif tür). */
export function kiskacEvents(state: BattleState, a: Combatant, feat: PaketOzellik, p: Ilkel, i: number, name: string, t: Combatant | undefined, api: Strikes, kurtul: Kurtulma, rng: Rng): BattleEvent[] | string {
  const zincir = formSecenegi(a, feat, 'zincir');
  if (!zincir?.ikiForm) return 'Silah elinde değil.';
  if (!t) return 'Bir hedef seç.';
  // Kıskaç saldırısında zincirin Topple/çekme seçimi yok (yerini sarmal alır).
  const { mastery: _m, ...sade } = zincir;
  const { cekFt: _c, ...form } = zincir.ikiForm;
  if (!api.can(state, a.id, t.id, zincir)) return 'Hedef zincirin erişiminde değil.';
  const out = api.strike(state, a.id, t.id, rng, { ...sade, ikiForm: form });
  const vurus = out.find((e): e is Extract<BattleEvent, { type: 'attack_resolved' }> => e.type === 'attack_resolved' && e.actorId === a.id && e.label === zincir.label);
  let cur = applyEvents(state, out);
  const h = vurus?.hit ? cur.combatants[vurus.targetId] : undefined;
  const tur = vurus?.extra?.find((x) => x.label.startsWith(ADAPTIF))?.type;
  if (!h || !tur || !alive(h)) return out;
  const push = (evs: BattleEvent[]) => { out.push(...evs); cur = applyEvents(cur, evs); };
  const sv = kurtul(cur, h, null, '', false);
  push([sv.ev]);
  if (sv.success) return out;
  const eski = sarmalOf(cur, a.id, zincir.weaponId);
  if (eski) push([birak(eski)]);
  const id = effId(feat.key, i, a.id);
  const dice = formul(form.taslar.includes(tur) ? p.tasZar : p.zar, a);
  push([{ type: 'effect_added', targetId: h.id, effect: { id, name, sourceId: a.id, icon: '⛓', grants: ['Restrained'], endsIfSourceDown: true, sarmal214: { silah: zincir.weaponId as string },
    ongoing: { dice, type: tur, save: 'str', dc: 0, noSave: true }, vulnerable: [tur], direncKirar: [tur],
    escapeCheck: { dc: (p.save as { dc: number }).dc, skills: ['athletics', 'acrobatics'] } } as unknown as ActiveEffect }]);
  const sarili = cur.combatants[h.id] as Combatant;
  // Restrained'e bağışık yaratık sarmalanmaz: etki tutmadı, zemin de değişmez.
  if (!sarili.effects?.some((e) => e.id === id)) return out;
  if (!sarili.conditions.includes('Restrained')) { push([birak({ t: sarili, e: sarili.effects.find((e) => e.id === id) as ActiveEffect })]); return out; }
  const yuzey = (p.yuzey as Record<string, SurfaceKind> | undefined)?.[tur];
  if (yuzey && cur.map && sarili.pos) push([surfaceEvent(cur, yuzey, [sarili.pos], a.id, a.side)]);
  return out;
}

/** Komut sonu: sahibi iş göremez, sarılan düşmüş ya da aralık zincirin boyunu aşmışsa sarmal çözülür. */
registerCommandEnd((_before, state) => {
  const out: BattleEvent[] = [];
  for (const t of Object.values(state.combatants)) for (const e of t.effects ?? []) {
    if (!e.sarmal214) continue;
    const a = state.combatants[e.sourceId];
    const boy = a?.weaponOptions.find((o) => o.ikiForm?.form === 'zincir' && o.weaponId === e.sarmal214?.silah)?.reachFt;
    if (!a || !alive(a) || !alive(t) || isIncapacitated(a.conditions) || boy === undefined || (a.pos && t.pos && hexToFt(gap64(state, a, t), state) > boy)) out.push(birak({ t, e }));
  }
  return out;
});
