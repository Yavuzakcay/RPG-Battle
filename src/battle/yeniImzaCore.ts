/**
 * Görev YAKINDA-SIFIR Tur 7 (kural sürümü 136; yaprak modül): yeni yaratıkların (`data/canavarlar-yeni.json`) eskiden "planlı"
 * duran imza özelliklerinin verisi ve saf sorguları. Veri `data/katalog-gucler.json` `canavarlar.<kimlik>.ozel.yeni`
 * (`scripts/lib/yeni-imza.mjs` `mek` alanından `node scripts/yeni-canavarlar.mjs` yazar). 135 ve altında hiçbiri yok.
 * Kancalar ve savaş başı kurulumu `yeniImza.ts`'te; bu modül yalnız okur (döngüsüz içe aktarma için yaprak).
 */
import { distance, neighbors, type Offset } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import tagData from '../../data/zemin-etiketleri.json';
import { gucKimligi, gucOf } from './katalog109Data';
import { yakindaOn } from './yakindaSurum';
import { gap165 } from './mesafe165';
import type { BattleState, Combatant } from './types';

/** Zemin koşulu: kar/buz, çamur/su (ıslak etiketli zemin), orman (çalılık ya da ağaç dibi). */
export type YeniZemin = 'snow' | 'mudWater' | 'forest';

