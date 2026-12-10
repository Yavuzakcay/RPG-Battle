# ARENA-SEYIRCI kesim raporu

`node scripts/seyirci-kesim.mjs` üretir; elle düzenlenmez. Sayfa başına ızgara sayımı ve hatalı kareler (boş, kenara değen, alanı satır ortancasından %40+ sapan).

Çıktı hücresi 104×96 px (kolon = kare, satır = seyirci).

| sayfa | boyut | ızgara (sayılan) | kare | hatalı | atlas |
|---|---|---|---|---|---|
| a-on | 1449×2576 | 4×8 | 32/32 | 0 | 118 kB |
| a-arka | 1449×2576 | 4×8 | 32/32 | 0 | 111 kB |
| b-on | 1449×2576 | 4×8 | 32/32 | 0 | 115 kB |
| b-arka | 1449×2576 | 4×8 | 32/32 | 0 | 109 kB |

## Ön ↔ arka eşleşmesi

- a-on ↔ a-arka: veride satır sırası aynı; görsel denetim (ton histogramı + silüet, en iyi bire bir eşleme) 8/8 satır kendi sırasıyla eşleşti
- b-on ↔ b-arka: veride satır sırası aynı; görsel denetim (ton histogramı + silüet, en iyi bire bir eşleme) 8/8 satır kendi sırasıyla eşleşti

## Hatalı kareler

Yok.

## Göz notları

- a-arka: satır 1 (Human): kare 1'de saç açıktı, kare 2–4'te at kuyruğu (döngüde saç değişiyordu); düzeltildi 2026-12-10: sayfa yeni sürümle değişti, kare 1 de at kuyruklu
