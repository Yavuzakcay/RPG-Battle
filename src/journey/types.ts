/**
 * Yolculuk (Görev Y0/Y1; docs/yolculuk/TASARIM.md): savaşları kalıcı parti durumu olan bir güzergâha bağlayan katman.
 * Savaş motoru değişmez; yolculuk kendi komut → olay → reducer döngüsünü tutar (savaştakiyle aynı kalıp, replay).
 */
import type { CharacterSheet } from '../rules/stats';
import type { CharacterStatus } from '../rules/characterRest';
import type { DudukDurumu, SikYoldas } from '../rules/duduk';
import type { Yoldas } from '../rules/yoldas';

export type Difficulty = 'kolay' | 'normal' | 'zor';
export type Progression = 'milestone' | 'xp';

export interface JourneyStop {
  id: string;
  /** Kuyruk 21 D3: `event` anlatım durağı (savaşsız, varınca bitmiş sayılır; tuzaklı sandık gibi). */
  kind: 'battle' | 'rest' | 'reward' | 'event';
  name: { tr: string; en: string };
  /** Önceki duraktan buraya yürüyüş (saat). */
  travelHours: number;
  /** Savaş durağı: sim senaryosu (`data/sim-senaryolar.json`), partinin seviyesindeki düşman listesi. */
  scenario?: string;
  /** Kuyruk 15 K15B: bu durağa özel düşman listesi (canavar kimliği → sayı); yoksa senaryonun seviye listesi. */
  enemies?: Record<string, number>;
  /** Kazanılınca iksir ödülü. */
  potions?: number;
  /** Kilometre taşı: bu durakta (savaş kazanılınca ya da dinlenme yerine varınca) seviye atlanır. */
  levelUp?: boolean;
  /** Kuyruk 18 V2 (sefer): haritanın hedefi yerine bu (ham hedef verisi, 1 tabanlı altıgenler). */
  goals?: unknown;
  /** Kuyruk 18 V2 (sefer): parti başlangıç altıgenleri (1 tabanlı); yoksa haritanınki. */
  partyStart?: Array<[number, number]>;
  /** Kuyruk 19B V6: bu durakta bir kez, kısa dinlenme sınırına sayılmayan kısa dinlenme (SRD: 1 saat, Hit Dice). */
  kisaDinlenme?: boolean;
  /** Kuyruk 18 V3: ödül durağı (savaşsız): altın, iksir, SRD sihirli eşyaları (`magic-items:<kimlik>`). */
  reward?: { gold: number; potions: number; items: string[]; /** Görev HEROIC-INSPIRATION-TAM: olay ödülü: hakkı olmayan her canlı üyeye Heroic Inspiration (Serüven). */ ilham?: boolean };
  /**
   * Kuyruk 21 D3: dallanan güzergâhta sonraki duraklar (kimlik). Yoksa sıradaki durak (eski doğrusal güzergâh); boş
   * dizi güzergâhın sonu. Birden çoksa `advance` komutu `to` ile seçer.
   */
  next?: string[];
  /** Kuyruk 21 D3: durakta gösterilen anlatım (TR/EN). */
  anlatim?: { tr: string; en: string };
  /** Görev AKIN: senaryosuz savaş durağının haritası (düşmanlar `enemies`te). */
  harita?: { mapId: string; variantId: string };
  /** Görev AKIN: durağın boss'u (canavar kimliği; `enemies`te de var). */
  boss?: string;
  /** AKIN-20: savaşın görevi (haritanın kaydındaki kimlik ya da `oneri`; `src/app/akinGorev.ts`). */
  gorev?: string;
  /** AKIN-20: partiye göre ölçeklenen düşman canı (çarpan; yoksa 1). */
  can?: number;
  /** AKIN-BIYOM PR-2 (Malek Koşusu): teklif sahnesi (`event` durağı): `answer_offer` ile yanıtlanmadan bitmiş sayılmaz. */
  teklif?: true;
  /** Varınca bütün parti uzun dinlenir; ölenler dirilir, herkes tam canla kalkar. Yenilince dönülecek parti budur. */
  dinlenme?: true;
  /** Bu savaşı kaybeden parti koşuyu bitirmez: `dinlenme` durağının sonuna (kimlik) döner ve yeniden dener. */
  yenilince?: string;
}

/**
 * Görev AKIN: zaferden sonra seçilen ödül. `kisa` ek kısa dinlenme hakkı, `diriltme` seçilen ölüyü 1 HP ile döndürür.
 * `ad` eşyanın kayıtta kullanılan adı (`CharacterSheet.itemNames`).
 */
export type JourneyPrize = { tur: 'esya' | 'iksir'; id: string; ad: string } | { tur: 'kisa' } | { tur: 'diriltme' };

