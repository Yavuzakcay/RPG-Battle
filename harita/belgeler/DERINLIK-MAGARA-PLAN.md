# Derinlikler mağarası (ejder haritası) planı

Durum: **plan, kod yok** (2026-12-17). Uygulama kullanıcı onayından sonra ayrı PR'da yapılacak.

## 1. Neden

- Ejder yaşam alanı tablosunda (`data/ejder-biyom.json`) Derinlikler üç ailede var: Kızıl (volkan, derinlikler, dağ), Bakır (dağ, çöl,
  derinlikler) ve yeraltı ile ilgili satırlar. Bugün Derinlikler'de yalnız Yetişkin Kızıl duruyor (`derin-lav`, Lav Salonu 35×18).
- Derinlikler'in v2 haritaları ejder yuvası olarak uygun değil:
  - Lav Salonu 35×18: Gargantuan'ın en küçük ızgarası tam sınırda, oynanır alan %67 (419 altıgen), lav akıntısı köprülerle bölünmüş;
    Gargantuan gövdesi köprüden geçemez.
  - Maden Ocağı ve Mantar Mağarası 52×28: büyük ama dar koridorlu (ray koridoru, salon ve kuyu; gölet ve geçilmez yarık), açık bir
    yuva alanı yok; Mora kapısı ve Mezar Labirenti iniş bağları Serüven için önemli, değiştirilmemeli.
  - Kripta haritaları bulmaca ve labirent.
- Kadim satırların hepsi şu an kendi bölgelerinde sığıyor; bu harita bir **eksiği kapatmaz**, Derinlikler'e kendi ejder yuvasını verir.
  Hangi satırların bağlanacağı kullanıcının kararı (§3).

## 2. Hedef

Yeni v2 harita **Derinlikler mağarası (ejder yuvası)**. Kimlik önerisi `derinlikler-ejder-magarasi`. v1'i yok; Ejder Mezarı gibi
`derleYeni` ile.

- **Boyut:** en az 35×18; öneri **52×28** (Derinlikler'in büyük haritalarıyla aynı ölçek). Görselin oranından kesinleşir.
- **Tek karanlık varyant** (`karanlik`; Heykel Mağarası ve Kasaba Lağımı gibi), harita ışıkları birkaç kristal ve lav çatlağından.
  Gece görüşü (`nightVision`) ve loş ışık modeli mevcut kurallarla işler; yeni mekanik yok.
- **Düzen (görsel şartnamesi taslağı):**
  - Ortada yüksek tavanlı geniş bir mağara salonu: Gargantuan gövdesinin (37 altıgen, 7 geniş) dolaşabileceği açık zemin.
  - Salonun girişi dar değil: Gargantuan'ın parti alanına yürüyebilmesi için en az 7 altıgen geniş bir ağız (V2-KILIT dar geçit
    kuralı: gövdesi sığmayan hücrede durulmaz).
  - Kenarlarda sarkıt/dikit (`v` engel), kaya yığınları (yarı engel, siper), birkaç alçak çıkıntı (yükselti 1, rampa ile).
  - Yuva: hazine yığını ve kemikler (yalnız görsel, süs). Serüven ödülü ayrı karar.
  - İsteğe bağlı ince bir lav çatlağı (`l`, mevcut lav kuralı) ya da yeraltı göleti (sığ su). Derin su ve uçurum önerilmez
    (Gargantuan uçuş/düşme kalıpları sade kalsın).
  - **Tavan:** yüksek tavan (`tavanFt`) uçan ejderhanın yükselmesine izin verecek kadar; değer tek yerde (ızgara/harita verisi).
    Alçak tavan seçilirse Gargantuan uçamaz; bu bir tasarım kararı (§6).
  - Parti girişi bir tünel ağzından (batı ya da güney kenar), ejderhanın başlangıcı salonun karşı yarısında.

## 3. Bağlanacak satırlar (karar kullanıcıda)

| Seçenek | Satır | Bugün | Not |
|---|---|---|---|
| A | Yetişkin Kızıl (`adult-red-dragon`) | Lav Salonu (35×18) | Huge; Lav Salonu'nda sığıyor, taşıma şart değil |
| B | Kadim Bakır (`ancient-copper-dragon`) | Dağ Nöbetçi | Dağ yaşam alanı uygun; Derinlikler ikinci seçenek |
| C | Yalnız Game Master seçicisi ve Serüven | — | Boss satırı taşınmaz, harita ortamlı karşılaşmalar için |

Kadim Kızıl Lav Gölü'ne bağlanıyor (PR #112, LAV-GOLU-153); bu planın dışında.

## 4. Uygulama adımları (onaydan sonra)

1. Kullanıcı görseli hazırlar, ham PNG `assets-ham/harita-v2/derinlikler/`.
2. Izgara dosyası `harita/derinlikler/izgara/derinlikler-ejder-magarasi.json` (`izgara`, `maske`, `engeller`, `yariEngel`, `zemin`,
   `yukseklik`/`rampa` gerekirse, `yerler`, `harita` bloğu: `environmentId` Derinlikler ortamı, `variants: karanlik`, ışıklar),
   `durum: onayli`.
3. `npm run v2-derle -- derinlikler-ejder-magarasi --gorsel` (görsel gelene dek derleme testi yalnız "görsel yok" adımını atlar).
4. Bölge listesi ve görünen adlar TR/EN; seçicide Derinlikler (alt bölge Yeraltı).
5. Seçilen satırlar için senaryo ve `data/sim-boss.json` bağı; eski ölçümler `bekliyor`.
6. Testler: Gargantuan (seçilirse) kırpmasız kurulur, giriş ağzından karşılıklı yürüme yolu var, tavan uçuş üst sınırını doğru keser,
   bölge denetimi (`ejderBiyom.test.ts`) geçer; `check:harita`.
7. 100 tohum ölçüm (Normal + Kolay), kayıt `bossDengeKaydet`.

## 5. Sürüm

Yeni harita, v1'i yok: **kural sürümü ve kayıt sürümü değişmez**. Var olan bir Derinlikler haritasının büyütülmesi önerilmiyor
(Serüven bağları ve Mora kapısı bayrağı o haritalarda).

## 6. Açık sorular

1. Hangi satırlar bağlanacak (§3: A, B, C ya da başka)?
2. Boyut 52×28 mi, 35×18–19 mu?
3. Tavan: uçan ejderha yükselebilsin mi (yüksek tavan), yoksa mağara uçuşu kıssın mı?
4. Lav çatlağı mı, yeraltı göleti mi, ikisi de yok mu?
5. Serüven'de bir düğüme (Derinlikler sayfası) bağlansın mı?
