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

## Ayrı işler (ikisi de kapandı)

1. **İkonsuz 11 eşya: kapandı (IKONSUZ-11).** 10 İlkel Element Taşı (Sv.3) aynı elementin Sv.3 mühür taşı ikonunu kullanır
   (`ayniGorsel`, kaynak `katalog-imza-03.jpg`); düz `boomerang` `bumerang-ikonlari.jpg`'nin ilk hücresinden. İkonsuz oyun eşyası 0.
2. **Çalgı adları: onaylandı (kullanıcı, 2026-12-18).** Klavsen → Virjinal (`calgi-virjinal-<n>`), diğer 23 ad aynen; tablo aşağıda.

## Çalgı adları (onaylı)

Dosyalar `public/esya/calgi/` (96 px `kucuk/`), her çalgıda 1–3 görünüm.

| Ad | İkon dosyaları |
|---|---|
| Lavta | `calgi-lavta-<1..3>.webp` |
| Keman | `calgi-keman-<1..3>.webp` |
| Tef | `calgi-tef-<1..3>.webp` |
| Flüt | `calgi-flut-<1..3>.webp` |
| Bağlama | `calgi-baglama-<1..3>.webp` |
| Ud | `calgi-ud-<1..3>.webp` |
| Duduk | `calgi-duduk-<1..3>.webp` |
| Cembe | `calgi-cembe-<1..3>.webp` |
| Arp | `calgi-arp-<1..3>.webp` |
| Boru | `calgi-boru-<1..3>.webp` |
| Gayda | `calgi-gayda-<1..3>.webp` |
| Pan flüt | `calgi-pan-flut-<1..3>.webp` |
| Sitar | `calgi-sitar-<1..3>.webp` |
| Koto | `calgi-koto-<1..3>.webp` |
| Didgeridoo | `calgi-didgeridoo-<1..3>.webp` |
| Pikap | `calgi-pikap-<1..3>.webp` |
| Gitar | `calgi-gitar-<1..3>.webp` |
| Erhu | `calgi-erhu-<1..3>.webp` |
| Balalayka | `calgi-balalayka-<1..3>.webp` |
| Kalimba | `calgi-kalimba-<1..3>.webp` |
| Virjinal | `calgi-virjinal-<1..3>.webp` |
| Akordeon | `calgi-akordeon-<1..3>.webp` |
| Çarklı viyola | `calgi-carkli-viyola-<1..3>.webp` |
| Lir | `calgi-lir-<1..3>.webp` |

## Kullanıcı gözüne kalanlar (düzeltilmedi)

- **Çalgı bağlantısı yok:** 72 çalgı ikonu henüz hiçbir oyun kaydına bağlı değil.
- **Keskin Ezgi Kılıcı** görev metninde yoktu, `yadigar-esleme.json` `ek` listesinde olduğu için kesildi ve ikinci eşya olarak bağlandı.
- **Arp (üç görünüm):** teller yeşil zeminle karıştığı için kısmen silik.
- **Serap asası: kapandı (ASA-YENIDEN-RENK).** Serap, Sığınak, Hattat ve Aldatma `wizard-asalar-yeniden-renk.jpg`'den, Uzay Bükme
  `uzay-bukme-asa-birlesik.jpg`'den; eski ikonlar yerelde `assets-ham/esya/_yedek-asa-yeniden-renk-2026-12-19/`.
- **Tütsü Gürzü L6–L7 duman uçları: kapandı (IKON-HARITA-GURZ).** 7 evre dumansız `silah-tutsu-gurzu-v2.jpg`'den; eski sayfa okunmuyor.
- **Harita Asası: değişti (IKON-HARITA-GURZ).** Pusula başlı tek asa (`wizard-asa-harita-pusula.jpg`); 96 px'te sap ince görünür.
- **Kolye ve madalyonlarda** zincir/ip ham sayfanın üst kenarında kesik (varoluş, düdük, çekiç, birlik, güvercin).
- **Kullanılmayan ham sayfa:** `silah-buyuk-kilic-eski.jpg`.
- **Kusur taraması:** `scripts/katalog-ikon-kusur.mjs` serbest dizili (`yerlesim: "bilesen"`) silah sayfalarını ızgara hücresi gibi okuyup
  komşu silahı "parıltı" sayıyor; 84 ikon gözle denetlendi, temiz. `KATALOG-IKON-KUSUR.md` bu yüzden yenilenmedi; düzeltme sayfası üretme.
- **İngilizce arayüz:** yadigâr adı ve metni yalnız Türkçe; "Description available in Turkish only." notu çıkar.
