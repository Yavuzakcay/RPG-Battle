/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123; kullanıcı kararı 2026-12-05): Wild Shape ve Polymorph biçim havuzundaki füzyonlar.
 * Füzyonlar varsayılan havuz dışı; yalnız `data/fuzyon-bicim.json`'daki altısı girer. Havuz kopyasına yalnız amaç becerileri
 * (`beceri` → `Monster.skills`) eklenir; AC, can, yetenek, hız, saldırı ve CR canavar kaydından aynen, düşman kaydı değişmez.
 * 122 ve altı: havuz boş (yalnız SRD Beast'leri). Saf; yalnız veri.
 */
import data from '../../data/fuzyon-bicim.json';
import { FUZYON_KAYNAK, katalogMonsters, type Monster } from '../data';
import type { Skill } from '../rules/skills';
import { anlati123At } from './anlati123Surum';

interface BicimKaydi { id: string; beceri: Partial<Record<Skill, number>>; amac: { tr: string; en: string };
  mevcut: string[]; planli: { tr: string; en: string } | null }

export const FUZYON_BICIMLER: readonly BicimKaydi[] = (data as { bicimler: BicimKaydi[] }).bicimler;
const BY_ID = new Map(FUZYON_BICIMLER.map((b) => [b.id, b]));

/** Biçim havuzundaki füzyon mu (sürümden bağımsız; etiket için). */
export const isFusionForm = (id: string): boolean => BY_ID.has(id);
/** Biçim seçicide amaç metni. */
export const fusionPurpose = (id: string, lang: 'tr' | 'en'): string | undefined => BY_ID.get(id)?.amac[lang];

const copies = new WeakMap<Monster, Monster>();
/** Biçim havuzundaki kopya: amaç becerileri eklenmiş (sürüm 123+); havuz dışı ya da eski sürümde kaydın kendisi. */
export function bicimKaydi(m: Monster, v?: number): Monster {
  const b = BY_ID.get(m.id);
  if (!b || m.kaynak !== FUZYON_KAYNAK || !anlati123At(v)) return m;
  const hit = copies.get(m);
  if (hit) return hit;
  const out: Monster = { ...m, skills: { ...(m.skills ?? {}), ...b.beceri } };
  copies.set(m, out);
  return out;
}

/** Sürümde biçim havuzuna giren füzyonlar (Beast; kopyalar). 122 ve altı boş. */
export function fusionForms(v?: number): Monster[] {
  if (!anlati123At(v)) return [];
  return katalogMonsters.filter((m) => m.kaynak === FUZYON_KAYNAK && BY_ID.has(m.id) && m.creatureType === 'beast').map((m) => bicimKaydi(m, v));
}

/** `monsters` listesine sürümün füzyon biçimlerini ekler (aynı kimlik varsa listedeki kalır). */
export function withFusionForms(monsters: Monster[], v?: number): Monster[] {
  const extra = fusionForms(v);
  if (!extra.length) return monsters;
  const have = new Set(monsters.map((m) => m.id));
  return [...monsters, ...extra.filter((m) => !have.has(m.id))];
}

/** Füzyon biçimi bu sürümde Beast sayılır mı (SRD tür tablosunda kaydı yok). */
export const fusionBeastAt = (m: Monster, v?: number): boolean => isFusionForm(m.id) && m.kaynak === FUZYON_KAYNAK && m.creatureType === 'beast' && anlati123At(v);
