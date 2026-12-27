/**
 * Görev P0: ek paket yorumlayıcısının ortak çekirdeği: ilkel alanlarının varsayılanları, formül, koşul, DC, hedef seçimi,
 * düğme gruplama ve savaş başı kurulumu (`withPaket`). Ağır bağımlılık yok (oluşturucu `create.ts` buradan içe aktarır).
 * Saf; zar `rng` ile.
 */
import { spells } from '../../data';
import type { Etki209 } from '../etki209';
import type { Etki211 } from '../etki211';
import { silahEsyasi, silahTabani } from '../../rules/silahKimlik';
import { levelIn } from '../classLevel';
import { gap64 } from '../adjacency';
import { sarmalOf } from '../ikiForm214';
import { isTargetable } from '../common';
import { turnKey } from '../economy';
import { auraCoreOn } from '../auraCore';
import { getMap } from '../../map/maps';
import { sizeRank } from '../forced';
import { DUGME_TETIKLERI, ILKELLER, ORTAK_ALANLAR, kaynakRefOf, type Tetik } from '../../content/ilkelSema';
import { boyut2On } from '../boyutSurum';
import { u1aOn, ucusAt, ucusBody } from '../flightPrim';
import { ruleVersion } from '../ruleVersion';
import { BOOK, hasBook, p12Features, twinSchoolOf } from './p12core';
import { p12On } from './p12surum';
import { kanca122On } from '../kanca122Surum';
import { kosul136 } from './p136hook';
import { yakindaOn } from '../yakindaSurum';
import { rollDice, rollTag, type Rng } from '../../rules/dice';
import type { ActiveEffect, BattleState, Combatant, ReactionSpec, UsableFeature } from '../types';
import type { Ilkel, PaketBag, PaketOzellik } from './bag';
import { ftToHex, hexToFt, adjacentFt, type HexScaleSrc } from '../../rules/hexScale';

export type { Ilkel, PaketBag, PaketOzellik };

/** Alanın değeri ya da şemadaki varsayılanı. */
export function val<T = unknown>(p: Ilkel, field: string): T {
  if (p[field] !== undefined) return p[field] as T;
  if (field === 'tetik') return ILKELLER[p.tur]?.tetikler[0] as T;
  if (field === 'hedef') return ILKELLER[p.tur]?.hedefler?.[0] as T;
  return (ILKELLER[p.tur]?.alanlar[field]?.varsayilan ?? ORTAK_ALANLAR[field]?.varsayilan) as T;
}
/**
 * Görev KUCUK-MOTOR 1 (198+; `sure: hedefSonrakiTurSonu`): taşıyanın SONRAKİ turunun sonuna dek. Sıra taşıyandayken konduysa içinde
 * bulunulan tur sayılmaz (`turAtla`; fırsat saldırısı, Hazırla, kendi turunda patlayan özellik).
 */
export const sonrakiTurSonu = (state: BattleState, targetId: string): Partial<ActiveEffect> =>
  ({ untilOwnTurnEnd: true, until: state.round + 1, ...(state.order[state.turnIndex] === targetId ? { turAtla: state.round } : {}) });
export const tetikOf = (p: Ilkel): Tetik => val<Tetik>(p, 'tetik');

const mod = (c: Combatant, a: string) => (c.modifiers as Record<string, number>)[a] ?? 0;
const castMod = (c: Combatant) => c.spellMod || Math.max(mod(c, 'int'), mod(c, 'wis'), mod(c, 'cha'));

/** Görev MC4: paket alt sınıfının sınıfının seviyesi (çoklu sınıfta `classLevels`; tek sınıfta karakter seviyesi). */
export const paketLevel = (c: Pick<Combatant, 'level' | 'classLevels' | 'paket'>): number => levelIn(c, c.paket?.altSinif);
/** Seviye tablosundan değer (`{ "3": x, "11": y }`: seviyeye göre en yüksek eşik). */
export function byLevel(v: unknown, level: number): unknown {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return v;
  return Object.entries(v as Record<string, unknown>).filter(([l]) => level >= Number(l)).sort((a, b) => Number(b[0]) - Number(a[0]))[0]?.[1];
}
/** Formül → zar ifadesi ya da sayı (belirteçler çözülür; şema sözdizimini doğrulamıştır). */
export function formul(v: unknown, c: Combatant): string {
  const x = byLevel(v, paketLevel(c));
  if (typeof x === 'number') return String(x);
  if (typeof x !== 'string') return '0';
  const s = x.replace(/\s+/g, '').replace(/\$(pbYari|pb|lvlYari|lvl2|lvl|hiz|canYari|wisYari1|str1|dex1|con1|int1|wis1|cha1|buyu1|str|dex|con|int|wis|cha|buyu)/g, (_, k: string) => {
    switch (k) {
      // YAKINDA-SIFIR Tur 4 (136 verisi): yürüme hızı; değiştiricinin en az 1'i; WIS değiştiricisinin yarısı (en az 1).
      case 'hiz': return String(Math.max(0, c.speed));
      // YAKINDA-SIFIR Tur 5: en yüksek canın yarısı (aşağı, en az 1).
      case 'canYari': return String(Math.max(1, Math.floor(c.maxHp / 2)));
      case 'wisYari1': return String(Math.max(1, Math.floor(mod(c, 'wis') / 2)));
      case 'buyu1': return String(Math.max(1, castMod(c)));
      case 'str1': case 'dex1': case 'con1': case 'int1': case 'wis1': case 'cha1': return String(Math.max(1, mod(c, k.slice(0, 3))));
      case 'pb': return String(c.proficiency);
      case 'pbYari': return String(Math.max(1, Math.floor(c.proficiency / 2)));
      case 'lvl': return String(paketLevel(c));
      // P12: seviyenin yarısı (aşağı, en az 1).
      case 'lvlYari': return String(Math.max(1, Math.floor(paketLevel(c) / 2)));
      case 'lvl2': return String(2 * paketLevel(c));
      case 'buyu': return String(Math.max(0, castMod(c)));
      default: return String(Math.max(0, mod(c, k)));
    }
  });
  // Zar terimi tek; sabitler toplanır ("2+1d6-1" → "1d6+1").
  const terms = s.match(/[+-]?[^+-]+/g) ?? [];
  let dice = '';
  let flat = 0;
  for (const t of terms) {
    if (t.includes('d')) dice = t.replace(/^\+/, '');
    else flat += Number(t) || 0;
  }
  if (!dice) return String(flat);
  return flat ? `${dice}${flat > 0 ? '+' : ''}${flat}` : dice;
}
/** Sayı (zarlıysa ortalama değil: zar atılır). */
export const enCokla = (expr: string, enCok: unknown): string => (typeof enCok === 'number' && /^-?\d+$/.test(expr) ? String(Math.min(enCok, Number(expr))) : expr);
export function amount(v: unknown, c: Combatant, rng?: Rng, kind: 'damage' | 'heal' = 'heal'): number {
  const f = formul(v, c);
  if (!f.includes('d')) return Number(f) || 0;
  if (!rng) return Math.floor(rollDice(f, () => 0.5).total);
  return rollDice(f, rollTag(rng, { kind, by: c.id })).total;
}
/** Sabit sayı (zarsız; zarlıysa ortalama). */
export const flatNum = (v: unknown, c: Combatant): number => amount(v, c);