export interface YeniOzel {
  /** EMMARE-KAMILE (233+): sekiz güç, eşik ve Teklif sayıları (`nefsCore.ts`). */
  nefs?: import('./nefsCore').NefsVeri;
  /** False Appearance / Under the Ice / Deck Breaker: savaşa gizlenmiş başlar (bulunma DC'si); `zemin` varsa yalnız o zeminde başlarsa. */
  kilik?: { dc: number; zemin?: YeniZemin };
  /** Snow / Mud Camouflage: bu zeminde Gizlen (Stealth) kontrolleri avantajlı (süren etki `checkAdvSkill`, adı `ad`). */
  kamuflaj?: { ad: string; zemin: YeniZemin };
  /** Living Inn / Throne: sahibinin tur başında `radiusFt` içindeki her düşman DEX kurtarma zarı atar; mobilya hasarı (başaranda yarı). */
  mobilya?: { ad: string; radiusFt: number; dice: string; type: string; dc: number };
  /** Forest Only: bonus eylemle Gizlen yalnız bu zeminde. */
  gizlenZemin?: YeniZemin;
  /** Bound Weapon: silahını bırakma etkisi (Suggestion "bırak") saldırısını durdurmaz. */
  bagliSilah?: boolean;
  /** Adhesive Hide: Touch: yakın dövüşle isabet ettiren yapışır (Grappled, kaçış DC). */
  yapiskan?: { dc: number };
  /** Under the Ice: yakın dövüş isabeti hedefi yakalar (kaçış DC). */
  yakala?: { dc: number };
  /** Drag Under: tur başında yapıştırdıkları STR kurtarma zarı atar; kaybeden en yakın derin suya doğru `ft` çekilir. */
  dibeCek?: { ft: number; dc: number };
  /** Deck Breaker: yürüdüğü bu zemin harflerindeki altıgenler savaş boyunca zorlu arazi (çürük tahta). */
  curut?: { harfler: string[] };
  /** Mirror Copy: savaş başında en yüksek seviyeli parti üyesinin AC'sini ve en iyi silahını kopyalar. */
  kopya?: boolean;
  /**
   * Old Friend: savaş başında karşı taraf onu dost sanır (136: ona saldıramaz; ondan hasar alınca biter). Görev TEMIZLIK-DND (137+):
   * gerçek taraf değişimi; `dc` pasif Sezgi (Insight) eşiği (ilk turunun başında 30 ft içinde geçen rakip maskeyi düşürür).
   */
  eskiDost?: boolean | { dc: number };
  /** Living Inn / Throne: savaş başında haritanın kapıları kilitlenir (mobilya saldırısı aura verisinde). */
  mekan?: { kapiKilit: boolean };
  /** Spell Eater: `radiusFt` içinde karşı taraf büyü yapınca geçici can (büyü seviyesi × `can`, cantrip 1 sayılır) ve sonraki saldırısı avantajlı. */
  buyuYiyen?: { radiusFt: number; can: number };
  /** Quarry Mark (Horned Huntsman; Görev METIN-DUZELT PR B, 201+): konsantrasyonla sürdürdüğü işaret büyüsünün hedefine isabette ek zar. */
  isaretZari?: string;
  /** Lightless: karanlık altıgende Blindsight/Truesight menzili dışından hedef alınamaz; tur başında `sondurFt` içindeki ışıkları söndürür. */
  isiksiz?: { sondurFt: number };
  /** Hidden Head: savaş başında saklı baş (ayrı savaşçı, AC/can, bulma DC'si); baş ayaktayken yığılan Cellat başın turunda yarı canla kalkar. */
  sakliBas?: { ac: number; hp: number; dc: number };
  /** Edict: tur başında sıradaki fermanı ilan eder; `radiusFt` içindeki düşmanlardan yasağı çiğneyen bir kez psişik hasar alır. */
  ferman?: { radiusFt: number; dice: string; type: string; sira: Array<'hareket' | 'buyu' | 'saldiri'> };
  /** Bükrek Coils: savaş başında yanına `sayi` kıvrım (ortak can havuzu, yalnız `saldiri` saldırısı). */
  kivrim?: { sayi: number; saldiri: string };
  /** Kidnap: yakaladığı masumla harita kenarındaki altıgende turunu bitirince ikisi savaştan çıkar (masum kaybedilir). */
  kacir?: boolean;
  /**
   * Hunger (Glargin; Görev KOZMIK-IKI, 230+): `radiusFt` içindeki bir düşman gerçek can kazanınca sahibi kazanılanın `oran` katı kadar
   * (aşağı yuvarlanır) iyileşir; turda bir. Geçici can sayılmaz.
   */
  aclik?: { radiusFt: number; oran: number };
  // ---- Görev KOZMIK-BESLI (kural sürümü 232; `kozmik5.ts`).
  /** Raise the Dead: sahibinin tur başında en çok `sayi` yaratık kalkar (aynı anda `enCok`); sahibi düşünce dağılırlar. */
  kaldir?: { monster: string; sayi: number; enCok: number };
  /** Moonfall: ikinci faza geçince `sayi` ayrı daire (`radiusFt` yarıçap), rakiplere; kaybeden tam, başaran yarı hasar. */
  yagmur?: { ad: string; sayi: number; radiusFt: number; save: 'dex'; dc: number; dice: string; type: string; ek: Array<{ dice: string; type: string }> };
  /** Lantern Light: ilk biçimde `radiusFt` içinde sahibini gören rakip tur başında kurtarma zarı atar; kaybeden ona doğru yürür. */
  fener?: { radiusFt: number; save: 'wis'; dc: number };
  /** The Eyes Open: ikinci biçimde gizlenmiş saldıran bu yaratığa karşı avantaj kazanmaz (`range.ts`; görme faz etkisindeki Truesight'tan). */
  acikGoz?: boolean;
  // ---- Görev TEMIZLIK-DND (kural sürümü 137; 136 ve altında okunmaz: `yeniImza.ts` `temizlikOn`).
  /** Living Inn / Throne: savaş başında yanında kalp gövdesi (`ad`: Hearth, Throne); can ortak havuzda, mekânın gövdesi her hasara bağışık. */
  kalp?: { ad: string };
  /** Lure: Cezbetme ile Charmed olan bitişik yaratık sırtına bindirilir ve yapışır (Grappled; inemez); Drag Under onu suya taşır, suda dalar. */
  binekTuzak?: boolean;
  /** Under the Ice: gizliyken bir düşman bitişiğine (buzun üstüne) basınca buzu kırıp çıkar: DEX kurtarma zarı, kaybeden yakalanır ve Prone. */
  buzPatlama?: { dc: number };
  /**
   * Görev CUGGUL-KAYIT (kural sürümü 181; `cuggul.ts`): saldırmaz; `kacFt` içindeki düşmandan uzaklaşır; hasar alınca ya da sıkışınca aynı
   * `kabile`nin aralarında en çok `agFt` olan halkalarla bağlı üyeleriyle birlikte savunmaya geçer. `bolgeFt` (Kök): uzaklaşmaz ve ağa
   * katılmaz; yerinden kıpırdamadan yalnız o kadar yakınına giren düşmana saldırır, düşman çıkınca bırakır.
   */
  savunur?: { kabile: string; kacFt: number; agFt: number; bolgeFt?: number };
}

