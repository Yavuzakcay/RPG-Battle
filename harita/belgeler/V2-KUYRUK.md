# KUYRUK: V2-HARITA-MEKANIK
Bütün v2 haritaların hex'lenmesi, ortak yeni mekanikler ve her haritanın kendi özgün mekaniği. Büyük iş: aşama aşama, her aşama kendi içinde doğrulanır ve raporlanır. Önce `CLAUDE.md`, `harita/belgeler/README.md`, `DECISIONS.md` (en üstten 30 karar) ve bu belgeyi oku. Hafif doğrulama modu geçerli (typecheck, ilgili testler, build, `check:harita`, `check:ses`; tam `npm test` yok).

Bu kuyruk `gorev-v2-hex-izgara.md` ve `gorev-kale-gece-kapisi.md` görevlerini kapsar: ikisi de buradaki aşamalara girer, ayrıca verme.

## 0. Kurallar ve karar kaydı
- 8 Aralık 2026 kararı (kullanıcı): yeni haritalar için gereken mekanikler "yeni mekanik yok" donmasına takılmaz; haritalarla birlikte, çok sayıda yeni mekanik yazılabilir. Yine de SRD'ye aykırı uydurma yok: SRD'de olan kural önce, yoksa kullanıcı kararı. Emin olmadığın her kural için `DECISIONS.md`'ye soru yaz ve kullanıcıdan karar iste, uydurma.
- Her yeni mekanik paketi kendi kural sürümü sabitiyle (güncel sürümün üstüne, bir paket = bir sürüm, `src/battle/<ad>Surum.ts`), kendi `data/*.json` dosyasıyla (sabit değerler JSON'da), TR/EN metinleriyle, regresyon testiyle gelir. Eski kayıt ve replay bozulmaz (kayıt sürümü gerekirse `LOADABLE_VERSIONS`).
- Saf kural modülleri, Command → execute → Events → reducer, Rng enjeksiyonu, kimlik kuralı aynen geçerli. Ana parça ≤ 500 kB; yeni kod tembel parçalara.
- Görseller testlere girmez. `harita/` klasör düzeni ve dosya adı tabanı (`<ad>`) kuralı korunur.
- Gemini görselleri `assets-ham/harita-v2/<bolge>/` altında (depo dışı), hazırlanmış hâli `npm run harita-gorsel` ile `public/maps/<bolge>/`.

## 1. Aşama 0: Envanter (önce bu, kullanıcıya göster)
`harita/belgeler/V2-ENVANTER.md`: her v2 harita (versiyonlarıyla: gündüz/gece, kademeler ayrı sayılmaz; yaklaşık 54 harita / 85 versiyon) için bir satır:
`kimlik | bölge | görsel dosyası ve boyut/oran | açı (dik / ~55° / izometrik / alttan) | düzenli mi (dikdörtgen) | mevcut JSON'u var mı | v1 mekanikleri | v2'de eklenecek mekanik | durum`.
- Görsel eksik olanlar (Gemini bekleyen) "görsel yok" diye işaretlenir; JSON'u elle uydurma.
- Eski v1 haritaların v2 karşılığı eşleşmesi: `MAP_ALIASES`/`VARIANT_ALIASES` kalıbı. Klasik Dağ silinir (Yeni Dağ paketi: Karakol, Kayalık, Köprü, Nöbetçi); Klasik Bataklık kalır.
- **Karar (kullanıcı, 10 Aralık 2026): ince ızgara (≈3 ft hex) bu kuyrukta, haritalarla birlikte yapılır.** Aşama 1B (aşağıda) altyapıyı kurar; Aşama 2 haritaları ince ızgarayla hex'ler. Ön okuma: `harita/belgeler/V2-HEX-BAGIMLILIK.md` ve `V2-HARITA-ENVANTER.md` (birlesik'te, V2-HARITA-INCELEME) ve bu envanteri tekrar üretme, güncelle.
- Sunaklar (26 harita) ve Malek (7 harita) **3D'ye bırakıldı**: bu kuyrukta yok. Taht Salonu görselinde kıta silüetli parşömen zaten var, Gemini düzenlemesi gerekmez.

