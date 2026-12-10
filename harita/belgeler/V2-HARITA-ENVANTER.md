# V2 harita envanteri (Görev V2-HARITA-INCELEME)

Yalnız ölçüm; hiçbir harita, görsel, veri ya da kod değişmedi. Tarih 2026-12-05, dal `birlesik`. Bölüm 6 (v2 görselleri, `v2_*` CSV sütunları) Görev V2-HARITA A, 2026-12-10. Makine okunur tablo: `v2-harita-envanter.csv` (varyant başına bir satır). Hex bağımlılıkları: `V2-HEX-BAGIMLILIK.md`.

Yöntem: `harita/*/*.json` (belgeler ve _ortak hariç) betikle okundu (betik depoya girmedi). Zemin harfi anlamları `src/map/terrain.ts`. Kullanım izi yapısal kaynaklardan: `data/sim-senaryolar.json` (senaryo → harita), `data/seferler.json`, `data/seruven.json` (`scenario`, `sefer`, `gece`), `data/yerlesim.json`, `data/hapishane.json`, `data/bolge-karsilasma.json`, `data/sim-boss.json`, `data/sim-a2.json`, `data/ses.json` `maps`, `data/efekt-baglama.json` `su`; testler `src/**/*.test.ts(x)` içinde kimlik/senaryo adının geçtiği dosya sayısı (kaba; kısa kimliklerde `col`, `orman`, `magara`, `volkan` sayı şişkindir).

## Toplam

| ölçü | değer |
|---|---|
| harita (JSON) | 57 |
| varyant | 92 |
| toplam hex (harita başına bir ızgara) | 14319 |
| toplam hex (varyant başına; aynı ızgara tekrar sayılır) | 21862 |
| varyantta ayrı `tiles` olan | 3 (dag/kis, dungeon/merdiven-yuruyen, dungeon/hazine) |
| gizli harita | 11 |
| `sefer` işaretli | 9 (derinlikler-lav-salonu:derinlikler, derinlikler-magara-karakol:derinlikler, derinlikler-mantar-magarasi:derinlikler, derinlikler-mezar-labirenti:derinlikler, kale-baskini:seferKurallari, volkanik-demirhane:volkan, kanyon-koprusu:volkan, isinlanma-salonu:volkan, lav-tapinagi:volkan) |
| `heights` katmanlı | 9 |
| `ramps` | 0 (hiçbir haritada yok) |
| `floorLink` (kat bağlantılı) | 2 (Maden Ocağı ↔ Mezar Labirenti) |
| `dikey.katlar` (çok katlı bina) | 0 (yalnız test fikstürü `src/map/fixtures/katliBina.ts`) |
| `dikey.odalar`/`tavanBolge` | 2 harita (kale-avlu, kale-baskini) |
| varyantta `dikey` | 34 varyant |
| `groups` (uyuyan grup/devriye) | 5 |
| `goals` | 14 |
| `objects` olan | 27 (+1 varyant nesnesi) |
| görseli eksik varyant | 0 |
| kaynak görseli (`harita/<bolge>/gorsel/`) olmayan varyant | 20 |
| prompt dosyası olan varyant | 71 |

Boyut dağılımı: 21×11: 36 harita, 15×7: 12 harita, 31×17: 9 harita. Görsel çözünürlüğü 15×7 → 1280×715, 21×11 → 1781×1096, 31×17 → 2616×1668 (hex başına ≈ 85 px yatay).

## Bölge özeti

| bölge | harita | varyant | hex | gizli | heights | nesneli | grup/hedef |
|---|---|---|---|---|---|---|---|
| bataklik | 5 | 9 | 1029 | 0 | 0 | 3 | 0 |
| buzul | 4 | 8 | 924 | 0 | 4 | 2 | 0 |
| col | 6 | 11 | 1260 | 2 | 0 | 0 | 0 |
| dag | 5 | 10 | 1029 | 0 | 4 | 4 | 0 |
| deniz | 2 | 4 | 210 | 0 | 0 | 0 | 0 |
| derinlikler | 4 | 4 | 1812 | 0 | 0 | 4 | 4 |
| hapishane | 4 | 4 | 924 | 4 | 0 | 4 | 4 |
| kale | 2 | 2 | 1054 | 2 | 0 | 1 | 1 |
| orman | 7 | 12 | 2379 | 2 | 0 | 4 | 1 |
| sehir | 2 | 3 | 210 | 0 | 0 | 0 | 0 |
| volkan | 5 | 6 | 1325 | 0 | 0 | 4 | 4 |
| yeralti | 3 | 5 | 441 | 1 | 0 | 0 | 0 |
| yerlesim | 8 | 14 | 1722 | 0 | 1 | 1 | 0 |

## Harita tablosu (varyant başına satır)

Sütunlar: **boyut**; **görsel** = `public/maps/...` webp kB ve piksel; **kaynak** = `harita/<bolge>/gorsel/` dosyası; **P** = prompt var; **zemin** = en sık 5 harf (yüzde); **H/I/T/Y/N/G** = hide harf kuralı, ışık (kristal `e` + kural ışıkları), tuzak, yüzey, nesne (gizli), grup; **hedef**; **dikey** = heights / varyant `dikey` anahtarları / tavanFt; **kurallar**; **kapı** = `o`/`O` hex; **başl.** = oyuncu/düşman başlangıç hex sayısı (`colRange` ise "aralık"); **kullanım**; **bozar** = yeniden yapılmazsa ne bozulur; **grup** = §5 sınıfı.

