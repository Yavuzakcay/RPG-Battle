# İngilizce arayüzde Türkçe kalan metinler (KUCUK-ARTIK-1, 3. madde: sayım)

Çeviri bu PR'da yapılmadı, ikinci PR'ın işi. Sayım 2026-12-25; motor metinleri kaynak koddan otomatik ayıklandı, sınıflandırma yaklaşıktır.

| Kaynak | Adet | Karakter | Not |
|---|---|---|---|
| Motorun ret ve gerekçe metinleri | 871 | 28956 | 1009 metinden `data/neden-metinleri.json` `motor` kalıbı olmayanlar (liste aşağıda) |
| Zemin adları | 34 | | `src/map/terrain.ts`; yalnız Şehir Meydanı'nın "Low wall" adı iki dilde |
| Harita adları | 6 yer | | `gm.mapInfo` tablosunda bütün haritaların İngilizcesi var; `map.name`'i doğrudan yazan yerler: `GmScreen.tsx` (harita kartı, görsel alt metni, canavar kapsamı, hazır karşılaşma), `Screens.tsx`, `StatusScreen.tsx` |
| Dungeondex prospektüsü | 2982 metin (1020 kayıt) | 331835 | dosya dökümü aşağıda |
| Alt sınıf yadigârları | 143 ad + metin | 14438 | `data/alt-sinif-yadigar.json` |

Ayrıca motorda ret dışı 935 Türkçe dize var (olay etiketi, günlük notu, kart notu, veri denetimi). Hangilerinin İngilizce ekrana çıktığı ikinci PR'da ayıklanacak.

## Prospektüs dosyaları

| Dosya | Kayıt | Metin | Karakter |
|---|---|---|---|
| `buyu.json` | 339 | 1199 | 150806 |
| `esya-donanim.json` | 80 | 218 | 13524 |
| `esya-sihirli.json` | 319 | 794 | 87286 |
| `esya-silah.json` | 38 | 175 | 22554 |
| `esya-zirh.json` | 12 | 55 | 4068 |
| `feat.json` | 17 | 57 | 5341 |
| `sinif-ozellik.json` | 174 | 399 | 39794 |
| `tur-ozellik.json` | 41 | 85 | 8462 |

## Kalıbı olmayan motor metinleri

`‹›` değişken parçadır.

### `src/battle/airArea.ts` (8)

- Havada merkez yalnız kural sürümü 64+ savaşta.
- Yalnız noktadan çıkan küre ve silindir havada merkezlenir.
- Bu alan yere bağlı: havada merkezlenemez.
- Hedef altıgen seçmelisin.
- Merkez yüksekliği 5 ft adımla seçilir.
- Tavan ‹› ft: merkez daha yükseğe konamaz.
- Merkez en çok ‹› ft yükseğe konur.
- Nokta görülemiyor: arada ‹› var.

### `src/battle/airMove.ts` (5)

- Birleşik (altıgen + düzey) hareket bu kural sürümünde yok.
- Birleşik hareket yalnız uçuş hızıyla (tırmanan ve uçmayan ayrı komutla).
- Hedef irtifa 0 ya da üstü, 5 ft adımla.
- Zaten orada.
- ‹› (‹› ft) için hava yolu yok.

### `src/battle/alarm.ts` (4)

- Alarmı yalnızca Game Master verir.
- Savaş başlamadı.
- Grup yok.
- Grup zaten alarmda.

### `src/battle/alert.ts` (6)

- Initiative Swap yok (Alert).
- Initiative Swap yalnızca inisiyatif atıldıktan hemen sonra (1. tur).
- Initiative Swap bu savaşta kullanıldı.
- Gönüllü bir dost seç.
- Incapacitated iken değiş tokuş olmaz.
- İkisi de henüz sırasını oynamamış olmalı.

### `src/battle/altitude.ts` (27)

- Dikey hareket bu kural sürümünde yok.
- İrtifa 0–‹› ft, ‹› ft adımla.
- Bu nesneyi Levitate ile sen tutmuyorsun.
- Nesne zaten o irtifada.
- Levitate turda en çok ‹› ft.
- Zaten o irtifada.
- Levitate turda en çok ‹› ft (bu tur ‹› ft).
- Yalnız kendini (uçarak) ya da Levitate hedefini yükseltip alçaltabilirsin.
- Tırmanma zarı gerekli.
- Uçuş hızın yok.
- Uçuş üst sınırı ‹› ft.
- Yeterli hareket yok (‹› ft dikey = ‹› altıgen).
- Bu ejderha yalnız imzasıyla (Toprağa Gömül, bonus eylem) kazar.
- Kazarak yalnız ‹› ft yer altına inilir ya da yüzeye çıkılır.
- Kazma hareketi kalmadı.
- Sudan yukarı yalnız yüzeye (0 ft) çıkılır.
- Su en çok ‹› ft derin (bu haritada derinlik verisi yok; varsayılan).
- Zaten o derinlikte.
- Yeterli hareket yok (‹› ft yüzme = ‹› altıgen).
- Hücre dolu: ‹› (‹›–‹› ft).
- ‹› yolda: düşmanın hücresinden geçilmez.
- Arada kat döşemesi var: katlar arası yalnız merdiven ya da delikten.
- Döşemenin içinde durulmaz (‹› ft).
- Merdiven yalnız şu yüksekliklere çıkar: ‹› ft.
- Merdivenden yalnız bir kattan öbürüne geçilir.
- Yeterli hareket yok (‹› ft merdiven = ‹› altıgen).
- Yarıktan çıkmak için yarık tırmanışını kullan.

### `src/battle/apex.ts` (26)

- ‹› bu kural sürümünde ya da Game Master ayarında kapalı.
- ‹›: kullanım kalmadı (Rage kullanımı da yok).
- ‹› ft içinde görülen düşman yok.
- ‹›: kullanım kalmadı.
- Kanatlar zaten açık.
- ‹›: kullanım kalmadı (3 Sorcery Point da yok).
- ‹› Focus gerekli.
- Eylemin kalmadı.
- Önce bu tur bir Unarmed Strike ile vurmalısın.
- Yalnızca haritalı savaşta.
- Önce Attack ya da Magic eylemini kullan.
- Blink Steps yalnız Attack ya da Magic eyleminden sonra.
- Işınlanılacak boş altıgen yok.
- ‹› zaten etkin.
- Merge with Shadows yalnızca loş ışıkta ya da karanlıkta.
- Küpün merkezini seç.
- Küp en çok ‹› ft taşınır.
- ‹›: Wild Shape kullanımı kalmadı.
- Zar gerekli.
- Işınlanılacak altıgeni seç.
- Bilinmeyen özellik.
- Overchannel bu kural sürümünde ya da Game Master ayarında kapalı.
- Overchannel yok.
- Overchannel yalnızca Wizard büyülerinde.
- Overchannel 1–5. seviye slotla yapılan büyüde.
- Overchannel hasar veren büyüde.

