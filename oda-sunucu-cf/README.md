# Dice & Hex internet oda aktarıcısı (Görev ODA-7)

Cloudflare Worker + oda kodu başına bir Durable Object. Oyun mantığı yok: çekirdek `../src/room/aktarici.ts` (yerel ağ
aktarıcısıyla aynı kod) mesajları yönlendirir. Game Master'ın cihazı yetkili taraf olarak kalır; sunucuda oyun durumu
ve mesaj saklanmaz. Tasarım: `harita/belgeler/ODA-TASARIM.md` §10.

- Yol: `wss://<ad>.<alt-alan>.workers.dev/oda?kod=ABCDEFGH`; `GET /saglik` çalışıyor mu.
- Oda kodu 8 karakter (31 harf, ≈ 8,5 × 10¹¹). IP başına dakikada 60 bağlantı.
- GM anahtarı: kodu ilk alan host'un anahtarının SHA-256 özeti saklanır; kod yalnız aynı anahtarla geri alınır. 10 dakikada
  10 yanlış anahtar → kod 10 dakika kilitli.
- Host koparsa kod 24 saat (`BEKLEME_SAAT`) ayrılı kalır; GM odayı "Çevrimiçi kapat" ile kapatırsa hemen boşalır.
- **Depoya hesap kimliği, anahtar ya da token yazılmaz.** `wrangler login` oturumu bilgisayarda kalır. Sır gerekirse yalnız
  `npx wrangler secret put <AD>` (bugün hiçbir sır gerekmiyor). Worker adresi herkese açıktır ve `data/oda-sunucu.json` içindedir; `.env.local` (git dışı) ile ezilebilir.

## 1. Cloudflare hesabı (bir kez)

1. Tarayıcıda <https://dash.cloudflare.com/sign-up> aç, e-posta ve parolayla hesap aç, e-postadaki doğrulama bağlantısına tıkla.
2. Ücretsiz plan yeter (Workers Free: günde 100 000 istek; SQLite'lı Durable Object ücretsizde var). İleride yük artarsa
   Workers Paid ($5/ay) seçilir; kodda değişiklik gerekmez.
3. Panelde soldan **Workers & Pages**'i bir kez aç: ilk girişte `workers.dev` alt alan adını seçmeni ister (ör. `ornek` →
   adresin `dice-hex-oda.ornek.workers.dev` olur). Atlarsan ilk dağıtımda `wrangler` sorar.

## 2. Bilgisayarda kurulum ve giriş (PowerShell)

Depo klasöründe (kendi yolunla değiştir):

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
```

```powershell
npm install
```

```powershell
npx wrangler login
```

Tarayıcı açılır, **Allow** de. Kontrol:

```powershell
npx wrangler whoami
```

## 3. Yerelde dene (hesap gerekmez)

Birinci pencerede aktarıcı:

```powershell
npx wrangler dev --port 8787
```

İkinci pencerede depo kökünden uçtan uca sınama (ham çerçeveler + gerçek oda):

```powershell
cd C:\Projeler\RPG-Battle
npx vite-node scripts/oda-cf-e2e.ts -- --url ws://127.0.0.1:8787/oda
```

Tarayıcıyla iki "cihaz" sınaması (kendi `wrangler dev`'ini açar):

```powershell
node scripts/oda7-e2e.mjs
```

Uygulamayı yerel aktarıcıyla elle denemek için geliştirme sunucusunu aç, tarayıcının konsolunda bir kez şunu çalıştır,
sayfayı yenile (ayarı kaldırmak için `removeItem`):

```powershell
npm run dev
```

```js
localStorage.setItem('rpg-battle-oda-sunucu', 'ws://127.0.0.1:8787/oda')
```

## 4. Dağıt

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler deploy
```

Çıktının sonunda adres yazar: `https://dice-hex-oda.<alt-alan>.workers.dev`. Kontrol:

```powershell
(Invoke-WebRequest https://dice-hex-oda.<alt-alan>.workers.dev/saglik).Content
```

"Dice & Hex oda aktarıcısı çalışıyor." görmelisin.

## 5. Canlı aktarıcıyı sına (senin bilgisayarında)