| kimlik | varyant | boyut | gizli/sefer | görsel | kaynak | P | zemin | H/I/T/Y/N/G | hedef | dikey | kurallar | kapı | başl. | kullanım | bozar | grup |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| batak-adalar | gunduz | 21×11 | — | 152 kB 1781x1096 | batak-adalar.jpg | ✓ | w:132(57%) .:51(22%) g:18(8%) a:12(5%) n:12(5%) | 7/0/0/0/2(0)/0 | — | — | deepWater,mudNote,fog,sinkMud,bridgeBreak,leeches | 0 | 10/12 | bolge-karsilasma seruven ses sim-boss sim-senaryo test(6) | bölge karşılaşma üreteci; Serüven düğümü; boss dengesi; sim senaryosu | B |
| batak-adalar | gece | 21×11 | — | 98 kB 1781x1096 | batak-adalar-gece.jpg | ✓ | w:132(57%) .:51(22%) g:18(8%) a:12(5%) n:12(5%) | 7/0/0/0/2(0)/0 | — | — | deepWater,mudNote,night,fog,sinkMud,bridgeBreak,leeches | 0 | 10/12 | bolge-karsilasma seruven ses sim-boss sim-senaryo test(6) | bölge karşılaşma üreteci; Serüven düğümü; boss dengesi; sim senaryosu | B |
| batak-cukur | gunduz | 21×11 | — | 217 kB 1781x1096 | batak-cukur.jpg | ✓ | .:134(58%) t:41(18%) w:35(15%) a:9(4%) k:8(3%) | 7/0/0/0/0(0)/0 | — | — | deepWater,mudNote,fog,pitGas | 0 | 10/12 | efekt-su-hex seruven ses sim-boss sim-senaryo test(5) | su efekti hex listesi; Serüven düğümü; boss dengesi; sim senaryosu | B |
| batak-cukur | gece | 21×11 | — | 147 kB 1781x1096 | batak-cukur-gece.jpg | ✓ | .:134(58%) t:41(18%) w:35(15%) a:9(4%) k:8(3%) | 7/0/0/0/0(0)/0 | — | — | deepWater,mudNote,night,fog,pitGas | 0 | 10/12 | efekt-su-hex seruven ses sim-boss sim-senaryo test(5) | su efekti hex listesi; Serüven düğümü; boss dengesi; sim senaryosu | B |
| batak-kale | gunduz | 21×11 | — | 327 kB 1781x1096 | batak-kale.jpg | ✓ | .:104(45%) g:77(33%) w:22(10%) s:9(4%) a:8(3%) | 7/0/0/0/3(0)/0 | — | harfFt+surUstu+yuzey | deepWater,mudNote,fog,boneRise | 1 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | A |
| batak-kale | gece | 21×11 | — | 222 kB 1781x1096 | batak-kale-gece.jpg | ✓ | .:104(45%) g:77(33%) w:22(10%) s:9(4%) a:8(3%) | 7/0/0/0/3(0)/0 | — | harfFt+surUstu+yuzey | deepWater,mudNote,night,fog,boneRise | 1 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | A |
| batak-kamp | gunduz | 21×11 | — | 249 kB 1781x1096 | batak-kamp.jpg | ✓ | .:150(65%) g:41(18%) w:15(6%) n:15(6%) a:8(3%) | 7/0/0/0/1(0)/0 | — | — | deepWater,mudNote,fog,sinkMud,witchCauldron | 0 | 10/12 | seruven ses sim-senaryo test(7) | Serüven düğümü; sim senaryosu | A |
| batak-kamp | gece | 21×11 | — | 162 kB 1781x1096 | batak-kamp-gece.jpg | ✓ | .:150(65%) g:41(18%) w:15(6%) n:15(6%) a:8(3%) | 7/2/0/0/1(0)/0 | — | — | deepWater,mudNote,night,fog,sinkMud,witchCauldron | 0 | 10/12 | seruven ses sim-senaryo test(7) | Serüven düğümü; sim senaryosu | A |
| bataklik | bataklik | 15×7 | — | 118 kB 1280x715 | YOK |  | b:48(46%) .:22(21%) a:16(15%) g:10(10%) n:5(5%) | 0/0/0/0/0(0)/0 | — | — | bog,mudNote | 0 | 10/9 | ses test(14) | yalnız Game Master seçicisi + test/ses | D |
| buzul-acik | gunduz | 21×11 | — | 165 kB 1781x1096 | buzul-acik.jpg | ✓ | .:174(75%) r:14(6%) u:14(6%) k:13(6%) a:13(6%) | 8/0/0/0/0(0)/0 | — | heights | ice,snowfall,thinIce,coldExposure | 0 | 10/12 | bolge-karsilasma seruven ses sim-senaryo test(9) | bölge karşılaşma üreteci; Serüven düğümü; sim senaryosu | C |
| buzul-acik | gece | 21×11 | — | 117 kB 1781x1096 | buzul-acik-gece.jpg | ✓ | .:174(75%) r:14(6%) u:14(6%) k:13(6%) a:13(6%) | 8/0/0/0/0(0)/0 | — | heights | ice,night,snowfall,thinIce,coldExposure | 0 | 10/12 | bolge-karsilasma seruven ses sim-senaryo test(9) | bölge karşılaşma üreteci; Serüven düğümü; sim senaryosu | C |
| buzul-kamp | gunduz | 21×11 | — | 341 kB 1781x1096 | buzul-kamp.jpg | ✓ | .:71(31%) #:61(26%) a:40(17%) u:34(15%) i:15(6%) | 8/0/0/0/0(0)/0 | — | heights | ice,snowfall,avalanche,coldExposure | 0 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | C |
| buzul-kamp | gece | 21×11 | — | 282 kB 1781x1096 | buzul-kamp-gece.jpg | ✓ | .:71(31%) #:61(26%) a:40(17%) u:34(15%) i:15(6%) | 8/0/0/0/0(0)/0 | — | heights | ice,night,snowfall,avalanche,coldExposure | 0 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | C |
| buzul-kayalik | gunduz | 21×11 | — | 232 kB 1781x1096 | buzul-kayalik.jpg | ✓ | .:109(47%) v:56(24%) u:24(10%) i:24(10%) r:10(4%) | 8/0/0/0/1(0)/0 | — | heights | ice,snowfall,iceSeal,coldExposure,avalanche | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(7) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| buzul-kayalik | gece | 21×11 | — | 189 kB 1781x1096 | buzul-kayalik-gece.jpg | ✓ | .:109(47%) v:56(24%) u:24(10%) i:24(10%) r:10(4%) | 8/0/0/0/1(0)/0 | — | heights | ice,night,snowfall,iceSeal,sandstorm,wind,coldExposure,avalanche | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(7) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| buzul-tapinak | gunduz | 21×11 | — | 134 kB 1781x1096 | buzul-tapinak.jpg | ✓ | .:148(64%) s:38(16%) u:21(9%) #:11(5%) l:6(3%) | 8/0/0/0/10(0)/0 | — | heights/harfFt | ice,brazierLight,frozenFall | 0 | 10/12 | seruven ses sim-senaryo test(8) | Serüven düğümü; sim senaryosu | C |
| buzul-tapinak | gece | 21×11 | — | 106 kB 1781x1096 | buzul-tapinak-gece.jpg | ✓ | .:148(64%) s:38(16%) u:21(9%) #:11(5%) l:6(3%) | 8/0/0/0/10(0)/0 | — | heights/harfFt | ice,night,brazierLight,darkness,frozenFall | 0 | 10/12 | seruven ses sim-senaryo test(8) | Serüven düğümü; sim senaryosu | C |
| col-gemi-enkazi | gunduz | 21×11 | — | 302 kB 1781x1096 | col-gemi-enkazi.jpg | ✓ | .:139(60%) p:41(18%) x:20(9%) k:19(8%) t:5(2%) | 8/0/0/0/0(0)/0 | — | — | heat,rottenDeck | 0 | 10/12 | seruven ses sim-senaryo test(4) | Serüven düğümü; sim senaryosu | B |
| col-gemi-enkazi | gece | 21×11 | — | 224 kB 1781x1096 | col-gemi-enkazi-gece.jpg | ✓ | .:139(60%) p:41(18%) x:20(9%) k:19(8%) t:5(2%) | 8/0/0/0/0(0)/0 | — | — | night,rottenDeck | 0 | 10/12 | seruven ses sim-senaryo test(4) | Serüven düğümü; sim senaryosu | B |
| col-kanyon-nehri | gunduz | 21×11 | — | 140 kB 1781x1096 | col-kanyon-nehri.jpg | ✓ | .:121(52%) #:54(23%) w:22(10%) g:16(7%) a:5(2%) | 8/0/0/0/0(0)/0 | — | — | heat,flashFlood | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(6) | Serüven düğümü; boss dengesi; sim senaryosu | A |
| col-kanyon-nehri | gece | 21×11 | — | 97 kB 1781x1096 | col-kanyon-nehri-gece.jpg | ✓ | .:121(52%) #:54(23%) w:22(10%) g:16(7%) a:5(2%) | 8/0/0/0/0(0)/0 | — | — | night,flashFlood | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(6) | Serüven düğümü; boss dengesi; sim senaryosu | A |
| col | gunduz | 15×7 | gizli | 80 kB 1280x715 | col-klasik.jpg |  | .:59(56%) r:13(12%) k:9(9%) d:8(8%) c:8(8%) | 1/0/0/0/0(0)/0 | — | — | heat | 0 | aralık | ses sim-a2 sim-boss sim-senaryo test(215) | A2 dengesi; boss dengesi; sim senaryosu; regresyon altınları | E |
| col | aksam | 15×7 | gizli | 67 kB 1280x715 | col-klasik-aksam.jpg |  | .:59(56%) r:13(12%) k:9(9%) d:8(8%) c:8(8%) | 1/0/0/0/0(0)/0 | — | — | sandstorm,wind | 0 | aralık | ses sim-a2 sim-boss sim-senaryo test(215) | A2 dengesi; boss dengesi; sim senaryosu; regresyon altınları | E |
| col-sutun-harabesi | gunduz | 21×11 | — | 134 kB 1781x1096 | col-sutun-harabesi.jpg | ✓ | .:177(77%) k:16(7%) t:15(6%) r:12(5%) c:11(5%) | 8/0/0/0/0(0)/0 | — | — | heat,sandstorm,wind | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(4) | Serüven düğümü; boss dengesi; sim senaryosu | A |
| col-sutun-harabesi | gece | 21×11 | — | 98 kB 1781x1096 | col-sutun-harabesi-gece.jpg | ✓ | .:177(77%) k:16(7%) t:15(6%) r:12(5%) c:11(5%) | 8/0/0/0/0(0)/0 | — | — | night | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(4) | Serüven düğümü; boss dengesi; sim senaryosu | A |
| col-vaha | gunduz | 21×11 | — | 146 kB 1781x1096 | col-vaha.jpg | ✓ | .:108(47%) #:32(14%) a:29(13%) n:25(11%) g:17(7%) | 8/0/0/0/0(0)/0 | — | — | heat,wormAmbush | 0 | 10/12 | bolge-karsilasma efekt-su efekt-su-hex seruven ses sim-senaryo test(8) | bölge karşılaşma üreteci; su efekti hex listesi; Serüven düğümü; sim senaryosu; regresyon altınları | A |
| col-vaha | gece | 21×11 | — | 106 kB 1781x1096 | col-vaha-gece.jpg | ✓ | .:108(47%) #:32(14%) a:29(13%) n:25(11%) g:17(7%) | 8/0/0/0/0(0)/0 | — | — | night,wormAmbush | 0 | 10/12 | bolge-karsilasma efekt-su efekt-su-hex seruven ses sim-senaryo test(8) | bölge karşılaşma üreteci; su efekti hex listesi; Serüven düğümü; sim senaryosu; regresyon altınları | A |
| yeralti-nehri | gunduz | 21×11 | gizli | 131 kB 1781x1096 | yeralti-nehri.jpg | ✓ | #:118(51%) .:92(40%) n:21(9%) | 2/0/0/0/0(0)/0 | — | tavan10 | — | 0 | 8/8 | seruven ses sim-senaryo test(5) | Serüven düğümü; sim senaryosu | E |
| dag-karakol | gunduz | 21×11 | — | 384 kB 1781x1096 | dag-karakol.jpg | ✓ | t:102(44%) .:75(32%) z:15(6%) g:12(5%) x:12(5%) | 7/0/0/0/3(0)/0 | — | heights | gateLever,ballista | 1 | 10/12 | bolge-karsilasma seruven ses sim-boss sim-senaryo test(5) | bölge karşılaşma üreteci; Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| dag-karakol | gece | 21×11 | — | 275 kB 1781x1096 | dag-karakol-gece.jpg | ✓ | t:102(44%) .:75(32%) z:15(6%) g:12(5%) x:12(5%) | 7/2/0/0/3(0)/0 | — | heights | night,fog,gateLever,ballista | 1 | 10/12 | bolge-karsilasma seruven ses sim-boss sim-senaryo test(5) | bölge karşılaşma üreteci; Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| dag-kayalik | gunduz | 21×11 | — | 206 kB 1781x1096 | dag-kayalik.jpg | ✓ | .:181(78%) t:27(12%) g:10(4%) r:8(3%) a:4(2%) | 7/0/0/0/2(0)/0 | — | heights | rockRoll | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(5) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| dag-kayalik | gece | 21×11 | — | 148 kB 1781x1096 | dag-kayalik-gece.jpg | ✓ | .:181(78%) t:27(12%) g:10(4%) r:8(3%) a:4(2%) | 7/0/0/0/2(0)/0 | — | heights | night,rockRoll,fog | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(5) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | C |
| dag | yaz | 15×7 | — | 101 kB 1280x715 | YOK |  | .:40(38%) #:37(35%) h:21(20%) r:4(4%) z:3(3%) | 1/0/0/0/0(0)/0 | — | — | climb | 0 | 11/12 | ses test(18) | yalnız Game Master seçicisi + test/ses | D |
| dag | kis | 15×7 | — | 72 kB 1280x715 | YOK |  | #:37(35%) i:26(25%) h:17(16%) .:11(10%) r:4(4%) | 1/0/0/0/0(0)/0 | — | — | climb,ice,cold | 0 | 12/11 | ses test(18) | yalnız Game Master seçicisi + test/ses | D |
| dag-kopru | gunduz | 21×11 | — | 184 kB 1781x1096 | dag-kopru.jpg | ✓ | .:131(57%) u:81(35%) a:12(5%) p:7(3%) | 7/0/0/0/1(0)/0 | — | heights | bridgeBreak,bridgeGust | 0 | 10/12 | seruven ses sim-senaryo test(5) | Serüven düğümü; sim senaryosu | C |
| dag-kopru | gece | 21×11 | — | 126 kB 1781x1096 | dag-kopru-gece.jpg | ✓ | .:131(57%) u:81(35%) a:12(5%) p:7(3%) | 7/0/0/0/1(0)/0 | — | heights | night,bridgeBreak,bridgeGust,fog | 0 | 10/12 | seruven ses sim-senaryo test(5) | Serüven düğümü; sim senaryosu | C |
| dag-nobetci | gunduz | 21×11 | — | 171 kB 1781x1096 | dag-nobetci.jpg | ✓ | .:133(58%) #:37(16%) a:25(11%) v:20(9%) m:7(3%) | 7/0/0/0/2(1)/0 | — | heights | sentinelPuzzle,sentinelNiche | 0 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | C |
| dag-nobetci | gece | 21×11 | — | 128 kB 1781x1096 | dag-nobetci-gece.jpg | ✓ | .:133(58%) #:37(16%) a:25(11%) v:20(9%) m:7(3%) | 7/1/0/0/2(1)/0 | — | heights | night,sentinelPuzzle,sentinelGaze,sentinelNiche | 0 | 10/12 | seruven ses sim-senaryo test(6) | Serüven düğümü; sim senaryosu | C |
| ada | gunes | 15×7 | — | 108 kB 1280x715 | YOK |  | w:29(28%) n:26(25%) .:24(23%) a:13(12%) r:13(12%) | 2/0/0/0/0(0)/0 | — | — | deepWater | 0 | 8/11 | efekt-su ses test(14) | yalnız Game Master seçicisi + test/ses | D |
| ada | firtina | 15×7 | — | 84 kB 1280x715 | YOK |  | w:29(28%) n:26(25%) .:24(23%) a:13(12%) r:13(12%) | 2/0/0/0/0(0)/0 | — | — | deepWater,storm | 0 | 8/11 | efekt-su ses test(14) | yalnız Game Master seçicisi + test/ses | D |
| gemi | gunes | 15×7 | — | 126 kB 1280x715 | YOK |  | p:37(35%) x:27(26%) w:19(18%) h:19(18%) m:2(2%) | 2/0/0/0/0(0)/0 | — | — | climb,deepWater | 1 | 17/15 | efekt-su ses test(8) | yalnız Game Master seçicisi + test/ses | D |
| gemi | firtina | 15×7 | — | 99 kB 1280x715 | YOK |  | p:37(35%) x:27(26%) w:19(18%) h:19(18%) m:2(2%) | 2/0/0/0/0(0)/0 | — | — | climb,deepWater,storm,swell | 1 | 17/15 | efekt-su ses test(8) | yalnız Game Master seçicisi + test/ses | D |
| derinlikler-lav-salonu | varsayilan | 21×11 | derinlikler | 223 kB 1781x1096 | derinlikler-lav-salonu.jpg | ✓ | .:121(52%) s:52(23%) ~:24(10%) p:18(8%) r:6(3%) | 4/0/1/0/4(0)/0 | 3 | tavan30 | trap,lavaEdge | 2 | 9/12 | sefer:derinlikler seruven ses sim-senaryo test(5) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu | B |
| derinlikler-magara-karakol | varsayilan | 31×17 | derinlikler | 222 kB 2616x1668 | derinlikler-magara-karakol.jpg | ✓ | p:165(31%) .:157(30%) s:126(24%) #:36(7%) x:11(2%) | 4/0/3/0/7(0)/0 | 2 | tavan20 | trap,darkness,floorLink | 0 | 12/16 | sefer:derinlikler seruven ses sim-senaryo test(7) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; regresyon altınları | C |
| derinlikler-mantar-magarasi | varsayilan | 31×17 | derinlikler | 309 kB 2616x1668 | derinlikler-mantar-magarasi.jpg | ✓ | .:213(40%) s:162(31%) #:116(22%) e:17(3%) u:6(1%) | 4/17/0/4/1(0)/0 | 5 | tavan30 | trap,darkness | 0 | 9/14 | sefer:derinlikler seruven ses sim-boss sim-senaryo test(4) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; boss dengesi; sim senaryosu | B |
| derinlikler-mezar-labirenti | varsayilan | 31×17 | derinlikler | 223 kB 2616x1668 | derinlikler-mezar-labirenti.jpg | ✓ | .:358(68%) s:147(28%) #:10(2%) x:5(1%) o:4(1%) | 4/0/3/4/6(0)/0 | 4 | tavan15 | trap,darkness,floorLink | 4 | 12/14 | sefer:derinlikler seruven ses sim-senaryo test(4) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu | C |
| hapishane-dis-halka | los | 21×11 | gizli | 164 kB 1781x1096 | hapishane-dis-halka.jpg | ✓ | s:120(52%) C:53(23%) .:34(15%) x:8(3%) m:8(3%) | 3/8/0/0/2(0)/1 | 1 | harfFt | pitFall,darkness | 0 | 10/6 | seruven ses sim-senaryo test(9) | Serüven düğümü; sim senaryosu; regresyon altınları | E |
| hapishane-hucre-platformu | los | 21×11 | gizli | 120 kB 1781x1096 | hapishane-hucre-platformu.jpg | ✓ | u:110(48%) .:56(24%) s:43(19%) x:19(8%) m:2(1%) | 3/7/0/0/6(0)/1 | 2 | tavan20 | darkness | 0 | 11/6 | seruven ses sim-senaryo test(4) | Serüven düğümü; sim senaryosu | E |
| hapishane-iskele | los | 21×11 | gizli | 137 kB 1781x1096 | hapishane-iskele.jpg | ✓ | w:77(33%) s:61(26%) .:53(23%) u:22(10%) p:8(3%) | 3/4/0/0/2(0)/1 | 2 | harfFt | darkness | 0 | 10/6 | seruven ses sim-senaryo test(4) | Serüven düğümü; sim senaryosu | E |
| hapishane-mudur-kulesi | los | 21×11 | gizli | 111 kB 1781x1096 | hapishane-mudur-kulesi.jpg | ✓ | .:120(52%) s:78(34%) x:21(9%) m:12(5%) | 3/5/0/0/2(0)/1 | 4 | tavan15 | darkness | 0 | 10/8 | seruven ses sim-boss sim-senaryo test(4) | Serüven düğümü; boss dengesi; sim senaryosu | E |
| kale-avlu | gunduz | 31×17 | gizli | 73 kB 2616x1668 | YOK | ✓ | .:344(65%) s:99(19%) p:34(6%) n:14(3%) g:11(2%) | 3/0/0/0/0(0)/0 | — | harfFt+odalar+surUstu+tavanBolge+yuzey | gate,climb,moat,crenel | 6 | aralık | ses sim-a2 sim-senaryo test(60) | A2 dengesi; sim senaryosu; regresyon altınları | E |
| kale-baskini | gunduz | 31×17 | gizli seferKurallari | 78 kB 2616x1668 | YOK | ✓ | .:322(61%) s:99(19%) p:35(7%) n:20(4%) g:18(3%) | 5/0/0/0/9(0)/3 | 1 | harfFt+odalar+surUstu+tavanBolge+yuzey | climb,moat,crenel | 6 | 31/10 | ses sim-senaryo test(12) | sim senaryosu; regresyon altınları | E |
| orman-yolu | gunduz | 31×17 | gizli | 95 kB 2616x1668 | YOK | ✓ | .:261(50%) a:94(18%) g:75(14%) p:61(12%) n:25(5%) | 4/0/0/0/0(0)/0 | — | — | stealth | 0 | aralık | ses sim-senaryo test(6) | sim senaryosu | E |
| orman-heykel-golu | gunduz | 31×17 | — | 210 kB 2616x1668 | orman-heykel-golu.jpg | ✓ | .:260(49%) w:111(21%) s:84(16%) n:38(7%) a:22(4%) | 5/0/0/0/2(2)/0 | — | harfFt+surUstu | stealth,deepWater,waterfall | 0 | 10/14 | efekt-su efekt-su-hex seruven ses sim-senaryo test(11) | su efekti hex listesi; Serüven düğümü; sim senaryosu | A |
| orman-heykel-golu | gece | 31×17 | — | 144 kB 2616x1668 | orman-heykel-golu-gece.jpg | ✓ | .:260(49%) w:111(21%) s:84(16%) n:38(7%) a:22(4%) | 5/2/0/0/2(2)/0 | — | harfFt+surUstu | stealth,deepWater,waterfall,night | 0 | 10/14 | efekt-su efekt-su-hex seruven ses sim-senaryo test(11) | su efekti hex listesi; Serüven düğümü; sim senaryosu | A |
| orman-heykel-magarasi | karanlik | 21×11 | gizli | 139 kB 1781x1096 | orman-heykel-magarasi.jpg | ✓ | .:105(45%) #:89(39%) c:17(7%) n:10(4%) e:6(3%) | 3/6/0/0/0(0)/0 | — | tavan20 | darkness | 0 | 10/12 | seruven ses sim-senaryo test(4) | Serüven düğümü; sim senaryosu | E |
| orman-kemik-acikligi | gunduz | 21×11 | — | 158 kB 1781x1096 | orman-kemik-acikligi.jpg | ✓ | .:174(75%) a:37(16%) g:11(5%) k:4(2%) r:3(1%) | 5/0/0/0/3(0)/0 | — | harfFt+surUstu | stealth,boneRise | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(5) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | A |
| orman-kemik-acikligi | gece | 21×11 | — | 101 kB 1781x1096 | orman-kemik-acikligi-gece.jpg | ✓ | .:174(75%) a:37(16%) g:11(5%) k:4(2%) r:3(1%) | 5/1/0/0/3(0)/0 | — | harfFt+surUstu | stealth,boneRise,night | 0 | 10/12 | seruven ses sim-boss sim-senaryo test(5) | Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | A |
| orman-oduncu-kampi | gunduz | 31×17 | — | 337 kB 2616x1668 | orman-oduncu-kampi.jpg | ✓ | .:290(55%) w:87(17%) a:58(11%) s:30(6%) u:20(4%) | 5/0/0/0/5(0)/0 | 4 | harfFt+surUstu | stealth,deepWater,treeFell,bridgeBreak,riverBlocked | 0 | 10/14 | efekt-su-hex seruven ses sim-senaryo test(6) | su efekti hex listesi; Serüven düğümü; sim senaryosu | B |
| orman-oduncu-kampi | gece | 31×17 | — | 216 kB 2616x1668 | orman-oduncu-kampi-gece.jpg | ✓ | .:290(55%) w:87(17%) a:58(11%) s:30(6%) u:20(4%) | 5/4/0/0/5(0)/0 | 4 | harfFt+surUstu | stealth,deepWater,treeFell,bridgeBreak,riverBlocked,night | 0 | 10/14 | efekt-su-hex seruven ses sim-senaryo test(6) | su efekti hex listesi; Serüven düğümü; sim senaryosu | B |
| orman-ork-kampi | gunduz | 21×11 | — | 154 kB 1781x1096 | orman-ork-kampi.jpg | ✓ | .:144(62%) a:36(16%) s:29(13%) t:11(5%) m:5(2%) | 5/0/0/0/5(0)/0 | — | harfFt+surUstu | stealth,hornAlarm,hornReinforce,tentFire,wind | 0 | 10/15 | seruven ses sim-senaryo test(14) | Serüven düğümü; sim senaryosu; regresyon altınları | B |
| orman-ork-kampi | gece | 21×11 | — | 109 kB 1781x1096 | orman-ork-kampi-gece.jpg | ✓ | .:144(62%) a:36(16%) s:29(13%) t:11(5%) m:5(2%) | 5/5/0/0/5(0)/0 | — | harfFt+surUstu | stealth,hornAlarm,hornReinforce,tentFire,wind,night | 0 | 10/15 | seruven ses sim-senaryo test(14) | Serüven düğümü; sim senaryosu; regresyon altınları | B |
| orman | orman | 15×7 | — | 102 kB 1280x715 | orman-yol.webp |  | .:67(64%) a:24(23%) g:7(7%) n:3(3%) r:3(3%) | 1/0/4/0/0(0)/0 | — | — | stealth,vineTrap,logCover | 0 | 14/15 | bolge-karsilasma seruven ses sim-a2 sim-senaryo test(69) | bölge karşılaşma üreteci; Serüven düğümü; A2 dengesi; sim senaryosu; regresyon altınları | B |
| orman | gece | 15×7 | — | 72 kB 1280x715 | orman-yol-gece.webp |  | .:67(64%) a:24(23%) g:7(7%) n:3(3%) r:3(3%) | 1/2/4/0/0(0)/0 | — | — | stealth,vineTrap,logCover,night | 0 | 14/15 | bolge-karsilasma seruven ses sim-a2 sim-senaryo test(69) | bölge karşılaşma üreteci; Serüven düğümü; A2 dengesi; sim senaryosu; regresyon altınları | B |
| sehir-meydani | gun | 15×7 | — | 231 kB 1280x715 | YOK |  | p:45(43%) s:31(30%) x:10(10%) .:8(8%) h:6(6%) | 3/0/0/0/0(0)/0 | — | harfFt | climb,objective | 0 | 9/10 | hapishane ses sim-senaryo test(6) yerlesim | Hapishane zinciri; sim senaryosu; yerleşim hub (kapı/giriş hex) | B |
| sehir-meydani | gece | 15×7 | — | 132 kB 1280x715 | YOK |  | p:45(43%) s:31(30%) x:10(10%) .:8(8%) h:6(6%) | 3/6/0/0/0(0)/0 | — | harfFt | climb,objective,darkness,night | 0 | 9/10 | hapishane ses sim-senaryo test(6) yerlesim | Hapishane zinciri; sim senaryosu; yerleşim hub (kapı/giriş hex) | B |
| taverna | ic-mekan | 15×7 | — | 109 kB 1280x715 | YOK |  | .:44(42%) #:27(26%) x:24(23%) h:4(4%) m:4(4%) | 2/0/0/0/0(0)/0 | — | tavan12 | climb,objective | 1 | 11/9 | ses sim-senaryo test(14) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| volkan | normal | 15×7 | — | 112 kB 1280x715 | YOK |  | ~:57(54%) .:46(44%) H:2(2%) | 0/0/0/0/0(0)/0 | — | — | lavaEdge,eruption,lavaRise,lavJump | 0 | 10/10 | sefer:volkan seruven ses sim-boss sim-senaryo test(46) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | A |
| volkan | uyuyan-ejderha | 15×7 | — | 112 kB 1280x715 | YOK |  | ~:57(54%) .:46(44%) H:2(2%) | 0/0/0/0/0(0)/0 | — | — | lavaEdge,eruption,lavaRise,lavJump,sleepingDragon,lairEruption | 0 | 10/10 | sefer:volkan seruven ses sim-boss sim-senaryo test(46) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; boss dengesi; sim senaryosu; regresyon altınları | A |
| volkanik-demirhane | varsayilan | 31×17 | volkan | 248 kB 2616x1668 | volkan-demirhane.jpg | ✓ | .:214(41%) ~:160(30%) p:59(11%) h:24(5%) l:20(4%) | 4/1/0/2/8(0)/0 | 1 | harfFt | lavaEdge,climb | 4 | 24/14 | sefer:volkan seruven ses sim-senaryo test(4) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; regresyon altınları | B |
| kanyon-koprusu | varsayilan | 21×11 | volkan | 147 kB 1781x1096 | volkan-kopru.jpg | ✓ | ~:87(38%) .:85(37%) p:30(13%) v:12(5%) s:8(3%) | 4/0/0/0/3(0)/0 | 6 | harfFt | lavaEdge,climb | 0 | 20/16 | sefer:volkan seruven ses sim-senaryo test(4) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; regresyon altınları | B |
| isinlanma-salonu | varsayilan | 21×11 | volkan | 171 kB 1781x1096 | volkan-portal-salonu.jpg | ✓ | .:121(52%) ~:52(23%) p:24(10%) l:15(6%) m:12(5%) | 4/0/0/0/4(0)/0 | 3 | harfFt | lavaEdge,climb | 1 | 13/20 | bolge-karsilasma sefer:volkan seruven ses sim-senaryo test(3) | bölge karşılaşma üreteci; sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu | B |
| lav-tapinagi | varsayilan | 21×11 | volkan | 179 kB 1781x1096 | volkan-tapinak.jpg | ✓ | .:113(49%) h:47(20%) ~:27(12%) p:22(10%) l:13(6%) | 4/0/0/0/2(0)/0 | 1 | harfFt | lavaEdge,climb | 1 | 11/14 | sefer:volkan seruven ses sim-senaryo test(3) | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu | B |
| magara-genis | magara | 21×11 | gizli | 26 kB 1781x1096 | YOK | ✓ | .:120(52%) s:101(44%) r:3(1%) v:3(1%) n:2(1%) | 2/2/0/0/0(0)/0 | — | tavan20 | — | 0 | aralık | ses sim-senaryo test(4) | sim senaryosu | E |
| magara | magara | 15×7 | — | 91 kB 1280x715 | YOK |  | #:46(44%) .:40(38%) v:8(8%) e:5(5%) n:4(4%) | 2/9/0/0/0(0)/0 | — | tavan20 | darkness | 0 | 8/8 | ses sim-a2 sim-senaryo test(61) | A2 dengesi; sim senaryosu; regresyon altınları | A |
| dungeon | mesale | 15×7 | — | 69 kB 1280x715 | YOK |  | #:52(50%) .:37(35%) o:5(5%) m:4(4%) k:3(3%) | 2/0/2/0/0(0)/0 | — | tavan15 | trap,darkness | 5 | 13/14 | sefer:derinlikler seruven ses sim-senaryo test(21) yerlesim | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| dungeon | merdiven-yuruyen | 15×7 | — | 62 kB 1280x715 | YOK |  | #:36(34%) y:19(18%) .:14(13%) l:14(13%) u:9(9%) | 2/0/0/0/1(0)/0 | — | tavan15 | highGround,stairwellFall,stairShove,conveyor | 2 | 14/9 | sefer:derinlikler seruven ses sim-senaryo test(21) yerlesim | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| dungeon | hazine | 15×7 | — | 103 kB 1280x715 | YOK |  | .:41(39%) #:33(31%) x:11(10%) m:8(8%) k:6(6%) | 2/0/3/0/0(0)/0 | — | tavan15 | trap,hiddenTrap,loot | 2 | 12/12 | sefer:derinlikler seruven ses sim-senaryo test(21) yerlesim | sefer zinciri (giris/cikis/hedef hex); Serüven düğümü; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| beyaz-sehir-dis-kapi | gunduz | 21×11 | — | 219 kB 1781x1096 | beyaz-sehir-dis-kapi.jpg | ✓ | .:91(39%) s:72(31%) t:30(13%) x:27(12%) a:5(2%) | 6/0/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | — | 2 | 12/10 | ses sim-senaryo test(4) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| beyaz-sehir-dis-kapi | gece | 21×11 | — | 157 kB 1781x1096 | beyaz-sehir-dis-kapi-gece.jpg | ✓ | .:91(39%) s:72(31%) t:30(13%) x:27(12%) a:5(2%) | 6/4/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | night | 2 | 12/10 | ses sim-senaryo test(4) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| beyaz-sehir-saray-avlusu | gunduz | 21×11 | — | 215 kB 1781x1096 | beyaz-sehir-saray-avlusu.jpg | ✓ | .:123(53%) s:37(16%) g:21(9%) m:18(8%) a:14(6%) | 6/0/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | — | 1 | 12/15 | hapishane ses sim-boss sim-senaryo test(5) yerlesim | Hapishane zinciri; boss dengesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | B |
| beyaz-sehir-saray-avlusu | gece | 21×11 | — | 165 kB 1781x1096 | beyaz-sehir-saray-avlusu-gece.jpg | ✓ | .:123(53%) s:37(16%) g:21(9%) m:18(8%) a:14(6%) | 6/6/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | night | 1 | 12/15 | hapishane ses sim-boss sim-senaryo test(5) yerlesim | Hapishane zinciri; boss dengesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | B |
| kale-ic-avlu | gunduz | 21×11 | — | 194 kB 1781x1096 | kale-avlu.jpg | ✓ | s:121(52%) .:60(26%) x:31(13%) w:14(6%) p:2(1%) | 6/0/0/0/1(0)/0 | — | harfFt+surUstu+yuzey | — | 2 | 8/11 | efekt-su ses sim-senaryo test(11) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex); regresyon altınları | A |
| kale-ic-avlu | gece | 21×11 | — | 135 kB 1781x1096 | kale-avlu-gece.jpg | ✓ | s:121(52%) .:60(26%) x:31(13%) w:14(6%) p:2(1%) | 6/4/0/0/1(0)/0 | — | harfFt+surUstu+yuzey | night | 2 | 8/11 | efekt-su ses sim-senaryo test(11) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex); regresyon altınları | A |
| kale-onu | gunduz | 21×11 | — | 147 kB 1781x1096 | kale-onu.jpg | ✓ | .:110(48%) s:55(24%) w:33(14%) k:12(5%) x:10(4%) | 6/0/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | — | 2 | 10/10 | bolge-karsilasma efekt-su efekt-su-hex ses sim-senaryo test(17) yerlesim | bölge karşılaşma üreteci; su efekti hex listesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| kale-onu | gece | 21×11 | — | 100 kB 1781x1096 | kale-onu-gece.jpg | ✓ | .:110(48%) s:55(24%) w:33(14%) k:12(5%) x:10(4%) | 6/4/0/0/0(0)/0 | — | harfFt+surUstu+yuzey | night | 2 | 10/10 | bolge-karsilasma efekt-su efekt-su-hex ses sim-senaryo test(17) yerlesim | bölge karşılaşma üreteci; su efekti hex listesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| kale-taht-salonu | ic-mekan | 15×7 | — | 123 kB 1280x715 | kale-taht-salonu.jpg |  | .:48(46%) s:30(29%) x:12(11%) l:7(7%) m:7(7%) | 6/0/0/0/0(0)/0 | — | heights/tavan30 | — | 1 | 8/9 | ses sim-boss sim-senaryo test(5) yerlesim | boss dengesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | C |
| kasaba-demirci-tapinak | gunduz | 21×11 | — | 193 kB 1781x1096 | kasaba-demirci-tapinak.jpg | ✓ | .:112(48%) s:61(26%) x:27(12%) a:16(7%) g:11(5%) | 6/0/0/0/0(0)/0 | — | harfFt+surUstu | — | 0 | 6/6 | ses sim-boss sim-senaryo test(4) yerlesim | boss dengesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| kasaba-demirci-tapinak | gece | 21×11 | — | 125 kB 1781x1096 | kasaba-demirci-tapinak-gece.jpg | ✓ | .:112(48%) s:61(26%) x:27(12%) a:16(7%) g:11(5%) | 6/4/0/0/0(0)/0 | — | harfFt+surUstu | night | 0 | 6/6 | ses sim-boss sim-senaryo test(4) yerlesim | boss dengesi; sim senaryosu; yerleşim hub (kapı/giriş hex) | A |
| kasaba-han | gunduz | 21×11 | — | 201 kB 1781x1096 | kasaba-han.jpg | ✓ | .:104(45%) s:74(32%) x:22(10%) a:14(6%) g:9(4%) | 6/0/0/0/0(0)/0 | — | harfFt+surUstu | — | 1 | 8/12 | ses sim-senaryo test(10) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex); regresyon altınları | A |
| kasaba-han | gece | 21×11 | — | 128 kB 1781x1096 | kasaba-han-gece.jpg | ✓ | .:104(45%) s:74(32%) x:22(10%) a:14(6%) g:9(4%) | 6/5/0/0/0(0)/0 | — | harfFt+surUstu | night | 1 | 8/12 | ses sim-senaryo test(10) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex); regresyon altınları | A |
| kasaba-lagim | karanlik | 21×11 | — | 127 kB 1781x1096 | kasaba-lagim.jpg | ✓ | .:135(58%) w:47(20%) s:32(14%) x:10(4%) p:7(3%) | 6/2/0/0/0(0)/0 | — | tavan10 | darkness | 0 | 6/6 | ses sim-senaryo test(8) yerlesim | sim senaryosu; yerleşim hub (kapı/giriş hex) | A |

