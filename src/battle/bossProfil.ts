/**
 * Görev DUSMAN-KAGIT-2 (A aşaması): karakter kâğıdındaki isteğe bağlı boss profili (`CharacterSheet.bossProfili`). Kâğıttan
 * kurulan **düşmana** (`combatantFromSheet` `side: 'enemies'`) savaş başında kopyalanır (`Combatant.bossProfil`; replay
 * profilden bağımsız, olayda savaşçının kopyası). Partideki kâğıtta yok sayılır. Kodda hiçbir boss adı ya da kimliği yok:
 * davranışın tamamı veriden (şema harita/belgeler/BOSS-PROFIL-SEMA.md).
 *
 * Mevcut boss altyapısının aynısı okunur, yeni mekanik yok:
 * - `efsanevi`: `data/efsanevi.json` `monsters[id]` biçimi (`boss.ts` `legendaryOf` canavar kaydı yoksa profili okur).
 * - `lr`: Legendary Resistance (N/Day) → `resources.legendaryResistance` (canavardaki gibi; kullanım `effectDice.ts`).
 * - `faz2`: canavar kaydının `faz2` bloğu (`faz2.ts`; kural sürümü 107+).
 * - `yz.ucus`: uçan boss yapay zekâsı (`ai.ts` `bossFlightMove`; varsayılan açık, `false` kapatır).
 * - `tetikler`: genel tetik (olay, koşul, etki); şimdilik "yenildi" → eşya görsel varyantı (`app/itemVariant.ts`; yalnız görünüm).
 * - `gorsel`: `data/boss-gorsel.json` anahtarı (jeton görseli).
 * - `cr`: Serüven XP'si için elle CR (yoksa tahmin; `data/kagit-dusmanlar.json` kaydındaki `cr` bunu ezer).
 * - `zihinAtlama` (Görev ZIHIN-ATLAMA-1, kural sürümü 116+): zincirli zihin atlama, boş beden, kaçınma (`zihinAtlama.ts`).
 * - `katalog`: `data/katalog-gucler.json` canavar kaydı bağlantısı (Görev DUSMAN-KAGIT-2B): savaşçıya `katalogId`; güçler
 *   `gucKimligi` ile (aura/pasif, Faz 2 eklemeleri, Rebirth, Soul Bond, LR temizliği, yakalama sınırı, efsanevi yamalar).
 * - `cagirma` (Görev MALEK-CAGIRMA, kural sürümü 185+): yaratık çağırma: dalgayla (ilk tur, aralık) ya da faz geçişinde (`cagirma.ts`).
 * - `suzulme` (Görev MALEK-CAGIRMA, 185+): savaş boyunca süzülme, isteğe bağlı kendi turunda uçuş (`suzulme.ts`).
 */
import { KABUK_BPS, KABUK_GECEN } from './elmasKabuk';
import { imzaSilahi } from './imzaSilah';
import { TABAN_VERSION } from './tabanSurum';
import type { BuyusuzSilah, Faz2Block, FazBlock } from '../data';
import { buyuSeviyeErrors, buyusuzSilahErrors, faz2Errors, fazlarErrors } from '../rules/faz2Schema';
import { bossGorsel, bossGuardsOf, fazGorselOk } from './bossFazlar';
import { BOSS_ATOLYE_VERSION } from './bossAtolyeSurum';
import type { LegendaryAction, LegendarySpec } from './boss';
import { FAZ2_VERSION, faz2Kopya } from './faz2Surum';
import { CAGIR_VERSION } from './cagirSurum';
import { withSuzulme } from './suzulmeCore';
import cagirmaVeri from '../../data/cagirma.json';
import { BOSS_ESYA113_VERSION } from './bossEsya113Surum';
import { MORA_DENGE_VERSION } from './moraDengeSurum';
import { items, katalogMonsters, monsters } from '../data';
import { allGuc, allyOnlyMonster } from './katalog109Data';
import type { Ability } from '../rules/abilities';
import type { Avatar, Combatant } from './types';

/** Genel tetik: olay + (ayrılmış) koşul + etki. */
export interface BossTetik {
  /** `yenildi`: savaş bitince boss düşman tarafında 0 HP'de ya da ölü. */
  olay: 'yenildi';
  /** Ayrılmış: şimdilik desteklenen koşul yok (alan yok ya da boş nesne). */
  kosul?: Record<string, never>;
  /** Etki: eşyanın görsel varyantı (`data/esya-gorsel-varyant.json` eşya kimliği ve varyant anahtarı). */
  etki: { esyaVaryant: { esya: string; varyant: string } };
}

