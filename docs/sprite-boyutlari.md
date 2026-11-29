# Sprite ve görsel boyutları

Kuyruk 14 SP1. Ölçüm `public/` altındaki dosyalardan (sharp ile), 2026-10-31.

## Mevcut görseller

| Klasör | Adet | Boyut (px) | Not |
|---|---:|---|---|
| `public/characters/` | 240 | 256×256 | oyuncu jetonları (pixel-art) |
| `public/characters/kucuk/` | 240 | 96×96 | rozet kopyaları (`npm run karakter-kucuk`) |
| `public/monsters/` | 352 | 256×256 | canavar jetonları (+ `-uyku` görselleri) |
| `public/masumlar/` | 8 | 128×128 | masum jetonları |
| `public/efektler/` | 13 | kare 128 (ya da 160) yükseklik, yatay şerit (768–1280 en) | hasar/durum döngüleri; kare sayısı `data/efekt-sprites.json` |
| `public/zarlar/klasik/` | 7 | 128×128 | zar yüzleri |
| `public/ikon/` | 1 | 180×180 | apple-touch-icon |
| `public/maps/` | 25 | 1280×715 (Klasik 15×7), 2616×1668 (31×17), 1781×1096 (21×11) | harita arka planları |

## Harita ölçüsü (dünya pikseli)

- Altıgen yarıçapı S = 1280 / 23 ≈ 55,7; altıgen eni 2S ≈ 111, boyu ≈ 95 (`src/ui/mapView.ts`).
- Jeton ekranda altıgenin ≈ %80'i (ölçeği `data/token-sizes.json`).

## Yeni sprite hedefleri (`npm run sprite-ice`)

| Ön ek | Hedef (en uzun kenar) | Çizim | Örnek ad |
|---|---|---|---|
| `yuzey-` | 128 px | altıgenden biraz büyük (ölçek `data/sprite-esleme.json`, varsayılan 1,15) ki komşu yamalar birleşsin | `yuzey-ag`, `yuzey-ag-2`, `yuzey-sis`, `yuzey-gres-1` |
| `nesne-` | 96 px (tek dosya); sayfa kipinde 256 px (Görev NESNE-SPRITE) | altıgen içinde; ölçek `data/sprite-esleme.json` `objects.<kind>.scale` (Tiny 0,55 · Small 0,7 · Medium 0,85 · Large 1,05; sandık/masa 0,8) | `nesne-oil-barrel`, `nesne-door`, `nesne-chest` (256); eski 96 px `nesne-varil`, `nesne-barut-varili` yerinde, çizilmiyor (`eski`) |
| diğer | 128 px (`--boyut N`) | — | — |

- Küçültme yalnızca en yakın komşu (bulanıklık yok); kaynak hedeften küçükse büyütülmez, uyarı verilir.
- `-n` son eki varyanttır (`yuzey-ag-2`); altıgen başına varyant sütun/satırdan deterministik seçilir.
- Kaynaklar `assets-ham/sprite/` (Gemini çıktısı, JPG/PNG). Zemin rengi her görselin köşesinden seçilir (Kuyruk 16 K16A): köşe macentaysa (#FF00FF) macenta anahtarı, değilse yeşil (#00FF00 ya da soluk yeşil). Nesne sprite'larında macenta önerilir (yeşil ağaç, iksir, yosunla çakışır).
- **Sayfa kipi** (Görev NESNE-SPRITE): `npm run sprite-ice -- --sayfa [manifest]` (varsayılan `data/nesne-sayfalar.json`, kaynak klasörü manifestte `kaynak`, şu an `docs/nesne-sprite-ham/`). 4×4 sayfa esya-ikon `hucreler` ile bölünür, hücre `pay` (%6) kadar genişletilip kesilir; zemin rengi sayfanın köşelerinden; asıl hücreye değmeyen bileşenler (komşunun taşan ucu) ve 12 px'ten küçük kırıntılar atılır; iç boşluk yalnız zemine çok yakınsa silinir (nesnenin pembe/mor tonu kalır); çıktı `public/sprites/<ad>.webp`, en uzun kenar 256 px, en yakın komşu, kayıpsız. Eşleme (`objects.<kind>`) elle yazılır.
- **Durum sprite'ı:** `nesne-<ad>-<durum>.webp` (ör. `nesne-door-open`, `nesne-table-tipped`) varsa ve durum eşlemede `objects.<kind>.durumlar` listesindeyse o durumda o çizilir (Görev NESNE-DURUM-BAGLA: sayfa 3'ün 14 durum karesi; yalnız bir sayfayı kesmek için `--sayfa --yalniz nesne-sayfa-3.jpg`); yoksa taban sprite + durum ipucu (açık: soluk + kesik çizgili altıgen, kilitli: 🔒, devrik: 80° dönüş), sprite hiç yoksa emoji (`src/ui/sprites.ts` `objectSprite`, `objectStateHint`).
