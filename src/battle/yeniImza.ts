/**
 * Görev YAKINDA-SIFIR Tur 7 (kural sürümü 136): yeni yaratıkların eskiden "planlı" duran imza özellikleri (veri
 * `yeniImzaCore.ts` `YeniOzel`). Savaş başı kurulumu (`yeniImzaStartEvents`, `start_battle` komutu çağırır) ve kayıtlı kancalar:
 * - Savaş başı: False Appearance / Under the Ice / Deck Breaker ve zemin kamuflajı (gizlenmiş başlar), Mirror Copy (en yüksek
 *   seviyeli rakibin AC'si ve en iyi silahı), Old Friend (karşı taraf onu dost sanır), Living Inn/Throne (kapılar kilitlenir),
 *   Bükrek Coils (ortak can havuzlu kıvrımlar), Hidden Head (saklı baş).
 * - Saldırı sonu: Adhesive Hide: Touch (yakın dövüşle vuran yapışır).
 * - Tur başı: Drag Under (yapışanı derin suya çeker), Lightless (yakındaki ışıkları söndürür), Edict (ferman), Hidden Head (baş
 *   ayaktayken Cellat kalkar).
 * - Komut sonu: Deck Breaker (geçtiği tahta çürür), Edict ihlali, Hidden Head (Cellat yığılınca baş açığa çıkar), Kidnap.
 * - Komut sonu (230+): Hunger (yakındaki düşman can kazanınca iyileşir).
 * - Büyü: Spell Eater (yakında büyü yapılınca geçici can ve avantaj).
 * 135 ve altında hiçbiri işlemez (`yeniOzel` sürüme bakar). Saf; `rng` enjekte.
 */
import { beceriSrdOn } from './beceriSrdSurum';
import { passiveSkill } from './helpCheck';
import { distance, neighbors, ring, sameHex, type Offset } from '../rules/hex';
import { adjacentFt, ftToHex, hexesWithin, hexToFt } from '../rules/hexScale';
import tagData from '../../data/zemin-etiketleri.json';
import { yakindaOn } from './yakindaSurum';
import { temizlikOn } from './temizlikSurum';
import { kozmikOn } from './kozmikSurum';
import { turnKey } from './economy';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { kenarMi, yeniOzel, zeminOk, type YeniOzel } from './yeniImzaCore';
import { damageEffect, saveEffect } from './maprules';
import { forcedMove } from './motion';
import { zoneSpecOf } from './zones';
import { applyEvents } from './reduce';
import { homeSide } from './allegiance';
import { isIncapacitated } from '../rules/conditions';
import { registerAfterStep, registerCommandEnd, registerTurnStart } from './turnHooks';
import { mesafe165On } from './mesafe165';
import { cagriYerleri165 } from './cagriYeri165';
import { occupantAt } from './movement';
import { registerAfterAttack, registerCastHook } from './reactionHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from './types';
import { cmpCode } from '../rules/order';
import { uzak166 } from './mesafe166';
import { ayak169, uzak169 } from './govde169';

const TAGS = (tagData as { zemin: Record<string, string[]> }).zemin;
const FAR = 600;
/** Hunger (230+): turda bir işareti (`traitTurns`). */
const ACLIK = 'yeni:aclik';
const sizeOf = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });
const charAt = (s: BattleState, h: Offset) => s.map?.tiles[h.row]?.[h.col] ?? '';
const walkable = (s: BattleState, h: Offset) => {
  const ch = charAt(s, h);
  return !!ch && !['s', '#', 'u', '~', 'w', 'R', 'a', 'c', 'm', 'x', 'O', 'C', 'H', 'z', 'v', 'r'].includes(ch);
};
const occupied = (s: BattleState, h: Offset) => Object.values(s.combatants).some((c) => c.pos && c.hp > 0 && sameHex(c.pos, h));
const foesOf = (s: BattleState, c: Combatant) => Object.values(s.combatants).filter((o) => o.side !== c.side && o.hp > 0 && !o.civilian);
const alive = (c: Combatant | undefined): c is Combatant => !!c && c.hp > 0 && c.life !== 'dead';

/** Merkeze en yakın boş, yürünür altıgen (1–4 halka). */
function freeNear(s: BattleState, at: Offset, taken: Offset[], owner?: Combatant['size'], size?: Combatant['size']): Offset | null {
  // MESAFE-GOVDE-3FT (165+ ince ızgara): sahibinin gövdesinin dışında, 20 ft içinde (eskiden bağlı gövde sahibinin içine konuyordu).
  if (owner && size && mesafe165On(s)) return cagriYerleri165(s, { size: owner, pos: at }, size, 1, hexesWithin(20, s), (h) => walkable(s, h))[0] ?? null;
  for (let r = 1; r <= 4; r++) {
    for (const h of ring(at, r, sizeOf(s))) if (walkable(s, h) && !occupied(s, h) && !taken.some((x) => sameHex(x, h))) return h;
  }
  return null;
}

