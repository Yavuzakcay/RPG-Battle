# Kara ejderha araştırması (Görev DENGE-SIFIR, 2026-12-10)

Soru (RENKLI-KADIM-DENGE-2 açığı 1): Kara ailesi dört evrede de hazırlıklı ve hazırlıksız kolda %100; savaşlar 3–5 turda bitiyor.
Asit direnci tek neden değil. Hata mı?

**Sonuç: iki ayrı neden var.**

1. **Yetişkin ve Kadim: yapay zekâ hatası (düzeltildi, kural sürümü 138).** Değerlendirici (Y1 `ai/preview.ts` `effectWeight`)
   Acid Arrow'un yalnız gecikmeli hasar taşıyan süren etkisini (`afterHit.delayed`) tanımadığı için varsayılan etki değeri
   (`etkiDegeri` 0,25 × hedefin tehdidi × beklenen tur) veriyordu. Kadim Kara'da Acid Arrow adayı 457 puan aldı (hasar 13,8;
   "zayıflatma" 254,6; "tekil kontrol" 190,9), Asit Nefesi 61 puan (hasar 57,7). Ejderha nefes ve Multiattack yerine her tur
   Acid Arrow attı. SRD'de Acid Arrow'u (ve Vitriolic Sphere'i) yalnız Yetişkin ve Kadim Kara Spellcasting'le kullanır; başka
   canavarda yok (taramada `delayed`/`ongoing` etkili büyüler: Acid Arrow, Vitriolic Sphere, Searing Smite, Ensnaring Strike;
   canavar büyü listesinde yalnız Kara). Bu yüzden yalnız Kara Yetişkin/Kadim etkilendi.
   **İkinci kısım (aynı sürüm):** düzeltilen değerlendiriciyle de iki Yetişkin Kara %100 kaldı. Nedeni Multiattack planı:
   erişimde düşman yokken `data/multiattack.json` `replace` saldırıları yerine geçen büyüye indiriyor (Yetişkin/Kadim Kara'da
   tek Acid Arrow, ort. 5 hasar). Yapay zekâ bu "uzaktan Multiattack"ı yürüyüp üç Rend vurmaktan iyi buluyordu, çünkü yürüme
   adayı yalnız hareket olarak puanlanıyor. Bataklık Kampı'nda 2 Yetişkin Kara, 6 tohum: 12 Vitriolic Sphere (ort. 29,8),
   5 nefes (ort. 32,6), 28 Multiattack (ort. 5,3 hasar); aynı yerde Yetişkin Yeşil 50 Multiattack (ort. 12,9). Bütün Yetişkin
   ve Kadim renkli ejderhaların planında böyle bir büyü var (Mavi Shatter, Pirinç/Kızıl Scorching Ray, Bronz/Altın Guiding Bolt,
   Bakır/Yeşil Mind Spike, Gümüş Ice Knife); en çok Kara'yı vuruyordu (Acid Arrow'un düşük ve tek hedefli hasarı).
   **Düzeltme:** 138+'da Multiattack planı yalnız büyüden oluşuyorsa ve canavarın hareketi kalmışsa yapay zekâ önce düşmana
   bitişik, güvenli en ucuz `yerAday` (8) yeri dener; oradaki en iyi aday şimdikinin `oran` (1,25) katı + 1'i geçiyorsa yürür
   (`ai.ts`, `data/yapay-zeka.json` `dengeSifir`). Aynı tohumda düzeltmeden sonra ejderhalar 2. turdan itibaren Rend'le
   Multiattack yapıyor ve savaş 12 tur sürüyor (önce 3–5).
2. **Yavru ve Genç: hata yok, ayarsız bırakılmış satırlar.** RENKLI-KADIM-DENGE'de Kara satırları tek ejderhayla bırakılmıştı
   (o turda kopya yığını basamak atlıyordu). SRD verisiyle tek ya da iki Kara diğer zayıf ailelerle aynı yerde: Asit Nefesi 5 ft
   çizgi (çoğunlukla 1–2 hedef), Genç 127 HP; hazırlıklı kolda parti asit direnciyle nefesin ve Rend'in asit payını yarılar.

