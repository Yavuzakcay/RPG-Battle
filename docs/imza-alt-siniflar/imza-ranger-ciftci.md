# Cuggul Korucusu / Cuggul Warden: Ranger imza alt sınıfı (eski Çiftçi; Görev KANCA-122, 2026-12-04)

Kimlik aynı: `imza_ciftci` (eski kayıt bozulmaz). Eski ad Çiftçi / Farmer kayıtta `eskiAd`. Kural sürümü 122'den beri bu tasarım;
121 ve altı savaş (eski kayıt, replay) eski Çiftçi mekaniğiyle (Hasat: Orakla; Savunma Sporu, Ağın Sezgisi, Ağla Bir yok).
Eski tasarım (v1.3) aşağıda "Eski tasarım" başlığında kayıt olarak durur.

## Kimlik
Mantar ağının (Cuggul) bekçisi: ağdan topladığı sporlarla dostlarını iyileştirir, düşmanlarını zehirler, köklerle bağlar; zehir
kanına işlemez, ağ üzerinden yere değeni sezer.

## Özellikler (TR / EN; sayılar `scripts/k50-imza-veri.py`)
DC: 8 + yeterlilik + WIS. Kaynak: Spor (`imzaUrun`, uzun dinlenmede yeterlilik bonusu kadar).

- **S3 · Ağ Bilgisi / Web Lore:** Doğa becerisinde uzmanlık (`ekBeceriler` + `ekUzmanlik`) ve Şifacı Takımı (hikâye).
- **S3 · Spor Kesesi / Spore Pouch** (bonus eylem, 1 spor):
  - *Şifa Sporu / Healing Spore:* 30 ft içinde bir dost ya da sen 1d4 + WIS iyileşir.
  - *Zehir Sporu / Poison Spore:* 30 ft içinde bir düşmana 1d4 zehir hasarı; sonraki turuna dek hızı yarı.
- **S7 · Savunma Sporu / Defensive Spores** (tepki, 1 spor): yakın dövüş isabetiyle hasar alınca saldıran CON kurtulması yapar;
  başaramazsa sonraki turunun sonuna dek Poisoned (`src/battle/imza122.ts`).
- **S7 · Spor Bulutu / Spore Cloud** (bonus eylem, 2 spor, turda bir):
  - *Şifa Bulutu:* 30 ft içindeki dostlar 2d6 + WIS iyileşir.
  - *Kök Sal / Take Root:* bitişik düşmanlar STR kurtulması; başaramayan sonraki turunun sonuna dek Restrained.
  - *Spor Saç / Spore Burst:* bitişik düşmanlar CON kurtulması: 2d6 zehir + 2 tur Poisoned; başarıda yarı hasar, durum yok.
- **S7 · Mantar Kanı / Fungal Blood:** zehir hasarına ve Poisoned durumuna bağışıklık.
- **S11 · Olgun Spor / Ripe Spores:** spor zarları 1d8; Şifa Sporu ayrıca 10 tur zehir direnci ve Poisoned kurtulmasında avantaj.
- **S11 · Ağın Sezgisi / Web Sense:** 30 ft Tremorsense (savaşçının duyuları; yer altındakini hedefleme ve yapay zekâ). Görev
  TEMIZLIK-DND (kural sürümü 137): ikiniz de yere değerken (irtifa ≤ 0) menzildeki gizlenmiş yaratığın yerini bilirsin
  (`src/battle/imza122.ts` `webSenseKnows`); 136 ve altında yalnız Tremorsense.
- **S15 · Ağla Bir / One with the Web** (eylem, uzun dinlenmede 1): 10 tur seninle yürüyen 15 ft aura; auradaki düşmanlar kendi
  turlarının başında CON kurtulması (başaramayan 2d6 zehir + 1 tur Poisoned; Cesaret bağışıklığı yok), dostlar (sen dahil) 1d8
  iyileşir (aura etkisi `heal`, `auraCore.ts`, 122+).

## Yapay zekâ
Bonus eylemler değerlendiricide (kuru çalıştırma puanı); Ağla Bir ipucu `aglaBir` (15 ft içinde 2+ düşman ya da bir düşman ve
yaralı dost; `src/battle/imzaAi.ts`). Savunma Sporu tepkisi önerisi: saldıran zaten zehirli ya da Poisoned'a bağışık değilse.

## Denge
Hunter ile 100 tohum × 4 senaryo, ±5 hedef: S3 %30,8 / %34,0 (−3,2), S7 %5,0 / %4,0 (+1,0; parti tabanda): aralıkta, ayar yok.
S11 −0,4, S15 +0,5: parti verisi 9'da bitiyor, sonuç güvenilmez. Tablo `harita/belgeler/DENGE.md` (KANCA-122).

---

## Eski tasarım (Çiftçi v1.3; 121 ve altı savaş)