/** Karşı taraftan en uzak boş, yürünür altıgen (saklı baş). */
function farthestFree(s: BattleState, me: Combatant): Offset | null {
  const foes = foesOf(s, me).filter((f) => f.pos);
  const { cols, rows } = sizeOf(s);
  let best: Offset | null = null;
  let score = -1;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const h = { col, row };
    if (!walkable(s, h) || occupied(s, h) || (mesafe165On(s) && occupantAt(s, h))) continue;
    const d = foes.length ? Math.min(...foes.map((f) => distance(f.pos as Offset, h))) : distance(me.pos as Offset, h);
    if (d > score) { score = d; best = h; }
  }
  return best;
}

const avgDice = (d: string): number => {
  let t = 0;
  for (const m of d.matchAll(/(\d+)d(\d+)/g)) t += Number(m[1]) * (Number(m[2]) + 1) / 2;
  const flat = d.replace(/\d+d\d+/g, '').match(/[+-]\s*\d+/g);
  for (const f of flat ?? []) t += Number(f.replace(/\s/g, ''));
  return t;
};

/** Görev TEMIZLIK-DND (137+): Living Inn/Throne gövdesinin bağışık olduğu hasar türleri (can yalnız kalpte). */
const HER_HASAR = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
const SIZE_RANK = ['T', 'S', 'M', 'L', 'H', 'G'];
const rank = (c: Combatant) => SIZE_RANK.indexOf(c.size ?? 'M');
const isWater = (s: BattleState, h: Offset) => (TAGS[charAt(s, h)] ?? []).includes('derin-su');

/** En yüksek seviyeli rakip kâğıt (canavar ve çağrı değil; eşitlikte çok canlı, sonra kimlik). */
function rakipKagit(s: BattleState, c: Combatant): Combatant | undefined {
  const rivals = foesOf(s, c).filter((o) => !o.monsterId && !o.summon);
  const lvl = (o: Combatant) => o.level ?? o.proficiency ?? 0;
  return [...rivals].sort((a, b) => lvl(b) - lvl(a) || b.maxHp - a.maxHp || cmpCode(a.id, b.id))[0];
}

/**
 * Görev TEMIZLIK-DND (137+): Mirror Copy: kâğıttaki savaşla ilgili alanlar (kurtarma, değiştirici, beceri, silah seçenekleri ve
 * saldırı sayısı, hız, uçuş/yüzme, boyut, büyüler ve yuvaları, büyü DC'si/saldırısı). Can ve AC stat bloğundan (AC yüksekse
 * rakibinki, 136 ile aynı). Sınıf özellikleri, sınıf kaynakları (Rage, Action Surge…), bonus eylemleri ve eşya kancaları kopyalanmaz.
 */
function kopyaAlanlari(src: Combatant): Partial<Combatant> {
  return {
    saves: { ...src.saves }, modifiers: { ...src.modifiers }, skills: { ...src.skills }, climbMod: src.climbMod,
    weaponOptions: src.weaponOptions.map((w) => ({ ...w })), attacksPerAction: src.attacksPerAction,
    speed: src.speed, fly: src.fly, ...(src.swimFt ? { swimFt: src.swimFt } : {}), size: src.size, strScore: src.strScore,
    ...(src.dexScore !== undefined ? { dexScore: src.dexScore } : {}),
    spellSlots: [...src.spellSlots], spellNames: [...src.spellNames], spellSaveDc: src.spellSaveDc, spellAttack: src.spellAttack, spellMod: src.spellMod,
    ...(src.castLevels ? { castLevels: { ...src.castLevels } } : {}), ...(src.spellStats ? { spellStats: { ...src.spellStats } } : {}),
  };
}

/** Bağlı gövde (kıvrım, baş, kalp): sahibin kopyası; kendi saldırısı dışında güç, etki, kaynak ve faz yok. */
function bagliGovde(owner: Combatant, id: string, name: string, kind: 'kivrim' | 'bas' | 'kalp', o: Partial<Combatant>): Combatant {
  return {
    ...owner, id, name, effects: [], conditions: [], resources: {}, reactions: [], faz2: undefined, legendaryLeft: 0, hidden: null,
    concentration: null, grapple: undefined, yeniBag: { kind, owner: owner.id }, ...o,
  } as Combatant;
}

/**
 * Savaş başı kurulumu (136+): `start_battle` komutu yerleştirmeden sonra çağırır (konumlar belli). Olaylar: `imza_kurulum` (kılık,
 * kopya AC/saldırıları, kilitlenen kapılar), `effect_added` (kamuflaj, kopya işareti, eski dost), `summoned` (kıvrımlar, saklı baş)
 * ve `hp_pool_created` (kıvrımların ortak can havuzu). Replay aynı olayları uygular.
 */
