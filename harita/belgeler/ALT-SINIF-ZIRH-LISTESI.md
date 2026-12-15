# ALT SINIF ZIRH LİSTESİ: L6 ve L7 zırh/cüppe ikonları için alt sınıf listesi

Görev ALT-SINIF-ZIRH-LISTESI (yalnız belge; kod, veri, kural ve kayıt sürümü aynı). Tarih: 2026-12-15.

Amaç: zırh/cüppe eşya ikonlarının L6 ve L7 evreleri alt sınıfa özel çizilecek. Bu belge hangi alt sınıfın çizileceğini,
hangisinin sınıfın ortak ikonunu kullanacağını ve hangisinin hiç çizilmeyeceğini sayar.

## Özet: üç sayı

| | Sayı | Açıklama |
|---|---:|---|
| Oyunda seçilebilir alt sınıf | **121** | 108 dış paket (`icerik/ek-*.json`) + 12 imza (`data/imza.json`) + Karadul (`data/karadul.json`) |
| Sabit görünümlü (hariç) | 13 | Yalnız yan alt sınıf; oyuncunun zırhını/görünümünü değiştirmez, ikon çizilmez |
| **(a) Seçilebilir ana alt sınıf** | **108** | 121 − 13 |
| **(b) Yoldaşların kullandığı** | **22** | L6–L7'de sınıfın ortak ikonu; ayrı çizilmez |
| **(c) Hazır görseli olan** | **1** | Paladin Asi (Yemin Bozan): Hex'in Paladin Zırhı (aşağıda) |
| **(d) Kalan: L6–L7 çizilecek** | **85** | 108 − 22 − 1 = 85 alt sınıf × 2 evre = **170 ikon**, 4'lü sayfayla **22 sayfa** |

İki "öneri yoldaş" (görevde koşullu yazılan, veride yoldaş kaydı olmayan) 85'in içinde sayıldı: **Yaşam Manastırı** (geyik
Cleric önerisi) ve **İbliskıran** (Ranger). İkisi de yoldaş kabul edilirse (b) 24, (d) **83** (166 ikon, 21 sayfa) olur.

Sınıfın ortak ikonu ayrıca gerekir: 12 sınıf × L6 + L7 = 24 ikon (4 sınıf/sayfa ile 3 sayfa). Bu 24 ikon yukarıdaki sayılara
girmez; yoldaş alt sınıfları bunu kullanır.

## Kaynak ve sayım notları

- **Görevdeki "SRD'nin 12'si + bizim 12 + 108 paket" düzeltmesi:** Görev AS2'den beri SRD'nin 12 alt sınıfı ayrı değil, 108
  paketin içinde (aynı kimlik, TR ad kullanıcının kitapçığından; `data/alt-sinif-gorunum.json` `varsayilan`). "Bizim" olanlar
  13: 12 imza alt sınıfı (11 eski imza + Dalgıç, KANCA-122) ve Karadul Çemberi. Toplam 108 + 13 = **121**; kodda
  `src/rules/subclasses.ts` `subclassesOf` = `classData.subclasses` (imza + Karadul) + dış paket. Barış Alanı listeden
  kaldırılmıştır (`kaldirilan`), sayılmadı.
- **Adlar** paket/veri kaydındaki görünen TR ve EN adlardır (Cleric "… Alanı" → "… Manastırı" kuralı veride zaten uygulanmış).
- **Tema özeti** paketin `role` alanından ve özellik adlarından (oyun kuralı değil, çizim yönlendirmesi) yazıldı.
- **Önerilen tema rengi ve malzeme/motif** bu belgenin önerisidir; veride karşılığı yok. Renk kodları başlangıç noktası,
  çizimde serbest. Yoldaş ve hariç satırlarında boş bırakıldı (çizilmez).
- **"Sabit görünümlü"** bilgisi oyun verisinde yok; görevdeki kullanıcı listesinden alındı.

## Hariç: sabit görünümlü 13 alt sınıf

Görevdeki listenin hepsi veride bulundu (kimlik eşleşmesi):

| Sınıf | Alt sınıf | Kimlik |
|---|---|---|
| Bard | Islık Koleji | `islik-koleji` |
| Monk | Ölümsüzlük Disiplini | `olumsuzluk-disiplini` |
| Sorcerer | Dunganga (imza) | `imza_dunganga` |
| Sorcerer | Ceren Ürperten | `ceren-urperten` |
| Sorcerer | Lanetli | `lanetli` |
| Sorcerer | Titan Kanı | `titan-kani` |
| Sorcerer | Otonom Evren | `otonom-evren` |
| Warlock | Muhterem | `muhterem` |
| Warlock | Gulyabani | `gulyabani` |
| Warlock | Hortlak | `hortlak` |
| Warlock | Ruhsar | `ruhsar` |
| Warlock | Cin | `cin` |
| Warlock | Melek | `melek` |

Sonuç: Sorcerer'ın 9 alt sınıfından 5'i, Warlock'un 11'inden 6'sı hariç; iki sınıfta çizilecek alt sınıf 3'er kalıyor.

### Pehlivan nedir?

**Pehlivan bir Fighter alt sınıfıdır** (`pehlivan`, EN "Wrestler", paket `icerik/ek-fighter.json`, rol "Dev Rünü / Büyüme").
Özellikleri: 3. seviye **Rün İşleme ve Titan Hâli** (eşyalara rün işler; bonus eylemle Large boyuta geçer, vuruşa +1d6), 7
**Taş Perde** (dosta vurulunca tepkiyle isabet zarını yeniden attırır), 10 **Koca Dev** (ek hasar 1d8, rün pasifleri
güçlenir), 18 **Başpehlivan** (Huge boyut, ek hasar 1d10). D&D'deki Rune Knight'ın karşılığı.

Oyunda kâğıt boss **Tarvok**'un yan alt sınıfıdır (Barbarian 14 Heybet Yolu + **Fighter 6 Pehlivan**, `data/kagit-dusmanlar.json`).
Görevdeki hariç listesinde olmadığı için **çizilecekler arasında sayıldı**; yalnız boyut büyüten bir dönüşümü olduğundan
(Titan Kanı gibi) "sabit görünümlü" sayılması istenirse (a) 107, (d) **84** olur. ⚠ Kullanıcı kararı.

## Yoldaşların kullandığı 22 alt sınıf