Notlar:

- Görselin dosya adı `gorsel` alanı ve varyantın `image` alanıdır; 92 varyantın hepsinin webp görseli var.
- Kaynak görseli olmayan varyantlar: ada/firtina, ada/gunes, bataklik/bataklik, dag/kis, dag/yaz, dungeon/hazine, dungeon/merdiven-yuruyen, dungeon/mesale, gemi/firtina, gemi/gunes, kale-avlu/gunduz, kale-baskini/gunduz, magara-genis/magara, magara/magara, orman-yolu/gunduz, sehir-meydani/gece, sehir-meydani/gun, taverna/ic-mekan, volkan/normal, volkan/uyuyan-ejderha. Bunların webp'i ya yer tutucu (zemin harflerinden, Görev H1) ya da eski üretimdir; v2'de kaynak görsel sıfırdan gerekir.
- Prompt dosyası olmayan varyantlar (hepsi klasik 15×7 ya da ilk elle üretilenler): ada/firtina, ada/gunes, bataklik/bataklik, col/aksam, col/gunduz, dag/kis, dag/yaz, dungeon/hazine, dungeon/merdiven-yuruyen, dungeon/mesale, gemi/firtina, gemi/gunes, kale-taht-salonu/ic-mekan, magara/magara, orman/gece, orman/orman, sehir-meydani/gece, sehir-meydani/gun, taverna/ic-mekan, volkan/normal, volkan/uyuyan-ejderha.
- Kullanım `test(N)` yaklaşık: kimliği ya da senaryosu geçen test dosyası sayısı. `ses` ve `efekt-su` kimlikle eşlenir, ızgaraya bağlı değildir; `efekt-su-hex` ise `data/efekt-baglama.json` `su.ekle/haric` altında hex koordinatı listesidir (ızgaraya bağlı).
- Sunak / Kara Malek haritası: depoda yok (planlı; yalnız `docs/gorevler/SERUVEN-KILIT.md` ve boss eşya belgelerinde ad geçiyor). Envantere giremedi.
- Kaldırılmış kimlikler `src/map/maps.ts` `MAP_ALIASES`: `kale`, `ortamlar-diyari` → `kale-avlu`; `volkan-adalar` → `volkan`; `VARIANT_ALIASES` `dungeon/merdiven` → `merdiven-yuruyen`. Eski kayıtlar bu kimliklerle açılır; v2 kimlik değiştirirse bu tablo genişler.