export interface BossProfil {
  efsanevi?: LegendarySpec;
  lr?: number;
  faz2?: Faz2Block;
  /**
   * YZ bayrakları. `ucus`: uçan boss hareketi. Görev BOSS-ESYA-KANCA (kural sürümü 113+; 112 ve altında okunmaz):
   * `rol` YZ rolü (Game Master kurulumdaki rol seçimi önce), `kaynak` kaynak kullanımı (`carpan`: slot/kaynak maliyet
   * cezasının çarpanı; `guclu`: `yuvaEnAz` ve üstü slotlu büyü yalnız `zaman` koşulunda harcanır: hep / yariCan / faz2),
   * `esyaOnceligi`: imza eşyalarının kimlikleri (sırayla; düğmeleri aday kesiminde öne alınır ve puana ek alır).
   */
  yz?: { ucus?: boolean; rol?: BossYzRol; kaynak?: BossYzKaynak; esyaOnceligi?: string[]; buyuOnceligi?: BossYzBuyuOnceligi };
  tetikler?: BossTetik[];
  katalog?: string;
  gorsel?: string;
  cr?: string;
  /** Görev ZIHIN-ATLAMA-1 (kural sürümü 116+; 115 ve altında okunmaz): zincirli zihin atlama (`zihinAtlama.ts`). */
  zihinAtlama?: ZihinAtlama;
  /**
   * Görev MORA-CUBBE-VE-DENGE 3d (kural sürümü 118+; 117 ve altında okunmaz): kâğıt bossun can eki (en yüksek ve başlangıç HP'ye;
   * kâğıdın türetilmiş canının üstüne, denge kolu). −200…500 (MAHSER-YOL-A pilot: eksi değer canı düşürür), 0 olmaz.
   */
  canEk?: number;
  /** Görev MAHSER-YOL-A (kural sürümü 164+; 163 ve altında okunmaz): canavar tabanı (`taban.ts`). */
  canavarTabani?: CanavarTabani;
  /** Görev MAHSER-YOL-A PR2 (164+): Elmas Kabuk: tek vuruşun ham toplamı `esik` altındaysa hasar yok, B/P/S direnci; force ve psychic geçer. */
  elmasKabuk?: { esik: number };
  /** Görev BOSS-ATOLYESI (A3, kural sürümü 124+): sıralı faz geçişleri (en çok 3; varsa `faz2` yerine). */
  fazlar?: FazBlock[];
  /** Görev BOSS-ATOLYESI (A1, 124+): büyüsüz silah saldırısının B/P/S hasarına bağışıklık ya da direnç. */
  buyusuzSilah?: BuyusuzSilah;
  /** Görev BOSS-ATOLYESI (A2, 124+): bu seviye ve altında yapılan, karşı taraftan gelen büyülere bağışık. */
  buyuSeviyeBagisik?: number;
  /** Görev MALEK-CAGIRMA (kural sürümü 185+; 184 ve altında okunmaz): çağırma satırları (`cagirma.ts`). */
  cagirma?: BossCagirma[];
  /** Görev MALEK-CAGIRMA (185+; 184 ve altında okunmaz): süzülme (`suzulme.ts`). */
  suzulme?: BossSuzulme;
}

/**
 * Görev MALEK-CAGIRMA: çağırma satırı. Eylem harcamaz; çağıranın kendi turunun başında (`ilkTur`, sonra her `aralik` turda bir) ya da
 * verilen faza geçtiği anda bir kez (`faz`). Çağrılan belirdiği tur oynamaz, tarafı ayakta tutmaz, çağıran düşünce kaybolur.
 */
