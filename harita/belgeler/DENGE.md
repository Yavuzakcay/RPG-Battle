# Denge ölçümü (Adım 11, yeniden ölçüm)

5. seviye 5 kişilik parti (Bor, Mira, Tavi, Sela, Kael), her senaryo 200 savaş, tohum 1–200, iki taraf da yapay zekâ ile. Komut: `npm run sim -- 200`. Hedef: parti galibiyeti %60–80. Canavar sayıları ve değerleri değiştirilmedi.

## ELDIVEN-AILESI: tur başı hasar (2027-01-02, kural sürümü 234)

Silahsız vuruşla bir tur (Attack + bonus vuruş; Flurry satırında 1 Focus), sabit AC, hücre başına 1500 tur. Ayar yapılmadı.

| Karakter | Seviye | AC | Eldivensiz | Eldivenli (evre) | Ateş taşıyla |
|---|---|---|---|---|---|
| Open Hand Monk | 5 | 15 | 21,3 | 25,0 (2) | 37,1 |
| Open Hand Monk, Flurry | 5 | 15 | 27,5 | 32,6 (2) | 48,4 |
| Open Hand Monk | 11 | 17 | 26,3 | 34,3 (5) | 53,8 |
| Open Hand Monk, Flurry | 11 | 17 | 41,4 | 55,2 (5) | 86,6 |
| Open Hand Monk | 17 | 19 | 28,8 | 37,2 (6) | 56,5 |
| Open Hand Monk, Flurry | 17 | 19 | 45,5 | 59,8 (6) | 91,1 |
| Glargin | 5 | 15 | 23,9 | 27,7 (2) | 39,8 |
| Glargin | 11 | 17 | 28,8 | 37,2 (5) | 56,5 |
| Glargin | 17 | 19 | 35,1 | 44,4 (6) | 64,1 |

Flurry + Sv.3 taş hasarı yaklaşık ikiye katlıyor (Sv. 11: 41 → 87); Akın dengesinde bakılacak.

## EMMARE-KAMILE: iki CR 40 varlık (kural sürümü 233, 2027-01-01, 20 tohum)

`npx vite-node src/sim/nefsOlcum.ts -- <kimlik> 1 20`; `boss-hedef` partisi, 20. seviye, 4 kişi, büyülü eşya yok, yapay zekâ iki tarafta, `buyuk-magara`. Denge ayarı yapılmadı.

| Varlık | Biten | Çökme | 30 tura takılan | Ortalama tur | Parti galibiyeti | Teklif açılan | Savaş sonunda varlığın canı (ort.) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Nefs-i Emmare | 20/20 | 0 | 0 | 5,9 | %0 | 0 | 1594 / 1600 |
| Nefs-i Kâmile | 20/20 | 0 | 0 | 5,9 | %0 | 0 | 1286 / 1600 |

İlk ölçümde Emmare'nin 16. tohumu 100 turda da bitmedi: dar geçitteki son kahramana ulaşamıyordu (düzeltme DECISIONS.md EMMARE-KAMILE). Teklif evresi bu yüzden ayrıca 150 canla başlatılıp denendi
(`… 1 5 150`, varlık başına 5 savaş): 10 savaş da bitti, 6'sında Teklif açıldı, yapay zekâ reddettiği için altısını da parti kazandı.

## KOZMIK-BESLI: beş yeni boss (kural sürümü 232, 2027-01-01, 30 tohum)

`npx vite-node src/sim/yeniDengeRun.ts -- 30 --id <boss> --zorluk normal --tohum 1`; `boss-hedef` partisi: 4 kişi, büyülü eşya yok, yapay zekâ iki tarafta. Harita v2.
Hedef %40–75. İki ayar (ikisi de kullanıcı isteği): önce yalnız can ve DC, sonra yalnız hasar; kalın satırlar son hâl, başka ayar yapılmadı.

| Boss | CR | Harita | Parti seviyesi | Ayar | Parti galibiyeti | Tur |
|---|---:|---|---:|---|---:|---:|
| **Mah-ı Mevt** | 25 | `buyuk-magara` | 20 | ayarsız (440 can, DC 23) | **%63** | 6,0 |
| Karabasan | 23 | `buyuk-magara` | 20 | 400 can, DC 22 | %100 | 3,8 |
| Karabasan | 23 | `buyuk-magara` | 20 | 540 can, DC 23 | %90 | 5,5 |
| **Karabasan** | 23 | `buyuk-magara` | 20 | + hasar ≈ %20 | **%90** (hedef üstü) | 5,6 |
| Fecr-i Kâzip | 22 | `buyuk-magara` | 20 | 380 can, DC 21 | %100 | 3,5 |
| Fecr-i Kâzip | 22 | `buyuk-magara` | 20 | 570 can, DC 22 | %80 | 6,5 |
| **Fecr-i Kâzip** | 22 | `buyuk-magara` | 20 | + hasar ≈ %10–15 | **%80** (hedef üstü) | 6,4 |
| Hiçlik Billuru | 22 | `buyuk-magara` | 20 | 330 can, DC 21 | %100 | 3,3 |
| Hiçlik Billuru | 22 | `buyuk-magara` | 20 | 520 can, DC 22 | %83 | 6,1 |
| **Hiçlik Billuru** | 22 | `buyuk-magara` | 20 | + hasar ≈ %10–15 | **%63** | 6,0 |
| Kefen Kurdu | 21 | `buyuk-magara` | 20 | 380 can, DC 21 | %87 | 6,1 |
| Kefen Kurdu | 21 | `buyuk-magara` | 20 | 440 can, DC 21 | %90 | 6,7 |
| **Kefen Kurdu** | 21 | `buyuk-magara` | 20 | + hasar ≈ %20 | **%63** | 6,8 |

Hasar ayarı: Karabasan Bite 4d12, Constrict 4d10, Dream Tide 14d10; Fecr Claw + 2d8 Radiant, Bite 5d8, False Dawn 15d8; Billur Shard Slam + 2d8 Force,
Force Ray 3d12; Kefen Bites 4d8 + 2d6 Necrotic (yarı canda 3d8), Engulf 6d10. Tek vuruşun en yükseği 140 (Dream Tide); partinin en düşük canı 162.
Hasar ölçümü 1, 11 ve 21'den başlayan onar tohum (toplam aynı 30). Karabasan ve Fecr hedefin üstünde kaldı; test aşamasında bakılır.

30 tohumda hata payı geniştir (%80 için yaklaşık ±14 puan).

## KOZMIK-IKI: Glargin ve Biçimlenemeyen Sima (kural sürümü 230, 2027-01-01, 100 tohum)

`npx vite-node src/sim/yeniDengeRun.ts -- 20 --id glargin,bicimlenemeyen-sima --zorluk normal --tohum 1` (1, 21, 41, 61, 81); `boss-hedef` partisi: 4 kişi, büyülü eşya yok, yapay zekâ
iki tarafta. Haritalar v2. Hedef (Normal) %45–70.

| Boss | CR | Harita | Parti seviyesi | Ayar | Parti galibiyeti | Tur |
|---|---:|---|---:|---|---:|---:|
| Glargin | 24 | `buyuk-magara` | 20 | 520 can, DC 24 | %21 | 5,9 |
| Glargin | 24 | `buyuk-magara` | 20 | 460 can, DC 22 | %44 | 5,9 |
| **Glargin** | 24 | `buyuk-magara` | 20 | **430 can, DC 22** | **%57** | 5,6 |
| **Biçimlenemeyen Sima** | 20 | `k29-batak-kamp` | 14 | ayarsız (335 can, DC 21) | **%57** | 13,5 |

Seviye: SRD High bütçesi 14. seviyede 24.800 XP (CR 20 = 25.000); CR 24'ün 62.000 XP'si 18 (56.800) ile 19 (68.800) arasında. Glargin'in haritası hedefsiz seçildi:
Derinlikler'in öbür haritalarında parti merdivene ulaşınca savaş boss ayaktayken bitiyor.

## GLARGIN-MIDE: Glargin ve Dans Koleji (kural sürümü 229, 2026-12-31, 100 tohum)

`npx vite-node src/sim/glarginOlcumRun.ts -- 100 --alt <alt sınıf> --seviye <n>`; `k18-warlock` ve `k18-bard` partileri. Puan ve donanım yalnız ölçüm betiğinde değişti:
Glargin STR 8, DEX 15, CON 14, INT 10, WIS 12, CHA 13 (bonus DEX +2, CON +1; 4. seviyede DEX +2), elleri boş; Dans Koleji'nin Bard'ı Dagger yerine
Rapier (Shortbow duruyor), DEX zaten CHA'dan sonraki en yüksek puan.

| Alt sınıf | Seviye | Çöl | Kale | Mağara | Orman | Ort. |
|---|---|---:|---:|---:|---:|---:|
| Glargin | 3 | %31 | %45 | %29 | %39 | %36 |
| Glargin | 7 | %45 | %6 | %3 | %0 | %14 |
| Dans Koleji | 3 | %13 | %79 | %29 | %35 | %39 |
| Dans Koleji | 7 | %10 | %8 | %0 | %0 | %5 |

İkisi de ortalamada hedefin (%60–80) altında, 7. seviyede çok altında. Aşağıdaki 228 ölçümüyle (Glargin %28 / %14, Dans %42 / %4) birebir
karşılaştırılamaz: puanlar ve donanım farklı. Başka ayar yapılmadı.

**Not (kullanıcı, 2026-12-31):** 7. seviye listeleri karşılaştırma alt sınıflarında da çok düşük; önce listeler test turunda gözden geçirilecek, sonra alt sınıflar.

## UC-ALT-SINIF: Dans Koleji, Binbir Suret, Glargin (2026-12-31, 100 tohum; Glargin ikinci ölçümden sonra kullanıcı kararıyla güçlendi)

`npm run sim:imza -- 100 --alt <alt sınıf> --seviye 3,7`; `k18-bard` ve `k18-warlock` partileri, Çöl, Kale, Mağara, Orman ortalaması. Sayılar parti galibiyeti; karşılaştırma aynı partide sınıfın SRD alt sınıfıyla.

| Alt sınıf | 3. seviye | 7. seviye | Ort. |
|---|---:|---:|---:|
| Kadim Bilgi Koleji (Bard) | %58 | %10 | %34 |
| Dans Koleji | %42 | %4 | %23 |
| Zebani (Warlock) | %55 | %32 | %43 |
| Binbir Suret | %46 | %21 | %33 |
| Glargin (1. ölçüm, CHA puanlı) | %21 | %5 | %13 |
| Glargin (2. ölçüm, DEX ve CON puanlı) | %21 | %10 | %15 |
| Glargin (3. ölçüm, güçlendirilmiş; aynı puanlar) | %28 | %14 | %21 |

Üçü de karşılaştırıldığı alt sınıfın altında: Dans Koleji 11, Binbir Suret 10, Glargin güçlendirmeden önce 28–30, sonra 22 puan. İki partinin 7. seviye satırları SRD alt sınıfıyla da hedefin (%60–80) çok altında.

**Glargin'in ilk ölçümünün puanları uygun değildi:** `k18-warlock` partisinin Warlock'u (Mor) CHA'ya göre kurulu (STR 8, DEX 14, CON 13, INT 10, WIS 12, CHA 15; bonus CHA +2, CON +1; 4. seviyede CHA +2), oysa Glargin yakın dövüşte DEX ile vurur ve seviyeli büyü yapamaz. İkinci ölçümde yalnız Mor'un puanları değişti: STR 12, DEX 15, CON 14, INT 8, WIS 13, CHA 10; bonus DEX +2, CON +1; 4. seviyede DEX +1, CON +1 (7. seviyede DEX 18, CON 16, CHA 10). Donanım, cantrip'ler, Invocation'lar ve öteki üyeler aynı; alt sınıfın sayıları değişmedi. Puanlar yalnız ölçümün geçici betiğinde değişti, `data/sim-partiler.json` aynı. Kural sürümü 228, 100 tohum.

| Glargin, 2. ölçüm | Çöl | Kale | Mağara | Orman | Ort. |
|---|---:|---:|---:|---:|---:|
| 3. seviye | %7 | %48 | %11 | %17 | %21 |
| 7. seviye | %34 | %3 | %3 | %0 | %10 |

Puanlar farkı kapatmadı: 3. seviye aynı, 7. seviye 5 puan arttı. İkinci ve üçüncü ölçümün dışında kalan yanı: listelerde büyü yapan tek düşman Kale 7. seviyedeki Priest, yani midesi neredeyse hiç dolmuyor. Ölçümlerin hepsinde aynı kalan ve ayrı ayrı ölçülmeyen olası nedenler: seviyeli büyüsü yok, dostunun iyileştirme büyüsü işlemez, d8 can zarı ve zırhsız AC ile ön safta durur.

**Üçüncü ölçüm (güçlendirme; kullanıcı kararı):** azami can Warlock seviyesi başına +2, Attack eyleminden sonra bonus eylemle bir silahsız vuruş daha, turdaki ilk Aç El isabetinde yeterlilik bonusu kadar geçici can. Parti, puanlar, haritalar ve 100 tohum ikinci ölçümle aynı. Yapay zekâ bonus vuruşu kullanır; bu yüzden Pact yuvası bitince de bitişikteki düşmana Aç El ile vurur.

| Glargin, 3. ölçüm | Çöl | Kale | Mağara | Orman | Ort. |
|---|---:|---:|---:|---:|---:|
| 3. seviye | %13 | %48 | %19 | %32 | %28 |
| 7. seviye | %45 | %8 | %2 | %0 | %14 |

Artış 3. seviyede 7, 7. seviyede 4 puan. En çok Orman 3 (+15) ve Çöl 7 (+11); Kale 3 aynı, Mağara 7 bir puan aşağıda. Kullanıcı kararıyla başka ayar yapılmadı; Dans Koleji ve Binbir Suret'in sayıları değişmedi, yeniden ölçülmedi.

Glargin test turunda büyü yapan düşmanlara karşı ve eşyalarla yeniden ölçülecek.

## KARADUL-BICIM: Karadul Çemberi ↔ Toprak Çemberi (2026-12-27, kural sürümü 221; ölçüm KATALOG-GUC birleşmeden ve Ağ Sağanağı'na yarım hasar gelmeden önceki kodla, 100 tohum, v2 haritalar; ayar yapılmadı)

`npm run sim:karadul -- 100 --seviye N --senaryo <senaryo> --alt <alt sınıf>`, `k18-druid` partisi. Sayılar parti galibiyeti. 15 ve 20'nin düşman listesi olan v2 senaryoları alındı; Kale ve Mağara'nın v2'si yok, Büyük Mağara'nın 20. seviye listesi yok.

| Seviye | Alt sınıf | Çöl | Orman | Büyük Mağara | Ort. |
|---|---|---:|---:|---:|---:|
| 15 | Toprak | %59 | %78 | %7 | %48 |
| 15 | Karadul | %60 | %84 | %2 | %49 |
| 20 | Toprak | %96 | %55 | — | %76 |
| 20 | Karadul | %92 | %48 | — | %70 |

100 tohumda satır başına ±10 puan kadarı gürültü. FUZYON-56 birleştirilmeden önceki kodla ölçüldü; o iş Wild Shape havuzunu büyüttüğü için Toprak satırları biraz değişebilir. Büyük Mağara'nın 15. seviye listesi iki parti için de çok zor (hedefin dışında; bu görevin konusu değil).

## Not: METIN-DUZELT PR G (2026-12-26, kural sürümü 212) — Tarvok biraz güçlü, 11 eşya değişti; ölçülmedi

**Ne değişti:** 11 eşyanın 12 gücü kartındaki gibi. Kâğıt bosslardan yalnız Tarvok bunlardan birini takıyor: Şampiyonun Kaya Koşumu'nun yankısı artık isabet tepkileriyle azalttığı hasarda da işler; Tarvok'un öyle bir tepkisi yoksa fark görülmez.

**Oyuncu tarafında güçlenen:** Yüksek Emir Yüzüğü ve Kırılgan Hüküm (isabet gerçek kritiğe döner; kritiğe bağlı bütün güçler işler), Kor Sürükleyen Balyoz (koşar ve sürükler), Büyü Yansıtan Büyük Kalkan (3d8 ışın), Buhar Perdesi Pelerini (2 tur buhar), Örgü Kıvrımı Pelerini (+1d6), Dikenli Çelik Zırhı (yol boyunca geçilen her düşman), Delici Şövalye Kalkanı (silah olarak da vurur), Pusula Eldiveni (dostu ya da düşmanı ışınlar).

**Zayıflayan:** Kırılgan Hüküm bir kez kullanılınca kırılır ve bir daha silah olarak da kullanılamaz (eskiden yalnız gücü tükeniyordu). Yüksek Emir Yüzüğü'nün hakkı uzun dinlenmede bir ve 3 tur sınırlı (eskiden her düşende dolar, savaş sonuna dek beklerdi). Girdap Katanası en çok dört kesim atar. Büyü Yansıtan Büyük Kalkan yalnız büyü hasarını yarıya indirir. Siperli Saplama yalnız kalkanla vurunca ve yalnız ilk darbede. Kızgın Hücum yalnız ilk düşmanı alır (eskiden çizgideki herkesi).

## Not: METIN-DUZELT PR H (2026-12-26, kural sürümü 211) — Mora ve Hex biraz güçlü, 17 eşya değişti; ölçülmedi

**Ne değişti:** 17 eşya gücünün kartında yazıp savaşta eksik kalan parçası işler oldu. İki kâğıt boss bu eşyalardan takıyor.

| Kim | Kazandığı |
|---|---|
| Mora | Terk Edilmiş Filakteri Sarkacı: Frightened, Charmed ya da Unconscious hedefe büyü DC'si +2 yerine +3 (büyünün yineleyen kurtarmaları dahil) |
| Hex | Sülfür Tufanı: kurtaranın da AC'si 3 tur 1 düşer, alan 3 tur asit yüzeyi olur (giren ya da turuna orada başlayan DC 10 DEX ya da 1d4 asit) |

**Oyuncu tarafında güçlenen:** Koruyucu Ejderha Mührü (seçilen iki türe direnç; seçilmezse asit ve soğuk), Kızıl Suikastçı Derisi (dostların delici vuruşu da, direnç yok), Büyü Kıran Ok (1–3. seviye bir büyüyü kaldırır), Işınlanma Oku (bir saldırının yerine; düşmana da atılır), Yanıcı Reçine Yağı (işaret ve patlama), Büyü Bozan Zehir (büyü DC'si −2), Kar Cadısı Şapkası (soğuk büyüsünde DC +1), Çukur Delen Savaş Kazması (nesne ve duvar paneline +1d8), Çift Kıvılcım Baltası ve Ebedi Fırtına Pul Zırhı (suda yayılır), Kızıl Çekiç (asit yüzeyi), Element Kurbanı Kolyesi (asit yüzeyi).

**Biraz değişen:** Büyü Bozan Zehir'in −2'si artık yalnız büyü saldırısına (eskiden bütün saldırılara). Ayaz Halka Yüzüğü'nün buzu ateşle erir, Ağkesen ve Ağ Kesesi Bombası'nın ağı ateşle yanar; ağa takılan tur başındaki DEX yerine eylemle Athletics ile kurtulur. Kızıl Çekiç'in ve Sülfür Tufanı'nın asit yüzeyi dostu da yakar.

## Not: METIN-DUZELT PR F (2026-12-26, kural sürümü 209) — Hex ve Tarvok biraz güçlü, 25 eşya değişti; ölçülmedi

**Ne değişti:** 28 eşya gücünün kartında yazıp savaşta eksik kalan küçük parçası işler oldu. Kâğıt bosslar aynı eşyaları takıyor.

| Kim | Kazandığı |
|---|---|
| Hex | Taşlarından: buzda kaymaz ve yavaşlamaz, Burning olmaz, en yüksek canı düşürülemez ve iyileşmesi kesilemez, AC'si aşındırılamaz, ses dalgası itmez, isteği dışında ışınlanmaz. Kara Alev Kesiği hedefin en yüksek canını düşürür; Veba Bulutu zehir direncini, 10 taşlı Hükümdar Vuruşu seçilen türün direncini yok sayar |
| Tarvok | "Sağlam Oyuncak!" menzilli darbede de geçici can verir, 30'a dek birikir |

**Oyuncu tarafında güçlenen:** Buzul Kaplama Yağı (5 tur kalır, −10 ft, suyu dondurur), Gök Işığı Uzun Yayı (dostun saldırısı da avantajlı), Zümrüt Çay (bonus eylem harcamaz), Kara Alev Yemin Kılıcı, Burgu İnfaz Kılıcı, Büyü Kıran Balta, Kızıl İblis Zırhı (alan büyüsüne +2), Buz Çivili ve Karanlık Adım çizmeleri, Kırağı Mühür Taşı, Karanlık Kanat Muskası, Ozanın İyilik Ceketi, Cehennem Ocağı Plakası, Taş Deri İksiri (Burning bağışıklığı).

**Zayıflayan:** Odak Kıvılcımı Miğferi, Alev Yutan Başlık ve Gök Gürültüsü Şapkası (ek yalnız sonraki ilk büyüye), Yeşil Bakır Hisar Plakası (uzun atlama yok), Taş Deri İksiri (kalan geçici can 3 tur sonunda gider).

**Akın ödülleri:** kartı oyunla birebir aynı olan eşya ödül havuzuna girer; bu PR'la 39 eşya daha girdi (386 → 425).

Ölçüm yapılmadı (kullanıcı kararı); Hex ve Tarvok satırları bir sonraki boss ölçümünde yeniden okunmalı.

## Not: METIN-DUZELT PR D (2026-12-26, kural sürümü 205) — Hex, Tarvok, Mora ve Kara Malek biraz güçlü; ölçülmedi

**Ne değişti:** katalog eşyalarının kartında yazıp savaşta olmayan güçleri işler oldu; Ray of Sickness isabette Poisoned da yapıyor. Kâğıt bosslar aynı eşyaları takıyor.

| Kim | Kazandığı |
|---|---|
| Hex | Zırhındaki taşlardan: Blinded, Deafened, Poisoned, Charmed ve Frightened olmaz; itilmez (Shove'a karşı da: 206, METIN-DUZELT PR E). En çok değişen o: körleştirme, büyüleme ve korkutma büyüleri artık boşa gider |
| Tarvok | Prone olmaz; devirdiği hedefin altındaki zemin çatlar |
| Mora | Sarkacın isabeti hedefi 10 ft iter; korkan hedefe psişik ve nekrotik büyüleri +1d8 |
| Kara Malek, Green Hag | Ray of Sickness'ı isabet ederse Poisoned |

Bu eşyaları takan oyuncu karakteri de aynı ölçüde güçlenir. Boss ölçümünün `boss-hedef-legendary` partisindeki iki eşya da değişti, ama ikisinin AC'si aynı kaldı (gelen yalnız Stealth avantajı).

Ölçüm yapılmadı (kullanıcı kararı); Hex, Tarvok ve Mora satırları bir sonraki boss ölçümünde yeniden okunmalı.

## Not: AKIN-20 PR 1 (2026-12-26, kural sürümü 202) — tablo akınlarının ilk ölçümü: aynı zorlukta biyomdan biyoma çok değişiyor, Şehir Kâbus neredeyse hiç bitmiyor ⚠

**Ne ölçüldü:** 200 tablo akınından bant × zorluk başına iki örnek (40 akın), 30'ar koşu, iki tarafı da yapay zekâ oynuyor. Parti `boss-hedef` (Fighter, Cleric, Wizard, Rogue; 9. seviyeye dek `a2-klasik` ile aynı, üstünde verisi tam). Seviye, bandın referans seviyesi: Kolay 2., Normal ve Zor 3., Kâbus 4. seviyesi. Listeler ölçüme göre **ayarlanmadı** (kullanıcı kararı); tam ölçüm sonra birlikte yapılacak.

Komut: `npm run sim:akin -- 30 --akin ornek` (biyomlar zorluğa göre sabit: Kolay Orman ve Yeraltı, Normal Buzul ve Volkan, Zor Dağ ve Kale, Kâbus Bataklık ve Şehir). Ölçüm #302'den (kural sürümü 203) önceki kurallarla yapıldı; 203 büyü direnci olan efsanevi düşmanları biraz güçlendirir, 17–20 satırları biraz daha düşebilir.

**Sonuç** (30 koşuda standart hata en çok ±9 puan; hedefler Karışık'ınkiler: Kolay ≈%70, Normal ≈%45, Zor ≈%20):

- **Kolay:** 1–16'da genelde kolay (%70–100). Yeraltı 13–16 (%30) ve 17–20 (%10) zor; ikisinde de koşu finalde bitiyor.
- **Normal:** Buzul %0 ile %100 arasında. 17–20'de iki örnek de %0.
- **Zor:** 5–8, 13–16 ve 17–20 bantlarında %0–13. Kale 1–4 (%73) ve 9–12 (%53) hedefin çok üstünde.
- **Kâbus:** Şehir %0–23; 17–20'de koşuların yarıdan çoğu ilk savaşta bitiyor (2 Sigmyr + Sigmlet, küçük Taverna haritası). Bataklık 5–16'da %47–57 ile aynı bantların Zor'undan genelde kolay.
- **Kayıp hep finalde değil:** 40 örneğin 21'inde en çok kaybedilen yer bir ara savaş, 17'sinde final. En belirgini Buzul 17–20 Normal: koşuların 21'i üçüncü savaşta (Lore sfenksi + 4 Deva) bitti.
- **Görev:** başarısız (masum öldü) hiç olmadı. "Yapılmadı" çoğunlukla ulaşma ve taşıma görevlerinde: yapay zekâ hedefe gitmeden düşmanı bitiriyor; insan partisi için ölçü değil.

| Bant | Zorluk | Akın | Sv | Bitirme | Kazanılan savaş | En çok kaybedilen yer | Görev: tamam / yapılmadı / savaş kaybedildi |
|---|---|---|---:|---:|---:|---|---:|
| 1–4 | Kolay | Orman: Vahşi Orman | 2 | %83 | 5,7 / 6 | 5. savaş: 3 | 29 / 1 / 0 |
| 1–4 | Kolay | Yeraltı: Mağara Haşereleri | 2 | %70 | 5,5 / 6 | 5. savaş: 5 | 0 / 30 / 0 |
| 1–4 | Normal | Buzul: Yeti İzleri | 3 | %100 | 4,0 / 4 | — | 30 / 0 / 0 |
| 1–4 | Normal | Volkan: Cehennem Tazıları | 3 | %20 | 4,9 / 6 | 6. savaş (final): 19 | 29 / 0 / 1 |
| 1–4 | Zor | Dağ: Dağ Kedileri | 3 | %20 | 3,4 / 5 | 4. savaş: 24 | 14 / 16 / 0 |
| 1–4 | Zor | Kale: Canlı Zırhlar | 3 | %73 | 4,7 / 5 | 5. savaş (final): 8 | 30 / 0 / 0 |
| 1–4 | Kâbus | Bataklık: Boğan Sarmaşıklar | 4 | %0 | 2,9 / 4 | 4. savaş (final): 27 | 25 / 2 / 3 |
| 1–4 | Kâbus | Şehir: Gece Konukları | 4 | %3 | 1,4 / 5 | 2. savaş: 22 | 30 / 0 / 0 |
| 5–8 | Kolay | Orman: Dolunay | 6 | %80 | 5,6 / 6 | 6. savaş (final): 3 | 29 / 0 / 0 |
| 5–8 | Kolay | Yeraltı: Kemik Yılanı | 6 | %100 | 6,0 / 6 | — | 30 / 0 / 0 |
| 5–8 | Normal | Buzul: Beyaz Ejder Yuvası | 7 | %0 | 2,5 / 4 | 4. savaş (final): 16 | 3 / 13 / 12 |
| 5–8 | Normal | Volkan: Volkan Dinozorları | 7 | %70 | 5,5 / 6 | 5. savaş: 7 | 6 / 24 / 0 |
| 5–8 | Zor | Dağ: Taşa Çevirenler | 7 | %13 | 3,4 / 5 | 5. savaş (final): 12 | 1 / 22 / 7 |
| 5–8 | Zor | Kale: Gümüş Ejder Yuvası | 7 | %0 | 2,3 / 5 | 3. savaş: 14 | 26 / 0 / 0 |
| 5–8 | Kâbus | Bataklık: Batak Yayını | 8 | %53 | 2,9 / 4 | 2. savaş: 9 | 2 / 19 / 9 |
| 5–8 | Kâbus | Şehir: Demirci Golemleri | 8 | %23 | 3,6 / 5 | 5. savaş (final): 16 | 24 / 0 / 0 |
| 9–12 | Kolay | Orman: Kamp Ateşi | 10 | %97 | 5,9 / 6 | 5. savaş: 1 | 5 / 25 / 0 |
| 9–12 | Kolay | Yeraltı: Behir İni | 10 | %97 | 6,0 / 6 | 6. savaş (final): 1 | 8 / 22 / 0 |
| 9–12 | Normal | Buzul: Efsunlu Buzul | 11 | %33 | 2,1 / 4 | 2. savaş: 16 | 10 / 0 / 4 |
| 9–12 | Normal | Volkan: Efreeti Sarayı | 11 | %67 | 5,7 / 6 | 6. savaş (final): 10 | 30 / 0 / 0 |
| 9–12 | Zor | Dağ: Dağ Devleri | 11 | %17 | 3,1 / 5 | 3. savaş: 11 | 30 / 0 / 0 |
| 9–12 | Zor | Kale: Aç Taht | 11 | %53 | 3,6 / 5 | 2. savaş: 7 | 21 / 0 / 2 |
| 9–12 | Kâbus | Bataklık: Sisli Gece | 12 | %57 | 3,2 / 4 | 4. savaş (final): 6 | 30 / 0 / 0 |
| 9–12 | Kâbus | Şehir: Lanetli Kadı | 12 | %0 | 1,3 / 5 | 2. savaş: 25 | 4 / 0 / 1 |
| 13–16 | Kolay | Orman: Pullu Orman | 14 | %90 | 5,9 / 6 | 6. savaş (final): 3 | 30 / 0 / 0 |
| 13–16 | Kolay | Yeraltı: Yeraltı Büyücüleri | 14 | %30 | 5,0 / 6 | 6. savaş (final): 17 | 19 / 11 / 0 |
| 13–16 | Normal | Buzul: Tapınak Golemleri | 15 | %73 | 3,5 / 4 | 3. savaş: 7 | 11 / 12 / 7 |
| 13–16 | Normal | Volkan: Tapınak Muhafızları | 15 | %43 | 4,5 / 6 | 4. savaş: 12 | 4 / 44 / 12 |
| 13–16 | Zor | Dağ: Demir Muhafızlar | 15 | %10 | 3,0 / 5 | 5. savaş (final): 15 | 19 / 0 / 2 |
| 13–16 | Zor | Kale: Göksel Yargı | 15 | %3 | 1,9 / 5 | 2. savaş: 19 | 9 / 0 / 2 |
| 13–16 | Kâbus | Bataklık: Asit Mührü | 16 | %47 | 2,8 / 4 | 2. savaş: 10 | 20 / 0 / 0 |
| 13–16 | Kâbus | Şehir: Psişik Mührü | 16 | %0 | 2,2 / 5 | 3. savaş: 23 | 29 / 0 / 1 |
| 17–20 | Kolay | Orman: Kadim Yeşil | 18 | %50 | 4,8 / 6 | 6. savaş (final): 8 | 23 / 0 / 0 |
| 17–20 | Kolay | Yeraltı: Nekrotik Mührü | 18 | %10 | 5,1 / 6 | 6. savaş (final): 26 | 30 / 0 / 0 |
| 17–20 | Normal | Buzul: Kar Meleği | 19 | %0 | 2,3 / 4 | 3. savaş: 21 | 30 / 0 / 0 |
| 17–20 | Normal | Volkan: Şafak Meleği | 19 | %0 | 3,5 / 6 | 3. savaş: 9 | 30 / 0 / 0 |
| 17–20 | Zor | Dağ: Savaş Meleği | 19 | %0 | 2,9 / 5 | 5. savaş (final): 14 | 30 / 0 / 0 |
| 17–20 | Zor | Kale: Kibir İblisi | 19 | %7 | 4,0 / 5 | 5. savaş (final): 27 | 29 / 0 / 0 |
| 17–20 | Kâbus | Bataklık: Alfa Hattı | 20 | %17 | 2,3 / 4 | 2. savaş: 11 | 2 / 17 / 11 |
| 17–20 | Kâbus | Şehir: Sigma Hattı | 20 | %0 | 0,4 / 5 | 1. savaş: 18 | 0 / 0 / 0 |


## Not: METIN-DUZELT PR C (2026-12-25, kural sürümü 203) — 26 efsanevi düşman büyüye karşı biraz dayanıklı; ölçülmedi

**Ne değişti:** Magic Resistance (ya da başka bir avantaj) ile Legendary Resistance'ı birlikte taşıyan yaratık önce avantajlı zarını atıyor, o da tutmazsa hakkını harcıyor. 202 ve altında avantaj ancak haklar bitince geliyordu.

**Beklenen etki:** aynı büyüler bossun haklarını daha yavaş bitirir. Örnek: +5 kurtarma, DC 17. Hak harcanan kurtarma %55'ten %30'a iner (ikinci d20). Haklar bitince değişen bir şey yok. Silah ve kurtarmasız hasar aynı; büyücüsü ve Monk'u çok olan partiye daha çok dokunur.

| Kim | Avantajı neye karşı |
|---|---|
| SRD: Balor, Mummy Lord, Pit Fiend, Solar, Tarrasque, Unicorn | büyüler |
| Chained Colossus | büyüler |
| Mahşer kadrosunun 16 düşmanı | büyüler |
| Ak Malek | büyüler |
| Yeşim Malek | Blinded, Deafened, Frightened |
| Mora | Charmed |

**Küçük bir etki daha:** Dragon of Hexonia, Judgment Breath'i ve Ten Seals Breath'i gökten 60 ft yarıçaplı sütun olarak da indirebiliyor (menzil 300 ft). Hasar aynı; uzağa ve dağılmış partiye daha kolay ulaşır.

Ölçüm yapılmadı (kullanıcı kararı); Mahşer ve Malek satırları bir sonraki boss ölçümünde yeniden okunmalı.

## Not: KUCUK-MOTOR — güçlenen ve zayıflayan alt sınıflar (ölçülmedi; toplu ölçüm sonra)

Kart metnine uydurma işinin beklenen etkisi; ölçüm ve sayı ayarı yapılmadı (kullanıcı kararı). Liste PR'larla büyür.

| Alt sınıf | Özellik | Yön | Neden | Kural sürümü |
|---|---|---|---|---:|
| Aydınlık Alanı (Cleric) | Kör Eden Parıltı, Koruyucu Hale | zayıfladı | kesin ıska → dezavantaj; tepki zardan önce harcanır | 198 |
| İzci (Ranger) | Karanlık Geçiş | zayıfladı | kesin ıska → dezavantaj | 198 |
| Muhterem (Warlock) | Psişik Kalkan | zayıfladı | kesin ıska → dezavantaj; ıskalatırsa sonraki saldırı avantajlı (biraz geri alır) | 198 |
| Melek (Warlock) | Küllerinden Doğuş | zayıfladı | savaşta bir kez; körlük biraz daha erken bitebilir | 198 |
| Zamanaltı Öğretisi (Wizard) | Vakit Kaydırma | zayıfladı | düşmanın tutan zarı kesin başarısız değil, yeniden atılır | 198 |
| Ruhsar (Warlock) | Kara Sayıklama | biraz zayıfladı | tek zar üç durumu birden bitirir | 198 |
| Ruhsar (Warlock) | Peri Cazibesi | biraz güçlendi | ikinci seçenek: Charmed, sahibine saldıramaz | 198 |
| Islık Koleji (Bard) | Gölge İrfanı | biraz güçlendi | büyülenen sahibine saldıramaz | 198 |
| Paradoks (Warlock) | Gecikmeli Darbe | yaklaşık aynı | bütün büyü saldırılarında (artı), hedefte tek mühür (eksi) | 198 |
| Gulyabani (Warlock) | Korku Kılığı | biraz güçlendi | bütün büyü saldırılarında | 198 |
| Diyojen Disiplini (Monk) | Fıçı Dansı | biraz güçlendi | Flurry of Blows ile bedava Disengage; +10 ft artık yalnız o tur | 199 |
| Ejderha Disiplini (Monk) | Ejder Soluğu | güçlendi | element seçimi (dirence göre), koni 11. seviyede 30 ft | 199 |
| Fetih Töresi (Paladin) | Korku Aurası | biraz güçlendi | senden korkanın hızı 0 (artı); hasar yalnız senden korkana (eksi) | 199 |
| Kefaret Töresi (Paladin) | Merhamet Elçisi | güçlendi | vuran düşman hasarın yarısını tepkisiz geri alır; Psychic direnci de var | 199 |
| Antik Töresi (Paladin) | Kök Hışmı | biraz güçlendi | Fey ve Fiend'e 30 ft korku; ötekilere aynı | 199 |
| Asi (Paladin) | Ölülere Hükmet | Undead'e karşı güçlendi | bir Undead 1 dk senin tarafında; Undead yoksa aynı | 199 |
| İllüzyonist (Rogue) | Efsunlu Baskın | büyüde güçlendi, silahta zayıfladı | turun ilk büyüsünde dezavantaj; silah isabetinin etkisi kalktı | 199 |
| Avare (Ranger) | Peri Cazibesi | aynı | CHA kontrolleri savaşta pek atılmaz | sürümsüz |
| Pehlivan (Fighter) | Taş Perde | zayıfladı | kesin ıska → isabet zarı yeniden atılır | 199 |
| Kargışçı (Warlock) | Zırh Kıran Lanet | çok zayıfladı | kesin ıska → yalnız lanetlediğin saldırganda, d6'da 4+ (%50) | 199 |
| Keskin Ezgi Öğretisi (Wizard) | Siper Ezgisi | zayıfladı | bedelsiz kesin ıska → büyü yuvası harcar, seviye × 5 hasar siler; saldırı dışı hasarda da çalışır (artı) | 199 |
| Paradoks (Warlock) | Kader Saptırma | biraz zayıfladı | hasar silinmez, sonraki turunun sonunda aynı karede durana gelir; kendi turunda o kareden çıkan kurtulur, hareketi yoksa ya da kuşatılmışsa yer | 202 |
| Kargışçı (Warlock) | Kargış Bağı | yakın dövüşte güçlendi | yakın dövüş silahıyla CHA, Medium Armor ve Shield yetkinliği; 19–20 kritik her hedefte değil, yalnız lanetlediğinde ve Lanetle bonus eylem ister | 202 |
| Kargışçı (Warlock) | Sonsuz Lanet | biraz zayıfladı | hakkı ve sınırı olmayan lanet düğmesi kalktı; lanet ölümde tepkiyle, kalan süresiyle geçer | 202 |
| Kargışçı (Warlock) | Kargış Gölgesi | zayıfladı | her cesetten değil, yalnız lanetliyken ölenden, ceset başına bir kez | 202 |
| Element Yolu (Barbarian) | Element Alanı, Deniz | güçlendi | auranın Şimşeği CON kurtarmasıyla Paralyzed yapabilir (Legendary Resistance ve bağışıklık çalışır) | 202 |
| Element Çemberi (Druid) | Kılıktan Kılığa | biraz güçlendi | hak harcamadan biçim değiştirme, su altı nefesi | 202 |
| Psişik Kirpi (Rogue) | yapay zekâ | yaklaşık aynı | bıçağı yalnız gerektiğinde atar, Düşün Sisi'ni kullanır | 202 |
| Kılıçlı keşişler (Monk) | yapay zekâ | 11+ seviyede biraz güçlendi | bonus eylem ok bonusuna değil vuruşa ya da Bilenmiş Ağız'a gider | 202 |

**Yapay zekâ, önce (201) / sonra (202):** küçük örnek, ayar değil; standart parti, hasar tur başına.

| | Koşu | Çöl | Kale | Mağara | Orman |
|---|---:|---:|---:|---:|---:|
| Psişik Kirpi 17: hasar | 12 | 33,2 → 34,2 | 30,0 → 34,0 | 38,7 → 36,9 | 39,0 → 37,3 |
| Zihin Bıçağı isabeti | | 19 → 5 | 12 → 0 | 48 → 0 | 6 → 0 |
| Düşün Sisi kullanımı | | 0 → 5 | 8 → 8 | 2 → 3 | 0 → 1 |
| Keskinlik Disiplini 5: hasar | 8 | 13,1 → 13,0 | 21,5 → 21,5 | 21,4 → 21,1 | 21,5 → 21,5 |
| Keskinlik Disiplini 11: hasar | 5 | 11,4 → 15,7 | 26,2 → 21,8 | 11,4 → 16,5 | 14,8 → 20,6 |
| "Oka +1d4" kullanımı (5 / 11) | | 34 → 0 / 27 → 0 | 6 → 4 / 6 → 6 | 12 → 0 / 29 → 19 | 5 → 0 / 28 → 0 |

## Not: YZ-KARANLIK (2026-12-25, kural sürümü 194) — gece ve karanlık haritalarda donan savaşlar çözüldü; standart senaryoların dengesi değişmedi

Karanlıkta hiç düşman görmeyen yapay zekâ turunu bitirmek yerine arayarak yürüyor. Yalnız ölçüm; ayar yapılmadı, düşman listesine dokunulmadı. "Önce" 192'dir: aradaki 193 (BOYUT-ALT-SINIF) yalnız 7+ seviye Paladin ve Element Çemberi'ni değiştirir, bu partilerde yok.

**Bütün gece ve karanlık varyantlar** (görünen 35 harita/varyant, 3 ft; 3. seviye standart parti; 5 Gnoll Warrior ya da 6 Bandit + 1 Tough; 2 tohum = 140 savaş, tur sınırı 30):

| | Önce | Sonra |
|---|---:|---:|
| Kimseyi görmeden, kıpırdamadan biten tur | %60 | %1 |
| Bitmeyen savaş | 17 | 1 |
| Parti kazandı / düşman kazandı | 123 / 0 | 137 / 2 |
| Ortalama tur | 12,0 | 5,6 |

Bitmeyen tek savaş (Bataklık Kalesi gecesi) iki okçunun birbirini gördüğü hâlde ıskalamasıdır.

**Standart senaryolar** (standart parti, 50 savaş, tohum 1–50; ± eşli farkın standart hatası). Karanlığı olmayan haritada karar aynıdır (regresyon testi):

| Seviye | Senaryo | Önce | Sonra | Fark | Tur |
|---:|---|---:|---:|---:|---:|
| 1 | Mağara | %32 | %38 | +6 ±6 | 6,0 → 6,0 |
| 5 | Mağara | %92 | %92 | 0 ±4 | 7,0 → 6,5 |
| 5 | Maden Ocağı (`derin-karakol`) | %100 | %100 | 0 | 3,9 → 3,9 |
| 5 | Mantar Mağarası (`derin-mantar`) | %100 | %100 | 0 | 4,5 → 4,5 |

**Akın** (5. seviye, Normal, 5 savaş, Karışık; 100 koşu, tohum 1–100; gece varyantları da gelir): bitirme %45 → %41 (−4 ±6), ölüm koşu başına 0,39 → 0,51, tur sınırına takılan savaş 4 → 0. Hedef Normal ≈ %45.

Karar süresi: arama kararı ortalama 24–46 ms, en uzun 120 ms (dört gece haritası; telefon tahmini ×4: ortalama 100–180, en uzun 480 ms; sınır 250 / 1500).

## Not: YZ-DASH (2026-12-25, kural sürümü 192) — 5. seviye Çöl belirgin zorlaştı (−14 ±4, 100 savaş); öteki satırların farkı ölçüm hatası düzeyinde ⚠

Yetişemeyip koşan yaratık (Dash) artık ek hareketiyle de yaklaşıyor. Aynı tohumlar (1–50) 191 ve 192 ile, standart parti, iki taraf da yapay zekâ, Normal zorluk. Yalnız ölçüm; ayar yapılmadı, düşman listesine dokunulmadı. ± eşli farkın standart hatasıdır.

| Seviye | Senaryo | 191 | 192 | Fark | Tur | Ölen (savaş başına) |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Çöl | %70 | %74 | +4 ±7 | 8,0 → 8,1 | 0,76 → 0,80 |
| 1 | Kale | %70 | %58 | −12 ±10 | 8,7 → 7,8 | 0,68 → 0,82 |
| 1 | Mağara | %26 | %32 | +6 ±7 | 6,0 → 6,0 | 0,82 → 0,74 |
| 1 | Orman | %58 | %48 | −10 ±9 | 6,6 → 6,3 | 0,74 → 0,68 |
| 5 | Çöl | %98 | %78 | **−20 ±6** ⚠ | 6,6 → 7,1 | 0,16 → 0,36 |
| 5 | Kale | %32 | %36 | +4 ±9 | 8,7 → 7,5 | 0,74 → 0,42 |
| 5 | Mağara | %88 | %92 | +4 ±6 | 6,7 → 7,0 | 0,22 → 0,14 |
| 5 | Orman | %90 | %86 | −4 ±6 | 6,1 → 6,2 | 0,20 → 0,22 |

- **5. seviye Çöl:** 51–100 tohumlarında %96 → %88 (−8 ±5); 100 savaşta birlikte %97 → %83 (−14 ±4). Nedeni düşmanın Dash'i: yalnız düşman koşunca %78, yalnız parti koşunca %98 (1–50). Giant Scorpion, Death Dog ve Giant Hyena partiye bir tur erken ulaşıyor.
- **Karar süresi** (aynı durumlarda 191 ve 192, 8 satır × 2 savaş, 2.631 karar): ortalama 18,2 → 19,0 ms (+%4,5). Artışın tamamı eskiden boş geçen "Dash'ten sonraki adım"dan; o adım ortalama 17 ms.

## Not: YZ-GIZLI (2026-12-25, kural sürümü 191) — 5. seviyede 8 satırın 7'si 10 puanın içinde; 1. seviyede goblinli savaşlar Normal'de 24–32 puan zorlaştı, Kolay'da zorlaşmadı

Aynı tohumlarla önce ve sonra, iki taraf da yapay zekâ, Normal zorluk. "Önce" kural sürümü 188, "Sonra" bu işin kuralları (ölçüldüğünde 189 numaralıydı, birleştirmede 191 oldu). Düşman listesine ve parametrelere dokunulmadı. **Karar (kullanıcı):** goblinler Normal ve Usta'da gizlenir, Kolay'da düşman gizlenmez. ± eşli farkın standart hatasıdır.

**5. seviye, 100 savaş (istenen ölçüm):**

| Parti | Senaryo | Önce | Sonra | Fark | Tur | Ölen (savaş başına) |
|---|---|---:|---:|---:|---:|---:|
| standart | Çöl | %95 | %97 | +2 ±2 | 6,5 → 6,4 | 0,20 → 0,11 |
| standart | Kale | %35 | %37 | +2 ±5 | 8,5 → 8,7 | 0,48 → 0,70 |
| standart | Mağara | %87 | %86 | −1 ±5 | 7,1 → 6,8 | 0,19 → 0,22 |
| standart | Orman | %90 | %93 | +3 ±3 | 5,8 → 5,7 | 0,21 → 0,19 |
| rogue | Çöl | %86 | %87 | +1 ±3 | 7,5 → 7,0 | 0,42 → 0,31 |
| rogue | Kale | %12 | %15 | +3 ±4 | 6,8 → 7,4 | 0,37 → 0,48 |
| rogue | Mağara | %75 | %88 | **+13 ±6** ⚠ | 8,1 → 6,6 | 0,44 → 0,19 |
| rogue | Orman | %85 | %80 | −5 ±5 | 5,8 → 6,7 | 0,21 → 0,44 |

- **Rogue'lu Mağara +13:** 101–200 tohumlarında fark +3 ±5 (%78 → %81), 200 savaşta +8. Kaynağı partinin yapay zekâ Rogue'u: vurup gizlenince sonraki atışı avantajlı. Partinin gizlenmesi kapatılan deneyde aynı 100 savaş %75 → %74.

**1. ve 3. seviye, standart parti, 50 savaş (ek bilgi):**

| Seviye | Senaryo | Önce | Sonra | Fark | Deney: düşman gizlenmesi kapalı |
|---:|---|---:|---:|---:|---:|
| 1 | Çöl | %66 | %70 | +4 ±5 | ölçülmedi (goblin yok) |
| 1 | Kale | %100 | %70 | **−30 ±6** ⚠ | %100 |
| 1 | Mağara | %58 | %26 | **−32 ±8** ⚠ | %46 |
| 1 | Orman | %82 | %58 | **−24 ±10** ⚠ | %74 |
| 3 | Çöl | %56 | %68 | +12 ±7 ⚠ | ölçülmedi (goblin yok) |
| 3 | Kale | %96 | %92 | −4 ±5 | |
| 3 | Mağara | %70 | %70 | 0 ±7 | |
| 3 | Orman | %96 | %92 | −4 ±4 | |

- **1. seviyenin nedeni** listelerdeki dört Goblin Warrior: vurup gizleniyor, sonraki turda avantajla vuruyor. Mağara ve Orman'da kalan fark siperli atış yeri ve aramadan.

**Düşman Kolay, 1. seviye, standart parti, 50 savaş (tohum 1–50):** 190'da Kolay yalnız daha kötü seçim demekti; 191'de düşman ayrıca gizlenmez.

| Senaryo | Kolay önce (190) | Kolay sonra (191) | Fark | Normal (191) |
|---|---:|---:|---:|---:|
| Kale | %100 | %100 | 0 | %70 |
| Mağara | %78 | %78 | 0 ±6 | %26 |
| Orman | %88 | %94 | +6 ±5 | %58 |

- Kolay'da goblinli savaşlar bu işten önceki kadar kolay; arama ve siperli yer kaldı.

- **Karar süresi** (aynı durumlarda önce ve sonra, 5. seviye, 8 satır × 3 savaş, 4.801 karar): ortalama %2 artış. En yüksek satır Rogue'lu Kale: ilk ölçümde %13; tekrarla birlikte altı savaşta ≈%10.

## Not: AKIN-BIYOM (2026-12-24, kural sürümü 187) — 16 biyom satırının 14'ü Karışık'a ±15 puan içinde ölçüldü; 13. seviye Buzul ve Yerleşimler ara değerde, ölçülmedi ⚠

Akın koşusunu bitirme oranı: Normal, 5 savaş, 4 kişi (`boss-hedef`), satır başına 30 koşu (tohum 1–30), iki taraf da yapay zekâ. 30 koşuda standart hata yaklaşık ±9 puan.
Kıyas, Karışık'ın kendi oranı: iki seviyede de **%44** (50 koşu, tohum 1–50). İlk 30 tohumda %50 ve %37 çıkmıştı; sekiz biyom bu sayıyla kıyaslandığı için yalnız Karışık'a 20 koşu eklendi.

| Biyom | Seviye | İlk ölçüm | Fark | Çarpan (`carpan`) | **Son (veride)** | Boss'ta kayıp | Tur sınırı |
|---|---:|---:|---:|---:|---|---:|---:|
| Orman | 5 | %53 | +9 | – | **%53** | 8 | 4 |
| Orman | 13 | %70 | +26 | 1,25 | **%37** (−7) | 11 | 3 |
| Buzul | 5 | %37 | −7 | – | **%37** | 6 | 1 |
| Buzul | 13 | %70 | +26 | 1,25 → **1,12** | 1,25'te %20 (−24); 1,12 ara değer, ölçülmedi: iki uçtan tahmin ≈%45 ⚠ | 1 (1,25'te) | 0 |
| Dağ | 5 | %47 | +3 | – | **%47** | 7 | 6 |
| Dağ | 13 | %53 | +9 | – | **%53** | 7 | 1 |
| Bataklık | 5 | %47 | +3 | – | **%47** | 12 | 4 |
| Bataklık | 13 | %77 | +33 | 1,35 | **%47** (+3) | 11 | 1 |
| Çöl | 5 | %67 | +23 | 1,2 | **%50** (+6) | 10 | 2 |
| Çöl | 13 | %37 | −7 | – | **%37** | 3 | 0 |
| Yeraltı | 5 | %47 | +3 | – | **%47** | 16 | 1 |
| Yeraltı | 13 | %53 | +9 | – | **%53** | 10 | 2 |
| Volkan | 5 | %20 | −24 | 0,78 | **%57** (+13) | 2 | 0 |
| Volkan | 13 | %23 | −21 | 0,8 | **%53** (+9) | 2 | 0 |
| Yerleşimler | 5 | %33 | −11 | – | **%33** | 6 | 0 |
| Yerleşimler | 13 | %63 | +19 | 1,18 → **1,08** | 1,18'de %27 (−17); 1,08 ara değer, ölçülmedi: iki uçtan tahmin ≈%45 ⚠ | 9 (1,18'de) | 1 |

- **İki satır yeniden ayarlandı (kullanıcı kararı):** tek ayar turunda 13. seviye Buzul %20'ye, Yerleşimler %27'ye indi. Veride artık Buzul 1,12, Yerleşimler 1,08: ara değer, ölçülmedi; iki uçtan tahmin ≈%45.
- **Çarpan** 15 puandan fazla sapan yedi satıra kondu. Arası doğrusal: 1–4. seviye 5'in, 14–20. seviye 13'ün çarpanını alır; bu seviyeler biyom başına ölçülmedi. Kolay, Zor ve 7 savaş da ölçülmedi.
- **Ortam verisi ölçüm sürerken değişti (#265, ESKI-HARITA PR-1):** ilk ölçüm eski veriyle. Yeni veride Yerleşimler 5'in 30, Yerleşimler 13'ün 13, Yeraltı 5'in 28, Karışık'ın yaklaşık %7 koşusu başka düşmanla kuruluyor; diğer satırlar aynı. Ölçüm baştan alınmadı; ayarlanan yedi satırın son ölçümü yeni veriyle. Kural sürümü 188 (SIPER-GIZLEN) ile ölçülmedi.
- **Tur sınırı (40 tur) kayıp sayılır, oyuncunun takılması değildir:** bu savaşlarda yapay zekânın yönettiği parti, uzakta bekleyen ya da gizlenmiş son düşmana yürümüyor (çoğu Heykel Gölü, Adalar ve Troll'lü savaşlar; Karışık'ta da var). Biyom haritalarının hepsinde yol açık ya da oyuncunun açabildiği kapıyla kesik.
- **Lav Gölü'nde yapay zekâ kararı** ortalama yaklaşık 4 kat hızlandı (ada taraması harita başına bellekte); kararlar aynı.
- Komut: `npm run sim:akin -- 30 --seviye 5,13 --zorluk normal --biyom hepsi --ayrinti`.
- **PR-2 (2026-12-25) ölçülmedi ⚠:** Dağ'a Dağ Etekleri Arenası, Volkan'a Hazine Odası, Yerleşimler'e Hisar ve Hendekli Kale sonradan eklendi; bu üç biyomun yukarıdaki oranları ve çarpanları eski harita listesiyledir. Malek Koşusu da ölçülmedi (MALEK-OLCUM).

## Not: HEDEF-SOR (2026-12-24, kural sürümü 187) — denge ölçülmedi, Malek formlarının gücü değişebilir

Yapay zekâ (iki taraf) Power Word Kill ve Stun'ı yalnız 60 ft içindeki, gördüğü hedefe, Prismatic Spray'i yalnız konisine giren hedefe yapabiliyor. Önceden menzil dışındaki hedefe Power Word işliyor, Prismatic Spray boşa gidiyordu. Yaklaşma davranışı eklenmedi.
- **Bu büyüleri kullanan Malek formları:** Ak ve Altın (Prismatic Spray, Altın'da Stun da), Kara (Kill, Stun), Kızıl (Kill), Mor (Stun). `boss-hedef-buyulu` partisinde Mira da Stun yapıyor.
- **İlk bakış, denge ölçümü değil:** bu beş form, Çöl gündüz (3 ft), 9 savaş, 12. tura kadar. 186 ve 187'nin bütün kararları aynı çıktı; hedefler zaten menzildeydi. Fark uzak mesafeden başlayan savaşta çıkabilir.
- **MALEK-OLCUM'da 187 ile ölçülecek.** Bu görevde ayar yapılmadı.

## Not: AKIN-AYAR (2026-12-24, kural sürümü 181) — 15 satırın 13'ü hedefte; 13. seviye Kolay ve 17. seviye Normal sonradan 0,80'e çekildi, ölçülmedi

Akın koşusunu bitirme oranı: 5 savaş, 4 kişi, satır başına 50 koşu (tohum 1–50), iki taraf da yapay zekâ. Hedef Kolay %70, Normal %45, Zor %20, her biri ±10. Standart hata yaklaşık ±7 puan.
Parti `boss-hedef`: 9. seviyeye dek `a2-klasik` ile aynı dört kişi. `a2-klasik`'in 10 ve üstü seviye verisi yok. Büyülü eşya yok, ödül eşyaları koşuda kazanılır.

| Seviye | Zorluk | Hedef % | İlk ölçüm | Çarpan (önce → sonra) | **Son (veride)** | Boss'ta kayıp | Tur sınırı |
|---:|---|---:|---:|---:|---|---:|---:|
| 3 | Kolay | 70 | %80 | 1 | **%80** hedefte (sınırda) | 8 | 1 |
| 3 | Normal | 45 | %52 | 1 | **%52** hedefte | 12 | 1 |
| 3 | Zor | 20 | %38 | 1 → 1,1 | **%18** hedefte | 16 | 1 |
| 5 | Kolay | 70 | %70 | 1 | **%70** hedefte | 13 | 1 |
| 5 | Normal | 45 | %46 | 1 | **%46** hedefte | 16 | 3 |
| 5 | Zor | 20 | %14 | 1 | **%14** hedefte | 15 | 0 |
| 9 | Kolay | 70 | %80 | 0,75 | **%80** hedefte (sınırda) | 1 | 1 |
| 9 | Normal | 45 | %66 | 0,75 → 0,85 | **%36** hedefte | 6 | 4 |
| 9 | Zor | 20 | %12 | 0,75 | **%12** hedefte | 14 | 3 |
| 13 | Kolay | 70 | %92 | 0,56 → 0,85 → 0,80 | 0,85 ile %54 ⚠ zor; 0,80'e çekildi, ölçülmedi; model tahmini ≈%62 | 8 | 1 |
| 13 | Normal | 45 | %86 | 0,56 → 0,92 | **%50** hedefte | 13 | 1 |
| 13 | Zor | 20 | %66 | 0,56 → 0,85 | **%22** hedefte | 13 | 2 |
| 17 | Kolay | 70 | %90 | 0,42 → 0,78 | **%78** hedefte | 5 | 2 |
| 17 | Normal | 45 | %92 | 0,42 → 0,85 → 0,80 | 0,85 ile %32 ⚠ zor; 0,80'e çekildi, ölçülmedi; model tahmini ≈%40 | 10 | 3 |
| 17 | Zor | 20 | %80 | 0,42 → 0,77 | **%10** hedefte (sınırda) | 15 | 1 |

- **Ayar (yalnız düşman bütçesi, `data/akin.json`):** Normal boss katı 1,35 → 1,2 (5. seviye Normal %26 → %46). 9. seviye çarpanı 0,68 → 0,75. İlk ölçümde tutmayan sekiz satıra birer düzeltme yapıldı.
- **Eğri artık zorluk başına:** bir satırı düzeltmek aynı seviyenin öbür satırlarını değiştirmez. Ölçülen seviyelerin arası doğrusal. Kişi başına bütçe 1'den 20'ye her seviyede artar (test denetler).
- **Düzeltmeler nasıl seçildi:** ölçülen 1.350 koşunun gerçek düşman XP'sinden savaş kazanma olasılığı uyduruldu. Eğim bütün seviyelerde aynı çıktı.
- **Son iki sayı (kullanıcı kararı):** 13. seviye Kolay ve 17. seviye Normal 0,80'e çekildi, ölçülmedi; model tahmini ≈%62 ve ≈%40. Bu iki satırın boss ve tur sınırı sütunları 0,85 ile ölçülen koşulardandır.
- **Bulunan hata:** 12 koşu, iri düşman haritaya yerleşemediği ve savaş hiç başlamadığı için kayıp sayılmıştı (Purple Worm Kanyon Nehri'nde, 4–5 Tyrannosaurus Rex dar haritada). Oyunda da koşu orada tıkanırdı.
  Hata düzeltildi, son ölçümdeki 11 koşu aynı bütçeyle yeniden oynandı; tablo düzeltilmiş hâlidir. Düzeltmeden önce: 13 Zor %20, 17 Kolay %76, 17 Normal %28, 17 Zor %6.
- **7 savaş:** kullanıcı kararıyla ayarlanmadı ve yeniden ölçülmedi; daha uzun olduğu için daha zor kalır.
- **Kural sürümü 183:** güncel kodla altı satırdan 24 koşu yinelendi, 24'ü de aynı sonucu verdi.
- **Ölçülmeyen:** 1, 2, 4, 6–8, 10–12, 14–16 ve 18–20. seviyeler (18–20 tahmin), 4'ten az ya da çok üye, büyülü eşyayla gelen parti.
- Komut: `npm run sim:akin -- 50 --seviye 3,5,9,13,17`.

## Not: BAGISIK-TEPKI (2026-12-24, kural sürümü 183; ölçüm 182 numarasıyla, #244 girmeden) — Kara Malek'in gücü pratikte aynı

Kara Malek, taze parti (`boss-hedef-buyulu`), aynı 180 tohum, kuralsız (181) ↔ kurallı. Taze parti ölçümü yalnız karşılaştırma içindir; Kara'nın hedefi dinlenmiş partiye karşı ölçülür (YZ-DUVAR-ZAMAN). Komut: `npx vite-node src/sim/kademeZincir.ts -- 180 --kip tek --hal malek-kara`.

| | önce | sonra |
|---|---:|---:|
| Parti kazandı | 57 (%32) | 60 (%33) |
| Ortalama tur | 16,3 | 16,1 |
| Kara'nın kalan canı | 165 | 156 |

54 savaş farklı oynandı; sonuç 11'inde değişti (7 parti lehine, 4 aleyhine).

## Not: AKIN (2026-12-24, kural sürümü 180) — tek ayar turu; dört satır hedefe yakın, 5. seviye Normal zor ⚠, 9. seviye Kolay kolay ⚠

Akın koşusunu bitirme oranı: 4 kişilik `a2-klasik` partisi, satır başına 50 koşu (tohum 1–50), iki taraf da yapay zekâ. Hedef Kolay ≈%70, Normal ≈%45, Zor ≈%20.
Bir savaş 40 turda bitmezse koşu kayıp sayılır (oyunda böyle bir sınır yok). 50 koşuda standart hata yaklaşık ±7 puan.

| Seviye | Savaş | Zorluk | Hedef % | Önce | **Sonra (veride)** | Ort. kazanılan savaş | Ölüm / koşu | Boss'ta kayıp | Tur sınırı |
|---:|---:|---|---:|---:|---|---:|---:|---:|---:|
| 5 | 5 | Kolay | 70 | %70 | **%70** hedefte | 4,6 | 0,16 | 12 | 1 |
| 5 | 5 | Normal | 45 | %26 | **%26** ⚠ zor | 3,8 | 0,32 | 24 | 3 |
| 5 | 5 | Zor | 20 | %16 | **%20** hedefte | 3,2 | 0,36 | 16 | 3 |
| 9 | 5 | Kolay | 70 | %6 | **%90** ⚠ kolay | 4,8 | 0,18 | 1 | 1 |
| 9 | 5 | Normal | 45 | %0 | **%56** biraz kolay | 4,1 | 0,32 | 9 | 3 |
| 9 | 5 | Zor | 20 | %0 | **%26** yakın | 3,2 | 0,28 | 11 | 3 |
| 5 | 7 | Kolay | 70 | – | **%68** hedefte | 6,5 | 0,40 | 9 | 0 |
| 5 | 7 | Normal | 45 | – | **%36** biraz zor | 5,1 | 0,68 | 6 | 3 |
| 5 | 7 | Zor | 20 | – | **%6** ⚠ zor | 4,3 | 0,40 | 14 | 5 |

- **Ayar (yalnız düşman bütçesi, `data/akin.json`):** Normal 0,6 / 1,1 / 1,5 → 0,55 / 1,0 / 1,35; Zor 0,8 / 1,4 / 1,9 → 0,75 / 1,3 / 1,75 (ilk durak / boss'tan önceki durak / boss; Moderate bütçesinin katı). Kolay aynı.
  9. seviyede bütçe çarpanı 1,3 → 0,68: bölge üretecinin seviye çarpanı tek savaş içindi, zincirde fazla ağırdı. 7 savaşlık koşuda çarpan 0,9.
- **Öneri (uygulanmadı, ayar hakkı bitti):** 5. seviye Normal'de boss'a gelenlerin çoğu orada düştü (24 kayıp, 13 bitiren): boss katı 1,35 → 1,2. 9. seviye çarpanı 0,68 → 0,75.
- **Ölçülmeyen:** 5 ve 9 dışındaki seviyeler (arası doğrusal, 13 ve üstü tahmin), 9. seviyede 7 savaş, 4'ten az ya da çok üye. Simülasyonda binici, yoldaş ve oyuncu kararı yok.
- Tur sınırına takılan savaşların çoğunda yenilenen Troll ya da Oni vardı.
- Komut: `npm run sim:akin -- 50` ve `npm run sim:akin -- 50 --seviye 5 --uzunluk 7`.

## Not: MALEK-KADEME-AYAR (2026-12-24, kural sürümü 181) — dinlenmesiz zincirde 4. kademe hedefte, 5. ve 6. hedefin altında ⚠

Yalnız `data/boss-kademe.json` `malek-dinlenmesiz`: efsanevi hasar çarpanı 4. kademede 0,1 → 1, 5. kademede 0,1 → 0,3. Parti `boss-hedef-buyulu`, Çöl gündüz, Normal, 100 zincir. Ayrıntı `KARA-MALEK-KAGIT.md` bölüm 4.

| Birikimli % | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef | 90 | 80 | 70 | 50 | 40 | 30 |
| Önce (176) | 100 | 100 | 98 | 89 | 71 | 53 |
| Şimdi (181) | 100 | 100 | 98 | **50** | **30** ⚠ | **22** ⚠ |

- **Tutmayan:** 5. kademe hedefin 10, 6. kademe 8 puan altında. 5'e varan 50 partinin 30'u kazandı (%60; gereken %80, denemede %75 görünüyordu). 6. kademenin açığı 5'ten geliyor. Tek ayar turu istendiği için yeniden ayarlanmadı.
- **Kara Malek:** 108 savaşta **%24** (önce %17; hedef 20, kabul 15–25). Ayarı aynı; Kara'ya daha çok dört kişilik parti varıyor. Altıyı geçen yalnız 22 parti olduğu için bu sayı daha belirsiz.
- 1–3. kademe değişmedi.

## Not: CUGGUL-KAYIT (2026-12-24, kural sürümü 181) — yetişkin ve ulu Cugguller 100'er savaş, ayar yapılmadı

Parti galibiyeti, tohum 1–100, 5 ft ızgara. Yetişkin: 3 Cuggul, `standart` 5. seviye. Ulu: tek Cuggul, `boss-hedef` 10. seviye. Komut: `npx vite-node src/sim/yeniDengeRun.ts -- 100 --zorluk normal --id cuggul-forest-2`.

| Kabile | Harita | Yetişkin (CR 4) ×3 | tur | Ulu (CR 15) ×1 | tur |
|---|---|---:|---:|---:|---:|
| Orman | `orman` | 100 | 3,0 | 92 | 3,3 |
| Çayır | `orman-yolu-pusu` | 100 | 3,1 | 100 | 3,4 |
| Buz | `k29-buzul-kamp` | 100 | 3,7 | 100 | 3,8 |
| Lav | `derin-lav` | 91 | 4,5 | 84 | 4,2 |
| Kaya | `k29-dag-karakol` | 98 | 6,8 | 93 | 5,7 |
| Kök (bölgesini savunur) | `derin-mantar` | 100 | 4,0 | 100 | 4,1 |
| Kum | `col` | 100 | 3,0 | 96 | 3,0 |
| Bataklık | `k29-batak-kamp` | 100 | 3,4 | 100 | 3,3 |
| Nur | `k34-beyaz-sehir-dis-kapi` | 96 | 4,2 | **12** ⚠ | 4,6 |

- **Neden kolay:** Cuggul ilk vuruşu partiye bırakır. Sayılar CR eğrisinde; kolaylık davranıştan geliyor, ayar yapılmadı (kullanıcı kararı).
- **Ulu Nur'un %12'si haritadan:** Beyaz Şehir Kapısı'nda öteki Ulular da düşük (30'ar savaş: Kum %17, Orman %30). Nur aynı partiye karşı Çöl'de %97.
- **Kök:** 15 ft'lik bölgesini yerinden savunur, kovalamaz (kullanıcı kararı). Öteki kabileler gibi kaçarken yetişkin %88'di; yerinde beklerken %100. Ulu değişmedi.
- **⚠ Açık konu, Mezar Labirenti'nde parti bekleyen düşmana yetişemiyor:** üç yetişkin Kök'e karşı 100 savaşın 100'ü tur sınırında bitti (`derin-mezar`). İzlenen savaşta (tek Ulu Kök, tohum 1) partinin yapay zekâsı turlarca aynı iki yer arasında gidip geldi: eşit görünen iki yol arasında her tur karar değiştiriyor. Cuggul kuralından değil; yerinden kıpırdamayan her düşmanda çıkabilir. Kök bu yüzden Mantar Mağarası'nda ölçüldü. Şimdi düzeltilmedi (kullanıcı kararı).
- Ölçüm 177–180 kuralları birleşmeden yapıldı; üç Ulu (Orman, Lav, Nur) 177 birleşince 100'er savaşla yinelendi, sonuç aynı.

## Not: ATALET-AYAR (2026-12-24, yalnız can eki) — Atalet %10 hedefte

Buz duvarı düzelince (178) kadro hâlâ kolaydı (%24). Yalnız bossun can eki değişti, seviye ve refakatçiler aynı. İki deneme hakkının ikisi de kullanıldı.
100 savaş (tohum 1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul, kural sürümü 178. Bitmeyen savaş kayıp sayılır.

| Can eki / sv | Hedef % | Parti kazandı | Bitmeyen | Ort. tur | Partinin düştüğü tur | Bossun düştüğü savaş | Boss payı | Refakatçi payları |
|---|---|---|---:|---:|---|---:|---|---|
| −165 / 11 (önceki) | 5–15 | %24 ⚠ | 1 | 15,1 | 14. (4–30) | 26 | %37 | Balor %33, Ice Devil %20, Oni %6, Werebear %3 |
| −100 / 11 (1. deneme) | 5–15 | %18 ⚠ | 2 | 15,0 | 14. (4–30) | 19 | %42 | Balor %31, Ice Devil %18, Oni %6, Werebear %3 |
| **−25 / 11 (2. deneme, veride)** | 5–15 | **%10** hedefte | 3 | 15,4 | 14. (4–30) | 11 | %44 | Balor %30, Ice Devil %17, Oni %6, Werebear %3 |

- 179'da (yoldaş kuralları) 30 savaş tekrarlandı (tohum 1–10, 41–50, 81–90): 178 ile birebir aynı.
- Üç bitmeyen savaşta da 1–2 parti üyesi, Atalet, Ice Devil ve ikisinde Oni ayakta kaldı; nedeni izlenmedi.
- Kolay satırı ve karar süresi yeniden ölçülmedi. Süre sınırı aşımı (174: ortalama 385 ms) ayrı iş.
- Komut: `npm run sim:boss -- 100 --boss mahser-atalet --zorluk normal --parti k18-fighter --katki` (10'ar savaşlık parçalarla, `--ilk-tohum`).

## Not: HARIS-ESYA (2026-12-24, kural sürümü 180) — Haris dört eşyayla, can eki −200: %8 hedefte; karar süresi ortalamada sınırı aşıyor ⚠

Haris'e Gambler's Edge Ring, Shadowstep Cloak, Helm of Teleportation ve Stone of Good Luck takıldı (dördü de etkin: Use Magic Device). −130 canla hedefin altına düştü, can eki kullanıcının verdiği sınıra (−200) indi.

100 savaş (tohum 1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul gündüz. Komut: `npm run sim:boss -- 5 --boss mahser-haris --zorluk normal --parti k18-fighter --katki --ilk-tohum N`.

| Haris | Can (eki) | Hedef % | Parti kazandı | Bitmeyen | Ort. tur | Partinin düştüğü tur | Boss payı | Refakatçi payları |
|---|---|---|---|---:|---:|---|---|---|
| eşyasız (174) | 207 (−130) | 5–15 | %12 | 1 | 9,9 | 8. (4–26) | %49 | Balor %30, Horned Devil %15, Glabrezu %5, Griffon %2 |
| dört eşya (180) | 207 (−130) | 5–15 | %3 ⚠ | 0 | 8,7 | 7. (4–22) | %55 | Balor %27, Horned Devil %12, Glabrezu %4, Griffon %2 |
| dört eşya (**180**) | 137 (**−200**) | 5–15 | **%8** hedefte | 0 | 8,4 | 7. (4–21) | %53 | Balor %28, Horned Devil %12, Glabrezu %4, Griffon %2 |

Eşya kullanımı (−200, 100 savaş):

| Eşya | İş | Savaş | Kez |
|---|---|---:|---:|
| Gambler's Edge Ring | saldırı zarında avantaj | 100 | 535 |
| Shadowstep Cloak | Ölüm Perdesi (öldürünce görünmez) | 98 | 367 |
| Shadowstep Cloak | Gölge Adımı (loştan loşa ışınlanma) | 0 | 0 |
| Helm of Teleportation | Misty Step | 12 | 12 |
| Stone of Good Luck | kurtarmaya +1 | 48 | 118 (49'unda sonucu başarıya çevirdi) |
| Use Magic Device | 1d6 = 6, yük harcanmadı | 3 | 3 |

- **Gölge Adımı gündüz haritasında çalışmaz:** Açık Buzul gündüz baştan sona parlak ışık. Aynı kadro gece varyantında 15 savaş: 3 savaşta 3 kez, üçünde de ışınladı ve sonraki saldırıya avantaj verdi (parti 0/15; yalnız kullanım denemesi).
- **Miğfer seyrek:** yapay zekâ yürüyerek ya da uçarak iyi vuruş yerine varabiliyorsa yük harcamaz; yalnız kıstırılınca, ağır yaralıyken ya da yürüyüş yetmeyince ışınlanır.
- **Karar süresi** (bossun kararları, telefon tahmini, 4 savaş, boş makine; sınır 250 / 1500): ortalama 214 → **331** ⚠, en uzun soğuk 957 → 1244, ısınmış 642 → 1109. Artışın bir kısmı yeni yer kararı; bir kısmı Steady Aim'le yerinde durmayı bırakması (yerinde durulan turda aranacak yer yoktu).
- "Tek başına" ölçümü yinelenmedi.

## Not: KONS-YENIDEN + ITME-DUVAR (2026-12-24, kural sürümü 178) — Atalet'te kilitlenme bitti, galibiyet hâlâ hedefin üstünde ⚠

Aynı konsantrasyon büyüsü yeniden yapılınca eskisinin alanı kalkıyor; Shove aradaki duvarı denetliyor. Ayar yapılmadı.

100 savaş (tohum 1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul. 177 aynı tohumlarla, aynı kodda `--kural-surumu 177`. Bitmeyen savaş kayıp sayılır.
Komut: `npm run sim:boss -- 100 --boss mahser-atalet --zorluk normal --parti k18-fighter --katki` (20'şer savaşlık parçalarla, `--ilk-tohum`).

| Boss | Sürüm | Hedef % | Parti kazandı | Bitmeyen | Ort. tur | Partinin düştüğü tur | Boss payı | Refakatçi payları |
|---|---|---|---|---:|---:|---|---|---|
| Atalet (−165 / 11) | 177 | 5–15 | %23 ⚠ | 14 | 17,1 | 13. (4–26) | %37 | Balor %33, Ice Devil %22, Oni %6, Werebear %2 |
| Atalet (−165 / 11) | **178** | 5–15 | **%24** ⚠ | **1** | 15,1 | 14. (4–30) | %37 | Balor %33, Ice Devil %20, Oni %6, Werebear %3 |
| Fettan (−125 / 16) | 177 | 5–15 | %12 hedefte | 2 | 15,8 | 15. (7–28) | %54 | Balor %31, Erinyes %12, Chain Devil %3 |
| Fettan (−125 / 16) | **178** | 5–15 | **%12** hedefte | 2 | 15,8 | 15. (7–28) | %54 | Balor %31, Erinyes %12, Chain Devil %3 |

- **Atalet:** üst üste biriken buz duvarları bitmeyen savaşların nedeniymiş: 14'ten 1'e indi. Kazanma oranını açıklamıyor (%23 → %24, 100 savaşta oynama payı içinde); hedefe inmesi için ayar gerekir. Ayar yapılmadı.
- **Fettan:** 100 savaşın çıktısı 177 ile aynı (galibiyet, hasar dökümü, düşülen turlar); ayarı geçerli.
- Kalan bitmeyen savaşlar: Atalet'te 1 parti üyesi, Atalet, Ice Devil ve Oni ayakta; Fettan'ın ikisinde yalnız Fettan ve 1–2 parti üyesi ayakta.
- Sıradan savaş (Çöl, Kale, Mağara, Orman; 5 ft ve 3 ft, birer tohum): 178 = 177 (`src/sim/s178Regresyon.test.ts`).

## Not: SANCTUARY-HASARLI + OZGUR-UYE (2026-12-23, kural sürümü 177) — sonuçlar aynı

SRD Sanctuary hasarsız büyüyü artık durdurmuyor; ayakta ve özgür üyesi kalmayan taraf hemen yeniliyor (175'in ek kurtarması kalktı).

| | önce | 177 |
|---|---:|---:|
| Sıradan savaş, 4 senaryo (Çöl ve Orman 3 ft ile), 60 savaş | 175 | 60/60 birebir aynı |
| Fettan kadrosu (30 savaş): bitmeyen | 0 (175) | 0 |
| Fettan kadrosu: parti kazandı | 10 (%33, 175) | 10 (%33), 30 savaşın 30'unda özet aynı |
| Mora (`sim:boss -- --boss mora`, Normal, 20. seviye, tohum 1–30): parti kazandı | 17 (%57, 174) | 17 (%57) |
| Mora: ortalama tur | 10,3 (174), 11,8 (175) | 10,3 |

## Not: YZ-DUVAR-ZAMAN (2026-12-24, kural sürümü 176) — Kara %17 hedefte, 4–6. kademe hedefin üstünde ⚠, karar süresi sınırı aşıyor ⚠

Yalnız boss profilli kâğıt düşmanın yapay zekâsı: panelli duvarı partiyi bölecek yere kurar, Time Stop'u hazırlığa harcar. Parti `boss-hedef-buyulu`, Çöl gündüz, Normal. Ayrıntı `KARA-MALEK-KAGIT.md`.

| Dinlenmesiz zincir (100 zincir), birikimli % | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef | 90 | 80 | 70 | 50 | 40 | 30 |
| Ölçülen | 100 | 100 | 98 | 89 ⚠ | 71 ⚠ | 53 ⚠ |

- **Can eki ayar turu:** 4. kademe 1 → 240, 5. kademe 1 → 200, 6. kademe 1 kaldı. Can eki bu hedeflere yetmiyor: Altın'ın oranı 480'e kadar değişmedi, Ak'ınki 200'den sonra doydu. Mor'un kayıpları tur sınırı (18 kaybın 16'sı), can eki yalnız savaşı uzatıyor.
- **Kara Malek:** altıyı geçip bir uzun dinlenen partiye karşı 108 savaşta **%17** (hedef 20, kabul 15–25; can eki 300). Taze partiye karşı %29 (yalnız bilgi).
- **Ak:** 100 savaşta %88, bitmeyen yok (172'de %87).
- **Mahşer'e etkisi yok:** Mahşer kâğıtlarının hiçbirinde panelli duvar ya da Time Stop yok. 16 kadroda 32 savaşın 684 boss kararı 175 ile aynı. 30'ar savaş (`k18-fighter`): Mutedil 174 ve 176 %50, savaşlar birebir aynı. Atalet ikisinde de %17; bitmeyen 4 → 3 farkı 175'ten (TARAF-KILIDI), 1037 boss kararı 175 ile 176 arasında aynı.
- **Karar süresi** (boş makine, 3–4 savaş; telefon tahmini = ×4, ortalama / en uzun ms; sınır 250 / 1500; kararlar aynı, savaş imzalarıyla):

| Hâl | Önce | Sonra |
|---|---:|---:|
| Kızıl | 3242 / 30141 | 1040 / 14243 ⚠ |
| Ak | 3993 / 33034 | 594 / 3727 ⚠ |
| Altın | 1138 / 8639 | 385 / 3816 ⚠ |
| Kara | – | 145 / 2112 ⚠ |
| Mor | – | 134 / 1243 |
| Yeşim | – | 98 / 1594 ⚠ |
| Azurit | – | 89 / 1184 |

  "Önce" bu görevin hızlandırma öncesi kodu. Kalan sürenin çoğu, büyücünün yürüyebileceği her altıgende bütün büyüleri motorla denemesi. Kararı değiştirmeden büyük kazanç kalmadı.

## Not: YZ-HIZ (2026-12-24, kural sürümü 176 aynı) — yedi Mahşer bossu sınırda, Kızıl ve Ak hâlâ üstünde ⚠

Yalnız yapay zekânın karar süresi; kararlar birebir aynı, kazanma oranları değişmedi. Sınır: telefon tahmini (ölçüm × 4) ortalama 250, en uzun 1500 ms. Gerçek telefonda ölçülmedi.
Eski ve yeni kod aynı makinede art arda koşuldu (boş makine; Mahşer 4, Malek 3 savaş). Her hücre ortalama / en uzun, bossun kendi kararları. Yeni kodda ortalama iki ya da üç tekrarın ortası, en uzun tekrarların en kötüsü.

| Boss | Önce | Sonra | Sonra, ısıtmalı | Derlenmiş paket, ısıtmalı |
|---|---:|---:|---:|---:|
| Kızıl | 1861 / 25971 | 744 / 5477 | 741 / 4832 | 522 / 3210 ⚠ |
| Ak | 737 / 3899 | 520 / 2825 | 517 / 2323 | 331 / 1844 ⚠ |
| Altın | 463 / 3799 | 272 / 2454 | 251 / 1878 | 185 / 1849 ⚠ |
| Kara | 158 / 1930 | 122 / 2054 | 120 / 1684 | 76 / 1056 |
| Cebin | 390 / 1360 | 201 / 1144 | 209 / 793 | 153 / 708 |
| Atalet | 284 / 1250 | 221 / 1485 | 224 / 1149 | 138 / 609 |
| Armağan | 263 / 2074 | 191 / 1646 | 195 / 1466 | 142 / 1225 |
| Mahir | 196 / 1479 | 138 / 841 | 144 / 863 | 98 / 618 |
| Haris | 244 / 1535 | 173 / 1431 | 162 / 863 | 117 / 597 |
| Candan | 194 / 1148 | 159 / 809 | 156 / 629 | 113 / 628 |
| Hodbin | 218 / 1397 | 160 / 1003 | 167 / 957 | 119 / 755 |

- **Isıtmalı:** savaş ekranı açılınca karar kodu boş anlarda çalıştırılır (`src/ui/yzIsitma.ts`; ölçümde `--isit`). Oyuncunun gördüğü budur; soğuk başlangıç bu sütunda.
- **İlk üç sütun** resmi araç (`vite-node`), aşağıdaki tabloyla aynı yöntem. Uygulama derlenmiş pakettir; aynı kararlar pakette ≈%25–40 kısa sürüyor.
- **Makine hızı oynuyor:** eski kod da bugün aşağıdaki tablodakinden kısa çıktı (Cebin 390, tabloda 431; Atalet 284, tabloda 385). Atalet'te kazanç %21; en yavaş makinede ortalaması yine sınırı aşabilir.
- **Refakatçi ve parti dahil bütün savaşın en uzun kararı** (önce → ısıtmalı, parantezde paket): Haris 17036 → 3282 (1927 ⚠), Cebin 12856 → 1938 (1438), Candan 10518 → 968 (816), Atalet 8746 → 2641 (1582 ⚠), Armağan 5153 → 2237 (1225), Mahir 3243 → 2404 (1668 ⚠), Hodbin 1410 → 980 (794). Kalanlar savaş başındaki Balor, Horned Devil ve Mira kararları; aynı karar ısınınca sınırın altında.
- **Birleştirmeden önce, kural sürümü 180'de yeniden** (boş makine; derlenmiş paket, ısıtmalı; ortalama / en uzun): Kızıl 548 / 3409 ⚠, Ak 361 / 2164 ⚠, Altın 196 / 1687 ⚠, Kara 85 / 1213, Cebin 152 / 676, Atalet 240 / 879 (yeni can ayarıyla), Armağan 131 / 1141, Mahir 92 / 489, Haris 163 / 522, Candan 109 / 488, Hodbin 111 / 606. Bütün savaşın en uzunu: Atalet 3069 ⚠, Haris 2304 ⚠, Mahir 1533 ⚠, ötekiler sınırda.
- **Haris, dört eşyasıyla (180), resmi araç:** önce 283 / 993, sonra 250 / 1193, ısıtmalı 219 / 719. Savaşın en uzun kararı 13671 → 3199.
- **Kararların aynılığı (181'de):** 11 boss ve 3 senaryonun savaş imzası ana dalla aynı; 353 savaşta (12 sınıf partisi, 3–20. seviye; 90'ı Cuggul'lu) 46.666 karar kısayollu ve kısayolsuz aynı; 5563 kaydedilmiş karar 180'de aynıydı. İlk geniş denetim aday budamada üç açık buldu (ikisi kararı değiştiriyordu), düzeltildi: `DECISIONS.md` YZ-HIZ.
- **Kızıl ve Ak neden inmiyor:** her aday büyü en az bir kez motorla denenmek zorunda ve bir deneme ≈3 ms (öteki bosslarda 1–2 ms). Kalan süre tek bir yere toplanmıyor. Seçenekler `DECISIONS.md` YZ-HIZ.

## MAHSER-YOL-A doğrulama turu: 16 kadro, tek tablo (2026-12-24; kural sürümü 174)

100 savaş (tohum 1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul. Önceki Mahşer tablolarının (170, 173) yerine geçer. Bitmeyen savaş kayıp sayılır.
"sv" bossun kendi sınıf seviyesidir. "Tek başına": 50 savaş, iblisler 170'te, melekler 173'te; bu turda ayarı değişen Fettan, Atalet, Duru, Rafet ve Armağan'da eski ayarla. Partinin düştüğü tur: ortanca (en erken–en geç).
Süre: bossun kararları, telefon tahmini (ms), 4 savaş, başka ölçüm koşmazken; sınır ortalama 250, en uzun 1500. **Soğuk** savaş sırasındaki ilk hesap, **ısınmış** en yavaş üç kararın hemen ardından yinelenmesi (önbellek ve derleme hazır).

| Boss | Can eki / sv | Hedef % | Parti kazandı | Tek başına | Bitmeyen | Partinin düştüğü tur | Boss payı | Refakatçi payları | Süre ort. | En uzun, soğuk | En uzun, ısınmış |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hodbin | +150 / 20 | 5–15 | **%4** kabul (%4) | = | 0 | 9. (6–24) | %100 | – | 252 ⚠ | 1254 | 1018 |
| Haris (eşyasız; 180'de dört eşya, −200, %8: HARIS-ESYA notu) | −130 / 20 | 5–15 | **%12** hedefte | %88 | 1 | 8. (4–26) | %49 | Balor %30, Horned Devil %15, Glabrezu %5, Griffon %2 | 257 ⚠ | 1177 | 856 |
| Hasid | −150 / 18 | 5–15 | **%12** hedefte | %84 | 0 | 7. (5–16) | %41 | Balor %38, Spirit Naga %10, Rakshasa %9, Swarm of Venomous Snakes %1 | 233 | 1293 | 964 |
| Gazab | −200 / 12 | 5–15 | **%10** hedefte | %100 | 0 | 7. (4–15) | %44 | Balor %34, Horned Devil %13, Vrock %7, Minotaur of Baphomet %2 | 129 | 825 | 607 |
| Semiz | −200 / 11 | 5–15 | **%5** hedefte | %100 | 0 | 6. (3–13) | %45 | Balor %31, Nalfeshnee %17, Hezrou %6, Wereboar %1 | 117 | 992 | 468 |
| Fettan | −125 / 16 | 5–15 | **%12** hedefte | %66 | 2 | 15. (7–28) | %54 | Balor %31, Erinyes %12, Chain Devil %3 | 188 | 1372 | 1210 |
| Cebin | −200 / 11 | 5–15 | **%6** hedefte | %100 | 0 | 5. (3–14) | %49 | Balor %32, Bone Devil %10, Bulette %6, Barbed Devil %2 | 431 ⚠ | 1487 | 849 |
| Atalet | −165 / 11 | 5–15 | **%23** ⚠ ayar bekliyor, neden: üst üste biriken buz duvarları | %100 | 17 | 14. (4–26) | %37 | Balor %33, Ice Devil %22, Oni %6, Werebear %2 | 385 ⚠ | 1991 ⚠ | 1621 ⚠ |
| Yavuz | +20 / 16 | 3–8 | **%3** hedefte | %26 | 0 | 4. (3–9) | %82 | Sphinx of Valor %9, Sphinx of Lore %7, Couatl %1 | 221 | 1049 | 878 |
| Duru | −115 / 16 | 35–50 | **%33** ⚠ 2 puan altta, ayar hakkı bitti | %100 | 0 | 5. (4–19) | %56 | Planetar %36, Guardian Naga %6, Unicorn %1 | 130 | 517 | 464 |
| Rafet | −200 / 11 | 35–50 | **%43** hedefte | %94 | 0 | 9. (5–21) | %66 | Deva %16, Sphinx of Lore %13, Unicorn %1 | 106 | 749 | 705 |
| Mahir | −200 / 17 | 35–50 | **%36** hedefte | %98 | 0 | 7. (5–17) | %65 | Deva %16, Sphinx of Valor %16, Couatl %2 | 237 | 1902 ⚠ | 1566 ⚠ |
| Candan | −110 / 20 | 35–50 | **%42** hedefte | %100 | 0 | 6. (3–15) | %42 | Planetar %42, Deva %14, Couatl %2 | 253 ⚠ | 1089 | 1067 |
| Mutedil | taban / 20 | 35–50 | **%48** hedefte | %100 | 3 | 8. (5–27) | %24 | Planetar %53, Sphinx of Lore %17, Couatl %2 | 84 | 872 | 837 |
| Yalın | −50 / 14 | 35–50 | **%49** hedefte | %100 | 1 | 8. (4–26) | %43 | Deva %27, Sphinx of Lore %22, Unicorn %3 | 64 | 839 | 838 |
| Armağan | −165 / 12 | 35–50 | **%41** hedefte | %100 | 0 | 6. (5–22) | %49 | Deva %24, Sphinx of Lore %21, Unicorn %4 | 272 ⚠ | 2137 ⚠ | 1559 ⚠ |

- **Sıralama:** en zor melek Yavuz (%3), hedeflendiği gibi. Hodbin'in %4'ü kullanıcının kabulü.
- **Fettan:** Sanctuary düzeltmesinden sonra −200 canla %33'tü; −125 ile %12.
- **Rafet:** taban saldırılarının sabit hasarı −14 (isabet ortalaması 58 → 44, menzil aynı), tek efsanevi hak ve yalnız Radiant Teleport. −150 canla %26, son dokunuşla (−200) %43.
- **Duru ve Armağan:** tek dokunuş. Duru −100 → −115 (150 savaşta %31 → 100 savaşta %33), Armağan −180 → −165 (%52 → %41).
- **Atalet, ayar bekliyor:** −165 can işe yaramadı. Bitmeyen beş savaş (tohum 59, 65, 81, 83, 87) turu turuna izlendi; beşinde de en az iki Wall of Ice birden ayaktaydı.
  - Ana neden: Ice Devil duvarı yeniden kurunca eskisi kalkmıyor. Konsantrasyon yalnız büyünün adıyla denetleniyor (`reduce.ts` `pruneZones`), aynı büyü yeniden yapılınca ad değişmiyor. Tohum 59'da 12. turda dört duvar vardı.
  - İkincil: itme aradaki duvarı denetlemiyor (`forced.ts` `executeShove`); saldırı bulamayan yaratık hasarsız itmeyi yineliyor ya da turu boş geçiriyor. İtişen çiftlerin arasında panel olduğu tek tek denetlenmedi.
  - Bu turda düzeltilmedi; duvar düzelince Atalet yeniden ölçülecek.
- **175 (TARAF-KILIDI) kontrolü, aynı 100 tohum:** Atalet %23, bitmeyen 17 → 14 (taraf değiştirmeden kilitlenen üç savaş artık bitiyor); Fettan %12, bitmeyen 2, aynı.

**En yavaş üç kararda süreyi alan adaylar** (yalnız sınırı aşanlar; önizleme süresine göre): Cebin: Hellfire, silah saldırısı. Atalet: Multiattack, silah saldırısı, Disintegrate. Armağan: Circle of Death, silah saldırısı (seçilen üçünde de Hypnotic Pattern). Mahir: Guiding Bolt, silah saldırısı, Harm. Haris ve Hodbin: Hellfire, silah saldırısı. Candan: Sunburst, silah saldırısı, Fire Storm.
Armağan'da ısınmış sürenin yalnız dörtte biri aday puanlaması; kalanının hangi adımda geçtiği ölçülmedi. Haris, Candan ve Hodbin ortalamayı 2–7 ms aşıyor, 4 savaşta ölçüm oynaması olabilir. Optimizasyon ayrı iş. Araç: `npx vite-node src/sim/tabanOlcumRun.ts -- 4 --satir mahser-<ad> --yavas 3`.

## Not: TARAF-KILIDI (2026-12-23, kural sürümü 175) — sonuçlar aynı, Mora savaşı biraz uzuyor

Bir tarafın özgür üyesi kalmayınca yönetilen üyesi her tur sonunda yeniden kurtarma atar.

| | 174 | 175 |
|---|---:|---:|
| Sıradan savaş, 4 senaryo (Çöl ve Orman 3 ft ile), 60 savaş | – | 60/60 birebir aynı |
| Fettan kadrosu (30 savaş): bitmeyen | 0 | 0 |
| Fettan kadrosu: parti kazandı | 10 (%33) | 10 (%33), 30 savaşın 30'u aynı |
| Mora (`sim:boss -- --boss mora`, Normal, 20. seviye, tohum 1–30): parti kazandı | 17 (%57) | 17 (%57) |
| Mora: ortalama tur | 10,3 | 11,8 |

- Fettan'ın 30 savaşında kilit durumu hiç oluşmadı; kural orada sonucu değiştirmiyor.
- Mora partinin son özgür üyesine atlayınca artık hemen kazanmıyor; kazanma sayısı 30 savaşta değişmedi.
- Kilit sahnesi (son düşman Charm Person altında, iki tarafı yapay zekâ oynar): 174'te 20 turda çözülmüyor, 175'te çözülüyor (`src/battle/tarafKilidi.test.ts`).

## Not: SANCTUARY-MENZIL (2026-12-23, kural sürümü 174) — sıradan savaş aynı, Fettan kadrosu kolaylaştı ⚠

Geçersiz saldırı artık korumaya ulaşmadan reddediliyor; yapay zekâ menzil dışı yakın dövüş saldırısını seçip turunu boşa harcamıyor. Koruma ayrıca saldırı zarı atan ya da hedefli hasarlı büyü yapan her yolda soruluyor (fırsat saldırısı, efsanevi eylem, tepki…).

**Fettan kadrosu** (`mahser-fettan`, 20. seviye `k18-fighter`, Açık Buzul, tohum 1–30, tur sınırı 30; PR 221'in birleşen kadrosuyla):

| | 173 | 174, yalnız geçerlilik | 174, son hâl |
|---|---:|---:|---:|
| Bitmeyen savaş | 1/30 (tohum 7) | 0/30 | 0/30 |
| Parti kazandı | 1/30 (%3) | 10/30 (%33) | **10/30 (%33)** ⚠ hedef %5–15 |
| Motorun reddettiği hamle (boş tur) | 58 | 0 | 0 |
| Atılan koruma kurtarması | 597 | 543 | 588 |
| Korumaya takılıp boşa giden saldırı | 120 | 78 | 97 |
| Ortalama tur | 15,9 | 14,3 | 14,8 |

- 173'te kazanılan tek savaş (tohum 23) 174'te de kazanılıyor; dokuz savaş daha partiye döndü. Kadro, partinin olduğundan zayıf oynadığı hâle göre ayarlanmış; ayar yapılmadı.
- Yeni koruma yolları kazananı değiştirmedi: kazanılan tohumlar aynı (1, 5, 6, 7, 10, 14, 23, 25, 28, 30).

**Sıradan savaş, 174 ↔ 173** (standart parti, 5. seviye, 10 tohum; olay imzası): Çöl, Orman (5 ft ve 3 ft), Kale, Mağara (iki ızgarada aynı): 60 savaşın 60'ı birebir aynı.

## MAHSER-YOL-A: yedi melek kadrosu ve Yavuz (2026-12-23; kural sürümü 173)

100 savaş (tohum 1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul. Hedef: melek %35–50, Yavuz ≈%5 (kabul %3–8, en zor melek). "Tek başına" 50 savaş. Bitmeyen savaş kayıp sayılır.
"sv" bossun kendi sınıf seviyesidir. Partinin düştüğü tur: ortanca (en erken–en geç). Süre: bossun kararları, telefon tahmini (ort. / en uzun ms; sınır 250 / 1500), başka ölçüm koşmazken, 4 savaş; aynı koşulda Hodbin 259 / 1585 (PR3b'de 235 / 1425).

| Boss | Ayar | Parti kazandı | Tek başına | Bitmeyen | Partinin düştüğü tur | Bossun hasar payı | Refakatçilerin payı | Refakatçi ort. CR | Bossun düştüğü savaş | Karar süresi |
|---|---|---|---|---|---|---|---|---|---|---|
| Yavuz | +20 can, 16. sv | **%3** hedefte | %26 | 0 | 4. (3–9) | %82 | Sphinx of Valor %9, Sphinx of Lore %7, Couatl %1 | 10,7 | 3 | 295 / 1332 ⚠ |
| Duru | −100 can, 16. sv | **%30** ⚠ ayar bekliyor | %100 | 0 | 5. (4–20) | %56 | Planetar %36, Guardian Naga %6, Unicorn %1 | 10,3 | 37 | 211 / 982 |
| Rafet | −200 can, 11. sv, efsanevi hak 0 | **%31** ⚠ ayar bekliyor | %94 | 0 | 10. (5–25) | %80 | Deva %10, Sphinx of Lore %9, Unicorn %1 | 8,7 ⚠ | 31 | 151 / 721 |
| Mahir | −200 can, 17. sv | **%36** hedefte | %98 | 0 | 7. (5–17) | %65 | Deva %16, Sphinx of Valor %16, Couatl %2 | 10,3 | 37 | 257 / 1902 ⚠ |
| Candan | −110 can, 20. sv | **%42** hedefte | %100 | 0 | 6. (3–15) | %42 | Planetar %42, Deva %14, Couatl %2 | 10,0 | 51 | 276 / 1369 ⚠ |
| Mutedil | taban, 20. sv | **%48** hedefte | %100 | 3 | 8. (5–27) | %24 | Planetar %53, Sphinx of Lore %17, Couatl %2 | 10,3 | 49 | 110 / 1136 |
| Yalın | −50 can, 14. sv | **%49** hedefte | %100 | 1 | 8. (4–26) | %43 | Deva %27, Sphinx of Lore %22, Unicorn %3 | 8,7 ⚠ | 50 | 96 / 1199 |
| Armağan | −180 can, 12. sv | **%53** ⚠ ayar bekliyor | %100 | 0 | 6. (5–23) | %46 | Deva %25, Sphinx of Lore %23, Unicorn %5 | 8,7 ⚠ | 55 | 308 / 2420 ⚠ |

- **Sıralama:** en zor melek Yavuz (%3); hedeflendiği gibi. Tablo zordan kolaya sıralı.
- **Yavuz 20. seviyede tutmadı:** can eki 0 ve −100 ile 30'ar savaşta %0 (parti ortalama 2–3. turda düşüyor); ek turda 16. seviye.
- **Hafifletilen kadrolar (kullanıcı kararı):** Armağan'da Planetar → Deva, Yalın'da Planetar → Sphinx of Lore, Rafet'te Sphinx of Valor → Sphinx of Lore, Mahir'de Planetar → Deva (CR'si Sphinx of Valor'dan bir düşük ama hasarı üç kata yakın). ⚠: ortalama CR 10'un altında.
- **Rafet:** ayarın ucunda (can eki ve seviye en altta, efsanevi eylemler kapalı; efsanevi eylemi açıkken 30 savaşta %3). Hasarının %93'i menzilli Şefkat Eli vuruşundan (1527 isabet, isabet başına 59): Solar'ın uçan kılıcının yerine geçen, 120 ft'ten iki vuruş.
- **Duru:** −200 canla %73, −100 canla %30; ek tur hakkı kullanıldı.
- **Mahir:** hafif kadroyla 17. seviyede 30 savaşta %27, 16'da %97 (9. seviye büyüsü Mass Heal gidiyor). Ek tur (17. sv, tek efsanevi eylem Radiant Teleport) %77 çıktı; 17. seviyeye dönüldü, 100 savaşta %36.
- **Yalın'ın bitmeyen savaşları Sanctuary değil:** 20. seviyede bütün hasara direnç + yarı canın altında her tur iyileşme, kör edilen parti ve bossun Produce Flame'e dönmesi birlikte kilitliyordu. 14. seviyede ikisi de yok.
- **Armağan:** %53; iki yeni tur ve ek tur kullanıldı (son ayar 30 savaşta %47'ydi).
- **Bilgi:** 9. seviyede (kayıt sınırı 11) Armağan %53, Rafet %7 (30 savaş, 171, eski kadro).

## Not: YZ-DONUK-HAVA (2026-12-23, kural sürümü 173) — Ice Devil savaşları artık bitiyor

Parti (15. seviye) + 2 Ice Devil, tohum 1–20, tur sınırı 40. Komut: `npx vite-node src/sim/donukHavaRun.ts -- 20 col,kale --parti standart` (`--kural-surumu 172` öncesi). Boş tur: yaratığın hiçbir hamle yapmadığı tur.

| Parti, harita | Bitmeyen: önce (172) | yalnız motor düzeltmesi | sonra (173) | Boş tur: önce → sonra | Parti kazandı: önce → sonra |
|---|---:|---:|---:|---|---|
| standart, Çöl | 20/20 | 11/20 | 1/20 | %62,0 → %5,5 | 0 → 18 |
| standart, Kale | 19/20 | 15/20 | 1/20 | %71,4 → %4,2 | 1 → 19 |
| büyücü, Çöl | 3/20 | 1/20 | 0/20 | %36,5 → %2,6 | 17 → 20 |
| büyücü, Kale | 8/20 | 0/20 | 0/20 | %34,1 → %2,2 | 12 → 20 |

- Kalan iki savaş (Çöl 20, Kale 15): duvar kilidi değil. Kale 15'te Ice Devil duvarını yeniden kurdukça panel kırma uzuyor. Çöl 20'de son ayakta kalan Tavi ile bir Ice Devil birbirini karşılıklı itiyor (itme döngüsü, bu görevin konusu değil).
- **Sıradan savaş, 173 ↔ 171** (duvarsız; Çöl, Kale, Mağara, Orman × standart parti, 5. seviye × 10 tohum): olay imzası 40 savaşın 39'unda aynı; parti kazanma 29/40 ↔ 29/40, bitmeyen 0 ↔ 0. Ayrılan Orman tohum 8'de kazanan ve tur sayısı aynı.
  - Sayacın ilk hâli ıskalanan turu da sayıyordu; 2 savaş ayrılıyor, kilit kırıcı 6 savaşta devreye giriyordu. Daraltıldı: düşmana saldırı zarı atılan ya da kurtarma attırılan tur sayacı siler. Şimdi kilit kırıcı 2 savaşta (Çöl 8, Orman 8), `olumculYol` hiçbirinde devreye girmiyor.
  - Bu iki savaşta neden ıskalama değil: yaratık iki turunu iyileştirmeyle ya da yakalamadan kurtulmaya çalışarak geçirmiş.
  - 5 ft ızgarada (Çöl, Orman) 20 savaşın 20'si aynı; `olumculYol` 1 savaşta (Orman 7) devreye girdi, sonuç aynı.
- **Karar süresi** (Kale, büyücü partisi, 3 savaş, 765 karar, 171 → 173, karar imzası aynı `a863899b`):

| | Bu makine (ms) | Telefon tahmini, ×4 (ms) | Sınır |
|---|---|---|---|
| Ortalama | 36,0 → 35,1 | 144 → 140 | ≤ 250, tutuyor |
| En uzun | 1503 → 1512 | 6010 → 6050 | ≤ 1500, tutmuyor; **bilinen, 171'de de aynı** |

  Sınırı 765 kararın 5'i aşıyor, iki sürümde de. En uzunu Vex'in 1. turdaki büyü kararı. Hızlandırma ayrı iş.
- Atalet kadrosu bu ölçümde yok; Mahşer oturumu birleşince yeniden ölçecek.

## Not: KARA-MALEK-2 (2026-12-23, ölçümler kural sürümü 169) — Kara %22, dinlenmesiz zincir 6. kademede hedefte

`boss-hedef-buyulu`, Çöl gündüz, Normal; tur sınırı Kara'da 40, zincirde 30. Ayrıntı `KARA-MALEK-KAGIT.md` bölüm 3, 4, 6. 170 (YZ-BAGISIKLIK) partinin oyununu değiştirir; bu sayılar 170'te yeniden ölçülmedi.

- **Kara Malek:** 100 savaşta %22 (hedef 14–26), 1 bitmeyen (önce 32). Yalnız veri: Yakan Söz efsanevi listede ilk sırada, can eki 300 → 100.
- **Dinlenmesiz zincir, 100 zincir** (`data/boss-kademe.json` `malek-dinlenmesiz`):

| Kademe | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Hedef (birikimli %) | 90 | 80 | 70 | 50 | 40 | 30 |
| Ölçülen | 99 | 99 | 91 | 81 | 51 | 30 |
| Fark (puan) | +9 | +19 | +21 | +31 | +11 | 0 |

- **Sapma, kullanıcı kabulü:** ilk dört kademe hedefin 9–31 puan üstünde kalır, ayar yapılmaz.
- **Zincirin sonunda Kara** (yalnız bilgi, altıyı geçen 30 parti): dinlenmeden 0/30; bir uzun dinlenmeyle 5/30 (geçenlerin %17'si, bütün zincirlerin %5'i).
- Kurulum yalnız ölçüm aracında; zincir oyuna bağlanırken uygulanacak.

## MAHSER-YOL-A PR3b: yedi iblis kadrosu ve Hodbin (2026-12-23; kural sürümü 170)

100 tohum (1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul; hedef parti kazanması %5–15. "Tek başına" 50 tohum. Bitmeyen savaş kayıp sayılır. Süre: bossun kararları,
telefon tahmini (ort. / en uzun ms; sınır 250 / 1500), boş makinede; bu makine ilk pilot ölçümündekinden ≈1,5 kat yavaş.

| Boss | Ayar | Parti kazandı | Boss tek başına | Bitmeyen | Ort. tur | Bossun hasar payı | Balor'un payı | Öbür refakatçiler | Bossun düştüğü savaş | Karar süresi |
|---|---|---|---|---|---|---|---|---|---|---|
| Hodbin | +150 can, 20. sv, turda 1 efsanevi vuruş | **%4** ⚠ hedefin altında | – | 0 | 10,6 | %100 | – | – | 4 | 235 / 1425 |
| Haris | −130 can, 20. sv | **%12** | %88 | 1 | 9,9 | %49 | %30 | Horned Devil %15, Glabrezu %5, Griffon %2 | 12 | 230 / 992 |
| Hasid | −150 can, 18. sv | **%12** | %84 | 0 | 7,7 | %41 | %38 | Spirit Naga %10, Rakshasa %9, Swarm of Venomous Snakes %1 | 12 | 210 / 1097 |
| Gazab | −200 can, 12. sv | **%10** | %100 | 0 | 7,4 | %44 | %34 | Horned Devil %13, Vrock %7, Minotaur of Baphomet %2 | 10 | 111 / 750 |
| Semiz | −200 can, 11. sv | **%5** | %100 | 0 | 6,4 | %45 | %31 | Nalfeshnee %17, Hezrou %6, Wereboar %1 | 5 | 112 / 1369 |
| Fettan | −200 can, 16. sv | **%8** | %66 | 5 | 17,1 | %55 | %30 | Erinyes %12, Chain Devil %3, Harpy %0 | 10 | 189 / 1243 |
| Cebin | −200 can, 11. sv, kabuk 8 | **%6** | %100 | 0 | 6,0 | %49 | %32 | Bone Devil %10, Bulette %6, Barbed Devil %2 | 6 | ≈315 / 1350 ⚠ |
| Atalet | −200 can, 11. sv | ölçüm geçici: donuk hava, 173'ten sonra yeniden ölçülecek | %100 | 16/30 | – | – | – | – | – | 377 / 2014 ⚠ |

- **Hodbin** %4 ile hedefin 1 puan altında kabul edildi (kullanıcı kararı).
- **Atalet:** 2. ayar turunda (30 tohum) 30 savaşın 16'sı bitmedi. Kırılan Wall of Ice panelinin yerindeki donuk hava motorda hâlâ duvar sayılıyor (`movement.ts` `solidWallAt`); düzeltme 173'te, ayrı işte. O zamana dek oran geçerli değil.
- **Cebin'in Elmas Kabuğu 10 → 8** (kullanıcı onayı): sıfırlanan isabet eşik 10'da %60 (225/378), 8'de %24 (93/383); 24'er savaş. Eşik 10'da kadro %9'du (100 tohum); can ve seviye değişmedi.
- **Fettan'ın bitmeyen savaşları: "Sanctuary menzil körlüğü"** (genel yapay zekâ hatası, düzeltilmedi). Taçlı Dokunulmazlık'ın koruma kurtarması menzil denetiminden önce atılır (`commands.ts` `sanctuaryCheck`); yapay zekânın kuru
  denemesinde korumaya takılan menzil dışı saldırı geçerli görünür, gerçek hamle reddedilir ve tur boşa gider (tohum 82: Sela 75 ft'ten Rapier seçiyor, Shortbow'u var). Parti olduğundan zayıf oynar.
- **Cebin'in süresi tahmindir:** kabuk 10'ken 266 / 1156 ölçüldü; kabuk 8 aynı koşulda (sırayla, ikişer kez) ortalamayı %18, en uzunu %15 uzattı. Doğrudan ölçüm 466–660 / 1556–2307 verdi, ama o sırada makine Hodbin'de de
  ≈1,4 kat daha yavaştı (235 → 326–344). 171'in etkisi yok (170'li ağaçta aynı). Atalet'in süresi de bu yavaş hâlde ve kilitli savaşlarda alındı.
- **Harpy** (Fettan'ın hayvanı) 100 savaşın 100'ünde düşüyor, hasar payı %0; değiştirilmedi (kullanıcı kararı).
- **Genel gözlem:** Charm Person partinin son ayaktaki üyesini taraf değiştirince savaş bitmiyor (Atalet'te 1/30): saldıracak kimse kalmıyor. Motor kuralı, dokunulmadı.

## Not: YZ-BAGISIKLIK (2026-12-22, kural sürümü 170) — boş saldırı bitti, Kara Malek kilidi AÇILMADI

Kara Malek (`malek-kara`), `boss-hedef-buyulu`, Çöl gündüz (3 ft), Normal, tohum 1–20, tur sınırı 40. Aynı veri, yalnız kural sürümü farklı.

| Ölçü | Önce (169) | Sonra (170) |
|---|---|---|
| Bitmeyen savaş | 4/20 (tohum 4, 5, 6, 10) | 6/20 (2, 5, 12, 14, 16, 19) |
| Parti kazandı | 4/20 | 6/20 |
| Partinin isabet edip 0 hasar veren saldırısı | 472 | 0 |
| Aynı turda bırakılan yere dönüş | 327 | 0 |

- 20 savaşta 4 ile 6 arasındaki fark ölçüm belirsizliğinin içinde; bitmeyen savaş azaldı denemez.
- **Kalan neden** (tohum 16'nın dökümü): Bor kılıç menzilindeyken bile vurmayıp itiyor. Kara'ya isabet eden vuruş ortalama 14 karşı hasar döndürüyor; yapay zekâ bunu kılıcın yaklaşık 11 beklenen hasarından ağır sayıyor.
- **Denendi, eklenmedi:** karşı hasar cezası beklenen hasarın yarısıyla sınırlandı. Tamamlanan 15 savaşta 3 bitmeyen, 3 parti galibiyeti (aynı 15 tohumda 170: 4 ve 5). Belirgin iyileşme yok.

## MAHSER-YOL-A pilot: Hodbin ve Yavuz (2026-12-22; kural sürümü 165)

100 tohum (1–100), Normal, 4 kişilik 20. seviye parti (`k18-fighter`), Açık Buzul (`k29-buzul-acik`). Komut:
`npm run sim:boss -- 100 --boss mahser-<ad> --zorluk normal --parti k18-fighter --katki`. Tur sınırına takılan savaş yok.

| Satır | Ayar öncesi | Şimdi | Hedef | Ort. tur |
|---|---:|---:|---|---:|
| Hodbin kadrosu (5 birim) | %82 | **%15** | %5–15 (üst sınırda) | 10,9 |
| Hodbin tek başına | %51 | %1 | – | 7,5 |
| Yavuz kadrosu (4 birim) | %2 | **%31** | %25–35 | 4,9 |
| Yavuz tek başına | %10 | %69 | – | 3,0 |

Ayarlar: Hodbin +100 HP ve turda 3 efsanevi Taç Kıran; Yavuz 16. seviye (tek başına bu ayar %19 verdi, 100 tohum) ve −50 HP
(30 tohumda −30: %27, −50: %33, −70: %33).

| Birim | Hasar payı | Ayakta kaldığı ort. tur | Düştüğü savaş |
|---|---:|---:|---:|
| Hodbin | %89,8 | 10,8 | 15 |
| Erinyes | %8,4 | 8,4 | 49 |
| Saber-Toothed Tiger | %0,8 | 2,9 | 90 |
| Lamia | %0,6 | 3,5 | 95 |
| Bearded Devil | %0,3 | 2,7 | 95 |
| Yavuz | %88,1 | 4,7 | 31 |
| Sphinx of Valor | %9,2 | 3,2 | 67 |
| Couatl | %1,3 | 3,1 | 63 |
| Sphinx of Wonder | %0,2 | 1,8 | 82 |

Kalan pay kaynağı ayrılamayan süregelen hasar. Gözlem: Hodbin refakatçileriyle, tek başına hâlinden zayıf (%15 ↔ %1); tur başına hasarı
106 ↔ 154. Kadroluyken Lay On Hands ve Abjure Foes'a daha çok hamle ayırıyor (ayar yapılmadı).

**169'da kontrol (30 tohum, birleştirme öncesi; yukarıdaki sayılar 165'in):** #206 büyük gövdelerin mesafesini değiştirdi. Hodbin kadrosu %3 (1/30; 166'da %10),
Yavuz kadrosu %23 (7/30; 166'da %30). İkisi de hedefin biraz altında; yeniden ayarlanmadı, PR3b iki kadroyu da değiştirip yeniden ayarlıyor.

## Not: KARA-MALEK-KAGIT (2026-12-22, kural sürümü değişmedi) — yedi kâğıt boss taze partiye göre ayarlı; zincir KARAR BEKLİYOR

`boss-hedef-buyulu` (4 kişi, 20. seviye, +1 silahlı), Çöl gündüz, Normal. Altı renkli hâl 40'ar, Kara Malek 100 savaş. Ayrıntı `KARA-MALEK-KAGIT.md`, kademe tablosu `data/boss-kademe.json`.

| Azurit | Kızıl | Yeşim | Altın | Ak | Mor | Kara (hedef %20) |
|---|---|---|---|---|---|---|
| 98 | 85 | 90 | 90 | 85 | 85 | 21 (32 savaş 40 turda bitmedi, kayıp sayıldı) |

- **Zincir karar bekliyor:** dinlenmesiz altı savaşın hedefi birikimli 90/80/70/50/40/30. Ayar düğmeleri en alttayken bile 24 zincirde 100/88/33/13/0/0. Neden: parti yapay zekâsı büyük slotlarını ilk üç savaşta bitiriyor.
- **Kara Malek kilidi:** bitmeyen 32 savaşta tek kişi ayakta; büyüsüz silahı bağışıklığa takılıyor, Kara'nın da slotu bitmiş oluyor. Düzeltilirse yeniden ölçülmeli.

## Not: MESAFE-GOVDE, üç boss yoklaması (2026-12-22, kural sürümü 164–166) — yalnız not, ayar yok

3 ft (v2) ızgarada gövdeden ölçüm ve çağrı yeri düzeltmelerinin (165, 166) üç çağırıcı bossa etkisi. Normal, 10 tohum; parti kazanması. 10 tohum kesin sonuç değil (bir savaş = 10 puan).
Hedef Normal %45–65. Komut: `npx vite-node src/sim/yeniDengeRun.ts -- 10 --id leech-mother --zorluk normal --kural-surumu 166`.

| Boss | Liste (parti) | 164 | 165 | 166 | Hedefe göre |
|---|---|---|---|---|---|
| Bone Keeper | ×2 + Ghoul ×3 (sv. 9) | %100 | %100 | %100 | çok kolay |
| Leech Mother | ×2 (sv. 8) | %0 | %40 | %20 | zor |
| Walking Grove | ×4 (sv. 9) | %0 | %0 | %0 | çok zor |

165'te üçü de çağırmaya başladı; Leech Mother eylemini çağırmaya harcadığı için 164'e göre kolaylaştı. 165 → 166 farkı (iki savaş) ölçüm belirsizliğinin içinde.
3 ft'te listeler zaten hedefin dışındaydı; liste ayarı ve 100 tohumluk ölçüm ayrı işe kalır.

## Not: Alfa Genç ve Yetişkin, 162 ölçümü (2026-12-22) — yalnız ölçüm, ayar yok

BATIK-KILIT-161 sonrası. 30 tohum (1–30), Normal, hazırlıklı, `k18-fighter` / `k18-wizard`; 160 sütunu aynı tohumlarla. İki partinin
ortalamasında (60 savaş) ölçüm belirsizliği yaklaşık ±12 puan.

| Satır | Hedef | 160 (Fighter / Wizard) | 162 (Fighter / Wizard) | Hedefe göre |
|---|---|---|---|---|
| Alphanair (Genç, sv. 10) | %50–65 | %63 (63 / 63) | **%72** (77 / 67) | 7 puan üstünde |
| Alphanite (Yetişkin, sv. 15) | %30–50 | %55 (63 / 47) | **%52** (60 / 43) | 2 puan üstünde |

162'de tur sınırına takılan tohum yok (z0). Kilit kaydı ve ejderha verisi değişmedi.

## Not: AURA-YERLESIM-162 (2026-12-22, kural sürümü 162) — auralı canavar satırları eski, ölçülmedi

162'den önceki ölçümlerde partiden sonra konan auralı canavarlar aurasız oynadı; 162'de bu canavarlar güçlendi. Etkilenebilecek sim satırları: Volkan 5, Dungeon /
merdiven / hazine 3 ve 5, Derinlikler merdiven, mezar ve lav 5–7, Dağ Nöbetçi 5, Kale 20; yeni yaratıklardan cursed-oathbreaker ve walking-grove. Bu görevde yalnız 4 senaryolu
hızlı regresyon koşuldu; yeniden ölçüm tam test turuna kalır.

## Not: GEM-KADEME (2026-12-21, kural sürümü 159) — taş ejderha satırları katı hedefe, kol başına 1 kademe

Ayrıntı DECISIONS.md GEM-KADEME. Kullanıcı çerçevesi: bütün gem satırları katı hedefe gelene dek iki yönlü ayar (parti fazla
kazanıyorsa ejderha 1 kademe güçlenir, az kazanıyorsa zayıflar), tur başına satır başına tek kol, kol sırası hasar → can → isabet → DC
→ AC (can/hasar 0,05, diğerleri 1); kol ±%25 sınırına ya da can sırası sınırına gelince ya da adım zarı hiç değiştirmiyorsa sonraki kol;
en çok 4 tur; renkli ejderhalar sonraki görev. Ölçüm: 100 tohum, Normal, hazırlıklı kol, `k18-fighter,k18-wizard`, `--kural-surumu 159`,
değer iki sıranın ortalaması. Parti seviyesi evreye göre: Yavru 5, Genç 10, Yetişkin 15, Kadim 20. Yalnız `gem-tam3.json` `s158`/`s159`.

| Satır | Katı hedef | Önce | Tur 1 | Tur 2 | Tur 3 | Tur 4 | Fighter / Wizard (son) | Kilit |
|---|---|---|---|---|---|---|---|---|
| Alphatiny (Yavru) | %65–70 | %74 | hasar 1,25: %74 | isabet +2: %72 | isabet +3: %71 | DC +1: **%67** | 68 z1 / 66 z2 | z3, bekliyor |
| Deltatiny (Yavru) | %65–70 | %76 | hasar 0,85: **%68** | | | | 65 / 70 | kilitli |
| Omegatiny (Yavru) | %65–70 | %60 | isabet −3: %59 | AC −3: %63 | AC −4: **%67** | | 68 / 66 | kilitli |
| Gammatiny (Yavru) | %65–70 | %75 | can 0,92: **%69** | | | | 69 / 69 | kilitli |
| Alphanair (Genç) | %50–65 | %55 z2 | **%53** (eşlikçi değişti) | %54 | | %54 | 53 z1 / 55 | z1, bekliyor |
| Deltanair (Genç) | %50–65 | %68 | hasar 0,9: **%62** | | | | 61 / 62 | kilitli |
| Omeganair (Genç) | %50–65 | %37 | hasar 1,1: **%53** | | | | 56 / 50 | kilitli |
| Sigmanair (Genç) | %50–65 | %66 | hasar 1,2: **%61** | | | | 61 / 60 | kilitli |
| Alphanite (Yetişkin) | %30–50 | %60 | can 1,25: %56 | isabet +4: %56 | DC +4: %57 | AC +4: **%48** | 51 z1 / 45 | z1, bekliyor |
| Gammanite (Yetişkin) | %30–50 | %26 | hasar 0,95: **%30** | | | | 30 z1 / 29 | z1, bekliyor |
| Deltazar (Kadim) | %20–30 | %19 z3 | hasar 0,8: **%30** | | | | 33 z1 / 26 | z1, bekliyor |
| Omegazar (Kadim) | %20–30 | %23 (50 t.) | değişmedi: **%22** | | | | 20 / 24 z1 | z1, bekliyor |
| Gammazar (Kadim) | %20–30 | %19 z1 | hasar 0,9: **%25** | | | | 23 / 26 | kilitli |
| Sigmazar (Kadim) | %20–30 | %47 | hasar 0,9: **%29** | | | | 34 / 23 | kilitli |

Zaten katı hedefte olan ve değişmeyen satırlar: Sigmatiny %66, Gammanair %61, Deltanite %33, Omeganite %41, Sigmanite %33,
Alphazar %26.

**Sonuç:** 20 satırın hepsi katı hedefte; 6'sı (Alphatiny, Alphanair, Alphanite, Gammanite, Deltazar, Omegazar) tur sınırına takılan
tohum (z) yüzünden kilitte "bekliyor" (eski kayıt duruyor; tohumlar sabit, yeniden ölçüm aynı sonucu verir). Atlanan adımlar: Gammatiny
hasar 0,9 → 0,95 hiçbir zarı değiştirmedi (yuvarlama) → can; Alphatiny can 1,18 → 1,23 Yavru/Genç can sırasını bozdu (%87 > %85; en
çok 1,20) → isabet; Alphanite hasar zaten 1,25 → can; Omegatiny hasar ve can 0,75, isabet −3 ve DC −3 sınır sayıldı → AC.
Etkisiz kollar: Alphanite isabet +4 ve DC +4 sonucu değiştirmedi (%56 → %56 → %57; AC +4 %48), Omegatiny isabet −3 (%60 → %59).
Hasar adımı küçük zarda büyük sıçrar (Deltatiny Claw 2d8 → 3d8).

## Not: GEM-SIRA-DUZELT (2026-12-20, kural sürümü 159) — taş ejderhanın 7 Normal satırı katı hedefe, tek tur

Ayrıntı DECISIONS.md GEM-SIRA-DUZELT. Kullanıcı çerçevesi: takas yok, her satır yalnız kendi evresinin katı hedefine (Genç %50–65,
Yetişkin %30–50, Kadim %20–30); en çok 2 aday, tek tur; yalnız `gem-tam3.json` `s158`/`s159` ayar çarpanları (canavar verisi,
Alphanair'in Gladiator binicisi ve Alphatiny aynı). Ölçüm: 100 tohum, Normal, hazırlıklı kol, `k18-fighter,k18-wizard` (aynı dört üye,
iki ayrı sıra), `--kural-surumu 159`, değer iki sıranın ortalaması. Parti seviyesi evreye göre: Genç 10, Yetişkin 15, Kadim 20.
Seçim: katı hedefe giren aday, yoksa hedefe en yakın; ikisi de uzaklaşırsa eski değer.

| Satır | Katı hedef | Önce | A | B | Seçilen | Fighter / Wizard (seçilen) | Kilit |
|---|---|---|---|---|---|---|---|
| Alphanair (Genç) | %50–65 | %38 | %45 | **%55** | B | 49 / 61 | z2, bekliyor (eski kayıt) |
| Deltanite (Yetişkin) | %30–50 | %24 | **%33** | %33 | A (daha küçük değişiklik) | 38 / 28 | kilitli |
| Omeganite (Yetişkin) | %30–50 | %9 | %25 | **%41** | B | 45 / 36 | kilitli |
| Sigmanite (Yetişkin) | %30–50 | %6 | **%33** | %81 | A | 38 / 27 | kilitli |
| Deltazar (Kadim) | %20–30 | %42 | **%19** | %10 | A | 21 / 17 | z3, bekliyor (eski kayıt) |
| Sigmazar (Kadim) | %20–30 | %2 | **%47** | %80 | A | 49 / 45 | yaklaşık (istisna) |
| Gammazar (Kadim, Dağ Kayalık) | %20–30 | %6 (50 tohum) | **%19** | %42 | A | 20 / 17 | z1, bekliyor (eski kayıt) |

Adaylar (`s158`; Sigma `s159`): A alphyr can 1,1, hasar 1,1, isabet +2, DC +3 · deltadrake can/hasar 0,85 · omegadrake 0,95 / 0,95 / 0 / 0 ·
deltawyrm 0,85 / 0,85 / −3 / −3, AC −1 · gammawyrm 0,95 / 0,95 / −1 / −1, AC −1 · sigmadrake 0,85 / 0,85 / −3 / −2, AC −2 · sigmawyrm
0,85 / 0,85 / −2 / −2, AC −2. B alphyr can 1,1, hasar 0,95, isabet +1, DC +2, AC +2 · deltadrake 0,8 / 0,8 / −1 · omegadrake 0,9 / 0,9 / 0 / −1 ·
deltawyrm 0,9 / 0,9 / −2 / −2, AC 0 · gammawyrm 0,88 / 0,88 / −2 / −2, AC −2 · sigmadrake 0,78 / 0,78 / −3 / −3, AC −3 · sigmawyrm 0,78 / 0,8 / −3 / −3,
AC −3. Her kol ±%25 içinde, can sırası korunur (`src/battle/dengeSifir.test.ts`).

**Katı hedefte:** Alphanair, Deltanite, Omeganite, Sigmanite. **Yakın, dışında:** Deltazar ve Gammazar %19 (hedefin 1 puan altı).
**Hedeften uzak:** Sigmazar %47; satır çok duyarlı (önce %2, A %47, B %80), hedef önceki ayarla A arasında kalıyor, A bir puan daha yakın.
Gammazar'da daha zayıf aday (B) partiye daha zor değil daha kolay geldi (%42); A ile B arasındaki fark 100 tohumda belirgin.

**Sıra farkı (Fighter / Wizard):** en çok 12 puan (Alphanair B 49 / 61); Sigma satırlarında Sigmanite A 11 puan (38 / 27),
Sigmazar A 4 puan (49 / 45). Önceki Sigmanite kaydındaki 10 / 1 farkı bu ayarla da sürüyor: Fighter sırası hep yüksek.

**Kilit:** Tur sınırına takılan tohumu olan üç satır (Alphanair z2, Deltazar z3, Gammazar z1) kilide yazılmadı; eski kayıt durur,
`bekliyor` notunda yeni ölçüm. Aile sırası istisnaları: `alphyr > alphadrake` (Genç eski %38, yeni %55 ≤ Yetişkin %60),
`deltadrake > deltawyrm` (Kadim eski kayıt %42; yeni %19 ile sıra tutuyor), yeni `omegyr > omegadrake` (Genç %37 bu turun dışında),
yeni `sigmadrake > sigmawyrm` (%33 ≤ %47); `omegadrake > omegawyrm` kalktı (%41 > %23).

## Not: SIGMA-GORUNMEZ (2026-12-20, kural sürümü 159) — Sigma görünmezliği SRD 5.2.1'e göre, tek ayar turu

Ayrıntı DECISIONS.md SIGMA-GORUNMEZ. Ölçüm: 100 tohum, Normal, `k18-fighter,k18-wizard`, hazırlıklı kol, `--kural-surumu 159`, iki partinin
ortalaması. Gevşek aralıklar (kullanıcı çerçevesi 2026-12-19): Genç %40–75, Yetişkin %25–60, Kadim %15–40.

**158'deki davranış:** Kristal Görünmezlik (Invisible) açıkken Sigma'nın yeri "açığa çıkmamışsa" `checkReach` saldırıyı reddediyordu;
yapay zekânın aday komutları ve oyuncunun saldırısı aynı kapıdan geçtiği için ikisinde de hedef seçilemiyordu. Teşhiste (4 tohum,
k18-fighter) bu kural pratikte devreye girmiyordu: Sigma her kendi turunda saldırdığı ya da nefes/büyü kullandığı için yeri hep açıktı (açılma sonraki kendi turuna dek sürer); parti
turlarının %80–98'inde saldırıyor, isabet %56. Uç sonuçların (%0 ya da önceki ayar adayında %86) nedeni sayısal: görünmez hedefe
saldırı dezavantajlı olduğundan isabet olasılığı karesine yakın düşüyor, küçük kol değişiklikleri (AC, can, isabet) sonucu sert oynatıyor.

| Satır | 158 (temel) | 159 (temel) | 159 + s159 (tek ayar turu) | Aralık | Durum |
|---|---|---|---|---|---|
| Sigmanair (Genç) | %33 | %33 (Fighter %35 / Wizard %31) | **%66** (%65 / %67) | %40–75 | Kilitlendi |
| Sigmanite (Yetişkin) | %0 | %0 (%0 / %0) | **%6** (%10 / %1) | %25–60 | Yaklaşık, ayar bekliyor (istisna) |
| Sigmazar (Kadim) | %0 | %0 (%0 / %0) | **%2** (%2 / %2) | %15–40 | Yaklaşık, ayar bekliyor (istisna) |

s159 kolları: Sigmanair can/hasar 1,15, isabet/DC +2; Sigmanite can/hasar 0,95, isabet −2, DC −1, AC −1; Sigmazar can 1,0, hasar 0,95,
isabet/DC/AC −1. Tur sınırına takılan tohum yok (z 0). Yavru (%66, 158) = Genç (%66): sıra istisnası. İkinci ayar turu yok.

## Not: GEM-KILIT-158 (2026-12-20, kural sürümü 158) — taş ejderha Normal kilidi, tek ayar turu

Ayrıntı DECISIONS.md GEM-KILIT-158. Kullanıcı çerçevesi (2026-12-19): gem hatları için en çok 2 teşhis + 1 ayar turu, gevşek aralık
(hedef ±10 puan: Yavru %55–80, Genç %40–75, Yetişkin %25–60, Kadim %15–40), yalnız Normal, aralığa girmeyen satır "yaklaşık, ayar
bekliyor" işaretiyle kilitlenir. Temel ve aday 50 tohum, kilit 100 tohum (1–50 + 51–100, `bossRun --ilk-tohum`); `k18-fighter,k18-wizard`,
hazırlıklı kol, `--kural-surumu 158`. Harita: Alphazar `k29-col-kanyon-nehri` (göl senaryosunda parti Gargantuan'a ulaşamıyordu),
Gammazar `k29-dag-kayalik` (dag-karakol cebinde kıpırdayamıyordu). Kolay ölçülmedi.

| Satır | 158 temel (50) | Aday (50) | Kilit (100) | Aralık | Durum |
|---|---|---|---|---|---|
| Alphatiny (Yavru) | %70 | — | %74 (z2) | %55–80 | Bekliyor (tur sınırı); eski kayıt %62 |
| Deltatiny (Yavru) | %43 | %77 | %76 | %55–80 | Kilitlendi (s158) |
| Omegatiny (Yavru) | %33 | %65 | %60 | %55–80 | Kilitlendi (s158) |
| Gammatiny (Yavru) | — | — | %75 | %55–80 | Kilitlendi |
| Sigmatiny (Yavru) | %74 | — | %66 | %55–80 | Kilitlendi |
| Alphanair (Genç) | %44 | — | %38 | %40–75 | Yaklaşık, ayar bekliyor |
| Deltanair (Genç) | %69 | — | %68 | %40–75 | Kilitlendi |
| Omeganair (Genç) | %41 | — | %37 | %40–75 | Yaklaşık, ayar bekliyor |
| Gammanair (Genç) | %91 | %65 | %61 | %40–75 | Kilitlendi (s158) |
| Sigmanair (Genç) | %36 | %86 (geri alındı) | %33 | %40–75 | 159'da yeniden (yukarıda) |
| Alphanite (Yetişkin) | %64 | %64 (geri alındı) | %60 | %25–60 | Kilitlendi |
| Deltanite (Yetişkin) | %32 | — | %24 | %25–60 | Yaklaşık, ayar bekliyor |
| Omeganite (Yetişkin) | %79 | %9 | %9 | %25–60 | Yaklaşık, ayar bekliyor (s158; aday aralığa yaklaştı ama alt kenarı geçti) |
| Gammanite (Yetişkin) | %27 | — | %26 | %25–60 | Kilitlendi |
| Sigmanite (Yetişkin) | %0 | %87 (geri alındı) | %0 | %25–60 | 159'da yeniden (yukarıda) |
| Alphazar (Kadim, Kanyon Nehri) | %90 | %28 | %26 | %15–40 | Kilitlendi (s158) |
| Deltazar (Kadim) | %37 | — | %42 | %15–40 | Yaklaşık, ayar bekliyor |
| Omegazar (Kadim) | %79 | %23 (z1) | — | %15–40 | Bekliyor (tur sınırı); s158 tutuldu, eski kayıt %23 |
| Gammazar (Kadim, Dağ Kayalık) | %71 | %6 (z2) | — | %15–40 | Bekliyor (tur sınırı); s158 tutuldu, eski kayıt %23 |
| Sigmazar (Kadim) | %0 | %86 (geri alındı) | %0 | %15–40 | 159'da yeniden (yukarıda) |

Sıra istisnası (yaklaşık satırlar yüzünden): Alphanair ≤ Alphanite, Deltanite ≤ Deltazar, Omeganite ≤ Omegazar.

## Not: GOVDE-158 (2026-12-19, kural sürümü 158) — çok altıgen gövdede alan çıkışı, yüzücü sığması ve iki YZ düzeltmesi, ayar yapılmadı

Ayrıntı DECISIONS.md GOVDE-158. Ayar yapılmadı; gem satırlarının 158 ölçümü ve ayarı ayrı (kilit) PR'da.

**Kontrol ölçümleri (100 tohum, Normal):**

| Satır | 157 | 158 | Not |
|---|---|---|---|
| Bronz Kadim (k18-fighter / k18-wizard, hazırlıklı) | %97 | %96 / %96 | Nefes artık kullanılıyor (3 tohumda hazır 31 turun 4'ü); oran başka nedenle yüksek |
| Çöl, standart 5. seviye | %94 | %95 | YZ düzeltmelerinden sonra |
| Orman, standart 5. seviye | %93 | %93 | YZ düzeltmelerinden sonra |

**Gem ejderhası davranış teşhisi (k18-fighter, Normal, 4 tohum, 158; değerler YZ düzeltmesinden önce → sonra, ilk sütunda 157'nin 100 tohumluk ortalaması):**

| Satır | Parti kazanma 157 | Hareket eden tur | Tur başı bitişik | Saldırı/tur | Nefes/tur | İmza/tur | Boş tur | Bulgu |
|---|---|---|---|---|---|---|---|---|
| omegadrake | %83 | %67 | %83 | 1,71 | 0,25 | 0,67 (32 kazı) | %0 | Davranış doğru; sayısal olarak zayıf |
| omegawyrm | %88 | %82 | %68 | 1,36 | 0,28 | 0,52 (26 kazı) | %4 | Davranış doğru; sayısal olarak zayıf |
| alphadrake | %91 | %55 → %49 | %0 → %6 | 0,24 → 0,60 | 0,48 → 0,43 | — | %0 | Tail erişiminde durup Multiattack'a yaklaşmıyordu |
| alphawyrm | %100 | %45 → %47 | %0 → %0 | 0,14 → 0,23 | 0,62 → 0,60 | — | %3 | Aynı; göldeki Gargantuan kıyıdaki partiye ulaşamıyor (harita) |
| deltadrake | %67 | %27 → %26 | %14 → %0 | 0,73 → 1,38 | 0,41 → 0,28 | 0,88 → 0,98 | %0 | Saldırı arttı |
| deltawyrm | %71 | %44 → %45 | %6 → %10 | 0,80 → 1,09 | 0,33 → 0,38 | 0,61 → 0,76 | %15 → %0 | Seyir yaklaşması gövdeye sığmayan çapalarda tükeniyordu |
| gammawyrm | %100 | %0 → %24 | %0 → %21 | 0,34 → 0,86 | 0,09 → 0,36 | 0,20 → 0,17 | %60 → %7 | Harita: dag-karakol cebinde kıpırdayamıyor; sağ sütun k29-dag-kayalik |

Alpha'da imza/tur 0 hata değil: Alpha'nın bonus eylemli imzası yok (Tidal Surge ve dalış).

## Not: GOVDE-YZ-157 (2026-12-18, kural sürümü 157) — çok altıgen gövdede YZ bitişikliği düzeltmesi, ayar yapılmadı

Neden (DECISIONS.md GOVDE-YZ-157): yapay zekânın aday yer süzgeçleri düşmana bitişikliği çapa altıgeninden ölçüyordu. Çok altıgen açıkken
(v2 haritalar, 3 ft) çapa hiçbir düşmana bitişik olamadığı için Multiattack'ı yerine geçen büyüye inmiş ejderha (DENGE-SIFIR yaklaşması)
hiç yaklaşmıyor, her tur tek büyü (Acid Arrow / Guiding Bolt) atıyordu. 157'de gövdeden (`gap`). Ölçüm: aynı kod, `--kural-surumu 156|157`,
100 tohum, `k18-fighter,k18-wizard`, hazırlıklı kol, Normal, iki partinin ortalaması (Fighter / Wizard aralığı).
Hedefler (kullanıcı, 2026-12-18): renkli SRD Kadim %30–50; renkli SRD Yetişkin %50–65 **varsayım** (kesin hedef yok); diğer bosslar %45–65.

| Satır | Gövde | 156 | 157 | Hedef | Not |
|---|---|---|---|---|---|
| Kara Kadim (Bataklık Kampı, 20. sv.) | açık | %97 (96/97) | **%52** (50/53) | %30–50 | hedefin 2 puan üstü |
| Bronz Kadim (Ada, 20. sv.) | açık | %98 (97/98) | **%97** (96/97) | %30–50 | 157'de yakın dövüşe giriyor (tur başına 3 Rend); oran başka nedenle yüksek (nefes neredeyse yok) |
| Kara Yetişkin (Bataklık Kampı, 13. sv.) | açık | %100 (99/100) | **%74** (73/74) | %50–65 varsayım | |
| Bronz Yetişkin (Şehir Meydanı, 13. sv.) | kapalı (v1, 5 ft) | %73 (72/74) | %73 (72/74) | %50–65 varsayım | gövde kapalı: 157 = 156; zorla açınca yavrular yerleşmiyor |
| Tarrasque ×1 (Kara Kadim senaryosu, 20. sv.) | açık | %2 (1/2) | %2 (1/2) | %45–65 | kontrol listesi, boss listesi değil; değişmedi |
| Fire Giant ×4 (Kara Yetişkin senaryosu, 13. sv.) | açık | %100 | %100 | %45–65 | kontrol listesi; değişmedi |
| Roc ×2 (Kara Yetişkin senaryosu, 13. sv.) | açık | %99 (98/99) | %99 (98/99) | %45–65 | kontrol listesi; değişmedi |

Parti tarafı (3 ft haritada Medium da 3 altıgen): standart parti, 5. seviye, 100 tohum (`npm run sim:tek -- 100 <senaryo> --seviye 5 --kural-surumu N`).

| Senaryo | Gövde | 156 | 157 |
|---|---|---|---|
| Çöl | açık (v2) | %93 | %94 |
| Orman | açık (v2) | %93 | %93 |
| Kale | kapalı (v1) | %34 | %34 |
| Mağara | kapalı (v1) | %87 | %87 |

Karar farkı (aynı durumda 156 ve 157 kararı farklı mı, oyun 157 ile; geçici sonda, commit edilmedi): Çöl parti 38/1701 (%2,2), düşman 0/1929;
Orman 0/1576 ve 0/1419; Kale, Mağara 0 (v1); Kara Kadim boss (10 tohum) parti 15/469 (%3,2), düşman 29/373 (%7,8: Yetişkin'ler yerinde
Acid Arrow yerine yürüyor).

### Bug'lı ölçüm (GOVDE-YZ-157 öncesi, kural sürümü 152): Faz 1/2 boss satırları, saklandı

Bu satırlar düzeltmeden önceki kodla ölçüldü; **gövde açık olanlar geçersiz** (157 ile yeniden ölçülecek, kilit bunlardan yazılmayacak).
Gövde kapalı satırlar (v1 harita) hatadan etkilenmez. 100 tohum, iki parti ortalaması.

| Satır | Zorluk | Sonuç | Fighter / Wizard | Harita | Gövde |
|---|---|---|---|---|---|
| Omegazar (Kadim) | Normal | %88 | 87/89 | orman-kemik-acikligi | açık |
| Sigmazar (Kadim) | Normal | %0 | 0/0 | kasaba-demirci-tapinak | açık |
| Omegazar (Kadim) | Kolay | %99 | 97/100 | orman-kemik-acikligi | açık |
| Deltazar (Kadim) | Kolay | %78 | 77/79 | kasaba-lagim | kapalı |
| Deltazar (Kadim) | Normal | %71 | 67/74 | col-sutun-harabesi | açık |
| Alphazar (Kadim) | Normal | %100 | 100/100 | batak-adalar | açık |
| Alphazar (Kadim) | Kolay | %100 | 100/100 | col-vaha | açık |
| Sigmazar (Kadim) | Kolay | %7 | 6/8 | kasaba-demirci-tapinak | açık |
| Kara ejderha (Kadim, SRD) | Normal | %97 | 96/97 | batak-kamp | açık |
| Gammazar (Kadim) | Normal | %100 | 100/100 | dag-karakol | açık |
| Kara ejderha (Kadim, SRD) | Kolay | %100 | 100/100 | batak-kamp | açık |
| Mavi ejderha (Kadim, SRD) | Normal | %84 | 82/86 | col-ejder-mezari | açık |
| Gammazar (Kadim) | Kolay | %100 | 100/100 | dag-karakol | açık |
| Mavi ejderha (Kadim, SRD) | Kolay | %100 | 99/100 | col-ejder-mezari | açık |
| Kızıl ejderha (Kadim, SRD) | Normal | %68 | 66/70 | lav-tapinagi | açık |
| Yeşil ejderha (Kadim, SRD) | Kolay | %99 | 98/99 | orman-oduncu-kampi | açık |
| Yeşil ejderha (Kadim, SRD) | Normal | %68 | 66/70 | orman-oduncu-kampi | açık |
| Beyaz ejderha (Kadim, SRD) | Normal | %99 | 98/100 | buzul-acik | açık |
| Kızıl ejderha (Kadim, SRD) | Kolay | %91 | 90/91 | lav-tapinagi | açık |
| Beyaz ejderha (Kadim, SRD) | Kolay | %100 | 100/100 | buzul-acik | açık |
| Pirinç ejderha (Kadim, SRD) | Kolay | %99 | 98/100 | col-ejder-mezari | açık |
| Pirinç ejderha (Kadim, SRD) | Normal | %94 | 94/94 | col-ejder-mezari | açık |
| Bronz ejderha (Kadim, SRD) | Normal | %98 | 97/98 | ada | açık |
| Bronz ejderha (Kadim, SRD) | Kolay | %100 | 100/100 | ada | açık |
| Altın ejderha (Yavru, SRD) | Normal | %81 | 77/85 | dag-kayalik | açık |
| Bakır ejderha (Kadim, SRD) | Normal | %72 | 68/76 | dag-nobetci | açık |
| Altın ejderha (Yavru, SRD) | Kolay | %87 | 83/91 | dag-kayalik | açık |
| Bakır ejderha (Kadim, SRD) | Kolay | %86 | 85/87 | dag-nobetci | açık |
| Altın ejderha (Genç, SRD) | Normal | %94 | 94/94 | col-sutun-harabesi | açık |
| Altın ejderha (Genç, SRD) | Kolay | %94 | 94/94 | col-sutun-harabesi | açık |
| Altın ejderha (Yetişkin, SRD) | Normal | %69 | 63/75 | orman-heykel-golu | açık |
| Altın ejderha (Kadim, SRD) | Normal | %92 | 89/94 | col-ejder-mezari | açık |
| Altın ejderha (Yetişkin, SRD) | Kolay | %69 | 63/75 | orman-heykel-golu | açık |
| Altın ejderha (Kadim, SRD) | Kolay | %97 | 96/98 | col-ejder-mezari | açık |
| Gümüş ejderha (Kadim, SRD) | Kolay | %100 | 100/100 | buzul-acik | açık |
| Mavi ejderha (Yetişkin, SRD) | Normal | %97 | 97/97 | col | açık |
| Gümüş ejderha (Kadim, SRD) | Normal | %92 | 92/92 | buzul-acik | açık |
| Mavi ejderha (Yetişkin, SRD) | Kolay | %100 | 100/100 | col | açık |
| Gonca-i Bükrek (Vaha, yavrularla) | Kolay | %89 | – | col-vaha | açık |
| Gonca-i Bükrek (Vaha, yavrularla) | Normal | %76 | – | col-vaha | açık |
| Sigmatiny (Yavru) | Kolay | %90 | 89/91 | kasaba-demirci-tapinak | açık |
| Sigmatiny (Yavru) | Normal | %83 | 78/88 | kasaba-demirci-tapinak | açık |
| Sigmanite (Yetişkin) | Normal | %11 | 8/13 | kasaba-demirci-tapinak | açık |
| Sigmanair (Genç) | Normal | %48 | 47/49 | kasaba-demirci-tapinak | açık |
| Omegatiny (Yavru) | Normal | %54 | 50/57 | orman-kemik-acikligi | açık |
| Omegatiny (Yavru) | Kolay | %71 | 68/73 | orman-kemik-acikligi | açık |
| Sigmanair (Genç) | Kolay | %83 | 81/84 | kasaba-demirci-tapinak | açık |
| Omeganair (Genç) | Normal | %76 | 75/76 | orman-kemik-acikligi | açık |
| Omeganair (Genç) | Kolay | %84 | 82/86 | orman-kemik-acikligi | açık |
| Omeganite (Yetişkin) | Kolay | %100 | 100/100 | hapishane-iskele | kapalı |
| Deltatiny (Yavru) | Normal | %65 | 62/68 | col-sutun-harabesi | açık |
| Sigmanite (Yetişkin) | Kolay | %34 | 31/36 | kasaba-demirci-tapinak | açık |
| Deltatiny (Yavru) | Kolay | %79 | 77/80 | col-sutun-harabesi | açık |
| Omeganite (Yetişkin) | Normal | %84 | 84/84 | orman-kemik-acikligi | açık |

## Not: EJDER-MEZARI (2026-12-16, kural sürümü 148 değişmedi) — Çöl'ün Gargantuan Kadim satırları Ejder Mezarı'nda, düzeltme yapılmadı

Kullanıcı kararı: ayar yok, öneri yok. Satırlar `col`'dan (v2 25×12, Gargantuan Huge'a kırpılıyordu) `col-ejder-mezari`'ya (v2 35×19, 3 ft, çok altıgen açık) bağlandı.
Ölçüm: `npm run sim:boss -- 100 --boss <id> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal|kolay` (20. seviye, 100 tohum, iki partinin ortalaması).
Önceki değerler `col`'da (Kadim Altın Kolay: Kale avlusu, değişmedi) alınmıştı.

| Satır | Zorluk | Önce (`col`) | Şimdi (Ejder Mezarı) | Fighter / Wizard | Hedef |
|---|---|---|---|---|---|
| Kadim Mavi | Normal | %43 | **%84** | %82 / %86 | %30–50 |
| Kadim Mavi | Kolay | %84 | **%100** | %100 / %99 | %70–85 |
| Kadim Pirinç | Normal | %36 | **%95** | %94 / %96 (5 tur sınırı) | %30–50 |
| Kadim Pirinç | Kolay | %85 | **%99** | %100 / %98 (2 tur sınırı) | %70–85 |
| Kadim Altın | Normal | %38 | **%92** | %89 / %94 | %30–50 |
| Kadim Altın | Kolay | %73 (Kale avlusu) | aynı, ölçülmedi | — | %70–85 |

Beşi aralık dışı; `data/boss-denge-olcum.json` `istisna`'da "Kullanıcı kararı bekliyor". Normal aile sırası üç ailede bozuk
(Yetişkin Mavi %60 ≤ Kadim %84, Yetişkin Pirinç %59 ≤ Kadim %95, Yetişkin Altın %55 ≤ Kadim %92); kilidin sıra denetiminin istisnası yok, test kırmızı.

## Not: V2-KILIT-B (B2) (2026-12-16, kural sürümü 148 değişmedi) — Kadim Beyaz ve Gümüş Açık Buzul'da, çok altıgen açık/kapalı bilgi ölçümü, düzeltme yapılmadı

Kullanıcı kararı: ayar yok, öneri yok; kural, ev kuralı ve `multiHex` varsayılanı değişmedi. Bütün ölçümler 100 tohum, 20. seviye, kol hazırlıklı.

**Kilit ölçümü (resmî, Fighter ve Wizard partilerinin ortalaması):** `npm run sim:boss -- 100 --boss <id> --partiler k18-fighter,k18-wizard --kol hazırlıklı`.
Tapınak'ta Gargantuan gövde yerleşemediği için satırlar Açık Buzul'a (`k29-buzul-acik`) taşındı; önceki değerler 2026-12-11'de Tapınak'ta alınmıştı.

| Satır | Zorluk | Önce (Tapınak) | Şimdi (Açık Buzul) | Fighter / Wizard | Hedef |
|---|---|---|---|---|---|
| Kadim Beyaz | Normal | %36 | **%99** | %100 / %98 | %30–50 |
| Kadim Beyaz | Kolay | %71 | **%100** | %100 / %100 | %70–85 |
| Kadim Gümüş | Normal | %31 | **%92** | %92 / %92 (8 tur sınırı) | %30–50 |
| Kadim Gümüş | Kolay | %76 | **%100** | %100 / %100 | %70–85 |

Dördü de aralık dışı; `data/boss-denge-olcum.json` `istisna`'da "Kullanıcı kararı bekliyor". Normal aile sırası iki ailede bozuk
(Yetişkin Beyaz %59 ≤ Kadim %99, Yetişkin Gümüş %57 ≤ Kadim %92); kilidin sıra denetiminin istisnası yok, test bu iki satırda kırmızı.

**Çok altıgen açık/kapalı (yalnız bilgi, Fighter partisi, Normal):** `npm run sim:boss -- 100 --boss <id> --parti k18-fighter --kol hazırlıklı --zorluk normal --cok-altigen acik|kapali`.
Açık sütun kullanıcının istediği değerler; Kongark dışındakiler birleştirilmemiş V2-KILIT-B dalında (kural sürümü 149, dar geçitte durma) ölçüldü,
dal PR'a dönüşmedi. Kongark'ın açık ölçümü 148'de de tekrarlandı. Kapalı sütun 148 (bu dal).

| Boss | Açık | Kapalı (148) | Hedef |
|---|---|---|---|
| Kongark (Sv.3) | %100 (149); %99 (148, 1 tur sınırı) | %92 | %45–65 |
| Gammazar (Kadim) | %100 | %19 | %20–30 |
| Alphazar (Kadim) | %100 | %76 | %20–30 |
| Deltazar (Kadim) | %58 (2 tur sınırı) | %33 | %20–30 |
| Sigmazar (Kadim) | %0 | %2 | %20–30 |

## Not: V2-HARITA-MEKANIK (2026-12-14, kural sürümü 145+) — v1 ve v2 ızgara yan yana, düzeltme yapılmadı

Ölçüm: `npm run sim:v2 -- 30 <senaryo>` (5. seviye standart parti, iki taraf yapay zekâ, aynı tohumlar; v2 haritası olan 44 senaryo).
30 tohumda kazanma payı ±%9–18; küçük farklar gürültüdür. Reddedilen yapay zekâ komutu yok; tur sınırına yalnız `col` v1'de 1 savaş takıldı.
Düşman listeleri ve canavar verisi değişmedi. Karar süresi iki süreç grubu yan yana koşarken ölçüldü, yalnız oranı anlamlı.
Uyuyan ejderha senaryolarının 100 tohumlu ölçümü DECISIONS.md V2-OYNANIR'da.

Belirgin farklar: kolaylaşanlar `k29-buzul-kamp` (%53 → %100), `orman-gece` (%50 → %90), `k29-dag-karakol` (%70 → %100), `orman` (%67 → %93);
zorlaşanlar `k29-dag-nobetci` (%100 → %83), `volkan` (%100 → %87), `k29-buzul-kayalik` (%100 → %90).
Dar kenar en çok `derin-karakol` ve `derin-mantar`'da çalışıyor: savaş başına ≈7–8 zar, ≈2 düşme.

| Senaryo | Kazanma v1 | Kazanma v2 | Tur v1 | Tur v2 | v2 kenar zarı / düşen | ms/karar v1 | ms/karar v2 |
|---|---:|---:|---:|---:|---:|---:|---:|
| bronz-deniz-ada | %100 | %100 | 1.3 | 2.4 | 0 / 0 | 22 | 63 |
| bronz-deniz-gemi | %100 | %100 | 1.0 | 1.5 | 0 / 0 | 51 | 58 |
| col | %67 | %83 | 9.0 | 6.8 | 0 / 0 | 75 | 106 |
| derin-karakol | %100 | %100 | 5.5 | 6.5 | 254 / 72 | 33 | 93 |
| derin-lav | %83 | %83 | 4.9 | 5.7 | 0 / 0 | 46 | 71 |
| derin-mantar | %100 | %100 | 3.9 | 4.7 | 212 / 64 | 39 | 40 |
| k29-batak-adalar | %100 | %100 | 1.7 | 1.6 | 0 / 0 | 71 | 108 |
| k29-batak-cukur | %100 | %100 | 1.9 | 1.9 | 4 / 1 | 71 | 124 |
| k29-batak-kale | %100 | %100 | 1.5 | 2.0 | 0 / 0 | 74 | 62 |
| k29-batak-kamp | %100 | %100 | 2.9 | 2.7 | 0 / 0 | 73 | 114 |
| k29-buzul-acik | %100 | %100 | 2.7 | 2.9 | 5 / 1 | 68 | 124 |
| k29-buzul-kamp | %53 | %100 | 9.4 | 5.7 | 1 / 0 | 39 | 87 |
| k29-buzul-kayalik | %100 | %90 | 3.7 | 3.1 | 0 / 0 | 47 | 117 |
| k29-buzul-tapinak | %100 | %100 | 2.4 | 2.5 | 0 / 0 | 55 | 89 |
| k29-col-gemi-enkazi | %100 | %100 | 2.5 | 2.3 | 0 / 0 | 72 | 117 |
| k29-col-kanyon-nehri | %100 | %100 | 3.0 | 2.5 | 0 / 0 | 74 | 110 |
| k29-col-sutun-harabesi | %100 | %100 | 2.1 | 2.3 | 0 / 0 | 85 | 129 |
| k29-col-vaha | %100 | %100 | 4.1 | 2.6 | 0 / 0 | 50 | 125 |
| k29-dag-karakol | %70 | %100 | 6.0 | 8.7 | 0 / 0 | 61 | 128 |
| k29-dag-kayalik | %73 | %70 | 7.2 | 7.8 | 0 / 0 | 66 | 96 |
| k29-dag-kopru | %100 | %100 | 2.3 | 2.2 | 0 / 0 | 52 | 109 |
| k29-dag-nobetci | %100 | %83 | 10.9 | 9.3 | 0 / 0 | 67 | 127 |
| k32-yeralti-nehri | %100 | %100 | 1.0 | 1.0 | 0 / 0 | 33 | 65 |
| k34-beyaz-sehir-saray-avlusu | %100 | %100 | 2.8 | 2.8 | 0 / 0 | 69 | 81 |
| k34-kale-ic-avlu | %100 | %100 | 2.8 | 2.7 | 0 / 0 | 87 | 75 |
| k34-kale-onu | %100 | %100 | 2.5 | 2.5 | 0 / 0 | 69 | 89 |
| k34-kasaba-han | %100 | %100 | 2.4 | 2.6 | 0 / 0 | 75 | 70 |
| k35-kasaba-demirci-tapinak | %100 | %100 | 2.5 | 2.6 | 0 / 0 | 60 | 72 |
| k36-suc-soygun | %100 | %100 | 2.6 | 2.9 | 0 / 0 | 63 | 70 |
| k36-suc-soylu | %100 | %100 | 2.6 | 2.9 | 0 / 0 | 68 | 79 |
| orman-gece | %50 | %90 | 6.7 | 7.0 | 0 / 0 | 56 | 82 |
| orman-heykel | %100 | %100 | 3.3 | 3.0 | 0 / 0 | 85 | 211 |
| orman-kemik | %100 | %100 | 3.7 | 2.8 | 0 / 0 | 58 | 96 |
| orman-magara | %100 | %100 | 3.4 | 2.9 | 0 / 0 | 68 | 83 |
| orman-oduncu | %100 | %100 | 3.8 | 3.2 | 114 / 22 | 52 | 86 |
| orman-ork | %93 | %100 | 5.8 | 4.8 | 0 / 0 | 85 | 104 |
| orman-yolu-avcilar | %100 | %100 | 2.7 | 2.3 | 0 / 0 | 57 | 148 |
| orman-yolu-pusu | %100 | %100 | 4.2 | 4.3 | 0 / 0 | 68 | 175 |
| orman | %67 | %93 | 6.3 | 6.9 | 0 / 0 | 57 | 88 |
| sefer-demirhane | %100 | %100 | 2.9 | 4.1 | 0 / 0 | 61 | 69 |
| sefer-kopru | %100 | %100 | 2.1 | 1.9 | 0 / 0 | 50 | 63 |
| sefer-salon | %100 | %100 | 2.1 | 2.0 | 0 / 0 | 57 | 60 |
| sefer-tapinak | %90 | %93 | 4.2 | 4.3 | 0 / 0 | 70 | 61 |
| volkan | %100 | %87 | 5.4 | 6.8 | 0 / 0 | 63 | 100 |

## Not: BRONZ-SENARYO-SEVIYE (2026-12-13, kural sürümü değişmedi) — bronz senaryolarının 1. ve 3. seviye listeleri, ölçülmedi

`bronz-liman`, `bronz-deniz-gemi`, `bronz-deniz-ada` (DENGE-SIFIR'da yalnız boss ölçümü için eklendi; 5. seviye listesi zorunlu
iskelet) 1. ve 3. seviye listesiz kalmıştı, `src/sim/balance.test.ts` "1. ve 3. seviye düşman listeleri" kırmızıydı. Listeler
5. seviye iskeletinden haritanın ortam listesine (`data/monster-ortamlari.json`) uyarak kabaca ölçeklendi; **denge ölçümü
yapılmadı**, satırlar aralık dışı olabilir:

| Senaryo | 1. seviye | 3. seviye | 5. seviye (aynı) |
|---|---|---|---|
| bronz-liman (`sehir-meydani`; Bronz Yavru ortamda yok) | 2× guard | 1× spy | 1× bronze-dragon-wyrmling |
| bronz-deniz-gemi | 2× giant-crab | 1× bronze-dragon-wyrmling | 1× bronze-dragon-wyrmling |
| bronz-deniz-ada | 2× giant-crab | 1× bronze-dragon-wyrmling | 1× bronze-dragon-wyrmling |

Boss satırları (13. ve 20. seviye) ve `data/boss-denge-olcum.json` imzaları değişmedi.

## Not: OMEGA-DREN (2026-12-12, kural sürümü 142) — Omega nefesinin can düşüşü, Omega yeniden ölçümü ve Omegazar ayarı

Ölçüm: `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı` (iki partinin ortalaması,
tohum 1–100, Normal ve Kolay); kayıt `data/boss-denge-olcum.json` (`bossDengeKaydet.ts`), kilit yeşil. 142'de Omeganite/Omegazar
Crimson Smoke'unda kurtarma toplamı 15'in altında kalan hedefin azami canı aldığı hasar kadar düşüyor (`drainMax` alan yolunda
bağlandı, DECISIONS.md OMEGA-DREN). Omeganair'in nefesinde can düşüşü yok; satır regresyon denetimi olarak ölçüldü (141 ile aynı).
Hedefler: taş Normal Genç %50–65, Yetişkin %30–50, Kadim %20–30; Kolay %70–85.

| Satır | Normal 141 | Normal 142 | Kolay 141 | Kolay 142 | Değişiklik | Durum |
|---|---:|---:|---:|---:|---|---|
| Omeganair (Genç) | %58 | %58 | %72 | %72 | yok (nefeste can düşüşü yok) | aralıkta |
| Omeganite (Yetişkin) | %36 | %36 | %84 | %79 | yok | aralıkta |
| Omegazar (Kadim), ayarsız | %18 | %12 | %70 | %56 | — | ikisi de daha aşağı düştü → tek ayar turu |
| Omegazar (Kadim), ayarlı | | **%23** | | **%65** | `gem-tam3` `s142`: hasar 0,9 (yalnız 142+) | Normal aralıkta (141'de onaylı %18 istisnası 142'de gerekmiyor); Kolay altında: **istisna** |

Ayar turu (kullanıcı kararı: bir satır daha aşağı düşerse tek tur, can ya da hasar 0,9; ikinci tur yok): Omegazar hasar 0,9
seçildi, çünkü can düşüşü alınan hasar kadar; can kolu denenmedi. Kolay %65 için öneri (uygulanmadı, ölçülmedi): Kolay desteği
300 → 400 geçici can.

## Not: GEM-IMZA-DOGRULA ve OMEGA-YUTMA (2026-12-12, kural sürümü 140–141) — Alfa yeniden ölçümü ve ayarı, Omega 141

Ölçüm: `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal|kolay` (iki
partinin ortalaması, tohum 1–100); kayıt `data/boss-denge-olcum.json` (`bossDengeKaydet.ts`), kilit yeşil. 139'daki Alfa ölçümleri
çoğunlukla batıkta hareketsiz kalan ejderhayla alınmıştı (140 yüzücü yapay zekâsı); Omega 141'de tek Bite'ta yutuyor.
Hedefler DENGE-SIFIR'la aynı (taş Normal Yavru %65–70, Genç %50–65, Yetişkin %30–50, Kadim %20–30; Kolay %70–85).

| Satır | Normal 139 | Normal yeni | Kolay 139 | Kolay yeni | Değişiklik | Durum |
|---|---:|---:|---:|---:|---|---|
| Alphatiny (Yavru) | %68 | %62 | %83 | %85 | yok | Normal biraz altında: **istisna** (kullanıcı kabulü) |
| Alphanair (Genç) | %51 | %51 | %79 | %91 | Kolay desteği 150 → 80 geçici can | Kolay üstünde: **istisna** (iki tur sınırı) |
| Alphanite (Yetişkin) | %34 | %42 | %80 | %83 | `gem-tam3` `s140`: can 1,2, hasar 1,25, isabet/DC/AC +3 | aralıkta |
| Alphazar (Kadim) | %24 | %24 | %81 | %81 | yok | aralıkta |
| Omeganair (Genç) | %58 | %58 | %71 | %72 | yok (141) | aralıkta |
| Omeganite (Yetişkin) | %44 | %36 | %71 | %84 | yok (141) | aralıkta |
| Omegazar (Kadim) | %23 | %18 | %73 | %70 | yok (141) | Normal altında: **istisna** (ayar yetkisi yok; öneri kayıtta) |

Ayar turları (en çok iki; kullanıcı kararı 2026-12-12):

- **Alphanite:** 140 ayarsız Normal %76, Kolay %100. 1. tur bütün kollar sınırda (can/hasar 1,25, isabet +4, DC +5, AC +5) %19.
  2. tur A (can 1,2, hasar 1,25, isabet/DC/AC +3) Normal %42, Kolay %83 (destek 120 aynı) → **uygulandı**; B (can 1,2, hasar 1,2,
  isabet/DC/AC +2) Normal %50, Kolay %92.
- **Alphanair Kolay** (Normal aralıkta, ayar yok): destek 0 → %51 (Normal ile aynı), 80 → %91, 150 → %97. Uygulanan 80; öneri 40–50
  (ölçülmedi).
- **Omega yutması (141, 20 tohum izi, k18-fighter):** Genç 91 Bite isabeti → 25 kurtarma → 19 yutma (7 kurtarmayla çıkış, 5 kusma);
  Yetişkin 100 → 47 → 27 (1 çıkış, 6 kusma). 140'ta 30 tohumda 0 yutma.

## Not: GEM-IMZA-DOGRULA (2026-12-12, kural sürümü 140) — yüzücü yapay zekâsı: Lake Horse hızlı ölçümü

Yüzücü YZ değişikliği (140: menzilli tehditten yalnız kaçarken dalar ve batık kalır) bütün yüzücüleri etkiler. Hızlı ölçüm:
`npm run sim:liste -- 30 <senaryo> --seviye 5 --liste '{"lake-horse":5}' --kural-surumu 139|141` (standart parti, 5. seviye, tohum
1–30; 141'de Lake Horse için 140 ile aynı). Sütunlar: parti kazancı / zaman aşımı.

| Senaryo | 139 | 141 | Not |
|---|---|---|---|
| orman-heykel (Lake Horse'un kendi satırı) | %50 / %30 | **%70** / %3 | 100 tohumlu satır 139'da %59 (aralık altı); 141'de hedef %60–80'e girmesi bekleniyor |
| k29-batak-adalar | %17 / %30 | %47 / %3 | |
| k29-col-vaha | %27 / %7 | %13 / %3 | yüzücü artık yüzeyde savaşıyor; parti daha çok kaybediyor |
| k36-iskele | %0 / %0 | %0 / %0 | ×5 bu haritada parti için çok güçlü (değişmedi) |

Zaman aşımları %3'e indi: 139'daki "kazanılamayan" savaşların çoğu batıkta bekleyen yüzücüden. Liste ve veri değişmedi.

## Not: DENGE-SIFIR (2026-12-12, kural sürümü 138; dalda 137, birleştirmede TEMIZLIK-DND 137 aldı) — ejderha boss satırları, aralık dışı satır kalmadı

Ölçüm: `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı` (iki partinin ortalaması,
tohum 1–100, Normal ve Kolay). Kayıt `data/boss-denge-olcum.json` (`npx vite-node src/sim/bossDengeKaydet.ts`), kilit
`src/sim/bossDengeKilit.test.ts` (ölçüm koşturmaz; eksik, eski ayarlı, aralık dışı ya da Normal aile sırası bozuk satırda kırmızı).
Kuyruk `npm run sim:kuyruk` (dosya izleme kapalı, çöken iş yeniden denenir).
Birleştirme (birlesik, TEMIZLIK-DND 137) sonrası: element türlü saldırı ekleri artık yüzey tepkimesine girdiğinden (YAKINDA-SIFIR
`surfaces.ts`) su haritasındaki 7 renkli satır 100 tohumla yeniden ölçüldü: 6'sı aynı, Bronz Kadim Kolay %72 → %71; tablo güncel.

- **Başlangıç:** 60 satır × 2 zorluk = 120 değerin yaklaşık 79'u aralık dışında ya da 100 tohumla ölçülmemişti (renkli Normal 18,
  renkli Kolay 22, taş Normal 2 aralık dışı + 17'si yalnız 50 tohumla, taş Kolay 20). **Bitiş: 0** (Kızıl Genç %63 ve Gümüş Genç
  %64 görev maddesi 7 gereği değiştirilmedi; neden ve öneri `boss-denge-olcum.json` `istisna`).
- **Hedefler (yorum, DECISIONS.md DENGE-SIFIR):** renkli Normal Yavru %70–80, Genç %65–70, Yetişkin %50–65, Kadim %30–50; taş
  Normal Yavru %65–70, Genç %50–65, Yetişkin %30–50, Kadim %20–30; Kolay hepsinde %70–85; sınırlar dahil; Normal'de her aile/hatta
  Yavru > Genç > Yetişkin > Kadim (Kolay'da sıra zorunlu değil).
- **Kara:** yapay zekâ hatası (KARA-ARASTIR.md); 138'de düzeldi, bu yüzden bütün Yetişkin/Kadim renkli satırlar yeniden ayarlandı.
- **Kolay desteği** (`kolayDestek`, yalnız simülasyon): `geciciCan` savaş başı geçici HP, `kurtarmaAvantaji` kurtarma avantajı.
  Uyku/felç nefesli ailelerde (Pirinç, Gümüş) geçici HP etkisiz kaldı; Pirinç Yetişkin'de Kolay listesi küçüldü, Gümüş Kadim'de
  CON avantajı. Omegadrake'de kayıplar zaman aşımı (yer altına kaçış), çözüm Kolay haritası İskele.
- **Yavru yan yaratıkları:** Beyaz Yavru'ya 1 kurt, Altın Yavru'ya 2 kurt (harita/sayı adımları %15–30 sıçradı).
- **Binicili Alfa Genç:** `binici: gladiator` (Genç bağı çalışıyor), can ×1,4 → ×1,1.

| Aile/hat | Evre | Satır | Normal | Hedef | Kolay | Harita | Seviye | Normal listesi | Kolay farkı |
|---|---|---|---:|---|---:|---|---:|---|---|
| sigma | Yavru | Sigmatiny (Yavru) | %65 | %65–70 | %76 | k35-kasaba-demirci-tapinak | 5 | 1× sigmlet | destek {"geciciCan": 10} |
| sigma | Genç | Sigmanair (Genç) | %50 | %50–65 | %80 | k35-kasaba-demirci-tapinak | 10 | 1× sigmyr | destek {"geciciCan": 40} |
| sigma | Yetişkin | Sigmanite (Yetişkin) | %35 | %30–50 | %71 | k35-kasaba-demirci-tapinak | 15 | 1× sigmadrake | destek {"geciciCan": 60} |
| sigma | Kadim | Sigmazar (Kadim) | %26 | %20–30 | %78 | k35-kasaba-demirci-tapinak | 20 | 1× sigmawyrm | destek {"geciciCan": 300} |
| omega | Yavru | Omegatiny (Yavru) | %65 | %65–70 | %78 | orman-kemik | 5 | 1× omeglet | destek {"geciciCan": 10} |
| omega | Genç | Omeganair (Genç) | %58 | %50–65 | %72 (141) | orman-kemik | 10 | 1× omegyr | destek {"geciciCan": 20} |
| omega | Yetişkin | Omeganite (Yetişkin) | %36 (141) | %30–50 | %84 (141) | orman-kemik | 15 | 1× omegadrake | harita k36-iskele; destek {"geciciCan": 300} |
| omega | Kadim | Omegazar (Kadim) | %18 (141; istisna) | %20–30 | %70 (141) | orman-kemik | 20 | 1× omegawyrm | destek {"geciciCan": 300} |
| delta | Yavru | Deltatiny (Yavru) | %66 | %65–70 | %79 | k29-col-sutun-harabesi | 5 | 1× deltlet | destek {"geciciCan": 10} |
| delta | Genç | Deltanair (Genç) | %57 | %50–65 | %74 | k29-col-sutun-harabesi | 10 | 1× deltyr | destek {"geciciCan": 40} |
| delta | Yetişkin | Deltanite (Yetişkin) | %41 | %30–50 | %78 | k29-col-sutun-harabesi | 15 | 1× deltadrake | destek {"geciciCan": 80} |
| delta | Kadim | Deltazar (Kadim) | %26 | %20–30 | %78 | k29-col-sutun-harabesi | 20 | 1× deltawyrm | harita k35-kasaba-lagim; destek {"geciciCan": 30} |
| alpha | Yavru | Alphatiny (Yavru) | %62 (140; istisna) | %65–70 | %85 (140) | k29-batak-adalar | 5 | 1× alphlet | harita k29-col-vaha; destek {"geciciCan": 10} |
| alpha | Genç | Alphanair (Genç) | %51 (140) | %50–65 | %91 (140; istisna) | k29-batak-adalar | 10 | 1× alphyr, 1× alphlet | destek {"geciciCan": 80} (140; 139: 150); binici gladiator (iki zorluk) |
| alpha | Yetişkin | Alphanite (Yetişkin) | %42 (140, s140 ayarı) | %30–50 | %83 (140) | k29-batak-adalar | 15 | 1× alphadrake | destek {"geciciCan": 120} |
| alpha | Kadim | Alphazar (Kadim) | %24 (140) | %20–30 | %81 (140) | k29-batak-adalar | 20 | 1× alphawyrm | harita k29-col-vaha |
| gamma | Yavru | Gammatiny (Yavru) | %67 | %65–70 | %80 | k29-dag-karakol | 5 | 1× gamlet | destek {"geciciCan": 10} |
| gamma | Genç | Gammanair (Genç) | %58 | %50–65 | %71 | k29-dag-karakol | 10 | 1× gammyr | destek {"geciciCan": 20} |
| gamma | Yetişkin | Gammanite (Yetişkin) | %45 | %30–50 | %77 | k29-dag-karakol | 15 | 1× gammadrake | destek {"geciciCan": 80} |
| gamma | Kadim | Gammazar (Kadim) | %23 | %20–30 | %74 | k29-dag-karakol | 20 | 1× gammawyrm | destek {"geciciCan": 150} |
| black | Yavru | Kara ejderha (Yavru, SRD) | %75 | %70–80 | %80 | k29-batak-kamp | 4 | 6× black-dragon-wyrmling | destek {"geciciCan": 4} |
| black | Genç | Kara ejderha (Genç, SRD) | %68 | %65–70 | %81 | k29-batak-kamp | 7 | 3× young-black-dragon, 1× black-dragon-wyrmling | harita k29-batak-adalar; destek {"geciciCan": 10} |
| black | Yetişkin | Kara ejderha (Yetişkin, SRD) | %55 | %50–65 | %76 | k29-batak-kamp | 13 | 2× adult-black-dragon, 1× young-black-dragon | destek {"geciciCan": 100} |
| black | Kadim | Kara ejderha (Kadim, SRD) | %40 | %30–50 | %85 | k29-batak-kamp | 20 | 1× ancient-black-dragon, 3× adult-black-dragon | destek {"geciciCan": 100} |
| blue | Yavru | Mavi ejderha (Yavru, SRD) | %75 | %70–80 | %83 | k29-col-kanyon-nehri | 5 | 5× blue-dragon-wyrmling | destek {"geciciCan": 3} |
| blue | Genç | Mavi ejderha (Genç, SRD) | %67 | %65–70 | %78 | k29-col-sutun-harabesi | 7 | 1× young-blue-dragon, 5× blue-dragon-wyrmling | destek {"geciciCan": 10} |
| blue | Yetişkin | Mavi ejderha (Yetişkin, SRD) | %60 | %50–65 | %78 | col | 13 | 1× adult-blue-dragon, 2× young-blue-dragon, 3× blue-dragon-wyrmling | destek {"geciciCan": 20} |
| blue | Kadim | Mavi ejderha (Kadim, SRD) | %43 | %30–50 | %84 | col | 20 | 1× ancient-blue-dragon, 2× adult-blue-dragon | destek {"geciciCan": 100} |
| green | Yavru | Yeşil ejderha (Yavru, SRD) | %75 | %70–80 | %80 | orman-gece | 4 | 4× green-dragon-wyrmling | destek {"geciciCan": 4} |
| green | Genç | Yeşil ejderha (Genç, SRD) | %65 | %65–70 | %78 | orman-kemik | 7 | 2× young-green-dragon, 2× green-dragon-wyrmling | harita orman |
| green | Yetişkin | Yeşil ejderha (Yetişkin, SRD) | %55 | %50–65 | %83 | orman | 13 | 2× adult-green-dragon, 1× green-dragon-wyrmling | destek {"geciciCan": 40} |
| green | Kadim | Yeşil ejderha (Kadim, SRD) | %38 | %30–50 | %78 | orman | 20 | 1× ancient-green-dragon, 2× adult-green-dragon, 1× green-dragon-wyrmling | liste 1× ancient-green-dragon, 1× adult-green-dragon, 2× young-green-dragon; destek {"geciciCan": 40} |
| red | Yavru | Kızıl ejderha (Yavru, SRD) | %80 | %70–80 | %81 | k29-dag-karakol | 3 | 2× red-dragon-wyrmling | destek {"geciciCan": 2} |
| red | Genç | Kızıl ejderha (Genç, SRD) | %63 (istisna) | %65–70 | %85 | volkan | 7 | 1× young-red-dragon, 2× red-dragon-wyrmling | seviye 8 |
| red | Yetişkin | Kızıl ejderha (Yetişkin, SRD) | %52 | %50–65 | %74 | derin-lav | 13 | 1× adult-red-dragon, 3× red-dragon-wyrmling | destek {"geciciCan": 40} |
| red | Kadim | Kızıl ejderha (Kadim, SRD) | %34 | %30–50 | %76 | volkan | 20 | 1× ancient-red-dragon, 1× young-red-dragon, 2× red-dragon-wyrmling | liste 1× ancient-red-dragon, 1× young-red-dragon; destek {"geciciCan": 60} |
| white | Yavru | Beyaz ejderha (Yavru, SRD) | %77 | %70–80 | %83 | k29-buzul-kayalik | 4 | 4× white-dragon-wyrmling, 1× wolf | destek {"geciciCan": 4} |
| white | Genç | Beyaz ejderha (Genç, SRD) | %66 | %65–70 | %78 | k29-buzul-kamp | 7 | 2× young-white-dragon | liste 1× young-white-dragon, 4× white-dragon-wyrmling |
| white | Yetişkin | Beyaz ejderha (Yetişkin, SRD) | %59 | %50–65 | %70 | k29-buzul-kamp | 13 | 1× adult-white-dragon, 2× young-white-dragon | destek {"geciciCan": 40} |
| white | Kadim | Beyaz ejderha (Kadim, SRD) | %36 | %30–50 | %71 | k29-buzul-tapinak | 20 | 1× ancient-white-dragon, 1× adult-white-dragon, 3× young-white-dragon | liste 1× ancient-white-dragon, 1× adult-white-dragon, 1× young-white-dragon; harita k29-buzul-tapinak |
| brass | Yavru | Pirinç ejderha (Yavru, SRD) | %72 | %70–80 | %82 | col | 3 | 6× brass-dragon-wyrmling | destek {"geciciCan": 4} |
| brass | Genç | Pirinç ejderha (Genç, SRD) | %68 | %65–70 | %78 | col | 7 | 2× young-brass-dragon | seviye 8 |
| brass | Yetişkin | Pirinç ejderha (Yetişkin, SRD) | %59 | %50–65 | %85 | k29-col-vaha | 13 | 1× adult-brass-dragon, 3× young-brass-dragon | liste 1× adult-brass-dragon, 2× young-brass-dragon; destek {"geciciCan": 10} |
| brass | Kadim | Pirinç ejderha (Kadim, SRD) | %36 | %30–50 | %85 | col | 20 | 1× ancient-brass-dragon, 1× adult-brass-dragon, 2× young-brass-dragon | liste 1× ancient-brass-dragon |
| bronze | Yavru | Bronz ejderha (Yavru, SRD) | %73 | %70–80 | %83 | k36-iskele | 4 | 4× bronze-dragon-wyrmling | destek {"geciciCan": 4} |
| bronze | Genç | Bronz ejderha (Genç, SRD) | %65 | %65–70 | %82 | k36-dis-halka | 7 | 1× young-bronze-dragon, 5× bronze-dragon-wyrmling | harita k36-iskele |
| bronze | Yetişkin | Bronz ejderha (Yetişkin, SRD) | %53 | %50–65 | %81 | bronz-liman | 13 | 2× adult-bronze-dragon, 5× young-bronze-dragon | liste 3× adult-bronze-dragon; destek {"geciciCan": 60} |
| bronze | Kadim | Bronz ejderha (Kadim, SRD) | %36 | %30–50 | %71 | bronz-deniz-ada | 20 | 1× ancient-bronze-dragon, 1× adult-bronze-dragon, 1× young-bronze-dragon, 2× bronze-dragon-wyrmling | liste 1× ancient-bronze-dragon, 1× adult-bronze-dragon, 2× young-bronze-dragon; destek {"geciciCan": 150} |
| copper | Yavru | Bakır ejderha (Yavru, SRD) | %71 | %70–80 | %83 | k29-dag-kayalik | 3 | 7× copper-dragon-wyrmling | destek {"geciciCan": 4} |
| copper | Genç | Bakır ejderha (Genç, SRD) | %69 | %65–70 | %85 | k29-dag-nobetci | 7 | 3× young-copper-dragon, 2× copper-dragon-wyrmling | liste 3× young-copper-dragon, 1× copper-dragon-wyrmling |
| copper | Yetişkin | Bakır ejderha (Yetişkin, SRD) | %61 | %50–65 | %79 | k29-dag-nobetci | 13 | 1× adult-copper-dragon, 5× young-copper-dragon | destek {"geciciCan": 40} |
| copper | Kadim | Bakır ejderha (Kadim, SRD) | %40 | %30–50 | %82 | k29-dag-nobetci | 20 | 1× ancient-copper-dragon, 1× adult-copper-dragon, 3× young-copper-dragon | liste 1× ancient-copper-dragon, 1× adult-copper-dragon, 1× young-copper-dragon; destek {"geciciCan": 60} |
| gold | Yavru | Altın ejderha (Yavru, SRD) | %75 | %70–80 | %84 | k34-kasaba-han | 5 | 4× gold-dragon-wyrmling, 2× wolf | destek {"geciciCan": 5} |
| gold | Genç | Altın ejderha (Genç, SRD) | %67 | %65–70 | %79 | k34-kale-ic-avlu | 7 | 1× young-gold-dragon, 3× gold-dragon-wyrmling | harita k34-kale-onu |
| gold | Yetişkin | Altın ejderha (Yetişkin, SRD) | %55 | %50–65 | %79 | k34-kasaba-han | 13 | 1× adult-gold-dragon | harita col |
| gold | Kadim | Altın ejderha (Kadim, SRD) | %38 | %30–50 | %73 | col | 20 | 1× ancient-gold-dragon, 1× gold-dragon-wyrmling | liste 1× ancient-gold-dragon; harita k34-kale-ic-avlu; destek {"geciciCan": 40} |
| silver | Yavru | Gümüş ejderha (Yavru, SRD) | %73 | %70–80 | %82 | k29-buzul-kayalik | 3 | 3× silver-dragon-wyrmling | destek {"geciciCan": 4} |
| silver | Genç | Gümüş ejderha (Genç, SRD) | %64 (istisna) | %65–70 | %78 | k29-buzul-tapinak | 7 | 1× young-silver-dragon, 3× silver-dragon-wyrmling | liste 1× young-silver-dragon, 2× silver-dragon-wyrmling |
| silver | Yetişkin | Gümüş ejderha (Yetişkin, SRD) | %57 | %50–65 | %70 | k29-buzul-tapinak | 13 | 1× adult-silver-dragon, 1× young-silver-dragon | destek {"geciciCan": 40} |
| silver | Kadim | Gümüş ejderha (Kadim, SRD) | %31 | %30–50 | %76 | k29-buzul-tapinak | 20 | 1× ancient-silver-dragon | destek {"kurtarmaAvantaji": ["con"], "geciciCan": 400} |

## Not: TEMIZLIK-DND C kalanları (2026-12-12, kural sürümü 139) — Korkuluk başarıda bağışıklık

Komut: `npx vite-node src/sim/yeniDengeRun.ts -- 100 --id scarecrow --zorluk normal` (tohum 1–100). Korkutan Bakış SRD Dreadful
Glare kalıbına çekildi (başarılı kurtaran savaş boyunca bağışık; DECISIONS.md "TEMIZLIK-DND C kalanları"). Liste, senaryo ve
canavar verisi aynı.

| Kimlik | Senaryo | Parti | Zorluk | Liste | Önce (137) | Sonra (139) | Ölüm | Tur | Hedef | Durum |
|---|---|---|---|---|---|---|---|---|---|---|
| scarecrow | orman | standart 1 | Normal | scarecrow ×8 | %88 | %83 | 0 | 7,9 | %60–80 | aralık üstü; **istisna** (kullanıcı kararı 2026-12-12: kabul, olduğu gibi kalır) |

## Not: TEMIZLIK-DND C (2026-12-11, kural sürümü 137 değişmedi) — 35 yeni yaratığın dengesi

Komut: `npx vite-node src/sim/yeniDengeRun.ts -- 100 [--id a,b] [--zorluk normal|kolay]` (tohum 1–100, iki taraf yapay zekâ).
Satırlar `data/sim-yeni.json` (senaryo, parti, parti seviyesi, Normal ve boss için Kolay düşman listesi). Hedef: sıradan yaratık
%60–80; boss Normal %45–65, Kolay %70–85. Ayar yalnız bu listelerle: adet, parti seviyesi ve gerekince senaryonun SRD
eşlikçileri. `data/monsters.json`, `data/canavarlar-yeni.json` ve üretici (`scripts/yeni-canavarlar.mjs`) sayıları değişmedi.
Arama kipleri (`--ara` adet, `--ince` parti seviyesi, `--liste` eşlikçili deneme) 24 tohumla öneri verir; tablodaki "Son"
sütunu seçilen listenin 100 tohumlu ölçümüdür. Parti: seviye 1–5 `standart`, 7–20 `boss-hedef`.

İlk ölçüm (eski tek kopya listeler, 100 tohum): 35 satırın 32'si hedefin üstündeydi (çoğu %96–100), Orc Hornblower aralıkta (%68),
Koro-yi Nisyan altında (%6), Yâr-ı Kadim %84 ama 16 zaman aşımıyla geçersizdi: kılık (Old Friend) hedef sayımını bozuyordu;
Aşama B'nin düzeltmesinden sonra ölçüldü (DECISIONS.md TEMIZLIK-DND B, "Aşama C ölçümünün yakaladığı düzeltme").

Sonuç: 53 satırın (35 Normal + 18 Kolay) 48'i aralıkta, 5'i dışında.

| Yaratık | Rol | Senaryo | Parti | Zorluk | Liste | İlk | Son (100) | Zaman aşımı | Tur | Hedef | Durum | Yapılan işlem |
|---|---|---|---|---|---|---:|---:|---:|---:|---|---|---|
| scarecrow | pusu | orman | standart 1 | Normal | scarecrow ×8 | 100% | 88% | 0 | 7.6 | %60–80 | aralık **üstü** | liste scarecrow ×2 → scarecrow ×8; senaryo orman-yolu-pusu → orman |
| orc-hornblower | destek | orman-ork | standart 1 | Normal | orc-hornblower ×2 | 68% | 68% | 0 | 4.6 | %60–80 | aralıkta | — |
| snatcher | kacak | orman-yolu-pusu | standart 3 | Normal | snatcher ×7 | 100% | 79% | 2 | 10.2 | %60–80 | aralıkta | liste snatcher ×2 → snatcher ×7 |
| yeti | siradan | k29-buzul-kamp | standart 3 | Normal | yeti ×3 | 89% | 60% | 1 | 8.9 | %60–80 | aralıkta | liste yeti ×2 → yeti ×3 |
| quill-pard | suru | k29-dag-karakol | standart 5 | Normal | quill-pard ×3, bandit ×5 | 93% | 67% | 0 | 6.9 | %60–80 | aralıkta | liste quill-pard ×3 → quill-pard ×3, bandit ×5 |
| lake-horse | pusu | orman-heykel | standart 5 | Normal | lake-horse ×5 | 98% | 59% | 28 | 13.7 | %60–80 | aralık **altı** | liste lake-horse ×3 → lake-horse ×5 |
| bone-serpent | pusu | derin-mezar | standart 5 | Normal | bone-serpent ×3, skeleton ×3 | 95% | 78% | 3 | 9.1 | %60–80 | aralıkta | liste bone-serpent ×2 → bone-serpent ×3, skeleton ×3 |
| bukrek-yavrusu | pusu | col | standart 5 | Normal | bukrek-yavrusu ×4 | 100% | 69% | 0 | 8 | %60–80 | aralıkta | liste bukrek-yavrusu ×2 → bukrek-yavrusu ×4 |
| ice-lurker | pusu | k29-buzul-acik | standart 5 | Normal | ice-lurker ×4, wolf ×2 | 100% | 69% | 0 | 8.3 | %60–80 | aralıkta | liste ice-lurker ×2 → ice-lurker ×4, wolf ×2 |
| ash-reptile | suru | volkan | boss-hedef 7 | Normal | ash-reptile ×8 | 100% | 75% | 13 | 16.5 | %60–80 | aralıkta | liste ash-reptile ×2 → ash-reptile ×8 |
| nazire | tekil | orman-yolu-pusu | boss-hedef 7 | Normal | nazire ×5 | 100% | 80% | 0 | 8.7 | %60–80 | aralıkta | liste nazire ×2 → nazire ×5 |
| mora-company | boluk | k34-kale-onu | boss-hedef 7 | Normal | mora-company ×3 | 97% | 67% | 0 | 7.1 | %60–80 | aralıkta | liste mora-company ×2 → mora-company ×3 |
| moss-giant | tekil | k29-batak-kamp | boss-hedef 8 | Normal | moss-giant ×4, giant-toad ×3 | 100% | 73% | 0 | 8.3 | %60–80 | aralıkta | liste moss-giant ×2 → moss-giant ×4, giant-toad ×3 |
| yar-i-kadim | tekil | orman-oduncu | boss-hedef 9 | Normal | yar-i-kadim ×3, bandit-captain ×2 | 84% | 57% | 0 | 7.2 | %60–80 | aralık **altı** | liste yar-i-kadim ×2 → yar-i-kadim ×3, bandit-captain ×2 |
| han-i-yagma | boss | k34-kasaba-han | boss-hedef 7 | Normal | han-i-yagma ×4 | 100% | 46% | 1 | 9.3 | %45–65 | aralıkta | liste han-i-yagma ×1 → han-i-yagma ×4 |
| han-i-yagma | boss | k34-kasaba-han | boss-hedef 8 | Kolay | han-i-yagma ×4 | — | 85% | 0 | 7.9 | %70–85 | aralıkta | Kolay satırı eklendi |
| drowned-crew | boluk | k29-col-gemi-enkazi | boss-hedef 9 | Normal | drowned-crew ×6 | 100% | 68% | 0 | 8.5 | %60–80 | aralıkta | liste drowned-crew ×2 → drowned-crew ×6 |
| bone-keeper | boss | orman-kemik | boss-hedef 9 | Normal | bone-keeper ×2, ghoul ×3 | 99% | 66% | 0 | 7.2 | %45–65 | aralık **üstü** | liste bone-keeper ×1 → bone-keeper ×2, ghoul ×3; parti seviyesi 8 → 9 |
| bone-keeper | boss | orman-kemik | boss-hedef 9 | Kolay | bone-keeper ×2 | — | 83% | 0 | 6.7 | %70–85 | aralıkta | Kolay satırı eklendi |
| statue-golem | boss | k29-col-sutun-harabesi | boss-hedef 9 | Normal | statue-golem ×2 | 100% | 58% | 0 | 6.1 | %45–65 | aralıkta | liste statue-golem ×1 → statue-golem ×2; parti seviyesi 8 → 9 |
| statue-golem | boss | k29-col-sutun-harabesi | boss-hedef 10 | Kolay | statue-golem ×2 | — | 83% | 0 | 5.7 | %70–85 | aralıkta | Kolay satırı eklendi |
| mire-catfish | pusu | k29-batak-kamp | boss-hedef 10 | Normal | mire-catfish ×3, giant-frog ×2 | 94% | 78% | 0 | 8.7 | %60–80 | aralıkta | liste mire-catfish ×2 → mire-catfish ×3, giant-frog ×2 |
| cursed-gladiator | boss | k29-dag-karakol | boss-hedef 10 | Normal | cursed-gladiator ×2 | 100% | 65% | 0 | 6.8 | %45–65 | aralıkta | liste cursed-gladiator ×1 → cursed-gladiator ×2; parti seviyesi 9 → 10 |
| cursed-gladiator | boss | k29-dag-karakol | boss-hedef 11 | Kolay | cursed-gladiator ×2 | — | 85% | 0 | 6 | %70–85 | aralıkta | Kolay satırı eklendi |
| cursed-king | boss | k29-col-sutun-harabesi | boss-hedef 10 | Normal | cursed-king ×2, minotaur-skeleton ×2 | 100% | 62% | 0 | 7.4 | %45–65 | aralıkta | liste cursed-king ×1 → cursed-king ×2, minotaur-skeleton ×2 |
| cursed-king | boss | k29-col-sutun-harabesi | boss-hedef 10 | Kolay | cursed-king ×2 | — | 76% | 0 | 7.1 | %70–85 | aralıkta | Kolay satırı eklendi |
| zulmet | boss | derin-mezar | boss-hedef 11 | Normal | zulmet ×2 | 100% | 57% | 0 | 4.4 | %45–65 | aralıkta | liste zulmet ×1 → zulmet ×2; parti seviyesi 10 → 11 |
| zulmet | boss | derin-mezar | boss-hedef 12 | Kolay | zulmet ×2 | — | 73% | 1 | 4.9 | %70–85 | aralıkta | Kolay satırı eklendi |
| hullworm | tekil | k29-col-gemi-enkazi | boss-hedef 11 | Normal | hullworm ×4 | 100% | 73% | 0 | 6.2 | %60–80 | aralıkta | liste hullworm ×2 → hullworm ×4; parti seviyesi 12 → 11 |
| cursed-oathbreaker | boss | orman-yolu-pusu | boss-hedef 9 | Normal | cursed-oathbreaker ×2 | 100% | 61% | 0 | 7.4 | %45–65 | aralıkta | liste cursed-oathbreaker ×1 → cursed-oathbreaker ×2; parti seviyesi 10 → 9 |
| cursed-oathbreaker | boss | orman-yolu-pusu | boss-hedef 10 | Kolay | cursed-oathbreaker ×2 | — | 87% | 0 | 6.5 | %70–85 | aralık **üstü** | Kolay satırı eklendi |
| taht-i-yagma | boss | k34-kale-taht-salonu | boss-hedef 11 | Normal | taht-i-yagma ×2 | 99% | 56% | 0 | 4.6 | %45–65 | aralıkta | liste taht-i-yagma ×1 → taht-i-yagma ×2; parti seviyesi 10 → 11 |
| taht-i-yagma | boss | k34-kale-taht-salonu | boss-hedef 13 | Kolay | taht-i-yagma ×2, knight ×3 | — | 82% | 0 | 4.3 | %70–85 | aralıkta | Kolay satırı eklendi |
| leech-mother | boss | k29-batak-kamp | boss-hedef 8 | Normal | leech-mother ×2 | 100% | 46% | 7 | 11.4 | %45–65 | aralıkta | liste leech-mother ×1 → leech-mother ×2; parti seviyesi 10 → 8 |
| leech-mother | boss | k29-batak-kamp | boss-hedef 9 | Kolay | leech-mother ×2, giant-toad ×2 | — | 79% | 4 | 8.6 | %70–85 | aralıkta | Kolay satırı eklendi |
| cursed-executioner | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 10 | Normal | cursed-executioner ×2, knight ×2 | 100% | 51% | 0 | 10.5 | %45–65 | aralıkta | liste cursed-executioner ×1 → cursed-executioner ×2, knight ×2; parti seviyesi 11 → 10 |
| cursed-executioner | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 10 | Kolay | cursed-executioner ×2 | — | 70% | 0 | 10.7 | %70–85 | aralıkta | Kolay satırı eklendi |
| efsunbaga | boss | k29-buzul-kamp | boss-hedef 13 | Normal | efsunbaga ×3 | 100% | 61% | 1 | 8.4 | %45–65 | aralıkta | liste efsunbaga ×1 → efsunbaga ×3; parti seviyesi 11 → 13 |
| efsunbaga | boss | k29-buzul-kamp | boss-hedef 15 | Kolay | efsunbaga ×3 | — | 85% | 1 | 8.1 | %70–85 | aralıkta | Kolay satırı eklendi |
| horned-huntsman | boss | orman | boss-hedef 15 | Normal | horned-huntsman ×2 | 100% | 52% | 10 | 8.8 | %45–65 | aralıkta | liste horned-huntsman ×1 → horned-huntsman ×2; parti seviyesi 11 → 15 |
| horned-huntsman | boss | orman | boss-hedef 17 | Kolay | horned-huntsman ×2, troll ×1 | — | 76% | 11 | 8.7 | %70–85 | aralıkta | Kolay satırı eklendi |
| cursed-judge | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 15 | Normal | cursed-judge ×2 | 96% | 56% | 0 | 6 | %45–65 | aralıkta | liste cursed-judge ×1 → cursed-judge ×2; parti seviyesi 12 → 15 |
| cursed-judge | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 17 | Kolay | cursed-judge ×2 | — | 71% | 0 | 5.6 | %70–85 | aralıkta | Kolay satırı eklendi |
| maelstrom-maw | boss | k29-col-gemi-enkazi | boss-hedef 7 | Normal | maelstrom-maw ×3 | 100% | 50% | 6 | 17 | %45–65 | aralıkta | liste maelstrom-maw ×1 → maelstrom-maw ×3; parti seviyesi 12 → 7 |
| maelstrom-maw | boss | k29-col-gemi-enkazi | boss-hedef 7 | Kolay | maelstrom-maw ×2, giant-scorpion ×2 | — | 75% | 0 | 13.7 | %70–85 | aralıkta | Kolay satırı eklendi |
| walking-grove | boss | orman | boss-hedef 9 | Normal | walking-grove ×4 | 100% | 54% | 0 | 10.1 | %45–65 | aralıkta | liste walking-grove ×1 → walking-grove ×4; parti seviyesi 12 → 9 |
| walking-grove | boss | orman | boss-hedef 10 | Kolay | walking-grove ×4 | — | 83% | 1 | 8.8 | %70–85 | aralıkta | Kolay satırı eklendi |
| cursed-jailer | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 12 | Normal | cursed-jailer ×3 | 100% | 58% | 0 | 9.6 | %45–65 | aralıkta | liste cursed-jailer ×1 → cursed-jailer ×3; parti seviyesi 13 → 12 |
| cursed-jailer | boss | k34-beyaz-sehir-dis-kapi | boss-hedef 13 | Kolay | cursed-jailer ×3 | — | 81% | 0 | 8.6 | %70–85 | aralıkta | Kolay satırı eklendi |
| koro-yi-nisyan | boss | k35-kasaba-lagim | boss-hedef 17 | Normal | koro-yi-nisyan ×1 | 6% | 59% | 0 | 9.4 | %45–65 | aralıkta | parti seviyesi 14 → 17 |
| koro-yi-nisyan | boss | k35-kasaba-lagim | boss-hedef 18 | Kolay | koro-yi-nisyan ×1 | — | 70% | 1 | 10.1 | %70–85 | aralıkta | Kolay satırı eklendi |
| gonca-i-bukrek | buyukBoss | col | boss-hedef 20 | Normal | gonca-i-bukrek ×1, bukrek-yavrusu ×6 | 91% | 64% | 0 | 4.2 | %45–65 | aralıkta | liste gonca-i-bukrek ×1 → gonca-i-bukrek ×1, bukrek-yavrusu ×6 |
| gonca-i-bukrek | buyukBoss | col | boss-hedef 20 | Kolay | gonca-i-bukrek ×1, bukrek-yavrusu ×3 | — | 81% | 0 | 3.8 | %70–85 | aralıkta | Kolay satırı eklendi |

Aralık dışı satırlar ve yapılan işlem:

| Satır | Son | Hedef | Yapılan işlem / neden |
|---|---:|---|---|
| Scarecrow Normal | %88 | %60–80 | Adet ×2 → ×8 (yeterli değil; ×2–×8 arası %92–100). Senaryo `orman-yolu-pusu` (31×17) → `orman` (15×7): geniş haritada yapay zekâ çoğu turu yürümeye ve Dash'e harcıyordu. 3 savaşın komut dökümü: 88 yürüme, 59 Dash, 28 Terrifying Glare, 9 saldırı. Liste ile kapanmıyor → **kullanıcı kararı** (aşağıda). |
| Lake Horse Normal | %59 | %60–80 | ×3 → ×5. 100 savaşın 28'i zaman aşımı: atlar derin suda batık (−5 ft) kalıyor, partinin ayakta kalan menzilli üyeleri uzak köşede bekliyor, iki taraf birbirine ulaşmıyor (yapay zekânın K73e "tehdit sürerken batık kal" kuralı). Zaman aşımı sayılmazsa parti %82 kazanıyor. Liste ile kapanmıyor → **kullanıcı kararı**. |
| Yâr-ı Kadim Normal | %57 | %60–80 | ×3 %83, ×4 %41; ×3 + 1 Bandit Captain %84, ×3 + 2 Bandit Captain %57 (seçilen; ortaya en yakın). Tam adım kaba; 3 puan altında bırakıldı. |
| Bone Keeper Normal | %66 | %45–65 | ×1 → ×2 + 3 Ghoul (×2 %83; ×2 + 2 Ghoul %67, ×2 + 1 Wight + 2 Ghoul %66; @8'de ×2 %29). 1 puan üstünde bırakıldı. |
| Cursed Oathbreaker Kolay | %87 | %70–85 | @9 %61, @10 %87; ×2 + 1 Dire Wolf @10 %93 (tohum oynaklığı). 2 puan üstünde bırakıldı. |

Kaba adımlar ve gözlemler:
- **Tek boss ↔ çift boss:** boss-hedef partisi tek bossu neredeyse her zaman yeniyor (ilk ölçüm %91–100); ikinci kopya kazanmayı
  çoğu satırda %40–60'a düşürüyor, üçüncü kopya %8–40'a. Bu yüzden boss satırlarının hepsi ×2 ya da ×3, ara değerler SRD eşlikçisiyle
  (Cursed King ×1 + 2/4 Minotaur Skeleton %95/%92 ama ×2 + 2 Minotaur Skeleton @10 %62; Cursed Executioner ×1 + 2 Knight %99, ×2 + 2
  Knight @10 %51). Tasarımdaki tek boss karşılaşması bu partiyle hedefe oturmuyor.
- **17. seviye sıçraması:** Horned Huntsman ×2 @14/@15/@16 %43/%52/%50, @17 %96 (9. seviye büyüler); Kolay satırı ×2 + 1 Troll @17
  (%76, 11 zaman aşımı: Troll yenilenmesi). ×2 + 2 Troll %52 (12 zaman aşımı), ×3 @17 %37.
- **Maelstrom Maw:** hızı 5 ft, Gemi Enkazı'nda menzilli parti uzaktan bitiriyor; ×2 @7 (en alt boss-hedef seviyesi) %96, ×3 %67, ×4 %8.
- **Ash Reptile:** aralıkta ama 13 zaman aşımı (volkan haritası, 16,5 tur ortalama).
- **Walking Grove:** ateş zayıflığı alan ateş büyülerini belirleyici yapıyor: ×1 @12 %100, ×4 @12 %100, ×4 @10 %79, ×4 @9 %42.

Living Inn / Living Throne mobilya hasarı (tur başı imzası; `map_effect` toplamı, 12 tohum; kalp/taht can havuzu Aşama B'deki gibi):

| Satır | Parti kazanma | Tur | Mobilya hasarı (savaş / tur) | Partinin can kaybındaki payı | Parti en yüksek canına oranı |
|---|---:|---:|---|---:|---:|
| Han-ı Yağma ×1 @7 | %100 | 2,8 | 19,8 / 7,1 | %100 | %9 |
| Han-ı Yağma ×4 @7 | %42 | 7,7 | 287,8 / 37,5 | %95 | %130 |
| Taht-ı Yağma ×1 @11 | %100 | 2,6 | 94,8 / 36,7 | %74 | %25 |
| Taht-ı Yağma ×2 @11 | %50 | 4,5 | 352,6 / 78,4 | %73 | %94 |

Mobilya her iki yaratığın hasarının çoğunu veriyor; ısırık/dil saldırıları hızı 0 olan mekâna giren olmadığı için nadiren değiyor.
Tek kopya 2,6–2,8 turda düşüyor: bütün can tek hedefte (kalp/taht), parti ona yükleniyor. Han'ın mobilya zarı Taht'ınkinin
yaklaşık beşte biri. → **kullanıcı kararı** (aşağıda).

Kullanıcı kararı bekleyenler (veri ya da yapay zekâ değişikliği; bu görevde yapılmadı):
1. **Han-ı Yağma mobilya zarı:** üreticide yaklaşık ×4–5 (Taht'ın düzeyine); ya da tek kopyalı karşılaşma tasarımından vazgeçmek.
   Değişiklik sürümlü katman ister (yeniImza veriyi çalışma anında okuyor; eski kayıt/replay aynı kalmalı).
2. **Scarecrow Terrifying Glare:** her turun eylemi yerine Recharge ya da bonus eylem (üreticide); ya da daha büyük adet.
3. **Lake Horse / su altı:** yapay zekâ (K73e) batık kalmayı, ulaşılabilir rakip yokken sonlandırmalı (sürümlü YZ değişikliği; bütün
   yüzücü canavarları etkiler).
4. **Tek boss karşılaşmaları:** boss satırları bu partiyle ×2–×3 kopya ya da eşlikçi istiyor; tek boss isteniyorsa yaratık değerleri
   (can/hasar) üreticide yükseltilmeli.
5. **Walking Grove ateş zayıflığı:** dirence çevirmek ya da bırakmak (ateş büyüsü taşıyan partide çok kolay).

## Not: ARIF-BUILD (2026-12-11, kural sürümü 136, değişmedi): Arif Hitabet bölünmeleri

Arif ve boss-hedef partisinin üç üyesi (bh-bor, bh-tavi, bh-mira) 11. ve 20. seviyede, 4 senaryoda 100 tohumla ölçüldü. Altı
bölünme, 4800 savaş. Kazanma: 11. seviyede %87–94, 20. seviyede %71–86. Mağara 20 bütün bölünmelerde aralık altında (%31–68);
Lich ve Mummy Lord, Forest Gnome'un ateş kurtarma dezavantajı. Tablo ve yöntem `harita/belgeler/ARIF-BUILD.md`.
Düşman listeleri değiştirilmedi.

## Not: RENKLI-KADIM-DENGE-2 (2026-12-10, kural sürümü değişmedi) — renkli ejderha boss satırları, ikinci tur önce/sonra

Komut ve tohumlar RENKLI-KADIM-DENGE'deki gibi: `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal|kolay`
(tohum 1–100, iki partinin ortalaması). Ayar yalnız eşlikçi listesi, harita ve (yalnız Kolay'da) parti seviyesiyle; SRD verisi,
efsanevi veri, gem dosyaları, kural sürümü ve kayıt sürümü değişmedi. Harita taramaları 40 tohum, seçilen satır 100 tohum.
`sim:boss`a `--seviye N` ve satırda isteğe bağlı `kolaySenaryo` / `kolaySeviye` eklendi (Normal satır aynı kalır).
Ölçümler kural sürümü 134 üstünde; birlesik'e girerken gelen 135 (GEM-TAM Faz 3) yalnız taş ejderhalarını değiştiriyor, yeniden ölçülmedi.

### Normal: değişen satırlar (önce → sonra)

| Ejderha | Sv | Önce harita | Önce | Sonra harita | Sonra F | Sonra W | Sonra ort | Ort. tur | Aynı ailenin Yetişkin'i | Hedef |
|---|---:|---|---:|---|---:|---:|---:|---|---:|---|
| Yeşil Genç | 7 | orman | 78% | orman-kemik (Kemik Açıklığı) | 68% | 62% | **65%** | 7.3/7.5 | 63% | ✓ |
| Altın Genç | 7 | k34-kale-onu | 79% | k34-kale-ic-avlu (Kale Avlusu) | 66% | 67% | **67%** | 7.6/7.7 | 62% | ✓ |
| Bronz Genç | 7 | k36-iskele | 82% | k36-dis-halka (Dış Halka) | 57% | 73% | **65%** | 8.6/7.6 | 58% | ✓ |
| Beyaz Kadim | 20 | k29-buzul-kamp | 26% | k29-buzul-kayalik (Buzul Kayalık) | 30% | 32% | **31%** | 7.3/6.9 | 59% | ✓ |
| Mavi Genç | 7 | col | 74% | col (değişmedi) | 70% | 77% | **74%** | 6.4/6.5 | 60% | aralık üstü |

Listeler değişmedi (Yeşil Genç 2 Genç + 2 Yavru, Altın Genç 1 Genç + 3 Yavru, Bronz Genç 1 Genç + 5 Yavru, Beyaz Kadim 2 Yetişkin, Mavi Genç 1 Genç + 4 Yavru).
Aile sırası korunuyor (Genç ≥ Yetişkin, Beyaz Kadim ≤ Beyaz Yetişkin).

Harita taramaları (40 tohum, aynı liste):

- **Mavi Genç:** Sütun Harabesi %79, Kanyon Nehri %87, Gemi Enkazı %88, Yeraltı Nehri %92 (hepsi Çöl'den kolay); Dış Halka %49
  (temaya uymuyor ve Yetişkin'in %60'ının altında). Uygun harita yok, `col` kaldı.
- **Yeşil Genç:** Orman gece %57, Kemik Açıklığı %68 (100 t.: %65), Oduncu Kampı %89.
- **Altın Genç:** Kale Avlusu %64 (100 t.: %67), Saray Avlusu %93, Taht Salonu %49; Kale Önü önceki ölçümde %79.
- **Bronz Genç:** Kanyon Nehri %99, Heykel Gölü %100, Bataklık Adaları %99, Yeraltı Nehri %100, Müdür Kulesi %99, Hücre Platformu %93,
  Dış Halka %74 (100 t.: %65).
- **Beyaz Kadim (2 Yetişkin):** Buzul Kayalık %36 (100 t.: %31), Buzul Tapınağı %34 (100 t.: %29); 1 Yetişkin + 1 Genç Kayalık'ta %89,
  Tapınak'ta %71. Açık Buzul kullanılmadı (önceki ölçüm %100).

### Kara: hazırlıksız kol (`--kol dirençsiz`, solo, k29-batak-kamp, 100 tohum)

| Ejderha | Sv | Hazırlıklı ort | Hazırlıksız F | Hazırlıksız W | Hazırlıksız ort | Ort. tur | Hedef |
|---|---:|---:|---:|---:|---:|---|---|
| Kara Yavru | 3 | 100% | 100% | 100% | **100%** | 1.6/1.6 | ✓ (ölçüm) |
| Kara Genç | 7 | 100% | 100% | 100% | **100%** | 2.9/2.9 | aralık üstü |
| Kara Yetişkin | 13 | 100% | 100% | 100% | **100%** | 3.3/3.3 | aralık üstü |
| Kara Kadim | 20 | 100% | 100% | 100% | **100%** | 5.4/5.3 | aralık üstü |

Hazırlıksız kol hedefe yakın değil: asit direnci olmadan da %100 ve savaşlar 3–5 turda bitiyor. Sonuç direnç hazırlığından gelmiyor;
Kara ayarsız bırakıldı (önceki notta 3–4 kopya yığınıyla basamak atlıyordu) ve yerleştirme önerisine alınmadı.

### Kolay listeler (`--zorluk kolay`, hedef %70–85, 100 tohum)

Kolay ayarı: eşlikçi azaltma, bir basamak kolay harita ya da parti seviyesi +1 (Genç 8, Yetişkin 14). Normal ile bir basamak hafif liste
arasında sık sık uçurum var (ör. Mavi Kadim 1 Kadim + 1 Yetişkin + 3 Genç %93, 1 Kadim + 2 Yetişkin %69); o satırlarda harita ya da
seviye kullanıldı.

| Ejderha | Kolay liste | Harita / seviye | F | W | Ort | Ort. tur | Hedef |
|---|---|---|---:|---:|---:|---|---|
| Yavru (8 aile) | yalnız ejderha (= Normal) | satırın haritası, 3 | — | — | 99–100% | — | aralık üstü (Yavru ayarlanmaz) |
| Kara Genç/Yetişkin/Kadim | yalnız ejderha (= Normal) | k29-batak-kamp | 100% | 100% | **100%** | — | aralık üstü (Kara ayarsız) |
| Mavi Genç | 1 Genç + 4 Yavru (= Normal) | k29-col-sutun-harabesi | 83% | 78% | **81%** | 6.5/6.7 | ✓ |
| Mavi Yetişkin | 1 Yetişkin + 3 Genç (= Normal) | col, seviye 14 | 78% | 72% | **75%** | 7.5/7.5 | ✓ |
| Mavi Kadim | 1 Kadim + 2 Yetişkin | col | 65% | 72% | **69%** | 8.4/8.1 | gürültü payı (−1) |
| Yeşil Genç | 2 Genç + 2 Yavru (= Normal) | orman | 79% | 77% | **78%** | 6.5/6.7 | ✓ (RENKLI-KADIM-DENGE Normal ölçümü) |
| Yeşil Yetişkin | 2 Yetişkin + 2 Yavru | orman | 81% | 81% | **81%** | 6.4/6.5 | ✓ |
| Yeşil Kadim | 1 Kadim + 1 Yetişkin + 2 Genç | orman | 82% | 83% | **83%** | 6.5/6.5 | ✓ |
| Kızıl Genç | 1 Genç + 2 Yavru (= Normal) | volkan, seviye 8 | 82% | 87% | **85%** | 6.2/6.3 | ✓ |
| Kızıl Yetişkin | 1 Yetişkin + 3 Yavru | volkan | 72% | 72% | **72%** | 7.9/8.4 | ✓ |
| Kızıl Kadim | 1 Kadim + 1 Genç | volkan | 69% | 72% | **71%** | 11.3/11.1 | ✓ |
| Beyaz Genç | 1 Genç + 4 Yavru | k29-buzul-kamp | 69% | 86% | **78%** | 6.2/6.2 | ✓ |
| Beyaz Yetişkin | 1 Yetişkin + 1 Genç + 1 Yavru | k29-buzul-kamp | 80% | 85% | **83%** | 6.7/6.7 | ✓ |
| Beyaz Kadim | 1 Kadim + 1 Yetişkin + 1 Genç | k29-buzul-tapinak | 65% | 77% | **71%** | 7.9/7.8 | ✓ |
| Pirinç Genç | 2 Genç | col, seviye 8 | 75% | 81% | **78%** | 13.7/13.4 | ✓ |
| Pirinç Yetişkin | 1 Yetişkin + 3 Genç | col | 74% | 73% | **74%** | 16.7/16.0 | ✓ |
| Pirinç Kadim | yalnız Kadim | col | 80% | 90% | **85%** | 14.1/12.0 | ✓ |
| Bronz Genç | 1 Genç + 5 Yavru (= Normal) | k36-iskele | 83% | 80% | **82%** | 6.4/6.2 | ✓ (RENKLI-KADIM-DENGE Normal ölçümü) |
| Bronz Yetişkin | 2 Yetişkin (= Normal) | k36-iskele, seviye 14 | 75% | 68% | **72%** | 5.4/5.4 | ✓ |
| Bronz Kadim | 1 Kadim + 1 Yetişkin + 2 Genç (= Normal) | k29-col-gemi-enkazi | 89% | 81% | **85%** | 9.8/10.5 | ✓ |
| Bakır Genç | 3 Genç + 1 Yavru | k29-dag-nobetci | 84% | 85% z1 | **85%** | 10.3/10.0 | ✓ (3 Genç: %87) |
| Bakır Yetişkin | 2 Yetişkin (= Normal) | k29-dag-nobetci, seviye 14 | 68% | 70% | **69%** | 7.6/7.1 | gürültü payı (−1) |
| Bakır Kadim | 1 Kadim + 1 Yetişkin + 1 Genç | k29-dag-nobetci | 79% | 85% | **82%** | 9.5/9.4 | ✓ |
| Altın Genç | 1 Genç + 3 Yavru (= eski Normal) | k34-kale-onu | 77% | 81% | **79%** | 7.7/7.8 | ✓ (RENKLI-KADIM-DENGE Normal ölçümü) |
| Altın Yetişkin | yalnız Yetişkin | col | 82% | 81% | **82%** | 5.5/5.6 | ✓ |
| Altın Kadim | yalnız Kadim | k34-kale-ic-avlu | 69% | 68% | **69%** | 10.5/10.8 | gürültü payı (−1) |
| Gümüş Genç | 1 Genç + 2 Yavru | k29-buzul-tapinak | 76% | 79% | **78%** | 7.7/8.3 | ✓ |
| Gümüş Yetişkin | 1 Yetişkin + 3 Yavru | k29-buzul-tapinak | 80% | 79% | **80%** | 8.2/8.6 | ✓ |
| Gümüş Kadim | yalnız Kadim (= Normal) | k29-buzul-tapinak | 38% | 37% | **38%** | 18.1/17.6 | aralık altı, ulaşılamadı |

Kolay'da aile sırası her yerde tutmuyor (ör. Pirinç Yetişkin %74 < Kadim %85, Bronz Yetişkin %72 < Kadim %85); hepsi aynı %70–85
bandında, sıra yalnız Normal'de zorunlu tutuldu.

Gümüş Kadim Kolay (40 tohum, yalnız Kadim, eşlikçi zaten yok, seviye zaten 20): Açık Buzul %0 (tur sınırı), Buzul Kampı %28,
Kayalık %7, Çöl %0 (tur sınırı), Dağ Nöbetçisi %4, Kale Avlusu %33, Orman %39, Kale %2, Mağara %4. Hiçbir haritada aralığa girmiyor;
Kolay = Normal (%38) kaldı.

Ölçülmeyen Kolay satırları: 8 Yavru satırı (Kolay = Normal liste, Normal ölçümleri geçerli), Kara Genç/Yetişkin/Kadim (Kolay = Normal,
%100). Yeşil/Bronz/Altın Genç Kolay satırları, aynı liste-harita-seviye RENKLI-KADIM-DENGE'de Normal olarak 100 tohumla ölçüldüğü
için yeniden çalıştırılmadı.

### Aralık dışı kalanlar ve neden

- **Mavi Genç %74 (Normal):** temaya uyan bütün haritalar Çöl'den kolay (%79–92); tek zor harita Dış Halka (%49) hem temaya uymuyor
  hem Yetişkin'in %60'ının altına düşüyor. Eşlikçi eklemek de basamak atlıyordu (önceki not). Ayarsız.
- **Kara Genç/Yetişkin/Kadim %100:** hazırlıksız kolda da %100 (yukarıda); ayarsız, yerleştirme önerisinde yok.
- **Kızıl Genç %63, Gümüş Genç %64 (Normal):** gürültü payında, kullanıcı kararıyla dokunulmadı.
- **Gümüş Kadim Kolay %38:** azaltılacak eşlikçi ve yükseltilecek seviye yok; denenen dokuz haritanın en kolayı %39.
- **Mavi Kadim, Bakır Yetişkin, Altın Kadim Kolay %69:** 100 tohumda gürültü payı içinde (bir basamak hafifi Mavi Kadim'de %93,
  Bakır Yetişkin'de 1 Yetişkin + 2 Genç %94 (40 t.), Altın Kadim'de Çöl %49 / Dağ Karakolu %69 / Kale Avlusu %74 (40 t.)).

### Yerleştirme önerisi (yalnız öneri; hiçbir haritaya ya da Serüven düğümüne yerleştirilmedi)

- **Bronz:** Genç → İskele (`k36-iskele`, Normal ölçümü 1 Genç + 5 Yavru %82; daha zor istenirse Dış Halka %65), Yetişkin → Liman
  Meydanı (Liman yerleşimi; sim senaryosu yok, ölçülmedi), Kadim → açık deniz ya da gemi haritası (`harita/deniz` Ada ve Gemi;
  sim senaryosu yok). V2 deniz haritaları gelince yeniden ölçülmeli.
- **Kara:** öneri yok (aralığa girmiyor).

## Not: RENKLI-KADIM-DENGE (2026-12-10, kural sürümü değişmedi) — SRD renkli/metalik ejderha boss satırları, önce/sonra

Komut (her satır): `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`
(tohum 1–100; hazırlıklı kol = partiye nefes elementine direnç). **Önce** = ayarsız, yalnız ejderha, satırın ilk haritasında
(50 tohum; Beyaz, Bronz ve Altın Yetişkin sonra başka haritaya taşındı). **Sonra** = `data/sim-boss.json`'daki Normal liste,
100 tohum. zN = tur sınırına takılan savaş (yenilgi sayılır). Hedef: Yavru ≥ %70 (ayarlanmaz), Genç %65–70, Yetişkin %50–65,
Kadim %30–50; aile içinde Yavru ≥ Genç ≥ Yetişkin ≥ Kadim. Parti seviyeleri 3/7/13/20 (DENGE'de ejderha eşlemesi yoktu; gem
hatlarının 5–7/10–12/15/20 aralığına yakın, Kadim için seviye sınırı 20). Ayar yalnız aynı ailenin ejderhalarıyla eşlikçi
ve harita seçimiyle; SRD verisi, efsanevi veri ve mekanik değişmedi. Kolay liste = yalnız ejderha (ayarsız taban, ölçülmedi; RENKLI-KADIM-DENGE-2'de ayarlandı). Ölçümler kural sürümü 131 üstünde (birlesik'e girerken 132–134 gem/v2 işleri geldi; renkli ejderhalara dokunmuyorlar, yeniden ölçülmedi).

| Ejderha | Sv | Harita | Önce F / W / ort (50 t.) | Sonra F | Sonra W | Sonra ort | Ort. tur | Ek kadro (Normal) | Hedef |
|---|---:|---|---|---:|---:|---:|---|---|---|
| Kara Yavru | 3 | k29-batak-kamp | 100% / 100% / 100% | 100% | 100% | **100%** | 1.6/1.6 | — | ✓ (ölçüm) |
| Kara Genç | 7 | k29-batak-kamp | 100% / 100% / 100% | 100% | 100% | **100%** | 2.8/2.8 (50 t., ayarsız) | — | aralık üstü |
| Kara Yetişkin | 13 | k29-batak-kamp | 100% / 100% / 100% | 100% | 100% | **100%** | 3.0/3.2 (50 t., ayarsız) | — | aralık üstü |
| Kara Kadim | 20 | k29-batak-kamp | 100% / 100% / 100% | 100% | 100% | **100%** | 5.0/5.0 (50 t., ayarsız) | — | aralık üstü |
| Mavi Yavru | 3 | col | 100% / 100% / 100% | 100% | 100% | **100%** | 2.9/2.8 | — | ✓ (ölçüm) |
| Mavi Genç | 7 | col | 100% / 100% / 100% | 70% | 77% | **74%** | 6.4/6.5 | 4× blue-dragon-wyrmling | aralık üstü |
| Mavi Yetişkin | 13 | col | 100% / 100% / 100% | 60% | 60% | **60%** | 7.6/7.5 | 3× young-blue-dragon | ✓ |
| Mavi Kadim | 20 | col | 100% / 100% / 100% | 48% z1 | 46% | **47%** | 10.6/10.8 | kendisi ×2 (toplam), 1× young-blue-dragon | ✓ |
| Yeşil Yavru | 3 | orman | 100% / 100% / 100% | 100% | 100% | **100%** | 1.6/1.6 | — | ✓ (ölçüm) |
| Yeşil Genç | 7 | orman | 100% / 100% / 100% | 79% | 77% | **78%** | 6.5/6.7 | kendisi ×2 (toplam), 2× green-dragon-wyrmling | aralık üstü |
| Yeşil Yetişkin | 13 | orman | 100% / 100% / 100% | 60% | 66% | **63%** | 6.8/6.4 | kendisi ×2 (toplam), 1× young-green-dragon | ✓ |
| Yeşil Kadim | 20 | orman | 100% / 100% / 100% | 39% | 43% | **41%** | 7.2/7.3 | 2× adult-green-dragon, 1× young-green-dragon | ✓ |
| Kızıl Yavru | 3 | volkan | 100% / 98% / 99% | 100% | 98% | **99%** | 2.8/2.9 | — | ✓ (ölçüm) |
| Kızıl Genç | 7 | volkan | 98% / 96% / 97% | 66% | 60% | **63%** | 7.1/7.6 | 2× red-dragon-wyrmling | aralık altı |
| Kızıl Yetişkin | 13 | volkan | 100% / 98% / 99% | 53% | 54% | **54%** | 7.8/8.6 | 4× red-dragon-wyrmling | ✓ |
| Kızıl Kadim | 20 | volkan | 88% / 90% / 89% | 42% | 48% | **45%** | 11.2/10.3 | 1× young-red-dragon, 2× red-dragon-wyrmling | ✓ |
| Beyaz Yavru | 3 | k29-buzul-kamp | 100% / 100% / 100% | 100% | 100% | **100%** | 2.5/2.4 | — | ✓ (ölçüm) |
| Beyaz Genç | 7 | k29-buzul-kamp | 100% / 100% / 100% | 60% | 72% | **66%** | 6.6/7.0 | kendisi ×2 (toplam) | ✓ |
| Beyaz Yetişkin | 13 | k29-buzul-kamp | 100% / 100% / 100% | 53% | 65% | **59%** | 7.0/7.5 | 2× young-white-dragon | ✓ |
| Beyaz Kadim | 20 | k29-buzul-kamp | 100% / 100% / 100% | 23% | 28% | **26%** | 8.2/8.8 | 2× adult-white-dragon | aralık altı |
| Pirinç Yavru | 3 | col | 100% / 100% / 100% | 100% | 100% | **100%** | 1.3/1.3 | — | ✓ (ölçüm) |
| Pirinç Genç | 7 | col | 100% / 100% / 100% | 65% z34 | 70% z30 | **68%** | 16.7/17.1 | kendisi ×2 (toplam) | ✓ |
| Pirinç Yetişkin | 13 | col | 98% z1 / 96% z1 / 97% | 55% z12 | 51% z17 | **53%** | 17.7/18.5 | 4× young-brass-dragon | ✓ |
| Pirinç Kadim | 20 | col | 72% z14 / 90% z5 / 81% | 38% z4 | 37% z4 | **38%** | 14.7/13.5 | 1× adult-brass-dragon, 2× young-brass-dragon | ✓ |
| Bronz Yavru | 3 | k36-iskele | 100% / 100% / 100% | 100% | 100% | **100%** | 1.7/1.7 | — | ✓ (ölçüm) |
| Bronz Genç | 7 | k36-iskele | 100% / 100% / 100% | 83% | 80% | **82%** | 6.4/6.2 | 5× bronze-dragon-wyrmling | aralık üstü |
| Bronz Yetişkin | 13 | k36-iskele | 100% / 100% / 100% | 60% | 57% | **58%** | 5.5/5.5 | kendisi ×2 (toplam) | ✓ |
| Bronz Kadim | 20 | k36-iskele | 100% / 100% / 100% | 38% | 43% | **40%** | 8.7/8.8 | 1× adult-bronze-dragon, 2× young-bronze-dragon | ✓ |
| Bakır Yavru | 3 | k29-dag-nobetci | 100% / 100% / 100% | 100% | 100% | **100%** | 1.8/1.8 | — | ✓ (ölçüm) |
| Bakır Genç | 7 | k29-dag-nobetci | 100% / 100% / 100% | 65% z1 | 73% z2 | **69%** | 10.0/10.6 | kendisi ×3 (toplam), 2× copper-dragon-wyrmling | ✓ |
| Bakır Yetişkin | 13 | k29-dag-nobetci | 100% / 100% / 100% | 59% | 59% | **59%** | 7.3/7.3 | kendisi ×2 (toplam) | ✓ |
| Bakır Kadim | 20 | k29-dag-nobetci | 100% / 100% / 100% | 56% | 41% | **48%** | 9.7/9.1 | 2× adult-copper-dragon | ✓ |
| Altın Yavru | 3 | k34-kale-onu | 100% / 100% / 100% | 100% | 100% | **100%** | 2.1/2.1 | — | ✓ (ölçüm) |
| Altın Genç | 7 | k34-kale-onu | 100% / 98% / 99% | 77% | 81% | **79%** | 7.7/7.8 | 3× gold-dragon-wyrmling | aralık üstü |
| Altın Yetişkin | 13 | k34-kale-ic-avlu | 16% / 18% / 17% | 63% | 62% | **62%** | 6.8/7.2 | — | ✓ |
| Altın Kadim | 20 | k34-kale-onu | 30% / 36% / 33% | 30% | 32% | **31%** | 12.4/12.4 | — | ✓ |
| Gümüş Yavru | 3 | k29-buzul-tapinak | 100% / 100% / 100% | 100% | 100% | **100%** | 2.2/1.9 | — | ✓ (ölçüm) |
| Gümüş Genç | 7 | k29-buzul-tapinak | 100% / 100% / 100% | 71% | 57% | **64%** | 8.7/8.9 | 3× silver-dragon-wyrmling | aralık altı |
| Gümüş Yetişkin | 13 | k29-buzul-tapinak | 94% z1 / 98% / 96% | 59% z1 | 64% z2 | **62%** | 9.0/8.6 | 1× young-silver-dragon | ✓ |
| Gümüş Kadim | 20 | k29-buzul-tapinak | 28% z5 / 34% z6 / 31% | 38% z10 | 37% z14 | **38%** | 18.1/17.6 | — | ✓ |

Aralık dışı kalanlar ve neden:

- **Kara Genç/Yetişkin/Kadim (%100, ayarsız):** hazırlıklı partide asit direnci nefesi önemsizleştiriyor. 50 tohumluk denemelerde
  Genç 3× %86, 4× %27 (ara basamak yok); Yetişkin 3× %99, 4× %40; Kadim 2 Kadim + 2 Yetişkin %72. Yalnız yığarak ve
  basamak atlayarak aralığa giriyor: zorlanmadı, ayarsız bırakıldı (eşik kararı kullanıcıda).
- **Mavi Genç %74, Yeşil Genç %78, Bronz Genç %82, Altın Genç %79 (aralık üstü):** bir eşlikçi basamağı daha aralığı atlıyor
  (Mavi +5 Yavru %53–58, Yeşil 3 Genç %43, Bronz 2 Genç %40, Altın +4 Yavru %55) ve aile sırası (Genç ≥ Yetişkin) bozuluyordu.
- **Kızıl Genç %63, Gümüş Genç %64 (1–2 puan altı):** 100 tohumda gürültü payı (±5) içinde; bir basamak hafifi %83–97.
- **Beyaz Kadim %26 (aralık altı):** 2 Yetişkin %26, +1 Genç %3; 1 Yetişkin + 1 Genç %68, + Yavru'lar %64–65 (Yetişkin'in %59'unu
  geçiyor). Sıra bozulmasın diye zor olan seçildi.
- **Pirinç:** savaşların %15–32'si tur sınırında bitiyor (nefes uyutması uzatıyor); oran tur sınırı dahil.
- Haritanın etkisi büyük: Altın Yetişkin yalnız Kale Önü'nde %17, Kale Avlusu'nda %62, Dağ Karakolu'nda %59; Bronz İskele'de
  2 Genç %40, Gemi Enkazı'nda %96.

## Not: GEM-TAM Faz 3 (2026-12-11, kural sürümü 135) — taş ejderha dengesi

Komut `npx vite-node src/sim/bossRun.ts -- N --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`.
Parti seviyesi beş hatta 5/10/15/20 (Sigma/Omega/Delta Yavru/Genç 7/12 → 5/10; `data/sim-boss.json`). "Önce" = 135 baz çizgisi
(yeni seviyeler, `data/gem-tam3.json` boş, 131 can çarpanı yok), 50 tohum, #52 (BOSS-DENGE-KATMAN) öncesi. "Sonra" = son ayar,
#52 sonrası. Son ölçüm (kullanıcının hız isteğiyle sapma): 20 satır 50 tohum; sınırda kalan 3 satır (Omegatiny, Alphanair,
Gammazar) 100 tohumla yeniden (tabloda 100 tohumluk değer). Kollar `data/gem-tam3.json`, kararlar DECISIONS.md GEM-TAM-3.

| Hat | Evre | Kimlik | Parti sv. | Hedef | Önce | Sonra | Tohum |
|---|---|---|---|---|---|---|---|
| Sigma | Yavru | sigmlet | 5 | 65–70 | 42 | 66 | 50 |
| Sigma | Genç | sigmyr | 10 | 50–65 | 95 | 54 | 50 |
| Sigma | Yetişkin | sigmadrake | 15 | 30–50 | 72 | 37 | 50 |
| Sigma | Kadim | sigmawyrm | 20 | 20–30 | 78 | 20 | 50 |
| Omega | Yavru | omeglet | 5 | 65–70 | 15 | **63** | 100 |
| Omega | Genç | omegyr | 10 | 50–65 | 89 | 62 | 50 |
| Omega | Yetişkin | omegadrake | 15 | 30–50 | 7 | 45 | 50 |
| Omega | Kadim | omegawyrm | 20 | 20–30 | 25 | 25 | 50 |
| Delta | Yavru | deltlet | 5 | 65–70 | 50 | 67 | 50 |
| Delta | Genç | deltyr | 10 | 50–65 | 29 | 58 | 50 |
| Delta | Yetişkin | deltadrake | 15 | 30–50 | 22 | 43 | 50 |
| Delta | Kadim | deltawyrm | 20 | 20–30 | 0 | 25 | 50 |
| Alfa | Yavru | alphlet | 5 | 65–70 | 97 | 66 | 50 |
| Alfa | Genç | alphyr | 10 | 50–65 | 99 | 61 | 100 |
| Alfa | Yetişkin | alphadrake | 15 | 30–50 | 85 | 36 | 50 |
| Alfa | Kadim | alphawyrm | 20 | 20–30 | 24 | 24 | 50 |
| Gamma | Yavru | gamlet | 5 | 65–70 | 64 | 68 | 50 |
| Gamma | Genç | gammyr | 10 | 50–65 | 43 | 55 | 50 |
| Gamma | Yetişkin | gammadrake | 15 | 30–50 | 37 | 37 | 50 |
| Gamma | Kadim | gammawyrm | 20 | 20–30 | 0 | **31** | 100 |

- Sıra (Yavru > Genç > Yetişkin > Kadim) beş hatta tutuyor.
- **Aralık dışı (gürültü payında):** Omegatiny %63 (50 tohumda %65; 100 tohumda 2 puan altı), Gammazar %31 (50 tohumda %29;
  100 tohumda 1 puan üstü). Omegatiny 6 tur hakkını doldurdu; Gammazar'da can/hasar/AC kolları sınırda. Ayarsız bırakıldı.
- Sigmazar ilk koşuda dosya izleme sınırıyla (ENOSPC, 4 süreç aynı anda) çöktü; yeniden koşuldu (ejderha kodu ilgisiz).
- Alphanair can 1,4 gerekçeli sapma (DECISIONS GEM-TAM-3); Genç bağı sim-boss'ta binici olmadığı için ölçülmüyor.

## Not: GEM-TAM Faz 2 (2026-12-10, kural sürümü 134) — imza güçleri, yalnız ölçüm (ayar yok)

Komut ve tohumlar Faz 1 ile aynı (50 tohum, `data/sim-boss.json` seviyeleri olduğu gibi). "132 ort." Faz 1 tablosundan. Ayar yapılmadı;
denge Faz 3'te (135). ⚠ Yetişkin/Kadim satırları Omega Attribute 20 düzeltmesinden (30 ft, yalnız yenilenme kilidi) önce başladı:
Omega Yetişkin/Kadim eski 60 ft + iyileşme engeliyle ölçüldü (Yavru/Genç'te bu güç yok). Erken başlayan süreçler sürüm 133 olarak
koştu (kod 134 ile aynı).

| Hat | Evre | Kimlik | Parti sv. | k18-fighter | k18-wizard | 134 ort. | 132 ort. |
|---|---|---|---|---|---|---|---|
| Sigma | Yavru | `sigmlet` | 7 | 72% | 72% | **72%** | 66% |
| Sigma | Genç | `sigmyr` | 12 | 100% | 100% | **100%** | 99% |
| Sigma | Yetişkin | `sigmadrake` | 15 | 70% | 74% | **72%** | 57% |
| Sigma | Kadim | `sigmawyrm` | 20 | 64% | 92% | **78%** | 17% |
| Omega | Yavru | `omeglet` | 7 | 72% | 68% | **70%** | 72% |
| Omega | Genç | `omegyr` | 12 | 98% | 98% | **98%** | 100% |
| Omega | Yetişkin | `omegadrake` | 15 | 2% | 6% | **4%** | 4% |
| Omega | Kadim | `omegawyrm` | 20 | 0% | 0% | **0%** | 0% |
| Delta | Yavru | `deltlet` | 7 | 80% | 82% | **81%** | 99% |
| Delta | Genç | `deltyr` | 12 | 70% | 52% | **61%** | 100% |
| Delta | Yetişkin | `deltadrake` | 15 | 28% | 16% | **22%** | 50% |
| Delta | Kadim | `deltawyrm` | 20 | 0% z3 | 0% z2 | **0%** | 2% |
| Alfa | Yavru | `alphlet` | 5 | 100% | 94% z3 | **97%** | 97% |
| Alfa | Genç | `alphyr` | 10 | 98% | 100% | **99%** | 100% |
| Alfa | Yetişkin | `alphadrake` | 15 | 86% | 84% | **85%** | 81% |
| Alfa | Kadim | `alphawyrm` | 20 | 22% | 26% | **24%** | 42% |
| Gamma | Yavru | `gamlet` | 5 | 62% | 66% | **64%** | 43% |
| Gamma | Genç | `gammyr` | 10 | 40% | 46% | **43%** | 43% |
| Gamma | Yetişkin | `gammadrake` | 15 | 42% | 32% | **37%** | 49% |
| Gamma | Kadim | `gammawyrm` | 20 | 0% | 0% | **0%** | 0% |

Gözlemler (ayar yok, Faz 3'e not; nedenler savaş kaydıyla doğrulanmadı):
- **Sigma Kadim %78** (132: %17), Yetişkin %72: Prism Ward eski yarı can yansıtmasının yerine yalnız büyü hasarını yansıtıyor;
  dövüşçü parti artık yansıma almıyor. Sigma hattı Kadim > Yetişkin (sıra bozuk).
- **Delta düştü** (Yavru %81, Genç %61, Yetişkin %22; 132: 99/100/50): imza nefesi kademesi (Jade Beam tepki kaybı, −1d4/−2d4) ve
  Storm Veil'in menzilli dezavantajı.
- **Alfa Kadim %24** (132: %42): Blue Lightning Deafened + Tidal Surge itme/Prone.
- **Gamma Yavru %64** (132: %43): olası gürültü + nefes kademesi; Yetişkin %37 (Frozen Dread).
- Omega Yetişkin/Kadim ve Gamma/Delta Kadim %0–4 aynı; Faz 3 baz çizgisi düzeltmeden sonra yeniden ölçülür.

## Not: V2-YZ-HIZ (2026-12-10, kural sürümü 133, değişmedi) — yapay zekâ karar süresi, 3 ft ızgara önce/sonra

Yalnız hız: YZ kararları aynı (aynı tohumla imzalar aynı; 144 savaşlık 5 ft taramada 0 fark), kazanma oranları değişmez, denge
ölçümü gerekmez. Komut: `npm run sim:yz-sure -- 3 kale --parti <P> [--ince]` (`--ince`: 3 ft fikstür `src/map/fixtures/ucFt.ts`).
Ayrıntı DECISIONS.md V2-YZ-HIZ.

| Ölçüm (kale, 3 savaş) | Karar | Ort. ms | p95 | p99 | En uç | ×4 ort. (≤ 250) | ×4 p95 (≤ 1500) | ×4 > 1500 ms karar | İmza |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Büyücü 5 ft, önce | 765 | 68,2 | 223,5 | 838,5 | 4581,5 | 272,8 | 894,2 | 25 (%3,3) | a863899b |
| Büyücü 5 ft, sonra | 765 | 53,8 | 201,2 | 582,9 | 2658,1 | 215,3 | 804,8 | 16 (%2,1) | a863899b |
| Büyücü 3 ft, önce | 423 | 199,8 | 952,7 | 1786,1 | 4603,5 | 799,3 | 3810,7 | 57 (%13,5) | 7d496481 |
| Büyücü 3 ft, sonra | 423 | 63,0 | 256,5 | 441,9 | 795,6 | 252,0 | **1026,0** | 8 (%1,9) | 7d496481 |
| Standart 5 ft, önce | 894 | 37,2 | 129,3 | 360,4 | 1566,7 | 149,0 | 517,4 | 8 (%0,9) | addd6174 |
| Standart 5 ft, sonra | 894 | 34,4 | 123,7 | 324,2 | 1305,7 | 137,7 | 494,9 | 8 (%0,9) | addd6174 |
| Standart 3 ft, önce | 594 | 102,6 | 512,5 | 1167,4 | 1409,1 | 410,4 | 2049,9 | 40 (%6,7) | 667d8a87 |
| Standart 3 ft, sonra | 594 | 48,5 | 176,1 | 442,3 | 621,5 | 194,1 | **704,5** | 10 (%1,7) | 667d8a87 |

## Not: GEM-TAM Faz 1 (2026-12-10, kural sürümü 132) — taş ejderha yapısı, yalnız ölçüm (ayar yok)

Komut (her satır): `npx vite-node src/sim/bossRun.ts -- 50 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`
(tohum 1–50; senaryo ve parti seviyeleri `data/sim-boss.json` olduğu gibi: Sigma/Omega/Delta 7/12/15/20, Alfa/Gamma 5/10/15/20).
"Önce" sütunu GEM-KADIM-DENGE'nin 131 ortalaması (100 tohum); Alfa satırları GEM-BASLANGIC tablosundan (Alphazar 127). Faz 1'de
ayar yapılmadı; denge Faz 3'te (134).

| Hat | Evre | Kimlik | Parti sv. | k18-fighter | k18-wizard | 132 ort. | Önce ort. | Ort. tur (F / W) |
|---|---|---|---|---|---|---|---|---|
| Sigma | Yavru | `sigmlet` | 7 | 70% | 62% | **66%** | 64% | 5,6 / 5,9 |
| Sigma | Genç | `sigmyr` | 12 | 98% | 100% | **99%** | 100% | 3,8 / 3,8 |
| Sigma | Yetişkin | `sigmadrake` | 15 | 54% | 60% | **57%** | 58% | 9,0 / 9,2 |
| Sigma | Kadim | `sigmawyrm` | 20 | 20% | 14% | **17%** | 16% | 10,4 / 10,8 |
| Omega | Yavru | `omeglet` | 7 | 74% | 70% | **72%** | 68% | 8,6 / 8,9 |
| Omega | Genç | `omegyr` | 12 | 100% | 100% | **100%** | 100% | 6,2 / 6,5 |
| Omega | Yetişkin | `omegadrake` | 15 | 0% | 8% | **4%** | 19% | 8,5 / 7,3 |
| Omega | Kadim | `omegawyrm` | 20 | 0% | 0% | **0%** | 18% | 13,3 / 13,5 |
| Delta | Yavru | `deltlet` | 7 | 98% | 100% | **99%** | 100% | 3,9 / 3,8 |
| Delta | Genç | `deltyr` | 12 | 100% | 100% | **100%** | 100% | 6,1 / 6,3 |
| Delta | Yetişkin | `deltadrake` | 15 | 50% | 50% | **50%** | 58% | 10,5 / 10,4 |
| Delta | Kadim | `deltawyrm` | 20 | 4% z1 | 0% | **2%** | 16% | 14,6 / 15,7 |
| Alfa | Yavru | `alphlet` | 5 | 100% | 94% z3 | **97%** | 95% | 13,4 / 13,9 |
| Alfa | Genç | `alphyr` | 10 | 100% | 100% | **100%** | 100% | 5,9 / 5,7 |
| Alfa | Yetişkin | `alphadrake` | 15 | 78% z1 | 84% | **81%** | 81% | 16,9 / 16,8 |
| Alfa | Kadim | `alphawyrm` | 20 | 40% z10 | 44% z6 | **42%** | 20% | 22,9 / 23,7 |
| Gamma | Yavru | `gamlet` | 5 | 44% | 42% | **43%** | 44% | 8,3 / 8,8 |
| Gamma | Genç | `gammyr` | 10 | 44% | 42% | **43%** | 46% | 9,1 / 9,1 |
| Gamma | Yetişkin | `gammadrake` | 15 | 50% | 48% | **49%** | 51% | 10,6 / 10,4 |
| Gamma | Kadim | `gammawyrm` | 20 | 0% | 0% | **0%** | 16% | 10,3 / 10,5 |

Gözlemler (ayar yok, Faz 3'e not):
- **Omega Yetişkin/Kadim %4 / %0** (131: %19 / %18): Toprak Bükme zorlu araziyi yok sayar ve kazma dikey listeden bağımsız;
  olası neden (savaş kaydıyla doğrulanmadı): Yetişkin/Kadim 20-niteliği (düşen rakipten 25 geçici can + yenilenme kilidi);
  düşen parti üyesi bu savaşta iyileştirilemiyor.
- **Gamma Kadim %0** (131: %16): olası neden Gamma aurasının ışınlanma engeli + Kadim CR 30 (eğri değerleri). Delta Kadim %2 (131: %16):
  olası neden Kadim CR 28 eğrisi (doğrulanmadı).
- **Alfa Kadim %42** (127: %20): Ice Breath → Thunder Breath; hazırlıklı kolun elementi `thunder` olduğundan nefes artık kolun
  direncine çarpıyor. Ortalama tur 23 (tur sınırı z10/z6: derin su kovalamacası, bilinen).
- Sigma ve Yavru/Genç satırları gürültü içinde (±5).

## Not: GEM-KADIM-DENGE (2026-12-10, kural sürümü 131) — taş ejderha imzalarının ayarı, önce/sonra

Komut (her satır): `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`
(tohum 1–100; senaryo ve parti seviyeleri GEM-BASLANGIC ile aynı). 127 = GEM-BASLANGIC, 130 = GEM-IMZA-HAREKET, 131 = bu görev
(değerler `data/gem-imza.json` `s131`, DECISIONS GEM-KADIM-DENGE). Hedef Kadim %20 (kabul %15–25). Deltazar'da iki partide birer
savaş tur sınırına takıldı (z1).

| Hat | Evre | Kimlik | Parti sv. | k18-fighter | k18-wizard | 131 ort. | 130 ort. | 127 ort. | Ort. tur (F / W) |
|---|---|---|---|---|---|---|---|---|---|
| Sigma | Yavru | `sigmlet` | 7 | 67% | 61% | **64%** | 66% | 97% | 5,9 / 6,3 |
| Sigma | Genç | `sigmyr` | 12 | 99% | 100% | **100%** | 100% | 100% | 3,9 / 4,0 |
| Sigma | Yetişkin | `sigmadrake` | 15 | 57% | 60% | **58%** | 63% | 98% | 9,1 / 9,2 |
| Sigma | Kadim | `sigmawyrm` | 20 | 18% | 13% | **16%** | 54% | 99% | 10,8 / 10,9 |
| Omega | Yavru | `omeglet` | 7 | 67% | 68% | **68%** | 68% | 97% | 8,9 / 9,0 |
| Omega | Genç | `omegyr` | 12 | 100% | 100% | **100%** | 100% | 100% | 6,2 / 6,4 |
| Omega | Yetişkin | `omegadrake` | 15 | 16% | 22% | **19%** | 28% | 92% | 13,1 / 12,7 |
| Omega | Kadim | `omegawyrm` | 20 | 22% | 14% | **18%** | 87% | 98% | 18,4 / 17,9 |
| Delta | Yavru | `deltlet` | 7 | 99% | 100% | **100%** | 100% | 100% | 3,9 / 3,8 |
| Delta | Genç | `deltyr` | 12 | 99% | 100% | **100%** | 100% | 100% | 6,4 / 6,4 |
| Delta | Yetişkin | `deltadrake` | 15 | 56% | 60% | **58%** | 89% | 83% | 10,6 / 10,8 |
| Delta | Kadim | `deltawyrm` | 20 | 19% | 14% | **16%** | 84% | 84% | 17,4 / 17,1 |
| Gamma | Yavru | `gamlet` | 5 | 44% | 45% | **44%** | 14% | 64% | 8,6 / 8,9 |
| Gamma | Genç | `gammyr` | 10 | 48% | 45% | **46%** | 13% | 92% | 9,1 / 9,2 |
| Gamma | Yetişkin | `gammadrake` | 15 | 50% | 52% | **51%** | 18% | 88% | 10,1 / 10,3 |
| Gamma | Kadim | `gammawyrm` | 20 | 19% | 12% | **16%** | 1% | 55% | 11,3 / 11,7 |

Ayar adımları (20 tohum, iki parti ortalaması; Gammazar son adım 40 tohum):

| Ayar | Denenen → sonuç |
|---|---|
| Gamma aura 5/10/15/20 ft + Recharge 6 (kalkan 130) | Yavru %22, Genç %25, Yetişkin %38, Kadim %3 |
| Gamma kalkan 10/25/50/100 | Yavru %35, Genç %33, Yetişkin %38, Kadim %0 |
| Gamma Kadim kalkan | 0 → %22,5; 10 → %14 (40 t.); 20 → %11,5 (40 t.); 30 → %2,5; 50 → %2,5 |
| Gamma Yetişkin kalkan | 10 → %67,5; 20 → %52,5; 25 → %52,5; 50 → %38 (100 tohumda %51) |
| Gamma Yavru / Genç kalkan | Yavru 5 → %45, 2 → %45; Genç 10 → %40, 5 → %45 |
| Sigma konum gizleme (yansıtma 130) | Yavru %70, Genç %98, Yetişkin %63, Kadim %52 |
| Sigmazar yansıtma oranı | 0,65 → %33; 0,75 → %30; 0,8 → %15; 0,85 → %12,5; 0,9 → %10; 1,0 → %3 |
| Delta yarı hasar + dalış (düzeltilmiş motor) | Yavru %100, Genç %100, Yetişkin %50, Kadim %38 |
| Deltazar dalış zarı | 4d6 %38; 6d6 %43; 8d6 %35 (etkisi gürültü içinde) |
| Deltazar can çarpanı (4d6) | 1,2 → %25; 1,3 → %22,5; 1,35 → %20 |
| Omega Kadim derin + tek tur (yapay zekâ düzeltmesi sonrası) | Kadim %85 |
| Omegazar can çarpanı | 1,5 → %28; 1,6 → %22,5; 1,75 → %7,5; 2,0 → %0 |

Okuma:
- **Kadim %20:** dört hat da kabul aralığında (Sigma %16, Omega %18, Delta %16, Gamma %16); hepsi alt yarıda (iki parti farkı:
  fighter partisi her hatta büyücüden 5–7 puan yüksek).
- **Etki sırası:** Gamma'da asıl etken kalkan canı (aura yarıçapı + Recharge 6 Kadim'i %1 → %3'e taşıdı, kalkan 200 → 10 %16'ya);
  Sigma'da yansıtma oranı (konum gizleme Kadim'de %54 → %52, ölçülmeyecek kadar küçük: yapay zekâ Sigma her turunda saldırdığından
  partinin turunda yeri açık); Delta'da yarı hasar Yetişkin'i %89 → %58, Kadim'i %84 → %38'e indirdi, dalış zarı gürültü içinde,
  kalanı can çarpanı 1,3; Omega Kadim'de derin kazı + tek tur %87 → %85 (yalnız), can çarpanı 1,6 ile %18.
- **Evre eğrisi (Yavru > Genç > Yetişkin > Kadim beklenir) bozuk, düzeltilmedi (kullanıcı kararı):**
  - Sigma 64 / **100** / 58 / 16 ve Omega 68 / **100** / 19 / 18: Genç (sv. 12) Yavru'dan (sv. 7) kolay; 130'da da öyleydi
    (parti seviyesi sıçraması imzadan büyük). Omega Yetişkin ≈ Kadim.
  - Delta 100 / 100 / 58 / 16: Yavru ve Genç hep kazanılıyor (sıra korunuyor ama eğri düz).
  - Gamma **44 / 46 / 51** / 16: Yavru < Genç < Yetişkin, ters. Yavru ~%80, Genç ~%60 hedefine imza ayarıyla ulaşılamıyor:
    imzasız 127'de Yavru %64; Yavru/Genç kalkanı 2/5'e inince de %45 civarı (kalan fark iyileştirme engeli aurası ve stat bloğu).
- **Omega Yetişkin %28 → %19 (değeri değişmedi):** 131'de kapanan K73c açığı: 130'da parti yapay zekâsı yerdeki eşyayı (düşen silah)
  yer altındaki Omega'ya fırlatıyordu. Aynı kod, 100 tohum fighter: `--kural-surumu 130` %27, 131 %16; Fire Storm kapısı kaldırılınca
  da %17; 130/131 olay akışının ilk ayrıldığı adım parti üyesinin `object_use` `throw`'u.
- **Delta Yetişkin %89 → %58:** yarı hasar eşiği (20 ft) bütün evrelerde aynı; Yetişkin 40 ft'e yükseldiği için etkilendi (Genç
  20 ft'te de etkilenir ama sv. 12 partisine karşı yine %100; Yavru 10 ft'te etkilenmez).

## Not: GEM-IMZA-HAREKET (2026-12-10, kural sürümü 130) — Sigma, Omega, Delta, Gamma imzaları önce/sonra (ayar yok)

Komut (her satır): `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`
(tohum 1–100; senaryolar ve parti seviyeleri GEM-BASLANGIC ile aynı). "Önce" = GEM-BASLANGIC ölçümü (127, aynı komut);
"sonra" = 130. Zaman aşımı yok. Bu görevde düşman listesi ve imza sayıları **ayarlanmadı**; Kadim %20 hedefi ve evrelerin
düzeltmesi GEM-KADIM-DENGE'ye kalır.

| Hat | Evre | Kimlik | Parti sv. | k18-fighter | k18-wizard | Sonra ort. | Önce ort. (127) | Ort. tur (F / W) | Durum |
|---|---|---|---|---|---|---|---|---|---|
| Sigma | Yavru | `sigmlet` | 7 | 67% | 64% | **66%** | 97% | 6,0 / 6,2 | aralıkta |
| Sigma | Genç | `sigmyr` | 12 | 99% | 100% | **100%** | 100% | 3,9 / 4,0 | kolay |
| Sigma | Yetişkin | `sigmadrake` | 15 | 62% | 64% | **63%** | 98% | 9,2 / 9,3 | aralıkta |
| Sigma | Kadim | `sigmawyrm` | 20 | 53% | 54% | **54%** | 99% | 10,4 / 10,7 | hedef %20'nin üstünde |
| Omega | Yavru | `omeglet` | 7 | 67% | 68% | **68%** | 97% | 8,9 / 9,0 | aralıkta |
| Omega | Genç | `omegyr` | 12 | 100% | 100% | **100%** | 100% | 6,2 / 6,4 | kolay |
| Omega | Yetişkin | `omegadrake` | 15 | 27% | 28% | **28%** | 92% | 12,7 / 12,5 | zor (derin kazı, muaf) |
| Omega | Kadim | `omegawyrm` | 20 | 88% | 85% | **87%** | 98% | 11,6 / 11,6 | kolay (sığ + zorunlu) |
| Delta | Yavru | `deltlet` | 7 | 100% | 100% | **100%** | 100% | 3,9 / 3,8 | kolay |
| Delta | Genç | `deltyr` | 12 | 100% | 100% | **100%** | 100% | 3,3 / 3,5 | kolay |
| Delta | Yetişkin | `deltadrake` | 15 | 89% | 89% | **89%** | 83% | 6,5 / 6,7 | kolay |
| Delta | Kadim | `deltawyrm` | 20 | 81% | 87% | **84%** | 84% | 8,4 / 8,3 | kolay (değişmedi) |
| Gamma | Yavru | `gamlet` | 5 | 15% | 12% | **14%** | 64% | 9,4 / 9,6 | çok zor |
| Gamma | Genç | `gammyr` | 10 | 12% | 14% | **13%** | 92% | 10,2 / 10,2 | çok zor |
| Gamma | Yetişkin | `gammadrake` | 15 | 14% | 21% | **18%** | 88% | 10,6 / 11,1 | çok zor |
| Gamma | Kadim | `gammawyrm` | 20 | 2% | 0% | **1%** | 55% | 11,1 / 11,9 | çok zor |

Okuma:
- **Omega muafiyet ölçümü (20 tohum, derin kazı Yetişkin ve Kadim'de):** Omeganite %40 / %25 (ort. %32), Omegazar %0 / %0
  (6 ve 11 savaş tur sınırında, ort. tur 23,4 / 25,4). Kadim bu yüzden sığ kazı + zorunlu yenilemeye alındı (DECISIONS
  GEM-IMZA-HAREKET 4); 100 tohumda Omeganite derin %28, Omegazar sığ %87.
- **Gamma çöküşü hata değil:** tanı betiğiyle (geçici, commit edilmedi) Genç Gamma, tohum 1–6, k18-fighter: kalkan + aura birlikte
  0/6, yalnız aura kapalı 3/6, yalnız kalkan kapalı 3/6. Kalkan büyücünün tek turunu emiyor (tohum 2, 2. tur: Mira'nın 5 isabetinin 50 hasarı kalkana, ejderhaya 1);
  aura (Genç 20 ft) yakın dövüşteki düşen üyelerin kaldırılmasını engelliyor. 129'da aynı tohumlarda isabet sayısı aynı, parti
  7–8. turda kazanıyor. GEM-KADIM-DENGE önerisi: aura yarıçapı (10/20/40/60 → 5/10/15/20 ft) ya da kalkanı Recharge 6'ya almak.
- **Sigma:** yansıtma ve kalıcı görünmezlik Yavru ve Yetişkin'i aralığa çekti; Genç (sv. 12) hâlâ 4 turda düşüyor, Kadim %54.
- **Delta:** yükselme ölçüme neredeyse girmiyor (Yetişkin +6 puan, Kadim aynı): yapay zekâ saldırı için iniyor, partinin menzilli
  saldırıları yüksekte de yetişiyor; dalış ek hasarı uygulanmadı (DECISIONS 6).
- **Kadim %20 hedefi:** yalnız Gamma (%1) altta; Sigma %54, Omega %87, Delta %84 üstte. Ayar GEM-KADIM-DENGE'de, tek seferde.
- Regresyon (`--kural-surumu 129`, eski ve yeni kod, 20 tohum): Gammatiny fighter %70 (14/20, ort. tur 7,9) ve Omegatiny wizard
  %100 (ort. tur 4,7) iki ağaçta birebir.

## Not: ALPHAZAR-RESTRAINED (2026-12-10, kural sürümü 129) — başarılı dalış yakalaması Restrained, önce/sonra

Komut: `npm run sim:boss -- 100 --boss alphawyrm --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`
(Bataklık Adaları, seviye 20, kol hazırlıklı: thunder direnci). "Önce" = GEM-BASLANGIC ölçümü (127, aynı komut).

| Boss | Parti sv. | Değişiklik | Önce (127) | Sonra (129) | Hedef | Durum |
|---|---|---|---|---|---|---|
| Alphazar (Kadim) | 20 | başarılı dalış yakalaması Alphazar'ı kendi sonraki tur başına dek Restrained yapar | %20 (18 / 22), ort. tur 11,6 / 11,1 | **%20** (18 / 22), ort. tur 11,6 / 11,1 | onaylı ≈ %20 | değişmedi |

Parantez içi: k18-fighter / k18-wizard; zaman aşımı yok (16,1 dk). Sonuç birebir aynı, çünkü simde yakalama hiç denenmiyor:
tanı sayacında (k18-fighter, 5 tohum, yerel betik, depoya girmedi) 30 dalışın 30'unda yakalayabilecek aday 0; parti üyeleri dalış
anında Alphazar'a 4–5 altıgen (3B) uzakta, kıyıda kalıyor (tepkileri duruyor ama erişim dışında). Yani 129'un mekaniği bu
senaryoda tetiklenmiyor; Game Master'ın oynadığı ya da partinin suya girdiği savaşta etkili olur. Ayar gerekmedi.

## Not: GEM-BASLANGIC (2026-12-10, kural 127) — taş ejderhaları başlangıç ölçümü (yalnız ölçüm; kod ve veri değişmedi)

Komut (boss başına): `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal`.
Kod tabanı `origin/birlesik` d8f13a92 (kural sürümü 127; birlesik'in sonraki 490937c7'si yalnız belge ekliyor). 100 tohum (1–100),
4 süreç, toplam ≈ 70 dk. Partiler `k18-fighter` ve `k18-wizard` (DENGE-DUZELT-2'den beri `bh-*` üyeleri, 10/11/12/15/20 seviye
verisiyle). **Senaryo ve parti seviyesi `data/sim-boss.json`'dan** (komutta `--senaryo` yok): yalnız Alfa hattı Bataklık Adaları'nda;
Sigma, Omega, Delta Yavru/Genç seviyesi 7/12 (DENGE-DUZELT 4), Alfa ve Gamma 5/10, hepsinde Yetişkin 15, Kadim 20. Tur sınırı
`data/yapay-zeka.json` `turSiniri`: 6. seviye altında 20, üstünde 30. Hedef %45–65.

| Hat | Evre | Kimlik | Senaryo | Parti sv. | k18-fighter | k18-wizard | Ortalama | Ort. tur (F / W) | Durum | Önceki son satır |
|---|---|---|---|---|---|---|---|---|---|---|
| Alfa | Yavru | `alphlet` | Bataklık — Kütük Adaları | 5 | 96% z4 | 93% z7 | **95%** | 14,4 / 14,4 | kolay | %94 (124, DENGE-KARARLARI-ONAY) |
| Alfa | Genç | `alphyr` | Bataklık — Kütük Adaları | 10 | 99% | 100% | **100%** | 5,5 / 5,4 | kolay | %100 (124) |
| Alfa | Yetişkin | `alphadrake` | Bataklık — Kütük Adaları | 15 | 82% z1 | 79% | **81%** | 17,0 / 17,5 | kolay | %81 (124) |
| Alfa | Kadim | `alphawyrm` | Bataklık — Kütük Adaları | 20 | 18% | 22% | **20%** | 11,6 / 11,1 | zor (kullanıcı hedefi %20 ✓) | %20 (127, ALPHAZAR-HAREKET-SETI) |
| Sigma | Yavru | `sigmlet` | Yerleşim — Demirci ve Tapınak | 7 | 96% | 97% | **97%** | 4,3 / 4,7 | kolay | %97 (121, DENGE-DUZELT 4) |
| Sigma | Genç | `sigmyr` | Yerleşim — Demirci ve Tapınak | 12 | 100% | 100% | **100%** | 3,4 / 3,3 | kolay | %98 (121) |
| Sigma | Yetişkin | `sigmadrake` | Yerleşim — Demirci ve Tapınak | 15 | 97% | 98% | **98%** | 6,0 / 6,0 | kolay | %53 (120, DENGE-DEVAM 4, eski parti) |
| Sigma | Kadim | `sigmawyrm` | Yerleşim — Demirci ve Tapınak | 20 | 98% | 99% | **99%** | 6,5 / 6,6 | kolay | %51 (120, eski parti) |
| Omega | Yavru | `omeglet` | Orman — Kemik Açıklığı | 7 | 98% | 96% | **97%** | 4,7 / 4,6 | kolay | %97 (121) |
| Omega | Genç | `omegyr` | Orman — Kemik Açıklığı | 12 | 100% | 100% | **100%** | 3,5 / 3,6 | kolay | %100 (121) |
| Omega | Yetişkin | `omegadrake` | Orman — Kemik Açıklığı | 15 | 93% | 91% | **92%** | 6,3 / 6,3 | kolay | %61 (120, eski parti) |
| Omega | Kadim | `omegawyrm` | Orman — Kemik Açıklığı | 20 | 96% | 100% | **98%** | 6,5 / 6,6 | kolay | %59 (120, eski parti) |
| Delta | Yavru | `deltlet` | Çöl — Sütun Harabesi | 7 | 99% | 100% | **100%** | 4,0 / 3,8 | kolay | %99 (121) |
| Delta | Genç | `deltyr` | Çöl — Sütun Harabesi | 12 | 100% | 100% | **100%** | 3,6 / 3,8 | kolay | %98 (121) |
| Delta | Yetişkin | `deltadrake` | Çöl — Sütun Harabesi | 15 | 81% | 84% | **83%** | 6,2 / 6,3 | kolay | %60 (120, eski parti) |
| Delta | Kadim | `deltawyrm` | Çöl — Sütun Harabesi | 20 | 83% | 84% | **84%** | 8,3 / 8,2 | kolay | %46 (120, eski parti) |
| Gamma | Yavru | `gamlet` | Dağ — Geçit Karakolu | 5 | 68% | 60% | **64%** | 8,7 / 8,9 | aralıkta | %64 (120, eski parti) |
| Gamma | Genç | `gammyr` | Dağ — Geçit Karakolu | 10 | 88% | 95% | **92%** | 8,0 / 8,1 | kolay | %62 (120, eski parti) |
| Gamma | Yetişkin | `gammadrake` | Dağ — Geçit Karakolu | 15 | 85% | 90% | **88%** | 8,5 / 8,2 | kolay | %62 (121, DENGE-DUZELT 3, eski parti) |
| Gamma | Kadim | `gammawyrm` | Dağ — Geçit Karakolu | 20 | 54% | 55% | **55%** | 10,9 / 11,9 | aralıkta | %55 (121, DENGE-DUZELT-2) |

"zN" = o partide N savaş tur sınırında bitti (zaman aşımı, parti kazanmış sayılmaz). "Önceki son satır" = DENGE.md'de o bossun
son ölçüldüğü not (o zamanki kural sürümü); "eski parti" = 2026-12-04 parti verisi değişikliğinden (8900fd2a) önce.

**Özet:** 20 ejderhadan yalnız 3'ü %45–65'te ya da kullanıcı hedefinde: Gammatiny %64, Gammazar %55 ve Alphazar %20 (127'de
onaylanan Kadim hedefi). 17'si kolay (%81–100). Kadim'lerde kullanıcı hedefi %20 (GEM-IMZA-HAREKET kararı): yalnız Alphazar tutuyor;
Sigmazar %99, Omegazar %98, Deltazar %84, Gammazar %55.

### Eski satırlarla birebir karşılaştırma (Kadim) ve neden

| Boss | Eski satır | Bugün (127) | Fark |
|---|---|---|---|
| Sigmazar | %51 (DENGE-DEVAM 4, kural 120) | %99 (98 / 99) | +48 |
| Omegazar | %59 (DENGE-DEVAM 4, kural 120) | %98 (96 / 100) | +39 |
| Deltazar | %46 (DENGE-DEVAM 4, kural 120) | %84 (83 / 84) | +38 |
| Gammazar | %55 (DENGE-DUZELT-2, kural 121) | %55 (54 / 55) | 0 |

- **Komut ve boss verisi aynı.** Komut ve hazırlıklı kol aynı; CR kaydırmaları (`boss-cr-ayar.json`) DENGE-DEVAM 4'ten beri değişmedi
  (Deltazar −3, Sigmazar +1, Omegazar 0). Sonraki boss veri ve kural değişikliklerinin Deltazar'da etkisi yok (aşağıdaki
  kontrol: parti değişikliğinden hemen sonraki commit ile güncel kod aynı aralıkta).
- **Asıl neden parti verisi.** Sigmazar, Omegazar ve Deltazar satırları `k18-*` partileri 20. seviye verisi almadan önce ölçüldü.
  Parti o zaman 20. seviyede 5. seviye seçimleriyle kuruluyordu (DENGE-DUZELT-2 A, commit 8900fd2a). Gammazar satırı aynı gün yeni
  partiyle ölçüldü ve değişmedi; aynı boss verisiyle %6 → %55 sıçraması da o değişiklikteydi.
- **Kontrol (Deltazar, 20 tohum, aynı komut):**

| Koşul | Kod | k18-fighter | k18-wizard | Ort. tur (F / W) |
|---|---|---|---|---|
| Parti değişikliğinden hemen önce | eca37e68 (kural 121) | 40% (8/20) | 45% (9/20) | 7,1 / 8,1 |
| Parti değişikliğinden hemen sonra | 8900fd2a (kural 121; yalnız `sim-partiler.json` farklı) | 80% (16/20) | 85% (17/20) | 8,0 / 8,3 |
| Güncel, `--kural-surumu 124` (sis etkisi; bu haritada eski hava kum fırtınası + rüzgâr) | d8f13a92 | 80% (16/20) | 85% (17/20) | 8,0 / 8,3 |
| Güncel, `--kural-surumu 125` | d8f13a92 | 80% (16/20) | 90% (18/20) | 8,6 / 8,8 |
| Güncel (127), 100 tohum (yukarıdaki tablo) | d8f13a92 | 83% | 84% | 8,3 / 8,2 |

- **Sis etkisi satırı:** Sütun Harabesi'nde HAVA-H3 öncesi hava sis değil, kum fırtınası + rüzgâr (`data/hava-eski.json`
  `col-sutun-harabesi/gunduz`). 124 ile hava geri gelince sonuç değişmiyor (%80 / %85; 125'te %80 / %90). Deltazar'ın eski %46'sı
  havadan değil. Sim'de Game Master Sis'ini açan seçenek yok (eklemek kod değişikliği olurdu; yapılmadı). Diğer Kadim haritalarında
  (Demirci ve Tapınak, Kemik Açıklığı, Geçit Karakolu) gündüz varyantında eski hava kuralı hiç yok. Sisin etkili olduğu tek yer
  Alfa'nın Bataklık Adaları'ydı (K18-WIZARD-KONTROL.md, Alphazar %60 → %100).
- Kural sürümü 121 → 127 arasındaki değişiklikler (KANCA-122, BOSS-ATOLYESI, HAVA-H3, ALPHAZAR-*) bu üç hatta fark yaratmıyor:
  8900fd2a (121) ile güncel (125/127) aynı aralıkta.

### Zaman aşımı ve kilitlenme

- Kilitlenme ya da çökme yok; 40 koşunun hepsi bitti (rc 0).
- **Alphatiny (Yavru, sv. 5):** k18-fighter 4, k18-wizard 7 savaş 20 tur sınırında bitti. Ortalama tur 14,4 (diğer Yavru'lar 4–9).
  Olası neden (⚠ ayrıca izlenmedi): ejderha derin suda yüzüyor (yüzme 60), 5. seviye parti suya yetişemiyor; sonuç kovalamaca.
- **Alphanite (Yetişkin, sv. 15):** k18-fighter 1 zaman aşımı (30 tur), ortalama tur 17. Aynı yüzme kovalamacası.
- **k18-wizard'da Kadim'lerde uzama yok:** en uzun ortalama Gammazar 11,9 tur; süreler 340–528 sn / 100 savaş.

### Hazırlıklı kol elementi uyumu

- **Uyumsuz: Alphazar** (`alphawyrm`). `sim-boss.json` elementi `thunder`, ana hasar artık soğuk Ice Breath (18d10, 127). Kol
  partiye thunder direnci veriyor; yalnız Bite eki (4d6) ve Elemental Pulse thunder. Değiştirilmedi.
- Diğer 19 ejderhada kol elementi = nefes türü = Bite eki = bağışıklık (thunder, radiant, necrotic, psychic, force).
- Not: Delta nefesi ek etkisiyle hedefin dirençlerini 1 tur kaldırıyor ("loses all its Resistances"); hazırlıklı kolun psişik
  direnci o turdan sonra kısa süre işlemeyebilir. Ölçüm bu hâliyle.

### Öneriler (uygulanmadı; GEM-IMZA-HAREKET ve GEM-KADIM-DENGE'ye girdi)

1. **Ölçüm tabanı:** bu tablo GEM-IMZA-HAREKET'in "önce" sütunu. Eski %46–59 satırları eski partiye ait; Kadim dengesi bu
   tablodan yapılmalı.
2. **Kadim hedefi %20:** Sigmazar (99), Omegazar (98), Deltazar (84) imzalarla birlikte çok zorlaşmalı. Gammazar (55) imzayla
   %20'ye yaklaşabilir. Alphazar hedefte. İmzalardan sonra tek ayar turu (GEM-KADIM-DENGE).
3. **Alphazar kol elementi** `cold` yapılırsa ölçüm koşulu nefese uyar. Bu %20'yi yükseltir: önce kullanıcı kararı.
4. **Yavru/Genç:** Gammatiny dışında hepsi %95–100. Kullanıcı kararı "Yavru/Genç kolay kalabilir"; imzalar bunları da biraz
   zorlaştırır.
5. **Alfa Yavru/Yetişkin kovalamacası:** zaman aşımları ölçümü bozmuyor (az); kalıcıysa YZ'nin derin sudaki ejderhaya karşı
   menzilli/bekleme kararı ayrı iş.

## Not: ALPHAZAR-HAREKET-SETI (2026-12-06, kural sürümü 127) — buz nefesi, zorunlu dalış, su altı kuralları önce/sonra

Komut: `npm run sim:boss -- 100 --boss alphawyrm --partiler k18-wizard,k18-fighter --kol hazırlıklı --zorluk normal`
(Bataklık Adaları, seviye 20). "Önce" = ALPHAZAR-DALIS "sonra" ölçümü (126, aynı komut, aynı kod tabanı); yeniden koşulmadı.

| Boss | Parti sv. | Değişiklik | Önce (126) | Sonra (127) | Hedef | Durum |
|---|---|---|---|---|---|---|
| Alphazar (Kadim) | 20 | buz nefesi (18d10 soğuk, ≥ 2 hedefte öncelikli), yakın dövüşten sonra zorunlu dalış, batık hedefe yalnız batık yakın dövüş, batığa gelen her hasar yarı | %96 (94 / 98), ort. tur 11,2 / 11,3 | **%20** (18 / 22), ort. tur 11,6 / 11,1 | 45–65 | **zor, aralık dışı** |

Parantez içi: k18-fighter / k18-wizard. Zaman aşımı yok (18,6 dk). Yeni düşman listesi denenmedi.

Neden (çıkarım ⚠, ayrı ölçülmedi):
1. **Hasar yarılanması:** boss her turun sonunda batık. Partinin bütün hasarı (menzilli, büyü) batık boss'a yarı gidiyor.
   Yakın dövüşçü yüzeyden vuramıyor; etkili HP ≈ 1280.
2. **Hazırlıklı kol artık korumuyor:** `sim-boss.json` elementi thunder. Parti thunder direnci alıyor, ama asıl hasar artık soğuk
   buz nefesi (18d10, ort. 99, ≥ 2 hedefte).

**Öneri (uygulanmadı; kullanıcı kararı):** etki büyükten küçüğe tahmini sıra:
1. **Hazırlıklı kolun elementi `cold`** (`data/sim-boss.json` `alphawyrm`): ölçüm kolu nefese uyar. Tek başına aralığa
   yaklaştırabilir.
2. **HP 640 → ≈ 450** (yarılanmayla etkili ≈ 900) ya da **nefes zarı 18d10 → 14d10**.
3. **Eşlikçi eklenmez:** boss zaten fazla güçlü; liste değişikliği yönü ters.
Ölçüm, seçilen ayardan sonra 100 tohumla.

## Not: ALPHAZAR-DALIS (2026-12-06, kural sürümü 126) — Alphazar dalış önce/sonra

Komut: `npm run sim:boss -- 100 --boss alphawyrm --partiler k18-wizard,k18-fighter --kol hazırlıklı --zorluk normal`
(Bataklık Adaları, seviye 20). "Önce" aynı komut `--kural-surumu 125` ile.

| Boss | Parti sv. | Değişiklik | Önce (125) | Sonra (126) | Hedef | Durum |
|---|---|---|---|---|---|---|
| Alphazar (Kadim) | 20 | bonus eylemle dalış + tepkiyle yakalama; YZ: yüzeye çık, saldır, dal | %98 (97 / 99), ort. tur 12,5 / 12,7 | **%96** (94 / 98), ort. tur 11,2 / 11,3 | 45–65 | **kolay, aralık dışı** |

Parantez içi: k18-fighter / k18-wizard. Zaman aşımı yok (21,9 dk / 18,8 dk).
- Dalış döngüsü çalışıyor: yerel prob betiğiyle 3 tohumda boss her tur yüzeye çıkıp saldırıyor, sonra dalıyor. Yakalama denemesi
  az: 20 k18-fighter tohumunda 2 `dive_grab`. Boss derin suyun içinde durduğu için erişimde yakın dövüşçü nadiren kalıyor.
- Dalış zorluğu değiştirmiyor (−2 puan): boss artık her tur yüzeyde saldırıyor, ama tur sonunda batık olduğu için menzilli tehdit
  yine azalıyor.

**Öneri (uygulanmadı; kullanıcı kararı):** denge canavar verisiyle değil, şunlarla:
1. **Düşman listesi** (`data/sim-boss.json` `alphawyrm` Normal): boss'a yüzücü eskortlar eklenir. Örnek: 2 Water Elemental ya
   da 1 Storm Giant. Hedef: aksiyon ekonomisi; seviye 20 dört kişilik partiye karşı tek efsanevi boss %90+ veriyor.
2. **Senaryo haritası:** kıyısı geniş, derin suyu partinin yürüyerek erişemeyeceği bir Bataklık haritası. Yakın dövüşçü suya
   giremezse menzilli/büyü ağırlıklı partiye karşı boss güçlenir. Ölçüm, değişiklik seçildikten sonra 100 tohumla.

## Not: DENGE-KARARLARI-ONAY (2026-12-05, kural sürümü 124) — Tarvok yerel ölçüm, Alfa Tail önce/sonra

Tarvok: `npx vite-node src/sim/moraTamGuc.ts -- 100 --boss tarvok --seviye N --parti boss-hedef --senaryo col` (yerel `icerik/`).
Alfa: `npm run sim:boss -- 100 --boss <kimlik> --partiler k18-fighter,k18-wizard --kol hazırlıklı --zorluk normal` (Bataklık Adaları);
"önce" = aynı parti, `efsanevi.json` Tail `oncePerTurn` geçici olarak kaldırılmış (ölçüm sonrası geri alındı).

| Boss | Parti sv. | Değişiklik | Önce | Sonra (100) | Hedef | Durum |
|---|---|---|---|---|---|---|
| Tarvok | 13 | yok (hedef seviye 13 doğrulandı) | — | **%35** | ≈%30 | hedefe yakın |
| Tarvok | 14 | — | — | %51 | ≈%30 | kolay |
| Alphatiny (Yavru) | 5 | yok (efsanevi yok) | — | **%94** (93 / 94) | 45–65 | kolay |
| Alphanair (Genç) | 10 | yok (efsanevi yok) | — | **%100** (100 / 99) | 45–65 | kolay |
| Alphanite (Yetişkin) | 15 | efsanevi Tail turda bir | %79 (84 / 74) | **%81** (83 / 79) | 45–65 | kolay |
| ~~Alphazar (Kadim)~~ | 20 | efsanevi Tail turda bir | ~~%59 (47 / 71, z1)~~ | ~~%60 (53 / 67)~~ | 45–65 | **geçersiz (kural sürümü 125'te hava kuralları kalktı)** |
| Alphazar (Kadim) | 20 | 125: hava kuralı yok (HAVA-H3) → 126: dalış (ALPHAZAR-DALIS) | %98 (97 / 99; 125) | **%96** (94 / 98; 126) | 45–65 | kolay, aralık dışı |

Parantez içi: k18-fighter / k18-wizard. Tail kısıtının etkisi küçük (+1/+2 puan); DENGE-DUZELT-2'deki büyük fark parti verisinden.

Alphazar güncellemesi (DENGE-NOTU, 2026-12-06): %60 satırı 124'e (sisli Bataklık Adaları) aitti. HAVA-H3 (125) ile sis haritadan
kalkınca k18-wizard 20 tohumda 20/20 kazandı (`harita/belgeler/K18-WIZARD-KONTROL.md`; aynı tohumlarda 124: 12/20). Yeni satırın
önce/sonra sayıları ALPHAZAR-DALIS ölçümünden: `npm run sim:boss -- 100 --boss alphawyrm --partiler k18-wizard,k18-fighter --kol
hazırlıklı --zorluk normal`, "önce" `--kural-surumu 125`. Denge önerisi (düşman listesi ya da senaryo haritası, uygulanmadı)
ALPHAZAR-DALIS dalında.
Regresyon `bossAtolyeRegresyon.test.ts` 12/12.

**Açık not (TAM-TEST öncesi ayrı inceleme):** k18-wizard partisi Alphazar'a karşı bir savaşı tur sınırına yakın uzatıyor (olası
kilitlenme ya da etkisiz tur döngüsü): "önce" koşusu 3,3 saat (bir savaş zaman aşımı, z1), "sonra" 20 dakika; k18-fighter 12–18 dakika.

## Not: KANCA-122 (2026-12-04/05, kural sürümü 122) — Cuggul Korucusu, Dalgıç, Yeniçeri ↔ SRD karşılığı

Yöntem: `npx vite-node src/sim/imzaRun.ts -- 100 --alt <kimlik> --seviye N --senaryo <senaryo> --yalniz <alt sınıf>` (senaryo başına
ayrı süreç, 8 paralel), 100 tohum × Çöl/Kale/Mağara/Orman = 400 savaş; parti `k18-ranger` / `k18-fighter`, karşılık
`data/alt-sinif-gorunum.json` `varsayilan` (Ranger: Hunter, Fighter: Champion (paket adı Gladyatör)). Hedef: fark ±5. `imzaRun.ts`
KANCA-122'den beri paket alt sınıfını da kabul eder (Yeniçeri = paket `samuray`). 400 savaşta iki oran farkının standart hatası ≈3–3,5 puan.

| Alt sınıf | Karşılık | Sv | Alt sınıf Ç / K / M / O | Karşılık Ç / K / M / O | Alt sınıf | Karşılık | Fark | Durum |
|---|---|---|---|---|---|---|---|---|
| Cuggul Korucusu | Hunter | 3 | 7 / 75 / 30 / 11 | 16 / 81 / 24 / 15 | 30,8% | 34,0% | −3,2 | aralıkta |
| Cuggul Korucusu | Hunter | 7 | 16 / 4 / 0 / 0 | 11 / 5 / 0 / 0 | 5,0% | 4,0% | +1,0 | aralıkta (parti tabanda) |
| Cuggul Korucusu | Hunter | 11 | 42 / 8 / 0 / 57 | 44 / 13 / 0 / 52 | 26,8% | 27,2% | −0,4 | parti verisi 9'da bitiyor, sonuç güvenilmez |
| Cuggul Korucusu | Hunter | 15 | 31 / 11 / 8 / 86 | 24 / 17 / 8 / 85 | 34,0% | 33,5% | +0,5 | parti verisi 9'da bitiyor, sonuç güvenilmez |
| Dalgıç | Hunter | 3 | 8 / 75 / 28 / 28 | 16 / 81 / 24 / 15 | 34,8% | 34,0% | +0,8 | aralıkta |
| Dalgıç | Hunter | 7 | 13 / 4 / 0 / 0 | 11 / 5 / 0 / 0 | 4,2% | 4,0% | +0,2 | aralıkta (parti tabanda) |
| Dalgıç | Hunter | 11 | 47 / 16 / 0 / 53 | 44 / 13 / 0 / 52 | 29,0% | 27,2% | +1,8 | parti verisi 9'da bitiyor, sonuç güvenilmez |
| Dalgıç | Hunter | 15 | 15 / 16 / 4 / 83 | 24 / 17 / 8 / 85 | 29,5% | 33,5% | −4,0 | parti verisi 9'da bitiyor, sonuç güvenilmez |
| Yeniçeri (Gülbank 3) | Champion | 5 | 46 / 8 / 61 / 40 | 38 / 8 / 51 / 27 | 38,8% | 31,0% | +7,8 | **aralık dışı** → ayar turu |
| Yeniçeri (Gülbank 3) | Champion | 11 | 88 / 59 / 97 / 57 | 75 / 45 / 97 / 77 | 75,2% | 73,5% | +1,7 | aralıkta; 11. seviye: `k18-fighter` verisi 9'da bitiyor |
| **Yeniçeri (Gülbank 2, son)** | Champion | 5 | 43 / 8 / 57 / 40 | 38 / 8 / 51 / 27 | **37,0%** | 31,0% | **+6,0** | **aralık dışı (1 puan)**; tek ayar turu kullanıldı |
| **Yeniçeri (Gülbank 2, son)** | Champion | 11 | 84 / 51 / 97 / 56 | 75 / 45 / 97 / 77 | **72,0%** | 73,5% | −1,5 | aralıkta; 11. seviye: `k18-fighter` verisi 9'da bitiyor |

- **Ayar (tek tur):** yalnız Yeniçeri, Gülbank 3 → 2 kullanım (`docs/ek-yama/kanca122.yama.json`, `node scripts/ek-yama.mjs`). 5. seviye
  +7,8 → +6,0, 11. seviye +1,7 → −1,5. Kalan +6,0 standart hata içinde; ikinci tur yapılmadı (görev sınırı). Sonraki adım için öneri
  (uygulanmadı): Tek Atım 1d10 → 1d8 ya da Gülbank geçici canı 10 ft dostlar yerine yalnız kendine.
- Cuggul Korucusu ve Dalgıç 3. ve 7. seviyede aralıkta, ayar yapılmadı (Dalgıç düğmeleri Zıpkın zarı ve Ağ At kullanımı dokunulmadan).
  7. seviyede `k18-ranger` partisi bu dört senaryoda %4–5'te: fark tabanda ölçülüyor, karşılaştırma zayıf.
- **Dalgıç duman** (derin sulu harita, `$env:DALGIC_TOHUM=20; npx vitest run src/sim/dalgicDuman.test.ts`, `k73d-kiyi` Mielikki Gölü
  kıyısı, 7. seviye, 20 savaş): kazanma %5; dalış 3, batıkken saldırı 9, su altı dezavantajı 0, nefes sayacı en çok 0, boğulma
  (Exhaustion) 0, Zıpkın isabeti 115, Halatı Çek 75, Ağ At 1. Dalış seyrek (yapay zekâ yalnız K73e su kararıyla dalar).

## Not: ANLATI-VE-MEKANIK 7 (2026-12-04, kural sürümü 122) — yeni yaratık bossları, ayar düğmesi CR (tek tur)

`npm run sim:liste`, 100 tohum, eşliksiz, Normal, `boss-hedef`; harita yaratığın bölgesinden; parti seviyesi CR'den. Ayar turu: ≥%90 → +3
(`data/boss-cr-ayar.json`). Özel kuralı planlı olan bosslar ölçülmedi. Ayrıntı `harita/belgeler/YENI-YARATIK-MEKANIK.md` §7.

| Boss | Harita | Parti sv. | CR önce → sonra | Önce | Sonra | Hedef | Durum |
|---|---|---|---|---|---|---|---|
| Kemik Bekçisi | Orman — Kemik Açıklığı | 8 | 10 → 13 | 98% | **95%** | 45–65 | kolay; parti verisi eksik (levels.8 yok), güvenilmez |
| Zincirli Heykel | Çöl | 8 | 10 → 13 | 94% | **87%** | 45–65 | kolay; parti verisi eksik, güvenilmez |
| Lanetli Kral | Çöl | 10 | 12 → 15 | 100% | **98%** | 45–65 | kolay |
| Girdap Ağzı | Gemi Enkazı | 12 | 15 → 18 → **15** | **100%** | (18'de 100%) | 45–65 | kolay; onaylı CR 15'e dönüldü (2026-12-05) |
| Yürüyen Koru | Orman | 12 | 15 → 18 → **15** | **100%** | (18'de 100%) | 45–65 | kolay; onaylı CR 15'e dönüldü (2026-12-05) |
| Lanetli Zindancı | Çöl | 13 | 16 → 19 | 100% | **100%** | 45–65 | kolay |
| Gonca-i Bükrek | Çöl | 20 | 27 (onaylı sabit) | 16% | — | 35–50 | zor; ayarlanmadı |

Hepsi aralık dışı; DENGE-DUZELT 4'teki gibi orta seviyede tek boss eğriyle kolay (≈+8 CR gerekir). Karar bekliyor (DECISIONS.md ANLATI-VE-MEKANIK).

## Not: DENGE-DUZELT 6 (2026-12-04, kural sürümü 121) — Tarvok ve Mora can eki ızgarası yeniden (yalnız ölçüm)

Tablolar `harita/belgeler/BOSS-CAN-EK.md` (boss-hedef, Çöl, eşliksiz, Normal, 100 tohum; can eki parametreyle, veriye yazılmadı).

| Boss | Hedef | Önce (120, en yakın hücre) | Sonra (121, en yakın hücre ★) | Not |
|---|---|---|---|---|
| Dağezen Tarvok | 11–13 ≈%30 | 12 / +0 → %13 | 12 / +0 → **%16** | can eki uzaklaştırır; 15. seviye %69–71 |
| Al-İha Mora | 15–17 ≈%20 | 16 / +115 → %17 | 16 / +115 → **%17** | 20. seviye artık 18'den kolay (+0: %90 / %83) |

## Not: DENGE-DUZELT-2 (2026-12-04, kural sürümü 121, değişmedi) — boss dengesi veriyle

Yöntem: katalog bossları `sim:boss` (hazırlıklı, Normal, `k18-fighter` + `k18-wizard` ortalaması, 100 tohum); kâğıt bosslar
`moraTamGuc.ts` (boss-hedef, Çöl, eşliksiz, Normal, 100 tohum). **Parti değişti:** `k18-fighter`/`k18-wizard` artık `bh-*` üyeleriyle
(aynı kâğıtlar; 10, 11, 12, 15, 20'de gerçek seviye verisi, eskiden 5. seviye seçimleri). "Önce" sütunları eski partiyle; fark büyük
ölçüde partiden (Gammawyrm'de boss verisi aynıyken %6 → %55).

| Boss | Parti sv. | Değişiklik | Önce | Sonra (100) | Hedef | Durum |
|---|---|---|---|---|---|---|
| Mora | 16 | `canEk` 115 veriye | %17 (ölçüm, +115) | **%17** | ≈%20 (±5) | hedefte |
| Tarvok | 12 | yok (kalibrasyon) | %13 (icerik/) | %26 (fikstür) | — | karşılaştırılamaz |
| Tarvok | 13 | hedef seviye 20 → 13 (`sim-boss.json`) | — | **%54** (fikstür) | ≈%30 | yerelde yeniden ölçülmeli |
| Tarvok | 14 | — | — | %56 (fikstür) | ≈%30 | — |
| Alphlet (Yavru) | 5 | Tail turda bir (Yavru'da efsanevi yok) | %94 | **%94** | 45–65 | kolay |
| Alphyr (Genç) | 10 | aynı (Genç'te efsanevi yok) | %99 | **%100** | 45–65 | kolay |
| Alphadrake (Yetişkin) | 15 | efsanevi Tail turda bir | %51 | **%81** | 45–65 | kolay |
| Alphawyrm (Kadim) | 20 | efsanevi Tail turda bir | %11 | **%60** | 45–65 | aralıkta |
| Gammawyrm (Kadim) | 20 | yok | %6 | **%55** | 45–65 | aralıkta |
| Kongilla (Sv.2) | 11 | yok | %100 | **%98** | 45–65 | kolay |
| Cerbedo (Sv.2) | 11 | yok | %100 | **%98** | 45–65 | kolay |
| Mirath (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |
| Gongi (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |
| Hydras (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |
| Mothcoon (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |
| Thunderse (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |
| Wolfie (Sv.2) | 11 | yok | %100 | **%100** | 45–65 | kolay |

Mora ve Tarvok ölçümleri bulutta, `icerik/` yokken (bossların paket alt sınıfları yüklenmedi, fikstür). Mora 16 + 115 yereldeki
ölçümle aynı çıktı (%17), Tarvok değil (12. sv. %13 → %26): Tarvok'un 13. seviye değeri yerelde doğrulanmalı. Alfa Yetişkin'de Body
Sweep artık seçiliyor (3 savaş: Tail 14, Pulse 17, Body Sweep 5; önce 0). Alphadrake %51 → %81 ve Alphawyrm %11 → %60 farkının çoğu
parti verisinden (aynı partiyle Tail-öncesi ölçüm yapılmadı).

## Not: DENGE-DUZELT 4 (2026-12-04, kural sürümü 121) — Mühür Sv.2 ve Sigma/Omega/Delta Yavru/Genç, hedef parti seviyesi +2

Aynı yöntem (hazırlıklı, Normal, iki parti); kaydırmalar sıfırlandı (0. tur), 1. tur +3, 2. tur +1. "Önce" = DENGE-DEVAM 4 son tablosu
(eski parti seviyesi, aynı CR). Mothraq ve Stormer'a dokunulmadı.

| Boss | Parti sv. eski → yeni | CR (kaydırmasız → son) | Önce (eski sv., 100) | 0. tur (25) | 1. tur +3 (25) | Sonra +4 (100) | Hedef 45–65 |
|---|---|---|---|---|---|---|---|
| Cimbom (Sv.2) | 9 → 11 | 10 → 14 | 96% | 100% | 100% | **98%** | kolay |
| Kongilla (Sv.2) | 9 → 11 | 9 → 13 | 99% | 100% | 100% | **100%** | kolay |
| Cerbedo (Sv.2) | 9 → 11 | 9 → 13 | 100% | 100% | 100% | **100%** | kolay |
| Mirath (Sv.2) | 9 → 11 | 9 → 13 | 100% | 100% | 100% | **100%** | kolay |
| Gongi (Sv.2) | 9 → 11 | 9 → 13 | 100% | 100% | 100% | **100%** | kolay |
| Lighty (Sv.2) | 9 → 11 | 9 → 13 | 90% | 98% | 98% | **98%** | kolay |
| Hydras (Sv.2) | 9 → 11 | 8 → 12 | 100% | 100% | 100% | **100%** | kolay |
| Mothcoon (Sv.2) | 9 → 11 | 8 → 12 | 100% | 100% | 100% | **100%** | kolay |
| Thunderse (Sv.2) | 9 → 11 | 8 → 12 | 100% | 100% | 100% | **100%** | kolay |
| Wolfie (Sv.2) | 9 → 11 | 8 → 12 | 100% | 100% | 100% | **100%** | kolay |
| Sigmlet (Yavru) | 5 → 7 | 5 → 9 | 75% | 100% | 100% | **97%** | kolay |
| Sigmyr (Genç) | 10 → 12 | 11 → 15 | 92% | 100% | 100% | **98%** | kolay |
| Omeglet (Yavru) | 5 → 7 | 6 → 10 | 79% | 100% | 100% | **97%** | kolay |
| Omegyr (Genç) | 10 → 12 | 12 → 16 | 99% | 100% | 100% | **100%** | kolay |
| Deltlet (Yavru) | 5 → 7 | 6 → 10 | 80% | 100% | 100% | **99%** | kolay |
| Deltyr (Genç) | 10 → 12 | 13 → 17 | 82% | 100% | 100% | **98%** | kolay |

Son CR'ler DENGE-DEVAM 4'tekiyle aynı (+4); fark yalnız parti seviyesi. Hedef seviyeyi yükseltmek bu bossları **kolaylaştırdı**: iki
tur sınırında (+4) hiçbiri aralığa girmedi. Aralığa girmek için CR'nin ≈+8 itilmesi gerekir; bu Sv.2 < Sv.3 ve Yavru < Genç < Yetişkin
sırasını bozar (Deltyr 17, Deltadrake 20). Ayrıca `k18-*` partilerinin verisi 9. seviyede bitiyor: 11/12. seviye ölçümü 5. seviye
seçimleriyle (DENGE-DUZELT 2 açığı). Karar bekliyor (DECISIONS.md DENGE-DUZELT 4).

## Not: DENGE-DUZELT 5 (2026-12-04, kural sürümü 121) — Alfa hattı Bataklık Adaları'nda (statlar aynı)

Hazırlıklı kol, Normal, iki parti (`k18-fighter`, `k18-wizard`), 100 tohum; senaryo Kanyon Nehri → Bataklık Adaları (en çok derin su).

| Boss | Parti sv. | CR | Önce (Kanyon Nehri, 100) | Sonra (Bataklık Adaları, 100) | Hedef 45–65 |
|---|---|---|---|---|---|
| Alphlet (Yavru) | 5 | 7 | 100% | **94%** | kolay |
| Alphyr (Genç) | 10 | 14 | 100% | **99%** | kolay |
| Alphadrake (Yetişkin) | 15 | 21 | 100% | **51%** | aralıkta |
| Alphawyrm (Kadim) | 20 | 28 | 97% | **11%** | zor |

Thunder Breath itme/Prone/konsantrasyon uygulanıyor (etiket eskiydi); Body Sweep veri sırasında Tail'in arkasında kaldığı için seçilmiyor
(karar bekliyor, DECISIONS.md DENGE-DUZELT 5).

## Not: DENGE-DEVAM 6 / BOSS-CAN-EK (2026-12-03, kural sürümü 120) — Tarvok ve Mora can eki, yalnız ölçüm

Tablolar `harita/belgeler/BOSS-CAN-EK.md` (boss-hedef, Çöl, eşliksiz, Normal, 100 tohum; can eki parametreyle, veriye yazılmadı).
Tarvok hedefi (11–13 ≈%30) tutmuyor: 12. seviye %11–13, 15. seviye %70–74, can eki etkisi küçük; Rage yapay zekâda hiç açılmıyor.
Mora hedefi (15–17 ≈%20): 16. seviye + 115 can → %17. Aralık dışı/tuhaf: Mora 20. seviye 18'den zor (%35 / %83, can eki 0).

## Not: DENGE-DEVAM 4 (2026-12-03, kural sürümü 120) — Mühür Ruhu ve taş ejderhaları, ayar düğmesi CR

Hazırlıklı kol (partiye bossun elementine direnç), Normal liste, iki parti ortalaması (`k18-fighter`, `k18-wizard`), `src/sim/bossRun.ts`;
hızlı turlar 25 tohum, son tablo 100 tohum, en çok 4 süreç. Parti seviyesi sabit: Mühür Sv.2 → 9, Sv.3 → 20; Yavru 5, Genç 10,
Yetişkin 15, Kadim 20. Hedef: parti kazanımı %45–65. Düğme `data/boss-cr-ayar.json` `kaydir` (kimlik → CR farkı; 1. tur ≥90 +3,
75–89 +2, 66–74 +1, 35–44 −1, 15–34 −2, <15 −3; 2. tur en çok ±1); kaydırılan bossun AC/HP/saldırı/DC/tur hasarı/nefesi yeni CR'nin
eğrisinden (`scripts/lib/boss-egri.mjs` `crAyar`), boss çarpanı ve LR kuralları aynı. "Önce" sütunu kaydırma öncesi 25 tohum.

| Boss | Kimlik | Parti sv. | CR eski → yeni | Önce (25 tohum) | 1. tur (25) | Sonra (100) | Hedef 45–65 |
|---|---|---|---|---|---|---|---|
| Cimbom (Sv.2) | `cimbom` | 9 | 10 → 14 (+4) | 98% | 96% | **96%** | kolay |
| Cimbombom (Sv.3) | `cimbombom` | 20 | 26 → 24 (-2) | 42% | 44% | **46%** | aralıkta |
| Kongilla (Sv.2) | `kongilla` | 9 | 9 → 13 (+4) | 100% | 98% | **99%** | kolay |
| Kongark (Sv.3) | `kongark` | 20 | 25 → 21 (-4) | 4% | 40% | **52%** | aralıkta |
| Cerbedo (Sv.2) | `cerbedo` | 9 | 9 → 13 (+4) | 100% | 100% | **100%** | kolay |
| Cerbones (Sv.3) | `cerbones` | 20 | 24 → 23 (-1) | 30% | 76% | **52%** | aralıkta |
| Mirath (Sv.2) | `mirath` | 9 | 9 → 13 (+4) | 100% | 100% | **100%** | kolay |
| Mirage (Sv.3) | `mirage` | 20 | 24 → 24 | 60% | — | **57%** | aralıkta |
| Gongi (Sv.2) | `gongi` | 9 | 9 → 13 (+4) | 100% | 100% | **100%** | kolay |
| Gongar (Sv.3) | `gongar` | 20 | 23 → 27 (+4) | 92% | 66% | **48%** | aralıkta |
| Lighty (Sv.2) | `lighty` | 9 | 9 → 13 (+4) | 96% | 90% | **90%** | kolay |
| Lightaur (Sv.3) | `lightaur` | 20 | 23 → 19 (-4) | 6% | 40% | **49%** | aralıkta |
| Hydras (Sv.2) | `hydras` | 9 | 8 → 12 (+4) | 100% | 100% | **100%** | kolay |
| Hydraxe (Sv.3) | `hydraxe` | 20 | 22 → 23 (+1) | 82% | 40% | **60%** | aralıkta |
| Mothcoon (Sv.2) | `mothcoon` | 9 | 8 → 12 (+4) | 100% | 100% | **100%** | kolay |
| Mothraq (Sv.3) | `mothraq` | 20 | 22 → 25 (+3) | 84% | 84% | **77%** | kolay |
| Thunderse (Sv.2) | `thunderse` | 9 | 8 → 12 (+4) | 100% | 100% | **100%** | kolay |
| Stormer (Sv.3) | `stormer` | 20 | 21 → 25 (+4) | 98% | 84% | **69%** | kolay |
| Wolfie (Sv.2) | `wolfie` | 9 | 8 → 12 (+4) | 100% | 100% | **100%** | kolay |
| Wolfgang (Sv.3) | `wolfgang` | 20 | 20 → 24 (+4) | 100% | 70% | **50%** | aralıkta |
| Sigmlet (Yavru) | `sigmlet` | 5 | 5 → 9 (+4) | 96% | 82% | **75%** | kolay |
| Sigmyr (Genç) | `sigmyr` | 10 | 11 → 15 (+4) | 100% | 100% | **92%** | kolay |
| Sigmadrake (Yetişkin) | `sigmadrake` | 15 | 18 → 22 (+4) | 100% | 72% | **53%** | aralıkta |
| Sigmawyrm (Kadim) | `sigmawyrm` | 20 | 25 → 26 (+1) | 74% | 50% | **51%** | aralıkta |
| Omeglet (Yavru) | `omeglet` | 5 | 6 → 10 (+4) | 100% | 82% | **79%** | kolay |
| Omegyr (Genç) | `omegyr` | 10 | 12 → 16 (+4) | 100% | 98% | **99%** | kolay |
| Omegadrake (Yetişkin) | `omegadrake` | 15 | 19 → 22 (+3) | 100% | 62% | **61%** | aralıkta |
| Omegawyrm (Kadim) | `omegawyrm` | 20 | 26 → 26 | 54% | — | **59%** | aralıkta |
| Deltlet (Yavru) | `deltlet` | 5 | 6 → 10 (+4) | 100% | 84% | **80%** | kolay |
| Deltyr (Genç) | `deltyr` | 10 | 13 → 17 (+4) | 96% | 96% | **82%** | kolay |
| Deltadrake (Yetişkin) | `deltadrake` | 15 | 20 → 20 | 60% | — | **60%** | aralıkta |
| Deltawyrm (Kadim) | `deltawyrm` | 20 | 27 → 24 (-3) | 22% | 44% | **46%** | aralıkta |
| Alphlet (Yavru) | `alphlet` | 5 | 7 → 7 | 100% | — | **100%** | kolay |
| Alphyr (Genç) | `alphyr` | 10 | 14 → 14 | 100% | — | **100%** | kolay |
| Alphadrake (Yetişkin) | `alphadrake` | 15 | 21 → 21 | 100% | — | **100%** | kolay |
| Alphawyrm (Kadim) | `alphawyrm` | 20 | 28 → 28 | 100% | — | **97%** | kolay |
| Gamlet (Yavru) | `gamlet` | 5 | 8 → 11 (+3) | 96% | 62% | **64%** | aralıkta |
| Gammyr (Genç) | `gammyr` | 10 | 15 → 19 (+4) | 92% | 86% | **62%** | aralıkta |
| Gammadrake (Yetişkin) | `gammadrake` | 15 | 22 → 22 | 26% | — | **23%** | zor |
| Gammawyrm (Kadim) | `gammawyrm` | 20 | 29 → 29 | 0% | — | **1%** | zor |

**Aralıkta:** Sv.3'ün 8/10'u, mücevher Yetişkin/Kadim'in 7/10'u, Gamma Yavru ve Genç.

**Aralık dışı (iki tur sınırı doldu):**
- **Bütün Sv.2 (90–100%):** +4 CR'de bile 9. seviye parti iki Sv.1 eşliğindeki Sv.2'yi kolay yener. Sv.2'nin tur hasarı ve HP'si
  CR'yle yükselse de tek boss + iki zayıf eşlik 9. seviye iki kişilik partinin kaynaklarına yetişmiyor. Karar bekliyor: Sv.2'nin
  hedef seviyesi (9 yerine 11–12) ya da listeye üçüncü eşlik; CR'yi daha da itmek (≥ +6) Sv.3 ile sırayı bozar.
- **Mothraq 77, Stormer 69:** iki turda +3/+4; üçüncü tur yok.
- **Yavru ve Genç (Sigma, Omega, Delta) 75–99%:** +4 sınırında. Omegyr 99, Sigmyr 92: tek düşman ve 10. seviye; ayrıca hat sırasında
  Genç CR'si Yetişkin'e yaklaşıyor (Delta 17 → 20, Gamma 19 → 22).
- **Alpha hattı (97–100%), kaydırılmadı — çalışmayan yetenek, CR'yle örtülmedi.** Tanı (`npx vite-node src/sim/bossUcTani.ts -- 10
  --boss alphadrake|alphawyrm --parti k18-fighter --dokum`, Kanyon Nehri): Bite/Claw çoklu saldırısı savaş başına 0,1 kez; Alpha
  amfibik ve kanatsız, karada hızı 20–30 ft, Kanyon Nehri'nde yakın dövüşe çoğu tur yetişemiyor; Thunder Breath (hazırlıklı parti yarı
  hasar) ve 20 ft erişimli tek Tail'e kalıyor. Tur hasarı ≈25–70, eğri hedefi ≈99–127. Body Sweep hiç kullanılmıyor; Thunder Breath eki
  ("30 ft itilir, Prone, konsantrasyon bozulur") kısmen bağlı. Çözüm adayı (karar bekliyor): karada yüzme hızına yakın yürüme ya da
  su altıgeni olan bir senaryo, Body Sweep'in YZ'de seçilmesi.
- **Gammadrake 23, Gammawyrm 1, kaydırılmadı — tek yetenek savaşı bitiriyor.** Tanı (Dağ Karakolu, 10 tohum): efsanevi Tail turda 3 kez
  (savaş başına 13–15), en büyük hasar kaynağı (Yetişkin 362, Kadim 490 hasar/savaş; Kadim'de toplamın ≈%43'ü); boss yüksek zemine
  zıplayıp avantaj alıyor ve AC 12 büyücüyü (Mira) odaklıyor; partinin iyileştirme gidip gelmesiyle parti çıktısı ≈30 hasar/tur. Force
  Breath eki ("çekilir, uçuşu biter, hız 0") yalnız veriyle bağlanan kısım. Body Sweep hiç kullanılmıyor. Karar bekliyor: efsanevi eylem
  hakkının (3) aynı eyleme tek turda harcanmaması ya da Gamma Tail'in hasarı.
- **Araç notu:** tanı ilk çalıştırmada Elemental Pulse'ı da "kullanılmayan" sayıyordu (TR adı küçük harfe çevrilirken eşleşmiyordu);
  `bossUcTani` artık `toLocaleLowerCase('tr')` ile eşler. Kullanılmayan efsanevi eylem dört kayıtta da yalnız Body Sweep.

## Not: MORA-GUC-BAGLA B5 (2026-12-03, kural sürümü 119) — eşliksiz Mora, yerel `icerik/` ile; zincir DC 18 (veri) ve 16 (yalnız ölçüm)

Kurulum: `npx vite-node src/sim/moraTamGuc.ts -- 100 --seviye <15|16|17> --parti boss-hedef --senaryo col [--zincir-dc 16]` (Çöl, Normal,
tohum 1–100). Hedef (BOSS-AYAR-2): 16. seviyede ≈ %20, kabul %15–30. Ayrıntı ve güç dökümü `harita/belgeler/MORA-TAM-GUC.md`.

| Sv. | DC 18: kazanım | ort. tur | başarılı atlama / savaş | DC 16: kazanım | ort. tur | başarılı atlama / savaş |
|---|---|---|---|---|---|---|
| 15 | %25 | 11,2 | 11,5 | %34 | 11,3 | 7,3 |
| 16 | **%33** (kabulün 3 puan üstü) | 12,1 | 12,1 | %55 | 12,9 | 8,4 |
| 17 | %63 | 11,6 | 8,4 | %74 | 10,6 | 5,4 |

DC değişmedi (18). Aralık dışı: 16. seviye %33 (kabul üst sınırı %30); karar bekliyor.

## Not: MORA-CUBBE-VE-DENGE 3 (2026-11-30, kural sürümü 118) — eşliksiz Mora; **icerik/ olmadan, fikstürle ölçüldü; yerelde yeniden ölçülecek**

> ⚠ Bulut ortamında yerel `icerik/` yok: alt sınıflar test fikstüründen (SRD 12). Mora'nın paket alt sınıfları (Wizard `aldatma-ogretisi`,
> Sorcerer `ceren-urperten`, Warlock `hortlak`) ve bütün özellikleri bu ölçümde **yok**: yerelde Mora daha güçlü çıkacak. Sayılar yön
> göstergesidir; kesin ayar yerel ölçümle (aynı komut) yapılacak. Ayrıntılı güç dökümü `harita/belgeler/MORA-TAM-GUC.md`.

Kurulum: `npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye 15,16,17 --parti <boss-hedef|standart> --senaryo <col|magara> --tablo`
(`data/sim-boss.json` `mora` satırı, eşliksiz, Normal; tohum 1–100; iki taraf yapay zekâ). Hedef (BOSS-AYAR-2): boss-hedef partisi (4 kişi)
16. seviyede ≈ %20 (kabul %15–30; bu görevde kullanıcı kararıyla bulutta %15–35). Standart parti (5 kişi) yan sütun. "Ort." Çöl ve
Mağara'nın birleşimi. Adımlar birikimlidir:

- **taban:** açılış hamlesi (117) + yeni cübbe (AC 12 + DEX + 2, DEX 14), DC 16, Faz 2 6d10, zincir dönüşü açık.
- **a1 / a2:** öncelikli kontrol büyüleri (`yz.buyuOnceligi`: Forcecage, Dominate Person, Hypnotic Pattern, Mass Suggestion, ilk 2 tur);
  a1 `zincirBitinceDon` açık, a2 kapalı. a2 Mora için daha zor (boss-hedef 16: %88 / %96) → **kapalı** seçildi. (a) ölçümü kural sürümü 117
  ağacında yapıldı (öncelikli büyü YZ'si o an 113+ kapısındaydı); sonra eski sürüm altınları değişmesin diye 118'e bağlandı, davranış 118'de aynı.
- **b:** Sarkaç büyü odağı (+3 büyü saldırısı, +2 DC) ve cübbenin Algıdan Silinme'si (30 ft ve ötesinden saldırıya dezavantaj; saldıran
  Frightened ise 15 ft); kural sürümü 118.
- **c:** zincir WIS DC 16 → 18 (**geçici, yerel ölçüme kadar**).
- **d1:** Faz 2 geçici can 6d10 → 30d10 (**geçici, yerel ölçüme kadar**). 16. seviye boss-hedef ort. %28: aralıkta, durdu.

| Adım | Parti | Sv. | Çöl | Mağara | **Ort.** | Ort. tur | Ort. zincir (en çok) | Ölen karakter / savaş | Açılış tutma | Efsanevi / savaş | Shield / Counterspell | İlk kontrol büyüsü turu (savaş) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| taban | boss-hedef | 15 | %98 | %88 | **%93** | 4,6 | 0,54 (6) | 0,04 | %74 | 6,4 | 0,89 / 0,43 | 1,8 (50/200) |
| taban | boss-hedef | 16 | %99 | %93 | **%96** | 4,4 | 0,58 (11) | 0,03 | %78 | 6,3 | 1,06 / 0,38 | 2,1 (60/200) |
| taban | boss-hedef | 17 | %100 | %99 | **%100** | 3,5 | 0,27 (3) | 0,01 | %80 | 4,7 | 0,61 / 0,04 | 2,5 (13/200) |
| taban | standart | 15 | %100 | %84 | **%92** | 4,0 | 0,65 (11) | 0,07 | %54 | 6,1 | 0,77 / 0,27 | 2,4 (36/200) |
| taban | standart | 16 | %100 | %87 | **%94** | 4,2 | 0,61 (7) | 0,07 | %54 | 6,2 | 0,76 / 0,24 | 2,1 (39/200) |
| taban | standart | 17 | %100 | %98 | **%99** | 3,0 | 0,43 (5) | 0,03 | %54 | 4,5 | 0,49 / 0,10 | 2,0 (24/200) |
| a1 | boss-hedef | 15 | %99 | %82 | **%90** | 5,2 | 0,63 (6) | 0,06 | %74 | 7,4 | 0,96 / 0,44 | 1,1 (197/200) |
| a1 | boss-hedef | 16 | %99 | %94 | **%96** | 5,0 | 0,65 (11) | 0,02 | %78 | 7,1 | 1,09 / 0,38 | 1,0 (198/200) |
| a1 | boss-hedef | 17 | %100 | %100 | **%100** | 3,7 | 0,40 (6) | 0,00 | %80 | 5,2 | 0,57 / 0,08 | 1,0 (194/200) |
| a1 | standart | 15 | %99 | %84 | **%92** | 4,7 | 0,74 (11) | 0,07 | %54 | 7,2 | 0,84 / 0,33 | 1,0 (197/200) |
| a1 | standart | 16 | %100 | %87 | **%94** | 4,7 | 0,72 (8) | 0,04 | %54 | 7,3 | 0,88 / 0,33 | 1,0 (198/200) |
| a1 | standart | 17 | %99 | %97 | **%98** | 3,5 | 0,64 (8) | 0,02 | %54 | 5,1 | 0,62 / 0,18 | 1,0 (198/200) |
| a2 | boss-hedef | 15 | %88 | %63 | **%76** | 7,0 | 0,66 (8) | 0,19 | %74 | 7,2 | 1,04 / 0,40 | 1,1 (196/200) |
| a2 | boss-hedef | 16 | %95 | %80 | **%88** | 6,8 | 0,61 (11) | 0,14 | %78 | 7,1 | 0,96 / 0,48 | 1,0 (198/200) |
| a2 | boss-hedef | 17 | %97 | %96 | **%96** | 4,8 | 0,45 (6) | 0,06 | %80 | 5,4 | 0,54 / 0,17 | 1,0 (194/200) |
| a2 | standart | 15 | %94 | %68 | **%81** | 6,2 | 0,75 (9) | 0,16 | %54 | 7,3 | 0,85 / 0,43 | 1,0 (197/200) |
| a2 | standart | 16 | %97 | %66 | **%82** | 6,2 | 0,74 (8) | 0,14 | %54 | 7,0 | 0,78 / 0,40 | 1,0 (198/200) |
| a2 | standart | 17 | %99 | %86 | **%92** | 4,6 | 0,66 (11) | 0,07 | %54 | 5,6 | 0,69 / 0,19 | 1,0 (198/200) |
| b | boss-hedef | 15 | %66 | %41 | **%54** | 8,1 | 0,65 (11) | 0,33 | %74 | 8,0 | 1,01 / 0,64 | 1,1 (198/200) |
| b | boss-hedef | 16 | %78 | %56 | **%67** | 8,2 | 0,69 (6) | 0,17 | %78 | 8,1 | 1,20 / 0,67 | 1,0 (198/200) |
| b | boss-hedef | 17 | %86 | %88 | **%87** | 6,6 | 0,47 (6) | 0,12 | %80 | 7,2 | 0,72 / 0,39 | 1,1 (198/200) |
| b | standart | 15 | %44 | %41 | **%42** | 7,8 | 0,81 (11) | 0,38 | %54 | 8,3 | 0,92 / 0,68 | 1,0 (198/200) |
| b | standart | 16 | %48 | %38 | **%43** | 7,6 | 0,80 (10) | 0,37 | %54 | 8,3 | 0,96 / 0,75 | 1,0 (198/200) |
| b | standart | 17 | %78 | %65 | **%72** | 6,4 | 0,59 (6) | 0,22 | %54 | 7,2 | 0,79 / 0,57 | 1,0 (200/200) |
| c | boss-hedef | 15 | %50 | %29 | **%40** | 7,9 | 0,96 (11) | 0,23 | %63 | 7,1 | 0,92 / 0,51 | 1,1 (199/200) |
| c | boss-hedef | 16 | %53 | %38 | **%46** | 8,3 | 0,98 (12) | 0,25 | %70 | 7,2 | 1,04 / 0,66 | 1,0 (198/200) |
| c | boss-hedef | 17 | %82 | %78 | **%80** | 7,2 | 0,77 (9) | 0,14 | %73 | 7,0 | 0,64 / 0,43 | 1,1 (198/200) |
| c | standart | 15 | %33 | %36 | **%34** | 7,8 | 1,11 (11) | 0,37 | %44 | 8,0 | 1,00 / 0,59 | 1,0 (198/200) |
| c | standart | 16 | %37 | %27 | **%32** | 8,0 | 1,19 (12) | 0,31 | %45 | 8,1 | 0,92 / 0,67 | 1,0 (198/200) |
| c | standart | 17 | %67 | %52 | **%60** | 6,8 | 0,91 (9) | 0,19 | %47 | 7,2 | 0,86 / 0,52 | 1,0 (200/200) |
| d1 | boss-hedef | 15 | %21 | %17 | **%19** | 9,2 | 0,99 (11) | 0,35 | %63 | 8,8 | 1,06 / 0,76 | 1,1 (199/200) |
| d1 | boss-hedef | 16 | %30 | %25 | **%28** | 9,9 | 0,99 (12) | 0,29 | %70 | 9,1 | 1,24 / 0,66 | 1,0 (198/200) |
| d1 | boss-hedef | 17 | %66 | %57 | **%62** | 9,8 | 0,74 (10) | 0,23 | %73 | 9,9 | 0,94 / 0,70 | 1,0 (198/200) |
| d1 | standart | 15 | %17 | %9 | **%13** | 8,8 | 1,17 (11) | 0,47 | %44 | 9,1 | 1,04 / 0,69 | 1,0 (198/200) |
| d1 | standart | 16 | %17 | %14 | **%16** | 8,9 | 1,19 (12) | 0,40 | %45 | 9,4 | 0,96 / 0,73 | 1,0 (199/200) |
| d1 | standart | 17 | %32 | %27 | **%30** | 8,8 | 0,99 (12) | 0,47 | %47 | 9,3 | 1,15 / 0,55 | 1,0 (200/200) |

Sütunlar: Ort. zincir = bossun atlama denediği turlarda başarılı atlama sayısı; Açılış tutma = açılış hamlesinde hedefin save'i tuttu
(zihin bedende kaldı); İlk kontrol büyüsü turu = öncelikli dört büyüden ilkinin ortalama turu (kullanılan savaş / bütün savaş). a1/a2
satırlarının bir kısmı (arka plan süre sınırında kesilen süreçler) aynı kodla ayrı süreçte yeniden üretildi; değerler aynı kurulum.

(d) yoklamaları (yalnız 16. seviye, boss-hedef, 40 tohum; gürültü ±%7; Çöl / Mağara / ort.): Faz 2 20d10 %55 / %32,5 / %44; + efsanevi hak
4 **aynı** (%44: hak tavanına hiç ulaşılmıyor, savaş başına ~8 efsanevi eylem / ~11 tur); 20d10 + can eki 60 %31; 30d10 %27,5; 20d10 + can
eki 100 %20; 20d10 + can eki 140 %24; 35d10 %20; 40d10 %22,5. Kullanıcı kararı: 30d10 (bulutta %20'ye tam oturtulmadı; yerelde Mora daha güçlü).

DC 16 ile aynı ölçüm: `data/kagit-dusmanlar.json` → `kagitlar.mora.sheet.bossProfili.zihinAtlama.dc` 18 → 16 (başka alan değişmez).

Gözlem: Tarvok ve Hex'e dokunulmadı (regresyonları aynı).

## Not: MORA-DENGE (a) (2026-11-30, kural sürümü 116) — yapay zekâ bedenine dönüş; yalnız YZ kararı

Aynı kurulum (`npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye <15|16|17>`; Çöl, eşliksiz Mora, Normal, standart parti, tohum 1–100).
Değişiklik yalnız YZ (`data/yapay-zeka.json` `zihin.zincirBitinceDon`, `bedenDegerCarpani`): zincir kesilince zihin bedenine döner; turun
başında bedenin turu konağın saldırısından değerliyse önce döner. Zincir DC 16, kaçınma DC 14, Mora DEX 13 (AC 16) aynı; DC/DEX/HP ve
eşlikçi denemeleri bu görevde yapılmadı (kullanıcı güncellemesi: MORA-CUBBE-VE-DENGE görevine kaldı).

| Deneme | Parti sv. | Parti kazanımı | Ort. tur | Ort. zincir (en uzun) | Atlama denemesi / savaş | Konaktan dostlara hasar / tur | Boş bedene isabet | Dönüş / savaş |
|---|---|---|---|---|---|---|---|---|
| ZIHIN-ATLAMA-2 (önce) | 15 | %97 | 5,1 | 0,60 (9) | 7,0 | 6,7 | 160/252 | 1,20 |
| ZIHIN-ATLAMA-2 (önce) | 16 | %96 | 5,0 | 0,59 (7) | 6,7 | 5,9 | 178/275 | 1,16 |
| ZIHIN-ATLAMA-2 (önce) | 17 | %97 | 3,1 | 0,37 (4) | 3,2 | 4,0 | 103/147 | 0,54 |
| (a) YZ dönüşü | 15 | **%99** | 3,5 | 0,54 (5) | 4,3 | 3,9 | 0/0 | 0,87 |
| (a) YZ dönüşü | 16 | **%99** | 3,4 | 0,59 (7) | 4,2 | 4,0 | 0/0 | 0,92 |
| (a) YZ dönüşü | 17 | **%100** | 2,4 | 0,37 (4) | 2,3 | 2,0 | 0/0 | 0,39 |

Hedef Normal (15 ≈ %65, 16 ≈ %55, 17 ≈ %45) ile kolaylık (%70–85) çok dışında; (a) Mora'yı **zorlaştırmadı, biraz kolaylaştırdı**:
zincir bitince dönen Mora'nın bedeni yeniden her hasara açık (boş bedene saldırı 0: beden hiç boş kalmıyor), savaş 1,5 tur kısaldı,
konaktan dostlara hasar yarıya indi. Bedenin büyü turu ve efsanevi eylemleri dönüşle geri geliyor ama partinin hasarını telafi etmiyor.
**Öneri (onay bekler; uygulanmadı):** `zincirBitinceDon` kapatılırsa ZIHIN-ATLAMA-2 davranışına döner (yalnız veri). Asıl açık savunma:
Mora'nın bedeni 2–3 turda düşüyor; MORA-CUBBE-VE-DENGE görevinde cübbe, açılış hamlesi ve eşliksiz dengeyle ölçülmeli.

## Not: ZIHIN-ATLAMA-2 (2026-11-30, kural sürümü 116) — Mora zihin atlama, Anka yok (yalnız ölçüm, ayar yok)

`npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye <15|16|17> [--kural-surumu 115]` (`data/sim-boss.json` `mora` satırı: Çöl gündüz,
eşliksiz Mora, Normal; 5 kişilik standart parti; tohum 1–100; tur başına 40 adım). Mora kâğıdında AC 16 (DEX 13), zincir WIS DC 16,
cübbe kaçınması DEX DC 14 (LR'siz). Kontrol: aynı kâğıt, kural sürümü 115 (zihin atlama yok).

| Parti sv. | Parti kazanımı | Kontrol (115) | Ort. tur (kontrol) | Ort. zincir (en uzun) | Atlama denemesi / savaş | Konaktan dostlara hasar / tur | Boş bedene isabet | Cübbe kaçınması | Dönüş / savaş |
|---|---|---|---|---|---|---|---|---|---|
| 15 | %97 (97/100) | %100 | 5,1 (3,3) | 0,60 (9) | 7,0 | 6,7 | %63,5 (160/252) | %44,7 (71/159) | 1,20 |
| 16 | %96 (96/100) | %100 | 5,0 (3,3) | 0,59 (7) | 6,7 | 5,9 | %64,7 (178/275) | %43,3 (77/178) | 1,16 |
| 17 | %97 (97/100) | %100 | 3,1 (2,4) | 0,37 (4) | 3,2 | 4,0 | %70,1 (103/147) | %34,0 (35/103) | 0,54 |

- Ortalama zincir: Mora'nın atlama denediği turlarda başarılı atlama sayısı. Partinin WIS save'leri (Cleric/Wizard, Bless, LR yok)
  zinciri çoğu turda ilk ya da ikinci halkada kesiyor; en uzun zincir 9.
- Zihin atlama Mora'yı biraz zorlaştırıyor (Mora kazanımı %0 → %3–4, savaş 1–2 tur uzuyor) ama aralığın çok dışında.
- **"Eski eğri" (%3,5 / %12 / %49,5) bu kurulumda yeniden üretilemedi:** aynı kurulumda kontrol (115) partinin kazanımı 15/16/17'de
  %100; eğrinin ölçüldüğü kurulum (eşlik eden düşmanlar, parti, harita, tur sınırı) farklı olmalı. Karşılaştırma bu tablonun kontrol
  sütunuyla yapılmalı.
- Nedenler (gözlem): boş beden turları Mora'nın büyü ve efsanevi eylem turlarının yerini alıyor (konaktayken Mora yalnız konağın silah
  saldırısıyla vuruyor); konağın dostlarına hasarı tur başına 4–7; boş beden isabetlerinin yarısından çoğu hasar veriyor.

**Öneriler (onay bekler; DC/AC değişmedi):**
1. YZ: zincir kesilince ve konağın saldırısı zayıfsa bedenine dönüp büyü turunu oynamak (şimdi yalnız can ≤ %25 ya da hedef yokken
   dönüyor). Mora'nın kendi turunda konaktan değil bedeninden büyü yapması en büyük hasar kaynağı.
2. Zincir DC 16 → 18 (partinin WIS save'leri; ortalama zincir 0,6). Ya da tavanı değil, başarılı save'de zincirin kesilmemesi (kural
   değişikliği; tasarım kararı).
3. Kaçınma DC 14 yerinde (kaçınma %34–45); değişiklik önerilmez.

## Not: BOSS-ESYA-KANCA (2026-11-29, kural sürümü 113) — kâğıt bosslar Mora ve Tarvok, önce/sonra (yalnız ölçüm, ayar yok)

`npm run sim:boss -- 100 --boss <mora|tarvok> --zorluk normal --kural-surumu <112|113>` (Çöl gündüz, 5 kişilik 20. seviye standart
parti, eşliksiz boss; yerel `icerik/` alt sınıf paketiyle). 112 = kancalardan önce (eşya güçleri yalnız profil eylemleri), 113 = eşya
kancaları + YZ alanları. Hedef Normal %45–65 parti kazanımı. Hex yalnız çökmesizlik için (10 tohum).

| Boss | Sürüm | Parti kazanımı | Ortalama tur | Not |
|---|---|---|---|---|
| Mora | 112 (önce) | **%100 (100/100)** | 2,1 | aralık dışı |
| Mora | 113 (sonra) | **%100 (100/100)** | 2,3 | aralık dışı |
| Tarvok | 112 (önce) | **%92 (92/100)** | 6,8 | aralık dışı |
| Tarvok | 113 (sonra) | %58 (58/100) | 12,1 | aralıkta |
| Hex | 113 | %0 (0/10), 10 tur sınırı (30) | 31,0 | çökme yok; yenilmez tasarım (karar) |

Tanı (113, 10 tohum, aynı kurulum; geçici betik): Mora 10 savaşta 30 efsanevi eylem, 17 Kör Nokta Perdesi, 9 Shield, 13 Hex, 11 Eldritch
Blast, yalnız 2 Yüzyıllık Ninni; bossa savaş başına ortalama 230 saldırı + kurtulma hasarı (HP 145 + Faz 2 6d10 + Yankı 30 geçici can) →
2–3 turda düşüyor; yüksek slotlu kontrol büyüsü neredeyse hiç seçilmiyor. Tarvok: 124 efsanevi eylem, 12 Zincirli Mermi, 2 Dairesel
Yıkım, 37 Dev Savuruşu (Heybet Yolu), ortalama 384 hasar alıyor ve 8,4 tur yaşıyor (Taşın Kalbi −4 ve Kaya Yankısı payı büyük).

**Öneriler (onay bekler; veri değişmedi):**

1. **Mora (aralık çok dışında):** (a) eşlik eden düşman listesi (`data/sim-boss.json` `normal`): ön safı tutacak 2–3 yaratık (ör. ölü
   baykuş/akbaba sürüsü PDF'e uygun; SRD karşılığı `giant-owl` ya da `vulture` ×4) partinin yakın dövüşçülerini oyalar; (b) Faz 2
   geçici canı 6d10 → 10d10 ve LR 3 → 4; (c) efsanevi eylem 3 → 4 hak (`efsanevi.uses`) ya da "Gölge Kayması" efsanevisinin
   ışınlanmasını 30 → 60 ft; (d) YZ: `yz.kaynak.guclu.yuvaEnAz` 5 → 4 ve `carpan` 0,5 → 0,25 (daha erken Greater Invisibility,
   Confusion). Tek değişiklikle %45–65'e inmesi beklenmez; önce (a) + (b) birlikte ölçülmeli.
2. **Tarvok:** aralıkta (%58); değişiklik önerilmez. Not: kazanma oranı Mora'dan sonra dizilen ikinci boss için Mora'dan zor (sıra
   tasarımıyla uyumlu).
3. **Hex:** ölçülmedi (yenilmez boss kararı; yenme yolu Serüven mekaniği).

## Denge turu açık iş: Hexonia efsanevi eylemleri (2026-11-28, KATALOG-LA-SRD sonrası; ölçülmedi)

- Hexonia 3 eylem/tur, 220 tablo tavanı; simülasyonda ölç. Efsanevi hakkın 2'si hiç kullanılmıyor: denge turunda ya 5 → 3'e indirilecek ya da oncePerTurn gevşetilecek, simülasyon sonucuna göre.

## Not: KATALOG-1 F Aşama 2 (2026-11-27, kural sürümü 107) — Mühür Ruhu bossları

Komut: `npm run sim:boss -- 100 --boss <kimlik> --parti <parti>` (kol başına; `--kol dirençsiz|hazırlıklı`). 20. seviye,
4 temsilci duman partisi (K11 kararı: `k18-fighter`, `k18-wizard`, `k18-cleric`, `k18-rogue`); Normal = boss + Sv.2, Kolay = yalnız
boss. Hedef: hazırlıklı Normal %45–65, Kolay %70–85; dirençsiz %0–10 (bilerek). Boss verisi denge için değiştirilmedi.

### Tanı: Wolfgang neden kolay? (tek tohumlu günlük, `npx vite-node src/sim/bossTani.ts -- --boss wolfgang --parti k18-fighter --tohum N`)

10 tohum, Normal, dirençsiz kol (parti dirençleri: Bor yalnız ırk zehir direnci, diğerleri yok; soğuk direnci yok, doğru).

| Denetim | Sonuç |
|---|---|
| Sıralı Multiattack (Bite → Claw) | Çalışıyor; savaşın ≈ %40 turunda (diğer turlar nefes, sanat, yürüme) |
| Nefes dolu başlıyor, Recharge 5–6 | Çalışıyor; savaş başına 1–4 nefes, yeniden dolum 0–3 |
| 3 efsanevi eylem | Üçü de kullanılıyor; tur başına ≈ 2,1 / 3 (bitişikte dost Wolfie varken yakın yayılım atlanır: `legendarySave` dostu vurmaz) |
| Legendary Resistance 3/gün | Kullanılıyor; savaş başına 0–3 (başarısız save olunca) |
| Sanat (Kırağı Nefesi, savaşta 1) | Her savaşta 1 kez |
| Hasar türleri | Soğuk ≈ %85, fiziksel ≈ %15 (dirençsiz parti tam yiyor) |
| Faz 2 (%50, Taş Uyanışı) | Tetikleniyor (3.–7. tur); zayıflık kalkıyor, nefes doluyor |
| Bossun tur başı hasarı (yalnız boss olayları) | ort. **≈ 88** (58–116); tasarım §5: ham 187 / dirençli 117 |
| Partinin tur başı HP kaybı (boss + Wolfie) | ort. ≈ 98 |
| Savaş uzunluğu / bossun öldüğü tur | ort. 7 tur; boss kazanılan savaşlarda 5–8. turda ölüyor |
| Parti HP kaybı | kazanılan savaşlarda %37–68, kaybedilenlerde %100 |
| Sonuç | 10'da 7 parti zaferi |

**Hata bulunmadı** (yapay zekâ eylemleri, efsanevi eylemler, direnç, Recharge, Faz 2 doğru çalışıyor). **Boss gerçekten zayıf:**
tasarımın tur hasarı DMG'nin ham ("hepsi isabet eder") tahminiydi; gerçekleşen hasar ıska, başarılı save'de yarı hasar, nefesin 2
hedef yerine çoğu zaman 1–2 hedef tutması, yürümeye giden turlar ve efsanevi hakkın üçte birinin boşa gitmesiyle tasarımın ≈ %47'si.
Ayrıca DMG XP bütçesine göre 4 kişilik 20. seviye parti için CR 20 + CR 8 karşılaşması "Hard" düzeyinde (ölümcül eşiğin altında);
"dirençsiz parti ezilir" hedefi bu bütçeyle tutmaz. **Öneri (veri değişmedi):** bossların tur hasarını gerçekleşen ≈ %47 oranına göre
≈ 2× artırmak ya da Normal listeye ikinci Sv.2 eklemek; karar kullanıcıda.

### Sonuçlar (boss boss; aralık dışı **kalın**)

Önceki 12 partili Wolfgang denemesinden kalan satırlar (100 tohum): Barbarian dirençsiz N **100** / K **100**, hazırlıklı N **100**;
Ranger dirençsiz N **87** / K **100** (K11 kararıyla bu partiler artık ölçülmüyor).

| Boss | Parti | Dirençsiz Normal | Dirençsiz Kolay | Hazırlıklı Normal | Hazırlıklı Kolay |
|---|---|---:|---:|---:|---:|
| Wolfgang | Fighter | **81** | **90** | **97** | **99** |
| Wolfgang | Wizard | **80** | **94** | **98** | **99** |
| Wolfgang | Cleric | **69** | **79** | **94** | **97** |
| Wolfgang | Rogue | **85** | **91** | **96** | **99** |
| **Wolfgang ort.** | 4 parti | **79** | **89** | **96** | **99** |
| Stormer | Fighter | **94** | **99** | **96** | **100** |
| Stormer | Wizard | **97** | **99** | **98** | **100** |
| Stormer | Cleric | **97** | **100** | **98** | **100** |
| Stormer | Rogue | **97** | **100** | **98** | **100** |
| **Stormer ort.** | 4 parti | **96** | **100** | **98** | **100** |
| Mothraq | Fighter | **92** | **100** | **100** | **100** |
| Mothraq | Wizard | **97** | **100** | **99** | **100** |
| Mothraq | Cleric | **96** | **100** | **99** | **100** |
| Mothraq | Rogue | **97** | **100** | **98** | **100** |
| **Mothraq ort.** | 4 parti | **96** | **100** | **99** | **100** |
| Hydraxe | Fighter | **40** | **81** | **86** | **100** |
| Hydraxe | Wizard | **44** | **80** | **91** | **99** |
| Hydraxe | Cleric | **22** | **18** | 63 | 70 |
| Hydraxe | Rogue | **43** | **72** | **86** | **98** |
| **Hydraxe ort.** | 4 parti | **37** | **63** | **82** | **92** |
| Gongar | Fighter | **43** | **58** | **96** | **100** |
| Gongar | Wizard | **42** | **55** | **98** | **97** |
| Gongar | Cleric | 10 | **44** | **79** | **97** |
| Gongar | Rogue | **43** | **60** | **97** | **100** |
| **Gongar ort.** | 4 parti | **35** | **54** | **93** | **99** |
| Lightaur | Fighter | 0 | 10 | **21** | **67** |
| Lightaur | Wizard | 2 | 9 | **11** | **61** |
| Lightaur | Cleric | 0 | 0 | **1** | **0** |
| Lightaur | Rogue | 3 | **15** | **22** | **67** |
| **Lightaur ort.** | 4 parti | 1 | 9 | **14** | **49** |
| Mirage | Fighter | 1 | 5 | **26** | **49** |
| Mirage | Wizard | 2 | 1 | **20** | **43** |
| Mirage | Cleric | 0 | 2 | **9** | **5** |
| Mirage | Rogue | 1 | 1 | **20** | **48** |
| **Mirage ort.** | 4 parti | 1 | 2 | **19** | **36** |
| Cerbones | Fighter | **18** | **22** | **72** | **87** |
| Cerbones | Wizard | **11** | **23** | **68** | 76 |
| Cerbones | Cleric | 2 | 3 | **24** | **41** |
| Cerbones | Rogue | **20** | **31** | **80** | 80 |
| **Cerbones ort.** | 4 parti | **13** | **20** | 61 | 71 |
| Kongark | Fighter | 0 | 2 | **3** | **8** |
| Kongark | Wizard | 1 | 4 | **5** | **12** |
| Kongark | Cleric | 0 | 3 | **6** | **25** |
| Kongark | Rogue | 3 | 1 | **8** | **10** |
| **Kongark ort.** | 4 parti | 1 | 3 | **6** | **14** |
| Cimbombom | Fighter | 9 | **18** | **25** | 70 |
| Cimbombom | Wizard | 6 | **13** | **42** | 70 |
| Cimbombom | Cleric | 4 | 9 | **17** | **9** |
| Cimbombom | Rogue | 6 | **11** | **32** | 82 |
| **Cimbombom ort.** | 4 parti | 6 | **13** | **29** | **58** |

Sv.1 / Sv.2 (yalnız `k18-fighter`, 50 tohum, dirençsiz kol, olağan karşılaşma; hedef yok, bilgi):

| Yaratık | Kademe | Parti seviyesi | Normal | Kolay |
|---|---|---:|---:|---:|
| Cerbedo | Sv.2 | 9 | 100 | 100 |
| Cerbit | Sv.1 | 3 | 100 | 100 |
| Cim | Sv.1 | 3 | 96 | 100 |
| Cimbom | Sv.2 | 9 | 100 | 100 |
| Doggie | Sv.1 | 3 | 94 | 100 |
| Gongi | Sv.2 | 9 | 100 | 100 |
| Hydras | Sv.2 | 9 | 100 | 100 |
| Hydrop | Sv.1 | 3 | 100 | 100 |
| Kongcuk | Sv.1 | 3 | 80 | 100 |
| Kongilla | Sv.2 | 9 | 100 | 100 |
| Lighty | Sv.2 | 9 | 98 | 96 |
| Lumbo | Sv.1 | 3 | 96 | 100 |
| Mirath | Sv.2 | 9 | 100 | 100 |
| Mirit | Sv.1 | 3 | 98 | 100 |
| Mothcoon | Sv.2 | 9 | 100 | 100 |
| Sparkle | Sv.1 | 3 | 100 | 100 |
| Sporlet | Sv.1 | 3 | 100 | 100 |
| Thunderse | Sv.2 | 9 | 100 | 100 |
| Twinkle | Sv.1 | 3 | 100 | 100 |
| Wolfie | Sv.2 | 9 | 100 | 100 |

KATALOG-DENGE-DUZELT (2026-11-27): Kongilla, Cerbedo, Mirath, Gongi HP 170 → 191 (DMG CR 9 alt sınırı); aynı yöntem (`npm run sim:boss -- 50 --boss <id> --parti k18-fighter --kol dirençsiz`), önce / sonra:

| Yaratık | Normal önce | Normal sonra | Kolay önce | Kolay sonra |
|---|---:|---:|---:|---:|
| Cerbedo | 100 | 100 | 100 | 100 |
| Gongi | 100 | 100 | 100 | 100 |
| Kongilla | 100 | 100 | 100 | 100 |
| Mirath | 100 | 100 | 100 | 100 |

Kazanma oranı değişmedi (aralık %80–100 içinde); savaş süresi uzadı (Normal toplam sim süresi 172–249 sn → 235–328 sn).

### Değerlendirme ve öneriler (veri değişmedi; karar kullanıcıda)

Hazırlıklı kolda 4 parti ortalaması hedefte olan tek boss **Cerbones** (Normal 61, Kolay 71). Kalan dokuz boss iki öbeğe ayrılıyor:

| Öbek | Bosslar | Durum | Öneri |
|---|---|---|---|
| Çok kolay | Wolfgang, Stormer, Mothraq | Dirençsiz kolda bile %79–100 zafer | Bossun tur hasarını ≈ 2× (Wolfgang tanısı: gerçekleşen hasar tasarımın ≈ %47'si) ve/veya Normal listeye ikinci Sv.2; Stormer ve Mothraq için daha büyük artış (dirençsiz %96) |
| Kolay | Hydraxe, Gongar | Dirençsiz %35–63, hazırlıklı %82–99 | Tur hasarını ≈ 1,5× |
| Çok zor | Lightaur, Mirage, Kongark | Hazırlıklı Normal %6–19, Kolay %14–49 | Hazırlık az fark yaratıyor (dirençsiz → hazırlıklı yalnız +5…+13 puan): saldırı eki direnci atlıyor (motor açığı, bütün bosslarda; aşağıdaki tanı). Öneri: önce açığın düzeltilip yeniden ölçülmesi, sonra tur hasarını ≈ %30–40 azaltmak ya da Normal'den Sv.2'yi çıkarmak |
| Zirve | Cimbombom | Hazırlıklı Normal 29, Kolay 58 | Zirve bossu olarak bilerek en güçlü; Kolay hedefin altında. Normal'de Sv.2'yi (Cimbom) çıkarmak ya da HP'yi ≈ %15 azaltmak |

- **Dirençsiz hedef (%0–10)** Wolfgang, Stormer, Mothraq, Hydraxe, Gongar ve Cerbones'te aşılıyor; yukarıdaki artışlar bunu da düzeltir.
- **Cleric partisi** (`k18-cleric`) bütün yüksek hasarlı bosslarda belirgin zayıf (Lightaur 1/0, Mirage 9/5, Cimbombom 17/9; dirençsiz Hydraxe 22/18):
  boss verisinden çok partinin sorunu olabilir; ayrı bakılmalı.
- **Sv.1 / Sv.2:** olağan karşılaşmada parti %80–100 kazanıyor (hedef yok). En güçlü Sv.1 Kongcuk (3. seviyede %80).

### Tanı: çok zor üç boss ve direncin işlemediği hasar yolu (2026-11-27; yalnız tanı, veri ve motor değişmedi)

`npx vite-node src/sim/bossTani.ts -- --boss <id> --parti k18-fighter --tohum 1 --kol hazırlıklı|dirençsiz` (tek tohum, Normal;
betiğe iki alan eklendi: `hpKaybiKaynak` parti HP kaybını komut kaynağına göre (efsanevi eylem kendi adıyla), `olayHasari` partiyi
vuran hasarı olay yolu × tür × ham/uygulanan olarak döker; çıktılar `sim-sonuc/katalog-f/tani/`). Hazırlıklı kolda partideki
uygulanan hasarın yola göre dağılımı:

| Boss | Sonuç (tur) | Boss HP sonda | Parti HP kaybı | Saldırı eki (elemental) | Kurtarmalı (nefes, efsanevi, sanat) | Saldırının ana hasarı | Ek payı |
|---|---|---:|---:|---:|---:|---:|---:|
| Kongark | yenilgi (11) | 326/578 | 1198 | 281 (ham 281) | 492 (ham 1104) | 156 | %30 |
| Mirage | yenilgi (10) | 200/525 | 987 | 341 (ham 341) | 507 (ham 1211) | 95 | %36 |
| Lightaur | yenilgi (10) | 10/432 | 913 | 443 (ham 443) | 327 (ham 804) | 165 | %47 |
| Cerbones (hedefte) | zafer (8) | 0/527 | 716 | 136 | 362 | 78 | %24 |
| Wolfgang (çok kolay) | zafer (9) | 0/319 | 655 | 308 | 192 | 101 | %51 |

- **Direncin işlemediği yol bulundu: canavar saldırı eki.** Bossların elemental eki (Fist/Grab +6d10 force, Gore/Hoof +6d10
  radiant, Soul Claw +6d10 psychic…) hazırlıklı kolda hiç yarıya inmiyor (ham = uygulanan); aynı türün kurtarmalı hasarı yarıya
  iniyor. Neden motorda: `src/battle/riders.ts` `riderExtras` hedefin direncini yalnız kalıcı alanlarından okuyor
  (`target.resistances/immunities/vulnerabilities`), süren etkilerden gelen dirence (`profileIn(state, target)`: sim'in
  `sim:hazirlik` etkisi, oyunda Protection from Energy, Absorb Elements, paket `direnc`…) bakmıyor; aynı saldırının ana hasarı ve
  `hitDie` eki `profileIn` ile hesaplanıyor (`src/battle/monsters.ts` saldırı çözümü). Bu Mühür Ruhu'na özgü değil, ek hasarlı
  bütün canavar saldırılarında geçerli.
- **Üç zor bossu ayıran bu değil.** Açık bütün bosslarda var ve payı çok kolay Wolfgang'da en yüksek (%51). Dirençsiz → hazırlıklı
  farkının bütün bosslarda küçük kalmasını (+5…+13 puan) kısmen açıklar; zorluk sırasını açıklamaz.
- **Üç bossu ayıran:** (1) kurtarmalı hasar (yarıya inmiş hâliyle bile 327–507; Cerbones 362, Wolfgang 192): en büyük kalem efsanevi
  eylem (Kongark Void Stone 355 HP, Mirage Mind Needle 243, Lightaur Ray Spear 194; tek tohum, hazırlıklı); (2) Kongark ve
  Mirage'da partinin boss'a verdiği hasar düşük (11 ve 10 turda 252 ve 325 HP: boss HP'sinin %44'ü ve %62'si), Lightaur'da
  savaş başa baş (boss 10 HP'yle kaldı).
- **Öneri (uygulanmadı; motor kuralı, karar kullanıcıda):** `riderExtras` dirençleri `profileIn(state, target)`'tan okusun, yeni
  kural sürümü kapısıyla (108; eski kayıt/replay aynı). Tek tohumda bu, hazırlıklı kolda parti HP kaybını Kongark ≈ −%12,
  Mirage ≈ −%17, Lightaur ≈ −%24 azaltır. Bütün bossların hazırlıklı sonuçları değişeceği için K11 ölçümü düzeltmeden sonra
  yinelenmeli; ancak ondan sonra hasar/HP önerilerine (yukarıdaki tablo) bakılmalı. Çok zor üçlüde ikinci aday efsanevi eylem
  hasarı (Void Stone, Mind Needle, Ray Spear).
- **Durum (2026-11-27): açık kural sürümü 108'de kapandı** (Görev KATALOG-ON-HAZIRLIK, `src/battle/riderResist108Surum.ts`;
  ek hasar `profileIn` ile, kurtarmalı hasarla aynı yol). **108 sonrası K11 boss ölçümü bekliyor** (ayrı denge turu görevi):
  yukarıdaki K11 tabloları 107 ile ölçüldü; hazırlıklı kol sonuçları 108'de değişecek, dirençsiz kol değişmez (süren etki
  direnci yok). Hasar/HP önerilerine 108 ölçümünden sonra bakılır. Standart sim imzası (Çöl/Kale/Mağara/Orman, 3 tohum)
  108'de değişmedi.
- **Araç notu:** `bossTani` savaş sonu `partiDirencleri` ölen üyede boş görünür (ölünce süren etkiler temizlenir; `pruneEffects`).
  Bu bir direnç kaybı değil.

## Not: Görev MC7 (2026-11-26, kural sürümü 105) — çoklu sınıf partisi `mc-karma` ilk ölçüm

Yalnız yeni parti ölçüldü (hafif doğrulama modu): `npm run sim -- 100 col kale magara orman --seviye 5|9 --parti mc-karma`,
100 tohum. Parti 4 kişi: Kaya Fighter (Champion)/Wizard, Sena Paladin (Devotion)/Warlock, Ilgaz Rogue (Thief)/Ranger, Deniz
Cleric (Life)/Monk; 5. seviyede 3/2, 9. seviyede 5/4 (veri `data/sim-partiler.json`, DECISIONS.md MC7).

| Seviye | Çöl | Kale | Mağara | Orman | Ort. | Hedef |
|---|---:|---:|---:|---:|---:|---|
| 5 | **2** ↓ | **0** ↓ | **13** ↓ | **0** ↓ | 4 | %60–80 (5 kişilik standart listeler) |
| 9 | **33** ↓ | **2** ↓ | **4** ↓ | **1** ↓ | 10 | %45–65 (Kuyruk 41 Normal listeleri, 4 kişilik partiler) |

Aralık dışı: sekiz satırın hepsi (aşağı). Düzeltme denemesi yapılmadı (kullanıcı talimatı).

**Kontrol (2026-11-26, kural sürümü 105, yalnız ölçüm):** aynı komutla tek sınıflı 4 kişilik `a2-klasik` (Bor Fighter, Tavi
Cleric, Sela Rogue, Mira Wizard), 100 tohum. 5 kişilik `standart` satırı KARAR104-KALAN ölçümü (104; tek sınıflı partide 105 = 104,
`mc3Regresyon`).

| Seviye | Parti | Kişi | Çöl | Kale | Mağara | Orman | Ort. |
|---|---|---:|---:|---:|---:|---:|---:|
| 5 | standart | 5 | 76 | 37 | 79 | 69 | 65 |
| 5 | a2-klasik (kontrol) | 4 | 39 | 8 | 54 | 28 | 32 |
| 5 | mc-karma | 4 | 2 | 0 | 13 | 0 | 4 |
| 9 | a2-klasik (kontrol) | 4 | 66 | 19 | 43 | 15 | 36 |
| 9 | mc-karma | 4 | 33 | 2 | 4 | 1 | 10 |

Okuma:
- 5. seviyede iki etki aşağı yukarı eşit, parti boyutu biraz baskın: 5 → 4 kişi −33 puan (65 → 32), aynı boyutta tek → çoklu
  sınıf −28 puan (32 → 4).
- 9. seviyede listeler 4 kişilik olduğundan yalnız bölünmüş sınıf etkisi var: −26 puan (36 → 10). Bölünmüş 5/4 sınıflar bu
  seviyede büyü düzeyini (Kaya ortak yuvada en çok 2. düzey, Deniz 3. düzey; tek sınıflı Wizard/Cleric 5. düzey) ve 9. seviyenin sınıf
  özelliklerini kaybediyor.
- Kontrol partisi de 105'te 9. seviyede hedefin altında (ort. %36, hedef %45–65; Kale ve Orman en düşük); eski ölçümler (Kuyruk 41/
  K43b: Çöl %80, Kale %21–37, Mağara %51–53, Orman %37–46) daha eski kural sürümlerinde.
- Hata belirtisi görülmedi: 6 savaşlık tanı sayımında dört üye de iki sınıfının özelliğini kullanıyor (Action Surge, Second Wind,
  Sacred Weapon, Lay On Hands, Preserve Life, Monk bonus vuruşu ve Focus, ortak yuva ve Pact büyüleri).
- **Gözlem (yapay zekâya dokunulmadı):** Sena (Paladin 3 / Warlock 2) 6 savaşta hiç silah saldırısı yapmadı; her tur Eldritch Blast
  ya da başka büyü seçti (Longsword + Sacred Weapon yerine). Yapay zekânın çoklu sınıfa özgü bir tercihi yok; ayrıca incelenmeli.
- Yapay zekâ karar süresi (`npm run sim:yz-sure -- 3 kale --parti mc-karma`): 611 karar, ort. 21,4 ms, p95 74,8 ms (×4 telefon
  tahmini 85,6 / 299,3 ms).
- Tek sınıflı partiler değişmedi: `src/sim/mc3Regresyon.test.ts` (3 tohum, Çöl/Kale/Mağara/Orman) 104 = taban, 105 = 104.

## Not: OYUNCU-HEDEF-DOST (2026-11-26, kural sürümü değişmedi) — yapay zekâ simülasyon imzası değişmedi

Oyuncu komutunda onaylı dost/düşman hedefi (`crossSide`, DECISIONS.md OYUNCU-HEDEF-DOST) yalnız arayüzün verdiği bayrakla açılır;
yapay zekâ bayrak vermez. Hızlı regresyon (100 tohum, 5. seviye standart parti; `$env:KURAL_SURUMU=104; npm run sim -- 100 col kale
magara orman --seviye 5`) aşağıdaki KARAR104-KALAN 104 sütunuyla **bütün sütunlarda birebir aynı**: Çöl %76 (berabere %4, ort. tur
8.3, ölen 0.59), Kale %37 (8.2, 0.53), Mağara %79 (berabere %3, 8.1, 0.46), Orman %69 (6.1, 0.22). Yapay zekâ simülasyon imzası
değişmedi.

## Not: KARAR104-KALAN (2026-11-26, kural sürümü 104'e eklendi) — hızlı regresyon

KARAR104'ün ertelenenleri ve ⚠'leri 104'e eklendi (DECISIONS.md KARAR104-KALAN): Cutting Words ıskada, Quivering Palm, Hurl Through
Hell, Dark One's Own Luck, Supreme Sneak, Unconscious silah düşürür + yapay zekâ yerden alır, Swarm varış paylaşımı, Ready yanıtları,
Storm of Vengeance hedef sorusu, Cloaker türlü paylaşım, Darkmantle hız 0, likantrop dönüşümü. Hızlı regresyon (100 tohum, 5. seviye
standart parti; `$env:KURAL_SURUMU=103/104; npm run sim -- 100 col kale magara orman --seviye 5`):

| Senaryo | 103 | 104 (KARAR104) | 104 (KALAN) |
|---|---:|---:|---:|
| Çöl — Gündüz | %81 | %81 | %76 (berabere %4) |
| Kale — Gündüz (Kale ve avlu) | %32 | %32 | %37 |
| Mağara — karanlık | %78 (berabere %4) | %76 (berabere %2) | %79 (berabere %3) |
| Orman | %68 | %68 | %69 |

103 sütunu önceki ölçümle aynı (103 davranışı değişmedi). 104 farkları **kural kaynaklı**: düşüp ayılan parti üyesi silahını
düşürmüş olur ve bir serbest etkileşimle yerden alır (A7; Çöl'de en çok düşen partide tur kaybı), Darkmantle bağlıyken hız 0 (Mağara).
Aralık dışı (hedef %60–80): Kale %37 (103'ten beri), Çöl %76 aralığa girdi. Düzeltme yapılmadı (hafif doğrulama modu; tam tura).

## Not: KARAR104 (2026-11-26, kural sürümü 104) — hızlı regresyon

Kural sürümü 104 (Görev KARAR104): Storm of Vengeance aşamaları, boğulma, likantrop laneti işareti, yapışma (Stirge/Darkmantle/
Cloaker), eşya ↔ silah bağı, otomatik seçimlerin "Sor"a bağlanması (kancasız Rng öneriyi verir: sim imzası değişmez). Hızlı regresyon
(100 tohum, 5. seviye standart parti; `$env:KURAL_SURUMU=103/104; npm run sim -- 100 col kale magara orman --seviye 5`):

| Senaryo | 103 | 104 |
|---|---:|---:|
| Çöl — Gündüz | %81 | %81 |
| Kale — Gündüz (Kale ve avlu) | %32 | %32 |
| Mağara — karanlık | %78 (berabere %4) | %76 (berabere %2) |
| Orman | %68 | %68 |

103 sütunu KAPSAM103 ölçümüyle aynı. Mağara farkı **kural kaynaklı** (listede Darkmantle: 104'te yapışır, avantajlıyken örter;
A2). Aralık dışı (hedef %60–80): Kale %32 (103'ten beri), Çöl %81. Düzeltme yapılmadı (hafif doğrulama modu; tam tura).

## Not: KAPSAM103 (2026-11-21, kural sürümü 103) — ölçülmedi, ölçülecek

Kural sürümü 103 (gece kuyruğu Aşama 4): canavar inisiyatifi SRD stat bloğundan (330 canavarın 110'unda DEX'ten yüksek/farklı;
ejderhalar, devler, iblisler çoğunlukla daha önce davranır). **Kural kaynaklı** fark (veri hatası değil): sim partisi ve düşman listeleri
aynı. Denge **ölçülmedi** (kullanıcı: simülasyon yok); yalnız hızlı regresyon:

| Senaryo | 102 | 103 |
|---|---:|---:|
| Çöl — Gündüz | %81 | %81 |
| Kale — Gündüz (Kale ve avlu) | %36 | %32 |
| Mağara — karanlık | %85 | %78 (berabere %4) |
| Orman | %64 | %68 |

Aralık dışı (hedef %60–80): Kale %32 (bant altı, 102'de de %36), Çöl %81. Düzeltme yapılmadı; tam turda düşman listeleri yeniden
ölçülmeli (inisiyatif yeni girdisiyle).

## Not: KARAR101 (2026-11-21, kural sürümü 101) — ölçülmedi, ölçülecek

Kural sürümü 101 (gece kuyruğu Aşama 2): `nightVision` yeni savaşta **varsayılan açık** (gece varyantlarında SRD görüşü: görmeyen
saldıran/hedef avantaj/dezavantaj; Kale Gece için kayıtlı kullanıcı kararı %73 → %90 idi) — **ölçülecek** (gece senaryoları: Kale
gece, Orman gece, Buzul/Dağ/Bataklık/Çöl gece varyantları). Diğer 101 maddeleri (sürünme, Knocking Out yalnız oyuncu, Dash eki
Dash anındaki hızdan, yakalama/kalkan/Dropping Prone yalnız oyuncu komutu, High Jump yalnız oyuncu) yapay zekâ kararını değiştirmez.

Hızlı regresyon (yalnız 100 ↔ 101, 100 tohum, 5. seviye standart parti; gündüz/karanlık senaryolar):

| Senaryo | 100 | 101 |
|---|---:|---:|
| Çöl — Gündüz | %81 | %81 |
| Kale — Gündüz (Kale ve avlu) | %36 | %36 |
| Mağara — karanlık | %85 | %85 |
| Orman | %64 | %64 |

Ortalama tur, ölüm ve düşen sayıları dört senaryoda da aynı. Aralık dışı (Kale %36, Mağara %85, Çöl %81) 100'de de vardı.

## Not: KALAN100 (2026-11-21, kural sürümü 100) — ölçülmedi

Sim partisinde Bor ve Rook kalkan + Longsword yakın dövüşçü kaldı; TE99'dan beri kalkanla kullanılamayan Two-Handed menzilli silahları
(Light crossbow, Longbow) tek elli Javelin (Thrown 30/120) ile değişti. Kural sürümü 100'de yapay zekâ yetişemeyince Dash yapar,
nesne etkileşimleri tek serbest bütçe, Grapple boş el ister, Tiny/iki boy küçük sürükleme ek maliyetsiz. Denge **ölçülmedi** (kullanıcı:
denge simülasyonu yok); yalnız hızlı regresyon (99 ↔ 100, DECISIONS.md KALAN100). TE99 notu: Orman %63 → %59 (Bor/Rook yaysız) bu
değişiklikle yeniden ölçülmeli.

Hızlı regresyon (yalnız 99 ↔ 100 karşılaştırması, 100 tohum, 5. seviye standart parti Javelin'li Bor ile):

| Senaryo | 99 | 100 |
|---|---:|---:|
| Çöl — Gündüz | %80 | %81 |
| Kale — Gündüz (Kale ve avlu) | %36 | %36 |
| Mağara — karanlık | %85 | %85 |
| Orman | %64 | %64 |

Aralık dışı (hedef %60–80): Kale %36 ve Mağara %85, Çöl %81 (100); düzeltme yapılmadı.

## ÖN-DÜZELTME TABANI — Dungeondex öncesi denge turu (2026-11-18)

> **Durum (kullanıcı kararı, 2026-11-18): düzeltme turları (liste/çarpan ayarı) mekanik matris düzeltmelerinden (Restrained DEX save, görünmezlik hedefleme, Counterspell, alan büyüleri) sonraya ertelendi.** Bu düzeltmeler savaş sonuçlarını değiştireceğinden şimdi ayarlanan listeler boşa giderdi. Bu bölüm yalnız **ölçüm tabanıdır**: aşağıdaki taban tabloları **orijinal listelerle** (commit 085e318, hiçbir düzeltme uygulanmadan) ölçüldü; aralık dışı satırlar ve bant dışı haritalar listelenir, liste/çarpan düzeltmesi yapılmaz. Görev sırasında denenmiş tur 1–3 düzeltmeleri (commit 5705637, d9fa4c6, 811278d, 8011702) **geri alındı** (taban yeniden üretilebilsin diye); ne denendiği ve ne sonuç verdiği "Geri alınan düzeltme denemeleri" altında saklıdır. Mekanik matris düzeltmelerinden sonra aynı komutlarla yeniden ölçüp bu tabanla karşılaştırın, ardından düzeltme turlarını yapın.

Kural sürümü 82 (değişmedi), kayıt sürümü değişmedi, `data/monsters.json` değişmedi. Kullanıcı tam ölçümü bu görev için açıkça istedi (hafif doğrulama modunun tam ölçüm yasağı bu görev için kalktı). Ölçüm 100 tohum (zincir: 30), iki taraf da yapay zekâ, standart parti = Bor/Mira/Tavi/Sela/Kael. Koşucu: `scripts/denge-turu.mjs` (iş kuyruğu; çıktılar `sim-sonuc/denge-turu*/`, git'e girmez); özet: `scripts/denge-turu-ozet.mjs`. Hedef bantları bu dosyadaki mevcut bantlar: sim ve bölge partisi kazanma %60–80; `sim:a2` Normal %45–65, Kolay %70–85; boss Normal %45–65, Kolay %70–85; zincir Normal %45–65; hapishane zinciri Normal %55–65, Kolay %75–85 (K36); `sim:k26` Normal %60–80 (K18 H7).

**Kapsam ve okuma kararları (belirsizlikte en makul okuma; DECISIONS.md'de de):**

- **Kapsam daraltması (süre):** `data/sim-senaryolar.json` 74 senaryo içeriyor; tek senaryo × 100 tohum bu makinede (4 çekirdek) 2,5–12 dakika sürüyor, 74 senaryo × 9 parti × 3 seviye günlerce sürerdi. `npm run sim` için dört standart senaryo (Çöl, Kale, Mağara, Orman; A2/K59/MB8 ölçümlerinin de kullandığı küme): 5. seviyede dördü × 9 parti, 3. ve 1. seviyede Çöl + Orman × 9 parti ile en yavaş ikisi (Kale, Mağara) yalnız standart partiyle. `sim:a2` Çöl + Orman + Kale (Kale: HS1 sonrası ayrı ölçüldü; Mağara ölçülmedi). Bölge üreteci 1/5/9. seviye (13/17/20 ölçülmedi). K59 ızgarası 3. seviye, yalnız Çöl. Diğer ölçümler istendiği gibi.
- **Referans parti:** bir senaryo listesi bütün partilere ortak olduğundan hedef `standart` parti (sim, boss, bölge, zincir, hapishane, k26) ve üç partinin ortalaması (`sim:a2`, K41'deki okuma: her partinin ölçülen senaryolardaki ortalaması, sonra üç partinin ortalaması). Sınıf partileri (barbar, yanel, paladin, monk, fighter, rogue, ranger, buyucu) raporlanır, aralık dışı olanlar işaretlenir; sınıf dengesi liste ayarıyla kapanmaz (K41 bulgusu), bu satırlar düzeltme turlarında da "açık" kalır.
- **Boss listeleri:** `data/sim-boss.json` listeleri `sim:boss` ölçümüne özgü; oyundaki Taht Salonu, Saray Avlusu ve Müdür Kulesi savaşları senaryo listelerini kullanır (`k34-kale-taht-salonu`, `k34-beyaz-sehir-saray-avlusu`, `k36-mudur`). Yalnız Volkan Normal listesi senaryo listesiyle aynı olmak zorunda (`src/sim/bossData.test.ts`).
- **Ölçüm ortamı:** 4 çekirdek, 16 GB; uzun koşular arka planda (düşük öncelikle), vite izleyici sınırı (`fs.inotify.max_user_watches`) konteynerde 524288'e çıkarıldı (yalnız ölçüm ortamı, depoya girmez). Satırlar tekrarlanabilir (tohum 1–100, zincir 1–30).

### Ölçüm sayıları (taban)

| Grup | Ölçüm (hücre/birim) | Biten | Not |
|---|---:|---:|---|
| `sim` (parti × senaryo × seviye) | 76 | 76 | Seviye 5: 36 (9 parti × 4 senaryo); seviye 3: 20; seviye 1: 20 (9 parti × Çöl/Orman + Kale ve Mağara yalnız standart) |
| `sim:a2` (parti × seviye × zorluk × senaryo) | 36 | 36 | 3 parti × 2 seviye × 2 zorluk × 3 senaryo (Çöl, Orman, Kale) |
| `sim:bolge` (bölge × seviye) | 21 | 21 | 7 bölge × seviye 1/5/9 |
| `sim:boss` | 8 | 8 | 4 boss × Normal/Kolay |
| `sim:zincir` | 3 | 3 | Kuzey yolu, Derinlikler mantar, Derinlikler lav (30 tohum) |
| `sim:hapishane` | 2 | 2 | Normal, Kolay |
| `sim:k26` | 16 | 16 | 8 harita × Normal/Kolay |
| K59 ızgarası | 24 | 24 | 12 sınıf × (SRD alt sınıf + ev/imza alt sınıfı), 3. seviye, Çöl |
| **Toplam** | **186** | **186** | |

### Aralık dışı satırlar ve bant dışı haritalar (özet; düzeltme yapılmadı)

| Grup | Aralık dışı / ölçülen | Satırlar |
|---|---:|---|
| `sim` (parti × senaryo × seviye hücresi) | 38 / 76 | Referans (standart) parti: 5. seviye Çöl ↑%90, Kale ↓%18, Mağara ↑%83; 3. seviye Kale ↑%91; 1. seviye Kale ↑%96 (5/20 standart hücre). Sınıf partileri: Büyücü her yerde ↑ (%94–100); Kale 5. seviyede standart dahil 8 parti ↓ (%12–41); Çöl 5. seviyede yanel/monk/fighter ↑, rogue ↓; Mağara 5. seviyede barbar/yanel/monk/fighter/ranger ↑; Çöl 3. seviyede rogue/ranger ↓; Çöl 1. seviyede monk/rogue ↓, barbar ↑; Orman'da barbar (1, 3), paladin/ranger (1) ↑. Ayrıntı yukarıdaki §1. |
| `sim:a2` (parti × senaryo hücresi) | 28 / 36 | Üç parti ortalaması (K41 okuması): **Kolay 7 %61 ↓**; Normal 7 %45, Normal 9 %47, Kolay 9 %85 bantta (kenarda). Hücre bazında Çöl 9 ↑ (Normal klasik %93 / ates %90; Kolay %98–100), Kale 9 Normal ↓ (%21 / %3 / %36), a2-karma Kale 7 ↓ (%0 / %6), a2-karma Çöl/Orman 7 ↓. |
| `sim:bolge` | 18 / 21 | Bantta yalnız Batı Kıyısı 9 (%65), Çöl 9 (%76), Volkan 9 (%69). Seviye 1 ve 5 hemen her bölgede ↑ (%82–100), Buzul 9 ↓%44, Dağ 9 ↓%23, Bataklık 9 ↑%93, Orman 9 ↑%88. |
| `sim:boss` | 8 / 8 | Beyaz Şehir ↓ (Normal %17, Kolay %40), Hapishane Müdür Kulesi ↓ (%40 / %50), Kral Kalesi Taht Salonu ↓ (%0 / %0), Volkan ↑ (%85 / %87). |
| `sim:zincir` | 2 / 3 | Kuzey yolu: ilk gün ↓%37; Derinlikler mantar ↑%100; lav %47 aralıkta. |
| `sim:hapishane` | 2 / 2 | Normal ↑%87 (hedef %55–65), Kolay ↑%97 (hedef %75–85). |
| `sim:k26` (Normal, 3. seviye) | 4 / 8 harita | **Bant dışı haritalar:** `k29-buzul-kamp` ↑%94, `k29-dag-karakol` ↓%25, `k29-dag-kayalik` ↑%90, `k29-dag-nobetci` ↑%100. Aralıkta: buzul-acik %80, buzul-kayalik %67, buzul-tapinak %71, dag-kopru %68. |
| K59 (Çöl, ±5; sinyal) | 5 / 12 alt sınıf | monk Yaşlı Bilge Disiplini −13, warlock Astrolog −13, rogue İnfazcı −8, sorcerer Dunganga −8, paladin Hızır Yemini +14. |

**Bant dışı haritalar (tümü):** `kale` / Kale ve avlu (1. seviye ↑, 3. seviye ↑, 5. seviye ↓: HS1 sonrası tutarsız liste ilerlemesi); Çöl ve Mağara (5. seviye ↑); boss haritaları (Taht Salonu, Saray Avlusu, Müdür Kulesi, Volkan); Hapishane Adası dış halka / iskele (zincir ↑); Mantar Mağarası ve yürüyen merdiven (Derinlikler mantar dalı ↑); Kuzey yolu'nun Orman/Mağara/Kale durakları (zincir ↓); `k29-buzul-kamp`, `k29-dag-karakol`, `k29-dag-kayalik`, `k29-dag-nobetci`; bölge haritalarında yukarıdaki 18 hücre.

### 1. `npm run sim` — taban (hedef parti kazanma %60–80, 100 tohum)

Beraberlik (20 tur) parantezde (b%). `(b)` sütunu yoksa 0. Aralık dışı **kalın** + yön (↑ kolay, ↓ zor). Ölçülmeyen hücre "–".

#### Seviye 1

| Parti | Çöl | Kale | Mağara | Orman | Ort. | Durum |
|---|---:|---:|---:|---:|---:|---|
| standart | 71 | **96** ↑ | 75 | 78 | 80 | aralık dışı: Kale kolay |
| barbar | **86** ↑ | – | – | **93** ↑ | 90 | aralık dışı: Çöl kolay, Orman kolay |
| yanel | 70 | – | – | 79 (b1) | 75 | aralıkta |
| paladin | 79 | – | – | **87** ↑ | 83 | aralık dışı: Orman kolay |
| monk | **51** ↓ | – | – | 70 | 61 | aralık dışı: Çöl zor |
| fighter | 78 | – | – | 78 | 78 | aralıkta |
| rogue | **57** ↓ (b1) | – | – | 74 | 66 | aralık dışı: Çöl zor |
| ranger | 80 | – | – | **89** ↑ | 85 | aralık dışı: Orman kolay |
| buyucu | **94** ↑ | – | – | **95** ↑ | 95 | aralık dışı: Çöl kolay, Orman kolay |

#### Seviye 3

| Parti | Çöl | Kale | Mağara | Orman | Ort. | Durum |
|---|---:|---:|---:|---:|---:|---|
| standart | 71 (b3) | **91** ↑ (b2) | 76 | 67 | 76 | aralık dışı: Kale kolay |
| barbar | 76 (b1) | – | – | **87** ↑ | 82 | aralık dışı: Orman kolay |
| yanel | 66 (b4) | – | – | 73 | 70 | aralıkta |
| paladin | 66 (b3) | – | – | 75 | 71 | aralıkta |
| monk | 73 (b3) | – | – | 73 | 73 | aralıkta |
| fighter | 60 | – | – | 74 | 67 | aralıkta |
| rogue | **40** ↓ (b1) | – | – | 72 | 56 | aralık dışı: Çöl zor |
| ranger | **54** ↓ (b1) | – | – | 78 | 66 | aralık dışı: Çöl zor |
| buyucu | **99** ↑ (b1) | – | – | **100** ↑ | 100 | aralık dışı: Çöl kolay, Orman kolay |

#### Seviye 5

| Parti | Çöl | Kale | Mağara | Orman | Ort. | Durum |
|---|---:|---:|---:|---:|---:|---|
| standart | **90** ↑ | **18** ↓ | **83** ↑ (b5) | 67 | 65 | aralık dışı: Çöl kolay, Kale zor, Mağara kolay |
| barbar | 76 | **26** ↓ | **88** ↑ (b1) | 72 | 66 | aralık dışı: Kale zor, Mağara kolay |
| yanel | **91** ↑ (b1) | **21** ↓ | **85** ↑ (b6) | 70 | 67 | aralık dışı: Çöl kolay, Kale zor, Mağara kolay |
| paladin | 72 | **12** ↓ | 80 (b8) | 73 | 59 | aralık dışı: Kale zor |
| monk | **84** ↑ (b1) | **41** ↓ | **89** ↑ (b3) | 71 | 71 | aralık dışı: Çöl kolay, Kale zor, Mağara kolay |
| fighter | **82** ↑ (b1) | **19** ↓ | **83** ↑ (b2) | 65 | 62 | aralık dışı: Çöl kolay, Kale zor, Mağara kolay |
| rogue | **54** ↓ (b1) | **18** ↓ | 67 (b5) | 63 | 51 | aralık dışı: Çöl zor, Kale zor |
| ranger | 69 (b1) | **22** ↓ | **89** ↑ (b2) | 72 | 63 | aralık dışı: Kale zor, Mağara kolay |
| buyucu | **100** ↑ | **94** ↑ | **100** ↑ | **100** ↑ | 99 | aralık dışı: Çöl kolay, Kale kolay, Mağara kolay, Orman kolay |

**Aralık dışı sim satırları** (hücre = parti × senaryo; ↑ kolay, ↓ zor):

- Seviye 5 (23/36 hücre): standart: Çöl ↑%90, Kale ↓%18, Mağara ↑%83; barbar: Kale ↓%26, Mağara ↑%88; yanel: Çöl ↑%91, Kale ↓%21, Mağara ↑%85; paladin: Kale ↓%12; monk: Çöl ↑%84, Kale ↓%41, Mağara ↑%89; fighter: Çöl ↑%82, Kale ↓%19, Mağara ↑%83; rogue: Çöl ↓%54, Kale ↓%18; ranger: Kale ↓%22, Mağara ↑%89; buyucu: Çöl ↑%100, Kale ↑%94, Mağara ↑%100, Orman ↑%100
- Seviye 3 (6/20 hücre): standart: Kale ↑%91; barbar: Orman ↑%87; rogue: Çöl ↓%40; ranger: Çöl ↓%54; buyucu: Çöl ↑%99, Orman ↑%100
- Seviye 1 (9/20 hücre): standart: Kale ↑%96; barbar: Çöl ↑%86, Orman ↑%93; paladin: Orman ↑%87; monk: Çöl ↓%51; rogue: Çöl ↓%57; ranger: Orman ↑%89; buyucu: Çöl ↑%94, Orman ↑%95

Okuma: **Kale (Kale ve avlu, HS1 sonrası) standart parti için 5. seviyede %18 (çok zor), 1. ve 3. seviyede %96 / %91 (çok kolay)**: liste ilerlemesi tutarsız, harita 15×7 → 31×17 olunca eski listeler anlamını yitirdi (HS1 notu "denge ölçülmedi" demişti). 5. seviyede Çöl (%90) ve Mağara (%83) standart parti için kolay. Sınıf partilerinden Büyücü her yerde %94–100 (K41 bulgusu: liste ayarıyla kapanmaz), Rogue/Ranger/Monk Çöl'de zor.

### 2. `npm run sim:a2` — seviye 7 ve 9 (taban; Normal %45–65, Kolay %70–85)

| Parti | Sv | Zorluk | Çöl | Kale | Mağara | Orman | Ort. (ölçülenler) |
|---|---:|---|---:|---:|---:|---:|---:|
| klasik | 7 | Normal | 50 | 51 | – | **41** ↓ | 47 |
| karma | 7 | Normal | **9** ↓ | **0** ↓ | – | **36** ↓ | **15** ↓ |
| ates | 7 | Normal | **72** ↑ | **76** ↑ | – | **68** ↑ | **72** ↑ |
| klasik | 7 | Kolay | 75 | **69** ↓ | – | **54** ↓ | **66** ↓ |
| karma | 7 | Kolay | **41** ↓ | **6** ↓ | – | **45** ↓ (z3) | **31** ↓ |
| ates | 7 | Kolay | **93** ↑ | 83 | – | 80 (z1) | 85 |
| klasik | 9 | Normal | **93** ↑ | **21** ↓ | – | **32** ↓ (z3) | 49 |
| karma | 9 | Normal | 59 | **3** ↓ | – | **24** ↓ (z8) | **29** ↓ |
| ates | 9 | Normal | **90** ↑ | **36** ↓ | – | 65 (z3) | 64 |
| klasik | 9 | Kolay | **99** ↑ | **66** ↓ | – | **98** ↑ | **88** ↑ |
| karma | 9 | Kolay | **98** ↑ | **41** ↓ | – | 73 (z27) | 71 |
| ates | 9 | Kolay | **100** ↑ | **89** ↑ | – | **99** ↑ | **96** ↑ |

Üç parti ortalaması:
- Normal 7: 45 (47, 15, 72)
- Kolay 7: **61** ↓ (66, 31, 85)
- Normal 9: 47 (49, 29, 64)
- Kolay 9: 85 (88, 71, 96)

Senaryo bazlı üç parti ortalaması (bilgi; bant üç parti × tüm ölçülen senaryoların ortalamasına uygulanır, K41 okuması):

| Sv | Zorluk | Çöl | Kale | Orman |
|---:|---|---:|---:|---:|
| 7 | Normal | **44** ↓ | **42** ↓ | 48 |
| 7 | Kolay | 70 | **53** ↓ | **60** ↓ |
| 9 | Normal | **81** ↑ | **20** ↓ | **40** ↓ |
| 9 | Kolay | **99** ↑ | **65** ↓ | **90** ↑ |

Okuma: üç parti ortalaması K41 okumasıyla Normal 7 ve 9 hedefte (bant kenarında), **Kolay 7 düşük (%61)**, Kolay 9 bant üst kenarında (%85). Senaryo bazında Çöl 9 çok kolay (Normal %81, Kolay %99), **Kale (HS1 sonrası) 9. seviyede çok zor (Normal %20)**, a2-karma partisi Kale'de %0–6 (Normal/Kolay 7). Ortalama telafi sayıldığından satır bazlı sapmalar "açık".

### 3. `npm run sim:bolge` — bölge karşılaşma üreteci (taban; %60–80, 100 tohum)

| Bölge | Sv 1 | Sv 5 | Sv 9 | Durum |
|---|---:|---:|---:|---|
| Bataklık | **100** ↑ | **86** ↑ | **93** ↑ | aralık dışı 1: kolay, 5: kolay, 9: kolay |
| Batı Kıyısı | **99** ↑ | **97** ↑ | 65 | aralık dışı 1: kolay, 5: kolay |
| Buzul | **95** ↑ | **87** ↑ | **44** ↓ | aralık dışı 1: kolay, 5: kolay, 9: zor |
| Çöl | **82** ↑ | **100** ↑ | 76 | aralık dışı 1: kolay, 5: kolay |
| Dağ | **98** ↑ | **88** ↑ | **23** ↓ | aralık dışı 1: kolay, 5: kolay, 9: zor |
| Orman | **100** ↑ | **98** ↑ | **88** ↑ | aralık dışı 1: kolay, 5: kolay, 9: kolay |
| Volkan | **88** ↑ | **98** ↑ | 69 | aralık dışı 1: kolay, 5: kolay |

**Aralık dışı bölge hücreleri (18/21):** Bataklık 1. seviye ↑%100; Bataklık 5. seviye ↑%86; Bataklık 9. seviye ↑%93; Batı Kıyısı 1. seviye ↑%99; Batı Kıyısı 5. seviye ↑%97; Buzul 1. seviye ↑%95; Buzul 5. seviye ↑%87; Buzul 9. seviye ↓%44; Dağ 1. seviye ↑%98; Dağ 5. seviye ↑%88; Dağ 9. seviye ↓%23; Orman 1. seviye ↑%100; Orman 5. seviye ↑%98; Orman 9. seviye ↑%88; Volkan 1. seviye ↑%88; Volkan 5. seviye ↑%98; Çöl 1. seviye ↑%82; Çöl 5. seviye ↑%100.

Okuma: seviye 1 ve 5 hemen hemen her bölgede çok kolay (`seviyeCarpani` yalnız 9 ve 13 için tanımlı), seviye 9 bölgeye göre %23–93 dağılıyor (Dağ %23, Buzul %44 zor; Bataklık %93, Orman %88 kolay). Ölçülmeyenler: 13/17/20. seviye.

### 4. `npm run sim:boss` — taban (Normal %45–65, Kolay %70–85)

| Boss | Seviye | Zorluk | Kazanma | Durum |
|---|---:|---|---:|---|
| Beyaz Şehir — Saray Avlusu (muhafız komutanı) | 5 | Kolay | 40% (40/100) | **aralık dışı (zor)** |
| Beyaz Şehir — Saray Avlusu (muhafız komutanı) | 5 | Normal | 17% (17/100) | **aralık dışı (zor)** |
| Hapishane Adası — Müdür Kulesi | 3 | Kolay | 50% (50/100) | **aralık dışı (zor)** |
| Hapishane Adası — Müdür Kulesi | 3 | Normal | 40% (40/100) | **aralık dışı (zor)** |
| Kral Kalesi — Taht Salonu (saray büyücüsü) | 5 | Kolay | 0% (0/100) | **aralık dışı (zor)** |
| Kral Kalesi — Taht Salonu (saray büyücüsü) | 5 | Normal | 0% (0/100) | **aralık dışı (zor)** |
| Volkan — uyuyan Young Red Dragon | 5 | Kolay | 87% (87/100) | **aralık dışı (kolay)** |
| Volkan — uyuyan Young Red Dragon | 5 | Normal | 85% (85/100) | **aralık dışı (kolay)** |

**Kral Kalesi (Taht Salonu) %0 / %0**: iki Mage (SRD: Cone of Cold günde 1, Fireball günde 2, her Mage için) ilk turda 5. seviye partiyi düşürüyor (tohum 4: tur 1'de 5 PC 0 HP, düşmanlar neredeyse hasarsız); ayrıca K8 yüksek zemin avantajıyla kürsüden Heavy Crossbow. K43 ölçümünde (%55) bu yoktu (kural sürümü ve Mage büyü eylemleri o zamandan beri değişti). Not: `data/sim-boss.json` listeleri `sim:boss` ölçümüne özgü; oyundaki boss savaşları senaryo listelerini kullanır (yalnız Volkan Normal listesi senaryo listesine eşit olmak zorunda: `src/sim/bossData.test.ts`).

### 5. Zincir ve hapishane (taban)

| Ölçüm | Parti, seviye | Sonuç | Hedef | Durum |
|---|---|---:|---|---|
| `sim:zincir -- 30` Kuzey yolu: ilk gün (3 savaş: Orman → Mağara (satır içi liste) → Kale), Normal | standart, 3 | **%37** ↓ (1.57/3 savaş; durak başına ölüm 0.33 / 0.23 / 0.33) | Normal %45–65 | **aralık dışı (zor)** |
| `sim:zincir` Derinlikler, dal mantar (6 savaş; `mesale` ve `hazine` satır içi liste), Normal | standart, 5 | **%100** ↑ (6.00/6 savaş) | Normal %45–65 | **aralık dışı (kolay)** |
| `sim:zincir` Derinlikler, dal lav (3 savaş), Normal | standart, 5 | %47 (2.47/3 savaş) | Normal %45–65 | aralıkta |
| `sim:hapishane -- 100` zincir (kaçış), Normal | standart, 3 | **%87** ↑ (hücre 100, dış halka 93, iskele 94; Müdür isteğe bağlı 65) | %55–65 (K36) | **aralık dışı (kolay)** |
| `sim:hapishane -- 100 --kolay` zincir | standart, 3 | **%97** ↑ | %75–85 | **aralık dışı (kolay)** |

Okuma: Kuzey yolu'nda üç savaşın her biri sim bandının ortasında (≈%70) kazanılsa bile üçü birlikte ≈%35 eder; zincir bandına (%45–65) girmek için her savaşın ≈%77–86 olması gerekir, bu da sınıf partilerini sim bandının üstüne çıkarır. Derinlikler mantar dalında `mesale` ve `hazine` düğümleri satır içi (zayıf) listeyle (`data/seferler.json`) neredeyse hep geçiliyor.

### 6. `npm run sim:k26 -- 100 --seviye 3` — Buzul ve Dağ haritaları (taban; Normal hedefi %60–80, K18 H7)

| Harita | Normal düşmanlar | Normal | Kolay düşmanlar | Kolay | Durum |
|---|---|---:|---|---:|---|
| k29-buzul-acik | winter-wolf ×2, polar-bear ×1, wolf ×1 | 80 | winter-wolf ×1, polar-bear ×1, wolf ×1 | 100 | aralıkta |
| k29-buzul-kamp | bandit-captain ×1, scout ×3, bandit ×3 | **94** ↑ (z1) | bandit-captain ×1, scout ×2, bandit ×3 | 97 | **bant dışı (kolay)** |
| k29-buzul-kayalik | winter-wolf ×2, ice-mephit ×3 | 67 | winter-wolf ×2, ice-mephit ×2 | 79 | aralıkta |
| k29-buzul-tapinak | ice-mephit ×3, ghoul ×2, winter-wolf ×1 | 71 | ice-mephit ×2, ghoul ×2, winter-wolf ×1 | 90 | aralıkta |
| k29-dag-karakol | bandit-captain ×2, scout ×3, bandit ×4 | **25** ↓ (z1) | bandit-captain ×2, scout ×3, bandit ×3 | 48 | **bant dışı (zor)** |
| k29-dag-kayalik | griffon ×2, harpy ×3 | **90** ↑ | griffon ×2, harpy ×2 | 96 | **bant dışı (kolay)** |
| k29-dag-kopru | ogre ×2, hobgoblin-warrior ×4 | 68 (z11) | ogre ×2, hobgoblin-warrior ×3 | 88 (z4) | aralıkta |
| k29-dag-nobetci | ghoul ×4, skeleton ×4 | **100** ↑ | ghoul ×3, skeleton ×4 | 100 | **bant dışı (kolay)** |

**Bant dışı haritalar (4/8):** k29-buzul-kamp (%94); k29-dag-karakol (%25); k29-dag-kayalik (%90); k29-dag-nobetci (%100). Kolay sütunu bilgi içindir (Kolay için ayrı bant tanımlı değil). Liste düzeltmesi yapılmadı.

### 7. K59 alt sınıf denge ızgarası (3. seviye, yalnız Çöl; `src/sim/k59Denge.ts --kap` + `scripts/k59-denge-tablo.mjs`)

Her alt sınıf SRD karşılığıyla karşılaştırılır; "Fark" = kazanma − SRD karşılığı (puan). Betiğin kendi durum sütunu üç senaryo (Çöl/Orman/Mağara) ister; yalnız Çöl ölçüldüğünden "Aralık dışı: 0" çıktısı boş bir sonuçtur. Durum sütunu burada Çöl farkına ±5 puan toleransıyla elle hesaplandı (K59 ile aynı tolerans).

| Sınıf | Alt sınıf | SRD karşılığı | Sv | Senaryolar (Çöl/Orman/Mağara) | Kazanma | SRD | Fark | Durum (Çöl, ±5) |
|---|---|---|---:|---|---:|---:|---:|---|
| barbarian | path-of-the-berserker | — | 3 | 37 / – / – | 37% | 37% | — | SRD (taban) |
| barbarian | Geride Kalanın Yolu | path-of-the-berserker | 3 | 42 / – / – | 42% | 37% | +5 | aralıkta |
| bard | Şair Koleji | college-of-lore | 3 | 48 / – / – | 48% | 46% | +2 | aralıkta |
| bard | college-of-lore | — | 3 | 46 / – / – | 46% | 46% | — | SRD (taban) |
| cleric | Birlik Manastırı | life-domain | 3 | 70 / – / – | 70% | 66% | +4 | aralıkta |
| cleric | life-domain | — | 3 | 66 / – / – | 66% | 66% | — | SRD (taban) |
| druid | Karadul Çemberi | circle-of-the-land | 3 | 63 / – / – | 63% | 60% | +3 | aralıkta |
| druid | circle-of-the-land | — | 3 | 60 / – / – | 60% | 60% | — | SRD (taban) |
| fighter | champion | — | 3 | 29 / – / – | 29% | 29% | — | SRD (taban) |
| fighter | İmparator | champion | 3 | 26 / – / – | 26% | 29% | -3 | aralıkta |
| monk | warrior-of-the-open-hand | — | 3 | 43 / – / – | 43% | 43% | — | SRD (taban) |
| monk | Yaşlı Bilge Disiplini | warrior-of-the-open-hand | 3 | 30 / – / – | 30% | 43% | -13 | **aralık dışı (zayıf)** |
| paladin | Hızır Yemini | oath-of-devotion | 3 | 58 / – / – | 58% | 44% | +14 | **aralık dışı (güçlü)** |
| paladin | oath-of-devotion | — | 3 | 44 / – / – | 44% | 44% | — | SRD (taban) |
| ranger | hunter | — | 3 | 35 / – / – | 35% | 35% | — | SRD (taban) |
| ranger | Çiftçi | hunter | 3 | 34 / – / – | 34% | 35% | -1 | aralıkta |
| rogue | İnfazcı | thief | 3 | 16 / – / – | 16% | 24% | -8 | **aralık dışı (zayıf)** |
| rogue | thief | — | 3 | 24 / – / – | 24% | 24% | — | SRD (taban) |
| sorcerer | draconic-sorcery | — | 3 | 38 / – / – | 38% | 38% | — | SRD (taban) |
| sorcerer | Dunganga | draconic-sorcery | 3 | 30 / – / – | 30% | 38% | -8 | **aralık dışı (zayıf)** |
| warlock | fiend-patron | — | 3 | 58 / – / – | 58% | 58% | — | SRD (taban) |
| warlock | Astrolog | fiend-patron | 3 | 45 / – / – | 45% | 58% | -13 | **aralık dışı (zayıf)** |
| wizard | evoker | — | 3 | 23 / – / – | 23% | 23% | — | SRD (taban) |
| wizard | Harita Öğretisi | evoker | 3 | 22 / – / – | 22% | 23% | -1 | aralıkta |

**Aralık dışı alt sınıflar (Çöl, SRD karşılığına göre ±5; 5):** monk (Yaşlı Bilge Disiplini) -13; paladin (Hızır Yemini) +14; rogue (İnfazcı) -8; sorcerer (Dunganga) -8; warlock (Astrolog) -13. Yalnız Çöl ölçüldüğü için bu bir sinyaldir, hüküm değildir; K60 ince ayarıyla üç senaryolu karşılaştırma yapılmalı.

### Geri alınan düzeltme denemeleri (referans; eski mekaniklerle ölçüldü)

Görev kullanıcı kararından önce üç düzeltme turu işlemişti (commit 5705637 tur 1, d9fa4c6 tur 2, 811278d ve 8011702 tur 3). Düzeltme turları ertelendiği için bu değişikliklerin hepsi **geri alındı** (veri dosyaları ve `src/journey/encounter.ts` + testi commit 085e318 durumuna döndü); böylece yukarıdaki taban orijinal listelerle yeniden üretilebilir ve mekanik matris düzeltmelerinin etkisi tek başına görülebilir. Aşağıdakiler mekanik matris düzeltmelerinden **önceki** mekaniklerle ölçülmüş denemelerdir; yalnız başlangıç noktası olarak saklanır, düzeltmelerden sonra yeniden ölçülmeden kullanılmamalı. Yöntem: aday listeler `sim:liste` ile 40–60 tohumda elendi (aynı tohumlar 1–40/60, doğrulama 1–100: doğrulama bağımsız değil; elemeye göre 5–8 puanlık düşüşler görüldü), seçilenler veriye yazılıp 100 tohumla yeniden ölçüldü.

**Denenen değişiklikler (085e318 → tur 3 sonu):**

| Dosya | Satır | Önce (taban, 085e318) | Deneme (tur 1–3, HEAD öncesi) |
|---|---|---|---|
| `data/sim-senaryolar.json` | `col` 5. seviye | giant-scorpion ×2, mummy ×2, manticore ×2, gnoll-warrior ×4, giant-hyena ×1, scout ×2, death-dog ×1 | giant-scorpion ×3, mummy ×3, manticore ×2, gnoll-warrior ×4, giant-hyena ×1, scout ×2, death-dog ×1 |
| `data/sim-senaryolar.json` | `volkan-ejder` 5. seviye | wyvern ×1, magmin ×2 | wyvern ×2, magmin ×3 |
| `data/sim-senaryolar.json` | `magara` 5. seviye | troll ×1, giant-spider ×2, ghoul ×1, darkmantle ×1, ettercap ×1, ogre ×1, grimlock ×1 | troll ×1, giant-spider ×2, ghoul ×1, darkmantle ×1, ettercap ×1, ogre ×2 |
| `data/sim-senaryolar.json` | `derin-merdiven` 5. seviye | ghast ×3, skeleton ×4, wight ×1 | wraith ×2, ghast ×3, wight ×2, mummy ×1 |
| `data/sim-senaryolar.json` | `kale` 1. seviye | goblin-warrior ×4, guard ×2 | goblin-warrior ×6, guard ×2 |
| `data/sim-senaryolar.json` | `kale` 3. seviye | hobgoblin-warrior ×3, goblin-warrior ×3, bugbear-warrior ×1 | hobgoblin-warrior ×3, goblin-warrior ×3, bugbear-warrior ×2 |
| `data/sim-senaryolar.json` | `kale` 5. seviye | hobgoblin-warrior ×4, goblin-warrior ×4, hobgoblin-captain ×1, bugbear-stalker ×1, berserker ×3, warrior-veteran ×2, bugbear-warrior ×2 | hobgoblin-warrior ×3, goblin-warrior ×4, hobgoblin-captain ×1, bugbear-stalker ×1, berserker ×2, warrior-veteran ×2, bugbear-warrior ×1 |
| `data/sim-senaryolar.json` | `derin-mantar` 5. seviye | ettercap ×2, giant-spider ×3, violet-fungus ×2, shrieker-fungus ×1 | ettercap ×2, giant-spider ×3, violet-fungus ×2, shrieker-fungus ×1, phase-spider ×2 |
| `data/sim-senaryolar.json` | `k36-dis-halka` 3. seviye | guard ×3 | guard ×3, bandit ×2 |
| `data/sim-senaryolar.json` | `k36-iskele` 3. seviye | guard ×1, bandit ×1 | guard ×2, bandit ×2 |
| `data/sim-boss.json` | beyaz-sehir Normal | gladiator ×3, knight ×4, warrior-veteran ×3 | gladiator ×2, knight ×3, warrior-veteran ×3 |
| `data/sim-boss.json` | beyaz-sehir Kolay | gladiator ×2, knight ×4, warrior-veteran ×3, guard ×1 | gladiator ×2, knight ×2, warrior-veteran ×2 |
| `data/sim-boss.json` | kale Normal | mage ×2, knight ×3, warrior-veteran ×2, guard ×1 | mage ×1, knight ×1, warrior-veteran ×2, guard ×2 |
| `data/sim-boss.json` | kale Kolay | mage ×2, knight ×2, warrior-veteran ×2, berserker ×1 | mage ×1, warrior-veteran ×1, guard ×3 |
| `data/sim-boss.json` | hapishane Normal | gladiator ×2, knight ×3, warrior-veteran ×2, guard ×1 | gladiator ×2, knight ×2, warrior-veteran ×2, guard ×1 |
| `data/sim-boss.json` | hapishane Kolay | gladiator ×2, knight ×2, warrior-veteran ×2, guard ×2 | gladiator ×2, knight ×1, warrior-veteran ×1, guard ×2 |
| `data/sim-boss.json` | volkan Normal | wyvern ×1, magmin ×2 | wyvern ×2, magmin ×3 |
| `data/sim-boss.json` | volkan Kolay | wyvern ×1 | wyvern ×1, magmin ×3 |
| `data/sim-a2.json` Kolay | col 7. seviye | chimera ×1, manticore ×3, giant-scorpion ×1, gnoll-warrior ×4 | chimera ×1, manticore ×2, giant-scorpion ×1, gnoll-warrior ×4 |
| `data/sim-a2.json` Kolay | col 9. seviye | wyvern ×2, chimera ×1, mummy ×1, gnoll-warrior ×4 | wyvern ×2, chimera ×1, giant-scorpion ×1, mummy ×2, gnoll-warrior ×4 |
| `data/sim-a2.json` Kolay | orman 7. seviye | troll ×1, owlbear ×3, werewolf ×2, dire-wolf ×3 | troll ×1, owlbear ×2, werewolf ×2, dire-wolf ×3 |
| `data/sim-a2.json` Kolay | orman 9. seviye | troll ×1, owlbear ×2, werebear ×1, dire-wolf ×3, giant-spider ×2 | troll ×1, owlbear ×2, werebear ×1, werewolf ×1, dire-wolf ×3, giant-spider ×2 |
| `data/bolge-karsilasma.json` | `seviyeCarpani` | {"9": 1.3, "13": 0.8} | {"1": 1.8, "5": 1.5, "9": 1.2, "13": 0.8} |
| | `buzul` bölge `carpan` | 1 | 0.85, `seviyeDuzeltme` {"1": 1.24, "5": 1.29, "9": 0.84} |
| | `dag` bölge `carpan` | 1 | 0.9, `seviyeDuzeltme` {"1": 1.17, "5": 0.93, "9": 0.93} |
| | `orman` bölge `carpan` | 1 | 1.2, `seviyeDuzeltme` {"1": 1.08} |
| | `col` bölge `carpan` | 1 | 0.95, `seviyeDuzeltme` {"1": 0.76, "5": 1.1, "9": 1.18} |
| | `bataklik` bölge `carpan` | 1 | 1.4, `seviyeDuzeltme` {"5": 0.74} |
| | `bati-kiyisi` bölge `carpan` | 1 | 0.95, `seviyeDuzeltme` {"1": 0.89, "5": 1.07} |
| | `volkan` bölge `carpan` | 1 | 0.85, `seviyeDuzeltme` {"9": 1.22} |

Ayrıca kod: `src/journey/encounter.ts` `regionLevelFactor` + `Region.seviyeDuzeltme` (bölge × seviye hücre düzeltmesi; yoksa 1, geriye uyumlu) ve testi. Gerekçe: iki etkenli çarpan (bölge × seviye) 21 hücreyi tek tek hedefe oturtamadı (en iyi uyumla 7/21); hücre düzeltmesiyle tur 2'de 18/21'e çıktı.

**Deneme listeleriyle ölçülen sonuçlar (100 tohum; zincir 30; taban → deneme):**

| Satır | Taban | Deneme | Hedef | Not |
|---|---:|---:|---|---|
| `sim` standart, 5. seviye Çöl | %90 ↑ | %66 | %60–80 | tur 1 |
| `sim` standart, 5. seviye Kale | %18 ↓ | %60 | %60–80 | tur 1 |
| `sim` standart, 5. seviye Mağara | %83 ↑ | %71 | %60–80 | tur 1 |
| `sim` standart, 1. seviye Kale | %96 ↑ | %61 | %60–80 | tur 1 |
| `sim` standart, 3. seviye Kale | %91 ↑ | %72 | %60–80 | tur 1 |
| `sim` barbar, 5. seviye Çöl / Kale / Mağara | %76 / %26 ↓ / %88 ↑ | %45 ↓ / %55 ↓ / %76 | %60–80 | sınıf partisi; yalnız barbar ve yanel yeniden ölçüldü, kalan 18 hücre ölçülmedi |
| `sim` yanel, 5. seviye Çöl / Kale / Mağara | %91 ↑ / %21 ↓ / %85 ↑ | %70 / %61 / %76 | %60–80 | sınıf partisi |
| boss Beyaz Şehir Normal / Kolay | %17 / %40 | %53 / %84 | %45–65 / %70–85 | tur 1 |
| boss Hapishane Müdür Kulesi Normal / Kolay | %40 / %50 | %58 / %82 | %45–65 / %70–85 | tur 1 |
| boss Kral Kalesi Normal / Kolay | %0 / %0 | %52 / %81 | %45–65 / %70–85 | tur 1, Kolay tur 3 (tur 1: %68, tur 2: %63) |
| boss Volkan Normal / Kolay | %85 / %87 | %57 / %84 | %45–65 / %70–85 | tur 1, Kolay tur 2 (tur 1: %64) |
| `sim:a2` üç parti ortalaması Kolay 7 | %61 ↓ | %72 | %70–85 | tur 1 (yalnız Çöl/Orman Kolay listeleri); Normal listeleri değişmedi (%45 / %47) |
| `sim:a2` üç parti ortalaması Kolay 9 | %85 | %82 | %70–85 | tur 1 |
| `sim:bolge` aralık dışı hücre | 18 / 21 | 1 / 21 | %60–80 | tur 2: 18/21 bantta; tur 3: Buzul 5 %62, Dağ 1 %80; Dağ 5 %81 (tur 3 çarpanı 0,93 ölçülmeden iş durduruldu) |
| `sim:hapishane` zincir Normal / Kolay | %87 ↑ / %97 ↑ | %52 / %82 | %55–65 / %75–85 | tur 2 (Normal −3: gürültü içinde; Kolay bantta) |
| `sim:zincir` Kuzey yolu: ilk gün | %37 ↓ | %33 ↓ | %45–65 | Kale 3. seviye sertleşince zincir biraz daha zorlaştı; yapısal sınır (aşağıda) |
| `sim:zincir` Derinlikler mantar | %100 ↑ | %77 ↑ | %45–65 | tur 3 (derin-mantar + derin-merdiven 5. seviye) |
| `sim:k26` dört bant dışı harita | — | — | %60–80 | uygulanmadı; yalnız aday eleme (aşağıda) |

**Aday elemeden notlar (40 tohum, uygulanmadı / yalnız referans):**

- `sim:k26` Normal: Buzul Kamp `bandit-captain 2, scout 3, bandit 3` %65 (`bandit-captain 1, scout 3, bandit 5` %85); Dağ Karakol `bandit-captain 2, scout 2, bandit 3` %70 (`bandit-captain 1, scout 3, bandit 4` %83); Dağ Kayalık `griffon 2, harpy 4` %68 (`griffon 3, harpy 3` %40); Dağ Nöbetçi: Ghast/Wight eklemeleri (`ghoul 3, ghast 1, skeleton 4` ve `ghoul 2, ghast 2, skeleton 4`) hâlâ %100.
- Hapishane zinciri: Normal/Kolay çifti (40 tohum) en iyi `k36-dis-halka` 3. seviye `guard 3, bandit 2` + `k36-iskele` 3. seviye `guard 2, bandit 2` ile (%60 / %80) çıktı, 100 tohumda %52 / %82; Kolay hapishanede "bir nöbetçi eksik" kuralı (`HAPIS.kolay.eksik`, önce `guard`) Normal–Kolay farkını %30'a açıyor, iki bandı birlikte tutturmak dar bir pencere.
- Derinlikler yürüyen merdiven (`derin-merdiven`, harita varyantı `merdiven-yuruyen`): yürüyen merdiven yakın dövüşçüleri geri kaydırdığından Wight/Ghast/Mummy/Vampire Spawn'lı hiçbir 9 düşmanlı liste %100'ün altına inmedi; yalnız uçan Wraith (×2) ölümleri artırıyor (%35–40 ≥1 ölüm). Haritada en çok 9 düşman yerleşiyor.
- Derinlikler mantar (`derin-mantar`): uygulanan `ettercap 2, giant-spider 3, violet-fungus 2, shrieker-fungus 1, phase-spider 2` tarama %65 (zincirde dalın tamamı %77); aynı eleme: `ettercap 2, giant-spider 2, … phase-spider 2` %83, `ettercap 1, giant-spider 3, … phase-spider 2` %78, `ettercap 3, giant-spider 4, phase-spider 2, …` %57, `phase-spider ×1` varyantları %88–93.
- Bölge: seviye çarpanı tablosunda yalnız 1/5/9/13 anahtarı var; ara seviyeler (2–4, 6–8, 10–12) ve 14+ çarpansız (×1) kalır, komşu seviyelerden çok daha kolay çıkar (öneri: log-doğrusal enterpolasyon).

### Canavar verisi ve yapay zekâ önerileri (`data/monsters.json` ve canavar büyü/özellik verisi **değişmedi**; yalnız öneri)

1. **Mage (CR 6) — Cone of Cold ve Fireball ilk turda parti bitiriyor.** SRD 5.2.1 Mage büyüleri `data/canavar-buyuleri.json`'da: Cone of Cold günde 1, Fireball günde 2 (her Mage için). İki Mage'li listede ilk turda iki koni (60 ft, 8d8 soğuk) + Fireball 5 kişilik 5. seviye partiyi düşürüyor (Taht Salonu tohum 4: tur 1'de 5 PC 0 HP). Düzeltme turlarında liste çözümü denendi (boss listelerinde en çok 1 Mage, Taht Salonu %0 → %52). Öneri (denge/YZ, ileride): yapay zekâ aynı turda aynı hedefleri vuran ikinci kuvvetli alan büyüsünü (ikinci Mage) ertelesin ya da günlük tek kullanımı partinin tamamı yakınken değil ≥ 3 hedef kapsarken harcasın; ya da Mage'in koni sayısı ürün kararıyla sınırlansın. Bu, mekanik matris düzeltmelerinden (alan büyüleri, Counterspell) etkilenecek: düzeltmelerden sonra yeniden ölç.
2. **K8 yüksek zemin avantajı + kürsüdeki Heavy Crossbow.** Taht Salonu'nda kürsü (yükseklik 1) K8 (kural sürümü 59+) ile menzilli düşmana kalıcı avantaj veriyor; Knight/Guard Heavy Crossbow kürsüden ateşliyor. Öneri: harita kuralında kürsü yüksekliğini düşürmek ya da kürsüden inme eşiği (`data/dikey.json` `yuksekZemin` ft eşiği).
3. **Sınıf partileri (liste ayarıyla kapanmaz, K41 bulgusu):** Büyücü partisi (`buyucu`, 6 kişi) her senaryoda %94–100; Rogue/Ranger/Monk Çöl 3. seviyede %40–54 (Çöl'ün gnoll/hyena kalabalığı ve Rogue/Ranger'ın tek hedef hasarı). Öneri: Büyücü için alan kontrolü (Sleep, Hypnotic Pattern, Web) bağışıklığı olan canavar payı (Undead/Construct), Rogue/Ranger için çok düşmanlı Çöl listesinde alan/koruma desteği. Mekanik matris düzeltmelerinden (görünmezlik hedefleme, Restrained DEX save) sonra yeniden ölç.
4. **Bölge karşılaşma üreteci:** iki etkenli çarpan (bölge × seviye) 21 hücreyi tek tek hedefe oturtamıyor; öneri: bölge × seviye hücre düzeltmesi (denendi: tur 2'de 18/21 bantta; `Region.seviyeDuzeltme`, geri alındı). Seviye çarpanı tablosunda yalnız 1/5/9/13 var: **ara seviyeler (2–4, 6–8, 10–12) ve 14+ çarpansız (×1) kalıyor**, komşu seviyelerden çok daha kolay çıkıyor; öneri `levelMultiplier`'ı komşu anahtarlar arasında log-doğrusal enterpolasyona çevirmek (17 ve 20 için de açık anahtar). 13/17/20. seviye ölçülmedi.
5. **Derinlikler seferi (mantar dalı):** `data/seferler.json` `derinlikler` düğümleri `mesale` ve `hazine` satır içi düşman listesi taşıyor (senaryo listesini geçersiz kılıyor); mantar dalı bu iki düğümde neredeyse hiç kaybetmiyor. Yürüyen merdiven haritası (`merdiven-yuruyen`) yakın dövüşçüleri geri kaydırdığı için yalnız uçan/menzilli düşmanlar zorluk üretiyor. Öneri: iki satır içi listeyi ve `derin-merdiven` düşmanlarını bu haritaya göre (uçan/menzilli ağırlıklı) yeniden kurmak.
6. **Kuzey yolu: ilk gün (zincir):** `data/yolculuk/ilk-gun.json` Mağara durağında satır içi `enemies` taşıyor. Üç savaşın her biri sim bandının ortasında (≈%70) olsa da zincir ≈%35 eder; zincir bandı (%45–65) için ya durak listeleri ≈%77–86'ya çıkarılmalı ya da zincir bandı/dinlenme politikası (`data/yolculuk/ayarlar.json`: kamp/han dinlenmeleri) yeniden düşünülmeli (ürün kararı).
7. **a2:** Kale (HS1 sonrası) 7/9. seviye listeleri ve Çöl 9 listeleri ayrı ayrı yeniden kurulmalı: Kale 9 Normal %20, Çöl 9 Normal %81 / Kolay %99 (üç parti ortalaması bandı bu farkları telafi ediyor).

## HS1 notu (2026-11-22): klasik Kale kaldırıldı, `kale` / `kale-gece` senaryoları Kale ve avlu'ya bağlandı

- `data/sim-senaryolar.json` `kale` ve `kale-gece`: harita `kale` (15×7, gündüz/gece) → **`kale-avlu`** (31×17, gündüz; gece varyantı yok, `kale-gece` de gündüz). Senaryo kimlikleri ve düşman listeleri (`enemies.1…20`) **değişmedi**; `data/sim-a2.json`, `sim-boss.json`, K59 dumanı vb. aynı senaryo kimlikleriyle çalışır.
- **Denge farkı ölçülmedi** (hafif doğrulama modu; tam ölçüm "Dungeondex öncesi tam test turu" görevine kalır). Harita 15×7'den 31×17'ye büyüdüğü için (mesafe, siper, başlangıç bölgeleri) Kale senaryolarının kazanma oranları eski tablodaki değerlerden farklı çıkacaktır; bu dosyadaki eski "Kale" satırları HS1 öncesi ölçümdür.
- `dungeon-merdiven` senaryosu Yürüyen merdiven varyantına yönlendirildi (aynı zemin, ek `conveyor` kuralı).

## Kuyruk MB8: binek hattı denge ölçümü (2026-11-12; ölçüm, denge ayarı yok)

Kural sürümü 74 (değişmedi). 5. seviye standart parti, 100 tohum, aynı tohumlar; partinin ilk üyesi savaş başında Warhorse'un üstünde (`src/sim/binekStart.ts` `mountedStart`; binicinin kim olduğu inisiyatif sırasına göre değişir). Komut: `npx vite-node src/sim/binekDengeRun.ts -- 100 col,kale,magara,orman --kip yok|bagimsiz|kontrollu`. Hedef parti kazanma %60–80. "Binek" sütunu: savaş sonunda at ayakta / binici hâlâ üstünde. Canavar verisi ve düşman listeleri değişmedi.

| Senaryo | Kip | Kazanma | Zaman aşımı | Tur | Ölü | Ölüm oranı | Binek | Durum |
|---|---|---:|---:|---:|---:|---:|---|---|
| Çöl — Gündüz | binicisiz | 90% | 0% | 6.6 | 0.23 | 18% | – | aralık dışı (kolay) |
| Çöl — Gündüz | bağımsız | 86% | 0% | 6.3 | 0.33 | 30% | 25% / 1% | aralık dışı (kolay) |
| Çöl — Gündüz | kontrollü | 84% | 0% | 6.6 | 0.42 | 32% | 20% / 2% | aralık dışı (kolay) |
| Kale — Gündüz | binicisiz | 71% | 0% | 6.3 | 0.15 | 11% | – | aralıkta |
| Kale — Gündüz | bağımsız | **16%** | 0% | 5.9 | 0.40 | 36% | 2% / 0% | aralık dışı (zor) |
| Kale — Gündüz | kontrollü | **22%** | 0% | 6.5 | 0.54 | 47% | 2% / 0% | aralık dışı (zor) |
| Mağara — karanlık | binicisiz | 83% | 5% | 7.8 | 0.28 | 19% | – | aralık dışı (kolay) |
| Mağara — karanlık | bağımsız | 80% | 7% | 9.4 | 0.35 | 24% | 25% / 0% | aralıkta |
| Mağara — karanlık | kontrollü | 82% | 5% | 9.2 | 0.42 | 33% | 32% / 0% | aralık dışı (kolay) |
| Orman | binicisiz | 67% | 0% | 5.4 | 0.11 | 10% | – | aralıkta |
| Orman | bağımsız | **45%** | 0% | 6.2 | 0.35 | 31% | 13% / 0% | aralık dışı (zor) |
| Orman | kontrollü | **42%** | 0% | 6.2 | 0.38 | 29% | 14% / 1% | aralık dışı (zor) |

**Bulgular (düzeltme denenmedi):**

- **Binek partiyi zayıflatıyor (Kale −49/−55, Orman −22/−25 puan); bağımsız ile kontrollü arasında anlamlı fark yok.** İz (Kale, tohum 1–6): at ilk turda 60 ft hızla düşman hattına dalar (ör. sütun 1 → 11), üstündeki binici çoğunlukla menzilli üye (Rogue, kısa yay) düşmanların ortasında kalır; at (19 HP, AC 11) aynı tur ölür, binici DEX 10 ile iner ya da düşer ve odak olur, ardından parti dağınık yakalanır. Kontrollü kipte de bineğin hareketi bineğin kendi YZ'sinden geldiği (MB2 `controlledMountStep`) için sonuç aynı.
- **Neden YZ kararı:** binek YZ'si binicinin rolüne (menzilli/yakın) bakmıyor; binekli menzilli binici için "geride kal" kararı yok (MB5'te alınmadı: binekli binici / inme eşiği). Kural değil, YZ işi: sonraki YZ kuyruğuna öneri.
- Çöl ve Mağara binicisiz de kolay (aralığın üstünde); binek bu iki haritada küçük fark yaratıyor (−4…−8 puan, ölüm oranı +5…+14).
- Binici savaş sonunda neredeyse hiç binekte değil (≤ %2): at ilk turlarda ölüyor.

**YZ süresi** (`npm run sim:yz-sure -- 3 col --binek --kontrollu --kural-surumu 73|74`, 73/74/74/73 sırası; 75 yok, sürüm değişmedi): karar başına ortalama 73'te 35,8 ve 34,2 ms, 74'te 33,1 ve 33,2 ms → **−%5**; karar sayısı 238 → 288 (bineğin binicinin turundaki adımları), savaş başına toplam süre ≈ **+%14,6** (sınır +%15). İmzalar 73 `5e5dbb3e`, 74 `3e4fcab0` (iki koşuda aynı).

## Kuyruk K73f: su ve atlama kalanları (2026-11-10; ölçüm, denge ayarı yok)

Kural sürümü 65 ↔ 66, aynı tohumlar (30), K73d/K73e karşılaşmaları + yeni kıyı karşılaşması `k73f-kiyi` (66'da yüzücü listesine
eklenen canavarlar: 2 White Dragon Wyrmling, 2 Black Bear, Chuul, Polar Bear). Ölçüm `src/sim/k73dOlcum.test.ts`
(`K73D_SURUM=65,66`, `K73D_TOHUM=30`). Parti kazanma %, ortalama tur, ortalama ölü:

| Karşılaşma | Parti, seviye | 64 | 65 | 66 | 66 − 65 | 66 − 64 | Sayaçlar (66) |
|---|---|---|---|---|---|---|---|
| Kazan düşman (Çöl) | standart, 5 | 47 / 4,7 / 0,23 | 43 / 4,9 / 0,50 | 47 / 5,1 / 0,30 | +4 | 0 | kazma 22, çıkış 16, kaçış 22, uzaklaşma 20, zaman aşımı 0 |
| Kazan düşman (Çöl) | standart, 9 | 53 / 7,1 / 0,70 | 57 / 7,5 / 0,73 | 60 / 8,2 / 0,70 | +3 | +7 | kazma 43, çıkış 38, kaçış 43, uzaklaşma 43, zaman aşımı 0 |
| Su altı (herkes batık) | standart, 5 | 100 / 8,6 | 100 / 9,1 / 0,07 | 100 / 9,1 / 0,07 | 0 (imza eşit) | 0 | sudan çıkış 2, boğulma 0 |
| Kıyı (K73e deniz yaratıkları) | standart, 5 | 100 / 7,9 | 100 / 8,6 / 0,30 | 100 / 8,6 / 0,30 | 0 (imza eşit) | 0 | dalış 211, boğulma 0 |
| Kıyı (66 yüzücüleri) | standart, 5 | — | 100 / 4,0 / 0,03 | 100 / 4,1 / 0,03 | 0 | — | dalış 60 → 93, boğulma 0 |
| Fırtına | k18-druid, 5 | 80 / 11,3 / 0,33 | 80 / 11,3 / 0,33 | 80 / 11,3 / 0,33 | 0 (imza eşit) | 0 | CL 22, devralma 22 |
| Fırtına | k18-druid, 9 | 97 / 11,9 / 0,20 | 97 / 11,9 / 0,20 | 97 / 11,9 / 0,20 | 0 (imza eşit) | 0 | CL 1, devralma 1 |

8 puanı aşan kayma yok (65 ↔ 66 ve 64 ↔ 66). Ayrıştırma:
- **Kazan:** 66'da kaçış kipi (kazma + yer altında uzaklaşma) canı ≤ %15'te (`k73f.kacisCan`); 65'teki %50 kaçış kazması (aynı tur
  çıkıyordu) %15–%50 arasında artık yok. Eşik denemeleri (30 tohum, 66): %50 → L5 53, L9 67 (64'e göre +14); %25 → L5 40, L9 63
  (+10); %15 → L5 47, L9 60 (+7). Görev 4'ün sınırı (64'e göre ≤ 8 puan) yalnız %15'te sağlandı. Uzaklaşan kazıcı o tur
  saldırmıyor ve bir parti turu hedeflenemiyor: parti kazancı artıyor.
- **Kıyı (66 yüzücüleri):** Black Bear ve beyaz ejderha yavrusu 66'da yüzücü: dalış 60 → 93; karşılaşma kolay (%100, 4 tur).
- **Su altı, kıyı (K73e), fırtına:** kazıcı ve listeye eklenen canavar yok: 66 = 65 (imza eşit). Call Lightning fırtına devralma
  64'ten beri aynı.

## Kuyruk K73e: YZ kazma ve dalış (2026-11-10; ölçüm, denge ayarı yok)

Kural sürümü 64 ↔ 65 (65'te yalnız YZ kazma/dalış kararı), aynı tohumlar (30), K73d karşılaşmaları (`src/sim/k73dSenaryo.ts`)
+ yeni kıyı başlangıcı (`k73d-kiyi`: parti gölün kıyısında, deniz yaratıkları suda yüzeyde). Ölçüm `src/sim/k73dOlcum.test.ts`
(`K73D_SURUM=64,65`, `K73D_TOHUM=30`). Sayaçlar durum geçişlerinden (30 savaş toplamı). Parti kazanma %, ortalama tur, ortalama ölü:

| Karşılaşma | Parti, seviye | 64 | 65 | Fark | Sayaçlar (65) |
|---|---|---|---|---|---|
| (a) Kazan düşman (Çöl) | standart, 5 | 47 / 4,7 / 0,23 | 43 / 4,9 / 0,50 | −4 | kazma 89, çıkış 89, kaçış 89 |
| (a) Kazan düşman (Çöl) | standart, 9 | 53 / 7,1 / 0,70 | 57 / 7,5 / 0,73 | +4 | kazma 149, çıkış 149, kaçış 149 |
| (b) Su altı (herkes batık başlar) | standart, 5 | 100 / 8,6 / 0,13 | 100 / 9,1 / 0,07 | 0 | sudan çıkış 2 (64'te 335), boğulma 0 |
| (b') Kıyı (parti karada) | standart, 5 | 100 / 7,9 / 0,30 | 100 / 8,6 / 0,30 | 0 | dalış 211, boğulma 0 |
| (c) Fırtına | k18-druid, 5 | 80 / 11,3 / 0,33 | 80 / 11,3 / 0,33 | 0 (imza eşit) | — |
| (c) Fırtına | k18-druid, 9 | 97 / 11,9 / 0,20 | 97 / 11,9 / 0,20 | 0 (imza eşit) | — |

8 puanı aşan kayma yok. Ayrıştırma:
- **Kazan:** bütün kazmalar kaçış tetikleyicisinden (canı yarının altında, bitişikte ya da menzilli tehdit, parti yer altını sezemiyor). Yaklaşma tetikleyicisi hiç çalışmadı: açık kumda yürüme yolu var ve SRD kazıcılarının kazma hızı yürüme hızından büyük değil (en iyi eşitlik: Bulette 40/40), yer altından ulaşma hiçbir zaman yürümenin yarı süresine inmiyor. Çıkış sayısı kazmaya eşit: her kaçışı sonraki turda çıkış + saldırı izliyor.
  - İlk sürümde kazıcı çıktığı aynı turda saldırmadan yeniden kazıyordu: L9'da tur 7,1 → 13,6, 5 zaman aşımı, kazma 1619. Kaçış turun başına bağlandı; L9 tur 7,5, zaman aşımı 0.
- **Su altı:** 64'te batık ve o an saldıramayan yüzeye çıkıyordu (335 çıkış), 65'te suda düşman varken batık kalıyor; nefes yetiyor (savaş 9 tur, parti nefes sınırının yarısı ≥ 10 tur). Boğulma 0. Karşılaşma iki sürümde de %100: kolay.
- **Kıyı:** deniz yaratıkları karadaki okçulardan dalarak kaçınıyor (211 dalış); savaş 0,7 tur uzuyor, kazanma aynı (%100, kolay). Kıyıya çıkamayan deniz yaratıkları partiye pek dokunamıyor.
- **Fırtına:** kazıcı ve yüzücü yok: 65 = 64.

## Kuyruk K73d: yeni kuralların etkisi: kazan düşman, su altı, fırtına (2026-11-10; ölçüm, denge ayarı yok)

Kural sürümü 63 ↔ 64, aynı tohumlar (30), K73c kurallarının etkisini göstermek için üç yeni karşılaşma
(`src/sim/k73dSenaryo.ts`; veri dosyasına girmedi; ölçüm `src/sim/k73dOlcum.test.ts`, `K73D_TOHUM=30`). 63'te bu kurallar yok:
fark kuralın etkisidir. Zorluk ilk denemede (hepsi %100) yükseltildi; liste ayarı denge ayarı değil, yeni senaryonun kuruluşu.
Parti kazanma %, ortalama tur, ortalama ölü karakter:

| Karşılaşma | Parti, seviye | 63 | 64 | Fark |
|---|---|---|---|---|
| (a) Kazan düşman: Çöl, 3 Ankheg + 2 Bulette | standart, 5 | 47 / 4,7 / 0,23 | 47 / 4,7 / 0,23 | 0 (imza eşit) |
| (a) Kazan düşman: Çöl, 3 Bulette + 2 Earth Elemental + Young Blue Dragon | standart, 9 | 53 / 7,1 / 0,70 | 53 / 7,1 / 0,70 | 0 (imza eşit) |
| (b) Su altı: Mielikki Gölü, 3 Giant Shark + 2 Killer Whale + Water Elemental + 2 Giant Octopus, hepsi derin suda | standart, 5 | 100 / 6,9 / 0,13 | 100 / 8,6 / 0,13 | 0 puan, tur +1,7 |
| (c) Fırtına: Deniz — Ada (fırtına), 8 Pirate + 2 Bandit Captain | k18-druid (Call Lightning), 5 | 87 / 11,5 / 0,20 | 80 / 11,3 / 0,33 | −7 |
| (c) Fırtına: 7 Pirate + 2 Bandit Captain + Mage | k18-druid, 9 | 100 / 12,3 / 0,20 | 97 / 11,9 / 0,20 | −3 |

8 puanı aşan kayma yok. Ayrıştırma:
- **(a)** 64 = 63 (imza eşit): sayaçta kazma olayı 0. YZ yalnız yürüyerek hiçbir düşmana yol yokken kazar (K73c kararı: yeni uzun taktik yok); açık kumda her zaman yol var. Kazma kuralı bu ölçümde hiç çalışmadı; etkisi yalnız kazanın yürüyüşle ulaşamadığı haritada ya da Game Master/oyuncu kazarken görülür. ⚠ Ölçüm kuralın dengesini göstermiyor.
- **(b)** Başlangıçta herkes derin suda: 64'te batık (irtifa −5 ft), 63'te yüzeyde (batıklık 63'te yok). Kazanma aynı, tur 6,9 → 8,6 (+%25): batık hedefe menzilli/yakın dövüş cezaları ve ateş direnci savaşı uzatıyor, ölü sayısı aynı. Boğulma 0: savaş nefes sınırından (1 + CON dakika = en az 10 tur) önce bitiyor. ⚠ Kimse kendiliğinden dalmaz (YZ dalış kararı yok); başlangıç yerleşimi ölçüm için elle verildi. Her iki sürümde parti %100: karşılaşma hâlâ kolay.
- **(c)** Call Lightning'li druid: 64'te fırtına devralınıyor (Call Lightning 22 dökümün 22'sinde devralma, L9'da 1/1). 63'te 60 ft bulut sınırı vardı. 5. seviyede −7 puan, 9'da −3: 30 tohumda ±9 puan gürültü sınırında; ölü +0,13 (L5). Zaman aşımı iki sürümde de 2.

## Kuyruk K73c: kazma, su altı, havada merkezli alan, Call Lightning, çok altıgen zemini, 3B aura (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 63 ↔ 64, aynı tohumlar (3. seviye standart parti). Sürüm 63 K73c öncesi ağaçla (`wip/k73b` 62773e6, geçici
worktree) birebir aynı: 18 senaryonun hepsinde imza eşit. 64 de 63 ile 18 senaryoda imza eşit: bu senaryolarda kazan
canavar, derin su savaşı, havada merkezli alan (YZ seçmez), fırtınalı harita, çok altıgen bayrağı ve paket/imza aurası yok.

| Senaryo | Tohum | 63 | 64 | Fark |
|---|---:|---:|---:|---:|
| Çöl, Kale, Mağara, Orman | 30 | 77 / 11,4 · 80 / 9,3 · 80 / 8,3 · 63 / 7,3 | aynı (imza eşit) | 0 |
| Kale avlusu (savunma), Kale İç Avlusu, Dış Halka, Kasaba Hanı | 50 | 100 / 6,9 · 100 / 3,3 · 100 / 2,1 · 100 / 3,3 | aynı | 0 |
| Kale Baskını, Ork Kampı | 50 | 42 / 7,6 · 88 / 11,3 | aynı | 0 |
| Buzul — Açık, Kamp, Kayalık, Tapınak | 20 | 85 / 6,8 · 100 / 8,1 · 70 / 6,3 · 60 / 5,9 | aynı | 0 |
| Dağ — Karakol, Kayalık, Köprü, Nöbetçi | 20 | 15 / 8,8 · 80 / 7,8 · 65 / 11,2 · 100 / 6,5 | aynı | 0 |

8 puanı aşan kayma yok. Yeni kurallar ancak kazan canavarlı (ankheg, bulette, ejderhalar…), derin sulu, fırtınalı ya da
çok altıgen bayraklı karşılaşmada devreye girer; ayar "Dungeondex öncesi tam test turu"na.

## Kuyruk K73b: çok turlu tırmanış, 3B bitişiklik, gönüllü düşme, suya düşme (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 62 ↔ 63, aynı tohumlar (3. seviye standart parti). Sürüm 62 K73b öncesi ağaçla (`wip/k73a` 5b26c3c) birebir
aynı: 18 senaryonun hepsinde imza eşit. Parti kazanma %, ortalama tur:

| Senaryo | Tohum | 62 | 63 | Fark |
|---|---:|---:|---:|---:|
| Çöl, Kale, Mağara, Orman | 30 | 77 / 11,4 · 80 / 9,3 · 80 / 8,3 · 63 / 7,3 | aynı (imza eşit) | 0 |
| Kale avlusu (savunma), Kale İç Avlusu, Dış Halka, Kasaba Hanı | 50 | 100 / 6,9 · 100 / 3,3 · 100 / 2,1 · 100 / 3,3 | aynı | 0 |
| Kale Baskını | 50 | 42 / 7,6 | 42 / 7,6 | 0 |
| Ork Kampı | 50 | 88 / 11,1 | 88 / 11,3 | 0 |
| Buzul — Açık, Kamp | 20 | 85 / 6,8 · 100 / 8,1 | aynı | 0 |
| Buzul — Kayalık | 20 | 70 / 7,0 | 70 / 6,3 | 0 |
| Buzul — Tapınak | 20 | 70 / 6,5 | **60** / 5,9 | **−10** ⚠ |
| Dağ — Karakol | 20 | 20 / 8,6 | 15 / 8,8 | −5 |
| Dağ — Kayalık | 20 | 85 / 8,1 | 80 / 7,8 | −5 |
| Dağ — Köprü, Nöbetçi | 20 | 65 / 11,2 · 100 / 6,5 | aynı | 0 |

**Ayrıştırma:**
- Buzul — Tapınak: kaynak Görev 5. Uçan buz mephitleri (Frost Breath, menzilli canavar saldırısı) yerdeki yakın dövüşçülerin erişiminin üstüne (10 ft) yükselip oradan nefes veriyor. Düşman yükselmesi kapalıyken 63 = 62 (imza eşit, %70).
- Dağ — Karakol ve Dağ — Kayalık (−5): katmanlı haritada 3B bitişiklik (Görev 2). Basamak üstündeki/altındaki düşman artık "yanında" sayılmıyor: menzilli saldırı dezavantajı, Sneak Attack dostu, itme. Parti silah/hedef seçimi değişiyor. Düşman yükselmesi kapalıyken de aynı.
- Buzul — Kayalık: sonuç aynı, tur 7,0 → 6,3 (yükselme ve bitişiklik birlikte).
- İlk denemede Kale −17 idi: düşmanlar yürünür yol varken sura çok turlu tırmanıyordu. Yürüme getirisi koşuluyla (`perchMulti`) giderildi; 63 = 62.
- Ayar "Dungeondex öncesi tam test turu"na.

## Kuyruk K73a: YZ dikey taktiği (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 61 ↔ 62, aynı tohumlar (3. seviye standart parti). Sürüm 61 eski kodla birebir aynı (imza karşılaştırması).
62'de yalnız YZ kararı değişti (yol mesafeli yaklaşma iki tarafta, menzillide K8 yüksek zemin tercihi, sur/kat; parti hava
düzeyi standart partide etkisiz). Parti kazanma %, ortalama tur:

| Senaryo | Tohum | 61 | 62 | Fark |
|---|---:|---:|---:|---:|
| Çöl | 30 | 80 / 11,2 | 77 / 11,4 | −3 |
| Kale | 30 | 80 / 9,3 | 80 / 9,3 | 0 |
| Mağara | 30 | 63 / 8,3 | **80** / 8,3 | **+17** ⚠ |
| Orman | 30 | 73 / 6,6 | **63** / 7,3 | **−10** ⚠ |
| Kale avlusu (savunma) | 50 | 100 / 8,0 | 100 / 6,9 | 0 |
| Kale Baskını | 50 | 42 / 7,6 | 42 / 7,6 | 0 |
| Ork Kampı | 50 | 90 / 11,6 | 88 / 11,1 | −2 |
| Kale İç Avlusu, Dış Halka, Kasaba Hanı | 50 | 100 / 3,3 · 2,1 · 3,3 | aynı | 0 |
| Buzul — Açık | 20 | 80 / 7,3 | 85 / 6,8 | +5 |
| Buzul — Kamp | 20 | 100 / 8,3 | 100 / 8,1 | 0 |
| Buzul — Kayalık | 20 | 70 / 6,3 | 70 / 7,0 | 0 |
| Buzul — Tapınak | 20 | 75 / 6,5 | 70 / 6,5 | −5 |
| Dağ — Karakol | 20 | 40 / 9,3 | **20** / 8,6 | **−20** ⚠ |
| Dağ — Kayalık | 20 | 90 / 7,3 | 85 / 8,1 | −5 |
| Dağ — Köprü | 20 | 65 / 11,2 | 65 / 11,2 | 0 |
| Dağ — Nöbetçi | 20 | 100 / 6,3 | 100 / 6,5 | 0 |

**Ayrıştırma (62'de bileşen tek tek kapatılarak):**

| Senaryo | Hepsi açık | Yaklaşma kapalı | Yalnız düşmanda kapalı | Yalnız partide kapalı | Yüksek zemin kapalı |
|---|---:|---:|---:|---:|---:|
| Dağ — Karakol (20) | 20 | 40 | 40 | 20 | 35 |
| Orman (30 / 20) | 63 | 73 | 70 | 65 | 63 |
| Mağara (30 / 20) | 80 | 63 | 70 | 85 | 80 |

- Kaymaların kaynağı yol mesafeli yaklaşma. Karakol'da düşman YZ'si artık engel arkasından dolanıp partiye ulaşıyor.
- Kilitlenme (Buzul — Kamp tohum 1, K26 kuralları açık): 61'de 21 turda zaman aşımı, 62'de 9. turda parti zaferi.
- Ayar "Dungeondex öncesi tam test turu"na.

## Kuyruk U1a: uçuş ilkeli kademeleri, süzülme (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 60 ↔ 61, aynı tohumlar. Standart partide ve senaryo düşmanlarında `ucus` ilkeli ve Celestial yok: yeni kademe
yolları çalışmaz, denge değişmez.

- **Regresyon:** Çöl, Kale, Mağara, Orman (3. seviye, standart parti, 30 tohum) birebir aynı.
- **Duvarlı 6 harita** (50 tohum): kazanç, tur, tırmanma ve düşme aynı (Kale avlusu %100 / 8,0; Kale Baskını %42 / 7,6; Ork
  Kampı %90 / 11,6; Kale İç Avlusu %100 / 3,3; Dış Halka %100 / 2,1; Kasaba Hanı %100 / 3,3).
- **Katmanlı 8 harita** (20 tohum): 8'i de aynı (Buzul Açık %80, Kamp %100, Kayalık %70, Tapınak %75; Dağ Karakol %40,
  Kayalık %90, Köprü %65, Nöbetçi %100).

## Kuyruk K72: tavan bölgeleri, sur üstü, çok katlı bina (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 59 ↔ 60, aynı tohumlar.

- **Regresyon:** Çöl, Kale, Mağara, Orman (3. seviye, standart parti, 30 tohum) birebir aynı.
- **Duvarlı 6 harita** (50 tohum): kazanç ve tur aynı.
  - Kale avlusu ve Kale Baskını'nda yeni oda tavanı ve sur üstü var; YZ sura çıkma taktiği kullanmıyor (K73).
- **Katmanlı 8 harita** (20 tohum): 8'i de aynı. Buzul — Kamp %100, Dağ — Karakol %40 (K71d değerleri).
- Denge değişmedi. Gerçek katlı harita yok (fikstür ve taslak).

## Kuyruk K71d: katman + irtifa, K8, K9, tepedeki okçu (2026-11-09; ölçüm, denge ayarı yok)

Kural sürümü 58 ↔ 59, aynı tohumlar.

**Regresyon (katmansız haritalar):**
- 3. seviye standart parti: Çöl, Kale, Mağara, Orman, 30 tohum, birebir aynı.
- Duvarlı 6 harita, 50 tohum (Kale avlusu, Kale Baskını, Ork Kampı, Kale İç Avlusu, Dış Halka, Kasaba Hanı): kazanç ve tur aynı.

**Katmanlı 8 harita** (3. seviye, 20 tohum, varsayılan Game Master anahtarları; parti kazanma %, ortalama tur):

| Senaryo | 58 | 59 | Fark |
|---|---:|---:|---:|
| Buzul — Açık | 80 / 7,2 | 80 / 7,3 | 0 |
| Buzul — Kamp | 55 / 8,3 | **100** / 8,3 | **+45** ⚠ |
| Buzul — Kayalık | 75 / 6,3 | 70 / 6,3 | −5 |
| Buzul — Tapınak | 75 / 6,5 | 75 / 6,5 | 0 |
| Dağ — Karakol | 25 / 9,8 | **40** / 9,3 | **+15** ⚠ |
| Dağ — Kayalık | 95 / 8,3 | 90 / 7,3 | −5 |
| Dağ — Köprü | 65 / 11,2 | 65 / 11,2 | 0 |
| Dağ — Nöbetçi | 100 / 6,3 | 100 / 6,3 | 0 |

**Ayrıştırma (Dağ Karakolu, 10 tohum, 59'da tek tek kapatılarak):**
- Hepsi açık 4/10. K9 kapalı 5/10. K10 (geometrik görüş) kapalı 2/10. K8 ve tırmanma kapalı 4/10. Hepsi kapalı 0/10 = 58.
- Farkı en çok geometrik görüş (tepedeki düşmanın ölü bölgesi), sonra K9 (basamak boyunca yakın dövüş yok) veriyor.

**K26 duman testi:** kurallar açıkken Buzul — Kamp tohum 1, 59'da 20 turda bitmiyor (zaman aşımı; çökme yok).

**Sonuç:** Buzul — Kamp ve Dağ — Karakol düşman listesi ayarı "Dungeondex öncesi tam test turu"na bırakıldı (öneri: Buzul — Kamp'ta düşman gücü artırılmalı).

## Kuyruk Y1: YZ kuyruğu — hızlı regresyon ve Earthquake ölçümü (2026-11-08)

Hızlı regresyon (seviye 5, 50 tohum, YZ değişmeden önce / sonra, kural sürümü 55): **birebir aynı** (fark 0 puan).

| Senaryo | Standart önce | Standart sonra | Büyücü önce | Büyücü sonra |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 92% | 92% | 100% | 100% |
| Kale — Gündüz | 60% | 60% | 100% | 100% |
| Mağara — karanlık | 96% | 96% | 100% | 100% |
| Orman | 54% | 54% | 100% | 100% |
| Dungeon — Koridor | 100% | 100% | 100% | 100% |
| Derinlikler — Maden Ocağı | 90% | 90% | 100% | 100% |

Sim partilerinde Charm Person, Heightened Spell, Dancing Lights ya da düşman duvarı yok; yeni YZ yolları simde tetiklenmiyor.

Earthquake (denge kararı, yalnız ölçüm; 50 tohum; standart parti, rahibe Earthquake verildi; parti kazanma %):

| Senaryo | Kati (bugün) | Gevşek (`yz.deprem`) | Zorla (ilk tur) | Zorla − kati |
|---|---:|---:|---:|---:|
| Çöl, 15 | 56 | 56 | 40 | −16 |
| Kale, 15 | 54 | 54 | 64 | +10 |
| Kale, 20 | 86 | 86 | 78 | −8 |
| Mağara, 15 | 68 | 68 | 70 | +2 |
| Mağara, 20 | 14 | 14 | 14 | 0 |
| Orman, 15 | 98 | 98 | 98 | 0 |
| Ortalama | 62,7 | 62,7 | 60,7 | −2,0 |

Gevşek kuralda döküm 0: değerlendirici kendi tarafının Prone/yarık riskini cezalandırıyor. Zorla kolunda savaş ortalama %13 uzun. Karar kullanıcıda; ayar yapılmadı.

## Kuyruk K65a: Fire Storm serbest şekil (2026-11-08; ölçüm yok, yalnız not)

Kural sürümü 49. Fire Storm'un alanı SRD'ye uydu: tek 25 ft küre (yarıçap 5 altıgen, ≈91 altıgen) yerine en çok 40 altıgenlik serbest bitişik alan (10 küp × 4). Kapsanan alan yaklaşık yarıya iner; büyü dağınık gruplarda zayıflar, dostları dışarıda bırakarak şekillendirilebildiği için kalabalık ve karışık savaşta güçlenir. Denge ayarı yapılmadı (SRD uyumu); 13+ seviye büyücü partilerinin ölçümü "Dungeondex öncesi tam test turu"na kalır.

## Kuyruk K60: alt sınıf ince ayarı, yalnız sayılar (2026-11-07)

Kural sürümü 42 (değişmedi). Yöntem: alt sınıf başına bir seferde tek sayı; yalnız etkilenen seviyeler × Çöl/Orman/Mağara × 100 tohum (`npx vite-node src/sim/k59Denge.ts -- 100 --seviye … --sinif … --alt ozel`); SRD karşılığı K59 ölçümü (değişmedi). İki ölçümün farkında gürültü ≈ ±4: < 4 puanlık değişim iyileşme sayılmadı. Hedef ±8.

| Alt sınıf | Sv | K59 fark | Deneme 1 | Deneme 2 | Deneme 3 | Son fark | Durum |
|---|---:|---:|---|---|---|---:|---|
| İmparator | 15 | +27 | Yüce Taht dost etkisi 10 → 2 tur: +26 (etkisiz, geri) | Yüce Taht kendi direnci/geçici canı 10 → 2 tur: +11 | kendi süresi 2 → 1 tur: +9 | **+9** | sınırda (±8 dışı 1 puan) |
| İmparator | 20 | +17 | — | (2. deneme) +7 | (3. deneme) **+5** | **+5** | ✓ |
| İmparator | 11 | −9 | dokunulmadı (15+ özellikleri) | | | −9 | değişmedi |
| Hızır | 3 | +10 | Tam Zamanında 30 → 15 ft: +7 | | | **+7** | ✓ (değişim < 4: gürültü sınırında) |
| Hızır | 11 | +6 | (aynı) +5 | | | **+5** | ✓ |
| Hızır | 20 | +17 | (aynı) Çöl %94 → %93 (etkisiz) | Yetişen Yol süresi 10 → 3 tur: +10 | 3 → 1 tur: **+6** | **+6** | ✓ |
| Yaşlı Bilge | 11 | −21 | Fırlat 3d6 → 6d6: −19 (etkisiz, geri) | Zihin Gücü İt/Çek/Kaydır bedeli 1 → 2 odak: −17 (< 4, geri) | Fırlat bedeli 2 → 3 odak: **−12** | **−12** | yakınsamadı (3 deneme) |
| Yaşlı Bilge | 15 | −20 | (6d6) −18 | (bedel 2) −18 | (Fırlat 3) −18 | **−18** | yakınsamadı |
| Yaşlı Bilge | 20 | −12 | — | (bedel 2) −14 | (Fırlat 3) −11 | **−11** | yakınsamadı |
| Harita Öğretisi | 11 | −19 | Mevzi kurtulma +1 → +3: −18 (etkisiz, geri; 3. sv +1 → +3 bozulmadı) | — | — | **−19** | yakınsamadı |
| Harita Öğretisi | 15 | −22 | (Mevzi +3) −20 (etkisiz) | Kuşbakışı Yerleştir turda 2 → 4: −22 (etkisiz, geri) | — | **−22** | yakınsamadı |

Son değerler (senaryo Çöl / Orman / Mağara): İmparator 15: 55/84/28 = %56 (Şampiyon %47); 20: 75/64/10 = %50 (%45). Hızır 3: 52/17/43 = %37 (Bağlılık %30); 11: 67/65/0 = %44 (%39); 20: 75/0/9 = %28 (%22). Yaşlı Bilge 11: 80/68/0 = %49 (Açık El %61); 15: 37/73/1 = %37 (%55); 20: 69/0/23 = %31 (%42). Harita 11: K59 değeri %64 (Evokasyon %83); 15: %32 (%54).

Gerekçeler:
- **Yaşlı Bilge:** kullanım dökümü (11–15. sv, 16 savaş): savaş başına ~7 imza eylemi; eylem en çok "Zihin Gücü: Fırlat"a (eylem + 2 odak) gidiyor, Flurry az. Fırlat'ın bedelini artırmak 11'de eylemi saldırıya bıraktırdı (+9); 15/20'de Açık El'in 15+ gücü (Quivering Palm vb.) karşısında sayısal kol yetmiyor. Kalan fark YZ seçimine bağlı (Zihin Gücü kiplerinin değeri); bu kuyrukta YZ değişmedi.
- **Harita Öğretisi:** döküm: neredeyse yalnız büyü; 10+ imza eylemleri (Çizili Duvar 0 kullanım, Kuşbakışı seyrek) YZ'de seçilmiyor, bu yüzden onların sayıları sonucu oynatmıyor. 3. denemeye geçilmedi: kalan kolların hiçbiri kullanılan bir eylemde değil. Fark yapısal (Evokasyon'un hasar ekleri) + YZ.
- **Ölümsüz Taht** (İmparator 15) yarıçapı ve süresi kodda sabit (veri okunmuyor): sayısal kol olarak kullanılamadı.

Birleştirme öncesi duman (son verilerle, tam açık): 3 ve 7. sv 1.290, 11. sv 730, 15. sv 720, 20. sv 730 savaş; 14 geçersiz Multiattack + 1 havuz tutarsızlığı bulundu, ikisi düzeltildi (DECISIONS.md K60); düzeltme sonrası hatalı haritalarda 350 savaş 0 hata. Çökme/NaN/döngü/replay farkı 0.

## Kuyruk K59: tam açık duman testi, YZ düzeltmeleri ve denge turu (2026-11-07)

Kural sürümü 42 (değişmedi). Duman testi sonuçları DECISIONS.md (K59). Ölçümler YZ düzeltmelerinden (önizleme zar yüzdelikleri, etki içeriğine göre değer, Multiattack planı denetimi, Dunganga yaklaşması) sonra.

### Senaryo düşman listeleri (3. seviye, standart parti, 100 tohum)

`npm run sim -- 100 col orman magara dungeon --seviye 3`. Yalnız `data/sim-senaryolar.json` `enemies.3` değişti (canavar verisi değil).

| Senaryo | Önce (K59 YZ) | 1. ayar | 2. ayar | Son | Son liste |
|---|---:|---:|---:|---:|---|
| Çöl — Gündüz | 92% | 58% | **75%** | 75% | death-dog 3, gnoll-warrior 4, giant-hyena 2, scout 1 (+1 death-dog) |
| Orman | 96% | 60% | **71%** | 71% | owlbear 2, dire-wolf 3, giant-spider 1, wolf 2 (+1 owlbear, −1 wolf) |
| Mağara — karanlık | 91% | 84%¹ | **73%** | 73% | ghoul 1, giant-spider 2, ettercap 1, bugbear-warrior 2, ogre 2 (darkmantle ve bir ghoul yerine 2 ogre) |
| Dungeon — Koridor | 100% | 93% | 59% | **70%** | wight 1, ghoul 2, ghast 4, skeleton 3 (+1 wight, +1 ghast) |

¹ İlk deneme (10 düşman) haritanın düşman bölgesine sığmadı; sayı 8'de tutuldu.

### Zorluk (1. seviye standart parti, 100 tohum × Kale/Orman/Çöl/Mağara = 400 savaş; `npx vite-node src/sim/k59Zorluk.ts -- 100 --ayar … --seviye 1`)

| Ayar | Kale | Orman | Çöl | Mağara | Toplam | Fark (Normal'e göre, parti kazanma) |
|---|---:|---:|---:|---:|---:|---:|
| Normal | 70 | 82 | 65 | 74 | 72.8% | — |
| Parti Usta (K58 kodu + K59 yer seçimi) | 68 | 80 | 78 | 74 | 75.0% | +2.2 |
| Parti Usta (son: + temasız yer değiştirme) | 79 | 82 | 72 | 79 | **78.0%** | **+5.2** ✓ |
| Düşman Usta (son) | 70 | 73 | 71 | 66 | **70.0%** | **−2.8** (hedef −3) |
| Düşman Usta + temasız yer değiştirme | 76 | 73 | 71 | 81 | 75.3% | +2.5 (zayıflattı; kaldırıldı) |
| Düşman Usta, odak/kesin ×2 | 73 | 75 | 71 | 66 | 71.3% | −1.5 |
| Düşman Usta, 8 yer adayı + düşük yer maliyeti | 71 | 73 | 69 | 69 | 70.5% | −2.3 |

K58 ölçümü (30 tohum, 1. seviye): Normal %68, Düşman Usta %68. Parti tarafında hedef (Usta ≥ Normal + 3) tutuyor; düşman tarafında −2,8 puanla eşiğin hemen altında (400 savaşta standart hata ≈ 3 puan). "Deneysel" etiketi kalır, açıklaması ölçüme göre güncellendi.

### İmza alt sınıf kullanımı (7. seviye, k18 partisi, Çöl/Kale/Mağara/Orman × 5 tohum = 20 savaş; `npx vite-node src/sim/k59ImzaKullanim.ts -- 5`)

Sayım: eylem (`use_feature imza:`), tepki (`reaction_used imza-…`), pasif tetik (savaş sırasında imza karakterine bağlı imza izli olay, komut başına tekil), hazır imza büyüsü (alt sınıf `alwaysPrepared`; kullanıcı kararıyla toplamda). "Önce" = K58 YZ'si, K58 sayımı yalnız eylemi sayıyordu.

| Alt sınıf | K58 sayımı (eylem/savaş) | Önce: eylem / tepki / pasif / hazır büyü | Önce toplam / savaş | Sonra: eylem / tepki / pasif / hazır büyü | Sonra toplam / savaş | ≥ 1 |
|---|---:|---|---:|---|---:|---|
| İmparator | 3.05 | 61 / 0 / 57 / 0 | 5.90 | 54 / 0 / 42 / 0 | 4.80 | ✓ |
| İnfazcı | 2.90 | 58 / 0 / 28 / 0 | 4.30 | 56 / 0 / 27 / 0 | 4.15 | ✓ |
| Çiftçi | 1.10 | 22 / 0 / 0 / – | 1.10 | 20 / 0 / 0 / 0 | 1.00 | ✓ |
| Dunganga | 0.55 | 14 / 0 / 0 / 11 | 1.25 | 14 / 0 / 0 / 10 | 1.20 | ✓ (hazır büyüyle) |
| Astrolog | 2.35 | 47 / 19 / 18 / – | 4.20 | 42 / 18 / 16 / 1 | 3.85 | ✓ |
| Birlik Manastırı | 2.20 | 44 / 0 / 2 / – | 2.30 | 45 / 0 / 2 / 0 | 2.35 | ✓ |
| Geride Kalanın Yolu | 0.00 | 0 / 29 / 193 / – | 11.10 | 0 / 31 / 199 / 0 | 11.50 | ✓ |
| Şair Koleji | 3.80 | 76 / 0 / 0 / – | 3.80 | 77 / 0 / 0 / 0 | 3.85 | ✓ |
| Yaşlı Bilge Disiplini | 3.20 | 64 / 18 / 0 / – | 4.10 | 66 / 18 / 0 / 0 | 4.20 | ✓ |
| Hızır Yemini | 0.00 | 0 / 40 / 64 / – | 5.20 | 0 / 39 / 54 / 50 | 7.15 | ✓ |
| Harita Öğretisi | 1.10 | 22 / 0 / 20 / – | 2.10 | 20 / 0 / 20 / 0 | 2.00 | ✓ |

"Önce" satırlarında hazır büyü sütunu yalnız Dunganga için ölçüldü (sütun sonradan eklendi; "–"). Dunganga'ya yakın menzilli imza eylemi için yaklaşma (veride `yzYaklas`) eklendi; ölçülebilir fark yok (eylem 14 → 14). Hedef (≥ 1 imza etkisi / savaş) 11 alt sınıfın hepsinde tutuyor; Dunganga yalnız hazır imza büyüleri sayılınca (kullanıcı kararı).

### Alt sınıf denge ızgarası (tam: 3/7/11/15/20, 2026-11-07)

`npx vite-node src/sim/k59Denge.ts -- 100 --kap` (k18-<sınıf> partisi: sınıf + Bor/Tavi/Sela; SRD alt sınıfı ↔ imza alt sınıfı ya da Karadul (Toprak Çemberi), ev kuralı açık; Çöl/Orman/Mağara × 100 tohum = alt sınıf × seviye başına 300 savaş; 360 birim; tablo `node scripts/k59-denge-tablo.mjs <klasör>`). Ölçüt: SRD karşılığına göre ±5 puan. Hızır satırları Tam Zamanında 30 ft ayarından sonra (3. ve 7. sv yeniden ölçüldü). İki 300 savaşlık oranın farkında standart hata ≈ 4 puan.
Notlar: (1) Partinin 4 üyesinden yalnız biri değişir; fark seyreltik. (2) Taban etkisi: 7. seviyede çoğu sınıf, 20. seviyede bazıları Orman/Mağara'da %0 kazanıyor; o sınıflarda fark yalnız kalan senaryodan okunur. (3) Önceki kısmi tablodaki birkaç taban değeri yinelenen satırlarla fazla sayılmıştı (ör. Bağlılık 3. sv %34 → doğrusu %30); tekilleştirme sonra eklendi.

| Sınıf | Alt sınıf | SRD karşılığı | Sv | Senaryolar (Çöl/Orman/Mağara) | Kazanma | SRD | Fark | Durum |
|---|---|---|---:|---|---:|---:|---:|---|
| barbarian | Çılgın Savaşçı Yolu | — | 3 | 31 / 31 / 49 | 37% | 37% | — | SRD (taban) |
| barbarian | Geride Kalanın Yolu | Çılgın Savaşçı Yolu | 3 | 34 / 20 / 48 | 34% | 37% | -3 | aralıkta |
| barbarian | Çılgın Savaşçı Yolu | — | 7 | 11 / 0 / 0 | 4% | 4% | — | SRD (taban) |
| barbarian | Geride Kalanın Yolu | Çılgın Savaşçı Yolu | 7 | 11 / 0 / 0 | 4% | 4% | 0 | aralıkta |
| barbarian | Çılgın Savaşçı Yolu | — | 11 | 92 / 76 / 0 | 56% | 56% | — | SRD (taban) |
| barbarian | Geride Kalanın Yolu | Çılgın Savaşçı Yolu | 11 | 91 / 73 / 0 | 55% | 56% | -1 | aralıkta |
| barbarian | Geride Kalanın Yolu | Çılgın Savaşçı Yolu | 15 | 63 / 86 / 12 | 54% | 45% | +8 | güçlü (aralık dışı) |
| barbarian | Çılgın Savaşçı Yolu | — | 15 | 60 / 74 / 2 | 45% | 45% | — | SRD (taban) |
| barbarian | Geride Kalanın Yolu | Çılgın Savaşçı Yolu | 20 | 96 / 0 / 7 | 34% | 33% | +2 | aralıkta |
| barbarian | Çılgın Savaşçı Yolu | — | 20 | 90 / 0 / 8 | 33% | 33% | — | SRD (taban) |
| bard | Bilgi Koleji | — | 3 | 52 / 60 / 67 | 60% | 60% | — | SRD (taban) |
| bard | Şair Koleji | Bilgi Koleji | 3 | 48 / 46 / 51 | 48% | 60% | -11 | zayıf (aralık dışı) |
| bard | Bilgi Koleji | — | 7 | 35 / 0 / 0 | 12% | 12% | — | SRD (taban) |
| bard | Şair Koleji | Bilgi Koleji | 7 | 36 / 0 / 0 | 12% | 12% | +0 | aralıkta |
| bard | Şair Koleji | Bilgi Koleji | 11 | 64 / 79 / 0 | 48% | 47% | +0 | aralıkta |
| bard | Bilgi Koleji | — | 11 | 62 / 80 / 0 | 47% | 47% | — | SRD (taban) |
| bard | Bilgi Koleji | — | 15 | 21 / 71 / 9 | 34% | 34% | — | SRD (taban) |
| bard | Şair Koleji | Bilgi Koleji | 15 | 47 / 70 / 7 | 41% | 34% | +8 | güçlü (aralık dışı) |
| bard | Bilgi Koleji | — | 20 | 68 / 0 / 6 | 25% | 25% | — | SRD (taban) |
| bard | Şair Koleji | Bilgi Koleji | 20 | 75 / 0 / 13 | 29% | 25% | +5 | aralıkta |
| cleric | Yaşam Etki Alanı | — | 3 | 57 / 68 / 79 | 68% | 68% | — | SRD (taban) |
| cleric | Birlik Manastırı | Yaşam Etki Alanı | 3 | 62 / 73 / 79 | 71% | 68% | +3 | aralıkta |
| cleric | Yaşam Etki Alanı | — | 7 | 23 / 27 / 71 | 40% | 40% | — | SRD (taban) |
| cleric | Birlik Manastırı | Yaşam Etki Alanı | 7 | 4 / 17 / 64 | 28% | 40% | -12 | zayıf (aralık dışı) |
| cleric | Birlik Manastırı | Yaşam Etki Alanı | 11 | 6 / 15 / 27 | 16% | 31% | -15 | zayıf (aralık dışı) |
| cleric | Yaşam Etki Alanı | — | 11 | 11 / 28 / 55 | 31% | 31% | — | SRD (taban) |
| cleric | Yaşam Etki Alanı | — | 15 | 0 / 34 / 1 | 12% | 12% | — | SRD (taban) |
| cleric | Birlik Manastırı | Yaşam Etki Alanı | 15 | 0 / 29 / 0 | 10% | 12% | -2 | aralıkta |
| cleric | Yaşam Etki Alanı | — | 20 | 20 / 10 / 0 | 10% | 10% | — | SRD (taban) |
| cleric | Birlik Manastırı | Yaşam Etki Alanı | 20 | 5 / 5 / 2 | 4% | 10% | -6 | zayıf (aralık dışı) |
| druid | Toprak Çemberi | — | 3 | 48 / 34 / 68 | 50% | 50% | — | SRD (taban) |
| druid | Karadul Çemberi | Toprak Çemberi | 3 | 53 / 41 / 63 | 52% | 50% | +2 | aralıkta |
| druid | Toprak Çemberi | — | 7 | 42 / 30 / 53 | 42% | 42% | — | SRD (taban) |
| druid | Karadul Çemberi | Toprak Çemberi | 7 | 44 / 30 / 42 | 39% | 42% | -3 | aralıkta |
| druid | Karadul Çemberi | Toprak Çemberi | 11 | 64 / 77 / 39 | 60% | 63% | -3 | aralıkta |
| druid | Toprak Çemberi | — | 11 | 72 / 71 / 46 | 63% | 63% | — | SRD (taban) |
| druid | Karadul Çemberi | Toprak Çemberi | 15 | 38 / 85 / 5 | 43% | 41% | +1 | aralıkta |
| druid | Toprak Çemberi | — | 15 | 36 / 80 / 8 | 41% | 41% | — | SRD (taban) |
| druid | Karadul Çemberi | Toprak Çemberi | 20 | 51 / 38 / 3 | 31% | 38% | -7 | zayıf (aralık dışı) |
| druid | Toprak Çemberi | — | 20 | 71 / 37 / 5 | 38% | 38% | — | SRD (taban) |
| fighter | Şampiyon | — | 3 | 25 / 12 / 22 | 20% | 20% | — | SRD (taban) |
| fighter | İmparator | Şampiyon | 3 | 18 / 14 / 24 | 19% | 20% | -1 | aralıkta |
| fighter | Şampiyon | — | 7 | 57 / 48 / 85 | 63% | 63% | — | SRD (taban) |
| fighter | İmparator | Şampiyon | 7 | 50 / 47 / 94 | 64% | 63% | +0 | aralıkta |
| fighter | İmparator | Şampiyon | 11 | 73 / 68 / 83 | 75% | 84% | -9 | zayıf (aralık dışı) |
| fighter | Şampiyon | — | 11 | 89 / 81 / 81 | 84% | 84% | — | SRD (taban) |
| fighter | Şampiyon | — | 15 | 35 / 83 / 23 | 47% | 47% | — | SRD (taban) |
| fighter | İmparator | Şampiyon | 15 | 80 / 92 / 50 | 74% | 47% | +27 | güçlü (aralık dışı) |
| fighter | Şampiyon | — | 20 | 70 / 62 / 3 | 45% | 45% | — | SRD (taban) |
| fighter | İmparator | Şampiyon | 20 | 85 / 89 / 11 | 62% | 45% | +17 | güçlü (aralık dışı) |
| monk | Açık El Savaşçısı | — | 3 | 37 / 15 / 52 | 35% | 35% | — | SRD (taban) |
| monk | Yaşlı Bilge Disiplini | Açık El Savaşçısı | 3 | 22 / 14 / 52 | 29% | 35% | -5 | zayıf (aralık dışı) |
| monk | Açık El Savaşçısı | — | 7 | 37 / 0 / 0 | 12% | 12% | — | SRD (taban) |
| monk | Yaşlı Bilge Disiplini | Açık El Savaşçısı | 7 | 22 / 0 / 0 | 7% | 12% | -5 | zayıf (aralık dışı) |
| monk | Yaşlı Bilge Disiplini | Açık El Savaşçısı | 11 | 59 / 62 / 0 | 40% | 61% | -21 | zayıf (aralık dışı) |
| monk | Açık El Savaşçısı | — | 11 | 93 / 91 / 0 | 61% | 61% | — | SRD (taban) |
| monk | Açık El Savaşçısı | — | 15 | 78 / 84 / 4 | 55% | 55% | — | SRD (taban) |
| monk | Yaşlı Bilge Disiplini | Açık El Savaşçısı | 15 | 41 / 64 / 1 | 35% | 55% | -20 | zayıf (aralık dışı) |
| monk | Yaşlı Bilge Disiplini | Açık El Savaşçısı | 20 | 63 / 0 / 26 | 30% | 42% | -12 | zayıf (aralık dışı) |
| monk | Açık El Savaşçısı | — | 20 | 86 / 0 / 39 | 42% | 42% | — | SRD (taban) |
| paladin | Bağlılık Yemini | — | 3 | 39 / 10 / 40 | 30% | 30% | — | SRD (taban) |
| paladin | Hızır Yemini | Bağlılık Yemini | 3 | 50 / 18 / 50 | 39% | 30% | +10 | güçlü (aralık dışı) |
| paladin | Bağlılık Yemini | — | 7 | 18 / 0 / 6 | 8% | 8% | — | SRD (taban) |
| paladin | Hızır Yemini | Bağlılık Yemini | 7 | 16 / 2 / 5 | 8% | 8% | -0 | aralıkta |
| paladin | Bağlılık Yemini | — | 11 | 60 / 58 / 0 | 39% | 39% | — | SRD (taban) |
| paladin | Hızır Yemini | Bağlılık Yemini | 11 | 67 / 65 / 3 | 45% | 39% | +6 | güçlü (aralık dışı) |
| paladin | Bağlılık Yemini | — | 15 | 25 / 80 / 8 | 38% | 38% | — | SRD (taban) |
| paladin | Hızır Yemini | Bağlılık Yemini | 15 | 32 / 77 / 7 | 39% | 38% | +1 | aralıkta |
| paladin | Bağlılık Yemini | — | 20 | 57 / 0 / 8 | 22% | 22% | — | SRD (taban) |
| paladin | Hızır Yemini | Bağlılık Yemini | 20 | 94 / 0 / 21 | 38% | 22% | +17 | güçlü (aralık dışı) |
| ranger | Avcı | — | 3 | 27 / 17 / 33 | 26% | 26% | — | SRD (taban) |
| ranger | Çiftçi | Avcı | 3 | 21 / 19 / 35 | 25% | 26% | -1 | aralıkta |
| ranger | Çiftçi | Avcı | 7 | 23 / 0 / 0 | 8% | 6% | +1 | aralıkta |
| ranger | Avcı | — | 7 | 19 / 0 / 0 | 6% | 6% | — | SRD (taban) |
| ranger | Avcı | — | 11 | 71 / 67 / 0 | 46% | 46% | — | SRD (taban) |
| ranger | Çiftçi | Avcı | 11 | 67 / 68 / 0 | 45% | 46% | -1 | aralıkta |
| ranger | Avcı | — | 15 | 48 / 71 / 4 | 41% | 41% | — | SRD (taban) |
| ranger | Çiftçi | Avcı | 15 | 45 / 81 / 0 | 42% | 41% | +1 | aralıkta |
| ranger | Avcı | — | 20 | 70 / 0 / 1 | 24% | 24% | — | SRD (taban) |
| ranger | Çiftçi | Avcı | 20 | 68 / 0 / 4 | 24% | 24% | +0 | aralıkta |
| rogue | Hırsız | — | 3 | 22 / 12 / 33 | 22% | 22% | — | SRD (taban) |
| rogue | İnfazcı | Hırsız | 3 | 11 / 23 / 27 | 20% | 22% | -2 | aralıkta |
| rogue | Hırsız | — | 7 | 65 / 41 / 92 | 66% | 66% | — | SRD (taban) |
| rogue | İnfazcı | Hırsız | 7 | 64 / 41 / 87 | 64% | 66% | -2 | aralıkta |
| rogue | Hırsız | — | 11 | 86 / 79 / 89 | 85% | 85% | — | SRD (taban) |
| rogue | İnfazcı | Hırsız | 11 | 89 / 81 / 83 | 84% | 85% | -0 | aralıkta |
| rogue | Hırsız | — | 15 | 44 / 83 / 23 | 50% | 50% | — | SRD (taban) |
| rogue | İnfazcı | Hırsız | 15 | 45 / 84 / 31 | 53% | 50% | +3 | aralıkta |
| rogue | Hırsız | — | 20 | 65 / 51 / 2 | 39% | 39% | — | SRD (taban) |
| rogue | İnfazcı | Hırsız | 20 | 76 / 71 / 10 | 52% | 39% | +13 | güçlü (aralık dışı) |
| sorcerer | Ejderha Büyücülüğü | — | 3 | 37 / 18 / 41 | 32% | 32% | — | SRD (taban) |
| sorcerer | Dunganga | Ejderha Büyücülüğü | 3 | 24 / 19 / 29 | 24% | 32% | -8 | zayıf (aralık dışı) |
| sorcerer | Ejderha Büyücülüğü | — | 7 | 83 / 74 / 94 | 84% | 84% | — | SRD (taban) |
| sorcerer | Dunganga | Ejderha Büyücülüğü | 7 | 66 / 55 / 81 | 67% | 84% | -16 | zayıf (aralık dışı) |
| sorcerer | Ejderha Büyücülüğü | — | 11 | 79 / 97 / 87 | 88% | 88% | — | SRD (taban) |
| sorcerer | Dunganga | Ejderha Büyücülüğü | 11 | 73 / 80 / 70 | 74% | 88% | -13 | zayıf (aralık dışı) |
| sorcerer | Ejderha Büyücülüğü | — | 15 | 35 / 91 / 31 | 52% | 52% | — | SRD (taban) |
| sorcerer | Dunganga | Ejderha Büyücülüğü | 15 | 34 / 81 / 16 | 44% | 52% | -9 | zayıf (aralık dışı) |
| sorcerer | Ejderha Büyücülüğü | — | 20 | 64 / 75 / 6 | 48% | 48% | — | SRD (taban) |
| sorcerer | Dunganga | Ejderha Büyücülüğü | 20 | 65 / 54 / 2 | 40% | 48% | -8 | zayıf (aralık dışı) |
| warlock | İblis Hamisi | — | 3 | 52 / 16 / 43 | 37% | 37% | — | SRD (taban) |
| warlock | Astrolog | İblis Hamisi | 3 | 48 / 15 / 35 | 33% | 37% | -4 | aralıkta |
| warlock | İblis Hamisi | — | 7 | 42 / 9 / 21 | 24% | 24% | — | SRD (taban) |
| warlock | Astrolog | İblis Hamisi | 7 | 34 / 9 / 16 | 20% | 24% | -4 | aralıkta |
| warlock | İblis Hamisi | — | 11 | 88 / 65 / 54 | 69% | 69% | — | SRD (taban) |
| warlock | Astrolog | İblis Hamisi | 11 | 78 / 73 / 50 | 67% | 69% | -2 | aralıkta |
| warlock | İblis Hamisi | — | 15 | 49 / 84 / 12 | 48% | 48% | — | SRD (taban) |
| warlock | Astrolog | İblis Hamisi | 15 | 52 / 90 / 12 | 51% | 48% | +3 | aralıkta |
| warlock | Astrolog | İblis Hamisi | 20 | 84 / 52 / 42 | 59% | 56% | +3 | aralıkta |
| warlock | İblis Hamisi | — | 20 | 69 / 51 / 48 | 56% | 56% | — | SRD (taban) |
| wizard | Evokasyon Ustası | — | 3 | 16 / 13 / 23 | 17% | 17% | — | SRD (taban) |
| wizard | Harita Öğretisi | Evokasyon Ustası | 3 | 15 / 17 / 24 | 19% | 17% | +1 | aralıkta |
| wizard | Harita Öğretisi | Evokasyon Ustası | 7 | 38 / 37 / 54 | 43% | 62% | -19 | zayıf (aralık dışı) |
| wizard | Evokasyon Ustası | — | 7 | 51 / 45 / 89 | 62% | 62% | — | SRD (taban) |
| wizard | Evokasyon Ustası | — | 11 | 86 / 80 / 82 | 83% | 83% | — | SRD (taban) |
| wizard | Harita Öğretisi | Evokasyon Ustası | 11 | 67 / 69 / 56 | 64% | 83% | -19 | zayıf (aralık dışı) |
| wizard | Harita Öğretisi | Evokasyon Ustası | 15 | 19 / 73 / 3 | 32% | 54% | -22 | zayıf (aralık dışı) |
| wizard | Evokasyon Ustası | — | 15 | 44 / 87 / 30 | 54% | 54% | — | SRD (taban) |
| wizard | Evokasyon Ustası | — | 20 | 69 / 54 / 2 | 42% | 42% | — | SRD (taban) |
| wizard | Harita Öğretisi | Evokasyon Ustası | 20 | 57 / 39 / 0 | 32% | 42% | -10 | zayıf (aralık dışı) |

Aralık dışı: 28
- Geride Kalanın Yolu (barbarian) sv15: +8
- Şair Koleji (bard) sv3: -11
- Şair Koleji (bard) sv15: +8
- Birlik Manastırı (cleric) sv7: -12
- Birlik Manastırı (cleric) sv11: -15
- Birlik Manastırı (cleric) sv20: -6
- Karadul Çemberi (druid) sv20: -7
- İmparator (fighter) sv11: -9
- İmparator (fighter) sv15: +27
- İmparator (fighter) sv20: +17
- Yaşlı Bilge Disiplini (monk) sv3: -5
- Yaşlı Bilge Disiplini (monk) sv7: -5
- Yaşlı Bilge Disiplini (monk) sv11: -21
- Yaşlı Bilge Disiplini (monk) sv15: -20
- Yaşlı Bilge Disiplini (monk) sv20: -12
- Hızır Yemini (paladin) sv3: +10
- Hızır Yemini (paladin) sv11: +6
- Hızır Yemini (paladin) sv20: +17
- İnfazcı (rogue) sv20: +13
- Dunganga (sorcerer) sv3: -8
- Dunganga (sorcerer) sv7: -16
- Dunganga (sorcerer) sv11: -13
- Dunganga (sorcerer) sv15: -9
- Dunganga (sorcerer) sv20: -8
- Harita Öğretisi (wizard) sv7: -19
- Harita Öğretisi (wizard) sv11: -19
- Harita Öğretisi (wizard) sv15: -22
- Harita Öğretisi (wizard) sv20: -10

### Kabul edilen sapmalar (kullanıcı kararı bekliyor)

Sıra (DENGE kuralı): YZ → eksik/planlı özellik → küçük sayısal ayar. Bu kuyrukta uygulanan: Hızır Tam Zamanında 60 → 30 ft (3. sv +15 → +10), Dunganga yaklaşma (YZ; etkisiz), Şair ilham önceliği (YZ; etkisiz, geri alındı). Kalan farklar küçük adımla kapanmayacak kadar büyük ya da 300 savaşlık gürültü (±4) sınırında; ayrıntı ve öneriler:

| Alt sınıf | Seviye: fark | Olası neden | Öneri |
|---|---|---|---|
| Harita Öğretisi (Wizard) | 7: −19, 11: −19, 15: −22, 20: −10 | Evokasyon'un hazır hasar büyüleri (Empowered Evocation, Overchannel) ↔ Harita'nın konum/zemin eylemleri; YZ zemin/duvarın değerini hasar gibi ölçmüyor | YZ'de duvar/zemin eyleminin "önlenen hasar" değeri (ayrı kuyruk); sayısal: Çizili Duvar HP'si ya da kullanım sayısı |
| Dunganga (Sorcerer) | 3: −8, 7: −16, 11: −13, 15: −9, 20: −8 | Ejderha Büyücülüğü'nün Elemental Affinity hasarı ↔ Dunganga'nın kontrol eylemleri (30 ft); Sepet hasarla bozuluyor, dostlar sepetteki düşmana vuruyor | Ninni menzili 30 → 60 ft ya da Sepet'in hasarla bozulmaması (veri); YZ'de sepetteki hedefi atlama |
| Yaşlı Bilge Disiplini (Monk) | 3: −5, 7: −5, 11: −21, 15: −20, 20: −12 | 11+ seviyede Açık El'in (Quivering Palm vb.) gücü; Zihin Gücü kiplerinin değeri düşük | 11+ özelliklerinin YZ kullanımı incelenmeli; sayısal: Zihin Gücü hasar zarı |
| Birlik Manastırı (Cleric) | 7: −12, 11: −15, 20: −6 | Yaşam'ın iyileştirme ekleri ↔ Bağ/Havuz; havuz toplu hasarda erken bitebiliyor | Ortak Şifa seviyesi 8 → 6 ya da havuz koruması (Barış Azizi, eski adı Yıkılmaz Birlik) erken seviyede |
| Şair Koleji (Bard) | 3: −11, 15: +8 | 3. sv Bilgi'nin Cutting Words tepkisi ↔ Mısra'nın Bardic Inspiration harcaması; 15'te Ölümsüz Dize güçlü | Mısra: Hiciv'in ilham harcamaması ya da zarın +1 adım büyümesi (3. sv) |
| İmparator (Fighter) | 11: −9, 15: +27, 20: +17 | 15+ seviyede Ölümsüz Taht + Ferman zinciri çok güçlü (partiye avantaj aurası) | Ölümsüz Taht süresi 10 → 1 tur ya da yarıçap 30 → 15 ft (veri) |
| Hızır Yemini (Paladin) | 3: +10, 11: +6, 20: +17 | 3. sv Tam Zamanında (yarı hasar + dost koruması); 20. sv Yetişen Yol + Mucize | Tam Zamanında hasar payı 0,5 → 0,75 (kodda sabit; veriye bağlanmalı), Yetişen Yol direnci kısıt |
| İnfazcı (Rogue) | 20: +13 | 17+ İnfaz ölümü (zayıf hedefte kesin öldürme) | İnfaz eşiği (seviye × 4 → × 3) |
| Geride Kalanın Yolu (Barbarian) | 15: +8 | Öfkeyle Ayakta + Küllerden Doğan (14) | gürültü sınırında; izlenmeli |
| Karadul Çemberi (Druid) | 20: −7 | Toprak Çemberi'nin 20. sv büyüleri | gürültü sınırında |


## Kuyruk K58: savaş okunabilirliği ve yapay zekâ — regresyon ve zorluk (2026-11-06)

Ayar yok (denge K59). Kural sürümü 42 (değişmedi).

**Regresyon** (6 senaryo × 50 tohum, standart parti, 3. seviye, `npm run sim:tek -- 50 col kale magara orman dungeon taverna --seviye 3`; önce `wip/p11`, sonra `wip/k58`). Varsayılan yapay zekâ değişmediği için bütün satırlar aynı; 8 puandan büyük fark yok.

| Senaryo | Kazanma önce / sonra | Ort. tur önce / sonra | Ort. düşmüş PC önce / sonra |
|---|---|---|---|
| Çöl — Gündüz | 94% / 94% | 10.2 / 10.2 | 0.58 / 0.58 |
| Orman | 98% / 98% | 5.1 / 5.1 | 0.50 / 0.50 |
| Mağara — karanlık | 88% / 88% | 7.3 / 7.3 | 0.82 / 0.82 |
| Dungeon — Koridor (meşale) | 100% / 100% | 5.5 / 5.5 | 0.16 / 0.16 |
| Kale — Gündüz | 80% / 80% | 9.7 / 9.7 | 0.88 / 0.88 |
| Taverna — 4 masum ortada | 86% / 86% | 9.0 / 9.0 | 1.08 / 1.08 |

Aralık dışı (%60–80 hedefi): Çöl, Orman, Mağara, Dungeon (üstünde); düzeltme K59.

**Zorluk sıralaması** (`npx vite-node src/sim/k58Zorluk.ts -- 30 --seviye 1`; 1. seviye standart parti, 30 tohum; diğer taraf Normal). Parti yapay zekâsı: Kolay < Normal ≤ Usta. Düşman yapay zekâsı: Kolay düşmana karşı parti belirgin daha çok kazanıyor; Usta düşman Normal'den güçlü değil (Y2'deki "deneysel" notu geçerli).

| Ayar | Kale | Orman | Çöl | Mağara | Ort. |
|---|---|---|---|---|---|
| Parti Kolay | 57% | 67% | 43% | 43% | 53% |
| Normal | 67% | 80% | 60% | 67% | 68% |
| Parti Usta | 67% | 77% | 73% | 70% | 72% |
| Düşman Kolay | 73% | 90% | 87% | 80% | 83% |
| Düşman Usta | 63% | 80% | 63% | 67% | 68% |

**İmza alt sınıf eylemleri** (`npx vite-node src/sim/k58ImzaKullanim.ts -- 5`; 7. seviye `k18-<sınıf>` partisi, ev kuralı açık, Çöl/Kale/Mağara/Orman × 5 tohum = 20 savaş; imza karakterinin komutları).

| Alt sınıf | İmza eylemi | Büyü | Saldırı | İmza / savaş |
|---|---|---|---|---|
| İmparator | 61 | 0 | 264 | 3.05 |
| İnfazcı | 58 | 0 | 128 | 2.90 |
| Çiftçi | 22 | 72 | 140 | 1.10 |
| Dunganga | 11 | 155 | 0 | 0.55 |
| Astrolog | 47 | 155 | 0 | 2.35 |
| Birlik Manastırı | 44 | 152 | 7 | 2.20 |
| Geride Kalanın Yolu | 0 | 0 | 270 | 0.00 |
| Şair Koleji | 76 | 187 | 2 | 3.80 |
| Yaşlı Bilge Disiplini | 64 | 0 | 182 | 3.20 |
| Hızır Yemini | 0 | 199 | 47 | 0.00 |
| Harita Öğretisi | 22 | 121 | 0 | 1.10 |

Geride Kalanın Yolu ve Hızır Yemini `use_feature` imza eylemi hiç yapmıyor (Hızır'ın özellikleri çoğunlukla tepki/aura; tepkiler bu sayımda yok), Dunganga büyüyü tercih ediyor. Bulgu DECISIONS.md (K58); düzeltme K59.

## Kuyruk K56: arazi × büyü — hızlı regresyon (2026-11-06)

Ayar yok. Büyücü partisi, 5. seviye, 30 tohum, `npm run sim -- 30 col kale magara orman --seviye 5 --parti buyucu`; kural sürümü 32 (`KURAL_SURUMU=32`) ile 33 (arazi × büyü açık) aynı tohumlarda.

| Senaryo | Kazanma 32 / 33 | Ort. tur 32 / 33 | Ort. düşmüş PC 32 / 33 |
|---|---|---|---|
| Çöl — Gündüz | 100% / 100% | 3.4 / 3.4 | 0.00 / 0.00 |
| Kale — Gündüz | 100% / 100% | 3.9 / 3.6 | 0.07 / 0.03 |
| Mağara — karanlık | 100% / 100% | 3.5 / 3.5 | 0.00 / 0.00 |
| Orman | 100% / 100% | 3.4 / 3.4 | 0.03 / 0.03 |

Kale'de ateş büyüleri ahşap eşyalarda (`x`) kısa alev bırakıyor; savaş biraz kısalıyor. Aralık dışı (%100, hedef %60–80): büyücü partisi bu listelere karşı önceki ölçümlerdeki gibi güçlü; düzeltme "Dungeondex öncesi tam test turu"na.

## Kuyruk A4: kısmi büyülerin tamamlanması — hızlı regresyon (2026-11-06)

Ayar yok. Büyücü partisi, 5. seviye, 30 tohum, `npm run sim -- 30 col kale magara orman --seviye 5 --parti buyucu`; kural sürümü 31 (`KURAL_SURUMU=31`) ile 32 aynı tohumlarda. Fark yok: değişen büyüleri (Blur, Mirror Image, Hex, Bestow Curse, Color Spray, Fear, Expeditious Retreat, Beacon of Hope, Protection from Poison, Starry Wisp, Holy Aura) bu karşılaşmalarda yapay zekâ ya hiç seçmiyor ya da sonucu değiştirmiyor (düşmanlarda Blindsight/Truesight yok).

| Senaryo | Kazanma 31 | Kazanma 32 | Ort. tur 31 / 32 | Ort. düşmüş PC 31 / 32 |
|---|---:|---:|---|---|
| Çöl — Gündüz | 100% | 100% | 3.4 / 3.4 | 0.00 / 0.00 |
| Kale — Gündüz | 100% | 100% | 3.9 / 3.9 | 0.07 / 0.07 |
| Mağara — karanlık | 100% | 100% | 3.5 / 3.5 | 0.00 / 0.00 |
| Orman | 100% | 100% | 3.4 / 3.4 | 0.03 / 0.03 |

Aralık dışı (hedef %60–80'in üstü): dördü de %100 — büyücü partisi bu listelere karşı önceki ölçümlerdeki gibi güçlü; düzeltme "Dungeondex öncesi tam test turu"na.

## Kuyruk Y2: Y1 regresyon düzeltmesi — yapay zekâ davranışı, süre, Usta (2026-11-05)

Ayar yok (oyun sayıları değişmedi; yalnız YZ ağırlıkları `data/yz-roller.json` ve iki motor hatası). 100 tohum, aynı tohumlar. "Eski" = `YZ_ESKI=1` (Y1 öncesi zincir) **Y2 kodunda** (iki motor hatası düzeltilmiş: Trol uzvu kimliği, yerdeki Trol'e büyü saldırısı); "Y1" = `wip/a1` (`6062fce`) olduğu gibi; "Y2" = `wip/y2` (Normal). Kural sürümü değişmedi.

**SRD partisi** (`npm run sim -- 100 <senaryo> --seviye 5`, standart parti; kazanma / berabere / ort. tur):

| Senaryo | Eski | Y1 | Y2 | Y2 − eski | Y2 − Y1 |
|---|---|---|---|---:|---:|
| Düz — haritasız | 94% / 0% / 6.3 | 98% / 0% / 5.5 | 98% / 0% / 5.5 | +4 | 0 |
| Çöl — Gündüz | 89% / 1% / 6.3 | 90% / 0% / 7.0 | 89% / 0% / 7.0 | 0 | −1 |
| Orman | 65% / 0% / 5.5 | 73% / 0% / 5.9 | 73% / 0% / 6.0 | **+8** | 0 |
| Mağara — karanlık | 94% / 1% / 6.1 | 59% / 14% / 9.4 | 89% / 6% / 7.3 | −5 | **+30** |
| Dungeon — Koridor | 100% / 0% / 5.1 | 98% / 0% / 5.5 | 99% / 0% / 5.3 | −1 | +1 |
| Kale — Gündüz | 64% / 0% / 6.9 | 62% / 0% / 6.7 | 69% / 0% / 6.6 | +5 | +7 |

**İmza alt sınıflar** (`npm run sim:imza -- 100 --alt <id> --yalniz <id> --seviye 7 --senaryo <senaryo>`, 6 senaryo ortalaması):

| Alt sınıf | Eski | Y1 | Y2 | Y2 − eski | Y1 − eski |
|---|---:|---:|---:|---:|---:|
| Dunganga | 68.0% | 73.2% | 75.5% | **+7.5** | +5.2 |
| Harita Öğretisi | 60.2% | 59.8% | 61.3% | +1.1 | −0.4 |

Senaryo ayrıntısı (eski / Y1 / Y2): Dunganga Çöl 56/73/67, Dungeon 99/100/100, Düz 99/100/100, Kale 58/57/61, Mağara 60/64/72, Orman 36/45/53; Harita Çöl 34/38/33, Dungeon 98/100/99, Düz 94/100/100, Kale 44/41/44, Mağara 58/43/55, Orman 33/37/37.

**Zorluk** (parti `YZ_ZORLUK=usta`, düşman Normal; aynı 6 senaryo, 100 tohum): Usta − Normal = Düz −1, Çöl +1, Orman −6, Mağara 0, Dungeon +1, Kale −7; **ortalama −2,0** (Usta 84,2%, Normal 86,2%). Hedef (+5) tutmadı → Usta "deneysel" (DECISIONS.md).

Notlar:
- **Hedefler:** Mağara ve Kale eskinin ±8 puanı içinde (−5, +5); Mağara beraberliği %14 → %6 (eşik %6, aşılmadı). Orman kazancı korunuyor (+8; 100 tohumda Y1 de +8, 50 tohumdaki +14 gürültüydü). Dunganga ve Harita'nın eskiye göre kazancı Y1'den büyük (+7.5, +1.1; Y1'de +5.2, −0.4).
- Mağara'da eski YZ de motor hatasından etkileniyordu: hata düzeltilmeden (Y2 ilk koşusu) eski 79% / berabere 11%, Y2 74% / 12%. Y1 sütunu düzeltilmemiş motorla (Trol'e Fire Bolt boşa gidiyor); Mağara satırlarında Y1 − eski farkının bir kısmı motor hatası.
- İmza Mağara satırlarının "Y1" değeri de düzeltilmemiş motorla (Harita 43 → Y2 55).
- Ayrıntılı nedenler: YZ-DENETIM.md "Y2 bulguları".

**Süre** (`npm run sim:yz-sure -- 3 <senaryo> --parti buyucu`; 6 kişilik büyücü partisi, her `chooseCommand`; bu makine, tek süreç; "×4" telefon tahmini):

| Senaryo | Sürüm | Karar | Ort. ms | p50 | p95 | En çok | ×4 ort. | ×4 p95 | Aday/karar | Kuru çalıştırma/karar | tryCmd/karar (önbellek dışı) | Karar imzası |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Çöl — Gemi Enkazı (6 düşman) | önce (Y1) | 98 | 23.6 | 10.0 | 116.0 | 255.4 | 94.5 | 464.1 | – | – | – | 8e76e115 |
| Çöl — Gemi Enkazı (6 düşman) | sonra (Y2) | 98 | 20.8 | 9.2 | 97.6 | 204.2 | 83.4 | 390.6 | 7.4 | 13.2 | 231.0 (225.6) | 8e76e115 |
| Kale — Gündüz (17 düşman) | önce (Y1) | 303 | 26.7 | 10.3 | 119.5 | 211.5 | 106.9 | 477.9 | – | – | – | 4d84c004 |
| Kale — Gündüz (17 düşman) | sonra (Y2) | 299 | 24.1 | 8.5 | 109.1 | 162.0 | 96.4 | 436.5 | 7.8 | 14.2 | 112.2 (100.8) | e5a3f396 |

- **Bütçe** (ort. ≤ 60 ms, p95 ≤ 200 ms, bu makine): **tutuyor**, önce de tutuyordu; önbellekler ≈ %10 kısalttı. Gemi Enkazı'nda karar imzası aynı (aynı komut dizisi); Kale'de farklı çünkü G1 hareket düzeltmeleri kararı değiştiriyor (önbellek kararı değiştirmez: test `y2.test.ts`).
- **Telefon (×4):** ortalama 83–96 ms, p95 390–440 ms: tek karar bütçeyi aşar. Arayüzde düşman turları artık tek tek oynatılıyor ve aralarında bir çerçeve bırakılıyor (eskiden bütün düşman turları tek eşzamanlı adımdı); tek kararın içi bölünmedi (açık madde).
- Zamanın çoğu hareket yeri taramasında (`bestNow` her aday altıgende) ve motorun kendisinde; kuru çalıştırma (önizleme) karar başına ≈ 13–14 çalıştırma.

## Kuyruk Y1: ortak yapay zekâ değerlendiricisi — regresyon ve zorluk (2026-11-05)

Ayarlama yok (K59). Aynı kod (`wip/y1`), aynı tohumlar (50); "eski" = `YZ_ESKI=1` (Y1 öncesi kural zinciri), "yeni" = değerlendirici (Normal). Kural sürümü değişmedi (28; yapay zekâ kararı olay değil).

**SRD partisi** (`npm run sim -- 50 duz col orman magara kale dungeon --seviye 5`, standart parti):

| Senaryo | Eski kazanma | Yeni kazanma | Fark | Berabere (eski / yeni) | Ort. tur (eski / yeni) | Ort. düşmüş PC (eski / yeni) |
|---|---:|---:|---:|---:|---:|---:|
| Düz — haritasız | 94% | 98% | +4 | 0% / 0% | 6.5 / 5.5 | 0.44 / 0.16 |
| Çöl — Gündüz | 90% | 94% | +4 | 0% / 0% | 6.7 / 7.5 | 0.50 / 0.56 |
| Orman | 48% | 62% | **+14** | 0% / 0% | 5.8 / 6.1 | 2.62 / 2.12 |
| Mağara — karanlık | 74% | 56% | **−18** | 4% / 14% | 7.0 / 9.5 | 1.30 / 1.66 |
| Dungeon — Koridor (meşale) | 100% | 100% | 0 | 0% / 0% | 5.3 / 5.6 | 0.10 / 0.18 |
| Kale — Gündüz | 68% | 58% | **−10** | 0% / 0% | 6.9 / 6.5 | 1.78 / 2.24 |

**İmza alt sınıflar** (`npm run sim:imza -- 50 --alt <id> --seviye 7 --senaryo col,orman,magara,kale,duz,dungeon`; 6 senaryo ortalaması):

| Alt sınıf | Eski | Yeni | Fark | SRD karşılığı (eski / yeni) | Sapma (eski → yeni) |
|---|---:|---:|---:|---:|---:|
| Dunganga | 64% | 76% | **+12** | Ejderha Büyücülüğü 85% / 87% | −21 → −11 |
| Harita Öğretisi | 57% | 62% | +5 | Evokasyon Ustası 72% / 71% | −15 → −9 |

**Zorluk** (parti tarafı `YZ_ZORLUK`, düşman Normal; `npm run sim -- 50 col orman kale --seviye 5`):

| Senaryo | Kolay | Normal | Usta |
|---|---:|---:|---:|
| Çöl — Gündüz | 80% | 94% | 90% |
| Orman | 46% | 62% | 64% |
| Kale — Gündüz | 20% | 58% | 56% |
| Ortalama | 48.7% | 71.3% | 70.0% |

Notlar:
- **8 puandan büyük farklar** (rapor, ayar yok): Orman +14, Mağara −18, Kale −10 (SRD); Dunganga +12 (imza). Mağara'da beraberlik %4 → %14 ve ortalama tur 7.0 → 9.5: yeni yapay zekâ karanlıkta daha temkinli (tehlike/korunma puanı), 20 tur sınırına daha sık takılıyor. Kale'de düşmüş PC artıyor (1.78 → 2.24). İki tarafı da aynı yapay zekâ oynadığı için fark parti ya da düşman lehine tek yönlü değil; nedeni K59'da ayrıştırılmalı.
- İmza alt sınıfların SRD karşılığına sapması küçüldü (Dunganga −21 → −11, Harita −15 → −9): değerlendirici imza eylemlerini (kapılı ipuçları yerine) puanla seçiyor; K50/K54b sorununun hedeflenen sonucu.
- **Kolay ≤ Normal ≤ Usta:** Kolay < Normal her senaryoda (ortalama −22.6 puan). **Usta ≈ Normal** (−1.3 puan; satır farkları ±4, 50 tohumda standart hata ≈ ±7): Usta'nın bir adım ileri bakışı ölçülebilir kazanç getirmiyor; açık madde.
- Süre: yeni yapay zekâ senaryo başına ≈ 1,5–2,3× daha yavaş (ör. Kale 140 sn → 310 sn, 4 paralel süreç).

## Kuyruk K54c: K54 sonrası (tamamı) — 11 imza alt sınıf (2026-11-05)

Aynı ölçüm (K50): `npm run sim:imza -- 100 --alt <id> --seviye 7 --senaryo col,orman`, 100 tohum, kural sürümü 28, ev kuralı açık, **Y1 öncesi yapay zekâ** (ölçüm `wip/k54c` üzerinde). Ölçüt K50'deki gibi: SRD karşılığına göre −5'ten büyük düşüş "aralık dışı". Sayı ayarı yapılmadı (K59). Y1 değerlendiricisiyle Dunganga ve Harita'nın 6 senaryolu ölçümü "Kuyruk Y1" bölümünde (sapma −11 ve −9).

| İmza | SRD karşılığı | SRD | İmza | K50 sapması | Şimdiki sapma | Durum |
|---|---|---:|---:|---:|---:|---|
| Çiftçi (Ranger) | Avcı | %12 | %11 | -1 | -1 | aralıkta |
| Geride Kalanın Yolu (Barbarian) | Çılgın Savaşçı | %11 | %10 | -3 | -1 | aralıkta |
| Hızır Yemini (Paladin) | Bağlılık Yemini | %12 | %15 | +1 | +3 | aralıkta |
| İmparator (Fighter) | Şampiyon | %61 | %56 | -5 | -5 | aralıkta |
| Şair Koleji (Bard) | Bilgi Koleji | %27 | %21 | -4 | -6 | aralık dışı |
| İnfazcı (Rogue) | Hırsız | %65 | %61 | -6 | -4 | aralıkta |
| Yaşlı Bilge (Monk) | Açık El | %16 | %7 | -6 | -9 | aralık dışı |
| Astrolog (Warlock) | İblis Hamisi | %25 | %18 | -8 | -7 | aralık dışı |
| Birlik Manastırı (Cleric) | Yaşam | %23 | %16 | -7 | -7 | aralık dışı |
| Dunganga (Sorcerer) | Ejderha Büyücülüğü | %73 | %40 | -17 | -33 | aralık dışı |
| Harita Öğretisi (Wizard) | Evokasyon | %57 | %28 | -25 | -29 | aralık dışı |

- Aralık dışı 6 satır: 4'ü −6 ile −9 arası (Şair −6, Astrolog −7, Birlik −7, Yaşlı Bilge −9); İnfazcı −6 → −4 ile aralığa girdi. Büyük farklar yine Dunganga (−33) ve Harita (−29): bu ölçüm K54b'deki yapay zekâ kuralıyla (slot dururken kontrol ipuçları kısıtlı) yapıldı; Y1 değerlendiricisi farkı yarıya indiriyor (yukarı bölüm).
- Yaşlı Bilge K50'ye göre geriledi (−6 → −9): Zihin Gücü kipleri (K54) Y1 öncesi yapay zekâda tek kip (İt) olarak seçiliyordu; Y1'de kipler ayrı aday.
- Astrolog (−8 → −7), Şair (−4 → −6), Hızır (+1 → +3), Geride Kalan (−3 → −1): K54c eklemeleri 7. seviyede çoğunlukla yok (Yazgı Mührü 14, Ölümsüz Dize/Usta Şair 14, Küllerden Doğan 14, Ferman 10, Alışkın Acı 10); fark gürültü düzeyinde.

### K54c açık maddeler (K54 tablosundaki eksik, kısmi ya da YZ'nin kullanmadığı özellikler)

| Alt sınıf | Özellik | Durum | Not |
|---|---|---|---|
| Şair Koleji | Gece Şiiri | yok | Serüven dinlenmesi; Serüven kilitli |
| Şair Koleji | Usta Şair | kısmi | partiye uzun dinlenmede +1 Motivasyon yok (Serüven kilitli) |
| Şair Koleji | Ölümsüz Dize | kısmi | savaş dışı Moral ölümü yönü yok (Serüven kilitli) |
| Şair Koleji | Nakarat | kısmi | ikinci hedef otomatik (arayüzde seçim yok) |
| İmparator | Ferman | kısmi | dost otomatik seçilir; ek eylem Haste yolu (Dodge/Help yok) |
| İmparator | Buyruk: Yer değiştir | YZ kullanmıyor | |
| Astrolog | Gök Rehberi | yok | Serüven dinlenme Moral'i; Serüven kilitli |
| Astrolog | Yıldız Falı | kısmi | "beceri zarı" savaşta yok; yalnız ilk saldırı/kurtulma |
| Astrolog | Yazgı Mührü | kısmi | büyü saldırılarında yok |
| Geride Kalanın Yolu | Yaralı Kalp / Yıpranma | kısmi | savaşlar arası Yıpranma saklanmaz |
| Yaşlı Bilge | Zihin Gücü: Nesne, Fırlat | Y1'de YZ adayı | Y1 öncesi YZ kullanmıyordu |
| Hızır Yemini | Yetişen Yol: Adım | Y1'de YZ adayı | Y1 öncesi YZ kullanmıyordu |
| Dunganga | Ninni/Sepet | YZ zayıf | kontrolün değeri; sepetteki düşmana dostlar vurmaya devam ediyor (K59) |
| Harita Öğretisi, Dunganga | 10/14/18. seviye özellikleri | ölçülmedi | 7. seviye ölçümünde yok; 11/15. seviye ölçümü önerisi (K59) |
| Birlik Manastırı | Omuz Ver | seyrek | yalnız başarıya çevirecekse; Ortak Şifa 8'de |

## Kuyruk K55: altıgen etki çözücüsü — hızlı regresyon (2026-11-05)

Ayarlama yok (K59). `npm run sim -- 30 col kale magara orman --seviye 5 --parti buyucu`; sürüm 26 (çözücü) ile `KURAL_SURUMU=25` (eski geçişler) aynı tohumlar.

| Senaryo | Sürüm 25 kazanma | Sürüm 26 kazanma | Ort. tur (25 / 26) | Ort. düşmüş PC (25 / 26) |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 100% | 100% | 3.4 / 3.4 | 0.00 / 0.00 |
| Kale — Gündüz | 100% | 100% | 3.5 / 3.5 | 0.03 / 0.03 |
| Mağara — karanlık | 77% (17% berabere) | 77% (17% berabere) | 4.0 / 4.0 | 0.67 / 0.67 |
| Orman | 100% | 100% | 3.7 / 3.7 | 0.17 / 0.17 |

Fark yok: bu senaryolarda yüzey tepkimesi seyrek. Duman testi (12 sınıf × 3/7/11, yüzeyli Ortamlar Diyarı, `src/sim/k55smoke.test.ts`) çökmesiz.
Aralık dışı satır: Mağara 77% (beraberlik %17; K55 öncesiyle aynı, çözücüden bağımsız).

## Kuyruk K53: ortak savaş sistemleri (2026-11-05)

Denge ölçümü yapılmadı (denge turuna). Duman: 12 sınıf × 3/7/11. seviye, kural sürümü 24, Kale haritası, 6 tur: çökme yok (`src/sim/k53smoke.test.ts`).

Yapay zekâ: Misty Step ile kaçış (`teleportEscape`) ve lav/çukur/20+ ft düşüşe itme (`deadlyShove`) yeni girişlerden geçer (varış kancaları, `forcedMove`). Yapılmayanlar: (1) çarpma hasarı için itme: Shove engelde 1d6 verir ama YZ yalnız ölümcül itmeyi seçer, çünkü 1d6 bir silah saldırısının beklenen hasarının altında; (2) nesne fırlatma ve enkaz çağırma: bunları kullanan özellik (K50 C Monk Zihin Gücü, Wizard) henüz yok; (3) Cloud's Jaunt / Blink Steps ile kaçış (YZ yalnız teleport büyüsünü kullanıyor). Hepsi denge turunda ölçülüp eklenecek.

## Kuyruk K52: hizalanma ↔ Moral bağı duman testi (2026-11-05)

Standart parti, 3. seviye, 30 tohum, ev kuralı `moralSistemi` açık (Moral tam modu). "Kapalı": `hizalanma`/`hizalanmaMoral` kapalı; "Açık": ikisi de açık. Bağ savaş motoruna girmediği için sonuçlar birebir aynı olmalı; aynı (test `src/sim/k52moral.test.ts`).

| Senaryo | Kapalı (galibiyet / tur / ölü) | Açık (galibiyet / tur / ölü) |
|---|---|---|
| col | %77 / 8.9 / 0.27 | %77 / 8.9 / 0.27 |
| orman | %90 / 5.7 / 0.03 | %90 / 5.7 / 0.03 |
| magara | %83 / 7.3 / 0.37 | %83 / 7.3 / 0.37 |
| kale | %80 / 7.5 / 0.37 | %80 / 7.5 / 0.37 |

## Kuyruk K54b sonrası: Harita, Dunganga, Birlik, İnfazcı (2026-11-05)

Aynı ölçüm (K50): `npm run sim:imza -- 100 --alt <id> --seviye 7 --senaryo col,orman`, kural sürümü 27, ev kuralı açık. SRD satırları yeniden ölçüldü, değişmedi. Sayı ayarı yapılmadı (K59). 7. seviyede K54b eklemelerinin bir kısmı yok: Çizili Duvar (10), Kuşbakışı Plan (14), Kâbus (14), Dunganga Çağrısı (18), Ortak Şifa (8), Barış Azizi (17), Müdahale (9), Peşini Bırakmayan (13).

| İmza | SRD | K50 (2. ölçüm) | K54b, YZ ipucu kısıtsız | K54b son | Sapma K50 → son | Durum |
|---|---|---|---|---|---|---|
| Harita Öğretisi (Wizard) | %57 | %32 | %9 | %28 | −25 → −29 | aralık dışı |
| Dunganga (Sorcerer) | %73 | %56 | %27 | %40 | −17 → −33 | aralık dışı |
| Birlik Manastırı (Cleric) | %23 | %16 | %16 | %16 | −7 → −7 | aralık dışı |
| İnfazcı (Rogue) | %65 | %59 | — | %61 | −6 → −4 | aralıkta |

- "YZ ipucu kısıtsız": ilk K54b yapay zekâsı Ninni/Sepet/Zor zemin/Çizili Duvar'ı büyü slotu dururken de kullanıyordu; güçlü alan büyüsünün yerine geçtiği için oran çöktü. Son ölçüm: 3.+ seviye slot dururken eylem harcayan kontrol/zemin ipuçları yalnız 30 ft (Zor zemin 20 ft) içinde ≥ 3 düşman varken; tek hedefli Sepet ve Çizili Duvar slotlar bitince. Bu bir yapay zekâ kuralıdır, sayı ayarı değildir.
- **Dunganga** hâlâ K50'nin 2. ölçümünün altında (−16). Olası neden: Ninni/Sepet, Ejderha Büyücülüğü'nün hasar büyülerine göre YZ değerlendirmesinde zayıf (kontrolün değeri hasar gibi ölçülmüyor; Sepet hasarla bozulur ve dostlar sepetteki düşmana vurmaya devam ediyor). YZ'nin sepetteki düşmanı atlaması ve kontrolün değerini ölçmesi K59'a. 7. seviyede Kâbus ve Çağrı yok.
- **Harita** K50'ye yakın (−4). Kalan fark: Evokasyon'un hazır hasar büyüleri; Harita'nın gücü 10/14. seviyede (Duvar, Kuşbakışı), bu ölçümde yok.
- **Birlik** değişmedi: Omuz Ver yalnız başarıya çevirecekse çalışıyor (seyrek); Ortak Şifa 8'de. 
- Önerilen ek ölçüm (K59): aynı dört alt sınıf 11 ve 15. seviyede.

## Kuyruk K50: imza alt sınıflar (2026-11-05)

`npm run sim:imza -- 100 --alt <id> --seviye 7 --senaryo col,orman`: k18-<sınıf> partisinde imza alt sınıf ↔ sınıfın SRD alt sınıfı, kural sürümü 23, ev kuralı açık. Ölçüt: SRD karşılığına göre −5 puandan fazla düşüş "aralık dışı". 2. ölçüm: yapay zekâ, büyü slotu dururken eylem harcayan imza özelliğini büyünün yerine kullanmıyor (`imzaAi`).

| İmza | SRD karşılığı | SRD | İmza (1. ölçüm) | İmza (2. ölçüm) | Durum |
|---|---|---|---|---|---|
| Çiftçi (Ranger) | Avcı | %12 | %11 | — | aralıkta |
| Geride Kalanın Yolu (Barbarian) | Çılgın Savaşçı | %11 | %8 | — | aralıkta |
| Hızır Yemini (Paladin) | Bağlılık Yemini | %12 | %13 | — | aralıkta |
| İmparator (Fighter) | Şampiyon | %61 | %56 | — | aralıkta |
| Şair Koleji (Bard) | Bilgi Koleji | %27 | %23 | — | aralıkta |
| İnfazcı (Rogue) | Hırsız | %65 | %59 | — | aralık dışı (−6) |
| Yaşlı Bilge (Monk) | Açık El | %16 | %10 | — | aralık dışı (−6) |
| Astrolog (Warlock) | İblis Hamisi | %22 | %14 | %14 | aralık dışı (−8) |
| Birlik Manastırı (Cleric) | Yaşam | %23 | %16 | %16 | aralık dışı (−7) |
| Dunganga (Sorcerer) | Ejderha Büyücülüğü | %73 | %33 | %56 | aralık dışı (−17) |
| Harita Öğretisi (Wizard) | Evokasyon | %57 | %12 | %32 | aralık dışı (−25) |

Not: sınıf partilerinin mutlak oranı düşük (k18 partileri 7. seviyede bu senaryolarda zorlanıyor); karşılaştırma yalnızca alt sınıf farkıdır. Kalan farkın çoğu planlı (henüz çalışmayan) özelliklerden ve SRD karşılıklarının hazır hasar büyülerinden (Evokasyon Empowered Evocation, Draconic Elemental Affinity); denge değişikliği belge sahibinin kararına bırakıldı.

## Denge turu (2026-11-03)

Standart parti (Bor Dwarf Fighter, Mira Elf Wizard, Tavi Human Cleric, Sela Halfling Rogue, Kael Elf Ranger), 30 tohum, kural sürümü 17 (Darkvision menzili yaratığın kendisinden). Hedef %60–80. Komutlar: `npm run sim:bolge`, `npm run sim:liste`, `npm run sim:zincir -- … --kisa-sinir N`.

### 1. Bölge × parti seviyesi (bölge karşılaşma üreteci, SRD "orta" bütçe, çarpan 1)

Her tohumda karşılaşma `data/bolge-karsilasma.json` kurallarıyla ayrı üretilir (bölge haritası = Serüven sayfasının ilk düğümü). Bu ölçüm efsanevi sınırı (`efsaneviEnCok`) eklenmeden önce alındı. **Kalın** = hedefte.

| Bölge | 1 | 5 | 9 | 13 | 17 | 20 |
|---|---:|---:|---:|---:|---:|---:|
| Buzul (Açık Buzul) | 97% | **73%** | 93% | 40% | 13% | 0% |
| Dağ (Geçit Karakolu) | 93% | 87% | 100% | 50% | 13% | 0% |
| Orman (Patika) | 100% | 83% | 87% | 50% | 23% | 0% |
| Çöl (Vaha) | **67%** | 100% | 93% | 47% | 83% | 20% |
| Bataklık (Kütük Adaları) | 100% | **80%** | 97% | **77%** | 43% | 0% |
| Batı Kıyısı (Kale Önü) | 97% | 100% | **70%** | 90% | 40% | 3% |
| Volkan (Portal Salonu) | **77%** | 93% | 93% | **63%** | 13% | 7% |

- Hedef dışı: 42 hücreden 36'sı. Eğilim: "orta" bütçe 1–9. seviyede kolay (ölüm oranı düşük), 13'te sınırda, 17–20'de çok zor.
- 17–20'de üreteç aynı karşılaşmaya 2–5 efsanevi canavar koyuyordu (ör. 3 Adult Gold Dragon + Ice Devil; 5 Adult Black Dragon). Her biri efsanevi eylem ve Legendary Resistance getiriyor. Düzeltme: `efsaneviEnCok: 1` (ölçüm aşağıda).
- Çöl 1 (%67) ölüm oranı %50: Venomous Snake zehri 1. seviyede ağır.
- Seviye çarpanı önerisi ve doğrulaması aşağıda (karar DECISIONS.md'de, onay bekliyor).

#### Doğrulama: tek efsanevi (`efsaneviEnCok: 1`) ve seviye çarpanı (Buzul, Orman, Volkan)

| Seviye | Çarpan | Buzul | Orman | Volkan |
|---:|---|---:|---:|---:|
| 1 | ×1 → ×1,5 | 97% → 90% | 100% → 100% | 77% → 50% |
| 5 | ×1 → ×1,3 | 73% → 90% | 83% → 80% | 93% → 50% |
| 9 | ×1 → ×1,3 | 93% → **70%** | 87% → **70%** | 93% → **73%** |
| 13 | ×1 (tek efsanevi) → ×0,8 | 40% → **77%** | 50% → **77%** | 63% → **73%** |
| 17 | ×1 (tek efsanevi) → ×0,7 | 13% → 43% (berabere %37) | 27% → **70%** | 20% → 47% (berabere %37) |
| 20 | ×1 (tek efsanevi) → ×0,6 | 0% → 40% | 47% → 47% | 7% → 57% |

- Tek efsanevi kuralı tek başına yalnızca Orman 20'yi düzeltti (%0 → %47; bütçe havuz yetmediği için %49 doluyor). Buzul/Volkan 17–20 yerine Planetar, Storm Giant, Marilith gibi efsanevi olmayan güçlü canavarlar geldi.
- Bütçe zorlukla doğrusal değil: 1–5. seviyede bütçe artınca liste "2 büyük" yerine "4 orta" canavara dönüyor; Buzul kolaylaşırken Volkan (Quasit, Hell Hound, zehir/ateş) zorlaşıyor.
- 9 ×1,3 ve 13 ×0,8 üç bölgede de hedefte. 17–20'de ×0,6–0,7 yetmiyor ve 30 tur sınırında beraberlik %37'ye çıkıyor (Ice Devil yenilenmesi).

### 2. Seviye dengesi (K19 karar 1): 11/15/20 listeleri

| Senaryo | Önce (K19, 100 tohum) | Ayar | Sonra (30 tohum) |
|---|---:|---|---:|
| Mağara 11 | 99% (sürüm 17'de 97%) | Behir + Aboleth + **Troll + Ettin** (2 Troll %57) | **63%** |
| Mağara 15 | 100% | Purple Worm + **2 Behir** + Aboleth + **Stone Golem** (1 Behir + golem %100) | **73%** |
| Kale 15 | 29% | Storm Giant + **1** Cloud Giant + **Stone Giant** + 4 Knight (yalnız 1 Cloud Giant %97) | **63%** |
| Orman 15 | 21% | Adult Green Dragon + **1** Treant | **63%** |
| Orman 20 | 38% | Ancient Green Dragon + **1 Troll** (Treant'sız %83, 2 Troll %47) | **70%** |

Hedef dışı kalan eski satırlar (bu görevde ayarlanmadı): Çöl 11 %92, Çöl 20 %95, Kale 11 %85, Mağara 20 %47, Orman 11 %92.

### 3. K18-3 senaryoları (5. seviye)

| Senaryo | Önce (sürüm 17) | Sonra | Liste |
|---|---:|---:|---|
| Buzul — Karlı Kamp | 97% | **70%** | 2 Bandit Captain, 3 Scout, 3 Bandit, **2 Winter Wolf, Ettin** |
| Dağ — Geçit Karakolu | 100% | **60%** | 2 Bandit Captain, 3 Scout, 4 Bandit, **Hill Giant, Manticore** |
| Dağ — Yüksek Kayalıklar | 100% | **73%** | **3** Griffon, 4 Harpy, **Wyvern** |
| Dağ — Sessiz Nöbetçi | 100% | 97% | 3 Ghoul, **2** Ghast, **2** Wight, **2 Gargoyle**, **Wraith** |

- Başlangıç bölgeleri 12 altıgen: ilk denemedeki 12+ düşmanlı listeler yerleşemedi (hata), listeler ≤ 11 düşman.
- Nöbetçi üç turda (+Wraith %100, +Ghast/Wight %97, iskelet → Gargoyle %97) hedefe inmedi; XP ≈ 5600 (SRD "yüksek" bütçe). Neden liste değil: düşmanların çoğu ölümsüz (Cleric'in Turn Undead'i) ve harita (heykel bakışı, yükseklik) partiyi kayırıyor. Öneri DECISIONS.md'de.

### 4. Darkvision menzili ve gece görüşü (`nightVision`, varsayılan kapalı)

Kural sürümü 17: karanlık görüş menzili yaratığın kendi değeri (`darkvisionRange`; eskiden herkes 60 ft = 12 altıgen). Canavar verisinde 130 × 60 ft, 58 × 120 ft, 3 × 90 ft, 2 × 150 ft, 8 × 30 ft. Blindsight/Truesight SRD anahtarı (`srdK19`) kapalıyken de okunuyor (K19 0f'den beri; test eklendi).

Irk etkisi: partinin karanlık görüşü sabitlenerek (`--parti-dv`), gece kuralı açık, 5. seviye.

| Senaryo | Kural kapalı | Açık (ırktan) | Açık, parti 0 ft | 60 ft | 120 ft |
|---|---:|---:|---:|---:|---:|
| Orman — Gece | 43% | 53% | 53% (berabere %10) | 43% | 43% |
| Kale — Gece | 73% | 90% | 90% | 90% | 97% |

- Kuralı açmak ırktan bağımsız olarak partiyi güçlendiriyor (Kale +17 puan). Nedeni düşman tarafında: Darkvision'sız Berserker/Warrior Veteran karanlıktaki partiyi göremiyor, yapay zekâ görmediğine saldırmıyor.
- Partinin karanlık görüşü sonucu ancak ±7–10 puan oynatıyor (30 tohumda gürültü ±9). Darkvision'lı ırkın gece üstünlüğü bu ölçümde belirgin değil; yapay zekâ ışık büyüsü ve gizlenme kullanmadığından fark küçük kalıyor.
- Gece kuralı KAPALI kalır (karar 7).

### 5. Dinlenme sıklığı ve Serüven zorluğu (zincir, 30 tohum)

Kısa dinlenme sınırı (iki uzun dinlenme arası; ev kuralı, Normal 2) ve dinlenme yerinde uzun dinlenme.

| Sefer | Sınır 0 | Sınır 1 | Sınır 2 (şimdiki) | Sınırsız | Uzun dinlenme kapalı |
|---|---:|---:|---:|---:|---:|
| Volkan, 3. seviye (5 savaş) | 0% (1,30 savaş) | 13% (2,10) | 20% (2,43) | 20% (2,43) | 20% |
| Derinlikler, 5. seviye (6 savaş) | 20% (4,53) | — | 57% (5,37) | **97%** (5,80) | 57% |

- İki seferde de uzun dinlenme sayısı 0: seferlerin dinlenme durakları (`kind: rest`, Kül Kampı) tasarım gereği uzun dinlenme açmıyor (V6: yalnızca sınıra sayılmayan kısa dinlenme). Uzun dinlenmeyi kapatmak bu yüzden fark etmiyor.
- Kısa dinlenme en güçlü kaldıraç: Derinlikler'de sınır 2 → sınırsız +40 puan. Volkan seferinin darboğazı 2. savaş (Lav Tapınağı: durak başına 0,77 ölüm), dinlenme değil.
- Eylem saati (K47) yok; ölçüm durak sayısıyla. Öneri DECISIONS.md'de.

#### Onaylanan ayarlar sonrası (2026-11-03, 30 tohum)

Volkan "Dinlenme" akşama varılır (13 saat yürüyüş) ve Derinlikler uzun yoluna "Gece Kampı" eklendi (ikisinde de uzun dinlenme açılır); Lav Tapınağı 3. seviye listesi 3 Scout + 2 Cultist + Mephit + Cultist Fanatic → 2 Scout + 3 Cultist + Mephit.

| Sefer | Önce | Sonra | Uzun dinlenme |
|---|---:|---:|---:|
| Volkan, 3. seviye | 20% | **80%** | 0 → 0,8 |
| Volkan, 5. seviye | — | 53% | 0,9 |
| Derinlikler 5 (Mantar dalı) | 57% | **97%** | 0 → 1,0 |
| Derinlikler 5 (Lav dalı, kısa yol) | — | 53% | 0 (durak yok) |

- Lav dalında uzun dinlenme durağı yok; darboğaz son savaş Lav Salonu (durak başına 0,70 ölüm, 3,00 düşmüş). Volkan 5'te Lav Tapınağı (0,40) ve Ejder Yuvası (0,43).

### 6. Büyücüsüz partiler (K18 karar 8)

Neden: Mağara ve Orman 9. seviye listelerindeki 2 Troll'ün Regeneration'ı yalnızca ateş/asit hasarıyla durur (SRD). Wizard'ı olmayan partide ateş/asit kaynağı yok, Troll ölmüyor.

| Liste (9. seviye) | k18-barbarian | Wizard'lı parti |
|---|---:|---:|
| Mağara (2 Troll) | 0% | 51% (a2-klasik, K18) |
| Mağara, Troll → Ettin | 97% | 100% (standart) |
| Orman (2 Troll) | 0% | 49% (a2-klasik, K18) |
| Orman, Troll → Ettin | 77% | 100% (standart) |

- Troll'ü listeden çıkarmak Wizard'lı partiyi %100'e taşıyor; listeler değişmedi. Bunun yerine Game Master kurulumunda uyarı: yenilenen düşman varken partide ateş/asit kaynağı (büyü, silah, nefes, Alchemist's Fire, Acid) yoksa "Bu karşılaşma ateş ya da asit hasarı ister" (`src/battle/encounterWarn.ts`).

## Gece görüşü kararı (2026-11-03, ölçüm yok)

Gece görüşü kuralı kapalı kalır; Giant Spider değişmez. Darkvision menzili (hep 60 ft) ve 1–2 numaralı denge maddeleri denge turuna ertelendi (DECISIONS.md).

## Kuyruk 19 (8–10) — 11/15/20. seviye, K18-3 düşmanları, gece görüşü (2026-11-03)

Kural: yalnızca kayıt, ayar yok. Standart parti (Bor Dwarf Fighter, Mira Elf Wizard, Tavi Human Cleric, Sela Halfling Rogue, Kael Elf Ranger).

**Ölçüm öncesi bulunan üç motor hatası (srdK19; DECISIONS.md):**
- Web Walker ve Ice Walk Freedom of Movement gibi çalışıyordu.
- Burrow'lu canavar bir turda sınırsız Multiattack yapıyordu.
- Treant Animate Trees zincirleme kopya üretiyordu.

Orman Gece 10 tohumda: K18 %80 → srdK19 hatalı %10 → düzeltmeden sonra %70. Aşağıdaki bütün sayılar düzeltmeden sonra.

### Görev 9 — K18-3 düşman eklemeleri (5. seviye, 30 tohum)

| Senaryo | Değişiklik | Kazanma |
|---|---|---:|
| Nöbetçi (Dağ) | + Ghast 1, + Wight 1 | 100% |
| Buzul Kamp | Bandit 3 → 5 | 97% |
| Dağ Karakol | Bandit 3 → 5 | 100% |
| Dağ Kayalık | Harpy 2 → 4 | 100% |

Dört senaryo da hâlâ hedefin (%60–80) üstünde. Ayar yapılmadı.

### Görev 10 — Gece görüşü kuralları (`nightVision`), 5. seviye, 30 tohum

| Senaryo | Kapalı | Açık | Ort. tur (kapalı → açık) | Ort. düşmüş PC (kapalı → açık) |
|---|---:|---:|---|---|
| Orman — Gece | 43% | 53% | 6.0 → 5.8 | 2.83 → 2.37 |
| Kale — Gece | 73% | 90% (berabere %10) | 7.1 → 8.5 | 1.43 → 0.60 |
| Büyük suç — soylu cinayeti (gece) | 100% | 100% | 2.7 → 3.2 | 0.00 → 0.07 |

- Kuralın açılması partiyi güçlendiriyor.
  - Partinin 3/5'inde Darkvision var. Görülmeyen saldırgan avantaj alıyor; ışıksız altıgende Darkvision'sız düşmanlar partiyi 2 altıgenden uzakta göremiyor ve saldıramıyor. Etki en çok Kale Gece'de (insan muhafızlar) görülüyor.
  - Yapay zekâ görmediği hedefe saldırmıyor.
- Irk etkisi: Darkvision'sız üyeler (Human Cleric, Halfling Rogue) karanlıkta 2 altıgen ötesini göremiyor. Işık kaynağı (Light, meşale) yoksa menzilli saldırıları dezavantajlı ya da hedefsiz kalıyor. Darkvision'lı ırklar (Dwarf, Elf, Orc, Tiefling, Gnome, Dragonborn, Celestial) belirgin üstünlük kazanıyor.
- Fırtına kuralları (`stormRules`) için gece haritası yok. Etki birim testinde doğrulandı (`k19vision.test.ts`).
- Orman Gece'nin kapalıyken %43'ü, K18'in 30 tohumluk %59–61'inin altında. Kalan fark srdK19 canavar özelliklerinden geliyor (Owlbear/Giant Spider tırmanma, Werewolf bağışıklıkları). Ayrı denge görevine kaldı.

### Görev 8 — 11/15/20. seviye karşılaşmaları (100 tohum)

Standart parti 11/15/20. seviyede (sim partisi üreteci, `levels.<N>` seçimleri yoksa SRD varsayılanları), 100 tohum, Normal. Hedef %60–80; ayar yapılmadı.

| Senaryo | Düşmanlar | 11 | 15 | 20 |
|---|---|---:|---:|---:|
| Çöl — Gündüz | 11: Adult Blue Dragon + 2 Mummy · 15: Adult Blue + 2 Young Blue · 20: Ancient Blue + 3 Mummy | 92% | **70%** ✓ | 95% |
| Kale — Gündüz | 11: Cloud Giant + 2 Stone Giant + 4 Knight · 15: Storm Giant + 2 Cloud Giant + 4 Knight · 20: Pit Fiend + Balor | 85% | 29% | **73%** ✓ |
| Mağara — karanlık | 11: Behir + Aboleth · 15: Purple Worm + Behir + Aboleth · 20: Lich + Mummy Lord | 99% | 100% | 47% |
| Orman | 11: Treant + Young Green Dragon + 3 Green Hag · 15: Adult Green Dragon + 2 Treant · 20: Ancient Green Dragon + Treant | 92% | 21% | 38% |

Aralıkta 2/12. Ortalama tur 4–9; ölen PC 0,02–1,22. Mağara 11/15 tek boss'a karşı çok kolay; Kale 15 ve Orman 15/20 zor (devlerin taş atışı ve iki Treant). Ayar ayrı denge görevine kaldı.

### Hızlı regresyon — SRD canavar tepkileri sonrası (5. seviye, 30 tohum)

| Senaryo | Kazanma | Berabere | Ort. tur | Ort. düşmüş PC |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 90% | 0% | 6.6 | 0.53 |
| Kale — Gündüz | 73% | 0% | 7.0 | 1.57 |
| Mağara — karanlık | 67% | 7% | 7.8 | 1.53 |
| Orman — Gece | 43% | 0% | 6.0 | 2.83 |

Orman — Gece yukarıdaki görev 10 ölçümüyle aynı (%43). Yeni tepkiler bu listelerdeki canavarlarda yok; sapma beklenmiyordu.

## Kuyruk 17 G1/G2 — hızlı regresyon (2026-11-02)

`npm run sim:a2 -- 30 --parti a2-klasik --seviye 9 --zorluk normal` (kural sürümü 13; yeni büyüler partide yok, yeni sınıf özellikleri Monk/Paladin 10'da). Önceki satır Kuyruk 43b (200 tohum). 30 tohumda ±9 puan gürültü; belirgin kırılma yok, ayar yapılmadı.

| Parti | Seviye | Zorluk | col | kale | magara | orman | Ortalama |
|---|---|---|---|---|---|---|---|
| a2-klasik | 9 | Normal (K17) | 80% | 87% | 53% (z2) | 37% | **64%** |
| a2-klasik | 9 | Normal (K43b, 200 tohum) | — | — | 52% (z5) | 46% (z2) | — |

## Kuyruk 18 — H9 sınıf dengesi, 9. seviye (2026-11-02)

`npx vite-node src/sim/a2Run.ts -- 100 --parti <parti> --seviye 9 --zorluk normal` (senaryolar Çöl, Kale, Mağara, Orman; 100 tohum; kural sürümü 15). Sınıf partisi `k18-<sınıf>` = sınıf üyesi + Fighter (Bor), Cleric (Tavi), Rogue (Sela), Wizard (Mira) çekirdeğinden aynı sınıf olmayan ilk üçü (Fighter partisi a2-klasik ile aynı); `k18-cleric` = Cleric, Paladin, Bard, Druid; `buyucu` = 6 kişi. Yalnızca kayıt (ayar yapılmadı). Hedef Normal %45–65.

| Parti | Seviye | Zorluk | Çöl | Kale | Mağara | Orman | Ortalama |
|---|---|---|---|---|---|---|---|
| k18-fighter | 9 | Normal | 78% | 84% (z1) | 51% (z4) | 49% | **66%** |
| k18-wizard | 9 | Normal | 80% | 85% (z1) | 54% (z1) | 49% (z2) | **67%** |
| k18-rogue | 9 | Normal | 84% | 79% (z2) | 46% (z1) | 48% (z4) | **64%** |
| k18-ranger | 9 | Normal | 44% | 77% (z4) | 0% (z3) | 0% (z1) | **30%** |
| k18-barbarian | 9 | Normal | 45% | 63% (z5) | 0% (z1) | 0% | **27%** |
| k18-paladin | 9 | Normal | 54% | 87% (z2) | 1% (z9) | 0% | **36%** |
| k18-monk | 9 | Normal | 81% | 74% (z3) | 0% | 0% | **39%** |
| k18-sorcerer | 9 | Normal | 85% | 99% | 79% (z5) | 71% (z1) | **84%** |
| k18-warlock | 9 | Normal | 63% | 71% (z3) | 3% (z10) | 1% (z1) | **35%** |
| k18-bard | 9 | Normal | 84% | 90% | 0% (z25) | 0% (z2) | **44%** |
| k18-druid | 9 | Normal | 88% | 89% (z2) | 34% (z30) | 26% (z15) | **59%** |
| k18-cleric | 9 | Normal | 83% | 100% | 48% (z28) | 60% (z14) | **73%** |
| buyucu | 9 | Normal | 100% | 100% | 80% (z19) | 80% (z20) | **90%** |
| a2-klasik | 9 | Normal | 78% | 84% (z1) | 51% (z4) | 49% | **66%** |

**Okuma:** Wizard'ı (Mira) çıkaran partiler (Ranger, Barbarian, Paladin, Monk, Warlock, Bard) Mağara ve Orman 9. seviye listelerinde %0–3: bu listeler (Troll, uçan/yenilenen düşmanlar) partide alan büyücüsü olmasını varsayıyor. Sorcerer partisi %84 ve 6 kişilik parti %90 hedefin üstünde; Cleric ağırlıklı parti %73 (çok berabere: iyileştirme savaşı uzatıyor). Öneri: Mağara/Orman 9 listelerini sınıftan bağımsız yapmak için yenilenme/uçuş düşmanlarını azaltmak (ayrı görev).

## Kuyruk 18 — H7 K26 dengesi, H5 yapay zekâ hedefleri (2026-11-02)

**H7** (`npm run sim:k26 -- 30`, 3. seviye standart parti, gündüz, kural sürümü 15): 3. seviye listeleri 5. seviye listelerine kaydırıldı (1. ölçüm), aralık dışındakiler bir adım ayarlandı (2. ölçüm). Hedef Normal %60–80.

| Senaryo | 1. ölçüm (5. sv listesi) | Son liste (3. sv) | Normal | Kolay | Not |
|---|---:|---|---:|---:|---|
| k29-buzul-acik | 50% | winter-wolf ×2, polar-bear ×1, wolf ×1 | 77% | 97% | aralıkta |
| k29-buzul-kamp | 30% | bandit-captain ×1, scout ×3, bandit ×3 | 83% | 93% | **aralık dışı** (+3) |
| k29-buzul-kayalik | 63% | winter-wolf ×2, ice-mephit ×3 | 63% | 63% | aralıkta (Kolay da 63) |
| k29-buzul-tapinak | 70% | ice-mephit ×3, ghoul ×2, winter-wolf ×1 | 70% | 87% | aralıkta |
| k29-dag-karakol | 87% | bandit-captain ×2, scout ×3, bandit ×4 | 83% | 87% | **aralık dışı** (+3) |
| k29-dag-kayalik | 93% | griffon ×2, harpy ×3 | 83% | 93% | **aralık dışı** (+3) |
| k29-dag-kopru | 97% | ogre ×2, hobgoblin-warrior ×4 | 67% | 97% | aralıkta (4 berabere) |
| k29-dag-nobetci | 100% | ghoul ×4, skeleton ×4 | 100% | 100% | **aralık dışı**: Undead ağırlığı yetmiyor; öneri bir Ghast ya da Wight |

**H5** (`npm run sim -- 30 kale-baskini orman-ork --seviye 3`): Kale Baskını %53 (7,6 tur). Ork Kampı: çadır hedeflemesi kapalı (`KURAL_KAPALI=aiTentTarget`) %93 (8,8 tur); koşulsuz hedefleme %43 (16,3 tur, %27 berabere; geri alındı); son kural (bitişikteki çadırı tutuştur, 4 altıgende düşman yokken saldır) **%80** (12,0 tur).

## Görev K26 — Buzul ve Dağ, ilk ölçüm (2026-11-02)

`npm run sim:k26 -- 30`: 3. seviye standart parti, gündüz varyantı, 30 tohum, kural sürümü 12 (K26 mekanikleri açık, dondurucu soğuk varsayılan kapalı). Normal = senaryo listesi; Kolay = en kalabalık düşmandan bir eksik. **Hepsi aralık dışı (fazla kolay; hedef Normal %60–80)**; görev gereği ayarlanmadı. Yapay zekâ kol, balista ve kaya yığını kullanmaz; çığ Kayalık'ta 4. turda geliyor ama savaşlar çoğunlukla 3–6 turda bitiyor.

| Senaryo | Seviye | Normal düşmanlar | Normal | Kolay düşmanlar | Kolay | Ort. tur (N) |
|---|---|---|---|---|---|---|
| k29-buzul-acik | 3 | winter-wolf ×1, wolf ×3 | 97% | winter-wolf ×1, wolf ×2 | 100% | 4.8 |
| k29-buzul-kamp | 3 | bandit-captain ×1, bandit ×4 | 100% | bandit-captain ×1, bandit ×3 | 97% | 7.6 |
| k29-buzul-kayalik | 3 | winter-wolf ×1, ice-mephit ×2 | 100% | winter-wolf ×1, ice-mephit ×1 | 100% | 3.8 |
| k29-buzul-tapinak | 3 | ice-mephit ×3, ghoul ×1 | 100% | ice-mephit ×2, ghoul ×1 | 100% | 2.7 |
| k29-dag-karakol | 3 | bandit-captain ×1, bandit ×2, scout ×2 | 100% | bandit-captain ×1, bandit ×1, scout ×2 | 100% | 5.6 |
| k29-dag-kayalik | 3 | harpy ×2, goblin-warrior ×2 | 100% | harpy ×1, goblin-warrior ×2 | 100% | 4.0 |
| k29-dag-kopru | 3 | hobgoblin-warrior ×3, goblin-warrior ×2 | 100% | hobgoblin-warrior ×2, goblin-warrior ×2 | 100% | 6.2 |
| k29-dag-nobetci | 3 | skeleton ×4, ghoul ×1 | 100% | skeleton ×3, ghoul ×1 | 100% | 5.1 |

## Kuyruk 43b — Hapishane zinciri, Mağara/Orman 7–9, Volkan (2026-11-01)

**Hapishane zinciri** (`npm run sim:hapishane -- 200 [--kolay]`, 3. seviye). Dış Halka 4 → 3 Guard; İskele 2 Guard → 1 Guard + 1 Bandit. Müdür Kulesi zincir listesi değişmedi.

| Zorluk | Önce (K43 sonu) | Yalnızca Dış Halka 3 Guard | Sonra (+ İskele Bandit) |
|---|---|---|---|
| Normal | 47% | 53% | **57%** (hedef 55–65) |
| Kolay | 72% | 85% | **86%** |

Sonra (Normal) aşamalar: Hücre 100%, Dış Halka 82%, Müdür (isteğe bağlı) 65%, İskele 70%. Denenen ve geri alınan: Dış Halka'da 1 Guard yerine Bandit, %52.

**Mağara / Orman 7–9** (`npm run sim:a2 -- 200 --senaryo magara,orman`; parantezde 30 tur beraberliği). Önce: Kuyruk 41b (100 tohum). Değişen yalnızca 9. seviye Kolay listeleri (Mağara ve Orman'da Troll 2 → 1). Normal hedef 45–65, Kolay 70–85 (görevde Mağara 9 Kolay için 60–75).

| Parti | Seviye | Zorluk | Mağara önce | Mağara sonra | Orman önce | Orman sonra |
|---|---|---|---|---|---|---|
| a2-klasik | 7 | Normal | 93% | 94% (z4) | 75% | 78% (z5) |
| a2-klasik | 7 | Kolay | 94% | 93% (z5) | 80% | 81% (z2) |
| a2-klasik | 9 | Normal | 51% | 52% (z5) | 49% | 46% (z2) |
| a2-klasik | 9 | Kolay | **34%** | **72%** (z48) | 54% | **78%** (z37) |
| a2-karma | 7 | Normal | 61% | 62% (z4) | 36% | 46% (z4) |
| a2-karma | 7 | Kolay | 72% | 73% (z3) | 59% | 59% (z4) |
| a2-karma | 9 | Normal | 44% | 48% (z34) | 37% | 44% (z11) |
| a2-karma | 9 | Kolay | 61% | **76%** (z46) | 47% | **81%** (z36) |
| a2-ates | 7 | Normal | 90% | 95% (z3) | 82% | 81% (z1) |
| a2-ates | 7 | Kolay | 96% | 98% (z1) | 93% | 95% (z1) |
| a2-ates | 9 | Normal | 66% | 75% (z6) | 60% | 68% (z3) |
| a2-ates | 9 | Kolay | 85% | 94% (z12) | 80% | **95%** (z10) |

Aralık dışı (parti güç farkı; görev gereği dokunulmadı): a2-ates ve a2-klasik 7. seviye %78–98; a2-karma Orman 7 Kolay %59; Orman 9 Kolay %78–95 (tek Troll ile hedefin üstü). Mağara 9 Kolay'da beraberlik %23–24 (Drider + Troll + Ogre 2: uzun savaş).

**Volkan** (`volkan-ejder`, 5. seviye, standart parti, 200 tohum): liste Wyvern 1 → Wyvern 1 + Magmin 2 (boss listesi). Parti kazandı %82 → **61%**; ejderha uyandı %40.

## Kuyruk 43 — Boss savaşları (2026-11-01)

`npm run sim:boss -- 200` (standart parti, tek savaş, tohum 1–200; listeler `data/sim-boss.json`). Hedef Normal %45–65, Kolay %70–85. Önce: senaryonun mevcut listesi. Motor kuralı değişmedi; yalnızca düşman listesi/sayısı ve Müdür Kulesi'nin düşman başlangıç altıgenleri (4 → 8, harita verisi).

| Boss | Seviye | Zorluk | Önce | Sonra | Liste |
|---|---|---|---|---|---|
| Beyaz Şehir — Saray Avlusu | 5 | Normal | 100% | **64%** | Gladiator 3, Knight 4, Warrior Veteran 3 |
| Beyaz Şehir — Saray Avlusu | 5 | Kolay | 100% | **84%** | Gladiator 2, Knight 4, Warrior Veteran 3, Guard 1 |
| Kral Kalesi — Taht Salonu | 5 | Normal | 100% | **55%** | Mage 2, Knight 3, Warrior Veteran 2, Guard 1 |
| Kral Kalesi — Taht Salonu | 5 | Kolay | 100% | **72%** | Mage 2, Knight 2, Warrior Veteran 2, Berserker 1 |
| Hapishane — Müdür Kulesi | 3 | Normal | 100% | **58%** | Gladiator 2, Knight 3, Warrior Veteran 2, Guard 1 |
| Hapishane — Müdür Kulesi | 3 | Kolay | 100% | **80%** | Gladiator 2, Knight 2, Warrior Veteran 2, Guard 2 |
| Volkan — uyuyan Young Red Dragon | 5 | Normal | 82% | **61%** | Wyvern 1, Magmin 2 (+ uyuyan ejderha) |
| Volkan — uyuyan Young Red Dragon | 5 | Kolay | 100%* | **82%** | Wyvern 1 (+ uyuyan ejderha) |

\* Önceki Kolay listesi senaryonun 3. seviye listesiydi. Müdür Kulesi'nde parti anahtarı kapıya taşıyarak da kazanır (hedef `veya`); bu yüzden 3. seviye parti güçlü listeye karşı da kazanabiliyor. Volkan'da gürültü ejderhayı uyandırır; ek düşman doğrudan ejderhanın uyanma olasılığını artırır. Kale ve Beyaz Şehir yerleşimlerinde oyunda henüz boss savaşı yok (hub savaşsız); bu listeler boss düğümü eklenince kullanılmak üzere. Müdür Kulesi'nin Serüven zincirindeki listesi değişmedi (zincir zaten %48; karar SABAH-RAPORU'nda).

## Kuyruk 41b — Hapishane Adası, kayalık çukur ve emanet iadesi sonrası (2026-11-01)

`npm run sim:hapishane -- 100`, 3. seviye, Normal. Dış Halka'nın ortası derin su yerine kayalık çukur (1d6 + tur kaybı, yapay zekâ kaçınır), emanet çıkışta geri.

| Hücre bloğu | Dış halka | Müdür kulesi (isteğe bağlı) | İskele | Zincir (kaçış) |
|---|---|---|---|---|
| 100% | 70% (önce 81%) | 71% | 69% (önce 77%) | **48%** (önce 62%; hedef 55–65, aralık dışı) |

Çukurdan kaçınan yol halkada uzuyor; devriyeyle daha uzun dövüş, iskeleye daha yorgun varış. Öneri (karar bekliyor): Dış Halka'da 4 Guard → 3.

## Kuyruk 41b — Yenilenme kesme + Üst seviyede 30 tur (2026-11-01)

`npm run sim:a2 -- 100 --senaryo magara,orman`; yapay zekâ yenilenen hedefe ateş/asit tercih eder, 0 HP'de yenilenmeyi bekleyen Trol'e ateş/asitle son vuruş yapar; 6+ seviyede tur sınırı 30 (önce 20). Galibiyet %, parantezde beraberlik (tur sınırı). Önceki değerler Kuyruk 41 tablosunda.

| Parti | Seviye | Zorluk | Mağara | Orman | Ort. | Önce (Mağara / Orman beraberlik) |
|---|---|---|---|---|---|---|
| klasik | 7 | Normal | 93% (z1) | 75% (z4) | **84%** | z7 / z10 |
| karma | 7 | Normal | 61% (z4) | 36% (z2) | **49%** | z15 / z13 |
| ates | 7 | Normal | 90% (z1) | 82% (z1) | **86%** | z5 / z3 |
| klasik | 7 | Kolay | 94% (z2) | 80% (z2) | **87%** | z11 / z9 |
| karma | 7 | Kolay | 72% (z2) | 59% (z1) | **66%** | z8 / z15 |
| ates | 7 | Kolay | 96% (z1) | 93% | **95%** | z6 / z3 |
| klasik | 9 | Normal | 51% (z4) | 49% | **50%** | z18 / z12 |
| karma | 9 | Normal | 44% (z18) | 37% (z5) | **41%** | z47 / z26 |
| ates | 9 | Normal | 66% (z1) | 60% (z1) | **63%** | z11 / z7 |
| klasik | 9 | Kolay | 34% (z1) | 54% (z5) | **44%** | z23 / z18 |
| karma | 9 | Kolay | 61% (z18) | 47% (z21) | **54%** | z48 / z38 |
| ates | 9 | Kolay | 85% (z1) | 80% (z2) | **83%** | z16 / z4 |

**Sonuç:** beraberlikler 7. seviyede neredeyse bitti, 9. seviyede karma partide yarıya indi (Mağara z47 → z18). Beraberliğin bir kısmı galibiyete, bir kısmı yenilgiye döndü: 9. seviye klasik Mağara Normal %74 → %51, Kolay %70 → %34 (Kolay listesi Normal'den zayıf olduğu hâlde düşük; drider + iki trol, 30 turda parti tükeniyor). Aralık dışı: klasik 9 Kolay Mağara %34 ve ates 7 Kolay %95 (karar bekliyor, sabah raporu).

## Kuyruk 41 — Üst seviye (7, 9) (2026-11-01)

`npm run sim:a2 -- 100 [--parti a2-klasik] [--seviye 7] [--zorluk kolay|normal] [--senaryo col,kale]`; "Üst seviye" açık, 100 tohum, dört senaryo (Çöl, Kale, Mağara, Orman), iki taraf da yapay zekâ, 20 tur sınırı (beraberlik = galibiyet değil, parantezde zN). Partiler `data/sim-partiler.json`: **klasik** Fighter + Cleric + Rogue + Wizard (bor, tavi, sela, mira), **karma** Paladin + Barbarian + Bard + Druid (aria, grum, lira, yara), **ates** Fighter + Sorcerer + Ranger + Cleric (dain, vex, rook, tavi). Normal listeler `data/sim-senaryolar.json` `enemies.7/9`, Kolay listeler `data/sim-a2.json`. Hedef: Normal %45–65, Kolay %70–85.

| Parti | Seviye | Zorluk | Çöl | Kale | Mağara | Orman | Ortalama |
|---|---|---|---|---|---|---|---|
| klasik | 7 | Normal | 70% | 75% (z11) | 90% (z7) | 75% (z10) | **78%** |
| karma | 7 | Normal | 21% (z1) | 76% (z4) | 58% (z15) | 34% (z13) | **47%** |
| ates | 7 | Normal | 75% | 100% | 84% (z5) | 78% (z3) | **84%** |
| klasik | 7 | Kolay | 95% | 83% (z11)* | 87% (z11) | 84% (z9) | **87%** |
| karma | 7 | Kolay | 74% | 88% (z2)* | 70% (z8) | 57% (z15) | **72%** |
| ates | 7 | Kolay | 94% | 100%* | 91% (z6) | 91% (z3) | **94%** |
| klasik | 9 | Normal | 78% | 84% (z2) | 74% (z18) | 65% (z12) | **75%** |
| karma | 9 | Normal | 56% | 79% (z6) | 36% (z47) | 30% (z26) | **50%** |
| ates | 9 | Normal | 80% | 100% | 63% (z11) | 55% (z7) | **75%** |
| klasik | 9 | Kolay | 97% | 93% (z3) | 70% (z23) | 74% (z18) | **84%** |
| karma | 9 | Kolay | 98% | 97% (z2) | 47% (z48) | 42% (z38) | **71%** |
| ates | 9 | Kolay | 100% | 100% | 81% (z16) | 78% (z4) | **90%** |

\* Kale Kolay 7 son listeyle (şövalye 1 → 2) yeniden ölçüldü; diğer hücreler aynı listelerle.

**Üç parti ortalaması:** Normal 7 %70, Normal 9 %67 (hedefin biraz üstü); Kolay 7 %84, Kolay 9 %82 (hedefte).

**Aralık dışı satırlar (karar bekliyor):**
- **Partiler arası fark** liste ayarıyla kapanmıyor: ates ve klasik her yerde hedefin üstünde (Normal %75–84), karma hedefin altında/sınırda (Normal %47–50). Ates Kolay 7 %94 (> %90). Ortak listeyi ates için zorlaştırmak karmayı %10'lara indiriyor (deneme: Kolay 7 Çöl'e +1 Giant Scorpion → ates %84, karma **%34**; geri alındı).
- **Kale** her seviyede kolay (ates %100); asker listeleri çok altıgende tek tek ölüyor.
- **Mağara/Orman beraberlikleri:** trol/drider rejenerasyonu ve karma partinin düşük hasarı yüzünden 20 tur sınırı (9. seviye karma Mağara z47). Tur sınırı ya da rejenerasyon durdurma (ateş/asit) yapay zekâsı ayrı iş.
- Mağara 7 Normal listesi yerleşim sınırı yüzünden en çok 8 canavar (Ghast çıkarıldı).

**Regresyon:** Üst seviye kapalı (1/3/5 partileri) — seviye 3 Çöl, Kale Baskını, Mağara, Orman, K40 öncesi (b94800e) ile birebir aynı.

## Kuyruk 36 — Hapishane Adası (2026-11-01)

`npm run sim:hapishane -- 100 [--kolay] [--parti buyucu]`; 3. seviye, Serüven katmanı uçtan uca (emanet, tasma, doğaçlama silahlar, mahkûm ve hücre arkadaşı NPC, alarm takviyesi, kısa ceza). Yapay zekâ her düğümde savaşır (gizlenmez): alarm her düğümde verilir (ort. 2), takviye en çok 1 Guard — oyuncu için en kötü durum.

| Parti, zorluk | Hücre bloğu (Perde 1) | Dış halka | Müdür kulesi (isteğe bağlı) | İskele | Zincir (kaçış) |
|---|---|---|---|---|---|
| Standart, Normal (100) | 100% | 81% | 78% | 77% | **62%** (hedef 55–65) |
| Standart, Kolay (100) | 100% | 90% | 83% | 99% | **89%** (hedef 75–85; +4) |
| Büyücü, Normal (50; görsel öncesi zemin) | 98% | 94% | 60% | 91% | 86% |

Görseller gelince zemin görsellerden yeniden okundu (`scripts/k36-hapishane.py`); son ölçüm bu zeminle: dış halka 4 Guard, iskele 2 Guard (3. seviye).

Ayar geçmişi (3. seviye): iskele 2 Guard + Warrior Veteran + 2 takviye → zincir %5; 3 Guard + 1 takviye → %45; 2 Guard + Bandit → %46; 2 Guard + 1 takviye → %66 (yer tutucu zemin); görsel zemininde %69 → dış halka 3 → **4 Guard: %62**. Büyücü partisi tasmaya rağmen Perde 1'i geçiyor: hücre arkadaşı (Tough) değiştirilmedi.

## Kuyruk 24b — Ork Kampı sürekli takviye (2026-10-31)

`npm run sim:tek -- 20 orman-ork --seviye N` (parti standart, gündüz; 4. seviye 5. seviye listesiyle). Kapalı: `KURAL_KAPALI=hornReinforce` (K24 tek seferlik boynuz). Ayar yapılmadı.

| Ork Kampı | 3. sv | 4. sv | 5. sv |
|---|---:|---:|---:|
| Sürekli takviye açık | 90% (9,3 tur) | 10% (10,9 tur) | 100% (5,2 tur) |
| Kapalı | 100% | – | 100% |

Aralık dışı: 4. seviye %10. Sim partisi çadırlara saldırmaz; takviye üst sınıra (12) ya da savaş sonuna dek sürer.

## Kuyruk 24 — Orman mekanikleri hızlı ölçüm (2026-10-31)

`npm run sim -- 20 orman orman-heykel orman-oduncu orman-ork orman-kemik orman-magara --seviye N` (parti standart, gündüz; 4. seviye 5. seviye listesiyle). Kapalı: `KURAL_KAPALI=waterfall,hornAlarm,tentFire,wind,treeFell,bridgeBreak,boneRise,vineTrap,logCover`. Ayar yapılmadı (yalnızca rapor).

| Harita | 3. sv | 4. sv | 5. sv | Kapalı 3. sv | Kapalı 5. sv |
|---|---:|---:|---:|---:|---:|
| Dere Kenarı (orman) | 95% | 10% | 70% | 100% | 75% |
| Heykel Gölü | 100% | 100% | 100% | 100% | 100% |
| Oduncu Kampı | 100% | 100% | 100% | 100% | 100% |
| Ork Kampı | 100% | 80% | 100% | 100% | 100% |
| Kemik Açıklığı | 90% | 95% | 100% | 100% | 100% |
| Heykel Mağarası | 100% | 100% | 100% | 100% | 100% |

Aralık dışı: Dere Kenarı 4. seviye %10 (5. seviye listesi), Ork Kampı 4. seviye %80; diğerleri hedefin üstünde (%100). Sim partisi Orman nesnelerini kullanmaz.

## Kuyruk 23 — Orman paketi hızlı ölçüm (2026-10-31)

`npm run sim:tek -- 20 orman-heykel orman-oduncu orman-ork orman-kemik --seviye 3|5`, parti standart, gündüz varyantı. Ayar yapılmadı (görev: yalnızca rapor). **Aralık dışı** (hedef %60–80): hepsi %100.

| Senaryo | 3. sv XP | 3. sv kazandı / ort. tur | 5. sv XP | 5. sv kazandı / ort. tur |
|---|---:|---:|---:|---:|
| Heykel Gölü (su ve pusu) | 950 | 100% / 3.6 | 2050 | 100% / 3.2 |
| Oduncu Kampı (köprü boğazı) | 750 | 100% / 3.9 | 1775 | 100% / 3.9 |
| Ork Kampı (ork akını) | 1300 | 100% / 6.0 | 2950 | 100% / 4.7 |
| Kemik Açıklığı (ölümsüz + orman canavarı) | 800 | 100% / 4.3 | 2200 | 100% / 3.7 |

## Kuyruk 21 D6 — Derinlikler seferi (dallanan), 5. ve 7. seviye (2026-10-31)

`npm run sim:zincir -- 20 --sefer derinlikler --seviye 5 --dal mantar|lav [--zorluk kolay]`, parti standart (5 kişi), 20 tohum; hedef Normal 45–65%, Kolay 70–85%. Mantar dalı 6 savaş (karakol, mezar, mantar, meşale, yürüyen merdiven, hazine), lav dalı 3 savaş (karakol, mezar, lav). Arada Dinlenme düğümü (yalnızca kısa dinlenme) ve tuzaklı sandık (anlatım, savaşsız).

| Deneme | Değişiklik | 5. sv Normal mantar / lav |
|---|---|---:|
| 0 (ilk listeler) | — | 95% / 95% |
| 1 | bütün düğümler ≈ +%40–60 XP; lav'a fire elemental | 45% / 90% |
| 2 | lav: magmin 3 + azer sentinel 2 + fire elemental; hazine hafifledi (wight 1) | 60% / 80% |
| 3 (son) | lav'a hell hound | **60% / 55%** |

**Son durum (deneme 3 listeleri):**

| Seviye, zorluk | Mantar dalı | Lav dalı | Not |
|---|---:|---:|---|
| 5, Normal | **60%** | **55%** | hedefte |
| 5, Kolay | 90% | 65% | **aralık dışı** (hedef 70–85; deneme hakkı bitti) |
| 7, Normal | 85% | 85% | **aralık dışı**; 7. seviye parti verisi eksik (`data/sim-partiler.json` yalnızca 5. seviyeye dek seçim içeriyor; 6–7. seviye yuvaları boş) |

Durak başına ölüm (5. sv Normal, mantar): 0.05 / 0.05 / 0.00 / 0.05 / 0.30 / 0.15; lav: 0.05 / 0.05 / 0.50.

**Son listeler (5. / 7. seviye):** karakol bandit 6, bandit-captain 2, skeleton 4, ghoul 2 / bandit 4, bandit-captain 2, skeleton 4, ghoul 3; mezar skeleton 4, zombie 4, ghast 2, wight 1 (ikisi de); mantar ettercap 2, giant-spider 3, violet-fungus 2, shrieker-fungus 1 (ikisi de); lav magmin 3, azer-sentinel 2, fire-elemental 1, hell-hound 1 / magmin 2, azer-sentinel 1, fire-elemental 1; meşale (sefer düğümü) ghoul 2, ghast 2, skeleton 4 / ghast 2, wight 1, skeleton 4, ghoul 1; yürüyen merdiven ghast 3, skeleton 4, wight 1 / ghast 3, wight 2, skeleton 2; hazine (sefer düğümü) wight 1, ghast 2, skeleton 3 / mummy 2, wight 1, ghast 2.

**Yürüyen merdiven (tek savaş, 5. sv, 20 tohum):** önce %85 (3 berabere: üst sahanlığa çıkan Ghast); yürüyen basamaktan yukarı çıkış ve yukarı atlayış yasaklanınca %100. `npm run sim:tek -- 30 dungeon-merdiven derin-merdiven --seviye 5`: eski merdiven 93%, yürüyen 90% (düzeltmeden önce).

## Kuyruk 19B V6 — "Dinlenme" düğümü (yalnızca kısa dinlenme) ve asıl kartlara doğru düşmanlar (2026-10-31)

"Kül Kampı" uzun dinlenme açtığı için sefer fazla kolaydı (Normal %73–78). Düğüm "Dinlenme" oldu (kimlik `kamp`): 1 saat yürüyüş, varış ≈10:00–12:00 (son uzun dinlenmeden 16 saat dolmaz, uzun dinlenme açılmaz); bir kez sınıra sayılmayan kısa dinlenme (`kisaDinlenme`; SRD: 1 saat, Hit Dice). 60 tohum, parti standart; hedef Normal 45–65%, Kolay 70–85%.

| Deneme | Değişiklik | 3. sv Normal / Kolay | 5. sv Normal / Kolay |
|---|---|---:|---:|
| 1 | tapınak +1 okçu (3/4 scout), köprü 3 skeleton (3. sv), demirhane +1 scout, ejder 2 kobold / 1 hell hound | 20% / 57% | **48% / 83%** |
| 2 | 3. sv: köprü 2 skeleton, demirhane 3 scout + 1 cultist + 1 mephit | 27% / 67% | — |
| 3 (son) | 3. sv ejder eşlikçisi 1 kobold | **50% / 80%** | — |

**Son durum: dört satır da hedefte.** Durak başına ölüm (3. sv Normal): salon 0.03, tapınak 0.38, köprü 0.12, demirhane 0.27, ejder 0.05.

**Son listeler:**

| Düğüm | 3. seviye | 5. seviye |
|---|---|---|
| Salon (6–8 küçük + 2 orta) | cultist 4, skeleton 2, cultist-fanatic 2 | cultist 4, skeleton 3, cultist-fanatic 2 |
| Tapınak (okçular + 2 barut varili haritada) | scout 3, cultist 2, magma-mephit 1, cultist-fanatic 1 | scout 4, cultist-fanatic 1, magma-mephit 2, hell-hound 1 |
| Köprü (kule + geçit) | skeleton 2, magmin 1, scout 2 | skeleton 4, minotaur-skeleton 1, magmin 1, scout 2 |
| Demirhane (menzilli ağırlıklı) | scout 3, cultist 1, magma-mephit 1 | scout 4, cultist-fanatic 2, magmin 1, priest 1 |
| Ejder | Red Dragon Wyrmling (uyuyor) + kobold-warrior 1 | Red Dragon Wyrmling (uyuyor) + hell-hound 1 |

**Tek savaş (dinlenmiş parti, 60 tohum):**

| Harita | 3. sv kazandı | ölen PC | 5. sv kazandı | ölen PC |
|---|---:|---:|---:|---:|
| Işınlanma Salonu | 98% | 0.03 | 100% | 0.00 |
| Lav Tapınağı | 97% | 0.33 | 88% | 0.57 |
| Kanyon Köprüsü | 100% | 0.02 | 100% | 0.07 |
| Volkanik Demirhane | 100% | 0.00 | 100% | 0.00 |
| Ejder Yuvası (ortak senaryo, asıl eşlikçilerle: 2 hell hound, 2 magmin, 2 kobold / wyvern, hell hound, 2 magmin) | 73% | 0.80 | 82% | 0.97 |

## Kuyruk 19 V6 — Volkan Seferi'ne dinlenme durağı (2026-10-31)

Köprü ile demirhane arasına "Kül Kampı" (`kind: rest`, 13 saat yürüyüş; varış 22:00, uzun dinlenme açık). 60 tohum, parti standart. Hedef: Normal 45–65%, Kolay 70–85%.

| Deneme | Demirhane | Ejder eşlikçisi (3. / 5. sv) | 3. sv Normal / Kolay | 5. sv Normal / Kolay |
|---|---|---|---:|---:|
| Kamp eklendi, listeler V5 | V5 (hafif) | 1 kobold / 1 hell hound | 87% / 90% | 88% / 93% |
| 1 | asıl liste | ortak senaryo (2 hell hound, 2 magmin, 2 kobold / wyvern, hell hound, 2 magmin) | 0% / 3% | 32% / 47% |
| 2 | V5 (hafif) | 1 hell hound + 1 kobold / 1 hell hound + 1 magmin | 30% / 43% | **73%** / 85% |
| 3 (son, yalnızca 3. sv) | V5 (hafif) | 2 kobold / — | **78%** / 85% | — |

**Son durum:** 3. sv Normal %78 / Kolay %85, 5. sv Normal %73 / Kolay %85. **Normal iki seviyede de aralığın üstünde (aralık dışı, bırakıldı).** Ejder savaşı eşlikçiye çok duyarlı: 3. sv'de bir hell hound bitirmeyi %78'den %30'a düşürüyor. Kamp öncesi üç savaş (salon, tapınak, köprü) değişmedi; ölümlerin çoğu tapınakta (durak başına 0.42).

## Kuyruk 18 V5 — Volkan Seferi (2026-10-31)

Parti standart, 4 kişi. Seferde dinlenme yeri yok: beş savaş uzun dinlenmesiz (yalnızca kısa dinlenme ve iksir). Bu yüzden zincir, tek savaşlardan çok daha zor. Ayar yalnızca düşman sayısı/bileşimiyle yapıldı: `sefer-*` senaryoları (`data/sim-senaryolar.json`) ve ejder düğümünün `dusmanlar` alanı (`data/seferler.json`; ortak `volkan-ejder-wyrmling` senaryosu değişmedi). Komut: `npm run sim:zincir -- 60 --sefer volkan --seviye 3 --zorluk normal`.

**Zincir (son ayar, 60 tohum).** Hedef: Normal 45–65%, Kolay 70–85%.

| Seviye | Zorluk | Bitirme | Ort. kazanılan savaş | Durak başına ölüm (salon / tapınak / köprü / demirhane / ejder) | Kalan slot | Kalan HP zarı |
|---|---|---:|---:|---|---:|---:|
| 3 | Normal | 53% | 3.97/5 | 0.03 / 0.42 / 0.05 / 0.22 / 0.07 | 51% | 31% |
| 3 | Kolay | 83% | 4.57/5 | 0.03 / 0.40 / 0.03 / 0.07 / 0.22 | 45% | 11% |
| 5 | Normal | 63% | 4.37/5 | 0.00 / 0.42 / 0.08 / 0.18 / 0.25 | 49% | 35% |
| 5 | Kolay | **90%** (aralık dışı) | 4.75/5 | 0.00 / 0.42 / 0.12 / 0.10 / 0.45 | 44% | 14% |

5. seviye Kolay hedefin üstünde: Kolay'da baygınlar sonraki durakta 1 HP ile kalkar ve kısa dinlenme sınırsızdır; Normal'i bozmadan düşürmek için düşman ayarı yetmiyor. Bırakıldı.

**İlk ölçüm (ayar öncesi, 30 tohum):** 3. sv Normal 0% / Kolay 0%, 5. sv Normal 0% / Kolay 0% (tapınakta ve demirhanede kopuyordu).

**Tek savaş (son listeler, 40 tohum, dinlenmiş parti):**

| Harita | 3. sv kazandı | 3. sv ölen PC | 5. sv kazandı | 5. sv ölen PC |
|---|---:|---:|---:|---:|
| Işınlanma Salonu | 100% | 0.03 | 100% | 0.00 |
| Lav Tapınağı | 100% | 0.38 | 98% | 0.38 |
| Kanyon Köprüsü | 100% | 0.00 | 100% | 0.03 |
| Volkanik Demirhane | 100% | 0.00 | 100% | 0.00 |
| Ejder Yuvası (ortak senaryo, sefer eşlikçisiz) | 70% | 0.85 | 85% | 0.97 |

**Ayar geçmişi:** (1) bütün sefer listeleri küçültüldü; (2) köprü ve demirhane (3. sv) küçültüldü; (3) tapınak fanatiksiz + ejder 5. sv yalnız magmin (5. sv %80/%93, fazla kolay); (4) ejder eşlikçisi 3. sv 1 kobold, 5. sv 1 hell hound; (5) 3. sv 1 kobold + 1 magmin denendi (%20, magmin patlaması ölümcül), geri alındı; tapınağa fanatik geri döndü. Son listeler:

| Düğüm | 3. seviye | 5. seviye |
|---|---|---|
| Salon | cultist 4, skeleton 2, cultist-fanatic 2 | cultist 4, skeleton 3, cultist-fanatic 2 |
| Tapınak | scout 2, cultist 2, magma-mephit 1, cultist-fanatic 1 | scout 3, cultist-fanatic 1, magma-mephit 2, hell-hound 1 |
| Köprü | skeleton 2, magmin 1, scout 2 | skeleton 4, minotaur-skeleton 1, magmin 1, scout 2 |
| Demirhane | scout 2, cultist 2, magma-mephit 1 | scout 3, cultist-fanatic 2, magmin 1, priest 1 |
| Ejder | Red Dragon Wyrmling (uyuyor) + kobold-warrior 1 | Red Dragon Wyrmling (uyuyor) + hell-hound 1 |

## Kuyruk 16 K16E — kural sürümü 2 (SRD durum düzeltmeleri): önce/sonra (2026-10-31)

30 tohum, 3. seviye; "önce" kural sürümü 1 (`KURAL_SURUMU=1`, HEAD ile bit bit aynı), "sonra" sürüm 2 (yeni savaşların varsayılanı). Ayar yapılmadı.

| Parti | Senaryo | Parti kazandı | Ort. tur | Ort. ölen PC |
|---|---|---|---|---|
| standart | Çöl — Gündüz | 100% → 100% | 9.0 → 9.0 | 0.03 → 0.03 |
| standart | Orman | 100% → 100% | 5.5 → 5.5 | 0.07 → 0.07 |
| standart | Kale — Gündüz | 93% → 93% | 8.8 → 8.8 | 0.53 → 0.53 |
| standart | Mağara — karanlık | 80% → 80% | 7.1 → 7.1 | 0.40 → 0.40 |
| monk | Çöl — Gündüz | 77% → 83% | 8.5 → 8.1 | 0.43 → 0.33 |
| monk | Orman | 77% → 77% | 5.8 → 5.7 | 0.43 → 0.37 |
| monk | Kale — Gündüz | 97% → 97% | 6.3 → 6.3 | 0.33 → 0.30 |
| monk | Mağara — karanlık | 60% → 63% | 6.7 → 6.7 | 0.57 → 0.53 |
| rogue | Çöl — Gündüz | 80% → 80% | 8.5 → 8.5 | 0.23 → 0.23 |
| rogue | Orman | 73% → 73% | 5.7 → 5.7 | 0.27 → 0.27 |
| rogue | Kale — Gündüz | 97% → 97% | 6.4 → 6.4 | 0.07 → 0.07 |
| rogue | Mağara — karanlık | 73% → 73% | 7.2 → 7.1 | 0.40 → 0.37 |

- Standart parti dört senaryoda değişmedi (Prone/Frightened bu partide ve düşman listelerinde nadir).
- Monk partisi: Çöl %77 → %83, Mağara %60 → %63 (Open Hand Technique'in Topple'ı: yerdeki hedefe bitişikten avantaj iki sürümde de; değişen, partinin bitişikten menzilli saldırısının dezavantajdan avantaja dönmesi ve 10 ft erişimli yakın dövüşün avantajdan dezavantaja dönmesi). Sapma 30 tohumun gürültüsü (±9) içinde.
- Rogue partisi: yalnızca Mağara'da tur/ölüm değerlerinde küçük oynama (Cunning Strike Trip nadiren tutuyor).
- Yeni baz: bu tablodaki "sonra" sütunu; eski tablolar sürüm 1'in değerleri olarak geçerli.

## Kuyruk 16 K16D — yapay zekâ hedef paketi: Kale Baskını (2026-10-31)

30 tohum, standart parti, alarm 6 tur, yapay zekâ gizlenmesi açık; hücre: hobgoblin kalesi / insan muhafızlar kazanma. Ayar yapılmadı.

| Durum | 3. seviye (hedef %35–55) | 5. seviye (hedef %70–90) |
|---|---|---|
| K15A (önce) | 40% / 57% | 93% / 80% |
| + taşıyıcı/çıkış kesme ve barut fıçısı (devriye rotası yok) | 60% / 60% | 97% / 83% |
| + devriye rotası (avluda 4 nokta, 1 tur durak) — **uygulanan** | **53% / 50%** | **87% / 80%** |

- Rotasız ara satır partiyi güçlendiriyor (düşmanlar kuleye en yakın kahramanı kovalarken öbürlerini bırakıyor); devriye avluda yürüyüp partiyi erken fark ettiği için rota eklenince dört değer de hedef aralıkta.
- Eski senaryolar (Çöl, Orman, Kale, Mağara; 3. seviye, 20 tohum) bit bit aynı.

## Kuyruk 15 K15B — yolculuk zinciri: dinlenme kuralı ve Mağara (2026-10-31)

30 tohum, standart parti, 3. seviye, "Kuzey yolu: ilk gün". Hedef Kolay %70–85, Normal %45–65 (TASARIM tek aralık %70–85 veriyordu; iki zorluk için kullanıcının yedek aralığı). (a) yol süreleri: kamp → mağara 5 sa, mağara → han 6 sa (handa 16 saat dolar, SRD 5.2.1 uzun dinlenme); (b) Mağara'da bir bugbear eksik; (c) ikisi.

| Seçenek | Zorluk | Bitirme | Kazanılan savaş | Ölüm (ort.) | Uzun dinlenme (ort.) |
|---|---|---|---|---|---|
| mevcut | Normal | 17% | 1.80/3 | 0.90 | 0.0 |
| mevcut | Kolay | 60% | 2.27/3 | 0.77 | 0.0 |
| a | Normal | 43% | 2.07/3 | 0.70 | 0.6 |
| a | Kolay | 53% | 2.20/3 | 0.63 | 0.7 |
| b | Normal | 23% | 2.10/3 | 1.03 | 0.0 |
| b | Kolay | 43% | 2.30/3 | 1.07 | 0.0 |
| **c** | **Normal** | **63%** | 2.50/3 | 0.63 | 0.9 |
| **c** | **Kolay** | **80%** | 2.67/3 | 0.60 | 0.9 |

- **Seçim: (c)**; tek başına (a) ve (b) hedefe ulaşmıyor. Uzun dinlenme 1'in altında: handa partinin bir kısmı ölü varılan tohumlarda dinlenme yok sayılmıyor ama savaş zaten kaybedilmiş.
- Kolay (a) %53 < mevcut %60: Kolay'da kısa dinlenme kapalı ve 30 tohumun gürültüsü (±9 puan).
- Yolculuk bayrağı varsayılan kapalı; motor testleri ve replay değişmedi.

## Kuyruk 15 K15A — Kale Baskını matrisi: alarm sayacı × yapay zekâ gizlenmesi (2026-10-31)

30 tohum, normal kip, standart parti; hücre: hobgoblin kalesi / insan muhafızlar kazanma. Hedef 3. seviye %35–55, 5. seviye %70–90. Ölçüm `npm run sim:tek -- 30 kale-baskini kale-baskini-muhafiz --seviye N --alarm-tur T --yz-gizlen acik|kapali`.

| Alarm sayacı | Gizlenme | 3. seviye | 5. seviye | Hedeften sapma (puan) |
|---|---|---|---|---|
| 6 | kapalı | 7% / 13% | 67% / 60% | 28 + 22 + 3 + 10 = 63 |
| 6 | **açık** | **40% / 57%** | **93% / 80%** | **0 + 2 + 3 + 0 = 5** |
| 7 | kapalı | 7% / 20% | 80% / 70% | 28 + 15 + 0 + 0 = 43 |
| 7 | açık | 53% / 67% | 93% / 87% | 0 + 12 + 3 + 0 = 15 |
| 8 | kapalı | 23% / 33% | 93% / 80% | 12 + 2 + 3 + 0 = 17 |
| 8 | açık | 60% / 73% | 93% / 90% | 5 + 18 + 3 + 0 = 26 |

- **Seçim: alarm 6 tur, gizlenme açık** (yalnızca sayaç değişti: 8 → 6, `data/alarm.json` `failRounds`). Hiçbir hücre dört değerin hepsini aralığa sokmuyor; en yakını bu (insan muhafızlar 3. seviye +2, hobgoblin 5. seviye +3; ikisi de 30 tohumun gürültüsü içinde, ±9 puan).
- Gizlenme koşulunu daraltmak gerekmedi: gizlenme kapalı her satır 3. seviyede aralığın çok altında.
- Hobgoblin kalesi 5. seviye gizlenmeli bütün hücrelerde %93: sayaç bu satırı oynatmıyor (parti 6 turdan önce bitiriyor). İstenirse liste ayarı (5. seviye) ayrı görev.
- Eski senaryolar bit bit aynı (Çöl, Orman, Kale; aşağıdaki regresyon).

## Kuyruk 14 Y4 — yolculuk zinciri: "Kuzey yolu: ilk gün" (2026-10-31)

`npm run sim:zincir -- 30 [--zorluk]`, standart parti, 3. seviye, 5 durak (Orman, kamp, Mağara, han, Kale; 3 savaş, aralarda yalnızca kısa dinlenme: güzergâh 06:00–19:00 sürdüğü için 16 saat kuralıyla uzun dinlenme yok). Dinlenme politikası: savaştan sonra yaralı varsa kısa dinlenme (hak varsa, HP zarı %80'e), yarı HP altındakine iksir.

| Zorluk | Bitirme | Ort. kazanılan savaş | Durak başına ölüm (O / M / K) | Durak başına düşmüş | Kalan slot | Kalan HP zarı | Kısa dinlenme |
|---|---:|---:|---|---|---:|---:|---:|
| Normal | **17%** | 1,80/3 | 0,07 / 0,43 / 0,40 | 0,73 / 2,37 / 1,83 | 47% | 45% | 1,7 |
| Kolay | **60%** | 2,27/3 | 0,07 / 0,37 / 0,33 | 0,73 / 2,23 / 0,80 | 46% | 38% | 2,5 |

- Hedef (TASARIM karar 5) %70–85; ikisi de altında. Ayar yapılmadı.
- Darboğaz ikinci savaş: Mağara (karanlık; tek başına %84) yıpranmış partiyle durak başına 2,4 düşmüş. Kısa dinlenme sınırı 2 ve günde uzun dinlenme olmaması, düşenlerin (0 HP) bir sonraki savaşa giremeyip HP zarıyla kalkmasını gerektiriyor.
- Öneriler (tek değişiklikle yeniden ölçülmeli): (a) güzergâhta Mağara yerine daha hafif bir karşılaşma ya da Mağara'nın 3. seviye listesinin 1. seviye listesi; (b) ilk gün güzergâhında hanı uzun dinlenme yeri yapmak (saat kuralı için yürüyüş süreleri ya da "gece konaklama" düğümü); (c) Normal'de kısa dinlenme sınırını 3'e çıkarmak.

## Kuyruk 14 K14A — Kale Baskını: alarm sayacı 8 tur, yapay zekâ gizlenmesi ve kapı açma (2026-10-31)

30 tohum, normal kip (alarm tetikleri açık), standart parti. Değişiklikler: alarm sayacı 6 → 8 tur (`data/alarm.json` `failRounds`); parti yapay zekâsı sızma haritasında gözcü yakınken gizlenir ve gizli ilerler (SRD Hide: yürümek gizlenmeyi bozmaz, yalnızca grup haritalarında); düşman yolundaki kapalı kapıyı açar.

| Seviye | Senaryo | K13 (6 tur, gizlenmesiz) | K14A | Beklenen |
|---|---|---|---|---|
| 3 | Hobgoblin kalesi | 7% | **60%** / 9,1 tur, ölüm 13% | 35–55% |
| 3 | İnsan muhafızlar | 13% | **73%** / 8,7 tur, ölüm 7% | 35–55% |
| 5 | Hobgoblin kalesi | 67% | **93%** / 5,9 tur | 70–90% |
| 5 | İnsan muhafızlar | 60% | **90%** / 6,3 tur | 70–90% |

- Aralık dışı: 3. seviye iki senaryoda da üstte (+5 ve +18 puan), 5. seviye hobgoblinde +3. Ayar yapılmadı.
- Öneri (ilk deneme sırasıyla): sayacı 7 tura indirmek; ya da devriyeye bir gözcü daha (kule grubu 3 kişi); ya da habersiz görüşü 60 → 80 ft. 5. seviye için tek değişiklik yeter gibi görünüyor; 3. seviye insan muhafızlarda gizlenme çok etkili (guard'ların pasif Algısı düşük).
- Eski senaryolar (Çöl, Orman, Kale, Taverna; 3. seviye, 30 tohum) K14A öncesiyle bit bit aynı.

## Görev KB — Kale Baskını, alarmın iki ucu ve yüzeyler (2026-10-31)

30 tohum, `sim:tek` (`--alarm yok|hemen`, `--yuzey-kapali`). Hedef: any(iç kapıyı kır, kuzeydoğu kulesine çık); başarısızlık alarmdan 6 tur sonra. "Sessiz giriş" = alarm tetikleri kapalı (`--alarm yok`); "sayaçsız zorluk ölçümü" (eski adı "tam alarm") = bütün gruplar baştan alarmda (`--alarm hemen`; alarm olayı olmadığı için sayaç işlemez: saf savaş zorluğu); "normal" = tetikler açık (yapay zekâ gizlenmediği için devriye ilk turda görür, sayaç 1. turda başlar).

| Parti, seviye | Senaryo | Sessiz giriş | Sayaçsız zorluk ölçümü (tam alarm) | Normal |
|---|---|---|---|---|
| standart 3 | Hobgoblin kalesi (1750 XP) | 100% / 6,8 tur | 87% (berabere 3%) / 10,9 tur, en az 1 ölüm 23% | 7% / 6,9 tur |
| standart 3 | İnsan muhafızlar (1700 XP) | 100% / 6,3 | 83% (berabere 10%) / 10,1, ölüm 17% | 13% / 6,8 |
| standart 5 | Hobgoblin kalesi (3600 XP) | 100% / 4,6 | 100% / 3,6 | 67% / 4,9 |
| standart 5 | İnsan muhafızlar (3100 XP) | 100% / 4,6 | 100% / 5,3 | 60% / 5,3 |

Yüzeyler (büyücü partisi, 5. seviye, normal alarm):

| Senaryo | Yüzey açık | Yüzey kapalı |
|---|---|---|
| Hobgoblin kalesi | 60% / 4,4 tur | 60% / 4,9 tur |
| İnsan muhafızlar | 80% / 4,3 | 70% / 4,8 |

- Aralık dışı: 3. seviyede normal kip %7–13 (alarm sayacı 6 tur, kule 7+ turda); 5. seviyede tam alarm %100 (kolay). Ayar yapılmadı (hafif doğrulama kuralı); öneriler Karar bekleyenlerde: alarm sayacı 3. seviyede 8 tur ya da kule hedefi daha yakın; yapay zekânın gizlenmesi gelince normal kip yeniden ölçülmeli.
- Yüzeyler büyücü partisini yavaşlatmıyor; insan muhafızlarda +10 puan (yağ/fıçı + ateş), fark 30 tohumda gürültü sınırında.

## Görev K13B — yapay zekâ buhar cezası, Stinking Cloud yüzeyi (2026-10-31)

5. seviye, 50 tohum; "Y1" = Y1 sonrası (`eb341eb`), "K13B" = buhar cezası (0,5) + Stinking Cloud zehir bulutu yüzeyi. Ayar yapılmadı.

| Senaryo | Parti | Y1 öncesi | Y1 | K13B |
|---|---|---|---|---|
| Orman | standart | 78 / 0 / 5,8 | 78 / 0 / 5,8 | 78 / 0 / 5,8 |
| Mağara — karanlık | standart | 90 / 10 / 7,5 | 82 / 16 / 9,0 | **86 / 12 / 8,6** |
| Kale — Gündüz | standart | 96 / 2 / 8,2 | 94 / 2 / 8,0 | 96 / 2 / 8,1 |
| Orman yolu — pusu | standart | 98 / 2 / 5,6 | 100 / 0 / 5,2 | 100 / 0 / 5,1 |
| Orman | büyücü | 100 / 0 / 3,5 | 100 / 0 / 3,5 | 100 / 0 / 3,4 |
| Mağara — karanlık | büyücü | 92 / 8 / 5,4 | 92 / 8 / 4,9 | **84 / 16 / 6,1** |
| Kale — Gündüz | büyücü | 98 / 2 / 5,0 | 98 / 2 / 5,0 | 98 / 2 / 4,8 |
| Orman yolu — pusu | büyücü | 100 / 0 / 3,7 | 100 / 0 / 3,9 | 100 / 0 / 3,8 |

(kazanma % / berabere % / ort. tur)

- **Mağara/standart:** düşüşün yarısı geri geldi (82 → 86 kazanma, berabere 16 → 12; Y1 öncesi 90 / 10).
- **Mağara/büyücü:** ceza açıkken 84 / 16. Ceza etkisizken (çarpan 1) 88 / 12.
  - Büyücü partisi suda duran düşmana ateş yerine daha zayıf büyü seçiyor.
  - Fark 50 tohumda 2–4 savaş; gürültü sınırında, yine de **aralık dışı** sayıldı.
  - Öneri: ceza yalnızca dostların o hedefe bu tur saldıracağı durumlarda uygulansın.

## Görev Y1 — yüzey sistemi hızlı regresyonu (2026-10-31)

5. seviye, 50 tohum, 4 senaryo. "Eski" Y1 öncesi (`8182c58`), "yeni" Y1 (yüzey tepkimeleri açık; Lightning Bolt artık `lightning` türünde, Z2 Cutting Words dahil). Ayar yapılmadı.

| Senaryo | Parti | Eski kazanma / berabere / tur | Yeni kazanma / berabere / tur |
|---|---|---|---|
| Orman | standart | 78% / 0% / 5,8 | 78% / 0% / 5,8 |
| Mağara — karanlık | standart | 90% / 10% / 7,5 | **82% / 16% / 9,0** |
| Kale — Gündüz | standart | 96% / 2% / 8,2 | 94% / 2% / 8,0 |
| Orman yolu — eşkıya pususu | standart | 98% / 2% / 5,6 | 100% / 0% / 5,2 |
| Orman | büyücü | 100% / 0% / 3,5 | 100% / 0% / 3,5 |
| Mağara — karanlık | büyücü | 92% / 8% / 5,4 | 92% / 8% / 4,9 |
| Kale — Gündüz | büyücü | 98% / 2% / 5,0 | 98% / 2% / 5,0 |
| Orman yolu — eşkıya pususu | büyücü | 100% / 0% / 3,7 | 100% / 0% / 3,9 |

- Mağara/standart, `--yuzey-kapali` ile eskisiyle birebir aynı (90% / 10% / 7,5). Fark yüzey tepkimelerinden: mağaranın sığ su altıgenlerinde duran düşmana atılan ateş buhar (1 tur yoğun örtü) bırakıyor; görüş kesilince savaş uzuyor (berabere +6 puan).
- Diğer satırlar ±4 puan içinde (50 tohumda gürültü düzeyi).
- **Aralık dışı:** Mağara/standart kazanma −8 puan. Öneri: yapay zekâ suda duran hedefe ateş seçerken buharı hesaba katsın, ya da buhar 1 tur yerine "turun sonuna dek" sürsün. Karar bekliyor; denge değiştirilmedi.

## Görev DENGE-4: büyücü partisi (Sorcerer, Warlock, Bard, Druid + Fighter, Cleric) (30.10)

100 tohum, tüm senaryolar, `--parti buyucu` (Bor, Tavi, Vex, Mor, Lira, Yara; **6 kişi**, diğer partiler 5). Parti kazandı %; ilk ölçüm → yapay zekâ düzeltmesinden sonra (Bard: slotla ilham yok, kontrol büyüsünde en yüksek seviye önce). Ejderha satırlarında parantez içinde uyanma oranı (son ölçüm). Hedef aralık 60–80.

| Senaryo | 3. seviye | 5. seviye |
|---|---:|---:|
| Düz — haritasız | 100% | 100% |
| Çöl — Gündüz | 100% | 100% |
| Volkan | 92% | 98% → 100% |
| Volkan — uyuyan Young Red Dragon | 15% (85% uyandı) | 96% (5% uyandı) |
| Volkan — uyuyan Adult Red Dragon | 3% (98% uyandı) | 95% (5% uyandı) |
| Volkan — uyuyan Ancient Red Dragon | 3% (98% uyandı) | 95% (5% uyandı) |
| Volkan — uyuyan Red Dragon Wyrmling | 62% (92% uyandı) | 97% → 98% (85% uyandı) |
| Volkan — uyuyan Young Red, dragonWake: chance (varsayılan %2) | 8% (92% uyandı) | 91% (9% uyandı) |
| Orman | 100% | 97% → 100% |
| Orman — Gece | 100% | 97% → 100% |
| Mağara — karanlık | 100% | 91% → 93% |
| Dungeon — Koridor (meşale) | 100% | 100% |
| Dungeon — Merdiven | 92% | 95% |
| Dungeon — Hazine odası | 100% | 100% |
| Kale — Gündüz | 99% | 100% |
| Kale — Gece | 99% | 100% |
| Taverna — 4 masum ortada | 100% | 100% |
| Taverna — 4 masum düşmandan uzakta, varsayılan | 100% | 100% |
| Taverna — 8 masum düşmandan uzakta | 100% | 100% |

**Aralık dışı:** neredeyse bütün senaryolar 80 üstü (6 kişilik parti, senaryoların XP bütçesi 5 kişilik partiye göre). Uyuyan ejderha 3. seviyede (Young/Adult/Ancient) aralık altı: diğer partilerle aynı (ejderha uyanınca kazanılmaz). 5. seviyede ejderha senaryoları %91–96: parti muhafızları ejderha uyanmadan yeniyor (uyanma %5–9; standart parti Young Red 5. seviye: %75 kazanma, %25 uyanma, aynı ölçümle). Düşman listesi değiştirilmedi (kural: düzeltme denemeleri tam test turunda).

**Üye başına hasar** (teşhis: 5. seviye, Kale/Mağara/Dungeon/Volkan/Orman × 15 tohum, düşmana verilen toplam hasar; alan büyüleri hedef başına sayılır): Vex (Sorcerer) 22 029, Mor (Warlock) 7 425, Yara (Druid) 6 334, Bor (Fighter) 3 237, Tavi (Cleric) 2 849, Lira (Bard) 2 807. Karşılaştırma, standart parti aynı örneklem: Mira (Wizard) 21 927, Kael 6 497, Sela 6 022, Tavi 4 616, Bor 4 240. Sorcerer Wizard düzeyinde; Bard'ın düşük hasarı destek rolünden (Bardic Inspiration, Hypnotic Pattern, Faerie Fire).

## Gece kuyruğu 5: K11, WARLOCK, BARD, DRUID (30.10)

Hızlı regresyon, 100 tohum, parti kazandı %; her görev bir öncekinin commit'iyle karşılaştırıldı (WARLOCK `03dc696`, BARD `dabdfe1`, DRUID `5c896e3`). Üç karşılaştırmada da 16 senaryo **birebir aynı**. Yeni sınıflar denge partilerinde olmadığı için yeni parti ölçümü yapılmadı (SABAH-RAPORU "Karar bekleyenler").

| Parti / seviye | Mağara | Dungeon | Kale | Volkan |
|---|---|---|---|---|
| standart 3 | 85 | 95 | 81 | 87 |
| standart 5 | 79 | 95 | 91 | 85 |
| paladin 3 | 80 | 93 | 95 | 80 |
| paladin 5 | 69 | 84 | 87 | 95 |

Aralık dışı (60–80): standart 3 Dungeon/Kale/Volkan, standart 5 Dungeon/Kale/Volkan, paladin 3 Dungeon/Kale, paladin 5 Dungeon/Kale/Volkan (kuyruk 4'teki gibi; düzeltme "tam test turu"na kaldı).

## Görev K12: Cleric dengesinin kaynağı (30.10)

100 tohum, standart parti, parti kazandı %. "Tam": şimdiki kod; diğer sütunlar o özellik kapalıyken. Taban: CLERIC öncesi (`5d37bbe`).

| Seviye / senaryo | Taban | Tam | Channel Divinity sezgisi yok | Preserve Life yok | Divine Spark yok | Life pasifleri yok | Hazır büyüler yok |
|---|---:|---:|---:|---:|---:|---:|---:|
| 3 Mağara | 77 | 85 | 78 | 85 | 85 | 87 | 85 |
| 3 Dungeon | 89 | 95 | 90 | 96 | 95 | 95 | 95 |
| 3 Kale | 78 | 81 | 74 | 80 | 81 | 82 | 82 |
| 3 Volkan | 64 | 87 | 60 | 74 | 87 | 88 | 86 |
| 5 Mağara | 79 | 79 | 77 | 83 | 79 | 80 | 79 |
| 5 Dungeon | 82 | 95 | 84 | 92 | 95 | 95 | 95 |
| 5 Kale | 84 | 91 | 86 | 88 | 91 | 92 | 91 |
| 5 Volkan | 81 | 85 | 83 | 81 | 85 | 83 | 85 |

- Sanctuary ve Warding Bond partide yok (sıfır etki). Fark Channel Divinity'nin iki kullanımından; SRD'ye uygun, değiştirilmedi (DECISIONS.md).

## Gece kuyruğu 4: CLERIC, WIZARD, SORCERER (30.10)

Hızlı regresyon (100 tohum; Mağara, Dungeon, Kale, Volkan; parti kazandı %). Düşman listeleri değişmedi.

**CLERIC** (taban `5d37bbe` → Cleric; Life Domain'li Tavi iki partide de var: Preserve Life, Divine Spark, Disciple of Life):

| Parti / seviye | Mağara | Dungeon | Kale | Volkan |
|---|---:|---:|---:|---:|
| standart 3 | 77 → 85 | 89 → 95 | 78 → 81 | 64 → 87 |
| standart 5 | 79 → 78 | 82 → 95 | 84 → 90 | 81 → 85 |
| paladin 3 | 67 → 80 | 80 → 93 | 86 → 95 | 79 → 80 |

Paladin 5 Cleric ölçümü yarıda kaldı (bellek); CLERIC sonrası değerleri aşağıdaki tablonun ilk sütunu.

**WIZARD + SORCERER** (taban `3d4cfd4`, CLERIC sonu → Hold Person düzeltmesi sonrası):

| Parti / seviye | Mağara | Dungeon | Kale | Volkan |
|---|---:|---:|---:|---:|
| standart 3 | 85 → 85 | 95 → 95 | 81 → 81 | 87 → 87 |
| standart 5 | 78 → 79 | 95 → 95 | 90 → 91 | 85 → 85 |
| paladin 3 | 80 → 80 | 93 → 93 | 95 → 95 | 80 → 80 |
| paladin 5 | 69 → 69 | 84 → 84 | 87 → 87 | 95 → 95 |

- Düzeltmeden önce WIZARD'ın Hold Person yapay zekâsı Kale 5'te paladin partisini 87 → 68, standart partiyi 90 → 84 düşürüyordu (17 humanoid düşmana Fireball yerine tek hedefli felç). Kural ≤3 düşmanla sınırlandı (DECISIONS.md).
- Cleric kazançları büyük (özellikle Volkan 3 ve Dungeon); aralık dışı satırlar: standart 3 Volkan 87, Dungeon 95 (iki parti), Kale paladin 3 95. Düşman listesi düzeltmesi "Dungeondex öncesi tam test turu"na kaldı.
- Sorcerer denge partilerinde yok; yeni parti eklenmedi.

## Gece kuyruğu 3: K9b ve K9d (30.10)

Hızlı regresyon (önceki commit'e karşı, 100 tohum; standart ve paladin × 3./5. seviye; Mağara, Dungeon, Kale, Volkan; parti galibiyeti).

- **K9b (yukarı slot ölçekleri uygulandı: Fireball, Cure Wounds, Bless…):** 16 satırın hepsi ±2 puan içinde (en büyük: paladin 3 Mağara 68 → 66). Standart 5 Mağara'da "en az 1 ölüm" %28 → %20 (iyileştirme büyüleri yukarı slotta güçlendi).
- **K9d (eğitimsiz zırh; Tavi Chain Mail → Half Plate, AC 18 → 17):** aralık dışı iki satır:

| Parti | Seviye | Senaryo | Önce | Sonra | Fark |
|---|---:|---|---:|---:|---:|
| standart | 3 | Kale — Gündüz | %84 | %78 | −6 |
| paladin | 3 | Kale — Gündüz | %90 | %86 | −4 |

Diğer 14 satır ±3 içinde (standart 3 Mağara −3, paladin 5 Dungeon −3, Volkan −3). Neden: Cleric'in AC'si 1 düştü; Kale'de okçu düşmanlar ön sıradaki Cleric'i daha çok vuruyor. İki satır da %60–80 hedef aralığında ya da üstünde; düşman listesi değiştirilmedi (hafif doğrulama modu).

## Gece kuyruğu B3–B5 ve CILA (30.10)

Hızlı regresyon (HEAD'e karşı, 100 tohum; standart ve paladin × 3./5. seviye; Mağara, Dungeon, Kale, Volkan). B3, B4, B5: 16 satır HEAD ile birebir aynı (simülasyon partileri yeni büyüleri kullanmıyor). CILA (yapay zekâ zemin büyüleri, Haste ek eylemi, Entangle/Web eylemle kurtulma, çağrı taşıma): en büyük fark ±2 puan (standart 3 Volkan 62 → 63, Dungeon 91 → 90; paladin 5 Volkan 89 → 91). Hedef aralığı (%60–80) dışındaki satırlar CILA'dan önce de dışındaydı ve aynı kaldı: standart 3 Dungeon %90 (önce 91), Kale %83; standart 5 Dungeon %85, Kale %82, Volkan %81; paladin 3 Kale %90; paladin 5 Volkan %91 (önce 89). Düzeltme denemesi yapılmadı (kural: tam ölçüm "Dungeondex öncesi tam test turu"na).

## Görev B2: büyü alanları, geçici engel, çağırma (29.10)

Ortak motor değişti (haritada büyü alanları, hareket maliyeti ve adım tetikleri, saldırı denetiminde yoğun örtü ve rüzgâr duvarı, dokunulamaz çağrılar, tur başı/sonu alan tetikleri) ve Spike Growth alan büyüsüne dönüştü (simülasyonda Kael ve Rook'ta var). Hızlı regresyon: standart ve Paladin partileri × 3. ve 5. seviye × Mağara, Dungeon Koridor, Kale, Volkan × 100 savaş, Görev B1 commit'ine (256067c) karşı. **16 satırın hepsinde bütün sütunlar birebir aynı** (yalnızca süre farklı). Tam ölçüm yapılmadı.

## Görev B1: büyü sistemleri bölüm 1 (29.10)

Ortak motor değişti (süren etkinin yeni alanları, tur sonu etki olayları, `damageProfile`, save modunda etki avantajı, hasar cezası, süreli tekrar, ölüm turu). Hızlı regresyon: standart ve Paladin partileri × 3. ve 5. seviye × Mağara, Dungeon Koridor, Kale, Volkan × 100 savaş, Görev L5 commit'ine (7eb5f11) karşı. **16 satırın hepsinde bütün sütunlar birebir aynı** (yalnızca süre farklı; simülasyon partilerinde B1 büyüleri yok). Tam ölçüm yapılmadı.

## Görev S1: büyü altyapısı, ışınlanma, uçuş, Exhaustion (29.10)

Ortak motor değişti (uçuş denetimi `isAirborne`, hız hesabına etki ve bitkinlik, d20 Testlerine bitkinlik eklentisi, AC'ye etki, yeni büyü türleri, yapay zekâya Misty Step kaçışı ve Fly). Hızlı regresyon: standart ve Paladin partileri × 3. ve 5. seviye × Mağara, Dungeon Koridor, Kale, Volkan × 200 savaş, Görev V2 commit'ine (c607855) karşı. **Bütün sütunlar birebir aynı** (simülasyon partilerinde Misty Step ve Fly yok; yeni etki büyülerini yapay zekâ kendiliğinden yapmaz). Tam ölçüm yapılmadı.

## Görev F: Fighter, Rogue, Ranger partileri (29.10)

**Yeni partiler** (Bor yerine): `fighter` Dain (Champion, Greatsword, Great Weapon Fighting), `rogue` Nix (ikinci Thief), `ranger` Rook (yakın dövüş Hunter, Longsword + kalkan, Horde Breaker). Deneme 100 tohum, son ölçüm 200 tohum, 1/3/5. seviye × 19 senaryo. Hedef %55–85, ejderhada %60–80.

**Eski partiler** (standart, barbar, paladin, monk): Bor, Sela ve Kael Görev F özelliklerini aldı (Tactical Mind/Shift, Improved Critical, Steady Aim, Cunning Strike, Hunter's Prey, Deft Explorer, herkesin silahsız vuruşu); sonuçların değişeceği belli olduğu için hızlı regresyon yerine doğrudan tam ölçüm yapıldı (4 parti × 1/3/5 × 200). Partiler 3. seviyede belirgin güçlendi (standart Koridor 94, Taverna 8 masum 94, Çöl 91).

**Düşman listesi düzeltmeleri** (`data/sim-senaryolar.json`, 2 deneme; listeler 7 partide ortak, her deneme 7 partiyle 100 tohum):

| Seviye | Senaryo | Eski | Yeni | Önce (std / bar / pal / monk / fig / rog / ran) | Son, 200 tohum |
|---|---|---|---|---|---|
| 3 | Volkan | Magma Mephit 2 | Magma Mephit 3 | 77 / 93 / 90 / 81 / 85 / 88 / 89 | 62 / 82 / 78 / 62 / 62 / 71 / 82 |
| 3 | Wyrmling | Kobold Warrior 1 | Kobold Warrior 2 | 73 / 88 / 80 / 75 / 81 / 88 / 88 | 74 / 86 / 80 / 68 / 77 / 80 / 79 |
| 3 | Taverna uzakta | Bandit 2 | Bandit 3 | 87 / 83 / 91 / 86 / 80 / 87 / 84 | 82 / 70 / 83 / 64 / 75 / 72 / 79 |
| 3 | Taverna 8 masum | Bandit 3 | Bandit 4 (deneme 1: Tough 3 → Monk 54) | 94 / 83 / 94 / 84 / 90 / 96 / 91 | 88 / 76 / 85 / 81 / 71 / 81 / 82 |
| 5 | Taverna ortada | Tough Boss 3, Knight 4, Bandit Captain 2 | Tough Boss 4, Knight 5 (deneme 1: Knight 5, Captain 1 → yetmedi) | 86 / 76 / 87 / 86 / 92 / 85 / 95 | 83 / 75 / 80 / 77 / 82 / 80 / 86 |
| 5 | Kale (gündüz) | Goblin Warrior 5, Hobgoblin Warrior 3 | Goblin 4, Hobgoblin 4 (düşman eklemek haritaya sığmadı) | 89 / 82 / 85 / 83 / 82 / 77 / 86 | 86 / 80 / 78 / 81 / 80 / 70 / 85 |

**Yeni partiler, son ölçüm** (200 tohum):

| Seviye | Düz | Çöl | Volkan | Young | Adult | Ancient | Wyrmling | Şans | Orman | Orman Gece | Mağara | Koridor | Merdiven | Hazine | Kale | Kale Gece | Taverna ortada | Taverna uzakta | Taverna 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Fighter 1 | 59 | 79 | 76 | 73 | 63 | 63 | 76 | 74 | 67 | 67 | 76 | 72 | 78 | 73 | 83 | 83 | 64 | 75 | 77 |
| Fighter 3 | 73 | 80 | 62 | 73 | 79 | 79 | 77 | **81** | 70 | 70 | 65 | 82 | 73 | 69 | 73 | 73 | 73 | 75 | 71 |
| Fighter 5 | 76 | 79 | 80 | **82** | 79 | 79 | 80 | **83** | 63 | 63 | 85 | 75 | 82 | 83 | 80 | 82 | 82 | 72 | 85 |
| Rogue 1 | 56 | 64 | 68 | 77 | 63 | 63 | 78 | 78 | 72 | 72 | 76 | 67 | 79 | 77 | 69 | 69 | 69 | 71 | 75 |
| Rogue 3 | **52** | 68 | 71 | **84** | **84** | **84** | 80 | **87** | 67 | 67 | 56 | 68 | 66 | 74 | **86** | **86** | 74 | 72 | 81 |
| Rogue 5 | 66 | 68 | **87** | **84** | 80 | 80 | 62 | 80 | 84 | 84 | 76 | 73 | 82 | 80 | 70 | 77 | 80 | 74 | **91** |
| Ranger 1 | 72 | 78 | 83 | 78 | 68 | 68 | 76 | 73 | 71 | 71 | 72 | 70 | **86** | 80 | 80 | 80 | 69 | **91** | 85 |
| Ranger 3 | 79 | 78 | 82 | 80 | **86** | **86** | 79 | **90** | **86** | **86** | 56 | 73 | 74 | 77 | 84 | 84 | 74 | 79 | 82 |
| Ranger 5 | 81 | 82 | 85 | 77 | 72 | 72 | 71 | 74 | 80 | 80 | 78 | 84 | 85 | 79 | 85 | **88** | **86** | 77 | 82 |

**Aralık dışı kalanlar** (son ölçüm; 3 deneme sınırı içinde düzeltilmedi):
- **Rogue partisi Düz 3. seviye %52** (1. seviye 56): haritasız savaşta önde dövüşen yok (Bor yerine ikinci Rogue); diğer partiler aynı listede 71–92, liste kolaylaştırılmadı.
- **Ejderha senaryoları 3. seviyede üst sınırın üstünde** (Rogue/Ranger Adult–Ancient 84–86, şans 87–90; barbar 83–86): ejderha uyanmadan biten savaşlar arttı. Standart parti aynı listede 65; zorlaştırmak onu aralık dışına iter.
- **Rogue 5. seviye Volkan %87, Taverna 8 masum %91; Fighter ejderha (Young/şans) 81–83:** sınırın 1–6 puan üstü; diğer partiler aynı listede aralıkta.
- **Ranger 1. seviye Taverna uzakta %91, Merdiven %86; 3. seviye Orman %86; 5. seviye Kale Gece %88, Taverna ortada %86**: Rook'un kalkanlı AC'si ve Hunter's Mark; diğer partiler aralıkta.
- **Eskiden bilinenler**: 1. seviye Adult/Ancient (paladin 53, monk 55), 1. seviye Kale (paladin 86), Düz 3/5 (barbar 92/93), 5. seviye Volkan (barbar/paladin/monk 90–91), 5. seviye Orman (paladin 90), 3. seviye Mağara (monk 54).
- **Görev F ile yeni çıkan eski parti satırları** (standart): 3. seviye Çöl 91, Koridor 94; 5. seviye Hazine 91, Kale Gece 89, Taverna 8 masum 87; ejderha 81–84. Bor ve Sela'nın yeni özellikleri (Tactical Mind, Steady Aim, Cunning Strike) standart partiyi yukarı itti; tek partide aralık dışı olan ortak listeler değiştirilmedi.
- Kale Gece listesi Kale'den ayrı (`kale-gece`); yalnızca gündüz listesi değişti.

## Görev E1: jenerik alt sınıf şeması (29.10)

Denge değişmedi. Alt sınıflar yeni şemaya taşındı; 12 SRD alt sınıfının 1–20. seviye kitleri birebir aynı (test). Hızlı regresyon (4 parti × 3. ve 5. seviye × Mağara, Koridor, Merdiven, Kale × 200 savaş): bütün sütunlar HEAD ile aynı.

## Görev H: durum denetimi (29.10)

Değişen motor kuralları: Paralyzed/Unconscious otomatik kritiği "5 ft içinden" (bitişikten menzilli de kritik, 10 ft erişimden yakın dövüş kritik değil), Incapacitated/Stunned yaratık yürüyebilir (yapay zekâ yürümez, turunu bitirir), hız 0 tek listede. Hızlı regresyon: 4 parti × 3. ve 5. seviye × 4 senaryo (Mağara, Dungeon Koridor, Merdiven, Kale; ghoul ve ghast felci, Monk Stunning Strike) × 200 savaş, HEAD'e karşı. Tüm sütunlar (galibiyet, ölüm, tur, hasar…) birebir aynı; tam ölçüm yapılmadı.

## Görev R4: koni ve çizgi alan şekilleri (28.10)

Ortak motor ve canavar davranışı değişti: canavar nefesleri ve koni/çizgi saldırıları artık alandaki herkesi vurur (hasar bir kez, hedef başına save), koni SRD genişliğinde (Burning Hands 7 → 5 altıgen), yapay zekâ koni/çizgide en çok düşmanı kapsayan ve dost vurmayan yönü seçer. Noktadan çıkan alanlar (Fireball, Acid Splash) eskisi gibi düşmanın altıgenine atılır: her altıgeni deneyen akıllı nokta araması partiyi denge dışı güçlendirdi (standart 5. seviye Kale %80 → %97) ve kapalı (DECISIONS.md).

Tam ölçüm: 4 parti × 1/3/5. seviye × 19 senaryo × 200 savaş (paralel). Aşağıda yalnızca R2'ye göre en az 5 puan değişen ya da aralık dışı satırlar; değerler sırasıyla standart / barbar / paladin / monk. Hedef %55–85, ejderha senaryoları %60–80.

| Sv. | Senaryo | R2 (std / bar / pal / monk) | R4 ölçüm | Düzeltme sonrası | Hedef | Not |
|---|---|---|---|---|---|---|
| 1 | Volkan | 76 / 78 / 86 / 71 | 82 / 75 / 81 / 63 | — | 55–85 |  |
| 1 | Volkan — uyuyan Adult Red Dragon | 70 / 72 / 51 / 58 | 63 / 66 / 53 / 55 | — | 60–80 | aralık dışı (bilinen) |
| 1 | Volkan — uyuyan Ancient Red Dragon | 70 / 72 / 51 / 58 | 63 / 66 / 53 / 55 | — | 60–80 | aralık dışı (bilinen) |
| 1 | Volkan — uyuyan ejderha (şans) | 75 / 74 / 69 / 71 | 74 / 68 / 70 / 64 | — | 60–80 |  |
| 1 | Kale — Gündüz | 83 / 82 / 86 / 70 | 83 / 82 / 86 / 70 | — | 55–85 | aralık dışı (bilinen) |
| 1 | Kale — Gece | 83 / 82 / 86 / 70 | 83 / 82 / 86 / 70 | — | 55–85 | aralık dışı (bilinen) |
| 3 | Düz | 61 / 92 / 74 / 77 | 61 / 92 / 74 / 77 | — | 55–85 | aralık dışı (bilinen) |
| 3 | Volkan | 55 / 71 / 81 / 71 | 51 / 70 / 66 / 56 | 74 / 83 / 85 / 75 | 55–85 | düzeltildi |
| 3 | Volkan — uyuyan Young Red Dragon | 68 / 70 / 78 / 60 | 65 / 71 / 71 / 62 | — | 60–80 |  |
| 3 | Volkan — uyuyan Adult Red Dragon | 71 / 79 / 78 / 61 | 66 / 75 / 72 / 63 | — | 60–80 |  |
| 3 | Volkan — uyuyan Ancient Red Dragon | 71 / 79 / 78 / 61 | 66 / 75 / 72 / 63 | — | 60–80 |  |
| 3 | Volkan — uyuyan Red Dragon Wyrmling | 70 / 75 / 71 / 64 | 58 / 70 / 69 / 59 | 72 / 78 / 79 / 65 | 60–80 | düzeltildi |
| 3 | Orman | 85 / 85 / 79 / 69 | 84 / 88 / 84 / 72 | 73 / 83 / 69 / 65 | 55–85 | düzeltildi |
| 3 | Orman — Gece | 85 / 85 / 79 / 69 | 84 / 88 / 84 / 72 | 73 / 83 / 69 / 65 | 55–85 | düzeltildi |
| 3 | Dungeon — Hazine odası | 79 / 63 / 83 / 72 | 82 / 68 / 83 / 72 | — | 55–85 |  |
| 5 | Düz | 76 / 95 / 78 / 85 | 76 / 95 / 78 / 85 | — | 55–85 | aralık dışı (bilinen) |
| 5 | Volkan | 75 / 90 / 95 / 91 | 80 / 85 / 91 / 87 | — | 55–85 | aralık dışı (bilinen) |
| 5 | Volkan — uyuyan Young Red Dragon | 77 / 75 / 74 / 72 | 69 / 63 / 64 / 56 | 77 / 74 / 72 / 72 | 60–80 | düzeltildi |
| 5 | Volkan — uyuyan Adult Red Dragon | 76 / 73 / 75 / 68 | 74 / 70 / 70 / 66 | — | 60–80 |  |
| 5 | Volkan — uyuyan Red Dragon Wyrmling | 71 / 79 / 80 / 77 | 59 / 72 / 59 / 63 | 62 / 74 / 61 / 76 | 60–80 | düzeltildi |
| 5 | Volkan — uyuyan ejderha (şans) | 79 / 87 / 86 / 83 | 74 / 76 / 76 / 67 | — | 60–80 |  |
| 5 | Orman | 80 / 78 / 87 / 65 | 81 / 77 / 86 / 64 | — | 55–85 | aralık dışı (bilinen) |
| 5 | Orman — Gece | 80 / 78 / 87 / 65 | 81 / 77 / 86 / 64 | — | 55–85 | aralık dışı (bilinen) |


**Düzeltmeler** (`data/sim-senaryolar.json`, canavar verisine dokunulmadı; 2 deneme):
- 3. seviye Volkan: Imp çıktı (Hell Hound'un 15 ft konisi artık birden çok karakteri vuruyor).
- 3. seviye Wyrmling: Kobold Warrior 3 → 1 (deneme 1'de 2'ye inince monk 57 kaldı).
- 3. seviye Orman ve Orman gece: Wolf 2 → 3.
- 5. seviye Wyrmling: Imp çıktı. 5. seviye Young: Harpy çıktı.

Ejderha senaryolarında genel eğilim düşüş: nefes konisi birden çok karakteri vuruyor (5. seviye Wyrmling −12/−21, Young −8/−16). 5. seviye "şans" senaryosu bu yüzden aralığa girdi (barbar 87 → 76, paladin 86 → 76).

**Aralık dışı kalanlar** (R1/R2'den beri bilinen; bu görevde değişmedi ya da iyileşti): 1. seviye Adult/Ancient (paladin 53, monk 55; ejderha uyanınca düşük seviye parti yetişemiyor), 1. seviye Kale (paladin 86), Düz 3/5 (barbar 92/95), 5. seviye Volkan (paladin 91, monk 87; 95/91'den iyileşti), 5. seviye Orman (paladin 86).

## Görev R3: çağırma ve yoldaş (28.10)

Ortak motor değişti (çağırma olayları, kaybolma temizliği, ölüm save'i ve kazanan kuralında çağrılmış yaratık istisnası, büyü slotu modülü, Faithful Steed kaynağı). Partiler çağırma kullanmıyor (yapay zekâ çağırma büyüsü yapmaz), bu yüzden sonuçların birebir aynı kalması beklendi. **Hızlı regresyon** (tam ölçüm yerine): önceki commit (f272512) ile yeni kod aynı tohumlarla, 4 parti × 1. ve 5. seviye × 4 senaryo (Çöl, Orman, Dungeon, Kale) × 200 savaş. **Sonuç: 32 satırın hepsinde bütün sütunlar birebir aynı** (yalnızca süre farklı). Tam ölçüm atlandı; aşağıdaki tablo değişmeyen değerlerdir.

| Parti, seviye | Senaryo | Parti kazandı | Ort. tur | En az 1 ölüm |
|---|---|---:|---:|---:|
| standart L1 | Çöl — Gündüz | 84% | 8.2 | 35% |
| standart L1 | Orman | 78% | 5.7 | 30% |
| standart L1 | Dungeon — Koridor (meşale) | 82% | 6.0 | 24% |
| standart L1 | Kale — Gündüz | 83% | 9.9 | 39% |
| standart L5 | Çöl — Gündüz | 78% | 7.0 | 26% |
| standart L5 | Orman | 80% | 5.5 | 13% |
| standart L5 | Dungeon — Koridor (meşale) | 85% | 5.8 | 19% |
| standart L5 | Kale — Gündüz | 80% | 9.4 | 26% |
| barbar L1 | Çöl — Gündüz | 83% | 7.4 | 30% |
| barbar L1 | Orman | 70% | 5.6 | 32% |
| barbar L1 | Dungeon — Koridor (meşale) | 76% | 6.0 | 24% |
| barbar L1 | Kale — Gündüz | 82% | 8.5 | 31% |
| barbar L5 | Çöl — Gündüz | 67% | 6.6 | 26% |
| barbar L5 | Orman | 78% | 5.3 | 13% |
| barbar L5 | Dungeon — Koridor (meşale) | 73% | 6.5 | 32% |
| barbar L5 | Kale — Gündüz | 76% | 8.6 | 34% |
| paladin L1 | Çöl — Gündüz | 82% | 8.5 | 48% |
| paladin L1 | Orman | 74% | 6.2 | 44% |
| paladin L1 | Dungeon — Koridor (meşale) | 76% | 6.5 | 31% |
| paladin L1 | Kale — Gündüz | 86% | 8.6 | 28% |
| paladin L5 | Çöl — Gündüz | 67% | 8.0 | 30% |
| paladin L5 | Orman | 87% | 6.1 | 11% |
| paladin L5 | Dungeon — Koridor (meşale) | 79% | 8.0 | 30% |
| paladin L5 | Kale — Gündüz | 81% | 9.6 | 18% |
| monk L1 | Çöl — Gündüz | 67% | 8.0 | 55% |
| monk L1 | Orman | 57% | 5.7 | 55% |
| monk L1 | Dungeon — Koridor (meşale) | 67% | 6.3 | 40% |
| monk L1 | Kale — Gündüz | 70% | 9.1 | 48% |
| monk L5 | Çöl — Gündüz | 80% | 6.7 | 30% |
| monk L5 | Orman | 65% | 5.3 | 22% |
| monk L5 | Dungeon — Koridor (meşale) | 71% | 6.3 | 33% |
| monk L5 | Kale — Gündüz | 81% | 7.8 | 32% |

**Duman testi** (`src/sim/summonSmoke.test.ts`): Paladin partisi 5. seviyede Çöl, Orman, Dungeon ve Kale'de; Paladin ilk turunda Find Steed (Faithful Steed, slotsuz) yapar, savaşı yapay zekâ oynar. Her senaryoda 3 tohumda at çağrılıyor, saldırı yapıyor ve olaylar baştan oynatılınca aynı durum çıkıyor. Çağırma kullanan sim partisi yok (görev kapsamı); çağırmanın denge etkisi ölçülmedi.

## Görev R2: süren etkiler ve zar eklentileri (24.10)

**Ölçüm:** ortak motor değişti (saldırı/save/kontrol zarına eklenti, geçici HP, süregelen hasar). Dört parti 1/3/5. seviyede 200 tohumla, Görev R1'in son listeleriyle tam ölçüldü.

**Değişim:**
- Yalnızca Paladin partisi belirgin değişti: Aria 3. seviyeden Bless yapıyor, 5. seviyede Searing Smite süregelen hasar bırakıyor.
- Standart, Barbarian ve Monk partileri Görev R1'le ±2 puan içinde. Tavi 3. ve 5. seviyede Spiritual Weapon / Spirit Guardians'ı Bless'e yeğliyor; yapay zekâ konsantrasyonu bozmaz.

| Senaryo | Seviye | Paladin R1 → R2 |
|---|---:|---|
| Volkan | 3 | 85 → **90** |
| Düz | 3 | 79 → 74 |
| Young / Adult / Ancient | 3 | 73/74/74 → 78/78/78 |
| Wyrmling | 3 | 80 → 71 |
| Kale / Kale Gece | 3 | 77 → 81 |
| Taverna uzakta | 3 | 80 → 74 |
| Wyrmling | 5 | 69 → 80 |
| Mağara | 5 | 68 → 74 |
| Çöl | 5 | 72 → 67 |

**Düşman listesi düzeltmesi** (3 deneme, dört parti 200 tohum):

| Senaryo | Seviye | Eski | Denemeler (standart / Paladin / Barbarian / Monk) | Yeni |
|---|---:|---|---|---|
| Volkan | 3 | Hell Hound 1, Magmin 2, Imp 1, Magma Mephit 2 | + Magma Mephit: 50 / 71 / 64 / 66; + Steam Mephit: **55 / 81 / 71 / 71**; + Giant Fire Beetle: 69 / 90 / 83 / 77 | + Steam Mephit 1 |

**Son durum** (200 tohum, bütün senaryolar; Volkan 3. seviye yeni listeyle; kalın: aralık dışı):

| Parti | Seviye | Düz | Çöl | Volkan | Young | Adult | Ancient | Wyrmling | Şans | Orman | Orman Gece | Mağara | Koridor | Merdiven | Hazine | Kale | Kale Gece | Taverna ortada | Taverna uzakta | Taverna 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Standart | 1 | 66 | 84 | 76 | 76 | 70 | 70 | 78 | 75 | 78 | 78 | 83 | 82 | 71 | 83 | 83 | 83 | 72 | 82 | 81 |
| Standart | 3 | 61 | 80 | 55 | 68 | 71 | 71 | 70 | 76 | 85 | 85 | 69 | 83 | 77 | 79 | 72 | 72 | 65 | 73 | 80 |
| Standart | 5 | 76 | 78 | 75 | 77 | 76 | 74 | 71 | 79 | 80 | 80 | 80 | 85 | 85 | 85 | 80 | 80 | 79 | 66 | 71 |
| Paladin | 1 | 74 | 82 | **86** | 71 | **51** | **51** | 70 | 69 | 74 | 74 | 71 | 76 | 82 | 77 | **86** | **86** | 74 | 84 | 84 |
| Paladin | 3 | 74 | 74 | 81 | 78 | 78 | 78 | 71 | 78 | 79 | 79 | 57 | 77 | 79 | 83 | 81 | 81 | 67 | 74 | 79 |
| Paladin | 5 | 78 | 67 | **95** | 74 | 75 | 70 | 80 | **86** | **87** | **87** | 74 | 79 | 72 | 82 | 81 | 81 | 80 | 65 | 72 |
| Barbarian | 1 | 81 | 83 | 78 | 75 | 72 | 72 | 77 | 74 | 70 | 70 | 80 | 76 | 83 | 77 | 82 | 82 | 79 | 79 | 82 |
| Barbarian | 3 | **92** | 79 | 71 | 70 | 79 | 79 | 75 | 74 | 85 | 85 | 57 | 74 | 74 | 63 | 57 | 57 | 59 | 63 | 67 |
| Barbarian | 5 | **95** | 67 | **90** | 75 | 73 | 70 | 79 | **87** | 78 | 78 | 78 | 73 | 78 | 75 | 76 | 76 | 74 | 66 | 73 |
| Monk | 1 | 64 | 67 | 71 | 70 | **58** | **58** | 67 | 71 | 57 | 57 | 65 | 67 | 76 | 60 | 70 | 70 | 56 | 68 | 68 |
| Monk | 3 | 77 | 72 | 71 | 60 | 61 | 61 | 64 | 73 | 69 | 69 | 55 | 64 | 75 | 72 | 68 | 68 | 64 | 74 | 60 |
| Monk | 5 | 85 | 80 | **91** | 72 | 68 | 66 | 77 | **83** | 65 | 65 | 78 | 71 | 81 | 80 | 81 | 81 | 80 | 72 | 78 |

**Aralık dışı kalanlar:** hepsi Görev R1'den (ya da önceki görevlerden) kalan satırlar; R2 yeni bir aralık dışı bırakmadı.
- Paladin 5 Volkan %95 ve Barbarian 5 Volkan %90: Fiend'e karşı Divine Smite / Rage.
- Volkan şans 5: Barbarian ve Paladin %86–87, Monk %83 (Görev R1'de üç deneme).
- Paladin 5 Orman ve Orman Gece %87 (Görev R1'de 90'dan düşürüldü).
- Paladin 1 Volkan/Kale %86: 1 puan.
- Adult/Ancient 1. seviye: Paladin %51, Monk %58.
- Barbarian Düz 3/5.
- Monk Volkan 5 %91.

## Görev R1: tepki sistemi (24.10)

**Ölçüm:** ortak savaş motoru değişti. Dört parti (standart, Barbarian, Paladin, Monk) 1/3/5. seviyede 200 tohumla, Görev P-Monk'un listeleriyle tam ölçüldü.

**Kaymanın kaynakları:**
- Sela (Rogue 5) Uncanny Dodge: 5. seviyede bütün partiler güçlendi.
- Knight ve Bandit Captain'ın Parry'si: Taverna, yalnızca ıskaya çevirince kullanılıyor.
- Monk'un Deflect Attacks'i artık tepki ve hasarın tamamını azaltıyor; geri yöneltme var.
- Fırsat saldırısı davranışı aynı (yapay zekâ her zaman kullanır).

**Değişen sonuçlar** (önce → sonra, %; **(dış)** aralık dışı; Barbarian ve Paladin'in "önce" değerleri Görev P-Monk'ta değişen satırlarda eski listelerle):

| Parti | Seviye | Değişenler |
|---|---:|---|
| Standart | 1 | Çöl 83→84; Hazine 81→83 |
| Standart | 3 | Çöl 78→80; Young 69→68; Orman 84→85; OrmanG 84→85; Mağara 68→69; Koridor 75→74; Merdiven 79→77; TavOrt 68→65; TavUz 78→73; Tav8 82→80 |
| Standart | 5 | Düz 68→76; Çöl 75→78; Volkan 73→75; Young 75→77; Ancient 75→74; Wyrmling 69→71; Şans 80→79; Orman 82→84; OrmanG 82→84; Mağara 77→80; Merdiven 84→89 **(dış)**; Hazine 84→86 **(dış)**; Kale 79→80; KaleG 79→80; TavOrt 82→85; TavUz 77→79; Tav8 79→82 |
| Barbarian | 1 | Çöl 69→83; TavOrt 80→79; Tav8 57→82 |
| Barbarian | 3 | Düz 92→92 **(dış)**; Adult 81→79; Ancient 81→79; Hazine 47→63; TavOrt 63→59; TavUz 64→63; Tav8 51→67 |
| Barbarian | 5 | Düz 94→95 **(dış)**; Çöl 64→67; Volkan 93→90 **(dış)**; Young 75→76; Adult 75→73; Ancient 72→70; Wyrmling 83→79; Şans 73→87 **(dış)**; Orman 81→78; OrmanG 81→78; Mağara 81→78; Koridor 60→73; Merdiven 72→82; Hazine 73→79; Kale 70→76; KaleG 70→76; TavOrt 86→86 **(dış)**; TavUz 78→84; Tav8 80→78 |
| Paladin | 1 | Çöl 68→82; Volkan 86→86 **(dış)**; Adult 51→51 **(dış)**; Ancient 51→51 **(dış)**; Hazine 78→77; Kale 86→86 **(dış)**; KaleG 86→86 **(dış)**; TavOrt 78→74; Tav8 68→84 |
| Paladin | 3 | Çöl 73→70; Adult 71→74; Ancient 71→74; Wyrmling 79→80; Şans 81→81 **(dış)**; Orman 79→80; OrmanG 79→80; Mağara 56→55; Merdiven 80→79; Hazine 70→80; TavOrt 72→68; TavUz 82→80; Tav8 63→81 |
| Paladin | 5 | Düz 78→81; Çöl 67→72; Volkan 96→94 **(dış)**; Young 77→79; Adult 75→74; Ancient 72→71; Wyrmling 80→69; Şans 79→87 **(dış)**; Orman 82→90 **(dış)**; OrmanG 82→90 **(dış)**; Mağara 70→68; Koridor 71→82; Merdiven 68→78; Hazine 80→81; Kale 76→78; KaleG 76→78; TavOrt 84→83; TavUz 65→70; Tav8 77→74 |
| Monk | 1 | Adult 58→58 **(dış)**; Ancient 58→58 **(dış)** |
| Monk | 3 | Düz 75→77; Çöl 67→72; Volkan 80→82; Young 57→60; Adult 64→61; Ancient 64→61; Wyrmling 63→64; Şans 72→73; Orman 67→69; OrmanG 67→69; Mağara 61→55; Koridor 64→54 **(dış)**; Merdiven 70→75; Hazine 63→72; Kale 62→68; KaleG 62→68; TavOrt 59→64; TavUz 69→74; Tav8 70→60 |
| Monk | 5 | Düz 81→85; Çöl 74→80; Volkan 89→91 **(dış)**; Young 69→72; Adult 69→68; Ancient 68→66; Şans 80→83 **(dış)**; Orman 61→62; OrmanG 61→62; Mağara 75→78; Koridor 64→71; Merdiven 75→80; Hazine 73→79; Kale 72→81; KaleG 72→81; TavOrt 86→88 **(dış)**; TavUz 82→90 **(dış)**; Tav8 81→87 **(dış)** |

**Düşman listesi düzeltmeleri** (3 deneme; standart parti 200 tohum, diğerleri 100):

| Senaryo | Seviye | Eski | Yeni | Sonuç (standart / diğer) |
|---|---:|---|---|---|
| Koridor | 3 | Ghoul 2, Ghast 3, Skeleton 4 | Skeleton 3 | 74 → 83 / Monk 54 → 65 |
| Merdiven | 5 | Ghoul 1, Ghast 4, Wight 3, Skeleton 1, Bugbear Stalker 2 | Skeleton 2 | 89 → 85 |
| Hazine | 5 | Wight 3, Bugbear Stalker 1, Mummy 2, Ghast 3, Bugbear Warrior 2, Minotaur 1 | Mummy 3, Ghast 2 (Bugbear Warrior +1 haritaya sığmadı) | 86 → 85 |
| Taverna ortada | 5 | Tough Boss 3, Knight 3, Bandit Captain 2, Spy 1 | Knight 4, Spy yok | 85 → 79 / Monk 88 → 74, Barbarian 86 → 76 |
| Taverna uzakta | 5 | Tough Boss 2, Knight 3, Bandit Captain 3, Spy 1 | Tough Boss 3, Knight 4, Bandit Captain 2 | 79 → 66 / Monk 90 → 72 (1. deneme Knight 4: 71 / 87) |
| Taverna 8 masum | 5 | Tough Boss 2, Knight 3, Bandit Captain 3, Spy 1 | Knight 4, Spy yok | 82 → 71 / Monk 87 → 76 |
| Orman / Gece | 5 | … Dire Wolf 2 … | Dire Wolf 3 | 84 → 80 / Paladin 90 → 87, Monk 62 → 63 |

Denenip geri alınan: **Volkan şans 5. seviye** (Wyvern 1). Üç deneme yapıldı:
- \+ Magma Mephit: standart 61, Monk 56, Paladin 60, Barbarian 70.
- \+ Kobold Warrior: standart 83 (ejderha aralığı dışı), Paladin 84, Barbarian 83, Monk 69.
- \+ Steam Mephit: standart 59, Monk 54.

Üçü de standart partiyi aralık dışına çıkardığı için liste değişmedi (standart 79; Barbarian 87, Paladin 87, Monk 83).

**Aralık dışı kalanlar:**
- Barbarian: Düz 3. ve 5. seviye (%92, %95; önceden de dışarıdaydı), Volkan 5 (%90), Volkan şans 5 (%87).
- Paladin:
  - 1. seviye: Volkan, Kale ve Kale Gece %86 (1 puan); Adult/Ancient %51 (önceden de).
  - 3. seviye: Volkan şans %81.
  - 5. seviye: Volkan %94, Volkan şans %87, Orman %87.
- Monk: 1. seviye Adult/Ancient %58 (önceden de), 5. seviye Volkan %91 ve Volkan şans %83.
- Volkan'daki yüksek sonuçlar Paladin ve Barbarian'ın Fiend'e karşı gücünden (Görev P-Paladin notu). Standart parti %75'te; bir Hell Hound eklemek önceki denemede onu %34'e düşürmüştü.

## Görev P-Monk: Monk partisi (24.10)

**Monk partisi** (`--parti monk`): Bor yerine Lin.
- Human Monk, Warrior of the Open Hand, köken feat'i Alert. DEX 17 (4. seviyede 19), WIS 15. Zırhsız, kalkansız; Spear ve Dagger. Unarmored Defense ile AC 15 (4. seviyeden 16).
- Yapay zekâ: Attack eyleminden sonra Flurry of Blows (Topple), Focus yoksa bonus Unarmed Strike; 5. seviyede Stunning Strike.
- Deneme turları 100 tohum, son kabul 200 tohum. Hedef %55–85, ejderhada %60–80.

**Eski partilerin regresyonu (tam ölçüm):**
- Ortak savaş kodu değişti (guard'lı): fırsat saldırısı (Addled), canavar saldırısı (Deflect Attacks), düşme hasarı (Slow Fall), savaş başı (Uncanny Metabolism), silah seçeneği (Martial Arts).
- Standart, Barbarian ve Paladin partileri 1/3/5. seviyede 200 tohumla eski listelerle yeniden ölçüldü. Sonuç Görev P-Paladin ile birebir aynı (171 sayının hepsi).

**Düşman listesi düzeltmeleri** (3 deneme). Listeler partiler arasında ortak; her deneme Monk (100) ve standart parti (200) ile ölçüldü.

| Senaryo | Seviye | Eski | Yeni | Denemeler (Monk / standart) |
|---|---:|---|---|---|
| Çöl | 1 | Gnoll Warrior 3, Giant Wolf Spider 2, Scout 1, Giant Lizard 1 | Giant Lizard yerine Jackal | Lizard yok: 80 / **86**; Jackal: **72 / 83** |
| Taverna ortada | 1 | Bandit 4, Tough 2, Cultist 3 | Cultist 2, Giant Rat 1 | Cultist 2: 78 / **87**; + Giant Rat: **60 / 72** |
| Taverna 8 masum | 1 | Bandit 4, Tough 3 | Bandit 5, Tough 2 | Tough 2: 87 / **91**; Bandit 5: **68 / 81** |
| Volkan Adult / Ancient | 3 | Hell Hound 2, Magmin 2, Kobold Warrior 2 | Kobold Warrior 1 | **61 / 71** |
| Hazine | 3 | Ghoul 3, Ghast 3, Skeleton 3 | Skeleton 2 | **63 / 79** (200 tohum) |
| Taverna 8 masum | 3 | Tough 2, Bandit Captain 2, Spy 2, Bandit 2 | Spy 1, Bandit 3 | Spy 1: 78 / **91**; Bandit 3: **77 / 82** |
| Volkan | 5 | Hell Hound 2, Fire Elemental 1, Magmin 2, Imp 3, Magma Mephit 1 | Magma Mephit 2 | **88** / 73 (Imp 4 haritaya sığmadı) |
| Wyrmling | 5 | Wyvern 1, Hell Hound 1, Magmin 2 | + Imp 1 | Magmin 3: **89** / 78; Imp 1: **77 / 69** |
| Volkan şans | 5 | Wyvern 1, Imp 1 | Imp yok | **73 / 80** |
| Orman / Gece | 5 | Owlbear 2, Werewolf 2, Giant Spider 3, Dire Wolf 4, Ettercap 2, Wolf 2 | Dire Wolf 2 | Dire Wolf 3: **51** / 77; Dire Wolf 2: **61 / 82** |
| Koridor | 5 | Wight 3, Bugbear Stalker 1, Mummy 2, Ghast 3, Ghoul 2, Bugbear Warrior 2, Minotaur 1 | Ghoul 1 | **65 / 85** |
| Taverna ortada | 5 | Tough Boss 3, Knight 2, Bandit Captain 2, Spy 2 | Knight 3, Spy 1 | **84 / 82** |
| Taverna 8 masum | 5 | Tough Boss 2, Knight 2, Bandit Captain 3, Spy 2 | Knight 3, Spy 1 | **84 / 79** |

Denenip geri alınan: Volkan Young 3. seviyede Kobold Warrior 1 (Monk 55, standart 75; Monk'a yaramadı).

**Sonuç** (yalnızca değişen ve aralık dışı satırlar; Monk ilk ölçüm 100 tohum, son 200 tohum; Orman Gece standart ölçülmedi, listesi Orman'la aynı):

| Senaryo | Seviye | Monk ilk | Monk son | Standart önce | Standart son |
|---|---:|---:|---:|---:|---:|
| Çöl | 1 | **54** | 67 | 77 | 83 |
| Volkan Adult | 1 | **51** | **58** | 70 | 70 |
| Volkan Ancient | 1 | **51** | **58** | 70 | 70 |
| Taverna ortada | 1 | **54** | 56 | 77 | 72 |
| Taverna 8 masum | 1 | **47** | 68 | 61 | 81 |
| Volkan Young | 3 | 63 | **57** | 69 | 69 |
| Volkan Adult | 3 | **58** | 64 | 61 | 71 |
| Volkan Ancient | 3 | **58** | 64 | 61 | 71 |
| Hazine | 3 | 55 | 63 | 69 | 79 |
| Taverna 8 masum | 3 | **49** | 70 | 71 | 82 |
| Volkan | 5 | **92** | **89** | 83 | 73 |
| Wyrmling | 5 | **83** | 77 | 76 | 69 |
| Volkan şans | 5 | **53** | 80 | 74 | 80 |
| Orman | 5 | **46** | 61 | 77 | 82 |
| Orman Gece | 5 | **46** | 61 | 77 | – |
| Koridor | 5 | **54** | 64 | 79 | 85 |
| Taverna ortada | 5 | **88** | **86** | 85 | 82 |
| Taverna 8 masum | 5 | **89** | 81 | 85 | 79 |

Monk son ölçüm, bütün senaryolar (200 tohum, yeni listeler):

| Seviye | Düz | Çöl | Volkan | Young | Adult | Ancient | Wyrmling | Şans | Orman | Orman Gece | Mağara | Koridor | Merdiven | Hazine | Kale | Kale Gece | Taverna ortada | Taverna uzakta | Taverna 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 64 | 67 | 71 | 70 | **58** | **58** | 67 | 71 | 57 | 57 | 65 | 67 | 76 | 60 | 70 | 70 | 56 | 68 | 68 |
| 3 | 75 | 67 | 80 | **57** | 64 | 64 | 63 | 72 | 67 | 67 | 61 | 64 | 70 | 63 | 62 | 62 | 59 | 69 | 70 |
| 5 | 81 | 74 | **89** | 69 | 69 | 68 | 77 | 80 | 61 | 61 | 75 | 64 | 75 | 73 | 72 | 72 | **86** | 82 | 81 |

### Aralık dışı kalanlar (Monk partisi, son ölçüm)

- **Volkan, 5. seviye %89:** Paladin'deki gibi (%96). Haritaya bir düşman daha sığmıyor; standart parti %73'e indi, daha zorlaştırılmadı.
- **Volkan Adult ve Ancient, 1. seviye %58:** Paladin'le aynı neden (1. seviyede ejderha sık uyanıyor, uyanınca hep kayıp). Eşlik edenleri azaltmak standart partiyi aralık dışına çıkarıyordu.
- **Volkan Young, 3. seviye %57:** 100 tohumda %63'tü; bir Kobold Warrior çıkarmak Monk'a yaramadı (%55), geri alındı.
- **Taverna ortada, 5. seviye %86:** sınırın 1 puan üstü, gürültü düzeyinde.
- **Genel:** Monk partisi 1. ve 3. seviyede standarttan ~8 puan zayıf. Lin'in AC'si (15–16) ve HP'si Bor'dan düşük; Focus 1. seviyede yok, Stunning Strike 5. seviyede geliyor. Monk şişirilmedi.

## Görev P-Paladin: Paladin partisi ve alt sınıf düzeltmesi (24.10)

**Paladin partisi** (`--parti paladin`): Bor yerine Aria.
- Human Paladin, Oath of Devotion. STR 17 (5. seviyede 19), CHA 13.
- Chain Mail, kalkan, Longsword (Sap) ve Javelin (Slow). AC 18.
- 2. seviyede Blessed Warrior (Sacred Flame, Guidance), 4. seviyede ASI STR +2.
- Büyüler 5. seviyede: Cure Wounds, Searing Smite, Divine Favor, Bless (çalışmıyor), Magic Weapon, Shining Smite. Divine Smite ve yemin büyüleri her zaman hazır.
- Deneme turları 100 tohum, son kabul 200 tohum. Hedef %55–85, ejderhada %60–80; aralık dışı kalın.

**Eski partilerin regresyonu (tam ölçüm):**
- Ortak savaş kodu değişti: saldırıda AC ve koruma kaynakları, silah saldırısında güçlendirmeler, yakın dövüş isabet kaydı.
- Bu yüzden standart ve Barbarian partileri 1/3/5. seviyede 200 tohumla yeniden ölçüldü. Sonuç Görev B2 ile birebir aynı (114 sayının hepsi).
- Alt sınıf düzeltmesi de sonuçları değiştirmedi: sim partilerinde alt sınıf zaten seçili.

**Düşman listesi düzeltmeleri.** Listeler partiler arasında ortak; her deneme Paladin (100) ve standart parti (200) ile ölçüldü ve ikisinin de aralıkta kalması arandı.

| Senaryo | Seviye | Eski | Yeni | Denemeler (Paladin / standart) |
|---|---:|---|---|---|
| Düz | 1 | Gnoll Warrior 2, Worg 1, Wolf 2 | + Hyena 1 | Wolf +1: 58 / **47**; Hyena +1: **69 / 66** |
| Hazine | 1 | Skeleton 4, Zombie 3, Ghoul 1, Giant Rat 2 | Giant Rat yok | **75 / 81** |
| Wyrmling | 1 | Magmin 2, Magma Mephit 2, Kobold Warrior 3 | Kobold Warrior 2, Giant Fire Beetle 1 | Kobold 2: 69 / **81**; + Beetle: **64 / 78** |
| Volkan şans | 1 | Kobold Warrior 3, Magma Mephit 2 | Kobold Warrior 2 | **63 / 75** |
| Çöl | 3 | Death Dog 2, Gnoll Warrior 4, Giant Hyena 2, Scout 2 | Scout 1 | Scout 0: 81 / **91**; Scout 1: **66 / 78** |
| Orman / Gece | 3 | Owlbear 1, Dire Wolf 3, Giant Spider 2, Wolf 2 | Giant Spider 1 | **77 / 84** |
| Hazine | 3 | Ghoul 2, Ghast 3, Skeleton 3, Wight 1 | Ghoul 3, Ghast 3, Skeleton 3 | Wight yok: 79 / **88**; Ghoul +1: **69 / 69** |
| Wyrmling | 3 | Hell Hound 2, Magmin 2, Kobold Warrior 2 | Kobold Warrior 3 | **76 / 70** |
| Merdiven | 5 | Ghoul 1, Ghast 4, Wight 3, Skeleton 2, Bugbear Stalker 2 | Skeleton 1 | **65 / 84** |

### 1. seviye

| Senaryo | Paladin ilk (100) | Paladin son (200) | Standart önce | Standart son |
|---|---:|---:|---:|---:|
| Düz | **89** | 73 | 76 | 66 |
| Çöl | 69 | 68 | 77 | 77 |
| Volkan | 85 | **86** | 76 | 76 |
| Volkan Young | 65 | 71 | 76 | 76 |
| Volkan Adult | **46** | **51** | 70 | 70 |
| Volkan Ancient | **46** | **51** | 70 | 70 |
| Volkan Wyrmling | **59** | 70 | 74 | 78 |
| Volkan şans | **58** | 69 | 71 | 75 |
| Orman | 72 | 74 | 78 | 78 |
| Orman Gece | 72 | 74 | 78 | 78 |
| Mağara | 71 | 70 | 83 | 83 |
| Koridor | 80 | 76 | 82 | 82 |
| Merdiven | 81 | 82 | 71 | 71 |
| Hazine | **48** | 78 | 58 | 81 |
| Kale | 84 | **86** | 83 | 83 |
| Kale Gece | 84 | **86** | 83 | 83 |
| Taverna ortada | 75 | 78 | 77 | 77 |
| Taverna uzakta | 80 | 84 | 82 | 82 |
| Taverna 8 masum | 65 | 68 | 61 | 61 |

### 3. seviye

| Senaryo | Paladin ilk (100) | Paladin son (200) | Standart önce | Standart son |
|---|---:|---:|---:|---:|
| Düz | 82 | 79 | 61 | 61 |
| Çöl | **49** | 73 | 65 | 78 |
| Volkan | 83 | 85 | 74 | 74 |
| Volkan Young | 71 | 73 | 69 | 69 |
| Volkan Adult | 72 | 71 | 61 | 61 |
| Volkan Ancient | 72 | 71 | 61 | 61 |
| Volkan Wyrmling | **82** | 79 | 69 | 70 |
| Volkan şans | 78 | **81** | 76 | 76 |
| Orman | **50** | 79 | 55 | 84 |
| Orman Gece | **50** | 79 | 55 | 84 |
| Mağara | 59 | 56 | 68 | 68 |
| Koridor | 59 | 67 | 75 | 75 |
| Merdiven | 81 | 80 | 79 | 79 |
| Hazine | **47** | 70 | 64 | 69 |
| Kale | 75 | 77 | 72 | 72 |
| Kale Gece | 75 | 77 | 72 | 72 |
| Taverna ortada | 67 | 72 | 68 | 68 |
| Taverna uzakta | 83 | 82 | 78 | 78 |
| Taverna 8 masum | 63 | 63 | 71 | 71 |

### 5. seviye

| Senaryo | Paladin ilk (100) | Paladin son (200) | Standart önce | Standart son |
|---|---:|---:|---:|---:|
| Düz | 74 | 78 | 68 | 68 |
| Çöl | 60 | 67 | 75 | 75 |
| Volkan | **98** | **96** | 83 | 83 |
| Volkan Young | 70 | 77 | 75 | 75 |
| Volkan Adult | 75 | 75 | 76 | 76 |
| Volkan Ancient | 71 | 72 | 75 | 75 |
| Volkan Wyrmling | 80 | 80 | 76 | 76 |
| Volkan şans | 79 | 79 | 74 | 74 |
| Orman | 78 | 82 | 77 | 77 |
| Orman Gece | 78 | 82 | 77 | 77 |
| Mağara | 67 | 70 | 77 | 77 |
| Koridor | 74 | 71 | 79 | 79 |
| Merdiven | **54** | 68 | 78 | 84 |
| Hazine | 78 | 80 | 84 | 84 |
| Kale | 74 | 76 | 79 | 79 |
| Kale Gece | 74 | 76 | 79 | 79 |
| Taverna ortada | 81 | 84 | 85 | 85 |
| Taverna uzakta | 64 | 65 | 77 | 77 |
| Taverna 8 masum | 73 | 77 | 85 | 85 |

### Aralık dışı kalanlar (Paladin partisi, son ölçüm)

- **Volkan, 5. seviye %96 (1. seviye %86):**
  - Volkan'ın düşmanlarının çoğu Fiend: Hell Hound, Imp; Magma Mephit ve Magmin elemental.
  - Divine Smite Fiend'e +1d8 vuruyor. Protection from Evil and Good Fiend ve Elemental saldırılarına dezavantaj veriyor.
  - Liste değiştirilmedi: standart parti 5. seviyede %83'te. Önceki ölçümde bir Hell Hound eklemek standart partiyi %34'e düşürmüştü.
  - Paladin bu senaryoda gerçekten güçlü.
- **Volkan Adult ve Ancient, 1. seviye %51 (ilk ölçüm %46):**
  - 1. seviyede parti ejderhayı sık uyandırıyor; uyanınca hep kaybediyor.
  - Eşlik edenleri azaltmak standart partiyi %83'e çıkarıyordu (B2'deki 1. deneme). Düzeltilmedi.
  - Paladin'in 1. seviyede alan büyüsü yok (Bor'un yerine geçiyor), eşlik edenleri daha yavaş temizliyor.
- **Kale ve Kale Gece, 1. seviye %86:** sınırın 1 puan üstünde, gürültü düzeyinde. İlk ölçüm (100 tohum) %84'tü.
- **Volkan şans, 3. seviye %81:** sınırın 1 puan üstünde, gürültü düzeyinde.
- **Genel:** Paladin partisi standarttan biraz güçlü.
  - Lay On Hands düşen dostu kaldırıyor.
  - Divine Smite bir kez slotsuz, slotlu olanı kritikte ya da büyük hedefte.
  - Sacred Weapon +1 isabet.
- **Barbarian partisi** (değişen senaryolar, 200 tohum):
  - 1. seviye: Düz 81, Hazine 77, Wyrmling 77, Volkan şans 74.
  - 3. seviye: Çöl 79, Orman 85, Hazine 47 (önce 37), Wyrmling 75.
  - 5. seviye: Merdiven 72.
  - Hazine 3. seviyede hâlâ zayıf; nedeni B2'deki gibi.

## Görev B2: simülasyon partileri tamamlandı (24.10)

200 tohum, `npm run sim -- 200 --seviye 1|3|5 --parti standart|barbar`. Hedef standart partide %55–85, ejderhada %60–80; aralık dışı kalın. Sütunlar:
- "B1": Görev B1 sonu.
- "parti tamam": partiler tamamlandı, düşman listeleri değişmedi.
- "son": düşman listeleri düzeltildikten sonra.

**Tamamlanan eksikler** (`data/sim-partiler.json`, kod değişmedi):
- **Alt sınıf (3+):** Bor Champion, Mira Evoker, Tavi Life Domain, Sela Thief, Kael Hunter, Grum Path of the Berserker.
- **Köken feat'i (1):**
  - Bor ve Grum: Savage Attacker (Soldier).
  - Mira: Magic Initiate (Sage). Tavi: Magic Initiate (Acolyte).
  - Sela ve Kael: Alert (Criminal).
- **4. seviye yuvası:** herkese ASI +2, ana skora (STR, INT, WIS ya da DEX 17 → 19).
- **Büyüler SRD tablosu kadar:**
  - Mira ve Tavi 5. seviyede 4 cantrip + 9 hazır büyü (önce 2 + 5).
  - Kael 5. seviyede 6 hazır büyü (önce 1).
- **Scholar (Wizard 2):** Mira'ya Arcana uzmanlığı.
- **Test:** her parti, her seviyede köken feat'i, 3+ alt sınıf, 4. seviye yuvası, tablo kadar büyü ve yuva kurallarını denetliyor.

**Veride tamamlanamayan (motorda seçim ya da etki yok):**
- Etkisi oyunda olmayanlar: Savage Attacker ve Magic Initiate; alt sınıf özellikleri Frenzy dışında (Improved Critical, Potent Cantrip, Disciple of Life, Hunter's Prey, Fast Hands…).
- Divine Order seçimi yok: Tavi'nin Chain Mail'i için Protector varsayılıyor.
- Ranger'ın Deft Explorer uzmanlığı yok.
- İnsanın ikinci köken feat'i (Versatile) yok: sheet'te tek köken feat'i alanı var.
- Alt sınıf verisi 5. seviye sheet'inde durduğu için 1. seviye sheet'inde de görünüyor; özellikleri seviyeye göre açıldığı için etkisi yok.

**Frenzy (düzeltme):**
- B1'de "Frenzy hiç çalışmadı" yazılmıştı; bu yanlıştı.
- Motor, alt sınıf seçilmemişse SRD'deki tek alt sınıfı varsayılan alır (`gainedFeatures`). Grum'da Frenzy B1'de de açıktı.
- Doğrulama: 15 örnek savaşta (Düz, Kale, Orman; 5. seviye) 21 Frenzy isabeti oldu.
- Yeni test (`balance.test.ts`, "Frenzy simülasyonda çalışır") 3. ve 5. seviye Barbarian savaşlarında Frenzy isabetini sayıyor ve sayının sıfırdan büyük olmasını bekliyor.
- Barbarian sonuçlarındaki değişim bu yüzden Frenzy'den değil, ASI ve öbür üyelerin tamamlanmasından geliyor.

### 1. seviye

| Senaryo | Standart B1 | Standart, parti tamam | Standart son | Barbarian B1 | Barbarian son |
|---|---:|---:|---:|---:|---:|
| Düz | 76 | 76 | 76 | **93** | **93** |
| Çöl | 84 | **86** | 77 | **86** | 69 |
| Volkan | 78 | 76 | 76 | 77 | 78 |
| Volkan Young | 76 | 76 | 76 | 79 | 75 |
| Volkan Adult | 77 | **83** | 70 | 73 | 72 |
| Volkan Ancient | 77 | **83** | 70 | 73 | 72 |
| Volkan Wyrmling | 71 | 74 | 74 | 71 | 69 |
| Volkan şans | 66 | 71 | 71 | 60 | 68 |
| Orman | 76 | 78 | 78 | 73 | 70 |
| Orman Gece | 76 | 78 | 78 | 73 | 70 |
| Mağara | 85 | 83 | 83 | 80 | 80 |
| Koridor | 79 | 82 | 82 | 80 | 76 |
| Merdiven | 56 | **54** | 71 | 59 | 83 |
| Hazine | 58 | 58 | 58 | 55 | **51** |
| Kale | 80 | 83 | 83 | 83 | 82 |
| Kale Gece | 80 | 83 | 83 | 83 | 82 |
| Taverna ortada | 75 | 77 | 77 | 73 | 80 |
| Taverna uzakta | 81 | 82 | 82 | 79 | 79 |
| Taverna 8 masum | 66 | 61 | 61 | 59 | 57 |

### 3. seviye

| Senaryo | Standart B1 | Standart, parti tamam | Standart son | Barbarian B1 | Barbarian son |
|---|---:|---:|---:|---:|---:|
| Düz | 84 | **89** | 61 | **97** | **92** |
| Çöl | 62 | 65 | 65 | **54** | **50** |
| Volkan | 68 | 74 | 74 | 79 | 82 |
| Volkan Young | 80 | **85** | 69 | **85** | 70 |
| Volkan Adult | **59** | 61 | 61 | 75 | **81** |
| Volkan Ancient | **59** | 61 | 61 | 75 | **81** |
| Volkan Wyrmling | 79 | **82** | 69 | **87** | **83** |
| Volkan şans | 77 | 76 | 76 | 76 | 74 |
| Orman | 65 | 55 | 55 | 60 | 59 |
| Orman Gece | 65 | 55 | 55 | 60 | 59 |
| Mağara | 76 | 68 | 68 | 59 | 57 |
| Koridor | 79 | 75 | 75 | 63 | 59 |
| Merdiven | 75 | 79 | 79 | 73 | 74 |
| Hazine | 60 | 64 | 64 | **35** | **37** |
| Kale | 72 | 72 | 72 | **52** | 57 |
| Kale Gece | 72 | 72 | 72 | **52** | 57 |
| Taverna ortada | 65 | 68 | 68 | 57 | 63 |
| Taverna uzakta | 75 | 78 | 78 | 61 | 64 |
| Taverna 8 masum | 72 | 71 | 71 | **48** | **51** |

### 5. seviye

| Senaryo | Standart B1 | Standart, parti tamam | Standart son | Barbarian B1 | Barbarian son |
|---|---:|---:|---:|---:|---:|
| Düz | 63 | 68 | 68 | 81 | **94** |
| Çöl | 71 | 75 | 75 | 59 | 64 |
| Volkan | 69 | 83 | 83 | 79 | **93** |
| Volkan Young | 69 | **56** | 75 | 62 | 75 |
| Volkan Adult | 75 | 76 | 76 | 62 | 75 |
| Volkan Ancient | 75 | 75 | 75 | 62 | 72 |
| Volkan Wyrmling | 75 | **59** | 76 | 74 | **83** |
| Volkan şans | 67 | 74 | 74 | 64 | 73 |
| Orman | 68 | 77 | 77 | 67 | 81 |
| Orman Gece | 68 | 77 | 77 | 67 | 81 |
| Mağara | 77 | 77 | 77 | 68 | 81 |
| Koridor | 80 | 79 | 79 | 56 | 60 |
| Merdiven | 84 | **87** | 78 | **89** | 72 |
| Hazine | 80 | **90** | 84 | 69 | 73 |
| Kale | 77 | **88** | 79 | 66 | 70 |
| Kale Gece | 77 | **88** | 79 | 66 | 70 |
| Taverna ortada | 76 | 85 | 85 | 65 | **86** |
| Taverna uzakta | 80 | **87** | 77 | 74 | 78 |
| Taverna 8 masum | 79 | **89** | 85 | 72 | 80 |

### Düşman listesi düzeltmeleri

| Senaryo | Seviye | Eski | Yeni | Denemeler (standart) |
|---|---:|---|---|---|
| Merdiven | 1 | Skeleton 3, Giant Rat 2, Goblin Warrior 2 | Goblin Warrior 1 | 54 → **71** |
| Çöl | 1 | Gnoll Warrior 3, Giant Wolf Spider 2, Scout 1 | + Giant Lizard 1 | 86 → **77** |
| Volkan Adult / Ancient | 1 | Magmin 3, Magma Mephit 1, Kobold Warrior 3 | Magma Mephit 2 | 83 → **70** |
| Düz | 3 | Ogre 1, Gnoll Warrior 3, Worg 1, Wolf 2 | Gnoll Warrior 4 | 89 → **61** |
| Volkan Young | 3 | Hell Hound 1, Magmin 2, Imp 1, Kobold Warrior 2 | Imp 2 | 85 → **69** |
| Volkan Wyrmling | 3 | Hell Hound 2, Magmin 2 | + Kobold Warrior 2 | 82 → **69** |
| Volkan Young | 5 | Wyvern 1, Harpy 2 | Harpy 1 | 56 → **75** |
| Volkan Wyrmling | 5 | Wyvern 1, Hell Hound 2 | Hell Hound 1, Magmin 2 | 59 → **76** |
| Merdiven | 5 | Ghoul 1, Ghast 3, Bugbear Warrior 3, Skeleton 4, Bugbear Stalker 1 | Ghoul 1, Ghast 4, **Wight 3**, Skeleton 2, Bugbear Stalker 2 | 87 → 89 (Ghoul 2) → 91 (Ghast 4, Stalker 2) → **78** (3. deneme) |
| Hazine | 5 | Ghast 2 | Ghast 3 | 90 → **84** |
| Kale / Gece | 5 | Berserker 2 | Berserker 3 | 88 → **79** |
| Taverna uzakta | 5 | Tough Boss 2, Knight 2, Bandit Captain 2, Tough 1, Spy 2 | Tough Boss 2, Knight 3, Bandit Captain 3, Spy 1 | 87 → 89 → **77** |
| Taverna 8 masum | 5 | aynı | Tough Boss 2, Knight 2, Bandit Captain 3, Spy 2 | 89 → **85** |

- Haritada düşman yeri sınırlı: Taverna 9, Merdiven ve Hazine 12. Bu yüzden sayı artırmak yerine canavarlar değiştirildi.
- Merdiven 5. seviyede yakın dövüşçü eklemek işe yaramadı (%89, %91): merdivende parti yukarıdan ateş ediyor. Yaylı Wight'lar dengeyi getirdi.
- Ejderha senaryoları 5. seviyede zorlaştı (Young %56). Parti güçlenince savaş uzuyor ve ejderha daha sık uyanıyor; eşlik edenler azaltıldı.

### Aralık dışı kalanlar

- **Standart parti:** yok. 57 ölçümün hepsi aralıkta; sınıra yakınlar: Orman 3. seviye %55, Taverna 5. seviye %85.
- **Barbarian partisi** (şişirilmedi):
  - Zayıf: 1. seviye Hazine %51; 3. seviye Çöl %50, Hazine %37, Taverna 8 masum %51.
  - Güçlü: Düz %92–94; 5. seviye Volkan %93, Taverna ortada %86, Wyrmling %83; 3. seviye Adult/Ancient %81, Wyrmling %83.
  - Nedenleri:
    - Grum'un AC'si 14, Bor'un 19 (Defense, zincir zırh, kalkan). Grum hedef alınıp erken düşüyor.
    - Reckless Attack düşmana da avantaj veriyor; yapay zekâ bunu HP yarının üstündeyken her turda açıyor.
    - Action Surge ve Second Wind yok.
    - Hazine ve Çöl'de düşman sayısı ve çok saldırı yüksek; Taverna'da masumlar dağınık.
    - Düz ve Volkan'da (geniş, aynı yükseklik) Cleave ve Frenzy her turda çalıştığı için Barbarian standarttan güçlü.

## Görev B1: seviyeli senaryolar ve gerçek 1/3/5. seviye partiler (23.10)

200 tohum. Komut: `npm run sim -- 200 --seviye 1|3|5 --parti standart|barbar`. Senaryolar paralel koşar (4 süreç, seviye başına ~10 dk); tablo `sim-sonuc/` altına da yazılır. Hedef: standart partide %55–85, ejderha senaryolarında %60–80. Aralık dışı değerler kalın.

**Partiler** (`data/sim-partiler.json`):
- 1. ve 3. seviye büyü listeleri SRD tablosundaki sayı kadar dolu:
  - Mira: 3 cantrip; 4 / 6 hazır büyü (Burning Hands, Thunderwave, Shocking Grasp eklendi).
  - Tavi: 3 cantrip; 4 / 6 hazır büyü (Inflict Wounds, Hold Person…).
  - Kael: 2 / 3 hazır büyü (Hunter's Mark, Entangle).
- Skorlar 1–3. seviyede 5. seviyeyle aynı. İlk ASI 4. seviyede ve 5. seviye partisinde o yuva boş.
- Donanım SRD başlangıç altınıyla alınabilir: Bor 155 GP seçeneği, Tavi 110, Sela 100, Kael 150; Grum A seçeneği.
- **5. seviye sonuçları birebir aynı** (iki parti, 19 senaryo; Görev P1 tablosu). Bu yüzden 5. seviye partisinin eksikleri bilerek bırakıldı: Mira 2 cantrip, 4. seviye yuvaları boş, alt sınıf yok.
- Eski iskelet partiyle fark büyük: 1. seviyede alan büyüleri (Burning Hands, Thunderwave, Sleep) eski listeleri çok kolaylaştırdı (eski Koridor listesi %52 → %95, Hazine %98).

**Düşman listeleri** (`data/sim-senaryolar.json` `enemies.<seviye>`):
- Hepsi haritanın ortam listesinden (`data/monster-ortamlari.json`); test bunu denetler.
- XP bütçesi önceki görevlerdeki yöntemle: 5 kişilik parti için seviye başına "orta–zor" bütçe. 1. seviye ~250–600 XP, 3. seviye ~650–2600 XP; ejderha XP'si ayrıca sayılır.
- Liste başlangıç bölgesine sığmalı (Mağara'da en çok 8 düşman). Test her seviyeyi kurar.
- Eski 4 seviyeli listenin ortam dışı canavarları (Düz'deki Goblin ve Bugbear) değiştirildi.

| Senaryo | 1. seviye | 3. seviye |
|---|---|---|
| Düz | Gnoll Warrior 2, Worg 1, Wolf 2 | Ogre 1, Gnoll Warrior 3, Worg 1, Wolf 2 |
| Çöl | Gnoll Warrior 3, Giant Wolf Spider 2, Scout 1 | Death Dog 2, Gnoll Warrior 4, Giant Hyena 2, Scout 2 |
| Volkan | Magmin 2, Magma Mephit 2, Kobold Warrior 2, Steam Mephit 1 | Hell Hound 1, Magmin 2, Imp 1, Magma Mephit 2 |
| Volkan — Young | Magma Mephit 2, Kobold Warrior 3 | Hell Hound 1, Magmin 2, Imp 1, Kobold Warrior 2 |
| Volkan — Adult / Ancient | Magmin 3, Magma Mephit 1, Kobold Warrior 3 | Hell Hound 2, Magmin 2, Kobold Warrior 2 |
| Volkan — Wyrmling | Magmin 2, Magma Mephit 2, Kobold Warrior 3 | Hell Hound 2, Magmin 2 |
| Volkan — Young, şans | Kobold Warrior 3, Magma Mephit 2 | Hell Hound 1, Imp 1, Magmin 1 |
| Orman / Gece | Wolf 4, Goblin Warrior 4, Giant Spider 1 | Owlbear 1, Dire Wolf 3, Giant Spider 2, Wolf 2 |
| Mağara | Goblin Warrior 4, Grimlock 2, Darkmantle 2 | Ghoul 2, Giant Spider 2, Ettercap 1, Bugbear Warrior 2, Darkmantle 1 |
| Koridor | Skeleton 4, Zombie 2, Giant Rat 3 | Ghoul 2, Ghast 3, Skeleton 4 |
| Merdiven | Skeleton 3, Giant Rat 2, Goblin Warrior 2 | Ghoul 2, Ghast 2, Bugbear Warrior 1, Skeleton 3 |
| Hazine | Skeleton 4, Zombie 3, Ghoul 1, Giant Rat 2 | Ghoul 2, Ghast 3, Skeleton 3, Wight 1 |
| Kale / Gece | Goblin Warrior 4, Guard 2 | Hobgoblin Warrior 3, Goblin Warrior 3, Bugbear Warrior 1 |
| Taverna — ortada | Bandit 4, Tough 2, Cultist 3 | Tough 3, Bandit Captain 2, Spy 1, Bandit 2 |
| Taverna — uzakta | Bandit 4, Tough 2 | Tough 2, Bandit Captain 2, Spy 1, Bandit 2 |
| Taverna — 8 masum | Bandit 4, Tough 3 | Tough 2, Bandit Captain 2, Spy 2, Bandit 2 |

### 1. seviye

| Senaryo | XP | Standart | Barbarian |
|---|---:|---:|---:|
| Düz — haritasız | 400 | 76% | **93%** |
| Çöl — Gündüz | 500 | 84% | **86%** |
| Volkan | 500 | 78% | 77% |
| Volkan — Young (uyuyan) | 6175 (ejderha dahil) | 76% | 79% |
| Volkan — Adult (uyuyan) | 18475 | 77% | 73% |
| Volkan — Ancient (uyuyan) | 62475 | 77% | 73% |
| Volkan — Wyrmling (uyuyan) | 1575 | 71% | 71% |
| Volkan — Young, şans | 6175 | 66% | 60% |
| Orman | 600 | 76% | 73% |
| Orman — Gece | 600 | 76% | 73% |
| Mağara — karanlık | 500 | 85% | 80% |
| Dungeon — Koridor | 375 | 79% | 80% |
| Dungeon — Merdiven | 300 | 56% | 59% |
| Dungeon — Hazine | 600 | 58% | 55% |
| Kale — Gündüz | 250 | 80% | 83% |
| Kale — Gece | 250 | 80% | 83% |
| Taverna — 4 ortada | 375 | 75% | 73% |
| Taverna — 4 uzakta | 300 | 81% | 79% |
| Taverna — 8 uzakta | 400 | 66% | 59% |

### 3. seviye

| Senaryo | XP | Standart | Barbarian |
|---|---:|---:|---:|
| Düz — haritasız | 950 | 84% | **97%** |
| Çöl — Gündüz | 1400 | 62% | **54%** |
| Volkan | 1300 | 68% | 79% |
| Volkan — Young (uyuyan) | 7050 | 80% | **85%** |
| Volkan — Adult (uyuyan) | 19650 | **59%** | 75% |
| Volkan — Ancient (uyuyan) | 63650 | **59%** | 75% |
| Volkan — Wyrmling (uyuyan) | 2700 | 79% | **87%** |
| Volkan — Young, şans | 6900 | 77% | 76% |
| Orman | 1800 | 65% | 60% |
| Orman — Gece | 1800 | 65% | 60% |
| Mağara — karanlık | 1750 | 76% | 59% |
| Dungeon — Koridor | 1950 | 79% | 63% |
| Dungeon — Merdiven | 1650 | 75% | 73% |
| Dungeon — Hazine | 2600 | 60% | **35%** |
| Kale — Gündüz | 650 | 72% | **52%** |
| Kale — Gece | 650 | 72% | **52%** |
| Taverna — 4 ortada | 1450 | 65% | 57% |
| Taverna — 4 uzakta | 1350 | 75% | 61% |
| Taverna — 8 uzakta | 1550 | 72% | **48%** |

### 5. seviye (değişmedi)

| Senaryo | XP | Standart | Barbarian |
|---|---:|---:|---:|
| Düz — haritasız | 2150 | 63% | 81% |
| Çöl — Gündüz | 5200 | 71% | 59% |
| Volkan | 4100 | 69% | 79% |
| Volkan — Young (uyuyan) | 8600 | 69% | 62% |
| Volkan — Adult (uyuyan) | 20300 | 75% | 62% |
| Volkan — Ancient (uyuyan) | 64300 | 75% | 62% |
| Volkan — Wyrmling (uyuyan) | 4800 | 75% | 74% |
| Volkan — Young, şans | 8400 | 67% | 64% |
| Orman | 5200 | 68% | 67% |
| Orman — Gece | 5200 | 68% | 67% |
| Mağara — karanlık | 3450 | 77% | 68% |
| Dungeon — Koridor | 7050 | 80% | 56% |
| Dungeon — Merdiven | 3050 | 84% | **89%** |
| Dungeon — Hazine | 6200 | 80% | 69% |
| Kale — Gündüz | 4650 | 77% | 66% |
| Kale — Gece | 4650 | 77% | 66% |
| Taverna — 4 ortada | 6000 | 76% | 65% |
| Taverna — 4 uzakta | 5000 | 80% | 74% |
| Taverna — 8 uzakta | 5000 | 79% | 72% |

### Denemeler

| Senaryo | Seviye | Denemeler (XP → standart) |
|---|---:|---|
| Düz | 1 | 300 → 98%; 600 → 10%; **400 → 76%** |
| Çöl | 1 | 400 → 98%; 700 → 47%; **500 → 84%** |
| Volkan | 1 | 400 → 95%; 650 → 45%; **500 → 78%** |
| Volkan — Young | 1 | 4 kobold+mephit → 82%; **+1 mephit → 76%** |
| Volkan — Adult / Ancient | 1 | 92%; 92%; **77%** |
| Volkan — Wyrmling | 1 | 94%; 84%; **71%** |
| Volkan — şans | 1 | 82%; 86%; **66%** |
| Mağara | 1 | 400 → 88%; 550 → 92%; **500 (8 düşman) → 85%** |
| Koridor | 1 | 325 → 95%; 450 → 52%; **375 → 79%** |
| Hazine | 1 | 300 → 98%; 500 → 92%; **600 → 58%** |
| Taverna — ortada | 1 | 300 → 98%; 450 → 52%; **375 → 75%** |
| Taverna — 8 masum | 1 | 300 → 94%; **400 → 66%** |
| Düz | 3 | 1150 → 34%; **950 → 84%** |
| Çöl | 3 | 1200 → 86%; **1400 → 62%** |
| Volkan — Young | 3 | 6350 → 100%; **7050 → 80%** |
| Volkan — Adult / Ancient | 3 | 100%; 91%; **59%** (deneme bitti) |
| Volkan — Wyrmling | 3 | 98%; **79%** |
| Volkan — şans | 3 | 96%; **77%** |
| Mağara | 3 | 1000 → 97%; 1400 → 93%; **1750 → 76%** |
| Koridor | 3 | 1700 → 86%; **1950 → 79%** |
| Merdiven | 3 | 1200 → 90%; **1650 → 75%** |
| Hazine | 3 | 1450 → 97%; 2150 → 89%; **2600 → 60%** |
| Taverna — ortada | 3 | 1000 → 95%; **1450 → 65%** |
| Taverna — uzakta | 3 | 1100 → 91%; 1550 → 54%; **1350 → 75%** |
| Taverna — 8 masum | 3 | 1100 → 95%; **1550 → 72%** |

### Aralık dışı kalanlar

- **Standart, 3. seviye, Adult ve Ancient Red (%59, hedef %60–80):** 3 deneme bitti. 2. denemede %91, 3. denemede eşlik eden Hell Hound 1 → 2 ile %59 oldu; arada uygun canavar adımı yok. Ejderha uyanınca parti hep kaybediyor. Kazanma oranı eşlik edenlerin ne kadar sürede öldüğüne bağlı (uyanma %9 → %25).
- 1. seviye çok hassas: 100–200 XP fark %98'den %10'a indirebiliyor (Düz 300 → 600). Bir Ogre ya da Bugbear kadar fark sonucu belirliyor; listeler bu yüzden sınırlara yakın (Merdiven 56, Hazine 58).

### Barbarian partisi (not; parti şişirilmedi)

- 1. seviyede standarda yakın (ortalama ~1 puan düşük). Düz %93: haritasızda Cleave ve Reckless hep çalışıyor (5. seviyede de %81).
- 3. seviyede ortalama ~6 puan düşük. Aralık dışı:
  - Hazine %35, Taverna 8 masum %48, Kale %52, Çöl %54.
  - Ejderha senaryoları: Wyrmling %87, Young %85.
  - Düz %97.
- Nedenleri:
  - Grum'un AC'si 14, Bor'un 19.
  - Reckless Attack düşmana da avantaj veriyor.
  - ~~Grum'da alt sınıf seçili değil, Frenzy çalışmıyor~~ (yanlış; Görev B2: motor varsayılan alt sınıfı kullanıyor, Frenzy çalışıyordu).
- 5. seviyedeki sapmalar sürüyor: Koridor %56, Çöl %59, Merdiven %89.

## Görev P1: yan el, Nick, Two-Weapon Fighting, Versatile (23.10)

200 tohum, 5. seviye. "Önce" Görev P-Barbarian sonu. Yan el partisi (`--parti yanel`): Sela, Rapier yerine Shortsword (Vex) ile yan elde Dagger (Nick) kullanır; diğer üyeler standart.

| Senaryo | Standart önce | Standart sonra | Barbarian önce | Barbarian sonra | Yan el partisi |
|---|---:|---:|---:|---:|---:|
| Düz — haritasız | 63% | 63% | 81% | 81% | 64% |
| Çöl — Gündüz | 71% | 71% | 59% | 59% | 68% |
| Volkan | 69% | 69% | 79% | 79% | 66% |
| Volkan — Young | 69% | 69% | 62% | 62% | 68% |
| Volkan — Adult | 75% | 75% | 62% | 62% | 74% |
| Volkan — Ancient | 75% | 75% | 62% | 62% | 73% |
| Volkan — Wyrmling | 75% | 75% | 74% | 74% | 75% |
| Volkan — Young, şans | 67% | 67% | 64% | 64% | 64% |
| Orman | 68% | 68% | 67% | 67% | 67% |
| Orman — Gece | 68% | 68% | 67% | 67% | 67% |
| Mağara | 77% | 77% | 68% | 68% | 74% |
| Dungeon — Koridor | 79% | 80% | 56% | 56% | 82% |
| Dungeon — Merdiven | 84% | 84% | 89% | 89% | 83% |
| Dungeon — Hazine | 80% | 80% | 69% | 69% | 80% |
| Kale — Gündüz | 77% | 77% | 66% | 66% | 73% |
| Kale — Gece | 77% | 77% | 66% | 66% | 73% |
| Taverna — 4 ortada | 76% | 76% | 65% | 65% | 72% |
| Taverna — 4 uzakta | 80% | 80% | 74% | 74% | 79% |
| Taverna — 8 uzakta | 79% | 79% | 72% | 72% | 78% |

- **Standart ve Barbarian partisi değişmedi** (Koridor +1 puan, gürültü düzeyinde). Partilerde yan el silahı yok. Versatile yalnızca Mira'nın Quarterstaff'ını etkiliyor (1d8); Mira yakın dövüşe nadiren giriyor. Bor ve Tavi kalkanlı.
- **Aralık dışı senaryo yok.** Merdiven standart partide 84, sınırın içinde; düşman listesi değişmedi. Barbarian'ın Koridor (56) ve Merdiven (89) sapmaları P-Barbarian'dan kalıyor.
- **Yan el partisi standarda yakın** (−6…+3 puan). Rapier'in 1d8'i yerine 1d6 + 1d4 (yan elde değiştiricisiz) geliyor. Sela çoğu turda yay kullandığı için fark küçük.
- **Yapay zekâ yan el saldırısını kullanıyor.** 15 savaşlık örnekte (Düz, Kale, Orman) Nick ile 29 ek saldırı yapıldı. Yaylar yan eli engellemiyor (bkz. DECISIONS).

## Görev P-Barbarian: Barbarian 1–5 ve Barbarian partisi (23.10)

200 savaş × senaryo, tohum 1–200.
- **Standart parti:** Bor (Fighter), Mira, Tavi, Sela, Kael.
- **Barbarian partisi:** Bor yerine Grum.
  - Orc Barbarian, Path of the Berserker. STR 17, DEX 14, CON 14; zırhsız, AC 14 (Unarmored Defense).
  - Greataxe (Cleave) ve Handaxe (Vex). Komut: `npm run sim -- 200 --parti barbar`.
- Motor değişikliği standart partinin sonucunu değiştirmedi: düşman listeleri değişmeden önceki ölçüm Görev P0 tablosuyla birebir aynı.
- **Yapay zekâ:**
  - Rage: yaralıysa ya da 10 ft içinde düşman varsa; uzatma, eylemi bittiyse ve Rage o tur uzamadıysa.
  - Reckless Attack: HP yarıdan fazlaysa ve en iyi seçenek STR ile silah saldırısıysa.

### 5. seviye (19 senaryo)

Düşman listesi düzeltmeleri; canavar verisi ve oyuncu gücü değişmedi, canavarlar ortam listesinden:

| Senaryo | Eski | Yeni | Deneme |
|---|---|---|---|
| Volkan | Hell Hound 2, Imp 2 | Hell Hound 2, Imp **3** | 2 (1.: Hell Hound 3 → standart %34) |
| Dungeon — Merdiven | Ghoul 2, Ghast 2, Skeleton 4 | Ghoul **1**, Ghast **3**, Skeleton 4 | 2 (1.: Ghast 3, Skeleton 3 → %88 / %89) |
| Düz — haritasız | Ogre 1 | Ogre **2** | 1 |
| Volkan — Adult / Ancient | Wyvern 1, Harpy 2 | Wyvern 1 (Harpy yok) | 1 |

| Senaryo | Standart (önce → sonra) | Barbarian partisi |
|---|---:|---:|
| Düz — haritasız | 77% → **63%** | **81%** |
| Çöl — Gündüz | 71% | 59% |
| Volkan | 84% → **69%** | **79%** |
| Volkan — Young Red | 69% | 62% |
| Volkan — Adult Red | 67% → **75%** | **62%** |
| Volkan — Ancient Red | 66% → **75%** | **62%** |
| Volkan — Wyrmling | 75% | 74% |
| Volkan — Young Red, şans | 67% | 64% |
| Orman / Orman — Gece | 68% | 67% |
| Mağara — karanlık | 77% | 68% |
| Dungeon — Koridor | 79% | 56% |
| Dungeon — Merdiven | 84% → **84%** | **89%** |
| Dungeon — Hazine | 80% | 69% |
| Kale / Kale — Gece | 77% | 66% |
| Taverna — ortada | 76% | 65% |
| Taverna — uzakta | 80% | 74% |
| Taverna — 8 masum | 79% | 72% |

- Barbarian partisi standart partiden ortalama ~7 puan zayıf. Grum'un AC'si 14, Bor'un 19 (Defense, zincir zırh, kalkan); Action Surge ve Second Wind yok. Reckless Attack düşmanlara da avantaj veriyor.
  - Koridor'da 100 tohumluk deney: Reckless kapalı %53, AC 14 %49 (AC 13 iken %46). İkisi de tek başına küçük.
- **Kabul edilen sapma:** Merdiven Barbarian partisinde %89 (iki deneme bitti; standart partide %84).
- Düz (haritasız) Barbarian partisine çok uygun: aynı yükseklikteki herkes erişimde, Cleave ve Reckless hep çalışıyor.

### 1. ve 3. seviye (yeni `byLevel` listeleri)

5. seviye listeleri 1. ve 3. seviye partisine uygun değil (1. seviyede %0). Dört temsilî senaryoya seviyeye göre liste eklendi; XP bütçesi 1. seviyede ~250–450, 3. seviyede ~650–1700.
- Kalan 15 senaryonun 1. ve 3. seviye listesi yok.
- **Önemli:** 1. ve 3. seviyede parti iskelettir. Skorlar, donanım ve büyüler 5. seviye partisiyle aynı; yalnızca seviyeye bağlı özellikler ve büyüler kesiliyor.

| Senaryo | Seviye | XP (1. deneme → 2.) | Standart (1. → 2.) | Barbarian (1. → 2.) |
|---|---:|---:|---:|---:|
| Düz — haritasız | 1 | 300 | 73% | 81% → 87% |
| Orman | 1 | 300 → 450 | 100% → **91%** | 100% → **96%** |
| Dungeon — Koridor | 1 | 325 → 450 | 92% → **52%** | 92% → **41%** |
| Kale — Gündüz | 1 | 400 → 250 | 19% → 80% | 13% → 82% |
| Düz — haritasız | 3 | 800 → 1500 | 100% → 72% | 100% → **94%** |
| Orman | 3 | 750 → 1400 | 100% → **95%** | 100% → **98%** |
| Dungeon — Koridor | 3 | 800 → 1700 | 100% → 85% | 99% → 70% |
| Kale — Gündüz | 3 | 1000 → 650 | 41% → 72% | 23% → 52% |

- 1. seviye Düz'de Barbarian partisinin 1. ve 2. sonucu farklı. Aynı liste, ama Grum'un dizilimi AC 13'ten 14'e çıktı.
- **Kabul edilen sapmalar** (iki deneme bitti):
  - 1. seviye: Orman çok kolay (%91 / %96), Koridor çok zor (%52 / %41).
  - 3. seviye: Orman çok kolay (%95 / %98), Barbarian partisinde Düz %94 ve Kale %52.
- Öneri: 1. ve 3. seviye için bütün senaryolarda gerçek seviye partisi (seviyeye uygun skor ve donanım) ve liste tasarımı ayrı bir iş olmalı.

## Görev P0: Weapon Mastery, Fighting Style, düşman listesi düzeltmeleri (22.10)

200 savaş × 19 senaryo, tohum 1–200.
- **Önce:** Görev N sonu.
- **Ara:** parti mastery ve Fighting Style aldı, düşman listeleri aynı.
- **Sonra:** düzeltilen düşman listeleriyle.

**Parti değişikliği:**
- Bor: Defense (+1 AC → 19); mastery Longsword (Sap), Light crossbow (Slow) ve iki taşımadığı silah.
- Kael: Archery; mastery Longbow (Slow), Shortsword (Vex).
- Sela: mastery Rapier (Vex), Shortbow (Vex).
- Mira ve Tavi'nin mastery hakkı yok.
- Motor değişikliği masterysiz partide davranışı değiştirmedi: 30 tohumluk zar dizisi parmak izi 19 senaryoda birebir aynı.

**Düşman listesi düzeltmeleri** (canavar verisi değişmedi; yalnızca haritanın ortam listesinden canavarlar; senaryo başına en çok 2 deneme):

| Senaryo | Eski liste | Yeni liste | Deneme |
|---|---|---|---|
| Dungeon — Koridor | Wight 2, Ghast 2, … | Wight **3**, Ghast **3** (diğerleri aynı) | 1 |
| Dungeon — Hazine | Wight 2, Ghast 1, Ghoul 2, … | Wight **3**, Ghast **2**, Ghoul **0** | 2 (1.: 13 düşman başlangıç bölgesine sığmadı) |
| Volkan — Wyrmling | Wyvern 1, Hell Hound 1 | Hell Hound **2** | 1 |
| Taverna — 4 masum ortada | Tough Boss 2, Tough 1, … | Tough Boss **3**, Tough **0** | 2 (1.: Tough +1 bölgeye sığmadı) |

Taverna'da aynı değişiklik "uzakta" senaryolarına da denendi: %51'e düştüler. Bu yüzden yalnızca "ortada" senaryosunda kaldı. **Kabul edilen sapma:** üç Taverna senaryosu artık birebir aynı düşmanlarla karşılaştırılamıyor.

| Senaryo | XP (önce → sonra) | Parti kazandı (önce → ara → sonra) | Berabere | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC | Kurtarılan masum |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Düz — haritasız | 1700 | 72% → 77% → **77%** | 1% | 5.9 | 0.28 | 19% | 1.17 | – |
| Çöl — Gündüz | 5200 | 57% → 71% → **71%** | 0% | 7.7 | 0.39 | 27% | 1.42 | – |
| Volkan | 3900 | 72% → 84% → **84%** | 3% | 9.6 | 0.78 | 53% | 0.86 | – |
| Volkan — uyuyan Young Red Dragon | 8600 | 68% → 69% → **69%** | 0% | 5.9 | 1.17 | 78% | 1.14 | – |
| Volkan — uyuyan Adult Red Dragon | 20700 | 66% → 67% → **67%** | 0% | 5.7 | 1.17 | 79% | 1.22 | – |
| Volkan — uyuyan Ancient Red Dragon | 64700 | 66% → 66% → **66%** | 0% | 5.4 | 1.47 | 81% | 0.93 | – |
| Volkan — uyuyan Red Dragon Wyrmling | 4100 → 4800 | 88% → 93% → **75%** | 0% | 6.7 | 1.08 | 77% | 1.33 | – |
| Volkan — uyuyan Young Red, dragonWake: chance | 8400 | 66% → 67% → **67%** | 0% | 5.6 | 1.02 | 68% | 1.25 | – |
| Orman | 5200 | 61% → 68% → **68%** | 1% | 5.9 | 0.24 | 20% | 1.57 | – |
| Orman — Gece | 5200 | 61% → 68% → **68%** | 1% | 5.9 | 0.24 | 20% | 1.57 | – |
| Mağara — karanlık | 3450 | 64% → 77% → **77%** | 13% | 9.8 | 0.31 | 24% | 0.93 | – |
| Dungeon — Koridor (meşale) | 5900 → 7050 | 86% → 89% → **79%** | 1% | 6.8 | 0.36 | 30% | 1.18 | – |
| Dungeon — Merdiven | 2800 | 86% → 84% → **84%** | 14% | 6.9 | 0.09 | 6% | 0.27 | – |
| Dungeon — Hazine odası | 5450 → 6200 | 85% → 87% → **80%** | 0% | 6.6 | 0.39 | 28% | 1.15 | – |
| Kale — Gündüz | 4650 | 64% → 77% → **77%** | 5% | 10.4 | 0.49 | 33% | 1.05 | – |
| Kale — Gece | 4650 | 64% → 77% → **77%** | 5% | 10.4 | 0.49 | 33% | 1.05 | – |
| Taverna — 4 masum ortada | 5000 → 6000 | 84% → 89% → **76%** | 1% | 9.4 | 0.75 | 49% | 1.47 | 0.00/4 |
| Taverna — 4 masum düşmandan uzakta | 5000 | 66% → 80% → **80%** | 2% | 8.9 | 0.69 | 45% | 1.29 | 3.51/4 |
| Taverna — 8 masum düşmandan uzakta | 5000 | 62% → 79% → **79%** | 3% | 9.4 | 0.69 | 45% | 1.33 | 5.29/8 |

- Mastery ve Fighting Style partiyi belirgin güçlendirdi: ortalama +7 puan; en çok Çöl (+14), Mağara (+13), Kale (+13), Taverna uzakta (+14/+17). Ejderha senaryoları neredeyse değişmedi: ejderha nefesi ve yüksek AC'de Sap/Vex/Slow'un etkisi az.
- Bütün senaryolar hedef aralıkta (%55–85). Volkan %84 ve Merdiven %84 üst sınıra yakın; bir sonraki parti güçlendirmesinde ilk bunlar aşar.

## Görev N: büyü verisi SRD 5.2.1'e eşitlendi, seviye altyapısı (22.10)

200 savaş × 19 senaryo, tohum 1–200. "Önce": Görev N öncesi (fab08f0). "Sonra": Görev N.

**Neden değişti:** Yalnızca büyü verisinin SRD 5.2.1 düzeltmeleri.
- Partinin kullandıkları: Cure Wounds 1d8 → 2d8 (Tavi, Kael), Healing Word 1d4 → 2d4 (Tavi), Sleep (Mira) 5d8 HP havuzu → WIS save ve Incapacitated (her tur sonu save).
- Altyapı değişiklikleri (özellik motoru, kaynak modeli, alt sınıf, ASI/feat, dinlenme, `--seviye`) çıktıyı değiştirmedi. Doğrulama: büyü düzeltmesinden sonra alınan ara ölçümle, Görev N sonundaki ölçüm 19 senaryonun hepsinde satır satır aynı. Ayrıca 30 tohumluk parmak izi (komut dizisi, zar dizisi, son HP'ler) her adımda birebir aynı.

| Senaryo | XP | Parti kazandı (önce → sonra) | Berabere | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC | Kurtarılan masum |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Düz — haritasız | 1700 | 66% → **72%** | 0% → 1% | 5.6 → 5.8 | 0.28 → 0.26 | 22% → 18% | 1.70 → 1.44 | – |
| Çöl — Gündüz | 5200 | 57% → **57%** | 1% | 7.7 → 7.8 | 0.45 → 0.50 | 34% | 2.04 → 1.93 | – |
| Volkan | 3900 | 64% → **72%** | 9% → 7% | 11.0 → 10.6 | 0.98 → 0.91 | 58% → 55% | 1.36 → 1.14 | – |
| Volkan — uyuyan Young Red Dragon | 8600 | 70% → **68%** | 0% | 5.8 | 1.06 → 1.11 | 73% | 1.25 | – |
| Volkan — uyuyan Adult Red Dragon | 20700 | 67% → **66%** | 0% | 5.8 | 1.15 → 1.18 | 77% → 75% | 1.26 | – |
| Volkan — uyuyan Ancient Red Dragon | 64700 | 67% → **66%** | 0% | 5.5 | 1.42 → 1.44 | 78% | 0.99 → 1.00 | – |
| Volkan — uyuyan Red Dragon Wyrmling | 4100 | 88% → **88%** | 0% | 5.9 → 5.7 | 0.81 → 0.83 | 65% → 67% | 0.92 → 0.83 | – |
| Volkan — uyuyan Young Red, dragonWake: chance (varsayılan %2) | 8400 | 65% → **66%** | 1% | 5.5 | 1.01 → 0.97 | 68% → 66% | 1.33 → 1.32 | – |
| Orman | 5200 | 59% → **61%** | 0% | 5.7 → 5.8 | 0.23 → 0.18 | 19% → 15% | 2.08 → 2.06 | – |
| Orman — Gece | 5200 | 59% → **61%** | 0% | 5.7 → 5.8 | 0.23 → 0.18 | 19% → 15% | 2.08 → 2.06 | – |
| Mağara — karanlık | 3450 | 66% → **64%** | 12% → 16% | 10.1 → 10.3 | 0.57 → 0.58 | 39% | 1.50 → 1.32 | – |
| Dungeon — Koridor (meşale) | 5900 | 80% → **86%** | 0% | 6.2 → 6.1 | 0.36 → 0.25 | 28% → 21% | 1.23 → 1.07 | – |
| Dungeon — Merdiven | 2800 | 84% → **86%** | 13% → 12% | 6.8 → 6.6 | 0.08 → 0.07 | 7% → 6% | 0.34 → 0.28 | – |
| Dungeon — Hazine odası | 5450 | 84% → **85%** | 0% | 6.2 → 6.1 | 0.34 → 0.33 | 27% | 1.15 → 1.08 | – |
| Kale — Gündüz | 4650 | 61% → **64%** | 6% → 7% | 10.6 → 10.8 | 0.65 → 0.55 | 43% → 36% | 1.67 → 1.53 | – |
| Kale — Gece | 4650 | 61% → **64%** | 6% → 7% | 10.6 → 10.8 | 0.65 → 0.55 | 43% → 36% | 1.67 → 1.53 | – |
| Taverna — 4 masum ortada | 5000 | 82% → **84%** | 2% | 9.1 → 8.8 | 0.71 → 0.60 | 47% → 40% | 1.20 → 1.13 | 0.00/4 |
| Taverna — 4 masum düşmandan uzakta, varsayılan | 5000 | 60% → **66%** | 3% → 2% | 9.5 → 9.6 | 0.92 → 0.88 | 57% → 53% | 1.91 → 1.73 | 3.22/4 → 3.32/4 |
| Taverna — 8 masum düşmandan uzakta | 5000 | 61% → **62%** | 2% | 10.2 → 9.7 | 0.92 → 0.84 | 59% → 54% | 1.99 → 1.89 | 4.49/8 → 4.66/8 |

- Parti genelde biraz güçlendi (iyileştirme iki katına yakın). Ejderha senaryoları ve Mağara hafif düştü: Sleep artık yüksek HP'li düşmanı da etkileyebiliyor ama yalnızca Incapacitated veriyor ve her tur sonu kurtarma zarıyla bitiyor.
- Bütün senaryolar hedef aralıkta (%55–85; Dungeon Koridor %86 sınırda). Düşman listeleri değiştirilmedi.

## Eski ve yeni tablo

Eski: ilk ölçüm (29d06f0). Yeni: sınıf özellikleri (Sneak Attack, Action Surge, Second Wind, Hunter's Mark, konsantrasyon, kalıcı Spiritual Weapon ve Spirit Guardians, fırsat saldırısı) ve yeni masum kuralı ile.

**Taverna, yeni kazanma tanımı:** parti, düşmanlar yenilince kazanır. Masum ölümü sonucu etkilemez, yalnızca "kurtarılan masum" olarak sayılır. Eski taverna sayıları sıkı kuralla ölçüldü: masumların yarısı ölünce kaybediliyordu. Eski "parti arkasında" senaryosu artık varsayılan yerleşimdir: düşmandan en uzak.

| Senaryo | XP | Parti kazandı (eski → yeni) | Berabere | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC | Ort. kurtarılan masum (yeni) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Düz — haritasız | 4850 | 3% → **25%** | 0% → 4% | 6.4 → 8.6 | 0.49 → 0.60 | 40% → 43% | 4.42 → 3.48 | – |
| Çöl — Gündüz | 4400 | 43% → **61%** | 1% → 1% | 11.1 → 9.8 | 0.50 → 0.45 | 40% → 32% | 2.79 → 1.95 | – |
| Volkan | 4400 | 99% → **99%** | 0% → 0% | 6.6 → 5.6 | 0.07 → 0.09 | 6% → 7% | 0.32 → 0.36 | – |
| Orman | 4550 | 39% → **46%** | 2% → 1% | 10.2 → 8.9 | 0.68 → 0.61 | 49% → 47% | 2.67 → 2.60 | – |
| Mağara — karanlık | 3950 | 40% → **43%** | 6% → 8% | 12.9 → 11.9 | 0.80 → 0.78 | 51% → 51% | 2.53 → 2.44 | – |
| Kale — Gündüz | 3950 | 43% → **53%** | 5% → 4% | 11.3 → 10.3 | 0.67 → 0.69 | 43% → 47% | 2.33 → 1.89 | – |
| Taverna — 4 masum ortada | 2550 | 21% → **99%** | 0% → 0% | 2.3 → 5.5 | 0.04 → 0.15 | 4% → 12% | 0.10 → 0.44 | 0.72 / 4 |
| Taverna — 4 masum düşmandan uzakta, varsayılan | 2550 | 79% → **94%** | 1% → 0% | 7.1 → 6.5 | 0.22 → 0.42 | 18% → 28% | 0.89 → 0.88 | 3.68 / 4 |

- **Ort. düşmüş PC:** savaş sonunda 0 HP'de olup ölmemiş (ölmekte veya stabil) karakter.
- **Berabere:** 20 turda bitmedi.

## Güncel durum: yay kuralı düzeltildi + yapay zekâ yakın dövüşe yürüyor (16.10, f7dcd12)

8 senaryo × 200 tohum. Sütunlar sırayla: ilk ölçüm (29d06f0) → sınıf özellikleri → mağara ışığı ve itme (51aa65e) → ortamın yay kuralı düzeltildi (304de87) → parti yürüyerek daha iyi saldırıya ulaşıyorsa önce yürür (f7dcd12, **güncel**).

| Senaryo | XP | İlk | Sınıf öz. | Mağara+itme | Yay kuralı | **Güncel** | Berabere | Ort. ölen PC | En az 1 ölüm | Kurtarılan masum |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Düz — haritasız | 4850 | 3% | 25% | 25% | 25% | **25%** | 4% | 0.60 | 43% | – |
| Çöl — Gündüz | 4400 | 43% | 61% | 61% | 35% | **46%** | 2% | 0.54 | 39% | – |
| Volkan | 4400 | 99% | 99% | 100% | 100% | **100%** (lavJump ile de 100%) | 0% | 0.05 | 5% | – |
| Orman | 4550 | 39% | 46% | 46% | 66% | **53%** | 5% | 0.54 | 41% | – |
| Mağara — karanlık | 3950 | 40% | 43% | 37% | 54% | **59%** | 5% | 0.64 | 39% | – |
| Kale — Gündüz | 3950 | 43% | 53% | 53% | 53% | **65%** | 2% | 0.54 | 38% | – |
| Taverna — 4 masum ortada | 2550 | 21%* | 99% | 99% | 99% | **99%** | 0% | 0.10 | 8% | 0.77 / 4 |
| Taverna — 4 masum düşmandan uzakta | 2550 | 79%* | 94% | 94% | 94% | **99%** | 0% | 0.13 | 11% | 3.97 / 4 |
| Taverna — 8 masum düşmandan uzakta | 2550 | – | – | – | – | **95%** | 0% | 0.24 | 19% | 6.29 / 8 |

\* Eski sıkı masum kuralıyla (masumların yarısı ölünce kayıp).

Masum sayısı artık GM ayarı (Taverna varsayılan 4, Şehir Meydanı 6, 0–12). 8 masumlu satır bu ayarla eklendi: kalabalık taverna masumları korumayı zorlaştırıyor (kurtarılan %79, 4 masumda %99), partiye etkisi küçük (95%).

**Yay kuralının etkisi:**
- **Çöl (61% → 35%):** Düşüşün nedeni kural değildi. Dezavantaj kalkınca savaşçı yakın dövüşe yürümeyi bırakıp arbaletle atmaya başladı; arbalet (1d8+1) kılıçtan (1d8+4) zayıf. Düşmanın menzilli saldırıları da güçlendi: Ogre'nin ciriti 2d6+4 ve goblin okları artık dezavantajsız.
- **Yapay zekâ düzeltmesi (f7dcd12):** Parti üyesi bu tur yürüyerek en az %25 daha iyi bir saldırıya güvenle ulaşabiliyorsa önce yürüyor. Çöl 46%'ya, Kale 65%'e, Taverna 99%'a çıktı.
- **Orman ve mağara:** Partinin okçuları artık dezavantajsız. Ormanda yakın dövüşe yürüme bir kısmını geri aldı (66% → 53%): ağaçlar arasında yakın dövüş, partiyi kalabalık düşman grubunun içine sokuyor.

**Sayı önerileri (güncel tabloya göre, uygulanmadı).** Hedef %60–80; canavar değerleri değişmesin, yalnızca senaryodaki düşman sayıları:

| Senaryo | Şu an | Öneri | Gerekçe |
|---|---:|---|---|
| Düz | 25% | Hill Giant çıkar (4850 → 3050 XP) | Haritasızda siper ve menzil yok; bütün düşmanlar ilk turdan vurur |
| Çöl | 46% | Minotaur of Baphomet çıkar (4400 → 3700) | Hedefin altında; en sert yakın dövüşçülerden biri |
| Volkan | 100% | Önce harita: düşman başlangıç bölgesi adacıklardan kara köprüsüne alınsın | Sayı artırmak sorunu çözmez |
| Orman | 53% | 2 Wolf ve 1 Giant Spider çıkar (4550 → 4250) | Hedefin hemen altında |
| Mağara | 59% | 1 Ghoul çıkar (3950 → 3750) | Neredeyse hedefte; berabere 5% |
| Kale | 65% | Değişiklik yok | Hedefte |
| Taverna | 99% | 1 Ogre ve 1 Bandit Captain ekle (2550 → 3450) | Masum kuralı değişince fazla kolay |

## Gece varyantları ve gizlenme kuralları (Görev K)

Yeni senaryolar `orman-gece` ve `kale-gece`; düşmanlar gündüzle aynı. Komut: `npm run sim -- 200 orman orman-gece kale kale-gece`. Hedef %55–85.

| Senaryo | XP | Parti kazandı | Berabere | Ort. tur | Ort. ölen PC | Durum |
|---|---:|---:|---:|---:|---:|---|
| Orman | 5200 | 59% | 0% | 5.7 | 0.23 | ✓ |
| Orman — Gece | 5200 | **59%** | 0% | 5.7 | 0.23 | ✓ |
| Kale — Gündüz | 4650 | 61% | 6% | 10.6 | 0.65 | ✓ |
| Kale — Gece | 4650 | **61%** | 6% | 10.6 | 0.65 | ✓ |

- Gece sonuçları gündüzle birebir aynı. Bu beklenen sonuç: gece kuralı (`night`) yalnızca gizlenmeyi etkiliyor, yapay zekâ ise hiçbir tarafta Gizlen kullanmıyor. Görüş sınırı (`darkness`) gece haritalarına eklenmedi (Şehir meydanı gecede isteğe bağlı kaldı).
- Yeniden kurmaya gerek olmadı (ikisi de aralıkta).
- Gece etkisi oyuncu gizlendiğinde ortaya çıkar; sayısal etkisi DECISIONS.md'de (Görev K): Stealth +5 bir karakterin gizlenme olasılığı gündüz %55 (keskin gözlü gözcüye karşı %40), gece ışıksız altıgende %80.
- Diğer senaryolar değişmedi: `npm run sim -- 30` çıktısı Görev J ile aynı (yalnızca iki yeni satır).

## Dungeon: Merdiven ve Hazine odası varyantları (16.10)

Aynı düşman grubu üç varyantta (Troll, Ogre, 4 Hobgoblin Warrior, 2 Ghoul; 3050 XP), 200 tohum:

| Varyant | Parti kazandı | Berabere (20 tur) | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC |
|---|---:|---:|---:|---:|---:|---:|
| Koridor (meşale) | 86% | 7% | 7.1 | 0.23 | 17% | 0.83 |
| Merdiven | **66%** | **22%** | 10.1 | 0.30 | 22% | 0.84 |
| Hazine odası | 89% | 7% | 7.2 | 0.18 | 14% | 0.68 |

- **Merdiven en zoru.** Düşmanlar sağdaki yüksek basamaklarda başlıyor (highGround avantajı).
  Parti dar basamaklardan ve merdiven boşluğunun kenarından tırmanıyor. Savaş uzuyor, beraberlik %22.
  Kayıp ise artmıyor; ölen PC sayısı Koridor'a yakın.
- **Hazine odası** Koridor'a yakın. Gizli tuzakları pasif Algı çoğu zaman yakalıyor.
- **Öneri (uygulanmadı):** Sayı değişikliği gerekmiyor.
  Merdiven'deki beraberliği azaltmak için önce harita düzeltilmeli: düşman bölgesine `l` basamaklarından birkaç altıgen eklenmeli, böylece düşmanlar aşağı inip çatışmaya girer.
  Sonra yeniden ölçülmeli.

## Masumlar eylemsiz (Görev F)

Masumlar artık hiçbir şey yapmıyor: kaçmıyor, sıraları atlanıyor. Yalnızca 3 Taverna senaryosu etkilendi; diğer senaryolarda masum yok ve varsayılan yerleşim birebir aynı (bütün harita/varyant/aynalama/masum kipleri eski ve yeni kodla karşılaştırıldı). 200 tohum, hedef %55–85.

| Senaryo | Önce (Görev E) | Sonra (aynı düşmanlar) | 1. deneme: Spy → Bandit Captain | 2. deneme: 1 Tough → Spy | **Son** | Kurtarılan masum (son) |
|---|---:|---:|---:|---:|---:|---:|
| Taverna, 4 masum ortada | 84% | 86% | 69% | 82% | **82%** ✓ | 0,00 / 4 |
| Taverna, 4 masum uzakta | 66% | 63% | 58% | 60% | **60%** ✓ | 3,22 / 4 |
| Taverna, 8 masum uzakta | 61% | 59% | 48% | 61% | **61%** ✓ | 4,49 / 8 |

- Son liste: 2 Tough Boss, 2 Knight, 2 Bandit Captain, 1 Tough, 2 Spy (4900 → 5000 XP). Taverna'nın 9 düşman yeri dolu; sayı artırılamadığı için güçlendirme bir canavarı değiştirerek yapıldı.
- **Ortadaki masumlar:** kaçmadıkları için hepsi ölüyor (0/4). Düşmanlar vuruşlarını onlara harcadığı için parti ortada daha kolay kazanıyor (%86 → %82 ancak liste güçlenince).

## Yakalama, Prone, hücum ve süreli hasar sonrası (Görev E)

Grappled (kaçış DC, sürükleme), Prone (boyut sınırı, kalkmak hızın yarısı), hücum (20+ ft düz koşu: ek hasar ve Prone), süreli durumlar ve süreli hasar artık uygulanıyor. 200 tohum. Hedef: normal %55–85, ejderhalar %60–80.

| Senaryo | Önce (Görev C) | Sonra (aynı düşmanlar) | Yeniden kurulum | **Son** |
|---|---:|---:|---|---:|
| Düz (haritasız) | 69% | 51% | 4 → 2 Wolf (1800 → 1700 XP) | **66%** ✓ |
| Çöl, gündüz | 64% | 57% | – | **57%** ✓ |
| Volkan, normal | 64% | 64% | – | **64%** ✓ |
| Orman | 59% | 59% | – | **59%** ✓ |
| Mağara, karanlık | 66% | 66% | – | **66%** ✓ |
| Dungeon, Koridor | 80% | 80% | – | **80%** ✓ |
| Dungeon, Merdiven | 84% | 84% | – | **84%** ✓ |
| Dungeon, Hazine odası | 83% | 84% | – | **84%** ✓ |
| Kale, gündüz | 61% | 61% | – | **61%** ✓ |
| Taverna, 4 masum ortada | 84% | 84% | – | **84%** ✓ |
| Taverna, 4 masum uzakta | 66% | 66% | – | **66%** ✓ |
| Taverna, 8 masum uzakta | 61% | 61% | – | **61%** ✓ |
| Ejderha: Young Red | 70% | 70% | – | **70%** ✓ |
| Ejderha: Adult Red | 67% | 67% | – | **67%** ✓ |
| Ejderha: Ancient Red | 67% | 67% | – | **67%** ✓ |
| Ejderha: Wyrmling | 88% | 88% | – | **88%** kabul edilen sapma (Görev C'den) |
| Ejderha: şans kipi (%2) | 65% | 65% | – | **65%** ✓ |

- **Düz:** 4 Wolf ve 2 Worg ısırığı Medium hedefi yere düşürüyor; Pack Tactics ve yerdeki hedefe yakın dövüş avantajıyla parti %51'e indi. Boar hücumu (+1d6, Prone) da etkili. 2 Wolf çıkınca %66.
- **Çöl:** Giant Scorpion kıskacı yakalıyor; yakalanan karakter kaçmak için eylemini harcıyor. %64 → %57, aralıkta.
- **Orman:** Dire Wolf ve Wolf savaş başına ~2 kez yere düşürüyor; ortalama ölen PC 0,18 → 0,23 arttı, kazanma oranı aynı kaldı (%59).
- Diğer senaryoların düşmanlarında yakalama, Prone ya da hücum rider'ı yok ya da çok az (Kale'de 10 savaşta 1 yakalama); sonuç değişmedi.

## Canavar saldırı ek etkileri (rider) uygulandıktan sonra (Görev C)

Ek hasarlar ("+ 1d6 necrotic", "+ 7d6 poison"), avantajlı koşullu hasar ve "Bloodied" hasar değişimi artık uygulanıyor (`data/attack-riders.json`). Düşmanlar belirgin güçlendi. Hedef: normal senaryolar %55–85, ejderhalar %60–80. 200 tohum.

| Senaryo | Önce (rider yok) | Sonra (aynı düşmanlar) | Yeniden kurulum | **Son** |
|---|---:|---:|---|---:|
| Düz (haritasız) | 69% | 69% | – | **69%** ✓ |
| Çöl, gündüz | 72% | 64% | – | **64%** ✓ |
| Volkan, normal | 81% | 64% | – | **64%** ✓ |
| Orman | 65% | 59% | – | **59%** ✓ |
| Mağara, karanlık | 62% | 50% | Phase Spider → Grimlock (4100 → 3450 XP) | **66%** ✓ |
| Dungeon, Koridor | 58% | 39% | Wraith ve 1 Bugbear Stalker çıktı (8400 → 5900 XP) | **80%** ✓ |
| Dungeon, Merdiven | 85% | 84% | – | **84%** ✓ |
| Dungeon, Hazine odası | 68% | 44% | Wraith ve 1 Bugbear Stalker çıktı, +1 Bugbear Warrior (7750 → 5450 XP) | **83%** ✓ |
| Kale, gündüz | 56% | 38% | 6 → 3 Hobgoblin Warrior (yayı +3d4 zehir), 2 → 5 Goblin Warrior, 3 → 2 Berserker (5250 → 4650 XP) | **61%** ✓ |
| Taverna, 4 masum ortada | 86% | 84% | – | **84%** ✓ (sapma bitti) |
| Taverna, 4 masum uzakta | 71% | 66% | – | **66%** ✓ |
| Taverna, 8 masum uzakta | 67% | 61% | – | **61%** ✓ |
| Ejderha: Young Red | 70% | 70% | – | **70%** ✓ |
| Ejderha: Adult Red | 66% | 67% | – | **67%** ✓ |
| Ejderha: Ancient Red | 66% | 67% | – | **67%** ✓ |
| Ejderha: Wyrmling | 76% | 45% | 1. deneme Wyvern + 2 Magma Mephit: 89%; 2. deneme Wyvern + Hell Hound: 88% | **88%** kabul edilen sapma (+8) |
| Ejderha: şans kipi (%2) | 60% | 56% | Wyvern + 2 Harpy → Wyvern + Imp | **65%** ✓ |

- Yeniden kurulan düşmanlar kendi haritasının ortam listesinden.
- Şans kipi ve Wyrmling'te Harpy (Volkan listesinde yok) yerine Volkan canavarları kullanıldı.
- **Wyrmling:** 2 Wyvern (iğne +7d6 zehir) partiyi eziyor (%45); tek Wyvern'le parti %88–89 kazanıyor. Ara bir değer Volkan listesinde yok.
  - Öneri (uygulanmadı): Wyvern + Hell Hound + Magma Mephit, ya da Wyvern + Salamander.

## Durum süreleri, Kaçın ve Yardım sonrası (16.10)

Süreli durumlar eklendi: canavar saldırı etkileri ve büyülerin "save ends" süresi. Kaçın ve Yardım oyuncu eylemi olarak eklendi; yapay zekâ bunları kullanmıyor. Düşman listeleri değişmedi.

200 tohum:

| Senaryo | Önce | **Sonra** | Fark | Hedef (%55–85) |
|---|---:|---:|---:|---|
| Düz (haritasız) | 69% | **69%** | 0 | ✓ |
| Çöl, gündüz | 72% | **72%** | 0 | ✓ |
| Volkan, normal | 81% | **81%** | 0 | ✓ |
| Orman | 63% | **65%** | +2 | ✓ |
| Mağara, karanlık | 63% | **62%** | −1 | ✓ |
| Dungeon, Koridor | 58% | **58%** | 0 | ✓ |
| Dungeon, Merdiven | 85% | **85%** | 0 | ✓ (sınırda) |
| Dungeon, Hazine odası | 69% | **68%** | −1 | ✓ |
| Kale, gündüz | 56% | **56%** | 0 | ✓ |
| Taverna, 4 masum ortada | 86% | **86%** | 0 | kabul edilen sapma |
| Taverna, 4 masum uzakta | 71% | **71%** | 0 | ✓ |
| Taverna, 8 masum uzakta | 67% | **67%** | 0 | ✓ |

- **Etki küçük.**
  - Ghoul ve Ghast felci (Claw) çoklu saldırının parçası değil; yapay zekâ çoğunlukla ısırık kombinasyonunu seçiyor.
  - Giant Spider ve Ettercap ağı (Restrained, her tur sonu STR save) ile Mummy bakışı (Frightened) birkaç puanlık oynama yaptı.
- **Aralık dışına çıkan yok.** Yeni öneri gerekmiyor.
- **Not:** Canavar saldırılarının ek hasar metinleri (`rider`, örn. "+ 7d6 poison", "+ 1d6 necrotic") hâlâ uygulanmıyor; yalnızca günlükte görünüyor. Uygulanırsa düşmanlar belirgin güçlenir ve dengenin yeniden ölçülmesi gerekir.

## Adım 11, son tur: hedef aralık ve son rosterler (16.10)

**Hedef aralık:**
- Normal senaryolar: parti kazanma **%55–85**.
- Ejderha senaryoları: **%60–80** (değişmedi).

Aralık dışı kalan üç senaryo, kendi haritasının ortam listesinden düzeltildi. En çok 2 deneme, 200 tohum.

| Senaryo | Önceki | Deneme 1 | Deneme 2 | **Sonuç** |
|---|---:|---|---|---:|
| Mağara, karanlık | 98% (3000 XP) | Darkmantle → Phase Spider (3600 XP): 96% | Troll, 2 Giant Spider, Ghoul, Darkmantle, Ettercap, Ogre, Phase Spider (4100 XP) | **63%** ✓ |
| Dungeon, Koridor | 97% (5150 XP) | 2 Ghast → 2 Mummy, 1 Ghoul → Minotaur of Baphomet (6150 XP): 93% | 2 Wight, 2 Bugbear Stalker, 2 Mummy, 2 Ghast, 2 Ghoul, 2 Bugbear Warrior, Minotaur of Baphomet, Wraith (8400 XP, 14 altıgen) | **58%** ✓ |
| Dungeon, Hazine odası | 95% (5150 XP) | Koridor deneme 1 ile aynı (6150 XP): 87% | 2 Wight, 2 Bugbear Stalker, 2 Mummy, Ghast, 2 Ghoul, Bugbear Warrior, Minotaur of Baphomet, Wraith (7750 XP, 12 altıgen) | **69%** ✓ |

- **Mağara'da önerilen "Darkmantle yerine Troll"** listesi önceki turun 2. denemesiyle (Troll, Minotaur, Bugbear Stalker…, 4700 XP) aynıydı ve %39 vermişti.
  - Bu yüzden deneme 1'de daha hafif bir değişim denendi (Phase Spider).
  - Deneme 2'de Troll tutuldu, Minotaur ve Bugbear Stalker çıkarıldı.
  - Mağara'da Troll belirleyici: karanlıkta yenilenme ve 94 HP.

### Son durum (normal senaryolar, 200 tohum)

| Senaryo | Düşmanlar | XP | Parti kazandı | Durum |
|---|---|---:|---:|---|
| Düz (haritasız) | Ogre, Bandit Captain, 4 Gnoll Warrior, 4 Wolf, 2 Worg, 2 Boar | 1800 | 69% | ✓ |
| Çöl, gündüz | 2 Giant Scorpion, 2 Mummy, 2 Manticore, 4 Gnoll Warrior, Giant Hyena, 2 Scout, Death Dog | 5200 | 72% | ✓ |
| Volkan, normal | 2 Hell Hound, Fire Elemental, 2 Magmin, 2 Imp, Magma Mephit | 3900 | 81% | ✓ |
| Orman | 2 Owlbear, 2 Werewolf, 3 Giant Spider, 4 Dire Wolf, 2 Ettercap, 2 Wolf | 5200 | 63% | ✓ |
| Mağara, karanlık | Troll, 2 Giant Spider, Ghoul, Darkmantle, Ettercap, Ogre, Phase Spider | 4100 | 63% | ✓ |
| Dungeon, Koridor | 2 Wight, 2 Bugbear Stalker, 2 Mummy, 2 Ghast, 2 Ghoul, 2 Bugbear Warrior, Minotaur of Baphomet, Wraith | 8400 | 58% | ✓ |
| Dungeon, Merdiven | 2 Ghoul, 2 Ghast, 3 Bugbear Warrior, 4 Skeleton, Bugbear Stalker | 2800 | 85% | ✓ (sınırda) |
| Dungeon, Hazine odası | 2 Wight, 2 Bugbear Stalker, 2 Mummy, Ghast, 2 Ghoul, Bugbear Warrior, Minotaur of Baphomet, Wraith | 7750 | 69% | ✓ |
| Kale, gündüz | 6 Hobgoblin Warrior, 2 Goblin Warrior, Hobgoblin Captain, Bugbear Stalker, 3 Berserker, 2 Warrior Veteran, 2 Bugbear Warrior | 5250 | 56% | ✓ |
| Taverna, 4 masum ortada | 2 Tough Boss, 2 Knight, 2 Bandit Captain, 2 Tough, Spy | 4900 | 86% | **kabul edilen sapma (+1)** |
| Taverna, 4 masum uzakta | aynı | 4900 | 71% | ✓ |
| Taverna, 8 masum uzakta | aynı | 4900 | 67% | ✓ |

- Bütün türler kendi haritasının ortam listesinde.
- Taverna'nın üç senaryosu aynı düşmanlarla; masum yerleşimi farkı kasıtlı (ortadaki masumlar düşmanı oyalıyor).
- Ejderha senaryoları %60–80 içinde (Young 70, Adult 66, Ancient 66, Wyrmling 76, şans kipi 60).

## Adım 11: düşmanlar haritanın ortam listesinden (16.10)

Her senaryonun düşmanları `data/monster-ortamlari.json`'daki kendi ortam listesinden yeniden kuruldu: Düz için `duz-zemin`, diğerleri haritanın kimliği. Canavar verisi ve ortam dosyası değişmedi.
- Her senaryo en çok 2 deneme. İkincide de %60–80 dışında kalırsa hedefe en yakın deneme bırakıldı (**kabul edilen sapma**).
- Ejderha senaryolarına dokunulmadı.
- Düşman sayısı haritanın düşman başlangıç altıgeniyle sınırlı: Volkan 10, Mağara 8, Merdiven ve Hazine 12, Taverna 9, Koridor 14, Orman 15, Kale 18, Çöl 20.

Komut: `npm run sim -- 200 <senaryo>`. 200 tohum.

### Eski ve yeni düşman listeleri

| Senaryo | Eski düşmanlar (XP) | Eski | Yeni düşmanlar (XP) | Deneme 1 | Deneme 2 | **Sonuç** |
|---|---|---:|---|---:|---:|---:|
| Düz (haritasız) | Troll, Hill Giant, Owlbear, Ogre, 2 Wolf (4850) | 25% | Ogre, Bandit Captain, 4 Gnoll Warrior, 4 Wolf, 2 Worg, 2 Boar (1800) | 22% (2950 XP) | **69%** | **69%** ✓ |
| Çöl, gündüz | Troll, Minotaur of Baphomet, Owlbear, Ogre, Bandit Captain, 4 Wolf, 2 Goblin Warrior (4400) | 46% | 2 Giant Scorpion, 2 Mummy, 2 Manticore, 4 Gnoll Warrior, Giant Hyena, 2 Scout, Death Dog (5200) | 97% (3300 XP) | **72%** | **72%** ✓ |
| Volkan, normal | Wyvern, Troll, 4 Wolf, 2 Goblin Warrior (4400) | 86% | 2 Hell Hound, Fire Elemental, 2 Magmin, 2 Imp, Magma Mephit (3900) | 57% (4450 XP) | **81%** | **81%** ~ |
| Orman | Troll, Owlbear, Minotaur of Baphomet, Ogre, 3 Giant Spider, 6 Wolf (4550) | 53% | 2 Owlbear, 2 Werewolf, 3 Giant Spider, 4 Dire Wolf, 2 Ettercap, 2 Wolf (5200) | 94% (3250 XP) | **63%** | **63%** ✓ |
| Mağara, karanlık | Troll, Owlbear, Ogre, 3 Giant Spider, 2 Ghoul (3950) | 59% | 2 Giant Spider, Ghoul, Darkmantle, Ettercap, Minotaur of Baphomet, Ogre, Bugbear Stalker (3000) | **98%** | 39% (4700 XP) | **98%** ✗ |
| Dungeon, Koridor | Troll, Ogre, 4 Hobgoblin Warrior, 2 Ghoul (3050) | 86% | 2 Wight, 2 Bugbear Stalker, 3 Ghast, 3 Ghoul, 2 Bugbear Warrior (5150) | 100% (3450 XP) | **97%** | **97%** ✗ |
| Dungeon, Merdiven | aynı (3050) | 66% | 2 Ghoul, 2 Ghast, 3 Bugbear Warrior, 4 Skeleton, Bugbear Stalker (2800) | **85%** | 90% (3850 XP) | **85%** ~ |
| Dungeon, Hazine odası | aynı (3050) | 89% | Koridor ile aynı (5150) | 100% (3450 XP) | **95%** | **95%** ✗ |
| Kale, gündüz | Troll, 2 Ogre, Bandit Captain, 6 Hobgoblin Warrior, 4 Goblin Warrior (3950) | 65% | 6 Hobgoblin Warrior, 2 Goblin Warrior, Hobgoblin Captain, Bugbear Stalker, 3 Berserker, 2 Warrior Veteran, 2 Bugbear Warrior (5250) | 90% (3700 XP) | **56%** | **56%** ~ |
| Taverna, 4 masum ortada | 2 Bandit Captain, 4 Tough, Ogre, Minotaur of Baphomet, Hobgoblin Warrior (2550) | 99% | 2 Tough Boss, 2 Knight, 2 Bandit Captain, 2 Tough, Spy (4900) | 99% (3225 XP) | **86%** | **86%** ~ |
| Taverna, 4 masum uzakta | aynı | 99% | aynı | 95% | **71%** | **71%** ✓ |
| Taverna, 8 masum uzakta | aynı | 95% | aynı | 91% | **67%** | **67%** ✓ |

- **Deneme 1 rosterleri:**
  - Düz: 2 Ogre, Werewolf, Bandit Captain, 4 Gnoll, 4 Wolf, 2 Worg, 2 Boar.
  - Çöl: Giant Scorpion, Mummy, Manticore, 4 Gnoll, 2 Giant Hyena, 2 Scout, Death Dog.
  - Volkan: 2 Hell Hound, Fire Elemental, 2 Magmin, 2 Imp, 2 Magma Mephit, Azer Sentinel.
  - Orman: Owlbear, Werewolf, 3 Giant Spider, 3 Dire Wolf, 4 Wolf, Ettercap.
  - Koridor ve Hazine: 3 Ghoul, 2 Ghast, 2 Bugbear Warrior, 3 Skeleton, Bugbear Stalker, Wight.
  - Kale: 6 Hobgoblin Warrior, 4 Goblin Warrior, Goblin Boss, Hobgoblin Captain, 2 Bugbear Warrior, 2 Berserker, Warrior Veteran.
  - Taverna: 3 Tough, Bandit, 2 Bandit Captain, Tough Boss, Knight, Spy.
- **Deneme 2'de Mağara ve Merdiven:**
  - Mağara: Troll, Minotaur of Baphomet, Bugbear Stalker, Ettercap, Ogre, 2 Giant Spider, Ghoul.
  - Merdiven: 2 Ghoul, 3 Ghast, 3 Bugbear Warrior, Bugbear Stalker, Wight, 2 Skeleton.

### Ortam uygunluğu
- Yeni rosterlerdeki bütün türler kendi haritasının ortam listesinde (betikle denetlendi).
- Eski rosterlerde Troll, Owlbear, Ogre, Wolf, Goblin Warrior, Minotaur of Baphomet ve Hobgoblin Warrior çoğu haritanın listesinde değildi.
- Kale'de görev metnindeki örnek Ogre ve Bandit Captain `kale` listesinde yok; yerlerine Hobgoblin Captain, Berserker ve Warrior Veteran kullanıldı.
- Dokunulmayan ejderha senaryolarındaki Harpy `volkan` listesinde yok (`dag`, `ada`, `gemi`).

### Kabul edilen sapmalar
Hepsi 2 denemenin en yakını.

| Senaryo | Sonuç | Sapma | Not |
|---|---:|---:|---|
| Volkan, normal | 81% | +1 | Sınırda; Magma Mephit eklemek yeter gibi |
| Dungeon, Merdiven | 85% | +5 | Deneme 2 (3850 XP) daha kolay çıktı (%90): bu varyantta düşman sayısı ve Wight farkı belirleyici değil, basamaklar ve beraberlik (%8–14) baskın |
| Kale | 56% | −4 | Deneme 1 %90; aradaki değer (1 Berserker eksik) hedefe girer gibi |
| Taverna, 4 masum ortada | 86% | +6 | Masum yerleşimi farkı kasıtlı (ortada kolay); diğer iki Taverna hedefte |
| Dungeon, Hazine odası | 95% | +15 | Tema canavarları (ghoul, ghast, wight, bugbear) bu haritada XP'sine göre zayıf; Koridor'la aynı |
| Dungeon, Koridor | 97% | +17 | Aynı |
| Mağara, karanlık | 98% | +18 | Deneme 2'de Troll ve Minotaur ile %39'a düştü (−21); deneme 1 yakın olduğu için bırakıldı |

- Mağara ve Dungeon'da iki deneme hedefin iki yanına düştü ya da yetmedi.
- Bir sonraki adım için öneri (uygulanmadı):
  - Mağara: deneme 1'e yalnızca Troll ekle (8 altıgen sınırı: Darkmantle yerine).
  - Koridor ve Hazine: 2 Ghast → 2 Mummy, ya da +1 Minotaur of Baphomet (Koridor'da 14 yer var).

## Volkan: Wyrmling 2 Wyvern, şans kipi %2, üçüncü tur (16.10)

Değişiklikler:
- Wyrmling eşlikçisi: Wyvern + 3 Harpy → 2 Wyvern (Harpy yok).
- `dragonWake: chance` varsayılan eğilimi: %5 → %2 (Volkan JSON ve kod yedeği). Eşlikçi aynı (Wyvern + 2 Harpy).

200 tohum, ilk denemede ikisi de aralıkta; ikinci deneme gerekmedi:

| Senaryo | Önceki ölçümler | **Şimdi** | Uyandı | Uyumadan bitti | Uyanınca parti kazandı | Ejderha öldü (uyandıysa) |
|---|---|---:|---:|---:|---:|---:|
| Wyrmling (2 Wyvern) | W + 2H: 95%, W + 3H: 89%, 2W + 2H: 53% | **76%** ✓ | 43% | 58% | ~49% | 56% |
| Young Red, `chance` %2 | %25: 13%, %10: 35%, %5: 49% | **60%** ✓ (alt sınır) | 44% | 57% | ~7% | 8% |

**Volkan uyuyan ejderha, son durum** (hepsi %60–80 içinde):

| Seçenek | Eşlikçi (sim) | Parti kazandı |
|---|---|---:|
| Young Red | Wyvern + 2 Harpy | 70% |
| Adult Red | Wyvern + 2 Harpy | 66% |
| Ancient Red | Wyvern + 2 Harpy | 66% |
| Red Dragon Wyrmling | 2 Wyvern | 76% |
| Young Red, `chance` (varsayılan %2) | Wyvern + 2 Harpy | 60% |

- Şans kipi tam alt sınırda (%60). GM yüzdeyi kurulumda değiştirebilir: yükseltmek zorlaştırır.
- Canavar verisine dokunulmadı; eşlikçiler yalnızca sim senaryosu.

## Volkan: Wyrmling eşlikçisi ve şans kipi, ikinci tur (16.10)

Değişiklikler:
- Wyrmling eşlikçisi: 2 Wyvern + 2 Harpy → Wyvern + 3 Harpy.
- `dragonWake: chance` varsayılan eğilimi: %10 → %5 (Volkan JSON ve kod yedeği). Eşlikçi değişmedi (Wyvern + 2 Harpy).

Young, Adult ve Ancient değişmedi (%70, %66, %66; önceki tablo).

200 tohum:

| Senaryo | Önceki ölçümler | **Şimdi** | Uyandı | Uyumadan bitti | Ejderha öldü (uyandıysa) |
|---|---|---:|---:|---:|---:|
| Wyrmling (Wyvern + 3 Harpy) | W + 2H: 95%, 2W + 2H: 53% | **89%** ✗ | 34% | 66% | 69% |
| Young Red, `chance` %5 | %25: 13%, %10: 35% | **49%** ✗ | 54% | 46% | 6% |

- **Wyrmling:** Bir Harpy eklemek yalnızca %95 → %89 indirdi. İkinci Wyvern ise %53'e düşürüyor. Eşlikçideki Wyvern sayısı belirleyici, Harpy etkisi küçük.
- **Şans kipi:** Eğilim düştükçe kazanma artıyor (%13 → %35 → %49). Hiç uyandırmayan `never` kipi %70; hedefe çok düşük bir eğilimle varılıyor.
- **Yeni öneriler (uygulanmadı):**
  - **Wyrmling:** 2 Wyvern, Harpy'siz. 2 Wyvern + 2 Harpy'nin (%53) biraz daha hafifi; beklenen aralık %60–75.
  - **Şans kipi:** Varsayılan eğilim %2. %5'te %49, `never`'da %70; %2 ile %60 civarı beklenir.
  - Her öneriden sonra yeniden ölçülmeli.

## Volkan: eşlikçi önerileri uygulandı (16.10)

Değişiklikler (yalnızca sim senaryosu ve varyantın varsayılanı; canavar verisi değişmedi):
- Adult Red eşlikçisi: 3 Harpy → Wyvern + 2 Harpy (Young ile aynı).
- Wyrmling eşlikçisi: Wyvern + 2 Harpy → 2 Wyvern + 2 Harpy.
- `dragonWake: chance` varsayılan eğilimi: %25 → %10 (Volkan JSON ve kod yedeği).

Komut: `npx vite-node src/sim/ejderTeshis.ts 200 volkan-ejder volkan-ejder-adult volkan-ejder-ancient volkan-ejder-wyrmling volkan-ejder-sans`. 200 tohum.

| Ejderha (eşlikçi) | Önce | **Şimdi** | Uyandı | Uyumadan bitti | Uyanınca parti kazandı | Ejderha öldü (uyandıysa) |
|---|---:|---:|---:|---:|---:|---:|
| Young Red (Wyvern + 2 Harpy) | 70% | **70%** | 33% | 68% | 6% | 6% |
| Adult Red (Wyvern + 2 Harpy) | 97% | **66%** ✓ | 35% | 66% | 0% | 0% |
| Ancient Red (Wyvern + 2 Harpy) | 66% | **66%** ✓ | 35% | 66% | 0% | 0% |
| Wyrmling (2 Wyvern + 2 Harpy) | 95% | **53%** ✗ | 40% | 60% | 21% | 33% |
| Young Red, `chance` %10 | 13% (%25) | **35%** ✗ | 67% | 34% | 3% | 2% |

- **Aralıkta:** Young, Adult ve Ancient (%66–70).
- **Wyrmling %53, aralığın altında.** İkinci Wyvern fazla geldi: eşlikçiler partiyi yıpratıyor, uyanan Wyrmling artık %33'te ölüyor.
- **Şans kipi %35, aralığın altında.** %10 eğilimle bile uyanma %67: düşmanlar sık tur atıyor ve her turda yeni zar atılıyor.
- **Yeni öneriler (uygulanmadı):**
  - **Wyrmling:** ara değer olarak Wyvern + 3 Harpy (önceki iki ölçüm %95 ve %53, hedef bunların arasında).
  - **Şans kipi:** eğilim %5; ya da bu kipte eşlikçi 2 Harpy (Wyvern'siz), böylece savaş kısalır ve daha az zar atılır.
  - Her öneriden sonra yeniden ölçülmeli.

## Volkan: uyuyan ejderha teşhisi ve Ancient Red (16.10)

Komut: `npx vite-node src/sim/ejderTeshis.ts 200 volkan-ejder volkan-ejder-adult volkan-ejder-ancient volkan-ejder-wyrmling volkan-ejder-sans`. 200 tohum, Volkan haritası. Eşlikçiler `src/sim/balance.ts` senaryolarında.

| Ejderha (eşlikçi) | Parti kazandı | Uyandı | Uyanma turu | Uyanık tur | Ejderhanın hasarı | PC düşürme* | Nefes/savaş | PC'ye vardı | Ejderha öldü | Uyumadan bitti | Uyumadan bitince parti kazandı |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Young Red (Wyvern + 2 Harpy) | **70%** | 33% | 1.2 | 7.7 | 136 | 6.8 | 3.1 | 98% | 6% | 68% | 100% |
| Adult Red (3 Harpy) | **97%** | 4% | 1.4 | 6.7 | 157 | 6.1 | 3.7 | 100% | 0% | 97% | 100% |
| **Ancient Red (Wyvern + 2 Harpy), yeni** | **66%** | 35% | 1.1 | 6.0 | 132 | 6.0 | 2.6 | 90% | 0% | 66% | 100% |
| Wyrmling (Wyvern + 2 Harpy) | **95%** | 30% | 1.3 | 5.6 | 71 | 2.2 | 2.6 | 100% | 85% | 71% | 100% |
| Young Red, `chance` %25 | **13%** | 90% | 1.2 | 7.8 | 147 | 6.9 | 3.2 | 99% | 3% | 10% | 100% |

\* Uyandığı savaşlarda ortalama. Tekrar düşürmeler dahil: iyileşip yeniden düşen PC her seferinde sayılır.

- **Ejderhanın yapay zekâsı sorun değil.**
  - Uyanınca %90–100 bir karaktere varıyor (uçarak, adalar arasında).
  - Nefes silahını savaş başına 2.6–3.7 kez kullanıyor.
  - Young, Adult ve Ancient uyandıysa parti neredeyse hiç kazanmıyor (Adult ve Ancient hiç ölmedi).
- **Asıl sebep: kazanmanın büyük kısmı ejderha hiç uyanmadan.**
  - Uyumadan biten savaşların %100'ünü parti kazanıyor; kazanma oranı ≈ uyumadan bitme oranı.
  - Uyanma neredeyse yalnızca 1. tur sonundaki Algı ile oluyor (25 ft içinde gizlenmemiş karakter).
  - Parti yapay zekâsı o menzilden kaçıyor; uyanık eşlikçiler ölünce savaş bitiyor (tasarım gereği: "ejderha uyurken sıvışılır").
  - **Adult Red %97 çünkü eşlikçisi zayıf (3 Harpy).** Savaş ~2.3 turda bitiyor ve parti ejderhaya yaklaşmıyor.
- **Wyrmling'te sebep güç.** CR 4, 5 kişilik 5. seviye partiye karşı zayıf: uyandığı savaşların %85'inde ölüyor, uyanınca parti %83 kazanıyor.
- **Denenen ve geri alınan düzeltme: savaş gürültüsü.** Ejderhaya 30 ft içinde bir saldırı ya da save olunca turda bir kez Algı ≥ 18.
  - Ejderhalar %89–100 uyandı. Parti kazanma oranı: Young %8, Adult %5, Ancient %0, Wyrmling %77, chance %3.
  - Uyanınca ejderha kazandığı için bu kural "uyuyan ejderha" fikrini "her zaman ejderha savaşı"na çeviriyor ve hedef aralığı tutturmuyor. Bu yüzden kural eklenmedi.
- **Öneriler (uygulanmadı; yalnızca sim senaryosu, canavar verisi değil):**
  - **Adult Red (%97):** eşlikçi Young ile aynı yapılsın (Wyvern + 2 Harpy). Savaş uzar, parti ejderhanın Algı menziline girer. Young (%70) ve Ancient (%66) bu eşlikçiyle aralıkta; Adult'un da benzer çıkması beklenir.
  - **Wyrmling (%95):** eşlikçi güçlendirilsin: Wyvern + 2 Harpy yerine 2 Wyvern + 2 Harpy ya da Wyvern + Troll + 2 Harpy.
  - **`chance` %25 (%13):** varsayılan eğilim %10'a insin ya da bu kipte eşlikçi 2 Harpy olsun.
  - Her öneriden sonra yeniden ölçülmeli.

## Volkan (yeni harita, eski "Volkan Adaları", 16.10)

Eski Volkan haritası kaldırıldı. "Volkan" artık üç adalı harita. Komut: `npm run sim -- 200 volkan volkan-ejder volkan-ejder-adult volkan-ejder-wyrmling volkan-ejder-sans`. 200 tohum.

| Senaryo | Düşmanlar | XP | Parti kazandı | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ejderha uyandı | Uyanınca kazanma |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Volkan (normal) | Wyvern, Troll, 2 Kurt | 4400 | **86%** | 7.2 | 0.43 | 32% | – | – |
| Uyuyan Young Red | Wyvern + 2 Harpy | 8600 | **70%** | 5.9 | 1.14 | 75% | 33% | 6% |
| Uyuyan Adult Red | 3 Harpy | 18600 | **97%** | 2.3 | 0.14 | 10% | 4% | 0% |
| Uyuyan Wyrmling | Wyvern + 2 Harpy | 3800 | **95%** | 5.3 | 0.65 | 54% | 30% | 83% |
| Uyuyan Young Red, `dragonWake: chance` %25 | Wyvern + 2 Harpy | 8600 | **13%** | 8.2 | 1.79 | 91% | 90% | 3% |

- **Normal ve Young Red** hedef aralıkta, değişiklik gerekmiyor (%86 ve %70).
- **Adult Red** neredeyse hiç uyanmıyor (%4). 3 Harpy'yi parti 2–3 turda yeniyor, savaş fiilen ejderhasız geçiyor.
- **Wyrmling** uyansa da yeniliyor; uyanınca kazanma %83.
- **Şansa bağlı kip** çok zor: ejderha %90 uyanıyor ve Young Red uyanınca parti neredeyse hiç kazanmıyor.
- **Öneriler (uygulanmadı; yalnızca sim senaryosu, canavar verisi değil):**
  - Adult Red'e Young Red'deki gibi uçan bir eşlikçi (Wyvern + 2 Harpy).
  - Wyrmling'e bir eşlikçi daha (Wyvern + 3 Harpy).
  - Şans kipi: eşlikçi azaltılabilir (2 Harpy) ya da varsayılan eğilim %25'ten %10'a indirilebilir.
  - Her öneriden sonra yeniden ölçülmeli.

## Volkan Adaları (16.10; bu harita artık `volkan`)

200 tohum:

| Senaryo | XP | Parti kazandı | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ejderha uyandı | Uyanınca kazanma |
|---|---:|---:|---:|---:|---:|---:|---:|
| Volkan Adaları (normal; eski Volkan'ın düşmanları) | 4400 | **86%** | 7.2 | 0.43 | 32% | – | – |
| Uyuyan Young Red, 3 Harpy | 6500 | 97% | 2.4 | 0.15 | 10% | 4% | 0% |
| **Uyuyan Young Red, Wyvern + 2 Harpy (seçilen)** | 8600 | **70%** | 5.9 | 1.14 | 75% | 33% | 6% |
| Deneme: Young Red, Wyvern + 3 Harpy | – | 66% | – | 1.10 | – | 37% | 5% |
| Deneme: Young Red, Wyvern + Troll + 2 Kurt | – | 65% | – | 1.05 | – | 32% | 5% |

- Normal varyant eski Volkan'a yakın (%82 → %86). Üç ada arasında 2 sütun lav var; kara düşmanları orta adadan geçerek ada ada geliyor.
- Ejderha (8,3) partinin başlangıcına eski haritadakinden uzak. 3 Harpy ile neredeyse hiç uyanmıyor (%4), parti %97. Uçan Wyvern eklenince partiyi menzil içinde yakalıyor; parti %70.
- Bu simülasyon senaryosu; canavar verisine dokunulmadı.

## Volkan: ada atlaması yeniden (jumpTargets, 16.10)

Kural:
- Başka bir adaya atlanır.
- Hatta kalkış ve hedef adanın karası engel değildir; adanın içinden atlanır.
- Üçüncü ada ya da kaya hattı keser.

200 tohum:

| Senaryo | Önceki (ada bazlı) | **Şimdi** | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ejderha uyandı | Uyanınca kazanma |
|---|---:|---:|---:|---:|---:|---:|---:|
| Volkan (normal) | 81% | **82%** | 5.2 | 0.70 | 44% | – | – |
| Uyuyan Young Red (3 Harpy) | 69% | **75%** | 3.8 | 0.48 | 28% | 26% | 2% |
| Uyuyan Adult Red (3 Harpy) | 74% (2 Harpy) | **70%** | 3.8 | 0.60 | 32% | 30% | 0% |
| Uyuyan Wyrmling (Wyvern + 2 Harpy) | 77% (Wyvern + Harpy) | **78%** | 6.3 | 0.59 | 41% | 61% | 64% |

- Parti artık adasının içinden orta adaya ve küçük adalara atlayabiliyor. Teşhiste başlangıç yerinden geçerli hedef 0'dı, şimdi 13. Düşman adasına aradaki orta ada yüzünden doğrudan atlanamıyor; ada ada gidiliyor.
- Ejderha varyantlarında parti yapay zekâsı ejderhanın Algı menziline atlamıyor. Atlasaydı Young %33, Adult %46 olurdu (uyanma %55–69).

## Volkan: ada bazlı atlama (16.10)

Kural:
- Başka bir adaya, arası yalnızca lav olan düz hatla ulaşılabiliyorsa o adanın herhangi bir boş altıgenine atlanır.
- Kenarda duran yaratık hattı kesmez.
- Adayı atlayıp ötekine geçmek yasak.

200 tohum:

| Senaryo | Önce (ilk kara) | **Şimdi (ada bazlı)** | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ejderha uyandı | Uyanınca kazanma |
|---|---:|---:|---:|---:|---:|---:|---:|
| Volkan (normal) | 100% | **81%** | 6.7 | 0.55 | 36% | – | – |
| Uyuyan Young Red (3 Harpy) | 75% | **69%** | 4.1 | 0.55 | 35% | 32% | 3% |
| Uyuyan Adult Red (2 Harpy; önce 3 Harpy) | 70% | **74%** | 3.4 | 0.54 | 26% | 27% | 0% |
| Uyuyan Wyrmling (Wyvern, Harpy) | 79% | **77%** | 5.8 | 0.64 | 37% | 55% | 57% |
| Uyuyan Young Red, `chance` %25 | 34% | 32% | 6.9 | 1.24 | 67% | 72% | 5% |

- **Normal Volkan sonunda zorlaştı (%100 → %81).** Kara düşmanları artık küçük adalara ve kenarında yaratık duran adaların içine atlayabiliyor; partiye daha çabuk ulaşıyorlar. Düşman listesine dokunulmadı.
- **Ejderha varyantları %65–80 bandında.** Adult Red %64'e düştüğü için eşliği 3 Harpy'den 2 Harpy'ye indirildi (%74). Bu bir simülasyon senaryosu; canavar verisine dokunulmadı.
- Simülasyon yavaşladı (Volkan 200 savaş ~17 → ~43 sn), çünkü yapay zekâ her adım ada hatlarını tarıyor.

## Volkan: Uyuyan ejderha varyantı (16.10)

Ejderha varyanttan gelir; eşlik edenler az. `dragonWake: never` (varsayılan). Her satır 200 tohum.

| Senaryo | Ejderha | Eşlik | XP | Parti kazandı | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ejderha uyandı | Uyanınca kazanma |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| Volkan (normal, değişmedi) | – | Wyvern, Troll, 4 kurt, 2 goblin | 4400 | 100% | 4.5 | 0.08 | 7% | – | – |
| Uyuyan Young Red | Young Red Dragon (CR 10) | 3 Harpy | 6500 | **75%** | 3.6 | 0.45 | 28% | 26% | 2% |
| Uyuyan Adult Red | Adult Red Dragon (CR 17) | 3 Harpy | 18600 | **70%** | 3.8 | 0.52 | 31% | 30% | 0% |
| Uyuyan Wyrmling | Red Dragon Wyrmling (CR 4) | Wyvern, Harpy | 3600 | **79%** | 5.6 | 0.60 | 35% | 53% | 59% |
| Uyuyan Young Red, `chance` %25 | Young Red Dragon | 3 Harpy | 6500 | 34% | 6.7 | 1.19 | 65% | 69% | 4% |

- **Kazanma koşulu:** Uyanık düşmanlar yenilince parti kazanır; ejderha uyurken sıvışılır. Bu yüzden sonuç neredeyse tamamen uyanma oranına bağlı.
  - Young ve Adult uyanırsa bu parti kaybediyor (uyanınca kazanma %0–2).
  - Wyrmling uyanınca da yenilebiliyor (%59). Bu yüzden onun eşlikleri daha güçlü, uyanma oranı daha yüksek.
- **Uyanmanın kaynağı:** çoğunlukla tur sonu Algı zarı. Partinin başlangıç bölgesinin tamamı ejderhanın 25 ft'i içinde.
  - Parti yapay zekâsı ejderha uyurken menzilden çıkıyor. Yakın dövüşe girmiş karakter ise yerinde kalıyor.
  - Uçan eşlikler (Harpy, Wyvern) partiyi menzil içinde yakaladığında Algı zarı atılıyor.
- **`chance` %25:** Düşmanlar ejderhayı sık uyandırıyor (%69); parti %34. GM için "zor" ayar.
- **`gm` kipi:** Simülasyonda GM düğmesine basan yok, yapay zekâ `never` gibi davranır. Sonuç Young satırıyla aynı.
- XP sütunu ejderhanın XP'sini de içeriyor.

## Volkan: ada atlaması yalnızca en yakın karaya (16.10)

Kural: hattın içi baştan sona lav, iniş ilk kara; adalar tek tek geçilir. `foeIsland: allow`, dolu hedef reddi ve hareketin yerine geçme aynı.

Volkan, 200 tohum:

| Kural | Parti kazandı | Berabere | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC |
|---|---:|---:|---:|---:|---:|---:|
| Önceki: her adaya sınırsız, düşmanlı adaya da (`allow`) | 87% | 0% | 5.6 | 0.68 | 41% | 0.72 |
| **Yeni: yalnızca ilk karaya** | **100%** | 0% | 4.5 | 0.08 | 7% | 0.42 |
| Deneme: ilk karaya ama yürüdükten sonra da atlanır (uygulanmadı) | 100% | 0% | 4.2 | 0.07 | 6% | 0.52 |

Savaş başına (40 tohum, ölçüm betiği):
- Düşmanların atlaması 1.0, lava düşen düşman 0.25.
- Düşmanın tur sonu konumu: kendi adası 4.7, orta ada 1.75, partinin adası 0.35.
- Yakın dövüş saldırısı: düşman 6.7, parti 31.5.

**Neden kolay:**
- Partinin ve düşmanların adası arasında iki kanal var; ortada bir ada.
- Kenara yürü → atla → karşı kenara yürü → atla en az 4 tur sürüyor. Başlangıç bölgesi adanın içinde olduğundan ilk tur hep yürüyüşe gidiyor.
- Bu sırada düşmanlar lav kenarında sıcak dalgaya (1d6) ve partinin menzilli saldırısına ve alan büyülerine açık.
- HP %40'a inen düşman artık atlamıyor.
- "Yürüdükten sonra da atlanabilsin" denemesi de %100 verdi; sorun hareket kuralı değil, iki kanallı geometri.

**Öneri (uygulanmadı, canavar sayısına dokunmadan):**
- Düşman başlangıç bölgesini orta adaya ya da sağ adanın lav kenarına almak (ilk tur atlama olur).
- Ya da orta adaya iki yandan kara köprüsü eklemek.
- Bu ikisi atlama kuralını bozmadan geçişi bir iki tur kısaltır. Sonra yeniden ölçmek.

## Volkan: sınırsız ada atlaması (16.10)

**Güncel (kullanıcı kararı):**
- `foeIsland` kapatıldı (`allow`): düşmanlı adaya da atlanabiliyor.
- Dolu hedef altıgen hâlâ reddediliyor; yapay zekâ kuralları aynı.
- Yeniden ölçüm (200 tohum): parti **%87**, berabere %0, ort. tur 5.6, ort. ölen PC 0.68, en az 1 ölüm %41.
- Hedeflenen ~%87'de kaldı; Volkan düşman listesine dokunulmadı.

Kural:
- Lav üstünden her adaya atlanır; mesafe sınırı yok.
- DC = 10 + 2 × (lav altıgeni − 1).
- Atlama hareketin yerine geçer.
- Hedef altıgen doluysa reddedilir; düşmanlı adaya da atlanır (`foeIsland: allow`).
- Yapay zekâ güvenli iniş şansı %60'ın altındaysa ya da HP %40 ve altındaysa atlamaz.

Volkan, 200 tohum:

| Kural | Parti kazandı | Berabere | Ort. tur | Ort. ölen PC | En az 1 ölüm | Ort. düşmüş PC |
|---|---:|---:|---:|---:|---:|---:|
| Önceki lavJump (sabit menzil, 5bdbeba) | 100% | 0% | 5.2 | 0.05 | 5% | – |
| İlk sürüm: düşmanlı adaya atlanmaz (`foeIsland: reject`) | 100% | 0% | 5.0 | 0.04 | 4% | 0.36 |
| **Güncel: düşmanlı adaya da atlanır (`foeIsland: allow`, uygulanan)** | **87%** | 0% | 5.6 | 0.68 | 41% | 0.72 |

Savaş başına (40 tohum):
- **İlk sürüm (`reject`):**
  - Düşmanlar 3.0 kez atlıyor, çoğu ortadaki boş adaya. 0.17'si lava düşüyor.
  - Taraf adaları kara ile bağlı değil; partinin adasına yalnızca uçan Wyvern ulaşıyor.
  - Kara düşmanları ortada kalıp menzilliyle eriyor: düşmanın yakın dövüş saldırısı 5.8, partininki 36.
- **Güncel (`allow`):**
  - Düşmanlar doğrudan partinin adasına atlıyor; yakın dövüş saldırısı 15.3'e çıkıyor.
  - Lava düşen düşman 1.65, parti 0.53 (atlama doğal 1 ve itme).

Önceki öneri uygulandı: (a) `foeIsland` kapatıldı.

## Volkan: riskli lav atlaması (`lavJump`, 5bdbeba)

Volkan 200 tohum: parti **100%** (değişmedi), berabere 0%, ort. ölen PC 0.05 (önce 0.04), en az 1 ölüm 5%, ort. tur 5.2.

Savaş başına (50 tohum):
- Düşmanlar 3.4 kez atlıyor. Bunların 2.2'si lav üstünden güvenli iniş, 1.1'i yanarak iniş (2d6 + Burning), 0.10'u doğal 1 ile lava düşme.
- İtmeyle birlikte lava düşen düşman savaş başına 0.32.
- Parti hiç atlamıyor: adasında kalıp gelenleri karşılıyor.

Kural düşmanların adacıklar arasındaki geçişini zorlaştırıyor: gelen düşman yanmış ve tek tek geliyor. Volkan zaten çok kolaydı. Öneri değişmedi: önce düşman başlangıç bölgesini kara köprüsüne almak, sonra yeniden ölçmek.

## Güncelleme: mağara ışığı, itme, gizlenme (16.10)

Aynı 8 senaryo × 200 tohum, kod d08eaf8'den önceki hâliyle (51aa65e). Yay kuralı değişmedi. Değişen satırlar:

| Senaryo | Parti kazandı (önce → şimdi) | Berabere | Ort. ölen PC | En az 1 ölüm | Neden |
|---|---:|---:|---:|---:|---|
| Volkan | 99% → **100%** | 0% → 0% | 0.09 → 0.04 | 7% → 4% | Parti, lav kenarındaki düşmanları lava itiyor |
| Mağara — karanlık | 43% → **37%** | 8% → 9% | 0.78 → 0.96 | 51% → 62% | Mağara artık %54 aydınlık (meşale yarıçapı 2): karanlıkta görülmeyen düşmanlar hedef alınamıyor, görünmeyen saldıran avantajlı (mağaradaki bütün canavarların karanlık görüşü var, partide Tavi ve Sela'nın yok) |

Diğer senaryolar aynı kaldı (Düz 25%, Çöl 61%, Orman 46%, Kale 53%, Taverna 99% / 94%).

**Mağara önerisi güncellendi:** 1 Giant Spider ve 1 Ghoul yerine Owlbear çıksın (3950 → 3250 XP); karanlık artık gerçekten etkili. Yay kuralı düzeltilince yeniden ölçülmeli.

## Özellik kullanımı (savaş başına ortalama, ilk 20 tohum)

| Senaryo | Sneak Attack | Hunter's Mark isabeti | Spiritual Weapon saldırısı | Spirit Guardians save'i | Action Surge | Second Wind | Fırsat saldırısı (parti / düşman) | Bozulan konsantrasyon |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Düz | 3.0 | 2.9 | 0.1 | 6.3 | 1.0 | 1.6 | 0 / 0 | 0.9 |
| Çöl | 1.1 | 1.6 | 6.0 | 0 | 1.0 | 2.3 | 0.5 / 0.5 | 1.6 |
| Volkan | 1.1 | 3.8 | 2.7 | 1.0 | 1.0 | 0.6 | 0 / 0.1 | 0.2 |
| Orman | 3.7 | 6.0 | 4.8 | 1.1 | 1.0 | 1.7 | 0.6 / 0.4 | 1.6 |
| Mağara | 4.3 | 1.7 | 4.6 | 0.8 | 1.0 | 1.0 | 0.8 / 1.1 | 1.3 |
| Kale | 0.1 | 4.0 | 5.5 | 0 | 1.0 | 1.1 | 0.1 / 0.3 | 1.9 |
| Taverna (ortada) | 1.9 | 3.6 | 3.5 | 0 | 1.0 | 0.6 | 0 / 0.1 | 0.7 |
| Taverna (uzakta) | 1.4 | 4.0 | 5.0 | 0 | 1.0 | 1.6 | 0.1 / 0 | 0.7 |

Haritasız savaşta fırsat saldırısı yalnızca yükseklik değiştirirken tetiklenir. Yapay zekâ yükseklik değiştirmediği için orada sıfır.

## Değişimin nedenleri

- **Düz (3% → 25%):** Bu savaş yakın dövüşte, hep aynı yükseklikte geçer, iki özellik de koşulsuz işler:
  - Spirit Guardians savaş başına ~6 save açar (yapılınca ve her düşmanın tur sonunda; haritasızda aynı yükseklikteki bütün düşmanlar yayılımda).
  - Sneak Attack'ın yandaş koşulu her turda tutar.

  Bunlara ek olarak Hunter's Mark ve Second Wind (savaş başına 1.6) partiyi ayakta tutuyor: ort. düşmüş PC 4.42 → 3.48. Yine de hedefin çok altında.
- **Çöl (43% → 61%):** En büyük katkı Spiritual Weapon'dan: savaş başına 6 ek büyü saldırısı. Yaylar çölde dezavantajlı olduğu için güç (yakın dövüş büyü saldırısı, yay değil) burada değerli. Bunu Second Wind (2.3) ve Action Surge izliyor. Sneak Attack azdır (1.1): Sela'nın yayı çölde dezavantajlı, dezavantajda Sneak Attack olmaz.
- **Volkan (99% → 99%):** Değişmedi. Neden hâlâ harita: kara düşmanları tek altıgenlik adacıklardan teker teker geliyor.
- **Orman (39% → 46%):**
  - Hunter's Mark (6 isabet) ve Sneak Attack (3.7): orman yakın dövüşe zorlar, yandaş koşulu sık tutar.
  - Spiritual Weapon (4.8).

  Kazancı kısmen yiyenler: düşmanların fırsat saldırıları ve konsantrasyonun sık bozulması (1.6).
- **Mağara (40% → 43%):** Az değişti:
  - Hunter's Mark karanlıkta görülmeyen hedefe taşınamıyor (1.7 isabet).
  - En çok fırsat saldırısını düşmanlar burada yapıyor (1.1). Dar geçitlerde parti erişimden çıkarken saldırı yiyor.
  - Berabere 6% → 8%: karanlıkta Spirit Guardians'ın hız yarılaması ve fırsat saldırısı korkusu yerinden kıpırdamayı azaltıyor.
- **Kale (43% → 53%):** Spiritual Weapon (5.5) ve Hunter's Mark (4.0). Sneak Attack neredeyse yok (0.1): Sela surdan uzak menzilde atıyor, hedefin yanında müttefik olmuyor.
- **Taverna ortada (21% → 99%):** Asıl neden kural değişikliği: masum ölümü artık kaybettirmiyor. Eski 21%'in neredeyse tamamı masum kaybıydı (eski ort. tur 2.3). Masumlar düşmanlara çok yakın ve ölüyor (0.72/4 kurtarılıyor). Düşmanlar ilk turlarını masumlara harcadığı için parti kolay kazanıyor.
- **Taverna uzakta (79% → 94%):** Kural değişikliği, eski 21% kaybın masum kaybından gelen kısmını kaldırdı. Spiritual Weapon ve Hunter's Mark kalanı getirdi. Masumların 3.68/4'ü kurtuluyor. Düşmanlar masum yerine partiye yöneldiği için ölen PC biraz arttı (0.22 → 0.42).

## Yay dezavantajı nereden geliyor (görev 3)

**Kaynak: veri güdümlü ortam kuralı. Yapay zekâ veya siper hesabı hatası değil.**

`data/environments.json` içinde şu ortamlarda bir kural var: `{"category": "weapon", "keywords": [...], "effect": "disadvantage"}`.

| Ortam (id) | Anahtar kelimeler | Not | Kullanan harita |
|---|---|---|---|
| Çöl / kavurucu sıcak (`l-kavurucu-s-cak`) | bow, crossbow | "Sıcak ve kum nişanı bozar" | çöl |
| Orman (`orman`) | bow, crossbow, javelin | "Ağaçlar atışı engeller" | orman |
| Yeraltı / mağara (`yeralt-ma-ara`) | bow, crossbow, javelin | "Dar alan ve karanlık atışı bozar" | mağara, zindan |
| Fırtına / yağmur (`f-rt-na-ya-mur`) | bow, crossbow, javelin, sling | "Rüzgâr ve yağmur atışı bozar" | ada ve gemi fırtınalı varyant |
| Sualtı / bataklık (`sualt-batakl-k`) | bow, crossbow, javelin, sling | "Suda atış güçleşir" | bataklık |
| Dağ / uçurum (`da-u-urum`) | bow, crossbow, javelin, sling | "Sert rüzgâr atışı saptırır" | dağ |

**Kod yolu:**
- `src/rules/modes.ts`, `environmentSources(env, tag)`: kuralın `keywords` listesini saldırının küçük harfli `tag` metninde alt dize olarak arar ve eşleşince dezavantaj kaynağı ekler.
- `tag` nereden gelir:
  - Karakterde silahtan: "ırk sınıf silah hasartürü", `weapons.ts`.
  - Canavarda: "ad saldırı hasar metni", `monsters.ts`.
- Kural haritanın her altıgeninde ve her mesafede uygulanır. Kaynağı konum değil, ortamdır.
- Yapay zekânın "kötü koşul" kontrolü (`poorOdds`) bu dezavantajı görür ve yakın dövüşe yürür. Bu bir tepki, kaynak değil.

**SRD 5.2.1 ile uyum** (Environmental Effects, s. 195; Underwater Combat, s. 16):
- **Dağ ve fırtına:** SRD'deki *Strong Wind* kuralı ile uyumlu: "ranged attack rolls with weapons" dezavantajlı. Sapan ve cirit dahil, doğru.
- **Sualtı / bataklık:** SRD'de sualtında menzilli silah saldırısı normal menzilde dezavantajlı, normal menzil ötesinde otomatik ıska. Bu kural yalnızca dezavantajı uyguluyor. Bataklığın tamamı "sualtı" sayılmamalı: SRD kuralı su altında savaşmak içindir.
- **Çöl, orman, mağara:** SRD'de karşılığı yok, ev kuralı:
  - Çöl sıcağı SRD'de yalnızca saatlik CON save ve Exhaustion.
  - Ormanın ve mağaranın etkisi SRD'de görüş (Lightly/Heavily Obscured) ve siperle verilir. Haritada bunu zaten siper altıgenleri, karanlık kuralı ve `sandstorm` kuralı yapıyor. Aynı etki iki kez sayılmış oluyor.

**Tasarımla uyum:** Harita sistemi siperi ve görüşü altıgen altıgen modelliyor. Ortamın yaylara harita boyu düz dezavantaj vermesi bunu gölgeliyor. Kael ve Sela çöl, orman ve mağarada savaş boyu dezavantajlı atıyor; Sela'nın Sneak Attack'ı da dezavantaj yüzünden tutmuyor.

**İki küçük kod bulgusu:**
- Eşleşme saldırının menzilli olup olmadığına bakmıyor. Javelin'in **yakın dövüş** seçeneği de ("javelin" kelimesi geçtiği için) orman, mağara, fırtına, bataklık ve dağda dezavantajlı oluyor.
- Kuraldaki `category: "weapon"` alanı kodda hiç kullanılmıyor.

**Düzeltme önerisi (uygulanmadı):**
1. Bu kural yalnızca menzilli saldırılara uygulansın: `environmentSources` çağrısına `ranged` bilgisi geçilsin, `category: "weapon"` kuralları yalnızca `ranged` iken eşleşsin.
2. Çöl, orman ve mağaradan bu kural kaldırılsın. Etkiyi harita kuralları zaten veriyor (siper, karanlık, kum fırtınası). İstenirse yalnızca "uzun menzilde ek dezavantaj" gibi daha dar bir ev kuralı yazılsın.
3. Fırtına ve dağ kalsın (SRD Strong Wind).
4. Sualtı / bataklık kuralı yalnızca sualtı altıgenlerine bağlansın ve SRD'deki "normal menzil ötesi otomatik ıska" eklensin.

## Sayı değişikliği önerileri (ilk yeniden ölçüme göre; yerini yukarıdaki güncel öneriler aldı)

Hedef %60–80. Canavar değerleri değişmesin; yalnızca senaryodaki düşman sayıları ayarlansın.

| Senaryo | Şu an | Öneri | Gerekçe |
|---|---:|---|---|
| Düz | 25% | Hill Giant çıkar (4850 → 3050 XP) | Haritasız savaşta siper, menzil ve kaçış yok; düşmanların hepsi ilk turdan vurur. 3050 XP, 5. seviye 5 kişi için "orta-yüksek" bütçe. |
| Çöl | 61% | Değişiklik yok | Hedefte. |
| Volkan | 99% | Önce harita: düşman başlangıç bölgesi adacıklardan kara köprüsüne alınsın; sonra gerekirse 2 Wolf yerine 1 Wyvern (uçan) | Kara düşmanları adacıklardan tek tek geliyor; yalnızca sayı artırmak sorunu çözmez. |
| Orman | 46% | Minotaur of Baphomet çıkar (4550 → 3850) | Yay dezavantajı düzeltilirse (yukarıdaki öneri) tek başına ~10 puan kazandırabilir; önce o, sonra yeniden ölç. |
| Mağara | 37% (9% berabere) | Owlbear çıkar (3950 → 3250) | Karanlık artık etkili (%54 aydınlık); yay dezavantajı düzeltilince yeniden ölç. Berabere oranı da düşmeli. |
| Kale | 53% | 2 Hobgoblin Warrior çıkar (3950 → 3750) | Hedefin hemen altında; küçük bir azaltma yeter. |
| Taverna (uzakta, varsayılan) | 94% | 1 Tough ekle ya da 1 Bandit Captain daha (2550 → ~2650–3000) | Kural değişikliğinden sonra fazla kolay. Ortadaki yerleşim (99%) aynı düşmanlarla. |

**Sıra:**
1. Önce yay kuralı düzeltilsin. Bu, çöl, orman ve mağarayı birlikte etkiler.
2. Sonra yeniden ölçülsün.
3. Ardından sayı değişiklikleri yapılsın.

## Görev K7: Magic Missile / Scorching Ray yukarı slot dartı (hızlı regresyon, 100 tohum)

HEAD'e karşı 4 senaryo (Mağara karanlık, Dungeon koridor, Kale gündüz, Volkan), standart ve paladin partisi, 3. ve 5. seviye. 3. seviyede değişiklik yok (2. seviye yuva yok). ±3 puanı aşan tek satır:

| Parti | Seviye | Senaryo | Önce | Sonra | Fark |
|---|---|---|---|---|---|
| paladin | 5 | Mağara — karanlık | 70% | 74% | +4 |

Diğer satırlar ±1 puan içinde (standart 5: Dungeon 84% → 83%). Neden: 5. seviye büyücü yukarı slotla atınca Magic Missile/Scorching Ray artık SRD'deki ek dartı/ışını alıyor.

## K20: Celestial ırkı, tür karşılaştırması (2026-11-03)

`npm run sim:irk -- 100 --senaryo col,kale` (standart parti, bütün üyeler aynı türde; Çöl + Kale; seviye başına 200 savaş; Celestial ev kuralı açık). Seviye 2 ve 4'te senaryoların kendi düşman listesi yok (5. seviye listesi kullanılır, oran ≈ %0), karşılaştırmaya alınmadı.

| Tür | Sv 1 | Sv 3 | Sv 5 | Sv 9 | Ort. |
|---|---|---|---|---|---|
| celestial | 74% | 87% | 74% | 55% | 72.5% |
| human | 84% | 90% | 76% | 60% | 77.5% |
| dwarf | 75% | 91% | 79% | 64% | 77.2% |
| elf | 68% | 79% | 36% | 43% | 56.5% |
| gnome | 68% | 82% | 71% | 59% | 70.0% |
| goliath | 69% | 83% | 68% | 62% | 70.5% |
| halfling | 72% | 85% | 71% | 62% | 72.5% |
| orc | 87% | 94% | 85% | 73% | 84.8% |
| tiefling | 86% | 96% | 71% | 81% | 83.5% |
| dragonborn | 86% | 84% | 77% | 83% | 82.5% |

Dokuz SRD türünün ortalaması %75.0; Celestial %72,5 (fark −2,5 puan): ±5 puan kabul aralığında, değer ayarı yapılmadı. Aralık dışı ama bu görevin konusu olmayan: Elf %56,5 (5. seviyede %36) ve Orc/Tiefling/Dragonborn %82–85 (ölçüm notu; tür ayarı yapılmadı).

## Denge turu (2): Elf yeniden ölçüm (yapay zekâ düzeltmesi sonrası, 2026-11-03)

`npm run sim:irk -- 100 --senaryo col,kale --seviye 1,3,5,9 --irk elf` (varsayılan soy Drow). Neden: dört Drow aynı düşmanlara sırayla Faerie Fire atıyor, Fireball ve Extra Attack yerine (DECISIONS.md "Denge turu (2)"); `controlArea` düzeltildi.

| Tür | Sv 1 | Sv 3 | Sv 5 | Sv 9 | Ort. |
|---|---|---|---|---|---|
| elf (önce) | 68% | 79% | 36% | 43% | 56,5% |
| elf (sonra) | 68% | 83% | 64% | 54% | 67,3% |

Dokuz SRD türü ortalamasının (%75,0) altında ama ±10 içinde; 9. seviye düşüklüğü Elf'e özgü değil (Celestial %55, insan %60). Orc (%84,8), Tiefling (%83,5), Dragonborn (%82,5) yüksek: SRD tür özellikleri (Relentless Endurance, soydan Fire Bolt, nefes silahı); değer değiştirilmedi.

## 2026-11-04 — Kuyruk K48 C: Karadul Çemberi ↔ Toprak Çemberi (k18-druid partisi, 100 tohum, Çöl/Kale/Mağara/Orman)

`npm run sim:karadul -- 100 --seviye N --alt <alt sınıf>`. Hedef: fark ±5 puan. SRD'de Druid'in tek alt sınıfı Toprak Çemberi (Moon/Sea/Stars SRD 5.2.1'de yok); karşılaştırma ona göre.

| Seviye | Toprak | Karadul (ilk) | Karadul (1. ayar) | Karadul (2. ayar, son) | Fark | Durum |
|---|---|---|---|---|---|---|
| 3 | %88 | %79 | %86 | %86 | −2 | aralıkta |
| 7 | %41 | %18 | — | %19 | −22 | **aralık dışı** |
| 11 | %47 | %31 | %32 | %40 | −7 | **aralık dışı** |
| 15 | %22 | %14 | %15 | %19 | −3 | aralıkta |

- 1. ayar: yapay zekâ örümcek biçiminden (tuzak turu değilse ve slot varken) çıkıp büyüye döner; Büyüleyici Bakış 3. seviyeden bonus eylem (`bakis.bonusSeviye` 6 → 3).
- 2. ayar: her zaman hazır Karadul büyüleri (Toprak'ın çember büyülerinin karşılığı): Ray of Sickness, Web (3), Stinking Cloud (5), Blight (7), Cloudkill (9).
- Açık: 7. seviyedeki büyük fark (6. seviyede gelen Giant Spider biçimi + Tatlı Tuzak döngüsü yakın dövüşe sokuyor olabilir). Ölçüm/ayar "Dungeondex öncesi tam test turu"na kaldı (hafif doğrulama modu: en çok birkaç deneme).

## Kuyruk A2: canavar saldırı ekleri hızlı regresyon (30 tohum, seviye 5, standart parti; sayı ayarı yok)

A2 bağlamalı canavar içeren 4 senaryo (Çöl: Mummy, Death Dog; Volkan: Fire Elemental, Magmin; Ork Kampı: Tough Boss, Worg; Mielikki Gölü: Merrow). Sürüm 30 (A2 ekleri açık) ile sürüm 29 (`KURAL_SURUMU=29`, eski davranış).

| Senaryo | Kazanma 29 → 30 | Ort. ölen PC 29 → 30 | En az 1 ölüm 29 → 30 | Ort. tur 29 → 30 |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 97% → 97% | 0,07 → 0,10 | 7% → 10% | 7,2 → 7,3 |
| Volkan | 97% → 97% | 0,27 → 0,27 | 17% → 17% | 6,3 → 6,3 |
| Orman — Ork Kampı | 100% → 100% | 0,03 → 0,00 | 3% → 0% | 5,9 → 5,6 |
| Orman — Mielikki Gölü | 100% → 100% | 0,00 → 0,00 | 0% → 0% | 3,2 → 3,2 |

Fark 30 tohumda gürültü içinde (en çok bir savaş); aralık dışı satır yok. Mummy laneti (HP kazanamaz) Çöl'de ölümleri hafif artırıyor görünüyor; 30 tohumda anlamlı değil.

## Görev P0: ek paket ilkelleri hızlı regresyon (30 tohum, seviye 5, standart parti; paket kapalı, sayı ayarı yok)

A2 ile aynı 4 senaryo, kural sürümü 30 (P0 sürüm değiştirmedi). Paket yüklü değilken ortak kancalar (isabet kancası, `attackedAdvBy`, büyü hasarı eklentisi) hiçbir şey üretmez.

| Senaryo | Kazanma A2 → P0 | Ort. ölen PC A2 → P0 | En az 1 ölüm A2 → P0 | Ort. tur A2 → P0 |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 97% → 97% | 0,10 → 0,10 | 10% → 10% | 7,3 → 7,3 |
| Volkan | 97% → 97% | 0,27 → 0,27 | 17% → 17% | 6,3 → 6,3 |
| Orman — Ork Kampı | 100% → 100% | 0,00 → 0,00 | 0% → 0% | 5,6 → 5,6 |
| Orman — Mielikki Gölü | 100% → 100% | 0,00 → 0,00 | 0% → 0% | 3,2 → 3,2 |

Sonuçlar A2 ile birebir aynı; aralık dışı satır yok.

## Kuyruk P6: ilkel genişletme hızlı regresyon (30 tohum, seviye 5, standart parti; paket kapalı, sayı ayarı yok)

Aynı 4 senaryo, kural sürümü 30 (değişmedi). Ortak kancalar (ikinci şans türleri, `pkSans` türetimi, isabet tepkisi hasar dönüşü, erişim eki, büyü dönüşümü) paketsiz savaşçıda hiçbir şey üretmez.

| Senaryo | Kazanma P0 → P6 | Ort. ölen PC P0 → P6 | En az 1 ölüm P0 → P6 | Ort. tur P0 → P6 |
|---|---:|---:|---:|---:|
| Çöl — Gündüz | 97% → 97% | 0,10 → 0,10 | 10% → 10% | 7,3 → 7,3 |
| Volkan | 97% → 97% | 0,27 → 0,27 | 17% → 17% | 6,3 → 6,3 |
| Orman — Ork Kampı | 100% → 100% | 0,00 → 0,00 | 0% → 0% | 5,6 → 5,6 |
| Orman — Mielikki Gölü | 100% → 100% | 0,00 → 0,00 | 0% → 0% | 3,2 → 3,2 |

Birebir aynı; aralık dışı satır yok.

## HEX-TAKIM (kural sürümü 214; ölçülmedi)

Hex'in boss savaşı değişti: Kaltakkıran'ın +3'ü hasara da yazılıyor, adaptif zar hedefin zayıf ya da dirençsiz olduğu türden, sarmal zayıflık veriyor (güçlenme). Kullanıcı kararıyla ölçüm ve denge ayarı yapılmadı; yalnız savaşın çökmediği denendi (`src/sim/hexTakim214Regresyon.test.ts`).
