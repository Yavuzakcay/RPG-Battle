# Varlık haritası (harita görselleri)

`npm run varlik-indeks` üretir (Kuyruk 19 D3/19C; elle düzenlenmez). Bölgeler `harita/_ortak/harita-bolgeleri.json`, haritalar `harita/<bolge>/<ad>.json` (`bolge`, `gorsel`, varyant `image`). Klasör haritası `harita/belgeler/README.md`.

**Ad kuralı:** küçük harf, rakam, tire, yalnızca ASCII; `<bolge>-<ad>`. Harita **kimliği** değişmez (kayıt ve replay kimlikle çalışır); görsel adı kayıttaki `gorsel` alanında. İlk varyant `maps/<gorsel>.webp`; ayrı görseli olan diğer varyantlar `maps/<gorsel>-<varyant>.webp`.

**Kaynak ve çıktı:** `harita/<bolge>/gorsel/<ad>.jpg` (tam üstten çizilmiş kaynak; ortadan kırpılır) · `assets-ham/harita/<bolge>/<ad>.png|jpg|webp` (Gemini ham çıktısı; referanstan önce gelir) · `public/maps/<bolge>/<ad>.webp` (işlenmiş). İşlemek için: `npm run harita-gorsel -- <kimlik> [<kimlik> ...]` (kaynak yoksa mevcut görsel korunur, uyarı verilir; yer tutucu yalnızca görsel hiç yoksa ya da `--yer-tutucu` ile).

| Bölge | Harita | Görsel | Planlanan |
|---|---:|---:|---:|
| Bataklık (`bataklik`) | 5 | 9 | 0 |
| Buzul (`buzul`) | 4 | 8 | 0 |
| Çöl (`col`) | 6 | 11 | 0 |
| Dağ (`dag`) | 5 | 10 | 0 |
| Deniz (`deniz`) | 2 | 4 | 0 |
| Kale (`kale`) | 2 | 2 | 0 |
| Orman (`orman`) | 7 | 12 | 0 |
| Şehir (`sehir`) | 2 | 3 | 0 |
| Yeraltı (`yeralti`) | 3 | 5 | 0 |
| Volkan (`volkan`) | 5 | 5 | 0 |
| Derinlikler (`derinlikler`) | 4 | 4 | 2 |
| Yerleşimler (`yerlesim`) | 8 | 14 | 0 |
| Hapishane Adası (`hapishane`) | 4 | 4 | 0 |
| Kara Malek Krateri (`malek`) | 0 | 0 | 0 |

## Bataklık (`bataklik`)

