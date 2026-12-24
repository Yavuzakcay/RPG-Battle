/**
 * Görev KADRO-YEDEK: karakter kadrosu (saf). Karakterin durumu Aktif, Yedek ya da Ölü: ölüm tek yerden okunur (`status.dead`),
 * Yedek kayıttaki `kadro` alanıdır, alan yoksa (eski kayıt) Aktif. Aktif en çok `MAX_PARTY`; Yedek ve Ölü bu sınıra sayılmaz, toplam
 * kayıt en çok `MAX_ROSTER`. Durum yalnız bir işarettir: kâğıt, seviye, eşya, HP/kaynak, Moral ve hizalanma değişmez.
 */
import { MAX_PARTY, MAX_ROSTER } from '../app/limits';
import type { SavedCharacter } from './builder';
import { currentStatus, type CharacterStatus, type OlumKaydi } from './characterRest';
import { MORAL } from './moral';
import { uyelikleriOf } from './odaUyeligi';

export type KadroDurumu = 'aktif' | 'yedek' | 'olu';
export const KADRO_DURUMLARI: readonly KadroDurumu[] = ['aktif', 'yedek', 'olu'];

export const kadroOf = (c: Pick<SavedCharacter, 'kadro' | 'status'>): KadroDurumu => (c.status?.dead ? 'olu' : c.kadro === 'yedek' ? 'yedek' : 'aktif');
export const aktifMi = (c: Pick<SavedCharacter, 'kadro' | 'status'>): boolean => kadroOf(c) === 'aktif';
export const kadroSay = (list: readonly SavedCharacter[], d: KadroDurumu): number => list.filter((c) => kadroOf(c) === d).length;
/** Kadroda yeni bir Aktif karaktere yer var mı; listede yeni bir kayda yer var mı. */
export const aktifYerVar = (list: readonly SavedCharacter[]): boolean => kadroSay(list, 'aktif') < MAX_PARTY;
export const kayitYeriVar = (list: readonly SavedCharacter[]): boolean => list.length < MAX_ROSTER;

/** Kayıttaki alan: yalnız 'yedek' yazılır (Aktif = alan yok). */
export function kadroYaz(c: SavedCharacter, yedek: boolean): SavedCharacter {
  if (yedek) return c.kadro === 'yedek' ? c : { ...c, kadro: 'yedek' };
  if (c.kadro === undefined) return c;
  const { kadro: _k, ...r } = c;
  return r;
}

/** Diriltilen durum: 1 HP; Moral tutuluyorsa diriltme değeri (`data/moral.json` `dirilme`). Ölüm kaydı silinir, ötekiler durur. */
export function dirilenDurum(s: CharacterStatus): CharacterStatus {
  const { dead: _d, moralOlum: _m, olum: _o, ...r } = s;
  return { ...r, hp: 1, ...(s.moral !== undefined ? { moral: MORAL.dirilme.moral } : {}) };
}

/** "Geri getir" (ve öteki diriltme yolları): Ölü → Yedek. Ölü değilse aynen. */
export const geriGetir = (c: SavedCharacter): SavedCharacter => (c.status?.dead ? { ...kadroYaz(c, true), status: dirilenDurum(c.status) } : c);

/** Karakter öldü: Ölü'ye geçer (`olum` ne zaman ve nasıl); dirilince Yedek'e döner. */
export const oldur = (c: SavedCharacter, durum: CharacterStatus, olum: OlumKaydi): SavedCharacter => ({ ...kadroYaz(c, true), status: { ...durum, hp: 0, dead: true, olum } });

/**
 * Listenin kayıttan hemen önceki düzeni (tek yazma noktası `App` `store`): yeni ölen Yedek işaretini ve (yazan bilmiyorsa) zamanını
 * alır; dirilenin ölüm kaydı silinir; Aktif sınırı aşılırsa (yeni ya da içe aktarılan karakter, Game Master'ın odada kadroya aldığı
 * üye) fazlası Yedek'e geçer: önce bu kayıtta Aktif olan, sonra listenin sonundaki; oda üyesine dokunulmaz. Değişiklik yoksa aynı liste.
 */
export function kadroDuzenle(once: readonly SavedCharacter[], list: SavedCharacter[], zaman: string): { list: SavedCharacter[]; yedege: SavedCharacter[] } {
  const eski = new Map(once.map((c) => [c.id, c]));
  let out = list.map((c) => {
    const s = c.status;
    if (s?.dead) {
      const yeni = eski.has(c.id) && !eski.get(c.id)?.status?.dead;
      const olum = !s.olum && yeni ? { status: { ...s, olum: { zaman, neden: s.moralOlum ? 'moral' as const : 'savas' as const } } } : {};
      return c.kadro === 'yedek' && !('status' in olum) ? c : { ...kadroYaz(c, true), ...olum };
    }
    if (!s?.olum) return c;
    const { olum: _o, ...r } = s;
    return { ...c, status: r };
  });
  const yedege: SavedCharacter[] = [];
  for (let fazla = kadroSay(out, 'aktif') - MAX_PARTY; fazla > 0; fazla--) {
    const aday = out.filter((c) => aktifMi(c) && !uyelikleriOf(c).length);
    const eskiden = (c: SavedCharacter) => { const e = eski.get(c.id); return !!e && aktifMi(e); };
    const x = [...aday].reverse().find((c) => !eskiden(c)) ?? aday[aday.length - 1];
    if (!x) break;
    yedege.push(x);
    out = out.map((c) => (c === x ? kadroYaz(c, true) : c));
  }
  return { list: out.every((c, i) => c === list[i]) ? list : out, yedege };
}

export type KadroIslemi = 'al' | 'ver' | 'getir';
/** Tek karakterde işlem: `al` Yedek → Aktif, `ver` Aktif → Yedek, `getir` Ölü → Yedek. Durumu uymayan karakter aynen. */
export function kadroIslemi(c: SavedCharacter, i: KadroIslemi): SavedCharacter {
  const d = kadroOf(c);
  if (i === 'getir') return geriGetir(c);
  return d === 'olu' ? c : kadroYaz(c, i === 'ver');
}

type Uye = { id: string; status: CharacterStatus };
/**
 * Serüven ve Yolculuk partinin kendi kopyasını oynar (karakter deposuna HP/seviye yazmaz); yalnız ölüm ve diriliş kadroya geçer:
 * orada ölen üye Ölü'ye, orada (tapınak, büyü, ev kuralı) dirilen Yedek'e. Başka savaşta ölmüş ya da odadaki karaktere dokunulmaz.
 * Değişiklik yoksa aynı liste.
 */
export function yolculukKadrosu(list: SavedCharacter[], once: readonly Uye[], sonra: readonly Uye[], zaman: string): SavedCharacter[] {
  const eski = new Map(once.map((m) => [m.id, !!m.status.dead])), yeni = new Map(sonra.map((m) => [m.id, m.status]));
  let degisti = false;
  const out = list.map((c) => {
    const e = eski.get(c.id), s = yeni.get(c.id);
    if (e === undefined || !s || e === !!s.dead || uyelikleriOf(c).length) return c;
    const o = c.status?.olum;
    const r = !s.dead ? (o && !o.harita && o.neden !== 'savas' ? geriGetir(c) : c)
      : c.status?.dead ? c : oldur(c, currentStatus(c.sheet, c.status), { zaman, neden: s.moralOlum ? 'moral' : 'yolculuk' });
    degisti ||= r !== c;
    return r;
  });
  return degisti ? out : list;
}
