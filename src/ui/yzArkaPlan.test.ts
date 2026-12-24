/**
 * Görev YZ-ARKA-PLAN: karar arka planda hesaplanınca tur, zarlar ve sonuç eskisiyle birebir aynı; elle zar gerekirse verilmiş karar
 * yeniden sorulmaz; işçi bozulursa ya da gecikirse karar sayfada hesaplanır; aynı durum işçiye bir kez sorulur.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { currentActorId, type BattleState, type Command } from '../battle';
import { getMonster } from '../data';
import { seededRng, type DiceRequest, type Rng } from '../rules/dice';
import { askFor, enterDice, newBook, runWithDice, type DiceBook, type DiceMode, type StepRun } from '../rules/manualDice';
import { partyAt } from '../sim/balance';
import { autoplayEnemyTurns, autoplayPartyTurn, dusmanTurlari, partiTuru, type TurAkisi } from './autoplay';
import { kararVer, type KararIstegi } from './kararVer';
import { dispatch, GM_CONTEXT, type Session } from './session';
import { turYurut } from './turYurut';
import type { IsciCevabi, IsciIstegi } from './yzIsci';
import { yzKararci, type IsciUcu } from './yzKarar';

afterEach(() => { vi.useRealTimers(); });

function basla(tohum: number): Session {
  const cfg = { mapId: 'col', variantId: 'gunduz' };
  const plan = planParticipants({ party: partyAt(5, 'buyucu').map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [{ monster: getMonster('ogre')!, count: 2 }], ...cfg });
  return dispatch(createMapBattle(plan, cfg, seededRng(tohum)), { type: 'start_battle' }, seededRng(tohum), GM_CONTEXT);
}
const steady = (r: DiceRequest) => Array.from({ length: r.count }, () => (r.sides === 20 ? 14 : Math.ceil(r.sides / 2)));

/** Eski yol: tur tek adımda; istenen zar girilir, adım baştan çalışır. */
function hemen(fn: (rng: Rng) => Session, mode: DiceMode, auto: Rng): Session {
  let book: DiceBook = newBook();
  for (let i = 0; i < 400; i++) {
    const r = runWithDice(fn, book, { ask: askFor(mode, () => true), auto });
    if (r.ok) return r.value;
    book = enterDice(book, r.need, steady(r.need));
  }
  throw new Error('adım bitmedi');
}
/** Yeni yol: karar durumun kopyasından, sonra gelir (işçi gibi). */
async function arkada(tur: (rng: Rng) => TurAkisi, mode: DiceMode, auto: Rng): Promise<{ son: Session; soruldu: number; istem: number }> {
  let book: DiceBook = newBook();
  const kararlar: Command[] = [];
  let soruldu = 0, istem = 0;
  for (let i = 0; i < 400; i++) {
    const r = await new Promise<StepRun<Session>>((bitti) => turYurut<KararIstegi, Session, Command>({
      tur, kararlar, bitti,
      karar: async (k) => { soruldu++; await Promise.resolve(); return structuredClone(kararVer(structuredClone(k))); },
      bekle: (soz, devam) => { void soz.then(devam); },
    }, book, { ask: askFor(mode, () => true), auto }));
    if (r.ok) { expect(soruldu).toBe(kararlar.length); return { son: r.value, soruldu, istem }; }
    if ('reaction' in r) throw new Error('tepki beklenmiyordu');
    istem++;
    book = enterDice(book, r.need, steady(r.need));
  }
  throw new Error('tur bitmedi');
}

describe('arka planda karar', () => {
  it.each(['auto', 'everyone'] as const)('%s zar: tur, zarlar ve olaylar eskisiyle aynı', async (mode) => {
    let s = basla(4);
    const goren = new Set<string>();
    let istem = 0;
    for (let i = 0; i < 14 && s.state.status === 'active'; i++) {
      const c = s.state.combatants[currentActorId(s.state)]!;
      goren.add(c.side);
      const dusman = c.side === 'enemies';
      const eski = hemen((rng) => (dusman ? autoplayEnemyTurns(s, rng, 1) : autoplayPartyTurn(s, rng)), mode, seededRng(50 + i));
      const yeni = await arkada((rng) => (dusman ? dusmanTurlari(s, rng, 1) : partiTuru(s, rng)), mode, seededRng(50 + i));
      expect(yeni.son).toEqual(eski);
      istem += yeni.istem;
      s = eski;
    }
    expect(goren.size).toBe(2);
    expect(istem > 0).toBe(mode === 'everyone');
  }, 60_000);
});

/** İşçi yerine: mesajları tutar, cevabı test verir. */
class Sahte implements IsciUcu {
  gelen: IsciIstegi[] = [];
  bitti = false;
  onmessage: IsciUcu['onmessage'] = null;
  onerror: IsciUcu['onerror'] = null;
  postMessage(m: IsciIstegi) { this.gelen.push(m); }
  terminate() { this.bitti = true; }
  cevap(m: IsciCevabi) { this.onmessage?.({ data: m }); }
  get kararlar() { return this.gelen.flatMap((m) => (m.tur === 'karar' ? [m] : [])); }
}
const dusmanSirasi = (): BattleState => { let s = basla(4); while (s.state.combatants[currentActorId(s.state)]!.side !== 'enemies') s = dispatch(s, { type: 'end_turn', actorId: currentActorId(s.state) }, seededRng(1)); return s.state; };

describe('karar istemcisi', () => {
  it('işçiye önce veri, sonra karar gider; aynı durum bir kez sorulur (önceden hesap)', async () => {
    const w = new Sahte(), k = yzKararci(() => w), state = dusmanSirasi();
    expect(w.gelen[0]?.tur).toBe('hazirla');
    k.onKarar({ state, dusman: true });
    const soz = k.karar({ state, dusman: true });
    expect(w.kararlar).toHaveLength(1);
    const cmd: Command = { type: 'end_turn', actorId: 'x' };
    w.cevap({ no: w.kararlar[0]!.no, cmd });
    expect(await soz).toBe(cmd);
    k.kapat();
    expect(w.bitti).toBe(true);
  });
  it('işçi yoksa karar hemen ve burada; önceden hesap yapılmaz', () => {
    const k = yzKararci(() => null), state = dusmanSirasi();
    k.onKarar({ state, dusman: true });
    expect(k.karar({ state, dusman: true })).toEqual(kararVer({ state, dusman: true }));
  });
  it.each(['hata', 'cevapta hata', 'gecikme'] as const)('%s: bekleyen karar burada hesaplanır, işçi bırakılır', async (neden) => {
    if (neden === 'gecikme') vi.useFakeTimers();
    const w = new Sahte(), k = yzKararci(() => w, 1000), state = dusmanSirasi();
    const soz = k.karar({ state, dusman: true });
    if (neden === 'hata') w.onerror?.({}); else if (neden === 'gecikme') vi.advanceTimersByTime(1000); else w.cevap({ no: w.kararlar[0]!.no, hata: 'yok' });
    expect(await soz).toEqual(kararVer({ state, dusman: true }));
    expect(w.bitti).toBe(true);
    // Sonraki karar da burada.
    expect(k.karar({ state: { ...state }, dusman: true })).toEqual(kararVer({ state, dusman: true }));
  });
  it('kapatılınca bekleyen karar hesaplanmaz', async () => {
    const w = new Sahte(), k = yzKararci(() => w), state = dusmanSirasi();
    let geldi = false;
    void (k.karar({ state, dusman: true }) as Promise<Command>).then(() => { geldi = true; });
    k.kapat();
    await new Promise((r) => { setTimeout(r, 5); });
    expect(geldi).toBe(false);
  });
});
