/**
 * Görev KATALOG-GUC-TAM (kural sürümü 109): katalog güçlerinin veri şeması (`data/katalog-gucler.json`) ve süren etki alanları
 * (`ActiveEffect.k109`). Yaprak modül (yalnız türler).
 */
import type { AuraSpec } from './auraCore';
import type { Ability } from '../rules/abilities';

/** Süren etkinin 109 alanları (savaşçının `effects` listesinde; reducer olduğu gibi taşır). */
export interface K109Fx {
  /** Cosmic Madness: tur başında d6 ≤ N ise ilk saldırısını en yakın dostuna yapar (eylem harcanır). */
  madAlly?: number;
  /** Sahibinin verdiği hasar dirençleri yok sayar (`types` yoksa hepsi); `immuneToResist`: bağışıklık dirence iner, `ignoreImmune`: bağışıklık da yok sayılır. */
  pierceResist?: { types?: string[]; immuneToResist?: boolean; ignoreImmune?: boolean };
  /** Zorla hareket (itme/çekme/fırlatma) işlemez (`smallerOnly`: yalnız kendinden küçük kaynağın). */
  forcedImmune?: boolean;
  /** Yakın dövüşle isabet eden saldırana hasar. */
  meleeRetaliate?: { dice: string; type: string };
  /** Aldığı iyileşme bu katsayıyla (aşağı yuvarlanır). */
  healMult?: number;
  /** Star Mark: görünmez olamaz (Invisible düşer), konsantrasyon save'ine bonus zarı yok. */
  starMark?: boolean;
  /** Seal-Melting Talon: 0 HP'de ölüm save'i atmaz ve iyileşemez (etki süresince). */
  sealed?: boolean;
  /** Spell-Reflecting Crystal Shell: hedef alan büyüde save'i geçerse büyü atıcısına seker. */
  reflectSpell?: boolean;
  /** Out-of-Time Storm: turda (round) bir kez kendisine isabet eden saldırıyı tepkisiz iptal eder. */
  negateOnce?: boolean;
  /** Out-of-Time Storm: her turda bu inisiyatifte ikinci kez oynar (ilk turundan sonra). */
  secondInit?: number;
  /** Continent Scale: gövde altıgenleri dosta sığınak (yarım siper), düşmana zorlu arazi. */
  scale?: boolean;
  /** Armor's Betrayal: bu yaratığa saldırısı dezavantajlı, bu yaratığın ona saldırısı avantajlı. */
  betrayedBy?: string;
  /** Faz 2: Multiattack saldırı tekrarı (ad → sayı), saldırı sırası, ilk denenen efsanevi eylem. */
  repeat?: Record<string, number>;
  order?: string[];
  legendFirst?: string;
  /** Size Shift: savaşçının boyutu bu olur (T/S/M/L/H/G; ayak izi `multiHex` açıkken). */
  sizeTo?: 'T' | 'S' | 'M' | 'L' | 'H' | 'G';
  /** Görev YOLDAS-SIGMA: yoldaş savaşa dar yer yüzünden bu boyda girdi (yalnız gösterim; Size Shift kullanılınca etki yenilenir, işaret kalkar). */
  darGiris?: true;
  /** Görev BOYUT-GERCEK (189+; Large Form, Enlarge/Reduce): etki sürerken eklenen kademe (0: yer yok ya da sınırda). `sizeAt`: büyüyen gövdenin çapası (yalnız olayda). */
  sizeStep?: 2 | 1 | 0 | -1;
  sizeAt?: { col: number; row: number };
  /** Görev BOYUT-GERCEK-2 (190+): kademe grubu: aynı gruptakiler toplanmaz, büyüğü geçerli (`boyutSurum.ts`). */
  sizeGrup?: string;
  /** Görev BOYUT-ALT-SINIF (193+): küçülten biçimin sabit boyutu (Cin lambası: Tiny): sürerken başka büyüme işlemez. */
  sizeTam?: 'T' | 'S' | 'M' | 'L' | 'H' | 'G';
  /** Ember Egg: bu kimliğin yeniden doğuş yumurtası. */
  eggOf?: string;
  /** Türe sabit hasar azaltma (yuvadaki Çatlak Element Taşı). */
  flatReduce?: Record<string, number>;
  /** Uçuş hızı çarpanı (Groggy Veil). */
  flyMult?: number;
  /** Dirençler bu etki süresince yok (Delta Yetişkin nefesi). */
  noResist?: boolean;
  /** Hunter Soul Bond: bağlı yaratığın (Avcı) aldığı hasarın yarısını bu yaratık üstlenir (60 ft içinde). */
  soulBondOf?: string;
  /** Soul Bond'un Avcı tarafı: konsantrasyon save'leri avantajlı. */
  concAdv?: boolean;
  /** Görev METIN-DUZELT PR B (201+): bu etki sürerken konsantrasyon isteyen büyü kurulamaz (Void-Lightning Strike). */
  noConc?: boolean;
  /** Görev METIN-DUZELT PR B (201+): bu taş ejderha hattının verdiği hasarda sahibinin bu türe direnci yok (Alpha Resonance). */
  hattaDirencsiz?: { hat: string; tur: string };
  /** GECE-KATALOG-KALAN (110): düşük yerçekimi: bu yaratık ayaktayken zorla hareket N ft uzar (Kongark Taş Uyanışı). */
  lowGravity?: number;
}