| Sınıf | Görevdeki ad | Veride | Kimlik | Not |
|---|---|---|---|---|
| Fighter | Gladyatör (Champion) | Gladyatör | `champion` | SRD kimliği |
| Fighter | Yeniçeri | Yeniçeri | `samuray` | eski ad Ronin/Samuray |
| Rogue | Suikastçı | **Sessiz Ecel** | `suikastci` | Veride TR ad farklı (EN "Silent Death") |
| Rogue | Taktisyen | Taktisyen | `taktisyen` | Arif Hitabet'in aday build'lerinde |
| Ranger | Cuggul Ranger'ı | Cuggul Korucusu | `imza_ciftci` | imza (eski Çiftçi) |
| Ranger | Dalgıç | Dalgıç | `imza_dalgic` | imza |
| Bard | Harp Koleji | Harp Koleji | `harp-koleji` | |
| Bard | Hatip Koleji | Hatip Koleji | `hatip-koleji` | Arif Hitabet (ARIF-BUILD: seçilen build A, saf Bard) |
| Cleric | Demirci Manastırı | Demirci Manastırı | `demirci-alani` | Hardal Demirdöğen'in sınıfı |
| Barbarian | Kutsal Hiddet Yolu | Kutsal Hiddet Yolu | `vahset-yolu` | Hardal'ın yan sınıfı (önerilen build Barbarian 12 / Cleric 8) |
| Monk | Diyojen Disiplini | Diyojen Disiplini | `ayyaslik-disiplini` | |
| Monk | Ejderha Disiplini | Ejderha Disiplini | `ejderha-disiplini` | |
| Monk | Sadelik Disiplini | Sadelik Disiplini | `warrior-of-the-open-hand` | SRD kimliği |
| Paladin | Hızır | Hızır Yemini | `imza_hizir` | imza |
| Wizard | Uzay Bükme Öğretisi | Uzay Bükme Öğretisi | `uzay-bukme-ogretisi` | |
| Wizard | Simya | Simya Öğretisi | `simya-ogretisi` | |
| Wizard | Hattat Öğretisi | Hattat Öğretisi | `hattat-ogretisi` | |
| Wizard → **Warlock** | Astrolog | Astrolog | `imza_astrolog` | ⚠ Görev Wizard altında yazmış; veride **Warlock** imza alt sınıfı. Warlock'ta sayıldı |
| Sorcerer | İlahi Kan | İlahi Kan | `ilahi-kan` | Hex'in yan alt sınıfı da |
| Druid | Toprak Çemberi | Toprak Çemberi | `circle-of-the-land` | SRD kimliği |
| Druid | Çürüyüş Çemberi | Çürüyüş Çemberi | `curuyus-cemberi` | |
| Warlock | Kraken (Kaptan Tentacle) | Kraken | `kraken` | |

### Oyun verisiyle çapraz kontrol ve farklar

- **Veride hikâye yoldaşı (NPC) kaydı yok.** Yoldaş listesi görevden alındı. Veride yoldaş olarak yalnız iki build belgesi ve
  fikstürü var; ikisi de listeyle tutuyor:
  - **Arif Hitabet** (`harita/belgeler/ARIF-BUILD.md`, `tests/fixtures/arif.json`): Bard / Hatip Koleji + Rogue / Taktisyen
    (seçilen build A: saf Bard Hatip; Taktisyen aday bölünmelerde).
  - **Hardal Demirdöğen** (`harita/belgeler/HARDAL-BUILD.md`, `tests/fixtures/hardal.json`): Cleric / Demirci Manastırı +
    Barbarian / Kutsal Hiddet Yolu.
- `data/jeton-figur.json` notundaki "47 yoldaş" yaratık/hayvan yoldaşı jetonlarıdır (füzyon, binek vb.), alt sınıflı karakter değil.
- **Suikastçı** veride "Sessiz Ecel" adıyla (`suikastci`).
- **Astrolog** Wizard değil Warlock (`imza_astrolog`, `class: warlock`).
- **"Yıldız Doğumlu" (Sorcerer) veride yok.** Hiçbir sınıfta bu adda alt sınıf yok; yakın adlar Monk "Yıldız Ruhu Disiplini"
  (`astral-disiplini`) ve Druid "Feza Çemberi" (`feza-cemberi`). Sayılmadı; hangisi kastedildiyse o yoldaş sayılır ve (d) 1 azalır.
- **Kelebek Bard:** veride kelebek temalı Bard alt sınıfı ya da yoldaşı yok (paketlerde "kelebek" geçmiyor). Sayılmadı.
- **Geyik Cleric:** veride geyik temalı Cleric yok; görevin önerisi **Yaşam Manastırı** (`life-domain`, "Yaşam Alanı"). Öneri
  yoldaş olarak işaretlendi, (d)'nin içinde.
- **İbliskıran:** veride bir **Ranger alt sınıfının adı** (`ibliskiran`, EN "Fiendbreaker", rol "Büyü Bozan Avcı"); bu adda
  bir yoldaş kaydı yok. "İbliskıran'ın alt sınıfı" İbliskıran'ın kendisi sayılırsa yoldaş olur; öneri yoldaş olarak
  işaretlendi, (d)'nin içinde.
- Hariç listesiyle yoldaş listesi kesişmiyor.

## Hazır görseli olan

- **Paladin Asi (Yemin Bozan / Oathbreaker):** veride ad **"Asi"** (`asi-yemin-bozan`, EN "Rebel", rol "Ölümsüz Efendisi").
  - **"Kırık Yeminliler" üç kademe zırhı (Ahid Bozan, İnfazcı, Kara Komutan) depoda yok:** ne `public/`, `data/`, `docs/`,
    `harita/` altında ne de git geçmişinde bu adlar geçiyor (`assets-ham/` depo dışı, bu ortamda yok). Biçimi (eşya ikonu
    mu, karakter mi) dosyalar görülmeden söylenemez; kullanıcının yerel dosyalarında olmalı.
  - **Depoda olan:** Hex'in Paladin Zırhı (`kaltakkirans-paladin-armor`, katalog BOSS#5, yadigâr, ağır, Plate tabanlı) üç
    dosya: `public/esya/kaltakkirans-paladin-armor.webp`, `…--acik.webp`, `…--hasarli.webp`. **Eşya ikonu biçiminde**
    (vücutsuz gövde parçası: göğüslük, omuzluklar, etek, kızıl pelerin; göğüste mücevher yuvaları). Hex'in kâğıdı Paladin
    11 / **Asi** + Warlock Kargışçı + Sorcerer İlahi Kan (`data/kagit-dusmanlar.json`), yani Asi'nin tematik zırhı. Ancak
    Hex'e özgü, 10 mühür taşlı bir yadigâr; alt sınıfın genel L6–L7'si olarak kullanılıp kullanılmayacağı ⚠ kullanıcı kararı.
  - Görev "hazır" dediği için (c)'de sayıldı. Asi de çizilecekse (d) 86.
