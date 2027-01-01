# Yeni yaratıklar: tasarım ve taban stat blokları

Kaynak belge (Görev KESIM-VE-EKLEME, 2026-12-04). Üç görevin ilki:

1. **KESIM-VE-EKLEME** (bu belge §1–§3): görseller kesildi, her yaratık oyunda görünür ve seçilebilir (taban stat bloğu).
2. **ANLATI-VE-MEKANIK** (sonraki görev): imza özellikler, özel kurallar, metinler, CR tespiti, ölçüm. Bu belgeyi ve üreticiyi genişletir.
3. **KARA-MALEK-KAGIT**: Kara Malek'in yedi karakter kâğıdı (görseller bu görevde kesildi, bağlanmadı).

Üretici: `node scripts/yeni-canavarlar.mjs` (yaratık tablosu betiğin başında, TEK YER). Yazdığı dosyalar:

- `data/canavarlar-yeni.json`: Monster kayıtları (`kaynak: yeni-1`, `imza: bekliyor`) ve yan tablolar (`yer`, `dex`, `adlar`, `ozellikler`, `gorunumler`, `giris`, `taban`).
- `data/aciklamalar-tr-canavar.json`, `data/aciklamalar-en-canavar.json`: Dungeondex özellik/eylem açıklamaları (yalnız bu kimlikler).
- `data/efsanevi.json`: boss satırları (yalnız bu kimlikler).
- Bu belgenin §3 tablosu.

Görseller `node scripts/yeni-canavar-gorsel.mjs` ile kesilir (`data/yeni-canavar-gorsel.json`; kontrol sayfaları `harita/belgeler/yeni-canavar-kontrol/`).

## 1. Kapsam

- 35 yaratık + Kaşgarlı Mamut (NPC, iki görünüm, stat yok; oyunda NPC kişi kaydı düzeni olmadığı için yalnız görsel eşlemesinde, bağlanmamış).
- Bu görevde **imza özellik, özel kural, yeni motor mekaniği ve denge ölçümü yok**. Kural sürümü ve kayıt sürümü değişmedi. `data/monsters.json` değişmedi.
- KESIM-VE-EKLEME'de her kayıtta `imza: "bekliyor"` idi; ANLATI-VE-MEKANIK 1'den beri `imza: "var"` (§4).
- İki görünümlü kayıtlar savaşta ilk görünümle oynar; görünüm değişimi 2. görevde. İkinci görünümler Dungeondex vitrininde seçilir (`gorunumler`). Han-ı Yağma'nın masum görünümü yalnız Dungeondex'te ("Önce"); savaş haritasında masum jeton yok.
- Gonca-i Bükrek: savaş jetonu kumdan fırlamış baş (`avatar` = `boss/gonca-i-bukrek-bas.webp`, `jetonOlcek` 3,3: altıgen tabanından biraz taşar), Dungeondex vitrini tam boy, giriş kartı `boss-giris/gonca-i-bukrek.webp`.

## 2. Taban stat kuralı

- **Eğri:** CR ≥ 6 için DENGE-DEVAM boss çizgisi (`scripts/lib/boss-egri.mjs` `egri`): AC, can, saldırı bonusu, DC, tur hasarı. CR 1–5 tablonun altında: CR 1 çapasından (SRD 5.2.1 CR 1 canavarlarının ortancası: AC 13, can 26, saldırı +5, DC 11, tur hasarı 9) CR 6 değerine doğrusal (yarım yukarı yuvarlanır). `boss-egri.mjs` değişmedi.
- **Boss ve büyük boss:** tur hasarı × 1,15 (`egri(cr, { boss: true })`); Legendary Resistance CR 9–12 → 1, 13–16 → 2, 17–20 → 3, 27 → 4; efsanevi eylem 3 hak, ana yakın dövüş saldırısını yineleyen tek eylem (`kind: strike`). Diğer rollerde bunlar yok.
- **Gonca-i Bükrek (kullanıcı onaylı):** AC 24, can 610, saldırı +18, DC 25, tur hasarı ≈ 120.
- **Vuruş sayısı (Multiattack):** CR ≤ 2 → 1, 3–10 → 2, 11–16 → 3, 17+ → 4. İki saldırı türünde ana saldırıya fazlası (2 → 1/1, 3 → 2/1, 4 → 2/2). Vuruş başına hasar = tur hasarı / vuruş; zar sayısı = (vuruş başına − değiştirici) / zar ortalaması, en az 1.
- **Saldırı bonusu:** eğrinin saldırı bonusu; saldırı yeteneğinin değiştiricisi = bonus − yeterlilik (yetenek puanı = 10 + 2 × değiştirici). Hasar değiştiricisi aynı.
- **Yetenek puanları:** boyut şablonu (M 12/12/12/8/10/8, L 16/12/14/6/12/8, H 20/8/18/6/12/8, G 26/6/22/4/12/8), türün zihin puanları (INT/WIS/CHA), rol eki (pusu ve kaçak DEX +4; sürü DEX +2, WIS +2; destek WIS +2, CHA +4; bölük CON +2; boss CON/WIS/CHA +2), CON + ⌊CR / 3⌋ (en çok 28), saldırı yeteneği eğriden.
- **Kurtarma ve beceri:** boss saldırı yeteneği, CON ve WIS kurtarmasında yetkin; herkes Algı'da, pusu/kaçak/sürü Gizlilik'te yetkin.
- **Karanlık görüş:** Humanoid yok (Ork Borucu 60 ft), Aberration 120 ft, diğerleri 60 ft.
- **Hareket (görev metni):** yüzme Göl Atı 60, Batak Yayını 40, Buz Altı Kapanı 40, Boğulmuş Tayfa 30, Gemi Kurdu 40, Girdap Ağzı 20, Sülük Anası 30 (hepsi `Amphibious`: havada ve suda solur); kazma Bükrek Yavrusu 30, Gonca-i Bükrek 40 (motorun "Hız: Burrow" notu); hız 0 Han-ı Yağma ve Taht-ı Yağma; hız 5 ft Girdap Ağzı; hız 60 ft Lanetli Yemin Bozan. Diğer hızlar boyuttan (M 30, L 40, H 40, G 50; Dikenli Kaplan 50, Göl Atı 60).
- **Saldırılar:** görsele uyan sıradan yakın dövüş saldırıları (ısırık, pençe, darbe ya da elindeki silah); Boynuzlu Avcı uzun yay (Multiattack) + av bıçağı (tek saldırı ve efsanevi eylem), Kaçırıcı ağ yerine sopa. Ek hasar, durum ve alan yok.
- **Gruplar ve ortam:** altı lanetli (Gladyatör, Kral, Yemin Bozan, Cellat, Kadı, Zindancı) "Lanetliler" grubunda, ortamları mekânlarının haritaları; diğerleri mekân sütunundaki bölgenin grubunda ve haritalarında (Deniz: SRD deniz canlılarının ortamı `gemi`, `ada`). Hepsi Game Master düşman seçicisinde (grup adıyla) ve Dungeondex Canavarlar listesinde.
- **Tur hasarı (gerçek):** zar yuvarlaması yüzünden eğriden birkaç puan sapabilir; §3'te ikisi birlikte.