/** Canavar saldırısı eki (A2 biçimi; `ekler`). */
export type K109Rider = Record<string, unknown>;

/** Yeteneğe (canavar-yetenekleri) ek alanlar: yetenek kimliğine göre birleştirilir. */
export interface K109AbilityPatch {
  /** Etki alanındaki altıgenler yüzey olur (`data/yuzeyler.json` kimliği) ya da kalıcı alan. */
  surface?: { kind: string; rounds?: number };
  zone?: { rounds: number; spec: Record<string, unknown> };
  /** Alanı silindir (yerde daire; yükseklik `heightFt`). */
  cylinder?: { radiusFt: number; heightFt: number };
  /** Önce bu yeteneği/çekmeyi uygula, sonra kendisini (Kongark Yıldız Çöküşü: çek sonra vur). */
  pre?: { kind: 'pull'; rangeFt: number; pullFt: number; save?: { ability: Ability; dc: number } };
  /** Alandaki büyülü karanlığı kaldırır. */
  dispelDark?: boolean;
}

/** Efsanevi eyleme ek alanlar ya da yeni eylemler. */
export interface K109LegendaryPatch {
  id: string;
  /** Mevcut eylemin üstüne yazılan alanlar. */
  patch?: Record<string, unknown>;
  /** Yeni eylem (yoksa `patch`). */
  add?: Record<string, unknown>;
}

/** Görev V2-HARITA B2: verideki aura: `AuraSpec` ama yarıçap ft (`radiusFt`); savaşçıya `k109Auras` ile altıgen `radius` yazılır. */
export type K109Aura = Omit<AuraSpec, 'radius'> & { radiusFt: number };

/** Faz 2 eklemeleri (yalnız 109+). */
export interface K109Faz {
  auralar?: K109Aura[];
  /** Haritadaki bu zemin harflerine (su/kıyı) zorlu arazi alanı. */
  zorluZemin?: { su?: boolean; harfler?: string[]; maliyet: number };
  /** Bossun çevresine yüzey (yarıçap ft, tur; `halka`: yalnız o uzaklıktaki altıgenler). Dolu altıgenlere konmaz. */
  yuzey?: { kind: string; radiusFt: number; rounds: number; halka?: boolean; /** GECE-KATALOG-KALAN (110): haritanın kenar altıgenleri (arena kenarı). */ kenar?: boolean };
  /** Bossun çevresine kalıcı alan (`SpellZone.spec`). */
  alan?: { name: string; radiusFt: number; rounds: number; spec: Record<string, unknown> };
  /** Bossun her tur başında çağırdığı canavarlar (en çok `max` canlı). */
  turBasiCagir?: { monster: string; count: number; max: number };
  /** İlk denenen efsanevi eylem. */
  efsaneviOnce?: string;
  /** Çağrılan canavarlar (kimlik → sayı). */
  cagir?: Record<string, number>;
  /** Görev KOZMIK-IKI (230+): çağrılanlar boss düşünce dağılır, belirdikleri tur oynamaz (`summon.bekle`; MALEK-CAGIRMA'nın kuralı). */
  dagilir?: boolean;
  /** Saldırı tekrarı değişimi (Multiattack: ad → sayı). */
  tekrar?: Record<string, number>;
  /** Yapay zekâ saldırı önceliği (önce denenecek saldırı adları). */
  oncelik?: string[];
  /** Tur başı bossun çevresindekilere hasar. */
  turBasiHasar?: { radiusFt: number; dice: string; type: string };
  /** Faz etkisine eklenen süren etki alanları (`hitDie`, `k109`…). */
  etki?: Record<string, unknown>;
}

