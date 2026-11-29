# DENGE-YZ114-C: YZ-DUZELT (114) boss dengesi, 113 ↔ 114 (2026-11-29)

Yalnız ölçüm; kod ve veri değişmedi. Taban `yz-duzelt` `5e7efa4d` (FAZ 1 `4c973dd8` + FAZ 2 araç bayrakları). Standart parti, seviye 20, Normal, tohum 1–100 (Hex 1–10).
Komut eşdeğeri: `npm run sim:boss -- 100 --boss <mora|tarvok> --zorluk normal --kural-surumu <113|114> --senaryo <col|magara>`.
Sayaçlar için `bossRun` ile aynı döngüyü (`setupBattle` + `playBattle`, aynı tohumlar) koşan geçici bir betik kullanıldı (depoya girmedi);
2 tohumluk karşılaştırmada `sim:boss` ile aynı sonucu verdi, her savaşın `kuralSurumu` istenen sürümdü. Kapalı harita: Mağara (`magara`, karanlık;
DENGE-YZ114-LOCAL ile aynı seçim). Bulut ortamı, 4 çekirdek, 4 iş paralel (süreler yük altında).

| Boss | Harita | Sürüm | Parti kazanımı | Zaman aşımı | Ort. tur | Mora 5+ yuva (toplam / harcanan savaş) | Tarvok Dairesel Yıkım | Tarvok yakın saldırı (toplam / tur başı) | Süre |
|---|---|---|---|---|---|---|---|---|---|
| Mora | Çöl | 113 | %100 | 0 | 2,3 | 0 / 0 | – | – | 140 sn |
| Mora | Çöl | 114 | %100 | 0 | 2,1 | 109 / 89 | – | – | 215 sn |
| Mora | Mağara | 113 | %100 | 0 | 2,4 | 0 / 0 | – | – | 160 sn |
| Mora | Mağara | 114 | %100 | 0 | 2,2 | 89 / 72 | – | – | 212 sn |
| Tarvok | Çöl | 113 | %66 | 12 | 12,6 | – | 49 | 2185 / 1,74 | 400 sn |
| Tarvok | Çöl | 114 | %81 | 3 | 9,0 | – | 77 | 1887 / 2,09 | 447 sn |
| Tarvok | Mağara | 113 | %60 | 4 | 11,0 | – | 200 | 3051 / 2,78 | 412 sn |
| Tarvok | Mağara | 114 | %76 | 2 | 9,5 | – | 198 | 2417 / 2,55 | 548 sn |
| Hex | Çöl | 113 | %0 (10 tohum) | 10 | 31 (sınır) | – | – | – | 146 sn |
| Hex | Çöl | 114 | %0 (10 tohum) | 10 | 31 (sınır) | – | – | – | 159 sn |

Hex: iki sürümde de çökme yok (yenilmez tasarım; kazanma oranı amaç değil). Zincirli Mermi (Tarvok, aynı 2 kullanımlık kaynak): Çöl 145 → 123, Mağara 0 → 0.

## Yorum

- **Mora:** 114'te 5+ yuva harcaması gerçekten başladı (savaşların %89 / %72'sinde), ama savaş 2 turda bittiği için sonuç değişmedi: %100, hedef %25–40'ın çok dışında.
  Kök neden BOSS-TANI'daki gibi dayanıklılık (eşliksiz, 145 HP / AC 17, partinin ilk turdan odak ateşi); YZ kararı bunu çözemez.
- **Tarvok:** 114 partiyi güçlendirdi (+15 / +16 puan), zaman aşımları azaldı (12 → 3, 4 → 2). Boss tarafında Dairesel Yıkım Çöl'de arttı (49 → 77),
  tur başı yakın saldırı Çöl'de arttı, Mağara'da azaldı; kazanç parti YZ'sinden (konsantrasyon/yuva seçimi) geliyor. İki haritada da hedefin üstünde (%76–81).
- 114 koşuları ≈ 1,1–1,5 kat yavaş (Mora en çok).

## Ayar önerisi (UYGULANMADI; kullanıcı kararı ve ayrı MORA / TARVOK görevi gerekir; sayılar ölçülmedi)

- **Mora (öncelik):** 2 turda düştüğü için tek ayar yetmez. (1) Eşlik eden 2–3 ön hat yaratığı (odak ateşini bölmek için; Wizard'ın arkada kalabileceği koruyucu),
  (2) Faz 2 geçici canı yarı can eşiğinde ≈ maxHp'nin %50'si, (3) Legendary Resistance 3 + turda 2–3 efsanevi eylem (yoksa ekle). Önce yalnız (1) ile 100 tohum ölçülmeli.
- **Tarvok:** hedefe ≈ 40 puan uzak. Faz 2 geçici canı (≈ maxHp'nin %30'u) ya da +1 Legendary Resistance; tek eşlikçi (ör. menzilli destek) ikincil seçenek.
  Çöl'de Zincirli Mermi Dairesel Yıkım'la aynı 2 kullanımı paylaşıyor: kaynak 2 → 3 de denenebilir.
- Ölçüm: her öneri tek tek, 114'te, Çöl + Mağara, 100 tohum (`sim:boss -- 100 --boss <id> --zorluk normal --senaryo <col|magara>`).
