# V2 haritalarını oynanır hâle getirme planı ve "Dar kenar" kuralı

Tarih 2026-12-13. Kullanıcı onayladı (kararlar §6); pilotla başlanır, durmadan devam edilir. Ölçümler dal `v2-harita-mekanik-1` (ff2c890f), `taslak` ızgaralar.
Süreler tahmindir (tek oturumda odaklı çalışma saati; uzun ölçüm koşuları hariç).

## 0. Kısa özet

- 55 ızgara var; 41 v1 haritasının karşılığı, gerisi yeni harita. Oyun bugün hiçbirini okumuyor. v2 görseli olmayan 16 harita 5 ft kalır.
- 44 ızgara tam üstten ve oranı düzgün: bugünkü savaş ekranında **yalnız kırpma ve ölçekle** çizilebilir. 11'i eğik ya da basık (§2.3).
- **En büyük engel görsel değil, gövde:** 3 ft'te Medium 3 altıgen kaplıyor; 1 altıgenlik geçitlerden geçemiyor. 12 haritada
  karakterler haritanın büyük bir bölümüne ulaşamıyor (§2.4). Bu çözülmeden o haritalar açılmamalı.
- Dar kenar 11 haritada uçurum için çalışır (199 yürünür altıgen). Ama bugünkü ızgarada DC 15 yalnız 5 altıgende, DC 18 hiç çıkmaz (§4.2).
- Öneri: önce tek pilot (Dağ — Köprü), sonra biyom biyom. Toplam ≈ 55–80 saat; ilk oynanır harita ≈ 20–27 saat.

## 1. Bugünkü durum

| Parça | Durum |
|---|---|
| Motor 3 ft'i biliyor mu | Evet (kural sürümü 133): hız, menzil, alan, ayak izi `hexFeet`'ten. Yalnız test haritasında denendi |
| Izgara modeli | Hazır: `src/map/izgara/` altıgen ↔ ekran, zemin harfleri, yükseklik, çıkış, nesne yeri |
| v1 koordinatlarının taşınması | Hazır: `npm run v2-koordinat`; yalnız `onayli` ızgarada `<kimlik>.tasima.json` yazar |
| Harita yükleyici | Yalnız `harita/*/*.json` okur; `izgara/` klasörünü görmez |
| Görseller | `assets-ham/harita-v2/` (depo dışı); `public/maps`'te yok |
| Savaş ekranı | Düz ızgara çizer, görseli dünya boyutuna gerer; perspektif yok |
| Boyut sınırı | 52×28. Galeri A, Galeri B, Sahte Duvarlar ve Kale (altıgen) 52×30: sığmıyor |

## 2. Geçiş nasıl olacak

### 2.1 Okuma yolu

1. **Derleme betiği** (`v2-derle`): onaylı ızgara + v1 JSON + `tasima.json` → `harita/<bolge>/izgara/<kimlik>.harita.json`. Biçim bugünkü
   harita JSON'uyla aynı, `hexFeet: 3`. Üretilir, elle düzenlenmez; test yeniden derleyip dosyayla karşılaştırır. Homografi hesabı
   oyunun ana parçasına girmez.
2. **Aynı harita kimliği, iki kayıt:** v1 JSON'u durur. Yeni savaşta durum `map.izgara: 2` taşır; `getMap` çağrıları tek yardımcıdan
   (`mapOf(state)`) geçer ve bu alana göre doğru kaydı okur. Ses, Serüven, yerleşim ve canavar ortamı kimlikle çalışmaya devam eder.
   - Elenen seçenek: v2'ye ayrı kimlik vermek. Bütün kimlik eşlemeleri iki katına çıkar ve sessiz kopukluk riski doğar.
3. **Harita başına açılır:** `data/v2-harita.json` açık listesi. Sorunlu harita tek satırla v1'e döner.
4. **Kural sürümü 143** (plan anındaki öngörü; uygulamada 145 oldu; 143 boş, hiçbir savaşta kullanılmadı). 142 ve altı her zaman v1 okur. `map.izgara` başlangıç durumuna yeni
   alan olduğundan kayıt sürümü 40 → 41.

### 2.2 Harita dışındaki koordinatlar

