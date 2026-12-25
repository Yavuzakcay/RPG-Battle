/**
 * Görev GORUNUM-SIRASI (yalnız görünüm): sonuç zarlar durmadan, kendi sayısından önce görünmez; motorun durumu beklemez. Olaylar gerçek
 * motordan. Savaş ekranının kendisi gerçek tarayıcıda: `scripts/gorunum-sirasi-e2e.mjs`.
 */
import { describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { applyEvents, execute, type BattleEvent, type BattleState, type Command } from '../battle';
import { P1 } from '../battle/fixtures';
import { getMonster, spells } from '../data';
import { seededRng } from '../rules/dice';
import { demoCharacters } from '../screens/fixtures';
import { seeded } from '../sim/balance';
import { autoplayEnemyTurns, autoplayPartyTurn } from './autoplay';
import { FLOAT_STAGGER_MS, damageHits, outcomeMarks } from './damageFloats';
import { field } from './fx/e2Verify';
import { akisPlani, gorunumDurumu, gorunumPlani, olayAnlari, type GorunumPlani } from './gorunumSirasi';
import { dispatch, type Session } from './session';

const LEAD = 1500;
const sahne = (ad: string) => field(spells.find((s) => s.name === ad)!);
const yap = (s: BattleState, cmd: Command, tohum = 11): BattleEvent[] => {
  const r = execute(s, cmd, P1, seededRng(tohum));
  if (!r.ok) throw new Error(r.error);
  return r.events;
};
const planla = (s: BattleState, ev: BattleEvent[]): GorunumPlani => gorunumPlani(s, ev, applyEvents(s, ev), LEAD)!;
const can = (d: BattleState, id: string) => d.combatants[id]?.hp;

describe('can ve durum kendi vuruşunun anında', () => {
  it('alan büyüsü: zar dönerken eski can, sonra her hedef kendi sırasında; motor hemen güncel', () => {
    const s = sahne('Fireball'), ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } });
    const p = planla(s, ev), vurulan = outcomeMarks(ev).map((m) => m.targetId).filter((id) => can(p.son, id) !== can(s, id));
    expect(vurulan.length).toBeGreaterThan(1);
    for (const an of [0, LEAD - 1]) for (const id of vurulan) expect(can(gorunumDurumu(p, an), id)).toBe(can(s, id));
    outcomeMarks(ev).forEach((m, i) => {
      const an = LEAD + i * FLOAT_STAGGER_MS;
      expect(can(gorunumDurumu(p, an), m.targetId)).toBe(can(p.son, m.targetId));
      if (vurulan.includes(m.targetId)) expect(can(gorunumDurumu(p, an - 1), m.targetId)).toBe(can(s, m.targetId));
    });
    expect(gorunumDurumu(p, p.anlar[p.anlar.length - 1]!)).toBe(p.son);
  });
  it('aynı hedefe çok vuruş: can her vuruşta ayrı iner', () => {
    const s = sahne('Scorching Ray'), ilk = can(s, 'B')!;
    const ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Scorching Ray', slotLevel: 2, targetId: 'B' });
    const p = planla(s, ev), n = outcomeMarks(ev).length;
    const canlar = Array.from({ length: n }, (_, i) => can(gorunumDurumu(p, LEAD + i * FLOAT_STAGGER_MS), 'B')!);
    expect(n).toBe(3);
    expect(new Set([ilk, ...canlar]).size).toBe(1 + n);
    expect(canlar).toEqual([...canlar].sort((a, b) => b - a));
    expect(canlar[n - 1]).toBe(can(p.son, 'B'));
  });
  it('ölen düşman son vuruşuna dek ayakta, durum rozeti de aynı anda; iyileşen de bekler', () => {
    const s0 = sahne('Fireball'), s = { ...s0, combatants: { ...s0.combatants, B: { ...s0.combatants.B!, hp: 1 } } };
    const olum = planla(s, yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } }));
    expect(can(olum.son, 'B')).toBe(0);
    expect(gorunumDurumu(olum, LEAD - 1).combatants.B).toEqual(s.combatants.B);
    const h = sahne('Hold Person');
    const tut = Array.from({ length: 20 }, (_, t) => yap(h, { type: 'cast_spell', actorId: 'A', spellName: 'Hold Person', slotLevel: 2, targetId: 'B' }, t + 1)).map((e) => planla(h, e)).find((p) => p.son.combatants.B!.conditions.includes('Paralyzed'))!;
    expect(gorunumDurumu(tut, LEAD - 1).combatants.B!.conditions).toEqual([]);
    const c = sahne('Cure Wounds'), iyi = planla(c, yap(c, { type: 'cast_spell', actorId: 'A', spellName: 'Cure Wounds', slotLevel: 1, targetId: 'C' }));
    expect([can(gorunumDurumu(iyi, LEAD - 1), 'C'), can(gorunumDurumu(iyi, LEAD), 'C')]).toEqual([3, can(iyi.son, 'C')]);
  });
  it('anlar ekrandaki sayı ve işaretlerin anlarıdır; işareti olmayan olay öncekiyle', () => {
    const s = sahne('Fireball'), ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } });
    const an = olayAnlari(ev, LEAD), isaretli = ev.flatMap((e, i) => (outcomeMarks([e]).length || damageHits([e]).length ? [an[i]] : []));
    expect(isaretli).toEqual(outcomeMarks(ev).map((_, i) => LEAD + i * FLOAT_STAGGER_MS));
    expect(an[0]).toBe(LEAD);
  });
});

