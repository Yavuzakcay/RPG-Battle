# DENGE-YZ114-HEDEF: Mora ve Tarvok, dengi 4 kişilik partiye karşı (2026-11-29)

Yalnız ölçüm; boss kâğıdı, profil ve motor değişmedi. Kullanıcı kararı: Mora'nın dengi 14–16. seviye, Tarvok'un dengi 10–12. seviye
4 kişilik parti; önceki ölçüm (5 kişilik 20. seviye `standart`, 5. seviye kâğıdıyla) yanlıştı (DENGE-YZ114-C geçersiz sayılmalı).

## Parti `boss-hedef` (`data/sim-partiler.json`; üyeler `bh-*`, mevcut üyelerin kopyası, diğer partiler etkilenmez)

Tank **Bor** (Dwarf Fighter, Champion; Chain Mail + kalkan, Longsword; 7. seviye ikinci Fighting Style, ASI 4/6/8/12/14/16, 10+ beş, 16'da altı ustalık),
şifacı **Tavi** (Human Cleric, Life; Half Plate + kalkan; + Light, Guardian of Faith, Heal 11, Fire Storm 14, Holy Aura 15),
büyücü **Mira** (High Elf Wizard, Evoker; + Poison Spray, Wall of Force, Chain Lightning 11, Disintegrate + Delayed Blast Fireball 14, Sunburst 15,
Finger of Death + Globe of Invulnerability 16), vuruşçu **Sela** (Halfling Rogue, Thief; Rapier + Shortbow; ASI 4/8/10/12/16).
Bütün yuvalar ASI, büyüler tablo kadar; büyülü eşya yok. Denetim testi (`src/sim/balance.test.ts` "partiler eksiksiz") 10/11/12/14/15/16'yı
ve bütün seviye yuvalarını kapsar (Bor'un 7. seviye Fighting Style yuvası bu testle bulundu).

| Seviye | 10 | 11 | 12 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|
| Ort. can / AC | 86 / 16,3 | 94 / 16,3 | 114 / 16,3 | 136 / 16,3 | 146 / 16,3 | 159 / 16,5 |
| Partinin tur başı hasarı (bossa; Çöl 114) | 17 | 19 | 21 | 57 | 57 | 55 |

## Ölçüm (Normal, tohum 1–100; Hex 1–10)

`npm run sim:boss -- 100 --boss <mora|tarvok> --zorluk normal --parti boss-hedef --seviye <N> --senaryo <col|magara> --kural-surumu <113|114>`
(bu görevde eklenen `--seviye` bayrağı). Sayaçlar aynı döngüyü ve tohumları koşan geçici bir betikle (depoya girmedi; 2 tohumda `sim:boss` ile aynı sonuç).
Kapalı harita: Mağara (`magara`, karanlık). Bulut, 4 çekirdek, 4 iş paralel. "Ölen" = savaş başına ortalama ölen karakter (4 üyeden);
"eşya" = boss'un eşya eylemi (`pk:esya:*`) toplamı; Mora 5+ yuva = toplam (harcadığı savaş sayısı).

| Boss | Harita | Sürüm | Seviye | Parti kazanımı | Zaman aşımı | Ort. tur | Ölen | Mora 5+ yuva | Eşya eylemi | Tarvok Dairesel Yıkım / yakın saldırı |
|---|---|---|---|---|---|---|---|---|---|---|
| Mora | Çöl | 114 | 14 | %100 | 0 | 4,0 | 0,00 | 119 (79) | 43 | – |
| Mora | Çöl | 114 | 15 | %100 | 0 | 4,1 | 0,00 | 146 (95) | 56 | – |
| Mora | Çöl | 114 | 16 | %100 | 0 | 4,2 | 0,00 | 174 (99) | 76 | – |
| Mora | Mağara | 114 | 14 | %94 | 2 | 5,8 | 0,09 | 216 (89) | 112 | – |
| Mora | Mağara | 114 | 15 | %96 | 1 | 5,1 | 0,11 | 202 (90) | 116 | – |
| Mora | Mağara | 114 | 16 | %96 | 4 | 5,2 | 0,09 | 205 (90) | 99 | – |
| Mora | Çöl | 113 | 14 | %99 | 1 | 4,5 | 0,02 | 0 | 17 | – |
| Mora | Çöl | 113 | 15 | %100 | 0 | 4,2 | 0,00 | 0 | 14 | – |
| Mora | Çöl | 113 | 16 | %100 | 0 | 3,9 | 0,00 | 0 | 9 | – |
| Tarvok | Çöl | 114 | 10 | %10 | 2 | 14,0 | 0,91 | – | 200 | 155 / 1634 |
| Tarvok | Çöl | 114 | 11 | %13 | 6 | 15,3 | 1,05 | – | 200 | 138 / 1433 |
| Tarvok | Çöl | 114 | 12 | %22 | 0 | 14,3 | 0,83 | – | 200 | 138 / 1539 |
| Tarvok | Mağara | 114 | 10 | %17 | 0 | 10,0 | 0,70 | – | 200 | 196 / 1737 |
| Tarvok | Mağara | 114 | 11 | %20 | 3 | 11,1 | 0,99 | – | 200 | 198 / 2027 |
| Tarvok | Mağara | 114 | 12 | %27 | 1 | 12,5 | 0,93 | – | 200 | 200 / 2450 |
| Tarvok | Çöl | 113 | 10 | %34 | 4 | 15,2 | 0,63 | – | 198 | 108 / 860 |
| Tarvok | Çöl | 113 | 11 | %52 | 10 | 16,8 | 0,51 | – | 193 | 80 / 207 |
| Tarvok | Çöl | 113 | 12 | %66 | 10 | 15,5 | 0,39 | – | 193 | 82 / 332 |
| Hex | Çöl | 114 | 16 | %0 (10 tohum) | 6 | 30,2 | 1,10 | 20 (10) | 0 | – |

Hex: çökme yok (yenilmez tasarım). 113 yalnız Çöl'de (karşılaştırma).

## Yorum

- **Mora (hedef %25–40; ölçülen %94–100):** dengi partiye karşı da 4–6 turda düşüyor. 114 yuva kullanımını açtı (savaşların %80–99'unda 5+ yuva,
  Çöl'de eşya eylemi 2,5–8 kat), ama sonuç kıpırdamıyor: sorun karar değil dayanıklılık. Parti bossa turda ≈ 55 hasar veriyor; Mora'nın toplam havuzu
  (145 HP + Faz 2 6d10 ≈ 33 + Yankı) 3–4 tura yetiyor. Mağara (karanlık) 4–6 puan ve bir tur fazla veriyor.
- **Tarvok (hedef %25–40; 114'te %10–27):** 114 Tarvok'u belirgin güçlendirdi (Çöl 113 → 114: %34/52/66 → %10/13/22). Kaynağı boss'un YZ'si:
  113'te Tarvok çoğu savaşta partiye ulaşmıyordu (yakın saldırı 207–860, 10 zaman aşımı); 114'te yakına giriyor (1433–1634), Dairesel Yıkım
  ≈ 2 kat. 12. seviye Mağara (%27) aralıkta, Çöl 12 (%22) sınırda, 10–11 altında. Parti bossa turda ancak 17–21 hasar veriyor (öfke direnci).

## BOSS-AYAR önerisi (UYGULANMADI; ölçülmedi, sayılar tahmin; her biri tek tek 100 tohumla ölçülmeli)

**Mora (çok güçlendirilmeli).** %25–40 için: (1) eşlik eden 2 ön hat yaratığı (partinin Fighter'ını ve Rogue'unu oyalayacak, ör. SRD `stone-golem` ya da
iki CR 8–10 koruyucu; Mora arkada kalır) + (2) Faz 2 geçici canı 6d10 → 20d10 (≈ 110) + (3) efsanevi eylem 3 → 4. Gerekçe: havuz ≈ 2,5 kat gerekiyor
(hedef 9–12 tur ayakta kalmak); tek başına (2) ya da (3) %90'ın altına indirmez. %40–60 için: (1) ve (2) yeter (Faz 2 ≈ 15d10), efsanevi 3 kalır; LR 3 kalır
(Mora'yı save'le değil hasarla düşürüyorlar, LR artışı az etkili).
**Tarvok (hafif zayıflatılmalı).** %25–40 için: Faz 2 geçici canı 5d10 → 2d10 ya da Faz 2 `efsaneviEk` 1 → 0 (ikisinden biri; 10–11. seviyede ≈ +10–15 puan
bekleniyor); eşlikçi eklenmemeli. %40–60 için: ikisi birlikte + LR 3 → 2 (Dairesel Yıkım'ın DC 19 STR kurtarması 10–12. seviye partiye ağır; DC 19 → 17
de seçenek). Mağara Mora'da partiye 4–6 puan zarar, Tarvok'ta 5–7 puan yarar veriyor; ayar iki haritada birlikte ölçülmeli.
