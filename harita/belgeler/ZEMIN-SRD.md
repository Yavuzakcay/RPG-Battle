# Zemin, yüzey ve hava ↔ SRD 5.2.1 (Görev ZEMIN-SRD 225, ZEMIN-SRD-2 226)

Kaynak `docs/SRD_CC_v5.2.1.pdf`: "Difficult Terrain" (s. 181), "Environmental Effects" (s. 195). Karşılaştırma 224 kodu üzerinde yapıldı.
Durum: **aynı** = SRD ile aynı · **1–8** = görev maddesi, 225'te değişir · **ev** = SRD'de karşılığı olmayan ev kuralı, değişmez · **F1…** = görevde
olmayan yeni fark (aşağıda); F2, F3, F5, F6 ve F7 226'da düzeltildi, ötekiler kullanıcı kararıyla olduğu gibi kalır.

## SRD özeti

- **Zorlu arazi:** ft başına 1 ek ft; birikmez. Örnekleri: Tiny olmayan ya da dost olmayan yaratık, kendi boyuna göre ya da daha büyük mobilya,
  yoğun kar, buz, moloz, çalılık, incik ile bel arası sıvı, bir boy küçüğe göre dar açıklık, 20° ve üstü eğim.
- **Kaygan buz:** zorlu arazi; turda ilk giriş ya da turuna orada başlama: DEX DC 10, başarısızsa Prone.
- **Şiddetli rüzgâr:** silahla menzilli saldırıya dezavantaj, açık alevi söndürür, sisi dağıtır; uçan, turunun sonunda inmezse düşer. Çölde kum
  fırtınası doğurabilir: Bilgelik (Algı) dezavantajlı.
- **Yoğun yağış:** alan hafif örtülü, bütün Bilgelik (Algı) kontrolleri dezavantajlı; yoğun yağmur açık alevi söndürür.
- **İnce buz:** 10 ft kare başına 3d10 × 10 lb; aşılınca kırılır, altı buzlu su.
- **Aşırı sıcak:** her saat CON (DC 5, saat başına +1) ya da 1 Exhaustion; Medium ve Heavy zırh dezavantajlı; ateşe dirençli ya da bağışık geçer.
- **Aşırı soğuk:** her saat CON DC 10 ya da 1 Exhaustion; soğuğa dirençli ya da bağışık geçer.
- **Buzlu su:** CON değeri kadar dakika sonra her dakika CON DC 10. **Derin su** (100 ft) ve **yüksek irtifa**: yolculuk ölçeği.

## Zemin harfleri

| Harf | Ad | 224 | SRD | Durum |
|---|---|---|---|---|
| `.` | Açık zemin | normal; şiddetli karda zorlu | yoğun kar zorlu | aynı |
| `d` | Kum tepesi | normal, yarım siper | gevşek eğim zorlu | **2** |
| `D` (yeni) | Derin kum | yok | benzeri zorlu | **2** |
| `q` | Kar | zorlu | yoğun kar zorlu | aynı (haritalarda az işaretli: **3**) |
| `i` | Buz | normal; her girişte DEX DC 10, Prone ve hareket biter | zorlu; turda ilk giriş ve tur başı; yalnız Prone | **1** |
| `t`, `r` | Taşlık, kaya kümesi | zorlu | moloz | aynı |
| `g` | Çalılık, sazlık | zorlu | çalılık | aynı |
| `n` | Sığ su, çamur | zorlu | incik–bel arası sıvı | aynı |
| `w` | Derin su | zorlu, yüzme hızı olana normal | yüzme ft başına 1 ek ft | aynı |
| `b` | Derin batak | harf normal; ×2 yürüme `bog` kuralından | sıvı/çamur zorlu | F1 |
| `x` | Varil, sandık, masa | herkese zorlu | kendi boyuna göre ya da daha büyük mobilya | F2 |
| `k` | Alçak engel | zorlu | sayılmıyor ("benzeri") | aynı |
| `C` | Çukur | zorlu, 1d6 ve bir tur kayıp | düşme | ev |
| `h`, `z`, `H` | Yükselti | tırmanma maliyeti | tırmanma | aynı |
| `l`, `y`, rampa | Basamak, rampa | normal | 20° ve üstü eğim zorlu | F3 |
| `f` | Alev | giriş ve tur sonunda 1d6 ateş | Burning: tur başında 1d4 | ev (F4) |
| `~` | Lav | `lav.ts` (Görev BIYOM-BINEK) | SRD'de değer yok | ev |
| `p`, `o` | Tahta, kapı | normal | normal | aynı |
| `s` `a` `c` `v` `e` `m` `O` `#` `u` `R` | Engeller, uçurum | geçilmez | geçilmez | aynı |
| `j`, `Y` | Gizli tuzak, yürüyen merdiven | kendi kuralı | yok | ev |

