/**
 * Bütün ekran metinleri: `tr` bu dosyada (kaynak), `en` `strings.en.ts`'te (F1: tembel yüklenir) ve aynı biçimde olmak zorunda
 * (`Strings` tipi). Değişken içeren metinler fonksiyon. Oyun terimleri SRD 5.2.1'deki İngilizce
 * adlarıyla parantez içinde verilir (Finesse, Disadvantage…), Türkçe metinde de tutarlı.
 * TEMIZLIK-DND F2: oluşturucu (`builder`) ve Game Master (`gm`), Görev SAGLAMLIK: Serüven ve Yolculuk (`seruven`, `journey`)
 * metinleri tembel `strings.tr2.ts`'te (ilk çizimden önce yüklenir).
 */




const tr = {
  lang: { name: 'Türkçe', label: 'Dil', tr: 'Türkçe', en: 'English' },
  common: {
    descTrOnly: 'Açıklama yalnız Türkçe.',
    home: 'Ana ekran', cancel: 'Vazgeç', save: 'Kaydet', edit: 'Düzenle', delete: 'Sil', confirmDelete: 'Silinsin mi? Evet',
    close: 'Kapat', all: 'Tümü', loading: 'Yükleniyor…', loadingMonsters: 'Canavarlar yükleniyor…', monsterLoadError: 'Canavar verisi yüklenemedi; sayfayı yenileyin.', classLoadError: 'Sınıf verisi yüklenemedi; sayfayı yenileyin.',
    burcAssigned: (list: string) => `Astrolog yeni bir güç kazandı: Burç Ruhu. Burcu seçilmemiş karakterlere Koç verildi (${list}). Oluşturucudan ya da uzun dinlenmede değiştirebilirsin.`,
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
};

/** Kuyruk 34a M0: savaş ekranı metinleri (log, battle, hints, view) tembel parçada (`strings.tr2.ts`); `ensureLang`/`loadLang` ilk çizimden önce ekler. */
export type Strings = typeof tr & typeof import('./strings.tr2').TR_EXTRA;
export type Lang = 'tr' | 'en';

/** Türkçe metinler (kaynak). İngilizce `strings.en.ts`'te, tembel yüklenir (F1: ana parça boyutu). */
export const STRINGS_TR: Strings = tr as Strings;
/** Tembel TR bölümlerini tabloya ekler (bir kez). */
export function addTrExtra(extra: typeof import('./strings.tr2').TR_EXTRA): void { Object.assign(tr, extra); }