const TAGS = (tagData as { zemin: Record<string, string[]> }).zemin;
const charAt = (s: Pick<BattleState, 'map'>, h: Offset): string => s.map?.tiles[h.row]?.[h.col] ?? '';
const sizeOf = (s: Pick<BattleState, 'map'>) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });

/** Bu savaşçının Tur 7 imza verisi (136+; yoksa undefined). */
export function yeniOzel(s: BattleState, c: Combatant | undefined): YeniOzel | undefined {
  if (!c || !yakindaOn(s)) return undefined;
  return gucOf(s, gucKimligi(c))?.ozel?.yeni as YeniOzel | undefined;
}

/** Altıgen bu zemin koşulunu sağlıyor mu. */
export function zeminOk(s: Pick<BattleState, 'map'>, h: Offset | null | undefined, z: YeniZemin): boolean {
  if (!h || !s.map) return false;
  const ch = charAt(s, h);
  if (z === 'snow') return ch === 'q' || ch === 'i';
  if (z === 'mudWater') return (TAGS[ch] ?? []).includes('islak');
  return ch === 'g' || ch === 'a' || neighbors(h, sizeOf(s)).some((n) => charAt(s, n) === 'a');
}

/** Forest Only: bonus eylemle Gizlen bu zeminde yasak mı (yasaksa neden). */
export function bonusHideBlocked(s: BattleState, c: Combatant): string | null {
  const z = yeniOzel(s, c)?.gizlenZemin;
  return z && !zeminOk(s, c.pos, z) ? `${c.name} bonus eylemle yalnız ormanlık zeminde gizlenir (Forest Only).` : null;
}

/** Bound Weapon: silah bırakma etkisi bu savaşçının saldırısını durdurmaz. */
export const bagliSilah = (s: BattleState, c: Combatant): boolean => !!yeniOzel(s, c)?.bagliSilah;

/** Kenar altıgeni (harita sınırında). */
export function kenarMi(s: Pick<BattleState, 'map'>, h: Offset | null | undefined): boolean {
  if (!h || !s.map) return false;
  const { cols, rows } = sizeOf(s);
  return h.col === 0 || h.row === 0 || h.col === cols - 1 || h.row === rows - 1;
}

/**
 * Lightless: hedef karanlık altıgendeyse ve saldıranın Blindsight/Truesight menzili ona yetmiyorsa hedef alınamaz (Darkvision
 * yetmez). `light` ışık seviyesi sorgusu (maprules) ve `truesightFt` (sight.ts) çağırandan (yaprak kalmak için enjekte).
 */
export function zulmetGizli(s: BattleState, attacker: Combatant, target: Combatant, light: (h: Offset) => string, truesightFt: number): boolean {
  if (!yeniOzel(s, target)?.isiksiz || !target.pos || !attacker.pos || !s.map) return false;
  if (light(target.pos) !== 'dark') return false;
  const ft = hexToFt(gap165(s, attacker, target), s);
  return Math.max(attacker.senses?.blindsight ?? 0, truesightFt) < ft;
}