## Hiçbir Serüven/sefer/yerleşim/sim akışında kullanılmayan haritalar

Hiçbir harita "hiçbir yerde" kullanılmıyor değil: gizli olmayan her harita Game Master seçicisinde görünür, hepsinin `data/ses.json` eşlemesi ve en az bir testi var. Oyun akışına (Serüven, sefer, yerleşim, Hapishane, sim senaryosu, bölge karşılaşması) **hiç** bağlı olmayanlar:

- `bataklik` (harita/bataklik/bataklik-klasik.json, 15×7, varyantlar bataklik; kullanım: ses test(14))
- `dag` (harita/dag/dag-klasik.json, 15×7, varyantlar yaz, kis; kullanım: ses test(18))
- `ada` (harita/deniz/deniz-ada.json, 15×7, varyantlar gunes, firtina; kullanım: efekt-su ses test(14))
- `gemi` (harita/deniz/deniz-gemi.json, 15×7, varyantlar gunes, firtina; kullanım: efekt-su ses test(8))

Gizli olup yalnız sim/regresyonda kullanılan (Serüven/sefer/yerleşimde yok): `col`, `kale-avlu`, `kale-baskini`, `orman-yolu`, `magara-genis`. `kale-avlu` 25+ regresyon testinin `kale` senaryosudur (bkz. V2-HEX-BAGIMLILIK §d).

