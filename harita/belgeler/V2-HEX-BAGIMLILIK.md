# V2 hex koordinatı bağımlılıkları (Görev V2-HARITA-INCELEME)

Yalnız ölçüm; hiçbir dosya değişmedi, karar verilmedi. Tarih 2026-12-05, dal `birlesik`. Harita başına tablo `V2-HARITA-ENVANTER.md` ve `v2-harita-envanter.csv`.

Bağlam: v2'de hex küçülür (Medium ≈ 3 hex, fare 1 hex), haritalar 50–59° kamerayla yeniden üretilir. Bugün her harita `orientation: flat-top`, `offset: odd-q`, `hexFeet: 5`; bir yaratık (multiHex kapalıyken) tek hex. Aşağıdaki her kalem, ızgara değişince elle ya da betikle yeniden üretilmesi gereken bir şeydir.

**En önemli tek bulgu:** harita JSON'undaki `hexFeet: 5` alanı yükleyicide kopyalanır (`src/map/maps.ts:429`) ama motorda hiçbir yerde okunmaz. "1 hex = 5 ft" kuralı kodun içine dağılmış hâlde: 32 dosyada 50 yerde `ft / 5`, 82 dosyada 163 yerde hex ile ilgili satırda `* 5`, 70 dosyada 188 yerde `distance(...)`/`gap(...)` sayı sabitiyle karşılaştırılıyor (§c). Tek bir dönüşüm noktası yok.

## a) Harita JSON'unda (57 dosya, 92 varyant)

Sayılar bütün haritaların toplamı; bir koordinat = `[sütun, satır]` çifti (1 tabanlı; yükleyici 0 tabanlıya çevirir. 0 tabanlı yazılan yalnız varyant `dikey.*`).

| alan | nerede | kaç harita | adet | not |
|---|---|---|---|---|
| `tiles` | kök | 57 | 14 319 hex | Her harfin anlamı `src/map/terrain.ts`. |
| varyant `tiles` | varyant | 3 varyant | 315 hex | dag/kis, dungeon/merdiven-yuruyen, dungeon/hazine. |
| `heights` | kök | 9 | 1 953 hex | Tiles boyutunda ızgara; buzul-acik/kamp/kayalik/tapinak, dag-karakol/kayalik/kopru/nobetci, kale-taht-salonu. |
| `ramps` | — | 0 | 0 | Şemada var, hiçbir haritada kullanılmıyor. |
| `startZones.*.hexes` | kök | 53 | 1 196 koordinat | 4 harita yalnız `colRange` (sütun aralığı) kullanıyor: o da ızgaraya bağlı. |
| varyant `startZones` | varyant | 3 | 70 | |
| `objects[].at` | kök (+1 varyant) | 27 (+1) | 97 (+1) | 26 nesne türü; en sık brazier 15, powderKeg 12, chest 11. |
| `groups[].hexes`, `route` | kök | 5 | 148 | Uyuyan grup alanları ve devriye rotası. |
| `goals` (`hexes`, `options[][].hexes`) | kök | 14 | 39 | reach/protect hedef altıgenleri. |
| `surfaces[].hexes` | kök | 3 | 37 | Başlangıç yüzeyleri. |
| `rules[]` içinde | varyant | 48 | 348 | `hex`, `hexes`, `at`, `lights`, `groups[].hexes`, `from/to`, `bridges`, `tents`, `trees`, köprü/çadır/ağaç bağları, `floorLink` hedefleri, tuzak listeleri (`trap`, `hiddenTrap`, `vineTrap`). |
| `effects[].points` | varyant | 9 | 29 | Hareketli efekt katmanı noktaları (görsel). |
| `dikey.odalar[].altigenler` | varyant | 2 (kale-avlu, kale-baskini) | 28 | `"q,r"` dizgesi biçiminde. |
| `dikey.tavanBolge[].dikdortgen` | varyant | 2 | 2 dikdörtgen | `[q0, r0, q1, r1]`. |
| `dikey.harfFt`, `surUstu`, `yuzey` | varyant | 34 varyant | — | Harf tablosu ezmesi; koordinat yok ama "bir harf = bir hex'in tamamı" varsayımına bağlı. |
| `tavanFt` | varyant | 16 varyant | — | Koordinatsız. |
| `hide` | kök | 57 | — | Yalnız harf kuralları (`terrain`, `adjacentTo`, `cover`); `adjacentTo` "bitişik hex" kavramına bağlı. |
| ışık yarıçapları | `rules` | 39 harita | 40× `lightRadiusHexes` (1–4), 20× `brightRadiusHexes`/`dimRadiusHexes` (2, 6 / 1, 6), 13× `darkvisionHexes` 12, 13× `unlitSightHexes` 3–4, `tileLightRadiusHexes` | Değerler **hex** cinsinden yazılmış (§c-2). |
| diğer kural parametreleri (hex) | `rules` | — | `rangedDisadvantageBeyondHexes` 3–4 (5), `visibilityHexes` 6–8 (3), `speedHexes` 6 (sivil, 3), `radiusHexes` 2–4 (4), `spreadHexes` 4 (2), `downwindRangeHexes` 2 (2), `dcPerExtraHex` 2 (2), `moveCostPerHex` 3 (1) | Hepsi hex sayısı. |
| kapı / çıkış | `tiles` | — | `o`/`O` harfi | Kapı ayrı alan değil, zemin harfi; çıkış hex'leri Serüven'de parti başlangıç hex'lerinden türetilir (`src/app/seruvenBattle.ts:112`). |
| çok katlı | `rules` `floorLink` | 2 | derinlikler-magara-karakol ↔ derinlikler-mezar-labirenti | `dikey.katlar` hiçbir haritada yok (yalnız fikstür `src/map/fixtures/katliBina.ts`). |

