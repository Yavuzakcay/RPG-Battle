/**
 * Görev AKIN: koşu ile savaş motoru arası. Güzergâh (haritaya sığan canavarlarla), durağın savaşı (Game Master kurulumu yok:
 * otomatik yerleşim ve hemen başlangıç) ve biten savaştan motor komutu. Simülasyon ve Serüven modüllerini içe aktarmaz.
 */
import { combatantFromMonster, type BattleState } from '../battle';
import { getMonster, items } from '../data';
import { monsterEnv } from '../data/monsterEnv';
import { getMap } from '../map/maps';
import { seededRng, type Rng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { currentStop, executeJourney, isFinalStop } from '../journey/engine';
import { AKIN_HARITALAR, akinKapali, akinRotasi, type AkinUzunluk, type AkinZorluk } from '../journey/akin';
import { akinBiyomu, biyomRotasi, seyrelt, type HaritaYeri } from '../journey/akinBiyom';
import { deneme } from '../journey/kosu';
import type { JourneyCommand, JourneyRoute, JourneyState, JourneyStop } from '../journey/types';
import { GM_CONTEXT, dispatch, type Session } from '../ui/session';
import { AKIN_UYE } from './akinKayit';
import { akinOdulleri, tekKullanimlik } from './akinOdul';
import { MALEK, malekDusmanlari, malekRotasi } from './malekKosusu';
import { durakDusmanlari, durakPartisi, uyeDurumlari } from './durakSavasi';
import { hazirUygun } from './hazirKarsilasma';
import { createMapBattle } from './setup';

const yerler = new Map<string, boolean>();
/**
 * AKIN-BIYOM: Gargantuan gövde bu haritanın düşman bölgesine otomatik yerleşiyor mu. Seçicinin süzgeci haritada tek bir açık yer
 * arar; Akın'da taşıyacak Game Master yok (Kanyon Nehri'nde yer var, düşman bölgesinde yok). Harita, varyant ve yüzme başına bir kez.
 */
function yerlesir(yer: HaritaYeri, id: string): boolean {
  const m = getMonster(id);
  if (m.size !== 'G') return true;
  const c = combatantFromMonster(m, { id: 'g', name: m.name });
  const anahtar = `${yer.mapId}:${yer.variantId}:${c.swimFt ? 1 : 0}`;
  const ok = yerler.get(anahtar) ?? !!createMapBattle([c], { ...yer, goals: null }, seededRng(1)).state.combatants.g?.pos;
  yerler.set(anahtar, ok);
  return ok;
}

/** Koşunun güzergâhı (`biyom` yoksa Karışık): gövdesi haritaya sığmayan Gargantuan seçilmez (Game Master seçicisinin süzgeci). */
export function akinGuzergahi(levels: readonly number[], zorluk: AkinZorluk, uzunluk: AkinUzunluk, seed: number, biyom?: string): JourneyRoute {
  const uygun = (mapId: string, variantId: string) => {
    const m = getMap(mapId, { variantId });
    return hazirUygun({ id: mapId, variantId, size: { cols: m.tiles[0]?.length ?? 0, rows: m.tiles.length }, ...(m.hexFeet ? { hexFeet: m.hexFeet } : {}) }, (m.hexFeet ?? 5) < 5);
  };
  const b = akinBiyomu(biyom);
  if (!b) return akinRotasi({ levels, zorluk, uzunluk, uygun }, seed);
  return biyomRotasi(b, { levels, zorluk, uzunluk, uygun: (mapId, variantId) => { const f = uygun(mapId, variantId); return (id) => f(id) && yerlesir({ mapId, variantId }, id); } }, seed);
}

/** Başlatma komutu (`biyom` Malek Koşusu olabilir: orada zorluk ve uzunluk yok): üyeler karakterlerin kopyası, dinlenmiş (asıl karakterin yarası ve kaybı koşuya, koşununki asıla geçmez). */
export function akinBaslat(chars: readonly SavedCharacter[], zorluk: AkinZorluk, uzunluk: AkinUzunluk, seed: number, biyom?: string): JourneyCommand {
  const kopya = structuredClone(chars.map((c) => ({ id: `${AKIN_UYE}${c.id}`, name: c.sheet.name, sheet: c.sheet })));
  if (biyom === MALEK) return { type: 'start', id: `akin-${seed}`, route: malekRotasi(kopya.map((c) => c.sheet.level)), seed, difficulty: 'normal', progression: 'milestone', party: kopya };
  const komut: Extract<JourneyCommand, { type: 'start' }> = { type: 'start', id: `akin-${seed}`, route: akinGuzergahi(kopya.map((c) => c.sheet.level), zorluk, uzunluk, seed, biyom), seed, difficulty: zorluk, progression: 'milestone', party: kopya };
  const r = executeJourney(null, komut, seededRng(seed));
  return r.ok ? { ...komut, route: { ...komut.route, stops: yerlesenDuraklar(r.state) } } : komut;
}

const kurulumRng = (j: JourneyState): Rng => seededRng((j.seed + (j.stop + 1) * 7919 + (deneme(j) - 1) * 104729) >>> 0);

/**
 * Durağın savaşını kurar ve başlatır (otomatik yerleşim; elle yerleştirecek Game Master yok). İri gövdeler düşman bölgesine
 * sığmazsa savaş kurulumda kalır. Karışık koşuda o zaman oynanmayan haritalar denenir, önce düşmanların ortamına en çok uyan.
 * Biyom koşusunda harita planı ve lider kalır, yardımcıların en irisi birer birer eksilir (`seyrelt`).
 */
function savasKur(j: JourneyState, rng: Rng): { session: Session; harita: HaritaYeri; enemies: Record<string, number> } | null {
  const stop = currentStop(j);
  if (stop?.kind !== 'battle' || !stop.harita || !stop.enemies || j.stopDone) return null;
  const dusmanlar = stop.enemies;
  const malek = j.route.kosu?.ozel === 'malek';
  const dene = (harita: HaritaYeri, zar: Rng, enemies = dusmanlar) => ({
    harita, enemies,
    session: dispatch(createMapBattle([...durakPartisi(j), ...(malek ? malekDusmanlari(enemies) : durakDusmanlari(enemies))], { ...harita, goals: null, ruleToggles: akinKapali(harita.mapId) }, zar), { type: 'start_battle' }, zar, GM_CONTEXT),
  });
  const ilk = dene(stop.harita, rng);
  if (ilk.session.state.status !== 'setup' || malek) return ilk;
  if (akinBiyomu(j.route.kosu?.biyom)) for (let l = seyrelt(dusmanlar); l; l = seyrelt(l)) {
    const s = dene(stop.harita, kurulumRng(j), l);
    if (s.session.state.status !== 'setup') return s;
  }
  for (const h of karisikYedekleri(j, Object.keys(dusmanlar))) {
    const s = dene(h, kurulumRng(j));
    if (s.session.state.status !== 'setup') return s;
  }
  return ilk;
}

/** Karışık'ın koşuda oynanmayan haritaları, düşmanların ortamına en çok uyan önce (biyomda yalnız lider tek başına da sığmıyorsa). */
function karisikYedekleri(j: JourneyState, dusmanlar: readonly string[]): HaritaYeri[] {
  const uyan = (mapId: string) => dusmanlar.filter((id) => monsterEnv(id)?.ortam.includes(mapId) ?? true).length;
  const bos = AKIN_HARITALAR.filter((h) => !j.route.stops.some((s) => s.harita?.mapId === h.mapId));
  const bas = (j.seed + j.stop) % Math.max(1, bos.length);
  return [...bos.slice(bas), ...bos.slice(0, bas)].sort((a, b) => uyan(b.mapId) - uyan(a.mapId)).map((h) => ({ mapId: h.mapId, variantId: h.varyantlar[0] as string }));
}

/** Koşunun durakları, her biri bu partiyle kurulabilen haritasında ve düşmanıyla. */
function yerlesenDuraklar(j: JourneyState): JourneyStop[] {
  const stops = [...j.route.stops];
  stops.forEach((stop, i) => {
    const s = savasKur({ ...j, stop: i, route: { ...j.route, stops } }, kurulumRng({ ...j, stop: i }));
    if (s && (s.harita !== stop.harita || s.enemies !== stop.enemies)) stops[i] = { ...stop, harita: s.harita, name: { tr: s.harita.mapId, en: s.harita.mapId }, enemies: s.enemies };
  });
  return stops;
}

/** Durağın savaşı: herkes otomatik yerleşir ve savaş başlar. Kurulum tohumlu; savaşın zarları ekranın kendi zarı. */
export const akinOturumu = (j: JourneyState, rng: Rng = kurulumRng(j)): Session | null => savasKur(j, rng)?.session ?? null;

/** Savaşta biten tek kullanımlık eşyalar (üye → adlar). */
function harcananlar(j: JourneyState, final: BattleState): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const c of Object.values(final.combatants)) {
    const owner = c.allegiance?.ownerId ?? c.ownerId;
    const m = c.civilian || c.yoldas || !c.consumables ? undefined : j.party.find((x) => x.id === owner);
    if (!m) continue;
    const biten = Object.entries(c.consumables ?? {}).filter(([, n]) => n <= 0)
      .flatMap(([id]) => { const it = items.find((i) => i.id === id); return it && tekKullanimlik(it) && m.sheet.itemNames.includes(it.name) ? [it.name] : []; });
    if (biten.length) out[m.id] = biten;
  }
  return out;
}

/** Biten savaştan motor komutu: sonuç, üye durumları, biten iksirler ve (son durak değilse) üç ödül. */
export function akinSonucu(j: JourneyState, final: BattleState): JourneyCommand {
  const won = final.status === 'finished' && final.winner === 'party';
  const statuses = uyeDurumlari(j, final);
  const harcanan = harcananlar(j, final);
  const party = j.party.map((m) => ({ ...m, status: statuses[m.id] ?? m.status, sheet: harcanan[m.id] ? { ...m.sheet, itemNames: m.sheet.itemNames.filter((n) => !harcanan[m.id]?.includes(n)) } : m.sheet }));
  return { type: 'battle_result', outcome: won ? 'won' : 'lost', statuses, xp: 0, ...(Object.keys(harcanan).length ? { harcanan } : {}),
    ...(won && !isFinalStop(j) && !j.route.kosu?.odulsuz ? { oduller: akinOdulleri(j, party) } : {}) };
}
