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
- Her kayıtta `imza: "bekliyor"`; Dungeondex kartında "İmza özellikleri: yakında".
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
- **Hareket (görev metni):** yüzme Göl Atı 60, Batak Yayını 40, Buz Altı Kapanı 40, Boğulmuş Tayfa 30, Gemi Kurdu 40, Girdap Ağzı 20, Sülük Anası 30 (hepsi `Amphibious`: havada ve suda solur); kazma Bükrek Yavrusu 30, Gonca-i Bükrek 40 (motorun "Hız: Burrow" notu); hız 0 Han-ı Yağma ve Taht-ı Yağma; hız 5 ft Girdap Ağzı; hız 60 ft Lanetli Yemin Bozan. Diğer hızlar boyuttan (M 30, L 40, H 40, G 50; Dikenli Pars 50, Göl Atı 60).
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
| yeti | Yeti / Yeti | sıradan | L | monstrosity | 3 | 15 | 64 | +6 | 13 | 21 / 22 | 40 ft | Claw 2d6+4 ×2 | — | Buzul |
| quill-pard | Quill Pard / Dikenli Pars | sürü | L | monstrosity | 4 | 15 | 82 | +6 | 13 | 28 / 27 | 50 ft | Bite 2d8+4; Claw 3d6+4 | — | Dağ |
| lake-horse | Lake Horse / Göl Atı | pusu | L | fey | 4 | 15 | 82 | +6 | 13 | 28 / 27 | 60 ft, yüzme 60 | Hooves 2d8+4; Bite 3d6+4 | — | Göl ve nehir kıyıları |
| bone-serpent | Bone Serpent / Kemik Yılanı | pusu | L | undead | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft | Bite 2d10+4; Tail 3d8+4 | — | Derinlikler |
| bukrek-yavrusu | Bükrek Hatchling / Bükrek Yavrusu | pusu | L | monstrosity | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft, kazma 30 | Bite 2d10+4; Mandibles 3d8+4 | — | Çöl |
| ice-lurker | Ice Lurker / Buz Altı Kapanı | pusu | L | monstrosity | 5 | 16 | 101 | +7 | 14 | 34 / 32 | 40 ft, yüzme 40 | Bite 2d10+4; Claw 3d8+4 | — | Buzul |
| ash-reptile | Ash Reptile / Kül Sürüngeni | sürü | M | monstrosity | 6 | 17 | 120 | +7 | 15 | 40 / 43 | 30 ft | Bite 4d8+4; Claw 5d6+4 | — | Volkan |
| nazire | Nazire / Nazire | tekil | M | monstrosity | 6 | 17 | 120 | +7 | 15 | 40 / 43 | 30 ft | Longsword 4d8+4; Slam 5d6+4 | — | Yollar |
| mora-company | Mora's Company / Mora Bölüğü | bölük | H | humanoid | 7 | 17 | 130 | +8 | 15 | 44 / 45 | 40 ft | Spear 4d8+5; Shield Bash 5d6+5 | — | Yerleşimler |
| moss-giant | Moss Giant / Yosun Devi | tekil | H | giant | 8 | 17 | 140 | +8 | 15 | 48 / 42 | 40 ft | Slam 3d10+5 ×2 | — | Bataklık |
| yar-i-kadim | Old Friend / Yâr-ı Kadim | tekil | M | aberration | 9 | 18 | 159 | +9 | 16 | 50 / 49 | 30 ft | Walking Stick 6d6+5; Clutching Hands 4d8+5 | — | Kamp ateşi |
| han-i-yagma | The Hungry Inn / Han-ı Yağma | boss | H | construct | 9 | 18 | 159 | +9 | 16 | 57 / 58 | 0 ft | Bite 4d12+5; Tongue 5d8+5 | 1 | Yerleşimler |
| drowned-crew | Drowned Crew / Boğulmuş Tayfa | bölük | H | undead | 9 | 18 | 159 | +9 | 16 | 50 / 49 | 40 ft, yüzme 30 | Cutlass 4d8+5; Hook 6d6+5 | — | Deniz |
| bone-keeper | Bone Keeper / Kemik Bekçisi | boss | H | undead | 10 | 18 | 178 | +10 | 17 | 60 / 56 | 40 ft | Claw 5d8+6; Antler Gore 4d10+6 | 1 | Orman |
| statue-golem | Chained Colossus / Zincirli Heykel | boss | H | construct | 10 | 18 | 178 | +10 | 17 | 60 / 56 | 40 ft | Slam 4d10+6 ×2 | 1 | Çöl |
| mire-catfish | Mire Catfish / Batak Yayını | pusu | H | monstrosity | 10 | 18 | 178 | +10 | 17 | 52 / 49 | 40 ft, yüzme 40 | Bite 3d12+6; Tail 4d8+6 | — | Bataklık |
| cursed-gladiator | Cursed Gladiator / Lanetli Gladyatör | boss | L | monstrosity | 11 | 18 | 182 | +10 | 17 | 62 / 63 | 40 ft | Stocks 3d10+6 ×2; Fist 3d8+6 | 1 | Lanetliler |
| cursed-king | Cursed King / Lanetli Kral | boss | M | undead | 12 | 18 | 186 | +11 | 18 | 64 / 61 | 30 ft | Rotting Fist 3d8+7 ×2; Claw 4d6+7 | 1 | Lanetliler |
| zulmet | Zulmet / Zulmet | boss | L | aberration | 12 | 18 | 186 | +11 | 18 | 64 / 63 | 40 ft | Claw 3d8+7 ×2; Bite 3d10+7 | 1 | Derinlikler |
| hullworm | Hullworm / Gemi Kurdu | tekil | H | monstrosity | 12 | 18 | 186 | +11 | 18 | 56 / 58 | 40 ft, yüzme 40 | Bite 2d12+7 ×2; Ram 2d10+7 | — | Deniz |
| cursed-oathbreaker | Cursed Oathbreaker / Lanetli Yemin Bozan | boss | L | undead | 13 | 18 | 190 | +11 | 18 | 67 / 72 | 60 ft | Longsword 4d8+6 ×2; Hooves 4d8+6 | 2 | Lanetliler |
| taht-i-yagma | The Hungry Throne / Taht-ı Yağma | boss | H | construct | 13 | 18 | 190 | +11 | 18 | 67 / 74 | 0 ft | Bite 3d12+6 ×2; Carpet Tongue 4d8+6 | 2 | Yerleşimler |
| leech-mother | Leech Mother / Sülük Anası | boss | H | monstrosity | 13 | 18 | 190 | +11 | 18 | 67 / 66 | 40 ft, yüzme 30 | Bite 3d10+6 ×2; Body Slam 3d10+6 | 2 | Bataklık |
| cursed-executioner | Cursed Executioner / Lanetli Cellat | boss | L | undead | 14 | 19 | 200 | +12 | 19 | 69 / 65 | 40 ft | Greataxe 2d12+7 ×2; Chain 4d8+7 | 2 | Lanetliler |
| efsunbaga | Spelltoad / Efsunbağa | boss | H | monstrosity | 14 | 19 | 200 | +12 | 19 | 69 / 65 | 40 ft | Bite 2d12+7 ×2; Tongue 4d8+7 | 2 | Buzul |
| horned-huntsman | Horned Huntsman / Boynuzlu Avcı | boss | M | fey | 14 | 19 | 200 | +12 | 19 | 69 / 75 | 30 ft | Longbow 4d8+7 ×3; Hunting Knife 5d6+7 (tek) | 2 | Orman |
| cursed-judge | Cursed Judge / Lanetli Kadı | boss | L | undead | 15 | 19 | 210 | +12 | 19 | 71 / 74 | 40 ft | Scepter 4d8+7 ×2; Grasp 5d6+7 | 2 | Lanetliler |
| maelstrom-maw | Maelstrom Maw / Girdap Ağzı | boss | H | monstrosity | 15 | 19 | 210 | +12 | 19 | 71 / 77 | 5 ft, yüzme 20 | Bite 3d12+7 ×2; Tendril 4d8+7 | 2 | Deniz |
| walking-grove | Walking Grove / Yürüyen Koru | boss | H | plant | 15 | 19 | 210 | +12 | 19 | 71 / 71 | 40 ft | Branch Slam 3d10+7 ×2; Root Lash 4d8+7 | 2 | Orman |
| cursed-jailer | Cursed Jailer / Lanetli Zindancı | boss | H | aberration | 16 | 19 | 230 | +13 | 20 | 74 / 74 | 40 ft | Cage Slam 3d10+8 ×2; Claw 4d8+8 | 2 | Lanetliler |
| koro-yi-nisyan | Choir of Oblivion / Koro-yı Nisyan | boss | H | aberration | 17 | 19 | 250 | +14 | 21 | 76 / 72 | 40 ft | Bite 2d10+8 ×2; Slam 2d8+8 ×2 | 3 | Yerleşimler |
| gonca-i-bukrek | Gonca-i Bükrek / Gonca-i Bükrek | büyük boss | G | monstrosity | 27 | 24 | 610 | +18 | 25 | 120 / 122 | 50 ft, kazma 40 | Bite 3d12+10 ×2; Body Slam 4d10+10 ×2 | 4 | Çöl |
<!-- /uret:yeni-stat -->

## 4. 2. görev için notlar

- `taban` yan tablosu DC'yi taşır; imza özellikleri (kurtarma DC'li güçler) bu DC'yi kullanır.
- `gorunumler`: savaşta görünüm değişimi (Yâr-ı Kadim dost → düşman, Mora Bölüğü ve Boğulmuş Tayfa tam → yarım) bu tablodan bağlanabilir.
- Bükrek Yavrusu → Gonca-i Bükrek evrim çizgisi: DEX-EVRIM-CIZGISI görevi henüz yok; hat verisi gelince eklenir.
