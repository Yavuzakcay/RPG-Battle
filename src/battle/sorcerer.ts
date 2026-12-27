/**
 * Sorcerer (Görev SORCERER; SRD 5.2.1, veriden). Kodda sınıf adı yok: kaynaklar (`sorceryPoints`, `innateSorcery`),
 * işaretler (`sorcery-incarnate`, `affinity-<tür>`) ve karakterin Metamagic seçimleri (`Combatant.metamagic`).
 * - Innate Sorcery: bonus eylem, 1 dakika: büyü save DC'si +1, büyü saldırılarında avantaj. Sorcery Incarnate (7):
 *   kullanım kalmadıysa 2 Sorcery Point ile; etkinken bir büyüye iki Metamagic.
 * - Font of Magic: slot → Sorcery Point (eylemsiz; slot seviyesi kadar), Sorcery Point → slot (bonus eylem; 1–5. seviye
 *   bedeli 2/3/5/6/7, en düşük Sorcerer seviyesi 2/3/5/7/9).
 * - Metamagic (seçilen seçenekler): Careful, Distant, Empowered, Extended, Heightened, Quickened, Subtle, Twinned.
 *   `castWithMetamagic` büyüyü ve büyücüyü bu yapım için dönüştürür; etkileri ilgili yollarda (`spells.ts`).
 * - K11: Seeking Spell (ıskalanan büyü saldırısında d20 bir kez yeniden; puan yalnızca kullanılınca) ve Transmuted Spell
 *   (Acid/Cold/Fire/Lightning/Poison/Thunder arasında tür). Innate Sorcery yalnızca sınıf büyülerine (`classSpells`).
 * Saf.
 */
import { menzilliBuyu218 } from './etki218';
import { buyuEk, turDcEk } from './etki211';
import { yakindaOn } from './yakindaSurum';
import { resourceLevel } from './classLevel';
import { spells, type Spell } from '../data';
import { rollDie, rollTag, type Rng } from '../rules/dice';
import { resourceDef } from '../rules/classFeatures';
import { fail, finish, type CommandResult, type Failure } from './common';
import { resourceLeft, type BattleEvent, type BattleState, type Combatant } from './types';
import { buyucu93On } from './buyucu93Surum';
import srdSpells from '../../data/srd/spells.json';

/** Görev B93: büyünün SRD kaydı (yapım süresi, süre). */
const srdOf = (spell: Spell): { castingTime?: string; duration?: string } | undefined => {
  const id = spell.srd?.replace(/^spells:/, '');
  return id ? (srdSpells.spells as Array<{ id: string; castingTime?: string; duration?: string }>).find((x) => x.id === id) : undefined;
};

/** Görev B93 (Extended Spell): SRD süresi en az 1 dakika (dakika, saat, gün, dağıtılana dek). */
export function extendable(spell: Spell): boolean {
  const d = (srdOf(spell)?.duration ?? '').toLowerCase();
  if (!d) return !!(spell.mechanics.effect?.rounds && spell.mechanics.effect.rounds >= 10);
  return /minute|hour|day|until dispelled/.test(d);
}

/** Motorun uyguladığı Metamagic seçenekleri (bedelleri sınıf verisinde: `data/class-features.json` `metamagic.costs`). */
export const METAMAGIC = ['careful', 'distant', 'empowered', 'extended', 'heightened', 'quickened', 'seeking', 'subtle', 'transmuted', 'twinned'] as const;
/** Transmuted Spell'in türleri (SRD 5.2.1): büyünün türü bunlardan biriyse diğerine çevrilir. */
export const TRANSMUTE_TYPES = ['acid', 'cold', 'fire', 'lightning', 'poison', 'thunder'];
export type MetamagicId = typeof METAMAGIC[number];
export const POINTS = 'sorceryPoints';
const INNATE = 'sorcerer:innate-sorcery';

