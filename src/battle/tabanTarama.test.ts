/**
 * Görev MAHSER-YOL-A PR1: `monsterId`'yi doğrudan okuyan her satırın kararı (canavar tabanlı kâğıt bossta `monsterId` boş, kimlik `tabanId`'de).
 * Canavar verisi arayan yer `formMonsterId` ya da `canavarKimligi` kullanır; buradaki doğrudan okumalar bilerek tabanı görmez. Yeni bir
 * doğrudan okuma eklenince test kırmızı olur: ya ortak kapıyı kullan ya da kararını buraya yaz (dosya: [satır sayısı, karar]).
 */
import { describe, expect, it } from 'vitest';

const KARAR: Record<string, [number, string]> = {
  // Tabanı gören kapılar ve canavara özgü sıra
  'battle/shapeMonsterCore.ts': [1, 'kapının kendisi (canavarKimligi)'],
  'battle/katalog109Data.ts': [1, 'gucKimligi: katalog bağlantısı, sonra taban'],
  'battle/ozelCanavar.ts': [1, 'Game Master kayıtlı canavarı; tabanın kapalı listesi kapaliListe ile'],
  'battle/objects.ts': [1, 'kâğıt silahında taban eki aranmaz, taban saldırısında aranır'],
  // Kâğıt kuralı sürer
  'battle/create.ts': [7, 'tür özellikleri, sheetFoe, Heroic Inspiration kâğıtta kalır; eski sürüm veri katmanları tabandan önce'],
  'battle/boss.ts': [1, 'kâğıt profilinin efsanevi eylemi'],
  'battle/monsterTraits.ts': [2, 'canavar büyüleri sınıfın DC\'sini ezmesin diye tabanda eklenmez (PR2)'],
  'battle/ridersA2.ts': [3, 'hedef/saldıran karakter mi; çağıranlar kimliği verir (varsayılan parametre)'],
  'battle/grapple.ts': [1, 'varsayılan parametre: 92+ formMonsterId, 91 ve altı eski'],
  'battle/polymorph.ts': [1, 'kâğıtta sınır karakter seviyesi'],
  'battle/shapeMonster.ts': [1, 'Polymorph\'ta kâğıdın sınıf işaretleri kalır'],
  'battle/karadul.ts': [2, 'hedef türü ve CR: kâğıtta seviye'],
  'battle/sakatlik.ts': [1, 'yalnız parti'],
  'battle/lycanthrope.ts': [1, 'ölen karakter/canavar ayrımı'],
  'battle/katalog109Ozel.ts': [2, 'avcı karakter arar; düdükle çağrılan yoldaş (canavar kaydı)'],
  'battle/yeniImza.ts': [1, 'karakter rakip arar'],
  'battle/monsterAbilities.ts': [2, 'taş ejderha imzası yalnız gerçek ejderhada'],
  'app/akinBattle.ts': [1, 'yenilen canavarın taşıdığı eşya: asıl kimlik; kâğıt bossun eşyası kendi kâğıdında'],
  // Belirli canavara bağlı, tabanda anlamı yok
  'battle/gemImzaCore.ts': [3, 'taş ejderha imzası'],
  'battle/gemTam2Core.ts': [2, 'taş ejderha hattı'],
  'battle/yoldas179Core.ts': [1, 'taş ejderha yoldaşı (canavar kaydı); kâğıtta anlamı yok'],
  'battle/possession.ts': [4, 'Ghost ele geçirmesi'],
  'battle/srdD3.ts': [1, 'efendi istisnası (Vampire)'],
  'battle/alarm.ts': [1, 'belirli canavar listesi'],
  'battle/binekMb2.ts': [1, 'eğitimli binek listesi'],
  'battle/wilds.ts': [1, 'bataklık cadısı'],
  'battle/paket/index.ts': [1, 'paketin kendi çağrı yaratığı (`pk:` kimliği); kâğıtta anlamı yok'],
  'battle/paket/p136.ts': [1, 'likantrop hedef'],
  // Yapay zekâ (PR2)
  'battle/ai.ts': [7, 'kâğıt dalı; canavar adaylarıyla tek havuz PR2'],
  'battle/ai/behaviors.ts': [1, 'saldırısı olan herkes zaten aday'],
  // Arayüz ve XP: boss kâğıt olarak görünür
  'app/durakSavasi.ts': [1, 'suya yerleşen yalnız yüzen canavar; kâğıt düşman hep karada (yalnizYuzer)'],
  'app/akinKosu.ts': [1, 'YOLDAS-DUDUK: çağrılan yoldaş (canavar kaydı) güçlü mü'],
  'app/yoldasSonuc.ts': [3, 'YOLDAS-DUDUK: çağrılan yoldaşın canavar kaydı düdüğe yazılır; kâğıt yoldaş olmaz'],
  'app/diceUnlock.ts': [1, 'zar teması: profil görseli'],
  'app/itemVariant.ts': [1, 'yenilen canavar varyantı'],
  'app/ejderAdlari.ts': [1, 'EJDER-ADLARI: eski kayıttaki taş ejderhanın adı; canavar kaydının kendi adı, kâğıt bossun adı kâğıdında'],
  'app/seruvenBattle.ts': [2, 'XP: profildeki CR'],
  'ui/audio/sound.tsx': [1, 'müzik kuralı'],
  'ui/PolymorphSecici.tsx': [1, 'BICIM-KALAN: sınır metni; canavarda CR, kâğıtta seviye (polymorphLimit ile aynı)'],
  'ui/bossIntroPlan.ts': [4, 'boss giriş videosu'],
  'ui/reasons.ts': [1, 'KUCUK-ARTIK-2: motorun ek verdiği yaratık adı mı (görünen ad); kâğıt bossun adı aynen'],
  'ui/gorunumDegisim.ts': [1, 'UNUTULANLAR-1 PR 2: kaydın kendi jetonunun ikinci hâli; kâğıt boss kendi portresiyle, tabanın görseline dönmez'],
};
const files = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.*', '!../**/fixtures/**', '!../sim/**', '!../preview/**'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('monsterId doğrudan okumaları', () => {
  it('her dosyanın sayısı kararla aynı', () => {
    const now: Record<string, number> = {};
    for (const [p, text] of Object.entries(files)) {
      const n = text.split('\n').filter((l) => /\.monsterId\b/.test(l)).length;
      if (n) now[p.startsWith('./') ? `battle/${p.slice(2)}` : p.replace('../', '')] = n;
    }
    expect(now).toEqual(Object.fromEntries(Object.entries(KARAR).map(([k, [n]]) => [k, n])));
  });
});
