/**
 * Görev KATALOG-GUC-TAM D: mühür taşı yuvaları (zırha/kalkana/cübbeye takılan artifact; `data/yuva-kurallari.json`).
 * Taş ayrı bir kapsayıcı değil: yuvaya takılınca etkisini yuvanın eşyasını giyene verir; yuvada olmayan (gevşek) taş etkisizdir.
 * - Konaklar: giyilen SRD zırhı (`$armor`) ve kalkanı (`$shield`): kademe 1 yuva; katalog zırhı/kalkanı/cübbesi: 1 yuva,
 *   nadirlikte kademe 2; özel konaklar (Hex'in Paladin Zırhı, Koruyucu Ejderha Mührü): 10 yuva, yalnız Seviye 3.
 * - Taş kademesi ≤ yuva kademesi; Sv.1 cübbeye takılmaz (PDF); Sv.3 yalnız özel konaklarda.
 * - Etkiler: Sv.1 türüne sabit −3 (`k109.flatReduce`), Sv.2 eşya kaydının kendisi (`activeItemNames`'e girer: direnç + paket
 *   ekHasar), Sv.3 türüne bağışıklık; Hex'in zırhı 5+ taşta AC +1 ve fiziksel direnç, 10 taşta AC +2 ve fiziksel bağışıklık,
 *   Hükümdar Vuruşu (silah isabetine ilk taşın türünden 1d6 / 1d8 / 2d6).
 * - Görev SILAH-AILELERI (PR 3a): aile konağı (`Item.aile`, `konak.aile`): anahtar aile kimliği, 1 yuva, kademe evreden; L7 (kademe 3)
 *   İlkel taşı alır. Silah yuvasındaki taş savunma vermez, bağlı silahın isabetine ek hasar verir (`weaponSocketHits`). Bir taş tek konakta.
 * - Görev ALT-SINIF-ESYA: kalkan ailesi (`konak.aile` `"zirh"`): taş zırhtaki etkisiyle, L7'de İlkel taş türüne bağışıklık.
 * - Görev KUSANMA PR 2 (kural sürümü 207): yalnız gerçekten giyilen gövde zırhının ve tutulan kalkanın yuvası var: büyülü zırh giyiliyorsa
 *   tabanınınki (`$armor`), zırhsızken hiçbiri sayılmaz. Açıkta kalan taş çantaya döner (`orphanStones` → `kusanma.ts` `yuvaDuzelt`).
 *   206 ve altında kurulan savaşçı (`yuvaCift`) eski çift yuvayla.
 * Saf (React, DOM, localStorage yok).
 */
import data from '../../data/yuva-kurallari.json';
import aileVeri from '../../data/esya-aileleri.json';
import { items } from '../data';
import { kusanili } from './kusanmaHook';
export { yukAdi } from './yukAdi';

type Tier = 1 | 2 | 3;
/** `ilkel`: Görev SILAH-AILELERI İlkel Element Taşı (Sv.3; yalnız aile konağında, Hex'in özel konağına takılmaz). */
interface Stone { kademe: Tier; tur: string; etki?: Record<string, unknown>; esya?: boolean; ilkel?: boolean }
interface Special { yuva: number; kademe: Tier; yalnizKademe?: Tier; kalici?: boolean; ruh?: boolean;
  /** Görev HEX-TAKIM: kaynaşmış taş sayısına göre uyum bedeli (artan). */ uyum?: Array<{ enAz: number; bedel: number }>;
  kademeler?: Array<{ enAz: number; etki: Record<string, unknown> }>; vurus?: Array<{ enAz: number; zar: string; /** 209+ savaşta */ direncYokSay?: boolean }> }
const D = data as unknown as { konak: { kademe2Nadirlik: string[]; turler: Record<string, boolean>; cubbeYuvasi: string; cubbeEnAz: Tier; ozel: Record<string, Special>;
  /** Görev SILAH-AILELERI: aile kimliği → `true` (silah yuvası) ya da `"zirh"`. */ aile?: Record<string, true | 'zirh'> }; taslar: Record<string, Stone> };
const AILE = aileVeri as unknown as { evreler: Array<{ evre: number; yuva: 0 | Tier }>; tasHasari: Record<string, string>; tasTurdaBir: number[];
  silah: Array<{ id: string; buyuSilahi?: boolean }> };