## 4. Sınıflandırma etkisi (ölçüm; karar değil)

Sayım benzersiz zemin ızgarası başına (60 ızgara: 57 harita + ayrı `tiles` taşıyan 3 varyant: dag/kis, dungeon/merdiven-yuruyen, dungeon/hazine). Tanımlar:

- **ayak izi hex'ten küçük**: zemin harfi `c` sütun, `m` direk/çeşme, `v` sarkıt, `a` ağaç, `k` yıkık sütun, `x` varil/sandık, `e` kristal; nesne türleri brazier, powderKeg, chest, oilBarrel, table, cauldron, lever, plaque, bucket, key, chain, cudgel, statueEye, benchLeg, tree, ballista. `data/dikey.json` `harfFt`: s/O 20 ft, a 30, c 15, m/v/e 10, r/k/x/d/g 5 ft.
- **ince duvar**: `s` hex'inin `s` komşusu ≤ 2 (çizgi biçimli); kapı `o`/`O` hex ve kapı/kapı-kanat/çatlak duvar/köprü nesneleri ayrıca.
- **açık zemin yüzdesi**: yürünebilir harfler (`.pdtqngiwbhzlyY`) / oyun alanı (`#` hariç).
- **sınır hex**: yürünebilir ↔ engel/ölümcül sınırına komşu hex (her iki taraf). v2'de bu hex'lerin her biri birden çok küçük hex'e bölünecek; %20 zemin ve %10 sütun eşiği yalnız bu hex'lerde belirsizlik üretir.

| ölçü | ızgara |
|---|---|
| küçük ayak izli engel içeren | 56 / 60 |
| ince duvar, kapı ya da kapı nesnesi içeren | 38 / 60 |
| açık zemin ≥ %80 | 19 |
| açık zemin %60–80 | 24 |
| açık zemin < %60 | 17 |

En çok belirsiz sınır hex'i üretecek ilk 10 ızgara (puan = sınır hex + küçük engel harfi + küçük nesne; mutlak sayı, büyük haritalar öne çıkar):

| sıra | kimlik | boyut | sınır hex (oyun alanının %) | küçük engel hex | küçük nesne | ince duvar hex | kapı hex | açık zemin % |
|---|---|---|---|---|---|---|---|---|
| 1 | derinlikler-mezar-labirenti | 31×17 | 394 (%76.2) | 5 | 5 | 102 | 4 | 69.2 |
| 2 | orman-yolu | 31×17 | 297 (%56.4) | 98 | 0 | 0 | 0 | 81.0 |
| 3 | derinlikler-magara-karakol | 31×17 | 368 (%74.9) | 21 | 5 | 94 | 0 | 68.0 |
| 4 | derinlikler-mantar-magarasi | 31×17 | 356 (%86.6) | 19 | 1 | 92 | 0 | 54.5 |
| 5 | kale-baskini | 31×17 | 334 (%63.4) | 15 | 7 | 84 | 6 | 76.5 |
| 6 | orman-oduncu-kampi | 31×17 | 288 (%54.6) | 58 | 2 | 23 | 0 | 78.2 |
| 7 | kale-avlu | 31×17 | 282 (%53.5) | 7 | 0 | 86 | 6 | 78.0 |
| 8 | dag-nobetci | 21×11 | 155 (%79.9) | 54 | 2 | 0 | 0 | 70.6 |
| 9 | buzul-kayalik | 21×11 | 138 (%59.7) | 63 | 0 | 0 | 0 | 58.0 |
| 10 | volkanik-demirhane | 31×17 | 174 (%33.8) | 11 | 8 | 4 | 4 | 65.2 |

Orana göre (sınır hex / oyun alanı) ilk 10: derinlikler-mantar-magarasi %86.6, magara %83.1, volkan %80.0, kale-taht-salonu %80.0, dag-nobetci %79.9, derinlikler-mezar-labirenti %76.2, orman %76.2, derinlikler-magara-karakol %74.9, buzul-tapinak %70.5, derinlikler-lav-salonu %69.7.

Küçük engel yoğunluğuna göre (oyun alanının %) ilk 10: taverna %35.9, dungeon %34.7, dag-nobetci %27.8, gemi %27.6, buzul-kayalik %27.3, buzul-kamp %24.7, orman %22.9, magara %22.0, kasaba-demirci-tapinak %20.3, orman-ork-kampi %19.9.

## 5. Yeniden üretim iş kapsamı

Gruplar envanterden (öncelik D > E > C > B > A; bir harita tek gruba yazılır, ek etiketler parantezde):

- **A** yalnız yeni görsel + yeni ızgara: nesne < 4, grup/hedef yok, kural hex < 6, kural sayısı < 8, heights/kat/oda yok.
- **B** nesne/kural/grup yoğun: nesne ≥ 4 ya da `groups` ya da `goals` ya da kurallarda ≥ 6 hex koordinatı ya da ≥ 8 kural.
- **C** çok katlı ya da dikey/yükseklik katmanlı: `heights`, `floorLink`, `dikey.odalar`/`tavanBolge`/`katlar` (yalnız `harfFt`/`surUstu`/`tavanFt` C saymaz; bunlar harf tablosu ezmesi, koordinatsız).
- **D** oyun akışında kullanılmayan (gizli değil, yalnız GM seçici + test + ses).
- **E** gizli (`gizli: true`; Serüven/kayıtlı savaş/sim açar).

| grup | harita | varyant | hex (harita başına) | haritalar |
|---|---|---|---|---|
| A | 17 | 32 | 3719 | batak-kale, batak-kamp, col-kanyon-nehri, col-sutun-harabesi, col-vaha, orman-heykel-golu, orman-kemik-acikligi, taverna, volkan, magara, dungeon, beyaz-sehir-dis-kapi, kale-ic-avlu, kale-onu, kasaba-demirci-tapinak, kasaba-han, kasaba-lagim |
| B | 14 | 22 | 3870 | batak-adalar, batak-cukur, col-gemi-enkazi, derinlikler-lav-salonu, derinlikler-mantar-magarasi, orman-oduncu-kampi, orman-ork-kampi, orman, sehir-meydani, volkanik-demirhane, kanyon-koprusu, isinlanma-salonu, lav-tapinagi, beyaz-sehir-saray-avlusu |
| C | 11 | 19 | 3007 | buzul-acik, buzul-kamp (CB), buzul-kayalik (CB), buzul-tapinak (CB), dag-karakol, dag-kayalik, dag-kopru (CB), dag-nobetci, derinlikler-magara-karakol (CB), derinlikler-mezar-labirenti (CB), kale-taht-salonu |
| D | 4 | 7 | 420 | bataklik, dag, ada, gemi |
| E | 11 | 12 | 3303 | col, yeralti-nehri, hapishane-dis-halka (EB), hapishane-hucre-platformu (EB), hapishane-iskele (EB), hapishane-mudur-kulesi (EB), kale-avlu (EC), kale-baskini (ECB), orman-yolu, orman-heykel-magarasi, magara-genis |

### Görsel üretim kuyruğu

