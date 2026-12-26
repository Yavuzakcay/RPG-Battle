/**
 * Görev AKIN: koşu ile savaş motoru arası. Güzergâh (haritaya sığan canavarlarla), durağın savaşı (Game Master kurulumu yok:
 * otomatik yerleşim ve hemen başlangıç) ve biten savaştan motor komutu. Simülasyon ve Serüven modüllerini içe aktarmaz.
 */
import type { BattleState, Combatant } from '../battle';
import { items } from '../data';
import { monsterEnv } from '../data/monsterEnv';
import { getMap } from '../map/maps';
import { seededRng, type Rng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { kosuYoldasi } from '../rules/yoldas';
import { currentStop, executeJourney, isFinalStop } from '../journey/engine';
import { AKIN_HARITALAR, akinKapali, akinRotasi, type AkinUzunluk, type AkinZorluk } from '../journey/akin';
import { akinBul, seyrelt, tabloRotasi, type TabloZorluk } from '../journey/akinTablo';
import { deneme } from '../journey/kosu';
import type { JourneyCommand, JourneyRoute, JourneyState, JourneyStop } from '../journey/types';
import { GM_CONTEXT, dispatch, type Session } from '../ui/session';
import { AKIN_UYE } from './akinKayit';
import { durakGorevi, gorevKurulumu } from './akinGorev';
import { akinOdulleri, tekKullanimlik } from './akinOdul';
import { kadroHayvani } from './kadro';
import { malekDusmanlari, malekRotasi } from './malekKosusu';
import { durakDusmanlari, durakPartisi, durakYoldaslari, suCanlilari, uyeDurumlari, yoldasDurumlari } from './durakSavasi';
import { gorevSonucu } from './gorevDurumu';
import { hazirUygun } from './hazirKarsilasma';
import { canCarpani, createMapBattle } from './setup';
import { yoldasCanavari } from './yoldas';

interface HaritaYeri { mapId: string; variantId: string }

/** Kurulumda seçilen koşu: Karışık (zorluk ve uzunluk), tablo akını (biyom, bant, zorluk) ya da Malek Koşusu. */
export type KosuSecimi =
  | { tur: 'karisik'; zorluk: AkinZorluk; uzunluk: AkinUzunluk }
  | { tur: 'tablo'; biyom: string; bant: number; zorluk: TabloZorluk }
  | { tur: 'malek' };

/** Koşunun güzergâhı. Karışık'ta gövdesi haritaya sığmayan Gargantuan seçilmez (Game Master seçicisinin süzgeci). */
export function akinGuzergahi(levels: readonly number[], secim: KosuSecimi, seed: number): JourneyRoute {
  if (secim.tur === 'malek') return malekRotasi(levels);
  if (secim.tur === 'tablo') {
    const a = akinBul(secim.biyom, secim.bant, secim.zorluk);
    if (!a) throw new Error(`Akın yok: ${secim.biyom} ${secim.bant} ${secim.zorluk}`);
    return tabloRotasi(a, levels, seed);
  }
  const uygun = (mapId: string, variantId: string) => {
    const m = getMap(mapId, { variantId });
    return hazirUygun({ id: mapId, variantId, size: { cols: m.tiles[0]?.length ?? 0, rows: m.tiles.length }, ...(m.hexFeet ? { hexFeet: m.hexFeet } : {}) }, (m.hexFeet ?? 5) < 5);
  };
  return akinRotasi({ levels, zorluk: secim.zorluk, uzunluk: secim.uzunluk, uygun }, seed);
}

/** Karakterin koşuya giden yoldaşı (canavar kaydı olmayan yoldaş gelmez). Düşman ölçeği buna bakmaz. */
const yoldasi = (c: SavedCharacter) => { const y = kosuYoldasi(c); return y && yoldasCanavari(y) ? { yoldas: y } : {}; };

/** Başlatma komutu: üyeler ve savaşa götürdükleri yoldaşlar karakterlerin kopyası, dinlenmiş (asıl karakterin yarası ve kaybı koşuya, koşununki asıla geçmez). Kâbus motorda Zor'dur. */
export function akinBaslat(chars: readonly SavedCharacter[], secim: KosuSecimi, seed: number): JourneyCommand {
  const kopya = structuredClone(chars.map((c) => ({ id: `${AKIN_UYE}${c.id}`, name: c.sheet.name, sheet: c.sheet, ...yoldasi(c) })));
  const difficulty = secim.tur === 'malek' ? 'normal' : secim.zorluk === 'kabus' ? 'zor' : secim.zorluk;
  const komut: Extract<JourneyCommand, { type: 'start' }> = { type: 'start', id: `akin-${seed}`, route: akinGuzergahi(kopya.map((c) => c.sheet.level), secim, seed), seed, difficulty, progression: 'milestone', party: kopya };
  if (secim.tur === 'malek') return komut;
  const r = executeJourney(null, komut, seededRng(seed));
  return r.ok ? { ...komut, route: { ...komut.route, stops: yerlesenDuraklar(r.state) } } : komut;
}

/** Durağın düşmanları: listeden, kâğıt boss'un hayvanı kendi adı ve jetonuyla, canları partiye göre ölçekli. */
function durakSavascilari(stop: JourneyStop, enemies: Record<string, number>): Combatant[] {
  const hayvan = stop.boss ? kadroHayvani(stop.boss) : undefined;
  return durakDusmanlari(enemies, hayvan ? { [hayvan.monster.id]: { monster: hayvan.monster, name: hayvan.ad.tr } } : {})
    .map((c) => canCarpani(c, stop.can));
}

const kurulumRng = (j: JourneyState): Rng => seededRng((j.seed + (j.stop + 1) * 7919 + (deneme(j) - 1) * 104729) >>> 0);

/**
 * Durağın savaşını kurar ve başlatır (otomatik yerleşim; elle yerleştirecek Game Master yok). İri gövdeler düşman bölgesine
 * sığmazsa savaş kurulumda kalır. Karışık koşuda o zaman oynanmayan haritalar denenir, önce düşmanların ortamına en çok uyan.
 * Biyomu olan koşuda harita planı ve lider kalır, yardımcıların en irisi birer birer eksilir (`seyrelt`).
 */
function savasKur(j: JourneyState, rng: Rng): { session: Session; harita: HaritaYeri; enemies: Record<string, number>; /** Aynı savaş yoldaşlarla. */ yoldasla: (l: readonly Combatant[]) => Session } | null {
  const stop = currentStop(j);
  if (stop?.kind !== 'battle' || !stop.harita || !stop.enemies || j.stopDone) return null;
  const dusmanlar = stop.enemies;
  const malek = j.route.kosu?.ozel === 'malek';
  const gorev = gorevKurulumu(durakGorevi(stop));
  const kur = (harita: HaritaYeri, zar: Rng, enemies: Record<string, number>, yoldaslar: readonly Combatant[] = []) => {
    const foes = malek ? malekDusmanlari(enemies) : durakSavascilari(stop, enemies);
    // Tablo akınında yalnız yüzenler suya; Karışık koşuda suya bağlı yaratık yok.
    const suda = j.route.kosu?.bant ? suCanlilari(foes) : undefined;
    return dispatch(createMapBattle([...durakPartisi(j), ...yoldaslar, ...foes], { ...harita, ...gorev, ruleToggles: akinKapali(harita.mapId), ...(suda?.size ? { suda } : {}) }, zar), { type: 'start_battle' }, zar, GM_CONTEXT);
  };
  const dene = (harita: HaritaYeri, zar: Rng, enemies = dusmanlar) => ({ harita, enemies, session: kur(harita, zar, enemies), yoldasla: (l: readonly Combatant[]) => kur(harita, kurulumRng(j), enemies, l) });
  const ilk = dene(stop.harita, rng);
  if (ilk.session.state.status !== 'setup' || malek) return ilk;
  if (j.route.kosu?.biyom) for (let l = seyrelt(dusmanlar); l; l = seyrelt(l)) {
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

/**
 * Durağın savaşı: herkes otomatik yerleşir ve savaş başlar. Kurulum tohumlu; savaşın zarları ekranın kendi zarı. Harita ve düşmanlar
 * yoldaşsız kurulumdan gelir (yoldaş ölçeği ve güzergâhı değiştirmez); haritaya sığmayan yoldaş o savaşta bekler (`createMapBattle`).
 */
export function akinOturumu(j: JourneyState, rng: Rng = kurulumRng(j)): Session | null {
  const s = savasKur(j, rng), yoldaslar = durakYoldaslari(j);
  if (!s || !yoldaslar.length || s.session.state.status === 'setup') return s?.session ?? null;
  const o = s.yoldasla(yoldaslar);
  return o.state.status !== 'setup' ? o : s.session;
}

/**
 * Görev YOLDAS-SIGMA: sıradaki savaşın kurulumundan (tahmin değil) üyelerin yoldaşlarının hâli: haritaya sığmayan `bekler`, dar yere
 * küçülerek giren girdiği boy; sorunsuz giren yazılmaz. Durak bittiyse sonraki durak kurulur.
 */
export function yoldasYerleri(j: JourneyState): Record<string, 'bekler' | Combatant['size']> {
  const st: JourneyState = j.stopDone ? { ...j, stop: j.stop + 1, stopDone: false } : j;
  const l = st.route.stops[st.stop] ? durakYoldaslari(st) : [];
  const s = l.length ? akinOturumu(st)?.state : undefined;
  const out: Record<string, 'bekler' | Combatant['size']> = {};
  for (const c of s ? l : []) { const o = s?.combatants[c.id]; if (!o) out[c.ownerId ?? ''] = 'bekler'; else if (o.size !== c.size) out[c.ownerId ?? ''] = o.size; }
  return out;
}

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

/** Savaşta yenilen düşman canavarlar (çağrılanlar hariç). */
const yenilenler = (s: BattleState): string[] => [...new Set(Object.values(s.combatants).flatMap((c) => (c.side === 'enemies' && !c.summon && c.monsterId && (c.hp <= 0 || c.knockedOut) ? [c.monsterId] : [])))];

/**
 * Biten savaştan motor komutu: sonuç, üye durumları, biten iksirler ve (son durak değilse) ödüller. Görevi başarısız olan savaş parti
 * ayaktaysa geçilmiş sayılır, ödülü yoktur; tamamlanan görev teklife bir eşya daha ekler (görev payı).
 */
export function akinSonucu(j: JourneyState, final: BattleState): JourneyCommand {
  const gorev = gorevSonucu(final);
  const won = final.status === 'finished' && (final.winner === 'party' || gorev === 'basarisiz');
  const statuses = uyeDurumlari(j, final);
  const yoldaslar = yoldasDurumlari(j, final);
  const harcanan = harcananlar(j, final);
  const party = j.party.map((m) => ({ ...m, status: statuses[m.id] ?? m.status, ...(yoldaslar[m.id] ? { yoldas: yoldaslar[m.id] } : {}), sheet: harcanan[m.id] ? { ...m.sheet, itemNames: m.sheet.itemNames.filter((n) => !harcanan[m.id]?.includes(n)) } : m.sheet }));
  return { type: 'battle_result', outcome: won ? 'won' : 'lost', statuses, xp: 0, ...(gorev ? { gorev } : {}), ...(Object.keys(harcanan).length ? { harcanan } : {}), ...(Object.keys(yoldaslar).length ? { yoldaslar } : {}),
    ...(won && gorev !== 'basarisiz' && !isFinalStop(j) && !j.route.kosu?.odulsuz ? { oduller: akinOdulleri(j, party, gorev === 'tamam', yenilenler(final)) } : {}) };
}