/** SILAH-AILELERI: büyü silahı ailesi mi (taş takılıyken silahın kendi hasarı da taşın türüne döner; plan §4.4). */
export const familySpellWeapon = (aile: string): boolean => !!AILE.silah.find((f) => f.id === aile)?.buyuSilahi;

/**
 * `family`: Görev SILAH-AILELERI aile konağı (anahtar aile kimliği; kademe evreden); `weapon`: silah yuvası (taşın savunma etkisi
 * işlemez, bağlı silahın isabetine ek hasar).
 */
export interface SocketHost { key: string; name: string; slots: number; tier: Tier; only?: Tier; robe?: boolean; permanent?: boolean; family?: string; weapon?: boolean }
type SheetLike = { itemNames: string[]; armorName?: string | null; shield?: boolean; yuvalar?: Record<string, string[]>; yuvaCift?: true; kusanmaKapali?: true };

/** SILAH-AILELERI: evrenin yuva kademesi (0 yuvasız; L3–4 → 1, L5–6 → 2, L7 → 3; `data/esya-aileleri.json`). */
export const evreTier = (evre: number | undefined): 0 | Tier => AILE.evreler.find((e) => e.evre === evre)?.yuva ?? 0;

export const stoneOf = (id: string): Stone | undefined => D.taslar[id];
export const isStone = (id: string): boolean => !!D.taslar[id];
export const STONE_IDS = Object.keys(D.taslar);
const itemById = (id: string) => items.find((i) => i.id === id);
const itemByName = (n: string) => items.find((i) => i.name === n);

/** Karakterin yuva taşıyan eşyaları. */
export function socketHosts(raw: SheetLike): SocketHost[] {
  const eski = !!raw.yuvaCift || !!raw.kusanmaKapali;
  const s = eski ? raw : kusanili(raw);
  const out: SocketHost[] = [];
  // Giyilen katalog zırhı ya da kalkanı kendi konağını taşır (SRD'nin büyülü zırhında yuva düz zırhınki gibi: `$armor`).
  const buyulu = (tur: string): boolean => !eski && s.itemNames.some((n) => { const k = itemByName(n)?.katalog; return k?.tur === tur && k.yuva !== D.konak.cubbeYuvasi; });
  if (s.armorName && (eski || s.armorName !== 'Zırhsız') && !buyulu('zirh')) out.push({ key: '$armor', name: s.armorName, slots: 1, tier: 1 });
  if (s.shield && !buyulu('kalkan')) out.push({ key: '$shield', name: 'Shield', slots: 1, tier: 1 });
  for (const n of s.itemNames) {
    const it = itemByName(n);
    const k = (it as { katalog?: { tur?: string; yuva?: string; nadirlik?: string } } | undefined)?.katalog;
    if (!it || !k) continue;
    // Görev SILAH-AILELERI: aile konağı (anahtar aile kimliği: evre yükselince taş yeni evreye taşınmadan geçer). Bir aileden tek eşya.
    const fam = it.aile ? D.konak.aile?.[it.aile] : undefined;
    if (fam && it.aile) {
      const tier = evreTier(it.evre);
      if (tier && !out.some((h) => h.key === it.aile)) out.push({ key: it.aile, name: it.name, slots: 1, tier, family: it.aile, ...(fam === true ? { weapon: true } : {}) });
      continue;
    }
    const sp = D.konak.ozel[it.id];
    if (sp) { out.push({ key: it.id, name: it.name, slots: sp.yuva, tier: sp.kademe, ...(sp.yalnizKademe ? { only: sp.yalnizKademe } : {}), ...(sp.kalici ? { permanent: true } : {}) }); continue; }
    if (!k.tur || !D.konak.turler[k.tur]) continue;
    const tier: Tier = D.konak.kademe2Nadirlik.includes(k.nadirlik ?? '') ? 2 : 1;
    const robe = k.yuva === D.konak.cubbeYuvasi;
    if (robe && tier < D.konak.cubbeEnAz) continue;
    out.push({ key: it.id, name: it.name, slots: 1, tier, ...(robe ? { robe: true } : {}) });
  }
  return out;
}