/** Kurtulma DC'si: "buyu" (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı, yetenek listesi (8 + PB + en iyisi). */
export function dcOf(save: Record<string, unknown> | undefined, c: Combatant): number {
  const dc = save?.dc ?? 'buyu';
  if (typeof dc === 'number') return dc;
  if (Array.isArray(dc)) return 8 + c.proficiency + Math.max(...dc.map((a) => mod(c, a as string)));
  return c.spellSaveDc ?? 8 + c.proficiency + Math.max(mod(c, 'int'), mod(c, 'wis'), mod(c, 'cha'));
}

export const alive = (c: Combatant | undefined): c is Combatant => !!c && c.hp > 0 && c.life !== 'dead' && !c.summon?.gone && isTargetable(c);
export const within = (state: BattleState, a: Combatant, b: Combatant, ft: number | undefined): boolean =>
  ft === undefined || !state.map || !a.pos || !b.pos || hexToFt(gap64(state, a, b), state) <= ft;

/** Etki kimlikleri. */
export const effId = (key: string, i: number, ownerId?: string): string => `pk:${key}#${i}${ownerId ? `:${ownerId}` : ''}`;
export const markId = (actorId: string, id: string): string => `pk-isaret:${id}:${actorId}`;
export const formId = (actorId: string, id: string): string => `pk-bicim:${id}:${actorId}`;
export const usedKey = (key: string, i: number): string => `pk:${key}#${i}`;

/** P6: savaş haritasının bölgesi (`harita/<bolge>/`; koşul `harita:<bölge>`). */
function mapRegion(state: BattleState): string | undefined {
  if (!state.map) return undefined;
  try { return getMap(state.map.id).bolge; } catch { return undefined; }
}

/** KANCA-122: 5 ft içinde bilinci açık (Unconscious değil, ayakta) bir dost. */
export function allyNear(state: BattleState, actor: Combatant): boolean {
  return Object.values(state.combatants).some((o) => o.id !== actor.id && o.side === actor.side && alive(o) && !o.conditions.includes('Unconscious')
    && !o.summon?.intangible && !!o.pos && !!actor.pos && adjacentFt(gap64(state, o, actor), state));
}
/** KANCA-122: bir yaratık tarafından yutulmuş (Swallow etkisi `swallowedBy`; yutan ölüp ceset kalmışsa değil). */
export const swallowedNow = (c: Combatant): boolean => !!c.effects?.some((e) => !!e.swallowedBy && !e.swallow?.corpse);
/**
 * KANCA-122 (A1b, 122+): eşya özelliği bir silaha bağlıysa (`silah`: KARAR104 bağı; null = uygun silah yok) isabet ilkelleri yalnız o
 * silahla yapılan saldırıda. Bağsız özellik (alt sınıf, yüzük, zırh…) ve 121 ve altı: her saldırı.
 */
export function featWeaponOk(state: BattleState, feat: Pick<PaketOzellik, 'silah'>, weaponId: string | undefined): boolean {
  if (feat.silah === undefined || !kanca122On(state)) return true;
  return feat.silah !== null && weaponId === feat.silah;
}

const LANETLER = new Set(['spells:bestow-curse']);
/** KUCUK-MOTOR 2 (199): bu yaratığı `a` lanetledi: paket işareti `kargis` (Sonsuz Lanet), süren Hex ya da Bestow Curse. */
export function lanetledim(a: Combatant, t: Combatant): boolean {
  return !!t.effects?.some((e) => e.id === markId(a.id, 'kargis') || (e.sourceId === a.id && LANETLER.has(e.id)))
    || (a.concentration?.targetId === t.id && a.concentration.spell === 'Hex');
}
/** Koşullar (hepsi). `target`: isabet/hedef; `adv`: saldırı avantajlıydı. */
export function kosulOk(state: BattleState, actor: Combatant, p: Ilkel, target?: Combatant, adv = false, /** GECE-KATALOG-KALAN (110): isabet kritik. */ crit = false): boolean {
  for (const k of (p.kosul as string[] | undefined) ?? []) {
    // Görev YAKINDA-SIFIR (136; `p136.ts`, yalnız `paket.s136` verisinde): ışık, su, yükseklik, gizlilik, hedef durumu sözcükleri.
    const r136 = kosul136(state, actor, k, target);
    if (r136 !== undefined) { if (!r136) return false; continue; }
    // GECE-KATALOG-KALAN (110; yalnız `paket.s110` eşya kancalarının verisinde): can, kalkan ve hedef koşulları.
    if (k === 'yariCan' && !(actor.hp <= actor.maxHp / 2)) return false;
    if (k === 'yarali' && !(actor.hp < actor.maxHp)) return false;
    if (k === 'kalkansiz' && actor.shieldHeld && !actor.shieldOff) return false;
    if (k === 'kritik' && !crit) return false;
    // Görev YAKINDA-SIFIR (136 verisi): isabet kritik değil.
    if (k === 'kritikDegil' && crit) return false;
    if (k === 'hedefYariCan' && !(target && target.hp <= target.maxHp / 2)) return false;
    if (k === 'hedefTamCan' && !(target && target.hp >= target.maxHp)) return false;
    if (k === 'hedefOynamadi' && !(target && state.round === 1 && state.order.indexOf(target.id) > state.turnIndex)) return false;
    if (k.startsWith('hedefDurum:') && !(target && k.slice(11).split('/').some((x) => target.conditions.includes(x)))) return false;
    if (k.startsWith('hedefTur:') && !(target && k.slice(9).split('/').includes((target.creatureType ?? '').toLowerCase()))) return false;
    if (k.startsWith('hedefBoyut:') && !(target && sizeRank(target.size) >= sizeRank(k.slice(11) as Combatant['size']))) return false;
    if (k === 'ofke' && !actor.rage) return false;
    if (k === 'yarimCanAlti' && !(actor.hp < actor.maxHp / 2)) return false;
    if (k === 'zirhsiz' && !actor.paket?.zirhsiz) return false;
    if (k === 'avantajli' && !adv) return false;
    if (k === 'konsantrasyon' && !actor.concentration) return false;
    // KANCA-122 (122+): hedefsiz bağlamda (pasif, düğme) `dostBitisik` = senin 5 ft içinde bilinci açık bir dost.
    if (k === 'dostBitisik' && !target && kanca122On(state)) { if (!allyNear(state, actor)) return false; continue; }
    if (k === 'dostBitisik' && !(target && Object.values(state.combatants).some((o) => o.id !== actor.id && o.side === actor.side && alive(o) && o.pos && target.pos && adjacentFt(gap64(state, o, target), state)))) return false;
    // KANCA-122 (122+): kendinde durumlardan biri; seni yutan yaratığın içindesin; hedef seni tutuyor (Grappled kaynağı).
    if (k.startsWith('kendiDurum:') && !(kanca122On(state) && k.slice(11).split('/').some((x) => actor.conditions.includes(x)))) return false;
    if (k === 'yutuldu' && !(kanca122On(state) && swallowedNow(actor))) return false;
    if (k === 'hedefTutan' && !(kanca122On(state) && !!target && actor.grapple?.by === target.id)) return false;
    if (k.startsWith('bicim:') && !actor.effects?.some((e) => e.id === formId(actor.id, k.slice(6)))) return false;
    if (k.startsWith('isaretli:') && !target?.effects?.some((e) => e.id === markId(actor.id, k.slice(9)))) return false;
    // P6: bu tur büyü (her büyü: komut sonu işareti `pk-buyu`; slotlu: `economy.slotTurn`), harita bölgesi.
    if (k === 'buyuTurunda' && actor.traitTurns?.['pk-buyu'] !== turnKey(state)) return false;
    if (k === 'seviyeliBuyuTurunda' && actor.economy.slotTurn !== turnKey(state)) return false;
    if (k.startsWith('harita:') && mapRegion(state) !== k.slice(7)) return false;
    // P7: hedef sahibinden büyük.
    if (k === 'hedefBuyuk' && !(target && sizeRank(target.size) > sizeRank(actor.size))) return false;
    // P9: bu tur Flurry of Blows (kalan vuruş tanımlı), savaşın ilk turu.
    if (k === 'flurryVurusu' && actor.economy.flurryLeft === undefined) return false;
    if (k === 'ilkTur' && state.round !== 1) return false;
    // KUCUK-MOTOR 2 (199 verisi): hedefi sen lanetledin.
    if (k === 'lanetledim' && !(target && lanetledim(actor, target))) return false;
    // Görev HEX-TAKIM (214 verisi): hedef senin zincirinin sarmalında.
    if (k === 'sarmalimda' && !(target && sarmalOf(state, actor.id)?.t.id === target.id)) return false;
    // P11: zar yarışını kazandığın hedef (`zarYarisi`).
    if (k === 'zarYarisi' && !target?.effects?.some((e) => e.id === `pk-yaris:${actor.id}`)) return false;
  }
  return true;
}

