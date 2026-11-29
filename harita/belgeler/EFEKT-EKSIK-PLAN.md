# EFEKT-EKSIK-PLAN: efekt ve doku eksikleri, tek tablo + Gemini sayfa planı

Görev EFEKT-EKSIK-LISTE (2026-11-29, dal `birlesik` @ `67dad71a`). **Yalnız okuma ve rapor:** kod, veri, görsel değişmedi.

Kaynaklar: `GORSEL-EKSIK-RAPOR.md` §2–3, `GORSEL-ENVANTER.md` (e), `BUYU-EFEKT-TABLOSU.md`, `data/efekt-baglama.json`, `data/efekt-kesim.json`, `data/efekt-e2.json`, `data/sprite-esleme.json`, `data/yuzeyler.json`, `src/ui/fx/fxPlan.ts` (`groundFx`, `zoneSprite`, `auraSprite`), `scripts/efekt-sayfa.mjs`, `scripts/sprite-ice.mjs`.

## 1. Tek tablo (13 eksik)

"Şu an" sütunu çalışan bağlamadır (`fxPlan.ts` + `efekt-baglama.json`). Her kalıcı alanın altında her zaman `.spell-zone` renkli altıgen tabanı (`MapBattle.tsx`, `spec.color`) çizilir; "renkli altıgen" yalnız bunun olduğu, üstünde doku olmayan durumdur.

| # | Eksik | Grup | Büyü / mekanik | Büyü türü (veri `kind`) | Şu an | Gereken yeni efekt | Önerilen biçim |
|---|---|---|---|---|---|---|---|
| 1 | `light` | görselsiz büyü | Light (0) | effect | yok; yalnız ışık katmanı (`litHexes`, Gece görüşü açıkken parlak/loş çizimi) | dökümde küçük ışık parıltısı (hedef/nesne) | tek kare + canlandırma (E5), `nabiz` |
| 2 | `continual-flame` | görselsiz büyü | Continual Flame (2) | effect | yok; yalnız ışık katmanı | dökümde soğuk, dumansız alev | tek kare + canlandırma (E5), `nabiz` |
| 3 | `dancing-lights` | görselsiz büyü + alan dokusu | Dancing Lights (0) | zone (`light: 1`) | renkli altıgen `#fff3b0` ✨ + ışık katmanı | dört süzülen ışık küresi (alan dokusu, döngü) | 4 karelik döngü şeridi, kare |
| 4 | `wish` | görselsiz büyü | Wish (9) | utility | kopyaladığı büyünün efekti | **gerekmez** (önerilmez) | — |
| 5 | zehir ışını | sprite yok | Poison Spray (0, `attack`), Ray of Sickness (1, `attack`) | attack | ödünç: Poison Spray → `isin-asit`, Ray of Sickness → `isin-nekrotik` (`buyu`); hedefte `hasar:poison` | yeşil zehir ışını (`isin.poison` da buna bağlanır) | 4 karelik ışın şeridi, `serit`, `yon: sag` |
| 6 | DBF boncuğu | sprite yok | Delayed Blast Fireball (7, `save`; `zone.bead`) | save + zone | ödünç: bağlama `zemin` → `zemin-lav` (1 altıgen); patlama `alan-ates` (hasar türünden). ⚠ `BUYU-EFEKT-TABLOSU.md` hâlâ "renkli altıgen" yazıyor: bayat | nabız atan sıcak boncuk (her tur büyür) | 4 karelik döngü, kare, 128 px |
| 7 | `conjure-animals` | alan dokusu | Conjure Animals (3, ruh sürüsü `zoneRadius`) | summon | çağrıda `cagir-dogal`; sürüye bağlı alanda varsayılan aura `aura-altin` (hasar türü yok); envanter "renkli altıgen" sayıyor | hayalet hayvan sürüsü / iz dokusu (alan) | 4 karelik döngü, kare |
| 8 | `conjure-elemental` | alan dokusu | Conjure Elemental (5) | summon | çağrıda `cagir-portal` + ton `#9fe0ff`; alanda `aura-altin`; renk `#8fb3d9` 🌀 | element girdabı tabanı | tek kare + `donme` (Control Water gibi) |
| 9 | `flaming-sphere` | alan dokusu | Flaming Sphere (2) | summon | çağrıda `cagir-ruh` + ton `#ff9a4a`; alanda ateş aurası `aura-kirmizi`; renk `#ff8a3a` 🔥 | kürenin altında yanan alev halkası | 4 karelik döngü, kare |
| 10 | `forcecage` | alan dokusu | Forcecage (7, `zone.cage` kafes/kutu) | effect | dökümde `hedef:kafes` (`efekt-kafes`, durum döngüsü); alan renkli altıgen `#9fd0ff` ▣ | kuvvet kafesi taban ızgarası (kafes/kutu) | tek kare + `nabiz`, normal karışım |
| 11 | `antilife-shell` | aura (varsayılan) | Antilife Shell (5) | zone (kendine bağlı) | dökümde `kendi:kalkan-kure`; alanda varsayılan `aura-altin` | yaşamı iten kabuk halkası | tek kare + `halka`/`nabiz`; `auraBuyu`'ya bağlanır |
| 12 | `warning` yüzeyi | yüzey (sprite-ice) | çığ uyarısı (Görev K26, `data/yuzeyler.json` `warning`, ev kuralı, etkisiz işaret) | yüzey | renkli altıgen `#f2c14e` ⚠ | sarı-siyah tehlike / çatlayan kar yaması | tek yama, **yeşil zemin**, `sprite-ice` (efekt sayfası değil) |
| 13 | rozet-only 13 | bağlama kararı | resistance, bane, command … | — | şeritler var (`rozet-efekt-13`) | **sayfa gerekmez**; yalnız bağlama kararı (kullanıcı) | — |