Harita kimlikleri ve görsel adları ızgaradan bağımsızdır; `id`, `bolge`, `gorsel`, `name` korunabilir.

## b) JSON dışı veride

### Harita üretici betikleri

| betik | haritalar | elle düzeltme | not |
|---|---|---|---|
| `scripts/col-haritalar.py` | col-gemi-enkazi, col-kanyon-nehri, col-sutun-harabesi, col-vaha | `harita/col/duzeltme/*.json` (4) | Zemin görselin ızgarasından elle okunmuş hex listesi. |
| `scripts/derinlikler-haritalar.py` | derinlikler-* (4) | `harita/derinlikler/duzeltme/*.json` (4) | |
| `scripts/k27b-haritalar.py` | batak-*, buzul-*, dag-karakol/kayalik/kopru/nobetci (12) | `harita/{bataklik,buzul,dag}/duzeltme/*.json` (12) | Klasik `bataklik`, `dag`'a da dokunur. |
| `scripts/orman-haritalar.py` | orman-heykel-golu, -magarasi, -kemik-acikligi, -oduncu-kampi, -ork-kampi | `harita/orman/duzeltme/*.json` (5) | Betik başı: "görselin koordinatlı ızgarasından elle okunan altıgenler". |
| `scripts/sefer-haritalar.py` | isinlanma-salonu, lav-tapinagi, kanyon-koprusu, volkanik-demirhane | — | |
| `scripts/k32-yeralti-nehri.py` | yeralti-nehri | — | 2026-11-03 aynalama `migrateFlippedMaps`. |
| `scripts/k34a-yerlesim.py` | kale-onu, kale-ic-avlu, kale-taht-salonu, kasaba-han, beyaz-sehir-dis-kapi, beyaz-sehir-saray-avlusu | — | |
| `scripts/k35-kasaba.py` | kasaba-demirci-tapinak, kasaba-lagim | — | |
| `scripts/k36-hapishane.py` | hapishane-* (4) | — | |
| üretici yok (elle) | kale-avlu, kale-baskini, orman-yolu, magara-genis (Görev H2/KB) ve klasik 15×7: col, dag, bataklik, ada, gemi, orman, sehir-meydani, taverna, volkan, dungeon, magara | — | v2'de sıfırdan yazılmalı ya da yeni üretici gerekir. |

