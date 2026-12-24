/**
 * Görev AKIN: koşunun uygulama tarafı (React'siz): savaş sonunun koşuya bir kez işlenmesi, en iyi derece, boss yenilince açılan zar
 * teması ve koşu sonunda bir eşyanın asıl karaktere verilmesi. Koşu kopyalarla oynandığı için burada asıl karaktere yazılan tek şey
 * o eşyadır.
 */
import data from '../../data/zar-gorselleri.json';
import type { BattleState } from '../battle';
import { items, type Item } from '../data';
import type { SavedCharacter } from '../rules/builder';
import { uyelikleriOf } from '../rules/odaUyeligi';
import type { Rng } from '../rules/dice';
import { currentStop, executeJourney } from '../journey/engine';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { akinSonucu } from './akinBattle';
import { asilKimlik, dereceYaz } from './akinKayit';
import { esyaUygun } from './akinOdul';
import { kazanilan, type AkinEk, type AkinKayit } from './akinSave';
import { isUnlocked, loadDiceStore, recordUnlocks, type DiceStore } from './diceUnlock';

export type AkinAdim = { ok: true; kayit: AkinKayit } | { ok: false; error: string };

/** Motor komutu: olaylar günlüğe eklenir (`start` yeni günlük). */
export function akinKomut(k: AkinKayit | null, cmd: JourneyCommand, rng: Rng, ek?: AkinEk): AkinAdim {
  const r = executeJourney(cmd.type === 'start' ? null : k?.state ?? null, cmd, rng);
  if (!r.ok) return r;
  return { ok: true, kayit: { events: cmd.type === 'start' ? r.events : [...(k?.events ?? []), ...r.events], state: r.state as JourneyState, ek: ek ?? k?.ek ?? {} } };
}

/** Henüz açılmamış zar temaları (Ayarlar'da ya da oyunda açılmış olanlar ve hep açık olanlar hariç). */
export const kapaliZarlar = (s: DiceStore = loadDiceStore()): string[] => (data.themes as { id: string }[]).map((x) => x.id).filter((id) => !isUnlocked(s, id));

/**
 * Biten savaş koşuya bir kez işlenir (durak zaten bittiyse kayıt aynen döner). Her zaferde en iyi derece yazılır; koşu kazanılınca
 * açılmamış bir zar teması açılır.
 */
export function savasSonu(k: AkinKayit, final: BattleState, rng: Rng): AkinKayit {
  const stop = currentStop(k.state);
  if (final.status !== 'finished' || k.state.result || k.state.stopDone || stop?.kind !== 'battle') return k;
  const { savas: _savas, ...ek } = k.ek;
  const r = akinKomut(k, akinSonucu(k.state, final), rng, ek);
  if (!r.ok) return k;
  const j = r.kayit.state;
  const rekor = dereceYaz(j.difficulty, j.route.stops.length, kazanilan(j)) || ek.rekor;
  let zar: string | undefined;
  if (j.result === 'won') {
    const kapali = kapaliZarlar();
    const secilen = kapali[Math.min(kapali.length - 1, Math.floor(rng() * kapali.length))];
    zar = secilen ? recordUnlocks([secilen])[0] : undefined;
  }
  return { ...r.kayit, ek: { ...ek, ...(rekor ? { rekor: true as const } : {}), ...(zar ? { zar } : {}) } };
}

/** Koşuda kazanılan eşyalar (iksirler hariç; yinelenmez). */
export const kazanilanEsyalar = (j: JourneyState): Item[] => [...new Set(j.items ?? [])].flatMap((id) => { const it = items.find((x) => x.id === id); return it ? [it] : []; });

/** Koşuya giren asıl karakterler (hâlâ kayıtlı olanlar). */
export const kosuKarakterleri = (j: JourneyState, characters: readonly SavedCharacter[]): SavedCharacter[] =>
  j.party.flatMap((m) => { const c = characters.find((x) => x.id === asilKimlik(m.id)); return c ? [c] : []; });

/** Eşyayı alabilecek asıl karakterler: odaya üye olana yazılmaz; ölene ve eşyayı kullanamayana verilmez. */
export const esyaAdaylari = (j: JourneyState, characters: readonly SavedCharacter[], it: Item): SavedCharacter[] =>
  kosuKarakterleri(j, characters).filter((c) => uyelikleriOf(c).length === 0 && !c.status?.dead && esyaUygun(c.sheet, it));

/** Koşu sonu eşyası (en çok bir kez): asıl karaktere yalnız bu eşya eklenir. */
export function esyaVer(k: AkinKayit, characters: readonly SavedCharacter[], itemId: string, karakterId: string): { kayit: AkinKayit; characters: SavedCharacter[] } | null {
  const it = kazanilanEsyalar(k.state).find((x) => x.id === itemId);
  if (!it || !k.state.result || k.ek.verildi || k.ek.hazir) return null;
  const c = esyaAdaylari(k.state, characters, it).find((x) => x.id === karakterId);
  if (!c) return null;
  return {
    kayit: { ...k, ek: { ...k.ek, verildi: { karakter: c.sheet.name, esya: it.id } } },
    characters: characters.map((x) => (x.id === c.id ? { ...x, sheet: { ...x.sheet, itemNames: [...x.sheet.itemNames, it.name] } } : x)),
  };
}
