# APK-BOYUT: Play 200 MB temel paket sınırı

Görev APK-BOYUT (2026-12-20). APK yapısı (`npm run build:apk` → `dist-apk/`), #162 (APK-SERUVEN-GIZLE) sonrası. Web yapısı ve
`public/` değişmez; dönüşüm yalnız APK çıktısında (`scripts/apk-sikistir.mjs`, kurallar `data/apk-sikistirma.json`).
Birim: MB = MiB (1 048 576 bayt); Play sınırının 10⁶ bayt mı 2²⁰ bayt mı olduğu belirsiz, sıkıştırılmış satırlarda ikisi de yazılı.

## Sonuç

| Durum | `dist-apk/` | zip -9 (AAB indirmesine yakın) | 200 MB sınırı |
|---|---:|---:|---|
| #162 sonrası (sıkıştırmasız) | 225,3 | ≈217 | ≈17–24 MB fazla |
| Önce açılan kurallar (eşya, efekt, sprite, zar; webm yedeği) | 213,3 | 206,2 MiB (216,2 MB) | hâlâ fazla |
| **Bu PR:** + jetonlar (`characters` 256 px, `monsters`, `boss` q85; onaylandı) | **185,7** | **180,6 MiB (189,4 MB)** | ≈19 MiB altında |

