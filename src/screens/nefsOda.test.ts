/**
 * Görev EMMARE-KAMILE: Teklif iki oyunculu çevrimiçi odada. Gerçek host ve uygulamanın `uzakSorucu`su (savaş ekranının zar akışının kullandığı):
 * soru yalnız sırası gelen kahramanın oyuncusuna gider, başkasının yanıtı yok sayılır, oyuncu yoksa (ya da bırakıp gittiyse) Game Master yanıtlar.
 */
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { createRoom } from '../oda/store';
import { nefsDurum } from '../battle/nefsCore';
import { nefsRuh } from '../battle/nefsSurum';
import { createMapBattle } from '../app/setup';
import { combatantFromMonster, combatantFromSheet } from '../battle';
import { getMonster } from '../data';
import { enterReaction, newBook, runStep } from '../rules/manualDice';
import { decideBy, type ReactionAnswer, type ReactionRequest } from '../rules/reactionChoice';
import { sekmeBaglantisi } from '../room/adapters/broadcast';
import { OdaIstemci, type IstemciOlayi } from '../room/client';
import type { OdaHost } from '../room/host';
import { yerelSurum } from '../room/surum';
import { SCENARIOS, seeded } from '../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { demoCharacters } from './fixtures';
import { globalRules } from './OdaScreens';
import { cevrimiciAc, cevrimiciKapat, hostOdaGuncelle, uzakSorucu } from './odaCanli';

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function kadar(f: () => boolean, ms = 4000): Promise<void> { const son = Date.now() + ms; while (!f()) { if (Date.now() > son) throw new Error('zaman aşımı'); await bekle(10); } }
const [C1, C2] = demoCharacters() as [ReturnType<typeof demoCharacters>[number], ReturnType<typeof demoCharacters>[number]];
type Soru = { istekId: string; istek: ReactionRequest };
const istemciler: OdaIstemci[] = [];
afterEach(async () => { for (const c of istemciler.splice(0)) await c.ayril(); await cevrimiciKapat(); });
afterAll(async () => { await cevrimiciKapat(); });

/** Çıplak ruh Kâmile ve iki kahraman; sıra boss'ta (ardından pc1, pc2). */
function savas(): Session {
  const sc = SCENARIOS.find((x) => x.id === 'buyuk-magara')!;
  const pc = [combatantFromSheet(C1.sheet, { id: 'pc1', ownerId: C1.id }), combatantFromSheet(C2.sheet, { id: 'pc2', ownerId: C2.id })].map((c) => ({ ...c, hp: 200, maxHp: 200 }));
  const s = dispatch(createMapBattle([...pc, combatantFromMonster(getMonster('nefs-i-kamile'), { id: 'X' })], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, seeded(3)), { type: 'start_battle' }, seeded(4));
  const st = { ...s, state: { ...s.state, order: ['X', 'pc1', 'pc2'], turnIndex: 0 } };
  const r = dispatch(st, { type: 'adjust_hp', targetId: 'X', hp: 0 }, seeded(5), GM_CONTEXT);
  expect(nefsRuh(r.state.combatants.X)).toBe(true);
  return r;
}

async function masa(): Promise<{ host: OdaHost; odaId: string; a: OdaIstemci; b: OdaIstemci; soru: Record<'a' | 'b', Soru[]>; s: Session }> {
  const { room } = createRoom([], 'Masa', globalRules(), new Date().toISOString(), 'GM');
  const host = await cevrimiciAc(room);
  hostOdaGuncelle(room, true);
  const gir = async (istemciId: string, ch: typeof C1, sorular: Soru[]) => {
    const c = new OdaIstemci({ transport: sekmeBaglantisi(), kod: host.kod, istemciId, ad: istemciId, surum: yerelSurum() });
    c.abone((o: IstemciOlayi) => { if (o.tur === 'tepki_sor') sorular.push({ istekId: o.istekId, istek: o.istek }); });
    istemciler.push(c);
    await c.baglan(); await kadar(() => c.rol === 'oyuncu');
    c.karakterGonder(ch); await kadar(() => host.sahibi(ch.id) === istemciId);
    return c;
  };
  const soru = { a: [] as Soru[], b: [] as Soru[] };
  return { host, odaId: room.id, a: await gir('A', C1, soru.a), b: await gir('B', C2, soru.b), soru, s: savas() };
}

