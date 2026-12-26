/**
 * Bütün ekran metinleri: `tr` bu dosyada (kaynak), `en` `strings.en.ts`'te (F1: tembel yüklenir) ve aynı biçimde olmak zorunda
 * (`Strings` tipi). Değişken içeren metinler fonksiyon. Oyun terimleri SRD 5.2.1'deki İngilizce
 * adlarıyla parantez içinde verilir (Finesse, Disadvantage…), Türkçe metinde de tutarlı.
 * TEMIZLIK-DND F2: oluşturucu (`builder`) ve Game Master (`gm`), Görev SAGLAMLIK: Serüven ve Yolculuk (`seruven`, `journey`)
 * metinleri tembel `strings.tr2.ts`'te (ilk çizimden önce yüklenir).
 */

/** Küçük sayılar yazıyla ("iki d6"). */
const COUNT_TR: Record<number, string> = { 2: 'iki', 3: 'üç', 4: 'dört', 5: 'beş', 6: 'altı', 7: 'yedi', 8: 'sekiz', 9: 'dokuz', 10: 'on' };

/** Zar adının tamlayan eki (okunuşa göre: d6 "altının", d8 "sekizin", d20 "yirminin"). */
const GEN_TR: Record<number, string> = { 4: "'ün", 6: "'nın", 8: "'in", 10: "'un", 12: "'nin", 20: "'nin", 100: "'ün" };

/** Görev S2: nesne adları (günlük). */
const OBJ_TR: Record<string, string> = { oilBarrel: 'yağ fıçısı', powderKeg: 'barut fıçısı', chest: 'sandık', table: 'masa', door: 'kapı', brazier: 'mangal' };

