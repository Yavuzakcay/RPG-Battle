# YUZEY-HEX-PLAN: altıgeni tam dolduran yüzey kaplamaları

Durum: **Aşama 1 ve 2 uygulandı** (YUZEY-HEX-1, YUZEY-HEX-2, 2026-11-29; kararlar ve ölçüm DECISIONS.md; Aşama 2 gres ve ağ dokularını da kapsadı, özel geçiş yalnız su↔buz). Kararlar: B + işaretler A, gazlar ayrı üst katman, lav yüzey değil, su ↔ harita suyu birleşmez (Aşama 3), alev 3 kare, özel geçişler su↔buz / yağ↔alev / su↔alev, warning karosu 128×111. Oyun kodu ve verisi değişmedi. Önizleme: `harita/belgeler/yuzey-onizleme.html` (tarayıcıda doğrudan açılır), ekran görüntüsü `docs/yuzey-hex/yuzey-onizleme.png`.

**Kısa sonuç:** Önerilen yol **B** (dünya koordinatlı kesintisiz doku, aynı türdeki komşular tek yüzey, kenar çizgisi yalnız dış sınırda, tür sınırında prosedürel maske). İşaretler (warning) **A** tarzında (çerçeveli karo, sert sınır) çizilir. Gazlar organik kalır ve ayrı bir üst katmana taşınır. Üretilecek görsel: zemin için **15**, büyü zeminleriyle birlikte **20**.

---

## 1. Envanter

### 1a. Yüzey katmanı (`SurfaceLayer`, eşleme `data/sprite-esleme.json` `zones`, görünüm `data/yuzey-gorunum.json`)

| Tür (`tur`) | Eşlenen kimlikler | Sprite (varyant) | Boyut | Şekil | Grup |
|---|---|---|---|---|---|
| su | `surface:water` | yuzey-su-1..3 (3; 3. ağırlık 0,3) | 128×83–119 | organik yama, %24–35 boş | **zemin** |
| buz | `surface:ice` | yuzey-buz-1..3 (3) | 128×120–126 | organik yama, %21–26 boş | **zemin** |
| yağ | `surface:oil` | yuzey-yag-1..3 (3) | 125–128×72–128 | organik yama | **zemin** |
| gres | `spells:grease`, `surface:slick` | yuzey-gres-1 (eşlemede 3; **2 ve 3 dosyası yok**) | 128×83 | organik yama | **zemin** |
| alev | `surface:fire`, `surface:burningWeb` | yuzey-alev-1..3 (kare döngüsü) | 128×83 | organik yama, %54–60 boş | **zemin** (animasyonlu) |
| ağ | `spells:web` | yuzey-ag-1..2 (2) | 128×83/127 | yarı saydam ağ | zemin (yarı saydam doku) |
| zehir | `surface:poison`, `spells:stinking-cloud` | yuzey-zehir-1..2 | 128×120–126 | bulut | **organik kalır** (gaz) |
| buhar | `surface:steam` | yuzey-buhar-1..2 | 128×68, 79×128 | bulut / parçacık | **organik kalır** (gaz) |
| sis | `spells:fog-cloud` | yuzey-sis-1..3 | 128×88–121 | bulut | **organik kalır** (gaz) |
| (patlama) | `effects.patlama` | yuzey-patlama | 128×112 | tek seferlik | kapsam dışı |
| warning | `surface:warning` (`data/yuzeyler.json`) | **eşleme ve dosya yok** (yer tutucu çizilir); `yuzey-warning-1` depoda yok | — | — | **işaret** (A tarzı) |

### 1b. Büyü zemin dokuları (`FxLayer` `groundFx`, `data/efekt-baglama.json` `zemin`; `public/efekt/`, 4 karelik şeritler, 192–352 px kare)

- **Zemin grubuna girer (altıgen dolduran kesintisiz doku olur):** entangle (zemin-diken), spike-growth (zemin-dikenli), plant-growth (zemin-bitki), black-tentacles (zemin-dokunac), sleet-storm (zemin-sulu-kar), earthquake (zemin-deprem-yarigi; zaten altıgen başına döşeme `TiledPatch`). grease (zemin-yag) yüzey katmanıyla **çifte eşlenmiş** görünüyor, doğrulanmalı.
- **Organik/ışık kalır:** silence, daylight, darkness, faithful-hound, control-water (girdap), guardian-of-faith, moonbeam, conjure-celestial, storm-of-vengeance, incendiary-cloud (duman-kor), cloudkill (zemin-spor), insect-plague (sürü), delayed-blast-fireball (zemin-lav: boncuk işareti, lav zemini değil). Auralar ve duvarlar da kapsam dışı.
- **Harita suyu:** `WaterLayer` (`su-dalga`, `su-havuz`, 1280×235, opak, kesintisiz; `karoEn` 3). Bu dokular B yönteminde **olduğu gibi kullanılabilir**.
- **Lav:** yüzey değil. Lav, harita görselinde çizili bir zemin harfi. `lava_warning` yalnız olay. Lav↔su ve lav↔buz geçişleri ancak lav bir kaplama olursa gerekir (soru 3).

