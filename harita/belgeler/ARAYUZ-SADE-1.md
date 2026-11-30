# ARAYUZ-SADE-1: arayüz sadeleştirme denetimi ve öneri planı

Durum: **kapandı (2026-11-30).** İlk paket ARAYUZ-SADE-2 ile uygulandı (2026-11-29; §12); son maddeler SADE-9, SADE-KAPANIS ve AD-HAVUZU ile, R1 ertelendi. Kural sürümü, kayıt sürümü, kimlikler ve mekanik değişmez; hiçbir seçenek kaldırılmaz (SD3 ilkesi: katla, ertele, varsayılan yap).

Hedef cümle: **"İlk karakterimi 2 dakikada kurabilmeliyim."**

## 0. Yöntem

- Dal: `birlesik` (bc086eef). `npm run build` (ana parça **469,21 kB / 500 kB**) + `vite preview`, Chromium (`/opt/pw-browsers/chromium`), Playwright betiğiyle gerçek tıklama. Masaüstü 1280×800, telefon 390×844.
- Sayım: kartın (`.wiz-card`, `main`) içinde **görünür** düğme + giriş + seçim kutusu ("denetim"); kapalı katların (`<details>`) içi sayılmaz. Kelime = görünür metin.
- Serüven kampı ve telefon dikey savaş, kayıt tohumlamak gerektiği için dev sunucuyla alındı (aynı arayüz kodu; savaş için `scripts/dikey-ekran.mjs`).
- Ortam notu: bulutta `icerik/` yok (mobil/APK ile aynı durum: yalnız 12 bizim alt sınıf). Bu, 3+ seviyedeki ölçümü etkiliyor (bkz. 1.3).
- Ekran görüntüleri `docs/arayuz-sade/` (WebP). Tam sayfa görüntüler kaydırılmış sayfanın tamamıdır.

## 1. Karakter sihirbazı (yeni karakter)

### 1.1 Ölçüm

Yeni karakter Human Fighter 1 olarak, bütün önerilerle hazır açılır. Adımlar: **8** (büyüsüz) / **9** (büyücü).

| Adım | Fighter 1: denetim / kelime / boy (px) | Wizard 1: denetim | Cleric 5 (Elf): denetim | Görüntü |
|---|---|---|---|---|
| 1 Karakter | 36 / 244 / 1219 (telefonda 1618) | 36 | 40 | [masaüstü](../../docs/arayuz-sade/sihirbaz-01.webp), [telefon](../../docs/arayuz-sade/mobil-fighter-01.webp), [Cleric 5](../../docs/arayuz-sade/cleric5-01.webp), [EN](../../docs/arayuz-sade/en-sihirbaz-01.webp) |
| 2 Puanlar | 2 / 74 / 296 | 2 | 2 | [görüntü](../../docs/arayuz-sade/sihirbaz-02.webp) |
| 3 Beceriler | 6 / 46 / 544 | 6 | 6 | [görüntü](../../docs/arayuz-sade/sihirbaz-03.webp) |
| 4 İlerleme | 10 / 78 / 663 | 9 | 16 | [Fighter](../../docs/arayuz-sade/sihirbaz-04.webp), [Cleric 5](../../docs/arayuz-sade/cleric5-04.webp) |
| 5 Donanım | 21 / 163 / 1079 (10 kat; telefonda 1419) | 9 | 18 | [Fighter](../../docs/arayuz-sade/sihirbaz-05.webp), [Cleric 5](../../docs/arayuz-sade/cleric5-05.webp) |
| 6 Büyüler | — | 18 / 86 / 672 | 30 / 134 / 1018 | [Wizard](../../docs/arayuz-sade/wizard-1-06.webp), [Cleric 5](../../docs/arayuz-sade/cleric5-06.webp) |
| Hikâye | 9 (7 metin kutusu) / 46 / 1140 | 9 | 9 | [görüntü](../../docs/arayuz-sade/sihirbaz-06.webp) |
| Özet | 4 / 97 / 430 | 4 | 5 | [görüntü](../../docs/arayuz-sade/sihirbaz-07.webp) |
| Alignment | 16 / 149 / 1154 (telefonda 1792) | 16 | 16 | [TR](../../docs/arayuz-sade/sihirbaz-08.webp), [EN](../../docs/arayuz-sade/en-sihirbaz-alignment.webp), [telefon](../../docs/arayuz-sade/mobil-fighter-08.webp) |

**Tık sayısı (ana menüden kayda, önerilere dokunmadan):**

| Akış | Tık | Kaydet öncesi zorunlu karar |
|---|---|---|
| Human Fighter 1 (hiçbir şey seçmeden) | **10** (Karakterlerim, Yeni karakter, 7 × Devam, Kaydet) | **0** |
| Human Wizard 1 (yalnız sınıf seçimi) | **12** (+ sınıf, + Büyüler adımı) | 0 |
| Ad yaz + tür + sınıf seç (tipik ilk oyuncu) | **13–14** + yazma | 0 |
| Elf Cleric 5 (tür, sınıf, seviye) | 13 + alt sınıf seçimi | **1** (alt sınıf; `icerik/` yokken öneri boş, bkz. 1.3) |

Kaydetmek için oyuncu **7–8 kez "Devam"a basıp** zaten dolu ekranları geçmek zorunda; her ekran 2–36 denetim ve 46–264 kelime gösteriyor. 2 dakika hedefi bugün "hiç okumadan geçersen" tutuyor, ama yeni oyuncu ilk ekranda 36 denetim ve 1219–1618 px'lik bir sayfa görüyor.

### 1.2 Sorunlar

