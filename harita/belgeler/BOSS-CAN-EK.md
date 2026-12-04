# BOSS-CAN-EK: kâğıt bossların can eki ölçümü (2026-12-03, kural sürümü 120)

Yalnız ölçüm; veri değişmedi (`canEk` parametreyle verildi, `bossProfili.canEk` veride yok). Kurulum: `npx vite-node src/sim/moraTamGuc.ts
-- 100 --boss <tarvok|mora> --seviye N --can-ek E --parti boss-hedef --senaryo col [--zincir-dc 18] --ozet <dosya>`; eşliksiz, Normal,
Çöl, 100 tohum, en çok 4 süreç, yerel `icerik/` ile. `canEk` başlangıç cana eklenir, Faz 2 eşiği toplam cana göre (BOSS-CAN-EK testi
`src/battle/bossCanEk.test.ts`). Mora'da zincir DC 18 (veri).

## Tarvok (can 239)

| Parti sv. | canEk | Kazanım | Ort. tur | Ölen / savaş | Kayıpta bossun kalan canı |
|---|---|---|---|---|---|
| 12 | +0 | **%13** | 8,8 | 0,47 | 132/239 (%55) |
| 12 | +90 | **%13** | 9,4 | 0,51 | 204/329 (%62) |
| 12 | +180 | **%11** | 9,7 | 0,49 | 282/419 (%67) |
| 15 | +0 | **%74** | 7,4 | 0,22 | 121/239 (%51) |
| 15 | +90 | **%73** | 8,3 | 0,23 | 196/329 (%60) |
| 15 | +180 | **%70** | 9,1 | 0,26 | 252/419 (%60) |
| 18 | +0 | **%98** | 5,6 | 0,04 | 104/239 (%44) |
| 18 | +90 | **%94** | 6,9 | 0,13 | 153/329 (%47) |
| 18 | +180 | **%96** | 7,9 | 0,09 | 264/419 (%63) |

**Hedef (11–13. seviye ≈%30):** hiçbir hücre tutmuyor. 12. seviyede can eki olmadan bile %13 (hedefin altında), 15. seviyede %70–74.
Can eki Tarvok'ta etkisi küçük (12. seviyede +180 ile %13 → %11; 15'te %74 → %70): partiler Tarvok'u yenemediğinde zaten canının
yarısından fazlası kalıyor, yendiklerinde de ek can turu uzatıyor ama sonucu değiştirmiyor. Hedefe can ekiyle değil, ≈13–14. seviyeyle
yaklaşılır (ölçülmedi; karar bekliyor: hedef seviye ya da Tarvok'un vuruşu).

### Tarvok güç kullanımı (12. seviye, can eki +90; 100 savaş)

|---|---|---|---|---|
| alt sınıf | Colossal Paranoia (barbarian 3) | passive/ok | 48/100 | 0,61 |
| alt sınıf | Giant's Fling (barbarian 10) | passive/ok | 100/100 | 3,07 |
| alt sınıf | Colossal Might (barbarian 14) | passive/ok | 36/100 | 0,47 |
| alt sınıf | Rune Carving and Titan State (fighter 3) | passive/ok | 28/100 | 0,34 |
| eşya | Dağezen'in Zincirli Dikilitaşı kancası: Arena Yaran Savuruşu: Dairesel Yıkım (özellik) |  | 74/100 | 2,18 |
| eşya | Dağezen'in Zincirli Dikilitaşı kancası: Arena Yaran Savuruşu: Zincirli Mermi (özellik) |  | 64/100 | 1,70 |
| düğme | Ulu'sal Paranoya (bonus) |  | 48/100 | 0,61 |
| düğme | Dev Savuruşu (bonus) |  | 100/100 | 3,07 |
| düğme | Ulu'sal Kudret (bonus) |  | 36/100 | 0,47 |
| düğme | Rün İşleme ve Titan Hâli (bonus) |  | 28/100 | 0,34 |
| düğme | Arena Yaran Savuruşu: Dairesel Yıkım (action) |  | 74/100 | 1,09 |
| düğme | Arena Yaran Savuruşu: Zincirli Mermi (action) |  | 64/100 | 0,85 |
| efsanevi | Dikilitaş Savuruşu (strike) |  | 84/100 | 6,60 |
| efsanevi | Dairesel Yıkım (save) |  | 43/100 | 0,67 |
| efsanevi | Kan Isınması (buff) |  | 39/100 | 1,00 |
| faz | Faz 2 (geçici can 5d10) |  | 47/100 | 0,47 |
| LR | Legendary Resistance (3/gün) |  | 69/100 | 1,47 |
| silah | Maul saldırısı |  | 82/100 | 3,15 |
| silah | Javelin (fırlatma) saldırısı |  | 9/100 | 0,90 |
| silah | Maul (fırlatma, döner) saldırısı |  | 100/100 | 10,35 |

Hiç kullanılmayanlar: **Rage, Reckless Attack, Instinctive Pounce, Second Wind, Action Surge, Tactical Mind, Large Form** (yapay zekâ
seçmiyor); Şampiyonun Kaya Koşumu'nun Taşın Kalbi ve Kaya Yankısı kancaları (yapay zekâ seçmiyor); Sütun Sarsıntısı, "Sağlam Oyuncak!"
Meydan Okuması, Set Sinerjisi (veride bağlı değil, planlı); Stone's Endurance (koşul oluşmuyor). Barbarian bossun Rage'i hiç açmaması
en büyük çalışmayan güç (direnç ve hasar eki yok); CR ya da can ekiyle örtülmedi, karar bekliyor (YZ'nin boss Rage seçimi).

## Mora (can 145; zincir DC 18)

| Parti sv. | canEk | Kazanım | Ort. tur | Ölen / savaş | Kayıpta bossun kalan canı |
|---|---|---|---|---|---|
| 16 | +0 | **%33** | 12,1 | 0,26 | 63/145 (%43) |
| 16 | +115 | **%17** | 14,1 | 0,47 | 122/260 (%47) |
| 16 | +230 | **%5** | 14,2 | 0,54 | 192/375 (%51) |
| 18 | +0 | **%83** | 10,7 | 0,19 | 54/145 (%37) |
| 18 | +115 | **%61** | 14 | 0,43 | 110/260 (%42) |
| 18 | +230 | **%34** | 17,1 | 0,59 | 153/375 (%41) |
| 20 | +0 | **%35** | 11,9 | 0,24 | 53/145 (%37) |
| 20 | +115 | **%15** | 13,7 | 0,4 | 104/260 (%40) |
| 20 | +230 | **%10** | 13,8 | 0,44 | 185/375 (%49) |

**Hedef (15–17. seviye ≈%20):** 16. seviye, can eki **+115** → %17 en yakın hücre. 18. seviyede +230 → %34.
**Tuhaflık (karar bekliyor):** 20. seviye 18'den zor (+0: %83 → %35); boss-hedef partisinin 20. seviye kurulumu ya da Mora'nın zihin
atlamasının yüksek seviye partide daha sık tutması incelenmedi. 16 → 18 sıçraması da büyük (%33 → %83).

## DENGE-DUZELT-2 (2026-12-04): veriye yazılan

- Mora: `canEk` 115 veride (`data/kagit-dusmanlar.json` boss profili). Yeniden ölçüm (16, boss-hedef, 100 tohum, bulut/fikstür): **%17**.
- Tarvok: can eki yok; hedef parti seviyesi `data/sim-boss.json` 13 (bulut/fikstür: 13 %54, 14 %56; yerelde doğrulanacak).

Ham çıktılar depo dışı (`../bd-canek/`).
