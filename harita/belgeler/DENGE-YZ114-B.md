# DENGE-YZ114-B: YZ-DUZELT (114) denge kayması, Mağara + Orman (2026-11-29, 100 tohum, aynı tohumlar 113 / 114)

**Ölçülen:** `KURAL_SURUMU=<113|114> npm run sim -- 100 magara orman --seviye 1|3|5 --parti standart` ve `--seviye 5 --parti buyucu`; A2 seviye 7 Normal (a2-klasik/karma/ates) `a2Run` ile aynı `measure()` çağrısı, tur ortalaması için depo dışı geçici betikle (`sim:a2` tablosu tur yazmıyor). Kod/veri değişmedi; build, check:harita, check:ses gerekmedi, çalıştırılmadı. Seviye 1/113 satırı DENGE-YZ114-LOCAL ile aynı (tekrarlanabilir).
Biçim: kazanma 113 → 114 (puan), ort. tur 113 → 114. **⚑** = 10 puandan çok kayma; **✗** = 114'te %45–65 dışında.
- Standart S1: Mağara %55 → %49 (−6), 6,2 → 5,8 · Orman %74 → %74 (0), 6,2 → 6,1 ✗
- Standart S3: Mağara %57 → %68 (**+11 ⚑**), 9,8 → 10,0 ✗ (aralıktan yeni çıktı) · Orman %63 → %68 (+5), 7,3 → 6,6 ✗ (yeni çıktı)
- Standart S5: Mağara %79 → %87 (+8), 8,1 → 7,0 ✗ · Orman %69 → %69 (0), 6,1 → 6,2 ✗
- Büyücü S5: Mağara %100 → %100, 3,5 → 3,2 ✗ · Orman %100 → %100, 3,8 → 3,1 ✗
- A2 S7 Normal: klasik Mağara %74 → %71 (−3) ✗, Orman %28 → %31 (+3) ✗ · karma Mağara %46 → %52 (+6; berabere 2 → 6), 13,2 → 15,0 tur, Orman %7 → %11 (+4) ✗ · ateş Mağara %80 → %92 (**+12 ⚑**) ✗, Orman %72 → %75 (+3) ✗
**Sonuç:** 114 partiyi genelde güçlendiriyor (+0…+12 puan; tek düşüş S1 Mağara −6), turlar çoğunlukla kısalıyor; iki ⚑ satırı (S3 Mağara, A2 ateş Mağara), aralıktan yeni çıkan iki satır (S3 Mağara, S3 Orman). Diğer ✗ satırlar 113'te de aralık dışıydı.
**Öneriler (deneme yapılmadı):** S3 Mağara ve Orman `enemies.3` listesine birer düşük CR düşman eklenmesi denenmeli; S5 Mağara listesi zaten güçlendirilmeli (113'te de %79). A2 S7 Orman klasik/karma (%31, %11) için liste hafifletilmeli, ateş partisi için ağırlaştırılmalı: liste tek, parti farkı büyük (karar: parti başına ayrı ölçüt ya da liste). Büyücü S5 %100: liste bu parti için çok hafif (113'ten beri). Karma Mağara'da berabere artışı (6) 114 tekil kipinin uzayan savaşlarına bakılmalı.