Toplam yeni hücre: **10 efekt** (1–3, 5–11; zehir ışını için isteğe bağlı ikinci satır dahil 11) + **1 yüzey yaması**. Wish ve rozet-only 13 sayfaya girmez.

## 2. Mevcut efekt biçimleri (ne istediğimizi bilmek için)

Bütün efekt sayfaları **siyah zeminli** (`#000`; alfa parlaklıktan: (max(R,G,B) − `siyah`) / (255 − `siyah`), `siyah` varsayılan 12, gri yamalı sayfada 16–64). **Macenta** (`#FF00FF`) yalnız ikon sayfalarında (`ikon: true`: durum ikonları, işaret simgeleri, sayı okları, 128 px). **Yeşil** (`#00FF00`) yalnız `sprite-ice` tek dosya kipinde (yüzey ve nesne sprite'ları).

| Biçim | Bugün çalışan örnek (`data/efekt-e2.json`) | Ham sayfa (`assets-ham/efekt/<sayfa>.jpg`, `efekt-kesim.json`) | Kare | Hücre / çıktı | Karışım | Not |
|---|---|---|---|---|---|---|
| Animasyonlu ışın şeridi | `efekt-isin-asit` (4 kare, 360 ms, döngü, `yon: sag`) | `isin-ek` (4×4, `kesim: esit`, `kenar` 6, `kare: serit`) | 4 | en 256 px, boy içerikten (≈145) | screen | `kareBasla` ile ilk kıvılcım karesi atılabilir |
| Animasyonlu zemin dokusu (kare) | `efekt-zemin-yag` (4 kare, 720 ms, döngü) | `zemin-ek` (6×4, `karanlik`, `kare: kare`) | 4 | 192×192 | screen | alan merkezinde, altıgen `clipPath` maskesi (E4b) |
| Opak tek seferlik zemin | `efekt-zemin-deprem-yarigi` (4 kare, 1600 ms, `sabit: 3`) | `efekt-eksik` (5×4, `esit`, `kenar` 14, `opak`, `ortaKare`) | 4 | 352×352 (`boyutlar`) | normal | `zeminKaro`: altıgen başına döşeme |
| Döngülü zemin (yarı saydam) | `efekt-zemin-sessizlik` (4 kare, 1200 ms, `sabit: 0`) | `efekt-eksik` | 4 | 256×256 | screen | `kareMsler`, `donguler` sayfa içi ayrım |
| Tek kare + canlandırma (E5) | `efekt-rozet-bane` (5 kare, 700 ms, `sabit: 2`) | `rozet-efekt-13` (4×4, `hucre: "efekt"`, `siyah` 16, `yumusat {"*":6}`, `kenarPayi` 1,45) | 5–6 (prosedürel) | 256×256 | normal (`normal` listesi) ya da screen | `canlandirma[ad]`: nabiz/kayma/halka/yayil/donme (`scripts/efekt-canlandir.mjs`) |
| Tek kare + dönüş (zemin) | `efekt-zemin-girdap-halka` (6 kare, 1560 ms, döngü) | `control-water` (1×2, `hucre: "efekt"`, `karanlik`, `renkKoru`, `kenar`) | 6 | 320×320 | normal | `donme.aci`, `zeminIzgara` |
| Aura halkası | `efekt-aura-altin` (12 kare, 1320 ms, döngü) | `aura-renkler` (9×4, `blokSatir` 3) | 12 | 192×192 | screen | `auraBuyu` ile büyüye bağlanır |
| Yüzey yaması (sprite-ice) | `yuzey-gres-1..3` (`sprite-esleme.json` `zones`) | `assets-ham/sprite/yuzey-<ad>-<n>.png` (yeşil zemin, tek dosya) | 1 | 128 px | — | animasyon CSS (`anim`: shimmer/drift/flicker) |

## 3. Gemini sayfa düzeni önerisi

Bir sayfada `kare` (kare/şerit) ve `hucre` (şerit/tek kare) kipi tek olduğundan eksikler **iki efekt sayfası + bir yüzey dosyası**na ayrılır.

### Sayfa A: `efekt-eksik-2` (animasyonlu, 5×4, siyah zemin)

| Satır | Ad (çıktı `public/efekt/efekt-<ad>.webp`) | Bağlama (veri işi, sonraki görev) |
|---|---|---|
| 1 | `zemin-boncuk` (DBF boncuğu, nabız atan sıcak küre, ortada) | `zemin.delayed-blast-fireball` (`zemin-lav` yerine) |
| 2 | `zemin-dans-isik` (dört süzülen ışık küresi) | `zemin.dancing-lights` |
| 3 | `zemin-alev-halka` (alev halkası, ortası boş) | `zemin.flaming-sphere` (aura `aura-kirmizi` kalır ya da kalkar: karar) |
| 4 | `zemin-ruh-suru` (yarı saydam hayalet hayvan siluetleri / izler) | `zemin.conjure-animals` |
| 5 | `isin-zehir` → **ayrı sayfa** (şerit kipi; Sayfa A' aşağıda) | — |

Kesim kaydı (`data/efekt-kesim.json`, 4 satır): `klasor: "efekt"`, `satir` 4, `sutun` 4, `kesim: "esit"`, `kenar` 14, `kare: "kare"`, `boyut` 192, `boyutlar {"zemin-boncuk": 128}`, `kareMs` 180, `kareMsler {"zemin-boncuk": 140}`, `tur: "zemin"`, `dongu: true`, `ortala: ["zemin-boncuk", "zemin-dans-isik"]`, gerekirse `yumusat {"zemin-alev-halka": 6}` ve `kazanc` (loş kare). Karışım screen (varsayılan).

### Sayfa A': `isin-zehir` (şerit, 2×4, siyah zemin)

| Satır | Ad | Bağlama |
|---|---|---|
| 1 | `isin-zehir` (yeşil, damlalı zehir ışını, soldan sağa) | `buyu.ray-of-sickness`, `isin.poison` |
| 2 | `isin-zehir-puskurtme` (kısa, dağınık zehir püskürtmesi; isteğe bağlı) | `buyu.poison-spray` (yoksa satır 1) |

Kesim: `isin-ek` gibi `kesim: "esit"`, `kenar` 6–8, `kare: "serit"`, `boyut` 256, `kareMs` 90, `tur: "isin"`, `dongu: true`, `yonler` iki ad için `"sag"`, ilk kare yalnız kıvılcımsa `kareBasla {"isin-zehir": 1}`. Tek satır istenirse 1×4.

### Sayfa B: `efekt-tek-kare-2` (E5 tek kare, 2×4, siyah zemin)

| Hücre | Ad | Canlandırma | Bağlama |
|---|---|---|---|
| 1 | `zemin-kuvvet-kafes` (kuvvet kafesi taban ızgarası) | `nabiz` | `zemin.forcecage` |
| 2 | `zemin-yasam-kabuk` (Antilife Shell halkası) | `halka` ya da `nabiz` | `auraBuyu.antilife-shell` |
| 3 | `zemin-element-girdap` (element tabanı girdabı) | `donme` (`aci`, `merkez`) | `zemin.conjure-elemental` |
| 4 | `rozet-isik` (Light parıltısı) | `nabiz` | `buyu.light` (`yol: hedef`) |
| 5 | `rozet-surekli-alev` (Continual Flame) | `nabiz` | `buyu.continual-flame` (`yol: hedef`) |
| 6–8 | boş (atılır) ya da yeni ihtiyaç | — | — |

Kesim: `rozet-efekt-13` kalıbı: `hucre: "efekt"`, `satir` 2, `sutun` 4, `kesim: "esit"`, `kenar` 0, `kare: "kare"`, `boyut` 256, `boyutlar {"zemin-element-girdap": 320}`, `kareMs` 140, `siyah` 16, `kenarPayi` 1,45, `yumusat {"*": 6}`, `normal: ["zemin-kuvvet-kafes"]` (ızgara açık zeminde okunsun), `donguler` zemin hücreleri için `true`, `canlandirma[ad]` (`scripts/efekt-canlandir.mjs`). Kafes ve girdap için `zeminIzgara.liste`'ye ekleme düşünülebilir.

### Yüzey: `yuzey-warning-1.png` (+ isteğe bağlı `-2`)

`assets-ham/sprite/yuzey-warning-1.png`, düz **`#00FF00`** zemin, tek altıgen yama (sarı-siyah tehlike şeridi / çatlak kar), 512 px → `npm run sprite-ice` → `public/sprites/yuzey-warning-1.webp` (128 px). Bağlama `data/sprite-esleme.json` `zones` `surface:warning` (`tur`, `dolgu: "yari"`, `renk "#f2c14e"`, `anim: "shimmer"`; veri işi).

### Kesim aracı

- Efekt sayfaları: ham `assets-ham/efekt/<sayfa>.jpg` + `data/efekt-kesim.json` kaydı → **`npm run sprite-ice -- --efekt`** (kesim çekirdeği `scripts/efekt-sayfa.mjs`, `efekt-sayfa.mjs` doğrudan çalıştırılmaz; kontrol görseli `-- --efekt --kontrol <klasör>`). Çıktı `public/efekt/` + `data/efekt-e2.json`.
- ⚠ `importEffects` `efekt-e2.json`'u klasördeki sayfalardan **baştan yazar**: bulutta `assets-ham/` yok, yani kesim **kullanıcının bilgisayarında, bütün sayfalar varken** yapılmalı; ya da Control Water'daki gibi tek sayfa geçici yola kesilip kayıt elle birleştirilir (DECISIONS.md Control Water girdabı).
- Yüzey: `npm run sprite-ice` (tek dosya kipi, yeşil zemin).
- Bağlamadan sonra: `npx vite-node scripts/e2-dogrula.ts` (motor doğrulaması), `npm run buyu-efekt-tablosu`, `npm run dd-gorsel` (envanter).

### Gemini için ortak kurallar (prompt yazılırken)

Siyah zemin `#000000` (gri yama yok; olursa `siyah` yükseltilir), ızgara çizgisi yok (`kesim: esit` eşit bölme) ya da çok koyu oluk, her satır bir efekt, satırda soldan sağa animasyon kareleri, efekt hücrenin ortasında ve kenara değmeden (yumuşatma payı), tepeden bakış, mevcut `zemin-ek`/`isin-ek` stilinde boyalı parlak efekt; ışın soldan sağa yatay. Tek kare sayfada (B) her hücre tek, ortalanmış, durağan çizim.

## 4. Sıra önerisi

1. Sayfa A' (zehir ışını): en sık görünen, iki büyüyü düzeltir, `isin.poison`'u da kapatır.
2. Sayfa A (4 alan dokusu): DBF boncuğu + Dancing Lights + Flaming Sphere + Conjure Animals.
3. Sayfa B (5 tek kare): Forcecage, Antilife Shell, Conjure Elemental, Light, Continual Flame.
4. `warning` yüzeyi (tek yama).
5. Bağlama görevi (veri, kullanıcı kararıyla): `efekt-baglama.json` `zemin`/`auraBuyu`/`buyu`/`isin`, `sprite-esleme.json` `surface:warning`; `BUYU-EFEKT-TABLOSU.md`'deki bayat DBF satırı yeniden üretimle düzelir.