## 2. Bugünkü çizim (KQ5 YZ1, 2026-12-06; CLAUDE.md'deki K16A anlatımı eskidi)

- `SurfaceLayer` (`src/ui/SpriteZone.tsx`): her alan kendi altıgenlerinin birleşimine `<clipPath>` ile kırpılır, taşma yok. K16A'daki tuval, bulanık hale ve %40–80 büyük yamalar kalktı.
- Her alanın çizimi: yarı saydam düz dolgu (`dolguOpak` 0,3–0,72), mevcut organik sprite'lar altıgen başına `<image>` olarak (ölçek 1,5, hash'ten dönüş ve ayna) **yalnız doku** olarak düşük opaklıkta (`dokuOpak` 0,3–0,4), üstte kenar çizgisi (`outerEdgePath`).
- **Altıgen başına tek tür:** `surfaceOwners` + `oncelik` (alev > patlama > yağ > gres > buz > su > zehir > buhar > sis > ağ). Gaz ile zemin aynı listede olduğu için zehirli bir su altıgeninde yalnız su çizilir (sorun).
- **Komşuya göre kenar:** aynı alandaki komşu: çizgi yok. Başka bir alan **ya da başka tür**: çizgi var (iki ayrı alan arasında, örneğin su↔buz, çift çizgi). Boş zemin: çizgi var. Geçiş yok.
- Animasyon: CSS, adımlı (`TICK_MS` 1/6 sn). Dolguda nabız ya da titreme, dokuda kayma/parlama.
- **Kalan sorun:** dokular organik yama olduğu için altıgen içinde benekli görünür, kesintisiz değildir. Türler arasında sert çizgi var. Dolgu yarı saydam (önizlemede kip 2).

## 3. Seçenekler

