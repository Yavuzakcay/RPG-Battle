# Metin denetimi 2 (METIN-DENETIM-2)

Tarih: 2026-12-25. Yalnız rapor: veri, kod ve test değişmedi. İlk denetim (108 paket alt sınıfı): `ALT-SINIF-METIN-DENETIM.md`.

**Soru:** Oyuncunun gördüğü kartta yazıp oyunda olmayan etkiler hangileri? Dört grup: bizim 13 alt sınıf, katalog eşyaları, SRD'de olmayan yaratıklar, 108 paket alt sınıfı.

**Sonuç:** Denetim sürüyor; özet gruplar bitince buraya yazılacak.

## Nasıl okunur

- Türkçe kart metni, verideki ve koddaki gerçek etkiyle karşılaştırıldı (kural sürümü 191, güncel `birlesik`). Kuşkulu satırlar geçici betikle gerçek motorda denendi; betikler depoda yok.
- **Tamamlanır mı?** Var olan parçalarla yapılabilir mi: **Evet** (yalnız veri ya da metin), **Kısmen** (bir parçası yapılır), **Hayır** (yeni motor işi).
- **Fark:** oyuncu ne kadar fark eder: çok ya da az.
- **Denendi mi:** "motorda" gerçek motorda görüldü; "denenmedi" yalnız veri ve kod okundu.
- `kismi` ve `hikaye` işaretli güçler listede yok: kart eksikliği zaten söylüyor. Yalnız sayısı biraz farklı olanlar satır olmadı, her grubun sonunda topluca sayıldı.
- Ters yön (oyunda olup metinde olmayan) ayrı tabloda.

## 1. Bizim 13 alt sınıf

`data/imza.json` (12 alt sınıf, 78 özellik) ve Karadul Çemberi (`data/karadul.json`, 6 özellik); 84 özelliğin hepsi `calisir`. **24** özellikte metindeki en az bir etki yok (7'si çok fark edilir). Bulgu çıkmayan alt sınıflar: Dalgıç, Harita Öğretisi. Savaş güçlerinin hepsi motorda oynandı (düğme, etki, hak, süre, bütün seçenekler); yalnız dil, takım ve Serüven kampı denenmedi.

**İki motor hatası** (kod okurken görünmüyordu, oynatınca çıktı): Sabır'ın karşı vuruşu hiç gelmiyor, Barış Azizi can havuzunu çoğu durumda kurtarmıyor. Ayrıntı tabloda.

Karadul'un bütün güçleri 3, 6, 10 ve 14. seviyede motorda oynandı: büyüleme (yalnız sana saldıramıyor, dostlarına saldırıyor; dostun ıskalasa da büyü bozuluyor; aynı anda CHA kadar hedef), örümcek biçimi (canı, AC'si, skor takası, biçim canı bitince ya da bırakınca dönüş, biçimde büyü yok), zehir (ek zar, bir tur Poisoned), sürpriz vuruş (avantaj ve ek zar), Son Öpücük (kritik, en yüksek zar, Stunned, ölüm; efsanevi ve yüksek CR hedef ölmüyor), zehir bağışıklığı, hakların düşmesi. Hepsi çalışıyor; metin farkları tabloda.

### Birden çok yerde görülen kalıplar