- Görsel gerektiren varyant: **92** (her varyantın ayrı `image` dosyası var). Gece/akşam: **29**; gündüz ya da tek varyant (iç mekân, los, karanlık, varsayılan dahil): **60**; diğer hava/mevsim varyantı (fırtına, kış): **3** (ada/firtina, dag/kis, gemi/firtina).
- Benzersiz görsel dosyası: 91 (aynı dosyayı paylaşan: volkan/normal ve volkan/uyuyan-ejderha `volkan-boss.webp`).
- Prompt dosyası (`harita/<bolge>/prompt/`) olan varyant: **71** / 92. Prompt'u olan geniş haritalar (kale-avlu, kale-baskini, orman-yolu, magara-genis) yer tutucu görselli; prompt'suz olanların hepsi klasik 15×7 harita varyantları + kale-taht-salonu.
- Mevcut promptlar eski kamera açısı içindir (`harita/belgeler/gorsel-sartnamesi.md`); 50–59° v2 açısı için hepsinin yeniden yazılması gerekir (ölçüm: prompt metnine bakılmadı, yalnız dosya varlığı).

Üretici betik dağılımı (yeniden ızgara üretiminde hangi betik çalıştırılır): ayrıntı `V2-HEX-BAGIMLILIK.md` §b.
## Kullanıcının karar vermesi gerekenler

1. **v2 hex ölçeği**: 1 hex kaç ft (Medium ≈ 3 hex ise ≈ 2,5–3 ft yarıçap eşdeğeri)? SRD mesafeleri 5 ft katı; ölçek seçimi "5 ft içinde", 30 ft hız gibi değerlerin hex'e tam bölünüp bölünmeyeceğini belirler.
2. **Tek ft↔hex dönüşüm noktası**: bugün `hexFeet` okunmuyor, katsayı 5 kodda ≈ 210 yerde elle, ayrıca 188 hex sabitli mesafe karşılaştırması var (bkz. V2-HEX-BAGIMLILIK §c). v2 motoru bunu tek işleve mi toplasın, yoksa motor ft'de mi çalışsın?
3. **Kullanılmayan 4 klasik harita** (`bataklik`, `dag`, `ada`, `gemi`): v2'ye taşınsın mı, Game Master seçicisinden çıkarılsın mı?
4. **Gizli ve yalnız sim'de kullanılan haritalar** (`col`, `kale-avlu`, `kale-baskini`, `orman-yolu`, `magara-genis`): `kale-avlu` ve `col` regresyonların temeli; v2'de yeniden mi yapılacak, yoksa regresyonlar v2 haritalarına mı taşınacak?
5. **Çok katlı / floorLink'li iki Derinlikler haritası** ve `heights` katmanlı 9 harita: v2'ye taşınsın mı, katman verisi yeniden mi çizilecek?
6. **Eski kayıt ve replay**: v2 ızgarasıyla eski savaş kayıtları (kayıt sürümü 3–31) açılabilsin mi, yoksa v1 motoru/ızgarası eski kayıtlar için kalsın mı?
7. **Regresyon altınları**: v2'de bütün altınlar sıfırdan mı alınacak, yoksa v1 ve v2 bir süre yan yana mı çalışacak?
8. **Sütun eşiği**: %20 zemin kuralına ek olarak sütun tabanı için %10 eşiği kesinleşsin mi (56/60 ızgarada küçük ayak izli engel var)?
9. **Kamera penceresi**: bugün 15×7 hex sabit (`mapView.ts`, `mapArt.ts`); v2'de pencere hex sayısıyla mı, ft/metre ile mi tanımlanacak?
10. **Planlı Sunak/Kara Malek haritası**: depoda yok; v2'de mi ilk kez yapılacak?

## v2'ye dokunmadan şimdi yapılabilecekler

- JSON dışındaki 1 tabanlı 246 koordinatı (yerleşim, Serüven, sefer) ve 0 tabanlı 93 koordinatı tek bir listede belgelemek; v2 dönüşüm betiğinin girdisi olur.
- Hex cinsinden yazılmış veri alanlarını (`*Hexes`, `radius`, `zoneRadius`, `kiyiUzaklik` …) ft karşılığıyla birlikte listeleyen bir tablo (ölçüm; veri değişmeden).
- Kodda `distance(...) <= N` sabitlerinin her birine "SRD'de kaç ft" etiketini çıkarmak (yalnız rapor).
- Prompt'u olmayan 21 varyant için (klasik 15×7 + kale-taht-salonu) prompt taslakları yazmak; mevcut 71 prompt'u 50–59° kamera şartnamesine göre gözden geçirmek.
- Her bölgenin kaynak görsellerinin (`harita/<bolge>/gorsel/`) eksiklerini (20 varyant kaynaksız) kapatmak ya da kaldırma kararını beklemek.
- `npm run harita-zemin` aracını v2 ızgara parametresiyle (hex boyutu) çalışacak şekilde tasarlamak için gereksinim yazmak (`harita/_ortak/zemin-renkleri.json` mevcut).

## 6. V2 görselleri (Görev V2-HARITA A, Aşama 0)

### 10 Aralık 2026 kullanıcı kararları (Görev V2-HARITA B ile işlendi)

1. **Volkan Hazine Odası** (`volkan/volkan-hazine.jpg`) bir savaş haritasıdır: ortada ejderha iskeleti, ışınlanma çemberi, maden arabası ve rayı, mavi kristaller; iki köprü giriş noktası; sağ üstte merdivenle çıkılan hazine terası (sandık, yumurta, kapı) yüksek zemin; yıkık sütunlar. Volkan'ın 5. haritası (`volkan-hazine`); v1 karşılığı yok, yeni harita, JSON uydurulmadı.
2. **Volkan Lav Gölü** = `volkan/volkan-boss.jpg` (lav gölünde üç kayalık platform ve küçük adacıklar). Envanterde `volkan-lav-golu` adıyla anılır; dosya adı değişmez (eşleme notu). **Kesinleşti (kullanıcı kararı 2026-12-10, PR-B3):** Volkan Lav Gölü **yeni harita `volkan-boss`** (`harita/volkan/volkan-boss.json`); klasik `volkan` (Lav Adaları) ayrı bir haritadır, aynı DEĞİL; klasik `volkan`'ın kaderi V2-HARITA C'de. Not: klasik `volkan`'ın JSON'u bugün `harita/volkan/volkan-boss.json` dosyasında (dosya tabanı ilk görsel `volkan-boss.webp`); yeni `volkan-boss` haritası C'de bu yola girerken klasik haritanın dosya tabanı yeniden adlandırılmalı (C'de karar).
3. `derinlikler/derinlikler-isinlanma-salonu.jpg` ile `volkan/volkan-portal-salonu.jpg` **farklı iki haritadır**; ayrı satırlar. Derinlikler'deki yeni harita (`derinlikler-isinlanma-salonu`); sefer düğümüne bağlanması Serüven aşamasında belirlenecek.
4. Sunaklar (26), Malek (7) ve Mezar Labirenti 3D'de kalır; bu iş kapsamı dışı.


Kaynak: `assets-ham/harita-v2/<bolge>/` (depo dışı). Tarih 2026-12-10, dal `v2-harita-a`. `greybox/`, `kroki/`, `geri-alinan/` alt klasörleri sayılmadı. **Açı** kameranın yere göre yükselişi (90 = tam tepeden), gözle tahmin ±10°. **Düzenli** = tek düz zemin düzlemi, 4 köşe homografisi yeter; "hayır" = çok düzeyli/uçurum/düzensiz dış sınır (yükseklik, rampa ya da maske poligonu gerekir). **v1 JSON** = `harita/<bolge>/<ad>.json` var mı; **ızgara** = `harita/<bolge>/izgara/<kimlik>.json` (Aşama 1) var mı. Sunaklar (26), Malek (7) ve Mezar Labirenti 3D'de kaldı: listede yok. CSV'de aynı bilgi `v2_*` sütunlarında (v1 varyant satırına bağlı; bağlanmayanlar dosyanın sonunda ayrı satır, v1 sütunları boş).

| ölçü | değer |
|---|---|
| v2 harita görseli (sayılan) | 110 |
| harita | 84 |
| alt durum (kademe, kapı/portal) | 10 |
| taslak / eski deneme | 12 |
| diyorama (savaş haritası değil) | 4 |
| düzenli (harita + alt durum) | 55 |
| v1 karşılığı olmayan harita görseli | 14 |
| v2 görseli olmayan v1 varyantı | 25 |
| ızgara taslağı olan (Aşama 1 pilotu) | 4 görsel, 3 harita |