### `src/battle/areaAttack.ts` (11)

- Alan etkisi yalnızca haritalı savaşta.
- ‹› yer altında: önce yüzeye çıkmalı.
- Hedef altıgen harita dışında.
- Yön için başka bir altıgen seçmelisin.
- ‹› noktasına ‹› yapılamaz (‹›).
- Bu saldırının alanı yok.
- ‹› henüz şarj olmadı.
- ‹› alanın dışında ya da tam siper arkasında.
- Bu karakterin nefes silahı yok.
- Breath Weapon kullanımı kalmadı (uzun dinlenmede dolar).
- Bu şekil yok: ‹›.

### `src/battle/attach.ts` (4)

- ‹›: ‹› hedefine yapışıkken kullanılamaz.
- ‹›: yapışıkken yalnız ‹› hedefine.
- Yapışıkken yalnız ‹› hedefine saldırabilir.
- Yapışık (hedefe avantaj)

### `src/battle/bard.ts` (6)

- Bir dost seçmelisin.
- Kendinden başka bir dost seçmelisin.
- Ayakta bir dost seçmelisin.
- ‹› ft içinde olmalı.
- ‹› zaten bir Bardic Inspiration zarı taşıyor.
- ‹› seni göremiyor ve duyamıyor.

### `src/battle/bead.ts` (2)

- Dokunulacak boncuk yok.
- Boncuğa dokunmak için yanında olmalısın.

### `src/battle/bumerang.ts` (1)

- ‹›: bumerang uçuşta (‹›. turda döner).

### `src/battle/burrow.ts` (2)

- ‹› yer altında: saldıramaz ve hedef seçemez (önce yüzeye çıkmalı).
- ‹› yer altında: yalnız kazan ya da titreşim algılayan (tremorsense) hedefleyebilir.

### `src/battle/capstones.ts` (3)

- Superior Defense yok.
- Superior Defense turun başında kullanılır.
- Zaten etkin.

### `src/battle/celestial.ts` (6)

- ‹›: Celestial ev kuralı kapalı.
- ‹›: kullanım kalmadı (uzun dinlenmede yenilenir).
- Yalnızca kendine ya da bir dostuna.
- ‹› iyileştirilemez.
- ‹› zaten tam sağlıklı.
- Dokunmak için bitişik olmalısın.

### `src/battle/chainPact.ts` (7)

- Pact of the Chain yok.
- Familiar yok.
- Önce Attack eylemiyle saldır (kalan saldırı gerekir).
- ‹› hedefe ulaşamıyor.
- Investment of the Chain Master yok.
- Gaze of Two Minds yok.
- İlk bağ için dokunmak gerekir (5 ft).

### `src/battle/checks.ts` (2)

- Beceri kontrolünü yalnızca GM ister.
- Geçersiz DC.

### `src/battle/classTraits.ts` (11)

- Cunning Strike yok.
- En çok ‹› Cunning Strike seçeneği.
- Aynı seçenek iki kez seçilemez.
- Bu Cunning Strike seçeneği yok.
- Sneak Attack zarı yetmiyor.
- Horde Breaker yok.
- Önce bu tur bir yaratığa silahla saldırmalısın.
- Horde Breaker başka bir yaratığa yapılır.
- ‹›, ‹›'in 5 ft yakınında değil.
- ‹› bu tur zaten saldırıya uğradı.
- Horde Breaker aynı silahla (‹›).

### `src/battle/cleric.ts` (7)

- Divine Spark başka bir yaratığa.
- ‹› görünmüyor.
- Geçersiz seçim.
- ‹› ft içinde Undead yok.
- Abjure Foes kapalı (Game Master kuralı).
- ‹› ft içinde yarı HP'nin altında (Bloodied) yaralı yok.
- Bu özellik yok.

### `src/battle/climb.ts` (10)

- Bu duvar tırmanılmaz.
- Hareket yetmiyor: ‹› altıgen gerekli (‹› ft tırmanma), ‹› kaldı.
- Hareket yetmiyor: 5 ft tırmanma ‹› altıgen, ‹› kaldı.
- Hareket yetmiyor: inmek için en az ‹› altıgen, ‹› kaldı.
- Tırmanma yalnızca yükseklik katmanlı haritada (Game Master anahtarı açık).
- Uçan ya da tırmanıcı yaratık normal yürür.
- Tırmanma ve atlama yalnızca bitişik altıgene.
- Burası normal yürünür (seviye farkı 1 ya da rampa).
- ‹›: bu uçurum tırmanılmaz.
- Hareket yetmiyor: ‹› altıgen gerekli (‹› ft tırmanma), ‹› kaldı. Uçurumun yüzünde dikey hareketle yükselip sonraki turda sürdürebilirsin.

### `src/battle/climbing.ts` (3)

- Tırmanılacak yüzey yok (bitişikte tepesi bilinen, tırmanılabilir engel olmalı).
- Engel tepesi ‹› ft: daha yükseğe tırmanılmaz.
- Bu irtifada tutunacak yüzey yok.

### `src/battle/cloud.ts` (4)

- ‹›: şimşek noktası fırtınanın (‹›) altında olmalı.
- ‹›: ‹› fırtınanın (taban ‹› ft) üstünde.
- ‹›: nokta fırtınanın tabanının (‹› ft) altında olmalı.
- ‹›: nokta bulutun tabanının (‹› ft) altında olmalı.

### `src/battle/commands.ts` (46)

