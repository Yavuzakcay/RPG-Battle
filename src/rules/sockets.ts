/**
 * Görev KATALOG-GUC-TAM D: mühür taşı yuvaları (zırha/kalkana/cübbeye takılan artifact; `data/yuva-kurallari.json`).
 * Taş ayrı bir kapsayıcı değil: yuvaya takılınca etkisini yuvanın eşyasını giyene verir; yuvada olmayan (gevşek) taş etkisizdir.
 * - Görev TAS-VE-DORT-YER (kural sürümü 217): dört taş yeri (`yer`): `govde` (zırh, cübbe ya da zırhsızın kıyafeti), `kalkan` (kalkan ya
 *   da Katlanır Kalkan), `ana` ve `yan` silah (`data/esya-aileleri.json` `yer`). Her yerde en çok bir konak ve bir taş. Zırh yerinin kademesi
 *   görünen evresiyle büyür (`govdeEvresi`); daha iyi yuvası olan zırh geri gitmez. Hex'in Paladin Zırhı (zırh yerini kaplar) ve
 *   Koruyucu Ejderha Mührü (yeri yok) kendi 10 yuvasıyla. 216 ve altında kurulan savaşçı (`dortYerEski`) eski konaklarla (`eskiKonaklar`).
 * - Taş kademesi ≤ yuva kademesi. Etkiler: savunma yerinde Sv.1 türüne sabit −3 (`k109.flatReduce`), Sv.2 direnç (eşya kaydının kendisi,
 *   `activeItemNames`'e girer), Sv.3 bağışıklık; saldırı yerinde bağlı silahın isabetine ek hasar (`weaponSocketHits`), küçük asada büyü
 *   saldırısı isabetine (`odakTasi`). Bir taş tek konakta. Savaş Sanatı yalnız özel konaklarda (`socketPowerNames`).
 * - Hex'in zırhı 5+ taşta AC +1 ve fiziksel direnç, 10 taşta AC +2 ve fiziksel bağışıklık, Hükümdar Vuruşu.
 * - Aile konağının anahtarı aile kimliği (evre yükselince taş geçer). Açıkta kalan taş çantaya döner (`orphanStones` → `kusanma.ts`).
 * Saf (React, DOM, localStorage yok).
 */
import data from '../../data/yuva-kurallari.json';
import aileVeri from '../../data/esya-aileleri.json';
import altVeri from '../../data/alt-sinif-esya.json';
import { items } from '../data';
import type { CharacterSheet } from './stats';
import { kusanili } from './kusanmaHook';
export { yukAdi } from './yukAdi';

type Tier = 1 | 2 | 3;
interface Stone { kademe: Tier; tur: string; etki?: Record<string, unknown>; esya?: boolean }
interface Special { yuva: number; kademe: Tier; yalnizKademe?: Tier; kalici?: boolean; ruh?: boolean;
  /** Görev HEX-TAKIM: kaynaşmış taş sayısına göre uyum bedeli (artan). */ uyum?: Array<{ enAz: number; bedel: number }>;
  kademeler?: Array<{ enAz: number; etki: Record<string, unknown> }>; vurus?: Array<{ enAz: number; zar: string; /** 209+ savaşta */ direncYokSay?: boolean }> }
const D = data as unknown as { konak: { kademe2Nadirlik: string[]; turler: Record<string, boolean>; cubbeYuvasi: string; cubbeEnAz: Tier; ozel: Record<string, Special>;
  /** Görev SILAH-AILELERI: aile kimliği → `true` (silah yuvası), `"zirh"` (kalkan) ya da `"odak"` (küçük asa). */ aile?: Record<string, true | 'zirh' | 'odak'> }; taslar: Record<string, Stone>;
  eskiTaslar: { kayitlar: Record<string, { ad: string; tur: string }> } };
/** Dört taş yeri; `null`: hiçbir yeri kaplamayan özel konak. */
export type TasYeri = 'govde' | 'kalkan' | 'ana' | 'yan';
export const TAS_YERLERI: readonly TasYeri[] = ['govde', 'kalkan', 'ana', 'yan'];
interface Aile { id: string; buyuSilahi?: boolean; yer: Exclude<TasYeri, 'govde'> }
const AILE = aileVeri as unknown as { evreler: Array<{ evre: number; yuva: 0 | Tier }>; tasHasari: Record<string, string>; tasTurdaBir: number[]; /** 216 ve altı. */ tasTurdaBirEski: number[];
  silah: Aile[]; zirh: Aile[]; odak: Aile[] };