describe('zemin, nesne, yer ve gizlilik', () => {
  it('yaratılan alan zarlar durunca belirir, kaldırılan alan o ana dek durur', () => {
    const s = sahne('Wall of Fire'), ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Fire', slotLevel: 4, targetHex: { col: 9, row: 5 } });
    const p = planla(s, ev), z = p.son.map!.zones![0]!;
    expect(gorunumDurumu(p, LEAD - 1).map!.zones).toEqual([]);
    expect(gorunumDurumu(p, LEAD).map!.zones).toBe(p.son.map!.zones);
    const biten = planla(p.son, [{ type: 'zone_ended', zoneId: z.id, reason: 'x' } as unknown as BattleEvent]);
    expect(biten.son.map!.zones).toEqual([]);
    expect(gorunumDurumu(biten, 0).map!.zones).toEqual([z]);
  });
  it('kendi yürüyüşü hemen, itilme sonuçla birlikte', () => {
    const s = sahne('Thunderwave');
    const it0 = Array.from({ length: 30 }, (_, t) => yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Thunderwave', slotLevel: 1, targetHex: { col: 5, row: 5 } }, t + 1)).find((e) => e.some((x) => x.type === 'pushed'))!;
    const p = planla(s, it0), id = (it0.find((x) => x.type === 'pushed') as { targetId: string }).targetId;
    expect(p.son.combatants[id]!.pos).not.toEqual(s.combatants[id]!.pos);
    expect(gorunumDurumu(p, LEAD - 1).combatants[id]!.pos).toEqual(s.combatants[id]!.pos);
    const yuru = yap(s, { type: 'move', actorId: 'A', to: { col: 6, row: 7 } }), hepsi = [...yuru, ...yap(applyEvents(s, yuru), { type: 'cast_spell', actorId: 'A', spellName: 'Thunderwave', slotLevel: 1, targetHex: { col: 6, row: 6 } })];
    expect(gorunumDurumu(planla(s, hepsi), 0).combatants.A!.pos).toEqual({ col: 6, row: 7 });
  });
  it('gizlenen düşman bir an bile fazla görünmez, bulunan düşman ve gizlenen parti üyesi zarını bekler', () => {
    const s = sahne('Fireball'), son = (id: string) => ({ ...s, combatants: { ...s.combatants, [id]: { ...s.combatants[id]!, hidden: { dc: 15 } as BattleState['combatants'][string]['hidden'], hp: 2 } } });
    for (const [id, bekler] of [['B', false], ['C', true]] as const) {
      const g = son(id), p: GorunumPlani = { ...planla(s, [{ type: 'map_note', text: '' } as BattleEvent]), son: g, kisiler: new Map([[id, [{ an: 0, deger: s.combatants[id] }, { an: LEAD, deger: g.combatants[id] }]]]) };
      expect([!!gorunumDurumu(p, 0).combatants[id]!.hidden, can(gorunumDurumu(p, 0), id)]).toEqual([!bekler, can(s, id)]);
      // Tersi: bulunan yaratık da zarından önce belirmez.
      const ters: GorunumPlani = { ...p, once: g, son: s, kisiler: new Map([[id, [{ an: 0, deger: g.combatants[id] }, { an: LEAD, deger: s.combatants[id] }]]]) };
      expect([!!gorunumDurumu(ters, 0).combatants[id]!.hidden, !!gorunumDurumu(ters, LEAD).combatants[id]!.hidden]).toEqual([true, false]);
    }
  });
  it('biçim değişimi animasyonunda figür animasyonundur (güncel hâl), can ve durum bekler', () => {
    const s = sahne('Fireball'), ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } }), p0 = planla(s, ev);
    const son = { ...p0.son, combatants: { ...p0.son.combatants, B: { ...p0.son.combatants.B!, size: 'L' as const } } };
    const d = gorunumDurumu({ ...p0, son }, 0, new Set(['B'])).combatants.B!;
    expect([d.size, d.hp]).toEqual(['L', s.combatants.B!.hp]);
  });
});