Klasik bataklık ve Kuyruk 29 Bataklık paketi: Cadının Kampı, Batık Kale, Kütük Adaları, Batık Çukur (21×11; gündüz ve gece).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `batak-adalar` | `batak-adalar` | `bataklik` | `harita/bataklik/batak-adalar.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `batak-cukur` | `batak-cukur` | `bataklik` | `harita/bataklik/batak-cukur.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `batak-kale` | `batak-kale` | `bataklik` | `harita/bataklik/batak-kale.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `batak-kamp` | `batak-kamp` | `bataklik` | `harita/bataklik/batak-kamp.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `bataklik` | `bataklik-klasik` | `bataklik` | `harita/bataklik/bataklik-klasik.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski) |

## Buzul (`buzul`)

Kuyruk 29 Buzul paketi: Karlı Kamp, Buzul Kayalıkları, Açık Buzul, Buz Tapınağı (21×11; gündüz ve gece).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `buzul-acik` | `buzul-acik` | `buzul` | `harita/buzul/buzul-acik.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `buzul-kamp` | `buzul-kamp` | `buzul` | `harita/buzul/buzul-kamp.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `buzul-kayalik` | `buzul-kayalik` | `buzul` | `harita/buzul/buzul-kayalik.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `buzul-tapinak` | `buzul-tapinak` | `buzul` | `harita/buzul/buzul-tapinak.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |

## Çöl (`col`)

Klasik çöl haritası (gündüz, akşam; seçicide gizli) ve K27 Çöl paketi: Gemi Enkazı, Sütun Harabesi, Vaha, Kanyon Nehri (21×11; gündüz ve gece). Kuyruk 32: Serüven yeraltı nehri koridoru (yeralti-nehri; gizli).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `col` | `col-klasik` | `col` | `harita/col/col-klasik.json` | var | var | yok | yok | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `col-gemi-enkazi` | `col-gemi-enkazi` | `col` | `harita/col/col-gemi-enkazi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `col-kanyon-nehri` | `col-kanyon-nehri` | `col` | `harita/col/col-kanyon-nehri.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `col-sutun-harabesi` | `col-sutun-harabesi` | `col` | `harita/col/col-sutun-harabesi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `col-vaha` | `col-vaha` | `col` | `harita/col/col-vaha.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `yeralti-nehri` | `yeralti-nehri` | `col` | `harita/col/yeralti-nehri.json` | var | var | var | var | tamam; kaynak: referans |

## Dağ (`dag`)

Klasik dağ geçidi (yaz, kış) ve Kuyruk 29 Dağ paketi: Geçit Karakolu, Yüksek Kayalıklar, Uçurum Köprüsü, Sessiz Nöbetçi (21×11; gündüz ve gece). Dağ Etekleri Arenası (yalnız v2, seyircili).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `dag` | `dag-klasik` | `dag` | `harita/dag/dag-klasik.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 görsel / 2 varyant |
| `dag-karakol` | `dag-karakol` | `dag` | `harita/dag/dag-karakol.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `dag-kayalik` | `dag-kayalik` | `dag` | `harita/dag/dag-kayalik.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `dag-kopru` | `dag-kopru` | `dag` | `harita/dag/dag-kopru.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `dag-nobetci` | `dag-nobetci` | `dag` | `harita/dag/dag-nobetci.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |

## Deniz (`deniz`)

Ada ve gemi haritaları (güneş, fırtına).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `ada` | `deniz-ada` | `deniz` | `harita/deniz/deniz-ada.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 görsel / 2 varyant |
| `gemi` | `deniz-gemi` | `deniz` | `harita/deniz/deniz-gemi.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 görsel / 2 varyant |

## Kale (`kale`)

Klasik kale, kale ve avlu, Kale Baskını seferi.

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `kale-avlu` | `kale-avlu` | `kale` | `harita/kale/kale-avlu.json` | yok | var | var | var | tamam; kaynak: yok (mevcut görsel elle/eski) |
| `kale-baskini` | `kale-baskini` | `kale` | `harita/kale/kale-baskini.json` | yok | var | var | var | tamam; kaynak: yok (mevcut görsel elle/eski) |

## Orman (`orman`)

