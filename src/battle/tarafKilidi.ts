/**
 * Görev TARAF-KILIDI (yalnız kural sürümü 175–176; 177+ savaş biter, `s177Surum.ts` OZGUR-UYE; ev kuralı, kullanıcı kararı): bir tarafın ayakta ve özgür (karşı tarafın yönetmediği) hiçbir
 * üyesi kalmamışsa, o tarafın yönetilen her üyesi kendi turunun sonunda yönetim etkisinin kurtarmasını yeniden atar: aynı yetenek ve
 * DC, olağan avantaj/dezavantaj kuralları. Başarırsa etki biter, asıl tarafına döner. Kurtulana dek her tur yinelenir; özgür üye
 * varken etkilerin kendi kuralları aynen.
 *
 * Kapsam: taraf değiştiren süren etkiler (`dominate`: Dominate ailesi, Charm Person, canavar ve paket yönetimi) ve zihin atlama
 * (`zihin.konak`; Zihin Bükücü). Ele geçirme (`possession.ts`) ve kılık (`sahteDost`, yönetim değil) kendi kurallarında.
 * DC etkinin kendisinden okunur (`repeatSave`, `damageSave`, yoksa 175+ yazılan `yonetimSave`); DC'si olmayan etki yeniden kurtarma atmaz.
 */
import { resolveSave } from '../rules/attack';
import { rollTag, type Rng } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import { homeSide, yonetenEtki } from './allegiance';
import { tarafiTutar } from './common';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { pfegRepeatAdv } from './mind';
import { activePossession } from './possessionCore';
import { TARAF_KILIDI_LABEL, tarafKilidiOn } from './tarafKilidiSurum';
import { saveVs } from './te99Surum';
import { MIND_SAVE_LABEL, mindJumperOf } from './zihinCore';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Side } from './types';

/** Karşı tarafın yönetiminde mi (süren etki, ele geçirme ya da zihin atlama)? */
const yonetiliyor = (state: BattleState, c: Combatant): boolean => !!activePossession(c) || !!mindJumperOf(state, c) || !!yonetenEtki(state, c);

/** Tarafın ayakta ve özgür hiçbir üyesi kalmamış mı (`winnerOf`'un saydığı üyeler; çağrı ve masum sayılmaz)? */
export const tarafKilitli = (state: BattleState, side: Side): boolean =>
  !Object.values(state.combatants).some((c) => homeSide(c) === side && tarafiTutar(state, c) && !yonetiliyor(state, c));

/** Yönetim etkisinin kurtarması: yetenek ve DC. */
export const yonetimKurtarmasi = (e: ActiveEffect): { ability: Ability; dc: number } | undefined => e.repeatSave ?? e.damageSave ?? e.yonetimSave;

/** Tur sonu: kilitli tarafın yönetilen üyesi (`id`) yeniden kurtarma atar. */
export function tarafKilidiEvents(state: BattleState, id: string, rng: Rng): BattleEvent[] {
  const c = state.combatants[id];
  if (!tarafKilidiOn(state) || state.status !== 'active' || !c || c.hp <= 0 || c.life === 'dead' || activePossession(c)) return [];
  const j = mindJumperOf(state, c);
  const e = j ? undefined : yonetenEtki(state, c);
  // Etkinin kendi tur sonu kurtarması varsa bu tur zaten atıldı (`effectTurnEndEvents`).
  if ((!j && !e) || (e?.repeatSave && !e.repeatSaveUnseen) || !tarafKilitli(state, homeSide(c))) return [];
  const zihin = j?.bossProfil?.zihinAtlama;
  const save = e ? yonetimKurtarmasi(e) : zihin ? { ability: zihin.yetenek, dc: zihin.dc } : undefined;
  const by = j ?? (e ? state.combatants[e.sourceId] : undefined);
  if (!save || !by) return [];
  const { ability, dc } = save;
  const durumlar = e ? [...(e.grants ?? []), ...(e.charm ? ['Charmed'] : [])] : [];
  // Büyüden gelen yönetimde Magic Resistance (`saveAdvAgainst: spell`) ilk kurtarmadaki gibi.
  const buyu = !!e?.id.startsWith('spells:');
  const mode = e ? saveMode(pfegRepeatAdv(state, c.id, e.sourceId, durumlar) ? 'advantage' : 'normal', c, ability, by, { against: durumlar })
    : saveMode('normal', c, ability, by, { genis: true });
  const r = resolveSave({ extra: saveDice(c, ability), modifier: c.saves[ability], dc, mode, ...(e ? saveVs(c, [...durumlar, ...(buyu ? ['spell'] : [])]) : {}) }, rollTag(rng, { by: c.id }));
  const evs: BattleEvent[] = [{ type: 'save_resolved', actorId: by.id, targetId: c.id, label: `${TARAF_KILIDI_LABEL}${e ? e.name : MIND_SAVE_LABEL}`, ability, dc, mode, reasons: [],
    d20: r.d20?.rolls ?? [], natural: r.d20?.kept ?? null, total: r.total, success: r.success, damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null,
    targetHpAfter: c.hp, effects: [], conditionsAdded: [], ...(r.extra ? { bonusDice: r.extra } : {}) } as BattleEvent];
  if (r.success) evs.push(e ? { type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'save' } : { type: 'mind_returned', jumperId: by.id, hostId: c.id, reason: 'leave' });
  return evs;
}