Jeton sıkıştırması kullanıcı onayıyla açıldı (2026-12-21). `characters/kucuk/` (96 px rozet kopyaları) ayrı ölçüldü: q85'te
yalnız −0,6 MB (2896 dosyanın 111'i küçülüyor; 28,2 MB'lık jeton kazancının %2'si); kullanıcının 3 MB eşiğinin altında olduğu
için kuralı `kapali`, dosyalar `public/` ile bayt bayt aynı kalır (q90 ve ayrı örnek sayfası gerekmedi).

## 1. Envanter (APK kipi, sıkıştırma öncesi)

`node scripts/apk-sikistir.mjs <klasör> --envanter` (Serüven klasörleri `apk-haric` ile çıkarılmış hâli).

| Klasör | MB | Dosya | Ortalama kB |
|---|---:|---:|---:|
| `characters/` | 80.2 | 8142 | 10.1 |
| `maps/` | 30.7 | 199 | 158.1 |
| `esya/` | 27.5 | 2844 | 9.9 |
| `ses/` | 17.0 | 68 | 255.3 |
| `boss/` | 12.6 | 185 | 69.6 |
| `assets/` (JS/CSS) | 10.1 | 214 | 48.5 |
| `sprites/` | 10.1 | 188 | 54.8 |
| `efekt/` | 10.1 | 153 | 67.3 |
| `monsters/` | 8.8 | 352 | 25.6 |
| `zarlar/` | 6.4 | 560 | 11.8 |
| `son/` | 4.5 | 12 | 383.7 |
| `acilis/` | 4.0 | 12 | 340.8 |
| `efektler/` | 0.7 | 13 | 55.1 |
| `hava/` | 0.6 | 14 | 41.4 |
| `dungeondex/` | 0.4 | 3 | 151.6 |
| `kanat/` | 0.4 | 8 | 53.5 |
| `glif/` | 0.4 | 86 | 4.5 |
| `logo/` | 0.4 | 8 | 47.4 |
| `boss-giris/` | 0.2 | 1 | 180.4 |
| `kaynak/` | 0.2 | 24 | 6.5 |
| `masumlar/` | 0.1 | 8 | 7.4 |
| `font/`, `ikon/`, kök | 0.0 | 8 | |
| **Toplam** | **225.3** | **13102** | |

`characters/` ayrıntısı: kökte 2896 jeton (256 px, 66,0 MB; 462'si kayıpsız VP8L, 18,5 MB), `kucuk/` 2896 rozet (96 px, 12,7 MB),
maskeler (png, 1,5 MB). Görsel türleri: webp 188,3 MB (10 428 dosya), mp3 17,0, JS 10,0, mp4 3,9, webm 3,2, png 1,5 MB.
Harita görselleri zaten kayıplı (≈q80); ses 128 kbps stereo (müzik) / 96 kbps mono (ortam).

En büyük 30 dosya:

| # | Dosya | kB |
|---:|---|---:|
| 1 | `ses/menu-dark.mp3` | 3251 |
| 2 | `ses/menu-light.mp3` | 2969 |
| 3 | `ses/muzik-savas-gece.mp3` | 2226 |
| 4 | `ses/muzik-savas-gunduz.mp3` | 2206 |
| 5 | `assets/helpCheck-….js` | 1694 |
| 6 | `efekt/efekt-kanat-anka.webp` | 1260 |
| 7 | `son/son-zafer.mp4` | 995 |
| 8 | `assets/items-katalog-….js` | 895 |
| 9 | `son/son-victory.mp4` | 892 |
| 10 | `acilis/acilis-mobil-dark.mp4` | 624 |
| 11 | `son/son-zafer.webm` | 616 |
| 12 | `acilis/acilis-pc-dark.mp4` | 587 |
| 13 | `son/son-victory.webm` | 585 |
| 14 | `efekt/efekt-kanat-anka-ince.webp` | 583 |
| 15 | `efekt/efekt-zemin-element-girdap.webp` | 555 |
| 16 | `acilis/acilis-pc-light.mp4` | 532 |
| 17 | `acilis/acilis-mobil-dark.webm` | 524 |
| 18 | `acilis/acilis-pc-dark.webm` | 519 |
| 19 | `assets/Dice3D-….js` | 517 |
| 20 | `acilis/acilis-pc-light.webm` | 482 |
| 21 | `son/son-bozgun.mp4` | 477 |
| 22 | `son/son-bozgun.webm` | 472 |
| 23 | `assets/Dungeondex-….js` | 459 |
| 24 | `assets/index-….js` | 447 |
| 25 | `assets/MapBattle-….js` | 440 |
| 26 | `maps/volkan/v2/volkan-demirhane.webp` | 417 |
| 27 | `maps/orman/orman-aciklik-v2.webp` | 405 |
| 28 | `maps/yerlesim/kasaba-demirci-tapinak-v2.webp` | 387 |
| 29 | `maps/dag/dag-karakol.webp` | 384 |
| 30 | `assets/aciklamalar-en-….js` | 366 |

Tek dosyalar küçük: boyut binlerce jetondan ve ikondan geliyor.

## 2. Seçenek A: aynı piksel boyutunda yeniden sıkıştırma (uygulandı)

`scripts/apk-sikistir.mjs`, build:apk'ın son adımı: kurala uyan webp'yi sharp ile yeniden kodlar, yeni dosya eskinin %97'sinden
küçükse yazar; animasyonlu webp'ye dokunmaz; kayıpsız (VP8L) kaynak kurala göre korunur ya da dönüştürülür. Sonuç önbellekte
(`node_modules/.cache/apk-sikistir/`, kaynak + ayar + sharp sürümü özeti): ilk çalıştırma ≈1 dk, sonrakiler < 1 sn.
`effort 5`: `effort 6` ≈40 kat yavaş (bütün dosyalarda 22 dk), kazancı 1–2 puan fazla.

| Kural | Durum | Ayar | Önce → sonra (MB) | Kazanç | SSIM ort. / en düşük | PSNR medyan / %5 | Alfa |
|---|---|---|---:|---:|---|---|---|
| `characters` (256 px) | açık | q85, kayıpsız → kayıplı | 66,0 → 43,1 | −22,9 | 0,9985 / 0,9942 | 41,0 / 35,4 | kayıpsız |
| `characters/kucuk` | kapalı | (q85'te 12,7 → 12,1, −0,6) | 12,7 | 0 | | | |
| `monsters` | açık | q85 | 8,8 → 6,2 | −2,6 | 0,9977 / 0,9916 | 42,1 / 38,8 | kayıpsız |
| `boss` | açık | q85 | 12,6 → 10,5 | −2,0 | 0,9962 / 0,9911 | 39,8 / 37,2 | kayıpsız |
| `esya` | açık | q82, alfa q80 | 27,5 → 21,5 | −6,0 | 0,9956 / 0,9864 | 39,4 / 36,1 | %5 dilim 57,8 dB |
| `efekt` | açık | q85, kayıpsız korunur | 7,7 → 7,6 | −0,2 | 0,9994 / 0,9939 | 99 / 39,9 | kayıpsız |
| `sprites` | açık | q85, kayıpsız korunur | 7,6 → 7,5 | −0,1 | 0,9997 / 0,9934 | 99 / 43,9 | kayıpsız |
| `zarlar` | açık | near-lossless 60 | 6,4 → 4,3 | −2,2 | 0,9996 / 0,9985 | 50,8 / 49,2 | kayıpsız |
| `maps` | kapalı | – | 30,7 | 0 | (q82: %0,8; q75: %13, SSIM %5 dilim 0,981) | | |
| `ses` | kuralsız | – | 17,0 | 0 | zaten 128/96 kbps | | |

Ölçüm: kural başına en çok 300 örnek, mevcut APK dosyasına göre (asıl kaynak değil); SSIM parlaklıkta 8×8 pencere, renk gri
zemine bindirilmiş (`scripts/lib/goruntu-fark.mjs`). Komutlar:

```powershell
npm run build:apk
node scripts/apk-sikistir.mjs --olcum 300
node scripts/apk-sikistir.mjs --ornek <klasör> --adet 8
node scripts/apk-sikistir.mjs --ornek <klasör> --adet 5 --en-kotu --yalniz characters,monsters,boss,esya
node scripts/apk-sikistir.mjs --kuru --onay-bekleyenler
```

Yan yana örnekler (önce | sonra | fark ×8) depoya girmez, yukarıdaki komutla üretilir. Gözle fark yok; en kötü jeton
örneklerinde (96 px rozet, mor alev) fark yalnız ×8 büyütülmüş fark katmanında görünür.

Not: jetonların ten maskeleri (`characters/maske*`, png) ve alfa zarfı ölçümleri (`data/jeton-figur.json`, `badgeFit`) aynı
pikseller üstünde çalışır; boyut ve alfa değişmez, renkte ≈±2 düzey oynama boyamaya etkisizdir.

## 3. Seçenek B: Play Asset Delivery (yalnız plan; kod yok)

Kabuk henüz yok (`APK-ONCESI.md` #1). Capacitor `cap copy/sync` derlemeyi `android/app/src/main/assets/public/`'e kopyalar;
WebView bu yolu `AssetManager` üzerinden sunar. Install-time asset pack'ler uygulamayla birlikte kurulur ve içerikleri aynı
`AssetManager`'dan okunur, bu yüzden web kodu değişmeden çalışması beklenir. **Cihazda doğrulanmadı:** Capacitor'ın
`WebViewLocalServer`'ının bölünmüş APK (split) varlıklarını gördüğü ilk denemede sınanmalı.

| Paket (install-time) | İçerik | MB (sıkıştırmasız, A öncesi) |
|---|---|---:|
| temel modül | `assets/` (JS/CSS), `index.html`, `ses/`, `son/`, `acilis/`, `zarlar/`, küçük klasörler | ≈45 |
| `pack_karakter` | `characters/` | 80,2 |
| `pack_ikon` | `esya/`, `boss/`, `monsters/` | 48,9 |
| `pack_sahne` | `maps/`, `sprites/`, `efekt/`, `efektler/`, `hava/` | 52,2 |

Yol: (1) `android/pack_karakter/build.gradle` vb. `plugins { id 'com.android.asset-pack' }`,
`assetPack { packName = "pack_karakter"; dynamicDelivery { deliveryType = "install-time" } }`; `app/build.gradle`
`assetPacks = [":pack_karakter", ":pack_ikon", ":pack_sahne"]`. (2) Her `cap sync`'ten sonra bir betik `app/src/main/assets/public/<klasör>`'ü
`<paket>/src/main/assets/public/<klasör>`'e taşır (sync her seferinde yeniden kopyalar). (3) Yayın AAB (`bundleRelease`); deneme
`bundletool build-apks --local-testing`. Fast-follow/on-demand paketler `AssetManager`'da görünmez (`AssetPackManager` + dosya yolu
gerekir); web koduna değişiklik gerektirdiği için önerilmez.

Sınırlar: temel modül 200 MB (sıkıştırılmış indirme). Install-time paket sınırı kaynaklarda farklı: eski belgeler toplam 1 GB,
Play Console yardımı paket başına 1,5 GB ve temel + install-time toplam 4 GB; ≈180 MB içerik ikisine de uzak.

## 4. Seçenek C: APK'da kullanılmayan dosyalar

| Kalem | MB | Durum |
|---|---:|---|
| `son/*.webm`, `acilis/*.webm` (mp4'ün yedeği) | 3,6 | **uygulandı** (`sil`). `<source>` sırası mp4 önce (`EndVideo.tsx`, `MenuBackground.tsx`; test denetler); Android WebView H.264 oynatır, webm yalnız mp4 açılamazsa denenirdi |
| v2 karşılığı olan 69 v1 harita görseli | 11,0 | uygulanmadı: eski kayıtlar (kural sürümü < 145), web'deki Game Master'ın açtığı odalar ve `data/v2-harita.json` `kapali` listesi v1 görseli açar |
| `sprites/_eski/` (eski gaz sprite'ları) | 0,1 | uygulanmadı (önemsiz) |
| `maps/*/README.md`, `kanat/README.md` | 0,01 | önemsiz |
| `docs/sabah/kullanilmayan-dosyalar.md` | 0 | 79 kalemin hepsi `assets-ham/` (APK'ya girmez); `public/` altında kullanılmayan dosya listelenmiyor |
| Serüven klasörleri, sahipsiz derleme varlığı | 21,2 | #162'de (`apk-haric`) |

## 5. Karar tablosu

| Seçenek | Kazanç (zip) | Risk | İş yükü |
|---|---:|---|---|
| A, açık kurallar (bu PR) | ≈7,5 MiB | düşük: SSIM ≥ 0,986, örneklerde gözle fark yok | bitti |
| A, jetonlar (onaylandı, bu PR) | ≈25,6 MiB | düşük: SSIM ≥ 0,991, alfa kayıpsız; kayıpsız 462 jeton kayıplı olur; 96 px rozetler dokunulmadı | bitti |
| A, haritalar q75 | ≈4 MiB | orta: haritalar zaten kayıplı, ikinci kayıp; SSIM %5 dilim 0,981 | bir kural |
| B, Play Asset Delivery | sınırı kaldırır (temel ≈45 MB) | orta: kabuk yokken plan; WebView'ın pack varlıklarını görmesi cihazda doğrulanmalı; her `cap sync` sonrası taşıma | kabukla birlikte 1–2 gün |
| C, webm yedekleri (bu PR) | ≈3,5 MiB | düşük | bitti |
| C, v1 haritalar | ≈11 MiB | orta–yüksek: eski kayıt ve karma (web host) odada harita görseli boş | kayıt/oda denetimi gerekir |

**Öneri (uygulandı):** A jetonlarla tamamlandı (`characters` 256 px, `monsters`, `boss` → `acik`; `characters/kucuk` kapalı):
zip 180,6 MiB, sınırın ≈19 MiB altı, ek mühendislik yok. B planı içerik büyüyünce (her yeni jeton seti ≈1–3 MB; ≈20 MiB pay) kabukla birlikte uygulanır; build:apk'ın
raporu sınırı izler. C'nin v1 harita kalemi bekletilir.

## 6. EFEKT-KESIM-1 sonrası (2026-12-22)

53 yeni efekt şeridi (33 büyü, 20 nefes). Ölçüm: yeni dosyalar `apk-sikistir.mjs`'in `efekt` kuralıyla (q85, effort 5) ayrı bir klasörde sıkıştırıldı; dosyalar birbirinden bağımsız
işlendiği için fark tam yapıdakiyle aynıdır. Tam `build:apk` çalıştırılmadı.

| | MiB |
|---|---:|
| Ham (`public/efekt/`, web yapısı) | 6,53 |
| APK sıkıştırmasından sonra (53 dosyanın 38'i küçüldü) | 6,33 |
| zip -9 (AAB indirmesine yakın) | 6,33 |
| Paketlenen veri (`efekt-e2.json`, `efekt-baglama.json`; zip öncesi) | ≈ 0,02 |

≈18 MiB'lik paydan ≈11,7 MiB kalır. Efekt başına ortalama 0,12 MiB: aynı ayarla 40 efekt daha ≈4,8 MiB, pay ≈6,9 MiB'a iner.

**Karar (kullanıcı, 2026-12-22, EFEKT-KESIM-1b):** 2 ve 3 (yeni sayfalarda 192/256 px, 6 kare) kabul; 1 (q75) şimdilik yok. EFEKT-KESIM-1b sonrası 53 dosyanın ham boyutu 6,51 MiB.

**Öneri:**

| Seçenek | 53 dosya, MiB | Not |
|---|---:|---|
| Bugünkü (kesim q86, alfa q90) | 6,53 | |
| q80, alfa q90 | 5,97 | SSIM ort. 0,9984, en düşük 0,9950 |
| **q75, alfa q80** | **5,26** | SSIM ort. 0,9969, en düşük 0,9904; bugünkü `esya` kuralının ölçülen kaybından az |
| q70, alfa q75 | 4,55 | SSIM ort. 0,9960, en düşük 0,9889 |
| Yalnız 13 nefes konisi 320 → 256 px | 5,72 | koniler 2,19 → 1,38; q75 ile 1,12 |

1. `data/apk-sikistirma.json` `efekt` kuralı q75, alfa q80: yalnız APK küçülür (≈1,3 MiB bu 53 dosyada), web ve `public/` aynı kalır. Açmadan önce `--ornek` sayfasına gözle bakılmalı.
2. Yeni sayfalarda kare boyu: jeton üstü efekt 192 px, alan ve koni 256 px; 320 px yalnız ekranda gerçekten büyük görünen tek tük efekte.
3. Kare sayısı 6; 8 kare yalnız patlama gibi hızlı değişen satırlarda. Boyut kare sayısıyla doğru orantılı büyüyor.

SSIM, depodaki webp'ye göre ölçüldü (ham sayfaya göre değil). Yeni efektler bu üç ayarla yaklaşık 0,07 MiB'a iner (tahmin): 40 efekt ≈3 MiB.
