# Derinlikler mağarası (açık ejder haritası) planı

Durum: **plan, kod yok** (2026-12-17, kullanıcı yanıtlarıyla güncellendi). Uygulama kullanıcı onayından sonra ayrı PR'da yapılacak.

## 1. Neden

- Derinlikler'in v2 haritalarında Gargantuan'ın rahat dolaşacağı açık bir alan yok: Lav Salonu 35×18 sınırda ve köprülerle bölünmüş;
  Maden Ocağı ve Mantar Mağarası 52×28 ama koridorlu (Serüven bağları ve Mora kapısı orada, değiştirilmez); Kriptalar bulmaca/labirent.
- Yeraltının tek Gargantuan canavarı Purple Worm (CR 15) bugün yalnız klasik Mağara'nın (`magara`, v1 15×7) 15. seviye listesinde;
  klasik haritada gövdesi Huge'a kırpılıyor.

## 2. Hedef

Yeni v2 harita **Derinlikler Mağarası**, düz **açık** harita (yuva değil; yuva yalnız Lav Gölü'nde). Kimlik önerisi
`derinlikler-ejder-magarasi` (adı "ejder" yerine genel tutulabilir: `derinlikler-buyuk-magara`; kullanıcı seçer). v1'i yok; Ejder
Mezarı gibi `derleYeni`.

- **Görsel:** kullanıcının görseli, 2:1, yüksek mağara. Ham PNG `assets-ham/harita-v2/derinlikler/` (depo dışı).
- **Varyant:** tek `karanlik` (Heykel Mağarası, Kasaba Lağımı gibi). Işıklar görseldeki ışık kaynaklarından (varsa parlayan mantar ya
  da kristal); gece görüşü ve loş ışık mevcut kurallarla.
- **Zemin (görselden):**
  - **Yeraltı havuzu** (köşede): kıyı şeridi sığ su `w`, ortası derin su; sığ/derin ayrımı görseldeki renkten çizilir. Derin su mevcut
    kuralla (`deepWaterLimit`: kıyıdan ≥ 3 altıgen yalnız yüzen/uçan). Aboleth gibi yüzücüler için anlamlı.
  - **Ortada çatlak (yarık):** uçurum `u` (geçilmez, düşme kuralları mevcut). Yarık haritayı ikiye bölmemeli: yarığın uçlarında en az
    7 hücre geniş yürünür geçit bırakılır (V2-KILIT dar geçit kuralı: Gargantuan gövdesi sığmayan hücrede durmaz). Test: her başlangıç
    bölgesinden öbürüne Gargantuan gövdesiyle yürüme yolu var.
  - **Mantarlar süs:** mekaniği yok (engel değil, ışık değil). Görselde dev gövdeli mantar varsa v2 kuralıyla yalnız tabanı engel
    (kullanıcı "süs" dediği için öneri: hiçbiri engel değil).
  - **Lav yok.**
- **Tavan:** en az 40–60 ft (kullanıcı); öneri **60 ft** (`tavanFt`, harita verisinde tek değer). Uçuş üst sınırı tavan − boy: Gargantuan
  (4 düzey, 20 ft) için 40 ft, Huge 45 ft, Medium 55 ft. 40 ft seçilirse Gargantuan'ın uçuş payı 20 ft kalır.
- **Kazma:** mağara ortamında `.` taş döşeme sayılır (`data/dikey.json` `kazma.kayaOrtam`); Purple Worm burada kazamaz (bugünkü kural,
  SRD Burrow Speed: katı kaya yalnız özel özellikle). Kazmasının işlemesi istenirse görselde toprak/moloz zemin poligonu (`kazma.harfler`)
  çizilir; bu yeni mekanik değil, zemin harfi seçimi. Karar kullanıcıda (§7).

## 3. Izgara (görselden ölçülecek)

Orman Açıklığı planıyla aynı kural: ortadaki açık alanın çapı **en az 10 hücre**, Gargantuan (37 hücre) rahat sığar, 2:1 orana uyan
**en küçük** ızgara (sütun : satır = 2 : 1, Lav Gölü 62×31 gibi).

> sütun ≥ 10 × görsel eni / açık alanın piksel çapı

| Izgara | Hücre | Açık alan görsel eninin en az ne kadarı olmalı |
|---|---|---|
| 41×21 | 861 | %24,4 |
| 44×22 | 968 | %22,7 |
| 46×23 | 1058 | %21,7 |
| 48×24 | 1152 | %20,8 |
| 50×25 | 1250 | %20,0 |
| 52×26 | 1352 | %19,2 |

- Açık alan ölçülürken yarık ve havuz dışarıda bırakılır: 10 hücre çaplı alan kuru, düz zeminde olmalı.
- **G yeri:** Purple Worm çapası açık alanın ortası (kesin hücre görselden); 37 hücrenin hiçbiri `u`, su ya da engel değil.
- Kesin boyut, hücre sayısı ve G çapası görsel gelince yazılır. **Görsel bu oturuma ulaşmadı** (ekler yükleme klasöründe yok).

## 4. Bağlanacak satırlar (kullanıcı kararı)

| Satır | Bugün | Plan |
|---|---|---|
| Purple Worm (Gargantuan) | klasik Mağara 15. seviye listesi (15×7, Huge'a kırpılı) | **Derinlikler Mağarası** |
| Game Master seçicisi | — | Derinlikler bölgesinde (alt bölge Yeraltı) |
| Yetişkin Kızıl (`adult-red-dragon`) | Lav Salonu | **Değişmez** |

**Mağarada uygun Gargantuan senaryosu (mevcut veriden):**

| Kaynak | Liste | Not |
|---|---|---|
| `data/sim-senaryolar.json` `magara`, 15. seviye | Purple Worm 1, Behir 2, Aboleth 1, Stone Golem 1 | Tek Gargantuan'lı yeraltı listesi; Aboleth havuzla anlamlı. Öneri: yeni senaryo `derinlik-magara` bu listeyle (15. seviye), klasik `magara` senaryosu olduğu gibi kalır. |
| Bölge üreteci (`data/bolge-karsilasma.json`) | — | Derinlikler bölgesi tanımlı değil; eklenirse URETEC-GARGANTUAN kuralıyla Purple Worm bu haritada yer bulur. Bu plan eklemiyor. |

Öbür Gargantuan canavarların (Roc, Dragon Turtle, Kraken, Tarrasque, Kadim ejderhalar) ortam listesinde Derinlikler yok; Purple Worm'un
ortamında Derinlikler haritaları var (`data/monster-ortamlari.json`), yeni kimlik eklenir.

Purple Worm bir boss kilidi satırı değil (`data/sim-boss.json`'da yok); ölçümü senaryo simülasyonuyla:
`npm run sim:tek -- 100 derinlik-magara --seviye 15` (hedef ve kayıt `harita/belgeler/DENGE.md`; düzeltme yok).

## 5. Uygulama adımları (onaydan sonra)

1. Görseli al, açık alanı ölç, §3'ten ızgarayı seç, kullanıcıya boyut + hücre sayısı + G çapasıyla bildir.
2. Izgara dosyası `harita/derinlikler/izgara/<kimlik>.json` (`izgara`, `maske`, `engeller`, `yariEngel`, `zemin`: `w` sığ, derin su,
   `u` yarık; `yerler`, `harita` bloğu: `environmentId` Derinlikler, `variants: karanlik`, `tavanFt: 60`, ışıklar), `durum: onayli`.
3. `npm run v2-derle -- <kimlik> --gorsel` (görsel yokken derleme testi yalnız "görsel yok" adımını atlar).
4. Bölge listesi ve görünen adlar TR/EN; seçicide Derinlikler.
5. Senaryo `derinlik-magara` (15. seviye listesi), `monster-ortamlari.json`'a kimlik (Purple Worm, Behir, Aboleth, Stone Golem).
6. Testler: Purple Worm tam gövdeyle (37 hücre) kurulur; yarığın iki yakası Gargantuan gövdesiyle yürünür bağlı; tavan uçuş üst
   sınırını (tavan − boy) doğru verir; havuzda derin su kuralı işler; `check:harita`.
7. 100 tohum ölçüm; sonuç kullanıcıya, düzeltme yok.

## 6. Sürüm

Yeni harita, v1'i yok: **kural sürümü ve kayıt sürümü değişmez** (doğrulandı, Ejder Mezarı ile aynı durum). Var olan Derinlikler
haritaları değişmez.

## 7. Serüven ve açık soru

- Serüven düğümüne **bağlanmaz** (kullanıcı kararı); Serüven aşamasında.
- Açık soru: Purple Worm'un kazması bu haritada işlesin mi (toprak/moloz zemin poligonu) yoksa taş mağara olarak kalsın mı?
- Açık soru: kimlik/ad `derinlikler-ejder-magarasi` mı, genel `derinlikler-buyuk-magara` ("Büyük Mağara") mı?