| v2 görseli | tür | açı | düzenli | boyut | oran | v1 karşılığı | v1 JSON | ızgara | durum | not |
|---|---|---|---|---|---|---|---|---|---|---|
| `bataklik/batak-adalar-gece.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | batak-adalar/gece | evet | hayır | görsel var, ızgara yok |  |
| `bataklik/batak-adalar.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | batak-adalar/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `bataklik/batak-cukur-gece.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | batak-cukur/gece | evet | hayır | görsel var, ızgara yok |  |
| `bataklik/batak-cukur.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | batak-cukur/gunduz | evet | hayır | görsel var, ızgara yok | çukur kenarı tek basamak |
| `bataklik/batak-kale-gece.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | batak-kale/gece | evet | hayır | görsel var, ızgara yok |  |
| `bataklik/batak-kale.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | batak-kale/gunduz | evet | hayır | görsel var, ızgara yok | yıkık sur ince duvar |
| `bataklik/batak-kamp-gece.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | batak-kamp/gece | evet | hayır | görsel var, ızgara yok |  |
| `bataklik/batak-kamp.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | batak-kamp/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `buzul/buzul-acik-gece.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | buzul-acik/gece | evet | hayır | görsel var, ızgara yok |  |
| `buzul/buzul-acik.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | buzul-acik/gunduz | evet | hayır | görsel var, ızgara yok | yarıklar |
| `buzul/buzul-kamp-gece.jpg` | harita | 55° | hayır | 2576×1571 | 1.64 | buzul-kamp/gece | evet | hayır | görsel var, ızgara yok |  |
| `buzul/buzul-kamp.jpg` | harita | 55° | hayır | 2576×1571 | 1.64 | buzul-kamp/gunduz | evet | hayır | görsel var, ızgara yok | uçurum + şelale, iki düzey |
| `buzul/buzul-kayalik-gece.jpg` | harita | 60° | hayır | 2576×1571 | 1.64 | buzul-kayalik/gece | evet | hayır | görsel var, ızgara yok |  |
| `buzul/buzul-kayalik.jpg` | harita | 60° | hayır | 2576×1571 | 1.64 | buzul-kayalik/gunduz | evet | hayır | görsel var, ızgara yok | kaya kütleleri yükselti |
| `buzul/buzul-tapinak-gece.jpg` | harita | 75° | evet | 2576×1571 | 1.64 | buzul-tapinak/gece | evet | hayır | görsel var, ızgara yok |  |
| `buzul/buzul-tapinak.jpg` | harita | 75° | evet | 2576×1571 | 1.64 | buzul-tapinak/gunduz | evet | hayır | görsel var, ızgara yok | neredeyse tepeden |
| `col/col-ejder-mezari-gece.jpg` | harita | 40° | evet | 2576×1622 | 1.588 | — (yeni: `col-ejder-mezari`) | hayır | hayır | görsel var, ızgara yok | v1 karşılığı yok (yeni) |
| `col/col-ejder-mezari.jpg` | harita | 40° | evet | 2576×1622 | 1.588 | — (yeni: `col-ejder-mezari`) | hayır | hayır | görsel var, ızgara yok | v1 karşılığı yok (yeni) |
| `col/col-gemi-enkazi-gece.jpg` | harita | 40° | evet | 2576×1571 | 1.64 | col-gemi-enkazi/gece | evet | hayır | görsel var, ızgara yok |  |
| `col/col-gemi-enkazi.jpg` | harita | 40° | evet | 2576×1571 | 1.64 | col-gemi-enkazi/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `col/col-kanyon-nehri-gece.jpg` | harita | 45° | hayır | 2576×1571 | 1.64 | col-kanyon-nehri/gece | evet | hayır | görsel var, ızgara yok |  |
| `col/col-kanyon-nehri.jpg` | harita | 45° | hayır | 2576×1571 | 1.64 | col-kanyon-nehri/gunduz | evet | hayır | görsel var, ızgara yok | kanyon duvarı üst kenarda |
| `col/col-klasik.jpg` | harita | 45° | evet | 2576×1438 | 1.791 | col/gunduz | evet | hayır | görsel var, ızgara yok | akşam görseli yok |
| `col/col-sutun-harabesi-gece-kapali.jpg` | alt-varyant | 40° | evet | 2576×1571 | 1.64 | col-sutun-harabesi/gece | evet | hayır | görsel var, ızgara yok (alt durum görseli) | kapı kapalı durumu (v1 varyantı yok) |
| `col/col-sutun-harabesi-gece-portal.jpg` | alt-varyant | 40° | evet | 2576×1571 | 1.64 | col-sutun-harabesi/gece | evet | hayır | görsel var, ızgara yok (alt durum görseli) | portal açık durumu (v1 varyantı yok) |
| `col/col-sutun-harabesi-gece.jpg` | harita | 40° | evet | 2576×1571 | 1.64 | col-sutun-harabesi/gece | evet | hayır | görsel var, ızgara yok |  |
| `col/col-sutun-harabesi.jpg` | harita | 40° | evet | 2576×1571 | 1.64 | col-sutun-harabesi/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `col/col-vaha-gece.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | col-vaha/gece | evet | hayır | görsel var, ızgara yok |  |
| `col/col-vaha.jpg` | harita | 45° | evet | 2576×1571 | 1.64 | col-vaha/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `col/col-yeralti-nehri.jpg` | harita | 60° | hayır | 2576×1571 | 1.64 | yeralti-nehri/gunduz | evet | hayır | görsel var, ızgara yok | siyah dış alan maske dışı |
| `dag/dag-arena-v1.jpg` | taslak | 50° | hayır | 2480×1664 | 1.49 | — (yeni: `dag-arena`) | hayır | hayır | taslak / eski deneme | basamaklı tribün; kum zemini düz |
| `dag/dag-arena-v2-heybetli.jpg` | taslak | 50° | hayır | 2480×1664 | 1.49 | — (yeni: `dag-arena`) | hayır | hayır | taslak / eski deneme |  |
| `dag/dag-arena-v3-kum-desenli.jpg` | taslak | 50° | hayır | 2480×1664 | 1.49 | — (yeni: `dag-arena`) | hayır | hayır | taslak / eski deneme |  |
| `dag/dag-karakol-gece.jpg` | harita | 50° | hayır | 2576×1602 | 1.608 | dag-karakol/gece | evet | hayır | görsel var, ızgara yok |  |
| `dag/dag-karakol.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | dag-karakol/gunduz | evet | hayır | görsel var, ızgara yok | uçurum kenarı |
| `dag/dag-kayalik-gece.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | dag-kayalik/gece | evet | hayır | görsel var, ızgara yok |  |
| `dag/dag-kayalik.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | dag-kayalik/gunduz | evet | hayır | görsel var, ızgara yok | sırt + uçurum |
| `dag/dag-kopru-gece.jpg` | harita | 55° | hayır | 2576×1571 | 1.64 | dag-kopru/gece | evet | hayır | görsel var, ızgara yok |  |
| `dag/dag-kopru.jpg` | harita | 55° | hayır | 2576×1571 | 1.64 | dag-kopru/gunduz | evet | hayır | görsel var, ızgara yok | yarık + asma köprü |
| `dag/dag-nobetci-gece.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | dag-nobetci/gece | evet | hayır | görsel var, ızgara yok |  |
| `dag/dag-nobetci.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | dag-nobetci/gunduz | evet | hayır | görsel var, ızgara yok | uçurum, sis |
| `deniz/deniz-acik-alttan-bakis.jpg` | taslak | 25° | evet | 2480×1664 | 1.49 | — (yeni: `deniz-acik`) | hayır | hayır | taslak / eski deneme | önceki deneme; su-alti-gunduz ile aynı sahne |
| `deniz/deniz-acik-su-alti-gece.jpg` | harita | 25° | evet | 2480×1664 | 1.49 | — (yeni: `deniz-acik`) | hayır | evet | Aşama 1 pilotu: ızgara taslağı (onay bekliyor) | Aşama 1 pilotu (gece) |
| `deniz/deniz-acik-su-alti-gunduz.jpg` | harita | 25° | evet | 2480×1664 | 1.49 | — (yeni: `deniz-acik`) | hayır | evet | Aşama 1 pilotu: ızgara taslağı (onay bekliyor) | alttan bakış; ızgara su yüzeyi (tavan) düzleminde; Aşama 1 pilotu |
| `deniz/deniz-acik-su-alti-yan-gorunum.jpg` | taslak | 5° | hayır | 2480×1664 | 1.49 | — (yeni: `deniz-acik`) | hayır | hayır | taslak / eski deneme | yan görünüm; hex ızgarasına uygun değil |
| `deniz/deniz-ada-gece.jpg` | harita | 70° | evet | 2480×1664 | 1.49 | ada | evet | hayır | görsel var, ızgara yok | v1 varyantı firtina; gece varyantı yok |
| `deniz/deniz-ada.jpg` | harita | 70° | evet | 2480×1664 | 1.49 | ada/gunes | evet | hayır | görsel var, ızgara yok |  |
| `deniz/deniz-gemi-taslak.jpg` | taslak | 50° | evet | 2480×1664 | 1.49 | gemi | evet | hayır | taslak / eski deneme |  |
| `deniz/deniz-gemi.jpg` | harita | 55° | evet | 2480×1664 | 1.49 | gemi/gunes | evet | hayır | görsel var, ızgara yok | güverte kırpılmış (gemi kenarı görselden taşıyor) |
| `derinlikler/derinlikler-isinlanma-salonu.jpg` | harita | 55° | evet | 2571×1568 | 1.64 | — (yeni: `derinlikler-isinlanma-salonu`) | hayır | hayır | görsel var, ızgara yok | **ayrı harita** (kullanıcı kararı 2026-12-10): `volkan/volkan-portal-salonu.jpg` (`isinlanma-salonu`) ile aynı değil; lav köprülü salon; yeni harita, sefer düğümü Serüven aşamasında |
| `derinlikler/derinlikler-kripta-buz.jpg` | harita | 60° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-buz`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-kripta-donen-zemin.jpg` | harita | 70° | evet | 2496×1664 | 1.5 | — (yeni: `derinlikler-kripta-donen-zemin`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-kripta-galeri-a-ham.jpg` | taslak | 70° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-galeri-a`) | hayır | hayır | taslak / eski deneme | ham sürüm |
| `derinlikler/derinlikler-kripta-galeri-a.jpg` | harita | 70° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-galeri-a`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-kripta-galeri-b.jpg` | harita | 70° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-galeri-b`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-kripta-kaya-yuvarlama.jpg` | harita | 60° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-kaya-yuvarlama`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-kripta-sahte-duvarlar.jpg` | harita | 70° | evet | 2528×1696 | 1.491 | — (yeni: `derinlikler-kripta-sahte-duvarlar`) | hayır | hayır | görsel var, ızgara yok | Kripta planı (yeni) |
| `derinlikler/derinlikler-lav-salonu.jpg` | harita | 55° | evet | 2624×1600 | 1.64 | derinlikler-lav-salonu/varsayilan | evet | hayır | görsel var, ızgara yok |  |
| `derinlikler/derinlikler-magara-karakol-v1.jpg` | taslak | 45° | hayır | 2528×1696 | 1.491 | derinlikler-magara-karakol | evet | hayır | taslak / eski deneme |  |
| `derinlikler/derinlikler-magara-karakol-v2.jpg` | taslak | 45° | hayır | 2576×1602 | 1.608 | derinlikler-magara-karakol | evet | hayır | taslak / eski deneme |  |
| `derinlikler/derinlikler-magara-karakol.jpg` | harita | 45° | hayır | 2592×1632 | 1.588 | derinlikler-magara-karakol/varsayilan | evet | hayır | görsel var, ızgara yok | mağara duvarı düzensiz |
| `derinlikler/derinlikler-mantar-magarasi.jpg` | harita | 65° | hayır | 2592×1632 | 1.588 | derinlikler-mantar-magarasi/varsayilan | evet | hayır | görsel var, ızgara yok | siyah dış alan maske dışı |
| `orman/orman-genis-yol-gece.jpg` | harita | 50° | evet | 2576×1622 | 1.588 | orman-yolu | evet | hayır | görsel var, ızgara yok | v1 gece varyantı yok |
| `orman/orman-genis-yol.jpg` | harita | 50° | evet | 2576×1622 | 1.588 | orman-yolu/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-heykel-golu-gece.jpg` | harita | 45° | evet | 2576×1622 | 1.588 | orman-heykel-golu/gece | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-heykel-golu.jpg` | harita | 45° | evet | 2576×1622 | 1.588 | orman-heykel-golu/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-heykel-magarasi.jpg` | harita | 50° | hayır | 2576×1571 | 1.64 | orman-heykel-magarasi/karanlik | evet | hayır | görsel var, ızgara yok | mağara duvarı düzensiz |
| `orman/orman-kemik-acikligi-gece.jpg` | harita | 40° | evet | 2576×1602 | 1.608 | orman-kemik-acikligi/gece | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-kemik-acikligi.jpg` | harita | 40° | evet | 2576×1571 | 1.64 | orman-kemik-acikligi/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-oduncu-kampi-gece.jpg` | harita | 50° | hayır | 2576×1622 | 1.588 | orman-oduncu-kampi/gece | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-oduncu-kampi.jpg` | harita | 50° | hayır | 2576×1622 | 1.588 | orman-oduncu-kampi/gunduz | evet | hayır | görsel var, ızgara yok | yarık |
| `orman/orman-ork-kampi-gece.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | orman-ork-kampi/gece | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-ork-kampi.jpg` | harita | 50° | evet | 2576×1571 | 1.64 | orman-ork-kampi/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-yol-gece.jpg` | harita | 45° | evet | 2576×1438 | 1.791 | orman/gece | evet | hayır | görsel var, ızgara yok |  |
| `orman/orman-yol.jpg` | harita | 45° | evet | 2576×1438 | 1.791 | orman/orman | evet | hayır | görsel var, ızgara yok |  |
| `volkan/volkan-boss.jpg` | harita | 50° | hayır | 2528×1696 | 1.491 | **Volkan Lav Gölü** (envanter adı `volkan-lav-golu`; dosya adı değişmez) | — | hayır | görsel var, ızgara yok | lav gölünde üç kayalık platform ve küçük adacıklar (kullanıcı kararı 2026-12-10); yeni harita `volkan-boss` (kullanıcı kararı 2026-12-10, PR-B3); v1 `volkan` (klasik Lav Adaları, bugünkü dosya tabanı `volkan-boss`) ayrı harita, kaderi V2-HARITA C'de; dosya tabanı çakışması C'de çözülecek |
| `volkan/volkan-demirhane.jpg` | harita | 45° | hayır | 2528×1696 | 1.491 | volkanik-demirhane/varsayilan | evet | hayır | görsel var, ızgara yok | sahanlık + merdiven |
| `volkan/volkan-hazine.jpg` | harita | 45° | hayır | 2528×1696 | 1.491 | — (yeni: `volkan-hazine`, Volkan'ın 5. haritası) | hayır | hayır | görsel var, ızgara yok | **savaş haritası** (kullanıcı kararı 2026-12-10; ödül sahnesi değil): ortada ejderha iskeleti, ışınlanma çemberi, maden arabası ve rayı, mavi kristaller; iki köprü giriş noktası; sağ üstte merdivenle çıkılan hazine terası (sandık, yumurta, kapı) yüksek zemin; yıkık sütunlar. v1 karşılığı yok: yeni harita, JSON uydurulmadı |
| `volkan/volkan-kopru.jpg` | harita | 45° | hayır | 2528×1696 | 1.491 | kanyon-koprusu/varsayilan | evet | hayır | görsel var, ızgara yok | kemer köprü + uçurum |
| `volkan/volkan-portal-salonu.jpg` | harita | 50° | hayır | 2528×1696 | 1.491 | isinlanma-salonu/varsayilan | evet | hayır | görsel var, ızgara yok | platform + merdiven; `derinlikler-isinlanma-salonu.jpg` ile karıştırılmaz (ayrı harita) |
| `volkan/volkan-tapinak.jpg` | harita | 45° | hayır | 2528×1696 | 1.491 | lav-tapinagi/varsayilan | evet | hayır | görsel var, ızgara yok | merdivenler |
| `yerlesim/beyaz-sehir-3d-b1.png` | diorama | 35° | hayır | 2480×1664 | 1.49 | — (yeni: `beyaz-sehir-3d`) | hayır | hayır | oyun haritası değil | şehir diyoraması; savaş haritası değil |
| `yerlesim/beyaz-sehir-3d-b2.png` | diorama | 35° | hayır | 2480×1664 | 1.49 | — (yeni: `beyaz-sehir-3d`) | hayır | hayır | oyun haritası değil |  |
| `yerlesim/beyaz-sehir-saray-avlusu-gece.jpg` | harita | 55° | evet | 2480×1664 | 1.49 | beyaz-sehir-saray-avlusu/gece | evet | hayır | görsel var, ızgara yok |  |
| `yerlesim/beyaz-sehir-saray-avlusu.jpg` | harita | 55° | evet | 2480×1664 | 1.49 | beyaz-sehir-saray-avlusu/gunduz | evet | hayır | görsel var, ızgara yok | üstte merdiven |
| `yerlesim/kale-altigen-3d-v2.jpg` | diorama | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | oyun haritası değil |  |
| `yerlesim/kale-altigen-3d.jpg` | diorama | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | oyun haritası değil | kale diyoraması |
| `yerlesim/kale-altigen-harita.jpg` | taslak | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | taslak / eski deneme | izometrik kale, zeminli |
| `yerlesim/kale-avlu.jpg` | harita | 60° | hayır | 2480×1664 | 1.49 | kale-ic-avlu/gunduz | evet | hayır | görsel var, ızgara yok | surlar + merdiven |
| `yerlesim/kale-esas-gece-acik.jpg` | harita | 65° | hayır | 2052×1984 | 1.034 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok |  |
| `yerlesim/kale-esas-gece-kademe1-kopru-kalkik.jpg` | alt-varyant | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok (alt durum görseli) | izometrik kademe görseli |
| `yerlesim/kale-esas-gece-kademe2-kepenk-inik.jpg` | alt-varyant | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok (alt durum görseli) |  |
| `yerlesim/kale-esas-gece-kademe3-kapi-kapali.jpg` | alt-varyant | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok (alt durum görseli) |  |
| `yerlesim/kale-esas-gece-kademe4-acik.jpg` | alt-varyant | 40° | hayır | 2480×1664 | 1.49 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok (alt durum görseli) |  |
| `yerlesim/kale-esas-gece-kapi-kapali-taslak.jpg` | taslak | 65° | hayır | 2052×1984 | 1.034 | — (yeni: `kale-esas`) | hayır | hayır | taslak / eski deneme |  |
| `yerlesim/kale-esas-gece-kepenk-inik.jpg` | alt-varyant | 65° | hayır | 2052×1984 | 1.034 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok (alt durum görseli) | kepenk inik |
| `yerlesim/kale-esas.png` | harita | 65° | hayır | 2052×1984 | 1.034 | — (yeni: `kale-esas`) | hayır | hayır | görsel var, ızgara yok | sur içi avlu, kademeli |
| `yerlesim/kale-ic-avlu-gece-kademe2-kepenk-inik.jpg` | alt-varyant | 65° | hayır | 2052×1984 | 1.034 | kale-ic-avlu/gece | evet | hayır | görsel var, ızgara yok (alt durum görseli) | kademe durumu |
| `yerlesim/kale-ic-avlu-gece-kademe3-kapi-kapali.jpg` | alt-varyant | 65° | hayır | 2052×1984 | 1.034 | kale-ic-avlu/gece | evet | hayır | görsel var, ızgara yok (alt durum görseli) |  |
| `yerlesim/kale-ic-avlu-gece-kademe4-acik.jpg` | alt-varyant | 65° | hayır | 2052×1984 | 1.034 | kale-ic-avlu/gece | evet | hayır | görsel var, ızgara yok (alt durum görseli) |  |
| `yerlesim/kale-onu-gece.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kale-onu/gece | evet | hayır | görsel var, ızgara yok |  |
| `yerlesim/kale-onu.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kale-onu/gunduz | evet | hayır | görsel var, ızgara yok | hendek + köprü |
| `yerlesim/kale-taht-salonu-izometrik.jpg` | harita | 35° | hayır | 2576×1449 | 1.778 | kale-taht-salonu | evet | evet | Aşama 1 pilotu: ızgara taslağı (onay bekliyor) | izometrik; podyum + iki merdiven; Aşama 1 pilotu |
| `yerlesim/kale-taht-salonu-uyanik-ornek.jpg` | taslak | 75° | evet | 2480×1664 | 1.49 | kale-taht-salonu | evet | hayır | taslak / eski deneme | uyanık boss örneği |
| `yerlesim/kale-taht-salonu.jpg` | harita | 75° | evet | 2480×1664 | 1.49 | kale-taht-salonu/ic-mekan | evet | hayır | görsel var, ızgara yok | tepeden (eski açı) |
| `yerlesim/kasaba-demirci-tapinak-gece.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kasaba-demirci-tapinak/gece | evet | hayır | görsel var, ızgara yok |  |
| `yerlesim/kasaba-demirci-tapinak.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kasaba-demirci-tapinak/gunduz | evet | hayır | görsel var, ızgara yok |  |
| `yerlesim/kasaba-han-gece.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kasaba-han/gece | evet | hayır | görsel var, ızgara yok |  |
| `yerlesim/kasaba-han-ici.jpg` | harita | 60° | hayır | 2528×1412 | 1.79 | — (yeni: `kasaba-han-ici`) | hayır | evet | Aşama 1 pilotu: ızgara taslağı (onay bekliyor) | düzensiz oda, siyah dış alan maske dışı; Aşama 1 pilotu |
| `yerlesim/kasaba-han.jpg` | harita | 50° | evet | 2480×1664 | 1.49 | kasaba-han/gunduz | evet | hayır | görsel var, ızgara yok |  |