## 2. Aşama 1: Ortak ızgara altyapısı (pilot: Taht Salonu, Han İçi, Açık Deniz)
`gorev-v2-hex-izgara.md`'deki yöntem aynen: dört köşeli perspektif ızgara (homografi), harita JSON'unda `izgara: { koseler: [[x,y]×4], sutun, satir, yonelim }`, `maske` poligonu, `engeller`/`yariEngel`/`rampa`/`yukseklik` poligonları, ters hit-test, önizleme PNG (`harita/<bolge>/onizleme/<ad>-izgara.png`).
Ek kurallar:
- Köşe seçimi iki yoldan: elle (JSON) ya da otomatik öneri (görselden zemin/duvar renk analizi, `npm run harita-zemin` mantığı; öneri kullanıcıya önizlemeyle sunulur, onaylanmadan "kesin" sayılmaz).
- Kırpık / kısmi görünen zemin: ızgara yalnız görünen kısımda, kırpık kısım maske dışı; devamı "bağlantı noktası" notu.
- Perspektif oyunda: hex'ler elmas/yamuk çizilir, jeton merkezde dik, ölçek derinliğe göre; kamera (`MapCamera`) homografiyle çalışır; küçük ekranda okunabilirlik kuralları (`tokenReadability`) geçerli.
- Merdiven / podyum hex'leri: yükseklik kademeleri (`heights` −3..+8) ve `ramps`; merdiven hex'leri duvar boyunca perspektifle yukarı uzanır, çıkış sırası aşağıdan yukarı. Sahanlıktan sonrası görselde yoksa bağlantı notu.
- Yatay yüzücü jeton (Açık Deniz): jeton yatay, derinlikle ekranda aşağı kayar ve kararır; derinlik seçicisi (±5 ft, su altı).
- Üç pilot haritanın ayrıntıları `gorev-v2-hex-izgara.md`'de.

