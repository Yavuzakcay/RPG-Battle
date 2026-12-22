# Mekanik doğrulama matrisi (APK öncesi)

Üretim: `npx vite-node src/sim/mekanikMatris.ts -- --yaz` (tek süreç, ≈15 sn). Kural sürümü 162.
Satır satır sonuçlar: [`mekanik-matris.csv`](mekanik-matris.csv) (UTF-8, virgülle ayrılmış; sütunlar: tür, büyü/saldırı, seviye, sınıflar, mekanik, bağlam, bağlam sınıfı, beklenen, gerçek, sonuç, bulgu, not).

## Özet

- Toplam satır: **6615** (büyü 1851 satır / 339 büyü; silah 670 satır / 46 seçenek; canavar 4085 satır / 579 saldırı).
- Doğru oranı: **95.5%** (6320/6615); karar bekleyenler hariç 95.5%.
- Sonuçlar: doğru 6320 · yanlış 295 · çökme 0 · uygulanmıyor 0 · karar bekliyor 0.
- Kök nedene göre: 6 yanlış, 0 çökme, 1 uygulanmıyor, 0 karar bekleyen bulgu.

| Tür | Satır | Doğru | Yanlış | Çökme | Uygulanmıyor | Karar bekliyor | Doğru oranı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Büyü | 1851 | 1782 | 69 | 0 | 0 | 0 | 96.3% |
| Silah | 670 | 648 | 22 | 0 | 0 | 0 | 96.7% |
| Canavar | 4085 | 3884 | 201 | 0 | 0 | 0 | 95.1% |
| Eylem (Ready) | 9 | 6 | 3 | 0 | 0 | 0 | 66.7% |

## Önce / sonra (düzeltme turları)

| Aşama | Sürüm | Satır | Doğru | Yanlış | Çökme | Uygulanmıyor | Karar bekliyor | Doğru oranı |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| İlk ölçüm (3116efd) | 82 | 6587 | 6312 | 235 | 9 | 2 | 29 | 95.8% |
| Kahin/ölçüm düzeltmesi, sürüm 82 | 82 | 6587 | 6321 | 235 | 0 | 2 | 29 | 96.0% |
| Grup 1 sonrası (Ç01, B01, B02, B03, B05) | 83 | 6587 | 6501 | 55 | 0 | 2 | 29 | 98.7% |
| Grup 2 sonrası (B07, B09, B11, B12, B17, B19, U01) | 83 | 6587 | 6514 | 43 | 0 | 1 | 29 | 98.9% |
| Grup 3 sonrası (B04, B06, B08, B10, B13, B14, B15, B16, B18, B20) | 83 | 6587 | 6554 | 3 | 0 | 1 | 29 | 99.5% |
| Karşılaştırma: sürüm 82, son kahinle | 82 | 6589 | 6340 | 247 | 0 | 2 | 0 | 96.2% |
| Kararlar sonrası (K01, K02, K03, K04) | 83 | 6587 | 6583 | 3 | 0 | 1 | 0 | 99.9% |
| Son ölçüm (B21, B22, B23, G02) | 83 | 6589 | 6588 | 0 | 0 | 1 | 0 | 100.0% |
| Control Water dört seçenek (+4 satır) | 84 | 6606 | 6606 | 0 | 0 | 0 | 0 | 100.0% |
| WS87 Wild Shape (sürüm 87) | 87 | 6606 | 6606 | 0 | 0 | 0 | 0 | 100.0% |
| GECE-TAM-TEST | 162 | 6615 | 6320 | 295 | 0 | 0 | 0 | 95.5% |

Bulgu başına doğru olmayan satır (aşama sırasıyla):