/** Kaynak anahtarı (yerel `kaynak` ilkeli → `pk-…`, yoksa sınıf kaynağı). */
export const resKey = (c: Combatant, id: string): string => c.paket?.kaynaklar?.[id] ?? id;
export function costOf(c: Combatant, p: Ilkel): { id: string; cost: number } | null {
  // Kuyruk U1a: `ucus.kullanim` örtük kaynağı da (`kullanim-<id>`).
  const k = kaynakRefOf(p);
  return k ? { id: resKey(c, k.id), cost: k.maliyet ?? 1 } : null;
}
export const canPay = (c: Combatant, p: Ilkel): boolean => { const k = costOf(c, p); return !k || (c.resources[k.id] ?? 0) >= k.cost; };
/** Turda bir kez: bu tur kullanıldı mı (`trait_turn`). */
export const usedThisTurn = (state: BattleState, c: Combatant, key: string, i: number): boolean => c.traitTurns?.[usedKey(key, i)] === turnKey(state);

/** Düğme: özellik × düğme tetiği; ilkellerin sırası korunur. */
/** 198+: aynı tetikte ikinci düğme (`dugme`: Peri Cazibesi Korkut / Büyüle). */
export interface Dugme { key: string; feat: PaketOzellik; tetik: Tetik; prims: Array<{ p: Ilkel; i: number }> }
export const dugmeKey = (featKey: string, tetik: string, dugme?: string): string => `pk:${featKey}:${tetik}${dugme ? `:${dugme}` : ''}`;
export function dugmeler(bag: PaketBag | undefined): Dugme[] {
  const out: Dugme[] = [];
  for (const f of bag?.ozellikler ?? []) for (const t of DUGME_TETIKLERI) {
    const prims = f.ilkeller.map((p, i) => ({ p, i })).filter((x) => tetikOf(x.p) === t);
    for (const ad of new Set(prims.map((x) => x.p.dugme as string | undefined))) out.push({ key: dugmeKey(f.key, t, ad), feat: f, tetik: t, prims: prims.filter((x) => x.p.dugme === ad) });
  }
  return out;
}
export const dugmeOf = (c: Combatant, key: string): Dugme | undefined => dugmeler(c.paket).find((d) => d.key === key);

/** Düğmenin hedef ihtiyacı: yaratık (tek hedef) ve/veya altıgen. */
export function dugmeNeeds(d: Dugme): { target: 'ally' | 'enemy' | 'any' | null; hex: boolean } {
  let target = null as 'ally' | 'enemy' | 'any' | null;
  let hex = false;
  for (const { p } of d.prims) {
    // KATALOG-GUC (218): büyü etkisi kaldıran düğme: herhangi bir yaratık ya da altıgen.
    if (p.tur === 'buyuKaldir') { if (p.alan === true) hex = true; else target = 'any'; continue; }
    const h = val<string>(p, 'hedef');
    const want = h === 'dusman' || h === 'vurulan' ? 'enemy' : h === 'dost' || h === 'dostVeyaKendi' ? 'ally' : null;
    if (want) target = target && target !== want ? 'any' : want;
    // METIN-DUZELT PR G (212): koşu yönü, sıçrama varışı; başkasını ışınlama (herhangi bir yaratık + varış).
    if (p.tur === 'isinlan' && p.baskasi === true) target = 'any';
    if (h === 'alan' || p.tur === 'isinlan' || p.tur === 'hucum' || p.tur === 'sicrayisSaldirisi' || p.tur === 'yuzeyOlustur' || (p.tur === 'alanKurtulma' && p.sekil !== 'yayilim')) hex = true;
  }
  return { target, hex };
}
/** Arayüz ve yapay zekâ: düğme hedef ister mi (`imzaTargeted` karşılığı). */
export const paketTargeted = (c: Combatant, key: string): boolean => { const d = dugmeOf(c, key); return !!d && dugmeNeeds(d).target !== null; };
export function paketHex(c: Combatant, key: string): 'hex' | 'after' | null {
  const d = dugmeOf(c, key);
  if (!d) return null;
  const n = dugmeNeeds(d);
  return n.hex ? (n.target ? 'after' : 'hex') : null;
}

/** Savaşçının paket özellikleri (düğmeler). */
export function paketFeatures(c: Combatant): UsableFeature[] {
  return dugmeler(c.paket).map((d) => {
    const pay = d.prims.find((x) => kaynakRefOf(x.p));
    return { key: d.key, name: (d.prims[0]?.p.ad as string | undefined) ?? d.feat.ad, type: d.tetik === 'eylem' ? 'action' : d.tetik === 'bonus' ? 'bonus' : 'free',
      ...(pay ? { resource: resKey(c, (kaynakRefOf(pay.p) as { id: string }).id) } : {}),
      effect: { kind: 'paket' as const, ...((n) => ({ ...(n.target ? { target: n.target } : {}), ...(n.hex ? { hex: n.target ? 'after' as const : 'hex' as const } : {}) }))(dugmeNeeds(d)),
        // Görev TEMIZLIK-DND D (137 verisi): Attack eyleminin bir saldırısı yerine (`economy.ts`).
        ...(d.tetik === 'eylem' && d.prims.some((x) => x.p.saldiriYerine === true) ? { saldiriYerine: true as const } : {}) } };
  });
}