- Hazırlanan büyü yalnız tetikle salınır.
- Masum görselini yalnızca GM seçer.
- Masum görseli yalnızca kurulumda seçilir.
- Yalnızca masumların görseli seçilir.
- Bilinmeyen masum görseli: ‹›.
- Kurulumda biçimden çıkılmaz; savaşta bonus eylemle.
- Savaş henüz başlamadı: önce herkes yerleşmeli ve GM başlatmalı.
- Yalnızca GM durum ekleyip kaldırabilir.
- Yalnızca GM HP ayarlayabilir.
- Geçersiz HP.
- Yalnızca Game Master yapay zekâ rolü atayabilir.
- Yalnızca Game Master Heroic Inspiration verir.
- Heroic Inspiration vermek bu kayıtta yok (kural sürümü 112 ve üstü).
- Heroic Inspiration yalnız oyuncu karakterine verilir.
- Hak yalnız partide Heroic Inspiration'ı olmayan bir karaktere aktarılır.
- Yalnızca Game Master bitkinliği ayarlayabilir.
- Bitkinlik 0–‹› olmalı.
- Bitkinlik zaten bu seviyede.
- Yüzeyi yalnızca Game Master yerleştirir.
- Yüzey yalnızca haritalı savaşta.
- Altıgen seçilmedi.
- Bilinmeyen yüzey: ‹›
- Kaldırılacak yüzey yok.
- Yalnızca Game Master gizli nesneyi açığa çıkarır.
- Gizli nesne yok.
- Can havuzunu yalnızca Game Master kurar.
- ‹› masum: eylem yapmaz, sırası atlanır.
- ‹› yakın dövüş saldırısından sonra dalmak zorunda (bonus eylem: dal).
- Rage sürerken büyü yapılamaz.
- Familiar saldıramaz (emir yok).
- ‹› sürerken saldırı ve büyü yapılamaz.
- ‹›: silahını bıraktı, silahla saldıramaz.
- ‹›: kalkan takılıyken iki elli silah kullanılamaz.
- Hedef ölmekte değil.
- Bu saklı büyüyü tetikleyemezsin.
- Haste etkisi yok.
- Haritalı savaşta yükseklik altıgenden gelir.
- Hareket edemiyor: hızı 0.
- Zaten bu konumda.
- Steady Aim yok.
- Steady Aim: bu tur hareket etmemiş olmalısın.
- Böyle bir nesne görünmüyor.
- Bu Brutal Strike seçeneği yok.
- Keşif yalnızca bitmiş (ya da düşmansız) Serüven savaşında.
- Bu savaşçı keşfe çıkamaz.
- ‹› kontrollü binek: yalnız binicisinin (‹›) turunda hareket eder.

### `src/battle/common.ts` (3)

- Sıra bu savaşçıda değil.
- Hareket edemiyor: hızı 0 (‹›).
- Aksiyon yapamaz: ‹› bedenini yöneten etkisiz.

### `src/battle/dalis.ts` (8)

- Bu yaratık bonus eylemle dalamaz.
- Haritada değil.
- Eylem yapamıyor.
- Bonus eylem kullanıldı.
- Önce eylemini kullanmalı (saldırı), sonra dalar.
- Derin suda değil.
- Yüzeyde değil.
- Yüzme hızı yok.

### `src/battle/danceLights.ts` (6)

- ‹›: ışık için bir altıgen seç.
- ‹›: birleşik biçim tek ışıktır.
- ‹›: en çok ‹› ışık.
- ‹›: ışık harita dışında.
- ‹›: iki ışık aynı altıgende olamaz.
- ‹›: her ışık başka bir ışığın ‹› ft içinde olmalı.

### `src/battle/distract.ts` (2)

- Dikkat dağıtmak için harita gerekir.
- En çok ‹› ft uzağa.

### `src/battle/divine.ts` (13)

- ‹› Attack eylemiyle kullanılır (eylem başka bir şeye harcandı).
- Divine Sense bu kural sürümünde etkisiz.
- Wild Shape kendi komutuyla (biçim seçimi).
- Işınlanma yalnızca haritalı savaşta.
- ‹› üzerinde bu sakatlık yok.
- Bu sakatlık yalnız tapınakta iyileşir.
- Geçersiz miktar.
- İyileştirilecek miktar seçmelisin.
- ‹› üzerinde kaldırılacak durum yok (‹›).
- Wholeness of Body kapalı (Game Master kuralı).
- Zaten tam sağlıklı.
- Önce bu tur yakın dövüş silahıyla vurmalısın.
- Smite yalnızca bu tur yakın dövüş silahıyla vurduğun hedefe.

### `src/battle/dragon.ts` (8)

- hasar aldı
- yanına biri girdi
- yanına biri atladı
- Ejderhayı yalnızca GM uyandırabilir.
- Uyuyan ejderha yok.
- Uyandırma eğilimi yalnızca "şansa bağlı" kipte, ejderha uyurken.
- Yalnızca düşmanlar ejderhayı uyandırmaya yeltenir.
- Bu tur zaten atıldı.

### `src/battle/druid.ts` (15)

- Wild Shape yok.
- Biçimde değilsin.
- Incapacitated iken biçim değiştirilemez.
- Bu biçim bu seviyede alınamaz.
- Bu biçim bilinen biçimlerin arasında değil.
- biçim canı bitti
- Nature Magician yok ya da kapalı.
- ‹› Wild Shape kullanımı gerekli (‹› var).
- Wild Resurgence yok.
- Wild Shape kullanımın var.
- Wild Resurgence turda bir kez.
- Harcanacak slot yok.
- Wild Shape kullanımı yok.
- Bir nokta seçmelisin.
- Land's Aid yok.

### `src/battle/durations.ts` (13)

- kurtarma zarı başarılı
- ‹›: ikinci başarısız save
- süre doldu
- Sarsmak için dost bitişik olmalı.
- ‹› sarsılarak uyandırılacak ya da kurtarılacak bir etki altında değil.
- Yardım için bitişik bir düşman seç.
- Hedef düşman bitişik olmalı.
- Kontrole yardım bu kural sürümünde yok.
- ‹›: savaşta yardım edilebilecek bir kontrol değil.
- ‹›: yardım için bu beceride/alette yetkin olmalısın.
- Kontrole yardım için 5 ft içinde bir dost seç.
- ‹› şu an kontrol yapamaz.
- Kontrole yardım için dost 5 ft içinde olmalı.

### `src/battle/economy.ts` (3)

- Yan elde Light silah yok.
- Light ek saldırısı bu tur yapıldı.
- Önce Attack eylemiyle (yan eldekinden farklı) bir Light silahla saldırmalısın.

### `src/battle/features.ts` (8)

- Tatlı Tuzak
- Action Surge kalmadı.
- Second Wind kalmadı.
- Sürdürülecek bir konsantrasyon büyüsü yok.
- İşaret yalnızca işaretli hedef (‹›) 0 HP'ye düşünce taşınır.
- ‹› bonus eylemle sürdürülmez.
- ‹› sonraki turlarda sürdürülür.
- Hedef güce uzak: güç ‹› ft gidip yanındakine saldırır (‹› altıgen).

### `src/battle/fissure.ts` (19)

- Yarık bu kural sürümünde yok.
- Yarık açacak bir Earthquake yok.
- Yarıklar yalnızca Earthquake'in yapıldığı turda yerleştirilir.
- Yarık hakkı doldu (1d6 = ‹›).
- Yarığın yönünü seç.
- Yarığın geçeceği altıgeni seç.
- Yarık Earthquake alanının içinden geçmeli.
- Yarık bir yapının altından geçemez.
- Bu hatta yarığa dönecek zemin yok.
- Bu yarık zaten yerleştirildi.
- Yarıktan tırman: ‹› ft'ten 0 ft'e dek, 5 ft adımla.
- Konum yok.
- Yarıktan çıkmak için bitişik bir zemin altıgeni seç.
- Çıkış altıgeni bitişik olmalı.
- Çıkış altıgeni yarık olmamalı.
- Çıkış altıgeni dolu.
- Çıkış altıgenine girilemez.
- Yeterli hareket yok (tırmanma ‹›‹› altıgen; kalan ‹›).
-  + çıkış ‹›