const AILE_YERI = new Map([...AILE.silah, ...AILE.zirh, ...AILE.odak].map((f) => [f.id, f.yer]));
/** Zırh yerinin bu seviyedeki kademesi (görünen gövde evresinden: 3–4 Sv.1, 5–6 Sv.2, 7 Sv.3). */
const govdeKademesi = (seviye: number): 0 | Tier => evreTier((altVeri as unknown as { govdeEvresi: Array<[number, number]> }).govdeEvresi.filter(([n]) => seviye >= n).pop()?.[1]);
/** SILAH-AILELERI: büyü silahı ailesi mi (taş takılıyken silahın kendi hasarı da taşın türüne döner; plan §4.4). */
export const familySpellWeapon = (aile: string): boolean => !!AILE.silah.find((f) => f.id === aile)?.buyuSilahi;

/**
 * `family`: Görev SILAH-AILELERI aile konağı (anahtar aile kimliği; kademe evreden); `weapon`: silah yuvası (taşın savunma etkisi
 * işlemez, bağlı silahın isabetine ek hasar).
 */
export interface SocketHost { key: string; name: string; slots: number; tier: Tier; only?: Tier; robe?: boolean; permanent?: boolean; family?: string; weapon?: boolean;
  /** 217+: kapladığı taş yeri (Koruyucu Ejderha Mührü'nde yok). */ yer?: TasYeri; /** Küçük asa yuvası (büyü saldırısı isabeti). */ odak?: boolean }
type SheetLike = { itemNames: string[]; armorName?: string | null; shield?: boolean; yuvalar?: Record<string, string[]>; yuvaCift?: true; kusanmaKapali?: true; dortYerEski?: true; level?: number };

/** SILAH-AILELERI: evrenin yuva kademesi (0 yuvasız; L3–4 → 1, L5–6 → 2, L7 → 3; `data/esya-aileleri.json`). */
export function evreTier(evre: number | undefined): 0 | Tier { return AILE.evreler.find((e) => e.evre === evre)?.yuva ?? 0; }

export const stoneOf = (id: string): Stone | undefined => D.taslar[id];
export const isStone = (id: string): boolean => !!D.taslar[id];
export const STONE_IDS = Object.keys(D.taslar);
const itemById = (id: string) => items.find((i) => i.id === id);
const itemByName = (n: string) => items.find((i) => i.name === n);

const eskiMi = (s: SheetLike): boolean => !!s.dortYerEski || !!s.yuvaCift || !!s.kusanmaKapali;