export function yeniImzaStartEvents(state: BattleState): BattleEvent[] {
  if (!yakindaOn(state) || !state.map) return [];
  const out: BattleEvent[] = [];
  let s = state;
  const emit = (...ev: BattleEvent[]) => { out.push(...ev); s = applyEvents(s, ev); };
  for (const c0 of Object.values(state.combatants)) {
    const c = s.combatants[c0.id] as Combatant;
    const y: YeniOzel | undefined = yeniOzel(s, c);
    if (!y || !c.pos || c.hp <= 0 || c.yeniBag) continue;
    const kur: Extract<BattleEvent, { type: 'imza_kurulum' }> = { type: 'imza_kurulum', actorId: c.id, label: '' };
    const labels: string[] = [];
    // Kılık günlüğe yazılmaz (etiketsiz): gizli başlayan yaratığın yeri ele verilmez.
    if (y.kilik && (!y.kilik.zemin || zeminOk(s, c.pos, y.kilik.zemin))) kur.hidden = { dc: y.kilik.dc };
    if (y.kamuflaj) {
      emit({ type: 'effect_added', targetId: c.id, effect: { id: `yeni:kamuflaj:${c.id}`, name: y.kamuflaj.ad, sourceId: c.id,
        checkAdvSkill: [{ skill: 'stealth', when: y.kamuflaj.zemin }] } as ActiveEffect });
    }
    if (y.kopya) {
      const src = rakipKagit(s, c);
      const best = src ? [...src.weaponOptions].filter((w) => !w.spell && w.damage).sort((a, b) => (b.attackBonus + avgDice(b.damage)) - (a.attackBonus + avgDice(a.damage)))[0] : undefined;
      if (src) {
        kur.ac = Math.max(c.ac, src.ac);
        let first = true;
        kur.attacks = c.attacks.map((a) => {
          if (a.save || !a.damageDice) return a;
          const swap = first && !!best && avgDice(best.damage) > avgDice(a.damageDice);
          first = false;
          return { ...a, bonus: Math.max(a.bonus, best?.attackBonus ?? a.bonus), ...(swap && best ? { damageDice: best.damage, ...(best.damageType ? { damageType: best.damageType } : {}) } : {}) };
        });
        if (temizlikOn(s)) kur.kopya = kopyaAlanlari(src);
        labels.push(`Mirror Copy: ${src.name}`);
        emit({ type: 'effect_added', targetId: c.id, effect: { id: `yeni:kopya:${c.id}`, name: `Mirror Copy: ${src.name}`, sourceId: src.id } as ActiveEffect });
      }
    }
    // Görev TEMIZLIK-DND (137+): Old Friend gerçek taraf değişimi: en yüksek seviyeli rakibin tarafına geçer (sahibi aynı; yapay
    // zekâ/Game Master), hasar alınca ya da ikinci turunun başında (ihanet) kılık düşer. Rakip kâğıt yoksa kılık yok.
    const eski = y.eskiDost && temizlikOn(s) ? rakipKagit(s, c) : undefined;
    if (eski) {
      labels.push(`Old Friend: ${eski.name}`);
      emit({ type: 'effect_added', targetId: c.id, effect: { id: `yeni:sahte-dost:${c.id}`, name: 'Old Friend', sourceId: eski.id, sahteDost: true, breakOnDamage: true,
        until: (s.round ?? 1) + FAR } as ActiveEffect });
    } else if (y.eskiDost && !temizlikOn(s)) {
      for (const o of foesOf(s, c)) {
        emit({ type: 'effect_added', targetId: o.id, effect: { id: `yeni:eski-dost:${c.id}`, name: 'Old Friend', sourceId: c.id, charm: true, breakOnDamage: true, until: (s.round ?? 1) + FAR } as ActiveEffect });
      }
    }
    if (y.mekan?.kapiKilit) {
      const doors = (s.map?.objects ?? []).filter((o) => o.kind === 'door' && o.state !== 'open');
      if (doors.length) { kur.objects = doors.map((o) => ({ objectId: o.id, lockDc: Math.max(o.lockDc ?? 0, 25) })); labels.push(y.mobilya?.ad ?? 'Living Inn'); }
    }
    if (labels.length || kur.hidden || kur.ac !== undefined || kur.objects) emit({ ...kur, label: labels.join(', ') });
    const cur = s.combatants[c.id] as Combatant;
    if (y.kivrim) {
      const atk = cur.attacks.find((a) => a.name === y.kivrim?.saldiri);
      const poolId = `yeni:kivrim:${c.id}`;
      const ids: string[] = [];
      const taken: Offset[] = [];
      for (let k = 1; k <= y.kivrim.sayi; k++) {
        const at = freeNear(s, cur.pos as Offset, taken, cur.size, 'L');
        if (!at) break;
        taken.push(at);
        const id = `${c.id}-kivrim-${k}`;
        ids.push(id);
        const body = bagliGovde(cur, id, `${cur.name}: Coil ${k}`, 'kivrim', { pos: at, size: 'L', attacks: atk ? [{ ...atk, repeat: 1 }] : [] });
        emit({ type: 'summoned', ownerId: c.id, spell: 'Bükrek Coils', combatant: body, index: s.order.indexOf(c.id) + k });
      }
      if (ids.length) emit({ type: 'hp_pool_created', poolId, memberIds: [c.id, ...ids], hp: cur.hp, max: cur.maxHp, label: 'Bükrek Coils' });
    }
    // Görev TEMIZLIK-DND (137+): Living Inn/Throne: can yalnız kalpte (ocak, taht): yanında kalp gövdesi, ortak can havuzu; mekânın
    // gövdesi her hasara bağışık (vurulan gövde değil kalp). Kalp düşünce havuz biter, mekân da yıkılır.
    if (y.kalp && temizlikOn(s)) {
      const at = freeNear(s, cur.pos as Offset, [], cur.size, 'M');
      if (at) {
        const id = `${c.id}-kalp`;
        emit({ type: 'effect_added', targetId: c.id, effect: { id: `yeni:kalp:${c.id}`, name: `${y.kalp.ad}: can kalpte`, sourceId: c.id, immuneDamage: HER_HASAR } as ActiveEffect });
        const heart = bagliGovde(cur, id, `${cur.name}: ${y.kalp.ad}`, 'kalp', { pos: at, size: 'M', speed: 0, fly: 0, attacks: [], weaponOptions: [], spellNames: [], spellSlots: [],
          multiattack: false, bonusActions: [], immunities: ['poison', 'psychic'] });
        emit({ type: 'summoned', ownerId: c.id, spell: y.kalp.ad, combatant: heart, index: s.order.indexOf(c.id) + 1 },
          { type: 'hp_pool_created', poolId: `yeni:kalp:${c.id}`, memberIds: [c.id, id], hp: cur.hp, max: cur.maxHp, label: y.kalp.ad });
      }
    }
    if (y.sakliBas) {
      const at = farthestFree(s, cur);
      if (at) {
        const b = y.sakliBas;
        const head = bagliGovde(cur, `${c.id}-bas`, `${cur.name}: Hidden Head`, 'bas', { pos: at, size: 'T', ac: b.ac, hp: b.hp, maxHp: b.hp, speed: 0, fly: 0, attacks: [], hidden: { dc: b.dc } });
        emit({ type: 'summoned', ownerId: c.id, spell: 'Hidden Head', combatant: head, index: s.order.indexOf(c.id) + 1 });
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ saldırı sonu: Adhesive Hide: Touch, Under the Ice
registerAfterAttack((state, attackerId, targetId, info) => {
  const t = state.combatants[targetId];
  const a = state.combatants[attackerId];
  if (!info.melee || !info.hit || !alive(t) || !alive(a) || a.id === t.id) return [];
  const y = yeniOzel(state, t)?.yapiskan;
  if (y && !a.grapple) return [{ type: 'grappled', targetId: a.id, by: t.id, escapeDc: y.dc, restrained: false, label: `${t.name}: Adhesive Hide` }];
  const g = yeniOzel(state, a)?.yakala;
  if (g && !t.grapple) return [{ type: 'grappled', targetId: t.id, by: a.id, escapeDc: g.dc, restrained: false, label: `${a.name}: Under the Ice` }];
  return [];
});

/**
 * Görev TEMIZLIK-DND (137+): Drag Under binek tuzağı: at binicisiyle en yakın derin suya `ft` kadar koşar (serbest yürüyüş, binici
 * bineğiyle taşınır); derin sudaysa 5 ft dalar (`altitude_changed`; binici bineğin irtifasını izler).
 */
function dalisa(state: BattleState, horse: Combatant, ft: number): BattleEvent[] {
  const at0 = horse.pos as Offset;
  if (isWater(state, at0)) {
    if ((horse.altitudeFt ?? 0) < 0) return [];
    return [{ type: 'map_note', text: `${horse.name}: Drag Under — binicisiyle suya dalıyor.` }, { type: 'altitude_changed', targetId: horse.id, altitudeFt: -5, label: 'Drag Under' }];
  }
  const { cols, rows } = sizeOf(state);
  const water: Offset[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) if (isWater(state, { col, row })) water.push({ col, row });
  if (!water.length) return [];
  const goal = (h: Offset) => Math.min(...water.map((w) => uzak169(state, { ...horse, pos: h }, w)));
  const free = (h: Offset) => (walkable(state, h) || isWater(state, h)) && !Object.values(state.combatants).some((o) => o.pos && o.hp > 0 && o.id !== horse.id && o.id !== horse.rider && sameHex(o.pos, h));
  const path: Offset[] = [];
  let at = at0;
  for (let k = 0; k < ftToHex(ft, state); k++) {
    const nb = neighbors(at, sizeOf(state)).filter(free).sort((a, b) => goal(a) - goal(b) || a.col - b.col || a.row - b.row)[0];
    if (!nb || goal(nb) >= goal(at)) break;
    path.push(nb);
    at = nb;
  }
  return path.length ? [{ type: 'map_note', text: `${horse.name}: Drag Under — binicisini suya taşıyor.` }, { type: 'moved', actorId: horse.id, path, cost: 0, free: true }] : [];
}

// ------------------------------------------------------------------ tur başı
const FERMAN_ADI: Record<string, string> = { hareket: 'yürüme', buyu: 'büyü', saldiri: 'saldırı' };

registerTurnStart((state, id, rng) => {
  const c = state.combatants[id];
  if (!c || !yakindaOn(state)) return [];
  const out: BattleEvent[] = [];
  // Hidden Head: baş ayaktayken yığılmış Cellat başın turunda yarı canla kalkar.
  if (c.yeniBag?.kind === 'bas' && alive(c)) {
    const o = state.combatants[c.yeniBag.owner];
    if (o && o.hp <= 0) {
      out.push({ type: 'map_note', text: `${c.name}: ${o.name} yeniden ayağa kalkıyor (Hidden Head).` },
        { type: 'hp_adjusted', targetId: o.id, hpAfter: Math.max(1, Math.floor(o.maxHp / 2)), life: 'alive' });
    }
    return out;
  }
  // Bağlı gövdenin (kıvrım, kalp) kendi imzası yok (136 verisinde de tur başı imzası olan bağlı gövde yoktu: davranış aynı).
  if (c.yeniBag) return out;
  const y = yeniOzel(state, c);
  if (!y || !alive(c) || !c.pos) return out;
  // Görev TEMIZLIK-DND (137+): Old Friend: ikinci turunun başında kılık düşer (ihanet): asıl tarafına döner, bu turun saldırıları avantajlı.
  // İlk turunun başında 30 ft içinde pasif Sezgisi (10 + Insight) DC'yi geçen rakip maskeyi görür ("Şüphelen"): maske ihanetsiz düşer.
  const fake = temizlikOn(state) ? c.effects?.find((e) => e.sahteDost) : undefined;
  if (fake) {
    const dc = typeof y?.eskiDost === 'object' ? y.eskiDost.dc : 0;
    const seer = dc > 0 && (state.round ?? 1) < 2 ? Object.values(state.combatants).find((o) => alive(o) && o.pos && !o.civilian && homeSide(o) !== homeSide(c)
      && !isIncapacitated(o.conditions) && hexToFt(uzak166(state, o, c), state) <= 30
      // Görev BECERI-SRD (144+, D7): pasif Sezgi ortak yoldan (Jack of All Trades, beceri eki; avantaj +5 / dezavantaj −5).
      && (beceriSrdOn(state) ? passiveSkill(state, o, 'insight') : 10 + (o.skills.insight ?? o.modifiers.wis)) >= dc) : undefined;
    if (seer) {
      out.push({ type: 'map_note', text: `${c.name}: Old Friend — ${seer.name} maskeyi görüyor (Sezgi).` },
        { type: 'effect_ended', targetId: c.id, effectId: fake.id, name: fake.name, reason: 'dispelled' });
    } else if ((state.round ?? 1) >= 2) {
      out.push({ type: 'map_note', text: `${c.name}: Old Friend — maske düşüyor, ihanet!` },
        { type: 'effect_ended', targetId: c.id, effectId: fake.id, name: fake.name, reason: 'expired' },
        { type: 'effect_added', targetId: c.id, effect: { id: `yeni:ihanet:${c.id}`, name: 'Old Friend: ihanet', sourceId: c.id, attackAdv: true, untilOwnTurnEnd: true,
          until: (state.round ?? 1) + 1 } as ActiveEffect });
    }
  }
  // Görev TEMIZLIK-DND (137+): Drag Under binek tuzağı: sırtına yapışmış binici STR kurtarma zarını kaybederse at onu taşıyarak en
  // yakın derin suya `ft` koşar; zaten derin sudaysa dalar (binici batık: nefes kuralları). Başaran binici bu tur kurtulur.
  if (y.dibeCek && y.binekTuzak && temizlikOn(state)) {
    const r = c.rider ? state.combatants[c.rider] : undefined;
    if (r && alive(r) && r.grapple?.by === c.id && r.riding === c.id) {
      const sv = saveEffect(r, 'yakinda', 'Drag Under', 'str', y.dibeCek.dc, rng);
      out.push(sv);
      if (sv.type === 'map_effect' && sv.roll && !sv.roll.success) out.push(...dalisa(state, c, y.dibeCek.ft));
      return out;
    }
  }
  // Drag Under: yapıştırdıkları STR kurtarma zarı; kaybeden en yakın derin suya doğru çekilir.
  if (y.dibeCek) {
    const deep: Offset[] = [];
    const { cols, rows } = sizeOf(state);
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) if ((TAGS[charAt(state, { col, row })] ?? []).includes('derin-su')) deep.push({ col, row });
    for (const o of Object.values(state.combatants)) {
      if (o.grapple?.by !== c.id || !alive(o) || !o.pos || !deep.length) continue;
      const pos = o.pos;
      const water = [...deep].sort((a, b) => distance(pos, a) - distance(pos, b))[0] as Offset;
      if (sameHex(water, pos)) continue;
      const sv = saveEffect(o, 'yakinda', 'Drag Under', 'str', y.dibeCek.dc, rng);
      out.push(sv);
      if (sv.type === 'map_effect' && sv.roll && !sv.roll.success) out.push(...forcedMove(applyEvents(state, out), o.id, 'pull', y.dibeCek.ft, c.id, rng, { origin: water }));
    }
  }
  // Lightless: yakındaki yaratıkların ışık etkileri ve ışıklı alanlar söner.
  if (y.isiksiz) {
    const near = (h: Offset) => hexToFt(uzak166(state, h, c), state) <= (y.isiksiz?.sondurFt ?? 30);
    for (const o of Object.values(state.combatants)) {
      if (!o.pos || !near(o.pos)) continue;
      for (const e of o.effects ?? []) if (e.light) out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'dispelled' });
    }
    for (const z of state.map?.zones ?? []) {
      if (zoneSpecOf(z)?.light && z.hexes.some(near)) out.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'dispelled' });
    }
    if (out.length) out.unshift({ type: 'map_note', text: `${c.name}: Lightless — ışıklar sönüyor.` });
  }
  // Living Inn / Throne: mobilya saldırısı (her düşman DEX; başaran yarı hasar).
  if (y.mobilya) {
    const m = y.mobilya;
    const hit = foesOf(state, c).filter((o) => o.pos && !o.offFloor && hexToFt(uzak166(state, o, c), state) <= m.radiusFt);
    if (hit.length) out.push({ type: 'map_note', text: `${c.name}: ${m.ad} — mobilyalar saldırıyor.` });
    for (const o of hit) out.push(saveEffect(o, 'yakinda', m.ad, 'dex', m.dc, rng, { hit: { dice: m.dice, type: m.type, halfOnSave: true } }));
  }
  // Edict: önceki fermanı kaldırır, sıradakini ilan eder (art arda aynısı olmaz: sıra veride).
  if (y.ferman) {
    const f = y.ferman;
    const yasak = f.sira[((state.round ?? 1) - 1) % f.sira.length] ?? 'saldiri';
    for (const o of Object.values(state.combatants)) for (const e of o.effects ?? []) if (e.ferman?.by === c.id) out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'expired' });
    out.push({ type: 'map_note', text: `${c.name}: Ferman — ${FERMAN_ADI[yasak] ?? yasak} yasak!` });
    for (const o of foesOf(state, c)) {
      if (!o.pos || hexToFt(uzak166(state, o, c), state) > f.radiusFt) continue;
      out.push({ type: 'effect_added', targetId: o.id, effect: { id: `yeni:ferman:${c.id}`, name: `Edict: ${FERMAN_ADI[yasak] ?? yasak}`, sourceId: c.id, until: (state.round ?? 1) + 2,
        ferman: { yasak, dice: f.dice, type: f.type, by: c.id } } as ActiveEffect });
    }
  }
  return out;
});