Serüven, yerleşim, sefer, Hapishane ve sim verisindeki koordinatlar (`V2-HEX-BAGIMLILIK.md`: 339 kalem) da `tasima.json`'dan okunur; v1
değerleri yerinde kalır. Kat geçişinde iki harita farklı ölçekte olabilir: Maden Ocağı 3 ft, Mezar Labirenti 5 ft (v2 görseli yok).
Savaş içinde ölçek değişimi desteklenmiyor. Öneri: bu ikisi, Mezar Labirenti'nin görseli gelene dek v1'de kalsın.

### 2.3 Görsel

- **44 düz ızgara:** betik görseli ızgara dikdörtgenine kırpar ve `public/maps/<bolge>/v2/`'ye WebP yazar. Savaş ekranının çizimi
  değişmez. Gece ve kademe görselleri kayıttaki `hiza` ile aynı çerçeveye getirilir. Lav maskeleri yeniden üretilir.
- **11 eğik/basık ızgara** (Taht Salonu, Kale Önü gündüz ve gece, Kale Avlusu, iki Kale, Saray Avlusu, Demirci ve Tapınak, Kasaba Hanı,
  Arena, Buz Kripta): ya görsel düzleştirilir (ayakta duran nesneler uzar), ya savaş ekranı perspektif çizer (jeton, efekt, yüzey, kamera,
  tıklama birlikte değişir; ayrıca 10–15 saat). Öneri: sona bırak. Yan oranı %5'ten az sapan üçü (Saray, Demirci, Han) düzleştirmeyle
  denenebilir; büyük olasılıkla yeter.
- **Telefon:** altıgenin dünya boyutu aynı kalırsa 35×18 harita bugünkünden ≈ 1,7 kat geniş olur. Medium artık 3 altıgen kapladığı için
  en küçük dokunma boyu gövdeye göre yeniden ayarlanmalı; pilotta telefonda bakılır.

### 2.4 Gövde ve dar geçitler

3 ft'te gövde: Tiny 1, Small ve Medium 3, Large 7, Huge 19, Gargantuan 37 altıgen. Gövdenin **bütün** altıgenleri açık olmalı. Tek altıgenli
yaratığın %100 gezdiği yürünür alanın, gövdeye göre ulaşılabilen payı (atlama ve tırmanma sayılmadı):

| Harita | Medium | Large | Harita | Medium | Large |
|---|---|---|---|---|---|
| Kripta Galeri A | %19 | %18 | Maden Ocağı | %67 | %38 |
| Kripta Galeri B | %47 | %15 | Kripta Sahte Duvarlar | %65 | %27 |
| Dağ Nöbetçi | %48 | %44 | Buzul Tapınak | %61 | %27 |
| Kemik Açıklığı | %49 | %47 | Yeraltı Nehri | %56 | %56 |
| Dağ Köprü | %52 | %49 | Mantar Mağarası | %55 | %23 |
| Dağ Karakol | %52 | %43 | Batak Kale | %76 | %74 |

Geçitte görsel genişse ızgara düzeltilir (poligon daraltılır; veri işi, kural değişmez). Görsel gerçekten darsa karar gerekir. SRD'de "sıkışma"
için hazır bir kuralımız yok; uydurmuyorum. **Öneri: ana yollar en az 2 altıgen olacak şekilde ızgaralar düzeltilsin** ve test "her çıkıştan
her çıkışa Medium gövde geçer" diye denetlesin. Large'ın geçemediği yerler haritanın özelliği sayılır, listesi Game Master seçicisinde uyarı olur.

### 2.5 Kilitli kalan haritalar

- 52×30 dört harita: sınır 52×30'a çıkar (YZ süresi ölçüldükten sonra).
- Kripta odaları yeni mekanik ister (buz kayması, tek yönlü portal, kayayı çukura indirme): ayrı iş (`KRIPTA-PLAN.md`).
- Yanıtsız eski sorular (Kale gecesi, Ork Kampı ağzı, Heykel Mağarası çıkışı, Kayalıklar terasları…) `DECISIONS.md`'de; o harita onaylanırken sorulur.

## 3. Adımlar ve süre