## Çerçeve
- Ev kuralı: `houseRule("imza_ciftci")`, varsayılan KAPALI. Ad ve metin özgün; yalnız güç bütçesi SRD Ranger alt sınıfı (Hunter) ile kıyaslanır.
- Seçim 3. seviyede. Ranger alt sınıf seviyeleri 3 / 7 / 11 / 15 (Hunter düzeni); Çiftçi 3, 7 ve 11'de özellik verir, **15. seviyede özellik YOK** (kullanıcı kararı).
- **Savaşta ekin/tarla ekilmez** (kullanıcı kararı 2026-11-05): yeni yüzey ya da zemin mekaniği yok. Çiftçi ürünlerini dinlenmede hazırlar, savaşta hazır ürünü kullanır.
- Evren içi kaynak: toprağı işleyen, sürüsünü ve tarlasını korumak için silah kuşanmış köy halkı; her sınıf çiftçi olabilir. Yurt kullanılmaz (yurt ırka bağlı); her ırktan Ranger seçebilir. İsteğe bağlı yer bağı: Yeşil Höyük (tarım geleneği).

## Kimlik
Tarlayı koruyan çiftçi: dinlenirken ürününü hazırlar (başak ve mantar), savaşta dostunu besler ya da düşmanına zehirli mantar fırlatır; mantarlarla çalıştığı için zehire bağışıktır.

## Özellikler (TR / EN; sayılar JSON parametresi)
DC: 8 + yeterlilik + WIS.

- **S3 · Çiftlik Bilgisi / Farm Lore:** Hayvan Bakımı ya da Doğa'da ustalık (birini seç) ve Şifacı Takımı (Herbalism Kit) yeterliliği.
- **S3 · Erzak / Provisions:** Her uzun dinlenmede yeterlilik bonusu kadar **Ürün** hazırlarsın (Başak ya da Mantar, istediğin dağılımda; kullanılmayanlar sonraki uzun dinlenmeye kadar kalır). Bir Ürünü bonus eylemle kullanırsın:
  - *Başak / Grain:* 30 ft içindeki bir dost (ya da sen) 1d4 + WIS modifiyesi can kazanır.
  - *Mantar / Fungus:* 30 ft içindeki bir düşmana mantar fırlatırsın: 1d4 zehir hasarı alır ve bir sonraki turuna kadar hızı yarıya iner.
- **S7 · Hasat / Harvest** (bonus eylem; iki Ürün harcar; tur başına bir kez): Üç seçenekten biri:
  - **Besle:** 30 ft içindeki tüm dostlar 2d6 + WIS can kazanır.
  - **Orakla:** bitişik tüm düşmanlar kesici hasar (2d6 + WIS) alır (DEX kurtulmasıyla yarıya iner).
  - **Spor Saç:** bitişik tüm düşmanlar CON kurtulması atar; kaybedenler 2d6 zehir hasarı alır ve 2 tur Poisoned olur (başarıda yarı hasar). En az bir harcanan Ürün Mantar olmalı.
- **S7 · Mantar Tutkunu / Spore-Hardened:** Zehir hasarına ve Poisoned durumuna bağışıksın.
- **S11 · Bereket / Bounty:** Başak Ürünü yiyen dost 10 tur zehir hasarına dirençli olur ve Poisoned kurtulmalarında avantaj kazanır. Başak iyileştirmesi 1d4 yerine 1d8, Mantar hasarı 1d4 yerine 1d8 olur.

## Oyuncuya görünen metin (sade)
- **Çiftlik Bilgisi (3):** Hayvan Bakımı ya da Doğa'da ustalık (birini seç) ve Şifacı Takımı.
- **Erzak (3):** Dinlenirken ürün hazırlarsın: başak dostunu iyileştirir, mantar düşmanını zehirler ve yavaşlatır.
- **Hasat (7):** İki ürünü birden harca: yakındaki dostları iyileştirir, yanındaki düşmanları oraklarsın ya da mantar sporlarını saçıp zehirlersin.
- **Mantar Tutkunu (7):** Zehirden etkilenmezsin.
- **Bereket (11):** Ürünlerin daha güçlüdür; başağı yiyen dostların bir süre zehire karşı dirençli olur.

## Motor ihtiyaçları
- Kaynak: karakter başı "Ürün" sayacı (tür ayrımı: Başak/Mantar), uzun dinlenmede PB kadar hazırlanır. Yeni yüzey/zemin YOK.
- Başak: bonus eylem, tek hedefli iyileştirme (30 ft); Mantar: bonus eylem, tek hedefli zehir hasarı + hız yarıya inme (bir sonraki tura kadar).
- Hasat: iki Ürün harcayan seçenekli bonus eylem (alan iyileştirme, bitişik düşmanlara kesici hasar, bitişik düşmanlara zehir + Poisoned). Spor Saç en az bir Mantar ister.
- Zehir hasarı türü ve Poisoned durumu mevcut; S7'de Ranger'a bağışıklık, S11'de başak yiyen dosta 10 tur direnç + kurtulma avantajı.
- Alt sınıf seçilince sınıf özellikleri değişmez (yalnız ekleme).

## Denge
Hunter ile 100 tohum karşılaştırma, ±5 puan (S3/S7/S11). Riskler: Ürün sayısı PB ile (2–6) sınırlı, iyileştirme düşük; zayıfsa Ürün sayısı ya da zar artırılır. Hasat tur başına bir kez ve iki Ürün harcadığı için kaynak gerilimi var. Zehir bağışıklığı 7. seviyede sık görülen zehirli düşmanlarda (örümcek, yılan) ayrıca ölçülür.

## Açık sorular
1. İsteğe bağlı yer bağı: Yeşil Höyük kalsın mı?
2. Sanat: simge (başak/mantar) ve renk; ilk sürümde mevcut Ranger jetonu yeter.
