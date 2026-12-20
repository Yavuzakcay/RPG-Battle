# Çekirdek ayrımı envanteri (Görev CEKIRDEK-AYRIM-ENVANTER)

Tarih 2026-12-10, `birlesik` d8f13a92. Salt okuma: kod değişmedi, kural sürümü (127) ve kayıt sürümü (`SAVE_VERSION` 35) aynı.
Amaç: savaş motoru, karakter, eşya, canavar, büyü ve yapay zekâdan oluşan kural çekirdeğini arayüzden ve Vite'tan ayırıp
yeni bir PC/konsol oyununda (Unreal) yeniden kullanmanın maliyetini ölçmek.

Yöntem: `src/` altındaki 1389 `.ts/.tsx` dosyasının içe aktarmaları tarandı (statik, dinamik, `import.meta.glob`, `?raw`;
tür içe aktarmaları ayrı tutuldu), çekirdeğin girişlerinden (`battle/index`, `battle/ai`, `data/index`) geçişli kapanış
çıkarıldı. Bölüm 5'teki ölçüm betikleri depoya eklenmedi; yalnız sonuçlar var.

**Kısa sonuç:** Çekirdek zaten büyük ölçüde saf. Savaş motorunun kapanışındaki 355 dosyanın yalnız 5'i çekirdek dışına
uzanıyor ve hiçbiri çalışma anında DOM, `window` ya da `localStorage` kullanmıyor. Vite'a özgü bağ iki noktada
(`import.meta.glob` ile harita JSON'ları, dinamik `import()` ile veri) ve esbuild eklentisiyle **kod değiştirmeden**
aşılıyor: tam savaş çıplak Node'da ve QuickJS'te aynı imzayla oynandı. Asıl iş, uygulama katmanına (`src/app`,
`src/ui/session.ts`) kaçmış birkaç saf kurulum işlevini (haritaya yerleşim, yetki bağlamı) çekirdeğe almak.

---

## 1. Modül envanteri

Sayılar test dışı dosyalar içindir (`*.test.*` hariç).

| Klasör | Dosya / satır | Sınıf | Not |
|---|---:|---|---|
| `src/rules` | 53 / 6 940 | ÇEKİRDEK | Zar, saldırı, kurtarma, durum, hex, karakter türetme. 4 dosyada bağ var (aşağıda). |
| `src/rules/fixtures` | 1 ts + 3 json | ÇEKİRDEK (test) | `mc2EskiYeni.ts` KARIŞIK. |
| `src/battle` | 286 / 48 510 | ÇEKİRDEK | Komut → olay → reducer, büyü, canavar, harita kuralları. 3 dosyada bağ var. |
| `src/battle/ai` | 13 / 1 907 | ÇEKİRDEK | Yapay zekâ değerlendirme, önizleme (`previewCommand`), güç modeli. Dış bağ yok. |
| `src/battle/paket` | 14 / 3 575 | ÇEKİRDEK | Ek paket ilkel yorumlayıcısı. Dış bağ yok (yalnız `src/content` şeması). |
| `src/data` | 5 / 2 117 | KARIŞIK | Veri tabloları ve yükleyici: Vite dinamik importu, görünüm metinleri. |
| `src/content` | 6 / 1 682 | KARIŞIK | Şema ve paket uygulama ÇEKİRDEK; `store.ts` tarayıcıya bağlı. |
| `src/map` | 7 / 1 185 | KARIŞIK | `maps.ts`, `terrain.ts`, `havaEski.ts` çekirdeğin parçası (`import.meta.glob`); `mapArt.ts`, `effects.ts`, `weather.ts`, `terrainGuess.ts` yalnız görünüm/araç. |
| `src/journey` | 11 / 2 144 | OYUN-ÖZEL / KARIŞIK | Yolculuk, Sefer, Serüven, Hapishane: bu oyunun kampanya katmanı. `engine.ts`, `encounter.ts`, `moral.ts` saf; `seruven*` uygulamaya bağlı. |
| `src/sim` | 38 / 3 402 | KARIŞIK (araç) | Denge koşucuları; `balance.ts` uygulama kurulumunu ve `ui/session`'ı kullanıyor, 29 koşucu `i18n`'i yüklüyor. |
| `src/sim/matris` | 16 / 2 889 | ÇEKİRDEK (araç) | Mekanik matris kahini; yalnız motor ve SRD verisine bağlı. Çekirdeğin doğrulama aracı olarak taşınabilir. |
| `src/world`, `src/yerlesim` | 11 / 1 000 | OYUN-ÖZEL | Dünya haritası ve yerleşimler (kapsam dışı; `journey/seruven.ts` bunlara bağlı). |
| `src/room` | 15 / 1 952 | OYUN-ÖZEL | Çevrimiçi oda protokolü (Unreal kendi ağını kullanır). Görünüm süzgeci `view.ts` fikir olarak yararlı. |

### KARIŞIK dosyalar tek tek

| Dosya | Bağ | Çözüm önerisi |
|---|---|---|
| `src/battle/avatar.ts` | `ui/lineageLook` → `ui/wingData` → **React** (`useEffect`/`useState`); jeton dosyası ve ten rengi savaşçıya yazılıyor (`create.ts`). | Görünüm çözücüsünü kancaya çevir (`setAvatarResolver`), çekirdekte varsayılan boş. Unreal kendi görünümünü yapar. |
| `src/battle/surumEnSon.ts` | `import.meta.glob` (sürüm sabitleri). | Yalnız 3 test kullanıyor; çekirdek paketine girmez. |
| `src/battle/b93fixtures.ts` | `vitest` içe aktarıyor (adı test değil). | `*.test-fixture.ts` gibi test kapsamına al. |
| `src/rules/issueText.ts` | `i18n/strings.ts` (900+ satırlık TR metin tablosu, ana parça). | Varsayılan tabloyu enjekte et (`setIssueTexts` zaten var); statik içe aktarmayı kaldır. |
| `src/rules/builder.ts`, `src/rules/multiclass.ts` | `app/limits.ts` (`MAX_PARTY`, `MAX_CLASSES`, `LEVEL_CAP`…). | `limits.ts` saf sabit dosyası: `src/rules/limits.ts`'e taşı, `app` yeniden ihraç etsin. |
| `src/rules/fixtures/mc2EskiYeni.ts` | `screens/fixtures.ts` (örnek karakterler). | Fikstürleri `src/rules/fixtures`'a taşı. |
| `src/data/index.ts` | Vite'ın dinamik JSON `import()`'u (parçalama); `aciklamalar-*`, `buyu-betimleme` gibi görünüm metinlerini de yüklüyor; modül düzeyinde dolan diziler (`monsters`, `spells`, `classData`). | Bölüm 3. |
| `src/content/store.ts` | `localStorage` (korumalı), `import.meta.glob('../../icerik/ek-*.json', { query: '?raw' })`, `showDirectoryPicker`. | Saf "paketi doğrula ve uygula" kısmını ayır; depolama ve klasör seçici arayüzde kalır. |
| `src/map/maps.ts` | `import.meta.glob('../../harita/*/*.json')` (bütün haritalar derleme anında). | `registerMaps(raw[])` + derleme anında üretilen dizin. |
| `src/journey/seruven.ts`, `altSinifYuva.ts` | `app/limits.ts`; `seruven.ts` ayrıca `world/*`, `yerlesim/*`. | Sabitler taşınınca `altSinifYuva` temizlenir; Serüven oyun-özel kalır. |
| `src/journey/seruvenEnemies.ts` | `sim/balance.ts` → `app/setup.ts` → `ui/session.ts` → `ui/log.ts` → `i18n`. | `enemiesAt`/`DEFAULT_LEVEL` ve senaryo verisini `src/journey` ya da `src/data`'ya al. |
| `src/sim/balance.ts` | `app/setup` (`createMapBattle`), `app/sheetFoe`, `ui/session` (`contextFor`). | Bu üç işlevin saf kısmı çekirdeğe girince sim de temizlenir. |

Çekirdeğin dışında olup çekirdeğe **girmesi gereken** saf işlevler (bugün uygulama katmanında):

| Dosya | İşlev | Neden gerekli |
|---|---|---|
| `src/app/setup.ts` (438 satır) | `createMapBattle`: başlangıç bölgesine yerleşim, masum yerleşimi, ejderha, ev kuralları | Bunsuz haritalı savaş `start_battle`'da "Henüz yerleşmeyenler var" diye reddediliyor. Ev kurallarını `app/features.ts` üstünden `localStorage`'dan okuyor (`characterHouseRules`): parametreye dönmeli. |
| `src/ui/session.ts` (92 satır) | `contextFor`, `GM_CONTEXT` (yetki bağlamı), `dispatch` | Yanlış bağlamla oyuncu komutu "Bu savaşçıyı yönetme yetkin yok" ile reddediliyor. `ui/log` (`describeEvents`, i18n) bağı yalnız günlük satırı içindir. |
| `src/app/sheetFoe.ts` (84 satır) | Kâğıt düşman (karakter kâğıdından düşman) | Boss savaşları buna bağlı. Saf. |
| `src/app/battleSave.ts` (125 satır) | `SAVE_VERSION`, `LOADABLE_VERSIONS`, `migrateFlippedMaps`, `restoreSession` | Kayıt biçimi çekirdeğin sözleşmesi; `localStorage`, `oda/active`, `ui/session` bağları ayrılmalı. |
| `src/app/limits.ts` | Sınır sabitleri | Kural modülleri okuyor. |

## 2. Çekirdekten dışarı sızan bağımlılıklar

Kapsam: `src/rules`, `src/battle` (+`ai`, `paket`), `src/data`, `src/content`, `src/journey`, `src/map`: 399 dosya (+394 test).
`src/sim` ayrı satırda (54 dosya).

| Bağımlılık | Çekirdek (dosya) | `src/sim` (dosya) | Not |
|---|---:|---:|---|
| React | 0 doğrudan, 1 geçişli | 0 | `battle/avatar.ts → ui/lineageLook → ui/wingData` |
| DOM (`document.`) | 0 | 0 | |
| `window.` | 0 | 0 | |
| `localStorage` | 1 (korumalı) | 0 | `content/store.ts`; ayrıca kapanış dışında `app/features.ts`, `app/battleSave.ts` |
| `import.meta.glob` | 3 | 2 | `map/maps.ts`, `content/store.ts`, `battle/surumEnSon.ts` (yalnız test) |
| `?raw` | 1 | 0 | `content/store.ts` |
| Dinamik `import()` (çalışma anı) | 1 | 30 | `data/index.ts` (27 JSON + 2 modül); sim koşucuları tembel yükleme |
| `src/app/*` | 4 | 8 | `limits.ts` (4), sim: `setup`, `sheetFoe`, `journeyBattle`, `seruvenBattle` |
| `src/ui/*` | 1 | 14 | çekirdek: `lineageLook`; sim: `session` (12), `log`, `mapView`, `hud` |
| `src/i18n/*` | 1 | 29 | `rules/issueText.ts`; sim koşucuları `loadTrExtra` |
| `src/screens/*` | 1 | 0 | test fikstürü |
| `Math.random` | 5 varsayılan parametre | 0 | `rules/dice.ts`, `attack.ts`, `rest.ts`: `rng: Rng = Math.random`. Motor her yerde Rng geçiriyor; varsayılan kaldırılmalı. |
| Satır içi Türkçe hata/gerekçe metni | 683 metin, 64 dosya (`src/battle`) | | `{ ok: false, error: '…' }`. Arayüz EN'ye kalıpla çeviriyor (`ui/reasons.ts`). Unreal için kod + parametre gerekir. |
| `localeCompare` ile sıralama | 31 yer | | Kimlik eşitlik bozucu (`a.id.localeCompare(b.id)`, `maps.ts` harita sırası). ICU'suz motorda sıra farklı olabilir: belirlenimcilik riski (Bölüm 5'teki ölçümde fark çıkmadı). |
| `structuredClone` | 1 (`battle/srdD1.ts`) | | Eski motorda (QuickJS 2021) yok; çoklu dolgu gerekir. |

