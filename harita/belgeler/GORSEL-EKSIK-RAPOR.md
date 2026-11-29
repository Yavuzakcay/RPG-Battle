# GORSEL-EKSIK-RAPOR: görsel ve ses eksikleri, öncelik sırasıyla

Görev GORSEL-EKSIK-RAPOR (2026-11-29, dal `birlesik` @ `91b604f6`). **Yalnız rapor:** kod, veri, görsel, kimlik değişmedi; hiçbir şey silinmedi ya da üretilmedi.

## Kaynak ve yöntem

- `npm run dd-gorsel` güncel `birlesik` üstünde çalıştırıldı (sorun 0, CSV 267 satır). Çıktısı `GORSEL-EKSIK.csv` ile birebir aynı. `GORSEL-ENVANTER.md` ve `data/dungeondex-gorsel-esleme.json` yalnız ortam farkıyla değişti: bulutta `icerik/` yok, bu yüzden Dungeondex kayıt sayısı 1804 → 1705 ve "alt sınıf içerik eksik 0/119" → "96/120" çıktı. Bu fark gerçek bir eksik değil; o iki dosya eski hâline geri kondu, commit'e girmedi.
- Ek olarak okunanlar: `BUYU-EFEKT-EKSIK.md` (`node scripts/buyu-efekt-eksik.mjs` yeniden çalıştırıldı, sonuç değişmedi: 78 büyü), `E4-DENETIM.md`, `BUYU-EFEKT-TABLOSU.md` §4, `BOSS-GORSEL-KONTROL.md`, `BOSS-KAYIT-SORU.md`, `data/boss-gorsel.json`, `data/katalog-ikon-sayfalar.json`, `KATALOG-IKON-KUSUR.md` / `-DUZELTME.md`, `data/ses.json` ↔ `public/ses/` (betikle karşılaştırıldı), `docs/sprite-boyutlari.md`.
- **Hazır ham dosya denetimi sınırlı:** `assets-ham/` depo dışı ve bulutta yok. Aşağıdaki "bekleyen ham" sütunu yalnız depodaki belgelerin söylediği dosyaları yazıyor. Kendi bilgisayarında denetim komutları en altta.

## Özet tablo (sık görünenden nadire)

| # | Grup | Eksik | Araç | Hazır ham | Gemini promptu |
|---|---|---|---|---|---|
| 1 | Harita nesnesi sprite'ı | 32 / 34 (emoji) | `npm run sprite-ice` (tek dosya, yeşil zemin) | bilinmiyor | **yok**, yazılmalı |
| 2 | Büyü efekti (savaşta) | 62 genel + 4 görselsiz + 2 sprite (zehir ışını, boncuk) | `npm run sprite-ice -- --efekt` (`data/efekt-kesim.json`) | Gemini bekleyen sayfa **0** | yok (biçim belli) |
| 3 | Kalıcı alan dokusu + `warning` yüzeyi | 5 + 1 varsayılan aura + 1 yüzey | efekt kesimi / `sprite-ice` | bilinmiyor | yok |
| 4 | Ejderha yaş görselleri | 40 kayıt (30 yeni çizim) | **üretici yok** (256×256 webp doğrudan) | yok | yok |
| 5 | Ses / müzik | 1 dosya yok + 2 yer tutucu | `npm run ses` (ffmpeg) | yok | Suno, Gemini değil |
| 6 | Dungeondex vitrin yedeği | büyü 112, Invocation 28, Metamagic 10, feat 17, geçmiş 12, eşya 1, canavar 1 | büyü kartı için **araç yok** | yok | yok |
| 7 | Eşya ikonu | 1 (`guardian-dragon-sigil`) + 69 kusurlu (ertelendi) | `npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json` | bilinmiyor | **var** (`KATALOG-IKON-PROMPTLAR.md` §6) |
| 8 | Zar temaları | 9 Alignment seti + 28 tanımsız tema | `npm run zarlar` | bilinmiyor | yok |
| 9 | Boss / canavar jetonu | eksik **0**; yalnız `ember-egg` jetonu yok; 4 isteğe bağlı yeniden üretim | `node scripts/boss-gorsel.mjs` | `dragon-alpha-adult-b.jpg` (bağlanmamış yedek) | yok (kontrol belgesinde not) |
| 10 | Yumurta görselleri | ikonlar **tamam** (2/2); `ember-egg` canavar jetonu yok | — / boss-gorsel | `esya/kor-yumurtasi.webp` hazır | gerekmeyebilir |

---

## 1. Harita nesnesi sprite'ı: 32 eksik (her savaşta haritada)

