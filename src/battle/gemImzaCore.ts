/**
 * Görev GEM-IMZA-HAREKET (kural sürümü 130): imza verisi (`data/gem-imza.json`) ve canavar yeteneği tanımı. Yaprak modül
 * (yalnız veri ve sürüm; `monsterAbilities.ts`, `ridersA2.ts`, `damage-effects.ts` buradan okur, döngü yok). Saf.
 */
import data from '../../data/gem-imza.json';
import { ftToHex } from '../rules/hexScale';
import { gemImzaOn } from './gemImzaSurum';
import { gemDengeOn } from './gemDengeSurum';
import { gemTam1On } from './gemTamSurum';
import { gemTam3On } from './gemTam3Surum';
import { dalisSpec } from './dalisCore';
import { gemDogrulaOn } from './gemDogrulaSurum';
import { omegaYutOn } from './omegaYutSurum';
import { sigmaGorunmezOn } from './sigmaGorunmezSurum';
import { GEM2, gem2Of } from './gemTam2Core';
import type { BattleState, Combatant } from './types';

export type GemHat = 'omega' | 'sigma' | 'delta' | 'gamma';
export interface GemImzaSpec {
  hat: GemHat;
  /** Omega: sığ (hedeflenebilir, yarı hasar) ya da derin (K73c yer altı). */
  kazi?: 'sig' | 'derin';
  kazmaFt?: number;
  tremorsenseFt?: number;
  /** Görev GEM-TAM Faz 1 (132+, Omega Yetişkin/Kadim Attribute 20): menzilde düşen rakipten geçici can (`gemTam.ts`). */
  dusenGecici?: number;
  dusenMenzilFt?: number;
  /** Omega Kadim: kendi tur sonunda yüzeydeyse kendiliğinden yeniden kazar. */
  zorunlu?: boolean;
  /** Sigma: yarı can ve altında vurana yansıyan net hasar oranı. */
  yansitma?: number;
  /** Delta: bonus eylemle yükseldiği irtifa (ft). */
  yukselFt?: number;
  /** Gamma: kalkan canı, Recharge eşiği, iyileştirme engeli aurası yarıçapı (ft). */
  kalkan?: number;
  recharge?: number;
  auraFt?: number;
  /** Görev GEM-KADIM-DENGE (131+): Omega art arda en çok bir tur yer altında. */
  tekTur?: boolean;
  /** 131+: Sigma görünmezken yeri açığa çıkmamışsa karşı taraf hedef seçemez. */
  konumGizli?: boolean;
  /** 131+: Delta bu irtifada (ft) ve üstünde bütün hasara dirençli; dalış ek hasarı ve Prone DC'si. */
  yariFt?: number;
  dalisZar?: string;
  dalisDc?: number;
  /** 131+: savaş başında azami can çarpanı (sürümlü canavar verisi ayarı; katalog kaydı değişmez). */
  canCarpani?: number;
  /**
   * Görev GEM-TAM Faz 1 (132+): Omega "Toprak Bükme": yürüme hızı toprağı bükerek yüzeyde kaymadır; zorlu araziyi yok sayar,
   * su (derin/sığ/batak/nehir), uçurum ve çukura giremez; taş zeminde de çalışır (`movement.ts`).
   */
  toprakBukme?: boolean;
}
type GemKayit = GemImzaSpec & { s131?: Partial<GemImzaSpec>; s132?: Partial<GemImzaSpec> };
const D = data as unknown as { omegaNefesIyilesmeYok: boolean; canavarlar: Record<string, GemKayit> };

/** Yeteneğin kimliği (`monster_ability.abilityId`). */
export const GEM_IMZA_ID = 'gem-imza';
/** Süren etki kimlikleri. */
export const gemFxId = (kind: 'sig' | 'gorunmez' | 'kalkan' | 'aura', id: string): string => `gem130:${kind}:${id}`;
/**
 * Görev GEM-KADIM-DENGE (131+) işaret etkileri: Sigma'nın yeri açık (`acik`), Delta bu tur alçaldı (`dalis`), Omega bu tur
 * kazdı (`kazdi`) ve yüzeyde kalmalı (`yorgun`). Hepsi sahibinin sonraki tur başında biter.
 */
export const gemFx131 = (kind: 'acik' | 'dalis' | 'kazdi' | 'yorgun', id: string): string => `gem131:${kind}:${id}`;

