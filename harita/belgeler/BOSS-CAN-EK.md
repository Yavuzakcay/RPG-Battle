# BOSS-CAN-EK: kâğıt bossların can eki ölçümü (2026-12-04, kural sürümü 121; DENGE-DUZELT 6)

DENGE-DUZELT 1 (Tarvok YZ, kural sürümü 121) ve 2 (boss-hedef partisine 19–20. seviye verisi) sonrası aynı ızgara yeniden ölçüldü.
Hedefe en yakın hücre **★** ile işaretli; sonuç veriye yazılmadı, karar kullanıcıda. İlk ölçüm (2026-12-03, kural sürümü 120) aşağıda
"Önce" sütununda.

Yalnız ölçüm; veri değişmedi (`canEk` parametreyle verildi, `bossProfili.canEk` veride yok). Kurulum: `npx vite-node src/sim/moraTamGuc.ts
-- 100 --boss <tarvok|mora> --seviye N --can-ek E --parti boss-hedef --senaryo col [--zincir-dc 18] --ozet <dosya>`; eşliksiz, Normal,
Çöl, 100 tohum, en çok 4 süreç, yerel `icerik/` ile. `canEk` başlangıç cana eklenir, Faz 2 eşiği toplam cana göre (BOSS-CAN-EK testi
`src/battle/bossCanEk.test.ts`). Mora'da zincir DC 18 (veri).

## Tarvok (can 239)

| Parti sv. | canEk | Kazanım | Önce (120) | Ort. tur | Ölen / savaş | Kayıpta bossun kalan canı |
|---|---|---|---|---|---|---|
| 12 | +0 | **%16** ★ | %13 | 7,6 | 0,41 | 144/239 (%60) |
| 12 | +90 | **%13** | %13 | 7,6 | 0,37 | 221/329 (%67) |
| 12 | +180 | **%9** | %11 | 7,8 | 0,44 | 307/419 (%73) |
| 15 | +0 | **%71** | %74 | 7,9 | 0,36 | 118/239 (%49) |
| 15 | +90 | **%70** | %73 | 8,8 | 0,32 | 193/329 (%59) |
| 15 | +180 | **%69** | %70 | 9,4 | 0,34 | 256/419 (%61) |
| 18 | +0 | **%95** | %98 | 5,8 | 0,05 | 120/239 (%50) |
| 18 | +90 | **%92** | %94 | 6,8 | 0,1 | 164/329 (%50) |
| 18 | +180 | **%89** | %96 | 7,9 | 0,13 | 218/419 (%52) |

**Hedef (11–13. seviye ≈%30):** en yakın hücre **12. seviye, can eki +0 → %16** (hedefin altında; can eki eklemek uzaklaştırır).
Tarvok Rage/Reckless/Action Surge'ü 120'de de kullanıyordu (ilk tablodaki "hiç kullanılmıyor" sayım hatasıydı, DENGE-DUZELT 1);
121'in Reckless düzeltmesi 12. seviyede kazanımı %13 → %16 oynattı. Can eki etkisi küçük (bossun kayıpta kalan canı %60–73): hedefe
can ekiyle değil, ≈13–14. seviye parti ya da Tarvok'un vuruşuyla yaklaşılır (ölçülmedi, karar bekliyor).

### Tarvok güç kullanımı (12. seviye, can eki +90; 100 savaş; kural sürümü 121)

| Tür | Güç | Not | Savaş | Savaş başına |
|---|---|---|---|---|
| sınıf | Rage (barbarian 1) | bonus/ok | 100/100 | 1,33 |
| sınıf | Reckless Attack (barbarian 2) | free/ok | 100/100 | 3,86 |
| alt sınıf | Colossal Paranoia (barbarian 3) | passive/ok | 34/100 | 0,34 |
| alt sınıf | Giant's Fling (barbarian 10) | passive/ok | 99/100 | 3,92 |
| alt sınıf | Colossal Might (barbarian 14) | passive/ok | 8/100 | 0,08 |
| sınıf | Second Wind (fighter 1) | bonus/ok | 17/100 | 0,26 |
| sınıf | Action Surge (fighter 2) | free/ok | 100/100 | 1,00 |
| alt sınıf | Rune Carving and Titan State (fighter 3) | passive/ok | 3/100 | 0,03 |
| eşya | Arena Yaran Savuruşu: Dairesel Yıkım (özellik) |  | 40/100 | 1,34 |
| eşya | Arena Yaran Savuruşu: Zincirli Mermi (özellik) |  | 73/100 | 2,66 |
| efsanevi | Dikilitaş Savuruşu (strike) |  | 100/100 | 9,22 |
| efsanevi | Dairesel Yıkım (save) |  | 87/100 | 1,79 |
| efsanevi | Kan Isınması (buff) |  | 17/100 | 0,33 |
| faz | Faz 2 (geçici can 5d10) |  | 23/100 | 0,23 |
| LR | Legendary Resistance (3/gün) |  | 81/100 | 1,69 |
| silah | Maul saldırısı |  | 94/100 | 4,49 |
| silah | Maul (fırlatma, döner) saldırısı |  | 100/100 | 5,80 |

