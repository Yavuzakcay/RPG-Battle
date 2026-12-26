/**
 * Görev AKIN: koşu simülasyonu (ölçüm). Yolculuk motoru ve Akın'ın kendi savaş/ödül yolu; savaşları iki tarafta yapay zekâ oynar.
 * Savaş arası kararlar kural tabanlı: önce diriltme, sonra dinlenme (uzun hak zincirin ortasında ya da kaynaklar bitince), sonra
 * ödül (ölü varsa Diriltme; yaralı ve kısa hak bittiyse ek kısa dinlenme; yoksa eşya).
 */
import { fullStatus } from '../rules/characterRest';
import { autoShortRestDice, executeJourney, isFinalStop, longRestBlock, shortRestsLeft } from '../journey/engine';
import { diriltenler } from '../journey/kosu';
import type { GorevDurumu, JourneyCommand, JourneyState } from '../journey/types';
import { akinBaslat, akinOturumu, akinSonucu, type KosuSecimi } from '../app/akinBattle';
import { alabilenler, iksirAlabilenler } from '../app/akinOdul';
import { items } from '../data';
import type { SavedCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { playBattle, seeded } from './balance';

/** Oyunda tur sınırı yok; ölçümde yalnız kilitlenen savaşı kesmek için geniş tutulur (bu sınıra takılan koşu kayıp sayılır, ayrı sütunda). */
const TUR_SINIRI = 40;

export interface AkinOlcum { bitti: boolean; kazanilan: number; /** Savaş sınırında (tur) kalan koşu. */ berabere: boolean; olum: number; dirilen: number; turlar: number[]; /** AKIN-20: görevli savaşların sonucu, bittiği tur ve düşmanların hepsi yenilmeden mi bitti. */ gorevler: { gorev: string; harita: string; sonuc: GorevDurumu | 'yenildi'; tur: number; erken: boolean }[]; kaybedilen?: { durak: number; dusman: string; harita: string } }

const frac = (a: number, b: number) => (b > 0 ? a / b : 1);
const canli = (j: JourneyState) => j.party.filter((m) => !m.status.dead);
const hpOrani = (j: JourneyState) => canli(j).reduce((n, m) => n + frac(m.status.hp, fullStatus(m.sheet).hp), 0) / Math.max(1, canli(j).length);
const slotOrani = (j: JourneyState) => {
  const top = (x: number[]) => x.reduce((a, n, i) => a + n * (i + 1), 0);
  const l = canli(j).map((m) => [top(m.status.slots), top(fullStatus(m.sheet).slots)] as const).filter(([, b]) => b > 0);
  return l.length ? l.reduce((n, [a, b]) => n + frac(a, b), 0) / l.length : 1;
};

/** Savaş arası kararlar (oyuncunun makul oynayışı). */
export function akinAra(j0: JourneyState, run: (c: JourneyCommand) => JourneyState): void {
  let j = j0;
  for (const m of j.party.filter((x) => x.status.dead)) {
    const d = diriltenler(j.party)[0];
    if (d) j = run({ type: 'revive_spell', casterId: d.casterId, memberId: m.id, spell: d.spell });
  }
  const od = j.kosu?.oduller ?? [];
  const olu = j.party.find((m) => m.status.dead);
  const at = (tur: string) => od.findIndex((p) => p.tur === tur);
  if (od.length) {
    const kisaGerek = hpOrani(j) < 0.6 && shortRestsLeft(j) === 0;
    const i = olu && at('diriltme') >= 0 ? at('diriltme') : kisaGerek ? at('kisa') : at('esya') >= 0 ? at('esya') : 0;
    const p = od[i];
    if (p) {
      const it = p.tur === 'esya' ? items.find((x) => x.id === p.id) : undefined;
      const to = p.tur === 'diriltme' ? olu?.id : p.tur === 'esya' && it ? alabilenler(j.party, it)[0]?.id : p.tur === 'iksir' ? iksirAlabilenler(j.party, p.ad)[0]?.id : undefined;
      j = run({ type: 'pick_prize', index: i, ...(to ? { memberId: to } : {}) });
      if (j.kosu?.oduller?.length) j = run({ type: 'pick_prize', index: at('kisa') });
    }
  }
  const kalan = j.route.stops.length - 1 - j.stop;
  if (!longRestBlock(j) && (slotOrani(j) < 0.35 || hpOrani(j) < 0.35 || (kalan === 1 && (slotOrani(j) < 0.8 || hpOrani(j) < 0.7)))) run({ type: 'long_rest' });
  else if ((shortRestsLeft(j) ?? 0) > 0 && hpOrani(j) < 0.65) run({ type: 'short_rest', dice: autoShortRestDice(j) });
}

export function akinKosusu(sheets: readonly CharacterSheet[], secim: KosuSecimi, seed: number): AkinOlcum {
  const rng = seeded(seed);
  let j = null as JourneyState | null;
  const run = (c: JourneyCommand): JourneyState => { const r = executeJourney(j, c, rng); if (r.ok) j = r.state; return j as JourneyState; };
  run(akinBaslat(sheets.map((sheet, i) => ({ id: `p${i + 1}`, sheet }) as SavedCharacter), secim, seed));
  const out: AkinOlcum = { bitti: false, kazanilan: 0, berabere: false, olum: 0, dirilen: 0, turlar: [], gorevler: [] };
  for (let guard = 0; guard < 20 && j && !j.result; guard++) {
    const s = akinOturumu(j, rng);
    if (!s) break;
    if (s.state.status === 'setup') throw new Error(`Akın savaşı kurulamadı: ${JSON.stringify(j.route.stops[j.stop])} ${s.error ?? ''}`);
    const once = canli(j).length;
    const son = playBattle(s.state, rng, TUR_SINIRI);
    out.turlar.push(son.round);
    const stop = j.route.stops[j.stop];
    const komut = akinSonucu(j, son) as Extract<JourneyCommand, { type: 'battle_result' }>;
    if (stop?.gorev) out.gorevler.push({ gorev: stop.gorev, harita: stop.harita?.mapId ?? '', sonuc: komut.gorev ?? 'yenildi', tur: son.round, erken: Object.values(son.combatants).some((c) => c.side === 'enemies' && !c.summon && c.hp > 0) });
    if (komut.outcome !== 'won') { out.berabere = son.status !== 'finished'; out.kaybedilen = { durak: j.stop + 1, harita: stop?.harita?.mapId ?? '', dusman: Object.entries(stop?.enemies ?? {}).map(([k, n]) => `${n}×${k}`).join('+') }; run(komut); break; }
    run(komut);
    out.kazanilan++;
    out.olum += once - canli(j).length;
    if (j.result || isFinalStop(j)) break;
    const olu = j.party.filter((m) => m.status.dead).length;
    akinAra(j, run);
    out.dirilen += olu - j.party.filter((m) => m.status.dead).length;
    run({ type: 'advance' });
  }
  out.bitti = j?.result === 'won';
  return out;
}
