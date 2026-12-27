/**
 * Görev HASAR-YUZEY (kural sürümü 220): kartında "bu silahla" yazan eşya gücü yalnız o silahla, "5 ft içinden" yazan yalnız 5 ft
 * içinden çalışır (veri ilkelde `s220`):
 *
 * - `buSilahla` (`oldurunce`, `tepki` `firsatSaldirisi`): silahın vuruşu bağlı güce iz bırakır (`pk-iz:<güç>`, değeri `<hedef>:dustu`
 *   ya da `<hedef>:vurdu`); güç yalnız izle çalışır. Vuruş: isabet, onunla gelen ekler ve Graze. Büyü, başka silah, süren hasar iz bırakmaz.
 * - `kaplama`: silaha sürülen yağ ya da zehir, sürüldükten sonra ilk saldırılan silaha bağlanır (biçim etkisinde `e220.silah`), o andan
 *   sonra yalnız onunla işler; Unarmed Strike'a sürülmez.
 *
 * `besFt` komut sonu taramasında (`paket/p136.ts`). 219 ve altında ilkellerde bu alanlar yok: aynen. Yaprak, saf modül.
 */
import type { BattleEvent, BattleState, Combatant } from './types';

type Ilkel = Record<string, unknown> & { tur: string };
const IZ = 'pk-iz:';

/** İlkelin bağlı olduğu biçimin etkisi (`kosul: bicim:<id>`). */
function kaplamaEtkisi(actor: Combatant, p: Ilkel) {
  const k = (p.kosul as string[] | undefined)?.find((x) => x.startsWith('bicim:'));
  return k ? actor.effects?.find((e) => e.id === `pk-bicim:${k.slice(6)}:${actor.id}`) : undefined;
}
const surulur = (weaponId: string | undefined): weaponId is string => !!weaponId && weaponId !== 'unarmed-strike';

/** Kaplama ilkeli bu silahla işler mi (kaplama olmayan ilkel: evet). */
export function kaplamaUygun(actor: Combatant, p: Ilkel, weaponId: string | undefined): boolean {
  if (p.kaplama !== true) return true;
  const silah = kaplamaEtkisi(actor, p)?.e220?.silah;
  return surulur(weaponId) && (!silah || silah === weaponId);
}

/** Silah saldırısından sonra: bağlı güçlerin izi ve kaplamanın silaha bağlanması. `son`: vuruşun bütün olayları uygulanmış durum. */
export function silahIzi(state: BattleState, actor: Combatant, targetId: string, weaponId: string | undefined, hit: boolean, son: () => BattleState): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const f of actor.paket?.ozellikler ?? []) {
    const izli = !!weaponId && f.silah === weaponId ? f.ilkeller.filter((p) => p.buSilahla === true) : [];
    const iz = (key: string) => out.push({ type: 'trait_turn', actorId: actor.id, trait: `${IZ}${f.key}`, key: `${targetId}:${key}` });
    if (hit && izli.some((p) => p.tur === 'tepki')) iz('vurdu');
    if (izli.some((p) => p.tetik === 'oldurunce') && (state.combatants[targetId]?.hp ?? 0) > 0 && (son().combatants[targetId]?.hp ?? 1) <= 0) iz('dustu');
    const e = surulur(weaponId) ? f.ilkeller.filter((p) => p.kaplama === true).map((p) => kaplamaEtkisi(son().combatants[actor.id] ?? actor, p)).find((x) => x && !x.e220?.silah) : undefined;
    if (e) out.push({ type: 'effect_added', targetId: actor.id, effect: { ...e, e220: { silah: weaponId as string } } });
  }
  return out;
}

/** Olaylardaki izler: kim, hangi gücün silahıyla, kimi. */
export const izler = (events: readonly BattleEvent[], tur: 'dustu' | 'vurdu'): Array<{ ownerId: string; key: string; targetId: string }> => events.flatMap((e) =>
  (e.type === 'trait_turn' && e.trait.startsWith(IZ) && e.key.endsWith(`:${tur}`) ? [{ ownerId: e.actorId, key: e.trait.slice(IZ.length), targetId: e.key.slice(0, -tur.length - 1) }] : []));