Hiç kullanılmayanlar: Instinctive Pounce, Tactical Mind, Large Form, Javelin, Şampiyonun Kaya Koşumu'nun Taşın Kalbi ve Kaya Yankısı
kancaları (yapay zekâ seçmiyor); Sütun Sarsıntısı, "Sağlam Oyuncak!" Meydan Okuması, Set Sinerjisi (veride bağlı değil, planlı);
Stone's Endurance (sayımda koşul oluşmuyor; dökümde hasar azaltması görülüyor). Eski listedeki Rage, Reckless Attack, Second Wind ve
Action Surge `moraTamGuc` sayım hatasıydı (kendi komutu olan özellikler eşlenmiyordu; `ownCommand`).

## Mora (can 145; zincir DC 18)

| Parti sv. | canEk | Kazanım | Önce (120) | Ort. tur | Ölen / savaş | Kayıpta bossun kalan canı | Zincir atlaması / savaş |
|---|---|---|---|---|---|---|---|
| 16 | +0 | **%33** | %33 | 12,1 | 0,26 | 63/145 (%43) | 23,06 |
| 16 | +115 | **%17** ★ | %17 | 14,1 | 0,47 | 122/260 (%47) | 26,39 |
| 16 | +230 | **%5** | %5 | 14,2 | 0,54 | 192/375 (%51) | 26,87 |
| 18 | +0 | **%83** | %83 | 10,7 | 0,19 | 54/145 (%37) | 14,87 |
| 18 | +115 | **%61** | %61 | 14 | 0,43 | 110/260 (%42) | 22,97 |
| 18 | +230 | **%34** | %34 | 17,1 | 0,59 | 153/375 (%41) | 29,32 |
| 20 | +0 | **%90** | %35 | 8,1 | 0,18 | 46/145 (%32) | 10,34 |
| 20 | +115 | **%81** | %15 | 11,1 | 0,2 | 114/260 (%44) | 15,57 |
| 20 | +230 | **%53** | %10 | 15,3 | 0,36 | 126/375 (%34) | 25,93 |

**Hedef (15–17. seviye ≈%20):** en yakın hücre **16. seviye, can eki +115 → %17** (ilk ölçümle aynı; 16 ve 18. seviye satırları
ilk ölçümle birebir aynı, 121 Mora'nın kararlarını değiştirmedi). 18. seviyede en yakın +230 → %34.
**20 > 18 tuhaflığı kapandı:** boss-hedef partisinin verisi 18. seviyede bitiyordu, 20. seviyede üyeler 5. seviye kâğıdına düşüyordu
(DENGE-DUZELT 2). Veri eklenince 20. seviye 18'den kolay (+0: %83 → %90). 16 → 18 sıçraması büyük kalıyor (%33 → %83; zincir
atlaması 23 → 15).

## DENGE-DUZELT-2 (2026-12-04): veriye yazılan

- Mora: `canEk` 115 veride (`data/kagit-dusmanlar.json` boss profili). Yeniden ölçüm (16, boss-hedef, 100 tohum, bulut/fikstür): **%17**.
- Tarvok: can eki yok; hedef parti seviyesi `data/sim-boss.json` 13 (bulut/fikstür: 13 %54, 14 %56; yerelde doğrulanacak).

Ham çıktılar depo dışı (`../bd-canek/` ilk ölçüm, `../bd-canek2/` DENGE-DUZELT 6).
