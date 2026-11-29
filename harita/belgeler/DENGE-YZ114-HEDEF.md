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

---

# BOSS-AYAR-2 (2026-11-29): ayar ve önce/sonra

Hedef (kullanıcı): `boss-hedef` (4 kişi, büyülü eşyasız), Normal, 114, Çöl + Mağara, 100 tohum. **Tarvok** 12. seviyede %30 (10 ve 14'te ±10:
%20–40), **Mora** 16. seviyede %20 (14 ve 18'de ±10: %10–30). Hex'e dokunulmadı. Yalnız veri (boss kâğıdı `data/kagit-dusmanlar.json`,
eşlikçi `data/sim-boss.json`); kural sürümü, YZ ve motor aynı. Parti 13, 17, 18. seviyeyle genişletildi (Wizard 13 Delayed Blast Fireball,
17 Meteor Swarm, 18 Power Word Stun; Cleric 13 Fire Storm, 17 Mass Heal, 18 Earthquake; Fighter/Rogue yeni yuva yok).

**Kurulum (ön iş 2):** iki boss da 20. seviye çok sınıflı kâğıt. Mora: Drow Wizard 14 (Aldatma Öğretisi) / Sorcerer 3 (Ceren Ürperten) /
Warlock 3 (Hortlak). Tarvok: Goliath (Stone) Barbarian 14 (Heybet Yolu) / Fighter 6 (Pehlivan). Motor çoklu sınıfı savaşta destekliyor
(MC3/MC4): Mora ortak yuva [4,3,3,3,2,1,1,1,1] (Wizard 14 + Sorcerer 3 = 17. büyücü seviyesi) + ayrı Pact 2 × 2. seviye, sınıf başına
DC (19); Tarvok Extra Attack yığılmıyor (Action başına 2 saldırı), Rage 5, Action Surge 1, Second Wind 3. Kırılan yer yok.
**Bulut sınırı:** bulutta `icerik/` yok; beş paket alt sınıfı özelliksiz çalıştı (bu belgedeki bütün bulut ölçümleri böyle). Yerelde yeniden ölçülmeli.

## Turlar

| Tur | Değişiklik | Neden | Sonuç (seviye 16 Mora / 12 Tarvok; Çöl / Mağara) |
|---|---|---|---|
| 1 | Mora: 2 Stone Golem eşlikçi, Faz 2 6d10 → 20d10, efsanevi 3 → 4, 12. seviye ASI WIS +2 → CON +2 (can 145 → 165). Tarvok: Faz 2 5d10 → 2d10, Faz 2 ek efsanevi 1 → 0 | Mora 4–6 turda düşüyordu (ön hat yok, havuz küçük); Tarvok 12'de %22/%27, hafif zayıflatma | Mora %94 / %55 (9–11 tur); **Tarvok %24 / %35 (ort. ≈ %30, tuttu)** |
| 2 | Mora iki aday: A 3 Stone Golem, B 2 Iron Golem (diğerleri tur 1) | Tanı (6 tohum): parti önce golemleri, sonra Mora'yı indiriyor (≈ 750–900 toplam hasar); Mora partiyi öldüremiyor | A %63 / %33 (harita farkı 30 puan); B %8 / %11 (tutarlı, biraz fazla güçlü) |
| 3 | Mora B + Faz 2 20d10 → 10d10; tam ızgara | B'yi hedefe yaklaştırmak | Mora %11 / %14 (ort. ≈ %12,5; hedef %20, 7,5 puan altında) |

## Önce / sonra (114, `boss-hedef`, Normal, 100 tohum; kazanım · ortalama tur · savaş başına ölen karakter)

| Boss | Seviye | Harita | Önce | Sonra | Bant |
|---|---|---|---|---|---|
| Mora | 14 | Çöl | %100 · 4,0 · 0,00 | %3 · 5,0 · 0,47 | %10–30 ✗ |
| Mora | 14 | Mağara | %94 · 5,8 · 0,09 | %6 · 7,7 · 0,41 | %10–30 ✗ |
| Mora | 16 | Çöl | %100 · 4,2 · 0,00 | %11 · 7,1 · 0,73 | hedef %20 (≈) |
| Mora | 16 | Mağara | %96 · 5,2 · 0,09 | %14 · 9,3 · 0,58 | hedef %20 (≈) |
| Mora | 18 | Çöl | %100 · 3,3 · 0,00 | %68 · 8,7 · 0,29 | %10–30 ✗ |
| Mora | 18 | Mağara | %100 · 2,8 · 0,00 | %75 · 8,8 · 0,31 | %10–30 ✗ |
| Tarvok | 10 | Çöl | %10 · 14,0 · 0,91 | %17 · 14,5 · 0,89 | %20–40 (−3) |
| Tarvok | 10 | Mağara | %17 · 10,0 · 0,70 | %16 · 10,3 · 0,76 | %20–40 (−4) |
| Tarvok | 12 | Çöl | %22 · 14,3 · 0,83 | %24 · 15,0 · 0,95 | hedef %30 ✓ (ort.) |
| Tarvok | 12 | Mağara | %27 · 12,5 · 0,93 | %35 · 11,6 · 0,82 | hedef %30 ✓ (ort.) |
| Tarvok | 14 | Çöl | %48 · 14,0 · 0,76 | %59 · 12,6 · 0,47 | %20–40 ✗ |
| Tarvok | 14 | Mağara | %60 · 11,1 · 0,52 | %70 · 10,3 · 0,47 | %20–40 ✗ |

Mora 18 ve Tarvok 14 "önce" satırları ayar öncesi ağaçta (worktree) koşuldu; diğer "önce" satırları yukarıdaki BOSS-HEDEF ölçümü.
Çökme yok. Tarvok 12'nin verisi tur 1'den beri değişmedi (tur 3'te yeniden koşulmadı).

## Yeni build'ler

- **Mora (Al-İha Mora):** Drow Wizard 14 (Aldatma Öğretisi) / Sorcerer 3 (Ceren Ürperten) / Warlock 3 (Hortlak); ASI 4 INT +2, 8 INT +2,
  **12 CON +2** (eskiden WIS +2; can 165, AC 17, DC 19); büyüler aynı (Greater Invisibility, Confusion, Hold Monster, Dominate Person, Eyebite,
  Mass Suggestion, Forcecage, Counterspell, Shield; Hex + Agonizing/Repelling Eldritch Blast; Subtle/Heightened Metamagic); LR 3,
  **efsanevi 4**, **Faz 2 10d10** (+1 efsanevi); **eşlikçi 2 Iron Golem** (yalnız sim listesi; Kolay eşlikçisiz kaldı).
- **Tarvok (Dağezen Tarvok):** Goliath (Stone) Barbarian 14 (Heybet Yolu) / Fighter 6 (Pehlivan), GWF, Grappler, ASI (STR 20, CON 20); can 239,
  AC 20; LR 3, efsanevi 3; **Faz 2 2d10, ek efsanevi 0**; eşlikçisiz.
- Sınıf karışımı ve alt sınıf kolu kullanılmadı: alt sınıflar bulutta özelliksiz olduğu için ölçülemezdi; karışım motorda sorunsuz.

## Tutmayanlar ve ne gerekir

- **Mora 16 (%12,5 / hedef %20):** bir küçük adım daha: efsanevi 4 → 3 ya da Faz 2 10d10 → 6d10 (tahmin +3–8 puan; 20d10 → 10d10 +3 getirdi). Ölçülmedi (3 tur sınırı).
- **Uçlar:** parti 2 seviye değişince kazanım 50–60 puan oynuyor (Mora 14 → 18: %4 → %72; Tarvok 10 → 14: %16 → %65). Partinin güç sıçramaları:
  13. seviye 7., 17. seviye 9. seviye büyüler (Meteor Swarm, Mass Heal), 18'de Power Word Stun. Tek sabit boss kâğıdıyla dört seviyede ±10 tutmaz.
  Gerekirse: (a) parti seviyesine göre değişen karşılaşma (eşlikçi sayısı, Faz 2, LR seviyeye bağlı; `sim-boss.json` ve Serüven verisinde seviyeli
  liste, sim aracı ve şema değişikliği), ya da (b) boss'ların hedef seviye aralığını daraltmak (Mora 15–17, Tarvok 11–13).
- **Yerel doğrulama:** `icerik/` ile (paket alt sınıfları açık) aynı ızgara yeniden ölçülmeli:
  `npm run sim:boss -- 100 --boss <mora|tarvok> --zorluk normal --parti boss-hedef --seviye <N> --senaryo <col|magara> --kural-surumu 114`.

---

# BOSS-OLCUM-YEREL (2026-11-29): aynı ızgara yerelde, `icerik/` ile

Yalnız ölçüm; boss kâğıdı, eşlikçi, kural sürümü ve motor BOSS-AYAR-2'deki gibi (dal `boss-hedef-parti`, `b8db395b`). `boss-hedef`, Normal, 114,
tohum 1–100, Çöl (`col`) + Mağara (`magara`). Yerel makine, 8 çekirdek, 6 iş paralel.

**İçerik doğrulaması.** `npm run check:icerik`: 12 paket, 0 hatalı (çalışır 400, kısmi 9, çalışmıyor 0, planlı 0, hikâye 39); `loadSimContent` → `icerik`.
Tohum 1'de boss savaşçısının `paket` verisi (savaş başı) ve günlükteki komutlar:

| Boss | Sınıf (seviye) / alt sınıf | Savaşa giren paket özellikleri |
|---|---|---|
| Mora | Wizard 14 / Aldatma Öğretisi | Büyüleyici Nazar (`durumUygula`), İçgüdüsel Sapma (`tepki`), Çift Tılsım (`buyuDegisimi`, kısmi); Zihin Değişimi hikâye |
| Mora | Sorcerer 3 / Ceren Ürperten | yok (3. seviyede yalnız Telepatik Sezgi, hikâye; ilk mekanik 6. seviyede) |
| Mora | Warlock 3 / Hortlak | Ölümün Kendisi (`buyuVer`) |
| Tarvok | Barbarian 14 / Heybet Yolu | Ulu'sal Paranoya (`boyut`), Element Rünü (`silahFirlat`), Dev Savuruşu (`zorlaHareket`), Ulu'sal Kudret (`boyut`) |
| Tarvok | Fighter 6 / Pehlivan | Rün İşleme ve Titan Hâli (`kaynak` `pk-pehlivan-dev` 6, `boyut`); Rün Siperi 7. seviyede |

Buluttaki fikstür kurulumunda (`icerik/` yok) boss'un paketi yalnız imza eşyalarıydı (`paket.altSinif: esya`). Kontrol: yerelde fikstürle
(`icerik/` yüklenmeden) Mora 16 ve Tarvok 12 yeniden koşuldu: bulut sonucunun **aynısı** (Mora %11 · 7,1 · 0,73 / %14 · 9,3 · 0,58; Tarvok %24 · 15,0 · 0,95 /
%35 · 11,6 · 0,82). Aşağıdaki farkların tek kaynağı paket alt sınıf özellikleri.

Ölçüm `sim:boss` ile aynı kurulum ve `measure` döngüsünü koşan geçici bir betikle (ölen sayısı için; depoya girmedi; 3 tohumda `sim:boss` ile aynı:
Tarvok 12 Çöl 1/3, 8,3 tur): `npm run sim:boss -- 100 --boss <mora|tarvok> --zorluk normal --parti boss-hedef --seviye <N> --senaryo <col|magara> --kural-surumu 114`.

## Sonuç (kazanım · ortalama tur · savaş başına ölen karakter; z = zaman aşımı)

| Boss | Seviye | Çöl | Mağara | Ortalama | Bant | Bulut (fikstür) |
|---|---|---|---|---|---|---|
| Mora | 15 | %2 · 5,8 · 0,54 (z1) | %5 · 8,7 · 0,57 (z6) | %3,5 | %10–30 ✗ (−6,5) | ölçülmedi |
| Mora | 16 | %10 · 7,6 · 0,71 (z2) | %14 · 9,4 · 0,56 (z7) | %12 | %10–30 ✓ (hedef %20, −8) | %11 · 7,1 · 0,73 / %14 · 9,3 · 0,58 |
| Mora | 17 | %50 · 8,5 · 0,54 (z2) | %49 · 9,6 · 0,55 (z6) | %49,5 | %10–30 ✗ (+19,5) | ölçülmedi |
| Tarvok | 11 | %5 · 8,0 · 0,58 | %13 · 7,4 · 0,39 (z1) | %9 | %20–40 ✗ (−11) | ölçülmedi |
| Tarvok | 12 | %23 · 9,3 · 0,43 | %31 · 8,4 · 0,55 (z1) | %27 | %20–40 ✓ (hedef %30, −3) | %24 · 15,0 · 0,95 / %35 · 11,6 · 0,82 |
| Tarvok | 13 | %54 · 7,9 · 0,39 | %39 · 7,7 · 0,39 | %46,5 | %20–40 ✗ (+6,5; Çöl +14) | ölçülmedi |

Çökme yok. Bulut BOSS-AYAR-2 ızgarası 14/16/18 ve 10/12/14 olduğundan 15, 17, 11, 13 için bulut karşılığı yok.

## Bulutla fark ve nedeni

- **Mora 16: fark yok** (−1 / 0 puan, tur +0,5 / +0,1). Paket özellikleri neredeyse hiç devreye girmiyor: 8 tohumluk günlükte paketli ve paketsiz
  komut dağılımı aynı (44 / 42 büyü, Innate Sorcery 8, Robe of the Blindspot 7); fark yalnız 2 tepki fazlası (İçgüdüsel Sapma) ve bir Yüzyıllık Ninni.
  Büyüleyici Nazar ve Çift Tılsım için YZ komutu yok; Ölümün Kendisi'nin verdiği büyü kullanılmadı. Zaman aşımı biraz arttı (Çöl 0 → 2, Mağara 6 → 7).
- **Tarvok 12: kazanım ≈ aynı (−1 / −4), ama savaş belirgin kısa ve daha az ölümlü:** tur 15,0 → 9,3 (Çöl), 11,6 → 8,4 (Mağara); ölen 0,95 → 0,43,
  0,82 → 0,55; Çöl zaman aşımı 4 → 0. Kaynak (8 tohum, Çöl / Mağara): **Dev Savuruşu** (Heybet Yolu, bonus eylem `zorlaHareket`) 23 / 33 kez,
  savaş başına ≈ 3–4; boyut özellikleri (Ulu'sal Paranoya 5 / 2, Ulu'sal Kudret 4 / 2, Titan Hâli 2 / 1); paketsizde bonus eylem Second Wind'e gidiyordu
  (19 → 14, 11 → 6). İtme ve büyüme boss'un hem vuruşunu hem açığını artırıyor: savaş iki yönde de çabuk bitiyor, kazanım bandı değişmiyor; yere düşen
  karakterin ölüm save'ine daha az tur kaldığı için ölen sayısı yarıya iniyor (bu son kısım çıkarım; ayrıca ölçülmedi).
- **Not (ürün):** mobil/APK'da `icerik/` yok (CLAUDE.md, DECISIONS AS2): orada boss'lar bulut ölçümü gibi oynar (Tarvok savaşı ≈ %60 uzun, ölüm 2 kat).

## Hedef: tutmayanlar ve ÖNERİ (uygulanmadı, ölçülmedi; sayılar tahmin)

Hedef Tarvok 11–13 ≈ %30, Mora 15–17 ≈ %20, ±10. Ortadaki seviyeler tutuyor (Mora 16 %12, Tarvok 12 %27); uçlar tutmuyor. Eğim tek seviyede ≈ 20 puan
(Mora 15 → 17: %3,5 → %12 → %49,5; Tarvok 11 → 13: %9 → %27 → %46,5); tek sabit kâğıtla üç seviyede ±10 tutmaz (BOSS-AYAR-2 "Uçlar" bulgusu `icerik/` ile de geçerli).
Öneri: partinin seviyesine göre karşılaşma (eşlikçi listesi seviyeli; Faz 2 / LR için seviyeli kâğıt değişkeni, ör. `kagit:mora@15`; sim aracı ve
Serüven verisinde şema değişikliği gerekir):

- **Mora 15 (%3,5; +16 gerekir): zayıflat.** Eşlikçi 2 Iron Golem → 1 Iron Golem + 1 Stone Golem (tur 2 verisi: Stone Golem eşlikçisi partiye ≈ 30–50 puan
  daha kolay), ya da Faz 2 10d10 → 0.
- **Mora 16 (%12; hedef %20): isteğe bağlı küçük adım.** Efsanevi 4 → 3 ya da Faz 2 10d10 → 6d10 (BOSS-AYAR-2 önerisi; +3–8 puan bekleniyor). Bant içinde, şart değil.
- **Mora 17 (%49,5; −30 gerekir): güçlendir.** Faz 2 10d10 → 20d10 (tur 1 değeri) + 3. eşlikçi (Stone Golem); 17'deki sıçrama partinin 9. seviye
  büyülerinden (Meteor Swarm, Mass Heal).
- **Tarvok 11 (%9; +11 en az, +21 hedef): zayıflat.** LR 3 → 2 ya da Dairesel Yıkım kurtarma DC 19 → 17 (BOSS-HEDEF önerisindeki %40–60 kolu);
  ikisi birlikte hedefe yaklaştırır.
- **Tarvok 13 (%46,5, Çöl %54; −16 gerekir): güçlendir.** Faz 2 2d10 → 5d10 ve Faz 2 ek efsanevi 0 → 1 (BOSS-AYAR-2 öncesi değerler). Çöl/Mağara farkı
  13'te ters döndü (Çöl partiye 15 puan kolay); ayar iki haritada birlikte ölçülmeli.
- Seviyeli karşılaşma istenmezse (b): boss'ların hedef aralığı tek seviyeye daraltılır (Mora 16, Tarvok 12); bu ikisi `icerik/` ile de tutuyor.

Doğrulama: kod değişmedi; `npm run typecheck` + `npm run build`. `check:harita` ve `check:ses` dokunulmadığı için çalıştırılmadı.