/** Karakterin yuva taşıyan eşyaları: dört yerin konakları (zırh, kalkan, ana, yan sırasıyla) ve yeri olmayan özel konak. */
export function socketHosts(raw: SheetLike): SocketHost[] {
  if (eskiMi(raw)) return eskiKonaklar(raw);
  const s = kusanili(raw), beden = govdeKademesi(s.level ?? 1);
  const buyut = (t: Tier): Tier => Math.max(t, beden) as Tier;
  const ozel: SocketHost[] = [], zirh: SocketHost[] = [], cubbe: SocketHost[] = [], diger: SocketHost[] = [];
  let kalkanVar = false;
  for (const n of s.itemNames) {
    const it = itemByName(n), k = it?.katalog;
    if (!it || !k) continue;
    if (k.tur === 'kalkan') kalkanVar = true;
    const fam = it.aile ? D.konak.aile?.[it.aile] : undefined;
    if (fam && it.aile) {
      const tier = evreTier(it.evre), yer = AILE_YERI.get(it.aile);
      if (tier && yer) diger.push({ key: it.aile, name: it.name, slots: 1, tier, family: it.aile, yer, ...(fam === true ? { weapon: true } : {}), ...(fam === 'odak' ? { odak: true } : {}) });
      continue;
    }
    const sp = D.konak.ozel[it.id];
    if (sp) { ozel.push({ key: it.id, name: it.name, slots: sp.yuva, tier: sp.kademe, ...(k.tur === 'zirh' ? { yer: 'govde' as const } : {}), ...(sp.yalnizKademe ? { only: sp.yalnizKademe } : {}), ...(sp.kalici ? { permanent: true } : {}) }); continue; }
    if (!k.tur || !D.konak.turler[k.tur]) continue;
    const tier: Tier = D.konak.kademe2Nadirlik.includes(k.nadirlik ?? '') ? 2 : 1;
    if (k.tur === 'kalkan') diger.push({ key: it.id, name: it.name, slots: 1, tier, yer: 'kalkan' });
    else (k.yuva === D.konak.cubbeYuvasi ? cubbe : zirh).push({ key: it.id, name: it.name, slots: 1, tier: buyut(tier), yer: 'govde' });
  }
  if (s.shield && !kalkanVar) diger.push({ key: '$shield', name: 'Shield', slots: 1, tier: 1, yer: 'kalkan' });
  // Zırh yeri: Hex'in zırhı, giyilen katalog zırhı, giyilen SRD zırhı; zırhsızken cübbe, o da yoksa kıyafet (yuvası evreyle açılır).
  const zirhli = !!s.armorName && s.armorName !== 'Zırhsız';
  const duz: SocketHost[] = zirhli ? [{ key: '$armor', name: s.armorName as string, slots: 1, tier: buyut(1), yer: 'govde' }] : [...cubbe, ...(beden ? [{ key: '$armor', name: 'Zırhsız', slots: 1, tier: beden, yer: 'govde' as const }] : [])];
  const aday = [...ozel.filter((h) => h.yer), ...zirh, ...duz, ...diger];
  const dolu = (h: SocketHost): boolean => !!s.yuvalar?.[h.key]?.length;
  const yerler = TAS_YERLERI.flatMap((yer) => {
    const l = aday.filter((h) => h.yer === yer);
    // Aynı yerde birden çok yuvalı silah kalmışsa (eski kayıt) taşı olan, sonra ilk kuşanılan; zırh yerinde giyilen.
    const h = yer === 'govde' ? l[0] : l.find(dolu) ?? l[0];
    return h ? [h] : [];
  });
  return [...yerler, ...ozel.filter((h) => !h.yer)];
}

