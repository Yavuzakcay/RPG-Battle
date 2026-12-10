# KRIPTA-PLAN: Kripta Kompleksi ve Vagon savaşı — mevcut sistem eşlemesi (yalnız plan, kod yok)

Tarih: 2026-12-06. Taban `origin/birlesik` (kural sürümü 125, kayıt sürümü 34). Bu belge hiçbir mekanik eklemez; her
oda/öğe için "mevcut sistem yeter" ya da "yeni mekanik gerekir" kararını, maliyeti ve en ucuz alternatifi verir.
Derinlikler harita JSON'larına ve görsellerine dokunulmaz; Kripta yeni haritalarla gelir.

## 0. Yerleşim ve akış

Derinlikler sayfasında Karakol / Vagon İnişi ile Mantar Mağarası arasına 3 katlı labirent:

- **Kat 1:** Ana Kripta, Galeri A, Galeri B, Dönen Zemin, Sahte Duvarlar.
- **Kat 2:** Galeri C, Galeri D, Karanlık Galeri, Buz Kripta, Kaya Yuvarlama.
- **Kat 3 (Bodrum):** Bodrum, Mühür Odası. Mühür Odası çıkışı Mantar Mağarası'na gider.
- Kat dağılımı öneridir; doğru yol katlar arasında iner: Ana Kripta → Galeri A → Dönen Zemin → Sahte Duvarlar → Karanlık Galeri →
  Kaya Yuvarlama → Mühür Odası.
- Yanlış yollar (Galeri B–D, Bodrum, Buz Kripta) döngüye ya da çukura çıkar ve geri getirir.

### Ölçek seçimi

- **Seçenek 1 — oda = Serüven düğümü:** her oda ayrı düğüm ve ayrı harita; odalar arası `kapilar` (Hapishane deseni,
  `seruven.ts` `kapilar`/`girisler`); kaybolma hissi düğüm haritasında gizli (`bayrak`) düğümlerle.
- **Seçenek 2 — kat = tek savaş haritası:** bir katın odaları tek geniş haritada (31×17); katlar arası `floorLink`/`change_floor`.

**Öneri:** Kat = harita (3 harita, her biri 31×17) + odalar arası Serüven düğümü yok. Bir kat içinde odalar kapı, gizli duvar
ve tuzaklarla ayrılır. Katlar arası `change_floor`. Gerekçe: labirentin hissi tek savaş içinde gezinmede oluşur. Düğüm
modelinde her oda bir yükleme ekranı olur; bu kaybolmayı değil kesintiyi hissettirir.

## 1. Ortak sistem eşlemesi

