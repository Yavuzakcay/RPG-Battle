# Orman Açıklığı (açık ejder haritası) planı

Durum: **plan, kod yok** (2026-12-17, kullanıcı yanıtları ve görsellerle güncellendi). Uygulama kullanıcı onayından sonra ayrı PR'da.

## 1. Neden

- Kadim Yeşil (`ancient-green-dragon`) geçici olarak Oduncu Kampı'nda (`orman-oduncu`, 52×28). V2-KILIT-B2 Orman kaydının notu:
  "Orman'a kendi ejder haritası yapılınca değişecek".
- Patika (`orman`, v2 25×12) Gargantuan'ın en küçük ızgarasının (3 ft'te 35×18) altında; motor gövdeyi 37 yerine 19 altıgene kırpar.

## 2. Hedef

Yeni v2 harita **Orman Açıklığı** (EN *Forest Clearing*), düz **açık** harita (yuva değil; yuva yalnız Lav Gölü'nde). Kimlik
**`orman-aciklik`**, dosya tabanı aynı, bölge `orman`. v1'i yok; Ejder Mezarı (`col-ejder-mezari`) gibi ızgara dosyasındaki `harita`
bloğu ve `yerler` poligonlarıyla derlenir (`derle.ts` `derleYeni`).

- **Görseller:** gündüz + gece, 2:1, **aynı kadraj** (iki görsel üst üste aynı; `hiza` gerekmez). Ölçüm kullanıcının gönderdiği
  2000×1000 kopyalardan; ham görselin pikseli farklı (oran 2:1 sabit): ızgara koordinatları 2000×1000 referansında yazılır, derleme
  ölçekler (§5).
- **Varyantlar:** `gunduz`, `gece` (gece ışığı görselde yok: ay ışığı açıklığın ortasında, ayrı ışık kaynağı yazılmaz).
- **Yeni mekanik yok.**

## 3. Izgara: **41×21 (861 hücre)**

Kural: ortadaki açık alanın çapı en az 10 hücre, Gargantuan (37 hücre, 7 geniş) rahat sığar, 2:1 orana uyan en küçük ızgara
(sütun : satır = 2 : 1, Lav Gölü 62×31 gibi; adaylar 41×21 … 52×26).

- **Ölçüm:** 41×21'de hücre ≈ 48,8 × 47,6 px (2000×1000 kopyada). Açıklığın çimenli kısmı yatayda ≈ 520–1480 px (≈ 20 sütun), dikeyde
  ≈ 250–760 px (≈ 11 satır). 10 hücre çaplı daire (yarıçap 5, 91 hücre) ve Gargantuan gövdesi tamamen çimende; ağaç, kaya ya da kütüğe
  değmiyor. Daha büyük aday gerekmiyor.
- **G çapası:** sütun **21**, satır **11** (1 tabanlı). Gövde: sütun 18–24, satır 8–14.

Bölgeler (1 tabanlı sütun, satır; yaklaşık, derlemede poligonla kesinleşir):

| Öğe | Görsel (2000×1000 px) | Izgara | Zemin |
|---|---|---|---|
| Açıklık (çimen) | 520–1480, 250–760 | 11–30, 6–16 | düz |
| Patikalar (4 ağız: kuzeybatı, kuzeydoğu, doğu, güney) | — | kenarlar | düz |
| Dere ve şelalecik | 0–600, 560–1000 (çapraz) | 1–12, 12–21 | sığ su `w`; basamak taşları düz |
| Kütük (kuzey) | 1130–1300, 180–270 | 24–27, 4–6 | kütük siperi `k` |
| Kütük (güney) | 1100–1250, 820–920 | 23–26, 18–20 | kütük siperi `k` |
| Yosunlu kaya (kuzey) | 690–800, 180–240 | 15–17, 4–5 | yarı engel |
| Ağaç gövdeleri | görselden | — | engel (yalnız taban; taç görsel) |
| Sık orman (kenarlar) | görselden | — | engel / harita dışı |
| Çalılık | görselden | — | gizlenme yeri (`hide`) |
| Küçük taşlar, otlar | — | — | süs |

- **Başlangıç bölgeleri:** parti güney patika ağzı (sütun 19–24, satır 17–21); düşman (Kadim Yeşil + eşlik edenler) açıklık, G çapası
  bölgenin içinde (otomatik yerleşim Gargantuan'ı açıklığa koyar; Lav Gölü'ndeki "uyanık savaşta düşman bölgesine kondu" ⚠ burada
  olmamalı, test denetler).

## 4. Bağlanacak satırlar (kullanıcı kararı)

| Satır | Bugün | Plan |
|---|---|---|
| Kadim Yeşil (`ancient-green-dragon`) Normal + Kolay | Oduncu Kampı (geçici) | **Orman Açıklığı** (ikisi aynı harita) |
| Yetişkin Yeşil (`adult-green-dragon`) | Patika (20. seviye listesi Adult Green + Troll) | **Değişmez** |
| Genç / Yavru Yeşil | Kemik Açıklığı, Patika gecesi | Değişmez |

Orman'da başka Gargantuan satırı yok. Bölge üreteci Orman için Patika'da kalır.

## 5. Dosyalar (Plan B: görselli derleme kullanıcıda, Ejder Mezarı gibi)

| Dosya | Kim | Not |
|---|---|---|
| `assets-ham/harita-v2/orman/orman-aciklik` (`.jpg`, `.jpeg`, `.png` ya da `.webp`) | kullanıcı | gündüz ham görsel (depo dışı), oran 2:1, boyut serbest |
| `assets-ham/harita-v2/orman/orman-aciklik-gece` (aynı uzantılar) | kullanıcı | gece ham görsel, gündüzle aynı boyut |
| `harita/orman/izgara/orman-aciklik.json` | ben | ızgara + `harita` bloğu; `gorseller[].dosya` uzantısız `orman/orman-aciklik`, `orman/orman-aciklik-gece`; `boyut` [2000, 1000] referansı |
| `harita/orman/izgara/orman-aciklik.harita.json` | ben (`npm run v2-derle -- orman-aciklik`) | derlenmiş harita, elle düzenlenmez |
| `public/maps/orman/orman-aciklik-v2.webp` | kullanıcı (`npm run v2-derle -- orman-aciklik --gorsel`) | gündüz oyun görseli |
| `public/maps/orman/orman-aciklik-gece-v2.webp` | kullanıcı (aynı komut) | gece oyun görseli |

**Derleme betiği değişikliği (uygulama PR'ında, küçük; Büyük Mağara planıyla ortak):** `scripts/lib/v2-gorsel.ts` `gorselYaz`:
`dosya` uzantısızsa sırayla `.jpg`, `.jpeg`, `.png`, `.webp` aranır; ham görselin boyutu `boyut`tan farklı ama oranı aynıysa
(≤ %0,5 fark) ızgara köşeleri ve poligonlar ham boyuta ölçeklenir, oran farklıysa bugünkü gibi hata. Mevcut haritalarda davranış
değişmez (test). Görsel gelene dek derleme testi Ejder Mezarı gibi yalnız "görsel yok" adımını atlar.

## 6. Uygulama adımları (onaydan sonra)

1. `harita/orman/izgara/orman-aciklik.json`: `izgara` (41×21, 4 köşe), `maske`, `engeller`, `yariEngel`, `zemin` (§3 tablo), `yerler`
   (başlangıçlar), `harita` bloğu (`name` "Orman Açıklığı", `nameEn` "Forest Clearing", `environmentId: orman`, `hide`, `variants:
   gunduz, gece`), `durum: onayli`; derleme.
2. Bölge listesi (`harita/_ortak/harita-bolgeleri.json`, Orman) ve görünen adlar TR/EN.
3. Senaryo `data/sim-senaryolar.json` `orman-aciklik`, `data/sim-boss.json` `ancient-green-dragon` → yeni senaryo; eski ölçümler
   `bekliyor` listesine gerekçesiyle; `data/monster-ortamlari.json` senaryodaki düşmanlara yeni kimlik (balance.test).
4. Testler: Gargantuan 37 hücre kırpmasız kurulur, G çapası açıklıkta; parti ve ejderha karşılıklı yürür (`ejderBiyom.test.ts`
   deseni); bölge denetimi (yeşil → orman); gündüz ve gece aynı ızgara; `check:harita`.
5. 100 tohum ölçüm (Normal + Kolay), kayıt `bossDengeKaydet`; düzeltme yok.

## 7. Sürüm ve Serüven

- Yeni harita, v1'i yok, eski kayıtların açtığı bir haritanın yerine geçmiyor: **kural sürümü ve kayıt sürümü değişmez** (Ejder Mezarı
  ile aynı; `getMap` yeni kimliği v1 ızgarasında da v2 hâliyle açar).
- Serüven düğümüne **bağlanmaz**; Serüven aşamasında.
