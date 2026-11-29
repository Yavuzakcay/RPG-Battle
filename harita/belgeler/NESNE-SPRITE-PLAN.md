# NESNE-SPRITE-PLAN: harita nesnesi sprite envanteri ve üretim planı

Görev NESNE-SPRITE-ENVANTER (2026-11-29, dal `birlesik`). **Yalnız okuma ve rapor:** kod, veri ve görsel değişmedi.

> **Durum (Görev NESNE-SPRITE, 2026-11-29):** §5 kararlandı (piksel sanat, 256 px, yol B, macenta) ve uygulandı: sayfa 1 ve 2'nin 32 nesnesi
> `public/sprites/nesne-<ad>.webp`, manifest `data/nesne-sayfalar.json`, `npm run sprite-ice -- --sayfa`; durum sprite'ı kodu (§3.5) hazır,
> sayfa 3 çizilmedi. Ayrıntı DECISIONS.md NESNE-SPRITE.
> **Görev NESNE-DURUM-BAGLA (2026-11-29):** sayfa 3 (durum kareleri + iki fıçı) kesildi ve bağlandı; §4'teki sayfa 3 önerisinden farklı
> içerikle çizildi (kapı/kale kapısı kilitli, mangal devrik/sönük, kol, heykel gözü, çadır, yazıt, kazan; köprü/buz mühür kırık yok).
> Ayrıntı ve eksik görsel listesi DECISIONS.md NESNE-DURUM-BAGLA. Aşağıdaki tablo görevin öncesini anlatır. Kaynaklar:

- `data/nesneler.json` `kinds` (34 nesne)
- `data/sprite-esleme.json` `objects`
- `public/sprites/nesne-*`
- `src/MapBattle.tsx` (nesne çizimi), `src/ui/sprites.ts` `objectSprite`, `src/ui/mapView.ts`, `src/ui/camera.ts`, `data/token-sizes.json`
- `scripts/sprite-ice.mjs`, `scripts/efekt-sayfa.mjs`, `scripts/esya-ikon.mjs`, `scripts/lib/madalyon.mjs`
- harita JSON'larındaki `objects` sayımı

## 1. Envanter (34 nesne)

**Sütunlar:**
- **Boy:** `nesneler.json` `size`.
- **Sprite:** `public/sprites/` dosyası; ✗ = emoji çiziliyor (32).
- **Haritada:** harita JSON'larındaki yerleşik adet / harita sayısı. "—" olanlar savaşta oluşur ya da Game Master/Serüven yerleştirir.
- **Hazır ikon:** `public/esya/` altında aynı nesnenin Dungeondex eşya ikonu (bkz. §3.4).
- **Önerilen ad:** `GORSEL-EKSIK.csv` ile aynı.
- **Sayfa:** §4.

`docs/sprite-boyutlari.md`'deki hedef bütün `nesne-` sprite'ları için tek değer: en uzun kenar **96 px**.

