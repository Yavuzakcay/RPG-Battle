# Dungeondex denetimi (DUNGEONDEX-DUZEN)

Tarih: 2026-11-28. Kapsam: yalnız arayüz ve görsel eşleme; kural sürümü ve kayıt sürümü değişmedi, kimlik değişmedi, ham SRD metnine dokunulmadı.

Yöntem: kod değiştirilmeden önce (1) veri düzeyi tarama: `buildDex` TR ve EN, her kategori için kayıt türü, görsel eşlemesi (`data/dungeondex-gorsel-esleme.json`), açıklamasız kayıt, glif rozeti, süzgeç ve bağlantı hedefleri (kimlikli bağlantı kaydı, süzgeçli bağlantı boş olmayan listeyi bulmalı); (2) gerçek tarayıcıda (Playwright, geniş 1280×800 ve dik 390×844) her kategori: liste, sayaç, "Daha fazla göster", süzgeçler, ilk kayıt, ileri ok, Lisans / Atıf, yatay taşma, sayfa taşması, plaka kesilmesi.

Not: bu ortamda yerel `icerik/` yok, alt sınıf 12 (oyunun kendi alt sınıfları); kullanıcının makinesinde 120. Alt sınıf satırları buna göre okunmalı.

Etiketler: **Düzeltildi** · **Karar gerekiyor** · **Kapsam dışı** · **Sorun yok**.

## 1. Kayıt türleri: doğru sekmede mi

| Kategori | Kayıt | İçindeki türler | Yanlış türde kayıt | Durum |
|---|---|---|---|---|
| Büyüler | 339 | büyü (0–9) | 0 | Sorun yok |
| Eşyalar | 449 | sihirli 319, donanım 80, silah 38, zırh 12 (`kind` süzgeci) | 0 (tasarım: dört eşya türü tek sekme) | Sorun yok |
| Canavarlar | 330 | canavar | 0 | Sorun yok |
| Türler | 10 | tür | 0 | Sorun yok |
| Alt soylar | 41 | 38 tür soyu + 3 Celestial Göksel Uyanış seçeneği | 3 (Göksel Uyanış soy değil, 3. seviye seçimi) | Karar gerekiyor (K3) |
| **Sınıflar** | **50** | **12 sınıf + 28 Eldritch Invocation + 10 Metamagic** | **38** | **Düzeltildi** (B): Invocation ve Metamagic ayrı kayıt türü; Sınıflar 12 |
| Alt sınıflar | 12 (yerelde 120) | alt sınıf | 0 | Sorun yok |
| Feat'ler | 17 | Origin 4, General 9, Fighting Style 2, Epic Boon 2 | 0 (SRD 5.2.1'de dördü de feat) | Sorun yok |
| Geçmişler | 12 | geçmiş | 0 | Sorun yok |
| Durumlar | 15 | durum | 0 | Sorun yok |
| Hasar türü | — | kategori yok | — | Kapsam dışı (yalnız glif ve kart satırlarında; ayrı kategori yeni içerik) |