### `src/battle/floors.ts` (3)

- Burada kat merdiveni yok.
- Merdiveni yalnızca parti üyesi kullanır.
- Merdiven altıgeninde değilsin.

### `src/battle/forced.ts` (15)

- harita dışı
- arkası daha yüksek zemin
- Arada kat döşemesi ya da Forcecage kutusu var.
- ‹› için hedef bitişik olmalı (5 ft).
- ‹› için hedef bitişik olmalı (5 ft; dikeyde de).
- Grapple bu kural sürümünde yok.
- Kendini yakalayamazsın.
- ‹› zaten yakalı.
- ‹› yakalanamayacak kadar büyük (en çok bir boyut büyük olabilir).
- Yakalamak için boş el gerekir (kalkan ve tutulan yakalamalar elleri dolduruyor).
- Yakalamak için hedef bitişik olmalı (5 ft).
- Arada kat döşemesi var.
- ‹› itilemeyecek kadar büyük (en çok bir boyut büyük olabilir).
- İtmek için hedef bitişik olmalı (5 ft).
- İtilemez (‹›); yalnızca yere düşürülebilir.

### `src/battle/forest.ts` (2)

- Geçit zaten açık.
- Çadır zaten yanıyor.

### `src/battle/freeShape.ts` (17)

- Altıgen harita dışında.
- Büyücü haritada değil.
- ‹› ilk altıgen olamaz (‹›).
- İlk altıgen görülemiyor: arada ‹› var.
- Serbest şekil yalnızca haritalı savaşta.
- ‹›: alan için en az bir altıgen seç.
- ‹›: en çok ‹› altıgen.
- Aynı altıgen iki kez seçilemez.
- ‹›: altıgenler tek parça olmalı (her biri bir başkasına bitişik).
- ‹›: sınır doldu (‹›).
- Seçili alana bitişik değil.
- Bu altıgeni çıkarmak alanı ikiye böler.
- ‹›: duvar en çok ‹› altıgen (‹› ft).
- Duvar harita dışına taşamaz.
- Duvar yolu aynı altıgenden iki kez geçemez.
- Duvar yolunun altıgenleri birbirine bitişik olmalı.
- Duvar yolu yalnızca son altıgene bitişik uzar.

### `src/battle/gemImza.ts` (10)

- Bu yaratığın taş ejderha imzası yok.
- Zaten toprağın altında.
- Yerde değil.
- Bu zemin kazılamaz (taş, döşeme, su ya da engel).
- Bu tur yüzeyde kalmalı (art arda en çok bir tur yer altında).
- Zaten görünmez.
- Canı yarıya indi: görünmezlik kırıldı.
- Uçamıyor.
- Daha yükseğe çıkamaz (tavan ya da uçuş sınırı).
- Kalkan zaten açık.

### `src/battle/girdap.ts` (4)

- ‹› yalnızca haritalı savaşta.
- Girdap bir yaratığın altıgenine açılır: hedef seç.
- Hedefe açık yol yok (‹›).
- Bilinmeyen seçenek: ‹›.

### `src/battle/grapple.ts` (6)

- Hızı 0 (Grappled, Restrained, Paralyzed…): ayağa kalkamaz.
- Hızı 0: ayağa kalkamaz.
- Ayağa kalkacak kadar hareket kalmadı (hızın yarısı gerekir).
- Yakalanmış değil.
- Freedom of Movement: kurtulmak için 5 ft hareket gerekli.
- sürüklenemedi

### `src/battle/hedefSor.ts` (1)

- ‹› alanın dışında veya tam siper arkasında.

### `src/battle/heldItems.ts` (7)

- Eşya bırakma bu kural sürümünde yok.
- Bu eşya elinde değil.
- Yerden alma bu kural sürümünde yok.
- Yerde alınacak eşya yok.
- Eşyaya bitişik olmalısın.
- Bu tur nesne etkileşimini kullandın; ikinci etkileşim Utilize ister: ‹›
- Bu tur nesne etkileşimini kullandın; eylemin de yok.

### `src/battle/highlands.ts` (9)

- Kola bitişik olmalısın.
- Kolun bağlı olduğu kapı yok (kırılmış).
- Kapının altıgeninde yaratık var: kapanmaz.
- Balistaya bitişik olmalısın.
- Balista zaten yüklü.
- Balista boş: önce yüklenmeli.
- Balista hedefi yok.
- Kendine ateş edemezsin.
- Hedef görünmüyor: araya ‹› giriyor.

### `src/battle/hpPool.ts` (5)

- Can havuzu en az iki yaratıkla kurulur.
- Yaratık zaten bir can havuzunda.
- Ölü ya da kaybolmuş yaratık havuza katılamaz.
- Havuz HP 1 ile azami arasında olmalı.
- Bu kimlikte bir havuz var.

### `src/battle/ignite.ts` (3)

- Yanıcı hane hedeflemesi kapalı (Game Master).
- Bu altıgende tutuşacak bir şey yok.
- Altıgen görünmüyor: araya ‹› giriyor.

### `src/battle/imza.ts` (10)

- ‹›: imza alt sınıf ev kuralı kapalı.
- Incapacitated iken kullanılamaz.
- ‹›: yalnız ‹› sürerken.
- ‹› yalnızca açık gökyüzü altında çalışır.
- ‹›: bu kural sürümünde yok.
- ‹› tepkisini kullandı.
- Havuz için en az iki bağlı ve havuzsuz dost gerekir.
- Bir dost seç.
- Varış altıgenini seç.
- Dost en çok ‹› ft yer değiştirir.

### `src/battle/imza122.ts` (3)

- Halatı Çek: bu kural sürümünde yok.
- Zıpkınlı hedef yok (önce bir silah isabetiyle zıpkınla).
- ‹› ağ için fazla büyük.

### `src/battle/imza54.ts` (6)

- Nesnenin altıgenini seç.
- Orada nesne yok.
- Bu nesne zihinle taşınamayacak kadar ağır ya da sabit.
- Yetişen Yol sürmüyor.
- Bu tur zaten ışınlandın.
- Dostun yanında boş yer yok.

### `src/battle/imza54x.ts` (1)

- Bir altıgen seç.

### `src/battle/imzaHarita.ts` (9)

- Harita dışında.
- Geçici engeller kapalı (Game Master anahtarı).
- Yaratığın üzerine duvar çizilemez.
- Oraya duvar çizilemez.
- Geçilmez altıgen işaretlenemez.
- Kuşbakışı Plan sürmüyor.
- Bu tur yerleştirme hakkın bitti.
- Dost zaten orada.
- Varış altıgeni dolu.