// ------------------------------------------------------------------ komut sonu
function violated(yasak: 'hareket' | 'buyu' | 'saldiri', id: string, events: BattleEvent[]): boolean {
  return events.some((e) => (yasak === 'hareket' ? (e.type === 'moved' || e.type === 'jumped') && e.actorId === id && !('reaction' in e && e.reaction)
    : yasak === 'buyu' ? e.type === 'spell_cast' && e.actorId === id
      : e.type === 'attack_resolved' && e.actorId === id));
}

registerCommandEnd((before, next, events, cmd, rng) => {
  if (!yakindaOn(next) || !next.map) return [];
  const out: BattleEvent[] = [];
  // Görev TEMIZLIK-DND (137+): Lure: Cezbetme ile yeni Charmed olan bitişik yaratık atın sırtına çıkar ve yapışır (Grappled: hızı 0,
  // inemez; kaçış DC'si Adhesive Hide). Yalnız at boştayken ve binici attan küçükken; uçan/irtifadaki yaratık binmez.
  if (cmd.type === 'monster_ability' && cmd.abilityId === 'lure' && temizlikOn(next)) {
    const h = next.combatants[cmd.actorId];
    const y = yeniOzel(next, h);
    if (h && alive(h) && h.pos && y?.binekTuzak && !h.rider) {
      const lured = Object.values(next.combatants).find((o) => alive(o) && o.pos && o.id !== h.id && !o.riding && !o.rider && rank(o) < rank(h)
        && (o.altitudeFt ?? 0) === (h.altitudeFt ?? 0) && adjacentFt(uzak166(next, o, h), next)
        && o.effects?.some((e) => e.sourceId === h.id && e.id.startsWith(`leg:${h.id}:lure`) && !before.combatants[o.id]?.effects?.some((b) => b.id === e.id)));
      if (lured) {
        out.push({ type: 'map_note', text: `${h.name}: Lure — ${lured.name} sırtına çıkıyor ve yapışıyor.` }, { type: 'mounted', actorId: lured.id, mountId: h.id, cost: 0 });
        if (lured.grapple?.by !== h.id) out.push({ type: 'grappled', targetId: lured.id, by: h.id, escapeDc: y.yapiskan?.dc ?? y.dibeCek?.dc ?? 13, restrained: false, label: `${h.name}: Adhesive Hide` });
      }
    }
  }
  // Deck Breaker: yürüdüğü tahta zemin çürür (zorlu arazi).
  for (const e of events) {
    if (e.type !== 'moved') continue;
    const c = next.combatants[e.actorId];
    const cur = yeniOzel(next, c)?.curut;
    if (!cur || !c) continue;
    const zoned = new Set((next.map.zones ?? []).filter((z) => z.spellId === 'yeni:curut').flatMap((z) => z.hexes.map((h) => `${h.col},${h.row}`)));
    const hexes = e.path.filter((h) => cur.harfler.includes(charAt(next, h)) && !zoned.has(`${h.col},${h.row}`));
    if (!hexes.length) continue;
    let id = `yeni:curut:${c.id}:${next.round}`;
    for (let n = 2; (next.map.zones ?? []).some((z) => z.id === id); n++) id = `yeni:curut:${c.id}:${next.round}:${n}`;
    const zone: SpellZone = { id, spellId: 'yeni:curut', name: 'Deck Breaker', casterId: c.id, side: c.side, dc: 10, slotLevel: 0, hexes,
      until: next.round + FAR, spec: { difficult: 2, color: '#6b4f2a', icon: '🪵' } as SpellZone['spec'] };
    out.push({ type: 'zone_created', zone });
  }
  // Edict ihlali: yasağı çiğneyen bir kez hasar alır, ferman onda biter.
  const actorId = 'actorId' in cmd ? cmd.actorId : undefined;
  const actor = actorId ? next.combatants[actorId] : undefined;
  const f = actor?.effects?.find((e) => e.ferman);
  if (actor && f?.ferman && alive(actor) && violated(f.ferman.yasak, actor.id, events)) {
    out.push(damageEffect(actor, 'yakinda', `Edict (${FERMAN_ADI[f.ferman.yasak] ?? f.ferman.yasak})`, { dice: f.ferman.dice, type: f.ferman.type }, rng),
      { type: 'effect_ended', targetId: actor.id, effectId: f.id, name: f.name, reason: 'used' });
  }
  // Hidden Head: Cellat yığılınca baş haykırır, yeri açığa çıkar.
  for (const b of Object.values(next.combatants)) {
    if (b.yeniBag?.kind !== 'bas' || !b.hidden || !alive(b)) continue;
    const o0 = before.combatants[b.yeniBag.owner];
    const o = next.combatants[b.yeniBag.owner];
    if (o0 && o && o0.hp > 0 && o.hp <= 0) out.push({ type: 'revealed', actorId: b.id, reason: `${o.name} yığıldı: baş haykırıyor` });
  }
  // Kidnap: yakaladığı masumla harita kenarında turunu bitiren ikisiyle birlikte savaştan çıkar.
  if (cmd.type === 'end_turn') {
    const k = before.combatants[cmd.actorId];
    if (k && alive(k) && yeniOzel(before, k)?.kacir && ayak169(before, k).some((h) => kenarMi(before, h))) {
      const v = Object.values(before.combatants).find((o) => o.grapple?.by === k.id && o.civilian && alive(o));
      if (v) {
        out.push({ type: 'map_note', text: `${k.name}: ${v.name} kaçırıldı (Kidnap).` },
          { type: 'hp_adjusted', targetId: v.id, hpAfter: 0, life: 'dead' },
          { type: 'retreated', actorId: k.id, ids: [k.id, v.id], label: 'Kidnap', floor: 'kacirildi' });
      }
    }
  }
  return out;
});

