/**
 * Görev GEM-TAM Faz 3 (kural sürümü 135): taş ejderha denge katmanı (`data/gem-tam3.json`). Yaprak modül (yalnız veri ve sürüm;
 * `create.ts` ve `gemImzaCore.ts` buradan okur, döngü yok). Saf.
 */
import data from '../../data/gem-tam3.json';
import { GEM_TAM3_VERSION } from './gemTam3Surum';
import { DENGE_SIFIR_VERSION } from './dengeSifirSurum';
import { GEM_DOGRULA_VERSION } from './gemDogrulaSurum';
import { OMEGA_DREN_VERSION } from './omegaDrenSurum';
import { GOVDE158_VERSION } from './govde158Surum';
import { SIGMA_GORUNMEZ_VERSION } from './sigmaGorunmezSurum';
import { gemHatOf } from './gemTam2Core';
import type { Monster } from '../data';

/** Kollar; her biri baz değerin en çok ±%25'i (`gemTam3.test.ts` denetler). */
/** Saldırı başına ayar (adıyla): Recharge değeri, zar (yerine), alan boyu (ft; menzil de). */
export interface GemSaldiriAyar { recharge?: number; zar?: string; alanFt?: number }
export interface GemAyar { can?: number; hasar?: number; isabet?: number; dc?: number; ac?: number; saldiri?: Record<string, GemSaldiriAyar> }
/** `gerekce`: ±%25'i aşan kol (`<kimlik>.<kol>`) ve gerekçesi. */
export const GEM3 = data as unknown as { ayar: Record<string, GemAyar>; gerekce?: Record<string, string>; s138?: Record<string, GemAyar>; s140?: Record<string, GemAyar>; s142?: Record<string, GemAyar>; s158?: Record<string, GemAyar>; s159?: Record<string, GemAyar> };

/**
 * Görev DENGE-SIFIR (138+): `s138` satırı aynı kimliğin 135 ayarının üstüne yazılır (yalnız verilen kollar). Görev
 * GEM-IMZA-DOGRULA (140+): `s140` onun da üstüne (Alfa: yüzücü yapay zekâsı düzelince yeniden ayar). Görev OMEGA-DREN (142+):
 * `s142` onun üstünde (Omegatain: nefesin can düşüşü bağlanınca). Görev GOVDE-158 (158+): `s158` en üstte (çok altıgenli gövde
 * düzeltmelerinden sonra yeniden ayar, DECISIONS.md GOVDE-158). Görev SIGMA-GORUNMEZ (159+): `s159` en üstte (Sigma SRD görünmezliği).
 */
export function gemAyarAt(id: string, v: number): GemAyar | undefined {
  const a = GEM3.ayar[id];
  const b = v >= DENGE_SIFIR_VERSION ? GEM3.s138?.[id] : undefined;
  const c = v >= GEM_DOGRULA_VERSION ? GEM3.s140?.[id] : undefined;
  const e = v >= OMEGA_DREN_VERSION ? GEM3.s142?.[id] : undefined;
  const f = v >= GOVDE158_VERSION ? GEM3.s158?.[id] : undefined;
  const g = v >= SIGMA_GORUNMEZ_VERSION ? GEM3.s159?.[id] : undefined;
  return b || c || e || f || g ? { ...a, ...b, ...c, ...e, ...f, ...g } : a;
}

/** "XdY+Z" zarını k ile ölçekler (zar sayısı en az 1, sabit yuvarlanır); ayrıştırılamazsa aynen. */
export function scaleDice(expr: string | undefined, k: number): string | undefined {
  if (!expr || k === 1) return expr;
  const m = /^(\d+)d(\d+)\s*(?:([+-])\s*(\d+))?$/.exec(expr.replace(/\s+/g, ''));
  if (!m) return expr;
  const n = Math.max(1, Math.round(Number(m[1]) * k));
  const z = m[3] ? Math.round(Number(m[4]) * k) * (m[3] === '-' ? -1 : 1) : 0;
  return `${n}d${m[2]}${z > 0 ? `+${z}` : z < 0 ? `${z}` : ''}`;
}

/** 135+ savaşta canavar kaydına denge katmanı; taş ejderha değilse ya da ayar yoksa aynen. */
export function gemTam3Monster(m: Monster, v: number): Monster {
  if (v < GEM_TAM3_VERSION || !gemHatOf(m.id)) return m;
  const a = gemAyarAt(m.id, v);
  if (!a) return m;
  const k = a.hasar ?? 1;
  return {
    ...m,
    ...(a.can ? { hp: Math.round(m.hp * a.can) } : {}),
    ...(a.ac ? { ac: m.ac + a.ac } : {}),
    attacks: m.attacks.map((x) => ({
      ...x,
      ...(a.isabet && !x.save ? { bonus: x.bonus + a.isabet } : {}),
      ...(k !== 1 && x.damageDice ? { damageDice: scaleDice(x.damageDice, k) } : {}),
      ...(a.dc && x.save ? { save: { ...x.save, dc: x.save.dc + a.dc } } : {}),
    })).map((x) => {
      const o = a.saldiri?.[x.name];
      if (!o) return x;
      return {
        ...x,
        ...(o.recharge ? { recharge: o.recharge } : {}),
        ...(o.zar ? { damageDice: o.zar } : {}),
        ...(o.alanFt ? { range: [o.alanFt, o.alanFt] as [number, number], ...(x.area ? { area: { ...x.area, sizeFt: o.alanFt } } : {}) } : {}),
      };
    }),
  };
}
