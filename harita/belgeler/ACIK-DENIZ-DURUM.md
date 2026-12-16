# Açık Deniz: durum ve kararlar

**Durum (2026-12-12): ERTELENDİ.** Izgara ve görünüm çalışması `v2-acik-deniz-park` dalında duruyor; ana işte (V2-HARITA-MEKANIK Aşama 2)
bu harita beklenmez, testlerde ve toplu ızgara üretiminde yoktur. Yüzey kuralları yazılmadı.

## Kullanıcı kararları (2026-12-12)

1. **Yassılık 0,40** (su yüzeyi çizgisindeki satır; taban 1,00). Gerekirse 0,25.
2. **Düşmanlar yüzey sıralarına çıkabilir.** Yüzey dokunulmaz bir sığınak değildir.
3. **Batık yaratığın hasarı yarıya indiren kural bu haritada kapalı** (kural sürümü 127'nin yarı hasarı; herkes batıkken savaşı iki kat uzatıyordu).
4. **Yüzey ↔ su altı sınırı iyileştirme ve desteği de keser:** iki yönde de saldırı, hedef alma, iyileştirme ve destek yok.
5. Önceden verilenler: çizginin üstünde 3 oynanabilir yüzey sırası, altında 35×18 su altı; derinlik satırdan (3 ft/satır); yüzeyde nefes sayacı
   sıfırlanır (K73c); jeton en küçük %85; "hareketi azalt"ta dalga yok.

## Kural sürümü

Eski rapor ve notlarda geçen **139 bu işin sürümü değildir**: numara ana dalda başka işe verildi (139 TEMIZLIK-DND, 140 GEM-IMZA-DOGRULA,
141 OMEGA-YUTMA; 142 de alınıyor). Uygulamaya başlarken `data/kural-surumu.json`'a bakılır ve o günkü **bir sonraki boş numara** alınır. 143 boş, hiçbir savaşta kullanılmadı: bu işe ayrılmıştı, iş ertelendiği için boş kaldı ve geri kullanılmaz.

## Dalda hazır olan (yalnız ızgara ve görünüm)

- `harita/deniz/izgara/deniz-acik.json`: 35×21 (`yuzeySatir: 3`), yüzey çizgisi `gorunum.cizgi` (kullanıcının gece görseline çizdiği pembe eğri;
  gündüz görseli aynı kompozisyon), `ustOlcek` 0,40, 132 engel ve 18 yarı engel altıgeni, derin su zemini.
- `src/map/izgara/gorunum.ts`: çizginin kavisini izleyen çizim, dokunma, jeton ölçeği ve yüzey dalgası; mantık ızgarası düz kalır.
- Önizlemeler `harita/deniz/onizleme/deniz-acik-v2-gorunum*` (gece ve gündüz × 0,15 / 0,25 / 0,40): `npm run v2-izgara -- deniz-acik --gorunum`.

## Yapılmayan: beş kural parçası

Bugünkü motorla kurulamadığı ölçüldü (irtifa haritanın satırını bilmiyor; yüzey ile su altı arasında her saldırı serbest).

1. **Batıklık satırdan:** `underwaterCore.ts` `submerged` harita satırını okur; nefes sayacı, sıfırlanma ve boğulma hazır kuralla çalışır. Mercan
   (`x`) altıgeni de su sayılır; çok altıgenli gövdede çapa altıgeni belirler.
2. **Yüzey ↔ su altı sınırı:** `adjacency.ts` `separated` (saldırı, tek hedefli büyü, aura, fırsat saldırısı, yakalama) ve alan etkileri için
   aynı süzgeç; iyileştirme ve destek dahil (karar 4).
3. **Ayrı dalış ve uçuş kapalı:** bu haritada inip çıkmak satır değiştirmektir (Alphazar dalışı ve Dalgıç dahil).
4. **Yapay zekâ nefesi:** nefesi azalınca yüzey sırasına yüzer; sınırın öbür yanındakini hedef saymaz.
5. **Derin su verisi:** `deepWaterLimit` bu haritada varsayılan kapalı; batık yarı hasarı kapatan anahtar (karar 3) da burada.

Sonrası: haritanın oynanır yapılması (savaş ekranına görünüm ve dalga bağlantısı, "hareketi azalt" ayarı, yatay yüzücü jeton).

## Dönüş

Dalı güncel `birlesik` ile birleştir. `src/map/izgara/{model,geometri,dogrula}.ts`, `scripts/v2-izgara.ts` ve `data/v2-izgara.json` Aşama 2'de de
değişiyor; çakışmada iki tarafın alanları birlikte kalır. `durum` alanı ana dalda `ertelendi`; dönüşte `taslak` yapılır.
