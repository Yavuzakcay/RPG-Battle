# Mağaza hazırlığı: Google Play, Steam, App Store (2026-12-20)

Yalnız belge; kod, veri, kural sürümü (159), `SAVE_VERSION` (43) ve karakter kayıt sürümü (4) değişmedi. Taban `origin/birlesik`
`7f51b5d6`. `APK-ONCESI.md`'yi tamamlar: oradaki 7 engel (kabuk, simge, boyut, depolama, YZ süresi, çekirdek, mağaza metinleri)
burada tekrar yazılmaz, yalnız mağazanın istediği ek işler eklenir (§6).

## Doğrulama yöntemi ve sınırı

Rakamlar ve kurallar 2026-12-20'de resmî sayfalardan doğrulandı. İki yol oldu, her satırda hangisi olduğu yazılı:

- **[okundu]**: sayfa doğrudan açılıp okundu (`developer.apple.com`, `developer.android.com`).
- **[arama]**: bu oturumun ağından sayfa açılamadı (`support.google.com`, `partner.steamgames.com`, `docs.github.com`,
  `developers.cloudflare.com`, `euipo.europa.eu`, `turkpatent.gov.tr` DNS'te reddedildi); bilgi yalnız o resmî alan adıyla sınırlı web
  aramasının sonuç özetinden geldi. Sayfa metni elle okunmadı: hesap açmadan / ödeme yapmadan önce bağlantıdan bir kez bakılmalı.
- **doğrulanamadı**: kaynak bulunamadı ya da kaynaklar çelişti; değer yazılmadı ya da aralık verildi.

## 1. Karar: sıra

**Önce Google Play, sonra Steam ve App Store (APK yayınlandıktan sonra).**

- Play en ucuz (tek seferlik 25 USD) ve kabuk zaten Android için yapılacak (`APK-ONCESI.md` #1).
- Play'de en uzun bekleme yeni kişisel hesabın kapalı test şartı (12 test kullanıcısı × kesintisiz 14 gün + inceleme). Bu saat ancak
  ilk AAB yüklenip kapalı test açılınca başlar: **hesap ve kapalı test, oyun bitmeden, ilk çalışan AAB ile hemen açılmalı** (§3.1).
- Steam masaüstü kabuğu (Electron/Tauri) ve 30 günlük bekleme ister; App Store Mac, yıllık ücret ve "web paketi" reddi riski (4.2)
  taşır. İkisi de APK'nın gerçek cihaz bulgularından (boyut, YZ süresi, depolama) yararlanır.

## 2. Hesap ve ücretler

| Kalem | Ücret | Koşul / not | Kaynak (tarih: 2026-12-20) |
|---|---|---|---|
| Google Play Console | 25 USD, tek seferlik | Yalnız kart (ön ödemeli kart yok); kimlik ve kart yasal adla olmalı, bilgi geçersizse ücret iade edilmez | [arama] [Play Console'a başlangıç](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) |
| Apple Developer Program | 99 USD / üyelik yılı | "Prices may vary by region": Türkiye fiyatı kayıt sırasında yerel parayla gösterilir (TL tutarı **doğrulanamadı**) | [okundu] [programs](https://developer.apple.com/programs/), [enroll](https://developer.apple.com/programs/enroll/) |
| Steam Direct | Oyun başına 100 USD | İade edilmez; ürün Steam'de en az 1.000 USD Adjusted Gross Revenue yapınca sonraki ödemede geri alınır (aylık raporda ayrı satır) | [arama] [Steam Direct Fee](https://partner.steamgames.com/doc/gettingstarted/appfee), [Steam Direct](https://partner.steamgames.com/steamdirect/) |
| Alan adı | Alan adına göre | Gizlilik sayfası, destek e-postası, mağaza "web sitesi" alanı için. Cloudflare Registrar fiyatı **doğrulanamadı**. Gerekli değil: `dice-hex.pages.dev` altında da yayınlanabilir | — |
| Mac / macOS çalıştırıcı | Mac satın alma ya da bulut | Xcode yalnız macOS'ta. GitHub'ın macOS çalıştırıcısı 0,062 USD/dk (Linux 0,006 USD/dk, ≈10×) | [arama] [Actions runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing) |
| Cloudflare (bugünkü yayın) | 0 USD (ücretsiz plan) | Aşağıdaki sınırlar | [arama] aşağıda |
| GitHub (depo özel olursa) | 0 USD ya da ücretli plan | §5a: özel depoda ücretsiz planda ortam sırları yok, Actions dakikası sınırlı. Pro planı ücreti **doğrulanamadı** | [arama] aşağıda |
| Marka (TÜRKPATENT) | 2026 tarifesi: başvuru 2.820 TL (tek sınıf), 2. sınıf 2.820 TL, 3.+ sınıf 3.150 TL, tescil ≈7.010 TL | Kaynaklar çelişkili (e-Devlet için 2.027,17 TL diyen rehber var); 31 Ekim 2026 Resmî Gazete'de tarife değişikliği. **Başvurudan önce resmî tarifeden bakılmalı** | [arama] [TÜRKPATENT trademark fees](https://www.turkpatent.gov.tr/en/trademark-fees), [Resmî Gazete 2026-10-31](https://www.resmigazete.gov.tr/eskiler/2026/10/20261031-6.htm) |
| Marka (EUIPO, AB) | 850 EUR (çevrim içi, 1 sınıf), 2. sınıf +50 EUR, 3.+ her sınıf +150 EUR | Başvurudan 1 ay içinde ödenir; geri çekmede iade yok | [arama] [Fees payable direct to EUIPO](https://www.euipo.europa.eu/en/trade-marks/before-applying/fees-payable-direct-to-the-euipo) |
| Hukuki destek | Belirsiz | Gizlilik politikası + kullanım koşulları metni, marka araştırması, `icerik/` paketlerinin mağaza dağıtımı (avukat onayı 2026-12-05 depo için verildi, mağaza için ayrıca sorulmalı) | — |

### Cloudflare ücretsiz plan sınırları ([arama])

| Ürün | Sınır | Kaynak |
|---|---|---|
| Durable Objects (oda aktarıcısı) | Ücretsiz planda yalnız SQLite depolu sınıf (`wrangler.toml` zaten öyle); günde 100.000 istek (WebSocket mesajı ve alarm dahil), 13.000 GB-s süre, 5 M satır okuma, 100.000 satır yazma; aşınca o tür işlem hata verir, 00:00 UTC'de sıfırlanır; hesap başına 5 GB depolama | [DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [DO limits](https://developers.cloudflare.com/durable-objects/platform/limits/) |
| Pages (oyunun web sürümü) | Site başına 20.000 dosya, dosya başına 25 MiB (yayın akışı ikisini de denetliyor), ayda 500 Git tetikli derleme (bizim yayın `wrangler` doğrudan yükleme) | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Access (Zero Trust) | 50 kullanıcıya kadar ücretsiz; ücretsiz planda da kart istenir | [Account limits](https://developers.cloudflare.com/cloudflare-one/account-limits/), [Zero Trust pricing](https://www.cloudflare.com/plans/) |

Not: oyun mağazadan çıkınca odaya giden trafik günde 100.000 isteği (her WebSocket mesajı bir istek) aşabilir. O gün odalar
durur. Ölçü: `npx vite-node scripts/oda-cf-e2e.ts -- --canli` ile bir oturumun mesaj sayısı × beklenen günlük oda. Aşılacaksa Workers
Paid gerekir (aylık ücret **doğrulanamadı**).

## 3. Mağaza başına kontrol listesi

### 3.1 Google Play

| # | Şart | Ayrıntı | Kaynak |
|---|---|---|---|
| P1 | **Kapalı test (yeni kişisel hesap)** | 13 Kasım 2023'ten sonra açılan kişisel hesapta Production kapalı kalır; kapalı testte en az **12** test kullanıcısı kesintisiz **14 gün** katılmış olmalı (ayrılan sayılmaz, ayrılıp dönen için 14 gün yeniden başlar), sonra üretim erişimi istenir; inceleme genelde ≤ 7 gün. Az kullanıcı ya da az etkileşimde "teste devam" denebilir. **Hemen başlatılmalı:** hesap + ilk AAB + 12 kişilik e-posta listesi | [arama] [App testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) |
| P2 | AAB | Yeni uygulamalar Ağustos 2021'den beri Android App Bundle ile; Play App Signing zorunlu (yükleme anahtarı bizde, uygulama imza anahtarı Google'da; yükleme anahtarı kaybolursa Google sıfırlar) | [okundu] [App Bundle](https://developer.android.com/guide/app-bundle); [arama] [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en), [Sign your app](https://developer.android.com/studio/publish/app-signing) |
| P3 | Boyut | 200 MB üstü uygulama Play Feature/Asset Delivery ile; kurulum için gereken sıkıştırılmış APK'lar en çok 4 GB. Asset pack sınırları kaynaklar arasında farklı (Play yardımı: paket başına 1,5 GB, kurulum anı + modüller 4 GB; eski geliştirici sayfası daha küçük). `public/` ≈266 MB (`APK-ONCESI.md` #3): install-time + fast-follow asset pack ya da küçültme. APK-BOYUT (2026-12-20): küçültmeyle zip 206,2 MiB, jetonlarla (onaylandı, 2026-12-21) 180,6 MiB; install-time paket planı `APK-BOYUT.md` §3 (fast-follow WebView'da `AssetManager` dışında kalır) | [okundu] [App Bundle](https://developer.android.com/guide/app-bundle); [arama] [Size limits](https://support.google.com/googleplay/android-developer/answer/9859372?hl=en), [Asset Delivery](https://developer.android.com/guide/playcore/asset-delivery) |
| P4 | Hedef API | 31 Ağustos 2026'dan beri yeni uygulama ve güncellemeler **Android 16 (API 36)** hedeflemeli; Ağustos 2027'de API 37 bekleniyor | [okundu] [target-sdk](https://developer.android.com/google/play/requirements/target-sdk); [arama] [Android blog](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards) |
| P5 | 16 KB sayfa boyutu | Android 15+ hedefleyen her uygulama 64 bit cihazda 16 KB sayfayı desteklemeli; **1 Şubat 2027**'den sonra desteklemeyen güncelleme yayınlanamaz. Yalnız yerel (NDK) kütüphane varsa iş çıkarır; yalnız Java/Kotlin uyumlu, NDK r28+ kendiliğinden hizalı. Kabuk seçilince eklentilerin yerel kütüphanesi denetlenmeli | [okundu] [page-sizes](https://developer.android.com/guide/practices/page-sizes) |
| P6 | Veri güvenliği formu + gizlilik politikası | Kapalı test dahil her uygulama doldurur; veri toplamasa bile. Gizlilik politikası bağlantısı hem Play Console'da hem **uygulamanın içinde**; formla uyumlu olmalı | [arama] [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en), [User Data](https://support.google.com/googleplay/android-developer/answer/10144311?hl=en) |
| P7 | İçerik derecesi (IARC) | Zorunlu; derecesiz uygulama kaldırılır. Play Console ▸ App content ▸ anket; içerik değişince yeniden doldurulur. Beklenen cevaplar: fantastik şiddet, kan yok/az, kullanıcılar arası iletişim **var** (oda mesajı, not, çizim) | [arama] [Content Ratings](https://support.google.com/googleplay/android-developer/answer/9898843?hl=en) |
| P8 | Kullanıcı içeriği (UGC) | Oda özel mesajı, kampanya notu, çizim UGC sayılır: uygulama içi bildirme ve engelleme (1:1 iletişimde engelleme zorunlu), sürekli moderasyon, UGC'den önce kullanım koşullarının kabulü | [arama] [User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en) |
| P9 | Yapay zekâ içeriği | Oyun içinde canlı üretim yok; politika yapay zekâyla **içerik üreten** uygulamalara (uygulama içi bildirme ister). Hazır üretilmiş görsel/ses için Play'de ayrı beyan şartı **bulunamadı** | [arama] [AI-Generated Content](https://support.google.com/googleplay/android-developer/answer/13985936?hl=en), [açıklama](https://support.google.com/googleplay/android-developer/answer/14094294?hl=en) |
| P10 | Geliştirici doğrulaması | 30 Eylül 2026'dan beri Brezilya, Endonezya, Singapur, Tayland'da sertifikalı cihaza kurulum doğrulanmış geliştirici ister; 2027'de küresel. Play geliştiricilerinin çoğu için ek iş yok, Play Console'daki uygulamanın paket adı kendiliğinden kaydedilir. Kuruluş hesabı D-U-N-S ister (ücretsiz, 28 güne kadar) | [okundu] [developer-verification](https://developer.android.com/developer-verification), [FAQ](https://developer.android.com/developer-verification/guides/faq), [Play Console rehberi](https://developer.android.com/developer-verification/guides/google-play-console) |
| P11 | Mağaza sayfası | Simge, öne çıkan görsel, ekran görüntüleri, kısa/uzun açıklama (TR + EN), iletişim e-postası, gizlilik bağlantısı. Ölçüler bu turda **doğrulanmadı**: Play Console'un form ipuçlarından | — |

### 3.2 App Store

| # | Şart | Ayrıntı | Kaynak |
|---|---|---|---|
| A1 | Xcode / Mac | 28 Nisan 2026'dan beri Xcode 26 + iOS 26 SDK; 9 Eylül 2026'dan beri en az iOS 13 hedefi; **Nisan 2027**'den iOS 27 SDK ve en az iOS 15. Mac ya da macOS bulut çalıştırıcısı şart | [okundu] [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/), [Submitting](https://developer.apple.com/app-store/submitting/) |
| A2 | Gizlilik etiketleri | Yeni uygulama ve güncellemeye zorunlu; üçüncü taraflar dahil toplanan her veri yazılır; güncelleme göndermeden değiştirilebilir; herkese açık gizlilik politikası URL'si zorunlu | [okundu] [App privacy details](https://developer.apple.com/app-store/app-privacy-details/) |
| A3 | **Guideline 4.2 (web paketi riski)** | "Your app should include features, content, and UI that elevate it beyond a repackaged website"; 4.2.2 web kırpıntısı/bağlantı derlemesini reddeder. Risk: oyun aynı zamanda `dice-hex.pages.dev`'de. Azaltma: bütün varlıklar pakette (çevrimdışı oynanır), uzaktan sayfa yüklenmez, dokunsal geri bildirim / paylaşım / kalıcı depolama gibi yerel özellikler, inceleme notunda "tam oyun, çevrimdışı" | [okundu] [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (son güncelleme 16 Ekim 2026) |
| A4 | Guideline 1.2 (UGC) | Kullanıcı içeriği olan uygulamada: uygunsuz içeriği **süzme**, bildirme ve zamanında yanıt, kötüye kullananı **engelleme**, yayımlanmış iletişim bilgisi. Bizde Bildir ve Sustur var; **süzme yok** (§6) | [okundu] [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| A5 | 5.1.1 gizlilik | Gizlilik politikası bağlantısı App Store Connect'te **ve uygulama içinde**; hesap oluşturma varsa uygulama içi hesap silme (bizde hesap yok); işlev için gerekmeyen kişisel bilgi istenmez | [okundu] [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| A6 | 1.5 destek | "People need to know how to reach you": destek bağlantısı / e-posta | [okundu] [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |
| A7 | TestFlight | 10.000'e kadar dış test kullanıcısı; dış test için ilk derleme App Review'dan geçer, beta açıklaması zorunlu; 100 iç test kullanıcısı; karşılık verilerek dağıtılamaz (2.2). Derleme ömrü (90 gün) **doğrulanamadı** | [okundu] [TestFlight](https://developer.apple.com/testflight/) |
| A8 | Yaş derecesi | Yeni yaş derecesi soruları 31 Ocak 2026'ya dek cevaplanmalıydı; yeni uygulamada kayıt sırasında doldurulur. 13+/16+/18+ kademe adları **doğrulanamadı** | [okundu] [Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/) |
| A9 | Yapay zekâ beyanı | Hazır üretilmiş içerik için ayrı bir App Store beyanı **bulunamadı**; 1.2 yalnız yapay zekâyla içerik üreten uygulamaları UGC sayıyor | [okundu] [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) |

### 3.3 Steam

| # | Şart | Ayrıntı | Kaynak |
|---|---|---|---|
| S1 | Masaüstü paketi | Electron ya da Tauri. Valve'ın web/HTML5 oyun ve Steam overlay hakkında resmî belgesi **doğrulanamadı**. Öneri: Electron (her platformda aynı Chromium; Tauri Linux/SteamOS'ta sistem WebKitGTK kullanır, WebGL/ses farkı riski). Steam Deck uyumluluk incelemesi ayrıca | — |
| S2 | Bekleme süreleri | Ücret ödendikten sonra yayına dek bekleme: güncel (Temmuz 2025 tarihli) sayfa **30 gün**, eski kopyalar 21 gün → **30 gün planla**. Yeni üründe "Coming Soon" sayfası yayından en az **2 hafta** önce. Mağaza sayfası ve derleme incelemesi 1–5 gün. Banka, vergi ve kimlik doğrulaması 15–30 gün | [arama] [Onboarding](https://partner.steamgames.com/doc/gettingstarted/onboarding), [Coming Soon](https://partner.steamgames.com/doc/store/coming_soon), [Release options](https://partner.steamgames.com/doc/store/types) |
| S3 | Yapay zekâ beyanı (İçerik Anketi) | İki tür: **Pre-Generated** (geliştirmede üretilip oyunla gelen; sözleşme gereği yasa dışı/ihlal eden içerik yok; Valve diğer içerik gibi inceler) ve **Live-Generated** (oyun çalışırken üretilen; ayrıca korkuluklar anlatılır). Konu oyuncunun gördüğü içerik (görsel, ses, anlatı, yerelleştirme), geliştirme araçlarının verimi değil. Bizde: Pre-Generated (Gemini görselleri, Suno müzikleri, varsa çeviri); Live-Generated yok | [arama] [Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) |
| S4 | SteamPipe | SDK'nın ContentBuilder klasörü, depot tanımı ve pakete ekleme, VDF derleme betiği, `steamcmd +run_app_build`; CI için bir kez etkileşimli giriş (Steam Guard). İsteğe bağlı yerel içerik sunucusu | [arama] [Uploading to Steam](https://partner.steamgames.com/doc/sdk/uploading), [Builds](https://partner.steamgames.com/doc/store/application/builds) |
| S5 | Mağaza görselleri | Zorunlu kapsüller: Header 920×430, Small 462×174, Main 1232×706, Vertical 748×896; en az 5 oynanış ekran görüntüsü (1920×1080, 16:9; konsept çizim, ödül/pazarlama yazısı yok); kapsülde yalnız oyun görseli + ad, PG-13; kütüphane: Capsule 600×900, Hero 3840×1240, Logo, simge 184×184. Valve ölçüleri değiştirebiliyor: şablondan bak | [arama] [Store assets](https://partner.steamgames.com/doc/store/assets/standard), [Asset rules](https://partner.steamgames.com/doc/store/assets/rules), [Library assets](https://partner.steamgames.com/doc/store/assets/libraryassets) |
| S6 | Gelir payı | Oranlar bu turda **doğrulanamadı** | — |

## 4. Ortak gereksinimler

### 4.1 Gizlilik politikası sayfası (her üç mağaza)

Kamuya açık bir URL (ör. `dice-hex.pages.dev/gizlilik` ya da kendi alan adı) ve uygulamada bir bağlantı. TR + EN. Bugünkü koda göre
içerik:

| Veri | Nerede | Kime gider |
|---|---|---|
| Karakterler, savaş/Serüven kaydı, ayarlar, keşif defteri, kayıtlı canavarlar ve görselleri, hata günlüğü (son 20, `rpg-battle-hatalar`) | Cihazda (`localStorage`, IndexedDB) | Hiçbir yere; analiz/reklam/çökme raporu yok |
| Kampanya (oyuncular, oturumlar, notlar) | Yalnız Game Master'ın cihazında (`rpg-battle-kampanya`) | Hiçbir yere; dosyaya dışa aktarılabilir |
| Cihaz sırrı (`rpg-battle-cihaz`) | Cihazda kalır | Game Master'a yalnız kampanyaya özel türetilmiş kimlik (HMAC) gider; o da yalnız özetini saklar |
| Oyuncunun kendine notları (`rpg-battle-notlarim`) | Cihazda | Hiçbir yere |
| Çevrimiçi oda mesajları (savaş olayları, karakter kâğıdı, özel mesaj, not, çizim, zar) | Cloudflare Worker + Durable Object üzerinden aktarılır | Odadaki cihazlara; aktarıcı içerik saklamaz. Saklanan: GM anahtarının SHA-256 özeti, yanlış deneme sayacı, kodun 24 saatlik ayrılması (oda kapanınca silinir) |
| IP adresi | Cloudflare | Katılım hız sınırı (IP başına dakikada 60) ve bağlantı süresince mesaj hız sınırı için; Cloudflare'in kendi kayıtları onun politikasına tabi |
| Bildir | Kullanıcının kendi e-posta/form uygulaması | `VITE_ODA_BILDIR` adresine, yalnız kullanıcı gönderirse |

Veri güvenliği formu ve Apple etiketleri bu tabloyla aynı olmalı. "Geçici işlenen veri" istisnasının odaya uyup uymadığı
**doğrulanmadı**: formu doldururken Play yardımından bakılmalı.

### 4.2 Diğer

- **İletişim e-postası:** üç mağaza da ister; kişisel adres yerine oyuna özel bir adres (ör. alan adıyla).
- **Destek bağlantısı:** basit bir sayfa (SSS + e-posta) yeter; Apple 1.5.
- **Yaş derecesi:** Play IARC anketi, Apple kendi anketi, Steam İçerik Anketi. Tutarlı cevap: fantastik şiddet, cinsellik yok, kumar yok,
  kullanıcılar arası iletişim var.
- **Yapay zekâ beyanları:** Steam'de zorunlu (Pre-Generated). Play ve Apple'da hazır içerik için ayrı beyan bulunamadı; yine de mağaza
  açıklamasında kısa bir not önerilir. Liste için `docs/VARLIK-ENVANTERI.md` ve `npm run varlik-envanter`: hangi görsel/ses yapay
  zekâ üretimi (Gemini: haritalar, masumlar…; Suno: müzik) tek tabloda tutulmalı.
- **Mağaza görselleri:** Play (simge, öne çıkan görsel, telefon/tablet ekran görüntüleri), Apple (cihaz başına ekran görüntüsü), Steam
  (§3.3 S5). Ekran görüntüleri gerçek oyundan (`scripts/dikey-ekran.mjs` dikey telefon için var).
- **Kullanım koşulları:** Play UGC kuralı UGC'den önce kabul ister; bugün `VITE_ODA_KOSULLAR` yalnız bağlantı.
- **Atıf:** SRD 5.2.1 CC-BY-4.0 atfı (`NOTICE`, `src/legal.test.ts`) her derlemede ve mağaza açıklamasında kalır.

## 5. Çalınmaya karşı önlemler

### (a) GitHub deposunu özel yap

- Depo bugün **herkese açık** ve lisans dosyası yok (`gh api`: `"private": false`, `license: null`). Lisans dosyası olmaması kopyalama
  izni vermez ama açık depo kopyalamayı kolaylaştırır; açık olduğu sürede alınmış kopyalar ve çatallar özel yapmakla geri gelmez.
- **Yayın akışı kırılır:** GitHub Free'de ortam (environment) ve ortam sırları yalnız açık depoda; özel depoya çevrilince yapılandırılmış
  koruma kuralları ve ortam sırları yok sayılır ([arama] [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments),
  [Managing environments](https://docs.github.com/actions/deployment/targeting-different-environments/using-environments-for-deployment)).
  `yayin.yml` `environment: yayin` ve `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` oradan okuyor. Seçenekler: (1) iki sırrı depo
  sırlarına taşı ve `environment:` bloğunu kaldır (ayrı küçük görev, kod değişikliği), (2) GitHub Pro'ya geç.
- **Actions dakikası:** açık depoda standart çalıştırıcı ücretsiz ve sınırsız; özelde GitHub Free ayda 2.000 dakika (başka bir sayfa
  aynı hakkı 12 USD olarak yazıyor), Pro 3.000 ([arama] [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions),
  [Product usage included](https://docs.github.com/en/billing/reference/product-usage-included)). Ölçü: son 23 yayın 2,4–5,6 dk, ortalama
  ≈3,5 dk; 19 Aralık'ta 16 yayın. Günde 15 yayın × ≈4 dk × 30 ≈ **1.800 dk/ay**: sınıra dayanır. Azaltma: yalnız belge değişen
  birleştirmede yayını atla (`paths-ignore: ['**.md', 'harita/belgeler/**', 'docs/**']`), bütçe sınırı "Stop usage when budget limit is
  reached".
- **"Tüm hakları saklıdır":** `README.md` ve uygulamanın Hakkında/atıf ekranına "© 2026 <ad>. Tüm hakları saklıdır." (SRD kısmı hariç,
  CC-BY-4.0 atfı aynen kalır). `NOTICE`'a dokunulmaz (CLAUDE.md yasak).

### (b) Web sürümü

APK yayınlanınca `dice-hex.pages.dev` herkese açık tam oyun olarak kalırsa paketi indirmeden kopyalanabilir. Seçenek: Cloudflare Access
(50 kullanıcıya kadar ücretsiz). Pages ayarındaki "Enable access policy" **yalnız önizleme dağıtımlarını** korur; üretim `*.pages.dev`
alan adı için ek adımlar var, özel alan adı ayrı Access uygulaması ister ([arama] [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/),
[Known issues](https://developers.cloudflare.com/pages/platform/known-issues/)). **Oda aktarıcısı (Worker) korunmaz:** APK ona bağlanır.
Onun yerine `IZINLI_KOKENLER` uygulamanın kökenine daraltılır; Capacitor'ın Android/iOS kökeni (ör. `https://localhost`) kabuk
kurulunca ölçülüp yazılmalı (**doğrulanmadı**).

### (c) Play uygulama imzalama ve Play Integrity

- Play App Signing yeni uygulamada zorunlu: imza anahtarı Google'da; **yükleme anahtarı** (RSA ≥ 2048) depoya ve buluta girmez, iki
  yerde çevrimdışı yedeklenir ([arama] [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=en)).
- Play Integrity API: isteğin Play'den kurulmuş gerçek uygulamadan ve sertifikalı cihazdan geldiğini doğrular (`appIntegrity`,
  `deviceIntegrity`, `accountDetails`); varsayılan günde 10.000 istek ([okundu] [Integrity overview](https://developer.android.com/google/play/integrity/overview)).
  Kararın anlamı yalnız **sunucuda** doğrulanınca var (bizde oda aktarıcısı); satış yokken öncelik düşük.

### (d) Marka araştırması: "Dice & Hex"

- Ara: TÜRKPATENT marka araştırması (e-Devlet / turkpatent.gov.tr), EUIPO eSearch ve TMview (AB + üye ülkeler). Benzer adlar: "Dice
  and Hex", "Hex & Dice", "Dice&Hex". Sınıflar: 9 (indirilebilir oyun yazılımı) ve 41 (çevrim içi oyun hizmeti). Sınıf numaraları bu
  turda WIPO'dan **doğrulanamadı**; başvuru sırasında Nice listesinden bakılmalı.
- Ücretler §2. Önce Türkiye (ucuz, ana pazar), mağaza geliri gelirse EUIPO.

### (e) Telif kanıtları ve ihlal bildirimi

- **Kanıt:** git geçmişi (tarihli commit'ler), `assets-ham/` ham dosyaları (depo dışı: harici diske ve bir bulut yedeğine), yapay zekâ
  üretimlerinin istem ve tarih kayıtları (`harita/<bolge>/prompt/`), avukat onayı (2026-12-05). Önemli sürümleri (ör. ilk APK) bir
  arşive tarihli koy.
- **Not:** yapay zekâ ile üretilmiş görsel/sesin telif koruması ülkeye göre belirsiz; kod, veri tasarımı, metinler ve seçki/düzenleme
  daha güçlü kanıt. Hukuki görüş §7'de.
- **İhlal bildirimi:** GitHub DMCA formu ya da `copyright@github.com` (eserin ve ihlal eden URL'lerin tanımı, yemin beyanı; çatallar
  tek tek adlandırılır; kullanıcıya ≈1 iş günü; karşı bildirimde 10–14 gün) ([arama] [DMCA policy](https://docs.github.com/en/site-policy/content-removal-policies/dmca-takedown-policy),
  [Notice guide](https://docs.github.com/en/site-policy/content-removal-policies/guide-to-submitting-a-dmca-takedown-notice)). Google
  Play kopyaları için Google'ın yasal kaldırma formu (`support.google.com/legal`; sayfa bu turda **açılamadı**), Steam ve App Store
  için kendi telif bildirim formları (bu turda **bakılmadı**).

### (f) Gelir varsa sunucu tarafı doğrulama

Bugün satın alma yok. Satış ya da uygulama içi satın alma gelirse: makbuz/satın alma belirteci istemcide değil sunucuda doğrulanır
(Play Developer API / App Store Server API / Steam Web API), açılan içerik sunucunun kararına bağlanır, Play Integrity sonucu da
sunucuda okunur. Tek oyunculu ve yerel kayıtlı yapıda bu, ücretli içeriğin kopyalanmasını tam engellemez; amaç yalnız kolay yolu
kapatmak.

## 6. APK öncesi uygulamada yapılacaklar (APK-ONCESI.md'ye ek)

`APK-ONCESI.md` #1–#7 aynen geçerli. Mağaza şartlarından gelen, orada olmayan işler:

| # | İş | Neden | Mağaza |
|---|---|---|---|
| M1 | Uygulama içi "Gizlilik" bağlantısı (Ayarlar + Hakkında), gizlilik sayfası (TR/EN, §4.1) | Play P6, Apple A5 | Hepsi |
| M2 | Destek sayfası + iletişim e-postası, Hakkında ekranında | Apple 1.5, Play mağaza sayfası | Hepsi |
| M3 | Oda mesajı, not ve çizim için **küfür/uygunsuz içerik süzgeci** (yerel kelime listesi, TR + EN; gönderende ve alanda) | Apple 1.2 "filtering"; Play UGC moderasyonu | Apple, Play |
| M4 | İlk odaya katılımda kullanım koşullarını kabul (tek dokunuş, cihazda saklanır) | Play UGC: içerik göndermeden önce koşulların kabulü | Play |
| M5 | `VITE_ODA_BILDIR` ve `VITE_ODA_KOSULLAR` dolu; Bildir'in panoya düşen yolu yerine her zaman bir adres; bildirime yanıt süresi belgede | Apple 1.2 "timely responses", Play UGC | Apple, Play |
| M6 | Sustur'un engelleme gibi davrandığını doğrula: susturulan kişinin özel mesajı, çizimi, notu görünmez; kalıcı (kampanya engeli var, kampanyasız oda için de) | Play 1:1 engelleme, Apple 1.2 | Apple, Play |
| M7 | "Verilerimi sil" (Ayarlar): bütün `rpg-battle-*` anahtarları + IndexedDB; kampanyada oyuncunun kaydını Game Master siler | Hesap yok, zorunlu değil; gizlilik politikasında anlatmak için | Hepsi (öneri) |
| M8 | Kabuk: hedef API 36, AAB, Play App Signing, yerel kütüphane varsa 16 KB hizası; sürüm kodu `package.json` sürümünden | Play P2, P4, P5 | Play |
| M9 | Varlıklar paket içinde, uzaktan sayfa yüklenmez; çevrimdışı açılış denenir (uçak kipinde tek oyunculu savaş) | Apple 4.2; Play'de internet izni yalnız oda için | Apple (Play'de de) |
| M10 | `IZINLI_KOKENLER`'e kabuğun kökeni (`https://localhost` vb., ölçülerek) | §5b | Hepsi |
| M11 | "© 2026 … Tüm hakları saklıdır" Hakkında ekranında; SRD atfı aynen | §5a | Hepsi |
| M12 | Yapay zekâ üretimi varlık tablosu (kaynak, araç, tarih) | Steam İçerik Anketi, telif kanıtı | Steam |
| M13 | Mağaza ekran görüntüsü betiği (telefon dikey/yatay, tablet, 1920×1080 masaüstü) | Play P11, Steam S5 | Hepsi |
| M14 | Oda trafiği ölçümü (bir oturumun WebSocket mesajı sayısı) | Cloudflare ücretsiz 100.000 istek/gün | Hepsi |

Sıra önerisi: M1, M2, M5, M8 (kapalı teste girmek için yeter) → kapalı test başlar → test süresince M3, M4, M6, M7, M9–M14.

## 7. Senin kararın gerekenler

| # | Karar | Varsayılan öneri |
|---|---|---|
| K1 | Play hesabı kişisel mi kuruluş mu | **Kişisel** (D-U-N-S ve şirket yok). 12 × 14 gün kapalı test kabul; listeyi şimdiden topla. Şirket kurulacaksa önce şirket, sonra hesap (sonradan taşıma ayrı iş) |
| K2 | Kapalı teste ne zaman | İlk çalışan AAB çıkar çıkmaz (M1, M2, M5, M8 hazırken); oyun eksikleri test süresinde kapanır |
| K3 | Depo özel olsun mu | **Evet**, Play kapalı testi başlarken. Önce sırları depo sırlarına taşıyan küçük görev (Pro'suz), `paths-ignore` ile dakika tasarrufu |
| K4 | Web sürümü | APK üretime çıkınca üretim `pages.dev`'i Access arkasına (ya da yalnız tanıtım sayfası); önizlemeleri hemen Access'e |
| K5 | Marka | Önce TÜRKPATENT araştırması (ücretsiz); temizse Türkiye başvurusu sınıf 9 + 41; EUIPO gelir gelince |
| K6 | Alan adı | Evet, bir tane (gizlilik, destek, e-posta tek yerde); şimdilik `pages.dev` yolları da olur |
| K7 | Steam kabuğu | **Electron** |
| K8 | App Store için Mac | Steam ve Play'den sonra; önce bulut macOS (dakika başı), sürekli olursa Mac mini |
| K9 | Ücret modeli | Play'de ücretsiz (satın almasız) başla; ödeme profili ve vergi işi sonra. Steam'de ücretli (100 USD geri alınır) |
| K10 | Hukuki destek | Gizlilik/koşullar metni ve `icerik/` paketlerinin **mağaza dağıtımı** için aynı avukata tek oturum (depo onayı mağazayı kapsamayabilir) |
| K11 | Serüven APK'da | `APK-ONCESI.md` §7'deki karar: gizli kalsın (mağaza ekran görüntülerine girmez) |
| K12 | Yapay zekâ notu mağaza açıklamasında | Steam'de zorunlu beyan; Play ve Apple açıklamasında kısa bir satır (öneri, zorunlu değil) |

## Kaynak listesi (hepsi 2026-12-20)

Okundu: [Apple programs](https://developer.apple.com/programs/), [Apple enroll](https://developer.apple.com/programs/enroll/),
[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [App privacy details](https://developer.apple.com/app-store/app-privacy-details/),
[Upcoming requirements](https://developer.apple.com/news/upcoming-requirements/), [Submitting](https://developer.apple.com/app-store/submitting/),
[TestFlight](https://developer.apple.com/testflight/), [Target SDK](https://developer.android.com/google/play/requirements/target-sdk),
[16 KB page sizes](https://developer.android.com/guide/practices/page-sizes), [App Bundle](https://developer.android.com/guide/app-bundle),
[Play Integrity](https://developer.android.com/google/play/integrity/overview), [Developer verification](https://developer.android.com/developer-verification),
[Developer verification FAQ](https://developer.android.com/developer-verification/guides/faq).

Arama özetinden (sayfa metni açılamadı): Play Console yardım sayfaları (6112435, 14151465, 10787469, 10144311, 9898843, 9876937,
13985936, 14094294, 9842756, 9859372, 11926878), Steamworks (appfee, steamdirect, onboarding, coming_soon, types, contentsurvey,
uploading, builds, assets/standard, assets/rules, assets/libraryassets), GitHub Docs (environments, Actions billing, runner pricing,
DMCA), Cloudflare (DO pricing/limits, Pages limits, preview deployments, known issues, Cloudflare One account limits), EUIPO fees,
TÜRKPATENT trademark fees ve Resmî Gazete 2026-10-31. Bağlantılar ilgili tablolarda.