| Adım | İçerik | Saat |
|---|---|---|
| 0 | Dalı ana dalla birleştir (28 commit geride; çakışma denetiminde sorun görünmedi), hafif doğrulama | 1 |
| 1 | Derleme betiği, `mapOf`, sürüm 143 (uygulamada 145; 143 boş, hiçbir savaşta kullanılmadı), kayıt 41, açık liste, testler | 6–8 |
| 2 | Görsel hattı (kırpma, gece/kademe, lav maskesi, boyut denetimi) | 3–4 |
| 3 | **Pilot: Dağ Köprü** (köprü, uçurum, yükseklik, rüzgâr bir arada): geçit düzeltmesi, oynama, telefon ve masaüstü görüntüsü, YZ süresi | 5–7 |
| 4 | **Dar kenar** kuralı (§4) pilotta | 6–8 |
| 5 | YZ süresi iyileştirmesi (yalnız ölçüm bütçeyi aşarsa) | 4–8 |
| 6 | Düz haritalar biyom biyom: geçit düzeltmesi, dış koordinatlar, `check:harita` (Dağ, Buzul, Orman, Bataklık, Çöl, Derinlikler, Volkan, Deniz) | 18–24 |
| 7 | Yerleşimler: üç harita düzleştirme, kalanlar için perspektif çizim | 8–16 |
| 8 | Denge ölçümü ve belge | 3–4 |

Toplam ≈ 55–80 saat. İlk oynanır harita 0–3. adımlar (15–20), Dar kenar ile 20–27. Her biyom ayrı PR; yarıda bırakılırsa geri kalanlar v1 ile oynar.

## 4. "Dar kenar" kuralı

Kimlik `darKenar`; kural sürümü **geçişten ayrı bir numara** (bugünkü duruma göre 144; yazılırken ana dalda yeniden bakılır). Yalnız zemin
oranı verisi olan haritada çalışır, yani v1'de hiç çalışmaz.

### 4.1 Verisi

- **Kaynak (elle):** ızgara kaydındaki düşülecek poligonlara `dusme: { ft, tur: "ucurum" }`. Harften tahmin edilmez; poligonda yoksa kenar yok.
  Korkuluklu köprü ya da merdiven kenarı için bölge düzeyinde `kenarYok: true`.
- **Türetilen:** derleme betiği altıgen başına payı hesaplar ve derlenen haritaya seyrek yazar: `kenar: { "12,7": 62 }` (zemin yüzdesi) ve
  `kenarFt`. Hesap, ızgara modelindeki altıgen ↔ poligon kaplama hesabıdır; üst üste binen poligonlar iki kez sayılmaz.
- **Ayar:** DC tablosu, %95 eşiği ve oranlar `data/dar-kenar.json`'da.

### 4.2 Hangi altıgen kenar sayılır

Oyun alanında, yürünür, zemin payı %95'in altında ve düşülecek bir bölgeye değen altıgen. (%95 üstü çizim payıdır; zar istemez.)

Ölçüm (altıgen sayısı; son üç sütun bugün **kapalı** olan uçurum altıgenleri):

| Harita | %75–95 DC 8 | %50–74 DC 12 | %25–49 DC 15 | <%25 DC 18 | kapalı ≥%50 | kapalı %25–49 | kapalı <%25 |
|---|---|---|---|---|---|---|---|
| Dağ Köprü | 21 | 11 | 0 | 0 | 4 | 14 | 19 |
| Oduncu Kampı | 29 | 15 | 1 | 0 | 2 | 12 | 15 |
| Buzul Açık | 12 | 15 | 1 | 0 | 2 | 12 | 10 |
| Maden Ocağı | 15 | 6 | 0 | 0 | 2 | 11 | 10 |
| Batık Çukur | 10 | 9 | 0 | 0 | 1 | 6 | 12 |
| Buzul Kayalık | 5 | 7 | 1 | 0 | 2 | 3 | 4 |
| Buzul Kamp | 7 | 3 | 2 | 0 | 2 | 11 | 5 |
| Mantar Mağarası | 4 | 4 | 0 | 0 | 1 | 5 | 6 |
| Kripta Kaya Yuvarlama | 5 | 3 | 0 | 0 | 0 | 5 | 2 |
| Buzul Tapınak | 4 | 3 | 0 | 0 | 0 | 5 | 9 |
| Buz Kripta | 5 | 1 | 0 | 0 | 1 | 2 | 0 |
| **Toplam** | **117** | **77** | **5** | **0** | **17** | **86** | **92** |