| | **A: çerçeveli döşeme** | **B: kesintisiz doku** (öneri) |
|---|---|---|
| Görünüm | Her altıgen bevelli bir karo. Aynı tür komşular da ayrı parça (masa oyunu). | Aynı tür tek yüzey. Kenar çizgisi yalnız dış sınırda. Tür sınırında yumuşak karışım. |
| Yeni sprite | Tür başına 3 altıgen karo (128×112, altıgen maskeli, bevel çizimde). Zemin: 6 tür × 3 + warning 2 = **20**. | Tür başına 1 kesintisiz kare doku (256×256, opak, dünya koordinatında döşenir; Wang karo gerekmez). Alev 3 kare. Toplam **7**; su `su-havuz`/`su-dalga`'dan yeniden kullanılır. |
| Üretim hattı | `sprite-ice` sayfa kipi + altıgen maske kesimi (NESNE-SPRITE'ın kipi uyar). | `sprite-ice --doku` kipi (yeni): kare kırpma, kesintisizlik ölçümü (sol↔sağ ve üst↔alt kenar farkı), 256 px, en yakın komşu. Gemini isteminde "seamless tileable". |
| Çizici değişikliği | Küçük. `TiledPatch` benzeri altıgen başına `<image>` + `clipPath`. Geçiş gerekmez (bevel ayırır). | Orta. Tür başına bir `<pattern patternUnits="userSpaceOnUse">`, alan başına tek dolgu. Tür sınırında statik maske. Gaz için ayrı katman. |
| Telefon başarımı | Bugünkü kadar: görünen altıgen başına bir `<image>`. | **Daha iyi:** alan başına 1–3 öğe (bugün altıgen başına 1–2 `<image>`). Maske yalnız tür sınırı olan alanda ve **statik** olmalı (K16A ölçümü: her tıkta yeniden hesaplanan maske kare süresini ≈2,4 katına çıkarıyordu). Yedek: alan değişince tuvale bir kez çizip bitmap'i göstermek. |
| Mevcut sprite'lar | Doku kaynağı olarak kırpılabilir, ancak karo gibi durmaz. | Geçici olarak desen içinde kullanılabilir (önizleme kip 4 böyle yapıyor). Kalıcı çözüm için yeni doku gerekir. |
| Uygun olduğu yer | İşaret ve uyarı (warning, ileride gizli tuzak gösterimi) | Sıvı, katı ve doğal örtü |

## 3b. Geçişler (komşuluk çiftleri)

Zemin grubunda 8 tür var: su, buz, yağ, gres, alev (yanan ağ dahil), ağ, warning ve harita suyu. Bunlardan **28** sırasız çift çıkar. Kaynaklar: `data/yuzey-etkilesimleri.json` (K55, 35 satır), `data/yuzey-etkilesim.json` (18b, 29 satır), `data/yuzeyler.json` `waterTiles`/`freezeTiles`.

İşaretler: ✓ oyunda olur (tepkime kısmi alan bırakır). ◦ olabilir ama seyrek (iki ayrı büyü yan yana). ✗ olmaz.

| Çift | Oyunda | Neden | Sınıf |
|---|---|---|---|
| su ↔ buz | ✓✓ | coldWater/fireIce yalnız değen altıgeni çevirir | **özel çizim 1** (buz kenarı, çatlak raf) |
| buz ↔ harita suyu | ✓✓ | coldTile nehri (`n`) dondurur | özel çizim 1 yeniden |
| yağ ↔ alev | ✓✓ | oilSpread, kısmi tutuşma | **özel çizim 2** (yanma cephesi, kor) |
| gres ↔ alev | ✓ | fireGrease, oilSpread | özel çizim 2 yeniden |
| su ↔ alev | ✓ | waterFire/douse değen altıgende | **özel çizim 3** (buhar/tıslama kenarı) |
| harita suyu ↔ alev | ✗ (kıyıda ◦) | suda alev yüzeyi oluşmaz | özel çizim 3 yeniden |
| alev ↔ ağ | ✓✓ | yanan ağ ↔ ağ (agYak) | maske |
| su ↔ yağ / su ↔ gres / su ↔ ağ | ✓ | waterOil (değişmez), waterGrease, waterWeb | maske |
| su ↔ harita suyu | ✓ | `waterTiles` n, w | maske (ideali aynı doku, birleşik; soru 4) |
| yağ ↔ harita suyu | ✓ | waterDecay | maske |
| buz ↔ alev | ✓ seyrek | fireIce arada su bırakır | maske |
| yağ↔gres, yağ↔buz, gres↔buz, yağ↔ağ, gres↔ağ, buz↔ağ, gres↔harita suyu, ağ↔harita suyu | ◦ (8) | iki ayrı alan yan yana | maske |
| warning ↔ her tür (7) | ◦ | çığ şeridi Buzul/Dağ'da | **sert sınır**, maske yok (işaret karışmaz) |

**Sayım:** 12 ✓, 15 ◦, 1 ✗. Özel çizim gereken çift **6**. Bunlar **3 çizimle** karşılanır. Maskeyle yetinen **15**. Sert sınırla yetinen **7** (warning).

**(a) Çift başına kenar şeridi:** Her çift için ortak kenarın ortasına oturan bir şerit çizilir. Şerit 6 yöne döndürülür; ters yönde 180° döner, bu yüzden çiftin sırası önemli değildir. Birden çok farklı komşu varsa her kenar ayrı bindirilir. Köşelerde şeridin uçları radyal sönümle biter. Gerçek 12 çift için 12 şerit, olası bütün çiftler için 21 şerit gerekir (warning hariç). Her şeride 2 varyant verilirse sayı 24–42 olur. Pahalı ve yeni bir tür eklendikçe çift sayısı karesel büyür.

**(b) Prosedürel maske + özel çiftler:** Her altıgen kendi dokusunu çizer. Tür sınırında komşu türün dokusu yarım altıgen genişliğinde, gürültülü bir kenar maskesiyle içeri söner.
- Maske: tek bir kenar gradyanı, 6 dönüş ve 3 gürültü varyantıyla. Kodda üretilebilir (0 dosya) ya da 3 adet 256 px PNG olarak.
- Köşeler: bulanıklık köşe bindirmesini kendiliğinden yumuşatır.
- Maliyet: SVG maske statik tutulur ya da alan değişince tuvale bir kez çizilir. Animasyon maskenin dışındaki bir kardeş katmanda yapılır. Telefonda kare başına ek maliyet yok.
- Özel çiftler: yalnız 3 çizim, her biri 2 varyant = 6 şerit (128×64, kenar ortasına oturur, (a)'daki gibi döndürülür).
- **Öneri: (b).**

| Üretilecek (öneri B + b) | Adet | Not |
|---|---|---|
| Kesintisiz zemin dokusu (buz, yağ, gres, ağ) | 4 | 256×256 |
| Alev dokusu | 3 | kare döngüsü |
| Su | 0 | `su-havuz`/`su-dalga` yeniden kullanılır (yeni istenirse 1) |
| Kenar maskesi | 0 (ya da 3) | kodda üretilir |
| Özel geçiş şeridi | 6 | su↔buz, yağ↔alev, su↔alev × 2 |
| warning karosu (A) | 2 | kullanıcının `yuzey-warning-1`'i + 1 varyant |
| **Zemin toplamı** | **15** | |
| Büyü zemin dokusu (aşama 3) | 5 | entangle, spike-growth, plant-growth, black-tentacles, sleet-storm |
| **Genel toplam** | **20** | A seçilirse: zemin 20, büyü zeminleriyle 35 (karo × 3) |

## 4. Önizleme

`yuzey-onizleme.html` 7×5 alanda (çevresinde bir sıra boş zemin, Dağ Karakolu görseli üstünde) su, yağ, buz, lav ve warning'i dört kipte gösterir:

1. Eski K16A organik yama
2. Bugünkü YZ1 kırpma
3. A: çerçeveli karo
4. B: dünya koordinatlı desen + yumuşak tür geçişi + yalnız dış çizgi

Notlar:
- B'de mevcut organik sprite'lar geçici desen olarak kullanıldı. Benekli görünmesi yeni kesintisiz dokuyla kalkar.
- Lav için `efekt-zemin-lav`'ın 1. karesi kullanıldı.
- warning yer tutucu bir şerit desenidir.

Görüntü: `docs/yuzey-hex/yuzey-onizleme.png`.

## 5. Yol haritası

1. **Aşama 1 (kod, yalnız görünüm, kural sürümü değişmez):**
   - `SurfaceLayer` B iskeleti: tür başına `<pattern>` ve alan başına tek dolgu.
   - Çizgi yalnız boş zemine bakan dış sınırda.
   - Tür sınırında statik prosedürel maske.
   - Gaz türleri (sis, buhar, zehir) ayrı üst katmanda, organik.
   - warning A karosu (yer tutucu).
   - Geçici doku olarak mevcut sprite'lar ve `su-havuz`.
   - 48×28 başarım ölçümü (K16A yöntemi).
2. **Aşama 2 (görsel, en görünür türler):** su (yeniden kullanım), yağ, buz, alev ×3, warning 2, özel geçişler 6. `sprite-ice --doku` kipi.
3. **Aşama 3:** gres, ağ. Su yüzeyi ile harita suyunun (`WaterLayer`) birleşmesi. 5 büyü zemin dokusu (FxLayer). grease çifte eşlemesinin temizlenmesi.
4. **Aşama 4 (isteğe bağlı):** gaz bulutlarının yenilenmesi. Gizli tuzak için A karosu.

## ONAY BEKLİYOR

1. Yöntem: **B + işaretler için A** (öneri) mi, yalnız A mı, yalnız B mi?
2. Gazlar (sis, buhar, zehir) zeminin üstünde ayrı katmana geçsin mi? Bugün bir altıgende ya gaz ya zemin çiziliyor.
3. Lav bir kaplama yüzeyi olacak mı? Bugün lav yalnız harita görselinde; lav↔su ve lav↔buz geçişleri ancak bu durumda gerekir.
4. Su yüzeyi harita suyuyla aynı dokuyu kullanıp birleşsin mi?
5. `yuzey-warning-1` depoda yok. Dosya nereden gelecek, karo boyutu 128×112 uygun mu?
6. Alev: 3 karelik doku mu, tek doku + CSS titreme mi?
7. Özel geçişler için 3 çizim (su↔buz, yağ↔alev, su↔alev) ve yarım altıgen genişliğinde karışım uygun mu?
8. Büyü zemin dokuları (aşama 3) bu kapsama girsin mi?

Doğrulama: yalnız yeni dosyalar eklendi (bu belge, önizleme HTML, PNG). `npm run typecheck` ve `npm run build` çalıştırıldı. Oyunun kendisine dokunulmadığı için `check:harita` ve `check:ses` çalıştırılmadı.