**Tekrar ve fazla başlık**
- Adım adı üç kez: adım çubuğu, kartın turuncu başlığı ("Karakter", "Puanlar"…), çoğu adımda bir de iç başlık ("Karakter" → "Kimlik"; "Hikâye" → "Hikâye").
- Özet adımında sağdaki "Özet" paneli ve karttaki özet aynı bilgiyi iki kez veriyor.
- İlerleme: "Geçmişinden gelen başlangıç yeteneği" iki kez (etiket + kilitli satır).
- Alignment adımında aynı seçim iki kez: 3×3 ızgara çizimi **ve** altında 9 düğmelik ızgara; üstüne katkı tablosu.

**Sıra**
- "Özet" adımı "Karakter hazır." diyor ama Kaydet orada değil; bir adım daha (Alignment) var ve Kaydet orada.
- Zar seçimi ("Zarın", 3 + 1 düğme) Alignment adımının içinde, yani konu dışı bir adımda.
- Hikâye (7 boş metin kutusu, hepsi isteğe bağlı) zorunlu adımlar arasında tam bir ekran kaplıyor.

**İlk karakterde gerekmeyen ama açıkta duranlar**
- Adım 1'de **"Sınıflar / Sınıf ekle"** (çoklu sınıf) seçim kutusu 1. seviyede bile açık.
- Seviye seçici 1–20'yi düz liste olarak gösteriyor (6+ "deneysel" uyarısı ancak seçilince geliyor).
- "Soy büyülerinin yeteneği: **Otomatik (eski kural)**" seçim kutusu (Elf, Tiefling…): teknik etiket, açıkta.
- Donanım: "Taşınan 69 / 255 lb" çubuğu en üstte; 1. seviyede "Yuvalar 0/2 taş"; "Eşya ekle (768)"; zırh için 5 kategori düğmesi + 4 kart açıkta.
- İlerleme: ASI yuvasında "Yetenek artışı (ASI) / Feat" radyosu ve 6 yetenek düğmesi açık (öneri zaten seçili).

**Öneri boşlukları (varsayılan zayıf)**
- **Human kültürü önerilmiyor** (`lineageOptional`): adım 1'de sarı uyarı "Alt soy seçilmedi", sağ panel aynı anda "Eksik yok" diyor (çelişki); kayıttan sonra Karakterlerim'de bir kerelik bildirim "Alt soy seç" başlığın üstüne biniyor ([görüntü](../../docs/arayuz-sade/karakterlerim-yarali.webp) ilk çekim).
- **Fighting Style önerilmiyor ve eksik de sayılmıyor** (`withRecommendedAsi` yalnız `asi` yuvasına bakıyor): Fighter "Seçilmedi" ile sessizce kaydediliyor. Human **Versatile** köken feat'i de aynı ("Seçilmedi", eksik yok).
- **Geçmiş her sınıfta Asker (Soldier)**: Wizard ve Cleric de Savage Attacker, Atletizm ve Gözdağı alıyor (`newCharacter` sabit `soldier`).
- **Önerilen Fighter donanımı kendi uyarısını üretiyor**: Chain Mail + kalkan + Longsword + Light crossbow → "Kalkan takılıyken iki elli silahla saldırılamaz: Light crossbow".
- EN arayüzde önerilen ad Türkçe ("Rüzgâr").

