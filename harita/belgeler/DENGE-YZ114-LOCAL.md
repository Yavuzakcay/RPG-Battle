# DENGE-YZ114-LOCAL: YZ-DUZELT FAZ 2, yerelde biten satırlar (geçici; 2026-11-29)

Görev YZ-DUZELT (kural sürümü 114) FAZ 2 ölçümü yerelde kullanıcı kararıyla durduruldu; kalan satırlar bulutta paralel oturumlarda
ölçülecek. Burada yalnız **tamamen biten** satırlar var. Dal `yz-duzelt` (FAZ 1 commit'i `4c973dd8` sonrası; araç değişiklikleri bu
commit'te: `sim:boss --senaryo`, `sim:a2 --kural-surumu`). Ortam: Windows, 8 mantıksal çekirdek; boss ve genel işler aynı anda koştu
(süreler yük altında). Hedefler: Mora ve Tarvok Normal'de parti kazanımı %25–40; genel satırlarda %10 puandan büyük kayma işaretlenecek.

## Biten satırlar

### Boss (`npm run sim:boss -- 100 --boss <id> --zorluk normal --kural-surumu <113|114> --senaryo <col|magara>`)

| Boss | Senaryo | Sürüm | Parti kazanımı | Ort. tur | Süre |
|---|---|---|---|---|---|
| Mora | Çöl (`col`, açık) | 113 | %100 (100/100) | 2,3 | 332 sn |
| Mora | Çöl (`col`, açık) | 114 | %100 (100/100) | 2,1 | 613 sn |
| Mora | Mağara (`magara`, kapalı) | 113 | %100 (100/100) | 2,4 | 320 sn |

Mora: YZ düzeltmesi tek başına sonucu değiştirmedi (BOSS-TANI'daki dayanıklılık kök nedeni: 145 HP / AC 17, eşliksiz, ilk turdan
menzilli odak ateşi). 114'te koşu süresi ≈ 1,8 kat (bonus konsantrasyon karşılaştırması iki ek aday değerlendirmesi yapıyor; YZ süresi
ölçülmedi, `sim:yz-sure` ile bakılmalı).

### Genel (`KURAL_SURUMU=<113|114> npm run sim -- 100 col kale magara orman --seviye <N> --parti <standart|buyucu> --is 4`)

Seviye 1, standart parti, **113**:

| Senaryo | Parti kazandı | Berabere | Ort. tur | Ort. ölen PC |
|---|---|---|---|---|
| Çöl — Gündüz | %70 | %2 | 9,4 | 1,06 |
| Kale — Gündüz (Kale ve avlu) | %98 | %0 | 6,4 | 0,12 |
| Mağara — karanlık | %55 | %0 | 6,2 | 0,68 |
| Orman | %74 | %0 | 6,2 | 0,59 |

## Bitmeyen satırlar (bulutta koşulacak)

| Satır | Durum | Komut |
|---|---|---|
| Mora, Mağara, 114 | yerelde `bossRun` hâlâ koşuyor (sonuç bu belgede yok) | `npm run sim:boss -- 100 --boss mora --zorluk normal --kural-surumu 114 --senaryo magara` |
| Tarvok, Çöl / Mağara, 113 / 114 (4 satır) | başlamadı (yerel boss döngüsü sırada; sonuç bu belgede yok) | `npm run sim:boss -- 100 --boss tarvok --zorluk normal --kural-surumu <113\|114> --senaryo <col\|magara>` |
| Hex, Çöl, 114 (yalnız çökmesizlik) | başlamadı | `npm run sim:boss -- 10 --boss hex --zorluk normal` |
| Genel seviye 1 standart, 114 | yarıda kesildi | `KURAL_SURUMU=114 npm run sim -- 100 col kale magara orman --seviye 1 --parti standart` |
| Genel seviye 3 ve 5 standart, 113 / 114 | başlamadı | `KURAL_SURUMU=<113\|114> npm run sim -- 100 col kale magara orman --seviye <3\|5> --parti standart` |
| Büyücü partisi seviye 5, 113 / 114 | başlamadı | `KURAL_SURUMU=<113\|114> npm run sim -- 100 col kale magara orman --seviye 5 --parti buyucu` |
| A2 seviye 7 Normal, 113 / 114 | başlamadı | `npm run sim:a2 -- 100 --seviye 7 --zorluk normal --kural-surumu <113\|114>` |

PowerShell'de ortam değişkeni: `$env:KURAL_SURUMU=114; npm run sim -- …`.

**Kapsam notu (ONAY BEKLİYOR):** görev genel ölçümde "bütün senaryolar" diyordu. 74 senaryonun tamamıyla ilk deneme yerelde çok yavaştı
(seviye 1, 113: 37 dakikada ~13. senaryo; 8 koşu ≈ 20 saat) ve durduruldu, sonuç kaydedilmedi. Yerelde 4 çekirdek senaryoya
(Çöl, Kale, Mağara, Orman) inildi. Bulutta tam liste için senaryo kimliklerini vermeden `npm run sim -- 100 --seviye N --parti P`
koşulabilir.