- **Başka alt sınıf için hazır kıyafet görseli yok.** Taranan: `data/items-katalog.json` bütün zırh/kalkan/pelerin kayıtları
  (51 zırh, 12 kalkan, 11 pelerin; hepsinin `public/esya/` ikonu var) ve `data/alt-sinif-kapilari.json` kapı eşyaları. Hiçbir
  katalog zırhı bir alt sınıfa bağlı değil (alt sınıf adı geçen tek kayıt yok; sınıf adı geçenler Druid/Monk/Warlock/Wizard
  /Sorcerer genel). Kapı eşyalarından İzci'nin "Karanlık Pelerini" bir zırh/kıyafet ama ikonu yok. Karakter jetonları
  (`public/characters/`) görev gereği sayılmadı.
- Tematik yakın katalog zırhları (bağlı değil, yalnız esin için): Adanmışlık Plakası ↔ Sadakat Töresi, Cüce Örsü Şerit Zırhı ↔
  Demirci Manastırı, Spor Bekçisi Derisi ↔ Cuggul Korucusu, Örümcek İpeği Zırhı ↔ Karadul, Korsan Kaptanı Ceketi ↔ Kraken,
  Ruh Yenileyen Keşiş Yeleği ↔ Azizlik Disiplini, Dalga Anası Cübbesi ↔ Dalgıç.

## Sınıf başına dağılım

| Sınıf | Oyundaki alt sınıf | Sabit görünümlü (hariç) | (a) Ana alt sınıf | (b) Yoldaş | (c) Hazır görsel | (d) Kalan: L6–L7 çizilecek | Öneri yoldaş (d içinde) | Sayfa (4/sayfa, sınıf başına ayrı) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Barbarian | 9 | 0 | 9 | 1 | 0 | **8** | 0 | 2 |
| Bard | 9 | 1 | 8 | 2 | 0 | **6** | 0 | 2 |
| Cleric | 8 | 0 | 8 | 1 | 0 | **7** | 1 | 2 |
| Druid | 8 | 0 | 8 | 2 | 0 | **6** | 0 | 2 |
| Fighter | 11 | 0 | 11 | 2 | 0 | **9** | 0 | 3 |
| Monk | 11 | 1 | 10 | 3 | 0 | **7** | 0 | 2 |
| Paladin | 10 | 0 | 10 | 1 | 1 | **8** | 0 | 2 |
| Ranger | 10 | 0 | 10 | 2 | 0 | **8** | 1 | 2 |
| Rogue | 10 | 0 | 10 | 2 | 0 | **8** | 0 | 2 |
| Sorcerer | 9 | 5 | 4 | 1 | 0 | **3** | 0 | 1 |
| Warlock | 11 | 6 | 5 | 2 | 0 | **3** | 0 | 1 |
| Wizard | 15 | 0 | 15 | 3 | 0 | **12** | 0 | 3 |
| **Toplam** | **121** | **13** | **108** | **22** | **1** | **85** | **2** | **24** |


Sınıf başına ayrı sayfa açılırsa 24 sayfa gerekir (çoğu sayfada boş yer kalır); aşağıdaki plan sınıfları ardışık dizer ve
**22 sayfa** kullanır.

## Çizim planı

Sayfa başına 4 alt sınıf; her alt sınıf için L6 ve L7 yan yana (sayfa başına 8 ikon). Sıra: sınıf, sonra Türkçe ad; iki öneri
yoldaş en sona alındı, böylece ikisi yoldaş sayılırsa yalnız 22. sayfa düşer ve 21. sayfa 3 alt sınıfa iner.

| Sayfa | Alt sınıflar (her biri L6 + L7 yan yana) |
|---:|---|
| 1 | Barbarian: Berserker Yolu · Barbarian: Element Yolu · Barbarian: Geride Kalanın Yolu · Barbarian: Heybet Yolu |
| 2 | Barbarian: İlkelliğin Yolu · Barbarian: Kaos Yolu · Barbarian: Şaman Yolu · Barbarian: Varis Yolu |
| 3 | Bard: Ağıt Koleji · Bard: Akrobat Koleji · Bard: Arzu Koleji · Bard: Kadim Bilgi Koleji |
| 4 | Bard: Şair Koleji · Bard: Varoluş Koleji · Cleric: Aydın Manastırı · Cleric: Birlik Manastırı |
| 5 | Cleric: Fırtına Manastırı · Cleric: Mezar Manastırı · Cleric: Savaş Manastırı · Cleric: Yakamoz Manastırı |
| 6 | Druid: Anka Çemberi · Druid: Çağrı Çemberi · Druid: Element Çemberi · Druid: Feza Çemberi |
| 7 | Druid: Karadul Çemberi · Druid: Uyku Çemberi · Fighter: Çift Dikiş · Fighter: Hat Bekçisi |
| 8 | Fighter: Hissi Kablel · Fighter: Hokkabaz · Fighter: İmparator · Fighter: Ninja |
| 9 | Fighter: Pehlivan · Fighter: Sancaktar · Fighter: Şahin Gözlü · Monk: Azizlik Disiplini |
| 10 | Monk: Element Disiplini · Monk: Işık Disiplini · Monk: Karanlık Disiplini · Monk: Keskinlik Disiplini |
| 11 | Monk: Yaşlı Bilge Disiplini · Monk: Yıldız Ruhu Disiplini · Paladin: Antik Töresi · Paladin: Biat Töresi |
| 12 | Paladin: Fetih Töresi · Paladin: İntikam Töresi · Paladin: Kefaret Töresi · Paladin: Muhafız Töresi |
| 13 | Paladin: Sadakat Töresi · Paladin: Zafer Töresi · Ranger: Avare · Ranger: Avcı |
| 14 | Ranger: Çoban · Ranger: Ejder Muhafızı · Ranger: İzci · Ranger: Kovancı |
| 15 | Ranger: Seyyah · Rogue: Dedektif · Rogue: Hırsız · Rogue: İllüzyonist |
| 16 | Rogue: İnfazcı · Rogue: Kamufle · Rogue: Öncü · Rogue: Psişik Kirpi |
| 17 | Rogue: Silahşör · Sorcerer: Alevbaz · Sorcerer: Paratoner · Sorcerer: Pulkanat |
| 18 | Warlock: Kargışçı · Warlock: Paradoks · Warlock: Zebani · Wizard: Aldatma Öğretisi |
| 19 | Wizard: Anka Öğretisi · Wizard: Azap Öğretisi · Wizard: Diriltme Öğretisi · Wizard: Harita Öğretisi |
| 20 | Wizard: Harp Öğretisi · Wizard: Kehanet Öğretisi · Wizard: Keskin Ezgi Öğretisi · Wizard: Serap Öğretisi |
| 21 | Wizard: Sığınak Öğretisi · Wizard: Tezahür Öğretisi · Wizard: Zamanaltı Öğretisi · Cleric: Yaşam Manastırı *(öneri yoldaş)* |
| 22 | Ranger: İbliskıran *(öneri yoldaş)* |


