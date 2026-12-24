/**
 * Savaşı kaydet/yükle (tek kayıt yuvası). Yalnızca olay günlüğü saklanır; yüklerken olaylar
 * baştan oynatılır (`replay`) ve aynı durum üretilir. Kayıt sürümlüdür: bilinmeyen sürüm, bozuk
 * JSON ya da oynatılamayan günlük hata fırlatmaz, "yüklenemedi" sonucu döner.
 */
import { replay, type BattleEvent } from '../battle';
import { getMap, haritaSecimi } from '../map/maps';
import { createSession, type Session } from '../ui/session';
import { externalSubclasses } from '../rules/subclasses';

import { LOADABLE_VERSIONS, SAVE_KEY, SAVE_VERSION, hasSavedBattle } from './saveKey';
import { HP_VIS, savedHpVis, type HpVis } from '../oda/active';

export { SAVE_KEY, hasSavedBattle };
/**
 * Kayıt biçimi sürümü. 23: nesne ağırlığı ve ortak taşıma (Kuyruk KQ3 NA1: `set_object_weight` komutu; `object_changed.carriers`/`agirlikLb`; savaşta `tasima`,
 * savaşçıda `carryCapLb`/`carryUsedLb`/`groupCarry`; nesnede `agirlikLb`/`carriers`; kural sürümü 80). 18: Fighter/Rogue/Ranger (Görev F): `mark_added`, `steady_aim_used`, `extra_damage` olayları; `attack.cunning`,
 * `steady_aim`, `horde_breaker` komutları; `attack_resolved.traitTurns/steadyAim/cunning`; savaşçıda `traits`, `critOn`, `traitTurns`,
 * `steadyAim`; ikinci şans zarları (`bonusDice.resource`). 17: kayıtta o an açık dış içerik paketlerinin kimlikleri (`content`; Görev E1; olaylar aynı,
 * savaşçılar alt sınıf özellikleriyle olaylarda olduğu için paket silinse de kayıt oynar). 16: alan şekilleri (`area_used` olayı; `monster_attack.targetHex`, `breath_weapon` komutu; savaşçıda
 * `breath`, saldırıda `area`; Görev R4). 15: çağırma (`summoned`, `summon_vanished` olayları; savaşçıda `summon`; `cast_spell.form`; Görev R3). 14: süren etkiler (`effect_added`, `effect_ended`, `temp_hp`, `hp_boosted`, `effect_tick`, `turn_lost`
 * olayları; `bonusDice` alanları; savaşçıda `effects`/`tempHp`; `cast_spell.targetIds`/`choice`; Görev R2). 13: tepki sistemi (`reaction_used`, `reaction_recharged`, `swapped` olayları; `attack_resolved.reacted`;
 * savaşçıda `reactions`/`reactionUses`/`reactionSpent`, `shield` işareti; Görev R1). 12: Monk (`bonus_strike`, `focus_action`, `stunning_strike` komutları; `action_used.flurryLeft`/`stunUsed`,
 * `attack_resolved.martialArts`/`deflected`; savaşçıda Monk alanları; Görev P-Monk). 11: Paladin (`use_feature` komutu, `buff_added` olayı, `attack_resolved.melee`, ekonomide `meleeHit`,
 * savaşçıda `buffs`/`features`/`creatureType`; Görev P-Paladin). 10: yan el (Light ek saldırısı; `action_used.light`/`offhand`, ekonomide `lightAttack`/`offhandUsed`,
 * savaşçıda `offHandOption`/`nickOffhand`; Görev P1). 9: Barbarian (`rage_started`, `rage_extended`, `rage_ended`, `reckless_started` olayları; savaşçıda
 * `rage`, `rageDamage`, `saveAdvantage`, `frenzyTurn`…; Görev P-Barbarian). 8: silah ustalığı (`mastery_applied`, `mastery_mark_used` olayları; savaşçıda `marks`, `cleaveTurn`;
 * Görev P0). 7: sınıf kaynakları kimlik → sayı kaydı (`resources`: yalnızca sahip olunan kaynaklar,
 * `feature_used.feature` kaynak kimliği; Görev N) ve savaşa yaralı başlayan karakterler (başlangıç HP/kaynak/slot). 6: gizlenme olayında gözcü (`hide_attempted.watcherId`), bitişikteki düşmanın fark etmesi (`revealed`). 5: zar kaydı (`dice_rolled` olayı: atılan ve elle girilen zarlar) ve `state.diceMode`. 4: masum görünümü (`civilian_art` olayı, `gorselId`). 3: yakalama, ayağa kalkma, süreli hasar (`grappled`, `grapple_ended`, `grapple_escape`, `stood_up`). 2: süreli durumlar (`conditionTimers`, `condition_timer/save/ended` olayları),
 * Kaçın ve Yardım. 22: Kuyruk 41b/43 olayları (`distracted`, `item_used`, `death_ward` hasar etkisi, Legendary Resistance kilidi). 21: doğaçlama silah (`object_changed.arm`) ve anahtar/doğaçlama silah nesneleri (Kuyruk 36). 20: geçmiş (savaşçıda `backgroundId`, Magic Initiate büyüleri `spellNames`'te; Görev G1). 19: büyü alanları (`zone_created`, `zone_moved`, `zone_triggered`, `zone_ended` olayları; haritada `zones`; Görev B2).
 * 24: Hazırla (Ready; `readied`, `ready_released`, `ready_lapsed` olayları, `moved.reaction`, `attack_resolved.ready`, savaşçıda `readied`; kural sürümü 90).
 * 25: KARAR101 (kural sürümü 101; `shield_changed` olayı, hasar etkilerinde `knocked_out` ve `stone_endurance`, savaşçıda `knockedOut`,
 * `shieldAc`/`shieldOff`, `walkStreak`, ekonomide `dashFt`).
 * 26: KARAR104 (kural sürümü 104; `zone_stage` olayı, alanda `stage`).
 * 27: Görev MC3 (kural sürümü 105; çoklu sınıf): `slot_spent.pact` (ayrı Pact havuzu), `cast_spell.pact`, savaşçıda `pactSlots`,
 * `spellByClass`, `spellClassOf` (DECISIONS.md MC3); Görev MC4: `hit_die_spent.die` (çoklu sınıf HP zarı havuzu), savaşçıda
 * `classLevels`, `hitDice.pool`.
 * 28: Görev KATALOG-F0 (kural sürümü 107): `phase_changed` olayı (yarı can fazı), savaşçıda `faz2`, `faz`, `areaScale`, `legendaryExtra`.
 * 29: Görev SAKATLIK-S1 (kural sürümü 111): `dying` hasar etkisinde `injury` (kalıcı sakatlık), savaşçıda `sakatlikOn`, `sakatliklar`.
 * 30: Görev HEROIC-INSPIRATION-TAM (kural sürümü 112): `inspiration_granted` olayı (Game Master Heroic Inspiration verir), savaşçıda `hi112`.
 * 31: Görev ZIHIN-ATLAMA-1 (kural sürümü 116): `mind_jump`, `mind_window`, `mind_returned` olayları (zincirli zihin atlama), savaşçıda `zihin`.
 * 32: Görev MORA-CUBBE-VE-DENGE (kural sürümü 117): `mind_jump.acilis` (savaş başındaki açılış hamlesi: zincire girmez, pencere açmaz),
 * savaşçıda `zihin.acilisBonus` (1. turdaki bonus eylem harcandı).
 * 33: Görev BOSS-ATOLYESI (kural sürümü 122; ATOLYE-BIRLESTIR ile 123, BOSS-ATOLYESI-124 ile 124): `spell_immune` olayı (büyü seviyesi bağışıklığı), `phase_changed.phase` 2–4,
 * `image`, `speedDelta`, `guard`; `attack_resolved.guard` (büyüsüz silaha bağışıklık/direnç); savaşçıda `fazlar`, `buyusuzSilah`,
 * `buyuSeviyeBagisik`, `buyuluSilahlar`.
 * 34: Görev ATOLYE-BIRLESTIR: BOSS-ATOLYESI kendi kural sürümüne ayrıldı (BOSS-ATOLYESI-124'ten beri 124); olay biçimi 33 ile aynı (33 kayıtları
 * BIRLESTIR-122'nin ortak 122 sürümüyle yüklenir ve oynar).
 * 35: Görev ALPHAZAR-DALIS (kural sürümü 126): `dive_grab` olayı (dalan canavarı tepkiyle yakalama denemesi), komut `dive`.
 * 36: Görev KALE-GECE-KAPISI (kural sürümü 128): kale gece kapısı olayları `gate_stage_changed`, `gate_roll`, `gate_noise`, `bridge_catchers`.
 * 37: Görev GEM-IMZA-HAREKET (kural sürümü 130; dalda 36 idi, KALE-GECE-KAPISI ile çakıştı, birleştirmede 37): hasar etkisi `gem_kalkan` (Gamma kuvvet kalkanı emdi), süren etkide `gemKalkan`.
 * 38: Görev V2-HARITA B (PR-B3, kural sürümü 133): başlangıç durumunda `hexFeet` (ince ızgara; yalnız 5'ten farklıysa) ve ona bağlı
 * varsayılan `multiHex`; olaylardaki altıgen değerleri (hareket, menzil) o ızgaranın altıgenidir. 37 ve altı kayıtta alan yok: 5 ft.
 * 39: Görev YAKINDA-SIFIR Tur 7 (kural sürümü 136): yeni yaratık imzalarının savaş başı kurulum olayı `imza_kurulum` (gizli başlama, kopya AC/saldırı, kilitlenen kapılar).
 * 40: Görev TEMIZLIK-DND (kural sürümü 137): `imza_kurulum.kopya` (Mirror Copy: rakibin kâğıdından kopyalanan savaş alanları), süren etkide
 * `sahteDost` (Old Friend kılığı), bağlı gövde türü `kalp` (Living Inn/Throne).
 * 41: Görev V2-HARITA-MEKANIK (kural sürümü 145): başlangıç durumunda `map.izgara` (v2 ızgara), `move.dikkatli`.
 * 42: Görev BUMERANG PR 1 (kural sürümü 147): `boomerang_thrown` olayı (savaşçıda `bumerangUcusta`).
 * 43: Görev LAV-GOLU-153 (kural sürümü 153): başlangıç durumunda `map.haritaSurum` (dondurulmuş eski hâli olan haritanın güncel hâli).
 * Eski sürümler oynatılmaz: "yüklenemedi".
 */
