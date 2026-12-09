# K18-WIZARD-KONTROL: k18-wizard × Alphazar "takılma / sonsuz döngü" şüphesi (salt okuma)

Tarih: 2026-12-06. Taban `origin/birlesik` (kural sürümü 125). Kod düzeltmesi yok.

**Kaynak şüphe:** DENGE.md, DENGE-KARARLARI-ONAY notu. "Önce" koşusu (kural sürümü 124, Tail `oncePerTurn` geçici olarak
kaldırılmış) 100 tohumda 3,3 saat sürdü ve bir zaman aşımı (z1) gördü. "Sonra" koşusu 20 dakika sürdü.

## Yöntem

- `sim:tek` boss listesi seçemiyor (senaryonun varsayılan düşmanlarını kullanır). Bu yüzden `sim:boss` ile aynı kurulum
  kullanıldı:
  - senaryo `k29-batak-adalar`, seviye 20, Normal listesi `{alphawyrm: 1}`,
  - kol hazırlıklı (thunder direnci), parti `k18-wizard`.
- Ölçüm, `playBattle`'ın aynısını yapan yerel bir betikle yapıldı (commit edilmedi). Betik şunları kaydetti:
  - tohum başına duvar süresi, tur sayısı ve en uzun tur süresi,
  - komut sayısı ve reddedilen komutlar,
  - 12 adım sınırına dayanan sıralar,
  - en yavaş karar (`chooseCommand`) ve boss irtifası / HP izi.
- Tur sınırı `roundLimit(20)` = 30 (`data/yapay-zeka.json` `turSiniri`).
- Doğrulama: `npm run sim:boss -- 20 --boss alphawyrm --partiler k18-wizard --kol hazırlıklı --zorluk normal`.

## Sonuçlar (20 tohum, 1–20)

| Koşul | Parti kazanma | Zaman aşımı | Tur (en az–en çok) | Savaş süresi | En yavaş karar | 12 adıma dayanan sıra |
|---|---|---|---|---|---|---|
| Güncel (125) | 20/20 | 0 | 9–20 | 15–29 sn | 2,2 sn (Mira, `cast_spell`) | 0 |
| Kural 124 | 12/20 | 0 | 13–29 | 12–34 sn | 2,5 sn (Mira, `move`) | 0 |
| Kural 124 + Tail turda-bir yok ("önce" koşulu) | 14/20 | 0 | 14–29 | 10–31 sn | 2,7 sn | 2 (tohum 6, 9) |

- 124 ile 125 farkının nedeni: Bataklık Adaları'nın sisi HAVA-H3 ile haritadan kalktı. Sis artık yalnız Game Master
  `map.weather`'ı ile geliyor.
- 124'teki %60, DENGE.md'deki %67 (k18-wizard, 100 tohum) ile tutarlı.
- `sim:boss` doğrulaması (güncel, 125): `| Alphazar (Kadim) | 20 | k18-wizard | hazırlıklı | Normal | 100% (20/20) | ort. tur 12.6 | 163 sn |`, toplam 2,7 dk.
- **Yan bulgu (denge):** HAVA-H3'ten (125) beri Alphazar k18-wizard'a karşı %100. DENGE.md'deki %60 "aralıkta" satırı
  124'e (sisli Bataklık Adaları) ait ve artık geçerli değil. Tam ölçüm yapılmadı (hafif doğrulama modu); "Dungeondex öncesi tam
  test turu"na not.

## Bulgular

1. **Sonsuz döngü ya da kilitlenme yok.**
   - 60 savaşın hiçbirinde reddedilen komut yok.
   - Hiçbir savaş tur sınırına ulaşmadı.
   - Hiçbir karar 3 saniyeyi aşmadı.
   - En uzun savaş 34 saniye.
   - Tek bir savaşın saatler sürmesi bu ölçümlerle mümkün görünmüyor.
   - "Önce" koşusunun 3,3 saati büyük olasılıkla ölçüm ortamından geliyordu: paralel süreçler ya da makine yükü (⚠ çıkarım).
     Tohum 1–20'de tekrar üretilemedi; o koşunun z1 tohumu 21–100 arasında olabilir.