/** Taş bu konağa takılabilir mi (sorun kodu ya da null). */
export function socketProblem(host: SocketHost, stoneId: string): 'tas' | 'kademe' | 'cubbe' | 'ozel' | null {
  const st = stoneOf(stoneId);
  if (!st) return 'tas';
  if (host.only && (st.kademe !== host.only || st.ilkel)) return 'ozel';
  // SILAH-AILELERI: Sv.3'ü yalnız özel konak (benzersiz taşlar) ve L7 aile konağı (İlkel taşlar) alır.
  if (!host.only && st.kademe === 3 && !(host.family && host.tier === 3 && st.ilkel)) return 'ozel';
  if (st.kademe > host.tier) return 'kademe';
  if (host.robe && st.kademe === 1) return 'cubbe';
  return null;
}

/**
 * Geçerli yuvalardaki taşlar (konak → taş kimlikleri); geçersiz, fazla ya da konağı olmayan taş düşer. Görev SILAH-AILELERI: bir taş
 * kimliği tek konakta (plan §4.6): kalıcı konaktaki taş önce sayılır, sonra konak sırası; ikinci konaktaki kopya düşer.
 */
export function socketedStones(s: SheetLike): Array<{ host: SocketHost; stones: string[] }> {
  const hosts = socketHosts(s);
  const order = [...hosts.filter((h) => h.permanent), ...hosts.filter((h) => !h.permanent)];
  const used = new Set<string>();
  const byKey = new Map<string, string[]>();
  for (const h of order) {
    const list = (s.yuvalar?.[h.key] ?? []).filter((id) => !socketProblem(h, id) && !used.has(id)).slice(0, h.slots);
    for (const id of list) used.add(id);
    byKey.set(h.key, list);
  }
  return hosts.map((h) => ({ host: h, stones: byKey.get(h.key) ?? [] })).filter((x) => x.stones.length);
}

/** Görev HEX-TAKIM: eşyanın tuttuğu uyum yuvası (özel konakta kaynaşmış taş sayısına göre; kaydı yoksa 1). */
export function uyumBedeli(itemId: string, s: SheetLike): number {
  const u = D.konak.ozel[itemId]?.uyum;
  if (!u) return 1;
  const n = socketedStones(s).find((x) => x.host.key === itemId)?.stones.length ?? 0;
  return u.filter((x) => n >= x.enAz).at(-1)?.bedel ?? 1;
}

/**
 * Görev KUSANMA PR 2: konağı artık giyilmeyen ya da taşınmayan taşlar (konak anahtarı → taş kimlikleri). Kaynaşmış taşlar (kalıcı konak)
 * zırhıyla kalır; sınıf silahı ailesinin taşı eskisi gibi ailesini bekler (evre yükselince yeni evreye geçer).
 */
export function orphanStones(s: SheetLike): Array<{ key: string; stones: string[] }> {
  const hosts = new Set(socketHosts(s).map((h) => h.key));
  return Object.entries(s.yuvalar ?? {}).filter(([key, l]) => l.length && !hosts.has(key) && !D.konak.ozel[key]?.kalici && !D.konak.aile?.[key]).map(([key, stones]) => ({ key, stones }));
}

/** Taş başka bir konakta takılı mı (oluşturucu listesi: taş tek yerde). */
export function stoneUsedElsewhere(s: SheetLike, hostKey: string, stoneId: string): boolean {
  return socketedStones(s).some((x) => x.host.key !== hostKey && x.stones.includes(stoneId));
}

/**
 * Yuvadaki taşların eşya adları (yalnız eşya kaydıyla etki veren Sv.2: `activeItemNames`'e eklenir). SILAH-AILELERI: silah
 * yuvasındaki taş eşya listesine girmez (savunma etkisi bastırılır).
 */
export function socketItemNames(s: SheetLike): string[] {
  return socketedStones(s).filter((x) => !x.host.weapon).flatMap((x) => x.stones).filter((id) => stoneOf(id)?.esya).map((id) => itemById(id)?.name).filter((n): n is string => !!n);
}

/**
 * Görev METIN-DUZELT PR B: özel konağa (Hex'in Paladin Zırhı, Koruyucu Ejderha Mührü) kaynaşmış Seviye 3 taşların eşya adları. Boss
 * Savaş Sanatı taşın kendi güç verisinde (`paket`): savaşçıya buradan yüklenir (201+, `create.ts`), hakkı dinlenmede buradan dolar
 * (`itemCharges.ts`). Taşın bağışıklığı `socketParts`'tan; bu yüzden etkin eşya listesine (`socketItemNames`) girmez.
 */