export interface BossCagirma {
  /** Çağrılan yaratık: oyunun canavar kimliği. */
  birim: string;
  /** Birimin görünümü (`Monster.gorunumler` anahtarı); liste verilirse her çağrılana listeden birbirinden farklı rastgele biri. */
  gorunum?: string | string[];
  /** Bir çağırmada gelen sayı. */
  sayi: number;
  /** Dalga: ilk savaş turu ve aralık (tur). */
  ilkTur?: number;
  aralik?: number;
  /** Dalga yerine: bu faza (2–4) geçince bir kez. */
  faz?: number;
  /** Aynı anda sahada en çok (bu satırın birimi). Aşan kısım gelmez. */
  ustSinir?: number;
  /** `harita` (varsayılan): haritanın belirme noktaları (`belirme`) varsa oradan, yoksa çağırana en yakın boş yer; `yakin`: hep en yakın. */
  yer?: 'harita' | 'yakin';
  /** Ayar düğmeleri (kademe tablosu): birimin canı ve hasar zarının çarpanı. */
  can?: number;
  hasarCarpani?: number;
}
/** Süzülme: `ft` en çok yükseklik (yürüme hızında, zemin etkisi yok); `ucusFt`: yalnız kendi turunda uçarak bu yüksekliğe dek. */
export interface BossSuzulme { ft: number; ucusFt?: number }

const tamSayi = (v: unknown, en: number, cok: number) => Number.isInteger(v) && (v as number) >= en && (v as number) <= cok;
function cagirmaHatalari(l: unknown, where: string): string[] {
  const w0 = `${where}.cagirma`;
  if (!Array.isArray(l) || !l.length) return [`${w0}: boş olmayan liste olmalı`];
  return l.flatMap((x: Record<string, unknown> | null, i): string[] => {
    const w = `${w0}[${i}]`;
    if (!x || typeof x !== 'object' || Array.isArray(x)) return [`${w}: nesne olmalı`];
    const out: string[] = [];
    for (const k of Object.keys(x)) if (!['birim', 'gorunum', 'sayi', 'ilkTur', 'aralik', 'faz', 'ustSinir', 'yer', 'can', 'hasarCarpani'].includes(k)) out.push(`${w}: bilinmeyen alan "${k}"`);
    // Canavar verisi tembel: yüklenmemişse kimlik ve görünüm burada denetlenmez.
    const m = monsters.length > 0 ? [...monsters, ...katalogMonsters].find((y) => y.id === x.birim) : undefined;
    if (typeof x.birim !== 'string' || !x.birim || (monsters.length > 0 && !m)) out.push(`${w}.birim: oyunun canavar kimliği olmalı "${String(x.birim)}"`);
    const g = x.gorunum === undefined ? [] : Array.isArray(x.gorunum) ? x.gorunum : [x.gorunum];
    if (g.some((y) => typeof y !== 'string' || (m && !m.gorunumler?.[y])) || (Array.isArray(x.gorunum) && (!g.length || new Set(g).size !== g.length))) out.push(`${w}.gorunum: birimin görünüm anahtarı ya da farklı anahtarların listesi olmalı`);
    if (!tamSayi(x.sayi, 1, 8)) out.push(`${w}.sayi: 1–8 tam sayı olmalı`);
    if (Array.isArray(x.gorunum) && typeof x.sayi === 'number' && g.length < x.sayi) out.push(`${w}.gorunum: en az ${x.sayi} farklı görünüm olmalı`);
    const dalga = x.ilkTur !== undefined || x.aralik !== undefined;
    if (dalga === (x.faz !== undefined)) out.push(`${w}: ya ilkTur + aralik ya da faz olmalı`);
    if (dalga && (!tamSayi(x.ilkTur, 1, 20) || !tamSayi(x.aralik, 1, 20))) out.push(`${w}: ilkTur ve aralik 1–20 tam sayı olmalı`);
    if (x.faz !== undefined && !tamSayi(x.faz, 2, 4)) out.push(`${w}.faz: 2–4 tam sayı olmalı`);
    if (x.ustSinir !== undefined && !tamSayi(x.ustSinir, 1, 16)) out.push(`${w}.ustSinir: 1–16 tam sayı olmalı`);
    if (x.yer !== undefined && x.yer !== 'harita' && x.yer !== 'yakin') out.push(`${w}.yer: harita ya da yakin olmalı`);
    const [ca, cb] = cagirmaVeri.canAraligi as [number, number];
    if (x.can !== undefined && !tamSayi(x.can, ca, cb)) out.push(`${w}.can: ${ca}–${cb} tam sayı olmalı`);
    const [ha, hb] = cagirmaVeri.carpanAraligi as [number, number];
    if (x.hasarCarpani !== undefined && !(typeof x.hasarCarpani === 'number' && x.hasarCarpani >= ha && x.hasarCarpani <= hb)) out.push(`${w}.hasarCarpani: ${ha}–${hb} sayı olmalı`);
    return out;
  });
}
function suzulmeHatalari(s: unknown, where: string): string[] {
  const w = `${where}.suzulme`;
  if (!s || typeof s !== 'object' || Array.isArray(s)) return [`${w}: nesne olmalı`];
  const x = s as Record<string, unknown>;
  const out: string[] = [];
  for (const k of Object.keys(x)) if (k !== 'ft' && k !== 'ucusFt') out.push(`${w}: bilinmeyen alan "${k}"`);
  if (x.ft !== 5) out.push(`${w}.ft: 5 olmalı`);
  if (x.ucusFt !== undefined && !(tamSayi(x.ucusFt, 10, 60) && (x.ucusFt as number) % 5 === 0)) out.push(`${w}.ucusFt: 10–60, 5'in katı olmalı`);
  return out;
}

