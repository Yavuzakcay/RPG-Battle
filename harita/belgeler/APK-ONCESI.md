# APK öncesi eksikler (2026-12-20)

Yalnız belge; kod, veri, kural sürümü (158), `SAVE_VERSION` (43) ve karakter kayıt sürümü (4) değişmedi. Taban `origin/birlesik`
`5502b3307`. Kaynaklar: bugünkü kod ve komut çıktıları, `DECISIONS.md`, `CLAUDE.md` "Bilinen eksikler",
`harita/belgeler/DURUM-2026-11-20.md` (bayat kısımları burada düzeltildi), `KAPANIS-CIZGISI.md`, `YZ-STRATEJI-PLAN.md`,
`CEKIRDEK-AYRIM.md`, `DENGE.md`, `KALAN-ETIKETLILER.md`, `npm run dd-gorsel -- --kuru`.

Özet: oyun tarafında APK'yı mekanik olarak durduran bir şey yok. Asıl eksik Android kabuğu: hiç başlanmadı. Yanında karar bekleyen
işler var.

## 1. APK'yı doğrudan engelleyenler

| # | Eksik | Durum | Kanıt |
|---|---|---|---|
| 1 | Android kabuğu | `android/`, Capacitor ya da eşdeğeri, imza anahtarı, uygulama kimliği yok; `package.json` sürümü `0.2.0` | `ls android capacitor.config.*` boş; `package.json`'da capacitor yok |
| 2 | Uygulama simgeleri ve manifest | Yalnız `public/favicon.ico` ve `public/ikon/apple-touch-icon.png`; Android simgeleri ve web manifest yok | `ls public/ikon public/*.webmanifest` |
| 3 | Boyut | `public/` ≈266 MB `du` ile (dosya baytı 234,6 MB; karakterler 80, haritalar 49, eşya 34, ses 18, boss 13 MB). **APK-SERUVEN-GIZLE (2026-12-20):** `npm run build:apk` Serüven'e özgü 20,6 MB'ı (`maps/dunya` 15,9, `kita` 4,6) ve 0,6 MB sahipsiz derleme varlığını çıkarır: `dist-apk/` 245,3 → 224,1 MB, zip -9 ≈217 MB. Play'in temel paket sınırını (bilinen değer 200 MB) hâlâ ≈24 MB aşar: ek paketlere bölme (Play Asset Delivery) ya da küçültme gerekir; en büyükler `characters` 80, `maps` 31, `esya` 28 MB. **APK-BOYUT (2026-12-20):** build:apk sonunda `scripts/apk-sikistir.mjs` (eşya, efekt, sprite, zar yeniden sıkıştırma + webm yedeği): `dist-apk/` 213,3 MB, zip 206,2 MiB, hâlâ fazla; jeton kuralları onaylandı (2026-12-21; 96 px rozetler dokunulmadı): `dist-apk/` 185,7 MB, zip 180,6 MiB (sınırın ≈19 MiB altı). Karar tablosu ve Play Asset Delivery planı `APK-BOYUT.md` | `node scripts/apk-haric.mjs`, `du -sb dist-apk/*` (2026-12-20) |
| 4 | Kalıcı depolama | Karakter, savaş, Serüven, oda ve kayıtlı canavarlar yalnız `localStorage`'da; `navigator.storage.persist` çağrılmıyor, telefonda alan sınırı ölçülmedi | `grep navigator.storage src` boş |
| 5 | Gerçek telefonda yapay zekâ süresi | YZ-STRATEJI planının 6. adımı yapılmadı (bölünmüş karar, "düşünüyor" göstergesi, cihaz kademesi, gerekirse Web Worker). Plan son ölçümü APK'da gerçek cihazda istiyor | `YZ-STRATEJI-PLAN.md` §6 tablo satırı 6; DECISIONS'ta yalnız YZ-STRATEJI-1 (adım 0a, 1) |
| 6 | Çekirdekte dile bağlı sıralama ve varsayılan `Math.random` | CEKIRDEK-AYRIM adım 3 (internet odasından önce planlanmıştı) yapılmadı: motor/YZ'de 29 `localeCompare`, 7 `Math.random` varsayılanı. **Risk değerlendirmesi ve görev planı:** `harita/belgeler/CEKIRDEK-3-PLAN.md`. **Uygulandı (CEKIRDEK-3, 2026-12-20):** 33 çağrı `cmpCode`, `rng` zorunlu, kilit testi; iki çağrı (zıpkın tur anahtarı, paket durum ilkel sırası) sıra farkı yüzünden kaldı, karar bekliyor | `CEKIRDEK-AYRIM.md` §8; `grep localeCompare src/battle src/rules src/map` |
| 7 | Play mağaza şartları | Uygulamada gizlilik politikası metni yok. Bildir adresi ve kullanım koşulları bağlantısı GitHub değişkenlerinden (`VITE_ODA_BILDIR`, `VITE_ODA_KOSULLAR`) geliyor; dolu olup olmadıkları buradan görülemedi | `.github/workflows/yayin.yml` 73–74 |