**Sonuç:** altıgen, merkezi uçurumdaysa kapalı. Bu yüzden zemini yarıdan az olan altıgenler zaten girilmez ve DC 15/18 neredeyse hiç çıkmaz.
Öneri: zemini en az %25 olan kapalı kenar altıgenleri (103) **girilebilir dar kenar** olsun; %25'in altı kapalı kalsın. Böylece DC 8/12/15
gerçekten kullanılır. DC 18 satırı veride durur ama çıkmaz. Açılan altıgen iki yakayı birleştiriyorsa betik listeler; tek tek bakılır.

Uçurumu olmayan düşüş yerleri:
- **Lav** 8 haritada kenar yapıyor (Volkan'ın altısı, Lav Salonu, Derinlikler Işınlanma Salonu). Lava düşmek oyunda ölümcül; tek kötü zar karakteri öldürür. Öneri: kural lavda çalışmasın.
- **Teras, sur ve güverte kenarı** (Karakol, Ada, Gemi, Demirhane, yerleşimler): v2 verisinde teras kenarı poligonu ayrı değil. Öneri: ilk sürümde yok.
- **Derin su:** düşme değil, yüzme kuralı var. Yok.

### 4.3 İşleyiş

1. Yürüyerek kenar altıgenine girişte, çürük güverte ve ince buzla aynı yerde (altıgene giriş olayları) Akrobasi (DEX) kontrolü.
2. Başarısızsa en yakın uçurum altıgenine düşer: mevcut `fall` işlevi (tepkiler, hasar, Prone), yürüyüş biter. Derinlik `dusme.ft`.
   İtilerek düşenle aynı sonuç: uçurumun içinde kalır ve oradan çıkar.
3. **Tur kaydı:** aynı altıgen için turda yalnız ilk giriş (`traitTurns`, yeni olay biçimi gerekmez).
4. **Muaf:** uçan, süzülen, tırmanan, yer altında ya da yüzen. Binicide zarı binek atar. Zorla hareket ve ışınlanmada zar yok.
   Atlamada iniş altıgeni kenarsa: isteyerek giriş olduğundan zar atılır (onay sorusu 5).
5. **Çok altıgenli gövde:** Medium bile 3 altıgen. Öneri: adım başına **tek zar**, DC gövdenin kapladığı altıgenlerin **ortalama** zemin
   payından. Bir ayağı %60'lık altıgende olan Medium'un ortalaması %87'dir: DC 8. Ayaklarının çoğu sağlam zemindeki Huge hiç atmaz.
6. **Yol bulma** kenarı tehlikeli sayar: başka yol varsa oradan gider. Oyuncu kenara ancak bilerek girer.
7. **Dikkatli hareket** (isteğe bağlı): hareket düğmesinde anahtar; o yürüyüşte her altıgen iki kat hareket yer, zar avantajlı. Komuta
   isteğe bağlı alan; kayıt biçimi uyumlu.
8. **Önizleme kartı:** "Dar kenar: DC 12 Akrobasi, düşme %45, 30 ft (3d6)"; birden çok zar varsa sayısı ve toplam düşme olasılığı. Kenar
   altıgenleri tehlike katmanında işaretlenir.
9. **YZ:** durma riskine beklenen kayıp eklenir (düşme olasılığı × (ortalama hasar + Prone ve kaybedilen hareket)); kaçacak yol yoksa girer.
10. **Game Master anahtarı** `darKenar` (varsayılan açık), parametreler dört DC ve "dikkatli hareket". TR/EN metin.

### 4.4 Dikkat: zar sayısı

Zar her yeni altıgende atılırsa uzun kenar yürüyüşü neredeyse kesin düşüş olur. DC 8'de +2 bonuslu karakter zar başına %25 düşer:

| Kenarda adım | 1 | 3 | 5 | 10 (30 ft) |
|---|---|---|---|---|
| DC 8, +2 bonus | %25 | %58 | %76 | %94 |
| DC 12, +2 bonus | %45 | %83 | %95 | %99+ |
| DC 12, +7 bonus | %20 | %49 | %67 | %89 |

Altıgenler 5 ft'ten 3 ft'e indiği için aynı yol daha çok zar demek. Öneri: **bir yürüyüş komutunda tek zar**, yol üstündeki en yüksek DC ile; düşme yeri o altıgen.
Senin yazdığın "altıgen başına ilk giriş" de yapılabilir; seçim senin (soru 2).

### 4.5 Testler

Oran bantları ve DC; sınır %95; tur kaydı; muafiyetler; itme/ışınlanmada zar yok; gövde ortalaması; dikkatli hareket; düşme yeri ve hasar;
önizleme = gerçek sonuç; anahtar kapalı; sürüm 143 = kuralsız (uygulamada 144 ve altı; 143 boş, hiçbir savaşta kullanılmadı); 5 ft haritada hiç tetiklenmez; kayıt ve replay.

## 5. Riskler

| Risk | Önlem |
|---|---|
| **Eski kayıtlar (5 ft)** | Kayıtta `map.izgara` yok → v1 JSON, 5 ft. v1 dosyaları silinmez. Önce/sonra replay testi. (B3'teki "eski kayıt reddedilebilir" kararına gerek kalmaz.) |
| **Ayak izi 1/3/3/7/19/37** | §2.4 geçit testi. Başlangıç alanları gövdelere yetmeyebilir: yerleşim testi en kalabalık partiyle. Gargantuan 35×18 altında Huge'a kırpılır (Taht Salonu, Han İçi, Çöl, Orman, Volkan, Gemi 25–27×12): Volkan boss'u Huge ise sorun yok, yine de tek tek bakılır |
| **Sim imzaları** | 50'den çok regresyon ve duvar testinin altını ızgaraya bağlı. 142 ve altı v1 okuduğundan değişmez. Güncel sürümle koşan testlere "v1 ızgara" seçeneği sabitlenir; **altınlar yeniden yazılmaz**, v2 için ayrı küçük altın eklenir |
| **Denge** | Mesafe ft olarak aynı, ama koridor ve alan sayımı değişir. Ortak dört sim haritasından v2'si olan Çöl ve Orman; Kale ve Mağara'nın v2'si yok. Canavar verisine dokunulmaz, yalnız düşman listesi önerilir |
| **YZ süresi** | 3 ft fikstürde ölçülen: ortalama ×2,4–2,9; telefon bütçesini aşan karar %3 → %14. 52×28'de daha kötü olabilir. Pilotta ölçülür, geniş haritalar en sona |
| **Seviye yüksekliği** | v2 notlarında 1 seviye 5 ft yazdım; oyun 10 ft kullanıyor (uçurum −3 = 30 ft, itmedeki uçurumla aynı). Soru 4 |
| **Paket ve APK boyutu** | Ana parça 445 / 500 kB; harita verisi tembel parçada. Görsel eklentisi pilotta ölçülür; v1 görselleri eski kayıtlar için kalır, toplam büyür |
| **Çevrimiçi oda** | Katılımda sürüm eşitliği zaten zorunlu; ek iş yok |
| **Koordinatta sessiz kayıp** | Dönüştürücü tanımadığı alanda hata verir; derleme testi her harita için çalışır |

## 6. Kullanıcı kararları (2026-12-13; altı soru kapandı)

1. **Geçit:** ana yollar en az 2 altıgen genişlikte olur.
2. **Zar sayısı:** yürüyüş başına tek zar, yoldaki en yüksek DC ile.
3. **Yarıdan az zemin:** zemini %25–49 olan kapalı altıgenler dar kenar olarak açılır; %25'in altı kapalı kalır.
4. **Seviye:** 10 ft; motorun mevcut değeri, tek kaynak.
5. **Kapsam:** lavda ve teras kenarında Dar kenar yok; kenara atlayarak inişte zar atılır.
6. **Sıra:** pilot Dağ Köprü (Dar kenar dahil), sonra düz haritalar, en son eğik yerleşimler. Pilotta durulmaz; her biyom sonunda kısa rapor, birlesik'e rebase, biyom grubu başına ayrı PR (birleştirme kullanıcı onayıyla). Soru çıkarsa `DECISIONS.md`'ye yazılır, makul varsayılanla ilerlenir.
7. **Sürüm numaraları:** 143 boş, hiçbir savaşta kullanılmadı (Açık Deniz'e ayrılmıştı, iş ertelendi); 144 BECERI-SRD; 145 V2-HARITA-MEKANIK'in tamamı (v2 haritalar ve Dar kenar birlikte).