export { SAVE_VERSION } from './saveKey';
/**
 * Yüklenebilen sürümler: her sürümün olayları bir sonrakinin alt kümesi. 3–44: teslim olayları (`surrendered`, `surrender_fate`) yok. 3–42: `map.haritaSurum` yok (v2 savaşı dondurulmuş eski harita hâlini açar). 3–40: `map.izgara` yok (v1, 5 ft harita). 3–39: kopya alanı, kılık ve kalp gövdesi yok (reducer aynı okur). 3–38: imza kurulum olayı yok (reducer aynı okur). 3–37: `hexFeet` yok (5 ft ızgara; reducer aynı okur). 3–36: kuvvet kalkanı hasar etkisi yok (reducer aynı okur). 3–35: kale kapısı olayları yok (reducer aynı okur). 3–34: dalış yakalama olayı yok (reducer aynı okur). 33–34: aynı olay biçimi (34 yalnız kural sürümü ayrımı). 3–32: boss savunma ve çok faz alanları yok (reducer aynı okur). 3–31: açılış hamlesi alanı yok (reducer aynı okur). 3–30: zihin atlama olayları yok (reducer aynı okur). 3–29: Heroic Inspiration verme olayı yok (reducer aynı okur). 3–28: sakatlık alanı yok (reducer aynı okur). 3–27: yarı can fazı olayı yok (reducer aynı okur). 3–26: Pact havuzu olayı yok (reducer aynı okur). 3–25: KARAR104 olayları yok (reducer aynı okur). 3–24: KARAR101 olayları yok (reducer aynı okur). 3–23: Ready olayı yok (reducer aynı okur). 3–22: nesne ağırlığı/ortak taşıma yok (reducer aynı okur; kural sürümü 79 ve altı eski kurallar). 3: görünümü olmayan masumlar tohumlu
 * varsayılana düşer. 3–4: zar modu yok (otomatik), zar kaydı yok. 3–6: kaynaklar üç alanlı nesne (sıfırlar dahil);
 * yeni kayıt biçimiyle aynı okunur (olmayan kaynak 0). 3–7: ustalık olayı yok (savaşçılarda işaret yok). 3–8: Rage olayları yok
 * (Barbarian savaşçısında Rage alanları yok: Rage düğmesi görünmez). 3–9: yan el yok. 3–10: Paladin alanları yok (özellik düğmeleri görünmez). 3–11: Monk alanları yok.
 * 3–21: dikkat dağıtma, eşya kullanımı ve Legendary Resistance yok (reducer aynı okur). 3–20: doğaçlama silah ve anahtar nesnesi yok (reducer aynı okur). 3–19: geçmiş yok (savaşçılarda `backgroundId` yok; eski karakterler geçmişsiz oynar). 3–18: büyü alanı yok (haritada `zones` yok). 3–17: Görev F alanları yok (savaşçılarda işaret yok: özellikler çalışmaz, eski davranış). 3–16: `content` yok (dış içerik yoktu). 3–15: alan olayı yok (nefesler tek hedefli `save_resolved`; reducer aynı okur). 3–14: çağrılmış yaratık yok. 3–13: etki alanları yok (Bless vb. çalışmıyordu; savaşçılarda `effects` yok). 3–12: tepki alanları yok (fırsat saldırısı ve Deflect Attacks `action_used`/`deflected` ile harcanmış; reducer ikisini de okur).
 */