| # | Kimlik | TR | EN | Boy | Sprite | Emoji | Haritada | Hazır ikon | Önerilen ad | Sayfa |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `oilBarrel` | Yağ fıçısı | Oil barrel | M | ✓ `nesne-varil` (73×96) | 🛢 | 8 / 4 | `esya/barrel` | — | (3) |
| 2 | `powderKeg` | Barut fıçısı | Powder keg | S | ✓ `nesne-barut-varili` (70×96) | 💣 | 12 / 6 | — | — | (3) |
| 3 | `brazier` | Mangal | Brazier | S | ✗ | 🔥 | **15 / 5** | — | `nesne-brazier` | 1 |
| 4 | `chest` | Sandık | Chest | S | ✗ | 🧰 | **11 / 8** | `esya/chest` | `nesne-chest` | 2 |
| 5 | `bridge` | Köprü | Bridge | L | ✗ | 🌉 | 6 / 3 | — | `nesne-bridge` | 1 |
| 6 | `bonePile` | Kemik yığını | Bone pile | M | ✗ | 💀 | 6 / 2 | — | `nesne-bone-pile` | 1 |
| 7 | `tent` | Çadır | Tent | L | ✗ | ⛺ | 5 / 1 | — | `nesne-tent` | 1 |
| 8 | `door` | Kapı | Door | M | ✗ | 🚪 | 5 / 4 | — | `nesne-door` | 1 |
| 9 | `cudgel` | Nöbetçi sopası | Guard's cudgel | T | ✗ | 🏏 | 4 / 4 | `esya/club` | `nesne-cudgel` | 2 |
| 10 | `gate` | Kale kapısı | Castle gate | L | ✗ | ⛩ | 3 / 3 | — | `nesne-gate` | 1 |
| 11 | `crackedWall` | Çatlak duvar | Cracked wall | L | ✗ | 🧱 | 3 / 1 | — | `nesne-cracked-wall` | 1 |
| 12 | `tree` | Devrilebilir ağaç | Fellable tree | L | ✗ | 🌲 | 2 / 1 | — | `nesne-tree` | 1 |
| 13 | `boulderPile` | Kaya yığını | Boulder pile | L | ✗ | 🪨 | 2 / 1 | — | `nesne-boulder-pile` | 1 |
| 14 | `lever` | Kol | Lever | S | ✗ | 🕹 | 2 / 2 | — | `nesne-lever` | 2 |
| 15 | `table` | Masa | Table | M | ✗ | 🪑 | 2 / 2 | — | `nesne-table` | 2 |
| 16 | `key` | Anahtar | Key | T | ✗ | 🗝 | 2 / 2 | — | `nesne-key` | 2 |
| 17 | `chain` | Zincir | Chain | T | ✗ | ⛓ | 2 / 2 | `esya/chain` | `nesne-chain` | 2 |
| 18 | `statueEye` | Heykelin gözü | Statue's eye | S | ✗ | 👁 | 1 / 1 | — | `nesne-statue-eye` | 1 |
| 19 | `plaque` | Yazıtlı plaka | Inscribed plaque | S | ✗ | 📜 | 1 / 1 | — | `nesne-plaque` | 1 |
| 20 | `ballista` | Balista | Ballista | L | ✗ | 🏹 | 1 / 1 | — | `nesne-ballista` | 1 |
| 21 | `cauldron` | Cadı kazanı | Witch's cauldron | M | ✗ | 🫕 | 1 / 1 | (`esya/pot-iron` benzer) | `nesne-cauldron` | 1 |
| 22 | `iceSeal` | Buz mühür | Ice seal | M | ✗ | ❄ | 1 / 1 | — | `nesne-ice-seal` | 1 |
| 23 | `frozenFall` | Donmuş şelale | Frozen waterfall | L | ✗ | 🧊 | 1 / 1 | — | `nesne-frozen-fall` | 1 |
| 24 | `benchLeg` | Bank bacağı | Bench leg | T | ✗ | 🪵 | 1 / 1 | — | `nesne-bench-leg` | 2 |
| 25 | `bucket` | Kova | Bucket | T | ✗ | 🪣 | 1 / 1 | `esya/bucket` | `nesne-bucket` | 2 |
| 26 | `rock` | Taş | Stone | S | ✗ | 🪨 | — (nesne hareketi, `objectMotion.ts`) | — | `nesne-rock` | 2 |
| 27 | `droppedItem` | Yerdeki eşya | Dropped item | T | ✗ | 🗡 | — (`item_dropped`) | — | `nesne-dropped-item` | 2 |
| 28 | `spellbook` | Büyü kitabı | Spellbook | T | ✗ | 📖 | — (paket `kitapCikis`) | `esya/book` | `nesne-spellbook` | 2 |
| 29 | `sword` | Kılıç | Longsword | M | ✗ | 🗡 | — | `esya/longsword` | `nesne-sword` | 2 |
| 30 | `statue` | Heykel | Statue | L | ✗ | 🗿 | — | — | `nesne-statue` | 1 |
| 31 | `potion` | Şifa iksiri | Potion of Healing | T | ✗ | 🧪 | — | `esya/potion-of-healing` | `nesne-potion` | 2 |
| 32 | `wand` | Magic Missile değneği | Wand of Magic Missiles | T | ✗ | 🪄 | — | `esya/wand-of-magic-missiles` | `nesne-wand` | 2 |
| 33 | `amulet` | Sağlık muskası | Amulet of Health | T | ✗ | 📿 | — | `esya/amulet-of-health` | `nesne-amulet` | 2 |
| 34 | `ring` | Koruma yüzüğü | Ring of Protection | T | ✗ | 💍 | — | `esya/ring-of-protection` | `nesne-ring` | 2 |