// ------------------------------------------------------------------ pasif etkiler

/** Pasif ilkelin süren etki gövdesi (yoksa null: başka yoldan çalışır). */
export function passiveBody(p: Ilkel, c: Combatant, state?: BattleState): Partial<ActiveEffect> | null {
  switch (p.tur) {
    case 'direnc': {
      const tip = val<string>(p, 'tip');
      // P11 (sürüm 42+): büyü kaynaklı hasara direnç (sözde tür `buyu`, `zones.ts` `profileIn`).
      const turler = [...((p.turler as string[] | undefined) ?? []), ...(p.hasarKaynagi === 'buyu' && (!state || ruleVersion(state) >= 42) ? ['buyu'] : [])];
      // Görev BOSS-ESYA-KANCA (113): sabit azaltma (direnç sonrası; `damageProfile.flat`, Çatlak Element Taşı yolu).
      if (tip === 'azalt') return { k109: { flatReduce: Object.fromEntries(turler.map((t) => [t, flatNum(p.miktar, c)])) } } as Partial<ActiveEffect>;
      // Görev YAKINDA-SIFIR (136 verisi): direnç delme (`zones.ts` `profileIn` → `pierced`; bağışıklık kalır).
      if (tip === 'del') return { k109: { pierceResist: { types: turler } } } as Partial<ActiveEffect>;
      // KATALOG-GUC (218 verisi): yalnız yüzey tepkimesinin hasarına.
      if (p.tepkime === true) return { e218: { tepkimeBagisik: turler[0] } };
      return tip === 'bagisiklik' ? { immuneDamage: turler } : tip === 'zaaf' ? { vulnerable: turler } : { resist: turler };
    }
    case 'zarEtkisi': return zarBody(p, c);
    // Kuyruk U1a (sürüm 61+): kademe parametreleri (`flightPrim.ts`); 60 ve altı yalnız `hizFt`.
    case 'ucus': return state && u1aOn(state) ? ucusBody(ucusAt(p, paketLevel(c)), c.speed, (v) => flatNum(v, c))
      : { fly: p.hizFt === undefined || p.hizFt === 'yurume' ? c.speed : flatNum(p.hizFt, c) };
    case 'hiz': return { speedFt: flatNum(p.artiFt, c), ...(typeof p.ziplamaFt === 'number' ? { jumpPlus136: p.ziplamaFt } : {}) };
    // Görev BOYUT-GERCEK-2 (190+): Huge gücü asıl boyuttan iki kademe.
    // BOYUT-ALT-SINIF (193 verisi): `K` bir kademe küçülme.
    case 'boyut': return { size: p.boyut === 'K' ? -1 : state && boyut2On(state) && p.boyut === 'H' ? 2 : 1, ...(p.ekHasar ? { hitDie: formul(p.ekHasar, c) } : {}), ...(typeof p.erisimFt === 'number' ? { reachPlus: p.erisimFt } : {}) };
    // P6: engelden geçme (`phase.ts`; zorlu arazi) ve fırsat saldırısı yok.
    case 'engeldenGec': return { phase: p.zorluArazi === false ? {} : { difficult: true }, ...(p.firsatYok === false ? {} : { noProvoke: true }) };
    case 'aura': return state && !auraCoreOn(state) ? null : { auras: [auraSpec(p, c, 0, state)] as unknown as ActiveEffect['auras'] };
    // P7: büyülü vuruş, koruma, algı, saldırmadan kurtulma.
    case 'buyuluVurus': return { pkMagic: val<string[]>(p, 'kapsam') ?? ['kendi'] };
    case 'koruma': return { ...(p.kritikBagisikligi ? { noCrit: true } : {}), ...(p.agYurur === true ? { webWalker: true as const } : {}), ...(p.bitkiYurur === true ? { plantWalker: true as const } : {}), ...(typeof p.konsantrasyonBonusu === 'number' ? { concBonus: p.konsantrasyonBonusu } : {}), ...(p.itmeDirenci && (!state || ruleVersion(state) >= 42) ? { pkPushResist: true } : {}), ...(p.konsantrasyonAvantaji ? { concAdv: true } : {}),
      ...(Array.isArray(p.durumAvantaji) || p.buyulereAvantaj ? { saveAdvAgainst: [...((p.durumAvantaji as string[] | undefined) ?? []), ...(p.buyulereAvantaj ? ['spell'] : [])] } : {}),
      // YAKINDA-SIFIR Tur 4 (136 verisi): durum bağışıklığı, zorla harekete bağışıklık/kısalma, kolay zemin, su üstü, çarpma eki.
      ...(Array.isArray(p.durumBagisikligi) ? { immune: p.durumBagisikligi as string[] } : {}),
      ...(p.itmeBagisikligi === true ? { k109: { forcedImmune: true } } : {}),
      ...(typeof p.itmeAzaltFt === 'number' ? { pushShorten136: p.itmeAzaltFt } : {}),
      ...(typeof p.kolayZemin === 'string' && p.kolayZemin ? { normalTiles: [...p.kolayZemin] } : {}),
      ...(p.suUstu === true ? { waterWalk: true as const } : {}),
      ...(p.carpmaEk !== undefined ? { carpmaEk136: formul(p.carpmaEk, c) } : {}), ...(typeof p.itmeEnCokFt === 'number' ? { e218: { itmeEnCokFt: p.itmeEnCokFt } } : {}), ...koruma209(p) } as Partial<ActiveEffect>;
    case 'algi': return { ...(typeof p.karanlikGorusFt === 'number' ? { darkvision: p.karanlikGorusFt } : {}),
      // METIN-DUZELT PR F (209 verisi): yaratığın kendi karanlık görüşüne eklenir.
      ...(typeof p.karanlikEkFt === 'number' ? { darkvision: Math.max(0, c.darkvision) + p.karanlikEkFt } : {}), ...(typeof p.gercekGorusFt === 'number' ? { pkTruesight: p.gercekGorusFt } : {}),
      ...(p.gorunmezGor ? { seeInvisible: true } : {}),
      // YAKINDA-SIFIR (136 verisi): ışık yayma (altıgen; `litHexes`).
      ...(typeof p.isikFt === 'number' ? { light: Math.max(0, Math.floor(ftToHex(p.isikFt, state ?? null))) } : {}),
      ...(typeof p.losFt === 'number' ? { lightDim: Math.max(0, Math.floor(ftToHex(p.losFt, state ?? null))) } : {}),
      // YAKINDA-SIFIR Tur 5 (136 verisi): titreşim duyusu (Tremorsense; süren etkide ve savaş başında `senses`).
      ...(typeof p.titresimFt === 'number' ? { tremorsense: p.titresimFt } : {}),
      // KATALOG-GUC (218 verisi): buhar görüşünü kesmez.
      ...(typeof p.buharGozuFt === 'number' ? { e218: { buharGozuFt: p.buharGozuFt } } : {}) };
    // METIN-DUZELT PR F (209 verisi): alan büyülerine hedef başına hasar (DC ve saldırı eki savaşçı kurulurken).
    // METIN-DUZELT PR H (211 verisi): hedefin durumuna ya da büyünün hasar türüne bağlı DC eki.
    case 'buyuGucu': if (p.yalnizMenzilli === true) return { e218: { menzilliBuyu: Number(p.saldiriBonusu ?? 0) } };
      return p.durumDc || p.turDc ? { e211: { ...(p.durumDc ? { hedefDc: p.durumDc } : {}), ...(p.turDc ? { turDc: p.turDc } : {}) } } as Partial<ActiveEffect>
      : typeof p.alanHasar === 'number' ? { e209: { alanHasar: p.alanHasar } } : null;
    case 'saldirmadanSave': return { sanctuary: { dc: dcOf(p.save as Record<string, unknown>, c) } };
    // YAKINDA-SIFIR (136 verisi): beceri bonusu ve avantajı (koşullu da; `rules/skills.ts` `skillBonus`, `checkAdvSkill`).
    case 'beceriBonusu': {
      if (state && !yakindaOn(state)) return null;
      const list = String(p.beceriler ?? '').split(',').map((x) => x.trim()).filter(Boolean);
      if (!list.length) return null;
      return { ...(typeof p.miktar === 'number' ? { skillPlus136: Object.fromEntries(list.map((k) => [k, p.miktar as number])) } : {}),
        ...(p.avantaj === true ? { checkAdvSkill: list.map((skill) => ({ skill })) } : {}) } as Partial<ActiveEffect>;
    }
    // P9 (sürüm 38+): ek tepki hakkı, Flurry ek vuruşu.
    case 'tepkiHakki': return state && !p9On(state) ? null : val<boolean>(p, 'herTur') === false ? null : { pkReactive: true };
    case 'flurryEk': return state && !p9On(state) ? null : { pkFlurry: flatNum(p.ekVurus, c) };
    default: return null;
  }
}
/** Görev METIN-DUZELT PR F (209 verisi): `koruma` ilkelinin "sana işlemez" alanları (`etki209.ts`). */
const KORUMA209 = ['yanmaz', 'canTavani', 'acInmez', 'sesItmez', 'isinlanmaz', 'uzunAtlamaz'] as const;
function koruma209(p: Ilkel): Partial<ActiveEffect> {
  const e: Etki209 = { ...(typeof p.zeminYok === 'string' && p.zeminYok ? { zeminYok: p.zeminYok.split(',').map((x) => x.trim()) } : {}),
    ...Object.fromEntries(KORUMA209.filter((k) => p[k] === true).map((k) => [k, true])) };
  return Object.keys(e).length ? { e209: e } : {};
}
/** Kuyruk P9: yeni ilkellerin kural sürümü kapısı. */
export const P9_VERSION = 38;
export const p9On = (state: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(state) >= P9_VERSION;
/** Kuyruk P10: ilkel genişletme 4 kapısı (kural sürümü 39). */
export const p10On = (state: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(state) >= 39;
/** Kuyruk P9: koşulsuz pasif `zarEtkisi.inisiyatifAvantaji` (savaş başında, paket henüz eşitlenmeden). */
export const paketInitAdv = (c: Combatant): boolean => !!c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.tur === 'zarEtkisi' && p.inisiyatifAvantaji === true && tetikOf(p) === 'pasif' && !p.kosul));

