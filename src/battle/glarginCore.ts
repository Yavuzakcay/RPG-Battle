/**
 * Görev UC-ALT-SINIF (228+): Glargin'in Dipsiz Midesi: çekirdek (süzgeç `yutma.ts`, alan tetiği `zones.ts`, tepki büyüleri
 * `reactions.ts` buradan okur). Başkasının yaptığı büyü (dostunki dahil) işlemez, mideye gider.
 *
 * Mide sınıf kaynağıdır (`imzaMide`: kalan BOŞ yer; en çoğu CON puanı, kısa dinlenmede dolar yani mide boşalır); taşma kilidi ikinci
 * kaynak (`imzaMideKilit`: 1 açık, 0 kapalı). Böylece savaşlar arası taşıma ve dinlenme sınıf kaynaklarının yolundan. Aynı yapım bir
 * kez doldurur: iz `traitTurns`'te (`glargin:alan:<alan>`, `glargin:buyu:<yapan>` → büyü adı). Yeni olay türü yok. Saf.
 */
import { byLevel, hasImza, imzaLevelOf, imzaOn, imzaPasifler } from './imzaCore';
import { buyuProfili, type BuyuIpucu } from './mideKanca';
import { mideOn } from './mideSurum';
import { ucOn } from './ucAltSinifSurum';
import weaponData from '../../data/weapons.json';
import { items } from '../data';
import { silahEsyasi, silahTabani } from '../rules/silahKimlik';
import { resourceLeft, type ActiveEffect, type AttackOption, type BattleEvent, type BattleState, type Combatant } from './types';

export const GLARGIN = 'imza_glargin';
export const MIDE = 'imzaMide';
export const KILIT = 'imzaMideKilit';
export const HAZIM = 'Hazım';
export const BAYGIN = `imza:${GLARGIN}/baygin`;

export const glarginMi = (state: BattleState, c: Combatant | undefined): c is Combatant => !!c && hasImza(c, GLARGIN) && ucOn(state) && imzaOn(state, GLARGIN);
/** Midedeki doluluk. */
export const midede = (c: Combatant): number => Math.max(0, (c.mideEnCok ?? 0) - resourceLeft(c, MIDE));

const pasif = (c: Combatant, alan: string): Record<string, unknown> | undefined => imzaPasifler(c).find((p) => p.sinif === GLARGIN && p.etki[alan] !== undefined)?.etki;

/** Görev GLARGIN-MIDE (229+): 0 HP'deyken Dipsiz Mide çalışmaz (büyü yutulmaz, yer doldurmaz, taşırmaz). */
export const baygin0 = (state: BattleState, c: Combatant): boolean => mideOn(state) && c.hp <= 0;

/** Şu an yutabildiği en yüksek büyü seviyesi; yutamıyorsa (kilitli, ölü, bu sürümde yok) null. */
export function yutmaSiniri(state: BattleState, c: Combatant | undefined): number | null {
  if (!glarginMi(state, c) || c.life === 'dead' || baygin0(state, c) || resourceLeft(c, KILIT) < 1) return null;
  const y = pasif(c, 'yutma')?.yutma as { seviye: Record<string, number> } | undefined;
  return byLevel(y?.seviye, imzaLevelOf(c, GLARGIN)) ?? null;
}

/** Yutma sonucu: `tasti` büyü sığmadı (tam işler, ardından `events`); değilse büyü ona işlemez, yerine `events`. `bagisik` (229+): mideye gitmedi. */
export interface Yutma { tasti: boolean; bagisik?: boolean; events: BattleEvent[] }

export const islemediNotu = (c: Combatant, label: string): string => `${c.name}: ${label} büyüsü işlemedi, midesine gitmedi`;

/**
 * Bu büyü bu Glargin'e gelince ne olur; yutma kuralı işlemiyorsa (kendi büyüsü, seviyesi yüksek, kilitli) null. `iz`: yapımın izi.
 */