Ardından çalışan ve koordinat yazan sonradan işleyiciler (sıra önemli): `k17-yukseklik.py` ve `k26b-yukseklik.py` (`heights`), `k18-kat-merdiveni.py` (floorLink, iki derinlikler haritası), `k22-col-mekanikler.py` (çöl kuralları, `col-haritalar.py`'den sonra), `k26-mekanikler.py`, `k28b-mekanikler.py` (buzul/dağ/bataklık kuralları ve nesneler), `k67b-isik.py` (ışık yarıçapları, idempotent), `k71-dikey.py` (35 harita dikey ezmesi, idempotent, sonunda `k72-tavan-bolge.py`'yi çağırır), `k72-tavan-bolge.py` (17 harita oda/tavan bölgesi, idempotent; kullanıcı onaylı bölgeler `ONAYLI_BOLGE`). Betiklerin hepsi bugünkü hex ızgarasını varsayar; metninde "idempotent" diye işaretli harita betiği yalnız 3 (`k67b-isik.py`, `k71-dikey.py`, `k72-tavan-bolge.py`); diğerlerinin yeniden çalıştırıldığında elle eklenen alanları koruyup korumadığı ölçülmedi. `npm run harita-zemin` (`scripts/harita-zemin.ts`) görselden zemin önerisi üretir ve `harita/_ortak/zemin-renkleri.json` renk tablosunu kullanır: v2 ızgarası için yeniden kullanılabilecek tek otomatik araç bu.

### Diğer veri dosyalarında savaş ızgarası koordinatı

| dosya | alan | adet | taban | not |
|---|---|---|---|---|
| `data/yerlesim.json` | `haritalar[].kapilar[].hexes`, `girisler.<hedef>` | 47 + 122 = 169 | 1 tabanlı | Yerleşim haritaları arası kapı/giriş hex'leri. |
| `data/seruven.json` | `nodes[].kapilar[].hexes`, `girisler.*` (Hapishane), `baglantilar[].uclar.a/b` (Yeraltı nehri) | 9 + 36 + 16 = 61 | 1 tabanlı (`src/journey/seruven.ts:43`, `:54`) | |
| `data/seferler.json` | `nodes[].giris`, `hedef.cikis`, `hedef.list[].options[][].hexes` | 10 + 3 + 3 = 16 | 1 tabanlı (dosya notu) | |
| `data/hapishane.json` | `mahkum.hucre`, `hucreArkadasi.yer` | 2 | | |
| `data/efekt-baglama.json` | `su.ekle.<harita>`, `su.haric.<harita>` | 91 (orman-heykel-golu 46, col-vaha 17, orman-oduncu-kampi 16, batak-cukur 10, kale-onu 2) | 1 tabanlı (`src/ui/fx/fxPlan.ts`) | Su efekti katmanı; ayrıca `kiyiUzaklik` 2, `enCokYaricap` 2 hex. |

Toplam JSON dışı savaş koordinatı: **339**. Hepsi 1 tabanlı, harita JSON'u da. Alan alan katalog: `data/v2-koordinat.json` (`npm run v2-koordinat`).

### Izgaradan bağımsız (yeniden yapılmaz)

- Serüven düğüm koordinatları `data/seruven.json` `x/y` (0–1, kıta sayfa resmine oransal) ve `boyut`.
- Dünya haritası `data/harita/dugum-eslesme.json` (dünya pikseli), `yurume-izgara.json`, `bolge-izgara.json` (dünya ızgarası, savaş ızgarası değil).
- Şehir görünümü `data/sehir-gorunum.json` (0–1), kıta ızgarası `data/kita-izgara.json` (A–L × 1–6).
- `data/ses.json` `maps` ve `efekt-baglama.json` `su.havuzHaritalari/denizHaritalari` (yalnız kimlik).
- `data/kural-kontrol.json` anahtar kimlikleri; ancak parametrelerinden `rangeBonusHexes` 1 ve `radius` 1 hex cinsinden.

## c) "Altıgen sayısı" olarak yazılmış sabitler

