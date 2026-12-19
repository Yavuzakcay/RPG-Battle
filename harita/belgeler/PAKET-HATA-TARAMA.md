# Paket ve imza alt sınıfları: kalıp taraması

Tarih: 2026-12-17. Yalnız rapor: hiçbir veri, kod ya da test değişmedi; ölçüm ve simülasyon yapılmadı, düzeltme önerisi yazılmadı.

## Kapsam ve yöntem

- **Taranan:** `icerik/ek-*.json` içindeki 108 paket alt sınıfı (452 özellik) ve `data/imza.json` içindeki 12 imza alt sınıfı (78 özellik; `eylemler` ve `pasifler` kayıtları özelliğe bağlanarak).
- **Yöntem:** Önce betikle özellik metni (TR) ile ilkel ve eylem verisi karşılaştırıldı: sıklık sözcükleri, okul, hasar türü ve durum adları, kaynak, `turdaBir`, `kosul` alanları. Sonra adaylar elle okundu ve ilgili yorumlayıcı kodu okunarak doğrulandı (`src/battle/paket/index.ts`, `core.ts`, `bag.ts`, `src/content/paket.ts`, `src/battle/imza*.ts`, `src/battle/classLevel.ts`, `src/battle/reduce.ts`).
- **Sınır:** Bulgular kod okumasına dayanır; oyun içinde denenmedi. "Olası" yazılanlar akışın kod okumasıyla çıkarılan sonucudur.
- **Yorumlayıcının ilgili davranışları** (bulguları okurken gerekli):
  - Düğme tetikleri (`eylem`, `bonus`, `serbest`): kaynağı düğmedeki ilk `kaynak` alanlı ilkel belirler. `serbest` hiçbir eylem harcamaz. Kaynağı ve `turdaBir`'i olmayan düğme sınırsız basılır.
  - `turdaBir` anahtarı `tur:sıra`dır (`turnKey`): "turda bir" her yaratığın turunda bir kez demektir, turun başına bir kez değil. Time Stop ek turlarında da yenilenir.
  - `buyuYuvasi` tetiği yalnız "bu komutta slot harcandı" bilgisine bakar. Büyünün okulunu, seviyesini ve hasar türünü bilmez (`index.ts` komut sonu kancası). `oldurunce` tetiği öldürmenin büyüyle mi, silahla mı olduğuna ve mesafeye bakmaz.
  - `kosul` listesinde karanlık ya da loş ışık, ruh veya çağrı varlığı, büyü okulu ve "hedef senden korkuyor" gibi koşullar yok. Bu koşulları söyleyen metinler veride denetlenemiyor.

## En riskli 15 madde