export function yut(state: BattleState, c: Combatant | undefined, casterId: string | undefined, level: number, label: string, iz: string, ipucu?: BuyuIpucu): Yutma | null {
  const sinir = yutmaSiniri(state, c);
  if (!c || sinir === null || casterId === c.id || level > sinir) return null;
  // 229+: bağışıklık ve direnç mide hesabından önce (dolu ve boş midede aynı).
  const karsi = mideOn(state) ? buyuProfili(state, c, casterId, ipucu ?? { ad: label }) : null;
  if (karsi === 'bagisik') return { tasti: false, bagisik: true, events: [{ type: 'map_note', text: islemediNotu(c, label) }] };
  const tam = Math.max(1, level);
  const yer = karsi === 'direncli' ? Math.ceil(tam / 2) : tam;
  const bos = resourceLeft(c, MIDE);
  if (yer > bos) {
    const y = pasif(c, 'yutma')?.yutma as { bayginTur: number };
    return { tasti: true, events: [
      { type: 'feature_used', actorId: c.id, feature: KILIT, remaining: 0 },
      { type: 'map_note', text: `${c.name}: ${label} midesine sığmadı; büyü tam işler, bayılır ve dinlenmeye dek büyü yutamaz` },
      { type: 'effect_added', targetId: c.id, effect: { id: `${BAYGIN}:${c.id}`, name: 'Tıka Basa', sourceId: c.id, grants: ['Unconscious'], breakOnDamage: true, shakeable: true,
        until: state.round + y.bayginTur, icon: '☾' } as ActiveEffect },
    ] };
  }
  const h = pasif(c, 'hazim')?.hazim as { carpan: number } | undefined;
  const can = (h?.carpan ?? 0) * level;
  return { tasti: false, events: [
    { type: 'trait_turn', actorId: c.id, trait: iz, key: label },
    { type: 'feature_used', actorId: c.id, feature: MIDE, remaining: bos - yer },
    { type: 'map_note', text: karsi === 'direncli' ? `${c.name}: ${label} büyüsünü yuttu (yarı yer; mide ${midede(c) + yer}/${c.mideEnCok ?? 0})`
      : `${c.name}: ${label} büyüsünü yuttu (mide ${midede(c) + yer}/${c.mideEnCok ?? 0})` },
    ...(can > (c.tempHp ?? 0) && c.hp > 0 ? [{ type: 'temp_hp' as const, targetId: c.id, amount: can, label: HAZIM }] : []),
  ] };
}

/** Görev GLARGIN-MIDE (229+): Geğirti'nin boşaltacağı yer (yeterlilik bonusu, en çok midedeki). */
export const gegirtiYeri = (c: Combatant): number => Math.min(c.proficiency, midede(c));
export const gegirtiProblem = (c: Combatant): string | null =>
  resourceLeft(c, KILIT) < 1 ? 'Miden kilitli: dinlenmeye dek geğiremezsin.' : midede(c) < 1 ? 'Miden boş.' : null;
export const gegirtiEvents = (c: Combatant): BattleEvent[] => {
  const n = gegirtiYeri(c);
  return [
    { type: 'feature_used', actorId: c.id, feature: MIDE, remaining: resourceLeft(c, MIDE) + n },
    { type: 'map_note', text: `${c.name}: geğirdi, midesinde ${n} yer açıldı (mide ${midede(c) - n}/${c.mideEnCok ?? 0})` },
  ];
};

/** Büyü ona işlemez mi (yalnız soru; sığmayan büyü işler). */
export const yutulur = (state: BattleState, c: Combatant | undefined, casterId: string | undefined, level: number, ipucu?: BuyuIpucu): boolean => {
  const r = yut(state, c, casterId, level, ipucu?.ad ?? '', '', ipucu);
  return !!r && !r.tasti;
};

export const buyuIzi = (casterId: string): string => `glargin:buyu:${casterId}`;
export const alanIzi = (zoneId: string): string => `glargin:alan:${zoneId}`;
/** Bu yapandan süren bu büyü daha önce yutuldu mu (işaret büyüsü zarı, sürdürülen büyünün sonraki vuruşu). */
export const surenYutuldu = (c: Combatant | undefined, casterId: string, label: string | undefined): boolean => !!label && c?.traitTurns?.[buyuIzi(casterId)] === label;

/** Aç El: seviyeli büyü yapamaz (228+). */
export const buyuYasak = (state: BattleState, c: Combatant | undefined, level: number): boolean => level >= 1 && glarginMi(state, c);

/** Bu vuruş Aç El mi: silahsız vuruş ya da biçimin doğal silahı. */
export const acElMi = (state: BattleState, c: Combatant, o: Pick<AttackOption, 'weaponId' | 'beast' | 'spell'> | undefined): boolean =>
  !!o && !o.spell && (o.weaponId === 'unarmed-strike' || !!o.beast) && glarginMi(state, c);

