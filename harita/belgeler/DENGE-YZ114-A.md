# DENGE-YZ114-A: YZ-DUZELT ölçümü (113 → 114, 2026-11-29)

Ne ölçüldü: aynı tohumlarla 100 savaş, Çöl (`col`) ve Kale (`kale`), Normal; `KURAL_SURUMU=113|114 npm run sim -- 100 col kale --seviye N --parti P --is 2` ve `npm run sim:a2 -- 100 --seviye 7 --zorluk normal --senaryo col,kale --kural-surumu 113|114` (sim:a2 tur çıktısı vermiyor). Bulut, 4 çekirdek; dal `yz-duzelt` 5e7efa4d. Kod/veri değişmedi; build/check:harita/check:ses gerekmedi, çalıştırılmadı. 113 Çöl/Kale sv1 yereldeki DENGE-YZ114-LOCAL ile aynı (70/98).
Biçim: kazanma 113 → 114 (puan), ort. tur 113 → 114; ⚠ = >10 puan kayma, ✗ = 114'te %45–65 dışında.
- Std sv1: Çöl 70 → 71 (+1), 9,4 → 8,9 ✗ · Kale 98 → 100 (+2), 6,4 → 6,4 ✗
- Std sv3: **Çöl 49 → 37 (−12) ⚠✗**, 11,8 → 11,6 · Kale 91 → 96 (+5), 6,7 → 6,5 ✗
- Std sv5: Çöl 76 → 78 (+2), 8,3 → 8,2 ✗ · Kale 37 → 37 (0), 8,2 → 8,7 ✗
- Büyücü sv5: Çöl 100 → 100 (0), 4,0 → 3,4 ✗ · Kale 99 → 100 (+1), 7,0 → 6,0 ✗
- A2 sv7: klasik Çöl 40 → 32 (−8) ✗, **Kale 46 → 57 (+11) ⚠**; **karma Çöl 2 → 14 (+12) ⚠✗**, Kale 0 → 1 ✗; ateş Çöl 65 → 67 (+2) ✗, Kale 81 → 89 (+8) ✗
Özet: 114 kaymaları çoğunlukla parti lehine ve küçük; tek parti aleyhine büyük kayma Çöl sv3 (−12; düşman tarafı da 114 YZ'si kullanıyor, tekil/grup kipi ve odak ateşi olası neden). Aralık dışılık 113'te de vardı (YZ'den bağımsız liste sorunu).
Öneriler (deneme yapılmadı): Çöl sv3 listesine bir hafif düşman eksiltmeyi dene; Kale sv5 (%37) listesini hafiflet; Kale sv1/sv3, büyücü sv5 ve A2 ateş için düşman eklemeyi dene; A2 karma (%1–14) parti kurgusunu ayrı incele (liste değil); Mağara/Orman ve boss satırları (DENGE-YZ114-LOCAL "Bitmeyen") ayrıca ölçülmeli.