| Bulgu | İlk ölçüm (3116efd) | Kahin/ölçüm düzeltmesi, sürüm 82 | Grup 1 sonrası (Ç01, B01, B02, B03, B05) | Grup 2 sonrası (B07, B09, B11, B12, B17, B19, U01) | Grup 3 sonrası (B04, B06, B08, B10, B13, B14, B15, B16, B18, B20) | Karşılaştırma: sürüm 82, son kahinle | Kararlar sonrası (K01, K02, K03, K04) | Son ölçüm (B21, B22, B23, G02) | Control Water dört seçenek (+4 satır) | WS87 Wild Shape (sürüm 87) | GECE-TAM-TEST | Düzeltme |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| B01 | 72 | 72 | 1 | 1 | 0 | 72 | 0 | 0 | 0 | 0 | 15 | sürüm 83: `saveMode` Restrained DEX dezavantajı (`srd83` işareti) |
| B02 | 38 | 38 | 0 | 0 | 0 | 38 | 0 | 0 | 0 | 0 | 0 | sürüm 83: görülmeyen hedef reddi, alanda görülmeyen etkilenmez (`data/gorme-gerekir.json`, `seenTargets.ts`) |
| Ç01 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | sürümsüz: sabit hasar tek sabit, yetenek değiştiricisi yok (SRD Damage Rolls) |
| B03 | 5 | 5 | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | sürüm 83: durdurulan büyüde yapım sonrası kancalar yok (`spell_cast.countered`); görünmez büyücüye Counterspell yok |
| B04 | 4 | 4 | 4 | 4 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | sürüm 83: `castingTime: reaction` büyüleri `cast_spell` komutunda reddedilir; tetik akışı (`reactions.ts`) aynen |
| B21 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 2 | sürüm 83: `zones.ts` `zoneDriftEnterEvents`: kayınca yeni kaplanan yaratığa giriş tetiği (`once`) |
| B05 | 68 | 68 | 0 | 0 | 0 | 65 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` bloğu; yapım anı tetiğinde siper, tek hasar zarı, eşzamanlı etki |
| B06 | 10 | 10 | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | sürümsüz: yanlış bulgu: motor zaten DEX save ve yarı hasar veriyor (`saveEffect`); ölçüm hatası (save `map_effect.roll` ile, d20 etiketsiz), motor değişmedi |
| B07 | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: boyut kodu L/H/G ile karşılaştırma |
| B08 | 2 | 2 | 2 | 2 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` `ignoresCover`; DEX save'e siper eklenmez |
| B09 | 6 | 6 | 6 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` `addCastingMod` |
| B10 | 14 | 14 | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 13 | sürümsüz: arayüz: yapımda el etkisi seçici (`hand-cast-pick`); motor `cast_spell.choice` ile zaten uyguluyordu, arayüz ve ölçüm sormuyordu |
| B22 | 0 | 0 | 0 | 0 | 2 | 2 | 2 | 0 | 0 | 0 | 1 | sürüm 83: yumrukta büyücünün Charmed yasağı ve Frightened dezavantajı (`arcaneHand.ts`, `range.ts` `charmedAgainst`) |
| B23 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | sürüm 83: metal silah/zırh yoksa save yok (tepki de harcanmaz); silah yoksa ceza metal zırhın AC'sine (`reactions.ts` `corrodeEvents`) |
| B11 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | sürümsüz: yanlış bulgu: motor zaten yarı hasar veriyor; ölçüm hatası (ışın save'i `kind: save` etiketsiz), motor değişmedi |
| B12 | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: sıçrama 3 + (slot − 6) |
| B13 | 3 | 3 | 3 | 3 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` `allyAura`: büyücüde 30 ft yayılım, içindeki dostlar `syncAuras` ile yararlanır |
| B14 | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` `areaTargets: enemies` |
| B15 | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | sürüm 83: büyü verisinde `m83` `area83`: büyücü merkezli 30 ft yayılım, düşmanlar (`spellAreaAt`) |
| B16 | 4 | 4 | 4 | 4 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | sürüm 83: süren buyruk (`commandPersist`) büyü süresince; Mass Suggestion `m83` Charmed |
| B17 | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` 600 tur |
| B18 | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` `smiteReveal`: hedefe konsantrasyona bağlı `revealed` |
| B19 | 3 | 3 | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | sürüm 83: `spell_cast.area.parts`, yüzey çözücüsü her türü ayrı işler |
| B20 | 1 | 1 | 4 | 4 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | sürüm 83: alan tetiği olaylarında `zoneId`, duvar kesmesi `wallCut`: `incomingOf` hasar türünde element üretir |
| U01 | 1 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | sürüm 83: büyü verisinde `m83` Charmed, yalnız DEX save dezavantajı |
| U02 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 12 | sürüm 84: kullanıcı kararı (2026-11-19): girdap alanı hedef yaratığın altıgeninde (su gerekmez), slotla büyür, STR save, yakalanma, çekme; Game Master anahtarı `controlWaterWhirlpool` (`girdap.ts`); taşkın/hendek/akış savaş dışı |
| K01 | 20 | 20 | 20 | 20 | 22 | 26 | 0 | 0 | 0 | 0 | 0 | sürüm 83: kullanıcı kararı: `spellHarms` zarar vermeyen büyüyü ayırır, `checkReach` 83'te yasaklamaz |
| K02 | 2 | 2 | 2 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | sürüm 83: kullanıcı kararı: `executeAreaCast` yayılım büyüsünde yapım anı save'i yok (`auraQuiet`) |
| K03 | 3 | 3 | 3 | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | sürüm 83: kullanıcı kararı: Prone ve otomatik kritik 5 ft gücün yerinden; Arcane Sword `m83` güç modeli (`lingering: weapon`, 30 ft) |
| K04 | 2 | 2 | 2 | 2 | 2 | 2 | 0 | 0 | 0 | 0 | 4 | sürüm 83: kullanıcı kararı: yakalama etkisinde `startSave.skip` (yakalandığı tur); ilk tekrar sonraki turda |

## Yanlış dağılımı

### Sınıflara göre (büyünün sınıf listesi; bir büyü birden çok sınıfta sayılır)

| Sınıf | Büyü satırı | Yanlış | Çökme | Uygulanmıyor | Karar bekliyor | Yanlış oranı |
|---|---:|---:|---:|---:|---:|---:|
| Bard | 502 | 5 | 0 | 0 | 0 | 1.0% |
| Cleric | 445 | 16 | 0 | 0 | 0 | 3.6% |
| Druid | 638 | 39 | 0 | 0 | 0 | 6.1% |
| Paladin | 113 | 0 | 0 | 0 | 0 | 0.0% |
| Ranger | 148 | 6 | 0 | 0 | 0 | 4.1% |
| Sorcerer | 998 | 43 | 0 | 0 | 0 | 4.3% |
| Warlock | 369 | 5 | 0 | 0 | 0 | 1.4% |
| Wizard | 1184 | 61 | 0 | 0 | 0 | 5.2% |
| Silah (karakter) | 670 | 22 | 0 | 0 | 0 | 3.3% |
| Canavar saldırısı | 4085 | 201 | 0 | 0 | 0 | 4.9% |

### Bağlam sınıfına göre

| Bağlam sınıfı | Satır | Doğru | Yanlış | Çökme | Uygulanmıyor | Karar bekliyor |
|---|---:|---:|---:|---:|---:|---:|
| alan | 99 | 80 | 19 | 0 | 0 | 0 |
| durum | 1978 | 1857 | 121 | 0 | 0 | 0 |
| hasar türü | 1384 | 1354 | 30 | 0 | 0 | 0 |
| konsantrasyon | 159 | 154 | 5 | 0 | 0 | 0 |
| saldırı zarı | 635 | 615 | 20 | 0 | 0 | 0 |
| save | 239 | 198 | 41 | 0 | 0 | 0 |
| siper | 216 | 212 | 4 | 0 | 0 | 0 |
| tepki | 734 | 724 | 10 | 0 | 0 | 0 |
| yapım | 1029 | 991 | 38 | 0 | 0 | 0 |
| yukarı slot | 114 | 108 | 6 | 0 | 0 | 0 |
| yüzey | 28 | 27 | 1 | 0 | 0 | 0 |

## Bulgular (kök nedene göre; öncelik sırası: yanlış → çökme → uygulanmıyor → karar bekliyor)

Düzeltilen bulgular (B01, B02, Ç01, B03, B04, B21, B05, B06, B07, B08, B09, B10, B22, B23, B11, B12, B13, B14, B15, B16, B17, B18, B19, B20, U01, U02, K01, K02, K03, K04) doğru olmayan satırı kalmadıysa aşağıda listelenmez; önce/sonra sayıları yukarıdaki tabloda.

### B01 — Restrained hedefin DEX save'i dezavantajlı atılmıyor (yanlış; 15 satır)

- **Neden:** SRD 5.2.1 Restrained: "You have Disadvantage on Dexterity saving throws." `saveMode` (src/battle/durations.ts) Restrained'ı hiç okumuyor; büyü, canavar nefesi ve alan save'lerinin hepsi normal kipte.
- **Öneri:** `saveMode` içinde `ability === 'dex' && s.conditions.includes('Restrained')` → dezavantaj (yeni kural sürümüyle kapılı; eski kayıtlar aynı kalsın).
- **Etkilenen (15):** Adult Black Dragon: Acid Breath, Adult Blue Dragon: Lightning Breath, Adult Brass Dragon: Fire Breath, Adult Bronze Dragon: Lightning Breath, Adult Copper Dragon: Acid Breath, Adult Gold Dragon: Fire Breath, Adult Red Dragon: Fire Breath, Ancient Black Dragon: Acid Breath, Ancient Blue Dragon: Lightning Breath, Ancient Brass Dragon: Fire Breath, Ancient Bronze Dragon: Lightning Breath, Ancient Copper Dragon: Acid Breath, Ancient Gold Dragon: Fire Breath, Ancient Red Dragon: Fire Breath, Behir: Lightning Breath
- **Örnek:** Adult Black Dragon: Acid Breath — hedef Restrained (DEX save dezavantajı): beklenen `kabul`, gerçek `red: P alanın dışında ya da tam siper arkasında.`

### B21 — Kayan bulut içine girdiği yaratığa save attırmıyor (Cloudkill, Incendiary Cloud) (yanlış; 2 satır)

- **Neden:** SRD 5.2.1 Cloudkill/Incendiary Cloud: "A creature must also make this save when the Sphere moves into its space and when it enters the Sphere or ends its turn there. A creature makes this save only once per turn." `zoneDriftEvents` bulutu kaydırıyor (`zone_moved`) ama yeni kapladığı yaratıklar için tetik yok.
- **Öneri:** Kayma sonrası yeni kaplanan yaratıklara giriş tetiği (turda bir kez), kural sürümü kapısıyla.
- **Etkilenen (2):** Cloudkill, Incendiary Cloud
- **Örnek:** Cloudkill — kayan bulut hedefin üstüne gelir (büyücünün sonraki tur başı): beklenen `yapımda hedef save=0; bulut gelince save=1`, gerçek `yapımda hedef save=1; bulut gelince save=1`

### B10 — Arcane Hand yapımda etki uygulamıyor (yanlış; 13 satır)

- **Neden:** SRD: "When you cast the spell and as a Bonus Action on your later turns, you can move the hand … and then cause one of the following effects" (Clenched Fist 5d8 Force…). Motor eli çağırıyor ama yapım anında etki yok.
- **Öneri:** Çağrıdan hemen sonra bir el etkisi seçimi (yapım komutunda `choice` + hedef) ya da aynı turda bedava ilk etki.
- **Etkilenen (1):** Arcane Hand
- **Örnek:** Arcane Hand — normal (isabet): beklenen `kabul`, gerçek `red: Arcane Hand: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T).`

### B22 — Arcane Hand yumruğu büyücünün Frightened/Charmed durumuna bakmıyor (düzeltme turunda bulundu) (yanlış; 1 satır)

- **Neden:** SRD 5.2.1 Arcane Hand: "Clenched Fist. The hand strikes a target within 5 feet of it. Make a melee spell attack." Saldırı zarını büyücü atar; Frightened: "You have Disadvantage on ability checks and attack rolls while the source of fear is within line of sight"; Charmed: "You can't attack the charmer or target the charmer with damaging abilities or magical effects." `arcaneHand.ts` `handEffectEvents` saldırıyı elin kimliğiyle yapıyor (`api.strike(state, hand.id, …)`), büyücünün durumları okunmuyor.
- **Öneri:** Yumrukta saldırganın durum kaynağı büyücü (Frightened dezavantajı, büyüleyeni hedefleme yasağı); kural sürümü kapısıyla.
- **Etkilenen (1):** Arcane Hand
- **Örnek:** Arcane Hand — büyücü Frightened (kaynak görüşte): beklenen `kabul`, gerçek `red: Arcane Hand: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T).`

### B15 — Compulsion alanı SRD menzilinden geniş (yanlış; 1 satır)

- **Neden:** SRD: 30 ft menzilde, görülen ve seçilen yaratıklar. Motor 30 ft yarıçaplı küreyi büyücünün 15 ft önüne kuruyor; 45 ft'teki yaratık da etkileniyor.
- **Öneri:** Compulsion'ı büyücü merkezli 30 ft yayılım (seçilen düşmanlar) olarak tanımlamak.
- **Etkilenen (1):** Compulsion
- **Örnek:** Compulsion — alan içi hedefler (2 içeride, 1 dışarıda): beklenen `etkilenen=T+U`, gerçek `etkilenen=T+U+Z`

### K04 — Conjure Elemental tutsağı yakalandığı tur başında tekrar save'i de atıyor (karar: metne göre atmaz) (yanlış; 4 satır)

- **Neden:** SRD 5.2.1 Conjure Elemental: "Whenever a creature you can see enters the spirit's space or starts its turn within 5 feet of the spirit, you can force that creature to make a Dexterity saving throw … On failed save, the target takes 8d8 damage … and the target has the Restrained condition until the spell ends. At the start of each of its turns, the Restrained target repeats the save." Kullanıcı kararı (K04): metne göre; yakalandığı turun başında henüz Restrained değildi, ilk tekrar sonraki turunda. Motor (82) aynı tur başında ikisini de uyguluyor (8d8 + 4d8).
- **Öneri:** Yakalandığı turun başında tekrar save'i atlamak (kural sürümü kapısıyla).
- **Etkilenen (1):** Conjure Elemental
- **Örnek:** Conjure Elemental — tetik: hedefin tur başı (save başarısız): beklenen `kabul`, gerçek `red: Elemental Spirit: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T).`

### U02 — Control Water savaş dışı işaretli (uygulanmıyor; 12 satır)

- **Neden:** SRD: Action, konsantrasyon; girdap seçeneği 2d8 Bludgeoning ve STR save. Oyunda savaş dışı (Game Master notu).
- **Öneri:** Kapsam kararı: girdabı alan olarak eklemek ya da savaş dışı kalmasını DECISIONS'a yazmak.
- **Etkilenen (1):** Control Water
- **Örnek:** Control Water — slot 4, STR save başarısız (hedefin tur başı): beklenen `yarıçap=2; save=str; başarı=hayır; hasar=10; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water`, gerçek `yarıçap=3; save=str; başarı=hayır; hasar=10; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water`

### Yeni bulgular (düzeltme turlarında bulundu; matris satırı yok; onay bekliyor)

- **G01 — Save günlüğü durumdan gelen avantaj/dezavantajı göstermiyordu (görünüm; sonucu etkilemez) — düzeltildi.** `save_resolved.mode` motorun 41 save yolunun 27'sinde sabit 'normal'; Restrained, Dodge, Haste gibi kaynaklardan gelen kip yalnız atılan iki zarda görünüyordu. Öneri: Düzeltildi (2026-11-19, sürümsüz, yalnız görünüm): `saveMode` koşulları `saveModeWhy`'a taşındı; komut sonunda save olaylarına `modeWhy` (`src/battle/saveWhy.ts`), günlükte açılır ayrıntıda tek satır ("Dezavantaj: Restrained (DEX save)") ve kip rozeti aynı kaynaktan. 64 kurulum değişmedi.

### Sınıflandırılmamış

| Büyü/saldırı | Bağlam | Sonuç | Not |
|---|---|---|---|
| Burning Hands | yarım siper (+2 DEX save) | yanlış | fark: başarı, hasar |
| Burning Hands | 3/4 siper (+5 DEX save) | yanlış | fark: başarı, hasar |
| Burning Hands | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Thunderwave | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen, U hasarı |
| Misty Step | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): A: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | yapım (SRD: yapımda hedefe etki yok) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | tetik: hedefin tur sonu (save başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | tetik: hedefin tur sonu (save başarılı) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | tetik: direnç (fire) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | tetik: bağışıklık (fire) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Flaming Sphere | konsantrasyon değişimi (Bless sürerken) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Flaming Sphere: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Lightning Bolt | yarım siper (+2 DEX save) | yanlış | fark: başarı, hasar |
| Lightning Bolt | 3/4 siper (+5 DEX save) | yanlış | fark: başarı, hasar |
| Lightning Bolt | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Fear | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Conjure Animals | yapım (SRD: yapımda hedefe etki yok) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Spirit Pack: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: sürü yaklaşınca/girince/tur |
| Conjure Animals | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Spirit Pack: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: sürü yaklaşınca/girince/tur |
| Conjure Animals | konsantrasyon değişimi (Bless sürerken) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Spirit Pack: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: sürü yaklaşınca/girince/tur |
| Cone of Cold | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Gust of Wind | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Color Spray | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Dimension Door | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): A: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). |
| Conjure Elemental | yapım (SRD: yapımda hedefe etki yok) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Elemental Spirit: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: tutsak sonraki turları |
| Conjure Elemental | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Elemental Spirit: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: tutsak sonraki turları |
| Conjure Elemental | konsantrasyon değişimi (Bless sürerken) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): Elemental Spirit: gövde sütun 16, satır 6 çapasına sığmıyor (sütun 16, satır 7 dolu: T). — SRD: tutsak sonraki turları |
| Tree Stride | ağaçtan ağaca (hedef ağacın yanı) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): A: gövde sütun 16, satır 10 çapasına sığmıyor (sütun 16, satır 11 engel (Ağaç).) |
| Tree Stride | Counterspell (büyücünün CON save'i başarısız) | yanlış | Motor reddetti (SRD'ye göre yapılabilir): A: gövde sütun 16, satır 10 çapasına sığmıyor (sütun 16, satır 11 engel (Ağaç).) |
| Circle of Death | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Freezing Sphere | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen — SRD: Restrained yalnız donan suda yüzen yaratığa. |
| Sunbeam | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Earthquake | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen — SRD: başarısız save Prone ve konsantrasyon bozulur (hasar yok). |
| Earthquake | konsantrasyon değişimi (Bless sürerken) | yanlış | fark: büyücünün konsantrasyonu — SRD: başarısız save Prone ve konsantrasyon bozulur (hasar yok). |
| Sunburst | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Meteor Swarm | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Weird | alan içi hedefler (2 içeride, 1 dışarıda) | yanlış | fark: etkilenen |
| Dagger (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Handaxe (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Javelin (fırlatma) | uzun menzil (35 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Light Hammer (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Spear (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Dart | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Dart (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Light Crossbow | uzun menzil (85 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Shortbow | uzun menzil (85 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Sling | uzun menzil (35 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Glaive | Reach: 10 ft, hedef Prone (5 ft dışı: dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Halberd | Reach: 10 ft, hedef Prone (5 ft dışı: dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Lance | Reach: 10 ft, hedef Prone (5 ft dışı: dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Pike | Reach: 10 ft, hedef Prone (5 ft dışı: dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Trident (fırlatma) | uzun menzil (25 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Whip | Reach: 10 ft, hedef Prone (5 ft dışı: dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Blowgun | uzun menzil (30 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Hand Crossbow | uzun menzil (35 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Heavy Crossbow | uzun menzil (105 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Longbow | uzun menzil (155 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Musket | uzun menzil (45 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Pistol | uzun menzil (35 ft; dezavantaj) | yanlış | fark: kip, doğal, toplam, isabet, hasar |
| Minotaur of Baphomet: Abyssal Glaive | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Troll: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Hill Giant: Tree Club | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Wyvern: Sting | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Red Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Young Black Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Blue Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Brass Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Bronze Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Copper Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Gold Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Young Green Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Young Silver Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Young White Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Adult Black Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Black Dragon: Acid Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Black Dragon: Acid Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Black Dragon: Acid Breath | hedef direnç (acid) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Blue Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Blue Dragon: Lightning Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Blue Dragon: Lightning Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Blue Dragon: Lightning Breath | hedef direnç (lightning) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Brass Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Brass Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Brass Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Brass Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Brass Dragon: Sleep Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Brass Dragon: Sleep Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Bronze Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Bronze Dragon: Lightning Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Bronze Dragon: Lightning Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Bronze Dragon: Lightning Breath | hedef direnç (lightning) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Bronze Dragon: Repulsion Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Bronze Dragon: Repulsion Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Copper Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Copper Dragon: Acid Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Copper Dragon: Acid Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Copper Dragon: Acid Breath | hedef direnç (acid) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Copper Dragon: Slowing Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Copper Dragon: Slowing Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Gold Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Gold Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Gold Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Gold Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Gold Dragon: Weakening Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Gold Dragon: Weakening Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Green Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Green Dragon: Poison Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Green Dragon: Poison Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Green Dragon: Poison Breath | hedef direnç (poison) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Red Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Red Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Red Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Red Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Silver Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult Silver Dragon: Cold Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Silver Dragon: Cold Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Silver Dragon: Cold Breath | hedef direnç (cold) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Silver Dragon: Paralyzing Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult Silver Dragon: Paralyzing Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult White Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Adult White Dragon: Cold Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult White Dragon: Cold Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Adult White Dragon: Cold Breath | hedef direnç (cold) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Black Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Black Dragon: Acid Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Black Dragon: Acid Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Black Dragon: Acid Breath | hedef direnç (acid) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Blue Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Blue Dragon: Lightning Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Blue Dragon: Lightning Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Blue Dragon: Lightning Breath | hedef direnç (lightning) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Brass Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Brass Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Brass Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Brass Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Brass Dragon: Sleep Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Brass Dragon: Sleep Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Bronze Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Bronze Dragon: Lightning Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Bronze Dragon: Lightning Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Bronze Dragon: Lightning Breath | hedef direnç (lightning) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Bronze Dragon: Repulsion Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Bronze Dragon: Repulsion Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Copper Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Copper Dragon: Acid Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Copper Dragon: Acid Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Copper Dragon: Acid Breath | hedef direnç (acid) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Copper Dragon: Slowing Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Copper Dragon: Slowing Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Gold Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Gold Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Gold Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Gold Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Gold Dragon: Weakening Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Gold Dragon: Weakening Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Green Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Green Dragon: Poison Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Green Dragon: Poison Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Green Dragon: Poison Breath | hedef direnç (poison) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Red Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Red Dragon: Fire Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Red Dragon: Fire Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Red Dragon: Fire Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Silver Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient Silver Dragon: Cold Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Silver Dragon: Cold Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Silver Dragon: Cold Breath | hedef direnç (cold) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Silver Dragon: Paralyzing Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient Silver Dragon: Paralyzing Breath | save başarılı (hasar yok) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient White Dragon: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ancient White Dragon: Cold Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient White Dragon: Cold Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Ancient White Dragon: Cold Breath | hedef direnç (cold) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Bugbear Warrior: Grab | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bugbear Warrior: Light Hammer | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Dryad: Vine Lash | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Centaur Trooper: Pike | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Giant Constrictor Snake: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bugbear Stalker: Javelin | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bugbear Stalker: Morningstar | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Air Elemental: Thunderous Slam | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Barbed Devil: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Earth Elemental: Slam | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Half-Dragon: Claw | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Drider: Foreleg | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Giant Ape: Fist | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Oni: Claw | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Stone Giant: Stone Club | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Chain Devil: Chain | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Cloaker: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Frost Giant: Frost Axe | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Spirit Naga: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bone Devil: Claw | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bone Devil: Infernal Sting | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Cloud Giant: Thunderous Mace | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Fire Giant: Flame Sword | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Guardian Naga: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Horned Devil: Searing Fork | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Roc: Beak | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Nalfeshnee: Rend | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Storm Giant: Storm Sword | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ice Devil: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Iron Golem: Bladed Arm | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Planetar: Radiant Sword | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Dragon Turtle: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Dragon Turtle: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Dragon Turtle: Steam Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Dragon Turtle: Steam Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Dragon Turtle: Steam Breath | hedef direnç (fire) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Balor: Lightning Blade | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Pit Fiend: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Pit Fiend: Devilish Claw | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Pit Fiend: Fiery Mace | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Solar: Flying Sword | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Tarrasque: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Tarrasque: Claw | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Tarrasque: Thunderous Bellow | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Tarrasque: Thunderous Bellow | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Tarrasque: Thunderous Bellow | hedef direnç (thunder) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Giant Venomous Snake: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Violet Fungus: Rotting Touch | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Giant Octopus: Tentacles | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Awakened Tree: Slam | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Giant Elk: Ram | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Plesiosaurus: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Ankylosaurus: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Bearded Devil: Infernal Glaive | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Black Pudding: Dissolving Pseudopod | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Chuul: Pincer | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Giant Crocodile: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Otyugh: Tentacle | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Shambling Mound: Charged Tendril | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Mammoth: Gore | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Shield Guardian: Fist | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Hydra: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Tyrannosaurus Rex: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Tyrannosaurus Rex: Tail | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Glabrezu: Pincer | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam, isabet, taban ham, taban uygulanan |
| Behir: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Behir: Lightning Breath | save başarısız | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Behir: Lightning Breath | save başarılı (yarı) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Behir: Lightning Breath | hedef direnç (lightning) | yanlış | Motor reddetti: P alanın dışında ya da tam siper arkasında. |
| Remorhaz: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Purple Worm: Bite | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Purple Worm: Tail Stinger | hedef Prone (10 ft: dezavantaj) | yanlış | fark: kip, toplam |
| Ready (Hazırla) | düşman erişime girer → saldırı | yanlış | SRD 5.2.1 s.186–187 Ready |
| Ready (Hazırla) | Extra Attack (2 saldırı) varken | yanlış | SRD 5.2.1 s.186–187 Ready |
| Ready (Hazırla) | hareket yanıtı | yanlış | SRD 5.2.1 s.186–187 Ready |

## Eylemler: Hazırla (Ready)

SRD 5.2.1 s.186–187; kural sürümü 90 (`src/sim/matris/hazirla.ts`).

| Bağlam | Beklenen | Gerçek | Sonuç |
|---|---|---|---|
| düşman erişime girer → saldırı | tek saldırı, tepki ready | sütun 16, satır 4 dolu (A). | yanlış |
| Extra Attack (2 saldırı) varken | 1 | sütun 16, satır 4 dolu (A). | yanlış |
| hareket yanıtı | hareket tepkiyle, turun hareketi değişmedi | sütun 16, satır 4 dolu (A). | yanlış |
| büyü hazırlanınca slot | 1. seviye slot 4 → 3, konsantrasyon ready:Guiding Bolt | 1. seviye slot 4 → 3, konsantrasyon ready:Guiding Bolt | doğru |
| tetik gelmezse (sonraki tur başı) | slot 3 (geri gelmedi), konsantrasyon yok, hazırlık bitti | slot 3 (geri gelmedi), konsantrasyon yok, hazırlık bitti | doğru |
| tutma konsantrasyonu bozulur | tetiklenmez | tetiklenmez | doğru |
| döküm süresi tepki olan büyü (Shield) | red | red | doğru |
| fırsat saldırısı ile aynı tepki | leave | leave | doğru |
| kural sürümü 89 | red | red | doğru |

## Büyü matrisi (büyü başına)

Sembol: ✓ doğru, ✗ yanlış, ‼ çökme, ∅ uygulanmıyor, ? karar bekliyor. Bağlamların ayrıntısı CSV'de.

| Büyü | Sv | Mekanik | Satır | ✓ | ✗ | ‼ | ∅ | ? | Bulgu |
|---|---:|---|---:|---:|---:|---:|---:|---:|---|
| Acid Arrow | 2 | attack | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Acid Splash | 0 | save+alan(sphere) | 15 | 15 | 0 | 0 | 0 | 0 |  |
| Aid | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Alarm | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Alter Self | 2 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Animal Friendship | 1 | effect | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Animal Messenger | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Animal Shapes | 8 | effect (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Animate Dead | 3 | summon | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Animate Objects | 5 | summon | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Antilife Shell | 5 | zone+alan(emanation) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Antimagic Field | 8 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Antipathy/Sympathy | 8 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Arcane Eye | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Arcane Hand | 5 | summon | 16 | 2 | 14 | 0 | 0 | 0 | B10 B22 |
| Arcane Lock | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Arcane Sword | 7 | attack | 16 | 16 | 0 | 0 | 0 | 0 |  |
| Arcanist's Magic Aura | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Astral Projection | 9 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Augury | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Aura of Life | 4 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Awaken | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Bane | 1 | effect | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Banishment | 4 | effect | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Barkskin | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Beacon of Hope | 3 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Befuddlement | 8 | save | 13 | 13 | 0 | 0 | 0 | 0 |  |
| Bestow Curse | 3 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Black Tentacles | 4 | save+alan(cube) | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Blade Barrier | 6 | save+alan(wall) | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Bless | 1 | effect | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Blight | 4 | save | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Blindness/Deafness | 2 | save | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Blink | 3 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Blur | 2 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Burning Hands | 1 | save+alan(cone) | 17 | 14 | 3 | 0 | 0 | 0 |  |
| Call Lightning | 3 | save+alan(sphere) | 16 | 16 | 0 | 0 | 0 | 0 |  |
| Calm Emotions | 2 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Chain Lightning | 6 | save | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Charm Monster | 4 | effect | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Charm Person | 1 | effect | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Chill Touch | 0 | attack | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Chromatic Orb | 1 | attack | 19 | 19 | 0 | 0 | 0 | 0 |  |
| Circle of Death | 6 | save+alan(sphere) | 14 | 13 | 1 | 0 | 0 | 0 |  |
| Clairvoyance | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Clone | 8 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Cloudkill | 5 | save+alan(sphere) | 20 | 19 | 1 | 0 | 0 | 0 | B21 |
| Color Spray | 1 | save+alan(cone) | 8 | 7 | 1 | 0 | 0 | 0 |  |
| Command | 1 | effect | 10 | 10 | 0 | 0 | 0 | 0 |  |
| Commune | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Commune with Nature | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Comprehend Languages | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Compulsion | 4 | save+alan(sphere) | 8 | 7 | 1 | 0 | 0 | 0 | B15 |
| Cone of Cold | 5 | save+alan(cone) | 15 | 14 | 1 | 0 | 0 | 0 |  |
| Confusion | 4 | save+alan(sphere) | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Conjure Animals | 3 | summon+alan | 3 | 0 | 3 | 0 | 0 | 0 |  |
| Conjure Celestial | 7 | save+alan(sphere) | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Conjure Elemental | 5 | summon+alan | 8 | 1 | 7 | 0 | 0 | 0 | K04 |
| Conjure Fey | 6 | attack | 16 | 16 | 0 | 0 | 0 | 0 |  |
| Conjure Minor Elementals | 4 | buff | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Conjure Woodland Beings | 4 | save(emanation) | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Contact Other Plane | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Contagion | 5 | save | 12 | 12 | 0 | 0 | 0 | 0 |  |
| Contingency | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Continual Flame | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Control Water | 4 | girdap (alan, sürüm 84) | 18 | 6 | 12 | 0 | 0 | 0 | U02 |
| Control Weather | 8 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Counterspell | 3 | utility | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Create Food and Water | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Create or Destroy Water | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Create Undead | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Creation | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Cure Wounds | 1 | heal | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Dancing Lights | 0 | zone+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Darkness | 2 | zone+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Darkvision | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Daylight | 3 | zone+alan(sphere) | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Death Ward | 4 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Delayed Blast Fireball | 7 | zone+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Demiplane | 8 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Detect Evil and Good | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Detect Magic | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Detect Poison and Disease | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Detect Thoughts | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Dimension Door | 4 | teleport | 3 | 2 | 1 | 0 | 0 | 0 |  |
| Disguise Self | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Disintegrate | 6 | save | 15 | 15 | 0 | 0 | 0 | 0 |  |
| Dispel Evil and Good | 5 | buff | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Dispel Magic | 3 | dispel | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Dissonant Whispers | 1 | save | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Divination | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Divine Favor | 1 | buff | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Divine Smite | 1 | smite | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Divine Word | 7 | utility | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Dominate Beast | 4 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Dominate Monster | 8 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Dominate Person | 5 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Dragon's Breath | 2 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Dream | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Druidcraft | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Earthquake | 8 | save+alan(sphere) | 9 | 7 | 2 | 0 | 0 | 0 |  |
| Eldritch Blast | 0 | attack | 21 | 21 | 0 | 0 | 0 | 0 |  |
| Elementalism | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Enhance Ability | 2 | effect (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Enlarge/Reduce | 2 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Ensnaring Strike | 1 | smite | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Entangle | 1 | save+alan(cube) | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Enthrall | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Etherealness | 7 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Expeditious Retreat | 1 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Eyebite | 6 | save | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Fabricate | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Faerie Fire | 1 | save+alan(cube) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Faithful Hound | 4 | save+alan(sphere) | 2 | 2 | 0 | 0 | 0 | 0 |  |
| False Life | 1 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Fear | 3 | save+alan(cone) | 8 | 7 | 1 | 0 | 0 | 0 |  |
| Feather Fall | 1 | utility | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Find Familiar | 1 | summon | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Find Steed | 2 | summon | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Find the Path | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Find Traps | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Finger of Death | 7 | save | 13 | 13 | 0 | 0 | 0 | 0 |  |
| Fire Bolt | 0 | attack | 21 | 21 | 0 | 0 | 0 | 0 |  |
| Fire Shield | 4 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Fire Storm | 7 | save+alan(sphere) | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Fireball | 3 | save+alan(sphere) | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Flame Blade | 2 | attack | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Flame Strike | 5 | save+alan(sphere) | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Flaming Sphere | 2 | summon+alan | 7 | 0 | 7 | 0 | 0 | 0 |  |
| Flesh to Stone | 6 | save | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Floating Disk | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Fly | 3 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Fog Cloud | 1 | zone+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Forbiddance | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Forcecage | 7 | zone+alan | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Foresight | 9 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Freedom of Movement | 4 | effect | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Freezing Sphere | 6 | save+alan(sphere) | 15 | 14 | 1 | 0 | 0 | 0 |  |
| Gaseous Form | 3 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Gate | 9 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Geas | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Gentle Repose | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Giant Insect | 4 | summon | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Glibness | 8 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Globe of Invulnerability | 6 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Glyph of Warding | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Goodberry | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Grease | 1 | zone+alan(cube) | 10 | 10 | 0 | 0 | 0 | 0 |  |
| Greater Invisibility | 4 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Greater Restoration | 5 | cure | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Guardian of Faith | 4 | save+alan(sphere) | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Guards and Wards | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Guidance | 0 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Guiding Bolt | 1 | attack | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Gust of Wind | 2 | save+alan(line) | 8 | 7 | 1 | 0 | 0 | 0 |  |
| Hallow | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Hallucinatory Terrain | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Harm | 6 | save | 13 | 13 | 0 | 0 | 0 | 0 |  |
| Haste | 3 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Heal | 6 | heal | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Healing Word | 1 | heal | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Heat Metal | 2 | auto | 10 | 10 | 0 | 0 | 0 | 0 |  |
| Hellish Rebuke | 1 | save | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Heroes’ Feast | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Heroism | 1 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Hex | 1 | mark | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Hideous Laughter | 1 | effect | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Hold Monster | 5 | save | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Hold Person | 2 | save | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Holy Aura | 8 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Hunter's Mark | 1 | mark | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Hypnotic Pattern | 3 | save+alan(cube) | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Ice Knife | 1 | attack | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Ice Storm | 4 | save+alan(sphere) | 16 | 16 | 0 | 0 | 0 | 0 |  |
| Identify | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Illusory Script | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Imprisonment | 9 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Incendiary Cloud | 8 | save+alan(sphere) | 22 | 21 | 1 | 0 | 0 | 0 | B21 |
| Inflict Wounds | 1 | save | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Insect Plague | 5 | save+alan(sphere) | 19 | 19 | 0 | 0 | 0 | 0 |  |
| Instant Summons | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Invisibility | 2 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Irresistible Dance | 6 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Jump | 1 | effect | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Knock | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Legend Lore | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Lesser Restoration | 2 | cure | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Levitate | 2 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Light | 0 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Lightning Bolt | 3 | save+alan(line) | 17 | 14 | 3 | 0 | 0 | 0 |  |
| Locate Animals or Plants | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Locate Creature | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Locate Object | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Longstrider | 1 | effect | 4 | 4 | 0 | 0 | 0 | 0 |  |
| Mage Armor | 1 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Mage Hand | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Magic Circle | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Magic Jar | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Magic Missile | 1 | auto | 10 | 10 | 0 | 0 | 0 | 0 |  |
| Magic Mouth | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Magic Weapon | 2 | buff | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Magnificent Mansion | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Major Image | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Mass Cure Wounds | 5 | heal | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Mass Heal | 9 | utility | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Mass Healing Word | 3 | heal | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Mass Suggestion | 6 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Maze | 8 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Meld into Stone | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Mending | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Message | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Meteor Swarm | 9 | save+alan(sphere) | 16 | 15 | 1 | 0 | 0 | 0 |  |
| Mind Blank | 8 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Mind Spike | 2 | save | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Minor Illusion | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Mirage Arcane | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Mirror Image | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Mislead | 5 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Misty Step | 2 | teleport | 4 | 3 | 1 | 0 | 0 | 0 |  |
| Modify Memory | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Moonbeam | 2 | save+alan(sphere) | 19 | 19 | 0 | 0 | 0 | 0 |  |
| Move Earth | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Nondetection | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Pass without Trace | 2 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Passwall | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Phantasmal Force | 2 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Phantasmal Killer | 4 | save | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Phantom Steed | 3 | summon | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Planar Ally | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Planar Binding | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Plane Shift | 7 | utility | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Plant Growth | 3 | zone+alan(sphere) | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Poison Spray | 0 | attack | 20 | 20 | 0 | 0 | 0 | 0 |  |
| Polymorph | 4 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Power Word Heal | 9 | utility | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Power Word Kill | 9 | utility | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Power Word Stun | 8 | utility | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Prayer of Healing | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Prestidigitation | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Prismatic Spray | 7 | utility | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Prismatic Wall | 9 | zone+alan(wall) | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Private Sanctum | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Produce Flame | 0 | attack | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Programmed Illusion | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Project Image | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Protection from Energy | 3 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Protection from Evil and Good | 1 | buff | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Protection from Poison | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Purify Food and Drink | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Raise Dead | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Ray of Enfeeblement | 2 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Ray of Frost | 0 | attack | 21 | 21 | 0 | 0 | 0 | 0 |  |
| Ray of Sickness | 1 | attack | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Regenerate | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Reincarnate | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Remove Curse | 3 | dispel | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Resilient Sphere | 4 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Resistance | 0 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Resurrection | 7 | revive (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Reverse Gravity | 7 | utility | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Revivify | 3 | revive | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Rope Trick | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Sacred Flame | 0 | save | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Sanctuary | 1 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Scorching Ray | 2 | attack | 19 | 19 | 0 | 0 | 0 | 0 |  |
| Scrying | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Searing Smite | 1 | smite | 9 | 9 | 0 | 0 | 0 | 0 |  |
| Secret Chest | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| See Invisibility | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Seeming | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Sending | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Sequester | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Shapechange | 9 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Shatter | 2 | save+alan(sphere) | 15 | 15 | 0 | 0 | 0 | 0 |  |
| Shield | 1 | utility | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Shield of Faith | 1 | buff | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Shillelagh | 0 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Shining Smite | 2 | smite | 10 | 10 | 0 | 0 | 0 | 0 |  |
| Shocking Grasp | 0 | attack | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Silence | 2 | zone+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Silent Image | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Simulacrum | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Sleep | 1 | save+alan(sphere) | 8 | 8 | 0 | 0 | 0 | 0 |  |
| Sleet Storm | 3 | zone+alan(sphere) | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Slow | 3 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Sorcerous Burst | 0 | attack | 21 | 21 | 0 | 0 | 0 | 0 |  |
| Spare the Dying | 0 | revive | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Speak with Animals | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Speak with Dead | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Speak with Plants | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Spider Climb | 2 | effect | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Spike Growth | 2 | auto+alan(sphere) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Spirit Guardians | 3 | save(emanation) | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Spiritual Weapon | 2 | attack | 17 | 17 | 0 | 0 | 0 | 0 |  |
| Starry Wisp | 0 | attack | 20 | 20 | 0 | 0 | 0 | 0 |  |
| Stinking Cloud | 3 | save+alan(sphere) | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Stone Shape | 4 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Stoneskin | 4 | effect | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Storm of Vengeance | 9 | save+alan(sphere) | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Suggestion | 2 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| Summon Dragon | 5 | summon | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Sunbeam | 6 | save+alan(line) | 14 | 13 | 1 | 0 | 0 | 0 |  |
| Sunburst | 8 | save+alan(sphere) | 13 | 12 | 1 | 0 | 0 | 0 |  |
| Symbol | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Telekinesis | 5 | save+alan(cube) | 7 | 7 | 0 | 0 | 0 | 0 |  |
| Telepathic Bond | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Teleport | 7 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Teleportation Circle | 5 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Thaumaturgy | 0 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Thunderwave | 1 | save+alan(cube) | 15 | 14 | 1 | 0 | 0 | 0 |  |
| Time Stop | 9 | utility | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Tiny Hut | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Tongues | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Transport via Plants | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Tree Stride | 5 | teleport | 3 | 1 | 2 | 0 | 0 | 0 |  |
| True Polymorph | 9 | effect | 6 | 6 | 0 | 0 | 0 | 0 |  |
| True Resurrection | 9 | revive (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| True Seeing | 6 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| True Strike | 0 | attack | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Tsunami | 8 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Unseen Servant | 1 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Vampiric Touch | 3 | attack | 15 | 15 | 0 | 0 | 0 | 0 |  |
| Vicious Mockery | 0 | save | 15 | 15 | 0 | 0 | 0 | 0 |  |
| Vitriolic Sphere | 4 | save+alan(sphere) | 16 | 16 | 0 | 0 | 0 | 0 |  |
| Wall of Fire | 4 | save+alan(wall) | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Wall of Force | 5 | zone+alan(wall) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Wall of Ice | 6 | save+alan(wall) | 14 | 14 | 0 | 0 | 0 | 0 |  |
| Wall of Stone | 5 | zone+alan(wall) | 3 | 3 | 0 | 0 | 0 | 0 |  |
| Wall of Thorns | 6 | save+alan(wall) | 18 | 18 | 0 | 0 | 0 | 0 |  |
| Warding Bond | 2 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Water Breathing | 3 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Water Walk | 3 | effect | 2 | 2 | 0 | 0 | 0 | 0 |  |
| Web | 2 | save+alan(cube) | 5 | 5 | 0 | 0 | 0 | 0 |  |
| Weird | 9 | save+alan(sphere) | 13 | 12 | 1 | 0 | 0 | 0 |  |
| Wind Walk | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Wind Wall | 3 | zone+alan(wall) | 13 | 13 | 0 | 0 | 0 | 0 |  |
| Wish | 9 | utility | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Word of Recall | 6 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |
| Zone of Truth | 2 | utility (savaş dışı) | 1 | 1 | 0 | 0 | 0 | 0 |  |

## Silah matrisi

| Silah seçeneği | Özellik | Satır | ✓ | ✗ | ‼ | Bulgu |
|---|---|---:|---:|---:|---:|---|
| Club | yakın | 13 | 13 | 0 | 0 |  |
| Dagger | yakın, Finesse | 13 | 13 | 0 | 0 |  |
| Dagger (fırlatma) | menzilli, Finesse | 17 | 16 | 1 | 0 |  |
| Greatclub | yakın | 13 | 13 | 0 | 0 |  |
| Handaxe | yakın | 13 | 13 | 0 | 0 |  |
| Handaxe (fırlatma) | menzilli | 17 | 16 | 1 | 0 |  |
| Javelin | yakın | 13 | 13 | 0 | 0 |  |
| Javelin (fırlatma) | menzilli | 17 | 16 | 1 | 0 |  |
| Light Hammer | yakın | 13 | 13 | 0 | 0 |  |
| Light Hammer (fırlatma) | menzilli | 17 | 16 | 1 | 0 |  |
| Mace | yakın | 13 | 13 | 0 | 0 |  |
| Quarterstaff | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Sickle | yakın | 13 | 13 | 0 | 0 |  |
| Spear | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Spear (fırlatma) | menzilli, Versatile | 17 | 16 | 1 | 0 |  |
| Dart | menzilli, Finesse | 17 | 16 | 1 | 0 |  |
| Dart (fırlatma) | menzilli, Finesse | 17 | 16 | 1 | 0 |  |
| Light Crossbow | menzilli | 17 | 16 | 1 | 0 |  |
| Shortbow | menzilli | 17 | 16 | 1 | 0 |  |
| Sling | menzilli | 17 | 16 | 1 | 0 |  |
| Battleaxe | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Flail | yakın | 13 | 13 | 0 | 0 |  |
| Glaive | yakın, Heavy, Reach | 15 | 14 | 1 | 0 |  |
| Greataxe | yakın, Heavy | 14 | 14 | 0 | 0 |  |
| Greatsword | yakın, Heavy | 14 | 14 | 0 | 0 |  |
| Halberd | yakın, Heavy, Reach | 15 | 14 | 1 | 0 |  |
| Lance | yakın, Heavy, Reach | 15 | 14 | 1 | 0 |  |
| Longsword | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Maul | yakın, Heavy | 14 | 14 | 0 | 0 |  |
| Morningstar | yakın | 13 | 13 | 0 | 0 |  |
| Pike | yakın, Heavy, Reach | 15 | 14 | 1 | 0 |  |
| Rapier | yakın, Finesse | 13 | 13 | 0 | 0 |  |
| Scimitar | yakın, Finesse | 13 | 13 | 0 | 0 |  |
| Shortsword | yakın, Finesse | 13 | 13 | 0 | 0 |  |
| Trident | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Trident (fırlatma) | menzilli, Versatile | 17 | 16 | 1 | 0 |  |
| Warhammer | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| War Pick | yakın, Versatile | 13 | 13 | 0 | 0 |  |
| Whip | yakın, Finesse, Reach | 14 | 13 | 1 | 0 |  |
| Blowgun | menzilli | 17 | 16 | 1 | 0 |  |
| Hand Crossbow | menzilli | 17 | 16 | 1 | 0 |  |
| Heavy Crossbow | menzilli, Heavy | 18 | 17 | 1 | 0 |  |
| Longbow | menzilli, Heavy | 18 | 17 | 1 | 0 |  |
| Musket | menzilli | 17 | 16 | 1 | 0 |  |
| Pistol | menzilli | 17 | 16 | 1 | 0 |  |
| Unarmed Strike | yakın | 3 | 3 | 0 | 0 |  |

## Canavar saldırıları

579 saldırının 449 tanesinin bütün bağlamları doğru. Sorunlu olanlar:

| Saldırı | Mekanik | Satır | ✗ | Bulgu |
|---|---|---:|---:|---|
| Minotaur of Baphomet: Abyssal Glaive | yakın saldırı | 8 | 1 |  |
| Troll: Rend | yakın saldırı | 8 | 1 |  |
| Hill Giant: Tree Club | yakın saldırı | 8 | 1 |  |
| Wyvern: Sting | yakın saldırı | 8 | 1 |  |
| Young Red Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Black Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Blue Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Brass Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Bronze Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Copper Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Gold Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Green Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young Silver Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Young White Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Black Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Black Dragon: Acid Breath | save (DEX 18) | 4 | 4 | B01 |
| Adult Blue Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Blue Dragon: Lightning Breath | save (DEX 19) | 4 | 4 | B01 |
| Adult Brass Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Brass Dragon: Fire Breath | save (DEX 18) | 4 | 4 | B01 |
| Adult Brass Dragon: Sleep Breath | save (CON 18) | 2 | 2 |  |
| Adult Bronze Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Bronze Dragon: Lightning Breath | save (DEX 19) | 4 | 4 | B01 |
| Adult Bronze Dragon: Repulsion Breath | save (STR 19) | 2 | 2 |  |
| Adult Copper Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Copper Dragon: Acid Breath | save (DEX 18) | 4 | 4 | B01 |
| Adult Copper Dragon: Slowing Breath | save (CON 18) | 2 | 2 |  |
| Adult Gold Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Gold Dragon: Fire Breath | save (DEX 21) | 4 | 4 | B01 |
| Adult Gold Dragon: Weakening Breath | save (STR 21) | 2 | 2 |  |
| Adult Green Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Green Dragon: Poison Breath | save (CON 18) | 3 | 3 |  |
| Adult Red Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Red Dragon: Fire Breath | save (DEX 21) | 4 | 4 | B01 |
| Adult Silver Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult Silver Dragon: Cold Breath | save (CON 20) | 3 | 3 |  |
| Adult Silver Dragon: Paralyzing Breath | save (CON 20) | 2 | 2 |  |
| Adult White Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Adult White Dragon: Cold Breath | save (CON 19) | 3 | 3 |  |
| Ancient Black Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Black Dragon: Acid Breath | save (DEX 22) | 4 | 4 | B01 |
| Ancient Blue Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Blue Dragon: Lightning Breath | save (DEX 23) | 4 | 4 | B01 |
| Ancient Brass Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Brass Dragon: Fire Breath | save (DEX 21) | 4 | 4 | B01 |
| Ancient Brass Dragon: Sleep Breath | save (CON 21) | 2 | 2 |  |
| Ancient Bronze Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Bronze Dragon: Lightning Breath | save (DEX 23) | 4 | 4 | B01 |
| Ancient Bronze Dragon: Repulsion Breath | save (STR 23) | 2 | 2 |  |
| Ancient Copper Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Copper Dragon: Acid Breath | save (DEX 22) | 4 | 4 | B01 |
| Ancient Copper Dragon: Slowing Breath | save (CON 22) | 2 | 2 |  |
| Ancient Gold Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Gold Dragon: Fire Breath | save (DEX 24) | 4 | 4 | B01 |
| Ancient Gold Dragon: Weakening Breath | save (STR 24) | 2 | 2 |  |
| Ancient Green Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Green Dragon: Poison Breath | save (CON 22) | 3 | 3 |  |
| Ancient Red Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Red Dragon: Fire Breath | save (DEX 24) | 4 | 4 | B01 |
| Ancient Silver Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient Silver Dragon: Cold Breath | save (CON 24) | 3 | 3 |  |
| Ancient Silver Dragon: Paralyzing Breath | save (CON 24) | 2 | 2 |  |
| Ancient White Dragon: Rend | yakın saldırı | 8 | 1 |  |
| Ancient White Dragon: Cold Breath | save (CON 22) | 3 | 3 |  |
| Bugbear Warrior: Grab | yakın saldırı | 8 | 1 |  |
| Bugbear Warrior: Light Hammer | yakın saldırı | 8 | 1 |  |
| Dryad: Vine Lash | yakın saldırı | 8 | 1 |  |
| Centaur Trooper: Pike | yakın saldırı | 8 | 1 |  |
| Giant Constrictor Snake: Bite | yakın saldırı | 8 | 1 |  |
| Bugbear Stalker: Javelin | yakın saldırı | 8 | 1 |  |
| Bugbear Stalker: Morningstar | yakın saldırı | 8 | 1 |  |
| Air Elemental: Thunderous Slam | yakın saldırı | 8 | 1 |  |
| Barbed Devil: Tail | yakın saldırı | 8 | 1 |  |
| Earth Elemental: Slam | yakın saldırı | 8 | 1 |  |
| Half-Dragon: Claw | yakın saldırı | 8 | 1 |  |
| Drider: Foreleg | yakın saldırı | 8 | 1 |  |
| Giant Ape: Fist | yakın saldırı | 8 | 1 |  |
| Oni: Claw | yakın saldırı | 8 | 1 |  |
| Stone Giant: Stone Club | yakın saldırı | 8 | 1 |  |
| Chain Devil: Chain | yakın saldırı | 8 | 1 |  |
| Cloaker: Tail | yakın saldırı | 8 | 1 |  |
| Frost Giant: Frost Axe | yakın saldırı | 8 | 1 |  |
| Spirit Naga: Bite | yakın saldırı | 8 | 1 |  |
| Bone Devil: Claw | yakın saldırı | 8 | 1 |  |
| Bone Devil: Infernal Sting | yakın saldırı | 8 | 1 |  |
| Cloud Giant: Thunderous Mace | yakın saldırı | 8 | 1 |  |
| Fire Giant: Flame Sword | yakın saldırı | 8 | 1 |  |
| Guardian Naga: Bite | yakın saldırı | 8 | 1 |  |
| Horned Devil: Searing Fork | yakın saldırı | 8 | 1 |  |
| Roc: Beak | yakın saldırı | 8 | 1 |  |
| Nalfeshnee: Rend | yakın saldırı | 8 | 1 |  |
| Storm Giant: Storm Sword | yakın saldırı | 8 | 1 |  |
| Ice Devil: Tail | yakın saldırı | 8 | 1 |  |
| Iron Golem: Bladed Arm | yakın saldırı | 8 | 1 |  |
| Planetar: Radiant Sword | yakın saldırı | 8 | 1 |  |
| Dragon Turtle: Bite | yakın saldırı | 8 | 1 |  |
| Dragon Turtle: Tail | yakın saldırı | 8 | 1 |  |
| Dragon Turtle: Steam Breath | save (CON 19) | 3 | 3 |  |
| Balor: Lightning Blade | yakın saldırı | 8 | 1 |  |
| Pit Fiend: Bite | yakın saldırı | 8 | 1 |  |
| Pit Fiend: Devilish Claw | yakın saldırı | 8 | 1 |  |
| Pit Fiend: Fiery Mace | yakın saldırı | 8 | 1 |  |
| Solar: Flying Sword | yakın saldırı | 8 | 1 |  |
| Tarrasque: Bite | yakın saldırı | 8 | 1 |  |
| Tarrasque: Claw | yakın saldırı | 8 | 1 |  |
| Tarrasque: Thunderous Bellow | save (CON 27) | 3 | 3 |  |
| Giant Venomous Snake: Bite | yakın saldırı | 8 | 1 |  |
| Violet Fungus: Rotting Touch | yakın saldırı | 8 | 1 |  |
| Giant Octopus: Tentacles | yakın saldırı | 8 | 1 |  |
| Awakened Tree: Slam | yakın saldırı | 8 | 1 |  |
| Giant Elk: Ram | yakın saldırı | 8 | 1 |  |
| Plesiosaurus: Bite | yakın saldırı | 8 | 1 |  |
| Ankylosaurus: Tail | yakın saldırı | 8 | 1 |  |
| Bearded Devil: Infernal Glaive | yakın saldırı | 8 | 1 |  |
| Black Pudding: Dissolving Pseudopod | yakın saldırı | 8 | 1 |  |
| Chuul: Pincer | yakın saldırı | 8 | 1 |  |
| Giant Crocodile: Tail | yakın saldırı | 8 | 1 |  |
| Otyugh: Tentacle | yakın saldırı | 8 | 1 |  |
| Shambling Mound: Charged Tendril | yakın saldırı | 8 | 1 |  |
| Mammoth: Gore | yakın saldırı | 8 | 1 |  |
| Shield Guardian: Fist | yakın saldırı | 8 | 1 |  |
| Hydra: Bite | yakın saldırı | 8 | 1 |  |
| Tyrannosaurus Rex: Bite | yakın saldırı | 8 | 1 |  |
| Tyrannosaurus Rex: Tail | yakın saldırı | 8 | 1 |  |
| Glabrezu: Pincer | yakın saldırı | 8 | 1 |  |
| Behir: Bite | yakın saldırı | 8 | 1 |  |
| Behir: Lightning Breath | save (DEX 16) | 4 | 4 | B01 |
| Remorhaz: Bite | yakın saldırı | 8 | 1 |  |
| Purple Worm: Bite | yakın saldırı | 8 | 1 |  |
| Purple Worm: Tail Stinger | yakın saldırı | 8 | 1 |  |

## Yöntem

- **Sahne:** düz 31×45 altıgen zemin (kale-onu haritası, "Düz zemin" ortamı: ortam kuralı yok; zemin, nesne ve alanlar temiz), güncel kural sürümü, varsayılan Game Master anahtarları ve ev kuralları. Ev kuralı `carpmaHasari` (varsayılan açık, SRD'de yok) itmeli alan bağlamlarına karışmasın diye ikinci düşman itme ekseninin dışında.
- **Büyücü:** 20. seviye, büyü DC 18, büyü saldırısı +10, büyü değiştiricisi +4, her seviyeden 4 slot, sınıf özelliği yok. **Hedef:** AC 15, 300 HP, save değiştiricileri 0, türü SRD metnine göre (Beast, Humanoid…). **Canavar saldırısının hedefi:** AC 15, 999 HP, save +5.
- **Zar (kancalı Rng):** motorun zar istekleri amaçla yanıtlanır. Büyü saldırısı d20 tek zarda 8, çift zarda 2/16 (silah ve canavarda 19 ve 5/19); kip, motorun tuttuğu doğal zardan doğrulanır. Kritik 20, ıska 1. Save d20: başarısız 1, başarılı 20; dezavantaj sondası 19/3; yarım siper sondası 16 (yalnız +2 ile geçer), ¾ siper sondası 14 (yalnız +5 ile geçer). Hasar zarları yüze bağlı sabit (⌊yüz/2⌋ + 1: d4 3, d6 4, d8 5, d10 6, d12 7): toplam yalnız zar sayısına bağlı; zar ifadesi kanonik biçimde (yüz başına toplam zar + sabit) karşılaştırılır. Tepki ve seçim istemleri kancayla (Shield, Counterspell, Hellish Rebuke kullanılır; diğer tepkiler kullanılmaz).
- **Kahin (beklenen):** SRD 5.2.1 kaydından (data/srd/spells.json, data/srd/weapons.json) otomatik ayrıştırma — saldırı/save türü, hasar zarı ve türü, yarı hasar, durumlar, süre, konsantrasyon, yukarı slot, kantrip kademesi, alan, hedef türü, "görebildiğin yaratık", "creatures of your choice", "Advantage if you or your allies are fighting it" — ve SRD metninden elle okunan özel tablo (`src/sim/matris/ozel.ts`: yapım anı ya da tetik davranışı, seçimli büyüler, Ice Knife patlaması, Acid Arrow ıskası…). Motor kodu kahinde kullanılmaz; motorun büyü verisi yalnız komutun biçimini (alan nişanı, seçim) belirlemek için okunur.
- **D&D kuralları (kahinde):** direnç ⌊/2⌋, zayıflık ×2, bağışıklık 0; başarılı save'de yarı hasar (kantripte 0), ardından direnç; kritikte zarlar iki kat, sabitler bir kez; avantaj ve dezavantaj birbirini götürür; siper +2/+5 AC ve DEX save'e; Prone hedefe 5 ft içinden avantaj, uzaktan dezavantaj; Restrained hedefe avantaj ve DEX save'inde dezavantaj; Invisible hedefe dezavantaj, "görmen gereken" etki yapılamaz; Frightened saldırana dezavantaj; Charmed büyüleyene saldıramaz; menzilli saldırıda yanında düşman ve uzun menzil dezavantaj; Heavy silahta STR/DEX < 13 dezavantaj; konsantrasyon DC'si max(10, ⌊hasar/2⌋), en çok 30; yeni konsantrasyon eskisini bitirir; Counterspell başarısızlığında büyü boşa gider ve slot harcanmaz; Shield +5 AC (tetikleyen saldırıya da) ve Magic Missile'i keser; Blindsight/Truesight menzilindeki görünmez hedefe dezavantaj yok; gün ışığında Sunlight Sensitivity/Weakness/Hypersensitivity ve Light Sensitivity dezavantajı.
- **Yüzey/zemin:** beklenen, oyunun kendi tablosu (data/yuzey-etkilesimleri.json element satırları: ateş→yağ `fireOil`, soğuk→su `coldWater`, yıldırım→su `lightningWater`, kuvvet/gök gürültüsü→su `forceWater`).
- **Canavar saldırıları:** beklenen data/monsters.json'dan (saldırı bonusu, zar, tür; SRD metnindeki sabit hasar, "Advantage ile" alternatif zar) ve yukarıdaki kurallardan. Ek etkiler (rider) bu matriste ölçülmez.
- **Sonuç sınıfları:** *doğru* = karşılaştırılan bütün alanlar eşit; *yanlış* = motor sonuç üretiyor ama değer SRD'den farklı ya da SRD'nin yasakladığını kabul ediyor; *çökme* = komut istisna fırlatıyor; *uygulanmıyor* = SRD etkisi motorda yok (savaş dışı işaretli ya da beklenen durum/etki hiç üretilmiyor); *karar bekliyor* = SRD metni iki türlü okunabiliyor (bulgu kaydında gerekçe).

## Kahin ve ölçüm düzeltmeleri

Kahin motoru haklı çıkarmak için değiştirilmez; her değişiklik SRD alıntısıyla ya da ölçümün kendisiyle gerekçelendirilir.

- **Sabit hasarlı silah (Blowgun):** SRD 5.2.1 Damage Rolls: "Unless a rule says otherwise, you don't add your ability modifier to a fixed damage amount that doesn't use a roll, such as the damage of a Blowgun." İlk ölçümde kahin 1 + DEX bekliyordu (motor çöktüğü için karşılaştırılmamıştı); şimdi 1, zar yok, kritikte de 1.
- **Save kipinin ölçümü:** `save_resolved.mode` alanı motorun 41 save yolunun 27'sinde sabit 'normal', kalanında yalnız ortam kipi (Restrained, Dodge, Haste gibi durum/etki kaynaklı avantaj-dezavantaj yazılmaz). Kip artık atılan zardan okunur: kancaya gelen d20 save isteğinin `mode` alanı (olaydaki zarlarla eşleşen istek). Beklenen değişmedi (SRD Restrained: "You have Disadvantage on Dexterity saving throws."). Bu değişiklik ilk ölçümdeki hiçbir satırın sonucunu değiştirmedi (sürüm 82 ölçümü: yalnız Ç01 farkı).
- **Etkilenen sayımı iyileşmeyi de içerir:** Conjure Celestial: "For each creature you can see in the Cylinder, choose which of these lights shines on it: Healing Light … Searing Light." Dost iyileştiyse etkilenmiştir (eskiden yalnız save ve saldırı sayılıyordu).
- **Haritayı kaplayan küre (Storm of Vengeance):** "spreading to a radius of 300 feet. Each creature under the cloud when it appears must succeed on a Constitution saving throw". Kürenin yarıçapı içindeki büyücü ve dost da etkilenenlere girer (yalnız küre biçimli, herkesi etkileyen alanlarda; duvarlar hariç).
- **B11 yanlış bulguydu (Prismatic Spray):** SRD Prismatic Rays: "Successful Save: Half as much damage." Motor zaten yarı hasar veriyor (`saveEffect` → `hurt(..., half = başarı)`); ışın save'i `kind: 'save'` etiketsiz atıldığı için kanca save planı veremiyor, d20 = 10 ile hep başarısız ölçülüyordu (G02). Motor değişmedi; ölçüm aşağıdaki `saveEtiketsiz` yoluyla.
- **Haritayı kaplayan küre kuralının sınırı:** yalnız yarıçapı haritanın boyunu (45 altıgen) aşan kürede (Storm of Vengeance) uygulanır; serbest şekilli Fire Storm'da (veride 25 ft küre, seçilen altıgenler) uygulanmaz. Grup 1 ölçümü bu sınırla ve B11 ölçümüyle yeniden yapıldı (yanlış 57 → 55; iki satır kahin kaynaklıydı).
- **Harita/özel save yolu ölçülüyor (B06 da yanlış bulguydu):** `saveEffect` save'i `save_resolved` yerine `map_effect.roll` ile yazar ve d20'yi `kind: 'save'` etiketsiz atar (G02). Matris artık `map_effect.roll` save'lerini save sayar; bu yoldan save atan büyülerde (Wall of Ice kesmesi, Prismatic Spray ışınları) kanca etiketsiz d20'yi save planıyla yanıtlar (`ozel.ts` `saveEtiketsiz`). SRD Wall of Ice: "the creature is pushed to one side of the wall … and makes a Dexterity saving throw, taking 10d6 Cold damage on a failed save or half as much damage on a successful one." Motor bunu zaten yapıyordu; motor değişmedi. Aynı ölçüm düzeltmesi Rust Monster Antennae'nin metal taşımayan hedefe de save attırdığını görünür kıldı (B23; ilk ölçümde save görünmediği için doğru sayılıyordu).
- **Arcane Hand yapımda etki seçer (B10):** SRD 5.2.1: "When you cast the spell and as a Bonus Action on your later turns, you can move the hand up to 60 feet and then cause one of the following effects". Motor yapım komutundaki `choice` ile etkiyi zaten uyguluyordu; ne arayüz ne ölçüm `choice` gönderiyordu. Ölçüm artık yapımda Clenched Fist seçer ve eli hedefin yanına koyar (`ozel.ts` `elYeri`); beklenen değişmedi.
- **Kendinden yayılım (Holy Aura, B13):** SRD 5.2.1: "Range: Self … you emit an aura in a 30-foot Emanation. While in the aura, creatures of your choice have Advantage on all saving throws". Komut artık hedefsiz (büyücü) gönderilir; dostun yararı yayılım kapsamından ölçülür (eski ölçüm dostu hedefliyordu, motorun eski hedef modeline göreydi). Kahin düzeltmesi: "when a Fiend or an Undead hits an affected creature with a melee attack roll, the attacker must succeed on a Constitution saving throw or have the Blinded condition" — Blinded saldırana konur; aurdaki dostta Blinded beklenmez (ilk ölçümde beklenmiyordu çünkü satır reddediliyordu).
- **Sınıflandırma (3. grup):** Suggestion ve Mass Suggestion'ın "büyücü Charmed (hedef büyüleyen)" satırları önceki aşamalarda B16'ya sayılıyordu; zarar vermeyen büyünün büyüleyene yapılıp yapılamayacağı K01 kararı olduğu için K01'e bağlandı (K01 20 → 22; satır sonucu değişmedi, "karar bekliyor").
- **K01 kararı (kahin):** SRD 5.2.1 Charmed: "You can't attack the charmer or target the charmer with damaging abilities or magical effects." Kullanıcı kararı: yalnız saldırı ve zarar veren yetenek/büyü yasak; zarar vermeyen büyüler serbest. Kahin: saldırı zarlı büyü her zaman red; diğerleri SRD metninde hasar ifadesi varsa red, yoksa kabul (`srd.ts` `zararVerir`). Eskiden etki büyülerinin bu satırları "karar bekliyor", save büyülerininki (Hold Person, Blindness/Deafness, Command, Eyebite, Flesh to Stone, Hold Monster) koşulsuz "red" bekliyordu; ikisi de karara çekildi.
- **K02 kararı (kahin):** Spirit Guardians "whenever the Emanation enters a creature's space and whenever a creature enters the Emanation or ends its turn there"; Conjure Woodland Beings aynı kalıp; yapım cümlesi yok. Kullanıcı kararı: save zamanı metne göre. Kahin yapımda hedefe etki beklemez (`ozel.ts` `yapim: { tur: 'yok' }`; eskiden "karar bekliyor").
- **Karşılaştırma satırı (sürüm 82, son kahinle):** aynı son kahin ve ölçümle eski kurallar (`--kural-surumu 82`): önce/sonra farkının yalnız motor düzeltmelerinden geldiğini gösterir (82: yanlış 245, 83: 3). İlk ölçümden (235) farkı kahin/ölçüm düzeltmeleri ve K01–K04 kararları: karar bekleyen 29 satır karara göre doğru/yanlış sayılır; B22/B23 yeni bulgu satırları.
- **Görünüm notu G01 (sonucu etkilemez; 2026-11-19 düzeltildi):** günlük save satırı kipi eskiden `mode` alanından "normal" yazıyordu; artık save olaylarındaki `modeWhy` ile kip rozeti ve neden satırı ("Dezavantaj: Restrained (DEX save)") gösteriliyor. Matris kipi yine atılan zardan ölçer.

## Kapsam ve sınırlar

- 339 büyünün hepsi matriste; savaş dışı işaretli (ya da SRD'de 1 dakika ve üstü yapım süreli) büyüler tek satır: SRD etkisi savaşta anlamlıysa *uygulanmıyor*, değilse *doğru*.
- Silah: SRD Weapons tablosunun 38 silahı + fırlatma biçimleri + Unarmed Strike, 5. seviye Fighter (STR 16, DEX 14), ustalık seçilmemiş (Graze, Topple… karışmasın diye).
- Ölçülmeyenler: canavar saldırı ek etkileri (A2 envanteri ayrı), Multiattack, sınıf özellikleri (Sneak Attack, Rage…), sihirli eşyalar, çok altıgen gövde, irtifa/dikey, büyülerin sonraki turlardaki tekrarı (`spell_followup`), süren etkilerin sonraki zarlardaki sayısal katkısı (Bless +1d4 gibi: yalnız etkinin varlığı, süresi, konsantrasyon bağı ölçüldü), alan geometrisinin kenar altıgenleri (yalnız açıkça içeride/dışarıda konumlar).
- Telekinesis'in STR save'i yapılandırılmış olay (`save_resolved`) yerine günlük notuyla kaydediliyor; yalnız durum sonucu karşılaştırıldı.
- "Doğru" bir senaryonun doğru olduğunu söyler; bütün zar kombinasyonlarını değil.
- Yeniden üretmek için: `npx vite-node src/sim/mekanikMatris.ts -- --yaz`; tek büyü/saldırı ayrıntısı: `npx vite-node src/sim/mekanikMatris.ts -- --buyu "Fireball" --hepsi`; eski sürümle ölçüm: `-- --kural-surumu 82`; önce/sonra tablosuna aşama ekleme: `-- --etiket "Grup 1 sonrası"`.
