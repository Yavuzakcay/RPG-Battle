/**
 * Görev AKIN: koşunun uygulama tarafı (React'siz): savaş sonunun koşuya bir kez işlenmesi, en iyi derece, boss yenilince açılan zar
 * teması ve koşu sonunda eşyanın asıl karaktere verilmesi (kazanılanlardan biri; uzun koşuyu bitirene bir yeni eşya daha). Koşu
 * kopyalarla oynandığı için burada asıl karaktere yazılan tek şey bu eşyalardır.
 */
import { esyaKazan } from '../rules/kusanma';
import akin from '../../data/akin.json';
import data from '../../data/zar-gorselleri.json';
import type { BattleState } from '../battle';
import { items, type Item } from '../data';
import type { SavedCharacter } from '../rules/builder';
import { uyelikleriOf } from '../rules/odaUyeligi';
import type { Rng } from '../rules/dice';
import { currentStop, executeJourney } from '../journey/engine';
import { deneme, kazanilan, savasSayisi } from '../journey/kosu';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { akinSonucu } from './akinBattle';
import { tabloAyari } from '../journey/akinTablo';
import { dereceAnahtari, dereceYaz, malekDereceYaz, tabloDereceAnahtari } from './akinDerece';
import { asilKimlik } from './akinKayit';
import { akinEkOdulleri, esyaUygun } from './akinOdul';
import type { AkinEk, AkinKayit } from './akinSave';
import { isUnlocked, loadDiceStore, recordUnlocks, type DiceStore } from './diceUnlock';
import { yoldasCanavari, yoldasGuclu } from './yoldas';

export type AkinAdim = { ok: true; kayit: AkinKayit } | { ok: false; error: string };

/** Motor komutu: olaylar günlüğe eklenir (`start` yeni günlük). */
export function akinKomut(k: AkinKayit | null, cmd: JourneyCommand, rng: Rng, ek?: AkinEk): AkinAdim {
  const r = executeJourney(cmd.type === 'start' ? null : k?.state ?? null, cmd, rng);
  if (!r.ok) return r;
  return { ok: true, kayit: { events: cmd.type === 'start' ? r.events : [...(k?.events ?? []), ...r.events], state: r.state as JourneyState, ek: ek ?? k?.ek ?? {} } };
}

/** Koşunun derece anahtarı (Malek Koşusu hariç). */
export const kosuDereceAnahtari = (j: JourneyState): string => {
  const { biyom, bant, zorluk } = j.route.kosu ?? {};
  return biyom && bant && zorluk ? tabloDereceAnahtari(biyom, bant, zorluk) : dereceAnahtari(j.difficulty, j.route.stops.length, biyom);
};

/** Savaşta sahibine göre güçlü yoldaş çağrıldı mı: koşu oynanır ve eşya verir, en iyi dereceye yazılmaz. */
const gucluCagrildi = (s: BattleState): boolean => Object.values(s.combatants).some((c) => {
  const m = c.yoldas && c.side !== 'enemies' && c.monsterId ? yoldasCanavari({ canavar: c.monsterId }) : undefined;
  const sahip = m && Object.values(s.combatants).find((x) => x.ownerId === c.ownerId && !x.yoldas && !x.summon);
  return !!m && !!sahip && yoldasGuclu(m, sahip.level);
});

/** Henüz açılmamış zar temaları (Ayarlar'da ya da oyunda açılmış olanlar ve hep açık olanlar hariç). */
export const kapaliZarlar = (s: DiceStore = loadDiceStore()): string[] => (data.themes as { id: string }[]).map((x) => x.id).filter((id) => !isUnlocked(s, id));

/**
 * Biten savaş koşuya bir kez işlenir (durak zaten bittiyse kayıt aynen döner). Her zaferde en iyi derece yazılır (güçlü yoldaş çağrılan koşuda yazılmaz); koşu kazanılınca
 * açılmamış bir zar teması açılır.
 */
