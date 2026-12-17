# Orman açıklığı (açık ejder haritası) planı

Durum: **plan, kod yok** (2026-12-17, kullanıcı yanıtlarıyla güncellendi). Uygulama kullanıcı onayından sonra ayrı PR'da yapılacak.

## 1. Neden

- Kadim Yeşil (`ancient-green-dragon`) geçici olarak Oduncu Kampı'nda (`orman-oduncu`, 52×28). V2-KILIT-B2 Orman kaydının notu:
  "Orman'a kendi ejder haritası yapılınca değişecek".
- Patika (`orman`, v2 25×12) Gargantuan'ın en küçük ızgarasının (3 ft'te 35×18) altında; motor gövdeyi 37 yerine 19 altıgene kırpar.

## 2. Hedef

Yeni v2 harita **Orman Açıklığı**, düz **açık** ejder haritası (yuva değil; yuva yalnız Lav Gölü'nde). Kimlik önerisi
`orman-ejder-acikligi`, dosya tabanı aynı. v1'i yok; Ejder Mezarı (`col-ejder-mezari`) gibi ızgara dosyasındaki `harita` bloğu ve
`yerler` poligonlarıyla derlenir (`derle.ts` `derleYeni`).

- **Görseller:** kullanıcının iki görseli, gündüz ve gece, 2:1. Ham PNG'ler `assets-ham/harita-v2/orman/` (depo dışı). Gece aynı
  ızgarayı kullanır; gece karesi gündüzle üst üste gelmezse Orman paketindeki gibi `hiza` (ölçek + kayma) yazılır.
- **Varyantlar:** `gunduz` ve `gece` (Orman paketinin öbür haritaları gibi; gece ışıkları görselde ne varsa ona göre).
- **Yeni mekanik yok.** Zemin harfleri mevcut tablodan: ağaç/sık orman engel ya da yarı engel, çalılık gizlenme yeri (`hide`),
  kütük siperi (`logCover`) görselde kütük varsa, sığ su görselde dere varsa.

## 3. Izgara (görselden ölçülecek)

Kural (kullanıcı): ortadaki açık alanın çapı **en az 10 hücre**, Gargantuan (37 hücre, 7 geniş) rahat sığar; görselin 2:1 oranına uyan
**en küçük** ızgara seçilir.

Lav Gölü'nde (2880×1440, 2:1) ızgara 62×31, yani sütun : satır = 2 : 1; aynı oran kullanılır. Hücre genişliği = görsel eni / sütun
sayısı, bu yüzden en küçük sütun sayısı:

> sütun ≥ 10 × görsel eni / açık alanın piksel çapı

| Izgara | Hücre | Açık alan görsel eninin en az ne kadarı olmalı | Not |
|---|---|---|---|
| 41×21 | 861 | %24,4 | en küçük aday |
| 44×22 | 968 | %22,7 | |
| 46×23 | 1058 | %21,7 | |
| 48×24 | 1152 | %20,8 | |
| 50×25 | 1250 | %20,0 | |
| 52×26 | 1352 | %19,2 | en büyük aday |

- **Seçim:** görselde açık alanın en dar yerdeki piksel çapı ölçülür, tablodan koşulu sağlayan ilk satır alınır. Ölçüm görselin
  perspektifli düzleminde yapılır (köşeler `izgara.kose`); açıklık dar ekseninde de 10 hücre olmalı.
- **G yeri:** Kadim Yeşil'in çapası açık alanın ortası (yaklaşık sütun C/2, satır R/2; kesin hücre görselden). Gövdenin 37 hücresi
  açık alanda, hiçbiri ağaç/engel değil; test denetler.
- **Başlangıç bölgeleri:** parti batı kenarda, ejderha açıklığın ortasında ya da doğu yarısında. Otomatik yerleşim Gargantuan'ı
  açıklığa koymalı (Lav Gölü'ndeki ⚠ "uyanık savaşta düşman bölgesine kondu" durumu burada olmamalı: düşman başlangıç poligonu
  açıklığı kapsar).
- Kesin boyut, hücre sayısı, açık alan çapı ve G çapası görseller gelince bu bölüme yazılır. **Görseller bu oturuma ulaşmadı**
  (ekler yükleme klasöründe yok); ölçüm için yeniden gönderilmeleri ya da `assets-ham/harita-v2/orman/` dosya adlarının bildirilmesi
  gerekiyor.

## 4. Bağlanacak satırlar (kullanıcı kararı)

| Satır | Bugün | Plan |
|---|---|---|
| Kadim Yeşil (`ancient-green-dragon`) Normal + Kolay | Oduncu Kampı (geçici) | **Orman Açıklığı** (Normal ve Kolay aynı harita) |
| Yetişkin Yeşil (`adult-green-dragon`) | Patika (20. seviye listesi Adult Green + Troll) | **Değişmez** |
| Genç / Yavru Yeşil | Kemik Açıklığı, Patika gecesi | Değişmez |

Orman'daki başka Gargantuan satırı yok (Orman'da yalnız Kadim Yeşil). Bölge üreteci (`data/bolge-karsilasma.json`) Orman haritası
olarak Patika'yı kullanmaya devam eder; değişmez.

## 5. Uygulama adımları (onaydan sonra)

1. Görselleri al, açık alanı ölç, §3'ten ızgarayı seç, kullanıcıya boyut + hücre sayısı + G çapasıyla bildir.
2. Izgara dosyası `harita/orman/izgara/orman-ejder-acikligi.json`: `izgara` (4 köşe), `maske`, `engeller`, `yariEngel`, `zemin`
   poligonları, `yerler` (parti ve düşman başlangıçları), görselde gece `hiza` gerekirse, `harita` bloğu (`name`/`nameEn`,
   `environmentId: orman`, `hide`, `variants: gunduz, gece`), `durum: onayli`.
3. Derleme: `npm run v2-derle -- orman-ejder-acikligi --gorsel` (görsel yokken derleme testi Ejder Mezarı gibi yalnız "görsel yok"
   adımını atlar).
4. Bölge listesi (`harita/_ortak/harita-bolgeleri.json`, Orman) ve görünen adlar TR/EN.
5. Senaryo `data/sim-senaryolar.json` (`orman-ejder`), `data/sim-boss.json` `ancient-green-dragon` → yeni senaryo; eski ölçümler
   `bekliyor` listesine gerekçesiyle. `data/monster-ortamlari.json`: senaryodaki düşmanların ortamına yeni kimlik (balance.test).
6. Testler: Gargantuan tam gövdeyle (37 hücre, kırpmasız) kurulur, parti ve ejderha karşılıklı yürür (`src/sim/ejderBiyom.test.ts`
   deseni), bölge denetimi (yeşil → orman) geçer; gece ve gündüz aynı ızgara; `check:harita`.
7. 100 tohum ölçüm (Normal + Kolay), kayıt `bossDengeKaydet`. Düzeltme yok, sonuç kullanıcıya.

## 6. Sürüm

Yeni harita, v1'i yok, eski kayıtların açtığı bir haritanın yerine geçmiyor: **kural sürümü ve kayıt sürümü değişmez** (Ejder Mezarı
ile aynı; doğrulandı: `getMap` yeni kimliği v1'de de v2 hâliyle açar, eski kayıtlarda bu kimlik yok).

## 7. Serüven

Serüven düğümüne **bağlanmaz** (kullanıcı kararı); Serüven aşamasında ele alınır. Yalnız Game Master seçicisi ve sim.