## Yüzeyler ve büyü alanları

| Yüzey | 224 | SRD | Durum |
|---|---|---|---|
| Buz (`surface:ice`) | zorlu; turda ilk girişte DEX DC 10, Prone | tur başında da | **1** (tur başı) |
| Su | etkisiz | birikinti zorlu değil | aynı |
| Yağ, alev, yanan ağ | Oil ve Web metni; yağda kayma ev kuralı | aynı | aynı / ev |
| Kaygan, zehir bulutu, asit, buhar | Grease ve Stinking Cloud kuralıyla, ev kuralı | — | ev |
| Entangle, Web, Spike Growth, Grease, Sleet Storm, Ice Storm, Insect Plague, Black Tentacles, Earthquake, Blade Barrier | zorlu | zorlu | aynı |
| Plant Growth, Wall of Thorns | ft başına 4 ft | ft başına 4 ft | aynı |

## Hava ve iklim kuralları

| Kural | 224 | SRD | Durum |
|---|---|---|---|
| Rüzgâr şiddeti 2 (Tipi, Game Master) | yalnız rüzgâra karşı menzilli saldırı dezavantajlı, sis kısalır | her yönde silahlı menzilli; alev söner; sis dağılır; uçan iner ya da düşer | **4** |
| Fırtına havası | her menzilli saldırı (büyü dahil) dezavantajlı, uçuş iki kat, şimşek korkusu | yalnız silah; uçan iner ya da düşer | **4**; uçuş iki kat F5, şimşek ev |
| Yağmur havası | pasif Algı −5, etkin aramada −5 puan; alev tur başına yarı yarıya söner | Algı zarı dezavantajlı; alev söner | **5**; yavaş sönme F6 |
| Kar yağışı | görüş menzili, şiddetlide açık kar zorlu; Algı cezası yok | Algı dezavantajlı | **5** |
| Kum fırtınası | görüş menzili, uzak atış, rüzgâr yönüne menzil eki | Algı dezavantajlı | F7 |
| Sis | görüş menzili, uzak atış dezavantajlı | örtü (Lightly/Heavily Obscured) | ev |
| İnce buz | yalnız ağır zırhlı; DEX DC 10, 1d6 soğuk + Prone | ağırlık | **6**; buzlu su F8 |
| Sıcak | yalnız ağır zırhlı, gölgesiz; CON DC 12, 1d4 ateş | herkes; Medium ve Heavy dezavantajlı; dirençli geçer | **7**; zırhsızların zarı F9 |
| Dondurucu soğuk | savaş ölçeği, dirençli geçer | aynı | aynı |
| Klasik Dağ `cold` | barınaksız herkes, direnç sayılmaz | dirençli geçer | F10 (v1 harita) |
| Batıran çamur, sülük, zehirli gaz, köprü rüzgârı, çığ, sel | harita kuralı | yok | ev |

## Görevde olmayan yeni farklar (F2, F3, F5, F6, F7: 226'da düzeltildi; F1, F4, F8, F9, F10: kullanıcı kararıyla kalır)