describe('oyun beklemez', () => {
  const s = sahne('Fireball'), ev = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } });
  const once = { state: s, events: [{ type: 'map_note', text: 'önce' } as BattleEvent] }, simdi = { state: applyEvents(s, ev), events: [...once.events, ...ev] };
  const lead = () => LEAD;
  it('canlı komutun planı var; yeni komut öncekinin son hâlinden başlar', () => {
    expect(akisPlani(once, simdi, { lead, hemen: false })!.once).toBe(s);
    const sonra = yap({ ...simdi.state }, { type: 'end_turn', actorId: 'A' }), p = akisPlani(simdi, { state: applyEvents(simdi.state, sonra), events: [...simdi.events, ...sonra] }, { lead, hemen: false });
    expect(can(p ? gorunumDurumu(p, 0) : simdi.state, 'B')).toBe(can(simdi.state, 'B'));
  });
  it('zar animasyonu kapalı, sekme gizli ya da istem açıkken, kayıt açılınca, odaya dönünce, savaş bitince plan yok', () => {
    expect(akisPlani(once, simdi, { lead: null, hemen: false })).toBeNull();
    expect(akisPlani(once, simdi, { lead, hemen: true })).toBeNull();
    expect(akisPlani({ ...once, events: [{ type: 'map_note', text: 'başka savaş' } as BattleEvent] }, simdi, { lead, hemen: false })).toBeNull();
    expect(akisPlani(once, simdi, { lead, hemen: false, gecmisSonu: simdi.events.length })).toBeNull();
    expect(akisPlani(once, once, { lead, hemen: false })).toBeNull();
    expect(akisPlani(once, { ...simdi, state: { ...simdi.state, status: 'finished' } }, { lead, hemen: false })).toBeNull();
    expect(akisPlani({ ...once, state: { ...s, status: 'setup' } }, simdi, { lead, hemen: false })).toBeNull();
  });
  it('gerçek savaş: her adımda ilk kare eski can, son kare motorun durumu, ara karelerde uydurma can yok', () => {
    const plan = { party: demoCharacters().slice(0, 3).map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: getMonster('ogre')!, count: 2 }, { monster: getMonster('wolf')!, count: 2 }], mapId: 'col', variantId: 'gunduz' };
    const rng = seeded(4);
    let o: Session = dispatch(createMapBattle(planParticipants(plan), plan, rng), { type: 'start_battle' }, rng), sayi = 0;
    for (let i = 0; i < 24 && o.state.status === 'active'; i++) {
      const y = o.state.combatants[o.state.order[o.state.turnIndex]!]!.side === 'enemies' ? autoplayEnemyTurns(o, rng, 1) : autoplayPartyTurn(o, rng);
      const p = akisPlani(o, y, { lead: () => LEAD, hemen: false });
      if (p) {
        sayi++;
        const canlar = new Map<string, Set<number>>();
        let d = o.state;
        for (const e of [null, ...y.events.slice(o.events.length)]) { if (e) d = applyEvents(d, [e]); for (const c of Object.values(d.combatants)) canlar.set(c.id, (canlar.get(c.id) ?? new Set()).add(c.hp)); }
        for (const c of Object.values(gorunumDurumu(p, 0).combatants)) expect(c.hp).toBe(can(o.state, c.id));
        for (const an of p.anlar) for (const c of Object.values(gorunumDurumu(p, an).combatants)) expect(canlar.get(c.id)!.has(c.hp)).toBe(true);
        expect(gorunumDurumu(p, p.anlar[p.anlar.length - 1]!)).toBe(y.state);
      }
      o = y;
    }
    expect(sayi).toBeGreaterThan(5);
  });
});