### 1.3 3+ seviye ve `icerik/` yokken
Bulut/mobil derlemede `icerik/` yok: `withClassChoices` alt sınıf önerisini `defaultSubclass` (dış paket kimliği) ya da `!x.ev` olan ilk paket alt sınıfından seçiyor; 12 bizim alt sınıf `ev: true` olduğu için öneri **boş** kalıyor. Sonuç: telefonda 3+ seviyede yeni oyuncu tek zorunlu kararla ("Alt sınıf: Seçilmedi (zorunlu)") karşılaşıyor ve Kaydet "1 eksik" diyor ([görüntü](../../docs/arayuz-sade/cleric5-01.webp)). Masaüstünde `icerik/` varken bu yok. Karar sorusu: `icerik/` yokken öneri sınıfın imza alt sınıfına (ev kuralı, AS2'den beri hep seçilebilir) düşsün mü? (Yalnız öneri; kural değişmez.)

## 2. Karakterlerim ve karakter kartı

Görüntüler: [boş liste](../../docs/arayuz-sade/00-karakterlerim-bos.webp), [yaralı + 2 sakatlık, masaüstü](../../docs/arayuz-sade/karakterlerim-yarali.webp), [telefon](../../docs/arayuz-sade/mobil-karakterlerim-yarali.webp), [karakter kâğıdı](../../docs/arayuz-sade/karakter-kagidi.webp).

Ölçüm: tek karakterli liste **12 denetim**; yaralı ve sakatlıklı tek kart masaüstünde ≈ **760 px**, telefonda ≈ **1000 px** boy.

- Kart üç sütun: jeton | bilgi | 4 eylem düğmesi (Düzenle, Notları düzenle, Karakter kâğıdı, Sil). Bilgi sütunu masaüstünde ≈ 150 px, telefonda ≈ 140 px kalıyor; sakatlık metni neredeyse kelime kelime satır kırıyor.
- Sakatlık satırında tekrar: "Körlük: Körlük (Blinded)", "İyileşir: tapınak **Tapınakta**".
- Dinlenme paneli (HP zarı −/+, Kısa dinlenme, Uzun dinlenme) her yaralı kartta açık.
- Kaynak simgesi (♪ 1/1) adsız; "✦ Heroic Inspiration" ayrıca yazıyla da var.
- "JSON içe aktar" "Yeni karakter" ile aynı ağırlıkta; "Sil" diğer düğmelerle yan yana (yanlışlıkla dokunma riski).
- Karakter kâğıdında beceri adları İngilizce (Acrobatics), sihirbazda Türkçe (Akrobasi). (SD4 beceri adları için karar vermemiş görünüyor; karar sorusu.)

## 3. Serüven kampı ("Kampta şifa")

Görüntü: [Buzul sayfası, sakatlıklı Bor + Lesser Restoration bilen Mira](../../docs/arayuz-sade/seruven-1.webp).

- "Kampta şifa" haritanın altında, çerçevesiz düz metin; üye başına "Sakatlıklar" alt başlığı bölüm başlığını tekrarlıyor.
- Aynı tekrarlar (2. bölümdeki): "Körlük: Körlük (Blinded)", "İyileşir: tapınak Tapınakta".
- Alt şeritte her üyede aynı etiketli "Seçimler" düğmesi (5 kez); bekleyen seçim yoksa da açık. Kamp işleri (dinlenme, şifa, seçimler, biçim değişimi) dağınık.

## 4. Oda kur ve Game Master kurulumu

Görüntüler: [Oda kur](../../docs/arayuz-sade/oda-kur-1.webp), [lobi tam sayfa](../../docs/arayuz-sade/oda-lobi-1.webp), [savaş kurulumu](../../docs/arayuz-sade/savas-kurulum-1.webp).

Ölçüm: Oda kur 4 denetim; **lobi tek sayfada 196 denetim, 1463 kelime, 15 kat, ≈ 3300 px**. Ana menüden savaşa: Oda kur → Oda kur → (kaydır) parti işareti → Savaşı kur → Savaşı başlat = **5 tık + ≈ 2500 px kaydırma**.

- Sıra tersine: üstte oda ayarları (zar modu, HP görünürlüğü, iki YZ zorluğu) ve **açık gelen** "Oda kuralları" katı (8 anahtar; yeni odada `open={v !== undefined}` yüzünden açık), sonra Çevrimiçi oda, Serüven, **en altta** Parti → Harita → Düşmanlar → Savaşı kur.
- Parti boş başlıyor ("Parti (0/6)"), tek karakter olsa da işaretlemek gerekiyor; hata "En az bir oyuncu karakteri seçilmeli" sayfanın dibinde.
- "Çevrimiçi oda" metni oyuncuya `npm run oda-sunucu` diyor (geliştirici bilgisi).
- "Yolculuk (deneme)" oda kurallarında, oyuncu ayarlarıyla yan yana.
- Harita önizleme görseli ≈ 640 px geniş; düşman listesi 69 satır × (− 0 +).

## 5. Ayarlar

Görüntüler: [varsayılan](../../docs/arayuz-sade/ayarlar-1.webp), [Gelişmiş açık](../../docs/arayuz-sade/ayarlar-hepsi-acik.webp).

Ölçüm: üst düzey **12 satır, 30 denetim** (Dil; Ses 4 kaydırıcı + 4 "Kapat"; 9 Açık/Kapalı anahtar; Keşif Defteri). Gelişmiş açılınca **39 denetim**: "Tüm zarlar açık (Game Master / test)", Dış içerik, Keşif Defteri yedeği, Geliştirici (Görsel galerisi, Serüven ana menüde).

- Bölüm başlığı yok; 9 anahtar art arda.
- "Efekt animasyonu" ile "Harita efektleri" adça çok yakın; "Harita efektleri"nin açıklaması yok.
- "Ayrıntı (Kısa/Tam)" yetim satır: aslında "Hamle önizlemesi"nin alt ayarı.
- Varsayılan gizli Serüven'e ait "Şehir görünümü", "Harita rengi" ve Dungeondex'e ait "Kapak animasyonu" üst düzeyde.
- "Tüm zarlar açık (Game Master / test)" Geliştirici'de değil, Gelişmiş'in başında.
- Zar animasyonu (Normal/Hızlı/Kapalı) ve tepki ayarları yalnız savaşın ≡ menüsünde; Ayarlar'da yok.

## 6. Savaş ekranı

Görüntüler: [masaüstü](../../docs/arayuz-sade/savas-1.webp), [Özel](../../docs/arayuz-sade/savas-menu-ozel.webp), [Hareket](../../docs/arayuz-sade/savas-menu-hareket.webp), [≡ menü](../../docs/arayuz-sade/savas-menu-hamburger.webp), [telefon dikey: sıra, çekmece, Fireball nişanı](../../docs/arayuz-sade/savas-telefon-dikey.webp).

Ölçüm: masaüstü sıra ekranı 16 denetim; radyal menü 6 düğme (iyi); Özel 4 + Vazgeç, Hareket 4 + Geri; ≡ menü **29 denetim** (4 kaydırıcı + 4 "Kapat" + 11 öğe + tema).

- **Bağlam satırı** (Tırman 5 ft (Çeviklik DC 10, ×2), Yerinde zıpla (dikey erişim +2 ft), Longsword bırak, kaz/dal, Levitate…) koşul tutunca hep açık; telefonda çekmecede ana ızgaranın altına 3+ uzun düğme ekliyor. İlk oyuncu için bunlar her turda gerekmiyor.
- Hareket altıgenlerinin hepsinde **saklanma gözü** (oyuncu tarafı boşta iken kendiliğinden, `MapBattle.tsx` `showZones || (mode === 'idle' && side === 'party')`): telefonda haritanın yarısı göz simgesi.
- Altıgen bilgisinde ham zemin harfi (`"n"`, `"."`) ve büyük harf "TUZAK".
- ≡ menüsünde Ses en üstte ve 4 kaydırıcı açık; Game Master araçları (yüzey/nesne yerleştir, gizli alanlar) oyuncu öğeleriyle karışık; tema düğmesi "◐ otomatik" etiketsiz; menü 800 px yükseklikte taşıyor.

## 7. EN

- EN etiketleri ≈ %10–15 daha uzun (adım 1: 244 → 275 kelime); 1280 px'de adım çubuğu sığıyor, telefonda zaten ilerleme çubuğu var. Önerilen her yeni metin `strings.ts` + `strings.en.ts` çiftiyle; kısaltma önerileri EN'de de kısa seçildi (aşağıda TR / EN birlikte).
- Önerilen adlar EN'de de Türkçe (veri `data/onerilen-baslangic.json`/ad listesi): EN için ayrı ad havuzu ya da nötr adlar (C).

## 8. Değerlendirme: adım sayısı, "Hızlı kur", "Gelişmiş"

**8 adım çok mu?** Evet, içerik bakımından değil, **sıra ve geçiş** bakımından. 8–9 adımın 3'ü (Hikâye, Özet, Alignment) ilk karakter için karar istemiyor; Alignment ve zar zaten önerili/otomatik. Öneri: bu üçünü tek bir son adımda ("Özet ve kaydet" / "Review & save") birleştirmek; Hikâye ve Alignment orada kat (Fold) olur, zar seçimi de oraya döner. Büyüsüz 8 → **6**, büyücü 9 → **7** adım. Hiçbir seçenek kalkmaz.

**Alignment tek tıkla geçilebilir mi?** Bugün de öneri seçili geliyor ("Seçim: otomatik"), ama ayrı adım ve 16 denetim. Son adımda tek satır: "Alignment: Lawful Neutral (önerilen) · Değiştir" (EN: "Alignment: Lawful Neutral (suggested) · Change"); "Değiştir" katı açar (ızgara + katkı tablosu aynen). Oda kuralı kapatınca satır görünmez (bugünkü `alignmentEnabled()` aynen).

**"Kaydet" her adımda:** eksik yoksa (`issues.length === 0`) gezinme çubuğunda "Kaydet" ikinci birincil düğme olarak her adımda görünsün (SD3'teki "eksikse nedenini söyle" davranışı aynen). Bu tek değişiklik Fighter 1 akışını **10 → 3 tık**a indirir (Karakterlerim, Yeni karakter, Kaydet).

**"Hızlı kur":** önerilir. "Yeni karakter" önce tek ekran açar: Ad, Cinsiyet, Tür (10 kart), Sınıf (12 kart), canlı jeton ve 3 satır özet (Can, AC, ana saldırı). Altta **Kaydet** ve **Ayrıntılı düzenle** (EN: Save / Customize). Gerisi `withSuggestions` / `reSuggestAfterClassSwitch` ile bugünkü önerilerden; "Ayrıntılı düzenle" aynı karakterle bugünkü sihirbazı açar. Tıklar: 3–5 (+ ad yazma). Seviye hızlı kurda 1 (seviye ve çoklu sınıf ayrıntılı düzenlemede). Ön koşul: 1.2'deki öneri boşlukları kapanmalı (kültür, Fighting Style, Versatile, geçmiş, çelişmeyen donanım, `icerik/` yokken alt sınıf), yoksa hızlı kur eksik karakter üretir.

**"Gelişmiş" altına alınacaklar (kat, kaldırma yok):** çoklu sınıf ("Sınıflar / Sınıf ekle"), soy büyü yeteneği seçimi, ASI yuvasında "Feat" seçeneği ve "+1/+1 dağıt" (bugün kısmen katlı), Donanım'da Yuvalar (taş) ve "Eşya ekle", seviye 6–20 (seçicide "İleri seviye (deneysel)" grubu). Alt sınıf 3+ seviyede zorunlu olduğu için katlanmaz, ama öneri doluysa tek satır "Alt sınıf: X (önerilen) · Değiştir" olur.

## 9. Öneri tablosu

Grup: **A** = ilk karakter için zorunlu olmayanı katla/gizle, **B** = varsayılanı güçlendir, **C** = etiket/metin sadeleştirme. Risk sütunu: hiçbirinde kural sürümü, kayıt sürümü, kimlik ya da mekanik değişmez; "test" = mevcut testin beklenen değeri güncellenir (gerekçe commit'te).

| # | Ekran | Sorun | Öneri | Grup | Dokunacağı dosyalar (tahmini) | Risk | Boyut |
|---|---|---|---|---|---|---|---|
| S1 | Sihirbaz | Kaydet yalnız son adımda; 7–8 "Devam" | Eksik yoksa her adımda "Kaydet / Save" | B | `src/screens/Builder.tsx`, `src/i18n/strings.ts`, `strings.en.ts` | Yok (yalnız arayüz) | Küçük |
| S2 | Sihirbaz | Hikâye, Özet, Alignment üç ayrı adım; zar Alignment'ta | Tek son adım "Özet ve kaydet"; Alignment tek satır + kat; Hikâye kat; zar seçimi burada | A | `Builder.tsx` (`wizardSteps`, `AlignmentStep`), `builder/Story.tsx`, strings ×2, `styles.css` | Test: `wizard.test.tsx` adım sayısı, `rules/alignment.test.ts` "son adım alignment", `sd12-alignment.test.tsx`. `BuilderStep` türü aynen kalabilir (eski `step: 'alignment'` son adıma yönlenir) | Orta |
| S3 | Sihirbaz | Hızlı yol yok | "Hızlı kur" tek ekran (Ad, Cinsiyet, Tür, Sınıf, jeton, 3 satır özet) + "Ayrıntılı düzenle" | B | `Builder.tsx` (`quick` kipi ya da `builder/Quick.tsx`), `src/App.tsx` (Yeni karakter → `builder` ekranı), strings ×2, `styles.css` | Yok; Builder zaten tembel parça (ana parça etkilenmez) | Orta |
| S4 | Sihirbaz | Human kültürü önerilmiyor; uyarı + "Eksik yok" çelişkisi + kayıt sonrası bildirim | Önerilen kültür (veride, ör. `onerilen-baslangic.json` `kultur`); uyarı nötr nota döner | B, C | `builderDefaults.ts`, `data/onerilen-baslangic.json`, `Builder.tsx` | Yok (kültür isteğe bağlı kalır; yalnız ön seçim) | Küçük |
| S5 | Sihirbaz | Fighting Style ve Human Versatile köken feat'i önerilmiyor, eksik sayılmıyor | `withRecommendedAsi` stil yuvasını ve tür feat'ini de doldursun (sınıf başına veri) | B | `builderDefaults.ts`, `data/onerilen-baslangic.json` | Yok; eksik sayılmama durumu aynen (ayrı karar) | Küçük |
| S6 | Sihirbaz | Geçmiş her sınıfta Asker | Sınıfa göre önerilen geçmiş (Cleric → Acolyte, Wizard → Sage, Rogue → Criminal, diğerleri Soldier) | B | `builderDefaults.ts` (`withSuggestions`), `data/onerilen-baslangic.json` | Yok (`newCharacter` aynen; öneri yalnız `suggest` kipinde) | Küçük |
| S7 | Sihirbaz | Fighter kiti kendi uyarısını üretiyor | Light crossbow yerine fırlatılabilir tek el silah (ör. Javelin) ya da kalkansız menzilli; test kitin uyarısız olduğunu denetlesin | B | `data/onerilen-baslangic.json`, `src/screens/sd3.test.tsx` | Yok | Küçük |
| S8 | Sihirbaz | `icerik/` yokken 3+ seviyede alt sınıf önerisi boş | Öneri zincirine son yedek: sınıfın imza alt sınıfı (karar sorusu) | B | `builderDefaults.ts` (`withClassChoices`, `recommendedSubclassId`) | Yok; kullanıcı kararı gerekir (ev kuralı alt sınıfı önermek) | Küçük |
| S9 | Sihirbaz adım 1 | Çoklu sınıf seçicisi 1. seviyede açık | "Çoklu sınıf (Gelişmiş)" katı | A | `Builder.tsx` (`ClassStep`), `builder/Multiclass.tsx` | Yok | Küçük |
| S10 | Sihirbaz adım 1 | Seviye 1–20 düz liste | `<optgroup>` "Başlangıç 1–5" / "İleri seviye (deneysel) 6–20" (EN: "Starting levels" / "Advanced (experimental)") | A, C | `Builder.tsx`, strings ×2 | Yok | Küçük |
| S11 | Sihirbaz | Adım adı 3 kez; iç başlıklar | Kart başlığı tek; "Kimlik", ikinci "Hikâye", ikinci "Geçmişinden gelen başlangıç yeteneği" kalkar; Özet adımında sağ panel yalnız jeton | C | `Builder.tsx`, `builder/Story.tsx`, `styles.css` | Yok | Küçük |
| S12 | Sihirbaz | "Soy büyülerinin yeteneği: Otomatik (eski kural)" | Kat + etiket "Büyü yeteneği: en yüksek (otomatik)" / "Spellcasting ability: highest (auto)" | A, C | `Builder.tsx`, strings ×2 | Yok | Küçük |
| S13 | Sihirbaz Donanım | Taşıma çubuğu, Yuvalar, Eşya ekle (768), zırh kategorileri açık | Taşıma çubuğu yalnız sınıra %75'ten yakınken; Yuvalar 1. seviyede ve taş yokken katlı; zırhta yalnız seçili kart + "Zırhı değiştir" katı | A | `builder/Equipment.tsx`, `builder/Sockets.tsx` | Yok | Orta |
| S14 | Sihirbaz Hikâye | 7 metin kutusu | İlk 2 (Geçmiş hikâyesi, Görünüm) açık, 5'i "Daha fazla" katında | A | `builder/Story.tsx` | Yok | Küçük |
| S15 | Sihirbaz Alignment | Izgara çizimi + 9 düğme aynı seçim | Çizim tıklanabilir ızgara olur, 9 düğme kalkar ya da tersine (biri); katkı tablosu "Nasıl hesaplandı?" katı | C, A | `Builder.tsx` (`AlignmentStep`/`AlignmentPicker`), `src/ui/AlignmentGrid.tsx`, `src/ui/alignment.css` | Yok (seçim aynı kayda yazılır) | Küçük |
| K1 | Karakterlerim | Kart 3 sütun, bilgi sütunu ≈ 150 px | Eylemler kartın altında tek sıra: "Düzenle" + "⋯" menüsü (Notlar, Kâğıt, Sil); telefonda bilgi tam genişlik | A, C | `src/screens/Screens.tsx` (`CharacterCard`), `styles.css` | Yok; Screens ana parçada: menü küçük kalmalı (≤ 2 kB) | Orta |
| K2 | Karakterlerim | Sakatlık listesi uzun, tekrarlı | "Sakatlıklar (2)" tek satır çip + kat; "Körlük: Körlük" → "Körlük (orta)"; "tapınak Tapınakta" tekrarı gider | A, C | `src/ui/SakatlikList.tsx` (tembel), strings ×2 | Yok | Küçük |
| K3 | Karakterlerim | Dinlenme paneli hep açık | "Dinlen" düğmesi → kısa/uzun + HP zarı katı | A | `Screens.tsx` (`RestPanel`) | Yok | Küçük |
| K4 | Karakterlerim | "JSON içe aktar" birincil ağırlıkta, adsız kaynak simgesi | İçe aktar "⋯"/ikincil; `ResourceChip` `title` + `aria-label` | C | `Screens.tsx`, `src/ui/resourceIcon.ts` | Yok | Küçük |
| K5 | Karakter kâğıdı | Beceri adları EN, sihirbazda TR | Karar sorusu: kâğıtta arayüz dili mi (SD4 beceriyi kapsıyor mu?) | C | `src/screens/sheet/*` | Yok | Küçük |
| R1 | Serüven kampı | Şifa çerçevesiz, tekrarlar; "Seçimler" ×5 | "Kamp" paneli: Dinlen / Şifa / Seçimler sekmeleri; "Seçimler" yalnız bekleyen seçim varsa vurgulu, yoksa üye menüsünde | A, C | `src/screens/SeruvenScreen.tsx`, `SakatlikList.tsx`, strings ×2, `styles.css` | Yok | Orta |
| O1 | Oda lobisi | En sık yol en altta, 3300 px | Sıra: Parti → Harita → Düşmanlar → yapışkan alt çubuk "Savaşı kur" (sorun sayısıyla); "Oda ayarları", "Oda kuralları", "Çevrimiçi oda", "Serüven" altta katlı | A | `src/screens/GmScreen.tsx`, `src/screens/OdaScreens.tsx`, `src/ui/settings/RoomRules.tsx`, `styles.css` | Yok | Orta |
| O2 | Oda lobisi | Oda kuralları yeni odada açık | `RoomRules` katı varsayılan kapalı (değişiklik varsa başlıkta "N değişti") | A | `src/ui/settings/RoomRules.tsx` | Test: `od1*.test.tsx` açık kat beklentisi varsa | Küçük |
| O3 | Oda lobisi | Parti 0/6 başlıyor | Tek cihazda ilk açılışta (parti boş ve karakter ≤ 6) bütün karakterler işaretli gelir | B | `GmScreen.tsx` ya da `src/app/setup.ts` plan varsayılanı | Yok (kurulum varsayılanı; savaş durumu aynı) | Küçük |
| O4 | Oda lobisi | `npm run oda-sunucu`, "Yolculuk (deneme)" oyuncu yüzünde | Sunucu cümlesi ⓘ yardımına; Yolculuk anahtarı Ayarlar ▸ Geliştirici'ye | C | strings ×2, `RoomRules.tsx`, `SettingsScreen.tsx` | Yok (bayrak aynı anahtar) | Küçük |
| A1 | Ayarlar | Başlıksız 9 anahtar; yetim "Ayrıntı"; Serüven/Dungeondex ayarları üstte | Üç grup: Genel (Dil, Ses), Savaş (efektler, video, önizleme + girintili Ayrıntı, simgeler, zar animasyonu), "Diğer ekranlar" katı (Kapak, Şehir görünümü, Harita rengi); "Tüm zarlar açık" Geliştirici'ye | A, C | `src/screens/SettingsScreen.tsx`, `src/ui/settings/SegRow.tsx`, strings ×2 | Yok; Ayarlar tembel | Küçük |
| A2 | Ayarlar | "Efekt animasyonu" / "Harita efektleri" karışıyor | Adlar: "Büyü ve yüzey animasyonu" / "Hava ve ortam efektleri" (EN: "Spell & surface animation" / "Weather & ambient effects"); ikincisine açıklama | C | strings ×2 | Yok | Küçük |
| B1 | Savaş | Bağlam satırı (tırman, zıpla, bırak, kaz, dal…) hep açık | Hareket ▸ "Dikey ve diğer" alt menüsüne; yalnız süren durumda (tırmanırken, batıkken, nefes sayarken) açıkta | A | `src/MapBattle.tsx` (≈ 3640–3700), `src/ui/hud.ts` | Yok (aynı komutlar) | Orta |
| B2 | Savaş | Saklanma gözleri boşta kendiliğinden | Yalnız Gizlen seçilince ya da ≡ "Saklanma bölgelerini göster" açıkken | A | `MapBattle.tsx` (`zones` koşulu) | Test: gizlenme arayüz testleri varsa beklenti | Küçük |
| B3 | Savaş | Altıgen bilgisinde ham harf, "TUZAK" | Harf yalnız Game Master/geliştiricide; "Tuzak" normal yazım | C | `MapBattle.tsx` ya da altıgen bilgi bileşeni, strings ×2 | Yok | Küçük |
| B4 | Savaş ≡ | Ses açık, GM öğeleri karışık, tema etiketsiz | Gruplar: Görünüm, Ses (katlı), Game Master (katlı), Kayıt; tema "Tema: otomatik" | A, C | `MapBattle.tsx` (≡ menüsü), strings ×2 | Yok | Küçük |

## 10. Öncelik sırası

1. **S1** her adımda Kaydet (en büyük kazanç, en küçük iş).
2. **S4–S7** öneri boşlukları (hızlı kurun ön koşulu; sessiz eksik karakteri önler).
3. **S2** son üç adımı birleştir (8 → 6 / 9 → 7).
4. **S3** Hızlı kur.
5. **S9–S12, S14–S15** sihirbaz katları ve metin.
6. **O1–O3** oda lobisi sırası ve varsayılan parti.
7. **K1–K3** karakter kartı.
8. **A1–A2** Ayarlar grupları.
9. **B1–B4** savaş ekranı.
10. **R1** kamp paneli; **S13** donanım; **S8, K5** karar bekliyor.

## 11. İlk uygulama paketi (ARAYUZ-SADE-2 önerisi, 14 dosya)

Kapsam: **S1, S2, S3, S4, S5, S6, S7, S9, S11, S14.** Hedef: Fighter 1 akışı 10 → 3 tık, tipik ilk oyuncu (ad + tür + sınıf) 13–14 → 5 tık; adım 8/9 → 6/7; önerilerden sessiz eksik kalmaz.

| Dosya | Ne |
|---|---|
| `src/screens/Builder.tsx` | Her adımda Kaydet; son adım birleşimi (`wizardSteps`); Alignment tek satır + kat; çoklu sınıf katı; başlık tekrarları; hızlı kur kipi (ya da ayrı dosya, aşağıda) |
| `src/screens/builder/Quick.tsx` (yeni) | Hızlı kur ekranı (Builder'ın tembel parçasında) |
| `src/screens/builder/Story.tsx` | İlk 2 alan açık, 5'i "Daha fazla" |
| `src/screens/builder/Multiclass.tsx` | "Çoklu sınıf (Gelişmiş)" katına uyum |
| `src/screens/builderDefaults.ts` | Kültür, Fighting Style, Versatile, sınıfa göre geçmiş önerisi |
| `data/onerilen-baslangic.json` | `kultur`, `stil`, `gecmis` alanları; Fighter kiti |
| `src/App.tsx` | "Yeni karakter" → hızlı kur (`builder` ekranına `quick` bayrağı), "Ayrıntılı düzenle" yolu |
| `src/i18n/strings.ts` | Yeni metinler (TR) |
| `src/i18n/strings.en.ts` | Yeni metinler (EN) |
| `src/styles.css` | Son adım, hızlı kur yerleşimi |
| `src/screens/wizard.test.tsx` | Adım sayısı 7/8 → yeni değer (gerekçe: S2) |
| `src/rules/alignment.test.ts` | "Son adım alignment" → "Alignment son adımın katında" (gerekçe: S2) |
| `src/screens/sd3.test.tsx` | Öneriler: kültür, stil, geçmiş dolu; kit uyarısız |
| `src/screens/arayuzSade2.test.tsx` (yeni) | Hızlı kur: 3 tıkla kayıt, `characterIssues` boş; her adımda Kaydet |

Doğrulama (hafif mod): typecheck, bu testler + `sd11-reco`, `sd12-alignment`, `wizard`, build (ana parça ≤ 500 kB; Builder tembel kaldığı için ana parçaya yalnız `App.tsx`'teki küçük fark girer), `check:harita`, `check:ses`; tek ekran görüntüsü (hızlı kur).

Açık karar soruları (uygulamadan önce kullanıcıya):
1. S8: `icerik/` yokken alt sınıf önerisi imza alt sınıfına düşsün mü?
2. S2: "Hikâye" ayrı adım olarak kalsın mı, son adımda kat mı?
3. S6: sınıfa göre geçmiş eşlemesi (önerilen tablo yukarıda) uygun mu?
4. K5: karakter kâğıdında beceri adları arayüz dilinde mi?
5. S3: "Yeni karakter" doğrudan hızlı kuru mu açsın, yoksa iki düğme mi ("Hızlı kur" + "Ayrıntılı")?

## 12. Uygulama durumu (ARAYUZ-SADE-2, 2026-11-29)

Kararlar: 1 evet (imza yedeği), 2 son adımda katlar, 3 sınıfa göre geçmiş (yalnız normal mod, `modlar.normal.gecmis`), 4 kâğıtta arayüz
dili (karakter kâğıdı sonraki pakette), 5 Hızlı kur doğrudan. Ayrıntı `DECISIONS.md` ARAYUZ-SADE-2.

| Öneri | Durum |
|---|---|
| S1 her adımda Kaydet | yapıldı |
| S2 son üç adım tek adım (Hikâye, Alignment katları; zar son adımda) | yapıldı: büyüsüz 6, büyücü 7 adım |
| S3 Hızlı kur | yapıldı: ana menüden kayda 3 tık (değiştirmeden), tür + sınıf ile 5 tık; 27 denetim, 601 px ([görüntü](../../docs/arayuz-sade/sade2-hizli-kur.webp)) |
| S4 Human kültürü + not/uyarı çelişkisi | yapıldı |
| S5 Fighting Style, Versatile | yapıldı |
| S6 geçmiş önerisi (+ Magic Initiate seçimleri) | yapıldı |
| S7 Fighter kiti | yapıldı (Javelin) |
| S8 imza alt sınıf yedeği | yapıldı (Karadul önerilmez; erkek Druid, kadın Fighter'da boş kalır) |
| S9 çoklu sınıf katı | yapıldı |
| S11 başlık tekrarları | yapıldı: SADE-2'de köken feat'i satırı, Hikâye iç başlığı, son adımda yan panel; SADE-8'de İlerleme'nin ikinci başlığı; "Kimlik" alt başlığı bilerek kaldı (Tür/Sınıf ile paralel) |
| S14 Hikâye alanları | yapıldı (yalnız sihirbazda; Notları düzenle aynen) |
| S10 seviye grupları | yapıldı (ARAYUZ-SADE-8): "Seviye 1–5" / "Seviye 6–20"; "(deneysel)" eki veriden (onaylandı 2026-11-30) ([görüntü](../../docs/arayuz-sade/sade8-sihirbaz-ilk-adim.webp)) |
| S12 soy büyüsü yeteneği | yapıldı (ARAYUZ-SADE-8): katlı, "Büyü yeteneği: En yüksek (otomatik)" |
| S15 Alignment | yapıldı (ARAYUZ-SADE-8): ızgara tıklanabilir, 9 düğme kalktı |
| S13 donanım | yapıldı (ARAYUZ-SADE-9): taşıma çubuğu yalnız %75'ten yakınken, zırhta seçili kart + "Zırhı değiştir" katı, Yuvalar 1. seviyede ve taşsızken katlı (SADE-KAPANIS: yuvaya konacak eşya yoksa her seviyede katlı); denetim 25 → 18, boy 1043 → 935 px ([görüntü](../../docs/arayuz-sade/sade9-donanim.webp)) |
| O1 lobi sırası + yapışkan Savaşı kur | yapıldı (ARAYUZ-SADE-3): Oda kur → savaş 5 → 4 tık; 3300 → 2010 px (masaüstü), 4288 → 2069 px (telefon); görünür denetim 197 → 24 ([görüntü](../../docs/arayuz-sade/sade3-oda-lobisi.webp)) |
| O2 oda kuralları katlı | yapıldı (ARAYUZ-SADE-3) |
| O3 yeni odada parti | yapıldı, onaylandı 2026-11-30 (yalnız yeni oda, en çok 6) |
| O4 geliştirici metni | yapıldı: çevrimiçi açıklaması katlı (SADE-3); Yolculuk anahtarı Ayarlar ▸ Geliştirici'de, oda kurallarında ve oda örtüsünde yok (SADE-6, onaylandı 2026-11-30) |
| K1 kart yerleşimi + "Diğer" katı | yapıldı (ARAYUZ-SADE-4): kart 850 → 258 px (masaüstü), 994 → 306 px (telefon); bilgi sütunu 147 → 586 / 128 → 256 px ([masaüstü](../../docs/arayuz-sade/sade4-kart-masaustu-once-sonra.webp), [telefon](../../docs/arayuz-sade/sade4-kart-telefon-once-sonra.webp)); Karakter kâğıdı açıkta kaldı (onaylandı 2026-11-30) |
| K2 sakatlık listesi | yapıldı (kartta katlı, tekrarsız; kamp görünümü aynen) |
| K3 dinlenme katı | yapıldı; durum satırına sakatlık sayısı ve bitkinlik eklendi |
| K4 JSON içe aktar, adsız kaynak simgesi | yapıldı (ARAYUZ-SADE-8): içe aktarma "Diğer" katında; simge adı TR/EN kalıbıyla |
| K5 kâğıtta beceri adları | yapıldı (arayüz dilinde, alfabetik) |
| B1 bağlam satırı | yapıldı (ARAYUZ-SADE-5; açıkta düğme 16 → 13 masaüstü, 21 → 18 telefon; [masaüstü](../../docs/arayuz-sade/sade5-savas-masaustu-once-sonra.webp), [telefon](../../docs/arayuz-sade/sade5-savas-telefon-once-sonra.webp)): başlatıcılar Hareket (`vert-`) ve Eşya (`held-`) alt menülerinde; satırda yalnız süren durum. onaylandı 2026-11-30: bırak/kitap/yerden al Eşya'da (planda Hareket ▸ Dikey ve diğer); Çeviklik tırmanışında menü seçimi onay sayılır |
| B2 saklanma gözleri | yapıldı: boşta 29–37 → 0; ≡ anahtarı, tehlike katmanı, Gizlen ipucu ya da Özel ▸ Diğer açıkken |
| B3 ham harf, "TUZAK" | yapıldı: harf yalnız geliştirme sunucusunda (onaylandı 2026-11-30: tek cihazda herkes Game Master), "Tuzak" |
| B4 ≡ menüsü | yapıldı (22 → 13 denetim, 927 → 681 px): Savaş, Görünüm, Ses (katlı), Game Master araçları (katlı), Kayıt; "◐ Tema: otomatik" |
| A1 Ayarlar grupları | yapıldı (ARAYUZ-SADE-6): 6 grup (Genel, Animasyon açık; Savaş ekranı, Diğer ekranlar, Gelişmiş, Geliştirici katlı); açıkta denetim 31 → 25; Tema ve Zar animasyonu Ayarlar'da; "Tüm zarlar açık" Geliştirici'de ([masaüstü](../../docs/arayuz-sade/sade6-ayarlar-masaustu-once-sonra.webp), [telefon](../../docs/arayuz-sade/sade6-ayarlar-telefon-once-sonra.webp)) |
| A2 efekt adları | yapıldı: "Büyü ve yüzey animasyonu" / "Hava ve ortam efektleri" + açıklama |
| Tepki ayarları Ayarlar'da | yapıldı (ARAYUZ-SADE-7): Savaş ekranı katında Oyuncu/Düşman tepkileri; savaş ≡ ile aynı kayıt ([görüntü](../../docs/arayuz-sade/sade7-ayarlar-savas-ekrani.webp)) |
| R1 | ertelendi: Serüven ayrı proje, menüde gizli (kullanıcı kararı 2026-11-30) |
| EN ad havuzu (§7) | yapıldı (AD-HAVUZU): ad önerisi sınıf × cinsiyet × dil havuzundan (mitoloji, destan, tarih), TR arayüzde TR, EN arayüzde EN havuzu; partide aynı ad iki kez önerilmez |

**ARAYUZ-SADE turu kapandı (2026-11-30).** Planın bütün maddeleri yapıldı; yalnız R1 ertelendi (Serüven ayrı proje).