export const innateActive = (state: BattleState, c: Combatant) => !!c.effects?.some((e) => e.id === INNATE && (e.until === undefined || e.until >= state.round));
/** Innate Sorcery bu büyüye uygulanır mı (K11: yalnızca sınıf büyüleri; `classSpells` yoksa hepsi). */
export const innateFor = (state: BattleState, c: Combatant, spellName: string) =>
  innateActive(state, c) && (!c.classSpells || c.classSpells.includes(spellName)
    // Görev B93 (sürüm 93+): her zaman hazır sınıf/alt sınıf büyüleri de (Draconic Spells; SRD s. 65).
    || (buyucu93On(state) && !!c.classSpellsAlways?.includes(spellName)));

/** Bu yapımda en çok kaç Metamagic (Sorcery Incarnate + Innate Sorcery etkin: 2). */
export const metamagicLimit = (state: BattleState, c: Combatant) => (c.traits?.includes('sorcery-incarnate') && innateActive(state, c) ? 2 : 1);

/**
 * Kuyruk 19 (11–20): Arcane Apotheosis (Sorcerer 20): Innate Sorcery etkinken kendi turunda bir Metamagic seçeneği
 * bedelsiz (turda bir; en pahalısı düşülür). `featuresK19` (savaşçıda `k19Traits`).
 */
export function apotheosisDiscount(state: BattleState, actor: Combatant, ids: string[]): number {
  if (!ids.length || !actor.k19Traits || !actor.traits?.includes('arcane-apotheosis') || actor.economy.apotheosisUsed) return 0;
  if (!innateActive(state, actor) || state.order[state.turnIndex] !== actor.id) return 0;
  return Math.max(0, ...ids.map((x) => actor.metamagic?.[x] ?? 0));
}

/** Metamagic seçiminin sorunu (null: geçerli). */
export function metamagicProblem(state: BattleState, actor: Combatant, ids: string[] | undefined, spell: Spell, transmute?: string): string | null {
  if (!ids?.length) return null;
  const known = actor.metamagic ?? {};
  for (const id of ids) if (known[id] === undefined) return `Bu Metamagic seçeneği bilinmiyor: ${id}.`;
  // Empowered ve Seeking Spell başka bir seçenekle birlikte kullanılabilir (SRD); sınıra sayılmaz.
  const counted = ids.filter((x) => x !== 'empowered' && x !== 'seeking');
  if (counted.length > metamagicLimit(state, actor)) return 'Bir büyüye tek Metamagic (Sorcery Incarnate etkinken iki).';
  const cost = ids.reduce((n, x) => n + (known[x] ?? 0), 0) - apotheosisDiscount(state, actor, ids);
  if (cost > resourceLeft(actor, POINTS)) return `Sorcery Point yetmiyor (${cost} gerekli).`;
  // Kuyruk P11: paket Twinned (`buyuDegisimi.ikiz`) paket kaynağıyla.
  if (ids.includes('twinned') && actor.pkTwin?.resource && resourceLeft(actor, actor.pkTwin.resource) < actor.pkTwin.cost) return 'İkiz büyü: kullanım kalmadı.';
  // YAKINDA-SIFIR Tur 4 (paket `buyuDegisimi.ceviklik`): eşyanın Quickened'ı (kaynak, cantrip/okul süzgeci, saldırıdan sonra).
  const pq = ids.includes('quickened') ? actor.pkQuick : undefined;
  if (pq?.resource && resourceLeft(actor, pq.resource) < pq.cost) return 'Hızlı büyü: kullanım kalmadı.';
  if (pq?.cantripOnly && spell.level > 0) return 'Hızlı büyü yalnız cantrip için.';
  if (pq?.schools && !pq.schools.includes((spell.school ?? '').toLowerCase())) return 'Hızlı büyü bu okulun büyüsüne değil.';
  if (pq?.afterAttack && !actor.economy.meleeHit && !(actor.economy.attackedIds?.length)) return 'Hızlı büyü: önce bu tur bir silah saldırısı yap.';
  const v93 = buyucu93On(state);
  // Görev B93 (sürüm 93+): yapım süresi ve süre SRD kaydından (Mending, Creation… 1 dakika: Quickened olmaz; Extended süresi
  // en az 1 dakika olan bütün büyüler; Self-alanda Distant ve hasarsız büyüde Empowered etkisiz: reddedilir).
  if (ids.includes('quickened') && (spell.castingTime !== 'action' || (v93 && srdOf(spell)?.castingTime !== undefined && !/^Action/.test(srdOf(spell)?.castingTime ?? '')))) return 'Quickened Spell yalnızca eylemle yapılan büyüde.';
  if (ids.includes('extended') && !(v93 ? extendable(spell) : !!(spell.mechanics.effect?.rounds && spell.mechanics.effect.rounds >= 10))) return 'Extended Spell en az 1 dakika süren büyüde.';
  if (v93 && ids.includes('distant') && spell.area?.origin === 'self') return 'Distant Spell menzili olan büyüde.';
  if (v93 && ids.includes('empowered') && !spell.mechanics.damage && !spell.mechanics.split?.length) return 'Empowered Spell hasar zarı olan büyüde.';
  if (ids.includes('twinned') && !(spell.mechanics.upcast?.applied && spell.mechanics.upcast.targets)) return 'Twinned Spell yalnızca yukarı slotta ek hedef alan büyüde.';
  if (ids.includes('heightened') && !spell.mechanics.save) return 'Heightened Spell save isteyen büyüde.';
  if (ids.includes('careful') && !spell.mechanics.save) return 'Careful Spell save isteyen büyüde.';
  if (ids.includes('distant') && spell.rangeFt <= 0) return 'Distant Spell menzili olan büyüde.';
  if (ids.includes('seeking') && spell.mechanics.kind !== 'attack') return 'Seeking Spell saldırı zarı olan büyüde.';
  if (ids.includes('transmuted')) {
    const types = [spell.mechanics.damageType, ...(spell.mechanics.damageChoices ?? [])];
    if (!types.some((x) => x && TRANSMUTE_TYPES.includes(x))) return 'Transmuted Spell Acid, Cold, Fire, Lightning, Poison ya da Thunder hasarlı büyüde.';
    if (transmute !== undefined && !TRANSMUTE_TYPES.includes(transmute)) return 'Transmuted Spell: geçersiz tür.';
  }
  return null;
}

