# Büyük Mağara (Derinlikler, açık harita) planı

Durum: **plan, kod yok** (2026-12-17, kullanıcı yanıtları ve görselle güncellendi). Uygulama kullanıcı onayından sonra ayrı PR'da.

## 1. Neden

- Derinlikler'in v2 haritalarında Gargantuan'ın rahat dolaşacağı açık alan yok (Lav Salonu 35×18 sınırda ve köprülerle bölünmüş;
  Maden Ocağı ve Mantar Mağarası koridorlu, Serüven bağları orada; Kriptalar bulmaca/labirent).
- Yeraltının tek Gargantuan canavarı Purple Worm (CR 15) bugün yalnız klasik Mağara'nın (`magara`, v1 15×7) 15. seviye listesinde;
  klasik haritada gövdesi Huge'a kırpılıyor.

## 2. Hedef

Yeni v2 harita **Büyük Mağara** (EN *Great Cavern*), düz **açık** harita (yuva değil). Kimlik **`derinlikler-buyuk-magara`**, bölge
`derinlikler` (seçicide alt bölge Yeraltı). v1'i yok; Ejder Mezarı gibi `derleYeni`.

- **Görsel:** 2:1, tek. Ölçüm kullanıcının gönderdiği 2000×1000 kopyadan; ham görselin pikseli farklı (oran 2:1 sabit), ızgara
  koordinatları 2000×1000 referansında yazılır, derleme ölçekler (§5).
- **Varyant:** tek `karanlik`. Işıklar: görseldeki parlayan mantarlar **süs** (kullanıcı kararı), ışık kaynağı yazılmaz; karanlık
  görüş ve loş ışık mevcut kurallarla.
- **Tavan 60 ft** (`tavanFt`, onaylı). Uçuş üst sınırı tavan − boy: Gargantuan 40 ft, Huge 45 ft, Medium 55 ft.
- **Kazma yok** (kullanıcı kararı): zemin taş kalır. Mağara ortamında `.` taş döşeme (`data/dikey.json` `kazma.kayaOrtam`), Purple
  Worm kazamaz; görsel değişmez.
- **Lav yok. Yeni mekanik yok.**

## 3. Izgara: **41×21 (861 hücre)**

Kural: ortadaki açık alanın çapı en az 10 hücre, Gargantuan (37 hücre) rahat sığar, 2:1 orana uyan en küçük ızgara.

- **Ölçüm:** 41×21'de hücre ≈ 48,8 × 47,6 px. Taş zemin yatayda ≈ 330–1720 px, dikeyde ≈ 260–860 px; yarığın batısındaki kuru alan
  ≈ 450–1150 × 300–850 px (≈ 14 × 11 hücre). 10 hücre çaplı daire ve Purple Worm gövdesi tamamen bu alanda; havuza, yarığa ve
  duvara değmiyor. Daha büyük aday gerekmiyor.
- **G çapası (Purple Worm):** sütun **15**, satır **10** (1 tabanlı), yarığın batısında, açık alanın kuzey yarısı. Gövde: sütun 12–18,
  satır 7–13. Kuzeydeki mantar ve dikit dipleri süs/taban; en üst gövde hücresi (15, 7) dikitlere değmiyor (derlemede testle).

Bölgeler (1 tabanlı; yaklaşık, derlemede poligonla kesinleşir):

| Öğe | Görsel (2000×1000 px) | Izgara | Zemin |
|---|---|---|---|
| Taş zemin (oynanır) | 330–1720, 260–860 + güney tünel 880–1130, 830–1000 | 7–36, 6–21 | düz (taş, kazılmaz) |
| Kuzeybatı geçidi | 30–330, 40–260 | 1–7, 1–6 | düz (dar) |
| Yeraltı havuzu, sığ kıyı | 70–540, 690–910 | 2–11, 15–19 | sığ su `w` |
| Yeraltı havuzu, derin orta | 130–420, 720–860 | 3–9, 16–18 | derin su (mevcut kural `deepWaterLimit`) |
| Yarık (görünen çatlak çizgisi) | 1140–1430, 465–610 (çapraz) | 7 hücre: (24,13) (25,13) (26,12) (27,12) (28,11) (29,11) (30,10) | §3a |
| İnce zemin çatlakları | — | — | düz (yalnız görsel) |
| Sarkıt/dikitler | görselden | — | engel (yalnız taban) |
| Kaya parçaları (büyük) | görselden | — | yarı engel |
| Mantarlar | — | — | süs |
| Mağara duvarı, karanlık kütle | — | — | harita dışı (maske) |