// ------------------------------------------------------------------ komut sonu: Hunger (230+)
/** Gerçek can kazandıran olaylar (geçici can `temp_hp` sayılmaz). */
const CAN_OLAYI: Partial<Record<BattleEvent['type'], (e: BattleEvent) => string>> = {
  healed: (e) => (e as Extract<BattleEvent, { type: 'healed' }>).targetId,
  life_restored: (e) => (e as Extract<BattleEvent, { type: 'life_restored' }>).targetId,
  regeneration: (e) => (e as Extract<BattleEvent, { type: 'regeneration' }>).actorId,
};
// Kazanılan can olay olay, gerçekten işlenen miktarla ölçülür (en çok can, iyileşme yasağı ve çarpanı reducer'da). Aynı komutta aynı
// turda birden çok düşman iyileşirse en çok kazanan sayılır.
registerCommandEnd((before, next, events) => {
  if (!kozmikOn(next) || !next.map) return [];
  const aclar = Object.values(next.combatants).filter((c) => alive(c) && c.pos && yeniOzel(next, c)?.aclik);
  if (!aclar.length || !events.some((e) => CAN_OLAYI[e.type])) return [];
  const enCok = new Map<string, { id: string; key: string; kazanc: number; kim: string }>();
  let cur = before;
  for (const e of events) {
    const once = cur;
    cur = applyEvents(cur, [e]);
    const hedef = CAN_OLAYI[e.type]?.(e);
    const o = hedef ? cur.combatants[hedef] : undefined;
    const kazanc = o ? o.hp - (once.combatants[o.id]?.hp ?? 0) : 0;
    if (!o?.pos || kazanc <= 0) continue;
    for (const g of aclar) {
      const c = cur.combatants[g.id];
      const y = yeniOzel(cur, c)?.aclik;
      if (!y || !alive(c) || !c.pos || c.side === o.side || hexToFt(uzak166(cur, o, c), cur) > y.radiusFt) continue;
      const key = turnKey(cur);
      const k = `${c.id}|${key}`;
      if (c.traitTurns?.[ACLIK] !== key && kazanc > (enCok.get(k)?.kazanc ?? 0)) enCok.set(k, { id: c.id, key, kazanc, kim: o.name });
    }
  }
  const out: BattleEvent[] = [];
  for (const x of enCok.values()) {
    const c = applyEvents(next, out).combatants[x.id] as Combatant;
    const amount = Math.min(c.maxHp - c.hp, Math.floor(x.kazanc * (yeniOzel(next, c)?.aclik?.oran ?? 0)));
    if (amount <= 0) continue;
    out.push({ type: 'trait_turn', actorId: c.id, trait: ACLIK, key: x.key }, { type: 'map_note', text: `${c.name}: Hunger — ${x.kim} ${x.kazanc} can kazandı.` },
      { type: 'healed', actorId: c.id, targetId: c.id, label: 'Hunger', amount, targetHpAfter: c.hp + amount });
  }
  return out;
}, true);