export interface K109Monster {
  auralar?: K109Aura[];
  ekler?: Record<string, K109Rider>;
  /** Savaş başında sahibine süren etki (`k109` alanları ve diğer ActiveEffect alanları). */
  pasif?: Record<string, unknown> & { k109?: K109Fx };
  /** Yetenek kimliğine göre yetenek alanlarına yama (`canavar-yetenekleri.json` kaydının üstüne) ve yeni yetenekler. */
  yetenekler?: Record<string, K109AbilityPatch & Record<string, unknown>>;
  yetenekEkle?: Array<Record<string, unknown>>;
  /**
   * Alan bırakma: saldırı adı (ya da yetenek kimliği/adı) → alanın altıgenlerine yüzey ya da kalıcı alan; `tasi`: saldıran alanın
   * ucundaki boş altıgene süzülür (fırsat saldırısız; Celestial Glide); `karanlikSil`: alandaki büyülü karanlık biter.
   */
  alanBirak?: Record<string, { yuzey?: { kind: string; rounds: number }; alanlar?: Array<{ name: string; rounds: number; spec: Record<string, unknown> }>; tasi?: boolean; karanlikSil?: boolean }>;
  efsanevi?: K109LegendaryPatch[];
  faz2?: K109Faz;
  /** Sahibine bağlı (birlikte yürüyen) alanlar: yarıçap ft (Görev V2-HARITA B2; alanda ⌊ft / hexFeet⌋ altıgen), alan kuralı (Continent Scale: dosta siper, düşmana zorlu arazi). */
  bagliAlanlar?: Array<{ name: string; radiusFt: number; spec: Record<string, unknown> }>;
  /** Düşman olamaz (Game Master kurulumu reddeder; Dragon of Hexonia). */
  yalnizDost?: boolean;
  /** Savaş başında süren etkiler (`tur`: bu mutlak tura dek; Groggy Veil ilk 2 tur). */
  baslangic?: Array<{ tur: number; etki: Record<string, unknown> & { name: string } }>;
  /** Legendary Resistance kullanınca bir olumsuz etkiyi siler. */
  lrCleanse?: boolean;
  /** Save'li saldırının başarısız (ve yarı) hasarına ikinci zar (saldırı adı → parçalar). */
  saveEk?: Record<string, Array<{ dice: string; type: string }>>;
  /** Saldırı hedef sayısı (tek hedefli save saldırısı N hedefe). */
  hedefSayisi?: Record<string, number>;
  /**
   * Görev BOSS-ADLARI-DEX: eski saldırı adı → yeni ad. Yüklemede `ekler`, `saveEk`, `alanBirak` ve `hedefSayisi` eski adla da açılır
   * (yarım kalmış kayıtlı savaştaki savaşçının saldırıları eski adı taşır); yeni savaşta etkisiz.
   */
  eskiAdlar?: Record<string, string>;
  /** Özel güçler (katalog109Ozel.ts). */
  ozel?: Record<string, unknown>;
  /** GECE-KATALOG-KALAN (110): aynı anda en çok bu kadar yaratık yakalar (dokunaç hedef sınırı). */
  yakalamaSiniri?: number;
  /** GECE-KATALOG-KALAN (110): özel duyular (ft; canavar kurulumunda `senses`'e). */
  duyular?: { blindsight?: number; truesight?: number; tremorsense?: number };
  /** GECE-KATALOG-KALAN (110): Siege Monster (nesne ve yapılara çift hasar; iz `siege-monster`). */
  kusatma?: boolean;
  /** GECE-KATALOG-KALAN (110): 110+ savaşta bu anahtarlar kaydın aynı anahtarlarının yerine geçer. */
  s110?: Omit<K109Monster, 's110'>;
  /** Görev GEM-TAM Faz 1 (132+): taş ejderha katmanı (110 birleşik kaydın üstüne). */
  s132?: Omit<K109Monster, 's110' | 's132' | 's201'>;
  /** Görev METIN-DUZELT PR B (201+): kartta yazan parçalar (132 birleşik kaydın üstüne). */
  s201?: Omit<K109Monster, 's110' | 's132' | 's201'>;
}