- **Başlangıç bölgeleri:** parti **güney tünel ağzı** (sütun 19–23, satır 19–21; tünelin içi, 15 hücre). Düşman batı-orta açık alan,
  G çapası içinde. Purple Worm gövdesinin en yakın hücresi ile parti bölgesinin en yakın hücresi arası **8 hücre** (≈ 24 ft; altıgen
  uzaklığı, hesaplandı). Gövde ile parti arasında yarık ya da su yok.

### 3a. Yarık ve taş köprü (kullanıcı kararı: görsele ve yarığa dokunma)

- Görseldeki yarık 41×21 ızgarada **7 hücrelik çapraz bir çizgi** (güneybatı (24,13) → kuzeydoğu (30,10)); en derin, mavi ışıklı kısmı
  (26,12)–(28,11). Çevresindeki ince çatlaklar düz zemin.
- **Ölçüm (görselden çıkarılmış kaba zemin maskesi + Gargantuan gövdesiyle yol araması, 37 hücre):** yarık çizgisi Purple Worm'un
  batıdan doğu girintiye gidişine aşağı yukarı **paralel**; kuzeyinde ve güneyinde ≈ 5'er satır taş var, 7'lik gövde yarığı
  çiğnemeden geçemez. Denenenler:
  - yarığın tamamı `u`: doğu girintiye ulaşılamaz;
  - ortadan köprü, iki uç `u` (3 ya da 5 hücre köprü): ulaşılamaz (kuzeydoğu uç (29,11)/(30,10) kalırsa yol kapanıyor);
  - **güneybatıdaki 3 hücre `u`, kuzeydoğudaki 4 hücre taş: ulaşılır** (doğu girintide 13 uygun gövde merkezi).
- **Plan:** `u` = (24,13), (25,13), (26,12); **taş köprü** = (27,12), (28,11), (29,11), (30,10) normal taş zemin (`.`). Görsel değişmez;
  ⚠ köprünün iki hücresi (27,12), (28,11) görselde yarığın derin, mavi ışıklı kısmının üstünde (mekanikte taş, görselde çatlak). Köprünün sağladığı geçit Purple Worm gövdesi için 7 hücre geniş (doğrulama
  aşağıda); "köprü ortada" isteğinden fark: yarığın orta-kuzeydoğu yarısı köprü, çünkü kuzeydoğu uç yolu kapatıyor. Kesin hücreler
  gerçek maskeyle (derlemede) ve testle; kaba maskeden farklı çıkarsa en az hücreyi taş yapan seçenek kullanıcıya sorulur.
- ⚠ Kaba maske görsel parlaklığından; duvar gölgeleri yer yer duvar sayılmış olabilir. Sonuç derlemede kesinleşir.

## 4. Bağlanacak satırlar (kullanıcı kararı)