Sınıf seçenekleri (`data/class-features.json` `options`: Fighting Style yuvası, Hunter's Prey vb.) sınıf kartının "Sınıf seçenekleri" bölümünde satır; ayrı kayıt olarak listelenmiyor: Sorun yok.

## 2. Vitrin görseli

| Kategori | Kayda özel | Genel (paylaşılan) | Görselsiz (yedek) | Görselsizde önce gösterilen |
|---|---|---|---|---|
| Büyüler | 161 | 66 (60 efekt, 6 ikon) | 112 | okulun yedek Unicode glifi tek başına (Illusion: "◐" yarı dolu daire) |
| Eşyalar | 449 | 0 | 0 | — |
| Canavarlar | 290 | 40 (ejderha aileleri aynı jeton) | 0 | (jeton açılmazsa eşlemedeki aynı dosya, bozuk resim) |
| Türler | 10 | 0 | 0 | — |
| Alt soylar | 34 | 7 | 0 | — |
| Sınıflar | 12 | 0 | 38 (Invocation 28, Metamagic 10) | yedek glif (⛧, ⚛) tek başına |
| Alt sınıflar | 120 | 0 | 0 | — |
| Feat'ler | 0 | 0 | 17 | yedek glif (❖ ✚ ⚔ ★) |
| Geçmişler | 0 | 0 | 12 | yedek glif (📜) |
| Durumlar | 15 (7 ikon, 8 efekt) | 0 | 0 | — |
| Kayıt seçili değil (İçindekiler, kategori listesi) | | | | kitap simgesi + "İçindekiler" (kategori listesinde de "İçindekiler" yazıyordu: yanlış etiket) |

- İçindekiler / kategori listesinde vitrin: **Düzeltildi** (A). Oyunun açık kanatlı geniş logosu (`public/logo/logo-masaustu.webp`, alt metin `APP_NAME`), geniş ve mobil çerçevede; kitap simgesi ve yanlış "İçindekiler" etiketi kalktı (plaka zaten bulunulan yeri yazıyor).
- Görselsiz kayıt: **Düzeltildi** (A). Tek yedek kart, her kategoride aynı (`VitrineFallback`): çerçeveli simge + tür etiketi (eşlemenin `yedekler` tablosundan, TR/EN) + "Önizleme yok". Simge: ortak simge (glif) görseli varsa o (büyüde okul madalyonu, `public/glif/<okul>.webp`), yoksa yedek glif (feat kategorisi, geçmiş, Invocation, Metamagic). Eşleme kaydı yoksa ya da canavar jetonu açılmazsa da aynı kart (etiket: kategori adı).
- Yedek kayıt sayısı: 179 (büyü 112, Invocation 28, Metamagic 10, feat 17, geçmiş 12). Kayda özel görsel üretimi: Kapsam dışı (`harita/belgeler/GORSEL-ENVANTER.md`, `GORSEL-EKSIK.csv`).

## 3. Dil tutarlılığı (ad İngilizce, açıklama Türkçe, arayüz etiketi çevrili)

| Bulgu | Örnek | Durum |
|---|---|---|
| EN arayüzde alt sınıf başlığında Türkçe rol | "Barbarian · Yıpranmışlığından güç alan" | **Düzeltildi** (A): rol arayüz dilinde, EN yoksa Türkçe |
| Invocation başlığı karışık | "Eldritch Invocation · Warlock 2. seviye" | **Düzeltildi** (B): tür artık kategori/plakada; başlık "Warlock · 2. seviyeden" / "Warlock · from level 2" |
| Metamagic başlığı | "Metamagic · Sorcerer" | **Düzeltildi** (B): "Sorcerer · 1 SP" |
| Büyü başlığı | "Cantrip · Illusion", "3. seviye · Evocation" | Sorun yok: okul adı SRD adı (SD4: adlar İngilizce), seviye çevrili |
| Canavar başlığında boyut Türkçe, tür İngilizce | "Orta Humanoid · CR 1/8" | Karar gerekiyor (K1) |
| Feat kategori etiketi ile sınıf bağlantısı farklı dilde | süzgeç "Dövüş tarzı", Fighter bağlantısı "Fighting Style feat'leri"; Epic Boon bağlantısı "Destansı lütuf" | Karar gerekiyor (K2) |
| Alt soy, tür, durum, geçmiş, eşya başlıkları | "Elf alt soyu", "Durum", "Silah · savaş" | Sorun yok |
| EN arayüzde yalnız Türkçe açıklama | 0 kayıt (bütün kategoriler) | Sorun yok |

## 4. Glif rozetleri (başlıkta)

Büyü 339/339 (okul + Concentration/Ritual), eşya 175/449 (Attunement/Cursed), sınıf ve alt sınıf özellik satırlarında eylem türü, canavar özellik satırlarında eylem türü. Feat, geçmiş, Invocation, Metamagic, tür, alt soy, durumda başlık rozeti yok: glif setinde (32 simge) bu türlerin simgesi yok, tasarım (`data/glif-esleme.json`). Sorun yok.

## 5. Liste, arama, sıralama, gezinme

| Özellik | Bulgu | Durum |
|---|---|---|
| Sayfalama (40) | Büyü, eşya, canavar, alt soy, sınıf (50) "Daha fazla göster (N kaldı)"; alt soy 41'de "1 kaldı" | Sorun yok (alt soy için sayfa boyu önerisi: K4) |
| Arama | ad ve ikinci ad (TR/EN), aksan duyarsız | Sorun yok |
| Süzgeçler | büyü 3, canavar 2, eşya 1, alt sınıf 1, alt soy 1, feat 1; sınıf "Kayıt türü" süzgeci B'de kalktı (tek tür) | Sorun yok |
| Sıralama | kategori anahtarı (büyü seviye+ad, canavar CR+ad) | Sorun yok |
| Önceki/sonraki | her kategoride ilk kayıttan ileri çalışıyor; uçta devre dışı | Sorun yok |
| Lisans / Atıf | her görünümde, iki çerçevede | Sorun yok |
| Geri | kayıt → liste → İçindekiler → ana menü; bağlantı izinde geri | Sorun yok |

## 6. Yerleşim (geniş 1280×800, dik 390×844 ve 360×740)

| Bulgu | Durum |
|---|---|
| Sayfada / belgede yatay taşma | yok (iki çerçeve, 10 kategori) — Sorun yok |
| Plaka kesilmesi (ilk kayıtlar) | yok — Sorun yok |
| Dik ekranda gezinme düğmeleri iki satıra kırılıyor ("← / Geri", "Lisans / / Atıf") | **Düzeltildi** (A): mobil çerçevede tek satır (dolgu 8 px, 14 px yazı); 360 px'te de sığıyor |
| Vitrinde kitap simgesi / boş çerçeve | **Düzeltildi** (A), bkz. §2 |

## 7. Ölü bağlantı

Kimlikli bağlantılar (büyü → durum, canavar → büyü/durum, tür ↔ alt soy, feat ↔ geçmiş, Invocation → ön şart, Invocation/Metamagic → sınıf) ve süzgeçli bağlantılar (sınıf → alt sınıflar/büyüler/Fighting Style/Epic Boon/Invocation/Metamagic): TR ve EN'de 0 ölü bağlantı. B'den sonra Warlock → Invocation'lar ve Sorcerer → Metamagic yeni kategoriye gider (test). Sorun yok.

## Karar bekleyenler

- **K1 Canavar başlığında boyut dili.** Bugün boyut çevrili, tür SRD adı ("Orta Humanoid"). Seçenekler: (a) olduğu gibi; (b) ikisi de İngilizce ("Medium Humanoid", SD4 ad kuralına yakın); (c) ikisi de Türkçe ("Orta insansı"; tür adları için yeni tablo).
- **K2 Feat kategori adları.** Süzgeç ve başlık "Köken / Genel / Dövüş tarzı / Destansı lütuf"; Fighter bağlantısı "Fighting Style feat'leri", eşleme yedek etiketi "Fighting Style / Epic Boon". Seçenekler: (a) kategori adları İngilizce kalır (Origin, General, Fighting Style, Epic Boon; SD4 feat adları gibi); (b) her yerde Türkçe ("Dövüş tarzı feat'leri").
- **K3 Celestial Göksel Uyanış alt soylar listesinde.** Celestial'ın soyu yok; üç Uyanış seçeneği "Alt soylar"da "Celestial Göksel Uyanış · 3. seviyeden" başlığıyla. Seçenekler: (a) olduğu gibi (oluşturucuda da soy adımında); (b) yalnız Celestial tür kartında satır, alt soy listesinden çıkar; (c) "Alt soylar" adını "Alt soylar ve uyanışlar" yap.
- **K4 Alt soy sayfa boyu.** 41 kayıtta "Daha fazla göster (1 kaldı)". Seçenek: sayfa boyunu kategori başına veriye almak (`data/dungeondex.json`) ya da olduğu gibi.
- **K6 Bağlantı izi listede sıfırlanıyor.** Warlock → "Invocation'lar" → listeden bir kayıt → Geri, Geri: Warlock'a değil İçindekiler'e döner (listeden kayıt seçmek izi sıfırlar; önceden de böyleydi). Seçenekler: (a) olduğu gibi; (b) bağlantıyla açılan listede iz korunur.
- **K5 Kayda özel görsel.** 179 görselsiz kayıt tek yedekle gösteriliyor; feat/geçmiş/Invocation/Metamagic için kategori resmi (ortak glif seti genişletmesi) ayrı görsel görevi.

## Bölme (15 dosya sınırı)

Dokunulan dosyalar 15'i aştığı için iş iki işleme bölündü:

- **A** (vitrin ve küçük düzeltmeler): `src/screens/Dungeondex.tsx`, `src/dungeondex/book/book.css`, `src/ui/galeri/Galeri.tsx` (`fallbackOf`), `src/dungeondex/catalog.ts` (EN rol), `src/i18n/strings.tr2.ts`, `src/i18n/strings.en.ts`, `src/dungeondex/dungeondex.test.tsx`, bu belge, `DECISIONS.md`.
- **B** (Invocation ve Metamagic ayrı kayıt türü): `data/dungeondex.json`, `src/dungeondex/catalog.ts`, `src/i18n/strings.tr2.ts`, `src/i18n/strings.en.ts`, `scripts/lib/gorsel-envanter.ts`, `scripts/dungeondex-gorsel-esleme.ts`, `scripts/lib/gorsel-belge.ts`, `data/dungeondex-gorsel-esleme.json` + `harita/belgeler/GORSEL-ENVANTER.md` (`npm run dd-gorsel` üretir), `src/ui/galeri/Galeri.tsx`, testler (`dungeondex.test.tsx`, `gorselEsleme.test.ts`, `galeri.test.tsx`), bu belge.

## B sonrası (doğrulama)

- Kategoriler 12: Sınıflar **12**, Invocation'lar **28** (EN "Eldritch Invocations"), Metamagic **10**; kimlikler aynı (SRD/veri kimliği), eşlemede `invocation`/`metamagic` kategorileri, galeride iki yeni sekme.
- Warlock kartı → "Invocation'lar" listesine, Sorcerer → "Metamagic" listesine gider (tarayıcıda tıklandı: 28 kayıt); Invocation ön şartı Invocation kategorisinde; her Invocation/Metamagic sınıf kartına geri bağlantılı. Ölü bağlantı TR/EN 0.
- Diğer sekmelerde yanlış türde kayıt kalmadı (test: hiçbir başka kategoride `invocation`/`metamagic` türü yok).
- `npm run dd-gorsel` yeniden üretildi. Bu ortamda yerel `icerik/` olmadığı için üretici alt sınıf satırlarına "içerik bu ortamda yüklü değil" notu, belgeye "1287 kayıt" / "İçerik eksik 96/120" yazıyor: bu ortama bağlı satırlar önceki (yerel) hâlinde bırakıldı. Üreticinin getirdiği alt soy görünüm notları (ör. Crag/Undervault "soy rengi", Goliath Stone orijinal görünüm, `public/kanat/` 7 görsel) depodaki güncel veriyi yansıtıyor, olduğu gibi işlendi.
- Not: denetim sayıları birleştirmeden önceki dala göre. `origin/birlesik`'ten gelen GECE-KATALOG-KALAN işleriyle Eşyalar 818, Canavarlar 382 oldu (katalog eşya varyantları ve kadim/mücevher canavarları); vitrin birleştirildi: canavar jetonu (katalog dahil) → eşya varyant seçici → eşleme → tek yedek.
- İçindekiler'de 12 kategori: uzun "Invocation'lar" adında sayı ("28 kayıt") iki satıra kırılıyordu: **Düzeltildi** (sayı tek satır).
