# Alt sınıf yadigârları ve kalan ikon kesimleri (Görev YADIGAR-IKON)

Yalnız görünüm ve bilgi; mekanik, kural sürümü (156) ve kayıt sürümü değişmedi. Etkiler Serüven aşamasında bağlanacak.

## Sayım

| Aile | İkon (256 + 96 px) | Yer | Kesim |
|---|---|---|---|
| Alt sınıf yadigârı | 120 (+ Anka Çemberi'nin meşalesi: depodaki `esya/phoenix-flame-torch.webp`) | `public/esya/yadigar/yadigar-<sınıf>-<alt>.webp` | `node scripts/alt-sinif-yadigar.mjs` |
| İkinci eşya | 7: Hızır Asası, Muhafız Boynuzu, Fetih Sancağı, Dunganga'nın Hasır Sepeti, Paradoks Asası, Paradoks Değneği, Keskin Ezgi Kılıcı | aynı, `-2` / `-3` ekiyle | aynı |
| Wizard asası (yalnız 7. evre) | 15 | `public/esya/yadigar/asa-wizard-<alt>.webp` | aynı |
| Bard çalgısı (yadigâr değil) | 72 = 24 çalgı × 3 görünüm | `public/esya/calgi/calgi-<çalgı>-<1..3>.webp` | aynı |
| Silah ailesi | 84 = 12 aile × 7 evre | `public/esya/<aile>-l<evre>.webp` | `npm run esya-ikon` (`data/katalog-ikon-sayfalar.json`, `silah-*` sayfaları) |

Toplam 298 yeni ikon. Boyut: yadigâr + asa 2,6 MB, çalgı 1,4 MB, silah 1,1 MB (596 webp, toplam 5,1 MB). Görseller açılınca yüklenir; yadigâr verisi ayrı
tembel parçada (≈41 kB), ana parçaya girmez (build: 457 kB / 500 kB).

## Veri ve arayüz

- `data/alt-sinif-yadigar.json`: sınıf → alt sınıf → `subclassRelic` {`ikon`, `ad`, `metin`}, isteğe bağlı `ek` (ikinci eşyalar) ve
  Wizard'da `asa` {`ikon`, `ad`}. Alan adı `yadigar` değil (o bir nadirlik adı).
- `src/ui/yadigar.ts` (okuyucu), `src/ui/YadigarKarti.tsx`: Dungeondex alt sınıf sayfası (asa dahil) ve karakter sihirbazının alt sınıf
  kartı (asa yok; çoklu sınıfta sınıf başına). Altında "Bu eşyanın etkisi Serüven'de açılacak." notu.
- Kesim düzeni `data/yadigar-ikon-sayfalar.json`; ham sayfalar `assets-ham/esya/` altında, depo dışı.

## Eşleme

121 alt sınıfın hepsi tam bir kez eşlendi; eksik yok, çift yok (`src/ui/yadigar.test.tsx` denetler).

## Ayrı işler (açık)

1. **İkonsuz 11 eşya:** 10 İlkel Element Taşı (`primal-elemental-stone-<tür>`) ve düz `boomerang`. Kesim adımları
   `SILAH-AILELERI-KESIM.md`; o zamana dek `data/esya-ikonsuz-izin.json`'da kalırlar.
2. **Çalgı adları:** ud/lavta ayrımı ve klavsen kullanıcı onayı bekliyor; ad değişirse kimlik (`calgi-<ad>-<n>`) oyuna bağlanmadan önce değişmeli.

## Kullanıcı gözüne kalanlar (düzeltilmedi)

- **Çalgı bağlantısı yok:** 72 çalgı ikonu hiçbir oyun kaydına bağlı değil. Adları çizimden ben koydum: lavta, keman, tef, flüt, bağlama, ud,
  duduk, cembe, arp, boru, gayda, pan flüt, sitar, koto, didgeridoo, pikap, gitar, erhu, balalayka, kalimba, klavsen, akordeon, çarklı
  viyola, lir. Emin olunamayanlar: ud/lavta ayrımı, klavsen.
- **Keskin Ezgi Kılıcı** görev metninde yoktu, `yadigar-esleme.json` `ek` listesinde olduğu için kesildi ve ikinci eşya olarak bağlandı.
- **Arp (üç görünüm):** teller yeşil zeminle karıştığı için kısmen silik.
- **Serap asası:** bez şeritlerinde soluk yeşil ton var (çizimden mi, zeminden mi belirsiz).
- **Tütsü Gürzü L6–L7:** duman uçları kısa kaldı.
- **Kolye ve madalyonlarda** zincir/ip ham sayfanın üst kenarında kesik (varoluş, düdük, çekiç, birlik, güvercin).
- **İkonu hâlâ olmayan 11 eşya:** 10 İlkel Element Taşı ve düz `boomerang` (ham klasörde kullanılmayan `bumerang-ikonlari.jpg` var).
- **Kullanılmayan ham sayfa:** `silah-buyuk-kilic-eski.jpg`.
- **Kusur taraması:** `scripts/katalog-ikon-kusur.mjs` serbest dizili (`yerlesim: "bilesen"`) silah sayfalarını ızgara hücresi gibi okuyup
  komşu silahı "parıltı" sayıyor; 84 ikon gözle denetlendi, temiz. `KATALOG-IKON-KUSUR.md` bu yüzden yenilenmedi; düzeltme sayfası üretme.
- **İngilizce arayüz:** yadigâr adı ve metni yalnız Türkçe; "Description available in Turkish only." notu çıkar.