Dere Kenarı (klasik orman: gündüz, gece), geniş Orman yolu, Kuyruk 23 Orman paketi: Heykel Gölü, Oduncu Kampı (31×17), Ork Kampı, Kemik Açıklığı (21×11; gündüz ve gece) ve Kuyruk 24 Heykel Mağarası (21×11, yeraltı, karanlık). KADIM-ACIKLIK: Kadim Açıklık (orman-aciklik, yalnız v2 41×21; gündüz ve gece; Kadim Yeşil ejderhanın haritası).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `orman` | `orman-yol` | `orman` | `harita/orman/orman-yol.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 görsel / 2 varyant |
| `orman-heykel-golu` | `orman-heykel-golu` | `orman` | `harita/orman/orman-heykel-golu.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `orman-heykel-magarasi` | `orman-heykel-magarasi` | `orman` | `harita/orman/orman-heykel-magarasi.json` | var | var | var | var | tamam; kaynak: referans |
| `orman-kemik-acikligi` | `orman-kemik-acikligi` | `orman` | `harita/orman/orman-kemik-acikligi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `orman-oduncu-kampi` | `orman-oduncu-kampi` | `orman` | `harita/orman/orman-oduncu-kampi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `orman-ork-kampi` | `orman-ork-kampi` | `orman` | `harita/orman/orman-ork-kampi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `orman-yolu` | `orman-genis-yol` | `orman` | `harita/orman/orman-genis-yol.json` | yok | var | var | var | tamam; kaynak: yok (mevcut görsel elle/eski) |

## Şehir (`sehir`)

Şehir meydanı ve taverna.

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `sehir-meydani` | `sehir-meydani` | `sehir` | `harita/sehir/sehir-meydani.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 görsel / 2 varyant |
| `taverna` | `sehir-taverna` | `sehir` | `harita/sehir/sehir-taverna.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski) |

## Yeraltı (`yeralti`)

Zindan, mağara ve geniş mağara.

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `dungeon` | `yeralti-zindan` | `yeralti` | `harita/yeralti/yeralti-zindan.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 3 görsel / 3 varyant |
| `magara` | `yeralti-magara` | `yeralti` | `harita/yeralti/yeralti-magara.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski) |
| `magara-genis` | `yeralti-magara-genis` | `yeralti` | `harita/yeralti/yeralti-magara-genis.json` | yok | var | var | var | tamam; kaynak: yok (mevcut görsel elle/eski) |

## Volkan (`volkan`)

Klasik Volkan (boss: uyuyan ejderha) ve Volkan Seferi haritaları; ödül sahnesi volkan-hazine (aynı adlı savaş haritası Hazine Odası, yalnız v2).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `isinlanma-salonu` | `volkan-portal-salonu` | `volkan` | `harita/volkan/volkan-portal-salonu.json` | var | var | var | var | tamam; kaynak: referans |
| `kanyon-koprusu` | `volkan-kopru` | `volkan` | `harita/volkan/volkan-kopru.json` | var | var | var | var | tamam; kaynak: referans |
| `lav-tapinagi` | `volkan-tapinak` | `volkan` | `harita/volkan/volkan-tapinak.json` | var | var | var | var | tamam; kaynak: referans |
| `volkan` | `volkan-boss` | `volkan` | `harita/volkan/volkan-boss.json` | yok | var | yok | yok | tamam; kaynak: yok (mevcut görsel elle/eski); 2 varyant |
| `volkanik-demirhane` | `volkan-demirhane` | `volkan` | `harita/volkan/volkan-demirhane.json` | var | var | var | var | tamam; kaynak: referans |

**Sahneler (harita değil):**

| Ad | Görsel | Kaynak referans | İşlenmiş | Veri |
|---|---|---|---|---|
| Volkan Seferi ödül sahnesi | `volkan-hazine` | `harita/volkan/gorsel/volkan-hazine.jpg` | volkan-hazine.webp (178 kB) | data/seferler.json odulSahnesi |

## Derinlikler (`derinlikler`)

Kuyruk 21: Derinlikler yeraltı seferi (dallanan): Mağara Karakolu, Mezar Labirenti, Mantar Mağarası, Lav Salonu; zemin `npm run harita-zemin` + duzeltme/. Planlananlar henüz kaydı olmayan adlar. BUYUK-MAGARA: Büyük Mağara (`derinlikler-buyuk-magara`, yalnız v2, 41×21, karanlık, tavan 60 ft; Purple Worm'lü 15. seviye listesi).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `derinlikler-lav-salonu` | `derinlikler-lav-salonu` | `derinlikler` | `harita/derinlikler/derinlikler-lav-salonu.json` | var | var | var | var | tamam; kaynak: referans |
| `derinlikler-magara-karakol` | `derinlikler-magara-karakol` | `derinlikler` | `harita/derinlikler/derinlikler-magara-karakol.json` | var | var | var | var | tamam; kaynak: referans |
| `derinlikler-mantar-magarasi` | `derinlikler-mantar-magarasi` | `derinlikler` | `harita/derinlikler/derinlikler-mantar-magarasi.json` | var | var | var | var | tamam; kaynak: referans |
| `derinlikler-mezar-labirenti` | `derinlikler-mezar-labirenti` | `derinlikler` | `harita/derinlikler/derinlikler-mezar-labirenti.json` | var | var | var | var | tamam; kaynak: referans |

**Planlanan (kayıt yok):**

| Ad | Kaynak referans | Ham | İşlenmiş |
|---|---|---|---|
| `derinlikler-hazine-odasi` | — | — | bekleniyor |
| `derinlikler-tuzakli-salon` | — | — | bekleniyor |

## Yerleşimler (`yerlesim`)

Kuyruk 34a: yerleşim savaş haritaları (Kral Kalesi önü, avlusu ve taht salonu; kasaba hanı; Saf Kent dış kapısı ve saray avlusu). 21×11 (taht salonu 15×7, tek iç mekân), gündüz ve gece. Serüven yerleşim düğümleri K34b'de bağlanacak. Hisar ve Hendekli Kale (kale-esas-kare, kale-esas-altigen; yalnız v2, gece kapısı kapalı varyantla).

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `beyaz-sehir-dis-kapi` | `beyaz-sehir-dis-kapi` | `yerlesim` | `harita/yerlesim/beyaz-sehir-dis-kapi.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `beyaz-sehir-saray-avlusu` | `beyaz-sehir-saray-avlusu` | `yerlesim` | `harita/yerlesim/beyaz-sehir-saray-avlusu.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `kale-ic-avlu` | `kale-avlu` | `yerlesim` | `harita/yerlesim/kale-avlu.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `kale-onu` | `kale-onu` | `yerlesim` | `harita/yerlesim/kale-onu.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `kale-taht-salonu` | `kale-taht-salonu` | `yerlesim` | `harita/yerlesim/kale-taht-salonu.json` | var | var | yok | yok | tamam; kaynak: referans |
| `kasaba-demirci-tapinak` | `kasaba-demirci-tapinak` | `yerlesim` | `harita/yerlesim/kasaba-demirci-tapinak.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `kasaba-han` | `kasaba-han` | `yerlesim` | `harita/yerlesim/kasaba-han.json` | var | var | var | var | tamam; kaynak: referans; 2 görsel / 2 varyant |
| `kasaba-lagim` | `kasaba-lagim` | `yerlesim` | `harita/yerlesim/kasaba-lagim.json` | var | var | var | var | tamam; kaynak: referans |

