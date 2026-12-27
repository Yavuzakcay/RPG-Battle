# Yeni yaratık mekanikleri (Görev ANLATI-VE-MEKANIK)

Tarih 2026-12-04. Kural sürümü 121 → **122** (yalnız 4. madde: kum pususu; ANLATI-BIRLESTIR'de **123**'e taşındı, §10); kayıt sürümü 31 değişmedi; `data/monsters.json`, Mora, Tarvok, Hex, Dragon of Hexonia ve Kara Malek görselleri değişmedi. KANCA-122 bitmediği için onun alanlarını (`canCal`, `dcKademe`, `ozel.relentless`) isteyen parçalar **planlı**.

Kaynaklar: imzalar `scripts/lib/yeni-imza.mjs` (tek kaynak; üretici `node scripts/yeni-canavarlar.mjs`, sonra `python scripts/katalog-gucler.py`), anlatı `scripts/lib/yeni-anlati.mjs`, CR tablosu `npx vite-node scripts/yeni-cr-tablo.ts`. Veri: `data/canavarlar-yeni.json` (`imza: var`, `anlati`, `gucler`), `data/canavar-yetenekleri.json`, `data/katalog-gucler.json`, `data/efsanevi.json`, `data/monster-reactions.json`, `data/aciklamalar-{tr,en}-canavar.json`.

