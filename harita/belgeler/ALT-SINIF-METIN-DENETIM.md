# Alt sınıf metin denetimi (ALT-SINIF-METIN-DENETIM)

Tarih: 2026-12-25. Yalnız rapor: veri, kod ve test değişmedi.

**Soru:** `icerik/ek-*.json`'daki 108 paket alt sınıfında `calisir` işaretli olup açıklamasındaki bir etkiyi yapmayan özellik hangileri?

**Sonuç:** 108 alt sınıf, 452 özellik okundu; 405 özellik `calisir`. Bunların **193** tanesinde metindeki en az bir etki yok (17 alt sınıf temiz).

| Var olan ilkelle tamamlanır mı? | Özellik |
|---|---|
| Evet: yalnız veri değişikliği | 83 |
| Kısmen: bir parçası yapılır, kalanı için yeni alan gerekir | 56 |
| Hayır: yeni ilkel ya da motor işi | 54 |

**Yapılanlar (Görev ALT-SINIF-VERI-1):** PR 1 (Barbarian, Bard, Cleric, Druid, Fighter; kural sürümü 195): 24 "Evet" satırının 22'si yapıldı (13'ünün sayılarını kullanıcı verdi, karta yazıldı), 2'si (Element Alanı, Kılıktan Kılığa) motor işi olarak bekliyor. PR 2 (Monk, Paladin, Ranger, Rogue; kural sürümü 196): 35 satırın 28'i yapıldı (13'ünün sayılarını kullanıcı onayladı, karta yazıldı; Ejder Soluğu'nun iki parçası eksik), 7'si "Küçük motor işi" başlığında bekliyor; ayrıca Kaos Yolu'nun Denge Arayışı ve Kaosa Dizgin'i tamamlandı. PR 3 (Sorcerer, Warlock, Wizard; kural sürümü 197): 24 satırın 22'si yapıldı (6'sının sayılarını kullanıcı onayladı, karta yazıldı; Vakit Kaydırma'nın düşman zarı ve Anka Kıyameti'nin gecikmeli dönüşü eksik), 2'si (Peri Cazibesi, Psişik Kalkan) "Küçük motor işi"nde. Durum satırın son sütununda ("Yapıldı" / "Bekliyor"); yukarıdaki sayılar denetim günündendir.

## Nasıl okunur

- Türkçe açıklama ile özelliğin ilkelleri (`ilkeller`, sürüm katmanları `s155`/`s156` dahil) ve SRD özelliklerinde `effect` karşılaştırıldı; kuşkulu yerlerde yorumlayıcı kodu okundu (`src/battle/paket/`). Üç bulgu motorda denendi ve doğrulandı (`karsiVurus`, Dolu Sadak, Sadakat Töresi Büyüleri); kalanı oyunda tek tek denenmedi. SRD mekaniğine bağlı satırlar (`effect`) motor koduyla ikinci kez karşılaştırıldı. "Evet" ilkel şemasında (`PAKET-ILKELLER.md`) alanın bulunduğunu söyler, dengeyi ölçmez.
- `kismi` ve `hikaye` işaretli özellikler listede yok: oyuncu eksikliği kartta zaten görüyor.
- Yalnız sayısı ya da sıklığı metinden biraz farklı olanlar (ör. d6 havuzu yerine sabit zar) ve metindeki koşulu aramadığı için **fazla** güçlü olanlar ayrı bir bulgu sayılmadı; ikincilerin listesi `PAKET-HATA-TARAMA.md`'de. Aynı satırda eksik bir etki de varsa koşul farkı yanına yazıldı.
- Büyüme maddeleri (Heybet Yolu, Pehlivan, Monolit Sureti, Titan Süvarisi, Büyüyen Ejderha) BOYUT-GERCEK-2'de (PR A), Elemental Kılık ve Cin'in lambası BOYUT-ALT-SINIF'ta (PR C) ele alınıyor; burada yalnız kalan parçaları sayıldı.

## Küçük motor işi (PR 2 ve PR 3'ten kalanlar; Görev KUCUK-MOTOR, üç PR)

Var olan ilkelle tam karşılanmayan satırlar ve gereken ek:

| Alt sınıf | Özellik | Gereken ek | Durum |
|---|---|---|---|
| Diyojen Disiplini | Fıçı Dansı | Flurry of Blows kullanılınca (isabet beklemeden) çalışan bir olay tetiği (`flurryYapinca`). | **yapıldı** (199) |
| Fetih Töresi | Korku Aurası | `aura` ilkeline hız etkisi (`etki: hizSifir`), `hedefDurum: Frightened` ile. | **yapıldı** (199) |
| Kefaret Töresi | Merhamet Elçisi | `yansit` için tepki harcamayan kip (`tepkiyle: false`). | **yapıldı** (199) |
| Avare | Peri Cazibesi | `beceriBonusu.miktar` alanının formül kabul etmesi (`$wis`) ve bütün CHA kontrollerini kapsaması. | **yapıldı** (199) |
| İllüzyonist | Efsunlu Baskın | `buyuDegisimi.kurtulmaDezavantaji` için "turun ilk büyüsü" sınırı (`turdaBir`). | **yapıldı** (199) |
| Asi | Ölülere Hükmet | `kontrolEt` ilkeline CR sınırı ve boss muafiyeti: hedefin CR'si paladin seviyesinden düşük olmalı; efsanevi yaratık ve boss'lara işlemez (öneri: WIS kurtarması, 1 dakika). | **yapıldı** (199) |
| Antik Töresi | Kök Hışmı (kovma) | Çok hedefli `durumUygula` için yaratık türü süzgeci (`yaratikTurleri: fey, fiend`); ikinci düğme aynı Channel Divinity hakkını harcar (30 ft, WIS, 1 dakika Frightened). | **yapıldı** (199) |
| Ejderha Disiplini | Ejder Soluğu (30 ft) | `alanKurtulma.boyFt` alanının seviye tablosu kabul etmesi (`{ "3": 20, "11": 30 }`). | **yapıldı** (199) |
| Ejderha Disiplini | Ejder Soluğu (element) | Düğmede hasar türü seçimi (beş element; nefes ve o turdaki vuruş için). | **yapıldı** (199) |
| Ruhsar, Gölge İrfanı | Peri Cazibesi ve Gölge İrfanı | Paketin `durumUygula` ilkelinde Charmed, büyüleyeni taşımalı (`charm: true`): büyülenen büyüleyene saldıramasın (aynı eksik Gölge İrfanı'nda da var). | **yapıldı** (198) |
| Muhterem | Psişik Kalkan | `iskalandim` tetiğine "aynı özelliğin tepkisiyle ıskaladıysa" koşulu. | **yapıldı** (198) |
| Zamanaltı Öğretisi | Vakit Kaydırma (düşman zarı) | `tepki` `zarTesti` için "başarılı zarı yeniden attır" etkisi (bugün yalnız başarısız saydırıyor). | **yapıldı** (198) |
| Anka Öğretisi | Anka Kıyameti (dönüş) | `olumdenDon` için gecikme alanı: 0 HP'de kal, sonraki turunun başında kalk. | **yapılmayacak** (kullanıcı kararı): bugünkü davranış kalır (0 HP'de infilak ve hemen %50 canla kalkma), kart onu anlatır |
| Paradoks, Gulyabani | Gecikmeli Darbe ve Korku Kılığı (büyü saldırısı) | Paketin isabet tetiği büyü komutundaki saldırı zarında da çalışmalı. Bugün dört Warlock büyüsü (Eldritch Blast, Chill Touch, Poison Spray, Vampiric Touch) adıyla bağlı; başka listeden gelen büyü saldırısı, hazırlanıp tepkiyle salınan büyü ve Vampiric Touch'ın yinelenen vuruşu mühür koymuyor. | **yapıldı** (198) |
| Paradoks | Gecikmeli Darbe (tek mühür) | `surekliHasar` için ortak kimlik (`id`): silahın ve her büyünün mührü ayrı ilkel olduğu için, hedefin turundan önce iki farklı yolla vurulursa (ör. fırsat saldırısı + Eldritch Blast) iki mühür birden patlar. | **yapıldı** (198) |
| Ruhsar | Kara Sayıklama (yeniden kurtarma) | `tekrarKurtulma` tek zarla `ekDurumlar`ı da bitirmeli (bugün üç durum için üç ayrı zar). | **yapıldı** (198) |
| Melek | Küllerinden Doğuş (körlüğün süresi) | `alanKurtulma.durumlar` için `hedefTurSonu` süresi (bugün sonraki turun, yani bütün sıranın sonu). | **yapıldı** (198) |
| Melek | Küllerinden Doğuş (sıklık) | `olumdenDon` kaynak harcasa da savaşta bir kez (`savastaBir`; kullanıcı kararı). | **yapıldı** (198) |
| Aydınlık Alanı, İzci, Muhterem | Kör Eden Parıltı, Koruyucu Hale, Karanlık Geçiş, Psişik Kalkan | Kesin ıska yerine gerçek dezavantaj, zar atılmadan önce (`tepki` `hedefAlindi` + `dezavantaj`). | **yapıldı** (198) |
| Element Yolu | Element Alanı (Deniz) | Şimşek yiyen düşman CON atamazsa 1 tur Paralyzed. | **yapıldı** (202) |
| Element Çemberi | Kılıktan Kılığa | Bonus eylemle 1 dakika su altı nefesi ya da +1 AC; biçimdeyken hak harcamadan bilinen başka Beast biçimine geçiş (Wild Shape seçicisiyle). | **yapıldı** (202) |
| Pehlivan | Taş Perde | İsabeti kesin ıskaya çevirmek yerine düşmanın isabet zarı yeniden atılır, yeni zar geçerli (`tepki.etki: yenidenAttir`; 30 ft). | **yapıldı** (199) |
| Kargışçı | Zırh Kıran Lanet | Yalnız senin lanetlediğin saldırganda (`lanetledim`: Hex, Bestow Curse, Sonsuz Lanet) ve d6'da 4+ ile (`zarEsik`). | **yapıldı** (199) |
| Keskin Ezgi Öğretisi | Siper Ezgisi | Hasar alınca tepkiyle bir büyü yuvası harcanır, hasar yuva seviyesi × 5 azalır (`yuvaKalkani`). | **yapıldı** (199) |
| Paradoks | Kader Saptırma | Vuruş o an işlemez; hasarı sonraki turunun sonunda, vurulduğun karede durana gelir, kare boşsa boşa gider. | **yapıldı** (202) |
| Kargışçı | Kargış Bağı ve Kargış Gölgesi | "Lanetle" düğmesi (bonus eylem, 30 ft, 1 dakika, uzun dinlenmede yeterlilik bonusu kadar); 19–20 kritik ve ruh çağırma yalnız senin lanetlediğinde (Lanetle, Hex, Bestow Curse). Sonsuz Lanet: bedelsiz düğme kalktı, lanetli ölünce tepkiyle, hak harcamadan, kalan süresiyle 30 ft içindeki başka düşmana. | **yapıldı** (202) |

Yapay zekâ (kart etkisi değil, karar kodu; kullanıcı listesi; PR 3):

- Psişik Kirpi 17 hep Zihin Bıçağı atmasın, görünmezliğini de kullansın (denemede tur başına hasar yaklaşık 34 → 14). **Yapıldı (202).**
- Kılıçlı keşiş (Usta Silahlar) bonus eylemini ok bonusuna harcamasın. **Yapıldı (202).**

Kullanıcı kararı (2026-12-25): üç PR, her biri tek kural sürümü. Güçlenen ve zayıflayan alt sınıflar `DENGE.md` "KUCUK-MOTOR" notunda; ölçüm sonra.

## PR 3: sayıları kullanıcının onayladığı satırlar (yapıldı)

| Alt sınıf | Özellik | Onaylanan değer |
|---|---|---|
| Ruhsar 14 | Kara Sayıklama | Eylem, 60 ft, tek WIS kurtarması: Restrained + Blinded + Frightened, 1 dakika; hedef her tur sonunda yeniden kurtarma atar; uzun dinlenmede bir |
| Melek 14 | Küllerinden Doğuş | 30 ft, CON kurtarması yarı; başarısızsa hedefin sonraki turunun sonuna dek Blinded |
| Gulyabani 1 | Korku Kılığı (korkutma) | Kılıktayken turda bir vuruşta WIS kurtarması, hedefin sonraki turunun sonuna dek Frightened |
| Gulyabani 10 | Nekrotik Patlama | 30 ft, 2d10 + CHA Necrotic, CON kurtarması yarı, savaşta bir |
| Aldatma Öğretisi 2 | Büyüleyici Nazar | 5 ft, hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek; uzun dinlenmede yeterlilik bonusu kadar |
| Zamanaltı Öğretisi 6 | Ani Donuş | Hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek; uzun dinlenmede yeterlilik bonusu kadar |
| Paradoks 6 | Gecikmeli Darbe | Silah ve büyü saldırısında (Eldritch Blast dahil); hedef başına tek mühür, ikinci isabet hasarı artırmaz |

Kontrol güçlerinde boss koruması: hepsi kurtarmalı (Legendary Resistance ve durum bağışıklığı işler) ve hakları sınırlı; ilkellerde CR süzgeci yok.

## Birden çok yerde görülen kalıplar

1. **`karsiVurus` metindeki hasarı vermiyor.** İlkel, SRD Retaliation gibi saldırana bir silah saldırısı yaptırıyor; `miktar` hiç okunmuyor ve saldıran 5 ft'ten uzaktaysa bir şey olmuyor. Kasırga Bozgunu, Işık Zırhı, Yenilmez Azap, Kasırga Öfkesi, Basınç Boşalımı ve Yansıyan Hınç bundan etkileniyor. Beşi veriyle düzelir: `hasar` + `yakinVuruldum` + `olaydaki`.
2. **Zırh ve silah yetkinliği metinde kalmış.** Fırtına, Yakamoz ve Savaş manastırları ile Kargışçı ağır/orta zırh ya da harp silahı diyor, veride yok. `yetkinlik` ilkeli var ve yalnız Harp Koleji kullanıyor.
3. **Koniler daire olarak uygulanıyor.** Buz Konisi, Ejder Soluğu ve Yadigar Nefesi çevrendeki daireye, Yakıcı Alev yalnız bitişiklere vuruyor. `alanKurtulma` koni çiziyor.
4. **Totem ya da biçim seçimi yok.** Şaman Yolu, Çağrı Çemberi ve Feza Çemberi'nde üç seçenekten yalnız biri işliyor.
5. **0 canda patlama var ama kullanılmıyor.** `olumdenDon.patlama` Nekrotik Patlama, iki Küllerden Doğuş ve Anka Kıyameti'ni tamamlar.
6. **"Dostlara da" kısmı düşmüş.** Hız, inisiyatif, uçuş ve ışınlanma ilkellerinin çoğu yalnız sahibine uygulanıyor.

## Bulgular

### Barbarian (15)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Varis Yolu (`varis-yolu`) | 3 | Soy Nöbeti (`ruhani-korucu`) | İşaretlinin dostuna verdiği hasar yarıya inmiyor; dezavantaj yalnız başkasına saldırırken değil, bütün saldırılarında | **Kısmen.** Dezavantaj: `meydanOkuma` (`vurulan`). Hasarın yarılanması için ilkel yok |
| Varis Yolu (`varis-yolu`) | 14 | Yansıyan Hınç (`celik-ayna`) | Ruh Kalkanı'nın engellediği kadar Force hasarı yok; yerine kalkandan bağımsız bir silah saldırısı var (`karsiVurus`) | **Kısmen.** Sabit Force hasarı `hasar` + `yakinVuruldum` + `olaydaki`; engellenen miktara bağlanamaz |
| Element Yolu (`element-yolu`) | 6 | Element Ruhu (`element-ruhu`) | Deniz: sualtı nefesi yok | **Hayır.** Su soluma ilkeli yok |
| Element Yolu (`element-yolu`) | 14 | Element Alanı (`element-alani`) | Deniz: şimşek yiyen düşmanın CON kurtarması ve Paralyzed yok | **Evet.** `durumUygula` + `hasarVerince` (`olayTurleri: lightning`), `kosul: harita:deniz`. **Bekliyor (195):** "Evet" değilmiş: alt sınıfın tek şimşeği kendi aurası, aura hasarı bu tetiği çalıştırmıyor; aura durumunun da süresi yok **Yapıldı (202):** auranın Şimşek hasarı, CON (DC 8 + yeterlilik + CON), kendi sonraki turunun başına dek Paralyzed |
| Kaos Yolu (`kaos-yolu`) | 3 | Vertigo (`vertigo`) | d8 tablosu yok: ışınlanma, kör edici ışık ve +1 AC hiç gelmiyor, her zaman patlama | **Evet.** `vertigo` (tam bu özellik için yazılmış; aynı alt sınıfın iki `kismi` özelliği de `vertigoKontrol` ile tamamlanır). **Yapıldı (195):** d8 tablosu: patlama (10 ft, 1d8 Force, DEX yarı), ışınlanma 30 ft, ışık (10 ft, CON ya da 1 tur Blinded), öfke boyunca +1 AC. **Yapıldı (196):** Denge Arayışı (hasar alınca tepkiyle yeniden) ve Kaosa Dizgin (iki zar, seçim) `vertigoKontrol` ile |
| Kaos Yolu (`kaos-yolu`) | 6 | Sırt Sıvazlama (`sirt-sivazlama`) | Dostun harcanmış 1–3. seviye yuvası dolmuyor | **Hayır.** `yuvaGeriKazan` yalnız sahibine |
| Şaman Yolu (`saman-yolu`) | 3 | Can Bağı (`yasamsal-uyum`) | Kartal (bonus eylemle koşu/kaçış) ve Kurt (dostlara avantaj) yok, hep Ayı | **Kısmen.** Kartal `hiz` (`firsatYok`), Kurt `zarEtkisi` (`dostlar`); totem seçimi için alan yok |
| Şaman Yolu (`saman-yolu`) | 14 | Ruh Bağı (`zihinsel-uyum`) | Ayı (dezavantaj) ve Kurt (yere serme) yok, hep Kartal | **Kısmen.** `meydanOkuma`, `durumUygula` (`Prone`); totem seçimi için alan yok |
| İlkelliğin Yolu (`ilkelligin-yolu`) | 3 | Eksik Vicdan (`eksik-vicdan`) | Yarı canda iyileşme, Pençe'nin ek vuruşu ve Kuyruk'un tepkiyle d8 AC'si yok | **Evet.** `iyilestirme` (`isabet`, `yarimCanAlti`), `ekSaldiri.silah`, `tepki` `acBonusu`. **Yapıldı (195):** Isırık turda bir 1d8 iyileştirir, Pençe bonus eylemle 1d6, Kuyruk tepkiyle +4 AC |
| İlkelliğin Yolu (`ilkelligin-yolu`) | 6 | Vahşi Doğa (`vahsi-doga`) | Tırmanma ve yüzme hızı yok | **Hayır.** `hiz` yalnız yürüme hızını değiştiriyor |
| İlkelliğin Yolu (`ilkelligin-yolu`) | 10 | Panik Atak (`endemik-ofke`) | Hedefin kendi dostuna saldırması yok, yalnız hasar | **Kısmen.** `kontrolEt` (1 tur) ya da `zarEtkisi.cilginlik`; "ya o ya bu" seçimi yok |
| İlkelliğin Yolu (`ilkelligin-yolu`) | 14 | Av Mevsimi (`av-partisi`) | Dostlara +1d6 hasar ve katılan dost başına sana +5 geçici can yok; yalnız dostlara 5 geçici can | **Hayır.** Dostun hasarına zar ekleyen, dost sayan ilkel yok |
| Kutsal Hiddet Yolu (`vahset-yolu`) | 14 | Kelle Koltukta Asker (`kelle-koltukta-asker`) | Öfke sürdükçe 0 canda ayakta kalıp ölüm zarı atarak savaşma yok; savaşta bir kez 1 canla kalkılıyor | **Hayır.** 0 canda savaşma ilkeli yok |
| Heybet Yolu (`heybet-yolu`) | 3 | Ulu'sal Paranoya (`ulu-sal-paranoya`) | +1d6 hasar element türünde değil, silahın türünde | **Hayır.** `boyut` ilkelinde hasar türü alanı yok |
| Heybet Yolu (`heybet-yolu`) | 10 | Dev Savuruşu (`guclu-puskurtme`) | Engele çarpınca 2d6 hasar ya da yere serme yok (genel çarpma kuralı ayrı anahtar) | **Kısmen.** Yere serme `zorlaHareket.sonrasi`; çarpmaya bağlı 2d6 yok |

### Bard (13)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Varoluş Koleji (`varolus-koleji`) | 3 | Filiz Ezgisi ve Tezahür (`potansiyel-ezgi-tezahur`) | İlham alan dostun Güç patlaması yok, hep geçici can | **Evet.** `hasar` (`bardicInspiration` kaynağıyla ikinci düğme). **Yapıldı (195):** eylemle 30 ft içinde 5 ft patlama, yalnız düşmanlar, 1d6 + CHA Force, CON yarı, 1 ilham |
| Varoluş Koleji (`varolus-koleji`) | 6 | Melodi Muhafızı (`melodi-muhafizi`) | Kukla itmiyor ve yavaşlatmıyor, yalnız hasar veriyor | **Evet.** Yaratığın saldırısında `ek` alanı. **Yapıldı (195):** vuruşu 5 ft iter (en çok Large), hız −10 ft (kuklanın sonraki tur başına dek) |
| Varoluş Koleji (`varolus-koleji`) | 10 | Müzikal Uyum (`muzikal-uyum`) | Aura kukladan değil Bard'dan yayılıyor, kukla yokken de çalışıyor | **Hayır.** `aura` yalnız sahibine bağlı |
| Varoluş Koleji (`varolus-koleji`) | 14 | Yaratılışın Şakırtısı (`yaratilisin-sakirtisi`) | Aynı anda 2 kukla çağırma yok, yalnız +10 geçici can | **Evet.** `cagir` (`sayi: 2`). **Yapıldı (195):** tek kullanımla iki kukla |
| Hatip Koleji (`hatip-koleji`) | 3 | Yılan Dilli ve Laf Cambazı (`yilan-dilli-laf-cambazi`) | İkna ve Kandırmada 9 ve altının 10 sayılması yok | **Kısmen.** `d20AltSinir` bütün kontrollere; beceriye daraltılamıyor |
| Hatip Koleji (`hatip-koleji`) | 10 | Ağır Tahrik (`agir-tahrik`) | Tepkiyle değil önceden bonus eylemle; düşmanın büyü DC'sini düşürme yok | **Hayır.** Saldırı anında zar düşüren tepki ve DC cezası yok |
| Hatip Koleji (`hatip-koleji`) | 14 | Mutlak Hitabet (`mutlak-hitabet`) | 1 tur boyunca bütün dostların bütün başarısızlıkları değil, tepkiyle tek bir zar dönüyor | **Hayır.** Tepkisiz, süreli toplu başarı yok |
| Arzu Koleji (`arzu-koleji`) | 3 | İlham Hâlesi ve Sihirli Dans (`ilham-pelerini-buyuleyici-dans`) | Dostların fırsat saldırısı yemeden kaçması ve dinleyeni büyüleme yok | **Kısmen.** Büyüleme `durumUygula` (`Charmed`); `hiz.firsatYok` yalnız kendine |
| Arzu Koleji (`arzu-koleji`) | 6 | Hükümdar Havası (`hasmet-pelerini`) | Command büyüsü yok, yerine WIS kurtarmalı Prone | **Kısmen.** `buyuVer` Command'ı slotsuz verir ama bonus eylemle yaptırmaz |
| Ağıt Koleji (`agit-koleji`) | 10 | Prangası Kopanlar (`prangasi-kopanlar`) | Zombinin hızı 15 ft'te kalıyor | **Hayır.** `cagirGuclendir`'de hız yok |
| Akrobat Koleji (`akrobat-koleji`) | 3 | Kılıç Raksı (`kilic-gosterisi`) | İlham harcayıp AC, itme ya da çift kesik seçme yok; yalnız +10 ft hız | **Evet.** `zarEtkisi`, `zorlaHareket`, `ekSaldiri` (üçü de `bardicInspiration` ile). **Yapıldı (195):** her biri 1 ilham: +2 AC, 5 ft itme, Çift Kesik (bir saldırının yerine, +1d8) |
| Akrobat Koleji (`akrobat-koleji`) | 14 | Zirve Raksı (`usta-gosterisi`) | Manevralar olmadığı için bedava d6 yalnız dosta verilen ilhamda işliyor | **Kısmen.** Önce Kılıç Raksı'nın manevraları gerekir |
| Islık Koleji (`islik-koleji`) | 14 | Gölge İrfanı (`golge-irfani`) | Tur başı 2d6 Psychic yok | **Evet.** `surekliHasar` (3 tur). **Yapıldı (195):** büyülenene tur başı 2d6 Psychic, Charmed ile aynı süre |

### Cleric (9)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Fırtına Manastırı (`firtina-alani`) | 1 | Kasırga Bozgunu (`firtinanin-gazabi`) | Ağır zırh ve harp silahı yetkinliği yok. Metindeki sabit hasar verilmiyor: `karsiVurus` saldırana bir silah saldırısı yapıyor (yalnız 5 ft içinde), `miktar` okunmuyor | **Evet.** `yetkinlik`; `hasar` + `yakinVuruldum` + `olaydaki` (2d8). **Yapıldı (195):** yetkinlikler ve 5 ft içinden vurana 2d8 (Yıldırım ya da Ses); uzaktan vurana karşılık yok **Yapıldı (197):** hasar veren Lightning büyüsünden sonra 10 ft içindeki düşmanlara Seviye/2 Lightning, turda bir |
| Aydın Manastırı (`aydin-alani`) | 1 | Kör Eden Parıltı (`kor-eden-parilti`) | Light büyüsü gelmiyor | **Evet.** `buyuVer`. **Yapıldı (195):** Light her zaman hazır |
| Aydın Manastırı (`aydin-alani`) | 2 | Seher Işığı (`safak-patlamasi`) | Büyülü karanlık silinmiyor | **Hayır.** Alan kaldıran ilkel yok |
| Yakamoz Manastırı (`yakamoz-alani`) | 1 | Gece Sezisi (`gecenin-gozleri`) | Ağır zırh yetkinliği ve bir dosta inisiyatif avantajı yok | **Kısmen.** `yetkinlik`; inisiyatif yalnız kendine |
| Yakamoz Manastırı (`yakamoz-alani`) | 2 | Alaca Barınak (`alacakaranlik-siginagi`) | Korku/büyülenme silme yok | **Evet.** `iyilestirme.durumKaldir` (`dostlar`). **Yapıldı (195):** barınak sürerken turda bir dosttan Frightened ve Charmed silinir (geçici canın yerine değil, yanında) |
| Mezar Manastırı (`mezar-alani`) | 1 | Yaşam Döngüsü (`yasam-dongusu`) | Zar en yükseğe çekilmiyor, bonus eylemle 30 ft'ten Spare the Dying yok; yerine kendi iyileştirme düğmesi | **Kısmen.** `zarDegistir` (`iyilestirme`, `maks`) her hedefte; büyünün eylemini değiştiren alan yok |
| Mezar Manastırı (`mezar-alani`) | 2 | Mezar Damgası (`mezarin-isareti`) | İlk vuruş iki kat hasar vermiyor; onun yerine 10 tur herkese avantaj | **Kısmen.** `zarDegistir` (`carpan`, `isaretli:mezar`) yalnız kendi vuruşunda |
| Mezar Manastırı (`mezar-alani`) | 17 | Mezarlık Azizi (`mezarlik-azizi`) | Düşmanı başkası öldürünce çalışmıyor | **Hayır.** `oldurunce` yalnız sahibinin öldürmesi |
| Savaş Manastırı (`savas-alani`) | 1 | Silahlı Ruhban (`savas-rahibi`) | Ağır zırh ve harp silahı yetkinliği yok | **Evet.** `yetkinlik`. **Yapıldı (195):** iki yetkinlik |

### Druid (15)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Uyku Çemberi (`uyku-cemberi`) | 10 | Örtülü Geçit (`gizli-patikalar`) | Dokunduğun dostu 30 ft ışınlama yok | **Hayır.** `isinlan` yalnız kendine |
| Çağrı Çemberi (`cagri-cemberi`) | 2 | Ata Totemi (`ruh-totemi`) | Şahin (saldırı avantajı) ve Kurt (şifa) yok; 1 dakikalık alan değil tek seferlik geçici can | **Kısmen.** `zarEtkisi` ve `iyilestirme` düğmeleri; totem seçimi ve yere kurulan yararlı alan yok |
| Çağrı Çemberi (`cagri-cemberi`) | 6 | Büyüyen Sürü (`kudretli-suru`) | Çağrılanlar ekstra can almıyor | **Evet.** `cagirGuclendir.gecicCan`. **Yapıldı (195):** seviye kadar geçici can |
| Çağrı Çemberi (`cagri-cemberi`) | 10 | Bekçi Ruhlar (`koruyucu-ruhlar`) | Çağrılanlar güçlenmiyor (yalnız tur başı can) | **Evet.** `cagirGuclendir` `ekHasar` / `acBonusu`. **Yapıldı (195):** +1 AC, isabette +1d4 |
| Anka Çemberi (`anka-cemberi`) | 2 | Alev Ruhu (`alev-ruhu`) | Ruh çağrılmıyor; yalnız belirme patlaması var, uzaktan alev ve ışınlama yok | **Kısmen.** `cagir` + `yaratiklar` tanımı (menzilli saldırı); ruhun seni ışınlaması yok |
| Anka Çemberi (`anka-cemberi`) | 6 | Alev Bağı (`alev-bagi`) | Şifa büyülerine +1d8 yok | **Kısmen.** `iyilestirmeEki` sabit sayı, zar değil |
| Anka Çemberi (`anka-cemberi`) | 14 | Küllerden Doğuş (`kullerden-dogus`) | Kalkarken anka patlaması yok | **Evet.** `olumdenDon.patlama`. **Yapıldı (195):** 10 ft, 4d10 Fire, DEX yarı |
| Element Çemberi (`element-cemberi`) | 2 | Yırtıcı Biçim (`savas-donusumu`) | Hayvana dönüşmüyor (geçici can ve +1 AC); slot yakıp can yenileme yok | **Hayır.** `bicim` stat bloğunu değiştirmez; ilkel büyü slotu harcayamaz |
| Element Çemberi (`element-cemberi`) | 10 | Elemental Kılık (`elementel-form`) | Element seçimi, elemental görseli ve boyut yok | **Hayır.** PR C'de (BOYUT-ALT-SINIF, 5. madde) yapılacak |
| Element Çemberi (`element-cemberi`) | 14 | Kılıktan Kılığa (`binbir-suret`) | Sualtı nefesi ve biçim değişimi yok, yalnız +1 AC | **Evet.** `buyuVer` (Alter Self, slotsuz). **Bekliyor (195):** "Evet" değilmiş: Alter Self'in su seçeneği yüzme veriyor, nefes vermiyor **Yapıldı (202)** |
| Çürüyüş Çemberi (`curuyus-cemberi`) | 2 | Küf Tacı (`spor-halesi`) | Yaklaşana spor hasarı yok | **Evet.** `aura` (`girince`/`turBasi`, `kosul: bicim:spor`). **Yapıldı (195):** biçim sürerken 5 ft içinde tura başlayan düşmana 1d6 Necrotic, CON başarılıysa yok |
| Çürüyüş Çemberi (`curuyus-cemberi`) | 14 | Küf Beden (`mantar-beden`) | Blinded, Deafened, Frightened bağışıklığı yok, yalnız kurtarmada avantaj | **Evet.** `koruma.durumBagisikligi`. **Yapıldı (195):** üç duruma bağışıklık |
| Feza Çemberi (`feza-cemberi`) | 2 | Burç Biçimi (`takimyildiz-formu`) | Kadeh (+1d8 şifa) ve Ejderha (konsantrasyonda 10) yok; Okçu bonus eylemle ışın atmıyor, silaha +1d8 ekliyor | **Kısmen.** Işın `hasar` (`bonus`, `bicim:`); şifa zarı ve yalnız konsantrasyona alt sınır yok |
| Feza Çemberi (`feza-cemberi`) | 6 | Yıldız Falı (`kozmik-alamet`) | −1d6 yok; tepkiyle değil önceden bonus eylemle | **Kısmen.** −1d6 `zarYonu: eksi`; zar anında tepki yok |
| Feza Çemberi (`feza-cemberi`) | 10 | Parıltılı Suret (`pariltili-suret`) | Tur başı ücretsiz biçim geçişi yok | **Kısmen.** `bicim` (`serbest`); önce üç biçim gerekir |

### Fighter (14)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Şahin Gözlü (`sahin-gozlu`) | 3 | Efsun Okları (`buyulu-oklar`) | Sarmaşık (hız kilidi) ve Delici Çizgi yok, yalnız Patlama | **Evet.** `durumUygula` (`Restrained`), `alanKurtulma` (`cizgi`). **Yapıldı (195):** Sarmaşık (ilk menzilli isabet, STR ya da 1 tur Restrained), Delici Çizgi (30 ft, 2d6, 18'de 4d6, DEX yarı); her ok 1 yuva |
| Şahin Gözlü (`sahin-gozlu`) | 7 | Işıltılı Yay ve Yön Değiştiren Ok (`sihirli-yay-kivrilan-ok`) | Iskalayan oku yan hedefe yöneltme yok | **Hayır.** Kendi ıskalamasını dinleyen tetik yok |
| Şahin Gözlü (`sahin-gozlu`) | 15 | Dolu Sadak (`tukenmez-sadak`) | Hiç kazandırmıyor: üst sınır savaş başındaki sayı, o da 0 | **Evet.** `kaynakYenile.enCok: 1`. **Yapıldı (195):** savaş başında ok kalmadıysa 1 |
| Şahin Gözlü (`sahin-gozlu`) | 18 | Zirve Efsun (`zirve-efsun`) | Patlama'nın 2d6'sı 4d6 olmuyor; onun yerine bütün menzilli silah zarları iki katı | **Evet.** Patlama `hasar.zar` seviye tablosu. **Yapıldı (195):** Patlama 4d6, menzilli zarları ikiye katlama kalktı |
| Çapkın Kavalye (`capkin-kavalye`) | 3 | Damga (`degerli-hedef`) | Sonraki tur ek hasar yok; dezavantaj yalnız başkasına saldırırken değil | **Evet.** `meydanOkuma` ve `isaret` (`vurulan`), `ekHasar` (`isaretli:`). **Yapıldı (195):** başkasına saldırırken dezavantaj; işaretliye turda bir +1d8 |
| Hissi Kablel (`hissi-kablel`) | 3 | Ruhsal Kudret (`psiyonik-guc`) | Hasarı azaltma ve itme yok | **Evet.** `tepki` `hasarAzalt`, `zorlaHareket` (`psi` kaynağıyla). **Yapıldı (195):** tepkiyle psi zarı kadar az hasar; bu turki ilk isabet 10 ft iter (STR) |
| Hissi Kablel (`hissi-kablel`) | 7 | Zihin Uçuşu (`zihin-ucusu`) | 10 ft fırlatma ya da serme yok | **Evet.** `zorlaHareket` (`isabet`, `yereSer`). **Yapıldı (195):** Force hasarı alan 10 ft fırlar (STR); "serme" karttan çıktı |
| Pehlivan (`pehlivan`) | 3 | Rün İşleme ve Titan Hâli (`run-ustaligi-dev-heybeti`) | Eşyaya rün işleme yok | **Hayır.** Eşyaya güç yazan ilkel yok |
| Ninja (`ninja`) | 3 | Gölge Hamleleri (`savas-manevralari`) | Yere serme, silahsızlandırma ve isabet ekleme yok, zar yalnız hasara | **Kısmen.** `durumUygula` (`Prone`), `zarHavuzu` (`saldiri`); silahsızlandırma yok |
| Çift Dikiş (`cift-dikis`) | 3 | Gölge Çağrısı (`yanki-cagrimi`) | Gölgenin yerinden sen vuramıyorsun, klon kendi saldırısını yapıyor | **Hayır.** Silah saldırısını çağrının yerinden yapan alan yok (`cikisCagri` yalnız büyü) |
| Çift Dikiş (`cift-dikis`) | 10 | Gölge Siperi (`golge-siperi`) | Gölge feda edilmiyor; ortada gölge yokken de +3 AC | **Hayır.** Çağrıyı bedel sayan alan yok |
| Hokkabaz (`hokkabaz`) | 3 | Çelik Ahit (`buyu-silahi-bagi`) | Büyücü listesinden büyü atma yok (ne büyü ne slot) | **Hayır.** Alt sınıfa büyücülük veren alan yok; tek tek büyüler `buyuVer` ile gelir |
| Sancaktar (`sancaktar`) | 10 | Hücum Emri (`ileri-taarruz-saldiri-emri`) | Action Surge hakkı harcanıyor ama sana ek eylem gelmiyor | **Hayır.** Kaynağın kendi etkisine ek bağlayan tetik yok |
| Sancaktar (`sancaktar`) | 15 | Çelik İrade (`sarsilmaz-irade`) | Emirle saldıran dost sayısı artmıyor | **Hayır.** `ekSaldiri` tek dosta |

### Monk (22)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Yıldız Ruhu Disiplini (`astral-disiplini`) | 3 | Hayalet Kollar (`astral-kollar`) | Saldırıda WIS ve +5 ft erişim yok | **Kısmen.** `bicim.erisimFt`; WIS ile vurma yalnız eşya silahında |
| Yıldız Ruhu Disiplini (`astral-disiplini`) | 11 | Kalkan Beden (`bedenin-uyanisi`) | Turda bir vuruşa ekstra zar yok | **Evet.** `ekHasar` (`turdaBir`) **Yapıldı (196):** turda bir vuruşa Keşiş Zarı (silahın hasar türüyle) |
| Yıldız Ruhu Disiplini (`astral-disiplini`) | 17 | Ruhun Tam Hâli (`tam-astral-suret`) | 4 saldırı yok; kollar aynı kimlikte olduğu için +1d8 Force da kalkıyor | **Kısmen.** Kollar aynı `bicim`e yazılır; `ekSaldiri.saldiriSayisi` biçime bağlanıp denenmeli |
| Diyojen Disiplini (`ayyaslik-disiplini`) | 3 | Fıçı Dansı (`sarhosun-dansi`) | Flurry sonrası bedava Disengage yok | **Evet.** `hiz.firsatYok` (`flurryVurusu`) **Bekliyor (196):** "Evet" değilmiş: Flurry yapınca çalışan tetik yok, yalnız Flurry vuruşu isabet edince. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** Flurry of Blows ile (isabet gerekmez) o tur bedava Disengage ve +10 ft |
| Diyojen Disiplini (`ayyaslik-disiplini`) | 6 | Eğilip Bükülme (`yon-saptirma`) | 5 ft'e ayağa kalkma yok | **Hayır.** Kalkma maliyeti ilkeli yok |
| Ölümsüzlük Disiplini (`olumsuzluk-disiplini`) | 17 | Ölüm Patlaması (`olum-patlamasi`) | 1–10 Ki seçimi yok; hep 5 Ki, 10d10 | **Hayır.** Kaynak miktarı seçilemiyor |
| Element Disiplini (`element-disiplini`) | 3 | Doğa Gücü Hamleleri (`element-disiplinleri`) | Su Kamçısı (çekme) ve Hava İtişi yok, yalnız Ateş Kırbacı | **Evet.** `hasar.basarisizCekFt`, `zorlaHareket` (`eylem`) **Yapıldı (196):** Ateş Kırbacı 1 Ki; Su Kamçısı 2 Ki (3d10, 25 ft çekme, STR yarı ve çekme yok), Hava İtişi 1 Ki (20 ft, STR) kendi düğmeleriyle; aynı tetikli hamleler tek düğmede birleştiği için iki yeni özellik kaydı |
| Element Disiplini (`element-disiplini`) | 6 | Uçuş ve Yıldırım (`ucus-yildirim`) | Şimşek Adımı yok | **Kısmen.** `isinlan`; kalkılan yerde hasar ayrı düğme olur |
| Element Disiplini (`element-disiplini`) | 17 | Buz Konisi (`buz-konisi`) | Koni değil, çevrende 30 ft daire | **Evet.** `alanKurtulma` (`koni`) **Yapıldı (196):** 60 ft koni, CON yarı, 4 Ki |
| Keskinlik Disiplini (`keskinlik-disiplini`) | 3 | Usta Silahlar (`kensei-silahlari`) | Oka bonus eylemle +1d4 yok; +2 AC tekme şartı olmadan hep var | **Evet.** `sonrakiIsabet` (1d4) **Yapıldı (196):** sürekli +2 AC kalktı; aynı turda kılıç (kesici/delici yakın silah), sonra tekme isabet edince sonraki turunun başına dek; bonus eylemle o turdaki ilk ok isabetine +1d4 |
| Keskinlik Disiplini (`keskinlik-disiplini`) | 6 | Büyülü Çelik (`buyulu-celik`) | Silahlar büyülü sayılmıyor | **Evet.** `buyuluVurus` **Yapıldı (196):** silahlar büyülü; 1 Ki ek hasar Keşiş Zarı kadar |
| Keskinlik Disiplini (`keskinlik-disiplini`) | 11 | Bilenmiş Ağız (`keskin-bicak`) | İsabet bonusu ve 1/3 Ki seçenekleri yok; hep 2 Ki, +2 hasar | **Evet.** `zarEtkisi` (`zarIcin: saldiri`), üç ayrı düğme **Yapıldı (196):** bonus eylemle 1 Ki +1; ardından eylemsiz 1 Ki ile +2, 1 Ki daha ile +3 (isabet ve hasar, 10 tur) |
| Azizlik Disiplini (`azizlik-disiplini`) | 3 | Dokunuşta Şifa ve Zehir (`sifa-ve-zarar-eli`) | Zarar Eli zehirlemiyor | **Evet.** `durumUygula` (`Poisoned`) **Yapıldı (196):** CON kurtarması, hedefin sonraki turunun sonuna dek Poisoned; iki elin zarı Keşiş Zarı |
| Azizlik Disiplini (`azizlik-disiplini`) | 6 | Tabip Sırrı (`hekim-ustaligi`) | Zarar Eli'nin kurtarmasız zehri yok | **Evet.** `durumUygula` (`Poisoned`, `save`siz) **Yapıldı (196):** 6. seviyede ayrı düğme (yeni özellik kaydı "Zarar Eli: Kesin Zehir"): kurtarmasız Poisoned |
| Azizlik Disiplini (`azizlik-disiplini`) | 17 | Son Nefes Diriltmesi (`son-nefes-diriltmesi`) | Ölü dirilmiyor, can tam dolmuyor (10d10) | **Kısmen.** `buyuVer` (Revivify, Ki ile) ölüyü 1 canla kaldırır; tam can için yeni alan |
| Ejderha Disiplini (`ejderha-disiplini`) | 3 | Ejder Soluğu (`ejderha-nefesi`) | Vuruşu elemente çevirme yok; nefes koni değil çevrende daire, bir vuruşun değil bütün eylemin yerine | **Evet.** `alanKurtulma` (`koni`), `saldiriYerine`; tür için `zarEtkisi`/`ekHasar` **Yapıldı (196):** 20 ft koni, Fire, bir saldırının yerine, turda bir. **Bekliyor:** 11. seviyede 30 ft, element seçimi ve vuruşu elemente çevirme (aşağıda "Küçük motor işi") **Yapıldı (199):** beş element (nefes ve o turun vuruşları), koni 11. seviyede 30 ft |
| Ejderha Disiplini (`ejderha-disiplini`) | 11 | Ejderha Aurası (`ejderha-aurasi`) | Dostlara element direnci yok | **Evet.** `aura` (`direnc`) **Yapıldı (196):** dostlara Acid, Cold, Fire, Lightning, Poison direnci, 1 dk |
| Ejderha Disiplini (`ejderha-disiplini`) | 17 | Yüce Ejderha (`yuce-ejderha`) | Nefes 3d10 olmuyor | **Evet.** Ejder Soluğu'nda `zar` seviye tablosu **Yapıldı (196):** Ejder Soluğu 17'de 3d10 |
| Karanlık Disiplini (`karanlik-disiplini`) | 6 | Karanlıkta Sıçrama (`golge-adimi`) | Işınlanınca ilk vuruşa avantaj yok; varış karanlık olmak zorunda değil | **Kısmen.** `isinlan.varisLos`; avantaj ışınlanmaya bağlanamaz, ayrı düğme olur |
| Işık Disiplini (`isik-disiplini`) | 3 | Parlak Kıvılcım (`gunes-isini`) | Yumruklar 30 ft'ten atılmıyor; 1 Ki iki ek cıvata değil, eylemle tek cıvata | **Kısmen.** `ekSaldiri.silah` (menzilli, 1 Ki); Attack eyleminde menzilli yumruk yok |
| Işık Disiplini (`isik-disiplini`) | 6 | Yakıcı Alev (`yakici-alev`) | 15 ft koni değil, yalnız bitişik düşmanlar | **Evet.** `alanKurtulma` (`koni`) **Yapıldı (196):** 15 ft koni, 3d6, DEX yarı, 2 Ki, bonus eylem |
| Işık Disiplini (`isik-disiplini`) | 17 | Işık Zırhı (`gunes-kalkani`) | 30 ft ışık yok. Metindeki sabit hasar verilmiyor: `karsiVurus` saldırana bir silah saldırısı yapıyor (yalnız 5 ft içinde), `miktar` okunmuyor ve tepkini harcıyor (metin: tepkisiz) | **Evet.** `hasar` + `yakinVuruldum` + `olaydaki`, `algi.isikFt` **Yapıldı (196):** 30 ft ışık; yakından vurana her seferinde tepkisiz 5 + WIS; uzaktan vurana karşılık yok |

### Paladin (22)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Sadakat Töresi (`oath-of-devotion`) | 3 | Sadakat Töresi Büyüleri (`oath-of-devotion-spells`) | 9, 13 ve 17. seviye büyüleri (Beacon of Hope, Dispel Magic; Freedom of Movement, Guardian of Faith; Commune, Flame Strike) hazır gelmiyor | **Evet.** Veride `alwaysPrepared` satırları **Yapıldı (196):** üç satır da hazır |
| Asi (`asi-yemin-bozan`) | 3 | Ölülere Hükmet ve Korku Yayma (`olumsuzu-yonet-dehset`) | Ölümsüzü emrine alma yok, yalnız korkutma | **Evet.** `kontrolEt` (`turler: undead`) **Bekliyor (196):** metinde emir altına almanın kurtarması ve süresi yok. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** ikinci düğme: 30 ft Undead, WIS, 1 dk, CR < paladin seviyesi, boss hariç, aynı anda bir tane |
| Asi (`asi-yemin-bozan`) | 7 | Kin Aurası (`nefret-aurasi`) | Dost iblis ve ölümsüzlere hasar eki yok, yalnız kendine | **Hayır.** Hasar eki veren aura yok |
| Asi (`asi-yemin-bozan`) | 20 | Korku Efendisi (`dehset-lordu`) | Karanlık ve düşman saldırılarına dezavantaj yok | **Kısmen.** `zarEtkisi` (`dusmanlar`, `dezavantaj`), `yuzeyOlustur.karanlik`; ikisi de seninle yürümez |
| Biat Töresi (`biat-yemini`) | 3 | Hükümdar Çağrısı (`hukumdar-cagrisi`) | Düşmanları kilitleme yok, yalnız şifa | **Evet.** `durumUygula` (`dusmanlar`) **Yapıldı (196):** 30 ft, WIS başarısızsa hız 0, hedefin sonraki turunun sonuna dek |
| Biat Töresi (`biat-yemini`) | 7 | Sadakat Aurası (`sadakat-aurasi`) | Hasar sana geçmiyor, yalnız azalıyor | **Hayır.** Hasarı sahibine aktaran etki yok |
| Biat Töresi (`biat-yemini`) | 20 | Yüce Muhafız (`yuce-muhafiz`) | Dostlara WIS kurtarma avantajı yok | **Evet.** `zarEtkisi` (`savasBasi`, `dostlar`) **Yapıldı (196):** savaş başında 30 ft içindeki dostlara savaş boyu WIS kurtarma avantajı |
| İntikam Töresi (`intikam-yemini`) | 20 | Kısas Meleği (`intikam-melegi`) | Düşmanları korkutma yok, yalnız uçuş | **Evet.** `durumUygula` (`Frightened`) **Yapıldı (196):** eylemle 30 ft, WIS, 1 dk Frightened, uzun dinlenmede bir; uçuş sürekli |
| Muhafız Töresi (`muhafiz-yemini`) | 3 | Nöbetçi Kudreti (`gozcunun-iradesi`) | Aberration, Fiend ve Fey kovma yok | **Kısmen.** `durumUygula` (`Frightened`, `hedefTur:`) ya da `buyuVer` (Banishment) |
| Muhafız Töresi (`muhafiz-yemini`) | 7 | Teyakkuz Aurası (`teyakkuz-aurasi`) | 10 ft içindeki dostlara inisiyatif bonusu yok | **Hayır.** İnisiyatif yalnız kendine |
| Muhafız Töresi (`muhafiz-yemini`) | 20 | Boyut Muhafızı (`boyut-muhafizi`) | Yabancı yaratıklara avantajlı vurma yok | **Evet.** `saldiriEtkisi` (`avantaj`, `hedefTur:`) **Yapıldı (196):** Aberration, Celestial, Elemental, Fey, Fiend hedefe avantaj |
| Antik Töresi (`antik-yemin`) | 3 | Kök Hışmı (`doganin-gazabi`) | Peri ve İblisleri kaçırma yok | **Evet.** `durumUygula` (`Frightened`, `hedefTur:`) **Bekliyor (196):** metinde kaçırmanın yarıçapı, kurtarması ve süresi yok. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** ikinci düğme: 30 ft Fey ve Fiend, WIS, 1 dk Frightened |
| Antik Töresi (`antik-yemin`) | 20 | Kadim Savaşçı (`kadim-sampiyon`) | Büyüleri bonus eylemle atma yok; can yenileme 1 dakikalık değil sürekli | **Kısmen.** Süre `bicim` ile; büyünün eylemini değiştiren alan yok |
| Zafer Töresi (`zafer-yemini`) | 7 | Kahramanlık Aurası (`kahramanlik-aurasi`) | 10 ft içindeki dostlara hız yok, yalnız kendine | **Kısmen.** `hiz` (`dostlar`) savaş başında ya da düğmeyle; seninle yürüyen hız aurası yok |
| Zafer Töresi (`zafer-yemini`) | 15 | Şanlı Siper (`gorkemli-savunma`) | Iskalarsa karşı vuruş yok | **Kısmen.** `ekSaldiri` + `iskalandim` (tepkiye bağlı olmadan) |
| Fetih Töresi (`fetih-yemini`) | 3 | Dehşet Vuruşu (`dehset-vurusu`) | Saldırı zarına +10 seçeneği yok | **Evet.** `zarEtkisi` (`zar: 10`, `channelDivinity`) **Yapıldı (196):** 1 Channel Divinity: sonraki tek saldırıya +10 |
| Fetih Töresi (`fetih-yemini`) | 7 | Korku Aurası (`korku-aurasi`) | Korkan düşmanın hızı 0 olmuyor | **Evet.** `aura` (`durum`, `hedefDurum: Frightened`) **Bekliyor (196):** "Evet" değilmiş: aura yalnız durum verebiliyor; Grappled ve Restrained hız 0 dışında ek zararlar da getirir. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** senden korkan düşmanın hızı 10 ft içinde 0 |
| Fetih Töresi (`fetih-yemini`) | 15 | Yenilmez Azap (`yenilmez-azap`) | Metindeki sabit hasar verilmiyor: `karsiVurus` saldırana bir silah saldırısı yapıyor (yalnız 5 ft içinde), `miktar` okunmuyor | **Evet.** `hasar` + `yakinVuruldum` + `olaydaki` **Yapıldı (196):** yakından vurana her seferinde CHA kadar Psychic; uzaktan vurana karşılık yok |
| Fetih Töresi (`fetih-yemini`) | 20 | Demir Hükümdar (`demir-hukumdar`) | Ek saldırı ve 19–20 kritik yok | **Evet.** `bicim.kritikEsik`, `ekSaldiri` (`bicim:demir`) **Yapıldı (196):** 19–20 kritik, turda bir isabetten sonra aynı hedefe ek saldırı, Psychic direnci de |
| Kefaret Töresi (`kefaret-yemini`) | 3 | Sulh Habercisi (`baris-elcisi`) | İkna zarına +10 yok | **Evet.** `beceriBonusu` **Yapıldı (196):** İkna +10 |
| Kefaret Töresi (`kefaret-yemini`) | 7 | Kefaret Siperi (`kefaret-siperi`) | Hasar sana geçmiyor, dostun aldığı yarılanıyor | **Hayır.** Hasarı sahibine aktaran etki yok |
| Kefaret Töresi (`kefaret-yemini`) | 20 | Merhamet Elçisi (`kutsal-elci`) | Vuran düşman hasarın yarısını geri almıyor | **Evet.** `tepki` `yansit` (`oran: 0.5`, `hasarAldim`) **Bekliyor (196):** "Evet" değilmiş: yansıtma ilkeli tepki harcıyor, metinde tepki yok. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** vuran düşman hasarın yarısını geri alır, tepki harcanmaz |

### Ranger (12)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Seyyah (`seyyah`) | 11 | Işınlanan Saldırı (`isinlanan-saldiri`) | İki farklı hedefe vurunca 3. vuruş yok | **Kısmen.** `ekSaldiri` (`bonus`); "iki farklı hedef" koşulu yok |
| Seyyah (`seyyah`) | 15 | Boyut Kalkanı (`boyut-kalkani`) | O turun bütün hasarı değil, yalnız o isabet yarılanıyor | **Hayır.** Tur boyu genel hasar yarılama yok |
| Kovancı (`kovanci`) | 3 | Büyülü Sürü (`buyulu-suru`) | Sürünün seni 10 ft kaydırması yok | **Evet.** `isinlan` (`serbest`, 10 ft, `turdaBir`) **Yapıldı (196):** isabetten sonra turda bir eylemsiz 10 ft kayma |
| Kovancı (`kovanci`) | 11 | Gür Sürü (`guclu-suru`) | Yarım siper (+2 AC) yok | **Evet.** `zarEtkisi` (`isabet`, `acBonusu`) **Yapıldı (196):** kaydırma sonraki turun başına dek +2 AC |
| İzci (`izci`) | 3 | Pusucu ve Gece Görüşü (`pusucu-gece-gorusu`) | 60 ft Darkvision ve karanlıkta görünmezlik yok; +1d8 ilk turda değil avantajlı her vuruşta | **Kısmen.** `algi`, `ekHasar` (`ilkTur`); görünmezlik ancak `kendiLos` koşullu düğmeyle |
| Avare (`avare`) | 3 | Ürperti Vuruşu ve Peri Cazibesi (`korkunc-vurus-peri-karizmasi`) | CHA kontrollerine WIS eklenmiyor | **Evet.** `beceriBonusu` **Bekliyor (196):** "Evet" değilmiş: beceri eki yalnız sabit sayı alıyor, WIS değiştiricisi yazılamıyor. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** bütün CHA kontrollerine WIS |
| Avare (`avare`) | 7 | Büyüleyici Yanıt (`buyuleyici-yanit`) | Etkiyi tepkiyle başkasına saptırma yok | **Hayır.** Durum aktaran etki yok |
| Avare (`avare`) | 15 | Pus Yürüyüşü (`sisli-adimlar`) | Yanına dost alma yok | **Hayır.** `isinlan` yalnız kendine |
| İbliskıran (`ibliskiran`) | 3 | Kan Kokusu ve Av Laneti (`avci-sezgisi-avci-laneti`) | Hedefin dirençleri öğrenilmiyor | **Hayır.** Yalnız SRD Hunter'da (`hunters-lore`) |
| Ejder Muhafızı (`ejder-muhafizi`) | 7 | Büyüyen Ejderha (`buyuyen-ejderha`) | Ejderha Medium olmuyor | **Hayır.** PR A'da (BOYUT-GERCEK-2) yapıldı: `boyutSeviye` |
| Ejder Muhafızı (`ejder-muhafizi`) | 11 | Yadigar Nefesi (`ejderha-nefesi`) | 30 ft koni değil, çevrende 30 ft daire | **Evet.** `alanKurtulma` (`koni`) **Yapıldı (196):** 30 ft koni |
| Ejder Muhafızı (`ejder-muhafizi`) | 15 | Titan Süvarisi (`titan-suvarisi`) | Karakteri büyütüyor; ejderhanın koruma ve direnci yok | **Kısmen.** Büyüme PR A'da yapıldı; koruma `cagirGuclendir.acBonusu`, direnç alanı yok |

### Rogue (13)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Hırsız (`thief`) | 3 | Çevik Eller (`fast-hands`) | Bonus eylemle Sleight of Hand (tuzak sökme, yankesicilik) ve Magic eylemi isteyen eşya yok | **Hayır.** Motor işi, ilkel değil |
| Hırsız (`thief`) | 13 | Büyülü Eşya Kullanımı (`use-magic-device`) | Her Spell Scroll'u Zekâ ile okuma yok | **Hayır.** Motor işi, ilkel değil |
| İllüzyonist (`illuzyonist`) | 9 | Efsunlu Baskın (`buyulu-pusu`) | Büyünün kendisi dezavantajlı atılmıyor; isabet alan hedef sonraki kurtarmalarda dezavantajlı | **Evet.** `buyuDegisimi.kurtulmaDezavantaji` **Bekliyor (196):** "Evet" değilmiş: dezavantaj turun yalnız ilk büyüsüne sınırlanamıyor, bütün büyülere olurdu. **Küçük motor işi:** aşağıdaki başlıkta **Yapıldı (199):** turun ilk büyüsünde kurtarmalar dezavantajlı |
| Kamufle (`kamufle`) | 3 | Gölge Islığı (`olulerin-fisiltisi`) | Hasar diğer hedefe değil vurulana gidiyor; Sneak zarının yarısı değil sabit 2d6 | **Kısmen.** `ekHasar.yanHedef` (bitişikteki), seviye tablosu; 30 ft yok |
| Kamufle (`kamufle`) | 9 | Ruh Belirteci (`ruh-belirteci`) | Ölüm kurtarmalarına avantaj yok; ölenin ruhunu saklama yok, etki hep açık | **Kısmen.** `aura` (`olumKurtulmaAvantaji`) dostlara; ruh sayacı yok |
| Psişik Kirpi (`psisik-hancerler-kirpi`) | 3 | Zihin Bıçakları (`ruh-bicaklari`) | Fırlatılan bıçak yok, zar başarısız teste eklenmiyor | **Evet.** `ekSaldiri.silah`, `zarHavuzu` (`kontrol`) **Yapıldı (196):** 60 ft fırlatılan 1d6 + DEX Psychic bıçak (eylem, Sneak Attack çalışır), eski ek hasar kalktı; başarısız yetenek kontrolüne 1d6, uzun dinlenmede yeterlilik bonusu kadar |
| Dedektif (`dedektif`) | 13 | İllüzyon Avcısı (`illuzyon-avcisi`) | İllüzyon ve şekil değiştirenler görülmüyor, yalnız görünmezler | **Evet.** `algi.gercekGorusFt: 30` **Yapıldı (196):** eylemle 10 dk Truesight 30 ft; sürekli görünmez görme kalktı |
| Sessiz Ecel (`suikastci`) | 3 | Pusu Vuruşu (`pusu-vurusu`) | Baskında otomatik kritik yok; avantaj hedef oynamış olsa da var | **Kısmen.** `saldiriEtkisi` (`hedefOynamadi`); koşullu `kritikAralik` denenmeli |
| Sessiz Ecel (`suikastci`) | 17 | Son Darbe (`olum-darbesi`) | CON kurtarması ve iki kat hasar yok; her tur +4d6 | **Kısmen.** `zarDegistir` (`carpan`, `ilkTur`) kurtarmasız |
| Öncü (`kasif`) | 9 | Üstün İntikal (`ustun-intikal`) | Yüzme ve tırmanma hızı artmıyor | **Hayır.** `hiz` yalnız yürüme hızı |
| Öncü (`kasif`) | 13 | Gizli Akıncı (`pusu-oncusu`) | Vurduğun hedefe dostların avantajı yok | **Evet.** `isaret` (`isabet`, `avantaj: herkes`, `ilkTur`) **Yapıldı (196):** ilk turda vurulan hedefe dostlar avantajlı |
| Öncü (`kasif`) | 17 | Çifte İnfaz (`cifte-infaz`) | İkinci hedefe ek Sneak Attack yok | **Hayır.** Sneak Attack'ı tekrar veren ilkel yok |
| Silahşör (`silahsor`) | 3 | Zarif Dövüş (`zarif-dovus`) | Vurduğundan fırsat saldırısı yememe ve teke tekte Sneak Attack yok | **Kısmen.** `hiz.firsatYok` (`isabet`); Sneak koşulu yok |

### Sorcerer (17)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Ceren Ürperten (`ceren-urperten`) | 6 | Zihin Büyücülüğü (`psiyonik-buyuculuk`) | Büyüyü slot yerine Büyü Puanı ile, gizlice atma yok | **Hayır.** Slot yerine kaynak harcayan alan yok |
| Ceren Ürperten (`ceren-urperten`) | 18 | Karadelik İntikali (`karadelik-intikali`) | Kara delik yok: çekme ve 3d10 Güç eksik | **Kısmen.** `alanKurtulma` (`secilenCek`) ayrı düğme; kalkılan yere bağlanamaz |
| İlahi Kan (`ilahi-kan`) | 1 | İlahi Köken (`ilahi-koken`) | Rahip listesinden büyü seçilemiyor | **Evet.** `effect.spellLists` + `discoveries` (Kadim Bilgi'deki alan) ya da `buyuVer` **Yapıldı (197):** oluşturucuda Cleric listesi de açık (seçilen büyü hazırlanan sayısına girer) |
| Lanetli (`lanetli`) | 1 | Gecenin Gözleri (`gecenin-gozleri`) | 120 ft Darkvision ve CHA kurtarması yok; savaşta bir kez kendiliğinden | **Kısmen.** `algi`; `olumdenDon`'da kurtarma alanı yok |
| Lanetli (`lanetli`) | 6 | Kara Köpek (`ugursuzluk-tazisi`) | Tazının yanındaki hedefin kurtarma dezavantajı yok | **Kısmen.** Tazının saldırısında `ek`; yakınlık aurası çağrıda yok |
| Lanetli (`lanetli`) | 14 | Gölgeden Gölgeye (`golge-adimi`) | Varış karanlık olmak zorunda değil | **Evet.** `isinlan.varisLos` **Yapıldı (197):** varış da loş ya da karanlık olmalı |
| Lanetli (`lanetli`) | 18 | Gölge Sureti (`golge-sureti`) | Duvardan geçme yok | **Evet.** `engeldenGec` (`bicim:golge`) **Yapıldı (197):** biçim sürerken duvardan geçer |
| Otonom Evren (`otonom-evren`) | 18 | Düzen Ordusu (`duzen-ordusu`) | Büyü ve lanetler silinmiyor | **Kısmen.** `buyuVer` (Dispel Magic) tek hedef; toplu silme yok |
| Paratoner (`paratoner`) | 1 | Rüzgar Fısıltısı (`ruzgar-fisiltisi`) | Fırsat yememe ve "seviyeli büyü attıysan" koşulu yok | **Evet.** `hiz.firsatYok`, `kosul: seviyeliBuyuTurunda` **Yapıldı (197):** yalnız seviyeli büyü yaptığın turda; fırsat saldırısı yok |
| Paratoner (`paratoner`) | 6 | Yıldırım Gazabı (`firtinanin-gazabi`) | Yıldırım büyüsünden sonra çevreye Seviye/2 hasar yok | **Evet.** `hasar` (`hasarVerince`, `olayTurleri: lightning`) **Yapıldı (197):** hasar veren Lightning büyüsünden sonra 10 ft içindeki düşmanlara Seviye/2 Lightning, turda bir |
| Paratoner (`paratoner`) | 14 | Kasırga Öfkesi (`firtina-misillemesi`) | 20 ft fırlatma yok. Metindeki sabit hasar verilmiyor: `karsiVurus` saldırana bir silah saldırısı yapıyor (yalnız 5 ft içinde), `miktar` okunmuyor | **Evet.** `hasar` + `yakinVuruldum` + `olaydaki`, `zorlaHareket` (`yakinVuruldum`) **Yapıldı (197):** yakından vurana tepkiyle Seviye kadar Lightning ve 20 ft fırlatma; eski silah karşılığı kalktı |
| Paratoner (`paratoner`) | 18 | Fırtına Hükümdarı (`firtina-hukumdari`) | Takıma uçuş yok | **Hayır.** `ucus` yalnız kendine |
| Alevbaz (`alevbaz`) | 6 | Kül Zırhı ve Ateş Bükücü (`kul-zirhi-ates-bukucu`) | Ateş direnci yok sayılmıyor | **Evet.** `direnc` (`tip: del`, `fire`) **Yapıldı (197):** Fire direnci yok sayılır (bağışıklık sürer) |
| Alevbaz (`alevbaz`) | 14 | Basınç Boşalımı ve Havale (`basinc-bosalimi-havale`) | Kor alanı patlamıyor. Metindeki sabit hasar verilmiyor: `karsiVurus` saldırana bir silah saldırısı yapıyor (yalnız 5 ft içinde), `miktar` okunmuyor | **Kısmen.** `hasar` + `yakinVuruldum` + `olaydaki`; var olan alanı patlatma yok |
| Alevbaz (`alevbaz`) | 18 | Zırh Eriten Süpernova (`supernova-zirh-eriten`) | Ateş bağışıklığı delinmiyor; 20 ft çevreye tur başı CHA hasarı yok | **Kısmen.** `aura` (`hasar`); bağışıklık delme yok (`del` yalnız direnç) |
| Titan Kanı (`titan-kani`) | 14 | Monolit Sureti (`monolit-sureti`) | Büyü menzili iki kat olmuyor (büyüme PR A'da) | **Kısmen.** `buyuDegisimi.menzilEkiFt` sabit ek, kat değil |
| Titan Kanı (`titan-kani`) | 18 | Titanın Çöküşü (`titanin-cokusu`) | Sen inmiyorsun; 20 ft savrulma ve Stunned yok | **Kısmen.** `hasar.basarisizItFt`, `basarisizDurum`; iniş ayrı `isinlan` |

### Warlock (19)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Kargışçı (`kargisci`) | 1 | Kargış Bağı (`kargis-bagi`) | Orta zırh/kalkan yetkinliği ve kılıçla CHA ile vurma yok; 19–20 kritik lanetsiz hedefte de var | **Kısmen.** `yetkinlik`; CHA ile vurma yalnız eşya silahında **Yapıldı (202):** kritik yalnız lanetlenen hedefte, "Lanetle" düğmesi; yakın dövüş silahıyla CHA (yüksekse), Medium Armor ve Shield yetkinliği (sürümsüz, kâğıtta ve oluşturucuda da) |
| Cin (`cin`) | 1 | Cin Mühürü ve Darbe (`cin-kabi-darbe`) | Lambaya sığınma yok | **Hayır.** PR C'de (BOYUT-ALT-SINIF, 8. madde) yapılacak |
| Cin (`cin`) | 6 | Elementel Uçuş (`elementel-ucus`) | Cin elementine direnç yok | **Evet.** `direnc` ya da `zarEtkisi.direncler` **Yapıldı (197):** uçuşla birlikte 10 dk Fire direnci (Cin'in kendi vuruş türü) |
| Ruhsar (`ruhsar`) | 1 | Peri Cazibesi (`peri-cazibesi`) | Büyüleme seçeneği yok, yalnız korkutma | **Evet.** `durumUygula` (`Charmed`, ikinci düğme) **Bekliyor (197):** "Evet" değilmiş: paketin verdiği Charmed yalnız etiket, büyülenen büyüleyene saldırabiliyor. **Küçük motor işi:** aşağıda |
| Ruhsar (`ruhsar`) | 10 | Tersine Büyü (`tersine-buyu`) | Charmed bağışıklığı yok (yalnız WIS avantajı); büyüyü geri yansıtma yok | **Kısmen.** `koruma.durumBagisikligi`; durum yansıtma yok |
| Ruhsar (`ruhsar`) | 14 | Kara Sayıklama (`karanlik-hezeyan`) | Kafese kilitleme yok (hedef yürüyebiliyor) | **Evet.** `durumUygula.ekDurumlar` (`Restrained`) **Yapıldı (197):** tek WIS kurtarmasıyla üç durum 1 dakika, uzun dinlenmede bir; tur sonunda her durum için ayrı kurtarma ("Küçük motor işi") |
| Kraken (`kraken`) | 1 | Kraken Dokunacı (`dokunac-cagrisi`) | Hız −10 ft, sualtı nefesi ve yüzme hızı yok | **Kısmen.** `hiz` (düşman, eksi); su soluma ve yüzme yok |
| Muhterem (`muhterem`) | 6 | Psişik Kalkan (`psisik-kalkan`) | Iskalarsa sonraki vuruşa avantaj yok | **Evet.** `sonrakiIsabet` (`iskalandim`, `avantaj`) **Bekliyor (197):** "Evet" değilmiş: avantaj "bu tepkiyle ıskaladıysa" diye sınırlanamıyor, her ıskada gelirdi. **Küçük motor işi:** aşağıda |
| Muhterem (`muhterem`) | 10 | Zihin Kalesi (`dusunce-kalkani`) | Zihinsel hasarı geri yansıtma yok | **Kısmen.** `tepki` `yansit` her hasar türünde ve tepkiyle |
| Melek (`melek`) | 14 | Küllerinden Doğuş (`kullerinden-dogus`) | Kalkarken 2d8+CHA Radiant patlama ve kör etme yok | **Evet.** `olumdenDon.patlama` **Yapıldı (197):** 30 ft 2d8 + CHA Radiant (CON yarı) ve Blinded; körlük sonraki turun sonuna dek ("Küçük motor işi") |
| Gulyabani (`gulyabani`) | 1 | Korku Kılığı (`dehset-sureti`) | Vurduğunu korkutma ve korku bağışıklığı yok; yalnız geçici can | **Evet.** `durumUygula` (`isabet`, `bicim:dehset`), `koruma.durumBagisikligi` (`bicim:dehset`) **Yapıldı (197):** kılıkta Frightened bağışıklığı; turda bir vuruşta WIS, hedefin sonraki turunun sonuna dek Frightened |
| Gulyabani (`gulyabani`) | 6 | Kabir Elleri (`mezar-dokunusu`) | Vuruşun türü Nekrotik olmuyor; ek zar kılık dışında da var | **Kısmen.** `ekHasar` (`bicim:dehset`); tür değiştirme yalnız eşya silahında |
| Gulyabani (`gulyabani`) | 10 | Nekrotik Patlama (`nekrotik-patlama`) | Alan hasarı yok, yalnız 1 canla kalkma | **Evet.** `olumdenDon.patlama` **Yapıldı (197):** 30 ft 2d10 + CHA Necrotic, CON yarı, savaşta bir |
| Gulyabani (`gulyabani`) | 14 | Ruh Ayrışması (`ruh-ayrismasi`) | Nekrotik hasarın yarısı kadar iyileşme yok | **Evet.** `canCal` (`necrotic`, 0,5) **Yapıldı (197):** açıkken vurduğu Necrotic hasarın yarısı kadar can |
| Paradoks (`paradoks`) | 1 | Kronolojik Yankı (`kronolojik-yanki`) | Zaman İzi yok: başladığın kareye değil 30 ft içinde istediğin yere | **Hayır.** Tur başı yerini saklayan alan yok |
| Paradoks (`paradoks`) | 6 | Gecikmeli Darbe (`gecikmeli-darbe`) | Hasar hedefin turunda değil hemen geliyor; hızı yarıya inmiyor | **Evet.** `surekliHasar` (1 tur), `hiz` (düşman, eksi) **Yapıldı (197):** hasar hedefin sonraki turunun başında bir kez, hızı o turun sonuna dek yarım; silah ve Warlock büyü saldırılarında (ayrıntı "Küçük motor işi") |
| Paradoks (`paradoks`) | 10 | Kader Saptırma (`kader-saptirma`) | Saldırı ertelenmiyor, tamamen ıskalıyor | **Hayır.** Gecikmeli saldırı yok **Yapıldı (202)** |
| Hortlak (`hortlak`) | 1 | Ölümün Kendisi (`olumun-kendisi`) | Ölümsüzlerin saldırmadan önce WIS kurtarması yok | **Hayır.** `saldirmadanSave` yaratık türüne daraltılamıyor |
| Hortlak (`hortlak`) | 6 | Yeniden Doğuş (`yeniden-dogus`) | Birini kurtarınca can yenileme yok, yalnız kendi ölüm zarında | **Hayır.** "Birini stabil ettin" tetiği yok |

### Wizard (22)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Var olan ilkelle? |
|---|---|---|---|---|
| Sığınak Öğretisi (`siginak-ogretisi`) | 14 | Muska Sahibi (`buyu-direnci`) | Büyü hasarına direnç yok; avantaj büyü dışı kurtarmalarda da var | **Evet.** `direnc` (`hasarKaynagi: buyu`), `koruma.buyulereAvantaj` **Yapıldı (197):** büyü hasarına direnç; avantaj yalnız büyülere karşı |
| Diriltme Öğretisi (`diriltme-ogretisi`) | 2 | Kara Orak (`karanlik-hasat`) | Miktar yuva seviyesine ve Nekromansi'ye bağlı değil; silahla öldürünce de çalışıyor | **Hayır.** Yuva seviyesini okuyan formül yok |
| Diriltme Öğretisi (`diriltme-ogretisi`) | 6 | Ölümsüz Ordusu (`olumsuz-ordusu`) | Fazladan 1 Zombi yok, yalnız güçlenme | **Hayır.** Animate Dead sayısını artıran alan yok |
| Diriltme Öğretisi (`diriltme-ogretisi`) | 10 | Ruhani Bağışıklık (`ruhani-bagisiklik`) | En çok canın düşürülmesine bağışıklık yok | **Hayır.** İlkel yok |
| Tezahür Öğretisi (`tezahur-ogretisi`) | 6 | Kutupsal Yer Değişimi (`kutupsal-yer-degisimi`) | Razı dostla yer değiştirme yok | **Hayır.** `isinlan` yalnız kendine |
| Tezahür Öğretisi (`tezahur-ogretisi`) | 10 | Kararlı Çağrı (`sarsilmaz-odak`) | Konsantrasyon bozulmaz değil, yalnız avantajlı (çağırma dışında da) | **Hayır.** "Bozulmaz" seçeneği yok |
| Aldatma Öğretisi (`aldatma-ogretisi`) | 2 | Büyüleyici Nazar (`hipnotik-bakis`) | Hız 0 olmuyor; 5 ft yerine 30 ft'ten çalışıyor | **Evet.** `durumUygula.ekDurumlar` (`Restrained`), `menzilFt: 5` **Yapıldı (197):** 5 ft, hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek; uzun dinlenmede yeterlilik bonusu kadar |
| Simya Öğretisi (`simya-ogretisi`) | 6 | Felsefe Taşı (`felsefe-tasi`) | CON kurtarma yetkinliği ve element direnci seçenekleri yok; taş başkasına verilemiyor | **Kısmen.** `zarEtkisi`, `direnc`; seçim ve verme yok |
| Keskin Ezgi Öğretisi (`kilic-sarkisi-ogretisi`) | 2 | Keskin Tını (`kilic-sarkisi`) | Konsantrasyona INT yok | **Evet.** `koruma.konsantrasyonBonusu` (sabit sayı) ya da `bicim.konsantrasyonAvantaji` **Yapıldı (197):** konsantrasyon kurtarmasına INT (koşullu sabit eklerle) |
| Keskin Ezgi Öğretisi (`kilic-sarkisi-ogretisi`) | 6 | İkinci Vuruş (`promosyon-saldiri`) | Saldırılardan birinin yerine cantrip yok | **Hayır.** `saldiriYerine` yalnız ilkel düğmelerinde, büyüde değil |
| Keskin Ezgi Öğretisi (`kilic-sarkisi-ogretisi`) | 10 | Siper Ezgisi (`savunma-sarkisi`) | Yuva yakıp seviye × 5 hasar silme yok; yerine bedelsiz ıskalatma | **Hayır.** İlkel büyü slotu harcayamaz **Yapıldı (199):** tepkiyle büyü yuvası harcanır, hasar yuva seviyesi × 5 azalır |
| Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | 6 | Yerçekimi İtişi (`yercekimi-itisi`) | Yön seçilemiyor, hep geriye | **Kısmen.** `yon`: it, çek, yana; ayrı düğmeler |
| Harp Öğretisi (`harp-ogretisi`) | 2 | Taktiksel Sapma (`taktiksel-sapma`) | Kurtarmaya +4 yok, yalnız AC'ye +2 | **Evet.** `zarYenile` (`arti`, 4, `tepkiyle`) **Yapıldı (197):** tepkiyle başarısız kurtarmaya +4 (yetiyorsa) |
| Hattat Öğretisi (`hattat-ogretisi`) | 2 | Canlı Kitap (`buyulu-kitap`) | Tür seçilemiyor; bütün büyülerin hasarı hep Lightning oluyor | **Hayır.** `yeniTur` sabit, büyü anında sorulmuyor |
| Hattat Öğretisi (`hattat-ogretisi`) | 14 | Zihinsel Fedakarlık (`zihinsel-fedakarlik`) | Kitaptan büyü devre dışı kalmıyor; hasar silinmiyor, yarı canla kalkılıyor | **Hayır.** Büyüyü bedel sayan alan yok |
| Zamanaltı Öğretisi (`zamanalti-ogretisi`) | 2 | Vakit Kaydırma (`zamansal-kayma`) | Dostun zarını yeniden attırma yok, yalnız düşmanı başarısız yapıyor | **Evet.** `zarYenile` (`dost`, `tepkiyle`) **Yapıldı (197):** tepkiyle senin ya da 30 ft içindeki dostun başarısız saldırısı/kurtarması yeniden atılır. **Bekliyor:** düşmanın zarı hâlâ yeniden atılmıyor, başarısız sayılıyor (aşağıda "Küçük motor işi") |
| Zamanaltı Öğretisi (`zamanalti-ogretisi`) | 6 | Ani Donuş (`anlik-durgunluk`) | Hedef yürüyebiliyor (yalnız Incapacitated) | **Evet.** `durumUygula.ekDurumlar` (`Restrained`) **Yapıldı (197):** 60 ft, hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek; uzun dinlenmede yeterlilik bonusu kadar |
| Zamanaltı Öğretisi (`zamanalti-ogretisi`) | 14 | Birleşen Yarınlar (`yakinsayan-gelecek`) | Başarısız yapma seçeneği ve 1 Yorgunluk bedeli yok | **Kısmen.** İkinci `tepki` (`basarisiz`, `dusman`); Exhaustion bedeli yok |
| Anka Öğretisi (`anka-ogretisi`) | 2 | Kızıl Odak (`kizil-odak`) | Ateşle düşman düşürünce +10 ft hız yok | **Evet.** `hiz` (`oldurunce`) **Yapıldı (197):** ateşle düşman düşürünce sonraki turunun sonuna dek +10 ft |
| Anka Öğretisi (`anka-ogretisi`) | 6 | Küllerin Şifası (`kullerin-sifasi`) | Dost kendi ateş büyünden zarar görüyor; miktar yuvaya bağlı değil | **Hayır.** Dostu alandan ayıran ve yuva seviyesini okuyan alan yok |
| Anka Öğretisi (`anka-ogretisi`) | 10 | Alev Kanatlı Kaçış (`alev-kanatli-kacis`) | Geride 2d8 ateş patlaması yok | **Kısmen.** `hasar` (`yakinVuruldum`) ayrı olur; kaçışa bağlanamaz |
| Anka Öğretisi (`anka-ogretisi`) | 14 | Anka Kıyameti (`anka-kiyameti`) | 0 canda patlama yok (patlama ayrı, bedava bir düğme); 4d6 Radiant yok; dönüş sonraki turda değil hemen | **Evet.** `olumdenDon.patlama` (`hasarlar`: ateş + Radiant), düğme kaldırılır **Yapıldı (197):** 0 canda kendiliğinden 30 ft patlama (8d6 Fire + 4d6 Radiant, DEX yarı), ayrı düğme kalktı. **Bekliyor:** dönüş sonraki turda değil hemen (aşağıda) |

## Bulgu çıkmayan alt sınıflar

Berserker Yolu (Barbarian), Harp Koleji (Bard), Yaşam Manastırı (Cleric), Demirci Manastırı (Cleric), Toprak Çemberi (Druid), Gladyatör (Fighter), Yeniçeri (Fighter), Sadelik Disiplini (Monk), Avcı (Ranger), Çoban (Ranger), Taktisyen (Rogue), Pulkanat (Sorcerer), Zebani (Warlock), Azap Öğretisi (Wizard), Kehanet Öğretisi (Wizard), Serap Öğretisi (Wizard).