/** Turu bitirir: savaş ekranındaki gibi soru önce sahibinin cihazına, sahibi yoksa Game Master'a gider; adım aynı zarlarla sürer. */
function turBitir(m: { odaId: string; s: Session }, gm: ReactionRequest[], gmYanit: ReactionAnswer): Promise<void> {
  const remote = uzakSorucu(m.odaId, (id) => m.s.state.combatants[id]?.ownerId)!;
  const actorId = m.s.state.order[m.s.state.turnIndex]!;
  return (async () => {
    for (let book = newBook(), i = 0; i < 9; i++) {
      const r = runStep((rng) => dispatch(m.s, { type: 'end_turn', actorId }, rng), book, { ask: () => false, auto: seeded(9), reaction: (q) => decideBy(m.s.state.combatants[q.reactorId]?.ownerId ? 'ask' : 'ai', q) });
      if (r.ok) { expect(r.value.error).toBeFalsy(); m.s = r.value; return; }
      if (!('reaction' in r)) throw new Error('beklenmeyen zar istemi');
      const uzak = remote.reaction(r.reaction);
      if (!uzak) gm.push(r.reaction);
      book = enterReaction(book, uzak ? await uzak.result : gmYanit);
    }
    throw new Error('istem bitmedi');
  })();
}
const KABUL: ReactionAnswer = { option: 'kabul' };

describe('Teklif: iki oyunculu oda', () => {
  it('soru yalnız sırası gelenin oyuncusuna gider; başkasının yanıtı reddedilir; sahibinin yanıtı işler', async () => {
    const m = await masa(), gm: ReactionRequest[] = [];
    const bir = turBitir(m, gm, null);
    await kadar(() => m.soru.a.length === 1);
    expect(m.soru.a[0]!.istek).toMatchObject({ trigger: 'offer', reactorId: 'pc1' });
    await bekle(60);
    expect(m.soru.b).toHaveLength(0);
    // B, A'nın sorusuna "Kabul" yollar: yok sayılır, istem açık kalır.
    const bozuk = m.host.bozuk;
    m.b.tepkiCevap(m.soru.a[0]!.istekId, KABUL);
    await kadar(() => m.host.bozuk === bozuk + 1);
    expect(m.host.acikIstemler().map((i) => i.istemciId)).toEqual(['A']);
    expect(m.s.state.order[m.s.state.turnIndex]).toBe('X');
    m.a.tepkiCevap(m.soru.a[0]!.istekId, null);
    await bir;
    expect([nefsDurum(m.s.state.combatants.X!).ret, m.s.state.combatants.pc1?.side]).toEqual([['pc1'], 'party']);
    // Sıra ikinci kahramana geçer: soru yalnız B'ye; kabulü işler.
    const iki = turBitir(m, gm, null);
    await kadar(() => m.soru.b.length === 1);
    expect(m.soru.b[0]!.istek).toMatchObject({ trigger: 'offer', reactorId: 'pc2' });
    expect(m.soru.a).toHaveLength(1);
    m.b.tepkiCevap(m.soru.b[0]!.istekId, KABUL);
    await iki;
    expect([m.s.state.combatants.pc2?.side, m.s.state.combatants.X?.hp, gm.length]).toEqual(['enemies', 200, 0]);
  }, 20_000);

  it('oyuncu odada yoksa soru Game Master’a gelir ve onun yanıtı işler', async () => {
    const m = await masa(), gm: ReactionRequest[] = [];
    await m.a.ayril();
    await kadar(() => m.host.sahibi(C1.id) === null);
    await turBitir(m, gm, KABUL);
    expect(gm.map((q) => [q.trigger, q.reactorId])).toEqual([['offer', 'pc1']]);
    expect(m.soru.b).toHaveLength(0);
    expect([m.s.state.combatants.pc1?.side, m.s.state.combatants.X?.hp]).toEqual(['enemies', 200]);
  }, 20_000);

  it('soru açıkken oyuncu düşerse istem açık kalır; Game Master’ın yanıtı geçer, geç gelen yanıt sayılmaz', async () => {
    const m = await masa(), gm: ReactionRequest[] = [];
    const tur = turBitir(m, gm, null);
    await kadar(() => m.soru.a.length === 1);
    const id = m.soru.a[0]!.istekId;
    await m.a.ayril();
    await kadar(() => m.host.sahibi(C1.id) === null);
    expect(m.host.acikIstemler().map((i) => i.istekId)).toEqual([id]);
    m.host.istemKapat(id, KABUL);
    await tur;
    expect([m.s.state.combatants.pc1?.side, m.s.state.combatants.X?.hp, m.host.acikIstemler().length]).toEqual(['enemies', 200, 0]);
  }, 20_000);
});
