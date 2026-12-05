# HAVA-EFEKT-INCELEME: harita üstü hava efektleri, uygulama planı

Salt okuma incelemesi (2026-12-05, `birlesik` dalı: kural sürümü 124, kayıt sürümü 34). Kod, veri, DECISIONS.md ve sürümler değişmedi; bu belge yalnız plandır.

## 0. Özet

- Yeni hava katmanı **`EffectsLayer` tuvalinin hemen üstüne, ızgara SVG'sinin altına** (`src/MapBattle.tsx` `WorldLayer` içi) ayrı tembel bileşen olarak takılır: `src/ui/weather/WeatherLayer.tsx`.
- Hava mekaniğinin yarısı hazır: Kar/Tipi (`snowfall`), Sis (`fog`), Kum fırtınası (`sandstorm` + `wind`), Fırtına (`stormRules` + `storm`) mevcut kurallarla yalnız **kuralı haritaya enjekte ederek** çalışır. Yeni mekanik gerekenler: Zehir, Mantar sporu, Yağmur'da alevin sönmesi ve Fırtına'da şimşek.
- Seçim tek alan: `BattleState.map.weather` (isteğe bağlı). Kayıtta `battle_started.state` içinde taşındığı için yeni olay türü olmadan kayıt sürümü gerekmez. Yalnız şimşek için yeni olay türü açılırsa kayıt sürümü 35 olur (karar K4).
- Önerilen kural sürümü: **125 = hava mekaniği** (H3–H5 tek sürümde). H1 ve H2 sürümsüz.
- En büyük risk başarım: 2576×1485 sprite'lar dünya boyutunda kaydırılırsa mobilde katman başına onlarca MB GPU belleği tutar. Öneri: sprite'ı küçültmek ve katmanı yalnız görünen pencere kadar çizmek (§4).

## 1. Mevcut efekt altyapısı ve takma yeri

| Katman | Dosya | Ne yapar | Yeri (alttan üste) |
|---|---|---|---|
| Harita görseli | `MapBattle.tsx` `img.map-art` | `mapFilter` ırk tonu | 1 |
| Harita efektleri | `src/ui/EffectsLayer.tsx` + `src/map/effects.ts` | 320 px genişlikte pikselli tuval, 30 kare/sn. Varyantın `effects` listesi (`rain`, `lightning`, `fog`, `snow`, `sandstorm`, `dust`, `sparks`, `fireflies`, `fallingLeaves`, `groundFog`…; 23 tür). Yoğunluk ayarı düşük/orta/yüksek (`effectsSetting.ts`). | 2 |
| SVG: ızgara, tehlike, yüzeyler | `SurfaceLayer` (`SpriteZone.tsx`), `.spell-zone` | Fog Cloud, yüzeyler, kalıcı alanlar | 3 |
| FxGround / FxShots | `src/ui/fx/FxLayer.tsx` | aura/duvar zemini, su deseni (`WaterLayer`: SVG `pattern` + 4 aynalı hücre), tek seferlik efektler | 3–4 |
| Jetonlar, HUD | | | 5 |

**Takma yeri:** `EffectsLayer`'ın `Suspense` bloğundan hemen sonra (≈`MapBattle.tsx:2215`), aynı `WorldLayer` içinde:

```tsx
<Suspense fallback={null}><WeatherLayer weather={state.map.weather} cam={cam} animate={spriteAnim && !reduceMotion && !tabHidden} /></Suspense>
```

Böylece istek karşılanır: katman ızgaranın ve jetonların altında kalır, kamerayla birlikte kayar ve dokunmayı engellemez (`pointer-events: none`).

**Neden FxLayer değil:** FxLayer SVG ve olay güdümlü. Bütün ekranı kaplayan, sürekli kayan bir doku SVG `pattern` ile her karede yeniden rasterlenir. Hava katmanı düz DOM ve CSS ile çizilmeli (§4).

