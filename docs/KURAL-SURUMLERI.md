# Kural sürümü geçmişi

Eski CLAUDE.md'deki tek "Kural sürümü" satırının aynen, sürüm başına bölünmüş hâli (parçalar sırayla birleştirilince eski satır çıkar). Yeni sürüm en üste `## Sürüm N` başlığıyla eklenir. Notu kısa tutulmuş eski sürümler (80–82, 117–119 …) `data/kural-surumu.json`'dadır.

## Satır başı

- **Kural sürümü** (`src/battle/ruleVersion.ts`, `data/kural-surumu.json`; Kuyruk 16 K16E): savaş durumunda `kuralSurumu` (yoksa 1: eski kayıt/replay eski kurallar); yeni savaş güncel sürüm (234; 

## Sürüm 234

234 Görev ELDIVEN-AILESI (`src/battle/eldivenSurum.ts` `ELDIVEN_VERSION`; DECISIONS.md ELDIVEN-AILESI): dövüş eldiveni ailesi `starhunger-gauntlet`. Kurulumda etkin eldivenin bonusu `unarmed-strike` seçeneğine ve `bonusStrike`'a, taşı `unarmed-strike`'a bağlı isabet ekine yazılır (`create.ts` `eldivenli`, `src/battle/eldiven.ts` `eldivenKur`; savaşçıda `eldiven`). Toplanmama: `eldivenUstu` (sabit bonus: `p136.ts`, `itemAttackPlus`), `eldivenEkZari` (`ekHasar`), `eldivenEkleri` (isabet ekleri). Biçimde `bonusStrike` eldivensiz hâline döner (`reduce.ts` `shape_changed`). Eldiven yoksa 234 = 233; 233 ve altı savaş aynen (`startBattle` `eldivensiz`). Testler `src/battle/eldiven.test.ts`.

## Sürüm 233

233 Görev EMMARE-KAMILE (`src/battle/nefsSurum.ts` `NEFS_VERSION`; DECISIONS.md EMMARE-KAMILE): iki CR 40 varlık (veri `scripts/yeni-canavarlar.mjs` + `scripts/lib/yeni-imza.mjs` `EMMARE_GUC`/`KAMILE_GUC` → `YeniOzel.nefs`). Durum tek süren etkide (`ActiveEffect.nefs`: geçilen eşik, kabul sayısı, çıplak ruh, reddedenler); açık güç hesabı ve etkinin aura/zar/AC/Sanctuary parçaları `nefsCore.ts`, kancalar `nefs.ts` (tur başı güçleri ve Teklif, komut sonu eşik/ruh/Rafet/çözülme, en sonda Semiz ve Haris). Can 1'in altına inmez: `damageEffects` ve reducer `nefsTut`. Yeni pasif aura `speedHalf` (`auraHizYari`), yeni istem tetiği `offer` (yapay zekâ hep reddeder). Kayıt sürümü değişmedi. Bu iki varlık yoksa 233 = 232; 

## Sürüm 232

232 Görev KOZMIK-BESLI (src/battle/kozmik5Surum.ts KOZMIK5_VERSION; motor src/battle/kozmik5.ts): beş yeni boss: The Grave Moon (iyileşme yarıya, iskelet kaldırma, yarı canda Ay Yağmuru), The Nightcoil (yarı canda gözler açılır: saklanılamaz, tur başında korku, Frightened hedefe ek Psychic), The False Dawn (Fener Işığı'yla güvenli zorlama yürüyüşü, ikinci biçimde Yalancı Tan), The Null Prism (30 ft'te tepki yok, Counterspell, yarı canda AC -3 ve bir saldırı fazla), The Shroudworm Host (yutma, koku, yarı canda iki sürü). 231 ve altı savaş aynen. Testler `src/battle/kozmik232.test.ts`; DECISIONS.md KOZMIK-BESLI.

## Sürüm 231

231 Görev ASTROLOG-BURC (`src/battle/burcSurum.ts` `BURC_VERSION`; DECISIONS.md ASTROLOG-BURC): Astrolog'un (Warlock `imza_astrolog`) 3. seviye Burç Ruhu: 12 burç (`data/burclar.json`, `src/rules/burc.ts`, `src/battle/burc.ts`; savaşçıda `burc`, etkiler `imza:burc/<id>` reducer sonunda `syncBurc`). Koç ve Boğa savaş başında (`burcBaslat`), Başak `virgo-heal`, Akrep `hitExtras`, Yay saldırı zarı, Kova Yardım. Göksel Uyanış'ın ek hasarı büyü saldırısında da turda bir (`buyuIsareti`). 230 ve altında `burc` savaş başında silinir. Testler `src/battle/burc.test.ts`.

## Sürüm 230

230 Görev KOZMIK-IKI (`src/battle/kozmikSurum.ts` `KOZMIK_VERSION`; DECISIONS.md KOZMIK-IKI): Glargin ve Biçimlenemeyen Sima (+ Sima Parçası; veri `scripts/yeni-canavarlar.mjs` + `scripts/lib/yeni-imza.mjs`): Açlık `YeniOzel.aclik` (`yeniImza.ts`, `registerCommandEnd(h, true)`: öbür komut sonu kancalarından sonra), A2 ekinde `effectSave`/`enCok` (`ridersA2.ts`), faz çağrısında `dagilir` (`katalog109Faz.ts`), kayıtta `suzulme: { ft }` (`suzulmeCore.ts` `kayittanSuzul`, savaşçıda `suzulur`), Corrosive Form yalnız büyüsüz silah (`magicalOption`); görünüm: can çubuğu figürün altında `data/jeton-figur.json` `olcu.cubukAltta`; testler `src/battle/kozmik230.test.ts`; 

## Sürüm 229

229 Görev GLARGIN-MIDE (`src/battle/mideSurum.ts` `MIDE_VERSION`; DECISIONS.md GLARGIN-MIDE): Glargin'in midesinde bağışıklık ve direnç mide hesabından önce (`src/battle/glarginProfil.ts`, kayıt yaprağı `mideKanca.ts`: büyünün hasar türleri ve durumları kendi verisinden, sorgu `profileIn` + `immuneTo` + `wardedFrom`; bütün parçaları bağışık büyü 0 yer, kalan türlerin hepsine dirençli yarı yer; tanınmayan alan "başka etki" sayılır), 6. seviyede Geğirti (`belch`); aynı sürümde: sürdürülen büyü etiketle değil adıyla tanınır (Call Lightning), 0 HP'de mide çalışmaz, Aç El zarı Warlock seviyesiyle ve ellere göre (`glarginCore.acElGuncel`; `ellerBos`: elde tutulan silah ve takılı kalkan yok; küçük asa, yan silah yerindeki aile silahı, Katlanır Kalkan ve `data/weapons.json` `bosEl` silahı el doldurmaz; Glargin'e donanım ana silah önermez, küçük asa ve Katlanır Kalkan verir, `alt-sinif-esya.json` `bosEller`), Dans Koleji (Finesse Martial yakın dövüş yetkinliği, savaşa 1 Ritim, yürümeyen tur 1 düşürür, 6'da Extra Attack), Gerçek Suret 8d10; eski savaşçıda `CharacterSheet.uc229Eski`; testler `src/battle/glarginMide.test.ts`, `glarginEk.test.ts`, regresyon `src/sim/mide229Regresyon.test.ts` (Glargin yoksa 229 = 228; Dans ve Binbir Suret yoksa da), ölçüm `npx vite-node src/sim/glarginOlcumRun.ts -- 100`; 

## Sürüm 228

228 Görev UC-ALT-SINIF (`src/battle/ucAltSinifSurum.ts` `UC_VERSION`; "Üç yeni alt sınıf" satırı; ayrıca Frostcrescent Greatsword'un yavaşlatması yalnız Ayaz Hilali atışında, ilkelde `s228`); 

## Sürüm 227

227 Görev BICIM-KALAN (`src/battle/bicim227Surum.ts` `BICIM227_VERSION`; DECISIONS.md): füzyon biçiminin yüzme hızı (`druid.ts` `bicimYuzmeFt`), Dev Sivrisinek biçimindeki oyuncunun Proboscis'i yapışır (`features.ts` + `attach.ts`; biçim bitince ayrılır), katalog canavarının Polymorph sınırı kendi CR'si (`polymorphLimit`); arayüz (sürümsüz) Polymorph ailesinde biçim seçici `src/ui/PolymorphSecici.tsx` (komutta `choice`); testler `src/battle/bicim227.test.ts`, regresyon `src/sim/bicim227Regresyon.test.ts`; 

## Sürüm 226

226 Görev ZEMIN-SRD-2 (`src/battle/zemin226Surum.ts` `ZEMIN226_VERSION`, yardımcılar `zemin226.ts`, veri `data/zemin-zorlu.json`; DECISIONS.md): masa/varil/sandık yalnız kendi boyundaki ve küçük yaratığa zorlu, 20° ve üstü rampa zorlu (`map.dikRampa`; ızgarada `rampa[].tur: basamak` hep normal; bugün dik rampalı harita yok), fırtınada uçuş iki kat değil, Yağmur alevin hepsini + mangal ve kazanı söndürür, kum fırtınası Algı dezavantajı (`yogunYagis`); testler `src/battle/zemin226.test.ts`, regresyon `src/sim/zemin226Regresyon.test.ts`; 

## Sürüm 225

225 Görev ZEMIN-SRD (`src/battle/zemin225Surum.ts` `ZEMIN225_VERSION`; karşılaştırma `harita/belgeler/ZEMIN-SRD.md`, DECISIONS.md ZEMIN-SRD): buz, kum tepesi `d` ve yeni derin kum `D` zorlu (224 ve altı `ESKI_ZEMIN_224`), buzda DEX save turda bir ve tur başında, şiddetli rüzgâr (`maprules.ts` `siddetliRuzgar`; `ruzgar225.ts`), yoğun yağış (`yogunYagis`), ince buz Large+, sıcakta orta/ağır zırh dezavantajlı, ırk yurdu (`data/biyom.json` `yurt`/`turYurdu`, `biyom.ts` `yurtOf`/`zemineAlisik`, etkide `yurt`; biçim değiştirmişken yok); dokuz Buzul/Çöl v2 haritasında `q`/`d`/`D` işaretli, eski hâl `<kimlik>.s224.harita.json`; testler `src/battle/zemin225.test.ts`, regresyon `src/sim/zemin225Regresyon.test.ts` (225 = 224: Kale, Mağara); 224; 

## Sürüm 224

224 Görev BIYOM-BINEK (`src/battle/biyom224Surum.ts` `BIYOM224_VERSION`; veri `data/biyom.json`): biyom alışkanlığı `src/battle/biyom.ts` (`iceWalker`/`normalTiles`/`karYurur`/`batmaz`), lav canlıları (`yuzer`/`yurur`/`dayanir`): lava gelmenin tek denetimi `src/battle/lav.ts` `lavSonucu` (kıyılı lav 10d10 + kıyı, kıyısız ölüm, ateşe bağışık kıyıya çıkar ya da saplanır `lavSaplanma`, `saplandi`; yeni yol eklerken `lavaGeldi`/`lavCleanup` kullan), eğitimli liste `egitimli224`; eyer görünümü canavar kaydında `eyerli` (`src/ui/binekGorsel.ts`); testler `src/battle/lav224.test.ts`, `src/ui/eyer.test.ts`, regresyon `src/sim/biyom224Regresyon.test.ts`; 

## Sürüm 223

223 Görev BINEK-DENIZ-HAVA (`src/battle/binek223Surum.ts` `BINEK223_VERSION`): eğitimli binekler `data/binek.json` `egitimli223` (`binekMb2.ts` `mountControlled(m, state)`, kart ve düdük için `egitimliBinek`), düdükle gelen eğitimli ya da `binekBag`'lı yaratık binilince kontrollü, binicinin `vertical_move`/`climb`/`jump_down`'u bineğe gider (`commands.ts`), `binekBag.binekEylemi` saldırısı binicinin turunda bineğin bonus eylemiyle (`binekEylemi`, Water Jet; YZ `controlledMountStep`), genel düdükler `data/duduk.json` `ekYaratik`; binicinin çizim yeri `data/binici-yeri.json` (`src/ui/binekFigur.ts` `oturmaYeri`); testler `src/battle/binekDenizHava.test.ts`, regresyon `src/sim/binek223Regresyon.test.ts` (bineksiz 223 = 222), tarayıcı `node scripts/binek-e2e.mjs`; 

## Sürüm 222

222 Görev YAKIN-KARSILIK (`src/battle/yakinKarsilikSurum.ts` `YAKIN_KARSILIK_VERSION`; DECISIONS.md YAKIN-KARSILIK): Yenilmez Azap ve Işık Zırhı yalnız 5 ft içindeki saldırgana; **kartı "yakın dövüş" yazan `yakinVuruldum`/`iskalandim` gücüne `yakinDovus` yazılır** (bitişikten atılan ok, büyü ışını ve Magic Missile karşılık görmez; saldırı olayında `menzilli`), gücün kendi atışına bağlı isabet etkisine `saldiriAdi` (Frostcrescent Greatsword'un buzu); test ve kilit `src/battle/yakinKarsilik222.test.ts`, regresyon `src/sim/yakinKarsilik222Regresyon.test.ts` (bunlar yoksa 222 = 221); 

## Sürüm 221

221 Görev KARADUL-BICIM (`src/battle/karadulBicimSurum.ts` `KARADUL_BICIM_VERSION`): Karadul Çemberi'nin dört biçimi `data/karadul.json` `bicimler`den, Veshrathul Vidua; testler `src/battle/karadulBicim.test.ts`, regresyon `src/sim/karadulBicim221Regresyon.test.ts` (Karadul'suz 221 = 220; 217 ve 220 = görev öncesi altın); 

## Sürüm 220

220 Görev HASAR-YUZEY (`src/battle/hasarYuzeySurum.ts` `HASAR_YUZEY_VERSION`; DECISIONS.md HASAR-YUZEY): Snowburst Ring ve Hoarfrost Staff'ın buzu 30 ft'ten uzaktaki hedefte de oluşur, Hoarfrost Staff ve Frostcrescent Greatsword yalnız hedefin altıgenini dondurur (ilkelde `s220`); **kendiliğinden çalışan eşya gücüne (`yuzeyOlustur`, alan hedefli ilkel) `menzilFt` ve `yaricapFt` hep yazılır, sayı kartta geçer** (kilit `src/battle/hasarYuzey220.test.ts`; 5 ft içinden çalışan tetikler hariç); **kartı "bu silahla düşürdüğünde" yazan `oldurunce` gücüne `buSilahla`, "5 ft içinden" yazan `yakinVuruldum`/`iskalandim` gücüne `besFt`, silaha sürülen yağ ya da zehrin ilkeline `kaplama` yazılır** (yaprak `src/battle/silahIzi220.ts`, test ve kilit `src/battle/buSilahla220.test.ts`), regresyon `src/sim/hasarYuzey220Regresyon.test.ts` (bu eşyalar yoksa 220 = 219); 

## Sürüm 219

219 Görev FIRLATMA-YUZEY (`src/battle/firlatmaYuzeySurum.ts` `FIRLATMA_YUZEY_VERSION`; DECISIONS.md FIRLATMA-YUZEY): fırlatılan Tidecaller Trident'in suyu ve Chained Monolith'in çatlağı 30 ft'ten uzaktaki isabette de oluşur (ilkelde `s219`); **isabetle yüzey açan yeni fırlatılan ya da menzilli silah gücüne `menzilFt` yazılır** (`yuzeyOlustur` varsayılanı 30 ft), tarama testi `src/battle/firlatmaYuzey219.test.ts`; 

## Sürüm 218

218 Görev KATALOG-GUC (`src/battle/katalogGucSurum.ts` `KATALOG_GUC_VERSION`; DECISIONS.md KATALOG-GUC): katalog eşyalarının güçleri kartında yazdığı gibi: veri ilkelde `s218` katmanı ya da `surumMin: 218`, eşyada `Item.s218` (`esya205.ts` `esyaAt`), süren etkide `e218` (yaprak `etki218.ts`), karakter hesabında `katalogEski` (217 ve altı); Kozmik Alev Çatlağı (`catlakKapatir`: ateş + ışıltıyı birlikte taşıyan vuruş; `damageEffects` 7. parametresi `vurus` türleri de taşır, yeni çok türlü hasar yolu ikinci türü `raw: 0` parçayla bildirir), özel ok yay/arbalet atışında seçilir (`bicim` tetik `atista`, `paket/ok218.ts`, istem tetiği `ammo`; ıskada `iska`; istemdeki "Bu tur sorma" yalnız cihazda, `src/ui/okSorma.ts`); **kart oyuna uydurulmaz: yeni sapma notu ya da `kismi` güç yazılmaz**, kilit `src/data/katalogGucKilit.test.ts`; testler `src/battle/katalogGuc218.test.ts`, regresyon `src/sim/katalogGuc218Regresyon.test.ts` (bu eşyalar yoksa 218 = 217); 

## Sürüm 217

217 Görev TAS-VE-DORT-YER (`src/battle/dortYerSurum.ts` `DORT_YER_VERSION`, sayfada `dortYerEski` 216 ve altı): dört taş yeri (`src/rules/sockets.ts` `TAS_YERLERI`, `socketHosts`; eski savaşta `eskiKonaklar`), silahta Sv.3 taş her isabette, küçük asa büyü saldırısında yarım siperi yok sayar, gelişen aile eşyası uyum istemez (`stats.ts` `uyumIster`, veride `eskiUyum`); testler `src/battle/dortYer217.test.ts`, regresyon `src/sim/dortYer217Regresyon.test.ts` (yuvalı ya da aile eşyalı karakter yoksa 217 = 216); 

## Sürüm 216

216 Görev ALT-SINIF-ESYA (`src/battle/silahEgitimiSurum.ts` `SILAH_EGITIMI_VERSION`): paket ilkeli `yetkinlik`in `cevikHarp`/`silahKimlikleri`/`monkSilahi` alanları (Keskin Ezgi Öğretisi Longsword ve Finesse harp silahları; Keskinlik Longsword ve Katana Monk silahı; 215 ve altında kurulan savaşçıda `silahEgitimiEski`); testler `src/battle/altSinifSilah216.test.ts`, regresyon `src/sim/silahEgitimi216Regresyon.test.ts` (bu iki alt sınıf ve yeni eşyalar yoksa 216 = 215); 

## Sürüm 215

215 Görev YOLDAS-DUDUK (`src/battle/dudukSurum.ts` `DUDUK_VERSION`; "Yoldaş düdükleri" satırı; düdüksüz partide 215 = 214); 

## Sürüm 214

214 Görev HEX-TAKIM (`src/battle/hexTakim214Surum.ts` `HEX_TAKIM_VERSION`): Kaltakkıran ve Hex'in Paladin Zırhı kartındaki gibi (`Item.ikiForm`, `src/battle/ikiForm214.ts`, ilkeller `silahFormu`/`kiskac` `paket/p214.ts`; zırhın taş sayısına göre uyum bedeli `data/yuva-kurallari.json` `uyum`, sürümsüz karakter hesabında `attunementCount(names, sheet)`); testler `src/battle/hexTakim214.test.ts`, regresyon `src/sim/hexTakim214Regresyon.test.ts`; 

## Sürüm 213

213 Görev METIN-SON (`src/battle/metinSonSurum.ts` `METIN_SON_VERSION`; DECISIONS.md METIN-SON): turda tek tepki: büyü saldırısında, kurtarma zarlı hasarda ve alan hasarında tepkisini kullanan hedef aynı hasarda ikinci tepki veremez (`tepkisiBitti`: kurtarma zarından sonra `damageEffects` çağıran yeni yol hedefi bundan geçirir, test tarar; silahta 113'ten beri `reactedTarget`), Uzman Kahin yalnız harcanmış yuvayı geri verir (paket `yuvaGeriKazan`); testler `src/battle/metinSon.test.ts`, regresyon `src/sim/metinSonRegresyon.test.ts` (ikisi de olmayan savaşta 213 = 212); 

## Sürüm 212

212 Görev METIN-DUZELT PR G (`src/battle/metinDuzelt7Surum.ts` `METIN_DUZELT7_VERSION`; DECISIONS.md METIN-DUZELT PR G): 12 eşya gücü (ilkelde `surumMin: 212`, motor `src/battle/paket/p212.ts`): silah sayılan kalkan (`Item.kalkanSilah`, seçenek kimliği `shield#<eşya>`, `weapons.ts` `kalkanSilahlari`), koşu ve sıçrayış (`hucum`, `sicrayisSaldirisi`), Dash/Shove/Grapple teması (`temas`), başkasını ışınlama (`isinlan.baskasi`), tepkinin ardı (`tepki.sonra`, büyüye karşı `buyuyeKarsi`/`buyudan`), isabeti kritiğe çevirme (`kritikYap`: saldırı zarı eki `ExtraDie.reroll: 'kritik'`, `hedefEkZarlari`'nın 4. parametresi saldırının kendisi: saldırı zarı atan yeni yol onu da verir); yapay zekâ `ai/esya212.ts`; testler `src/battle/metinDuzelt212.test.ts`, regresyon `src/sim/metinDuzelt212Regresyon.test.ts` (bu eşyalar yoksa 212 = 211); 

## Sürüm 211

211 Görev METIN-DUZELT PR H (`src/battle/metinDuzelt6Surum.ts` `METIN_DUZELT6_VERSION`; DECISIONS.md METIN-DUZELT PR H): 17 eşya gücü (ilkelde `s211`/`surumMin: 211`, eşyada `s211`): eşyanın gerçek zemini (`yuzeyOlustur.zemin` buz/ağ; eşyanın ağı `SpellZone.esya`, büyü sayılmaz; yeni yüzey `acid`), hedefe göre büyü DC'si (süren etkide `e211`, yaprak `etki211.ts` `hedefDcEk`/`turDcEk`/`buyuEk`: hedefli yeni büyü kurtarması DC'sine bunları ekler), ok ve yağ işleri `paket/p211.ts` (ilkel `buyuKaldir`, `isinlan.hedefYani`, `atesPatlar`), eşya hasarının yüzeye değmesi `yuzeye`, nesneye ek hasar `hitHooks.ts` `nesneEkHasari`, seçilen direnç `Item.direncSecimi` + karakterde `esyaDirenc` (`src/rules/esyaDirenc.ts`); yapay zekâ `ai/ok211.ts`; testler `src/battle/metinDuzelt211.test.ts`, regresyon `src/sim/metinDuzelt211Regresyon.test.ts` (bu eşyalar yoksa 211 = 210); 

## Sürüm 210

210 Görev UNUTULANLAR-1 PR 3 (`src/battle/zihinSiperSurum.ts` `ZIHIN_SIPER_VERSION`, motor `src/battle/zihinSiper.ts` `mindWardOn`): Anka Ateşi Meşalesi `passive.mindWardFt` (taşıyan ayaktayken kendisi + 10 ft içindeki dostları zihin atlamaya ve ele geçirmeye bağışık), regresyon `src/sim/zihinSiperRegresyon.test.ts`; 

## Sürüm 209

209 Görev METIN-DUZELT PR F (`src/battle/metinDuzelt5Surum.ts` `METIN_DUZELT5_VERSION`; DECISIONS.md METIN-DUZELT PR F): 28 eşya gücünün kartında yazıp savaşta eksik kalan küçük parçası (veri `surumMin: 209`, eşyada `s209`, `data/esya-etki-ek.json` `tavan209`/`hepsiIt209`): "sana işlemez" güçleri süren etkide `e209` (yaprak `etki209.ts`: `zeminYok`, `yanmaz`, `canTavani`, `acInmez`, `sesItmez`, `isinlanmaz`…; reducer işlemeyen olayı `olay209` ile süzer; ses dalgasıyla iten yeni güç `forcedMove`'a `ses: true` verir), silahta kalan kaplama `kaplama209.ts`, komut sonu `esyaOlay209.ts`; sürümsüz: 52 gücün kartı oyundaki hâlini söyler, İngilizcesi `KatalogOzellik.en` (gösterim `ui/trDesc.ts` `gucYazisi`; yeni yazılan güç metni iki dilde, İngilizcesi `data/katalog-en.json`'da); testler `src/battle/metinDuzelt209.test.ts`, `src/dungeondex/gucEn.test.ts`, regresyon `src/sim/metinDuzelt209Regresyon.test.ts` (bu eşyalar yoksa 209 = 208); 

## Sürüm 208

208 Görev CANAVAR-ESYA PR 2 (`src/battle/yuvaIadeSurum.ts` `YUVA_IADE_VERSION`; DECISIONS.md CANAVAR-ESYA PR 2): büyü yuvası geri veren eşya yalnız harcanmış yuvayı verir (savaşçıda `yuvaTam`), harcanmış uygun yuva yoksa düğme soluk ve hak harcanmaz, yapay zekâ da kullanmaz; testler `src/battle/yuvaIade208.test.ts`, regresyon `src/sim/yuvaIade208Regresyon.test.ts`; 

## Sürüm 207

207 Görev KUSANMA PR 2 (`src/battle/kusanmaSurum.ts` `TEK_YUVA_VERSION`): Mühür Taşı yuvası yalnız giyilen gövde zırhında ve tutulan kalkanda (`src/rules/sockets.ts` `socketHosts`; 206 ve altında kurulan savaşçıda `yuvaCift`), açıkta kalan taş silinmez, çantaya döner (`kusanma.ts` `yuvaDuzelt`; kaynaşmış taş zırhıyla, aile taşı ailesiyle kalır); testler `src/rules/yuva207.test.ts`, regresyon `src/sim/tekYuva207Regresyon.test.ts` (takılı taş yoksa 207 = 206); 

## Sürüm 206

206 Görev METIN-DUZELT PR E (`src/battle/itmeKorumaSurum.ts` `ITME_KORUMA_VERSION`; DECISIONS.md METIN-DUZELT PR E): Shove'un itmesi, yakalayanın sürüklemesi ve Telekinesis de eşyanın ve özelliğin itilme korumasına bakar (yaprak `itmeKoruma.ts`: `itilmez`, `itmeyeDirencli`, `itmeKisalma`; `forcedMove`'dan geçmeyen yeni itme yolu da bu yaprağı sorar), Shove'un yönü ve sonucu tek yerde `forced.ts` `shovePush`, kurtarması `shoveSave`; kalan 89 kart eksiğinin tablosu `harita/belgeler/METIN-DENETIM-2.md` 2. bölümün sonunda; testler `src/battle/itmeKoruma206.test.ts`, regresyon `src/sim/itmeKoruma206Regresyon.test.ts` (koruması olan yaratık yoksa 206 = 205); 

## Sürüm 205

205 Görev METIN-DUZELT PR D (`src/battle/metinDuzelt4Surum.ts` `METIN_DUZELT4_VERSION`; DECISIONS.md METIN-DUZELT PR D): Ray of Sickness isabette Poisoned (büyü verisinde `m205`), katalog eşyalarının kartında yazıp savaşta olmayan güçleri var olan kancalarla (ilkelde `surumMin: 205`; eşyada `s205`: `passive`/`use`, yaprak `esya205.ts`; `data/esya-etki-ek.json` `ek205`/`sondur205`), suda yürüten eşya çok derin suda da yürür; sürümsüz: üç boss eşyasının yükü öbür eşyalar gibi karakterde kalır (boss kendi savaşına dolu başlar), yükün okunur adı tembel `src/rules/yukAdi.ts`; yeni motor işi isteyen 95 güç yapılmadı, listesi `harita/belgeler/METIN-DENETIM-2.md` 2. bölüm; testler `src/battle/metinDuzelt205.test.ts`, `esya205.test.ts`, regresyon `src/sim/metinDuzelt205Regresyon.test.ts` (değişen güç yoksa 205 = 204); 

## Sürüm 204

204 Görev KUSANMA (`src/battle/kusanmaSurum.ts` `KUSANMA_VERSION`; aşağıdaki "Kuşanma" satırı): büyülü silah, zırh ve kalkan kendi başına; testler `src/battle/kusanma204.test.ts`, regresyon `src/sim/kusanma204Regresyon.test.ts` (büyülü silah, zırh ve kalkan yoksa 204 = 203); 

## Sürüm 203

203 Görev METIN-DUZELT PR C (`src/battle/metinDuzelt3Surum.ts` `METIN_DUZELT3_VERSION`; DECISIONS.md METIN-DUZELT PR C): Judgment Breath ve Ten Seals Breath'in sütun kipi (`kipler[].surum`: sonradan gelen kip listenin sonuna eklenir), Legendary Resistance'ı ve kurtarma avantajı olan yaratıkta önce avantajlı zar, sonra hak (`effectDice.ts`, savaşçıda `lrSonra`), Yankı Adımı Çizmeleri'nin sayımı (ilkel alanı `herDurum`, `src/battle/paket/p203.ts`); testler `src/battle/metinDuzelt203.test.ts`, `nefesKip.test.ts`, regresyon `src/sim/metinDuzelt203Regresyon.test.ts` (değişen güç yoksa 203 = 202); 

## Sürüm 202

202 Görev KUCUK-MOTOR 3 (`src/battle/altSinifVeriSurum.ts` `KUCUK_MOTOR3_VERSION`, ilkel katmanı `s202`, motor `src/battle/paket/p202.ts`; DECISIONS.md KUCUK-MOTOR 3): Kargış Bağı laneti (işaret `kargis`; 19–20 kritik `lanetledim` koşuluyla, lanetliyken ölenden çağrı `cagir.lanetli`), tepki etkisi `ertele` (Kader Saptırma; hasar sahibin sonraki turunun sonunda, tur sonu kancası `turnHooks.ts` `registerTurnEnd`), lanet aktarımı `isaret.aktar` + tetik `isaretliOlunce` (Sonsuz Lanet), yakın dövüşte CHA (paket `yetkinlik.yakinSilah`; savaşta `src/battle/weapons.ts`) ile Medium Armor ve Shield yetkinliği sürümsüz (karakter verisi), aura hasarına bağlı durum `olayKaynagi: 'aura'` (Element Alanı), `bicim.suSolur` ve `vahsiSekil.gecis` (Kılıktan Kılığa; hak harcamadan biçimden biçime `druid.ts` `bedelsizGecis`), hedef süzgeci `gorus`; yapay zekâ `src/battle/ai/kucukMotor202.ts` (lanet, paket silahı, savaş boyu görünmezlik, ok bonusu, ertelenen vuruşun karesinden çıkış; `data/yapay-zeka.json` `yz202`): etkisi sonraki turlarda görülen yeni paket düğmesinin yeri burada; testler `src/battle/kucukMotor202.test.ts`, regresyon `src/sim/kucukMotor202Regresyon.test.ts` (dokunulan alt sınıf yoksa 202 = 201); 

## Sürüm 201

201 Görev METIN-DUZELT PR B (`src/battle/metinDuzelt2Surum.ts` `METIN_DUZELT2_VERSION`; DECISIONS.md METIN-DUZELT PR B): katalog eşyalarının ve bizim yaratıkların kartında yazıp savaşta olmayan güçleri (tablolar `harita/belgeler/METIN-DENETIM-2.md` 2. ve 3. bölüm). Eşya: veri `surumMin: 201` ilkeli (yerini aldığı `surumMax: 200`) + ilkelin veremediği parça `data/esya-etki-ek.json` (`esyaOlay201.ts`; kartı "o tur" diyen güç oradaki `buTur`'a yazılır, test denetler), büyü saldırısına işleyen eşya ekleri `esyaSaldiri201.ts`, yük kuralı `itemCharges.ts`; Charmed ortak kuralı `range.ts`. Yaratık: katalog katmanı `data/katalog-gucler.json` `s201`, bizim Multiattack planları `data/multiattack-bizim.json`, yardımcılar `yaratik201.ts`; metni düzeltilen fazın eski metni `notEski` (`faz2Surum.ts` `faz2Kopya`: metin günlüğe girer). Duyu, hız ve savunma kart satırları `src/rules/duyu.ts`, `dungeondex/catalog.ts`; testler `src/battle/esya201.test.ts`, `yaratik201.test.ts` (sahne `metinKit.ts`), regresyon `src/sim/metinDuzelt201Regresyon.test.ts` (değişen güç yoksa 201 = 200); 

## Sürüm 200

200 Görev METIN-DUZELT PR A (`src/battle/metinDuzeltSurum.ts` `METIN_DUZELT_VERSION`; DECISIONS.md METIN-DUZELT PR A): bizim 13 alt sınıfın kartında yazıp savaşta olmayan etkileri (tablo `harita/belgeler/METIN-DENETIM-2.md` 1. bölüm): sürümlü eylem verisi `data/imza.json` kaydında `metin` (yalnız 200+; okuyan `imza.ts` `specAt`, üreten `scripts/k50-imza-veri.py`), düşen/ölen dostu kaldıran güçler ortak `ayaktaTut.ts`, titreşim algısı ortak `titresim.ts`, "ilk zar" etkisi kontrolde `ilkZar.ts` (yeni kontrol olayı `kontrolAtan` listesine de yazılır), korunan havuz `hpPool.ts` `holdPools`; sürümsüz: alt sınıfın beceri seçimi `SubclassDef.beceriSecimi` (Şair Kalemin Gücü; `rules/stats.ts` `secilenBeceriler`, zaten yetkinse uzmanlık), Game Master kurulumunda toplu uzun dinlenme kamp sayılır (`src/app/kampMorali.ts`), güç satırında kartın tamamı ⓘ'de; testler `src/battle/metinDuzelt200.test.ts`, `src/screens/metinDuzelt.test.tsx`, regresyon `src/sim/metinDuzelt200Regresyon.test.ts` (bu alt sınıflar yoksa 200 = 199); 

## Sürüm 199

199 Görev KUCUK-MOTOR 2 (`src/battle/altSinifVeriSurum.ts` `KUCUK_MOTOR2_VERSION`, ilkel katmanı `s199`, motor `src/battle/paket/p199.ts`; DECISIONS.md KUCUK-MOTOR 2): on bir alt sınıf etkisi kartına uydu; yeni ilkel `elementSec` (o turun nefesi ve Monk vuruşları), tetik `flurryYapinca`, aura `hizSifir`/`korkan`, tepki `yenidenAttir` (saldırı zarı atan yeni yol `reactionHooks.ts` `hedefEkZarlari`'nı da ekler), `yuvaKalkani`, `tepkisiz`, `zarEsik`, koşul `lanetledim`, `kontrolEt` `crAltinda`/`bossHaric`/`tek`, `durumUygula.yaratikTurleri`, `buyuDegisimi.turIlkBuyu` (`buyuKapsam.ts` `buyuDezavantaji`), `yetkinlik.kontrolEki` (kâğıtta, sürümsüz); testler `src/battle/kucukMotor199.test.ts`, regresyon `src/sim/kucukMotor199Regresyon.test.ts` (dokunulan alt sınıf yoksa 199 = 198); 

## Sürüm 198

198 Görev KUCUK-MOTOR 1 (`src/battle/altSinifVeriSurum.ts` `KUCUK_MOTOR_VERSION`, ilkel katmanı `s198`, motor `src/battle/paket/p198.ts`; DECISIONS.md KUCUK-MOTOR 1): paketin tepkiyle gerçek dezavantajı saldırı zarından önce sorulur (`tepki` `hedefAlindi` + `dezavantaj`; yaprak `reactionHooks.ts` `zarDezavantaji`: saldırı zarı atan yeni yol bunu da çağırır), büyü saldırısı isabeti paketin `isabet` ilkellerini çalıştırır (`buyuSaldirisi: true`; `hitHooks.ts` `buyuIsabetEvents`), süre `hedefSonrakiTurSonu` (kendi turunda konduysa o tur sayılmaz: `ActiveEffect.turAtla`), hedefte tek etki `tek`, gerçek Charmed `buyuleyen`, aynı tetikte ayrı düğme `dugme`, `tekKurtulma`, `savastaBir`, düşmanın tutan zarını yeniden attırma `yenidenAt` (`rules/attack.ts` `rerollSpoil`); testler `src/battle/kucukMotor198.test.ts`, regresyon `src/sim/kucukMotor198Regresyon.test.ts` (dokunulan alt sınıf yoksa 198 = 197); 

## Sürüm 197

197 Görev ALT-SINIF-VERI-1 PR 3 (aynı dosyada `ALT_SINIF_VERI3_VERSION`, ilkel katmanı `s197`; DECISIONS.md): Sorcerer, Warlock, Wizard satırları, yalnız paket verisi; testler `src/battle/altSinifVeri197.test.ts`, regresyon `src/sim/altSinifVeri197Regresyon.test.ts` (dokunulan alt sınıf yoksa 197 = 196); 

## Sürüm 196

196 Görev ALT-SINIF-VERI-1 PR 2 (aynı dosyada `ALT_SINIF_VERI2_VERSION`, ilkel katmanı `s196`; DECISIONS.md): Monk, Paladin, Ranger, Rogue satırları ve Kaos Yolu'nun `vertigoKontrol`'ü, yalnız paket verisi (var olan ilkelle olmayanlar denetim belgesinde "Küçük motor işi"); testler `src/battle/altSinifVeri196.test.ts`, regresyon `src/sim/altSinifVeri196Regresyon.test.ts` (dokunulan alt sınıf yoksa 196 = 195); 

## Sürüm 195

195 Görev ALT-SINIF-VERI-1 PR 1 (`src/battle/altSinifVeriSurum.ts` `ALT_SINIF_VERI_VERSION`; DECISIONS.md ALT-SINIF-VERI-1): kartında yazdığı hâlde olmayan alt sınıf etkileri, yalnız paket verisiyle (Barbarian, Bard, Cleric, Druid, Fighter; durum satırı satırına `harita/belgeler/ALT-SINIF-METIN-DENETIM.md`): ilkelin sürüm katmanı `s195` (`paket/paket155.ts` `KATMANLAR` + şema `ilkelSema.ts`: yeni sürüm katmanı ikisine de yazılır) ve `surumMin: 195`; `yetkinlik` ve `buyuVer` karakter kaydından okunur, sürümden bağımsız; testler `src/battle/altSinifVeri195.test.ts`, regresyon `src/sim/altSinifVeri195Regresyon.test.ts` (dokunulan alt sınıf yoksa 195 = 194); 

## Sürüm 194

194 Görev YZ-KARANLIK (`src/battle/yzKaranlikSurum.ts` `YZ_KARANLIK_VERSION`; DECISIONS.md YZ-KARANLIK): yalnız yapay zekâ, iki taraf: karanlık/gece haritada hiç düşman görmeyen yaratık beklemez, arar (`src/battle/ai/karanlik194.ts`: dostunun gördüğü düşman, en son görülen yer, karşı başlangıç bölgesi, bakılmamış en yakın yer; adımı görüş menzili kadar); gerçek yer okunmaz, tarafın bildiği `BattleState.karanlikIz` (`karanlikIz.ts`, reducer yazar); uyuyan, habersiz, devriye ve sakin Cuggul aynen; okçu hedefini göremeyeceği sipere geçmez; testler `src/battle/yzKaranlik194.test.ts`, regresyon `src/sim/yzKaranlik194Regresyon.test.ts` (karanlıksız haritada 194 = 193); 

## Sürüm 193

193 Görev BOYUT-ALT-SINIF (`src/battle/boyutSurum.ts` `BOYUT3_VERSION`; DECISIONS.md BOYUT-ALT-SINIF): Paladin seviyesi 7'den itibaren kalıcı +1 kademe (süre ve hak yok; veri `data/boyut.json` `kalici`, kâğıt satırı `kaliciOzellik`; boss profilli kâğıtta yok), Find Steed bineği hep, başka binek o üstündeyken; süren etki değil, durumdan türer: gövde sığdığı yerde büyük, sığmadığında kendi boyunda (`Combatant.esnek`; reducer sonu `boyut.ts` `esnekEsitle`, binici ve binek tek birim), yol/varış/tavan/binme hep kendi boyuyla (`kendiBoy`, hareket komutu gölge durumda `yuruyenGorunum`), yaratığın boyunu soran yeni hareket kodu `kendiBoy` kullanır; fırsat saldırısı büyük gövdeyle; toplam yine en çok +2; Element Çemberi Wild Shape yolundan (paket ilkeli `vahsiSekil`, `druid.ts` `sekilEki`): Yırtıcı Biçim (en yüksek CR = Druid seviyesi / 3, geçici can iki kat, biçimdeyken `iyilestirme.yuvaBasina` ile yuvadan can) ve Elemental Kılık (dört elementalin stat bloğu, iki kullanım, `ekBicimler`; biçimin aurası `SpellZone.bicim`); gövdesi sığmayan her Wild Shape biçimi reddedilir, sığacaksa en az kayar (`shape_changed.at`); Çoban Vahşi Öfke yoldaşı +1 (`cagirGuclendir.kaliciBuyume`), Islık Koleji Gölge Kılığı −1 (`boyut: K`), Cin lambası Tiny (`bicim.boyut`/`hareketsiz`/`eylemsiz`); yerine yenisi geçen paket ilkeli `surumMax`; testler `src/battle/boyut193.test.ts`, regresyon `src/sim/boyut193Regresyon.test.ts` (193 = 192; 7. seviye paladinli sahne); 

## Sürüm 192

192 Görev YZ-DASH (`src/battle/yzDashSurum.ts` `YZ_DASH_VERSION`; DECISIONS.md YZ-DASH): yalnız yapay zekâ, iki taraf: görünen düşmana yetişemeyip eylemiyle koşan (Dash) ve saldırmayan yaratık ek hareketiyle aynı kurallarla yaklaşmayı sürdürür (`ai.ts` `dashYaklas`, ortak yaklaşma `yaklasAdimi`); menzilli yaratık menzilinde, hattı açık ilk yerde durur, düşmanın yanına koşmaz; testler `src/battle/yzDash192.test.ts`, regresyon `src/sim/yzDash192Regresyon.test.ts` (ilk Dash'e dek 192 = 191); 

## Sürüm 191

191 Görev YZ-GIZLI (`src/battle/yzGizliSurum.ts` `YZ_GIZLI_VERSION`; DECISIONS.md YZ-GIZLI): yalnız yapay zekâ: gizleneni son görüldüğü yerde arar (iki taraf, boss dahil; karar `src/battle/ai/gizli191.ts`, bilinen yer yalnız reducer'ın yazdığı `Combatant.gizliIz` `src/battle/gizliIz.ts`, gerçek konum okunmaz), bonus eylemle gizlenebilen saldırıdan sonra sipere çekilip gizlenir (düşman zorluğu Kolay'ken düşman hiç gizlenmez), menzilli düşman isabeti düşmeyen siperli yere geçer (son ikisi boss ve kâğıtta yok); parametreler `data/yapay-zeka.json` `yz191`; testler `src/battle/yzGizli191.test.ts`, regresyon `src/sim/yzGizli191Regresyon.test.ts`; 

## Sürüm 190

190 Görev BOYUT-GERCEK-2 (`src/battle/boyutSurum.ts` `BOYUT2_VERSION`; DECISIONS.md BOYUT-GERCEK-2): büyüme asıl boydan kademe: iksirler ve paketin `boyut` ilkeli (`L` = +1, `H` = +2) da gerçek boyut (189'da etiketti), toplam en çok +2 (`data/boyut.json` `enCokBuyume`; aynı grup toplanmaz `ayniEtki`/`sizeGrup`, `boyutSurum.ts` `adimliBoyut`), aynı etki sayılan öncekinin yararları `golge`de bekler; yer yoksa sığan en büyük boy (`boyut.ts` `boyutluEtki`), tek yararı büyümek olan güç kapalı (`boyutEngeli`); Large Form `choice: 'end'` ile eylemsiz biter; `boyut.hedef: cagri` çağrıyı büyütür (Titan Süvarisi), çağrı yaratığında `boyutSeviye`; uzayan kılık `bicim.boyCarpani`/`enCarpani` → etkide `uzun`, savaşçıda dikey boy `boyFt` (göz, siper, görüş, uçanların geçişi `bodyHeightFt`/`dolulukBandi`; tavanda eğilir; kendi yolu ve sığması `govdeBoyFt`, yeni sığma denetimi bunu okur); jeton `tokenSize.ts` `irkKademe` ve `uzunOf` (`data/token-sizes.json`), haritanın üstüne taşan baş için kamera payı `World.ust`; testler `src/battle/boyut190.test.ts`, `src/ui/uzunJeton.test.ts`, regresyon `src/sim/boyut190Regresyon.test.ts`, uçtan uca `node scripts/boyut2-e2e.mjs [--ekran <klasör>]`; 

## Sürüm 189

189 Görev BOYUT-GERCEK (`src/battle/boyutSurum.ts` `BOYUT_VERSION`; DECISIONS.md BOYUT-GERCEK): Large Form ve Enlarge/Reduce (liste `data/boyut.json` `gercek`) sürerken yaratığın `size`'ı gerçekten bir kademe değişir (gövde, yakalama/itme sınırı, dar geçit, binek, jeton boyu `tokenScale`); olay Size Shift'in yolu (`effect_added` `k109.sizeTo` + kademe `sizeStep`, yeni çapa `sizeAt`), asıl boyut `Combatant.boyutAsil` (okuma `asilBoyut`); yer araması `src/battle/boyut.ts`: büyüme çapayı en az kaydırır, yer yoksa Large Form reddedilir (hak harcanmaz, öğe menüde nedeniyle soluk: `MenuItem.goster`), Enlarge kademe 0 ile işler; etki nasıl biterse bitsin reducer `boyutEsitle` asıl boyutu geri verir, sığmıyorsa en yakın sığan yer; boyları uymayan binici save'siz iner (`riderCleanup`); testler `src/battle/boyut189.test.ts`, regresyon `src/sim/boyut189Regresyon.test.ts`, uçtan uca `node scripts/boyut-e2e.mjs [--ekran <klasör>]`; 

## Sürüm 188

188 Görev SIPER-GIZLEN (`src/battle/siperGizlenSurum.ts` `SIPER_GIZLEN_VERSION`; DECISIONS.md SIPER-GIZLEN): gizlenme SRD Hide'a yakın: yer şartı hattan (`stealth.ts` `hideCheck`: seni gören her uyanık düşmana göre arazi siperi `cover.ts` `araziSiperi`, yarım dahil, ya da hiçbirinin görmediği her yer; araya giren yaratık sayılmaz), hareket gizlenmeyi bitirmez, bittiği yer ve yanından geçilen düşman denetlenir (`hareketIfsasi`; motor ve önizleme aynı işlev), gruplu harita aynı; `hide.adjacentTo` yalnız 187 ve altı için; hareket eden yeni komut `HAREKET` kümesine de yazılır; testler `src/battle/siperGizlen188.test.ts`, `src/ui/siperGizlen.test.ts`, her 3 ft haritada siperli yer `src/map/siperliGizlenme.test.ts`, regresyon `src/sim/siperGizlen188Regresyon.test.ts`; 

## Sürüm 187

187 Görev HEDEF-SOR (`src/battle/hedefSorSurum.ts` `HEDEF_SOR_VERSION`; DECISIONS.md HEDEF-SOR): Power Word Stun, Kill, Heal (`needsTarget`) hedefsiz, Prismatic Spray ve Reverse Gravity (`aimHex`, alanı `aimArea`) nişansız yapılamaz, yuva harcanmaz; tek ortak denetim `src/battle/hedefSor.ts` (menzil, görüş, ölü olmama; büyünün yapımı `castSpell`, Hazırla'nın hedef listesi, Wish ve savaş ekranının önizlemesi `nisanAlani`); Wish ile kopyalanan Power Word Stun, Prismatic Spray ve Reverse Gravity artık işler; kendi hedef denetimi olmayan yeni `utility` büyüsü bu alanlardan birini yazar; menünün sormadan yaptığı büyüler `src/ui/hud.ts` `hemenYapilir`, kilit testi `src/ui/hedefSorKilit.test.ts` (etkisiz kalan yeni büyü kırmızı, istisna yok; dökümü 1 dakika olan Foresight, Imprisonment, Regenerate, Tsunami `battleHidden` ile menüde yok); testler `src/battle/hedefSor.test.ts`, regresyon `src/sim/hedefSor187Regresyon.test.ts`; 

## Sürüm 186

186 Görev HAZIRLA-HEDEF (`src/battle/hazirla186Surum.ts` `HAZIRLA186_VERSION`; DECISIONS.md HAZIRLA-HEDEF): Hazırla ile tutulan büyünün hedef sırası ve önerisi `src/battle/hazirlaHedef.ts` (`zararliBuyu`, `kendiTarafaDegen` kuru çalıştırmanın olaylarından, `hedefSec`): öneri kendi tarafına (masumlar dahil) zarar vermez, güvenli hedef yoksa `null` + istekte `sor` (`decideBy`: "Her zaman" da sorar); tutulan iyileştirmede ve Spare the Dying'de 0 HP'deki, ölmemiş dost da aday ve ilk öneri (`dusendeIsler`, `dusenDost`); tutulan Power Word büyüleri hep hedef sorar (denetim `hedefSor.ts` `sozHedefProblem`); Fire Shield karşılığı büyünün yapım seviyesini taşır (`retort.seviye`) ve bağışık saldırana işlemez (`reactions.ts` `retortEvents`); `spellHarms` iyileştirmeyi de zararlı sayar (zarı `damage` alanında); testler `src/battle/hazirlaHedef.test.ts` (bütün hazırlanabilir büyüler), regresyon `src/sim/hazirla186Regresyon.test.ts`; 

## Sürüm 185

185 Görev MALEK-CAGIRMA (`src/battle/cagirSurum.ts` `CAGIR_VERSION`; DECISIONS.md MALEK-CAGIRMA, şema `harita/belgeler/BOSS-PROFIL-SEMA.md`): boss profilinin iki genel alanı: `cagirma` (`cagirma.ts`: eylemsiz dalga `ilkTur`/`aralik`/`ustSinir` ya da faz geçişi `faz`; belirme noktaları harita JSON'unda isteğe bağlı `belirme` (`[sütun, satır]` ya da yalnız o görünümün yuvası `[sütun, satır, "kizil"]`: Yankı kendi renginden), yoksa çağıranın yanı; çağrılanda `summon.bekle`: belirdiği tur oynamaz, çağıran düşünce kaybolur; geri sayım `cagriSayaclari`) ve `suzulme` (yaprak `suzulmeCore.ts`, `suzulme.ts`: süren etki `boss:suzulme` 5 ft + `hover`, `ucusFt` ile yalnız kendi turunda uçuş; yapay zekâ `suzulmeYasak` yerinde durmaz: lav, uçurum, asit, partinin ulaşamadığı yer); Finger of Death ile ölen Humanoid karakter de Zombie olur; ortak birimler `data/canavarlar-cekirdek.json` (`kaynak: cekirdek`: Çekirdek Kulu altı görünümle `Monster.gorunumler`, Çekirdek Yankısı; seçicide yok, Dungeondex'te yalnız Kul); Kul'un yapay zekâsı sade (birim kaydı `basitYz` → `summon.basit`, `ai.ts` `basitAdim`: en yakın düşmana yürü, vur; telefonda karar ≤ 300 ms); testler `src/battle/cagirma.test.ts`, regresyon `src/sim/cagirmaRegresyon.test.ts`, uçtan uca `node scripts/cagirma-e2e.mjs [--ekran <klasör>]`, Kullar oynarken teslim `npx vite-node scripts/yz-arka-plan-e2e.ts -- --kul`; 

## Sürüm 184

184 Görev BAGISIK-TEPKI-2 (`src/battle/tepki184Surum.ts` `TEPKI184_VERSION`; DECISIONS.md BAGISIK-TEPKI-2): büyü seviyesine bağışıklık tepkiyle yapılan büyüde de geçerli: Hellish Rebuke, Counterspell (hedefi büyücü) ve Hazırla ile salınan büyü (`commands.ts` `registerReadyCast` süzgeçten geçer); tepki seçeneğinde ve slot/hedef seçiminde `bagisik: N` (`rules/reactionChoice.ts`; `validAnswer` reddeder, `firstAnswer`/`alwaysAnswer` atlar), kurulumu `reactions.ts` `optionFor` ve `ready.ts` `bosaSalma`, istemde kapalı düğme + not (`ui/ReactionPrompt.tsx` `reactionImmuneNote`); hedefli yeni tepki büyüsü `option` değil `optionFor` ile sorulur; testler `src/battle/bagisikTepki184.test.ts`, regresyon `src/sim/tepki184Regresyon.test.ts`; 

## Sürüm 183

183 Görev BAGISIK-TEPKI (`src/battle/tepki183Surum.ts` `TEPKI183_VERSION`; DECISIONS.md BAGISIK-TEPKI): büyü seviyesine bağışık yaratık (`buyuSeviyeBagisik`; Kara Malek, Boss atölyesi) hasar almadığı büyüye hasar tepkisi vermez (Hellish Rebuke, Retaliation, Storm's Thunder, Ink Cloud; `reactions.ts` `damagedReactions`), büyünün seviyesi komut boyunca yaprak `src/battle/buyuKapsam.ts`'te (`commands.ts` `executeBase` açar, `slots.ts` yazar; `bossSavunma.ts` `spellImmuneFilter` ile aynı sıra); testler `src/battle/bagisikTepki183.test.ts` (bütün büyüler), regresyon `src/sim/tepki183Regresyon.test.ts`; 

## Sürüm 182

182 Görev TESLIM (`src/battle/teslimSurum.ts` `TESLIM_VERSION`; DECISIONS.md TESLIM; ev kuralı): Game Master'ın `surrender { ids }` komutu (düşman çekmecesinde "Teslim oldu" / "Kalan düşmanların hepsi", onaylı; `src/battle/teslim.ts`, arayüz `src/ui/gm/Teslim.tsx`) → `surrendered`: düşman haritadan çıkar (`offFloor: 'teslim'`, `teslimOldu`), sırası atlanır, tarafını ayakta tutmaz, etkileri, alanları, çağrıları ve konsantrasyonu biter, yenilmiş ve XP'li sayılır; yapay zekâ kullanmaz; savaş sonunda `surrender_fate` (Bağışla / Esir al / Öldür; kazanılan savaşta, hizalanma açıkken, yalnız Game Master) var olan `merhamet`/`adalet`/`teslim-oldurdu` olaylarını partiye yazar (tembel `src/app/teslimSonuc.ts`, odadaki kopyalara `src/oda/exit.ts`; aynı karar iki kez yazılmaz); komut verilmeyen savaşta 182 = 181; testler `src/battle/teslim.test.ts`, uçtan uca `node scripts/teslim-e2e.mjs [--ekran <klasör>]`; 

## Sürüm 181

181 Görev CUGGUL-KAYIT (`src/battle/cuggulSurum.ts` `CUGGUL_VERSION`; yalnız `ozel.yeni.savunur` verili Cugguller: yapay zekâ saldırmaz, 30 ft içindeki düşmandan uzaklaşır (`ai.ts` `cuggulAdimi`), hasar alınca ya da sıkışınca aynı kabilenin 30 ft halkalarla bağlı üyeleri birlikte savunmaya geçer (`cuggul.ts`, süren etki `cuggul:savunma`); sakinken fırsat saldırısı ve efsanevi eylem yok; Kök kabilesi (`bolgeFt` 15) uzaklaşmaz ve ağa katılmaz, bölgesine giren düşmana yerinden saldırır (`ai.ts` `bolgeSavun`), çıkanı kovalamaz; testler `src/battle/cuggul.test.ts`, regresyon `src/sim/cuggul181Regresyon.test.ts` (Cuggul bulunmayan savaş 180 ile aynı); 

## Sürüm 180

180 Görev HARIS-ESYA (`src/battle/esya180Surum.ts` `ESYA180_VERSION`; DECISIONS.md HARIS-ESYA): Use Magic Device SRD 5.2.1'e göre (Thief 13+, oyuncular dahil): dört uyum hakkı (`src/rules/stats.ts` `maxAttuned`, veri `data/ozellik-isaret.json` `uyumHakki`; oluşturucu ve savaş; 179 ve altında kurulan savaşçıda 3, `CharacterSheet.uyumEski`), yük harcayan her eşya gücünde 1d6 = 6 yükü korur (`src/battle/yukKoruma.ts`, liste `data/yuk-koruma.json` ← `node scripts/yuk-koruma.mjs [--denetle]`: yeni yüklü eşya eklenince yeniden üretilir, test denetler; eskiden yalnız eşyadan büyüde); eşya katmanında aynı kimlikli gücün yerine `paket.s180.ozellikler` (`bag.ts`; Shadowstep Cloak Gölge Adımı yalnız loştan loşa, ilkel alanı `isinlan.varisLos`); yapay zekâ yalnız `tabanId`'li ve eşyayla ışınlanan bossta (Haris: dört eşya takılı) `src/battle/ai/esyaAi.ts` (vuruş yeri, kaçış; `data/yapay-zeka.json` `esya180`) ve boşa giden Steady Aim atlanır; `--katki` ölçümünde `ESYA` satırları; testler `src/battle/esya180.test.ts`, regresyon `src/sim/esya180Regresyon.test.ts`; 

## Sürüm 179

179 Görev YOLDAS-SAVAS (`src/battle/yoldasSurum.ts` `YOLDAS_VERSION`; DECISIONS.md YOLDAS-SAVAS): karakterin yoldaşı partide ayrı savaşçı (`Combatant.yoldas`) ve taş ejderha yoldaşın güçleri ("Yoldaş düdükleri" satırı); yoldaşsız savaşta 179 = 178; testler `src/battle/yoldas179.test.ts`, regresyon `src/sim/yoldas179Regresyon.test.ts`; 178 iki hata düzeltmesi, tek sabit `src/battle/s178Surum.ts` `S178_VERSION`: Görev KONS-YENIDEN (DECISIONS.md KONS-YENIDEN): sürdürülen konsantrasyon büyüsü yeniden yapılınca öncekinin alanı, süren etkileri ve çağrıları yeni büyü başlarken biter (`spells.ts` `yenidenKonsantre`, olay `concentration_ended`; `executeCast`'ten geçmeyen yeniden kurmada reducer `concentration_started` eski alanı budar; konsantrasyonsuz paket yapımı ve saklama öncekini bitirmez); Görev ITME-DUVAR (DECISIONS.md ITME-DUVAR): Shove ve Grapple, yakın dövüş saldırısı gibi, arada engel ya da büyü duvarı varken reddedilir (`cover.ts` `barrierBetween`, `forced.ts` `duvarArada`; 3 ft ızgarada Medium gövde de çok altıgenli); testler `src/battle/konsYeniden178.test.ts` (alanı olan her yeni konsantrasyon büyüsünü kendiliğinden dener), `itmeDuvar178.test.ts`, regresyon `src/sim/s178Regresyon.test.ts`; 177 iki iş, tek sabit `src/battle/s177Surum.ts` `S177_VERSION`: Görev SANCTUARY-HASARLI (DECISIONS.md SANCTUARY-HASARLI): SRD Sanctuary büyüsü yalnız saldırı zarını ve hasarlı büyüyü sorar (büyü verisinde `effect.sanctuaryHasarli`, süren etkide `sanctuary.yalnizHasarli`; hasarlı büyü tek yerde `korumaVurus.ts` `hasarliBuyu`, komut dışı yol `korumaBuyuyuSorar`); bayraksız koruma (paket `saldirmadanSave`: Taçlı Dokunulmazlık) 174 kapsamıyla aynen; Görev OZGUR-UYE (DECISIONS.md OZGUR-UYE): karşı tarafın yönettiği üye (`yonetenEtki`, zihin atlama konağı) tarafını ayakta tutmaz (`common.ts` `tarafiTutar`), ayakta ve özgür üyesi kalmayan taraf hemen yenilir (hedefler önce; ele geçirme kendi kuralında), 175'in ek kurtarması yalnız 175–176'da, neden `ozgurUyesizBitti` (günlük + sonuç ekranı); savaş sonu yazımı asıl taraf ve sahiple (`applyBattleResult`); testler `src/battle/sanctuaryHasarli177.test.ts`, `ozgurUye177.test.ts`, regresyon `src/sim/s177Regresyon.test.ts`; 

## Sürüm 176

176 Görev YZ-DUVAR-ZAMAN (`src/battle/yzDuvarZamanSurum.ts` `YZ_DUVAR_VERSION`; DECISIONS.md YZ-DUVAR-ZAMAN): yalnız yapay zekâ, yalnız boss profilli kâğıt düşman (tek kapı `boss176`, `src/battle/duvarIzi176.ts`): panelli duvar partiyi bölen yola (`src/battle/ai/duvar176.ts`: `duvarDegeri`, `duvarYollari`, `duvarAdaylari`), Time Stop hazırlık değeriyle (`src/battle/ai/zaman176.ts`; durmuş turda bozan komut `tryCmd`'de `yz176`), duvarının ardında takılan boss duvarı bırakır (sayaç `Combatant.duvarBos`: reducer yazar, olay yok); parametreler `data/yapay-zeka.json` `yz176`; aday kimlikleri `yz176:duvar`, `yz176:zaman`; karar süresi ölçümü `kademeZincir.ts` satırlarında `sure`; testler `src/battle/yzDuvarZaman176.test.ts`, regresyon `src/sim/yzDuvarZaman176Regresyon.test.ts` (176 = 174 dört senaryo); karar süresi (kararlar aynı, sürümsüz): önizlemede geçerlilik denemesi yalnız durdurulan büyüde (`rng.durumsuz`), ortak iz belleği `izlerOf`, `bestCone` `cevre`, `ai.ts` `bosAlan`; 

## Sürüm 175

175 Görev TARAF-KILIDI (yalnız 175–176; `src/battle/tarafKilidiSurum.ts` `TARAF_KILIDI_VERSION`; DECISIONS.md TARAF-KILIDI): bir tarafın ayakta ve özgür üyesi kalmamışsa (`winnerOf`'un saydığı üyeler, `common.ts` `tarafiTutar`) karşı tarafın yönettiği her üyesi kendi turunun sonunda yönetim etkisinin kurtarmasını yeniden atar (`src/battle/tarafKilidi.ts`; aynı yetenek ve DC, başarırsa etki biter); kapsam `dominate` etkileri (`allegiance.ts` `yonetenEtki`) ve zihin atlama (konak 175+ asıl tarafını ayakta tutar), ele geçirme hariç; yeni taraf değiştiren etki DC'sini etkiye yazar (`repeatSave`/`damageSave`, yoksa `yonetimSave`); testler `src/battle/tarafKilidi.test.ts`, regresyon `src/sim/tarafKilidi175Regresyon.test.ts`; 

## Sürüm 174

174 Görev SANCTUARY-MENZIL (`src/battle/sanctuaryMenzilSurum.ts` `SANCTUARY_MENZIL_VERSION`; DECISIONS.md SANCTUARY-MENZIL): Sanctuary türü korumada (`wards.ts` `sanctuaryCheck`) komutun geçerliliği (menzil, erişim, görüş) WIS kurtarmasından önce kuru çalıştırmayla denetlenir, geçersiz saldırı korumaya ulaşmadan reddedilir; koruma saldırı zarı atan ya da hedefli hasarlı büyü yapan her yolda sorulur: komutlar `targetsOf`'ta, komut dışı saldırılar (tepki, efsanevi eylem, canavar yeteneği, ustalık, büyü sıçraması) `src/battle/korumaVurus.ts` `korumaliVurus` ile (yeni saldırı yolu bunu ya da onu çağıran `strikeApi().strike`'ı kullanır; eylemsiz büyü `eylemsizBuyu.ts` `castWithoutAction`), itme/yakalama/yalnız kurtarma/alan sorulmaz; testler `src/battle/sanctuaryMenzil174.test.ts`, `sanctuaryYollar174.test.ts`, regresyon `src/sim/sanctuaryMenzil174Regresyon.test.ts`; 

## Sürüm 173

173 Görev YZ-DONUK-HAVA (`src/battle/donukHavaSurum.ts` `DONUK_HAVA_VERSION`; DECISIONS.md YZ-DONUK-HAVA; 172 YZ-DUVAR-ZAMAN'a ayrıldı): kendi kuralını taşıyan alan (`SpellZone.spec`) katı duvar ve tırmanma yüzeyi sorusunda kendi kuralıyla okunur (`duvarKurali`): Wall of Ice'ın kırılan panelinde kalan donuk hava duvar değil, geçilir ve görüşü kesmez (hasar ve kurtarma aynı; yeni `solid` okuması `mechanics.zone`'dan değil `duvarKurali` ya da `zoneSpecOf` ile yazılır); yapay zekânın kilit kırıcısı `src/battle/ai/kilit173.ts` (`ai.ts` `kilitAdimi`, `kilitPaneli`; `data/yapay-zeka.json` `k173`): art arda 2 tur düşmana saldıramayan (saldırı zarı ya da kurtarma attıran tur sayılmaz), hasar veremeyen ve yaklaşamayan (`Combatant.kilitTur`, reducer `turn_ended` `kilitSayaci.ts`, olay yok) sağ kalacağı en ucuz yolu arar, yolu kesen paneli (kendi duvarı dahil) kırar; beklenen alan hasarı canını bitirecek yola girmez (`olumculYol`); testler `src/battle/donukHava173.test.ts`, regresyon `src/sim/donukHava173Regresyon.test.ts`, ölçüm `npx vite-node src/sim/donukHavaRun.ts -- 20 col,kale --parti standart`; 

## Sürüm 171

171 Görev NEFES-IKI-KIP (`src/battle/nefesKipSurum.ts` `NEFES_KIP_VERSION`; DECISIONS.md NEFES-IKI-KIP; 167 ve 168 başka işlere ayrıldı): Dragon of Hexonia ve Captive Dragon nefeslerinin iki kipi (Işın çizgi / Nefes koni), ortak şarj (`sarj`), Judgment Breath dost iyileştirmesi, Ten Seals Breath, Cosmic Phoenix'e Star Flame Breath; canavar saldırısında genel veri alanları `kip`, `kipler`, `sarj`, `dostIyilestir` {hp, engelsiz, diriltir}, `direncYokSay`, `herZayiflik`, `saveEk`, `surum`, `adTr` (kodda yaratık adı yok; veri `scripts/katalog-f2-kadim.mjs`), motor `src/battle/nefesKip.ts` ve `areaAttack.ts` `areaHealEvents`, yapay zekâ `src/battle/ai/nefesSec.ts` (`data/yapay-zeka.json` `nefes171`), görünen ad `src/ui/attackLabel.ts` (olayda hep İngilizce `name`), `bedensiz` işareti, dirilenin yeri `src/battle/dirilis.ts` (altıgeni doluysa en yakın boş yer; Revivify dahil); bu alanları kullanmayan yaratıkta 171 = 170; testler `src/battle/nefesKip.test.ts`, regresyon `src/sim/nefesKip171Regresyon.test.ts` (`NEFES171_TAM`, `NEFES171_SENARYO`); 

## Sürüm 170

170 Görev YZ-BAGISIKLIK (`src/battle/yzBagisikSurum.ts` `YZ_BAGISIK_VERSION`; DECISIONS.md YZ-BAGISIKLIK): yalnız yapay zekâ, iki taraf: hedefin bağışık olduğu, 0 hasar verecek ve etkisi olmayan saldırı aday değil (`src/battle/ai/bagisik170.ts` `bosSaldiri`: olaydaki hasar türü + tek kuru çalıştırma), bu tur bırakılan altıgene dönülmez (`geriDonus`, iz `Combatant.turIzi`: reducer `moved`/`jumped` yazar, `turn_ended` siler, olay yok); tek kapı `ai.ts` `tryCmd` (hata `yz170`), oyuncu komutu ve motor aynı; testler `src/battle/yzBagisik170.test.ts`, regresyon `src/sim/yzBagisikRegresyon.test.ts`; 

## Sürüm 169

169 Görev MESAFE-GOVDE-3 (`src/battle/govde169Surum.ts` `GOVDE169_VERSION`; DECISIONS.md MESAFE-GOVDE-3; 167 ve 168 başka işlere ayrıldı): yalnız ince ızgarada (3 ft, `govde169On`) hedefin yanına ışınlanma/sıçrama varışı ortak yer arayıcıyla gövdenin dışında ve gövde sığacak biçimde (`cagriYeri165.ts` `yanindaYer169`, serbest varış taramasında `govdeSigar169`; hedefin `neighbors(pos)`'una bakılmaz), yüzey tepkimesi ve yüzeyde durma kaplanan altıgenlerden, yaratık başına bir kez (`govde169.ts` `ayak169`; yürümeden varışta `movement.ts` `arrivalEnterEvents`), yapay zekânın yol ve hedef aramaları gövdeden (`uzak169`, `nesneUzak169`, `yakinCapalar169`; `risk` bütün gövde); çapadan kalanlar DECISIONS'ta (batma, sessizlik, ışık, çıkış hedefi); 5 ft'te 169 = 166; testler `src/battle/govde169.test.ts`, regresyon `src/sim/govde169Regresyon.test.ts`; 

## Sürüm 166

166 Görev MESAFE-GOVDE-2 (`src/battle/mesafe166Surum.ts` `MESAFE166_VERSION`; DECISIONS.md MESAFE-GOVDE-2): yalnız ince ızgarada (3 ft, `mesafe166On`) aura menzilleri, kalan "N ft içinde" denetimleri, yaratıktan çıkan ışık ve patlama alanı gövdeden; yeni denetim çıplak `distance(a.pos, b.pos)` ile değil `src/battle/mesafe166.ts` ile yazılır (`uzak166` yaratık/altıgen, `nesneUzak166`, `cevre166`, `alanda166`, `menzil166` sabit ft, `degenYonler` itme/hücum yönü); çapa yalnız kendi yolu, yön ve sıralama için; Flaming Sphere Large+ hedefe çarpar (`summons.ts` `carpar`); 5 ft'te 166 = 165; testler `src/battle/mesafe166.test.ts`, regresyon `src/sim/mesafe166Regresyon.test.ts`; 

## Sürüm 165

165 Görev MESAFE-GOVDE-3FT (`src/battle/mesafe165Surum.ts` `MESAFE165_VERSION`; DECISIONS.md MESAFE-GOVDE-3FT): yalnız ince ızgarada (3 ft, `mesafe165On`: sürüm + `hexFeet` < 5) mesafe çapadan değil gövdeden (`gap165`, `hexGap165`, `around165`, `govde165`): Arcane Hand, yaratığa bağlı alan, Tree Stride, duyu menzilleri; Control Water girdabı ft toplanıp bir kez yuvarlanır; çağrılanın yeri çağıranın gövdesinin dışında ve kendi gövdesi sığacak biçimde (`src/battle/cagriYeri165.ts` `cagriYerleri165`, haritanın çağrıları `haritaCagriYeri`; yeni çağırıcı bunları kullanır, çapanın komşularına bakmaz); 5 ft'te 165 = 164; testler `src/battle/mesafe165.test.ts`, `cagri165.test.ts`, regresyon `src/sim/mesafe165Regresyon.test.ts`, kalan çapa ölçüleri `harita/belgeler/MEKANIK-MATRIS-3FT.md`; 

## Sürüm 164

164 Görev MAHSER-YOL-A PR1 (`src/battle/tabanSurum.ts` `TABAN_VERSION`; DECISIONS.md MAHSER-YOL-A, plan `docs/MAHSER-KADRO-TASARIM.md`): kâğıt bossa canavar tabanı (`bossProfili.canavarTabani`, `src/battle/taban.ts` `withTaban`): tabanın saldırıları, Multiattack'ı, yetenekleri, auraları, duyuları ve bağışıklıkları kâğıda eklenir, puan/kurtarma/AC/HP/hızda yüksek olan kalır; savaşçıda `tabanId`, `monsterId` boş; canavar verisi arayan yeni kod `formMonsterId`/`canavarKimligi` kullanır (doğrudan `.monsterId` okumaları kararıyla `src/battle/tabanTarama.test.ts`'te kilitli); Rage'de taban büyüsü kapalı; PR2: `canavarTabani.silah` imza silahı (`data/imza-silahlari.json`, yaprak `imzaSilah.ts`, etkiler `imzaSilahEtki.ts`; tabanın ve kâğıdın silahının yerine, isteğe bağlı `isabetTavan`), `elmasKabuk` (`elmasKabuk.ts`: dirençten önce hasar eşiği, `damageEffects` 7. parametresi `vurus` ham parçaları; süregelen/aura/zemin yolu parça vermez, yalnız direnç; yeni doğrudan hasar yolu parçayı vermeli), `tabanBuyu` (taban büyüsünün DC'si ve hakkı), Hellfire seçeneği (`monster_ability.option`), YZ `tabanKaba`; PR2b (aynı sürüm): Smite ve kurtulmasız paket hasarı vurduğu isabetle tek örnek (`vurusaEkle`/`kabukIzi`, `economy.kabukVurus`; `attack_resolved`'a ek hasar olayı ekleyen yeni yol bunu kullanmalı), tabanlı bossun karar süresi (`ai.ts` `tabanDeneme`, `tabanTek`, `tabanCoklu`, `devamSaldiri`; önizlemede `hizli`; hedef telefon ort. ≤ 250, en uç ≤ 1500 ms, tek süreçte ölçülür); ölçüm `npx vite-node src/sim/tabanOlcumRun.ts -- 2 --id cebin [--iz]`, testler `src/battle/tabanPr2.test.ts`; testler `src/battle/taban.test.ts`, regresyon `src/sim/tabanRegresyon.test.ts`; 

## Sürüm 163

163 Görev YAKLASMA-163 (`src/battle/yaklasma163Surum.ts` `YAKLASMA163_VERSION`; DECISIONS.md YAKLASMA-163): yalnız yapay zekâ hata düzeltmesi: yaklaşma alanı (`ai/climbAi.ts` `foeField`) çok altıgenli düşmanda çapanın değil gövdenin komşularından başlar (eskiden Huge/Gargantuan düşman erişilemez görünüyor, iki taraf bekliyordu: Gammalith); tek altıgenli düşmanda 163 = 162; testler `src/battle/yaklasma163.test.ts`, regresyon `src/sim/yaklasma163Regresyon.test.ts`; 

## Sürüm 162

162 Görev AURA-YERLESIM-162 (`src/battle/auraYerlesimSurum.ts` `AURA_YERLESIM_VERSION`; DECISIONS.md AURA-YERLESIM-162): canavarın kendi aurası (alan olarak kurulan: Fear Aura, Fire Aura, Stench… 13 kayıt) savaş başında, sahibi haritaya konmadan budanmaz (`reduce.ts` `pruneZones`; eskiden partiden sonra konan canavar aurasını kaybediyordu); ölen/kaybolan/haritadan ayrılan sahibin aurası eskisi gibi biter; 161 bu işte kullanılmadı; testler `src/battle/auraYerlesim162.test.ts`, regresyon `src/sim/auraYerlesim162Regresyon.test.ts`; 

## Sürüm 161

161 Görev BATIK-KILIT-161 (`src/battle/s161Surum.ts` `S161_VERSION`; DECISIONS.md BATIK-KILIT-161): kaçan yaralı yüzücü art arda 2 turu batık bitirdiyse çıkar, dövüşür ve o tur yeniden dalmaz (yalnız yapay zekâ, `ai.ts` `batikSinir`, sayaç `Combatant.batikTur`, `data/yapay-zeka.json` `k161`), SRD "canı tam olmayana avantajlı" ısırıklar (Piranha, Swarm of Piranhas, Hunter/Giant Shark, Fener Yunusu; pasif `yarali`); testler `src/battle/s161.test.ts`, regresyon `src/sim/s161Regresyon.test.ts`; 

## Sürüm 160

160 Görev GUMUS-KILIT-160 (`src/battle/gumusKilitSurum.ts` `GUMUS_KILIT_VERSION`; DECISIONS.md GUMUS-KILIT-160): yalnız yapay zekâ hata düzeltmesi: Multiattack'ı erişimde düşman olmadığı için yalnız yerine geçen büyü olmayan kullanıma (alan saldırısı, ek kullanım; Gümüş ejderhanın Paralyzing Breath'i) inmiş canavar DENGE-SIFIR kuralıyla saldırılarını yapabileceği yere yürür, eşik `data/yapay-zeka.json` `dengeSifir.yerineOran` (`ai.ts` `yerineOnly`; eskiden Gümüş Kadim yerinde kalıp her tur yalnız felç ediyor, savaş tur sınırına takılıyordu); GOVDE-158'in yürüme kuralı aynı; testler `src/battle/gumusKilit160.test.ts`, regresyon `src/sim/gumusKilit160Regresyon.test.ts`; 

## Sürüm 159

159 Görev SIGMA-GORUNMEZ (`src/battle/sigmaGorunmezSurum.ts` `SIGMA_GORUNMEZ_VERSION`; DECISIONS.md SIGMA-GORUNMEZ): Sigma hattının Kristal Görünmezlik'i SRD 5.2.1 Invisible/Hide kurallarına göre: Invisible yeri gizlemez (131–158'in "yeri bilinmiyor, hedef seçilemez" kuralı ve "Yeri açık" işareti yok, `gemImzaCore.ts` `gemSigmaGizli`), gizlenmiş (Hide) Sigma'ya yer tahminiyle dezavantajlı saldırılır (`range.ts` `checkReach`; başka yaratık aynen), denge katmanı `data/gem-tam3.json` `s159`; Sigma dışında 159 = 158; testler `src/battle/sigma159.test.ts`; 

## Sürüm 158

158 Görev GOVDE-158 (`src/battle/govde158Surum.ts` `GOVDE158_VERSION`; DECISIONS.md GOVDE-158): çok altıgenli yaratığın kendinden çıkan alanı gövdeden: koni, çizgi, küp/küre nişan yönündeki gövde kenarı altıgeninden (görüş/siper de oradan), yayılım gövdenin her altıgeninden, gövde altıgenleri ve alanın sahibi alanda değil (`areaAttack.ts` `selfAreaFromBody`); yapay zekâ canavar alan saldırısında hasar türüne bağışık, ek etkisiz dostu vurulan dost saymaz (`areaHarmlessTo`); gövde sığma denetimi (`movement.ts` `bodyFitProblem`) derin suyu yüzücüye açar; yapay zekâ (çok altıgen): uçanın seyir/düşük hava yerleri (`cruiseMove`, `airLowSpots`) gövdesi sığmayan çapayı saymaz, Multiattack'ı olan canavar tek uzun erişimli saldırıda durmayıp Multiattack yerine yürür; tek altıgenli yaratıkta 158 = 157; testler `src/battle/govde158.test.ts`; 

## Sürüm 157

157 Görev GOVDE-YZ-157 (`src/battle/govdeYzSurum.ts` `GOVDE_YZ_VERSION`; DECISIONS.md GOVDE-YZ-157): yalnız yapay zekâ hata düzeltmesi: aday yer/yaratık süzgeçlerinde bitişiklik ve menzil çapa altıgeninden değil gövdeden (`ai.ts` `gapFromSpot`/`gapYz` → `body.ts` `gap`); çok altıgen açıkken Multiattack'ı yerine geçen büyüye inmiş canavar (DENGE-SIFIR yaklaşması) artık yaklaşır (eskiden yerinde tek büyü: Kara Kadim Normal %97); aynı kalıp tekil kapanma, Usta yer değiştirme, imza `yzYaklas`, tırmanıp uzaklaşma, İnfazcı sırası, çağrının sahibine dönmesi, çadır tutuşturmada; çok altıgen kapalıyken 157 = 156; testler `src/battle/govdeYz157.test.ts`; 

## Sürüm 156

156 Görev PAKET-DUZELT-156 (`src/battle/paket156Surum.ts` `PAKET156_VERSION`; DECISIONS.md PAKET-DUZELT-156): `harita/belgeler/PAKET-HATA-TARAMA.md` bulguları; ilkel sürüm katmanı `s156` (156+ ilkele yazılır, `kapali: true` ilkeli çıkarır) ve `surumMin` (yalnız o sürümde var olan ilkel; `paket/paket155.ts` `ilkel156`); bedava ışınlanmalar hasar alınca tepkiyle (Sürü Formu 113 yolu `tepki` `hasarAlinca` `yariya` `sonraIsinlanFt`; Pus Firarı, Alev Kanatlı Kaçış `isinlan` `hasarAlinca` + `tepkiyle`, varış `paket/kacis.ts` `escapeHex`), Işınlanan Saldırı turda bir; çoklu sınıfta bütün imza alt sınıfları (`Combatant.imzalar`, `imzaCore.ts` `hasImza`/`imzaLevelOf`/`imzaView`/`pasifSeviye`); Cleric + Paladin'de paket kaynak başvurusu kendi sınıfının havuzuna (`channelDivinity@<sınıf>`, `bagPools156`); metni koşul söyleyen paket özellikleri (`kendiLos`, `buyuTurunda`, `kendiSekilli`, aura `hedefDurum`, `saldiriTuru`, `hasarVerince` + `olayTurleri`, `gecicCan` `buyuYuvasi` + `okul`, depsuz `gucDeposu` `karsiBuyu`, `yansit` `hasarTuru`); testler `src/battle/paket156.test.ts`; 

## Sürüm 155

155 Görev PAKET-DUZELT-155 (`src/battle/paket155Surum.ts` `PAKET155_VERSION`; DECISIONS.md PAKET-DUZELT-155): Wizard–Paradoks çoklu sınıf hataları; paket ilkelinin sürüm katmanı `s155` savaş başında 155+ ilkele yazılır, altında atılır (`paket/paket155.ts`); Kehanet Uzman Kahin yalnız Divination, turda bir, harcanandan düşük yuva (`yuvaGeriKazan.okul`/`dusukSeviye`); Paradoks Zaman Durgunluğu (`zamanDurdur`) zaman durmuşken/ek turda reddedilir; Kader Mührü uzun dinlenme kaynağı `kader-muhru` (`zarMuhru` ortak bütçe, sıralı zar kimliği); çoklu sınıfta paket `$lvl`'i özelliğin kendi sınıf seviyesi (`PaketOzellik.altSinif`, `bagLevels155`); testler `src/battle/paket155.test.ts`; 

## Sürüm 154

154 Görev SILAH-AILELERI PR 3a (`src/battle/silahAileSurum.ts` `SILAH_AILE_VERSION`; DECISIONS.md SILAH-AILELERI-3A): sınıf silahı ailesinin gücü eşya katmanı `paket.s154`, aile silah yuvasındaki element taşı bağlı silahın isabet eki (Sv.1 1d8, Sv.2 2d6, Sv.3 2d8 turda bir; kritikte iki kat; büyü silahında `forceType`), `create.ts` `withSockets`; testler `src/battle/silahAile.test.ts`; 

## Sürüm 153

153 Görev LAV-GOLU-153 (`src/battle/lavGoluSurum.ts` `LAV_GOLU_VERSION`; DECISIONS.md LAV-GOLU-153): yalnız harita değişimi, mekanik aynı: Lav Gölü (`volkan`) v2 ızgarası 35×17 → 62×31 (görsel `volkan-boss-yeni`, 2880 px çıktı), Gargantuan krater ağzına sığar (ağız `f` Alev, lav denizi `~` aynı), uyuyan ejderha yuvası ağzın ortası ve `tutsak-dragon` seçilebilir; eski v2 hâli dondu (`harita/volkan/izgara/volkan.s145.harita.json`, `donmus.surumAlti: 153`), 152 ve altında başlamış savaş/kayıt onu açar (`haritaSecimi`); testler `src/battle/lavGolu153.test.ts`; 

## Sürüm 152

152 Görev UCUS-YZ-152 (`src/battle/ucusYz152Surum.ts` `UCUS_YZ_VERSION`, `menzilliSaldiri`; DECISIONS.md UCUS-YZ-152): yalnız yapay zekâ, iki hata düzeltmesi: hat biçimli canavar alan saldırısı (hat nefesi, veride `ranged: false`) uçanın yükselme kararında menzilli (`ai.ts` `rangedCommand`), uçan boss kuralı `bossFlightMove` tehdidi gövdeden ölçer; testler `src/battle/ucusYz152.test.ts`, regresyon `src/sim/ucusYz152Regresyon.test.ts`; 

## Sürüm 151

151 Görev YENILENME-151 (`src/battle/yenilenmeSurum.ts` `YENILENME151_VERSION`; DECISIONS.md YENILENME-151; SRD 5.2.1 düzeltmesi): ateş/asit hasarının canavar Regeneration'ını bir tur kesmesi yalnız Troll ve Troll Limb'de (`data/yenilenme.json` aynı liste; 151+ kurulan canavarda `regenAtesAsit`), yapay zekânın ateş/asit tercihi ve Game Master yenilenme uyarısı aynı listeyle; testler `src/battle/yenilenme151.test.ts`, regresyon `src/sim/yenilenme151Regresyon.test.ts`; 

## Sürüm 150

150 Görev OMEGA-YZ-150 (`src/battle/omegaYzSurum.ts` `OMEGA_YZ_VERSION`, `omegaYzOn`; DECISIONS.md OMEGA-YZ-150): yalnız yapay zekâ: yüzeye çıkışı engellenen (hücre dolu) kazan yaratık yer altında en yakın çıkılabilir yere yürüyüp çıkar (`ai.ts` `surfaceOrWalk150`, Omega `omegaUp150`), turunu art arda 2 kez yer altında bitirdiyse o tur yüzeye çıkar ve yeniden kazmaz (Omega imzası da; `data/yapay-zeka.json` `k150`, sayaç `Combatant.yerAltiTur` reducer `turn_ended`'de, olay yok); testler `src/battle/omegaYz150.test.ts`, regresyon `src/sim/omegaYzRegresyon.test.ts`; 

## Sürüm 149

149 Görev YENILENME-149 (`src/battle/yenilenmeSurum.ts` `YENILENME_VERSION`, veri `data/yenilenme.json`; DECISIONS.md YENILENME-149; SRD 5.2.1 düzeltmesi): canavar Regeneration'ında 0 HP'den kalkma (`regen_pending`) yalnız Troll ve Troll Limb'de; Oni, Shield Guardian, Lighty ve Lightaur 0 HP'de ölür (149+ kurulan canavarda `regenSifir`; alan yoksa eski davranış), testler `src/battle/yenilenme149.test.ts`, regresyon `src/sim/yenilenmeRegresyon.test.ts`; 

## Sürüm 148

148 Görev V2-KILIT A (`src/battle/kapiKolSurum.ts` `KAPI_KOL_VERSION`; DECISIONS.md V2-KILIT-A): yalnız yapay zekâ, iki taraf: yolu kesen kapalı kapıyı kilitsizse elle açar, kapıya bağlı kol (`gateLever`) kendi tarafındaysa çeker ya da ona yürür, yoksa kapıya saldırır (`ai.ts` `blockingGateCommand`, `data/yapay-zeka.json` `k148`); 147 ve altı yalnız düşman ve bitişik kapı (`enemyDoor`); testler `src/battle/kapiKol148.test.ts`; 

## Sürüm 147

147 Görev BUMERANG PR 1 (`src/battle/bumerangSurum.ts` `BUMERANG_VERSION`; DECISIONS.md BUMERANG-PR1, plan `harita/belgeler/BUMERANG-PLAN.md`): paket ilkeli `bumerang` bağlı silahın atış seçeneğine `AttackOption.bumerang` yazar (`create.ts` `withBumerang`); tur N atılır, N + 1 uçuşta, N + 2 hazır (savaş turu sayacı), tek kapı `src/battle/bumerang.ts` `bumerangProblem` (saldırı, Hazırla, Haste, fırsat saldırısı `weaponAttackEvents`; nesne/kapı saldırısı `commands.ts`), olay `boomerang_thrown` → savaşçıda `bumerangUcusta` (sahibin tur başında temizlenir), bayılınca düşmez (`heldItems.ts`); düz Boomerang `data/items-katalog.json` (`OZGUN#8`, Common `siradan`, taban Dart, `paket.s147`: 1d8 ezici + `bumerang`; ikon yok, yedek), dükkân satırı (`DukkanUrun.srd` isteğe bağlı); 146 ve altında eşya düz Dart; testler `src/battle/bumerang.test.ts`, regresyon `src/sim/bumerangRegresyon.test.ts`; 

## Sürüm 146

146 Görev BECERI-KALAN (`src/battle/beceriKalanSurum.ts` `BECERI_KALAN_VERSION`; DECISIONS.md BECERI-KALAN): yapay zekânın tırmanma olasılığı `climbOdds` kontrole yardımın avantajını sayar, Wild Shape/Polymorph biçiminde yetkinsiz beceri listesi `nonProfSkills` biçimle kurulur ve çıkınca geri gelir (`shape_changed.stats.nonProfSkills`; Wild Shape'te kalır, biçimin stat bloğundaki beceri yetkin, Polymorph'ta boş); testler `src/battle/beceriKalan.test.ts`; 

## Sürüm 145

145 Görev V2-HARITA-MEKANIK, fiilen v2'nin tamamı: v2 ızgarada oynanan haritalar (3 ft, `map.izgara: 2`), Dar kenar, uyuyan ejderhanın gövdeden ölçülmesi, çok altıgenli gövdenin uçuruma düşmesi (`src/battle/v2HaritaSurum.ts` `V2_HARITA_VERSION`; yukarıdaki satır); 

## Sürüm 144

144 Görev BECERI-SRD (`src/battle/beceriSrdSurum.ts` `BECERI_SRD_VERSION`; DECISIONS.md BECERI-SRD, denetim `harita/belgeler/BECERI-DENETIM.md`): duvar/uçurum/sur tırmanışının başlangıç zarı yetkinliksiz Çeviklik yerine Strength (Athletics) kontrolü, ortak beceri yolundan (`climbing.ts` `climbCheckEvent`), YZ olasılığı `climbOdds(c, dc, state)`; DC ve maliyet aynı; regresyon `src/sim/beceriSrdDuvar.test.ts`; aynı sürümde D2–D9 (haritasız yükselme Athletics, stabilize Medicine `skillBonus`, Restrained kaçışı Athletics/Acrobatics `escapeCheck.skills`, lav/kilit/ejderha Algısı ortak yoldan, tuzak/gizli nesne pasif Algısı ±5 `maprules.ts` `passiveAt`, `zarYarisi` `skillKeyOf`, Reliable Talent `nonProfSkills`) ve D10 Help "Assist an Ability Check" (`help.skill`, süren etki `helpCheck`, `src/battle/helpCheck.ts`, kapsam `data/yardim-kontrol.json`: tırmanma, kaçış, stabilize, kilit; YZ kullanmaz); sürümsüz D11–D13/D15 oluşturucu (tür becerisi, uzmanlık `expertiseKit`/`proficientSkills`, çok sınıf `classSkillRule`) ve kâğıt; testler `src/battle/beceriSrd.test.ts`; 143 boş, hiçbir savaşta kullanılmadı (Açık Deniz için ayrılmıştı, iş ertelendi); 

## Sürüm 142

142 Görev OMEGA-DREN (`src/battle/omegaDrenSurum.ts`; DECISIONS.md OMEGA-DREN): canavar alan saldırısının kalıcı azaltması (`drainMax`/`abilityDrain`) alan yolunda da `drain.ts` `drainEvents` ile (`areaAttack.ts` `areaSaveEvents`; bugün yalnız Omegalith/Omegatain Crimson Smoke'u, taş ejderha ek kademesiyle), `data/gem-tam3.json` `s142` katmanı (Omegatain hasar 0,9); test `src/battle/omegaDren.test.ts`; 

## Sürüm 141

141 Görev OMEGA-YUTMA (`src/battle/omegaYutSurum.ts` `OMEGA_YUT_VERSION`; DECISIONS.md OMEGA-YUTMA): Omega Swallow tek Bite'ta: boyu sığan hedef (Genç/Yetişkin Medium, Kadim Large ve altı) DEX kurtarması (DC = imza nefesi DC'si), başarısızsa yutulur, her tur sonu STR kurtarmasıyla çıkar, bir seferde tek yutulan (`gemTam2.ts` `omegaSwallowEvents`, veri `data/gem-tam2.json` `yut.s141`), test `src/battle/omegaYut141.test.ts`; 

## Sürüm 140

140 Görev GEM-IMZA-DOGRULA (`src/battle/gemDogrulaSurum.ts` `GEM_DOGRULA_VERSION`; DECISIONS.md GEM-IMZA-DOGRULA, rapor `harita/belgeler/GEM-IMZA-DOGRULA.md`): yüzücü YZ menzilli tehditten yalnız kaçarken (can ≤ `k73e.kacisCan`) dalar ve batık kalır (`ai.ts` `waterCommand65` `swimFlees`; Alphadust savaşı batıkta boş geçiriyordu), Omega (Swallow evresi) yutacağı rakibi tutarken kazmaz (imza YZ'si, `ai/behaviors.ts` `abilityCands`, K73e kazısı) ve Kadim'in tur sonu zorunlu kazısı işlemez (`gemTam2Core.ts` `omegaHolds`); testler `src/battle/gemDogrula.test.ts`; Alfa yeniden ayarı `data/gem-tam3.json` `s140` (140+; `gemAyarAt`: Alphalith), Alfa savaş kartı satırı (Tidal Surge, Derin Dalış; `gemImzaCore.ts` `gemLineOf`); sürümsüz: taş ejderhaların Dungeondex metni savaş değerleriyle (135 + 138 kolları, imza satırları, Omega kazma hızı; `scripts/katalog-f2-kadim.mjs` `imzaFeatures`, `catalog.ts` `gemTam3Monster`), test `src/dungeondex/gemDexDogrula.test.ts`; 

## Sürüm 139

139 Görev TEMIZLIK-DND C kalanları (`src/battle/basariBagisikSurum.ts` `BASARI_BAGISIK_VERSION`; DECISIONS.md "TEMIZLIK-DND C kalanları"): canavar yeteneğinde `basariBagisik` (Korkuluk Korkutan Bakış, SRD Dreadful Glare kalıbı): başarılı kurtaran savaş boyunca bu kaynağın bu yeteneğine bağışık (`monsterAbilities.ts`, etki `mab-bagisik:<kaynak>:<yetenek>`), test `src/battle/basariBagisik.test.ts`; 

## Sürüm 138

138 Görev DENGE-SIFIR (`src/battle/dengeSifirSurum.ts`): YZ değerlendiricisinde yalnız gecikmeli/süregelen hasar taşıyan etki zayıflatma sayılmaz (`ai/preview.ts` `effectWeight`), yalnız büyüye inmiş Multiattack'tan önce yakın dövüşe yürünür; 

## Sürüm 137

137 Görev TEMIZLIK-DND (`src/battle/temizlikSurum.ts` `TEMIZLIK_VERSION`, `temizlikOn`; DECISIONS.md TEMIZLIK-DND): eşyanın yük harcayan kendiliğinden gücü sahibine sorulur (tepki tetiği `power`, `askReaction`/`NeedReaction`, Sor/Her zaman/Asla; YZ ve kancasız Rng eski gibi kullanır), yeni yaratık imzaları asıl tasarıma (Living Inn/Throne kalbi ortak can havuzunda, Mirror Copy `imza_kurulum.kopya`, Lure binek + yapışma, Old Friend `sahteDost` gerçek taraf değişimi: hedefler ve zafer asıl tarafı sayar, sırası Game Master'da, Under the Ice basınca kırılır, Ağın Sezgisi `webSenseKnows`), katalog alan/şekil düzeltmeleri `paket.s137` (aynı kimlikli s136 gücünün yerine; ilkel alanları `hasar.herkes`, `saldiriYerine` (Attack eyleminin bir saldırısı, `economy.ts`), `alanKurtulma` `siperYok`/`duvarAsar`/`yerde`/`yukseklikFt`/`dostGecici`/`dagit`/`turEk`/`tekrarKurtulma`/`nesneHasari`; üretici `scripts/temizlik_esya.py`); testler `src/battle/temizlik{A,B,D}.test.ts`; 

## Sürüm 136

136 Görev YAKINDA-SIFIR (`src/battle/yakindaSurum.ts` `YAKINDA_VERSION`, `yakindaOn`; DECISIONS.md YAKINDA-SIFIR, envanter `harita/belgeler/YAKINDA-ENVANTER.md`): göstermelik özellik kalmadı: imza/Karadul özelliklerinin eylem bağı (`bindImzaMechanics`), canavar ekleri (dinlenme laneti `restCurse`, Otyugh hastalığı `CharacterStatus.hastalik`, vampir kalkışı), katalog ve SRD eşya güçleri `paket.s136` (`scripts/yakinda-esya*.py`, `yakinda_esya_*.py`; yeni ilkeller `surekliHasar`, `saldiriEtkisi`, `buyuGucu`, `beceriBonusu`, `silahOzelligi`, `bedel`, `sonrakiIsabet`, `gizliKal`, `aniOlum`; Mühür Taşı yuvası `src/rules/sigilSlot.ts`, eşya büyüsü bedeli/seviyesi `itemSpellCost`/`castLevels`, katalog silahı taban farkı `withWeaponProps136`), yeni yaratık imzaları (Tur 7: `src/battle/yeniImza.ts` + yaprak `yeniImzaCore.ts` `YeniOzel`, kaynak `scripts/lib/yeni-imza.mjs` `ozel`/`mek`/`boluk`/`kismi`; savaş başı kurulum `start_battle`'da olay `imza_kurulum`; aura `duyma` sürüm sayısı ve `dcTur`, ek `conditional.when: 'targetProne'`, A2 `push.charge`, yetenek `OwnerTurn` iyileşmesi, `Monster.ozel.surum`, `Faz2Block.surum`; ayrıntı `harita/belgeler/YENI-YARATIK-MEKANIK.md` §11); testler `src/battle/yeniImza.test.ts`, `src/battle/yakinda*.test.ts`; 

## Sürüm 135

135 Görev GEM-TAM Faz 3 (`src/battle/gemTam3Surum.ts` `GEM_TAM3_VERSION`; katman `data/gem-tam3.json`, `gemTam3Core.ts` `gemTam3Monster`: can, hasar, isabet, DC, AC ve saldırı başına kollar, her biri en çok ±%25 (aşım veride `gerekce`: Alphashard can 1,4); 131 can çarpanı 135'te yok; can sırası her evre üstünün ≤ %85'i; sim-boss Sigma/Omega/Delta 5/10/15/20; DECISIONS.md GEM-TAM-3; testler `src/battle/gemTam135.test.ts`, regresyon 134 altını); 

## Sürüm 134

134 Görev GEM-TAM Faz 2 (133 V2-HARITA B3'e ayrıldı) (`src/battle/gemTam2Surum.ts` `GEM_TAM2_VERSION`; veri `data/gem-tam2.json`, yaprak `gemTam2Core.ts`, nefes kademesi `gemTam2Breath.ts`, kancalar `gemTam2.ts`; DECISIONS.md GEM-TAM-2): imza nefesi (eylem adı = imza adı, eski ad `eskiAdlar`; ekler değdiği herkese kurtarma toplamının kademesiyle), Gamma Frozen Dread, Delta Storm Veil, Sigma Prism Ward, Alfa Tidal Surge, Omega Swallow, Omega Attribute 20 düzeltmesi (menzil 30 ft, kilit yalnız yenilenme `noRegen`: canavar Regeneration, etki `regen`, iyileştiren aura; anlık iyileştirme serbest; Alfa/Gamma 60 ft aynı); 132 savaşçısı eski adla (`gemTam2Monster`); testler `src/battle/gemTam134.test.ts`, `src/rules/gemYoldas.test.ts`, regresyon `gemTamRegresyon.test.ts` (131 ve 132 altını); 

## Sürüm 133

133 Görev V2-HARITA B PR-B3 (`src/battle/hexV2Surum.ts` `HEX_V2_VERSION`, `hexV2On`; DECISIONS.md V2-HARITA B3): ince ızgara altyapısı: haritanın `hexFeet`'i (3 ft) yalnız 133+ savaşta duruma yazılır (132 ve altı 5 ft; 132 GEM-TAM-1'in, B3 birleştirmede 133'e taşındı), 5 ft haritada 133 = 132; 

## Sürüm 132

132 Görev GEM-TAM Faz 1 (`src/battle/gemTamSurum.ts` `GEM_TAM1_VERSION`; eski katman `data/gem-tam-eski.json` + `gemTamEski.ts`, katalog güçleri ve imza verisi `s132`; DECISIONS.md GEM-TAM-1, devam `harita/belgeler/GEM-TAM-DURUM.md`): Alphatain Thunder Breath (Ice Breath 127–131), Kadim CR 26–30, Omega Toprak Bükme (yürüme hızı; zorlu arazi yok, su/boşluk yok, kazma `diggable(…, actor)` dikey listesinden bağımsız), Yetişkin/Kadim Attribute 20 (Alfa dostlara AC +2 `acBonus`/`auraAc` ve Aberration'a +2d10, Omega düşen rakipten 25 geçici can + iyileşme kilidi `gemTam.ts`, Gamma ışınlanma engeli `noTeleport`), Genç bağları (Sigma 2/UD yeniden atma, Delta tuzak/yanılsama avantajı `saveAdvKind`, Gamma düşme hasarı yok, Alfa tepkiyle Bite), Sea Camouflage `checkAdvSkill`, yumurta hattı saf fonksiyonu `src/rules/gemEggLine.ts`; testler `src/battle/gemTam132.test.ts`, regresyon `src/sim/gemTamRegresyon.test.ts`; 

## Sürüm 131

131 Görev GEM-KADIM-DENGE (`src/battle/gemDengeSurum.ts` `GEM_DENGE_VERSION`, `gemDengeOn`; veri `data/gem-imza.json` kayıtlarında `s131`, `gemSpec` birleştirir; DECISIONS.md GEM-KADIM-DENGE): Gamma aurası 5/10/15/20 ft, kalkan Recharge 6; Sigma görünmezken yeri açığa çıkmamışsa hedef seçilemez (`range.ts` `checkReach`, `gemSigmaGizli`; saldırı/nefes/büyü yerini sonraki kendi turuna dek açar, işaret `gem131:acik`); Delta yerden 20 ft ve üstünde bütün hasara dirençli (`auras.ts` `auraResistOf`, `gemDeltaYari`) ve alçaldığı turun ilk yakın dövüş isabetinde dalış (`gem131:dalis`; ek bludgeoning + DEX save ya da Prone); Omega Kadim derin kazı, art arda en çok bir tur yer altında (`gem131:kazdi`/`yorgun`), yalnız imzayla kazar ve YZ imzayla kazdığı tur çıkmaz (`ai.ts` `gemHold`); Gamma kalkanı 2/5/50/10, Sigmatain yansıtma 0,8; sürümlü can çarpanı `s131.canCarpani` (savaş başında bir kez, savaşçıda `gemCan`; Omegatain 1,6, Deltatain 1,3); K73c boşluğu: serbest şekilli alan (`freeShapeArea`) ve fırlatılan nesne (`throwObject`) yer altındakine isabet etmez; testler `src/battle/gemDenge131.test.ts`; 

## Sürüm 130

130 Görev GEM-IMZA-HAREKET (`src/battle/gemImzaSurum.ts` `GEM_IMZA_VERSION`, `gemImzaOn`; motor `src/battle/gemImza.ts`, yaprak `gemImzaCore.ts`, veri `data/gem-imza.json`; DECISIONS.md GEM-IMZA-HAREKET): dört özgün taş ejderha hattının bonus eylemli imzası canavar yeteneği `gem-imza` (`abilitiesOf` 130+ ekler; Game Master menüsü ve YZ `gemImzaAiCommand`): Omega kazma (Yavru/Genç/Kadim sığ: bütün hasar yarı; Yetişkin derin: K73c yer altı, savaş başında `burrowFt`; tremorsense; Kadim `zorunlu` tur sonunda kendiliğinden yeniden kazar; Kadim derinde %0 ölçüldüğü için sığ), Sigma kalıcı görünmezlik (yarı canda kırılır; sonra vurana net hasarın %25/30/40/50'si, komut sonu kancası), Delta yükselme (10/20/40/60 ft), Gamma kuvvet kalkanı (süren etkide `gemKalkan`, hasar etkisi `gem_kalkan` geçici HP'den önce, Recharge 5) + iyileştirme engeli aurası (`noHeal`, `others`); Omega nefesinin iyileşme engeli 130+'da yok (`ridersA2.ts` `omegaNoHealDropped`); 128 kale gece kapısı işine ayrıldı (yerel); 

## Sürüm 129

129 Görev ALPHAZAR-RESTRAINED (`src/battle/alphazarRestrainedSurum.ts` `ALPHAZAR_RESTRAINED_VERSION`; 128 yerelde kale gece kapısı işine ayrıldı): dalış öncesi başarılı yakalama Alphatain'i kendi sonraki turunun başına dek Restrained yapar (`data/dalis.json` `yakalamaDurumu`), Game Master savaş menüsünde "Dal" düğmesi; 

## Sürüm 128

128 Görev KALE-GECE-KAPISI (`src/battle/kaleKapiSurum.ts` `KALE_KAPI_VERSION`, `kaleKapiOn`; motor `src/battle/kaleKapi.ts`, veri `data/kale-kapi.json`, DECISIONS.md KALE-GECE-KAPISI): kale gece kapısı 4 kademe (köprü + 2 zincir `gate_chain` yalnız kesici/ateş/yıldırım/soğuk, kepenk `gate_lift` Athletics toplamı 1–10/11–15/16+, kilitli kapı `gate_pick` 3 başarısızlıkta bozulur ya da kırma), köprüyü tutma `bridge_catch` (en çok 3, (15 − toplam) d6 kendi zarı ÷ tutan sayısı), Game Master `gate_gm_open` sessiz, gürültü `gate_noise` → alarm, gizlilik biter, tur başı surdan ok ve kızgın yağ; harita kuralı ve Game Master anahtarı `kapiGecidi` (kademe görseli `gorseller`), henüz hiçbir haritaya bağlı değil (fikstür `src/map/fixtures/kaleKapi.ts`, v2 gece görselleri Yerleşim aşamasında), testler `src/battle/kaleKapi.test.ts`, regresyon `src/sim/kaleKapiRegresyon.test.ts`; 

## Sürüm 127

127 Görev ALPHAZAR-HAREKET-SETI ve 126 ALPHAZAR-DALIS (`dalis.ts`, `suAlti127Surum.ts`; DECISIONS.md); 

## Sürüm 125

125 Görev HAVA-H3: hava yalnız Game Master'ın `map.weather`'ından, haritanın eski hava kuralları ve efektleri `data/hava-eski.json`'dan yalnız 124 ve altında, hava mekaniği global anahtarlarla (Hava satırı); 

## Sürüm 124

124 Görev BOSS-ATOLYESI (`src/battle/bossAtolyeSurum.ts` `BOSS_ATOLYE_VERSION`, `bossAtolyeOn`; ATOLYE-BIRLESTIR / BOSS-ATOLYESI-124: birlesik'te KANCA-122 ile ortak 122'deydi, kendi sürümüne ayrıldı (123 ANLATI-BIRLESTIR'in), 123 ve altı aynen; DECISIONS.md BOSS-ATOLYESI, şema `harita/belgeler/BOSS-PROFIL-SEMA.md`): canavar kaydı ve kâğıt boss profilinde `buyusuzSilah` (`bagisik`/`direnc`: büyülü olmayan silah/doğal saldırının B/P/S hasarı; özgün, SRD'de yok; büyülü kaynaklar `data/boss-savunma.json`), `buyuSeviyeBagisik` (karşı taraftan N. seviye ve altı büyü etkisiz, olay `spell_immune`; motor `src/battle/bossSavunma.ts`), `fazlar` (en çok 3 sıralı geçiş, fazda `gorsel`/`hiz`/savunma aç-kapa; `src/battle/bossFazlar.ts`, `phase_changed.phase` 2–4), kayıtlı canavarın şablon bağı (`Monster.sablon`/`kapali` → savaşçıda `monsterId` = şablon + `ozel`, `src/battle/ozelCanavar.ts`), regresyon `src/sim/bossAtolyeRegresyon.test.ts` (121 altını ve 123 öncesi ortak altın `bossAtolye-altin.json`; 124 = 123); 

## Sürüm 123

123 Görev ANLATI-BIRLESTIR (`src/battle/anlati123Surum.ts` `ANLATI123_VERSION`, `kumPusu123On`, `anlati123At`; DECISIONS.md ANLATI-BIRLESTIR): ANLATI-VE-MEKANIK 4'ün kum pususu (122'yi KANCA-122 ve BOSS-ATOLYESI ile paylaşıyordu) kendi sürümünde: `wormAmbush` yaratığı kuralın `canavar` parametresinden (varsayılan Ankheg), Çöl paketi Vaha'da Bükrek Yavrusu, 122 ve altı Ankheg (`scripts/k22-col-mekanikler.py`; test `src/battle/desert.test.ts`); Wild Shape/Polymorph biçim havuzuna füzyonlar (FUZYON-56'dan beri `data/canavarlar-fuzyon.json`'daki bütün Beast kayıtları, 52, kendiliğinden; `src/battle/fuzyonBicim.ts`; amaç ve beceri eki yalnız ilk altıda, `data/fuzyon-bicim.json`: lanternfin, tuskbear, hornback-ape, chameleape, hornfang, trunk-penguin; havuz kopyasına yalnız amaç becerileri, statlar ve düşman kaydı aynı; seçicide "Füzyon" etiketi; Beast olmayan dört füzyon havuz dışı), 122 ve altı yalnız SRD Beast'leri; test `src/battle/fuzyonBicim.test.ts`; 

## Sürüm 122

122 Görev KANCA-122 (`src/battle/kanca122Surum.ts` `KANCA122_VERSION`, `kanca122On`; DECISIONS.md KANCA-122): A eşya/aura kancaları (isabet ilkellerinde kritik, silaha bağlı eşyanın isabet ilkeleri yalnız bağlı silahla (tarama `harita/belgeler/KANCA122-ESYA-TARAMA.md`), `onHit.forceType`, aura `duyma`/`dcKademe`, ilkeller `iyilesmeYok`/`canCal`, `dezavantajTur`, koşullar `kendiDurum:`/`yutuldu`/`hedefTutan`/`dostBitisik`, `tepkiYok`, `sure: tur`), B imza alt sınıflar (Cuggul Korucusu, Yeniçeri, Dalgıç; imza verisinde `surumMin: 122`), D KESIM-VE-EKLEME silahlarının güçleri eşya katmanı `paket.s122` (`bag.ts`) + `onHit.forceType`, süre `hedefTurBasi`/`hedefTurSonu`, silaha bağlı pasif avantaj `attackAdvWeapon`; testler `src/battle/kanca122*.test.ts`, `kesimSilah.test.ts`, regresyon `src/sim/kanca122Regresyon.test.ts`; 

## Sürüm 121

121 Görev DENGE-DUZELT 1 (`src/battle/yz121Surum.ts` `YZ121_VERSION`): yapay zekâ Reckless Attack'ı yalnız yakın dövüş STR silah saldırısında ve saldırı zaten avantajlı değilken açar (iki taraf), regresyon `src/sim/yz121Regresyon.test.ts` (120 altını `yz121-altin.json`); 

## Sürüm 120

120 Görev MONSTER-BOSS-DENGE (`src/battle/bossDengeSurum.ts` `BOSS_DENGE_VERSION`; okuyucu `src/battle/bossDenge.ts`): Mühür Ruhu Sv.2/Sv.3, taş ejderhaları (+ Kadim evre `*wyrm`) ve Ocean-Nightmare SRD 5.2.1 boss çizgisinde (`scripts/lib/boss-egri.mjs`), 119 ve altında kayıt/saldırı eki/efsanevi eylem `data/boss-denge-eski.json`'dan (`combatantFromMonster`, `riderOf(…, v)`, `legendaryOf`), regresyon `src/sim/bossDengeRegresyon.test.ts`; 117–119 notları `data/kural-surumu.json`'da; 

## Sürüm 116

116 Görev ZIHIN-ATLAMA-1 (`src/battle/zihinSurum.ts` `ZIHIN_VERSION`; motor `src/battle/zihinAtlama.ts`, yaprak `zihinCore.ts`; DECISIONS.md ZIHIN-ATLAMA-1): kâğıt boss profilinin `zihinAtlama` alanı (`dc`, `yetenek`, `tavan`, `bos.kacinma`), eylemsiz `mind_jump` sıradaki düşmana save, başarısızlıkta zihin ona geçer (konak tarafa geçer, Attack eylemi + hareket penceresi `zihinGate`, kendi sırası da), başarılı save zinciri keser, önceki konak serbest, boş beden haritada kalır ve yalnız isabetli saldırıdan hasar alır (`damageProfile` `immuneAll` + isabet kapsamı) ve kaçınma save'i (tepki/kaynak yok, `esya` bağlı); ZIHIN-ATLAMA-2: YZ `ai.ts` `mindAiStep` (saldır, atla, konakta dostlarına saldır, `mind_return` ile dön; `data/yapay-zeka.json` `zihin`), boş beden kaçınması LR'siz, günlük `log-mind`, rozetler 👤/🧠, ölçüm `npx vite-node src/sim/zihinOlcum.ts`; testler `src/battle/zihinAtlama.test.ts`, regresyon `src/sim/zihinAtlamaRegresyon.test.ts`; 

## Sürüm 115

115 Görev ALEV-YAYILMA (`src/battle/alevYayilmaSurum.ts` `ALEV_YAYILMA_VERSION`; DECISIONS.md ALEV-YAYILMA): alev ve yanan ağ bitişik yağı, gresi (`greaseFlammable`) ve ağı tutuşturur, tutuşan komşunun element satırıyla (`data/yuzey-etkilesimleri.json` `oilSpread.surumlu`: `gibi`, `halka: tur`; satır sürüm blokları `hexResolver.ts` `rowAt`/`rowsFor`), tur başına tek halka (yayılmayla tutuşan ve doğrudan yanan ağ `fireWeb` `sonuc.bekler`: `SpellZone.yayilma`, sonraki tur başında `fireSpreadRoundEvents`), anahtar `mixOilSpread`; testler `src/battle/alevYayilma.test.ts`; 

## Sürüm 114

114 Görev YZ-DUZELT (`src/battle/yz114Surum.ts` `YZ114_VERSION`, yardımcılar `src/battle/yz114.ts`, parametreler `data/yapay-zeka.json` `yz114`): yapay zekâ iki taraf: bonus eylemin konsantrasyon büyüsü daha iyi konsantrasyon eylemini eleyecekse atılmaz (`ai.ts` `concBlocks114`), yukarı slot adayları ve kalan yuvaya göre maliyet (`withUpcast`, `slotCostFactor`), YZ kipi tekil/grup (`aiKip`; `ai/evaluate.ts` `kipParts`, tekil yakın dövüşçü kapanır), Kör Nokta Cübbesi +3 konsantrasyon (`paket.s114`, `koruma.konsantrasyonBonusu`); testler `src/battle/yz114.test.ts`, regresyon `src/sim/yz114Regresyon.test.ts` (113 altını `yz114-altin.json`); 

## Sürüm 113

113 Görev BOSS-ESYA-KANCA (`src/battle/bossEsya113Surum.ts` `BOSS_ESYA113_VERSION`; yorumlayıcı `src/battle/paket/p113.ts`): Mora ve Tarvok imza eşyalarının kancaları katalog eşyasında `paket.s113` (yalnız 113+ kurulan savaşçıya; ilkeller `alanKurtulma`, `tasYankisi`, `tepki` `hasarAlinca`/`tekHedef`/`sonraKayFt`, `kaynakYenile` `dusmanOlayi`, `gorunmezlik` `hasarlaAcilir`, `olumdenDon` `gecicCan`/`patlama`/`ekKaynak`, `direnc` `azalt`), Hükümdar Vuruşu turda bir ve tür seçimli, boss profili `yz.rol`/`yz.kaynak`/`yz.esyaOnceligi` (`ai/evaluate.ts` `bossYzParts`, `data/yz-roller.json` `bossYz113`); sim `kagit:` düşmanı ve `sim:boss -- --kural-surumu N`; testler `src/battle/bossEsya113.test.ts`, regresyon `src/sim/bossEsya113Regresyon.test.ts`; kayıt sürümü değişmedi; 

## Sürüm 112

112 Görev HEROIC-INSPIRATION-TAM (entegrasyon 2026-11-28: 111 yerine 112, `harita/belgeler/ENTEGRASYON.md`; `src/battle/heroic112Surum.ts` `HEROIC112_VERSION`; SRD 5.2.1 s. 7; belge `harita/belgeler/HEROIC-INSPIRATION.md`): hakkı olan her oyuncu karakteri (`hi112`) Heroic Inspiration'ı kullanır, Game Master savaşta verir (`grant_inspiration` → `inspiration_granted`; en çok 1, aktar/kaybolur); sürümsüz: hak kâğıtta `resources.heroicInspiration` (`src/rules/heroicInspiration.ts`, savaş sonu yazılır), Serüven `ilham_ver` ve düğüm ödülü `reward.ilham`, kart/kurulum/Serüven ✦ rozeti (`src/ui/HeroicGrant.tsx`); 

## Sürüm 111

111 Görev SAKATLIK-S1 (`src/battle/sakatlikSurum.ts` `SAKATLIK_VERSION`; ev kuralı `sakatlik`, varsayılan kapalı; tablo `data/sakatlik.json`, motor `src/battle/sakatlik.ts`: savaş başı işareti `withSakatlikMarks` yalnız parti kâğıdına `sakatlikOn`, `dying.injury`, savaşçıda `sakatliklar`, baskın tür `dominantType`; S2: karakterde `CharacterStatus.sakatliklar` (dinlenme silmez, savaş başında `sakatlikStart`), Serüven anahtarı `sakatlik` (varsayılan açık, `seruvenHouse`), tapınak `sakatlik_tedavi` (`data/sakatlik.json` `tapinak`), gösterim `src/ui/SakatlikList.tsx`; S3-A: şifa eşlemesi `data/sakatlik.json` `sifa`/`yalnizTapinak`/`layOnHands`/`buyuKurali`, olay `injury_healed` (+ `drain_restored.keep`), Lay On Hands `use_feature.injury`, büyü `choice: 'sakatlik:<id>'`, kamp `sakatlik_sifa`, kural kapalıyken mevcut sakatlık uygulanır, tapınak günü = uzun dinlenme; S3-B arayüz: kamp `CampHeal` + `sakatlikSifaSecenekleri`, `SakatlikList` `actions`, savaşta büyü kartı sakatlık seçimi ve Lay On Hands "Sakatlık kaldır", "Şifa evi" → "Tapınak"; belge `harita/belgeler/SAKATLIK.md`, testler `src/battle/sakatlik.test.ts`, regresyon `src/sim/sakatlikRegresyon.test.ts`); 

## Sürüm 110

110 GECE-KATALOG-KALAN (`src/battle/katalog110Surum.ts` `KATALOG110_VERSION`; DECISIONS.md): katalog ⚠ düzeltmeleri (aura `everyRounds`, `ownerTurnStart`), `data/katalog-gucler.json` `s110` katmanı (`gucOf`), eşya kancaları `paket.s110` (`scripts/katalog-kanca-110.py`; yeni ilkel koşulları `hedefDurum:`/`hedefTur:`/`hedefBoyut:`/`kritik`…), Out-of-Time büyü iptali, dokunaç yakalama sınırı, düşük yerçekimi, Dream Call (`src/battle/katalog110.ts`), regresyon `src/sim/katalog110Regresyon.test.ts`; 

## Sürüm 109

109 Görev KATALOG-GUC-TAM (`src/battle/katalog109Surum.ts` `KATALOG109_VERSION`; veri `data/katalog-gucler.json` ← `python scripts/katalog-gucler.py`, motor `src/battle/katalog109*.ts`, süren etkide `k109`; kayıt sürümü 28 aynı): KATALOG-SIGMAYAN güçleri (canavar aurası, katalog A2 ekleri + `splash`/`dropConc`, direnç delme, zorla harekete bağışıklık, iyileşme çarpanı/mühür, save yolunda ikinci hasar, çok hedefli save saldırısı, alan bırakma, yetenek/efsanevi yamaları ve `heal`/`seal`/`pull`, Faz 2 eklemeleri, Size Shift, Out-of-Time ikinci tur, Crystal Shell, LR etki silmesi, Rebirth from Ashes, Soul Bond, Groggy Veil, Armor's Betrayal, mücevher binek bağı); mühür taşı yuvaları sürümsüz (`src/rules/sockets.ts`, `data/yuva-kurallari.json`, karakterde `yuvalar`; gevşek taş etkisiz); kalanlar `harita/belgeler/KATALOG-SIGMAYAN.md`; testler `src/battle/katalog109.test.ts`, `src/rules/sockets.test.ts`, regresyon `src/sim/katalog109Regresyon.test.ts`; 

## Sürüm 108

108 Görev KATALOG-ON-HAZIRLIK (`src/battle/riderResist108Surum.ts` `RIDER_RESIST_VERSION`, `riderResist108On`): canavar saldırısının ek hasarı (`riders.ts` `riderExtras`) hedefin direncini kurtarmalı hasarla aynı tek yoldan okur (`profileIn`: süren etki direnci dahil), 107 ve altı yalnız kalıcı direnç; testler `src/battle/riderResist108.test.ts`, regresyon `src/sim/riderResist108Regresyon.test.ts` (107 = 108 = MC3 altını); 

## Sürüm 107

107 Görev KATALOG-F0 (`src/battle/faz2Surum.ts` `FAZ2_VERSION`, `faz2On`; mekanik donmasına bilinçli istisna, DECISIONS.md): yarı can fazı, canavar kaydında isteğe bağlı `faz2` bloğu (`Faz2Block`, doğrulama `src/rules/faz2Schema.ts` `faz2Errors`; `combatantFromMonster` kopyalar, savaşçıda `faz2`), can ⌊maxHp × eşik⌋'e inince komut sonu kancasında bir kez `phase_changed` (`src/battle/faz2.ts`; geçici HP, süresiz etki `faz2:<id>` (AC, saldırı/hasar zarı, eklenen direnç/zayıflık/bağışıklık), temel dizilerden kaldırma, Recharge dolumu, Recharge alan çarpanı `areaScale` (`monsterAreaOf`), ek efsanevi hak `legendaryExtra` (`legendaryUses`), savaşçıda `faz: 2`, jetonda Ⅱ rozeti); tasarım `harita/belgeler/KATALOG-F-TASARIM.md` §3, testler `src/battle/faz2.test.ts`, regresyon `src/sim/faz2Regresyon.test.ts` (106 = 107 = MC3 altını); 

## Sürüm 106

106 Görev SRD-TAMAMLAMA-1 (`src/battle/srd106Surum.ts` `SRD106_VERSION`, `srd106On`; SRD 5.2.1): Preserve Life her taraftan Bloodied yaratık ve yaratık başına miktar sorusu (`cleric.ts` `preserveAmount`, öneri eski dağıtım), Land's Aid iyileşmesi aynı eylemin hasarından sonra (`druid.ts`), Elixir of Health / Potion of Vitality eşya yolunda durum temizleme ve bütün Exhaustion (`items.ts`, `use.cureExhaustion`); testler `src/battle/srd106.test.ts`, regresyon `src/sim/srd106Regresyon.test.ts` (105 = 106 = MC3 altını); çoklu sınıf SRD denetimi `harita/belgeler/MC-SRD-DENETIM.md`; 

## Sürüm 105

105 Görev MC3 (`src/battle/mc3Surum.ts` `MC3_VERSION`, `mc3On`; SRD 5.2.1 s. 25–26): çoklu sınıflı oyuncu savaşçısı: ortak Spellcasting yuvası + ayrı Pact Magic havuzu (`Combatant.pactSlots`, `cast_spell.pact`, `slot_spent.pact`), büyünün sınıfı ve sınıf başına DC/saldırı (`spellByClass`, `spellClassOf`; `src/battle/mc3.ts` `mcCastView`: `cast_spell` gölge durumda yürür, olaylar gerçek duruma), 104 ve altında çoklu sınıflı sayfa MC öncesi gibi (ilk sınıf + toplam seviye; `combatantFromSheet`); arayüzde yuva seçicide "Pact"; Görev MC4 (aynı sürüm): kit, kaynak ve Invocation sınıf başına o sınıfın seviyesiyle (`mcImpl.ts` `kit`/`resources`/`invocations`), savaşçıda `classLevels`, savaş içi sınıf seviyesi `src/battle/classLevel.ts` (`featureLevel`, `resourceLevel`; imza `imzaLevel`, paket `paketLevel`), dinlenmede `characterRest.ts` `resourceClassLevel`, Channel Divinity `channelDivinity@<sınıf>` (K6), Weapon Mastery en yüksek hak (K5), Lifedrinker zar havuzu `hitDice.pool` + `hit_die_spent.die`, testler `src/battle/mc4.test.ts`; testler `src/battle/mc3.test.ts`, regresyon `src/sim/mc3Regresyon.test.ts` (`MC3_TOHUM`; altın `src/sim/mc3-altin.json` ← `scripts/mc3-eski-yeni.ts`, MC3 öncesi `304bcb60` (KARAR104 ve KARAR104-KALAN dahil): tek sınıflı savaşçılar 104 = 105, 25 ve 26 sürümlü kayıtlar, 105 = 104 imzaları); 

## Sürüm 104

104 Görev KARAR104 (`src/battle/karar104Surum.ts` `KARAR104_VERSION`, savaşçıda `k104` işareti; DECISIONS.md KARAR104, testler `src/battle/karar104.test.ts`): Storm of Vengeance 2–10. tur aşamaları (büyü verisinde `k104` bloğu `zone.stages`, `stormStage.ts`, olay `zone_stage`), boğulma (süren etkide `noBreath`, `underwater.ts` `smothered`), likantrop laneti (`lycanthropy`, karakterde `CharacterStatus.lanet`, sonraki savaşa `withStatus` taşır; 0 HP'de Game Master'ın tarafında 10 HP'li canavar: `src/battle/lycanthrope.ts`, `retreated.floor` `likantrop`, karakterde `lanet.donustu`), yapışma (`src/battle/attach.ts`, A2 verisinde `yapisma`: Stirge/Darkmantle/Cloaker; Cloaker paylaşımı türlü `takenByType`, Darkmantle bağlıyken hız 0 `speedZero`/`attachHold`), eşya ↔ silah bağı (`data/esya-silah-bagi.json`, `src/rules/itemBinding.ts`, karakterde `silahBagi`, `k104Alt`), otomatik seçimler "Sor"a bağlı (`rules/choice.ts` `askPicks`: Sculpt Spells, Preserve Life, Land's Aid, Superior Hunter's Prey, Intimidating Presence, Stroke of Luck, Storm of Vengeance yıldırım hedefleri); KARAR104-KALAN (aynı sürüme eklendi, DECISIONS.md KARAR104-KALAN): Cutting Words ıskada atılan hasar zarında (Acid Arrow), Quivering Palm Attack eyleminin bir saldırısıyla biter (`use_feature` `choice: 'end'`, `apex.ts` `palmEnding`), Hurl Through Hell sorulur, turda bir, Pact slotuyla yenilenir, hedef Banishment gibi kaybolur, Dark One's Own Luck sorulur ve eklenince harcanır (`ExtraDie.spendAlways`), Supreme Sneak siperi tur sonunda (`stealth.ts` `supremeSneakEndEvents`), Unconscious elindeki silahları düşürür ve yapay zekâ kendi silahını yerden alır (`heldItems.ts` `unconsciousDropEvents`/`ownDroppedNear`), Swarm ışınlanma/itme/GM yerleştirmesinde de paylaşır (`movement.ts` `arrivalOccupant`), Ready yanıtlarına Dash/Disengage/Dodge/Help/Hide/Utilize (`data/hazirla.json` `surum: 104`, `readyResponsesFor`, iç komut `commands.ts` `readyInner`); sürümsüz: 0 HP'de uzun dinlenme Normal SRD (1 HP ile kalkar), Kolay ev kuralı (`longRestStatus` `zeroHp`, yolculuk `zeroHpLongRest`, Serüven anahtarı `kolayDinlenme`), kalkışın 1d4 saati yolculuk ve Serüven (`saat` varsa) saatine eklenir (`zeroHpWakeHours`, olaylarda `wakeHours`); 

## Sürüm 103

103 Gece kuyruğu Aşama 4 KAPSAM103 (`src/battle/kapsam103Surum.ts` `KAPSAM103_VERSION`, savaşçıda `k103` işareti): canavar inisiyatifi SRD stat bloğundan (`data/monsters.json` `initiative`, `srdPage`; özel canavarda DEX), Adult/Ancient Gold Dragon Weakening Breath (`data/srd-duzeltme.json` surum 103), Cloud Giant Misty Step (`canavar-yetenekleri.json` `surum`), Sphinx Weight of Years (`efsanevi.json` `surum`), Empowered Evocation yalnız Wizard büyüsü + INT, Reliable Talent kilit açmada, Gift of the Depths su soluma; testler `src/battle/kapsam103.test.ts`; 

## Sürüm 102

102 Gece kuyruğu Aşama 3 BUYU-TAM (`src/battle/buyuTamSurum.ts` `BUYU_TAM_VERSION`, büyü verisinde `b102` bloğu en son birleşir; tarama `harita/belgeler/BUYU-TAM-TARAMA.md` ← `npx vite-node scripts/buyu-tam-tarama.ts`, efekt eksikleri `harita/belgeler/BUYU-EFEKT-EKSIK.md` ← `node scripts/buyu-efekt-eksik.mjs`): Confusion yukarı slot yarıçapı (`executeAreaCast` `upcast.radiusFt`), Etherealness Ethereal etkisi + yukarı slot hedefleri (`includeSelf`, `castRangeFt`), Earthquake konsantrasyon bozma, Conjure Elemental 10 dakika, Mass Cure Wounds 30 ft küre (`healSphereFt`); testler `src/battle/buyuTam102.test.ts`; 

## Sürüm 101

101 Gece kuyruğu Aşama 2 KARAR101 (`src/battle/karar101Surum.ts` `KARAR101_VERSION`, `karar101On`; motor `src/battle/karar101.ts`; SRD 5.2.1, DECISIONS.md KARAR101): sürünme + zorlu arazi ft başına 3 ft (`movement.ts`), Knocking Out (yakın dövüşle 0 HP'ye düşüren saldıran seçim istemiyle 1 HP + Unconscious, `knockOutFx`; bayıltılan `knockedOut` yenilmiş sayılır `winnerOf`; HP kazanınca ya da ilk yardımla (`stabilize`, DC 10 Medicine) uyanır; yapay zekâ bayıltmaz), Dash eki Dash anındaki hızdan (`economy.dashFt`, `speedHexes`, `walkBudgetHexes`), `nightVision` yeni savaşta varsayılan açık (`kural-kontrol.json` `acikSurum`, `specDefault`), yakalama tutarken Two-Handed yok / Versatile tek elle (`grappleHands`) + `release_grapple` (eylemsiz), High Jump koşusu `walkStreak` ("immediately before"), Stone's Endurance her hasarda (`damageEffects` `stoneEnduranceFx`, tepki `anyDamage`), kalkan tak/çıkar `shield_toggle` (Utilize, olay `shield_changed`, `shieldAc`/`shieldOff`), Dropping Prone `drop_prone`; testler `src/battle/karar101.test.ts`; 

## Sürüm 100

100 Görev KALAN100 (`src/battle/kalan100Surum.ts` `KALAN100_VERSION`, `kalan100On`; genel savaş denetiminden ertelenen kalanlar, `harita/belgeler/GENEL-SAVAS-DENETIM.md` "Düzeltme durumu", DECISIONS.md KALAN100): Tiny/iki boy küçük yakalananı sürüklemek ek maliyetsiz (`movement.ts`), saldırı ekinden gelen süreli Charmed büyüleyene saldırıyı engeller (`range.ts` `charmedAgainst`), Grapple boş el ister (`forced.ts` `freeHands`: kalkan + tutulan yakalamalar), nesne etkileşimleri (aç/kapa, al, bırak, yerden alma) turda tek serbest bütçe, ikincisi Utilize (`economy.ts`, `action_used.interaction`), büyüsüz High Jump yerinde zıplamada (`srdHighJumpFt`, `highJumpFt`), yapay zekâ yetişemeyince Dash (`ai.ts` `dashCommand`); sim partisinde Bor ve Rook kalkan + Javelin; ertelenenler (sürünme + zorlu arazi doğrulanmadı, Dash yürüme/uçuş ayrımı, E26, `nightVision`, Knocking Out, Stone's Endurance ortak kancası, Nick, kalkan tak/çıkar, eşya ↔ silah bağı) belgede; 

## Sürüm 99

99 Görev TE99 (`src/battle/te99Surum.ts` `TE99_VERSION`, `te99On`, savaşçı işareti `te99`; tür/feat/eşya denetimi düzeltmeleri, `harita/belgeler/TUR-FEAT-ESYA-DENETIM.md` "Düzeltme durumu", DECISIONS.md TE99): tür kaynakları savaş başında dolmaz (`data/class-features.json` `race` kaynakları, dinlenme kuralı veride), eşya yükü karakter durumunda (`src/rules/itemCharges.ts`, veride `recharge`), tür save avantajları bütün save yollarında (`saveVs`), kalkanla Two-Handed saldırı yok (`shieldBlocked`), Mage Armor tabanı `acBase` + `acExtra`, eğitimsiz zırh inisiyatif/Gizlen dezavantajı ve yalnız STR/DEX saldırısı, Savage Attacker/Blink Steps/Irresistible Offense (`profileIn(…, source)`), Ammunition +N/Slaying cephaneye, Javelin of Lightning tür değişimi, Potion of Speed/Poison, Loading silah başına, Push 5 ft, doğaçlama 1d4, Alchemist's Fire söndürme (`escape`), Thieves' Tools (`toolProfs`), Giant Ancestry (tetik `giant`), Peerless Aim/Improve Fate/Heroic Inspiration kararı (tetik `boon`); sürümsüz: Human Versatile `speciesFeat`, tür becerisi `data/races.json` `skillChoice`, soy büyüsü yeteneği `lineageAbility`, Fighting Style feat'i ASI yuvasında, Spell Recall Pact Magic'e kapalı, geçmiş bonusu zorunlu, kalkan kaydı `data/armor.json` `SHIELD`; testler `src/battle/te99.test.ts`; 

## Sürüm 98

98 Görev B98 (`src/battle/b98Surum.ts`; Bardic Inspiration kararı, fırlatılan Melee silah smite, Lay On Hands herhangi yaratık); 

## Sürüm 97

97 Görev B95-B (`src/battle/sinif97Surum.ts` `SINIF97_VERSION`, `sinif97On`, savaşçı işareti `sinif97`; Barbarian/Fighter/Monk/Rogue denetim düzeltmeleri, `harita/belgeler/{BARBARIAN,FIGHTER,MONK,ROGUE}-DENETIM.md`, DECISIONS.md B95-B); 

## Sürüm 96

96 Görev GENEL96 (`src/battle/genel96Surum.ts` `GENEL96_VERSION`, `genel96On`; yardımcılar `genel96.ts`; savaşçıda `srd96` işareti; genel savaş denetimi `harita/belgeler/GENEL-SAVAS-DENETIM.md`, SRD 5.2.1): ölüm save'iyle stabil olunca sayaçlar 0/0, Unconscious → Prone (uyanınca kalır; düşürme ertelendi), önce direnç sonra zayıflık (`adjustDamage` `srdOrder`), Poisoned kontrol dezavantajı ve pasif Algı ±5, Petrified direnç + Poisoned bağışıklığı, Exhaustion/Prone (Shove) bağışıklığı, saldırı zarı atan gizlenmiş açığa çıkar (`attackRevealEvents`), Ready hareketi kendi turunun Disengage/Dash'ini taşımaz, Tiny ve iki boy farklı düşmanın altıgeninden geçiş, stabilize ortak kontrol yolu (doğal 20/1 yok) ve arayüzde "Stabilize et", Spare the Dying herhangi yaratık + cantrip menzili, Kaçın Blinded/hız 0'da işlemez, Yardım eden yararlanmaz, kalkma şu anki hızın yarısı, Long Jump zorlu iniş DC 10 Akrobasi, ikinci etkileşim Utilize, menzilli bitişik düşman görmeli, Stonecunning Tremorsense görme değil; testler `src/battle/genel96.test.ts`; 

## Sürüm 95

95 Görev SWARM95 (`swarm95Surum.ts`); 

## Sürüm 94

94 Görev B94 (`src/battle/b94Surum.ts` `B94_VERSION`, `b94On`; Bard/Druid/Paladin/Ranger denetim düzeltmeleri, `harita/belgeler/{BARD,DRUID,PALADIN,RANGER}-DENETIM.md`, DECISIONS.md B94); 

## Sürüm 93

93 Görev B93 (`src/battle/buyucu93Surum.ts` `BUYUCU93_VERSION`, `buyucu93On`; Cleric/Sorcerer/Wizard/Warlock denetim düzeltmeleri, `harita/belgeler/{CLERIC,SORCERER,WIZARD,WARLOCK}-DENETIM.md` "B93" bölümleri): tek zar ekleri `oneDieBonus.ts` (Empowered Evocation, Elemental Affinity), Divine/Primal Strike kendi turunda, Turn Undead kaçış ve kaynak düşünce biter (`endsIfSourceDown`), Divine Intervention hazırlanmamış büyü (`anyList.ts`), Greater DI 2d4 bekleme (`CharacterStatus.waits`), Potent Cantrip ıskada, Hurl Through Hell büyü saldırısında, Quickened kısıtı (`economy.leveledCast`/`quickened`), Extended SRD süresiyle, Innate Sorcery Draconic Spells'e (`classSpellsAlways`), yaratılan slot (`createdSlots`), YZ Metamagic (`withMetamagic93`); sürümsüz: Serüven seviye atlama/uzun dinlenme seçimleri tek yardımcı `src/rules/levelChoices.ts` + `data/secim-degisim.json` (komut `set_choices`, Builder `choices` kipi), Arcane Recovery seçimi, Font of Magic savaş dışı, Spell Mastery/Signature kitaptan, Ritual Adept `ritualOnly`, Evocation Savant `spellbookBonus`, Pact of the Tome cantrip'leri, Magical Cunning miktarı, 28 Invocation TR açıklaması; 

## Sürüm 92

92 Görev WS92 (`src/battle/ws92Surum.ts` `WS92_VERSION`, `ws92On`): Swallow (yutulan midede `swallow92.ts`: konum yutanınki, Total Cover, Bite yasağı, ceset çıkışı), Wild Shape ve biçim özelliklerinin SRD 5.2.1 uyumu, ayrıntı DECISIONS WS92; 

## Sürüm 91

91 Görev WS91 (`src/battle/shape91Surum.ts` `SHAPE91_VERSION`, `shape91On`; SRD 5.2.1 s. 43 "Game Statistics", s. 153): Wild Shape/Polymorph biçimine stat bloğunun kalanı savaş başındaki canavar kurulumunun aynı geçişinden (`monsterSetup.ts` `setupMonster`; `src/battle/shapeMonster.ts` `shapeMonsterPart`, olayda `shape_changed.stats.monster`): Darkvision ve özel duyular, direnç/bağışıklık/zayıflık (Wild Shape'te kendi ∪ biçim ⚠), durum bağışıklığı, Spider Climb/tırmanma, Web Walker, kazma, işaretler ve pasifler (Flyby, Agile, Swarm…), Pack Tactics, tepkiler, yetenekler ve hakları, Wild Shape'te save'li/şarjlı eylemler (Web); geri yükleme `shape.prev.mon` (`src/battle/shapeMonsterCore.ts` `withMonsterPart`/`withoutMonsterPart`), canavar veri aramaları (yetenek, ek etki, Multiattack planı, efsanevi eylem, su soluma) biçimin kimliğiyle `formMonsterId`; Polymorph'ta canavar hedefin kendi canavar etkileri/işaretleri/hakları biçim süresince kalkar, bitince kalan geçici HP gider; Hover'lı canavar Prone/Incapacitated/hız 0'da düşmez (s. 183; işaret `hover`, `altitude.ts` `staysUp`), Archmage "Charmed (with Mind Blank)" (s. 305; `monsterTraits.ts` `withSpell`); testler `src/battle/shape91.test.ts`, regresyon `src/sim/shape91Regresyon.test.ts` (`SHAPE91_TOHUM`: 89 altın f458a3fc; 91 = 89, biçime giren slotsuz Druid vakası hariç); 

## Sürüm 90

90 Hazırla (Ready) eylemi, SRD 5.2.1 s.186–187 (`src/battle/readySurum.ts` `READY_VERSION`, `readyOn`; motor `src/battle/ready.ts`, tetikler `data/hazirla.json`): komut `ready` (eylem; tetik + yanıt), olaylar `readied`/`ready_released`/`ready_lapsed` (kayıt sürümü 24), savaşçıda `readied`; tetikler veride (düşman erişime/altıgene/30 ft içine girer, saldırır, dosta/bana saldırır, büyü yapar, hareketini bitirir; kancalar `registerAfterStep`/`registerAfterAttack`/`registerCommandEnd`, algılanabilir: `hiddenTo`/`canSee`, `sourceId` yalnız o yaratık), yanıt tepkiyle (`canReact`/`reactionUsed`, fırsat saldırısıyla ortak hak, önce tetiklenen) ve `askReaction` (trigger `ready`; Sor/Her zaman/Asla): tek saldırı (`attack_resolved.ready`, Extra Attack yok), hızın kadar hareket (`moved.reaction`, turun hareketinden düşmez; yürüyüş yola giren yaratığın altıgeninde durur), büyü (döküm süresi eylem; slot hazırlarken harcanır, geri gelmez; tutma konsantrasyonu `ready:<büyü>`, bozulursa `ready_lapsed`; hedef salınırken seçilir; salma iç komut `cast_spell.fromReady`, dışarıdan reddedilir; konsantrasyonlu büyü tek konsantrasyon); sonraki tur başında, Incapacitated, düşme ve haritadan ayrılmada biter; Time Stop'ta başkasının hazırlığı tetiklenmez; ele geçirilmiş beden/ele geçiren ve kontrollü binek hazırlayamaz, Wild Shape'te büyü hazırlanamaz; yapay zekâ kullanmaz; arayüz `src/ui/ReadyPanel.tsx` (Özel ▸ Diğer ▸ Hazırla), rozet ⏳, tepki sorusu "Hazırlanan eylemi uygula?"; testler `src/battle/ready.test.ts`, `src/ui/readyPanel.test.tsx`, matris `src/sim/matris/hazirla.ts`, regresyon `src/sim/readyRegresyon.test.ts` (`READY_TOHUM`: 89 altın 61610a31, 90 = 89); 

## Sürüm 89

89 Görev D3 (`src/battle/srdD3Surum.ts` `SRD_D3_VERSION`, `srdD3On`; SRD 5.2.1 farklarının kapanışı, kapanış tablosu `harita/belgeler/SRD-VERI-DOGRULAMA.md` "Kapanış"): Draconic Spirit Shared Resistances (çağıran büyünün hasar türü seçimine direnç, konsantrasyonla; `summons.ts` `sharedResistanceEvents`, veri `sharedResistance`, eski değer `data/srd-duzeltme.json` `surum: 89`; katman aynı alanın çok sürümlü düzeltmesini yeniden eskiye sarar), süren etkinin verdiği durumlar (`effect_added` `grants`) durum bağışıklığına takılır (`src/battle/srdD3.ts` `grantsAfterImmunity`/`effectImmune`: taşıyıcı Charmed/Frightened ya da hepsi bağışıksa etki tutmaz, yoksa yalnız bağışık durum düşer; `data/srd-d3.json`), Vampire Familiar aynı taraftaki Vampire'dan Charmed olur (`efendiIstisnasi`, etkide `immuneExcept`), Wild Shape becerileri biçimin değiştiricisiyle ve stat bloğundaki yüksekse o, Polymorph'ta stat bloğundan (`druid.ts` `wildSkills`, `ShapeStats.skills`); testler `src/battle/srdD3.test.ts`, regresyon `src/sim/srdD3Regresyon.test.ts` (`SRDD3_TOHUM`: 88 altın 18d86fc8); 

## Sürüm 88

88 Görev D2 (`src/battle/srdD2Surum.ts` `SRD_D2_VERSION`, `srdD2On`): savaş sırasında eklenen canavarlar (büyüyle çağrı ve kurulum ritüeli, paket çağrısı, canavar yeteneğiyle çağrı, Finger of Death zombisi, Orman takviyesi ve kemik yığını, kum pususu, buz mühür, kat değişimi) savaş başındakiyle aynı tek girişten geçer (`src/battle/monsterSetup.ts` `setupMonster`/`lateMonster`/`lateSummonEvents`; `monsterTraitSetup` + `monsterAbilitySetup` canavar başı, `withMonsterTraits`/`withMonsterAbilities` de bunları kullanır): canavar özellikleri ve yetenekleri; çağrı blokları SRD 5.2.1'e göre (`data/summons.json`, eski değer `data/srd-duzeltme.json` kayıtta `surum: 88`; `summonDef`/`summonCreature` sürüme göre): Draconic Spirit yüzme 30, Blindsight 30, Charmed/Frightened/Poisoned; Animated Object Poison/Psychic, Blindsight 30, beş durum bağışıklığı; Find Familiar 24 biçim (CR 0 Beast); 87 ve altı eski davranış; testler `src/battle/srdD2.test.ts`, regresyon `src/sim/srdD2Regresyon.test.ts` (`SRDD2_TOHUM`: 87 altın 083e4b93); 

## Sürüm 87

87 Görev WS87 (`src/battle/wildShape87Surum.ts` `WS87_VERSION`, `ws87On`; SRD 5.2.1 s.43, s.153; ayrıntı DECISIONS.md): biçimin yüzme hızı Wild Shape ve Polymorph'ta (Game Master anahtarı `bicimYuzme`, `bicimYuzmeOn`; `shapeStats`/`shapeOptsAt` `swimFt`, reducer `syncWater`, çok derin su), seviyede artık alınamayan ya da Beast olmayan seçili biçimler sayılmaz, kayıtta kalır (`druid.ts` `validKnownForms`; oluşturucu `FormPicker` "artık uygun değil" notu ve yüzme hızı), Wild Shape kurtarma yetkinliği korunur, stat bloğu kurtarması yüksekse o (`wildSaves`), Polymorph INT/WIS/CHA ve kurtarmalar biçimden, Barbed Devil/Medusa "ya … ya da" Multiattack'ı `data/multiattack.json` `secenekler` (`monsters.ts` `multiOptionsAt`, `multiOptionChoice`; plansız düğme tek seçenek, plan tek seçeneğe sığmalı); testler `src/battle/wildShape87.test.ts`, regresyon `src/sim/ws87Regresyon.test.ts` (`WS87_TOHUM`: 86 altın 15ad4633, 87 çökmesiz); 

## Sürüm 85

85 boş; 

## Sürüm 86

86 Görev D1 (`src/battle/srdD1Surum.ts` `SRD_D1_VERSION`, `srdD1On`): SRD 5.2.1 veri düzeltmeleri (harita/belgeler/SRD-VERI-DOGRULAMA.md): veri dosyaları SRD değerini tutar, 85 ve altı eski değeri `data/srd-duzeltme.json` katmanından okur (`src/battle/srdD1.ts`: `monsterAt`, `creatureTypeAt`, `swimSpeedAt`, `srdKayit`; `combatantFromMonster` `kuralSurumu` (yoksa `defaultRuleVersion()`), `startBattle` `srdD1Revert`, sonradan eklenen canavarlar savaşın sürümüyle; Wild Shape `eligibleForms`/`availableForms`, Polymorph, Karadul, `monsterTraits`, `monsterAbilities` `entryOf`, `monsters.ts` `multiSpecOf` sürüme göre): 23 yaratık türü, 23 canavarda durum bağışıklığı notu, yetenek puanı/kurtarma (Giant Centipede, beyaz ejderhalar, Bandit Captain), Elephant/Remorhaz/Purple Worm/Ice Mephit/Cat değerleri, Giant Frog/Toad yutması kurtarmasız ve tur sonunda (kurbağa Small, kusar; `swallow.at`/`disgorge`), Clay Golem Multiattack 2 (Hasten turunda 3: `ifUsed`, `trait_turn` `mab:hasten`), 7 yüzme hızı; testler `src/battle/srdD1.test.ts`, `src/data/srdCanavar.test.ts`, regresyon `src/sim/srdD1Regresyon.test.ts` (`SRDD1_TOHUM`: 85 altın a26ef5c3, 86 çökmesiz); 

## Sürüm 84

84 Control Water girdabı (`src/battle/girdapSurum.ts` `GIRDAP_VERSION`, Game Master anahtarı `controlWaterWhirlpool`; ayrıntı `data/kural-surumu.json`); 83 mekanik matris düzeltmeleri (`src/battle/matrisSurum.ts` `MATRIS_VERSION`, `matrisOn`; durum bilmeyen save yolu için savaşçıda `srd83` işareti (`startBattle` + `syncAuras`); büyü verisinde sürüm bloğu `m83`; özet: Restrained DEX save dezavantajı, "görebildiğin" hedef büyüleri, Counterspell'le durdurulan büyü etkisiz, tepki büyüleri yalnız tetikle, alan büyülerinin yapım anı save'i/tetik zamanı, kayan bulut (Cloudkill, Incendiary Cloud) save'i, Holy Aura dost yayılımı (`allyAura`), Weird/Compulsion alanı, Suggestion süresi, Shining Smite görünmezlik, alan/duvar hasarı yüzey çözücüsünde, Arcane Hand yumruğu büyücünün durumlarıyla, Rust Monster Antennae yalnız metale; kararlar K01 büyülenen zarar vermeyen büyüyü büyüleyenine yapabilir (`spellHarms`), K02 Spirit Guardians/Conjure Woodland Beings yapımda save yok, K03 güç/kılıç/ruh saldırısında Prone 5 ft gücün yerinden (Arcane Sword güç modeli), K04 Conjure Elemental tekrar save'i sonraki turdan; düzeltme listesi ve sürümlü/sürümsüz ayrımı DECISIONS.md, rapor `harita/belgeler/MEKANIK-MATRIS.md`, regresyon `src/sim/matrisRegresyon.test.ts`, testler `src/battle/matris83.test.ts`); 80–82 notları `data/kural-surumu.json`'da; 

## Sürüm 79

79 Kuyruk K75 (`src/battle/k75Surum.ts` `K75_VERSION`, `k75On`): YZ eğitimli bineğe `mount`/`dismount` (`ai/k75.ts`, `Combatant.egitimli`), süreli Charmed/Frightened Protection from Evil and Good'a takılır (`reduce.ts` `condition_changed`), P9 tepki ilkellerinde save alt soy dezavantajına bakar; testler `src/battle/k75.test.ts`; 

## Sürüm 78

78 Görev AS2 (`src/battle/as2Surum.ts` `AS2_VERSION`): 120 alt sınıf hep seçilebilir, savaşta imza alt sınıfları ve Karadul Çemberi ev kuralına bakmadan çalışır (`imzaOn`, `karadulOn`); 77 ve altı kayıt/replay ev kuralı kapısıyla; bu bayraklar Game Master panelinde gizli; 

## Sürüm 77

77 Görev AS1a (toplu, `src/battle/altSoySurum.ts` `ALT_SOY_77_VERSION`): alt soyun hasar/durum kurtarma dezavantajı ek paket, imza, eşya, harita `saveEffect`, Trip, `grapple.ts`, tepki ve boncuk kurtarmalarında da (`SaveCtx.genis`; 77+ savaş başında alt soy etkisine `saveDisVsGenis`); testler `src/battle/as1a77.test.ts`, regresyon `src/sim/as1a77Regresyon.test.ts`; 

## Sürüm 76

76 Kuyruk K74 (`src/battle/k74Surum.ts` `K74_VERSION` 75 / `K74B_VERSION` 76, sabitler `data/k74.json`): 76 batıran çamur `sinkMud` başarısızlıkta Restrained + Atletizm kurtulması (`wilds.ts`), tehlike katmanında çamur/batak zemini `mud` (`hazardLayer.ts`, yalnız görünüm); 

## Sürüm 75

75 Truesight motorun beş yolunda tek sorgudan `hiddenTo` → `truesightSees` (fırsat saldırısı `reactions.ts`/`features.ts`, Superior Hunter's Prey `classTraits.ts`, Cleave `mastery.ts`, uyuyan ejderha `dragon.ts`), Hallow tek toplu koruma (altı tür birden, Extra Effect kapsam dışı); testler `src/battle/k74.test.ts`, regresyon `src/sim/k74Regresyon.test.ts` (`K74_TOHUM`: 74 altın, 75 = 76 = 74); 

## Sürüm 74

74 Kuyruk MB2: kontrollü binek turu (`src/battle/binekMb2Surum.ts` `binekMb2On`, `BINEK_MB2_VERSION`; `binekMb2.ts`; sonuç `harita/belgeler/BINEK-PLAN.md` §17): kontrollü binek veriden (`data/binek.json` `egitimli`, çağrıda `data/summons.json` `mount.kontrol` (Find Steed, Phantom Steed), paket `binek.kontrol`; `mountControlled`), binince olay `mounted.control`, bineğe `controlledBy`, sırası binicinin ardına ve inisiyatifi binicininki (reducer `controlMount`); kendi turu yok (`common.ts` `nextActorPlain` → `mountSkipsTurn`), binicinin turunda ve binicinin kararıyla yürür (binicinin `move`/`jump`'ı bineğe gider), eylemi yalnız Dash/Disengage/Dodge (+ bineğin bonus eylemleri; `controlledCommandProblem`, kapı `commands.ts` `controlledGate`); binicinin tur başında bineğin hareketi/ekonomisi tazelenir (`refreshControlledMounts`, `ridTurn`), tur başı/sonu kancaları binicininkiyle (`turnStartChain`/`turnEndChain`, `ridMountIds`); inince bu tur yeniden oynamaz (`ridTurn`), sonraki turdan binicinin ardında; binici Incapacitated/0 HP iken bağımsız (⚠ Find Steed kuralı genellendi); YZ `ai.ts` `controlledMountStep`; testler `src/battle/binekMb2.test.ts`; regresyon `src/sim/binekMb2Regresyon.test.ts` (`BINEK_MB2_TOHUM`: 73 altın, 74 = 73 binekli olmayan ve bağımsız binekli; `sim:yz-sure -- --binek --kontrollu`); 

## Sürüm 73

73 Kuyruk MB5: YZ binicisi ve büyük bineğin dar geçitten kaçınması, yalnız YZ kararı (`src/battle/binekMb5Surum.ts` `BINEK_MB5_VERSION`, `binekMb5On`; yardımcılar `src/battle/ai/binekMb5.ts`; binici yürüyüş adayı üretmez, gövdesi sığmayan çapa aday sayılmaz; sonuç `harita/belgeler/BINEK-PLAN.md` §16; testler `src/battle/binekMb5.test.ts`; regresyon `src/sim/binekMb5Regresyon.test.ts`: 72 altın, 73 = 72); 

## Sürüm 72

72 Kuyruk MB4: çok altıgenli binek gövdesi, yalnız `multiHex` açıkken (`src/battle/binekSurum.ts` `binekMb4On`, `BINEK_MB4_VERSION`; sonuç `harita/belgeler/BINEK-PLAN.md` §15): binici bineğin çapa altıgeninde tek altıgen (⚠ karar: `body.ts` `isMultiHex` binicide yanlış; ayak altı bineğin gövdesi `bodyLeaf.ts` `footSize`), gövdeye bitişikten binilir, gövdenin dışına iner ve düşer (`riderCore.ts` `bodyOutsideSpots`, `fallOffSpot(..., mount)`), yığın boyu (B11) gövdenin bütün altıgenlerinde (`stackFitProblem`, binmede döşeme), zorla varışta yığın sığmazsa binici save'siz iner (B24, `riderCleanup`), dar geçit nedeni "Dar geçit: …" (TR/EN); testler `src/battle/binekMb4.test.ts`; regresyon binekli `src/sim/binekMb4Regresyon.test.ts` (`BINEK_MB4_TOHUM`, kurulum `src/sim/binekStart.ts`: 71 altın, 72 = 71; `sim:yz-sure -- --binek --coklu --kural-surumu N`); 

## Sürüm 71

71 Kuyruk AS1b: alt soy buff/debuff mekaniği (`src/battle/altSoySurum.ts` `ALT_SOY_VERSION` tek sabit, `altSoyOn`; `soyEtki.ts`; veri `data/races.json` `lineages[].etki` + durum `calisir`/`kismi`/`planli`, sabitler `data/alt-soy.json`; tablo `docs/ALT-SOY-41.md`): karakter türetmesi `rules/lineage.ts` `lineageEtki` (yetenek +1 tavan 20, hız, kurtarma, beceri, zırhsız AC, direnç, karanlık görüş, ağır zırh cezası, taşıma çarpanı; `CharacterSheet.soyKapali` sürüm < 71'de kapatır), savaş başı süren etki `soy:<tür>/<soy>` (`ActiveEffect` alanları `saveDisVs`, `checkDisSkill`, `fallMult`, `teleportEnds`, `plantWalker`, `zorluArazideHiz`, `soyHarita` + mevcut `saveDis`/`checkDis`/`concDis`/`swim`), `saveMode` 5. parametre `SaveCtx` (hasar türü + durumlar), `checkBase(…, skill)`, haritaya bağlı koşullar `withSoy` (gün ışığında saldırı dezavantajı, iç mekân saldırı/inisiyatif), Kanat Süzülüşü `alt:tiefling/winged-glide` (`selfEffect`), Celestial uyanış debuff'ı `celestial.json` `efekt`; Human ten tonu `ten` (üç ton, `hsl` yer tutucu); regresyon `src/sim/altSoyRegresyon.test.ts` (`ALTSOY_TOHUM`: 70 altın, 71 = 70 alt soysuz); 

## Sürüm 70

70 Kuyruk MB7: çağrılan binekler (`src/battle/binekSurum.ts` `binekMb7On`, `BINEK_MB7_VERSION`; sonuç `harita/belgeler/BINEK-PLAN.md` §13): çağrılan yaratığa yalnız binek kuralı varsa binilir (`SummonInfo.mount` = `MountRule`: `ownerOnly`, `maxRider`, `minLevel`; `mountProblem`), kural verisi `data/summons.json` `mount` (Find Steed / Faithful Steed atı ve Phantom Steed: her dost) ve paket yaratığında `binek` (`kural` sahip/dost, `enBuyukBinici`, `biniciSayisi` 1, `minSeviye`; şema `ilkelSema.ts` `YARATIK_ALANLARI`, `riderCore.ts` `mountRuleOf`, fikstür `tests/fixtures/paket-binek.json`); Summon Dragon ruhu gibi kuralı olmayan çağrıya binilmez; Phantom Steed savaşta (büyü verisinde `mb7` bloğu, `spells.ts` `LATER`): kurulumda ritüel (slotsuz), Riding Horse + hız 100 (`speedFt`), uçmaz, sahibinin ardından oynar, 1 saat, hasar alınca kaybolur (`endsOnDamage` → `summon_vanished` `damaged`); testler `src/battle/binekMb7.test.ts`; regresyon `src/sim/binekMb7Regresyon.test.ts` (`BINEK7_TOHUM`: 69 altın, 70 = 69); 

## Sürüm 69

69 Kuyruk MB3: binek dikey kuralları (`src/battle/binekSurum.ts` `binekMb3On`, `BINEK_MB3_VERSION`; plan ve sonuç `harita/belgeler/BINEK-PLAN.md` §12): uçan binek düşerken binici ayrı düşer, iki ayrı hasar ve düşme tepkisi (B12, `altitude.ts` komut sonu, `riderCore.ts` `fallOffSpot`); yığın boyu (binek + binicinin tam boyu, B11 ⚠) yürüyüşte ve uçuşta (`movement.ts` `stackFitProblem`, `moveCostFn`), kat döşemesinde (`slabProblem`, `airMove.ts` `slabOk`, `mountProblem`), Forcecage küpünde (`data/binek.json` `kafesBoyuFt`; sığmayan binici dökümde itilir) ve ışınlanma varışında (`teleportProblem`, Fey Step); bineğin dikey hareketinde ve dalışında binici hücre kaplamaz (`verticalCellProblem`), dalan binicinin nefesi kendi tur sonunda; tırmanma hızı olmayan binek binicisiyle tırmanamaz (B14 ⚠: `climb`, yukarı `vertical_move`, `dexClimber`); havadaki bineğe 3B bitişiklikten binilir (`adjacent3D`), yer altındaki ya da duvarda tutunan bineğe binilmez, uçan binici havada iner (`dismount.toFt`, olay `dismounted.toFt`); binicinin dikey bandı bineğin bandı (B6 ⚠: `riderCore.ts` `bandSizeOf`, `vertical.ts` `absBand`, `altitude.ts` `reachFt`); binicisi üstündeki binek hiçbir yoldan kazamaz (B13 ⚠: `burrow.ts` `canBurrow`); testler `src/battle/binekMb3.test.ts`; regresyon `src/sim/binekMb3Regresyon.test.ts` (`BINEK3_TOHUM`: 68 altın, 69 = 68); 

## Sürüm 68

68 Kuyruk MB1: binek çekirdek SRD kuralları (`src/battle/binekSurum.ts` `binekOn`, tek sabit `BINEK_VERSION`; `mounted.ts`, yaprak `riderCore.ts`; plan `harita/belgeler/BINEK-PLAN.md`): binici bineğin altıgenini ve irtifasını izler (`syncRiders(state, prev)`), kendi hücresini kaplamaz (`occupantAt` `seatedRider`), komut sonu irtifa düşüşü işlemez; binme/inme hızın yarısı 5 ft'e aşağı (en az 5 ft), Prone binemez; tavan bineğin ve binicinin boyunu birlikte sığdırır (B11 ⚠: `mountProblem`, `altitudeCapFt` `riderStackFt`); binicinin ışınlanması/itilmesi/irtifa değişimi onu save'siz indirir (B9, B24); bineği isteği dışında itilen (`pushed`), bineği yeni Prone olan ya da kendisi Prone olan binici DEX 10: başarıda üstte kalır ve Prone olmaz (B8 ⚠), başarısızsa bineğin 5 ft içine düşer, Prone (`dismounted.fell`); ölü/kaybolmuş binekten save'siz iniş (B10); binicinin `climb`/`vertical_move`/`jump_down`'u yok; Lance binekte değilken diğer el doluysa kullanılamaz, binekte tek elle GWF yok (`AttackOption.unlessMounted`/`handBusy`, B23); B6 binicinin bandı kendi boyuyla bineğin irtifasından (bineğin üst düzeyleri MB3); testler `src/battle/binekMb1.test.ts`; regresyon `src/sim/binekRegresyon.test.ts` (`BINEK_TOHUM`: 67 altın, 68 = 67); 

## Sürüm 67

67 Kuyruk K62-ACIK (`src/battle/k62acikSurum.ts` `k62acikOn`): Magic Circle ve Hallow koruma alanında seçilen tür alana isteyerek (yürüyerek, atlayarak, kazarak) giremez, ters Magic Circle'dan çıkamaz (`possessionCore.ts` `wardStepBlocked`, `moveCostFn` ve `executeJump`); Magic Circle'a ışınlanarak giren (tersinde çıkan) seçilen tür büyücünün DC'sine CHA save atar, başarısızlıkta geri döner (`possession.ts` `wardTeleportEvents`, komut sonu: bütün ışınlanma yolları); Hallow ek etkileri kullanıcı kararı bekliyor; sürümsüz: boncuk arayüzü (`hud.ts` AreaAct `bead`, `bead.ts` `beadThrowLanding`/`touchableBeads`), YZ panel kırma canavar saldırısı + bağışıklık/zayıflık, YZ Truesight yolları tek sorguda; denetim `harita/belgeler/K62ACIK-DENETIM.md`; testler `src/battle/k62acik.test.ts`; regresyon `src/sim/k62acikRegresyon.test.ts` (`K62ACIK_TOHUM`: 66 altın, 67 = 66); 

## Sürüm 66

66 Kuyruk K73f: su ve atlama kalanları (`src/battle/k73fSurum.ts` `k73fOn`): batık ya da yer altındaki yaratığın atlamasında varış hücresi kendi katmanında boş olmalı (`movement.ts` `underJumpProblem`: batık yalnız derin suya, yer altındaki yalnız kazılabilir zemine; yüzeydeki yaratık engel değil), yüzme hızı olan 17 canavar yüzücü listesinde (`data/derin-su.json` `swimmers66`, `deepWater.ts` `listedSwimmer`; 65'te `srdK19` hız notu 11'ini zaten yüzdürüyordu), YZ yer altında uzaklaşma (`burrowCommand65` kaçış kipi: can ≤ eşik ve sezen yok; bu tur hareket ettiyse yalnız uzaklaşır ya da yer altında kalır, turun başında çıkar); Call Lightning fırtına devralma 64'ten beri SRD metniyle aynı (66'da değişmedi); sonuç `harita/belgeler/K73F-SONUC.md`; testler `src/battle/k73f.test.ts`; regresyon `src/sim/k73fRegresyon.test.ts` (`K73F_TOHUM`: 65 altın, 66 = 65); 

## Sürüm 65

65 Kuyruk K73e: YZ kazma ve dalış kararı, yalnız yapay zekâ (`src/battle/k73eSurum.ts` `k73eOn`, `ai.ts` `burrowCommand65`/`waterCommand65`, parametreler `data/yapay-zeka.json` `k73e`): kazma hızı olan yaklaşmada (yürüme yolu yok ya da yer altından ulaşma yürümenin en çok `kazmaOrani` süresi), kaçışta (canı ≤ `kacisCan`, tehdit altında, kimse yer altını sezemiyor, yalnız turun başında) ve çıkışta (yer altında düşmanın yanında yüzeye) kazar; yüzme hızı olan suyun dışından menzilli tehditte ve batık en yakın düşmanda dalar, tehdit sürerken batık kalır; batıkken su soluyamayan nefes sınırının `nefesOrani`nda çıkar; batık/yer altındayken atlama adayı yok (motor batık atlamada hücreyi denetlemiyor ⚠); denetim `harita/belgeler/K73E-DENETIM.md`; testler `src/battle/k73e.test.ts`; regresyon `src/sim/k73eRegresyon.test.ts` (`K73E_TOHUM`: 64 altın, 65 = 64); ölçüm `src/sim/k73dOlcum.test.ts` (`K73D_SURUM`, `K73D_TOHUM`; senaryolar `src/sim/k73dSenaryo.ts` kazan/su altı/kıyı/fırtına); 

## Sürüm 64

64 Kuyruk K73c: kazma (`src/battle/burrow.ts`: canavar `burrowFt` hız notundan, yer altı = −5 ft + `burrowed` (`altitude_changed.burrow`), `vertical_move` ile kaz/çık, kazılabilir zemin `data/dikey.json` `kazma` (mağara/kasaba `.` taş), yer altında kazma hızıyla yalnız kazılabilir altıgende, yer altındaki saldıramaz/hedeflenemez (`burrowTargetProblem`: kazan ya da tremorsense'li hedefler), yer üstü alan/aura işlemez, `gap3D` ayırır; YZ `burrowCommand`), tam SRD su altı (`src/battle/underwaterCore.ts` yaprak sorgular `inWater`/`submerged`, kanca `underwater.ts` `commands.ts`'ten: derin suda irtifa 0 yüzey, eksi irtifa batık (`vertical_move`, en çok `suAlti.derinlikFt`, yüzme hızsız ×2), Impeded Weapons batık hedefte de, ateş direnci `auraResistOf`, nefes 1 + CON dakika sonra her tur sonu 1 Exhaustion `mapStatus.breath`/`suffocation`; YZ `waterCommand`, `k73c.suRiski`), havada merkezli küre/silindir (`src/battle/airArea.ts`: `cast_spell.targetFt` 5 ft adım, 3B menzil, görüş/siper merkezden, prizma aralığı `inAirSpan`, havadaki silindir dairesi üstte (`cylinderFt`/alan `heightFt`), kalıcı alanda `SpellZone.air` → `altitudeInZone`, yere bağlı alan (zemin, yüzey, zorlu arazi, ışık yarıçapı, karanlık, sessizlik…) red `airZoneOk`, yere değmeyen alan `spell_cast.area.hexes` boş + `airHexes`; arayüz nişanda ±5 ft `airAimable`), Call Lightning fırtına devralma (`cloud.ts` `stormSourceOf`: açık gökte harita `storm` ya da Storm of Vengeance alanı, veri `k73c.stormTakeover`, kayıt `cloud.storm`, nokta fırtınanın altında, +1d10), çok altıgenli gövdenin en yüksek ayak altı (`vertical.ts` `bodyZeminFt`, `heights.ts` `bodyLevel`/`bodyHeightStepFn`, yaprak `bodyLeaf.ts`; döşemeyi aşan gövde `bodyFitProblem`), paket/imza auraları ve tepki menzilleri 3B (`adjacency.ts` `gap64`); denetim `harita/belgeler/K73C-DENETIM.md`; testler `src/battle/k73c.test.ts`; regresyon `src/sim/k73cRegresyon.test.ts` (`K73C_TOHUM`: 63 altın imzası K73c öncesi ağaçtan); 

## Sürüm 63

63 Kuyruk K73b: tek 3B bitişiklik `src/battle/adjacency.ts` (`adjacent3D`/`gap3D`: yatay 1 altıgen + dikey bant aralığı ≤ 1, büyük yaratık boyu K71c bandından; kat döşemesi ve Forcecage kutusu ayırır `separated`; otomatik kritik `withinFiveFt`, Prone 5 ft, yakalama/itme ve sürmesi (K72 `acrossSlab` buraya taşındı), fırsat saldırısı, yakın dövüş/menzil `checkReach`, `enemyAdjacent`, Sneak Attack dostu, Help, Cleave, dokunma; auralar `auraDist`; kalıcı alan döşemede kesilir `altitudeInZone`), çok turlu sur/uçurum tırmanışı (`climb` hareket yetmezse yüzde yükselir/sur inişi parçalı, `climb.ts` `partialRise`/`partialDescent`; arayüzde maliyet etiketi `…`; YZ `perchMulti`/`perchContinue`, `data/yapay-zeka.json` `k73b.surTurSiniri`), gönüllü düşme komutu `jump_down` (`src/battle/drop.ts` `dropPlan`/`dropTargets`: sur tepesi, kat kenarı/deliği, uçurum, duvarda bırakma; tek `fall`; arayüz "⇣ Aşağı atla" hedeflerde ft/zar; YZ `dropCommand` `dusmeCanPayi`), SRD suya düşme (derin suya iniş hasarlı, kendi tepkisiyle DC 15 Atletizm/Akrobasi yarı hasar: `fallReactions(..., { water })` `WATER_LANDING`, `data/dikey.json` `suyaDusme`), düşman uçan menzilliye K73a yükselme (`rangedCommand` canavar saldırısı); denetim `harita/belgeler/K73B-DENETIM.md`; testler `src/battle/k73b.test.ts`; regresyon `src/sim/k73bRegresyon.test.ts` (`K73B_TOHUM`: 62 altın imzası K73b öncesi ağaçtan); 

## Sürüm 62

62 Kuyruk K73a: YZ dikey taktiği, yalnız yapay zekâ kararı (`src/battle/ai/k73a.ts` + `ai.ts`, parametreler `data/yapay-zeka.json` `k73a`): yaklaşma yol mesafesiyle iki tarafta (`approachField` = `climbAi.ts` `foeField`; Buzul — Kamp kilitlenmesi), parti hava düzeyi (`riseCommand`: menzilli uçan yerdeki yakın dövüşçünün erişim bandının üstüne, konsantrasyonlu uçuşta en çok 10 ft; `landCommand`: uçuşu biten/zorunlu inişli/canı azalan iner; `airSpots`/`airLowSpots`/`cruiseMove` partiye ve çağrıya açık; `featureFlight`: Draconic Flight ve paket `ucus` yalnız yürüyerek yetişilemiyorsa), K8 yüksek zemin indirimi saldırı yeri puanında (`highGroundBonus`), sur tepesine tırmanma/konma (`perchCommand`), kat seçimi en yakın düşmanın katına (`floorRoute`); denetim `harita/belgeler/K73A-DENETIM.md`; testler `src/battle/k73a.test.ts`; regresyon `src/sim/k73aRegresyon.test.ts` (`K73A_TOHUM`: 60 = 61, 62 çökmesiz); 

## Sürüm 61

61 Kuyruk U1a: uçuş ilkeli kademeleri (`ucus`: `hizCarpani`, `azamiIrtifaFt`, `sureDakika`, `kullanim` (örtük kaynak `kullanim-<id>`), `yeredegmez`, `zorunluInis`, `seviyeEsigi` + `esikSonrasi`; tek çözücü `src/battle/flightPrim.ts`): yaratık başına irtifa sınırı (etkide `flyCapFt`, `altitudeCapFt`), süzülme (etkide `hover`, `flight.ts` `hovers`/`groundBound`: zorlu zemin, çamur, tuzak, sığ su işlemez; lav, alev zemini, derin su, zemin alanları işler; K8 verilmez), zorunlu iniş (`pkGlide`, tur kancaları), Celestial Kırık Kanat 13. seviyeden normal uçuş (`data/celestial.json` `ucus`); envanter `harita/belgeler/UCUS-ENVANTER.md`, fikstür `tests/fixtures/paket-u1a.json`; regresyon `src/sim/u1aRegresyon.test.ts` (`U1A_TOHUM`), duvarlı 6 harita `src/sim/u1aDuvar.test.ts` (`U1A_DUVAR`); 

## Sürüm 60

60 Kuyruk K72: tek "duruş yüzeyi" modeli (`src/battle/stand.ts`: `standHeights` = zemin + sur tepesi + kat döşemesi, `standingOn`, `standAlt`, `landingFt`, `slabBetween`/`slabAbove`; yaratığın katı irtifasından, ayrı alan yok): bina içi oda tavanı (varyant `dikey.odalar`, `scripts/k72-tavan-bolge.py` (idempotent, `k71-dikey.py` sonunda çalışır): kapalı alan + kapı aralığı tespiti, kullanıcı bölgesi `ONAYLI_BOLGE`; liste `harita/belgeler/K72-BOLGE-LISTESI.md`, önizleme `harita/<bolge>/onizleme/<ad>-oda.png`; okuma sırası altıgen `tavan` > oda > `tavanBolge` > `tavanFt`), sur üstünde durma (K5, `dikey.surUstu`: `climb` ile sura çıkış/iniş katmansız haritada da, tepede yürüyüş, Prone düşürmez, itmede tek düşme `PushOutcome.landAlt`, K8 duruş yüksekliğiyle `cover.ts` `highGroundOf`, `altitude_changed.stand` tırmanma işaretini kaldırır), çok katlı bina (`dikey.katlar`: döşeme `ft`, merdiven (`vertical_move` yürüyerek) ve delik; döşeme uçuş aramasını, dikey hareketi, Levitate'i, görüşü ve itme/yakalamayı keser (`acrossSlab`); düşme alttaki yüzeye; Earthquake kat çöküşü `map_effect.katCokuk`, can `data/dikey.json` `katDosemesi.hp`; YZ merdiven kenarı `floorRoute`; arayüz "⌂ Kat" seçici; fikstür `src/map/fixtures/katliBina.ts`, örnek taslak `harita/belgeler/K72-ORNEK-KATLI-HARITA.json`); denetim `harita/belgeler/K72-DENETIM.md`; regresyon `src/sim/k72Regresyon.test.ts` (`K72_TOHUM`), duvarlı 6 harita `src/sim/k72Duvar.test.ts` (`K72_DUVAR`); 

## Sürüm 59

59 Kuyruk K71d: katman + irtifa tek mutlak yükseklik (`src/battle/vertical.ts` `mutlakFt` = altıgenin zemini + irtifa; irtifa kendi altıgeninin zemininden, uçan araziyi izler), K9 zemin terimi katmanlı harita + `heightMove` açıkken (`k9On`, `k9Ft`, `absBand`: erişim, fırsat saldırısı her zaman 3B, YZ vuruş yeri; alan ve canavar nefesi çıkış yüksekliğinden `areaOriginFt`), K8 yüksek zemin (`heights.ts` `highGroundK8`, `cover.ts` `attackHeights`: mutlak zemin farkı ≥ 10 ft, iki uç yerde; menzil eki ≥ 20 ft; `data/dikey.json` `yuksekZemin`), katman uçurumu SRD tırmanmasıyla (1 altıgen + her 5 ft sınıf çarpanı, zorlu varış ×3 `tirmanma.zorluCarpan`; `climbing.ts` `climbAttempt`/`climbCostHexes`/`cliffClass`, uçurum yüzü `surfacesNear` `cliff`: yüzde tutunup sonraki tur `climb`), düşme katman + irtifa tek `fall` (`PushOutcome.landAlt`), tepedeki okçu: katmanlı haritada iki uç yerdeyken de K10 çekirdeği (düz yolda 2B hızlı yol `losStats.groundFast`; kenar siperi göz–ayak hattı; nokta ucu 2,5 ft, balista `namluFt`); arayüz hedef önizlemesinde yüksek zemin tek satır; denetim `harita/belgeler/K71D-DENETIM.md`; regresyon `src/sim/k71dRegresyon.test.ts` (`K71D_TOHUM`), duvarlı 6 harita `src/sim/k71dDuvar.test.ts` (`K71D_DUVAR`); modül başlatma testi `src/app/modulBaslatma.test.ts`; 

## Sürüm 58

58 Kuyruk K71c: prizma hava ızgarası (`src/battle/cells.ts`: düzey = ⌊irtifa / 5⌋ işaretli, yaratık ayak izi × boy düzeyi T/S/M 1, L 2, H 3, G 4 kaplar, tek çözücü `fillsBand` / `occupantAt(..., band)`, bant yoksa yer düzeyi; aynı hücre paylaşılmaz, yer + hava aynı altıgende, uçan düşmanın üstünden geçer ve üstünde durur K6), birleşik uçuş `move.toFt` (`src/battle/airMove.ts` A*, çapraz adım tek adım, `airReach`), `moveCostFn(..., AltRef)` değişken irtifa, 3B erişim (bant aralığı) ve fırsat saldırısı (`leavesReach` irtifalı adım), uçuş üst sınırı açık gökte `ucusUstFt` (`data/dikey.json` 60 ft, varyant ezer), düşmede dolu hücre → en yakın boş altıgen (`fall` `landingSpot`), eksi düzey yalnız şema; YZ uçan düşman yer/düşük/seyir (`airSpots`, `airLowSpots`, `cruiseMove`); arayüz "☁ Hava" düzey seçici; denetim `harita/belgeler/K71C-DENETIM.md`; regresyon `src/sim/k71cRegresyon.test.ts` (`K71C_TOHUM`), duvarlı 6 harita `src/sim/k71cDuvar.test.ts` (`K71C_DUVAR`); 

## Sürüm 57

57 Kuyruk K71b: herkes için duvara tırmanma (`src/battle/climbing.ts`: uçmayan, tırmanma hızı olmayan herkes; tırmanışın başında bir kez Çeviklik kontrolü d20 + DEX yetkinliksiz, yüzey `data/dikey.json` `tirmanma` kaba 10 / duvar 12 / pürüzsüz 15, maliyet ×2/×2/×3, tırmanılmaz liste; tutmazsa düşme yok, adımın hareketi yanar `map_effect.burnMove`; tepe = engel tepesi, tepede durulmaz, üstünden öte yana geçilir; tırmanma hızıyla K68b aynen; varyant `dikey.yuzey` sur kaba), katman `climb` aynı kurala (K4), YZ `src/battle/ai/climbAi.ts` (duvarsız yol yoksa ya da ≥ 2× beklenen tırmanma), düşme tek işlev `src/battle/fall.ts` `fall()` (57+'da altı yer; derin su her nedende hasarsız), Long Jump alçak engel (tepe ≤ mesafe/4, zarsız); 23 harita `ONAYLI` (bina içi tavan yalnız kale-avlu/kale-baskini odaları); regresyon `src/sim/k71bRegresyon.test.ts` (`K71B_TOHUM`), duvarlı 6 harita `src/sim/k71bDuvar.test.ts` (`K71B_DUVAR`); 

## Sürüm 56

56 Kuyruk K71a: dikey veri modeli (`src/battle/vertical.ts`, harf tablosu `data/dikey.json` `harfFt`: duvar 20, ağaç 30 ft…; varyant `dikey` seyrek ezmesi `harfFt`/`engel`/`tavan`/`tavanBolge`, doğrulama `maps.ts` `dikeyErrors`; tek kaynak `python scripts/k71-dikey.py`, `k68-tavan.py` ona yönlenir, 23 açık haritanın önerisi `harita/belgeler/K71-HARITA-ONERI.md`, K71b'de onaylanıp `ONAYLI`'ya yazıldı): engel tepesi tek çözücü `obstacleTopFt` (`obstacleTop56`), irtifası engel tepesine yeten uçan duvar/ağaç/çit üstünden geçer ama duramaz (K68 karar 10 geri), altıgen tavanı `ceilingFt(state, at)` + gövde için `ceilingOver`, görüşün irtifalı yolunda katmanlı haritada zemin (`zeminFt`, `heightSight` açıkken) + engel tepesi ve çatı; hızlı yol aynen; regresyon `src/sim/k71Regresyon.test.ts` (`K71_TOHUM`); 

## Sürüm 55

55 Kuyruk Y1: K70 artıkları (büyü verisinde `y1` bloğu): Dispel Magic Wall of Force/Forcecage alanını kaldırmaz (`dispelImmune`), Disintegrate kürede (Resilient Sphere) küreyi içindekine zarar vermeden yok eder (`destroysSphere`, `effect_ended` `destroyed`); YZ (sürüm 55): `y1:duvar` (yolu kesen düşman duvarına panel saldırısı ya da Disintegrate), `y1:isik-tasi` (Dancing Lights taşıma), Charm Person (`banishChoice` sürümlü mekanik), Heightened Spell (`withMetamagic` önizleme kazancıyla); envanter `harita/belgeler/Y1-ENVANTER.md`, regresyon `src/sim/y1Regresyon.test.ts` (`Y1_TOHUM`), Earthquake ölçüm anahtarı `yz.deprem` (yalnız sim); 

## Sürüm 54

54 Kuyruk K70: küçük SRD farkları (büyü verisinde `k70` bloğu): Flesh to Stone'da Construct ilk ve tur sonu save'lerini otomatik başarır (`autoSuccessTypes`, `spellVersion.ts` `autoSucceedsType`, etkide `repeatSave.autoTypes`), Disintegrate Wall of Force'u anında yok eder (`destroysForce`, `spells.ts` `destroyForceProblem`: hedefsiz `targetHex` duvar altıgeni, `zone_ended` `destroyed` + sahibin konsantrasyonu biter; Forcecage değil ⚠), Beacon of Hope tek yardımcı `healMax.ts` (`beaconMax`; Uncanny Metabolism `metabolismEvents(c, rng, state)`, paket `paketHealRoll` hedefle, paket `iyilestirme`, Lifedrinker); 

## Sürüm 53

53 Kuyruk K69: çok altıgenin kalanları, yalnız `multiHex` açıkken (`body.ts` `isMultiHex53`: ortak ayak izi çözücüsü `footprintOf`/`touches`/`touchesHexes`/`reachToHex`/`auraGap`, sığma `movement.ts` `bodyFitProblem`): ışınlanma/çağırma/atlama/sürükleme varışında gövde sığması ve menzil gövdeden, yüzey/zemin/harita mekanikleri yaratık başına bir kez, tur sonu en kötü tehlike, itmede gövde yarığa (tek düşme) ya da lava, çarpma ön kenardan, alan siperi en yakın 7 gövde altıgeninden, aura kapsaması ayak izi, tırmanma gövdeden, YZ alan sayımı bir kez, Game Master seçicisi 15×7'de Gargantuan'ı reddeder (`app/setup.ts` `gargantuanTooBig`); kapalıyken hızlı yol (`bodyStats`), regresyon `src/sim/k69Regresyon.test.ts` (`K69_TOHUM`); denetim `harita/belgeler/K69-DENETIM.md`; 

## Sürüm 52

52 Kuyruk K68a: dikey geometri düzeltmeleri (büyü verisinde `k68` bloğu): açık Earthquake yarığına itilen tek düşme, derinlik kadar, eksi irtifa (`forced.ts` `fissureFt`, `altitude.ts` `fissureDepthAt`; 50–51'de eski çift düşme), Levitate biten yarığın dibine süzülür, enkaz `pinned` uçuş dahil her hızı 0'lar ve Freedom of Movement 5 ft ile eylemsiz kurtulur (`escape`), yapı yüksekliği `data/nesneler.json` `yukseklikFt` + harita nesnesi ezmesi, Sleet Storm silindiri 40 ft, Fog/Stinking Cloud `heightFromRadius` (tepe = yarıçap, yukarı slot dahil), atlamada `u` (uçurum, yarık) boşluk; plan `harita/belgeler/K68-PLAN.md`; K68c (aynı sürüm): görüş hattında irtifa (`cover.ts`: iki ucun göz yüksekliği `eyeFt` = irtifa + boy/2 arasında doğrusal hat, engel tepesi `obstacleTopFt`: duvar `s`/`O` açık alanda `irtifa.wallFt` 20, tavanlı haritada aşılamaz, nesne `yukseklikFt`, panel 10, verisiz engel tam; hızlı yol: sürüm < 52 ya da iki uç 0 irtifa → eski kod (`losStats` sayacı); `lineOfFire`/`coverFrom`/`sightBlockedBetween` `{ from, to }` tek çekirdek, `LineOfFire.over`/`Targeting.over` arayüz notu; yoğun örtü tepesi `zoneAttackSources`; görme açıldı, geçme kapalı (karar 10)); K68b (aynı sürüm): tavan `tavanFt` harita varyantında (14 iç mekân; açık üstlü Portal Salonu, Lav Tapınağı, Volkanik Demirhane tavansız; değerlerin tek yeri `python scripts/k68-tavan.py`; `altitude.ts` `ceilingFt`, irtifa üst sınırı tavan − boy `altitudeCapFt`, boy `irtifa.boyFt`; uçuş/Levitate/tırmanma kırpılır, komut sonunda tavana iner), Levitate tavana tutunur, tırmanma hızıyla duvar/tavan (`wallHex`, `vertical_move`, açık alanda `irtifa.wallFt` 20, savaşçıda `climbing` → `isAirborne`; `fliesOrHovers` yalnız uçuş; tutunamayan düşer), Call Lightning bulutu (`k68.cloud`, `src/battle/cloud.ts`, `SpellZone.cloud`: döküm yerinde sabit 60 ft, nokta bulutun altında, yaratık seçilince onun irtifası, alçak tavanda yapılmaz), Jump yerinde zıplama (kendi altıgenine `jump`: bu tur yakın dövüşte dikey erişim `highJumpReachFt`), YZ `k68:tirman`; 

## Sürüm 51

51 Kuyruk K67a: loş ışık modeli (`maprules.ts` `lightLevels`/`lightLevelAt`/`perceivedLevel`/`inShadowAt`, durum başına önbellek; kaynakta parlak yarıçap + ek loş `lightDim`, en parlak kazanır, büyülü karanlık her ışığa kapalı, harita ışığında isteğe bağlı `dimRadiusHexes`/`tileDimRadiusHexes`, kuralda `ambient: 'dim'`), görmeye dayalı Algı loşta pasif −5 / Ara dezavantajlı (karanlık görüş karanlığı loş görür, Devil's Sight cezasız, hafif örtüyle birikmez), büyü verisinde `k67` bloğu: Light/Continual Flame 20 + 20 ft, Faerie Fire 10 ft loş, Daylight 60 + 60 ft (Sunlight Sensitivity yalnız parlakta), Wall of Fire ışıksız; arayüzde Gece görüşü açıkken parlak/loş/karanlık çizimi ve altıgen bilgisinde ışık seviyesi; K67b (aynı sürüm): Dancing Lights dört ışık ya da birleşik biçim (`src/battle/danceLights.ts`: `lightPoints`, `cast_spell.targetHexes`, `choice: 'birlesik'`, 20 ft bağı ve menzil `danceProblem`, bonus eylemle birlikte/ayrı taşıma `spell_followup.targetHexes`, menzil dışında sönme `danceCleanupEvents`), Moonbeam silindiri loş, Starry Wisp 10 ft loş, Fire Shield/Flame Blade 10 + 10 ft (`selfLightDim`), Produce Flame/Flaming Sphere 20 + 20 ft, Shining Smite hedefi 5 ft parlak (`wardLight`), Conjure Celestial yalnız silindir; harita ışıkları (K67c kullanıcı kararı, ⚠ SRD'den sapma) meşale ve mangal 10 ft parlak + 5 ft loş = 2 + 1 altıgen, Şehir Meydanı fenerleri 30 + 30 ft (`brightRadiusHexes`/`dimRadiusHexes`, mangal `brightRadius`/`dimRadius`; `python scripts/k67b-isik.py` üreticilerden sonra; SRD 20 + 20 ft'e dönüş betikte `TORCH = TORCH_SRD`); Blindsight/Truesight menzilinde Algı cezası yok (`sightSenseFt`); YZ `k67:isik` (görmeyen dost varken ışık bir kez, `data/yz-roller.json` `isikBuyuleri`); 

## Sürüm 50

50 Kuyruk K66a: Earthquake yarıkları (`src/battle/fissure.ts`): dökümde 1d6 (alanda `fissures`), aynı turda `spell_followup` `choice: 'fissure:<0–5>'` ile yerleştirme (bekleyen alan `fissure.pending`), büyücünün tur sonunda açılış (`fissureOpenEvents`; zemin `u`, kalıcı alan `fissure.depthFt` 1d10 × 10 ft), 2 altıgen geniş düz eksen hattı, yapı altından geçmez; yarıktaki DEX save: düşme (`fallReactions`), Prone, eksi irtifa (`reachFt`), başarıda kenara `pushed`; tırmanma `vertical_move` çift maliyet + `to` çıkış; YZ `k66:yarik` (dostsuz, yol kesmeyen hat), `k66:tirman`; arayüz `AreaAct` `fissure`; K66b (aynı sürüm): Earthquake yapı hasarı `src/battle/quake.ts` (alan kuralında `structures`: dökümde `quakeCastEvents` ve büyücünün tur sonunda `quakeTurnEndEvents` 50 Bludgeoning; yapı = kapı/kafes kapısı/çadır/çatlak duvar + Wall of Stone/Ice paneli; çöküşte yarı yükseklik içinde DEX save, 12d6, Prone, enkaz etkisi `buried:` (hız 0, `escapeCheck` DC 20), zemin taşlık; önizleme/YZ `quakeForecast`, `quakeCollapseValue`); 

## Sürüm 49

49 Kuyruk K65a: serbest şekil alan (`src/battle/freeShape.ts`: tek doğrulayıcı `freeShapeProblem`, etkilenenler `freeShapeArea`, seçici yardımcıları `freeAddProblem`/`freeRemoveProblem`, YZ `freeShapeAim` + `k65:firtina`); büyü verisinde `k65.freeShape` (Fire Storm en çok 40 altıgen, menzil her altıgende, görüş ilk altıgende), seçim `cast_spell.targetHexes`, arayüz `aim` kipinde dokun-ekle/çıkar (`ui/hud.ts` `areaFreeShape`); K65b (aynı sürüm): Forcecage serbest şekil (`maxByChoice` kutu 4 / kafes 19, `freeShapeFor`; hapis/görüş K62 kodundan, YZ `cageAim`), Wind Wall yol denetimi motor ve seçicide ortak (`pathProblem`/`pathAddProblem`), Meteor Swarm değişmedi; K65c (aynı sürüm): Wall of Stone/Ice/Force serbest panel yolu `k65.wallPath` 20 altıgen (10 panel × 2) + `pathRules` (menzil her altıgende, görüş ilkinde; `pathProblem`), panel canı `walls.ts` aynen, YZ `wallAim` + `k65:duvar`, arayüz biçim düğmesi "Yol"; 

## Sürüm 48

48 Kuyruk K64a: ele geçirme (Ghost Possession; `src/battle/possession.ts`, döngüsüz çekirdek `possessionCore.ts`, veri `data/ele-gecirme.json`, GM anahtarı `possession`): olaylar `possessed`/`possession_ended`/`possession_resisted`, ele geçiren `offFloor: 'beden'` + `possessing`, bedende `possessed` etkisi (Incapacitated; eylem denetimi `controlConditions`) ve `shape_changed` `possession` değerleri, taraf `syncAllegiance` (Dominate'ten baskın), bitiş beden 0 HP / `possession_leave` (bonus eylem; Game Master `gm`) / Break Enchantment, bağışıklık `possessionImmune`, PfEG yalnızca yeni ele geçirmeyi engeller, YZ `k64:ele-gecir`; K64b (aynı sürüm): Magic Circle/Hallow kurulumda koruma alanı `SpellZone.ward` (`setupWard`, `wardProtects`; Hallow var olanı `dormant`/`suppressed` ile bastırır `hallowSyncEvents`), Turn Undead/Dismissal bedendeki Undead'e (`possessorAt`), Turned ele geçiren bedeni yönetemez (`possessorDisabled`), YZ bırakma `aiLeaveWanted` (`_yz`), çok altıgen `appearSpot`, bedende `bodyExclude`; 

## Sürüm 47

47 Kuyruk K63: Truesight: tek sorgu `truesightSees`/`truesightRange` (`src/battle/sight.ts`), True Seeing gerçek 120 ft Truesight (etkide `truesight`), `illusion` büyülerinde (Phantasmal Force/Killer, Weird) Truesight'lı hedefin save'i otomatik geçer (`SaveInput.autoSuccess`), Hide'dan saklanamama (`knowsWhere`, yapay zekâ `hiddenFromTruesight`), gerçek biçim `seesTrueForm`, rozet; paket `algi.gercekGorusFt` aynı altyapıdan; 

## Sürüm 46

46 Kuyruk K62: SRD uyumu 2, mekaniğin `k62` bloğu: Wall of Ice panelleri (`panelHp`/`panelAc`/`panelImmune`/`panelVuln`, `cutDamage`, donuk hava perdesi `frigidAir`, `walls.ts`), Forcecage (`zone.cage` kafes/kutu, `src/battle/forcecage.ts`: hapis, CHA save ışınlanma, kutuda görüş/büyü kesilir), Delayed Blast Fireball boncuğu (`zone.bead`, `src/battle/bead.ts`: tur sonu +1d6, bitince patlama, `spell_followup` `choice: 'bead'` dokunma/fırlatma), YZ `k62:kafes`/`k62:boncuk`; 

## Sürüm 45

45 Kuyruk P12: ek paket ilkel genişletme 6 (`src/battle/paket/p12surum.ts` tek sabit; P12 sürümü 45); 

## Sürüm 44

44 Kuyruk K61: SRD uyumu 1, mekaniğin `k61` bloğu: Blade Barrier Force, Conjure Fey +1d12, Sunburst süreli Blinded, Irresistible Dance başarıda hız 0, Flesh to Stone 3 başarı/3 başarısızlık (`tallyFailGrants`, `successEffect`), Earthquake döküm ve büyücünün tur sonları (`casterEnd`), Dominate tepki bağı yalnız `reactionLink`; kalan fark listesi `harita/belgeler/M1-FARKLAR.md`; 

## Sürüm 43

43 Kuyruk G6: Game Master notlu büyülerin savaş kolları, mekaniğin `g6` bloğu: Charm Person `dominate` taraf değiştirme, Fear `failEffect.dropHeld` eşya düşürme, Beacon of Hope iksir/özellik iyileştirmesinde en yüksek zar `src/battle/healMax.ts`; Animal Shapes/Enhance Ability `battleHidden` savaş dışı; Wish seçicisi `wishCandidates`; ertelenenler `harita/belgeler/BUYU-ERTELENEN.md`; 

## Sürüm 42

42 Kuyruk P11: ek paket ilkel genişletme 5, `src/battle/paket/p11.ts` (iyileştirme zarı, zar havuzu ikinci şansı), `p11cast.ts` (büyü saklama `cast_spell.store` + `spell_followup` `sakli`, kopya/çalınan büyü, yalnız kendine, konsantrasyonsuz, `originId`), `p11hooks.ts` (ilham hasar/AC, güç deposu, komutla ek saldırı, zar havuzu hasar/AC); ilham `bard.ts` `ilhamOf`, paket yetkinliği `packTraining`, büyü kaynaklı direnç sözde tür `buyu` (`profileIn(state, t, spell)`), itmeye direnç `motion.ts` `forcedMove`, fikstür `tests/fixtures/paket-p11.json`; 

## Sürüm 41

41 Kuyruk S2: kalan sığmayan büyü parçaları, mekaniğin `s2` bloğu (`s1`'den sonra), sabitler `data/s2-kurallar.json`: irtifa `src/battle/altitude.ts` (savaşçı/nesne `altitudeFt`, komut `vertical_move`, olay `altitude_changed`, erişim `reachFt`, alan yüksekliği `heightFt`, düşüş/süzülme komut sonunda; Levitate, Fly, Moonbeam, Flaming Sphere tırmanma/atlama/tutuşturma, Gaseous Form `shareSpace`/`squeeze`), gizli katman `src/battle/hiddenZones.ts` (alanda `hiddenFrom`/`seenBy`/`visibleTo`, olay `zone_spotted`, GM anahtarı "Gizli alanlar"; Spike Growth, Phantasmal Force), el modeli `src/battle/heldItems.ts` (komutlar `drop_item`/`pick_up`, olaylar `item_dropped`/`item_picked`, yerde `droppedItem`, silah/zırh `metal`; Heat Metal, Command Drop, Flame Blade), nesne büyüleri `src/battle/s2spells.ts` (Enlarge/Reduce, Levitate nesneye), Web hafif örtü Algı, Plant Growth `excludeHexes`, Wind Wall `wallPath`/`siegePass`; paket ilkelleri `silahFirlat`, `silahBagi` (savaşçıda `bonded`); BUYU-SIGMAYAN.md boş; 

## Sürüm 40

40 Kuyruk S1: sığmayan büyü parçaları, mekaniğin `s1` bloğu (`a8`'den sonra): seçim istemi tepki tetiği `choice` (`src/rules/choice.ts` `askChoice`; Chromatic Orb sıçrama, Blink dönüş, Alter Self `spell_followup` seçenek değişimi, Sanctuary yeni hedef `retargetOnly`, Magic Weapon tek silah `enchantBy`), Calm Emotions bastırma (etkide `suppressed`, reducer geri yazar), Plane Shift komut `retreat` / olay `retreated` (`offFloor: 'duzlem'`, `battle_finished.retreat`), Suggestion kalıpları getir/git/bekle/bırak (`disarmed`), Faerie Fire nesne `outlined`, Meteor Swarm yanıcı nesne tutuşması, Gust of Wind adım adım yaklaşma maliyeti + büyücüyle kayan çizgi `followCaster` (`src/battle/anchorZones.ts`); kalan 14 sığmayan satır S2'de; 

## Sürüm 39

39 Kuyruk P10: ek paket ilkel genişletme 4, hedef alınma tepkisinin yer değiştirmeyen olayları saldırıdan önce, yürüyüş adımı kancası; 

## Sürüm 38

38 Kuyruk P9: ek paket ilkel genişletme 3, fırsat saldırısından sonra hızı 0 olanın yürüyüşü durur; 

## Sürüm 37

37 Kuyruk A8: yükseklik ve alan geometrisi büyüleri, mekaniğin `a8` bloğu: Jump yükseğe zıplama (yalnızca katmanlı haritada `heightMove`), Moonbeam 60 ft taşıma `repeat.moveFt` + `revertShape`, Slow `cubeFt` ve somatik başarısızlık, Stinking Cloud `noActBonus`, Gaseous Form `noCastForm`, Wind Wall `dispersesGas`, Meteor Swarm `multiPoint` (`cast_spell.targetHexes`); 

## Sürüm 36

36 Kuyruk A7: nesne, el ve ışık büyüleri, mekaniğin `a7` bloğu (alanda sürümlü kural `zone.spec`), nesne ışığı `map.objects[].light` `litHexes`'te, Dragon's Breath nefesi dokunulan dostta (`src/battle/breath.ts`), Darkness ≤2. seviye ışığı kaldırır, yoğun örtüde Blindsight; savaş dışı parçalar `gmNoted` + TR/EN `gmNote` (BUYU-KISMI "tamam (GM notlu)"); 

## Sürüm 35

35 Kuyruk A6: küçük kısmi büyülerin kapatılması, mekaniğin `a6` bloğu sürüm 35+ `a4`'ten sonra (`src/battle/spellVersion.ts` `mechanicsAt`), sığmayan SRD parçası veride `sigmayan` → günlükte/kartta Game Master notu ve `harita/belgeler/BUYU-SIGMAYAN.md`; Yardım bitişik dosta sarsma/kurtarma, Produce Flame elde alev `held`; 

## Sürüm 34

34 Görev P7: ek paket ilkel genişletme 2 (10 yeni ilkel: buyuluVurus, zarDegistir, koruma, algi, cagirGuclendir, ortakCan, yuvaGeriKazan, meydanOkuma, saldirmadanSave, kaynakYenile; aura direnc/kurtulmaDezavantaji; tepki saldiriYap/yansit; eşya kancaları `Item.paket`; yama `docs/ek-yama/p8.yama.json` + `node scripts/ek-yama.mjs`), canavar saldırısında `hitDie`; 

## Sürüm 33

33 Kuyruk K56: arazi × büyü, zemin etiketleri `data/zemin-etiketleri.json`, tablo `data/arazi-buyu-etkileri.json`, `src/battle/terrainSpell.ts`, K55 çözücüsünde büyü × yüzey ile aura arasında, GM anahtarı `araziBuyuEtkisi`; 

## Sürüm 32

32 Kuyruk A4: kısmi büyülerin tamamlanmış hâli, büyü verisinde `a4` (sürüm 32+ mekaniğin üstüne yazılır), eksiği savaş modeli dışında kalan `kapsamDisi`, denetim `node scripts/a4-buyu-kismi.mjs` → `harita/belgeler/BUYU-KISMI.md`; 

## Sürüm 31

31 Kuyruk B1: Death Ward hasarsız ani ölüme karşı her yoldan (Power Word Kill ölüm kolu, Game Master 6. Exhaustion); 

## Sürüm 30

30 Kuyruk A2: canavar saldırı eklerinin veriyle bağlanması `data/canavar-ekleri-a2.json`, `src/battle/ridersA2.ts` (çağrı `riderConditionEvents`; süre, itme/çekme `forcedMove`, hız/eylem kısıtı, nefes ikinci aşaması, 0 HP/HP eşiği, yutma, aşındırma; yakalamaya bağlı etki `whileGrappledBy`), Tree Stride ikinci ağaca, Eyebite `choiceEffects`; 29 A1: Grappled yaratık yakalayanı dışındaki hedefe saldırıda dezavantajlı `grappleAttackRule`; 

## Sürüm 28

28 Kuyruk K54c: imza alt sınıfların ikinci yarısı; 

## Sürüm 27

27 Kuyruk K54b: imza alt sınıf eksikleri, birinci yarı; 

## Sürüm 26

26 Kuyruk K55: altıgen etki çözücüsü `hexResolver`; 

## Sürüm 25

25 Kuyruk K54: imza alt sınıf eksikleri; 

## Sürüm 24

24 Kuyruk K53: ortak savaş sistemleri; 

## Sürüm 23

23 Kuyruk K50: imza alt sınıflar; 

## Sürüm 22

22 Kuyruk K49: Celestial kalıcı ırk; 

## Sürüm 21

21 Kuyruk K48: Karadul Çemberi ev kuralı `karadulCemberi`; 

## Sürüm 20

20 Kuyruk K48: Moral tam modu, ev kuralı `moralSistemi`; 

## Sürüm 19

19 Kuyruk K48: Bardic Inspiration zinciri `bardicInspirationChain`; 

## Sürüm 18

18 Kuyruk K20: Celestial ev kuralı mekaniği; 17 denge turu: karanlık görüş menzili yaratığın kendi değeri `darkvisionRange` (eskiden herkes 60 ft); 

## Sürüm 16

16 Kuyruk 19: SRD tamamlama anahtarları `spellsK19`, `featuresK19`, `srdK19`, `spells69`, `monsterDrain`, `nightVision`, `stormRules`, aynalama kaldırıldı; 

## Sürüm 15

15 Kuyruk 18b: yüzey × yüzey etkileşimleri; 

## Sürüm 14

14 Kuyruk 18: taraf değiştirme `allegianceSwap`, Aura of Protection dostlara `auraOfProtection`, Barbarian/Paladin/Bard 6–10 eklemeleri; 

## Sürüm 13

13 Kuyruk 17: 6–10. seviye sınıf özellikleri (Self-Restoration, Heightened Focus, Aura of Courage/Devotion, Mindless Rage `mind.ts` `conditionAura`) ve yapay zekânın tırmanması; 

## Sürüm 12

12 Görev K26: Buzul/Dağ eklemeleri `src/battle/highlands.ts`; 

## Sürüm 11

11 Kuyruk 33: boss paketi — efsanevi eylemler `legendaryActions`, in olayı `lairEruption`, uçan boss yapay zekâsı `bossFlight`, `src/battle/boss.ts`, `data/efsanevi.json`, `docs/BATI-KIYISI-BOSS.md`; Kuyruk 43: Legendary Resistance (kaynak `legendaryResistance` SRD metninden, başarısız save'i başarıya çevirir `ExtraDie.reroll: 'success'`, turda bir `lrLock`), Commanding Presence (`kind: command`), Pounce yarım hız `halfMove`; 

## Sürüm 10

10 Kuyruk 30: gizli nesneler, suda yüzey azalması, serbest altıgen hedefleme; Kuyruk 29 K22 9: Çöl mekanikleri ve fırtınada rüzgâr; K28b: Buzul/Dağ/Bataklık mekanikleri 8; K28: şiddetli rüzgâr 7; Kuyruk 26: yükseklik katmanı; Kuyruk 24c/24d: gres yanıcılığı ve çok derin su sürüm 5; Kuyruk 24: harita kuralında `surum: N` olan kural daha eski savaşta yok sayılır). 

## Sürüm 2 ve kayıt notu

Sürüm 2: Prone saldırısı mesafeyle (`proneWithin5`), kalkacak hareketi kalmayan yerdeki yaratık sürünür (Kuyruk 20 A2; altıgen başına 2), Frightened yalnızca kaynak görüş hattındayken (`frightenedNow`, `checkBase` yetenek kontrolleri, `fearBlocksStep` yaklaşma yasağı), Invisible inisiyatif avantajı. Sim `--kural-surumu N` / `KURAL_SURUMU`.