/** AKIN-20: savaş görevinin sonucu. `basarisiz`: savaş geçildi, ödülü yok. `yapilmadi`: savaş kazanıldı, yalnız görev payı yok. */
export type GorevDurumu = 'tamam' | 'yapilmadi' | 'basarisiz';

export interface JourneyRoute {
  id: string; name: { tr: string; en: string }; level: number; stops: JourneyStop[];
  /** Kuyruk 21 D3: dallanan güzergâh (durum gidilen yolu `path`'te tutar). */
  branching?: boolean;
  /**
   * Görev AKIN: koşu kipi. Dinlenme hakları bütün güzergâh için (uzun dinlenme kısaları yenilemez), dinlenme yeri aranmaz;
   * zaferden sonra ödül seçilir; ölü yalnız ödülle ya da büyüyle döner (Kolay'ın 1 HP ile kaldırması yok).
   * `biyom`: koşunun biyomu; Karışık koşuda ve biyomlardan önceki kayıtta yok. `bant`, `zorluk` (AKIN-20): tablo akını
   * (`data/akinlar.json`); tablodan önce üretilmiş biyom koşusunda yok. Kâbus motorda `zor` gibi oynar, adı burada.
   * `ozel` (PR-2): sırası belli koşu (Malek Koşusu); `odulsuz`: savaş arasında ödül yok.
   */
  kosu?: { kisa: number; uzun: number; biyom?: string; bant?: number; zorluk?: Difficulty | 'kabus'; ozel?: 'malek'; odulsuz?: true };
}

export type DudukUyesi = Pick<JourneyMember, 'sheet' | 'dudukDurum' | 'sikYoldas' | 'evreMuaf'>;
export interface JourneyMember { id: string; name: string; sheet: CharacterSheet; status: CharacterStatus; /** Görev YOLDAS-DUDUK (yalnız koşu): düdüklerin hâli durakta kalır; sık çağrılanlar ve seviye muafiyeti karakterin kopyası. */ dudukDurum?: Record<string, DudukDurumu>; sikYoldas?: SikYoldas[]; evreMuaf?: string[]; /** Eski koşu kaydı (AKIN-YOLDAS): açılınca düdüğe çevrilir (`companions_converted`). */ yoldas?: Yoldas }

export interface JourneyState {
  id: string;
  route: JourneyRoute;
  seed: number;
  difficulty: Difficulty;
  progression: Progression;
  /** Bulunulan durak. */
  stop: number;
  /** Duraktaki iş bitti mi (savaş sonuçlandı; dinlenme yerinde hep true). */
  stopDone: boolean;
  /** Yolculuğun saati (başlangıç günü 0. saatten). */
  hour: number;
  /** Son uzun dinlenmenin bittiği saat (başlangıçta: yola çıkış). */
  lastLongRest: number;
  /** Son uzun dinlenmeden beri kısa dinlenme sayısı (ev kuralı sınırı). */
  shortRests: number;
  gold: number;
  potions: number;
  xp: number;
  level: number;
  party: JourneyMember[];
  result: 'won' | 'lost' | null;
  /** Kuyruk 19B V6: serbest kısa dinlenmenin kullanıldığı durak. */
  freeRestAt?: string;
  /** Kuyruk 18 V3: kazanılan eşyalar (SRD kimlikleri). */
  items?: string[];
  /** Kuyruk 24b: savaşlardan gelen sonuç bayrakları (ör. `heykel-magarasi-kesfedildi`; sefer ekranı kullanacak). */
  flags?: string[];
  /** Kuyruk 21 D3: dallanan güzergâhta gidilen duraklar (sırayla; ilk durak dahil). */
  path?: string[];
  /** Görev AKIN (yalnız `route.kosu`): ödülden gelen ek kısa dinlenme, kullanılan uzun dinlenme, seçilmeyi bekleyen ödüller. */
  kosu?: { kisaEk: number; uzun: number; oduller?: JourneyPrize[];
    /** Malek Koşusu: son savaşın kaçıncı denemesi (yoksa ilk), `dinlenme` durağının sonundaki parti, kabul edilen teklif. */
    deneme?: number; /** AKIN-20: biten görevler (durak kimliği → sonuç). */ gorevler?: Record<string, GorevDurumu>; kamp?: JourneyMember[]; teklif?: 'kabul' };
}