- **F1 Derin batak:** `b` harfi `bog` kuralı kapalıyken normal zemin; SRD'ye göre yine zorlu olurdu. Bugün yalnız v1 Bataklık'ta var.
- **F2 Mobilya boyu:** masa, varil ve sandık her boydaki yaratığa zorlu; SRD'de Large bir yaratık insan boyu mobilyadan etkilenmez. **226:** yalnız kendi boyundaki ve daha küçük yaratığa zorlu (masa, yağ fıçısı ve `x` harfi Medium; sandık ve barut fıçısı Small).
- **F3 Eğim:** rampa ve basamak normal maliyetli; 20° ve üstü eğim SRD'de zorlu. **226:** 20° ve üstü rampa zorlu, basamak normal. Eğim ızgara verisinden (seviye farkı × 10 ft / rampanın boyu) hesaplanır. **Değişen v2 haritası yok:** 9 haritadaki 35 rampanın hepsi merdiven, basamak ya da sahanlık (Kale Taht Salonu 12, Kale Esas altıgen 6, Kale Esas kare 5, Malek Yeşim 5, Taverna 3, Malek Kara, Saray Avlusu, Kale İç Avlu ve Demirci-Tapınak 1'er).
- **F4 Alev zemini:** 1d6, giriş ve tur sonunda; SRD Burning 1d4 ve tur başında.
- **F5 Fırtınada uçuş iki kat hareket:** SRD'de yok. **226:** kalktı.
- **F6 Yağmurda alev:** Yağmur havası alev yüzeyinin yarısını söndürür, harita meşalesi ve mangal hiç sönmez; SRD'de yoğun yağmur açık alevi söndürür. **226:** alev yüzeyinin hepsi, mangal ve kazan yeni tur başında söner; tavan altı, çadır yangını ve alev zemini hariç.
- **F7 Kum fırtınasında Algı:** SRD'de dezavantajlı; oyunda yalnız görüş menzili ve gizlenme avantajı var. Rüzgâr yönüne menzil eki SRD'de yok. **226:** Algı zarı dezavantajlı, pasif −5; yağış ve örtüyle birikmez, yurdu çöl olan muaf değil.
- **F8 Buzlu su:** kırılan buzda 1d6 soğuk ve bir tur Restrained; SRD'de dakikalar sonra Exhaustion.
- **F9 Sıcakta zırhsızlar:** SRD'de herkes zar atar, oyunda hafif zırhlı ve zırhsız atmaz (savaş ölçeği korunuyor).
- **F10 Klasik Dağ soğuğu:** soğuğa dirençli olan da zar atar; yalnız eski (v1) harita.

## Harita işaretleri (aşama 3)

Kaynak `harita/<bolge>/izgara/<ad>.json` `zemin` poligonları; 224 ve altı savaşlar ve kayıtlar dondurulmuş `<ad>.s224.harita.json`'ı açar. Yalnız düz zemin (`.`) değişti, başlangıç bölgeleri ve nesneler aynı. Oran: bütün zorlu zemin (kaya, taşlık, çalılık, buz, sığ su dahil) ÷ yürünebilir alan; derin su ve yarık sayılmaz. Gizli klasik Çöl (`col`) ve Yeraltı Nehri işaretlenmedi.

| Harita | Derin kar `q` | Kum tepesi `d` | Derin kum `D` | Zorlu alan |
|---|---|---|---|---|
| Açık Buzul (`buzul-acik`) | 66 | – | – | %32 |
| Karlı Kamp (`buzul-kamp`) | 13 | – | – | %33 |
| Buzul Kayalıkları (`buzul-kayalik`) | 17 | – | – | %33 |
| Buz Tapınağı (`buzul-tapinak`) | 71 | – | – | %26 |
| Ejder Mezarı (`col-ejder-mezari`) | – | 14 | 63 | %21 |
| Gemi Enkazı (`col-gemi-enkazi`) | – | 9 | 51 | %23 |
| Kanyon Nehri (`col-kanyon-nehri`) | – | – | 23 | %32 |
| Sütun Harabesi (`col-sutun-harabesi`) | – | 41 | 28 | %28 |
| Vaha (`col-vaha`) | – | – | 22 | %33 |