Bayat çıkanlar (DURUM-2026-11-20'de engel yazılıydı, artık değil): `icerik/` paketleri APK dahil build'e gömülü (ICERIK-DEPOYA,
2026-12-05); Dungeondex ekranı ve EN açıklamalar var (EN-ACIKLAMA); CC-BY atfı uygulamada (`src/legal.test.ts`).

## 2. Test ve denge

- **Güncel ağaçta tam `npm test` yok.** Son tam koşu KIRMIZI-TEMIZLIK (2026-12-19, `df52ea0f`, 748 dosya): 14 kırmızı temizlendi.
  Sonra ODA-8d, GOVDE-158, ALT-AD-DENETIM, ASA-YENIDEN-RENK birleşti.
- **"Dungeondex öncesi tam test turu" yapılmadı** (200 tohum, eski partilerin tam ölçümü, ertelenen düzeltmeler; CLAUDE.md hafif
  doğrulama kuralı onu kullanıcının vermesini bekliyor).
- **9 boss satırı kullanıcı kararı bekliyor** (`data/boss-denge-olcum.json` `istisna`): Kadim Mavi/Pirinç/Altın Ejder Mezarı'nda
  Normal %84–95, Kadim Beyaz/Gümüş Açık Buzul'da %92–99 (hedef %30–50); bu ailelerde Yetişkin Kadim'den zor (`DENGE.md` V2-KILIT-B,
  EJDER-MEZARI notları).

## 3. Görsel boşluklar (`npm run dd-gorsel -- --kuru`, 2026-12-20)

| Kategori | Toplam | Kendi görseli | Genel | Yedek kart |
|---|---:|---:|---:|---:|
| Büyü | 339 | 190 | 40 | 109 |
| Invocation | 28 | 0 | 0 | 28 |
| Metamagic | 10 | 0 | 0 | 10 |
| Feat | 17 | 0 | 0 | 17 |
| Geçmiş | 12 | 0 | 0 | 12 |
| Alt soy | 41 | 34 | 7 | 0 |

Eşya (920), canavar (451), tür, sınıf, alt sınıf (121), durum, yüzey, nesne (34), alan, zar (80): eksik yok.

## 4. Haritalar

43 harita v2 (3 ft) oynanır. 14 ızgara taslakta (Dağ Arenası, Kripta odaları ×6, Işınlanma Salonu, Volkan hazine, Kale esas ×2,
Kale Önü gece, Taht Salonu, Kasaba Hanı içi). 17 harita yalnız v1'de (Hapishane ×4, Kale Baskını, Mezar Labirenti, Kasaba Lağımı,
Beyaz Şehir Dış Kapı, klasikler). Hepsi oynanır; engel değil.

## 5. İngilizce

Motor hata/gerekçe metinleri, harita ve zemin adları, Dungeondex prospektüs paragrafları yalnız Türkçe (CLAUDE.md "Bilinen eksikler").

## 6. Kısmi kalan özellikler (engel değil)

`KALAN-ETIKETLILER.md`: 364 etiketli kayıt (222 kısmi, 41 hikâye, 101 savaş dışı); göstermelik özellik 0 (`UYGULANAMAYAN.md` boş).
CLAUDE.md "Bilinen eksikler"ten öne çıkanlar: yapay zekâ savaş içinde binmez/inmez, familiar dokunma büyüsü taşımaz, Wild Shape
kalanları, See Invisibility kamuflajı, Wish serbest dileği, Hallow Extra Effect (kullanıcı kararı bekliyor).

## 7. Kullanıcı kararı bekleyenler

- APK'da Serüven: menüde varsayılan gizli (`seruvenMenuEnabled`); APK'da gizli mi kalacak.
- `ALT-AD-DENETIM.md`'deki 24 alt sınıf adı; Çapkın Kavalye'nin EN adı ("Dashing Gallant").
- Bölüm 2'deki 9 boss satırı.

## 8. Kullanıcı kararıyla APK sonrasına kalanlar

Hazırla (Ready) yapay zekâsı R3 (DECISIONS CEKIRDEK-AYRIM, 2026-12-12); silah ailelerinin sırası, demirci geliştirmesi, Serüven
ganimet dağıtımı, düşman bumerangı (`BUMERANG-PLAN.md`); Mora bayrağı kapısı (`V2-KUYRUK.md`); taş ejderha yoldaş ve barış güçleri
(GEM-TAM, 2026-12-12); Açık Deniz (`ACIK-DENIZ-DURUM.md`).

## Önerilen sıra

1. #6 (`CEKIRDEK-3-PLAN.md`; kullanıcı kararı 2026-12-20: önce bu, ayrı görev).
2. #1–#4 ve #7: kabuk, simge, boyut, depolama, mağaza metinleri.
3. Güncel ağaçta tam test.
4. #5: gerçek telefonda yapay zekâ süresi.
