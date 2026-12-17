# Orman açıklığı (ejder haritası) planı

Durum: **plan, kod yok** (2026-12-17). Uygulama kullanıcı onayından sonra ayrı PR'da yapılacak.

## 1. Neden

- Kadim Yeşil (`ancient-green-dragon`) geçici olarak Oduncu Kampı'nda (`orman-oduncu`, 52×28). Bu taşıma V2-KILIT-B2 Orman kaydında (DECISIONS.md)
  "Orman'a kendi ejder haritası yapılınca değişecek" notuyla yapıldı.
- Patika (`orman`, v2 25×12) Gargantuan'ın en küçük ızgarasının (3 ft'te 35×18) altında: motor gövdeyi 37 yerine 19 altıgene kırpar.
  Bu yüzden Yeşil ailesinin Kadim satırı Patika'ya dönemez.
- Orman'ın büyük haritaları (Oduncu Kampı, Orman yolu, Mielikki Gölü) ejder yuvası değil: kulübe, yol, şelale bulmacası. Ejderhanın
  kendi alanı yok.

## 2. Hedef

Yeni v2 harita **Orman açıklığı (ejder yuvası)**. Kimlik önerisi `orman-ejder-acikligi`, dosya tabanı aynı. v1'i yok; Ejder Mezarı
(`col-ejder-mezari`) gibi ızgara dosyasındaki `harita` bloğu ve `yerler` poligonlarıyla derlenir (`derle.ts` `derleYeni`).

- **Boyut:** en az 35×18; öneri **52×28** (Oduncu Kampı ve Mielikki Gölü ile aynı ölçek, 4–6 kişilik parti + Gargantuan + eşlik eden
  düşmanlar için yer). Kesin boyut görselin oranından seçilir (Ejder Mezarı'nda 35×19 böyle seçildi).
- **Gündüz + gece:** Orman paketinin öbür haritaları gibi iki varyant önerilir; tek kadraj (gece `hiza` gerekmesin diye aynı kamera).
  Yalnız gündüz istenirse Ejder Mezarı gibi tek varyant.
- **Düzen (görsel şartnamesi taslağı):**
  - Ortada geniş, düz bir açıklık: Gargantuan gövdesinin (37 altıgen, 7 geniş) iki ayrı yerde durabileceği kadar boş zemin.
  - Açıklığın çevresinde sık orman (`T`/ağaç: engel ve yarı engel), bir iki devrik kütük (kütük siperi `logCover` için `k`), çalılık
    (gizlenme yerleri, `hide`).
  - Yuvanın kendisi: çürümüş dev kök ya da yıkık taş bir sunak, üstünde zehirli sis izi (yalnız görsel; Yeşil ejderin zehri). Yeni
    mekanik **yok**; isterse mevcut gaz yüzeyi (zehir bulutu) Game Master'ca konur.
  - Bir dere ya da sığ bataklık şeridi: sığ su (`w`), derin su yok (yüzemeyen parti yolunu kesmesin).
  - Parti girişi batı ya da güneybatı kenarda (patika ağzı), ejderhanın başlangıcı doğu yarıda; iki bölge arasında yürüme yolu.
- **Yükseklik:** yok ya da tek alçak tümsek (yuva). Uçurum yok (Gargantuan'ın yere inişi sade kalsın).

## 3. Bağlanacak satırlar (karar kullanıcıda)

| Satır | Bugün | Plan |
|---|---|---|
| Kadim Yeşil (`ancient-green-dragon`) Normal + Kolay | Oduncu Kampı (geçici) | Orman açıklığı |
| Yetişkin Yeşil (`adult-green-dragon`) | Patika (25×12, Huge sığıyor) | Değişmez (yalnız kullanıcı isterse) |
| Genç / Yavru Yeşil | Kemik Açıklığı, Patika gecesi | Değişmez |

Uyuyan ejderha varyantı (Volkan'daki gibi `uyuyan-ejderha`) **planın dışında**; istenirse ayrı karar.

## 4. Uygulama adımları (onaydan sonra)

1. Kullanıcı görseli hazırlar (Gemini; `harita/belgeler/gorsel-sartnamesi.md`), ham PNG `assets-ham/harita-v2/orman/`.
2. Izgara dosyası `harita/orman/izgara/orman-ejder-acikligi.json`: `izgara` (4 köşe), `maske`, `engeller`, `yariEngel`, `zemin`
   poligonları, `yerler` (parti ve düşman başlangıç poligonları), `harita` bloğu (`name`/`nameEn`, `environmentId: orman`, `hide`,
   `variants`), `durum: onayli`.
3. Derleme: `npm run v2-derle -- orman-ejder-acikligi --gorsel` (görsel kullanıcıda kalırsa derleme testi Ejder Mezarı gibi yalnız
   "görsel yok" adımını atlar).
4. Bölge listesi (`harita/_ortak/harita-bolgeleri.json`) ve görünen adlar TR/EN; Game Master seçicisinde Orman bölgesinde.
5. Senaryo `data/sim-senaryolar.json` (`orman-ejder`), boss satırı `data/sim-boss.json` `ancient-green-dragon` → yeni senaryo; eski
   ölçüm `bekliyor` listesine gerekçesiyle.
6. Testler: Gargantuan tam gövdeyle (37 altıgen, kırpmasız) kurulur, parti ve ejderha karşılıklı yürüyerek ulaşır
   (`src/sim/ejderBiyom.test.ts` deseni), bölge denetimi (`data/ejder-biyom.json`: yeşil → orman) geçer; `check:harita`.
7. 100 tohum ölçüm (Normal + Kolay), kayıt `bossDengeKaydet`.

## 5. Sürüm

- Yeni harita, v1'i yok, eski kayıtların açtığı bir haritanın yerine geçmiyor: **kural sürümü ve kayıt sürümü değişmez** (Ejder Mezarı
  ile aynı durum).
- Var olan bir haritayı büyütmek (Lav Gölü gibi) seçilirse eski hâl dondurulur ve kural sürümü artar; bu plan onu önermiyor.

## 6. Açık sorular

1. Boyut 52×28 mi, yoksa Ejder Mezarı gibi 35×18–19 mu?
2. Gece varyantı olsun mu?
3. Yetişkin Yeşil de bu haritaya taşınsın mı (Patika'da sığıyor)?
4. Serüven'de bir düğüme bağlansın mı, yoksa yalnız Game Master seçicisi ve sim mi?
