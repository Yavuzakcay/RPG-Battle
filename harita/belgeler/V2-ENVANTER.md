# V2 envanteri (V2-HARITA-MEKANIK Aşama 0)

Üretim: `python -X utf8 scripts/v2-envanter.py` (kaynak `v2-harita-envanter.csv`, harita ve ızgara JSON'ları; elle düzenlenmez). Görsel başına ayrıntı ve notlar: `V2-HARITA-ENVANTER.md` §6. Kullanıcı kararı 2026-12-12: yeni harita eklenmez, "100 harita" hedefi bırakıldı; envanter eldeki haritalarla kapanır. Sunaklar (26), Malek (7) ve Mezar Labirenti 3D'de: sayılmaz.

| ölçü | değer |
|---|---|
| kapsamdaki harita | 68 |
| v2 görseli olan harita | 54 |
| v2 görseli olmayan harita | 14 |
| görselli versiyon (gündüz/gece; kademe ve taslak sayılmaz) | 85 |
| alt durum (kademe, kapı/portal) görseli | 10 |
| v1 JSON'u olmayan (yeni) harita | 13 |
| ızgara taslağı olan (pilot) | 53 |

"Düzenli" = tek düz zemin düzlemi (dört köşe yeter); "hayır" = çok düzey, uçurum ya da düzensiz dış sınır (maske/rampa/yükseklik poligonu gerekir). "taşı" = v1 mekaniği aynen, koordinatları `npm run v2-koordinat` ile v2 ızgarasına.

| kimlik | bölge | v2 görseli (`assets-ham/harita-v2/`) | boyut (oran) | açı | düzenli | v1 JSON | v1 mekanikleri | v2'de eklenecek | durum |
|---|---|---|---|---|---|---|---|---|---|
| `beyaz-sehir-dis-kapi` | yerlesim | — | — | — | — | evet | `night` | taşı | görsel yok |
| `beyaz-sehir-saray-avlusu` | yerlesim | `yerlesim/beyaz-sehir-saray-avlusu.jpg`<br>`yerlesim/beyaz-sehir-saray-avlusu-gece.jpg` | 2480x1664 (1.49) | eğik (55°) | evet | evet | `night` | taşı | pilot ızgara (35×18, taslak) |
| `kale-esas` | yerlesim | `yerlesim/kale-esas-gece-acik.jpg`<br>`yerlesim/kale-esas.png`<br>+ 5 alt durum görseli | 2052x1984 (1.034) | eğik (65°) | hayır | hayır (yeni) | — | YENİ: gece kapısı kademe 1–4 (`kapiGecidi`, kural 128 hazır; bağlama Aşama 2). İki ayrı harita: kare `kale-esas-kare` (31×24; gece kademeleri kale-ic-avlu-gece-kademe2–4 dosyaları) ve altıgen `kale-esas-altigen` (52×30; kademe 1–4) | görsel var, ızgara yok |
| `kale-ic-avlu` | yerlesim | `yerlesim/kale-avlu.jpg`<br>+ 3 alt durum görseli | 2480x1664 (1.49) | eğik (60°) | hayır | evet | `night`, 1 nesne | YENİ: gece kapısı kademe 2–4 (`kapiGecidi`, kural 128 hazır; bağlama Aşama 2) | pilot ızgara (35×18, taslak) |
| `kale-onu` | yerlesim | `yerlesim/kale-onu.jpg`<br>`yerlesim/kale-onu-gece.jpg` | 2480x1664 (1.49) | eğik (50°) | evet | evet | `night` | taşı | pilot ızgara (35×18, taslak) |
| `kale-taht-salonu` | yerlesim | `yerlesim/kale-taht-salonu-izometrik.jpg` | 2576x1449 (1.778) | izometrik (35°) | hayır | evet | yükseklik | YENİ (yalnız veri): podyum 1, platform 2, merdivenler rampa | pilot ızgara (25×12, taslak) |
| `kasaba-demirci-tapinak` | yerlesim | `yerlesim/kasaba-demirci-tapinak.jpg`<br>`yerlesim/kasaba-demirci-tapinak-gece.jpg` | 2480x1664 (1.49) | eğik (50°) | evet | evet | `night` | taşı | pilot ızgara (35×18, taslak) |
| `kasaba-han` | yerlesim | `yerlesim/kasaba-han.jpg`<br>`yerlesim/kasaba-han-gece.jpg` | 2480x1664 (1.49) | eğik (50°) | evet | evet | `night` | taşı | pilot ızgara (35×18, taslak) |
| `kasaba-han-ici` | yerlesim | `yerlesim/kasaba-han-ici.jpg` | 2528x1412 (1.79) | eğik (60°) | hayır | hayır (yeni) | — | YENİ (yalnız veri): merdiven + sahanlık 1, masa siperi, çift kanat kapı | pilot ızgara (27×12, taslak) |
| `kasaba-lagim` | yerlesim | — | — | — | — | evet | `darkness` | taşı | görsel yok |
| `kale-avlu` | kale | — | — | — | — | evet | `gate`, `climb`, `moat`, `crenel` | taşı | görsel yok |
| `kale-baskini` | kale | — | — | — | — | evet | `climb`, `moat`, `crenel`, 9 nesne, 3 grup, hedef | taşı: gruplar, hedefler, nesneler, sefer bayrağı | görsel yok |
| `sehir-meydani` | sehir | — | — | — | — | evet | `climb`, `objective`, `darkness`, `night` | taşı | görsel yok |
| `taverna` | sehir | — | — | — | — | evet | `climb`, `objective` | taşı | görsel yok |
| `dag` | dag | — | — | — | — | evet | `climb`, `ice`, `cold` | — | klasik; v2’de silinir (karar: Yeni Dağ paketi) |
| `dag-arena` | dag | `dag/dag-arena-v1.jpg`<br>`dag/dag-arena-v2-heybetli.jpg`<br>`dag/dag-arena-v3-kum-desenli.jpg` | 2480x1664 (1.49) | eğik (50°) | hayır | hayır (yeni) | — | seyirci katmanı (hazır, sürümsüz); zemin deseni yalnız görsel | pilot ızgara (44×20, taslak) |
| `dag-karakol` | dag | `dag/dag-karakol.jpg`<br>`dag/dag-karakol-gece.jpg` | 2576x1571 (1.64)<br>2576x1602 (1.608) | eğik (50°) | hayır | evet | `gateLever`, `ballista`, `night`, 3 nesne, yükseklik | taşı; `mora-oldu` kapısı Serüven aşamasında | pilot ızgara (35×18, taslak) |
| `dag-kayalik` | dag | `dag/dag-kayalik.jpg`<br>`dag/dag-kayalik-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | hayır | evet | `rockRoll`, `night`, 2 nesne, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `dag-kopru` | dag | `dag/dag-kopru.jpg`<br>`dag/dag-kopru-gece.jpg` | 2576x1571 (1.64) | eğik (55°) | hayır | evet | `bridgeBreak`, `bridgeGust`, `night`, 1 nesne, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `dag-nobetci` | dag | `dag/dag-nobetci.jpg`<br>`dag/dag-nobetci-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | hayır | evet | `sentinelPuzzle`, `sentinelNiche`, `night`, `sentinelGaze`, 2 nesne, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `orman` | orman | `orman/orman-yol.jpg`<br>`orman/orman-yol-gece.jpg` | 2576x1438 (1.791) | eğik (45°) | evet | evet | `stealth`, `vineTrap`, `logCover`, `night` | taşı | pilot ızgara (25×12, taslak) |
| `orman-heykel-golu` | orman | `orman/orman-heykel-golu.jpg`<br>`orman/orman-heykel-golu-gece.jpg` | 2576x1622 (1.588) | eğik (45°) | evet | evet | `stealth`, `deepWater`, `waterfall`, `night`, 2 nesne | taşı | pilot ızgara (52×28, taslak) |
| `orman-heykel-magarasi` | orman | `orman/orman-heykel-magarasi.jpg` | 2576x1571 (1.64) | eğik (50°) | hayır | evet | `darkness` | taşı | pilot ızgara (35×18, taslak) |
| `orman-kemik-acikligi` | orman | `orman/orman-kemik-acikligi.jpg`<br>`orman/orman-kemik-acikligi-gece.jpg` | 2576x1571 (1.64)<br>2576x1602 (1.608) | izometrik (40°) | evet | evet | `stealth`, `boneRise`, `night`, 3 nesne | taşı | pilot ızgara (35×18, taslak) |
| `orman-oduncu-kampi` | orman | `orman/orman-oduncu-kampi.jpg`<br>`orman/orman-oduncu-kampi-gece.jpg` | 2576x1622 (1.588) | eğik (50°) | hayır | evet | `stealth`, `deepWater`, `treeFell`, `bridgeBreak`, `riverBlocked`, `night`, 5 nesne, hedef | taşı | pilot ızgara (52×28, taslak) |
| `orman-ork-kampi` | orman | `orman/orman-ork-kampi.jpg`<br>`orman/orman-ork-kampi-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | evet | evet | `stealth`, `hornAlarm`, `hornReinforce`, `tentFire`, `wind`, `night`, 5 nesne | taşı | pilot ızgara (35×18, taslak) |
| `orman-yolu` | orman | `orman/orman-genis-yol.jpg`<br>`orman/orman-genis-yol-gece.jpg` | 2576x1622 (1.588) | eğik (50°) | evet | evet | `stealth` | taşı | pilot ızgara (52×28, taslak) |
| `buzul-acik` | buzul | `buzul/buzul-acik.jpg`<br>`buzul/buzul-acik-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | evet | evet | `ice`, `thinIce`, `coldExposure`, `night`, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `buzul-kamp` | buzul | `buzul/buzul-kamp.jpg`<br>`buzul/buzul-kamp-gece.jpg` | 2576x1571 (1.64) | eğik (55°) | hayır | evet | `ice`, `avalanche`, `coldExposure`, `night`, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `buzul-kayalik` | buzul | `buzul/buzul-kayalik.jpg`<br>`buzul/buzul-kayalik-gece.jpg` | 2576x1571 (1.64) | eğik (60°) | hayır | evet | `ice`, `iceSeal`, `coldExposure`, `avalanche`, `night`, 1 nesne, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `buzul-tapinak` | buzul | `buzul/buzul-tapinak.jpg`<br>`buzul/buzul-tapinak-gece.jpg` | 2576x1571 (1.64) | dik (75°) | evet | evet | `ice`, `brazierLight`, `frozenFall`, `night`, `darkness`, 10 nesne, yükseklik | taşı; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `batak-adalar` | bataklik | `bataklik/batak-adalar.jpg`<br>`bataklik/batak-adalar-gece.jpg` | 2576x1571 (1.64) | eğik (45°) | evet | evet | `deepWater`, `sinkMud`, `bridgeBreak`, `leeches`, `night`, 2 nesne | taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `batak-cukur` | bataklik | `bataklik/batak-cukur.jpg`<br>`bataklik/batak-cukur-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | evet | evet | `deepWater`, `pitGas`, `night` | taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `batak-kale` | bataklik | `bataklik/batak-kale.jpg`<br>`bataklik/batak-kale-gece.jpg` | 2576x1571 (1.64) | eğik (45°) | evet | evet | `deepWater`, `boneRise`, `night`, 3 nesne | taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `batak-kamp` | bataklik | `bataklik/batak-kamp.jpg`<br>`bataklik/batak-kamp-gece.jpg` | 2576x1571 (1.64) | eğik (50°) | evet | evet | `deepWater`, `sinkMud`, `witchCauldron`, `night`, 1 nesne | taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125) | pilot ızgara (35×18, taslak) |
| `bataklik` | bataklik | — | — | — | — | evet | `bog` | taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125) | görsel yok |
| `col` | col | `col/col-klasik.jpg` | 2576x1438 (1.791) | eğik (45°) | evet | evet | `heat` | taşı | pilot ızgara (25×12, taslak); görseli eksik: aksam |
| `col-ejder-mezari` | col | `col/col-ejder-mezari-gece.jpg`<br>`col/col-ejder-mezari.jpg` | 2576x1622 (1.588) | izometrik (40°) | evet | hayır (yeni) | — | yalnız görsel + ızgara; etkileşimi Serüven aşamasında | pilot ızgara (35×18, taslak) |
| `col-gemi-enkazi` | col | `col/col-gemi-enkazi.jpg`<br>`col/col-gemi-enkazi-gece.jpg` | 2576x1571 (1.64) | izometrik (40°) | evet | evet | `heat`, `rottenDeck`, `night` | taşı | pilot ızgara (35×18, taslak) |
| `col-kanyon-nehri` | col | `col/col-kanyon-nehri.jpg`<br>`col/col-kanyon-nehri-gece.jpg` | 2576x1571 (1.64) | eğik (45°) | hayır | evet | `heat`, `flashFlood`, `night` | taşı | pilot ızgara (35×18, taslak) |
| `col-sutun-harabesi` | col | `col/col-sutun-harabesi.jpg`<br>`col/col-sutun-harabesi-gece.jpg`<br>+ 2 alt durum görseli | 2576x1571 (1.64) | izometrik (40°) | evet | evet | `heat`, `night` | taşı | pilot ızgara (35×18, taslak) |
| `col-vaha` | col | `col/col-vaha.jpg`<br>`col/col-vaha-gece.jpg` | 2576x1571 (1.64) | eğik (45°) | evet | evet | `heat`, `wormAmbush`, `night` | taşı | pilot ızgara (35×18, taslak) |
| `yeralti-nehri` | col | `col/col-yeralti-nehri.jpg` | 2576x1571 (1.64) | eğik (60°) | hayır | evet | — | taşı | pilot ızgara (35×18, taslak) |
| `derinlikler-isinlanma-salonu` | derinlikler | `derinlikler/derinlikler-isinlanma-salonu.jpg` | 2571x1568 (1.64) | eğik (55°) | evet | hayır (yeni) | — | yeni harita; lav köprüsü; düğümü Serüven aşamasında | pilot ızgara (35×18, taslak) |
| `derinlikler-kripta-buz` | derinlikler | `derinlikler/derinlikler-kripta-buz.jpg` | 2528x1696 (1.491) | eğik (60°) | evet | hayır (yeni) | — | YENİ: kayma bulmacası, ayrı 18×11 ızgara, çukurda DEX kurtulma + alt kat | pilot ızgara (18×11, taslak) |
| `derinlikler-kripta-donen-zemin` | derinlikler | `derinlikler/derinlikler-kripta-donen-zemin.jpg` | 2496x1664 (1.5) | dik (70°) | evet | hayır (yeni) | — | YENİ: tek yönlü portal bulmacası (19 portal) | pilot ızgara (35×20, taslak) |
| `derinlikler-kripta-galeri-a` | derinlikler | `derinlikler/derinlikler-kripta-galeri-a.jpg` | 2528x1696 (1.491) | dik (70°) | evet | hayır (yeni) | — | karar yok (kuyruk tablosunda geçmiyor) | pilot ızgara (52×30, taslak) |
| `derinlikler-kripta-galeri-b` | derinlikler | `derinlikler/derinlikler-kripta-galeri-b.jpg` | 2528x1696 (1.491) | dik (70°) | evet | hayır (yeni) | — | karar yok (kuyruk tablosunda geçmiyor) | pilot ızgara (52×30, taslak) |
| `derinlikler-kripta-kaya-yuvarlama` | derinlikler | `derinlikler/derinlikler-kripta-kaya-yuvarlama.jpg` | 2528x1696 (1.491) | eğik (60°) | evet | hayır (yeni) | — | YENİ: yuvarlanan kaya (önce ETKILESIM ve `rockRoll` kontrolü) | pilot ızgara (35×20, taslak) |
| `derinlikler-kripta-sahte-duvarlar` | derinlikler | `derinlikler/derinlikler-kripta-sahte-duvarlar.jpg` | 2528x1696 (1.491) | dik (70°) | evet | hayır (yeni) | — | karar yok (kuyruk tablosunda geçmiyor) | pilot ızgara (52×30, taslak) |
| `derinlikler-lav-salonu` | derinlikler | `derinlikler/derinlikler-lav-salonu.jpg` | 2624x1600 (1.64) | eğik (55°) | evet | evet | `trap`, `lavaEdge`, `floorLink`, 5 nesne, hedef | taşı; `mora-oldu` kapısı Serüven aşamasında | pilot ızgara (35×18, taslak) |
| `derinlikler-magara-karakol` | derinlikler | `derinlikler/derinlikler-magara-karakol.jpg` | 2592x1632 (1.588) | eğik (45°) | hayır | evet | `trap`, `darkness`, `floorLink`, 8 nesne, hedef | taşı | pilot ızgara (52×28, taslak) |
| `derinlikler-mantar-magarasi` | derinlikler | `derinlikler/derinlikler-mantar-magarasi.jpg` | 2592x1632 (1.588) | eğik (65°) | hayır | evet | `trap`, `darkness`, `floorLink`, 1 nesne, hedef, yüzey | taşı | pilot ızgara (52×28, taslak) |
| `derinlikler-mezar-labirenti` | derinlikler | — | — | — | — | evet | `trap`, `darkness`, `floorLink`, 6 nesne, hedef, yüzey | — | kapsam dışı (3D'de kalır) |
| `isinlanma-salonu` | volkan | `volkan/volkan-portal-salonu.jpg` | 2528x1696 (1.491) | eğik (50°) | hayır | evet | `lavaEdge`, `climb`, 4 nesne, hedef | taşı (lav animasyonu hazır) | pilot ızgara (35×18, taslak) |
| `kanyon-koprusu` | volkan | `volkan/volkan-kopru.jpg` | 2528x1696 (1.491) | eğik (45°) | hayır | evet | `lavaEdge`, `climb`, 3 nesne, hedef | taşı (lav animasyonu hazır) | pilot ızgara (35×18, taslak) |
| `lav-tapinagi` | volkan | `volkan/volkan-tapinak.jpg` | 2528x1696 (1.491) | eğik (45°) | hayır | evet | `lavaEdge`, `climb`, 2 nesne, hedef | taşı (lav animasyonu hazır) | pilot ızgara (35×18, taslak) |
| `volkan` | volkan | `volkan/volkan-boss.jpg` | 2528x1696 (1.491) | eğik (50°) | hayır | evet | `lavaEdge`, `eruption`, `lavaRise`, `lavJump`, `sleepingDragon`, `lairEruption` | taşı; görünen ad "Lav Adaları" → "Lav Gölü" | pilot ızgara (25×12, taslak) |
| `volkan-hazine` | volkan | `volkan/volkan-hazine.jpg` | 2528x1696 (1.491) | eğik (45°) | hayır | hayır (yeni) | — | yeni harita: portal (K53), hazine terası yüksekliği, iki köprü girişi, iskelet ve sütun engeli | pilot ızgara (35×20, taslak) |
| `volkanik-demirhane` | volkan | `volkan/volkan-demirhane.jpg` | 2528x1696 (1.491) | eğik (45°) | hayır | evet | `lavaEdge`, `climb`, 8 nesne, hedef, yüzey | taşı (lav animasyonu hazır) | pilot ızgara (52×28, taslak) |
| `hapishane-dis-halka` | hapishane | — | — | — | — | evet | `pitFall`, `darkness`, 2 nesne, 1 grup, hedef | taşı | görsel yok |
| `hapishane-hucre-platformu` | hapishane | — | — | — | — | evet | `darkness`, 6 nesne, 1 grup, hedef | taşı | görsel yok |
| `hapishane-iskele` | hapishane | — | — | — | — | evet | `darkness`, 2 nesne, 1 grup, hedef | taşı | görsel yok |
| `hapishane-mudur-kulesi` | hapishane | — | — | — | — | evet | `darkness`, 2 nesne, 1 grup, hedef | taşı | görsel yok |
| `ada` | deniz | `deniz/deniz-ada.jpg`<br>`deniz/deniz-ada-gece.jpg` | 2480x1664 (1.49) | dik (70°) | evet | evet | `deepWater` | taşı; kıyı/kayalık/plato yükseklik katmanı YENİ (yalnız veri) | pilot ızgara (35×20, taslak); görseli eksik: firtina |
| `deniz-acik` | deniz | `deniz/deniz-acik-su-alti-gece.jpg`<br>`deniz/deniz-acik-su-alti-gunduz.jpg` | 2480x1664 (1.49) | yandan kesit (görsel 25°) | evet | hayır (yeni) | — | ERTELENDİ (ACIK-DENIZ-DURUM.md) | pilot ızgara (15×8, ertelendi) |
| `gemi` | deniz | `deniz/deniz-gemi.jpg` | 2480x1664 (1.49) | eğik (55°) | evet | evet | `climb`, `deepWater`, `swell` | taşı: `floorLink`, çürük güverte, derin su; ambar su basması YENİ bağlama | pilot ızgara (25×12, taslak); görseli eksik: firtina |
| `dungeon` | yeralti | — | — | — | — | evet | `trap`, `darkness`, `highGround`, `stairwellFall`, `stairShove`, `conveyor`, `hiddenTrap`, `loot`, 1 nesne | taşı | görsel yok |
| `magara` | yeralti | — | — | — | — | evet | `darkness` | taşı | görsel yok |
| `magara-genis` | yeralti | — | — | — | — | evet | — | taşı | görsel yok |