### `src/battle/items.ts` (9)

- Bu eşya savaşta kullanılmaz.
- ‹› kalmadı.
- ‹› bu kural sürümünde ya da Game Master ayarında kullanılmaz.
- Hedef yok.
- Fırlatma bir düşmana.
- Hedef alınamaz.
- Hedef ‹› ft içinde olmalı.
- Silahını zehirlemek için kendini seç.
- Yalnızca kendine ya da bir dosta.

### `src/battle/kaleKapi.ts` (16)

- Kapıyı yalnızca Game Master açar.
- Bu haritada kale kapısı yok.
- Kapı zaten açık.
- Köprü zaten indi.
- ‹› köprüyü tutmaya hazırlanmamış.
- ‹› zaten köprüyü tutmaya hazır.
- Köprüyü tutmak için köprünün altında durmalı.
- Köprüyü en çok ‹› kişi tutar.
- Önce köprü inmeli.
- Kepenk zaten kalkık.
- Kepengi kaldırmak için bitişik olmalı.
- ‹› bu tur kepengi zaten denedi.
- Önce kepenk kalkmalı.
- Kilit bozuldu: kapı artık yalnız kırılarak açılır.
- Kilidi açmak için kapıya bitişik olmalı.
- Kilit açmak için Thieves' Tools gerekir.

### `src/battle/karadul.ts` (8)

- ‹›: Karadul Çemberi ev kuralı kapalı.
- Başka bir biçimdesin.
- ‹›: kullanım kalmadı (kısa dinlenmede yenilenir).
- Örümcek biçimi bulunamadı.
- Bir düşman seç.
- ‹› insansı ya da canavar değil.
- ‹› zaten büyülenmiş.
- Aynı anda büyüleyebileceğin hedef sınırı doldu (CHA).

### `src/battle/karar101.ts` (9)

- ‹›: yakalama tutarken iki elli silah kullanılamaz (önce yakalamayı bırak).
- Yakalamayı bırakma 101+ savaşta.
- Bu yaratığı tutmuyorsun.
- Takıp çıkarılacak kalkan yok.
- Eylem kullanıldı (kalkan tak/çıkar Utilize eylemi).
- Kalkanı takmak için boş el gerekir.
- Yere yatma komutu 101+ savaşta.
- Zaten yerde (Prone).
- Hızı 0: yere yatamaz.

### `src/battle/leash.ts` (2)

- Bir hedef seçmelisin.
- Ayakta bir düşman seçmelisin.

### `src/battle/mapcommands.ts` (13)

- ‹›: söndürme
- Batağa saplanmış değil.
- Bu haritada batak yok.
- Yalnızca bir müttefik çekilebilir.
- ‹› batağa saplanmış değil.
- Çekmek için bitişik olmalı.
- Kapıyı yalnızca GM açıp kapatır.
- Burada kapı yok.
- Kapı kırık: kapanmaz.
- Kapı zaten kapalı.
- Kapının altında biri var: kapanmaz.
- Kırılacak kapalı kapı yok.
- Kapı erişim dışında (‹› ft).

### `src/battle/maprules.ts` (12)

- Karanlık: ‹› görülmüyor.
- Görülmeyen hedef (karanlık)
- Karanlıktan saldıran
- ‹›: ‹› altıgenden uzağı görülmez (‹›).
- ‹›: rüzgâra karşı
- Harita olaylarını yalnızca GM tetikler.
- Haritalı savaş sürmüyor.
- Bu haritada "‹›" olayı yok.
- Patlamanın merkez altıgeni seçilmeli.
- Lav yükselmesi ‹›. turdan başlar.
- Lav yükselmesi zaten uyarıldı: bir sonraki tur başında olacak.
- Lava dönecek kıyı altıgeni kalmadı.

### `src/battle/martial.ts` (4)

- Bonus eylemle Unarmed Strike yok (Martial Arts zırhsız ve kalkansızken).
- Focus Point kalmadı.
- Flurry of Blows için Unarmed Strike gerekir (zırhsız ve kalkansız).
- Dostuna saldıramazsın.

### `src/battle/mastery.ts` (1)

- Reckless Attack (hedef)

### `src/battle/mc3.ts` (3)

- ‹›: tabanın büyüsü; kullanım hakkı kalmadı.
- Ayrı Pact havuzu yok.
- Pact yuvası kalmadı.

### `src/battle/monsterAbilities.ts` (3)

- ‹›: Rage sürerken büyü yapılamaz.
- ‹›: kullanım hakkı yok ya da şarj olmadı.
- ‹› şu an kullanılamaz (uygun hedef ya da koşul yok).

### `src/battle/monsters.ts` (10)

- Böyle bir saldırı yok.
- ‹› en çok ‹› kez.
- Ek kullanım hakkı aşıldı.
- ‹› bu Multiattack'ta bir kez.
- ‹› bu yaratığın Multiattack'ında yok.
- Multiattack en çok ‹› saldırı.
- Multiattack seçeneklerinden birini seç: ‹›.
- ‹› yapılamadı.
- ‹› saldırısı yok.
- Bu yaratığın Multiattack'ı yok.

### `src/battle/morale.ts` (6)

- Moral (tam mod) kapalı.
- Kendini toparlayamazsın.
- Önce kendin toparlanmalısın.
- Yalnızca dost karakter toparlanır.
- ‹› çökmüş değil.
- ‹› çok uzakta (en çok ‹› ft).

### `src/battle/mounted.ts` (2)

- Binekten düşme
- Binekte kaldı

### `src/battle/movement.ts` (39)