## 3. Üretilen taban tablosu

<!-- uret:yeni-stat -->
| kimlik | ad (EN / TR) | rol | boyut | tür | CR | AC | can | saldırı | DC | tur hasarı (eğri / gerçek) | hız | saldırılar | LR | grup |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| scarecrow | Scarecrow / Korkuluk | pusu | M | construct | 1 | 13 | 26 | +5 | 11 | 9 / 8 | 30 ft | Sickle 2d4+3 | — | Batı Kıyısı |
| orc-hornblower | Orc Hornblower / Ork Borucu | destek | M | humanoid | 1 | 13 | 26 | +5 | 11 | 9 / 10 | 30 ft | Handaxe 2d6+3 | — | Orman |
| snatcher | Snatcher / Kaçırıcı | kaçak | M | humanoid | 2 | 14 | 45 | +5 | 12 | 15 / 13 | 30 ft | Club 3d6+3 | — | Yollar |
| yeti | Yeti / Yeti | sıradan | L | monstrosity | 3 | 15 | 64 | +6 | 13 | 21 / 22 | 40 ft | Claw 2d6+4 ×2; Chilling Gaze 3d8 (tek) | — | Buzul |
| quill-pard | Thorned Tiger / Dikenli Kaplan | sürü | L | monstrosity | 4 | 15 | 82 | +6 | 13 | 28 / 27 | 50 ft | Bite 2d8+4; Claw 3d6+4 | — | Dağ |
| lake-horse | Lake Horse / Göl Atı | pusu | L | fey | 4 | 15 | 82 | +6 | 13 | 28 / 27 | 60 ft, yüzme 60 | Hooves 2d8+4; Bite 3d6+4 | — | Göl ve nehir kıyıları |
| bone-serpent | Bone Serpent / Kemik Yılanı | pusu | L | undead | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft | Bite 2d10+4; Tail 3d8+4 | — | Derinlikler |
| bukrek-yavrusu | Bükrek Hatchling / Bükrek Yavrusu | pusu | L | monstrosity | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft, kazma 30 | Bite 2d10+4; Mandibles 3d8+4 | — | Çöl |
| ice-lurker | Ice Lurker / Buz Altı Kapanı | pusu | L | monstrosity | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft, yüzme 40 | Bite 2d10+4; Claw 3d8+4 | — | Buzul |
| ash-reptile | Ash Reptile / Kül Sürüngeni | sürü | M | monstrosity | 6 | 17 | 120 | +7 | 15 | 40 / 41 | 30 ft | Bite 2d8+4; Claw 5d6+4; Ember Spit 11d6 (tek) | — | Volkan |
| nazire | Nazire / Nazire | tekil | M | monstrosity | 6 | 17 | 120 | +7 | 15 | 40 / 43 | 30 ft | Longsword 4d8+4; Slam 5d6+4 | — | Yollar |
| mora-company | Mora's Company / Mora Bölüğü | bölük | H | humanoid | 7 | 17 | 130 | +8 | 15 | 44 / 45 | 40 ft | Spear 4d8+5; Shield Bash 5d6+5 | — | Yerleşimler |
| moss-giant | Moss Giant / Yosun Devi | tekil | H | giant | 8 | 17 | 140 | +8 | 15 | 48 / 42 | 40 ft | Slam 3d10+5 ×2; Log Throw 3d10+5 (tek) | — | Bataklık |
| yar-i-kadim | Old Friend / Yâr-ı Kadim | tekil | M | aberration | 9 | 18 | 159 | +9 | 16 | 50 / 49 | 30 ft | Walking Stick 6d6+5; Clutching Hands 4d8+5 | — | Kamp ateşi |
| han-i-yagma | The Hungry Inn / Han-ı Yağma | boss | H | construct | 9 | 18 | 159 | +9 | 16 | 57 / 58 | 0 ft | Bite 4d12+5; Tongue 5d8+5 | 1 | Yerleşimler |
| drowned-crew | Drowned Crew / Boğulmuş Tayfa | bölük | H | undead | 9 | 18 | 159 | +9 | 16 | 50 / 49 | 40 ft, yüzme 30 | Cutlass 4d8+5; Hook 6d6+5 | — | Deniz |
| bone-keeper | Bone Keeper / Kemik Bekçisi | boss | H | undead | 13 | 18 | 190 | +11 | 18 | 67 / 70 | 40 ft | Claw 4d8+6 ×2; Antler Gore 3d10+6 | 2 | Orman |
| statue-golem | Chained Colossus / Zincirli Heykel | boss | H | construct | 13 | 18 | 190 | +11 | 18 | 67 / 66 | 40 ft | Slam 3d10+6 ×3; Chain Sweep 13d8 (tek) | 2 | Çöl |
| mire-catfish | Mire Catfish / Batak Yayını | pusu | H | monstrosity | 10 | 18 | 178 | +10 | 17 | 52 / 49 | 40 ft, yüzme 40 | Bite 3d12+6; Tail 4d8+6; Shock 9d10 (tek) | — | Bataklık |
| cursed-gladiator | Cursed Gladiator / Lanetli Gladyatör | boss | L | monstrosity | 11 | 18 | 182 | +10 | 17 | 62 / 63 | 40 ft | Stocks 3d10+6 ×2; Fist 3d8+6 | 1 | Lanetliler |
| cursed-king | Cursed King / Lanetli Kral | boss | M | undead | 15 | 19 | 210 | +12 | 19 | 71 / 74 | 30 ft | Rotting Fist 4d8+7 ×2; Claw 5d6+7; Wail 12d8 (tek) | 2 | Lanetliler |
| zulmet | Zulmet / Zulmet | boss | L | aberration | 12 | 18 | 186 | +11 | 18 | 64 / 63 | 40 ft | Claw 3d8+7 ×2; Bite 3d10+7 | 1 | Derinlikler |
| hullworm | Hullworm / Gemi Kurdu | tekil | H | monstrosity | 12 | 20 | 167 | +11 | 18 | 56 / 58 | 40 ft, yüzme 40 | Bite 2d12+7 ×2; Ram 2d10+7; Beam Sweep 10d10 (tek) | — | Deniz |
| cursed-oathbreaker | Cursed Oathbreaker / Lanetli Yemin Bozan | boss | L | undead | 13 | 18 | 190 | +11 | 18 | 67 / 62 | 60 ft | Longsword 2d8+6 ×2; Hooves 4d8+6 | 2 | Lanetliler |
| taht-i-yagma | The Hungry Throne / Taht-ı Yağma | boss | H | construct | 13 | 18 | 190 | +11 | 18 | 67 / 74 | 0 ft | Bite 3d12+6 ×2; Carpet Tongue 4d8+6 | 2 | Yerleşimler |
| leech-mother | Leech Mother / Sülük Anası | boss | H | monstrosity | 13 | 18 | 190 | +11 | 18 | 67 / 66 | 40 ft, yüzme 30 | Bite 3d10+6 ×2; Body Slam 3d10+6 | 2 | Bataklık |
| cursed-executioner | Cursed Executioner / Lanetli Cellat | boss | L | undead | 14 | 19 | 200 | +12 | 19 | 69 / 65 | 40 ft | Greataxe 2d12+7 ×2; Chain 4d8+7 | 2 | Lanetliler |
| efsunbaga | Spelltoad / Efsunbağa | boss | H | monstrosity | 14 | 19 | 200 | +12 | 19 | 69 / 65 | 40 ft | Bite 2d12+7 ×2; Tongue 4d8+7 | 2 | Buzul |
| horned-huntsman | Horned Huntsman / Boynuzlu Avcı | boss | M | fey | 14 | 19 | 200 | +12 | 19 | 69 / 75 | 30 ft | Longbow 4d8+7 ×3; Hunting Knife 5d6+7 (tek) | 2 | Orman |
| cursed-judge | Cursed Judge / Lanetli Kadı | boss | L | undead | 15 | 19 | 210 | +12 | 19 | 71 / 74 | 40 ft | Scepter 4d8+7 ×2; Grasp 5d6+7 | 2 | Lanetliler |
| maelstrom-maw | Maelstrom Maw / Girdap Ağzı | boss | H | monstrosity | 15 | 19 | 210 | +12 | 19 | 71 / 77 | 5 ft, yüzme 20 | Bite 3d12+7 ×2; Tendril 4d8+7; Anchor Fling 3d10+7 (tek) | 2 | Deniz |
| walking-grove | Walking Grove / Yürüyen Koru | boss | H | plant | 15 | 19 | 210 | +12 | 19 | 71 / 71 | 40 ft | Branch Slam 3d10+7 ×2; Root Lash 4d8+7; Boulder Throw 3d10+7 (tek) | 2 | Orman |
| cursed-jailer | Cursed Jailer / Lanetli Zindancı | boss | H | aberration | 19 | 20 | 307 | +14 | 21 | 83 / 80 | 40 ft | Cage Slam 2d10+8 ×2; Chain 3d8+8 ×2 | 3 | Lanetliler |
| koro-yi-nisyan | Choir of Oblivion / Koro-yı Nisyan | boss | H | aberration | 17 | 19 | 250 | +14 | 21 | 76 / 72 | 40 ft | Bite 2d10+8 ×2; Slam 2d8+8 ×2; Frost Breath 17d8 (tek) | 3 | Yerleşimler |
| night-raven | Night Raven / Gece Kuzgunu | sıradan | L | beast | 2 | 14 | 45 | +6 | 12 | 17 / 16 | 10 ft, uçma 80 | Beak 1d8+4; Talons 1d8+4 | — | Dağ |
| white-eagle | White Eagle / Ak Kartal | sıradan | L | beast | 2 | 13 | 59 | +6 | 12 | 17 / 16 | 10 ft, uçma 80 | Beak 1d8+4; Talons 1d8+4 | — | Dağ |
| polar-horse | Polar Horse / Kutup Atı | sıradan | L | beast | 1 | 11 | 34 | +7 | 12 | 9 / 9 | 40 ft | Hooves 1d8+5 | — | Buzul |
| polar-camel | Polar Camel / Kutup Devesi | sıradan | L | beast | 2 | 12 | 68 | +7 | 13 | 9 / 9 | 40 ft | Claw 1d8+5 | — | Buzul |
| desert-bear | Desert Bear / Çöl Ayısı | sıradan | L | beast | 3 | 12 | 93 | +7 | 13 | 20 / 20 | 40 ft | Bite 1d10+5; Claw 1d10+5 | — | Çöl |
| ember-axolotl | Ember Axolotl / Kor Aksolotl | sıradan | L | beast | 3 | 14 | 102 | +5 | 13 | 18 / 18 | 30 ft | Bite 1d10+3; Tail 1d8+3 | — | Volkan |
| lava-seadragon-young | Young Lava Seadragon / Genç Lav Ejderi | sıradan | L | beast | 2 | 14 | 60 | +5 | 12 | 14 / 15 | 30 ft | Bite 1d10+3; Tail 1d8+3; Magma Jet 3d8 (tek) | — | Volkan |
| lava-seadragon | Lava Seadragon / Lav Ejderi | sıradan | H | beast | 6 | 16 | 125 | +8 | 15 | 41 / 41 | 30 ft | Bite 4d8+5; Tail 3d8+5; Magma Jet 6d8 (tek) | — | Volkan |
| lava-seadragon-elder | Elder Lava Seadragon / Ulu Lav Ejderi | sıradan | H | beast | 12 | 18 | 200 | +12 | 18 | 76 / 76 | 30 ft | Bite 6d10+8; Tail 6d8+8; Magma Jet 10d8 (tek) | — | Volkan |
| swarm-of-cinder-piranhas | Swarm of Cinder Piranhas / Köz Pirana Sürüsü | sürü | M | beast | 2 | 13 | 45 | +5 | 11 | 15 / 15 | 5 ft | Bites 2d4+3 | — | Volkan |
| glargin | Glargin / Glargin | boss | H | aberration | 24 | 22 | 430 | +17 | 22 | 86 / 84 | uçma 30 | Grasping Arm 2d8+10 ×3; Collapse 8d10 (tek) | 3 | Derinlikler |
| bicimlenemeyen-sima | The Unshapen Visage / Biçimlenemeyen Sima | boss | H | ooze | 20 | 20 | 335 | +14 | 21 | 72 / 69 | 30 ft | Lashing Tendril 2d6+8; Pseudopod 2d8+8 ×2; Gaze 12d10 (tek) | 2 | Derinlikler |
| sima-parcasi | Visage Fragment / Sima Parçası | sıradan | L | ooze | 5 | 16 | 101 | +7 | 14 | 34 / 36 | 30 ft | Pseudopod 2d6+4 ×2 | — | Derinlikler |
| mah-i-mevt | The Grave Moon / Mah-ı Mevt | boss | G | undead | 25 | 21 | 440 | +17 | 23 | 95 / 87 | uçma 30 | Bone Crash 3d10+9 ×3; Grave Beam 3d10+9 (tek) | 3 | Derinlikler |
| karabasan | The Nightcoil / Karabasan | boss | G | aberration | 23 | 21 | 540 | +16 | 23 | 100 / 101 | 40 ft | Bite 4d12+9 ×2; Constrict 4d10+9; Dream Tide 14d10 (tek) | 3 | Derinlikler |
| fecr-i-kazip | The False Dawn / Fecr-i Kâzip | boss | H | aberration | 22 | 20 | 570 | +15 | 22 | 95 / 96 | 40 ft | Claw 3d10+8 ×2; Bite 5d8+8 | 3 | Derinlikler |
| hiclik-billuru | The Null Prism / Hiçlik Billuru | boss | H | construct | 22 | 22 | 520 | +15 | 22 | 100 / 99 | uçma 30 | Shard Slam 3d10+8 ×3; Force Ray 3d12+8 (tek) | 3 | Derinlikler |
| kefen-kurdu | The Shroudworm Host / Kefen Kurdu | boss | H | undead | 21 | 18 | 440 | +14 | 21 | 95 / 96 | 40 ft | Bites 4d8+7 ×3 | 3 | Derinlikler |
| kefen-surusu | Shroudworm Swarm / Kefen Sürüsü | sıradan | M | undead | 5 | 16 | 101 | +7 | 14 | 34 / 36 | 30 ft | Bites 2d6+4 ×2 | — | Derinlikler |
| nefs-i-emmare | The Commanding Self / Nefs-i Emmare | boss | G | fiend | 40 | 25 | 1600 | +20 | 28 | 168 / 168 | 50 ft | Chained Fist 6d10+9 ×2; Rending Claw 6d10+9 ×2 | 6 | Derinlikler |
| nefs-i-kamile | The Perfected Self / Nefs-i Kâmile | boss | G | celestial | 40 | 25 | 1600 | +20 | 28 | 168 / 168 | 50 ft | Golden Palm 6d10+9 ×2; Pale Talon 6d10+9 ×2 | 6 | Yerleşimler |
| gonca-i-bukrek | Gonca-i Bükrek / Gonca-i Bükrek | büyük boss | G | monstrosity | 27 | 24 | 610 | +18 | 25 | 120 / 122 | 50 ft, kazma 40 | Bite 3d12+10 ×2; Body Slam 4d10+10 ×2; Sand Spray 22d10 (tek) | 4 | Çöl |
<!-- /uret:yeni-stat -->