Şu an emoji çiziliyor; yazı tipine göre değişiyor, telefonda farklı görünüyor. Sprite'ı olanlar yalnız `oilBarrel`, `powderKeg`.

- **Eksik (32):** chest, table, door, gate, brazier, lever, statueEye, tent, tree, bridge, bonePile, plaque, boulderPile, cauldron, iceSeal, crackedWall, key, benchLeg, chain, bucket, cudgel, ballista, frozenFall, rock, droppedItem, spellbook, sword, statue, potion, wand, amulet, ring.
- **Sık görünen alt grup** (önce bunlar): door, chest, table, brazier, tree, tent, bridge, lever, rock, droppedItem.
- **Araç:** `assets-ham/sprite/nesne-<ad>.png` → `npm run sprite-ice` → `public/sprites/nesne-<ad>.webp` (en uzun kenar 96 px, en yakın komşu). Ad kuralı küçük harf ve tire: `nesne-statue-eye`, `nesne-bone-pile`, `nesne-boulder-pile`, `nesne-cracked-wall`, `nesne-ice-seal`, `nesne-bench-leg`, `nesne-frozen-fall`, `nesne-dropped-item` (CSV'deki önerilen adlar). Bağlama `data/sprite-esleme.json` (veri işi).
- ⚠ `sprite-ice` sayfa kesmez: her nesne **ayrı dosya** olmalı. 4×4 sayfa istersen kesim adımı gerekir (kod işi, bu görevde yok).
- **Gemini için gereken prompt:** depoda yok. Yazmam için gerekenler: zemin düz `#00FF00`, tepeden üç çeyrek bakış, harita görselleriyle aynı boyalı stil, 512×512 tek nesne, gölgesiz (ya da `--golge-sil` için koyu yeşil gölge), altıgene sığan oran; 32 nesnenin her biri için tek cümlelik İngilizce tarif. İstersen hazırlarım; tek dosyalık ya da 4×4 sayfalık (sonradan kesim gerekir) iki biçimden birini seçmen yeterli.

## 2. Büyü efekti eksikleri (savaşta, sık)

Savaşta kullanılan 225 büyüden 159'u büyüye özel efekt oynatıyor, **62'si aile efekti** (genel), **4'ü görselsiz**. Oyun çalışıyor; eksik olan ayırt edicilik.

- **Görselsiz (4):** `continual-flame`, `light` (yalnız ışık katmanı), `dancing-lights` (renkli altıgen yer tutucu), `wish` (kopyaladığı büyünün efekti; görsel gerekmez).
- **Sprite'ı hiç olmayan 2 efekt:**
  - **zehir ışını:** `poison-spray` asit ışınını, `ray-of-sickness` nekrotik ışını ödünç alıyor.
  - **Delayed Blast Fireball boncuğu:** zemin nesnesi renkli altıgen; patlaması `alan-ates`.
- **Genel efektli 62 büyü** (tam liste `GORSEL-ENVANTER.md` (a), `BUYU-EFEKT-EKSIK.md`): en kalabalık paylaşımlar `darbe-buyu` 22, `iyilestir-buyuk` 13, `koruma-ruh` 12, `koruma-kutsama` 9, durum döngüsü charmed 6, `alan-psisik` 8. Savaşta en sık görünenler: `fireball`, `cure-wounds`, `healing-word`, `bless`, `misty-step`, `burning-hands`, `thunderwave`, `hold-person`, `sleep`.
- **Rozet-only 13 büyü** (`E4-DENETIM.md` §2: resistance, bane, command…): sayfa gerekmez; mevcut şeride bağlama kararı bekliyor (veri işi, kullanıcı kararı).
- **E4 bekleyen sayfaları: kapandı.** E4b altı sayfayı (bıçak, duvar-ek, su, prizma, ters yerçekimi, durum-ek), E4c `efekt-eksik` (toz, deprem yarığı, sessizlik, gün ışığı, ölüm sözü) ve kaynak ikonlarını getirdi. `BUYU-EFEKT-TABLOSU.md` §4: Gemini'de bekleyen **0 sayfa / 0 hücre**. (Aynı belgenin §5'indeki "kaynak-ikonlari.jpg içe aktarılacak" satırı bayat: `public/kaynak/` dolu.)
- **Araç:** siyah zeminli efekt sayfası → `assets-ham/efekt/` → `data/efekt-kesim.json`'a sayfa kaydı → `npm run sprite-ice -- --efekt` → bağlama `data/efekt-baglama.json` `buyu`.
- **Gemini için gereken prompt:** depoda hazır prompt yok; biçim belli (`BUYU-EFEKT-TABLOSU.md` §4: siyah zemin, satır başına bir animasyon, 8 kare yatay şerit; E5 tek-kare kipi `hucre: "efekt"` de var). Yazmam için gereken tek karar: **hangi büyüler** (öneri: önce zehir ışını + boncuk + en sık 10 büyü = 2 sayfa).