**Mevcut efektlerle çakışma:**
- Varyantların çoğunda zaten hava benzeri tuval efekti var. Buzul'da `snow`, Bataklık'ta `groundFog`/`fog`, Çöl gecesinde `sandstorm`, deniz haritalarında `rain`/`lightning`. Aynı haritada iki kar katmanı görünür.
  - **Öneri:** hava ≠ Yok iken `EffectsLayer` "hava ailesinden" türleri çizmez. Bu aile `rain`, `lightning`, `fog`, `groundFog`, `snow`, `sandstorm`, `dust`, `sparks`, `motes`, `fireflies`, `fallingLeaves`, `leaves`. Tek liste `data/hava.json` `bastir`'da tutulur. Yerel efektler kalır: `lavaGlow`, `flicker`, `waveGlint`, `bubbles`, `iceGlint`, `lightShafts`, `heatHaze`, `drip`, `crystalFlicker`, `birdShadow`.
- Fog Cloud, Stinking Cloud ve yüzey sprite'ları SVG'de, hava katmanının üstünde kalır, yani okunurlukları korunur. Sis havası %25 opaklıkta ve normal karışımda olduğu için Fog Cloud altıgenleriyle karışabilir. Kabul edilebilir; gerekirse alan çizgisi (`.spell-zone`) zaten ayırt eder.
- **Yer tutucu:** sprite yokken hava katmanı, mevcut tuval türlerini hava ailesi eşlemesiyle çalıştırabilir: Kar → `snow`, Yağmur → `rain`, Fırtına → `rain` + `lightning`, Sis → `fog`, Kum → `sandstorm`, Kül → `sparks`, Toz → `dust`, Yaprak → `fallingLeaves` + `fireflies`. Zehir ve Mantar için `fog` renkli (`color`). Böylece H1 sprite'sız da tam çalışır, sprite gelince doku yolu devreye girer.

## 2. Mevcut hava mekaniği ve eşleme

Hava kuralları **varyant kuralıdır** (`ruleOf` → `activeRules`, `variant.rules`). Global anahtarlar ise `globalRule` ile okunur (`data/kural-kontrol.json` `global: true`).

| Mevcut | Yer | Etki |
|---|---|---|
| `snowfall` (şiddet 0–3, sürüm 8) | `wilds.ts` `weatherOf`, `weatherAttack`, `snowMoveCost` | Görüş menzili, uzak menzilli saldırı dezavantajı, 3'te açık kar zorlu zemin, taş dibi korunur |
| `fog` (1–3, sürüm 8) | `weatherOf` | Görüş menzili ve uzak menzilli saldırı dezavantajı |
| `sandstorm` + `wind` (sürüm 9) | `desert.ts`, `maprules.ts` | Görüş, menzilli dezavantaj, gizlenme avantajı, rüzgâr yönü menzili |
| `stormRules` (global, sürüm 16, varsayılan kapalı) | `maprules.ts` `stormNow`/`stormRain`, `movement.ts:515` | `storm`, `sandstorm` ya da rüzgâr 2 varken menzilli dezavantaj, uçuş ×2. Yağmurda (`storm`) pasif Algı −5 |
| `coldExposure` (sürüm 12) | `highlands.ts` | Her N turda CON save ya da Exhaustion |
| `nightVision` (101+ açık) | `maprules.ts` | Gece görüşü. Havadan bağımsız |
| `sentinelGaze` | `wilds.ts:154` | Tur başı WIS save, başarısızsa 1 tur Frightened: **şimşek için hazır kalıp** |
| `pitGas`, `leeches` | `wilds.ts` | Tur başı/sonu CON save + küçük hasar: **zehir için hazır kalıp** |
| `waterDecay` | `waterDecay.ts` | Suda alev yüzeyi söner: **yağmur için hazır kalıp** |

**Önerilen eşleme** (tek tablo `data/hava.json`; 125+ sürümde ve GM anahtarı açıkken `activeRules` sentetik kural ekler):