/**
 * Görev ZIHIN-ATLAMA-1: zihin atlama. Hedef `yetenek` save'i (`dc`) kaçırırsa zihin ona geçer; tur başına en çok `tavan` deneme
 * (teknik güvenlik tavanı, varsayılan 12). `bos.kacinma`: boş bedene isabette bedenin `yetenek` save'i (`dc`; tepki/kaynak yok),
 * başarıda hasar yok; `esya` verilirse yalnız o eşya bedendeyken (eşyanın `item:<kimlik>` etkisi).
 */
export interface ZihinAtlama {
  /** Görev MORA-GUC-ADI: gücün görünen adı (günlük, rozet; yalnız gösterim). */
  ad?: { tr: string; en: string };
  dc: number;
  yetenek: Ability;
  tavan?: number;
  bos?: { kacinma?: { yetenek: Ability; dc: number; esya?: string } };
  /**
   * Görev MORA-CUBBE-VE-DENGE (kural sürümü 117+; 116 ve altında okunmaz): açılış hamlesi. Savaş başlar başlamaz, ilk turdan önce
   * inisiyatif sırasında ilk oynayacak uygun düşmana aynı save (`dc`, `yetenek`); uygun değilse sıradaki. `eylem: 'bonus'`: zihin
   * atlayanın 1. turdaki bonus eylemi harcanır. Zincir sayacına ve tavana girmez (`zihinAtlama.ts` `mindOpeningEvents`).
   */
  acilis?: { eylem: 'bonus' };
}
/**
 * Görev MAHSER-YOL-A: kâğıda eklenen canavar (`kimlik`: canavar kimliği) ve ayar ekleri: `acEk`, `dcEk` (taban saldırı ve yetenek
 * DC'leri), `hasarEk` (taban saldırılarının sabit hasarı); HP eki profildeki `canEk`. `kapali`: tabandan alınmayanlar
 * (`saldiri:<ad>`, `multiattack`, `yetenek:<id>`, `pasif`, `efsanevi:<id>`).
 */