## 4. 2. görev için notlar

**ANLATI-VE-MEKANIK 1 (imzalar):** imzaların tek kaynağı `scripts/lib/yeni-imza.mjs` (`IMZA`): direnç/bağışıklık/zayıflık, durum bağışıklığı, duyular, saldırı başına tür değişimi + ek hasar payı + rider (yakalama, hücum) + A2 eki, yeni kurtarma zarlı ve menzilli saldırılar, canavar yetenekleri (`data/canavar-yetenekleri.json`), K109 güçleri (aura, bağlı alan, faz 2 etkisi; `canavarlar-yeni.json` `gucler` → `python scripts/katalog-gucler.py`), tepki (`data/monster-reactions.json`), faz 2, efsanevi eylemler (3 hak, imzalardan) ve motor karşılığı olmayan **planlı** satırlar (YAKINDA-SIFIR Tur 7'de, kural sürümü 136, hepsi çalışır: `ozel`/`mek`/`boluk`/`calisanEk`, kısmiler `kismi`; ayrıntı `harita/belgeler/YENI-YARATIK-MEKANIK.md` §11). Sayılar eğriden: ek hasar ve yeni saldırılar tur hasarını eğride tutar (`taban.turGercek` ek zarı da sayar); kurtarma DC'si `taban.dc`. Üretici `node scripts/yeni-canavarlar.mjs` idempotent.


- `taban` yan tablosu DC'yi taşır; imza özellikleri (kurtarma DC'li güçler) bu DC'yi kullanır.
- `gorunumler`: savaşta görünüm değişimi (Yâr-ı Kadim dost → düşman, Mora Bölüğü ve Boğulmuş Tayfa tam → yarım) bu tablodan bağlanabilir.
- Bükrek Yavrusu → Gonca-i Bükrek evrim çizgisi: DEX-EVRIM-CIZGISI görevi henüz yok; hat verisi gelince eklenir.

