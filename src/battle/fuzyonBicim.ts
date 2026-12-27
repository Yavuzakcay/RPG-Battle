/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123) ve FUZYON-56 eki 2 (kullanıcı kararı 2026-12-27): Wild Shape ve Polymorph biçim havuzundaki
 * füzyonlar. Havuz veriden kendiliğinden: `data/canavarlar-fuzyon.json`'daki bütün Beast kayıtları (elle liste yok; yeni füzyon da girer).
 * Beast olmayan dört füzyon (`fuzyonEk`, `kaynak: yeni-1`) girmez. `data/fuzyon-bicim.json` yalnız ilk altının amaç metnini ve amaç
 * becerilerini (`beceri` → havuz kopyasında `Monster.skills`) taşır; ötekiler kendi stat bloğuyla girer. AC, can, yetenek, hız, saldırı
 * ve CR canavar kaydından aynen, düşman kaydı değişmez. 122 ve altı: havuz boş (yalnız SRD Beast'leri). Saf; yalnız veri.
 */
import data from '../../data/fuzyon-bicim.json';
import { FUZYON_KAYNAK, katalogMonsters, type Monster } from '../data';
import type { Skill } from '../rules/skills';
import { anlati123At } from './anlati123Surum';

interface BicimKaydi { id: string; beceri: Partial<Record<Skill, number>>; amac: { tr: string; en: string };
  mevcut: string[]; planli: { tr: string; en: string } | null }

export const FUZYON_BICIMLER: readonly BicimKaydi[] = (data as { bicimler: BicimKaydi[] }).bicimler;
const BY_ID = new Map(FUZYON_BICIMLER.map((b) => [b.id, b]));

/** Havuz: Beast füzyon kayıtları (canavar verisi tembel: yüklenince bir kez hesaplanır). */
let havuz: { adet: number; kayit: Monster[]; kimlik: Set<string> } | null = null;
function fuzyonHavuzu() {
  if (havuz?.adet !== katalogMonsters.length) {
    const kayit = katalogMonsters.filter((m) => m.kaynak === FUZYON_KAYNAK && m.creatureType === 'beast');
    havuz = { adet: katalogMonsters.length, kayit, kimlik: new Set(kayit.map((m) => m.id)) };
  }
  return havuz as NonNullable<typeof havuz>;
}
/** Biçim havuzundaki füzyon mu (sürümden bağımsız; etiket, süzgeç ve "kendiliğinden seçilmez" kuralı için). */
export const isFusionForm = (id: string): boolean => fuzyonHavuzu().kimlik.has(id);
/** Biçim seçicide amaç metni (yalnız ilk altıda; ötekilerde yok). */
export const fusionPurpose = (id: string, lang: 'tr' | 'en'): string | undefined => BY_ID.get(id)?.amac[lang];

const copies = new WeakMap<Monster, Monster>();
/** Biçim havuzundaki kopya: amaç becerileri eklenmiş (sürüm 123+); ek becerisi olmayanda ve eski sürümde kaydın kendisi. */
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
  return fuzyonHavuzu().kayit.map((m) => bicimKaydi(m, v));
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
