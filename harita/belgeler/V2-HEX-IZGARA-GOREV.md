# GÖREV: V2-HEX-IZGARA (Taht Salonu, Han İçi, Açık Deniz)

Önce `CLAUDE.md` ve `harita/belgeler/README.md` oku. Hafif doğrulama modu geçerli. Yeni mekanik yok: yalnız mevcut `heights`/`ramps`, irtifa (K71c prizma, K73c su altı), engel/zemin sistemleri kullanılır. Kural sürümü ve kayıt sürümü değişmez; yeni harita verisi eski kayıtları bozmaz.

## Amaç
Gemini ile çizilen üç v2 haritayı oyunda hex ızgarasıyla oynanır hâle getirmek. Üçü de düz üstten bakış değil; ızgara görsele perspektifle oturur (4 köşe noktalı homografi). Elle seçilen köşeler, maske, engel, rampa ve yükseklik verisi JSON'da tutulur.

## Haritalar ve görseller
Kaynaklar `assets-ham/harita-v2/` altında (depo dışı; `npm run harita-gorsel` ile `public/maps/<bolge>/` webp'e):

1. **Kale Taht Salonu** (`yerlesim/kale-taht-salonu-izometrik.jpg`, izometrik, ~2576×1449). Silüetli son hâli Gemini'den gelecek (yuvarlak masadaki parşömende kıta silüeti); gelmeden önce mevcut dosyayla çalış, sonra görseli değiştir, köşeler aynı kalır. Eski düz sürüm `kale-taht-salonu.jpg` kullanılmaz.
2. **Kasaba Hanı içi** (`yerlesim/kasaba-han-ici.jpg`, ~55–65° eğik, düzensiz oda, siyah dış alan). Oda dikdörtgen değil, dış alan maskelenir.
3. **Açık Deniz** (`deniz/deniz-acik-alttan-bakis.jpg`, alttan bakış; ızgara su yüzeyi "tavan" düzleminde). Önizleme: `deniz-acik-alttan-bakis-izgara-onizleme.jpg`.

## Yöntem (tek ortak araç)
`scripts/v2-izgara.py` (ya da TS): girdi harita kimliği + dört köşe + sütun/satır; çıktı hex merkezleri, köşeleri, dahil/hariç maskesi, önizleme PNG.
- Dört köşe görsel pikselinde, `harita/<bolge>/<ad>.json`'da `izgara: { koseler: [[x,y]×4], sutun, satir, yonelim: "duz" }`.
- Hex düz tepeli, odd-q, 21×11 (mevcut). Dikdörtgen ızgara koordinatı `(x,y) ∈ [0,1]²` homografiyle görüntüye; hex'ler perspektifle elmas/yamuk çizilir.
- Hex merkezi maske poligonunun içindeyse oynanabilir; dışı geçilmez, çizilmez (siyah/duvar dışı).
- Hit-test: ekran noktası → ters homografi → hex. Jeton merkezde dik durur (yatay yüzücü hariç, aşağıda), ölçek hex genişliğine göre (perspektifte derinliğe göre küçülür, `MapCamera` sınırları aynı).
- Önizleme çıktısı `harita/<bolge>/onizleme/<ad>-izgara.png`.

## Veri (haritanın JSON'unda)
- `maske`: oynanabilir zemin poligonu (piksel).
- Engel ve alan kutuları poligon olarak: `engeller` (tam engel: sütun, fıçı, duvar bloğu, şömine, bar), `yariEngel` (masa: örtü, geçilmez ama arkası siperli), `rampa` (merdiven basamakları), `yukseklik` (platform seviyeleri).
- Mevcut `heights` (−3..+8) ve `ramps` şeması kullanılır; yükseklik katmanı Game Master anahtarlarıyla (`heightMove` vb.) zaten çalışıyor.
- Zemin harfleri mevcut `terrain` sözlüğünden (taş, ahşap vb.); yeni harf gerekirse `harita/belgeler/terrain-ek.json`.

## Harita bazında kurallar

### Taht Salonu
- Hex'ler: taht podyumu basamakları (yarım daire, ~23 hex) yükseklik **1** (rampa gibi, her yönden çıkılır), taht platformu (~6 hex) yükseklik **2**.
- Sol merdiven (kıvrımlı, arka sol köşe, ~32 hex): aşağıdan yukarıya yükseklik 1→3, rampa; çıkış yukarıdaki sahanlığa. Merdivenin hex'leri duvar boyunca yukarı doğru uzanır (görsel perspektifle); yüksek zemin avantajı yukarıda geçerli. Sahanlıktan öteye geçit YOK (üst kat bu görselde yok): sahanlık dışında kalan devam "bağlantı noktası" notu olarak harita verisine yazılır.
- Sağ merdiven (sağ arka köşe, ~5 hex görünen): alçak merdiven, rampa; devamı görsel dışı, geçit/çıkış noktası olarak işaretlenir.
- Engeller: 6 sütun, 2 mangal, sandık/masa/sıra yığınları, silah rafı, yuvarlak masa; halı zemin farkı yok.
- Kapı: sol ön duvardaki çift kanat kapı çıkış/giriş altıgeni.
- Köşeler kaba (gözle) seçildi: önce mevcut önizleme `taht-yukseklik2.jpg` mantığıyla başla, sonra duvar kenarlarına göre ince ayar yap (sağ ön duvar ve alt köşe görselde kırpık: ızgara yalnız görünen zeminde; kırpık kısım maske dışı).

### Han İçi
- Düzensiz oda: maske poligonu zeminle sınırlı (sağ alt L girinti, sol alt köşe, siyah dış alan dışarıda). Önizleme `han-ici-izgara.jpg` mantığı: 21×11, ~138 oynanabilir hex.
- Tam engel: şömine bloğu, bar tezgâhı ve rafları, 4 kalın direk, sol alttaki fıçı/sandık yığınları, sağ alt fıçılar ve masa, sağ dolap.
- Yarı engel: 5 yuvarlak masa + sol uzun masa (örtü).
- Merdiven (sol üst ahşap merdiven): rampa; çıkılabilir. Yukarıdaki sahanlık görselin üst kenarında yarı kesik: oynanabilir yap, yükseklik **1**, çıkış yalnız merdivenden. Sahanlık hex'leri görselde net seçilmiyorsa Game Master'a "üst kat" notu ver ve kullanıcıya sor (Gemini ile o bölge açık yeniden çizilebilir).
- Kapı: sağ üstteki çift kanat kapı çıkış.

### Açık Deniz (su altı, alttan bakış)
Motor zaten destekliyor (K73c: negatif irtifa = batık, `vertical_move`, nefes, Impeded Weapons; K71c prizma bantları). Yeni mekanik yok.
- Izgara su yüzeyi "tavan" düzleminde: köşeler görseldeki tavan dörtgeninin dört köşesi (önizlemedeki quad `dst=[(5,25),(2475,25),(2000,640),(480,640)]` başlangıç değeri); ≈16×8 hex, daha büyük/yakın hex'ler öne.
- Karakterler **yatay yüzücü** (prone gibi): jeton yatay döner, derinliğe göre aşağı kayar ve kararır (derinlik bandı → ekranda aşağı ofset + koyulaşma; tavanda 0, dipte en çok). Dikey çubuk/halka göstergesi derinliği okutur.
- Hit-test ters homografiyle tavan düzleminde; derinlik seçici ayrı (±5 ft, "☁ Hava" seçicisinin su altı karşılığı).
- Deniz tabanı engelleri (kaya, enkaz) yüzeyde işaretli hex'lerde; "taban" derinliğine bağlı yükseklik.
- Maskelenecek: görsel kenar boşlukları yok (edge to edge); tüm tavan dörtgeni oynanabilir.

## Çıktılar
- `scripts/v2-izgara.*` + `src/map/izgara/` (homografi, hex↔ekran, maske testi; saf, React yok).
- Üç haritanın JSON'larında `izgara` + maske + engel/rampa/yükseklik.
- Üç önizleme PNG (köşe noktaları işaretli, engel/rampa renkli): `harita/<bolge>/onizleme/<ad>-izgara.png`.
- `DECISIONS.md`: köşe seçim yöntemi, kırpık bölgelerin durumu, açık deniz çizim kararları.
- `harita/belgeler/V2-IZGARA.md`: ölçüler (hex sayısı, maske alanı, engel sayısı) ve kalanlar.

## Testler
- Birim: homografi gidiş-dönüş (hex → ekran → hex), maske içi/dışı hex sayısı sabit, 4 köşe sırası.
- Harita yükleme: üç JSON yükleyiciden geçer, `check:harita` kara ekran vermez, görsel webp olarak bulunur.
- Yükseklik: rampa ve yükseklik hex'lerinde `heightMove` yürüyüşü (çıkış maliyeti), yüksek zemin avantajı (K8), Taht/Han merdiven yolları bağlantılı.
- Açık deniz: batık hareket, derinlikle ekran ofseti monoton artar, ters hit-test doğru hex'i verir.
- Görsel test yok (resimler testlere girmez).

## Doğrulama (hafif mod)
`npm run typecheck`, ilgili testler, `npm run build`, `npm run check:harita`, `npm run check:ses`. Tam `npm test` yok. Ekran görüntüsü: üç haritadan birer tane.

## Raporda sor
- Taht Salonu silüetli görsel geldi mi (köşeleri kontrol et).
- Han İçi üst sahanlık net değilse kullanıcıdan karar iste.
- Köşe ince ayarında kullanıcının onayına gerek olan uyumsuzluk varsa önizleme PNG'sini ver.