**Durumu olan nesneler** (`states`):
- `door`, `gate`: `open` / `closed` / `locked`
- `table`: `tipped`
- `ballista`: `defaultState: loaded`

Bugün durum yalnız emoji yolunda görünüyor: açık kapı kesik çizgili çokgen, kilitte 🔒 eki, devrik masada simge 80° döner (`styles.css` `.map-object`). **Sprite çizilince bu ipuçları kaybolur.** `objectSprite(kind, at)` duruma bakmıyor, varyantı yalnız altıgen hash'iyle seçiyor. Sprite'a geçmeden önce §3.5'teki notu okuyun.

## 2. Savaşta çizim boyutu

**Çizim** (`MapBattle.tsx` "Görev S2: nesneler" bloğu):

```text
<image width = height = HEX_W × scale>, nesnenin altıgen merkezine ortalı (kare kutu, en-boy korunur)
```

- **Dünya ölçüsü:** `HEX_W` = 2 × (1280 / 23) ≈ **111,3** dünya pikseli (`mapView.ts`). `scale`, `sprite-esleme.json` `objects.<kind>.scale` değeridir: fıçılarda 0,85, girdi yoksa 1. Fıçı sprite'ı dünyada ≈ **94,6 px** kare kutuya çiziliyor; 96 px hedefi buradan geliyor.
- **Ekrana çevirme:** ekran pikseli = dünya pikseli × (savaş alanı eni / 1280) × yakınlaştırma (`camera.ts` `scaleOf`). Yakınlaştırma en çok 2,5 (`MAX_ZOOM`). Geniş haritada da kamera ≈15×7'lik pencere gösterdiği için ölçek aynı.
- **Emoji yedeği:** bugün 26 px yazı tipi, altıgenin %78'i büyüklüğünde çokgenin üstünde.

Nesne kutusunun (scale 0,85) ekrandaki boyu. Tahmin: formülden hesaplandı, cihazda ölçülmedi.

| Ekran | Yakınlaştırma 1 | En çok (2,5×) | Cihaz pikseli (DPR) |
|---|---|---|---|
| Masaüstü, savaş alanı 1280 px | ≈ 95 px | ≈ 237 px | DPR 2: 190 / 475 |
| Masaüstü, savaş alanı 1600 px | ≈ 118 px | ≈ 296 px | DPR 2: 236 / 592 |
| Telefon dikey (altıgen ≥ 44–56 px, Görev D ölçeği) | ≈ 37–48 px | ≈ 90–120 px | DPR 3: 110–145 / 270–360 |

**Sonuç:** Bugünkü 96 px çıktı yalnız masaüstünde 1× ve yakınlaştırmasız ekranda keskin. Yakınlaştırmada ve yüksek DPR'de bulanık ya da pikselli görünür.

**Öneri:**
- **Üretim:** hücre **512 × 512** (2048 × 2048 sayfa, 4 × 4).
- **Çıktı:** **256 px**. Canavar jetonlarıyla aynı boyut; `--boyut 256` zaten var, kod gerekmez.
- **Küçültme:** `sprite-ice` en yakın komşuyla küçültür (piksel sanat için). Boyalı üslup seçilirse lanczos gerekir (esya-ikon gibi; küçük kod değişikliği).

**Ölçek önerileri** (yalnız veri, `sprite-esleme.json` `objects.<kind>.scale`):