Bu sınamalar gerçek Cloudflare'deki aktarıcıya bağlanır: `data/oda-sunucu.json` içindeki
`wss://dice-hex-oda.dicehex.workers.dev/oda` (başka adres için `--url wss://…/oda`). Node 22 ya da üstü gerekir.

Önce aktarıcının güncel sürümünü dağıt (2026-12-19: kapanış el sıkışması ve uyku/uyanma tanısı eklendi; eski sürümde
H3 satırı "tanı yok" der):

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler deploy
```

```powershell
(Invoke-WebRequest https://dice-hex-oda.dicehex.workers.dev/saglik).Content
```

Beklenen: `Dice & Hex oda aktarıcısı çalışıyor.`

**Ham çerçeveler + gerçek oda (Node, tarayıcısız):**

```powershell
cd C:\Projeler\RPG-Battle
npx vite-node scripts/oda-cf-e2e.ts -- --canli
```

Uyku beklemesi canlıda varsayılan 90 saniye (Cloudflare boşta kalan nesneyi yaklaşık 10 saniye sonra uyutabilir; 90 sn
geniş pay). Daha uzun denemek için `-- --canli --uyku 300`. Toplam süre yaklaşık 2 dakika. Beklenen çıktı (kodlar ve
saatler farklı olur):

```text
· aktarıcı: wss://dice-hex-oda.dicehex.workers.dev/oda
· A1 GM XXXXXXXX kodunu anahtarıyla aldı
· A2 başka anahtarla aynı kod: kod_dolu
· A3 oyuncu aday → host kabul → bağlı
· A4 nabız {k:p} → {k:pp}
· A5 GM koptu: oyuncuya host_gitti, kod GM anahtarına ayrılı (başkası alamaz)
· A6 aynı anahtarla geri alma; açık eski bağlantıyı devralma (degisti)
· A7 GM odayı kapattı (ayril): kod hemen boşaldı
· A8 geçersiz kod reddi; 10 yanlış GM anahtarı → kod 10 dk kilitli (doğru anahtar da)
· H1 GM + oyuncu bağlı; tanı: nesne … kuruldu; 90 sn yalnız nabızla bekleniyor
· H2 90 sn sonra (nabız yanıtı 6): oyuncu ↔ GM mesajı ve yeni katılım geri yüklenen bağlantılarla çalıştı
· H3 uyku: EVET, nesne uyudu ve uyandı (yeni örnek …, 2 soket geri yüklendi)
· B1 … B6
TAMAM: ODA-7 internet aktarıcısı uçtan uca
```

H3'te "hayır, nesne bellekte kaldı" çıkarsa hata değildir (Cloudflare o sürede uyutmamış); `--uyku 300` ile yeniden
dene. Bir adım `zaman aşımı` ya da `başarısız` ile biterse o satırı bana gönder. Hız sınırı adımı (A9) canlıda atlanır.
Sınamayı bir dakika içinde art arda çalıştırma: IP başına dakikada 60 bağlantı sınırı `hiz` döndürür.

**İki tarayıcı "cihazı" (Playwright + Vite):** bir kez Chromium kur:

```powershell
npx playwright install chromium
```

```powershell
node scripts/oda7-e2e.mjs --canli --ekran
```

Beklenen çıktı (yaklaşık 3 dakika; 90 sn hiçbir şey yapmadan bekler):

```text
· canlı aktarıcı: wss://dice-hex-oda.dicehex.workers.dev/oda
· GM internet odası açtı: ABCD-EFGH (Lobi · İnternet), davet bağlantısı görünüyor
· oyuncu küçük harf + tireyle katıldı; katılım onayı GM'de bekledi, kabul edildi
· özel mesaj internet aktarıcısından geçti (✓)
· 90 sn hiçbir şey yapılmadan bekleniyor (yalnız uygulamanın nabzı; Durable Object bu arada uyuyabilir)
· beklemeden sonra GM → oyuncu mesajı ve ✓ geldi; bağlantılar koptu mu: hayır
· oyuncu susturdu (sonraki mesaj görünmedi), Bildir: "…"
· ekran görüntüsü docs/oda-7/internet-oda.png
· GM gitti: oyuncu "Game Master bağlı değil, bekleniyor" görüyor
· oda aynı kodla geri açıldı (GM anahtarı), oyuncu kendiliğinden döndü
tamam: ODA-7 internet odası (canlı aktarıcı)
```

Bu betik uyku/uyanmayı doğrudan göremez (uygulamada tanı yok); doğrudan gözlem Node betiğinin H3 satırıdır. İstersen
ikinci bir PowerShell penceresinde `cd C:\Projeler\RPG-Battle\oda-sunucu-cf; npx wrangler tail` ile canlı günlüğü izle.

## 6. Uygulamanın adresi: Cloudflare Pages

Uygulama internet aktarıcısını kendiliğinden kullanır: varsayılan adres `data/oda-sunucu.json` içinde (herkese açık, sır
değil). Başka bir aktarıcı için depo kökündeki `.env.local` (git dışı) ezer:
`Set-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_URL=wss://…/oda"`; boş değer (`VITE_ODA_URL=`) interneti
kapatır.

İsteğe bağlı (Play kullanıcı içeriği politikası için önerilir): bildirim adresi ve kullanım koşulları sayfası:

```powershell
cd C:\Projeler\RPG-Battle
Add-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_BILDIR=mailto:destek@ornek.com"
Add-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_KOSULLAR=https://ornek.com/kosullar"
```

Oyuncuların uygulamayı tarayıcıdan açacağı adres (aynı Cloudflare hesabında, ücretsiz). Adımlar sırayla:

1. Güncel kodu al ve derle (derleme `dist\` klasörünü üretir, birkaç dakika sürer):

```powershell
cd C:\Projeler\RPG-Battle
git checkout birlesik
```

```powershell
git pull
```

```powershell
npm install
```

```powershell
npm run build
```

2. Pages projesini bir kez oluştur (wrangler aktarıcı klasöründe kurulu; giriş `npx wrangler login` ile zaten yapıldı):

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler pages project create dice-hex --production-branch birlesik
```

Ad alınmışsa (`dice-hex` başkasındaysa) başka bir ad seç, örn. `dice-hex-oyun`, ve aşağıdaki komutta da onu kullan.

3. Yükle (yaklaşık 13 500 dosya, 280 MB; ilk yükleme birkaç dakika sürer, sonrakiler yalnız değişenleri gönderir):

```powershell
npx wrangler pages deploy ..\dist --project-name dice-hex --branch birlesik
```

Çıktının sonundaki adres `https://dice-hex.pages.dev` gibidir (ayrıca her yükleme için `https://<kısa-kod>.dice-hex.pages.dev`).

4. Denetle: tarayıcıda `https://dice-hex.pages.dev` aç → **Oda kur** → oda aç → **Çevrimiçi aç**; kodun yanında
"İnternet" yazmalı. Davet bağlantısı `https://dice-hex.pages.dev/?oda=ABCDEFGH` olarak çıkar; oyuncu açınca "Odaya
katıl" ekranı kodla gelir.

5. Oyun güncellenince 1. ve 3. adımı tekrarla. §8 kurulduktan sonra buna gerek yok: `birlesik`'e her merge deneme adresine
   çıkar, asıl site tek düğmeyle yayınlanır (§8).

İsteğe bağlı: aktarıcıyı yalnız kendi uygulama adresine açmak (`IZINLI_KOKENLER`). Dikkat: bu ayar başka kökenleri
reddeder: yerel `npm run dev`, yerel ağ sunucusu ve APK'nın kökeni de listede olmalı, yoksa onlarda internet odası
açılmaz. Değer her `wrangler deploy`'da yeniden verilmelidir (verilmezse `wrangler.toml`'daki boş değer, yani "hepsine
açık" geri gelir):

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler deploy --var IZINLI_KOKENLER:https://dice-hex.pages.dev
```

## 7. İşletme

Canlı günlük:

```powershell
npx wrangler tail
```

Kod değişince yeniden dağıt:

```powershell
npx wrangler deploy
```

Durable Object sınıfı yeniden adlandırılırsa ya da silinirse `wrangler.toml`'a yeni bir `[[migrations]]` satırı gerekir;
`OdaNesnesi` adı değişmedikçe gerekmez.

## 8. Otomatik yayın (GitHub Actions; Görev YAYIN-OTO)

`.github/workflows/yayin.yml` iki hedefe yayınlar (Görev SAGLAMLIK):

| Hedef | Ne zaman | Adres (Pages dalı) |
|---|---|---|
| **deneme** | `birlesik`'e her merge, kendiliğinden | `https://deneme.dice-hex.pages.dev` (`deneme`) |
| **asil** | yalnız elle; GECE-TAM-TEST yeşil bitince o tetikler | `https://dice-hex.pages.dev` (`birlesik`, üretim) |

Asıl siteyi yayınlamak: **Actions** → **Yayın (birlesik → Cloudflare)** → **Run workflow** → Branch `birlesik`, hedef `asil`.
`commit` alanına sınanan commit'in 40 haneli özeti yazılırsa tam o commit yayınlanır (sınama sürerken `birlesik`'e başka
birleştirme girse de); boşsa dalın ucu. Aynısı komutla ([GitHub CLI](https://cli.github.com/)):

```powershell
gh workflow run yayin.yml --repo Yavuzakcay/RPG-Battle --ref birlesik -f hedef=asil -f commit=<40 haneli commit>
```

`gh workflow run` kullanılamayan ortamda (bulut oturumu):

```bash
gh api -X POST repos/Yavuzakcay/RPG-Battle/actions/workflows/yayin.yml/dispatches -f ref=birlesik -f 'inputs[hedef]=asil' -f 'inputs[commit]=<40 haneli commit>'
```

Adımlar:

1. `npm run typecheck` + `npm run build` (başarısızsa hiçbir şey yayınlanmaz),
2. sitede duran son 24 saatin eski JS/CSS parçaları yeni yayına katılır (`scripts/eski-parcalar.mjs`, kayıt sitenin
   `parcalar.json`'ı): yayın sırasında açık olan sayfalar parçalarını bulmayı sürdürür. Toplam 18 000 dosyayı geçmez,
   sığmayan en eskiler bırakılır,
3. aktarıcı yalnız **asıl** yayında ve yalnız etkilendiyse (`oda-sunucu-cf/` ya da Worker paketine giren `src/room/` dosyası
   son başarılı asıl yayından bu yana değiştiyse) veya `ODA_PROTOKOL` değiştiyse `wrangler deploy` + `/saglik` denetimi
   (önce sunucu). Aktarıcı tek olduğu için deneme yayını ona dokunmaz; değişmişse uyarı yazar (deneme adresinde internet
   odası o sırada eski aktarıcıyla çalışır). Yine de istenirse elle yayında `sunucu` kutusu,
4. `dist` → Cloudflare Pages `dice-hex`.

PR'lar yayınlamaz. Bir adım başarısızsa sonrakiler çalışmaz; Cloudflare'deki önceki sürüm yerinde kalır (Worker ve Pages
yüklemeleri bütün ya da hiç). Günlük: GitHub → **Actions** → **Yayın (birlesik → Cloudflare)** → çalıştırma; özet sayfanın
altında. Sırlar yalnız GitHub'da, depoya hiçbir şey yazılmaz. **Bu adımları ilk merge'ten önce yap** (yoksa ilk çalıştırma
"sır yok" diye durur; bir şey bozulmaz, sırları ekleyip *Re-run jobs* de).

### 8.1 Cloudflare API token'ı (yalnız Workers ve Pages)

1. Tarayıcıda <https://dash.cloudflare.com/profile/api-tokens> aç (ya da sağ üstte profil simgesi → **My Profile** → soldan
   **API Tokens**).
2. **Create Token** → en altta **Create Custom Token** → **Get started**.
3. **Token name**: `dice-hex-github-yayin`.
4. **Permissions** (ikinci satır için **+ Add more**):
   - `Account` · `Workers Scripts` · `Edit`
   - `Account` · `Cloudflare Pages` · `Edit`
5. **Account Resources**: `Include` · kendi hesabın. **Client IP Address Filtering** boş. **TTL** istersen bitiş tarihi
   (ör. bir yıl sonra; bitince yenisini oluşturup sırrı güncellersin).
6. **Continue to summary** → **Create Token**. Token yalnız bir kez gösterilir: **Copy** ile kopyala, hiçbir dosyaya ya da
   sohbete yapıştırma, doğrudan 8.3'te GitHub'a gir.
7. Hesap kimliği (Account ID): panelde soldan **Workers & Pages** → sağ sütunda **Account ID** → kopyala. Ya da PowerShell:

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler whoami
```

İlk yayında "Authentication error [code: 10000]" çıkarsa token'a üçüncü izin olarak `Account` · `Account Settings` · `Read`
ekle (**API Tokens** → token'ın yanında **⋯** → **Edit**).

### 8.2 Pages projesi var mı?

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler pages project list
```

Listede `dice-hex` yoksa §6'nın 2. adımındaki `pages project create` komutunu çalıştır. Ad farklıysa (ör. `dice-hex-oyun`)
8.4'te `PAGES_PROJE` değişkenine yaz.

### 8.3 GitHub'da "yayin" ortamı ve sırlar

1. <https://github.com/Yavuzakcay/RPG-Battle/settings/environments> → **New environment** → ad `yayin` → **Configure environment**.
2. **Deployment branches and tags** → **No restriction** yerine **Selected branches and tags** → **Add deployment branch or tag
   rule** → `birlesik` → **Add rule**. (Böylece sırlar yalnız `birlesik`'teki iş akışına açılır; başka dala itilen değiştirilmiş
   bir iş akışı onları göremez.)
3. Aynı sayfada **Environment secrets** → **Add environment secret**:
   - Name `CLOUDFLARE_API_TOKEN`, Value: 8.1'deki token → **Add secret**
   - Name `CLOUDFLARE_ACCOUNT_ID`, Value: hesap kimliği → **Add secret**

PowerShell'le de olur ([GitHub CLI](https://cli.github.com/) kuruluysa; değer komut satırına yazılmaz, sorulur):

```powershell
gh auth login
```

```powershell
gh secret set CLOUDFLARE_API_TOKEN --env yayin --repo Yavuzakcay/RPG-Battle
```

```powershell
gh secret set CLOUDFLARE_ACCOUNT_ID --env yayin --repo Yavuzakcay/RPG-Battle
```

(Ortamı yine 1–2. adımlarla tarayıcıdan oluştur; dal kuralı CLI'da yok.)

### 8.4 İsteğe bağlı değişkenler (sır değil)

**Settings** → **Secrets and variables** → **Actions** → **Variables** sekmesi → **New repository variable**:

- `PAGES_PROJE`: Pages proje adı `dice-hex` değilse.
- `IZINLI_KOKENLER`: aktarıcıyı yalnız bu kökenlere açar (§6'daki uyarı geçerli); boşsa herkese açık. Doluysa deneme adresi
  kendiliğinden eklenir.
- `VITE_ODA_BILDIR`, `VITE_ODA_KOSULLAR`: §6'daki bildirim ve kullanım koşulları adresleri (`.env.local`'in Actions karşılığı).
  `VITE_ODA_URL` verilmez; aktarıcı adresi `data/oda-sunucu.json`'dan.

### 8.5 İlk çalıştırma ve denetim

1. **Actions** sekmesi → soldan **Yayın (birlesik → Cloudflare)** → **Run workflow** → Branch `birlesik`, hedef `asil` → ilk seferde
   **Oda aktarıcısını (Worker) değişmemiş olsa da yayınla** kutusunu işaretle → **Run workflow**.
2. Çalıştırma yeşil biterse özet sayfasında aktarıcı kararı ve oyun adresi yazar. Denetim:

```powershell
(Invoke-WebRequest https://dice-hex-oda.dicehex.workers.dev/saglik).Content
```

Tarayıcıda `https://dice-hex.pages.dev` → **Oda kur** → oda → **Çevrimiçi aç**: kodun yanında "İnternet".

3. Kırmızı biterse kırmızı adımı aç, günlüğün sonundaki `::error::` satırı nedeni söyler. Düzeltip yeniden merge et ya da
   **Re-run jobs**. Token'ı yenilemek: 8.1'de yeni token → 8.3'te sırrın yanında kalem simgesi → yeni değer.