Savaş motorunun geçişli kapanışı (`battle/index` + `battle/ai` + `data/index`): **355 kaynak dosya, 64 142 satır,
114 JSON (4,83 MB)**. İçinde çekirdek dışı yalnız 5 dosya: `i18n/strings.ts`, `app/limits.ts`, `ui/lineageLook.ts`,
`ui/wingData.ts`, `ui/color.ts`.

### En kritik 20 dosya

| # | Dosya | Sorun |
|---:|---|---|
| 1 | `src/map/maps.ts` | `import.meta.glob` ile bütün harita JSON'ları; her haritalı savaş buna bağlı |
| 2 | `src/data/index.ts` | Vite dinamik JSON importu, modül düzeyinde değişken tablolar, görünüm metinleri |
| 3 | `src/app/setup.ts` | `createMapBattle` (yerleşim) uygulama katmanında; `localStorage` ev kuralları |
| 4 | `src/ui/session.ts` | Yetki bağlamı (`contextFor`) arayüz dosyasında; `ui/log` → i18n |
| 5 | `src/battle/avatar.ts` | Motor → `ui/lineageLook` → React |
| 6 | `src/ui/wingData.ts` | React kancaları; motor kapanışına giriyor |
| 7 | `src/content/store.ts` | `localStorage`, `?raw` glob, klasör seçici |
| 8 | `src/rules/issueText.ts` | `i18n/strings.ts` statik içe aktarma |
| 9 | `src/app/battleSave.ts` | Kayıt sözleşmesi uygulama katmanında |
| 10 | `src/app/sheetFoe.ts` | Kâğıt düşman kurulumu uygulama katmanında |
| 11 | `src/app/limits.ts` | Kural sabitleri uygulama katmanında |
| 12 | `src/rules/builder.ts` | `app/limits`, `Math.random` varsayılanı |
| 13 | `src/rules/multiclass.ts` | `app/limits` |
| 14 | `src/journey/seruvenEnemies.ts` | `sim/balance` → `app` → `ui` → `i18n` zinciri |
| 15 | `src/journey/seruven.ts` | `app/limits`, `world`, `yerlesim` |
| 16 | `src/sim/balance.ts` | `app/setup`, `app/sheetFoe`, `ui/session` |
| 17 | `src/app/features.ts` | `localStorage`; `createMapBattle` okuyor |
| 18 | `src/rules/dice.ts` | `Math.random` varsayılanları (attack/rest de) |
| 19 | `src/battle/b93fixtures.ts` | `vitest` içe aktaran test dışı dosya |
| 20 | `src/battle/srdD1.ts` | `structuredClone` |