/**
 * Metamagic ve Innate Sorcery'yi bu yapıma uygular: harcanan Sorcery Point olayı, dönüştürülmüş büyü ve büyücü
 * (geçici işaretler: careful, empowered, heightened, twinned; DC +1 ve büyü saldırısında avantaj).
 */
export function castWithMetamagic(state: BattleState, actor: Combatant, spell: Spell, ids: string[] | undefined, transmute?: string, secilen?: string):
  { spell: Spell; actor: Combatant; events: BattleEvent[] } | Failure {
  const why = metamagicProblem(state, actor, ids, spell, transmute);
  if (why) return fail(why);
  const list = (ids ?? []) as MetamagicId[];
  // Seeking Spell'in bedeli yalnızca ıskada (yeniden atışta) ödenir.
  const free = apotheosisDiscount(state, actor, list.filter((x) => x !== 'seeking'));
  const cost = list.filter((x) => x !== 'seeking').reduce((n, x) => n + (actor.metamagic?.[x] ?? 0), 0) - free;
  const events: BattleEvent[] = cost > 0 ? [{ type: 'feature_used', actorId: actor.id, feature: POINTS, remaining: resourceLeft(actor, POINTS) - cost }] : [];
  const tw = actor.pkTwin;
  if (list.includes('twinned') && tw?.resource && tw.cost > 0) events.push({ type: 'feature_used', actorId: actor.id, feature: tw.resource, remaining: resourceLeft(actor, tw.resource) - tw.cost });
  const pq = actor.pkQuick;
  if (list.includes('quickened') && pq?.resource && pq.cost > 0) events.push({ type: 'feature_used', actorId: actor.id, feature: pq.resource, remaining: resourceLeft(actor, pq.resource) - pq.cost });
  // Kuyruk 19 (11–20): Arcane Apotheosis bu tur kullanıldı.
  if (free > 0) events.push({ type: 'action_used', actorId: actor.id, kind: 'attack', what: 'Arcane Apotheosis', attacksLeft: actor.economy.attacksLeft, apotheosis: true });
  let s = spell;
  // Distant: 5+ ft menzil iki katı, dokunuş (5 ft) 30 ft; kendinden (0) değişmez.
  if (list.includes('distant') && s.rangeFt > 0) s = { ...s, rangeFt: s.rangeFt <= 5 ? 30 : s.rangeFt * 2 };
  if (list.includes('extended') && s.mechanics.effect) s = { ...s, mechanics: { ...s.mechanics, effect: { ...s.mechanics.effect, rounds: Math.min(14400, s.mechanics.effect.rounds * 2) } } };
  // Görev B93 (sürüm 93+): Extended başarısızlık etkisinin ve kalıcı alanın süresini de ikiye katlar (en çok 24 saat).
  if (list.includes('extended') && buyucu93On(state)) {
    const m = s.mechanics;
    s = { ...s, mechanics: { ...m,
      ...(m.failEffect ? { failEffect: { ...m.failEffect, rounds: Math.min(14400, (m.failEffect.rounds ?? 10) * 2) } } : {}),
      ...(m.zone?.rounds ? { zone: { ...m.zone, rounds: Math.min(14400, m.zone.rounds * 2) } } : {}) } };
  }
  if (list.includes('subtle')) s = { ...s, noVerbal: true };
  // Transmuted: türü listedeki başka bir türe çevir (seçim yoksa listede ilk farklı tür); seçimli büyüde seçim kalkar.
  if (list.includes('transmuted')) {
    const from = s.mechanics.damageType;
    const to = transmute ?? TRANSMUTE_TYPES.find((x) => x !== from) as string;
    const { damageChoices: _drop, ...rest } = s.mechanics;
    s = { ...s, mechanics: { ...rest, damageType: to } };
  }
  const marks = list.filter((x) => x === 'careful' || x === 'empowered' || x === 'heightened' || x === 'twinned' || x === 'seeking').map((x) => `mm-${x}`);
  const innate = innateFor(state, actor, spell.name);
  // Görev YAKINDA-SIFIR Tur 5 (136+): süren etkinin büyü DC / büyü saldırısı eklentisi (eliksir).
  const dc136 = yakindaOn(state) ? (actor.effects ?? []).reduce((n, e) => n + (e.spellDc136 ?? 0), 0) : 0;
  const atk136 = yakindaOn(state) ? (actor.effects ?? []).reduce((n, e) => n + (e.spellAtk136 ?? 0), 0) + buyuEk(actor, 'buyuSaldiri') + (spell.mechanics.kind === 'attack' && spell.rangeFt > 5 && spell.mechanics.lingering !== 'weapon' ? menzilliBuyu218(actor) : 0) : 0;
  // METIN-DUZELT PR H (211 eşya verisi): Büyü Bozan Zehir'in cezası, Kar Cadısı Şapkası'nın soğuk büyüleri.
  const dcAll = (innate ? 1 : 0) + dc136 + buyuEk(actor, 'buyuDc') + turDcEk(actor, [s.mechanics.damageType, ...(s.mechanics.split ?? []).map((x) => x.type), ...(s.mechanics.damageChoices?.includes(secilen ?? '') ? [secilen] : [])]);
  const a: Combatant = {
    ...actor,
    ...(marks.length ? { traits: [...(actor.traits ?? []), ...marks] } : {}),
    ...(dcAll && actor.spellSaveDc !== null ? { spellSaveDc: (actor.spellSaveDc ?? 0) + dcAll } : {}),
    ...(atk136 && actor.spellAttack !== null ? { spellAttack: (actor.spellAttack ?? 0) + atk136 } : {}),
  };
  return { spell: s, actor: a, events };
}

