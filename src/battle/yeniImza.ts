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
 * - Büyü: Spell Eater (yakında büyü yapılınca geçici can ve avantaj).
 * 135 ve altında hiçbiri işlemez (`yeniOzel` sürüme bakar). Saf; `rng` enjekte.
 */
import { distance, ring, sameHex, type Offset } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import tagData from '../../data/zemin-etiketleri.json';
import { yakindaOn } from './yakindaSurum';
import { kenarMi, yeniOzel, zeminOk, type YeniOzel } from './yeniImzaCore';
import { damageEffect, saveEffect } from './maprules';
import { forcedMove } from './motion';
import { zoneSpecOf } from './zones';
import { applyEvents } from './reduce';
import { registerCommandEnd, registerTurnStart } from './turnHooks';
import { registerAfterAttack, registerCastHook } from './reactionHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from './types';

const TAGS = (tagData as { zemin: Record<string, string[]> }).zemin;
const FAR = 600;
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
function freeNear(s: BattleState, at: Offset, taken: Offset[]): Offset | null {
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
    if (!walkable(s, h) || occupied(s, h)) continue;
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

/** Bağlı gövde (kıvrım, baş): sahibin kopyası; kendi saldırısı dışında güç, etki, kaynak ve faz yok. */
function bagliGovde(owner: Combatant, id: string, name: string, kind: 'kivrim' | 'bas', o: Partial<Combatant>): Combatant {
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
      const rivals = foesOf(s, c).filter((o) => !o.monsterId && !o.summon);
      const lvl = (o: Combatant) => o.level ?? o.proficiency ?? 0;
      const src = [...rivals].sort((a, b) => lvl(b) - lvl(a) || b.maxHp - a.maxHp || a.id.localeCompare(b.id))[0];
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
        labels.push(`Mirror Copy: ${src.name}`);
        emit({ type: 'effect_added', targetId: c.id, effect: { id: `yeni:kopya:${c.id}`, name: `Mirror Copy: ${src.name}`, sourceId: src.id } as ActiveEffect });
      }
    }
    if (y.eskiDost) {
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
        const at = freeNear(s, cur.pos as Offset, taken);
        if (!at) break;
        taken.push(at);
        const id = `${c.id}-kivrim-${k}`;
        ids.push(id);
        const body = bagliGovde(cur, id, `${cur.name}: Coil ${k}`, 'kivrim', { pos: at, size: 'L', attacks: atk ? [{ ...atk, repeat: 1 }] : [] });
        emit({ type: 'summoned', ownerId: c.id, spell: 'Bükrek Coils', combatant: body, index: s.order.indexOf(c.id) + k });
      }
      if (ids.length) emit({ type: 'hp_pool_created', poolId, memberIds: [c.id, ...ids], hp: cur.hp, max: cur.maxHp, label: 'Bükrek Coils' });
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
  const y = yeniOzel(state, c);
  if (!y || !alive(c) || !c.pos) return out;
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
    const near = (h: Offset) => hexToFt(distance(h, c.pos as Offset), state) <= (y.isiksiz?.sondurFt ?? 30);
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
    const hit = foesOf(state, c).filter((o) => o.pos && !o.offFloor && hexToFt(distance(o.pos, c.pos as Offset), state) <= m.radiusFt);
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
      if (!o.pos || hexToFt(distance(o.pos, c.pos), state) > f.radiusFt) continue;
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
    if (k && alive(k) && yeniOzel(before, k)?.kacir && kenarMi(before, k.pos)) {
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

// ------------------------------------------------------------------ büyü: Spell Eater
registerCastHook((state, caster, spellName, spellLevel) => {
  if (!yakindaOn(state) || !caster.pos) return null;
  const events: BattleEvent[] = [];
  for (const e of Object.values(state.combatants)) {
    const y = yeniOzel(state, e)?.buyuYiyen;
    if (!y || !alive(e) || e.side === caster.side || !e.pos || hexToFt(distance(e.pos, caster.pos), state) > y.radiusFt) continue;
    const amount = y.can * Math.max(1, spellLevel);
    events.push({ type: 'map_note', text: `${e.name}: Spell Eater — ${spellName} (${amount} geçici can).` },
      { type: 'temp_hp', targetId: e.id, amount, label: 'Spell Eater' },
      { type: 'effect_added', targetId: e.id, effect: { id: `yeni:efsun:${e.id}:${state.round}:${caster.id}`, name: 'Spell Eater', sourceId: e.id,
        attackAdv: true, until: (state.round ?? 1) + 1 } as ActiveEffect });
  }
  return events.length ? { countered: false, events } : null;
});