export function socketPowerNames(s: SheetLike): string[] {
  return socketedStones(s).filter((x) => D.konak.ozel[x.host.key]).flatMap((x) => x.stones).map((id) => itemById(id)?.name).filter((n): n is string => !!n);
}

/**
 * Görev SILAH-AILELERI (plan §4.4): aile silah yuvalarındaki taşların bağlı silaha ek hasarı. `itemName` aile eşyası (bağlı silahı
 * çağıran çözer), `dice` kademeye göre (Sv.1 1d8, Sv.2 2d6, Sv.3 2d8), `once` turda bir (Sv.3).
 */
export function weaponSocketHits(s: SheetLike): Array<{ family: string; itemName: string; stone: string; label: string; dice: string; type: string; tier: Tier; once: boolean }> {
  const out: Array<{ family: string; itemName: string; stone: string; label: string; dice: string; type: string; tier: Tier; once: boolean }> = [];
  for (const { host, stones } of socketedStones(s)) {
    if (!host.weapon || !host.family) continue;
    for (const id of stones) {
      const st = stoneOf(id);
      const dice = st ? AILE.tasHasari[String(st.kademe)] : undefined;
      if (!st || !dice) continue;
      out.push({ family: host.family, itemName: host.name, stone: id, label: `${host.name}: ${itemById(id)?.name ?? id}`, dice, type: st.tur, tier: st.kademe, once: AILE.tasTurdaBir.includes(st.kademe) });
    }
  }
  return out;
}

/** Savaşçıya giden yuva etkileri (süren etki alanları) ve isabet ekleri. */
export function socketParts(s: SheetLike): { effects: Array<Record<string, unknown> & { id: string; name: string }>; hits: Array<{ label: string; dice: string; type: string; types: string[]; direncYokSay?: true }> } {
  const effects: Array<Record<string, unknown> & { id: string; name: string }> = [];
  const hits: Array<{ label: string; dice: string; type: string; types: string[]; direncYokSay?: true }> = [];
  for (const { host, stones } of socketedStones(s)) {
    // SILAH-AILELERI: silah yuvasındaki taşın savunma etkisi yok (ek hasarı `weaponSocketHits`).
    if (host.weapon) continue;
    for (const id of stones) {
      const st = stoneOf(id);
      if (st?.etki) effects.push({ ...st.etki, id: `yuva:${host.key}:${id}`, name: itemById(id)?.name ?? id });
    }
    const sp = D.konak.ozel[host.key];
    if (!sp) continue;
    const n = stones.length;
    const tier = [...(sp.kademeler ?? [])].filter((k) => n >= k.enAz).pop();
    if (tier) effects.push({ ...tier.etki, id: `yuva:${host.key}:kademe`, name: `${host.name} (${n} taş)` });
    const hit = [...(sp.vurus ?? [])].filter((k) => n >= k.enAz).pop();
    const type = stoneOf(stones[0] as string)?.tur;
    // BOSS-ESYA-KANCA: `types` kaynaşmış taşların türleri (113+ seçim; sıra yuva sırası, tekrarsız).
    const types = [...new Set(stones.map((x) => stoneOf(x)?.tur).filter((x): x is string => !!x))];
    if (hit && type) hits.push({ label: `${host.name}: Hükümdar Vuruşu`, dice: hit.zar, type, types, ...(hit.direncYokSay ? { direncYokSay: true } : {}) });
  }
  return { effects, hits };
}

/** Taşın takılabileceği konak türleri (Dungeondex "takılabilir" satırı). */
export function stoneHostKinds(stoneId: string): Array<'zirh' | 'kalkan' | 'cubbe' | 'ozel' | 'silah'> {
  const st = stoneOf(stoneId);
  if (!st) return [];
  // SILAH-AILELERI: aile silah yuvası (Sv.1 L3+, Sv.2 L5+, İlkel Sv.3 yalnız L7).
  if (st.kademe === 3) return st.ilkel ? ['silah', 'kalkan'] : ['ozel'];
  return st.kademe === 1 ? ['zirh', 'kalkan', 'silah'] : ['zirh', 'kalkan', 'cubbe', 'silah'];
}
/** Seviye 3 taşı kabul eden özel konakların eşya kimlikleri. */
export const specialHostIds = (): string[] => Object.keys(D.konak.ozel);