// ------------------------------------------------------------------ adım: Under the Ice (137+)
// Görev TEMIZLIK-DND: gizli buz pususu, bir düşman bitişiğine (buzun üstüne) yürüyerek basınca buzu kırıp çıkar: açığa çıkar, basan
// DEX kurtarma zarı atar; kaybeden yakalanır (kaçış DC) ve Prone (yürüyüş durur). Havadaki (irtifa > 0) yaratık tetiklemez.
registerAfterStep((state, moverId, _from, rng) => {
  if (!temizlikOn(state)) return [];
  const m = state.combatants[moverId];
  if (!alive(m) || !m.pos || (m.altitudeFt ?? 0) > 0) return [];
  for (const l of Object.values(state.combatants)) {
    const b = yeniOzel(state, l)?.buzPatlama;
    if (!b || !alive(l) || !l.hidden || l.side === m.side || !l.pos || !adjacentFt(uzak166(state, l, m), state)) continue;
    const sv = saveEffect(m, 'yakinda', 'Under the Ice', 'dex', b.dc, rng, { onFailCondition: 'Prone' });
    const out: BattleEvent[] = [{ type: 'revealed', actorId: l.id, reason: 'Under the Ice: buzu kırıp çıkıyor' }, sv];
    if (sv.type === 'map_effect' && sv.roll && !sv.roll.success && !m.grapple) out.push({ type: 'grappled', targetId: m.id, by: l.id, escapeDc: b.dc, restrained: false, label: `${l.name}: Under the Ice` });
    return out;
  }
  return [];
});