Ayrım: **ft'den türetilen** (ft değeri saklanır, kullanırken `/ 5` ile hex'e çevrilir) v2'de dönüşüm katsayısı tek yerde değişirse doğru kalır; **hex olarak yazılmış** sabit v2'de anlamını kaybeder (ör. 12 hex = bugün 60 ft, v2'de ≈ 20–35 ft).

### c-1. Kodda ft → hex dönüşümü (ft'den türetilmiş; katsayı her yerde elle `5`)

- `ft / 5` ile çevirme: 32 dosyada 50 yer (en çok `src/sim/matris/buyu.ts` 5, `src/battle/monsterAbilities.ts` 4, `spells.ts` 4, `reduce.ts` 3, `ai.ts` 2, `katalog109Faz.ts` 2, `summons.ts` 2, `cloud.ts` 2, `ai/k73a.ts` 2, `MapBattle.tsx` 2; birer: `rules/area.ts`, `areaAttack.ts`, `zones.ts`, `altitude.ts`, `leash.ts`, `boss.ts`, `ui/hud.ts`, `ui/hazardLayer.ts`, `ui/fx/fxPlan.ts`, `celestial.ts`, `features.ts`, `apex.ts`, `possession.ts`, `objectMotion.ts`, `imzaHarita.ts`, `telekinesis.ts`, `paket/index.ts`, `paket/p113.ts`, `ai/b94.ts`, `karar101Surum.ts`, `sim/matris/saldiri.ts`, `sim/matris/girdap.ts`).
- hex → ft `* 5` (hex/mesafe/yarıçap geçen satırlarda): 82 dosyada 163 yer (en çok `monsterAbilities.ts` 12, `ai.ts` 9, `boss.ts` 9, `spells.ts` 6, `danceLights.ts` 5, `apex.ts`, `imza54.ts`, `paket/index.ts` 4'er).
- Ortak dönüşüm işlevi yok; `hexFeet` okunmuyor.

### c-2. Kodda hex olarak yazılmış sabitler (v2'de kırılır)

| dosya | sabit | değer | ft karşılığı bugün |
|---|---|---|---|
| `src/rules/footprint.ts` | boyut → ayak izi | T/S/M 1, L 3, H 7, G 19 hex | v2 kararıyla doğrudan çelişir (Medium 3, fare 1) |
| `src/map/terrain.ts:71` | `e` kristal `light.radiusHexes` | 4 | 20 ft |
| `src/battle/maprules.ts:531` | gece `darkvisionHexes`, `unlitSightHexes` | 12, 2 | 60 ft, 10 ft |
| `src/battle/danceLights.ts:18` | `DANCE_LINK_HEXES` | 4 | 20 ft |
| `src/battle/objects.ts:317` | barut fıçısı `radiusHexes` (`data/nesneler.json`) | 2 | 10 ft |
| `src/battle/maprules.ts:333` | sarmaşık `radiusHexes` | veriden | |
| `src/battle/cloud.ts:100` | bulut `radiusHexes` | 0 (taban) | |
| `src/battle/types.ts` | `SpellZone.radius`, `leash.radius`, `cloud.radiusHexes` | hex | Çapalı alanlar (Flaming Sphere, ruh sürüsü, aura) |
| `distance()/gap()` karşılaştırmaları | 70 dosyada 188 yer | `<= 1` 71, `> 1` 36, `=== 1` 25, `!== 1` 15 (bitişiklik = 5 ft); `<= 12` 12 (60 ft), `<= 6` 6 (30 ft), `<= 2` 6, `<= 10` 2, `<= 5` 2, `<= 4` 1 | En çok `ai.ts` 42, `imzaAi.ts` 10, `monsterAbilities.ts` 9, `MapBattle.tsx` 9, `terraform.ts` 5, `forced.ts` 5, `spells.ts` 5. Bitişiklik `=== 1` v2'de "5 ft içinde" ile aynı şey değildir. |
| `src/ui/mapView.ts:37–38` | `COLS = 15`, `ROWS = 7` | standart pencere | Kamera penceresi ≈ 15×7 hex (`src/ui/camera.ts` yorumu) |
| `src/map/mapArt.ts:14–15` | `HEX_HALF_W = 1280/23`, `HEX_H = 715/7.5` | piksel | Görsel boyutu ↔ ızgara eşlemesi (1280×715 = 15×7) |
| `src/ui/camera.ts:19` | `MIN_HEX_PX` | 44 px | Mobil okunabilirlik eşiği |
| `data/token-sizes.json` | `okunabilirlik.darEkranAltigenPx` | 56 px | |
| `data/token-sizes.json` | jeton ölçeği | hex genişliği çarpanı (1 = Medium) | v2'de Medium 3 hex |

### c-3. Veride hex olarak yazılmış sabitler (v2'de kırılır)

| dosya | alan | değer(ler) |
|---|---|---|
| `harita/*/*.json` rules | `lightRadiusHexes` (40), `brightRadiusHexes`/`dimRadiusHexes` (20+20), `darkvisionHexes` (13), `unlitSightHexes` (13), `rangedDisadvantageBeyondHexes` (5), `radiusHexes` (4), `visibilityHexes` (3), `speedHexes` (3), `spreadHexes`, `downwindRangeHexes`, `dcPerExtraHex`, `moveCostPerHex`, `tileLightRadiusHexes` | §a tablosu |
| `data/stealth.json` | `rangeHexes`, `radiusHexes` | 6, 3 |
| `data/nesneler.json` | `radiusHexes` | 2 |
| `data/spells-69.json` | `maxHexes` (Fire Storm 40, Forcecage 19), `widthHexes` | 40/19, 2 |
| `data/imza.json` | `enCokHex`; aura `radius` | 3; 6 (hex, `SpellZone.radius`) |
| `data/katalog-gucler.json` | aura `radius` | 2, 3, 6, 12, 18 (üretici `scripts/katalog-gucler.py` ft'yi hex'e çevirip yazmış) |
| `data/summons.json` | `zoneRadius` | 1, 2 |
| `data/girdap.json` | `tabanYaricap`, `azamiYaricap`, `bantAltigen` | 2, 5, 2 |
| `data/nesne-hareket.json` | `yaricap` | 1 |
| `data/derin-su.json` | kıyı eşiği | 3 hex |
| `data/efekt-baglama.json` | `su.kiyiUzaklik`, `enCokYaricap` | 2, 2 |
| `data/yapay-zeka.json` | `k73a.surMesafe`, `k73e.tehditMenzil` | 4, 24 |
| `data/yz-roller.json` | `isikBuyuleri.uzaklik`; rol uzaklıkları (`yakalanan` 6, `kosucu` 6, `hukumlu` 3, `vex` 1, `sahipKoruma` 2) | 12 |
| `data/kural-kontrol.json` | `rangeBonusHexes`, `radius` | 1, 1 |
| `data/sim-boss.json` | `kagit:hex` (boss kimliği, ızgara değil) | — |

Belirsiz birim (adına bakarak karar verilemedi, kod okunmadı): `data/imza.json` `mesafe` 10/20 (büyük olasılıkla ft, itme mesafesi). Bunun dışındaki 1 741 ft alanı (`...Ft`, `speed`, `range` vb.) ft'den türetilir.

## d) Test altınları ve regresyonlar

- `src/sim/*Regresyon.test.ts` (45 dosya) ve `*Duvar.test.ts` (5) altın imzaları savaş kaydından üretilir; harita ızgarası, başlangıç hex'leri ve yapay zekâ yer seçimi imzaya girer. Izgara değişirse **hepsi** yeniden alınmalı (karşılaştırma tabanı yok olur).
- Bu testlerin kullandığı haritalar (18): `col` (senaryo col), `kale-avlu` (kale, kale-avlu-savunma), `magara`, `orman` (40+ dosyanın ortak dörtlüsü); `kale-baskini`, `kanyon-koprusu`, `volkanik-demirhane` (alevYayilma); `orman-ork-kampi`, `orman-kemik-acikligi`, `col-vaha`, `derinlikler-magara-karakol` (srdD2); `kale-ic-avlu`, `hapishane-dis-halka`, `kasaba-han` (5 Duvar testi); `volkan`, `dag-kayalik`, `buzul-kayalik`, `dag-karakol` (bossDenge).
- Altın JSON'ları: `src/sim/boss-denge-altin.json`, `bossEsya113-altin.json` (col haritası), `mc3-altin.json`, `yz114-altin.json`, `yz119-altin.json`, `yz121-altin.json` (senaryolar col/kale/magara/orman). İmzaların içinde koordinat yok ama değerleri ızgaraya bağlı.
- Harita veri testleri: `src/map/maps.test.ts`, `genis.test.ts`, `hs1.test.ts`, `colPaket.test.ts`, `k27bPaket.test.ts`, `kaleBaskini.test.ts`, `volkan.test.ts`, `mapArt.test.ts`, `effects.test.ts` (koordinat ve harf sayıları sınıyor).
- Fikstürler `src/map/fixtures/`: `yukseklikSahnesi.ts` (`heightScene.test.ts`, `K26_TOHUM`), `katliBina.ts` (K72), `eskiVolkan.ts` (eski volkan ızgarası). Elle yazılmış hex ızgaraları.
- `npm run check:harita` (`scripts/kara-ekran.mjs`) bütün `harita/*/*.json` varyantlarını gezer; ızgaraya değil görsel + kameraya bağlı (bu görevde çalıştırılmadı, kullanıcı kararı).
- Kural sürümü: eski kayıtlar/replay eski ızgarayla oynatılır (`replay` olay listesindeki hex koordinatlarını taşır). v2 ızgarası eski kayıtları açamaz; kayıt sürümü `LOADABLE_VERSIONS` (3–31) ile ilişkisi kullanıcı kararı.