export interface CanavarTabani { kimlik: string; acEk?: number; dcEk?: number; hasarEk?: number; kapali?: string[]; /** PR2: imza silahı (`data/imza-silahlari.json`). */ silah?: string }
const KAPALI_RE = /^(multiattack|pasif|(saldiri|yetenek|efsanevi):.+)$/;
function tabanHatalari(t: unknown, where: string): string[] {
  const w = `${where}.canavarTabani`;
  if (!t || typeof t !== 'object' || Array.isArray(t)) return [`${w}: nesne olmalı`];
  const x = t as Record<string, unknown>;
  const out: string[] = [];
  for (const k of Object.keys(x)) if (!['kimlik', 'acEk', 'dcEk', 'hasarEk', 'kapali', 'silah'].includes(k)) out.push(`${w}: bilinmeyen alan "${k}"`);
  // Canavar verisi tembel: yüklenmemişse kimlik burada denetlenmez (kurulumda `getMonster` hata verir).
  if (typeof x.kimlik !== 'string' || !x.kimlik || (monsters.length > 0 && !monsters.some((m) => m.id === x.kimlik))) out.push(`${w}.kimlik: oyunun canavar kimliği olmalı "${String(x.kimlik)}"`);
  for (const [k, en] of [['acEk', 10], ['dcEk', 10], ['hasarEk', 15]] as const) if (x[k] !== undefined && !(Number.isInteger(x[k]) && Math.abs(x[k] as number) <= en)) out.push(`${w}.${k}: −${en}…${en} tam sayı olmalı`);
  if (x.silah !== undefined && !imzaSilahi(x.silah as string)) out.push(`${w}.silah: data/imza-silahlari.json'da olmayan silah "${String(x.silah)}"`);
  if (x.kapali !== undefined && (!Array.isArray(x.kapali) || x.kapali.some((k) => typeof k !== 'string' || !KAPALI_RE.test(k)))) out.push(`${w}.kapali: "saldiri:<ad>", "multiattack", "yetenek:<id>", "pasif", "efsanevi:<id>" listesi olmalı`);
  return out;
}
export const ZIHIN_TAVAN = 12;
const ABILITIES: readonly Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const dcOk = (v: unknown) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 30;
function zihinHatalari(z: unknown, where: string): string[] {
  const w = `${where}.zihinAtlama`;
  if (!z || typeof z !== 'object' || Array.isArray(z)) return [`${w}: nesne olmalı`];
  const x = z as Record<string, unknown>;
  const out: string[] = [];
  for (const k of Object.keys(x)) if (!['ad', 'dc', 'yetenek', 'tavan', 'bos', 'acilis'].includes(k)) out.push(`${w}: bilinmeyen alan "${k}"`);
  if (x.acilis !== undefined) {
    const a = x.acilis as Record<string, unknown> | null;
    if (!a || typeof a !== 'object' || Array.isArray(a) || a.eylem !== 'bonus' || Object.keys(a).length !== 1) out.push(`${w}.acilis: { eylem: "bonus" } olmalı`);
  }
  const ad = x.ad as Record<string, unknown> | undefined;
  if (ad !== undefined && (!ad || typeof ad !== 'object' || typeof ad.tr !== 'string' || typeof ad.en !== 'string' || !ad.tr || !ad.en || Object.keys(ad).length !== 2)) out.push(`${w}.ad: { tr, en } dolu metin olmalı`);
  if (!dcOk(x.dc)) out.push(`${w}.dc: 1–30 tam sayı olmalı`);
  if (!ABILITIES.includes(x.yetenek as Ability)) out.push(`${w}.yetenek: ${ABILITIES.join(', ')} olmalı`);
  if (x.tavan !== undefined && !(Number.isInteger(x.tavan) && (x.tavan as number) >= 1 && (x.tavan as number) <= 50)) out.push(`${w}.tavan: 1–50 tam sayı olmalı`);
  if (x.bos !== undefined) {
    const b = x.bos as Record<string, unknown> | null;
    if (!b || typeof b !== 'object' || Array.isArray(b)) out.push(`${w}.bos: nesne olmalı`);
    else {
      for (const k of Object.keys(b)) if (k !== 'kacinma') out.push(`${w}.bos: bilinmeyen alan "${k}"`);
      const kc = b.kacinma as Record<string, unknown> | undefined;
      if (kc !== undefined) {
        if (!kc || typeof kc !== 'object' || Array.isArray(kc)) out.push(`${w}.bos.kacinma: nesne olmalı`);
        else {
          for (const k of Object.keys(kc)) if (!['yetenek', 'dc', 'esya'].includes(k)) out.push(`${w}.bos.kacinma: bilinmeyen alan "${k}"`);
          if (!ABILITIES.includes(kc.yetenek as Ability)) out.push(`${w}.bos.kacinma.yetenek: ${ABILITIES.join(', ')} olmalı`);
          if (!dcOk(kc.dc)) out.push(`${w}.bos.kacinma.dc: 1–30 tam sayı olmalı`);
          if (kc.esya !== undefined && (typeof kc.esya !== 'string' || !items.some((i) => i.id === kc.esya))) out.push(`${w}.bos.kacinma.esya: oyunun eşya kimliği olmalı`);
        }
      }
    }
  }
  return out;
}