| Sistem | Kripta'da kullanım | Karar | Not / maliyet |
|---|---|---|---|
| `floorLink` / `change_floor` (`src/battle/floors.ts`, sürüm 15) | Kat 1 ↔ 2 ↔ 3 | **Yeni mekanik gerekir (küçük)** | Ayrıntı aşağıda |
| `linkSession` / `bayrak` (`seruvenBattle.ts`, `seruven.ts`) | Kripta girişi (Karakol/Vagon İnişi'nden) ve çıkışı (Mantar Mağarası) | **Yeter** | Ayrıntı aşağıda |
| `hiddenObjects` (global, sürüm 10) | Sahte duvar, gizli kol, ipucu yazıtı, gizli sandık | **Yeter** (kapı nesnesiyle) | Ayrıntı aşağıda |
| `goals` (veya / destroy / fail) | Mühür Odası çıkışı; Vagon savaşı | **Yeter** | Ayrıntı aşağıda |
| `objectMotion` (global, sürüm 24) + `rockRoll` (sürüm 8) | Kaya Yuvarlama | **Kısmen yeter** | Kayayı çukura indirmek yeni |
| `pitFall` (zemin `C`, sürüm 11) | Buz Kripta ve Kaya Yuvarlama çukurları | **Yeter** | 1d6 + tur kaybı; uçan muaf |
| `thinIce` / `crackedIce` (sürüm 8/12) | Buz Kripta | **Yeter** (çatlak buz); kayma yeni | Ayrıntı aşağıda |
| `gateLever` (sürüm 12) | Mühür Odası kapısı, galeri parmaklıkları | **Yeter** | Yerinde dolu kapıyı kapatmaz |
| `conveyor` (zemin `Y`, sürümsüz) | Dönen Zemin ok plakaları | **Kısmen yeter** | "Dönme" yeni |
| `darkness` / ışık | 4 altıgen görüş | **Yeter** | Hatırlama yeni (yalnız arayüz) |
| Survival "iz" ipucu | Doğru yolun izi | **Yeni mekanik gerekir** | En ucuzu gizli nesne |

### `floorLink` / `change_floor`

- Bir harita yalnız **bir** `floorLink` taşır (`ruleOf` ilkini alır), ama `state.floors` istediği kadar kat saklar.
- **Sorun:** Kat 2 hem 1'e hem 3'e bağlanamaz.
- **Yeni mekanik:** `floorLink` dizisi ya da kuralda `links: [...]`.
- **Maliyet:**
  - Dosyalar `floors.ts` (`changeFloorProblem` ve hedef seçimi `at` altıgenine göre; ≈20 satır) ve `kural-kontrol.json` açıklaması.
  - Yeni kural sürümü (126) şart değil: tek bağlantılı haritalar aynen çalışır, çoklu bağlantı yalnız yeni haritada var. Yine de tutarlılık için `surum: 126` alanı önerilir.
  - Replay: eski kayıtlarda değişmez.
- **En ucuz alternatif:**
  - Kat 2'yi iki haritaya bölmek (2a: 1'den iner, 2b: 3'e iner). 2a ↔ 2b arasını Serüven `kapilar` ya da bağlantı yapar.
  - Kod sıfır. Bedeli: 2a → 2b geçişi bir savaş sonu/başıdır; düşmanlar ve yüzeyler taşınmaz.

### `linkSession` / `bayrak`

- Giriş: Karakol (ya da Vagon İnişi) düğümünden Kripta Kat 1'e normal Serüven düğümü (`requires`).
- Çıkış: Mühür Odası kazanılınca Mantar Mağarası düğümü açılır (`requires: ["kripta-muhur"]`).
- "Gizli yolu bulan geri dönüşte sınavsız geçer" istenirse `SeruvenLink.bayrak` (yeraltı nehri deseni) yeter: bayrak `hiddenObjects` nesnesinin `flag`'inden gelir.

### `hiddenObjects`

- Nesnede `gizli`, `bulDc`, `flag`. Bitişikken ya da tur başında pasif Algıyla bulunur.
- Bulununca nesne görünür ve kullanılabilir olur (`object_changed.found`).
- Sahte duvar = gizli `door` nesnesi. Duvar altıgeninde durur; kapı kapalıyken engel, bulunup açılınca geçit.

### `goals`

- `veya` (`options: Goal[][]`), `destroy` (`objectId`, nesne 0 HP'de silinince tamam) ve `defeat` (`ids` ile seçili yaratıklar) var.
- `fail` türleri: `rounds`, `civilians`, `object`, `down`, `alarm`.
- **Hedef tamamlanınca bayrak yazmaz** (bkz. MORA-BAYRAK.md).

### `objectMotion` + `rockRoll`

- Var olanlar:
  - `rock` nesnesi itilir/fırlatılır (hafif 30 ft; `boulderPile` ağır, itilmez).
  - `boulderPile` "yuvarla" hattında DEX save ile yarım hasar verir (`wilds.ts` `rockRoll`).
- **Yeni olan:** kayanın çukuru (`C`) doldurup zemine çevirmesi.

### `thinIce` / `crackedIce`

- İlk girişte (ağır zırh, `u` komşusu) buz çatlar.
- İkinci girişte DEX save, soğuk hasar, Prone ve `buzlu-su` Restrained.
- **Kayma yok.**

### `conveyor`

- Var olan: `Y` basamağında akışa karşı adım bir altıgen geri kaydırır. Kol (`pull` → `tipped`) durdurur.
- **Yeni olan:** okların yönünün dönmesi (kol çekince akış yönü değişir).

### `darkness` / ışık

- Haritanın `darkness` kuralında `unlitSightHexes: 4` + `lightRadiusHexes` (meşale) + `darkvisionHexes` yeter.
- **Yeni olan:** savaş içi sis/hatırlama yok. Arayüz yalnız şimdiki karanlık/loş altıgenleri gölgeler (`src/ui/mapView.ts:300-312`).

### Survival "iz" ipucu

- Survival yalnız Serüven bağlantı sınavında ve dünya haritası `kontroller`'de var; savaş içinde iz okuma yok.

## 2. Oda oda

Her oda için: ne olur, hangi sistem, karar.

### Ana Kripta (Kat 1, giriş)

- **İçerik:** Varış altıgenleri (Serüven `partyStart`), 3 çıkış (Galeri A doğru, Galeri B yanlış, kapalı demir parmaklık).
  Duvarda okunabilir yazıt ("Okların döndüğü yerde duvar yalan söyler").
- **Sistemler:**
  - `partyStart` (Serüven düğümünde), `darkness` (4 altıgen), yazıt = `plaque` nesnesi (Dağ'dan "oku" eylemi; `sentinelPuzzle` olmadan yalnız not).
  - Parmaklık = `gateLever`'e bağlı kapı.
- **Karar: mevcut yeter.**
  - ⚠ `plaque` yalnız `sentinelPuzzle` kuralıyla anlam taşır. Bulmacasız not için ya kural verisi boş bulmaca ya da Game Master notu.
  - Kod gerekmez, ama metin kaynağı JSON'da olmalı.

### Galeri A (Kat 1, doğru yol)

- **İçerik:** Uzun, dar, ışıksız koridor; iskelet devriyesi; Dönen Zemin'e açılır.
- **Sistemler:**
  - `darkness` (`unlitSightHexes: 4`).
  - Uyuyan/devriye grubu `groups` + `route`/`pause` (S4, K16D), alarm (`alarm.json`).
- **Karar: mevcut yeter.**

### Galeri B (Kat 1, yanlış yol)

- **İçerik:** Ana Kripta'ya döngüyle geri döner; yan odada gizli sandık (ödül, yolu değil).
- **Sistemler:** Harita geometrisi (döngü), `hiddenObjects` (gizli `chest`, `bulDc` 14).
- **Karar: mevcut yeter.**
  - "Kaybolma" hissi için iki koridorun aynı görünmesi harita tasarımı işi, mekanik değil.

### Dönen Zemin (Kat 1, doğru yol)

- **İçerik:** Ok plakalı zemin. Basan bir altıgen kayar (yön okun yönü). Kol çekince oklar 60° döner. Doğru yön Sahte Duvarlar'a götürür.
- **Sistemler:**
  - `conveyor` (`Y` zemini, `flow`, `leverId`): akışa karşı adım geri kayar, kol durdurur.
  - Kayma yönü varyant başına **tek** `flow`.
- **Karar: yeni mekanik gerekir.** İki eksik var:
  - (a) Plaka başına farklı yön.
  - (b) Kol çekince yönün dönmesi.
- **Maliyet:**
  - `conveyor.ts` altıgen başına yön (`flowAt` haritası, ≈30 satır), kol çekiminde `map_note`/`object_changed` ile yön sayacı (reducer ≈10 satır).
  - `conveyor` bugün sürümsüz (kural-kontrol kaydı yok). Yeni alanlar yalnız yeni haritada okunacağı için eski kayıtlar etkilenmez.
  - Yine de reducer'a yeni durum alanı (`map.conveyorTurn`) girdiğinden **kural sürümü 126** önerilir. Replay: eski savaşlarda alan yok, değişmez.
- **En ucuz alternatif (kod sıfır):**
  - Tek `Y` şeridi (`flow` sabit) + tek kol (`leverId`; kural varyant başına bir kol alır): kol akışı durdurur.
  - Bulmaca "okları doğru yöne çevir" yerine "kolu bul, çek, sonra şeritten geç" olur; oklar sabit kalır.

### Sahte Duvarlar (Kat 1, doğru yol)

- **İçerik:** Üç duvar parçasından biri sahte (gizli kapı). Bulununca açılır. İkisi gerçek duvar. Yanlış duvara vuran ses çıkarır (alarm).
- **Sistemler:**
  - `hiddenObjects`: gizli `door` (`gizli: true`, `bulDc: 15`, `flag: "kripta-sahte-duvar"`). Bitişikken ya da pasif Algıyla bulunur.
  - Gürültü alarmı S4 tetiklerinden (`alarm.json` gürültü).
  - Gerçek duvar `crackedWall` (Dağ; yıkılabilir) yerine düz duvar.
- **Karar: mevcut yeter.**
  - Bayrak (`flag`) yazılır → Serüven `s.flags`. Geri dönüşte kısayol düğümü (`bayrak`) açılabilir.

### Galeri C (Kat 2, yanlış yol)

- **İçerik:** Kat 1'den inen merdivenin hemen yanı. Ghoul yuvası, çıkmaz.
- **Sistemler:** `floorLink` varışı (`arrive`), ilk varışta `enemies` (ghoul).
- **Karar:** `floorLink` çoklu bağlantı sorununa bağlı (bkz. §1). Odanın kendisi mevcut sistemle olur.

### Galeri D (Kat 2, yanlış yol)

- **İçerik:** Buz Kripta'ya bağlanır; uzun döngü.
- **Sistemler:** Geometri, `darkness`.
- **Karar: mevcut yeter.**

### Karanlık Galeri (Kat 2, doğru yol)

- **İçerik:** Tamamen karanlık. Meşale 4 altıgen; karanlık görüşsüz parti yalnız meşaleyle görür. Hatırlanan yerler soluk görünür.
- **Sistemler:**
  - `darkness` (`unlitSightHexes: 0–1`, `lightRadiusHexes: 4`, `unseenTargetsUntargetable`, `unseenAttackerAdvantage`). K67 parlak/loş ayrımı (`brightRadiusHexes`/`dimRadiusHexes`, sürüm 51+).
- **Karar:** Görüş mevcut sistemle yeter. **"Soluk hatırlama" yeni** ama yalnız arayüz.
  - Maliyet: `src/ui/mapView.ts` ve harita çiziminde savaş başına görülmüş altıgen kümesi (≈40–60 satır).
  - Küme durumdan türetilir, olay/durum değişmez: kural sürümü yok, replay etkisi yok, kayıt sürümü yok.
  - Taraf başına (parti) görüş birleşimi her komut sonrası arayüzde biriktirilir. Yeniden yüklemede replay'den yeniden hesaplanabilir.
- **En ucuz alternatif:** hatırlama yok. Yalnız 4 altıgen görüş; labirent hissi daha sert ama kod sıfır.

### Buz Kripta (Kat 2, yanlış yol / tuzak)

- **İçerik:** Buzlu zeminde kayma (hareketi bitirince aynı yönde 1–2 altıgen kayar). Ortada çukur. Ağır zırhlı ince buzu kırar.
- **Sistemler:**
  - `thinIce`/`crackedIce`: iki aşamalı kırılma; `u` komşusu gerekir.
  - `pitFall` (`C` zemini: 1d6 + sonraki tur kaybı).
  - `ice` yüzeyi (`data/yuzeyler.json`): zorlu zemin / DEX save Prone, kaydırmaz.
- **Karar: kayma yeni mekanik gerekir.**
  - Maliyet: yeni harita kuralı `iceSlide` (`wilds.ts`, ≈40 satır: yürüyüş sonunda son adımın yönünde boş altıgen boyunca `pushed` `by: 'ice'`; çukura giren `pitFall` alır).
  - `kural-kontrol.json` kaydı, **kural sürümü 126**. Yalnız kuralı taşıyan haritada çalışır; replay etkisi yok.
  - YZ yol bulması kaymayı bilmez: `moveCostFn` risk cezası (≈10 satır) ya da YZ için kayma yok sayılır (⚠).
- **En ucuz alternatif (kod sıfır):**
  - Kayma yerine `ice` yüzeyi (DEX save Prone) + `thinIce` + `pitFall`. Kayma hissi kaybolur, tehlike kalır.

### Kaya Yuvarlama (Kat 2, doğru yol)

- **İçerik:** Çukur (`C`) geçidi kesiyor. Üstteki kaya yuvarlanıp çukura itilirse çukur dolar, geçilir. Yuvarlanan kaya hattındakilere hasar verir.
- **Sistemler:**
  - `rockRoll` (`boulderPile` "yuvarla": hatta DEX save, yarım).
  - `objectMotion` (`rock` itme 30 ft).
  - `pitFall` (çukur).
- **Karar: çukuru doldurma yeni.**
  - Maliyet: `objectMotion.ts`'te kaya `C`'ye girince durur ve `tile_changed` ile zemini `.` yapar (≈15 satır). Kural parametresi `dolgu: true`, kural sürümü 126.
  - `tile_changed` olayı zaten var (Orman `statueEye`, Earthquake). Reducer değişmez.
- **En ucuz alternatif (kod sıfır):**
  - Çukurun üstüne Orman `bridge` nesnesi. Ya da `waterfall`/`statueEye` deseni: gizli kol (`hiddenObjects`) → `tile_changed` ile çukur kapanır.
  - `statueEye` "çöz" eylemi var; yalnız haritanın kural verisinde hedef altıgenler değişir. Kaya hikâyesi görsel/anlatım olur.

### Bodrum (Kat 3, yanlış yol)

- **İçerik:** Kat 2'den çukura düşen buraya iner (düşme). Çıkış merdivenle Kat 2'ye.
- **Sistemler:** `floorLink` (Kat 3 ↔ 2), düşme `fall()`.
- **Karar:**
  - "Çukura düşen alt kata iner" yeni (çukur bugün yalnız hasar + tur kaybı).
  - Maliyet: `pitFall` sonrası `change_floor` benzeri tek kişilik kat değişimi. `floors.ts` bütün partiyi taşır; tek kişi taşıma yeni (≈40 satır + reducer, kural sürümü 126). **Pahalı.**
- **En ucuz alternatif:**
  - Düşen yalnız hasar ve tur kaybı alır (mevcut). Bodruma "çukurdan in" bilinçli geçişle (çukur altıgeni `floorLink` `at`) gidilir.

### Mühür Odası (Kat 3, çıkış)

- **İçerik:** Mühür (HP'li nesne) kırılır VEYA bekçi yenilir; sonra kapı (kol) açılır, çıkış Mantar Mağarası.
- **Sistemler:**
  - `goals`: `{"mode":"any","list":[{"id":"muhur","kind":"destroy","objectId":"muhur"},{"id":"bekci","kind":"defeat","ids":["..."]}]}`.
  - `gateLever` (kapı).
  - `explore` çıkış altıgenleri (`explore_move`). Serüven düğümü kazanılınca Mantar Mağarası düğümü `requires` ile açılır.
  - Mühür = `iceSeal` benzeri ya da `MapObject.hp`'li nesne (`attack_object`).
- **Karar: mevcut yeter.**

## 3. Survival "iz" ipucu

- **İstek:** Doğru yolun girişinde Survival kontrolüyle "iz" görülür.
- **Var olan:** Savaş içinde beceri ile ipucu yok. Survival yalnız Serüven bağlantı sınavında.
- **En ucuz (kod sıfır):** İz = `hiddenObjects` nesnesi (`kind`: görünümsüz not nesnesi, `gizli`, `bulDc` 13).
  - Pasif Algıyla bulunur (Survival değil ⚠). Bulunca bir `map_note` + yön oku görseli.
  - Bedeli: beceri Survival değil Algı.
- **Yeni mekanik (Survival ile):**
  - `hiddenObjects`'a `bulBeceri: "survival"` alanı (pasif değer `10 + Survival`). `hiddenObjects.ts` ≈10 satır.
  - Kural sürümü 126 (yalnız alanı taşıyan nesnede; eski haritalarda yok → replay etkisi yok).
  - Aktif arama (`search` eylemi) isteniyorsa ≈40 satır + komut + YZ yok sayar.

## 4. Vagon savaşı

### Kurgu

- İki vagon yan yana gider. Parti kendi vagonunda, 4 düşman ötekinde.
- **Kazanma:** 4 düşmanı öldür VEYA düşman vagonunun 2 tekerleğini yık.
- **Kaybetme:** Kendi vagonunun 2 tekerleği giderse vagon düşer, son uzun dinlenmeye dönülür.
- **Düşme:** Vagondan tek tek düşen ölür, ceset kaybolur.

### Eşleme

| Öğe | Sistem | Karar | Maliyet / alternatif |
|---|---|---|---|
| Hareket eden vagonlar | Yok (`mounted.ts` yalnız yaratık binek) | **Sahne olarak çöz: mevcut yeter** | Harita sabit: iki vagon platformu, arası ve kenarı `u` (boşluk). Hareket görsel (harita `effects` kaydırma katmanı / arka plan). Gerçek araç fiziği yok (gerekmez). |
| Tekerlekler (HP'li) | `MapObject.hp` + `attack_object` + `object_destroyed` | **Yeter** | 4 nesne: `tekerDusman1/2`, `tekerBiz1/2` (SRD nesne AC/HP veride) |
| 4 düşmanı öldür VEYA 2 tekeri yık | `goals` `veya` | **Yeter** | Taslak: `{"mode":"all","list":[{"id":"zafer","kind":"veya","options":[[{"id":"d","kind":"defeat"}],[{"id":"t1","kind":"destroy","objectId":"tekerDusman1"},{"id":"t2","kind":"destroy","objectId":"tekerDusman2"}]]}]}` (seçenek içi hepsi; ⚠ tam alan adları uygularken `goals.ts` `leafGoals`/`goalsFromData` ile doğrulanmalı). Düz alternatif: `{"mode":"any","list":[defeat, {"mode":"all",…}]}` desteklenmiyorsa `veya` şart. |
| Kendi 2 tekeri giderse düşüş | `goals.fail` `kind: object` | **Kısmen yeter** | `fail` her nesne için ayrı. "İkisi birden" için iki koşul ancak `any` mantığıyla çalışır ⚠ (tek teker gidince kaybedilir). **Yeni:** `fail` için `objects: [...]`, `needed: 2` (`GoalFail.needed` alanı zaten var, `civilians` için). ≈5 satır, kural sürümü 126. **Alternatif:** tek teker nesnesi "aks" (HP iki tekerin toplamı) → mevcut `fail: object` yeter. |
| Kayıpta son uzun dinlenmeye dönüş | Serüven `bozgundaYenidenDene` (yerinde uzun dinlenip aynı düğümü yeniden dener) | **Kısmen yeter** | "Son uzun dinlenme yerine dönüş" yok. **Yeni:** Serüven durumunda `sonDinlenme` (düğüm) + bozgunda `at` oraya (`seruven.ts` ≈20 satır, Serüven olay alanı; savaş kural sürümü yok; Serüven kayıt alanı isteğe bağlı → eski kayıt aynı). **Alternatif:** vagon düğümünün hemen öncesine `dinlenme` düğümü koy; bozgun yeniden deneme zaten oradan devam ediyor gibi hissettirir. |
| Tek tek düşen ölür | `fall()` (`u` boşluğu, itme `forcedMove`, `jump_down`) | **Yeni mekanik gerekir** | Bugün düşme = hasar (+ derinlik). **Yeni:** harita kuralı `abyss` (boşluğa giren ölür: `life: dead` + `pos: null`, ceset kaybolur). `maprules.ts`/`forced.ts` girişinde ≈30 satır, yeni olay ya da mevcut `died` + `exiled` benzeri. Kural sürümü 126. Ölüm save'i atlanır ⚠ (SRD dışı ev kuralı; Feather Fall/uçuş muaf). Replay: yalnız kuralı taşıyan haritada. **En ucuz alternatif:** `u` altıgenlerinin düşme derinliğini çok büyük ver (dikey veri `harfFt`/`tavan`; ör. 200 ft → 20d6). Ölüm büyük olasılıkla, ceset kalır ve yüksek seviyede hayatta kalınır. |
| Ceset kaybolur | `summon_vanished` (`pos: null`, yalnız çağrı), `exiled` | **Yeni** (yukarıdakiyle birlikte) | Ölüyü haritadan kaldırmak bugün yalnız çağrıya özgü. `abyss` kuralı aynı olayda `pos: null` yazar. Diriltme (Revivify) cesetsiz yapılamaz ⚠ |
| Vagonlar arası atlama | `jump` (Long Jump, `u` boşluk) | **Yeter** | Boşluk genişliği 1–2 altıgen; kısa kalan düşer (yukarıdaki kural) |
| Düşman YZ'si tekerleğe saldırsın | Yok (YZ `attack_object` yalnız `y1:duvar` panel ve `enemyKeg`) | **Yeni (YZ)** | `ai.ts` aday: hedef `fail` nesnesi ≈20 satır; kural sürümü 126 kapısıyla (sim imzaları değişmesin). **Alternatif:** düşmanlar teker vurmaz; tehdit yalnız partiyi düşürmek (itme: Shove, `forcedMove`). |

## 5. Özet: yeni mekanik listesi ve en ucuz yol

| # | Mekanik | Gerekli mi | Kod sıfır alternatif |
|---|---|---|---|
| 1 | Çoklu `floorLink` | 3 kat tek savaşta isteniyorsa | Kat 2'yi iki haritaya böl |
| 2 | Dönen ok plakaları | Bulmaca isteniyorsa | Tek `Y` şeridi + kol |
| 3 | Soluk hatırlama (arayüz) | His için | Yok (yalnız 4 altıgen) |
| 4 | Buzda kayma | His için | `ice` yüzeyi + ince buz + çukur |
| 5 | Kaya çukuru doldurur | Hikâye için | `statueEye`/gizli kol → `tile_changed` |
| 6 | Çukurdan alt kata düşme | Pahalı | Çukur = bilinçli `floorLink` girişi |
| 7 | Survival ile iz | Beceri doğruluğu için | Algıyla bulunan gizli nesne |
| 8 | `fail` iki nesne birden | Vagon için | Tek "aks" nesnesi |
| 9 | Son uzun dinlenmeye dönüş | Vagon için | Öncesine `dinlenme` düğümü |
| 10 | Boşluğa düşen ölür, ceset kaybolur | Vagon için | Çok derin `u` (ceset kalır) |
| 11 | YZ tekerleğe saldırır | Vagon için | Düşman yalnız iter |

- 1, 2, 4, 5, 7, 8, 10, 11 tek bir **kural sürümü 126** altında toplanabilir. Hepsi yeni harita verisine bağlıdır; eski kayıt ve replay etkilenmez. Sim imzası değişmez (Kripta/vagon senaryosu yoksa).
- 3 yalnız arayüz; 9 yalnız Serüven katmanı.
- Kod sıfır sürüm: Kripta yalnız veriyle (3 harita, ama Kat 2 ikiye bölünmüş: 4 harita) ve vagon yalnız veriyle kurulabilir. Bedelleri:
  - kayma ve dönme yok,
  - Algı ile iz,
  - ceset kalır,
  - tek aks.
