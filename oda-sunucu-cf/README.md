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
  `npx wrangler secret put <AD>` (bugün hiçbir sır gerekmiyor). Worker adresini uygulamaya `.env.local` ile verirsin (git dışı).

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

Dağıtılmış aktarıcıya karşı uçtan uca sınama (hız sınırı adımı atlanır):

```powershell
cd C:\Projeler\RPG-Battle
npx vite-node scripts/oda-cf-e2e.ts -- --url wss://dice-hex-oda.<alt-alan>.workers.dev/oda --hiz-yok
```

## 5. Uygulamayı aktarıcıya bağla

Depo kökünde `.env.local` (git dışı; adresi kendininkiyle değiştir):

```powershell
cd C:\Projeler\RPG-Battle
Set-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_URL=wss://dice-hex-oda.<alt-alan>.workers.dev/oda"
```

İsteğe bağlı (Play kullanıcı içeriği politikası için önerilir): bildirim adresi ve kullanım koşulları sayfası:

```powershell
Add-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_BILDIR=mailto:destek@ornek.com"
Add-Content -Path .env.local -Encoding utf8 -Value "VITE_ODA_KOSULLAR=https://ornek.com/kosullar"
```

```powershell
npm run build
```

Oyuncuların uygulamayı açacağı bir adres gerekir. Aynı hesapta Cloudflare Pages (ücretsiz) ile:

```powershell
npx wrangler pages project create dice-hex --production-branch birlesik
```

```powershell
npx wrangler pages deploy dist --project-name dice-hex
```

Adres `https://dice-hex.pages.dev` gibi olur. Game Master'ın oda panelindeki **Davet bağlantısı** bu adresle
`?oda=ABCDEFGH` olarak çıkar; oyuncu açınca "Odaya katıl" ekranı kodla gelir.

İsteğe bağlı: aktarıcıyı yalnız kendi uygulama adresine aç (adres depoya yazılmaz, dağıtım komutunda verilir):

```powershell
cd C:\Projeler\RPG-Battle\oda-sunucu-cf
npx wrangler deploy --var IZINLI_KOKENLER:https://dice-hex.pages.dev
```

## 6. İşletme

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