- Harita dışı.
- ‹› uygun değil (‹›).
- ‹›: gövde ‹› çapasında kat döşemesini aşıyor (‹›).
- ‹›: gövde ‹› çapasında döşemenin kenarından taşıyor (‹›).
- Yerleştirme yalnızca kurulum aşamasında yapılır.
- ‹› kendi başlangıç bölgende değil.
- Savaşı yalnızca GM başlatabilir.
- Savaş zaten başladı.
- Henüz yerleşmeyenler var: ‹›.
- Bu savaşta harita yok.
- Batağa saplandı: çıkmak için Athletics (Çık) ya da bir müttefik çekmeli.
- Yarıktasın: önce tırman.
- ‹› lav: gönüllü olarak girilemez.
- ‹› geçilmez (‹›).
- Dikkatli hareket yalnız dar kenarı olan haritada.
- Dar geçit: ‹› gövdesiyle ‹› yoluna sığmıyor.
- ‹› için yol yok.
- Zıplama yüksekliği 0 ft (3 + STR değiştiricisi; durarak yarısı).
- Bu tur zaten yüksek zıpladın.
- Yükseklik katmanlı haritada yüksek zıplama komşu yüksek altıgene yapılır.
- Havadayken zıplanmaz.
- Tasma: bağlı olduğu yaratıktan daha uzağa gidemez.
- ‹›: ‹› bu alana isteyerek giremez‹›.
-  (ya da çıkamaz)
- Atlama düz bir doğrultuda olmalı.
- ‹› üzerine inilemez (‹›).
- Komşu altıgene atlanmaz, yürüyerek geçilir.
- ‹›: yürüyen merdivenden yukarı atlanmaz.
- Aradaki ‹› üstünden atlanamaz (‹›).
- İniş altıgeni ‹› lav: atlama reddedildi.
- zorlu araziye düştü
- Batıkken yalnız derin suya atlanır (‹›).
- Yer altındayken yalnız kazılabilir zemine atlanır (‹›).
- ‹› hücresi dolu (‹›, ‹› ft).
- Aynı adaya atlanmaz: yürüyerek gidilir.
- Hat üçüncü bir adanın ya da kayanın üstünden geçiyor: adayı atlayıp ileri gidilemez.
- Hedef adada düşman var (‹›): ada atlaması reddedildi.
- Hızın 0: atlanamaz.
- Ada atlaması hareketin yerine geçer: bu tur yürüdükten sonra atlanamaz.

### `src/battle/nesneAgirlik.ts` (5)

- Çok ağır: ‹› lb, senin boş kapasiten ‹› lb. ‹› kişi gerekir (bitişik yardım edebilecek: ‹›).
- Nesnenin ağırlığını yalnızca Game Master değiştirir.
- Nesne ağırlığı bu kural sürümünde yok.
- Nesne yok.
- Ağırlık ‹›–‹› lb olmalı.

### `src/battle/objectMotion.ts` (7)

- Nesne hareketi kapalı.
- Bu nesne fırlatılamaz.
- En çok ‹› ft fırlatılabilir.
- Hedef altıgen dolu.
- Nesne hareketi kapalı (Game Master anahtarı "Nesne hareketi").
- Bu nesne fırlatılamayacak kadar ağır.
- Nesne kendi yerine fırlatılamaz.

### `src/battle/objects.ts` (20)

- Nesneyi yalnızca Game Master yerleştirir.
- Nesne yalnızca haritalı savaşta.
- Bu altıgende nesne yok.
- ‹› üstüne nesne konmaz.
- Altıgende yaratık var.
- Nesne erişim dışında (‹› ft).
- Nesne görünmüyor: araya ‹› giriyor.
- Bu nesne bırakılmaz.
- Nesneyi taşımıyorsun.
- Kapı kilitli.
- Kapının altıgeninde yaratık var.
- Kapı kilitli değil.
- Kol zaten çekili.
- Masa zaten devrik.
- Mangal zaten devrik.
- Kor bitişik bir altıgene dökülür.
- Oraya dökülmez.
- Bu nesne taşınmaz.
- Nesneyi biri taşıyor.
- Bu savaşçı nesne taşımaz.

### `src/battle/paket/index.ts` (3)

- Ayakta değil.
- ‹›: koşul sağlanmıyor.
- Bir hedef seç.

### `src/battle/paket/p11cast.ts` (4)

- Büyü kitabı yok.
- Büyü bu yaratıktan çıkamaz.
- Büyü saklanamaz (özellik ya da kullanım yok).
- Zaten saklı bir büyü var.

### `src/battle/paket/p12.ts` (10)

- ‹›: liste seçilmedi (oluşturucuda ‹› büyü seç).
- ‹›: eylemin kullanıldı (büyü yapılamaz).
- ‹›: önce seçilen büyüyü yap.
- ‹›: listedeki büyülerin geçerli hedefi yok (kullanım harcanmadı).
- ‹›: geçerli büyü yok.
- ‹›: etkin vertigo yok (öfkeye gir).
- ‹›: etkin satır ışınlanma değil.
- ‹›: bedava ışınlanma kullanıldı.
- ‹›: etkin satır yinelenmez.
- Bu özellik bu kural sürümünde yok.

### `src/battle/possession.ts` (15)

- ‹› zaten bir bedende.
- ‹›: yalnızca ‹› ele geçirilebilir.
- ‹›: ‹› ft içinde olmalı.
- ‹› ‹› hedefini görmüyor.
- ‹› bu ele geçirmeye bağışık (savaş sonuna dek).
- ‹› zaten ele geçirilmiş.
- ‹› Protection from Evil and Good ile korunuyor: ele geçirilemez.
- ‹› ‹› alanıyla korunuyor: ele geçirilemez.
- ‹› bir bedende: yalnızca bedeni bırakabilir.
- ‹› ele geçirilmiş: beden yalnızca ele geçirenin eylemlerini yapar.
- Ele geçirmeyi yalnızca Game Master bitirir.
- ‹› ele geçirilmiş değil.
- ‹›: ele geçirme Hallow alanında bastırılmış; beden şu an ele geçirenin değil.
- ‹› henüz yerleşmedi.
- ‹›: merkez ‹› ft içinde olmalı.

### `src/battle/rage.ts` (7)

- Rage özelliği yok.
- Ağır zırhla Rage başlatılamaz.
- Rage kalmadı.
- Reckless Attack özelliği yok.
- Reckless Attack turun ilk saldırısından önce seçilir.
- Reckless Attack zaten etkin.
- süresi doldu

### `src/battle/range.ts` (13)

- ‹› dokunulamaz: hedef alınamaz.
- ‹› kayıtsız (Calm Emotions): ‹› hedef alınamaz.
- ‹› büyülenmiş (Charmed): ‹› hedef alınamaz.
- Yer tahmini (görülmeyen hedef)
- ‹› görünmez ve yeri bilinmiyor: hedef seçilemez.
- ‹› karanlıkta: ışıksız (Lightless), hedef alınamaz.
- ‹› su altında: yalnız batık bir saldırgan yakın dövüş saldırısı yapabilir.
- ‹›: arada kat döşemesi ya da Forcecage kutusu var.
- Gizlenmiş saldıran
- Hedef erişim dışında: ‹›, erişim ‹› ft.
- Şiddetli rüzgâra karşı
- Hedef görülemiyor: arada ‹› var.
- Hedefe ulaşılamıyor: arada ‹› var.

### `src/battle/ready.ts` (17)