/** Aç El'in ek güçleri (`data/imza.json` pasifi): bonus vuruş ve turdaki ilk isabette geçici can. */
export const acElGuc = (c: Combatant): { bonusVurus?: number; geciciCan?: string } | undefined => pasif(c, 'acElGuc')?.acElGuc as { bonusVurus?: number; geciciCan?: string } | undefined;
/** Attack eyleminin yapıldığı turun izi (komut sonunda, `imzaGlargin.ts`). */
export const SALDIRI_IZI = 'glargin:saldiri';
/** Bonus vuruşun seçeneği: silahsız vuruş, biçimdeyken doğal silahı; Glargin değilse null. */
export function acElVurusu(state: BattleState, c: Combatant): AttackOption | null {
  if (!glarginMi(state, c) || !acElGuc(c)?.bonusVurus) return null;
  return c.weaponOptions.find((o) => o.weaponId === 'unarmed-strike') ?? c.weaponOptions.find((o) => acElMi(state, c, o)) ?? null;
}
/** Bonus vuruş yapılabilir mi (`tur`: bu turun anahtarı); sorun yoksa null. */
export const acElBonusProblem = (state: BattleState, c: Combatant, tur: string): string | null =>
  !acElVurusu(state, c) ? 'Aç El vuruşun yok.' : c.traitTurns?.[SALDIRI_IZI] !== tur ? 'Aç El: önce Attack eylemini yapmalısın.' : null;

// ---- Görev GLARGIN-MIDE (229+): Aç El zarı elindekine göre ----

const BOS_EL_SILAHLARI = weaponData as Array<{ id: string; bosEl?: boolean }>;
/** Silah eli dolu sayılır mı: eldiven silahı (`data/weapons.json` `bosEl`) ve yan silah yerindeki aile silahı (kartı "elini doldurmaz") boş el sayılır. */
const eliDoldurur = (weaponId: string): boolean => !BOS_EL_SILAHLARI.find((w) => w.id === silahTabani(weaponId))?.bosEl
  && items.find((i) => i.id === silahEsyasi(weaponId))?.yer !== 'yan';

/** İki eli de boş mu: elde tutulan silah ve takılı kalkan yok (küçük asa ve Katlanır Kalkan el doldurmaz, bırakılan silah sayılmaz); biçimdeyken eller boş. */
export function ellerBos(c: Combatant): boolean {
  if (c.shape) return true;
  if (c.shieldHeld && !c.shieldOff) return false;
  return !c.weaponOptions.some((o) => o.weaponId && !o.spell && !o.beast && o.weaponId !== 'unarmed-strike' && o.weaponId !== 'improvised'
    && !o.weaponId.startsWith('shield#') && !(c.dropped ?? []).includes(o.weaponId) && eliDoldurur(o.weaponId));
}

/** Eller boşken geçerli zar (Warlock seviyesiyle; `data/imza.json` pasifi `acElGuc.bosZar`). */
export function acElBosZar(c: Combatant): string | undefined {
  return byLevel((pasif(c, 'acElGuc')?.acElGuc as { bosZar?: Record<string, string> } | undefined)?.bosZar, imzaLevelOf(c, GLARGIN)) ?? undefined;
}

export const zarOrtalamasi = (z: string): number => { const m = /^(\d+)d(\d+)/.exec(z); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 : 0; };

/**
 * Silahsız vuruşun o anki Aç El zarı: eller boşsa (ve ortalaması büyükse) boş el zarı; doluyken seçenek aynen. Doğal silah
 * (biçim) `imzaGlargin.ts` `acElSecenek`'te. `neden`: kartta ve menüde yazılan durum.
 */
export function acElGuncel(state: BattleState, c: Combatant, o: AttackOption): AttackOption {
  if (o.weaponId !== 'unarmed-strike' || o.spell || !mideOn(state) || !glarginMi(state, c) || !ellerBos(c)) return o;
  const bos = acElBosZar(c), su = /^\d+d\d+/.exec(o.damage)?.[0] ?? '';
  return bos && zarOrtalamasi(bos) > zarOrtalamasi(su) ? { ...o, damage: o.damage.replace(/^(\d+d\d+)?\d*/, bos) } : o;
}

/** Kartta ve menüde yazılacak durum: o anki Aç El zarı ve eller boş mu; bu vuruş Aç El değilse ya da 228 ve altıysa null. */
export function acElDurumu(state: BattleState, c: Combatant, o: AttackOption): { zar: string; bos: boolean } | null {
  if (!mideOn(state) || !acElMi(state, c, o)) return null;
  const bos = ellerBos(c), su = acElGuncel(state, c, o).damage, tablo = o.beast && bos ? acElBosZar(c) : undefined;
  const zar = /^\d+d\d+/.exec(su)?.[0] ?? '';
  return { zar: tablo && zarOrtalamasi(tablo) > zarOrtalamasi(zar) ? tablo : zar, bos };
}