**Görsel yok** (v2 görseli olmayan v1 varyantları; JSON uydurulmadı): ada/firtina, bataklik/bataklik, beyaz-sehir-dis-kapi/gece, beyaz-sehir-dis-kapi/gunduz, col/aksam, dag/kis, dag/yaz, dungeon/hazine, dungeon/merdiven-yuruyen, dungeon/mesale, gemi/firtina, hapishane-dis-halka/los, hapishane-hucre-platformu/los, hapishane-iskele/los, hapishane-mudur-kulesi/los, kale-avlu/gunduz, kale-baskini/gunduz, kale-ic-avlu/gece, kasaba-lagim/karanlik, magara/magara, magara-genis/magara, sehir-meydani/gece, sehir-meydani/gun, taverna/ic-mekan, volkan/uyuyan-ejderha.

**Sayılmayan dosyalar:** `dag/arena-seyirci-sayfa-a-kadin-arka.jpg` (seyirci sprite sayfası (harita değil)); `dag/arena-seyirci-sayfa-a-kadin.jpg` (seyirci sprite sayfası (harita değil)); `dag/arena-seyirci-sayfa-b-erkek-arka.jpg` (seyirci sprite sayfası (harita değil)); `dag/arena-seyirci-sayfa-b-erkek.jpg` (seyirci sprite sayfası (harita değil)); `deniz/deniz-acik-alttan-bakis-izgara-onizleme.jpg` (eski ızgara önizlemesi (referans)); `deniz/deniz-acik-su-alti-gece-izgara-onizleme.jpg` (eski ızgara önizlemesi (referans)); `deniz/deniz-acik-su-alti-gunduz-izgara-onizleme.jpg` (eski ızgara önizlemesi (referans)); `derinlikler/derinlikler-mezar-labirenti.jpg` (3D'de kaldı (kullanıcı kararı; listeye alınmadı)); `derinlikler/galeri-a-isaretli.jpg` (referans / harita değil); `derinlikler/kripta-baglanti-haritasi.png` (referans / harita değil); `derinlikler/stil-dokusu.png` (referans / harita değil); `gri-kutu/acik-deniz-gri-izgarasiz.png` (gri kutu (ızgarasız renk) referansı); `gri-kutu/arena-gri-izgarasiz.png` (gri kutu (ızgarasız renk) referansı); `gri-kutu/deniz-ada-izgarasiz.png` (gri kutu (ızgarasız renk) referansı); `gri-kutu/deniz-gemi-izgarasiz.png` (gri kutu (ızgarasız renk) referansı); `gri-kutu/kale-taht-salonu-izgarasiz.png` (gri kutu (ızgarasız renk) referansı); `yerlesim/kita-siluet-parsomen.png` (referans / harita değil).

Gözlemler: v2 görsellerinin çoğu 2480×1664 (oran 1,49; v1 21×11 hedefi 1781×1096 = 1,625 ve 31×17 hedefi 1,568 ile aynı değil), izometrik taht salonu 2576×1449 ve Han İçi 2528×1412 (≈1,78). Açılar 25° (deniz alttan) ile 75° (buzul tapınak, eski taht) arasında; 40–55° çoğunluk. Aynı haritanın gündüz/gece görselleri aynı kamerayla: ızgara (köşeler, maske, engeller) varyant başına değil harita başına tutulur.
