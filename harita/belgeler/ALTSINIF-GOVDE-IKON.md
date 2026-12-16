# Alt sınıf gövde ikonları (L6/L7)

Üretilir: `python -X utf8 scripts/altsinif-govde-ikon.py` (Görev ALTSINIF-GOVDE-IKON). Kaynak düzeni `data/silah-govde-ikon-esleme.json` `govde`, çıktı `public/esya/govde/` (+ `kucuk/`), oyun verisi `data/govde-ikon.json`.

- Kesilen dosya: 186 (256 px) + 186 (96 px)
- Eşlenen alt sınıf: 92
- Kesim hatası: 0

## Yeşil (pembe) kalıntı ölçümü

`kenar`: kenarın 2 px bandındaki yarı saydam piksellerden zemin kromasına çalanlar; `iç`: ikonun herhangi bir yerinde güçlü zemin rengi. Eşik: kenar > 40 ya da iç > 30.

| Dosya | Sayfa | Kenar | İç |
|---|---|---:|---:|

Eşik altında kalan: 186 / 186

## Bağlanmayan / genel ikonda kalan alt sınıflar

- `barbarian/vahset-yolu` (Kutsal Hiddet Yolu): çizilmedi
- `barbarian/imza_geride_kalan` (Geride Kalanın Yolu): çizilmedi
- `bard/hatip-koleji` (Hatip Koleji): çizilmedi
- `bard/islik-koleji` (Islık Koleji): çizilmedi
- `cleric/demirci-alani` (Demirci Manastırı): çizilmedi
- `druid/circle-of-the-land` (Toprak Çemberi): çizilmedi
- `druid/curuyus-cemberi` (Çürüyüş Çemberi): çizilmedi
- `monk/warrior-of-the-open-hand` (Sadelik Disiplini): çizilmedi (Açık El çizimi eski ada ait)
- `monk/ayyaslik-disiplini` (Diyojen Disiplini): çizilmedi
- `monk/olumsuzluk-disiplini` (Ölümsüzlük Disiplini): çizilmedi
- `monk/imza_bilge` (Yaşlı Bilge Disiplini): çizilmedi
- `paladin/asi-yemin-bozan` (Asi): çizilmedi
- `rogue/taktisyen` (Taktisyen): çizilmedi
- `sorcerer/ceren-urperten` (Ceren Ürperten): çizilmedi
- `sorcerer/ilahi-kan` (İlahi Kan): çizilmedi
- `sorcerer/lanetli` (Lanetli): çizilmedi
- `sorcerer/otonom-evren` (Otonom Evren): çizilmedi
- `sorcerer/titan-kani` (Titan Kanı): çizilmedi
- `sorcerer/imza_dunganga` (Dunganga): çizilmedi
- `warlock/cin` (Cin): çizilmedi
- `warlock/ruhsar` (Ruhsar): çizilmedi
- `warlock/muhterem` (Muhterem): çizilmedi
- `warlock/melek` (Melek): çizilmedi
- `warlock/gulyabani` (Gulyabani): çizilmedi
- `warlock/paradoks` (Paradoks): çizilmedi
- `warlock/hortlak` (Hortlak): çizilmedi
- `warlock/imza_astrolog` (Astrolog): çizilmedi
- `wizard/harp-ogretisi` (Harp Öğretisi): çizilmedi
- `wizard/hattat-ogretisi` (Hattat Öğretisi): çizilmedi

## Kesilip bağlanmayan sütunlar

- govde-barbarian-alt2.jpg sütun 2 (Vahşet): `vahset-yolu` kimliğinin adı artık Kutsal Hiddet Yolu; Kutsal Hiddet genel ikonda kalır (görev listesi)
- govde-monk-alt1.jpg sütun 1 (Açık El): `warrior-of-the-open-hand` kimliğinin adı artık Sadelik Disiplini; Sadelik genel ikonda kalır (görev listesi)
- govde-monk-alt2.jpg sütun 4 (Keskinlik-B): Keskinlik'e A (monk-alt1 sütun 4) bağlandı; B yedek
- govde-fighter-alt3.jpg sütun 3 (İmparator-yedek): İmparator kendi sayfasından (govde-fighter-imparator)
- govde-druid-alt2-uyku-yeni.jpg sütun 3 (siyah-bordo): kullanılmaz
- govde-wizard-koray-savas-modu.jpg sütun 0 (Koray savaş modu): yalnız Serüven için saklanır, oyuna bağlanmaz