/** 216 ve altı: her yuvalı eşya bir konak. */
function eskiKonaklar(raw: SheetLike): SocketHost[] {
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
    if (fam === 'odak') continue;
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
  if (host.only) return st.kademe === host.only ? null : 'ozel';
  if (st.kademe === 3 && host.tier !== 3) return 'ozel';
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
 * zırhıyla kalır; ailenin taşı ailesini bekler (evre yükselince yeni evreye geçer), yerini başka eşya aldıysa çantaya döner.
 */
export function orphanStones(s: SheetLike): Array<{ key: string; stones: string[] }> {
  const list = socketHosts(s), hosts = new Set(list.map((h) => h.key));
  const bekler = (key: string): boolean => !!D.konak.aile?.[key] && (eskiMi(s) || !list.some((h) => h.yer === AILE_YERI.get(key)));
  return Object.entries(s.yuvalar ?? {}).filter(([key, l]) => l.length && !hosts.has(key) && !D.konak.ozel[key]?.kalici && !bekler(key)).map(([key, stones]) => ({ key, stones }));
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
  return socketedStones(s).filter((x) => !x.host.weapon && !x.host.odak).flatMap((x) => x.stones).filter((id) => stoneOf(id)?.esya).map((id) => itemById(id)?.name).filter((n): n is string => !!n);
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
 * çağıran çözer), `dice` kademeye göre (Sv.1 1d8, Sv.2 2d6, Sv.3 2d8), `once` turda bir (yalnız 216 ve altında Sv.3).
 */
export function weaponSocketHits(s: SheetLike): Array<{ family: string; itemName: string; stone: string; label: string; dice: string; type: string; tier: Tier; once: boolean }> {
  const out: Array<{ family: string; itemName: string; stone: string; label: string; dice: string; type: string; tier: Tier; once: boolean }> = [];
  for (const { host, stones } of socketedStones(s)) {
    if (!host.weapon || !host.family) continue;
    for (const id of stones) {
      const st = stoneOf(id);
      const dice = st ? AILE.tasHasari[String(st.kademe)] : undefined;
      if (!st || !dice) continue;
      out.push({ family: host.family, itemName: host.name, stone: id, label: `${host.name}: ${itemById(id)?.name ?? id}`, dice, type: st.tur, tier: st.kademe, once: (eskiMi(s) ? AILE.tasTurdaBirEski : AILE.tasTurdaBir).includes(st.kademe) });
    }
  }
  return out;
}

/** Görev TAS-VE-DORT-YER: küçük asanın taşı: büyü saldırısı isabetine turda bir kez ek hasar. */
export function odakTasi(s: SheetLike): { family: string; itemName: string; label: string; dice: string; type: string } | null {
  const x = socketedStones(s).find((y) => y.host.odak), id = x?.stones[0], st = id ? stoneOf(id) : undefined;
  const dice = st ? AILE.tasHasari[String(st.kademe)] : undefined;
  return x?.host.family && id && st && dice ? { family: x.host.family, itemName: x.host.name, label: `${x.host.name}: ${itemById(id)?.name ?? id}`, dice, type: st.tur } : null;
}

/** Savaşçıya giden yuva etkileri (süren etki alanları) ve isabet ekleri. */
export function socketParts(s: SheetLike): { effects: Array<Record<string, unknown> & { id: string; name: string }>; hits: Array<{ label: string; dice: string; type: string; types: string[]; direncYokSay?: true }> } {
  const effects: Array<Record<string, unknown> & { id: string; name: string }> = [];
  const hits: Array<{ label: string; dice: string; type: string; types: string[]; direncYokSay?: true }> = [];
  for (const { host, stones } of socketedStones(s)) {
    // SILAH-AILELERI: silah yuvasındaki taşın savunma etkisi yok (ek hasarı `weaponSocketHits`).
    if (host.weapon || host.odak) continue;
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
export function stoneHostKinds(stoneId: string): Array<'zirh' | 'kalkan' | 'cubbe' | 'ozel' | 'silah' | 'odak'> {
  const st = stoneOf(stoneId);
  return st ? ['zirh', 'cubbe', 'kalkan', 'silah', 'odak', ...(st.kademe === 3 ? ['ozel' as const] : [])] : [];
}
/** Seviye 3 taşı kabul eden özel konakların eşya kimlikleri. */
export const specialHostIds = (): string[] => Object.keys(D.konak.ozel);

const ESKI_TAS = D.eskiTaslar.kayitlar;
const ESKI_TAS_ADI = new Map(Object.entries(ESKI_TAS).map(([id, x]) => [x.ad, id]));
/** Kaldırılan taşın eşya adı mı (eski kayıt). */
export const eskiTasAdi = (ad: string): boolean => ESKI_TAS_ADI.has(ad);
/**
 * Görev TAS-VE-DORT-YER: kaldırılan Sv.3 taşlar (`eskiTaslar`) aynı türün boss taşına döner; o taş karakterde zaten varsa ikinci kopya
 * yerine Uyanmış taşına. Yuvadaki yerinde kalır, çantadaki çantada. Eski taş yoksa aynı nesne.
 */
export function eskiTasGecisi<T extends Pick<CharacterSheet, 'itemNames' | 'canta' | 'yuvalar'>>(s: T): T {
  const yuvada = Object.values(s.yuvalar ?? {}).flat(), adlar = [...(s.itemNames ?? []), ...(s.canta ?? [])];
  if (!yuvada.some((id) => ESKI_TAS[id]) && !adlar.some(eskiTasAdi)) return s;
  const tas = (tur: string, kademe: Tier): string => STONE_IDS.find((id) => D.taslar[id]?.tur === tur && D.taslar[id]?.kademe === kademe) as string;
  const var0 = new Set([...yuvada, ...adlar.flatMap((n) => itemByName(n)?.id ?? [])]);
  const cevir = (id: string): string => { const tur = ESKI_TAS[id]?.tur; if (!tur) return id; const boss = tas(tur, 3), yeni = var0.has(boss) ? tas(tur, 2) : boss; var0.add(yeni); return yeni; };
  const ad = (n: string): string => { const id = ESKI_TAS_ADI.get(n); return id ? itemById(cevir(id))?.name ?? n : n; };
  const yuvalar = s.yuvalar && Object.fromEntries(Object.entries(s.yuvalar).map(([k, l]) => [k, l.map(cevir)]));
  return { ...s, ...(yuvalar ? { yuvalar } : {}), itemNames: s.itemNames.map(ad), ...(s.canta ? { canta: s.canta.map(ad) } : {}) };
}