| # | Kalıp | Sınıf / alt sınıf | Özellik | Sv. | Bulgu |
|---|---|---|---|---|---|
| 1 | 3, 4 | Warlock / Paradoks (`paradoks`) | Zaman Durgunluğu (`zaman-durgunlugu`) | 14 | Eylemli `zamanDurdur`, kaynak ve `turdaBir` yok. Ek turda eylem yenilendiği için yeniden kullanılabiliyor. `time_stop` olayı kalan turu sıfırlayıp yeniden yazıyor (`reduce.ts`). Kod okumasına göre sonu gelmeyen ek tur zinciri olası. |
| 2 | 2, 3 | Wizard / Kehanet Öğretisi (`kehanet-ogretisi`) | Uzman Kahin (`uzman-kahin`) | 6 | Metin "Kehanet büyüsü attığında, harcanandan daha düşük seviyeli bir yuva" diyor. Veride `yuvaGeriKazan` + `buyuYuvasi`, `enCokSeviye: 5`; okul ve seviye denetimi yok, kaynak ya da `turdaBir` de yok. Yuva seviyesi `min(5, spellSlots.length)` ile hesaplanıyor ve `spellSlots` her zaman 9 elemanlı. Bu yüzden her slotlu büyü 5. seviye bir yuva geri veriyor (6. seviye Wizard'da da). Verilen yuva bir sonraki büyüyü besliyor: kendini besleyen zincir. |
| 3 | 4, 2 | Warlock / Ruhsar (`ruhsar`) | Pus Firarı (`sisli-kacis`) | 6 | Metin "Hasar alınca Tepkiyle" diyor. Veride `isinlan` `serbest` 60 ft: hasar koşulu yok, tepki harcanmıyor, kaynak ve `turdaBir` yok. Her tur sınırsız bedava 60 ft ışınlanma. Aynı özellikteki görünmezlik de kaynaksız bir eylem. |
| 4 | 4, 2 | Wizard / Anka Öğretisi (`anka-ogretisi`) | Alev Kanatlı Kaçış (`alev-kanatli-kacis`) | 10 | Aynı kalıp: "Hasar alınca Tepkiyle", ama veride `serbest` 30 ft `isinlan`. Sınırsız ve bedava. |
| 5 | 4, 2 | Ranger / Kovancı (`kovanci`) | Sürü Formu (`suru-formu`) | 15 | Aynı kalıp: "Hasar alınca Tepkiyle", ama veride `serbest` 30 ft `isinlan`. Sınırsız ve bedava. |
| 6 | 4 | Ranger / Seyyah (`seyyah`) | Işınlanan Saldırı (`isinlanan-saldiri`) | 11 | `serbest` 10 ft `isinlan`, kaynak ve `turdaBir` yok. Metin bunu "vuruşlardan önce" bağlıyor; veride bu bağ yok, bir turda sınırsız basılıyor. |
| 7 | 2 | Wizard / Anka Öğretisi (`anka-ogretisi`) | Anka Kıyameti (`anka-kiyameti`) | 14 | Metin "Can 0 olunca infilak edersin" diyor. Veride ayrıca kaynaksız bir eylem düğmesi var: 30 ft, 8d6 ateş, DEX kurtulması. 0 can koşulu yok; her tur kullanılabiliyor. |
| 8 | 2 | Bard / Harp Koleji (`harp-koleji`) | Kombinasyon (`kombinasyon`) | 14 | Metin "Büyü attığın tur" diyor. Veride `ekSaldiri` `bonus`, ama `kosul: buyuTurunda` yok (aynı kalıptaki Hokkabaz `savas-buyusu`nda var). Her tur bonus eylemle ek silah saldırısı. |
| 9 | 2 | Ranger / İzci (`izci`) | Iskalamaz Okçu (`iskalamaz-okcu`) | 11 | Metin "Iskaladığı saldırı olursa" diyor. Veride koşulsuz `ekSaldiri` `bonus`: her tur ek saldırı. |
| 10 | 1 | Bard / Arzu Koleji (`arzu-koleji`) | Hükümdar Havası (`hasmet-pelerini`) | 6 | Metin "1 dk boyunca her tur" diyor. Etkinleştirme, süre penceresi ve kaynak tanımlı değil: her savaşta, her bonus eylemle kaynaksız Prone (WIS kurtulması) atılıyor. |
| 11 | 2 | Warlock / Kargışçı (`kargisci`) | Kargış Bağı (`kargis-bagi`) | 1 | Metin "lanetli hedefe 19–20'de kritik" diyor. Veride koşulsuz `kritikAralik: 19`, `isaretli:` koşulu yok. 1. seviyeden her hedefe 19–20 kritik. |
| 12 | 2 | Paladin / Fetih Töresi (`fetih-yemini`) | Korku Aurası (`korku-aurasi`) | 7 | Metin "Senden korkan düşman" diyor. Veride aura 10 ft içindeki bütün düşmanlara tur başı CHA kadar psişik hasar veriyor; Frightened koşulu yok (imza `nightmare`'daki `requires` benzeri alan yok). |
| 13 | 2 | Monk / Karanlık Disiplini (`karanlik-disiplini`) | Gölge Kefen (`golge-pelerini`) | 11 | Metin "Karanlıkta" diyor. Veride kaynaksız eylemle 10 tur görünmezlik; ışık koşulu yok. Aynı kalıp: aynı alt sınıfın `golge-adimi` (6), Lanetli `golge-adimi` (14, 120 ft), Yakamoz `karanlik-adimlari` (6). |
| 14 | 5 | Çoklu sınıf, iki paket alt sınıfı | 42 alt sınıfta 56 özellik (Kalıp 5 tablosu) | — | Torbalar `mergeBags` ile birleşince `altSinif` ilk torbanınki kalıyor. `$lvl`, `$lvl2`, `$lvlYari`, seviye tabloları, `ucus.seviyeEsigi` ve çağrı seviyesi (`paketLevel`) ikinci ve üçüncü sınıfın özelliklerinde ilk sınıfın seviyesini okuyor. |
| 15 | 1 | Wizard / Zamanaltı Öğretisi (`zamanalti-ogretisi`) | Birleşen Yarınlar (`yakinsayan-gelecek`) | 14 | Metin "(Bedel: 1 Yorgunluk)" diyor. Veride `tepki` `zorlaSonuc` 60 ft, kaynaksız ve bedelsiz. Her tur gördüğü bir zarı başarıya çeviriyor. |

## Kalıp 1: Sıklık ya da sınır metinde var, veride yok

| Sınıf / alt sınıf | Özellik | Sv. | Metin | Veri |
|---|---|---|---|---|
| Bard / Arzu Koleji (`arzu-koleji`) | Hükümdar Havası (`hasmet-pelerini`) | 6 | "1 dk boyunca her tur Bonus eylemle…" | Etkinleştirme ya da kaynak yok; her bonus eylemle, her savaşta. |
| Wizard / Zamanaltı Öğretisi (`zamanalti-ogretisi`) | Birleşen Yarınlar (`yakinsayan-gelecek`) | 14 | "Bedel: 1 Yorgunluk" | Bedel ve kaynak yok; yalnız tepki hakkıyla sınırlı. |
| Barbarian / Kutsal Hiddet Yolu (`vahset-yolu`) | Sarsılmaz İnanç (`sarsilmaz-inanc`) | 6 | "öfke başına 1 kez" | `tepki` `zorlaSonuc`, kaynak yok: öfke başına değil, her tur bir kez (tepki). |
| Barbarian / Varis Yolu (`varis-yolu`) | Ata Fısıltısı (`gayba-danisma`) | 10 | "Dinlenme sonrası ilk savaşta" | `savasBasi`, `sure: kalici`: her savaşta. |
| Warlock / Melek (`melek`) | Göklerin Siperi (`goklerin-siperi`) | 10 | "Her dinlenme sonu" | `gecicCan` `savasBasi`: her savaşın başında 30 ft içindeki dostlara. |
| Wizard / Kehanet Öğretisi (`kehanet-ogretisi`) | Kader Mührü (`kader-muhru`) | 2 | "Uzun dinlenmede havuzda 2 adet d20" (14. seviyede `yuce-kahin` ile 3) | `zarMuhru` kaynaksız; saklı zarlar her savaşın başında yeniden atılıyor. |
| Fighter / İmparator (`imza_imparator`) | Ölümsüz Taht (`undying-throne`) | 15 | "Ölecekken bir kez" | `pasifler` `deathWard`, kaynak yok; `withImza` her savaş başında yeniden kuruyor: savaş başına bir kez. |
| Barbarian / Geride Kalanın Yolu (`imza_geride_kalan`) | Küllerden Doğan (`risen-from-ashes`) | 14 | "Ölecekken bir kez" | Aynı: kaynaksız `deathWard`, savaş başına bir kez. |

Kontrol edilip temiz çıkanlar: metinde "uzun/kısa dinlenme" geçen ve kaynağı olan bütün paket özelliklerinde yenilenme metinle uyumlu (çelişki 0). İmza `harpoon` turda bir sınırını `traitTurns` ile, `birds-eye` taşımayı `turdaEnCok` ile uyguluyor.

## Kalıp 2: Metinde okul, hasar türü ya da koşul var, kodda denetlenmiyor

| Sınıf / alt sınıf | Özellik | Sv. | Metindeki koşul | Veride olan |
|---|---|---|---|---|
| Wizard / Kehanet Öğretisi (`kehanet-ogretisi`) | Uzman Kahin (`uzman-kahin`) | 6 | Kehanet büyüsü, harcanandan düşük yuva | Her slotlu büyü → 5. seviye yuva (bkz. ilk 15, #2). |
| Wizard / Sığınak Öğretisi (`siginak-ogretisi`) | Sihir Zırhı (`buyulu-kalkan`) | 2 | Koruma büyüsü atınca | `gecicCan` `savasBasi`: büyüsüz, her savaşta. |
| Wizard / Diriltme Öğretisi (`diriltme-ogretisi`) | Kara Orak (`karanlik-hasat`) | 2 | Büyüyle öldürünce; yuva seviyesi × 2; Nekromansi × 3 | `oldurunce` (her öldürme), miktar `$lvl+$lvl`; okul ve yuva yok. |
| Wizard / Tezahür Öğretisi (`tezahur-ogretisi`) | Kararlı Çağrı (`sarsilmaz-odak`) | 10 | Çağırma büyülerine odaklanmışken | Bütün konsantrasyonlara avantaj. |
| Wizard / Harp Öğretisi (`harp-ogretisi`) | Kudret Birikimi (`guc-deposu`) | 6 | Karşı büyü yaptıkça | `gucDeposu` `olay: buyuYuvasi`: her slotlu büyü. |
| Sorcerer / Alevbaz (`alevbaz`) | Termal İntikal (`termal-intikal`) | 1 | Ateş vurduğunda, hedef karede | `yuzeyOlustur` `buyuYuvasi`: her slotlu büyüde kendi altıgenine; ateş ve hedef yok. |
| Druid / Anka Çemberi (`anka-cemberi`) | Alev Bağı (`alev-bagi`) | 6 | Ruh sahadayken | `buyuDegisimi` fire +1d8 her zaman. |
| Wizard / Anka Öğretisi (`anka-ogretisi`) | Küllerin Şifası (`kullerin-sifasi`) | 6 | Dostun olduğu alana ateş büyüsü atınca, yuva başına | Koşulsuz, kaynaksız `bonus` iyileştirme 1d6+INT, her tur. |
| Wizard / Anka Öğretisi (`anka-ogretisi`) | Anka Kıyameti (`anka-kiyameti`) | 14 | Can 0 olunca | Kaynaksız eylem: 30 ft 8d6 ateş, her tur. |
| Paladin / Fetih Töresi (`fetih-yemini`) | Korku Aurası (`korku-aurasi`) | 7 | Senden korkan düşman | Bütün düşmanlar. |
| Monk / Karanlık Disiplini (`karanlik-disiplini`) | Karanlıkta Sıçrama (`golge-adimi`) | 6 | Loş/karanlık alanda | Koşulsuz `bonus` 60 ft `isinlan`. |
| Monk / Karanlık Disiplini (`karanlik-disiplini`) | Gölge Kefen (`golge-pelerini`) | 11 | Karanlıkta | Koşulsuz, kaynaksız eylemle 10 tur görünmezlik. |
| Sorcerer / Lanetli (`lanetli`) | Gölgeden Gölgeye (`golge-adimi`) | 14 | Loş veya karanlık alandayken | Koşulsuz `bonus` 120 ft `isinlan`. |
| Cleric / Yakamoz Manastırı (`yakamoz-alani`) | Karanlık Yürüyüşü (`karanlik-adimlari`) | 6 | Loş veya karanlık ortamda | Koşulsuz uçuş (kullanım sınırı var). |
| Cleric / Fırtına Manastırı (`firtina-alani`) | Gök Savuruşu (`yildirim-itisi`) | 6 | Şimşek hasarı vurduğun | Her isabette itme (`turdaBir`); hasar türü yok. |
| Bard / Harp Koleji (`harp-koleji`) | Kombinasyon (`kombinasyon`) | 14 | Büyü attığın tur | `buyuTurunda` yok. |
| Bard / Harp Koleji (`harp-koleji`) | Savaş Çığlığı (`savas-cigligi`) | 10 | Silahla vurduğunda | Koşulsuz `bonus` (dostun tepkisiyle saldırı), kaynak yok. |
| Ranger / İzci (`izci`) | Iskalamaz Okçu (`iskalamaz-okcu`) | 11 | Iskaladığı saldırı olursa | Koşulsuz `bonus` ek saldırı. |
| Sorcerer / Paratoner (`paratoner`) | Rüzgar Fısıltısı (`ruzgar-fisiltisi`) | 1 | 1. seviye üstü büyü atınca | `seviyeliBuyuTurunda` yok; koşulsuz `bonus` uçuş. |
| Warlock / Kargışçı (`kargisci`) | Kargış Bağı (`kargis-bagi`) | 1 | Lanetli hedefe | Her hedefe 19–20 kritik. |
| Warlock / Kargışçı (`kargisci`) | Kargış Gölgesi (`lanetli-hayalet`) | 6 | Lanetli düşman ölünce | `cagir` `olenden`, düşman: lanet koşulu yok, kaynaksız eylem. |
| Warlock / Kargışçı (`kargisci`) | Sonsuz Lanet (`sonsuz-lanet`) | 14 | Lanetli ölünce, Tepkiyle | Ölüm koşulu yok; kaynaksız `bonus`. |
| Druid / Çürüyüş Çemberi (`curuyus-cemberi`) | Mantar Zombisi (`mantar-zombisi`) | 6 | Yanında ölen | `olenden` mesafe alanı yok; kaynaksız eylem. |
| Paladin / Biat Töresi (`biat-yemini`) | Hükümdar Çağrısı (`hukumdar-cagrisi`) | 3 | Yarı can altındaki dostlara | 30 ft içindeki bütün dostlar (Channel Divinity ile). |
| Paladin / Biat Töresi (`biat-yemini`) | Dik Duruş (`sarsilmaz-durus`) | 15 | Paralyzed ve Stunned kurtarmaları | Bütün CON ve WIS kurtarmalarına avantaj. |
| Ranger / Avare (`avare`) | Büyüleyici Yanıt (`buyuleyici-yanit`) | 7 | Charmed/Frightened kurtarmaları | Bütün WIS kurtarmalarına avantaj. |
| Wizard / Sığınak Öğretisi (`siginak-ogretisi`) | Muska Sahibi (`buyu-direnci`) | 14 | Büyülere karşı kurtarma | Bütün kurtarmalara avantaj. |
| Druid / Çağrı Çemberi (`cagri-cemberi`) | Bekçi Ruhlar (`koruyucu-ruhlar`) | 10 | Totem aurasının içindeki çağrılanlar | Bütün çağrılanlar, aura koşulu yok. |
| Ranger / Çoban (`coban`) | Efsun Ortaklığı (`buyu-paylasimi`) | 15 | Hayvana | `buyuPaylas`: menzildeki en zayıf dost (çağrı koşulu yok). |
| Rogue / İllüzyonist (`illuzyonist`) | Efsunlu Baskın (`buyulu-pusu`) | 9 | Turdaki ilk büyünde | Her isabette hedefe 1 tur kurtarma dezavantajı. |
| Fighter / Hokkabaz (`hokkabaz`) | Sihir Yarası (`buyu-kirici`) | 10 | Vurduğun hedefe attığın büyüye karşı | Vurulanın bütün kurtarmalarına 1 tur dezavantaj. |
| Monk / Ölümsüzlük Disiplini (`olumsuzluk-disiplini`) | Soğuk Dokunuş (`olum-dokunusu`) | 3 | 5 ft mesafesinde öldürünce | `oldurunce`, mesafe denetimi yok. |
| Cleric / Mezar Manastırı (`mezar-alani`) | Mezarlık Azizi (`mezarlik-azizi`) | 17 | Yakınında düşman ölünce; can zarı kadar | `oldurunce` yalnız kendi komutuyla öldürmede çalışıyor, mesafe denetimi yok; miktar can zarı yerine `$lvl`. |
| Barbarian / Varis Yolu (`varis-yolu`) | Yansıyan Hınç (`celik-ayna`) | 14 | Ruh Kalkanı ile engellediğin hasar kadar, Force | Her yakın dövüş hasarına `karsiVurus` `$lvl`; kalkan bağı yok. |
| Wizard / Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | Hırçın Çekim (`siddetli-cekim`) | 10 | Vurulan veya düşen hedefe, Tepkiyle | Kaynaksız eylem: 60 ft 2d10, koşul yok. |
| Druid / Feza Çemberi (`feza-cemberi`) | Yıldız Falı (`kozmik-alamet`) | 6 | Zar atan hedefe, Tepkiyle | Kaynaksız `bonus` ön güçlendirme. |
| Rogue / Psişik Kirpi (`psisik-hancerler-kirpi`) | Zihin Kesisi (`zihin-yirtici`) | 17 | Bıçakla vurduğunda | Her isabet (`turdaBir`); `saldiriTuru` yok. |
| Druid / Element Çemberi (`element-cemberi`) | Vahşi Darbe (`ilkel-vurus`) | 6 | Hayvan formundaki | `buyuluVurus` her zaman; biçim koşulu yok. |
| Rogue / Kamufle (`kamufle`) | Ruh Belirteci (`ruh-belirteci`) | 9 | Kristal elindeyken | CON kurtarmalarına avantaj her zaman. |
| Rogue / Silahşör (`silahsor`) | Akrobatik Zarafet (`akrobatik-zarafet`) | 13 | Atletizm veya Akrobasi zarına | Bütün kontrollere avantaj. |
| Ranger / Ejder Muhafızı (`ejder-muhafizi`) | Titan Süvarisi (`titan-suvarisi`) | 15 | Ejderha Large boyuta geçer | `boyut` sahibine uygulanıyor (ejderhaya değil). |
| Paladin / Kefaret Töresi (`kefaret-yemini`) | Sulh Habercisi (`baris-elcisi`) | 3 | Radiant olarak geri yansıtır | `yansit` tür alanı yok; gelen hasarın türüyle. |

İmza alt sınıfları: koşullar elle yazılmış kodda denetleniyor (açık gök `openSky`, öfke `actor.rage`, işaretli hedef `yalnizIsaretli`, zıpkın sınırı). Bu kalıpta belirgin bulgu yok.

## Kalıp 3: Kaynak, yuva, eylem ya da tur geri veren veya ekleyen özellikler (zincir ihtimali)

| Sınıf / alt sınıf | Özellik | Sv. | Ne geri veriyor | Kendini tetikleyebilir mi |
|---|---|---|---|---|
| Warlock / Paradoks (`paradoks`) | Zaman Durgunluğu (`zaman-durgunlugu`) | 14 | Ek tur (`time_stop`) | Evet (kod okumasına göre): ek turda eylem yenilenir, düğme kaynaksız, olay kalan turu yeniden yazar. |
| Wizard / Kehanet Öğretisi (`kehanet-ogretisi`) | Uzman Kahin (`uzman-kahin`) | 6 | Her slotlu büyüde 5. seviye yuva | Evet: verilen yuvayla atılan büyü yeni yuva verir. Sayaç tablonun üstüne çıkabiliyor (`slot_created`, `extra` yok). |
| Fighter / Çapkın Kavalye (`capkin-kavalye`) | Gece Nöbeti (`uyanik-muhafiz`) | 18 | `tepkiHakki` `herTur`: her yaratığın turunda tepki | Kendini tetiklemez; tepki hakkını kullanan bütün özelliklerle (ör. `durdurucu-hat` hızı 0) çarpılır. Metinle uyumlu. |
| Wizard / Harp Öğretisi (`harp-ogretisi`) | Kudret Birikimi (`guc-deposu`) | 6 | Her slotlu büyüde güç (en çok 3) | Zincir yok, üst sınır var; tetik metindekinden geniş (Kalıp 2). |
| Fighter / Yeniçeri (`samuray`) | Ulufe (`yorulmaz-ruh-hizli-hamle`) | 10 | Savaş başında Gülbank +1 (en çok 1) | Hayır. |
| Fighter / Şahin Gözlü (`sahin-gozlu`) | Dolu Sadak (`tukenmez-sadak`) | 15 | Savaş başında `buyu-oku` +1 | Hayır. Not: `enCok` yok, üst sınır savaş başındaki değer (`kaynakBas`), bu yüzden kod okumasına göre hiç artış vermiyor (kalıp dışı gözlem). |
| Bard / Hatip Koleji (`hatip-koleji`) | Boşa Gitmeyen Esin (`kusursuz-ilham`) | 6 | Başarısız ilham zarı dostta kalır | Zincir yok (zar ancak başarıda harcanır). |
| Bard / Akrobat Koleji (`akrobat-koleji`) | Zirve Raksı (`usta-gosterisi`) | 14 | Havuz boşken kaynaksız d6 ilham | Kaynaksız, sınırsız (metinle uyumlu). |
| Fighter / Ninja (`ninja`) | Keskinleşen Zarlar (`gelismis-zarlar`) / Usta Hamle (`ustun-taktik`) | 10 / 18 | `zarHavuzu` `savasBasiEnAz` 1 / 2 | Hayır; her savaş başı tabana çeker. |
| Bard / Harp Koleji (`harp-koleji`) | Savaş Çığlığı (`savas-cigligi`) | 10 | Dosta saldırı (dostun tepkisiyle) | Kendini tetiklemez; kaynaksız ve koşulsuz (Kalıp 2). |
| Fighter / İmparator (`imza_imparator`) | Buyruk, Ferman (`decree`, `edict`) | 3 / 10 | Dosta saldırı / ek eylem | Hayır; ikisi de kaynaklı (`imzaBuyruk`, `imzaFerman`). |

`oldurunce` ile ek saldırı ya da kaynak veren paket ilkeli yok; komut sonu kancası tek geçişli olduğu için bir komut içinde öldürme zinciri oluşmuyor.

## Kalıp 4: Kaynaksız ve turda bir sınırsız bedava tepki ya da eylem veren özellikler

| Sınıf / alt sınıf | Özellik | Sv. | Ne veriyor |
|---|---|---|---|
| Warlock / Ruhsar (`ruhsar`) | Pus Firarı (`sisli-kacis`) | 6 | `serbest` 60 ft ışınlanma, sınırsız, hiçbir eylem harcamaz (metin: tepkiyle, hasar alınca). |
| Wizard / Anka Öğretisi (`anka-ogretisi`) | Alev Kanatlı Kaçış (`alev-kanatli-kacis`) | 10 | `serbest` 30 ft ışınlanma, sınırsız (metin: tepkiyle, hasar alınca). |
| Ranger / Kovancı (`kovanci`) | Sürü Formu (`suru-formu`) | 15 | `serbest` 30 ft ışınlanma, sınırsız (metin: tepkiyle, hasar alınca). |
| Ranger / Seyyah (`seyyah`) | Işınlanan Saldırı (`isinlanan-saldiri`) | 11 | `serbest` 10 ft ışınlanma, sınırsız. |
| Warlock / Paradoks (`paradoks`) | Zaman Durgunluğu (`zaman-durgunlugu`) | 14 | Kaynaksız eylemle ek tur; ek turda yeniden (Kalıp 3). |
| Fighter / Çapkın Kavalye (`capkin-kavalye`) | Gece Nöbeti (`uyanik-muhafiz`) | 18 | Her yaratığın turunda bir tepki, kaynaksız (metinle uyumlu). |
| Druid / Çağrı Çemberi (`cagri-cemberi`) | Vefalı Nöbetçiler (`sadik-muhafizlar`) | 14 | Her 0 cana düşüşte 4 koruyucu hayvan (10 tur); kaynak ve sınır yok. |

Tepki harcamadan karşılık veren otomatik tetikli (`hasarAlinca`, `yakinVuruldum`, `iskalandim`…) bir paket ilkeli bulunmadı. `firsatSaldirisi` (Çapkın Kavalye `durdurucu-hat`) tasarım gereği ayrı tepki harcamıyor; fırsat saldırısının tepkisine bağlı.

## Kalıp 5: Çoklu sınıfta yanlış sınıfın seviyesini okuyabilecekler

**Kod yolu:**

- `paketLevel(c) = levelIn(c, c.paket.altSinif)` (`src/battle/paket/core.ts`). Tek paket alt sınıfında doğru sınıf seviyesi okunuyor (`classLevels` alt sınıf kimliğini de tutuyor).
- Çoklu sınıfta her sınıfın torbası `views.map(paketBag).reduce(mergeBags)` ile birleşiyor (`src/battle/create.ts`). `mergeBags` (`src/battle/paket/bag.ts`) `altSinif`'i ilk torbadan alıyor. Sonuç: ikinci ve üçüncü sınıfın paket özelliklerinde `$lvl`, `$lvl2`, `$lvlYari`, seviye tablosu (`{"3": …, "11": …}`), `ucus.seviyeEsigi` ve çağrı seviyesi ilk sınıfın seviyesiyle hesaplanıyor.
- Etkilenme koşulu: karakterde iki ya da üç paket alt sınıfı olmalı (SRD'nin 12 alt sınıfı da AS2'den beri pakette), ve ilk sınıfın alt sınıfının o seviyede en az bir ilkelli özelliği olmalı. İlkelsiz torba `undefined` döner ve devreye girmez.
- Kaynak sayıları bu kusurdan etkilenmiyor: `kaynak` tanımı sınıf kaynakları tablosuna `feature: "<sınıf>/<alt sınıf>:<özellik>"` ile yazılıyor ve `resourceLevel` doğru sınıfı buluyor.

**Seviye formülü kullanan paket özellikleri** (bu sınıf ikinci ya da üçüncü sınıfsa risk altında; 42 alt sınıf, 56 özellik):

| Sınıf / alt sınıf | Özellik (sv.; kullanım) |
|---|---|
| Barbarian / `varis-yolu` | `ruhani-kalkan` (6; tepki, tablo), `celik-ayna` (14; tepki, `$lvl`) |
| Barbarian / `element-yolu` | `element-alani` (14; tepki, `$lvl`) |
| Barbarian / `vahset-yolu` | `kutsal-gazap-dirilis` (3; ekHasar, tablo) |
| Bard / `varolus-koleji` | `melodi-muhafizi` (6; çağrı seviyesi) |
| Bard / `agit-koleji` | `yitik-ruhun-cagrisi` (3; çağrı), `ruh-yankisi` (6; yüzey `$lvl`), `ote-agiti` (14; çağrı) |
| Bard / `islik-koleji` | `zihinsel-kesik` (3; ekHasar, tablo) |
| Cleric / `demirci-alani` | `ilahi-koz` (8; ekHasar, tablo) |
| Cleric / `firtina-alani` | `ilahi-vurus` (8; ekHasar, tablo) |
| Cleric / `aydin-alani` | `safak-patlamasi` (2; hasar `$lvl`) |
| Cleric / `yakamoz-alani` | `alacakaranlik-siginagi` (2; aura `$lvl`), `ilahi-vurus` (8; tablo) |
| Cleric / `mezar-alani` | `yasam-dongusu` (1; iyileştirme `$lvl`), `mezarlik-azizi` (17; iyileştirme `$lvl`) |
| Cleric / `savas-alani` | `ilahi-vurus` (8; ekHasar, tablo) |
| Druid / `cagri-cemberi` | `ruh-totemi` (2; geçici can `$lvl`), `sadik-muhafizlar` (14; çağrı) |
| Druid / `anka-cemberi` | `kozun-sifasi` (10; yüzey `$lvl`) |
| Druid / `element-cemberi` | `savas-donusumu` (2; biçim `$lvl`) |
| Druid / `curuyus-cemberi` | `spor-halesi` (2; biçim `$lvl`), `mantar-zombisi` (6; çağrı) |
| Fighter / `hissi-kablel` | `psiyonik-guc` (3; ekHasar, tablo) |
| Fighter / `pehlivan` | `run-ustaligi-dev-heybeti` (3; boyut, tablo) |
| Fighter / `ninja` | `savas-manevralari` (3; ekHasar, tablo), `gelismis-zarlar` (10; zarHavuzu, tablo) |
| Fighter / `cift-dikis` | `yanki-cagrimi` (3; çağrı), `cift-golge` (18; çağrı) |
| Fighter / `samuray` | `savasci-ruhu` (3; geçici can, tablo) |
| Fighter / `sancaktar` | `ilham-veren-can` (3; iyileştirme `$lvl`) |
| Monk / `olumsuzluk-disiplini` | `olum-dokunusu` (3; geçici can `$lvl`) |
| Paladin / `biat-yemini` | `sadakat-aurasi` (7; tepki `$lvl`) |
| Paladin / `zafer-yemini` | `ilham-veren-vurus` (3; geçici can `$lvl`) |
| Paladin / `kefaret-yemini` | `koruyucu-yenilenme` (15; iyileştirme, tablo) |
| Ranger / `coban` | `sadik-yoldas` (3; çağrı) |
| Ranger / `seyyah` | `boyut-buyusu-isinlanma-vurusu` (3; ekHasar, tablo) |
| Ranger / `avare` | `peri-muttefikleri` (11; çağrı) |
| Ranger / `ejder-muhafizi` | `ejderha-yoldasi` (3; çağrı) |
| Sorcerer / `ilahi-kan` | `mucizevi-yenilenme` (18; iyileştirme `$lvl`) |
| Sorcerer / `lanetli` | `ugursuzluk-tazisi` (6; çağrı) |
| Sorcerer / `paratoner` | `firtina-misillemesi` (14; tepki `$lvl`) |
| Sorcerer / `alevbaz` | `termal-intikal` (1; yüzey `$lvl`), `kul-zirhi-ates-bukucu` (6; geçici can `$lvl`), `basinc-bosalimi-havale` (14; tepki `$lvl`) |
| Sorcerer / `titan-kani` | `tektonik-yogunluk` (1; `canArtisi` `$lvl`) |
| Warlock / `kargisci` | `lanetli-hayalet` (6; çağrı) |
| Warlock / `kraken` | `koruyucu-dokunac` (6; tepki, tablo) |
| Warlock / `melek` | `goklerin-siperi` (10; geçici can `$lvl`) |
| Warlock / `gulyabani` | `dehset-sureti` (1; biçim `$lvl`) |
| Warlock / `hortlak` | `yeniden-dogus` (6; ölüm zarı `$lvl`), `kopmaz-beden` (14; iyileştirme `$lvl`) |
| Wizard / `siginak-ogretisi` | `buyulu-kalkan` (2; geçici can `$lvl`), `kalkan-aktarimi` (6; tepki `$lvl`) |
| Wizard / `diriltme-ogretisi` | `karanlik-hasat` (2; iyileştirme `$lvl`), `olumsuz-ordusu` (6; çağrıyı güçlendirme `$lvl`) |

**Aynı kalıbın iki yan bulgusu:**

| Yer | Bulgu |
|---|---|
| İki imza alt sınıfı (çoklu sınıf) | `create.ts` savaşçıya yalnız ilk imza alt sınıfını yazıyor (`views.find`). `imzaPasifler` `p.sinif === c.imza` ile süzüyor ve `imzaLevel` `c.imza`'yı okuyor. İkinci imza alt sınıfının eylem düğmeleri `imzaFeatures` ile ekleniyor, ama pasifleri yüklenmiyor ve seviye formülleri ilk imzanın sınıf seviyesini okuyor. |
| Cleric + Paladin çoklu sınıf | Channel Divinity sınıf başına `channelDivinity@cleric` / `channelDivinity@paladin` diye ayrılıyor (`mcImpl.renames`). Paket ilkelleri `kaynak.id: "channelDivinity"` istiyor ve `resKey` bunu çevirmiyor, bu yüzden kod okumasına göre düğme hiç ödeyemiyor. Etkilenen 9 özellik: Cleric `aydin-alani/safak-patlamasi` (2), `savas-alani/kesin-vurus` (2), `savas-alani/savas-tanrisinin-lutfu` (6), `yakamoz-alani/alacakaranlik-siginagi` (2); Paladin `antik-yemin/doganin-gazabi`, `asi-yemin-bozan/olumsuzu-yonet-dehset`, `biat-yemini/hukumdar-cagrisi`, `fetih-yemini/dehset-vurusu`, `intikam-yemini/dusman-yemini` (hepsi 3). |

## Kalıp dışı gözlemler (tarama sırasında görülen, beş kalıba girmeyen)

| Sınıf / alt sınıf | Özellik | Sv. | Gözlem |
|---|---|---|---|
| Wizard / Zamanaltı Öğretisi (`zamanalti-ogretisi`) | Vakit Kaydırma (`zamansal-kayma`) | 2 | Metin "yeniden attırırsın" diyor. Veride `zorlaSonuc` `basarisiz` `kim: dusman`: kaynaksız tepkiyle düşmanın testi doğrudan başarısız. |
| Rogue / Silahşör (`silahsor`) | Kılıç Hocası (`usta-duellocu`) | 17 | Metin "Avantajla yeniden atarsın" diyor; veride `zorlaSonuc` doğrudan başarı, kaynaksız. |
| Paladin / Zafer Töresi (`zafer-yemini`) | Dillere Destan (`yasayan-efsane`) | 20 | Kaynaksız `zorlaSonuc` doğrudan başarı. |
| Cleric / Aydın Manastırı (`aydin-alani`) | Kör Eden Parıltı (`kor-eden-parilti`), Koruyucu Hale (`koruyucu-hale`) | 1 / 6 | Metin "dezavantajlı attırırsın" diyor; veride `iskalat` (isabet ıskaya döner), kaynaksız. |
| Ranger / İzci (`izci`) | Karanlık Geçiş (`golge-siyrilmasi`) | 15 | Metin "dezavantaj" diyor; veride `iskalat`, kaynaksız. |
| Warlock / Muhterem (`muhterem`) | Psişik Kalkan (`psisik-kalkan`) | 6 | Metin "Dezavantaj" diyor; veride `iskalat`, kaynaksız. |
| Monk / Işık Disiplini (`isik-disiplini`) | Işık Zırhı (`gunes-kalkani`) | 17 | Metin "Tepkisiz" diyor; veride `tepki` (tepki harcıyor). |
| Fighter / Şahin Gözlü (`sahin-gozlu`) | Dolu Sadak (`tukenmez-sadak`) | 15 | `kaynakYenile` `enCok`suz; üst sınır savaş başındaki değer olduğundan kod okumasına göre hiç artış vermiyor. |
| Çeşitli | Kaynaksız eylem/bonus düğmeleri (metinde sınır yok, bu yüzden Kalıp 1'e alınmadı) | — | Monk `olumsuzluk-disiplini/korku-aurasi` (6; 30 ft Frightened 3 tur), Wizard `aldatma-ogretisi/hipnotik-bakis` (2; Incapacitated), `zamanalti-ogretisi/anlik-durgunluk` (6; Incapacitated), `serap-ogretisi/zihin-karisikligi` (6; Stunned), Warlock `ruhsar/karanlik-hezeyan` (14; Blinded + Frightened 10 tur), Rogue `psisik-hancerler-kirpi/psiyonik-perde` (13; savaş boyu, saldırınca bozulmayan görünmezlik), Paladin `fetih-yemini/demir-hukumdar` (20; bütün hasarlara direnç 10 tur), `asi-yemin-bozan/dehset-lordu` (20; 4d10 aura 10 tur), Wizard `kilic-sarkisi-ogretisi/kilic-sarkisi` (2; AC + INT biçimi), Barbarian `ilkelligin-yolu/endemik-ofke` (10; 2d12, öfkede), Bard `agit-koleji/ote-agiti` (14; 3 zombi). |
