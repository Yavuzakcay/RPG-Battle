# Dice & Hex

## Proje özeti

D&D 5e **SRD 5.2.1** (CC-BY-4.0) tabanlı, Türkçe (ve İngilizce) arayüzlü altıgen haritalı savaş simülatörü (React + TypeScript + Vite). Oyunun adı "Dice & Hex"; tek kaynak `APP_NAME` (`src/app/appName.ts`).

- Ana menü: Karakterlerim, Oda kur, Odaya katıl, Akın, Dungeondex, Ayarlar (Serüven bayrakla gizli).
- Savaş altıgen haritalarda (flat-top, odd-q) oynanır; zarlar otomatik ya da fiziksel; yapay zekâ iki tarafı da oynayabilir.
- Ana parçalar: kural motoru (`src/rules`, `src/battle`), haritalar (`harita/`), veri (`data/`), arayüz (`src/screens`, `src/ui`), çevrimiçi oda (`src/room`), yolculuk/Serüven (`src/journey`), denge simülasyonu (`src/sim`).
- Alan ayrıntıları `.claude/rules/*.md` dosyalarındadır ("Belge haritası").

## Mimari kurallar

- **Command → `execute` → Events → reducer.**
  - Her oyun değişikliği bir komuttur (`src/battle/types.ts` `Command`).
  - `execute(state, cmd, ctx, rng)` doğrular ve olay listesi üretir.
  - Durum yalnızca `applyEvent` (reducer, `src/battle/reduce.ts`) ile değişir.
  - Olaylar baştan oynatılınca aynı durum çıkmalı (`replay`).
- **Saf kural modülleri.**
  - `src/rules/*` ve `src/battle/*` yan etkisizdir; React, DOM ya da `localStorage` içermez.
  - Arayüz (`src/MapBattle.tsx`, `src/screens/*`, `src/ui/*`) yalnızca komut gönderir ve durumu çizer.
- **Rng enjeksiyonu.**
  - Zar atan her fonksiyon `rng: Rng` parametresi alır; `Math.random` doğrudan çağrılmaz.
  - Testler `scripted(...)`, simülasyon `seeded(seed)` kullanır; sonuçlar tekrarlanabilir.
  - Görev CEKIRDEK-3: zar atan kural işlevlerinde (`rollDie`, `rollDice`, `rollD20`, `resolveAttack`, `resolveSave`, `shortRest`…) `rng` zorunlu, varsayılan `Math.random` yok; çekirdekte (`src/battle`, `src/rules`, `src/map`, `src/room`, `src/content`, `src/journey`) eşitlik bozma `localeCompare` ile değil `src/rules/order.ts` `cmpCode` ile (cihazın dilinden bağımsız). Kilit testi `src/data/cekirdekBelirlenim.test.ts` (iki gerekçeli istisna), dil testi `node scripts/cekirdek3-dil.mjs`. Arayüz ad sıralamaları kullanıcının dilinde kalır.
  - Zar çağrılarına kimin/ne için attığı `rollTag(rng, { by, kind })` ile iliştirilir; kancasız Rng'de etkisizdir.
  - Elle zar (`src/rules/manualDice.ts`): adım `(rng) => sonuç` olarak zar defteri üstünden çalışır; elle zar gerekince `NeedDice`, arayüz zarı ister ve adımı aynı zarlarla yeniden çalıştırır. Simülasyon her zaman otomatik atar; yapay zekâ turunun zarları zar moduna göre Game Master'dan istenir.
  - Arayüzden gelen her adımın zarları `dice_rolled` olayına yazılır (durumu değiştirmez; zar animasyonu ve elle girilen zarların kaydı).
- **Canavar ve sınıf verisi tembel yüklenir:** `loadMonsters()` çağrılmadan `getMonster`, `loadClassData()` çağrılmadan sınıf ilerlemesi (`getProgression`, `deriveStats`, `combatantFromSheet`) çalışmaz. Testler `src/test-setup.ts` ile, simülasyon betikleri en üstte `await Promise.all([loadMonsters(), loadClassData()])` ile yükler; uygulama karakter ekranlarından önce yükler.
- **Kimlik kuralı:** Yeni eklenen her büyü, özellik, tür özelliği (`species:<tür>/<özellik>`), feat, silah ve eşyanın sabit bir `id`'si olur ve bir `data/srd/` kaydıyla eşleşir. Silah, büyü ve eşyada `srd: "<dosya>:<kimlik>"` yazılır (`weapons:dagger`, `spells:fire-bolt`, `magic-items:potions-of-healing`, `gear:acid`). Feat ve sınıf özelliği anahtarları SRD kimliğidir. `src/data/srdIds.test.ts` kimliksiz, yinelenen ya da SRD karşılıksız kaydı reddeder. Kimlikler değişmez (ileride "Dungeondex" açıklamaları bunlara bağlanacak).
- **Veri JSON'da, kodda değil.**
  - Yeni sabit değer önce JSON'a.