// ------------------------------------------------------------------ büyü: Spell Eater
registerCastHook((state, caster, spellName, spellLevel) => {
  if (!yakindaOn(state) || !caster.pos) return null;
  const events: BattleEvent[] = [];
  for (const e of Object.values(state.combatants)) {
    const y = yeniOzel(state, e)?.buyuYiyen;
    if (!y || !alive(e) || e.side === caster.side || !e.pos || hexToFt(uzak166(state, e, caster), state) > y.radiusFt) continue;
    const amount = y.can * Math.max(1, spellLevel);
    events.push({ type: 'map_note', text: `${e.name}: Spell Eater — ${spellName} (${amount} geçici can).` },
      { type: 'temp_hp', targetId: e.id, amount, label: 'Spell Eater' },
      { type: 'effect_added', targetId: e.id, effect: { id: `yeni:efsun:${e.id}:${state.round}:${caster.id}`, name: 'Spell Eater', sourceId: e.id,
        // Görev METIN-DUZELT PR B (201+): "bir sonraki turunun sonuna dek"; savaş turunun sonunda düşmez.
        attackAdv: true, ...(metinDuzelt2On(state) ? { untilOwnTurnEnd: true, until: (state.round ?? 1) + 2 } : { until: (state.round ?? 1) + 1 }) } as ActiveEffect });
  }
  return events.length ? { countered: false, events } : null;
});