const KNOWN = new Set(['efsanevi', 'lr', 'faz2', 'yz', 'tetikler', 'katalog', 'gorsel', 'cr', 'zihinAtlama', 'canEk', 'canavarTabani', 'elmasKabuk', 'fazlar', 'buyusuzSilah', 'buyuSeviyeBagisik', 'cagirma', 'suzulme']);
/** Görev BOSS-ESYA-KANCA (113): YZ rolleri (`ai/evaluate.ts` `AI_ROLES` ile aynı) ve kaynak kuralı. */
export type BossYzRol = 'hasarci' | 'kontrolcu' | 'destek' | 'tank';
export const BOSS_YZ_ROLLERI: readonly BossYzRol[] = ['hasarci', 'kontrolcu', 'destek', 'tank'];
export interface BossYzKaynak { carpan?: number; guclu?: { yuvaEnAz: number; zaman: 'hep' | 'yariCan' | 'faz2' } }
/**
 * Görev MORA-CUBBE-VE-DENGE 3a (yalnız YZ kararı; 113+ boss YZ alanlarıyla aynı kapı): `buyuler` (sırayla) güçlü kontrol büyüleri,
 * savaşın ilk `turEnCok` turunda (yoksa her tur) adayları kesimden önce öne alınır ve düşmanlarda beklenen etkiyle orantılı değer alır
 * (`ai/evaluate.ts` `bossYzParts`, `data/yz-roller.json` `bossYz113.buyuOncelik`).
 */
export interface BossYzBuyuOnceligi { buyuler: string[]; turEnCok?: number }
const ZAMANLAR = ['hep', 'yariCan', 'faz2'];
function yzHatalari(y: Record<string, unknown>, where: string): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(y)) {
    const w = `${where}.yz.${k}`;
    if (k === 'ucus') { if (typeof v !== 'boolean') out.push(`${w}: true/false olmalı`); continue; }
    if (k === 'rol') { if (!BOSS_YZ_ROLLERI.includes(v as BossYzRol)) out.push(`${w}: ${BOSS_YZ_ROLLERI.join(', ')} olmalı`); continue; }
    if (k === 'kaynak') {
      const x = v as Record<string, unknown> | null;
      if (!x || typeof x !== 'object' || Array.isArray(x)) { out.push(`${w}: nesne olmalı`); continue; }
      for (const kk of Object.keys(x)) if (kk !== 'carpan' && kk !== 'guclu') out.push(`${w}: bilinmeyen alan "${kk}"`);
      if (x.carpan !== undefined && !(typeof x.carpan === 'number' && x.carpan >= 0 && x.carpan <= 3)) out.push(`${w}.carpan: 0–3 sayı olmalı`);
      const g = x.guclu as Record<string, unknown> | undefined;
      if (g !== undefined && (!g || typeof g !== 'object' || !Number.isInteger(g.yuvaEnAz) || (g.yuvaEnAz as number) < 1 || (g.yuvaEnAz as number) > 9
        || !ZAMANLAR.includes(g.zaman as string) || Object.keys(g).some((kk) => kk !== 'yuvaEnAz' && kk !== 'zaman'))) out.push(`${w}.guclu: { yuvaEnAz: 1–9, zaman: ${ZAMANLAR.join(' | ')} } olmalı`);
      continue;
    }
    if (k === 'buyuOnceligi') {
      const x = v as Record<string, unknown> | null;
      if (!x || typeof x !== 'object' || Array.isArray(x) || !Array.isArray(x.buyuler) || !x.buyuler.length
        || x.buyuler.some((n) => typeof n !== 'string' || !n)
        || (x.turEnCok !== undefined && !(Number.isInteger(x.turEnCok) && (x.turEnCok as number) >= 1 && (x.turEnCok as number) <= 20))
        || Object.keys(x).some((kk) => kk !== 'buyuler' && kk !== 'turEnCok')) out.push(`${w}: { buyuler: [büyü adları], turEnCok?: 1–20 } olmalı`);
      continue;
    }
    if (k === 'esyaOnceligi') {
      if (!Array.isArray(v) || !v.length || v.some((id) => typeof id !== 'string' || !items.some((i) => i.id === id))) out.push(`${w}: oyunun eşya kimliklerinden boş olmayan liste olmalı`);
      continue;
    }
    out.push(`${w}: bilinmeyen alan`);
  }
  return out;
}
const KINDS = new Set<LegendaryAction['kind']>(['strike', 'rays', 'command', 'spell', 'save', 'teleport', 'buff', 'quake', 'drain', 'heal', 'seal', 'pull']);
const CR_RE = /^(0|1\/8|1\/4|1\/2|[1-9]|[12]\d|30)$/;