export { LOADABLE_VERSIONS } from './saveKey';

/** `hp`: düşman HP görünürlüğü (Görev OD1B; yalnız görünüm, olay biçimi aynı: sürüm artmaz; yoksa Tam). */
interface SaveFile { version: number; savedAt: string; events: BattleEvent[]; content?: string[]; hp?: HpVis }
type Store = Pick<Storage, 'getItem' | 'setItem'>;

const store = (): Store | null => {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
};

export function serializeSession(session: Session, now = new Date()): string {
  const content = [...new Set(externalSubclasses().map((s) => s.pack).filter((x): x is string => !!x))];
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now.toISOString(), events: session.events, hp: savedHpVis(), ...(content.length ? { content } : {}) };
  return JSON.stringify(file);
}

/** `missingContent`: kayıttaki dış içerik paketlerinden şu an yüklü olmayanlar (bilgi; savaş yine oynar). */
export type Restored = { ok: true; session: Session; savedAt: string; /** Kaydın düşman HP görünürlüğü (yoksa Tam). */ hp: HpVis; missingContent?: string[] } | { ok: false; error: string };

export function restoreSession(text: string | null): Restored {
  if (!text) return { ok: false, error: 'Kayıt yok.' };
  try {
    const file = JSON.parse(text) as Partial<SaveFile>;
    if (typeof file.version === 'number' && file.version > SAVE_VERSION) return { ok: false, error: `Kayıt yüklenemedi: sürüm ${file.version} bu uygulamadan yeni (en çok ${SAVE_VERSION}); uygulamayı güncelle.` };
    if (!LOADABLE_VERSIONS.includes(file.version as number)) return { ok: false, error: `Kayıt yüklenemedi: sürüm ${String(file.version)} desteklenmiyor.` };
    if (!Array.isArray(file.events) || file.events.length === 0) return { ok: false, error: 'Kayıt yüklenemedi: olay günlüğü boş.' };
    const events = migrateFlippedMaps(file.events);
    const state = replay(events);
    const loaded = new Set(externalSubclasses().map((s) => s.pack));
    const missing = (Array.isArray(file.content) ? file.content : []).filter((id) => !loaded.has(id));
    return { ok: true, session: createSession(state, events), savedAt: file.savedAt ?? '', hp: HP_VIS.includes(file.hp as HpVis) ? (file.hp as HpVis) : 'tam', ...(missing.length ? { missingContent: missing } : {}) };
  } catch {
    return { ok: false, error: 'Kayıt yüklenemedi: dosya bozuk.' };
  }
}

