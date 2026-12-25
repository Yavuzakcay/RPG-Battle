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
import { newBook, recordingRng } from '../rules/manualDice';
import { demoCharacters } from '../screens/fixtures';
import { seeded } from '../sim/balance';
import { autoplayEnemyTurns, autoplayPartyTurn } from './autoplay';
import { FLOAT_STAGGER_MS, damageHits, outcomeMarks } from './damageFloats';
import { liveDiceRolls } from './diceAnim';
import { field } from './fx/e2Verify';
import VERI from '../../data/gorunum-sirasi.json';
import { BOS_KUYRUK, gorunumDurumu, gorunumPlani, kuyrugaEkle, kuyrukDurumu, olayAnlari, oneAl, saatiBaslat, type GorunumAyari, type GorunumPlani, type Kuyruk } from './gorunumSirasi';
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

/** Zar grubu 1,5 sn (Normal hız). */
const ZAR = { spin: 750, show: 750 }, AYAR: GorunumAyari = { zar: ZAR, hemen: false };
type Akis = { state: BattleState; events: readonly BattleEvent[] };
const ilerlet = (a: Akis, ev: BattleEvent[]): Akis => ({ state: applyEvents(a.state, ev), events: [...a.events, ...ev] });
const zar = (n: number): BattleEvent => ({ type: 'dice_rolled', rolls: Array.from({ length: n }, () => ({ sides: 20, values: [7] })) }) as BattleEvent;

