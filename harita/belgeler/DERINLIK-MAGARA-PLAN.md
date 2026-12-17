# Büyük Mağara (Derinlikler, açık harita) planı

Durum: **uygulandı** (Görev BUYUK-MAGARA, 2026-12-17; DECISIONS.md). Farklar: havuz tamamen derin su `w` (sığ su `n` mağarada da kazılabilir); yarıkta 7 hücrelik taş geçit (kullanıcı kararı) kuzeydoğu yarısında, güneybatı ucu 3 altıgen `u`; senaryo `buyuk-magara` 1/3/5 listeleri `magara`'nın kopyası, `magara`'nın 15. seviye listesi kaldırıldı (5. seviye listesine düşer); §6.5 ölçüm yapılmadı (ayrı oturum).

## 1. Neden

- Derinlikler'in v2 haritalarında Gargantuan'ın rahat dolaşacağı açık alan yok (Lav Salonu 35×18 sınırda ve köprülerle bölünmüş;
  Maden Ocağı ve Mantar Mağarası koridorlu, Serüven bağları orada; Kriptalar bulmaca/labirent).
- Yeraltının tek Gargantuan canavarı Purple Worm (CR 15) bugün yalnız klasik Mağara'nın (`magara`, v1 15×7) 15. seviye listesinde;
  klasik haritada gövdesi Huge'a kırpılıyor.

## 2. Hedef

Yeni v2 harita **Büyük Mağara** (EN *Great Cavern*), düz **açık** harita (yuva değil). Kimlik **`derinlikler-buyuk-magara`**, bölge
`derinlikler` (seçicide alt bölge Yeraltı). v1'i yok; Ejder Mezarı gibi `derleYeni`.

- **Görsel:** 2:1, tek; ölçüm kullanıcının gönderdiği 2000×1000 kopyadan.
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
- **G çapası (Purple Worm):** sütun **17**, satır **12** (1 tabanlı). Gövde: sütun 14–20, satır 9–15.

Bölgeler (1 tabanlı; yaklaşık, derlemede poligonla kesinleşir):

| Öğe | Görsel (2000×1000 px) | Izgara | Zemin |
|---|---|---|---|
| Taş zemin (oynanır) | 330–1720, 260–860 + güney tünel 880–1130, 830–1000 | 7–36, 6–21 | düz (taş, kazılmaz) |
| Kuzeybatı geçidi | 30–330, 40–260 | 1–7, 1–6 | düz (dar) |
| Yeraltı havuzu, sığ kıyı | 70–540, 690–910 | 2–11, 15–19 | sığ su `w` |
| Yeraltı havuzu, derin orta | 130–420, 720–860 | 3–9, 16–18 | derin su (mevcut kural `deepWaterLimit`) |
| Yarık (derin, mavi ışıklı çatlak) | 1230–1340, 470–600 | 26–28, 10–13 | uçurum `u` (geçilmez) |
| İnce zemin çatlakları | — | — | düz (yalnız görsel) |
| Sarkıt/dikitler | görselden | — | engel (yalnız taban) |
| Kaya parçaları (büyük) | görselden | — | yarı engel |
| Mantarlar | — | — | süs |
| Mağara duvarı, karanlık kütle | — | — | harita dışı (maske) |

- **Yarık uçlarında yol (onaylı kural):** görseldeki gerçek yarık kısa (≈ 3×4 hücre); çevresindeki ince çatlaklar düz zemin. Yarık
  haritayı bölmez: küçük yaratıklar iki yanından geçer. ⚠ **Ölçüm:** yarığın kuzeyinde duvara kadar ≈ 3–4 satır, güneyinde ≈ 4 satır
  var; **7 hücrelik Gargantuan yolu yok**. Sonuç: Purple Worm yarığın doğusundaki girintiye (≈ 8×9 hücre) giremez; ana alanda
  (batı) ve güney tünel ağzına dek dolaşır. 41×21'den büyük adaylarda da (52×26'da ≈ 5 satır) 7'ye çıkmıyor. Kabul edilmezse seçenek:
  yarığı daha da kısa çizmek değil (görselde yarık o), ızgarayı 7 hücrelik yol çıkacak kadar büyütmek (≈ 60×30); öneri değil, bilgi.
- **Başlangıç bölgeleri:** parti güney tünel ağzı (sütun 18–24, satır 17–21); düşman batı-orta açık alan, G çapası içinde. Gövdenin
  alt kenarı (satır 15) ile parti bölgesi (satır 17) arası 1 satır (3 ft altıgende ≈ 6 ft); Purple Worm ilk turda erişir.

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
| `assets-ham/harita-v2/derinlikler/derinlikler-buyuk-magara.png` | kullanıcı | ham görsel (depo dışı; jpg ise `.jpg`, bildir) |
| `harita/derinlikler/izgara/derinlikler-buyuk-magara.json` | ben | ızgara + `harita` bloğu; `gorseller[0]` `varyant: karanlik`, `dosya` yukarıdaki yol, `boyut` ham piksel |
| `harita/derinlikler/izgara/derinlikler-buyuk-magara.harita.json` | ben (`npm run v2-derle -- derinlikler-buyuk-magara`) | derlenmiş harita |
| `public/maps/derinlikler/derinlikler-buyuk-magara-v2.webp` | kullanıcı (`npm run v2-derle -- derinlikler-buyuk-magara --gorsel`) | oyun görseli |

Ham görselin pikseli 2000×1000'den farklıysa bildirilsin.

## 6. Uygulama adımları (onaydan sonra)

1. Izgara dosyası (§3 tablo; `tavanFt: 60`; `name` "Büyük Mağara", `nameEn` "Great Cavern"; Derinlikler ortamı; `durum: onayli`),
   derleme.
2. Bölge listesi ve görünen adlar TR/EN.
3. Senaryo `buyuk-magara`, ortam listeleri.
4. Testler: Purple Worm 37 hücre kırpmasız kurulur ve G çapası açık alanda; parti ile Purple Worm karşılıklı yürür; yarığın iki yakası
   Medium için bağlı; tavan uçuş üst sınırını (tavan − boy) doğru verir; havuzda derin su kuralı işler; Purple Worm burada kazamaz;
   `check:harita`.
5. 100 tohum ölçüm; sonuç kullanıcıya, düzeltme yok.

## 7. Sürüm ve Serüven

- Yeni harita, v1'i yok: **kural sürümü ve kayıt sürümü değişmez** (Ejder Mezarı ile aynı). Var olan Derinlikler haritaları değişmez.
- Serüven düğümüne **bağlanmaz**; Serüven aşamasında.