- **Görsel ile mekanik ayrı.** Jeton ölçeği yalnızca görseldir; her yaratık tek altıgen kaplar, tıklama alanı kendi altıgenidir (Görev A6 bayrağı `multiHex` açıkken büyük yaratık gövdesi kadar; varsayılan kapalı).
- **Kural sürümü:** güncel sayı `data/kural-surumu.json` `surum` (kodda `src/battle/ruleVersion.ts` `CURRENT_RULES`); savaş durumunda `kuralSurumu` (yoksa 1: eski kayıt/replay eski kurallar). Yeni sürüm: sabiti kendi `src/battle/<ad>Surum.ts` dosyasında, `data/kural-surumu.json` `surum` ve `note` güncellenir, notu `docs/KURAL-SURUMLERI.md` en üstüne `## Sürüm N` olarak eklenir; CLAUDE.md'ye yazılmaz.
- **Kayıt sürümü** (`src/app/saveKey.ts`): olay biçimi değişince `SAVE_VERSION` artar ve yeni kayıt fikstürü eklenir (ayrıntı `.claude/rules/motor*.md`).
- **Ana parça 500 kB altında** (`data/paket-siniri.json`, `npm run build` denetler); yeni kod tembel parçalara girer.

## Komutlar

```powershell
npm install
npm run dev            # geliştirme sunucusu
npm test               # vitest (birim + arayüz testleri)
npm run typecheck      # tsc --noEmit
npm run build          # typecheck + vite build
npm run build:apk      # APK-SERUVEN-GIZLE: APK yapısı → dist-apk/ (Serüven/Dünya haritası kapalı; data/apk-haric.json yolları çıkarılır, boyut raporu; APK-BOYUT: data/apk-sikistirma.json yeniden sıkıştırma); uçtan uca node scripts/apk-e2e.mjs
npm run check:harita   # her harita/varyant için gerçek tarayıcıda kara ekran kontrolü (Playwright); varsayılan yalnız v2 haritalar (kullanıcı kararı 2026-12-26; `-- --v2` ile aynı) (`izgara/*.harita.json`, satır `-v2-`); eski v1 kayıtları yalnız `-- --v1` ya da `-- --hepsi` ile (KARA-EKRAN-V2)
npm run oda-sunucu     # Görev ODA-2: yerel ağ oda sunucusu (önce npm run build): dist + /oda aktarıcısı, port 5180 (-- --port N), yerel ağ adresleri + QR
npm run check:ses      # gerçek tarayıcıda ses akışı kontrolü (önce sayılmayan ısınma sayfası, ilk açılış sınırı 90 sn; bağlam, önyükleme, otomatik oynatma, kanallar, sahneler, zar sesleri; Playwright)
npm run sim -- 200 --seviye 1 --parti standart   # denge simülasyonu, senaryolar paralel (200 tohum; isteğe bağlı senaryo kimlikleri; --seviye 1|3|5…, --parti standart|barbar|yanel|paladin|monk|fighter|rogue|ranger|buyucu, --is N süreç); sonuç sim-sonuc/ altına da yazılır
```

Varlık betikleri, ölçüm ve SRD komutları ilgili `.claude/rules/*.md` dosyasındadır (tam liste `package.json`).

## Çalışma şekli

- Mekanik donması kaldırıldı (kullanıcı, 2026-11-12); yeni mekanik eklenebilir, kural sürümü ve kayıt sürümü kuralları geçerli.
- **Dil:** Yanıtlar, arayüz metinleri ve belgeler Türkçe. Kod tanımlayıcıları İngilizce olabilir; yorumlar Türkçe.
- **Ekran metinleri** `src/i18n/strings.ts` + `strings.tr2.ts` (TR; giriş ekranı dışındaki her şey ikincide, tembel) ve `src/i18n/strings.en.ts` (EN, tembel), aynı yapı; arayüz `t()` ile okur, koda metin yazılmaz. "Game Master" yazılır, "GM" değil.
- **Komutlar:** Kullanıcıya verilen komutlar PowerShell sözdiziminde.
- **Küçük adımlar:** Her adımda typecheck, ilgili testler ve build yeşil kalmalı (ayrıntı: hafif doğrulama modu).
- **Hafif doğrulama modu (kalıcı kural; kullanıcı kararı 2026-11-22, 2026-11-26 güncellemesi, DECISIONS.md):**
  - Her görevde yalnız: `npm run typecheck`, o görevin dokunduğu dosyalarla ilgili testler ve `npm run build`.
  - `npx vitest run src/battle/tabanTarama.test.ts` her PR'da koşulur, neye dokunduğuna bakılmaz (kullanıcı kararı 2026-12-26: iki günde iki kez `birlesik`'i kırmızı bıraktı); birleştirmeden önce güncel `birlesik` alındıktan sonra bir kez daha.
  - `src/battle`, `src/screens` ya da `src/ui` modüllerinin içe aktarmalarına dokunan her görevde ayrıca `npx vitest run src/app/modulBaslatma.test.ts src/app/kancaYaprak.test.ts` (döngüsel içe aktarma başlatma hatası; KALE-DONGU-DUZELT). Modül düzeyinde çağrılan `register*` kaydı ve tuttuğu durum yaprak modülde durur (`reactionHooks.ts`, `moduleHooks.ts`, `turnHooks.ts`…); kaydeden modül kayıt fonksiyonunu doğrudan yapraktan içe aktarır.
  - Oda aktarıcısının tür denetimi her PR'da birleştirmeden önce çalışır, çünkü ortak dosyalar oraya beklenmedik yerden ulaşabiliyor (`oda-sunucu-cf` içinde, gerekiyorsa önce `npm ci`: `npx tsc --noEmit` ve `npx wrangler deploy --dry-run`). Aktarıcı motor zincirini de içe aktarır ve orada tarayıcı türleri (DOM) yoktur; aynı denetim yayının adımıdır, kırmızıysa oyun da yayınlanmaz.
  - Eski (v1) haritalar yok sayılır (kullanıcı kararı 2026-12-26): denetime, ölçüme, görsel teste ve yeni işlere girmez; dosyaları eski kayıtlar için durur, silinmez.
  - `check:harita` ve `check:ses` yalnız gerektiğinde (kullanıcı kararı 2026-12-24; `check:harita` hep `-- --v2` ile, eski haritalar denenmez, kullanıcı kararı 2026-12-26). `npm run check:harita -- --v2`: PR harita verisini/görselini, savaş ekranını ya da harita çizimini (`src/MapBattle.tsx`, `src/ui/`, `src/map/`, `harita/`, `public/maps/`) veya App/ekran yüklemesini değiştiriyorsa. `npm run check:ses`: PR ses kodunu, `data/ses*.json`'ı ya da `public/ses/`'i değiştiriyorsa (bulutta TimeoutError verirse rapora gerçek durum yazılır). Diğer PR'larda atlanır, raporda "atlandı (ilgisiz)" yazılır; gece tam testinde (GECE-TAM-TEST) ikisi de her zaman çalışır. Bulut ortamında Playwright'ın kendi Chromium sürümü yoksa ("Executable doesn't exist") ikisi de ortamdaki tarayıcıyla çalıştırılır: `PW_CHROMIUM=/opt/pw-browsers/chromium npm run check:harita -- --v2` (aynı biçimde `check:ses`; PowerShell'de `$env:PW_CHROMIUM="/opt/pw-browsers/chromium"`).
  - Görev sonunda tam `npm test` çalıştırılmaz. Tam `npm test` günde bir kez, akşam en sonda, kullanıcı istediğinde ayrı görev olarak (GECE-TAM-TEST). Yeşil bitince sınadığı commit'i asıl siteye o yayınlar (kullanıcı kararı 2026-12-24; kırmızıysa yayınlamaz): `gh api -X POST repos/Yavuzakcay/RPG-Battle/actions/workflows/yayin.yml/dispatches -f ref=birlesik -f 'inputs[hedef]=asil' -f 'inputs[commit]=<40 haneli commit>'`. Başka görev asıl siteyi yayınlamaz.
  - Uzun testleri arka planda başlatıp sonuç gelmeden "geçti" denmez; rapora gerçek durum yazılır.
  - Denge ölçümü yalnızca yeni parti eklenen görevlerde ve 100 tohumla; 200 tohum, eski partilerin tam ölçümü ve düşman listesi düzeltme denemeleri yapılmaz, aralık dışı satırlar `harita/belgeler/DENGE.md`'ye yazılır. Ortak motor değişirse yalnızca 3–4 senaryolu hızlı regresyon. Ekran görüntüsü yalnızca arayüz değişen görevlerde ve tek görüntü. Tam ölçüm, düzeltme ve optimizasyon "Dungeondex öncesi tam test turu" görevine kalır; kullanıcı o görevi verene kadar yapılmaz.
- **Kararlar** `DECISIONS.md`'ye yazılır, en yeni karar en üstte. Denge ölçümleri `harita/belgeler/DENGE.md`'ye.
- **Commit mesajı tırnak içinde verilir:** `git commit -m "Kısa açıklama"`.
- Rapor kısa tutulur; arayüz değişikliklerinde ekran görüntüsü alınır, ekran ve rapor görselleri depoya girmez, sohbette gösterilir (kullanıcı kuralı 2026-12-26).
- **Görev notu CLAUDE.md'ye yazılmaz** (kalıcı kural): ilgili `.claude/rules/*.md` dosyasına ve `DECISIONS.md`'ye yazılır. Sınırlar: CLAUDE.md 25.000, rules dosyası 20.000 karakter (`src/app/belgeBoyut.test.ts`); dolan dosya bölünür, her rules dosyasında `paths` bulunur.

## Yasaklar

- **PHB ya da "converting to SRD" PDF'lerini asla commit etme.** Depoda yalnızca CC lisanslı `docs/SRD_CC_v5.2.1.pdf` bulunur.
- **`npm audit fix --force` kullanma.**
- **`harita/` içinde yalnızca belirtilen alt klasörler:** `harita/<bolge>/` (harita JSON'u `<ad>.json`, `gorsel/`, `onizleme/`, `prompt/`, `duzeltme/`, `izgara/` (v2 ızgara JSON'u `<kimlik>.json`, Görev V2-HARITA A), `README.md`), `harita/belgeler/`, `harita/_ortak/`. Bölge klasörünün kökünde harita dışı JSON olmaz (yükleyici okur). Test fikstürleri `src/map/fixtures/` altında.
- Görselleri (resim dosyalarını) testlere sokma; testler yalnızca dosya adlarını listeleyebilir (`import.meta.glob`, tembel).
- Mevcut testleri bozma. Bir test veriye bağlı bir değeri sınıyorsa, değeri güncellemenin gerekçesini commit'te yaz.
- Lisans ve atıf dosyalarına dokunma (`NOTICE`, lisans metinleri).
- **Geri alma komutları:** İşlenmemiş değişiklik varken `git checkout -- .`, `git reset --hard`, `git clean` ve benzeri toplu geri alma komutlarını çalıştırma; geçici dosyaları adıyla, tek tek sil.
- Canavar verisini (`data/monsters.json`) denge için değiştirme. Denge, senaryodaki düşman listesiyle yapılır; canavar verisi için yalnızca öneri yazılır. (İstisna: SRD stat bloğu uyumu için eksik/yanlış alan düzeltmesi, DECISIONS'a yazılır; KAPSAM103.)

## Belge haritası

| Yer | İçerik |
|---|---|
| `.claude/rules/motor.md` | Savaş motoru |
| `.claude/rules/sinif.md` | Sınıflar ve karakter kuralları |
| `.claude/rules/alt-sinif.md` | Alt sınıflar ve dış içerik |
| `.claude/rules/buyu.md` | Büyüler, alanlar ve süren etkiler |
| `.claude/rules/canavar.md` | Canavarlar ve bosslar |
| `.claude/rules/esya.md` | Eşyalar ve silahlar |
| `.claude/rules/binek.md` | Binek |
| `.claude/rules/harita-1.md`, `.claude/rules/harita-2.md` | Haritalar ve harita mekanikleri |
| `.claude/rules/jeton-efekt-1.md`, `.claude/rules/jeton-efekt-2.md` | Jetonlar, sprite ve efektler |
| `.claude/rules/arayuz-1.md`, `.claude/rules/arayuz-2.md` | Arayüz, uygulama ve derleme |
| `.claude/rules/oda.md` | Çevrimiçi oda |
| `.claude/rules/akin.md` | Akın |
| `.claude/rules/seruven.md` | Serüven, yolculuk ve dünya haritası |
| `.claude/rules/ses.md` | Ses |
| `.claude/rules/sim.md` | Simülasyon, yapay zekâ ve ölçüm |
| `.claude/rules/veri.md` | Veri ve SRD betikleri |
| `DECISIONS.md` | Kararlar (18 Aralık 2026 ve sonrası) |
| `docs/kararlar/<yıl-ay>.md` | Daha eski kararlar |
| `docs/KURAL-SURUMLERI.md` | Sürüm sürüm kural notları |
| `docs/BILINEN-EKSIKLER.md` | Bilinen eksikler ve önerilen sıra |
| `harita/belgeler/` | Tasarım, denetim ve denge belgeleri (`DENGE.md`) |