| Grup | Ölçek | Not |
|---|---|---|
| Tiny | 0,5–0,6 | key, ring, potion, chain… |
| Small | 0,7 | |
| Medium | 0,85 | fıçılarla aynı |
| Large | 1,0–1,15 | gate, tent, tree, statue; kutu altıgen dışına taşar, jetonlar gibi |

Jeton ölçeği tablosunu (`token-sizes.json` `scale`: T 0,3 · S 0,5 · M 1 · L 1,5) doğrudan kullanmayın: Tiny eşya 0,3 ile ≈ 11–14 px'e iner, telefonda okunmaz (`minJetonPx` 18).

## 3. Sayfa kesme: en küçük yol (öneri; hiçbir şey eklenmedi)

### 3.1 `madalyon.mjs` doğrudan uymaz

`scripts/lib/madalyon.mjs` yuvarlak madalyonlar için yazılmış:

- **`medallionRgba`** alfayı madalyon kutusuna oturan bir **elipsle** keser. Kare ya da uzun nesnede (kapı, köprü, kılıç, ağaç) köşeleri yer.
- **`components` + `readingOrder`** hücreyi **bağlı bileşenle** bulur (`minArea` 50 000). Kopuk parçalı nesnelerde hücre başına tek bileşen kuralı bozulur ve `glif.mjs`'deki gibi "birden çok madalyon" hatası verir: zincir halkaları, kemik yığınının kemikleri, mangaldan kopuk kıvılcım, buz mühür kristalleri.
- **Kullanılabilecek parçalar:** `isMagenta` ve `edgeKeyMask` (yalnız kenardan ulaşılan zemini siler, nesnenin içindeki pembe/mor vurgu kalır).

### 3.2 Hazır ızgara kesiciler

| Araç | Ne yapar | Nesne için sorun |
|---|---|---|
| `efekt-sayfa.mjs` `sliceIcons` (`--efekt`, `ikon: true`) | Eşit ızgara; her hücreyi `sprite-ice` `processSprite`'a verir | Çıktı adı sabit `efekt-<onek>-<ad>`. Hücre payı yok, taşan uç kesilir. `--efekt` bütün efekt sayfalarını yeniden keser; klasörsüz ikon sayfası durum ikonu tablosuna (`efektIkonlari`) yazılır. **Nesneye uygun değil** |
| `esya-ikon.mjs` `hucreler` + `sayfaIsle` | Izgara + %15 taşma payı, komşu hücre taşması, despill, macenta cep | Çıktı `public/esya/` + 96'lık kopya, ad kimlikten. Manifest biçimi hazır ama hedef klasör ve tek boyut farklı |
| `sprite-ice.mjs` `processSprite(input, { size })` | Köşeden zemin rengi; **yeşil ya da macenta**; kenardan taşkın dolgu, iç delik, hale, kırpma, en yakın komşu, kayıpsız webp | Tek dosya alır, sayfa kesmez. `input` sharp'a gider, Buffer da olur |

**`sprite-ice` hâlâ yeşil mi bekliyor?** Hayır. Kuyruk 16 K16A'dan beri zemin köşe renginden seçiliyor: macenta köşede `magentish` anahtarı, yoksa yeşil. Belgelerdeki "yeşil zemin" notu (CLAUDE.md, `docs/sprite-boyutlari.md`) eski.

### 3.3 Önerilen en küçük yol (sıfır kod → küçük kod)

**A) Kod yok, hemen:**
1. Gemini 4 × 4 sayfayı üretir.
2. Sayfa 16 ayrı dosyaya elle ya da bir görüntü aracıyla bölünür: `assets-ham/sprite/nesne-<ad>.png`.
3. Şu komut çalıştırılır:

```powershell
npm run sprite-ice -- --boyut 256
```

4. `data/sprite-esleme.json` `objects`'e kayıtlar eklenir (yalnız veri).

Eksiği: elle bölme ve `--boyut`'un o çalıştırmadaki bütün dosyalara (yüzeyler dahil) uygulanması. Klasörde yalnız yeni nesneler varken çalıştırılırsa sorun yok.