describe('oyun beklemez', () => {
  const s = sahne('Fireball'), ev = [zar(2), ...yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } })];
  const once: Akis = { state: s, events: [{ type: 'map_note', text: 'önce' } as BattleEvent] }, simdi = ilerlet(once, ev);
  const ekle = (a: Akis, b: Akis, o: Partial<GorunumAyari> = {}) => kuyrugaEkle(BOS_KUYRUK, a, b, { ...AYAR, ...o }, 1000);
  it('tek komut zarının olağan süresini bekler, ayardaki zar hızı değişmez', () => {
    const { kuyruk, zaman } = ekle(once, simdi);
    expect(zaman).toEqual({ bas: 1000, ilk: 4000, aralik: FLOAT_STAGGER_MS, grup: null });
    expect(can(kuyrukDurumu(kuyruk, 3999, simdi.state), 'B')).toBe(can(s, 'B'));
    expect(kuyrukDurumu(kuyruk, kuyruk.dilimler[0]!.biter, simdi.state)).toBe(simdi.state);
  });
  it('zar animasyonu kapalı, sekme gizli ya da istem açıkken, kayıt açılınca, odaya dönünce, savaş bitince hemen son hâl', () => {
    for (const [a, b, o] of [[once, simdi, { zar: null }], [once, simdi, { hemen: true }], [{ ...once, events: [{ type: 'map_note', text: 'başka savaş' } as BattleEvent] }, simdi, {}],
      [once, simdi, { gecmisSonu: simdi.events.length }], [once, { ...simdi, state: { ...simdi.state, status: 'finished' as const } }, {}], [once, { ...once, state: simdi.state }, {}]] as const) {
      const { kuyruk, zaman } = ekle(a, b, o);
      expect(kuyrukDurumu(kuyruk, 1000, b.state)).toBe(b.state);
      expect(zaman.ilk).toBe(1000);
    }
    // Savaş başı beklemez; ilk düşman inisiyatif zarını en çok sınır kadar bekler.
    const basta = ekle({ ...once, state: { ...s, status: 'setup' } }, simdi).kuyruk;
    expect(kuyrukDurumu(basta, 1000, simdi.state)).toBe(simdi.state);
    expect(basta.dilimler[0]!.biter).toBe(1000 + SINIR);
  });
  it('gerçek savaş: her turda ilk kare eski can, son kare motorun durumu, ara karelerde uydurma can yok', () => {
    let o = savas(), sayi = 0;
    for (let i = 0; i < 24 && o.state.status === 'active'; i++) {
      const y = tur(o), p = gorunumPlani(o.state, y.events.slice(o.events.length), y.state, LEAD);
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

const SINIR = VERI.gecikmeMs, rng4 = seeded(4);
/** Gerçek savaş: üç kahraman, `dusman` canavar; zarlar kaydedilir (arayüzdeki gibi). */
function savas(dusman = { ogre: 2, wolf: 2 } as Record<string, number>): Session {
  const plan = { party: demoCharacters().slice(0, 3).map((c) => ({ id: c.id, sheet: c.sheet })), enemies: Object.entries(dusman).map(([id, count]) => ({ monster: getMonster(id)!, count })), mapId: 'col', variantId: 'gunduz' };
  return dispatch(createMapBattle(planParticipants(plan), plan, seeded(4)), { type: 'start_battle' }, seeded(4));
}
function tur(o: Session): Session {
  const r = recordingRng(newBook(), { ask: () => false, auto: rng4 });
  return o.state.combatants[o.state.order[o.state.turnIndex]!]!.side === 'enemies' ? autoplayEnemyTurns(o, r, 1) : autoplayPartyTurn(o, r);
}

describe('GORUNUM-SIRASI-2: düşman zinciri', () => {
  const canlar = (x: Session) => JSON.stringify(Object.values(x.state.combatants).map((c) => c.hp));
  /** Önce hepsi yanaşır, sonra zincir (bir düşman sırasından oyuncuya dek): en az üçü zar atar, en az ikisi can götürür. */
  function zincir(): Session[] {
    let o = savas({ ogre: 4 });
    for (let i = 0; i < 60; i++) {
      const enemies = (x: Session) => x.state.combatants[x.state.order[x.state.turnIndex]!]!.side === 'enemies';
      const l = [o];
      while (l.length < 9 && enemies(l[l.length - 1]!) && l[l.length - 1]!.state.status === 'active') l.push(tur(l[l.length - 1]!));
      const vuran = l.slice(1).filter((y, j) => y.events.slice(l[j]!.events.length).some((e) => e.type === 'dice_rolled')).length;
      if (vuran >= 3 && l.slice(1).filter((y, j) => canlar(y) !== canlar(l[j]!)).length >= 2 && l[l.length - 1]!.state.status === 'active') return l;
      o = l.length > 1 ? l[l.length - 1]! : tur(o);
      if (o.state.status !== 'active') break;
    }
    throw new Error('zincir kurulamadı');
  }
  const l = zincir();
  /** Paketler `ara` ms'de bir gelir; her gelişin zamanı ve sonundaki sıra. */
  function oynat(ara: number, o: Partial<GorunumAyari> = {}) {
    let k: Kuyruk = BOS_KUYRUK;
    const gelen = l.slice(1).map((y, i) => { const an = 1000 + i * ara, r = kuyrugaEkle(k, l[i]!, y, { ...AYAR, ...o }, an); k = r.kuyruk; return { an, ...r }; });
    return { gelen, k };
  }
  for (const ara of [60, 250, 700, 1600, 5000]) it(`${ara} ms arayla: sırayla, zarı durunca, oyundan en çok ${SINIR} ms geride`, () => {
    const { gelen } = oynat(ara);
    let onceki = 0;
    gelen.forEach(({ an, zaman, kuyruk }, i) => {
      const y = l[i + 1]!, d = kuyruk.dilimler.find((x) => x.son === y.state), zarlar = liveDiceRolls(y.events.slice(l[i]!.events.length), 0).length;
      if (!d) return;
      // Sonraki, öncekinin son sonucundan önce başlamaz.
      expect(d.bas).toBeGreaterThanOrEqual(onceki);
      onceki = d.biter;
      // İlk sonuç, bu paketin zarları durunca.
      expect(zaman.ilk - d.bas).toBeCloseTo(zarlar ? zarlar * (zaman.grup ?? 1500) : 0, 3);
      expect(d.biter - an).toBeLessThanOrEqual(SINIR + 0.001);
    });
  });
  it('can geri zıplamaz: her yaratığın görünen canları motordaki sırayla', () => {
    const { gelen } = oynat(250), son = l[l.length - 1]!.state;
    const beklenen = new Map<string, number[]>(), gorunen = new Map<string, number[]>();
    const yaz = (m: Map<string, number[]>, d: BattleState) => { for (const c of Object.values(d.combatants)) { const x = m.get(c.id) ?? []; if (x[x.length - 1] !== c.hp) x.push(c.hp); m.set(c.id, x); } };
    let d = l[0]!.state; yaz(beklenen, d);
    for (const e of l[l.length - 1]!.events.slice(l[0]!.events.length)) { d = applyEvents(d, [e]); yaz(beklenen, d); }
    // Kare kare: o ana dek gelen paketlerle.
    for (let t = 1000; t < 12_000; t += 5) { const g = [...gelen].reverse().find((x) => x.an <= t)!; yaz(gorunen, kuyrukDurumu(g.kuyruk, t, l[gelen.indexOf(g) + 1]!.state)); }
    let degisen = 0;
    for (const [id, canlar] of gorunen) {
      // Görünen dizi, motordaki dizinin (olası atlamalı) alt dizisi.
      let i = 0;
      for (const x of canlar) { while (i < beklenen.get(id)!.length && beklenen.get(id)![i] !== x) i++; expect(i, `${id}: ${canlar} / ${beklenen.get(id)}`).toBeLessThan(beklenen.get(id)!.length); }
      expect(canlar[canlar.length - 1]).toBe(can(son, id));
      degisen += canlar.length - 1;
    }
    expect(degisen).toBeGreaterThan(1);
  });
  it('sınırı aşacak bekleyen eski sonuç hemen gösterilir, efektleri öne alınır', () => {
    const s = sahne('Fireball'), a: Akis = { state: s, events: [] }, b = ilerlet(a, [zar(2), ...yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } })]);
    const c = ilerlet(b, [zar(1), ...yap(b.state, { type: 'end_turn', actorId: 'A' })]);
    const ilk = kuyrugaEkle(BOS_KUYRUK, a, b, AYAR, 0), iki = kuyrugaEkle(ilk.kuyruk, b, c, AYAR, 300);
    expect(ilk.kuyruk.dilimler[0]!.biter).toBeGreaterThan(300 + SINIR);
    expect([iki.kuyruk.kesildi, iki.zaman.bas]).toEqual([1, 300]);
    expect(can(kuyrukDurumu(iki.kuyruk, 300, c.state), 'B')).toBe(can(b.state, 'B'));
  });
  it('odada komut komut gelen yapay zekâ turu: son komut (tur bitti) sonucu öne çekmez', () => {
    const s = sahne('Fireball'), a: Akis = { state: s, events: [] }, b = ilerlet(a, [zar(2), ...yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', slotLevel: 3, targetHex: { col: 9, row: 5 } })]);
    const c = ilerlet(b, yap(b.state, { type: 'end_turn', actorId: 'A' })), o: GorunumAyari = { ...AYAR, otomatik: () => true };
    const ilk = kuyrugaEkle(BOS_KUYRUK, a, b, o, 0), iki = kuyrugaEkle(ilk.kuyruk, b, c, o, 150);
    expect(ilk.kuyruk.dilimler[0]!.biter).toBeLessThanOrEqual(SINIR);
    expect(iki.kuyruk.kesildi).toBe(0);
    expect(can(kuyrukDurumu(iki.kuyruk, ilk.zaman.ilk - 1, c.state), 'B')).toBe(can(s, 'B'));
  });
  it('yavaş çizimde paketin saati ekrana çıkınca başlar; sırada bekleyen paket yerinde kalır', () => {
    const k: Kuyruk = { ...BOS_KUYRUK }, a = kuyrugaEkle(k, l[0]!, l[1]!, AYAR, 1000), ilk = { ...a.zaman }, d = a.kuyruk.dilimler[0]!, sure = d.biter - d.bas;
    saatiBaslat(a, l[1]!.state, 1300);
    expect([a.zaman.bas, a.zaman.ilk, d.bas, d.biter - d.bas]).toEqual([1300, ilk.ilk + 300, 1300, sure]);
    const b = kuyrugaEkle(a.kuyruk, l[1]!, l[2]!, AYAR, 1310), bas = b.zaman.bas;
    saatiBaslat(b, l[2]!.state, 1400);
    expect([bas, b.zaman.bas]).toEqual([d.biter, d.biter]);
  });
  it('sırada beklerken gizlenen düşman önceki paketlerde de görünmez', () => {
    const { gelen } = oynat(250), g = gelen[0]!, id = l[1]!.state.order.find((x) => l[1]!.state.combatants[x]!.side === 'enemies')!;
    const guncel = { ...l[1]!.state, combatants: { ...l[1]!.state.combatants, [id]: { ...l[1]!.state.combatants[id]!, hidden: { dc: 15 } as BattleState['combatants'][string]['hidden'] } } };
    expect(kuyrukDurumu(g.kuyruk, g.an, guncel).combatants[id]!.hidden).toBeTruthy();
  });
  it('öne alınan sayılar sırayı korur, başlamış olana dokunmaz', () => {
    const x = (id: number, an: number) => ({ id, delay: 500, an }), m = oneAl([x(1, 90), x(2, 900), x(3, 700)], 100);
    expect([...m.keys()].map((y) => y.id)).toEqual([3, 2]);
    expect([...m.values()].map((y) => y.delay)).toEqual([0, 60]);
  });
});