/** Empowered Spell'in yeniden atacağı zar sayısı (ortalamanın altındakiler, en çok `limit`). */
export const empowerCount = (rolls: number[], sides: number, limit: number): number =>
  Math.min(limit, rolls.filter((v) => v < (sides + 1) / 2).length);

/**
 * Empowered Spell: hasar zarlarından ortalamanın altındaki en düşük CHA değiştiricisi kadarı (en az 1) yeniden atılır.
 * Görev B93 (sürüm 93+): çok ışınlı büyüde çağıran büyü başına kalan sayıyı `limit` ile verir.
 */
export function empowerRolls(actor: Combatant, rolls: number[], sides: number, rng: Rng, limit?: number): number[] {
  if (!actor.traits?.includes('mm-empowered')) return rolls;
  const n = limit ?? Math.max(1, actor.modifiers.cha);
  const order = rolls.map((v, i) => ({ v, i })).filter((x) => x.v < (sides + 1) / 2).sort((a, b) => a.v - b.v).slice(0, n);
  const out = [...rolls];
  for (const { i } of order) out[i] = rollDie(sides, rollTag(rng, { kind: 'damage', by: actor.id }));
  return out;
}

/** Font of Magic: `font_of_magic` komutu. `toPoints`: slot → puan (eylemsiz); `toSlot`: puan → slot (bonus eylem). */
export function executeFontOfMagic(state: BattleState, actor: Combatant, mode: 'toPoints' | 'toSlot', level: number): CommandResult {
  if (actor.resources[POINTS] === undefined) return fail('Font of Magic yok.');
  const max = actor.resourceCap?.[POINTS] ?? Infinity;
  if (mode === 'toPoints') {
    const left = actor.spellSlots[level - 1] ?? 0;
    if (left <= 0) return fail(`${level}. seviye slot yok.`);
    const points = Math.min(max, resourceLeft(actor, POINTS) + level);
    return finish(state, [{ type: 'slot_spent', actorId: actor.id, level, remaining: left - 1 },
      { type: 'feature_used', actorId: actor.id, feature: POINTS, remaining: points }]);
  }
  // Slot yaratma tablosu kaynağın verisinde (SRD 5.2.1 Creating Spell Slots): seviye → [bedel, en düşük seviye].
  const row = resourceDef(POINTS)?.slotCost?.[String(level)];
  if (!row) return fail('En çok 5. seviye slot yaratılır.');
  if (resourceLevel(actor, POINTS) < row[1]) return fail(`${level}. seviye slot için Sorcerer seviyesi en az ${row[1]}.`);
  if (resourceLeft(actor, POINTS) < row[0]) return fail(`${row[0]} Sorcery Point gerekli.`);
  return finish(state, [{ type: 'feature_used', actorId: actor.id, feature: POINTS, remaining: resourceLeft(actor, POINTS) - row[0] },
    { type: 'slot_created', actorId: actor.id, level, ...(buyucu93On(state) ? { extra: true } : {}) }]);
}