export { bossGorsel } from './bossFazlar';

/** Profilin hataları (boş: geçerli). `where`: hata metnindeki konum. */
export function bossProfilHatalari(p: unknown, where = 'bossProfili'): string[] {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return [`${where}: nesne olmalı`];
  const b = p as Record<string, unknown>;
  const out: string[] = [];
  for (const k of Object.keys(b)) if (!KNOWN.has(k)) out.push(`${where}: bilinmeyen alan "${k}"`);
  if (b.efsanevi !== undefined) {
    const e = b.efsanevi as Partial<LegendarySpec> | null;
    // Görev MAHSER-YOL-A: canavar tabanlı kâğıtta 0 = tabanın efsanevi eylemleri kapalı.
    if (!e || typeof e !== 'object' || !Number.isInteger(e.uses) || (e.uses as number) < (b.canavarTabani ? 0 : 1)) out.push(`${where}.efsanevi.uses: pozitif tam sayı olmalı`);
    if (!Array.isArray(e?.actions) || !e.actions.length) out.push(`${where}.efsanevi.actions: boş olmayan liste olmalı`);
    else e.actions.forEach((a, i) => {
      if (!a || typeof a.id !== 'string' || typeof a.tr !== 'string' || typeof a.en !== 'string') out.push(`${where}.efsanevi.actions[${i}]: id, tr, en metin olmalı`);
      if (!KINDS.has(a?.kind)) out.push(`${where}.efsanevi.actions[${i}].kind: bilinmeyen tür "${String(a?.kind)}"`);
    });
  }
  if (b.lr !== undefined && !(Number.isInteger(b.lr) && (b.lr as number) >= 0 && (b.lr as number) <= 10)) out.push(`${where}.lr: 0–10 tam sayı olmalı`);
  if (b.faz2 !== undefined) out.push(...faz2Errors(b.faz2, `${where}.faz2`));
  // Görev BOSS-ATOLYESI (124+): fazlar ve iki savunma.
  if (b.fazlar !== undefined) out.push(...fazlarErrors(b.fazlar, `${where}.fazlar`, fazGorselOk));
  if (b.buyusuzSilah !== undefined) out.push(...buyusuzSilahErrors(b.buyusuzSilah, `${where}.buyusuzSilah`));
  if (b.buyuSeviyeBagisik !== undefined) out.push(...buyuSeviyeErrors(b.buyuSeviyeBagisik, `${where}.buyuSeviyeBagisik`));
  if (b.yz !== undefined) {
    const y = b.yz as Record<string, unknown> | null;
    if (!y || typeof y !== 'object' || Array.isArray(y)) out.push(`${where}.yz: nesne olmalı`);
    else out.push(...yzHatalari(y, where));
  }
  if (b.tetikler !== undefined) {
    if (!Array.isArray(b.tetikler)) out.push(`${where}.tetikler: liste olmalı`);
    else b.tetikler.forEach((t: Partial<BossTetik> | null, i: number) => {
      const w = `${where}.tetikler[${i}]`;
      if (!t || t.olay !== 'yenildi') out.push(`${w}.olay: "yenildi" olmalı`);
      if (t?.kosul !== undefined && (typeof t.kosul !== 'object' || t.kosul === null || Object.keys(t.kosul).length)) out.push(`${w}.kosul: şimdilik koşul desteklenmiyor (boş bırakın)`);
      const ev = t?.etki?.esyaVaryant;
      if (!ev || typeof ev.esya !== 'string' || typeof ev.varyant !== 'string') out.push(`${w}.etki.esyaVaryant: { esya, varyant } olmalı`);
    });
  }
  if (b.katalog !== undefined) {
    if (typeof b.katalog !== 'string' || !allGuc()[b.katalog]) out.push(`${where}.katalog: data/katalog-gucler.json'da olmayan kayıt "${String(b.katalog)}"`);
    else if (allyOnlyMonster(b.katalog)) out.push(`${where}.katalog: yalnız dost kaydı düşman bossa bağlanamaz "${b.katalog}"`);
  }
  if (b.gorsel !== undefined && (typeof b.gorsel !== 'string' || !bossGorsel(b.gorsel))) out.push(`${where}.gorsel: data/boss-gorsel.json'da olmayan anahtar "${String(b.gorsel)}"`);
  if (b.cr !== undefined && !(typeof b.cr === 'string' && CR_RE.test(b.cr))) out.push(`${where}.cr: CR basamağı olmalı ("1/2", "17"…)`);
  if (b.zihinAtlama !== undefined) out.push(...zihinHatalari(b.zihinAtlama, where));
  if (b.canavarTabani !== undefined) out.push(...tabanHatalari(b.canavarTabani, where));
  if (b.cagirma !== undefined) out.push(...cagirmaHatalari(b.cagirma, where));
  if (b.suzulme !== undefined) out.push(...suzulmeHatalari(b.suzulme, where));
  if (b.elmasKabuk !== undefined) {
    const k = b.elmasKabuk as Record<string, unknown> | null;
    if (!k || typeof k !== 'object' || Object.keys(k).length !== 1 || !Number.isInteger(k.esik) || (k.esik as number) < 1 || (k.esik as number) > 30) out.push(`${where}.elmasKabuk: { esik: 1–30 } olmalı`);
  }
  if (b.canEk !== undefined && !(Number.isInteger(b.canEk) && b.canEk !== 0 && (b.canEk as number) >= -200 && (b.canEk as number) <= 500)) out.push(`${where}.canEk: −200…500 arası, 0 olmayan tam sayı olmalı`);
  return out;
}

