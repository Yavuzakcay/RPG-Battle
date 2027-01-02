# Kararlar

Projede alınan içerik ve kural kararlarının kaydı. En yeni karar en üstte.

18 Aralık 2026'dan eski kararlar `docs/kararlar/<yıl-ay>.md` dosyalarındadır.

## 2027-01-02 — ELDIVEN-AILESI: dövüş eldiveni ailesi (kural sürümü 234)

**İstek (kullanıcı, onaylı):** yeni silah ailesi `starhunger-gauntlet`, 7 evre, ana yer; Monk (bütün alt sınıflar) ve Warlock'ta yalnız Glargin. Ayrı silah saldırısı açmaz: bonusu ve taşı silahsız vuruşa işler. Zar değişmez, el dolmaz, Wild Shape ve Polymorph'ta işlemez, aynı türden bonus toplanmaz. 233 ve altı savaş ve kayıtlar aynen.

**Uygulama:** aile `data/esya-aileleri.json` `eldiven` → `scripts/esya-aileleri.mjs`; kural `src/battle/eldiven.ts`. Hazır donanım: Glargin ve Open Hand Monk'ta ana yerde eldiven (`data/alt-sinif-esya.json`; Glargin'in `bosEller` istisnası kalktı). Kayıt sürümü değişmedi.

**Yorumlar:**
- **Uyum:** ailelerin hiçbir evresi uyum istemiyor; eldiven de istemez. Kural yine de bağlı: uyum isteyen bir evre çıkarsa uyumsuzken bonus ve taş çalışmaz (test).
- **Toplanmama** bütün silahlara işleyen eşya bonuslarını da kapsar (Dexterous Silk Gloves, windstep sandaletleri, dövüş ve ayak sargıları): silahsız vuruşta büyük olan geçer, öteki silahlarda eşyanın bonusu aynen. Başka türden ek zar (Force, öteki element) kalır. Sınıf özelliği ve büyü bonusu eşya değildir, toplanır.
- **1. evre** (+0) taşsızken büyülü sayılmaz; taşlıyken sayılır (öbür ailelerle aynı).
- **Open Hand'in** düz silahlarından Spear'ın yerini eldiven alır, Dagger kalır; yan yeri chakram.
- Yapay zekâ, eldivenli savaşçıda silah taşlarını da puana katar; eldivensiz savaşçının kararları değişmedi.

## 2027-01-01 — EMMARE-KAMILE: iki CR 40 varlık (kural sürümü 233)

**İstek (kullanıcı, mekanikler onaylı):** Nefs-i Emmare / The Commanding Self (Fiend) ve Nefs-i Kâmile / The Perfected Self (Celestial). Gargantuan, AC 25, 1600 can, +20, DC 28, 400.000 XP, 6 Legendary Resistance, 5 efsanevi eylem. Her 200 can kaybında bir eşik: Emmare'nin gücü kapanır, Kâmile'ninki açılır; 800 canda biçim 2. Can 1'e inince çıplak ruh ve Teklif. 232 ve altı savaş aynen.

**Uygulama:** kayıt `scripts/yeni-canavarlar.mjs` + `scripts/lib/yeni-imza.mjs` (sayılar ve metin `YeniOzel.nefs`); durum tek süren etkide (`ActiveEffect.nefs`), kancalar `src/battle/nefs.ts`, güç hesabı `nefsCore.ts`. Var olan yollar: aura, Sanctuary, Dominate, Dispel, tepki ve seçim istemi. Yeni: pasif aura `speedHalf`, istem tetiği `offer`. Kayıt sürümü değişmedi.

**Yorumlar:**
- **Teklif'ten sonra güçler:** çıplak ruhta hepsi durur; her kabul bir güç açar. Emmare'de son kapanandan geriye (Gazab, Cebin…), hiç kapanmayan Hodbin de döner. Kâmile'de yalnız kabulle açılanlar çalışır: önce Yavuz, sonra Mahir…
- **Geçilen eşik** kabulden sonra yeniden işlemez; varlık 200 canla ikinci biçiminde döner.
- **Çıplak ruh** hedef alınmaz, Incapacitated sayılır (efsanevi eylem de yok).
- **Ret** varlık çıplak ruh kaldıkça geçerlidir; bir kabulden sonra herkese yeniden sorulur. Çözülme, ayaktaki bütün özgür kahramanlar reddedince hemen işler.
- **Rafet** ölen kahramanı da kaldırır; kahraman zaten onun tarafındayken 0 cana düşerse kalkmaz, partiye döner. Serbest kalma, hasardan sonra WIS.
- **DC 20 (kullanıcı kararı, onay):** Candan'ı aşma ve Kâmile'nin tarafından kendine gelme (Rafet ya da Teklif'i kabul). Öteki bütün kurtarmalar DC 28 (`bagDc`, `dc`).
- **Kabulde büyü yuvası:** harcanmış en yüksek yuva; yoksa Pact yuvası; ikisi de doluysa yalnız can.
- **Semiz** yalnız saldırı hasarından; **Haris** her iyileşmeden, tur sınırı yok. **Hodbin'in Command'ı** Grovel'dır ve Fettan'ın hedefinden başkasına gider; Emmare'nin gövdesi sığmadığı için ulaşamadığı kahramana Approach'tur ve başka hedef yoksa büyülediğine de gider. Ölçümde bulundu: dar geçitteki son kahraman Charmed ve Frightened kalınca iki taraf da bir şey yapmıyor, savaş bitmiyordu. Varlığın kendi korkusu bu zorlanan yürüyüşü durdurmaz (`mind.ts`).
- **Yalın** büyü saldırılarını da kapsar.
- **İstekte olmayan seçimler:** saldırı adları ve zarları (6d10+9, 15 ft), hız 50 ft, Charmed/Exhaustion/Frightened/Prone bağışıklığı, Fettan ve Command menzili 60 ft, temalar (Emmare Derinlikler, Kâmile Yerleşimler).

**Ölçüm** (`harita/belgeler/DENGE.md`; ayar yapılmadı): 20. seviye partiye karşı 20'şer savaş, hepsi bitti, parti hiç kazanamadı, Teklif hiç açılmadı.

**Oda:** Teklif öteki tepkiler gibi sorulur: 20 saniye yanıt gelmezse ret sayılır. Oyuncu odada yoksa Game Master'a sorulur; soru açıkken düşerse Game Master yanıtlayabilir (`src/screens/nefsOda.test.ts`).

**Çizim:** dört jeton `public/boss/nefs-i-*.webp`.

## 2027-01-01 — KOZMIK-BESLI: beş yeni boss (kural sürümü 232)

**İstek (kullanıcı, mekanikler onaylı):** Mah-ı Mevt / The Grave Moon (CR 25), Karabasan / The Nightcoil (CR 23), Fecr-i Kâzip / The False Dawn (CR 22), Hiçlik Billuru / The Null Prism (CR 22), Kefen Kurdu / The Shroudworm Host (CR 21). Hepsinde 3 efsanevi eylem ve 3 Legendary Resistance. Game Master listesinde ve Dungeondex'te; Akın'da yok. 231 ve altındaki savaşlar aynı.

**Uygulama:** kayıt `scripts/yeni-canavarlar.mjs` + `scripts/lib/yeni-imza.mjs`; kancalar `src/battle/kozmik5.ts` (ölü kaldırma, Ay Yağmuru, Fener Işığı). Ortak yollara dört ek: pasif aura `noReactions`, yetenekte `faz`, rider koşulu `faz2Frightened`, `compelEvents` güvenli yürüyüş. Kayıt sürümü değişmedi.

**Yorumlar:**
- **Fener Işığı** sıradan karanlıkta görülür; büyülü karanlık ve yoğun örtü keser. Yürüyüş lav, tuzak, hasar alanı ve uçurum kenarından kaçınır, güvenli yol yoksa durur; kurban kalan turunu oynar.
- **Açık gözler** ("kimse ondan saklanamaz"): 300 ft Truesight; gizlenen de ona karşı avantaj almaz.
- **İskeletler** Mah-ı Mevt'in kendi turunun başında kalkar, sıraları onun ardındadır. Ay Yağmuru'nun üç dairesi çakışmaz, yalnız düşmanlara işler.
- **Kefen Kurdu** aynı anda bir kişi yutar; içeriden 40 hasar kusturur.
- **Yalancı Tan** (Fecr, biçim 2) en çok düşmanı kapsayan yöne kendisi döner.
- **Can ve DC ayarı** (istekteki tek ayar hakkı): Karabasan 400 → 540 can, DC 22 → 23; Fecr-i Kâzip 380 → 570, DC 21 → 22; Hiçlik Billuru 330 → 520, DC 21 → 22; Kefen Kurdu 380 → 440. Mah-ı Mevt istendiği gibi. Ardından kullanıcı isteğiyle yalnız hasar arttı (Karabasan ve Kefen ≈ %20, Fecr ve Billur ≈ %10–15): Billur %63, Kefen Kurdu %63, Fecr %80, Karabasan %90 (hedef %40–75). Son ikisi test aşamasına kaldı (DENGE.md).

**Çizim:** yedi jeton `public/boss/`; Fecr'in fenerlerindeki pembe hale kesimde temizlendi (`hale`), çizim değişmedi.

## 2027-01-01 — ASTROLOG-BURC: Astrolog'un Burç Ruhu (kural sürümü 231)

**İstek (kullanıcı):** Astrolog 3. seviyede 12 burçtan birini seçer, uzun dinlenmede değiştirir; ruh yalnız görünür (hedef, altıgen ve sıra yok). Astrolog 0 HP ya da Incapacitated iken bonus çalışmaz. 230 ve altındaki savaşlarda özellik yok. Denge ölçülmedi (istek gereği).

**Uygulama:** veri `data/burclar.json`; seçim karakterde `featureChoices` (`src/rules/burc.ts`); savaşta savaşçıda `burc` ve reducer sonunda eşitlenen süren etki (`src/battle/burc.ts` `syncBurc`). Bonuslar motorda var olan alanlarla; yeni iki alan: `concBonusEk` (Terazi), `zorluYok` (Oğlak). Başak `data/imza.json` eylemi (`virgo-heal`, kaynak `imzaBurcSifa`).

**Yorumlar:**
- **Yay:** "menzilli" silaha da büyüye de uygulanır; yakın dövüş büyü saldırısı +1 almaz.
- **Akrep:** Unarmed Strike silah sayılmaz. Çok ışınlı büyüde (Eldritch Blast) yalnız ilk isabete; işaret büyünün olayına yazılır. Kritikte zar iki kat (öbür ek zarlar gibi).
- **Göksel Uyanış (Celestial):** aynı işaret yoluyla 231'den beri büyü saldırısında da turda bir (çok ışınlı büyü, Spiritual Weapon); 230 ve altında ışın başına işlemeye devam eder.
- **Terazi:** +2, eşyadan gelen konsantrasyon bonusuna eklenir.
- **Kova:** 30 ft, Yardım'ın üç kullanımında da geçerli (düşmana karşı, dostu sarsma, kontrole yardım).
- **Boğa:** çoklu sınıfta yalnız Warlock seviyesi; başka geçici can varsa büyüğü kalır (SRD).
- **Oğlak:** batak ve derin kar da zorlu arazi sayılır.
- **Aslan:** "dost" aynı taraftaki canlı yaratık; birden çok Aslan birikmez.
- Burcu boş eski Astrolog Koç olur ve bir kez bildirilir. Kara Malek'in Astrolog seviyesine Terazi verildi (konsantrasyon büyücüsü); 231 savaşında konsantrasyonu +2.

**Görsel:** 12 ikon `public/burc/` (`node scripts/burc-ikon.mjs`, mevcut eşya ikonu kesimi). Yay'ın tepesindeki ayrı ok kullanıcı isteğiyle alınmadı. Savaşta ruh jetonun solunda, can çubuğunun üstünde ve rozetlerin altında; hareketi azaltta sabit.

## 2027-01-01 — YUZEY-ASIT: asit gölü tek şekil olarak çizilir (yalnız görünüm)

- Bitişik altıgenler (tek altıgen de) aynı yöntemle tek göl: kıyı dış sınırdan hesaplanır, yumuşatılır ve dünya koordinatlı gürültüyle dalgalanır (`src/ui/surfaceLake.ts`); taş kenar yok, parlak sarı-yeşil çizgi ve dışında yumuşak yanık izi.
- İç dolgu: su dokusunun asit yeşiline boyanmış kopyası (`doku/asit-su-1|2`, `scripts/asit-doku.py`; su dosyaları aynı) ve seyrek, kodla çizilen kabarcıklar. Kaynak asit çizimleri (iri pikselli) oyunda kullanılmaz; `yuzey-asit-1..3` kesimi PR’a girmedi.
- Yanındaki başka yüzey dış sınır sayılır: asit geçiş maskesine ve şeritlere girmez. Diğer yüzeylerin çizimi aynı.
- Dungeondex görsel eşlemesinde asit yüzeyi kaydı yok. Kural, hasar, kural sürümü ve kayıt sürümü değişmedi.

## 2027-01-01 — UC-ALT-GORSEL: Dans Koleji, Binbir Suret ve Glargin görselleri (yalnız görünüm)

- 60 jeton: Dans = bard ID10, Binbir Suret = warlock WL-12, Glargin = warlock WL-13 (yeni hücreler; var olan jetona yazılmadı). Kesim `scripts/jeton-uc-alt-gorsel.py`.
- Ten maskesi 42 jeton (`data/maske-duzelt.json`; kırmızı elbise, kuşak ve kastanyet tende değil), Dragonborn pul maskesi ve kanat kökü 6, Celestial hale konumu 6 (yalnız yeni kayıtlar eklendi).
- 3 yadigâr ikonu (güç yok) ve 6 gövde ikonu (L6, L7). Kemer tokasının fırça izli kayış uçları manifestte `zeminBoya` ile kesildi (`scripts/esya-ikon.mjs`: dikdörtgene isteğe bağlı beşinci değer, renk). Gövde sayfasında `sınıf/altsınıf` sahibi sayfanın sınıfını ezer.
- Kural sürümü ve kayıt sürümü değişmedi.
## KOZMIK-IKI: Glargin ve Biçimlenemeyen Sima (kural sürümü 230)

**İstek (kullanıcı, 2026-12-31 ve 2027-01-01):** iki yeni boss. Glargin CR 24, AC 22, 520 HP; Biçimlenemeyen Sima (EN The Unshapen Visage) CR 20, AC 20, 335 HP ve yarı canda iki Sima Parçası. Üç yeni kural onaylı: Açlık, Yüz Alma'nın kurtarması ve üç kişi sınırı, parçaların Sima ile dağılması. Glargin düzeltmesi: Fly 30 ft (hover), alçak süzülme görünümü, can çubuğu figürün altında, yapay zekâ partinin yakınında.

**Güçler var olan yollardan:** tutma, yutma, çekme, Recharge alanları, ölüm patlaması, yarı can fazı, Command, Confusion, efsanevi eylemler ve Corrosive Form. Yeni olan yalnız onaylı üç kural.

**Yorumlar:**
- **Açlık:** kazanç komut bitince ölçülür; aynı komutta birden çok düşman iyileşirse en çok kazanan sayılır. Yarısı aşağı yuvarlanır. Geçici can sayılmaz. Hak her turda yenilenir.
- **Süzülme 5 ft:** istek "en çok 10 ft" ve "yakın dövüşçüler vurabilsin" idi. 10 ft'te 5 ft erişimli silah ulaşmıyor, 5 ft'te ulaşıyor; sınır bu yüzden 5 ft (Malek'in süzülmesiyle aynı sistem). Lav, asit ve uçurum üstünde turunu bitirmez.
- **Sima çoklu saldırısı:** önce dokunaçla çeker, sonra iki Yalancı Kol vurur.
- **Akış (efsanevi):** fırsat saldırısı doğurmaz. Öbür türlü motor 60 ft'lik dokunacı "erişimde" sayıp yürümüyordu.
- **Corrosive Form:** 229'a dek kalıcı büyülü silahı da aşındırıyordu; 230'dan beri bütün oozelarda yalnız büyüsüz silah. Eski savaşlar aynen.
- **Glargin'in ayarı (iki hak da kullanıldı):** istenen 520 can ve DC 24 ile partinin içinde süzülürken parti %21 kazandı. 460 can + DC 22 → %44; 430 can + DC 22 → %57 (hedef %45–70). AC, isabet ve hasar aynı. Sima ayarsız %57.
- **Ölçüm seviyesi:** dört kişilik partinin SRD High bütçesine en yakın seviye Sima için 14 (24.800 / 25.000 XP). Glargin 20'de ölçüldü: bütçede 18 ile 19 arasında.

**Ek (kullanıcı, 2027-01-01):** Vaşincap Large yerine Small (`scripts/fuzyon-canavarlar.ts` istisnası); 229 ve altındaki savaşlarda Large kalır (`data/srd-duzeltme.json`). CR, can, AC, hız ve saldırılar aynı.

**Eklenmedi:** büyüsüz zırhın aşınması. Motor savaşçının zırhının büyülü olup olmadığını bilmiyor; var olan zırh aşındırma kuralı büyülü zırhı da aşındırıyor.

**Görünüm:** yeşil zeminden kesim, Glargin'in taşları duruyor, Sima'nın arka kolu opak. Can çubuğu yalnız bu iki görselde figürün altına alındı; öbür Huge bosslarda çubuk eskisi gibi figürün ortasında.

## GLARGIN-MIDE: midede bağışıklık, direnç ve Geğirti (kural sürümü 229)

**İstek (kullanıcı, 2026-12-31):** Glargin'in mide kuralına iki ek; 228 ve altı aynen. (1) Bağışıklık ve direnç mide hesabından önce, dolu ve boş midede aynı: bütün hasar türlerine ve durumlarına bağışık büyü işlemez ve mideye gitmez; bağışık parça sayılmaz; kalan bütün hasar türlerine dirençliyse yarı yer (yukarı, en az 1); yutma sınırı ve Hazım gerçek seviyeden. (2) 6. seviyede Geğirti (EN Belch): bonus eylemle yeterlilik bonusu kadar yer (en çok midedeki), kısa ya da uzun dinlenmede bir kez; yapay zekâ en çok 3 boş yer kaldıysa ve büyü yapabilen düşman varsa kullanır. (3) Kart ve günlük metinleri; Binbir Suret'in Kimliksiz kartında "Charmed olmazsın; bu, hasara karşı koruma sağlamaz."

**Uygulama:** `src/battle/glarginProfil.ts` (kayıt `mideKanca.ts`). Büyünün ne getirdiği zar sonucundan değil kendi verisinden okunur (yapıldığı sürümün mekaniği), böylece isabette, ıskada ve başarılı kurtulmada aynı. Bağışıklık ve direnç yalnız motorun sorgularından: `profileIn` (büyü direnci dahil), `immuneTo`, `wardedFrom`, Uyku için Elf/Exhaustion (`uykusuz.ts`, `spells.ts` ile ortak).

**Yorumlar:**
- İtme, yavaşlatma, dezavantaj gibi durum adı olmayan etkiler "bütün durum/etkiler"e girer: böyle bir parçası olan büyü bağışık sayılmaz, mideye gider (buz bağışığına Thunderwave değil; itmesi olan her büyü gibi). Profilin tanımadığı alan da böyle sayılır (eski davranış).
- Zemin, duvar ve alan geometrisi sayılmaz (yutma onları değiştirmiyordu). Moonbeam'in biçim döndürmesi yalnız biçim değiştirmişken sayılır.
- Emilen hasar türü (absorb) bağışıklık sayılmadı.
- Mide kilitliyken ya da büyü yutma sınırının üstündeyken ek bir şey yapılmaz: bağışıklığı motor zaten uygular.

**Ekler (kullanıcı, 2026-12-31; PR #350 incelemesinden sonra, aynı sürüm 229; kod ve Thunderwave yorumu onaylı):**
1. Call Lightning hatası: yapım artık olayın etiketiyle ("… (tekrar)") değil büyünün adıyla tanınır (`yutma.ts` `buyuAdi`: tutulan ya da konsantrasyondaki büyü; iz de adla yazılır). Sürdürülen öbür büyüler (Heat Metal, Vampiric Touch, Sunbeam, Eyebite, Telekinesis, Moonbeam) testte; aynı yolu kullandıkları için hepsi bu düzeltmenin altında.
2. 0 HP'de mide çalışmaz (yutma, yer, taşma yok; daha önce yutulmuş kalıcı alan da o sırada işler).
3. Aç El zarı Warlock seviyesiyle ve ellere göre (tablo belge ve kartta). Zar saldırı anında okunur; silahı bırakınca ya da kalkanı çıkarınca büyür.
4. Dans Koleji: 3'te Finesse Martial yakın dövüş yetkinliği; savaşa 1 Ritim; yürümeyen tur 1 düşürür; 6'da Extra Attack.
5. Gerçek Suret 8d10.

**Eklerde yorumlar:**
- **Birleştirme öncesi düzeltme (kullanıcı, 2026-12-31):** eli yalnız elde tutulan silah, kalkan ve büyü odağı doldurur; kendi kartında "elini doldurmaz" yazan eşya (küçük asa, yan silah yerindeki aileler, Katlanır Kalkan) boş eli bozmaz. Bugün silah olmayan elde tutulan odak kaydı yok (elde tutulan asa ve madalyon silahtır), bu yüzden ayrı odak işareti kaldırıldı.
- Donanım önerisi Glargin'e küçük asa ve Katlanır Kalkan verir; ana silah boş, göz madalyonu önerilmez (`bosEller`). "124 alt sınıfta dört yer dolu" kuralının istisnası yalnız ana silah yeridir. Büyülü öneri kapalıyken öbür sınıflarda olduğu gibi aile eşyası gelmez. Yeniden ölçüm yapılmadı.
- "Eldiven silah ailesi" için tek işaret silah kaydındaki `bosEl`; aile gelince tabanı o kayıt olur.
- Biçimdeyken tablo, biçim saldırısının zarıyla karşılaştırılır (ortalaması büyük olan).

**Denge:** yalnız istenen ölçüm (`harita/belgeler/DENGE.md`: Glargin %36 / %14, Dans Koleji %39 / %5, 3. / 7. seviye ortalaması); başka ayar yapılmadı.

## UC-ALT-SINIF: Dans Koleji, Binbir Suret, Glargin (kural sürümü 228)

**İstek (kullanıcı, 2026-12-31):** üç yeni alt sınıf, herkes seçebilir; yapay zekâ oynayabilsin; jeton ve ikon yok. İki Warlock hamisi yalnız metinde: Glargin sönmek üzere olan aç yıldız, Binbir Suret'inki Biçimlenemeyen Sima (EN the Unshapen Visage).

**Yapı:** KANCA-122'nin alt sınıfları gibi imza alt yapısında (`data/imza.json` ← `scripts/k50-imza-veri.py`), ev kuralına bağlı değil. Alt sınıf 121 → 124 (108 paket + 16 bizim). Kayıt sürümü aynı (yeni olay türü yok). Ayrıntı `docs/imza-alt-siniflar/imza-bard-dans.md`, `imza-warlock-binbir-suret.md`, `imza-warlock-glargin.md`.

**Karar: Glargin'in büyü yutması boss'un büyü bağışıklığı süzgecinin üstünde.** `yutma.ts` aynı olay listesinde o süzgecin ardından çalışır; komut, Hazırla ile salınan ve eylemsiz büyü aynı yoldan. Kalıcı alan tetikte (`zones.ts`), tepki büyüleri kendi yerinde (`reactions.ts`). Mide ve taşma kilidi sınıf kaynağı: savaşlar arası taşınması ve dinlenmede boşalması ek kod istemedi.

**Glargin güçlendirildi (kullanıcı kararı; sürüm 228 içinde):** Dayanıklılık (azami can Warlock seviyesi başına +2, `hpPerLevel`), Attack eyleminden sonra bonus eylemle bir silahsız vuruş daha (`bonus_strike`), turdaki ilk Aç El isabetinde yeterlilik bonusu kadar geçici can. Yorumlar: Attack hangi silahla yapılırsa yapılsın bonus vuruşu açar ve saldırıların arasında da kullanılır; ilk isabet başkasının turundaki fırsat saldırısında ayrıca sayılır; daha yüksek geçici can varsa o kalır; çoklu sınıfta yalnız Warlock seviyesi.

**Frostcrescent Greatsword (228+):** 10 ft yavaşlatma yalnız Ayaz Hilali atışının isabetinde (`hiz` ilkelinde `s228.saldiriAdi`; 222'nin buz kuralıyla aynı). Kılıç yüklüyken atılan başka ok yavaşlatmaz. 227 ve altı aynen.

**Hizalanma metni:** "Yüzsüz Ayna"nın İngilizcesi "Unshapen Mirror".

**Yorumlar (metnin boş bıraktığı yerler; kullanıcı hepsini onayladı):**
- Kandırma Charmed durumu değil (bağışık yaratıkta da işler); senin saldırın ıska geçse de biter, dostununki bitirmez.
- Gerçek Suret tek düşmana. Yeni eş seçilince eski eş biter.
- DC'ler CHA; Geri Kusma'da CON ile CHA'dan yüksek olan.
- Bir yapım mideyi bir kez doldurur (Magic Missile, süren alan, sürdürülen büyü). Alanın zemini, görüşü ve duvarı Glargin'e de aynen; yalnız hasar ve etkisi yutulur. Dostun büyüyle kurduğu aura mideyi doldurmadan işlemez.
- Counterspell, Hellish Rebuke ve Fire Shield karşılığı da yutulur: yapan slotunu ve tepkisini harcar.
- Taşınca Unconscious en çok 1 dakika; hasar ya da sarsma uyandırır.
- "Seviyeli büyü yapamazsın" eşyadan büyüyü ve Invocation büyülerini de kapsar; Mystic Arcanum kalkar.
- Doğal silahta DEX her zaman kullanılır (STR yüksek olsa da). Kalkan zırhsız AC'yi bozmaz.
- Yuvadan Force isabetten sonra ayrı düğme, eylemsiz, en yüksek Pact yuvasıyla; kritikte zar iki kat.
- Açlık Krizi'nin iyileşmesi o sürede verilen bütün hasarın yarısı.
- Hazım'ın kısa dinlenme payı sonraki savaşa taşınır (`CharacterStatus.geciciHp`); karakter listesinde, listede Aktif bir Glargin varken dinlenen her Aktif karaktere. Uzun dinlenmede kalkar.
- Hizalanma katkıları ve Serüven kapıları öneri.

**Oluşturucu:** Glargin'de seviyeli büyü seçtirilmez, "Seviyeli büyü yapamaz, dostunun iyileştirme büyüsü işlemez." uyarısı alt sınıfın altında durur.

**Yapay zekâ:** `src/battle/ai/uc228.ts` ve `imzaAi.ts`. Dostlar Glargin'e iyileştirme büyüsü yapmaz.

**Bekleyen görseller:** üç alt sınıfın jetonları (şimdilik Bard ve Warlock'un taban jetonu), yadigâr ve gövde ikonları.

**Sürüm:** 227 bu iş sürerken birleşen BICIM-KALAN'ın; bizimki 228 (kullanıcı kararı). 227 kayıtları BICIM-KALAN kurallarıyla oynar, üç alt sınıfın özellikleri 228'de başlar.

**Ölçüm:** `harita/belgeler/DENGE.md` "UC-ALT-SINIF". Glargin üç kez ölçüldü: partideki Warlock'un puanları CHA'ya göreyken %13, DEX ve CON'a göre %15, güçlendirmeden sonra aynı puanlarla %21; Zebani %43. Kullanıcı kararıyla başka ayar yapılmadı. Glargin test turunda büyü yapan düşmanlara karşı ve eşyalarla yeniden ölçülecek.

## BICIM-KALAN: füzyon biçiminin yüzmesi, sivrisinek biçiminin yapışması, Polymorph biçim seçici (2026-12-31; kural sürümü 227, kayıt sürümü aynı)

- **Yüzme:** füzyonun yüzme hızı kendi kaydından (`Monster.swim`) Wild Shape ve Polymorph biçimine geçer (`druid.ts` `bicimYuzmeFt`); Game Master anahtarı `bicimYuzme` aynı. SRD Beast'lerinde değer değişmedi. Oluşturucudaki biçim kartı da bu hızı yazar.
- **Yapışma:** Dev Sivrisinek biçimindeki oyuncunun Proboscis'i canavarınkiyle aynı kuraldan (`attach.ts`): isabette yapışır, yapışıkken yeniden sokamaz (fırsat saldırısı da sorulmaz), kendi tur başında 2d4 Necrotic, hedef ya da yanındaki eylemle zarsız ayırır, kendi hareketiyle ayrılır. CR 3 olduğu için yalnız Polymorph'la.
- **Biçim bitince yapışma biter (⚠ yorum):** sivrisinek biçimi düşünce hortum da kalmaz; Polymorph'la başka biçime çevrilen Stirge/Darkmantle/Cloaker için de aynı.
- **Polymorph biçim seçici (yalnız arayüz):** hedef seçilince CR sınırına uyan Beast'ler, arama, Hepsi/Hayvan/Füzyon süzgeci, kartta CR, can, AC, hızlar, saldırılar. Seçilmezse "Otomatik": motorun eski seçimi (düşmana en zayıf, dosta en güçlü SRD Beast'i). Motorda biçimleri aynı listeden gelen True Polymorph ve Shapechange'de de görünür.
- **Bulunan hata (227+ düzeldi):** katalog canavarının (füzyon, boss, Kadim Yaratık) Polymorph sınırı CR 0 sayılıyordu; artık kendi CR'si.
- Yapay zekâ kararı değişmedi. Testler: `src/battle/bicim227.test.ts`, `src/ui/polymorphSecici.test.tsx`, regresyon `src/sim/bicim227Regresyon.test.ts` (227 = 226). Denge ölçülmedi.

## ZEMIN-SRD-2: beş SRD farkı ve tehlike katmanında kar/kum (2026-12-31; kural sürümü 226, kayıt sürümü aynı)

- **Mobilya (F2):** masa, varil ve sandık yalnız kendi boyundaki ve daha küçük yaratığa zorlu (`src/battle/zemin226.ts` `kucukEsya`, `data/zemin-zorlu.json`). Altındaki zemin zorluysa o kalır. Human yurdu aynı.
- **Eğim (F3):** 20° ve üstü rampa zorlu (`map.dikRampa`, ızgaradan derlenir: `rampaEgimi`), basamak normal. Izgara rampasında yeni alan `tur`. Bugünkü 35 rampanın hepsi merdiven, basamak ya da sahanlık; **hiçbir harita değişmedi**, kural yeni haritalar için hazır.
- **Fırtınada uçuş (F5)** iki kat değil; şiddetli rüzgârın indirmesi aynı.
- **Yağmur (F6):** Yağmur da Fırtına gibi alev yüzeyinin hepsini, mangalı ve kazanı söndürür. Tavan altı, çadır yangını ve alev zemini hariç.
- **Kum fırtınası (F7):** Algı zarı dezavantajlı, pasif −5; yoğun yağışla aynı kapıdan (`yogunYagis`), birikmez, çöl yurdu muaf değil.
- F1, F4, F8, F9, F10 olduğu gibi (kullanıcı kararı).
- **Görünüm:** tehlike katmanında yeni tür "Derin kar/kum (zorlu arazi)" (`q`, `d`, `D`). Altıgen bilgisi bu zeminlerin adını ve "zorlu arazi"yi zaten iki dilde yazıyordu.
- **Yorumlar (⚠):** (1) `x` harfi Medium eşya sayılır; (2) kum fırtınası haritanın kendi `sandstorm` kuralında da işler, kar türünde değil; (3) mangal ve kazan yeni tur başında söner, sonradan yakılırsa bir sonraki tur başında yine söner.
- Testler: `src/battle/zemin226.test.ts`, `src/sim/zemin226Regresyon.test.ts` (226 = 225); 225 imzaları #346 ağacıyla aynı ölçüldü. Denge ölçülmedi (kullanıcı kararı).

## ZEMIN-SRD-2 A: 103–124 altınlarındaki 40 kırmızı test (2026-12-31; davranış değişmedi, altınlar yenilenmedi)

- **Bozan birleştirme:** #331 (ALT-SINIF-ESYA, `03a9b0c89`, commit `c04e5087e`). 19 birleştirme noktasında ölçüldü: #299, #330, #333 ve #332'de yeşil, #331 ve sonrasında kırmızı.
- **Sebep:** `combatantFromSheet` savaşçının jetonuna çizilen eşyayı yazar (`avatar.esya`; yalnız görünüm). Altınlar savaşçının bütün alanlarının özetidir. #331 öncesi ve sonrası savaş tam JSON olarak karşılaştırıldı: tek fark bu alan; olaylar, zarlar ve kararlar bire bir aynı. Kural modülleri bu alanı okumaz.
- **Karar:** eski sürümün davranışı değişmediği için düzeltilecek kural yok. Altın da yenilenmedi (eski ağaçtan üretilen kanıt korunur); karşılaştırma `avatar.esya`'yı saymaz (`src/sim/mc3EskiYeni.ts` `esyasizJeton`).

| Test | Adet | Farkın yeri |
|---|---|---|
| "75 savaşçı aynı kurulur" (mc3, srd106, faz2, riderResist108, katalog109, katalog110, sakatlik111, entegrasyon112) | 10 | savaşçı özetinde `avatar.esya` |
| Kâğıt boss imzaları (bossEsya113; aynı testler yz114, yz119, yz121 ve bossAtolye dosyalarında da koşar) | 15 | ilk olaydaki savaşçı kopyasında aynı alan |
| Kâğıt boss imzaları (yz114 6, yz119 3, yz121 3, bossAtolye 3) | 15 | aynı |

## ZEMIN-SRD: zemin ve hava kurallarının SRD 5.2.1 uyumu, ırk yurdu (2026-12-31; kural sürümü 225, kayıt sürümü aynı)

- Karşılaştırma ve düzeltilmeden listelenen farklar (F1–F10): `harita/belgeler/ZEMIN-SRD.md`.
- **Buz:** zorlu arazi; DC 10 DEX save turda ilk girişte ve turuna buzda başlayınca. Başarısızlık yalnız Prone: kalan hareket yanmaz. Yerde olan ve kaymayan (Ice Walk, buz yurdu) atmaz. Buz yüzeyi aynı.
- **Kum ve kar:** kum tepesi `d` ve yeni `D` "Derin kum" (siper yok) zorlu; düz kum normal. Derin kar `q` zaten zorluydu. 224 ve altında `d` ve `i` normal (`ESKI_ZEMIN_224`).
- **Şiddetli rüzgâr** (şiddet 2, Fırtına): silahla menzilli saldırı her yönde dezavantajlı (büyü saldırısı değil), alev yüzeyi ve mangal/kazan söner, sis ve bulut alanları dağılır, turunu havada bitiren uçan düşer. Yapay zekâ önce iner, bu havada yükselmez.
- **Yoğun yağış:** Algı zarı dezavantajlı, pasif −5; birikmez. Eskiden zardan da −5 düşülüyordu.
- **İnce buz:** ağır zırhlının yanı sıra Large ve daha büyük. **Sıcak:** orta ve ağır zırhta zar dezavantajlı; ateşe dirençli ya da bağışık geçer; hasar ve ölçek aynı.
- **Irk yurdu** (`data/biyom.json` `yurt`, `turYurdu`): yalnız zemin ve hava cezasını kaldırır; siper, görüş ve büyüyle açılan zorlu alan herkes gibi. Biçim değiştirmişken işlemez, binekte bineğinki geçer. Wildwood Orc'un `plantWalker`'ı aynen, yurt kaydı yalnız metin. Khadyrga cezası muaf zeminde yok.
- **Haritalar:** dört Buzul haritasında derin kar, beş Çöl haritasında tepe ve derin kum işaretlendi (toplam zorlu alan en çok üçte bir, yollar açık); eski hâller `.s224.harita.json` olarak dondu (`src/sim/zemin225Regresyon.test.ts`).
- **Yorumlar (⚠):** (1) yoğun yağış = Yağmur, Fırtına ve orta/şiddetli kar (Kar, Tipi); hafif kar değil; (2) Levitate altındaki, tırmanan ve tavan altındaki rüzgârdan düşmez; (3) rüzgârın alev ve sis etkisi yeni tur başında işler; duvardaki meşale ve alev zemini `f` sönmez; (4) sıcakta hafif zırhlı ve zırhsız eskisi gibi zar atmaz; (5) buz yurdu buz yüzeyinde de kaydırmaz.
- Testler: `src/battle/zemin225.test.ts` (ırk başına bir satır). Denge ölçülmedi (kullanıcı kararı).

## BIYOM-BINEK: biyom binekleri, eyerli/eyersiz görsel ve lav canlıları (2026-12-27; kural sürümü 224, kayıt sürümü aynı)

- **On üç yeni kayıt.** Füzyon (beş; 62 kayıt, 60 hayvan): Kutup Kangalı (L, CR 2), Sarp Keçi (L, CR 1), Pullu Öküz (L, CR 3), Bazalt Gergedan (H, CR 5), Kor Oriks (L, CR 2). SRD'de olmayan ebeveynin yerinde vekil kaydı; kartta gerçek hayvanın adı yazar. Füzyon olmayan (`data/canavarlar-yeni.json`): Kutup Atı (L, CR 1), Kutup Devesi (L, CR 2), Çöl Ayısı (L, CR 3, vahşi), Kor Aksolotl (L, CR 3), Lav Ejderi'nin üç evresi (CR 2 / 6 / 12, tek çizim), Köz Pirana Sürüsü (M, CR 2). CR tahmini hepsinde etiketle aynı. Kutup Devesi ve Çöl Ayısı'nın füzyon olmaması kullanıcı kararı.
- **Eyer kuralı (yalnız görünüm):** kayıtta tek alan `eyerli`. Jeton ve Dungeondex eyersiz, üstünde binici varken eyerli (`src/ui/binekGorsel.ts`). Çift aynı tuvalde hizalıdır ve ortak kutuyla çizilir (`scripts/jeton-figur.py`); gövde iki hâlde aynı boyda ve yerde. Lav Ejderi, Deve Kuşu, Batak Ağzı ve Giant Toad'un eyerli çizimi yok.
- **Eğitimli binekler (224+):** `data/binek.json` `egitimli224` on dört kimlik. Deve Kuşu 224+ 60 ft, 223 ve altında 30 (`data/srd-duzeltme.json`, `monsterAt`). Düdük kuralı aynı.
- **Biyom alışkanlığı** (`data/biyom.json` `alisik`, `src/battle/biyom.ts`): zemin zorlu sayılmaz, batırmaz. Buz ve kar: Kutup Kangalı, Kutup Atı, Kutup Devesi. Kum: Camel, Deve Kuşu, Kutup Devesi, Çöl Ayısı. Çamur ve batak: Giant Toad, Batak Ağzı. Kartta "Alışkın zemin" satırı. Kum oyunda zaten zorlu arazi değil: bugün kartta görünür, savaşta fark yaratmaz. Buzda kayma (`ice` kuralının zarı) zorlu arazi olmadığı için alışık yaratığa da işler.
- **Lav, üç işaret** (`data/biyom.json` `lav`): `yuzer` (Lav Ejderi, Köz Pirana), `yurur` (Kor Aksolotl), `dayanir` (Bazalt Gergedan, Kor Oriks: giremez, lava gelince ateşe bağışık herkes gibi).
- **Lav kuralı (kullanıcı kararı):** lav canlısı ve onun sırtındaki binici dışında herkes, lava nasıl gelirse gelsin (itme, düşme, atlama, ışınlanma, düdük, lav yükselmesi, uçuşun ya da biçimin bitmesi, bineğinden düşme) tek denetimden geçer (`src/battle/lav.ts` `lavSonucu`). *Kıyılı* lav (gövdenin bir altıgeninden 5 ft içinde durulabilir kara): 10d10 ateş, sonra en yakın boş kıyı; 0 cana inerse kıyıda normal ölüm kuralı. *Kıyısız* lav: anında ölüm. *Ateşe bağışık*: kıyılıda hasarsız kıyıya çıkar, kıyısızda saplanır.
- **Saplanma:** bataklık kuralının sayıları (`data/biyom.json` `lavSaplanma`; test derin batakla eşitliğini denetler): sayaç 1'den başlar, tur başında artar, 3'te batıp ölür; eylemle Athletics DC 12 ya da bitişik dostun çekmesi (DC 12) en yakın boş kıyıya çıkarır. Hasar ve Poisoned yok. Aynı `escape` ve `pull` komutları, aynı Çık ve Çek düğmeleri; aynı sayaç alanı (`mapStatus.sink`).
- **Binici:** yüzen ya da yürüyen bineğin sırtında lavdan ve kenar ısısından zarar görmez, ateş büyüsü yakar. Lavın üstünde inemez, yalnız bitişik karaya. Orada düşerse, bineği ölür ya da kaybolursa, ya da lav canlısı biçimi biterse lav kuralı herkes gibi işler: kıyılıda 10d10, kıyısızda ölüm.
- **Hız:** lavda lav hızı, karada yürüme hızı; lavdan çıkınca artan hız karada kullanılmaz.
- **Yorumlar (⚠):** (1) lav canlısı olmayan bineğin sırtındaki kişi bineğiyle lava gelirse ikisi de kendi sonucunu alır: kıyılıda birlikte çıkarlar, kıyısızda ateşe bağışık olmayan ölür; (2) haritada boş kıyı kalmadıysa altıgen kıyısız sayılır, duvarın arkasındaki kara kıyı sayılmaz; (3) uzun itme lavın üstünden sürükler, sonucu durduğu altıgen belirler, öte yana varan da 10d10 alıp kıyıya çıkar; (4) saplananı çekerken binicinin lav bineğinin gövdesi de bitişik sayılır (3 ft haritada biniciye Large bineğin üstünden başka türlü sıra gelmez); (5) pirana lavı olan haritada yalnız lava konur ve çağrılır, bineğe binmez; lavsız haritada karaya konabilir ama 5 ft hızıyla neredeyse yerinde kalır.
- **Yapay zekâ:** lav canlıları lavdan yol bulur, pirana lavda kalıp kıyıya yaklaşanı kovalar. Kıyısız lava itmeyi öldürücü sayar ve önce onu dener; kıyıya yanmadan çıkacak hedefi itmeyi fırsat saymaz. Saplanınca çıkmayı dener.
- **Mamut Ayı:** görselin sol kenarındaki pembe kalıntı temizlendi.
- Kilitler: `src/battle/lav224.test.ts` (gerçek Lav Salonu'nda tam savaş dahil), `src/ui/eyer.test.ts`, `src/sim/biyom224Regresyon.test.ts` (224 = 223), `src/ui/lavSaplanma.test.tsx` (itme önizleme kartı); lav haritalarında 223 imzası ana dalla aynı ölçüldü (Volkan senaryoları, 5 ft ve 3 ft). Tarayıcı `scripts/binek-e2e.mjs --bolum biyom`.
- Denge ölçülmedi (kullanıcı kararı).

## KARADUL-ADLARI: Karadul Çemberi'nin dört biçimine ad ve unvan (2026-12-27; yalnız görünen ad, kural sürümü ve kayıt sürümü aynı)

| kimlik | ad (TR = EN) | unvan TR | unvan EN |
|---|---|---|---|
| `karadul-genc` | Vesh | İlk Fısıltı | First Whisper |
| `karadul-dikenli` | Veshra | Bin Diken | Thousand Thorns |
| `karadul-hayalet` | Veshrath | Yarısı Burada Olmayan | The Half-Absent |
| `karadul-ana` | Veshrathul Vidua | Ölü Yıldızların Dulu | Widow of Dead Stars |

- **Neden bu adlar** (kullanıcı kararı): druid örümceğe dönüşmez; öbür taraftaki bir varlık bedeninden geçer. Druid güçlendikçe daha çoğu gelir, ad da onunla uzar: ad uzadıkça varlık tamamlanır. "Tul" Eski Türkçede, "vidua" Latincede dul demek; son ad karadulu iki dilde söyler.
- 14. seviye özelliğinin adı da Veshrathul Vidua. Alt sınıfın ve öteki özelliklerin adı aynı. Örümcek Biçimi açıklaması bu anlatımla başlar; kuralı yok.
- **Ad ve unvan birlikte:** biçim kartı, Dungeondex ve dönüşüm düğmesi (`unvan`, `src/ui/karadulAdi.ts`). Günlükte ve savaş çekmecesinde yalnız ad. Jeton ve sıra şeridi biçim adı değil karakterin adını taşır; kısaltma ("Veshrathul") bugün hiçbir yerde gerekmiyor.
- **Eski kayıt:** savaşta yazılı eski ad açılışta kimlikten yenilenir (`src/app/karadulAdlari.ts`); aynı adı taşıyan karaktere dokunulmaz.
- Kimlikler, dosya adları ve sayılar değişmedi; regresyon imzaları aynı, altın dosya güncellenmedi. Aşağıdaki KARADUL-BICIM kaydı yeni adlarla yazıldı.
## BINEK-DENIZ-HAVA: deniz ve hava binekleri, Mercan Ejderi (2026-12-27; kural sürümü 223, kayıt sürümü aynı)

- **Yedi yeni kayıt:** füzyon Samur Vatoz (H, CR 2), Mercan Kaplumbağası (H, CR 5) ve Mercan Ejderi'nin üç evresi (Genç L CR 2, yetişkin H CR 6, Ulu H CR 12); füzyon olmayan Gece Kuzgunu ve Ak Kartal (L, CR 2, `data/canavarlar-yeni.json`). Üç evre tek çizimi kullanır ve füzyon sayısında bir hayvandır: 57 kayıt, 55 hayvan. CR tahmini yedisinde de etiketle aynı.
- **Eğitimli binekler (223+):** `data/binek.json` `egitimli223` on bir kimlik. Genç ve Ulu Mercan Ejderi de listede (aile bir bütün). 222 ve altında eski liste. Boy kuralı ve tek binici kuralı değişmedi.
- **Kontrollü binekle tam hareket:** binicinin havalanma, inme, dalma, tırmanma ve aşağı atlama komutu bineğine gider (223+). Düşme, nefes ve yığın boyu kuralları aynı. Derin sudaki binici mevcut su altı silah kuralına tabi kalır.
- **Mercan Kabuğu (Coral Shell):** `binekBag` verisi (`scripts/fuzyon-canavarlar.ts` `MERCAN_KABUGU`): binici +2 AC, soğuk direnci, su altında nefes; inince biter. Kodda yaratık kimliği yok.
- **Kontrollü binek istisnası:** bağında `binekEylemi` yazan bineğin o saldırısı binicinin turunda kullanılır. Harcanan bonus eylem bineğindir, binicinin bonus eylemi durur. Recharge bineğindir ve binicinin tur başında atılır. Öteki saldırılar yalnız binicisizken.
- **Düdük:** genel düdükler CR sınırıyla Hippogriff, Griffon ve Pegasus'u da çağırır (`data/duduk.json` `ekYaratik`); yeni düdük yok, Game Master izni aynı. Düdükle gelen yaratık eğitimliyse ya da binek bağı varsa binilince kontrollü; taş ejderhalar da. Pencerede evreler "Mercan Ejderi" ailesi olarak yan yana, "Binek" süzgeci.
- **Binicinin yeri:** `data/binici-yeri.json` (yalnız görünüm, elle): dokuz görselde kalçanın oturduğu nokta; sola bakan binekte aynalanır.
- **İleride (kapsam dışı):** Serüven'de deniz yolculuğu. Samur Vatoz, Mercan Kaplumbağası ve Mercan Ejderi iskele aramadan bütün partiyi taşıyacak, gemiden yavaş gidecek.
- Denge ölçülmedi (kullanıcı kararı).

## YAKIN-KARSILIK: vurulunca verilen karşılıklar ve Ayaz Hilali kartındaki gibi (2026-12-27; kural sürümü 222, kayıt sürümü aynı)

- **Yenilmez Azap (Paladin) ve Işık Zırhı (Monk):** kartı "5 ft içinden sana vuran" diyor; 10 ft erişimle uzaktan vurana artık gelmez (`besFt`). Alt sınıf kartlarında böyle yazan başka karşılık yok. İkisinin kartı yakın dövüş demediği için bitişikten atılan ok yine karşılık görür.
- **Kartı "yakın dövüş" diyen 13 eşya** bitişikten atılan oka, fırlatılan silaha, büyü ışınına ve Magic Missile'a karşılık vermez (`yakinDovus`). Dokunuş büyüsü (Shocking Grasp) yakın dövüş saldırısıdır, karşılık görür. Kartı yakın dövüş demeyenler aynen (Duelist's Signet, Kasırga Bozgunu, Kasırga Öfkesi).
- **Frostcrescent Greatsword:** suyu yalnız Ayaz Hilali atışı dondurur (`saldiriAdi`); yüklüyken düz kılıç vuruşu ve başka silah dondurmaz.
- Veri ilkelde `s222`; saldırı olayında `menzilli` yalnız hedefin böyle bir gücü varsa yazılır, durumu değiştirmez. 221 ve altı aynen. Kilit `src/battle/yakinKarsilik222.test.ts`.
- **Görülen, dokunulmayan:** hilalin 10 ft yavaşlatması, kılıç yüklüyken atılan başka bir oka da biniyor.
- Denge ölçülmedi.

## KARADUL-BICIM: Karadul Çemberi'nin dört örümcek biçimi kendi çizimleriyle, dördüncüsü efsanevi güçte (2026-12-27; kural sürümü 221, kayıt ve oda sürümü aynı)

- **Dört biçim** (`data/karadul.json` `bicimler`): Vesh (3; M, 11 can, AC 13, 40 ft), Veshra (6; L, 26, AC 14, 30 ft), Veshrath (10; L, 45, AC 14, 30 ft), Veshrathul Vidua (14; H, 110 / 17'de 150 / 20'de 200 can, AC 18, 40 ft). İlk üçünün ısırığı eskisi gibi. Biçimler yalnız Karadul'un: canavar listesinde, düdükte, Wild Shape ve Polymorph'ta yok; SRD örümceklerinin kaydı ve jetonu değişmedi.
- **Çizim** (kullanıcı kararı): kaynaklar `karadul-1`, `-2b`, `-3b`, `-4c`; dördü de sağa bakar, çevrilmez. Bacakların moru griye çekildi, mavi göz ve enerji çizgileri kaldı. Ham çizimler depoda yok; kesim `scripts/canavar-kesim.py --veri data/karadul-sayfalar.json` → `public/karadul/`. Haritada görünen genişlik Vesh = 1 iken 1,4 / 2,0 / 3,3; Veshrathul Vidua'nın gövdesi alanının ortasında, bacakları taşabilir (kullanıcı kararı; `data/karadul-figur.json` ← `scripts/karadul-figur.py`; oyun boyu ve kaplanan altıgen aynı); can çubuğu ayağın altında, durum rozetleri başın üstünde. Gövde sığmıyorsa biçime girilmez, nedeni düğmede yazar.
- **Hepsinde** Spider Climb (duvar ve tavan) ve 60 ft Darkvision; Veshrath'ta Phase Spider'ın Ethereal Jaunt'ı.
- **Veshrathul Vidua:** ayrı düğme, bonus eylem, uzun dinlenmede bir (`karadulAna`). Hak bitince Örümcek Biçimi Veshrath'la sürer. Attack eylemi 1 ısırık (2d10) + 2 bacak darbesi (2d8 piercing, 10 ft). Karadul Zehri, Tatlı Tuzak ve Son Öpücük yalnız ısırıkta. Legendary Resistance 2, biçimden çıkınca kalanı düşer. Turda 3 efsanevi eylem kendiliğinden: Bacak Darbesi, Sıçrayış (hızın yarısı + darbe), Ağ Sağanağı (turda bir; 15 ft, yalnız düşmanlar, DEX, 3d8 poison ve Restrained; kurtulana yarım hasar).
- **Ağ Sağanağı'nda kurtulan** yarım hasar alır, Restrained olmaz (kullanıcı kararı). DENGE.md'deki ölçüm bundan önceki kodla (kurtulan hasarsız); yinelenmedi.
- **Öbür boyut cümlesi** ("bacaklarının yarısı öbür boyutta") Veshrath ve Veshrathul Vidua açıklamasında; yalnız anlatım, kuralı yok.
- **Boss değildir:** boss çubuğu, boss müziği, yönetilememe gibi kurallar ona işlemez (`bossEfsanevi`, `efsaneviYaratik`).
- **Yapay zekâ** Veshrathul Vidua'yı düşmanların toplam canı partinin toplam en yüksek canının dörtte üçüne ulaşıyorsa ya da karşıda efsanevi eylemli bir yaratık varsa, bir düşman 60 ft içindeyken açar (`yz`), biçim canı bitene dek bırakmaz; erişimde düşman varken ısırık ve bacakla vurur. Öteki üç biçimi eskisi gibi slotu varken bırakıp büyüye döner.
- **Çoklu sınıfta** Karadul'un kendi sınıf seviyesi geçer.
- **220 ve altı** savaş, kayıt ve replay eski üç biçimle aynen (altın imzalar görev öncesi ağaçtan). Ölçüm DENGE.md'de; ayar yapılmadı.
## HASAR-YUZEY: eşyanın buzu, "bu silahla" ve "5 ft içinden" kartındaki gibi (2026-12-27; kural sürümü 220, kayıt sürümü aynı)

- **Snowburst Ring ve Hoarfrost Staff:** 30 ft'ten uzaktaki hedefe verilen soğuk hasarı da buz açar (`yuzeyOlustur`'un yazılmamış 30 ft sınırı).
- **Hoarfrost Staff:** yalnız hedefin su altıgeni donar; yazılmamış yarıçap 5 ft sayıldığı için 7 altıgen donuyordu. **Frostcrescent Greatsword**'un hilali aynı hatayı taşıyordu ("su altıgenini dondurur"), o da tek altıgen.
- Veri ilkelde `s220`; 219 ve altı aynen. Koda eşya kimliği yazılmadı.
- **Tarama (test olarak kaldı, `src/battle/hasarYuzey220.test.ts`):** kendiliğinden çalışan bütün eşya güçleri (hasar verince, büyü yapınca, öldürünce, kritikte, vurulunca, tepkiyle; katalog, SRD, silah ve kalkan aileleri, taşlar). Veride menzil ve yarıçap açıkça yazar ve kartta geçer; motorda 35 ve 60 ft'teki sonuç 25 ft'tekiyle aynı. Yadigârların ayrı gücü yok (yalnız ad ve ikon). Başka gizli sınır çıkmadı.
- **"Bu silahla" yazan güç yalnız o silahın vuruşuyla çalışır (`buSilahla`):** Marshal's Banner Longsword, Crimson Whisper, Flame-Siphon Greatsword (0 HP'ye düşürünce) ve Vigil Halberd (fırsat saldırısında durdurma). Vuruşa onunla gelen ekler ve Graze dahil; büyü, başka silah ve süren hasar değil. Fırsat saldırısıyla düşürünce de çalışır (eskiden yalnız kendi komutunla).
- **Silaha sürülen dokuz kaplama** (sekiz yağ/zehir ve Venomkiss Pendant) her silahta işliyordu; artık sürüldükten sonra ilk saldırılan silaha bağlanır (`kaplama`; Buzul Kaplama Yağı'nın kuralına yakın). Unarmed Strike'a sürülmez. Süreceği silahı seçtirmek ayrı bir istem isterdi, eklenmedi.
- **"5 ft içinden" yazan karşılık yalnız saldıran saldırı anında 5 ft içindeyse gelir (`besFt`):** 13 eşya (Frostbite Dagger, Venomcarapace Scale, Barkweave Breastplate, Sparkmesh Chain Shirt, Scorched Iron Plate, Forcewave Chain Mail, Soulmender Monk Vest, Walking Bastion Shield, Cinderback Shield, Solitude Knight Plate, Frostmist, Cindermoth ve Thunderskin Cloak). Zırhların sabit karşı hasarı (`retort`) zaten 5 ft'e bakıyordu.
- Silahın vuruşu olaya yeni alan eklemeden iz bırakır (`trait_turn`, `pk-iz:<güç>`; yaprak `src/battle/silahIzi220.ts`). Test ve kart ↔ veri kilidi `src/battle/buSilahla220.test.ts`.
- **Dokunulmadı:** iki alt sınıf gücü (Paladin Yenilmez Azap, Monk Işık Zırhı) de "5 ft içinden" yazıp 10 ft'ten vurana çalışıyor; bitişikten atılan ok "yakın dövüş darbesi" sayılıyor; Frostcrescent yüklüyken düz kılıç vuruşu da suyu donduruyor.

## ZAR-KESIM-7: yedi zar setinde kenar temizliği (2026-12-27; yalnız görünüm, kural ve kayıt sürümü aynı)

- **Setler:** `sinif-cleric`, `sinif-druid`, `sinif-paladin`, `irk-celestial`, `dusman-iblis`, `dusman-lich`, `item-kum-saati`. Ham dosyalar değişmedi; ayar `data/zar-kesim.json` `cizgi`, kesim `outlineSegment` (`scripts/lib/zar-kesim.mjs`).
- **Yöntem:** parıltı yumuşak geçişli, zarın pikselleri keskin kenarlı olduğundan kenardan dolgu keskin kenarda durur; parıltının tamamı atılır. Dış çizgiyi koyuluk eşiğiyle aramak denendi, yetmedi: kimi basamak kahverengi, Druid ve Lich'te çizginin yerinde yaprak ya da alev var. Yaprak, boynuz ve alev kaldı; Lich alevinin ayrık uçları `kopuk` renk kuralıyla zara katılır; Druid'in ayrık ışıltıları parıltı sayılıp atıldı. Kenardaki macenta saçak yansızlandı.
- **Kum Saati:** camın içinden görünen macenta yerine açık mavi yarı saydam cam (`cam`); kum ve altın çizgiler aynen.
- **Kanıt:** kesici 80 setin hepsinde yeniden çalıştırıldı; öteki 73 setin 511 dosyası bayt bayt aynı. Test `src/ui/zarKesim7.test.ts` bu 73 setin özetini sabitler (`src/ui/zarOzet.json`); bir set bilerek yeniden kesilirse yalnız onun satırı güncellenir.

## EJDER-ADLARI: taş ejderha evre adları ve korunan iç kimlikler (2026-12-27; kural, kayıt ve oda sürümü aynı)

- **Adlar (kullanıcı kararı):** beş hatta Yavru -tiny → **-dust**, Genç -nair → **-shard**, Yetişkin -nite → **-lith**, Kadim -zar → **-tain** (Alphadust … Gammatain). Kimlikler (alphlet, alphyr, alphadrake, alphawyrm …) ve dosya adları aynı. 119 ve 131 altındaki eski kural katmanları da yeni adı taşır. Bu dosyadaki eski kararlar ve denge raporları (`boss-denge-olcum.json` dahil) eski adla kaldı.
- **Eski kayıtlı savaş** yeni adla açılır (`src/app/ejderAdlari.ts`): savaşçı, günlük ve etkiler birlikte çevrilir, durum aynı kalır. Aynı adı bir oyuncu karakteri ya da başka yaratık taşıyorsa o ad o kayıtta değişmez. Boss atölyesinde adı değiştirilmemiş şablon kopyası ve ölüm kaydındaki öldüren de yeni adla görünür.
- **Kanıt:** 20 ejderha × 5 kural sürümü (119, 131, 134, 159, 217) = 100 savaş, 10.228 olay, eski ve yeni ağaçta: ad çevrilince olaylar birebir aynı. Eski ağacın yazdığı 100 kaydın hepsi yeni kodda aynı durumla açıldı. Ad ayrıca `casterTag`'e küçük harfle girer; hiçbir ortam anahtar sözcüğüyle eşleşmez. Regresyon altınlarının hiçbiri değişmedi, güncelleme gerekmedi.
- **İç kimlikler (ek):** üç düşman zarı teması `dusman-cok-gozlu`, `dusman-zihin-agi`, `dusman-denizanasi`; dünya haritasında Yeşil Höyük `yesil_hoyuk` / `yer_yesil_hoyuk`. Görünen adlar ve çizimler aynı. Eski kimlikler tek yerde: `data/eski-kimlik.json`; cihaz kayıtları, karakter dosyası ve oda kopyası okunurken çevrilir (`src/app/eskiKimlik.ts`), zar ve kesim betikleri de eski adlı ham dosyayı tanır.
- **Depo taraması** (`src/data/korunanAdlar.test.ts`): beş korunan ad metinde ve dosya adında yasak; muaf yalnız eşleme ve testin kendi listesi. Bunun için bu dosyanın eski girdilerindeki 8 satırda ve altı eski belgede yalnız o sözcükler görünen adlarıyla değişti; kararlar aynı.

## FIRLATMA-YUZEY: fırlatılan silahın yüzeyi her menzilde (2026-12-27; kural sürümü 219, kayıt sürümü aynı)

- **Hata:** isabetle yüzey açan güç (`yuzeyOlustur`) menzil yazılmamışsa 30 ft ile sınırlıydı; daha uzağa fırlatılan silah isabet ediyor, yüzey sessizce oluşmuyordu.
- **Düzelen:** Tidecaller Trident'in suyu; Mountain-Crusher's Chained Monolith'in çatlağı (kritikte ve Prone düşürünce, 20/60 ft fırlatınca). Kartlarında 30 ft sınırı yok. Veri ilkelde `s219`; 218 ve altı aynen.
- **Bakılan:** fırlatılan ya da menzilli 133 büyülü silahın hepsi (bumeranglar, silah aileleri, yaylar, arbaletler, sapan, üfleme borusu, SRD silahları) 25, 35 ve 60 ft'te karşılaştırıldı: ek hasar, alan hasarı, itme, çekme, durum ve süren etki uzakta da aynı. Kilit `src/battle/firlatmaYuzey219.test.ts`.
- **Dokunulmadı (silah atışı değil):** Snowburst Ring ve Hoarfrost Staff aynı 30 ft sınırına takılıyor: daha uzaktaki hedefe verilen soğuk hasarı buz yüzeyi açmıyor.

## KATALOG-GUC: katalog eşyalarının güçleri kartında yazdığı gibi (2026-12-27; kural sürümü 218, kayıt sürümü 48)

- **Kural (kullanıcı kararı):** kartın `metin` alanı doğrudur, oyun ona uydurulur. `harita/belgeler/KATALOG-TAM.md`'deki 111 güçten 58'i oyunda düzeldi; kalan 53'ü sapma değil ("… kuralları geçerlidir", Donanım'da yuva seçimi) ya da kapsam dışı (Hex'in İhanet Çatlağı ve Karanlık Final'i, Angelic Reprieve Potion). Kilit `src/data/katalogGucKilit.test.ts`: yeni sapma notu yazılamaz.
- **Sürümleme:** ilkelde `s218` katmanı ya da `surumMin: 218` / `surumMax: 217`, eşyada `Item.s218`, karakter hesabında `katalogEski`. 217 ve altı savaş, kayıt ve replay aynen. Bu eşyalar yoksa 218 = 217. Koda eşya kimliği yazılmadı.
- **Kozmik Alev Çatlağı:** tek vuruş ya da büyü ateş ve ışıltı hasarını birlikte taşırsa (Flame Strike, Anka alevi) işaretli güçler (`catlakKapatir`) o turun sonuna dek kapanır, çatlağı açan vuruşta da işlemez. "Tur" o an oynayan yaratığın turudur. Kör Nokta Cübbesi'nde +3 konsantrasyon, Algıdan Silinme ve Zihin Perdesi (tur bitince Invisible geri gelir); Filakteri Sarkacı'nda Kör Nokta Perdesi ve 0 HP kurtuluşu. Mora ikisini de taktığı için aynı kuralla kapanır; Malek'in yedi hâli eşya takmadığı için kapanacak gücü yok.
- **Seçimler var olan istemle:** Gölge Kayması'nın varışı önce yön, sonra altıgen (uzun liste tek ekranda okunmuyor); iyileşecek dostlar, ek Magic Missile oku, sıçrama hedefleri. Kancasız Rng ve yapay zekâ öneriyi kullanır.
- **Özel oklar (altısı):** düğmeden önceden takılmaz, yay ya da arbalet atışında zardan önce sorulur (tetik `ammo`; "Kullanma" düz ok); ıskada da harcanır. Yapay zekâ silahının ortalama hasarıyla düşmeyecek hedefe, en çok hasar ekleyen oku atar; alanı ya da itmesi dostuna değecekse atmaz. Kartında "düğmesiyle takılır" yazan altı ok (Watersplash, Splitflight, Knockdown…) yine düğmeyle takılır.
- **"Bu tur sorma" (kullanıcı kararı):** ok isteminde "Kullanma"nın yanında; o atış düz ok olur, karakterin o turdaki öteki atışlarında sorulmaz, sıra değişince yine sorulur. Yalnız arayüz tercihi (`src/ui/okSorma.ts`): savaş durumuna, olaylara ve kayda yazılmaz (motor "Kullanma" yanıtı alır). Odada düğme yalnız istemin sahibinin cihazında; Game Master onun yerine yanıtlarken görmez. Oklar iki sütunlu, iki düğme telefon çekmecesinde altta sabit.
- **Okların yüzeyi her menzilde:** eskiden 30 ft'ten uzağa atılan okun buharı, buzu ve karanlığı hiç oluşmuyordu; bu altısında ve düğmeyle takılan Watersplash Arrow'da düzeldi. Öteki düğmeli oklarda (Splitflight, Transposition, Spellsever, Knockdown) menzil hatası yok; testle doğrulandı.
- **Riskler ve Kimler kullanamaz:** #327'de oyuna uydurulan on yedi paragraf eski anlamına döndü (TR ve EN); yarım cümleler geri gelmedi.
- Yeni ilkel alanları `harita/belgeler/PAKET-ILKELLER.md`'de; testler `src/battle/katalogGuc218.test.ts`, regresyon `src/sim/katalogGuc218Regresyon.test.ts`. Denge ölçülmedi (kullanıcı kararı).

## FUZYON-56: altı yeni füzyon ve bütün Beast füzyonlar Wild Shape havuzunda (2026-12-27; kural sürümü 217 aynı, kayıt sürümü aynı)

- **Altı füzyon:** Panda Ayı (L, CR 4), Vaşincap (L, CR 2), Tavuskuğu (M, CR 1), Kertenkelebek (M, CR 1/2), Martağan (M, CR 1/4), Uğursuz Arı (S, CR 1/8). Boy ve CR kullanıcı kararı; ortalamanın tutmadığı can, AC, isabet, hasar zarı ve hareket `istisna` alanında (yeni alanlar `hiz`, `saldiri.*.zar`, `saldiri.*.ekZar`). CR tahmini altısında da etiketle aynı.
- **Vekil yeniden kullanılır:** bu altısında "her SRD yaratığı en çok bir füzyonda" kuralı yok. Ebeveyn adında gerçek hayvan yazar.
- **Gösterişli Kuyruk (Dazzling Display):** Korsan Kaptan'ın Büyüleme kalıbı. Eylem, 30 ft, WIS DC 12, Charmed; bir sonraki savaş turunun sonunda ya da hedef hasar alınca biter; Recharge 5–6. Yeni mekanik yok. Motorda kalıbın süresi budur; Korsan Kaptan'ın kartı "sonraki turunun başına dek" yazdığı için oradaki metin motordan biraz kısa (dokunulmadı).
- **Martağan ve Tavuskuğu** ebeveyn ortamlarına ek olarak gemi, ada, Mielikki Gölü ve Hapishane Adası iskelesinde (`ortamEk`).
- **Wild Shape ve Polymorph havuzu (kullanıcı kararı, ek 2):** `data/canavarlar-fuzyon.json`'daki bütün Beast kayıtları (52) kendiliğinden girer; elle liste yok. Beast olmayan dördü (Dikenli Kaplan, Buz Altı Kapanı, Göl Atı, Zulmet) dışarıda. ANLATI-BIRLESTIR'in "yalnız altısı" kararı kalktı. `data/fuzyon-bicim.json` yalnız ilk altının amaç ve beceri ekini taşır. CR ve uçuş kuralı, 122 ve altı, yapay zekânın ve kendiliğinden seçimin füzyon seçmemesi aynı.
- **Multiattack biçimde:** havuza yeni giren füzyonda her saldırı eylem başına bir kez (`data/ws92.json` `bilesim`, üretici yazar). İlk altı biçim olduğu gibi bırakıldı.
- **Biçim seçici:** arama kutusu (füzyonda Türkçe adla da), "Hepsi / Hayvan / Füzyon" süzgeci ve 24'erli sayfa; Serüven'in biçim değişiminde de (`src/ui/BicimSuzgeci.tsx`).
- **Biçimde çalışmayan iki parça (motor değişmedi):** füzyonun yüzme hızı biçime geçmez (biçim yüzme hızını yalnız SRD tablosundan okur, `druid.ts` `shapeOptsAt`; eski altıda da böyleydi) ve Dev Sivrisinek'in yapışması yalnız canavar saldırısı yolunda (`attachEvents`), oyuncu biçiminde yok. Polymorph'un arayüzde biçim seçicisi de yok (önceden bilinen).
- Denge ölçülmedi (kullanıcı kararı).

## TAS-VE-DORT-YER: 30 taş, dört taş yeri, her alt sınıfa ana + yan + kalkan (2026-12-27; kural sürümü 217, kayıt ve oda sürümü aynı)

- **Taşlar 30** (10 tür × 3 seviye). İlkel Element Taşları kalktı; 7. evre yuvası boss taşını alır. Silahta Sv.3 taş her isabette +2d8, kalkanda ve zırhta türüne bağışıklık. Savaş Sanatı yalnız Hex'in Paladin Zırhı ve Koruyucu Ejderha Mührü'nde. Silah ve kalkandaki taş savaş dışında sökülür, Hex'in zırhındaki kalıcıdır.
- **Eski kayıt:** İlkel taş aynı türün boss taşına döner; o taş zaten varsa Uyanmış taş gelir. Yuvadaysa yerinde kalır, çantadaysa çantada. Aynı yerde fazla kalan taş çantaya döner.
- **Dört yer:** zırh (cübbe, kıyafet), kalkan (Katlanır Kalkan), ana silah, yan silah. Her yerde bir aile eşyası kuşanılır; aynı yere ikincisi gelince önceki çantaya iner. Yan silah el doldurmaz. Taş yalnız takılı olduğu silahın isabetine işler.
- **Uyum:** gelişen aile eşyaları uyum hakkı harcamaz, sınıf şartı kalır. Tek parça büyülü eşyalar eskisi gibi.
- **Her zırh, kalkan, silah ve değnek bir taş alır (kullanıcı kararı):** kademe nadirlikten, bütün türlerde aynı tablo (`data/yuva-kademe.json`, `src/rules/yuvaKademe.ts`): sıradan ve olağandışı Sv.1, nadir ve çok nadir Sv.2, efsanevi Sv.3. Aile eşyasında evre 1–4 Sv.1, 5–6 Sv.2, 7 Sv.3. "Başka değnekler yuva almaz" kararı kalktı: wand ve rod'lar küçük asanın kuralıyla (büyü saldırısı isabetinde, turda bir).
- **Zırhın yuvası seviyeyle de büyür:** 1. seviyeden Sv.1, 11'de Sv.2, 17'de Sv.3 (`govdeEvresi`); zırhın nadirliğinden gelen kademe daha yüksekse o geçerli. Zırhsızın kıyafeti ve cübbe de 1. seviyeden.
- **Tek parça silahın yeri:** tabanı Dagger, Dart, Handaxe, Light Hammer, Sling ya da Blowgun olanlar yan, ötekiler ana. Ana yeri boş olanın ilk küçük silahı ana yere sayılır; ailenin yan silahı kendi yerinde kalır. Aynı yerde birden çok eşya varsa taşı olan çalışır, taş yoksa sıra: sınıf silahı, büyülü, sıradan. Uyum sağlanmamış eşyanın taşı çalışmaz.
- **Yuva almayanlar (kullanıcı kararı):** Kaltakkıran (taşları Hex'in zırhında), barding (binek zırhı), Unarmed Strike, düdükler, cephane, çalgılar, yüzük ve öteki aksesuarlar. Boss ve canavarların öteki silah ve zırhları oyuncunun eline geçince nadirliğine göre yuva alır; boss ve canavarların savaş değerleri değişmez, onlarda taş yok (`src/app/bossYuva217.test.ts`). Ayrı sistemler (Mühür Taşı, Hex'in zırhı, Koruyucu Ejderha Mührü) değişmedi.
- **Üç yeni aile:** küçük asa (büyü yapan sekiz sınıf), üç dişli mızrak (Dalgıç), fırlatma hançeri (Rogue, Bard, Fighter). Küçük asanın eki SRD Wand of the War Mage ile toplanmaz, yüksek olan geçerlidir; taşı turda bir kez.
- **Asalar:** yadigâr asa ve kalkanın adı ve çizimi her evrede aynı. Paradoks'un ana silahı Paradoks Asası, küçük asası Paradoks Değneği.
- **Takım önerisi:** önce ana, sonra kalkan, sonra yan. 5–10'da ana büyür, 11–16'da 5/4/4, 17–20'de hepsi 6. Hak yetmezse sıradan hâli gelir; sıradan hâl haktan düşmez.
- **Yetkinlik eşlemeden (kullanıcı kararı):** alt sınıf eşlemesinde ailesi verilen sınıf yalnız o ailenin silahında yetkin sayılır (`yetkinSinif`): Bard duelist-rapier'de, Demirci Alanı siege-hammer'da. Sıradan Rapier ve Warhammer'da değişmedi; kartta TR/EN bir cümle.
- **Warlock:** Pact of the Blade yoksa ana silah Göz Madalyonu (CHA); seçilince Pakt Kılıcı, bırakılınca yine madalyon, taş çantaya döner. Muhterem, Paradoks ve Astrolog kendi ana silahıyla. Dört yer 121 alt sınıfta 5, 11, 17 ve 20'de dolu. Alt sınıf 3. seviyede seçildiği için 1–2'de sınıfın kendi takımı görünür.
- **DEX'i yüksek kılıçlı Fighter ve Paladin** yatağan alır (önceki kural sürüyor).
- **Bilek bıçağı** yalnız Suikastçi'ye açık; eski karakterde kalır, yenisi seçilemez.
- **Evre 7 Akın'da:** 17. seviye ve üstünde uzun koşu sonundaki üç tekliften biri, partide kullanabilecek biri varsa. Dükkânda satılmaz.
- **Hazır karakterler** aynı eşlemede. Derinlerin Sesi artık Pact of the Blade ile başlar (yoksa ana silahı boş kalıyordu). Kalkanlı Paladin'de kalkan kılıçtan önce büyür (`kalkanOnce`); AC 5/11/17'de 21/24/25, eskisi gibi. Çatı Akrobatı'ndan Dagger of Venom çıktı (nadir hakkı aile eşyalarında).
- **Eski savaş ve replay (216 ve altı)** eski yuvalar, eski uyum ve turda bir ek hasarla aynen. Denge ölçülmedi (kullanıcı kararı).

## ALT-SINIF-ESYA: alt sınıfın yadigârı, silahı, kalkanı ve zırh görünümü hazır gelir (2026-12-26; kural sürümü 216, kayıt ve oda sürümü aynı)

- **Yadigâr kayda yazılmaz**, alt sınıftan türer: eski karakterde de vardır, alt sınıfla değişir. Alt sınıf 3. seviyede açıldığı için 1–2. seviyede bölüm çizilmez; çoklu sınıfta her alt sınıfınki görünür.
- **Silah ya da kalkan biçimli yadigâr** taşınan ilk uygun eşyanın adı ve ikonu olur; zar ve hasar aynı, altında gerçek türü yazar. Kendi adı olan büyülü eşya değişmez.
- **Beş yeni silah ailesi** (kullanıcının listesi): tek elli kılıç (Longsword; Fighter, Paladin, Bard, Cleric), ninja yıldızı (Dart, 1d6, turda her saldırıda; Fighter), bilek bıçağı ve kristal hançer (Dagger; Rogue), meç (Rapier; Rogue, Ranger ve yalnız Keskin Ezgi Öğretisi'yle Wizard; çizimi pakt kılıcının). Düzen on iki aileyle aynı.
- **Kalkan ailesi** (`knight-shield`): sınıf şartı yok, eğitim şart; evre 5'ten sonra uyum. Güçler var olan iki katalog kalkanınkiyle aynı ilkeller; o iki kalkan aynen durur. Yük aile anahtarlı: evre 5 → 6'da harcanan yük taşınır, evre 7'nin yükü ayrı. İlkel taş kalkan yuvasında türüne bağışıklık verir (zırh türü aile daha önce yoktu, etkilenen eşya yok). Eğitimsiz karakter büyülü eki de alamaz; öbür büyülü kalkanlarda ek eskisi gibi kalır.
- **Alt sınıfın silahı** (`ozel`): başka aile, sıralı eşyalar (Akrobat hançerleri) ya da hiç. Hokkabaz kalkansız: tek elli kılıç + Dagger (jetonunda kalkan yok). Kapıya, yetkinliğe, eşya sayısına ya da uyuma takılan önerilmez, düz silah kalır. Kılıç ve kalkan birlikte önerilince evreler ayrı tablodan (`kalkanli`); yadigâr kalkanı olan alt sınıfta kalkan ailesi önerilmez.
- **Yetkinlik (kural sürümü 216):** Keskin Ezgi Öğretisi Longsword'da ve Finesse özellikli yakın dövüş harp silahlarında, Keskinlik Longsword ve Katana'larda yetkin; Keskinlik'te bunlar Monk silahı. 215 ve altında kurulan savaşçı eski yetkinliğiyle açılır.
- **Yedi silah ailesi daha** (kullanıcının listesi): savaş baltası, yay, yatağan, savaş çekici, cellat baltası, zıpkın tabancası, gezgin değneği. Yatağanın tabanı Longsword, Finesse'i eşyadan gelir. Cellat baltasının kuralı Rapier'inki (Sneak Attack işler), oyuncuya balta görünür. Gezgin değneğinin çizimi büyücü asasının.
- **Uçan Kılıç** (`flying-sword`, yalnız Keskin Ezgi Öğretisi): kuralı büyücü asasının aynısı (INT, 1d8, 60/120 ft, döner, aynı evre ve taş düzeni), tabanı Longsword, hasarı kesici. SRD Dancing Sword ayrı eşyadır. Asanın yerine değil yanında gelir: evre önceliği kılıçta, asa 10. seviyeye dek sıradan Quarterstaff, 11–16'da evre 4, 17–20'de evre 6. Sıradan Rapier artık gelmez, meç seçilebilir. 17. seviyede ve evre 7'de adı Keskin Ezgi Kılıcı. Yadigâr kartlarında ("Alt sınıf eşyan", oluşturucu, Dungeondex) çizimi ailenin 7. evresi; eski yadigâr çizimi dosyada durur (kullanıcı kararı 2026-12-27).
- **Katana** (`katana`; Monk, Fighter): Longsword + Finesse, Versatile; ustalığı katalog katanalarındaki gibi Vex. Keskinlik'in seçili silahı bu aile, tek parça katanalar seçilebilir.
- **Bu işe başka silah ailesi eklenmez** (kullanıcı kararı); taş kuralları değişmedi.
- **Katlanır Kalkan:** kalkan sayılmaz, herkes takar, kalkanla birlikte olmaz, iki el boş kalır; AC eki evre 5'ten (+1, +1, +2). Kalkansız öneride 11–16'da evre 4, 17–20'de evre 6. Hazır karakterlere eklenmedi: eşya hakları dolu.
- **DEX'e yatırım yapan kılıçlı Fighter** yatağan alır.
- **Pact of the Blade** önerilen Invocation'larda Eldritch Blast'i güçlendirenlerden sonra; Astrolog, Paradoks ve Muhterem hariç.
- **Dövüş stili ve ustalık önerisi** asıl silaha uyar (iki elli: Great Weapon Fighting, menzilli: Archery, tek elli: Defense). Kalkan takılınca iki elli silah çantaya iner ve nedeni yazılır.
- **Asa:** yadigâr asa adını baştan taşır, çizimi Büyücü Asası evreleriyle büyür, 17. seviyede ve evre 7'de kendi çizimi. Beş asa baştan kendi çizimiyle.
- **Zırh çizimi** evrelerinde L6 ve L7'nin alt sınıfa özel çizimi olmayan alt sınıf sınıfın genel çizimini kullanır. Kâğıttan kurulan düşman ve boss bu görünümü almaz.
- **Hazır karakterler 32:** Sessiz Ecel ve Pehlivan eklendi (Pehlivan alt sınıfı Büyüyen Dev'le ortak, bilerek). Kalkanlı Paladin kalkanı, öbür kılıçlılar kılıcı önce alır; Kalkanlı Paladin'in AC'si 5. seviyede 21, 11'de 24 (aynı), 17'de 26 yerine 25 (uyum sınırı yüzünden Ring of Protection çıktı). Balta, yay ve çekiç taşıyanlar kendi alt sınıfının ailesine, üç Monk gezgin değneğine, Kılıç Ustası katana ailesine geçti (3. seviyeye dek Shortsword); yeni silah uyum istediği için uyum sınırını aşan eşyalar değişti.
- **Bilinen:** hiçbir ailenin 7. evresi Akın ödül havuzunda yok (fiyatı olmayan eşya havuza girmez; eski aileler de böyle). KATALOG-TAM'da çözülecek (kullanıcı kararı).
- Testler `src/screens/altSinifEsya.test.tsx` (121 alt sınıf × 1, 3, 5, 11, 17, 20), `src/battle/kalkanAile.test.ts`, `src/battle/altSinifSilah216.test.ts`. Denge ölçülmedi.

## YOLDAS-DUDUK: yoldaş düdükle çağrılır (2026-12-26; kural sürümü 215, kayıt 47, oda protokolü aynı)

- **Yoldaş savaşa kendiliğinden gelmez.** 16 düdük (SRD Figurine of Wondrous Power kalıbı, uyum istemez, her sınıf kullanır): genel beş düdük CR sınırıyla (1/2, 2, 4, 6, sınırsız) 90 hayvan ve 50 füzyon; beş taş ejderha hattı; Chromatic ve Metallic Whistle; dört tek yaratık. Evre seviyeleri 5, 10, 15, 20; tek yaratıklar 20.
- **Çağırma:** Magic eylemi, 60 ft içinde görülen boş yer, karakter başına savaşta bir kez. Sığmıyorsa eylem ve hak yanmaz. Yoldaş sahibinin hemen ardından oynar, 0 HP'de düdüğe döner, partiyi ayakta tutmaz.
- **İzin (kullanıcı kararı):** Game Master savaşında ve odada yalnız Game Master'ın verdiği yaratık çağrılır; varsayılan hiçbiri. Akın'da ve odasız Hazır savaş seçiminde izin aranmaz. Odasız kurulan öbür Game Master savaşı "Game Master'lı" sayılır, izin ister. Denetim komutun işlendiği yerde.
- **Özel düdük sahipliktir:** yaratığının canı ve hakları savaşlar arasında kalır; düştüyse uzun dinlenmeye dek çağrılamaz. Hayvan ve füzyon her savaşta dinlenmiş gelir.
- **Boss olarak yazılmış yaratıklar yoldaşken** fazsız, takviyesiz, in olaysız; efsanevi eylemini kullanır. Alan gücünü yalnız düşmana değiyor, dosta ve kendine değmiyorsa kullanır. Düşman hâlleri aynı. Gonca-i Bükrek'in kıvrımları yalnız savaş başında kurulduğu için yoldaşta yok (kullanıcıya bildirildi, zorlanmadı).
- **Yapay zekânın oynattığı yoldaş neden saldırmıyordu:** partide olduğu için karakter gibi (silah ve büyü listesiyle) düşünülüyordu, ikisi de boştu. Artık canavar gibi oynar. Yapay zekâ kendi oynarken ciddi savaşta ilk iki turda, sığan en güçlü altı yaratıktan duruma uyanı çağırır.
- **Akın:** dinlenmiş kopya; Diriltme'de yoldaş yok; derece yalnız güçlü yoldaş gerçekten çağrıldıysa yazılmaz (düdüğü taşımak yetmez).
- **Eski kayıt:** hayvan ve füzyonlar adıyla sık çağrılanlara, en güçlüsüne yeten genel düdük bir kez; taş ejderha ve Dragon of Hexonia sahibine kendi düdüğü, evresi seviye aranmadan kalır; ölü ejderha "uzun dinlenme gerekir"; eski yoldaşlar izinli sayılır. 214 ve altında başlamış savaş aynen.
- **YOLDAS-SIGMA'dan kalkan:** "bu savaşta bekliyor", savaş öncesi sığmama uyarıları ve başlangıç alanı araması; aynı bilgi çağırma penceresinde.
- Görünüm: yoldaşın jetonu kendi boyunda (eskiden partide hep orta boy) ve soluk değil; çağırma yeri ekran dışındaysa kamera gösterir. Odada savaş ekranı açılırken gelen olay kaçabiliyordu (oyuncu kurulumda kalıyordu); ekran artık abone olurken güncel hâli alır. Denge ölçülmedi (kullanıcı kararı).

## HAZIR-TANITIM: hazır karakterler kendi ağzından konuşur (2026-12-26; yalnız metin ve veri, sürümler aynı)

- 30 tanıtımın TR ve EN metni kullanıcının verdiği hâliyle, kaynak `scripts/hazir-karakter-tip.ts`. Kart ve seçilen ekranı 360 px'te metin kadar uzar; uçtan uca betik kesilmediğini denetler.
- **13 "Kalkanlı Paladin" / "Shield Paladin"** (kimlik aynı): kalkan seviyeyle büyür, aynı anda tek kalkan: 5–10 Shield, +1; 11–16 Sunward Shield; 17–20 Deflector Knight Shield. Sentinel Shield ve Manual of Bodily Health kalktı; 11. seviyede boşalan olağandışı hakkı Javelin of Lightning doldurur (taşıdığı Javelin'in yerine; uyum istemez). 11–16'da nadir hak kalkanın olduğu için Armor, +1 17. seviyede gelir.
- Katalog eşyası yalnız bu karakterde. Eşya planında yeni alan `birak`: eşya o seviyede plandan çıkar (tip tablosunda `Ad<11`).
- AC (test savaşta sınar): 5'te 21, 11'de 24, 17 ve 20'de 26.

## HEX-TAKIM E: üç ikonun kesimi (2026-12-26; yalnız görsel, sürümler aynı)

- **nine-lives-stealer:** kılıcın üstündeki tırpan ucu silindi, mor parıltı sürüyor. Parça komşu hücreden taşmamış, ham sayfada bu hücrenin içine çizilmişti; kullanıcı kararıyla silindi. Yeni öğe alanı `kopya` (`data/esya-ikon-sayfalar.json`): çokgenin içi sayfanın kaydırılmış yerinden dolar.
- **dawnmender-circlet:** arkadaki parıltı lekesi silindi, taç ve taş aynı. Yeni öğe alanı `pariltiSil` (`data/katalog-ikon-sayfalar.json`).
- **silent-needle-blowgun:** değişmedi. Gri şerit komşudan kopuk ve bu hücrenin içinde, çizimin parçası.
- Düzeltmeler kesim verisinde olduğundan yeniden kesimde geri gelmez. Aynı sayfalardaki öteki ikonların dosyaları değişmedi.

## HEX-TAKIM D: kullanamayacağın silahı seçemezsin (2026-12-26; yalnız seçim ve gösterim, sürümler aynı)

- **Tek kapı:** `takmaEngeli` (`src/rules/takmaKosulu.ts`) artık 12 silah ailesinin sınıf kilidini ve pakt kılıcının Pact of the Blade koşulunu da denetler. Oluşturucu, Akın ödülü, çantadan kuşanma (panel ve `equip_item`) ve kazanılan eşya aynı kapıdan geçer. Çoklu sınıfta sınıflardan biri yeter. Oda'da ayrı bir eşya verme yolu yok: Game Master oda kopyasını aynı oluşturucuda düzenler.
- **Liste:** varsayılan "Kullanabildiklerim" (sınıfı, koşulu, giyme şartı ve yetkinliği tutanlar; kendi sınıfının ailesi en üstte). "Hepsi"nde ötekiler soluk ve nedeniyle. Sınıf kilidi ve koşul seçimi kapatır; yetkinlik eksiği yalnız uyarır (SRD).
- **Kartta kapsam:** "Yalnız Ranger", "Büyü yapan sınıflar", "Longsword yetkinliği olan" (`src/ui/takmaMetni.ts` `kapsamMetni`). Düz Boomerang basit silah yetkinliği olan herkese açık.
- **Hazır karakterler:** HAZIR-24'ün 30 karakteri 3, 11 ve 20. seviyede açılıp kaydedilince silahları elinde kalır, çantaları boş (`src/screens/hazirKarakter.test.tsx`).
- **Eski kayıt:** kuşanılmış ama kilidi tutmayan aile silahı oluşturucuda çantaya geçer (`kilitliyiCantaya`), nedeni satırında yazar, × ile çıkarılır. Silinmez; oluşturucuda sınıf değişince de aynısı olur.
- Türkçe arayüzde "I" ile başlayan İngilizce eşya adları aramada bulunmuyordu (I → ı); düzeldi.
- Test: `src/screens/kullanabilir.test.tsx` (12 sınıf × 12 aile, çoklu sınıf, pakt kılıcı, Akın ödülü, çanta, eski kayıt; TR ve EN).

## HEX-TAKIM C: büyülü eşya kartı savaştakini söyler (2026-12-26; yalnız görünüm, sürümler aynı)

- **Tür adı:** `data/esya-tur-adi.json` ve `src/rules/turAdi.ts` tek kaynak (Boomerang, Medallion, War Fan, Chakram, Censer, Katana…). Taban silah, yetkinlik, ustalık ve kayıt değişmez; ⓘ kutusunda "Dart yetkinliği ve ustalığıyla kullanılır" yazar.
- **Sayılar:** `src/rules/silahKarti.ts` zarı, türü, bonusu, menzili, geri dönmeyi ve yeteneği savaşın okuduğu veriden çıkarır. `src/battle/kartSavas.test.ts` her büyülü silahı, zırhı ve kalkanı gerçek savaş kurulumuyla karşılaştırır.
- **Güçler:** kartta en çok üç çalışan güç, sonra "+N güç". Tamamı ⓘ kutusunda, telefonda tek dokunuş. Üst satırdaki +N yinelenmez. SRD eşyasında açıklama Türkçede prospektüsten, İngilizcede SRD metninden.
- **Koşullu hasar** koşuluyla yazılır; tür değiştiren etki ek hasar gibi yazılmaz.
- **Kart oyuna uydurulmaz (kullanıcı kararı):** kartın sözüyle oyun ayrılıyorsa kart durur, fark KATALOG-TAM görevine kalır; orada oyun karta uydurulur. Liste `harita/belgeler/KATALOG-TAM.md` (iki silah ve 111 güç). Monolith'in üst satırı bu yüzden sözünü yazar (2d8, 10 ft, 20/60 ft; `data/esya-tur-adi.json` `soz`), karakter kâğıdındaki saldırı satırı ise gerçek savaş değerini.
- **Riskler ve Kimler kullanamaz:** 85 eşyadaki "Maliyet: … · Ağırlık: …" sonu ve 28 metnin içindeki ağırlık ya da fiyat sözü çıktı (TR ve EN; ikisi kartın kendi satırında). Üretici `scripts/esya-aileleri.mjs` da artık yazmıyor; test `src/dungeondex/gucEn.test.ts`. Hex takımının bu paragrafları İngilizceye çevrildi, testteki istisna kalktı.
- "ışıl" hasar türü her yerde "ışıltı" oldu.

## HEX-TAKIM B: Kaltakkıran ve Hex'in Paladin Zırhı kartındaki gibi (2026-12-26; kural sürümü 214, kayıt sürümü aynı)

- **Yer:** veri `Item.ikiForm` ve `surumMin: 214` ilkelleri (`silahFormu`, `kiskac`), motor `src/battle/ikiForm214.ts` ve `src/battle/paket/p214.ts`; uyum bedeli `data/yuva-kurallari.json` `uyum`. Testler `src/battle/hexTakim214.test.ts`, regresyon `src/sim/hexTakim214Regresyon.test.ts` (iki eşya yokken 214 = 213).
- **Formlar:** saldırı listesinde iki satır (Kilitli Kılıç, Açık Zincir); satırı seçmek saldırıdan önceki serbest geçiş, düğme bonus eylem. Fırsat saldırısının erişimi etkin formdan. Topple ve Graze yalnız silahın ustalığı seçiliyse işler; çekme herkeste var, hedef 5 ft'ten uzaktayken.
- **Hasar:** +3 ve STR, hedefin en az dirençli olduğu fiziksel türe yazılır. Adaptif türü oyuncu her isabette seçer; yapay zekâ en çok işleyen türü alır.
- **Sarmal biter:** hedef DC 18 Athletics/Acrobatics ile kaçınca, sahibi düşünce ya da iş göremeyince, ara 15 ft'i aşınca, silah kılıca dönünce ya da başka hedefe vurunca. Restrained'e bağışık yaratık sarmalanmaz. Iskada da yük gider.
- ⚠ **Yüzeyler:** ateş → alev, soğuk → buz, asit → asit, zehir → var olan zehir bulutu; öbür türlerde zemin değişmez.
- **Taş Yankısı:** kılıcın ve sarmalın 2d6'sı 3d6 olur; zincirin sarmalsız 1d6'sı değişmez.
- **Uyum bedeli:** 0–4 taş 1, 5–9 taş 2, 10 taş 3 yuva. Zırh yuvalarını önce alır; taşan öteki uyumlu eşyalar etkisiz kalır, silinmez, oluşturucu sorun yazar. Savaş dışı karakter hesabında sürümsüz; 213 ve altında kurulmuş savaş eskisi gibi.
- **Kapsam dışı:** Kararma, İhanet Çatlağı, hikâye bedelleri ve Karanlık Final'in üçüncü yükü (Serüven). Denge ölçülmedi.

## HEX-TAKIM A: uyuyan kırmızı ve altın ejderhalar (2026-12-26; yalnız görünüm, sürümler aynı)

- **Çizim:** renk başına tek çizim, dört yaş da onu kullanır; dosya boyu yaşa göre (256/384/512/768). Kesim `node scripts/ejderha-jeton.mjs --uyku` (uyanıklarla aynı çekirdek). Eski sekiz piksel dosya git dışı `assets-ham/_yedek/ejderha-uyku-eski/` altında; ham görsel depoda değil.
- **Haritada boy:** yatan figür kendi kutusuyla çizilir (tutsak ejderha gibi, `data/jeton-figur.json`). Uzunluk uyanığın 1,25 katı (`olcu.uykuBuyut`; yavruda 1,05): baş boyları eşitleniyor. Ayak izi, tıklama alanı ve jeton ölçeği değişmedi.
- **Piksel jeton kalmadı:** `data/canavar-sayfalar.json` `eski` listesi boş; sekiz dosya da yumuşak çizilir.
## YOLDAS-SIGMA: iri yoldaş dar haritada sessizce kaybolmaz (2026-12-26; kural, kayıt ve oda sürümü aynı)

- **Tek yol:** yoldaşın savaşa girişi `src/battle/yoldasYeri.ts` `yoldasGirisi(state, c, yakin, uzak)`: sığdığı boyu ve yeri bulur, boyunu değiştirir ya da neden giremediğini söyler. Akın, Game Master savaşı ve oda aynı kurulumdan (`createMapBattle`) geçer; savaşın aşamasına bakmadığı için savaş ortasında gelen yoldaş da kullanabilir.
- **Size Shift'i olan** (veride `resize` yeteneği; bugün Dragon of Hexonia): sığdığı en büyük boyda girer (Gargantuan, Huge, Large, Medium), can ve saldırılar aynı, Size Shift hakkı harcanmaz. "En büyük boy" önce gelir: Kanyon Köprüsü'nde 4 kişiyle Huge olarak karşı yakaya düşebilir, düşmana bitişik olmaz.
- **Öbür yoldaşlar:** başlangıç alanı, olmazsa en yakın açık yer (düşmana bitişik değil). O da yoksa savaşta bekler; Akın'da savaştan önce üyenin yanında, savaş başında notta ve günlükte yazar. Koşunun ilk haritasında bekleyen varsa savaşa girmeden parti ekranı açılır.
- **Uyarı** gerçek kurulumun sonucudur; eski tahmin (haritada hiç yer var mı) Akın'dan kalktı. Seçme penceresinde Gargantuan'da "Dar haritalara sığmayabilir".
- **Menü:** sığmayan boy soluk görünür, nedeni yazar.
- **Bilerek yapılmadı (kullanıcı kararı):** yapay zekânın yoldaşı büyütüp küçültmesi. Yapay zekânın oynattığı yoldaşın saldırmaması bu işten önce de vardı, düzeltilmedi.
- Test `src/app/yoldasDarYer.test.ts`: bütün Akın haritaları × 1, 4 ve 6 kişi.

## HAZIR-24: 1–20. seviye planı hazır 30 karakter (2026-12-26; yalnız arayüz ve veri, kural, kayıt ve oda sürümü aynı)

- **İlk seçim:** yeni karakter "Hazır karakter" ya da "Sıfırdan yarat" ile başlar; ikincisi eski Hızlı kur. KARAKTER-SABLON'un araması, etiketleri ve en yakın eşleşmesi kalktı, yerine sınıf süzgeci ve seviye seçici (varsayılan 3).
- **Tek plan:** her seçim geldiği seviyeyle yazılı, N. seviye süzülerek çıkar; bu yüzden 5'teki feat 12'de değişemez. Yalnız büyü değişir (seviye başına bir değişim). İlk hâli öneri yolundan, tip düzeltmeleri `scripts/hazir-karakter-tip.ts`'ten.
- **Eşyalar:** SRD tablosu kadar. Oyunda çalışan yalnız iki Common eşya var (Potion of Healing, Potion of Climbing), herkeste aynı. Nadirliği SRD'de "Varies" olanların (iksirler, +1/+3) kendi nadirliği esas alındı.
- **Düz Human:** kültür boş gelir, öneri doldurmaz; kaydedilince açılışta "alt soy seç" bildirimi de çıkmaz.
- **Düzenle:** seviye değişince dokunulmamış seçim plandan gelir, değiştirilen kalır; o seviyede seçilemeyen seçim (ör. 1. seviyede 3. seviye büyü) bekler, seviye çıkınca döner. Oyuncunun seçimi plandaki bir feat'i ya da 20 sınırını bozarsa plan yuvası öneriyle dolar. Başka alt sınıf seçilince yeni alt sınıfta geçersiz kalan büyüler düşer.
- **Zehirli Çiçek erkek yapılınca** Karadul Çemberi yerine druid'in önerilen alt sınıfı gelir, uyarı çıkar; yeniden kadın yapılınca önceki hâl döner.
- **Buzul Akıncısı'nın iki baltası** Greataxe ve Handaxe: aynı silahtan iki tane taşınamıyor, Battleaxe de yan elde kullanılamıyor.
- **Öneri yolunda düzelen** (yeni karakterin hepsinde): Skilled feat'inin becerileri önerilir, hazır gelen donanımda boş Weapon Mastery hakkı dolar, alt sınıf değişince fazla kalan sınıf becerisi düşer.
## KATALOG-RISK-EN: "Riskler" ve "Kimler kullanamaz" İngilizcesi (2026-12-26; yalnız metin, sürümler aynı)

- Katalog kartlarının bu iki paragrafı İngilizce arayüzde İngilizce: 669 ayrı metin, `data/katalog-en.json` `paragraf` (Türkçesi → İngilizcesi; aynı metin bir kez, tekrar eden eşyalar onu kullanır). Dosya yalnız İngilizcede iner; ana parça aynı.
- **İstisna:** Kaltakkıran ve Hex'in Paladin Zırhı Türkçe kalır ("Turkish only" işaretiyle), metinleri başka bir işte değişiyor; o iş birleşince çevrilir ve testteki istisna kalkar.
- **Türkçe düzeltmeler (kullanıcı kararı; 29 eşya, 32 paragraf):** PDF'ten yarım ya da bozuk gelen cümleler eşyanın kartındaki güce göre tamamlandı, yanlış paragrafa düşen fiyat ve ağırlık çıkarıldı (ikisi zaten kartın kendi satırında), kartıyla çelişen paragraflar oyundaki hâli söyler (Skybolt Spear Simple yetkinliği ister; Robe of the Blindspot'tan Kozmik Alev Çatlağı çıktı). İngilizceleri de aynı. Güç metinleri, oyuncu notları, tanıtım yazıları ve mekanik aynı.
- SRD eşyalarının ve büyülerin prospektüs paragrafları kapsam dışı: hâlâ yalnız Türkçe (mağaza öncesi listede).
- Test `src/dungeondex/gucEn.test.ts`: eksik İngilizce, Türkçe harf ya da sözcük, farklı sayı, yarım kalmış cümle ve fazladan kayıt kırmızı.

## METIN-SON: turda tek tepki, Uzman Kahin'in yuvası, temiz yazılar (2026-12-26; kural sürümü 213, kayıt sürümü aynı)

- **Turda tek tepki (213):** tepkisini kullanan hedef, aynı hasarda ikinci bir tepki (Stone's Endurance…) veremez. Büyü saldırısında (Shield, Uncanny Dodge), kurtarma zarlı hasarda ve alan hasarında (Superior Hunter's Defense, kurtarma zarını tepkiyle yeniden atan özellik ve eşyalar) geçerli; tepki tutmasa da hak gitmiştir. Silah saldırısında 113'ten beri böyleydi. Ortak kapı `tepkisiBitti`; test, kurtarma zarından sonra hasar veren her yolu tarar.
- **Harcanmış yuva (213):** Uzman Kahin yalnız harcanmış bir yuvayı geri verir (SRD Expert Divination; eşyalarda 208), harcanmış uygun yuva yoksa turdaki hak yanmaz. Wild Resurgence ve Nature Magician SRD'deki gibi kalır (kullanıcı kararı): yuva doluyken de çalışır, yeni yuva verir.
- **Yazılar:** oyuncunun okuduğu yerlerdeki görev adları, sürüm numaraları ve dosya adları temizlendi: Fırtına Kanadı Pelerini'ndeki "U1a", Game Master kural paneli (15 yüzey kuralının İngilizcesi de gerçek açıklama oldu), ev kuralları, Serüven anahtarları, yapay zekâ zorluğu, yedi motor metni. Kilit testi `src/i18n/gelistiriciIzi.test.ts`; kart testi kısa görev kodlarını da yakalar.
- **Kısa alanlar:** katalog kartının uyum koşulu, yuva, bonus, hasar, menzil ve taban alanları İngilizcede İngilizce (`data/katalog-en.json` `kisa`, 243 yazı); taban silahta kimlik yerine adı yazar ("greatsword" → Greatsword). "Riskler" ve "Kimler kullanamaz" paragrafları hâlâ yalnız Türkçe.
- **ⓘ kartı:** kurtarma tutarsa ne olduğu Heat Metal, Ray of Enfeeblement, Gust of Wind, Eyebite, Flesh to Stone ve Irresistible Dance'te de yazar; test kurtarmalı her büyüyü sınar. Öbür büyülerin yazısı değişmedi.
- **Belge:** görsel tablosunda `alanKurtulma` "eksik" değil "genel" (alan efektini `area_used` olayıyla çiziyor); 211 ve 212'nin beş yeni ilkeli de tabloya eklendi.
- **Üretici:** `scripts/esya-aileleri.mjs` ürettiği bloğu dosyadaki yerinde bırakır; çalgılar bloğun ardına eklendiğinden (UNUTULANLAR-1) "üretici değişiklik yazmaz" testi kırmızıydı. Eşya verisi ve sırası aynı.
- Testler `src/battle/metinSon.test.ts`, `src/dungeondex/gucEn.test.ts`, `src/ui/bilgi/kart.test.tsx`; regresyon `src/sim/metinSonRegresyon.test.ts` (213 = 212; dört harita 5 ft, Orman 3 ft).
## SRD-KALAN: 14 zehir, iki eyer, 8 örnek tuzak, yan telefonda bilgi kutusu (2026-12-26; kural sürümü aynı, kayıt sürümü 46)

- **Zehirler (SRD s. 197–198):** `data/srd/poisons.json` ← `node scripts/srd-zehir-tuzak.mjs`; eşya kaydında `use.zehir`, motor `src/battle/zehir.ts`. Yara zehri Basic Poison yolundan (bonus eylem) sürülür, yalnız delici ya da kesici isabette bir kez işler, o ana dek kalır. Solunan zehir fırlatma yolundan 20 ft'e atılır (⚠ SRD menzil vermiyor), 5 ft küp = hedefin yeri. Yutulan ve temas zehirleri savaş dışı. Baygınlık Poisoned'a bağlı ayrı etki: hasar ya da sarsma uyandırır, Poisoned kalır. Kademe fiyattan: 400 GP üstü nadir, altı olağandışı.
- **Eyerler (s. 100):** Military Saddle binekte kalma zarına avantaj verir (mevcut `binekte-tutunur` işareti). Exotic Saddle savaş dışı: uçan/yüzen bineğe binmek için motor eyer istemez (mevcut davranış değişmedi).
- **Örnek tuzaklar (s. 199–201):** `data/ornek-tuzaklar.json` (4 seviye kademesi), motor `src/battle/ornekTuzak.ts`, komut `place_trap` (yalnız Game Master), olay `trap_set`, durumda `map.traps`; harita aracında "Tuzak". Bulma, işaret ve pasif Algı haritaların kendi tuzaklarıyla ortak; haritaların tuzaklarına dokunulmadı.
- ⚠ Tuzak yorumları: çöken tavanın yarıçapı 10 ft (SRD vermiyor); çukura düşen derinliğe bakılmadan sonraki turunu yitirir (haritaların `pitFall` kuralı; SRD tırmanma takımı ister); Study isteyen tuzak Arama eyleminde Investigation bonusuyla aranır; yuvarlanan taş inisiyatif (+8) yerine her tur başında yürür, yön değiştirmez, taşı yavaşlatma yok; parti bulduğu tetik ipine takılmaz; sökme (iğne dışında), kapağı takozlama ve ağı kesme yok, Game Master tuzağı kaldırır.
- **Bilgi kutusu:** yan telefonda kutu açık savaş menüsünün yüksekliğindeyse menünün geniş boş yanına, sığacak enle geçer (`bilgiKutusuYeri`, `src/ui/battleLayout.ts`).
- **İkonlar:** `zehir-eyer-1` sayfası; yeni manifest anahtarı `dumanNotr` soluk dumandaki yeşili griye çeker.

## METIN-DUZELT PR I: katalog eşyalarının İngilizcesi (2026-12-26; yalnız metin, sürümler aynı)

- **Kapsam (kullanıcı kararı):** İngilizcesi olmayan 1.084 güç (67 ayrı oyuncu notuyla) ve 492 tanıtım yazısı çevrildi, #305 ile gelen 18 çalgı ve bir güç de eklendi; katalogun bütün güçleri (1.184) artık iki dilde. Türkçe metinlere dokunulmadı.
- **Yer:** İngilizce metin `data/katalog-en.json`'da (eşya kimliği → `ozet`, `gucler`: Türkçe güç adı → ad, metin, oyuncu notu). PR F–H'nin `items-katalog.json` içine yazdığı İngilizceler de buraya taşındı: eşya verisi hafifler; dosya yalnız İngilizcede iner (#320 düzeni, `loadDescriptions`), yapay zekâ işçisi hiç indirmez.
- **Terimler SRD'deki gibi:** saving throw, Advantage, Bonus Action, "has the … condition", hasar türleri büyük harfle; UD → LR, KD → SR, yük → charge.
- **Görünen yerler:** Dungeondex kartı ve prospektüsü, savaşta ⓘ kartı (İngilizcede artık güçler de yazılır), Akın ödülü.
- **Kilit:** `src/dungeondex/gucEn.test.ts` her gücü ve tanıtımı sınar: kayıt eksiksiz, sayılar iki dilde aynı, Türkçe harf yok (özel ad Bükrek hariç).

## METIN-DUZELT PR G: kalkanla saldırı, koşarken vurma, tepkide ikinci etki, kritiğe çevirme, başkasını ışınlama (2026-12-26; kural sürümü 211, kayıt sürümü aynı)
## METIN-DUZELT PR G: kalkanla saldırı, koşarken vurma, tepkide ikinci etki, kritiğe çevirme, başkasını ışınlama (2026-12-26; kural sürümü 212, kayıt sürümü aynı)

- **Kapsam (kullanıcı kararı):** `METIN-DENETIM-2.md` tablosunun kalan 12 satırı (11 eşya). Tabloda yalnız "beklesin" satırları kaldı.
- **Kalkanla saldırı:** Delici Şövalye Kalkanı tutulurken silah listesinde kendi satırıyla durur (1d8 + 2, STR ya da DEX'in yükseği, Martial yetkinliği). Kalkan çıkarılınca kullanılamaz; bayılınca düşmez. Siperli Saplama yalnız bu saldırıyla başlar (tutmasa da) ve ilk silah darbesinde biter.
- **Koşarken vurma:** Kızgın Hücum'da koşu yürüyüş sayılır (fırsat saldırısı ve zemin işler) ama turun hareketinden düşmez; kurtulan düşman yolu keser. Çelik Dansı'nın dört kesimi önce herkese birer, hak kalırsa ikinci kez dağıtılır. Dikenli Temas'ta Dash, Shove ve Grapple düşman başına turda tek hak paylaşır.
- **Tepkide ikinci etki:** Ayna Yansıtması saldırı tutunca sorulur: +4 AC saldırıyı boşa çıkarmazsa hasar yarıya iner; ışın iki durumda da gider. Iskalayan büyü saldırısında sorulmaz, ışın da gitmez.
- **Kritiğe çevirme:** isabet belli olunca sahibine sorulur (var olan tepki sorusu). Son Hüküm'ün 6d8'i kritikle iki katına çıkmaz. Kılıç kırılınca o savaşta ve sonrakilerde saldırı seçeneği yok; eşya çantada kalır.
- **Yapay zekâ:** öneriyle kritiğe çevirir (Son Hüküm'ü yalnız canı en az 40 olan hedefte, `data/yapay-zeka.json` `yz212`), koşu ve sıçrayışı puanlamayla seçer, Konum Kaydır'la düşmanı yanan ya da asitli yere koyar ya da canı yarıya inince yanındaki tek düşmanı uzaklaştırır.
- **Kartlar:** 12 gücün metni iki dilde, "Oyunda …" notları kalktı. Türkçe metinler değişmedi.
- **Denge ölçülmedi;** güçlenen ve zayıflayan eşyalar DENGE.md'de.
- Testler `src/battle/metinDuzelt212.test.ts`, regresyon `src/sim/metinDuzelt212Regresyon.test.ts` (bu eşyalar yoksa 212 = 211; dört harita 5 ft, Orman 3 ft).

## METIN-DUZELT PR H: eşyanın zemini, hedefe göre DC, oklar ve yağlar (2026-12-26; kural sürümü 211, kayıt sürümü aynı)

- **Kapsam (kullanıcı kararı):** `METIN-DENETIM-2.md` tablosunun "orta" kalan 17 satırı. PR G (12 satır) ayrı onay bekler, "beklesin" satırlarına dokunulmadı.
- **Eşyanın zemini gerçek zemin:** buz ateşle erir, ağ yanar ve tutulan eylemle Athletics'le kurtulur, eşyanın yıldırımı suda yayılır. Yeni yüzey türü **asit**: giren ya da turuna orada başlayan DC 10 DEX kurtarmasını geçemezse 1d4 asit hasarı alır (dost da). Game Master'ın yüzey aracında yok.
- **Hedefe göre DC:** Filakteri Sarkacı'nın +3'ü, büyünün yineleyen kurtarmalarında ve kalıcı alanında da hedefin o anki durumuna bakar. Büyü Bozan Zehir büyü DC'sini ve büyü saldırısını 2 düşürür; silah saldırısına artık işlemez.
- **Oklar:** Büyü Kıran Ok isabette 1–3. seviye tek büyüyü kaldırır (Dispel Magic'in kaldırabildikleri; birden çoksa oyuncuya sorulur). Işınlanma Oku eylemi harcamaz, bir saldırının yerine geçer; düşmana isabette hangi yanına ışınlanacağın sorulur (var olan seçim paneli).
- **Yorumlar (kart açık değildi):**
  - *Asit yüzeyinin değerleri* kartta yoktu: kartlarda geçen 1d4 asit ve oyundaki öbür yüzeylerin DC 10'u kullanıldı.
  - *Koruyucu Ejderha Mührü:* iki tür karakterin Donanım adımında seçilir (`CharacterSheet.esyaDirenc`); seçilmezse listenin ilk ikisi, asit ve soğuk. Uzun dinlenme ayrıca denetlenmez.
  - *Zayıf Nokta Aurası:* yalnız silah saldırıları. Ek 1d6 hedef başına turda bir kez, kim vurursa vursun.
  - *Kaya Yaran:* sandık, kapı gibi nesneler ve Wall of Stone / Wall of Ice paneli.
- **Yapay zekâ:** iki oku ve ağ bombasını yerinde kullanır (`src/battle/ai/ok211.ts`): büyülü düşmana Büyü Kıran Ok, yürüyerek yetişemediğine Işınlanma Oku, en az iki düşmanı alan ve dosta değmeyen yere ağ. Öbür güçleri genel puanlama zaten seçiyor.
- **Kartlar:** 17 gücün metni iki dilde, "Oyunda …" notları kalktı.
- **Denge ölçülmedi;** güçlenen eşyalar ve bosslar (Mora, Hex) DENGE.md'de.
- Testler `src/battle/metinDuzelt211.test.ts`, regresyon `src/sim/metinDuzelt211Regresyon.test.ts` (bu eşyalar yoksa 211 = 210; dört harita 5 ft, Orman 3 ft).
## HAFIF-ACILIS: site daha hızlı açılır (2026-12-26; görünüm, oyun, kural ve kayıt sürümü aynı)

- **Menü müziği çalarken iner:** dosya bütün inip açılmaz; `src/ui/audio/mp3Akis.ts` sırası gelen ≈8 sn'yi ister, `akisDongu.ts` uç uca ekler. `<audio>` öğesi bilerek yok (telefonda başka uygulamanın sesini keser, bildirim çıkarır, otomatik oynatma kuralı farklı). Eski ve yeni çıktı iki parçada da örnek örnek karşılaştırıldı: parça ekinde sıçrama yok, 4 sn'lik döngü geçişinin düzeyi aynı. Savaş müziği, ortam ve efektler eskisi gibi. Sunucu dosyadan aralık vermezse gövde akarken okunur; parça açılamazsa eski yol çalışır.
- **Yalnız kullanılan tema iner:** poster (`index.html` seçer), video ve müzik. Öteki temanınki tema değişince; posteri inene dek eski arka plan durur.
- **Yalnız seçili dil iner:** metin tablosu, açıklamalar ve büyü betimlemeleri (`data/buyu-betimleme-en.json` ayrıldı). Dil değişimi yenisini bekler. Dungeondex iki dili de ister. `data/aciklamalar-tr-secenek.json` (4 not) her dilde iner: motor bu metni olaya yazar.
- **Ana parçada yalnız giriş ekranı:** oyuncu ekranı `src/screens/PlayerScreen.tsx`, kural ve veri işleri `src/app/karakterIsleri.ts` (açılınca hemen arkadan iner), giriş dışı Türkçe metinler `strings.tr2.ts`. Oyuncu ekranı veriler inince boşta önden yüklenir.
- **Stil:** `src/giris.css` `styles.css`'ten üretilir (`node scripts/giris-css.mjs`); tam stil kural parçasıyla gelir. Giriş ekranının stili değişince betik yeniden çalıştırılır, test denetler.
- **Ölçüm:** `node scripts/acilis-olcum.mjs [klasör] [--dil en] [--tema dark] [--liste]`; rakamlar `docs/BUNDLE.md`.
## UNUTULANLAR-1 PR 3: Işınlanma Salonu, bilgi kutusu, meşale, Epic Boon, çalgılar, Klasik görünüm (2026-12-26; kural sürümü 210, kayıt sürümü aynı)

- **Işınlanma Salonu seçicide** (`derinlikler-isinlanma-salonu`, v2 35×18, lav kuralı Lav Salonu ile aynı, ses kaydı var, hedef önerisi doğu kapısı). Yıkık köprü: kırık bölüm lav, kalan moloz zorlu zemin; boşluk koşusuz Long Jump ile iki yönde geçilir (STR 12 ve üstü, Medium). Medium gövde üç altıgen olduğundan batı ucuna bir moloz altıgeni eklendi (duracak yer yoktu). Kuzey ve güney köprüsü normal yol. Çıkış altıgenleri kapının önünde. Akın'a girmez (AKIN-20 tablosu aynı); bu yüzden Game Master kurulumunda "Hazır savaş" seçeneği de yok.
- **Altıgen bilgi kutusu oyuncu diliyle:** ad → geçiş → siper → saklanma → gerisi. Koordinat, zemin harfi ve 0 yükseklik yalnız Ayarlar ▸ Geliştirici "Altıgen ham bilgisi" açıkken (`src/ui/hexRawSetting.ts`, varsayılan kapalı; geliştirme sunucusunda da artık ayara bakar). Kutu yakınlaştırma düğmelerinin soluna çekildi.
- **Anka Ateşi Meşalesi (210):** eşyada `passive.mindWardFt: 10`; taşıyan ayaktayken kendisi ve 10 ft içindeki dostları Zihin Bükücü'ye ve ele geçirmeye bağışık (`src/battle/zihinSiper.ts`). ⚠ Yorum: yalnız yeni atlamayı ve ele geçirmeyi engeller, başlamış olan sürer (Protection from Evil and Good ile aynı). Meşalesiz savaşta 210 = 209 (`src/sim/zihinSiperRegresyon.test.ts`).
- **Epic Boon önerisi:** 19. seviye yuvası `data/onerilen-baslangic.json` `destansi`'den dolar; boş kalırsa oluşturucu sorun listesinde söyler (yalnız oluşturucuda; kayıtlı karakter engellenmez). Akın hazır partilerine 20. seviye eklendi.
- **24 çalgı eşya oldu** (`data/calgi.json`; savaş etkisi yok, `offCombat`): çizimi olan altı SRD türü (Lute, Flute, Horn, Bagpipes, Pan Flute, Lyre) `tools:musical-instrument` kaydına, 18'i özgün kayda (`katalog.tur: calgi`). SRD'nin drum, dulcimer, shawm ve viol türlerinin çizimi yok, eklenmedi; benzerleri (Cembe, Duduk, Keman) özgün sayıldı. ⚠ Özgün çalgıların fiyatı ve ağırlığı bizim tahminimiz. Bard'ın Donanım adımında ayrı bölüm, öbür sınıflarda eşya listesinde "Çalgılar"; üç çizimden biri seçilir (`calgiGorunum`, yalnız görünüm).
- **Klasik görünüm:** karakterde `klasikGorunum`; `sheetAvatar` alt sınıfsız çizer (3+ seviyede sınıfın genel jetonu, alt sınıf kanadı yok). Harita, kart ve oda aynı çözücüden. Dragonborn'da anahtar görünmez ve etkisiz. Varsayılan kapalı.
## ESKI-HARITA-DISI: eski (v1) haritalar yok sayılır (kullanıcı kararı 2026-12-26; kural ve kayıt sürümü aynı)

- Eski haritalar denetime, ölçüme, görsel teste ve yeni işlere girmez. Dosyaları eski kayıtlar için durur, silinmez.
- `npm run check:harita` varsayılan olarak yalnız v2 haritaları dener; eskiler yalnız `-- --v1` ya da `-- --hepsi` ile.

## METIN-DUZELT PR F: kalan küçük eşya güçleri, 24 kart metni, İngilizce kartlar (2026-12-26; kural sürümü 209, kayıt sürümü aynı)

- **Kapsam (kullanıcı kararı):** `METIN-DENETIM-2.md` tablosundaki önerilerin hepsi onaylandı, üç PR'a bölündü. F: "kartı düzelt" 24 satır ve "küçük" "oyunu düzelt" 28 satır (74 hariç). G ve H ayrı onay bekler, "beklesin" satırlarına dokunulmadı.
- **28 güç (209):** kaymama, Burning bağışıklığı, sonraki ilk büyüde biten odak, en yüksek canın düşmesi ve buna bağışıklık, direnç delme, silahta kalan kaplama, serbest içilen çay ve tek tek küçük parçalar. 208 ve altında başlamış savaş, kayıt ve replay aynen.
- **Yorumlar (kart açık değildi):**
  - *Buzda kaymaz:* haritanın buzu, buz yüzeyi ve Sleet Storm'un devirmesi. Sleet Storm konsantrasyonu yine bozabilir.
  - *AC düşüren aşındırma:* süren AC düşüşü. Slow ve tek saldırılık açıklar aşındırma sayılmaz.
  - *Ses dalgası:* gürültü hasarı verip iten güçler (Thunderwave, Tarvok ve Rezonans güçleri, Continent Roar, Violet Soundwave). Shove ve öbür itmeler iter.
  - *İsteğin dışında ışınlanma:* bugün tek örneği Magic Circle'ın ışınlanmayı geri çevirmesi. Banishment ve Maze başka düzleme gönderir, ışınlama sayılmadı.
  - *Yapacağın ilk büyü:* cantrip de sayılır; süren büyünün yinelenmesi (Call Lightning gibi) sayılmaz.
  - *Alan büyüsünde +2:* zara eklenir, kurtulan hedefte hasarla birlikte yarılanır.
  - *Buzul Kaplama Yağı:* süresi boyunca ilk isabet eden silahta kalır, başka silaha geçmez.
- **Üç kısalma:** Odak Kıvılcımı Miğferi, Alev Yutan Başlık ve Gök Gürültüsü Şapkası karttan fazlasını yapıyordu, artık yalnız ilk büyüye işler. Yeşil Bakır Hisar Plakası uzun atlatmaz.
- **Kartlar (sürümsüz):** 52 gücün metni oyundaki hâlini söylüyor, "Oyunda …" notu kalktı. İngilizcesi de yazıldı (`KatalogOzellik.en`); öbür katalog güçlerinin İngilizcesi hâlâ yok, onlarda "yalnız Türkçe" notu duruyor.
- **Akın:** kartı oyunla birebir aynı olan eşya ödül havuzuna girdiği için 39 eşya daha girdi (386 → 425).
- **CLAUDE.md:** `tabanTarama` testi her PR'da koşulur.
- **PR D'den kalan kırmızı kapandı:** `bossAtolyeRegresyon` testinde Mora ve Tarvok #306'dan beri kırmızıydı. Savaşın bütün olayları aynı; fark yalnız eşya kopyasına yazılan dinlenme bilgisiydi, test onu artık süzüyor (`yukBilgisi`).
- **Denge ölçülmedi;** güçlenen eşyalar ve bosslar (Hex, Tarvok) DENGE.md'de.
- Testler `src/battle/metinDuzelt209.test.ts`, `src/dungeondex/gucEn.test.ts`, regresyon `src/sim/metinDuzelt209Regresyon.test.ts` (bu eşyalar yoksa 209 = 208; dört harita 5 ft, Orman 3 ft).
## CANAVAR-ESYA PR 2: canavarların üstündeki eşyalar; yuva geri veren eşyalar (2026-12-26; kural sürümü 208, kayıt ve oda protokolü sürümü aynı)

- **Tek tablo** `data/canavar-esya.json`: jetonunda eşya görünen 109 canavar, 190 eşya. Seçim 508 jetona bakılarak yapıldı; yeni eşya yok. Canavarların savaş değerleri buradan okunmaz.
- **Nadirlik:** CR 1/2 ve altı sıradan, 1–4 olağandışı, 5–10 nadir, 11–16 çok nadir, 17+ efsanevi. Benzeyeni yoksa bir basamak altı (33 satır); üstü ve iki basamak altı yok (test denetler).
- **Tabloda olmayanlar:** eşyanın kendisi olan canavarlar (Animated Armor, Flying Sword, Rug of Smothering, Taht-ı Yağma), yalnız eyer ya da tasma taşıyan hayvanlar, kâğıt bosslar (eşyaları zaten kâğıtlarında). Uygun basamakta benzeyen eşya bulunamayanlar: Cursed Jailer (piramit miğfer, kafesler), Gongi ve Gongar (çan).
- **Büyüsüz kalkan** Dungeondex'te sayfası olmadığı için yazılmadı (Guard, Skeleton, Kobold Warrior, Hobgoblin Warrior, Warrior Infantry).
- **Dungeondex:** canavar kartında "Üstünde taşıdığı" / "Carried items": ikon, ad, nadirlik; dokununca eşyanın sayfası.
- **Akın ödülü:** savaşta yenilen (çağrılanlar hariç) canavarların eşyasından partinin kademesine giren, havuzda olan ve bir üyenin kullanabildiği varsa ilk teklif ondan. Süzgeçler ve zar sayısı aynı; uygun eşya yoksa teklif eskisiyle birebir aynı. Görev payı ve koşu sonu eşyası değişmedi.
- **Yuva geri veren eşyalar (208+):** yalnız gerçekten harcanmış yuvayı geri verir. Harcanmış uygun yuva yoksa düğme soluk durur, nedenini yazar, hak harcanmaz; otomatik sorulan eşya sorulmaz, yapay zekâ kullanmaz. 207 ve altı kayıtlar aynı. Çoklu sınıflı Warlock'un ayrı Pact yuvası eşyayla dolmaz (önceden de dolmuyordu).
- **Alt sınıf ve sınıf özelliklerinde aynı hata (yalnız listelendi, düzeltilmedi):** Uzman Kâhin (Wizard, Kehanet Öğretisi), Wild Resurgence ve Nature Magician (Druid).
- **Marksman's Eyepatch açıldı:** Perception avantajı ve turda bir menzilli silah isabetinde +1d4 (silahın kendi hasar türünde); olağandışı, uyumsuz, 450 gp. **Barding gizli kalır.**
- **Denge ölçülmedi.** `check:harita` ve `check:ses` atlandı (ilgisiz).
## AKIN-YOLDAS: yoldaşlar Akın'da (2026-12-26; yalnız koşu kipi; kural, kayıt ve oda protokolü sürümü aynı)

- **Giriş (kullanıcı kararı):** karakterin "Savaşa gelir" yoldaşı Akın'a (Karışık, tablo, Malek Koşusu) dinlenmiş kopyasıyla girer, karakter başına bir. Asıl kayıttaki yoldaşa hiçbir şey yazılmaz. 0 HP'deki yoldaş da, 0 HP'deki karakter gibi, dinlenmiş gelir; ölü yoldaş gelmez.
- **Koşu boyunca** canı, Exhaustion'ı ve günlük hakları taşınır. Kısa ve uzun dinlenme savaşlar arasındaki kuralla işler (kısa can vermez; Delta'nın gücü partiye de işler). Kazanılan savaşta baygın kalan yoldaş üye gibi 1 HP ile ayılır. Ölürse o koşuda yoktur; Diriltme ödülü o zaman da sunulur ve yoldaşı seçebilir (1 HP). Sahibi savaşamayan yoldaş bekler. Malek Koşusu'nun uzun dinlenmesi onu da kaldırır, yenilgiden dönüş onu da geri getirir.
- **Partiyi ayakta tutmaz (kullanıcı kararı):** karakterlerin hepsi düşünce savaş biter. Kural yalnız Akın'ın kurduğu savaşçıdaki işaretten (`yoldas.ayaktaTutmaz`); Game Master savaşında yoldaş eskisi gibi partiyi tutar.
- **Ölçek:** harita, düşman ve can çarpanı yoldaşsız kurulumdan gelir, yoldaşsız koşuyla aynıdır. Gargantuan yoldaş Buzul Tapınağı ve Ork Kampı'na sığmaz: o savaşta bekler, savaş arasında yazar.
- **Güçlü yoldaş** (CR, sahibinin seviyesinin yarısından büyük): başlamadan önce ve sonuçta söylenir. Koşu oynanır, eşya ve zar teması verir; en iyi dereceye yazılmaz.
- **Görünürlük:** Akın ve Game Master kurulumunda her karakterin yanında yoldaşı (jeton + ad) ya da "+ Yoldaş"; ikisi de "Yoldaşlarım" panelini pencerede açar. Karakter kartındaki kat çerçeveli ve jetonlu, boşken "Yoldaş ekle". Odaya üye karakterde ve süren kayıtlı savaşta panel eskisi gibi kilitli.
- **Dragon of Hexonia listede bir kez** (kullanıcı kararı): yalnız çizimi farklı ikiz (`-b`) gizli; onu daha önce almış karakterde ve eski savaşlarda çalışır. Listedeki tek ikiz buydu; Hepsi 161, Yalnız dost 1.
- Doğrulama: typecheck, ilgili testler (`src/app/akinYoldas.test.ts` dahil), `tabanTarama`, aktarıcı denetimi, build; uçtan uca `scripts/akin-e2e.mjs --bolum yoldas` (360 px ve masaüstü) ve `scripts/yoldas-e2e.mjs`. Denge ölçülmedi. `check:harita` ve `check:ses` atlandı (ilgisiz).
## MENU-HASAR-HAK PR 2: menü satırlarında ⓘ açıklama kartı (2026-12-26; yalnız arayüz; kural, kayıt ve oda sürümü aynı)

- Büyü, Saldır, Özel, Eşya ve nefes/alan satırlarının sağında ayrı bir ⓘ düğmesi var (44 px). Satır düğmesinin dışında durduğu için kapalı ya da hakkı bitmiş satırda da açılır ve nedeni en üstte yazar. Kart komut göndermez, satırı seçmez, menünün yerini değiştirmez.
- Kart: açıklamanın tamamı, hasar ya da iyileştirme, koşullu ek, isabet ya da kurtarma, kurtarma tutarsa ne olduğu, menzil, alan, süre, Concentration, harcadığı eylem, kalan/toplam hak ve dolduğu dinlenme, yukarı slotun kattığı. Sayılar satırdakiyle aynı ölçümden (`menuOzet.ts`); kurtarma sonucu aynı komutun kurtaran kuklaya karşı kuru çalıştırılmasından. Kuru çalıştırmadan okunamayan altı büyüde (Heat Metal, Ray of Enfeeblement, Gust of Wind, Eyebite, Flesh to Stone, Irresistible Dance) o satır yazılmaz, metin zaten söyler.
- Metin var olan açıklamalardan: Türkçede açıklama dosyası ve prospektüs, İngilizcede SRD metni ya da bugünkü "Description available in Turkish only" notu. Hiç metni olmayan satırlara (silah bırakma, binek, küre, boncuk, nesne fırlatma, Unarmed Strike) kısa ipucu yazıldı.
- "+N silah daha" artık çekmeceyi açan düğme. Kart Esc, dışarı dokunma, ✕ ve geri tuşuyla kapanır; odak ⓘ'ye döner. Kart kodu ve metinleri tembel parçada.

## MENU-HASAR-HAK: savaş menüsünde hasar ve kalan hak seçmeden önce (2026-12-26; yalnız arayüz; kural, kayıt ve oda sürümü aynı)

- **Sayılar motordan:** satır, gerçek komutun kukla hedefe karşı kuru çalıştırılmasıyla ölçülür (en düşük ve en yüksek zar). İkinci bir hasar hesabı yok; seviye, yetenek, eşya, süren etki ve seçilen slot kendiliğinden içinde. Ölçülemeyende sayı yazılmaz, kısa açıklama yazılır.
- **Ortalama isabet varsayar**, kritik ve ıska katılmaz; kurtarmalı büyüde kurtarma tutmamış sayılır. İsabet olasılığı hedef seçilince çıkan önizleme kartında (değişmedi).
- **Koşullu ek ayrı ve adıyla:** "+4d6 koşullu (Sneak Attack)", "+2 koşullu (Rage)". Rage açıkken ek zaten hasarın içinde.
- **Büyü sekmesi:** kalan / toplam ve noktalar; büyü sayısı kalktı. Pact Magic, Mystic Arcanum, bedava kullanım ve eşya yükü ayrı yazılır. Hasar türü seçilen büyüde satır, ekranın ilk seçili türüyle yazar.
- **Saldır:** akış aynı, ek dokunuş yok; hedef seçilene dek silah listesi ve "Bu tur kalan vuruş". Büyülü silah kendi adıyla. Kapalı telefon çekmecesinin üstünde en çok beş silah, kalanı çekmecede.
- **Özel:** hakkı biten güç gizlenmez; soluk, "Hak kalmadı" ve dolduğu dinlenme. Bitmiş Wild Shape'te biçim listesi yerine tek satır. Hakkı varken başka nedenle yapılamayan güç eskisi gibi gizli. Lay On Hands'te miktarı oyuncu seçtiği için ortalama yok.
- **Eşya** alt menüsü halkadan listeye geçti (adet ve etki sığsın); dokunuş sayısı aynı.
- **Dar ekran:** satır ad + tek satır özet; sığmayan özet "…" ile kesilir, tamamı ipucunda.
- **Doğrulama:** typecheck, ilgili testler (12 sınıfta silah, 6 büyücü sınıfta büyü ortalaması tohumlu motor ortalamasıyla), aktarıcı denetimi, build (ana parça 490,21 / 500 kB; öncesi 490,18), `check:harita` 187/187, uçtan uca `scripts/menu-ozet-e2e.mjs` (TR ve EN), dokunma ve ilk savaş. `check:ses` atlandı (ilgisiz).
## KUSANMA PR 2: kuşanma arayüzü ve tek Mühür Taşı yuvası (2026-12-26; kural sürümü 207, kayıt sürümü aynı)

- **Oluşturucu:** büyülü silah, zırh ve kalkan "Silah ekle" ve "Zırhı değiştir" katlarının "Büyülü" bölümünde (arama, taban türü, nadirlik; ilk 24 kart, şu an takılabilenler önce). "Eşya ekle"de yalnız aksesuar, tüketilebilir, sihirli ve araç; zırhsız cüppeler aksesuarda, büyülü cephane tüketilebilirde. Yetkinlik süzgeci, uyum sayacı ve uyum koşulu ortak.
- **Kuşan / Çıkar:** karakter kartında "Kuşandıkları" katı, oluşturucuda çanta satırı, Akın'da yalnız savaş arasında (yolculuk komutu `equip_item`, olay `item_equipped`).
- **Tek yuva (kullanıcı kararı):** Mühür Taşı yuvası yalnız gerçekten giyilen gövde zırhında ve tutulan kalkanda. Büyülü zırh giyiliyorsa taban zırhınki, zırhsızken hiçbiri sayılmaz (eskiden "Zırhsız" da yuva taşıyordu). SRD'nin büyülü zırhında yuva düz zırhınki gibi kademe 1. Cüppe, Koruyucu Ejderha Mührü ve sınıf silahı yuvaları aynen.
- **Açıkta kalan taş:** silinmez, çantaya döner ve not çıkar (eski karakterde açılışta bir kez, zırh ya da kalkan değişince ekranda). Kaltakkıran'ın kaynaşmış taşları zırhıyla kalır; sınıf silahı ailesinin taşı eskisi gibi ailesini bekler. Düz zırhtan düz zırha geçince taş yeni zırhta kalır.
- **Eski kayıt:** 206 ve altında kurulan savaşçı iki yuvayla; kayıtlı savaş savaşçıyı içinde taşır. Hazır kâğıtlar ve sim partileri 207'de aynı.
- **Hasar türleri** oyuncunun dilinde: kart, eşya özeti ve savaş çekmecesi (`equipmentText.ts` `hasarAdi`; canavar saldırısının SRD metni `hasarMetni`). Rapor görüntüsü depoya girmez, sohbette gösterilir (kullanıcı kuralı).
## Kart hatası: kâğıt boss Akın ve Hazır savaş kartında kendi çizimiyle (2026-12-26; yalnız görünüm; sürümler aynı)

- Kartlar kâğıt bossu (iblis, melek, Malek, Mora, Tarvok, Hex) alt sınıf jetonuyla çiziyordu; savaşta doğruydu. Boss profilinden jeton üreten tek işlev artık `src/battle/bossFazlar.ts` `bossAvatar`: savaş (`withBossProfil`) ve kart (`src/app/sheetFoe.ts` `sheetFoeAvatar`) ikisi de onu kullanır. Kâğıt düşmanı savaş dışında çizen yeni ekran `sheetFoeAvatar` kullanır, `sheetAvatar` değil.
- Öbür ekranlarda hata yok: sonuç kartları ve sıra şeridi savaşçının jetonunu, Dungeondex aynı görsel kaydını okur; kurulum ve seçim listeleri jeton çizmez.
- Test `src/app/kagitJeton.test.tsx`: `data/kagit-dusmanlar.json`'daki bütün kâğıtlarda kart = savaş = (varsa) Dungeondex.

## HAZIR-SAVAS: Akın tablosundaki savaş tek başına (2026-12-26; yalnız kurulum; kural, kayıt ve oda protokolü sürümü aynı)

- **Yer:** Game Master kurulumunda harita ile düşmanlar arasında "Kendim kurayım | Hazır savaş". Kapalı gelir; "Kendim kurayım" bugünkü akış. Odada ve odasız aynı ekran.
- **Veri:** yeni liste yok. Tabloda her haritanın bant ve zorluk başına tek savaşı var; liste, ölçek, sığma ve görev Akın'ın kendi işlevlerinden. Kart ve görev şeridi de Akın'ınkiler; kart burada tema, düşmanlar, görev ve "Neredeyse yenilmez" yazar.
- **Seçince** düşmanlar kurulumun sayaçlarına, görev hedef taslağına yazılır; can çarpanı kartların altında yazar. Game Master sonra düşman ekler, çıkarır, görevi kapatıp açar. Elle eklenen yeni türün canı ölçeklenmez.
- **Parti ya da gündüz/gece değişince** dokunulmamış liste kendiliğinden yeniden ölçeklenir, dokunulmuş liste kalır. "Kendim kurayım" ve harita değişimi dokunulmamış seçimi seçimden önceki kuruluma çevirir.
- **Harita mekanikleri** Game Master'ın kurulumundaki gibi kalır: Akın'ın on bir haritada kapattıkları (ör. ork kampının takviyesi) burada kendiliğinden kapanmaz (kullanıcı kabul etti).
- **Savaş sonu:** ödül ve "akın sürüyor" cümlesi yok. Görev başarısızsa başlık yalnız "Görev başarısız: <ad>"; günlük de böyle yazar (Akın'da da).
- **Tutsak Ejderha akınının kendi teması var** (kullanıcı kararı): "Tutsak Ejderha ve muhafızları" / "The Captive Dragon and its guardians". "Sfenksler" yalnız Sfenksin Sınavı'nda. Tek savaşta kart bütün akının temasını yazdığı için ejderhanın yanında "Sfenksler" okunuyordu.
- **Tabloda olmayan görünen haritalar** (seçenek çizilmez; kullanıcı kabul etti): Kara Malek Krateri'nin sekiz haritası (Ayaz Ocağı, Şimşek Santrali, Neon Arena, Çekirdek Taht, Savaş Dökümhanesi, Saat Kulesi, Vaat Edilen Bahçe, Yaşayan Laboratuvar).
- **360 px kurulum ekranında önceden kalan üç taşma da düzeldi:** kadro düğmeli kâğıt boss satırı, zar modu menüsü, ezilen canavar arama kutusu.
- **Denge ölçülmedi, ayar yapılmadı.** Doğrulama: typecheck, ilgili testler, aktarıcı denetimi, build (ana parça 490,18 / 500 kB), `check:harita` 187/187; uçtan uca `scripts/hazir-savas-e2e.mjs` ve Akın'ın tablo bölümü, telefon ve masaüstü. `check:ses` atlandı (ilgisiz).
## TEMIZLIK: kullanılmayan görseller, belge görselleri ve ölü kod (2026-12-26; oyun, kural ve kayıt sürümü aynı)

- **Rapor görselleri depoya girmez** (kullanıcı kararı): sohbette gösterilir. Bugüne kadarki 1030 belge görseli (387 MB) ve 24 zemin önizlemesi (`*-zemin.png`, 119 MB) silindi; aşağıdaki eski kayıtlarda geçen yolları git geçmişinden açılır. Üreten betikler ve bütün metinler (md, csv, json) yerinde.
- **`public/`:** hiç çizilmeyen 52 dosya silindi (4 Volkan v2, 4 eski harita, 7 eski gaz, 8 duman dokusu, 2 eski varil, 11 efekt şeridi, 16 simge). Kesim tablosunda adları durur, `atla` yüzünden kesilmez (ikon sayfalarında da); ham sayfaları `assets-ham/efekt/`'te.
- **Bekleyen:** 144 çalgı ikonu, eşyaları eklenecek.
- **Yeni test** `src/app/kullanilmayanPublic.test.ts`: `public/`'te oyunun anmadığı görsel, ses ya da video kalırsa kırmızı (karakter jetonları ve dünya karoları hariç).
- **Ölü kod:** `celestialEnabled` (Celestial K49'dan beri kalıcı ırk) ve yinelenen `npm run efekt-tablosu` kalktı; `buyu-efekt-tablosu` aynı.

## METIN-DUZELT PR E: itilme koruması Shove ve sürüklemede de; kalan güçlerin tablosu (2026-12-26; kural sürümü 206, kayıt sürümü aynı)

- **Ne vardı:** eşyanın ve özelliğin itilme koruması yalnız ortak itme yolunda (`motion.ts` `forcedMove`) soruluyordu. Shove, yakalayanın sürüklemesi ve Telekinesis kendi yolundan gittiği için korumaya hiç bakmıyordu.
- **206+ (yaprak `src/battle/itmeKoruma.ts`, sabit `itmeKorumaSurum.ts`):**
  - **Yerinden oynatılamayan** (Altın Duruş, Kaya Kütlesi, Yıkılmaz Duruş, Köklü Odak, Boşluk Kırığı, Kıta Ölçeği…): Shove'un itmesi reddedilir, nedeni söylenir; devirmek denenebilir. Sürüklenmez: yakalayan uzaklaşınca yakalama biter, yanında kalırsa sürer; onun için ek hareket de ödenmez.
  - **İtilmeye karşı STR avantajı olan** (Dikenli Parmak İzi Kalkanı, Sarsılmaz İnat ve Gök Sıçrayışı çizmeleri, Biçici Karanlık Plakası, Titan Kanı): Shove'un itmesinde STR kurtarması avantajlı; hedef yine STR ile DEX'ten tutma olasılığı yüksek olanı seçer. Devirmede avantaj yok (kart yalnız itilmeyi yazıyor). Sürüklenirken yakalamanın DC'sine karşı avantajlı STR atar, tutarsa yerinde kalır.
  - **Mesafesi 5 ft kısalan** (Kaya Duruşu): Shove 5 ft ittiği için tutmasa da yerinde kalır. Sürüklemede kısalma yok, yalnız kurtarma avantajı.
  - **Altıgen Bilardosu:** Shove'la çarptırınca da +3d6 ve iki tarafa Prone.
- **Telekinesis** görevde adıyla yoktu; Boşluk Kırığı'nın kartı "hiçbir etki" dediği ve aynı soru orada da eksik olduğu için eklendi.
- **Yapay zekâ:** yerinden oynatılamayanı uçuruma itmeyi denemez; avantajlı hedefte aynı %30 eşiği.
- **Kartlar:** sekiz gücün "Shove seni yine itebilir" notu kalktı. İkisinde küçük bir parça kaldı (uzun atlama yasağı, isteğin dışında ışınlanma), notunda yazıyor.
- **Kalan güçler:** 87 güç ve bu iki parça tek tabloda (`harita/belgeler/METIN-DENETIM-2.md` 2. bölümün sonu; METIN-DENETIM-3'ün yerine geçer, yeniden sayım yok). Öneriler kullanıcının kararını bekliyor, hiçbirine başlanmadı.
- **Denge ölçülmedi:** Hex (Boşluk Kırığı) artık Shove ile de itilmiyor.
- Testler `src/battle/itmeKoruma206.test.ts`, regresyon `src/sim/itmeKoruma206Regresyon.test.ts` (koruması olan yaratık yoksa 206 = 205; dört harita, 5 ft ve 3 ft).
## AKIN-20 PR 2: Akın ekranı ve savaşta görev (2026-12-26; yalnız arayüz; kural, kayıt ve oda protokolü sürümü aynı)

- **Kurulum:** "Nerede?" → seviye bandı → dört zorluk kartı. Kartta ad, tema, final bossu ve çizimi, savaş sayısı, görevler (kaçıncı savaşta olduğuyla), bu cihazdaki en iyi derece. Biyoma dokununca ekran kartlara iner.
- **Seviye bandı** partinin seviyesiyle seçili gelir, dokunulursa seçilen kalır. Bandın dışındaki parti oynayabilir; uyarı düşmanların bandın hangi ucuna göre geldiğini yazar.
- **Uzunluk seçimi** biyomlu akınlarda yok. Karışık koşu ve Malek Koşusu aynı kaldığı için Karışık'ta duruyor.
- **☠** kartta "Neredeyse yenilmez". Tema adları iki dilde tabloda (`temalar`); belge de oradan okur.
- **Savaşta görev:** şeritte görevin adı, ilerlemesi (kaçıncı tur, kalan masum) ve kaybettiren koşul. Taşınacak eşya kırılırsa "artık yapılamaz; düşmanları yenersen savaş yine kazanılır". Ad savaş durumunda `Goals.ad`: motor okumaz, bu alanı olmayan eski yarım savaş eski şeritle açılır.
- **Sonuç** üç yerde: savaşın sonuç kartı, savaş arası ve koşu sonu. Tamamlandı: ödüllere bir eşya daha. Tamamlanmadı: savaşın ödülü duruyor. Başarısız: ödül yok, akın sürer.
- **Görev başarısız ama parti ayaktaysa** "Düşmanlar kazandı" yazmaz, bozgun videosu ve efekti oynamaz; başlık "Görev başarısız, parti ayakta", savaş "geçildi" sayılır.
- **Doğrulama:** typecheck, ilgili testler, aktarıcı denetimi, build (ana parça 490,16 / 500 kB, bu PR büyütmedi), `check:harita`; Akın uçtan uca 360 px telefonda ve masaüstünde (iki görev savaş ekranında gerçekten bitirildi, EN kartlar). `check:ses` atlandı (ilgisiz).

## METIN-DUZELT PR D: Ray of Sickness, üç boss eşyasının yükü, kalan eşya güçleri, 4. grubun kapanışı (2026-12-26; kural sürümü 205, kayıt sürümü aynı)

- **Kapsam (kullanıcı kararı):** var olan kancalarla olan yapılır, yeni motor işi isteyen yapılmaz, listelenir. Yuva geri veren eşyalar (Eşyalar oturumu) ile silah ve zırh bağı (KUSANMA) kapsam dışı. `data/monsters.json` ve `icerik/ek-*.json` değişmedi.
- **Ray of Sickness (205):** isabette, ayrı kurtarma olmadan, büyücünün bir sonraki turunun sonuna dek Poisoned (SRD 5.2.1 s. 158). Poisoned'a bağışık yaratık yalnız hasarı alır.
- **Üç boss eşyasının yükü (sürümden bağımsız):** Filakteri Sarkacı, Kör Nokta Cübbesi ve Zincirli Dikilitaş'ın yükü karakterde kalır, kartındaki dinlenmeyle dolar (Korku Yükü uzun dinlenmede 1d4+2). Bossun karakter kaydı olmadığı için kendi savaşına hep dolu başlar.
  - Bununla birlikte bütün eşya yükleri kartta ve savaş çekmecesinde eşyanın adıyla yazıyor; önce `pk-esya-…` gibi ham kimlik görünüyordu.
- **Eşya güçleri (205):** kartında "Oyunda …" notu olan 265 güce yeniden bakıldı. 56'sı kartındaki gibi oldu ve notu kalktı, 31'inin notu kısaldı. Her biri motorda denendi: 204'te eski, 205'te kartındaki gibi.
  - *Yorum:* "zırhsızken" zırh ve kalkan yokken demek; alt sınıf aranmaz. AC veren cübbeler ve Kaya Koşumu'nun kartı yalnız zırhı yasaklıyor, kalkanla da işler.
  - *Yorum:* Kutsama Tacı'nda verdiğin her durum ve Vex işareti, Dikenli Parmak İzi Kalkanı'nda yalnız tutan Shove sayılır (kartları öyle yazıyor).
  - `src/battle/paket/` içinde yalnız bu iki eşyanın tetikleri ve mızrağın atış şartı için birkaç satır eklendi.
  - Motorda iki küçük düzeltme: suda yürüten eşyalar (SRD Ring of Water Walking dahil) çok derin suda da yürür; düşme hasarına direnç zarı değil hasarı yarıya indirir.
- **Yapılmayanlar:** 95 güç (79 eşya) yeni motor işi istiyor; kartlarında oyundaki hâli yazıyor, liste `harita/belgeler/METIN-DENETIM-2.md` 2. bölümde. En küçük iki iş çok gücü bitirir: Shove'un itilme korumasına bakması (sekiz güç; itilmeye bağışık yaratıkları da değiştirir) ve kaymayanın buzda, yağda zar atmaması.
- **Denge ölçülmedi:** aynı eşyaları takan bosslar güçlendi, en çok Hex (Blinded, Deafened, Poisoned, Charmed ve Frightened olmaz). Döküm DENGE.md'de.
- **4. grup kapandı:** 83 "Evet" satırının hepsi birleşmiş kodda motorda doğrulandı; 80'inde eksik kalmadı, üçünde küçük bir parça eksik. Alt sınıf tabloları güncel sayılarla yeniden yazıldı.
- Testler: `src/battle/metinDuzelt205.test.ts`, `src/battle/esya205.test.ts`, regresyon `src/sim/metinDuzelt205Regresyon.test.ts` (değişen güç yoksa 205 = 204; dört harita, 5 ft ve 3 ft). Kilit testi `metinDuzelt203.test.ts` (Sarsan Yankı'nın geniş sayımı) 205 ilkellerini ayırıyor.
- **#304 (KUSANMA, 204) üstüne alındı, bu iş 205 oldu.** `create.ts`'te iki taraf da kaldı: büyülü silah KUSANMA'nın yolundan (`esyaSilahi`), eşyanın 205 katmanı kural sürümüyle okunur. "Zırhsızken" koşulu kuşanılan büyülü zırha da bakar (test).
## AKIN-20 PR 1: tablo akınları, veri ve koşu (2026-12-26; kural, kayıt ve oda protokolü sürümü aynı)

- **Tek kaynak:** 200 akın `data/akinlar.json`'da (10 biyom × 5 seviye bandı × 4 zorluk). Ekran, koşu, ölçüm ve belge (`AKIN-20.md` ← `scripts/akin-20.ts`) aynı veriyi okur. Biyomu seçilen koşunun üreteci (`akinBiyom.ts`) kalktı; Karışık'ın üreteci ve Malek Koşusu aynı.
- **Tablo değişimleri (kullanıcı kararı):** Hasid Deniz Zor'a, Fettan Orman Zor'a, Kozmik Anka Volkan Kâbus'a, Tutsak Ejderha Buzul Kâbus'a (Açık Buzul'da; ara savaşlar sfenksler, çünkü Buzul'da iki ejderha teması zaten var). Boşalan Çöl Kolay finali kapsam kuralı için Ancient Blue Dragon oldu.
- **Deniz bugün iki savaş** (Güverte → Ada). Açık Deniz savaşları veride `bekliyor: "acikDeniz"`; harita gelince `acik.acikDeniz` açılır. Yalnız orada geçen 12 yaratık belgede.
- **Ölçek:** listeler 4 kişi ve bandın referans seviyesi (Kolay 2., Normal ve Zor 3., Kâbus 4. seviyesi) için. Oran partinin XP bütçesinden; %8'den yakınsa liste aynen. Önce yardımcı sayısı değişir (en çok 8 düşman), kalan fark düşman canına yazılır (0,5–1,5 kat). Boss hep kalır. Bandın dışındaki parti bandın en yakın ucu gibi ölçeklenir: güçlü parti kolay bandı kolay geçer, zayıf parti yüksek bandı zor oynar.
- **Görev:** yeri, nesnesi, masumu ve adı haritanın ızgara dosyasında (`gorevler`) ya da haritanın önerdiği hedefte. Hedef motoru değişmedi.
  - Başarısız görevde parti ayaktaysa akın sürer, o savaşın ödülü düşer.
  - Bütün düşmanlar ölürse savaş kazanılır: dayanma tamamlanmış sayılır; ulaşma, taşıma ve yok etme yapılmadıysa yalnız görev payı verilmez.
  - **Görev payı:** ödül teklifine ikinci bir eşya eklenir (dört seçenekten biri).
  - **Yok etme en az 3 tur sürer:** yapay zekâ denemesinde fıçı, mühür ve kuşatma hedefleri uzaktan atışla 1. turda bitiyor, savaş atlanıyordu.
  - Taşınacak eşya kırılırsa savaş bitmez, görev yapılmamış sayılır.
- **⚠ görev denemesi:** 37 işaretli savaşın hepsi yapay zekâyla oynandı, oynanamayan çıkmadı. Tablo yazılırken iki görev değişti: Ork Kampı'nda çadır yok etme (yakın dövüşle erişilemiyor) ve Nöbetçi'de gizli sandık, "6 tur dayan" oldu.
- **Yerleşim:** masumlar görevle birlikte kurulur; yalnız yüzen canavar derin suya, partiden en az 30 ft uzağa konur (yalnız tablo akınında). Tabloda harita değişmez; sığmayan yardımcı eksilir.
- **Kâğıt bosslar** Mahşer kadrolarıyla (`data/mahser-kadro.json`), kadro hayvanı kendi adı ve jetonuyla.
- **Dinlenme ve eşya savaş sayısına göre** (`data/akin.json` `tabloKosusu.savasSayisi`): 2–3 savaşta 1 kısa; 4'te 1 kısa 1 uzun; 5'te 2 kısa 1 uzun; 6'da 3 kısa 1 uzun. Yenilgide eşya için en az 1, 2, 2, 3, 3 zafer; ek eşya yalnız 6 savaşı bitirene.
- **Kâbus** motorda Zor'dur; asıl adı koşunun kendisinde durur.
- **Eski kayıtlar:** yarım biyom koşusu kendi güzergâhıyla sürer, derecesi eski anahtara yazılır (gerçek eski dosya `tests/fixtures/akin-biyomlu.json.gz`). Eski biyom dereceleri silinmedi, yeni kartlarda gösterilmez.
- **Ekran** bu PR'da yalnız yeni koşuya bağlandı: biyom kartları, partinin bandı, dört zorluk. Asıl ekran PR 2'de.
- **Denge ilk kez ölçüldü, listeler ayarlanmadı (kullanıcı kararı):** bant × zorluk başına iki örnek, 30 koşu, kural sürümü 202 (`DENGE.md`). Aynı zorlukta biyomdan biyoma büyük fark var: Normal Buzul %0–100; Kâbus Bataklık 5–16'da Zor'dan genelde kolay; Kâbus Şehir neredeyse hiç bitmiyor. Tam ölçüm ve liste ayarı birlikte yapılacak.
- **Doğrulama:** typecheck, ilgili testler, aktarıcı denetimi (`tsc`, `wrangler --dry-run`), build (ana parça 498,4 / 500 kB), `check:harita`, telefon boyutunda Akın uçtan uca. `check:ses` atlandı (ilgisiz).

## KUSANMA PR 1: büyülü silah, asa, zırh ve kalkan gerçek silah ve zırh gibi (2026-12-26; kural sürümü 204, kayıt sürümü aynı)

- **Silah:** tabanı belli büyülü silah ve asa taban silah almadan kendi saldırı satırını üretir. Ad, bonus ve güç eşyadan; zar, tür, özellik, menzil, yetkinlik ve Weapon Mastery tabandan. Kimliği `<taban>#<eşya>`: aynı tabandan düz silahla ayrı satır, bonus ve isabet eki yalnız kendisinde, artık yan eldeki saldırıda da.
- **Türü seçilen eşya** (Weapon, +1; Flame Tongue; Armor, +1; Armor of Resistance…): seçim sayfada `esyaTaban`. Oluşturucu öneriyle doldurur, oyuncu değiştirir; seçilmemişse eksik satırı çıkar. Akın ödülünde öneri kullanılır (eldeki uygun silah ya da üstündeki zırhın türü, yoksa yetkin olunanların en iyisi).
- **Zırh ve kalkan:** giyilen büyülü zırh öncekinin yerine geçer: AC, DEX sınırı, Güç şartı, gizlenme ve eğitim tabandan, bonus kendinden. Bir gövde zırhı, bir kalkan. "Zırhsız" cüppe, Mühür Taşı, efsun, çerçeve ve cephane eski kurallarında. Kartında yazan muafiyetler artık işler: Elven Chain (eğitim), Mithral Armor (Güç), Hellforge Plate (ikisi).
- **Çanta** (`canta`): taşınan ama kuşanılmayan zırh, silah ve kalkan; etkisi ve uyumu yok, ağırlığı sayılır. Ağırlık eşya başına bir kez: büyülünün kendi ağırlığı, yoksa tabanınki.
- **Eski karakter** (App'te bir kez): hiçbir eşya silinmez. En yüksek AC'li büyülü zırh giyilir, öbürleri ve türü farklı düz zırh çantaya; eğitim yoksa ya da AC düz zırhınkinden düşükse bugünkü zırh kalır. Türü seçilen zırh, üstündeki zırhın türünü alır: o düz zırh büyülünün kendisidir, ayrıca çantaya konmaz (ağırlık iki kez sayılmasın). ⚠ Eskiden iki zırhın bonusu toplanıyordu: böyle karakterin AC'si düşebilir. Kalkan eşyası, elinde kalkan yoksa yalnız eğitimliyse ve iki elli silahı, yayı, yan el silahı yoksa eline verilir. Taban silah olduğu gibi kalır; pact silahı, yan el ve silah yuvasındaki Mühür Taşı o taban silahı gösteriyorsa büyülü olanı gösterir.
- **Asalar:** SRD s. 204 gereği asa Quarterstaff olarak kullanılır; kendi silah bonusu olmayan altısı (Charming, Fire, Frost, Healing, Swarming Insects, Python) büyülü silah saldırısı sayılmaz.
- **Eski kayıt:** kural sürümü 203 ve altında kurulan savaşçı eski bağ kuralıyla (`kusanmaKapali`); kayıtlı savaşlar savaşçıyı içinde taşıdığı için hiç değişmez. Karakter ve savaş kayıt sürümleri aynı (alanlar isteğe bağlı).
- **Sayılar:** hazır karakterlerin, kâğıt düşmanların, bossların ve sim partilerinin AC'si ve en iyi saldırısı aynı; büyülü silah ayrı satır oldu (`harita/belgeler/KUSANMA-RAPOR.md`). Akın ödülünde silah ve zırh artık taban silah ya da aynı tür zırh istemez: yetkinlik, eğitim ve AC'nin düşmemesi yeter; havuz sınıf başına genişledi, dengesi ölçülmedi.
- **#293'ün eşyaları:** silah ve zırhları (Khopesh, Kanabo, Samurai Armor…) aynı kuralla kuşanılır, tablo testindedir; Barding binek zırhıdır, karakter kuşanmaz. Samurai Armor'ın oyuncu notu "Oyunda Half Plate Armor kuralları geçerlidir." (kullanıcı kararı).
- **Sürü parçacığı** (`swarmView.ts` `moteKindOf`): yaratık kimliği ortak kapıdan (`formMonsterId`) okunur, kâğıt bossun tabanını da görür; bugün sürü tabanlı kâğıt boss yok, görünüm aynı.
- **AC'si düşen eski karakter örnekleri** (Fighter 9, DEX 14): Plate Armor + Shadowknight Half Plate 20 → 18, Plate Armor + Armor, +1 + Plate of Endurance 20 → 19, Chain Mail + Shield + iki büyülü kalkan 21 → 20; hepsinde birden çok zırhın ya da kalkanın değeri toplanıyordu.
## DERLEME-HIZI: derleme 8 dakikadan 1,5 dakikaya (2026-12-26; kural ve kayıt sürümü aynı)

- **Neden:** `src/battle/reduce.ts` `applyEventCore` 20 çağrıyı iç içe yazıyordu. Rollup'ın ağaç ayıklaması iç içe çağrıda her düzeyde işi ikiye katlıyor: en içteki çağrı 8.388.610 kez ziyaret ediliyordu, 422 sn'lik paketlemenin 400 sn'si bu tek satırdı.
- **Düzeltme:** zincir aynı sırayla alt alta 18 adım oldu; oyun davranışı aynı. Yeni eşitleme ayrı satır olarak eklenir, iç içe yazılmaz.
- **Öbür zincirler değişmedi:** ikinci en derin zincir (`create.ts`, 9 düzey) ve öbür bütün çağrılar toplam 1 sn'nin altında.
- **Rollup ayarı değişmedi**, ağaç ayıklama açık; ana parça aynı boyda.
- **Süre iş özetinde:** `yayin.yml` "Derleme" adımının süresini özete yazar; sınır yok, uzaması işi düşürmez.

## UNUTULANLAR-1 PR 2: görünüm, ses ve harita (2026-12-26; kural ve kayıt sürümü aynı)

- **Savaşta görünüm değişimi tek yoldan:** `data/gorunum-degisim.json` (canavar → koşul + görsel), çizen `src/ui/gorunumDegisim.ts` `gorunumluDurum`: savaş ekranı çizdiği durumu bundan geçirir, kayıt, komut ve motor değişmez. Koşullar: `yariCan` (Mora Bölüğü, Boğulmuş Tayfa, Yosun Devi; can yarıda ya da faz 2, iyileşse de faz 2'de kalır), `maskeDustu` (Yâr-ı Kadim: savaş başlamış ve dost kılığı kalmamış), `ilkHamleyeDek` (Han-ı Yağma, Taht-ı Yağma: ilk turu gelene ya da hasar alana dek masum). Biçim değiştirende biçimin jetonu kalır.
- **İki yeni kesim:** `boss/taht-i-yagma-masum.webp`, `boss/moss-giant-ofkeli.webp` (`scripts/yeni-canavar-gorsel.mjs`).
- **Ses:** Ejder Mezarı, Orman Açıklığı ve Büyük Mağara bölgelerindeki öbür haritaların ortam sesi ve müziğiyle. Test: seçicide görünen her haritanın her varyantının ses kaydı var.
- **Ejder Mezarı gecesi:** gündüzle aynı ızgara, kural öbür Çöl geceleriyle aynı (`night`, 10 ft, pasif Algı −5, Gizlen avantajlı); sıcak kuralı ve sıcak dalgası yalnız gündüz. Balans satırları gündüzde ölçülür.
- **Işınlanma Salonu:** ızgarası taslak kaldı; seçiciye ve sese eklenmesi kullanıcı onayı bekliyor.
- **Evrim şeridi:** Dungeondex kartında aynı hattın evreleri görsel, ad ve CR ile yan yana; açık olan vurgulu. Mühür Ruhları `cizgi`/`kademe`den, mücevher ejderhaları `hatlar.kimlikler`den, Cuggullar ve Bükrek `data/evrim-hatlari.json`'dan. Mühür kartlarındaki "Sv.N" bağlantı düğmeleri şeridin yerine geçtiği için kalktı.
- **Zar adları (kimlikler aynı):** Çok Gözlü / Many-Eyed, Zihin Ağı / Mindweb, Denizanası / Jellyfish, Yutan / Devourer. Yutan herhangi bir Ooze, Denizanası Octopus ya da Giant Octopus yenince açılır. Dördünün de ipucu artık hangi canavarın yenileceğini yazar.
- **Efektler (var olan çizimlerle, veri `data/efekt-baglama.json`):** `jetonNuru` (Hızır paladininin yüzünde hafif ışık), `eleGecirme` (sis bedene uçar, el belirir; sürdükçe halka, bastırılmışken yok; bitince sis çıkar), `haritaSprite` (Sütun Harabesi gecesinin portalı döner). Efekt ayarı kapalıysa ya da hareketi azaltta animasyon yok.
- **Yan tutulan telefon (844×390, 667×375):** "Turu bitir" görünüyor ve dokunulabiliyor (harita kenarındaki karakterde de; radyal menü içeri kayıyor), taşma yok. Düzelen tek şey: altıgen bilgi kutusu nişan ipucunun üstüne biniyordu, artık altına iniyor.
## METIN-DUZELT PR C: uyum koşulu, sütun nefesi, kurtarma sırası, kartlarda oyuncu notu (2026-12-25; kural sürümü 203, kayıt sürümü aynı)

- **Kapsam (kullanıcı kararı):** METIN-DENETIM-2'de PR B'den kalan satırlar ve eşya kartlarındaki geliştirici notları. `src/battle/paket/` yalnız Sarsan Yankı'nın sayımı için açıldı; `icerik/ek-*.json` ve `data/monsters.json` değişmedi. Ocean-Nightmare'in üç savaşlık zinciri Serüven'e kaldı.
- **Uyum koşulu (sürümden bağımsız):** kartında koşul yazan 27 katalog ve 21 SRD eşyası yalnız **yeni** takılırken denetlenir: oluşturucunun Donanım adımı ve Akın ödülü (eşya takılan başka yer yok). Kayıtta takılı olan kalır; hazır karakterler, kâğıt düşmanlar, bosslar ve savaş koşulu bilmez. Çoklu sınıfta sınıflardan biri yeter. Neden eşyanın altında yazar; eşya eklendikten sonra sınıf değişirse eksik listesine düşer.
  - *Yorum:* katalogdaki "Büyücü", Spellcasting ya da Pact Magic özelliği olan sınıftır (Paladin ve Ranger dahil). SRD'nin "a Spellcaster"ı, tür, feat ya da sınıf özelliğiyle en az bir büyü yapabilen herkestir (SRD 5.2.1 s. 204). Dwarven Thrower: Dwarf ya da Belt of Dwarvenkind takan.
- **Sütun kipi (203):** Judgment Breath ve Ten Seals Breath 300 ft içinde görülen bir noktaya, 60 ft yarıçapla iner. Hasar, kurtarma, ortak şarj ve dost iyileştirmesi Işın'la aynı; çemberdeki uçan da alandadır (gökten indiği için yüksekliği sorulmaz). Yapay zekâ üç kipten beklenen değeri en yüksek olanı seçer.
- **Önce avantajlı zar, sonra Legendary Resistance (203):** ikisine birden sahip herkes (yedi canavar, 16 Mahşer düşmanı, Ak ve Yeşim Malek, Mora). Avantaj hangi kurtarmada varsa orada. Hakkın öbür kuralları aynı. Denge ölçülmedi (DENGE.md notu).
- **Sarsan Yankı (203):** sahibin kendi komutuyla düşmanın üstünde yeni beliren her durum sayılır: büyü, Topple, Shove, Grapple, sınıf özelliği, Slow ve Sap. Sayılmayan: Vex (düşmana durum vermez), hedefin zaten taşıdığı durum, senin tarafına geçen ya da vuruşla düşen yaratık.
  - Çizmenin 1d4 hasarı, hasarla biten durumu (Sleep, Hypnotic Pattern) hemen bitirir. Kart hasarı ve durumu birlikte yazdığı için değiştirilmedi.
- **Kart dili (sürümden bağımsız):** eşya kartındaki `not` geliştirici notudur, artık gösterilmez, veride kalır. Karttan farklı işleyen 263 güce `oyuncuNotu` yazıldı (189 kısmi gücün hepsi); etkisi olan her kısmi güç bunun için motorda yeniden denendi. Kilit testi `src/dungeondex/kartIzi.test.ts` bütün kartları TR ve EN tarar; kısmi güce oyuncu notu yazılmazsa da kırmızı yanar. Rozetler ve Akın'ın ödül havuzu (`durum`) aynı; Akın'ın ödül kartı da notu gösterir (tek yer `src/ui/trDesc.ts` `gucMetni`). Dungeondex kartında uzun güç adı artık satır kırar, metni dar bir sütuna sıkıştırmaz.
- **#293'ün 21 yeni eşyası** da aynı testten geçti ve motorda bakıldı: Samurai Armor'ın notu oyuncu notu oldu; Floating Grimoire öbür yuva eşyaları gibi harcanmış yuvaya bakmıyor, kartı bunu söylüyor. Kalanlar kartında yazanı yapıyor (toplam 265 oyuncu notu).
- **Tectonic Shift** kartta yalnız oyundaki hâliyle: sarsıntı, bozulan konsantrasyon, Prone.
- **Denerken çıkan, düzeltilmeyen bulgular** (kapsam dışı, raporda): yuva geri veren üç eşya harcanan yuvaya bakmıyor; üç boss eşyasının yükü her savaşa dolu başlıyor; Element Uyumu'nun 1d6'sı, Kadim Şimşek Atışı'nın itmesi ve iki "zırhsızken" gücü işlemiyor; Kutsama Tacı ve Dikenli İtiş durumları dar sayıyor; Ray of Sickness Poisoned yapmıyor. Eşyalarınki kartında yazıyor.
- **PR B'den beri kırmızı kalan iki test düzeldi:**
  - `monsterFx.test.ts`, "yutma ok atmaz, kapanan ağız": 201'den beri Abyssal Swallow yalnız tuttuğu yaratığa, test ise hedefi tutturmuyordu. Artık yaratığın kendi dokunacı tutar, sonra yutar (Titan of Nightmare, Ocean-Nightmare). Efektte hata yoktu: kapanan ağız tek saldırıda, Multiattack'ta ve yapay zekânın turunda çiziliyor.
  - Eşya şema testi: okunmayan bir alan silindi.
- **Doğrulama (birleşmiş kod; #299, #301, #293, #294 dahil):** tür denetimi temiz; ilgili 230 test dosyası (2688 test) yeşil; değişen güç yokken 203 = 202 (Çöl, Kale, Mağara, Orman; 5 ft ve 3 ft); yapım yeşil, ana parça 497,90 kB (kod eklenmedi, yalnız yeni bir tembel dosyanın adı); oda aktarıcısının tür denetimi ve deneme dağıtımı temiz; harita kontrolü 186/186 (#293 ve #294'ten önce; kullanıcı kararıyla tekrarlanmadı). Ses kontrolü ilgisiz, atlandı.

## CANAVAR-ESYA PR 1: canavarların taşıdığı 21 eşya (2026-12-25; kural, kayıt ve oda protokolü sürümü aynı)

- **Kapsam:** 21 yeni katalog kaydı (`data/items-katalog.json`, `OZGUN#801–821`), ikonları (`esya-canavar-1/2.jpg`), TR ve EN açıklamaları, silah bağları. Etkiler yalnız var olan alanlardan ve ilkellerden; motora kod eklenmedi, `data/monsters.json` aynı. Kartta yazan her etki `src/battle/canavarEsya.test.ts`'te gerçek motorda denenir.
- **Kural sürümü artmadı:** yeni eşya hiçbir eski savaşta yok; var olan eşyaların davranışı değişmedi.
- **Kurulamadı (karta yazılmadı):** Marksman's Eyepatch'in "uzun menzilde dezavantaj yok" etkisi (menzil dezavantajını kaldıran alan ya da ilkel yok); Barding'in AC'si (binek zırhı yok). İkisi `gizli: true`: Dungeondex'te görünür, oluşturucuda seçilemez, Akın ödülü olmaz. `Item.gizli` yalnız bu iki listeyi süzer.
- **Uyum ve fiyat** aynı nadirlikteki katalog eşyalarının ölçüsünde: çok nadir ve efsanevi hepsi uyumlu; nadirde sürekli ek hasar ya da iki etki verenler uyumlu, tek ve koşullu etkililer (Kanabo, Samurai Armor, War Scythe) uyumsuz; olağandışı hepsi uyumsuz. DC: olağandışı 13, nadir 14, çok nadir 15.
- **Yorumlar:** War Scythe'ın +2d6'sı veride `1d6` (motor kritikte zarı ikiye katlar, toplam 2d6); Pharaoh's Nemes'in bakışı tek hedefe; Goblin King's Crown takanın bonus eylemi, dostun tepkisi; Soul Sack'te "yanında" 5 ft, ruhlar savaş sonunda dağılır; Ice Devil's Spear'ın dönüşü için ek veri gerekmedi (fırlatılan silah elden çıkmıyor).
- **Bilinen sınır (var olan ilkel):** Floating Grimoire'ın yuvası, öbür yuva eşyaları gibi, en çok 4. seviyenin en yüksek yuvasına eklenir; motor o yuvanın harcanmış olduğunu denetlemez.
- **İkon:** ruh çuvalının ağzındaki gri duman ve geyik tacındaki iki küçük macenta boşluk manifestteki `zeminBoya` ile temizlendi; çizimler yeniden boyanmadı.
- **PR 2** (bütün canavarların eşyası) bu PR birleşince.
## CANAVAR-GORSEL-2: kalan SRD canavar jetonları ve uyuyanlar (2026-12-25; yalnız görünüm, kural, kayıt ve oda sürümü aynı)

- **Kapsam:** 45 sayfadan 278 jeton (264 canavar, 14 uyuyan). Önceki PR ile 304 jeton yeni sayfalardan. `public/monsters`'ta eski piksel çizimle yalnız sekiz uyuyan kırmızı ve altın ejderha kaldı.
- **Yeşil zemin:** sayfada `zemin: "#00FF00"` (dev-3, siradan-9). Resim ters çevrilip macentayla aynı çözümden geçer; Ankheg salyası ve Gelatinous Cube silinmez.
- **Yumuşak çizim ters listeden:** `src/ui/yumusakJeton.ts` artık piksel kalanları (`data/canavar-sayfalar.json` `eski`) okur, geri kalan her canavar ve uykusu `auto`. Neden: 304 kimliğin tamamı ana parçaya girseydi 500 kB sınırına dayanırdı. Test `eski`yi diskle karşılaştırır; uyuyan ejderha sayfası gelince kimliği `eski`den silinir.
- **Uyanık 40 renkli ejderha da yumuşak (kullanıcı):** onlar piksel değil, boyalı çizim; `eski`den çıktı, dosyalarına dokunulmadı. Piksel kuralı yalnız Dungeondex vitrinindedir, savaş jetonunda hiç yoktu: fark vitrinde görünür, savaşta görüntü aynı.
- **Renk ve çizim düzeltmeleri veride (`kesim`):** `isima` (kılıç şimşeği, ağız şimşeği, sırt parıltısı), `hale` (Ghost'ta silindi, Will-o'-Wisp'te hafif camgöbeği ışıma), `mor` (zeminden mor kapan arka parça gövdenin koyusuna), `sil` (Couatl'ın kopuk kuyruk parçası), `madalyon` (Priest'in göğsündeki haç yerine düz madalyon). Violet Fungus ve Purple Worm gerçekten mor, dokunulmadı.
- **İstek dışında aynı kusur görülen yerler ⚠:** arka kanat, kuyruk, bacak ya da dal ucundaki mor Wyvern, Pit Fiend, Chimera, Darkmantle, Crab, Warhorse Skeleton, Awakened Shrub, Shambling Mound, Dryad ve Green Hag'de de; pembe ince çizgi Solar'ın kirişinde, Gladiator'ın ağında, Hezrou'nun salyasında, Hell Hound'un kıvılcımında, Animated Flying Sword'un hız çizgisinde ve böcek sürüsünün kanatlarında giderildi.
- **Eski `--temizle` kalktı:** Specter, Gorgon ve Will-o'-Wisp artık yeni çizimden. Betikte yeni `--kimlik a,b` yalnız o jetonları keser.
- **Kraken** `kraken.png`den (kullanıcı; `dev-1.jpg` kullanılmaz), renk ve çizim ayarı yok. Ocean-Nightmare ve Titan of Nightmare değişmedi (`public/boss`, `data/boss-gorsel.json` aynı).
- **Boyut:** `public/monsters` 9.340.902 → 10.022.608 bayt (352 dosya).
- **Kontrol:** 278 jeton koyu ve açık zeminde (`docs/sabah/canavar-gorsel-2/`); sayımda pembe kenar yalnız Violet Fungus'ta (kendi rengi). Game Master'ın canavar listesi yalnız ad gösterir; görselli seçici Wild Shape biçim listesidir.
- **Doğrulama:** typecheck, aktarıcı tür denetimi, ilgili testler, build (ana parça 497,08 / 500 kB). check:harita 186/186 (#289 alındıktan sonra). check:ses atlandı (ilgisiz).
## UNUTULANLAR-1 PR 1: 19 boss seçilebilir (2026-12-26; veri ve arayüz, kural ve kayıt sürümü aynı)

- **Hata:** Game Master seçicisi yalnız kendi haritası olan kâğıt bossları (Malek'in yedi hâli) gösteriyordu. `data/kagit-dusmanlar.json`'daki Mora, Tarvok, Hex, sekiz iblis ve sekiz melek hazırdı ama seçilemiyordu.
- **Dört grup veriden:** kayıtta `grup` (`ana`, `malek`, `iblis`, `melek`), Hex'te `uyari: "yenilmez"` ("neredeyse yenilmez"). Bosslar canavar listesinde kendi katlarında; arama ve kademe süzgeci onlara da işler, haritaya uyma süzgeci işlemez. "Karakter düşmanlar" katında yalnız kayıtlı karakterler kaldı.
- **Ortak kadro:** `data/mahser-kadro.json`. `data/sim-boss.json`'un 16 `mahser-<ad>` satırı listeyi `kadro` ile oradan alır (`src/sim/bossSatir.ts`), "Kadrosuyla ekle" de (`src/app/kadro.ts`). Listeler taşımadan öncekiyle birebir, sırası dahil (`src/app/kadro.test.ts`). `mahser-<ad>-tek` satırları olduğu gibi. Hodbin'de düğme yok, "tek başına savaşır" yazar.
- **"Kadrosuyla ekle" seçime ne yapar (kullanıcı kararı):** seçim hiç değiştirilmemiş açılış varsayılanıysa (iki Wolf) kadro onun yerine gelir; kullanıcı canavar ya da boss sayısına dokunduysa üstüne eklenir (`kadroSecimi`, `src/app/kadro.ts`). Boss zaten seçiliyse sayısı artmaz; boss seçiliyken düğme ikinci kez basılmaz.
- **Kadronun hayvanı:** yedi iblisin yanındaki canavar sunak hayvanı çizimi ve kendi adıyla gelir; stat, canavar kimliği ve mekanik aynı (test savaşçının bütün alanlarını karşılaştırır). Seçicide ayrı satır; tek başına seçilen Griffon, Harpy vb. değişmez. Savaşta ad Türkçe yazılır, EN arayüzde çizerken çevrilir. Hasid'in Yılanı'nda sürü parçacıkları çizilmez (tek yılan çizimi). `sunak-aslan` bağlanmadı: Hodbin'in hayvanı yok.
- **Dungeondex:** 16 kart Mora kartıyla aynı düzende; etiket İblis / Melek. İmza silahının adı iki dilde, ek hasarı saldırı satırında.
- **CR yerine seviye (kullanıcı kararı):** profilinde CR olmayan 16 kâğıtta kart ve seçici tahmini CR yazmaz, kâğıdın gerçek seviyesini yazar ("18. seviye", "Level 18"; kâğıtlar 11–20 arası). Tahmin (`crTahmini`, `sheetFoeCr`) yalnız süzme, sıralama ve bütçe hesabında; kâğıda CR yazılmadı (savaşçıya ve XP'ye girerdi).
## KUCUK-MOTOR 3: Kargış Bağı, Kader Saptırma, Sonsuz Lanet, Element Alanı, Kılıktan Kılığa ve yapay zekâ (2026-12-25; kural sürümü 202, kayıt ve oda protokolü sürümü aynı)

- **Kapsam (kullanıcı kararı):** denetimin 20–23. maddeleri + Kader Saptırma + Kargış Bağı; ikinci turda Sonsuz Lanet, CHA ve zırh yetkinliği. Ölçü Türkçe kart; kartta olmayan sayı TR ve EN karta eklendi. 200 ve 201 METIN-DUZELT'in, bu iş 202.
- **Lanetle (Kargış Bağı):** bonus eylem, 30 ft içinde görülen bir düşman, 1 dakika, kurtarma ve konsantrasyon yok, uzun dinlenmede yeterlilik bonusu kadar; tek hedef, yenisi eskisini kaldırır. 19–20 kritik (yalnız silah saldırısı), Kargış Gölgesi ve Zırh Kıran Lanet "senin lanetlediğin" hedefe bakar: Lanetle, Hex, Bestow Curse.
- **CHA ve yetkinlik (Kargış Bağı):** yakın dövüş silahıyla (fırlatma ve yan el dahil; Unarmed Strike ve menzilli silah hariç) saldırı ve hasarda CHA, yüksekse; Medium Armor ve Shield yetkinliği. İkisi de sürümsüz: karakter verisi (`yetkinlik` ilkeli), kayıtlı savaş savaşçısını kendi içinde taşıdığı için değişmez. Oluşturucunun eğitim satırı alt sınıfı ve ikinci sınıfı da sayar, karakter kâğıdında "Zırh eğitimi" satırı var. CHA ile vuruş STR saldırısı sayılmaz (Rage hasarı, Reckless Attack).
- **Sonsuz Lanet:** bedelsiz lanet düğmesi yok. Lanetle ile lanetlenen düşman ölünce (kim öldürürse öldürsün) sahibine sorulur: tepkiyle, Lanetle hakkı harcamadan, 30 ft içinde gördüğü ve seçtiği başka düşmana, lanetin kalan süresiyle. Hex ve Bestow Curse aktarılmaz. "Gördüğün" şartı Lanetle'yle aynı olsun diye konuldu (seçim listesi gizlenen düşmanı ele vermesin); karta yazıldı.
- **Kargış Gölgesi:** düşman lanet sürerken ölmüş olmalı; ceset başına bir kez.
- **Kader Saptırma:** isabet o an işlemez, vuruşun ek etkileri de gelmez. Hasar sahibin sonraki turunun SONUNDA o altıgende kim duruyorsa ona gelir (dost dahil), boşsa boşa gider; altıgen o ana dek haritada ⏳ ile işaretli. Kendi turunda ertelenen (fırsat saldırısı) o turun değil sonrakinin sonunda gelir; turu atlanana da gelir.
- **Element Alanı (Deniz):** auranın Şimşek hasarını alan düşman CON kurtarması atar (DC 8 + yeterlilik + CON; kullanıcı onayladı); geçemezse kendi sonraki turunun başına dek Paralyzed. Bağışık yaratığa zar atılmaz, Legendary Resistance çalışır.
- **Kılıktan Kılığa:** 1 dakika su altı nefesi ya da +1 AC (biri öbürünün yerini alır); biçimdeyken bonus eylemle bilinen başka Beast biçimine hak harcamadan geçiş, yeni geçici can yok, seçim var olan Wild Shape menüsünden. Elemental Kılık bedelini öder.
- **Yapay zekâ:** laneti saldırıdan önce kullanır, lanetli düşman ayaktayken yenilemez. Ertelediği vuruşun geleceği kareden turunu bitirmeden çıkar; yalnız fırsat saldırısı yemeyecek, tehlikeli zemine girmeyecek ve yeni düşmanın yanına gelmeyecekse. Psişik Kirpi: bıçak yalnız eldeki silahtan iyiyse; Düşün Sisi zayıf saldırı turunda, uzun savaşta ya da canı yarıya inince. Kılıçlı keşiş: ok bonusu yalnız ok atacakken ve yetişebileceği düşman yokken.
- **Eski kayıtlar:** yeni davranış paketin `s202` katmanında ve `surumMin: 202` ilkellerinde; 201 ve altında başlamış savaş aynen sürer.
- **Regresyon altını (`mc3-altin.json`) yenilendi:** `faz2`, `katalog109`, `katalog110` ve aynı altını okuyan `mc3`, `srd106`, `riderResist108`, `sakatlik`, `entegrasyon112` #288'den beri kırmızıydı. Kanıt: #288'den önceki ağaçta 75 savaşçının hepsi altınla aynı; #288 ağacında yalnız Aria (paladin, 11. ve 20. seviye) farklı ve tek fark hazır büyülerine eklenen Oath of Devotion 9/13/17 yemin büyüleri (SRD 5.2.1; test fikstüründe bilerek eklendi); #288 ağacında yalnız o veri geri alınınca 103–112'nin hepsinde eski altın dönüyor. Değişen: iki savaşçının özeti (iki tabloda); savaş imzaları aynı.
- **Denge:** ayar yapılmadı; dört senaryoluk küçük önce/sonra örneği (ilk turun yapay zekâ işleri) ve güçlenen/zayıflayan listesi `DENGE.md`'de.
- **Doğrulama:** `src/battle/kucukMotor202.test.ts` (gerçek motor, 201 karşılaştırması, replay), `src/screens/kargisBagi.test.tsx`, regresyon `src/sim/kucukMotor202Regresyon.test.ts` (dokunulan alt sınıf yokken 202 = 201), biçim menüsü tarayıcıda, typecheck, aktarıcı denetimi, build; check:harita sonucu PR'da. check:ses atlandı (ilgisiz).

## METIN-DUZELT PR B: katalog eşyaları ve bizim yaratıklar (2026-12-25; kural sürümü 201, kayıt sürümü aynı)

- **Kapsam:** METIN-DENETIM-2 raporunun 2. ve 3. grubu. Eşyalarda 33 satırın 31'i, yaratıklarda 27 satırın 23'ü kapandı; ters yöndeki bilgiler kartlara yazıldı (yaratıklar TR ve EN; katalog eşyasının kartı yalnız Türkçe, İngilizcesi zaten yok). Satır başına sonuç ve yapılmayanların nedeni raporda. `icerik/ek-*.json`, `src/battle/paket/` ve `data/monsters.json` değişmedi.
- **"1 tur" (eşya güçleri):** kullananın bir sonraki turunun başına dek (SRD "1 round"); sıra ne olursa olsun herkes bir tur oynar. Kartı "o tur" diyen güçler eskisi gibi. "N tur" süren hasar ve iyileşme engeli tam N kez işler. Alt sınıf paketlerindeki aynı satırlar kapsam dışı (4. grup).
- **Büyülenen düşman büyüleyene saldıramaz:** ortak kuralda (`range.ts`), eşya ve alt sınıf güçlerinin hepsinde. Gölge İrfanı ile Peri Cazibesi'ni 198 zaten paket verisiyle düzeltmişti; ikisi çakışmaz.
- **"Saldırına ekle" diyen eşya gücü büyü saldırısında da** (yalnız kartı büyüyü ayırmayan eşyalarda). Önce eşyanın kaynakları eklenir, sonra 198'in tepkiyle dezavantajı sorulur: zaten dezavantajlı saldırıda tepki boşa gitmez.
- **Eşya yükü:** 12 eşyanın yükü her savaşta kendiliğinden doluyordu; artık karakterde kalır ve kartındaki gibi dinlenmede dolar (sürümden bağımsız).
- **Yorumlar:**
  - *Titan, Ocean-Nightmare:* "dokunaçlardan birinin yerine": her seçenek çok saldırıda en çok bir kez; Fling ve Abyssal Swallow yalnız tutulan yaratığa.
  - *Ten Seals Burst:* alandaki dost zarar görmez, 100 can iyileşir. *Rainbow Burst:* dost önce 30 geçici can alır, hasarın kalanı işler (kartın söylediği sıra).
  - *Wing Storm, Ember Wing Flap:* uçuş yalnız yaratığın yakın dövüş erişiminde düşman yokken.
  - *Gamma:* binicisi üstündeyken kuvvet hasarına hep bağışık. *Rainbow Burst'ün "yeri açığa çıkar"ı* yalnız görünmez ya da gizlenmiş hedefte.
  - *Kristal Kabuk:* tek hedefli, kurtarma isteyen büyü seker; alan büyüsü sekmez.
  - *Yeti, Chilling Gaze:* süre kartta yok; motorun genel sınırı (1 dakika) ve her tur sonunda yeniden kurtarma.
- **Cosmic Phoenix:** son düşman olarak 0 HP'ye inince savaş bitiyor, Rebirth from Ashes hiç işlemiyordu. Artık yumurta çatlayana ya da kırılana dek savaş sürer.
- **Denetimin iki yanlışı düzeltildi:** Zırh Kıran Balyoz'un direnç delmesi "her silahta" değil, hiçbir silahta işlemiyordu; Cosmic Phoenix'in doğuşu "çalışıyor" yazılmıştı.
- **Faz metni sürümlü:** faz bloğunun metni günlüğe ve süren etkinin adına da giriyor. Düzeltilen dört fazda eski savaş eski metnini görür (`notEski`, `faz2Surum.ts` `faz2Kopya`).
- **On kalkanın +2 AC'si** sihirli, kalkanın kendi +2'sine ek (2026-11-26 kararı, K8). Değer aynı; kart artık toplam +4'ü yazıyor.
- **Kartta olmayan sayı eklenmedi.** Kullanıcı kararı bekleyenler: 27 eşyanın sınıf koşulu, Judgment ve Ten Seals Breath'in sütun kipinin menzili, Magic Resistance ile Legendary Resistance'ın sırası (bütün efsanevi yaratıklarda ortak).
- **Güçlenenler (denge ölçülmedi):** Hex on taşın hepsini taktığı için günde birer kez on alan gücü daha kullanır; korkutan bakışlı üç ejderha bakıştan sonra bütün saldırılarını yapar.
- **Eski kayıt ve replay:** 198 kuralıyla bütün SRD dışı yaratıklar, 26 kâğıt düşman, bütün eşyalar ve 13 alt sınıf `birlesik`'le birebir karşılaştırıldı; iki fark var: eskiden hata veren Sessiz İğne Üfleci (ve bağlı Blowgun) artık her sürümde atılıyor, iki Gamma ejderhasının nefes açıklaması yeni metinle. Regresyon: değişen güç yokken 201 = 200 (Çöl, Kale, Mağara, Orman 5 ft; Orman 3 ft).
- **Doğrulama:** `src/battle/esya201.test.ts`, `yaratik201.test.ts`, 198–200'ün testleri, eski kayıt testi ve ilgili 142 test dosyası, regresyonlar 201 = 200, 200 = 199, 199 = 198, 198 = 197, typecheck, içe aktarma testleri, aktarıcı denetimi, build (ana parça 498,02 / 500 kB), check:harita 186/186. check:ses atlandı (ilgisiz). `faz2Regresyon`, `katalog109Regresyon` ve `katalog110Regresyon` `birlesik`'in kendisinde de kırmızı (#288'den beri altın dosya yenilenmedi); bu işle ilgisi yok.

## METIN-DUZELT PR A: bizim 13 alt sınıf (2026-12-25; kural sürümü 200, kayıt sürümü aynı)

- **Kapsam:** METIN-DENETIM-2 raporunun 1. grubu: kartında yazıp oyunda olmayan 24 satır ve oyunda olup kartta yazmayan 17 satır. Hepsi kapandı; satır başına sonuç raporun son sütununda. `icerik/ek-*.json` ve `src/battle/paket/` değişmedi. Katalog eşyaları ve yaratıklar PR B'de.
- **İki motor hatası:**
  - *Sabır:* karşı vuruş keşişin silahsız saldırısıyla gelir; hak ve tepki yalnız vuruş yapılınca harcanır.
  - *Barış Azizi:* güç, havuzu bitiren vuruştan önceki hâle bakar; vuruş sahibine gelse de işler. Kimse düşmez: konsantrasyon, öfke ve duruş bozulmaz. Aynı komuttaki öbür hasarlar havuzdan düşmeye devam eder.
- **Sayılar kartta ya da tasarım belgesinde yazılı, yeni sayı yok:** Yüce Taht'ın "canın yenilenir"i her tur başında 2 × Fighter seviyesi geçici can (`docs/imza-alt-siniflar/imza-fighter-imparator.md`); Kalemin Gücü'nde zaten yetkin olunan beceride uzmanlık (`imza-bard-sair-koleji.md`).
- **Yorumlar:**
  - *Sepet:* "uykuya dalar" = Unconscious: yakından isabet kritik, hasar uyandırır.
  - *Omuz Ver:* tutmayan saldırı, kurtulma ve kontrolde; yalnız destek yetiyorsa ve destek verene sorularak. Doğal 1'le ıskalayan saldırıda sorulmaz (hiçbir ek onu isabete çevirmez).
  - *Ortak Şifa:* rahibin her iyileştirmesi sayılır, turda bir. Vuruşla can emmek başkasını iyileştirmek sayılmaz.
  - *Dostunun Yası, Ölümsüz Dize, Yetişen Mucize:* aşırı hasarla doğrudan ölen dost da "düşmüş" sayılır; ikisi onu 1 canla kaldırır. Bedeni kalmayan ve lava düşen kurtulmaz. Ölümsüz Dize'nin tek hakkı artık aynı anda düşen iki dosttan birine yeter (eskiden ikisi de kalkıyordu).
  - *Yetişen Mucize:* saldırı dışındaki hasarda komut sonunda sorulur; saldırıda istemeyene yeniden sorulmaz. Game Master'ın elle can ayarı tetiklemez.
  - *Buyruk:* dostun erişiminde düşman yoksa düğme reddedilir, hak gitmez.
  - *Yıldız Falı:* ilk zar artık yetenek kontrolü de olabilir (pasif değerlerde işlemez, harcanmaz).
- **Kalemin Gücü** oluşturucuda iki beceri seçtirir (18 becerinin hepsi: kart liste vermiyor); seçilmezse eski ikili (Performance, History). Karakter kâğıdına ait, sürümden bağımsız; süren savaş kendi kopyasını taşır. Serüven'de seçim bir kez yapılır, sonra değişmez.
- **Gece Şiiri ve Gök Rehberi:** Game Master kurulumundaki "Herkes uzun dinlensin" de kamp sayılır (Gök Rehberi seçili harita tamamen kapalı değilse). Karakter listesindeki tek kişilik dinlenme sayılmaz.
- **Oyunda karşılığı olmayanlar** (dil, kılık değiştirme, Herbalism Kit): kartta "Savaş dışı: …"; yeni sistem kurulmadı.
- **Kartın devamı görünür:** oluşturucudaki güç satırı yalnız ilk cümleyi gösteriyordu; kart daha uzunsa tamamı satırdaki ⓘ'de (bütün alt sınıflarda). Hak, bedel ve menzil bilgisi böylece yalnız Dungeondex'te kalmaz.
- **Veri biçimi:** sürümlü eylem alanları `data/imza.json` kaydında `metin` (200+ kaydın üstüne yazılır); tek kaynak `scripts/k50-imza-veri.py`.
- **Bilinen, değiştirilmeyen:** Moral kapalıyken umudu 0'da öfkesi biten Geride Kalan'ı çoğu zaman kimse kaldıramıyor, savaşın sonuna dek yerinde kalıyor. Kart artık bunu söylüyor; kuralı değiştirmek kullanıcı kararı.
- **Regresyon:** bu alt sınıflar yokken 200 = 199 (Çöl, Kale, Mağara, Orman 5 ft; Orman 3 ft). Denge ölçülmedi.
- **Doğrulama:** typecheck, ilgili testler (198 ve 199'un testleriyle birlikte), içe aktarma testleri, aktarıcı tür denetimi, build (ana parça 497,71 / 500 kB). check:harita ve check:ses atlandı (ilgisiz).

## KUCUK-MOTOR 2: on iki alt sınıf işi (2026-12-25; kural sürümü 199, kayıt ve oda protokolü sürümü aynı)

- **Kapsam (kullanıcı kararı):** 11–19. maddeler + PR 1'de sorulan Taş Perde, Zırh Kıran Lanet, Siper Ezgisi. Ölçü Türkçe kart; kartta olmayan sayı TR ve EN karta eklendi.
- **Fıçı Dansı:** Flurry of Blows yapılınca (isabet beklenmez) o tur Disengage ve +10 ft; eskiden hep açık olan +10 ft kalktı.
- **Ejder Soluğu:** beş element; seçim o turun nefesine ve silahsız/Monk silahı vuruşlarına işler, tur bitince kalkar. Nefesten önce ayrı bedava düğmeyle de seçilir; seçiliyse nefes yeniden sormaz. Koni 11. seviyede 30 ft. Karta 17. seviyedeki 3d10 da yazıldı (oyunda zaten vardı).
- **Korku Aurası:** hız 0 ve hasar yalnız **senden** korkana (eskiden hasarda korkunun kaynağına bakılmıyordu).
- **Merhamet Elçisi:** her isabette, tepki harcamadan, aldığın hasarın yarısı aynı türde. "Tüm hasarlara Direnç" listesinde Psychic eksikti, eklendi.
- **Kök Hışmı ve Ölülere Hükmet:** ikişer düğme, Channel Divinity hakkı ortak. Uygun hedef yoksa hak harcanmaz. Hükmette CR paladin seviyesinden düşük olmalı (çoklu sınıfta paladin seviyesi), efsanevi yaratık, Legendary Resistance'ı olan ve boss profilli kâğıt hariç; yenisi tutunca önceki serbest, tutmazsa önceki kalır. Etki savaş durumunda yaşar, savaş bitince kendiliğinden biter.
- **Efsunlu Baskın:** turun ilk büyüsündeki bütün kurtarmalar (alan dahil; yapanın kendisi hariç); silah isabetine bağlı eski etki kalktı.
- **Peri Cazibesi:** WIS eki karakter kâğıdında bütün CHA becerilerine (en az 0); kâğıttan geldiği için sürümden bağımsız.
- **Taş Perde:** isabet eden d20 yeniden atılır, yeni zar geçerli (kritik de gidebilir, gelebilir). Vakit Kaydırma ile aynı yol; ikisi de varsa sırayla sorulur.
- **Zırh Kıran Lanet:** "lanetlediğin" = senin Hex'in, Bestow Curse'ün ya da Sonsuz Lanet'in. d6 tepki verilince atılır, tutmazsa da tepki harcanır.
- **Siper Ezgisi:** saldırı dışı hasarda da sorulur; her yuva seviyesi ayrı seçenek (Pact yuvası dahil), istemde kalan hasar yazar. Yapay zekâ yeten en küçük yuvayı seçer; 10'dan az ve öldürmeyen hasara harcamaz (`data/yapay-zeka.json` `yz199`).
- **Eski kayıtlar:** yeni davranış paketin `s199` katmanında ve `surumMin: 199` ilkellerinde; 198 ve altında başlamış savaş aynen sürer.
- **Denge:** ölçülmedi; `DENGE.md` "KUCUK-MOTOR" listesine eklendi.
- **Doğrulama:** `src/battle/kucukMotor199.test.ts` (her satır gerçek motorla, 198 karşılaştırması, replay), regresyon `src/sim/kucukMotor199Regresyon.test.ts` (dokunulan alt sınıf yokken 199 = 198), typecheck, aktarıcı denetimi, build, check:harita. check:ses atlandı (ilgisiz).
## GORUNUM-SIRASI-2: düşman zincirinde her sonuç kendi zarı durunca (2026-12-25; yalnız görünüm, kural, kayıt ve oda protokolü sürümü aynı)

- **Eski sınır kalktı:** "Düşmanlar oynasın" zincirinde sonraki düşmanın turu 0,2–0,4 sn sonra geldiği için öncekinin sonucu zarından önce görünüyor, tepsi ise dört düşmanın zarını tek tek 12 saniyede bitiriyordu.
- **Sıra:** dokunmadan gelen her tur öncekinin son sonucundan sonra başlar, kendi zarı durunca görünür (`src/ui/gorunumSirasi.ts` `kuyrugaEkle`). Oyun ve yapay zekâ beklemez.
- **En çok 1,5 saniye** (`data/gorunum-sirasi.json` `gecikmeMs`): yapay zekânın oynattığı turun son sonucu, turun gelişinden en çok bu kadar sonra. Sığdırmak için zarlar kısalır; pay, sırada bekleyen düşman sayısına bölünür. Buna rağmen sınırı aşacak eski sonuçlar sırayla hemen gösterilir. Oyuncunun kendi komutunda zar hızı aynı.
- **Oyuncunun sırası gelince:** sıra oyuncuya son düşmanın turuyla aynı anda geçer. O an hemen son hâle geçilseydi zincirde hiçbir zar beklenmezdi; bu yüzden kalan sonuçlar en çok 1,5 saniyede biter, oyuncu dokunursa ya da tuşa basarsa hemen.
- **Hemen son hâl:** dokunuş, tuş, açık zar ya da tepki istemi, gizli sekme, savaş sonu, kayıt açma, odaya dönüş, kapalı zar animasyonu. Bekleyen sayı, işaret ve efektler de o an başlar, tepsideki zarlar kalkar.
- **Dostlar ve oda:** aynı yol. Tur, olaylarından tanınır (bir yaratığın eylemi ve tur sonu tek pakette), böylece izleyen cihazda da çalışır; odada komut komut gelen çağrı ve yoldaş turu da sıraya girer.
- **Tek zaman:** can, sayı, işaret, efekt, dönüşüm, titreşim ve zar tepsisi aynı saatten okur; saat, çizim ekrana çıkınca başlar.
- **Doğrulama:** `src/ui/gorunumSirasi.test.ts` (gerçek motor), `node scripts/gorunum-sirasi-e2e.mjs` (zincir, izleyici, dokunuş sahneleri).

## KUCUK-MOTOR 1: dokuz alt sınıf işi (2026-12-25; kural sürümü 198, kayıt ve oda protokolü sürümü aynı)

- **Kapsam (kullanıcı kararı):** denetimde "Küçük motor işi" diye ayrılan 23 madde üç PR'da; bu ilki, 1–9. maddeler. Ölçü Türkçe kart.
- **Gerçek dezavantaj:** Kör Eden Parıltı, Koruyucu Hale, Karanlık Geçiş ve Psişik Kalkan isabet eden saldırıyı kesin ıskaya çeviriyordu. Artık zar atılmadan önce sorulur, saldırı dezavantajlı atılır; tepki sonuç ne olursa olsun harcanır (SRD tepki kalıbı). Saldırı zaten dezavantajlıysa sorulmaz; avantajı götürür. Çok ışınlı büyüde her ışın ayrı saldırıdır, tepki bir ışına yeter. Silah, canavar, fırsat, hazırlanan ve büyü saldırısı aynı yoldan.
- **Psişik Kalkan:** bu tepkiyle ıskalatınca sahibinin sonraki saldırısı (silah ya da büyü) avantajlı, bir kez.
- **Büyü saldırısı isabeti:** Gecikmeli Darbe ve Korku Kılığı bütün büyü saldırılarında (başka sınıfın büyüsü, Hazırla ile salınan, Vampiric Touch'ın yinelenen vuruşu).
- **Tek mühür:** Gecikmeli Darbe'de hedefte tek mühür; hangi yolla ve hangi Paradoks vurursa vursun yenisi eskisinin yerine geçer.
- **"Sonraki turunun sonu":** Küllerinden Doğuş körlüğü, Korku Kılığı ve Gecikmeli Darbe taşıyanın kendi SONRAKİ turunun sonunda biter; kendi turunda konduysa o tur sayılmaz.
- **Gerçek Charmed:** Gölge İrfanı ve Peri Cazibesi'nde büyülenen sahibine saldıramaz. Peri Cazibesi iki düğme (Korkut, Büyüle), hak ortak.
- **Küllerinden Doğuş savaşta bir kez** (kullanıcı kararı); Şifa Pınarı bedeli aynı.
- **Kara Sayıklama:** tur sonunda tek WIS zarı üç durumu birden bitirir.
- **Vakit Kaydırma:** düşmanın tutan saldırı ya da kurtarma zarı kesin başarısız sayılmaz, yeniden atılır; yeni zar geçerlidir (kritik de gidebilir, gelebilir). Sahibine sorulur.
- **Anka Kıyameti (madde 10) yapılmadı** (kullanıcı kararı): 0 HP'de infilak ve hemen %50 canla kalkma kalır; kart "sonraki tur" diyordu, metin düzeldi.
- **Dokunulmayan:** kesin ıskayı kullanan öbür beş özellik (Taş Perde, Zırh Kıran Lanet, Kader Saptırma, Sahte Ben, Siper Ezgisi) onaylı listede yoktu, aynı.
- **Eski kayıtlar:** yeni davranış yalnız paketin `s198` katmanında; 197 ve altında başlamış savaş aynen sürer.
- **Denge:** ölçülmedi; güçlenen ve zayıflayan alt sınıflar `DENGE.md`'de tek liste.
- **Doğrulama:** `src/battle/kucukMotor198.test.ts` (her madde gerçek motorla, 197 karşılaştırması, replay), regresyon `src/sim/kucukMotor198Regresyon.test.ts` (dokunulan alt sınıf yokken 198 = 197), typecheck, aktarıcı denetimi, build. check:harita ve check:ses atlandı (ilgisiz).
## ALT-SINIF-VERI-1 PR 4: paket açıklamalarının İngilizcesi (2026-12-25; yalnız metin, kural, kayıt ve oda protokolü sürümü aynı)

- **Kapsam:** `icerik/ek-*.json`'da İngilizcesi Türkçe kalan 286 açıklama ve 95 alt sınıf rolü çevrildi (görev yazılırken 350 açıklamaydı; aradaki 64'ü önceki PR'larda kartlarıyla çevrildi). Türkçe metin, ad, ilkel ve etiket değişmedi.
- **Ölçü Türkçe kart:** sayı, menzil, süre ve hak aynen; kartta olmayan bilgi eklenmedi. Oyunun kartın bir kısmını yapmadığı satırlarda çeviri de kartı izler (durum `ALT-SINIF-METIN-DENETIM.md`).
- **Tek fark:** Soy Duvarı'nı eski adıyla (Ruh Kalkanı) anan Yansıyan Hınç'ın İngilizcesi bugünkü adı yazar (Lineage Wall); "GM onayıyla" → "with the Game Master's approval".
- **Kilit testi `src/content/paketEn.test.ts`:** açıklama ya da rolün `en`'i boş, `tr` ile aynı ya da Türkçe harfliyse kırmızı. Adlar kapsam dışı; iki dilde aynı kalan özel ad `OZEL` listesinde (Gülbank).
- **Doğrulama:** typecheck, içerik ve ekran testleri, `check:icerik`, build. check:harita ve check:ses atlandı (ilgisiz).
## GORUNUM-SIRASI: savaş ekranı sonucu zar durmadan göstermez (2026-12-25; yalnız görünüm, kural, kayıt ve oda protokolü sürümü aynı)

- **Hata:** zarlar dönerken can çubuğu düşmüş, ölen düşman kaybolmuş, durum rozeti ve büyünün alevi belirmiş oluyordu; hasar sayısı ve ✔/✖ işareti ise zardan sonra geliyordu.
- **İki durum:** `state` motorun güncel hâli (tıklama, hedef seçimi, menü, önizleme, Game Master düğmeleri), `gosterilen` haritaya çizilen hâl (`src/ui/gorunumSirasi.ts`). Motor, kayıt ve oda bunu bilmez.
- **An:** yeni gecikme yok; her yaratık kendi hasar sayısının ya da işaretinin var olan anında yeni hâline geçer. Çok vuruşta can her vuruşta ayrı iner. Yaratılan ya da kalkan zemin, yüzey patlaması ve bulunma tozu zarlar durunca; vurulan nesne kendi olayında.
- **Beklemeyenler:** yaratığın kendi yürüyüşü, atlaması, ışınlanması. İtilme, düşme ve sürüklenme sonuçla birlikte.
- **Gizlilik:** gizlenen düşman hemen kaybolur, bulunan düşman zarından önce belirmez. Odanın gizli can ayarı çizilen hâle de uygulanır.
- **Hemen son hâl:** yeni komut, gizli sekme, açık zar ya da tepki istemi (fiziksel zar), savaşın bitmesi, kayıt açma, odaya dönüş, kapalı zar animasyonu.
- **Bilinen sınır:** "Düşmanlar oynasın" zincirinde sonraki düşmanın komutu 0,2–0,3 sn sonra gelir ("yeni komutta hemen son hâl"), bu yüzden önceki düşmanın sonucu zarından önce görünür; yalnız zincirin son düşmanı bekler.
- **Değişmeyen:** savaş günlüğü, kısa bildirimler ve tur şeridi sonucu hemen yazar (kullanıcı kararı: dokunulmadı).
- **Yan düzeltme:** sayı, işaret, toz ve patlama öğeleri art arda gelen olaylarda ekran ağacında kalıyordu (görünmez, ama animasyon bütçesini yiyordu); her öğe kendi süresinde kalkar.
- **Doğrulama:** `src/ui/gorunumSirasi.test.ts` (gerçek motor), `node scripts/gorunum-sirasi-e2e.mjs` gerçek tarayıcıda.

## EFEKT-GECIKME: bekleyen efekt sırası gelene dek görünmez (2026-12-25; yalnız görünüm, kural, kayıt ve oda protokolü sürümü aynı)

- **Hata:** gecikmesi olan animasyonlu efekt (zar dönerken, ya da önündeki parça sürerken) beklerken ilk karesiyle ekranda duruyordu. Gizleme yalnız sabit karede ve iki dönüşüm efektinde (`gizli`) vardı.
- **Tek kural:** `Strip` gecikmesi olan her şeridi kendisi gizler (`gelinceGor`); `gizli` işareti gereksiz kaldı, kalktı. Mermi, ışın, zincir, koni, nefes çizgisi ve konileri, alan, çok nokta, Fire Storm alevleri ve hedef efektleri bu yoldan.
- **Görünürlükle, saydamlıkla değil:** eski `fx-appear` bitince saydamlığı 1'e çekiyordu (hareketi azaltta koni 0,9 ve geniş alan 0,65 yerine 1) ve zincir ışınının grubunu yalıtıp karışım kipini haritadan koparıyordu.
- **Kendi animasyonu olanlar:** işaret simgesi (Hex, Hunter's Mark…) gecikmeye hiç bakmıyordu, zar dönerken belirip sönüyordu; artık sırasında başlar. Hareketi azaltta sabit kor, simge ve bağ çizgisi de bekler.
- **Aynı hatanın savaş ekranındaki eşi:** zemin ve tur hasarının sprite'ı (yanma, zehir, soğuk, asit, kanama) sayıyla birlikte bekler.
- **Aynı kalan:** gecikmeler, süreler, efektlerin kalkması (`efektOmru.ts`), hangi efektin çizildiği. Zemin yüzeyi ve can çubuğu durumdan çizildiği için zar dönerken de yeni hâlindedir; bu işin dışında.
- **Doğrulama:** `node scripts/efekt-gecikme-e2e.mjs` gerçek tarayıcıda 14 sahne × 2 kip + savaş ekranı, 45 ölçüm; düzeltmesiz kodda kırmızı. `donusum-e2e.mjs` geçti (flaşın gizliliğini artık görünürlükten okur).
## ALT-SINIF-VERI-1 PR 3: Sorcerer, Warlock, Wizard (2026-12-25; kural sürümü 197, kayıt sürümü aynı)

- **Kapsam:** PR 1 ve 2'nin kuralları (yalnız "Evet" satırları, ölçü Türkçe kart metni, sayı uydurulmaz, motor ve yapay zekâ kodu aynı). Katman `s197`, yeni ilkel `surumMin: 197`; 196 ve altı aynen. 24 satırın 22'si yapıldı.
- **Yapılan:** İlahi Köken (oluşturucuda Cleric listesi; sürümden bağımsız), Gölgeden Gölgeye, Gölge Sureti, Rüzgar Fısıltısı, Yıldırım Gazabı, Kasırga Öfkesi, Ateş Bükücü, Elementel Uçuş, Korku Kılığı, Ruh Ayrışması, Gecikmeli Darbe, Muska Sahibi, Keskin Tını, Taktiksel Sapma, Vakit Kaydırma (yeniden atma), Kızıl Odak, Anka Kıyameti (patlama).
- **Kaldırılan geçici etkiler:** Muska Sahibi'nin büyü dışı kurtarma avantajı, Kasırga Öfkesi'nin silah karşılığı, Gecikmeli Darbe'nin anında hasarı, Anka Kıyameti'nin bedava patlama düğmesi.
- **Sayılarını kullanıcının onayladığı 6 satır (kartlara TR ve EN yazıldı):** Kara Sayıklama (60 ft, tek WIS kurtarması, 1 dakika Restrained, Blinded ve Frightened, her tur sonunda yeniden kurtarma, uzun dinlenmede bir); Küllerinden Doğuş (30 ft, 2d8 + CHA Radiant, CON yarı, Blinded); Korku Kılığı'nın korkutması (turda bir vuruşta WIS, hedefin sonraki turunun sonuna dek); Nekrotik Patlama (30 ft, 2d10 + CHA, CON yarı, savaşta bir); Büyüleyici Nazar (5 ft, WIS) ve Ani Donuş (60 ft, CON): hız 0 ve Incapacitated, hedefin sonraki turunun sonuna dek, uzun dinlenmede yeterlilik bonusu kadar.
- **Var olan ilkelin sınırı (motor aynı; gereken ekler "Küçük motor işi" başlığında):**
  - Paketin isabet tetiği büyü komutunda çalışmıyor. Gecikmeli Darbe ve Korku Kılığı büyü saldırısına dört Warlock büyüsünün adıyla bağlandı: Eldritch Blast, Chill Touch, Poison Spray, Vampiric Touch.
  - Aynı yolla yeniden vurmak mührü biriktirmez. Hedefin turundan önce iki farklı yolla vurulursa (fırsat saldırısı + Eldritch Blast) iki mühür birden patlar.
  - Kara Sayıklama'da ilk kurtarma tek; tur sonunda üç durum için ayrı zar atılır, kart da böyle yazar.
  - Küllerinden Doğuş'un körlüğü hedefin kendi turunun değil sonraki turun (bütün sıranın) sonunda biter. Dönüşün bedeli eskisi gibi Şifa Pınarı'ndan 1 kullanım, savaşta bir sınırı yok; patlama da her dönüşte gelir.
- **Yorumlar (onaylandı, kullanıcı 2026-12-25):**
  - Yıldırım Gazabı'nın hasarı Lightning; büyü hasar verince ve turda bir işler (cantrip dahil).
  - Kasırga Öfkesi yalnız 5 ft içinden vurana; kurtarma yok (kart yazmıyor), hakkı tepki.
  - Elementel Uçuş'un elementi Fire (Cin'in vuruş ekiyle aynı).
  - Gecikmeli Darbe silah ve büyü saldırısında; hedef başına tek mühür, yeniden vurmak hasarı biriktirmez.
  - Keskin Tını'nın INT'i sabit eklerle (INT değiştiricisi 1–7), çünkü ilkel formül almıyor; sonuç aynı.
  - Kızıl Odak'ın hızı düşürdüğün turun kalanında da var. Aynı turda başka türle düşürüp ardından ateş hasarı verirsen de işler (ilkelde "düşüren tür" süzgeci yok).
  - Anka Kıyameti'nin kurtarması eski düğmedeki gibi DEX yarı. Alev Kanatlı Kaçış aynı vuruşta kullanılırsa patlama yeni yerden olur.
- **"Evet" değilmiş ("Küçük motor işi" başlığında):** Peri Cazibesi (paketin verdiği Charmed yalnız etiket: büyülenen büyüleyene saldırabiliyor; 195'teki Gölge İrfanı da öyle), Psişik Kalkan; ayrıca Vakit Kaydırma'nın düşman zarı ve Anka Kıyameti'nin gecikmeli dönüşü. Bu liste, iki yapay zekâ seçimiyle birlikte (Psişik Kirpi 17, kılıçlı keşiş) PR 4'ten sonra tek PR olarak konuşulacak.
- **Yapay zekâ (kodu aynı, 21 alt sınıf/seviye denendi):** ret, takılma, dosta zarar yok; boş tur sayısı aynı.
- **Regresyon:** dokunulan alt sınıf yokken 197 = 196 (dört senaryo, 5 ft ve 3 ft). Denge ölçülmedi. Belirgin güçlenen: Anka Öğretisi 14, Lanetli 18, Paratoner, Melek 14, Gulyabani. Sınırsızken haklı olan: Kara Sayıklama, Büyüleyici Nazar, Ani Donuş. Zayıflayan: Sığınak Öğretisi 14 (büyü dışı kurtarmalar), Paradoks 6.
- **Doğrulama:** typecheck, ilgili testler, aktarıcı tür denetimi, build. check:harita ve check:ses atlandı (ilgisiz).

## ALT-SINIF-VERI-1 PR 2: Monk, Paladin, Ranger, Rogue (2026-12-25; kural sürümü 196, kayıt sürümü aynı)

- **Kapsam:** PR 1'in kuralları (yalnız "Evet" satırları, ölçü Türkçe kart metni, sayı uydurulmaz, motor ve yapay zekâ kodu aynı). Katman `s196`, yeni ilkel `surumMin: 196`; 195 ve altı aynen. Sadakat Töresi büyüleri karakter kaydından, sürümden bağımsız.
- **Kartta sayısı olan 15 satır:** Büyülü Çelik, Bilenmiş Ağız, Yüce Ejderha, Yakıcı Alev, Işık Zırhı, Sadakat Töresi Büyüleri, Yüce Muhafız, Boyut Muhafızı, Dehşet Vuruşu, Yenilmez Azap, Demir Hükümdar, Sulh Habercisi, Büyülü Sürü, Yadigar Nefesi, Gizli Akıncı.
- **Sayıları kullanıcının onayladığı 13 satır (kartlara TR ve EN yazıldı):** Kalkan Beden (ek zar = Keşiş Zarı); Doğa Gücü Hamleleri (Su Kamçısı 2 Ki, 3d10, 25 ft çekme, STR yarı ve çekme yok; Hava İtişi 1 Ki, 20 ft); Buz Konisi 60 ft; Usta Silahlar; Dokunuşta Şifa ve Zehir (CON, hedefin sonraki turunun sonuna dek); Tabip Sırrı (kurtarmasız); Ejder Soluğu 20 ft koni; Ejderha Aurası (beş direnç); Hükümdar Çağrısı (WIS, hız 0); Kısas Meleği (eylem, uzun dinlenmede bir, 30 ft, WIS, 1 dakika); Gür Sürü (+2 AC sonraki tur başına dek); Zihin Bıçakları; İllüzyon Avcısı (10 dakika Truesight 30 ft).
- **Kaos Yolu:** Denge Arayışı ve Kaosa Dizgin `vertigoKontrol` ile tamamlandı, etiketleri "çalışır" oldu. Eski yerine konmuş yeniden atma ve iki sayacı (`denge`, `kontrol`) veriden çıktı: süren kayıtlı savaş kendi kopyasını taşıdığı için etkilenmez.
- **Kaldırılan geçici etkiler:** Işık Zırhı ve Yenilmez Azap'ın tepkiyle silah saldırısı; daire alanlar (Yakıcı Alev, Yadigar Nefesi, Buz Konisi, Ejder Soluğu); Usta Silahlar'ın sürekli +2 AC'si; Zihin Bıçakları'nın her silaha +1d6'sı; İllüzyon Avcısı'nın sürekli görünmez görmesi.
- **Veri kararları:**
  - Aynı özellikte aynı tetikli ilkeller tek düğmede birleşir; bu yüzden Su Kamçısı, Hava İtişi ve 6. seviyenin kurtarmasız Zarar Eli'si kendi düğmeleri olan **üç yeni özellik kaydı** (karakter kartında ayrı satır). Zarar Eli'nin kurtarmalı eski düğmesi 6. seviyeden sonra da durur; Ejderha Aurası'nda da 17. seviyede 10 ft ve 30 ft düğmeleri yan yana.
  - Usta Silahlar'da "kılıç" = kesici ya da delici yakın silah, "tekme" = ardından gelen ezici (ya da Force) isabet; sıra kılıç → tekme. İlkelin `silahsiz` süzgeci silah isabetini de kabul ettiği için ayrım hasar türünden.
  - Zihin Zarı yalnız yetenek kontrolünde; yalnız başarıya çevirirse harcanır. Zihin Bıçağı yakında da dezavantajsız.
  - Kısas Meleği'nde eylem korku içindir; 60 ft uçuş eskisi gibi sürekli (kart süre vermiyor).
  - Ejder Soluğu'nda element seçimi var olan ilkelle yapılamıyor, ateş kaldı.
- **Yorumlar (onaylı):** Işık Zırhı ve Yenilmez Azap yalnız 5 ft içinden vurana; Yakıcı Alev bonus eylem; Yüce Muhafız dostları savaş başındaki yerlerine göre seçer; Demir Hükümdar'ın ek saldırısı turda bir, isabetten sonra kendiliğinden; Dehşet Vuruşu'nun +10'u kullanılmazsa sonraki turun sonunda biter; "yabancı yaratık" Aberration, Celestial, Elemental, Fey, Fiend.
- **Yapılmayan (denetim belgesinde "Küçük motor işi"):** Fıçı Dansı, Korku Aurası, Merhamet Elçisi, Peri Cazibesi, Efsunlu Baskın; Ölülere Hükmet (CR sınırı ve boss muafiyeti yok: hedefin CR'si paladin seviyesinden düşük olmalı, boss'lara işlemez); Kök Hışmı'nın kovması (çok hedefli durum ilkelinde yaratık türü süzgeci yok); Ejder Soluğu'nun 11. seviyede 30 ft'i ve elementi.
- **Yapay zekâ (kodu aynı, 24 alt sınıf/seviye denendi):** ret, takılma ve dosta zarar yok. İki zayıf seçim: kılıçlı keşiş bonus eylemini ok bonusuna harcayabiliyor; Psişik Kirpi 17 hep Zihin Bıçağı atıp görünmez olmuyor (tur başına hasar yaklaşık 34 → 14).
- **Regresyon:** dokunulan alt sınıf yokken 196 = 195 (dört senaryo, 5 ft ve 3 ft). Denge ölçülmedi. Belirgin güçlenen: Fetih Töresi (20), Işık Disiplini 17, Muhafız Töresi 20, Element Disiplini, Ejderha Disiplini 17.
- **Doğrulama:** typecheck, ilgili testler, aktarıcı tür denetimi, build (ana parça 496,58 / 500 kB). check:harita ve check:ses atlandı (ilgisiz).

## BINEK-GORSEL: çağrılan bineğin kendi görseli (2026-12-25; yalnız görünüm, kural, kayıt ve oda protokolü sürümü aynı)

- **Görsel yalnız çizilen durumda değişir:** `binekliDurum` savaş ekranının çizdiği durumda Find Steed ve Phantom Steed'in jetonunu değiştirir; motor, kayıt ve komut eski yolu (`monsters/draft-horse.webp`) tutar. Eski savaşlar da yeni görseli gösterir.
- **Eşleme:** paladin alt sınıfı → binek; alt sınıf yoksa ya da Find Steed'i başka sınıf yaptıysa Oath of Devotion'ın beyaz atı. Yemin Bozan'da at karakterin toplam seviyesinden (1–8, 9–15, 16–20), alev türden.
- **Renk kesimde üretilir** (çalışma anında filtre yok): dokuz binekte gözler çizimdeki gibi, yalnız dört ayak kanadı türün renginde (celestial altın, fey pembe, fiend kızıl); Yemin Bozan'da alev, ışıyan toynak ve göz. Bordo kenar çizgisi mavi taşımadığı için dışarıda kalır (ölçüm: bordo pikselde ortalama fark 3/255).
- **Geyiğin çiçekleri** kaynakta krem ve şeftali: dallar arasındaki macenta silindi, çiçekler aynı.
- **Ölçü** gövde kutusunun alanından: her binekte aynı; boynuz, alev, kanat taşar. Parti tarafındaki binek eskiden ırkı olmadığından Medium çiziliyordu; kendi görseli olan binek artık o anki boyutunda (Large 1,5, Huge 2). Başka dost yaratıklarda ölçek aynı bırakıldı.
- **Binici** sırt çizgisinde oturur (`biniciYeri`); çağrılmış yaratığın gri mavi ruh filtresi bu bineklerde yok, yoksa kanat ve alev rengi kaybolurdu.
- **Uçuş ışığı** %30 opaklık, ± %8 parıltı: tam %25'te altın renk açık çimende görünmüyordu. Değerler `data/binek-gorsel.json` `isik`.
## METIN-DENETIM-2: kartta yazıp oyunda olmayan etkiler (2026-12-25; yalnız rapor, kural ve kayıt sürümü aynı)

- **Rapor:** `harita/belgeler/METIN-DENETIM-2.md`. Veri, kod ve test değişmedi; denemelerin geçici betikleri depoda yok.
- **Kapsam (kullanıcı kararı):** bizim 13 alt sınıf (12 imza + Karadul), katalog eşyalarının `calisir` güçleri, SRD dışı yaratıklar, 108 paket alt sınıfının bütün özellikleri (`kismi` ve `hikaye` dahil). Güçler gerçek motorda oynatıldı; denenmeyen satırda "denenmedi" yazıyor.
- **Sonuç:** 84 özellikte 24, 935 eşya gücünde 33, 204 yaratıkta 27 eksik satır; 452 paket özelliğinin 223'ü metindeki gibi, 200'ü eksik, 29'u hiç çalışmıyor (kural 195). En çok fark edilecek 20 eksik ve 121 alt sınıfın dökümü belgenin sonunda.
- **Sayım (yorum):** metindeki etkilerden biri bile oyunda yoksa özellik "eksik", hiçbiri yoksa "hiç" sayıldı. `hikaye` işaretli özelliğin metninde savaş etkisi yoksa "tam". Yalnız sayısı farklı olanlar (49) ayrı sayıldı.
- **İlk rapor değişmedi (yorum):** `ALT-SINIF-METIN-DENETIM.md`'nin yanlış ya da düzelmiş satırları yeni belgede yazıyor; o dosyayı ALT-SINIF-VERI-1 de değiştiriyor.
- **4. grup açık (kullanıcı kararı):** ilk rapordaki 83 "Evet" satırını ALT-SINIF-VERI-1 düzeltiyor. #280'in 22 satırı birleşmiş kodda doğrulandı: 17'si tamam, 5'inde kartın bir parçası hâlâ yok. 61 satır bekliyor; PR'ları birleştikçe denenecek, hepsi birleşmeden grup kapanmayacak.

## ALT-SINIF-VERI-1 PR 1: kartında yazan eksik alt sınıf etkileri (2026-12-25; kural sürümü 195, kayıt sürümü aynı)

- **Kapsam (kullanıcı):** `ALT-SINIF-METIN-DENETIM.md`'nin yalnız "Evet" satırları; Barbarian, Bard, Cleric, Druid, Fighter. Ölçü Türkçe kart metni; kartta olmayan sayı uydurulmaz. Yeni ilkel, motor ve yapay zekâ kodu yok.
- **Sürüm:** ilkel katmanı `s195` (156'nınkiyle aynı biçim) ve `surumMin: 195`. 194 ve altı aynen. Yetkinlikler ve Light büyüsü karakter kaydından geldiği için sürümden bağımsız: eski savaş kaydı etkilenmez, karakter hemen kazanır.
- **Yapılan 9 satır:** Yaratılışın Şakırtısı (tek kullanımla iki kukla), Gölge İrfanı (tur başı 2d6 Psychic), Kasırga Bozgunu, Silahlı Ruhban, Kör Eden Parıltı, Alaca Barınak, Küf Beden, Dolu Sadak, Zirve Efsun.
- **Kaldırılan geçici etkiler:** Kasırga Bozgunu'nun silah saldırısı, Zirve Efsun'un bütün menzilli zarları ikiye katlaması.
- **Yorumlar ⚠:**
  - Kasırga Bozgunu yalnız 5 ft içinden vurana işler (ilkelin tetiği böyle; eskisi de öyleydi). Önce Yıldırım sorulur, hayır denirse Ses; yapay zekâ Yıldırım seçer.
  - Alaca Barınak'ta kart "geçici can veya silme" diyor. Geçici can kendiliğinden geldiği için silme onun yerine değil, turda bir kez ek olarak yapılır (tek dost, eylemsiz, 30 ft).
  - Gölge İrfanı'nda hasar, hedef Charmed ise başlar: büyülenmeye bağışık hedef hasar almaz. Hedef önceden Charmed ise kurtarmayı geçse de hasar yenilenir.
- **Onaylanan değerlerle yapılan 13 satır (kullanıcı, 2026-12-25; sayılar karta TR + EN yazıldı):**
  - Vertigo: d8 tablosu (patlama; ışınlanma 30 ft; ışık 10 ft, CON ya da 1 tur Blinded; öfke boyunca +1 AC).
  - Eksik Vicdan: ısırık turda bir 1d8 iyileştirir, pençe bonus eylemle 1d6, kuyruk tepkiyle +4 AC.
  - Filiz Ezgisi 1d6 + CHA Force, 5 ft, yalnız düşman, CON yarı. Melodi Muhafızı 5 ft iter, hız −10 ft (`canavar-ekleri-a2.json`, `pk-` anahtarı).
  - Kılıç Raksı: +2 AC, 5 ft itme ya da Çift Kesik (+1d8); her biri 1 ilham.
  - Büyüyen Sürü seviye kadar geçici can; Bekçi Ruhlar +1 AC, +1d4; Küllerden Doğuş 4d10 Fire, 10 ft, DEX yarı; Küf Tacı 1d6 Necrotic, CON geçerse yok.
  - Efsun Okları: Sarmaşık STR ya da 1 tur Restrained; Delici Çizgi 30 ft, 2d6 (18'de 4d6), DEX yarı. Damga turda bir +1d8.
  - Ruhsal Kudret: tepkiyle psi zarı kadar az hasar, 10 ft itme (STR). Zihin Uçuşu: 10 ft fırlatma (STR); "serme" karttan çıktı.
- **Seçenek düğmeleri ⚠:** ilkel düğmesi özellik başına eylem, bonus ve serbest olmak üzere üç tanedir. Vuruşa bağlı seçenek (İtme, Sarmaşık, psi itmesi) vuruştan önce açılır, hakkı o an düşer, bu turun ilk isabetinde işler; ıskalarsan hak geri gelmez. Kılıç Raksı'nın hızı bonus eylemden isabete geçti. Çift Kesik bir saldırının yerine geçer (Attack eylemi ve 1 ilham), hedef 5 ft içinde olmalı. Filiz Ezgisi patlaması eylem, İtme ve Delici Çizgi bonus eylem.
- **Bekleyen 2 satır (kullanıcı):** Element Alanı (Deniz) ve Kılıktan Kılığa ayrı motor işi.
- **İngilizce:** 25 kartın (Zirve Raksı dahil) İngilizce açıklaması Türkçeydi, çevrildi; özellik adları aynı.
- **Regresyon:** dokunulan alt sınıf yokken 195 = 194 (dört senaryo, 5 ft ve 3 ft). Denge ölçülmedi. Belirgin güçlenen: Islık Koleji 14, Fırtına Manastırı, Akrobat Koleji, İlkelliğin Yolu, Hissi Kablel, Şahin Gözlü 3–17, Çürüyüş Çemberi, Anka Çemberi 14, Çapkın Kavalye. Kaos Yolu ise azaldı: eskiden öfkede her tur bonus eylemle patlama vardı, artık d8'e bağlı ve öfke başına bir sonuç. Zayıflayan: Şahin Gözlü 18.
- **Doğrulama:** typecheck, ilgili testler, build (ana parça 495,76 / 500 kB). check:harita ve check:ses atlandı (ilgisiz).
## CANAVAR-GORSEL: SRD canavar jetonları yeni çizimlerle (2026-12-25; yalnız görünüm, kural ve kayıt sürümü aynı)

- **Kapsam:** 26 jeton (dört elemental, dört mephit, magmin, azer, salamander, efreeti, djinni, invisible stalker, merfolk, gargoyle, xorn ve dokuz insan) yeni sayfalardan kesildi. Liste ve ayarlar `data/canavar-sayfalar.json`, betik `npm run canavar-kesim`; ham sayfalar depoda değil. Yeni sayfa eklemek için veriye satır yazmak yeter.
- **Kesim:** sayfa ızgarayla hücreye bölünür, hücredeki kopuk parçalar (buhar, yaprak, damla) figürle kalır. Zemin renk karışımından çözülür: ince şimşek, duman ve kum silinmez, asıl rengine döner (`kesim.renk`). Xorn'un arkadaki üçüncü bacağı koyu kaya rengine çekildi (`kesim.golge`).
- **Boy ve pay:** eski jetonlarla aynı kural: 256 × 256, 8 px pay, figür kutuya sığdırılıp ortalanır.
- **Çizim:** yeni çizimler piksel sanatı değil; vitrin ve savaş jetonunda `image-rendering: auto` (`src/ui/yumusakJeton.ts`, liste aynı veriden). Eski jetonların çizimi değişmedi.
- **Eski üç jeton:** specter, gorgon ve will-o-wisp'in pembe/mor kenarı temizlendi (`-- --temizle`; kaynak git'teki ilk sürüm, yeniden çalışınca sonuç aynı).
- **Uyku görselleri:** `-uyku` dosyalarına dokunulmadı, en sonda yenilenecek.
- **Druid:** Wild Shape ve Polymorph biçimi jetonu kimlikten (`monsterAvatar`) alır; Elemental Kılık da 193'ten beri aynı yoldan (BOYUT-ALT-SINIF), dört elementalin yeni çizimi kendiliğinden gelir. Druid koduna dokunulmadı.

## YZ-KARANLIK: düşman görmeyen yapay zekâ arar (2026-12-25; kural sürümü 194, kayıt sürümü aynı)

- **Hata:** gece ve karanlık haritada hiç düşman görmeyen yapay zekâ turunu bitiriyordu. Mielikki Gölü gecesi yalnız bir örnekti: 35 gece/karanlık varyantta (3. seviye, 140 savaş) turların %60'ı böyle geçti, 17 savaş 30 turda bitmedi. Savaş çoğu kez başlıyor, sonra uzağı gören tek karakter kıpırdamayan düşmanları tek tek vuruyordu.
- **Yeni (`src/battle/ai/karanlik194.ts`; iki taraf, boss dahil):** hiç düşman görmeyen yaratık arayarak yürür. Sırayla ilk ulaşılabilen: bir dostunun o an gördüğü düşman, karşı tarafın en son görüldüğü yer, karşı başlangıç bölgesi (önce ortası), haritanın bakılmamış en yakın yeri. Yürüyüşü görüş menzili kadar adımlara bölünür, her adımda yeniden bakar. Eylem ve Dash harcamaz.
- **Gerçek yer okunmaz:** tarafın bildiği `BattleState.karanlikIz` (`karanlikIz.ts`): son görülen yerler ve bakılmış yerler. Reducer tur sonunda yazar, olay yok; kat değişince silinir. Test: görülmeyen düşman nereye konursa konsun ilk turlar aynı.
- **Yorumlar ⚠:**
  - Yalnız savaş başında değil, düşman gözden kaybolunca da işler (aynı donma orada da vardı).
  - Bir dostun gördüğü düşmanın yeri bütün tarafça bilinir sayılır.
- **Aynen:** uyuyan ve habersiz düşman aranmaz; uyuyan, habersiz, devriye, sivil ve sakin Cuggul kıpırdamaz. Gizleneni arama (191) aynı; yeri bilinen gizli düşman önce gelir.
- **191 hatası da düzeldi (194+):** gece, siperli yere geçen okçu bazen hedefini göremeyeceği yere gidip atışını yakıyordu. Artık hedefini göremeyeceği yere geçmez.
- **Etki (DENGE.md; ayar yapılmadı):** aynı 140 savaşta kör bekleme %60 → %1, bitmeyen savaş 17 → 1. Mağara, Maden Ocağı ve Mantar Mağarası'nın dengesi ölçüm hatası içinde aynı. Akın (5. seviye Normal, 100 koşu) bitirme %45 → %41 (−4 ±6).
- **Kural sürümü 194:** iş 193 ile hazırlandı, 193'ü önce birleşen BOYUT-ALT-SINIF aldı.
- **Karar süresi:** arama kararı ortalama 24–46 ms, en uzun 120 ms (telefon tahmini ×4: 100–180, en uzun 480 ms; sınır 250 / 1500).
- **Test:** `yzKaranlik194.test.ts`, regresyon `yzKaranlik194Regresyon.test.ts` (karanlıksız haritada 194 = 193; Mağara'da ilk farkı yapan hiç düşman görmüyor). Akın harita testinde Mielikki Gölü yeniden 1–3. tohumlarla sınanıyor.
- **Doğrulama:** typecheck; yapay zekâyı kullanan 155 test dosyası (tek kırmızı `paket/pilot.test.ts`, `birlesik`te de kırmızı: #283'ün yeni ilkeli pilot pakette yok; bu PR'da dokunulmadı); build; aktarıcı tür denetimi. #283'ün kırık bıraktığı sürüm testi (`determinizm.test.ts`, 192 bekliyordu) burada 194 oldu. check:harita ve check:ses atlandı (ilgisiz).

## BOYUT-ALT-SINIF: 7. seviyeden paladin ve bineği kalıcı büyür, Element Çemberi Wild Shape yolundan (2026-12-25)

Kural sürümü 193 (191 YZ-GIZLI'nın, 192 YZ-DASH'in). Kayıt ve oda protokolü sürümü aynı; 192 ve altı aynen.

- **Paladin (kullanıcı kararı):** Paladin seviyesi 7'den itibaren bütün alt sınıflar süresiz ve haksız bir kademe büyür; çoklu sınıfta Paladin seviyesine bakılır. Eşik, kademe ve kâğıt satırı tek yerde (`data/boyut.json` `kalici`).
- **Binek:** Find Steed bineği hep bir kademe büyük; başka binek yalnız 7+ paladin üstündeyken. Binme koşulu (binek en az bir boy büyük) kendi boylarıyla sorulur; ikisi tek birimdir, birlikte büyür ve küçülür.
- **Dar yer:** büyüme süren etki değil, durumdan türer (olay yok). Yol, varış, tavan ve kapı kendi boyuyla; komut sonunda gövde sığıyorsa büyür, sığmıyorsa kendi boyunda kalır, çapası hiç kaymaz. Yorumlar: büyük gövde yeni bir tehlikeli altıgene (alev, batak, zararlı alan) uzanmaz; yürürken küçülmek fırsat saldırısından kaçırmaz, saldırı büyük gövdeyle ölçülür.
- **Sınır:** toplam büyüme yine en çok +2, kalıcı kademe de sayılır.
- **Kapsam dışı (yorum):** kendi profili olan boss paladinler (Hex, Hodbin, Yalın, Duru) büyümez; dengeleri kendi boylarıyla ölçüldü.
- **Elemental Kılık (kullanıcı kararı, jeton değiştiren ilk sürümün yerine):** gerçek dönüşüm. Hava, Toprak, Ateş ya da Su Elementali'nin stat bloğu `wild_shape` komutuyla gelir; bonus eylem ve iki Wild Shape hakkı. Zihinsel puanlar, can, büyü yasağı, konsantrasyon ve çıkış Wild Shape gibi. Eski genel yararlar (üç direnç, herkese 30 ft uçuş) kalktı. Ateş'in aurası biçimle başlar ve biter.
- **Yırtıcı Biçim (kullanıcı kararı):** Wild Shape'te en yüksek CR = Druid seviyesi / 3 (aşağı; normal sınırdan düşük olmaz), geçici can Druid seviyesinin iki katı, biçimdeyken bonus eylemle bir yuva harcayıp yuva seviyesi başına 1d8 can. Eski +1 AC kalktı. Geçici can katı Elemental Kılık'ta da geçerli (aynı Wild Shape).
- **Yer denetimi bütün Wild Shape'te (yorum):** 193'ten beri gövdesi sığmayan hayvan biçimi de reddedilir ve hak harcanmaz; bir altıgen kaymayla sığıyorsa kayar. Eskiden Large biçim duvarın içine taşabiliyordu.
- **Öbür alt sınıflar:** Çoban Vahşi Öfke yoldaşı +1 (süresiz); Islık Koleji Gölge Kılığı −1; Cin'in lambası Tiny. Lambanın ayrıntısı kullanıcının önceki tarifinden: bonus eylem, uzun dinlenmede yeterlilik bonusu kadar, hız 0, saldırı, büyü ve tepki yok, ona saldırı dezavantajlı, sonraki turunun başında çıkar.
- **Yapay zekâ:** `src/battle/ai*` değişmedi. Elemental Kılık'ı ve lambayı kullanmıyor (eskiden de kullanmıyordu), bu yüzden "Toprak seçsin" kuralına gerek kalmadı; Wild Shape'te Yırtıcı Biçim'in yüksek CR'li hayvanlarını seçebilir.
- **Ölçülmedi:** denge ölçümü yapılmadı (yeni parti yok). Regresyon `src/sim/boyut193Regresyon.test.ts`: standart partide 193 = 192; 7. seviye paladinli sahnede gövde duvara ve başka gövdeye binmiyor, yeniden oynatma aynı.
## YZ-DASH: koşan yaratık ek hareketini kullanır (2026-12-25; kural sürümü 192, kayıt sürümü aynı)

- **Hata:** 100. sürümden beri yapay zekâ görünen düşmana yetişemeyince eylemiyle koşuyor (Dash), ama saldırısı kalmadığı için turu hemen bitiriyordu. Ek hareket yanıyordu.
- **Yeni:** eylemiyle koşan ve o tur saldırmayan yaratık ek hareketiyle aynı düşmana yaklaşmayı sürdürür. İki taraf, boss dahil. Yalnız yapay zekâ kararı; 191 ve altı savaş aynen oynar.
- **Kurallar aynı:** yol mesafesi, tehlikeli zemin puanı, fırsat saldırısına karşı bonus Disengage; ilk yürüyüşle aynı işlev (`ai.ts` `yaklasAdimi`).
- **Yorumlar ⚠:**
  - Menzilli yaratık ve büyücü düşmanın yanına koşmaz: menzilinde, hattı açık ilk yerde durur.
  - Bu tur düşmandan uzaklaşmış yaratık ek hareketini yaklaşmaya harcamaz.
  - Bir düşmanın yanına varan durur.
- **Dash'in ne zaman yapıldığı değişmedi:** yalnız bütün hareketini harcayan koşar. Zorlu zemin yüzünden 1–6 altıgen hareketi artan yaratık yine koşmaz (ölçümde 16 savaşta 11 tur; koşulan tur 56).
- **Denge (yalnız ölçüm, ayar yok; `harita/belgeler/DENGE.md`):** 5. seviye Çöl %98 → %78 (50 savaş), 100 savaşta %97 → %83. Nedeni düşman yakın dövüşçülerinin bir tur erken ulaşması. Öteki yedi satırda fark ölçüm hatası düzeyinde. Kullanıcı kararı bekliyor.
- **Karar süresi:** aynı durumlarda ortalama +%4,5.
- **Bilinen, dokunulmayan sorun:** Mielikki Gölü'nün gecesinde iki taraf birbirini görmeden başlar; görecek düşmanı olmayan yapay zekâ yürümediği için iki taraf da yapay zekâ iken savaş çoğu tohumda hiç başlamaz (191'de de). `akinHarita.test.ts`'in 3. tohumu bu duruma kaydı; o haritada 1, 2, 13 sınanır.
- **Doğrulama:** typecheck; yapay zekâyı kullanan 144 test dosyası (bir kırmızı: yukarıdaki Akın haritası, tohumu değiştirildi, yeniden yeşil); regresyon `yzDash192Regresyon.test.ts` (dört senaryo, 5 ft ve 3 ft: ilk Dash'e dek 192 = 191), 190 ve 191 regresyonları; build; aktarıcı tür denetimi. check:harita ve check:ses atlandı (ilgisiz).
## KUCUK-ARTIK-3: çağrılan yaratık adları, aktarıcı denetimi (2026-12-25; kural, kayıt ve oda protokolü sürümü değişmedi)

- Ek paketin ve eşyanın çağırdığı yaratığın adı İngilizce arayüzde İngilizce ("Sadık Yoldaş" → "Loyal Companion"). Ad pakette zaten iki dilde; arayüz çağıranın taşıdığı paketten okur (`src/ui/reasons.ts` `adlariKoru`), ikinci tablo yok. Motorun yazdığı ad aynı.
- Kilit testi (`src/ui/motorMetin.test.ts`) `icerik/ek-*.json` ve `data/items-*.json` içindeki bütün `yaratiklar`ı denetler.
- Oda aktarıcısının tür denetimi her PR'da birleştirmeden önce çalışır (kullanıcı kararı): PR 276 ortak bir arayüz dosyasından aktarıcıya tarayıcı kodu taşıyıp deneme yayınını durdurmuştu.

## YZ-GIZLI (SIPER-GIZLEN PR-2): yapay zekâ gizleneni arar, siper ve Gizlen kullanır (2026-12-25; kural sürümü 191, kayıt sürümü aynı)

- **Kapsam:** yalnız yapay zekâ kararı. Oyuncu komutları, kurallar, olay biçimi ve canavar verisi aynı; 190 ve altı savaş gizlenme değişikliği olmadan oynar.
- **Arama (iki taraf, boss ve kâğıt düşman dahil):** vurabileceği görünür düşman yoksa gizlenenin son görüldüğü yere gider, orayı görebileceği açıya geçer ve Ara eylemini yapar. Bulursa kalan hakkıyla davranır, yetişemiyorsa koşar. Bilinen yer yoksa gizlenmeye elverişli, henüz bakılmamış en yakın yere bakar. INT puanı 3 ve altı yalnız yürür.
- **"Son görülen yer":** gizlendiği turda bir düşmanın onu en son görebildiği altıgen; kimse görmediyse tura başladığı yer. Reducer var olan olaylardan yazar (`Combatant.gizliIz`), yapay zekâ gerçek konumu okumaz (testle kilitli). Orada tur başlatan düşman kimseyi görmezse yer unutulur.
- **Yorumlar ⚠:**
  - Görünen ama bu tur vurulamayan düşman varsa, gizlenenin son görüldüğü yer ondan yakınsa önce orası aranır.
  - Menzilli yaratık uzaktan bir açıdan bakar; bulamazsa sonraki tur yanına gider.
  - Kontrollü binekteki binici önce bineğini yürütür, sonra arar.
- **Vur, çekil, gizlen:** bonus eylemle gizlenebilen (Goblin, Cunning Action'lı Rogue) saldırdıktan sonra kalan hareketiyle sipere çekilip gizlenir, tercihen oradan yeniden atış yapabileceği yere. Fırsat saldırısı doğuracaksa çekilmez. Partinin yapay zekâsı da aynısını yapar.
- **Düşman Kolay iken gizlenmez (kullanıcı kararı):** Kolay zorlukta düşman ne vurduktan sonra ne yaralıyken gizlenir; gizleneni arar ve siperli yere geçer. Normal ve Usta'da gizlenir. Partinin yapay zekâsı zorluktan bağımsız gizlenir.
- **Yaralıyken gizlenme:** can %35 ve altındaysa ve o tur vuramayacaksa. Bonus eylemi gitmişse yalnız o zaman eylemiyle gizlenir.
- **Siperli atış yeri (yalnız düşman tarafı):** menzilli saldırıdan önce isabet olasılığı düşmeyen, siperi daha çok olan ulaşılabilir yere geçer. Siper için saldırıdan vazgeçmez, 30 ft'ten fazla yaklaşmaz.
- **Boss ve kâğıt düşman:** gizlenme ve siper kuralı onlarda yok, yalnız arama geçerli.
- **Bilinen, dokunulmayan hata:** 100. sürümden beri yapay zekânın görünen düşmana yaklaşırken yaptığı Dash'in ek hareketi kullanılmıyor (öncesinde ve sonrasında aynı). Yalnız arama turunda kullanılır. Ayrı işte düzeltilecek (YZ-DASH).
- **PR-1 testinde düzeltme:** `siperGizlen188.test.ts`'in iki 3 ft sahnesi fikstür kataloğu sıfırlandığı için 5 ft haritada koşuyordu. Fikstür düzeltildi, testler gerçek 3 ft haritada da yeşil.
- **Denge (yalnız ölçüm, ayar yok; `harita/belgeler/DENGE.md`):** 5. seviyede 8 satırın 7'si 10 puanın içinde. Rogue'lu Mağara +13 (100 yeni tohumla +3; kaynağı partinin yapay zekâ Rogue'unun gizlenmesi). 1. seviyede dört Goblin Warrior'lı Kale, Mağara ve Orman Normal'de 24–32 puan zorlaştı; asıl neden goblinlerin gizlenmesi. **Karar (kullanıcı):** Normal ve Usta'da kalır; Kolay'da aynı savaşlar bu işten önceki kadar kolay (Kale %100 → %100, Mağara %78 → %78, Orman %88 → %94, 50 savaş).
- **Karar süresi:** aynı durumlarda ortalama %2 artış (sınır %10); en yüksek satır Rogue'lu Kale ≈%10. Bütün altıgenler taranmaz, yalnız ulaşılabilenler.
- **Regresyon:** `yzGizli191Regresyon.test.ts`: gizlenebilen kimse yokken ve siperli atış yeri kapalıyken 191 = 190 (dört senaryo, 5 ft ve 3 ft); 190 = 175 altını.
- **Doğrulama:** ilk sürümde (189 numarasıyla) yapay zekâyı kullanan 213 test dosyası ve 19 simülasyon dosyası, eğitim savaşı uçtan uca, check:harita v1 92/92, v2 94/94. 191'e geçince: typecheck, 46 ilgili test dosyası (576 test), 188 ve 190 regresyonları, motor metinleri kilit testi, build, aktarıcı tür denetimi. check:ses atlandı (ilgisiz).

## KUCUK-ARTIK-2: İngilizce arayüzde Türkçe kalan metinler (2026-12-25; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Kapsam (kullanıcı):** motorun ret ve gerekçe metinleri, ekrana çıkan öbür motor metinleri, 34 zemin adı, 143 yadigâr metni, harita adını Türkçe yazan 6 yer. Dungeondex prospektüsü sonraya kaldı (kullanıcı).
- **Motor aynı:** metni Türkçe üretir, kayıt ve replay değişmez; çeviri arayüzde, var olan neden tablosunun genişletilmişiyle (`data/neden-metinleri-en.json`).
- **Tembel:** tablo yalnız İngilizce parçada. Verisi zaten iki dilli adlar kopyalanmadı, kendi kayıtlarından okunur.
- **Kilit:** `src/ui/motorMetin.test.ts`; yeni motor metni çevirisiz eklenirse kırmızı.
- **Ölçümün gösterdiği ek yerler:** ortam nedenleri, büyü notları, imza alt sınıf eylem adları ve oda/Akın kurulum uyarıları da çevrildi. Serüven'in ret metinleri (yaklaşık 110; menüde gizli) Türkçe kaldı.
- **Adlar:** kahraman adı ve kâğıt boss adı çevrilmez.

## KADIN-JETON ve ALT-SINIF-METIN-DENETIM (2026-12-25; yalnız görünüm ve rapor, kural ve kayıt sürümü aynı)

- **Kadın jetonu (kullanıcı):** kadın karakterin savaş jetonu boyca ve ence ×0,9; ayak çizgisi yerinde, kanat, hale ve gölge birlikte küçülür. Büyüme ve Korku Kılığı çarpanı bunun üstüne biner. Sayı `data/token-sizes.json` `kadin`.
- **Aynı kalanlar:** can çubuğu, rozetler, dokunma alanı, telefondaki en küçük jeton sınırı, bütün kurallar. Canavar, boss, sivil, hayvan biçimi ve karakter ekranları değişmedi; cinsiyetsiz eski kayıt erkek ölçüsünde.
- **Nereden okunur:** cinsiyet jetonun dosya adından (savaş durumuna alan eklenmedi, yarım kalmış savaşlar da yeni ölçüyle açılır).
- **Metin denetimi:** 108 paket alt sınıfının 405 "çalışır" özelliğinden 193'ünde metindeki en az bir etki yok; 83'ü yalnız veriyle tamamlanır. Liste `harita/belgeler/ALT-SINIF-METIN-DENETIM.md`. Hiçbir özellik değiştirilmedi, düzeltme kullanıcı kararı bekliyor.
## BOYUT-GERCEK-2: büyüme kademe kademe, Gulyabani'nin boyu gerçek (2026-12-25; kural sürümü 190, kayıt sürümü aynı)

- **Kademe (kullanıcı):** büyüme hedef boyut değil, yaratığın asıl boyundan kademe. +1: Potion of Growth, Dev Duruşu, Ulu'sal Paranoya, Titan Hâli, Monolit Sureti. +2: Ulu'sal Kudret, Başpehlivan. −1: Potion of Diminution.
- **Sınır:** toplam büyüme en çok +2. İksirler Enlarge/Reduce ile aynı etki, üst üste binmez: son gelen geçerli, o bitince öncekinin süresi varsa yararı döner. Aynı alt sınıfın +1 ve +2 hâlinin büyüğü geçerli.
- **Yer yoksa:** başka yararı olan güç sığabildiği en büyük boyla çalışır, günlük nedenini yazar. Tek yararı büyümek olan güç soluk durur, nedenini yazar, hak harcanmaz.
- **Large Form:** sürerken eylemsiz "Large Form'u bitir" düğmesi.
- **Titan Süvarisi:** yoldaş ejderha büyür (Medium'dan Large'a), karakter değil. Ejderha 7. seviyede Medium çağrılır. Ejderha savaşta değilse düğme bunu yazar.
- **Jeton (yalnız görünüm, kullanıcı):** Halfling ve Gnome 0,5 / 0,75 / 1, Dwarf 0,75 / 1 / 1,5; öteki ırklar boyut sınıflarının oranıyla.
- **Korku Kılığı:** jeton ırk ölçeğinin 3,2 katı boyda, 2,3 katı ende; ayak çizgisi yerinde. Dikey boyu 5 ft × ırk ölçeği × 3,2 (en yakın 5 ft): göz yüksekliği, siper, görüş ve üstünden uçma bunu okur, o herkesi, herkes onu görür. Boyut sınıfı, altıgen, erişim ve hasar aynı.
- **Alçak tavan:** kılık tavana kadar uzar; daha alçağa girince eğilir, sıkışmaz, yolu kapanmaz. Üstünde uçan yaratık varken de eğilir (yorum). Jeton da o kadar kısalır.
- **⚠ Yorum:** kılık sürerken Enlarge'ın boyu jetonu ayrıca büyütmez ("kademelerden bağımsız"); boyut sınıfı ve altıgenler yine büyür.
- **Dokunulmadı:** Heybet Yolu 14. seviyede iki büyüme gücü birlikte açılırsa ek hasar (1d6 + 2d6) ve erişim (+5 + 10 ft) toplanıyor. "Hasar, erişim ve süreler değişmez" dendiği için öyle kaldı.
- **Regresyon:** kimsenin boyutu değişmeyen savaşta 190 = 189 (4 senaryo, 5 ft; bir harita 3 ft).

## SUZULME-GORUNUM: alçakta süzülen jeton gerçekten havada (2026-12-25; yalnız görünüm, kural ve kayıt sürümü aynı)

- **Kapsam:** irtifası 10 ft ve altı olan uçan, `hovers()` olan ve süzülen boss (Malek). Daha yüksekte uçanın çizimi (kendi resmi gölge, ip, sağa kayma) aynen durur.
- **Altın Malek (yorum):** kendi turunda 15 ft'teyken de yeni çizimde, yalnız biraz daha yüksek; yoksa her tur iki çizim arasında zıplardı.
- **Girmeyenler (yorum):** duvara tutunan ve kat ya da sur üstünde duran yaratık havada değildir, eski çizimde kalır.
- **Gölge:** yumuşak oval, yaratık yerde dursaydı ayak çizgisinin olacağı yerde; eni figürün yarısı. Ayakla arası figür boyunun beşte biri, gölgenin üst kenarından ölçülür.
- **Harita üst kenarı:** figürün başı kesilecekse figür daha az kalkar, gölge o kadar aşağı iner; aradaki boşluk aynı kalır.
- **Salınım:** 3,6 saniyede bir, figür boyunun %3'ü; figür ile gölge aynı adımda. Uyuyan ve taşlaşmış jeton da sallanmaz (yorum).
- **Halka:** sıra, hedef ve seçim halkası gölgenin çevresinde; can çubuğu ve rozetler figürle yükselir, sallanmaz.
- **Sayılar:** `data/token-sizes.json` `havada.alcak`.
## BOYUT-GERCEK: Large Form ve Enlarge/Reduce boyutu gerçekten değiştirir (2026-12-25; kural sürümü 189, kayıt sürümü aynı)

- **Boyut (SRD 5.2.1):** etki sürerken yaratık bir kademe büyür ya da küçülür: kapladığı altıgenler, yakalama ve itme sınırı, dar geçit, binek kuralı, taşıma ve jeton boyu yeni boyuta bakar. Hasar zarı, hız ve avantajlar eskisi gibi, bir kez.
- **Tek yol:** Size Shift'in olayı. Etki kademe taşır, asıl boyut savaşçıda durur; boyut her olaydan sonra ikisinden yeniden hesaplanır. Large Form ile Enlarge üst üste iki kademe eder.
- **Büyüme yeri:** çapasını en az kaydırarak sığan yer; yeni gövde eskisiyle kesişir, kimsenin üstüne binmez, kimseyi itmez, duvarı aşmaz, tavana sığar.
- **Yer yoksa:** Large Form reddedilir, hak harcanmaz; menüde soluk durur ve nedeni yazar. Enlarge'da yaratık boyunda kalır, öteki yararlar işler.
- **⚠ Yorum:** Enlarge yer yokken yapıldıysa yaratık sonradan açık alana çıkınca kendiliğinden büyümez.
- **Etki bitince:** nasıl biterse bitsin (süre, konsantrasyon, 0 HP, biçim değişimi) asıl boyut döner; sığmıyorsa en yakın sığan yere geçer. Bu yer değişimi hareket sayılmaz: fırsat saldırısı ve zemin girişi yok.
- **Binek (yorum):** binici ile bineğin boyları artık uymuyorsa binici save'siz, bineğin yanına iner.
- **Yalnız iki kaynak** (`data/boyut.json`). Etiket kalanlar, kullanıcı kararı bekliyor: Potion of Growth, Potion of Diminution, Giantbreaker Blade (Dev Duruşu) ve ek paketin `boyut` ilkeli (altı özellik).
- **Yapılmadı:** SRD Large Form'un "istediğinde bitirirsin (eylemsiz)" cümlesi oyunda yok; istenmedi, soruldu.
- **Regresyon:** boyutu değişen yaratık olmayan savaşta 189 = 188 (4 senaryo, 5 ft ve 3 ft).
## KUCUK-ARTIK-1: boss adları, haritaya özgü zemin adı (2026-12-25; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Yeni adlar (kullanıcı):** Galathar, Lion of Hell; Frossgarm, Blizzard Wolf; Voltallion, Thunder Stallion; Sporoth, Spore Moth; Kongark, Tyrant of the Void; Lightaur, Celestial Bull. Cerbones, Crematorium ve nefesleri eski adıyla kaldı (kullanıcı). Kimlikler (`cimbombom`, `wolfgang`, `stormer`, `mothraq`…), görseller ve kazanılmış zarlar aynı.
- **Türkçe unvan:** Boşluğun Kongu → Boşluğun Tiranı. Öbür unvanlar yeni İngilizcesiyle zaten uyuşuyor.
- **Eski kayıt:** yarım kalmış savaşta bossun adı eskisi gibi kalır.
- **Zemin adı haritadan:** ızgara dosyasında `zeminAdlari`. Yalnız Şehir Meydanı'nda `k` = "Alçak duvar" / "Low wall"; öbür haritalarda `k` kaya, kütük, dikili taş ya da devrik sütun, genel adı "Yıkık sütun" yerine "Alçak engel" / "Low obstacle" (kullanıcı). Kural aynı.
- **İngilizcede kalan Türkçe metinler:** iş büyük (prospektüs yaklaşık 332 bin karakter, 871 motor metni), ikinci PR'a ayrıldı. Sayım `harita/belgeler/EN-METIN-ENVANTER.md`.

## AKIN-BIYOM PR-2: Malek Koşusu ve dört yeni biyom haritası (2026-12-25; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Yeni haritalar (kullanıcı):** Dağ Etekleri Arenası Dağ'a, Hazine Odası Volkan'a, Hisar ve Hendekli Kale Yerleşimler'e. Final haritaları aynı. İki kalenin gece kapısı kapalı varyantı gelmez: yapay zekâ o kapıyı kullanmıyor.
- **Malek Koşusu (kullanıcı):** "Nerede?" altında ayrı kart, zorluk ve uzunluk yok, "Yalnız 20. seviye partiler için" uyarısı var, düşük seviye engellenmez. Altı renkli Malek kendi haritalarında art arda, sonra uzun dinlenme, Vaat Edilen Bahçe'de teklif, Çekirdek Taht'ta Kara Malek. Kabul: koşu savaşsız biter, kazanılmış sayılmaz (6/7).
- **Sıra:** harita seçicideki sıra (Azurit, Kızıl, Yeşim, Altın, Ak, Mor, Kara). Kâğıt dosyasının kendi dizilişi farklı, oyunda görünmüyor.
- **Malek'lerin gücü (kullanıcı kararı):** yalnız bu koşuda `malek-dinlenmesiz` kademe tablosu uygulanır: can eki, en yüksek büyü seviyesi, Faz 2 canı, efsanevi çarpan. Kâğıtlar ve tablodaki sayılar değişmedi. Kod ölçüm aracından oyuna taşındı (`src/app/kademe.ts`), ikisi aynı işlevi kullanır.
- **Uzun dinlenme (kullanıcı kararı):** ölenler dirilir, herkes tam canla kalkar. 2026-12-23'ün "ölü ölü kalır, 0 candaki 1 canla kalkar" kararının yerine geçer.
- **Aralarda (kullanıcı kararı):** ödül ve dinlenme yok; kendi iksiri ve diriltme büyüsü var. Yediyi yenen koşu sonunda üç yeni eşyadan birini seçer; boss zarı da açılır (öteki koşulardaki gibi).
- **Yenilgi (kullanıcı kararı):** Kara'ya yenilen parti dinlenmenin sonuna döner, teklif yeniden sunulur, deneme sayısı artar; isterse 6/7 ile bitirir. O savaşta içilen iksir de geri gelir. İlk altıdan birinde yenilen koşuyu bitirir.
- **Derece:** ayrı tutulur, 7 üzerinden. Çok savaş kazanan iyidir; yedisini yenenlerden az denemeli olan iyidir ("7/7 · 1. deneme").
- **Kayıt:** koşu teklif sahnesinde de kaydedilip açılır. Akın kayıt sürümü aynı: yeni alanlar isteğe bağlı, eski koşular aynen açılır.
- **Teklif metni (kullanıcı):** 2026-12-04 kararındaki teklif, TR ve EN. Kabul edenler ve seçtikleri yoldaşlar kendileri kalır, dışarıda herkes Malek'in yüzüyle uyanır.
- **Denge ölçülmedi (kullanıcı):** Malek Koşusu MALEK-OLCUM'da ölçülecek; ölçüm aracı hâlâ eski dinlenme kuralıyla dinlendirir. Dağ, Volkan ve Yerleşimler'in biyom oranları ve çarpanları yeni haritalardan önceki ölçümdür.
- **Bilinen sınır:** hazır parti en çok 9. seviye. 20 denendi, eklenmedi: alt sınıf, büyüler ve yetenek artışları tam, ama dört üyenin de 19. seviye Epic Boon yuvası boş kalıyor. Oluşturucunun önerisi Epic Boon seçmiyor (`builderDefaults.ts` `withRecommendedAsi`), sorun listesi de boş yuvayı bildirmiyor. Önce o öneri yazılmalı; ayrı iş.
- **Doğrulama:** typecheck; ilgili 43 dosyada 390 test; build, ana parça 495,28 kB / 500 (önce 495,25); `node scripts/akin-e2e.mjs` telefon ve masaüstünde, Malek Koşusu'nun iki sonuyla (metin değişince telefonda yeniden); check:harita 186/186. check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## AKIN-BIYOM PR-1: Akın'da biyom seçimi (2026-12-24; kural, kayıt ve oda protokolü sürümü değişmedi)

- **"Nerede?" (kullanıcı):** Karışık (varsayılan) ve 8 biyom. Haritalar ve final haritası `data/akin.json` `biyomlar`'da; final yalnız boss savaşında gelir. Karışık'ın üreteci aynen durur.
- **Harita sırası:** önce hepsi bir kez, yetmezse en çok bir kez daha: art arda değil, gecesi varsa gece, ilk gelişteki düşman türleri olmadan.
- **Düşmanlar biyomdan:** biyomun bütün haritalarının ortam birleşimi ve seçilebilir katalog yaratıkları. Aynı tür en çok iki savaşta lider olur; boss da sayılır.
- **Gelmeyenler (yorum):** yüzüp karada en çok 10 ft yürüyen (köpekbalığı, piranha, aboleth) hiçbir haritada; hızı 0 olan (Living Inn) yalnız kendi haritasında. Gövdesi sığmayan yaratık eskisi gibi süzülür.
- **Yerleşemeyen iri grup:** biyomda harita değişmez, en iri yardımcı birer birer eksilir. Karışık'ta eskisi gibi başka haritaya geçilir.
- **Boss:** listedeki bosslardan ortamı biyomda olanlar. Ortamı olmayanlar yalnız Karışık'ta. Seviyeye uyan üçten azsa, biyomun en yakın CR'li yaratıklarıyla üçe tamamlanır.
- **Üçten az bossu olan seviyeler** (4 kişi, Normal, 5 savaş): Orman 2, 4, 5, 17–20; Buzul 1, 2, 4, 16, 20; Dağ 1, 2, 4; Bataklık 1–5, 10–20; Çöl 1–4, 7–10, 19, 20; Yeraltı 1, 4, 6, 7, 12–20; Volkan 1–4, 9; Yerleşimler 1, 2, 4, 8–10, 15, 17–20.
- **Kapatılan mekanikler** (yeni haritalarda): Mielikki Gölü şelale geçidi (`waterfall`); Lav Salonu, Maden Ocağı, Mantar Mağarası kat bağı (`floorLink`); Lav Gölü patlama ve lav yükselmesi (`eruption`, `lavaRise`).
- **Gizli haritalar:** Heykel Mağarası ve Yeraltı Nehri `data/apk-haric.json` önerilerinden çıktı; seçicide gizli kalır.
- **Dereceler** biyom başına. Karışık eski anahtarı kullanır, eski dereceler ona sayılır. Biyomsuz eski koşu ve yarım savaşı gerçek eski kayıtla denendi.
- **Denge:** yedi satıra biyom çarpanı, tek ayar turu. 16 satırın 14'ü Karışık'a ±15 içinde ölçüldü. 13. seviye Buzul (1,25'te %20) ve Yerleşimler (1,18'de %27) sert kaldığı için kullanıcı kararıyla 1,12 ve 1,08'e indi: ara değer, ölçülmedi, tahmin ≈%45 (DENGE.md). Kıyas sayısı sağlam olsun diye yalnız Karışık'a 20 koşu eklendi (toplam 50).
- **#265'in ortam verisi Karışık'ı değiştirdi:** eski kodla güncel veride yeniden üretilen 696 kayıtlık altın yeni kodla birebir aynı. Fark yalnız veriden.
- **Lav Gölü'nde yapay zekâ (istek dışı, kullanıcı onayladı):** ada atlaması aynı adayı her altıgen için yeniden tarıyordu; `jumprisk.ts` `islandOf` artık harita başına bellekte. Üç savaşın kararları birebir aynı, ortalama süre yaklaşık dörtte bir.
- **Dil testi:** SIPER-GIZLEN'in (#267) bilerek boş bıraktığı `view.hideWhat.zemin` (o türde zeminin kendi adı yazılır) `src/i18n/strings.test.ts` izin listesine eklendi; test `birlesik`'te kırmızıydı.
- **Doğrulama** (`birlesik` #268'e dek içeride): typecheck; ilgili 66 dosyada 1019 test; 15 yeni haritanın duman testi (güvenli başlangıç, üç tohumda biten savaş); `node scripts/akin-e2e.mjs` telefon ve masaüstünde (#268'den önceki ağaçta; #268 Akın'a dokunmuyor); build, ana parça 495,25 kB / 500 (temiz `birlesik` 495,56); check:harita 186/186. check:ses atlandı (ilgisiz).
- **Birleştirmeden önce** (#269, iki çarpan ve dil testi içeride): typecheck, ilgili 45 dosyada 461 test, build yeşil; ana parça 495,25 kB / 500. check:harita yinelenmedi (harita değişmedi).
## DONUSUM-ANIM PR-2: kalan değişimler ve biten efektlerin temizliği (2026-12-24; yalnız görünüm, sürümler aynı)

- **Efekt hatası:** yeni olay gelince önceki efektlerin silme zamanlayıcısı iptal oluyordu. Hızlı 20 olaydan sonra ekranda 19 bitmiş efekt kalıyor, bütçe doluyor, durum döngüleri ve auralar sabit kareye düşüyordu. Artık her efekt kendi süresinde kalkar (`src/ui/fx/efektOmru.ts`).
- **Boss fazı:** dönüşümün uzun hâli (1,6 sn), silüet bossun renginde. Önceden var olan faz patlaması silüetin çözüldüğü ana kaydı: ikinci flaş yok. Hazır bossların hiçbirinde faz görseli yok; onlarda aynı figür silüete dönüp geri gelir. Görsel yalnız Boss atölyesinde verilebilir.
- **Boyut:** yalnız Size Shift'te oynar. Large Form ve Enlarge/Reduce motorda yalnız süren etkidir, jetonun boyunu değiştirmez; motora dokunulmadı.
- **Göksel Uyanış:** seçilen uyanışa göre kısa ışık (0,9 sn). Jetonun uyanış görünümü 3. seviyeden beri sürekli olduğu için uyanış anında değişen bir görünüm yok.
- **Likantrop:** karakter savaştan çekilip yerine yeni savaşçı geldiği için dönüşüm iki savaşçı arasında oynar; çağrı ışığı ve ölüm tozu ayrıca çizilmez.
- **Ek paketin biçim güçleri:** açılınca dönüşüm, bitince kısa dönüş; görselleri olmadığı için figür aynı kalır. Silahı bileyen, ezgi çalan ve eşyadan gelen `bicim` güçleri beden değiştirmediği için hariç (`paketHaric`).
- **Uyuyan ejderha:** yalnız `dragon_woke` olayıyla (0,9 sn). Alarmla ya da hasarla uyanan grup üyeleri (goblin, kurt, trol…) kapsam dışı: uyku görselleri var, eskisi gibi anında değişir.
- Kısa olanlar (boyut, uyanış, uyanma) süren bir dönüşümü kesmez.

## ESKI-HARITA PR-2: Taht Salonu düz serildi, beş yeni harita (2026-12-25; yalnız harita, veri ve metin; motor, kural sürümü ve kayıt sürümü aynı)

- **Seçicide istisna kalmadı:** görünen 54 haritanın hepsi 3 ft; `src/map/eskiHarita.test.ts` artık boş liste bekler.
- **Taht Salonu (kullanıcı kararı):** izometrik görsel düzleştirilmez, ızgara resmin üstüne düz serilir (42×20). Basamaklar 1, taht kürsüsü 2, soldaki merdivenin sahanlığı 3. seviye. Kale Avlusu'na açılan kapı, başlangıç yerleri ve meşale ışıkları yeni ızgaraya taşındı. Başlamış savaş 5 ft hâliyle sürer.
- **Yeni haritalar düz serili** (önceki taslaklar perspektife göre eğikti): Dağ Etekleri Arenası 52×30, Hazine Odası 35×20, Hisar 34×28, Hendekli Kale 52×30, Vaat Edilen Bahçe 35×18.
- **Önerilen hedefler:** arenada 8 tur ayakta kal; hazine sandığını dışarı taşı; Hisar'da iç kaleye gir; Hendekli Kale'de köprüyü geçip kuleyi al; bahçede bütün düşmanları yen.
- **Dağ Etekleri Arenası:** tribünler oyun dışı, seyirci katmanı açık (`seyirci: "dag-arena"`). Kumdaki ızgara kapaklar düz zemin.
- **Hazine Odası:** Volkan Seferi'nin ödül sahnesiyle aynı kimlik; sahnenin görseli (`volkan-hazine.webp`) ve davranışı değişmedi.
- **Kalelerin gece kapısı (KALE-GECE-KAPISI bağlandı):** üçüncü varyant `gece-kapi`. Hisar'da kepenk inik, Hendekli Kale'de köprü kalkık başlar; kapı açıldıkça görsel değişir. Gündüz ve gece varyantlarında kapı açık, kural yok. Yapay zekâ kapıyı açmaz, o yüzden varsayılan değil.
- **Vaat Edilen Bahçe:** teklif sahnesi artık savaş haritası (MALEK-HARITA-V2'nin "bağlı değil" notu kalktı); kendi boss'u yok, Serüven sahnesi olarak hâlâ bağlı değil. Seçicide Saat Kulesi ile Çekirdek Taht arasında; boss zinciri (`data/boss-kademe.json`) ve "Final" etiketi aynı. Kanallar sığ su, ağaçlarda yalnız gövde engel, banklar ve alçak duvarlar yarım siper. Basamaklar geçit, seviye farkı yok.
- **Canavarlar ⚠:** listeler benzer haritadan alındı: arena Geçit Karakolu + gladyatör, asker ve arena hayvanları; Hazine Odası Lav Tapınağı + Mimic; Hisar Kale Avlusu; Hendekli Kale iki kale avlusu; bahçe Saat Kulesi + bitkiler.
- **Ses ⚠:** yeni ses yok. Arena Şehir Meydanı'nın kalabalık ortamıyla, bahçe gündüz ormanıyla çalar.
- **Derleyici:** `src/map/izgara/derle.ts` v2'den doğan haritada kapı kademesini (`kapi.baslangic`) ve titreyen ışık noktalarını yazar; `v2-gorsel` kademe görsellerini de dönüştürür. Var olan sanat dosyaları değişmedi.
- **Doğrulama:** typecheck; ilgili 136 test dosyası (ilk turda eski sayı bekleyen ve yeni yazılan 10 test kırıldı, düzeltilip yeniden koşuldu; `birlesik` ile iki kez eşitlendi: #266'dan sonra 39 dosyada 814, #267'den (kural sürümü 188) sonra 37 dosyada 711 test yeşil); build, ana parça 495,57 kB / 500; `check:harita` 186/186 (5 ft 92, 3 ft 94), her eşitlemeden sonra altı haritada 10/10; `check:ses` 15/15; altı haritada üçer deneme savaşı (`npm run sim:v2 -- 3`): 18/18, takılan ve reddedilen komut yok. Denge ölçülmedi.
## SIPER-GIZLEN PR-1: savaşta gizlenme SRD Hide'a yaklaştı (2026-12-24; kural sürümü 188, kayıt sürümü aynı)

- **Yer şartı (188+):** seni görebilen her uyanık düşmana göre arada siper, ya da hiçbirinin seni görmediği herhangi bir yer (ev köşesi, duvar, kapalı kapı arkası). Haritanın `hide.adjacentTo` listesi yalnız 187 ve altı için duruyor; harita dosyalarına dokunulmadı.
- **Bilinçli sapma (kullanıcı kararı):** SRD 5.2.1 s. 183 Hide ¾ siper ya da tam siper ister; tezgâh ve alçak duvarda yarım siper de kabul ediliyor.
- **Aynen kalanlar:** çalılık, kum tepesi, kum ve kar zeminleri ile bonusları, Naturally Stealthy, bitişik düşmanın fark etmesi, saldırının ve sözlü büyünün ele vermesi.
- **Hareket gizlenmeyi bozmaz:** bittiği yerde denetlenir. Gören bir düşmana göre siper yoksa ortaya çıkarsın; siperdeysen yalnız pasif Algısı gizlenme DC'ne yetiyorsa bulur. Yolda bir düşmanın 5 ft yakınından, onun görüşünde geçen de ortaya çıkar. Uyuyan gruplu haritaların hareket kuralı değişmedi.
- **Kuma ve kara gömülen** durduğu sürece gizli; yürüyüp açıkta bitirince ortaya çıkar (bu zeminler hareketten sonra siper sayılmaz).
- **Siperin kaynağı:** yalnız zemin, nesne ve kaya basamağı. Araya giren yaratık ve büyünün verdiği siper sayılmaz (SRD bunu yalnız Naturally Stealthy'ye verir). Ölçü saldırıdaki siperle aynı: 3 ft haritada Medium gövde üç altıgendir, bir ucu görünüyorsa açıktadır.
- **Yorumlar ⚠:**
  - Karanlıkta, yoğun örtünün (Fog Cloud) ardında ya da Blinded olduğu için göremeyen düşman gözcü sayılmaz.
  - Serbest kayma, tırmanma, irtifa değişimi ve aşağı atlama da yürüyüş gibi denetlenir. Eskiden hiçbiri denetlenmiyordu.
  - Supreme Sneak kullanılan turda bitiş yeri yürüyüşte değil, yalnız tur sonunda kendi ¾ kuralıyla denetlenir: çift ceza yok.
  - Denetim kendi hareketinde ve düşmanın tur başında (bitişikse) yapılır; siperin öbür yanına geçen düşman yanına gelmedikçe seni bulmaz.
  - Dik duran masa nesnesi siper vermez, yalnız devrilince verir (nesne verisi böyle; AC'de de aynı). Haritaya çizili masa ve tezgâhlar (`x`) verir.
- **Yapay zekâ:** kodu değişmedi. Uyuyan gruplu haritada gizlenen parti yapay zekâsı yer şartını aynı işlevden okuduğu için yeni kurala uyar; denge ölçülmedi.
- **Arayüz:** saklanma bölgeleri yeni şarta göre boyanır. Gizliyken ele verecek yürüyüş önce "Burada ortaya çıkarsın" ve nedenini gösterir, ikinci dokunuş ya da "Yine de yürü" ile yapılır. Bilgi kutusunda hangi düşmana karşı siper alındığı tek satırda. Yerini bilmediğin gizli düşmanın adı hiçbir metinde geçmez. Haritaların `hide.note` ve kural `note` metinleri oyuncuya gösterilmiyor, değiştirilmedi.
- **Günlük (EN):** ortaya çıkma nedenleri artık İngilizcede de çevrili.
- **PR-2 önerisi:** Goblin gibi bonus eylemle gizlenebilen düşmanlar saldırdıktan sonra sipere çekilip Gizlen kullansın; menzilli düşmanlar atış yerini siperli altıgenlerden seçsin. Yeni kural sürümü ve denge ölçümü ister.
- **Doğrulama:** typecheck; ilgili 99 test dosyasında 1597 test (ilk turda yalnız `determinizm.test.ts`'in kural sürümü sabiti kırıldı, 188 yapıldı, yeniden yeşil); seçicideki her 3 ft haritanın her varyantında siperli yer testi; hızlı regresyon Çöl, Kale, Mağara, Orman, 5 ft ve 3 ft: 188 = 187; build, ana parça 494,79 kB / 500; `check:harita` 176/176; aktarıcının tür denetimi ve kuru paketi; masaüstünde (TR) ve telefon dikeyde (EN) tarayıcıda bakıldı. Bölge boyamasının süresi en büyük haritada (Lav Gölü, 6 düşman, bütün bölgeler açık) bu makinede 0,33 sn. `check:ses` atlandı (ilgisiz), tam `npm test` çalıştırılmadı.
## DONUSUM-ANIM: dönüşüm ve diriltme animasyonu (2026-12-25; yalnız görünüm, kural, kayıt ve oda protokolü sürümü aynı)

- **Dönüşüm (1,6 sn):** jeton ışıklı silüete döner, eski ve yeni biçimin silüeti gittikçe hızlanarak yer değiştirir, `donusum-flas` bir kez parlar, yeni biçim silüetten çıkar. Boy ve gövde merkezi silüet sürerken eskiden yeniye kayar. Eski hâle dönüş aynı düzenin kısası (0,8 sn). Bütün çizim jetonun kendi görsellerinden; dışarıdan görsel, ses ya da ad alınmadı.
- **Kapsam olaydan gelir:** `shape_changed` (Wild Shape, Polymorph, True Polymorph, Shapechange, Karadul örümceği) ve dönüşü (bırakma, biçim canı bitince, konsantrasyon, Incapacitated, 0 HP). Ele geçirme hariç. Animal Shapes kullanıcı kararıyla savaş dışı olduğu için bugün savaşta hiç oynamaz; olay gelirse kendiliğinden oynar.
- **Tek flaş:** animasyonu oynayan jetonda büyünün kendi flaşı ve dirilmenin genel iyileşme ışığı ayrıca çizilmez; biçimle gelen geçici can parıltısı dönüşümden sonra oynar. Hedef kurtarmayı geçerse büyünün flaşı eskisi gibi.
- **Diriltme (1,2 sn):** yerde karanlık yatan jetonun altından ışık yükselir (`iyilestir-buyuk`, yeşilden altına), jeton aydınlanıp doğrulur. Revivify, dirilten nefes, küllerinden doğma ve Hidden Head. Prone kalan yaratık (savaşta ölen karakter kurala göre yerde kalır) yarı doğrulup yerdeki duruşunda biter; tam ayakta gösterilseydi hareketini harcayıp kalkması gerektiği yanlış anlaşılırdı.
- **Son biçim her zaman güncel durumdan:** animasyon kaydı yalnız önceki hâli taşır. Yeni olay gelirse eskisinin yerini alır, girip aynı adımda çıkan biçim hiç oynamaz. Hiçbir komut ve yapay zekâ kararı animasyonu beklemez.
- **Geçmiş oynamaz:** kayıt yükleme, geç katılma ve tam anlıkta günlük canlı devam sayılmaz. Odaya yeniden bağlanınca yakalanan olaylar istemcide `gecmis` işareti alır (oda mesajları aynı) ve oturumda `gecmisSonu` ile sınırlanır. Aynı kural bu olayların bütün tek seferlik efektlerine de işler: dönen oyuncunun ekranında kaçırdığı patlamalar bir anda oynamıyor.
- **Biçimdeyken** alt soy, boya ve kanat zaten görünmüyordu; Berserker öfke efekti de artık gizli, dönünce geri gelir.
- **Yer:** çizim ve karar tembel efekt parçasında; savaş ekranına `JetonFigur` sarmalayıcısı girdi. Süreler `data/efekt-baglama.json` `donusumAnim`.
- **Bilerek değiştirilmedi:** parti jetonunun boyu türünden gelir, biçimin boyutuna göre büyümez (Wild Shape'le ayı olan Medium karakter aynı boyda). Boy geçişi bu yüzden en çok düşman ve canavar hedeflerde görünür.
- **Animasyonu olmayan başka değişimler (listelendi, yapılmadı):** boss faz görseli (patlaması var, görsel birden değişir), Size Shift, Enlarge/Reduce ve Large Form boyu, Celestial uyanışı, ek paketlerin `bicim` gücü, likantrop dönüşümü, uyuyan ejderhanın uyanması, Gaseous Form ve Alter Self (kendi efektleri var).
- **Test değişikliği:** iki kaynak testi yeni yere bakar (`Strip` ayrı dosyaya taşındı, figürü `JetonFigur` çiziyor); beklentiler aynı.
- **Doğrulama:** typecheck; 51 ilgili test dosyasında 466 test (28'i yeni); build, ana parça 494,78 kB / 500 (büyümedi); check:harita 176/176 (v1 92, v2 84); aktarıcının tür denetimi ve kuru paketi; gerçek tarayıcıda `node scripts/donusum-e2e.mjs`; check:ses atlandı (ilgisiz). Görüntü `docs/sabah/donusum-anim.jpg`.

## ESKI-HARITA PR-1: seçicide yalnız 3 ft haritalar (2026-12-25; yalnız harita, veri ve metin; kural sürümü ve kayıt sürümü aynı)

- **Kural (kullanıcı kararı):** Game Master seçicisinde v2'si olmayan harita görünmez; test `src/map/eskiHarita.test.ts`. Geçici tek istisna Taht Salonu (`kale-taht-salonu`), v2'si PR-2'de gelir.
- **Şehir Meydanı v2:** yeni gündüz ve gece görseli, 35×18, 3 ft (`harita/sehir/izgara/sehir-meydani.json`). Çeşme, evler ve damlarıyla iki taş bina engel, tezgâhlar yarım siper, ağaçta yalnız gövde engel. Parti sol sokaktan, düşman sağ sokaktan başlar. Çatılara artık çıkılmaz.
- **Bahçe duvarı "Yıkık sütun" zemini (`k`):** zorlu zemin ve yarım siper. Alçak duvar için ayrı zemin harfi yok, motor değişmediği için eklenmedi; altıgen bilgisinde "Yıkık sütun" yazar.
- **Han İçi:** hazır `kasaba-han-ici` taslağı `taverna` kimliğinin v2'si oldu (27×12); görünen ad Han İçi (EN Inn Interior). Kimlik aynı olduğu için ortam listeleri, yerleşim, sim ve ses eşlemesi değişmedi. Taslağın merdiveni üç rampaya bölündü: eski hâlinde Medium yaratık üst sahanlığa çıkamıyordu.
- **Eski savaşlar:** bu iki haritada başlamış kayıt 5 ft hâliyle sürer.
- **Titreyen ışık noktaları:** ızgara derleyicisi `yerler`'deki `variants[i].effects[j].points` noktalarını yeni görsele çevirir (`efektNoktalari`, `src/map/izgara/derle.ts`); gece fenerleri bununla yerinde.
- **Gizlenen yedi harita:** Dağ, Bataklık, Mağara, Dungeon, Kasaba Lağımı, Mezar Labirenti, Saf Kent Kapısı. Kayıtları duruyor; sim, Serüven ve eski kayıt açar. Önerilen hedefleri de duruyor (kayıtlı oda taslağı kullanır), testleri sürüyor.
- **Açıkta kalan canavarlar:** Lich ve Warhorse Skeleton → Maden Ocağı; Warhorse ve Hobgoblin Captain → Kale Avlusu; Koro-yı Nisyan → Mantar Mağarası. Lich, Warhorse Skeleton ve Koro-yı Nisyan bu gizlemeyle açıkta kaldı; Warhorse ve Hobgoblin Captain önceden de görünen hiçbir haritada yoktu (yalnız gizli geniş kaleler ve haritasız savaş). Kartal-at füzyonu ebeveyni Warhorse'tan Kale Avlusu'nu aldı.
- **İlk savaş eğitimi:** yeni meydanın batı sokağında; kadro ve adımlar aynı. Parlayan ilk altıgen Goblin'in yanına çıkar. Yapay zekâyla 40 savaşın 40'ı kazanıldı, ortalama 5 tur (eski meydanda 20'de 20, 5 tur).
- **Doğrulama:** typecheck; #264 birleştikten sonra ilgili 141 test dosyasında 1359 test (öncesinde 208 dosya, 2070 test: üçü eski beklentiden kırıldı, düzeltildi); build, ana parça 494,79 kB / 500; `check:harita` 176/176 (5 ft 92, 3 ft 84); `check:ses` 15/15; `ilk-savas-e2e` masaüstü ve telefonda; üçer deneme savaşı (`npm run sim:v2 -- 3`): Şehir Meydanı 3/3 ve 3/3, Han İçi 3/3 ve 2/3, takılan ya da reddedilen komut yok. Denge ölçülmedi. Tam `npm test` çalıştırılmadı.

## NESNE-GORUNUM: harita nesneleri resme otursun (2026-12-24; kural, kayıt ve oda protokolü sürümü aynı)

- **Sorun:** v2 haritaların resminde kapı, kazan, mangal ve çadır zaten çizili; üstlerine bir de karşıdan çizilmiş, altıgenden büyük nesne görseli geliyordu.
- **Karar resme bakılarak, nesne başına:** 21 haritadaki 72 nesnenin hepsine gündüz ve gece resminde bakıldı. 43'ü resimde var, 29'u yok; gece ile gündüz hiçbirinde ayrışmadı. Karar ızgara dosyasında `resimde` alanında (`true`, `false` ya da çizili olduğu varyantlar). Köprü dışında kararı yazılmamış nesne varsa harita derlenmez. Köprü kuralı aynı (6 köprü, simge de yok).
- **Resimde çizili nesne:** görsel yok, kendi altıgeninde koyu zeminli, altın halkalı SVG simge. Çap altıgenin %58'i. Durum biçimle anlatılır (alev, duman, asma kilit, aralık kanat, tik), yalnız renkle değil.
- **Kapı, kale kapısı ve kol (kullanıcı kararı):** resimde olsa da olmasa da simgeyle. Kapı görseli v2'de hiç kullanılmaz, Game Master'ın sonradan koyduğu kapıda da.
- **Kapalı ya da kilitli kapı:** altıgenlerinin ortasından geçen ince ahşap engel. Yönü çevredeki duvarlardan bulunur; Lav Salonu kapısı duvarına dik iki altıgende durduğu için yönü elle yazıldı (`data/nesne-gorunum.json` `engelElle`).
- **Resimde olmayan nesne:** görsel gerçek boyunda (fıçı ve sandık 1 altıgen, balista 1,6, hiçbiri daha büyük değil), yumuşak ölçekle, altında hafif gölge.
- **Yeri değişen nesne** resimdeki çizimden ayrıldığı için görselle çizilir; taşınan ve sonradan konan da öyle.
- **Taşınan üç barut fıçısı** ([sütun, satır]): Portal Salonu [30,8] → [27,9], Kanyon Köprüsü [26,13] → [29,9], Volkanik Demirhane [31,11] → [31,10]. Daha yakındaki altıgenler lav kıyısı (1d6 ateş) ya da parti başlangıcı olduğu için atlandı. Yalnız yeni savaşta; kayıtlı savaşta fıçı eski yerinde.
- **Test:** v2'de hiçbir nesne lavda, uçurumda ya da duvarda başlamaz. Altıgeni kendisi kapatan türler hariç: kapılar, çatlak duvar, donmuş şelale, heykel gözü, çadır, ağaç, köprü.
- **Resimde var sayılanlar (kullanıcı onayladı):** Buzul Kayalıkları'nın buz mührü (karlı kaya tümseği), Buz Tapınağı'nın donmuş şelalesi (buz duvarı), Kemik Açıklığı'nın küçük kemik yığını, Portal Salonu'nun ve Maden Ocağı'nın sandıkları (tahta kasalar).
- **Kayan sekiz nesne taşındı (kullanıcı kararı; yalnız v2, [sütun, satır]):**
  - Kendi çiziminin altıgenine: Lav Salonu'nun mangalları [28,7] → [29,8], [33,7] → [32,7], [30,11] → [29,11], [33,12] → [33,11]; Buz Tapınağı'nın mangalı [21,11] → [22,11]; Cadının Kampı'nın kazanı [33,7] → [32,6]. Ölçüt: gövdesinin ortasına en yakın, üstünde durulabilen altıgen. Lav Salonu'nun ilk mangalı, Buz Tapınağı'nın mangalı ve kazan iki altıgenin sınırına çizili olduğundan simge çizimin tam ortasına düşmez.
  - Açık zemine: Maden Ocağı'nın mangalı sütundan [38,6] → [40,6] (daha yakın [37,7] Large gövdeye sütun arkasını kapatıyordu, [39,7] hâlâ sütunun üstüne biniyordu); Batık Kale'nin kemik yığını ağaçtan [23,5] → [24,5].
  - Mangalın ışığı, kazanın buharı ve kemik yığınının kuralı nesnenin yerini okuduğu için birlikte taşındı. Cadının Kampı'nın gece ışığı kazanda değil, resimdeki kamp ateşinde; o yerinde kaldı. Lav Salonu, Buz Tapınağı ve Cadının Kampı'nın başlangıç bölgeleri yeniden derlenince birkaç altıgen değişti.
  - Geçiş kapanmadı: tek altıgenli yaratık haritanın aynı yerlerine ulaşıyor; Medium gövde yalnız Lav Salonu kapısının güney köşesindeki [34,10]'a artık sığmıyor.
  - Kayıtlı savaşta nesne eski yerinde kalır ve resimdeki çizimden ayrı görselle çizilir.
- **Düzeltilmedi:** v1 Mielikki Gölü'nün geçit sandığı duvar harfinde (v1 haritalara dokunulmadı).
- **Sandık:** açık hâlin simgesi hazır, ama motorda sandığı açan bir eylem yok; oyunda şimdilik hep kapalı görünür.
- **Ekran okuyucu:** harita tek resim sayıldığından içindeki adlar okunmuyordu; görünen nesneler artık ayrı bir gizli listede adı ve durumuyla, iki dilde. Bulunmamış gizli nesne ve sisteki nesne listede de yok.
- **v1 haritalar** aynen.
- **Doğrulama:** typecheck; ilgili 85 test dosyasında 1282 test, `birlesik` ile eşitlendikten sonra 10 dosyada 179 test yeniden; build, ana parça 494,79 kB / 500 (değişmedi); check:harita ilk turda 173/173 (v1 92, v2 81; v1 Buz Tapınağı gündüz zaman aşımına uğradı, tek başına yinelenince geçti), taşınan beş haritada 8/8; aktarıcının tür denetimi ve kuru paketi. 21 haritanın önce/sonra görüntülerine ve telefon ekranına bakıldı. check:ses atlandı (ilgisiz).

## MALEK-SECICI: Kara Malek Krateri boss sırasıyla (2026-12-24; yalnız arayüz, kural sürümü ve kayıt sürümü aynı)

- **Sıra (kullanıcı kararı):** harita seçicide bölgenin kartları `data/boss-kademe.json` `zincirler.malek.sira` sırasıyla dizilir (`src/app/bossSirasi.ts`); ikinci liste yok, zincirin sırası değişirse kartlar da değişir. Bölgeye dokununca ilk boss'un haritası (Neon Arena) seçili gelir. Öteki bölgelerin sırası aynı.
- **"Final" etiketi:** zincirin son haritasında (Çekirdek Taht), görselin köşesinde kendi koyu zeminiyle; turuncu seçili kartta da okunur. TR ve EN'de aynı sözcük.
- **Kilit yok (kullanıcı kararı):** yedi harita istenen sırada seçilir.
- **Doğrulama:** typecheck; ilgili testler yeşil (`src/screens/bossSirasi.test.tsx`, `src/screens`, harita paketleri); build, ana parça 494,79 kB / 500. Telefon boyunda (390×844) gerçek tarayıcıda kartlar sondan başa seçildi, görüntü `docs/sabah/malek-secici-sira.jpg`. `check:harita` ve `check:ses` atlandı (ilgisiz).

## HEDEF-SOR: hedefsiz boşa giden büyüler (2026-12-24; kural sürümü 187, kayıt sürümü aynı)

- **Hata:** Power Word Stun, Kill ve Heal savaş menüsünde hedef, Prismatic Spray ve Reverse Gravity nişan sormuyordu. Büyü yapılmış sayılıyor, 7–9. seviye yuva gidiyor, etki olmuyordu. Motor da verilen hedefin menzilini, görüşünü ve ölü olup olmadığını denetlemiyordu.
- **Menü (kullanıcı kararı):** Power Word'ler öteki hedefli büyüler gibi yaratık seçtirir, dosta Stun/Kill ve düşmana Heal onay ister. Prismatic Spray yön, Reverse Gravity nokta seçtirir (var olan alan nişanı). Ayrım verideki `needsTarget` ve `aimHex` alanlarından; nişanın alanı yeni `aimArea` alanında (60 ft koni, 50 ft yarıçap). Menü değişikliği eski sürümlü kayıtlı savaşta da geçerli, motoru değiştirmez.
- **Motor (187+), kullanıcı kararı:** hedefsiz ya da nişansız komut reddedilir, yuva ve eylem harcanmaz, Counterspell sorulmaz. Tek ortak denetim `src/battle/hedefSor.ts`: Power Word'de 60 ft, görüş ve ölü olmama; Heal kendine ve 0 HP'deki, ölmemiş dosta da; Reverse Gravity'de 100 ft. Distant Spell menzili iki katına çıkarır. HAZIRLA-HEDEF'in `sozHedefi`si bu denetime taşındı. 186 ve altı aynen.
- **Hazırla (187+):** tutulan Prismatic Spray ve Reverse Gravity artık hedef sorar; büyü seçilen yaratığa doğru (koni) ya da onun üstüne (nokta) salınır. Sıra ve öneri 186'nın zararlı büyü kuralıyla: kendi tarafına değen seçim önerilmez.
- **Wish (187+):** kopyalanan Power Word Stun, Prismatic Spray ve Reverse Gravity aynı denetimden geçer ve etkisi işler. Önceden doğru hedefle bile boşa gidiyordu: Wish yolu bu büyülerin etkisini hiç çalıştırmıyordu. Wish seçicisi hedefleri artık seçilen büyüye göre gösterir.
- **Yapay zekâ:** Power Word'ü yalnız menzilindeki, gördüğü hedefe yapar; yaklaşma davranışı eklenmedi (kullanıcı kararı). Prismatic Spray de konisine girmeyen hedefe yapılamaz (Ak ve Altın Malek bu büyüyü kullanıyor).
- **Günlük:** bu beş büyüde "Etki elle uygulanır" notu yazılmaz (187+); etki kendiliğinden işliyor.
- **Yorumlar ⚠:**
  - Stun ve Kill büyücünün kendisine yapılamaz (öteki hedefli zararlı büyüler gibi; Hazırla'da da böyleydi).
  - Hedef olarak yaratık verilen nişanda (Hazırla, Wish, yapay zekâ) o yaratık alanda değilse komut reddedilir.
  - Gaze of Two Minds'ta koni bağlı dostun yerinden geçerliyse etkisi de oradan çıkar.
- **Regenerate, Tsunami, Foresight, Imprisonment (kullanıcı kararı):** savaş menüsünden çıktı. SRD'de dökümleri 1 dakika; menüden yapılınca yuva harcayıp yalnız "savaş dışı" notu yazıyorlardı. Veride `battleHidden`, üretici `scripts/k19-buyu-69.py` aynı. Bu değişiklik kural sürümüne bağlı değil, yalnız menü listesi: motor komutu eskisi gibi kabul eder, Hazırla listesi ve yapay zekâ bu dördünü zaten kullanmıyordu.
- **Sonraya kaldı (kullanıcı kararı):** Wish ile kopyalanan öteki 6–8. seviye büyülerin ana etkisi işliyor ama ek etkisi eksik. Görülenler: Harm azami canı düşürmüyor, Heal durumu kaldırmıyor, Chain Lightning sıçramıyor. Öteki büyüler tek tek denenmedi.
- **Kilit testi:** `src/ui/hedefSorKilit.test.ts` bütün büyüleri tarar. Menünün sormadan yaptığı (`hemenYapilir`, menü de aynı işlevi okur) bir büyü yuva harcayıp etkisiz kalırsa kırmızı yanar; bilinen istisna yok.
- **Denge:** ölçülmedi; Malek formlarının gücü değişebilir, MALEK-OLCUM'da ölçülecek (`harita/belgeler/DENGE.md`). İlk bakışta 9 Malek savaşında 186 ve 187'nin kararları aynı çıktı.

## SAGLAMLIK PR-2: kayıt güvenliği (2026-12-24; kural, kayıt ve oda protokolü sürümü aynı)

- **Neden:** tek bozuk karakter bütün ekranı çökertiyordu (eski derlemede denendi: "Bir şeyler ters gitti"), okunamayan listenin üstüne boş liste yazılıyordu, depo dolunca kayıt sessizce kayboluyordu, savaş yalnız tur bitince yazıldığı için telefonda arkaya alınan sayfa turun ortasını kaybediyordu.
- **Okuma:** karakter, oda, kampanya ve kayıtlı canavarlar öğe öğe okunur. Okunamayan öğe silinmez: ham hâliyle `rpg-battle-bozuk-…` anahtarına taşınır, adıyla bir kez bildirilir, Ayarlar ▸ Genel'de durur ("Yeniden dene", iki dokunuşla "Sil"). Akın, keşif, zar, not defteri, yolculuk ve Serüven kayıtlarında da aynı. Kampanyadan ya da odadan düşen parça (not, karakter kopyası) varsa eski hâli de ayrılır.
- **Üstüne yazma yasağı:** bütünü okunamayan ve yer olmadığı için ayrılamayan kaydın anahtarı kilitlenir; yeni hâl bellekte kalır ve "yazılamadı" diye bildirilir.
- **Okunur sayılma ölçütü:** yalnız ekranın açılması için gereken alanlar (kimlik, ad, sınıf, yetenek puanları, eşya listesi). Beceri listesi olmayan çok eski karakter boş listeyle okunur.
- **Savaş kaydı:** her sıra değişiminden 400 ms sonra, savaş başında ve sonunda, sayfa gizlenince ve kapanınca. Akın'ın savaşı ve çevrimiçi odanın host'u dahil. Değişmeyen hâl yeniden yazılmaz: boşta duran sekme başka sekmenin yeni savaşını ezmez.
- **Yazılamayan kaydın üstüne kurulan değişiklik:** depo doluyken oda, kampanya, not, keşif ve zar kayıtları bellekteki son hâlden okunur; art arda yapılan değişiklikler birbirini düşürmez. Kayıtlı canavarda okunmaz: atölye "kaydedilmedi" diye kendisi söyler.
- **Yazılamayan kayıt:** ekranın üstünde uyarı, "Yedek al" ve "Yeniden dene". Yedek dosyası depodaki eskiyi değil bellekteki son hâli içerir. Kapatılınca başka bir kayıt da yazılamayana dek yeniden çıkmaz.
- **Yedek:** bütün `rpg-battle-…` kayıtları ve canavar görselleri tek JSON dosyasında, yalnız cihaza iner. Dönüşte önce gelecek ve şu anki sayılar gösterilir, onaysız bir şey yazılmaz. Birleştirme yok, dosya bu cihazdaki kayıtların yerine geçer. Sığmazsa eski hâle dönülür. Bu cihazın okunamayan kayıtları silinmez.
- **Yedeğe girmeyenler:** geçici dönüş kaydı, hata günlüğü ve oda sunucusunun adresi (yedek dosyası odayı başka sunucuya yönlendiremesin). **⚠ Cihaz kimliği ve oda anahtarı dosyada var**: başka cihazda aynı oyuncu olarak sürebilmek için. Ayarlar'da "kimseyle paylaşma" yazar.
- **Açık oda varken** yedekten dönülmez (oda kapanırken kendi kaydını yenisinin üstüne yazardı); önce oda kapatılır.
- **Birden çok sekme:** karakter listesi alan alan birleşir. Aynı alanı iki sekme de değiştirdiyse son yazan kazanır. Bir sekmede silinen, ötekinde değişen karakter kalır.
- **Kalıcı depo:** ilk karakter kaydında `navigator.storage.persist()` bir kez istenir (Firefox kullanıcıya sorar).
- **⚠ APK:** WebView dosya indirmeyi kendiliğinden desteklemeyebilir; "Yedek al" APK kabuğunda denenmedi.
- **Dışarıda kalan:** görünüm ayarları (tema, zar animasyonu…) yazılamazsa bildirilmez, yalnız o oturumda geçerli olur.
- **Ana parça:** sınır büyütülmedi; hedef, kapı, sakatlık, çağrı ve alan metinleri tembel parçaya taşındı.
- **Doğrulama:** typecheck; ilgili 68 test dosyasında 875 test; build, ana parça 494,79 kB / 500; aktarıcının tür denetimi ve kuru paketi; check:harita 166/166, #259 birleşince gelen 7 Malek haritası ayrıca 7/7; derlenmiş oyunla sekiz sahne Chromium 159, Firefox 162 ve WebKitGTK 2.52.6'da (`node scripts/kayit-guven-e2e.mjs`). Gizlenince kayıt, Akın, oda ve bozuk karakter sahneleri PR öncesi derlemede kırmızı. check:ses atlandı (ilgisiz). #259 birleştikten sonra 875 testin yalnız kritik altı dosyası yinelendi. Gerçek telefonda denenmedi. Tam `npm test` çalıştırılmadı.
- **PR-1'den kalan:** ikinci deneme yayınında (#257) 108 eski parça taşındı, hiçbiri düşmedi; toplam 13 838 dosya. İlk yayında 0'dı, beklenen buydu.
## MALEK-HARITA-V2: Malek'in yedi hâline yedi harita ve bir sahne görseli (2026-12-24; yalnız harita ve arayüz, kural sürümü ve kayıt sürümü değişmedi)

- **Yeni bölge "Kara Malek Krateri"** (`harita/malek/`): Neon Arena (Azurit), Savaş Dökümhanesi (Kızıl), Yaşayan Laboratuvar (Yeşim), Şimşek Santrali (Altın), Ayaz Ocağı (Ak), Saat Kulesi (Mor), Çekirdek Taht (Kara). 35×18, 3 ft. Harita kimliği kâğıt kimliğiyle aynı (`malek-<hâl>`); çakışma çıkmadı, `-harita` eki gerekmedi.
- **Yalnız v2 kaydı:** v1 kaydı gerekmedi (`v1: null` + `harita` bloğu).
- **Teklif sahnesi:** `public/maps/malek/malek-teklif.webp`; ızgarası yok, hiçbir yere bağlı değil ("Malek Koşusu" işi bağlayacak).
- **Dökümhane düzleştirilmedi:** görsel izometrik, altıgenin ±30° ekseni köprülere oturuyor.
- **Mekanikler var olanlardan:** Neon Arena bacaları `pitFall`, Ayaz Ocağı buzu `ice` (DEX 10), Dökümhane lavı, Çekirdek Taht korkuluğunun dışı uçurum (korkuluk itmeyi durdurmaz; itilen 30 ft düşer).
- **Yanan bacalar (kullanıcı isteği):** `pitFall` kuralında isteğe bağlı `burn: { damage, damageType }`. Neon Arena'nın iki bacasına düşen 1d6 düşme ve 1d6 ateş hasarı alır, sonraki turu kaybolur. Düşme canını bitirirse ateş ayrıca vurmaz; uçan etkilenmez. `burn` yazmayan harita (Hapishane Dış Halka) aynı.
- **Asit havuzları gerçek asit (kullanıcı isteği):** varyantta isteğe bağlı `zeminTuru` kuralı (`{ terrain, name, nameEn, damageType, tags, color }`) hasarlı bir zemin harfini haritaya göre değiştirir. Yaşayan Laboratuvar'da `f` = Asit / Acid, 1d6 acid. Tek kapı `haritaZemini` (`src/map/terrain.ts`), savaşta `zeminOf`/`zeminTuruOf` (`maprules.ts`): giriş, tur sonu, itme notu, bilgi kutusu, günlük, mini harita ve arazi × büyü etiketleri oradan okur. Havuz "sıcak" sayılmaz (soğuk büyü buhar çıkarmaz), hasar efekti asit. Kuralı olmayan haritada `f` hâlâ Alev. Yeşim Malek'e bağışıklık eklenmedi.
- **Kural sürümü neden aynı:** iki alan da yalnız bu PR'ın yeni haritalarında yazılı; var olan harita ve kayıtlı savaş bu alanları taşımaz.
- **Kurulum:** Malek'in hâlleri kurulumda hiç seçilemiyordu. "Karakter düşmanlar" katına kendi haritası olan kâğıt bosslar eklendi (`mapBosses`); hâl seçilince haritası önerilir (`bossMapsOf`, "Bu haritaya geç"), zorunlu değil.
- **Kulların belirme noktaları:** haritanın `belirme` alanında (MALEK-CAGIRMA ile geldi). Altı renkli haritada beşer nokta, Çekirdek Taht'ta altı renkli yuva (`[sütun, satır, "renk"]`): Faz 2'nin Yankıları kendi renginin yuvasından çıkar. ⚠ Mor ve Ak yuvası girişe 24 ft (yuvaların yeri çizimde sabit); öteki bütün noktalar en az 30 ft.
- **İki nokta yer değiştirdi:** Neon Arena `[32,14]` → `[27,9]`, Yaşayan Laboratuvar `[9,5]` → `[5,7]`. Eskileri kapalı köşedeydi: Medium gövde oradan yalnız yanan bacaya düşerek ya da asitten geçerek çıkabiliyordu. Test artık hasarlı zemini yürüyüşte kapalı sayar.
- **Önerilen hedef:** yedi haritada da "bütün düşmanları yen", haritanın adıyla (HARITA-HEDEF kuralı: görünen her haritanın hedefi ya da önerisi olur). Sahada kalan Kullar savaşı uzatmaz. Öneri sayısı testi 40 → 47.
- **Füzyon ortamları:** yeni haritalar ebeveyn canavarlara eklenince `scripts/fuzyon-canavarlar.ts` ile füzyonlara da geçti (kural: iki ebeveynin birleşimi).
- **Çökme ve kilitlenme denetimi (hâl başına 5 savaş, Normal, 20. seviye):** 35 savaşta çökme ya da kilitlenme yok; 33'ü bitti. Tur sınırına (30) takılan iki savaş: Azurit (bitmek üzereydi) ve Kara (Malek geniş alanda sürekli yer değiştirip partiyi peşinden koşturuyor). Kara'nın uzayan savaşına MALEK-OLCUM'da bakılacak (kullanıcı). Çağırmayla yeniden: altı renkli hâlde ikişer savaş (10 tur), Kara'da yarı canda başlayan üç savaş, çökme yok. ⚠ Kara tam canla başlayınca üç savaşta da (en çok 30 tur) Faz 2'ye geçmedi, Yankı gelmedi. Yaşayan Laboratuvar asit değişikliğinden sonra yinelendi.
- **Karar süresi (telefon tahmini, ortalama / en uzun ms; sınır 250 / 1500; kullanıcı kabul etti):** Azurit 69 / 680, Kızıl 333 / 1468, Yeşim 100 / 1113, Altın 302 / 2532, Ak 252 / 1725, Mor 71 / 630, Kara 94 / 593. Kızıl, Altın ve Ak sınırın üstünde (YZ-HIZ'de de öyleydi). Kendi haritasında ölçüm: `tabanOlcumRun --harita <kimlik>`.
- **Denge ölçülmedi** (kullanıcı kararı): hepsi birleşince MALEK-OLCUM.
- **Düzeltildi:** `scripts/v2-derle.ts` v1'i olmayan haritada görsel adına ikinci `-v2` ekliyordu.
- **Kapsam dışı, düzeltilmedi:** `col-ejder-mezari`, `orman-aciklik`, `derinlikler-buyuk-magara` `data/ses.json`'da eşlenmemiş, sessiz.
- **Doğrulama:** typecheck; ilgili testler (363 dosya, 3611 test) yeşil, #257 ile birleşince 12 dosya, 427 test daha; build, ana parça 496,57 kB / 500; `check:harita` 173 / 173 görünüm (v1 92, v2 81). `check:ses` 15 / 15. Tam `npm test` koşulmadı (hafif doğrulama).

## HAZIRLA-HEDEF: tutulan büyünün hedef sırası ve önerisi (2026-12-24; kural sürümü 186, kayıt sürümü aynı)

- **Hata:** Hazırla ile tutulan büyü salınırken hedefler savaşçı sırasıyla listeleniyor, öneri de ilk aday oluyordu. Alan büyülerinin çoğunda öneri büyücünün kendisiydi; menzilde yalnız dost varken hedefli saldırı büyüsünde de dost öneriliyordu. "Her zaman" ayarı bu öneriyi sormadan uyguluyordu.
- **Sıra (186+), kullanıcı kararı:** zararlı büyüde tetikleyen düşman, öbür düşmanlar, en sonda dostlar ve büyücü; aynı kademede kendi tarafına en az değen önce. Yararlı büyüde önce dostlar ve büyücü. Seçenek listesi kısalmadı: oyuncu isterse yine dostunu ya da kendini seçer.
- **Öneri:** kendi tarafına (büyücü, dost, masum) değen seçim hiç önerilmez. Büyünün tutuşturduğu yağ ve patlattığı barut fıçısı da sayılır. Güvenli hedef yoksa öneri boş kalır; "Her zaman" ayarı da büyüyü salmaz, oyuncuya sorar (istekte `sor`, `decideBy`).
- **Yorumlar (kullanıcı onayladı):**
  - Zararlı sayılanlar `spellHarms`'tan geniş: kurtarma attıran, düşmana durum veren ya da engel alanı kuran büyüler (Hold Person, Web, Fog Cloud) ve Dispel Magic de zararlı. `spellHarms` iyileştirmeyi de zararlı sayıyor (zarı aynı alanda); iyileştirme burada yararlı.
  - Tetikleyen düşman güvenle vurulamıyor ama başka bir düşman vurulabiliyorsa öneri o düşman; listede tetikleyen yine ilk.
  - İyileştirmede dostlar ve büyücü arasında canı en çok eksilen önce.
- **0 HP'deki dost (186+), kullanıcı kararı:** tutulan iyileştirme (Cure Wounds, Mass Cure Wounds, Heal, Power Word Heal) 0 HP'deki, ölmemiş dosta da seçilir ve önce o önerilir; büyüyle kalkar. Spare the Dying de ölmekte olan dosta seçilir ve onu stabil yapar. Ölü olan ve 0 HP'deki düşman listede yok.
- **Power Word Stun, Kill ve Heal (186+), kullanıcı kararı:** tutulunca hedef sormuyor, boşa gidiyordu; artık sorar. Yalnız 60 ft içindeki, büyücünün hedef alabildiği yaratıklar listede; Stun ve Kill'de sıra ve öneri öteki zararlı büyülerdeki gibi, büyücünün kendisi listede yok.
- **Fire Shield (186+), kullanıcı kararı:** karşılık hasarı büyü seviyesine bağışık saldırana işlemez, günlüğe yazılır. Seviye, büyünün yapıldığı slotun seviyesi: 7. seviye slotla yapılan Fire Shield Kara Malek'e işler. Holy Aura'ya dokunulmadı.
- **Nasıl:** `src/battle/hazirlaHedef.ts` (değme sayısı kuru çalıştırmanın olaylarından), `ready.ts`, `commands.ts` `zeminVeNesne` (komut sonunun yüzey ve nesne adımı ortak işleve çıktı, davranış aynı), `reactions.ts` `retortEvents`. Kayıt biçimi aynı: süren etkide isteğe bağlı `retort.seviye`.
- **⚠ Dokunulmadı:** Power Word büyülerinin *normal* yapımı. Savaş menüsü hedef sormadan yapıyor (büyü boşa gider), motor da verilen hedefin menzilini, görüşünü ve ölü olup olmadığını denetlemiyor. Bu işten önce de böyleydi, ayrı iş.
- **Denge:** ölçülmedi. Yapay zekâ Hazırla kullanmıyor; büyü tutulmayan ve bağışık yaratık bulunmayan savaşta 186 = 185.
- **Doğrulama:** typecheck; ilgili testler (471 dosya, 6289 test) yeşil; `src/battle/hazirlaHedef.test.ts` istenen durumları 185 ile yan yana dener ve bütün hazırlanabilir büyüleri öneriyle salıp kendi tarafına değmediğine bakar; `src/sim/hazirla186Regresyon.test.ts` 5 ft'te dört senaryo, 3 ft'te Orman; build, ana parça 495,98 kB / 500. MALEK-CAGIRMA ile birleşmiş hâlde Kara Malek karşılık hasarını almıyor, Ak Malek'in çağırdığı Kul alıyor (test). check:harita ve check:ses atlandı (ilgisiz).

## SAGLAMLIK PR-1: yayın sırasında boş ekran yok (2026-12-24; kural, kayıt ve oda protokolü sürümü aynı)

- **Neden:** yayın sırasında açık sayfada "Kayıtlı savaşa devam et" tepkisiz kaldı, Dungeondex boş geldi, Akın sonunda video inmedi. Cloudflare Pages artık olmayan parçaya 200 ile index.html döndürüyor, sihirbaz dışında hata sınırı yoktu.
- **İnmeyen parça:** bütün `import()` çağrıları derlemede tek yerden geçer (`src/app/parcaYukle.ts`; ekranlarda ayrıca kod yok). Yayındaki ana dosya değişmişse süren savaş kaydedilir, sayfa yenilenir, aynı ekrana ya da savaşa dönülür. Değişmemişse 2, 3 ve 5 sn arayla kendiliğinden denenir, olmazsa "Bu bölüm açılamadı, yeniden dene" (arkada 10 sn'de bir sürer). Süs katmanları (video, efekt, zar animasyonu) inmezse kimseye sorulmaz, savaş onlarsız sürer.
- **Döngü koruması:** kendiliğinden yenileme aynı parça için bir kez, 10 dakikada en çok üç. Savaş kaydı yazılamıyorsa kendiliğinden yenilenmez.
- **Çöken ekran:** kök hata sınırı "Kaldığın yerden devam et", "Ana ekran", "Hatayı kopyala" (sürüm, ekran, mesaj) gösterir. Yakalanmayan sayfa hataları da hata günlüğüne yazılır. Ana betik inmezse index.html'deki küçük koruma 2, 4, 8 sn arayla yeniler, sonra "Yeniden dene".
- **⚠ Safari/iPhone:** WebKit düşen parçayı aynı sayfada yeniden istemiyor, yanlış yanıtı da bellekte tutuyor. Orada sunucu düzelince sayfa bir kez yenilenip aynı yere dönüyor. Chromium ve Firefox yenilemeden açıyor.
- **Savaş sonu:** video, bitiş efekti ve çıkılacak ekranın parçaları savaş açılınca boşta iner.
- **Oda:** derleme kimliği yerine motorun ve kural verisinin özeti karşılaştırılır (`scripts/lib/motor-ozeti.mjs`; motorun içe aktardığı her şey, haritalar, `icerik/`; yorum ve boşluk sayılmaz). Yalnız arayüzü değişen yayın odayı ayırmaz. Uyuşmazsa hangi sayfanın eski olduğu derlenen commit'in zamanından söylenir, Game Master'ın lobisinde de uyarı çıkar. `ozet` denetimi ve tam anlık yolu aynı. Alanlar isteğe bağlı olduğu için `ODA_PROTOKOL` 8'de kaldı; bu yayından önceki sayfayla karşılaşınca eski kural (derleme kimliği) işler.
- **Yayın düzeni (kullanıcı kararı):** `birlesik`'e merge deneme adresine gider (`https://deneme.dice-hex.pages.dev`). Asıl site yalnız elle; GECE-TAM-TEST yeşil bitince sınadığı commit'i o yayınlar (komut CLAUDE.md ve README §8). `commit` alanı yalnız `birlesik`'te bulunan commit'i kabul eder.
- **Aktarıcı:** tek olduğu için yalnız asıl yayında güncellenir. Deneme adresi, aktarıcı değişmişse asıl yayına dek eskisiyle çalışır (iş akışı uyarı yazar). `IZINLI_KOKENLER` doluysa deneme adresi kendiliğinden eklenir.
- **Geri tuşuyla birlikte (DOKUNMA, #256):** adres temizlenirken `history.state` korunur, yenilemeden sonra ana ekranda geri tuşu yine tek basışta çıkarır. Sayfa yenilenince geri gelen sihirbaz taslağı hep kaydedilmemiş sayılır, çıkarken sorulur (dokunulmamış taslakta da).
- **Aktarıcının tür denetimi (ilk deneme yayınında kırmızı oldu):** aktarıcı motor zinciri üzerinden `src/app/parcaYukle.ts`'e ulaşır, orada tarayıcı türleri yoktur. `SurumDurumu` türü bu yüzden `parcaYukle.ts`'te durur, `surumDenetimi.ts` ondan alır. `src/room` ya da aktarıcının içe aktardığı bir dosya değişince denetim PR'da da çalışır (CLAUDE.md hafif doğrulama).
- **Eski parçalar:** her yayın, sitede duran son 24 saatin JS/CSS parçalarını da taşır (`scripts/eski-parcalar.mjs`, kayıt `parcalar.json`). Toplam 18 000 dosyayı geçmez, sığmayan en eskiler bırakılır; siteye ulaşılamazsa uyarıyla sürer. Yeni sır yok. Şu an 13 728 dosya, yayın başına ≈270 parça.
- **Ana parça:** sınır büyütülmedi; Serüven ve yolculuk metinleri tembel parçaya taşındı.
- **Doğrulama:** typecheck; ilgili testler (`src/ui`, `src/screens`, `src/app`, `src/room`, `src/oda`, `src/data`, `src/content`) yeşil; build, ana parça 494,12 kB / 500; check:harita 166/166; check:ses 15/15 (ses yükleyicisine dokunuldu); derlenmiş oyunla on sahne Chromium 159, Firefox 162 ve WebKitGTK 2.52.6'da (`node scripts/yayin-dayanikli-e2e.mjs`); oda ve Akın uçtan uca yeşil. İş akışı yalnız söz dizimi denetiminden geçti (actionlint), GitHub'da ilk kez birleştirmeden sonra çalışır. Gerçek iPhone'da denenmedi. Tam `npm test` çalıştırılmadı.

## MALEK-CAGIRMA: boss çağırması, süzülme, Çekirdek Kulu (2026-12-24; kural sürümü 185, kayıt sürümü 45 aynı)

- **İstek:** mekanik donmasına kullanıcı onaylı istisna. İki yeni alan boss profilinde ve geneldir; kodda boss adı yok. Şema `harita/belgeler/BOSS-PROFIL-SEMA.md`.
- **Çağırma (`cagirma`):** altı renkli Malek 1, 5, 9… turda kendi turunun başında, eylem harcamadan dört Çekirdek Kulu çağırır; sahada en çok sekiz. Çağıran o sırada Incapacitated ya da harita dışındaysa dalga atlanır, sonraki öne alınmaz. Çağrılan belirdiği tur oynamaz, tarafını ayakta tutmaz.
- **Çağıran savaştan çıkınca çağrılanlar kaybolur:** 0 HP, bayıltılma (Knocking Out) ve Game Master'ın "Teslim oldu"su (182). Sıra o an kaybolan Kul'daysa tur kendiliğinden geçer, geri sayım durur.
- **Kara Malek:** Kul çağırmaz; Faz 2'ye geçince rastgele iki farklı renkte Çekirdek Yankısı belirir (yarı saydam jeton, 40 can, AC 15, turda tek ışın 3d8).
- **Belirme yeri:** haritanın isteğe bağlı `belirme` alanı. Nokta `[sütun, satır]` ya da yalnız bir görünümün yuvasıdır: `[sütun, satır, "kizil"]`. Yankı, çekilen rengin yuvası haritada varsa orada, yoksa Malek'in yanında belirir. Alan henüz hiçbir haritada dolu değil.
- **Yeni birimler:** `data/canavarlar-cekirdek.json`; `data/monsters.json` değişmedi. Kul tek stat bloğu, altı görünüm; hasar türü hâlden gelir, efendisinin hasar türlerine bağışık. Dungeondex'te tek kayıt, seçicide yok. Kul CR 1, Yankı CR 3, Yankı ışını +8 ve 120 ft (kullanıcı onayladı).
- **Kullar tek tek oynar:** düşman turu akışı YZ-ARKA-PLAN'daki gibi kaldı. Kulları tek seferde birlikte oynatma denendi, kullanıcı kaldırttı: bütün kararlar bitene dek ekranda bir şey görünmüyordu ve tepki sorusunda harita eski canı gösteriyordu.
- **Kul'un yapay zekâsı sade (`basitYz`):** en yakın düşmana yürür, vurur; yetişemezse Dash. Neden: telefon tahmininde (ölçüm × 4) Kul'un en uzun kararı iki haritada 300 ms'yi geçiyordu. Yankı olağan kararla oynar.

| Harita | Önce, en uzun (ms) | Sade karar, en uzun (ms) |
|---|---|---|
| Çöl | 271 | 147 |
| Lav Gölü (62×31) | 4983 | 236 |
| Dağ köprüsü | 356 | 185 |
| Lav Salonu | 235 | 76 |
| Taht Salonu | 134 | 22 |

- **⚠ Yankı Lav Gölü'nde yavaş:** ateş edebileceği yer yokken en uzun kararı 5458 ms (telefon tahmini); öteki dört haritada en çok 209 ms. Sade karar verilmedi, kullanıcı yalnız Kul için istedi.
- **Boss karar süresi:** çağırmayla en uzun karar Azurit, Yeşim, Mor ve Altın'da %20–32 uzadı (Çöl, hâl başına 2 savaş); kullanıcı kabul etti. Altın, Ak ve Kızıl önceden de 1500 ms sınırının üstündeydi.
- **Süzülme (`suzulme`):** yedi hâl savaş boyunca 5 ft'te süzülür, yürüme hızıyla gider; Incapacitated ya da hız 0'da düşmez. Altın kendi turunda 15 ft'e çıkar, tur sonunda iner. Yapay zekâ turunu lav, uçurum, asit üstünde ya da partinin ulaşamadığı yerde bitirmez.
- **Finger of Death:** kâğıt düşman kullanınca ölen Humanoid karakter Zombie kalkmıyordu, çünkü kâğıtta yaratık türü yazılı değil. Düzeldi. SRD "killed by this spell" dediği için 0 HP'de ölüm kurtarması atan ya da sabitlenen karakter kalkmaz.
- **Arayüz:** kartta "Kullar: N tur sonra", bir tur kala haritada belirme yerleri ve tur başında uyarı (TR/EN). Günlükte çağrının kaybolma nedeni "sahibi öldü" yerine "sahibi savaş dışı" (teslim ve bayılmayı da kapsar; bütün çağrılarda).
- **Denge ölçülmedi:** kullanıcı kararıyla MALEK-OLCUM görevine kaldı. Düğmeler hazır: `data/boss-kademe.json` `kulCan` (10–40), `kulHasarCarpani`, efsanevi çarpan; Kara'da yalnız can eki.
- **MALEK-OLCUM'a not (kullanıcı kararı):** Yankı'nın kararı olağan kalır. Karar süresi Çekirdek Taht haritasında ölçülecek; 300 ms'yi geçerse sade karar düşünülecek.
- **Çökme ve kilitlenme:** hâl başına 5 savaş, 35 savaş; hata yok. İkisi simülasyonun 30 turluk sınırına geldi (Kara/Dağ köprüsü, Ak/Lav Gölü). Kilit değil: sınır kalkınca 35. ve 34. turda bittiler.
- **Regresyon:** çağırma ve süzülme kullanmayan savaşta 185 = 184 (dört senaryo, iki ızgara).
- **Doğrulama** (DOKUNMA ile birleşmiş hâlde): typecheck, ilgili testler (268 dosya, 2238 test), build (ana parça 494,18 kB / 500), `check:harita` 166/166, uçtan uca `node scripts/cagirma-e2e.mjs` ve `node scripts/dokunma-e2e.mjs`, Kullar oynarken teslim `npx vite-node scripts/yz-arka-plan-e2e.ts -- --kul` (Malek tek başına: zafer; yanında Ogre: savaş sürer). `check:ses` atlandı (ilgisiz).
- **Doğrulama:** typecheck; ilgili testler (`src/ui`, `src/screens`, `src/app`, `src/room`, `src/oda`, `src/data`, `src/content`) yeşil; build, ana parça 495,98 kB / 500 (#256 ve #253 ile birleşmiş hâl); check:harita 166/166; check:ses 15/15 (ses yükleyicisine dokunuldu); derlenmiş oyunla on iki sahne Chromium 159, Firefox 162 ve WebKitGTK 2.52.6'da (`node scripts/yayin-dayanikli-e2e.mjs`); oda, Akın ve `dokunma-e2e` uçtan uca yeşil. İş akışı yalnız söz dizimi denetiminden geçti (actionlint), GitHub'da ilk kez birleştirmeden sonra çalışır. Gerçek iPhone'da denenmedi. Tam `npm test` çalıştırılmadı.
## DOKUNMA: savaşta dokunma ve geri tuşu (2026-12-24; yalnız arayüz, kural, kayıt ve oda protokolü sürümü aynı)

- **Yaratığa dokunma:** dokunulan altıgen görünen bir yaratığın gövdesindeyse jetona dokunulmuş sayılır. 3 ft ızgarada üç altıgenin birleştiği orta nokta artık boş değil. Hedefin bütün altıgenleri boyanır. Alan nişanı, ışınlanma, çağırma, yerleştirme ve öteki altıgen seçilen kipler aynen; sis, gizlenme, sürü ve havadaki yaratık çizimle aynı listeden okunur.
- **Kendi gövdesine kayma:** boşta kendi altıgenlerine dokunmak yürütmez, menüyü açar. Kaymak için Hareket ▸ Yürü seçilir.
- **Boş altıgene büyü:** Fire Bolt gibi büyülerde ilk dokunuş nişan alır, aynı altıgene ikinci dokunuş ya da "Büyüyü at" atar.
- **Eylem yapamayan karakter:** yapılamayan düğmeler nedeniyle pasif ("Baygın: bu tur eylem yok"), rozetler söner, "Turu bitir" öne çıkar. Hızı 0 olmayan durumda (Stunned, Incapacitated) hareket açık kalır; motorun kuralı bu.
- **Geri tuşu:** açık olan en üstteki şeyi kapatır; hiçbiri yoksa savaşta "Çıkılsın mı?" sorar (o anda kaydedip gerçek durumu yazar), alt ekranda önceki ekrana döner, ana ekranda çıkar. Bitmiş savaşta sormaz. Tepki sorusunu geri tuşu yanıtlamaz (yanlışlıkla "kullanma" olmasın), elle zar istemini iptal eder. Sihirbazda bir önceki adıma döner.
- **Sihirbazdan çıkış (kullanıcı eki):** ‹, Vazgeç ve geri tuşu, kaydedilmemiş değişiklik varsa "Kaydetmeden çıkılsın mı?" sorar; yoksa sormadan çıkar. Hazır gelen öneriler ve geri alınan seçim değişiklik sayılmaz (`src/screens/builder/degisti.ts`).
- **Tarayıcı kısmı:** tarayıcıda geri tuşu ancak geçmişte girdi varsa yakalanır, bu yüzden bir şey açıkken geçmişe aynı adresle en çok 8 girdi eklenir, ana ekrana dönünce geri sarılır. APK kabuğu aynı işlevi `window.diceHexGeri()` ile çağırır; `false` dönerse uygulamadan çıkmalı.
- **Tepki sorusu:** düğmede sonuç yazar ("Shield: AC 16, yine isabet", "Uncanny Dodge: hasar 15 → 7"). Zara bağlı olan gereken zarı söyler; hesaplanamayan tepkide yalnız ad kalır. Bağışık hedefte (BAGISIK-TEPKI-2) kapalı seçenek yalnız "hedef bağışık" der, sonucu hesaplanmaz; odak ilk açık düğmede, hepsi kapalıysa "Kullanma"da.
- **Savaş bitince:** çekmece ve zar tepsisi kalkar, sonuç tablosu telefonda bütün alanı kullanır.
- **"Düşmanlar kendiliğinden oynasın":** ≡ menüsünde, varsayılan kapalı, cihazda hatırlanır; Akın'daki yol. Çevrimiçi odada, izleyende ve eğitimde görünmez.
- **Küçükler:** "☁ Hava" yalnız görünen, uçabilen ya da havadaki biri varken. Bildirimler sıradaki yaratığın üstüne gelecekse haritanın üst tarafında çıkar. Ayarlar'da "İlk savaş" başlığı düzeldi. "Ana saldırı" satırı en çok hasar beklenen saldırıyı yazar: Wizard'da cantrip, Extra Attack'ı olan dövüşçüde silah.
- **Doğrulama** (184 ve AKIN-AYAR ile birleşmiş hâlde): typecheck; `src/ui`, `src/screens`, `src/dungeondex`, `src/i18n`, `src/app`, `src/room`, `src/oda`, `src/journey` ve bağışık tepki testleri (2064 test yeşil, 31'i yeni); gerçek dokunuşla uçtan uca `node scripts/dokunma-e2e.mjs` (bağışık hedefli tepki sorusu ve sihirbazdan çıkış dahil) ve `akin-e2e`; build (ana parça 494,07 kB / 500); check:harita 166/166. check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## AKIN-AYAR: Akın'ın ikinci ayar turu, ek seçim ve eşya şartı (2026-12-24; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Bütçe (kullanıcı):** Normal boss katı 1,35 → 1,2; 9. seviye çarpanı 0,68 → 0,75.
- **Seviye eğrisi:** çarpan artık zorluk başına ayrı (`data/akin.json` `seviyeCarpani`), böylece bir satırı düzeltmek aynı seviyenin öbür satırlarını kaydırmaz. Ölçülen seviyelerin arası doğrusal, kişi başına bütçe her seviyede artar. 18–20 tahmin.
- **Ölçüm:** 5 savaş, 3 / 5 / 9 / 13 / 17. seviye × üç zorluk × 50 koşu. 15 satırın 13'ü hedefte (±10). Tutmayan sekiz satıra birer düzeltme yapıldı. Hedef dışında kalan: 13. seviye Kolay %54, 17. seviye Normal %32.
- **Son iki sayı (kullanıcı):** bu iki satırın çarpanı 0,85 → 0,80; yeniden ölçülmedi, model tahmini ≈%62 ve ≈%40.
- **Ölçüm partisi:** `boss-hedef`. 9. seviyeye dek `a2-klasik` ile aynı dört kişi; `a2-klasik`'in 10+ seviye verisi yok, 13 ve 17'de 5. seviye büyüleriyle kalırdı.
- **7 savaş (kullanıcı):** ayar yok. Bitiren, koşuda kazandıklarından birine ek olarak üç yeni eşyadan birini daha seçer. Yorum: "fazladan bir ödül seçimi", üç teklifli yeni bir seçim sayıldı; koşuda az eşya almış olan da yararlanır. Teklif koşunun tohumundan çıkar, ekran yeniden açılınca değişmez.
- **Eşya kasmaya karşı (kullanıcı):** yenilgide eşya yalnız en az 3 savaş kazanıldıysa verilir. Zaferde şart yok. Kurulumda ve sonuç ekranında yazar. Eşikler veride (`kosuSonu`).
- **Bulunan hata, düzeltildi:** iri düşman haritaya yerleşemeyince savaş kurulumda kalıyor, Game Master olmadığı için koşu tıkanıyordu (ölçümde 11 koşu). Koşu başlarken her durak bu partiyle kurulup denenir; sığmayan, oynanmamış ve düşmanların ortamına en çok uyan haritaya alınır. Başlamış koşular savaş açılırken aynı yoldan kurtulur. Bedeli koşu başında bir kez ≈0,16 sn (bu makine; telefonda ölçülmedi).
- **Doğrulama:** typecheck; ilgili testler (29 dosya, 217 test) yeşil; build, ana parça 492,33 kB / 500; uçtan uca `node scripts/akin-e2e.mjs` telefon ve masaüstünde. `check:harita` ve `check:ses` atlandı (ilgisiz).

## BAGISIK-TEPKI-2: büyü seviyesine bağışıklık tepkiyle yapılan büyüde de geçerli (2026-12-24; kural sürümü 184, kayıt sürümü aynı)

- **Hata:** bağışıklık (`buyuSeviyeBagisik`) yalnız büyü komutunun sonunda işliyordu. Tepkiyle yapılan büyü bu yoldan geçmediği için Kara Malek 6. seviye ve altındaki Hellish Rebuke'tan hasar alıyordu.
- **Kural (184+), kullanıcı kararı:** bağışık yaratığa tepkiyle yapılan büyü de işlemez. Kapsam:
  - **Hellish Rebuke:** hasar yok.
  - **Counterspell:** hedefi büyüyü yapan. Kara'nın büyüsünü yalnız 7. seviye ve üstü slot kesebilir. Canavarların Protective Magic'i de aynı kurala bağlı.
  - **Hazırla ile tutulan büyü:** salınınca bağışığa işlemez. Alan büyüsünde yanındakiler etkilenir, bağışık olan da bu büyüye hasar tepkisi vermez (BAGISIK-TEPKI).
  - Shield ve Feather Fall kendine ya da dosta yapılır, değişmedi. Burning Note gibi büyü olmayan karşılıklar bağışığa işlemeye devam eder.
- **İstem:** yetmeyen slot ya da hedef düğmesi kapalı ve "hedef bağışık" yazar, altında not çıkar. Hepsi kapalıysa yalnız "Kullanma" kalır. Kapalı seçenek hiçbir yoldan (odadaki oyuncu, "Her zaman" ayarı) kullanılamaz: tepki hakkı ve slot harcanmaz.
- **Öneri:** yeten en düşük slot. Counterspell'de bunun için gereken slot, durdurulacak büyünün seviyesini aşıyorsa öneri "Kullanma"; oyuncu isterse yine kullanır. Tiefling'in slotsuz hakkı yetmiyorsa ve yeten slot varsa büyü slotla yapılır, hak durur.
- **⚠ Dokunulmadı:** tepki olmayan karşılık hasarı (Fire Shield) ve Holy Aura'nın körleştirmesi bağışık yaratığa hâlâ işliyor; istek yalnız tepki büyüleriydi.
- **Denge:** Kara Malek yeniden ölçülmedi (kullanıcı kararı; MALEK-OLCUM'da ölçülecek). Bağışıklığı olmayan savaşta 184 = 183.
- **Doğrulama:** typecheck; ilgili testler (`src/battle`, `src/rules`, `src/room`, `src/ui`, `src/screens`, `src/app`, `src/data`, `src/i18n`: 662 dosya, 7786 test) yeşil; `src/battle/bagisikTepki184.test.ts` 184 ile 183'ü yan yana dener; `src/sim/tepki184Regresyon.test.ts` 5 ft'te dört senaryo, 3 ft'te Orman; istem derlenmiş uygulamada gerçek düşman turunda denendi (hepsi kapalı ve 7. seviye slotlu); build, ana parça 492,33 kB / 500; check:harita 166/166. check:ses atlandı (ilgisiz).

## BAGISIK-TEPKI: bağışık yaratık hasar almadığı büyüye karşılık vermez (2026-12-24; kural sürümü 183, kayıt sürümü aynı)

- **Hata:** Kara Malek 6. seviye ve altı büyüye bağışık (`buyuSeviyeBagisik`). Hasar komutun sonunda siliniyordu, ama Kara tepkisini daha önce, hasar almış gibi veriyordu: saldıran Hellish Rebuke yiyor, Kara tepki hakkını ve yuvasını harcıyordu.
- **Kural (183+):** büyüye bağışık yaratık o büyüden sonra "hasar aldım" tepkisi vermez: Hellish Rebuke, Retaliation, Storm's Thunder, Ink Cloud. Tepki hakkı ve yuvası kalır. Bağışıklığın üstündeki büyüye ve silaha eskisi gibi karşılık verir.
- **Kapsam:** bugün yalnız Kara Malek ve Boss atölyesinde bu bağışıklık verilen canavar. 182 ve altındaki savaş ve kayıtlar aynen. Numara önce 182'ydi; TESLIM (182) önce girdiği için 183 oldu.
- **Nasıl:** `reactions.ts` `damagedReactions` büyünün seviyesini sorar (`buyuKapsam.ts`; komut süresince açık). Seviye, hasarı silen süzgeçle aynı yerden gelir (harcanan yuva, yoksa yapımın seviyesi).
- **Denetlenen, hata çıkmayan:** bağışık yaratık bu büyüye Legendary Resistance harcamıyor.
- **⚠ Dokunulmadı:** oyuncunun *tepkiyle* yaptığı büyü (Hellish Rebuke) bağışıklık süzgecinden geçmiyor, Kara'ya hasar veriyor (denendi). Ayrı karar ister.
- **Denge:** Kara Malek aynı 180 tohumda, taze partiye karşı: parti 57 → 60 savaş kazandı (%32 → %33), fark gürültü içinde; ayar yapılmadı (`harita/belgeler/DENGE.md`). Yapay zekânın karar kodu değişmedi.
- **Doğrulama:** typecheck; ilgili testler yeşil (`src/battle`, `src/rules`, `src/room`, `src/data`: TESLIM ve YZ-ARKA-PLAN'lı güncel `birlesik` ile, sürüm ve döngü testleriyle birlikte 6250 test); `src/battle/bagisikTepki183.test.ts` bütün büyüleri dener; bağışık yaratık bulunmayan savaş 182 ile aynı; build (ana parça sınırın altında). check:harita ve check:ses atlandı (ilgisiz).

## KUL-KESIM: Çekirdek Kulu'nun altı jetonu (2026-12-24; yalnız görsel, kural ve kayıt sürümü aynı)

- **Çıktı:** `public/boss/cekirdek-kulu-<azurit|kizil|yesim|altin|ak|mor>.webp` (512 kare), kayıt `data/malek-kul-gorsel.json`, betik `node scripts/malek-kul-kesim.mjs` (kaynak depo dışı `assets-ham/canavar/malek-kul/`), kontak sayfaları `harita/belgeler/malek-kul-kontrol/`.
- **Ölçek:** iki sayfadaki figürler farklı boydaydı; altısı gövde boyuna (başın tepesi–ayak tabanı; anten, baca, ibre tepeliği hariç) göre eşitlendi, ayak tabanı aynı satırda. Altın daha geniş kaldı.
- **Temizlik:** figürlerin çevresindeki JPEG halkası için bu sayfalarda daha geniş zemin eşiği (`zeminAyir` isteğe bağlı `esik`; vermeyen betiklerde davranış aynı), pelerin deliği ve hortum arkasındaki macenta yarıklar açıldı, Mor'un gözleri ve kum saati macenta bastırmasından korundu, Ak'ın sağ ayağındaki gri çizgi silindi.
- **Küçük kopya yok:** canavar jetonlarının küçük kopyası bugün hiç yok (96 px kopya yalnız `characters/kucuk`); savaş ve Dungeondex 512'lik dosyayı kullanıyor, bu altısı da aynı.
- **Bağlı değil:** galeri testinin "bağlanmamış" beklentisi 16 → 22; MALEK-CAGIRMA bağlayınca düşecek.
- **Doğrulama:** typecheck, ilgili testler (galeri, boss görselleri, Dungeondex, APK sıkıştırma, `scripts/`), build (486,91 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.
## YZ-ARKA-PLAN: yapay zekâ kararı arka planda (2026-12-24; kararlar birebir aynı, kural ve kayıt sürümü değişmedi)

- **Neden:** Kızıl ve Ak'ın kararı karar değişmeden sınıra inmedi (YZ-HIZ). Kullanıcı kararı: süre kısalmasa da ekran donmasın.
- **Ne yapıldı:** karar bir arka plan işçisinde (Web Worker, `src/ui/yzIsci.ts`) hesaplanır. Savaş ekranı durumun kopyasını yollar, işçi aynı motorla komutu seçer; zarlar ve sonuç yine savaş ekranında. "Düşmanı oynat", çağrı ve yoldaş turu, bağlantısı kopan oyuncunun turu bu yoldan.
- **Önceden hesap:** sıra düşmana geçince ilk karar hemen istenir. Önceki turun zar animasyonu sürerken ya da Game Master düğmeye basmadan hazırlanır.
- **Bu arada:** düğmede "Düşman düşünüyor…" yazar, harita ve menüler çalışır. Uzak oyuncunun komutu eskisi gibi tur bitince işlenir.
- **Geçersiz kalan karar (kullanıcı isteği):** karar beklenirken durum değişirse (Game Master düşmanı oyundan çıkarırsa, "Teslim oldu" derse) yarım tur cevap beklenmeden bırakılır, geç gelen karar atılır, yeni durumla ve yeni sıradakiyle yeniden sorulur. Düşman daha oynamadıysa önceden hesap da yenilenir. Test `src/ui/yzArkaPlan.test.ts`, tarayıcıda `--gecersiz`; "Teslim oldu" komutu ve düğmesi ikisinde de deneniyor.
- **Yedek yol:** işçi kurulamazsa, hata verirse ya da 30 saniyede cevap vermezse karar eskisi gibi sayfada hesaplanır. Kapatma anahtarı `data/yapay-zeka.json` `arkaPlan.acik`.
- **Kararların aynılığı:** karar durumdan başka bir şeye bakmaz ve zar kullanmaz. Gerçek tarayıcıda Kızıl, Ak ve Altın'ın ilk üç turunda işçinin verdiği 38 karar Node'da yeniden hesaplananla birebir aynı; `src/ui/yzArkaPlan.test.ts` tur, zar ve olayların eski yolla aynı olduğunu denetler.
- **Donma** (derlenmiş uygulama, bu makine; telefonda ölçülmedi): bir düşman turunda ekranın en uzun kesintisi Kızıl'da 391–522 → 74–109 ms, Ak'ta 268–400 → 29–136 ms, Altın'da 323–391 → 93–116 ms. Turun toplamı kısalmadı, 26–483 ms uzadı (durumun kopyalanması ve gidip gelmesi).
- **⚠ Bedel:** savaş ekranı ilk açılınca işçi motoru ve veriyi bir kez daha indirir: sıkıştırılmış ≈1,2 MB, sonra tarayıcı önbelleğinde. Derlemenin toplam JS'i 11,4 → 17,2 MB.
- **Kapsam dışı:** oyuncunun kendi cihazında yapay zekâya bıraktığı çağrı/yoldaş turu (`uzakTurAdimi`) hâlâ o cihazın sayfasında karar verir.
- **Doğrulama** (birleştirmeden hemen önce, TESLIM'li güncel `birlesik` ile): typecheck; ilgili testler (`src/ui`, `src/screens`, `src/room`, `src/app`, `src/data`, `src/content` ve teslim: 259 dosya, 2025 test) yeşil; build, ana parça 492,33 kB / 500; check:harita 166/166; tarayıcı denetimi `scripts/yz-arka-plan-e2e.ts` ve `--gecersiz` (gerçek "Teslim oldu" düğmesiyle üç kez) temiz. check:ses atlandı (ilgisiz).

## ILK-SAVAS: ana menüde "İlk savaşını yap" eğitimi (2026-12-24; yalnız arayüz, kural ve kayıt sürümü değişmedi)

- **Kart kime çıkar:** karakteri, kayıtlı savaşı ve "görüldü" işareti olmayan oyuncuya. Eğitim bitince, atlanınca ya da ✕ ile kalkar; Ayarlar ▸ Genel ▸ "İlk savaş" her zaman açar.
- **Savaş:** Şehir Meydanı (15×7), 5. seviye hazır Cleric, karşısında Goblin Minion ve 2 Jackal. İnisiyatifte kahraman ilk olana dek tohum denenir; savaşın kendi zarları serbest.
- **Kadro neden bu:** 3. seviye kahraman üç Giant Rat'a karşı yapay zekâyla 20 savaşın hiçbirini kazanamadı; seçilen kadroda 20'de 20 kazandı, ortalama 5 tur. Kahraman 8 can eksik başlar, bonus eylemdeki Healing Word boşa gitmesin.
- **Adımlar:** yürü, saldır, turu bitir, büyü yap, bonus eylem, turu bitir; sonra serbest dövüş. Saldırı ile büyü aynı eylemi harcadığı için adımlar iki tura bölündü.
- **Takılmama:** adım sayaçla değil olay günlüğünden bulunur. Oyuncu sırayı bozarsa yapılmış adım geçilir; bu tur yapılamayan adımda "Turu bitir" parlar.
- **Sadeleştirme:** düşman sırası kendiliğinden oynar ve yalnız izlenir. Tepki ve seçim soruları (Knocking Out, fırsat saldırısı) motorun önerisiyle geçer; oyuncunun ayarı değişmez.
- **Kayıt yok:** savaş kaydı, karakterler, zar kilitleri, Keşif Defteri ve boss işaretleri yazılmaz; ≡ menüsünde Kaydet ve Yükle görünmez. Uçtan uca betik yerel depoyu önce ve sonra karşılaştırır.
- **AKIN ve TESLIM ile birlikte (birleştirmede):** `egitim` ve `solo` ayrı kipler, koşulları yan yana durur. "Teslim oldu" bir Game Master aracıdır: Akın'da ve eğitimde görünmez.
- **Doğrulama:** typecheck, ilgili 21 test dosyası (153 test), `check:harita` 166/166, uçtan uca `node scripts/ilk-savas-e2e.mjs` (masaüstü ve telefonda yalnız parlayan yere dokunarak biter), build ana parça 488,65 kB / 500 (dört iş ve AKIN birleşmiş hâlde 492,21 kB). Süre: altı adım dokunma beklemesi olmadan 18 sn; "yaklaşık 3 dakika" tahmindir. `check:ses` atlandı (ilgisiz).

## SAVAS-SONU: öne çıkan kartlar ve telefonda titreşim (2026-12-24; yalnız arayüz, kural ve kayıt sürümü değişmedi)

- **Kartlar:** sonuç tablosunun üstünde en çok 3 kart, yalnız partiden. Öncelik sırası: son anda kurtaran (0 HP'deki dostu ayağa kaldıran), en büyük vuruş, en çok deviren (en az 2 düşman), en çok iyileştiren, göğüsleyen (azami canı kadar hasar alıp ayakta kalan). Gerçekleşmeyen kart çıkmaz; sıra ve eşikler `data/savas-sonu.json`.
- **Kaynak:** savaşın olay günlüğü. Kartlardaki toplamlar sonuç tablosuyla aynı hesaptan gelir.
- **Tablo düzeltmesi:** tablo ek hasarı (Eldritch Smite, Hellish Rebuke) saymıyordu, artık sayıyor.
- **Titreşim:** kritik vuruş, bir kahramanın 0 HP'ye düşmesi ve zafer. Aynı anda birden çoksa zafer, sonra düşme, sonra kritik. Düşmanın düşmesinde ve yenilgide titreşim yok. Yüklenen eski savaş titretmez.
- **Ayar:** Ayarlar ▸ Animasyon ▸ Titreşim, varsayılan açık, cihazda saklanır. Hareketi azalt açıkken ve desteklemeyen cihazda (iPhone Safari dahil) sessizce atlanır.
- **Telefonda taşma:** sonuç paneli dar ekranda önceden de iki yandan 31 px taşıyordu; ekrana sığdırıldı.
- **Doğrulama:** typecheck, ilgili 9 test dosyası (55 test) ve `setup.test.ts` (14 test), `check:harita` 166/166, uçtan uca `node scripts/savas-sonu-e2e.mjs`, build ana parça 486,81 kB / 500. `check:ses` atlandı (ilgisiz).

## TESLIM: Game Master bir düşmanı teslim olmuş sayar (2026-12-24; kural sürümü 182, kayıt sürümü 45)

- **İstek:** Game Master'a düşman üzerinde onaylı "Teslim oldu" düğmesi ve "Kalan düşmanların hepsi" seçeneği. Mekanik donmasına kullanıcı onaylı istisna; ev kuralı, SRD'de yok.
- **Teslim olan:** haritadan ve sıradan çıkar, tarafını ayakta tutmaz, yenilmiş sayılır, XP'si sayılır. Büyüleri, konsantrasyonu ve çağrıları biter. Sırası ondaysa sıra kendiliğinden geçer. Başka düşman kalmadıysa savaş kazanılır; harita hedefi varsa onun kuralı geçerli ve "düşmanı yen" hedefi teslim olanı yenilmiş sayar.
- **Kalanlar:** zemindeki yüzeyler (yağ, alev, su) ve atılmış patlama boncuğu durur; lanet ve hastalık da kurbanda kalır.
- **Kim teslim olmaz:** çağrılan yaratık tek başına teslim edilemez (sahibi teslim olunca kaybolur). Yapay zekâ bu komutu üretmez. Komut yalnız Game Master'da, odada oyuncudan gelirse reddedilir.
- **Bağışla / Esir al / Öldür:** savaş kazanılınca, hizalanma açıksa ve en az bir düşman teslim olduysa yalnız Game Master'a sorulur. Bütün teslim olanlar için tek karar. Var olan hizalanma olayları kullanılır: bağışla `merhamet`, esir al `adalet`, öldür `teslim-oldurdu`; yeni olay ya da sayı yok. Etki savaşa giren ve ölmemiş parti karakterlerine yazılır. Seçilmeden çıkılırsa hiçbir şey yazılmaz.
- **Yazıldığı yer:** karakter kaydı; odada Game Master'ın kopyası ve oradan oyuncunun cihazı. Aynı karar iki kez yazılmaz (kayıttan açılan bitmiş savaş dahil).
- **Sürümler:** yeni komutlar `surrender`, `surrender_fate`; yeni olaylar `surrendered`, `surrender_fate`. Olay biçimi değiştiği için kayıt 45; 3–44 kayıtlar aynen açılır. 181 ve altı kural sürümünde komut reddedilir. 181 numarası CUGGUL-KAYIT'a gitti (önce birleşti).
- **Doğrulama:** `src/battle` testlerinin tamamı (357 dosya, 5313 test), oda ve kayıt testleri, `check:harita` 166/166, uçtan uca `node scripts/teslim-e2e.mjs` (iki cihazlı odada Mercy iki tarafta 0 → 18), build ana parça 487,17 kB / 500. `check:ses` atlandı (ilgisiz).

## AKIN: Game Master'sız savaş zinciri (EN Onslaught) (2026-12-24; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Kullanıcı kararı:** ana menüde "Akın": 1–6 kişilik parti, üç zorluk, 5 ya da 7 savaş, son savaş boss. APK'da da açık.
- **Motor:** ikinci zincir motoru yok. Yolculuk motoruna (`src/journey/engine.ts`) koşu kipi eklendi (`JourneyRoute.kosu`): 2 kısa + 1 uzun dinlenme bütün koşu için, ödül seçimi, diriltme. Kipi kullanmayan yolculuk ve Serüven aynı.
- **Üreteç:** harita, düşman ve boss tek tohumdan (`src/journey/akin.ts`, `data/akin.json`). Art arda aynı harita gelmez, bütçe durak durak artar, boss parti seviyesine uygun canavarlardan seçilir. Kâğıt bosslar yok; düşman ekleyen ya da Game Master isteyen harita mekanikleri Akın'da kapalı.
- **Kopya:** üyeler Akın'a dinlenmiş kopyayla girer (`akin:<id>`), yalnız Aktif kadro. Aktif karakteri olmayana hazır parti (kayda yazılmaz, koşu sonunda eşya vermez). Yoldaşlar Akın'a gitmez.
- **Ölüm ve diriltme (kullanıcı):** Revivify savaşta aynen çalışır. Savaştan ölü çıkan sonraki savaşa giremez; uzun dinlenme diriltmez. İki dönüş yolu var:
  - Partide ölü varsa üç ödülden biri mutlaka Diriltme'dir (1 HP).
  - Raise Dead, Resurrection ya da True Resurrection hazırlamış ve hakkı kalmış üye savaş arasında diriltir; hak harcanır, malzeme aranmaz.
- **SRD'ye bağlı ayrıntı (Claude):** Raise Dead 1 HP, öbür ikisi tam HP ile döndürür. SRD'nin dirilene verdiği geçici D20 cezası uygulanmaz (yeni savaş kuralı istenmedi). Kazanılan savaştan baygın çıkan üye 1 HP ile ayılır.
- **Ödül:** eşya, iksir ve ek kısa dinlenme; ölü varsa iksirin yerine Diriltme. Havuzda yalnız "Savaşta çalışır" etiketli eşyalar var (370); etiketin ölçütü tek yere alındı (`src/rules/itemWorks.ts`), Dungeondex de oradan okur. Eşya, partide onu kullanabilecek biri varsa sunulur.
- **Koşu sonu:** koşu zaferle ya da yenilgiyle bitince kazanılan eşyalardan biri asıl karaktere yazılır. Odaya üye olana ve eşyayı kullanamayana yazılmaz. Koşuyu yarıda bırakmak eşya vermez. Boss yenilince henüz açılmamış bir zar teması açılır.
- **Kayıt:** koşu ve savaşı kendi yuvalarında (`rpg-battle-akin`, `rpg-battle-akin-savas`), sıradan savaş kaydını ezmez. En iyi derece zorluk ve uzunluk başına cihazda, her zaferde yazılır.
- **Savaş ekranı:** aynı ekran, `solo` kipi: Game Master araçları ve kayıt menüsü yok, düşman turu düğmesiz oynar.
- **APK:** kart `SERUVEN_AVAILABLE`'a bağlı değil; Akın modülleri Serüven ve simülasyon verisini içe aktarmaz (test denetler). `apk-e2e` artık Akın savaşını da açar.
- **Denge (`harita/belgeler/DENGE.md`):** 4 kişi, satır başına 50 koşu, kural sürümü 180. İzin verilen tek ayar turu kullanıldı, yalnız düşman bütçesi değişti. Bitirme oranı (5 savaş):
  - 5. seviye: Kolay %70, Normal **%26** (hedef %45, zor), Zor %20.
  - 9. seviye: Kolay **%90** (hedef %70, kolay), Normal %56, Zor %26. Ayardan önce %6, %0, %0'dı.
  - 7 savaş, 5. seviye: %68, %36, %6.
- **Ayar önerisi (uygulanmadı):** Normal'in boss katı 1,35 → 1,2; 9. seviye çarpanı 0,68 → 0,75.
- **Bilinen sınırlar:** yalnız savaş öncesi kurulumda yapılan işler (Find Familiar ritüeli, binmiş başlama) Akın'da yok. EN arayüzde katalog eşyasının açıklaması kısa etki özeti (güç metinleri yalnız Türkçe yazılı).
- **Doğrulama:** typecheck; ilgili testler (Akın'ın 35 testi, yolculuk, savaş ekranı, kayıt, menü, eşya, dil, APK ve modül başlatma testleri); build (ana parça 490,05 kB / 500); build:apk ve `apk-e2e`; `akin-e2e` telefon ve masaüstü; check:harita 166/166; check:ses 15/15. Tam `npm test` çalıştırılmadı.
- **Ana dalla uyum:** CUGGUL-KAYIT (kural sürümü 181) ile geçici kopyada typecheck, 187 ilgili test ve build geçti; ölçülen 300 koşunun düşman listeleri aynı.
## HARITA-HEDEF: haritalara önerilen hedef (2026-12-24; yalnız veri ve arayüz, kural ve kayıt sürümü değişmedi)

- **İstek:** gizli olmayan ve hedefi olmayan haritalara hedef. Hedef öneri olarak gelir: kurulumda "Bu haritanın hedefi" tek dokunuşla açılır, varsayılan yine düşmanları yenmek.
- **Ayrı alan:** öneri harita JSON'unda `oneriHedef` alanında durur, `goals` alanına yazılmadı. `goals` savaşta kendiliğinden işler; oraya yazılsaydı varsayılan, eski kayıtlar ve simülasyon değişirdi. Test, öneri seçilmeden kurulan savaşın durumunun aynı kaldığını denetler.
- **40 harita:** 37 v1 haritası ve yalnız v2 ızgarası olan üç harita (Ejder Mezarı, Kadim Açıklık, Büyük Mağara). Dağılım: 11 eşya getir, 11 yere ulaş, 6 seçenekli (`veya`), 6 dayan, 5 yok et, 1 düşmanları yen. Harita → hedef tablosu PR'da.
- **`protect` kullanılmadı:** korunan masum düşünce savaş hemen kaybediliyor. Taverna'da ilk denemede 10 savaşın 9'u ilk turda bitti. Yapay zekâ da korunan nesneye saldırmıyor, hedef boşa düşüyordu. Taverna "5 tur dayan, en az 2 masum kalmazsa kaybedilir" oldu.
- **Değişen iki hedef:** Buz Tapınağı'nda donmuş şelale ve Ork Kampı'nda çadırlar 3 ft ızgarada yakın dövüşle vurulamıyordu. Yerlerine dört mangal ve çalınan ganimet sandığı kondu.
- **Ulaşılabilirlik:** test her hedefi iki ızgarada ve bütün varyantlarda oyuncu komutlarıyla sınar: eşya alınıp çıkışa taşınır, nesne yok edilir, "herkes" için altı kişilik yer vardır. Test dört haritada dar yer, Demirci ve Tapınak'ta ulaşılamayan sandık, Mielikki Gölü'nde ağaçların içinde kalan çıkış buldu; üçü de düzeltildi.
- **Savaşa giren nesneler:** öneri nesne gerektiriyorsa (sandık, kitap, anahtar) yalnız öneri seçilince haritaya eklenir.
- **Zorluk (5. seviye standart parti, 2 Bandit Captain + 4 Bandit):** masumlar savaştan uzaktayken Taverna 12/12, Şehir Meydanı 12/12 parti; masumlar ortadayken 4/12 ve 7/10. Patika ve Kanyon Nehri 10/10. Diğer haritaların zorluğu ölçülmedi.
- **Doğrulama:** typecheck ve build temiz (ana parça 486,8 kB / 500 kB), ilgili testler geçti. `check:harita` 166/166 (92 v1, 74 v2). Uçtan uca `node scripts/harita-hedef-e2e.mjs` geçti. `check:ses` atlandı (ilgisiz).
## MALEK-KADEME-AYAR: dinlenmesiz zincirin 4–6. kademesi (2026-12-24; yalnız veri, kural sürümü 181 aynı)

- **İstek (kullanıcı):** 4–6. kademe %50 / 40 / 30; bir ayar turu, tutmayan yazılır; Kara ve 1–3. kademe bozulmaz.
- **Seçilen düğme:** efsanevi eylemlerin hasar çarpanı, 4. kademe 1, 5. kademe 0,3; 6. kademe 0,1 kaldı. Can eki 176'da etkisiz çıkmıştı; en yüksek büyü seviyesini değiştirmek 4. kademede daha iyi sonuç vermedi.
- **Sonuç (100 zincir):** 50 / 30 / 22 (önce 89 / 71 / 53). 4. kademe tuttu; 5. ve 6. kademe 10 ve 8 puan altta ⚠, ikinci tur yapılmadı.
- **Kara %24** (108 savaş, önce %17; kabul 15–25): ayarı aynı, varan parti daha kalabalık. 1–3. kademe 100 / 100 / 98, aynı.
- Kurulum oyunda değil; zincir oyuna bağlanırken uygulanacak.
- **Doğrulama:** typecheck, `src/sim/kademe.test.ts` (6), build (486,91 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## YZ-HIZ: yapay zekâ karar süresi (2026-12-24; kararlar birebir aynı, kural sürümü (181) ve kayıt sürümü (44) değişmedi)

- **Sonuç (180'de ölçüldü):** yedi Mahşer bossu (Cebin, Atalet, Armağan, Mahir, Haris, Candan, Hodbin) ve Kara Malek sınırda (telefon tahmini ortalama 250, en uzun 1500 ms). Altın'ın ortalaması sınırda (196), tek en uzun kararı üstünde (1687). **Kızıl (548 / 3409) ve Ak (361 / 2164) sınırın üstünde kaldı ⚠.** Derlenmiş paket, ısıtmalı; önce/sonra tablosu `harita/belgeler/DENGE.md` YZ-HIZ.
- **Durulan yer (kullanıcı kuralı: karar değişecekse dur):** Kızıl ve Ak karar değiştirmeden inmiyor. Seçenekler:
  - (a) Kararı oyuncu beklerken değil önceden hesaplamak (önceki animasyon sürerken ya da Web Worker'da). Karar aynı kalır, süre kısalmaz ama ekran donmaz. **Öneri bu.**
  - (b) Malek'e de Mahşer bosslarındaki kısa önizlemeyi vermek. Karar değişir: yeni kural sürümü ve Malek dengesinin yeniden ölçümü gerekir. Kazancı ölçülmedi.
  - (c) Malek'in denediği yer ve yüksek yuva adayını azaltmak. Karar değişir, (b) ile aynı bedel. Kazancı ölçülmedi.
  - (d) Malek için sınırı yükseltmek.
- **Ne yapıldı:**
  - Denemeler yanıt belli olunca biter: yapay zekâ "yapılabilir mi, dost vuruyor mu" diye sorarken motor artık hasarı, tepkileri ve komut sonunu hesaplamaz (`src/battle/yzSuzgec.ts`; yalnız yapay zekâ kurar, oyuncu komutunda yok).
  - İlk tur büyü seçimi: iyimser hâliyle bile en iyiyi geçemeyen aday tam önizlenmez (`ai/evaluate.ts` `enIyiler`).
  - Yer taraması: büyücünün yerinden bağımsız retler ve alanlar bir kez hesaplanır; eşiği geçen ilk yerde durulur; uçanın ulaşamayacağı yer için bütün harita aranmaz (Deva'nın tek kararı 2371 → ≈175 ms, bu makinede).
  - Soğuk başlangıç: savaş ekranı açılınca karar kodu boş anlarda bir kez çalıştırılır (`src/ui/yzIsitma.ts`; en uzun adımı bu makinede ≈30–45 ms).
- **⚠ Varsayım:** aday budama bir üst sınır tahminine dayanır (pay 1,25 kat + 2 puan, `data/yapay-zeka.json` `yzHiz`). Matematiksel kanıtı yok; yeni bir etki ya da tepki eklenince `src/battle/yzHiz.test.ts` kısayollu ve kısayolsuz kararı karşılaştırır.
- **Birleştirmeden önceki geniş denetim bu tahminde üç açık buldu.** İlk ölçümdeki 5581 kararda görünmemişlerdi; ikisi kararı gerçekten değiştiriyordu. Üçü de düzeltildi ve kalıcı testte:
  - Hedefin kurtarması yalnız ek zarla (Bless, Bardic Inspiration) tutuyorsa: Berserker itmeyi eliyordu.
  - Karşı taraf çalıştırmada saldırıyorsa (fırsat saldırısı): yaralı Troll hücumu eliyordu.
  - Kritik hedefi öldürünce itme olmuyor, düşük zarda itilen hedef yanındakine çarpıyor: sınır aşıldı, karar değişmedi.
- **Kararların aynılığı (düzeltmelerden sonra, 181'de):** 353 savaşta 46.666 karar kısayollu ve kısayolsuz aynı, sınır hiç aşılmadı (90'ı Cuggul'lu). 11 boss ve 3 senaryonun savaş imzası ana dalla aynı; 5563 kaydedilmiş karar 180'de aynıydı.
- **Haris'in dört eşyasıyla süresi** (180, resmi araç, ortalama / en uzun): ana dalda 283 / 993, bu işle 219 / 719.
- **Kapsam dışı, düzeltilmedi:** büyü seviyesine bağışık boss (Kara Malek) hasar almadığı büyüye karşı Hellish Rebuke kullanıyor. `spellImmuneFilter` hasarı sonradan siliyor, tepki kalıyor. Ayrı iş.
- **Doğrulama:** typecheck; ilgili testler (`src/battle`, `src/rules`, `src/map`, `src/sim`, `src/ui`, `src/screens`, `src/room`, `src/app`, `src/content`, `src/data`) yeşil (180'de 815 dosya, 8786 test; 181 gelince motor, oda, veri ve Dungeondex testleri yeniden); build (ana parça 486,82 kB / 500; ana dalda da aynı); check:harita 166/166. check:ses atlandı (ilgisiz).
## CUGGUL-KAYIT: 36 savaşabilir Cuggul, saldırmayan davranış (2026-12-24; kural sürümü 181, kayıt sürümü 44 aynı)

- **Kayıtlar (kullanıcı kararı):** 9 kabile × 4 hâl; Filiz CR 1, Yetişkin 4, Yaşlı 9, Ulu 15. Yaşlı 1, Ulu 2 Legendary Resistance; yalnız Ulu'nun efsanevi eylemi var. Hepsi Poison ve Poisoned bağışık, Tremorsense'li. Nur da kayıtlı; eski "Nur'un kaydı yok" kararı ve SRD tabanlı 32 kayıtlık öneri düştü.
- **Davranış (kullanıcı kararı):** saldırmaz, 30 ft içindeki düşmandan uzaklaşır; hasar alınca ya da sıkışınca ağındaki kabiledaşlarıyla birlikte savunmaya geçer. Kural yapay zekânındır; elle oynatan Game Master'ı zorlamaz.
- **Benim seçimlerim ⚠:** ağ 30 ft'lik halkalarla zincirlenir; uyanan ağ yeniden sakinleşmez; tek vuruşta düşen Cuggul da ağını uyandırır; sakinken fırsat saldırısı ve efsanevi eylem yok; kabilelerin spor etkileri. Tam liste `harita/belgeler/CUGGUL-KAYIT.md`.
- **Kök Cuggulu (kullanıcı kararı):** uzaklaşmaz, yerini tutar. 15 ft'ine giren düşmana yerinden saldırır; düşman çıkınca kovalamaz, bırakır. Benim seçimlerim ⚠: çıkana fırsat saldırısı yok, ağa katılmaz, uzaktan vurulunca da yerinde kalır.
- **Sürüm 181:** 177–180 bu iş sürerken başka işlere gitti. Cuggul bulunmayan savaş 180 ile aynı (dört senaryo, iki ızgara).
- **Ölçüm (ayar yok, `harita/belgeler/DENGE.md`):** yetişkin üçlüsü %91–100, ulu %84–100 parti galibiyeti. Ulu Nur %12: neden Beyaz Şehir Kapısı haritası, aynı kayıt Çöl'de %97.
- **⚠ Açık konu (`DENGE.md`; kullanıcı kararıyla şimdi düzeltilmedi):** Mezar Labirenti'nde partinin yapay zekâsı bekleyen düşmana yetişemiyor, iki yol arasında gidip geliyor. Cuggul kuralından değil.
- **Üretici düzeltmesi:** `npm run dd-gorsel` canavarları iki kez sayıyor ve Dungeondex'te gizli iki varyantı ekliyordu; kimlik artık tekil.
- **Doğrulama:** typecheck, dokunulan alanların testleri (583), build (ana parça 486,91 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.
## FUZYON-KOSULLU-HASAR: üç füzyon kartında koşullu hasar yazar (2026-12-24; yalnız metin, kural ve kayıt sürümü değişmedi)

- **Eksik:** motor bu üç saldırıda koşul tutunca hasar zarını değiştiriyordu, kartın hasar satırı yazmıyordu: Sky Jackal Beak (hedef Bloodied ise 1d8 + 2), Reachhorse Ram (20+ ft hücumda 2d8 + 2), Hornfang Ram (20+ ft hücumda 1d4).
- **Düzeltme:** `scripts/fuzyon-canavarlar.ts` koşullu hasarı (`riders.replace`) TR ve EN açıklamaya ve kaydın `damage` metnine yazar. Zar motorun okuduğu kayıttan gelir, metinde elle sayı yok. Metni olmayan yeni koşulda üretici uyarır, test kırmızı yanar (`src/battle/fuzyonGostermelik.test.ts`).
- **Veri:** yalnız 9 metin satırı değişti; diğer füzyonların hücum eki kartta zaten yazıyordu.
- **Doğrulama:** typecheck, ilgili 12 test dosyası (125 test), build (ana parça 486,82 kB / 500); üç kart tarayıcıda TR ve EN açıldı. `check:harita` ve `check:ses` atlandı (ilgisiz).

## ATALET-AYAR: Atalet'in can eki −165 → −25 (2026-12-24; yalnız ayar, kural ve kayıt sürümü değişmedi)

- **Neden:** 178'de üst üste biriken buz duvarı düzeldi, bitmeyen savaş 14'ten 1'e indi, ama parti hâlâ %24 kazanıyordu (hedef %5–15).
- **Ayar:** kullanıcı kararıyla yalnız can eki, en çok iki deneme. −100 ile %18, −25 ile **%10**; veride −25 kaldı (`data/kagit-dusmanlar.json`). Seviye (11) ve refakatçiler aynı.
- **Ölçüm** (`harita/belgeler/DENGE.md`): 100 savaş, Normal, kural sürümü 178. 179'da tekrarlanan 30 savaş birebir aynı.
- **Doğrulama:** typecheck ve build temiz; Mahşer, kâğıt boss ve sürüm testleri geçti. `check:harita` ve `check:ses` atlandı (ilgisiz).
- **Ölçülmeyen:** Kolay satırı ve karar süresi.

## HARIS-ESYA: Haris'in dört eşyası ve Use Magic Device (2026-12-24; kural sürümü 180, kayıt sürümü 44 aynı)

- **Kullanıcı kararı:** Haris dört eşya takar ve dördüne de uyumludur: Gambler's Edge Ring, Shadowstep Cloak, Helm of Teleportation, Stone of Good Luck. Yapay zekâ dördünü de savaşta kullanır.
- **Dört uyum hakkı (SRD 5.2.1 "Use Magic Device", Thief 13):** yalnız Hırsız 13+; çoklu sınıfta Rogue seviyesi sayılır. Oyuncular dahil: oluşturucu ve savaş aynı sayıyı okur (`maxAttuned`). 179 ve altında kurulan savaşçıda sınır 3.
- **Yük koruma zarı:** yük harcayan her eşya gücünde 1d6, 6 gelirse yük harcanmaz. Eskiden yalnız eşyadan yapılan büyüde atılıyordu; eşya güçleri, isabet ve tepkiyle harcanan yükler dışarıda kalıyordu.
  - "Yük" sayılan: SRD metninde "charge", katalog metninde "yük" harcayan güçler. Günde bir güç, tüketilebilir ve depo yük sayılmaz. Liste betikle üretilir (`data/yuk-koruma.json`: 49 eşya büyüsü, 130 eşya gücü), test denetler.
  - Özelliğin üçüncü maddesi (Scrolls) savaş dışı kalır.
- **Shadowstep Cloak, Gölge Adımı (hata düzeltmesi):** varış altıgeninin loş olması denetlenmiyordu; gündüz de ışınlamadan yükü harcayıp sonraki saldırıya avantaj veriyordu. Artık yalnız loştan loşa açılır, parlak ışıkta reddedilir ve yük gitmez. Bütün taşıyanlarda geçerli.
- **Yapay zekâ (yalnız canavar tabanlı, eşyayla ışınlanan boss; bugün yalnız Haris):**
  - Vuruş yeri: uzun menzilin ya da bitişik düşmanın dezavantajı yüzüğün avantajını söndürüyorsa vuruşun iyi olduğu yere yürür; yürüyüş yetmiyorsa ışınlanır.
  - Kaçış: eylemi bitince kıstırılmışsa ya da ağır yaralıysa ışınlanıp uzaklaşır. Önce pelerin (kısa dinlenmede dolar), sonra miğfer. Ölüm Perdesi'yle görünmezken büyü yapmaz; Misty Step görünmezliği bitirirdi.
  - Steady Aim vuruşu avantajlı yapmayacaksa atlanır; boşa bonus eylem ve hareket harcıyordu.
- **Yüzüğün bedeli:** bütün kurtarmalara dezavantaj, Pit Fiend'in Magic Resistance avantajını götürür. Taşın +1'i her kurtarmada işler.
- **Yaklaşıklama (değişmedi):** SRD'de miğfer Teleport büyüsünü yapar; oyunda karşılığı Misty Step.
- **Can eki −130 → −200 (kullanıcının verdiği sınır):** dört eşyayla parti 100 savaşta %3 kazandı, −200 ile %8 (hedef %5–15). Haris 137 canla başlar.
- **Kullanım, 100 savaş (−200):** yüzük 100 savaşta 535 saldırı, pelerinin Ölüm Perdesi 98 savaşta 367, taş 48 savaşta 118 kurtarma (49'unu başarıya çevirdi), miğfer 12 savaşta 12 Misty Step. Gölge Adımı 0: ölçüm haritası gündüz, her yer parlak. Gece haritasında 15 savaşta 3 kez ışınladı.
- **Karar süresi:** telefon tahmini ortalama 214 → 331 ms (sınır 250, aşıyor), en uzun 957 → 1244 (sınır 1500). Yer kararı, kazanç eşiği hiçbir yerde geçilemeyecekse aramayı atlar; kararlar aynı (20 savaş birebir). Daha fazla hızlandırma ayrı iş.
- **Sürüm:** 178 ve 179'u ITME-DUVAR/KONS-YENIDEN ve YOLDAS-SAVAS aldı, bu iş 180. 179 imzaları (4 senaryo, 5 ft ve 3 ft) aynı; Gazab, Fettan ve Rafet kadroları birer savaşta değişmedi.
- **Yan düzeltmeler:** `tabanTarama.test.ts` ana dalda kırmızıydı (YOLDAS-SAVAS'ın yeni `monsterId` okuması listede yoktu), kaydı eklendi. MAHSER-YOL-A doğrulama turunun ilgili test sayısı 47 değil 44 dosyaydı, düzeltildi. Boss kâğıdı artık SRD sihirli eşyası da takabilir (`bossKarakter.test.ts`).
- **Doğrulama:** typecheck, ilgili 317 test dosyası (3395 test, 1 atlandı; atlanan bu işten önce de atlanıyordu), son düzenlemeden sonra 8 dosya (159 test), build (ana parça 486,82 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## GECMIS-SON: Zanaatkâr, Esnaf, Sanatkâr, Münzevi ve Bilge → Âlim (2026-12-24; yalnız veri ve metin, kural ve kayıt sürümü değişmedi)

- **Âlim (kullanıcı):** Sage geçmişinin yalnız TR görünen adı değişti; kimlik `sage` ve EN ad aynı. Bu dosyadaki eski kayıtlar ("Bilge", "Atalet Bilge") yazıldığı günkü adla kalır.
- **Dört yeni geçmiş (kullanıcı; 15–18. geçmiş, özgün, kıtasız):** Zanaatkâr / Artisan (`zanaatkar`), Esnaf / Shopkeeper (`esnaf`), Sanatkâr / Artist (`sanatkar`), Münzevi / Hermit (`munzevi`).
  Yetenek, feat, beceri ve aletler kullanıcının verdiği gibi; açıklama metinleri Claude'un.
- **Tüccar, Esnaf, Zanaatkâr ayrımı:** Zanaatkâr malı yapar, Esnaf dükkânında alıp satar, Tüccar kervanla taşır. Yeni iki metin bunu ilk cümlede söyler; Tüccar'ın metni aynı.
- **Bard listesi (SRD'den sapma; kullanıcı):** SRD 5.2.1 Magic Initiate yalnız Cleric, Druid ve Wizard listesini tanır. Sanatkâr Bard listesini verir: kaynak `magic-initiate-bard`, varsayılan yetenek CHA.
  Seviye yuvası, Human Versatile ve Lessons of the First Ones seçiminde Bard yok (`MI_LISTS` aynı). Feat kartına bir cümle not eklendi (TR + EN).
- **Hizalanma satırları (Claude önerdi, kullanıcı 2026-12-24'te onayladı):** sıra yönetim, toplumsal, aidiyet, hukuk | tevazu, cömertlik, sevgi, merhamet, gayret, itidal, iffet, cesaret.
  - Zanaatkâr 5, 25, 10, 20 | −10, 0, 0, 0, 32, 5, 0, 0
  - Esnaf 10, 15, 25, 10 | 0, −15, 10, 0, 20, 0, 0, −10
  - Sanatkâr −25, −30, −15, −5 | −20, 5, 20, 5, 15, −5, −10, 5
  - Münzevi −15, 10, −40, 5 | 20, 0, 0, 5, 10, 30, 20, 0
- **Öneri aynı:** oluşturucunun önerdiği geçmişler dört SRD geçmişi; yeniler eklenmedi (Yetim'deki gibi).
- **Dağılım (93.366 kombinasyon, ×0,7; yalnız rapor):** True Neutral %26,1 → %25,8; en az bir ekseni ±100 başlayan %5,4 aynı. Dokuz etiketin hepsi görülüyor (en az Lawful Evil, %0,9).
- **Doğrulama:** typecheck, ilgili 77 test dosyası (917 test) ve build geçti; oluşturucu tarayıcıda açıldı (18 geçmiş, Sanatkâr'da Bard seçici, sayfa hatası yok). `check:harita` ve `check:ses` atlandı (ilgisiz).
  Tam `npm test` çalıştırılmadı.
  KADRO-YEDEK, 178 ve YOLDAS-SAVAS (179) eşitlemesinden sonra typecheck, build (ana parça 486,37 kB) ve ilgili 70 test dosyası (733 test) yeniden geçti.

## YOLDAS-SAVAS: karakterin yoldaşı savaşa girer (2026-12-24; kural sürümü 179, kayıt ve oda protokolü sürümü değişmedi)

- **Kimler** (kullanıcı kararı): bütün hayvanlar (90 SRD Beast), bütün füzyonlar (50: 46 füzyon hayvan ve seçicide Füzyon sayılan 4 yeni yaratık), taş ejderhaların beş hattı dört evresiyle (20) ve yalnız dost iki
  Dragon of Hexonia. Canavar verisi aynı, denge ayarı yok.
- **Sahiplik karakterin kaydında**, sayı sınırı yok; savaşa karakter başına bir yoldaş gider. Odadayken yalnız Game Master verir, alır ve geri getirir; oyuncu adını ve hangisinin geleceğini seçebilir.
- **Ayrı savaşçı, çağrı değil:** kendi inisiyatifi var, 6 kişilik sınıra sayılmaz, sahibinin oyuncusu yönetir. 0 HP'de karakter gibi ölüm kurtarması atar ve ayaktayken tarafını yenilmekten korur (Claude'un yorumu).
- **Savaşlar arası:** can, Exhaustion ve azalan günlük haklar kalır. Uzun dinlenme doldurur; kısa dinlenme can vermez, canavar verisinde Hit Dice yok. 0 HP'li yoldaş dinlenmeden savaşa girmez.
- **Ölüm:** yoldaş kendi listesinde Ölü olur, neyin öldürdüğü yazar. Savaşta Revivify gibi büyülerle, savaş dışında "Geri getir" ile (1 HP) döner.
- **Yoldaş güçleri yalnız yoldaşken** (`gemYoldas.ts` verisi): Gamma savaş başında partiye geçici can; Alfa savaş boyunca su soluma, yüzme ve suda avantaj (ejderha düşse de sürer); Omega ayaktayken 30 ft içinde partiye zorlu
  arazi yok ve gizli nesnelerde pasif Algı +5; Sigma kazanılan savaşın sonunda iyileştirme (0 HP'dekini kaldırır, ölüyü diriltmez); Delta dinlenmede Exhaustion'ı bir fazla azaltır. Barış etkileri bağlanmadı (Serüven işi).
- **Güçlü yoldaş uyarısı:** CR, sahibinin seviyesinin yarısını aşınca (Claude'un eşiği, `data/yoldas.json`). Yalnız Game Master ekranında, savaşı engellemez.
- **Kapsam dışı:** Serüven ve Yolculuk savaşlarına yoldaş gitmez; oranın partisi kendi kaydından kurulur. 16 isimli Serüven hayvanı da bu işte yok.
- **Ek düzeltme (önceden vardı):** yerel ağda oda onayı lobi ekranı hazır olmadan gelirse oyuncunun oturum anahtarı kaydedilmiyor, sayfa yenilenince oda onu geri almıyordu. Uçtan uca denemede çıktı.
- **Regresyon:** yoldaşsız Çöl, Kale, Mağara, Orman savaşlarında 179 = 178 (5 ft ve 3 ft). 178'i aynı gün birleşen KONS-YENIDEN + ITME-DUVAR aldı, bu iş 179 oldu.
- **Doğrulama:** eşitleme sonrası typecheck ve build temiz (ana parça 482,95 kB / 500), ilgili 210 test dosyası ve regresyon. Eşitlemeden önce `scripts/yoldas-e2e.mjs`, `kadro-e2e.mjs`, `hizalanma-duzenle-e2e.mjs`,
  `check:harita` 166/166. `check:ses` atlandı (ilgisiz); tam `npm test` çalıştırılmadı.

## KONS-YENIDEN: aynı konsantrasyon büyüsü yeniden yapılınca eskisi biter (2026-12-24; kural sürümü 178, kayıt sürümü 44 aynı)

- **Hata:** konsantrasyon bağı yalnız büyünün adına bakıyordu. Aynı büyü yeniden yapılınca ad değişmediği için eski alan kalıyordu; Ice Devil'ın buz duvarları üst üste birikiyordu.
- **Kural (SRD 5.2.1 s. 179):** konsantrasyon isteyen yeni bir büyüye başlandığı anda önceki biter. 178'den itibaren aynı büyüde de eski alan, süren etkiler ve çağrılar yeni büyü başlarken kalkar.
- **Kapsam (Claude):** yalnız alan istenmişti; etkiler ve çağrılar aynı nedenden kaldığı için onlar da bitiyor. Örneğin Flaming Sphere yeniden yapılınca eski küre yeri dolu saydırmıyor.
- **Öncekini bitirmeyenler:** konsantrasyonsuz paket yapımı ve büyüyü saklama. Saklı büyü salınınca eski alan yine kalkar.
- **Test:** alan kuran bütün konsantrasyon büyüleri veriden gelir ve iki kez yapılır; sonuç, arada konsantrasyonu bitirip yapmakla aynı olmalı. Yeni eklenen büyü kendiliğinden denenir. Ice Devil'ın Ice Wall yeteneği ayrıca denenir (`src/battle/konsYeniden178.test.ts`).
- **Ölçüm** (`harita/belgeler/DENGE.md`, 100 savaş, ayar yok): Atalet'te bitmeyen savaş 14 → 1, parti galibiyeti %23 → %24; hedef %5–15, ayar bekliyor. Fettan %12, 177 ile aynı.

## ITME-DUVAR: Shove ve Grapple aradaki duvarı denetler (2026-12-24; kural sürümü 178, kayıt sürümü 44 aynı)

- **Hata:** 3 ft ızgarada gövdeler birkaç altıgen kapladığı için aralarından büyü duvarı geçebiliyor. Yakın dövüş saldırısı reddedilirken itme, yere düşürme ve yakalama geçiyordu.
- **Karar:** itme ve yakalama, yakın dövüş saldırısıyla aynı ölçüyü kullanır: arada tam siper ya da büyü duvarı varsa reddedilir ("… itilemez / yakalanamaz: arada … var."). Ortak yardımcı `cover.ts` `barrierBetween`, tek kapı `forced.ts` `duvarArada`. Yakalama kullanıcı isteğiyle aynı sürüme eklendi (2026-12-24).
- **Test** (`src/battle/itmeDuvar178.test.ts`): değen bütün konumlarda, büyü duvarı ve zemin duvarıyla, vuruş, itme ve yakalama aynı kararı verir. Yapay zekâ Grapple komutunu kullanmadığı için denge ölçümü değişmez.
- **Sürüm:** KONS-YENIDEN ile tek sabit, `src/battle/s178Surum.ts`. 177 ve altı aynen; Çöl, Kale, Mağara, Orman'da 178 = 177 (5 ft ve 3 ft).

## SES-ISINMA: check:ses'te ısınma sayfası (2026-12-24; yalnız kontrol betiği)

- `check:harita` gibi önce sayılmayan bir ısınma sayfası açılır, ilk sayfa açılışlarının sınırı 90 sn'dir. Ses kontrollerinin kendi süreleri değişmedi. Önbellek silinmiş hâlde 15/15, 84 sn.

**Doğrulama (üç iş):** typecheck ve build temiz (ana parça 477,53 kB / 500); ilgili 201 dosya, 3844 test; regresyon ve sürüm testleri 9 dosya, 99 test; yakalama eki ve #234 eşitlemesinden sonra 74 dosya, 1203 test; `check:ses` 15/15; `check:harita` atlandı (ilgisiz).

## KADRO-YEDEK: karakter kadrosu Aktif / Yedek / Ölü (2026-12-24; kural, kayıt ve oda protokolü sürümü değişmedi)

- **Sınır** (kullanıcı kararı): Aktif en çok 6, toplam kayıt en çok 30. Yedek ve Ölü 6'ya sayılmaz. Kadro doluyken oluşturulan ya da içe aktarılan karakter Yedek'e yazılır.
- **Tek ölüm kaynağı** kâğıttaki `dead`; Yedek ayrı bir işaret. İşareti olmayan eski kayıt Aktif, ölü olan eski kayıt Ölü sekmesinde ("nasıl öldüğü bilinmiyor").
- **Ölüm kaydı:** savaş günlüğünden tarih, harita, tur, öldüren ve kullandığı eylem. Moral ölümü ve Serüven/Yolculuk ölümü ayrı yazılır. Ölü kâğıt salt okunur: düzenleme, not ve dinlenme yok; silme onaylı.
- **Geri dönüş** her yoldan Yedek'e. "Geri getir" 1 HP verir (SRD'nin en küçük diriltmesi; Moral kuralı kapsamındaysa Moral 1). Eski "Diriltildi say" düğmesi karakteri tam dinlenmiş sayıyordu, kalktı.
- **Savaş kilidi:** bitmemiş kayıtlı savaş varken durum değişmez. Kayıtlı savaşı artık oynamayacak oyuncu kilitli kalmasın diye listede onaylı "Kayıtlı savaşı bırak" var.
- **Odada** yalnız Game Master (kurulumda "Kadro" katı); kilit Alignment ile aynı üyeliğe bağlı. Oda son durumu kendi defterinde tutar: başka odada diriltilen karakter ilk odada Ölü kalır.
- **Aktif taşarsa** (Game Master odada yedinciyi kadroya aldı): yeni Aktif olan kalır, oyuncunun listesinin sonundaki odasız Aktif karakter Yedek'e geçer ve bildirilir. Odadaki karaktere dokunulmaz.
- **Partiye yalnız Aktif girer** (Hızlı savaş, oda, Yolculuk, Serüven). Oyuncu Yedek ya da Ölü karakterini de odaya gönderebilir; Game Master oradan yönetir. Yedek düzenlenir ve dinlenir; "Herkes dinlensin" yalnız Aktif.
- **Serüven ve Yolculuk'tan** kadroya yalnız ölüm ve diriliş geçer; HP, seviye ve eşya bugünkü gibi yolculuk kaydında kalır.
- **Ek:** metin tablosunda adı olmayan dört haritaya (Çöl, Ejder Mezarı, Kadim Açıklık, Büyük Mağara) iki dilde ad ve kısa açıklama yazıldı; ölüm satırı ve seçici kullanıyor.
- Test güncellemesi: `ck1.test.tsx` içe aktarmanın 6 kayıtta dolmasını bekliyordu; istenen sınır 30.
- **Doğrulama:** typecheck ve build temiz (ana parça 477,53 kB); dokunulan ve ilgili 494 test, `scripts/kadro-e2e.mjs`, `check:harita` 166/166. `check:ses` atlandı (ilgisiz); tam `npm test` çalıştırılmadı.

## OZGUR-UYE: ayakta ve özgür üyesi kalmayan taraf yenilir (2026-12-23; kural sürümü 177, kayıt sürümü 44 aynı)

- **Kullanıcı kararı değişti:** TARAF-KILIDI'nin (175) ek kurtarması kalktı, savaş biter. Gerekçe: büyülenen son üye kurtaramadığı her tur hasar alacaktı; karşı taraf ona saldırmıyor ve savaş yalnız uzuyor.
- **Kural (ev kuralı, SRD'de yok):** karşı tarafın yönettiği üye asıl tarafını ayakta tutmaz. Ayakta ve özgür üyesi kalmayan taraf o anda yenilir. Hedefli savaşlarda hedeflerin önceliği aynı (`winnerOf`).
- **Kapsam:** taraf değiştiren bütün yönetim etkileri: Dominate Beast/Person/Monster, Charm Person, Aboleth Dominate Mind, paket `kontrolEt`, zihin atlama. Ele geçirme kendi kuralında; Old Friend kılığı yönetim değil. Yöneten düşerse üye yeniden özgürdür.
- **Mora:** partinin son özgür üyesine atlayınca savaşı yine o anda kazanır (174'teki gibi).
- **Neden satırı:** günlükte ve sonuç ekranında "Ayakta özgür üye kalmadı" / "No free member left standing". Son durumdan hesaplanır (`ozgurUyesizBitti`); yeni olay alanı yok, kayıt sürümü bu yüzden aynı.
- **Savaş sonu yazımı (sürümsüz hata düzeltmesi; Claude):** savaş, karakter karşı tarafın yönetimindeyken bitince canı ve kaynakları kâğıda yazılmıyordu; büyülenmiş düşmanın XP'si de sayılmıyordu. Artık asıl taraf ve asıl sahip okunur (`applyBattleResult`, `battleEnemyXp`, sonuç tablosu, Serüven kapı/çıkış ve keşif yürüyüşü).
- **Sürüm:** 175–176 savaşları 175 kuralıyla, 174 ve altı eskisi gibi. SANCTUARY-HASARLI ile aynı sürüm, tek sabit `src/battle/s177Surum.ts`.
- **Ölçüm** (`harita/belgeler/DENGE.md`): sıradan savaşta 177 ↔ 175, 60 savaşın 60'ı aynı. Mora, 30 savaş: parti galibiyeti 17, ortalama tur 10,3 (174 ile aynı).
- **Doğrulama:** typecheck ve build temiz; `src` testleri (sim dışı) 698 dosya, 8033 geçti, 1 atlandı; `src/sim` 106 dosya geçti, 2 atlandı (ikisi de #220/#227 eşitlemesinden önce). Eşitleme sonrası ilgili 209 dosya, 1880 test; `check:harita` 166/166; `check:ses` atlandı (ilgisiz). Yönetilen son düşman ayaktayken savaşın sürdüğünü varsayan üç test yeni karara göre güncellendi (`b3`, `k18h1`, `p9`).

## SANCTUARY-HASARLI: SRD Sanctuary yalnız saldırıyı ve hasarlı büyüyü durdurur (2026-12-23; kural sürümü 177, kayıt sürümü 44 aynı)

- **SRD 5.2.1 Sanctuary:** "with an attack roll or a damaging spell". Oyunda Hold Person, Command, Bane gibi hasarsız hedefli büyüler de korumaya takılıyordu; artık takılmıyor.
- **Fark veride:** büyünün `effect.sanctuaryHasarli` bayrağı süren etkiye `sanctuary.yalnizHasarli` olarak yazılır. Bayrağı yalnız SRD büyüsü taşır; onu yapan canavar da aynı kaydı kullanır.
- **Fettan'ın Taçlı Dokunulmazlık'ı aynen:** paket ilkeli `saldirmadanSave` bayraksızdır, zararlı her hedefli büyüyü sormaya devam eder. Testte 174 ile olayları birebir aynı.
- **Hasarlı sayılanlar (Claude'un ölçütü, `hasarliBuyu`):** büyü hedefe kendisi hasar verebiliyorsa. Phantasmal Force (her tur 2d8) hasarlıdır. Bestow Curse ve Ray of Enfeeblement hasarlı değil: kendileri hasar vermez.
- **Power Word Kill:** 12d12 hasar verdiği için SRD Sanctuary artık onu da sorar; 176'ya dek hiç sorulmuyordu. Taçlı Dokunulmazlık'ta sorulmamaya devam eder.
- **Kurtarmayı bu tur kaçırmış saldıran** aynı korunana hasarsız büyü yapabilir.
- **Sürüm numarası:** 176 Malek işine ayrılmış, bu yüzden 177. 176 ve altı aynen; Çöl, Kale, Mağara, Orman'da 160–175 imzaları (5 ft ve 3 ft, 128 imza) altınla aynı.
- **Ölçüm:** sıradan 60 savaşın 60'ı 175 ile aynı; Fettan 30 savaşta fark yok (parti 10, bitmeyen 0).

## HIZALANMA-DUZENLE: Alignment kilidi oda üyeliğine bağlı (2026-12-24; oda protokolü 7 → 8, kural ve kayıt sürümü değişmedi)

- **Kilit bağlantıya değil üyeliğe bağlı** (kullanıcı kararı): karakter odaya gönderilince üye olur, oyuncu Alignment'ı değiştiremez. Bağlantıyı kesmek, uygulamayı kapatmak, "Geri al", odanın kapanması kilidi
  açmaz. "Odadan ayrıl" düğmesi üyelikten çıkarmadığı için adı "Bağlantıyı kes" oldu.
- **Yalnız Game Master açar:** üye satırında ve odada olmayan üyeler listesinde (oda kapalıyken de) onaylı "Odadan at". Planda oda kapanması da kilidi açıyordu; kullanıcı kaldırdı. Aktarıcı kapanan odaları hatırlamaz.
- **Kopuk oyuncu** atıldığını o odaya sonraki bağlantısında öğrenir. Liste kampanya kaydında, kampanyasız odada oda kaydında durur; oda yeniden açılınca da geçerli. Oyuncu yeniden katılabilir, karakterini gönderince yine kilitlenir.
- **"Kampanyayı sil" → "Kampanyayı bitir":** önce herkes atılır, sonra kampanya silinir; atılanlar listesi oda kaydına geçer. Oda silinirse kilitli kalacak karakterler onayda adıyla yazılır.
- **Host denetler:** üyenin gönderdiği kâğıtta Alignment ve üyelik odadakinden alınır; yalnız alt sınıf değişiminin kural güncellemesi ve dinlenme sayaçları geçer.
- **Düzenleme:** odasız kayıtlı karakter (eski ±50 kayıtları dahil) on iki ekseni oluşturmadaki kaydırıcılar, kare seçici ve "Öneriye dön" ile değiştirir; "Kayıtlı değere dön" eklendi. Günlük silinmez, kayıt başına tek "elle düzenlendi"
  satırı düşer. Moral ödülü, vicdan ve savrulma işlemez; eşik kovaları yeniden kurulur, sonraki olay bu geçişten ödül doğurmaz. Arınmış karakterde erdem eksenleri 0'ın altına inmez.
- **Game Master** oda kopyasını sihirbazda ve panelde her zaman düzenler. Başka odanın üyesi olan karakter, o odanın kaydı olmayan cihazın Game Master panelinde kilitli.
- **Kopya olarak içe aktarılan** (yeni kimlikli) karakter üye değildir.
- **Birden çok oda** (kullanıcı kararı, 2026-12-24): karakterde oda üyelikleri listesi durur. Herhangi birine üyeyken Alignment kilitli, kilitli ekran bütün odaları yazar. "Odadan at" yalnız o odanın üyeliğini siler;
  liste boşalınca kilit açılır, oyuncunun kendi açtığı odadan atılması ilk odanın kilidini açmaz. Eski tek üyelik kaydı listeye döner. Oda kopyasında yalnız o odanın üyeliği bulunur.
- **Odanın kendi değeri:** Game Master'ın üyelik listesi karakterin o odadaki son Alignment'ını tutar. Oyuncu kendi odasında Game Master olarak değeri değiştirse de ilk odaya dönünce (oda kapanıp açılmış, karakter geri
  çekilmiş olsa da) o odanın değeri geçerli. Oyuncunun cihazında son bağlandığı odanın değeri görünür.
- Test güncellemesi: `hizalanmaSerbest.test.tsx` "kayıtlı karakterde kaydırıcı yok" bekliyordu; istenen davranış tersi.

## MAHSER-YOL-A doğrulama turu: 16 kadro 174'te yeniden ölçüldü (2026-12-24; yalnız ayar ve ölçüm, kural ve kayıt sürümü aynı)

- **Neden:** ayarlar 170 ve 173'te yapılmıştı; Sanctuary düzeltmesi (174) Fettan'ı %33'e çıkardı. 16 kadronun hepsi 100'er savaşla aynı sürümde ölçüldü (tek tablo `harita/belgeler/DENGE.md`).
- **Ayarı değişenler:** Fettan −125 can; Atalet −165; Duru −115; Armağan −165; Rafet −200 can, taban hasarı −14, tek efsanevi hak ve yalnız Radiant Teleport (Kör Eden Bakış savaşı kilitliyordu).
- **Sonuç:** 13 kadro hedefte, Hodbin %4 (kullanıcının kabulü). Yavuz %3, en zor melek. Duru %33, 2 puan altta; ayar hakkı bitti, bırakıldı.
- **Atalet ayar bekliyor (%23, 17 bitmeyen):** neden kadro değil, motor. Ice Devil Wall of Ice'ı yeniden kurunca eski duvar kalıyor; konsantrasyon yalnız büyünün adıyla denetleniyor. Bu PR'da düzeltilmedi (kullanıcı kararı), yapay zekâ oturumuna verildi.
- **175 kontrolü:** `birlesik`'teki taraf kilidi kuralı Atalet ve Fettan'ın oranını değiştirmedi; Atalet'te bitmeyen 17 → 14.
- **Şema:** `canavarTabani.hasarEk` sınırı ±10 → ±15 (Rafet için). `acEk` ve `dcEk` aynı.
- **Süre:** ortalama sınırını Cebin, Atalet, Armağan ve az farkla Haris, Candan, Hodbin; tek karar sınırını Atalet, Armağan, Mahir aşıyor. Optimizasyon ayrı iş (kullanıcı kararı). `tabanOlcumRun.ts --yavas N` en yavaş kararların aday dökümünü verir.
- **176 ile eşitleme:** #232'nin önizleme önbelleği `tabanPr2.test.ts`'teki "hızlı önizleme daha az çalıştırır" testini `birlesik`'te kırmıştı (`runs` artık yalnız yeni çalıştırmaları sayıyor). Test her önizlemeye ayrı durum kopyası verir; iddia aynı, oyun kodu değişmedi.
- **Doğrulama:** typecheck, ilgili testler (44 dosya), build (ana parça 467,83 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.
## ANKA-ZEMIN: Kozmik Anka Alevi'nin dost ve düşman görseli (2026-12-24; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Bağlama:** Celestial Glide'ın yerde bıraktığı kalıcı alan (`k109:Celestial Glide`, 3 tur; hasar ve şifa kuralı) motorda zaten vardı; yeni mekanik yok. Eski tek parça `zemin-lav` yerine altıgen başına bir döngü.
- **Taraf:** görüntüleyen parti sayılır. Alanı partinin tarafı kurduysa `zemin-anka-dost`, yoksa `zemin-anka-dusman` (`canavar-efekt.json` `zemin` satırında `dost`; ölçüt alanın `side` alanı).
- **Çizim:** `zeminKaro`'da yeni `altigen` (doku eni, altıgen eni katı): doku altıgene bütün oturur, kolları altıgenin köşelerine gelsin diye 90° döner. Üst üste gelen alanlarda (hasar + şifa, ikinci koridor) altıgen başına tek çizim. Hareketi azaltta tek kare.
- **Kesim:** düşman sayfası yeşil anahtarla (içteki siyah opak, normal karışım), dost sayfası parlaklık alfasıyla. Kaynaklar `anka-alev-zemin-dusman-v2.jpg` ve `anka-alev-zemin-dost.jpg`; eski mor sürüm kullanılmadı. Görünüm: `harita/belgeler/ANKA-ZEMIN/anka-zemin.jpg`.
## YZ-DUVAR-ZAMAN: boss duvarla partiyi böler, Time Stop'u hazırlığa harcar (2026-12-24; kural sürümü 176, kayıt sürümü 44 aynı)

- **Kapsam:** yalnız yapay zekâ, yalnız boss profilli kâğıt düşman (tek kapı `boss176`). Parti, sıradan düşman, oyuncu komutları ve motor kuralları aynı.
- **Davranış:** Wall of Force, Ice ve Stone partiyi bölen yola kurulur. Time Stop, ek turlarda yapılabilecek hazırlığın değeriyle seçilir; durmuş zamanda büyüyü bozacak komut verilmez. Duvarının ardında takılan boss duvarı bırakır. Önce hiç kullanılmıyordu; şimdi Ak savaşların %72'sinde Wall of Force, %61'inde Time Stop, Kara %59 ve %38.
- **Sürüm 172 değil 176 (kullanıcı kararı):** 173 ve 174 yayındaydı; 172 kapısı onlarla ölçülmüş sonuçları geriye dönük değiştirirdi. 175 TARAF-KILIDI. 172 boş kaldı.
- **Kara'dan önce bir uzun dinlenme (kullanıcı kararı 2026-12-23):** kurallı; ölü üye ölü kalır, 0 candaki 1 canla kalkar. Öteki savaşların arasında dinlenme yok. `data/boss-kademe.json` `dinlenme`.
- **Kara'nın hedefi (kullanıcı kararı 2026-12-23):** altı hâli geçip dinlenen partinin Kara'yı yenme oranı %20 (kabul %15–25). Taze partiye karşı oran yalnız bilgi; eski %14–26 hedefi kalktı. Ölçülen: 108 savaşta %17, can eki 300. Taze partiye karşı %29.
- **Kademe ayarı (tek tur):** `malek-dinlenmesiz` 4. kademe can eki 240, 5. kademe 200, 6. kademe 1. 100 zincirde birikimli 100/100/98/89/71/53; hedef 90/80/70/50/40/30.
- **⚠ 4–6. kademe hedefin 23–39 puan üstünde:** can eki buna yetmiyor. Altın'ın oranı 480'e kadar değişmiyor, Ak'ınki 200'den sonra doyuyor. Mor'da can eki yalnız tur sınırını dolduruyor; %30 bu yolla kâğıt üzerinde tutardı ama savaşı zorlaştırmazdı, bu yüzden yapılmadı. Başka bir düğme (en yüksek büyü seviyesi, efsanevi çarpan, Faz 2 canı) kullanıcı kararı bekliyor.
- **Karar süresi (kararlar aynı):** önizlemede geçerlilik denemesi yalnız durdurulan büyüde, ortak iz belleği, koni ve alan ön süzgeçleri, tembel atış araması. Telefon tahmini (ortalama / en uzun ms): Ak 3993 / 33034 → 594 / 3727, Kızıl 3242 / 30141 → 1040 / 14243, Altın 1138 / 8639 → 385 / 3816.
- **⚠ 250 / 1500 ms sınırı tutmadı** (Kızıl, Ak, Altın, Kara; Yeşim'in en uzunu 1594). Kalan süre, yürünebilen her altıgende bütün büyülerin motorla denenmesinden. Daha fazlası aday azaltmayı, yani kararların değişmesini gerektirir.
- **Yolda bulunan hata:** alan ön süzgeci "karar aynı" diye yazılmıştı ama Careful Spell'li bossun (Atalet) kararını değiştiriyordu. Süzgeç kesin üst sınıra indirildi, test eklendi.
- **Mahşer'e etkisi yok:** kâğıtlarda panelli duvar ve Time Stop yok. 16 kadroda 684, Atalet'in 30 savaşında 1037 boss kararı 175 ile aynı.
- **Doğrulama:** typecheck, ilgili testler ve boss regresyonları (520 test), 160–174 imzaları iki ızgarada, build (ana parça 467,83 kB / 500). `check:harita` ve `check:ses` atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## EFEKT-KESIM-2: canavar efektleri ve ejder nefesleri (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- İki ham sayfadan (`assets-ham/efekt/efekt-canavar-1.jpg`, `-2.jpg`) 11 şerit kesildi; taramanın A ve B kalanı 0. Bağlamalar ve Mahşer durumu: `harita/belgeler/CANAVAR-EFEKT-TARAMA.md` §9.
- **Opak gövde:** parlaklık alfası kaya, diş, parşömen, tüy ve metalin koyu yüzünü saydamlaştırıyordu. Kesim tablosunda yeni `nesne` alanı gövdeyi maskeler (içi opak ve ham renkte), çevresindeki parıltı parlaklık alfasında
  kalır; beş şerit normal karışım. `nabiz`: neredeyse aynı karelere hafif büyüme ve sönme (`aura-dehset`).
- **Zincir:** altı kare tek uzun şeridin ardışık parçaları ve sonu başına oturuyor (ölçüldü), ayna gerekmedi. Kayıtta `ardisik`: ışında i. parça i. kareyi gösterir. Parça eni iki uca tam bölünür.
- **Ek (üçüncü sayfa ve altı şerit):** `efekt-canavar-3.jpg`'den yalnız kozmik alev ve süpernova (1., 3., 4. satır iptal, kullanıcı kararı; Anka'nın alev alanları eski hâlinde); ejderin üç ışını ve üç nefesi, Anka'nın birer ışını ve nefesi.
  Pembe zemin köşeden örneklenir (`anahtar`): siyah damar opak, renkten zeminin payı çıkarılır. Işınlar da ardışık; döngü `kapat` ile kapanır (son parçanın kuyruğu, sonu 1. parçaya uyan parçanınkine geçer).
- **Işın akışı:** ardışık ışında kareler hat boyunca 1→6 sırayla dizilir ve şerit ağızdan uca kayar (bütün ardışık ışınlarda aynı). Geniş ışın nişan ekseninde gider; eskiden hattın uzak köşesine eğiliyordu.
- **İki kipli nefes:** `efekt-baglama.json` `nefes` satırında { cizgi, koni }; seçim `area_used.label` + `shape`. NEFES-IKI-KIP (#212) sonrası bütün satırlar gerçek eylemle doğrulandı; oyunda karşılığı olmayan üç satır `hazir` tablosundan `bekleyen` yazılır.
- **Koni ucu:** dört iki kipli koni (`nefes.yaySondur`) uzak uçta yay boyunca söner (`ArcCone`); şerit açısı korunarak 1,16 kat çizilir, kendi düz kenarı yayın dışında kalır. Ham görseller aynı.
- **Büyük aura (`buyukAura`):** kuralının yarıçapı 30 ft'i aşan aura en çok %65 opak; aynı yaratığın aynı görünen büyük auraları (Ten Seals'ın üç kuralı) tek çizilir. Animasyonsuz hâli (hareketi azalt, efekt ayarı kapalı, bütçe dolu) soluk dolgu + kenar halkası.
- **Haritayı kaplayan aura çizilmez** (kullanıcı kararı): aura savaş haritasının bütün altıgenlerini kapsıyorsa dolgu da halka da yok, hareketli ve "hareketi azalt" kipinde aynı (`fxPlan.ts` `coversMap`; ölçüt geometri, yaratık adı değil: Ten Seals 300 ft her yerde, Armor's Betrayal 60 ft yalnız ortadayken). Jetondaki rozet/durum halkası, yaratığa bağlı alanın dokusu ve tehlike katmanı aynen; kenarı haritaya düşen auralar (Anka 40 ft) çizilir.
- **Aura:** canavarın zararlı aurası `aura-dehset`. Hasar türünün kendi rengi varsa o kalır; kimliğiyle ayrılanlar `aura.kimlik` tablosunda. Oyuncunun ve büyülerin auraları aynı.
- **Tek sayfa kesimi:** `npm run sprite-ice -- --efekt --yalniz <sayfa,…>` yalnız o sayfaları keser, öteki kayıtlara ve görsellere dokunmaz.
- Boyut: 21 dosya 2,60 MiB (APK'ya aynen eklenir). `check:ses`: dokunulmadı; tam `npm test` çalıştırılmadı (hafif doğrulama).
## ACILIS-YAZI-2: ana menü yazısının altına koyu hale (2026-12-23; yalnız arayüz, sürümler aynı)

- **Sorun:** telefon koyu temada (lav geçidi) turuncu "&" geçidin önünde kayboluyordu; masaüstü açık temada (yüzen adalar) arka plan kalabalıktı.
- **Çözüm:** yalnız `.home2-brand .brand-yazi` (`src/styles.css`): açılıştaki üç gölge aynen, altına yazı enine oranlı üç koyu `drop-shadow` (harflerin şeklini izler, plaka ya da kutu yok). "&" için ayrı çözüm gerekmedi.
- **Değişmeyen:** açılış ekranı (`.logo-yazi`, `src/ui/splash.css`), yazı görseli, logo ve ölçüler (yazı kutusu masaüstünde 414 px, telefonda 335 px).
- **İki yerde aynı ışıma:** CSS `filter` birleşmediği için ilk üç gölge menü kuralında yinelenir; `src/ui/logo.test.tsx` ikisinin aynı kaldığını denetler.
- **Görüntüler (önce/sonra):** `docs/sabah/acilis-yazi-2/`.

## ONERI-ROL: oluşturucu önerileri role ve veriye göre (2026-12-23; yalnız öneri, kural ve kayıt sürümü değişmedi)

- **Sorun:** öneriler sabit listeden sırayla seçiyordu: 11. seviye Wizard en çok 3. seviye büyü hazırlıyor, 9. seviye Fighter'ın 4 ustalık hakkından 2'si boş kalıyor, Invocation'lar alfabetik geliyordu.
- **Büyü:** her büyünün tek ana rolü var (tek hedef hasar, alan hasarı, kontrol, iyileştirme, savunma, güçlendirme, zayıflatma, hareket, çağırma, tepki, yardımcı). Rol mekanik veriden türetilir (`src/screens/spellReco.ts` `spellRole`); yanıldığı iki büyü ve sınıfların rol sırası `data/buyu-rolleri.json`'da. `pickSpells` tur tur her rolden birini alır.
- **Güç kademesi (kullanıcı kararı):** yalnız seviyeye bakmak Wizard'da Fireball ve Mage Armor'ı düşürüp Passwall öneriyordu. Artık her savaş büyüsünün kademesi var (`kademe`: 3 vazgeçilmez, 2 iyi, 1 durumsal, 0 salt yardımcı; puanlar Claude'un). Rol içinde sıra: kademe, seviye, `buyuOnceligi` (sınıfınki, sonra ortak `genel` liste). Kademe 2–3 aday varken kademe 1 seçilmez, rol boş kalsa bile; salt yardımcı ve savaş dışı büyü en sonda.
- **Çekirdek:** sınıf başına 5–7 büyü (`cekirdek`), hak ve seviye yetince önce. Mage Armor yalnız zırhsızken ve sınıfın zırhsız AC'si daha iyi değilken (Draconic Sorcerer'da önerilmez); zırh değişince dokunulmamış öneri yenilenir.
- **Sınırlar:** slotu olan her seviyeden en az bir büyü; konsantrasyonlu en çok yarı; bir rol en çok yarı; savaş dışı büyü en sona; aynı hasar türünden iki cantrip yok. Hak başka türlü dolmuyorsa önce seviye, sonra konsantrasyon, sonra rol payı gevşer; kademe en son düşer.
- **Seviye payı (Claude'un eki):** bir seviyeden en çok (slot sayısı + 1) büyü, kitapta orantılı. Olmasa 11. seviye Wizard tek 6. seviye slotuna beş büyü hazırlıyordu. Pact Magic'te yok.
- **Aynı yardımcıdan:** Wizard kitabı (okul kotası korunur), Warlock, Paladin, Ranger, Magic Initiate (sınıfın bildiği ya da her zaman hazır büyüsünü yinelemez; dokunulmamışsa seviyeyle yenilenir), Mystic Arcanum, Spell Mastery, Signature Spells (bu üçünün önceden önerisi yoktu).
- **Invocation / Metamagic:** sıra veride. Ön koşulu tutmayan atlanır, gereken Invocation zincirle gelir; Metamagic motorun kendi denetimiyle süzülür (`metamagicProblem`), büyülerinde kullanılamayan seçilmez.
- **Ustalık:** taşınan silahlardan sonra kalan hak, yeteneğe uyan ve ustalığı farklı silahlarla dolar.
- **Donanım:** sınıf seti varsayılan; koşullu setler (`setler`: STR/DEX, alt sınıf) veride. Zırh eğitime ve STR şartına uymazsa yedek zırh. Sihirli eşya önerilmez. **Değişen varsayılanlar:** Cleric Chain Mail + Warhammer (Protector eğitimi, STR yeterliyse; eskiden Chain Shirt + Mace), Bard'da yetkin olmadığı Rapier kalktı.
- **Beceri:** sınıf başına sıra `beceriOnceligi`.
- **Kapsam:** yeni karakter ve "Önerilenleri seç". Kayıtlı karakter değişmez. Seviye atlayınca oyuncunun seçtikleri kalır, yalnız yeni hak dolar; dokunulmamış öneri yenilenir.
- **Test:** `src/screens/oneriRol.test.ts` (12 sınıf × 1/5/11/17). `sd3.test.tsx`'te ustalık beklentisi 2/3 → 3/3.
- **Doğrulama:** typecheck, `src/screens` testlerinin tamamı + ilgili 5 dosya (59 dosya, 431 test), build (ana parça 467,28 kB / 500). check:harita ve check:ses atlandı (ilgisiz). Tam `npm test` çalıştırılmadı.

## HIZALANMA-SERBEST: oluştururken on iki eksen serbest (2026-12-23; yalnız oluşturucu, kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** rol yapmada kısıt olmasın. HIZALANMA-KAYDIR'ın yerini alır: sıfır toplam kuralı, "Toplam / Kalan" satırı ve öbür eksenleri
  iten mantık kalktı. Her eksen birbirinden bağımsız −100…+100 (`src/rules/alignmentShift.ts` `withAxis`).
- **Öneri aynı:** ırk, alt soy, sınıf, alt sınıf ve geçmişin ×0,7 toplamı. Dokunulmadıysa kaynak değişince yeniden hesaplanır; kaydırıcı ya da kare
  dokunuşu korunur (eskiden kaydırılmamış kare yeniden önerilirdi). "Öneriye dön" artık tek düğme ve hep kaynakların önerisine döner.
- **Canlı etiket:** eşik 12, oluştururken histerezis yok. Sonuç satırı (etiket + iki ortalama) kaydırıcıların üstünde, kaydırınca ekranda kalır.
- **Kare = hızlı ayar:** şimdiki dağılım grup içinde eşit kayar, ortalamalar ±25 merkezine gelir; ±100'e dayanan eksenin payı öbürlerine kalır.
  Önerilen kareye dokunmak da merkeze çeker. Vurgulu kare canlı etiketi izler.
- **Değişmeyen:** kayıtlı karakterlerin değerleri, oluşturma sonrası düzenleme (yalnız Game Master), Moral kuralları. Oluştururken verilen değer eşik
  aşımı değildir: kovalar değerle birlikte kurulur, ilk olay yeni yol ya da savrulma doğurmaz (test).
- **⚠ Moral bağı:** oyuncu bir ekseni baştan ±34'ün üstüne koyabilir; vicdan çatışması ve iç huzur o eksende ilk olaydan açık olur. Eşiğin içine dönen
  eksen, bugünkü kuralla bir kez yeni yol ödülü alabilir.
- **Dar ekran:** kaydırıcı 44 px yüksek, topuz 28 px. Sihirbazın alt düğmeleri 390 px'te 17 px taşıyordu, artık alt satıra geçer.
- **Doğrulama kuralı (kullanıcı kararı 2026-12-24):** PR başına `check:harita` yalnız harita verisi/görseli, savaş ekranı ya da harita çizimi
  (`src/MapBattle.tsx`, `src/ui/`, `src/map/`, `harita/`, `public/maps/`) veya App/ekran yüklemesi değişince; `check:ses` yalnız ses kodu, `data/ses*.json` ya da
  `public/ses/` değişince. Diğerinde "atlandı (ilgisiz)"; GECE-TAM-TEST'te ikisi de her zaman. CLAUDE.md "Hafif doğrulama modu".
- **Doğrulama:** typecheck, ilgili testler, build (ana parça 467,19 kB / 500), telefon akışı tarayıcıda. `check:ses` 15 kontrol, 0 hata. `check:harita` kullanıcı isteğiyle
  yarıda kesildi (140 satır, hepsi tamam; bu PR `src/ui/`'ye dokunduğu için kurala göre gerekirdi). Tam `npm test` çalıştırılmadı.

## TUTSAK-UYKU: uyuyan Captive Dragon görseli (2026-12-23; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Kesim:** `tutsak-dragon-uyku.jpg` uyanık jetonla aynı üreticiden (`scripts/boss-gorsel.mjs`, yeni `uyku` grubu) → `public/boss/tutsak-dragon-uyku.webp` (512×226). Zincir halkaları arasındaki küçük macenta cepler `yalniz-cep` kipiyle saydam. Ham dosya değişmedi.
- **Bağlama veriden:** `data/boss-gorsel.json` `uyku` → `scripts/katalog-f2-kadim.mjs` → kayıtta `avatarUyku` → `Avatar.asleepSrc`. Lav Gölü'nün uyuyan ejderha seçeneği ve uyuyan gruplar aynı alanı kullanır; uyanınca uyanık jeton. Alanı olmayan canavar eski kuralda (`monsters/<id>-uyku.webp`). Kodda yaratık adıyla koşul yok.
- **Ölçek:** kare olmayan uyku görseli kırpılmaz, gövde uzunluğu uyanıkla eşit (`data/jeton-figur.json` `olcu.esitUzunluk`; fark %5'in altında, testte). Zzz ve durum rozetleri yatan figürün tepesine iner.
- **Lavın içinde (kullanıcı isteği):** yatan figürün ayak çizgisi görsele özel (`olcu.ayakOzel` 0,61). Ejderha kraterin lavının içinde yatar. Harita, zemin ve ejderhanın altıgeni değişmedi; uyanık jetonun ayak çizgisi eskisi gibi.
- **Yön (kullanıcı kararı):** savaşta uyuyan hiçbir yaratık en yakın düşmana dönmez; uykuya geçtiği andaki, savaş başında uyuyorsa ilk hesaplanan yönünde kalır, uyanınca eski kural (`src/ui/tokenFacing.ts`). Kurulumda parti yerleşirken döner. Yön kayda girmez: kayıt yeniden açılınca ilk yön yeniden hesaplanır.
- **Dungeondex:** uyku görseli eşlemede yok, yalnız savaşta görünür (test).
- **Üretici notu:** `katalog-f2-kadim.mjs` canavar açıklama dosyalarında yalnız anahtar sırasını değiştirdi (içerik aynı), o iki dosya alınmadı.
- **Boyut:** görsel 46,7 kB; APK sıkıştırma kuralıyla 38,8 kB (tek dosyada ölçüldü, tam APK yapılmadı).
- **Doğrulama (birlesik 175 ve #219 ile eşitlendikten sonra):** typecheck, ilgili 168 test, build (ana parça 467,26 kB / 500 kB), check:harita 166/166 (v1 92, v2 74), check:ses 15/15. check:ses aynı kodda önce iki kez ilk sayfa açılışında 30 sn zaman aşımına düştü (soğuk Vite, yüklü makine), yinelemede temiz. Bu görev galerinin "bağlanmamış" sayısını değiştirmedi. Tam `npm test` çalıştırılmadı. Ekran: `docs/sabah/tutsak-uyku/`.
## ACILIS-YAZI: açılış ve ana menüde yeni "DICE & HEX" yazı görseli (2026-12-23; yalnız arayüz, sürümler aynı)

- **Kaynak:** `assets-ham/logo/logo-yazi-draconic-tok.png` (yeşil zemin, depo dışı). `npm run logo` yazı katmanını artık bundan üretir: yeşil perde anahtarı (`keyGreen`, `src/ui/logoKey.ts`), kenardaki yeşil karışımı sökülür, `public/logo/acilis-yazi.webp` 1331×195, 81 kB (yeşil kalıntı 0).
- **Logo aynı:** kanat, gövde ve kapalı logo katmanları bayt bayt aynı; `data/logo.json`'da zar, göz, altıgen, katlanma ve hizalama değerleri değişmedi, yalnız yazı kaydı. Yazı eski yazının eninde ve üst kenarında, x'te ortalı.
- **Eski çizilmiş yazı kalktı:** `logo-acilis.webp` artık yazısız yazılır (115 → 84 kB). Statik açılış, arka plandan dönüş ve hareketi azalt kareleri bu logoyu ve üstüne aynı yazı katmanını çizer. Yazının belirme zamanı aynı.
- **Ana menü:** canlı metin başlığı yerine aynı görsel (`h1` içinde, alt metin APP_NAME). Eni kanat açıklığı kadar (masaüstü 414 px, telefon en çok 340 px); açılıştaki orandan geniş, çünkü küçük boyda harfler okunur kalmalı.
- **Işıma:** `.logo-yazi` (`src/ui/splash.css`, index.html'de gömülü olduğundan menüde de geçerli): yazı enine oranlı iki turuncu `drop-shadow`, canlanmaz. Altına dar koyu gölge eklendi; menünün aydınlık arka planında harf kenarları kayboluyordu.
- **Başka yer yok:** eski yazılı logo yalnız statik açılış karelerindeydi. Dungeondex vitrini zaten yazısız logoyu kullanır; ikon ve favicon kapsam dışı.
- **Görüntüler:** `docs/sabah/acilis-yazi/`.

## TARAF-KILIDI: özgür üyesi kalmayan taraf her tur yeniden kurtarma atar (2026-12-23; kural sürümü 175, kayıt sürümü 44 aynı)

- **Yerini OZGUR-UYE aldı:** bu kural yalnız 175 ve 176 sürümlü savaşlarda geçerli.
- **Belirti:** bir tarafın ayaktaki son üyesi Dominate ya da Charm Person ile karşı tarafa geçince savaş bitmiyordu. `winnerOf` onu asıl tarafında ayakta sayıyor, yapay zekâ dost görüyordu; iki taraf da turunu boş geçiyordu (Dominate'te 10 tur, Charm Person'da 1 saat).
- **Kural (kullanıcı kararı; ev kuralı, SRD'de yok):** bir tarafın ayakta ve özgür üyesi kalmamışsa, karşı tarafın yönettiği her üyesi kendi turunun sonunda yönetim etkisinin kurtarmasını yeniden atar. Başarırsa etki biter, asıl tarafına döner, savaş sürer. Kurtulana dek yinelenir. Önceki "ayakta sayma" önerisi uygulanmadı.
- **Aynı yetenek ve DC, olağan avantaj/dezavantaj:** etkinin öbür tekrar kurtarmalarıyla aynı hesap, büyülerde Magic Resistance dahil. Dominate ve Charm Person'ın "büyücü ya da dostları onunla dövüşüyorsa avantajlı" kuralı burada yok: kilitte kimse onunla dövüşmez (Claude'un yorumu; kullanıcı kabul etti, 2026-12-23).
- **Kapsam:** Dominate Beast/Person/Monster, Charm Person, Aboleth Dominate Mind, paket `kontrolEt` (Diriltme Öğretisi, Ring of Elemental Command) ve zihin atlama (Mora'nın Zihin Bükücü'sü). Taranan etkilerin hepsinde yetenek ve DC var; kurtarması olmayan etki çıkmadı.
- **Zihin atlamada ek değişiklik:** 174'e dek konak asıl tarafını ayakta tutmuyordu, partinin son özgür üyesine atlayan Mora savaşı o anda kazanıyordu. 175'te konak ayakta sayılır ve her tur sonunda kurtarma atar. Kurtulunca zihin bedenine döner; Mora sonraki turunda yeniden atlayabilir. Yani Zihin Bükücü son özgür üyeye atlayınca savaşı artık o anda bitirmez; bu, kullanıcının TARAF-KILIDI kararının kapsamında (kullanıcı onayı, 2026-12-23). Ölçüm: 30 savaşta parti galibiyeti 17 ↔ 17.
- **Kapsam dışı:** ele geçirme (kendi kuralı), Old Friend kılığı (karşı tarafın yönetimi değil). Çağrılan yaratık ve masum özgür üye sayılmaz (`winnerOf` gibi). Kendi tur sonu kurtarması olan etki aynı turda ikinci kez atmaz.
- **Günlük:** kurtarma satırı nedenini de yazar: "Dominate Person (yeniden kurtarma: partinin ayakta ve özgür üyesi kalmadı)" / "(repeated save: the party has no free member left standing)".
- **Kod:** `src/battle/tarafKilidi.ts`; üye ölçütü `common.ts` `tarafiTutar`, etki `allegiance.ts` `yonetenEtki`. Yetenek ve DC etkide yoksa 175+ `yonetimSave` olarak yazılır. Yeni olay türü yok.
- **Ölçüm** (`harita/belgeler/DENGE.md`): sıradan savaşta 175 ↔ 174, 60 savaşın 60'ı aynı. Fettan kadrosu, 30 savaş: bitmeyen 0 → 0, sonuçların hepsi aynı (kilit hiç oluşmadı). Mora, 30 savaş: parti galibiyeti 17 → 17, ortalama tur 10,3 → 11,8.
- **Sürüm:** 174 ve altı aynen; Çöl, Kale, Mağara, Orman'da 160–174 imzaları (5 ft ve 3 ft, 120 imza) altınla aynı.
- **Doğrulama:** typecheck; savaş, arayüz, ekran, oda, uygulama, içerik ve kural testlerinin tamamı (613 dosya); build (ana parça 467,22 kB / 500); check:harita 166/166; check:ses 15 kontrol, 0 hata. Tam `npm test` (simülasyon ve veri testleri dahil) çalıştırılmadı.

## MAHSER-YOL-A: yedi melek kadrosu ve Yavuz (2026-12-23; kural sürümü 174 ve kayıt sürümü aynı; ölçümler 173'te)

- **Kapsam:** Yalın, Armağan, Candan, Rafet, Mahir, Mutedil, Duru kâğıt boss oldu; Yavuz yeni kadrosuyla ayarlandı. On altı Mahşer varlığının hepsi artık kayıtlı.
- **Yavuz (kullanıcı kararı):** hedef %25–35 değil ≈%5 (kabul %3–8), en zor melek. 20. seviye iki turda da %0 verdi; 16. seviye +20 canla %3.
- **Hafif kadro (kullanıcı kararı):** Armağan, Rafet, Mahir ve Yalın'ın en güçlü refakatçisi CR 10–11 bir göksele indi. Mahir'de Planetar çıktı (Claude): Sphinx of Valor'dan bir CR düşük ama hasarı üç kata yakındı. Armağan, Rafet ve Yalın'da ortalama CR 8,7.
- **Sonuç (100 savaş, hedef %35–50):** Mahir %36, Candan %42, Mutedil %48, Yalın %49. **Ayar bekleyenler:** Duru %30, Rafet %31, Armağan %53; tur hakları bitti.
- **Rafet:** hasarının %93'ü menzilli Şefkat Eli vuruşundan. Bütün düğmeler en altta; sonraki adım kullanıcının kararı.
- **Efsanevi hak 0:** yalnız `canavarTabani` olan kâğıtta geçerli ve tabanın efsanevi eylemlerini kapatır (`bossProfil.ts`); öbür kâğıtlarda en az 1 kaldı. Şu an yalnız Rafet kullanıyor.
- **Ölçüm aracı (`katki.ts`):** partinin düştüğü tur (`YENILGI`) ve bossun hasarı eyleme göre (`EYLEM`).
- **Süre sınırı (250 / 1500 ms, telefon tahmini):** Yavuz, Mahir, Candan ve Armağan aşıyor; Hodbin de 259 / 1585. Optimizasyon yapılmadı (kullanıcı kararı), doğrulama turunda yeniden ölçülür.
- **Görsel:** yedi jeton bağlandı, dosyalara dokunulmadı; galeri "bağlanmamış" sayısı 59 − 7 = 52.
- **Sıradaki:** 174'te doğrulama turu, 16 kadro × 100 savaş (172 beklenmez); Fettan yeniden ayarlanır, Atalet kesinleşir.
- **Doğrulama:** typecheck, 553 ilgili test, build (ana parça 467,22 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita` 166/166, `check:ses` 15/15.

## SANCTUARY-MENZIL: geçersiz saldırı korumaya ulaşmaz, koruma her saldırıda sorulur (2026-12-23; kural sürümü 174, kayıt sürümü 44 aynı)

- **Belirti:** Sanctuary türü korumada (SRD Sanctuary, Fettan'ın Taçlı Dokunulmazlık'ı) WIS kurtarması menzil denetiminden önce atılıyordu. Yapay zekânın kuru denemesinde menzil dışı saldırı korumaya takılıp "geçerli" görünüyor, gerçek hamle reddediliyor, tur boşa gidiyordu. Ayrıca birçok saldırı yolu korumayı hiç sormuyordu.
- **1) Sıra (174+):** önce geçerlilik, sonra koruma. Korunan hedefe yönelen saldırı sabit zarla kuru çalıştırılır; menzil, erişim, görüş ya da başka bir nedenle geçersizse zar atılmadan reddedilir. Menzil dışındaki korunana saldırıp hedefi kaydırmak ve menzil dışı büyüde slot harcamak da kalktı.
- **2) Kapsam (174+, kullanıcı kararı):** koruma, SRD 5.2.1'deki gibi saldırı zarı atan ya da hedefli hasarlı büyü yapan her yolda sorulur. Kurtarma başarısızsa o saldırı kaybedilir (tepki ya da hak harcanmış sayılır) ya da yeni hedef seçilir.
  - *Eskiden de soranlar:* Attack, yan el, bonus vuruş, canavar saldırısı, Multiattack, hedefli zararlı büyü.
  - *Kullanıcının saydıkları:* Horde Breaker, fırsat saldırısı, Hazırla salması (saldırı ve hedefli hasarlı büyü), saldırı zarı atan canavar yeteneği.
  - *Taramada bulunanlar:* efsanevi vuruş, ışın ve büyü; tepki saldırıları (Retaliation, Riposte, paket ve imza tepkileri); Hellish Rebuke; Cleave'in ikinci hedefi; Multiattack planının başka hedefe giden adımı; Arcane Hand; sürdürülen ve saklı büyünün yeni hedefi; Chromatic Orb sıçraması; Chain Lightning'in ek hedefi; balista.
  - *Sorulmayanlar (SRD):* itme ve yakalama (saldırı zarı yok, hedef kurtarma atar), yalnız kurtarma attıran canavar saldırısı ve yeteneği, alan etkileri. Yalnız kurtarma attıran ve alanlı `monster_attack` 173'e dek soruluyordu, artık sorulmuyor.
  - *Yaratığın saldırısı olmayanlar da sorulmaz:* kale surundan atılan ok, fırlatılan nesne.
- **Değiştirilmedi:** hasarsız hedefli büyü (Hold Person gibi) `cast_spell` yolunda eskiden beri soruluyor; SRD yalnız "damaging spell" der. Yeni yollar yalnız hasarlı büyüde sorar.
- **Yeni hedef:** fırsat saldırısı ve Hellish Rebuke'ta yok (hedef tepkiyi tetikleyendir); öbürlerinde menzildeki uygun hedefler önerilir. Legendary Resistance bu kurtarmayı da başarıya çevirebilir.
- **Kod:** komut dışı yolların tek girişi `src/battle/korumaVurus.ts` `korumaliVurus`; komutlarda `wards.ts` `sanctuaryCheck`. Eylemsiz büyü döngüsel içe aktarma olmasın diye `eylemsizBuyu.ts`'e ayrıldı.
- **Ölçüm** (`harita/belgeler/DENGE.md`): sıradan savaşta 174 ↔ 173, 60 savaşın 60'ı aynı. Fettan kadrosu, 30 savaş: bitmeyen 1 → 0, reddedilen hamle 58 → 0, parti galibiyeti 1 → 10 (%33; hedef %5–15). Kadro yeniden ayar ister; bu işte ayar yok.
- **Son üye taraf değiştirince savaş bitmiyor (bu işte yok):** `winnerOf` Dominate/Charm Person altındaki yaratığı asıl tarafında ayakta sayar, yapay zekâ onu dost görür; iki taraf da turunu boş geçer. Kullanıcı kararı: savaş hemen bitmez, "ayakta sayma" önerisi uygulanmaz; yönetilen üye her tur sonunda yeniden kurtarma atar. Ayrı iş: TARAF-KILIDI (kural sürümü 175).
- **Sürüm:** 172 Malek işine ayrılmış. 173 ve altı aynen; Çöl, Kale, Mağara, Orman'da 160–173 imzaları (5 ft ve 3 ft, 112 imza) altınla aynı.
- **Doğrulama:** typecheck; savaş testlerinin tamamı ve içerik, oda, uygulama, kural, ekran testleri; 160 öncesi sürümlerin 69 imza regresyonu dosyası; build (ana parça 467,22 kB / 500); check:harita 166/166; check:ses 15 kontrol, 0 hata. Tam `npm test` tek komut olarak çalıştırılmadı.

## MAHSER-YOL-A PR3b: yedi iblis kadrosu (2026-12-23; kural sürümü 173 ve kayıt sürümü 44 aynı; ölçümler 170'te)

- **Kapsam (kullanıcı kararı):** Haris, Hasid, Gazab, Atalet, Semiz, Fettan, Cebin kâğıt boss oldu (`data/kagit-dusmanlar.json`); her kadroda üç SRD refakatçisi, en güçlüsü Balor, ve bir hayvan. Hodbin tek savaşır (+150 can, turda 1 efsanevi vuruş). Melekler ve Yavuz'un yeni kadrosu sıradaki PR'da.
- **Sonuç (100 tohum, hedef %5–15):** Haris %12, Hasid %12, Gazab %10, Semiz %5, Fettan %8, Cebin %6; Hodbin %4, kabul edildi. Ayarlar, hasar payları ve süreler `DENGE.md`.
- **Atalet: ölçüm geçici.** Kırılan Wall of Ice'ın donuk havası motorda duvar sayılıyor, savaşlar kilitleniyor. Düzeltme 173'te birleşti.
- **Doğrulama turu (kullanıcı kararı):** 172 ve Sanctuary düzeltmesi (174) de birleşince 16 kadronun hepsi güncel sürümde 100'er savaşla yeniden ölçülür; hedef dışına çıkana en çok bir ayar turu.
- **Cebin'in Elmas Kabuğu 10 → 8:** 10'da isabetlerin %60'ı 0 hasar veriyordu (uyarı sınırı %50), 8'de %24.
- **Yapay zekâ (yalnız `canavarTabani` olan kâğıt):** saldırabilecekken dostuna destek için hamle harcamaz; "saldırabilir" yalnız 170'in bağışıklık süzgecinden geçen vuruşları sayar, hepsi boşaysa destek serbesttir. Önünde duvar varken hasarsız zayıflatmayı tekrarlamaz: duvarı kırar ya da yer değiştirir.
  Yukarı yuva yalnız en iyi iki büyüde denenir (süre).
- **Yeni kural sürümü yok (Claude):** kural yalnız canavar tabanlı kâğıtların kararını değiştirir ve kayıtlar yapay zekâyı yeniden çalıştırmaz. Dört senaryonun imzası birlesik ile aynı.
- **Hız:** koni altıgenleri önbellekte (`area.ts` `cone`); sonuç aynı.
- **Kalan bulgular (düzeltilmedi):** Sanctuary menzil körlüğü (`commands.ts` `sanctuaryCheck` menzilden önce); son parti üyesi taraf değiştirince savaşın bitmemesi. İkisi de `DENGE.md`'de.
- **Süre sınırı:** Cebin ≈315 ms ortalamayla (tahmin, yavaş makine; sınır 250) işaretli. Atalet'inki de aşıyor, 173'ten sonra yeniden ölçülecek.
- **Görsel:** yedi jeton `boss-gorsel.json` `mahser` bölümünden bağlandı, dosyalara dokunulmadı; galeri "bağlanmamış" sayısı 66 − 7 = 59.
- **Doğrulama:** typecheck, 1114 ilgili test, build (ana parça 467,22 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita` 166/166, `check:ses` 15/15.

## GECMIS-YETIM: kıtadan bağımsız yeni geçmiş Yetim (2026-12-23; yalnız veri ve metin, kural ve kayıt sürümü değişmedi)

- **Yeni geçmiş (kullanıcı):** Yetim / Orphan (`yetim`, özgün, 14. geçmiş): DEX/CON/CHA, Skilled, Insight + Stealth, Cook's Utensils. Metinler ve hizalanma satırı kullanıcının verdiği gibi.
- **Kıta yok (kullanıcı kararı):** Yetim her yerden olabilir, `kita` yazılmadı. Alan tipte zaten isteğe bağlıydı (SRD geçmişlerinde de yok). Kodda `kita`yı okuyan, ona göre süzen ya da
  sıralayan yer yok; Serüven başlangıcı ırktan gelir (`irkBaslangic`). İleride kıtaya göre süzen bir liste yazılırsa kıtasız geçmişi hep gösterir (`src/rules/backgrounds.ts` notu).
- **Öneri aynı:** oluşturucunun önerdiği geçmişler dört SRD geçmişi (`data/onerilen-baslangic.json` `adaylar`); özgün geçmişler orada yok, Yetim de eklenmedi.
- **Kayıtlı karakter:** başlangıcı aynen kalır (`sameSources`, 14 geçmişte sınanır).
- **Dağılım (72.618 kombinasyon, ×0,7; yalnız rapor):** True Neutral %25,8 → %26,1; en az bir ekseni ±100 başlayan %5,6 → %5,4. Dokuz etiketin hepsi görülüyor (en az Lawful Evil, %1,0).
- **Doğrulama:** typecheck, ilgili 30 test dosyası (362 test) ve build geçti; `check:harita` 166/166 (v1 92, v2 74), `check:ses` 15/15. Tam `npm test` çalıştırılmadı.

## YZ-DONUK-HAVA: donuk hava duvar değildir, yapay zekânın kilit kırıcısı (2026-12-23; kural sürümü 173, kayıt sürümü 44 aynı)

- **Belirti:** Wall of Ice kuran yaratıkla (Ice Devil) savaşlar 40 turda bitmiyordu; iki taraf da turunu boş geçiyordu.
- **Kök neden motordaydı:** kırılan panelin yerinde kalan donuk hava, büyünün kitap kaydındaki `solid` yüzünden hâlâ katı duvar sayılıyordu: geçilmez, kırılamaz, görüşü keser. Yapay zekâ girmek istese de motor reddediyordu.
- **Motor düzeltmesi (kullanıcı onayı):** 173+ savaşta alanın kendi kuralı kitap kaydının önündedir (`donukHavaSurum.ts` `duvarKurali`; `movement.ts` `solidWallAt`, `climbing.ts` `surfaceClass`). Donuk hava SRD'deki gibi geçilir. Hasar, CON kurtarması ve süre aynı.
- **Kilit kırıcı eklendi, çünkü düzeltmeden sonra kilit kaldı** (standart parti 40 savaşın 26'sı bitmiyordu): Ice Devil kendi duvarının arkasında onlarca tur bekliyor, parti her tur en yakın paneli dövüyordu.
  - Art arda 2 tur düşmana hasar veremeyen ve yaklaşamayan yaratık (`Combatant.kilitTur`) düşmana en ucuz yolu arar; yolu kesen paneli kırar. Kendi tarafının duvarı dahil.
  - Paneller ve beklenen alan hasarı yolun maliyetidir. En kötü zarda öleceği yola, lava ve yapay zekânın yasak saydığı zemine girmez. Sayılar `data/yapay-zeka.json` `k173`.
  - Düşmana hasar verince ya da yalnız saldırı zarı atınca veya kurtarma attırınca sayaç silinir (kullanıcı kararı: sıradan ıskalama kilit değildir); yalnız yaklaşmak sayacı artırmaz ama silmez.
  - İyileştirmeyle ya da yakalamadan kurtulmaya çalışarak geçen tur sonuçsuz sayılır; bugünkü hâli kabul (kullanıcı kararı).
- **Maliyet tartma (görevin 2. maddesi) eklenmedi:** motor düzeltmesi ve kilit kırıcıdan sonra ona bağlı kilit kalmadı. Kilitli olmayan yaratık donuk havayı eskisi gibi tartar (durduğu yerde risk 20). Tek ek: beklenen alan hasarı canını bitirecek yola girmez (`olumculYol`; Spike Growth gibi alanlarda da).
- **Donuk hava bölüm başınadır, SRD ile uyumlu (kullanıcı kararı):** her kırık panel ayrı alan kalır; donuk hava kırılan 10 ft'lik bölüm başınadır, bölüm başına turda bir kurtarma.
- **Sürüm:** 172 YZ-DUVAR-ZAMAN'a ayrıldı. 172 ve altı aynen; Çöl, Kale, Mağara, Orman'da 160–171 imzaları (5 ft ve 3 ft, 96 imza) altınla aynı.
- **Ölçüm:** `harita/belgeler/DENGE.md` "Not: YZ-DONUK-HAVA": standart partide bitmeyen 39/40 → 2/40, büyücü partisinde 11/40 → 0/40. Duvarsız 40 savaşın 39'u 171 ile birebir aynı, birinde kazanan ve tur sayısı aynı.
- **Karar süresi değişmedi:** ×4 telefon tahmini ortalama 140 ms (sınır 250); en uzun karar 171'de de 173'te de yaklaşık 6 sn (sınır 1,5 sn, tutmuyor): bilinen, bu işi engellemez; hızlandırma ayrı iş.
- **Doğrulama:** typecheck; `src/battle/donukHava173.test.ts` ve duvar, yapay zekâ, oda, Serüven, kayıt sürümü, modül başlatma testleri yeşil; build (ana parça 466,47 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita` 166/166 geçti (bir ekran görüntüsü zaman aşımına düşüp yeniden denemede geçti), `check:ses` 15 kontrol, 0 hata.

## KARA-MALEK-2: Kara'nın kilidi ve dinlenmesiz zincir kurulumu (2026-12-23; yalnız veri ve ölçüm aracı, kural ve kayıt sürümü aynı)

- **Kara'nın bitmeyen savaşları:** neden efsanevi liste sırasıydı; listede ilk uygun eylem seçildiği için tek düşman kalınca Yakan Söz hiç gelmiyordu. Yakan Söz ilk sıraya alındı, can eki 300 → 100. 100 savaşta %22, 1 bitmeyen (kullanıcı kabulü).
- **Zincirde dinlenme yok** (kullanıcı kararı). Seçilen kurulum `data/boss-kademe.json` `malek-dinlenmesiz`: can eki 50/25/10/1/1/1, en yüksek büyü seviyesi 7/7/6/5/4/3, Faz 2 1d4, efsanevi çarpan 0,1.
- **100 zincir** (kural sürümü 169): birikimli %99/99/91/81/51/30, hedef 90/80/70/50/40/30. İlk dört kademenin hedefin üstünde kalması kullanıcı kabulü; başka ayar turu yok.
- **Zincirin sonunda Kara:** dinlenmeden 0/30, bir uzun dinlenmeyle 5/30. Yalnız bilgi.
- **Zincir oyuna bağlanırken yapılacak:** kademe can eki, `enYuksekBuyu`, Faz 2 canı ve efsanevi çarpan şimdilik yalnız ölçüm aracında (`src/sim/kademe.ts`).
- **Etiket:** Kara ve zincir 169'da, altı renkli hâlin taze ölçümü 164'te. 170'te yeniden ölçülmedi.
- **Sonra:** Ak'ın duvarı ve Kara'nın Time Stop'u veriyle açılmıyor; ayrı görev YZ-DUVAR-ZAMAN (kural sürümü 172).

## ALTSINIF-GORUNEN-AD: oyuncu metninde SRD alt sınıf adı yok (2026-12-22; yalnız metin, sürümler aynı)

- **Kural:** alt sınıfın oyuncuya görünen adı yalnız alt sınıf kaydının `name.tr` / `name.en`'inden gelir (`icerik/ek-*.json`). SRD adı farklıysa oyuncu metnine yazılmaz.
- **Değişen:** Dungeondex'te 11 sınıfın Subclass açıklaması ("Örnek alt sınıf: <görünen ad>."; Fighter önceki işte), Game Master panelinde Mindless Rage, Wholeness of Body, Supreme Sneak ve Nature's Ward satırları (TR ve EN), savaşta Horde Breaker ipucu (TR).
- **Aynı kalan:** kimlikler, büyü, eşya, canavar gücü ve özellik adları (Hunter's Mark, Primal Champion, Life Domain Spells…), NPC unvanları. EN adı SRD ile aynı olan dört alt sınıf (Path of the Berserker, Circle of the Land, Hunter, Thief) EN'de aynı görünür.
- **Test:** `src/data/altsinifGorunenAd.test.ts` veri, paket ve arayüz metinlerini TR/EN tarar; istisnalar gerekçesiyle `data/altsinif-ad-istisna.json`.

## OLUSTURUCU-YUVA-HATASI: seviye yuvasına uymayan seçim (2026-12-22; kural sürümü 171 ve kayıt sürümü 44 aynı)

- **Kapsam:** karakter oluşturucu, karakter denetimi ve kâğıdın türetilmesi. Savaş kuralları, canavar verisi ve alt sınıf mekanikleri aynı; kâğıttan savaşçı kurulurken (`create.ts`) yalnız geçersiz seçim süzülür.
- **Kök neden (yayındaki yedi satır tarayıcıda birebir üretildi):**
  1. ASI yuvasında alınan Fighting Style feat'i (TE99) arayüzde görünmüyordu: seçim kayda ekleniyor, liste "Seçilmedi" kalıyordu. Her deneme yeni kayıt ekliyor, "Yetenek artışı"na dönünce eskisi silinmiyordu. Etkilenen: Fighter, Paladin, Ranger'ın bütün alt sınıfları ve bunları içeren çoklu sınıflar.
  2. Alt sınıf değişince eski önerinin yuvası gidiyor, seçimi kalıyordu: ek stil yuvası yalnız Gladyatör'de (Gladiator; iç kimlik `champion`; 7. seviye), varsayılan öneri de Gladyatör. Etkilenen: Gladyatör dışındaki bütün Fighter alt sınıfları.
  3. Çoklu sınıfta öneri toplam seviye ve ilk sınıfla hesaplanıyor, ilk sınıf çıkarılınca seçimler öbür sınıfa kayıyordu. Etkilenen: bütün çoklu sınıflılar.
- **Tek kaynak:** yuva eşlemesi `src/rules/advancement.ts` `fitAdvancements`; oluşturucu, öneri, sorun denetimi, Serüven seviye seçimi ve kayıt bunu kullanır.
- **Yok sayılan seçim:** yuvası olmayan ya da tekrar alınamayan feat'in ikinci kaydı sorun değildir; hesapta yok sayılır (`activeSheet`: puanlar, feat'ler, savaşçı, dinlenmiş durum). "Yuva yok" ve "bir kez alınabilir" metinleri kaldırıldı.
- **Silme (kullanıcı kararı):** uygulama açılırken kayda dokunulmaz. Yuvasız seçim yalnız sınıf içeriği yüklüyken ve oyuncu kaydedince silinir (`slottedSheet`). Alt sınıflarından biri yüklü olmayan ("içerik eksik") karakterde hiçbir seçim silinmez; içerik gelince yerlerine oturur ve yeniden işler.
- **Görünen ad:** `champion` yalnız iç kimlik; oyuncu Gladyatör / Gladiator görür. Kalan iki metin düzeltildi: Dungeondex'te Fighter Subclass açıklaması ve Game Master panelinde Heroic Warrior. Ad benzerliği olan eşyalar (Champion's Crag Harness, Champion's Crescent Halberd), Barbarian'ın Primal Champion'ı ve arena şampiyonu NPC unvanları alt sınıf adı değil, aynı kaldı.
- **Oluşturucu açıkken:** yuvası giden seçim taslakta bekler (`looseAdvancements`, kayda girmez), yuva geri gelince döner.
- **Öneri:** boş yeni yuvayı seçili alt sınıfa göre doldurur, alınmış feat'i önermez. Alınmış feat listede "(zaten alındı)" ve seçilemez.
- **Öneri açıkları da kapandı** (kapsamlı testte çıktı): Lore Bard becerileri, alt sınıf değişince uzmanlık, Metamagic ve Invocation sayısı, Evoker'ın büyü kitabı.
- **"Düzelt":** sihirbazda her eksikte, karakter kartında sorun düğmesinde; ilgili adımı ve yuvayı açar.
- **Güncellenen eski testler:** `advancement`, `mc2`, `te99` bu iki sorunu bekliyordu; artık yok sayıldığını sınıyorlar.
- **Sonraki iş:** çoklu sınıflı karakterde "bütün önerileri uygula" beceri ve büyüyü hâlâ ilk sınıf + toplam seviyeyle önerir (yuva sorunu üretmez; bu PR'da dokunulmadı).
- **Regresyon:** Çöl, Kale, Mağara, Orman'da 170 imzası altınla aynı, 171 = 170. `data/sim-partiler.json` ve `data/kagit-dusmanlar.json` kâğıtlarının (2667 kâğıt; partiler 1–20. seviye, 12 kâğıt düşman) türetilmiş değerleri ve 171, 104, 70 sürümlü savaşçıları öncesiyle birebir aynı.
- **Doğrulama:** typecheck; `src/screens/yuvaHatasi.test.tsx` 24 test (12 sınıf × bütün alt sınıflar × 1–20, rastgele adım dizileri, belirti listesi); `src/rules`, `src/screens`, `src/journey`, `src/room`, i18n, modül başlatma ve karakter kuran savaş testleri yeşil; build (ana parça 466,47 kB / 500). Tarayıcıda aynı adımlar sonunda "Eksik yok"; karttaki "Düzelt" İlerleme adımını ve doğru yuvayı açtı. Tam `npm test` çalıştırılmadı; `check:harita` ve `check:ses`: dokunulmadı.

## NEFES-IKI-KIP: iki kipli nefesler, Ten Seals Breath ve Star Flame Breath (2026-12-23; kural sürümü 171, kayıt sürümü 44)

- **Kapsam (kullanıcı kararı):** Dragon of Hexonia (a ve b), Captive Dragon, Cosmic Phoenix (`kozmik-anka`, `kozmik-anka-savas`). Kayıtlar kaynak belge + `scripts/katalog-f2-kadim.mjs`'ten; `data/monsters.json` ve başka yaratık değişmedi.
- **İki kip:** Işın bugünkü çizgi, Nefes koni (uzunluk 3/4, zar sayısı %75 aşağı yuvarlanmış; değerler veride açık yazılı). Judgment 300 ft / 225 ft, 30d10 + 20d10 / 22d10 + 15d10; Continent Roar 120 ft / 90 ft, 15d8 + 8d8 / 11d8 + 6d8. Kipler ayrı saldırı girdisi
  (aynı `name`, `kip`), koniler listenin sonunda; şarj `sarj` grubunun ilk girdisinde tutulur, birini kullanmak hepsini kapatır.
- **Judgment Breath** alandaki dostu 100 (nefeste 75) HP iyileştirir: 0 HP'deki dahil, ölü ve düşman hariç. Kendini iyileştirmez (Claude: kendi alanının dışında).
- **Ten Seals Breath (On Mühür Nefesi):** alan, DC ve zarlar Judgment ile aynı, iyileştirme yok. Hedefin herhangi bir zayıflığı hasarı bir kez iki katına çıkarır, herhangi bir hasar türüne bağlı kurtarma dezavantajı işler; direnç ve bağışıklık gerçek türe göre, önce direnç sonra zayıflık.
- **Star Flame Breath (Yıldız Alevi Nefesi):** 120 ft × 15 ft çizgi 14d10 ya da 90 ft koni 10d10, DC 27 DEX; şarj Celestial Glide ile ortak. Anka yerinden oynamaz, yüzey kalmaz. Dost 60 / 45 HP iyileşir (iyileşme yasağı, iyileşme çarpanı ve yaratık türü kısıtı tanınmaz);
  bu savaşta ölen dost aynı HP ile dirilir. Direnç ve bağışıklık yok sayılır, zayıflık işler; Celestial Glide ve Cosmic Star Flame değişmedi.
- **Yorumlar (Claude):** "bağışıklık" emmeyi de (Fire Absorption) kapsar. Resilient Sphere ve zihni başka bedende olan hedefin koruması yaratığın bağışıklığı sayılmaz, Glide'daki gibi kalır. Superior Hunter's Defense tepkisi bu hasara boşa harcanmaz.
- **Bedeni kalmayan:** `bedensiz` işareti Judgment ve Ten Seals'ın 0 HP'ye indirdiğine ve Disintegrate'in toz ettiğine yazılır (171+). Savaş başlarken zaten ölü olan ve kaybolmuş çağrı dirilmez.
- **Yapay zekâ:** değer = beklenen hasar + iyileştirme + kaldırma/diriltme payı (`data/yapay-zeka.json` `nefes171`: 60 / 120); eylem ve kip birlikte seçilir, eşitlikte düşük dizin (Glide). Yaralı dost ile tetiklenen hedef birlikteyse toplamı büyük olan kazanır.
  Düşman kapsamayan nefes yalnız bir dost ayağa kalkacak ya da dirilecekse atılır.
- **Genel veri alanları:** `kip`, `kipler`, `sarj`, `dostIyilestir` {hp, engelsiz, diriltir}, `direncYokSay`, `herZayiflik`, `saveEk`, `surum`, `adTr`; kodda yaratık adı yok. Olayda eylem hep İngilizce `label` ve `shape` (line/cone); efekt bağlaması ayrı görevde.
- **Kayıt 44:** `healed.engelsiz`, `hp_adjusted.bedensiz`, `map_effect.bedensiz`, `save_resolved.herZayiflik`, `life_restored.to`.
- **Dirilenin yeri (kullanıcı kararı):** altıgeni doluysa gövdesinin sığdığı en yakın boş altıgende dirilir (`src/battle/dirilis.ts` `dirilisYeri` ← `appearSpot`; `life_restored.to`). Aynı hata diriltme büyülerinde de vardı
  (Revivify ve aynı yoldan geçenler); 171 kapısıyla onlarda da düzeldi, 170 ve altı aynı. Üst üste ölmüş iki dost ayrı altıgenlerde kalkar.
- **Atomlarına ayrılma (kullanıcı kararı):** Judgment ve Ten Seals'ta hedefi 0 HP'ye kuvvet de ışıltı da indirse işler (171+; `a2ZeroHpEvents`). Kurtarması başarılı olan eskisi gibi: 0 HP'ye inerse ölmekte kalır, atomlarına ayrılmaz.
- **Test çakışması kuralı (kullanıcı kararı, kalıcı):** iki tarafın da yalnız beklenen sürüm sayısını artırdığı test çakışmasında büyük olan sayı kalır, sorulmaz. İki işin aynı numarayı sahiplenmesinde yine durulur.
- **Kalanlar (dokunulmadı):** ikinci hasar türü (radiant/thunder) Ten Seals Core delmesini ve süren etki direncini kullanmıyor; bedeni yutan başka canavar ekleri (Gibbering Mouther) `bedensiz` yazmıyor.
- **Doğrulama:** typecheck, ilgili testler, build (ana parça 464,22 kB / 500), 160–170 imzaları dört senaryoda 5 ft ve 3 ft ızgarada aynı (1 tohum), `check:harita` geçti (166 satır). Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı. Denge ayarı yapılmadı.
## MAHSER-YOL-A PR3 pilot: Hodbin ve Yavuz ayarı (2026-12-22; kural sürümü 165 aynı, SAVE_VERSION aynı)

- **Yapay zekâ (yalnız `canavarTabani` olan kâğıt):** bu tur hazır yeteneği ya da erişebileceği bir düşman varken eylemini Bless'e harcamaz. Abjure Foes yalnız etkisi hiçbir düşmanda sürmüyorsa ve menzilde
  korkmamış, bağışık olmayan en az iki düşman (tek düşman kaldıysa bir) varsa aday. Dört senaryonun karar imzası aynı (Çöl 833c031f, Kale 88f70c51, Mağara eee527e1, Orman 92d76562).
- **Hodbin:** +100 HP (437), turda 3 efsanevi hak, eylem Taç Kıran. Vuruş canavar saldırısı yolundan gider: sınıf ekleri (Radiant Strikes, Smite) işlemez. Önceki denemede (%7, 30 tohum) işliyordu.
  Diğer 7 iblis aynı şablonla başlar (`harita/belgeler/BOSS-PROFIL-SEMA.md`).
- **Yavuz:** 16. seviye %19 verdi; tek ek tur can ekiyle: −50 HP (247). `canEk` artık −200…500 (0 olmaz).
- **Sonuç (100 tohum):** Hodbin kadrosu %15 (hedef %5–15), tek başına %1; Yavuz kadrosu %31 (hedef %25–35), tek başına %69. Tablo ve katkı payları `DENGE.md`.
- **Süre (telefon tahmini, kadroyla 8'er savaş, boş makine; ort. / p95 / en uzun ms):** Hodbin 152 / 628 / 1012, Yavuz 177 / 592 / 1128. Hodbin'in 2911 ms'lik yürüyüşü adım maliyeti önbelleğinin
  aynı savaşçının iki kopyası arasında silinmesindendi; ayrıca yaratığa bağlı alanın gövde sorusu durum başına bir kez (`movement.ts`, `zones.ts`; sonuç aynı).
- **Ayar sırası:** yapay zekâ hatası → can eki → efsanevi eylem → sınıf seviyesi (11–20); kayıt başına en çok 2 tur, deneme 30, son ölçüm 100 tohum.
- **Jeton:** `boss-gorsel.json` `mahser` bölümü (`iblis-hodbin`, `melek-cesaret`); görsellere dokunulmadı. Dungeondex boss listesine eklenmedi (istenmedi).
- **Ölçüm aracı:** `sim:boss -- --katki` (`src/sim/katki.ts`).
- **Test listesi:** altı eski kâğıt boss regresyonu canavar tabanlı kâğıtları gezmez (kayıtlar altınlardan sonra eklendi); altınlar değişmedi.
- **Doğrulama:** typecheck, build (ana parça 464,01 kB / 500); motor, kural ve veri 5498 geçti, 1 atlandı; 64 regresyon dosyası 326/326. Tam `npm test` çalıştırılmadı; `check:harita` ve `check:ses`: dokunulmadı.
## YZ-BAGISIKLIK: yapay zekâ boş saldırmaz, bıraktığı yere dönmez (2026-12-22; kural sürümü 170, SAVE_VERSION 43 aynı)

- **Kapsam (kullanıcı kararı):** yalnız yapay zekâ kararı, iki taraf, genel kural; yaratık adına özel kod yok. Oyuncu komutları ve motor kuralları aynı. 167 ve 168 başka işlere ayrıldı.
- **Boş saldırı:** hedefin hasar türüne ya da büyüsüz silaha bağışık olduğu, 0 hasar verecek ve hiçbir etki (durum, süren etki, itme, ışınlama) bırakmayacak saldırı aday değil (`src/battle/ai/bagisik170.ts` `bosSaldiri`). Ek hasar (alev, Sneak Attack) motorun kuru çalıştırmasından okunur.
- **Boş sayılmayan:** ek etkisi olan vuruş (Prone, itme); smite, Eldritch Smite ya da Stunning Strike'a kapı açan yakın dövüş isabeti. Silah ustalığının Sap ve Vex işareti etki sayılmaz.
- **Menzilli sayılma:** bütün menzilli silahları boşa gidecek karakter düşmandan uzak durmaz, yaklaşır.
- **Geri dönüş:** yaratık bu tur bıraktığı yere aynı irtifada dönmez. Kural istisnasızdır: vurup eski yerine çekilme de yok. İz `Combatant.turIzi`; reducer hareket ve atlamada yazar, tur bitince siler, olay yok.
- **Tek kapı:** ikisi de `ai.ts` `tryCmd` içinde (`yz170`).
- **Sonuç** (Kara Malek, 20 savaş): 0 hasarlı isabet 472 → 0, geri dönüş 327 → 0; **bitmeyen savaş 4 → 6, yani kilit açılmadı**. Kalan neden karşı hasar: yapay zekâ Kara'ya vurmayı kendine zarar sayıp itmeyi seçiyor (DENGE.md). Çözümü kullanıcı kararı.
- **Doğrulama:** 160–166 ve 169 imzaları dört senaryoda, 5 ft ve 3 ft ızgarada aynı.

## EFEKT-KESIM-1d: canavar alanlarında da %65 opaklık sınırı (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- 1c'nin sınırı (yarıçapı 30 ft'ten büyük alan en çok %65 opak) EFEKT-BAGLA-1'in ayrı yoldan çizdiği canavar alanlarına da uygulanıyor. Tek kural ve tek veri: `fxPlan.ts` `bigArea` + `buyukAlan`; `monsterFx.ts` ona `Kit.limit`
  ile ulaşıyor, kendi sabiti yok.
- Yarıçap büyülerdeki gibi: çizimin merkezinden alanın en uzak altıgenine. Yayılımda (emanation) yaratığın gövdesi de sayılır.
- Gerçek motorda sınıra girenler: Captive Dragon Crushing Presence ve Wing Storm; Dragon of Hexonia Sovereign Presence; Ocean-Nightmare Ink Cloud; Titan of Nightmare Abyssal Toxic Ink; Alphawyrm Tidal Surge; Mire Catfish Shock;
  Harpy Luring Song; Sphinx of Lore Mind-Rending Roar; Sphinx of Valor First Roar; Rakshasa Baleful Command. Koniler ve çizgiler 1c'deki gibi kapsam dışı.
- Görünüm: `harita/belgeler/EFEKT-KESIM-1/canavar-alan.jpg`. Doğrulama: typecheck, ilgili testler ve build. Tam `npm test` ve `check:harita` çalıştırılmadı; `check:ses`: dokunulmadı.
- **Kalıcı birleştirme kuralı (kullanıcı kararı):** iki tarafın da yalnız içe aktarma (import) satırı eklediği çakışmada iki satır da tutulur; typecheck geçiyorsa sorulmaz. Başka kod çakışmasında durulur.

## EFEKT-KESIM-1c: Fire Storm büyük örtüşen alevlerle, büyük alanlarda opaklık sınırı (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Fire Storm:** 1b'nin altıgen başına alevi kalktı (duvar kâğıdı gibi görünüyordu). Seçilen şekle kırpılmış, yumuşak kenarlı kor tabanı; üstünde altıgenlerin yaklaşık üçte birinden çıkan alevler
  (`src/ui/fx/flames.ts`, ayar `buyu.fire-storm.dose.alev`/`kor`). Yer, boy (1,6–2,6 altıgen en), ayna ve 0–300 ms gecikme altıgenden hash ile: aynı seçim hep aynı görünür. Öndeki satır üstte çizilir;
  bunun için alevler normal karışımda.
- **Taşma:** alevin görünen gövdesi (ölçülmüş silüet) şeklin dışına en çok yarım altıgen taşar. Sığmayan alev önce içeri çekilir, sonra küçülür; tek sıra şekilde 1,4 altıgene kadar iner (1,6 orada yarım altıgeni aşıyor).
- **Bütçe:** her alev ve kor tabanı ayrı animasyon sayılır (ekranda 12). En çok 10 alev; başka efektler yer tutuyorsa azı çizilir, kalan yerde yalnız kor. Sınıra takılan geniş alanda (3 ft ızgarada tam alan 111 altıgen)
  alevler aralığın büyük yarısından. 4 ve daha az altıgende tek büyük alev.
- **Ölçü haritanın kendi altıgeni:** 3 ft ızgarada da "üçte bir" ve "1,6–2,6 altıgen" aynen (Claude; 5 ft'e çevrilince alevler az ve iriydi).
- **Hareketi azalt:** kor sabit, her alev kendi karesinde (üç kareden hash ile); animasyon yok.
- **Büyük alan (kullanıcı kararı):** yarıçapı 30 ft'ten (6 adet 5 ft altıgen) büyük patlama en çok %65 opak (`buyukAlan`): Meteor Swarm, Sunburst, Freezing Sphere, Circle of Death. Meteor Swarm'da sınır dört patlamanın
  birleşiminde. Sınır ft ile: 3 ft ızgarada 20 ft'lik Fireball da 6 altıgeni aşıyor ama kapsam dışı. Koniler ve kalıcı zeminler kapsam dışı.
- **Aynı "her altıgende aynı kare" görünümü (yalnız liste, dokunulmadı):** (1) duvarlar, altıgen başına aynı parça aynı karede: Wall of Fire, Force, Ice, Stone, Thorns, Wind Wall, Blade Barrier, Prismatic Wall, Çizili Duvar;
  (2) ışınlar, parçalar uç uca aynı karede (uzun hatta belirgin: Lightning Bolt, Sunbeam, Gust of Wind; kısa: Eldritch Blast, Ray of Frost, Scorching Ray gibi); (3) işaret karoları (`SpriteZone` `MarkTiles`), aynı karo
  birlikte nabız atar. Yüzey yamaları altıgen başına faz farklı; deprem yarığı ve su 3–6 altıgenlik aynalı karo.
- **Doğrulama:** typecheck, 324 ilgili test, build (ana parça 464,07 kB / 500), `e2-dogrula` 222/222 ve `check:harita` (166 varyant) geçti. Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı.
  Görünüm: `harita/belgeler/EFEKT-KESIM-1/buyuler-3.jpg` (büyük alanlar en parlak anında).
## KARA-MALEK-KAGIT: Malek yedi hâlli kâğıt düşman (2026-12-22; kural ve kayıt sürümü aynı; TASLAK)

- **Malek canavar kaydı değil, kâğıt düşman** (kullanıcı): yedi hâl `data/kagit-dusmanlar.json`'da, `canavarTabani` kullanılmaz. Kızıl (Fire), Ak (Cold), Altın (Lightning/Thunder), Yeşim (Poison/Acid),
  Mor (Psychic), Azurit (Force + silah) ve son hâl **Kara Malek** (Necrotic).
- **Bağışıklık:** yedisi büyüsüz silaha, Kara ayrıca 6. seviye ve altı büyüye. Yedisi de turda birden çok tepki kullanır (her yaratığın turunda bir; "en çok üç" sınırı motorda yok).
- **Çekirdek:** Yakan Söz Kızıl'da, Sözü Kesen Ak'ta, Kayma Altın'da, Geri Tepen Kabuk Yeşim'de, Fısıltı Seli Mor'da, Felç Eden Dokunuş Azurit'te; altısı birden Kara'da. Sözü Kesen planlı, ötekiler kısmi.
- **Eşya yok:** büyülü eşya, imza eşyası, iksir ve ganimet verilmez.
- **Hedef (kullanıcı):** ilk altı savaş dinlenmesiz, birikimli 90/80/70/50/40/30 (kaynak tasarrufu); sonra uzun dinlenme; Kara taze partiye karşı %20 (var gücüyle savaş).
- **Değerler (ölçümle):** can eki sıraya bağlı (`data/boss-kademe.json`): 1–6 için 168, Kara için 300. Taze partide altı hâl %85–98, Kara %21.
- **Açık:** dinlenmesiz zincir hedef eğrisine ulaşmıyor, karar kullanıcıda. Kara'nın savaşlarının %32'si bitmiyor (`harita/belgeler/KARA-MALEK-KAGIT.md` bölüm 3); düzeltme önerildi, uygulanmadı.
- **Yalnız not:** Serüven'de altı hâlden sonra Kara'nın teklifi; kabul edilirse savaşsız "Lich Sonu". Kurulmadı.

## EFEKT-BAGLA-1: canavar eylemleri depodaki efektlere bağlandı (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Tek tablo:** canavar ve kâğıt boss eylemleri `data/canavar-efekt.json`, çizim `src/ui/fx/monsterFx.ts`. Sıra: büyü ve nefes tablosu, sonra eylemin adı, sonra hasar türü kuralı. Oyuncu karakterinin eylemleri kapsam dışı.
- **Sonuç** (CANAVAR-EFEKT-TARAMA): A 150 → 36, B 114 → 37. #200 ile 22 satır, bağlamayla 169 satır kapandı. A'da hiç çizilmeyen satır kalmadı.
- **Aura rengi etkisinden:** düşmana hasar, korku, zayıflatma ya da engel veren aura kırmızı (hasar türünün kendi rengi varsa o), içeri çeken girdap, dosta yarayan altın. Cursed Oathbreaker, Gamma, Pit Fiend ve Pit Fiend tabanlı kâğıtlar aynı kuraldan.
- **Psişik ve ses ışını** tonlu `isin-isik`: Delta'nın nefes sprite'ı #202'de yelpaze olduğundan düz ışında kullanılamaz (test korur).
- **Yutma saldırısı** menzili olsa da mermi atmaz; üstüne sıçrayan yaratık da.
- **Doğrulama:** her bağlama gerçek motorda en az bir kez çizilir (142/142, `data/canavar-efekt-dogrulama.json`); eksik anahtar testi kırar. Soğuk ve asit mermisi hazır yaratıklarda yok, özel canavar için duruyor ve türü değiştirilmiş saldırıyla doğrulandı.
- **Kalan görsel:** taramadaki 40 öneriden 11'i, iki sayfa (`harita/belgeler/CANAVAR-EFEKT-TARAMA.md` §8).
## MESAFE-GOVDE-3: hedefin yanına varış, yüzeyler ve yapay zekâ aramaları gövdeden (2026-12-22; kural sürümü 169, SAVE_VERSION 43 aynı)

- **Kapı:** `src/battle/govde169.ts` `govde169On`: sürüm 169+ ve altıgen 5 ft'ten ince. 5 ft ızgarada 169 = 166; 166 ve altındaki kayıtlar aynı. 167 ve 168 başka işlere ayrıldı.
- **Varış yeri (kullanıcı kararı):** hedefin yanına ışınlanma ve sıçrama, çağırmanın ortak yer arayıcısıyla hedefin gövdesinin dışında, tam bitişik ve gelenin bütün gövdesi sığacak biçimde (`cagriYeri165.ts` `yanindaYer169`).
  Bağlananlar: canavar sıçraması ve koşusu (Leap, Trampling Charge), takip, Arcane Prowl, Deathly/Radiant Teleport, canavarın Tree Stride'ı, Whirlwind of Sand, İnfazcı ve Hızır'ın "yanına geç" güçleri,
  Dimension Door yoldaşı, Spiritual Weapon'ın gücü, yapışık yaratığın takibi, mideden çıkış, ek paketin yaklaşma/uzaklaşma ışınlanmaları. Yer yoksa hareket olmaz (gövdenin içine konmaz).
- **Yüzeyler (kullanıcı kararı; K69 kuralı):** element dokunuşu ve yüzeyde durma yaratığın kapladığı altıgenlerden, yaratık başına bir kez (`ayak169`): tepkime, gres tutuşması, "suda / buzda / çalılıkta" koşulları, lav kenarı, yükselen lav,
  batak ve ağır zırhla batma, girdap, yürüyen merdiven, kale kapısı bölgeleri, alan direnci ve siperi. Işınlanma, itme, düşme ve tırmanmayla varışta da gövdenin değdiği her zemin türü bir kez işler (`arrivalEnterEvents`; eskiden yalnız çapa).
  Batma sayacı bütün gövde sudan/bataktan çıkınca sıfırlanır; bataktan çıkan yaratık bütün gövdesi sağlam zemine sığan yere konur.
- **Yapay zekâ (kullanıcı kararı):** yaklaşma alanı, duvar/kapı yolu, kaçış, en yakın düşman, nesneye ve sivile yürüme, uçuş yerleri ve risk puanı gövdeden. Bulunan hata: yaklaşma alanı 163'ten beri düşmanın gövdesini sayıyor,
  yaklaşanınkini saymıyordu; Huge yaratık Large düşmanı erişilemez sanıp düz mesafeye düşüyordu. Yürüyüş yolu (oyuncununki de) tehlikeli altıgenden bütün gövdeyle kaçınır; kaçınamıyorsa eskisi gibi en ucuz yol.
- **Çapadan kalanlar (bilerek):** batma/su altı (`isUnderwater`, `inWater`), sessizlik, yoğun örtü ve ışık seviyesi, sıcak/soğuk barınağı, hedef altıgenine varma (`reach`/`retrieve` çıkışı) ve devriye noktası, merdiven altıgeni,
  duvar ve kafes yerleşirken itilen yaratığın çıkış yeri, yer takası, kat değişimi. Bunların kuralı "yaratığın çapası bu altıgende mi" diye tanımlı ya da ayrı bir karar ister.
- **Ölçüm:** 5 ft matris 6615/6615, 3 ft matris 6614/6615 (166 ile aynı; kalan tek satır Thunderwave sahnesinin ölçüm kusuru). 160–166 imzaları iki ızgarada, dört senaryoda 169 öncesi ağaçla aynı; 5 ft'te 169 = 166.
  On beş haritada birer savaş (on dördü 3 ft) 169'da çökmeden bitti; bu bir denge ölçümü değil. Yapay zekâ karar süresi 3 ft fikstürde aynı düzeyde (ortalama 127 → 124 ms, tek savaş).

## EFEKT-KESIM-1b: nefes ve alan efekti düzeltmeleri (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Alfa ve Delta:** çizimde üç tam kalınlıkta ışın çıkışta üst üste binip beyaz üçgen yapıyordu. Yelpaze artık kesimde (`yelpaze`: açı, çıkış/uç kalınlığı): ışınlar ince başlar, uca doğru açılır, araları boş.
  Çizimdeki `fan` yolu ve `nefes.yelpaze` verisi kalktı.
- **Sigma:** soluk ikinci patlama nefes değildi; `attr20-cha` (Attribute 20 Lock, 60 ft sürekli aura) halkasıydı. Halka çizilmez (`auraGizle`); mekanik ve tehlike katmanı aynı. Öteki taş ejderhası halkaları duruyor.
- **Omega:** koyu duman ekran karışımında kayboluyordu: normal karışım, ham renk, yoğunluk ×3.
- **Gold Fire:** yeni `gama` kesim alanı; orman zemininde ortalama parlaklık 208 → 181 (Red Fire 181), aşırı parlak piksel %27 → %0.
- **Black asit:** yeni `renk` kesim alanı soluk pikselleri yeşile çeker (parlaklık aynı); dört yaşın ortak sprite'ı.
- **Fire Storm:** seçilen her altıgende bir alev (`dose`); en çok dört animasyon, altıgen sayısından bağımsız.
- **Öteki alan büyüleri:** içerik en uzak altıgene ulaşacak kadar büyütülür (`alanIcerik` ← `node scripts/efekt-icerik.mjs`). Eksik kalanlar: Sunburst, Freezing Sphere, Ice Storm, Vitriolic Sphere, Circle of Death, Weird,
  Fireball, Faerie Fire. Thunderwave küpü nişan altıgenine değil alanın ortasına oturur. Meteor Swarm dört noktada da patlar (eskiden yalnız hedef jetonlarda meteor). Kalıcı zeminler ve Forcecage zaten kaplıyordu.
- **APK (kullanıcı kararı):** yeni sayfalarda 6 kare, jeton üstü 192 px, alan ve koni 256 px kabul. q75 şimdilik yok.
- **Doğrulama:** `birlesik` ile eşitlendikten sonra typecheck, 322 ilgili test, build (ana parça 464,01 kB / 500) ve `check:harita` (166 varyant; biri zaman aşımından sonra ikinci denemede) geçti. `e2-dogrula` 222/222 (eşitlemeden önce);
  172 şerit yeniden kesilince aynı. Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı.
  Görünüm: `harita/belgeler/EFEKT-KESIM-1/nefesler-2.jpg`, `buyuler-2.jpg`.
## MESAFE-GOVDE-2: auralar ve kalan "N ft içinde" denetimleri gövdeden, Flaming Sphere büyük hedefe çarpar (2026-12-22; kural sürümü 166, SAVE_VERSION 43 aynı)

- **Kapı:** `src/battle/mesafe166.ts` `mesafe166On`: sürüm 166+ ve altıgen 5 ft'ten ince. 5 ft ızgarada (çok altıgen açıkken de) 166 = 165; 165 ve altındaki kayıtlar aynı.
- **Flaming Sphere (kullanıcı kararı):** küre hedefin gövdesinin dibinde durup çarpar; Large, Huge ve Gargantuan hedefe de. Eskiden duracağı yer hedefin çapasının komşularında aranıyordu, orası büyük gövdenin içiydi.
- **Auralar (kullanıcı kararı; SRD Emanation):** sahibin gövdesinin kenarından. K69'un "aura sahibin çapasından" kararı 3 ft'te geçersiz, 5 ft'te sürer.
- **"N ft içinde" denetimleri (kullanıcı kararı):** dokunma, nesne kullanma, çağrıya komut, efsanevi eylem, canavar yeteneği, ek paket, imza, yapay zekâ süzgeçleri ve arayüz önizlemesi tek işlevden (`uzak166`).
  Yaratıktan çıkan ışık ve patlama alanındaki isabet de gövdeden. 3 ft'te iki Medium'un çapaları bitişikken en az 2 altıgen uzak olduğundan dosta iksir gibi eylemler hiç tutmuyordu.
- **Tararken bulunan ve aynı kapıyla düzeltilenler:** Aura of Protection, Countercharm ve Pass without Trace'in menzili sabit altıgen yazılıydı (10 ft = 2 altıgen; 3 ft'te 6 ft ediyordu), artık ft'ten; Shove'un
  yönü bitişik konumların çoğunda bulunamıyordu; hücum hiç tutmuyordu; çekilen yaratık çekenin gövdesine çarpıp ikisine de çarpma hasarı yazdırıyordu.
- **Çapadan kalanlar (bilerek):** yaratığın kendi hareketi, itme/yaklaşma yönü, yakınlık sıralaması, yapay zekâ puanları, devriye noktası.
- **Kalan (ayrı iş):** hedefin yanına varış yeri aramaları ve yapay zekânın duvar/kapı yol araması hâlâ çapanın komşularına bakıyor; yüzey tepkimesi yalnız çapaya bakıyor. Liste PR açıklamasında ve `harita/belgeler/MEKANIK-MATRIS-3FT.md`.
- **Ölçüm:** 5 ft matris 6615/6615, 3 ft matris 6614/6615 (165 ile aynı). 160–165 imzaları iki ızgarada, dört senaryoda 166 öncesi ağaçla aynı. Üç boss'un yoklaması `harita/belgeler/DENGE.md`'de, ayar yapılmadı.

## SECICI-BOSS-GORUNUR: Mühür Ruhu, taş ejderhası ve Kadim kayıtları düşman seçicisinde (2026-12-22; yalnız görünürlük, kural ve kayıt sürümü değişmedi)

- **Kullanıcı kararı:** 59 kayıt (30 Mühür Ruhu, 20 taş ejderhası, 9 Kadim) Game Master düşman seçicisinde görünür; önceden yalnız Boss Atölyesi
  şablonu ve simülasyondaydı. Sonda ayrı katlı grup; ortam verileri olmadığı için her haritada listelenir. Canavar verisi aynı.
- Taş ejderhasının satırında savaştaki (denge katmanlı) can ve AC yazar, Dungeondex ile aynı kaynak (`gemTam3Monster`).
- Aynı adlı ikinci kayıt (Dragon of Hexonia b, Cosmic Phoenix savaş varyantı) "2. görünüm" etiketi alır. Dragon of Hexonia kaydındaki
  "yalnız dost" notu durur; seçiciden düşman olarak eklenebilir.

## CANAVAR-EFEKT-TARAMA: özgün yaratıkların efekt taraması (2026-12-22; yalnız belge, kod/veri/görsel değişmedi)

- **Belge:** `harita/belgeler/CANAVAR-EFEKT-TARAMA.md` ve `.csv` (153 özgün yaratık, 874 satır; Mahşer kadrosu 136 satır). Eylemler savaş motorunda oynatıldı, ekranda gözle bakılmadı.
- **Bulgu:** canavara özel efekt tablosu yok, hepsi hasar türünden ya da olay cinsinden ortak efekt. A (çizilmiyor ya da yalnız yan izi) 150 satır, B (çiziliyor ama anlatmıyor) 114, C (ortak efekt yetebilir) 374.
- **Gereken yeni görsel (öneri):** A 17, B 20; isteğe bağlı vuruş 5; Mahşer 3. A ve B'nin 90 satırı yalnız bağlamayla kapanır. Sıra ve adlar kullanıcı kararı bekliyor.
- **Bulunan hata:** 3 ft haritada Huge yaratığın bitişik çağırması çalışmıyordu (`monsterAbilities.ts` `summonEvents`); MESAFE-GOVDE-3FT (PR #197, kural sürümü 165) ile düzeldi.
- **Sonrası:** sayılar EFEKT-KESIM-1'den (PR #200: 33 büyü, 20 ejderha nefesi) öncedir. Kara Malek (KARA-MALEK-KAGIT) ve Cuggul (CUGGUL-KAYIT; "mantar boss" = biyom Cuggul'unun 4. hâli) kayıtları gelince ayrıca taranmalı.
- **Doğrulama:** typecheck, test ve build çalıştırılmadı (yalnız belge). `check:harita`, `check:ses`: dokunulmadı.
## MESAFE-GOVDE-3FT: 3 ft ızgarada mesafe gövdeden, çağrı yeri gövdenin dışında (2026-12-22; kural sürümü 165, SAVE_VERSION 43 aynı)

- **Kapı:** `src/battle/mesafe165.ts` `mesafe165On`: sürüm 165+ ve altıgen 5 ft'ten ince. 5 ft ızgarada (çok altıgen açıkken de) ve tek altıgenli gövdede sonuç 164 ile aynı.
- **Beş mesafe hatası (kaynak: 3 ft matrisi):** Arcane Hand'in 5 ft'i, yaratığa bağlı alan (Conjure Elemental, Spirit Guardians, canavar alanları, ışık), Tree Stride'ın ağaca bitişikliği ve
  duyu menzilleri (Blindsight, Truesight, Tremorsense…) gövdenin en yakın altıgeninden; Control Water girdabı ft toplanıp bir kez yuvarlanır (slot 7: 24 ft).
- **Çağrı yeri (kaynak: CANAVAR-EFEKT-TARAMA, `src/battle/cagriYeri165.ts`):** boş yer çağıranın gövdesinin dışında, çağrılanın bütün gövdesi sığacak biçimde aranır. Bone Keeper, Leech Mother ve
  Walking Grove 3 ft'te hiç çağıramıyordu. Aynı kalıptan taranıp düzeltilenler: Orc Hornblower, Horned Huntsman, Mirage, Wraith, Treant, Cerbones iskeletleri, Gonca-i Bükrek kıvrımları, Living Inn/Throne kalbi,
  Cursed Executioner'ın saklı başı, jöle ve uzuv bölünmesi, ek paket `cagir` ilkeli, haritanın çağrıları (kum pususu, ork takviyesi, kemik yığını, buz mühür).
- **Değişmeyenler:** büyüyle çağırma (K69'dan beri gövdeye bakıyor), cesetten/yerinde kalkanlar (likantrop, vampir, Ember Egg, Finger of Death).
- **Ölçüm:** 5 ft matris 6615/6615 (aynı), 3 ft matris 6583 → 6614 (32 yanlış → 1: Thunderwave, sahne kusuru). 160–164 imzaları iki ızgarada, dört senaryoda 165 öncesi ağaçla aynı.
- **Denge ayrıca ayarlanmadı:** 3 ft'te 10 tohumluk yoklama (Normal liste, parti kazanması 164 → 165): Bone Keeper %100 → %100, Leech Mother %0 → %40 (çağırmaya eylem harcıyor),
  Walking Grove %0 → %0. Listeler 3 ft'te zaten hedef aralığın (%45–65) dışında; 10 tohum kesin sonuç değil.
- **Düzeltilmedi (kullanıcı kararı):** Flaming Sphere'in Large+ hedefe çarpması, etki auralarının merkezi (`auraGap`, K69), dokunma ve "N ft içinde" denetimlerinin bir bölümü, yüzey tepkimesinin yalnız çapaya
  bakması. Liste `harita/belgeler/MEKANIK-MATRIS-3FT.md`.

## MAHSER-YOL-A PR2b: ek zarlar tek hasar örneği, tabanlı bossun karar süresi (2026-12-22; kural sürümü 164 aynı, SAVE_VERSION 43 aynı)

- **Elmas Kabuk (kullanıcı kararı):** hasar örneği saldırının toplam hasarıdır. Smite ve paketin kurtulmasız isabet hasarı, vurduğu isabetle toplanıp eşiğe karşı denenir; toplam geçerse önce kesilen silah hasarı
  da işler, geçmezse ikisi de sıfırdır. Force ve psychic eşiğe sayılmaz, geçer. PR2'deki "Smite kendi örneği sayılır ⚠" kararı geçersiz. Kurtulmalı ekler ve başka hedefe giden hasar ayrı örnek kalır.
- **Uygulama:** son isabetin izi `economy.kabukVurus` (yalnız kabuklu hedefte); yeni olay yok. Kabuksuz hedefte sonuç aynı.
- **Karar süresi (yalnız tabanlı boss):** eski kural zincirinin yerine ucuz yer denemesi, en çok iki silah hedefi, tek Hellfire seçeneği, tek Multiattack hedefi; Attack sürerken kalan saldırılar yeniden tartılmaz;
  önizleme 13 yerine 6 çalıştırma. Herkes için aynı sonuçlu önbellekler (`reachable`, paket ilkelleri, aura eşitliği).
- **Süre (telefon tahmini ×4, boş makinede tek süreç, 6'şar savaş; ort. / p95 / en uzun ms):** Cebin 192 / 501 / 938, Hodbin 166 / 594 / 659, Yavuz 113 / 510 / 906, Duru 78 / 244 / 315. Hedef (250 / 1500) **tutuyor**.
  Başka yükle paralel ölçümde Cebin 271–429 / 2780–2958'e çıkıyor; ölçüm tek süreçte yapılır.
- **Güç:** aynı 6 tohumda parti kazanması PR2 ile: Cebin 2/6 = 2/6, Hodbin 4/6 ↔ 2/6 (küçük örnek).
- **Zırh (Cebin, 15 savaş):** ıskalama %8 (57/674), sıfırlanan isabet %29 (182/617; uyarı sınırı %50), kesilen hasar %49.
- **Doğrulama:** typecheck ve build (ana parça 464,01 kB / 500); motor, kural ve veri testleri 5436/5436; 64 regresyon dosyası 324/324; eski 20. seviye savaşın karar imzası aynı (88f70c51). Tam `npm test` çalıştırılmadı;
  `check:harita` ve `check:ses`: dokunulmadı.

## EFEKT-KESIM-1: büyüye özel 33 efekt ve ejderha nefesleri (2026-12-22; yalnız görünüm, kural ve kayıt sürümü değişmedi)

- **Kesim:** dokuz sayfa (`efekt-ozel-*`, `data/efekt-kesim.json`) → 53 şerit (`public/efekt/`, 6,53 MiB). Tepe karesi hücre kenarına değen satırlarda `yumusat` geniş
  (Heal'de kenar başına). Yeni kesim alanları: `kesim: "aralik"` (ölçülen panel sınırları), `atla`, `ayna`, `kama` (nefes konisi: alfa SRD konisine yumuşak kenarla sınırlanır).
- **giant-insect kesilmedi** (`atla`: kelebek çizilmiş); büyü eski genel çağırma efektinde. Yeni sayfa gelince `atla` kalkar, `cagirRenk` satırı eklenir.
- **Kesim betiği düzeltmesi:** `importEffects`, `sprite-esleme.json`'da efekt bölümlerinden sonra gelen anahtarları (`seyirci`) siliyordu; artık korunur.
- **`efekt-rozet-hipnoz` sabitlendi:** depodaki dosya ham sayfadan kesilmemişti; ilk kesimin webp'si açılıp 4. ve 5. karesinin alfası düşürülmüş ve yeniden kodlanmıştı (KUCUK-ARTIKLAR-2 B3; aynı işlem
  tekrarlanınca bayt bayt aynı çıkıyor). Taze kesim bir kez sıkıştırıldığı için farklıydı. Kesim kaydında `koru: ["rozet-hipnoz"]`: dosya varsa üzerine yazılmaz, kaydı yine üretilir. `klasor` alanlı
  35 sayfa geçici klasörde yeniden kesildi: 172 şeridin hepsi depodakiyle bayt bayt aynı. Bilerek yenilemek için ad `koru`'dan çıkarılır.
- **APK boyutu:** 6,53 MiB ham boyut; APK'nın webp sıkıştırmasından sonra 6,33 MiB. Sonraki efektler için kalite/boyut önerisi `harita/belgeler/APK-BOYUT.md` §6 (uygulanmadı).
- **Büyüler:** 33 büyü kendi efektinde. Koruma, iyileştirme ve darbe efektleri genel efektin yerine geçer ve yalnız etkilenende oynar; Vampiric Touch hem kurbanda hem can alan büyücüde. Stinking Cloud'un alanı
  yüzey olduğu için `zeminYuzey`: doku yalnız yüzey hâlâ zehirken çizilir.
- **Nefes tablosu:** `efekt-baglama.json` `nefes` (canavar kimliği + eylem adı → sprite; `breathSprite`, `fxPlan.ts`): 10 SRD ejderhasının 15 nefesi, 5 taş ejderhasının nefesi. Boy ve çizgi kalınlığı
  eylemin alanından; yaş evresi için ayrı satır yok. Hasarsız nefesler (uyku, itme, yavaşlatma, zayıflatma, felç) ilk kez çiziliyor. Wild Shape/Shapechange biçiminde biçimin nefesi.
- **Alfa ve Delta:** çizimleri ışın, eylemlerinin alanı koni: aynı çıkıştan üç ışınlık yelpaze (`yelpaze`), koniye kırpılı.
- **Değişmeyen:** Dragon's Breath, Dragonborn nefesi, çağrı ejderhası ve öteki canavar nefesleri hasar türünün genel konisinde/ışınında (renksiz özel koni sayfası sonra).
- **Doğrulama:** `e2-dogrula` 222/222; typecheck, ilgili testler (34 dosya), build (ana parça 464 kB) ve `check:harita` (166 varyant) geçti. Görünüm: `harita/belgeler/EFEKT-KESIM-1/` (18 nefes, 12 büyü). Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı.
## MATRIS-SAHNE: mekanik matris kendi 5 ft haritasında, 3 ft ayrı ölçülüyor (2026-12-22; sürüm yok, oyun kodu aynı)

- **Sorun:** matris sahnesi `kale-onu` haritasıyla kuruluyordu. Harita 145'ten beri 3 ft altıgenle açılıyor, konumlar ve beklenenler 5 ft altıgenle yazılıydı; 162'de 295 satır yanlış
  göründü ("doğruluk %95,5"). Motor hatası değildi.
- **Karar:** sahne kendi düz 5 ft haritasında (`src/sim/matris/izgara.ts`; başka ızgaraya kayarsa hata verir). 162 ve 164'te 6615/6615. Geçmişteki "GECE-TAM-TEST" kaydı yeni ölçümle değişti.
- **3 ft sahnesi:** `--izgara 3`; aynı satırlar, konumlar ft'ten çevrilir, mesafe gövde kenarından. 162, 163 ve 164'te 6583/6615. Gece koşusunun parçası değil.
- **Kalan 32 satır:** 31'i beş motor hatası (Arcane Hand 13, Control Water 8, Conjure Elemental 4, Blindsight 4, Tree Stride 2), 1'i sahne kusuru (Thunderwave). Hiçbiri düzeltilmedi, kullanıcı
  kararı bekliyor. Ayrıntı `harita/belgeler/MEKANIK-MATRIS-3FT.md`.
## MAHSER-YOL-A PR2: imza silahı, Elmas Kabuk, büyü kaynağı ve yapay zekâ (2026-12-22; kural sürümü 164 aynı, SAVE_VERSION 43 aynı)

- **Kapsam:** yalnız mekanizma ve fikstür. Oyuna kayıt girmedi (16 kayıt PR3); tabansız ve kabuksuz savaşlar değişmez.
- **Büyü kaynağı:** taban canavarın büyüsü onun DC'si ve hakkıyla, sınıf büyüsü sınıfın DC'si ve yuvasıyla; konsantrasyon tek. Sonraki turda büyücünün DC'sini okuyan etkiler sınıfınkini görür (MC3'teki ⚠ aynı).
- **Eylem seçimi (Claude):** Attack ile Multiattack aynı eylemin iki seçeneği. Rage, Smite, Sneak Attack, Kutsal Silah ve Extra Attack yalnız Attack eylemindeki imza silahına işler;
  Multiattack tabanın saf saldırısıdır. Gerekçe: SRD'de bu ekler kendi silahına ve Attack eylemine bağlı; iki set üst üste binmez.
- **İmza silahları:** 16 kayıt `data/imza-silahlari.json`; tabanın ve kâğıdın silahının yerine geçer. Kar Yemini'nde (Duru) `isabetTavan` 17 veride.
- **Hellfire:** bir Fireball yerine Hold Monster (7. seviye) ya da Wall of Fire (4. seviye). Komut 164+ her Pit Fiend'e açık, yapay zekâ yalnız tabanlı kâğıtta kullanır.
- **Elmas Kabuk (Cebin):** AC 14, dirençten önceki ham eşik 10, B/P/S direnci (büyülü dahil), force ve psychic ikisinden de geçer. Her ışın ayrı örnek, alanda hedefin payı tek örnek; süregelen hasar, aura ve
  zemin eşiğe takılmaz, yalnız direnç. Smite kendi örneği sayılır ⚠ (Claude).
- **Yapay zekâ:** iki set tek havuzda. Attack kalan bütün saldırılarıyla tartılır (eskiden tek vuruş sayılıyordu: boss iki altıgen arasında 30–50 kez gidip geliyordu, teste bağlandı). Abjure Foes tabanlı kâğıtta
  kural değil aday (yoksa üç tur üst üste kullanılıyordu). Yer taraması tabanlıda sınırlı.
- **Süre (telefon tahmini ×4; bütçe ort. 250, en uç 1500 ms; ölçümler üç süreç paralelken):** savaş geneli ortalama 192–280 ms. Yalnız boss kararı ortalama 211–496 ms, en uç 1649–6622 ms: bütçe **tutmuyor**.
  Karşılaştırma: eski bir 20. seviye savaş (`sim:yz-sure -- 1 kale --parti standart --seviye 20`) PR1'de 268 / 1765, bu dalda 260 / 1804, karar imzası aynı (88f70c51).
- **Zırh ölçümü (Cebin, 20. seviye standart parti, 15 savaş):** ıskalama %7 (56/747), sıfırlanan isabet %29 (199/691; uyarı sınırı %50), kesilen hasar %52 (ham 9231, işlenen 4425). Bu partide süregelen/aura hasarı
  çıkmadı; işlediği `tabanPr2.test.ts`'te sınanır.
- **Eski savaşlar:** 64 regresyon dosyası (323 test) altınlarla aynı. Bağlı alan denetimi (`zones.ts` `inZone`) uzaklıkla hesaplanır, sonuç aynı.
- **Tablo düzeltmesi:** `MAHSER-KADRO-TASLAK.xlsx` #192'de eski hâliyle kalmıştı; düzeltilmiş dosya bu PR'da.
- **Doğrulama:** typecheck, ilgili testler ve build geçti (ana parça 464,01 kB / 500). `src/battle` + `src/rules` ve ilgili uygulama testleri 5397/5397. `check:harita` üç haritada (col, buzul-acik, volkan) 12/12. Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı.

## SEHIR-ADI: şehrin tek görünen adı Saf Kent / Marble City (2026-12-22; yalnız görünen metin, kural ve kayıt sürümü değişmedi)

- **Kullanıcı kararı:** görünen metinde TR "Saf Kent", EN "Marble City". "Beyaz Şehir", "White City" ve "Pure City" kalktı: Serüven düğümü ve anahtarı, yerleşim adı, harita adı
  (Saf Kent Kapısı / Marble City Gate) ve açıklaması, tasma yardımı, Büyük suç uyarısı, sim senaryo adları, Human kültürü ve sürgünü, geçmişlerin İngilizcesi.
- **Kimlikler aynı:** `beyaz-sehir*`, `beyaz_sehir*`, `yer_beyaz_sehir`, `k34-beyaz-sehir-*`, `pure-city`, `kiyi/Beyaz Şehir` (veri anahtarı), dosya ve görsel adları.
- **Dungeondex:** Human kültürleri yer adı sayılır, başlıkta yalnız arayüz dilindeki ad (TR "Saf Kent", "Sur Dışı"; eskiden İngilizce ad + altında Türkçesi). Öbür soylar SD4'teki gibi.
- **Bilerek kalan:** kod yorumları, geliştirici notları, eski belgeler ve Gemini görsel prompt'ları (`harita-referans.json`).
- **Kilit testi:** `src/data/sehirAdi.test.ts` (eski ad veri ve ekran metninde kırmızı; TR/EN çiftlerinde ad doğru dilde).
- **Doğrulama:** typecheck, ilgili testler, build ve iki şehir haritasında `check:harita` geçti. Tam `npm test` çalıştırılmadı; `check:ses`: dokunulmadı.

## GECMIS-GUNCELLE: geçmiş hizalanma satırları, Korsan ve Saf Kent (2026-12-22; yalnız veri ve metin, kural ve kayıt sürümü değişmedi)

- **Hizalanma (kullanıcı tablosu):** `data/hizalanma-8eksen.json` `gecmis` satırlarında 12 geçmişin yalnız tabloda yazan eksenleri değişti, gerekçeler (TR/EN) yeni değerlere
  göre yazıldı. Geçmiş satırlarında "ortalama tam sayı" kuralı yok. `HIZALANMA-8EKSEN-TASLAK.xlsx` güncellenmedi: geçmişlerin kaynağı artık kullanıcının tablosu.
- **Yeni geçmiş (kullanıcı):** Korsan / Pirate (`akhalat-korsani`, özgün): STR/DEX/CHA, Savage Attacker, Intimidation + Acrobatics, Navigator's Tools. `kita` = `bati-kiyisi`:
  Akhalat'ın doğrudan gemi hattı (74 mil) Khadyrga'ya. Sur Dışılı, Nöbetçi, Saray Görevlisi ve Lonca Zanaatkârı eklenmedi.
- **Metin:** Soylu'da "Beyaz Şehir" → Saf Kent (EN Marble City, SEHIR-ADI; `kita` zaten Saf Kent'in sayfası), Mürettebat Khadyrga donanması ya da ticaret gemisi. Yetenek, feat, beceri ve
  alet alanları aynı.
- **Kalan on geçmişin anlatısı (kullanıcı onaylı metinler, aynen):** Mürit, Suçlu, Bilge, Asker, Madenci, Köylü, Tüccar, Soytarı, Şifacı ve Ödül Avcısı
  (TR/EN); bonus cümleleri aynı. Şehrin İngilizce adı sonradan Marble City oldu (SEHIR-ADI).
- **Kayıtlı karakter:** başlangıcı aynen kalır (`sameSources`, 13 geçmişte sınanır). Sınıfı, geçmişi, alt sınıfı ya da ırkı/soyu değiştirilirse eskisi gibi güncel tablodan
  hesaplanır.
- **Dağılım (67.431 kombinasyon, ×0,7):** True Neutral %22,9 → %25,8; en az bir ekseni ±100 başlayan %7,5 → %5,6; dokuz etiketin hepsi görülüyor (en az Lawful Evil, %1,0).
- **Doğrulama:** typecheck, ilgili testler ve build geçti. Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.
## MAHSER-YOL-A PR1: kâğıt bossa canavar tabanı (2026-12-22; kural sürümü 163 → 164, SAVE_VERSION 43 aynı)

- **Karar (kullanıcı):** Yol A üç PR'da; her birinden sonra rapor ve onay. Kural sürümü 163 YAKLASMA-163'ün (#189). Aynı işi yapan KILIT-163 dalı bırakıldı, denge ölçümü yazılmadı.
- **Ne yapar:** boss profilinde `canavarTabani` (`kimlik`, `acEk`, `dcEk`, `hasarEk`, `kapali`). Tabanın saldırıları, Multiattack'ı, yetenekleri, auraları, duyuları, bağışıklıkları ve
  efsanevi eylemleri kâğıda eklenir (`src/battle/taban.ts`, tek sabit `tabanSurum.ts`). Savaşçıda ayrı `tabanId`; `monsterId` boş kalır, canavar aramaları `formMonsterId` kapısından geçer.
- **Yorum (Claude):** AC, HP, hız ve yetenek puanında yüksek olan kalır, ekler üstüne gelir. Rage sürerken taban büyüleri kapalı (kullanıcı, SRD).
- **PR2'ye kalan:** tabanın Spellcasting büyüleri, büyü DC'si ayrımı, imza silahı, yapay zekânın eylem seçimi. Cebin'in Elmas Kabuk'u onay bekliyor, bu PR'da yok.
- **Tabansız regresyon:** `monsterId` geçen 186 satır tarandı; 59 doğrudan okumanın kararı `tabanTarama.test.ts`'te kilitli. 470 canavarın bütün eylemleri, dört senaryo ve üç kâğıt boss
  (Mora, Tarvok, Hex) 164 = 163. Hiçbir oyun kaydında taban yok: bugünkü savaşlar değişmez.
- **Doğrulama:** typecheck, ilgili testler ve build geçti (ana parça 462,04 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.
## MAHSER-KADRO-ONERI: savaş kadrosu, imza silahı ve zırh (2026-12-22; yalnız belge)

- **Onaylandı (kullanıcı):** 16 imza silahı (ortalama hasar tabanla aynı: iblis 43, melek 58), 48 refakatçi, iblis hayvanları (Saber-Toothed Tiger, Griffon (kuzgun
  görünümüyle), Swarm of Venomous Snakes, Minotaur of Baphomet, Werebear, Wereboar, Harpy, Bulette). İblis kadrosu boss + 3 Fiend + hayvan (5 birim), melek kadrosu boss + 3 Celestial (4 birim; hayvan yalnız kafa şekli). Refakatçi ve hayvan yalnız SRD'den.
- **Tür doğrulaması:** 24 iblis refakatçisi Fiend, 24 melek refakatçisi Celestial (`data/srd/monsters.json`); değişen yok.
- **Kutsal Silah (Duru):** kendi imza silahında çalışır, toplam isabet bonusu en çok +17 (Solar +15).
- **AC:** Mahir 24, Cebin 14 (kullanıcı: 12–15, 16 kaydın en düşüğü), diğerleri 21. Cebin'in önceki AC 25 kararı geçersiz.
- **Elmas Kabuk (Cebin, onaylandı; PR2'de, kural sürümü 164):** ham eşik 10, B/P/S direnci (büyülü dahil), force ve psychic geçer. Süregelen hasar, aura ve zemin eşiğe takılmaz,
  yalnız direnç uygulanır (kullanıcı düzeltmesi). Eşik dirençten önce ölçülür: sim partisinin Fighter'ı isabet başına ortalama 9,4 vuruyor, dirençten sonra 8 bile onu durduruyor (20 deneme savaşı, Pit Fiend, AC 14:
  ıska %12; ham 8 isabetin %22'sini, 10 %41'ini, 12 %70'ini sıfırlıyor).
- Hedefler kadronundur (melek %30–50, iblis %5–15), boss tek başına ayrıca raporlanır; pilot Hodbin ve Yavuz. Oyun verisine ve koda dokunulmadı.

## YAKLASMA-163: çok altıgenli düşmana yaklaşma alanı gövdeden (2026-12-22; kural sürümü 162 → 163, SAVE_VERSION 43 aynı)

- **Neden:** Gammanite (Fighter, tohum 51) satırı tur sınırına takılıyordu. 184/184 HP'lik Fighter 28 tur yerinde bekliyor, 4 HP'lik Huge ejderha da bekliyordu. Yapay zekânın yaklaşma alanı (`ai/climbAi.ts` `foeField`, K73a `approachField`) düşmanın yalnız çapa altıgeninin komşularından başlıyordu. Çok altıgenli düşmanda bu komşular gövdenin içinde kalıyor, alan boş çıkıyor, düşman "erişilemez" görünüyordu (gövdenin dışındaki boş komşu altıgenlere yürünebildiği hâlde). 3 ft (v2) haritalarda çok altıgen varsayılan açık olduğu için orta boy yaratıklar da birkaç altıgen kaplar.
- **Ne (yalnız yapay zekâ kararı, iki taraf):** 163+ savaşta alan gövdenin (`body.ts` `bodyOf`) bütün altıgenlerinin komşularından başlar. Tek altıgenli düşmanda gövde = çapa, 163 = 162. Tek sabit `src/battle/yaklasma163Surum.ts`; yeni olay ya da alan yok.
- **Sıra:** Bu düzeltme önce YZ-KILIT-161 adıyla (PR #188) batık yüzücü düzeltmesiyle birlikte hazırlanmıştı. Aynı sırada BATIK-KILIT-161 (PR 186/187) aynı batık kilidini kendi sayacıyla çözüp 161'i aldı. Kullanıcı kararıyla PR #188 kapandı: batık düzeltmesi atıldı (BATIK-KILIT-161 beş Alfa tohumunu bitiriyor), yalnız yaklaşma alanı 163'e taşındı. Blood Frenzy ve füzyon kart metni işi, 163'ün ayrıldığı iş, BATIK-KILIT-161'de birleşti. Mahşer Yol A 164 ya da sonraki boş sürüm.
- **Doğrulama (163, birleşik hâl: birlesik `bc8ad051` üstüne):**
  - Gammanite F 51: 162'de 31. turda tur sınırı, 163'te 13. turda parti kazanıyor.
  - Beş Alfa tohumu BATIK-KILIT-161 ile 163'te de bitiyor:
    - Alphatiny F 24: ejderha, 6. tur.
    - Alphatiny W 37: ejderha, 10. tur.
    - Alphatiny W 45: ejderha, 7. tur.
    - Alphanite F 96: ejderha, 12. tur.
    - Alphanair F 42: parti, 15. tur.
  - Daha önce tek başına ölçülen ablasyon (yaklaşma alanı kapalıyken Gammanite takılıyor, Alfa tohumları etkilenmiyor) aynı sonucu veriyor.
  - Hızlı regresyon (Çöl, Kale, Mağara, Orman; 1 tohum): 160 = 161 = 162 = 163 (`yaklasma163Regresyon`, `s161Regresyon`, `auraYerlesim162Regresyon` geçti).
  - `src/battle/yaklasma163.test.ts`, typecheck, ilgili testler ve build yeşil (ana parça 461,96 kB / 500).
  - Tam `npm test` çalıştırılmadı. `check:harita` ve `check:ses`: dokunulmadı.
- ⚠ Değişiklik 3 ft (v2) haritalarda bütün çok altıgenli yaratıklara yaklaşmayı etkiler. Kazanma oranları ölçülmedi (denge Game Master'da).
## FUZYON-ZEHIR-METNI + ALFA-162-OLCUM (2026-12-22; yalnız metin ve ölçüm, kural ve kayıt sürümü değişmedi)

- **Kart metni:** eski 26 füzyondan üçünün motorda zaten işleyen ek zehir hasarı TR ve EN kartta yazar: Akrep Porsuk Sting 1d6, Kor Akrep Sting
  2d10, İp Yarasası Bite (Spider) 1d4 (ışıltı hasarı olan yok). `scripts/fuzyon-canavarlar.ts` ek hasarı artık bütün füzyonlarda yazar; test
  `src/battle/fuzyonGostermelik.test.ts` 46 kaydın hepsini denetler (11 ek).
- **Ölçüm (162, 30 tohum, Normal, hazırlıklı, iki parti ortalaması):** Alphanair %72 (hedef %50–65, 160'ta %63), Alphanite %52 (hedef %30–50, 160'ta
  %55). İkisi de hedefin üstünde; belirsizlik ≈ ±12 puan, ayar yapılmadı (kullanıcı kararı). Tablo `harita/belgeler/DENGE.md`.
- **Doğrulama:** typecheck, ilgili 19 test dosyası, build (ana parça 461,96 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## MAHSER-SECIM + HIZALANMA-UC: 16 alt sınıf seçimi ve eksen uçları (2026-12-22; belge + hizalanma verisi, kural ve kayıt sürümü değişmedi)

- **Seçim (kullanıcı, aynı gün iki kez güncellendi, son liste):** Hodbin Zafer Töresi, Haris Hırsız, Hasid İllüzyonist, Gazab Berserker Yolu, Atalet Dunganga, Semiz İlkelliğin
  Yolu, Fettan Arzu Koleji, Cebin Çift Dikiş; Yalın Kefaret Töresi, Armağan Melek, Candan Yakamoz Manastırı, Rafet Azizlik Disiplini, Mahir Demirci Manastırı, Mutedil Toprak
  Çemberi, Duru Sadakat Töresi, Yavuz Yeniçeri. Çift aynı sınıftan olmak zorunda değil. Gazab ve Semiz Rage sürerken taban büyüsü yapamaz (SRD); ölçümde Rage açık ve kapalı ayrı
  yazılır. Yol A onaylandı (üç PR, her birinden sonra onay).
- **Belge:** Kadro ve "Alt sınıf adayları" (X) dolduruldu; çatışma notları ve çözüm önerileri "Ölçüm planı"nda, bekleyen beş karar "Açık sorular"da. Geçmişler aynı.
- **Eksen uçları (kullanıcı):** bu 16 alt sınıf `data/hizalanma-8eksen.json`'da kendi ekseninde ±100. Öbür eksenler, Düzen, İmparator, İnfazcı, Hızır, geçmiş ve sınıf satırları
  aynı; Karadul Çemberi Chastity −86 ile ikinci. Gerekçeler TR/EN yeniden yazıldı, `HIZALANMA-8EKSEN-TASLAK.xlsx` aynı değerlerde. Bu satırlarda "ortalama = eski İyilik × 2"
  kuralı artık yok (testte istisna).
- **Kayıtlı karakter (düzeltme):** `Builder` kayıtlı "otomatik" karakteri her kaydedişte bugünkü tablodan yeniden hesaplıyordu; tablo değişince yalnız adı değişen karakter de
  kayardı. Artık sınıf, geçmiş, alt sınıf ve ırk/soy aynıysa kayıtlı başlangıç aynen kalır (`sameSources`). Bunlardan biri değişirse eskisi gibi güncel tablodan hesaplanır.
- **Dağılım (62.244 kombinasyon, ×0,7):** True Neutral %23,2 → %22,9; en az bir ekseni ±100 başlayan %5,9 → %7,5; dokuz etiketin hepsi görülüyor. 16 alt sınıfın tablosu
  `harita/belgeler/ALIGNMENT-BASLANGIC.md`. Çarpan 0,7 olduğundan alt sınıf tek başına ±70 verir.
- **Doğrulama:** typecheck, ilgili testler ve build geçti. Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.
## MELEK-UNVAN: Candan ve Rafet'in unvanı yer değiştirdi (2026-12-22; yalnız veri, kural ve kayıt sürümü değişmedi)

- **Kullanıcı onayı:** `data/melek-adlari.json`'da Candan Gece Meleği / Angel of Night, Rafet Güneş Meleği / Angel of the Sun (KESIM-MELEK-NUR-2'de tersti). MAHSER-KADRO
  belgeleriyle uyuşmazlık kapandı.
- **Armağan:** "Irmak Meleği" → "Akarsu Meleği": kullanıcının listesinde Türkçe karşılık Akarsu; EN Angel of Stream aynı. Diğer beş unvan aynı.
- **Bağ:** hiçbir ekran okumuyor. Doğrulama: typecheck, `melekAdlari.test.ts` ve build geçti; `check:harita`, `check:ses`: dokunulmadı.
## BATIK-KILIT-161: batık yüzücü kilitlenmesi, "canı tam olmayana avantajlı" ve füzyon kart metinleri (2026-12-22; kural sürümü 160 → 161, SAVE_VERSION 43 aynı)

- **Karar (kullanıcı):** iki düzeltme tek kural sürümünde. Tek sabit `src/battle/s161Surum.ts` `S161_VERSION`; 160 ve altı aynen.
- **Sıra:** AURA-YERLESIM-162 bundan önce birleşti; güncel sürüm 162, bu iş 161 ve üstünde işler. Aradaki kısa sürede 162 ile başlamış savaş
  sürerse 161 kurallarını da alır (olaylar kayıttan oynandığı için replay aynı). PR 186 çakışma işaretleriyle birleşti ve `birlesik` kısa süre
  derlenmedi (Claude'un hatası: birleştirme komutu çakışmada durmadı); bir sonraki PR onardı.
- **1. Batık yüzücü (yalnız yapay zekâ, iki taraf):** canı yarının altına düşen Alfa ejderhası menzilli tehditten kaçmak için dalıyor, su
  altından yalnız nefesi dolunca vuruyor, parti ona yakından ulaşamıyor, savaş tur sınırına takılıyordu (GUMUS-KILIT-160'ın açık işi). Artık art
  arda `data/yapay-zeka.json` `k161.batikTur` (2) turunu batık bitirdiyse o tur çıkar, dövüşür ve yeniden dalmaz (OMEGA-YZ-150'nin yer altı
  sınırıyla aynı kalıp). Sayaç `Combatant.batikTur` `turn_ended`'den türer; yeni olay yok. Batık düşman varken ve Dalgıç'ta sınır yok.
  - Kilitlenen beş tohumun beşi de bitiyor: Alphatiny Fighter 24, Wizard 37 ve 45; Alphanite Fighter 96; Alphanair Fighter 42.
    Gammanite, Deltazar ve Omegazar satırları başka nedenle takılıyor, kapsam dışı.
  - **Denenip bırakılan:** her batık turdan sonra çıkmak kilidi çözdü ama Alphatiny'yi çok zayıflattı (aşağıda %82).
  - **⚠ Denge (Alphatiny, 30 tohum, Normal, hazırlıklı, aynı tohumlar; parti kazanma):** 160 %55 → 161 %68 (Fighter 57 → 67, Wizard 53 → 70;
    sınır 3 olsa da %68). Ayar yapılmadı, kilit kaydı yazılmadı; Alphanair ve Alphanite 161'de ölçülmedi (denge Game Master'da).
- **2. "With Advantage if the target doesn't have all its Hit Points" (SRD 5.2.1):** Piranha, Swarm of Piranhas, Hunter Shark, Giant Shark ve Fener
  Yunusu'nun Bite (Anglerfish)'i. `canavar-yetenekleri.json` pasifi `yarali` (true ya da saldırı adları) mevcut `bloodFrenzy` etkisine bağlanır;
  Wild Shape biçiminde de. Papağan Müren'in sürümsüz kaydı (FUZYON-GOSTERMELIK) aynen. `data/monsters.json` aynı.
- **3. Kart metni (davranış aynı; `scripts/fuzyon-canavarlar.ts`):** sekiz yeni füzyonun ek zehir/ışıltı hasarı TR ve EN kartta yazar; Kollu Denizatı
  Compression ve Kuzgun Şebek Mimicry "Savaş dışı: savaşta etkisi yok." notu aldı.
  Dokunulmadı: eski 26'da üç kartta daha ek zehir yazmıyor (Akrep Porsuk 1d6, Kor Akrep 2d10, İp Yarasası 1d4).
- **Doğrulama:** `src/battle/s161.test.ts`; regresyon `src/sim/s161Regresyon.test.ts` (Çöl/Kale/Mağara/Orman 1 tohum 161 = 160; Alphatiny tohum
  24'ün 160 imzası eski kodun altınıyla aynı, 161'de biter; dört senaryonun 160 imzası da eski kodla aynı). Typecheck, ilgili testler, build (ana parça
  461,96 kB / 500). Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## MAHSER-KADRO-KALIP: kalıp, alt sınıf adayları, geçmişler, ölçüm planı (2026-12-22; yalnız belge, alt sınıf seçimi ve Yol A onayı bekliyor)

- **Kalıp (kullanıcı):** ırk Celestial (melek yükselmiş, iblis Fallen Angel) + canavar tabanı (iblis Pit Fiend, melek SRD gök canavarı) + geçmiş + sınıf ve alt sınıf. Alttaki
  MAHSER-KADRO-TASLAK girdisinin CR aralıkları, CR farkı, tabanları ve seçilmiş alt sınıfları geçersiz; adlar ve hayvanlar aynı.
- **CR (kullanıcı):** hedef değil, hepsi "ölçülecek". Tahmini CR ve CR'den türetilen HP, AC ve hasar sütunları belgeden kalktı.
- **Alt sınıf:** xlsx "Alt sınıf adayları" sayfasında günah/erdem başına 3 aday (48 satır), 121 alt sınıfın özellik metninden. Kadroda seçim yok, kullanıcı seçecek.
  Zafer Töresi Hodbin'de 2. aday: İmparator'un metni doğrudan taht ve emir anlatıyor; Paladin kalacaksa ilk aday odur.
- **Geçmiş (kullanıcı atamayı devretti):** Hodbin Soylu (örnek), Haris Tüccar, Hasid Suçlu, Gazab Asker, Atalet Bilge, Semiz Köylü, Fettan Soytarı, Cebin Madenci; Yalın Köylü,
  Armağan Tüccar, Candan Mürit, Rafet Şifacı, Mahir Madenci, Mutedil Mürit, Duru Mürit, Yavuz Asker. İkinci seçenekler xlsx'te.
- **Yorum:** kullanıcının uyum notundaki "melek için Solar" sözüne göre sekiz meleğin tabanı Solar; Planetar ve Deva yedek.
- **Ölçüm planı:** `sim:boss`, 100 tohum, seviye 20 (17 kontrol), melek %30–50, iblis %5–15; CR, aynı koşulda ölçülen SRD bosslarının kazanma oranı eğrisinden. Kollar: seviye dağılımı,
  HP eki, efsanevi ek, eşlikçi; canavar verisi değişmez.
- **Sıra:** belge → onaydan sonra Yol A (aura düzeltmesinden sonra) → 16 kayıt → ölçüm ve CR atama.
- **Doğrulama:** xlsx üretildi, hata hücresi yok, aday kimlikleri ve özellik adları alt sınıf verisiyle eşleşiyor. typecheck, test, build, `check:harita`, `check:ses`: dokunulmadı.

## MAHSER-KADRO-TASLAK: 8 melek + 8 iblis kadrosu taslağı, onaylı adlar ve hayvanlar (2026-12-22; yalnız belge, kod onayı bekliyor)

- **Kapsam (kullanıcı):** iblis = Celestial (Düşmüş) kâğıdı + Pit Fiend'in bütün eylemleri + alt sınıf, CR 27–34; melek = Celestial kâğıdı + SRD gök canavarı + alt
  sınıf, CR 18–25. Hayvan yalnız görünüş ve bir imza özellik. Yeni mekanik **yalnız bu kadro için** serbest. Onaysız kod yok.
- **Belgeler:** `harita/belgeler/MAHSER-KADRO-TASLAK.xlsx`, `docs/MAHSER-KADRO-TASARIM.md`.
- **Onaylanan (kullanıcı, 2026-12-22):** Yalın (Tevazu, tavus kuşu, Earth), Armağan (Cömertlik, meyve yarasası, Stream), Candan (Sevgi, yunus, Night), Rafet (Merhamet,
  gazel, Sun), Mutedil (İtidal, fil, Sea), Duru (İffet, kuğu, Snow), Mahir (Gayret, şahin, Dawn), Yavuz (Cesaret, aslan, War); Cebin'in hayvanı armadillo. CR 31–34 kalır.
  Melek–iblis aynı sınıf eşleşmesi, CR farkı (iblis = melek + 9), CR'ler, tabanlar ve alt sınıflar değişmedi.
- **İmza özellikler hayvanı izledi (öneri):** Keskin Gözlem Mahir'e, Sarsılmaz Mutedil'e, Kurtaran Dalga Candan'a, Kanat Siperi Duru'ya geçti; Armağan'a Meyve Payı,
  Cebin'e Zırhına Kapan yazıldı; Tek Ayak Dengesi ve Kaçak düştü.
- **Uyuşmazlık (karar bekliyor):** `data/melek-adlari.json` (KESIM-MELEK-NUR-2) Candan'ı Güneş, Rafet'i Gece yazıyor; bu onayda tersi. Belge bu onaya göre, veri dosyasına dokunulmadı.
- **Bulgu:** bugün kurulabilir hibrit yok; yürütücü iki eylem setini aynı savaşçıda kabul ediyor, kurulum yolu, büyü DC ayrımı ve yapay zekâ eksik.
- **Öneri (karar değil):** Yol A, boss profilinde `canavarTabani` (yeni kural sürümü, kayıt 43 aynı, büyük iş). Yedek: Yol B, canavar kaydı. Aura düzeltmesinden sonra ayrı onayla.
- **Doğrulama:** xlsx formülleri hesaplandı, hata yok. Sayılar ölçülmemiş tahmin. typecheck, test, build, `check:harita`, `check:ses`: dokunulmadı.
## AURA-YERLESIM-162: partiden sonra yerleşen canavarın aurası siliniyordu (2026-12-22; motor hata düzeltmesi, kural sürümü 162, kayıt sürümü 43 aynı)

- **Hata:** canavarın alan olarak kurulan aurası savaş başında, savaşçılar haritaya konmadan yazılıyor. `reduce.ts` `pruneZones` her olaydan sonra konumu olmayan sahibin
  alanını sildiği için ilk yerleştirme, henüz konmamış canavarların aurasını kalıcı siliyordu. Çok altıgen açıkken büyük gövdeler önce konduğundan onlar kurtuluyordu.
- **Düzeltme (162+):** yerleşmeyi bekleyen sahibin alanı durur (konum yokken altıgeni yok, kimseyi etkilemez), sahip konunca işler. Ölen, kaybolan, sürülen ve haritadan
  ayrılan (`offFloor`: kat değişimi, çekilme, ele geçirme) sahibin alanı eskisi gibi biter. 161 ve altı aynen (kayıt ve replay). Tek sabit `src/battle/auraYerlesimSurum.ts`.
- **Tarama:** 470 canavarın (SRD + katalog) hepsi, 5. seviye standart parti, tohum 1. 13 kayıtta alan olarak kurulan aura var:
  Gibbering Mouther (Aberrant Ground, Gibbering), Sea Hag (Vile Appearance), Salamander, Balor, Azer Sentinel ve Fire Elemental (Fire Aura), Pit Fiend (Fear Aura), Ghast ve Hezrou (Stench),
  Dragon of Hexonia A ve B (Kıta Ölçeği), Cursed Oathbreaker (Aura of Dread), Walking Grove (Tangled Roots).

  | Harita | 161'de aurasını kaybeden | 162 |
  |---|---|---|
  | Kale Avlusu (5 ft) | 13'ün 13'ü | 0 |
  | Çöl, Patika, Lav Adaları (3 ft) | 4: Gibbering Mouther, Sea Hag, Azer Sentinel, Ghast | 0 |

  Etki olarak yürüyen auralar (`syncAuras`; taş ejderhalar, katalog aura etkileri) alan değildir, bu hatadan etkilenmiyordu.
- **Gerçek davranış değişimi:** auralı canavarlı savaşta 162 imzası 161 ile aynı olmak zorunda değil; canavarlar metinlerindeki güce kavuştu. Aurasız savaşta 162 = 161.
- **Regresyon (4 senaryo, 1 tohum):** Çöl ve Kale (aurasız) 161 = 162; Dungeon merdiven ve Lav Salonu'nda canavar aurası 0 → 3, savaş çökmeden bitiyor, imza değişiyor (merdivende
  test fikstürünün tek tohumunda rastlantıyla aynı, gerçek alt sınıf paketleriyle farklı).
- **Numara:** 160 GUMUS-KILIT-160; 161 bu işte kullanılmadı.
- **Denge:** yeniden ölçülmedi; etkilenen satırlar DENGE.md'de.
- **Doğrulama:** typecheck, ilgili testler (auraYerlesim162, regresyon, 16 ilgili dosya; modulBaslatma ve kancaYaprak dahil) ve build geçti (ana parça 461,96 kB / 500). Tam `npm test`
  çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## GUMUS-KILIT-160: yerine geçen kullanıma inmiş Multiattack'ta yaklaşma (2026-12-22; kural sürümü 159 → 160, SAVE_VERSION 43 aynı)

- **Neden (teşhis, 2026-12-22):** Gümüş Kadim (k29-buzul-acik, 20. seviye) 159'da 30 tohumun 11 / 10'unda tur sınırına takılıyordu.
  Tek tohum günlüğü (tohum 2, Fighter): ejderha 30 tur aynı yerde (28,6) kalıyor, her tur Multiattack'ı yalnız Paralyzing Breath'e iniyor
  (bir Rend'in yerine; erişimde düşman olmadığından kalan iki Rend boşa), parti sürekli felçli, kimse ölmüyor. GOVDE-158'den beri koni
  gövde kenarından çıktığı için 90 ft'lik nefes partiye uzaktan yetişiyor; iki yaklaşma kuralı da bu durumu kapsamıyordu: DENGE-SIFIR
  yalnız büyüye inmiş plan, GOVDE-158 yalnız Multiattack olmayan hamle.
- **Ne (160, yalnız yapay zekâ kararı, iki taraf için aynı yol):** Multiattack planında Multiattack'ın kendi saldırılarından (`names`)
  hiçbiri yoksa (plan yalnız yerine geçen büyü olmayan kullanıma, alan saldırısına ya da ek kullanıma inmiş) canavar DENGE-SIFIR kuralıyla
  yürür: düşmana bitişik, güvenli en ucuz yerler, oradaki en iyi aday şimdikinden iyiyse (`ai.ts` `yerineOnly`). Eşik `data/yapay-zeka.json`
  `dengeSifir.yerineOran` 1 (DENGE-SIFIR'ın 1,25'i değil): yerine geçen kullanım yakında da planda kalır, Rend'ler eklenir. Tohum 2'de yakın
  yerde Paralyzing Breath + 2 Rend 412, uzakta yalnız nefes 363; 1,25 eşiği (455) yürümeyi engelliyordu. Kural (SRD), veri ve GOVDE-158'in
  yürüme kuralı değişmedi (kullanıcı: Y kuralı daraltılmaz). Tek sabit `src/battle/gumusKilitSurum.ts`; 159 ve altı aynen.
- **Doğrulama:** typecheck; `gumusKilit160.test.ts` (Yetişkin Gümüş: 159'da uzaktan yalnız nefes, 160'ta bitişik yere yürür),
  `dengeSifir`, `govde158`, `determinizm` (sürüm sabitlemesi 159 → 160), `bossDengeKilit`, `modulBaslatma` + `kancaYaprak` yeşil; hızlı
  regresyon `src/sim/gumusKilit160Regresyon.test.ts` (Çöl/Kale/Mağara/Orman, 1 tohum: 160 = 159) yeşil; eski kod (birlesik) ile yeni kodun
  159 imzası dört senaryoda aynı; build yeşil (ana parça 461,96 kB / 500 kB). `check:harita`, `check:ses` dokunulmadı; tam `npm test` yok.
- **Gümüş Kadim tur sınırı (30 tohum, Normal, hazırlıklı kol):** 159'da Fighter z11 / Wizard z10 → 160'ta z0 / z0 (kazanma %10 / %10,
  ort. tur 10). Denge ayarı yapılmadı ve kilit kaydı yazılmadı (kullanıcı kararı 2026-12-22: renkli ve taş ejderha dengesini Game Master
  kontrol edecek; 40 satırlık ölçüm, hedef tablo ve `sim-boss.json` ayarı yok).
- **GEM-KADEME'nin "bekliyor" 6 satırı (159, aynı tohumlar kayıtla birebir):** hiçbiri bu kalıpta değil, 160 onları kapsamıyor, düzeltme yok:
  - Alphatiny (Fighter 24, Wizard 37, 45), Alphanite (Fighter 96), Alphanair (Fighter 42; eşlikçi Alphatiny): canı kaçış eşiğinin altına
    düşen yüzücü ejderha su altında batık kalıp turunu boş geçiriyor, ayakta kalan karakter batığa ulaşamıyor (K73e/GEM-IMZA-DOGRULA kaçış kuralı).
  - Gammanite (Fighter 51): 4 HP'lik ejderha ile tam canlı son karakter birbirine ulaşamıyor; ikisi de 20 tur boş geçiyor (dag-karakol'da karşılıklı erişimsizlik).
  - Deltazar (Fighter 67): kilitlenme yok; ejderha her tur hareket edip saldırıyor, savaş 30 turda bitmiyor (uzun savaş).
  - Omegazar (Wizard 16): ejderha yanındaki baygın karakteri vuruyor, ayakta kalan tek büyücü uzaktan iyileştiriyor; Omegazar ona yürümüyor
    (Multiattack planı tam, yerine geçen kullanıma inmiş değil).

## FUZYON-GOSTERMELIK: 20 füzyonun göstermelik taraması ve düzeltmesi (2026-12-22; yeni mekanik yok, kural ve kayıt sürümü değişmedi)

- **Neden:** motor bazı canavar etkilerini `<canavar>:<saldırı>` ya da canavar kimliğiyle okur. FUZYON-50 metni ebeveynden aldı, bu kayıtları
  (yalnız Dev Sivrisinek hariç) füzyonun kimliğine yazmadı. `gostermelikYok.test.ts` yalnız saldırı ekini gördüğünden birini yakaladı.
- **Tarama (20 kayıt):** altı göstermelik etki, beş kayıtta + savaşta karşılığı olmayan bir özellik. Diğer 14 kayıt temiz.
  | Kayıt | Kartta yazan | Yapılan |
  |---|---|---|
  | Koyun Kurt (`wolf-sheep`) | Bite: hedefe sonraki ilk saldırı avantajlı | Worg'un A2 eki kopyalandı |
  | Koyun Kurt, Angora Muhabbet (`angora-budgie`) | Agile: fırsat saldırısı yemez | Deer/Rat pasifi `agile` |
  | Ahtapot Kedi (`tentacle-cat`) | Jumper: atlama DEX ile | Cat'in atlama kaydı (`ws92.json`) |
  | Çita Kâtip (`cheetah-secretary`) | Gouge: Poisoned | Giant Vulture'ın süreli durumu (`condition-effects.json`) |
  | Papağan Müren (`parrot-moray`) | Bite: canı tam olmayana avantajlı | mevcut `bloodFrenzy` pasifi (tek saldırısı Bite) |
  | Mors Yak (`walrus-yak`) | Beast of Burden: taşıma kapasitesi | karşılığı yok; açıklamaya "Savaş dışı: savaşta etkisi yok." |
- **Nerede:** `scripts/fuzyon-canavarlar.ts` (ebeveynin kaydını okur ve yazar; yeniden çalıştırınca fark çıkmaz). `data/monsters.json`, CR ve HP aynı.
  İki TR açıklamada kalan ebeveyn adı ("Worg'un", "kırkayağın") düzeldi.
- **Sürüm:** artmadı. Olaylar kayıttan oynatıldığı için eski replay aynı; süren savaşta Koyun Kurt ve Çita Kâtip saldırı etkileri hemen,
  pasifler (Agile, Jumper, Papağan Müren) yeni savaşta işler.
- **Dokunulmadı (bulgu):** (1) sekiz yeni füzyonun ek hasarı motorda var, kartta yazmıyor (Karınca Zebra, Örümcek Kaplan, Zırhlı Ornitorenk, Flamingo
  Zürafa, Tukan Tapir, Olm Müren, Kartal At, Komodo Semender); (2) "canı tam değilse avantajlı" SRD Piranha, Hunter Shark, Giant Shark, Swarm of Piranhas ve
  ilk 26'daki Fener Yunusu'nda motorda yok; (3) ilk 26'da Kollu Denizatı Compression ve Kuzgun Şebek Mimicry yalnız metin.
- **Doğrulama:** yeni `src/battle/fuzyonGostermelik.test.ts` (20 kaydın kilidi + beş davranış gerçek savaşta); `gostermelikYok.test.ts` yeşil.
  Kapak sayacı testi 448 → 468 (FUZYON-50'de güncellenmemişti). Typecheck, ilgili testler ve build geçti (ana parça 461,96 kB / 500).
  Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-KAYDIR: oluşturma anında eksen kaydırma (2026-12-22; ev kuralı, yalnız oluşturucu; kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** seçilen karenin merkezi (`kareMerkezi`) ortalamayı sabitler: dört Düzen ekseninin toplamı 4 ×, sekiz erdem ekseninin toplamı 8 × merkez.
  Dağılım kaynakların profilinden önerilir; oyuncu eksenler arasında sıfır toplamlı puan kaydırır. Etiket değişmez. Oluşturma sonrası düzenleme yalnız Game Master'da.
- **"Ortalamaya ölçekleme" = eşit kaydırma:** profilin bütün eksenlerine aynı miktar eklenir (çarpılmaz: ortalaması 0 olan ya da ters işaretli profilde çarpma tanımsız/ters
  sonuç verir). ±100'e dayanan eksenin payı öbürlerine kalır; bölünmeyen artık ilk eksenlere 1'er yazılır. Kaydırmada karşılığı aynı grubun öbür eksenleri eşit verir;
  bu yüzden "Kalan" hep 0'dır. Aynı eksen sürüklenirken hesap sürüklemenin başındaki dağılımdan yapılır (gidip gelmek öbür eksenleri bozmaz).
- **Önerilen kare (otomatik):** eskisi gibi ×0,7 toplamın kendisi, ±25'e çekilmez; o da kaydırılabilir, toplamı kendi değerinde sabit kalır.
- **Kayıt:** kaydırılan başlangıç `baslangicTuru: 'kare'` + isteğe bağlı `kaydirma: true`. Kaydırılmamış kare, sınıf/geçmiş/ırk değişince yeniden önerilir; kaydırılmış
  dağılım korunur, "Öneriye dön" ya da kare seçimi sıfırlar. Kayıtlı karakterde kaydırıcı yok ve değerler aynen (test).
- **⚠ Moral bağı:** etiket ve ortalama sabit, ama Moral eşiği 34 eksen başınadır: öneri ya da kaydırma tek bir ekseni 34'ün üstünde başlatabilir, vicdan ve iç huzur o eksende
  baştan açık olur (HIZALANMA-KARE-25'teki "baştan kapalı" yalnız düz dağılımda geçerliydi).
- **Gerekçeler (kullanıcı eki):** "On iki eksen" altında katlı "Gerekçeler": kaynak başına `gerekceDuzen` ve `gerekce` yan yana, TR/EN. Yalnız oluşturucuda.
- **Doğrulama:** typecheck, ilgili testler ve build geçti (yeni kod tembel oluşturucu parçasında; ana parça 461,96 kB); akış tarayıcıda denendi. Tam `npm test` çalıştırılmadı;
  `check:harita`, `check:ses`: dokunulmadı. İlgisiz kırmızı: `src/data/gostermelikYok.test.ts` (`wolf-sheep` Bite, FUZYON-50 verisi) bu daldan bağımsız.

## KESIM-MELEK-NUR-2: sekizinci melek, iblis Cebin ve armadillosu, erdem kimlikleri (2026-12-22; yalnız kesim ve ad verisi, kural ve kayıt sürümü değişmedi)

- **Yeni kesim (3):** `public/boss/melek-comertlik.webp` (yarasa), `iblis-cebin.webp`, `sunak-armadillo.webp` (Cebin'in sunak hayvanı; ad kuralı
  öbür günahların `iblis-<ad>` / `sunak-<hayvan>` çiftiyle aynı). Aynı betik (`scripts/melek-nur-kesim.mjs`), aynı `konturAyir` çekirdeği (değişmedi).
- **Kimlikler (kullanıcı kararı):** melek kimliği `melek-<erdem>`, erdem = hizalanma ekseni kimliği (`ERDEM_EKSENLERI`), hayvan eki yok:
  adalet-sahin → `melek-gayret`, umut-yunus → `melek-sevgi`, sevgi-kugu → `melek-iffet`, sabir-fil → `melek-itidal`; tevazu, merhamet ve
  cesarette erdem aynı, yalnız hayvan eki düştü (yorum: sekizi tek biçimde olsun). Yedi dosyanın içeriği bayt bayt aynı. Dikkat: eski "sevgi" (kuğu)
  artık iffet, yeni "sevgi" yunustur; ham dosyalar eski adlarıyla kalır, eşleme betikteki `MELEK` tablosunda.
- **Ad ve unvan:** `data/melek-adlari.json` (ad, erdem TR/EN, unvan TR/EN): Yalın Toprak/Earth, Armağan Irmak/Stream, Candan Güneş/Sun, Rafet Gece/Night,
  Mutedil Deniz/Sea, Duru Kar/Snow, Mahir Şafak/Dawn, Yavuz Savaş/War. "Irmak" karşılığı seçimdir (Stream; "Dere" de olur). Hiçbir ekran okumaz.
- **Bağlı değil:** üç yeni kayıt da `bagli: false`; geliştirici galerisinde "Bağlanmamış" 72 → 75. Stat, CR, Dungeondex, seçici yok.
- **Kenar:** üçü de temiz. Koyu gri zeminde çizilen Cömertlik'in halkası rengini koruyor (açık zeminli meleklerdeki soluk sis yok); yarı saydam kalanlar
  halka parıltısı, eldeki yıldız ve Cebin'in vizör dumanı. Armadillonun altındaki toprak çizimin parçası sayıldı, silinmedi.
- **Boyut:** +232.332 bayt (0,22 MiB); 16 görsel toplam 1.175.992 bayt (1,12 MiB). Kontak sayfası `harita/belgeler/melek-nur-kontrol/kontrol.jpg`.
- **Doğrulama:** typecheck, ilgili 7 test dosyası (34 test) ve build geçti (ana parça 461,96 kB / 500). Tam `npm test` çalıştırılmadı;
  `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-KARE-25: elle seçilen kare merkezi ±35 → ±25 (2026-12-22; yalnız veri, kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** `data/hizalanma.json` `kareMerkezi` 25. Etiket eşiği 12'nin üstünde; Moral bağının eksen eşiği 34'ün altında: vicdan çatışması ve iç huzur
  baştan kapalı, yeni yol ödülü için bir eksende aynı yöne 9 puan gerekir. (±33 vicdanı kapatırdı, ama yeni yol aynı yöne 1 puanla gelirdi.)
- **Mevcut karakterler:** değişmez; kayıtlı ±66 ve ±35 seçimleri aynen kalır (test).
- **Doğrulama:** typecheck, ilgili 8 test dosyası (126 test) ve build geçti (ana parça 461,96 kB). Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-GEREKCE: başlangıç gerekçeleri xlsx "Tema" metniyle (2026-12-22; yalnız veri metni, kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** `data/hizalanma-8eksen.json` 196 satırında `gerekce.tr` = `HIZALANMA-8EKSEN-TASLAK.xlsx` "Tema (gerekçe)" sütunu;
  `gerekce.en` yeni İngilizce çeviri. Eksen değerleri aynı.
- **Eksen adları:** metindeki eksen etiketleri iki dilde İngilizce (Görev SD4): "(Öfke)" → "(Wrath)", "İffet'i" → "Chastity'yi". Küçük harfle
  geçen olağan sözcükler ("cesaret ve gayret") Türkçe kalır. Test: Türkçe eksen etiketi kalmadı, parantez içi etiketler iki dilde aynı.
- **Düzen gerekçesi (kullanıcı kararı):** xlsx'in "Tema (Düzen)" sütunu aynı yöntemle yeni alan `gerekceDuzen` ({tr, en}) olarak veride
  (Türkçe eksen etiketi yoktu, metin aynen; EN yeni çeviri). Şimdilik yalnız veri: oluşturucu tabloda `gerekce`yi gösterir, `gerekceDuzen`i okumaz.
- **Test:** iki gerekçede de Türkçe eksen etiketi yok (Düzen adları Özgürlük…Kuralcılık dahil; cümle başındaki olağan sözcük sayılmaz),
  parantez içi etiketler iki dilde aynı.
- **Doğrulama:** typecheck, ilgili 4 test dosyası (102 test; Düzen eki sonrası 3 dosya, 79 test) ve build geçti (ana parça 461,96 kB). Tam `npm test` çalıştırılmadı;
## HIZALANMA-KARE-35: elle seçilen kare merkezi ±66 → ±35 (2026-12-22; yalnız veri, kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** `data/hizalanma.json` `kareMerkezi` 35. Etiket eşiği 12'nin rahatça ötesinde, önerilen (×0,7) başlangıçlara yakın; ±66'da elle seçilen
  etiketi değiştirmek önerilene göre çok uzun sürüyordu (HIZALANMA-ESIK-12'deki "Değişmeyen" maddesi kapandı).
- **Mevcut karakterler:** değişmez. Seçilen başlangıç kayıtta durur (`baslangic`), `kareMerkezi` yalnız yeni seçimde okunur; eski ±66 seçimi ±66 kalır (test).
- **⚠ Yan etki (Moral bağı, dokunulmadı):** ±35 eksen eşiği 34'ün hemen üstünde. Elle seçilen uç karede vicdan ve iç huzur ±66'daki gibi baştan açık; ama bir eksen
  ters yönde 6 puanlık tek olayla 30'un altına inip yeni yol ödülü (+2, toplam tavan +6) verebilir.
  (Düzeltme: buradaki "±33 ve altı ikisini de baştan kapatır" notu yanlıştı; doğrusu HIZALANMA-KARE-25.)
- **Doğrulama:** typecheck, ilgili 8 test dosyası (124 test) ve build geçti (ana parça 461,96 kB). Tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-ESIK-12: katkı çarpanı ×0,7, etiket eşiği 12, histerezis 3 (2026-12-22; kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** `data/hizalanma.json` `katkiCarpani` 0,7 (yalnız yeni karakter), `esik` 12, `histerezis` 3 (uç etiket 12'de başlar, 9'un altında
  biter). HIZALANMA-CARPAN-3'teki ×3 ve açık soru bununla kapandı.
- **Moral eşikleri ayrı ve 34:** `moral.esik` (vicdan çatışması, iç huzur) ve yeni `moral.yeniYolEsik` 34 / `moral.yeniYolHisterezis` 4 (yeni yol ödülünün
  eksen kovası, `axisBucketOf`). Etiket eşiği değişince bunlar oynamaz.
- **⚠ Eşik 12 = etiket daha oynak:** tek büyük olay Düzen ya da İyilik'i 10 puana kadar değiştirir; bir iki olay etiketi değiştirebilir (34'te daha uzun sürüyordu).
- **Dağılım, ×3 / 34 → ×0,7 / 12 (685.152 kombinasyon, %):**

| | Lawful | Neutral | Chaotic |
|---|---:|---:|---:|
| Good | 15,9 → 18,9 | 12,9 → 11,9 | 2,9 → 4,3 |
| Neutral | 17,6 → 19,1 | 29,0 → 23,7 | 10,2 → 10,6 |
| Evil | 1,3 → 1,7 | 5,9 → 4,7 | 4,2 → 5,1 |

- **±100'e dayanma:** en az bir ekseni ±100'de başlayan %99,9 → %4,2; tek eksende en çok %1,0 (Pragmatism ↔ Rules). Alt sınıfı kendi sınıfıyla eşleyen
  62.244 kombinasyonda True Neutral %23,2, dayanma %5,9 (`harita/belgeler/ALIGNMENT-BASLANGIC.md`).
- **Baskın etiket değişenler:** Rogue TN → CE, Wizard TN → LN; Dwarf, Goliath, Orc TN → LN; Suçlu TN → CE, Köylü TN → LG, Tüccar TN → LN, Şifacı NG → LG.
  En uçlar: Paladin %82 LG, Monk %58 LN, Cleric %53 LG.
- **Seyrek etiketler:** dokuz etiketin hepsi görülür; %1 altındaki hücre sınıfta 21 → 23, ırkta 8 → 6, geçmişte 17 → 16 (çoğu Lawful Evil ve Chaotic Good).
- **Uç buildler (Düzen/İyilik):** Paladin 64/63 LG, Bard + Criminal + Şair −50/25 CG, Fighter + İmparator 47/−47 LE, Rogue + İnfazcı −61/−65 CE.
- **Mevcut karakterler:** değerleri aynı kalır, etiketleri yeni eşikle okunur. Kayıttaki eski kova değerle yeniden okunur (`kovaOf`, `alignDiceOf`): etiket, ızgara ve
  Alignment zarı aynı kareyi gösterir; yalnız eşikten doğan değişim etiket geçmişine yazılmaz, yeni karenin zarı açılır, eskisi silinmez.
- **Izgara:** ibre eskiden doğrusaldı (kare sınırı ±33), eşik 12'de komşu karede kalıyordu; kare sınırı artık etiket eşiği (`gridPos`). Çubuklar doğrusal.
- **Değişmeyen:** elle seçilen karenin merkezi ±66 (`kareMerkezi`). Önerilen kare artık daha küçük değerle başladığından elle seçilen kare ondan daha köklü başlar.
- Karşılaştırma tabloları kullanıcıda; depoda yalnız bu özet var.
- **Doğrulama:** typecheck, ilgili 17 test dosyası ve build geçti (ana parça 461,96 kB), ızgara tarayıcıda görüldü. Tam `npm test` çalıştırılmadı;
  `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-MORAL-12: vicdan ve iç huzur on iki eksende ayrı (2026-12-22; ev kuralı, savaşa ve kural sürümüne girmez)

- **Karar (kullanıcı):** vicdan çatışması ve iç huzur dört Düzen ve sekiz erdem ekseninin her birinde ayrı: eksen değeri |≥ 34| iken
  günlük kaydının o eksene düşen payı (hazır olayda `data/hizalanma-eylem-eksen.json` ağırlıklarıyla) ters yönde ≥ 6 ise −1, ≥ 10 ise −2;
  aynı yönde ≥ 6 ise iç huzur. Olay başına −2, günde −3, uzun dinlenme başına bir huzur sınırları aynı. Eskiden yalnız Düzen/İyilik
  ortalamasına bakılıyordu (Mercy +90, İyilik ortalaması < 34 olan karakterin zulmü vicdana takılmıyordu).
- **Grup girişi:** "dört eksene birden" ya da "sekiz eksene birden" yazılan serbest giriş **tek çatışma**: grubun eksenlerinden en ağır
  sonuç bir kez sayılır (`alignmentMoral.ts` `conscienceGroups`). Tek eksene serbest giriş yalnız o eksene bakar (değişmedi).
- **Değişmeyenler:** Hex arınması Düzen eksenlerine uzanmaz (HIZALANMA-8EKSEN kararı kalır). Serbest giriş sınırı ±20 (eski ±10 ×2).
- **Korkaklık 8. günah (kullanıcı notu, HIZALANMA-8EKSEN'deki "Cowardice↔Courage yalnız hizalanmayı etkiler" cümlesinin yerine):**
  Korkaklık sekizinci günahtır; Cebin'in kendi sunağı olacak ve ileride sunak/iblis seçimi Korkaklık eksenini de öbür yedi günah gibi
  okuyacak. Bugün sunak/iblis seçimi kodda yok; kod değişmedi.
- **Test beklentisi:** hırsızlık İyilik +60 karakterde 0 → −2 (Generosity payı −15).
- **Doğrulama:** typecheck, ilgili 15 test dosyası (221 test) ve build geçti (ana parça 461,96 kB). Tam `npm test` çalıştırılmadı;
  `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-CARPAN-3: katkı çarpanı ×1,8 → ×3 (2026-12-22; yalnız veri, kural ve kayıt sürümü değişmedi)

- **Karar (kullanıcı):** `data/hizalanma.json` `katkiCarpani` 3. Yalnız yeni karakterleri etkiler; eski karakter kayıttaki kendi çarpanıyla kalır.
- **Dağılım (685.152 kombinasyon):** True Neutral %39,9 → **%29,0** (hedef %20–30 içinde). LG 15,9 · NG 12,9 · CG 2,9 · LN 17,6 · CN 10,2 · LE 1,3 ·
  NE 5,9 · CE 4,2. Alt sınıfı yalnız kendi sınıfıyla eşleyen 62.244 kombinasyonda %29,1 (`harita/belgeler/ALIGNMENT-BASLANGIC.md`).
- **Uç buildler:** Lawful Good, Chaotic Good, Lawful Evil, Chaotic Evil; Bard + Criminal + Şair Chaotic Good (İyilik 35, eşik 34: sınırda).
- **⚠ Açık soru (kullanıcı kararı):** başlangıçta en az bir ekseni ±100'e dayanan kombinasyon **%99,9** (sınır %15 istenmişti), ortalama 5,1 eksen.
  ×2,5 bunu çözmez: %99,6, ortalama 4,2 eksen, True Neutral %31,9. ×1,8'de %94,9, ×1'de bile %33,1. Çarpan tek başına iki hedefi birden
  tutturamaz; ölçülen seçenek ×0,7 çarpan + etiket eşiği 12: dayanan %4,2, True Neutral %23,7 (eşik mevcut karakterlerin etiketini de değiştirir).
- Moral yan etkisine (vicdan −2 ile yeni yol +2 aynı olayda) dokunulmadı.
- **Doğrulama:** typecheck, ilgili 9 test dosyası (141 test) ve build geçti (461,96 kB); tam `npm test` çalıştırılmadı; `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-8EKSEN: on iki eksenli hizalanma (2026-12-22; ev kuralı, savaşa ve kural sürümüne girmez; karakter kaydı 5)

- **Ne (kullanıcı kararları):** 12 eksen, her biri ±100. Düzen = dört eksenin ortalaması (Freedom↔Authority, Change↔Tradition,
  Individualism↔Community, Pragmatism↔Rules), İyilik = sekiz eksenin ortalaması (Pride↔Humility, Greed↔Generosity, Envy↔Love, Wrath↔Mercy,
  Sloth↔Diligence, Gluttony↔Temperance, Lust↔Chastity, Cowardice↔Courage). Etiket eşiği 34 ± 4. Katkılar `data/hizalanma-8eksen.json`
  (taslak xlsx'in değerleri), toplanır, her eksen ayrı ±100'de kırpılır; yayma yok. Taslaktaki iki açık soru böyle kapandı. Tutarlılık
  (Z ekseni) fikri iptal. Cowardice↔Courage yalnız hizalanmayı etkiler. `data/hizalanma-baslangic.json` kaldırıldı (değer ve gerekçeler yeni dosyada).
- **Olaylar:** `data/hizalanma-eylem-eksen.json` ağırlıklarıyla ilgili eksenlere dağılır (yoksa eşit); payların ortalaması olayın Düzen/İyilik
  değerine tam eşit, günlük kaydı eksen paylarını taşır. Olay, savrulma ve yumurta hattı değerleri ×2.
- **Eski kayıt:** Düzen ×2 dört, İyilik ×2 sekiz eksene eşit; günlük ×2 ile korunur, etiket değişmez (`src/rules/alignmentMigrate.ts`, tekrar
  çalışınca aynı). Görevde "sürüm 2→3" yazıyordu; 3 ve 4 dolu olduğu için **5**. Eski iki eksenli yeni yol işaretleri düşer, sayaç 0'dan başlar.
- **Moral:** eşikler ×2, davranış aynı. Vicdan ve iç huzur iki ortalamaya, tek eksene serbest girişte o eksene bakar. Yeni yol on iki
  eksenin her birinde +2, karakter başına toplam en çok +6 (`moral.yeniYolTavan`); bir olay birden çok ekseni aşırırsa kalan hak kadar.
  Tavandan sonra etiket ve günlük işler, "tavan doldu" yazar. ⚠ Yan etki: bir ekseni eşiğin altına iten kötü olay vicdan −2 ile yeni yol +2'yi
  aynı anda verebilir (60/60'taki karakter teslim olanı öldürürse net 0).
- **Hex arınması:** kodda yoktu. `setPurified` + Game Master panelinde onay kutusu: sekiz erdem ekseni 0'ın altına inmez, Düzen etkilenmez.
- **Varsayılan:** görevde "varsayılan kapalı" yazıyordu; ALIGNMENT-HER-ZAMAN-ACIK kararı değiştirilmedi, kural her zaman açık (oda kapatabilir).
- **Açık soru (kullanıcı kararı):** katkı çarpanı ×1,8 (SD12) korundu, ama eksen başına kırpma ortalamayı merkeze çekiyor: True Neutral
  aynı 685.152 kombinasyonda eski kuralla %29,2, yeni kuralla %39,9 (SD12 hedefi %20–30). Öneri ×3 (≈ %29). `harita/belgeler/ALIGNMENT-BASLANGIC.md`.
- **Etiketi değişen uç build:** Bard + Criminal + Şair (Elf, Wood Elf) ×1 çarpanda Chaotic Good → Chaotic Neutral (İyilik 30–31 < 34).
- **Doğrulama:** typecheck, dokunulan 25 test dosyası (310 test) ve build geçti (ana parça 461,96 kB). Tam `npm test` çalıştırılmadı;
  `check:harita`, `check:ses`: dokunulmadı.

## HIZALANMA-8EKSEN-TASLAK: 8 alt eksenli hizalanma taslağı (2026-12-21; yalnız belge, data/ ve motor değişmedi)

- **Ne:** `harita/belgeler/HIZALANMA-8EKSEN-TASLAK.xlsx`: `data/hizalanma-baslangic.json` değerlerinin dışa aktarımı (Sınıf 12, Geçmiş 12,
  Alt sınıf 121 = 108 paket + Karadul + 12 imza, Irk 10, Alt soy 41) ve her satıra 8 alt eksen taslağı (Kibir↔Tevazu, Açgözlülük↔Cömertlik,
  Haset↔Sevgi, Öfke↔Merhamet, Tembellik↔Gayret, Oburluk↔İtidal, Şehvet↔İffet, Korkaklık↔Cesaret; + erdem, − günah, ±100).
  Düzen ayrı eksen, eski × 2. Oyun dosyayı okumaz.
- **Kural:** her satırda 8 eksenin ortalaması = eski İyilik × 2 (tam; LibreOffice yeniden hesabında 196 satırın "Kontrol" sütunu 0).
  1–3 vurgulu eksen ad/temaya göre (alt sınıflarda `icerik/` rol + özellik adları), kalan eksenler eşit küçük dolgu; hiçbir eksen ±100'ü aşmaz
  (vurgu ±95). Tabloda olmayan 96 alt sınıf eski değeri 0; ortalaması 0, vurgusu yine var. Tema sütunu TR tek cümle.
- **Kontrol:** K51 uç buildleri (4 ırklı + 4 alt soylu): ham toplamda ortalama = İyilik × 2 her birinde. Açık kalan iki soru (kullanıcı kararı):
  build toplamında bazı eksenler ±100'ü aşıyor (ör. Düzenli İyi Öfke↔Merhamet +200), eksen başına kırpma eşitliği bozar; eski ±50 kırpması
  (Rogue + Criminal + İnfazcı + Abyssal: İyilik −51 → −50) 8 eksende nasıl uygulanacak belirsiz.
- **Üretim:** depoya girmeyen tek seferlik betik (openpyxl). **Doğrulama:** yok (belge); typecheck/test/build, `check:harita`, `check:ses`: dokunulmadı.

## KESIM-MELEK-NUR: yedi melek, Cuggul light kabilesi, Dragonborn ara formu (2026-12-21; yalnız kesim, kural ve kayıt sürümü değişmedi)

- **Ne:** 13 şeffaf webp, `public/boss/`, 512 kare: `melek-<erdem>-<hayvan>` (adalet-sahin, merhamet-gazel, umut-yunus, sevgi-kugu,
  sabir-fil, tevazu-tavus, cesaret-aslan), `cuggul-light-1/-2/-3/-boss` (filiz, yetişkin, yaşlı, ulu; aynı ölçekte),
  `dragonborn-ara-form-erkek/-kadin`. Yedek iki çizim (adalet-sahin-altin-referans, sabir-turna-yedek) kesilmedi.
- **Nasıl:** `node scripts/melek-nur-kesim.mjs [--kaynak <assets-ham>]`, çekirdek `scripts/lib/zemin-kesim.mjs` `konturAyir` (yeni; `zeminAyir`
  ve eski çıktılar aynı). Eski çekirdeğin geniş geçiş bandı açık zeminde beyaz tüyün içine sızacağı için zemin koyu kontura kadar dar
  eşikle taşar; halka ve şapka ışıltısı renk → alfa ayrıştırmasıyla yarı saydam kalır, yer gölgesi silinir. Beyaz zırh zeminle aynı renkte
  olduğundan kapalı boşluklar (halka içi, kol-kanat arası) otomatik aranmaz, elle verilen `tohum` noktalarından açılır.
- **Bağlı değil:** `data/melek-nur-gorsel.json` (`bagli: false`), geliştirici galerisinde "Bağlanmamış" (72 kayıt). Stat, CR, Dungeondex,
  seçici yok. Kontak sayfası `harita/belgeler/melek-nur-kontrol/kontrol.jpg` (koyu ve açık zemin).
- **Bilinen sınır:** ışıltı açık zeminde neredeyse beyaza çizildiği için koyu zeminde renkli parıltı yerine soluk, grimsi sis gibi durur
  (en belirgin umut-yunus ve sevgi-kugu); şeffaflık doğru, renk bilgisi kaynakta yok.
- **Test düzeltmesi:** galeri testinde canavar 451 → 471 (FUZYON-50'nin 20 füzyonu; o görevde güncellenmemişti).
- **Boyut:** 943.660 bayt (0,90 MiB). **Kanıt:** typecheck, 8 ilgili test dosyası (40 test), build (ana parça 460,90 kB / 500).
  `check:harita` ve `check:ses`: dokunulmadı.

## FUZYON-50-BOYUT: İnek Balina ve Zırhlı Deve Kuşu Large (2026-12-21; yalnız boyut etiketi, kural sürümü ve kayıt sürümü değişmedi)

- **Ne (kullanıcı kararı):** FUZYON-50'nin boyut ↔ çizim karşılaştırmasında tutarsız bulunan iki kayıt düzeltildi: İnek Balina
  (`whale-cow`) Huge → Large, Zırhlı Deve Kuşu (`armor-ostrich`) Medium → Large. Toucan Tapir Large kalır.
- **Nasıl:** `scripts/fuzyon-canavarlar.ts` ortalama istisnası `istisna: { size: 'L' }` (kayıtta `secenek[id].istisna`); HP, AC, CR, hız,
  saldırılar ve açıklamalar ortalamadan, değişmedi (İnek Balina HP 53 AC 11 CR 2; Zırhlı Deve Kuşu HP 14 AC 13 CR 1/4). Jeton ölçeği oyunda
  boyut sınıfından okunur; ayrı veri yok. Wild Shape ve diğer veri aynı.
- **Boyut dağılımı (yeni 20):** T 1, S 1, M 10, L 7, H 1 (önce M 11, L 5, H 2).
- **Kanıt:** typecheck, ilgili testler (`src/data/fuzyon.test.ts` boyut dağılımı, Dungeondex, Wild Shape, jeton sığdırma, anlatı), build
  (ana parça 460,90 kB / 500). `check:harita` çalıştırılmadı (harita ve savaş çizimine dokunulmadı).

## GEM-KADEME: taş ejderha satırları katı hedefe, kol başına 1 kademe (2026-12-21; kural sürümü 159, SAVE_VERSION 43 aynı)

- **Kullanıcı kararı:** "bütün dragonlar sıkı hedefe gelene kadar en güçlü stattan en güçsüz statına doğru olmak üzere 1 kademe
  arttır"; netleştirme: iki yönlü (parti fazla kazanıyorsa ejderha güçlenir, az kazanıyorsa zayıflar), tur başına satır başına tek kol,
  sıra hasar → can → isabet → DC → AC (can/hasar 0,05, isabet/DC/AC 1), kol ±%25 sınırındaysa sonraki kol, en çok 4 tur, önce yalnız
  taş ejderhalar (renkli SRD ejderhalar sonraki görev).
- **Ne değişti:** yalnız `data/gem-tam3.json` `s158`/`s159` ayar çarpanları (canavar verisi, Alphanair'in Gladiator binicisi ve
  Alphanair listesindeki Alphatiny eşlikçisi aynı). 14 satır: alphlet hasar 1,25, isabet +3, DC +1; deltlet hasar 0,85; gamlet can 0,92;
  omeglet isabet −3, AC −4; deltyr hasar 0,9; omegyr hasar 1,1; sigmyr hasar 1,2; alphadrake can 1,25, isabet +4, DC +4, AC +4;
  gammadrake hasar 0,95; deltawyrm hasar 0,8; sigmawyrm hasar 0,9; gammawyrm hasar 0,9 (alphyr ve omegawyrm yalnız yeniden ölçüldü).
- **Yorumlar (⚠):** zarı hiç değiştirmeyen hasar adımı (yuvarlama: Gammatiny 0,9 → 0,95) kademe sayılmadı, sonraki kola geçildi; can
  sırası (Yavru/Genç ≤ %85) Alphatiny'nin can kolunu 1,20 ile sınırladığından (tam kademe sığmıyor) isabete geçildi; testte sınırı
  olmayan isabet kolu için de ±3 sınır sayıldı (önceki ayarların çoğunun üst değeri), Omegatiny'de isabet ve DC −3 sınırda → AC.
- **Sonuç** (100 tohum, Normal, iki parti; tablo `harita/belgeler/DENGE.md` GEM-KADEME): 20 satırın hepsi katı hedefte. Kilitte 14'ü
  güncel; Alphatiny %67, Alphanair %54, Alphanite %48, Gammanite %30, Deltazar %30, Omegazar %22 tur sınırına takılan tohum (z) yüzünden
  "bekliyor" (eski kayıt duruyor; tohumlar sabit, yeniden ölçüm aynı sonucu verir). Omeganair ve Sigmazar "yaklaşık" istisnaları ve
  Omega Genç/Yetişkin, Sigma Yavru/Genç, Sigma Yetişkin/Kadim sıra istisnaları kalktı. Dungeondex metni yeniden üretildi
  (`node scripts/katalog-f2-kadim.mjs`).
- **Açık iş:** z'li 6 satırı kilitlemek için tur sınırına takılan tohumun nedeni (yüzücü/kazıcı ejderhanın savaşı bitirmemesi)
  ayrı görev; Kolay satırları bu turda ölçülmedi.

## FUZYON-50: 20 yeni füzyon, toplam 50 (2026-12-21; yeni mekanik yok, kural sürümü ve kayıt sürümü değişmedi)

- **Ne (kullanıcı görevi):** `data/canavarlar-fuzyon.json` 26 → 46 kayıt (+ FUZYON-EK-4'ün dördü = Füzyon sekmesinde 50). Hat aynı:
  `scripts/fuzyon-canavarlar.ts` + `src/rules/fuzyon.ts` `fuzyonUret` (statlar iki ebeveynin ortalaması), görseller
  `scripts/yeni-canavar-gorsel.mjs` → `public/boss/<id>.webp` (512 px, macenta anahtar). Ham çizimler (`assets-ham/fuzyon/`) depoya girmez.
- **Yeni 20 (id, ad, ebeveyn → SRD vekili, boyut, CR, HP, AC, hız):**

  | id | TR / EN | ebeveynler (vekil) | boyut | CR | HP | AC | hız |
  |---|---|---|---|---|---|---|---|
  | ant-zebra | Karınca Zebra / Ant Zebra | Karınca → Giant Wasp (uçmasız) + Zebra → Pony | M | 1/4 | 17 | 12 | 25 |
  | web-tiger | Örümcek Kaplan / Web Tiger | Giant Spider + Beyaz kaplan → Lion | L | 1 | 24 | 13 | 40 |
  | platypus-croc | Zırhlı Ornitorenk / Armored Platypus | Timsah → Constrictor Snake + Ornitorenk → Venomous Snake | M | 1/4 | 9 | 13 | 30, yüzme 30 |
  | whale-cow | İnek Balina / Whale Cow | İnek → Draft Horse + Killer Whale | H | 2 | 53 | 11 | 25, yüzme 60 |
  | tentacle-cat | Ahtapot Kedi / Tentacle Cat | Cat + Giant Octopus (Tentacles: yakalama kalıbı) | M | 1/2 | 24 | 12 | 25, yüzme 60 |
  | flamingo-giraffe | Flamingo Zürafa / Flamingo Giraffe | Flamingo → Pteranodon (uçmasız) + Zürafa → Giant Elk | L | 1 | 28 | 14 | 35 |
  | angora-budgie | Angora Muhabbet / Angora Budgie | Angora → Rat + Muhabbet kuşu → Hawk | T | 0 | 1 | 12 | 15, uçma 60 |
  | armor-ostrich | Zırhlı Deve Kuşu / Armored Ostrich | Armadillo → Giant Centipede + Deve kuşu → Axe Beak | M | 1/4 | 14 | 13 | 40 |
  | parrot-moray | Papağan Müren / Parrot Moray | Müren → Hunter Shark + Papağan balığı → Seahorse (yalnız sayı) | M | 1 | 23 | 12 | 5, yüzme 30 |
  | walrus-yak | Mors Yak / Walrus Yak | Mors → Plesiosaurus + Yak → Mule | L | 1 | 40 | 12 | 30, yüzme 40 |
  | toucan-tapir | Tukan Tapir / Toucan Tapir | Tukan → Giant Owl + Tapir → Pegasus (ikisi uçmasız) | L | 1 | 39 | 12 | 35 |
  | capy-snapper | Kapibara Kaplumbağa / Capy Snapper | Kapibara → Giant Weasel + Kaplumbağa → Giant Crab | M | 1/8 | 11 | 14 | 35, yüzme 30 |
  | olm-moray | Olm Müren / Olm Moray | Olm → Frog + Müren → Giant Venomous Snake | S | 1/8 | 6 | 13 | 30, yüzme 30 |
  | cheetah-secretary | Çita Kâtip / Secretary Cheetah | Çita → Giant Hyena + Kâtip kuşu → Giant Vulture (uçmasız) | M* | 1 | 35 | 11 | 30 |
  | mole-cuttle | Köstebek Mürekkep / Mole Cuttle | Köstebek → Weasel + Mürekkep balığı → Giant Constrictor Snake | M | 1 | 31 | 13 | 30, yüzme 30 |
  | eagle-horse | Kartal At / Eagle Horse | Kartal → Giant Eagle (uçmasız) + Warhorse | L | 1 | 23 | 12 | 35 |
  | kanga-chimp | Kanguru Şempanze / Kanga Chimp | Kanguru → Hippogriff (uçmasız) + Şempanze → Blink Dog | M* | 1* | 38* | 13* | 40 |
  | wolf-sheep | Koyun Kurt / Sheep Wolf | Kurt → Worg + Koyun → Deer | M* | 1/4 | 15 | 13 | 50 |
  | komodo-salamander | Komodo Semender / Komodo Salamander | Komodo → Giant Lizard + Semender → Flying Snake (uçmasız) | M | 1/4 | 12 | 13 | 35, yüzme 30 |
  | giant-mosquito | Dev Sivrisinek / Giant Mosquito | Sivrisinek → Stirge + Fil boyu → Ankylosaurus (yalnız sayı) | H | 3* | 59* | 14 | 20, uçma 40 |

  `*`: aşağıdaki "Ortalama istisnaları".
- **Ortalama istisnaları (kullanıcı kararı 2026-12-21; "statlar ebeveyn ortalaması" kuralının bilinçli istisnası):** üretici ortalama
  kaydı üretir, sonra yalnız verilen alanları değiştirir (`src/rules/fuzyon.ts` `FuzyonIstisna`, kayıtta `secenek[id].istisna`; test aynı
  girişle yeniden üretir). Yeni eylem türü yok.

  | id | eski (ortalama) | yeni |
  |---|---|---|
  | giant-mosquito | CR 2, HP 37, AC 14; Proboscis +4, 1d6 + 2 | CR 3, HP 59, AC 14; Proboscis +6, 1d8 + 2 (saldırı +2, zar bir kademe); yapışma kalıbı aynı, Huge, uçar |
  | kanga-chimp | Large, CR 1/2, HP 24, AC 12; Multiattack Rend 1d8 + 2 kesici + Bite 1d4 + 2 delici | Medium, CR 1, HP 38, AC 13; Multiattack Kick 1d8 + 2 + Fist 1d4 + 2 ezici (zar ve bonus ortalamadan) |

  Yalnız boyut etiketi (çizim ölçeği; HP/AC/CR ortalamadan, yeniden hesaplanmadı): Koyun Kurt ve Çita Kâtip L → M. Flamingo Zürafa'nın
  uçması (60 ft) ve Flyby'ı kalktı: çizimde kanat yok, Pteranodon vekili uçmasız (yalnız hız ve özellik değişti). Wild Shape listesi aynı.
- **Boyut ↔ çizim karşılaştırması (yalnız rapor, değiştirilmedi):** Web Tiger L ve Walrus Yak L tutarlı; Toucan Tapir L sınırda (tapir
  gövdesi M ile L arası). Tutarsız görünenler: Whale Cow H, çizimde inek boyunda yunus gövdesi (L daha uygun); Armored Ostrich M, çizimde
  deve kuşu boyunda uzun bacaklı (L daha uygun; vekil Axe Beak da L).
- **Vekil kuralı:** her SRD ebeveyni 50 füzyon arasında en çok bir kez. Kullanılmamış hayvan 31 kalmıştı, 20 füzyon 40 ebeveyn ister: uygun
  hayvan kalmayınca hayvan biçimli SRD yaratığı vekil (Pegasus, Hippogriff, Blink Dog, Worg, Giant Hyena…); füzyonun türü yine `beast`.
  Zayıf eşleşmeler (biçim tutmuyor, yalnız sayı yakın): Armadillo → Giant Centipede, Tapir → Pegasus, Çita → Giant Hyena, Mürekkep balığı →
  Giant Constrictor Snake, Kanguru → Hippogriff, Şempanze → Blink Dog, Semender → Flying Snake. Kullanıcı isterse vekil değiştirilir
  (`scripts/fuzyon-canavarlar.ts` `V50`).
- **Çakışma çözümleri:** görevin önerdiği doğrudan ebeveynler zaten kullanılıyordu: Kaplan (Quill-pard), At/Riding Horse (Lake-horse),
  Kartal (Skyelk), Fil (Hortumlu Penguen), Kurt (Azılı Kurt), Timsah ve Giant Crocodile (Yüzgeçli Timsah, Kapan Çene), Ahtapot (Kollu
  Denizatı), Zürafa (SRD'de yok). Yerine Lion, Warhorse, Giant Eagle, Ankylosaurus, Worg, Constrictor Snake, Giant Octopus, Giant Elk.
  İlk denemede Hunter Shark Mors Yak'a "Water Breathing" verdiği için Mors → Plesiosaurus (nefes tutar), Müren → Hunter Shark yapıldı.
  **Eski çifte kullanım (değiştirilmedi):** Owl (Baykuş Kurt, Deve Kuşu) ve Reef Shark (Yüzgeçli Timsah, Fener Yunusu); değiştirmek eski
  statları ve Wild Shape biçimi Fener Yunusu'nu bozardı. Test bu ikisini sabitler.
- **Boyut:** yeni 20'de iki ebeveynin ortalaması (`boyut: 'ortalama'`, `ortBoyut`, buçuk yukarı); eski 26 eski kuralla (büyük olan).
  Dev Sivrisinek Huge (görev istisnası); fil boyu için Ankylosaurus yalnız sayı verir (`yalnizStat`: özellik/saldırı/Multiattack yok).
- **Görev kuralları:** Dev Sivrisinek'in kan emmesi Stirge'nin KARAR104 yapışma kalıbı (`data/canavar-ekleri-a2.json`
  `giant-mosquito:Proboscis` = `stirge:Proboscis` kopyası, üretici yazar); Kartal At uçmaz; Komodo Semender'de ateş yok (vekil Flying
  Snake, görsel v2); Ahtapot Kedi'nin saldırısı Giant Octopus Tentacles (yakalama). Wild Shape listesi aynı altı (`data/fuzyon-bicim.json`).
- **Üretici eki:** kayıtta `secenek` (boyut, `ucmaYok`, `yalnizStat`; test yeniden üretimde okur); yeni kayıtların anlatısının sonunda
  FUZYON-EK-4 notu (anlatı 2 cümle); açıklama metninde Stirge/Giant Elk biçimli ek etkiler ve "at"/"horse" gönderimi füzyonun adıyla
  (yalnız yeni kayıtlarda; eski 26'nın kayıt ve açıklamaları bayt bayt aynı).
- **Kesim:** iki kolaj panelinde kutunun köşesi komşu figüre değdi (Papağan Müren'de mors boynuzu, Mors Yak'ta müren kuyruğu): zemin rengi
  yanlış seçiliyordu; yeni `boya` seçeneği köşeyi kesimden önce macentaya boyar. Flamingo Zürafa'daki ince çizik `enBuyuk` ile atıldı.
  Kontrol sayfaları `harita/belgeler/yeni-canavar-kontrol/fuzyon-*.jpg`.
- **Kanıt:** typecheck, ilgili testler (`src/data/fuzyon.test.ts` FUZYON-50 bölümü, Dungeondex, Wild Shape, jeton sığdırma, anlatı),
  build, check:harita (166/166; ilk koşuda volkan v2 tarayıcı çökmesi, tekrarda geçti). Ekran `docs/sabah/fuzyon-50/dev-sivrisinek.jpg` (Füzyon sekmesi 50 kayıt, Dev Sivrisinek kartı).
## APK-BOYUT: APK çıktısında webp yeniden sıkıştırma ve webm yedeği; jetonlar q85 (2026-12-20, jeton onayı 2026-12-21; kural sürümü 159, SAVE_VERSION 43, oda protokolü aynı)

- **Karar:** Play temel paket sınırı (200 MB, sıkıştırılmış) için önce küçültme (Seçenek A), Play Asset Delivery (B) yalnız plan. Dönüşüm yalnız `npm run build:apk` çıktısında (`scripts/apk-sikistir.mjs`, son adım); `public/`, `assets-ham/` ve web yapısı değişmez.
- **Kurallar** `data/apk-sikistirma.json`: klasör başına sharp webp ayarı, aynı piksel boyutu, yeni dosya eskinin %97'sinden küçükse yazılır, animasyonlu webp'ye dokunulmaz, yalnız `public/`'teki kaynağıyla bayt bayt aynı dosya işlenir (ikinci çalıştırma üst üste sıkıştırmaz), önbellek `node_modules/.cache/apk-sikistir/`. `effort 5` (6, kırk kat yavaş, 1–2 puan fazla).
- **Açık:** `esya` q82 + alfa q80 (−6,0 MB), `zarlar` near-lossless 60 (−2,2), `efekt`/`sprites` q85, kayıpsız dosyalar korunur (−0,3). SSIM en düşük 0,986; örneklerde gözle fark yok.
- **Jetonlar (kullanıcı onayı 2026-12-21, örnek sayfalarından sonra):** `characters` (256 px), `monsters`, `boss` q85, alfa kayıpsız, kayıpsız jetonlar kayıplıya (−27,5 MB; SSIM en düşük 0,991). Onayın koşulu: `characters/kucuk/` (96 px rozet kopyaları) ayrı ölçülür, kazancı 3 MB'ın altındaysa kayıpsız (dokunulmadan) kalır, üstündeyse q90. Ölçüm: q85'te 12,7 → 12,1 MB (−0,6 MB; 2896 dosyanın 111'i küçülüyor; 28,2 MB'ın %2'si) → kural `characters/kucuk` `kapali`, `characters`'tan önce (ilk eşleşen yol kazanır; sıra testte). q90 ve küçük jeton örnek sayfası gerekmedi.
- **Kapalı:** `maps` (zaten ≈q80; q82 %0,8, q75 %13 kazanç, ikinci kayıp). Ses (128/96 kbps) kuralsız.
- **Yedek silme (C):** `son/`, `acilis/` webm'leri APK'dan çıkar (−3,6 MB): `<source>` sırası mp4 önce (`EndVideo.tsx`, `MenuBackground.tsx`), Android WebView H.264 oynatır; sıra `src/app/apkSikistirma.test.ts`'te denetlenir. v2 karşılığı olan 69 v1 harita görseli (11 MB) çıkarılmadı: eski kayıt, web Game Master'ının odası ve `v2-harita.json` `kapali` onları açar.
- **Boyut:** `dist-apk/` 225,3 → 185,7 MB (−39,5), zip -9 180,6 MiB (189,4 MB), Play sınırının ≈19 MiB altı. Yalnız açık ilk kurallarla 213,3 MB / zip 206,2 MiB idi. Envanter, ölçüm, karar tablosu ve B planı `harita/belgeler/APK-BOYUT.md`.
- **Doğrulama:** typecheck, `src/app/apkSikistirma.test.ts` + `apk.test.ts` (jeton onayından sonra 6/6), `npm run build` (ana parça 460,90 kB), `npm run build:apk` (457,94 kB; jetonlarla tam yapı 2 dk 13 sn, önbellekle sonrakiler kısa), `public/characters/kucuk` ile `dist-apk/characters/kucuk` bayt bayt aynı, `check:harita -- --apk` 166/166 (dev sunucusu `public/`'ten okur, sıkıştırılmış dosyaları görmez), `node scripts/apk-e2e.mjs` (yeni adım: 8 mp4 sunuluyor, webm yok; Playwright Chromium H.264 oynatamadığı için oynatma değil dosya denetimi).

## MAGAZA-HAZIRLIK: mağaza hazırlık belgesi (2026-12-20; yalnız belge; kod, kural sürümü 159, SAVE_VERSION 43 aynı)

- **Ne:** `harita/belgeler/MAGAZA-HAZIRLIK.md`: Google Play, App Store, Steam için ücretler, kontrol listeleri, gizlilik politikası
  içeriği (bugünkü koda göre), çalınmaya karşı önlemler, `APK-ONCESI.md`'ye ek uygulama işleri (M1–M14) ve kullanıcı kararları (K1–K12).
- **Önerilen sıra:** önce Google Play (25 USD tek seferlik; yeni kişisel hesapta 12 test kullanıcısı × kesintisiz 14 gün kapalı test,
  ilk AAB'yle hemen başlatılmalı), sonra Steam (100 USD, güncel sayfada 30 gün bekleme) ve App Store (99 USD/yıl, Xcode 26, 4.2 riski).
- **Doğrulama:** `developer.apple.com` ve `developer.android.com` doğrudan okundu; `support.google.com`, `partner.steamgames.com`,
  `docs.github.com`, `developers.cloudflare.com`, EUIPO, TÜRKPATENT bu oturumun ağından açılmadı, yalnız alan adıyla sınırlı arama
  özetinden; belgede her satırda [okundu]/[arama]/doğrulanamadı işareti var.
- **Bulunan risk:** depo özel yapılırsa GitHub Free'de `yayin` ortamının sırları yok sayılır (yayın akışı durur) ve Actions ayda
  2.000 dakikaya iner (bugünkü hızla ≈1.800 dk/ay). Önce sırları depo sırlarına taşıyan ayrı görev gerekir (K3).
- **Açık kalan:** Steam gelir payı, Apple TL fiyatı, TÜRKPATENT kesin tarifesi (kaynaklar çelişkili), Steam'in Electron/overlay
  belgesi, Play mağaza görseli ölçüleri doğrulanamadı.

## ARKA-PLAN-YENILE: menü arka planlarının dört sahnesi yeni (2026-12-20; yalnız görünüm; mekanik, kural sürümü ve kayıt sürümü değişmedi)

- **Ne (kullanıcı kararı):** `public/acilis/` içindeki 12 dosya aynı adlarla değişti; seçim kuralı (yön × tema) ve `MenuBackground.tsx` aynı.

  | Aile | Ekran, tema | Eski sahne | Yeni sahne |
  |---|---|---|---|
  | `acilis-pc-light` | yatay, açık | gök harabesi 960×540 | Orion Yamaçları 1280×720 |
  | `acilis-pc-dark` | yatay, koyu | orman açıklığı 960×540 | Umay Gölü 1280×720 |
  | `acilis-mobil-light` | dikey, açık | taht salonu 648×1080 | taht salonu 720×1280 |
  | `acilis-mobil-dark` | dikey, koyu | zindan portalı 540×960 | volkan portalı 720×1280 |

- **Dosyalar:** hepsi 8 sn, hazır döngü; `assets-ham/acilis-yeni/`'den aynen kopyalandı. `npm run acilis` artık çalıştırılmaz (ikinci çapraz
  geçiş uygular, eski ham videolarla üstüne yazar). Eskiler yerelde `assets-ham/_yedek-acilis-2026-12-20/` içinde ve git geçmişinde.
  `public/acilis/` 3,01 → 4,19 MB.
- **Boyut/süre bağı yok:** `object-fit: cover`; kodda ve veride eski çözünürlüklere bağlı değer bulunmadı (`data/acilis-ekrani.json` logo
  açılışınındır).
- **Okunurluk:** paneller dört sahnede de okunuyor, karartma katmanı değişmedi. Tek düzeltme: ana menüde başlık ve sürüm satırı iki temada
  da açık renk + koyu gölge (açık temanın koyu yazısı yeni taht salonunda kayboluyordu).
- **Poster davranışı (gerçek Edge'de denendi):** hareketi azalt ve yükleme hatasında yalnız poster. Gizli sekme için kodda ayrı kural yok
  (önceden de yoktu); dokunulmadı.
- **Kanıt:** typecheck, 63 ilgili test, build (ana parça 460,44 kB / 500). Ekran `docs/sabah/arka-plan-yenile/menu.webp`.

## APK-SERUVEN-GIZLE: APK yapısında Serüven ve Dünya haritası yok, Serüven'e özgü dosyalar pakete girmez (2026-12-20; kural sürümü 159, SAVE_VERSION 43, oda protokolü aynı)

- **Karar (kullanıcı, 2026-12-20):** APK sürümünde Serüven ve Dünya haritası görünmez, kullanıcı açamaz; web sürümü
  (dice-hex.pages.dev) olduğu gibi kalır. Dosyalar depodan silinmez, yalnız APK paketine alınmaz.
- **Bayrak:** `npm run build:apk` = `vite build --mode apk --outDir dist-apk` (`.env.apk`: `VITE_APK=1`); tek okuma `src/app/apk.ts`
  (`APK_BUILD`, `SERUVEN_AVAILABLE`, `DEV_PAGES_AVAILABLE`). Değer derlemede sabit, kapalı dallar (SeruvenScreen, JourneyScreen,
  WorldMapViewer; Serüven verisi ve dünya katmanları) pakete girmez. Galeri parçası Dungeondex vitrininde kullanıldığı için pakette
  kalır, yalnız `#galeri` sayfası ve Ayarlar düğmesi kapalı.
- **APK'da kapalı:** ana menü Serüven ve Yolculuk kartı (cihaz kaydındaki `seruvenMenu`/`yolculuk` okunmaz), Ayarlar ▸ Geliştirici
  Serüven/Yolculuk anahtarları ve galeri düğmesi, `#dunya`, `#galeri` (giriş ekranı açılır), Serüven içindeki `#dugum`, Game Master
  kurulumundaki "Serüven" (sefer zinciri) paneli; bu ekranlara gelinirse giriş ekranına döner. ⚠ GM "Serüven" paneli ve Yolculuk da
  kapandı (arayüzde "sefer" = Serüven; Yolculuk o zincirin ekranı).
- **Paketten çıkarılan** (`data/apk-haric.json` `haric`, `scripts/apk-haric.mjs`): `public/maps/dunya` 15,9 MB (dünya karoları; yalnız
  `src/ui/world/`), `public/kita` 4,6 MB (kıta sayfaları; yalnız SeruvenScreen), `public/yerlesim` (şehir görünümleri; depoda yok,
  varsa) ve adı hiçbir derlenmiş dosyada geçmeyen `assets/` varlığı (Dünya haritasının `?url` ile içe aktarılan Hapishane katmanı,
  0,6 MB; Vite içe aktaran modül pakete girmese de yazıyor). Betik derlenmiş JS/CSS/HTML'de çıkarılan yola başvuru kalırsa başarısız.
  Game Master haritaları (`public/maps/<bölge>/`, sefer haritaları dahil) kalır.
- **Öneri (uygulanmadı, `oneri`):** gizli haritalar Hapishane ×4 (0,5 MB), Yeraltı Nehri ve Heykel Mağarası görselleri (v1 + v2, 0,4 MB)
  Game Master seçicisinde ve Dungeondex'te yok, yalnız Serüven/Yolculuk açar; çıkarılabilir, ama `check:harita` onları kayıtlı savaş
  yoluyla denediği için şimdilik pakette (toplam 1,0 MB). Kullanıcı kararı bekliyor.
- **Boyut:** `public/` 234,6 MB (dosya baytı; `du` 266 MB) → APK'ya giren 214,0 MB; `dist-apk/` 245,3 → 224,1 MB, zip -9 ≈217 MB.
  Play temel paket sınırı (200 MB) hâlâ ≈24 MB aşılıyor: ek paket (Play Asset Delivery) ya da küçültme ayrı görev
  (`APK-ONCESI.md` #3). Ana parça web 460,90 kB, APK 457,94 kB / 500 kB.
- **Doğrulama:** typecheck, `src/app/apk.test.ts` (web/APK bayrağı, kayıttaki anahtar), menü/ayarlar ve modül başlatma testleri,
  `npm run build`, `npm run build:apk`, `npm run check:harita -- --apk` 166/166 (v1 92, v2 74), `node scripts/apk-e2e.mjs` (dist-apk
  önizlemesi: giriş ekranı, Ayarlar, `#dunya`/`#galeri`, Dungeondex, sihirbaz, çevrimiçi oda + katılım, Game Master kurulumu → savaş;
  404 ve çıkarılan yola istek yok). Tam `npm test` çalıştırılmadı (hafif doğrulama).
- **Aynı dalda ayrı commit (kullanıcı isteği):** menü arka plan videosu sayfa gizliyken (`visibilitychange`) kaldığı yerde durur,
  görününce sürer; hareketi azalt ve yükleme hatası davranışı aynı (`MenuBackground.tsx` `menuVideoAction`).

## GEM-SIRA-DUZELT: taş ejderhanın 7 Normal satırı katı hedefe, tek tur (2026-12-20; kural sürümü 159 ve SAVE_VERSION 43 aynı)

- **Karar (kullanıcı, 2026-12-20):** takas yok, her satır yalnız kendi evresinin katı hedefine (Genç %50–65, Yetişkin %30–50, Kadim
  %20–30) ayarlanır; yalnız Alphanair, Deltanite, Omeganite, Sigmanite, Deltazar, Sigmazar, Gammazar. Yalnız `data/gem-tam3.json`
  `s158`/`s159` ayar çarpanları; canavar verisi, Alphanair'in Gladiator binicisi ve Alphatiny değişmez. Normal, 100 tohum, en çok 2
  aday, tek tur; Sigma iki üye sırasının (`k18-fighter`/`k18-wizard`) ortalamasıyla; can sırası testi yeşil.
- **Seçim kuralı:** katı hedefe giren aday; giren yoksa hedefe en yakın; ikisi de uzaklaşırsa eski değer. İki aday da hedefteyse
  (Deltanite %33 / %33) daha küçük değişiklik.
- **Sonuç (DENGE.md GEM-SIRA-DUZELT):** katı hedefte Alphanair %55 (B), Deltanite %33 (A), Omeganite %41 (B), Sigmanite %33 (A);
  hedefin 1 puan altında Deltazar %19 (A) ve Gammazar %19 (A); Sigmazar %47 (A; önce %2, B %80), yaklaşık: satır çok duyarlı, hedef
  önceki ayarla A arasında kalıyor, A bir puan daha yakın olduğu için tutuldu. İkinci tur yapılmadı.
- **Kilit:** tur sınırına takılan tohumu olan Alphanair (z2), Deltazar (z3), Gammazar (z1) yeni ölçümüyle kilide yazılmadı (kilit z0
  ister); eski kayıtları durur, `bekliyor` notunda yeni ölçüm. Sigmazar `istisna` (yaklaşık). Aile sırası: `omegyr > omegadrake`
  (Genç %37 bu turun dışında) ve `sigmadrake > sigmawyrm` (%33 ≤ %47) yeni istisna; `alphyr > alphadrake` ve `deltadrake > deltawyrm`
  notları güncellendi (kayıtlı değerler eski); `omegadrake > omegawyrm` kalktı.
- **Sıra farkı:** Fighter sırası çoğu satırda yüksek; en büyük fark 12 puan (Alphanair 49 / 61, burada Wizard yüksek), Sigmanite 11
  (38 / 27), Sigmazar 4 (49 / 45).
- **Açık:** Sigmazar'ın katı hedefi için önceki ayarla A arasında bir ara değer; z>0 üç satırın kilit ölçümü; Genç
  Omega satırı (omegyr %37) bu turun kapsamı dışında. Kullanıcı kararı bekliyor.

## SIGMA-GORUNMEZ: Sigma hattının görünmezliği SRD 5.2.1 Invisible/Hide kurallarına göre (2026-12-20; kural sürümü 158 → 159, SAVE_VERSION 43 aynı)

- **Karar (kullanıcı, 2026-12-20):** Sigma hattındaki (Sigmatiny/nair/nite/zar) Kristal Görünmezlik SRD 5.2.1 görünmezlik kurallarına
  uygun olacak ("SRD'de olup eksik kalanı tamamla" istisnası).
- **158 ve altındaki davranış (131'den beri):** Sigma görünmezken yeri "açığa çıkmamışsa" `range.ts` `checkReach` saldırıyı reddediyordu
  (`gemImzaCore.ts` `gemSigmaGizli`). Saldırı, nefes ya da büyü yerini sonraki kendi turuna dek açıyordu (işaret `gem131:acik`).
  Yapay zekânın aday komutları ve oyuncunun saldırısı aynı kapıdan geçtiği için ikisinde de hedef seçilemiyordu. Teşhis (4 tohum,
  k18-fighter, Sigmanair/Sigmanite): Sigma her kendi turunda saldırdığı için kural pratikte devreye girmiyordu (parti turlarının
  %0'ında gizli; turların %80–98'inde saldırı, isabet %56). Uç sonuçların (%0 ya da önceki ayar adayında %86) nedeni sayısal: görünmez
  hedefe saldırı dezavantajlı olduğundan isabet olasılığı karesine yakın düşüyor, küçük kol değişiklikleri sonucu sert oynatıyor.
- **SRD metni (docs/SRD_CC_v5.2.1.pdf, okundu):** Invisible: inisiyatif avantajı (Surprise), görme gerektiren etkilerden etkilenmez
  (Concealed), ona saldırı dezavantajlı, onun saldırısı avantajlı (görebilen hariç). Görünmezlik yeri gizlemez. "Unseen Attackers and
  Targets": göremediğin hedefe saldırı dezavantajlı, ister yerini tahmin et ister duyduğun hedefe saldır; hedef o yerde değilse ıskalarsın.
  Gizlenmişken saldırı zarı atan yerini açık eder. Hide: Heavily Obscured ya da 3/4/Total Cover arkasında ve görüş dışındayken DC 15
  Dexterity (Stealth); başarıda gizliyken Invisible, toplam bulma DC'si (Wisdom (Perception)); yüksek ses, bulunma, saldırı zarı ya da
  sözlü bileşenli büyü gizlenmeyi bitirir.
- **Ne (159, tek sabit `src/battle/sigmaGorunmezSurum.ts` `SIGMA_GORUNMEZ_VERSION`):**
  - `gemSigmaGizli` 159+'da hiç doğru dönmez; "Yeri açık" işareti (`gem131:acik`) yazılmaz. Görünmez Sigma hedef seçilebilir; saldırı
    dezavantajı ve Sigma'nın saldırı avantajı mevcut Invisible kuralından (`sightConditions`) gelir.
  - Gizlenmiş (Hide) ve yeri bilinmeyen Sigma'ya saldırı reddedilmez, dezavantajlı yapılır (kaynak "Yer tahmini (görülmeyen hedef)",
    `range.ts` `checkReach`). ⚠ Yorum: motor yer tahminini Sigma'nın gerçek altıgeni sayar (yanlış altıgen tahmini modellenmedi). Bulma
    (pasif Algı/Arama) ve saldırıda açığa çıkma mevcut gizlenme kuralından (`stealth.ts`, `attackRevealEvents`) aynen.
  - Başka canavara dokunulmadı: Sigma dışında gizlenmiş yaratık 159'da da hedef seçilemez; Sigma dışında 159 = 158.
  - Denge katmanı `data/gem-tam3.json` `s159` (159+ en üstte, `gemAyarAt`).
- **Tek ayar turu (100 tohum, Normal, iki parti; ayrıntı DENGE.md SIGMA-GORUNMEZ):** 159 temel Sigmanair %33, Sigmanite %0, Sigmazar %0
  (158 ile aynı). s159 ile Sigmanair %66 (Genç %40–75, kilitlendi), Sigmanite %6 (Yetişkin %25–60) ve Sigmazar %2 (Kadim %15–40):
  yaklaştı, "yaklaşık, ayar bekliyor" istisnasıyla kilitlendi; ikinci tur yok. Yavru = Genç (%66) sıra istisnası. Kolay ölçülmedi.
- **Testler:** `src/battle/sigma159.test.ts` (4), `src/battle/dengeSifir.test.ts` 159'u kapsar; `src/room/masa/determinizm.test.ts`
  sürüm sabiti 159.

## GEM-KILIT-158: taş ejderha Normal kilidi, tek ayar turu (2026-12-20; kural sürümü 158, SAVE_VERSION 43 aynı)

- **Çerçeve (kullanıcı, 2026-12-19):** gem hatları için en çok 2 teşhis + 1 ayar turu; kabul aralığı hedefin ±10 puan gevşetilmişi
  (Yavru %55–80, Genç %40–75, Yetişkin %25–60, Kadim %15–40); aralığa giren satır hemen kilitlenir, girmeyen "yaklaşık, ayar bekliyor"
  işaretiyle kilitlenip bırakılır; yalnız Normal (Kolay ve eski partiler bu turda yok).
- **Ne:**
  - `data/gem-tam3.json` `s158`: 7 satır (Deltatiny, Omegatiny, Gammanair, Omeganite, Omegazar, Gammazar, Alphazar); her kol ±%25 içinde,
    can sırası korunur. Aralığa giren ya da yaklaşan aday tutuldu; uzaklaşan (Sigmanair, Sigmanite, Sigmazar, Alphanite) eski değerde
    kaldı (Sigma SIGMA-GORUNMEZ'de yeniden).
  - Harita (kullanıcı kararı): Alphazar `k29-col-kanyon-nehri` (göl senaryosunda parti yüzen Gargantuan'a ulaşamıyordu), Gammazar
    `k29-dag-kayalik` (dag-karakol cebinde kıpırdayamıyordu). İkisi de `BOSS_SCENARIOS`'ta vardı; Serüven değişmedi.
  - Kilit dosyası `data/boss-denge-olcum.json`: yeni `gevsek` alanı (yalnız taş ejderha Normal satırlarının aralığı, `bossDengeKilit.ts`
    `hedefAraligi`), 15 satırın 158 kaydı (100 tohum, z 0), yaklaşık satırlar `istisna`da (Alphanair, Omeganair, Deltanite, Omeganite,
    Deltazar), bozulan aile sırası `siraIstisna`da. Tur sınırına takılan Alphatiny (z2), Omegazar (z1), Gammazar (z2) `bekliyor`da eski
    kaydıyla.
  - Kilit imzası `s158`/`s159` katmanlarını içerir; `bossRun --ilk-tohum N` (iki yarım ölçümü birleştirmek için), `--gem` `s158`/`s159`'a yazar.
  - Dungeondex taş ejderha metni savaş değerleriyle yeniden üretildi (`scripts/katalog-f2-kadim.mjs` `s158`/`s159`'u da okur).
- **Ölçüm:** tablo DENGE.md GEM-KILIT-158. Monsters.json'a dokunulmadı, öneri yok.
- **Açık iş (kullanıcı, 2026-12-20; şimdi dokunulmadı):** GOVDE-158'in "Multiattack'ı olan canavar uzun erişimli tek saldırıda durmaz,
  Multiattack'ı yapabileceği yere yürür" düzeltmesi yalnız çok altıgenli gövdede. Tek altıgenli canavarda da aynı kalıp olabilir
  (erişimi Multiattack'tan uzun tek saldırısı olan canavar o erişimde durup her tur tek saldırı yapar). Düzeltme parti senaryolarının
  sonuçlarını değiştirir: yeni kural sürümü ve 3–4 senaryolu regresyon ister.
## FUZYON-EK-4: dört yaratık daha füzyon sayılır (2026-12-20; kural sürümü ve kayıt sürümü değişmedi)

- **Ne (kullanıcı kararı):** Dikenli Kaplan (`quill-pard`, Thorned Tiger: Tiger + kirpi), Göl Atı (`lake-horse`: Riding Horse + yılan
  balığı), Buz Altı Kapanı (`ice-lurker`: Giant Toad + balık) ve Zulmet (`zulmet`: fener balığı + maymun) füzyon; hikâyede Kara
  Malek'in deneyleri. Yürüyen Koru, Bone Keeper ve Boynuzlu Avcı normal canavar kalır.
- **Yalnız etiket ve hikâye:** `kaynak` (`yeni-1`), tür (Beast değil), stat, CR, ortam ve grup aynı. İşaret `data/canavarlar-yeni.json`
  `ebeveyn` (kaynak `scripts/lib/yeni-anlati.mjs` `FUZYON_EK`; elle düzenlenmez), çalışma anında `fuzyonEk` ve tek sorgu
  `isFusionMonster` (`src/data/index.ts`). Motor bunu okumaz: Wild Shape/Polymorph havuzu `kaynak: fuzyon` + `data/fuzyon-bicim.json`'a
  bakar, dördü havuzda değil.
- **Görünen yerler:** Game Master seçicisinin "Füzyon" katı (kademelerden çıkar; satırda "Füzyon · <grup>") ve Dungeondex'in Füzyon
  sekmesi (26 → 30; ilk etiket "Füzyon", "Ebeveynler" satırı). Anlatının sonuna TR/EN köken cümlesi.
- **"Dikenli Pars":** ikinci kayıt yok; ad KESIM-VE-EKLEME sonrasında zaten "Dikenli Kaplan / Thorned Tiger" olmuştu, birleştirme gerekmedi.
- **Yorum ⚠:** kullanıcının "yılanbalığı/balık" seçeneğinden yılan balığı (Eel) yazıldı; EN karşılıkları Hedgehog, Fish, Anglerfish, Monkey.
- **Kanıt:** önce/sonra karşılaştırmada dosyanın yalnız `_not`, `anlati` (dört kayıt) ve `ebeveyn` alanları farklı. Test
  `src/data/yeniCanavarlar.test.ts` "FUZYON-EK-4"; ekran `docs/sabah/fuzyon-ek-4/fuzyon.png`.

## ODA-8f-2: kampanya notları ve oturum özeti (2026-12-20; ODA_PROTOKOL 6 → 7; kural sürümü 158, SAVE_VERSION 43, karakter kayıt sürümü 4 ve KAMPANYA_SURUM 1 değişmedi)

- **Ne:** plan `harita/belgeler/ODA-TASARIM.md` §11.4. Notlar kampanyada (Game Master cihazı), host oturum boyunca yetkili;
  oyuncuya yalnız `herkes` notu gider, `gm` notu hiçbir zarfta Game Master dışına çıkmaz, oyuncunun `kendime` notu kendi
  cihazında (`rpg-battle-notlarim`). "Oturumu bitir" taslak özeti (katılanlar, savaşlar ve düşenler, seviye atlayanlar, açık d20
  zarlarında doğal 20/1) Game Master düzenler, `oturumId`'li `herkes` notu olarak yayınlanır, oturum kapanır.
- **Plandan farklar (kararım):** yazar kimliği kampanya oyuncu kimliği (8f-1 modeli; Game Master null); ayrı `oturum_ozeti`
  mesajı yok (özet bir nottur, `not_degisti` ile gider); kimliksiz ve susturulan oyuncu not yazamaz, okur; oturum bitince oda
  açık kalırsa yeni oturum kendiliğinden açılmaz ("Yeni oturum başlat"); not etiketleri yok. Sınırlar: kampanya başına 200 not ve
  400 000 karakter (localStorage payı), oyuncu dakikada 10 yazma/silme.
- **Savaşa dokunmaz:** determinizm testi (`src/room/masa/determinizm.test.ts`) her komutta oyuncu ve Game Master not trafiğiyle
  (eski sürümden düzenleme dahil) aynı olayları, durumu ve replay'i veriyor; not metni savaş olaylarına girmiyor.
- **Doğrulama:** typecheck; `src/room` (protokol, host, istemci, kampanya, notlar, determinizm), `src/screens/masa`,
  `od1-oda`, `oda6Canli`, `odaSunucu`, `modulBaslatma` + `kancaYaprak`; build (ana parça 460,31 kB / 500 kB, değişmedi); uçtan uca
  `node scripts/oda8f2-e2e.mjs --ekran` (`docs/oda-8/notlar.png`) ve `oda8f-e2e.mjs`. `check:harita`, `check:ses` dokunulmadı; tam
  `npm test` çalıştırılmadı. Protokol değiştiği için yayında önce aktarıcı, sonra oyun yayınlanır.

## CEKIRDEK-3: çekirdekte dilden bağımsız sıralama ve zorunlu `rng` (2026-12-20; kural sürümü 158, SAVE_VERSION 43, karakter kayıt sürümü 4, ODA_PROTOKOL 6 değişmedi)

- **Ne:** plan `harita/belgeler/CEKIRDEK-3-PLAN.md` (APK öncesi listesinin 6. maddesi). Çekirdekte eşitlik bozma
  `localeCompare` yerine `src/rules/order.ts` `cmpCode` (UTF-16 kod birimi): 33 çağrı (`src/battle` 27, `rules/advancement.ts`,
  `map/maps.ts` 2, `map/izgara/veri.ts`, `content/store.ts`, `content/paketDurum.ts` hikâye tablosu). `rollDie`, `rollDice`,
  `rollExploding`, `rollD20`, `resolveAttack`, `resolveSave`, `shortRest` varsayılan `Math.random` almaz; buna dayanan iki test
  `rng`'yi açıkça verir. Arayüz ad sıralamaları (`src/ui`, `src/screens`) kullanıcının dilinde kalır.
- **Kanıt kuralı (kullanıcı):** önce/sonra kanıtında bir çağrıda fark çıkarsa o çağrıya dokunulmaz. Kanıt: matris regresyonu,
  `govde158`, `kanca122Regresyon`, `yz114Regresyon`, `bossEsya113Regresyon`, `kayitSurumleri` (44 fikstür) önce ve sonra 79/79,
  hem varsayılan dille hem `LANG=tr_TR.UTF-8`; dil testi `node scripts/cekirdek3-dil.mjs` (`src/sim/cekirdek3Dil.ts`) 18 imza
  tr = en ve önce = sonra. Eşdeğerlik testi `src/rules/order.test.ts`: gerçek anahtar kümelerinde `cmpCode`, Türkçe ve İngilizce
  harmanlama her ikilide aynı sırayı verir.
- **Açık iş: dokunulmayan iki çağrı ⚠ (kullanıcı kararı 2026-12-20: bu görevde kod değişmez, ayrı görevde karar verilecek):** `battle/imza122.ts` zıpkın sırası tur anahtarını ("tur:sıra") dizgi olarak
  karşılaştırıyor; kod biriminde "10:1" < "1:5", harmanlamada tersi (10. turdan sonra sıra değişirdi; tr ile en arasında fark yok).
  `content/paketDurum.ts` "en sık ilkel" eşitliği camelCase adlarda ("buyuluVurus" / "buyuVer") farklı; yalnız
  `PAKET-DURUM.md` sırası. Kilit testi `src/data/cekirdekBelirlenim.test.ts` ikisini gerekçeli istisna sayar; başka
  `.localeCompare(` ya da `= Math.random` (çekirdek: `battle`, `rules`, `map`, `room`, `content`, `journey`) kırmızı yanar.
  Açık iş 1: imza122 zıpkın sırası için tur anahtarını sayısal karşılaştırmak (önce tur, sonra sıra) davranış değişikliğidir;
  10. turdan sonraki zıpkın sırasını değiştirebilir, bu yüzden kural sürümü ister. Açık iş 2: paketDurum "en sık ilkel"
  eşitliği yalnız belge sırasıdır, `cmpCode`'a geçmek kural sürümü istemez. İkisi kapanınca kilit testindeki istisna sayısı düşürülür.
- **Kapsam dışı:** `structuredClone` (plan adım 5) APK kabuk görevinde WebView sürümüyle birlikte; `room/code.ts` ve
  `room/adapters/websocket.ts`'teki `Math.random` oyun durumuna girmez.
- **Doğrulama:** typecheck, yukarıdaki testler, `modulBaslatma` + `kancaYaprak`, `order`/`cekirdekBelirlenim`/`combat`/`dice`
  testleri, build (ana parça 460,31 kB / 500 kB). `check:harita`, `check:ses` dokunulmadı; tam `npm test` çalıştırılmadı.

## APK-ONCESI: APK öncesi eksik listesi ve CEKIRDEK-3 planı (2026-12-20; yalnız belge, kural ve kayıt sürümü aynı)

- **Belge:** `harita/belgeler/APK-ONCESI.md`: APK'yı doğrudan engelleyen 7 madde (Android kabuğu, simge/manifest, ≈266 MB varlık,
  yalnız `localStorage`, telefonda YZ süresi, çekirdekte dile bağlı sıralama, mağaza metinleri), test/denge, görsel, harita, EN,
  kısmi özellik, kullanıcı kararı bekleyenler ve APK sonrasına kalanlar. DURUM-2026-11-20'nin bayat engelleri (`icerik/` APK'da
  yok, Dungeondex ekranı yok) düzeltildi.
- **Kullanıcı kararı:** listenin 6. maddesi (CEKIRDEK-AYRIM adım 3) önce, ayrı görev olarak; plan `harita/belgeler/CEKIRDEK-3-PLAN.md`,
  onay bekliyor.
- **Bulgu:** odada oyuncu cihazı savaşı yeniden hesaplamaz; host'un olaylarını yalnız reducer'la uygular (`room/client.ts`), her 20
  yayında özet denetimi ayrışmayı tam anlıkla onarır. Motordaki 28 `localeCompare` olay üreten ya da YZ işlevlerinde, reducer
  zincirinde yok; dile bağlı sıralama bugün cihazlar arası ayrışma üretmez. Asıl risk test/sim altınlarının makineler arası
  (`tr-TR` ↔ `en-US`) tekrarlanabilirliği. `Math.random` varsayılanlarına yalnız 2 test dayanıyor (geçici `tsc` ölçümü, geri alındı).
  `CEKIRDEK-AYRIM.md` §8'e yönlendirme satırı eklendi.

## ODA-8f-1: Kampanya ve cihaz kimliği (2026-12-19; kural sürümü (158), SAVE_VERSION 43, karakter kayıt sürümü 4, ODA_SURUM 2 değişmedi; ODA_PROTOKOL 5 → 6)

- **Bölme (plan izniyle):** ODA-8f iki PR. 8f-1 (bu) yerel kampanya, cihaz kimliği, bilinen oyuncunun onaysız girişi, kopyanın
  sürmesi, engel; 8f-2 notlar ve oturum özeti (protokol 7). Sonraki dilimlerin numaraları birer daha kayar (8g 8, 8j 9).
- **Ne:** Game Master odada "📜 Kampanya" katından kampanya başlatır (yalnız bu cihazda, `rpg-battle-kampanya`, `KAMPANYA_SURUM` 1;
  odada isteğe bağlı `kampanyaId`). Oda kodu her oturumda değişse de oyuncu tanınır: bilinen oyuncu katılım onayı açıkken de onaysız
  girer, karakterinin odadaki son hâli kendiliğinden gelir (oyuncunun cihazında asıl karaktere yazılır, ODA-6a yolu). Oturum oda
  çevrimiçi açılınca başlar (sayfa yenilenince aynı oturum sürer), kapanınca biter; biten savaş (harita, sonuç, tur) açık oturuma.
  Oyuncu listesinde Engelle/Engeli kaldır ve Unut; dışa/içe aktarma (JSON, `dice-and-hex-kampanya`) ve Kampanyayı sil.
- **Kimlik ⚠ (plandan sapma):** plan "HMAC(sır, nonce)" diyordu; Game Master sırrı bilmeden HMAC'i doğrulayamaz. Yerine Game
  Master anahtarı kalıbı (§10.2): oyuncu cihazı 128 bit sırrı (`rpg-battle-cihaz`) kimseye göndermez; kampanyaya özel sırrı
  `HMAC(cihazSırrı, "dice-hex/kampanya/" + kampanyaId)`'nin ilk 128 bitini yalnız o kampanyanın Game Master'ına gönderir; Game Master
  yalnız SHA-256 özetinin ilk 80 bitini (oyuncu kimliği) saklar. Game Master öbür kampanyalarda oyuncuyu taklit edemez, kayıt (ve
  ileride 8h bulutu) sızsa sır sızmaz. SHA-256/HMAC saf JS (`src/room/masa/cihaz.ts`): yerel ağ odası http'den açılınca tarayıcı
  `crypto.subtle` vermez. Kurtarma kodu (32 onaltılık hane) oyuncunun "🔑 Cihaz kimliği" katında; başka cihaza girilince eski kimlik
  o cihazda değişir. P-256 anahtar çifti gerekmedi.
- **Protokol 6 ⚠:** aktarıcı adaydan (henüz kabul edilmemiş bağlantı) yalnız `katil` geçirir; ayrı bir kanıt mesajı host'a ulaşmazdı.
  Bu yüzden tek yeni mesaj host → oyuncu `kampanya_sor { kampanyaId }`; oyuncu aynı `katil`'i `kampanyaId` + `kampanyaSir` ile yeniden
  yollar (alanlar isteğe bağlı, doğrulanır). Aktarıcı kodu değişmedi; YAYIN-OTO protokol değiştiği için yine önce aktarıcıyı yayınlar.
- **Devralma:** aynı oyuncu kimliğinin kopuk eski üyeliği (sekme kapandı, oturum anahtarı kayboldu) yeni bağlantıya geçer: kopyalar,
  rol, karar, özel mesajlar, susturma, açık zar/tepki istemleri, bekleyen savaş sonuçları. Savaşta karakterin sahibi `ownerId`
  (karakter kimliği), üye kimliği değil; savaş olaylarına dokunulmaz. Eski üye bağlıysa (aynı cihazda iki sekme) devralma yok, iki üye.
- **Plandan diğer farklar:** oda ayarları kampanyaya kopyalanmaz, odada kalır (tek kaynak); "engelle" (Apple 1.2, §11.12) bu dilimde:
  engelli `red{onay}` alır, odadaysa susturulur, onay bekleyen engellenince reddedilir; "Oturumu bitir" düğmesi 8f-2'de oturum
  özetiyle gelir, şimdilik oturum oda kapanınca biter.
- **Önceki hata (ODA-5'ten kalma):** aktarıcı reddedilen adayın bağlantısını kapatıyordu; oyuncu cihazı bunu kopma sayıp 4 sn sonra
  yeniden katılıyor, reddedilen istek Game Master'a tekrar düşüyordu. Artık `red` alan istemci kendiliğinden yeniden bağlanmaz
  (`odaCanli.ts` `reddedildi`; yeni katılımda sıfırlanır). Uçtan uca betik 9 sn bekleyip yeni istek gelmediğini sınar.
- **Gizlilik:** kampanya ve kimlik yalnız cihazlarda; sunucuda hiçbir şey saklanmaz (aktarıcı yükü açmaz). Kampanya sırrı yalnız
  oyuncu → Game Master `katil`'inde gider; testte host'tan çıkan hiçbir zarfta yok.
- **Determinizm:** `src/room/masa/determinizm.test.ts`'e kampanya trafiği: oda kampanyaya bağlı, katılım onayı açık, bilinen ikinci
  cihaz 12 adımda bir kopup yeni kimlikle döner ve eski üyeliğini devralır. Olaylar, durum ve replay aynı; oyuncu kimliği savaşa girmez.
- **Doğrulama:** typecheck ve build geçti (ana parça 460,35 kB / 500 kB; `KampanyaPaneli` tembel parça 8,26 kB); ilgili 25 test dosyası,
  162 test geçti (yeni `src/room/masa/kampanya.test.ts` 12, `src/screens/masa/kampanyaPaneli.test.tsx` 4; SHA-256 FIPS ve HMAC RFC 4231
  vektörleri). `node scripts/oda8f-e2e.mjs --ekran` geçti (iki oturum, onaysız dönüş, kopya sürmesi, red sonrası yeniden istek yok;
  `docs/oda-8/kampanya.png`). `check:harita` ve `check:ses`: dokunulmadı (harita, savaş çizimi ve ses değişmedi). Tam `npm test`
  çalıştırılmadı.

## ASA-YENIDEN-RENK: beş Wizard asasının yeni çizimi (2026-12-19; kural ve kayıt sürümü aynı, yalnız görünüm)

- **Yeni ikonlar:** Serap, Sığınak, Hattat ve Aldatma Asası `alt-sinif-yadigar/wizard-asalar-yeniden-renk.jpg`'den; Uzay Bükme Asası tek asalık
  düzeltilmiş `uzay-bukme-asa-birlesik.jpg`'den (ilk sayfadaki Uzay Bükme hücresi kullanılmaz). Kimlikler (`asa-wizard-<alt>`), alt sınıf
  eşlemesi, adlar ve mekanik değişmedi.
- **Yedek:** eski 10 webp yerelde `assets-ham/esya/_yedek-asa-yeniden-renk-2026-12-19/` (depo dışı); eski ham sayfalar da yerinde durur.
- **Kesim düzeni:** sayfa ızgaraya oturmuyor (üstte 3, altta 2 hücre). `duzen` artık [kolon, satır, "bilesen", boş yerler] alır: asa, hücreyle
  değil nesne kutusuyla kesilir, ayraç çizgisi kesime hiç girmez. Nesne kutusu kipinde `null` öğe de sayılır (kullanılmayan çizim sırayı
  bozmaz); öbür nesne kutulu sayfalarda `null` yok, çıktıları aynı.
- **Kenar temizliği:** ham çözünürlükte 5 asada kayıp nesne pikseli 0. Aldatma kurdelesinin 3 px'lik yarığı ham çizimde soluk sarı-yeşil;
  yalnız bu kimlikte `boslukZorla` ile yeşili nötrlendi.
- **Doğrulama:** typecheck ve build geçti (ana parça 460,34 kB / 500 kB); ilgili 5 test dosyası, 40 test geçti. `check:harita` ve `check:ses`:
  dokunulmadı.

## ODA-8e: İşaret ve çizim (2026-12-19; kural sürümü (158), SAVE_VERSION 43, karakter kayıt sürümü 4 değişmedi; ODA_PROTOKOL 4 → 5)

- **Ne:** çevrimiçi odada herkes (≡ ▸ Çizim) haritaya çizer, işaret koyar, kendi çizgisini siler; Game Master herkesinkini
  siler, "Hepsini sil" ve "Oyuncular çizip işaretleyebilir" anahtarı onda. Kalem, işaret, silgi; 8 renk, 3 kalınlık; ömür "Sıra
  değişince" ya da "Savaş bitince". Çizgiler jetonların üstünde; işaret 3 sn yanıp söner, çizenin adıyla. Tek cihazda yok.
- **Protokol 5 (⚠ plandan sapma):** plan "aynı dalda ise 4" diyordu; 8d (protokol 4) ayrı PR'da yayınlandığı için yeni mesajlar
  5'e çıkardı. Yeni istemci mesajları `isaret`, `cizim_ekle`, `cizim_sil`; host mesajları `isaret_goster`, `cizim_durum`,
  `cizim_eklendi`, `cizim_silindi`. Sonraki dilimlerin protokol numaraları birer kayar (8f 6, 8g 7, 8j 8). YAYIN-OTO merge'te önce
  aktarıcıyı (kod aynı) sonra uygulamayı yayınlar.
- **Veri:** çizgi bitince tek mesaj (nokta nokta değil), 1 birime nicemli, en çok 200 nokta; host en çok 300 çizgi tutar (en
  eskisi düşer), çizginin kimliğini ve sahibini host verir (üye başkasının kimliğiyle çizemez). Çizgi çizildiği haritanın
  anahtarıyla tutulur (sisle aynı anahtar); oyuncuya yalnız oynanan haritanın çizgileri gider. Hız kovası (§11.0): işaret 2/sn,
  çizgi 20/dk; Game Master'a sınır yok.
- **Ömür:** `tur` çizgileri sıra (tur ya da sıradaki) değişince, hepsi savaş bitince ve yeni savaşta (kayıttan yükleme dahil)
  silinir; bitmiş savaşa çizgi eklenmez. İşaret hiç saklanmaz. Çizimler savaşa, kayda ve Game Master'ın canlı kaydına girmez:
  diriltilen odada çizgi yok.
- **Denetim:** "Oyuncular çizebilir" host'ta tutulur (plandaki `masaAyar.cizim` yerine; oda kaydına girmez, varsayılan açık);
  kapalıyken oyuncunun işareti ve çizgisi alınmaz, kalemi dokunuşu yakalamaz, kendi çizgisini panelden silebilir. İzleyici
  çizmez. Sustur (§10.6) üyenin çizgilerini siler ve susturma sürdükçe işaret/çizgisini almaz; susturma kalkınca silinenler geri
  gelmez (plandaki "saklar" silme olarak uygulandı).
- **İşaret biçimi (⚠ plandan sapma):** plandaki "uzun basma ya da Alt+tık" yerine panelin İşaret aracı: savaşın dokunuşlarıyla
  (seçim, hedef, kamera) çakışmasın diye. Araç kapalıyken harita aynen çalışır.
- **Sis ile:** sis düzenlenirken kalem dokunuşu yakalamaz; ≡ ▸ Sis çizim aracını kapatır, ≡ ▸ Çizim sis düzenlemesini durdurur.
  Çizgi sisin içinde de görünür (Game Master'ın çizgisi sisteki yeri işaret edebilir; yalnız çizgiyi gösterir).
- **Yer:** arayüz plandaki `src/ui/masa/` yerine öbür masa araçlarıyla `src/screens/masa/CizimKatmani.tsx` (tembel ≈8,9 kB);
  ana parça 460,34 kB / 500 kB (değişmedi).
- **Determinizm testi:** her komutta oyuncu ve Game Master işaret koyar, çizer (`tur`/`savas`), ara ara siler; olaylar, durum,
  `replay` açık/kapalı eşit, oyuncunun çizgileri host'unkiyle aynı, savaş olaylarında çizim yok (tohum 7, 21).
- **Doğrulama:** typecheck; `src/room` (yeni `src/room/masa/cizim.test.ts`), `src/screens/masa` (yeni `cizimKatmani.test.tsx`),
  `src/i18n`, `modulBaslatma`, `kancaYaprak`, `dikeyYerlesim` 22 dosya 145 test geçti; build geçti; `npm run check:harita` 166
  varyant, düşen 0; tarayıcıda `node scripts/oda8e-e2e.mjs --ekran` geçti (ekran görüntüsü `docs/oda-8/cizim.png`, GM solda,
  oyuncu sağda). Tam `npm test` ve `check:ses` çalıştırılmadı.

## ALT-AD-DENETIM: Çapkın Kavalye adı geri geldi, alt sınıf ad kayıtları eşitlendi (2026-12-19; kural sürümü, SAVE_VERSION ve karakter kayıt sürümü aynı)

- **Bulgu:** "Hat Bekçisi" yazım hatası değil, 2026-11-21 telif temizliğinde (`77fe3e693`) 26 alt sınıf adıyla birlikte bilerek
  değişmişti; 2026-12-05 avukat onayı (ICERIK-DEPOYA) yeni adlarla olan paketi kapsıyor.
- **Karar (kullanıcı, 2026-12-19):** yalnız `capkin-kavalye` "Çapkın Kavalye"ye döner; öbür adlar aynı kalır,
  `harita/belgeler/ALT-AD-DENETIM.md` tablosunda (24 ad: 22 paket + `life-domain`, `oath-of-devotion`) kullanıcı kararına bekler.
  Avukat onayı "Hat Bekçisi" adıyla verilmişti; bu ad değişikliği onaydan sonra.
- **İngilizce ad:** "Line Keeper" yerine "Dashing Gallant" (temizlik öncesi İngilizce ad kayıtta yok; "Cavalier" yayıncı alt sınıf adı
  olduğu için seçilmedi). Kullanıcı değiştirebilir.
- **Eşitlenen kayıtlar:** `icerik-liste.txt` (capkin-kavalye; samuray "Ronin" → "Yeniçeri", KANCA-122'den kalmıştı),
  `data/dungeondex-gorsel-esleme.json` `ad`, hücre etiketleri (`data/jeton-hucre-sirasi.json`, `scripts/toplu-kesim.py`; SRD
  hücrelerinde Çılgın Savaşçı/Bilgi/Açık El/Bağlılık/Ejderha Büyücülüğü oyundaki adın kısa hâline; "İblis Hamisi" `ALT_AD` kararı
  olduğu için kaldı), `PAKET-HATA-TARAMA.md`. Geçmiş DECISIONS girdileri yeniden yazılmadı.
- **Değişmeyen:** kimlikler, özellik adları, mekanik, kayıtlar; eski karakterler kimlikle açılır.
- **Doğrulama:** typecheck ve build geçti (ana parça 460,34 kB / 500 kB); `as2`, `gorselEsleme`, `wizardJeton`, `clericJeton` dahil
  12 test dosyası 136 test geçti; `check:icerik` 12 paket, 0 hata.
## IKON-HARITA-GURZ: pusulalı Harita Asası, dumansız Tütsü Gürzü (2026-12-19; kural ve kayıt sürümü aynı, yalnız görünüm)

- **Harita Asası** (`asa-wizard-imza_harita`, Wizard 7. evre asası): yeni tek asa `alt-sinif-yadigar/wizard-asa-harita-pusula.jpg`. Eski
  tomar + pergel çizimi (asa B sayfası, hücre 7) kesim listesinden çıktı, `yadigar-esleme.json`'da yedek olarak işaretli. Yadigâr olan
  Harita Parşömeni ayrı eşyadır, değişmedi.
- **Tütsü Gürzü** (`censer-mace-l1`…`l7`): yedisi de `silah-tutsu-gurzu-v2.jpg`'den. Sıra eskisiyle aynı (4 + 3, L1–L7), bu yüzden kimlikler
  aynı kaldı; eski `silah-tutsu-gurzu.jpg` ham klasörde durur, okunmaz.
- **İnce çizgiler:** ham çözünürlükte zemin tonu taşımayan hiçbir piksel silinmedi (8 ikonda kayıp 0). Asanın kıvrımındaki iki kapalı zemin
  cebi (34 px) yalnız bu kimlikte `boslukZorla` ile temizlendi. Kesim betiği değişmedi.
- **Kapsam:** 16 ikon dosyası (8 × 256 ve 96 px) değişti, diğer ikonlara dokunulmadı. Önce/sonra sayfası yerel (`ESYA-IKON-KONTROL/`, git dışı).

## GOVDE-158: çok altıgen gövdede alan çıkışı, yüzücü sığması, iki yapay zekâ düzeltmesi (2026-12-19; kural sürümü 158, SAVE_VERSION 43 aynı)

- **Neden (teşhis):**
  - Bronz Kadim %97 ve nefesini neredeyse hiç kullanmaması. Recharge doğru çalışıyor: nefes 17 turun 17'sinde hazırdı. Kullanılmama
    nedenleri: (a) yapay zekâ, çizgide yıldırıma bağışık bronz dostu (Genç/Yavru) olduğu için nişanı reddediyordu; (b) çizgi 37 altıgenlik
    gövdenin ortasından (çapa) çıkıyor, ağaç ve yükseklik çoğu yönü kesiyordu (COKLU-ALTIGEN #4); (c) ejderha kendi nefes alanındaydı.
    Kalan turlarda değerlendirici, dirençli ve Evasion'lı tek hedefe nefes yerine 3 Rend'i doğru seçiyordu.
  - Gem ejderhalarının beşi de kendi nefesine kurtarma atıyordu (bağışık oldukları türde; zararsız ama yanlış).
  - Alphazar (yüzücü, Gargantuan, gölde): `bodyFitProblem` derin suyu yüzücüye açmıyordu; yapay zekânın 19 aday yerinin hepsi eleniyor,
    ejderha hiç yer değiştirmiyordu.
  - Davranış teşhisi (Omega/Delta/Alpha/Gamma, tablo DENGE.md GOVDE-158): Deltazar uçarak yaklaşamıyor, %15 boş tur geçiriyordu.
    Uçanın seyir yaklaşması (`cruiseMove`) en yakın 6 çapayı yalnız çapa altıgeniyle süzüyordu; Gargantuan gövde altısına da sığmayınca
    hamle kalmıyordu (157'deki Alphazar kalıbı). Alpha, 20 ft Tail erişimine girince durup her tur tek Tail atıyor, Multiattack'a
    (Bite + 2 Claw, 15 ft) yürümüyordu: canavar tarafında "daha iyi saldırı için yürü" yalnız Multiattack'ı büyüye inmiş canavarda
    (DENGE-SIFIR) vardı. Omega iki evrede de davranış doğru (kazıp çıkıyor, %68–83 bitişik, 1,4–1,7 saldırı/tur); oran sayısal (ayar
    işi). Gamma Kadim dag-karakol'da 37 altıgenlik gövdesiyle alt kenar cebinde bir altıgen bile kayamıyor (%0 hareket, %60 boş tur):
    motor hatası değil, senaryo uygunluğu (ayar PR'ında k29-dag-kayalik'e taşınacak).
- **Ne (158, tek sabit `src/battle/govde158Surum.ts`):**
  - Kendinden çıkan alan (`areaAttack.ts` `selfAreaFromBody`): koni, çizgi, küp/küre nişan yönündeki gövde kenarı altıgeninden (görüş
    ve siper de oradan), yayılım gövdenin her altıgeninden; gövde altıgenleri ve alanın sahibi alanda değil.
  - Yapay zekâ: hasar türüne bağışık ve ek etkisiz dost vurulan dost sayılmaz (`areaHarmlessTo`).
  - `bodyFitProblem` derin suyu yüzme hızı olana açar.
  - Yapay zekâ (yalnız çok altıgenli gövde): `cruiseMove` ve `airLowSpots` gövdesi sığmayan çapayı aday saymaz; Multiattack'ı olan
    canavar temas yokken tek saldırı yapabiliyorsa DENGE-SIFIR kuralıyla (en ucuz güvenli bitişik yerlerde puan ≥ şimdiki × oran + 1)
    Multiattack'ı yapabileceği yere yürür.
  - `data/gem-tam3.json` `s158` katmanı (158+ en üstte; şimdilik boş, ayar PR'ı dolduracak).
- **Tek altıgen:** bütün değişiklikler çok altıgenli gövdeye bağlı; tek altıgenli yaratıkta 158 = 157. Tek altıgenli canavarda da
  "uzun erişimli tek saldırıda durma" kalıbı olabilir; kapsam dışı bırakıldı (parti senaryolarını değiştirir, ayrı iş).
- **Ölçüm:** Bronz Kadim %97 → %96 (nefes kullanılıyor; oran başka nedenle yüksek). Parti (standart, 5. seviye, 100 tohum):
  Çöl %94 → %95, Orman %93 = %93. Gem satırları ayar PR'ında.
- **Testler:** `src/battle/govde158.test.ts` (9), `src/battle/dengeSifir.test.ts` 158'i de kapsar.

## KAYIT-41: "sürüm 41 desteklenmiyor" ve açılamayan kayıt uyarısı (2026-12-19; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4 aynı)

- **Bulgu:** 41 hiçbir zaman yüklenebilen listeden düşmemiş. `birlesik` geçmişinde ve bütün uzak dallarda `LOADABLE_VERSIONS`
  her sürümde 3'ten o günün `SAVE_VERSION`'ına kesintisiz; 41 (V2-HARITA-MEKANIK, 2026-12-13) eklendiği commit'ten beri listede,
  42/43 geçişinde atlanmadı. Hata metni, kaydı yazan sürümden ESKİ bir sayfanın kayıtla karşılaşmasında çıkar: aynı tarayıcı
  kökeninde 2026-12-13 öncesi bir derleme (önbellekteki eski sayfa, eski dalda açılmış geliştirme sunucusu ya da otomatik yayından
  önce elle yüklenmiş eski yayın) 15.12'de 41 ile yazılmış kaydı okuyamaz. Bugünkü kod ve otomatik yayının bugünkü derlemesi
  (YAYIN-OTO, PR #132 sonrası çalıştırma yeşil) bu kaydı açar: sayfa yenilenince devam eder.
- **Düzeltme:** sabitler ana parçadaki `src/app/saveKey.ts`'te (`battleSave.ts` yeniden dışa aktarır); `LOADABLE_VERSIONS` elle
  yazılmış liste değil, `3..SAVE_VERSION` aralığı (sürüm artınca eklemeyi unutmak mümkün değil; eski sürüm desteği bırakılırsa
  bilinçli değişiklik gerekir). Kayıt bu sayfadan yeniyse hata metni bunu söyler ("bu uygulamadan yeni; uygulamayı güncelle").
- **Giriş ekranı:** `savedBattleCheck` (motor yüklenmez, olaylar oynatılmaz) kaydı ayırır: `tamam` → "Kayıtlı savaşa devam et";
  `yeni` (sayfadan yeni sürüm), `eski` (3'ten küçük), `bozuk` (JSON değil, günlük boş) ve tıklayınca oynatılamayan kayıt
  (`oynatma`) → devam kartının yerinde uyarı + "Kaydı sil" (onay sorusuyla; `clearSavedBattle`). `yeni`de önce yenile/güncelle
  önerilir (silmek veri kaybı). Ana parça 457,88 → 460,17 kB.
- **Fikstürler:** 3–43 her sürüm için gerçek eski kayıt: `node scripts/kayit-fikstur.mjs` her sürümün `birlesik` ilk ebeveyn
  zincirindeki son commit'inde (23, 26, 27, 29 yalnız birleşen dallarda: bütün geçmişten) geçici worktree açar ve
  `scripts/kayit-fikstur-uret.ts`'i O COMMIT'İN KODUYLA çalıştırır (2 PC + 2 düşman, Çöl, 3. tura dek yapay zekâ); 41–43'te ayrıca v2
  Uçurum Köprüsü (gündüz, kullanıcının kaydıyla aynı harita ve ızgara). 44 dosya, `tests/fixtures/kayit/`, gzip, toplam 192 kB.
  Sürüm artınca `--surum N` ile yeni fikstür (tam git geçmişi gerekir).
- **Test (`src/app/kayitSurumleri.test.ts`, 47):** liste kesintisiz ve her sürümün fikstürü var; her fikstür ön denetimden geçer,
  açılır, bugünkü reducer'ın oynattığı durum (tur, sonuç, her savaşçının canı/yeri/durumları, olay sayısı) eski kodun ürettiği
  özetle aynı, kural sürümü kayıttakiyle aynı (eski kayıt `kuralSurumu` yoksa yine yok: kural sürümü 1) ve bir sonraki yapay zekâ
  komutu da o kural sürümünde kalır. Hepsi geçti; eski kayıtlarda bugünkü kodun durumu değiştirdiği bir sürüm çıkmadı.
- **Doğrulama:** typecheck, ilgili testler (kayıt, ana menü, modül başlatma), build yeşil. Chromium: v41 Uçurum Köprüsü kaydı
  "Uçurum Köprüsü · gündüz · 3. tur" kartıyla açıldı, savaş ekranı geldi; 44 sürümlü kayıtta uyarı + "Kaydı sil", silince kart kalktı.
## KIRMIZI-TEMIZLIK: birlesik'in tam test listesi ve kalan iki bayat test (2026-12-19; kural sürümü 157, SAVE_VERSION 43 aynı)

- **Tam liste:** `df52ea0f` üstünde tam `npm test` (748 dosya, 2 iş parçacığı, 65 dk): 9 dosya, 14 test kırmızı. Kök nedenler:
  - `setup-ui.test.tsx` (1): bayat, LAV-GOLU-153 `tutsak-dragon`'u ekledi; birlesik'te TEST-TUTSAK-EJDERHA ile düzeldi.
  - `paket/pilot.test.ts` (1): bayat, BUMERANG `bumerang` ilkeli fikstürsüz; TEST-PILOT-BUMERANG ile düzeldi.
  - Mora imzaları (8 test: `bossEsya113Regresyon` 1, `yz114Regresyon` 3, `yz119Regresyon` 2, `yz121Regresyon` 2, `bossAtolyeRegresyon` 2;
    112/113/118/120/121): kayma yok, veri farkı. BECERI-SRD (`33b967db`) Mora kâğıdına `expertise: arcana` ekledi; uzmanlıksız kâğıtla
    bugünkü kod eski altınları aynen veriyor ve olay olay karşılaştırmada tek fark `battle_started`'daki Arcana (11 → 17), sonraki bütün
    olaylar birebir aynı (git bisect yerine doğrudan ayırma: tek aday commit, tek veri alanı). Eski sürüm replay'i korunuyor.
    REGRESYON-MORA-UZMANLIK ile aynı süzgeç birlesik'te; bu görev aynı sonuca bağımsız vardı.
  - `katalogA.test.ts` (1): bayat. SILAH-AILELERI 84 sınıf silahı (`AILE#`) ekledi; PDF kataloğunun 125 silahı aynı. Test `OZGUN#` gibi
    `AILE#`'i de saymıyor (bu görev).
  - `fuzyon.test.ts` (1): bayat veri. KADIM-ACIKLIK `wolf`/`dire-wolf` ortamına `orman-aciklik` ekledi, füzyonlar yeniden üretilmemişti;
    `npx vite-node scripts/fuzyon-canavarlar.ts` ile `tuskwolf` ve `owlwolf` ortamına eklendi (bu görev). Üretici açıklama ve
    `canavar-yetenekleri.json` dosyalarında yalnız anahtar sırasını değiştirdi (içerik aynı), onlar alınmadı.
- **Doğrulama:** `c7fbd522` üstünde 9 dosyanın hepsi ve o arada eklenen test dosyaları yeşil; motor, kural sürümü ve canavar verisi
  değişmedi.
## ODA-8d: Savaş sisi (2026-12-19; kural sürümü (158), SAVE_VERSION 43, karakter kayıt sürümü 4 değişmedi; ODA_PROTOKOL 3 → 4)

- **Ne:** Game Master çevrimiçi odada harita başına sis açar (≡ ▸ Sis): fırça 1/3/5 (altıgen yarıçapı 0/1/2), dikdörtgen, aç ya da
  kapat, her yeri aç/kapat, "Oyuncu gözüyle önizle". Game Master sisi yarı saydam görür, oyuncu opak. Tek cihazda sis yok.
- **Gönderilen veri (kullanıcı kararı):** oyuncu cihazına yalnız oynanan haritanın **açık altıgenleri** gider (`sis_durum`: anahtar,
  boyut, açık bit dizisi; `sis_fark`: açılan/kapanan dizinler). Öbür haritaların sisleri ve kapalı bölgeye dair başka masa verisi
  hiç gönderilmez; sis kapalıysa `sis_durum null`. İstemcinin sis görünümü kopunca bırakılır, dönüşte host'tan yeniden gelir.
- **Yalnız görünüm, sınır (⚠ açık nokta):** yapay zekâ, görüş, hedefleme, Algı, alan önizlemesi sisi bilmez; motor hiçbir şeyi
  reddetmez. Savaş olayları ve durumu O3'teki gibi ham gider (istemci kendi reducer'ıyla aynı durumu kurar; özet denetimi buna
  bağlı); sisteki düşmanın konumu tarayıcı araçlarıyla okunabilir. Bunu kapatmak sıkı mod ister (oyuncuya kırpılmış durum/olay,
  §8 madde 1): ayrı karar ve büyük iş; Game Master panelindeki not bunu söyler.
- **Açık iş: sıkı mod (kullanıcı kararı, 2026-12-19):** şimdilik yapılmaz; **ileride, yayın öncesi değerlendirilecek.** Kapsamı:
  oyuncuya kendi görebildiği kadar kırpılmış durum ve olay (sisteki/gizlenmiş düşman konumu, Game Master'a gizli tuzak, gizli
  zar), özet denetiminin kırpılmış duruma göre yeniden kurulması. O zamana dek sis yalnız görünüm katmanıdır.
- **Oyuncu ekranında gizlenen:** gövdesi bütünüyle sisteki parti dışı yaratığın (düşman, sivil) jetonu, hasar/sonuç yazıları, mini
  harita noktası, sıra şeridindeki yüzü (gizlenen gibi "?"), olay okları; o altıgene dokunuş yok sayılır (kart/hedef açılmaz).
  Partinin jetonları sisin içinde de görünür. Sis zemin efektlerinin (su, aura, duvar) ve nesnelerin üstünde, jetonların altında;
  dünyanın tamamı maskeyle örtülür (ızgara dışındaki harita görseli kenarı dahil), mini haritada sisli altıgen koyu.
- **Harita anahtarı:** `<kimlik>:<varyant>:<ızgara>` + aynalıysa `:m` (aynı altıgenin zemini başka). Savaş başka haritaya geçince
  o haritanın sisi (varsa) gider, dönünce eskisi.
- **Saklama:** plandaki `Oda.masa.sis` yerine Game Master'ın canlı kaydı (`rpg-battle-oda-canli` `sisler`; diriltmede
  `oncekiSisler`): oda kaydı ve `ODA_SURUM` değişmedi, savaş kaydına girmez. Kayıtlı savaş aynı odada açılınca sis canlı kayıttan.
- **Yer:** arayüz plandaki `src/ui/masa/` yerine öbür masa araçlarıyla `src/screens/masa/SisKatmani.tsx` (tembel ≈8,5 kB);
  `MapCamera.tsx` `CameraHud`'a isteğe bağlı `sisli`/`gizli` (mini harita).
- **Determinizm testi:** her komutta Game Master sisi açar, fırçayla açar/kapatır, ara ara her yeri açar/kapatır; olaylar, durum,
  `replay` açık/kapalı eşit, oyuncunun sisi host'unkiyle aynı (tohum 7, 21).
- **Protokol 4:** yeni host mesajları `sis_durum`, `sis_fark` (istemci mesajı yok: düzenleme yalnız Game Master cihazında; yardımcı GM
  ODA-8g). YAYIN-OTO merge'te önce aktarıcıyı (kod aynı) sonra uygulamayı yayınlar.
- **Determinizm testindeki sürüm sabiti:** birlesik'te kural sürümü GOVDE-158 (PR #145) ile 157 → 158 oldu, ama ODA-8 testi
  "kural 157" diyordu (birlesik'te kırmızıydı). Sabit 158'e güncellendi; ODA-8d kural sürümüne dokunmaz.
- **Ana parça:** ODA-8d 458,05 kB'yi değiştirmedi; birlesik ile eşitledikten sonra 460,34 kB / 500 kB (artış birlesik'teki işlerden).
- **Doğrulama:** typecheck; `src/room` (yeni `src/room/masa/sis.test.ts`), `src/screens/masa` (yeni `sisKatmani.test.tsx`), `src/i18n`,
  `od1-oda`, `dikeyYerlesim`, `modulBaslatma`/`kancaYaprak` (154 test; eşitlemeden sonra oda/masa/i18n kümesi 132 test yeniden); build; `node scripts/oda8d-e2e.mjs --ekran` geçti (görüntü
  `docs/oda-8/sis.png`: GM solda, oyuncu sağda; birlesik ile eşitledikten sonra yeniden geçti); check:harita geçti (166 varyant: v1 92, v2 74; düşen 0). check:ses çalıştırılmadı (dokunulmadı); tam `npm test`
  çalıştırılmadı.

## ODA-8c: Ortak zar günlüğü (2026-12-19; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4 aynı; ODA_PROTOKOL 2 → 3)

- **Ne:** odada serbest masa zarı: hızlı d4…d100, ifade (`1d20+5`, `4d6kh3`, `2d20kl1`, `1d20+3 adv`/`dis`), isteğe bağlı etiket
  (≤ 60), herkese açık ya da "Yalnız Game Master". Lobide "🎲 Zar günlüğü" katı, savaş ekranında ✉'nin yanında 🎲 (kapalıyken gelen
  zar sayısı); yeni zar var olan 2D/3D zar tepsisinde oynar (zar animasyonu ayarına uyar; yalnız görünüm).
- **Zarı host atar** (`OdaHost.zarAt`, oyuncudan `zar_at`; `zarRng` uygulamada `guvenliRng` = `crypto.getRandomValues`). Oyuncu
  sonucu değiştiremez; kayıt herkese aynı gider. Game Master'ın zarı da aynı yoldan (kimlik host'un `hostId`'si).
- **Görünürlük host'ta süzülür (§11.0):** `herkes` herkese; `gm` yalnız atana ve Game Master'a (GM'in kendi gizli zarı hiç
  gönderilmez). Katılan/dönen üyeye görebildiği geçmiş `zar_gecmisi`. Hata `zar_red` (`gecersiz`, `cok_zar`, `yuz`, `etiket`, `hiz`).
- **Sınırlar:** en çok 20 zar (avantajda 2 sayılır), d2–d100, ek ±1000, ifade ≤ 40 karakter; avantaj/dezavantaj yalnız tek zarda
  (`1d20+3 adv` = `2d20kh1+3`). Hız: üye başına saniyede 5 (§11.0 kovası). Çift gönderim (aynı `istekId`) bir kez atılır.
- **Saklama:** host bellekte son 100, Game Master'ın canlı kaydına (`rpg-battle-oda-canli` `zarlar`) son 50: sayfa yenilenip oda
  diriltilince günlük sürer (`oncekiZarlar`). İstemci son 100. Kayıtta isteğe bağlı `atilan` (sayılmayan zarlar; plana ek, gösterim).
- **Savaşa girmez:** masa zarı hiçbir savaş komutuna, olaya, `replay`'e ve savaş kaydına girmez; savaşın `dice_rolled`'ı ayrı kalır.
  Determinizm testine gerçek host + oyuncu (bellek hub'ı) eklendi: her komutta savaş yayını, oyuncunun açık ve GM'in gizli zarı;
  olaylar, durum, `replay` açık/kapalı eşit, oyuncunun durumu host'unkiyle aynı, masa zarı savaş günlüğünde yok (tohum 7, 21).
- **Protokol 3:** yeni mesaj türleri (`zar_at`, `zar_kaydi`, `zar_gecmisi`, `zar_red`). Aktarıcı mesaj türüne bakmaz (değişmedi);
  `birlesik`'e merge'te YAYIN-OTO `ODA_PROTOKOL` değiştiği için önce aktarıcıyı yeniden yayınlar (kod aynı), sonra uygulamayı.
  Eski (protokol 2) istemci katılımda "sürüm" reddi alır ve "Sayfayı yenile" görür (Karar 3).
- **Ana parça:** 458,05 kB / 500 kB (+0,17 kB: `odaCanli` aboneliği); arayüz tembel `ZarGunlugu` ≈8,7 kB.
- **Doğrulama:** typecheck; `src/room` (yeni `src/room/masa/zar.test.ts`), `src/i18n`, `src/screens/masa`, `od1-oda`,
  `modulBaslatma`/`kancaYaprak` (142 test); build; `node scripts/oda8c-e2e.mjs --ekran` geçti (görüntü `docs/oda-8/zar-gunlugu.png`).
  check:harita ve check:ses çalıştırılmadı (dokunulmadı); tam `npm test` çalıştırılmadı; bilinen kırmızılar (setup-ui, yz114)
  dokunulmadı.
## TEST-PILOT-BUMERANG: pilot testinde bumerang ilkeli (2026-12-19; kural sürümü 157, SAVE_VERSION 43 aynı)

- **Belirti:** `src/battle/paket/pilot.test.ts` "her ilkel en az bir kez kullanılmış" kırmızı: `ILKEL_ADLARI`'ndaki `bumerang` hiçbir kurgusal
  fikstürde yok.
- **Neden:** BUMERANG PR 1 (`9b40f4f2`, kural 147) ilkeli şemaya ekledi (`ilkelSema.test.ts` sayımı da güncellendi) ama kapsam fikstürü eklemedi.
- **Düzeltme:** `tests/fixtures/paket-147.json` (tek kurgusal Ranger alt sınıfı, tek özellik `bumerang` `bekleme: 1`; `validatePack` temiz),
  pilot testinin kapsam kümesine eklendi. `bumerang` savaşta yalnız eşya katmanından okunur (`create.ts` `bumerangProps(ib.bag)`); fikstür
  yalnız şema kapsamı içindir, `paket-136.json`'daki `silahOzelligi` ile aynı kalıp. Motor ve veri değişmedi.

## TEST-TUTSAK-EJDERHA: setup-ui Volkan ejderha listesi (2026-12-19; kural sürümü 157, SAVE_VERSION 43 aynı)

- **Belirti:** `src/screens/setup-ui.test.tsx` "uyuyan-ejderha seçilince ejderha …" kırmızı: liste beklenenden bir uzun (`tutsak-dragon`).
- **Neden:** LAV-GOLU-153 (`25b4f54d`) Captive Dragon'u uyuyan ejderha varyantının seçilebilir listesine bilerek ekledi
  (`harita/volkan/volkan-boss.json`, DECISIONS LAV-GOLU-153 "Captive Dragon"); test güncellenmemişti. Kod/veri değişmedi, yalnız beklenen
  liste ve test adı güncellendi.

## BASLIK-FONT-DRACONIC: başlık yazı tipi ailesi Draconic (2026-12-19; kural ve kayıt sürümü aynı, yalnız görünüm)

- **Değişim:** font ailesinin son adı "Draconic" (kullanıcı kararı). Mahşer Drakon (v1.005) ve taslak "Mahşer Hex Drakon" iptal; ikisi de
  depodan silindi (yalnız git geçmişinde). Ham TTF'ler dal `font-agirlik`'ten alındı, woff2'ye çevrilip silindi. Depoda yalnız
  `public/font/Draconic-Regular.woff2` (6,8 kB), `Draconic-SemiBold.woff2` (13,1 kB), `Draconic-Bold.woff2` (13,2 kB),
  `DraconicText-Regular.woff2` (12,4 kB); hepsi 126 glif, Türkçe harfler tam. Üretim `python -X utf8 scripts/font-donustur.py
  [--kaynak <ttf> ...]` (dört adı `assets-ham/font/` ya da `public/font/`'ta arar); Copyright (0) ve Designer (9): "Draconic — Dice & Hex
  için ChatGPT (OpenAI) ile üretilmiş özgün yazı tipi".
- **`@font-face`:** aile `Draconic` 400/600/700, aile `Draconic Text` 400; hepsi `font-display: swap`, kullanılan öğelerde
  `font-synthesis: none` (sahte kalın/eğik yok). Yükleme kuralı BASLIK-FONT'taki gibi: dosya yalnız onu kullanan öğe çizilince iner,
  ana parça 457,88 kB / 500 kB.
- **Ağırlıklar tek değişkende (`--baslik-agirlik`):** 400 standart başlıklar (panel/ekran h2, Serüven başlığı, Dungeondex şerit ve plaka);
  600 ana menü kart başlıkları, sihirbaz kartları, Dungeondex kartları; 700 logo altı "DICE & HEX" ve sayfa h1.
- **Draconic Text:** yalnız ana menü kart açıklamaları (`.home-card-text > span`) ve Serüven/yolculuk/sefer anlatımları
  (`.seruven-anlatim`: `SeruvenScreen`, `JourneyScreen`, `SeferMap`). `unicode-range` rakamları (U+0030–0039) dışarıda bırakır: Text'in
  sıfırı eğik çizgili, rakamlar sistem fontunda. Sayılar, tablolar, günlük, zar/hasar ifadeleri ve düğmeler sistem fontunda kaldı.
- **Logo altı başlık:** "DICE & HEX" masaüstünde de logonun tam altında ortalı (eskiden masaüstünde sola dayalıydı); harf aralığı kadar
  `text-indent` ile optik ortalama, dar masaüstü başlığında taşmasın diye kap sorgusu (`min(40px, 14cqi)`). "&" turuncu (`--acc`).
  Logo merkezi ile yazı merkezi farkı 390, 700×500, 900×640, 1024 ve 1280 genişlikte ≤ 0,6 px.
- **"I" ve "İ":** ortadaki/üstteki elmas süs bilinçli tasarım, değişmeyecek (kullanıcı kararı).
- **Doğrulama (Chromium):** `/onizleme-font.html` dört yüz yüklendi, ç ğ ı i ö ş ü Ç Ğ İ Ö Ş Ü â î û fontun kendi gliflerinden,
  `lang="tr"` büyük harf "İSTANBUL IŞIĞI", EN "ISTANBUL LIGHT"; ana menüde başlık Draconic 700, kart başlıkları Draconic 600, açıklamalar
  Draconic Text 400, düğmeler ve sürüm satırı Atkinson Hyperlegible. Dungeondex isim plakası: 12 kategorinin her birinde en uzun 4 ad,
  TR/EN, 1280×800 ve 390×844 (192 plaka): taşan ya da plakadan çıkan yok; 390 px'te "Amulet of Proof against Detection and Location"
  11 px'te de sığmaz ve tasarım gereği üç noktayla kesilir (tam ad `title`'da; önceki fontlarda da böyleydi).
- **Plaka düzeltmesi (`src/dungeondex/book/Book.tsx` `PlateText`):** ölçüm DOM'u doğrudan değiştiriyordu; yeniden ölçümün sonucu
  (ResizeObserver, font yüklenince `loadingdone`) önceki durumla aynıysa React DOM'u geri yazmıyor, iki satır ve kesik işareti
  kayboluyordu. Sonuç artık DOM'a da yazılır (`done`).

## ODA-8b: Hazır karşılaşma: tek tıkla yerleştir (2026-12-19; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4, ODA_PROTOKOL 2 aynı)

- **Ne:** Game Master kurulumunun düşmanlar bölümünde "⚄ Hazır karşılaşma" katı: zorluk (SRD Düşük/Orta/Yüksek) → Üret → bölge,
  düşman XP / bütçe ve liste → Yerleştir / Yenile. Var olan bölge karşılaşma üreteci (`regionEncounter`) aynen; yeni denge yok.
- **Bölge:** haritanın `data/bolge-karsilasma.json` kaydı (`harita.mapId` eşleşir) varsa onun çarpanı; yoksa haritanın kendisi
  (çarpan 1, ortam havuzu haritanın ortam listesi). Seviyeler partiden; parti boşsa yalnız ipucu.
- **Gargantuan:** seçicinin bugünkü süzgeci (`gargantuanTooBig`, `gargantuanNoRoom`) üretecin `uygun`'u: hazır liste kurulumda
  Gargantuan uyarısına düşmez; çok altıgen kapalıyken (5 ft haritada) serbest, motor zaten tek altıgen.
- **Yerleştir:** seçili canavar adetlerini (`counts`) listeyle değiştirir; kâğıt düşmanlar (DUSMAN-KAGIT-1) kalır. Savaşa elle seçilen
  listeyle aynı biçimde girer (plan canavar listesinin sırasıyla kurulur; test). Tohum yalnız arayüzde (`Math.random`, masum
  yerleşimindeki gibi); zorluk değişince aynı tohumla yeniden üretilir, Yenile yeni tohum.
- **Mesaj yok:** GM tarafı, çevrimdışı tek cihazda da çalışır; `ODA_PROTOKOL` 2. Ana parça aynı (457,88 kB; bölüm Game Master
  parçasında).
- **Determinizm testi:** 8b trafiği (her komutta üretim, kendi zarıyla) eklendi; olaylar, durum ve `replay` açık/kapalı eşit.
- **Doğrulama:** typecheck, `src/room`, `src/i18n`, `src/ui/gm`, kurulum ekranı testleri, `modulBaslatma`/`kancaYaprak`, build;
  `node scripts/oda8b-e2e.mjs --ekran` geçti (görüntü `docs/oda-8/hazir-karsilasma.png`). `src/screens/setup-ui.test.tsx`'in Volkan
  ejderha listesi testi `birlesik`'te de kırmızı (LAV-GOLU-153'ün `tutsak-dragon`'u; bu işle ilgisiz, dokunulmadı). check:harita ve
  check:ses çalıştırılmadı (dokunulmadı); tam `npm test` çalıştırılmadı.
## REGRESYON-MORA-UZMANLIK: eski sürüm kâğıt boss imzaları (2026-12-19; kural sürümü 157, SAVE_VERSION 43 aynı)

- **Belirti:** `src/sim/yz114Regresyon.test.ts` Mora'nın 112 (tohum 7) ve 113 (tohum 7, 8) kısa savaş imzalarında kırmızı; aynı
  neden `yz119Regresyon`, `yz121Regresyon`, `bossAtolyeRegresyon` Mora satırlarını da kırıyordu (Tarvok, Hex, senaryolar yeşil).
- **Bisect:** ilk kötü commit `33b967db` (BECERI-SRD fikstür düzeltmesi: Mora `data/kagit-dusmanlar.json` `expertise: ["arcana"]`,
  Wizard Scholar). Öncesi `7984ea11` yeşil.
- **Kanıt (veri düzeltmesi, davranış değil):** iki ağacın olay akışları (112/7, 113/7, 113/8) karşılaştırıldı; tek fark savaşçı
  kopyasındaki `skills.arcana` 11 → 17. Zar, karar, olay sayısı aynı; eski kayıt/replay olayların kendi kopyasını kullandığı için
  etkilenmez. Kural sürümüne bağlamak yanlış olurdu (uzmanlık kâğıt verisi, kural değil).
- **Karar:** altınlar yeniden üretilmedi (eski ağaçlardan alınmış kalır). `bossSignature` (`src/sim/bossEsya113Regresyon.test.ts`)
  `canEk` kalıbıyla kâğıdın `expertise` alanını süzer (altınlar uzmanlıksız kâğıtla alındı; Tarvok/Hex'te alan yok).
- **MORA-IMZA (#138) ile ilişki:** aynı kök nedeni bulan #138 önce birleşti ve altınları bugünkü ağaçtan tazeledi (Mora 112 b04bf185;
  113 7a3187aa / 318c745). Kullanıcı kararıyla tek yaklaşım bu kayıttaki: altın değerleri #138 öncesine döndü (8e30bb67; d223a014 /
  5518a34f), iki altın dosyasının `_not`'u süzgeci anlatır. Gerekçe: altınlar eski motor ağaçlarının kanıtı kalır; aynı veri
  farkının `yz119`/`yz121`/`bossAtolye` altınlarını da kırması tek süzgeçle kapanır (#138 yalnız 112/113'ü tazelemişti).
## MORA-IMZA: Mora 112/113 imza testleri bayat imzaydı, kayma yok (2026-12-19; kural sürümü 157, SAVE_VERSION 43 aynı)

- **Belirti:** `src/sim/bossEsya113Regresyon.test.ts` (112, tohum 7) ve `src/sim/yz114Regresyon.test.ts` (113, tohum 7 ve 8) Mora
  satırlarında imza altından farklı; Tarvok ve Hex geçiyor.
- **Kök neden (git bisect, yalnız `-t mora`):** iyi fd03b72a / 85cef349, kötü 6a47f40c; ilk kötü commit **33b967db** "BECERI-SRD: çok
  sınıf ek beceri denetimi kendi becerilerle, fikstür düzeltmeleri" (2026-12-13). Kod değil veri: `data/kagit-dusmanlar.json`'da Mora'ya
  Wizard Scholar uzmanlığı `expertise: ["arcana"]` eklendi (D12/D13'ün bulduğu gerçek eksik).
- **Kayma yok, imza bayat:** (1) 112 testindeki replay eşitliği (`replay(events)` = son durum) kırmızıyken de geçiyordu; (2) bugünkü
  ağaçta yalnız bu uzmanlık geri alınınca eski altınlar (8e30bb67; d223a014, 5518a34f) aynen geçiyor; (3) iki kâğıtla olay akışları
  karşılaştırıldı: üç koşuda da olay sayısı aynı (197/193/197), tek fark `battle_started` olayındaki savaşçı kopyasının beceri alanı,
  sonraki bütün olaylar birebir aynı. Uzmanlık bu kısa savaşta hiçbir zara girmiyor; imza olay JSON'unun tamamını özetlediği için değişti.
- **Karar:** altınlar bugünkü ağaçtan tazelendi (112 Mora b04bf185; 113 Mora 7 → 7a3187aa, 8 → 318c745); her iki altın dosyasının
  `_not`'una gerekçe eklendi. Kural sürümü, kayıt sürümü ve motor değişmedi; eski sürüm davranışı aynı olduğu için sürüm kapısı gerekmedi.
- **Sonra (REGRESYON-MORA-UZMANLIK, aynı gün):** altın tazelemesi geri alındı; altınlar yine eski ağaçlardan, fark `bossSignature`'da süzülür.

## YAYIN-OTO: birlesik'e merge'te otomatik yayın (2026-12-19; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4, oda protokolü 2 aynı)

- **İş akışı:** `.github/workflows/yayin.yml`, tetik yalnız `push` → `birlesik` ve elle (`workflow_dispatch`, yalnız `birlesik`
  dalında, asıl depoda); `pull_request` tetiği yok, PR'lar yayınlamaz. Tek iş, sıralı adımlar: `npm ci` (oyun + aktarıcı) →
  `npm run typecheck` → `npm run build` → Pages sınırları (20 000 dosya, 25 MiB; bugün 13 551 dosya, 277 MB) → aktarıcı tür
  denetimi + `wrangler deploy --dry-run --metafile` → karar → gerekirse Worker → `/saglik` → Pages.
- **Önce sunucu, sonra oyun:** aynı işte sıralı adımlar; Worker ya da sağlık denetimi başarısızsa Pages adımı çalışmaz. Aktarıcı
  (`src/room/aktarici.ts`) `ODA_PROTOKOL`'e bakmaz (sürüm el sıkışması host ↔ istemci), bu yüzden yeni sunucu + eski oyun
  geçişte çalışır; ters sıra (yeni oyun + eski sunucu) hiç oluşmaz.
- **Aktarıcı kararı** (`scripts/yayin-degisim.mjs`): taban, bu iş akışının `birlesik`'teki son BAŞARILI çalıştırmasının commit'i
  (`gh api …/runs?status=success`), `event.before` değil: yerine yenisi geçen bekleyen çalıştırma ya da yarıda kalan yayın
  değişikliği kaybetmez, sonraki çalıştırma yeniden dener. Yayınlanır: taban yok/alınamıyor (güvenli taraf), `ODA_PROTOKOL`
  değeri değişmiş, `oda-sunucu-cf/` altında değişiklik, ya da esbuild metafile'ındaki Worker girdisi (bugün `src/room/aktarici.ts`,
  `protocol.ts`, `karakter.ts`, `hash.ts`) değişmiş. Elle çalıştırmada "sunucuyu da yayınla" zorlar.
- **Bozmama:** derleme/denetim başarısızsa hiçbir şey yüklenmez; Worker ve Pages yüklemeleri bütün ya da hiç, önceki sürüm yerinde
  kalır. `concurrency` tek yayın, çalışan yarıda kesilmez. Günlük Actions'ta açık; `::error::` satırları ve adım özeti
  (`GITHUB_STEP_SUMMARY`). wrangler günlük dosyaları artefakt olarak yüklenmez (depo herkese açık; artefaktta sır maskelemesi yok).
- **Sırlar:** `CLOUDFLARE_API_TOKEN` (yalnız Account · Workers Scripts · Edit + Account · Cloudflare Pages · Edit) ve
  `CLOUDFLARE_ACCOUNT_ID` GitHub `yayin` ortamında, dağıtım dalı kuralı `birlesik` (başka dala itilen değiştirilmiş iş akışı
  sırları göremez). Depoda yalnız ad; değer yok. İsteğe bağlı depo değişkenleri (sır değil): `PAGES_PROJE` (varsayılan
  `dice-hex`), `IZINLI_KOKENLER` (her Worker yayınında yeniden verilir), `VITE_ODA_BILDIR`, `VITE_ODA_KOSULLAR`; `VITE_ODA_URL`
  bilerek verilmez (boş değer interneti kapatırdı). Eylemler yalnız GitHub'ın kendi `checkout`/`setup-node`'u; wrangler
  aktarıcının kilitli sürümünden (`oda-sunucu-cf/package-lock.json`), üçüncü taraf eylem yok.
- **Kurulum adımları** kullanıcıda: `oda-sunucu-cf/README.md` §8 (token, ortam, sırlar, ilk elle çalıştırma). Doğrulama burada:
  `actionlint` temiz, karar betiği geçmiş commit'lerde denendi (değişmemiş, `oda-sunucu-cf/`, `aktarici.ts`, protokol 1 → 2,
  taban yok/alınamıyor), `npm run build` ve `wrangler deploy --dry-run` yeşil; gerçek Cloudflare yayını bulut ortamından
  denenmedi (ağ izni yok), ilk çalıştırma kullanıcıda.
## ODA-8a: Game Master'ın masa özeti; ODA-8 planı onayı (2026-12-19; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4, ODA_PROTOKOL 2 aynı)

- **Plan onayı (kullanıcı):** §11.15 sırası aynen, hiçbir madde çıkmıyor; bulut yedeği, paylaşım bağlantısı, kendi haritan en sonda;
  kendi haritan ilk sürümde yalnız yerel; bulut yedeği ve paylaşım bağlantısı kapalı bayrakla (avukat/KVKK onayına dek). Her dilim ayrı
  PR, determinizm testi her PR'da, ekran görüntüsü her dilimde; `ODA_PROTOKOL` yalnız yeni mesaj türünde artar. Ayrıntı ODA-TASARIM
  §11.17.
- **Doğrulanan iki iddia** (resmî belgeler, sitelerin kaynak depolarından; bulut ortamı siteleri açamadı): Supabase Free projeleri 7
  günlük düşük etkinlikte duraklatılır (1 yıl geri açılır, ücretli planda yok); Durable Objects `jurisdiction("eu")` nesneyi yalnız AB'de
  çalıştırır ve saklar, kimlik faturalama için AB dışında günlüğe yazılır, aynı ad başka yetki alanında başka kimliktir (sonradan
  taşınmaz). Ek: gelen WebSocket iletisi 20:1 istek sayılır. Kaynaklar §11.17. Sonuç: bulut yedeği baştan AB ad alanında açılacak.
- **8a:** saf `src/room/masa/ozet.ts`: süren savaşta (`status === 'active'`) karakterin savaşçısından (parti, sivil değil, `ownerId` =
  karakter kimliği; `applyBattleResult` eşlemesi), kurulumda ve bitmiş savaşta ODA-6a kopyasından (`currentStatus`, `deriveStats`).
  Savaşta yuva üst sınırı kâğıdın tablosu (yaratılan slot üstüne çıkarsa kalan sayı), kaynaklar kâğıdın en çok değerli kaynakları
  (savaşa özgü iç sayaçlar gösterilmez), AC `effectiveAc`. Okunamayan kâğıt (eksik içerik) satırı atlanır.
- **Arayüz:** lobide "▤ Masa özeti" katı (yalnız kopya varken), kartta "Kopyayı düzenle" (savaş ve kurulumda yok, ODA-6a kuralı; plandaki
  "satıra dokun" yerine düğme). Savaş ekranında ≡ menüsünün Savaş grubunda, yalnız çevrimiçi GM host'ta; pencere ✉ panelinin altında
  sağda. Dikkat vurgusu: ayakta değil, yarı canın altı, Exhaustion ya da durum. Oyuncu cihazında yok. Tembel parça ≈9 kB, ana parça
  aynı (457,88 kB).
- **Determinizm testi:** `src/room/masa/determinizm.test.ts` (iki tohum; olaylar, durum ve `replay` eşit; sürüm sabitleri), ortak
  sürücü `masaSavas.ts`. Sonraki dilimler kendi trafiğini `masaTrafigi`'ne ekler.
- **Uçtan uca:** `scripts/oda8a-e2e.mjs` (lobide iki satır ve vurgu, oyuncuda panel yok, savaşta "savaşta" değerleri); görüntüler
  `docs/oda-8/`. Not: iki sekmeli betiklerde arka plandaki sekmenin görüntüsü için önce `bringToFront`.

## ODA-8 planı: masa araçları (2026-12-19; plan, onay bekliyor; kural sürümü 157, SAVE_VERSION 43, karakter kayıt sürümü 4 aynı)

- **Kapsam:** D&D Beyond kıyasından on masa aracı; plan `harita/belgeler/ODA-TASARIM.md` §11, kod yok.
- **Önerilen kararlar (onaya bağlı):** masa katmanı savaş durumuna, olaylara, replay'e ve savaş kaydına girmez; yetkili taraf GM
  cihazı; "yalnız GM" verisi (gizli zar, GM notu) host'ta süzülür, hiç gönderilmez (sis O3 düzeyinde, yalnız görünüm). Ortak zarı
  host atar. Kampanya önce GM cihazında (dışa aktarma), bulut yedeği isteğe bağlı ve açık rızayla Durable Object (kampanya başına
  SQLite nesnesi); paylaşım bağlantısı D1'de, iptal edilebilir, 30 gün. Kimlik hesapsız cihaz anahtarı (GM anahtarı kalıbı, kurtarma
  kodu), Google/Supabase sonra bağlantı olarak. Kendi haritan sunucuda saklanmaz (GM cihazı + odada parçalı aktarım), kayıt biçimi
  `ozel:<özet>` kimliğiyle aynı.
- **Sürümler:** `ODA_PROTOKOL` mesaj kümesini değiştiren her PR'da +1 (3…7); `ODA_SURUM` 2 aynı (isteğe bağlı alanlar), kampanya ayrı
  anahtar ve `KAMPANYA_SURUM` 1.
- **Sıra:** özet paneli → hazır karşılaşma → zar günlüğü → sis → işaret/çizim → kampanya + notlar → yardımcı GM → bulut yedeği →
  paylaşım → kendi haritan. Düşürülebilir: kendi haritan, paylaşım bağlantısı, bulut yedeği.
- **Açık:** bulut yedeği ve paylaşım bağlantısı için KVKK yurt dışına aktarım ve gizlilik metni avukat onayı; "engelle" Faz B'de.

## ODA-7 dağıtımı: varsayılan internet adresi, kapanış düzeltmesi, uyku/uyanma sınaması (2026-12-19; kural sürümü 156, SAVE_VERSION 43, karakter kayıt sürümü 4, oda protokolü 2 aynı)

- **Kullanıcı kararı:** aktarıcı Cloudflare'e dağıtıldı (`wss://dice-hex-oda.dicehex.workers.dev/oda`); adres uygulamada herkese
  açık varsayılan olur, `.env.local` ezer; hesap/token yok. Bulut ortamına ağ izni verilmedi; canlı sınamayı kullanıcı kendi
  bilgisayarında koşar.
- **Varsayılan adres:** `data/oda-sunucu.json` `internet` (yalnız adres ve not; test anahtar listesini denetler). Sıra
  `internetSunucusu()`: yerel ayar `rpg-battle-oda-sunucu` (`kapali` = kapalı) → `VITE_ODA_URL` (tanımlı ama boşsa internet
  kapalı) → varsayılan. Sonuç: Game Master oda açınca önce internet denenir, ulaşılamazsa yerel ağ/sekme (önceki sıra, adres
  artık her build'de var). Testler gerçek sunucuya bağlanmaz: `src/test-setup.ts` `vi.stubEnv('VITE_ODA_URL', '')`; eski
  tarayıcı betikleri (`oda-sekme-e2e`, `oda6-e2e`, `oda-ag-e2e`) `kapali` ayarıyla. Test `src/screens/odaSunucu.test.ts`.
- **Sunucu düzeltmesi (yeniden dağıtım gerekir):** `webSocketClose` kapanış el sıkışmasını tamamlar (`ws.close`, 1005/1006 → 1000).
  2025-09-01 uyumluluk tarihinde çalışma ortamı kendiliğinden yanıtlamıyor; istemcinin düzgün kapattığı bağlantıda `close`
  olayı gecikiyor, `oda-cf-e2e` B5 (GM'in ağı koptu → yeniden sahiplenme) bu yüzden zaman aşımına düştü. Uyumluluk tarihi
  değiştirilmedi (başka davranışları da değiştirir).
- **Tanı çerçevesi:** `{"k":"tani"}` → `{k:'tani', dogum, geriYuklenen}` yalnız sorana (oda içeriği yok, çekirdeğe girmez).
  Uzun boşluktan sonra `dogum` değiştiyse nesne uyumuş ve uyanmıştır. ⚠ Hız sınırının dışında; ucuz ve bilgi sızdırmaz sayıldı.
- **Uyku/uyanma sonucu:** yerel `wrangler dev` (workerd) nesneyi gerçekten uyutuyor: `oda-cf-e2e --uyku 30` H adımı yeni örneği ve
  2 geri yüklenen soketi gördü; uyanıştan sonra oyuncu → GM, GM → oyuncu ve yeni katılım çalıştı. Tarayıcı sınaması 40 sn
  beklemeden sonra mesaj + ✓ aldı, bağlantı kopmadı. Canlı Cloudflare'de koşulmadı (bulut ortamının vekili WebSocket
  yükseltmesini geçirmiyor); komutlar, beklenen çıktı ve 90 sn bekleme `oda-sunucu-cf/README.md` §5. Betiklere `--canli`
  (`data/oda-sunucu.json` adresi) ve `--uyku <sn>` (canlıda 90) eklendi; canlıda hız sınırı adımı atlanır.
- **Uygulama adresi:** Cloudflare Pages adımları README §6 (`wrangler pages project create`, `pages deploy ..\dist`; 13 500 dosya,
  en büyüğü 3,3 MB, ücretsiz plan sınırlarının içinde). `IZINLI_KOKENLER` isteğe bağlı kaldı: yerel ve APK kökenlerini de
  kapsamazsa onlarda internet odası açılmaz, her `wrangler deploy`'da yeniden verilmeli.

## ALT-SINIF-KONTROL: yadigâr eşlemesi depoda (2026-12-19; kural ve kayıt sürümü aynı, yalnız belge ve betik)

- **Kullanıcı kararı:** yerelde duran üç dosya depoya alındı: `harita/belgeler/ALT-SINIF-KONTROL/yadigar-esleme.json` (alt sınıf → ham sayfa
  ve hücre), `scripts/alt-sinif-kontrol.py` (kontrol sayfası üretici), `harita/belgeler/ALT-SINIF-ESYA-RAPOR.md` (2026-12-18 incelemesi,
  YADIGAR-IKON'dan önceki durum). Kontrol sayfaları, görseller ve listeler yerel kalır (`.gitignore`; depo herkese açık).
- **Seçim kuralı:** bir alt sınıfın birden fazla çizimi varsa dosya tarihi en yeni sayfa seçilir, eşlemede elle yazılan kazanır. Birden fazla
  adayı olan 33 satırı kullanıcı tek tek onayladı, değişiklik yok.
- **Denetim:** eşleme `data/yadigar-ikon-sayfalar.json` kesim listesiyle birebir aynı (142 hücre); oyundaki ikonlar değişmedi. Yeniden kesim
  `node scripts/alt-sinif-yadigar.mjs --esleme harita/belgeler/ALT-SINIF-KONTROL/yadigar-esleme.json`.
- **Yerel kalan girdiler:** betik ham sayfaları (`assets-ham/`) ve `yoldas-esleme.json`'ı da okur; ikisi depoda yok, bu yüzden betik yalnız
  kullanıcının bilgisayarında çalışır.

## GOVDE-YZ-157: yapay zekâ aday yer bitişikliğini gövdeden ölçer (2026-12-18; kural sürümü 157, kayıt sürümü aynı)

- **Neden (teşhis):** v2 haritalarda (3 ft) çok altıgen varsayılan açık. Yapay zekânın aday yer süzgeçleri düşmana bitişikliği yaratığın
  çapa altıgeninden ölçüyordu (`distance(sp.to, f.pos)`); Gargantuan/Huge gövdede çapa hiçbir düşmana bitişik olamaz. DENGE-SIFIR (138)
  yaklaşması hiç aday bulamadı: Multiattack'ı yerine geçen büyüye inmiş ejderha (Kara: Acid Arrow, Bronz: Guiding Bolt) yerinden
  kıpırdamadan her tur tek büyü attı. Kara Kadim Normal %97 (gövde kapalı %11), hareket eden tur %1, bitişik parti üyesi 0. 135–137'deki
  %100 aynı davranışın DENGE-SIFIR öncesi hâli (yaklaşma dalı yoktu); 138–144'te harita v1, gövde tek altıgen, dal çalışıyordu (%40).
- **Ne:** `ai.ts` `gapFromSpot`/`gapYz` (157+ `body.ts` `gap`, 156 ve altı çapa–çapa): DENGE-SIFIR yaklaşması, YZ-DUZELT tekil
  kapanma, K59 Usta yer değiştirme, imza `yzYaklas` (bitişik değil / 30 ft içi), K68b tırmanıp uzaklaşma, İnfazcı hükümlü sırası,
  çağrının sahibine dönmesi ve gideceği yer, çadır tutuşturma (`gapAt`). Zaten gövdeden ölçenler değişmedi (`bossFlightMove` 152'den
  beri, çağrı koruması, Usta/`nearImzaMove` "temas var mı", uyuyan ejderha "yakın dövüşte mi"). 20/30 ft menzil eşikleri (`wallCommand`,
  `partyTent` görüş, `rangedThreat`, `dalgicDive`) ve uyuyan ejderha Algı menzili (motorla aynı ölçü) değişmedi; ayrı iş.
- **Sürüm:** tek sabit `src/battle/govdeYzSurum.ts` `GOVDE_YZ_VERSION` = 157 (kullanıcı 155 dedi; 155/156 PAKET-DUZELT'e gitmişti).
  Tek altıgenli iki yaratıkta `gap` = `distance`: çok altıgen kapalıyken 157 = 156 (Kale, Mağara karar farkı 0). Yeni olay/kayıt alanı yok.
- **Ölçüm (100 tohum, 156 → 157, ayrıntı DENGE.md GOVDE-YZ-157):** Kara Kadim %97 → %52 (hedef %30–50), Kara Yetişkin %100 → %74
  (hedef %50–65 varsayım), Bronz Kadim %98 → %97 (157'de yakın dövüşe giriyor; oran başka nedenle yüksek), Bronz Yetişkin %73 = %73
  (v1, gövde kapalı), Tarrasque %2, Fire Giant ×4 %100, Roc ×2 %99 (kontrol listeleri, değişmedi). Parti: Çöl %93 → %94, Orman %93,
  Kale %34, Mağara %87 aynı; parti kararlarının %2,2'si (Çöl) değişti. Ayar yapılmadı.
- **Bronz Yetişkin %40 hareket / Kara Yetişkin %1 (156, Kadim Bronz satırında eşlikçi):** Ada haritasında ilk tur geçerli hamlesi
  olmadığı için (şimdiki komut boş) büyü atabileceği yere yürüyor, sonra K73a ile 10 ft yükseliyor; Kara'nın bataklık haritasında ilk
  turdan Acid Arrow hedefi olduğu için hiç yürümüyor; ikisi de yakın dövüşe girmiyordu. "Saldırı/tur" Guiding Bolt ve Acid Arrow'u büyü
  saldırı zarı attıkları için sayıyor.
- **Faz 2:** kalan satırlar durduruldu; biten 54 satır DENGE.md'de "bug'lı ölçüm" olarak gövde etiketiyle saklandı. Kilit, birleşmeden
  sonra gövde açık satırlar (Normal 92 / Kolay 90) 157 ile yeniden ölçülerek yazılacak.
- **Testler:** `src/battle/govdeYz157.test.ts`. `src/sim/yz114Regresyon.test.ts` (Mora 112/113 imzası, 3 test) birlesik'te de kırmızı,
  bu değişiklikten değil.
## ODA-7: internet odası (Cloudflare Workers + Durable Objects) (2026-12-18; kural sürümü 156, SAVE_VERSION 43, karakter kayıt sürümü 4, oda protokolü 2 aynı)

- **Kullanıcı kararları:** barındırma Cloudflare Workers + Durable Objects (Fly.io yedek, uygulanmadı); plandaki güvenlik tasarımı aynen
  (8 karakter kod, GM anahtarı özeti, hız sınırı, wss zorunlu, GM kapanınca 24 saat); aktarıcı çekirdeği oda başına bir DO, `RoomTransport`
  arayüzü aynı, yeni tür `'internet'`; sunucu ayrı klasörde (`oda-sunucu-cf/`, wrangler); hesap/anahtar/token depoya yazılmaz (sır yalnız
  `wrangler secret`; bugün sır gerekmiyor, Worker adresi `.env.local`'da); Sustur + Bildir + katılım onayı (Play kullanıcı içeriği).
- **Sunucu:** `oda-sunucu-cf/src/index.ts` çekirdek `src/room/aktarici.ts`'i aynen kullanır; çekirdeğe yalnız seçenekli kancalar eklendi
  (kod deseni, `host_gitti` olayı, nabız, `baglantiDurumu`/`geriYukle`, `hostuDusur`), yerel ağ davranışı aynı. WebSocket Hibernation ile
  boşta ücret yok; nabız nesneyi uyandırmadan yanıtlanır. Oyun durumu ve mesaj sunucuda saklanmaz; depoda yalnız GM anahtarının SHA-256
  özeti, kodu ve yanlış deneme sayacı (alarmla silinir).
- **Plandan farklar:** IP başına dakikada 60 bağlantı (planda 20: aynı evdeki oyuncular aynı IP'den yeniden bağlanırken takılmasın);
  doğru GM anahtarıyla gelen yeni bağlantı eski host bağlantısını devralır (`degisti`); GM'in bağlantısı kopunca sayfa yenilenmeden aynı
  kodla yeniden sahiplenir (`OdaHost.yenidenBaglan`, 4 sn × 150); Bildir sunucuya değil, `VITE_ODA_BILDIR` (mailto/https) adresine ya da
  panoya gider ve gönderini susturur; üyeyi odadan atma eklenmedi (ayrı iş).
- **Ana paket:** internet istemcisi tembel `odaCanli` parçasında; ana parça 457,86 → 457,88 kB (yalnız `App.tsx` `?oda=` deseni).
- **Sınama:** `src/room/oda7.test.ts` (7), oda testleri 75/75; yerel `wrangler dev` üstünde `scripts/oda-cf-e2e.ts` (A1–A9, B1–B6) ve
  `scripts/oda7-e2e.mjs` (iki tarayıcı bağlamı) geçti; `oda-sekme-e2e`, `oda6-e2e` geçti. Gerçek Cloudflare'e dağıtım ve hibernation dönüşü
  kullanıcının hesabında sınanacak (`oda-sunucu-cf/README.md`).
- **Ek düzeltme:** `src/i18n/strings.test.ts` PR 129'dan beri kırmızıydı (ODA-6a'nın bilerek boş `charRejected.eski`/`liveRejected.eski`
  metinleri); izinli boş listeye eklendi.
- **Ayrı görev (bu PR'a karışmadı):** yatay telefonda (844×390) savaş ekranının radyal menüsündeki "Turu bitir" düğmesi ekran dışında
  kalıyor; `scripts/oda-ag-e2e.ts` O4 adımı bu yüzden duruyor. ODA işlerinden bağımsız, yalnız arayüz; ayrı küçük görev olarak yapılacak.
## BASLIK-FONT: Mahşer Drakon başlık yazı tipi (2026-12-18; kural ve kayıt sürümü aynı, yalnız görünüm)

> 2026-12-19: font ailesi Draconic ile değişti (BASLIK-FONT-DRACONIC; ara taslak Mahşer Hex Drakon iptal); başlık kapsamı ve yükleme kuralı geçerli.

- **Dosya:** `public/font/MahserDrakon-Regular.woff2` (7,3 kB), final sürüm 1.005 (`MahserDrakon-Regular-v1.005.ttf`, 16,2 kB;
  2026-12-19'da 1.000'in yerine; ham TTF'ler depoda yok, yalnız git geçmişinde). Üretim
  `python -X utf8 scripts/font-donustur.py [--kaynak <ttf>]` (fontTools, kayıpsız; gerek `pip install fonttools brotli`; kaynak varsayılanı
  depo dışı `assets-ham/font/`). Meta veri: name tablosu Copyright (0) ve Designer (9) "Mahşer Drakon — Dice & Hex için ChatGPT (OpenAI)
  ile üretilmiş özgün yazı tipi"; Mac (mac_roman) kayıtlarında ş/ı harf karşılığıyla (s/i), Windows kayıtlarında tam metin. Aile adı
  fontun kendi adı "Mahser Drakon".
- **Kapsam (yalnız başlık):** `src/styles.css` `--font-baslik`: logo altı ad (`.brand-title`), ana menü kart başlıkları, ekran başlıkları
  (`main.app h1`), panel bölüm başlıkları (`main.app section.panel > h2`: Game Master Parti/Harita/Düşmanlar…), sihirbaz kart başlıkları,
  Serüven sayfa adı (`.seruven-head > strong`), Dungeondex kart başlığı, kapak şeritleri ve isim plakası. Gövde metin, açıklama,
  düğmeler (ikincil menü düğmeleri dahil), tablolar, günlük ve sayılar sistem fontunda. Tek ağırlık: başlıklarda `font-weight: 400`,
  `font-synthesis: none` (sahte kalın yok).
- **Yükleme:** `@font-face` `font-display: swap`; tarayıcı dosyayı yalnız bu aileyle çizilen öğe ekrana gelince indirir, JS ana parçasına
  girmez (457,86 kB / 500 kB). Dungeondex isim plakası font yüklenince yeniden sığdırılır (`document.fonts` `loadingdone`).
- **Doğrulama:** gerçek tarayıcıda `/onizleme-font.html` (yalnız geliştirme; TR/EN gerçek başlık sınıfları): font yüklendi, ç ğ ı i ö ş ü
  Ç Ğ İ Ö Ş Ü â î û fontun kendi gliflerinden (cmap'te tam), `lang="tr"` büyük harfte i → İ. Ana ekranda başlıklar Mahser Drakon,
  açıklamalar Atkinson Hyperlegible.
- **"I" ve "İ" glifleri (bilinçli tasarım, değişmeyecek):** düz "I"nın gövdesinin ortasındaki elmas süs ve "İ"nin üstündeki süs fontun
  tasarımıdır (kullanıcı kararı 2026-12-18); glif düzeltilmez.

## ODA-6: canlı karakter kâğıdı ve özel mesaj; ODA-7 internet planı (2026-12-18; kural sürümü 156, SAVE_VERSION 43, karakter kayıt sürümü 4 aynı)

- **Kullanıcı kararları:** oda koduyla, hesapsız (Supabase/Google sonra); ODA-TASARIM §8'in 8 maddesinde belgenin önerisi (O3–O5'te
  uygulanmıştı, doğrulandı); GM'in karakter değişikliği oyuncuya anında; GM belirli oyuncuya özel mesaj. Açık iki noktada öneri kabul:
  öbür oyuncular kâğıdın yalnız özetini görür (ad, sınıf, seviye); oyuncu da çift yönlü düzenler, **aynı alanda GM kazanır**.
- **Mimari:** savaş dışı ayrı hat; `BattleEvent`/reducer/kayıt değişmedi. Protokol 1 → 2 (`karakter_degistir`, `karakter_degisti`,
  `ozel_mesaj`, `ozel_yanit`, `ozel_alindi`; `karakter_red` `eski`/`yetki`, `karakter_sonuc.rev`, `UyeOzeti.kartlar`). Farklı protokol
  katılımda reddedilir (iki tarafı yenile).
- **Çakışma kuralı:** host kopya başına sürüm + son 16 sürüm; oyuncu yaması eski tabandansa üç yönlü birleştirme (yol tabanlı; dizi tek
  yaprak; çakışan yolda odadaki/GM hâli kazanır, oyuncuya "Game Master aynı alanı değiştirdi" bildirimi); taban 16'dan eskiyse `eski` +
  güncel kopya, istemci yeniden kurar. Doğrulama göreli: oyuncunun yaması **yeni** `characterProblems` sorunu getirmemeli (GM'in seviye
  artışı gibi bekleyen seçimler oyuncunun başka düzenlemesini kilitlemesin). GM düzenlemesi doğrulanmaz (yetkili taraf). Savaş ve kurulumda
  kâğıt kilitli (iki taraf için).
- **Tam kopya yayını:** sahibine yama değil tam kopya gider (kâğıt küçük; istemci eksik sürüm kurmaz); bildirim için değişen alan listesi.
- **Oyuncu cihazı:** GM değişikliği sorusuz uygulanır, bildirim gösterilir (D&D Beyond gibi). Gönderilmemiş yerel değişiklik birleştirmeyle
  korunur. Sayfa yenilenince önceki oda hâli bilinmez: odadaki hâl geçerli (⚠ bilinen sınır). Savaş sonucu (Karar 8) aynen sorulur; kopya da
  sonucu taşır.
- **Paket:** ana parçada yalnız `src/oda/canliKarakter.ts` kancası ve App'in birkaç satırı: aynı koşullarda derleme 453,67 → 454,51 kB
  (+0,84 kB / 500). Mesaj ve kâğıt arayüzü tembel parçada (`OdaMesaj.tsx`, `odaCanli.ts`).
- **Özel mesaj:** düz metin ≤ 500, oyuncu yanıtı dakikada ≤ 10 (host sayar), kopuğa dönünce; herkese = üye başına ayrı kayıt. Savaş
  günlüğüne/kayda girmez; host bellekte üye başına son 50 (diriltmede yazışma gelmez ⚠).
- **ODA-7 (yalnız plan, kod yok):** ODA-TASARIM §10. Öneri Cloudflare Workers + Durable Objects (saf `aktarici.ts` çekirdeği oda başına
  bir DO'da; `wss`, Hibernation, $0–5/ay, bakım yok); yedek Fly.io + mevcut Node aktarıcı; Supabase Realtime mimariye uymuyor (sunucu
  tarafında `kimden`/aday bağlantı/hız sınırı yok). İnternet odasında 8 karakterlik kod, GM anahtarı (aktarıcıda yalnız özeti), 24 saat
  bekleme, katılım onayı açık; APK yalnız `wss` (şifresiz izin gerekmez), Play UGC için sustur/bildir. `RoomTransport` değişmez; yalnız
  `TransportTuru`'na `'internet'` adı. **Kullanıcı seçimi bekliyor.**
- **Doğrulama:** `src/room/oda6.test.ts` (11), `src/screens/oda6Canli.test.ts` (sekme, uçtan uca yapıştırıcı), oda testleri (`src/room`, `src/oda`) 69 yeşil;
  tarayıcıda `node scripts/oda6-e2e.mjs` ve O1 `oda-sekme-e2e` yeşil; `oda-ag-e2e`'de ODA-6b adımı (yalnız alıcıya) yeşil, betiğin
  kapalı katta kalan "Zar modu" adımı düzeltildi, O4 adımı yatay telefon düzeninde radyal menünün "Turu bitir" düğmesi ekran dışında
  kaldığı için takılıyor (ODA-6'dan bağımsız, ayrı iş). `setup-ui.test.tsx` uyuyan ejderha listesi testi `birlesik`'te de kırmızı (önceden).

## IKONSUZ-11: ikonsuz eşya kalmadı, çalgı adları onaylandı (2026-12-18; kural ve kayıt sürümü aynı, yalnız görünüm)

- **İlkel Element Taşları (10):** Sv.3 kayıtlardır (Sv.1 Çatlak, Sv.2 Uyanmış ayrı kayıt ve ikonlu). Aynı elementin benzersiz Sv.3 mühür
  taşının ikonunu paylaşırlar (`data/katalog-ikon-sayfalar.json` `ayniGorsel`, ör. `ember-core` → `primal-elemental-stone-fire`). Kullanıcı kabul etti.
- **Düz `boomerang`:** `bumerang-ikonlari.jpg`'nin ilk hücresi (ahşap); diğer 11 çizimin oyunda kaydı yok, kesilmedi.
- **Sonuç:** 920 oyun eşyasının hepsi ikonlu; `data/esya-ikonsuz-izin.json` `gruplar` boş (yeni ikonsuz eşya testi kırar).
- **Çalgı adları (kullanıcı onayı):** Klavsen → Virjinal (`calgi-virjinal-<n>`), diğer 23 ad aynen. Çalgılar hâlâ oyun kaydına bağlı
  değil. Tablo `harita/belgeler/YADIGAR-IKON.md`; YADIGAR-IKON'daki iki açık iş kapandı.

## YADIGAR-IKON: alt sınıf yadigârları görsel ve bilgi olarak bağlandı, kalan ikonlar kesildi (2026-12-18; kural ve kayıt sürümü aynı)

- **Karar (kullanıcı):** yadigâr şimdilik yalnız ikon, Türkçe ad, 1–2 cümlelik tema metni ve "Bu eşyanın etkisi Serüven'de açılacak." notu.
  Gerçek etki, Wizard asasının dönüşümü, Paradoks'un asa + değneği ve değneğin odak olması Serüven aşamasında; savaş motoruna dokunulmadı.
- **Alan adı `subclassRelic`** (`data/alt-sinif-yadigar.json`): `yadigar` zaten bir nadirlik adı. İkinci eşyalar `ek`, Wizard'ın 7. evre
  asası `asa`. 121 alt sınıfın hepsi bir kez eşli; test eksik, çift ve kural iddiası taşıyan metni reddeder.
- **Gösterim:** Dungeondex alt sınıf sayfası (asa dahil) ve sihirbazın alt sınıf kartı (`src/ui/YadigarKarti.tsx`). Veri ayrı tembel
  parçada; ana parça 457 kB / 500 kB.
- **Kesim:** 84 silah ailesi, 120 yadigâr, 7 ikinci eşya, 15 asa, 72 çalgı görünümü (24 çalgı × 3). Anka Çemberi depodaki meşaleyi kullanır.
  Yeni betik `scripts/alt-sinif-yadigar.mjs` kendi düzen dosyasıyla çalışır (yerel eşleme dosyası gerekmez). `esya-ikon.mjs` pembe zemini
  macenta sayar ve yeşil zeminli serbest dizili sayfayı keser; `esya-aileleri.mjs` Windows'ta da çalışır.
- **Çalgılar bağlanmadı:** ayrı aile, oyun kaydı yok. Ayrı iş olarak açık: ikonsuz 11 eşya (10 İlkel Element
  Taşı + düz `boomerang`) ve çalgı adları (ud/lavta, klavsen); liste `harita/belgeler/YADIGAR-IKON.md`.

## KARA-EKRAN-V2: check:harita derlenmiş v2 haritaları da tarar (2026-12-18; kural ve kayıt sürümü aynı, yalnız betik)

- **Neden:** `scripts/kara-ekran.mjs` haritaları yalnız `harita/<bolge>/*.json` (v1) dosyalarından listeliyordu; v1'i olmayan v2
  haritalar (Ejder Mezarı, Kadim Açıklık, Büyük Mağara) hiç denenmiyordu (`-- orman-aciklik` → "Denenen 0").
- **Ne:** v1 kayıtlarından sonra `harita/<bolge>/izgara/*.harita.json` da denenir; yükleyicinin `V2_FILES` seçimiyle aynı: dondurulmuş
  `*.s<N>.harita.json` (`donmus`) ve `data/v2-harita.json` `kapali` hariç. Ölçüt aynı (görsel yüklenemedi, sayfa hatası, mutlak
  parlaklık, görsele göre parlaklık oranı, boş piksel), bütün varyantlar; görsel karşılaştırması v2 varyantın kendi görseliyle.
  Satır adı `<kimlik>-<varyant>-v2-telefon`. `-- --v1` / `-- --v2` yalnız birini dener; özet satırı v1/v2 varyant sayısını yazar.
- **v1 satırları korundu:** yol, varyant ve karşılaştırılan görsel aynı. ⚠ Yeni savaş v2'si olan haritayı v2 hâliyle açtığından v1
  satırı fiilen v2 sahnesini v1 görseliyle ölçüyor (eskiden de böyleydi; değiştirilmedi).
- **Ölçüm (2026-12-18):** değişiklik öncesi v1 92/92; sonrası 166/166 (v1 92 aynı ad ve durumla, v2 43 harita / 74 varyant; v1'i
  olmayan 3 harita / 4 varyant dahil). Görseli eksik ya da yolu bozuk v2 varyantı yok. Sahne parlaklığı koşudan koşuya oynar
  (aynı betikle `orman-oduncu-kampi` gece 57 ve 98; rastgele yerleşim), ölçüt bu payla geçiyor.

## GITIGNORE-ALT-SINIF-KONTROL: yerel alt sınıf kontrol aracı depo dışı (2026-12-18; kural ve kayıt sürümü aynı, yalnız .gitignore)

- `.gitignore`'a eklendi: `harita/belgeler/ALT-SINIF-KONTROL/`, `harita/belgeler/ALT-SINIF-ESYA-RAPOR.md`, `icerik-fighter-alt-sinif.jpg`,
  `scripts/alt-sinif-kontrol.py`. Kullanıcı kararı: yerel kontrol aracı ve çıktıları commit edilmez. Dördü de depoda izlenmiyordu;
  izlenen dosya çıkarılmadı.

## PAKET-DUZELT-156: paket ve imza alt sınıfı tarama bulguları (2026-12-18; kural sürümü 156 (açılışta 155), kayıt sürümü aynı)

- **Kaynak:** `harita/belgeler/PAKET-HATA-TARAMA.md` (yalnız rapor); kullanıcı kararıyla dört iş, her biri ayrı commit. Hepsi kural
  sürümü 156'da (`src/battle/paket156Surum.ts` `PAKET156_VERSION`); 155 ve altı savaş/kayıt/replay eski davranışla. Yeni mekanik yok:
  yalnız veri ve yorumlayıcının metne uyması. ⚠ Numara: görev 155 olarak açıldı; 155'i PAKET-DUZELT-155 (#122)
  aldığı için birleştirmede (2026-12-18) 156'ya taşındı (sabit `PAKET156_VERSION`, katman `s156`, `surumMin` 156, testler
  `paket156.test.ts`; 155 katmanı `s155` #122'nin).
- **Sürüm katmanı `s156` ve `surumMin`:** `s155` gibi savaş başında (`paket/paket155.ts` `ilkel156`, `bag155`) 156+ savaşta ilkelin
  üstüne yazılır, 155 ve altında atılır; ek olarak `s156.kapali: true` ilkeli 156+ savaştan çıkarır, `surumMin: N` ilkel yalnız N ve
  üstünde var (ilkelin `tur`'u değişecekse: eski ilkel `kapali`, yeni ilkel `surumMin`). Şema (`ilkelSema.ts`) ikisini doğrular.
- **(1) Kalıp 4, bedava ışınlanmalar:** 155 ve altında dört özellik eylemsiz `serbest` düğmeydi, her tur sınırsız. 156+:
  - Sürü Formu (Kovancı 15): eski ilkel kapalı, yerine BOSS-ESYA-KANCA'nın (113) yolu `tepki` `hasarAlinca` `yariya` `sonraIsinlanFt: 30`:
    hasar alınca tepkiyle o hasar yarıya ("Direnç") ve düşmanlardan en uzak görülen boş altıgene ışınlanma.
  - Pus Firarı (Ruhsar 6), Alev Kanatlı Kaçış (Anka 10): `isinlan` `tetik: hasarAlinca` + `tepkiyle` (136 otomatik tepki yolu); varış
    aynı seçim (`paket/kacis.ts` `escapeHex`, p113'ten taşındı; `isinlan` kendiliğinden tetikte hedefsizse onu kullanır). Pus Firarı'nın
    Görünmez'i aynı tepkiye bağlı (`bagli`; eski eylem düğmesi kalktı). ⚠ Alev Kanatlı Kaçış'ın "geride 2d8 ateş patlaması" metinde
    yarıçap ve kurtulma vermiyor: eklenmedi (155'te de yoktu). "Sis içinde" süs.
  - Işınlanan Saldırı (Seyyah 11): metinde tepki ve hasar yok ("vuruşlardan önce"); düğme kaldı, turda bir (`turdaBir`). ⚠ "2 farklı
    hedefe vurursa 3. vuruş" yeni mekanik gerektirir, eklenmedi.
- **(2) İki imza alt sınıfı (çoklu sınıf):** 155 ve altında savaşçıya yalnız ilk imza alt sınıfı yazılıyor, ikincinin eylem düğmeleri
  geliyor ama pasifleri yüklenmiyor ve seviye formülleri ilkinin sınıf seviyesini okuyordu. 156+ savaş başında (`imza.ts` `withImza`)
  `classLevels`'taki 3+ seviyeli bütün imza alt sınıfları `Combatant.imzalar`'a (iki ve üstüyse; ilki yine `imza`); `imzaPasifler`
  hepsinin pasiflerini kendi sınıf seviyesiyle döner; eylem ve pasif auraları kendi alt sınıfının gözüyle (`imzaView`); modül kapıları
  `hasImza`, seviye `imzaLevelOf`/`pasifSeviye` (`imza54`, `imza122`, `imzaK54c`, `imzaBirlik`, `imzaInfazci`, `imzaHarita`, `ai.ts`).
  Tek imzalı savaşçıda alan yok, her şey aynı.
- **(3) Cleric + Paladin Channel Divinity:** çoklu sınıfta kaynak `channelDivinity@cleric` / `@paladin` (MC4 K6) iken paket ilkelleri
  `channelDivinity` arıyor, 9 özellik hiç ödenemiyordu. 156+ savaş başında (`paket155.ts` `bagPools156`) ilkelin kaynak başvurusu
  (`kaynak`, `yenile`, `ekKaynak`, `yedek`) savaşçıda yoksa özelliğin alt sınıfının sınıfının havuzuna çevrilir. ⚠ Eşya özelliği (alt
  sınıfsız) çevrilmez.
- **(4) Kalıp 2, metni koşul söyleyen özellikler (13 özellik, `s156`):** loş/karanlıkta (`kendiLos`): Karanlık Disiplini Karanlıkta
  Sıçrama ve Gölge Kefen, Lanetli Gölgeden Gölgeye, Yakamoz Karanlık Yürüyüşü (⚠ varışın karanlık olması denetlenmez); Harp Koleji
  Kombinasyon büyü yapılan turda (`buyuTurunda`); Element Vahşi Darbe biçimdeyken (`kendiSekilli`); Fetih Korku Aurası yalnız
  Frightened düşmanlara (aura `hedefDurum`; ⚠ korkunun kaynağı ve "hız 0" denetlenmez); Psişik Kirpi Zihin Kesisi yalnız silah
  isabetinde (`saldiriTuru`; ⚠ "bıçak" ayrımı yok); Fırtına Gök Savuruşu yalnız şimşek hasarında, Alevbaz Termal İntikal yalnız ateş
  hasarında ve vurulanın altıgeninde (`hasarVerince` + `olayTurleri`; hedef başına olay); Sığınak Sihir Zırhı savaş başında değil
  Abjuration slotlu büyüsüyle (`gecicCan` için `buyuYuvasi` + `okul` şemaya açıldı); Harp Öğretisi Kudret Birikimi karşı büyüyle
  (`olay: karsiBuyu`; `depo`suz sayaç 155'te bunu ıskalanma sayıyordu, 156+ `paket/karsiBuyu.ts` `counterOrDispel`; ⚠ "Seviye/2
  hasar" harcama biçimi aynı); Kefaret Sulh Habercisi Radiant yansıtır (`yansit` yazılı `hasarTuru`'nu 156+ okur).
  Dokunulmayan 28 satır (belirsiz ya da yeni mekanik gerektiren) PR açıklamasında listeli.
- **Testler:** `src/battle/paket156.test.ts` (dört iş, 155 ↔ 156, replay). `paket155.test.ts` Sığınak geçici can ölçümleri 155'e
  sabitlendi. Denge ölçümü yok (kullanıcı kararı). `src/battle/paket/pilot.test.ts` `birlesik`'te de kırmızı (`bumerang`), ilgisiz.

## 2026-12-31 — KQ6-19: Celestial yıldız tacı (oyunda çizilir), halesiz sprite esas

- **Tasarım** (alternatif C, ~1,6× büyük): merkez yıldız r 15, yanlarda r 7 ve r 5, ince ışık çizgileri, #F5D76E; 96 px kopyada yıldızlar ≥ 3 px; hafif yanıp sönme (`.sc-star`, CSS), hareketi azalt (`prefers-reduced-motion`) açıkken statik. **Tek çözücü** `src/ui/haloCrown.ts` `crownSpec` (rozet `AvatarBadge` ve savaş jetonu `AvatarCircle` → `TokenFigure` aynı çözücü ve aynı çizim `StarCrown.tsx`). Taç yalnız hale gösteren uyanışlarda (`lineageLook.hideHalo` yoksa) ve sprite'ı halesiz jetonlarda; Gece Gözyaşı/Kırık Kanat'ta hale de taç da yok.
- **Konum** `data/hale-konum.json` (üretici `scripts/hale-konum.py`): sınıf+cinsiyet (Gariban `-gr`, genel jeton `-genel`) varsayılanı = başın/şapkanın üst orta noktası ortancası, yalnız > 8 px (x/y) ya da > 0,2 ölçek sapan jetonlarda (31) ezme; şapka/kask/taç jetonlarında y şapka üstündedir.
- **Sprite**: 139 jetonun asıl dosyası halesiz sürümle değiştirildi (`public/characters/halesiz/` kalktı; haleli eski dosyalar git geçmişinde). Sanat halesi kalan 149 jeton (Gemini'ye gidecek 60, dokunma/ertele/karar bekliyor) taç ALMAZ; hale bu jetonlarda eskisi gibi sprite'ta görünür (kullanıcı "tüm Celestial halesiz" bekliyordu: halesiz üretilemeyenler Gemini düzeltmesi bekliyor). Önizleme sırasında 5 Warlock jetonunda (erkek WL-1/2/5/6/7) halesiz varyantta halka kaldığı görülüp geri alındı (otomatik kalıntı denetimi kalın/altın halkada saçla karışıyor: sınırlama).
- Önizleme: `docs/sabah/hale-oyun-onizleme.png` (`onizleme-hale.html`, dev sunucusu; Fighter, Wizard, Rogue, Warlock, Cleric, Monk × kadın/erkek/Gariban; rozet 96 + karakter ekranı + savaş jetonu). `src/data/haleVaryant.test.ts`, `src/ui/as1cGorunum.test.tsx` güncellendi.

## 2026-12-30 — KQ6-18: Hale silme, güçlü yöntem (güvenlik ağıyla)

- `scripts/hale-guclu.py`: kalıntılı/şüpheli halesiz varyantlar asıl jetondan yeniden üretilir: hale tohumu (hale-v2 ∪ hale-oneri ∪ mevcut silinenler), hale tonu (tohum çekirdeğinin ortanca rengi), tohum çevresinde (6 px) bağlı hale tonlu/yarı saydam pikseller silinir; baş konturunun ilk koyu satırından aşağısı, koyu kontur ve hale tonu olmayan her piksel korunur (baş/saç/şapka/kulak/kanat). Aynı ton bedende ≥ 120 px varsa (altın saç) yalnız tohum çevresi. Güvenlik ağı: silme sonrası şekil temelli + ton temelli kalıntı (≤ 8 px) denetimi; geçemeyen varyant ÜRETİLMEZ, halesiz dosyası kaldırılır, jeton "Gemini'ye gidecek" (`data/hale-elle.json` bekleyen, `docs/sabah/hale-gemini.csv`, 59 satır: 55 yeni + 4 eski Gemini bekleyen); hale çizilmez, silme gevşetilmez.
- Denetim (`scripts/hale-silme-denetim2.py`, 288 jeton): 144 halesiz varyant temiz (hale dışı silinen ≤ 3 px, kalıntı yok), 144 jeton bekleyen (hale görünür kalır). Eski varyantların çoğu (≈ 100) ton temelli ölçütte kalıntılı çıktı (hale kalıntısı baş çizgisi üstünde ince çizgiler, bazılarında halenin tamamı); 76'sı yeniden üretildi, geri kalanı Gemini'ye gidecek. Yeni ölçüt altın saçlı jetonlarda saç ucunu hale kalıntısından ayıramaz: bu jetonlar güvenli tarafta Gemini listesinde (bir kısmı aslında temiz olabilir). `docs/sabah/hale-silme-denetim2.png`: kalıntılı/şüpheli varyant kalmadı notu; `.csv` 288 satır.

## 2026-12-29 — KQ6-17: Hale alternatifleri ve silme denetimi (yalnız önizleme; oyuna bağlanmadı)

- `scripts/hale-alternatif.py` → `docs/sabah/hale-alternatif.png`: 6 jetonda 4 tasarım (A ince altın halka, B çift ince halka, C alından yükselen ışık/yıldız, D kafa arkası yarım güneş), #F5D76E tonu, jeton boyutu ve 96 px, koyu zemin; yalnız alfa=0 piksellere çizilir. Taban halesiz varyant (Gariban Monk için gevşek hale-v2 silmesi; Warlock WL-7'de halesizde kalan halka için yalnız önizlemede elle temizlik). Konum/tasarım seçilmedi, `hale-konum.json` yazılmadı.
- `scripts/hale-silme-denetim.py` → `docs/sabah/hale-silme-denetim.png` + `.csv`: 199 halesiz varyant, hale bölgesi (hale-oneri şekil maskesi + üst bölge, silmeden bağımsız) dışında > 3 px silinen **12 şüpheli**; hepsinde kırmızı (dışarıda silinen) pikseller hale halkasının uçları: baş/saç/şapka/kulak/kanat silinmemiş. Asıl bulgu: **42 halesiz varyantta hale kalıntısı kalmış** (şekil temelli tahmin; örn. Warlock WL-1/4/6/11, Paladin ID5, Rogue ID4, Warlock kadın WL-10): kalıntı ≤ 40 px kuralıyla üretilen eski varyantlar (KQ6-12) kısmi silinmiş. Çözüm kararı bekliyor (sınırı 12 px'e indirip yeniden üretmek ya da bekleyene almak).

## 2026-12-28 — KQ6-16: Celestial hale ve anahtar sızıntısı temizliği, denetim sayfaları

- **Anahtar sızıntısı** (`scripts/anahtar-sizinti.py`, liste `docs/sabah/anahtar-sizinti.md`): 498 yeni jeton tarandı. Saf #00FF00/#FF00FF'e yakın piksellerin çoğu sanatın kendi parçası (yeşil hayalet, alev, fener ışığı, rün çemberi, enerji küresi) olduğundan ölçüt "dış siluet pikseli yeşil/pembe baskın ama içerideki komşuları anahtar renginde değil" oldu: 24 jetonda 254 piksel bulundu ve silindi (en çok Dragonborn Barbarian ID1, Druid ID2, Gariban Celestial Sorcerer; 96 px kopyalar yeniden üretildi). Kalan yeşil/pembe bölgeler sanattır.
- **Halesiz varyant** (`scripts/hale-yeni.py`; hale çizilmez, asıl jetona dokunulmaz): yeni/yenilenen Celestial jetonlar (24 Gariban `-GR` + Hızır Paladin ID10 ×2) için hale-v2 yöntemi; baş kutusu alfa>0 sayısı aynı ve kalıntı ≤ 12 px (eski sınır 40 px kalıntı çıtası bırakıyordu: dış kontur üstü ince çizgiler); baş kontur satırının ≥ 2 px üstünde koruma yok. 11 jeton halesiz üretildi, 15'i `data/hale-elle.json` bekleyen listesinde (karar bekliyor, hale görünür kalır). Hale çizilmedi. Kararlar `data/hale-elle.json`: 13 ertele, 57 dokunma (Warlock WL-10 ayrı `not`), Paladin ID8/Warlock WL-3 Gemini bekliyor, 15 yeni jeton karar bekliyor.
- **Denetim** (`scripts/celestial-denetim.py`): `docs/sabah/celestial-denetim/<sınıf>.png` (256 px, satırda 8) ve `liste.csv` (hale var mı tahmini, kafa üstü boşluk px, hale-kafa merkez farkı px; tahminler şekil temelli, kesin değil). `src/data/haleVaryant.test.ts` 288 jeton (264 + 24 Gariban).

## 2026-12-27 — KQ6-14: Toplu kesim tek tur (52 sayfa, 498 jeton)

- `scripts/toplu-kesim.py --yeni`: Dragonborn sınıf sayfaları (22), Wizard Dragonborn a/b (4), Gariban (20, 4×3, sınıf sırası), Hızır (2, 3×3) tek turda; Wizard Human 4 sayfa yalnız referans. Düzeltmeler: sayfa başına gerçek zemin tonu (`sheet_bg`), iki yanı zemin olan çerçeve çizgileri (`≥ 300 px`) kesim öncesi silinir (figürlerin birleşmesini önler; koyu pelerinli figürlerin içi silinmez), figürden ayrı nötr koyu çizgi kırıntıları figüre katılmaz, render sonrası tuval kenarındaki küçük koyu çubuk silinir. Sayfa başına ölçek (en yüksek figür 240; Wizard a+b ortak; Hızır = kardeş Paladin sayfasının ölçeği). Ayrıntı ve sayfa tablosu `docs/sabah/toplu-kesim-yeni.md`.
- Test güncellemeleri (gerekçe: veri sayısı): `src/ui/loading.test.ts` jeton sayısı 2400 → 2880 (+240 Gariban, +210 Dragonborn, +30 Wizard Dragonborn); `src/data/haleVaryant.test.ts` Gariban (`-GR`) jetonları 264'ün dışında (uyanış yok, halesiz varyant gerekmez). Kural sürümü 82, mekanik değişikliği yok.

## 2026-12-26 — KQ6-12: Celestial hale uygulandı (önceden hesaplı halesiz varyant)

- Onaylı hale-v2 yöntemi 264 Celestial jetona uygulandı (`scripts/hale-uygula.py`, kaynak = bb36b76'daki jetonlar; sonuç `docs/sabah/hale-sonrasi.png`, ELLE `docs/sabah/hale-elle.md`). Gece Gözyaşı / Kırık Kanat için `public/characters/halesiz/<ad>.webp` (+ `kucuk/`): halka şekline ve baş korumasına göre silindi; baş kutusu alfa>0 sayısı aynı ve kalıntı ≤ 40 px şartı sağlanmayan jeton işlenmedi. Çalışma anında kırpma kalktı (`clipPath`/`halo-hidden`): `src/ui/haloVariant.ts` `haloFreeSrc` rozette (karakter listesi, küçük kopya dahil) ve savaş jetonunda aynı yoldan varyantı seçer, asıl jeton yedekte; maliyet yok.
- Asıl jetona yalnız kesin "hale yok" jetonlarda hale çizilir (orijinal piksellere dokunmadan, yalnız alfa=0 yerlere): kararlar `data/hale-elle.json` (Barbarian ID1, Bard ID5: çiz; Barbarian ID2/ID4: dokunma; Paladin ID8, Warlock WL-3: Gemini düzeltmesi bekliyor, hale şimdilik görünür). Kesik halede asıl jetona dokunulmaz (kullanıcı kuralı: yalnız "yok"ta çiz). Otomatik tespit çift hale riskinde dar: başın üstünde herhangi bir opak piksel varsa "belirsiz" sayılır, çizilmez, `bekleyen` listesine "karar bekliyor" yazılır (elle `ciz` kararı eklenebilir). Üretici yeniden çalıştırılabilir (`--once <git sürümü>`).
- Testler: `src/data/haleVaryant.test.ts` (264 jeton: halesiz dosya ya da bekleyen), `src/ui/as1cGorunum.test.tsx` (zincir, küçük kopya).

## 2026-12-25 — KQ6-11: Göle ateş/yıldırım: buhar görünmüyordu, zincir iz bırakmıyordu

- **Gerçek tarayıcıda (Playwright, hızlı savaş, Mielikki Gölü, yeni savaş = sürüm 82):** Fire Bolt sığ (`n`) ve derin (`w`) göl altıgenine atılınca motor doğru çalışıyordu: `map.zones`'ta tek altıgenlik `steam` yüzeyi, günlükte "Fire Bolt: su buharlaştı", "Mira: Buhar alanı oluştu", Keşif Defteri notu, altıgende `yuzey-buhar` sprite'ı. Yani kapı (hexResolver, sürüm ≥ 26), `fire` etiketi, göl zemin etiketi ve tablo satırı eksik değildi. **Asıl neden çizim:** `data/yuzey-gorunum.json` `buhar` dolgusu %34, doku %40, gri-beyaz renk; turkuaz gölün üstünde okunmuyordu (artı 1 tur sürer, kamera atıştan sonra kayar). **Düzeltme:** dolgu %72, doku %85, beyaz renk ve kenar (yalnız görünüm).
- **Yıldırım göle:** `lightningWater` zinciri (ev kuralı `suYildirim`, varsayılan açık; en çok 7 bağlı su altıgeni, sudakilere DEX save'li hasar) yalnız kurban varsa olay üretiyordu; boş gölde hiçbir günlük/çizim izi yoktu. Sürüm ≥ 82: zincir notu (`surface_reacted`, `row: lightningWater`, `hexes` ≤ 7) kurban olmasa da yazılır (`hexResolver.ts`). 81 ve altı aynen. Soğuk: tek altıgen buz (FH1'den, testte).
- Testler `src/battle/freeHexHizli.test.ts` (gerçek hızlı savaş yolu: `createMapBattle`, sığ + derin, günlük notu, stil okunurluğu, yıldırım zinciri ≤ 7, 81 eski davranış). Ekran görüntüsü `docs/sabah/buhar-goel-onceki-sonraki.png` (atıştan önce/sonra, aynı altıgen).

## 2026-12-25 — KQ6-10: Hale v2 önizlemesi (şekil temelli silme; UYGULANMADI)

- Çift hale ve uçan kafa nedeni: eski tespit renk eşiğiydi (sarı saç = altın hale) ve çizim "yok" sayılan jetonda gerçekte var olan soluk (krem/pembe) halenin üstüne ikinci hale çiziyordu. `scripts/hale-v2.py`: halka şekli (içi boş ince elips ya da yay) bulunur, baş kütlesi (opak kütle açılması + baş satırı altı) korunur, yalnız korumanın dışındaki halka pikselleri silinir; baş kutusu alfa>0 sayısı değişirse ya da başa değen kalıntı > 40 px ise iptal → ELLE; başın üstünde halka olabilecek artık varsa ("belirsiz") hiç çizilmez. Çıktı `docs/sabah/hale-v2/` (4×, önce/sonra, sayılar `README.md`). Hiçbir jeton/oyun dosyası değişmedi.

## 2026-12-24 — KQ6-9: Ortam genişletme (yalnız veri)

- Önce envanter (`harita/belgeler/ortam-genisletme.md`): 57 haritanın 15'i < 30 canavar (Yeraltı Nehri 2, Hapishane 4–5, Derinlikler 6–9, Orman alt haritaları 6–13, Taverna 27). Daraltma yok; her harita için en çok 4 donör harita (`data/ortam-genisletme.json`), donör ortamındaki canavarlar hedefe de eklendi (`scripts/ortam-genislet.ts`, tek seferlik). Sonuç: en az 35 canavar (Mielikki Gölü'ne `ada` donörüyle yüzücüler dahil). `data/monsters.json` ve "Tüm canavarlar" değişmedi; test `src/data/ortamGenisletme.test.ts` (≥ 25).
- Etki (ölçülmedi): bölge karşılaşma haritaları (`bolge-karsilasma.json`) genişleyenler arasında değil, `regionEncounter` aynı kalır; yalnız GM kurulum listeleri ve harita-ortam süzmesi genişler.

## 2026-12-24 — KQ6-8: Yüzücü canavarlar suya girer (kural sürümü 82)

- Neden: (1) `placeProblem` derin suyu (`w`) herkese kapatıyordu, Mielikki Gölü'nde Octopus kurulamıyordu; (2) su altıgeni yürüyene de yüzene de zorlu (maliyet 2); (3) `monsters.json`'da yüzme hızı yok (hız tek `speed`). Yüzücü listesi (`data/derin-su.json` `swimmers` + `swimmers66`) denetlendi: eksik yüzücü çıkmadı, yalnız hız verisi eksikti.
- Çözüm (`yuzmeSurum.ts` `YUZME_VERSION` 82, `yuzme.ts`, `data/yuzme-hizi.json`; canavar verisine dokunulmadı): savaşçıda `swimFt`/`inWater` (reducer `syncWater`); yüzücü kurulumda su altıgenine konabilir (GM her su altıgeni, oyuncu/kurulum için düşman bölgesine bitişik su); suda su altıgeni (`w`,`n`,`R`) normal maliyet, hız max(yürüme, yüzme); derin su sınırı `canEnterVeryDeep`/`hasSwimSpeed` `swimFt`i sayar. 81 ve altı kayıt/replay aynen. ⚠ Yüzme hızı değerleri SRD'den hatırlanarak yazıldı; doğrulanmalı. Test `src/battle/yuzme.test.ts`.

## 2026-12-23 — KQ6-7: Gulyabani jetonları yatay aynalı (yalnız görünüm)

- Gulyabani = Warlock alt sınıfı `gulyabani`, hücre WL-8 (uzun hücre): 18 jeton (`<ırk>-<cinsiyet>-warlock-WL-8.webp`); başka sınıfta gulyabani jetonu yok (Hortlak WL-4 ayrı alt sınıf, dokunulmadı). `data/jeton-ayna.json` `sinifHucre: ["warlock-WL-8"]`, çözücü `src/ui/tokenMirror.ts` `naturalLeft(src)` (kucuk/ dahil). Webp'ler yeniden yazılmadı: `AvatarCircle` `flip = (savaş yönü) XOR (doğal sol)` (`tokenFacing.ts` değişmedi; ayna jetonun doğal yönü, ek ters çevirme çıkmaz), `AvatarBadge` `--mirror: -1` CSS değişkeni (look ölçeğiyle `calc`). Kanat figürle birlikte aynalanır; ten/soy boyası kaynak yönünde uygulanıp aynalanır; hale gizleme dikdörtgeni simetrik. Önizleme `docs/sabah/gulyabani-ayna-onizleme.png`; test `src/ui/tokenMirror.test.tsx`.

## 2026-12-22 — KQ6-6: Halfling İnce/Kalın oranı (yalnız görünüm)

- `data/alt-soy-gorunum.json`: `halfling/slender` oran 1×1 (yüklenen jeton İnce soyun görünümü), `halfling/sturdy` en ×1,10, boy ×0,90 (eskiden 0,94×1,05 ve 1,10×0,97). Ölçek demir noktası ayak çizgisi: yeni `ayak.yuzde` 0,965 (256 px jetonda y≈247; `lineageLook.ts` `FOOT_FRAC`): SVG jetonda `translate(cx, ayak)`, karakter ekranında CSS `transform-origin: 50% var(--look-foot)`; yatayda ortadan. Piksel sanatı: ölçekli SVG `<image>` ve `.look-frame .avatar img` `image-rendering: pixelated`. Savaşta jeton boyutu ve tıklama alanı değişmez (ölçek yalnız görsel grubunda). Rozet, savaş jetonu (TokenFigure) ve oluşturucu aynı çözücü. Testler `as1cGorunum`, `altSoy41`; önizleme `docs/sabah/halfling-oran-onizleme.png`.

## 2026-12-21 — KQ6-5: Pehlivan ikinci (dev) form jetonu (yalnız görünüm)

- Pehlivan = Fighter alt sınıfı `pehlivan` (hücre 4 normal, hücre 5 dev hali; 5 ayrı alt sınıf değil). `data/fighter-jeton.json` `formlar.pehlivan = { esik: 10, ikinci: "ID5", ikinciYok: [] }`; `subclassTokenFile(…, level)` seviye ≥ eşik ise ikinci form, `ikinciYok` listesindeki 'ırk-cinsiyet'te ya da seviye bilinmiyorsa 1. form, uyarı yok. `sheetAvatar` (liste rozeti, savaş jetonu, oluşturucu önizlemesi, Game Master kurulumu) seviyeyi geçirir; kayıtlı eski savaşlarda jeton savaşçıda sabit. Tablo `docs/sabah/pehlivan-formlar.md` (9 ırk × 2 cinsiyet 2. form var). Başka iki formlu alt sınıf yok. Test `wizardJeton.test.ts` (9 → 1. form, 10 ve 20 → 2. form, ikinci yoksa 1. form).

## 2026-12-20 — KQ6-4: Hızlı savaşta serbest altıgen (FH1 düzeltmesi; kural sürümü 81'de kaldı)

- Kök neden: kural değil, tıklama. Hızlı savaş (createMapBattle) sürüm 81 ve `freeHexTarget` AÇIK başlıyor (anahtar ruleToggles'ta yoksa açık; Game Master paneli gerekmiyor; eski kayıt ≤ 80 eski davranış ve eski ipucu). Ama zemin efekt katmanındaki su deseni (`g.fx-water`, SVG yolları `pointer-events: auto`) altıgenlerin üstünde kalıp göl altıgenlerine tıklamayı yutuyordu (tarayıcıda `elementsFromPoint`: ilk eleman `path`, altıgen `polygon` değil): hiçbir su altıgeni seçilemiyordu. Düzeltme: `.fx-ground, .fx-ground * { pointer-events: none }` (`styles.css`). Playwright (Hızlı savaş → Mielikki Gölü → Mira → Fire Bolt → göl altıgeni): "Fire Bolt: su buharlaştı", `docs/sabah/hizli-savas-firebolt-goel.png`.
- İpucu: alan büyüsünde (Grease dahil, `spell.area` ya da `zone`) "nişan alacağın altıgene dokun", tek hedefli saldırı/save büyüsünde sürüm ≥ 81'de "hedefe ya da herhangi bir altıgene" (TR/EN `hint.spellArea`, `hint.spellHex`).
- Nesne isabeti: saldırı büyüsü nesnenin AC'sine (+ siper) karşı d20 (`object_damaged.roll`), isabette hasar; save/otomatik isabette hasar doğrudan. Soğuk hedefsiz atışta yalnız o altıgen donar (sığ `n` ve derin `w`; testte komşu su donmaz). Testler `src/battle/freeHexHizli.test.ts` (hızlı savaş yolundan: buhar, boşa, çimen tutuşur, sandık isabet zarı, tek altıgen buz, slot).

## 2026-12-19 — KQ6-3: Wizard Anka ve Warlock Melek kanat katmanı kaldırıldı (yalnız görünüm)

- Doğrulama (jeton webp'si katman kapalıyken, `docs/sabah/kanat-jeton-sanati.png`): Melek jetonlarının (WL-7) sanatında kanatlar zaten var; oyunun `melek-acik` katmanı üstüne ikinci çift koyuyordu. Anka (WZ-A3) jetonunda sanatta kanat yok (alev topu var); kod katmanı `anka-ogretisi` (alev kanadı sprite'ı, yalnız havada) tek kanat kaynağıydı, istek gereği kaldırıldı.
- `data/kanat-esleme.json`: `melek-acik` ve `anka-ogretisi` slotları (altSinif bağlamaları, bütün ırk/cinsiyetlerde) çıktı; kalan slotlar tiefling-kanatli, celestial-kirik-kanat, dragonborn. `public/kanat/melek-acik.webp` ve `public/efekt/efekt-kanat-anka.webp` duruyor. Çözücü (`lineageLook`, `wingSlotOfSubclass`) aynı: `altSinif` mekanizması testlerde eski girişleri geçici ekleyerek sınanıyor. Kanatlı başka ırk/soy (Tiefling Kanatlı, Dragonborn, Celestial Kırık Kanat) değişmedi. `as1cGorunum` ve `altSoy41` testleri güncellendi; rozet (`ability`) ve savaş (`sheetAvatar` look) kanat çıkmaz testi eklendi.

## 2026-12-18 — KESIM-1: sorunlu jetonlar bağlı bileşenle yeniden kesildi (yalnız varlık)

- `scripts/toplu-kesim.py --yeni-uygula` (yöntem `components_of_sheet`, parametreler `data/kesim-parametre.json`): zemin anahtarı sayfa düzeyinde (saf yeşil/magenta'ya yakın büyük bölgeler + figür içi saf zemin cepleri), ızgara çizgisi/kırıntıları atılır, bileşenler hücre merkezine göre atanır. Büyük figürler birbirine birleşmez; küçük parçalar (efekt, duman, aksesuar) yalnızca AYNI hücrenin figürüne, uzaklık `birlestirPx` (40) içindeyse eklenir. Kural: figürle bağlı ya da merkezi o hücredeki parça figürün efektidir (kalır); merkezi başka hücrede olan, hücre sınırından taşan parça (komşu artığı) o jetona girmez. Despill yalnız alfa kenarına 2 px yakın, saf #00FF00/#FF00FF'ye yakın piksellerde, kenar 1 px daralır; sanatın yeşil/pembe/turuncu auralarına dokunulmaz (`soyAdim` 0).
- Uygulama: denetimde (`scripts/kesim-denetim.py`, 125 sorunlu) işaretli sınıf-hücreli 90 jetondan 87'si yeniden yazıldı (+ kucuk/), eski ölçek korunarak; 3'ü ELLE (iki figür temas ediyor, eski jeton kaldı): celestial-kadin-barbarian-ID8, celestial-erkek-warlock-WL-8, celestial-kadin-warlock-WL-8 (Gulyabani uzun hücre). 35 jeton kapsam dışı (Wizard WZ, ayrı betik). Önce/sonra: `docs/sabah/kesim-sonrasi.png`; liste `data/kesim-yeniden.json`; test `src/data/karakterKesim.test.ts`.