/** Innate Sorcery etkisi (use_feature): kullanım ya da Sorcery Incarnate ile 2 puan. */
export function innateSorceryEvents(state: BattleState, actor: Combatant, key: string, name: string, resource: string | undefined, rounds: number): BattleEvent[] | string {
  if (innateActive(state, actor)) return `${name} zaten etkin.`;
  const left = resource ? resourceLeft(actor, resource) : 1;
  const pay: BattleEvent | null = left > 0 && resource ? { type: 'feature_used', actorId: actor.id, feature: resource, remaining: left - 1 }
    : actor.traits?.includes('sorcery-incarnate') && resourceLeft(actor, POINTS) >= 2 ? { type: 'feature_used', actorId: actor.id, feature: POINTS, remaining: resourceLeft(actor, POINTS) - 2 }
      : null;
  if (!pay) return `${name}: kullanım kalmadı.`;
  return [pay, { type: 'effect_added', targetId: actor.id, effect: { id: key, name, sourceId: actor.id, until: state.round + rounds - 1, icon: '✺' } }];
}

/** Elemental Affinity: büyünün hasar türü soyun türüyse CHA (tek zara; ortak yardımcı `oneDieBonus.ts`). */
export { affinityBonus } from './oneDieBonus';

export const spellByName = (name: string) => spells.find((s) => s.name === name);