- Hazırla bu kural sürümünde yok (sürüm 90 ve üstü).
- Hazırla yalnızca haritalı savaşta.
- ‹› haritada değil: hazırlanamaz.
- Zaten hazırlanmış bir eylem var.
- Tetik altıgenini seç.
- Tetikleyen bir düşman olmalı.
- Bu saldırı seçeneği yok.
- Bu saldırı hazırlanamaz.
- Bu durumda saldırı hazırlanamaz.
- Bu saldırıda Cunning Strike hazırlanamaz.
- Bu yanıt bu kural sürümünde yok (sürüm 104 ve üstü).
- Hareket hedefini seç.
- Kullanılacak nesneyi seç.
- Büyü bulunamadı: ‹›
- ‹› hazırlanamaz: döküm süresi eylem olmalı.
- Wild Shape biçiminde büyü hazırlanamaz.
- Rage sürerken büyü hazırlanamaz (konsantrasyon sürdürülemez).

### `src/battle/s2spells.ts` (3)

- Elinde alev bıçağı yok.
- Bıçak zaten bırakıldı.
- ‹› çok ağır (≈‹› lb; en çok ‹›).

### `src/battle/seenTargets.ts` (1)

- ‹›: hedefi görmen gerekir; ‹› görülmüyor.

### `src/battle/shift.ts` (2)

- Serbest kayma hakkın yok.
- En çok ‹› ft kayabilirsin.

### `src/battle/slots.ts` (1)

- Uygun büyü slotu kalmadı.

### `src/battle/sorcerer.ts` (22)

- Bu Metamagic seçeneği bilinmiyor: ‹›.
- Bir büyüye tek Metamagic (Sorcery Incarnate etkinken iki).
- Sorcery Point yetmiyor (‹› gerekli).
- İkiz büyü: kullanım kalmadı.
- Hızlı büyü: kullanım kalmadı.
- Hızlı büyü yalnız cantrip için.
- Hızlı büyü bu okulun büyüsüne değil.
- Hızlı büyü: önce bu tur bir silah saldırısı yap.
- Quickened Spell yalnızca eylemle yapılan büyüde.
- Extended Spell en az 1 dakika süren büyüde.
- Empowered Spell hasar zarı olan büyüde.
- Twinned Spell yalnızca yukarı slotta ek hedef alan büyüde.
- Heightened Spell save isteyen büyüde.
- Careful Spell save isteyen büyüde.
- Seeking Spell saldırı zarı olan büyüde.
- Transmuted Spell Acid, Cold, Fire, Lightning, Poison ya da Thunder hasarlı büyüde.
- Transmuted Spell: geçersiz tür.
- Font of Magic yok.
- ‹›. seviye slot yok.
- En çok 5. seviye slot yaratılır.
- ‹›. seviye slot için Sorcerer seviyesi en az ‹›.
- ‹› Sorcery Point gerekli.

### `src/battle/soyEtki.ts` (2)

- ‹›: ağır zırhla kullanılamaz.
- ‹›: orta zırhla kullanılamaz.

### `src/battle/spells.ts` (57)

- Alan büyüsü yalnızca haritalı savaşta.
- Bu büyünün save türü tanımlı değil.
- Büyü bulunamadı.
- ‹› tepki büyüsüdür: yalnız tetiklenince (tepki olarak) yapılır.
- Wild Shape biçiminde büyü yapılamaz.
- ‹›: Wild Shape biçiminde bedelli ya da tükenen malzemeli büyü yapılamaz (Beast Spells).
- ‹› slotsuz yalnızca kendine.
- One with Shadows: yalnızca loş ışıkta ya da karanlıkta (ışıksız altıgende).
- ‹› savaşta çalışmıyor: ‹›
- Bu büyünün mekaniği tanımlı değil.
- ‹› yalnızca büyücüyü etkiler.
- ‹› metal bir nesne tutmuyor ya da giymiyor.
- ‹› ‹›. slotta en çok ‹› hedef.
- ‹›: o altıgende (başkasının taşımadığı) bir nesne yok.
- ‹›: başkasının taşıdığı nesneye yapılamaz.
- ‹›: nesneye dokunmalısın (bitişik).
- ‹› en çok ‹› hedef.
- ‹› için elde bir silah olmalı.
- Taşınacak alan yok.
- Tekrarlanacak bir konsantrasyon büyüsü yok.
- ‹›: taşımak için bir altıgen seç.
- ‹›: yön seçimi bu kural sürümünde yok.
- Yön için başka bir yaratık seç.
- ‹›: büyülenmiş hedef yok.
- ‹› sonraki turlarda tekrarlanır.
- ‹› yalnızca ilk hedefe (‹›) tekrarlanır.
- ‹›: ‹› bu büyüye karşı save'i başardı, yeniden hedeflenemez.
- ‹›: en çok ‹› dost.
- ‹› yalnızca istekli dostları götürür.
- ‹› el ele değil (büyücüye ya da zincire ‹› ft).
- ‹› üstünde değil.
- ‹›: seçenek seçilmedi.
- ‹›: alan tanımı yok.
- ‹› yalnızca büyücünün kendisine.
- ‹›: büyücü de hedeflerden biri olmalı.
- ‹› yalnızca dostlara (ya da kendine).
- ‹› yalnızca düşmanlara.
- ‹› yalnızca: ‹›.
- ‹› zırh giyiyor: ‹› yapılamaz.
- ‹› sağır (Deafened): ‹› duyulmaz.
- ‹›: hedefler ‹› ft'lik bir küpün içinde olmalı.
- ‹› yalnızca dostlara.
- ‹› çağrılmış yaratığa yapılmaz.
- ‹› üzerinde ‹› ile kaldırılacak bu sakatlık yok.
- ‹› üzerinde kaldırılacak ‹› etki yok.
- ‹› ölmekte değil.
- ‹› ölü değil.
- ‹› bir dakikadan (10 tur) uzun süre önce öldü.
- Bu büyünün ışınlanma verisi yok.
- Işınlanılacak altıgeni seçmelisin.
- ‹›: yanında götürülecek dost 5 ft içinde olmalı.
- ‹›: hedef 5 ft içinde olmalı.
- ‹› üzerinde bu türlerden gelen Charmed/Frightened yok.
- ‹›: Dismissal yalnızca ‹›.
- Tree Stride sürmüyor.
- ‹›: 5 ft hareket kalmadı.
- Yalnızca ayaktaki bir dosta (ya da kendine).

### `src/battle/spells69.ts` (3)

- 6.–9. seviye büyüler kapalı (Game Master: spells69).
- Antimagic Field içinde büyü yapılamaz.
- Wish: kopyalanacak 8. seviye ya da altı bir büyü seçmelisin.

### `src/battle/sphere.ts` (10)

- Küreyi yuvarlamak bu kural sürümünde yok.
- Kürenin içinde değilsin.
- Küre taşınıyor.
- Küre oraya yuvarlanamaz (en çok ‹› ft).
- Küreyi taşımak bu kural sürümünde yok.
- Hedef bir kürenin içinde değil.
- Bu küreyi taşımıyorsun.
- Küre bitişikte olmalı.
- Küre zaten taşınıyor.
- Kürenin içinden taşıyamazsın.