## 5. Füzyon hayvanlar (B)

Kullanıcının kuralı: kıtanın hayvanları iki hayvanın karışımıdır. 26 füzyon `data/canavarlar-fuzyon.json`'da (`kaynak: fuzyon`, tür Beast, grup "Füzyon"); üretici `npx vite-node scripts/fuzyon-canavarlar.ts`, kural `src/rules/fuzyon.ts` (elle sayı yok):

- Altı yetenek puanı, AC, can: iki ebeveynin ortalaması, buçuk yukarı. Hızlar 5 ft basamağında ortalama (buçuk yukarı; altıgen 5 ft); ikinci hız türü yalnız birinde varsa aynen.
- Duyular: birinde varsa aynen, ikisinde de varsa büyük olan.
- Her ebeveynden stat bloğundaki ilk özellik ve ortalama hasarı (ek zarlar dahil) en yüksek saldırı; yeniden dolan (Recharge) saldırı her tur kullanılamadığı için seçilmez. Saldırı bonusu (yeterlilik CR etiketinden) ve hasar değiştiricisi ortalama yeteneklerle; zarlar ve ek etkiler ebeveyninki. Sabit hasar (zarsız "1") sabit kalır. Aynı adlı iki saldırı ebeveynin adıyla ayrılır.
- Ebeveynlerden birinde Multiattack varsa füzyonda iki saldırıdan birer; yoksa tur başına bir saldırı.
- Boyut büyük olan; ortam iki ebeveynin ortam listelerinin birleşimi. CR etiketi ebeveyn CR ortalamasına en yakın basamak (eşitlikte büyük olan); CR tahmini `data/cr-tahmini.json` ile.
- Vekiller (yalnız sayı ve özellik kaynağı; Dungeondex'te gerçek hayvan adı yazar; FUZYON-56'nın altısında vekil yeniden kullanılır): altın köpek → Mastiff; kivi → Owl (uçma ve Flyby alınmaz); penguen → Crab; yunus → Reef Shark; fener balığı → Piranha.
- Wild Shape ve Polymorph biçim havuzları SRD listesinden (`monsters`) okunur; füzyonlar varsayılan girmez. Görev ANLATI-BIRLESTIR (kural sürümü 123, kullanıcı kararı 2026-12-05): altısı havuza girdi; FUZYON-56'dan beri bütün Beast füzyonlar (52) kendiliğinden havuzda (`src/battle/fuzyonBicim.ts`). Amaç ve beceri eki yalnız ilk altıda (`data/fuzyon-bicim.json`): Fener Yunusu, Mamut Ayı, Gergedan Maymun, Bukalemun Maymun, Boynuzlu Kılıçdiş, Hortumlu Penguen. Ayrıntı `harita/belgeler/YENI-YARATIK-MEKANIK.md` §10.