**B) Küçük kod (≈ 30 satır, `sprite-ice.mjs` içinde `--sayfa` kipi):**
- **Manifest** (yeni veri dosyası, ör. `data/nesne-sayfalar.json`), `esya-ikon-sayfalar.json` biçiminde:

  ```json
  { "sayfalar": [ { "dosya": "nesne-sayfa-1.jpg", "kolon": 4, "satir": 4, "boyut": 256,
      "ogeler": [ { "kind": "gate", "ad": "nesne-gate" }, { "kind": "door", "ad": "nesne-door" } ] } ] }
  ```

  `ogeler` okuma sırasıyla (soldan sağa, yukarıdan aşağı) 16 hücre. Boş hücre `{}`.
- **Kesim:** `esya-ikon.mjs`'nin `hucreler(W, H, sayfa)` işlevi içe aktarılır (dışa açık). Her hücre %10–15 payla `sharp().extract()` ile Buffer'a alınır → `processSprite(buffer, { size: sayfa.boyut })` → `public/sprites/<ad>.webp` → `writeList()`.
- **Çıkış adı** ögedeki `ad`'dan, bugünkü `NAME_RE` (`nesne-<ad>`) ile aynı kural. Mevcut eşleme ve `objectSprite` hiç değişmez.
- **Kontrol görseli** isteğe bağlı: `efekt-sayfa.mjs` `contactSheet`.
- Eşleme (`objects.<kind>`: `sprites`, `scale`) elle ya da betik yazar. Elle daha güvenli: dosya elle biçimlendirilmiş, `--efekt` sondaki bölümleri yeniden yazıyor.