/**
 * KANCA-122 D (122+): silaha bağlı eşya özelliğinin pasif saldırı avantajı yalnız o silahla (`attackAdvWeapon`; Bükrek Dişi
 * Kurtuluş Dişi). Bağsız özellik ve 121 ve altı: gövde aynen (`attackAdv` bütün saldırılara).
 */
export function boundPassive(state: BattleState, feat: Pick<PaketOzellik, 'silah'>, body0: Partial<ActiveEffect> | null, p?: Ilkel): Partial<ActiveEffect> | null {
  // KATALOG-GUC (218 verisi): Kozmik Alev Çatlağı'nın kapattığı pasif.
  const body = body0 && p?.catlakKapatir === true ? { ...body0, e218: { ...body0.e218, catlakKapatir: true as const } } : body0;
  if (!body?.attackAdv || feat.silah === undefined || !kanca122On(state)) return body;
  const { attackAdv: _a, ...rest } = body;
  return { ...rest, attackAdvWeapon: feat.silah ?? '' };
}

/** zarEtkisi alanları → süren etki. */
export function zarBody(p: Ilkel, c: Combatant): Partial<ActiveEffect> {
  const out: Record<string, unknown> = {};
  const abs = (p.kurtulmalar as string[] | undefined) ?? ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  if (p.acBonusu !== undefined) out.ac = flatNum(p.acBonusu, c);
  if (p.kurtulmaBonusu !== undefined) { const n = flatNum(p.kurtulmaBonusu, c); out.saveMod = Object.fromEntries(abs.map((a) => [a, n])); }
  const av = (p.avantaj as string[] | undefined) ?? [];
  if (av.includes('saldiri')) out.attackAdv = true;
  if (av.includes('kurtulma')) out.saveAdv = abs;
  if (av.includes('kontrol')) out.checkAdv = abs;
  const dv = (p.dezavantaj as string[] | undefined) ?? [];
  if (dv.includes('saldiri')) out.attackDis = {};
  if (dv.includes('kurtulma')) out.saveDis = abs;
  // P6: d20 alt sınırı ve kritik eşiği.
  if (typeof p.d20AltSinir === 'number') out.pkD20Min = { value: p.d20AltSinir, on: (val<string[]>(p, 'd20Icin') ?? ['saldiri', 'kurtulma', 'kontrol']).map((x) => (x === 'saldiri' ? 'attack' : x === 'kurtulma' ? 'save' : 'check')) };
  if (typeof p.kritikAralik === 'number') out.pkCritOn = p.kritikAralik;
  // YAKINDA-SIFIR (136 verisi): silah/silahsız vuruş hasarından sabit düşüş (en az 1).
  if (p.hasarCezasi !== undefined) out.damagePenalty = { die: String(Math.max(0, flatNum(p.hasarCezasi, c))), weaponOnly: true, min: 1 };
  // YAKINDA-SIFIR Tur 4 (136 verisi): ışık yayma, süreli direnç, iyileştirme eki (yan el değiştiricisi kurulumda, `itemStat136`).
  if (typeof p.isik === 'number') out.light = Math.max(0, Math.floor(ftToHex(p.isik, null)));
  if (Array.isArray(p.direncler) && p.direncler.length) out.resist = p.direncler;
  if (typeof p.iyilestirmeEki === 'number') out.healPlus136 = p.iyilestirmeEki;
  // YAKINDA-SIFIR Tur 5 (136 verisi): zayıflık, saldırana dezavantaj, çılgınlık (Berserker Axe).
  if (Array.isArray(p.zaaflar) && p.zaaflar.length) out.vulnerable = p.zaaflar;
  if (p.saldiranaDez === true) out.attackedDis = true;
  if (p.cilginlik === true) out.berserk136 = true;
  // KANCA-122 (122+ verisi): bir sonraki turunun başına kadar tepki yok.
  if (p.tepkiYok === true) { out.noReactions = true; out.untilOwnTurnStart = true; }
  // METIN-DUZELT PR H (211 verisi): büyü DC'si ve büyü saldırısı cezası, ateşle patlayan işaret, çevresindeki düşmanın zayıf noktası.
  const e211: Etki211 = { ...(typeof p.buyuDc === 'number' ? { buyuDc: p.buyuDc } : {}), ...(typeof p.buyuSaldiri === 'number' ? { buyuSaldiri: p.buyuSaldiri } : {}),
    ...(p.atesPatlar ? { atesPatlar: p.atesPatlar as Etki211['atesPatlar'] } : {}), ...(p.zayifNokta ? { zayifNokta: p.zayifNokta as Etki211['zayifNokta'] } : {}) };
  if (Object.keys(e211).length) out.e211 = e211;
  // KATALOG-GUC (218 verisi): ölüm kurtarması da dezavantajlı.
  if (p.olumDez === true) out.e218 = { olumDez: true };
  if (typeof p.buyuOkulu === 'string') out.e218 = { okulDez: p.buyuOkulu };
  if (p.buyuyeBagli === true && typeof p.olayBuyu === 'string') out.concentration = p.olayBuyu;
  if (p.zar !== undefined) {
    const on = ((val<string[]>(p, 'zarIcin')) ?? ['saldiri', 'kurtulma']).map((x) => (x === 'saldiri' ? 'attack' : x === 'kurtulma' ? 'save' : 'check'));
    out.dice = { die: formul(p.zar, c), sign: val<string>(p, 'zarYonu') === 'eksi' ? -1 : 1, on, ...(p.yalnizBuyuSaldirisi === true ? { buyu: true } : {}) };
  }
  return out as Partial<ActiveEffect>;
}
/** aura ilkeli → K53 `AuraSpec`. */
export function auraSpec(p: Ilkel, c: Combatant, i: number, s: HexScaleSrc): Record<string, unknown> {
  const zaman = val<string>(p, 'zaman');
  const trigger = zaman === 'turBasi' ? 'turnStart' : zaman === 'turSonu' ? 'turnEnd' : zaman === 'girince' ? 'enter' : 'passive';
  const filter = ({ dostlar: 'allies', dusmanlar: 'enemies', hepsi: 'all', digerleri: 'others' } as Record<string, string>)[val<string>(p, 'suzgec')] ?? 'allies';
  const n = () => Math.max(1, flatNum(p.miktar, c));
  const etki = p.etki as string;
  const effect = etki === 'kurtulmaBonusu' ? { kind: 'saveBonus', amount: n() }
    : etki === 'hasar' ? { kind: 'damage', dice: formul(p.zar, c), type: p.hasarTuru, ...((p.save as { yari?: boolean } | undefined)?.yari ? { half: true } : {}) }
      : etki === 'durum' ? { kind: 'condition', condition: p.durum }
        : etki === 'durumBagisikligi' ? { kind: 'conditionImmune', conditions: p.durumlar }
          : etki === 'gecicCan' ? { kind: 'tempHp', amount: n() }
            : etki === 'iyilestirmeYok' ? { kind: 'noHeal' }
              : etki === 'olumKurtulmaAvantaji' ? { kind: 'deathSaveAdv' }
                : etki === 'olumKurtulmaDezavantaji' ? { kind: 'deathSaveDis' }
                  : etki === 'direnc' ? { kind: 'resist', types: [...((p.turler as string[] | undefined) ?? []), ...(p.hasarKaynagi === 'buyu' ? ['buyu'] : [])] }
                    : etki === 'hizSifir' ? { kind: 'speedZero' }
                    : etki === 'kurtulmaDezavantaji' ? { kind: 'saveDis', ...(Array.isArray(p.durumlar) && p.durumlar.length ? { conditions: p.durumlar } : {}) } : { kind: 'moral', amount: n() };
  const save = p.save as Record<string, unknown> | undefined;
  return { id: `pk-aura:${c.id}:${i}`, name: (p.ad as string | undefined) ?? 'Aura', radius: Math.max(0, Math.floor(ftToHex(flatNum(p.yaricapFt, c), s))), filter, trigger, effect,
    ...(save ? { save: { ability: save.yetenek, dc: dcOf(save, c) } } : {}), ...(p.cesaret !== undefined ? { cesaret: p.cesaret } : {}),
    ...(typeof p.hedefDurum === 'string' ? { requires: p.hedefDurum } : {}),
    ...(p.korkan === true ? { korkan: true } : {}),
    // YAKINDA-SIFIR (136 verisi): yalnız bu yaratık türleri.
    ...(Array.isArray(p.yaratikTurleri) ? { requiresType: p.yaratikTurleri } : {}),
    // KANCA-122 (122+ okunur, `auraCore.ts`): duyulan aura ve sahibinin canına bağlı DC kademesi.
    ...(p.duyma === true ? { duyma: true } : {}), ...(typeof p.dcKademe === 'number' && p.dcKademe > 0 ? { dcKademe: p.dcKademe } : {}) };
}