## 3. Veri yükleme

| Parça | Bugün | Vite'sız ortamda |
|---|---|---|
| `loadMonsters()` | 8 JSON, dinamik `import()` (Vite parçası); `monsters`, `katalogMonsters`, `attackRiders`, `monsterSpells`, `bossDengeEski` modül dizilerine doldurur | Node'da çıplak JSON `import()` için `with { type: 'json' }` gerekir; gömülü motorda dosya sistemi yok. |
| `loadClassData()` | 15 JSON + `rules/mcImpl` + `rules/sockets` dinamik; kancaları bağlar (`setMcImpl`, `setSocketImpl`) | Aynı sorun. Ayrıca `aciklamalar-tr/en`, `buyu-betimleme` (görünüm metni, ≈0,6 MB) de yükleniyor. |
| `loadMonsterDescriptions()` / EN | Yalnız Dungeondex | Çekirdeğe gerekmez (≈0,65 MB). |
| Haritalar | `maps.ts` derleme anında `harita/*/*.json` (57 dosya, 0,29 MB) | `import.meta.glob` Node'da yok. |
| İçerik paketleri (`icerik/ek-*.json`, 12 dosya, 0,41 MB) | `content/store.ts` `loadLocalFolder`, `?raw` glob; sim `loadSimContent` | Saf kısım: `parsePack` + `applyPackSubclasses` (`content/schema.ts`, `paket.ts`). |
| Kayıt | `app/battleSave.ts`: `{ version, savedAt, events, content?, hp? }`, `replay(events)`; `battle_started` olayı başlangıç durumunun tamamını taşır | Saf; yalnız depolama ve `ui/session` ayrılmalı. |
| Kural sürümü | `data/kural-surumu.json` `surum` (127) → `CURRENT_RULES`; ≈60 `*Surum.ts` sabiti statik içe aktarma; `setDefaultRuleVersion` | Sorun yok (glob yalnız `surumEnSon.ts`, testte). |