## 2B. Aşama 1B: İnce ızgara altyapısı (SAVAS-MOTORU-V2'nin harita yanı)
Karar: v2'de 1 hex ≈ 3 ft (kullanıcı, 5 Aralık). Bugünkü durum (`V2-HEX-BAGIMLILIK.md`): `hexFeet: 5` alanı haritada var ama motorda hiçbir yerde okunmuyor; "1 hex = 5 ft" 32 dosyada 50 yerde `ft / 5`, 82 dosyada 163 yerde `* 5`, 70 dosyada 188 yerde `distance()/gap()` sayı karşılaştırması olarak dağınık. Yapılacaklar:
1. **Tek dönüşüm noktası:** `src/rules/hexScale.ts` (`ftToHex`, `hexToFt`, `adjacentFt` = "5 ft içinde"), haritanın `hexFeet` alanı gerçekten okunur (`BattleState.hexFeet`; yoksa 5). Dağınık `/5`, `*5`, `<= 1` (bitişiklik), `<= 12` (60 ft), `<= 6` (30 ft) kullanımları bu işlevlere taşınır; kural değişimi tek yerden olur. Ft'den türetilen değerler (1 741 alan) aynen kalır.
2. **Ayak izi tablosu veriye:** `data/ayak-izi.json` (boyut → hex sayısı). Kullanıcı onayladı (10 Aralık): Tiny 1, Small ve Medium 3 (üçgen küme), Large 7, Huge 19, Gargantuan 37. `multiHex` bayrağı varsayılan açık olur (v2'de herkes çok hex), `src/rules/footprint.ts` tabloyu veriden okur.
3. **Hex olarak yazılmış sabitler ft'ye çevrilir** (V2-HEX-BAGIMLILIK §c-2, c-3): ışık yarıçapları, `visibilityHexes`, `rangedDisadvantageBeyondHexes`, aura/alan yarıçapları, `data/imza.json`, `katalog-gucler.json`, `stealth.json`, `derin-su.json`, `yapay-zeka.json`, `yz-roller.json` vb. Hepsi ft cinsinden yazılıp `hexToFt` ile çözülür; bugünkü ft değerleri korunur (12 hex = 60 ft aynen 60 ft kalır).
4. **Harita koordinatları piksel/poligon uzayından türetilir:** v1 hex indekslerini ölçekleyerek dönüştürme, görsele hizalı yeniden türetme (Aşama 1'deki homografiyle): `objects`, `groups`, `goals`, `surfaces`, `startZones`, kural içi hex listeleri, kapı/çıkış. Kaynak: v1 koordinatlarının merkez noktaları → v2 hex. 1 tabanlı koordinatlar (`yerlesim.json`, `seruven.json`, `seferler.json`; 246 adet) dönüşümde 0 tabanlıya normalize edilir ya da dönüştürücü aynen taşınır, kayıp olmaz. Tek betik, idempotent, `--kuru` modu.
5. **Kamera ve okunabilirlik:** ince ızgarada pencere ≈ 15×7'den büyür, `MapCamera`, `mapView.ts` `COLS/ROWS`, `mapArt.ts` sabitleri, `MIN_HEX_PX`, jeton ölçeği (`token-sizes.json`), dokunma hedefi yeniden ayarlanır; küçük ekranda en az dokunma boyutu korunur (küme jetonu).
6. **Eski kayıt ve replay:** kayıt sürümü artar; eski kayıt eski ızgarayla (`hexFeet: 5`) oynatılır. Eski v1 haritaların JSON'u v2 geçişinde silinmez: önce `MAP_ALIASES` ile yönlendir, eski kayıt için v1 kopyası `harita/_eski/` altında yüklenebilir kalır. Bu karmaşık gelirse kullanıcıya sor: "eski kayıtlar açılmasın" da seçenek (LOADABLE_VERSIONS yükselir).
7. **Test altınları:** `*Regresyon.test.ts` (45 dosya) ve `*Duvar.test.ts` (5) altınları ızgarayla birlikte değişir; hepsi tek seferde, hafif modda (3–4 senaryolu hızlı regresyon + yeni altın) yeniden alınır; tam denge ölçümü kullanıcının "Dungeondex öncesi tam test turu" görevine kalır.
8. **Yapay zekâ:** yaklaşma, saldırı yeri, alan yönü, kaçış menzilleri ft üzerinden; `yapay-zeka.json` ve `yz-roller.json` değerleri ft; `sim:yz-sure` ile karar süresi ölçülür (hex sayısı arttığı için ≈ 3× aday; telefon tahmini sınır aşarsa raporla).
Bunlar için kural sürümü +1 (tek sabit `HEX_V2_VERSION`), kayıt sürümü +1; paket kapanışta `V2-IZGARA.md`'ye yazılır.

## 3. Aşama 2: Toplu hex'leme (biyom biyom)
Aynı yöntemle, sırayla; her biyom bitince önizlemeler + kısa rapor, kullanıcı onayı beklenmeden sıradakine geç ama onay gereken uyumsuzlukları raporda listele:
1. (Izgara taslakları hazır 2026-12-12, `V2-IZGARA.md`; onay ve oynanır geçiş bekliyor; Dış Kapı ve Kale Baskını'nın v2 görseli yok.) Yerleşim: Kale Önü, Kale İç Avlu (gündüz/gece), Kasaba Hanı + Han İçi, Demirci ve Tapınak, Beyaz Şehir Dış Kapı, Saray Avlusu, Taht Salonu; Kale esas (kare ve altıgen), Kale Baskını.
2. (Izgara taslakları hazır 2026-12-12; 5 harita, 9 versiyon; onay ve oynanır geçiş bekliyor.) Dağ: Karakol, Kayalık, Köprü, Nöbetçi; Dağ Etekleri Gladyatör Arenası (Tarvok).
3. (Izgara taslakları hazır 2026-12-12, `V2-IZGARA.md`; 7 harita, 13 versiyon; onay ve oynanır geçiş bekliyor.) Orman: Patika, Orman yolu, Heykel Gölü, Oduncu Kampı, Ork Kampı, Kemik Açıklığı, Heykel Mağarası.
4. (Izgara taslakları hazır 2026-12-12; 4 harita, 8 versiyon; onay ve oynanır geçiş bekliyor.) Buzul: Açık Buzul, Karlı Kamp, Buzul Kayalıkları, Buz Tapınağı.
5. (Izgara taslakları hazır 2026-12-13; 4 harita, 8 versiyon; onay ve oynanır geçiş bekliyor.) Bataklık: Kütük Adaları, Batık Çukur, Batık Kale, Cadının Kampı.
6. (Izgara taslakları hazır 2026-12-13; 7 harita, 13 versiyon; onay ve oynanır geçiş bekliyor.) Çöl: Gemi Enkazı, Sütun Harabesi, Vaha, Kanyon Nehri, Ejder Mezarı.
7. (Izgara taslakları hazır 2026-12-13; 10 harita, 10 versiyon; onay ve oynanır geçiş bekliyor.) Derinlikler: Mağara Karakolu, Lav Salonu, Mantar Mağarası, Kripta 2B odaları (Kaya Yuvarlama, Dönen Zemin, Buz Kripta). Mezar Labirenti 3D'de kalır (mimic), bu kuyrukta yok.
8. (Izgara taslakları hazır 2026-12-13; 6 harita, 6 versiyon; onay ve oynanır geçiş bekliyor.) Volkan: Işınlanma (Portal) Salonu, Lav Tapınağı, Kanyon Köprüsü, Volkanik Demirhane, Hazine Odası (savaş haritası, `volkan-hazine`, yeni), Lav Gölü (`volkan-lav-golu` = `volkan-boss.jpg` = klasik `volkan` haritası; yalnız görünen ad değişir). Derinlikler'deki `derinlikler-isinlanma-salonu.jpg` Volkan Portal Salonu değildir: ayrı, yeni harita (Derinlikler listesine; düğümü Serüven aşamasında).
9. (v2 görseli yok, v1 kalır.) Hapishane Adası: Hücre Platformu, Dış Halka, Müdür Kulesi, İskele.
10. (Izgara taslakları hazır 2026-12-13; Güverte ve Ada, 3 versiyon; Kaptan Kamarası ve Alt Kısım görselsiz; onay ve oynanır geçiş bekliyor.) Deniz: Gemi Güverte, Kaptan Kamarası, Alt Kısım, Ada (Titan finali). (Açık Deniz ertelendi: `ACIK-DENIZ-DURUM.md`.)
Sunaklar (26) ve Malek (7) 3D'ye kaldı, bu kuyrukta yok. Izgara ince (Aşama 1B ölçüsü): sütun/satır görselin oranından hesaplanır (21×11 yerine ≈ 35×18 civarı, 15×7 → ≈ 25×12, 31×17 → ≈ 52×28; kesin sayı hex genişliği ≈ 3 ft kuralından), her harita için `izgara.sutun/satir` veride.

Her harita için ortak çıktı: `izgara`, `maske`, `engeller`, `yariEngel`, `rampa`/`yukseklik`, zemin harfleri, giriş/çıkış/kapı altıgenleri, varyant eşlemesi (gündüz/gece aynı ızgara), önizleme PNG, `harita/belgeler/V2-IZGARA.md` satırı (hex sayısı, maske alanı, engel sayısı, açık sorular). Eski JSON'daki zemin/nesne/kural/grup/hedef verisi varsa v2 görsele taşınır, kaybolmaz.

## 4. Aşama 3: Ortak yeni mekanikler (her biri kendi kural sürümü)
- **Kale gece kapısı** (`gorev-kale-gece-kapisi.md`): 4 kademeli köprü/kepenk/kapı, zincir nesneleri, Athletics tutma, gürültü → alarm/ok/yağ; Kale esas gece (kademe 1–4) ve İç Avlu gece (kademe 2–4). **İki parça:** (a) mekanik çekirdek (kural 128, nesne türleri, zincir/kepenk/kapı, gürültü) haritadan BAĞIMSIZ yazılır, fikstür haritayla test edilir, eski v1 haritalara bağlanmaz; (b) v2 gece görselleri (kademe 1–4 ve 2–4) Aşama 2'de Kale esas ve İç Avlu'nun gece varyantı olarak bağlanır (kademe görseli = nesne durumuna göre görsel değişimi) ve kapı/zincir nesneleri o v2 ızgarada yerleştirilir.
- **Perspektif ızgara görünümü**: ayar (ızgara göster/gizle, kenar vurgusu), `check:harita` kara ekran kontrolü yeni görsellerle.
- (ERTELENDİ 2026-12-12: `ACIK-DENIZ-DURUM.md`, dal `v2-acik-deniz-park`.) **Su altı tavan ızgarası** (Açık Deniz): yatay yüzücü, derinlik ofseti ve koyulaşma, taban engelleri, derin suya düşen yüzme sınavı (mevcut kural).
- **Arena seyirci katmanı** (yalnız görünüm): iki sprite sayfası (A kadın, B erkek; `assets-ham/harita-v2/dag/arena-seyirci-sayfa-*.jpg`), `npm run sprite-ice` hattıyla kesim, tribün poligonları harita verisinde, seed'li rastgele yerleşim, en çok N animasyon, efekt kapalı/hareketi azalt'ta statik. Arena zemin deseni (kum, yıldız deseni) görsel, mekaniği yok; "pehlivan" zorlu arazi olmaz.
- **Merdiven/podyum yüksek zemin**: mevcut K8/K71d yüksek zemin kuralı üzerinden; yeni kural yazma, yalnız veri.
Başka ortak mekanik gerekirse önce `DECISIONS.md`'ye öner.

## 5. Aşama 4: Haritaya özgü mekanikler
Aşağıdaki tablo bilinenleri içerir. CC: önce mevcut kodu/`DECISIONS.md`/`harita/belgeler/`'yi tara, "VAR" olanları yalnız v2 ızgaraya taşı, "YENİ" olanları yaz, "KARAR" olanlar için kullanıcıya sor. Tablodaki eksikleri envanterden tamamla.

| Harita | Mekanik | Durum |
|---|---|---|
| Kale esas / İç Avlu (gece) | Kapı kademeleri, zincirler, kepenk, gürültü | YENİ (Aşama 3) |
| Kale Baskını | gruplar, hedefler, nesneler, bayrak | VAR; v2 ızgarasına taşı |
| Taht Salonu | podyum 1, platform 2, merdivenler rampa, masada kıta silüetli parşömen (görsel) | YENİ (yalnız veri) |
| Han İçi | merdiven + sahanlık (yükseklik 1), engeller/masa siperi, çift kanat kapı | YENİ (yalnız veri) |
| Dağ Karakol ↔ Lav Salonu | `mora-oldu` kapısı: Serüven aşamasına kaldı (Mora ölümü APK için önemli değil); kat geçişi `floorLink` aynen | Serüven'de (MORA-BAYRAK) |
| Derinlikler Mezar Labirenti | mimic sandık | 3D'de kalır, bu kuyrukta yok (kullanıcı kararı) |
| Kripta: Kaya Yuvarlama | kayan/yuvarlanan kaya nesnesi | YENİ (ETKILESIM kuyruğunu kontrol et) |
| Kripta: Dönen Zemin | tek yönlü portal bağlantıları (`claude/kripta-bulmaca-verileri-2026-12-07.md`: 19 portal, doğru yol 5 atlama, giriş/çıkış) | YENİ (kural sürümü) |
| Kripta: Buz Kripta | kayma bulmacası: 18×11, kayalar/çukurlar (verideki koordinatlar), doğru yol 8 hamle, sol kapı tuzağı; çukura düşen DEX kurtulma zarı atar, kurtaramazsa alt kata düşer (kullanıcı kararı) | YENİ (ızgara 18×11 olarak ayrı) |
| Orman | şelale geçidi, boynuz, çadır yangını, ağaç devirme, köprü, kemik, sarmaşık | VAR; v2'ye taşı |
| Buzul / Dağ / Bataklık | kar/sis hava, çığ, ince buz, sülük, kazan, balista, donmuş şelale, soğuk; Bataklık zehir efekti | VAR + efekt (kural 125 hava efektleri), v2 görsele bağla |
| Çöl | ani sel, çürük güverte, kum pususu, fırtına; Gemi Enkazı kemiksiz, Ejder Mezarı (Captive Dragon'un annesi) | VAR; Ejder Mezarı etkileşimi Serüven'de (şimdi yalnız görsel/ızgara) |
| Volkan (5 harita) | lav, ışınlanma portalları (K53), lav animasyonu (LAV-ANIM-1) | VAR + animasyon |
| Volkan Hazine Odası (`volkan-hazine`) | ejderha iskeleti (engel), ışınlanma çemberi (K53 portal), maden arabası + ray, mavi kristaller, iki köprü girişi, merdivenle çıkılan hazine terası (yükseklik; sandık, yumurta, kapı), yıkık sütunlar | YENİ harita (JSON uydurma; v1 yok) |
| Volkan Lav Gölü (`volkan-lav-golu`, dosya `volkan-boss.jpg`) | lav gölünde üç kayalık platform + küçük adacıklar; lav, lav atlama | VAR: klasik `volkan` haritasının kendisi (kimlik `volkan`, `harita/volkan/volkan-boss.json`); görünen ad "Lav Adaları" → "Lav Gölü" Aşama 2/C'de (TR/EN); dosya yeniden adlandırılmaz |
| Derinlikler Işınlanma Salonu (`derinlikler-isinlanma-salonu`) | lav köprülü salon; Volkan Portal Salonu'ndan ayrı | YENİ harita; sefer düğümü Serüven'de |
| Hapishane Adası | emanet, tasma, alarm, çukur, distract | VAR; v2 ızgara |
| Gemi ×3 | `floorLink` kat geçişi, çürük güverte, derin su, fırtına varyantı, bayrak/flama varyantı, ambar su basması (zorlu arazi) | VAR + bağlama |
| Ada (Titan finali) | çok altıgenli Gargantuan alan, kıyı/kayalık/plato yükseklik katmanı, boss fazları (atölye) | VAR + büyük ızgara |
| Açık Deniz | su altı katmanı, yatay yüzücü, Girdap Ağzı/Kraken/Dragon Turtle uyumu | YENİ (Aşama 3) |
| Arena | seyirci katmanı, zemin deseni | YENİ (görünüm) |
| Sunaklar (26), Malek (7) | — | 3D'ye bırakıldı, bu kuyrukta yok |

## 6. Testler ve doğrulama
- Her yeni mekanik: birim testleri (saf kural), 3–4 senaryolu hızlı regresyon (yalnız ortak motor değiştiyse), kural sürümü imzası (önceki sürüm değişmez).
- Her harita: yükleyici + `check:harita` + önizleme PNG + hex sayısı sabit testi; homografi gidiş-dönüş; maske içi/dışı.
- Denge: yalnız yeni parti eklenirse, 100 tohum; aralık dışı satırlar `harita/belgeler/DENGE.md`'ye. Tam test turu kullanıcı isteyene kadar yok.
- Her aşama sonunda kısa rapor: ne bitti, kaç harita/hex, açık sorular, kullanıcıdan gerekenler. Ekran görüntüsü: arayüz değişen aşamada bir tane.

## 7. Sıra ve bağımlılıklar
Aşama 0 → 1 (pilot, kullanıcı önizlemeyi onaylar) → 2 (biyom biyom) ile 3 paralel olabilir (aynı dosyaya dokunmamak için ayrı dal/worktree) → 4. `kuyruk-kalan-isler-2026-12-10.md` Bölüm A'daki birleştirme kuyruğu (fuzyon-kuyruk, derinlikler-geri-al ve belge dalları) bitmeden başlama. Kural sürümü çakışmasını önlemek için her pakette sürüm numarasını başlamadan `data/kural-surumu.json`'dan al ve `DECISIONS.md`'ye yaz.

## 7B. 10 Aralık 2026 envanter kararları (Görev V2-HARITA B ile işlendi)
1. Volkan Hazine Odası (`volkan-hazine.jpg`) bir **savaş haritası**: ortada ejderha iskeleti, ışınlanma çemberi, maden arabası ve rayı, mavi kristaller; iki köprü giriş noktası; sağ üstte merdivenle çıkılan hazine terası (sandık, yumurta, kapı) yüksek zemin; yıkık sütunlar. Volkan'ın 5. haritası; v1 karşılığı yok, "yeni harita", JSON uydurulmaz.
2. Volkan Lav Gölü = `volkan-boss.jpg` (lav gölünde üç kayalık platform ve küçük adacıklar); envanterde `volkan-lav-golu`. Düzeltme (kullanıcı kararı 2026-12-10, B3): yeni harita DEĞİL; klasik `volkan` haritasının kendisi (`harita/volkan/volkan-boss.json`, kimlik `volkan`, görsel `volkan/volkan-boss`). Yalnız görünen ad "Lav Adaları" → "Lav Gölü" (Aşama 2/C, TR/EN); dosya yeniden adlandırılmaz.
3. `derinlikler-isinlanma-salonu.jpg` ile `volkan-portal-salonu.jpg` farklı iki harita; envanterde ayrı satır. Derinlikler'dekinin sefer düğümüne bağlanması Serüven aşamasında ("yeni harita, düğüm Serüven'de").
4. Sunaklar (26), Malek (7), Mezar Labirenti 3D'de kalır; bu kuyruğun kapsamı dışı.

## 2B-1. Aşama 1B alt PR'ları (Görev V2-HARITA B)
- **PR-B1** (davranış değişmez): `src/rules/hexScale.ts`, `BattleState.hexFeet` (haritanın `hexFeet`; yalnız 5'ten farklıysa durumda), dağınık `/ 5`, `* 5`, mesafe eşikleri bu işlevlere. Kural/kayıt sürümü aynı; altınlar bayt bayt aynı.
- **PR-B2** (davranış değişmez): hex olarak yazılmış sabitler ft'ye, `data/ayak-izi.json` + `footprint.ts` veriden; `multiHex` yalnız `hexFeet` 3 haritalarda varsayılan açık.
- **PR-B3** (`HEX_V2`, kural sürümü 133 (132 GEM-TAM-1), kayıt sürümü 38): ince ızgara etkin; koordinat dönüştürücü, kamera, altınlar yeniden; B1 ve B2 birleşince açılır.

- **Durum (2026-12-12, V2-HARITA-MEKANIK):** Aşama 0 (`V2-ENVANTER.md`: 54 harita / 85 versiyon), Aşama 1 pilotları ve 1B bitti: B1–B3 birleşti (kural sürümü 133, kayıt 38), koordinat dönüştürücü `npm run v2-koordinat`, kalan 5 ft varsayımları düzeltildi. 2B.5 (kamera ve okunabilirlik) oynanır ilk v2 haritayla, Aşama 2 başında. Yeni mekanik paketleri `data/kural-surumu.json`'daki ilk boş numarayı alır (139–141 ana dalda alındı). Aşama 2 onaylandı; 2026-12-13: görseli olan bütün biyomların ızgara taslakları hazır (Açık Deniz ertelendi, Hapishane görselsiz). Sırada kullanıcı onayı, `DECISIONS.md`'deki sorular ve haritaların oynanır hâle getirilmesi.

## 8. Kullanıcıya sorulacaklar (raporun başında)
2026-12-12: beş yeni soru DECISIONS.md "V2-HARITA-MEKANIK Aşama 0, 1, 1B" kaydında.

Kullanıcı 10 Aralık'ta yanıtladı, soru kalmadı: ayak izi tablosu onaylı (Tiny 1, Small/Medium 3, Large 7, Huge 19, Gargantuan 37); eski kayıtlar eski ızgarayla (`hexFeet: 5`) açılır; Han İçi onaylı; mimic sandık/Mezar Labirenti bu kuyrukta yok; Ejder Mezarı etkileşimi Serüven'de; Buz Kripta çukuru DEX kurtulma zarı + alt kata düşme; Taht Salonu parşömen silüeti yeterli. Not: `gorev-v2-hex-izgara.md` içindeki 21×11 ve "yeni mekanik yok" ifadeleri bu kuyrukla geçersiz; ızgara ince.
Yeni soru çıkarsa DECISIONS.md'ye yaz ve raporun başına koy.