| Hava | Mekanik | Durum |
|---|---|---|
| Yok | yok | |
| Sis | `fog` şiddet 2 (enjekte) | **hazır**, yalnız enjeksiyon |
| Zehir | yeni `havaZehir`: tur başı açıkta CON save DC 10–12, başarısızsa 1d4 zehir (Poison bağışıklığı ve direnç `damageProfile` ile) | **yeni** (`pitGas` kalıbı) |
| Kar | `snowfall` şiddet 2 | **hazır** |
| Tipi | `snowfall` 3 + `wind` strength 2 (+ `stormRules` açıksa uçuş ×2) | **hazır** |
| Yağmur | `storm` kuralının "yalnız yağmur" kipi (Algı −5) + yeni: tur başı açık alev yüzeyi söner (`waterDecay` kalıbı; çadır yangını ve mangal karar K5) | Algı **hazır** (ama `stormNow` menzilli dezavantaj da verir, ayrılmalı); alev **yeni** |
| Fırtına | `storm` + `stormRules` davranışı (menzilli dez., uçuş ×2, Algı −5) + yeni şimşek (§5) | 3/4 **hazır**, şimşek **yeni** |
| Mantar sporu | yeni `havaSpor`: tur başı CON save, başarısızsa 1 tur Poisoned. `immune: Poisoned` olan muaf (Cuggul Korucusu "Mantar Kanı" `data/imza.json` zaten `immune: ["Poisoned"]` verir, özel kod gerekmez) | **yeni** |
| Kum fırtınası | `sandstorm` + `wind` | **hazır** |
| Kül/kıvılcım, Toz, Yaprak/ateş böceği | yok | yalnız görsel |

Notlar:
- **Çakışma kuralı:** varyantta aynı kimlikli kural varsa varyantınki kazanır, hava eklemez. Öneri: şiddet en yükseği alınır. "Yok" seçimi haritanın kendi kurallarını kaldırmaz; onlar `MapRulesPanel`'den kapatılır.
- `stormRules` bugün `storm` kuralı olan haritada üç etkiyi birlikte açıyor. Yağmur ile Fırtına'yı ayırmak için sentetik kurala `kip: 'yagmur' | 'firtina'` alanı eklenir. `stormNow` 125+'ta `kip === 'yagmur'` iken menzilli dezavantaj vermez, 124− davranışı aynen kalır.
- **GM anahtarları** (`kural-kontrol.json`, `global: true`, `surum: 125`, `default: true`): `havaGorus` (sis/kar/tipi/kum enjeksiyonu), `havaZehir`, `havaYagmur`, `havaFirtina`, `havaSimsek`, `havaSpor`. Kapalıyken hava yalnız görseldir. `stormRules`'un varsayılan kapalı kalması karar K3.

## 3. GM kurulum ekranı ve kayıt

- **Yer:** `GmScreen.tsx`'te harita/varyant seçiminin altında, `MapRulesPanel`'in **üstünde** ayrı bir "Hava" alanı. Çip satırı: 12 seçenek + yoğunluk kaydırıcısı (opaklık; varsayılan veri sabiti 0,25). Biyom önerisi seçeneğin yanında ★ olur (`data/hava.json` `oneri`: bölge/varyant → hava). `MapRulesPanel` değil, çünkü o panel harita kuralı kimliklerini listeler; hava mekanik anahtarları yine orada, "Hava" grubunda (`groupOf`) görünür.
- **Varsayılan atama** (`data/hava.json` `varsayilan`: Bataklık * → zehir 0,25; Buzul gündüz → sis 0,25; Buzul gece → kar 0,25). GM değiştirebilir.
  - Dikkat (karar K2): Buzul gündüz varyantlarında zaten `snowfall` kuralı ve `snow` tuval efekti var. Varsayılan "sis" seçilirse görsel sis, mekanik kar olur.
  - Bataklıkta varsayılan zehir mekaniği açılırsa bütün bataklık savaşlarının dengesi değişir. **Öneri:** varsayılan atama yalnız görseli seçer, `havaZehir` ilk sürümde varsayılan kapalı.
- **Kayıt alanı:** `BattleState.map.weather?: { id: HavaId; opacity?: number }` (`src/battle/types.ts`, `MapState`). `createMapBattle`/`app/setup.ts` `hava` parametresi alır. Alan `battle_started.state` içinde olay günlüğüne girer; replay aynı havayı kurar.
  - **Kayıt sürümü:** isteğe bağlı durum alanı eski yükleyiciyi bozmaz, olay biçimi değişmez. H2 sürümsüz.
  - Yeni olay türü (`weather_flash`) açılırsa `SAVE_VERSION` 35 olur ve `LOADABLE_VERSIONS` 3–35.