## 3. Kalıcı alan dokusu ve `warning` yüzeyi (orta)

- **Alan (5 + 1):** `conjure-animals`, `conjure-elemental`, `dancing-lights`, `flaming-sphere`, `forcecage` renkli altıgen; `antilife-shell` varsayılan altın aura. Hedef `public/efekt/efekt-zemin-<kimlik>.webp`.
- **Yüzey (1):** çığ uyarısı `warning` → `assets-ham/sprite/yuzey-warning-1.png` → `npm run sprite-ice` (128 px).
- **Araç:** alanlar efekt kesimi (zemin dokusu, E4b altıgen maskesi hazır); yüzey `sprite-ice`.
- **Gemini için gereken prompt:** yok. Zemin dokuları için siyah zeminde 6 hücrelik tek sayfa (döngü kareleri ya da tek kare); yüzey için `#00FF00` zeminde tek altıgen yama. Mevcut `zemin-ek` sayfasının stilinde tek prompt yazabilirim.

## 4. Ejderha yaş görselleri: 40 kayıt (savaş jetonu + Dungeondex)

10 renk × 4 yaş (wyrmling, young, adult, ancient) aynı çözülmüş görüntüyü paylaşıyor; yaş farkı yalnız boyla anlaşılıyor (CSV'de 40 satır). Hedef: renk başına 3 yeni çizim = **30 görsel** (dosya adları aynı kalır: `public/monsters/<kimlik>.webp`, 256×256). 22 canavarın `-uyku` görseli de var. Uyuyan ejderha varyantında yaş başına uyku görseli gerekirse sayı artar.

- **Araç: üretici betik yok.** Canavar jetonları hazır 256×256 saydam webp olarak konmuş. İki yol var: (a) Gemini çıktısını elle kırpıp saydamlaştırmak, (b) `scripts/boss-gorsel.mjs`'ye yeni bir grup eklemek (macenta zemin, kırpma, despill; kod işi, bu görevde yok).
- **Gemini için gereken prompt:** yok. Yazmam için gerekenler: mevcut `adult-<renk>-dragon.webp`'yi stil referansı olarak ekleyebilir misin (Gemini'ye görsel yükleme), sayfa düzeni (renk başına 3 yaş yan yana mı, tek tek mi), zemin `#FF00FF`.

## 5. Ses ve müzik eksikleri

`data/ses.json`'daki 52 klip eşlemesi betikle `public/ses/` ile karşılaştırıldı. 57 haritanın ve her varyantın eşlemesi var; `silent` yok; kullanılmayan dosya yok.

- **Dosyası olmayan eşleme (1):** `splash` → `acilis` (`public/ses/acilis.mp3` yok). Açılış ekranı sessiz açılıyor (tasarım gereği yer tutucu yok). Açılış zarı `acilis-zar` var.
- **Yer tutucu (2):** `son-zafer`, `son-yenilgi` ffmpeg sentezi (`npm run ses:yer-tutucu`). Gerçek ezgi aynı adla `assets-ham/ses/` altına konup `npm run ses -- son-zafer son-yenilgi` çalıştırılır.
- **Paylaşılan ortam sesi** (eksik değil, ayırt edicilik düşük): Buzul haritaları `ortam-dag-kis` (13 varyant), Hapishane Adası ve Kale Taht Salonu `ortam-dungeon`, Yeraltı Nehri `ortam-magara`, Yerleşimlerin hepsi `ortam-sehir-meydani-*`. Savaş müziği yalnız 2 parça (gündüz/gece), boss müziği ve yerleşim müziği yok.
- **Araç:** `npm run ses` (normalize, kırpma; ham `assets-ham/ses/`, Suno). **Gemini işi değil.** İstersen Suno için tarz/uzunluk notu yazarım: açılış 3–5 sn, zafer/yenilgi 4–6 sn ezgi, boss döngüsü.

## 6. Dungeondex vitrininde görselsiz (yedek kartlı) kayıtlar