Ek: sınıf ortak ikonları (yoldaş alt sınıfları için): 12 sınıf × L6 + L7 = 24 ikon, 3 sayfa (sayfa başına 4 sınıf).

## Bütün alt sınıflar (121)

Durum: **L6–L7 çizilecek** (85, ikisi "öneri yoldaş"), hazır görsel (1), sınıf ortak ikonu (22 yoldaş), hariç (13 sabit).

| Sınıf | Kimlik | TR ad | EN ad | Tema özeti | Önerilen tema rengi | Önerilen malzeme / motif | Yoldaş kullanıyor mu | Hazır zırh/kıyafet görseli | Sabit görünümlü mü | Durum |
|---|---|---|---|---|---|---|---|---|---|---|
| Barbarian | `path-of-the-berserker` | Berserker Yolu | Path of the Berserker | Öfkeyi kontrolsüz bir hiddete çevirir; misilleme ve korkutucu varlıkla cephenin önüne atılır. | Kan kırmızısı #8B1A1A | Kanlı kürk, çentikli deri, kemik tokalar, pençe izi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `element-yolu` | Element Yolu | Path of the Elements | Öfkesine doğanın elementlerini katar; element aurası, kalkanı ve alanıyla savaşır. | Fırtına turkuazı #2E8A8A | Dört element taşı, rüzgâr/ateş/su/toprak işlemeli bilezik ve omuzluk | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `imza_geride_kalan` | Geride Kalanın Yolu | Path of the Survivor | Yıpranmışlığından ve kayıplarından güç alan, öfkeyle ayakta kalan son kişi. | Kül grisi #5A5550 | Yamalı, onarılmış eski zırh, yas bezi, küllü kumaş | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `heybet-yolu` | Heybet Yolu | Path of Majesty | Dev cüssesi ve element rünüyle savaşır; düşmanları savurur ve fırlatır. | Granit grisi #7A7A72 + dev altını | Dev kemer tokası, kaba taş plakalar, rün oymaları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `ilkelligin-yolu` | İlkelliğin Yolu | Path of Primitiveness | Vicdanı eksik, canavarlaşan ilkel avcı; mutasyon ve av mevsimiyle güçlenir. | Bataklık yeşili #4F6B2A | Ham post, pul ve boynuz çıkıntıları, taşlaşmış pençe | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `kaos-yolu` | Kaos Yolu | Path of Chaos | Öfkesi rastgele büyü dalgalarıyla patlar; vertigo yayar, kaosa dizgin vurmaya çalışır. | Kaos moru #6A2C8C | Uyumsuz yamalar, çatlak kemik zar tılsımı, sarmal desen | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `saman-yolu` | Şaman Yolu | Path of the Shaman | Hayvan ruhlarıyla can, beden ve ruh bağı kuran şaman savaşçı. | Toprak kahvesi #6B4E2E + ruh mavisi | Totem tüyleri, hayvan dişi kolye, boyalı post | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `varis-yolu` | Varis Yolu | Path of the Heir | Atalarının nöbetini sürer; soy duvarıyla dostlarını korur, ata fısıltısıyla misilleme yapar (destek/tank). | Ata bronzu #8C6A3E | Örgülü deri, ata maskesi, soy rünü işli omuzluk | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Barbarian | `vahset-yolu` | Kutsal Hiddet Yolu | Path of Holy Fury | Kutsal gazap ve mukaddes narayla savaşan, dirilişe inanan kutsal savaşçı. | — | — | evet: Kutsal Hiddet Yolu; Hardal'ın yan sınıfı | hayır | hayır | sınıf ortak ikonu |
| Bard | `agit-koleji` | Ağıt Koleji | College of Lament | Yitik ruhları çağıran, ağıtla zombi mührü vuran ölüm ozanı. | Yas moru #3E2A4F | Kefen tülü, kopmuş pranga, kemik çan | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `akrobat-koleji` | Akrobat Koleji | College of the Acrobat | Kılıç raksı ve akrobatik siperle yakın düello yapan ozan. | Sirk kırmızısı #C0392B + altın | Dar kesim jile, şeritli kumaş, deri bilek kayışları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `arzu-koleji` | Arzu Koleji | College of Desire | İlham hâlesi ve sihirli dansla kitleyi büyüleyen cazibe ozanı. | Gül kızılı #B0306A | İpek, taç işlemeli yaka, dans kurdeleleri | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `college-of-lore` | Kadim Bilgi Koleji | College of Ancient Lore | Büyülü bilginin derinliklerine iner; kesici sözlerle düşmanı sarsar. | Mürekkep laciverti #2B3A67 | Parşömen şeritler, tüy kalem, kitap tokalı kemer | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `imza_sair` | Şair Koleji | College of Poets | Mısrasıyla dostunu kaldırır, hicviyle düşmanı sarsar. | Divan mavisi #1F4E79 + altın | Tezhipli kaftan, hokka ve kalem, hat motifi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `varolus-koleji` | Varoluş Koleji | College of Existence | Melodisiyle tezahür ve kukla yaratan yaratılış ozanı. | Filiz yeşili #6FA34A | Asma ve filiz işlemesi, kukla ipleri, nota yaprakları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Bard | `harp-koleji` | Harp Koleji | College of War | Hücum marşı ve savaş çığlığıyla cepheyi destekleyen zırhlı ozan. | — | — | evet: Harp Koleji | hayır | hayır | sınıf ortak ikonu |
| Bard | `hatip-koleji` | Hatip Koleji | College of the Orator | Yılan dili ve tahrikle düşmanın zarını bozan sosyal/zayıflatıcı ozan. | — | — | evet: Hatip Koleji; Arif Hitabet (ARIF-BUILD, seçilen A: saf Bard) | hayır | hayır | sınıf ortak ikonu |
| Bard | `islik-koleji` | Islık Koleji | College of the Whistle | Zihin yarığı ve gölge kılığıyla avlanan gölge ozanı. | — | — | hayır | hayır | evet | hariç (sabit) |
| Cleric | `aydin-alani` | Aydın Manastırı | Monastery of Illumination | Güneş ışığıyla kör eden, koruyucu hale taşıyan ışık rahibi. | Seher altını #E0A526 | Güneş kurslu göğüslük, parlak pirinç, ışın deseni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `imza_birlik` | Birlik Manastırı | Unity Monastery | Bağ kurup yükü paylaşan; ortak can havuzu ve ortak şifayla dostlarını bir arada tutar. | Ilık toprak turuncusu #C07A3B | İç içe halkalar, el ele motifi, örgü kuşak | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `firtina-alani` | Fırtına Manastırı | Monastery of the Storm | Şimşek ve kasırgayla iten, gökten darbe indiren fırtına rahibi. | Fırtına mavisi #2F5D8A | Bakır şimşek işlemesi, rüzgâr pelerini, gök madalyonu | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `mezar-alani` | Mezar Manastırı | Monastery of the Grave | Ölüm eşiğinin bekçisi; mezar damgası vurur, kritikleri iptal eder. | Kurşun grisi #4A4E52 | Mezar taşı oyması, kandil, kuru çiçek çelenk | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `savas-alani` | Savaş Manastırı | Monastery of War | Silahlı ruhban; isabetli vuruş ve cenk lütfuyla dövüşür. | Çelik + bordo #6E2230 | Zincir zırh üstü tabard, kılıç-kalkan arması | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `yakamoz-alani` | Yakamoz Manastırı | Monastery of Seaglow | Gecede yürüyen, karanlığı barınak yapan ve auralı şifa veren rahip. | Gece laciverti #1B2A4A + yakamoz camgöbeği | Deniz pırıltısı boncuklar, ay hilali, koyu ipek | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Cleric | `life-domain` | Yaşam Manastırı | Monastery of Life | Yaşamın müridi; yaraları sarar, yaşamı korur, yüce şifa dağıtır. | Şifa beyazı #E8E4D0 + yaprak yeşili | Keten cübbe, hayat ağacı nakışı, şifa otu keseleri | hayır (öneri: geyik Cleric için görevdeki Yaşam Alanı (Yaşam Manastırı) önerisi) | hayır | hayır | **L6–L7 çizilecek** (öneri yoldaş) |
| Cleric | `demirci-alani` | Demirci Manastırı | Monastery of the Smith | Örs mührü ve döküm ayiniyle ağır zırh ve silahı kutsayan demirci rahip. | — | — | evet: Demirci Manastırı; Hardal Demirdöğen (HARDAL-BUILD, tests/fixtures/hardal.json) | hayır | hayır | sınıf ortak ikonu |
| Druid | `anka-cemberi` | Anka Çemberi | Circle of the Phoenix | Alev ruhuyla yanar, közüyle iyileştirir, küllerinden doğar. | Anka turuncusu #D9541E | Kor tüyler, kül işlemesi, alev yaprak | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `cagri-cemberi` | Çağrı Çemberi | Circle of the Call | Ata totemi ve büyüyen sürüyle hayvan ruhları çağırır. | Orman yeşili #3F5E2A + kemik | Totem kolyeleri, sürü dişleri, boynuz taç | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `element-cemberi` | Element Çemberi | Circle of the Elements | Yırtıcı ve elemental kılıklara giren savaş/tank druidi. | Taş-toprak kahvesi #7A5230 | Kabuk ve taş plakalar, pençe izi, kristal | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `feza-cemberi` | Feza Çemberi | Circle of the Cosmos | Burç biçimlerine bürünür, yıldız falıyla uzaktan büyü yapar. | Kozmik lacivert #1C2250 + yıldız gümüşü | Takımyıldız nakışı, gümüş yıldız tokaları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `karadul-cemberi` | Karadul Çemberi | Circle of the Black Widow | Cazibeyle yaklaşır, örümcek biçimine girip zehirler (yalnız kadın karakter). | Siyah #1A1A1A + kan kırmızısı | Örümcek ipeği, kum saati işareti, ağ dantel | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `uyku-cemberi` | Uyku Çemberi | Circle of Sleep | Uyku merhemi ve mehtap sığınağıyla rüyalarda gezen, boyut geçen druid. | Mehtap lavantası #8A7FB8 | Ay ışığı tülü, uyku çiçeği, ot kesesi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Druid | `curuyus-cemberi` | Çürüyüş Çemberi | Circle of Decay | Küf tacı ve mantar zombileriyle spor fırtınası yayan çürüme druidi. | — | — | evet: Çürüyüş Çemberi | hayır | hayır | sınıf ortak ikonu |
| Druid | `circle-of-the-land` | Toprak Çemberi | Circle of the Land | Doğal dünyayla bağını kutlar; toprağın yardımı ve doğanın korumasıyla savaşır. | — | — | evet: Toprak Çemberi | hayır | hayır | sınıf ortak ikonu |
| Fighter | `cift-dikis` | Çift Dikiş | Double Stitch | Ayrı kontrol edilen gölge klonuyla çift sıradan dövüşür. | Gölge grisi #3A3F47 + gümüş dikiş | Çift dikiş izleri, ayna simetrisi, ikiz desen | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `capkin-kavalye` | Hat Bekçisi | Line Keeper | Alanı tutan, kalkan duvarıyla yolu kapatan nöbetçi (tank). | Nöbetçi çeliği #4A6278 + mavi | Kalın plaka, kule kalkan kayışı, damga mührü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `hissi-kablel` | Hissi Kablel | Premonition | Ruhsal kudret ve zihin siperiyle savaşan psiyonik dövüşçü. | Psiyonik mor #7B4FA0 | Kristal yuvalı alınlık, zihin dalgası deseni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `hokkabaz` | Hokkabaz | Trickster | Çelik ahit kurup kılıçla büyüyü birleştiren büyülü kılıç ustası. | Arkan mavisi #2E4A8C + çelik | Rünlü kın, büyü mühürlü bilezik | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `imza_imparator` | İmparator | Emperor | Taht varlığı ve fermanıyla dostlarını büyüten hükümdar (yalnız erkek karakter). | İmparatorluk moru #4B1E5A + altın | Taç, kürk yaka, ferman mührü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `ninja` | Ninja | Ninja | Gölge hamleleri ve taktik manevralarla dövüşen. | Gece siyahı #22222A + koyu kırmızı | Sargı bezi, hafif lamel, yüz örtüsü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `pehlivan` | Pehlivan | Wrestler | Eşyalara rün işler; Titan Hâli'nde Large'a (18. seviyede Huge'a) büyüyüp vuruşa ek zar katar. | Güreş kahvesi #6B3E1F + rün mavisi | Kispet ve yağlı deri, rün oymalı kemer, taş perde | hayır | hayır | hayır (Titan Hâli ile büyür; görevin hariç listesinde yok) | **L6–L7 çizilecek** |
| Fighter | `sancaktar` | Sancaktar | Standard-Bearer | Sancak çağrısı ve hücum emriyle takımı yöneten komutan. | Sancak kırmızısı #A3201B + altın | Sancak taşıyıcı kayış, arma, nişan kordonu | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `sahin-gozlu` | Şahin Gözlü | Hawk-Eyed | Efsunlu ve yön değiştiren oklarla menzilden vuran büyülü okçu. | Şahin kahvesi #8A5A2B + altın | Tüy apolet, dolu sadak kayışı, göz motifi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Fighter | `champion` | Gladyatör | Gladiator | Arenada pişmiş, bedensel mükemmelliğin peşindeki dövüşçü. | — | — | evet: Gladyatör | hayır | hayır | sınıf ortak ikonu |
| Fighter | `samuray` | Yeniçeri | Janissary | Ocak askeri; tek atım, yaylım ve saf düzeniyle dövüşür. | — | — | evet: Yeniçeri | hayır | hayır | sınıf ortak ikonu |
| Monk | `azizlik-disiplini` | Azizlik Disiplini | Discipline of Sainthood | Dokunuşuyla şifa da zehir de veren tabip keşiş. | Şifa yeşili #3E8A5C + zehir moru | Tabip kesesi, ot deseni, iğne kemeri | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `element-disiplini` | Element Disiplini | Discipline of the Elements | Doğa gücü hamleleri, alev topu ve buz konisiyle element büken keşiş. | Ateş turuncusu #D35400 (dört element vurgusu) | Element işlemeli kuşak, dört taş | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `isik-disiplini` | Işık Disiplini | Discipline of Light | Güneş ışını, parıltı bombası ve ışık zırhıyla uzaktan vuran keşiş. | Güneş altını #F2C14E | Işın desenli kuşak, parlak sargılar | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `karanlik-disiplini` | Karanlık Disiplini | Discipline of Darkness | Karanlıkta sıçrayan, gölge kefene bürünen suikastçı keşiş. | Gölge siyahı #2A2238 + mor | Gölge kefen, yüz örtüsü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `keskinlik-disiplini` | Keskinlik Disiplini | Discipline of Sharpness | Kensei: usta silahlar ve büyülü çelikle kesen keşiş. | Bilenmiş çelik #8E9AA6 + lake kırmızısı | Lake plakalar, kılıç kını kuşağı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `imza_bilge` | Yaşlı Bilge Disiplini | Elder Sage Discipline | Gücü sabrından gelen yaşlı usta; zihin gücü ve son dersle öğretir. | Çay toprağı #8A7A5A | Eski keşiş cübbesi, tespih, asa motifi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `astral-disiplini` | Yıldız Ruhu Disiplini | Discipline of the Star Soul | Hayalet kollar ve ruh maskesiyle uzaktan vuran keşiş. | Astral mor-mavi #4C4C9A | Ruh maskesi, eterik kol bantları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Monk | `ayyaslik-disiplini` | Diyojen Disiplini | Discipline of Diogenes | Fıçı dansıyla eğilip bükülen, şansla kaçan sarhoş-filozof keşiş. | — | — | evet: Diyojen Disiplini | hayır | hayır | sınıf ortak ikonu |
| Monk | `ejderha-disiplini` | Ejderha Disiplini | Discipline of the Dragon | Ejder soluğu ve kanatlı sıçrayışla savaşan keşiş. | — | — | evet: Ejderha Disiplini | hayır | hayır | sınıf ortak ikonu |
| Monk | `warrior-of-the-open-hand` | Sadelik Disiplini | Discipline of Simplicity | Silahsız dövüş tekniklerinde ustalaşan, titreyen avuçla öldüren keşiş. | — | — | evet: Sadelik Disiplini | hayır | hayır | sınıf ortak ikonu |
| Monk | `olumsuzluk-disiplini` | Ölümsüzlük Disiplini | Discipline of Immortality | Soğuk dokunuş ve dehşet havasıyla can emen, ölüme direnen keşiş. | — | — | hayır | hayır | evet | hariç (sabit) |
| Paladin | `antik-yemin` | Antik Töresi | Ancient Code | Kök hışmı ve büyü direnci aurasıyla doğayı koruyan kadim savaşçı. | Yosun yeşili #4E6B2F + altın | Yaprak işli plaka, boynuzlu miğfer, kök deseni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `biat-yemini` | Biat Töresi | Code of Allegiance | Hükümdar kalkanı; sadakat aurasıyla korur. | Kraliyet mavisi #1F3A7A + altın | Arma kalkanı, taç amblemi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `fetih-yemini` | Fetih Töresi | Code of Conquest | Dehşet vuruşu ve korku aurasıyla kitle kontrol eden demir hükümdar. | Demir siyahı #3A3A3A + kor kırmızısı | Sivri omuzluk, dikenli plaka, zincir | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `intikam-yemini` | İntikam Töresi | Code of Retribution | Hedef ahdiyle peşini bırakmayan, kısas meleğine dönen avcı şövalye. | Koyu kızıl #6B0F1A + siyah | Ahit zinciri, kanat motifli miğfer | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `kefaret-yemini` | Kefaret Töresi | Code of Atonement | Sulh habercisi; kefaret siperi ve şifalı kalkanla yansıtır. | Kemik beyazı #DCD6C0 + zeytin yeşili | Zeytin dalı, beyaz kumaş, kalkan | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `muhafiz-yemini` | Muhafız Töresi | Code of the Guardian | Boyut karşıtı vuruşlarla kapıları bekleyen nöbetçi. | Teyakkuz turkuazı #2F7F7F + çelik | Boyut rünleri, kilit-kapı motifi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `oath-of-devotion` | Sadakat Töresi | Code of Loyalty | Adalet ve düzen ülkülerini savunan kutsal şövalye. | Gümüş #A9B8C9 + gök mavisi | Parlak plaka, kutsal hale, tabard | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `zafer-yemini` | Zafer Töresi | Code of Victory | Cesaret aşılayan darbe ve kahramanlık aurasıyla hızlı saldıran. | Zafer kırmızısı #B22222 + defne altını | Defne tacı, pelerin, madalyalar | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Paladin | `asi-yemin-bozan` | Asi | Rebel | Yeminini bozmuş, ölülere hükmeden ve kin aurası yayan şövalye. | Kurum siyahı #2B1A1A + bordo | Kararmış plaka, kırık mühür, kızıl pelerin | hayır | evet: Hex'in Paladin Zırhı: public/esya/kaltakkirans-paladin-armor.webp (+ --acik, --hasarli), eşya ikonu biçiminde (vücutsuz); "Kırık Yeminliler" üç kademe depoda yok | hayır | hazır görsel |
| Paladin | `imza_hizir` | Hızır Yemini | Oath of Hızır | Tam zamanında imdada yetişen, muhtaçları sezen yolcu. | — | — | evet: Hızır | hayır | hayır | sınıf ortak ikonu |
| Ranger | `avare` | Avare | Vagabond | Peri cazibesiyle zihin oynatan, pusta yürüyen gezgin. | Peri yeşili #6A8F4E + menekşe | Yaprak pelerin, peri tozu, çiçek | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `hunter` | Avcı | Hunter | Doğayı ve insanları yıkımdan koruyan klasik avcı. | Orman yeşili #3D5A2A + deri kahvesi | Kukuletalı pelerin, sadak, av izi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `coban` | Çoban | Shepherd | Sadık hayvan yoldaşıyla birlikte dövüşen çoban. | Yün beyazı #C9B99A + toprak | Yün pelerin, çoban değneği, kaval | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `ejder-muhafizi` | Ejder Muhafızı | Dragon Guardian | Yadigâr ejderha yoldaşına binen, titan süvarisine dönen avcı. | Ejder pulu yeşili #4F7A5A + bronz | Pullu deri, eyer kayışı, ejder dişi | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `ibliskiran` | İbliskıran | Fiendbreaker | Kan kokusu ve av lanetiyle iblis avlayan, büyü kesen avcı. | Koyu kızıl #5C1A1A + gümüş | Mühür yazılı sargı, gümüş kakma, boynuz trofe | hayır (öneri: "İbliskıran" veride bir Ranger alt sınıfının adı (yoldaş kaydı yok); yoldaş sayılırsa) | hayır | hayır | **L6–L7 çizilecek** (öneri yoldaş) |
| Ranger | `izci` | İzci | Scout | Karanlık görünmezliği ve pusuyla ıskalamaz atış yapan izci. | Gece yeşili #2B3A2B | Karanlık pelerini (kapı eşyası), kamuflaj | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `kovanci` | Kovancı | Beekeeper | Büyülü böcek sürüsünü yöneten, sürü formuna giren arıcı. | Bal sarısı #D4A017 + siyah | Petek dokulu deri, arı çizgisi, tül şapka | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `seyyah` | Seyyah | Wayfarer | Boyut sıçramasıyla ışınlanıp vuran gezgin. | Yol mavisi #3F4E8C + yarık moru | Pusula tokası, yarık desenli pelerin, heybe | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Ranger | `imza_ciftci` | Cuggul Korucusu | Cuggul Warden | Mantar ağının bekçisi: sporlarıyla iyileştirir, zehirler ve kök saldırır. | — | — | evet: Cuggul Ranger'ı | hayır | hayır | sınıf ortak ikonu |
| Ranger | `imza_dalgic` | Dalgıç | Diver | Derinlerin avcısı: zıpkın, halat ve ağla dövüşür. | — | — | evet: Dalgıç | hayır | hayır | sınıf ortak ikonu |
| Rogue | `dedektif` | Dedektif | Detective | Analitik dövüş ve keskin gözle teke tek çözen. | Tüvit kahvesi #6B5B45 | Büyüteç, not defteri, palto-pelerin | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `thief` | Hırsız | Thief | Klasik bir maceracı olarak hazine avlar; çevik eller, üst kat işi. | Koyu kahve #4A3424 + bakır | Çok cepli deri, maymuncuk takımı, ip | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `illuzyonist` | İllüzyonist | Illusionist | Görünmez el ve illüzyonla çalan, efsun çalan hırsız. | İllüzyon moru #8C4FA0 | Ayna parçaları, ipek eldiven, yanardöner kumaş | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `imza_infazci` | İnfazcı | Vigilante | Maskeli adaletle hüküm veren, peşini bırakmayan gizli avcı. | Siyah #1A1A1A + kan kırmızısı | Maske, hüküm mührü, kara pelerin | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `kamufle` | Kamufle | Camouflaged | Ruh kristali ve gölge ıslığıyla nekrotik vuran. | Ruh camgöbeği #1E3B3B + siyah | Ruh kristali tokası, gölge deseni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `kasif` | Öncü | Vanguard | Çevik sıyrılma ve üstün intikalle akın eden öncü. | Akıncı kumu #A08050 | Hafif deri, rüzgâr pelerini, kuşak bıçakları | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `psisik-hancerler-kirpi` | Psişik Kirpi | Psychic Hedgehog | Zihin bıçaklarıyla dövüşen, zihinsel sıçrayan hırsız. | Psişik pembe #A04F8C | Kirpi dikeni omuzluk, psişik bıçak kını | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `silahsor` | Silahşör | Duelist | Zarif dövüş ve akrobatik zarafetle düello yapan kılıç hocası. | Düello şarabı #722F37 + gümüş | Kolsuz yelek, kılıç askısı, dantel yaka | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Rogue | `suikastci` | Sessiz Ecel | Silent Death | Pusu vuruşu, zehir ustalığı ve kusursuz kimlikle tek darbede infaz. | — | — | evet: Suikastçı (veride TR ad "Sessiz Ecel") | hayır | hayır | sınıf ortak ikonu |
| Rogue | `taktisyen` | Taktisyen | Tactician | Uzaktan taktik ve gölge kalkanıyla dostu yönlendiren analist. | — | — | evet: Taktisyen; Arif Hitabet aday build'lerinde (tests/fixtures/arif.json) | hayır | hayır | sınıf ortak ikonu |
| Sorcerer | `alevbaz` | Alevbaz | Pyromancer | Termal basınç, kül zırhı ve süpernovayla aşırı ısınan ateş büyücüsü. | Kor turuncusu #E25822 | Kül zırhı plakaları, ısıyla kararmış metal, lav çatlağı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Sorcerer | `paratoner` | Paratoner | Lightning Rod | Rüzgâr fısıltısı ve yıldırım gazabıyla fırtına hükümdarı olan. | Elektrik mavisi #3A7BD5 | Bakır bobin, paratoner çubuğu, şimşek deseni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Sorcerer | `draconic-sorcery` | Pulkanat | Scalewing | Ejderhaların büyüsünü soluğunda taşır; pullanır, kanatlanır. | Ejder kırmızısı #7A2E1F (soy rengi) | Pul dokusu, kanat iskeleti, ejder gözü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Sorcerer | `ilahi-kan` | İlahi Kan | Divine Blood | Kanındaki ilahi kökenle şifa veren, melek kanatlı büyücü. | — | — | evet: İlahi Kan | hayır | hayır | sınıf ortak ikonu |
| Sorcerer | `ceren-urperten` | Ceren Ürperten | Gazelle Shiverer | Telepatik sezgi ve faz formuyla zihin büyücülüğü yapan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Sorcerer | `imza_dunganga` | Dunganga | Dunganga | Ninniyle uyutan, sepete atan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Sorcerer | `lanetli` | Lanetli | The Cursed | Gecenin gözleri ve kara köpekle gölgeden gölgeye geçen. | — | — | hayır | hayır | evet | hariç (sabit) |
| Sorcerer | `otonom-evren` | Otonom Evren | Autonomous Universe | Terazi ayarı ve düzen ordusuyla hasar kalkanı kuran nizam büyücüsü. | — | — | hayır | hayır | evet | hariç (sabit) |
| Sorcerer | `titan-kani` | Titan Kanı | Titan Blood | Tektonik yoğunluk ve monolit suretiyle sismik şok yayan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `kargisci` | Kargışçı | Curser | Kargış bağı ve zırh kıran lanetle kılıç sallayan lanetçi. | Lanet yeşili #2F4F2F + siyah | Lanet zinciri, kara bıçak, mühür | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Warlock | `paradoks` | Paradoks | Paradox | Kronolojik yankı ve gecikmeli darbeyle zamanı kıran. | Zaman bronzu #B08D57 + camgöbeği | Kum saati, çark dişlisi, kırık saat kadranı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Warlock | `fiend-patron` | Zebani | Hellwarden | İblis hamisiyle alt düzlemlerle anlaşma yapan; cehenneme fırlatır. | Cehennem kızılı #8B1E1E | Boynuz, kükürt mührü, kontrat parşömeni | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Warlock | `imza_astrolog` | Astrolog | Astrologer | Yıldızlardan yazgı okuyan, yazgıyı değiştiren. | — | — | evet: Astrolog (görev Wizard altında yazmış; veride Warlock) | hayır | hayır | sınıf ortak ikonu |
| Warlock | `kraken` | Kraken | Kraken | Kraken dokunacı, siper dokunacı ve girdap intikaliyle savaşan. | — | — | evet: Kraken (Kaptan Tentacle) | hayır | hayır | sınıf ortak ikonu |
| Warlock | `cin` | Cin | Djinn | Cin mührü ve dileklerle elementel uçan lamba büyücüsü. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `gulyabani` | Gulyabani | Ghoul | Korku kılığı ve kabir elleriyle nekrotik patlayan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `hortlak` | Hortlak | Revenant | Ölümün kendisi; yeniden doğan, kopmaz bedenli. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `melek` | Melek | Angel | Şifa pınarı ve ruhani ateşle küllerinden doğan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `muhterem` | Muhterem | The Venerable | Zihin köprüsü ve zihinsel itaatle kozmik dehşet saçan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Warlock | `ruhsar` | Ruhsar | Soul Like | Peri cazibesi ve pus firarıyla karabasan yayan. | — | — | hayır | hayır | evet | hariç (sabit) |
| Wizard | `aldatma-ogretisi` | Aldatma Öğretisi | Deception Doctrine | Büyüleyici nazar ve çift tılsımla zihin değiştiren büyücü. | Nazar mavisi #3A3A8C + mor | Nazar boncuğu, ikiz tılsım | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `anka-ogretisi` | Anka Öğretisi | Phoenix Doctrine | Kızıl odak ve küllerin şifasıyla döngüsel alev yakan. | Anka kızılı #D04A1A + altın | Tüy yaka, kül işlemesi, alev kanadı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `evoker` | Azap Öğretisi | Torment Doctrine | Patlayıcı element etkileri yaratır, büyüyü yontar ve aşırı yükler. | Patlama kızılı #C1440E | Yanık kenarlı cübbe, element rünleri | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `diriltme-ogretisi` | Diriltme Öğretisi | Resurrection Doctrine | Kara orak ve ölümsüz ordusuyla can emen nekromant. | Mezar yeşili #3B4A3A + kemik | Orak motifi, kemik süs, kefen | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `imza_harita` | Harita Öğretisi | Doctrine of the Map | Araziyi okuyup yeniden yazan, mevzi işaretleyen harita büyücüsü. | Parşömen sarısı #C8B07A + mürekkep | Harita parşömeni pelerin, pergel, mevzi işaretleri | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `harp-ogretisi` | Harp Öğretisi | War Doctrine | Taktiksel sapma ve kalıcı büyüyle savunan savaş büyücüsü. | Harp kızılı #7A2A2A + çelik | Askerî kesim cübbe, harita kılıfı, rütbe nişanı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `kehanet-ogretisi` | Kehanet Öğretisi | Prophecy Doctrine | Kader mührü ve önseziyle zarı yöneten kâhin. | Kehanet moru #5B3E8C | Göz motifi, zar tılsımı, yıldız haritası | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `kilic-sarkisi-ogretisi` | Keskin Ezgi Öğretisi | Keen Melody Doctrine | Keskin tını ve ezgiyle büyülü düello yapan. | Çelik gümüşü #7F8FA6 + mavi | Kın kuşağı, nota işlemeli manşet | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `serap-ogretisi` | Serap Öğretisi | Mirage Doctrine | Usta aldanış, sahte ben ve taktik duvarla kafa karıştıran. | Serap kumu #D8B470 + yanardöner | Titrek tül, ayna pullar | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `siginak-ogretisi` | Sığınak Öğretisi | Shelter Doctrine | Sihir zırhı ve sağlam siperle koruyan savunma büyücüsü. | Kalkan mavisi #4A78B5 | Muska, katmanlı cübbe, kalkan rünleri | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `tezahur-ogretisi` | Tezahür Öğretisi | Manifestation Doctrine | Çağrı hüneri ve kutupsal yer değişimiyle sadık hizmetkâr çağıran. | Çağrı turkuazı #2A8C82 | Çağrı çemberi nakışı, kutup sembolü | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `zamanalti-ogretisi` | Zamanaltı Öğretisi | Undertime Doctrine | Vakit kaydırma ve ani donuşla zamanı büken. | Buz camgöbeği #7FB8C9 + gümüş | Donmuş kum saati, saat kadranı | hayır | hayır | hayır | **L6–L7 çizilecek** |
| Wizard | `hattat-ogretisi` | Hattat Öğretisi | Calligrapher Doctrine | Canlı kitap ve baş kâtiplikle hasarı dönüştüren hattat. | — | — | evet: Hattat Öğretisi | hayır | hayır | sınıf ortak ikonu |
| Wizard | `simya-ogretisi` | Simya Öğretisi | Alchemy Doctrine | Eser dönüşümü ve felsefe taşıyla maddeyi değiştiren simyacı. | — | — | evet: Simya | hayır | hayır | sınıf ortak ikonu |
| Wizard | `uzay-bukme-ogretisi` | Uzay Bükme Öğretisi | Space-Bending Doctrine | Ağırlık ayarı ve yerçekimi itişiyle alan kontrol eden. | — | — | evet: Uzay Bükme Öğretisi | hayır | hayır | sınıf ortak ikonu |
