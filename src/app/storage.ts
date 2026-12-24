/**
 * Kayıtlı karakterler (tek cihaz): tarayıcı deposunda. Karakterler tek tek okunur, okunamayan silinmez (`depo.ts`: ayrı anahtar +
 * bildirim). Yazılamayan liste oturumda kalır ve bildirilir. Birden çok sekme: `sekmeleriBirlestir`.
 */
import { cleanStory } from '../rules/story';
import { migrateCharacterAlignment } from '../rules/alignmentMigrate';
import type { SavedCharacter } from '../rules/builder';
import { uyelikGoc } from '../rules/odaUyeligi';
import { kilitli, listeOku, listeYaz, nesneMi, yerelDepo, type ListeTuru } from './depo';

export const KARAKTER_KEY = 'rpg-battle-characters';
/**
 * Kuyruk K51: karakter kayıt sürümü (2: hizalanma alanı). Eski kayıtta alan yok = 1; açılış aynı (alan yoksa 0/0).
 * Görev MC1: 4 = çoklu sınıf alanı `classes` (yalnız 2+ sınıfta yazılır; tek sınıflı karakter 3'tekiyle aynı yazılır,
 * eski kayıtlar göçsüz yüklenir). Sürüm, yeni kaydı açan eski uygulamanın çoklu sınıfı tek sınıf + toplam seviye
 * olarak göreceğini işaretler.
 * HIZALANMA-8EKSEN: 5 = hizalanmada on iki eksen (±100); eski kayıt yüklenirken taşınır (`migrateAlignment`).
 */
export const CHARACTER_SAVE_VERSION = 5;
let memory: SavedCharacter[] | null = null;

const dizi = (v: unknown) => v === undefined || v === null || Array.isArray(v);
/** Ekranların açılması için gereken alanlar (ölçüldü: bunlardan biri yoksa karakter listesi çöküyor); fazlası istenmez. */
const okunur = (c: unknown): c is SavedCharacter => {
  if (!nesneMi(c) || !nesneMi(c.sheet)) return false;
  const s = c.sheet;
  return !!c.id && [c.id, s.name, s.classId].every((x) => typeof x === 'string') && nesneMi(s.baseScores)
    && Array.isArray(s.itemNames) && [c.classSkills, c.otherSkills, s.spellNames, s.weapons, s.expertise].every(dizi);
};
const TUR: ListeTuru<SavedCharacter> = {
  anahtar: KARAKTER_KEY, depodan: true, oku: (c) => (okunur(c) ? uyelikGoc(migrateCharacterAlignment(c.classSkills && c.otherSkills ? c : { ...c, classSkills: c.classSkills ?? [], otherSkills: c.otherSkills ?? [] })) : null),
  ad: (c) => (nesneMi(c.sheet) ? c.sheet.name : c.id),
};

export function loadCharacters(): SavedCharacter[] {
  const list = listeOku(TUR);
  return ham() && !kilitli.has(KARAKTER_KEY) ? list : memory ?? [];
}
const ham = (): string | null => { try { return yerelDepo()?.getItem(KARAKTER_KEY) ?? null; } catch { return null; } };

// ---- birden çok sekme ----
/** Bu sekmenin son okuduğu ya da yazdığı hâl; depodaki metin farklıysa araya başka sekme yazmıştır. */
let taban: { ham: string | null; list: SavedCharacter[] } | null = null;
/** Uygulamanın tuttuğu liste (açılışta bir kez). */
export function karakterleriAc(): SavedCharacter[] {
  const list = loadCharacters();
  taban = { ham: ham(), list };
  return list;
}
const es = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
/** Üç yönlü, alan alan: `bu` tarafın `once`ye göre değiştirdiği alanlar onunki, kalanı `diger`in. */
export function alanBirlestir<T extends object>(once: T | undefined, bu: T, diger: T): T {
  if (!once || diger === once) return bu;
  const [o, b, out] = [once, bu, { ...diger }] as unknown as Array<Record<string, unknown>> as [Record<string, unknown>, Record<string, unknown>, Record<string, unknown>];
  for (const k of new Set([...Object.keys(o), ...Object.keys(b)])) if (!es(o[k], b[k])) { if (k in b) out[k] = b[k]; else delete out[k]; }
  return out as T;
}
/** Başka sekme araya yazdıysa listesi bu sekmenin değişiklikleriyle birleşir (eklenen, silinen, değişen); yoksa aynı liste. */
export function sekmeleriBirlestir(bu: SavedCharacter[]): SavedCharacter[] {
  const h = ham();
  if (!taban || h === null || h === taban.ham) return bu;
  const once = taban.list, diger = karakterleriAc();
  const bul = (l: SavedCharacter[], id: string) => l.find((c) => c.id === id);
  return [
    ...diger.flatMap((d) => { const b = bul(bu, d.id), o = bul(once, d.id); return b ? [alanBirlestir(o, b, d)] : o ? [] : [d]; }),
    ...bu.filter((b) => !bul(diger, b.id) && !es(bul(once, b.id), b)),
  ];
}

/** SD8 eki: kayıt öncesi karakter kancaları (tembel parçalar kaydeder; ana parça küçük kalır). Alignment zarı: `app/alignDiceHook.ts`. */
const saveHooks: Array<(c: SavedCharacter) => SavedCharacter> = [];
export const addCharacterSaveHook = (h: (c: SavedCharacter) => SavedCharacter): number => saveHooks.push(h); // kancalar idempotent

export function saveCharacters(list0: SavedCharacter[]): void {
  // Kuyruk KQ4 CK1: boş hikâye alanları yazılmaz.
  const list = list0.map((c) => saveHooks.reduce((x, h) => h(x), c)).map((c) => { const { hikaye: st, ...rest } = c; const h = cleanStory(st); return h ? { ...rest, hikaye: h } : rest; });
  memory = list;
  const yazildi = listeYaz(KARAKTER_KEY, list.map((c) => ({ ...c, surum: CHARACTER_SAVE_VERSION })));
  if (yazildi && taban) taban = { ham: ham(), list: list0 };
  if (yazildi && list.length) kaliciIste();
}

let istendi = false;
/** İlk karakter kaydında bir kez: tarayıcı yer açmak için bu sitenin deposunu silmesin. Firefox kullanıcıya sorar (dokunuştan sonra). */
function kaliciIste(): void {
  if (istendi || typeof navigator === 'undefined' || !navigator.storage?.persist || navigator.userActivation?.hasBeenActive === false) return;
  istendi = true;
  void navigator.storage.persisted().then((v) => v || navigator.storage.persist()).catch(() => { /* tarayıcı izin vermiyor */ });
}

export function newId(): string {
  return `k${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}