2. **Savaşı uzatan gerçek etken: boss dalıyor, Fighter silahsız kalıyor.**
   - **Boss dalıyor.** Alphazar 1.–2. turda derin suya dalıyor (irtifa −5 ft) ve savaşın geri kalanını batık geçiriyor.
     60 savaşın 58'inde bitişte batıktı. Bu K73e YZ'si (`ai.ts` `waterCommand65`): menzilli tehdit varken dalar, tehdit sürerken batık
     kalır. Parti büyücülü olduğu için tehdit hiç bitmiyor.
   - **Silah düşüyor.** Tohum 15'te (kural 124, 29 tur) Bor (Fighter) 6. turda bayılıyor ve Longsword ile Javelin'i düşürüyor
     (`heldItems.ts`, `item_dropped` "bayıldı, elinden düştü"). Ayağa kalktıktan sonra savaş sonuna kadar (23 tur) yalnız
     Unarmed Strike ile vuruyor (hasar 6).
   - **Silahı geri almıyor.** YZ düşen silahı yalnız bitişikse alıyor (`ai.ts:1890-1892` `ownDroppedNear`, KARAR104-KALAN A7).
     Silah suyun kıyısında (10,4) kalıyor, Bor boss'a yürüyor ve bir daha dönmüyor. Wizard'ın Quarterstaff'ı ise yanına düştüğü
     için her seferinde geri alınıyor.
   - Kayıtlarda `pick_up`/`stand_up` sayısının yüksek olması (savaş başına 6–42 `stand_up`) da bunu destekliyor. Body Sweep
     Prone'u ve bayılma–kalkma döngüsü turları dolduruyor.
3. **Küçük sim yapay kalıntısı.** `playBattle`, sıra başına en çok 12 komut çalıştırıyor (`src/sim/balance.ts:284`).
   - "Önce" koşulunun 2 sırasında Bor'un komut listesi 12'yi geçti:
     second_wind, stand_up, shift_move, move, 4 saldırı, action_surge, 4 saldırı.
   - Sıra 12'de kesildi ve son saldırı yapılmadı (tohum 9).
   - Döngü değil, gerçek bir uzun sıra. Partinin hasarını çok az düşürüyor.

## Önerilen düzeltmeler (uygulanmadı)

1. **YZ: düşen silaha geri yürü** (en etkilisi).
   - `ownDroppedNear` bitişik olmayan kendi silahını da hedef alsın: yürüyüş maliyeti kalan hareketin içindeyse önce `move`,
     sonra `pick_up`.
   - Eşik `data/yapay-zeka.json`'da (ör. `silahGeriAlFt: 30`).
   - YZ kararı olduğundan sim imzaları değişir. Kural sürümü kapısı (`karar104On` deseni) gerekir; sonra denge regresyonu
     yapılır (yalnız ilgili boss satırları).
2. **YZ: batık boss'a karşı silah seçimi.** Su altında Impeded Weapons (K73c) yüzünden Fighter'ın kesici silahı dezavantajlı.
   Bitişik değilse ve Javelin elindeyse fırlatma (`Javelin (fırlatma)`) ya da Trident/Spear tercihi zaten seçenekler arasında.
   Ölçümden sonra karar verilmeli; kod gerekmeyebilir.
3. **Boss dalışı denge kararı.**
   - Alphazar'ın bütün savaşı batık geçirmesi tasarım gereği mi? "Kadim fırtına ejderi" için sahne açısından tartışmalı.
   - Seçenekler:
     - (a) Boss satırına `dalmaz` / YZ rol bayrağı (`data/yz-roller.json`),
     - (b) `waterCommand65`'e "efsanevi eylemi olan yaratık en çok N tur batık kalır" sınırı,
     - (c) senaryoyu derin suyu az bir Bataklık haritasına taşımak (`data/sim-boss.json`, kod yok, **en ucuzu**).
   - Kullanıcı kararı.
4. **Sim sıra sınırı.** `playBattle` 12 adım sınırını 16'ya çıkarmak ya da sınıra dayanınca uyarı yazmak.
   - Sim imzalarını değiştirebilir; ancak "Dungeondex öncesi tam test turu"nda yapılmalı.
5. **Zaman aşımının yeniden üretimi.** Tohum 21–100'de "önce" koşulu (`--kural-surumu 124`, Tail kısıtı yok) bu ölçüm
   betiğiyle tek tek koşulabilir; savaş başına ≈20 sn, 4 süreçte ≈7 dk.
   - Tam ölçüm yasağı nedeniyle yapılmadı; istenirse ayrı görev.