| Satır | Bugün | Plan |
|---|---|---|
| Purple Worm (Gargantuan) | klasik Mağara 15. seviye listesi (15×7, Huge'a kırpılı) | **Büyük Mağara** |
| Game Master seçicisi | — | Derinlikler (alt bölge Yeraltı) |
| Yetişkin Kızıl (`adult-red-dragon`) | Lav Salonu | **Değişmez** |

- **Yeni senaryo `buyuk-magara`** (onaylı): Purple Worm 1, Behir 2, Aboleth 1, Stone Golem 1 (15. seviye; klasik `magara` senaryosu
  olduğu gibi kalır). Aboleth havuzla anlamlı.
- Purple Worm boss kilidi satırı değil; ölçüm `npm run sim:tek -- 100 buyuk-magara --seviye 15`, sonuç `DENGE.md`; düzeltme yok.
- `data/monster-ortamlari.json`: Purple Worm, Behir, Aboleth, Stone Golem ortamına `derinlikler-buyuk-magara`.

## 5. Dosyalar (Plan B: görselli derleme kullanıcıda)

| Dosya | Kim | Not |
|---|---|---|
| `assets-ham/harita-v2/derinlikler/derinlikler-buyuk-magara` (`.jpg`, `.jpeg`, `.png` ya da `.webp`) | kullanıcı | ham görsel (depo dışı), oran 2:1, boyut serbest |
| `harita/derinlikler/izgara/derinlikler-buyuk-magara.json` | ben | ızgara + `harita` bloğu; `gorseller[0]` `varyant: karanlik`, `dosya` uzantısız `derinlikler/derinlikler-buyuk-magara`, `boyut` [2000, 1000] referansı |
| `harita/derinlikler/izgara/derinlikler-buyuk-magara.harita.json` | ben (`npm run v2-derle -- derinlikler-buyuk-magara`) | derlenmiş harita |
| `public/maps/derinlikler/derinlikler-buyuk-magara-v2.webp` | kullanıcı (`npm run v2-derle -- derinlikler-buyuk-magara --gorsel`) | oyun görseli |

**Derleme betiği değişikliği (uygulama PR'ında, küçük):** `scripts/lib/v2-gorsel.ts` `gorselYaz`:
- `dosya` uzantısızsa sırayla `.jpg`, `.jpeg`, `.png`, `.webp` aranır (ilk bulunan; yoksa hata).
- Ham görselin boyutu `boyut`tan farklı ama oranı aynıysa (≤ %0,5 fark) ızgara köşeleri ve poligonlar ham boyuta ölçeklenir; oran
  farklıysa bugünkü gibi hata. Mevcut haritalarda `dosya` uzantılı ve boyut birebir, davranış değişmez (test).

## 6. Uygulama adımları (onaydan sonra)

1. Izgara dosyası (§3 tablo, §3a yarık/köprü; `tavanFt: 60`; `name` "Büyük Mağara", `nameEn` "Great Cavern"; Derinlikler ortamı; `durum: onayli`),
   derleme.
2. Bölge listesi ve görünen adlar TR/EN.
3. Senaryo `buyuk-magara`, ortam listeleri.
4. Testler (doğrulama maddeleri):
   - Purple Worm 37 hücre kırpmasız kurulur, G çapası (15, 10) açık alanda; parti bölgesine en yakın uzaklık ≥ 8 hücre.
   - **Purple Worm yarığın iki yakasına ve doğu girintiye geçebilir:** gövdesiyle yürüme yolu G çapasından yarığın kuzeyine, güneyine
     ve doğu girintiye (sütun ≥ 31) var (köprü üzerinden).
   - **Medium yaratık yarığa düşebilir:** kalan `u` hücrelerine bitişik taştan itilen ya da `jump_down` ile inen Medium düşer
     (mevcut düşme kuralı, derinlik harita verisinde); Medium yürüyüşle `u`'ya girmez.
   - Parti ile Purple Worm karşılıklı yürür; tavan uçuş üst sınırını (tavan − boy) doğru verir; havuzda derin su kuralı işler; Purple Worm burada kazamaz;
   `check:harita`.
5. 100 tohum ölçüm; sonuç kullanıcıya, düzeltme yok.

## 7. Sürüm ve Serüven

- Yeni harita, v1'i yok: **kural sürümü ve kayıt sürümü değişmez** (Ejder Mezarı ile aynı). Var olan Derinlikler haritaları değişmez.
- Serüven düğümüne **bağlanmaz**; Serüven aşamasında.