1. **Süre bir tur kalmış.** Yüce Taht ve Yetişen Yol "10 tur" diyor, sana (Yetişen Yol'da dostlarına da) verilen direnç yalnız o turu ve sonrakini kapsıyor. Veride tek sayı.
2. **Cesaret ve umut yalnız Moral açıkken var.** Moral ev kuralı varsayılan kapalı; beş özelliğin cesaret kısmı o zaman hiç işlemiyor. Gök Rehberi ve Gece Şiiri'nin kartı "(Moral açıkken)" diyor, bu beşininki demiyor.
3. **Kamp yalnız Serüven'de.** Karakter listesindeki ve Game Master kurulumundaki uzun dinlenme kamp sayılmıyor; Serüven varsayılan gizli, APK'da hiç yok.
4. **Türkçe çeviri yanlış okunuyor.** "Büyülenme" (Charmed) yerine "büyü" (Kâbus, Sakin Söz), Monstrosity türü yerine "canavar" (Büyüleyici Bakış) yazılmış; oyuncu her büyüyü ve her canavarı anlıyor.

### Bulgular

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi |
|---|---|---|---|---|---|---|
| İmparator (`imza_imparator`) | 15 | Yüce Taht (`exalted-throne`) | "10 tur": senin hasar direncin yalnız o tur ve sonraki tur sürüyor. "Canın yenilenir": yenilenme yok, bir kez geçici can geliyor. Dostların hasar eki 10 tur, doğru | **Evet.** Veride `kendiEtki.sure`; yenilenme için tur başı iyileştiren aura (Ağla Bir'de var) | çok | motorda |
| İmparator (`imza_imparator`) | 3 | Asil Terbiye (`noble-upbringing`) | "Bir dil daha": oyunda dil yok. İkna var | **Hayır.** Dil sistemi yok | az | denenmedi |
| İnfazcı (`imza_infazci`) | 3 | Maskeli Adalet (`masked-justice`) | Kılık değiştirme ustalığı yok. Sezgi var | **Hayır.** Kılık değiştirme oyunda yok | az | motorda |
| Cuggul Korucusu (`imza_ciftci`) | 3 | Ağ Bilgisi (`farm-lore`) | "Şifacı Takımı" hiçbir şey yapmıyor (İngilizcesi Herbalism Kit; Türkçesi can iyileştiren takım sanılıyor). Doğa uzmanlığı var | **Hayır.** Takım yetkinliğinin oyunda etkisi yok | az | motorda |
| Dunganga (`imza_dunganga`) | 14 | Kâbus (`nightmare`) | "Büyüden etkilenmezsin": büyülere bağışıklık yok, yalnız büyülenmeye (Charmed). İngilizcesi doğru | **Evet.** Metin: "büyülenmeden" | çok | motorda |
| Dunganga (`imza_dunganga`) | 6 | Sepet (`basket`) | "Uykuya dalıp": hedef uyumuyor (Unconscious yok), yalnız eylemsiz ve hızı 0; yani yakından kendiliğinden kritik gelmiyor | **Evet.** Veride `grants`; hasarla biten uyku zaten var | az | motorda |
| Astrolog (`imza_astrolog`) | 3 | Yıldız Falı (`star-reading`) | "İlk zarı": yalnız saldırı ve kurtulma zarı; beceri kontrolü sayılmıyor | **Kısmen.** Kontrole avantaj veren etki var, "ilk zar" sayacı kontrolü görmüyor | az | motorda |
| Astrolog (`imza_astrolog`) | 3 | Gök Rehberi (`sky-guide`) | Kamp +1 Moral yalnız Serüven kampında; normal uzun dinlenmede yok | **Kısmen.** Dinlenme ekranına bağlanabilir | az | denenmedi |
| Birlik Manastırı (`imza_birlik`) | 3 | Omuz Ver (`lend-shoulder`) | "Zar tutturamazsa": yalnız kurtulmada; saldırı ıskasında ve kontrolde kimse destek olmuyor | **Kısmen.** Iskayı kurtaran ek zar yolu Bardic Inspiration'da var | az | motorda |
| Birlik Manastırı (`imza_birlik`) | 3 | Teselli Nöbeti (`vigil`) | "Biraz cesaret": Moral kapalıyken yalnız geçici can | **Evet.** Metne "(Moral açıkken)" | az | motorda |
| Birlik Manastırı (`imza_birlik`) | 8 | Ortak Şifa (`common-cure`) | Yalnız büyüyle iyileştirince; Divine Spark ve iksirle iyileştirince dostlar can almıyor | **Hayır.** Koşul motorda | az | motorda |
| Birlik Manastırı (`imza_birlik`) | 17 | Barış Azizi (`unbroken-union`) | "Havuz bitecekken ayakta kalır": havuzu bitiren vuruş sana gelirse güç işlemiyor, bağlı herkes ölüyor. Dostuna gelirse havuz seviyenin iki katı canla kalıyor ama vurulan dost 34 canla "ölmek üzere" sayılıp yerde kalıyor; sonraki vuruş onu öldürüyor. "Herkesin cesareti tazelenir": Moral kapalıyken yok | **Hayır.** Motor hatası: sahibin baygınlığı güçten önce işliyor, kurtarılan dost ayağa kaldırılmıyor (`src/battle/hpPool.ts` `holdPool`) | çok | motorda |
| Geride Kalanın Yolu (`imza_geride_kalan`) | 6 | Dostunun Yası (`mourning-wrath`) | Dostun doğrudan ölürse (aşırı hasar) öfke gelmiyor; yalnız 0 canda yerde kalırsa | **Hayır.** Koşul motorda (tek satır) | az | motorda |
| Şair Koleji (`imza_sair`) | 3 | Mısra (`verse`) | "Umut": Moral kapalıyken yalnız geçici can | **Evet.** Metne "(Moral açıkken)" | az | motorda |
| Şair Koleji (`imza_sair`) | 3 | Gece Şiiri (`night-verse`) | Kamp +1 Moral yalnız Serüven kampında | **Kısmen.** Gök Rehberi gibi | az | denenmedi |
| Şair Koleji (`imza_sair`) | 3 | Kalemin Gücü (`pens-power`) | "İki becerinde": seçim yok, hep Performance ve History; biri zaten sende varsa o hak boşa gidiyor | **Kısmen.** Beceri seçimi oluşturucuda var, bu özelliğe bağlı değil | az | motorda |
| Yaşlı Bilge Disiplini (`imza_bilge`) | 3 | Sabır (`patience`) | "Karşılık verirsin": karşı vuruş hiç gelmiyor. Tepkin ve hakkın (bitince 1 Focus) harcanıyor, saldırı zarı atılmıyor. Ayrıca yalnız yakın dövüş ıskasında soruluyor | **Hayır.** Motor hatası, tek satır: vuruş "Unarmed Strike" adını canavar saldırılarında arıyor, keşişin silahlarında değil (`src/battle/imza54.ts` `patienceEvents`) | çok | motorda |
| Yaşlı Bilge Disiplini (`imza_bilge`) | 6 | Sakin Söz (`calm-word`) | "Büyüsünü dağıtır": büyü kaldırmıyor, yalnız Charmed ve Frightened. "Cesaretini tazelersin": Moral kapalıyken yok | **Evet.** Metin | az | motorda |
| Hızır Yemini (`imza_hizir`) | 15 | Yetişen Mucize (`miracle-in-time`) | Yalnız saldırıyla düşen dost kurtuluyor; büyü, nefes, alan ve zemin hasarıyla düşen dosta yetişilmiyor | **Kısmen.** Her hasardan sonra çalışan yol Ölümsüz Dize'de var, hasarı paylaşma kısmı yeni iş | çok | motorda |
| Hızır Yemini (`imza_hizir`) | 20 | Yetişen Yol (`hastening-road`) | "10 tur": sana ve dostlarına verilen direnç yalnız o tur ve sonraki tur; dostun yanına ışınlanma ve hasar devralma da onunla bitiyor | **Evet.** Veride `etki.sure` | çok | motorda |
| Hızır Yemini (`imza_hizir`) | 3 | Muhtaç Sezgisi (`sense-of-need`) | "Cesareti tükenen" dost Moral kapalıyken yok. Yere düşenler 120 ft içinde işaretleniyor, var | **Evet.** Metne "(Moral açıkken)" | az | denenmedi |
| Karadul Çemberi (`karadul-cemberi`) | 3 | Büyüleyici Bakış (`bewitching-gaze`) | "Bir insansı ya da canavar": her canavar değil, yalnız Humanoid ve Monstrosity türü. Wolf, Skeleton, Goblin (Fey) ve Ogre'de düğme reddediyor | **Evet.** Metin: "Humanoid ya da Monstrosity" | çok | motorda |
| Karadul Çemberi (`karadul-cemberi`) | 10 | Ağ Duyusu (`web-sense`) | "30 ft titreşim algısı" yok. Kart "algılama sistemi gelene kadar" diyor, oysa sistem artık var (Cuggul Korucusu'nun Ağın Sezgisi) | **Evet.** Süren etkide Tremorsense alanı var | az | motorda |
| Karadul Çemberi (`karadul-cemberi`) | 14 | Son Öpücük (`final-kiss`) | "Canı yarının altındaysa ölür": hedef CON kurtulmasını geçerse canı kaça inerse insin ölmüyor; kart bu şartı yazmıyor | **Evet.** Metin | az | motorda |

Yalnız sayısı farklı: 1 (Muhtaç Sezgisi "her yerde" diyor, oyunda 120 ft).

### Ters yön: oyunda var, metinde yok

| Alt sınıf | Özellik | Oyunda olup kartta yazmayan |
|---|---|---|
| İmparator | Buyruk (`decree`) | Dostun tepkisini harcıyor; erişiminde düşman yoksa hak boşa gidiyor. İkinci bir düğmesi var: dost hızının yarısı kadar yer değiştirir (fırsat saldırısı yok) |
| İmparator | Hükümdar Sözü (`royal-word`) | Yanındaki dostları (5 ft) da koruyor |
| İmparator | Ferman (`edict`) | Uzun dinlenmede bir kez; dostu oyun seçiyor; ek eylem yalnız tek saldırı, Dash, Disengage ya da Hide |
| İmparator | Ölümsüz Taht (`undying-throne`) | Tetiklenince 30 ft içindeki dostların ilk saldırısı avantajlı. "Bir kez" savaş başına |
| İnfazcı | Hüküm (`verdict`) | Hükümlü ölünce yeni hüküm hak harcamıyor (turda bir) |
| Dunganga | Ninni ve Sepet (`lullaby-blood`, `basket`) | Haklar bitince 1 ve 3 Sorcery Point ile kullanılıyor |
| Dunganga | Dunganga Çağrısı (`call`) | Sürerken Sepet bonus eylemle ve aynı anda yeterlilik bonusu kadar hedefe; düşmanın ölüm kurtulması dezavantajlı |
| Astrolog | Genişletilmiş büyüler (`expanded`) | Büyüler listeye eklenmekle kalmıyor, hep hazır |
| Birlik Manastırı | Bağ Kurma (`forge-bond`) | Üç dosta ek olarak sen de bağlanıyorsun |
| Geride Kalanın Yolu | Yaralı Kalp ve Öfkeyle Ayakta (`wounded-heart`, `standing-in-rage`) | Moral kapalıyken de umut puanı var: yarı cana ilk inişte ve yediğin her kritikte 1 azalıyor. Yarının altında WIS ve CHA kurtulman −1, üçte birin altında korku ve büyülenmeye dezavantaj. Öfke 0 umutla biterse çöküyorsun (eylem yok, hız 0) ve Moral kapalıyken seni kaldıracak eylem yok: savaşın sonuna dek öyle kalıyorsun (motorda) |
| Geride Kalanın Yolu | Dostunun Yası (`mourning-wrath`) | 1 umut puanı ve tepkini harcıyor |
| Geride Kalanın Yolu | Küllerden Doğan (`risen-from-ashes`) | Bedava öfke başlıyor, 30 ft içindeki dostlar seviyen kadar geçici can alıyor |
| Şair Koleji | Mısra (`verse`) | Kart hak sayısını söylemiyor: Bardic Inspiration harcıyor |
| Yaşlı Bilge Disiplini | Sakin Söz (`calm-word`) | Kendine de yapılabiliyor |
| Hızır Yemini | Tam Zamanında (`just-in-time`) | Channel Divinity harcıyor; devraldığın hasar yarıya iniyor |
| Hızır Yemini | Yetişen Yol (`hastening-road`) | Turda bir bedava 60 ft ışınlanma (dostun yanına) ve turda bir dosta gelen hasarı devralma |
| Karadul Çemberi | Örümcek Biçimi (`spider-shape`) | Hız ve boyut da canavarınki olur (6. seviyeden sonra Large). Canavarın duvara tırmanması, karanlık görüşü ve ağ atması gelmez |


## 2. Katalog eşyaları

`data/items-katalog.json`: 471 eşya, 1127 güç; **935**'i `calisir` ve bu grupta bakılan onlar (190 `kismi`, 2 `hikaye` atlandı). Her eşya gerçek motorda bir karaktere takıldı; taban değerleri (AC, can, kurtulma, büyü DC'si) takılı ve takısız karşılaştırıldı, düğmesi olan her güç kullanıldı, tetikli güçler tetiklendi. 84 sınıf silahı (12 aile, 7 evre), 8 mühür taşı üç yuvada, element taşları, bombalar, oklar, yağlar ve iksirler dahil.

**33** satır eksik bulundu, **18**'i çok fark edilir. **14 güç** hiç çalışmıyor.

### Ortak nedenler (biri düzelince birçok eşya düzelir)

1. **Boss taşlarının savaş sanatı oyuna hiç yüklenmiyor.** Taş özel zırha ya da mühre takılınca yalnız hasar bağışıklığını veriyor; altı taşın düğmesi yok (`src/rules/sockets.ts` `socketItemNames` Seviye 3 taşı eşya listesine katmıyor).
2. **Eşyayla büyülenen (Charmed) düşman yine sana saldırıyor.** Etki yalnız rozeti koyuyor, kimin büyülediğini yazmıyor (`src/battle/paket/index.ts` `durumUygula`; saldırı yasağı `range.ts` `charmedAgainst` bunu arıyor).
3. **"Saldırına ekle" diyen güçler büyü saldırısında çalışmıyor.** Ek hasar ve isabet kancası yalnız silah saldırısında çağrılıyor (`src/battle/spells.ts`).
4. **"1 tur" süresi savaş turunun sonunda bitiyor.** Sıran düşmandan sonraysa etki düşman oynamadan kayboluyor. İki güçte motorda gösterildi: Sarsıcı Kritik'in Stunned'ı ve Kutsanmış Zırh'ın direnci hiç işe yaramadan bitti.
5. **"Gizliliğin bozulmaz" işlemiyor.** Güç işaretini koyuyor, saldırı komutu ona bakmıyor (`src/battle/stealth.ts` `revealEvent`).
6. **"Kaynağını geri kazan" sınıf kaynağında çalışmıyor.** Üst sınırı bilmediği için geri veremiyor, hakkı yine harcıyor (`paket/index.ts` `kaynakYenile`).

### Hiç çalışmayan güçler

| Eşya | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi |
|---|---|---|---|---|---|
| Kor Çekirdeği, Ayaz Kalbi, Fırtına Mili, Güneş Parçası, Vesvese Kristali, Boşluk Kırığı (`ember-core`, `frost-heart`, `storm-spire`, `blinding-sun-shard`, `whisper-crystal`, `void-fracture`) | Boss Savaş Sanatı (6 güç) | Eylemle kullanılan alan gücü: düğme hiç gelmiyor (Hex'in Paladin Zırhı'nda da, Koruyucu Ejderha Mührü'nde de) | **Kısmen.** Güçlerin verisi hazır; taşı listeye katmak kod işi | çok | motorda |
| Adanmışlık Tılsımı (`devouts-medallion`) | İlahi Akış | Channel Divinity geri gelmiyor, yük yine gidiyor | **Evet.** Veride `enCok` | çok | motorda |
| Karanlık Kanat Muskası (`dreadwing-charm`) | Son Kaçış | Yarı canın altında da fırsat saldırısı yiyorsun | **Hayır.** Sürekli etkide bu alan okunmuyor | çok | motorda |
| Büyü Kıvılcımı Asası (`sparkweave-staff`) | Kıvılcım Akışı | Sonraki büyü saldırısına +1 ve 1d4 gelmiyor (ortak neden 3) | **Hayır** | çok | motorda |
| Büyü Kıvılcımı Asası (`sparkweave-staff`) | Büyü Kesen | Düşman büyü yaparken Counterspell sorulmuyor: tepki listesine eşyadan gelen büyü girmiyor | **Hayır** | çok | motorda |
| Aşk Tozu Şişesi (`enthralling-mist-vial`) | Nasıl kullanılır | Charmed olan düşman sana saldırabiliyor; şişenin başka etkisi yok (ortak neden 2) | **Hayır.** Tek satır kod | çok | motorda |
| Büyülü Kin Hançeri (`spiteful-dagger`) | Zihin Çelme | Aynı: Charmed olan düşman yine vuruyor | **Hayır.** Tek satır kod | çok | motorda |
| Korsan Kaptanı Ceketi (`corsair-captains-coat`) | Kaptanın Emri | Aynı; ayrıca bir tur (ortak neden 4) | **Hayır.** Tek satır kod | çok | motorda |
| Sessiz İğne Üfleci (`silent-needle-blowgun`) | Silah | Her atış hata veriyor ("1+1" zarı okunamıyor), silah kullanılamıyor. SRD Weapon +1, +2, +3 bir Blowgun'a bağlanırsa da aynı | **Hayır.** Motor hatası | çok | motorda |

### Kısmen eksik güçler

| Eşya | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi |
|---|---|---|---|---|---|
| 16 eşya: `dirge-blade`, `dawnseal-mace`, `shellbreaker-maul`, `four-seasons-flail`, `shockwave-maul`, `sunstar-morningstar`, `stormbolt-javelin`, `nightjudge-scimitar`, `bloodrite-dagger`, `horizonlight-greatsword`, `storm-perfume-bottle`, `flamevisage-greatshield`, `robe-of-the-blindspot`, `warding-healer-gloves`, `flashblind-capsule`, `shadowpierce-arrow` | "1 tur" süren etkiler (Blinded, Stunned, tepki yok, iyileşme yok, direnç, AC) | Sıran sondaysa etki kimseye denk gelmeden bitiyor (ortak neden 4) | **Evet.** Veride süre "hedefin sonraki turunun sonu" yazılabilir | çok | ikisi motorda, kalanı aynı veri |
| Keskin Nişancı Yayı, Kan Susuzu, Karanlık Diş (`deadeye-longbow`, `blooddrinker`, `gloomfang`) | Silah | "19–20 kritik": 19 düz isabet | **Evet.** Veride tek alan (Düello Mührü'nde var, çalışıyor) | çok | motorda |
| Ayaz Kesici (`frostbite-dagger`) | Buz Karşılığı | Düşman seni ıskalayınca çalışmıyor; tam tersine seni vurunca çalışıyor | **Evet.** Veride tetik adı | çok | motorda |
| Gece Yargıcı Palası (`nightjudge-scimitar`) | Sessiz Kesim | Yük harcanıyor, 1d6 geliyor ama gizliliğin yine bozuluyor (ortak neden 5) | **Hayır** | çok | motorda |
| Köz, Yıldırım ve Ayaz Parfüm Şişesi (`ember-perfume-bottle`, `storm-perfume-bottle`, `frost-perfume-bottle`) | Silah | "5 ft yakın dezavantajı yok": var. Ayaz'da ayrıca Slow ustalığı yerine Vex çalışıyor | **Kısmen.** Ustalık veride; dezavantaj yalnız büyüde kaldırılabiliyor | çok | motorda |
| Yankı Adımı Çizmeleri (`stormstep-boots`) | Sarsan Yankı | Büyüyle (Hold Person, Blindness), Sap, Slow ya da Topple ustalığıyla, iterek ya da yakalayarak verdiğin durum saymıyor; yalnız eşya ve alt sınıf güçlerinin durumları sayıyor. Kart Slow ve Sap'i örnek veriyor | **Hayır** | çok | motorda |
| Berrak Zihin Kolyesi (`clearmind-pendant`) | İç Dinginlik | "2 Focus": 1 puan geliyor, o da Focus'un 2'nin altındaysa; 2 ve üstünde yük boşa gidiyor | **Evet.** Veride `maliyet` ve `enCok` | çok | motorda |
| Gözcü Ejderha Miğferi (`vigilant-drake-helm`) | Av İşareti | İşaretli düşmanı düşürünce gelen 10 geçici can hiç gelmiyor: işaret düşmanla birlikte önce siliniyor. Avantaj var | **Hayır.** Sıra motorda | çok | motorda |
| Kuzgun Kanadı Pelerini (`stormwing-cloak`) | Yel Süzülüşü | Düğme seni yerden kaldırmıyor; "Hava" düzeyini kendin seçmezsen buz ve çamur yine devirip yavaşlatıyor | **Hayır.** Metne "Hava'dan yüksel" yazılabilir | çok | motorda |
| Kan Susuzu (`blooddrinker`) | Derin Yara | "Sonraki saldırı +2": ek aynı vuruşta harcanıyor, sonraki saldırıda yok. Kanama var | **Hayır** | az | motorda |
| Adanmışlık Plakası (`plate-of-devotion`) | Ebedi Adanmışlık | Yalnız Channel Divinity'n sıfırken geri veriyor; bir hakkın kalmışsa yük boşa gidiyor | **Evet.** Veride `enCok` | az | motorda |
| Kıvılcım Çizmeleri, Suda Yürüyen Sandalet, Gölge Yürüyüşü Pelerini (`sparkstride-boots`, `waterskipper-sandals`, `shadowstep-cloak`) | Koşu Kıvılcımı, Fırtına Suyu, Gölge Adımı | "İlk saldırına" gelen ek ve avantaj büyü saldırısında yok (ortak neden 3) | **Hayır** | az | motorda |
| Kor Ağızlı Balta, Çökertme Balyozu, Alev Yüzlü Kalkan (`embermaw-greataxe`, `earthshatter-maul`, `flamevisage-greatshield`) | Kor Savurması, Yer Vuruşu, Kalkan Alevi | "Alandaki her yaratık": yalnız düşmanlar; dost zarar görmüyor | **Evet.** Veride `herkes` (metin mi veri mi doğru, karar) | az | motorda |
| Koçbaşı Asası (`battering-ram-staff`) | Silah | "+2 hasar" ve isabet eki yok, düz Quarterstaff gibi vuruyor | **Evet.** Veride `bonus` | az | motorda |
| Aykesen Katana (`mooncut-katana`) | Kından Kesim | Konsantrasyon dezavantajı hasardan sonra ekleniyor; o hasarın kurtulmasına yetişmiyor | **Hayır.** Sıra motorda | az | motorda |
| Kaltakkıran (`kaltakkirans-maw-chain-greatsword`) | Jiletli Geri Çekiş | Zincir kılıç formuna dönmüyor, sarmal (Restrained) çözülmüyor | **Hayır** | az | motorda |
| Yarık Çökerten Dev Kılıç (`riftbreaker-greatsword`) | Yerçekimi Yarığı | "10 ft havaya savrulup düşer": yalnız yere düşüyor, düşme hasarı yok | **Kısmen** | az | motorda |
| Öz Çekirdeği Taşı (`aether-core-stone`) | Toplu Arındırma | Burning silinmiyor; Poisoned ve Blinded siliniyor | **Hayır** | az | motorda |
| Körleştiren Işık Yüzüğü (`dazzling-halo-ring`) | Körleştiren Hare | "Invisible olamaz": görünmez hedefe saldırın yine dezavantajlı | **Hayır.** Faerie Fire'da bu alan var, eşyada yok | az | motorda |
| Fırlatma Ustası Eldiveni, Kurnaz Fırlatış Yüzüğü (`slingmaster-gloves`, `flinging-ring`) | Güçlü Savurma, Keskin Savuruş | Nesne Fırlat'a +1d4 eklenmiyor; fırlatılan silahta var | **Hayır** | az | motorda |
| Hızlı Büyü Eldiveni (`spellquick-gloves`) | Hızlı Cantrip | "Aynı tur eyleminle başka bir büyü": 1. seviye ve üstü büyü o tur yasak | **Evet.** Metin | az | motorda |
| Gök Sıçrayışı Çizmeleri (`skyvault-boots`) | Sarsılmaz Adım, Kor Sıçrayışı | Kartta ayrı ikişer yük (uzun ve kısa dinlenme); oyunda tek ortak yük | **Evet.** Veride ayrı kaynak | az | motorda |
| 27 eşya (kartında "Büyücü" 23, "Büyücü, Sorcerer, Warlock" 2, "Druid" 1, "Rahip/Paladin" 1) | Uyum koşulu | Koşul denetlenmiyor: Fighter Alev Yutan Başlık'a uyumlanıp ateş direncini alıyor | **Kısmen.** Sınıf kilidi yalnız 12 sınıf silahı ailesinde var | az | motorda |
| 7 sınıf silahı ailesi: `arcane-staff`, `eye-medallion`, `war-fan`, `censer-mace`, `moon-sickle`, `pact-blade`, `chakram` (49 eşya) | Ustalık | Kartta yazan silah ustalığı tek sınıflı karakterde hiç işlemiyor: silaha uyumlanabilen sınıfın Weapon Mastery'si yok | **Evet.** Metin | az | motorda |

Yalnız sayısı farklı: 31 güç (21'inde kartta yazmayan "turda bir" sınırı; 6'sında ışık yarıçapı: 3 ft'lik haritalarda 20 ft yerine 15 ft kadar; 2'sinde "2 tur" kanama üç kez vuruyor; 2'sinde "uzun dinlenmede 1d2 yük" yazıyor, hepsi doluyor).

**Menüde ayırt edilemeyen düğmeler.** Eşya güçlerinin savaş menüsündeki adı güç başlığıdır: 38 bomba, ok, yağ ve iksirin düğmesi, rozeti ve günlük satırı "Nasıl kullanılır" yazıyor. İki bomba taşıyan oyuncu hangisi olduğunu göremiyor.

### Ters yön: oyunda var, metinde yok

| Eşya | Güç | Oyunda olup kartta yazmayan | Fark |
|---|---|---|---|
| 10 kalkan: `deflector-knight-shield`, `dreadwall-shield`, `sunward-shield`, `cinderback-shield`, `shadecloak-greatshield`, `briarvine-shield`, `piercing-knight-shield`, `one-eyed-mortar-shield`, `flamevisage-greatshield`, `barbed-monolith-shield` | Kalkan | Kart "+2 AC" diyor; düz kalkanın +2'sinin üstüne bir +2 daha geliyor, toplam +4. Kartında "toplam +3" yazan iki efsanevi kalkan bile bunlardan zayıf | çok |
| Gök Sıçrayışı Çizmeleri (`skyvault-boots`) | Sarsılmaz Adım | Yükü hiç düşmüyor: her turda bir, sınırsız +4 kurtulma. Motor hatası, tepkiyle yeniden atılan her zarda aynı (`src/battle/reduce.ts` `consumeSingles`) | çok |
| Kutsanmış Şifa Yüzüğü (`whispering-promise-ring`) | Şifa Kutsaması | "Bless ile üst üste birikmez" yazıyor, birikiyor: iki 1d4 birden | çok |
| Lanet Yağı (`oil-of-hexing`) | Nasıl kullanılır | "Bane ile birikmez" yazıyor, birikiyor | az |
| Dalga Zıpkını (`tidecaller-trident`) | Su Çağrısı | Tek altıgen yerine 7 altıgen su; ayağının altı da suya döndüğü için Şimşek Ucu'nun zinciri seni de çarpıyor | çok |
| Gölge Örtüsü Kalkanı (`shadecloak-greatshield`) | Karanlık Perdesi | "Kendi merkezli" yazıyor, başka altıgen seçilebiliyor; çok uzağı seçince hak gidiyor, karanlık gelmiyor | az |
| Süvari Hücum Kargısı (`lancers-charge-lance`) | Silahın ek etkisi | Binekteyken yalnız düşme değil, bütün DEX kurtulmaları avantajlı | az |
| Zırh Kıran Balyoz (`shellbreaker-maul`) | Kabuk Yaran | Direnci yalnız balyozla değil, hangi silahla vurursan vur yok sayıyor | az |