- Serüven/sefer savaşları (`seruvenBattle.ts`, `journeyBattle.ts`) şimdilik varsayılan atamayı kullanır. Düğüm başına hava ileride `data/seruven.json`'a eklenebilir.

## 4. Başarım

**Sorun:**
- 2576×1485 RGBA bir görselin çözülmüş hâli ≈ **15,3 MB**.
- Katman dünya boyutunda çizilirse (31×17 haritada ≈ 2600×1500 CSS px, dpr 2'de 5200×3000) kompozit katman başına ≈ **62 MB**. 3 katman telefonda çökme riski demek.
- `mix-blend-mode: screen` her karede alttaki görselle karışım ister.

**Öneri (WebGL gerekmez):**
1. **Küçült:** `npm run hava` betiği (`scripts/hava-ice.mjs`, `sprite-ice`/`efekt` kalıbı, sharp):
   - `assets-ham/efekt-v2/hazir/<ad>.png` → `public/hava/<id>.webp` (1024 px genişlik, ≈ 590 px yükseklik; çözülmüş ≈ 2,4 MB; dosya ≈ 80–200 kB) + `public/hava/kucuk/<id>.webp` (512 px, düşük yoğunluk ve telefon).
   - Bu dokular zaten bulanık; 2,5× küçültme gözle seçilmez.
   - Betik kesintisiz döşenmeyi (kenar farkı) denetler ve kayıt yazar: `data/hava-sprite.json` (`dosya`, `en`, `boy`, `karisim`, `katmanlar`).
   - `assets-ham/` depo dışı kalır (`.gitignore`); `public/hava/` depoya girer.
2. **Yalnız görünen pencere:** katman `WorldLayer` içinde ama boyutu dünya değil, kamera penceresi + bir karo payı (`cam.cam`, `viewSize`). Kamera değişince yeniden konumlanır. Kompozit alanı ekran kadar olur (telefonda ≈ 400×800×dpr²).
3. **Kayma CSS ile:** her katman `background-image` + `background-repeat` olan, iki karo büyüklüğünde bir `div`. `@keyframes` ile `transform: translate3d(-karo,…)` sonsuz döngü yapılır (GPU'da; React yeniden çizimi yok). 2–3 katman aynı dokuyu farklı ölçek, hız ve yönde kullanır (tek çözme, bellek bir kez).
4. **Karışım:** `screen` (siyah zemin), sis ve zehirde `normal`. Opaklık `--hava-op` (veri sabiti `data/hava.json` `opaklik: 0.25`).
5. **Durdurma:** "Efekt animasyonu" kapalı, hareketi azalt ya da sekme gizliyken `animation-play-state: paused` ve tek sabit kare. `EffectsLayer`'daki gibi ekran dışı/pil koşulları da uygulanır.
6. **Tembel yükleme:** `WeatherLayer` ayrı parça (`lazy`). `data/hava.json`'ın görsel kısmı bu parçada; ana parçaya yalnız `HavaId` türü ve GM çiplerinin adları (`strings`) girer (≈ 1 kB). Doku yalnız seçilen hava için istenir. Ana parça ≈ 476/500 kB; hava kodu oraya **girmemeli** (`paket-siniri.mjs` denetler).
7. **Yedek:** doku yüklenemezse §1'deki tuval yer tutucusu.

## 5. Şimşek (Fırtına)

**Motor** (125+, `havaSimsek` açık):
- Yeni tur başında (`commands.ts` tur geçişi, `wildsRoundEvents` ile aynı blok) `rollTag(rng, { by: 'hava', kind: 'simsek' })` ile d6 atılır; 5–6'da çakar (oran `data/hava.json` `simsek.sans`).
- Çakınca açıkta (tavanı/odası olmayan altıgende, `ceilingFt` yok) bulunan her canlı WIS save atar (DC `simsek.dc`, öneri 10). Başarısızlıkta `effect_added` { `id: 'hava-simsek'`, `until: round + 1`, `grants: ['Frightened']` } gelir. Bu `sentinelGaze`'in birebir kalıbı: `saveEffect` → `map_effect` + `effect_added`. Frightened bağışıklığı ve PfEG mevcut yollardan işler.
- Zar `rng`'den gelir, olay günlüğüne yazılır. Replay aynı sonucu verir; sim `seeded` ile tekrarlanabilir. Elle zar modunda bu zar GM'den istenir (mevcut harita zarlarıyla aynı yol).

**Görsel senkron:**
- Parlama olaydan türetilir, zamanlayıcıdan değil. Seçenek A: yeni `weather_flash` olayı { `round` } (kayıt 35).
  - Görüşü değiştirmeyen saf olaydır; reducer'da etkisizdir ya da `map.lastFlash` yazar.
  - `FxShots` olay listesinden okur ve tam ekran beyaz `screen` parlama oynatır (≈ 250 ms, iki vuruş).
  - Seçenek B (kayıt sürümüz): çakma için `map_note` { `text`, `flag: 'simsek'` }. Parlama bu bayraktan tetiklenir. Ucuz ama `flag` alanı savaş sonuç bayrağı anlamında kullanılıyor (karışır).
  - **Öneri A.**
- **"Düzensiz aralıklı" görsel:** tur başı mekanik çakmadan bağımsız, yalnız görsel uzak şimşekler katmanda yerel rastgele zamanlayıcıyla (her 6–14 sn) gösterilebilir. Mekanik çakma ise daha güçlü parlama + gök gürültüsü sesi (`data/ses.json` kuralı) olur. Böylece oyuncu "çaktı, save" anını ayırt eder.
- Hareketi azaltta parlama yalnız kısa opaklık değişimi olur.

## 6. Kural sürümü

- **125 = hava mekaniği** (tek sabit `src/battle/havaSurum.ts` `HAVA_VERSION = 125`, `havaOn(state)`; `data/kural-surumu.json` `surum: 125` + not).
- Sürüm gerektirenler: sentetik kural enjeksiyonu (`activeRules`), `stormNow` yağmur kipi ayrımı, zehir, spor, yağmurda alev sönmesi, şimşek. Hepsi `havaOn` arkasında.
- Sürüm gerektirmeyenler: görsel katman (H1), GM seçimi ve kayıt alanı (H2). 124 ve altı kayıtta `map.weather` olsa bile `activeRules` hiçbir şey eklemez, hava yalnız görünür.
- **124− koruma:** `activeRules` değişikliği yalnız `ruleVersion(state) >= 125 && state.map.weather` iken çalışır. Mevcut `snowfall`/`fog`/`sandstorm` yolları değişmez.
- Regresyon: `src/sim/havaRegresyon.test.ts` (`HAVA_TOHUM`). 124 altın imzası = 125 havasız (Yok) imzası; 125 + her hava çökmesiz.

## 7. Adım planı

| Adım | Kapsam | Dosyalar | Test / doğrulama |
|---|---|---|---|
| **H1** görsel katman (sürümsüz) | `WeatherLayer` (CSS kayan doku + tuval yer tutucusu), `data/hava.json` (kimlikler, karışım, katman hız/ölçek, `opaklik` 0,25, `bastir` listesi), `npm run hava` betiği, `public/hava/`. Seçim şimdilik geliştirici bayrağı ya da varyant `hava` alanıyla. | `src/ui/weather/WeatherLayer.tsx`, `weather.css`, `src/map/weather.ts` (saf: eşleme, bastırılan türler), `scripts/hava-ice.mjs`, `MapBattle.tsx` (tek satır + `EffectsLayer` süzgeci) | Birim: `weather.ts` eşlemesi, bastırma; `renderToStaticMarkup` ile katman sırası (img → tuval → hava → svg). Ayar kapalıyken animasyon yok. `check:harita` + tek ekran görüntüsü (telefon dikey). Ana parça ölçümü. |
| **H2** GM seçimi (sürümsüz) | `map.weather`, `createMapBattle` `hava`, GM "Hava" alanı, biyom önerisi ve varsayılan atama, TR/EN metinler | `types.ts`, `app/setup.ts`, `GmScreen.tsx`, `src/ui/gm/WeatherPicker.tsx`, `strings.ts`/`strings.en.ts` | Kurulum testi (`sd9-kurulum` kalıbı), kayıt/yükleme turu (`battleSave`), replay aynı. |
| **H3** hazır mekanikler (125) | `havaSurum.ts`, `activeRules` enjeksiyonu (Sis, Kar, Tipi, Kum), `stormNow` yağmur/fırtına kipi, GM anahtarları | `maprules.ts`, `ruleControl.ts`, `kural-kontrol.json`, `kural-surumu.json` | `src/battle/hava125.test.ts`: 124'te etkisiz, 125'te görüş/dezavantaj; varyant kuralıyla çakışma. Hızlı regresyon (4 senaryo). |
| **H4** yeni küçük mekanikler (125) | Zehir, Mantar sporu, Yağmurda alev sönmesi | `src/battle/weather.ts` (`weatherRoundEvents`), `commands.ts` tur başı bloğu | Save/hasar/bağışıklık (Cuggul "Mantar Kanı", Poison bağışık canavar), replay. |
| **H5** şimşek (125, kayıt 35 önerisi) | Tur başı zar, WIS save, Frightened, `weather_flash`, parlama + ses | `weather.ts`, `types.ts`, `reduce.ts`, `battleSave.ts`, `FxLayer.tsx`, `data/ses.json` | `scripted` zarla çakma/çakmama; elle zar modu; eski kayıt yüklenir. |
| **H6** (isteğe bağlı) YZ | `surfaceRisk` benzeri: zehir/spor havasında YZ tavan altını tercih etmez (ilk sürümde gerek yok) | `ai.ts` | Yalnız denge değişirse ölçüm. |

**Riskler:**
1. Mobil GPU belleği (§4). Pencere boyutlu katman yapılmazsa telefonda çökme olabilir.
2. Varyantta zaten bulunan hava kuralı/efekti ile çift etki (Buzul, Bataklık, Çöl gecesi, deniz).
3. `stormRules` üç etkiyi birlikte açıyor. Yağmur ile Fırtına'yı ayırmak eski kodun yan yolunu sürüme bağlamayı gerektirir.
4. Varsayılan bataklık zehri açık gelirse bütün bataklık senaryolarının dengesi kayar.
5. Kesintisiz döşenmeyen sprite'larda dikiş görünür; betik denetlemeli.
6. Ana parça sınırı (≈ 476/500 kB): hava kodu ve verisi ana parçaya sızmamalı.

## 8. Kullanıcıdan gereken kararlar

- **K1** Hava seçilince varyantın hava ailesi tuval efektleri (`snow`, `fog`, `rain`…) bastırılsın mı? Öneri: evet.
- **K2** Buzul gündüz için varsayılan "sis" mi, haritanın mevcut kar kuralıyla uyumlu "kar" mı? Ya da varsayılan yalnız görsel mi?
- **K3** Hava mekanik anahtarlarının varsayılanı. Öneri: Sis/Kar/Tipi/Kum/Fırtına açık, Zehir ve Spor kapalı. Mevcut `stormRules` kapalı kalsın mı?
- **K4** Şimşek için yeni olay ve kayıt sürümü 35 (öneri) ya da `map_note` ile sürümsüz yol.
- **K5** "Açık alev söner" kapsamı: yalnız alev yüzeyi mi, çadır yangını/mangal ışığı/meşale (`litHexes`) da mı? Yağmurda Algı −5 dışında menzilli dezavantaj olmasın mı?
- **K6** Sayılar: zehir hasarı ve DC'si, spor DC'si, şimşek olasılığı ve DC'si; iç mekân/tavanlı altıgen muafiyeti.
- **K7** Serüven ve sefer savaşları havayı otomatik alsın mı (biyom önerisi) yoksa yalnız Game Master kurulumu mu?