**En küçük değişiklik listesi (Vite'sız yükleyici):**

1. **Hiç kod değiştirmeden:** esbuild ile tek dosya paketleme + 30 satırlık bir eklenti (`import.meta.glob`'u derleme anında
   açar). Bölüm 5'teki ölçüm bununla yapıldı: JSON'lar pakete gömülür, dinamik `import()`'lar söz (Promise) olarak kalır,
   `loadMonsters`/`loadClassData` aynen çalışır. Gömülü motor için yalnız `process.env.NODE_ENV` tanımı (React yüzünden) ve
   `structuredClone`/`Array.prototype.at` çoklu dolgusu gerekti.
2. **Kalıcı çözüm (küçük kod değişikliği):**
   - `src/map/maps.ts`: glob yerine `registerMaps(raw: RawMap[])`; Vite girişi glob'la, diğer ortamlar derleme betiğinin
     ürettiği dizinle çağırır.
   - `src/data/index.ts`: `loadMonsters`/`loadClassData` içindeki `import()` listesini bir sağlayıcıya bağla
     (`setDataProvider({ json(name): Promise<unknown> })`); varsayılan sağlayıcı bugünkü Vite `import()`'ları. Görünüm
     metinlerini (`aciklamalar-*`, `buyu-betimleme`) ayrı `loadDescriptions()`'a ayır.
   - `src/content/store.ts`: `loadLocalFolder`'ın doğrula-uygula çekirdeğini `content/paket.ts`'e taşı
     (`applyPacks(texts: string[])`); `localStorage` ve klasör seçici arayüzde kalır.
   - `src/app/battleSave.ts`: `serialize/restore` saf kısmını `src/battle/save.ts`'e; depolama arayüzde.

## 4. Genel API yüzeyi

En küçük işlev seti (bugünkü adlarıyla; hepsi var, yalnız ikisi yanlış katmanda):

| İşlev | Bugünkü yer | Not |
|---|---|---|
| `loadContent(provider?)` | yok (`loadMonsters` + `loadClassData` + `loadSimContent`) | Tek giriş olarak yazılmalı. |
| `combatantFromSheet(sheet, opts)` / `combatantFromMonster(m, opts)` | `battle/create.ts` | |
| `createMapBattle(participants, choice, rng)` | `app/setup.ts` | Çekirdeğe taşınmalı; `Session` yerine `{ state, events }` dönmeli. |
| `startBattle(id, env, participants, rng, opts)` | `battle/create.ts` | Haritasız / el ile yerleşim. |
| `execute(state, cmd, ctx, rng)` → `{ ok, state, events } \| { ok: false, error }` | `battle/commands.ts` | |
| `contextFor(state, actorId)` | `ui/session.ts` | Çekirdeğe taşınmalı. |
| `applyEvent(state, e)` / `applyEvents` / `replay(events)` | `battle/reduce.ts` | |
| `chooseCommand(state)` (YZ kararı) | `battle/ai.ts` | Zorluk `state.yz`'den. |
| `previewCommand(state, cmd, ctx?, opts?)` | `battle/ai/preview.ts` | Hamle önizlemesi. |
| `seededRng(seed)`, `Rng`, `rollTag` | `rules/dice.ts` | Elle zar için `manualDice.ts` (`NeedDice`). |
| `serializeBattle(events)` / `restoreBattle(text)` | `app/battleSave.ts` | Saf kısmı taşınmalı. |
| `CURRENT_RULES`, `SAVE_VERSION`, `LOADABLE_VERSIONS` | `battle/ruleVersion.ts`, `app/battleSave.ts` | |

Tür tanımları: `src/battle/types.ts` (2 677 satır; `Combatant`, `BattleState`, **`Command` 94 dal**, **`BattleEvent` 147 dal**,
`CommandContext`, `CommandResult`), `src/rules/stats.ts` (`CharacterSheet`), `src/data/types.ts` (57 tür: `Monster`, `Spell`,
`Item`…).

**JSON şeması denemesi** (`ts-json-schema-generator`, yalnız geçici klasörde):

| Kök | Süre | Sonuç |
|---|---:|---|
| `Command`, `BattleEvent`, `BattleState` tek şemada (paylaşılan tanımlar) | ≈2 sn | Hatasız; 103 tanım, 370 kB; yalnız 4 serbest (`unknown`) ve 2 serbest sözlük alanı. |
| Aynıları tanımları satır içi açılmış (`--expose none`) | ≈2 sn her biri | `Command` 138 kB, `BattleState` 2,0 MB, `BattleEvent` 6,6 MB (tekrar yüzünden; kullanılmamalı). |

Maliyet: şema üretimi bedava (tür dosyaları zaten tam ve `unknown` neredeyse yok). Asıl maliyet Unreal/C++ tarafında:
94 + 147 dallı ayrık birleşim ve ≈100 iç içe tür için kod üretimi (ör. quicktype → C++/USTRUCT) ya da yalnız JSON
(`FJsonObject`) okuma. Önerim: C++ durumu **tiplememek**, yalnız komut gönderip olay/durum JSON'u okumak; tipli yapıyı
sadece arayüzün gösterdiği alt kümeye (konum, HP, durumlar, sıra) üretmek. Şemanın güncelliği CI'da üretip farkla
denetlenmeli (her yeni olay ya da alan şemayı değiştirir).

## 5. Çıplak Node ve gömülü JS ölçümü

İki betik yazıldı (depoya eklenmedi):

- **A, `sim:tek` aynen:** `src/sim/run.ts` esbuild + glob eklentisiyle tek `.mjs` (8,85 MB), `node` ile.
- **B, en küçük çekirdek betiği (≈50 satır):** yalnız `data` + `battle` + `battle/ai` + `rules` + `map`; 4 canavar
  (Knight, Warrior Veteran, Priest, Mage) ↔ 6 canavar, `getMap` + `startBattle` + başlangıç bölgesine `place` +
  `start_battle`, sonra `chooseCommand` → `execute` döngüsü (sim'in `playBattle`'ı), tohumlu Rng. İki eksik
  görüldü: yerleşim (`createMapBattle`) ve yetki bağlamı (`contextFor`) çekirdekte yok, betikte satır içi yazıldı.

Makine: 4 çekirdekli bulut kabı, Node 22.23. QuickJS 2021-03-27 (`qjs`, JIT'siz yorumlayıcı).

| Ölçüm | Savaş | Süre | Savaş başı | YZ kararı ort. | `execute` ort. | En çok bellek (RSS) | Sonuç imzası |
|---|---:|---:|---:|---:|---:|---:|---|
| A, `sim:tek` Çöl, Node (paket) | 5 | 24,4 sn | 4,9 sn | | | 333 MB | Çöl %100, 6,8 tur |
| A, `sim:tek` Çöl, vite-node | 5 | 32,8 sn | 6,6 sn | | | 765 MB | aynı satır |
| A, Çöl + Kale, Node (paket) | 2×20 | 233 sn | ≈5,8 sn | | | | Çöl %70, Kale %10 |
| B, Çöl, Node | 20 | 40,0 sn | 2,0 sn | 13,7 ms | 0,25 ms | 300 MB | %75 |
| B, Kale, Node | 20 | 199,4 sn | 10,0 sn | 52,9 ms | 0,34 ms | 305 MB | %55 |
| B, Çöl, Node | 5 | 7,6 sn | 1,5 sn | 11,2 ms | 0,29 ms | 215 MB | `8465d10c` |
| B, Çöl, **QuickJS** | 5 | 83,2 sn | 16,6 sn | 124,8 ms | 1,16 ms | **33 MB** | **`8465d10c`** |

Bulgular:

- Paketlenmiş çekirdek çıplak Node'da vite-node'dan ≈%25 hızlı ve yarı bellekle çalışıyor; sonuç satırı aynı.
- **Belirlenimcilik motorlar arası korunuyor:** aynı 5 savaş Node (V8) ve QuickJS'te aynı imzayı verdi (tur, kazanan,
  bütün HP'ler). `localeCompare` riski bu örnekte görünmedi, yine de kod noktası karşılaştırıcısına çevrilmeli.
- Yükleme hızlı: veri hazırken `loadMonsters` + `loadClassData` 20–40 ms.
- Süre neredeyse tamamen yapay zekâda: Kale'de karar başına 53 ms, `execute` 0,34 ms. QuickJS'te `execute` 4×, YZ ≈11×
  yavaş (önizleme ve kuru çalıştırma yoğun nesne kopyalıyor).

**YZ karar süresiyle ilişki** (`sim:yz-sure -- 3 kale --parti buyucu`, bu makinede, vite-node): ort. 38,8 ms, p95 132 ms,
en uç 2 381 ms (Vex, 1. tur `cast_spell`); depodaki telefon bütçesi (`data/yapay-zeka.json` `butce`: ×4, ort ≤ 250 ms,
tek ≤ 1 500 ms) ort. ✓, en uç ✗.

| Çalışma ortamı | Çarpan (ölçülen/tahmin) | Ort. karar | p95 | En uç |
|---|---:|---:|---:|---:|
| Node / V8 JIT (Unreal'da V8 eklentisi, ör. Puerts) | 1× (ölçülen) | 39 ms | 132 ms | 2,4 sn |
| QuickJS 2021 (JIT'siz) | ≈11× (ölçülen, YZ) | ≈430 ms | ≈1,5 sn | ≈26 sn |
| Yeni QuickJS sürümleri (quickjs-ng) | ≈8–10× (tahmin) | ≈0,3–0,4 sn | ≈1,1–1,3 sn | ≈20 sn |
| Konsol (JIT yasak: yalnız yorumlayıcı ya da V8 jitless) | ≈10–15× (tahmin) | ≈0,4–0,6 sn | ≈1,3–2 sn | ≈25–35 sn |

Sonuç: `execute`/`replay` (kural motoru) gömülü yorumlayıcıda rahat (1 ms altı); **YZ kararı** yorumlayıcıda sıra
bekletir. Konsolda (JIT yok) YZ ya ayrı iş parçacığında zaman bütçeli çalışmalı (aday sayısını kesme, en iyiyi döndürme),
ya da sıcak yolları (`ai.ts` aday üretimi, `ai/preview.ts` kuru çalıştırması) C++'a taşınmalı.

## 6. Boyut

| Parça | Boyut |
|---|---:|
| Çekirdek kaynak (test dışı `.ts`): `battle` 3,53 MB, `rules` 0,40, `content` 0,15, `data` 0,13, `map` 0,08 | 4,29 MB (yorum yoğun) |
| Savaş kapanışındaki JSON (114 dosya; haritalar dahil) | 4,83 MB |
| Bunun görünüm metni payı (`aciklamalar-*`, `buyu-betimleme`; çekirdeğe gerekmez) | ≈1,23 MB |
| `icerik/ek-*.json` (12 paket) | 0,41 MB |
| Tek dosya paket (B): ham / küçültülmüş / gzip | 7,7 / 5,1 / 1,25 MB |
| Karşılaştırma: `data/` bütün JSON (265 dosya) | 9,0 MB |

En büyük 10 dosya (kapanış, diskte):

| # | Dosya | kB |
|---:|---|---:|
| 1 | `data/items-katalog.json` | 713 |
| 2 | `data/monsters.json` | 499 |
| 3 | `data/srd/spells.json` | 384 |
| 4 | `data/aciklamalar-en.json` (görünüm) | 379 |
| 5 | `data/aciklamalar-en-canavar.json` (görünüm, yalnız Dungeondex) | 346 |
| 6 | `data/aciklamalar-tr-canavar.json` (görünüm, yalnız Dungeondex) | 306 |
| 7 | `src/battle/ai.ts` | 248 |
| 8 | `src/battle/spells.ts` | 189 |
| 9 | `src/battle/types.ts` | 172 |
| 10 | `data/spells.json` | 162 |

## 7. Sonuç ve öneri

### (a) Ayrı pakete ayırma adımları

Sıra önemli: her adım tek başına yeşil kalır, kural ve kayıt sürümü değişmez (yalnız yer değiştirme ve enjeksiyon;
doğrulama mevcut testler + `sim` imzası + matris regresyonu).

| # | Adım | İçerik | Tahmini iş |
|---:|---|---|---:|
| 1 | Sızıntı temizliği | `limits.ts` → `src/rules`; `issueText` enjeksiyonu; avatar çözücüsü kancası (React bağı kopar); `contextFor`/`GM_CONTEXT` → `src/battle/context.ts`; `createMapBattle`'ın saf kısmı → `src/battle/setupMap.ts` (ev kuralları parametre); `sheetFoe` → `src/battle`; `seruvenEnemies`'in `sim/balance` bağı; fikstürlerin yeri | 2–3 gün |
| 2 | Veri sağlayıcısı | `registerMaps`, `setDataProvider`, `loadContent()`, görünüm metinlerini ayrı yükleme, `applyPacks(texts)`, kayıt `serialize/restore` saf modülü | 2 gün |
| 3 | Belirlenimcilik sertleştirme | 31 `localeCompare` → kod noktası karşılaştırıcısı (imza değişmemeli; Node ↔ QuickJS altın testi), `Math.random` varsayılanlarını kaldır, `structuredClone` yardımcısı | 1 gün |
| 4 | Paket sınırı | `packages/cekirdek` (npm workspace ya da `tsconfig` yolu), içe aktarma yasağı testi (çekirdekten `app/ui/screens/i18n/react` yasak; `src/data/srdIds.test.ts` gibi), esbuild hedefi `cekirdek.mjs` (ES2020, nötr platform) | 1–2 gün |
| 5 | API + köprü | `src/cekirdek/api.ts` (Bölüm 4 tablosu) ve metin giriş/çıkışlı köprü (`execute(jsonState, jsonCmd)` → JSON) | 1 gün |
| 6 | Şema | Şema üretim betiği + CI fark denetimi; C++ tarafı ayrı iş | 1 gün |
| 7 | (İsteğe bağlı) hata metinleri | 683 satır içi TR metni → kod + parametre (arayüz çevirir) | 4–6 gün |
| | **Toplam** | 1–6 | **8–10 gün** (+7 ile 12–16 gün) |

Unreal tarafındaki iş (JS motoru gömme, köprü, görünüm) bu tahmine dahil değil.

### (b) Kullanıcının kararı

1. **Gömme yolu:** V8 eklentisi (Puerts vb.; PC'de JIT'li, ölçüme göre bugünkü hız), QuickJS (küçük, 33 MB, ama YZ ≈11×
   yavaş), yan süreç Node (en kolay, konsolda yok) ya da C++'a yeniden yazma (en pahalı). Konsol hedefi varsa JIT yasağı
   nedeniyle YZ'nin zaman bütçesi ya da C++'a taşınması da karar.
2. **Kapsam:** Serüven/Yolculuk/Hapishane (`src/journey`), dünya haritası ve yerleşimler çekirdeğe mi, yoksa yeni oyunda
   yeniden mi yazılacak? Öneri: yalnız savaş çekirdeği + `journey/engine.ts`, `encounter.ts`, `moral.ts`.
3. **Görünüm verisi:** jeton/avatar alanları ve açıklama metinleri (≈1,2 MB) çekirdek durumunda kalsın mı?
4. **Eski kural dalları:** 127 kural sürümünün eski yolları yeni oyunda gerekli mi? Yeni oyun yeni bir kayıt evreniyse
   eski sürüm katmanları (`*-eski.json`, `srd-duzeltme.json`, sürüm dalları) budanabilir; büyük boyut ve bakım kazancı, ama
   bu depodaki eski kayıtlarla uyumu ayırır.
5. **Depo düzeni:** aynı depoda workspace paketi mi, ayrı depo mu (iki oyunun kural değişikliklerini kim, nasıl eşitler)?
6. **İçerik ve lisans:** SRD 5.2.1 (CC-BY-4.0) atfı yeni oyunda da gerekli; `icerik/ek-*.json` paketleri ve özgün
   katalog (eşya, kâğıt boss, imza alt sınıflar) için avukat onayı (2026-12-05) bu oyun içindi: yeni oyunda kullanım ayrıca
   onaylanmalı.
7. **Hata metinleri:** motor Türkçe metin mi döndürmeye devam etsin (arayüz kalıpla çevirir), yoksa kod + parametreye mi
   geçilsin (adım 7)?

## 8. Adım 3 planı: belirlenimcilik (O5 öncesi; kullanıcı kararı 2026-12-12)

Karar: ayrımın yalnız 3. adımı, çevrimiçi odanın internet aşaması (O5, Supabase) **öncesinde** yapılacak; şimdi yapılmadı.
Diğer adımlar (1, 2, 4–7) ve Bölüm 7(b)'deki 7 karar bekliyor.

**Güncelleme (2026-12-20):** risk yeniden değerlendirildi ve görev planı yenilendi: `CEKIRDEK-3-PLAN.md`. Bulgu: oyuncu cihazı
savaşı yeniden hesaplamaz (yalnız reducer); aşağıdaki gerekçe istemcinin seçim yaptığını varsayıyordu.

**Neden O5 öncesi:** odada host ve her istemci aynı olaylardan kendi reducer'ıyla durumu kurar (`seq`/`ozet` eşitlemesi). Aynı
tarayıcı ya da aynı yerel ağdaki cihazlarda dil ayarı çoğunlukla ortak; internette farklı dil/bölge ayarlı cihazlar buluşur.
`localeCompare` yerel ayara göre farklı sıra verebilir: sıralamaya bağlı bir seçim (YZ adayı, aura sırası, hedef listesi)
cihazlar arasında ayrışırsa `ozet` tutmaz ve istemci sürekli yeniden eşitlenir.

**Envanter (2026-12-12, `birlesik`):**
- `localeCompare`: çekirdekte (`src/battle`, `src/rules`, `src/data`, `src/map`, `src/journey`, `src/content`; testler hariç)
  34 çağrı, 25 dosya. Savaşı etkileyenler: `battle/ai.ts`, `ai/power.ts`, `kaleKapi.ts`, `imza.ts`, `imza122.ts`, `imzaK54c.ts`,
  `polymorph.ts`, `monsters.ts`, `yeniImza.ts`, `paket/index.ts`, `paket/p9.ts`, `katalog109.ts`, `katalog109Leg.ts`, `surfaces.ts`,
  `highlands.ts`, `desert.ts`, `auraCore.ts`, `stormStage.ts`, `freeShape.ts`, `boss.ts`; yükleme/araç: `rules/advancement.ts`,
  `map/maps.ts`, `map/izgara/veri.ts`, `content/store.ts`, `content/paketDurum.ts`.
- `Math.random` varsayılanı: `rules/attack.ts` (`resolveAttack`, `resolveSave`), `rules/rest.ts` (`shortRest`), `rules/dice.ts`
  (`rollDie`, `rollDice`, `rollExploding`, `rollD20`). Motor bunları hep `rng` vererek çağırıyor; varsayılan yalnız eski test ve
  araç çağrıları için. `room/code.ts`'teki `Math.random` oda kodu üretimi (oyun durumuna girmez), kalır.

**Yapılacaklar (tahmini 1 gün; kural sürümü ve kayıt sürümü değişmemeli):**
1. Tek karşılaştırıcı `src/rules/order.ts` `cmpCode(a, b)` (UTF-16 kod noktası; `a < b ? -1 : a > b ? 1 : 0`). 34 çağrı buna
   geçer. Türkçe/İngilizce ad sıralaması gereken **arayüz** listeleri (`src/ui`, `src/screens`) dokunulmaz; çekirdek yalnız
   kimlik (ASCII) sıralar.
2. Eşitlik kanıtı: çağrıların gördüğü anahtarlar ASCII kimlik mi? Değilse (ad, TR karakter) imza değişebilir; o çağrı için ayrı
   karar. Kanıt: `sim` imzası (dört senaryo, birkaç tohum) ve matris regresyonu önce/sonra aynı; Node'u `LANG=tr_TR` ve
   `LANG=en_US` ile ayrı çalıştıran altın testi (iki imza eşit).
3. `Math.random` varsayılanları kalkar (`rng` zorunlu); derleyici kalan çağıranları gösterir, testler `scripted`/`seeded` verir.
4. `structuredClone` kullanan tek çekirdek dosyası yardımcıya alınır (QuickJS/eski WebView uyumu; APK için de yararlı).
5. Kilit testi: çekirdek dosyalarında `localeCompare` ve varsayılan `Math.random` yasak (`srdIds.test.ts` gibi tarama).