const tr = {
  camera: { label: 'Kamera', zoomIn: 'Yakınlaştır', zoomOut: 'Uzaklaştır', overview: 'Tümünü göster (yalnızca bakış)', follow: 'Sırası gelen yaratığı takip et', minimap: 'Mini harita: dokunduğun yere git', goEvent: 'Ekran dışındaki olaya git' },
  lang: { name: 'Türkçe', label: 'Dil', tr: 'Türkçe', en: 'English' },
  common: {
    descTrOnly: 'Açıklama yalnız Türkçe.',
    home: 'Ana ekran', cancel: 'Vazgeç', save: 'Kaydet', edit: 'Düzenle', delete: 'Sil', confirmDelete: 'Silinsin mi? Evet',
    close: 'Kapat', all: 'Tümü', loading: 'Yükleniyor…', loadingMonsters: 'Canavarlar yükleniyor…', monsterLoadError: 'Canavar verisi yüklenemedi; sayfayı yenileyin.', classLoadError: 'Sınıf verisi yüklenemedi; sayfayı yenileyin.',
    lineageAssigned: (list: string) => `Soyu seçilmemiş karakterlere ilk soy atandı (${list}). Oluşturucudan değiştirebilirsin.`,
    // Kuyruk AS1a: soyu isteğe bağlı türlerde (Dwarf, Halfling, Orc, Human) eski kayıt soysuz kalır; bir kerelik bildirim.
    lineagePick: (list: string) => `Alt soy seç: ${list}. Seçilene dek alt soy etkisi yoktur. Oluşturucudan seçebilirsin.`,
    slotsRepaired: (list: string) => `Büyü yuvaları ve sınıf kaynakları sınıf ve seviyeye göre tamamlandı (${list}).`,
    gm: 'Game Master', unnamed: '(adsız)', incomplete: 'eksik', problems: (n: number) => `${n} sorun`, fix: 'Düzelt', ft: 'ft',
    theme: { auto: 'Tema: otomatik', light: 'Tema: açık', dark: 'Tema: koyu' },
  },
  /** Görev SAGLAMLIK: inmeyen parça, çöken ekran, yeni sürüm (ana parçada: tembel metinler inmeden de gerekir). */
  kurtarma: {
    waiting: 'Bu bölüm geç iniyor, yeniden deneniyor…', failed: 'Bu bölüm açılamadı',
    failedNote: 'Denemeler sürüyor; bölüm inince kendiliğinden açılır.', retry: 'Yeniden dene', home: 'Ana ekran',
    crash: 'Bir şeyler ters gitti', crashNote: 'Bu ekran açılamadı. Süren savaş varsa son hâliyle kaydedildi.', crashUnsaved: 'Bu ekran açılamadı. Süren savaş kaydedilemedi; önceki kaydından devam eder.',
    resume: 'Kaldığın yerden devam et', copy: 'Hatayı kopyala', copied: 'Kopyalandı', newVersion: 'Yeni sürüm hazır,', refresh: 'yenile',
  },
  home: {
    player: 'Karakterlerim', playerDesc: 'Karakterini oluştur ve kayıtlı karakterlerini düzenle',
    gmDesc: 'Haritayı ve düşmanları seç, savaşı kur ve yönet',
    roomCreate: 'Oda kur', roomCreateDesc: 'Giriş yok: Game Master olarak tek cihazda hemen savaş kur ya da kalıcı masa hazırla', roomJoin: 'Odaya katıl', roomJoinDesc: 'Kayıtlı bir odayı aç ve karakterini seç',
    resume: 'Kayıtlı savaşa devam et', status: 'Durum', settings: 'Ayarlar',
    ilkSavas: 'İlk savaşını yap', ilkSavasDesc: 'Yaklaşık 3 dakika: hazır bir kahramanla yürü, saldır, büyü yap', ilkSavasKapat: 'Kartı gizle (Ayarlar\'dan yine açılır)',
    saveProblem: 'Kayıtlı savaş açılamıyor',
    saveNewer: (v: number, max: number) => `Kayıt daha yeni bir oyun sürümüyle yazılmış (kayıt sürümü ${v}, bu sayfa en çok ${max} açar). Sayfayı yenile ya da uygulamayı güncelle; açılmazsa kaydı sil.`,
    saveOld: (v: number) => `Kayıt artık açılmayan eski bir sürümde (kayıt sürümü ${v}).`,
    saveBroken: 'Kayıt dosyası bozuk ya da boş.',
    saveDelete: 'Kaydı sil', saveDeleteConfirm: 'Kayıtlı savaş silinsin mi? Bu geri alınamaz.',
    day: 'gündüz', night: 'gece', round: (n: number) => `${n}. tur`,
    version: (v: string) => `Sürüm ${v} · SRD 5.2.1 kurallarına dayanır`,
    tools: 'Görünüm ve ses', actions: 'Ana menü',
    dex: 'Dungeondex', dexDesc: 'Büyü, eşya, canavar ve kural kayıtları (çevrimdışı)',
    // Görev AKIN: savaş zinciri (ekranın metinleri tembel bölümde, `akin`).
    akin: 'Akın', akinDesc: 'Game Master gerekmez: art arda savaşlar, sonunda boss',
    akinResume: 'Akın sürüyor', akinResumeLine: (n: number, all: number, zorluk: string) => `${n}/${all}. savaş · ${zorluk}`,
    akinDone: (zorluk: string) => `Koşu bitti, sonucu gör · ${zorluk}`,
    akinDiff: { kolay: 'Kolay', normal: 'Normal', zor: 'Zor', kabus: 'Kâbus', malek: 'Malek Koşusu' } as Record<string, string>,
  },
  sound: {
    button: 'Ses', title: 'Ses', channel: { master: 'Ana ses', ambient: 'Ortam', music: 'Müzik', effects: 'Efekt' } as Record<string, string>,
    mute: 'Kapat', unmute: 'Aç', hint: 'Ses tarayıcı izin verince hemen, vermezse ilk dokunuşta başlar. Ayarlar bu tarayıcıda hatırlanır.',
  },
  player: {
    title: 'Karakterlerim', newCharacter: 'Yeni karakter',
    limit: (n: number, max: number, all: number, allMax: number) => `Aktif ${n}/${max} · kayıt ${all}/${allMax}`,
    // Görev KADRO-YEDEK: kadro sekmeleri, işlemler ve ölüm satırı.
    kadro: {
      label: 'Kadro', tabs: { aktif: 'Aktif', yedek: 'Yedek', olu: 'Ölü' },
      empty: { aktif: 'Kadroda karakter yok: Yedek\'ten al ya da yeni karakter oluştur.', yedek: 'Yedekte karakter yok.', olu: 'Ölen karakter yok.' },
      al: 'Kadroya al', ver: 'Yedeğe al', getir: 'Geri getir',
      getirTip: 'Yedek\'e 1 HP ile döner.',
      dolu: (max: number): string => `Kadro dolu (${max}): önce birini Yedeğe al.`,
      yeniYedek: 'Kadro dolu: yeni karakter Yedek\'e yazılır.', kayitDolu: (max: number): string => `En çok ${max} karakter kaydedilir: yeni karakter için birini sil.`,
      yedege: (names: string): string => `Kadro dolu: ${names} Yedek'e geçti.`,
      oda: (rooms: string): string => `Odadayken kadro durumunu yalnız Game Master değiştirir (${rooms}).`,
      savas: 'Savaş sürerken kadro değişmez. Kayıtlı savaşı "Oda kur"dan bitir ya da bırak.', birak: 'Kayıtlı savaşı bırak', birakOnay: 'Kaydı sil, savaş bitmeden kapansın',
      oldu: 'Öldü', olumYok: 'Öldü (ne zaman ve nasıl olduğu kayıtlı değil).', olumMoral: 'Morali tükendi', yolculukta: 'yolculukta',
      tur: (n: number): string => `${n}. tur`, olduren: (who: string, what: string): string => (who ? `öldüren: ${who}${what ? ` (${what})` : ''}` : `neden: ${what}`),
      gm: (reserve: number, dead: number): string => `Kadro: ${reserve} yedek, ${dead} ölü`,
      gmHelp: 'Partiye yalnız Aktif karakterler girer. Odadaki oyuncuların kadro durumunu yalnız Game Master değiştirir.',
      kopya: 'çevrimiçi',
    },
    empty: 'Önce karakter oluştur: "Yeni karakter" ile başla.',
    cardLine: (hp: number, ac: number, speed: number) => `HP ${hp} · AC ${ac} · hız ${speed} ft`,
    cardTitle: (race: string, cls: string, level: number) => `${race} ${cls}, ${level}. seviye`,
    /** Görev HEROIC-INSPIRATION-TAM: kâğıttaki hak (SRD 5.2.1 s. 7; bir seferde en çok bir). */
    heroic: '✦ Heroic Inspiration', heroicTip: 'Heroic Inspiration: savaşta başarısız d20 Testini bir kez yeniden atar. Bir seferde en çok bir; Game Master verir, Human uzun dinlenmede kazanır.',
    heroicGive: '✦ İlham ver', heroicGiveTip: 'Game Master Heroic Inspiration verir (olay, diyalog, iyi oyun).',
    heroicPass: (from: string): string => `${from} zaten Heroic Inspiration taşıyor. Yeni hak:`, heroicLose: 'Kaybolsun', heroicTo: (n: string): string => `${n} alsın`, heroicApply: 'Uygula',
    heroicDone: (to: string): string => `${to}: Heroic Inspiration kazandı.`, heroicLost: (n: string): string => `${n}: yeni Heroic Inspiration kayboldu (bir seferde en çok bir).`,
    heroicTitle: 'Heroic Inspiration (Game Master)',
    cardMastery: (list: string) => `Ustalık: ${list}`,
    // ARAYUZ-SADE-4: kart eylemleri katı, durum satırının ekleri, dinlenme katı.
    cardMore: 'Diğer',
    // ARAYUZ-SADE-8 (K4): kaynak simgesinin adı (title + aria-label).
    resChip: (name: string, n: number, max?: number): string => `${name}: ${n}${max !== undefined ? `/${max}` : ''} kalan`,
    rest: {
      fold: 'Dinlenme ve kaynaklar', injuries: (n: number) => `${n} sakatlık`, exhaustion: (n: number) => `Bitkinlik ${n}`,
      status: (hp: number, max: number, dice: number, level: number) => `Durum: HP ${hp}/${max} · HP zarı ${dice}/${level}`,
      resources: (list: string) => `Kalan: ${list}`, slots: (list: string) => `Slotlar: ${list}`,
      rested: 'Dinlenmiş.', dead: 'Öldü (dinlenme diriltmez).', down: '0 HP: savaşa girmeden önce dinlenmeli.', shortNeedsHp: 'Kısa dinlenme için en az 1 HP gerekir (uzun dinlenme ya da iyileştirme).',
      longFromZero: '0 HP: uzun dinlenme başlamadı; 1d4 saat sonra 1 HP ile kalktı (SRD). Tam iyileşme için bir uzun dinlenme daha.',
      cursed: (kind: string) => `Lanetli: likantropi (${kind}). Dinlenme kaldırmaz; Remove Curse gerekir.`,
      cursedTurned: (kind: string) => `Lanetli: likantropi (${kind}). Savaşta 0 HP'de canavara dönüştü (Game Master'ın denetiminde). Remove Curse gerekir.`,
      short: 'Kısa dinlenme', long: 'Uzun dinlenme',
      dice: 'Harcanacak HP zarı', spend: (n: number) => `${n} zar harca ve dinlen`,
      diceByType: 'Harcanacak HP zarı (türe göre)', diceLeft: (n: number) => `kalan ${n}`,
      shortDone: (rolls: string, healed: number) => `Kısa dinlenme: ${rolls || 'zar yok'} → +${healed} HP; kısa dinlenmede yenilenen kaynaklar doldu.`,
      longDone: 'Uzun dinlenme: HP, slotlar ve kaynaklar doldu; HP zarlarının yarısı geri geldi.',
      recovery: (name: string) => `${name} (kısa dinlenmede)`, recoveryAuto: 'Otomatik (en yüksek slot)', recoverySkip: 'Kullanma (sonraya sakla)',
      recoveryPick: (levels: string) => `Slot: ${levels}`,
      font: 'Font of Magic:', fontToPoints: (l: number) => `${l}. sv. slot → ${l} puan`, fontToSlot: (l: number) => `Puan → ${l}. sv. slot`, fontDone: 'Font of Magic kullanıldı (yaratılan slot uzun dinlenmede kaybolur).',
      cunning: 'Magical Cunning', cunningDone: 'Magical Cunning: harcanan Pact Magic slotları, en çok slot sayının yarısı (yukarı) kadar geri geldi.',
      drills: (n: number) => `Silah talimi: ustalık seçimlerinden en çok ${n} tanesini değiştirebilirsin.`,
      drillSlot: (n: number) => `Ustalık ${n}`, drillApply: 'Ustalıkları kaydet', drillSkip: 'Değiştirme',
    },
  },
  issues: {
    nameEmpty: 'Ad boş olamaz.', raceMissing: 'Tür seçilmeli.', classMissing: 'Sınıf seçilmeli.', levelRange: 'Seviye 1–20 olmalı.',
    exileMissing: 'Sur Dışı için Sürgün kültürü seçilmeli.',
    lineageMissing: (race: string) => `${race} için soy seçilmeli.`,
    standardArray: 'Standart dizi (15, 14, 13, 12, 10, 8) her skora bir kez dağıtılmalı.',
    backgroundBonusMissing: (bg: { tr: string; en: string }): string => `${bg.tr} geçmişinin yetenek artışını dağıt: bir skora +2 ve diğerine +1, ya da üçüne +1 (SRD).`,
    rolledArray: 'Atılan altı değer her skora bir kez dağıtılmalı.', rollNeeded: 'Skorlar için zar atılmalı (4d6).',
    pointBuyRange: 'Point buy\'da skorlar 8–15 arası olmalı.', pointBuyCost: (cost: number, max: number) => `Point buy ${cost} puan: en çok ${max}.`,
    classSkills: (why: string) => `Sınıf becerileri: ${why}`, otherSkillsMax: 'Geçmiş ve türden en çok 3 beceri.', speciesSkillMissing: (race: string, n: number) => `${race}: türden gelen ${n} beceriyi seç.`,
    skillBothSources: 'Aynı beceri hem sınıftan hem geçmişten seçilmiş.',
    skillFromBackground: (name: string) => `${name} zaten geçmişten geliyor; başka bir sınıf becerisi seç.`, skillUnknown: 'Bilinmeyen beceri.', speciesSkillList: (list: string) => `Türden gelen beceri şunlardan biri olmalı: ${list}.`,
    armorMissing: 'Zırh seçilmeli.', itemClassLock: (item: string, cls: string) => `${item}: yalnız ${cls} uyumlanabilir; bu karakterde eşyanın etkisi uygulanmaz.`, familyDup: (a: string, b: string) => `${a} ve ${b}: aynı sınıf silahı ailesinden yalnız bir eşya taşınır (yuva aileye bağlı).`, tabanSec: (item: string) => `${item}: hangi silah ya da zırh olduğu seçilmeli.`, itemRequires: (item: string, ab: string, min: number, have: number) => `${item}: çıplak ${ab} ${min} gerekir (şu an ${have}; eşya, büyü ve süren etki artışı sayılmaz); şart karşılanmadan eşyanın etkisi uygulanmaz.`, attuneMax: (max: number, n: number) => `Uyum gerektiren en çok ${max} eşya (${n} seçildi).`,
    carryOver: (w: number, cap: number) => `Taşınan ${w} lb, kapasite ${cap} lb (Güç × 15).`, weaponUnknown: (name: string) => `Bilinmeyen silah: ${name}`,
    spellNotAllowed: (sp: string) => `${sp} bu sınıf ve seviyede seçilemez.`,
    discoveryCap: (cap: number, n: number) => `Başka listelerden en çok ${cap} büyü (${n} seçildi).`,
    altCantripCap: (max: number, n: number) => `Blessed Warrior gibi seçenekten en çok ${max} cantrip (${n} seçildi).`,
    cantripsOver: (n: number, lim: number) => `Cantrip fazla (${n} / ${lim}).`, preparedOver: (n: number, lim: number) => `Hazırlanan büyü fazla (${n} / ${lim}).`,
    bookSchool: (school: string, n: number) => `Büyü kitabındaki ek ${n} büyü ${school} okulundan olmalı (Evocation Savant).`,
    bookSchoolLow: (school: string, n: number, lv: number) => `Evocation Savant'ın ilk ${n} bedelsiz büyüsü en çok ${lv}. seviye ${school} büyüsü olmalı.`,
    bookOver: (n: number, lim: number) => `Büyü kitabı fazla (${n} / ${lim}).`, notInBook: (sp: string) => `${sp} büyü kitabında değil.`,
    metamagicCount: (count: number, n: number) => `Metamagic: ${count} seçenek seçilmeli (${n} seçildi).`, metamagicUnknown: 'Metamagic: bilinmeyen seçenek.',
    pactBlade: 'Pact of the Blade: taşınan bir yakın dövüş silahı pact silahı seçilmeli.',
    expertiseMax: (max: number, n: number) => `Uzmanlık (Expertise) en çok ${max} beceride (${n} seçildi).`,
    expertiseMissing: (max: number, n: number) => `Uzmanlık (Expertise): ${max} beceri seç (${n} seçildi).`, expertiseDup: 'Uzmanlık aynı beceriye iki kez verilmiş.',
    expertiseList: (n: number, list: string) => `Uzmanlık: ${n} seçim yalnızca şu becerilerden: ${list}.`,
    masteryPrefix: (why: string) => `Silah ustalığı: ${why}`, handPrefix: (why: string) => `Yan el: ${why}`,
    skilledCount: (need: number, n: number) => `Skilled: ${need} beceri seçilmeli (${n} seçildi).`, skilledDup: 'Skilled: aynı beceri iki kez seçilmiş.',
    skilledUnknown: 'Skilled: bilinmeyen beceri.', skilledFromClass: (x: string) => `Skilled: ${x} zaten sınıftan geliyor; başka bir beceri seç.`,
    skilledFromOther: (x: string) => `Skilled: ${x} zaten geçmiş ya da türden geliyor; başka bir beceri seç.`,
    featNotStyle: (name: string) => `${name} bir Fighting Style feat'i değil.`,
    featNotAsi: (name: string) => `${name} bu seviyede alınamaz (General ya da Origin feat ya da ASI).`,
    featNotEpic: (name: string) => `${name} bu seviyede alınamaz (Epic Boon, General ya da Origin).`,
    featLevel: (name: string, n: number) => `${name} için en az ${n}. seviye gerekir.`, featAbility: (name: string, n: string) => `${name}: Güç ya da Çeviklik ${n}+ gerekir.`,
    featSpellcasting: (name: string) => `${name}: büyü yapma özelliği gerekir.`,
    noIncrease: (name: string) => `${name} yetenek artışı vermez.`, asiRule: 'ASI: bir skora +2 ya da iki skora +1.',
    oneScore: (n: number) => `Bir skora +${n}.`, onlyAbilities: (list: string) => `Yalnızca ${list}.`, orWord: ' ya da ',
    originUnknown: (id: string) => `Bilinmeyen köken feat'i: ${id}`, originNot: (name: string) => `${name} bir köken (Origin) feat'i değil.`,
    featUnknown: (id: string) => `Bilinmeyen feat: ${id}`,
    featLine: (lvl: number, name: string, why: string) => `${lvl}. seviye ${name}: ${why}`,
    invNone: 'Bu sınıfta Invocation yok.', invCount: (n: number, k: number) => `Eldritch Invocations: ${n} seçilmeli (${k} seçildi).`,
    invUnknown: (id: string) => `Bilinmeyen Invocation: ${id}.`, invLevel: (name: string, lvl: number) => `${name} ${lvl}. seviyeden.`,
    invRequires: (name: string, req: string) => `${name} için önce ${req}.`, invCantrip: (name: string) => `${name}: uygun bir cantrip seçilmeli.`,
    invRituals: (name: string, n: number) => `${name}: ${n} ritüel büyüsü seçilmeli.`, invFeat: (name: string) => `${name}: bir köken feat'i seçilmeli.`,
    invOnce: (name: string) => `${name} bir kez seçilir.`, invDup: 'Aynı Invocation aynı cantrip için iki kez seçilemez.',
    masteryNone: 'Bu sınıfın silah ustalığı yok.', masteryMax: (n: number) => `En çok ${n} silah seçilebilir.`, masteryDup: 'Aynı silah iki kez seçilmiş.',
    masteryNotEligible: (id: string) => `${id}: bu silahın ustalığı seçilemez.`, masterySwap: (n: number) => `Uzun dinlenmede en çok ${n} silah seçimi değişebilir.`,
    handNotCarried: 'Yan el silahı taşınan silahlardan olmalı.', handNotLight: (name: string) => `${name} Light değil: yan elde yalnızca Light silah tutulur.`,
    handShield: 'Kalkan varken yan elde silah tutulamaz.', handTwoHanded: (name: string) => `İki elli yakın dövüş silahı taşınıyor (${name}): yan el silahı seçilemez.`,
    handNeedLight: 'Ana elde farklı bir Light silah gerekir.',
    skillCount: (count: number, n: number) => `${count} beceri seçilmeli (${n} seçildi).`, skillDup: 'Aynı beceri iki kez seçilmiş.',
    skillNotInClass: (list: string) => `Sınıf listesinde yok: ${list}`,
    miList: (where: string) => `${where}: büyü listesi seçilmeli (Cleric, Druid ya da Wizard).`, miCantrips: (where: string, n: number) => `${where}: 2 cantrip seçilmeli (${n} seçildi).`,
    miSpell: (where: string) => `${where}: bir 1. seviye büyü seçilmeli.`, miDistinct: 'Magic Initiate her seferinde farklı bir büyü listesiyle alınmalı.',
    miLevel: (n: number) => `${n}. seviye Magic Initiate`,
  },
  equip: {
    noLongerObtainable: 'artık edinilemez',
    none: 'Zırhsız', armorType: { none: 'Zırh yok', light: 'Hafif zırh', medium: 'Orta zırh', heavy: 'Ağır zırh' },
    acLight: (base: number) => `AC ${base} + DEX`, acMedium: (base: number) => `AC ${base} + DEX (en çok +2)`, acHeavy: (base: number) => `AC ${base} (DEX eklenmez)`,
    acNone: 'AC 10 + DEX', strength: (n: number) => `Güç ${n}`, stealthDis: 'Gizlenmede dezavantaj',
    armorDetail: {
      none: 'Zırh yok: AC 10 + DEX değiştiricisi (Barbarian ve Monk zırhsız savunma ekler).',
      light: (base: number) => `Hafif zırh: AC ${base} + DEX değiştiricisinin tamamı. Giyip çıkarmak 1 dakika.`,
      medium: (base: number) => `Orta zırh: AC ${base} + DEX değiştiricisi (en çok +2). Giymek 5, çıkarmak 1 dakika.`,
      heavy: (base: number) => `Ağır zırh: AC ${base}, DEX eklenmez. Giymek 10, çıkarmak 5 dakika.`,
      strength: (n: number) => `Güç ${n}: Güç skoru daha düşükse hız 10 ft azalır.`,
      stealth: 'Gizlenme (Dexterity/Stealth) zarlarında dezavantaj.',
    },
    shield: '+2 AC', shieldDetail: 'Kalkan: AC +2. Bir elini kullanır; Monk zırhsız savunmasını kapatır.',
    category: { simple: 'basit', martial: 'savaş' },
    damageType: { slashing: 'kesici', piercing: 'delici', bludgeoning: 'ezici', fire: 'ateş', cold: 'soğuk', acid: 'asit', poison: 'zehir', lightning: 'yıldırım', thunder: 'gök gürültüsü', necrotic: 'nekrotik', radiant: 'ışıl', force: 'kuvvet', psychic: 'psişik' } as Record<string, string>,
    melee: 'yakın dövüş', ranged: 'menzilli',
    prop: {
      finesse: 'Finesse', light: 'Light', heavy: 'Heavy', twoHanded: 'Two-Handed', reach: 'Reach', thrown: 'Thrown', loading: 'Loading',
      ammunition: 'Ammunition', versatile: (d: string) => `Versatile (${d})`, range: (a: number, b: number) => `${a}/${b} ft`,
    },
    propDetail: {
      finesse: 'Finesse: saldırı ve hasarda STR ya da DEX (yüksek olan).',
      light: 'Light: hafif; iki silahla dövüşte ikinci saldırıya uygun.',
      heavy: 'Heavy: STR (yakın) ya da DEX (menzilli) 13\'ün altındaysa saldırıda dezavantaj.',
      twoHanded: 'Two-Handed: iki elle kullanılır.',
      reach: 'Reach: erişim 10 ft (5 yerine).',
      thrown: (a: number, b: number) => `Thrown: fırlatılabilir, menzil ${a}/${b} ft; STR kullanır (Finesse ise DEX olabilir).`,
      loading: 'Loading: bir eylemde ya da tepkide yalnızca bir atış.',
      ammunition: (a: number, b: number) => `Ammunition: mühimmatla menzil ${a}/${b} ft (uzun menzilde dezavantaj).`,
      versatile: (d: string) => `Versatile: iki elle tutulunca hasar ${d}.`,
    },
    weaponDetail: (name: string, cat: string, dmg: string, type: string, kind: string) => `${name}: ${cat} silah, ${dmg} ${type}, ${kind}.`,
    attunement: 'uyum (attunement) gerekir',
    itemEffect: { acBonus: (n: number) => `AC +${n}`, saveBonus: (n: number) => `bütün kurtarma zarları +${n}`, unarmored: (n: number) => `zırhsız ve kalkansızken AC +${n}`, unarmoredBase: (n: number) => `zırhsızken taban AC ${n} + DEX`, requires: (ab: string, n: number) => `${ab} ${n} gerekir`,
      setAbility: (a: string, n: number) => `${a} skoru en az ${n}`,
      weapon: (n: number) => `silah saldırı ve hasarı +${n}`, spell: (n: number) => `büyü saldırısı ve DC +${n}`,
      onHit: (d: string, ty: string) => `isabette +${d} ${ty}`, spells: (list: string, n?: number) => `büyüler: ${list}${n ? ` (${n} yük)` : ''}`,
      use: { heal: 'iç: iyileştirme', effect: 'iç/sür: süreli etki', throw: 'fırlat: alan/hedef', coat: 'silaha sür: ek hasar' } as Record<string, string>,
      passive: 'taşıyınca kalıcı etki' },
    noMechanic: 'oyunda kendiliğinden uygulanmaz (GM işler)',
  },
  status: {
    errors: 'Hata günlüğü', noErrors: 'Kayıtlı hata yok.',
    title: 'Durum', progress: (done: number, total: number) => `${done} / ${total} adım tamam (kaynak: harita/belgeler/GOREV.md).`,
    maps: (n: number) => `Haritalar (${n})`,
  },
  /** Görev K5: taşıma yükü. */
  endVideo: {
    title: 'Savaş sonu başlık videosu',
    on: 'Açık', off: 'Kapalı',
    help: 'Canlı biten savaşta sonuç ekranından önce kısa zafer/bozgun videosu (dokununca geçer). Hareketi azalt açıksa yalnızca poster karesi.',
  },
  diceThemeSetting: {
    title: 'Zar teması',
    help: 'Yalnızca görünüm; zar sonuçları, kayıt ve tekrar oynatma etkilenmez. Klasik, sınıf ve ırk zarların her zaman açık; düşman, harita, malzeme ve eşya zarları oynadıkça açılır. Seçim oyuncu profilinde (bu cihaz) hatırlanır.',
    choiceClass: 'Sınıf', choiceRace: 'Irk', choiceClassic: 'Klasik', locked: 'Kilitli', rowAll: 'Tüm karakterler (varsayılan)', rowChar: (name: string): string => `Zar teması: ${name}`,
    cats: { malzeme: 'Malzeme zarları', dusman: 'Düşman zarları', harita: 'Harita zarları', esya: 'Eşya zarları' } as Record<string, string>,
    notice: (names: string): string => `Yeni zar: ${names}`, allOpen: 'Tüm zarlar açık (Game Master / test)', current: (name: string): string => `Seçili: ${name}`,
  },
  previewSetting: {
    title: 'Hamle önizlemesi', on: 'Açık', off: 'Kapalı', kisa: 'Kısa', tam: 'Tam',
    help: 'Game Master ayarı: hedef seçilince onaydan önce isabet, hasar aralığı, kurtulma ve dost ateşi kartı. Kapalıyken eski akış. Ayrıntı: Kısa (tek satır) / Tam (kaynaklar ve durumlar).',
    discovery: 'Keşif modu', discoveryHelp: 'Açıkken yüzey tepkimeleri ilk kez yaşanınca öğrenilir; keşfedilmemiş tepkimenin sonucu önizlemede görünmez. Game Master her şeyi görür.',
    hints: 'İpucu rozetleri', hintsHelp: 'Keşfedilmemiş bir tepkime olabilecek hedefte yalnız "?" rozeti (sonucu söylemez).',
  },
  cityView: {
    title: 'Şehir görünümü (yerleşim)',
    on: 'Açık', off: 'Kapalı',
    help: 'Game Master ayarı: yerleşime girince üstten şehir görseli ve bina düğümleri. Kapalıyken (ya da görsel yoksa) eski hub menüsü.',
  },
  mapTint: {
    title: 'Yerleşim görünümü (harita rengi)',
    on: 'Açık', off: 'Kapalı',
    help: 'Yerleşim haritalarında sahibi ırkın renk filtresi (örneğin Cüce kalesinde soğuk taş-bakır). Yalnızca görsel; altıgenler ve jetonlar değişmez.',
  },
  carry: {
    title: 'Taşıma yükü kuralı',
    rule: { off: 'Kapalı', srd: 'SRD sınırı', tiered: 'Kademeli' } as Record<string, string>,
    help: {
      off: 'Ağırlık hesaplanır ve gösterilir, ama sınır yok.',
      srd: 'Kapasite Güç × 15 lb. Aşan karakter oluşturucuda kaydedilemez.',
      tiered: 'Güç × 5 lb üstü Yüklü (hız −10 ft), Güç × 10 lb üstü Ağır yüklü (hız −20 ft; STR/DEX/CON testleri, kurtarma zarları ve saldırılar dezavantajlı). İsteğe bağlı kural.',
    } as Record<string, string>,
    bar: (w: number, cap: number) => `Taşınan ${String(w).replace('.', ',')} / ${cap} lb`,
    over: 'Kapasite aşıldı: bazı eşyaları bırak.',
    level: { encumbered: 'Yüklü', heavy: 'Ağır yüklü', over: 'Aşırı yüklü' } as Record<string, string>,
    marks: (enc: number, heavy: number) => `Yüklü ${enc} lb · Ağır yüklü ${heavy} lb`,
    weight: (lb: number, approx: boolean) => `${approx ? '≈' : ''}${String(lb).replace('.', ',')} lb`,
  },
  /** Görev K4: beceri adları (SRD İngilizce adı `rules/skills.ts` `SKILLS`). */
  skillNames: {
    acrobatics: 'Akrobasi', animalHandling: 'Hayvan Terbiyesi', arcana: 'Arkana (büyü bilgisi)', athletics: 'Atletizm', deception: 'Aldatma',
    history: 'Tarih', insight: 'Sezgi', intimidation: 'Gözdağı', investigation: 'Araştırma', medicine: 'Tıp', nature: 'Doğa',
    perception: 'Algı', performance: 'Gösteri', persuasion: 'İkna', religion: 'Din', sleightOfHand: 'El Çabukluğu', stealth: 'Gizlilik',
    survival: 'Hayatta Kalma',
  } as Record<string, string>,
  abilities: {
    str: 'Güç (STR)', dex: 'Çeviklik (DEX)', con: 'Dayanıklılık (CON)', int: 'Zekâ (INT)', wis: 'Bilgelik (WIS)', cha: 'Karizma (CHA)',
  } as Record<string, string>,
  alarm: {
    /** Görev D: harita gruplarının okunur adı (kimlik `groups[].id`; tabloda yoksa kimlik sözcüklere ayrılır). */
    groupNames: { devriye: 'Devriye', iskeleNobeti: 'İskele nöbeti', kogus: 'Koğuş', kule: 'Kule', mudur: 'Müdür', nobet: 'Nöbet' } as Record<string, string>,
    groupFallback: 'grup',
    state: { asleep: 'uyuyor', calm: 'habersiz', alarmed: 'alarmda' },
    formed: (parts: string) => `Gruplar: ${parts}.`,
    alarmed: (group: string, reason: string) => `Alarm! ${group} grubu uyandı (${reason}); inisiyatif dezavantajlı.`,
    gm: {
      summary: (n: number) => `Gruplar ve alarm (${n})`, note: 'Savaş başında grup alanında duran düşmanlar grubun üyesi olur. Komşu gruba haber yalnızca "alarm koşusu" ev kuralıyla.',
      links: 'Haber gider', none: 'Bu haritada grup yok.', alarm: (g: string) => `Game Master: ${g} grubunu alarmla`,
    },
  },
  effects: {
    title: 'Etkiler',
    rounds: (n: number): string => `${n} tur`,
    concentration: (who: string): string => `${who} konsantrasyonu`,
    from: (who: string): string => `kaynak: ${who}`,
    mark: (spell: string, who: string): string => `${spell} (${who}): her isabette ek hasar`,
    tempHp: (n: number): string => `Geçici HP ${n}`,
    pick: (spell: string, n: number, max: number): string => `${spell}: hedef seç (${n}/${max})`,
    cast: 'Büyü yap',
    choice: 'Seçim',
    choiceName: { grovel: 'Grovel (yere kapan)', halt: 'Halt (dur / bekle)', approach: 'Approach (gel / getir)', flee: 'Flee (git / uzaklaş)', drop: 'Drop (silahını bırak)' } as Record<string, string>,
    hint: (spell: string, max: number): string => `${spell}: en çok ${max} hedef seç, sonra "Büyü yap".`,
  },
  reactions: {
    title: (who: string): string => `Tepki: ${who}`,
    trigger: {
      hit: (src: string, label: string, total: number, ac: number, dmg: number): string => `${src} — ${label}: ${total}, AC ${ac}; isabet, hasar ${dmg}.`,
      targeted: (src: string, label: string): string => `${src} seni hedef alıyor${label ? ` (${label})` : ''}.`,
      leave: (src: string): string => `${src} erişiminden çıkıyor.`,
      cast: (src: string, spell: string, level: number): string => `${src} büyü yapıyor: ${spell}${level > 0 ? ` (${level}. seviye)` : ' (cantrip)'}.`,
      damaged: (src: string): string => `${src} hasar verdi.`,
      fall: (who: string, feet: number): string => `${who} ${feet} ft düşüyor.`,
      redirect: (): string => 'Hasar 0\'a indi: 1 Focus ile saldırıyı kime geri yönelteceksin?',
      turnStart: (src: string): string => `${src} turuna başlıyor.`,
      miss: (src: string): string => `${src} sana vuramadı.`,
      ally: (src: string, label: string): string => `${src}: ${label}`,
      inspire: (label: string, total: number, need: number): string => `${label}: zar sonucu ${total}, gereken ${need}. İlham zarını kullan?`,
      boon: (label: string, total: number, need: number): string => `${label}: zar sonucu ${total}, gereken ${need}. Kullanılsın mı?`,
      giant: (label: string): string => `İsabet: ${label} kullanılsın mı?`,
      power: (label: string, item: string, left: number, cost: number): string => `${item}: ${label} kullanılsın mı? (${cost} yük; kalan ${left})`,
      dive: (src: string): string => `${src} suya dalmak üzere: tepkini harcayıp Athletics kontrolüyle yakalamayı dene?`,
    } as Record<string, (...a: never[]) => string>,
    slot: (n: number): string => `${n}. seviye slot`,
    /** Görev Z2: Cutting Words zarın uygulanacağı yer (zar atılmadan seçilir). */
    choice: { attack: 'saldırı zarından düş', damage: 'hasardan düş', hurl: 'kullan', 'hurl-slot': 'Pact slotu harca (kullanım geri gelir)' } as Record<string, string>,
    /** Kuyruk S1: büyünün seçim istemi. */
    choiceTitle: (who: string): string => `Seçim: ${who}`,
    choiceLine: (label: string): string => `${label}: birini seç.`,
    noChoice: 'Seçme',
    /** Hazırla (Ready): tetik gelince. */
    readyTitle: (who: string): string => `Hazırlanan eylemi uygula? (${who})`,
    readyLine: (src: string, trig: string): string => `${src}: ${trig}.`,
    suggested: 'önerilen',
    no: 'Kullanma',
    policy: {
      player: (v: string): string => `Oyuncu tepkileri: ${v}`, enemy: (v: string): string => `Düşman tepkileri: ${v}`,
      ask: 'Sor', always: 'Her zaman', never: 'Asla', ai: 'Yapay zekâ',
      // Görev ARAYUZ-SADE-7: Ayarlar ▸ Savaş ekranı satırları (kayıt aynı: `rpg-battle-reactions`).
      playerLabel: 'Oyuncu tepkileri', playerHelp: 'Karakterlerin tepkileri (Shield, fırsat saldırısı…) her seferinde sorulsun mu?',
      enemyLabel: 'Düşman tepkileri', enemyHelp: 'Game Master\'ın yaratıklarının tepkilerine kim karar versin?',
    } as { player: (v: string) => string; enemy: (v: string) => string; ask: string; always: string; never: string; ai: string; playerLabel: string; playerHelp: string; enemyLabel: string; enemyHelp: string },
  },
  dice: {
    kind: {
      attack: 'Saldırı', damage: 'Hasar', save: 'Kurtarma zarı', check: 'Beceri/yetenek zarı', initiative: 'İnisiyatif',
      deathSave: 'Ölüm kurtarma zarı', heal: 'İyileştirme', percent: 'Yüzdelik zar', recharge: 'Yeniden dolma', ability: 'Yetenek skoru (en düşük zar atılır)', other: 'Zar',
    } as Record<string, string>,
    /** "Saldırı: 1 adet d20 at (+5)" */
    ask: (kind: string, count: number, sides: number, bonus: number): string =>
      `${kind}: ${count} adet d${sides} at${bonus ? ` (${bonus > 0 ? '+' : '−'}${Math.abs(bonus)})` : ''}`,
    /** "iki d6'nın değerini gir" */
    enter: (count: number, sides: number): string =>
      count === 1 ? `d${sides} zarının değerini gir` : `${COUNT_TR[count] ?? count} d${sides}${GEN_TR[sides] ?? "'in"} değerini gir`,
    advantage: 'Avantaj: iki d20 at, yüksek olan sayılır.', disadvantage: 'Dezavantaj: iki d20 at, düşük olan sayılır.',
    critical: 'Kritik vuruş: hasar zarları iki katı.',
    who: (name: string): string => `Zarı atan: ${name}`, gm: 'Game Master', environment: 'Ortam (Game Master atar)',
    die: (i: number, sides: number): string => `${i}. d${sides}`,
    invalid: (sides: number): string => `1 ile ${sides} arasında tam sayı gir.`,
    ok: 'Tamam', auto: 'Otomatik at', cancel: 'Vazgeç', title: 'Fiziksel zar',
    mode: {
      label: 'Zar modu', auto: 'Otomatik', players: 'Fiziksel zarlar: yalnızca oyuncu karakterleri',
      everyone: 'Fiziksel zarlar: herkes (canavarlar dahil)',
      note: 'Fiziksel zarda oyun gereken zarı ister; sonucu girersin ya da "Otomatik at"a basarsın. Yapay zekâ ve denge simülasyonu her zaman otomatik atar.',
    },
    anim: {
      label: (v: string): string => `Zar animasyonu: ${v}`, normal: 'Normal', fast: 'Hızlı', off: 'Kapalı',
    } as { label: (v: string) => string; normal: string; fast: string; off: string },
    critMark: 'KRİTİK', fumbleMark: 'KRİTİK HATA', critDice: 'kritik', kept: 'sayılan',
  },
};

/** Kuyruk 34a M0: savaş ekranı metinleri (log, battle, hints, view) tembel parçada (`strings.tr2.ts`); `ensureLang`/`loadLang` ilk çizimden önce ekler. */
export type Strings = typeof tr & typeof import('./strings.tr2').TR_EXTRA;
export type Lang = 'tr' | 'en';

/** Türkçe metinler (kaynak). İngilizce `strings.en.ts`'te, tembel yüklenir (F1: ana parça boyutu). */
export const STRINGS_TR: Strings = tr as Strings;
/** Tembel TR bölümlerini tabloya ekler (bir kez). */
export function addTrExtra(extra: typeof import('./strings.tr2').TR_EXTRA): void { Object.assign(tr, extra); }