/** Tepki ilkeli → `ReactionSpec` (banaIsabet/hasarAldim; dostaIsabet kanca ile). */
export function reactionOf(p: Ilkel, c: Combatant, key: string, i: number, name: string): ReactionSpec | null {
  const olay = val<string>(p, 'olay');
  const etki = p.etki as string;
  const k = costOf(c, p);
  const base = { id: usedKey(key, i), name, ...(k ? { resource: k.id } : {}),
    ...(val<string>(p, 'saldiri') === 'yakin' ? { melee: true } : val<string>(p, 'saldiri') === 'menzilli' ? { ranged: true } : {}) };
  if (olay === 'banaIsabet') {
    if (etki === 'acBonusu') return { ...base, kind: 'parry', acBonus: flatNum(p.miktar, c), ...(p.buyuyeKarsi === true ? { buyu: true } : {}), ...(typeof p.menzilFt === 'number' ? { menzilFt: p.menzilFt } : {}), ...(p.yariyaDa === true ? { yariya: true } : {}) } as ReactionSpec;
    if (etki === 'hasarAzalt') return { ...base, kind: 'reduce', dice: formul(p.miktar, c), ...(p.turler ? { types: p.turler as string[] } : {}) } as ReactionSpec;
    if (etki === 'yariya') return { ...base, kind: 'halve' } as ReactionSpec;
    if (etki === 'direnc') return { ...base, kind: 'resist' } as ReactionSpec;
  }
  if (olay === 'hasarAldim' && etki === 'karsiVurus') return { ...base, kind: 'retaliate' } as ReactionSpec;
  return null;
}

/** Kuyruk S2: eldeki silah kimlikleri (yakın dövüş süzgeci isteğe bağlı; silahsız ve büyü saldırısı hariç). */
/** `feat`: Görev KUSANMA: büyülü silahın gücü yalnız kendi silahına (aynı tabandan düz silaha değil). */
function weaponIdsFor(c: Combatant, only: string | undefined, meleeOnly: boolean, feat?: string | null): string[] {
  const ids = c.weaponOptions.filter((o) => o.weaponId && o.weaponId !== 'unarmed-strike' && o.weaponId !== 'improvised' && !o.spell && (!meleeOnly || !o.ranged))
    .map((o) => o.weaponId as string);
  return [...new Set(ids)].filter((id) => (!only || silahTabani(id) === only) && (!feat || !silahEsyasi(feat) || id === feat));
}