> **YAKINDA-SIFIR Tur 7 (2026-12-11, kural sürümü 136, kayıt sürümü 39):** aşağıdaki "planlı" satırların 31'inin hepsi
> çalışır (6'sı kısmi); "(planlı)" eki ve `unsupported` "Planlı" satırları kalktı. Aşağıdaki tablolar ve §3–§9 tarihsel.
> Karşılıklar §11'de, yorumlar DECISIONS.md YAKINDA-SIFIR "Tur 7".

## 1. Yaratık başına durum

"Çalışan" sütunu savaşta motorun yaptığı imza saldırı/özellikleri (taban saldırılar dahil; direnç, bağışıklık, durum bağışıklığı, duyu ve faz 2 kayıtta); "Planlı" sütunu motor karşılığı olmayan, Dungeondex'te "(planlı)" ekiyle görünen satırlar ve nedeni. Planlı satırı olan yaratık o kısım olmadan taban saldırılarıyla dövüşür. Özet: 35 yaratıkta 31 planlı satır; 10 yaratık tam çalışır (quill-pard, bukrek-yavrusu, ash-reptile, moss-giant, bone-keeper, statue-golem, cursed-king, maelstrom-maw, walking-grove, cursed-jailer).

| Kimlik | Ad | Rol | CR | Çalışan (özellik/eylem) | Planlı (neden) |
|---|---|---|---|---|---|
| scarecrow | Korkuluk | pusu | 1 | Sickle, Terrifying Glare | False Appearance — Kılık: jeton fark edilene dek başka görselle gösterilemiyor (D15) |
| orc-hornblower | Ork Borucu | destek | 1 | Handaxe | War Horn — D10 |
| snatcher | Kaçırıcı | kacak | 2 | Club, Abduct | Kidnap — D11 (YZ ve hedef bağlantısı) |
| yeti | Yeti | siradan | 3 | Claw, Chilling Gaze (Recharge 6) | Snow Camouflage — Zemine bağlı Gizlen avantajı için canavar verisinde alan yok (küçük kod) |
| quill-pard | Dikenli Kaplan | suru | 4 | Bite, Claw, Pack Tactics, Pounce, Quills | — |
| lake-horse | Göl Atı | pusu | 4 | Hooves, Bite, Adhesive Hide | False Appearance — Kılık (D15); Adhesive Hide: Touch — Yakın dövüşle vurana durum veren pasif yok (küçük kod); Drag Under — YZ davranışı (D9/D13); Lure — Düşman bineğe binme yok (D13) |
| bone-serpent | Kemik Yılanı | pusu | 5 | Bite, Tail, Constrict | False Appearance — Kılık (D15) |
| bukrek-yavrusu | Bükrek Yavrusu | pusu | 5 | Bite, Mandibles, Eyeless | — |
| ice-lurker | Buz Altı Kapanı | pusu | 5 | Bite, Claw | Under the Ice — D9 |
| ash-reptile | Kül Sürüngeni | suru | 6 | Bite, Claw, Ember Spit (Recharge 6) | — |
| nazire | Nazire | tekil | 6 | Longsword, Slam | Mirror Copy — D2 |
| mora-company | Mora Bölüğü | boluk | 7 | Spear, Shield Bash | Company — D8 |
| moss-giant | Yosun Devi | tekil | 8 | Slam, Log Throw, Grasp | — |
| yar-i-kadim | Yâr-ı Kadim | tekil | 9 | Walking Stick, Clutching Hands | Old Friend — D3 |
| han-i-yagma | Han-ı Yağma | boss | 9 | Bite, Tongue | Living Inn — D5 |
| drowned-crew | Boğulmuş Tayfa | boluk | 9 | Cutlass, Hook, Hook Chain | Company — Bölük kuralı (D8) |
| bone-keeper | Kemik Bekçisi | boss | 13 | Claw, Antler Gore, Raise the Bones (Recharge 5–6) | — |
| statue-golem | Zincirli Heykel | boss | 13 | Slam, Magic Resistance, Chain Sweep (Recharge 5–6), Broken Chains | — |
| mire-catfish | Batak Yayını | pusu | 10 | Bite, Tail, Swallow, Shock (Recharge 5–6) | Mud Camouflage — Zemine bağlı Gizlen avantajı yok (küçük kod) |
| cursed-gladiator | Lanetli Gladyatör | boss | 11 | Stocks, Fist, Battering Ram, Blind Helm | Battering Ram: Push — Hücum ekinde itme alanı yok (küçük kod); Bound Weapon — Canavarda silah düşürme bağışıklığı alanı yok (küçük kod) |
| cursed-king | Lanetli Kral | boss | 15 | Rotting Fist, Claw, Wail (Recharge 5–6), Lesser Wail | — |
| zulmet | Zulmet | boss | 12 | Claw, Bite | Lightless — D6 |
| hullworm | Gemi Kurdu | tekil | 12 | Bite, Ram, Siege Monster, Beam Armor, Beam Sweep (Recharge 5–6) | Deck Breaker — D14 |
| cursed-oathbreaker | Lanetli Yemin Bozan | boss | 13 | Longsword, Hooves, Trampling Charge, Aura of Dread | Hooves on the Fallen — Saldırı ekinde "hedef Prone" koşulu yok (küçük kod); toynak Multiattack'ta sıradan saldırı |
| taht-i-yagma | Taht-ı Yağma | boss | 13 | Bite, Carpet Tongue | Living Throne — D5 |
| leech-mother | Sülük Anası | boss | 13 | Bite, Body Slam, Latch, Release the Brood (Recharge 5–6) | Blood Drain — KANCA-122 canCal |
| cursed-executioner | Lanetli Cellat | boss | 14 | Greataxe, Chain | Hidden Head — D7 |
| efsunbaga | Efsunbağa | boss | 14 | Bite, Tongue | Spell Eater — D4 |
| horned-huntsman | Boynuzlu Avcı | boss | 14 | Longbow, Hunting Knife, Quarry Mark, Hunting Horn (1/savaş), Hide, Vanish | Forest Only — Zemin koşullu bonus eylem yok; her zeminde gizlenir (yaklaşık) |
| cursed-judge | Lanetli Kadı | boss | 15 | Scepter, Grasp | Edict — D1 |
| maelstrom-maw | Girdap Ağzı | boss | 18 | Bite, Tendril, Anchor Fling, Maelstrom, Swallow, Undertow | — |
| walking-grove | Yürüyen Koru | boss | 18 | Branch Slam, Root Lash, Boulder Throw, Tangled Roots, Root Snare, Release the Birds (Recharge 5–6) | — |
| cursed-jailer | Lanetli Zindancı | boss | 19 | Cage Slam, Chain, Cage, Blindsight | — |
| koro-yi-nisyan | Koro-yı Nisyan | boss | 17 | Bite, Slam, Song of Oblivion, Burning Note, Frost Breath (Recharge 5–6) | Deaf to the Song — Aura etkisinde "duyma" koşulu yok (KANCA-122 duyma); Nine Voices — KANCA-122 dcKademe; Relentless — KANCA-122 ozel.relentless |
| gonca-i-bukrek | Gonca-i Bükrek | buyukBoss | 27 | Bite, Body Slam, Eyeless, Swallow, Sand Spray (Recharge 5–6), The Bloom Opens | Bükrek Coils — Savaş başında ortak can havuzuyla ek gövde kurma yok (hpPool yalnız Game Master komutu; küçük kod) |

Efsanevi eylemler (bosslar, 3 hak, imzalardan): çoğunda imza yakın saldırısı; Lanetli Kral Küçük Feryat (save) + Rotting Fist, Boynuzlu Avcı ok + 30 ft yer değiştirme, Girdap Ağzı dokunaç + Alt Akıntı (STR save, çekme). Çağrılar: Sülük Anası `swarm-of-insects` ×2 (SRD'de sülük sürüsü yok; en yakın Tiny Beast sürüsü), Yürüyen Koru `swarm-of-ravens`, Boynuzlu Avcı 3 `tuskwolf` (savaşta bir kez).

## 3. D1–D15 denetimi (yalnız okuma)

Ölçüt: **VAR** motor bugün yapıyor; **KISMEN** parçalar var, bağlantı eksik; **YOK** yeni modül. Boyut: yalnız veri / küçük kod / yeni modül. "Sürüm" = kural sürümü gerekir mi (savaş davranışı değişiyorsa evet).

| # | Konu | Durum | Karşılayan modül / alan / kanca | Eksik | Boyut | Sürüm |
|---|---|---|---|---|---|---|
| D1 | Kadı fermanı (bonus eylemle yasak, çiğneyene 4d10 Psychic) | YOK | Süren etki alanları var (`noVerbal`/`noReactions`/`noAttack`, `effects.ts`); canavar yeteneği `grant`/`buff` | "Yasak" yalnız engeller, çiğneme + ceza modeli yok; sırayla ferman seçimi (art arda aynı olmaz, Faz 2'de iki) ve YZ seçimi yok | yeni modül | evet |
| D2 | Nazire kâğıt kopyalama | KISMEN | `src/app/sheetFoe.ts` `sheetFoeCombatant` (kâğıttan düşman), sim `kagit:<kimlik>` (`data/kagit-dusmanlar.json`) | Kâğıt yalnız veri dosyasından; savaş başında parti üyesinin kâğıdını çalışma anında almak ve can/AC'yi stat bloğundan yazmak için kurulum kancası yok (`create.ts`) | küçük kod | evet |
| D3 | Yâr-ı Kadim (olmayan dost) | KISMEN | Taraf değiştirme `allegiance.ts` `syncAllegiance` (Dominate), işaret `marks`, görünüm `gorunumler` tablosu (Dungeondex) | Parti tarafında YZ ile başlayan düşman, "Şüphelen" eylemi (Insight ile hedeflenebilirlik), Hatıra işaret sayacı → taraf değişimi tetiği, savaşta jeton görsel değişimi, Charmed başına can kazanma | yeni modül | evet |
| D4 | Efsunbağa (büyü yiyen) | KISMEN | `registerCastHook` (`reactions.ts`), bugün yalnız paket tepkisi (`paket/p9.ts` `dusmanBuyuAtiyor`) kullanıyor; geçici can `tempHpNow` | Kanca taraf bağımsız çağrılıyor ama canavar verisinden okunan bir "büyü yeme" pasifi yok; sonraki saldırı güçlenmesi ve kendine hedefli büyüye avantaj kancası yok | küçük kod | evet |
| D5 | Han-ı / Taht-ı Yağma (mekân düşman) | KISMEN | Kapı nesneleri (`data/nesneler.json` `door`, `locked`), `attack_object`, nesne itme/fırlatma `objectMotion.ts`, geri çekilme `retreat` | Kırılamaz kilit + savaş boyu çıkış kapalılığı, canın yalnız "kalp" nesnesinde olması, her tur kapı ısırması / mobilya kaydırması (mekân turu), ilk saldırıya dek nesne görünümü | yeni modül | evet |
| D6 | Zulmet (ışık söndüren) | KISMEN | Işık seviyesi `maprules.ts` `lightLevelAt`, büyülü karanlık `zone.dark`, `darkRule` (görmeyen saldırana dezavantaj) | "Karanlıkta hedef alınamaz" kapısı yok (yalnız dezavantaj); ışık kaynağını söndürme komutu yok (harita ışığı/süren etki ışığı); Faerie Fire istisnası | küçük kod | evet |
| D7 | Cellat saklı baş | KISMEN | Gizli nesne `hiddenObjects.ts` (`gizli`, `bulDc`, `reveal_object`), `attack_object`, hedef `destroy` (`goals.ts`) | 0 HP'de yığılıp sonraki tur yarı canla kalkma (`ozel.relentless` motorda yok; KANCA-122 bitmedi), baş nesnesine bağlı ölüm, ipucu/kendiliğinden açığa çıkma, YZ'nin başla parti arasında durması; haritada idam sepetleri yok | küçük kod (KANCA-122 ile) | evet |
| D8 | Bölük (Mora Bölüğü, Boğulmuş Tayfa) | KISMEN | Swarm (`swarm95Surum.ts`, `passive.swarm`), faz 2 (`faz2.ts`, `Faz2Block`), çok altıgen (`body.ts`, yalnız `multiHex`) | Swarm Tiny/Small parçalı sürü varsayıyor (Medium bileşen kuralı yok); `multiHex` kapalıyken 7 altıgen yok; `Faz2Block`'ta boyut/ayak izi ve görünüm alanı yok | küçük kod (faz 2 boyut + görünüm) / yeni modül (bayraksız gövde) | evet |
| D9 | Buz Altı Kapanı / Göl Atı sürükleme | KISMEN | `wormAmbush` (`desert.ts`, yaratık artık `canavar` parametresinden, 123), `thinIce` (`wilds.ts`), batık konum/nefes (`underwaterCore.ts`, `vertical_move`) | Pusu yalnız kum harfleri ve tur sayısıyla tetiklenir, "üstüne basınca" tetiği yok; yakalayanla birlikte batma (yakalananı eksi irtifaya çekme) yok | küçük kod | evet |
| D10 | Ork Borucu takviyesi | KISMEN | `hornReinforce` / `hornAlarm` (`forest.ts`): haritaya ve çadırlara bağlı | Kuralın yaratığa bağlanması (yaratık ayaktayken, her haritada) yok | küçük kod | evet |
| D11 | Kaçırıcı | KISMEN | Hedef `protect`/`retrieve` (`goals.ts`), masum `objective`, yakalama sürükleme yarı hız (`grapple`), YZ hedef koşucusu (`objectiveRunner`), veride `abduct` pasifi | Düşman YZ'sinin masumu yakalayıp çıkışa taşıması, çıkışta hedefin başarısız sayılması, ölünce bırakma: YZ davranışı yok | küçük kod | evet |
| D12 | Wild Shape / Polymorph / FormPicker / Find Familiar özgün Beast | **VAR (ANLATI-BIRLESTIR, 123)** | `fuzyonBicim.ts` `withFusionForms`/`fusionForms`/`bicimKaydi`; `druid.ts` `eligibleForms` (oluşturucu FormPicker, Serüven, savaş), `polymorph.ts` `polymorphForms`; seçicide "Füzyon" etiketi | Bütün Beast füzyonlar (FUZYON-56; §10); Find Familiar listesi değişmedi (`summons.json` sabit) | küçük kod (yapıldı) | evet (123) |
| D13 | Göl Atı binek tuzağı | YOK | Binek `mounted.ts` `mountProblem` | "Yalnızca gönüllü (dost) bir yaratığa binilir": düşman bineğe binilemez; binince Grappled + inememe, binekle dalma yok | küçük kod | evet |
| D14 | Gemi Kurdu (pusu + çürük güverte) | KISMEN | `wormAmbush` (123'ten beri yaratık `canavar` parametresi, kum harfleri `sand` parametresi), `rottenDeck` (`desert.ts`) | Veri olarak Gemi Enkazı'na `wormAmbush` (`canavar: hullworm`, `sand: ['p']`) yazılabilir, ama CR 12 yaratık o haritanın düşük seviyeli senaryolarına girer (denge kararı); geçtiği güverteyi çürütmek kod ister | yalnız veri (pusu) + küçük kod (çürütme) | evet (pusu 123 içinde) |
| D15 | False Appearance, başka görselle jeton | YOK | Gizli nesne görünümü (`objectShown`), jeton `Avatar` | Savaşçının "fark edilene dek" başka avatarla çizilmesi (Riding Horse / harita nesnesi) ve fark edilme olayı yok | küçük kod (arayüz + bir olay) | evet |

**Yalnız veri olup hemen yazılan:** yok. D14'ün pusu kısmı veriyle mümkün ama yaratık seçimi bir denge kararı (aşağıda kullanıcı kararı 3); harita JSON'una dokunulmadı.

**Önerilen sıra:** D12 (füzyon havuzu, küçük ve oyuncuya görünür) → D10 → D6 → D4 → D9 + D14 (pusu ailesi birlikte) → D7 (KANCA-122 `ozel.relentless` ile) → D2 → D11 → D13 + D15 (Göl Atı ikisini birden ister) → D8 → D1 → D3 → D5.

## 4. Füzyonlar ve Wild Shape (3. madde)

- SRD hayvanlarının hiçbiri çıkarılmadı. D12: biçim havuzları (`eligibleForms`, `validKnownForms`, oluşturucu FormPicker, Serüven, Find Familiar listesi) yalnız SRD `monsters` listesini görür; füzyonları almak kod ister, bu görevde **dokunulmadı**. Füzyonlar havuz dışında kalır (KESIM-VE-EKLEME'deki karar aynen); sim partilerinin biçimleri değişmedi. **ANLATI-BIRLESTIR (kural sürümü 123):** kullanıcı kararıyla altı füzyon havuza alındı, §10.
- Ayı Köpek (`bearhound`) BEYAZ: anlatısı "beyaz ayının iriliğini ve kalın beyaz kürkünü" der (test denetler).

## 5. Kum pususu (4. madde, kural sürümü 122 → ANLATI-BIRLESTIR'de 123)

`wormAmbush` yaratığı kuralın `canavar` parametresinden (varsayılan Ankheg; `src/battle/anlati123Surum.ts` `kumPusu123On`; ilk hâli 122, §10). Çöl paketinin pusulu tek haritası Vaha (`col-vaha`, iki varyant) `canavar: bukrek-yavrusu` (`scripts/k22-col-mekanikler.py`). 122 ve altı (eski kayıt, replay) her zaman Ankheg. Hızlı regresyon (20 tohum, seviye 3, standart parti): Çöl/Kale/Mağara 121 = 122 (%50, %100, %70); Vaha %100 → %90 (Bükrek Yavrusu CR 5, Ankheg CR 2'den güçlü; beklenen).

## 6. CR tespiti (5. madde)

Oyunun tahmincisi (`src/rules/crEstimate.ts` `estimateCr`, Game Master'ın özel canavar tahmini) taban biçimle: tur hasarı taban saldırıların Multiattack toplamı (ek hasar dahil); kurtarma zarlı imza saldırıları, efsanevi eylemler, Legendary Resistance, direnç/bağışıklık ve planlı kurallar sayılmaz. Statlar değiştirilmedi.

| Kimlik | Hedef CR | Tahminci CR (savunma / saldırı) | AC | Can | Saldırı | Tur hasarı | DC | Sapma |
|---|---|---|---|---|---|---|---|---|
| scarecrow | 1 | 1/2 (1/8 / 1) | 13 | 26 | +5 | 8 | 11 | -0.5 |
| orc-hornblower | 1 | 1 (1/8 / 2) | 13 | 26 | +5 | 10 | 11 | 0 |
| snatcher | 2 | 1 (1/4 / 2) | 14 | 45 | +5 | 13 | 12 | -1 |
| yeti | 3 | 2 (1 / 4) | 15 | 64 | +6 | 22 | 13 | -1 |
| quill-pard | 4 | 3 (2 / 4) | 15 | 82 | +6 | 27 | 13 | -1 |
| lake-horse | 4 | 3 (2 / 4) | 15 | 82 | +6 | 27 | 13 | -1 |
| bone-serpent | 5 | 4 (4 / 5) | 16 | 101 | +7 | 32 | 14 | -1 |
| bukrek-yavrusu | 5 | 4 (4 / 5) | 16 | 101 | +7 | 32 | 14 | -1 |
| ice-lurker | 5 | 4 (4 / 5) | 16 | 101 | +7 | 32 | 14 | -1 |
| ash-reptile | 6 | 5 (5 / 6) | 17 | 120 | +7 | 41 | 15 | -1 |
| nazire | 6 | 5 (5 / 6) | 17 | 120 | +7 | 43 | 15 | -1 |
| mora-company | 7 | 6 (5 / 8) | 17 | 130 | +8 | 45 | 15 | -1 |
| moss-giant | 8 | 6 (6 / 7) | 17 | 140 | +8 | 42 | 15 | **-2** |
| yar-i-kadim | 9 | 7 (7 / 8) | 18 | 159 | +9 | 49 | 16 | **-2** |
| han-i-yagma | 9 | 8 (7 / 10) | 18 | 159 | +9 | 58 | 16 | -1 |
| drowned-crew | 9 | 7 (7 / 8) | 18 | 159 | +9 | 49 | 16 | **-2** |
| bone-keeper | 13 | 10 (9 / 12) | 18 | 190 | +11 | 70 | 18 | **-3** |
| statue-golem | 13 | 10 (9 / 12) | 18 | 190 | +11 | 66 | 18 | **-3** |
| mire-catfish | 10 | 9 (9 / 9) | 18 | 178 | +10 | 49 | 17 | -1 |
| cursed-gladiator | 11 | 10 (9 / 11) | 18 | 182 | +10 | 63 | 17 | -1 |
| cursed-king | 15 | 12 (11 / 13) | 19 | 210 | +12 | 74 | 19 | **-3** |
| zulmet | 12 | 10 (9 / 12) | 18 | 186 | +11 | 63 | 18 | **-2** |
| hullworm | 12 | 10 (9 / 11) | 20 | 167 | +11 | 58 | 18 | **-2** |
| cursed-oathbreaker | 13 | 10 (9 / 11) | 18 | 190 | +11 | 62 | 18 | **-3** |
| taht-i-yagma | 13 | 10 (9 / 12) | 18 | 190 | +11 | 74 | 18 | **-3** |
| leech-mother | 13 | 10 (9 / 12) | 18 | 190 | +11 | 66 | 18 | **-3** |
| cursed-executioner | 14 | 11 (10 / 12) | 19 | 200 | +12 | 65 | 19 | **-3** |
| efsunbaga | 14 | 11 (10 / 12) | 19 | 200 | +12 | 65 | 19 | **-3** |
| horned-huntsman | 14 | 12 (10 / 14) | 19 | 200 | +12 | 75 | 19 | **-2** |
| cursed-judge | 15 | 12 (11 / 13) | 19 | 210 | +12 | 74 | 19 | **-3** |
| maelstrom-maw | 15 | 12 (11 / 14) | 19 | 210 | +12 | 77 | 19 | **-3** |
| walking-grove | 15 | 12 (11 / 13) | 19 | 210 | +12 | 71 | 19 | **-3** |
| cursed-jailer | 19 | 16 (17 / 15) | 20 | 307 | +14 | 80 | 21 | **-3** |
| koro-yi-nisyan | 17 | 13 (13 / 14) | 19 | 250 | +14 | 72 | 21 | **-4** |
| gonca-i-bukrek | 27 | 26 (30 / 23) | 24 | 610 | +18 | 122 | 25 | -1 |

"Hedef CR" kayıt CR'si: dört ölçülen boss ayar turundan +3 (§7); Girdap Ağzı ve Yürüyen Koru onaylı CR 15'te (ayar geri alındı, §9). Ayar öncesi sapma da −1…−3 idi.

Sapması 2 ve üstü olanlar:

- **Bosslar (−2…−4):** tahminci efsanevi eylemleri (turda +3 saldırı), Legendary Resistance'ı ve boss can çarpanının bilerek düşük tutulan tur hasarını görmez; boss eğrisi tek yaratık için DMG eğrisinin üstünde değil, hareket ekonomisiyle güç kazanır.
- **moss-giant (−2):** tur hasarı eğrinin %12 altında (Slam + Log Throw zar yuvarlaması), can eğride; tahminci 1 basamak saldırı, 1 basamak savunma düşürür.
- **yar-i-kadim, drowned-crew (−2):** ikisinin de asıl gücü planlı kuralda (D3 olmayan dost, D8 bölük); taban biçim yalnız iki saldırılı orta bir yaratık.
- **hullworm (−2):** kiriş zırhı (AC +2, can ×0,9) savunmayı yükseltse de tahminci canı ağır tartar; Kiriş Savurma (Recharge) sayılmaz.

## 7. Ölçüm (7. madde)

Yöntem: özel kuralı planlı **olmayan** bosslar (bone-keeper, statue-golem, cursed-king, maelstrom-maw, walking-grove, cursed-jailer) +
Gonca-i Bükrek (görev metninde ayrıca istendiği için; tek planlı parçası, ortak can havuzuyla ek, onsuz ölçüldü). `npm run sim:liste`,
100 tohum, eşliksiz (yalnız boss), Normal, `boss-hedef` partisi, en çok 4 süreç. Harita bölgeden: Kemik Bekçisi Orman — Kemik Açıklığı,
Yürüyen Koru Orman, Girdap Ağzı Gemi Enkazı (gemi), diğerleri Çöl. Parti seviyesi CR'den (10 → 8, 12 → 10, 15 → 12, 16 → 13, Gonca 20).
Ayar turu (tek): düğme CR (`data/boss-cr-ayar.json` `kaydir`, DENGE-DEVAM 4 kuralı: ≥%90 → +3), bütün değerler yeni CR'nin eğrisinden.

| Boss | Harita | Parti sv. | CR önce → sonra | Önce (100) | Sonra (100) | Ort. tur | Hedef | Not |
|---|---|---|---|---|---|---|---|---|
| Kemik Bekçisi | Orman — Kemik Açıklığı | 8 | 10 → 13 | 98% | **95%** | 6.0 | 45–65 | kolay; **parti verisi eksik, güvenilmez** (8. seviye yaması yok) |
| Zincirli Heykel | Çöl | 8 | 10 → 13 | 94% | **87%** | 5.1 | 45–65 | kolay; **parti verisi eksik, güvenilmez** |
| Lanetli Kral | Çöl | 10 | 12 → 15 | 100% | **98%** | 4.5 | 45–65 | kolay |
| Girdap Ağzı | Gemi Enkazı | 12 | 15 → 18 → **15** | 100% | (18'de 100%) | 3.9 | 45–65 | kolay; onaylı CR 15'e dönüldü (§9), geçerli ölçüm 'Önce' sütunu |
| Yürüyen Koru | Orman | 12 | 15 → 18 → **15** | 100% | (18'de 100%) | 3.5 | 45–65 | kolay; onaylı CR 15'e dönüldü (§9), geçerli ölçüm 'Önce' sütunu |
| Lanetli Zindancı | Çöl | 13 | 16 → 19 | 100% | **100%** | 3.5 | 45–65 | kolay |
| Gonca-i Bükrek | Çöl | 20 | 27 (sabit) | **16%** | — | 8.6 | 35–50 | zor; onaylı sabit sayılar, ayarlanmadı |

Sonuç: altısı ayar turundan sonra da aralığın üstünde. Önceki boss turlarıyla aynı tablo (DENGE.md DENGE-DUZELT 4): orta seviyede tek
boss, eğri değerleriyle 3–6 turda düşüyor; aralığa girmek ≈+8 CR ister ve bu, yaratıklar arasındaki sırayı bozar. Gonca-i Bükrek'in
sayıları kullanıcı onaylı (AC 24, can 610, +18, DC 25, tur ≈120); 20. seviye parti %16 kazanıyor. İkisi de kullanıcı kararına (§8).

## 8. Kullanıcı kararları

1. **Sekiz yeni yaratığın imzaları (Claude önerisi; ONAYLANDI 2026-12-05, §9):** Göl Atı (toynak + ısırık, yapışkan deri: vurduğunu Grappled, Cold direnç çalışır; kılık D15, dokunanı yakalama, suya sürükleme D9 ve binek tuzağı D13 planlı), Batak Yayını (Lightning bağışık, ısırık + yutma, Çarpma 20 ft CON + tepki yok çalışır; Gizlen avantajı planlı), Sülük Anası (yapışan ısırık, tur başı Kan Emme 4d6 Necrotic çalışır; iyileşme yarısı KANCA-122 `canCal` planlı; Yavruları Sal `swarm-of-insects` ×2), Boğulmuş Tayfa (pala + kanca, kanca erişim 15 ft + 10 ft çekme çalışır; bölük D8 planlı), Gemi Kurdu (Siege Monster, AC +2 / can ×0,9, Kiriş Savurma çalışır; güverte pusu D14 planlı), Girdap Ağzı (Girdap aurası STR çekme, yutan ısırık, dokunaç yakalama, Çapa Savurma, efsanevi çekme + dokunaç: tam çalışır), Yürüyen Koru (bağlı alan zorlu arazi, dal darbesi, kök sarması, kaya, Kuşları Sal: tam çalışır), Boynuzlu Avcı (yay Multiattack 3, Av İşareti, Av Borusu, efsanevi ok + yer değiştirme çalışır; "yalnız ormanlık zeminde Gizlen" planlı: her zeminde bonus eylemle Gizlen).
2. **D sırası:** önerilen sıra (§3) onaylansın mı; D12 (füzyonları biçim havuzuna "Füzyon" etiketiyle almak) ilk iş olabilir.
3. **D14 pusu yaratığı:** Gemi Enkazı'na Gemi Kurdu (CR 12) pusu olarak yazılırsa haritanın düşük seviyeli senaryoları bozulur; seviyeye göre yaratık seçimi (küçük kod) mı, yalnız yüksek seviyeli Serüven düğümünde mi?
4. **Ölçüm dışı kalanlar:** planlı kuralı olan bosslar (D1, D4, D5, D6, D7, Koro'nun üç KANCA-122 kuralı) kuralları gelince ölçülecek.
5. **Boss ölçümü aralık dışı:** altı boss +3 CR'den sonra da %87–100 (kolay); Gonca-i Bükrek %16 (hedef 35–50, zor). Ayar düğmesi daha ileri itilsin mi (≈+8), yoksa bossa eşlik (muhafız) mı eklensin; Gonca'nın onaylı sayıları düşürülsün mü?
6. **8. seviye sim verisi:** hiçbir sim partisinde `levels.8` yok; CR 10 bossları için `boss-hedef` partisine 8. seviye yaması eklensin mi?

## 9. Onay notu (kullanıcı, 2026-12-05)

- **Sekiz yeni yaratık imzaları ve CR'leri onaylandı:** Göl Atı 4, Batak Yayını 10, Sülük Anası 13, Boğulmuş Tayfa 9, Gemi Kurdu 12,
  Girdap Ağzı 15, Yürüyen Koru 15, Boynuzlu Avcı 14. İmzalar §8.1'deki gibi kaldı (`scripts/lib/yeni-imza.mjs` yorumu "onaylı").
  Girdap Ağzı ve Yürüyen Koru'nun ANLATI-VE-MEKANIK 7 ayar turundaki +3'ü (`data/boss-cr-ayar.json`) kaldırıldı: kayıt CR 15, değerler
  CR 15 eğrisinden (AC 19, can 210, +12, DC 19; Girdap Ağzı tur 77, Yürüyen Koru 71). İkisi CR 15'te 12. seviye partiye karşı %100 ölçülmüştü
  (§7 "Önce"); aralığın üstünde kalmaları bilinen durum (§8.5). Diğer altısı zaten onaylı değerde.
- **Füzyon 21–26 ad ve CR önerileri onaylandı** (Fener Yunusu 1/4, Deve Kuşu 1/8, Ayı Köpek 1, Hortumlu Penguen 2, Gergedan Maymun 5,
  Yarasa Panter 1/4; tablo `YENI-CANAVARLAR-TASARIM.md` §5). Veri değişmedi.
- **Lanetli Cellat'ın başı tek:** AC 15, can 40, bulma DC 15. Değerler planlı "Hidden Head" satırına yazıldı (Dungeondex'te görünür);
  mekanik D7 (gizli baş nesnesi, 0 HP'de kalkma) hâlâ planlı, haritada nesne yok.
- **"Yöre türü" atlandı.** Uygulanmadı.
- **Kaşgarlı Mamut** stat'sız NPC kalır (görselleri bağlanmamış); bu görevde kayıt eklenmedi.
- **Lanetli Gladyatör** yalnız düşman: sahne, diyalog ve Serüven düğümü yok (verisi zaten öyle; değişmedi).
- Kural sürümü (122) ve kayıt sürümü (31) değişmedi.

## 10. ANLATI-BIRLESTIR (2026-12-05; kural sürümü 123)

**Birleştirme.** PR #9 birlesik'e zaten birleşmişti (BIRLESTIR-122; kum pususu 122'yi KANCA-122 ve BOSS-ATOLYESI ile paylaşıyordu).
`yaratik-onay` (PR #15) güncel birlesik üzerine çakışmasız rebase edildi; üreticiler aynı veriyi üretti.

**Sürüm.** birlesik: kural 122, kayıt 33. Kum pususu kendi sürümü **123**'te (`src/battle/anlati123Surum.ts`): 122 ve altı Ankheg.
Kayıt sürümü 33 aynı (yeni olay yok). Hızlı regresyon `src/sim/anlati123Regresyon.test.ts`: Çöl/Kale/Mağara/Orman 123 = 122.

**Wild Shape / Polymorph füzyon havuzu (kullanıcı kararı 2026-12-05).** Altısı (`data/fuzyon-bicim.json`; FUZYON-56'dan beri havuzda bütün Beast füzyonlar var, bu tablo yalnız amaç ve beceri eki olan ilk altı içindir;
`src/battle/fuzyonBicim.ts`; 122 ve altı yalnız SRD). Statlar ve düşman kaydı aynen; havuz kopyasına yalnız amaç becerileri
(`Monster.skills`; Wild Shape'te druid'inkinden yüksekse o, Polymorph'ta bütünüyle). Wild Shape CR/uçuş/yüzme kuralı aynen.

| Füzyon | CR | Amaç | Veriye yazılan (beceri) | Zaten çalışan | Wild Shape (Druid) | Planlı (kod ister) |
|---|---|---|---|---|---|---|
| Fener Yunusu (lanternfin) | 1/4 | suda bir şey bulma | Perception +3 | yüzme 35 (yalnız canavarken; biçime geçmiyor, FUZYON-56 denetimi), su soluma, Blindsight 30, karanlık görüş 60 | 2. seviyeden | fener ışığı (Illumination) yalnız biçimde |
| Mamut Ayı (tuskbear) | 4 | güç | Athletics +9 | STR 21, Gore hücumu, tırmanma 30 | yok (CR 4 > 1) | — |
| Gergedan Maymun (hornback-ape) | 5 | güç | Athletics +12 | STR 22, Gore hücumu (+2d8), tırmanma 40 | yok (CR 5 > 1) | — |
| Bukalemun Maymun (chameleape) | 1/4 | gizlilik (gerçek Invisible yok) | Stealth +5 | Spider Climb | 2. seviyeden | renk değiştirme (hareketsizken Gizlen avantajı) |
| Boynuzlu Kılıçdiş (hornfang) | 1 | DEX | Acrobatics +6, Stealth +4 | DEX 14, Running Leap 25 ft, Ram hücumu, tırmanma 30 | 8. seviyeden | — |
| Hortumlu Penguen (trunk-penguin) | 2 | komedi: yüzme + sevimli imza | Performance +1, Athletics +4 | yüzme 20 (yalnız canavarken), Amphibious, Gore hücumu | yok (CR 2 > 1) | Karın Kayması (buzda/suda iki kat hareket) |

- **Füzyon yalnız seçilince:** seçimsiz druid (sim partisi Yara, yapay zekâ) ve kendiliğinden Polymorph seçimi SRD Beast'lerinden;
  sim partilerinin biçimleri ve 123'te imzaları değişmez. Beast olmayan dört füzyon havuz dışı (FUZYON-56).
- **Seçici:** oluşturucu biçim listesinde "Füzyon: <amaç>", savaş menüsünde "Wild Shape: <ad> (Füzyon)".
- **Planlı (tek satır):** Polymorph'un arayüzde biçim seçicisi yok (motor kendiliğinden seçer); füzyon Polymorph'ta yalnız
  komutun `choice` alanıyla. Fener ışığı, renk değiştirme ve Karın Kayması yukarıdaki tabloda.
- Testler `src/battle/fuzyonBicim.test.ts`, `src/battle/desert.test.ts`, `src/sim/anlati123Regresyon.test.ts`.
- **Doğrulama:** typecheck ve build (ana parça 475,98 kB) temiz. src/battle, src/sim, src/data, src/dungeondex, src/journey,
  `as2.test`, `srdIds.test` ve biçim seçici arayüz testleri: 419 dosya, 5011 test; 6 kırmızı. Biri bu işten: `src/data/fuzyon.test.ts`
  "havuza girmez" beklentisi kullanıcı kararıyla güncellendi (veri farkı). Biri test turu sürerken dosya değiştiği için kırmızı
  (`fuzyonBicim.test.ts`; tek başına yeşil). Dördü `origin/birlesik`'te de kırmızı, bu işle ilgisiz: `freeHexHizli` (yüzey dolgusu 0,26),
  `k43multihex` (YZ çok altıgen hedef sırası), `mc6Jeton` (jeton özeti altını), `haleVaryant` (Celestial halesiz sprite sayısı).

## 11. YAKINDA-SIFIR Tur 7 (2026-12-11; kural sürümü 136)

Tek kaynak yine `scripts/lib/yeni-imza.mjs`: `planli` alanı kalktı; her satır `calisanEk` + veri. Yeni alanlar: `ozel` (savaş başı
kurulum ve kancalar, `src/battle/yeniImzaCore.ts` `YeniOzel`), `mek` (katalog gücü `ozel.yeni`), `boluk` (faz 2 sürüm 136 + Multiattack
yarıya), `kismi` (Dungeondex'te kısmi). Savaş başı kurulum `start_battle` komutunda (`src/battle/yeniImza.ts` `yeniImzaStartEvents`,
olay `imza_kurulum`; konumlar kurulumdan sonra belli olduğu için), tur başı/komut sonu/saldırı/büyü kancaları aynı dosyada.
Testler `src/battle/yeniImza.test.ts`.

| Yaratık | Özellik | Karşılık |
|---|---|---|
| Korkuluk, Kemik Yılanı, Göl Atı, Gemi Kurdu, Buz Altı Kapanı | Kılık / False Appearance | gizli başlar (bulma DC = imza DC'si); hareket ya da saldırıda açığa çıkar; günlüğe yazılmaz |
| Yeti, Batak Yayını | Kamuflaj | zemin koşullu Gizlen avantajı (kar/buz; çamur/su) |
| Boynuzlu Avcı | Forest Only | bonus eylemle Gizlen yalnız çalılık/ağaç/ağaç dibinde |
| Lanetli Gladyatör | Bound Weapon, Battering Ram Push | silahı düşürülmez; 20 ft hücumla 10 ft itme |
| Lanetli Yemin Bozan | Hooves on the Fallen | Prone hedefe ek Nd8 ezici |
| Koro-yı Nisyan | Nine Voices, Deaf, Relentless | DC her tur −4…+4; aura duymayana işlemez; Relentless sürüm 136 |
| Gonca-i Bükrek | Coils | 2 bağlı gövde, ortak can havuzu, yalnız Gövde Darbesi |
| Göl Atı | Adhesive Touch, Drag Under, Lure | vuranı yakalar; tur başı en yakın derin suya 10 ft; çekme + Charmed (kısmi) |
| Sülük Anası | Blood Drain | verdiği hasarın yarısı kadar iyileşir |
| Boğulmuş Tayfa, Mora Bölüğü | Company | yarı canda faz 2, Multiattack yarıya |
| Gemi Kurdu | Deck Breaker | geçtiği güverte zorlu arazi |
| Ork Borucu | War Horn | Tough çağırır, Recharge 5 |
| Kaçırıcı | Kidnap | kenarda yakalı masumla çıkar (masum ölü sayılır); yapay zekâ kullanır |
| Buz Altı Kapanı | Under the Ice | gizli başlar, yakın dövüşte yakalar, suya çeker (kısmi) |
| Nazire | Mirror Copy | en iyi AC/saldırı bonusu/silah hasarı (yalnız yüksekse; kısmi) |
| Yâr-ı Kadim | Old Friend | Charm benzeri, hasarla biter (taraf değiştirme yerine; kısmi) |
| Han-ı Yağma, Taht-ı Yağma | Living Inn / Throne | kapılar kilit DC 25, tur başı mobilya DEX 30 ft (kısmi: can yalnız ocakta/tahtta yok) |
| Efsunbağa | Spell Eater | 30 ft içinde büyü: geçici can 5 × seviye + saldırı avantajı |
| Zulmet | Lightless | karanlıkta yalnız Blindsight/Truesight menzilindeki onu hedefler; tur başı 30 ft ışık söner |
| Lanetli Cellat | Hidden Head | uzak köşede saklı baş (AC 15, can 40, DC 15); Cellat yığılınca açığa çıkar, başın turunda yarı canla kalkar |
| Lanetli Kadı | Edict | sıralı ferman (saldırı → büyü → yürüme), çiğneyen bir kez 4d10 psişik |

Denge ölçülmedi (hafif doğrulama modu); ölçüm "Dungeondex öncesi tam test turu"na kalır.

## 12. TEMIZLIK-DND Aşama B (2026-12-11; kural sürümü 137, kayıt sürümü 40)

§11'de kısmi kalan beş imza asıl tasarıma (§3 D-tablosu) yaklaştı; 136 ve altı savaş §11'deki gibi. Kaynak yine
`scripts/lib/yeni-imza.mjs` (`mek` yeni alanları `kalp`, `binekTuzak`, `buzPatlama`, `eskiDost.dc`); mekanik `src/battle/yeniImza.ts`,
taraf değişimi `src/battle/allegiance.ts`, yapay zekâ `src/battle/ai.ts` (`fakeFriendStep`). Testler `src/battle/temizlikB.test.ts`.

| Yaratık | Özellik | 137 karşılığı |
|---|---|---|
| Han-ı Yağma, Taht-ı Yağma | Living Inn / Throne | can yalnız kalpte: yanında ayrı hedef (Hearth / Throne), ortak can havuzu, mekânın gövdesi her hasara bağışık; kalp düşünce mekân yıkılır |
| Nazire | Mirror Copy | rakibin kâğıdından kurtarma, değiştirici, beceri, silahlar ve saldırı sayısı, hız, boyut, büyüler ve yuvaları (kısmi: sınıf özellikleri/kaynakları, bonus eylemler, eşya güçleri yok) |
| Göl Atı | Lure, Drag Under | Charmed olan bitişik yaratık sırtına çıkar ve yapışır (inemez); Drag Under onu derin suya taşır, suda dalar |
| Yâr-ı Kadim | Old Friend | gerçek taraf değişimi (sahibi değişmez), ilk tur dost gibi yürür; pasif Sezgi DC'yi geçerse maske erken düşer, hasarla ya da ikinci turunda ihanet (saldırılar avantajlı) |
| Buz Altı Kapanı | Under the Ice | gizliyken bitişiğine basan DEX kurtarma zarı: kaybeden Prone ve yakalanır |

Denge ölçümü TEMIZLIK-DND Aşama C'de (`harita/belgeler/DENGE.md`).