/**
 * Düşman tarafındaki kâğıt savaşçısına profil (geçersiz profil uygulanmaz: veri testleri yakalar). `rules`: savaşın kural
 * sürümü (Faz 2 yalnız 107+, canavardaki gibi).
 */
export function withBossProfil(c: Combatant, p: BossProfil | undefined, rules: number): Combatant {
  if (!p || bossProfilHatalari(p).length) return c;
  const copy = JSON.parse(JSON.stringify(p)) as BossProfil;
  // Görev MALEK-CAGIRMA: 184 ve altında iki alan savaşçıya hiç yazılmaz (savaş eski kayıtla birebir aynı).
  if (rules < CAGIR_VERSION) { delete copy.cagirma; delete copy.suzulme; }
  if (copy.faz2) copy.faz2 = faz2Kopya(copy.faz2, rules);
  const g = copy.gorsel ? bossGorsel(copy.gorsel) : undefined;
  const words = c.name.split(' ');
  const label = words.length > 1 ? `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}` : c.name.slice(0, 2);
  const avatar: Avatar | undefined = g?.dosya ? { src: g.dosya, bg: '#6b2a2f', label, ...(g.olcek ? { scale: g.olcek } : {}) } : undefined;
  return withSuzulme({
    ...c,
    bossProfil: copy,
    ...(avatar ? { avatar } : {}),
    ...(copy.lr ? { resources: { ...c.resources, legendaryResistance: copy.lr } } : {}),
    // Görev MORA-CUBBE-VE-DENGE 3d (118+): can eki.
    ...(copy.canEk && rules >= MORA_DENGE_VERSION ? { maxHp: c.maxHp + copy.canEk, hp: c.hp + copy.canEk } : {}),
    // Görev MAHSER-YOL-A PR2 (164+): Elmas Kabuk.
    ...(copy.elmasKabuk && rules >= TABAN_VERSION ? { elmasKabuk: { esik: copy.elmasKabuk.esik, gecen: [...KABUK_GECEN] }, resistances: [...new Set([...c.resistances, ...KABUK_BPS])] } : {}),
    ...(copy.faz2 && rules >= FAZ2_VERSION ? { faz2: { ...copy.faz2 } } : {}),
    // Görev BOSS-ATOLYESI (124+): fazlar (görseller çözülür) ve iki savunma; canavardaki gibi.
    ...(rules >= BOSS_ATOLYE_VERSION ? bossGuardsOf(copy) : {}),
    // Görev BOSS-ESYA-KANCA (113+): YZ rolü (Game Master'ın sonradan seçtiği rol `set_ai_role` ile ezer).
    ...(copy.yz?.rol && rules >= BOSS_ESYA113_VERSION && !c.aiRole ? { aiRole: copy.yz.rol } : {}),
    // Görev DUSMAN-KAGIT-2B: katalog bağlantısı (güçler kural sürümü 109+'da `gucOf` ile; kurulum `monsterAbilitySetup`).
    ...(copy.katalog ? { katalogId: copy.katalog } : {}),
  }, copy.suzulme);
}