export type JourneyCommand =
  | { type: 'start'; id: string; route: JourneyRoute; seed: number; difficulty: Difficulty; progression: Progression; party: Array<{ id: string; name: string; sheet: CharacterSheet; status?: CharacterStatus; sikYoldas?: SikYoldas[]; evreMuaf?: string[] }> }
  | { type: 'battle_result'; outcome: 'won' | 'lost'; statuses: Record<string, CharacterStatus>; xp: number; /** Kuyruk 24b: savaşın sonuç bayrakları. */ flags?: string[];
    /** Görev AKIN: savaşta biten tüketilebilirler (üye → eşya adları) ve zafer ödülleri (motor diriltmeyi güvenceye alır). */ harcanan?: Record<string, string[]>; oduller?: JourneyPrize[]; /** AKIN-20 */ gorev?: GorevDurumu; /** Görev YOLDAS-DUDUK: düdüklerinin hâli değişen üyeler. */ dudukler?: Record<string, Record<string, DudukDurumu>> }
  | { type: 'short_rest'; dice: Record<string, number> }
  | { type: 'long_rest' }
  /** Kuyruk 21 D3: dallanan güzergâhta `to` sonraki durağı seçer (tek seçenekte gerekmez). */
  | { type: 'advance'; to?: string }
  /** Görev AKIN: `item` verilirse partinin ortak iksiri değil, `ownerId`'nin (yoksa içenin) taşıdığı iyileştirme iksiri. */
  | { type: 'drink_potion'; memberId: string; item?: string; ownerId?: string }
  /** Görev AKIN: zafer ödülünü seç (`memberId`: eşyayı alan ya da dirilen üye). */
  | { type: 'pick_prize'; index: number; memberId?: string }
  /** Görev YOLDAS-DUDUK: eski koşu kaydının yoldaşları düdüğe çevrilir (üye → yeni alanları). */
  | { type: 'convert_companions'; uyeler: Record<string, DudukUyesi> }
  /** Görev AKIN: savaş arasında diriltme büyüsü (hazırlanmış ve hakkı olan üye; malzeme aranmaz). */
  | { type: 'revive_spell'; casterId: string; memberId: string; spell: string }
  /** Görev KUSANMA PR 2: koşuda savaş arası kuşanma (çantadan üstüne ya da üstünden çantaya). */
  | { type: 'equip_item'; memberId: string; item: string; giy: boolean }
  /** Malek Koşusu: teklifi yanıtla. Kabul koşuyu bitirir (kazanılmış sayılmaz), ret sonraki savaşa geçirir. */
  | { type: 'answer_offer'; kabul: boolean }
  /** Malek Koşusu: son savaşa yenildikten sonra yeniden denemeyip koşuyu bitir. */
  | { type: 'finish_run' }
  /** Kuyruk 18 V3: ödül durağında ganimeti al (son duraksa yolculuk biter). */
  | { type: 'claim_reward' };

export type JourneyEvent =
  | { type: 'journey_started'; state: JourneyState }
  | { type: 'battle_recorded'; stopId: string; outcome: 'won' | 'lost'; statuses: Record<string, CharacterStatus>; xp: number; gold: number; potions: number; flags?: string[]; harcanan?: Record<string, string[]>; oduller?: JourneyPrize[]; gorev?: GorevDurumu; dudukler?: Record<string, Record<string, DudukDurumu>>; /** Eski kayıt. */ yoldaslar?: Record<string, Yoldas> }
  | { type: 'leveled'; level: number }
  | { type: 'short_rested'; statuses: Record<string, CharacterStatus>; rolls: Record<string, number[]>; hour: number; free?: string; dudukler?: Record<string, Record<string, DudukDurumu>>; yoldaslar?: Record<string, Yoldas> }
  | { type: 'long_rested'; statuses: Record<string, CharacterStatus>; hour: number; /** KARAR104-KALAN: 0 HP'den kalkış (1d4 saat, `hour`a dahil). */ wakeHours?: number; /** `dinlenme` durağı: dirilenler (kimse ölmediyse boş). */ dirilen?: string[]; dudukler?: Record<string, Record<string, DudukDurumu>>; yoldaslar?: Record<string, Yoldas> }
  | { type: 'companions_converted'; uyeler: Record<string, DudukUyesi> }
  | { type: 'offer_answered'; kabul: boolean }
  /** Yenilen parti `dinlenme` durağının sonuna döndü. */
  | { type: 'run_returned'; stop: number }
  | { type: 'advanced'; stop: number; hour: number; revived: string[] }
  | { type: 'item_equipped'; memberId: string; item: string; giy: boolean }
  | { type: 'potion_drunk'; memberId: string; rolls: number[]; hp: number; item?: string; ownerId?: string }
  | { type: 'prize_picked'; prize: JourneyPrize; memberId?: string; /** Eski kayıt: üyenin yoldaşı dirildi. */ yoldas?: true; /** Görev KUSANMA: kazanılan silah, zırh ya da kalkan kuşanılır (eski olayda yok: eşya listesine). */ kusan?: true }
  | { type: 'member_revived'; casterId: string; memberId: string; spell: string; slot: number; pact?: true; hp: number }
  | { type: 'journey_finished'; result: 'won' | 'lost' }
  | { type: 'reward_claimed'; stopId: string; gold: number; potions: number; items: string[] };

export type JourneyResult = { ok: true; state: JourneyState; events: JourneyEvent[] } | { ok: false; error: string };