### `src/battle/stealth.ts` (5)

- Gizlenme yalnızca haritalı savaşta yapılır.
- bir düşman
- görmediğin bir düşman
- Karanlık (gece)
- Arama yalnızca haritalı savaşta yapılır.

### `src/battle/steed.ts` (6)

- Bu at bu bonus eylemi yapamaz (tür ya da kullanılmış).
- Healing Touch: 5 ft içinde olmalı.
- Ölü iyileşmez.
- Fell Glare bir düşmana.
- Fell Glare: 60 ft içinde olmalı.
- ‹› görülmüyor.

### `src/battle/stunning.ts` (4)

- Stunning Strike yok.
- Stunning Strike bu tur denendi (turda bir kez).
- Önce bu tur Monk silahı ya da Unarmed Strike ile vurmalısın.
- Yalnızca bu tur vurduğun hedefe.

### `src/battle/summons.ts` (15)

- Çağırma yeri dolu (‹›).
- ‹›: çağırma verisi yok.
- ‹› savaştan önce (kurulumda) yapılır.
- Savaş henüz başlamadı.
- Önce çağıranı yerleştir.
- Geçersiz seçim: ‹›.
- Geçersiz familiar biçimi: ‹›.
- Bu kural sürümünde yok.
- Emir verilecek yaratık yok.
- Bu tur zaten emir verdin.
- Bonus eylemle taşınacak bir çağrı yok.
- ‹› ‹› yaratığına ulaşamıyor.
- ‹› oraya gidemez (en çok ‹› ft).
- ‹› çarptırılamaz.
- Çarpılacak yaratık çağrının bitişiğinde olmalı.

### `src/battle/swallow92.ts` (1)

- ‹›: ‹› midedeyken kullanılamaz.

### `src/battle/telekinesis.ts` (5)

- Telekinesis yalnızca haritalı savaşta.
- ‹› sonraki turlarda yeniden kullanılır.
- Hedef seçmelisin (yaratık ya da nesne).
- Nesnenin taşınacağı altıgeni seç.
- ‹›: Gargantuan yaratık taşınamaz.

### `src/battle/teleport.ts` (6)

- Zaten oradasın.
- Işınlanma engelli (Gamma aurası).
- Tree Stride: başlangıç ve varış yerinin yanında ağaç olmalı.
- ‹› loş ya da karanlık değil.
- ‹› görülmüyor (‹›).
- ‹› karanlıkta, görülmüyor.

### `src/battle/terraform.ts` (12)

- Hedef altıgeni seç.
- Passwall taş ya da ahşap bir yüzeye yapılır.
- Yüzey görülmüyor (‹›).
- Stone Shape dokunmayla (bitişik).
- Mühürlenecek kapalı kapı yok.
- Taş bir bölüm (duvar, sütun, dikit) seç.
- Alanda yükselecek durgun (sığ) su yok.
- Yarılacak derin su yok.
- Girdap derin suyun ortasında olmalı.
- Bilinmeyen biçim.
- Değişecek bir şey yok.
- Değişecek altıgende bir yaratık var.

### `src/battle/teslim.ts` (11)

- Yalnız düşman teslim olur.
- Çağrılan yaratık teslim olmaz: sahibi teslim olunca kaybolur.
- ‹› zaten teslim oldu.
- ‹› zaten yenildi.
- ‹› haritada değil.
- Teslimi yalnız Game Master kabul eder.
- Teslim bu kayıtta yok (daha yeni bir kural sürümü gerekir).
- Teslim olan düşman seçilmedi.
- Kararı yalnız Game Master verir.
- Karar savaş bitince verilir.
- Teslim olan yok.

### `src/battle/underwater.ts` (2)

- boğulma (su altı)
- nefes aldı

### `src/battle/walls.ts` (2)

- Duvar paneli yok.
- Panel erişim dışında.

### `src/battle/warlock.ts` (4)

- Eldritch Smite yok.
- Bu tur pact silahıyla isabet yok.
- Eldritch Smite turda bir kez.
- Pact Magic slotu yok.

### `src/battle/wilds.ts` (4)

- Yazıt zaten çözüldü.
- Kaya yığınına bitişik olmalısın.
- Kazan zaten söndü.
- Mangal zaten sönük.

### `src/battle/yeniImza.ts` (2)

- ‹› yığıldı: baş haykırıyor
- Under the Ice: buzu kırıp çıkıyor

### `src/battle/yeniImzaCore.ts` (1)

- ‹› bonus eylemle yalnız ormanlık zeminde gizlenir (Forest Only).

### `src/battle/zihinAtlama.ts` (14)

- zaten içinde
- düşman değil
- ayakta değil
- ele geçirilmiş
- başka bir zihin içinde
- otomatik başarısız
- ‹›: zihin zinciri bu tur kesildi.
- ‹›: zihin atlama güvenlik tavanı (‹› deneme/tur).
- ‹›: atlanacak zihin yok.
- ‹›: zihni bir konakta değil.
- ‹›: zihnindeki ‹› yalnız yürür ve Attack eylemiyle saldırır.
- ‹› yalnız kendi dostlarına saldırır (zihnindeki ‹›).
- ‹›: bedeni boş (zihni ‹› içinde).
- ‹›: zihnindeki ‹› yalnız saldırır ve hareket eder.

### `src/battle/zones.ts` (9)

- Görülmeyen hedef (yoğun örtü)
- Görülmeyen saldıran (yoğun örtü)
- Görülmeyen hedef (arada yoğun örtü)
- Görülmeyen saldıran (arada yoğun örtü)
- ‹›: hedef altıgen seç.
- ‹›: bütün alan dışarıda bırakılamaz.
- ‹›: taşınacak alan yok.
- ‹› en çok ‹› ft taşınır.
- ‹› boş bir altıgende belirmeli.

### `src/map/effects.ts` (1)

- ‹›: effects bir liste olmalı

### `src/rules/conditions.ts` (11)

- Yüksek zemin avantajı
- Alçak zemin dezavantajı
- Saldıran ‹›
- Saldıran yakalanmış (yakalayan dışına)
- Saldıran görünmez
- Hedef görünmez
- Hedef yerde (‹›)
- 5 ft içinden
- 5 ft dışından
- Hedef uyuyor (yakından)
- Hedef kaçınıyor

### `src/rules/faz2Schema.ts` (4)

- ‹›: "bagisik" ya da "direnc" olmalı
- ‹›: 0–9 tam sayı olmalı
- ‹›: 1–‹› geçişlik liste olmalı
- ‹›: nesne olmalı

### `src/rules/heroicInspiration.ts` (2)

- Karakter bulunamadı.
- Ölü karaktere Heroic Inspiration verilmez.

### `src/rules/modes.ts` (1)

- Su altında piercing olmayan yakın dövüş