## Ölçümler (k18-fighter + k18-wizard ortalaması)

### Neden 1: tek tohumda Kadim Kara'nın kararları (Orman, 20. seviye, 6 tohum, hazırlıksız)

| Kural sürümü | Asit Nefesi | Multiattack | Acid Arrow | Vitriolic Sphere | Parti kazanımı | Ort. tur |
|---|---:|---:|---:|---:|---:|---:|
| 136 (önce) | 1 kez (ort. 156 hasar) | 0 | 11 kez (ort. 16) | 1 | 6/6 | 2,5 |
| 137 (sonra; birleştirmede 138) | 7 kez (ort. 79) | 5 kez (ort. 66) | 2 kez (ort. 26) | 1 | 6/6 | 3,2 |

Aynı durumda Kadim Yeşil (136) 7 kez Zehir Nefesi (ort. 125) ve 9 kez Mind Spike kullanıyor: Mind Spike etkisi tanınan alan
taşıdığından şişmiyor.

### Neden 2: harita ve aile çaprazı (2 Genç, 7. seviye, 40 tohum)

| Ejderha | Harita | Hazırlıklı | Hazırlıksız |
|---|---|---:|---:|
| 2 Genç Kara | Bataklık Kampı | %100 | — |
| 2 Genç Kara | Kemik Açıklığı | %99 | %92 |
| 2 Genç Kara | Çöl | %99 | %83 |
| 2 Genç Yeşil | Bataklık Kampı | %99 | %71 |
| 2 Genç Yeşil | Kemik Açıklığı | %99 | %80 |
| 2 Genç Mavi | Bataklık Kampı | %58 | %27 |

Harita belirleyici değil (Kara üç haritada %99–100); Kara Genç, Yeşil Genç ile aynı güçte. Hazırlıklı kolun asit/zehir direnci
büyük fark yaratıyor (Yeşil %71–80 → %99), Mavi'nin yıldırımına karşı da (%27 → %58). Kara'ya özgü hata yok.

## Düzeltme

- **Kural sürümü 138** (`src/battle/dengeSifirSurum.ts` `DENGE_SIFIR_VERSION`): `effectWeight(e, dotZero)` 138+ savaşta yalnız
  `delayed`/`ongoing` hasar taşıyan etkiye 0 verir (hasarı zaten "hasar" kalemi sayar); denetim alanı (dezavantaj, hız…) taşıyan
  etki aynen değerlenir. Aynı sürümde yalnız büyüye inmiş Multiattack'ta yakın dövüşe yürüme (`ai.ts`, `data/yapay-zeka.json`
  `dengeSifir`). Yalnız yapay zekâ kararı; kural ve olay biçimi aynı. 137 ve altı kayıt/replay aynen. Test
  `src/battle/dengeSifir.test.ts`.
- Canavar verisi (`data/monsters.json`) değişmedi. Kara satırları eşlikçiyle aralığa çekildi (DENGE.md DENGE-SIFIR).

## Son durum (kural sürümü 138, 100 tohum, hazırlıklı kol)

| Evre | Normal | Kolay | Önce (RENKLI-KADIM-DENGE-2 raporu, hazırlıksız kol) |
|---|---:|---:|---|
| Yavru | %75 | %80 | %100 |
| Genç | %68 | %81 | %100 |
| Yetişkin | %55 | %76 | %100 |
| Kadim | %40 | %85 | %100 |

Hedefler: Yavru %70–80, Genç %65–70, Yetişkin %50–65, Kadim %30–50 (Normal), Kolay %70–85. Listeler ve Kolay desteği DENGE.md DENGE-SIFIR tablosunda.