/** Kuyruk S2 `silahFirlat`: Thrown seçeneği olmayan yakın dövüş silahına fırlatma seçeneği (SRD Thrown; ele döner). */
function thrownOptions(c: Combatant, p: Ilkel, already: Combatant['weaponOptions'], feat?: string | null): Combatant['weaponOptions'] {
  const normal = typeof p.normalFt === 'number' ? p.normalFt : 20;
  const long = typeof p.uzunFt === 'number' ? p.uzunFt : 60;
  return weaponIdsFor(c, p.silah as string | undefined, true, feat).flatMap((id) => {
    if ([...c.weaponOptions, ...already].some((o) => o.weaponId === id && o.ranged)) return [];
    const base = c.weaponOptions.find((o) => o.weaponId === id && !o.ranged && !o.offhand);
    if (!base) return [];
    const { reachFt: _r, twoHands: _t, minDie: _m, martialArts: _ma, ...rest } = base;
    return [{ ...rest, label: `${base.label} (fırlatma, döner)`, ranged: true, range: [normal, long] as [number, number], returns: true }];
  });
}

/** METIN-DUZELT PR G (212 verisi, Son Hüküm): yükü bitmiş `kritikYap.kirar` silahı kırıktır, saldırı seçeneği yok. */
function kirikSilahsiz(c: Combatant): Combatant {
  const kirik = (c.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller.filter((p) => p.tur === 'kritikYap' && p.kirar === true && !!f.silah && !canPay(c, p)).map(() => f.silah as string));
  return kirik.length ? { ...c, weaponOptions: c.weaponOptions.filter((o) => !kirik.includes(o.weaponId ?? '')) } : c;
}

/**
 * Savaş başı (oluşturucu): paket düğmeleri, tepkiler, pasif inisiyatif eklentisi ve koşulsuz pasif etkiler. Koşullu
 * pasifler ve ölümden dönüş komut sonunda eşitlenir (`index.ts`). Paketsiz savaşta durum aynen döner.
 */
export function withPaket(state: BattleState): BattleState {
  let changed = false;
  const combatants: Record<string, Combatant> = {};
  for (const [id, c] of Object.entries(state.combatants)) {
    if (!c.paket) { combatants[id] = c; continue; }
    changed = true;
    // Kuyruk P12 (sürüm 43+): rastgele büyü listesi ve vertigo düğmeleri.
    const feats = [...paketFeatures(c), ...(p12On(state) ? p12Features(c) : [])];
    const reactions: ReactionSpec[] = [];
    const effects: ActiveEffect[] = [];
    let init = 0;
    let attacks = c.attacksPerAction;
    // P9 (sürüm 38+): en çok can artışı savaş kuruluşunda (Aid yolu; başlangıç olayı durumu taşır, replay aynı).
    let hpPlus = 0;
    // YAKINDA-SIFIR Tur 5 (136+): pasif titreşim duyusu `senses.tremorsense`'e (kazmış yaratığı sezme, `burrow.ts`).
    let tremor = 0;
    // Kuyruk S2 (sürüm 41+): silah modeli (fırlatıp dönen silah, bağlı silah).
    const thrownAdd: Combatant['weaponOptions'] = [];
    // Kuyruk P11 (sürüm 42+): yalnız kendine bedava büyüler, paket Twinned.
    const selfOnly: string[] = [];
    let twin: Combatant['pkTwin'];
    let quick: Combatant['pkQuick'];
    // P11: zar havuzu savaş başında en az N (`zarHavuzu.savasBasiEnAz`).
    const poolMin: Record<string, number> = {};
    const bonded: string[] = [];
    for (const f of c.paket.ozellikler) f.ilkeller.forEach((p, i) => {
      if (ruleVersion(state) >= 42 && p.tur === 'buyuVer' && p.yalnizKendine === true && Array.isArray(p.buyular)) selfOnly.push(...p.buyular as string[]);
      if (ruleVersion(state) >= 42 && p.tur === 'buyuDegisimi' && p.ikiz === true && c.metamagic?.twinned === undefined) {
        const k = costOf(c, p);
        twin = { ...(k ? { resource: k.id } : {}), cost: k?.cost ?? 0 };
      }
      // YAKINDA-SIFIR Tur 4 (136+): paket Quickened Spell (eylem süreli büyü bonus eylemle; kaynakla).
      if (yakindaOn(state) && p.tur === 'buyuDegisimi' && p.ceviklik === true && c.metamagic?.quickened === undefined) {
        const k = costOf(c, p);
        const okul = typeof p.okul === 'string' ? p.okul.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) : [];
        quick = { ...(k ? { resource: k.id } : {}), cost: k?.cost ?? 0, cantripOnly: p.seviyeli !== true, ...(okul.length ? { schools: okul } : {}), ...(p.saldiriSonrasi === true ? { afterAttack: true } : {}) };
      }
      if (ruleVersion(state) >= 42 && p.tur === 'zarHavuzu' && p.savasBasiEnAz !== undefined) {
        const k = costOf(c, p);
        if (k) poolMin[k.id] = Math.max(poolMin[k.id] ?? c.resources[k.id] ?? 0, flatNum(p.savasBasiEnAz, c));
      }
      if (p.tur === 'silahBagi' && p.yalnizPakt === true && !c.weaponOptions.some((o) => o.pact && o.weaponId === f.silah)) return;
      if (p.tur === 'silahBagi' && ruleVersion(state) >= 41) bonded.push(...weaponIdsFor(c, p.silah as string | undefined, false, f.silah));
      if (p.tur === 'silahFirlat' && ruleVersion(state) >= 41) thrownAdd.push(...thrownOptions(c, p, thrownAdd, f.silah));
      if (p.tur === 'tepki') { const r = reactionOf(p, c, f.key, i, (p.ad as string | undefined) ?? f.ad); if (r) reactions.push(r); }
      if (tetikOf(p) !== 'pasif' || p.kosul) return;
      // P6: ikinci saldırı (Saldırı eylemindeki saldırı sayısı en az bu).
      if (p.tur === 'ekSaldiri' && typeof p.saldiriSayisi === 'number') attacks = Math.max(attacks, p.saldiriSayisi);
      if (p.tur === 'zarEtkisi' && p.inisiyatifBonusu !== undefined) init += flatNum(p.inisiyatifBonusu, c);
      // YAKINDA-SIFIR (136+): eksi can artışı (eşya bedeli: azami HP düşer, en az 1).
      if (p.tur === 'algi' && typeof p.titresimFt === 'number' && yakindaOn(state)) tremor = Math.max(tremor, p.titresimFt);
      if (p.tur === 'canArtisi' && p9On(state)) hpPlus += yakindaOn(state) ? flatNum(p.miktar, c) : Math.max(0, flatNum(p.miktar, c));
      const body = boundPassive(state, f, passiveBody(p, c, state), p);
      if (body && Object.keys(body).length) effects.push({ ...body, id: effId(f.key, i), name: (p.ad as string | undefined) ?? f.ad, sourceId: c.id } as ActiveEffect);
    });
    combatants[id] = {
      ...c,
      ...(feats.length ? { features: [...(c.features ?? []).filter((x) => x.effect.kind !== 'paket'), ...feats] } : {}),
      ...(reactions.length ? { reactions: [...(c.reactions ?? []), ...reactions] } : {}),
      ...(effects.length ? { effects: [...(c.effects ?? []), ...effects] } : {}),
      ...(init ? { initiativeBonus: c.initiativeBonus + init } : {}),
      ...(attacks !== c.attacksPerAction ? { attacksPerAction: attacks } : {}),
      ...(hpPlus ? { maxHp: Math.max(1, c.maxHp + hpPlus), hp: Math.max(1, Math.min(c.maxHp + hpPlus, c.hp + hpPlus)) } : {}),
      ...(thrownAdd.length ? { weaponOptions: [...c.weaponOptions, ...thrownAdd] } : {}),
      ...(bonded.length ? { bonded: [...new Set(bonded)] } : {}),
      ...(tremor > (c.senses?.tremorsense ?? 0) ? { senses: { ...(c.senses ?? {}), tremorsense: tremor } } : {}),
      ...(selfOnly.length ? { pkSelfOnly: [...new Set(selfOnly)] } : {}),
      ...(twin ? { pkTwin: twin } : {}),
      ...(quick ? { pkQuick: quick } : {}),
      ...(twin || quick ? { metamagic: { ...c.metamagic, ...(twin ? { twinned: 0 } : {}), ...(quick ? { quickened: 0 } : {}) } } : {}),
      ...(p12On(state) && twinSchoolOf(c) ? { pkTwinSchool: twinSchoolOf(c) } : {}),
      ...(Object.keys(poolMin).length ? { resources: { ...c.resources, ...poolMin } } : {}),
      // P7: savaş başındaki kaynaklar (`kaynakYenile` üst sınırı).
      paket: { ...c.paket, ...(ruleVersion(state) >= 42 ? { v42: true } : {}), ...(p12On(state) ? { v43: true } : {}), kaynakBas: Object.fromEntries(Object.values(c.paket.kaynaklar ?? {}).map((k) => [k, c.resources[k] ?? 0])) },
    };
  }
  if (!changed) return state;
  // METIN-DUZELT PR G (212 verisi): önceki savaşta kırılan silah.
  for (const id of Object.keys(combatants)) combatants[id] = kirikSilahsiz(combatants[id] as Combatant);
  // Kuyruk P12 (sürüm 43+): büyü kitabı (`buyuDegisimi.kitapCikis`): sahibinin taşıdığı nesne (bırakılıp alınabilir).
  const books = p12On(state) && state.map ? Object.values(combatants).filter((c) => c.paket && hasBook(c) && !(state.map?.objects ?? []).some((o) => o.id === BOOK(c.id))) : [];
  const map = books.length && state.map ? { ...state.map, objects: [...(state.map.objects ?? []),
    ...books.map((c) => ({ id: BOOK(c.id), kind: 'spellbook' as const, at: c.pos ?? { col: 0, row: 0 }, hp: 2, carriedBy: c.id }))] } : state.map;
  return { ...state, combatants, ...(map !== state.map ? { map } : {}) };
}

