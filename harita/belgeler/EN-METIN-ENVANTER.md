# İngilizce arayüzde Türkçe kalan metinler

Sayım KUCUK-ARTIK-1'de yapıldı (2026-12-25), çeviri KUCUK-ARTIK-2'de. Motorun ürettiği metin Türkçe kalır; İngilizcesini arayüz yazar.

| Kaynak | Durum | Nerede |
|---|---|---|
| Motorun ret ve gerekçe metinleri | çevrildi | `data/neden-metinleri-en.json` `sablon` ve `motor` |
| Ekrana çıkan öbür motor metinleri (günlük notu, etki ve seçenek adı, etiket) | çevrildi | aynı dosya; veri dosyasından gelenler `veri` bölümünde |
| Verisi zaten iki dilde olan adlar (canavar yeteneği, yüzey, nesne, imza) | bağlandı | `src/ui/veriAdlari.ts` aynı kayıttaki İngilizce alanı okur |
| 34 zemin adı | çevrildi | `sablon`; `src/ui/zeminAdi.ts` |
| 143 yadigâr adı ve metni | çevrildi | `data/alt-sinif-yadigar-en.json` |
| Harita adını Türkçe yazan 6 yer | düzeldi | `src/ui/haritaAdi.ts`, `Screens.tsx` |
| Oda kurulumu, Akın ve yolculuk uyarıları (`src/app/setup.ts`, `src/journey/engine.ts`, `src/room/auth.ts`) | çevrildi | `sablon` |
| Dungeondex prospektüs paragrafları (2982 metin, 1020 kayıt, 331.835 karakter) | **sonraya kaldı (kullanıcı)** | dosya dökümü aşağıda |

Kilit testi `src/ui/motorMetin.test.ts`: yeni motor metni çevirisiz eklenirse kırmızı.

## Kalanlar

- Serüven'in ret metinleri (`src/journey/seruven.ts`, `altSinifKapi.ts`, `altSinifYuva.ts`; yaklaşık 110): Serüven menüde gizli, bu işin kapsamında değildi.
- Oyuncu ekranına çıkmayanlar çevrilmedi: geliştirici notları, veri denetimi, test ve araç metinleri (testte `GORUNMEZ`, tarayıcıda `HARIC`).
- Kâğıt bosların adı ("Kızıl Malek") özel ad sayıldı, aynen duruyor.

## Prospektüs dosyaları

| Dosya | Kayıt | Metin | Karakter |
|---|---|---|---|
| `buyu.json` | 339 | 1199 | 150806 |
| `esya-donanim.json` | 80 | 218 | 13524 |
| `esya-sihirli.json` | 319 | 794 | 87286 |
| `esya-silah.json` | 38 | 175 | 22554 |
| `esya-zirh.json` | 12 | 55 | 4068 |
| `feat.json` | 17 | 57 | 5341 |
| `sinif-ozellik.json` | 174 | 399 | 39794 |
| `tur-ozellik.json` | 41 | 85 | 8462 |