/**
 * 2026-11-03 (Su Altı Geçidi): harita JSON'u yerinde aynalandıysa (`yeralti-nehri`, `yonCevrildi`) eski kayıtta başlangıç
 * zemini haritanın kaydedilen yöndeki zeminiyle değil ters yöndekiyle tutar. Zemin ve kurallar olaydan oynar (mekanik
 * aynı); yalnızca çizim bayrağı (`map.mirrored`: görsel CSS çevirisi ve `getMap` örtüleri) çevrilir ki görsel eski zemine
 * otursun. Yeni kayıt ve zemini tutan kayıt değişmez.
 */
export function migrateFlippedMaps(events: BattleEvent[]): BattleEvent[] {
  return events.map((e) => {
    if (e.type !== 'battle_started' || !e.state.map) return e;
    const m = e.state.map;
    try {
      const same = (o: boolean) => getMap(m.id, { variantId: m.variantId, mirrored: o, ...haritaSecimi(m) }).tiles.join('\n') === m.tiles.join('\n');
      if (same(m.mirrored) || !same(!m.mirrored)) return e;
      return { ...e, state: { ...e.state, map: { ...m, mirrored: !m.mirrored } } };
    } catch {
      return e;
    }
  });
}

/** Kaydeder; depolama yoksa ya da doluysa false. `key`: Görev AKIN koşusunun savaşı kendi yuvasında (sıradan kaydı ezmez). */
export function saveBattle(session: Session, s: Store | null = store(), key: string = SAVE_KEY): boolean {
  if (!s) return false;
  try { s.setItem(key, serializeSession(session)); return true; } catch { return false; }
}

export function loadBattle(s: Store | null = store()): Restored {
  if (!s) return { ok: false, error: 'Kayıt yüklenemedi: depolama kullanılamıyor.' };
  try { return restoreSession(s.getItem(SAVE_KEY)); } catch { return { ok: false, error: 'Kayıt yüklenemedi.' }; }
}