/** KUCUK-MOTOR 2 (199 verisi `buyuDegisimi.turIlkBuyu`): bu turun ilk büyüsü mü (hedefler kurtulmayı dezavantajlı atar). */
/** KATALOG-GUC (218+): bu büyüye karşı kurtarmalarını dezavantajlı atacak yaratıklar ve bitecek etkileri (Çürütme: etkiyi koyanın o okuldan ilk büyüsü). */
export function okulDezleri(state: BattleState, id: string, spellName: string): Array<{ id: string; effectId: string; name: string }> {
  const hepsi = Object.values(state.combatants).flatMap((t) => (t.effects ?? []).filter((e) => e.e218?.okulDez && e.sourceId === id).map((e) => ({ id: t.id, effectId: e.id, name: e.name, okul: e.e218!.okulDez })));
  if (!hepsi.length) return [];
  const okul = spells.find((s) => s.name === spellName)?.school;
  return hepsi.filter((x) => x.okul === okul).map(({ okul: _o, ...x }) => x);
}

export function ilkBuyuDezavantaji(state: BattleState, id: string): boolean {
  const c = state.combatants[id];
  return !!c?.paket && c.traitTurns?.['pk-buyu'] !== turnKey(state)
    && c.paket.ozellikler.some((f) => f.ilkeller.some((p) => p.tur === 'buyuDegisimi' && p.kurtulmaDezavantaji === true && p.turIlkBuyu === true && kosulOk(state, c, p)));
}

/** Büyü hasarı eklentisi (`buyuDegisimi.hasarEki`; türe/okula göre; koşulsuz pasifler). `spells.ts` `damageExpr` okur. */
export function paketSpellBonus(c: Combatant, damageType: string | undefined, school: string | undefined, rangeFt?: number, v42 = false): number {
  let n = 0;
  for (const f of c.paket?.ozellikler ?? []) for (const p of f.ilkeller) {
    // P11 (sürüm 42+): yakın büyüye yetenek eki (`yetenekEki`, menzil en çok `menzilEnCokFt`, varsayılan 5 ft).
    if (v42 && p.tur === 'buyuDegisimi' && typeof p.yetenekEki === 'string' && !p.kosul && rangeFt !== undefined
      && rangeFt <= (typeof p.menzilEnCokFt === 'number' ? p.menzilEnCokFt : 5)) n += Math.max(0, (c.modifiers as Record<string, number>)[p.yetenekEki] ?? 0);
    if (p.tur !== 'buyuDegisimi' || p.hasarEki === undefined || p.kosul) continue;
    if (p.hasarTurleri && !(p.hasarTurleri as string[]).includes(damageType ?? '')) continue;
    if (p.okul && p.okul !== school) continue;
    n += flatNum(p.hasarEki, c);
  }
  return n;
}

/**
 * Görev P6: büyü dönüşümü (`buyuDegisimi`; koşulsuz pasif): menzilli büyüye menzil eki, hasar türünü değiştirme
 * (`hasarTurleri` verilirse yalnız onlardan; `okul` süzgeci). Yapımdan önce (`spells.ts`, Eldritch Spear yolu).
 */
export function paketSpellTransform<S extends { rangeFt: number; school?: string; mechanics: { damageType?: string } }>(c: Combatant, spell: S): S {
  let out = spell;
  for (const f of c.paket?.ozellikler ?? []) for (const p of f.ilkeller) {
    if (p.tur !== 'buyuDegisimi' || p.kosul) continue;
    if (p.okul && p.okul !== out.school) continue;
    if (typeof p.menzilEkiFt === 'number' && out.rangeFt > 5) out = { ...out, rangeFt: out.rangeFt + p.menzilEkiFt };
    const t = out.mechanics.damageType;
    if (typeof p.yeniTur === 'string' && t && (!p.hasarTurleri || (p.hasarTurleri as string[]).includes(t))) out = { ...out, mechanics: { ...out.mechanics, damageType: p.yeniTur } };
  }
  return out;
}