| Kategori | Yedek | Not |
|---|---|---|
| Büyü | 112 | 108 savaş dışı + 4 savaşta görselsiz; kartta okul glifi |
| Eldritch Invocation | 28 | `yedek:invocation`; envanter "kayda özel resim gerekmez" sayıyor |
| Metamagic | 10 | `yedek:metamagic`; aynı |
| Feat | 17 | aynı |
| Geçmiş | 12 | aynı |
| Eşya | 1 | `guardian-dragon-sigil` (bkz. 7) |
| Canavar | 1 | `ember-egg` (bkz. 9–10) |

- **Büyü kartı için araç yok:** `public/buyu/` klasörü yok ve `scripts/lib/gorsel-envanter.ts` büyüde yalnız efekt/ikon/yedek seçiyor. Kart ikonu üretilirse (a) bir kesim adımı (esya-ikon çekirdeği uyarlanabilir) ve (b) eşleme kuralına `public/buyu/<kimlik>.webp` desteği gerekir. İkisi de kod işi, bu görevde yok.
- **Gemini için gereken prompt:** yok. Büyü kartları için `KATALOG-IKON-PROMPTLAR.md` §6 ortak bloğu (4×4, `#FF00FF`, 512 px hücre) uyarlanıp okul başına sayfa yazılabilir (108 büyü ≈ 7 sayfa). Önce karar: kart ikonu mu istiyorsun, okul glifi yeterli mi?

## 7. Eşya ikonu (Dungeondex, envanter, dükkân)

- **817 / 818 ikon var.** Envanterin "Eksik ve düzeltilecek" tablosundaki "Eşya ikonu 818/818 yok" satırı ve "(c) Canavarlar (330)" başlığı **bayat metin** (`scripts/lib/gorsel-belge.ts` sabit yazıyor; özet tablo doğru). Düzeltme kod işi, yapılmadı.
- **Eksik (1):** `guardian-dragon-sigil` (Koruyucu Ejderha Mührü, efsanevi, Kaltakkıran Yol A ödülü). İzin listesinde (`data/esya-ikonsuz-izin.json`): ikonu gelince listeden çıkarılmalı, yoksa test uyarır.
- **Kusurlu ama bağlı (ertelendi):** `KATALOG-IKON-KUSUR.md` 69 kusurlu hücre (çoğu leylak/pembe hale). Kullanıcı kararı 2026-11-26: yeniden üretilmeyecek, betikle temizlendi (sonra ESYA-IKON-ZEMIN-TEMIZLIK). Düzeltme sayfaları manifestte duruyor (`KATALOG-IKON-DUZELTME.md`, 99 hücre / 7 sayfa).
- **Araç:** `npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json --sayfa <sayfa>` (macenta zemin).
- **Gemini için gereken prompt:** **hazır**. `KATALOG-IKON-PROMPTLAR.md` §6 ortak bloğu + tek hücre tarifi. Mührün tarifini ("on saf element dengesinden dövülmüş lanetsiz nişan", `items-katalog.json`) İngilizce tek cümleye çevirip 1 hücrelik prompt yazmam yeterli. Yeni sayfanın manifest kaydı da gerekir (veri işi).

## 8. Zar temaları (karakter oluşturucu, savaşta zar)