**Zemin önerisi: macenta (#FF00FF).**
- Yeşil zemin ağaç, sarmaşık, cadı kazanındaki yeşil iksir ve köprüdeki yosunla çakışır.
- Macenta riski: `processSprite` iç boşlukları zemin renginin %80 toleransında siler. Nesnenin içinde **mor/pembe** kalan alan delinir: cadı kazanı buharı, büyülü taş, yüzük taşı.
- Önlem: promptta "no purple, pink or magenta on the objects". İksir kırmızı kalır; anahtar mavi kanalı ister, kırmızı silinmez.

### 3.4 Gemini'siz kısa yol (geçici)

`public/esya/` altında 10 nesnenin Dungeondex ikonu zaten var (tablodaki "Hazır ikon" sütunu): chest, cudgel, chain, bucket, spellbook (`book`), sword (`longsword`), potion, wand, amulet, ring.

- **Nasıl:** `assets-ham/sprite/nesne-<ad>.png` olarak kopyalanıp A yoluyla içe aktarılabilir. İkonlar saydam olduğu için anahtar bir şey silmez.
- **⚠ Üslup farkı:** eşya ikonları boyalı, üç çeyrek açılı envanter ikonu; mevcut iki fıçı ise **piksel sanat** (96 px, karakter jetonlarıyla aynı üslup). Şifa iksirinin ikonunda turuncu dış parıltı var; haritada yanlış görünür.
- **Öneri:** yalnız geçici kullanın ya da hiç kullanmayın.

### 3.5 Kodla ilgili notlar (bu görevde yapılmadı)

- **Durum sprite'ı:**
  - `objectSprite` duruma bakmıyor. `door`/`gate` açık, `locked` ve devrik `table` sprite'la ayırt edilemez. Kilit simgesi 🔒 ve HP çubuğunun dışındaki ipuçları yalnız emoji yolunda.
  - En küçük çözüm: `objects.<kind>` girdisine `durumlar: { open: [...], tipped: [...] }` ve `objectSprite(kind, at, state)`. Kilit için sprite üstüne küçük 🔒 kaplaması (bugünkü emoji eki).
  - Durum hücreleri 3. sayfaya (§4).
- **Kayıpsız webp:** `processSprite` kayıpsız yazar. Fıçılar 96 px'te ≈ 9 kB; boyalı 256 px kayıpsız dosya çok daha büyük olabilir (ölçülmedi). Gerekirse esya-ikon'daki gibi `quality 88`.

## 4. 4 × 4 sayfa önerisi

Görsel boy benzerliği Gemini'nin tutarlılığını artırıyor, bu yüzden 32 nesne iki sayfaya iki boy grubu olarak bölündü. Durum ve üslup birliği hücreleri isteğe bağlı üçüncü sayfaya kaldı. "Tuzak" sınıfında nesne yok: sarmaşık kapanı ve çökük zemin harita kuralı, nesne değil.

### Sayfa 1: `nesne-sayfa-1`, yapılar, engeller, tehlike (önce bu; mangal, köprü, kemik, çadır, kapı burada)

Yerinden oynamaz, çoğu engel; hücreyi dolduran büyük çizim. Önerilen ölçek 0,85–1,15.

| Satır | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | `door` (kapalı, demir kuşaklı ahşap) | `gate` (kapalı demir parmaklıklı kale kapısı) | `bridge` (kısa ahşap köprü parçası) | `crackedWall` (çatlak taş duvar dilimi) |
| 2 | `tent` (deri çadır) | `tree` (gövdesi kalın, devrilebilir tek ağaç) | `boulderPile` (kaya yığını) | `statue` (insan boyu taş heykel) |
| 3 | `brazier` (yanan demir mangal) | `cauldron` (kaynayan yeşil iksirli kazan) | `ballista` (yüklü balista) | `frozenFall` (buz sütunu / donmuş şelale dilimi) |
| 4 | `bonePile` (kemik ve kafatası yığını) | `iceSeal` (buzdan mühür, kristal) | `plaque` (yazıtlı taş levha) | `statueEye` (kırık heykel başı, parlayan göz) |

### Sayfa 2: `nesne-sayfa-2`, taşınabilir ve zemin eşyaları

Yerdeki küçük eşyalar; önerilen ölçek 0,5–0,7 (sandık ve masa 0,8). Aynı hücre boyunda çizilir, küçüklük ölçekten gelir.

| Satır | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | `chest` (kilitli sandık) | `table` (ahşap masa) | `lever` (zemin kolu) | `rock` (tek iri taş) |
| 2 | `key` (demir anahtar) | `chain` (kangal zincir) | `bucket` (ahşap kova) | `benchLeg` (kırık bank bacağı) |
| 3 | `cudgel` (nöbetçi sopası) | `sword` (yerde uzun kılıç) | `droppedItem` (yere düşmüş genel eşya: kese + hançer) | `spellbook` (kapalı büyü kitabı) |
| 4 | `potion` (kırmızı şifa iksiri) | `wand` (değnek) | `amulet` (muska) | `ring` (yüzük) |

### Sayfa 3 (isteğe bağlı): `nesne-sayfa-3`, durum varyantları ve üslup birliği

§3.5'teki kod gelince anlamlı. Fıçılar yeni üslupla yeniden çizilirse sayfa 1–2 ile tutarlı olur.

| Satır | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | `door` açık | `gate` açık (parmaklık kalkmış) | `table` devrik (siper) | `ballista` boş |
| 2 | `oilBarrel` (yeniden) | `powderKeg` (yeniden) | `bridge` kırık | `iceSeal` kırık |
| 3–4 | boş | | | |

## 5. Karar bekleyenler

1. **Üslup:** piksel sanat (karakter jetonları ve iki fıçıyla aynı; önerilen) mi, boyalı (harita arka planı ve eşya ikonlarıyla aynı) mı? Gemini promptu ve küçültme çekirdeği buna göre değişir.
2. **Çıktı boyu:** 256 px önerildi; mevcut fıçılar 96 px kalırsa yan yana çözünürlük farkı görünür.
3. **Kesim yolu:** A (elle bölme, kod yok) mı, B (`--sayfa` kipi, ≈ 30 satır) mı?
4. **Durum sprite'ları:** kapı/kale kapısı/masa durumu çizilecek mi? Çizilmezse emoji yolundaki ayrım kaybolur.
5. **Eşya ikonlarının geçici kullanımı** (§3.4): evet / hayır.
