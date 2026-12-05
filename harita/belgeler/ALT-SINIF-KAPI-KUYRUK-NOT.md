# ALT-SINIF-KAPI kuyruğu: durum notu (2026-12-05)

Dal `birlesik`. Başta `git status` temizdi: yalnız iki dosya "değişmiş" görünüyordu ama içerikleri aynıydı (yalnız dosya
zamanı farklıydı). `git add` ile dizin tazelendi; içerik değişmedi. Push yapılmadı. Kural sürümü (122) ve savaş motoru
değişmedi. check:harita ve check:ses çalıştırılmadı (kullanıcı kararı 2026-11-30). Tam `npm test` çalıştırılmadı.

| Görev | Durum | Commit |
|---|---|---|
| 1. Alt sınıf zorunlu değil | yapıldı | `821d1477` |
| 2. Kapı şeması ve doğrulayıcı | yapıldı | `86cf732d` |
| 3. Serüven komutu `subclass_gate` → `seruven_subclass` | yapıldı | `c8ac2053` |
| 4. Kapı arayüzü (onay penceresi) | yapıldı | `7b933a96` + `cd5da66e` (4b) |
| 5. Kapı içeriği (121 kapı) | yapıldı | `cdfbd2a0` |

Her görevde typecheck, o görevin testleri ve build yeşil (ana parça 475,95 kB / 500).

## Ayrıntı

1. **Alt sınıf zorunlu değil.**
   - Oluşturucu, kayıt, Game Master ve oda listesi alt sınıfsız karakteri engellemez (`subclassNeeded` ve `mcSubclass`
     sorunları kalktı).
   - Eski kayıtlara varsayılan alt sınıf atayan göç (`migrateSubclasses`) kaldırıldı.
   - Seçicide "Şimdi seçme" seçeneği var.
2. **Kapı şeması ve doğrulayıcı.**
   - Veri `data/alt-sinif-kapilari.json`, kod `src/journey/altSinifKapi.ts`, belge `ALT-SINIF-KAPI-SEMA.md`.
   - Kapı sayısı ve durumu veriden okunur.
   - Yüklenmemiş paket alt sınıfının kapısı görünmez ve açılmaz.
3. **Serüven komutu.**
   - Boş alt sınıftan seçime geçiş yalnız kapıyla olur: eşya envanterde ya da mentor bayrağı açık olmalı.
   - Serüven'de `set_choices` alt sınıfı reddeder.
   - Alt sınıfla Serüven'e giren karakterin kapısı geçilmiş sayılır.
   - Yeni kaynaklar dolu gelir (`currentStatus`).
   - Karakterlerim'de alt sınıf seçimi serbest kalır.
4. **Kapı arayüzü.**
   - Serüven parti çubuğunda "✦ Alt sınıf kapısı" düğmesi ve onay penceresi var ("Kabul et" / "Şimdi değil").
   - 4b düzeltmesi: dikey telefonda pencerenin zemini yoktu ve harita pencerenin üstünde kalıyordu. Pencere artık
     `document.body` altında açılıyor ve kendi zemini var.
   - Ekran görüntüsü: `docs/alt-sinif-kapi/kapi-dikey-telefon.jpg` (375×812). Gerçek veriyle alındı: Fighter "Çift Dikiş",
     kapı eşyası "İkiz İğne".
5. **Kapı içeriği.**
   - 121 kapı: 108 paket + 12 imza + Karadul Çemberi. 63 eşya, 58 mentor.
   - Kapılar 8 Serüven sayfasına 15–16'şar dağıldı.
   - Ad ve cümleler özgün, TR ve EN; paket metni kopyalanmadı.
   - Dağılım ve kimlik listesi `ALT-SINIF-KAPI-TASLAK.md`'de.
   - Yeniçeri (`samuray`), Cuggul Korucusu ve Dalgıç depoda zaten vardı.

## Sorulmadan verilen kararlar (DECISIONS.md'de)

- Eşya kapısında eşya geçişte harcanır; mentor bayrağı kalır.
- Kapı yalnız ilk sınıfın alt sınıfı için açılır.
- Oluşturucu yeni karaktere yine alt sınıf önerir; öneri kaldırılabilir.
- `JOURNEY_VERSION` artırılmadı: yeni olay eklendi, eski kayıtlar aynen açılır.

## Açık kalanlar

- **Çoklu sınıfta ikinci ve üçüncü sınıfın alt sınıfı.** ALT-SINIF-KAPI-6'da kapandı: kapı kapının sınıfına yazar, ek sınıf
  yuvaları (`subclass_slot_open`/`subclass_slot_assign`, `src/journey/altSinifYuva.ts`). Yuva açma yerleri
  (`data/alt-sinif-yuva-yerleri.json`) henüz boş.
- **`src/rules/mc2.test.ts` "eski = yeni" altın testi** bu kuyruktan önce de kırmızıydı (116 fark + 4 yeni anahtar).
  Yeniden üretilmedi.
- **`src/battle/mc6Jeton.test.ts` jeton özeti:** beklenen `a2de287d`, çıkan `4ccbe421` (sayı 9216 aynı).
  - Bu kuyruktan önce de böyleydi. Özet JETON-3-ALT-SINIF B (`0166e73c`) jeton eşlemesini değiştirdiğinden beri tutmuyor
    (Dalgıç'ın kendi jetonu var).
  - Bu kuyruk `avatar.ts`'e, `newCharacter`'a ve jeton verisine dokunmadı.
  - Altın özet güncellenmedi; jeton verisinin sahibi olan görevde `scripts/mc6-jeton-ozet.ts` ile yenilenmeli.
- **Mobil/APK.** Yerel `icerik/` olmadığı için 108 paket alt sınıfının kapısı görünmez; yalnız bizim 13 alt sınıfın kapısı
  çalışır.
- **Kapı eşyaları ve bayraklar dünyaya yerleşmedi.** Kapı eşyasını (`kapi:<id>`) Serüven envanterine ya da mentor bayrağını
  `flags`'e koyan düğüm, dükkân ya da ödül yok; `nerede` alanı yalnız yer bilgisi. Bunlar içerik görevinde bağlanmalı.