- **Seti olmayan 9 Alignment teması:** lawful/neutral/chaotic × good/neutral/evil. Klasik görsel + 3D renkleriyle çiziliyor. Ham adı `assets-ham/zarlar/zar-hizalanma-<eksen>.jpg`.
- **100 tema hedefi:** 72 tanımlı, 63'ünün görseli var. 28 tema **kimliği bile yok** (karar kullanıcıda; uydurma kimlik eklenmedi).
- **Araç:** `npm run zarlar` (macenta zeminde yan yana 7 boş yüzlü zar d4…d100 → 128×128). `npm run zarlar -- --kuru` ham ↔ veri farkını raporlar.
- **Gemini için gereken prompt:** depoda yok. Yazmam için gerekenler: Alignment başına renk/malzeme tarifi (`data/zar-gorselleri.json`'daki 3D renklerinden türetebilirim) ve 28 yeni temanın adları ya da kategorileri (malzeme/sınıf/ırk/harita/düşman/eşya).

## 9. Boss ve katalog canavar jetonları: eksik yok

`data/boss-gorsel.json`'daki her kaydın dosyası `public/boss/` altında var (55 webp):

| Grup | Kayıt | Durum |
|---|---|---|
| Mühür Ruhu (10 çizgi × 3 evre) | 30 | 30/30 var; kademe ölçeği bağlı (MUHUR-OLCEK) |
| Mücevher ejderhası ("taş ejderhaları": alpha, omega, delta, sigma, gamma × yavru/genç/yetişkin) | 15 | 15/15 var |
| Kadim | 8 | Captive Dragon, **Kıta Ejderhası = Dragon of Hexonia V1 (`-a`, sağa) / V2 (`-b`, aynalı, sola)**, Kozmik Anka + savaş biçimi, Ocean-Nightmare (+ Open Sea `ortak`), Titan of Nightmare: hepsi var |
| Ana boss | 3 | Hex, Tarvok, Mora görselleri var. **Canavar kaydı yok:** biçim kararı bekliyor (`BOSS-KAYIT-SORU.md`, A stat bloğu / B karakter kâğıdı); kayıt gelince görsel hazır |

- **Görselsiz tek canavar:** `ember-egg` (Kozmik Anka'nın yeniden doğuş yumurtası; savaşta jeton, Dungeondex'te `yedek:nesne`).
- **İsteğe bağlı yeniden üretim** (`BOSS-GORSEL-KONTROL.md`, hepsi kabul edilebilir durumda): Cerbit (göğüs kafesi içi düz koyu gölge), Hydraxe (daha kalın asit damlaları), Sparkle ve Thunderse (daha kalın şimşek).
- **Bekleyen ham:** `assets-ham/boss/dragon-alpha-adult-b.jpg` (Alphadrake'in yedek çizimi, bağlanmadı).
- **Araç:** `node scripts/boss-gorsel.mjs --kaynak <assets-ham/boss> --grup <gorseller|kadim|mucevher|ana>`; bağlama `scripts/katalog-f-bosslar.mjs` / `katalog-f2-kadim.mjs`.
- **Gemini için gereken prompt:** yeniden üretim için depoda yazılı prompt yok, yalnız düzeltme notları var. Yazmam için ilgili mevcut görselin referans olarak yüklenmesi ve "aynı yaratık, yalnız şu değişiklik, zemin `#FF00FF`" kalıbı yeterli.

## 10. Yumurta görselleri (nadir: Anka savaşı ve ganimet)

- **Eşya ikonları tamam:** `esya/mucevher-ejderha-yumurtasi.webp` (Gem Dragon Egg) ve `esya/kor-yumurtasi.webp` (Ember Egg), `yumurtalar.jpg` sayfasından.
- **Eksik:** `ember-egg` **canavar** jetonu (savaşta Anka'nın bıraktığı yumurta). GECE-KATALOG-KALAN 0'da CSV satırı bilerek kaldırıldı (üretici `rebirth.egg`'i atlıyor). Bu yüzden CSV'de görünmüyor, envanterde "canavar yedek 1" olarak sayılıyor.
- **Hazır görsel:** `public/esya/kor-yumurtasi.webp` jeton olarak da kullanılabilir (veri işi: `canavarlar-kadim.json` `avatar` ya da `boss-gorsel.json` `kadim`; karar senin). Ayrı jeton istersen Gemini'de tek çizim + `boss-gorsel.mjs --grup kadim`.

---

## Kendi bilgisayarında hazır ham dosya denetimi (PowerShell)

Bulutta `assets-ham/` olmadığı için bunlar burada çalıştırılamadı:

```powershell
Get-ChildItem assets-ham\sprite\nesne-*, assets-ham\sprite\yuzey-warning*
```

```powershell
Get-ChildItem assets-ham\boss | Where-Object { $_.Name -match 'egg|yumurta|alpha-adult-b' }
```

```powershell
npm run zarlar -- --kuru
```

```powershell
Get-ChildItem assets-ham\ses\acilis*, assets-ham\ses\son-*
```

```powershell
Get-ChildItem assets-ham\efekt | Sort-Object LastWriteTime -Descending | Select-Object -First 15
```

## Önerilen Gemini sırası (bir sonraki görevler)

1. Harita nesneleri: önce sık 10, sonra kalan 22 (prompt yazılacak).
2. Zehir ışını + DBF boncuğu + en sık 10 büyünün özel efekti (2 efekt sayfası).
3. 5 alan dokusu + çığ uyarı yüzeyi (1 sayfa + 1 yama).
4. 30 ejderha yaş çizimi (önce üretici kararı: elle mi, `boss-gorsel.mjs` grubu mu).
5. Ses: `acilis`, `son-zafer`, `son-yenilgi` (Suno).
6. `guardian-dragon-sigil` ikonu (hazır prompt kalıbı, 1 hücre).
7. 9 Alignment zar seti; 28 yeni tema için önce kimlik kararı.
8. Büyü kart ikonları: önce "gerekli mi" kararı, sonra araç (kod) + 7 sayfa.
9. `ember-egg` jetonu (hazır ikon bağlanabilir); isteğe bağlı 4 boss yeniden üretimi.