export function savasSonu(k: AkinKayit, final: BattleState, rng: Rng): AkinKayit {
  const stop = currentStop(k.state);
  if (final.status !== 'finished' || k.state.result || k.state.stopDone || stop?.kind !== 'battle') return k;
  const { savas: _savas, ...ek0 } = k.ek;
  const ek: AkinEk = ek0.guclu || !gucluCagrildi(final) ? ek0 : { ...ek0, guclu: true };
  const r = akinKomut(k, akinSonucu(k.state, final), rng, ek);
  if (!r.ok) return k;
  const j = r.kayit.state;
  const yeni = ek.guclu ? false : j.route.kosu?.ozel === 'malek' ? malekDereceYaz({ kazanilan: kazanilan(j), deneme: deneme(j) }) : dereceYaz(kosuDereceAnahtari(j), kazanilan(j));
  const rekor = yeni || ek.rekor;
  let zar: string | undefined;
  if (j.result === 'won') {
    const kapali = kapaliZarlar();
    const secilen = kapali[Math.min(kapali.length - 1, Math.floor(rng() * kapali.length))];
    zar = secilen ? recordUnlocks([secilen])[0] : undefined;
  }
  return { ...r.kayit, ek: { ...ek, ...(rekor ? { rekor: true as const } : {}), ...(zar ? { zar } : {}) } };
}

const esyalar = (ids: readonly string[]): Item[] => [...new Set(ids)].flatMap((id) => { const it = items.find((x) => x.id === id); return it ? [it] : []; });
/** Koşuda kazanılan eşyalar (iksirler hariç; yinelenmez). */
export const kazanilanEsyalar = (j: JourneyState): Item[] => esyalar(j.items ?? []);

/** Biten koşu eşya verir mi: zaferde hep, yenilgide yalnız yeterince savaş kazanıldıysa (ilk savaşta düşüp eşya toplanmasın). */
export const enAzZafer = (j: JourneyState): number => (j.route.kosu?.bant ? tabloAyari(savasSayisi(j)).yenilgiEnAzZafer : akin.kosuSonu.yenilgiEnAzZafer);
export const esyaHakki = (j: JourneyState): boolean => j.result === 'won' || (j.result === 'lost' && kazanilan(j) >= enAzZafer(j));

/** Uzun koşuyu (7 savaş; tablo akınında 6) bitirenin ek seçimi: yeni eşya teklifleri; başka koşuda boş. */
export const ekOdulEsyalari = (j: JourneyState): Item[] => (j.result === 'won' && (j.route.kosu?.bant ? tabloAyari(savasSayisi(j)).ekOdul : savasSayisi(j) >= akin.kosuSonu.ekOdulUzunluk) ? esyalar(akinEkOdulleri(j)) : []);

/** Koşuya giren asıl karakterler (hâlâ kayıtlı olanlar). */
export const kosuKarakterleri = (j: JourneyState, characters: readonly SavedCharacter[]): SavedCharacter[] =>
  j.party.flatMap((m) => { const c = characters.find((x) => x.id === asilKimlik(m.id)); return c ? [c] : []; });

/** Eşyayı alabilecek asıl karakterler: odaya üye olana yazılmaz; ölene ve eşyayı kullanamayana verilmez. */
export const esyaAdaylari = (j: JourneyState, characters: readonly SavedCharacter[], it: Item): SavedCharacter[] =>
  kosuKarakterleri(j, characters).filter((c) => uyelikleriOf(c).length === 0 && !c.status?.dead && esyaUygun(c.sheet, it));

/** Koşu sonu eşyası (kazanılanlardan bir, ek tekliften bir kez): asıl karaktere yalnız bu eşya eklenir. */
export function esyaVer(k: AkinKayit, characters: readonly SavedCharacter[], itemId: string, karakterId: string): { kayit: AkinKayit; characters: SavedCharacter[] } | null {
  if (!esyaHakki(k.state) || k.ek.hazir) return null;
  const kazanilanda = kazanilanEsyalar(k.state).find((x) => x.id === itemId);
  const it = kazanilanda ?? ekOdulEsyalari(k.state).find((x) => x.id === itemId);
  const alan = kazanilanda ? 'verildi' : 'ekVerildi';
  if (!it || k.ek[alan]) return null;
  const c = esyaAdaylari(k.state, characters, it).find((x) => x.id === karakterId);
  if (!c) return null;
  return {
    kayit: { ...k, ek: { ...k.ek, [alan]: { karakter: c.sheet.name, esya: it.id } } },
    characters: characters.map((x) => (x.id === c.id ? { ...x, sheet: esyaKazan(x.sheet, it.name) } : x)),
  };
}