## Hapishane Adası (`hapishane`)

Kuyruk 36: Hapishane Adası (Serüven, Büyük suç zinciri): Hücre Platformu, Dış Halka, Müdür Kulesi, İskele. 21×11, tek loş varyant (mavi fenerli karanlık); seçicide gizli. Görseller harita/hapishane/gorsel/; zemin görsellerden okundu.

| Kimlik | Ad | Bölge | JSON | Görsel (jpg) | Webp | Önizleme | Prompt | Durum |
|---|---|---|---|---|---|---|---|---|
| `hapishane-dis-halka` | `hapishane-dis-halka` | `hapishane` | `harita/hapishane/hapishane-dis-halka.json` | var | var | var | var | tamam; kaynak: referans |
| `hapishane-hucre-platformu` | `hapishane-hucre-platformu` | `hapishane` | `harita/hapishane/hapishane-hucre-platformu.json` | var | var | var | var | tamam; kaynak: referans |
| `hapishane-iskele` | `hapishane-iskele` | `hapishane` | `harita/hapishane/hapishane-iskele.json` | var | var | var | var | tamam; kaynak: referans |
| `hapishane-mudur-kulesi` | `hapishane-mudur-kulesi` | `hapishane` | `harita/hapishane/hapishane-mudur-kulesi.json` | var | var | var | var | tamam; kaynak: referans |

## Kara Malek Krateri (`malek`)

Görev MALEK-HARITA-V2: Kara Malek'in yedi hâlinin savaş haritaları (yalnız v2, 35×18, hexFeet 3, tek aydınlık varyant). Kimlik = Malek'in kâğıt kimliği (malek-<hâl>). Görseller depo dışı assets-ham/harita-v2/malek/. Boss'suz ara harita: Vaat Edilen Bahçe (malek-teklif).