<!-- uret:fuzyon-stat -->
| kimlik | ad | ebeveynler | boyut | AC | can | hız (ft) | saldırılar | özellikler | CR etiketi | CR tahmini |
|---|---|---|---|---|---|---|---|---|---|---|
| tuskwolf | Azılı Kurt | Wolf + Boar | M | 12 | 12 | 40 | Bite +4 1d6+2; Gore +4 1d6+2 | Pack Tactics, Bloodied Fury | 1/4 | 1/4 |
| finjaw | Yüzgeçli Timsah | Crocodile + Reef Shark | L | 12 | 18 | 15, yüzme 30 | Bite (Crocodile) +4 1d8+2; Bite (Reef Shark) +4 2d4+2 | Hold Breath, Pack Tactics | 1/2 | 1/4 |
| sky-jackal | Kanatlı Çakal | Jackal + Blood Hawk | S | 12 | 5 | 25, uçma 60 | Bite +0 1d4-2; Beak +4 1d4+2 | Pack Tactics | 1/8 | 1/8 |
| stingbadger | Akrep Porsuk | Giant Badger + Scorpion | M | 12 | 8 | 20, kazma 10 | Bite +1 2d4-1; Sting +2 1 | — | 1/8 | 1/8 |
| hornbear | Boynuzlu Ayı | Black Bear + Giant Goat | L | 11 | 19 | 35, yüzme 30, tırmanma 30 | Rend +5 1d6+3; Ram +5 1d6+3 (Multiattack) | — | 1/2 | 1 |
| snapjaw | Kapan Çene | Archelon + Giant Crocodile | H | 16 | 88 | 25, yüzme 65 | Bite (Archelon) +8 3d6+5; Bite (Giant Crocodile) +8 3d10+5 (Multiattack) | Amphibious, Hold Breath | 5 | 4 |
| rat-hyena | Sıçan Sırtlan | Hyena + Giant Rat | M | 12 | 6 | 40, tırmanma 30 | Bite (Hyena) +1 1d6-1; Bite (Giant Rat) +4 1d4+2 | Pack Tactics | 1/8 | 1/8 |
| bogmaw | Batak Ağzı | Hippopotamus + Giant Frog | L | 13 | 50 | 30, yüzme 30 | Bite (Hippopotamus) +5 2d10+3; Bite (Giant Frog) +5 1d6+3 (Multiattack) | Hold Breath, Amphibious | 2 | 2 |
| reachhorse | Kollu Denizatı | Giant Seahorse + Octopus | L | 13 | 10 | 5, yüzme 35 | Ram +2 2d6; Tentacles +4 1 | Water Breathing, Compression | 1/4 | 1/4 |
| tuskbear | Mamut Ayı | Mammoth + Brown Bear | H | 12 | 74 | 45, tırmanma 30 | Gore +7 2d10+5; Bite +7 1d8+5 (Multiattack) | — | 4 | 2 |
| owlwolf | Baykuş Kurt | Dire Wolf + Owl | L | 13 | 12 | 30, uçma 60 | Bite +2 1d10; Talons +4 1 | Pack Tactics, Flyby | 1/2 | 1/4 |
| skyelk | Kanatlı Geyik | Elk + Eagle | L | 11 | 8 | 30, uçma 60 | Ram +2 1d6; Talons +3 1d4+1 | — | 1/8 | 1/8 |
| hornfang | Boynuzlu Kılıçdiş | Saber-Toothed Tiger + Goat | L | 12 | 28 | 40, tırmanma 30 | Rend +4 2d6+2; Ram +4 1 (Multiattack) | Running Leap | 1 | 1/2 |
| burrowboar | Kazıcı Domuz | Giant Boar + Badger | L | 12 | 24 | 30, kazma 5 | Gore +4 2d6+2; Bite +4 1 | Bloodied Fury | 1 | 1/2 |
| chameleape | Bukalemun Maymun | Ape + Lizard | M | 11 | 11 | 25, tırmanma 25 | Fist +1 1d4-1; Bite +3 1 (Multiattack) | Spider Climb | 1/4 | 0 |
| carrion-raptor | Leş Yırtıcısı | Allosaurus + Vulture | L | 12 | 28 | 35, uçma 50 | Bite +3 2d10+1; Beak +3 1d4+1 | Pack Tactics | 1 | 1/2 |
| ravenbaboon | Kuzgun Şebek | Baboon + Raven | S | 12 | 3 | 20, uçma 50, tırmanma 30 | Bite -1 1d4-3; Beak +4 1 | Pack Tactics, Mimicry | 0 | 0 |
| emberscorp | Kor Akrep | Giant Scorpion + Giant Fire Beetle | L | 14 | 28 | 35, tırmanma 30 | Sting +3 1d8+1; Bite +3 1 (Multiattack) | Illumination | 2 | 1 |
| silkbat | İp Yarasası | Bat + Spider | T | 12 | 1 | 15, uçma 30, tırmanma 20 | Bite (Bat) +4 1; Bite (Spider) +4 1 | Spider Climb | 0 | 1/8 |
| horned-tyrant | Boynuzlu Tiran | Tyrannosaurus Rex + Triceratops | H | 14 | 125 | 50 | Bite +10 4d12+7; Gore +10 2d12+7 (Multiattack) | — | 7 | 6 |
| lanternfin | Fener Yunusu | Yunus (vekil Reef Shark) + Fener balığı (vekil Piranha) | M | 13 | 12 | 5, yüzme 35 | Bite (Dolphin) +1 2d4-1; Bite (Anglerfish) +5 1 | Pack Tactics, Water Breathing | 1/4 | 1/8 |
| kiwi-camel | Deve Kuşu | Camel + Kivi (vekil Owl) | L | 11 | 9 | 60 | Bite +1 1d4-1; Talons +2 1 | — | 1/8 | 0 |
| bearhound | Ayı Köpek | Polar Bear + Altın köpek (vekil Mastiff) | L | 12 | 24 | 40, yüzme 40 | Rend +5 1d8+3; Bite +5 1d6+3 (Multiattack) | — | 1 | 1 |
| trunk-penguin | Hortumlu Penguen | Elephant + Penguen (vekil Crab) | H | 12 | 40 | 30, yüzme 20 | Gore +4 2d8+2; Claw +2 1 (Multiattack) | Amphibious | 2 | 1/2 |
| hornback-ape | Gergedan Maymun | Giant Ape + Rhinoceros | H | 13 | 107 | 40, tırmanma 40 | Fist +9 3d10+6; Gore +9 2d8+6 (Multiattack) | — | 5 | 4 |
| dusk-panther | Yarasa Panter | Panther + Giant Bat | L | 13 | 18 | 30, uçma 60, tırmanma 40 | Rend +5 1d6+3; Bite +5 1d6+3 | — | 1/4 | 1/2 |
| ant-zebra | Karınca Zebra | Karınca (vekil Giant Wasp) + Zebra (vekil Pony) | M | 12 | 17 | 25 | Sting +3 1d6+1; Hooves +3 1d4+1 | — | 1/4 | 1/2 |
| web-tiger | Örümcek Kaplan | Giant Spider + Beyaz kaplan (vekil Lion) | L | 13 | 24 | 40, tırmanma 30 | Bite +5 1d8+3; Rend +5 1d8+3 (Multiattack) | Spider Climb, Pack Tactics | 1 | 2 |
| platypus-croc | Zırhlı Ornitorenk | Timsah (vekil Constrictor Snake) + Ornitorenk (vekil Venomous Snake) | M | 13 | 9 | 30, yüzme 30 | Bite (Crocodile) +1 1d8-1; Bite (Platypus) +4 1d4+2 | — | 1/4 | 1/4 |
| whale-cow | İnek Balina | İnek (vekil Draft Horse) + Killer Whale | L | 11 | 53 | 25, yüzme 60 | Hooves +6 1d4+4; Bite +6 5d6+4 | Hold Breath | 2 | 2 |
| tentacle-cat | Ahtapot Kedi | Cat + Giant Octopus | M | 12 | 24 | 25, yüzme 60, tırmanma 40 | Scratch +4 1; Tentacles +2 2d6 | Jumper, Water Breathing | 1/2 | 1/4 |
| flamingo-giraffe | Flamingo Zürafa | Flamingo (vekil Pteranodon) + Zürafa (vekil Giant Elk) | L | 14 | 28 | 35 | Bite +5 1d8+3; Ram +5 2d6+3 | — | 1 | 2 |
| angora-budgie | Angora Muhabbet | Angora tavşanı (vekil Rat) + Muhabbet kuşu (vekil Hawk) | T | 12 | 1 | 15, uçma 60, tırmanma 20 | Bite +4 1; Talons +4 1 | Agile | 0 | 0 |
| armor-ostrich | Zırhlı Deve Kuşu | Armadillo (vekil Giant Centipede) + Deve kuşu (vekil Axe Beak) | L | 13 | 14 | 40, tırmanma 30 | Bite +3 1d4+1; Beak +2 1d8 | — | 1/4 | 1/8 |
| parrot-moray | Papağan Müren | Müren (vekil Hunter Shark) + Papağan balığı (vekil Seahorse) | M | 12 | 23 | 5, yüzme 30 | Bite +2 3d6 | Water Breathing | 1 | 1/2 |
| walrus-yak | Mors Yak | Mors (vekil Plesiosaurus) + Yak (vekil Mule) | L | 12 | 40 | 30, yüzme 40 | Bite +5 2d6+3; Hooves +5 1d4+3 | Hold Breath, Beast of Burden | 1 | 1 |
| toucan-tapir | Tukan Tapir | Tukan (vekil Giant Owl) + Tapir (vekil Pegasus) | L | 12 | 39 | 35 | Talons +4 1d10+2; Hooves +5 1d6+3 | — | 1 | 1 |
| capy-snapper | Kapibara Kaplumbağa | Kapibara (vekil Giant Weasel) + Bağa kaplumbağası (vekil Giant Crab) | M | 14 | 11 | 35, yüzme 30, tırmanma 30 | Bite +4 1d4+2; Claw +3 1d6+1 | Amphibious | 1/8 | 1/8 |
| olm-moray | Olm Müren | Olm (vekil Frog) + Müren (vekil Giant Venomous Snake) | S | 13 | 6 | 30, yüzme 30 | Bite (Olm) +5 1; Bite (Moray eel) +5 1d4+3 | Amphibious | 1/8 | 1 |
| cheetah-secretary | Çita Kâtip | Çita (vekil Giant Hyena) + Kâtip kuşu (vekil Giant Vulture) | M | 11 | 35 | 30 | Bite +5 2d6+3; Gouge +5 2d6+3 | Pack Tactics | 1 | 1 |
| mole-cuttle | Köstebek Mürekkep | Köstebek (vekil Weasel) + Mürekkep balığı (vekil Giant Constrictor Snake) | M | 13 | 31 | 30, yüzme 30, tırmanma 30 | Bite (Mole) +4 1; Bite (Cuttlefish) +2 2d6 (Multiattack) | — | 1 | 1/4 |
| eagle-horse | Kartal At | Kartal (vekil Giant Eagle) + Warhorse | L | 12 | 23 | 35 | Rend +5 1d4+3; Hooves +5 2d4+3 (Multiattack) | — | 1 | 2 |
| kanga-chimp | Kanguru Şempanze | Kanguru (vekil Hippogriff) + Şempanze (vekil Blink Dog) | M | 13 | 38 | 40 | Kick +4 1d8+2; Fist +4 1d4+2 (Multiattack) | — | 1 | 1/2 |
| wolf-sheep | Koyun Kurt | Kurt (vekil Worg) + Koyun (vekil Deer) | M | 13 | 15 | 50 | Bite +4 1d8+2; Ram +4 1d4+2 | Agile | 1/4 | 1/4 |
| komodo-salamander | Komodo Semender | Komodo ejderi (vekil Giant Lizard) + Semender (vekil Flying Snake) | M | 13 | 12 | 35, yüzme 30, tırmanma 40 | Bite (Komodo dragon) +2 1d8; Bite (Salamander) +4 1 | Spider Climb | 1/4 | 1/4 |
| giant-mosquito | Dev Sivrisinek | Sivrisinek (vekil Stirge) + Fil (vekil Ankylosaurus) | H | 14 | 59 | 20, uçma 40 | Proboscis +6 1d8+2 | — | 3 | 1/2 |
| grizzly-panda | Panda Ayı | Boz ayı (vekil Brown Bear) + Panda (vekil Black Bear) | L | 14 | 102 | 35, tırmanma 30 | Bite +6 2d10+3; Claws +6 3d10+3 (Multiattack) | — | 4 | 4 |
| squirrel-lynx | Vaşincap | Vaşak (vekil Saber-Toothed Tiger) + Sincap (vekil Giant Weasel) | S | 13 | 68 | 40, tırmanma 30 | Claws +4 2d6+2; Bite +5 2d6+3 (Multiattack) | Running Leap | 2 | 2 |
| peaswan | Tavuskuğu | Tavus kuşu (vekil Axe Beak) + Kuğu (vekil Pteranodon) | M | 13 | 45 | 30, uçma 60, yüzme 30 | Beak +4 2d6+1; Wing Buffet +5 2d8+2 | Flyby | 1 | 1 |
| butterlizard | Kertenkelebek | Kertenkele (vekil Giant Lizard) + Kelebek (vekil Giant Wasp) | M | 13 | 38 | 25, uçma 50, tırmanma 40 | Bite +3 2d8+1 | Spider Climb | 1/2 | 1/2 |
| parrot-gull | Martağan | Martı (vekil Pteranodon) + Papağan (vekil Eagle) | M | 13 | 16 | 10, uçma 60, yüzme 20 | Beak +4 1d6+2; Talons +4 1d4+2 | Flyby | 1/4 | 1/4 |
| unlucky-wasp | Uğursuz Arı | Eşek arısı (vekil Giant Wasp) + Uğur böceği (vekil Giant Centipede) | S | 14 | 12 | 20, uçma 50 | Sting +4 1 | Flyby | 1/8 | 1/8 |
| manta-otter | Samur Vatoz | Su samuru (vekil Giant Weasel) + Manta vatozu (vekil Giant Crab) | H | 13 | 60 | 10, yüzme 60 | Bite +5 1d10+3; Tail +5 1d8+3 (Multiattack) | Amphibious | 2 | 2 |
| coral-tortoise | Mercan Kaplumbağası | Dev kaplumbağa (vekil Archelon) + Ankylosaurus | H | 18 | 115 | 30, yüzme 40 | Bite +8 3d6+5; Stomp +8 2d10+5 (Multiattack) | Amphibious | 5 | 5 |
| coral-seadragon-young | Genç Mercan Ejderi | Plesiozor (vekil Plesiosaurus) + Deniz kaplumbağası (vekil Archelon) | L | 14 | 60 | 30, yüzme 40 | Bite +5 1d10+3; Tail +5 1d8+3; Water Jet +0 3d8 (Multiattack) | Amphibious | 2 | 2 |
| coral-seadragon | Mercan Ejderi | Plesiozor (vekil Plesiosaurus) + Deniz kaplumbağası (vekil Archelon) | H | 16 | 125 | 30, yüzme 60 | Bite +8 4d8+5; Tail +8 3d8+5; Water Jet +0 6d8 (Multiattack) | Amphibious | 6 | 6 |
| coral-seadragon-elder | Ulu Mercan Ejderi | Plesiozor (vekil Plesiosaurus) + Deniz kaplumbağası (vekil Archelon) | H | 18 | 200 | 30, yüzme 80 | Bite +12 6d10+8; Tail +12 6d8+8; Water Jet +0 10d8 (Multiattack) | Amphibious | 12 | 12 |
| polar-kangal | Kutup Kangalı | Polar Bear + Sivas kangalı (vekil Mastiff) | L | 13 | 60 | 60 | Claw +6 1d6+4; Bite +6 1d6+4 (Multiattack) | — | 2 | 2 |
| crag-goat | Sarp Keçi | Dağ keçisi (vekil Giant Goat) + Geko (vekil Giant Lizard) | L | 14 | 45 | 50, tırmanma 40 | Ram +5 2d6+3; Bite +5 1d8+3 | Spider Climb | 1 | 1 |
| scaled-ox | Pullu Öküz | Misk öküzü (vekil Mule) + Pangolin (vekil Giant Badger) | L | 17 | 75 | 30 | Gore +7 2d8+5; Tail +7 1d8+5 | Beast of Burden | 3 | 3 |
| basalt-rhino | Bazalt Gergedan | Rhinoceros + Ankylosaurus | H | 17 | 115 | 30 | Gore +9 2d8+6; Tail +9 1d10+6 (Multiattack) | Beast of Burden | 5 | 5 |
| ember-oryx | Kor Oriks | Oriks (vekil Elk) + Kertenkele (vekil Giant Lizard) | L | 14 | 60 | 60 | Gore +6 2d10+4; Bite +6 1d8+4 | — | 2 | 2 |

Motorda çalışmayan, yalnız metin olarak duran ebeveyn özellikleri (2. görev): reachhorse: Compression; ravenbaboon: Mimicry; walrus-yak: Beast of Burden; scaled-ox: Beast of Burden; basalt-rhino: Beast of Burden.
<!-- /uret:fuzyon-stat -->