/** Canavar kimliğinin imza kaydı (sürümden bağımsız; `s131`/`s132` katmanı birleşmez). */
export const gemSpecOfId = (monsterId: string | undefined): GemImzaSpec | undefined => (monsterId ? D.canavarlar[monsterId] : undefined);
/**
 * Savaşçının imzası (129 ve altında yok). Wild Shape/Polymorph biçimi değil, kendi canavar kimliği. 131+ savaşta kaydın `s131`
 * katmanı üstüne yazılır (GEM-KADIM-DENGE).
 */
export function gemSpec(state: Pick<BattleState, 'kuralSurumu'> | undefined, c: Pick<Combatant, 'monsterId'> | undefined): GemImzaSpec | undefined {
  if (!gemImzaOn(state) || !c?.monsterId) return undefined;
  const k = D.canavarlar[c.monsterId];
  if (!k) return undefined;
  const { s131, s132, ...base } = k;
  const v131 = s131 && gemDengeOn(state) ? { ...base, ...s131 } : base;
  // Görev GEM-TAM Faz 1 (132+): `s132` katmanı 131 birleşiminin üstüne.
  return s132 && gemTam1On(state) ? { ...v131, ...s132 } : v131;
}
/** 132+: Omega Toprak Bükme (yürüme = toprağı bükerek kayma). */
export const gemToprakBukme = (state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId'>): boolean => !!gemSpec(state, c)?.toprakBukme;

/** 131+: Omega `tekTur` (Kadim): yalnız imzasıyla kazar (genel `vertical_move` kazısı yok), yapay zekâ kazdığı tur yer altında kalır. */
export const gemOmegaTekTur = (state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId'>): boolean => !!gemSpec(state, c)?.tekTur;

/** 131+: Delta yarı hasar irtifasında mı (bütün hasara direnç; `auras.ts` `auraResistOf`). */
export const gemDeltaYari = (state: Pick<BattleState, 'kuralSurumu'>, c: Combatant): boolean => {
  const s = gemSpec(state, c);
  return !!s && s.hat === 'delta' && !!s.yariFt && (c.altitudeFt ?? 0) >= s.yariFt;
};

/**
 * 131+: Sigma görünmez ve yeri açığa çıkmamış mı (görme denetimi ayrı: `range.ts` `canSeeTarget`; See Invisibility,
 * Truesight, Blindsight, Faerie Fire görür). Görev SIGMA-GORUNMEZ (159+): yok; SRD 5.2.1 Invisible yeri gizlemez, yer yalnız Hide
 * ile gizlenir (`sigmaGorunmezSurum.ts`).
 */
export const gemSigmaGizli = (state: Pick<BattleState, 'kuralSurumu'>, c: Combatant): boolean => {
  if (sigmaGorunmezOn(state)) return false;
  const s = gemSpec(state, c);
  return !!s?.konumGizli && c.conditions.includes('Invisible') && !!c.effects?.some((e) => e.id === gemFxId('gorunmez', c.id))
    && !c.effects?.some((e) => e.id === gemFx131('acik', c.id));
};
/** Omega nefesinin iyileşme engeli bu savaşta kalkar mı (130+ ve veride `omegaNefesIyilesmeYok` false). */
export const omegaNoHealDropped = (state: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined): boolean =>
  gemImzaOn(state) && !D.omegaNefesIyilesmeYok && gemSpecOfId(monsterId)?.hat === 'omega';

const NAMES: Record<GemHat, { tr: string; en: string }> = {
  omega: { tr: 'Toprağa Gömül', en: 'Burrow In' },
  sigma: { tr: 'Kristal Görünmezlik', en: 'Crystal Invisibility' },
  delta: { tr: 'Yüksel', en: 'Soar' },
  gamma: { tr: 'Kuvvet Kalkanı', en: 'Force Shield' },
};
/** Yetenek adı (TR/EN; günlük ve menü). */
export const gemImzaName = (hat: GemHat): { tr: string; en: string } => NAMES[hat];

/**
 * Savaş başı (ve savaşta eklenen) imza kurulumu (`c` yerinde değişir; `monsterAbilities.ts` katalog kurulumu çağırır): Omega
 * derin kazının kazma hızı (`burrowFt`) ve tremorsense; Gamma iyileştirme engeli aurası (Gamma dışındaki herkes, `noHeal`).
 */
export function gemImzaSetup(state: Pick<BattleState, 'kuralSurumu' | 'hexFeet'>, c: Combatant): void {
  const spec = gemSpec(state, c);
  if (!spec) return;
  // Görev GEM-KADIM-DENGE (131+): sürümlü can çarpanı (katalog kaydı değişmez; 130 ve altı aynen). Bir kez.
  // GEM-TAM Faz 3 (135+): 131 can çarpanı yok (baz çizgi çarpansız; denge `data/gem-tam3.json`).
  if (spec.canCarpani && spec.canCarpani !== 1 && !c.gemCan && !gemTam3On(state)) {
    const max = Math.round(c.maxHp * spec.canCarpani);
    c.hp = c.hp === c.maxHp ? max : c.hp;
    c.maxHp = max;
    c.gemCan = true;
  }
  if (spec.kazi === 'derin' && spec.kazmaFt) c.burrowFt = Math.max(c.burrowFt ?? 0, spec.kazmaFt);
  if (spec.tremorsenseFt) c.senses = { ...(c.senses ?? {}), tremorsense: Math.max(c.senses?.tremorsense ?? 0, spec.tremorsenseFt) };
  if (spec.hat === 'gamma' && spec.auraFt) {
    const id = gemFxId('aura', c.id);
    if (!c.effects?.some((e) => e.id === id)) {
      c.effects = [...(c.effects ?? []), { id, name: 'İyileştirme Engeli', sourceId: c.id, icon: '⛔',
        auras: [{ id: 'gem-noheal', name: 'İyileştirme Engeli', radius: Math.floor(ftToHex(spec.auraFt, state)), filter: 'others', trigger: 'passive', effect: { kind: 'noHeal' }, cesaret: 0 }] }];
    }
  }
}

/** Kart satırının değerleri (arayüz `t().battle.drawer.gemImza`). */
export type GemLine = { hat: 'omegaSig' } | { hat: 'omegaDerin'; ft: number; zorunlu: boolean; tekTur?: boolean; /** 140: yutacağı rakibi tutarken kazmaz (141'de yakalama yok). */ tutar?: boolean } | { hat: 'sigma'; pct: number; gizli?: boolean; prizma?: boolean }
  | { hat: 'delta'; ft: number; yariFt?: number; zar?: string; dc?: number } | { hat: 'gamma'; shield: number; aura: number; recharge: number }
  | { hat: 'alfa'; ft: number; zar: string; dc: number; itmeFt: number; recharge: number; dalis?: { dc: number; derinlikFt: number } };
export function gemLineOf(state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId'> & Partial<Pick<Combatant, 'attacks' | 'shape'>>): GemLine | null {
  const s = gemSpec(state, c);
  if (!s) return alfaLineOf(state, c);
  switch (s.hat) {
    case 'omega': return s.kazi === 'derin' ? { hat: 'omegaDerin', ft: s.kazmaFt ?? 0, zorunlu: !!s.zorunlu, ...(s.tekTur ? { tekTur: true } : {}), ...(gemDogrulaOn(state) && !omegaYutOn(state) ? { tutar: true } : {}) } : { hat: 'omegaSig' };
    // Görev GEM-TAM Faz 2 (134+): Prism Ward oranı evreden.
    case 'sigma': { const g2 = gem2Of(state, c); return { hat: 'sigma', pct: Math.round((g2 ? GEM2.prizma.oran[g2.evre] ?? 0 : s.yansitma ?? 0) * 100), ...(s.konumGizli ? { gizli: true } : {}), ...(g2 ? { prizma: true } : {}) }; }
    case 'delta': return { hat: 'delta', ft: s.yukselFt ?? 0, ...(s.yariFt ? { yariFt: s.yariFt } : {}), ...(s.dalisZar ? { zar: s.dalisZar, dc: s.dalisDc ?? 0 } : {}) };
    case 'gamma': return { hat: 'gamma', shield: s.kalkan ?? 0, aura: s.auraFt ?? 0, recharge: s.recharge ?? 5 };
  }
}

/**
 * Görev GEM-IMZA-DOGRULA: Alfa'nın bonus eylemli imzası yok; imzası Tidal Surge (134+) ve Alphatain'de Derin Dalış. Kart
 * satırı yalnız metin: değerler savaşçının saldırısından (denge katmanı dahil), dalış `data/dalis.json`'dan.
 */
function alfaLineOf(state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId'> & Partial<Pick<Combatant, 'attacks' | 'shape'>>): GemLine | null {
  if (gem2Of(state, c)?.hat !== 'alpha') return null;
  const a = c.attacks?.find((x) => x.name === 'Tidal Surge');
  if (!a?.save) return null;
  const itme = /pushed (\d+) feet/.exec(a.rider ?? '')?.[1];
  const d = dalisSpec(state, { monsterId: c.monsterId, shape: c.shape });
  return { hat: 'alfa', ft: a.area?.sizeFt ?? 0, zar: a.damageDice ?? '', dc: a.save.dc, itmeFt: itme ? Number(itme) : 0, recharge: a.recharge ?? 5,
    ...(d ? { dalis: { dc: d.dc, derinlikFt: d.derinlikFt } } : {}) };
}
