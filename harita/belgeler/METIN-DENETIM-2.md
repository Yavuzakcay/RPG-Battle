# Metin denetimi 2 (METIN-DENETIM-2)

Tarih: 2026-12-25. Yalnız rapor: veri, kod ve test değişmedi. İlk denetim (108 paket alt sınıfı): `ALT-SINIF-METIN-DENETIM.md`.

**Soru:** Oyuncunun gördüğü kartta yazıp oyunda olmayan etkiler hangileri? Dört grup: bizim 13 alt sınıf, katalog eşyaları, SRD'de olmayan yaratıklar, 108 paket alt sınıfı.

**Sonuç:** Dört grup da gerçek motorda denendi. Kartta yazıp oyunda olmayanlar:

- **Bizim 13 alt sınıf:** 84 özelliğin 24'ünde eksik var (7'si çok fark edilir, 1'i hiç çalışmıyor); hepsi düzeldi (METIN-DUZELT PR A, kural sürümü 200).
- **Katalog eşyaları:** 935 güçte 33 satır (18'i çok fark edilir). 14 güç hiç çalışmıyordu; altısı boss taşlarının Savaş Sanatı. Hepsi düzeldi (METIN-DUZELT PR B ve C, kural sürümü 201 ve 203). Kartında "Oyunda …" notu olan 265 güçten 56'sı da tamamlandı (PR D, 205); 95'i yeni motor işi istiyordu: sekizi PR E'de düzeldi (206), kalanı önerisiyle 2. bölümün sonundaki tabloda.
- **Bizim yaratıklar:** 204 yaratıkta 27 satır (9'u çok fark edilir). Füzyonlar ve Cugguller temiz. 26 satır düzeldi (METIN-DUZELT PR B ve C); biri Serüven'e kaldı.
- **108 paket alt sınıfı:** denetim günü 452 özelliğin 223'ü metindeki gibiydi, 200'ü eksikti, 29'u hiç çalışmıyordu. Şimdi 288, 136 ve 28.
- **4. grup kapandı:** ilk rapordaki 83 "Evet" satırının hepsi birleşti ve motorda doğrulandı (kural 202; aynı sahneler 205'te de aynı). 80'inde eksik kalmadı, üçünde küçük bir parça eksik. Kalan 164 özellik bir göreve bağlı değil.

En çok fark edilecek 20 eksik ve alt sınıf başına döküm 7. bölümde.

## Nasıl okunur

- Türkçe kart metni, verideki ve koddaki gerçek etkiyle karşılaştırıldı (güncel `birlesik`). Güçler geçici betiklerle gerçek motorda denendi; betikler depoda yok. İlk denemeler kural sürümü 191'de yapıldı, 193, 194 ve 195'te yeniden koşuldu: ilk üç grupta sonuç hep aynı; dördüncüde yalnız 193 (BOYUT-ALT-SINIF) ve 195 (ALT-SINIF-VERI-1) farklı, belgede 195'in hâli yazıyor.
- **Tamamlanır mı?** Var olan parçalarla yapılabilir mi: **Evet** (yalnız veri ya da metin), **Kısmen** (bir parçası yapılır), **Hayır** (yeni motor işi).
- **Fark:** oyuncu ne kadar fark eder: çok ya da az.
- **Denendi mi:** "motorda" gerçek motorda görüldü; "denenmedi" yalnız veri ve kod okundu.
- İlk üç grupta `kismi` ve `hikaye` işaretli güçler listede yok: kart eksikliği zaten söylüyor. 4. grupta onlar da denendi. Yalnız sayısı biraz farklı olanlar satır olmadı, her grubun sonunda topluca sayıldı.
- Ters yön (oyunda olup metinde olmayan) ayrı tabloda.

## 1. Bizim 13 alt sınıf

**Durum: kapandı** (Görev METIN-DUZELT PR A, 2026-12-25, kural sürümü 200). Tablodaki 24 satır ve ters yöndeki 17 satır düzeldi; her satırın sonucu son sütunda. Aşağıdaki metin denetim günündeki hâli anlatır (195 ve öncesi).

`data/imza.json` (12 alt sınıf, 78 özellik) ve Karadul Çemberi (`data/karadul.json`, 6 özellik); 84 özelliğin hepsi `calisir`. **24** özellikte metindeki en az bir etki yok (7'si çok fark edilir). Bulgu çıkmayan alt sınıflar: Dalgıç, Harita Öğretisi. Savaş güçlerinin hepsi motorda oynandı (düğme, etki, hak, süre, bütün seçenekler); yalnız dil, takım ve Serüven kampı denenmedi.

**İki motor hatası** (kod okurken görünmüyordu, oynatınca çıktı): Sabır'ın karşı vuruşu hiç gelmiyor, Barış Azizi can havuzunu çoğu durumda kurtarmıyor. Ayrıntı tabloda.

Karadul'un bütün güçleri 3, 6, 10 ve 14. seviyede motorda oynandı: büyüleme (yalnız sana saldıramıyor, dostlarına saldırıyor; dostun ıskalasa da büyü bozuluyor; aynı anda CHA kadar hedef), örümcek biçimi (canı, AC'si, skor takası, biçim canı bitince ya da bırakınca dönüş, biçimde büyü yok), zehir (ek zar, bir tur Poisoned), sürpriz vuruş (avantaj ve ek zar), Son Öpücük (kritik, en yüksek zar, Stunned, ölüm; efsanevi ve yüksek CR hedef ölmüyor), zehir bağışıklığı, hakların düşmesi. Hepsi çalışıyor; metin farkları tabloda.

### Birden çok yerde görülen kalıplar

1. **Süre bir tur kalmış.** Yüce Taht ve Yetişen Yol "10 tur" diyor, sana (Yetişen Yol'da dostlarına da) verilen direnç yalnız o turu ve sonrakini kapsıyor. Veride tek sayı.
2. **Cesaret ve umut yalnız Moral açıkken var.** Moral ev kuralı varsayılan kapalı; beş özelliğin cesaret kısmı o zaman hiç işlemiyor. Gök Rehberi ve Gece Şiiri'nin kartı "(Moral açıkken)" diyor, bu beşininki demiyor.
3. **Kamp yalnız Serüven'de.** Karakter listesindeki ve Game Master kurulumundaki uzun dinlenme kamp sayılmıyor; Serüven varsayılan gizli, APK'da hiç yok.
4. **Türkçe çeviri yanlış okunuyor.** "Büyülenme" (Charmed) yerine "büyü" (Kâbus, Sakin Söz), Monstrosity türü yerine "canavar" (Büyüleyici Bakış) yazılmış; oyuncu her büyüyü ve her canavarı anlıyor.

### Bulgular

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi | Düzeltme (PR A) |
|---|---|---|---|---|---|---|---|
| İmparator (`imza_imparator`) | 15 | Yüce Taht (`exalted-throne`) | "10 tur": senin hasar direncin yalnız o tur ve sonraki tur sürüyor. "Canın yenilenir": yenilenme yok, bir kez geçici can geliyor. Dostların hasar eki 10 tur, doğru | **Evet.** Veride `kendiEtki.sure`; yenilenme için tur başı iyileştiren aura (Ağla Bir'de var) | çok | motorda | 200: direnç ve her tur başı 2 × Fighter seviyesi geçici can 10 tur |
| İmparator (`imza_imparator`) | 3 | Asil Terbiye (`noble-upbringing`) | "Bir dil daha": oyunda dil yok. İkna var | **Hayır.** Dil sistemi yok | az | denenmedi | Metin: dil "savaş dışı" |
| İnfazcı (`imza_infazci`) | 3 | Maskeli Adalet (`masked-justice`) | Kılık değiştirme ustalığı yok. Sezgi var | **Hayır.** Kılık değiştirme oyunda yok | az | motorda | Metin: kılık değiştirme "savaş dışı" |
| Cuggul Korucusu (`imza_ciftci`) | 3 | Ağ Bilgisi (`farm-lore`) | "Şifacı Takımı" hiçbir şey yapmıyor (İngilizcesi Herbalism Kit; Türkçesi can iyileştiren takım sanılıyor). Doğa uzmanlığı var | **Hayır.** Takım yetkinliğinin oyunda etkisi yok | az | motorda | Metin: Herbalism Kit, "savaş dışı" |
| Dunganga (`imza_dunganga`) | 14 | Kâbus (`nightmare`) | "Büyüden etkilenmezsin": büyülere bağışıklık yok, yalnız büyülenmeye (Charmed). İngilizcesi doğru | **Evet.** Metin: "büyülenmeden" | çok | motorda | Metin: "büyülenmeden (Charmed)" |
| Dunganga (`imza_dunganga`) | 6 | Sepet (`basket`) | "Uykuya dalıp": hedef uyumuyor (Unconscious yok), yalnız eylemsiz ve hızı 0; yani yakından kendiliğinden kritik gelmiyor | **Evet.** Veride `grants`; hasarla biten uyku zaten var | az | motorda | 200: hedef uyur (Unconscious), hasar uyandırır |
| Astrolog (`imza_astrolog`) | 3 | Yıldız Falı (`star-reading`) | "İlk zarı": yalnız saldırı ve kurtulma zarı; beceri kontrolü sayılmıyor | **Kısmen.** Kontrole avantaj veren etki var, "ilk zar" sayacı kontrolü görmüyor | az | motorda | 200: ilk yetenek kontrolü de sayılır |
| Astrolog (`imza_astrolog`) | 3 | Gök Rehberi (`sky-guide`) | Kamp +1 Moral yalnız Serüven kampında; normal uzun dinlenmede yok | **Kısmen.** Dinlenme ekranına bağlanabilir | az | denenmedi | Game Master kurulumundaki toplu uzun dinlenme de sayılır (açık haritada); metin |
| Birlik Manastırı (`imza_birlik`) | 3 | Omuz Ver (`lend-shoulder`) | "Zar tutturamazsa": yalnız kurtulmada; saldırı ıskasında ve kontrolde kimse destek olmuyor | **Kısmen.** Iskayı kurtaran ek zar yolu Bardic Inspiration'da var | az | motorda | 200: saldırı ıskası (doğal 1 hariç) ve kontrol de; destek verene sorulur |
| Birlik Manastırı (`imza_birlik`) | 3 | Teselli Nöbeti (`vigil`) | "Biraz cesaret": Moral kapalıyken yalnız geçici can | **Evet.** Metne "(Moral açıkken)" | az | motorda | Metin: "(Moral açıkken)" |
| Birlik Manastırı (`imza_birlik`) | 8 | Ortak Şifa (`common-cure`) | Yalnız büyüyle iyileştirince; Divine Spark ve iksirle iyileştirince dostlar can almıyor | **Hayır.** Koşul motorda | az | motorda | 200: her iyileştirmede (Divine Spark, iksir dahil), turda bir |
| Birlik Manastırı (`imza_birlik`) | 17 | Barış Azizi (`unbroken-union`) | "Havuz bitecekken ayakta kalır": havuzu bitiren vuruş sana gelirse güç işlemiyor, bağlı herkes ölüyor. Dostuna gelirse havuz seviyenin iki katı canla kalıyor ama vurulan dost 34 canla "ölmek üzere" sayılıp yerde kalıyor; sonraki vuruş onu öldürüyor. "Herkesin cesareti tazelenir": Moral kapalıyken yok | **Hayır.** Motor hatası: sahibin baygınlığı güçten önce işliyor, kurtarılan dost ayağa kaldırılmıyor (`src/battle/hpPool.ts` `holdPool`) | çok | motorda | 200: havuz sahibine gelen vuruşta da tutar, kimse düşmez; metin: "(Moral açıkken)" |
| Geride Kalanın Yolu (`imza_geride_kalan`) | 6 | Dostunun Yası (`mourning-wrath`) | Dostun doğrudan ölürse (aşırı hasar) öfke gelmiyor; yalnız 0 canda yerde kalırsa | **Hayır.** Koşul motorda (tek satır) | az | motorda | 200: doğrudan ölen dostta da |
| Şair Koleji (`imza_sair`) | 3 | Mısra (`verse`) | "Umut": Moral kapalıyken yalnız geçici can | **Evet.** Metne "(Moral açıkken)" | az | motorda | Metin: "(Moral açıkken)" |
| Şair Koleji (`imza_sair`) | 3 | Gece Şiiri (`night-verse`) | Kamp +1 Moral yalnız Serüven kampında | **Kısmen.** Gök Rehberi gibi | az | denenmedi | Game Master kurulumundaki toplu uzun dinlenme de sayılır; metin |
| Şair Koleji (`imza_sair`) | 3 | Kalemin Gücü (`pens-power`) | "İki becerinde": seçim yok, hep Performance ve History; biri zaten sende varsa o hak boşa gidiyor | **Kısmen.** Beceri seçimi oluşturucuda var, bu özelliğe bağlı değil | az | motorda | Oluşturucuda iki beceri seçilir; zaten yetkinse uzmanlık (seçilmezse eski ikili) |
| Yaşlı Bilge Disiplini (`imza_bilge`) | 3 | Sabır (`patience`) | "Karşılık verirsin": karşı vuruş hiç gelmiyor. Tepkin ve hakkın (bitince 1 Focus) harcanıyor, saldırı zarı atılmıyor. Ayrıca yalnız yakın dövüş ıskasında soruluyor | **Hayır.** Motor hatası, tek satır: vuruş "Unarmed Strike" adını canavar saldırılarında arıyor, keşişin silahlarında değil (`src/battle/imza54.ts` `patienceEvents`) | çok | motorda | 200: silahsız karşı vuruş gelir; hak ve tepki yalnız vuruş yapılınca harcanır; metin: "yakın dövüşte" |
| Yaşlı Bilge Disiplini (`imza_bilge`) | 6 | Sakin Söz (`calm-word`) | "Büyüsünü dağıtır": büyü kaldırmıyor, yalnız Charmed ve Frightened. "Cesaretini tazelersin": Moral kapalıyken yok | **Evet.** Metin | az | motorda | Metin: "Frightened, Charmed", "(Moral açıkken)" |
| Hızır Yemini (`imza_hizir`) | 15 | Yetişen Mucize (`miracle-in-time`) | Yalnız saldırıyla düşen dost kurtuluyor; büyü, nefes, alan ve zemin hasarıyla düşen dosta yetişilmiyor | **Kısmen.** Her hasardan sonra çalışan yol Ölümsüz Dize'de var, hasarı paylaşma kısmı yeni iş | çok | motorda | 200: her hasarla düşen ve doğrudan ölen dostta |
| Hızır Yemini (`imza_hizir`) | 20 | Yetişen Yol (`hastening-road`) | "10 tur": sana ve dostlarına verilen direnç yalnız o tur ve sonraki tur; dostun yanına ışınlanma ve hasar devralma da onunla bitiyor | **Evet.** Veride `etki.sure` | çok | motorda | 200: 10 tur |
| Hızır Yemini (`imza_hizir`) | 3 | Muhtaç Sezgisi (`sense-of-need`) | "Cesareti tükenen" dost Moral kapalıyken yok. Yere düşenler 120 ft içinde işaretleniyor, var | **Evet.** Metne "(Moral açıkken)" | az | denenmedi | Metin: "120 ft", "(Moral açıkken)" |
| Karadul Çemberi (`karadul-cemberi`) | 3 | Büyüleyici Bakış (`bewitching-gaze`) | "Bir insansı ya da canavar": her canavar değil, yalnız Humanoid ve Monstrosity türü. Wolf, Skeleton, Goblin (Fey) ve Ogre'de düğme reddediyor | **Evet.** Metin: "Humanoid ya da Monstrosity" | çok | motorda | Metin: "Humanoid ya da Monstrosity" |
| Karadul Çemberi (`karadul-cemberi`) | 10 | Ağ Duyusu (`web-sense`) | "30 ft titreşim algısı" yok. Kart "algılama sistemi gelene kadar" diyor, oysa sistem artık var (Cuggul Korucusu'nun Ağın Sezgisi) | **Evet.** Süren etkide Tremorsense alanı var | az | motorda | 200: 30 ft Tremorsense |
| Karadul Çemberi (`karadul-cemberi`) | 14 | Son Öpücük (`final-kiss`) | "Canı yarının altındaysa ölür": hedef CON kurtulmasını geçerse canı kaça inerse insin ölmüyor; kart bu şartı yazmıyor | **Evet.** Metin | az | motorda | Metin: CON kurtarması |

Yalnız sayısı farklı: 1 (Muhtaç Sezgisi "her yerde" diyor, oyunda 120 ft).

### Ters yön: oyunda var, metinde yok

METIN-DUZELT PR A bu tablodaki bilgileri kartlara yazdı (TR ve EN).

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

**Durum: kapandı** (Görev METIN-DUZELT, 2026-12-25). 33 satırın 31'i PR B'de (kural sürümü 201), kalan ikisi PR C'de (203) düzeldi. Aşağıdaki metin denetim günündeki hâli anlatır; her satırın sonucu son sütunda. Sonradan bulunanlar ve yeni motor işi isteyenler (PR D) bölümün sonunda.

`data/items-katalog.json`: 471 eşya, 1127 güç; **935**'i `calisir` ve bu grupta bakılan onlar (190 `kismi`, 2 `hikaye` atlandı). Her eşya gerçek motorda bir karaktere takıldı; taban değerleri (AC, can, kurtulma, büyü DC'si) takılı ve takısız karşılaştırıldı, düğmesi olan her güç kullanıldı, tetikli güçler tetiklendi. 84 sınıf silahı (12 aile, 7 evre), 8 mühür taşı üç yuvada, element taşları, bombalar, oklar, yağlar ve iksirler dahil.

**33** satır eksik bulundu, **18**'i çok fark edilir. **14 güç** hiç çalışmıyor.

### Ortak nedenler (biri düzelince birçok eşya düzelir)

Altısı da eşyalarda düzeldi (201). 4. nedenin alt sınıf paketlerindeki güçleri 4. grupta.

1. **Boss taşlarının savaş sanatı oyuna hiç yüklenmiyor.** Taş özel zırha ya da mühre takılınca yalnız hasar bağışıklığını veriyor; altı taşın düğmesi yok (`src/rules/sockets.ts` `socketItemNames` Seviye 3 taşı eşya listesine katmıyor).
2. **Eşyayla büyülenen (Charmed) düşman yine sana saldırıyor.** Etki yalnız rozeti koyuyor, kimin büyülediğini yazmıyor (`src/battle/paket/index.ts` `durumUygula`; saldırı yasağı `range.ts` `charmedAgainst` bunu arıyor).
3. **"Saldırına ekle" diyen güçler büyü saldırısında çalışmıyor.** Ek hasar ve isabet kancası yalnız silah saldırısında çağrılıyor (`src/battle/spells.ts`).
4. **"1 tur" süresi savaş turunun sonunda bitiyor.** Sıran düşmandan sonraysa etki düşman oynamadan kayboluyor. İki güçte motorda gösterildi: Sarsıcı Kritik'in Stunned'ı ve Kutsanmış Zırh'ın direnci hiç işe yaramadan bitti.
5. **"Gizliliğin bozulmaz" işlemiyor.** Güç işaretini koyuyor, saldırı komutu ona bakmıyor (`src/battle/stealth.ts` `revealEvent`).
6. **"Kaynağını geri kazan" sınıf kaynağında çalışmıyor.** Üst sınırı bilmediği için geri veremiyor, hakkı yine harcıyor (`paket/index.ts` `kaynakYenile`).

### Hiç çalışmayan güçler

| Eşya | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi | Sonuç (PR B) |
|---|---|---|---|---|---|---|
| Kor Çekirdeği, Ayaz Kalbi, Fırtına Mili, Güneş Parçası, Vesvese Kristali, Boşluk Kırığı (`ember-core`, `frost-heart`, `storm-spire`, `blinding-sun-shard`, `whisper-crystal`, `void-fracture`) | Boss Savaş Sanatı (6 güç) | Eylemle kullanılan alan gücü: düğme hiç gelmiyor (Hex'in Paladin Zırhı'nda da, Koruyucu Ejderha Mührü'nde de) | **Kısmen.** Güçlerin verisi hazır; taşı listeye katmak kod işi | çok | motorda | 201: taş Hex'in Paladin Zırhı'na ya da Koruyucu Ejderha Mührü'ne takılıyken düğme gelir; hakkı uzun dinlenmede dolar |
| Adanmışlık Tılsımı (`devouts-medallion`) | İlahi Akış | Channel Divinity geri gelmiyor, yük yine gidiyor | **Evet.** Veride `enCok` | çok | motorda | 201: harcanmış Channel Divinity geri gelir |
| Karanlık Kanat Muskası (`dreadwing-charm`) | Son Kaçış | Yarı canın altında da fırsat saldırısı yiyorsun | **Hayır.** Sürekli etkide bu alan okunmuyor | çok | motorda | 201: canın yarıda ya da altındayken hareketin fırsat saldırısı tetiklemez |
| Büyü Kıvılcımı Asası (`sparkweave-staff`) | Kıvılcım Akışı | Sonraki büyü saldırısına +1 ve 1d4 gelmiyor (ortak neden 3) | **Hayır** | çok | motorda | 201: sonraki büyü saldırısına +1 ve 1d4 gelir |
| Büyü Kıvılcımı Asası (`sparkweave-staff`) | Büyü Kesen | Düşman büyü yaparken Counterspell sorulmuyor: tepki listesine eşyadan gelen büyü girmiyor | **Hayır** | çok | motorda | 201: düşman büyü yaparken Counterspell sorulur; asanın yükünden gider |
| Aşk Tozu Şişesi (`enthralling-mist-vial`) | Nasıl kullanılır | Charmed olan düşman sana saldırabiliyor; şişenin başka etkisi yok (ortak neden 2) | **Hayır.** Tek satır kod | çok | motorda | 201: büyülenen düşman sana saldıramaz (ortak kural) |
| Büyülü Kin Hançeri (`spiteful-dagger`) | Zihin Çelme | Aynı: Charmed olan düşman yine vuruyor | **Hayır.** Tek satır kod | çok | motorda | 201: aynı ortak kural |
| Korsan Kaptanı Ceketi (`corsair-captains-coat`) | Kaptanın Emri | Aynı; ayrıca bir tur (ortak neden 4) | **Hayır.** Tek satır kod | çok | motorda | 201: aynı ortak kural; tam bir tur sürer |
| Sessiz İğne Üfleci (`silent-needle-blowgun`) | Silah | Her atış hata veriyor ("1+1" zarı okunamıyor), silah kullanılamıyor. SRD Weapon +1, +2, +3 bir Blowgun'a bağlanırsa da aynı | **Hayır.** Motor hatası | çok | motorda | 201: atılır ve hasar verir; SRD Weapon +N bağlı Blowgun da |

### Kısmen eksik güçler

| Eşya | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi | Sonuç (PR B) |
|---|---|---|---|---|---|---|
| 16 eşya: `dirge-blade`, `dawnseal-mace`, `shellbreaker-maul`, `four-seasons-flail`, `shockwave-maul`, `sunstar-morningstar`, `stormbolt-javelin`, `nightjudge-scimitar`, `bloodrite-dagger`, `horizonlight-greatsword`, `storm-perfume-bottle`, `flamevisage-greatshield`, `robe-of-the-blindspot`, `warding-healer-gloves`, `flashblind-capsule`, `shadowpierce-arrow` | "1 tur" süren etkiler (Blinded, Stunned, tepki yok, iyileşme yok, direnç, AC) | Sıran sondaysa etki kimseye denk gelmeden bitiyor (ortak neden 4) | **Evet.** Veride süre "hedefin sonraki turunun sonu" yazılabilir | çok | ikisi motorda, kalanı aynı veri | 201: kullananın bir sonraki turunun başına dek; sıra ne olursa olsun herkes bir tur oynar |
| Keskin Nişancı Yayı, Kan Susuzu, Karanlık Diş (`deadeye-longbow`, `blooddrinker`, `gloomfang`) | Silah | "19–20 kritik": 19 düz isabet | **Evet.** Veride tek alan (Düello Mührü'nde var, çalışıyor) | çok | motorda | 201: 19 da kritik |
| Ayaz Kesici (`frostbite-dagger`) | Buz Karşılığı | Düşman seni ıskalayınca çalışmıyor; tam tersine seni vurunca çalışıyor | **Evet.** Veride tetik adı | çok | motorda | 201: ıskalayana gelir, vurana gelmez |
| Gece Yargıcı Palası (`nightjudge-scimitar`) | Sessiz Kesim | Yük harcanıyor, 1d6 geliyor ama gizliliğin yine bozuluyor (ortak neden 5) | **Hayır** | çok | motorda | 201: gizliliğin bozulmaz |
| Köz, Yıldırım ve Ayaz Parfüm Şişesi (`ember-perfume-bottle`, `storm-perfume-bottle`, `frost-perfume-bottle`) | Silah | "5 ft yakın dezavantajı yok": var. Ayaz'da ayrıca Slow ustalığı yerine Vex çalışıyor | **Kısmen.** Ustalık veride; dezavantaj yalnız büyüde kaldırılabiliyor | çok | motorda | 201: bitişik düşman dezavantaj vermez; Ayaz'ın ustalığı Slow |
| Yankı Adımı Çizmeleri (`stormstep-boots`) | Sarsan Yankı | Büyüyle (Hold Person, Blindness), Sap, Slow ya da Topple ustalığıyla, iterek ya da yakalayarak verdiğin durum saymıyor; yalnız eşya ve alt sınıf güçlerinin durumları sayıyor. Kart Slow ve Sap'i örnek veriyor | **Hayır** | çok | motorda | 203: büyüyle, Topple, Sap ve Slow ile, iterek ya da yakalayarak verdiğin durum da sayılır |
| Berrak Zihin Kolyesi (`clearmind-pendant`) | İç Dinginlik | "2 Focus": 1 puan geliyor, o da Focus'un 2'nin altındaysa; 2 ve üstünde yük boşa gidiyor | **Evet.** Veride `maliyet` ve `enCok` | çok | motorda | 201: harcanmış Focus'tan 2 puan geri gelir |
| Gözcü Ejderha Miğferi (`vigilant-drake-helm`) | Av İşareti | İşaretli düşmanı düşürünce gelen 10 geçici can hiç gelmiyor: işaret düşmanla birlikte önce siliniyor. Avantaj var | **Hayır.** Sıra motorda | çok | motorda | 201: işaretli düşman düşünce 10 geçici can gelir |
| Kuzgun Kanadı Pelerini (`stormwing-cloak`) | Yel Süzülüşü | Düğme seni yerden kaldırmıyor; "Hava" düzeyini kendin seçmezsen buz ve çamur yine devirip yavaşlatıyor | **Hayır.** Metne "Hava'dan yüksel" yazılabilir | çok | motorda | 201: düğme seni 5 ft yükseltir |
| Kan Susuzu (`blooddrinker`) | Derin Yara | "Sonraki saldırı +2": ek aynı vuruşta harcanıyor, sonraki saldırıda yok. Kanama var | **Hayır** | az | motorda | 201: +2, onu veren vuruşta harcanmaz |
| Adanmışlık Plakası (`plate-of-devotion`) | Ebedi Adanmışlık | Yalnız Channel Divinity'n sıfırken geri veriyor; bir hakkın kalmışsa yük boşa gidiyor | **Evet.** Veride `enCok` | az | motorda | 201: hakkın kalmışken de harcanmış olanı geri verir |
| Kıvılcım Çizmeleri, Suda Yürüyen Sandalet, Gölge Yürüyüşü Pelerini (`sparkstride-boots`, `waterskipper-sandals`, `shadowstep-cloak`) | Koşu Kıvılcımı, Fırtına Suyu, Gölge Adımı | "İlk saldırına" gelen ek ve avantaj büyü saldırısında yok (ortak neden 3) | **Hayır** | az | motorda | 201: büyü saldırısında da |
| Kor Ağızlı Balta, Çökertme Balyozu, Alev Yüzlü Kalkan (`embermaw-greataxe`, `earthshatter-maul`, `flamevisage-greatshield`) | Kor Savurması, Yer Vuruşu, Kalkan Alevi | "Alandaki her yaratık": yalnız düşmanlar; dost zarar görmüyor | **Evet.** Veride `herkes` (metin mi veri mi doğru, karar) | az | motorda | 201: alandaki dostlar da kurtarma zarı atar |
| Koçbaşı Asası (`battering-ram-staff`) | Silah | "+2 hasar" ve isabet eki yok, düz Quarterstaff gibi vuruyor | **Evet.** Veride `bonus` | az | motorda | 201: +2 hasar (kart isabet eki yazmıyor, eklenmedi) |
| Aykesen Katana (`mooncut-katana`) | Kından Kesim | Konsantrasyon dezavantajı hasardan sonra ekleniyor; o hasarın kurtulmasına yetişmiyor | **Hayır.** Sıra motorda | az | motorda | 201: o hasarın konsantrasyon kurtarması ikinci d20 ile, düşük olan geçer |
| Kaltakkıran (`kaltakkirans-maw-chain-greatsword`) | Jiletli Geri Çekiş | Zincir kılıç formuna dönmüyor, sarmal (Restrained) çözülmüyor | **Hayır** | az | motorda | 201: kılıç formuna döner, sarmal çözülür |
| Yarık Çökerten Dev Kılıç (`riftbreaker-greatsword`) | Yerçekimi Yarığı | "10 ft havaya savrulup düşer": yalnız yere düşüyor, düşme hasarı yok | **Kısmen** | az | motorda | 201: kurtulamayan 10 ft düşer (SRD düşme hasarı) |
| Öz Çekirdeği Taşı (`aether-core-stone`) | Toplu Arındırma | Burning silinmiyor; Poisoned ve Blinded siliniyor | **Hayır** | az | motorda | 201: Burning de söner |
| Körleştiren Işık Yüzüğü (`dazzling-halo-ring`) | Körleştiren Hare | "Invisible olamaz": görünmez hedefe saldırın yine dezavantajlı | **Hayır.** Faerie Fire'da bu alan var, eşyada yok | az | motorda | 201: hareli hedef Invisible'dan yararlanamaz |
| Fırlatma Ustası Eldiveni, Kurnaz Fırlatış Yüzüğü (`slingmaster-gloves`, `flinging-ring`) | Güçlü Savurma, Keskin Savuruş | Nesne Fırlat'a +1d4 eklenmiyor; fırlatılan silahta var | **Hayır** | az | motorda | 201: Nesne Fırlat'a da +1d4 |
| Hızlı Büyü Eldiveni (`spellquick-gloves`) | Hızlı Cantrip | "Aynı tur eyleminle başka bir büyü": 1. seviye ve üstü büyü o tur yasak | **Evet.** Metin | az | motorda | Metin: aynı tur saldırı ya da başka cantrip; 1. seviye ve üstü büyü yok |
| Gök Sıçrayışı Çizmeleri (`skyvault-boots`) | Sarsılmaz Adım, Kor Sıçrayışı | Kartta ayrı ikişer yük (uzun ve kısa dinlenme); oyunda tek ortak yük | **Evet.** Veride ayrı kaynak | az | motorda | 201: iki gücün yükü ayrı |
| 27 eşya (kartında "Büyücü" 23, "Büyücü, Sorcerer, Warlock" 2, "Druid" 1, "Rahip/Paladin" 1) | Uyum koşulu | Koşul denetlenmiyor: Fighter Alev Yutan Başlık'a uyumlanıp ateş direncini alıyor | **Kısmen.** Sınıf kilidi yalnız 12 sınıf silahı ailesinde var | az | motorda | Yeni takılırken denetlenir, nedeni yazılır (SRD'nin 21 eşyasında da); takılı olan kalır. Sürümden bağımsız |
| 7 sınıf silahı ailesi: `arcane-staff`, `eye-medallion`, `war-fan`, `censer-mace`, `moon-sickle`, `pact-blade`, `chakram` (49 eşya) | Ustalık | Kartta yazan silah ustalığı tek sınıflı karakterde hiç işlemiyor: silaha uyumlanabilen sınıfın Weapon Mastery'si yok | **Evet.** Metin | az | motorda | Metin: ustalık yalnız Weapon Mastery'si olan karakterde işler |

Yalnız sayısı farklı: 31 güç (21'inde kartta yazmayan "turda bir" sınırı; 6'sında ışık yarıçapı: 3 ft'lik haritalarda 20 ft yerine 15 ft kadar; 2'sinde "2 tur" kanama üç kez vuruyor; 2'sinde "uzun dinlenmede 1d2 yük" yazıyor, hepsi doluyor).

**Menüde ayırt edilemeyen düğmeler.** Eşya güçlerinin savaş menüsündeki adı güç başlığıdır: 38 bomba, ok, yağ ve iksirin düğmesi, rozeti ve günlük satırı "Nasıl kullanılır" yazıyor. İki bomba taşıyan oyuncu hangisi olduğunu göremiyor.

### Ters yön: oyunda var, metinde yok

| Eşya | Güç | Oyunda olup kartta yazmayan | Fark | Sonuç (PR B) |
|---|---|---|---|---|
| 10 kalkan: `deflector-knight-shield`, `dreadwall-shield`, `sunward-shield`, `cinderback-shield`, `shadecloak-greatshield`, `briarvine-shield`, `piercing-knight-shield`, `one-eyed-mortar-shield`, `flamevisage-greatshield`, `barbed-monolith-shield` | Kalkan | Kart "+2 AC" diyor; düz kalkanın +2'sinin üstüne bir +2 daha geliyor, toplam +4. Kartında "toplam +3" yazan iki efsanevi kalkan bile bunlardan zayıf | çok | Kartta: "kalkanın kendi +2'sine ek olarak +2 AC sağlar (toplam +4)". Değer aynı: 2026-11-26 kararı |
| Gök Sıçrayışı Çizmeleri (`skyvault-boots`) | Sarsılmaz Adım | Yükü hiç düşmüyor: her turda bir, sınırsız +4 kurtulma. Motor hatası, tepkiyle yeniden atılan her zarda aynı (`src/battle/reduce.ts` `consumeSingles`) | çok | 201: yükü düşer |
| Kutsanmış Şifa Yüzüğü (`whispering-promise-ring`) | Şifa Kutsaması | "Bless ile üst üste birikmez" yazıyor, birikiyor: iki 1d4 birden | çok | 201: Bless ile birikmez |
| Lanet Yağı (`oil-of-hexing`) | Nasıl kullanılır | "Bane ile birikmez" yazıyor, birikiyor | az | 201: Bane ile birikmez |
| Dalga Zıpkını (`tidecaller-trident`) | Su Çağrısı | Tek altıgen yerine 7 altıgen su; ayağının altı da suya döndüğü için Şimşek Ucu'nun zinciri seni de çarpıyor | çok | 201: yalnız hedefin altıgeni ıslanır |
| Gölge Örtüsü Kalkanı (`shadecloak-greatshield`) | Karanlık Perdesi | "Kendi merkezli" yazıyor, başka altıgen seçilebiliyor; çok uzağı seçince hak gidiyor, karanlık gelmiyor | az | 201: hep kendi merkezinde |
| Süvari Hücum Kargısı (`lancers-charge-lance`) | Silahın ek etkisi | Binekteyken yalnız düşme değil, bütün DEX kurtulmaları avantajlı | az | 201: yalnız binekten düşme kurtarması avantajlı (motorda denendi) |
| Zırh Kıran Balyoz (`shellbreaker-maul`) | Kabuk Yaran | Direnci yalnız balyozla değil, hangi silahla vurursan vur yok sayıyor | az | **Bu satır yanlıştı:** güç hiçbir silah vuruşunda işlemiyordu. 201: direnci deler, yalnız balyozla |

### METIN-DUZELT PR B'de çıkan yeni bulgular

- **Çürük Kemik Oku** (`blightbone-arrow`): "2 tur iyileşemez" kullananın bir sonraki turunun sonunda bitiyordu. 201: iki tur sürer.
- **12 eşyanın yükü** her savaşta kendiliğinden doluyordu (`tidecaller-trident`, `skylight-longbow`, `ravenwing-leather`, `silverthread-locket`, `archmages-conduit-staff`, `corsair-captains-coat`, `shadowknight-half-plate`, `hellforge-plate`, `rootgrip-ring`, `lifespring-amulet`, `spellwell-amulet`, `devouts-medallion`). Artık kartındaki gibi yalnız dinlenmede doluyor (karakter kaydında, sürümden bağımsız).
- **"Yalnız sayısı farklı" 31 güçten 25'i:** 21 "turda bir" sınırı karta yazıldı, iki kanama tam "2 tur" sürüyor, "uzun dinlenmede 1d2 yük" yazan eşyalar 1d2 dolduruyor. Kalan altısı ışık yarıçapı (3 ft'lik haritada altıgene yuvarlanıyor).
- **38 tüketilen eşyanın** düğmesi, rozeti ve günlük satırı artık eşyanın adını yazıyor.

### METIN-DUZELT PR C: kartlardaki geliştirici notları

Kartta güç metninin yanında 444 eşyada geliştirici notu görünüyordu ("YAKINDA-SIFIR (kural sürümü 136) ile bağlandı" gibi). Artık görünmüyor; not veride duruyor. Oyunda karttan farklı işleyen **263** güce düz dille yazılmış kısa bir oyuncu notu geldi (189 kısmi gücün hepsi). Bunun için kısmi güçlerin etkisi olan her biri motorda yeniden denendi. Hiçbir kartta kural sürümü, görev adı, dosya adı ya da kod sözcüğü kalmadığını `src/dungeondex/kartIzi.test.ts` denetler (bütün kartlar, TR ve EN).

### METIN-DUZELT PR C'de çıkan yeni bulgular

Kısmi güçler denenirken görüldü; PR D'de (kural sürümü 205) düzeldi. Yuva geri veren eşyalar Eşyalar oturumunun işi.

| Eşya | Güç | Denetimdeki hâli | Sonuç (PR D) |
|---|---|---|---|
| Elementler Asası (`staff-of-the-confluence`) | Element Uyumu | Ek 1d6 hiç gelmiyor: güç asaya bağlı, büyü saldırısı silah vuruşu sayılmıyor | 205: seçilen elementteki büyü turda bir +1d6 alır (kurtarmalı büyü dahil) |
| Gök Yıldırımı Mızrağı (`skybolt-spear`) | Kadim Şimşek Atışı | Hedef geri itilmiyor ve Prone olmuyor; hasar var | 205: Large ve altı hedef 10 ft itilir ve Prone olur; menzil 100 ft |
| Keşişin Hızlı Sandaletleri (`windstep-sandals`), Zırhsız Denge Asası (`unbound-balance-staff`) | Bilge Adım, Özgür Savunma | "Zırhsızken" koşulu yalnız bazı alt sınıflarda işliyor; 3. seviyeden önce ve Sadelik, Yaşlı Bilge gibi alt sınıflarda güç hiç gelmiyor | 205: her karakterde işler; zırhla ya da kalkanla işlemez |
| Dikenli Parmak İzi Kalkanı (`barbed-monolith-shield`), Kutsama Tacı (`diadem-of-spellstrike`) | Dikenli İtiş, Büyüsel Ahenk | Çizmelerdeki sorunun aynısı: Shove, Topple, Sap, Slow ve Hold Person gibi yollarla verdiğin durum sayılmıyor | 205: kalkanda tutan Shove, taçta verdiğin her durum ve Vex sayılır |
| Yedek Yuva Kolyesi (`spellwell-amulet`), Başbüyücü Odası Asası (`archmages-conduit-staff`), Berrak Zihin Kolyesi (`clearmind-pendant`) | Büyü yuvasını geri veren güçler | Kartından **fazlası:** harcadığın yuvaya bakılmıyor, hep 6., 5. ve 2. seviye yuva geliyor. 5. seviye bir Wizard, hatta Fighter 6. seviye yuva kazanabiliyor | Açık (Eşyalar oturumu) |
| Üç boss eşyası (`abandoned-phylactery-pendulum`, `mountain-crushers-chained-monolith`, `robe-of-the-blindspot`) | Uzun dinlenmede dolan yükler | Kartından **fazlası:** her savaşa dolu başlıyor | Yük karakterde kalır, kartındaki dinlenmeyle dolar; boss kendi savaşına dolu başlar (sürümden bağımsız) |

**Eşya dışında iki bulgu:** Ray of Sickness hedefi hiç Poisoned yapmıyordu; 205'te isabette büyücünün bir sonraki turunun sonuna dek yapar (SRD 5.2.1 s. 158). Alan, smite ve isabet sonrası büyülerin bazı ikinci kurtarmalarında Magic Resistance'ın avantaj zarı atılmıyor: **açık**.

### METIN-DUZELT PR D: kalan eşya güçleri

Kartında "Oyunda …" notu olan 265 gücün hepsine yeniden bakıldı. Var olan kancalarla olabilenler yapıldı ve motorda denendi (204'te eski, 205'te kartındaki gibi; `src/battle/esya205.test.ts`): **56** gücün notu kalktı, **31**'inin notu kısaldı, ikisininki düzeltildi (Shove'un yine itebildiği yazmıyordu); kısmi güç sayısı 189'dan 124'e indi.

Yaparken eski bir kural hatası da çıktı: suda yürüten eşyalar (SRD Ring of Water Walking dahil) kıyıdan uzak derin suya giremiyordu; 205'te yürür.

**Yeni motor işi isteyen 95 gücün 8'i PR E'de düzeldi** (METIN-DUZELT PR E, kural sürümü 206): Shove, yakalayanın sürüklemesi ve Telekinesis artık eşyanın ve özelliğin itilme korumasına bakıyor. Kalan 87 güç ve o işten artan iki küçük parça aşağıda.

### Kalan güçler: tek tablo (METIN-DENETIM-3'ün yerine)

**METIN-DUZELT PR F (kural sürümü 209):** kullanıcı önerilerin hepsini onayladı. 28 küçük iş oyunda, 24 satır kartta düzeldi; son sütunda işaretli. Bu 52 gücün kartı artık İngilizce de yazılı ve "Oyunda …" notları kalktı (`src/battle/metinDuzelt209.test.ts`, `src/dungeondex/gucEn.test.ts`). Kalan 29 "oyunu düzelt" satırından 17'si PR H'de; 12'si (1, 2, 7–14, 39, 74) PR G'de. "Beklesin" satırlarına dokunulmadı.

**METIN-DUZELT PR H (kural sürümü 211):** "orta" kalan 17 satır oyunda düzeldi (eşyanın gerçek buz, ağ ve asit zemini; hedefe göre DC; oklar ve yağlar; Zayıf Nokta Aurası; Koruyucu Ejderha Mührü'nün iki direnci; nesneye ve duvar paneline ek hasar). Kartları iki dilde, "Oyunda …" notları kalktı (`src/battle/metinDuzelt211.test.ts`).

**METIN-DUZELT PR G (kural sürümü 212):** son 12 satır oyunda düzeldi (kalkanla saldırı, koşarken vurma, tepkide ikinci etki, isabeti kritiğe çevirme, başkasını ışınlama). Kartları iki dilde, "Oyunda …" notları kalktı (`src/battle/metinDuzelt212.test.ts`). Tabloda yalnız "beklesin" satırları kaldı.

**HEX-TAKIM (kural sürümü 214):** Hex takımının altı satırı (26, 27, 28, 75, 76, 77) oyunda düzeldi (`src/battle/hexTakim214.test.ts`). Kapsam dışı kalanlar kartta "Oyunda …" notunda: İhanet Çatlağı, Karanlık Final'in üçüncü yükü ve yüzey karşılığı olmayan türler.

En çok fark edilen üstte. **Fark:** oyuncu savaşta ne kadar fark eder (çok: 35, az: 54). **İş:** küçük tek yerde bir değişiklik, orta yeni bir motor parçası, büyük ayrı görev; parantezdeki ad aynı olan satırlar tek işle biter. **Öneri:** oyunu düzelt 57 satır (32 ayrı iş), kartı düzelt 24 satır (kart oyundaki hâlini söylesin, motora dokunulmaz), beklesin 8 satır. Kartların hepsinde oyundaki hâli zaten not olarak yazıyor; hiçbirine başlanmadı.

| # | Eşya: güç | Kartta | Oyunda | Fark | İş | Öneri |
|---|---|---|---|---|---|---|
| 1 | Delici Şövalye Kalkanı (`piercing-knight-shield`): Kalkan | +4 AC veren kalkan aynı zamanda silahtır: 1d8 + 2 delici | Yalnız AC verir, kalkanla vurulamaz | çok | orta (kalkanla saldırı) | **oyun düzeldi** (PR G, 212) |
| 2 | Pusula Eldiveni (`compass-gloves`): Konum Kaydır | Bir dostu ya da kurtaramayan düşmanı 20 ft ışınlarsın | Yalnız kendin 20 ft ışınlanırsın | çok | orta (başkasını ışınlama) | **oyun düzeldi** (PR G, 212) |
| 3 | Buz Çivili Avcı Çizmeleri (`frostspike-boots`): Temel etki | Buzda kayıp Prone olmazsın | Buzda yine kayıp düşebilirsin | çok | küçük (kayma: dört güç tek iş) | **oyun düzeldi** (PR F, 209) |
| 4 | Karanlık Adım Çizmeleri (`darkstep-boots`): Karanlık Denge | Buz, yağ, gres ve ağdan Prone ya da Restrained olmazsın | Yalnız kurtarmada avantaj; yağ ve gres seni kaydırabilir | çok | küçük (kayma) | **oyun düzeldi** (PR F, 209) |
| 5 | Kırağı Mühür Taşı (`frost-sigil-stone`): Tılsım yuvası | Buzda kayıp Prone olmazsın | Buzda yine kayıp düşebilirsin | çok | küçük (kayma) | **oyun düzeldi** (PR F, 209) |
| 6 | Ayaz Kalbi (Soğuk) (`frost-heart`): Temel etki | Buz ve kar seni yavaşlatmaz, kaydırmaz | Buzda kayıp düşebilirsin; savaşta oluşan buz yavaşlatır | çok | küçük (kayma) | **oyun düzeldi** (PR F, 209) |
| 7 | Kor Sürükleyen Balyoz (`cinderdrag-maul`): Kızgın Hücum | 20 ft koşar, arkanda alev bırakır, ilk düşmanı önüne katıp sürüklersin | Yerinden kımıldamazsın: 20 ft çizgideki düşmanlar zar atar, hasar alır | çok | orta (koşarken vurma: beş güç tek iş) | **oyun düzeldi** (PR G, 212) |
| 8 | Girdap Katanası (`whirlwind-katana`): Çelik Dansı | 20 ft sıçrar, yolun yanındaki en çok 4 düşmana 4 saldırı yaparsın | 20 ft ışınlanır, yalnız vardığın yerdeki düşmanlara birer kez vurursun | çok | orta (koşarken vurma) | **oyun düzeldi** (PR G, 212) |
| 9 | Dikenli Çelik Zırhı (`bramble-iron-plate`): Dikenli Temas | Dash ile yanından geçtiğin her düşman 1d6 alır | Yalnız Dash yaptığın an bitişiğinde olanlar alır | çok | orta (koşarken vurma) | **oyun düzeldi** (PR G, 212) |
| 10 | Büyü Yansıtan Büyük Kalkan (`spellmirror-greatshield`): Ayna Yansıtması | Büyünün hasarını yarıya indirir, büyü saldırısına +4 AC alır, büyücüye 3d8 ışın gönderirsin | Işın ve +4 AC yok; tepki büyü olmayan hasarı da yarıya indirir | çok | orta (tepkide ikinci etki: dört güç tek iş) | **oyun düzeldi** (PR G, 212) |
| 11 | Buhar Perdesi Pelerini (`steamshell-cloak`): Buhar Kaçışı | İsabette +2 AC ve 2 tur süren buhar perdesi | Yalnız +2 AC, buhar çıkmaz | çok | orta (tepkide ikinci etki) | **oyun düzeldi** (PR G, 212) |
| 12 | Örgü Kıvrımı Pelerini (`weavefold-cloak`): Element Emme | Hasarı yarıya indirir, ilk isabetine o elementten +1d6 eklersin | Yalnız hasar yarıya iner | çok | orta (tepkide ikinci etki) | **oyun düzeldi** (PR G, 212) |
| 13 | Kırılgan Hüküm (`shattervow-greatsword`): Son Hüküm | İsabeti kritiğe çevirir, +6d8 kuvvet dirençleri yok sayar, kılıç kırılır | Kritik olmaz: 6d8 ve bir kez daha 2d6; dirençler işler, kılıç kalır | çok | orta (isabeti kritiğe çevirme: iki güç tek iş) | **oyun düzeldi** (PR G, 212) |
| 14 | Yüksek Emir Yüzüğü (`high-command-ring`): İnfaz Mührü | Düşman düşürünce 3 tur içinde bir isabeti kritiğe çevirirsin | Kritik sayılmaz, yalnız hasar zarları bir daha eklenir; hak savaş sonuna dek bekler | çok | orta (isabeti kritiğe çevirme) | **oyun düzeldi** (PR G, 212) |
| 15 | Büyü Kıran Ok (`spellsever-arrow`): Ok | İsabette hedefteki 1–3. seviye bir büyüyü kaldırır | Büyü kalkmaz, yalnız +1d6 kuvvet | çok | orta | **oyun düzeldi** (PR H, 211) |
| 16 | Ayaz Kaplama Yağı (`hoarfrost-coating`): Yağ | +1d4 soğuk; kurtaramayan hedef 10 ft yavaşlar, su altıgeni donar | Yalnız +1d4 soğuk | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 17 | Yanıcı Reçine Yağı (`oil-of-combustion`): Yağ | Vurduğun hedef işaretlenir, ateş hasarı alınca çevresinde patlar | İşaret yok: yalnız zaten yanan hedefe vurunca patlar | çok | orta | **oyun düzeldi** (PR H, 211) |
| 18 | Karanlık Kanat Muskası (`dreadwing-charm`): Temel etki | Darkvision'ın 30 ft uzar | Zaten Darkvision'ın varsa hiçbir şey olmaz | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 19 | Ozanın İyilik Ceketi (`minstrels-favor-jerkin`): Paylaşılan Moral | Bardic Inspiration verince ya da dost iyileştirince 5 geçici can | Bardic Inspiration vermek saymaz | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 20 | Işınlanma Oku (`transposition-arrow`): Ok | Bir saldırının yerine atılır; boş altıgene ya da vurduğun düşmanın yanına ışınlanırsın | Bütün eylemini harcar, düşmana atılamaz | çok | orta | **oyun düzeldi** (PR H, 211) |
| 21 | Kızıl Suikastçı Derisi (`crimson-stalker-leather`): Zayıf Nokta Aurası | Bitişiğindeki düşmana senin ve dostlarının delici vuruşları +1d6, delici direnci yok | Yalnız senin yakın dövüş vuruşların +1d6 | çok | orta | **oyun düzeldi** (PR H, 211) |
| 22 | Zümrüt Çay Demlemesi (`emerald-tea-brew`): Çay | Eylem harcamadan içilir; 2 tur fazladan bonus eylem ve +10 ft | İçmek bonus eylem harcar: ilk turun kazancı gider | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 23 | Koruyucu Ejderha Mührü (`guardian-dragon-sigil`): Temel etki | Uzun dinlenmede seçtiğin iki hasar türüne direnç | Bu iki direnç yok | çok | orta (dinlenmede seçim ekranı) | **oyun düzeldi** (PR H, 211) |
| 24 | Gök Işığı Uzun Yayı (`skylight-longbow`): Işık İşareti | İşaretli hedefe sonraki saldırı (kiminki olursa) avantajlı | Yalnız senin sonraki saldırın avantajlı | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 25 | Şampiyonun Kaya Koşumu (`champions-crag-harness`): "Sağlam Oyuncak!" Meydan Okuması | İşaretli hedefin her darbesi sana 10 geçici can, 30'a dek birikir | Yalnız yakın dövüş darbesinde, en çok 10 | çok | küçük | **oyun düzeldi** (PR F, 209) |
| 26 | Kaltakkıran (`kaltakkirans-maw-chain-greatsword`): Çift Form Geçişi | Kılıç (5 ft, Graze) ile zincir (15 ft, Topple ya da çekme) arasında geçersin | Yalnız erişim ve ek zar değişir; ustalık aynı, zincir çekmez, ek hasar hep kesici | çok | büyük (Hex takımı: beş güç tek iş) | düzeldi (214) |
| 27 | Kaltakkıran (`kaltakkirans-maw-chain-greatsword`): Boğucu Kıskaç ve Zaaf Akımı | Saldırı zarıyla sarar; sarılan her tur seçtiğin türden 2d6 alır ve o türe zayıf olur, altındaki zemin değişir | Saldırı zarı yok, hep nekrotik; zayıflık ve zemin değişimi yok | çok | büyük (Hex takımı) | düzeldi (214) |
| 28 | Hex'in Paladin Zırhı (`kaltakkirans-paladin-armor`): Gövde Onarımı ve Uyum Bedeli | 5 taşta 2, 10 taşta 3 uyum yuvası tutar | Kaç taş olursa olsun 1 yuva tutar; İhanet Çatlağı yok | çok | büyük (Hex takımı) | düzeldi (214) |
| 29 | Melek Uykusu İksiri (`angelic-reprieve-potion`): İksir | 2 tur uyuyup Kısa Dinlenme ve bütün 1–2. seviye yuvaları kazanırsın | Uykuda her tur başı bir 2. seviye yuva ve seviyen kadar can | çok | orta | beklesin (yuva geri veren eşyalar Eşyalar oturumunda) |
| 30 | Erime Damlası (Asit) (`dissolution-drop`): Boss Savaş Sanatı — Sülfür Tufanı | Alan 3 tur asit zemini olur; kurtaranın da AC'si 1 düşer | Asit zemini kalmaz, kurtaranın AC'si düşmez | çok | orta (eşyanın zemini: dokuz güç tek iş) | **oyun düzeldi** (PR H, 211) |
| 31 | Soluk Kan Maskesi (`pale-blood-mask`): Kan Coşkusu | 20 ft içinde biri kanayınca +2 saldırı ve +1d4 hasar | Kanamaya bakmaz: kesici hasar verince yalnız sonraki isabetin alır | çok | orta | **kart düzeldi** (PR F) |
| 32 | Savaş Büyücüsü Cübbe Zırhı (`spellblade-coat`): Silah Sanatı Odağı | Silahın yüklü gücüyle hasar verince +1d6 ve o gücün DC'si +1 | Büyüyle hasar verince sonraki silah isabetine +1d6; DC artmaz | çok | orta | **kart düzeldi** (PR F) |
| 33 | Kara Malek'in Terk Edilmiş Filakteri Sarkacı (`abandoned-phylactery-pendulum`): Kadim İrade Kıran | Korkmayan yaratıkları da korkutabilirsin | Bağışıklık delinmez; vurduğun Undead ve Construct bir tur kurtarmada dezavantajlı | çok | orta | **kart düzeldi** (PR F) |
| 34 | Kör Nokta Cübbesi (`robe-of-the-blindspot`): Set Sinerjisi | Suret korkutunca sarkaç yük kazanır; sana atılan Counterspell ve Dispel Magic dezavantajlı | Yanında dost varken büyü kurtarmaların avantajlı | çok | orta | **kart düzeldi** (PR F) |
| 35 | Sessiz Bıçak Zırhı (`silentblade-scale`): Suskun Adım | Tremorsense seni bulamaz, gizliyken uyuyanı uyandırmazsın | Iskalayan saldırın gizliliğini bozmaz | çok | orta | **kart düzeldi** (PR F) |
| 36 | Mantar Taç Başlığı (`fungal-crown`): Spor Beslenmesi | Yakınında kim zehirlenirse 6 geçici can ve +1d6 | Yalnız senin zehirlediğin sayılır | az | orta | **kart düzeldi** (PR F) |
| 37 | Spor Bekçisi Derisi (`sporewarden-leather`): Spor Kesesi | Canlandıran Spor 2 tur süren bir buluttur | Bulut yok: çevrendeki dostlar o tur güçlenir | az | orta | **kart düzeldi** (PR F) |
| 38 | Hızlandıran Spor Kesesi (`haste-spore-pod`): Kese | 30 ft'e atılır, 2 tur süren bulutu Haste verir | Atılmaz: çevrendeki dostlara ve sana 1 tur Haste | az | orta | **kart düzeldi** (PR F) |
| 39 | Şampiyonun Kaya Koşumu (`champions-crag-harness`): Kaya Yankısı | Hasar azaltan her tepkide +1d12 ve yarısı saldırana | Uncanny Dodge ve Deflect Attacks saymaz | az | orta (tepkide ikinci etki) | **oyun düzeldi** (PR G, 212) |
| 40 | İvme Palası (`stride-scimitar`): Atik Adım | İsabetten sonra 5 ft fırsat saldırısı yemeden kayarsın | O turun kalanında hiç fırsat saldırısı yemezsin | az | orta (koşarken vurma) | **kart düzeldi** (PR F) |
| 41 | Kızıl İğne Mızrağı (`crimson-needle-rapier`): İğne Hücumu | 10 ft düz kayıp saplarsın | 10 ft ışınlanıp saplarsın | az | orta (koşarken vurma) | **kart düzeldi** (PR F) |
| 42 | Burgu İnfaz Kılıcı (`corkscrew-executioner-sword`): Dönen İnfaz | Üç vuruş da tutarsa hedef 10 ft itilir | İtilmez | az | küçük | **oyun düzeldi** (PR F, 209) |
| 43 | Cehennem Ocağı Plakası (`hellforge-plate`): Zırh ek etkisi | Ateşe direnç, 2 az hasar ve Burning'e bağışıklık | Burning'e bağışıklık yok | az | küçük (Burning: üç güç tek iş) | **oyun düzeldi** (PR F, 209) |
| 44 | Taş Deri İksiri (`stoneskin-draught`): İksir | Burning, Poisoned ve Stunned'a bağışıklık; geçici can 3 tur | Burning'e bağışıklık yok; geçici can kalır | az | küçük (Burning) | **oyun düzeldi** (PR F, 209) |
| 45 | Kor Çekirdeği (Ateş) (`ember-core`): Temel etki | Ateşe ve Burning'e bağışıklık | Burning olursun ama ateş hasarı 0 | az | küçük (Burning) | **oyun düzeldi** (PR F, 209) |
| 46 | Odak Kıvılcımı Miğferi (`focus-surge-helm`): Vuruştan Odak | +2 yalnız ilk büyüne | Sonraki turunun sonuna dek bütün büyülerine (karttan fazla) | az | küçük (ilk büyü: üç güç tek iş) | **oyun düzeldi** (PR F, 209) |
| 47 | Alev Yutan Başlık (`embercrown-hood`): Kor Odaklanması | +2 DC yalnız ilk büyüne | Sonraki turunun sonuna dek bütün büyülerine (karttan fazla) | az | küçük (ilk büyü) | **oyun düzeldi** (PR F, 209) |
| 48 | Gök Gürültüsü Şapkası (`stormsong-hat`): Fırtına Yükselişi | +1 DC ve +1d4 yalnız ilk büyüne | Sonraki turunun sonuna dek bütün büyülerine (karttan fazla) | az | küçük (ilk büyü) | **oyun düzeldi** (PR F, 209) |
| 49 | Kara Alev Yemin Kılıcı (`blackflame-oathblade`): Kara Alev Yargısı | Hedefin en yüksek canı nekrotik hasar kadar düşer | Düşmez | az | küçük (en yüksek can: üç güç tek iş) | **oyun düzeldi** (PR F, 209) |
| 50 | Mezar Küresi (Nekrotik) (`sepulcher-orb`): Boss Savaş Sanatı — Kara Alev Kesiği | Hedefin en yüksek canı hasarın yarısı kadar düşer | Düşmez | az | küçük (en yüksek can) | **oyun düzeldi** (PR F, 209) |
| 51 | Mezar Küresi (Nekrotik) (`sepulcher-orb`): Temel etki | En yüksek canını düşüren ve iyileşmeni kesen etkiler işlemez | Yalnız nekrotik bağışıklığı var | az | küçük (en yüksek can) | **oyun düzeldi** (PR F, 209) |
| 52 | Ayaz Halka Yüzüğü (`snowburst-ring`): Kırağı Halkası | Buz zemini | Buz yavaşlatır ve kaydırır ama ateşle erimez | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 53 | Ağkesen Uzun Kılıç (`webrender-longsword`): İpek Bağ | Ağ zemini | Ağ yakılamaz | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 54 | Ağ Kesesi Bombası (`websac-bomb`): Bomba | Ağdan eylemle (Athletics) kurtulunur | Eylemle kurtulunmaz; her tur başında yeniden DEX atılır | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 55 | Kızıl Çekiç (`scarlet-anvil-maul`): Çürük Darbesi | Alan 2 tur asit zemini olur | Asit zemini sayılmaz ama giren ve orada başlayan 1d4 alır | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 56 | Çift Kıvılcım Baltası (`twinspark-greataxe`): Sıçrayan Kıvılcım | Sudaki hedefte yıldırım suya yayılır | Yayılmaz | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 57 | Ebedi Fırtına Pul Zırhı (`stormplate-scale`): Şok Yansıması | Sudaysa yıldırım suya yayılır | Yayılmaz | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 58 | Gök Gürültüsü Tokmağı (`thunderclap-mace`): Çan Patlaması | Suya değerse suyu genişletir | Genişletmez | az | orta (eşyanın zemini) | **kart düzeldi** (PR F) |
| 59 | Element Kurbanı Kolyesi (`torment-conduit-amulet`): Yüzey Aktarımı | Asit zemininde de +1d4 | Asit zemini yok; ek zar ilk hedefe gelir | az | orta (eşyanın zemini) | **oyun düzeldi** (PR H, 211) |
| 60 | Bulutsu Kanat Palası (`nebula-wing-scimitar`): Bulutsu Mayınları | Seçtiğin 3 altıgene mayın | 5 ft yarıçaplı bir alan mayınlanır | az | orta (altıgen seçme: üç güç tek iş) | **kart düzeldi** (PR F) |
| 61 | Yıldız Tozu Gürzü (`stardust-flail`): Yıldız Halkası | Seçtiğin en çok 5 altıgen | 10 ft çevrenin tamamı; bırakıldığı anda da patlar | az | orta (altıgen seçme) | **kart düzeldi** (PR F) |
| 62 | Su Balonu Oku (`watersplash-arrow`): Ok | Boş altıgene de atılır | Yalnız hedefe atılır; ıskada da harcanır | az | orta (altıgen seçme) | **kart düzeldi** (PR F) |
| 63 | Kara Malek'in Terk Edilmiş Filakteri Sarkacı (`abandoned-phylactery-pendulum`): Büyü odağı | Korkan, büyülenen ya da baygın hedefe DC +3 | Hep +2 | az | orta (hedefe göre DC: üç güç tek iş) | **oyun düzeldi** (PR H, 211) |
| 64 | Kar Cadısı Şapkası (`snow-witch-hat`): Kış İradesi | Soğuk büyülerinin DC'si +1 | Yalnız +1d4 soğuk | az | orta (hedefe göre DC) | **oyun düzeldi** (PR H, 211) |
| 65 | Büyü Kıran Balta (`spellbreaker-battleaxe`): Odak Yıkan | Konsantrasyon kurtarmasının DC'si +2 | Yalnız saldırı avantajı | az | küçük | **oyun düzeldi** (PR F, 209) |
| 66 | Büyü Bozan Zehir (`magebane-venom`): Zehir | Büyü saldırısı ve büyü DC'si −2 | DC düşmez; −2 bütün saldırılarına işler | az | orta (hedefe göre DC) | **oyun düzeldi** (PR H, 211) |
| 67 | Hex'in Paladin Zırhı (`kaltakkirans-paladin-armor`): Hükümdar Vuruşu | 10 taşta seçilen türün direncini yok sayar | Direnç işler | az | küçük (direnç delme: iki güç tek iş) | **oyun düzeldi** (PR F, 209) |
| 68 | Ağu Özü (Zehir) (`venom-essence`): Boss Savaş Sanatı — Veba Bulutu | Zehir direncini yok sayar | Direnç işler | az | küçük (direnç delme) | **oyun düzeldi** (PR F, 209) |
| 69 | Şerit Kamçı Kılıcı (`ribbon-whip-blade`): Jilet Uzaması | Vuruş delici olur | Silahın kendi türü değişmez | az | küçük (vuruşun türü: iki güç tek iş) | **kart düzeldi** (PR F) |
| 70 | Deviren Küt Ok (`knockdown-blunt-arrow`): Ok | Hasar ezici olur | Tür değişmez; ıskada da harcanır | az | küçük (vuruşun türü) | **kart düzeldi** (PR F) |
| 71 | Çoklu Hedef Oku (`splitflight-arrow`): Ok | Seken oklar silah hasarının yarısını verir | Seken oklar 1d4 verir | az | küçük | **kart düzeldi** (PR F) |
| 72 | Kök Şövalye Zırhı (`primordial-knight-plate`): Kadim Şekil Gücü | Kendi alanların +1d6 verir ve 5 ft büyür | +1d6 hep kuvvet türünde, alan büyümez | az | orta | **kart düzeldi** (PR F) |
| 73 | Kızıl İblis Zırhı (`crimson-fiend-plate`): Kızıl Bedel | Alan büyülerinde hedef başına +2 | Alan büyülerine eklenmez | az | küçük | **oyun düzeldi** (PR F, 209) |
| 74 | Delici Şövalye Kalkanı (`piercing-knight-shield`): Siperli Saplama | Kalkanla vurunca ilk darbe 4 azalır | Elindeki silahla da olur, her darbe 4 azalır (karttan fazla) | az | küçük (kalkanla saldırıyla birlikte) | **oyun düzeldi** (PR G, 212) |
| 75 | Kaltakkıran (`kaltakkirans-maw-chain-greatsword`): Taş Yankısı | Seçtiğin tür taşınla eşleşirse 2d6 → 3d6 | Eşleşme aranmaz: Restrained hedefe +1d6 nekrotik | az | büyük (Hex takımı) | düzeldi (214) |
| 76 | Kaltakkıran (`kaltakkirans-maw-chain-greatsword`): Zırha Kilitli Bağ | Yalnız Hex'in zırhıyla kullanılır; +3 saldırı ve hasar | Zırh şartı yok; +3 yalnız saldırıya | az | büyük (Hex takımı) | düzeldi (214) |
| 77 | Hex'in Paladin Zırhı (`kaltakkirans-paladin-armor`): Kalıcı Kaynaşma | Bütün taşların güçleri birlikte işler | Taşların eksikleri burada da eksik (taş satırları düzelince kapanır) | az | taşlarla birlikte | düzeldi (214) |
| 78 | Fırtına Mili (Yıldırım) (`storm-spire`): Temel etki | Tepkini kesen yıldırım etkileri işlemez | Yalnız yıldırım bağışıklığı | az | küçük | **kart düzeldi** (PR F) |
| 79 | Erime Damlası (Asit) (`dissolution-drop`): Temel etki | AC düşüren aşındırma işlemez | Yalnız asit bağışıklığı | az | küçük | **oyun düzeldi** (PR F, 209) |
| 80 | Çınlama Mührü (Gürültü) (`resonance-seal`): Temel etki | Ses dalgası seni itemez | İtebilir | az | küçük | **oyun düzeldi** (PR F, 209) |
| 81 | Ağu Özü (Zehir) (`venom-essence`): Temel etki | Zehir bulutu görüşünü kapatmaz | Kapatır | az | orta | **kart düzeldi** (PR F) |
| 82 | Çınlama Mührü (Gürültü) (`resonance-seal`): Boss Savaş Sanatı — Kanyon Yırtığı | Duvar ve nesnelere iki kat hasar | Hasarı iki kat değil | az | orta (nesneye hasar: iki güç tek iş) | **kart düzeldi** (PR F) |
| 83 | Çukur Delen Savaş Kazması (`delvers-war-pick`): Kaya Yaran | Nesneye, duvara ve Construct'a +1d8 | Yalnız Construct'a | az | orta (nesneye hasar) | **oyun düzeldi** (PR H, 211) |
| 84 | Çukur Delen Savaş Kazması (`delvers-war-pick`): Zırh Çatlağı | Ağır zırhlı ya da AC 17+ hedefte | Yalnız AC 17+ | az | küçük | **kart düzeldi** (PR F) |
| 85 | Elementler Asası (`staff-of-the-confluence`): Büyü Pili | Yuva harcamadan 1–5. seviye bir büyü | Bonus eylemle 5. seviye bir yuva | az | orta | **kart düzeldi** (PR F) |
| 86 | Uyku Özü Zehri (`drowsleep-venom`): Zehir | Help eylemi uyandırır | Yalnız hasar uyandırır | az | küçük | **kart düzeldi** (PR F) |
| 87 | Kör Nokta Cübbesi (`robe-of-the-blindspot`): Gölge Kayması | Varış altıgenini sen seçersin | Kendiliğinden, düşmandan en uzak yer | az | orta | beklesin |
| 88 | Yeşil Bakır Hisar Plakası (`verdigris-bastion-plate`): Kaya Kütlesi | Uzun atlama yapamazsın | Yapabilirsin (karttan fazla) | az | küçük | **oyun düzeldi** (PR F, 209) |
| 89 | Boşluk Kırığı (Kuvvet) (`void-fracture`): Temel etki | İsteğin dışında ışınlanamazsın | Işınlanabilirsin | az | küçük | **oyun düzeldi** (PR F, 209) |

**Notu kalan öbür güçler eksik değil:** 43 güç karttan biraz fazlasını ya da farklısını yapıyor (ör. "bonus +5'te durmaz"), 61 not kullanım bilgisi (zırhın hangi temel zırhla giyildiği, kalkanın Shield taşırken işlemesi, okun önce düğmesinden takılması, mühür taşının yuvası), 11 güç başka görevlerin işi (yuva geri veren dört eşya; silah ve zırh bağı, KUSANMA).

## 3. Bizim yaratıklar

**Durum: 27 satırın 26'sı kapandı** (Görev METIN-DUZELT, 2026-12-25; PR B kural sürümü 201, PR C 203), ters yöndeki bilgiler kartlara yazıldı (TR ve EN). Kalan biri Serüven'in işi (bölümün sonunda). Aşağıdaki metin denetim günündeki hâli anlatır; her satırın sonucu son sütunda.

SRD'de olmayan **204** kayıt: 46 füzyon, 36 Cuggul, 35 yeni yaratık, 30 Mühür Ruhu, 29 kadim yaratık ve taş ejderha, Malek'in 2 çağrısı, 26 kâğıt düşman (Hex, Tarvok, Mora, yedi Malek ve Mahşer kadrosu). Her yaratık gerçek motorda bir hedefin yanına kondu; her saldırı (tutan ve tutmayan kurtarmayla), koşarak vuruş, çok saldırı, yetenek ve efsanevi eylem tek tek yapıldı, durumların ne zaman bittiği izlendi, yarı can fazları tetiklendi. Kart başlığındaki AC, can, hız, direnç ve bağışıklıklar 175 yaratığın hepsinde oyunla aynı.

**27** satır eksik bulundu, **9**'u çok fark edilir. Beş satırdaki güç hiç çalışmıyor. **Füzyonların ve Cugguların hepsi temiz.** Taş ejderhaların nefesleri, imza eylemleri (Yüksel, Toprağa Gömül, Kuvvet Kalkanı), Yutma, Frozen Dread ve yoldaşken verdikleri beş güç de metindeki gibi.

Kâğıt düşmanların sınıf güçleri 4. grupta, eşyaları 2. grupta sayılıyor; burada yalnız boss profilleri (efsanevi eylem, faz, çağırma) var. Mahşer kadrosunun 16 düşmanının imza silahında ad dışında metin yok, karşılaştırılacak bir şey çıkmadı.

### Hiç çalışmayan güçler

| Yaratık | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi | Sonuç (PR B) |
|---|---|---|---|---|---|---|
| Spelltoad (`efsunbaga`) | Spell Eater | "Karşı taraf büyü yapınca geçici can kazanır ve saldırıları avantajlı olur": ikisi de olmuyor. Bless, Fire Bolt ve Fireball yanında yapıldı | **Hayır.** Büyü kancası yalnız karşı tarafta Counterspell ya da büyüye tepki veren paket gücü varken çalışıyor (`src/battle/spells.ts` `executeCastWith2`, `watched`); düzeltme küçük | çok | motorda | 201: ikisi de gelir; avantaj bir sonraki turunun sonuna dek |
| Horned Huntsman (`horned-huntsman`) | Quarry Mark | "İşaretliye isabetlerinde +1d8": işaret konuyor, zar hiçbir vuruşa eklenmiyor; bonus eylemi boşa gidiyor | **Hayır.** Canavar saldırısı Hunter's Mark zarını okumuyor (`src/battle/monsters.ts`) | çok | motorda | 201: işaretliye her isabette +1d8 |
| Kongark (`kongark`) | Çekim (Gravity Pull) | "30 ft içindeki hedefi 15 ft çeker": hiçbir hedefte kullanılamıyor. Motorun çekme eylemi hedefin Restrained olmasını arıyor, Kongark kimseyi Restrained yapamıyor | **Hayır.** Koşulsuz çekme seçeneği yok (`src/battle/monsterAbilities.ts`); düzeltme küçük | çok | motorda | 201: hedefi 15 ft çeker |
| Ocean-Nightmare (`ocean-nightmare`), Ocean-Nightmare (Open Sea) (`ocean-nightmare-open-sea`), Titan of Nightmare (`titan-of-nightmare`) | Alpha Resonance | "Alfa ejderhanın gök gürültüsü hasarı bu yaratığın direncini yok sayar": Alphazar'ın nefesi başka herkesinki gibi yarıya iniyor | **Hayır.** Yalnız bir hedefe karşı direnç delme yok | az | motorda | 201: Alfa hattının gök gürültüsünde direnci işlemez |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Seal That Strips Darkness (1/Long Rest) | Böyle bir eylem yok, düğmesi de yok (lanet silme, Hex zırhını parçalama, Koruyucu Ejderha Mührü) | **Hayır.** | az | motorda | Metin: savaş dışı, Game Master uygular |

### Kısmen eksik güçler

| Yaratık | Güç | Metinde var, oyunda yok | Tamamlanır mı? | Fark | Denendi mi | Sonuç (PR B) |
|---|---|---|---|---|---|---|
| Captive Dragon (`tutsak-dragon`), Titan of Nightmare (`titan-of-nightmare`), Dragon of Hexonia (`dragon-of-hexonia-a`) | Multiattack | "Crushing Presence (Maddening Gaze, Sovereign Presence) kullanır; ardından saldırır": oyunda bu güç ayrı bir eylem. Yaratık ya bakışını kullanıyor ya saldırıyor, ikisi aynı turda olmuyor | **Evet.** `data/multiattack.json`'a satır (`extra`; mummy'nin Dreadful Glare'i böyle) | çok | motorda | 201: önce bakış, ardından bütün saldırılar |
| Ocean-Nightmare (iki hâli), Titan of Nightmare | Multiattack | "Dokunaçlardan birinin (Titan'da ikisinin) yerine Fling, Storm Lightning, Abyssal Swallow ya da Void-Lightning Strike": çok saldırıda yalnız dokunaç var, ötekiler tek başına bütün eylemi harcıyor | **Evet.** Aynı dosyada `replace` | az | motorda | 201: birinin (Titan'da ikisinin) yerine; her seçenek çok saldırıda en çok bir kez |
| Lake Horse (`lake-horse`) | Lure, Drag Under | "Biniciyi taşıyarak suya koşar, derin sudaysa onunla dalar": binici ilk taşımada düşüyor, at onunla hiç dalmıyor. Sonraki turlarda at onu kendi üstüne çekiyor, ikisi de çarpma hasarı alıyor | **Hayır.** Sürükleme motorda itme sayılıyor, itilen binici iniyor | çok | motorda | 201: binici sırtında kalır; at onunla suya girer ve dalar |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Spell-Reflecting Crystal Shell | "Kurtarma zarını geçtiği büyü atıcısına geri seker": yalnız beş büyüde oluyor (Levitate, Enlarge/Reduce, Resilient Sphere, Polymorph, True Polymorph). Hold Monster, Disintegrate, Blindness/Deafness ve kurtarmalı büyülerin geri kalanı sekmiyor | **Hayır.** Kanca büyü olayını arıyor, kurtarmalı büyüler onu yazmıyor (`src/battle/katalog109.ts` `reflectEvents`) | çok | motorda | 201: kurtarma isteyen tek hedefli büyüler seker; alan büyüsü sekmez |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Ten Seals Burst (efsanevi) | "12d10 ışıltı da, üzerindeki büyüler dağılır, dostlar 100 can iyileşir": yalnız 12d10 kuvvet var | **Kısmen.** İkinci hasar veriyle; dağıtma ve iyileştirme efsanevi eylemde yok | çok | motorda | 201: 12d10 ışıltı, büyüler dağılır, alandaki dost zarar görmez ve 100 can iyileşir |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Lightning Spear Rain (efsanevi) | "Ayrıca 8d10 kuvvet": yalnız yıldırım vuruyor, hasarın yarısı yok | **Evet.** `saveEk` | az | motorda | 201: 8d10 kuvvet de |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Tectonic Shift (efsanevi) | "Alanı 30 ft yükseltir ya da çökertir": yalnız Prone var, zemin değişmiyor | **Hayır.** | az | motorda | Metin: yalnız oyundaki hâli (bozulan konsantrasyon, Prone) |
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Judgment Breath, Ten Seals Breath | "Ya da gökten 60 ft yarıçaplı sütun": yalnız Işın ve Nefes seçilebiliyor | **Kısmen.** Kipler veride, sütun kipi yok | az | motorda | 203: Sütun kipi (menzil 300 ft, 60 ft yarıçap); yapay zekâ da kullanır |
| Sigmatiny, Sigmanair, Sigmanite, Sigmazar (`sigmlet`, `sigmyr`, `sigmadrake`, `sigmawyrm`) | Crystal Invisibility | "Yeri açığa çıkmadıkça rakipler onu hedef seçemez; saldırınca yeri açılır": kural 159'dan beri görünmezken de hedef seçilebiliyor, saldırı yalnız dezavantajlı (büyülerde görme şartı duruyor) | **Evet.** Metin eski kuralı anlatıyor | çok | motorda | Metin: görünmezken de hedef seçilebilir, saldırılar dezavantajlı |
| Sigmanite, Sigmazar (`sigmadrake`, `sigmawyrm`) | Rainbow Burst | "Alandaki dostlar 30 geçici can kazanır": dost geçici can almıyor, herkes gibi yalnız hasar alıyor. Sigma yoldaşın nefesi partiyi iyileştirmek yerine yaralıyor | **Kısmen.** Nefeste dosta can veren alan var (`dostIyilestir`), geçici can vereni yok | çok | motorda | 201: hasardan önce 30 geçici can; hasarın kalanı yine işler |
| Sigma hattının dört evresi | Rainbow Burst | "Yeri açığa çıkar": görünmez ya da gizlenmiş hedef öyle kalıyor | **Kısmen.** | az | motorda | 201: görünmez ya da gizlenmiş hedefin yeri açılır |
| Deltanite, Deltazar (`deltadrake`, `deltawyrm`) | Attribute 20 Lock | "Saldırılarına 1d8 psişik hasar ekler": saldırıda ek zar yok, 1d8 yalnız görünmezliği silinen hedefe bir kez vuruyor. "İllüzyonları açığa çıkarır": Mirror Image kalıyor | **Kısmen.** Ek zar veriyle | az | motorda | 201: her isabette +1d8 psişik; Mirror Image ve Blur dağılır |
| Gammanite, Gammazar (`gammadrake`, `gammawyrm`) | Attribute 20 Lock | "Taşıyıcı kuvvet hasarına bağışık olur": yok. Işınlanma engeli var | **Kısmen.** | az | denenmedi | 201: binicisi kuvvet hasarına bağışık |
| Captive Dragon (`tutsak-dragon`), Cosmic Phoenix (`kozmik-anka`) | Wing Storm, Ember Wing Flap (efsanevi) | "Ardından 50 ft uçar": yerinden oynamıyor | **Kısmen.** Eylemden sonra hareket veride var, ama tam hız kadar | az | motorda | 201: 50 ft uçar (erişiminde düşman yokken) |
| Cosmic Phoenix (`kozmik-anka`) | Halo That Burns Veil and Sleep, Star Mark | "İllüzyonları dağıtır, Kâbus Sisi'ni aleve çevirir": Mirror Image kalıyor, Kâbus Sisi oyunda yok. Star Mark'ın "mesafe dezavantajı veremez"i de yok | **Hayır.** | az | motorda | 201: Mirror Image ve Blur dağılır, Star Mark taşıyan uzaklığıyla dezavantaj veremez. Kâbus Sisi kartta savaş dışı |
| Titan of Nightmare (`titan-of-nightmare`) | Cosmic Fling | "Varış noktasının 10 ft yarıçapındakiler de kurtarma zarı atar": yalnız fırlatılan atıyor; çarptığı kişi küçük bir çarpma hasarı alıyor | **Kısmen.** | az | motorda | 201: iniş yerinin 10 ft çevresi de kurtarma zarı atar |
| Titan of Nightmare (`titan-of-nightmare`) | Void-Lightning Strike | "1 tur konsantrasyon sürdüremez": o anki konsantrasyon bozuluyor, kendi turunda hemen yenisini kurabiliyor | **Kısmen.** | az | motorda | 201: 1 tur konsantrasyonlu büyü kuramaz, Hazırla ile de tutamaz |
| Ocean-Nightmare (iki hâli) | Ship Sinks, Dreamer Stirs | "Canı bitince gemi batar, sonraki faz başlar", "0 HP'de ölmez": yaratık ölüyor, savaş bitiyor. Üç savaş arasında bağ yok | **Hayır.** Serüven işi | az | denenmedi | **Serüven'e kaldı** |
| Yeti (`yeti`) | Chilling Gaze | "Tur sonunda yeniden kurtarma zarı atar": zar atılmıyor, Paralyzed hep bir turda bitiyor | **Evet.** Veride en çok tur sayısı 1 | az | motorda | 201: her tur sonunda yeniden kurtarma zarı atar |
| Mothcoon (`mothcoon`), Sporoth (`mothraq`) | Spor Çekimi | "Hedefi çeker": yalnız Poisoned hedefi çekiyor, kart bunu söylemiyor | **Evet.** Metin | az | motorda | Metin: yalnız Poisoned hedefi çeker |
| Chained Colossus (`statue-golem`) | Magic Resistance | Efsanevi direnç hakkı varken büyüye karşı avantaj zarı hiç atılmıyor: ilk zar tutmayınca hemen Legendary Resistance harcanıyor. Hak bitince avantaj geliyor. İki güce birden sahip her yaratıkta aynı | **Hayır.** Zar sırası `src/battle/effectDice.ts` | az | motorda | 203: önce avantajlı zar, o da tutmazsa hak harcanır; ikisine birden sahip herkeste |
| Dağezen Tarvok (`tarvok`), Hex (`hex`) | Faz 2 yazısı | "Arena sütunları devrilir", "Kara Gölge Kanatları açılır": ne sütun devriliyor ne Hex uçuyor. Faz geçici can, ek zar ve bir efsanevi hak veriyor | **Kısmen.** | az | motorda | Metin: fazın gerçekten verdikleri |

### Ters yön: oyunda var, kartta yok

| Yaratık | Oyunda olup kartta yazmayan | Fark | Sonuç (PR B) |
|---|---|---|---|
| Mühür Ruhu Seviye 3 (10 boss) | Legendary Resistance günde 4 | çok | Kartta |
| Mühür Ruhu Seviye 3 (10 boss) | Yarı canda kart yalnız "zayıflık kalkar, nefes dolar, alan ×1,25" diyor. Oyunda ayrıca: Lightaur 15 ft körleten aura; Kongark iki turda bir 60 ft'ten çeker; Cerbones yakınındakilerin iyileşmesini yarıya indirir, vuruşuna 1d8 ekler, iskelet çağırır; Hydraxe yakından vurana 1d8 asit; Galathar 15 ft'e tur başı 2d6 ateş; Mirage 60 ft Frightened ve üç suret; Gongar yakınındakileri Prone eder; Voltallion 42 geçici can (kart yalnız "fırtına zırh gibi sarıyor" diyor) | çok | Kartta (Faz 2 satırında hepsi) |
| Mühür Ruhu Seviye 2 ve 3 | Nefesin durumu yazmıyor: Poisoned (Mothcoon, Sporoth), Restrained (Wolfie, Frossgarm), Prone (Gongi, Kongilla, Kongark, Gongar), Blinded (Lighty, Lightaur) | çok | Kartta |
| Cerbones, Hydraxe, Frossgarm, Galathar | Vuruşların yan etkisi yazmıyor: azami can düşer; AC her ısırıkta 1 düşer; hız yarıya iner; hedef yanar (tur başı 2d6). Cerbones'in nefesi ve kesiği iyileşmeyi de keser | çok | Kartta |
| Hydraxe, Frossgarm, Galathar, Sporoth, Voltallion | Savaşta bir kezlik sanatları yerde asit gölü, buz, alev, zehir bulutu ya da su bırakıyor | az | Kartta |
| Mirage, Mirath | Misty Step (Mirage 3, Mirath 1 kez) ve Mirage'ın Sahte Gölge'si (iki Shadow çağırır) kartta hiç yok. Misty Step yalnız aynı anda iki düşmanın yanına inebiliyorsa çalışıyor | çok | Kartta |
| Yedi Malek | Altı renkli hâl 1, 5, 9… turda dört Çekirdek Kulu, Kara yarı canda iki Yankı çağırır; savaşa Mirror Image ile başlar; her yaratığın turunda bir tepki verebilir; havada süzülür; yarı canda 20d10 geçici can ve bir efsanevi hak daha. Yeşim ve Kara yakından vurana 4d6 hasar verir | çok | Kartta |
| Altın Malek, Kara Malek | Kayma "30 ft ışınlanır" diyor; indiği yerin 10 ft çevresine 2d6 hasar da veriyor. Altın'ınki yalnız iki düşmanın yanına inebiliyorsa kullanılıyor | az | Kartta |
| Hex, Tarvok, Mora | Yarı canda bir efsanevi hak daha; Hex'in vuruşuna 1d8 nekrotik, Tarvok'unkine 1d6 eklenir | az | Kartta |
| Taş ejderhaların Yetişkin ve Kadim evreleri (10) | Attribute 20 Lock "Taşıyıcının puanı 20 olunca" diyor; oyunda koşul yok, güç hep açık | az | Kartta: "savaşta hep açıktır" |
| Gammanite, Gammazar | Violet Soundwave hedefi ayrıca Prone yapıyor | az | Kartta |
| Titan of Nightmare, Cosmic Phoenix | Faz 2 satırı eski: Titan'da "yalnız günlük" yazıyor, oyunda uyanış tam işliyor (dört dokunaç, 90 ft aura, tur başı çekme, zorlu su). Anka'da "yarı canda 450 geçici can" yazıyor, oyunda 0 HP'de Supernova ve Ember Egg var | çok | Kartta: ikisi de oyundaki hâliyle |
| Ocean-Nightmare, Titan of Nightmare | Fling ve Abyssal Swallow tutmadığı hedefe de yapılabiliyor (kart "tuttuğu yaratık" diyor) | az | 201: yalnız tuttuğu yaratığa |
| Bükrek Yavrusu, Koro-yı Nisyan, Girdap Ağzı | Bite ve Tendril isabette hedefi yakalıyor (Grappled) | az | Kartta (12 yaratığın 13 saldırısında, kaçış DC'siyle) |
| 60 yaratık | Blindsight, Tremorsense ya da Truesight'ı kartta yok: 15 füzyon, 36 Cuggul, üç Mühür Ruhu (Twinkle, Gongi, Gongar), altı kadim. Gizlenerek yaklaşan oyuncu nedenini göremiyor | az | Kartta: "Duyular" satırı (SRD yaratıklarında da) |
| Cosmic Phoenix, Titan of Nightmare, Dragon of Hexonia; altı Mühür Ruhu | Süzülme (üç kadim), Hexonia'nın 80 ft kazması, Kong ve Kurt çizgilerinin tırmanma hızı kartta yok | az | Kartta: hız satırı |

Yalnız sayısı, süresi ya da alanı biraz farklı: **9** (Terrifying Glare ve Lesser Wail'in korkusu bir tur uzun; Batak Yayını'nın tepki engeli yaratığın turuna dek; kaya Cuggulunun Prone'u kendiliğinden kalkıyor; Altın Yargı Sütunu 10 yerine 20 ft; üç kadimin "inde" bir fazla Legendary Resistance'ı; Deltatiny yoldaşın dinlenme gücü yalnız uzun dinlenmede).

### METIN-DUZELT PR B'de çıkan yeni bulgu

- **Cosmic Phoenix, Rebirth from Ashes:** denetim "çalışıyor" demişti; yalnız başka bir düşman ayaktayken çalışıyordu. Phoenix son düşmansa 0 HP'de savaş hemen bitiyor, yumurtadan doğamıyordu. 201: savaş yumurta çatlayana ya da kırılana dek sürer.
- **Yalnız sayısı farklı 9 güç de kapandı** (Terrifying Glare, Batak Yayını, kaya Cuggulu ve Altın Yargı Sütunu oyunda; Lesser Wail, üç kadimin inindeki ek Legendary Resistance'ı ve Deltatiny yoldaşın dinlenme gücü kartta).

### Kalan

- **Ship Sinks, Dreamer Stirs (Ocean-Nightmare):** üç savaşı birbirine bağlamak Serüven'in işi (kullanıcı kararı 2026-12-25).
- **Tectonic Shift'in zemini yükseltmesi** kartta artık söz verilmiyor: zemin yüksekliği savaş sırasında hiç değişmiyor, büyük motor işi.

## 4. 108 paket alt sınıfı

`icerik/ek-*.json`: 108 alt sınıf, **452** özellik (405 `calisir`, 9 `kismi`, 38 `hikaye`). İlk rapor yalnız okumayla yapılmıştı; bu sefer her özellik gerçek motorda oynandı: düğmesi var mı, etkisi oluyor mu, hakkı düşüyor mu, süresi bitiyor mu, seçeneklerin hepsi geliyor mu. `hikaye` olanlarda yalnız şuna bakıldı: metinde savaş etkisi var mı?

**Sonuç (kural 202; 205'te aynı):** 452 özelliğin **288**'i metindeki gibi, **136**'sında en az bir etki eksik, **28**'i hiç çalışmıyor. Denetim günü (kural 195) bu sayılar 223, 200 ve 29'du. Düzeltirken üç özellik kaydı daha açıldı (Su Kamçısı, Hava İtişi, Zarar Eli: Kesin Zehir; üçü de tam, sayılara katılmadı).

**Bu grup kapandı (kural 202).** İlk rapordaki 83 "Evet" satırının hepsi birleşti (ALT-SINIF-VERI-1: #280, #288, #289; KUCUK-MOTOR: #296, #298, #299) ve birleşmiş kodda, motorda tek tek oynandı. 80'inde kartın yazdığı artık tamamen var; üçünde küçük bir parça eksik ("Kapanış" başlığı). Aşağıdaki tablolar denetim günündeki hâli anlatır; "yapıldı" yazan satır düzeldi, yazmayan hâlâ geçerli. Kalan satırlar bir göreve bağlı değil: çoğu yeni veri ya da motor işi, sırası kullanıcının kararı.

- Bu gruptaki her satır motorda denendi; "Denendi mi" sütunu bu yüzden yok.
- **Sv.** kartın yazdığı seviye. Cleric, Sorcerer ve Warlock'ta 1., Druid, Wizard ve Cleric'te 2. seviye yazan 47 özellik oyunda 3. seviyede geliyor (alt sınıf o zaman seçiliyor); Dungeondex hâlâ 1 ve 2 yazıyor. Onlar 3. seviyede denendi.
- "Bir tur kuralı": süresi 1 yazan etki savaş turunun sonunda bitiyor; ayrıntı 2. ortak nedende.

### Ortak nedenler (biri düzelince birçok güç düzelir)

1. **Tam bu güçler için yazılmış alanlar veride hiç kullanılmıyor.** P12'de `vertigoKontrol`, `buyuVer.rastgeleListe`, `buyuDegisimi.kitapCikis` ve `ikizOkul`, `buyuSakla.dostTetikler`, `zarHavuzu.patlar`, `gucDeposu.depo` ile `buyuHasari` yazılmış, testleri var; `icerik/` dosyalarının hiçbiri onları yazmıyor (aynı durumdaki `vertigo`'yu #280 bağladı). Kartı "kısmi" olan dokuz özelliğin sekizi yalnız veriyle tamamlanır (dokuzuncusu, Gölge Kılığı, 193'te tamamlandı).
2. **"1 tur" savaş turunun sonunda bitiyor.** Eşyalardaki 4. nedenin aynısı: sıran sondaysa etki kimseye denk gelmeden kayboluyor. 17 güç; liste aşağıda. Süre "hedefin sonraki turunun sonu" yazılabiliyor.
3. **Vuruşa bağlı ek büyü saldırısında yok.** Eldritch Blast ya da Fire Bolt isabet edince Kabir Elleri, Gecikmeli Darbe ve Yerçekimi İtişi hiçbir şey yapmıyor; silahla vurunca yapıyor.
4. **Paketin büyülediği (Charmed) düşman sana yine saldırabiliyor.** Eşyalardaki 2. neden: Gölge İrfanı.
5. **"Öldürünce" yalnız kendi öldürdüğünde.** Dostun düşürdüğü düşman sayılmıyor: Ruh Yankısı, Közün Şifası, Mezarlık Azizi.
6. **"Yeniden attır" ve "dezavantaj" yerine kesin sonuç.** Tepkiyle zarı değiştiren güçlerin çoğu isabeti doğrudan ıskaya ya da ıskayı doğrudan isabete çeviriyor. Ters yön tablosunun en büyük kısmı bu.
7. **Koşul okunmuyor.** Zarı yenileyen ya da sonucu zorlayan ilkeller ve karşı vuruş `kosul` alanına bakmıyor; Sarsılmaz İnanç öfkesiz, Element Alanı'nın karşı vuruşu her haritada çalışıyor (`src/battle/paket/sans.ts`).
8. **Saldırıyı saptıran tepkiler** (Eğilip Bükülme, Gölge Kalkanı, İçgüdüsel Sapma) yalnız isabette, kurtarmasız; yanında başka düşman yoksa hasarı saldıranın kendisi yiyor.
9. **Dolu altıgene duvar.** Taktiksel Duvar ve Tezahür'ün engeli dolu altıgene konursa eylem ya da hak gidiyor, duvar gelmiyor, uyarı yok.

**Karanlık isteyen dört güç** (Karanlık Yürüyüşü, Karanlıkta Sıçrama, Gölge Kefen, Gölgeden Gölgeye) gece haritalarında çalışıyor. Gündüz haritalarında ve Maden Ocağı ile Mantar Mağarası'nda kapalı: bu iki mağara, Game Master isteğe bağlı karanlık kuralını açmadıkça aydınlık sayılıyor. Şehir Meydanı'nın gecesinde de fenerler yüzünden haritanın yalnız %5'inde açık.

### Hiç çalışmayan güçler (27 yeni)

İlk raporda zaten satırı olan iki güç de hiç çalışmıyor: Parıltılı Suret, Yerçekimi İtişi (düzeltme tablosunda).

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Tamamlanır mı? | Fark |
|---|---|---|---|---|---|
| Şaman Yolu (`saman-yolu`) | 10 | Yaban Sezgisi (`ruh-yuruyusu`, hikâye) | "Harita tehlikelerini ve yaratık yerlerini sezersin": ikisi de yok | **Kısmen.** Yaratık yeri `algi` (`titresimFt`); tehlikeyi gösteren yok | az |
| Fırtına Manastırı (`firtina-alani`) | 2 | Azami Şimşek (`yikici-simsek`) | "Yıldırım veya ses hasarında zar atmaz, en yükseği uygularsın": Call Lightning, Shatter, Thunderwave ve kendi Gök Darbesi zarı normal atıyor | **Hayır.** Zarı değiştiren ilkel yalnız silahın kendi hasar türüne bakıyor | çok |
| Uyku Çemberi (`uyku-cemberi`) | 6 | Mehtap Sığınağı (`ay-isigi-siginagi`, hikâye) | "10 ft aura, dostların Gizlilik ve kurtarmasına +5": aura yok | **Kısmen.** Kurtarma `aura` (`kurtulmaBonusu`); Gizlilik yok | çok |
| Hokkabaz (`hokkabaz`) | 18 | Usta Kılıç ve Büyü (`gelismis-savas-buyusu`) | "Seviyeli büyü attığın tur bonus eylemle vuruş": tek sınıflı Fighter'da düğme hiç açılmıyor. Alt sınıf büyü yuvası vermiyor; tür büyüsü (Drow, Wood Elf) de sayılmıyor | **Hayır.** Yuva veren ilkel yok | çok |
| Yıldız Ruhu Disiplini (`astral-disiplini`) | 6 | Ruh Maskesi (`astral-maske`, hikâye) | "1 Ki ile 120 ft Darkvision, Sezgi'de avantaj": ikisi de yok | **Evet.** `algi` (`karanlikGorusFt`, Focus ile); Sezgi savaşta kullanılmıyor | az |
| Azizlik Disiplini (`azizlik-disiplini`) | 11 | Seri Şifa (`flurry-sifasi`, hikâye) | "Flurry vuruşlarında bedava Şifa ya da Zarar Eli": Flurry düz vuruyor | **Kısmen.** `iyilestirme` ya da `ekHasar` + `kosul: flurryVurusu` | çok |
| Karanlık Disiplini (`karanlik-disiplini`) | 3 | Karanlık Hünerler (`golge-sanatlari`) | "2 Ki ile Karanlık, İzsiz Geçiş, Sessizlik, Karanlıkta Görüş": dördü de "Uygun büyü slotu kalmadı" diye reddediliyor; Ki ile yapmanın yolu yok | **Kısmen.** Paketin kendi sayacıyla (`kaynak`); Focus'a bağlanamıyor | çok |
| İntikam Töresi (`intikam-yemini`) | 7 | Kaçınılmaz Avcı (`kacinilmaz-avci`, hikâye) | "Fırsat saldırısı vurunca yarı hızla ilerler": yok | **Evet.** `tepki` (`firsatSaldirisi`, `hareketEt`) | az |
| Muhafız Töresi (`muhafiz-yemini`) | 15 | Boyut Karşıtı Vuruş (`boyut-karsiti-vurus`, hikâye) | "Düşman büyüyü başarınca ona 2d8 + CHA Güç": yok | **Evet.** `tepki` (`kurtulmaAttirildi`, `hasarEkle`) | çok |
| Çoban (`coban`) | 15 | Efsun Ortaklığı (`buyu-paylasimi`) | "Kendine attığın büyüyü hayvana da uygularsın": hayvana hiç gitmiyor, yanındaki en zayıf dosta gidiyor (Barkskin ile denendi) | **Hayır.** İlkel çağrılanları dışlıyor | çok |
| İbliskıran (`ibliskiran`) | 7 | Gayb Siperi (`dogaustu-savunma`, hikâye) | "İşaretli hedefin zorladığı kurtarmalara +1d6": yok | **Hayır** | çok |
| İbliskıran (`ibliskiran`) | 15 | Ters Vuruş (`karsi-darbe`, hikâye) | "Hedef sana kurtarma attırınca vurursun, tutarsa kendiliğinden başarırsın": yok | **Hayır** | çok |
| Kamufle (`kamufle`) | 17 | Ecel Kardeşi (`olumun-dostu`, hikâye) | "Yan hedefe Sneak'in tamamı": yan hedefe hasar hiç yok (3. seviyedeki Gölge Islığı da hasarını vurduğuna veriyor) | **Hayır** | çok |
| Dedektif (`dedektif`) | 9 | Keskin Göz (`keskin-goz`, hikâye) | "Yarım hızla yürüdüğün tur Algı ve İnceleme avantajlı": Ara eyleminde tek zar | **Kısmen.** `zarEtkisi` (kontrole avantaj); hız koşulu yok | az |
| Sessiz Ecel (`suikastci`) | 9 | Zehir Ustalığı (`zehir-ustaligi`, hikâye) | "Zehrin kurtarma DC'sine DEX eklenir": yok | **Hayır** | az |
| Öncü (`kasif`) | 3 | Çevik Sıyrılma (`cevik-siyrilma`, hikâye) | "Düşman 5 ft'e gelince tepkiyle yarı hızla kaçarsın": yok | **Evet.** `tepki` (`dusmanYaklasti`, `hareketEt`) | çok |
| Ceren Ürperten (`ceren-urperten`) | 1 | Telepatik Sezgi (`telepatik-sezgi`, hikâye) | "Düşmanın sonraki eylemini görürsün ya da tepkiyle dezavantaj": ikisi de yok | **Hayır** | çok |
| Otonom Evren (`otonom-evren`) | 1 | Terazi Ayarı (`dengeyi-geri-yukle`, hikâye) | "60 ft içinde avantaj ve dezavantajı tepkiyle sıfırlar": yok | **Evet.** `tepki` (`hedefAlindi`, `avantajSifirla`) | çok |
| Kargışçı (`kargisci`) | 14 | Sonsuz Lanet (`sonsuz-lanet`) | "Lanet başka hedefe geçer": işaret geçiyor ama lanetin hiçbir etkisi yok (19–20 kritik lanetsize de var) | **Kısmen.** Önce Kargış Bağı'nın kritiği `isaretli:` koşuluna bağlanmalı | çok · **yapıldı (202)** |
| Cin (`cin`) | 14 | Dile Benden Ne Dilersen (`sinirli-dilek`, kısmi) | "Hazır 8 büyüden birini yuva yakmadan": ekranda ne düğmesi ne listesi var. Motor kabul ediyor, menü yalnız bildiğin büyüleri gösteriyor | **Evet.** `buyuVer.rastgeleListe` (ortak neden 1) | çok |
| Muhterem (`muhterem`) | 14 | Zihinsel İtaat (`zihinsel-itaat`, hikâye) | "Eylemsiz ya da baygın düşmanı savaş sonuna dek yönetirsin": yok | **Kısmen.** `kontrolEt` (`kurtulmasiz`); eylemsiz olmayana da kurtarmayla açılır | çok |
| Hortlak (`hortlak`) | 10 | Zamana Meydan Okuma (`zamana-meydan-okuma`, hikâye) | "Nekrotik hasara kalıcı direnç": yok | **Evet.** `direnc` | az |
| Sığınak Öğretisi (`siginak-ogretisi`) | 10 | Sağlam Siper (`gelismis-koruma`, hikâye) | "Counterspell ve Dispel Magic'e yeterlilik bonusu": yok | **Hayır** | az |
| Simya Öğretisi (`simya-ogretisi`) | 14 | Büyük Başyapıt (`buyuk-basyapit`, hikâye) | "Taşı tüketip laneti siler ya da ölüyü diriltirsin": yok | **Hayır** | az |
| Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | 2 | Ağırlık Ayarı (`yogunluk-ayari`, hikâye) | "Ağırlığı iki katına çıkarır (hız −10 ft) ya da yarıya indirir (zıplama iki kat)": yok | **Evet.** `hiz` (düşmana −10; zıplama `ziplamaFt` yalnız kendine) | az |
| Harp Öğretisi (`harp-ogretisi`) | 14 | Misillemeli Sapma (`misillemeli-sapma`, hikâye) | "Tepki kalkanı açınca 3 hedefe seviyenin yarısı Güç": yok | **Hayır** | çok |
| Hattat Öğretisi (`hattat-ogretisi`) | 6 | Kitabın Ruhu (`kitabin-ruhu`, kısmi) | "Büyüyü kitabın durduğu altıgenden atarsın": kitap gelmiyor, büyü hep senden çıkıyor | **Evet.** `buyuDegisimi.kitapCikis` (ortak neden 1) | çok |

### Kısmen eksik güçler (31 yeni)

| Alt sınıf | Sv. | Özellik | Metinde var, oyunda yok | Tamamlanır mı? | Fark |
|---|---|---|---|---|---|
| Kaos Yolu (`kaos-yolu`) | 10 | Denge Arayışı (`denge-arayisi`, kısmi) | "Hasar alınca d8 vertigo'yu yeniden atarsın": vertigo değişmiyor. Yerine tutmayan ilk kurtarman ya da kontrolün sormadan yeniden atılıyor ve hak gidiyor | **Evet.** `vertigoKontrol` (`hasardaYenile`) | az · **yapıldı (196)** |
| Kaos Yolu (`kaos-yolu`) | 14 | Kaosa Dizgin (`kontrol-saglama`, kısmi) | "d8'i iki kez atıp seçersin": yerine tutmayan saldırı ya da kurtarma iki d20 ile yeniden atılıyor | **Evet.** `vertigoKontrol` (`ikiAtSec`) | az · **yapıldı (196)** |
| Kutsal Hiddet Yolu (`vahset-yolu`) | 3 | Kutsal Gazap ve Diriliş (`kutsal-gazap-dirilis`) | "Radiant/Necrotic": seçim yok, hep Radiant | **Hayır.** Tür seçimi yok | az |
| Kutsal Hiddet Yolu (`vahset-yolu`) | 10 | Mukaddes Nara (`kutsal-ciglik`) | "Bir sonraki saldırı ve kurtarma": bir tur kuralı yüzünden senden önce oynamış dost hiç yararlanmıyor | **Evet.** `sure` | çok |
| Ağıt Koleji (`agit-koleji`) | 6 | Ruh Yankısı (`ruh-yankisi`) | "Ölen yaratığın karesi": yalnız Bard kendi öldürünce; dost öldürünce alan kurulmuyor | **Hayır.** Dostun öldürmesini duyan tetik yok | çok |
| Akrobat Koleji (`akrobat-koleji`) | 10 | Akrobatik Siper (`akrobatik-siper`) | "Manevra yaptığın tur +2 AC": manevraya bağlı değil, ayrı bir bonus eylem; Kılıç Raksı ile aynı turda olmuyor. Bir tur kuralı da var | **Kısmen** | az |
| Harp Koleji (`harp-koleji`) | 10 | Savaş Çığlığı (`savas-cigligi`) | "Dosta bonus eylem hakkı": hak yok, dost kendi tepkisiyle hemen bir kez vuruyor | **Hayır** | az |
| Fırtına Manastırı (`firtina-alani`) | 8 | Gök Darbesi (`ilahi-vurus`) | "Şimşek veya Gök Gürültüsü": seçim yok, hep Lightning | **Hayır.** Tür seçimi yok | az |
| Yakamoz Manastırı (`yakamoz-alani`) | 17 | Gece Azizi (`gece-azizi`) | "Auradaki tüm dostlara": aura değil. Savaş başında 30 ft içinde olanlar savaş boyu alıyor, sonradan gelen hiç almıyor | **Hayır.** `aura`da AC yok | az |
| Savaş Manastırı (`savas-alani`) | 2 | İsabetli Vuruş (`kesin-vurus`) | "Kendi isabet zarına anında +10": zarı görmeden, önceden bonus eylemle | **Evet.** `zarYenile` (`arti`) | az |
| Uyku Çemberi (`uyku-cemberi`) | 14 | Düş Seyyahı (`dusler-gezgini`) | "Işınlanma Çemberi açarsın": çember yok, yalnız sen 120 ft ışınlanıyorsun | **Hayır** | az |
| Anka Çemberi (`anka-cemberi`) | 10 | Közün Şifası (`kozun-sifasi`) | "Ölen düşman yerde kor bırakır": yalnız Druid kendi öldürünce | **Hayır.** Ruh Yankısı ile aynı | çok |
| Çürüyüş Çemberi (`curuyus-cemberi`) | 10 | Spor Fırtınası (`spor-bulutu`) | "Kör edici": Blinded bir tur kuralıyla bitiyor, sırası geçmiş düşmanda işe yaramıyor. Hasar var | **Evet.** `sure` | az |
| Pehlivan (`pehlivan`) | 10 | Koca Dev (`gelismis-dev`, hikâye) | "Rün pasifleri güçlenir": yok. 1d8 var | **Hayır** | az |
| Ninja (`ninja`) | 18 | Usta Hamle (`ustun-taktik`, kısmi) | "Havuz genişler, zarlar patlar": savaşta değişen bir şey yok; yalnız zarın bitmişse savaşa 2 zarla başlıyorsun | **Evet.** `zarHavuzu.patlar` | az |
| Hokkabaz (`hokkabaz`) | 7 | Kılıç ve Büyü (`savas-buyusu`) | "Tılsım attığın tur bonus eylemle vuruş": alt sınıf cantrip vermiyor. Tek sınıflı Fighter'da düğme ancak tür ya da feat cantrip'iyle açılıyor | **Evet.** `buyuVer` | çok |
| Sancaktar (`sancaktar`) | 3 | Sancak Çağrısı (`ilham-veren-can`) | "İkinci Soluk bastığında": Second Wind hakkın gidiyor, kendi 1d10'un gelmiyor. 5. seviyede 5 can (Second Wind ortalama 10) | **Evet.** İkinci `iyilestirme` | çok |
| Ejderha Disiplini (`ejderha-disiplini`) | 6 | Kanatlı Sıçrayış (`ejderha-kanatlari`) | "Step of the Wind basınca kanat": ayrı bonus eylem ve ayrı 1 Focus; Step of the Wind ile aynı turda olmuyor | **Kısmen** | az |
| Seyyah (`seyyah`) | 3 | Boyut Büyüsü ve Işınlanma Vuruşu (`boyut-buyusu-isinlanma-vurusu`) | "İlk vuruşu Güç yapar": silahın kendi hasarı değişmiyor, yalnız ek zar Force | **Hayır** | az |
| Ejder Muhafızı (`ejder-muhafizi`) | 3 | Yadigar Yoldaşı (`ejderha-yoldasi`) | "Vuruşlara element hasarı ekler": 7. seviyeye dek yok | **Evet.** `cagirGuclendir` ya da `ekHasar` | az |
| İllüzyonist (`illuzyonist`) | 17 | Efsun Çalan (`buyu-hirsizi`) | "Çalıp kendin atarsın": büyü kesiliyor ama çalınan büyü menüde hiç çıkmıyor; çıksa da DC'si 0 | **Hayır.** `src/ui/hud.ts` `spellMenu` yalnız bildiğin büyüleri listeliyor | çok |
| Taktisyen (`taktisyen`) | 3 | Uzaktan Taktik (`uzaktan-taktik`) | "Dostun vuruşuna avantaj": bir tur kuralı yüzünden dost senden önce oynadıysa hiç yararlanmıyor | **Evet.** `sure` | çok |
| Silahşör (`silahsor`) | 9 | Zarif Tehdit (`zarif-tehdit`) | "Senden başkasına vuramaz ya da dostu büyülersin": vurabiliyor, yalnız dezavantajlı ve bir tur kuralıyla; dost büyüleme yok | **Kısmen** | az |
| Alevbaz (`alevbaz`) | 1 | Termal İntikal (`termal-intikal`) | "1 tur kor alanı, hız −10 ft": alan o turun sonunda sönüyor; hız cezası yerine zorlu arazi | **Evet.** `sure` | çok |
| Titan Kanı (`titan-kani`) | 6 | Sismik Adım (`sismik-adim`) | "15 ft zemin; STR atamayan yıkılır": yalnız sonradan giren zar atıyor, içinde duran atmıyor. Alan o turun sonunda bitiyor | **Evet.** `zaman: turBasi`, `sure` | çok |
| Hortlak (`hortlak`) | 14 | Kopmaz Beden (`kopmaz-beden`) | "Her tur başı can yenileme": yalnız canın yarının altındayken | **Evet.** Koşulu kaldırmak | az |
| Aldatma Öğretisi (`aldatma-ogretisi`) | 10 | Çift Tılsım (`ikiz-buyuleme`, kısmi) | "Tek hedefli Büyüleme büyüsü 2 hedefe": yalnız yukarı slotta hedef eklenen büyülerde (Hold Person, Charm Person, Banishment). Suggestion, Dominate Person ve Monster, Power Word Stun, Irresistible Dance reddediliyor | **Evet.** `buyuDegisimi.ikizOkul` | az |
| Serap Öğretisi (`serap-ogretisi`) | 6 | Zihin Karışıklığı (`zihin-karisikligi`) | "Sersemler veya dostuna saldırır": ikincisi yok; Stunned bir tur kuralıyla bitiyor | **Kısmen.** Süre veriyle | çok |
| Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | 10 | Hırçın Çekim (`siddetli-cekim`) | "Vurulan veya düşen hedefe tepkiyle": tepki değil, düz eylem | **Kısmen.** `tepki` (`komsuHedefVuruldu`, `hasarEkle`) yalnız bitişiğindekine | az |
| Harp Öğretisi (`harp-ogretisi`) | 6 | Kudret Birikimi (`guc-deposu`, kısmi) | "Hasara (seviye/2) Güç": büyü hasarına hiç eklenmiyor; yalnız silah isabetinde 1d6 | **Evet.** `gucDeposu` (`depo`, `buyuHasari`) | az |
| Zamanaltı Öğretisi (`zamanalti-ogretisi`) | 10 | Büyü Mühürleme (`buyu-muhurleme`, kısmi) | "Kendin veya dostun patlatır": yalnız kendin | **Evet.** `buyuSakla.dostTetikler` | az |

### #280'in düzelttiği 22 satır (motorda doğrulandı)

Düğme, etki, hak, süre ve bütün seçenekler birleşmiş kodda oynandı. **17 özellikte metnin tamamı artık var:** Vertigo (`vertigo`), Eksik Vicdan (`eksik-vicdan`), Filiz Ezgisi ve Tezahür (`potansiyel-ezgi-tezahur`), Melodi Muhafızı (`melodi-muhafizi`), Yaratılışın Şakırtısı (`yaratilisin-sakirtisi`), Kılıç Raksı (`kilic-gosterisi`), Alaca Barınak (`alacakaranlik-siginagi`), Silahlı Ruhban (`savas-rahibi`), Büyüyen Sürü (`kudretli-suru`), Küllerden Doğuş (`kullerden-dogus`), Küf Tacı (`spor-halesi`), Küf Beden (`mantar-beden`), Dolu Sadak (`tukenmez-sadak`), Zirve Efsun (`zirve-efsun`), Damga (`degerli-hedef`), Ruhsal Kudret (`psiyonik-guc`), Zihin Uçuşu (`zihin-ucusu`).

Beşinde istenen eksik geldi ama kartın bir parçası hâlâ yok:

| Alt sınıf | Sv. | Özellik | Hâlâ yok | Tamamlanır mı? | Fark |
|---|---|---|---|---|---|
| Şahin Gözlü (`sahin-gozlu`) | 3 | Efsun Okları (`buyulu-oklar`) | Sarmaşık'ın "1 tur"u savaş turunun sonunda bitiyor: sıran hedeften sonraysa Restrained hiç işlemiyor (ortak neden 2) | **Evet.** `sure: "hedefTurSonu"` | çok |
| Islık Koleji (`islik-koleji`) | 14 | Gölge İrfanı (`golge-irfani`) | "Sana saldıramaz": büyülenen hedef Bard'a vurabiliyor (ortak neden 4) | **Hayır.** Tek satır kod | çok · **yapıldı (198)** |
| Aydın Manastırı (`aydin-alani`) | 1 | Kör Eden Parıltı (`kor-eden-parilti`) | "Saldırganı kör edip": saldırgan Blinded olmuyor | **Hayır.** Tepkide durum veren etki yok | az |
| Çağrı Çemberi (`cagri-cemberi`) | 10 | Bekçi Ruhlar (`koruyucu-ruhlar`) | "Tur başı can yeniler": geçici can geliyor, yaralı hayvan iyileşmiyor | **Evet.** Metin: "geçici can" | az |
| Fırtına Manastırı (`firtina-alani`) | 1 | Kasırga Bozgunu (`firtinanin-gazabi`) | "Sana vurana": yalnız 5 ft içinden vurana; ok ve büyüyle vurana karşılık yok | **Evet.** Metin: "5 ft içinden" | az |

Ayrıca Zirve Raksı (Akrobat Koleji, 14) yeni Kılıç Raksı seçeneklerine bağlanmadı (aşağıdaki tabloda).

### İlk rapora düzeltmeler

193 satırın hepsi motorda denendi; #280'in düzelttikleri ve aşağıdakiler dışında yazdıkları gibi. İlk beşi artık eksik değil (biri baştan yanlıştı, dördü BOYUT işlerinde düzeldi). `ALT-SINIF-METIN-DENETIM.md`'yi ALT-SINIF-VERI-1 de değiştirdiği için satırlar orada değil burada düzeltildi. O belgenin girişi "17 alt sınıf temiz" diyor; adı sayılan 16.

| Alt sınıf | Sv. | Özellik | Durum | Motorda görülen |
|---|---|---|---|---|
| Heybet Yolu (`heybet-yolu`) | 10 | Dev Savuruşu (`guclu-puskurtme`) | Eksik değil | Çarpma kuralı varsayılan açık: duvara fırlattığın hedef 3d6 aldı (altıgen başına 1d6) |
| Element Çemberi (`element-cemberi`) | 2 | Yırtıcı Biçim (`savas-donusumu`) | Düzelmiş | BOYUT-ALT-SINIF (193): biçimdeyken yuvadan iyileşme var |
| Element Çemberi (`element-cemberi`) | 10 | Elemental Kılık (`elementel-form`) | Düzelmiş | BOYUT-ALT-SINIF (193): dört elementalin kendisi, iki kullanım |
| Ejder Muhafızı (`ejder-muhafizi`) | 7 | Büyüyen Ejderha (`buyuyen-ejderha`) | Düzelmiş | Ejderha 7. seviyede Medium geliyor (BOYUT-GERCEK-2) |
| Cin (`cin`) | 1 | Cin Mühürü ve Darbe (`cin-kabi-darbe`) | Düzelmiş | BOYUT-ALT-SINIF (193): Lambaya Sığın çalışıyor, hakkı ve süresi doğru |
| Ejder Muhafızı (`ejder-muhafizi`) | 15 | Titan Süvarisi (`titan-suvarisi`) | Bir kısmı düzelmiş | Büyüyen artık ejderha; koruma ve direnç hâlâ yok |
| Titan Kanı (`titan-kani`) | 14 | Monolit Sureti (`monolit-sureti`) | Bir kısmı düzelmiş | Büyüme artık gerçek (BOYUT-GERCEK-2); büyü menzili hâlâ iki katına çıkmıyor |
| Feza Çemberi (`feza-cemberi`) | 10 | Parıltılı Suret (`pariltili-suret`) | Hiç çalışmıyor | 2d8 de yok: 6. ve 10. seviyede Burç Biçimi aynı 1d8'i veriyor |
| Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | 6 | Yerçekimi İtişi (`yercekimi-itisi`) | Hiç çalışmıyor | Büyü isabetinde itme yok (Fire Bolt, Ray of Frost); yalnız asayla vurunca itiyor |
| Akrobat Koleji (`akrobat-koleji`) | 14 | Zirve Raksı (`usta-gosterisi`) | Daha dar | Kılıç Raksı'nın seçenekleri 195'te geldi, bedava d6 onlarda hiç yok: her biri havuzdan yiyor, havuz bitince düğmeler kapalı. Bedava zar yalnız dosta ilhamda, o da havuz bitince |
| Ağıt Koleji (`agit-koleji`) | 10 | Prangası Kopanlar (`prangasi-kopanlar`) | Bir eksik daha | CHA eki geliyor ama Nekrotik değil, zombinin vurma türünde (Bludgeoning) |
| Diyojen Disiplini (`ayyaslik-disiplini`) | 6 | Eğilip Bükülme (`yon-saptirma`) | Bir eksik daha | "Iskalayan saldırıyı saptırır": ıskada hiçbir şey olmuyor, yalnız isabette çalışıyor |
| Ejderha Disiplini (`ejderha-disiplini`) | 17 | Yüce Ejderha (`yuce-ejderha`) | Bir eksik daha | Korkutan aura 30 ft olmuyor, 10 ft kalıyor; 30 ft'lik hasar aurası ayrı · **yapıldı (196)** |
| Karanlık Disiplini (`karanlik-disiplini`) | 6 | Karanlıkta Sıçrama (`golge-adimi`) | Bir eksik daha | Darkvision'ı olmayan karakter gece uzak karanlığı "görülmüyor" diye seçemiyor: Kale Önü'nde 178 karanlık altıgenin 36'sı açık, Dwarf'ta 174'ü |
| Seyyah (`seyyah`) | 11 | Işınlanan Saldırı (`isinlanan-saldiri`) | Bir eksik daha | "Vuruşlardan önce" ışınlanma her vuruşta değil, turda bir |
| Lanetli (`lanetli`) | 14 | Gölgeden Gölgeye (`golge-adimi`) | Bir eksik daha | Aynı görme engeli (Karanlıkta Sıçrama gibi) |
| Gulyabani (`gulyabani`) | 6 | Kabir Elleri (`mezar-dokunusu`) | Bir eksik daha | Eldritch Blast ve Chill Touch isabetinde ek zar hiç yok (ortak neden 3) |
| Paradoks (`paradoks`) | 6 | Gecikmeli Darbe (`gecikmeli-darbe`) | Bir eksik daha | Eldritch Blast isabetinde mühür de hasar da yok (ortak neden 3) · **yapıldı (198)** |

### Bir tur süren güçler

Sıran düşmandan (dosta verilende dosttan) sonraysa etki hiç işlemeden bitiyor; önceyse bir kez işliyor.

- Mukaddes Nara (`kutsal-ciglik`), Kutsal Hiddet Yolu 10: dostların saldırı ve kurtarma avantajı
- Yılan Dilli ve Laf Cambazı (`yilan-dilli-laf-cambazi`), Hatip Koleji 3: düşmanın kurtarma cezası
- Ağır Tahrik (`agir-tahrik`), Hatip Koleji 10: düşmanın isabet cezası
- Akrobatik Siper (`akrobatik-siper`), Akrobat Koleji 10: +2 AC
- Spor Fırtınası (`spor-bulutu`), Çürüyüş Çemberi 10: Blinded
- Yıldız Falı (`kozmik-alamet`), Feza Çemberi 6: dosta +1d6
- Efsun Okları (`buyulu-oklar`), Şahin Gözlü 3: Sarmaşık'ın Restrained'ı (195'te geldi)
- Sihir Yarası (`buyu-kirici`), Hokkabaz 10: hedefin kurtarma dezavantajı
- Uzaktan Taktik (`uzaktan-taktik`), Taktisyen 3: dostun avantajı
- Zarif Tehdit (`zarif-tehdit`), Silahşör 9: düşmanın meydan okuma cezası
- Termal İntikal (`termal-intikal`), Alevbaz 1: kor alanı
- Sismik Adım (`sismik-adim`), Titan Kanı 6: zorlu zemin
- Peri Cazibesi (`peri-cazibesi`), Ruhsar 1: Frightened
- Pus Firarı (`sisli-kacis`), Ruhsar 6: Invisible
- Büyüleyici Nazar (`hipnotik-bakis`), Aldatma Öğretisi 2: Incapacitated · **yapıldı (197)**
- Zihin Karışıklığı (`zihin-karisikligi`), Serap Öğretisi 6: Stunned
- Ani Donuş (`anlik-durgunluk`), Zamanaltı Öğretisi 6: Incapacitated · **yapıldı (197)**

### Ters yön: metinden fazlasını yapan güçler

**72** satır, 104 güç. Son sütun: `PAKET-HATA-TARAMA.md`'de var mı.

| Alt sınıf | Özellik | Oyunda olup kartta yazmayan | Fark | Taramada |
|---|---|---|---|---|
| Varis Yolu | Ata Fısıltısı (`gayba-danisma`) | "Dinlenme sonrası ilk savaşta": her savaşta | az | var, hâlâ geçerli |
| Varis Yolu | Yansıyan Hınç (`celik-ayna`) | Ruh Kalkanı'na bağlı değil: her yakın dövüş hasarına karşılık veriyor | az | var, hâlâ geçerli |
| Element Yolu | Element Aurası (`element-aurasi`) | Deniz'de "1 hedefe": auradaki bütün düşmanlara | az | yeni |
| Element Yolu | Element Kalkanı (`element-kalkani`) | "Seçtiğin direnci": Ateş, Şimşek ve Soğuk direnci birden, her haritada | çok | yeni |
| Element Yolu | Element Alanı (`element-alani`) | "Çöl": karşı vuruş her haritada. Tundra'da hız 0 yerine Restrained (onlara vurmak da avantajlı) | az | yeni |
| İlkelliğin Yolu | Eksik Vicdan (`eksik-vicdan`) | Isırığın 1d8'i her silah vuruşuna, Pençe'ye ve attığın mızrağa da ekleniyor | az | yeni |
| Kutsal Hiddet Yolu | Sarsılmaz İnanç (`sarsilmaz-inanc`) | "Öfke başına 1": öfkesiz de, her tur | çok | var, hâlâ geçerli |
| Hatip Koleji | Boşa Gitmeyen Esin (`kusursuz-ilham`) | Tutmayan ilham zarı dostta kalmakla kalmıyor: aynı atışta ikinci kez atılıp ikisi birden ekleniyor | çok | yeni |
| Hatip Koleji | Mutlak Hitabet (`mutlak-hitabet`) | "Yetenek ve kurtarma zarları": ıskalayan saldırıyı da isabete çeviriyor | çok | yeni |
| Arzu Koleji | Hükümdar Havası (`hasmet-pelerini`) | "1 dk boyunca": süresi ve hakkı yok, savaş boyu her tur | çok | var, hâlâ geçerli |
| Arzu Koleji | Büyülü Cazibe Aurası (`buyulu-cazibe-aurasi`) | "10 ft": her mesafeden, oka ve hedefli büyüye karşı da; sen saldırınca da bitmiyor. Kurtaramayan o tur sana hiç saldıramıyor. Bu, 14. seviyedeki Taçlı Dokunulmazlık'ın metni: 14'te hiçbir şey değişmiyor | çok | yeni |
| Harp Koleji | Savaş Çığlığı (`savas-cigligi`) | "Silahla vurduğunda": vurmadan da, sınırsız | az | var, hâlâ geçerli |
| Islık Koleji, Hissi Kablel, Ninja, Keskinlik Disiplini | Zihin Yarığı (`zihinsel-kesik`), Ruhsal Kudret (`psiyonik-guc`), Gölge Hamleleri (`savas-manevralari`), Büyülü Çelik (`buyulu-celik`) | Hak sormadan harcanıyor: her isabette bir ilham, psi zarı, üstünlük zarı ya da Focus gidiyor, saklayamıyorsun | çok | yeni |
| Aydın Manastırı, İzci, Muhterem | Kör Eden Parıltı (`kor-eden-parilti`), Koruyucu Hale (`koruyucu-hale`), Karanlık Geçiş (`golge-siyrilmasi`), Psişik Kalkan (`psisik-kalkan`) | "Dezavantaj": isabet doğrudan ıskaya dönüyor | çok | var, hâlâ geçerli · **yapıldı (198)** |
| Aydın Manastırı, Mezar Manastırı | Pekişmiş Ayin (`guclu-tilsim`), Gölgeli Ayin (`guclu-tilsim`) | "Cantrip": bütün büyülere WIS ekleniyor (Guiding Bolt, Inflict Wounds) | az | yeni |
| Aydın Manastırı | Işık Azizi (`isik-azizi`) | "Ateş ve ışık kurtarmaları": bütün kurtarmalar dezavantajlı; ayrıca kartta yazmayan sürekli uçuş | çok | yeni |
| Mezar Manastırı | Yaşam Döngüsü (`yasam-dongusu`) | "0 HP'deki dosta": her dosta, sınırsız, bedava bonus eylemle iyileştirme | çok | yeni |
| Mezar Manastırı, Ölümsüzlük Disiplini, Çürüyüş Çemberi | Mezarlık Azizi (`mezarlik-azizi`), Soğuk Dokunuş (`olum-dokunusu`), Mantar Zombisi (`mantar-zombisi`) | "Yakınında", "5 ft": mesafeye bakılmıyor | az | var, hâlâ geçerli |
| Savaş Manastırı, Taktisyen | İsabetli Vuruş (`kesin-vurus`), Uzaktan Taktik (`uzaktan-taktik`) | Tek zar ya da tek vuruş yerine o turun bütün saldırıları | az | yeni |
| Savaş Manastırı | Cenk Lütfu (`savas-tanrisinin-lutfu`) | "+10": doğrudan isabet (AC 25'e 2 atan da vurdu); kendi ıskana da | çok | yeni |
| Savaş Manastırı, Feza Çemberi, Asi | Savaş Azizi (`savas-azizi`), Yıldız Beden (`yildiz-beden`), Gaipten Dayanıklılık (`dogaustu-direnc`) | "Büyülü olmayan": büyülü silahın hasarına da direnç; Yıldız Beden biçim açık değilken de | az | yeni |
| Çağrı Çemberi, Anka Çemberi, Kamufle | Bekçi Ruhlar (`koruyucu-ruhlar`), Alev Bağı (`alev-bagi`), Ruh Belirteci (`ruh-belirteci`) | Totem aurası, alev ruhu ya da saklanan ruh olmadan da çalışıyor | az | var, hâlâ geçerli |
| Çağrı Çemberi | Vefalı Nöbetçiler (`sadik-muhafizlar`) | Her bayıldığında dört hayvan daha, sınırsız | az | var, hâlâ geçerli |
| Feza Çemberi | Yıldız Falı (`kozmik-alamet`) | "Zar atana tepkiyle": önceden bonus eylemle, hak yok | az | var, hâlâ geçerli |
| Pehlivan | Taş Perde (`run-siperi`) | "Yeniden attırırsın": isabet doğrudan ıskaya dönüyor | çok | yeni · **yapıldı (199)** |
| Ninja | Keskinleşen Zarlar (`gelismis-zarlar`) | Zarları büyütmüyor, dört zarlık ikinci bir havuz veriyor | çok | yeni |
| Hokkabaz | Sihir Yarası (`buyu-kirici`) | "Attığın büyüye": hedefin bütün kurtarmaları, dostlarının büyüsüne karşı da | az | var, hâlâ geçerli |
| Sancaktar | Çelik İrade (`sarsilmaz-irade`) | Indomitable hakkı gitmiyor, her tur | çok | yeni |
| Yıldız Ruhu Disiplini | Kalkan Beden (`bedenin-uyanisi`) | "Element hasarı": her hasar türü | az | yeni |
| Diyojen Disiplini, Taktisyen, Aldatma Öğretisi | Eğilip Bükülme (`yon-saptirma`), Gölge Kalkanı (`golge-kalkani`), İçgüdüsel Sapma (`icgudusel-sapma`) | Kurtarma yok; yanında başka düşman olmasa da oluyor, hasarı saldıranın kendisi yiyor | çok | yeni |
| Diyojen Disiplini | Talihli Dilenci (`sansli-sarhos`) | "2 Ki ile dezavantajı siler": 1 Focus ile tutmayan zar doğrudan tutuyor (AC 25'e 2 atınca da) | çok | yeni |
| Diyojen Disiplini | Çılgın Kasırga (`cilgin-kasirga`) | "Farklı hedeflere": altı vuruşun hepsi aynı hedefe yapılabiliyor | çok | yeni |
| Ölümsüzlük Disiplini, İlkelliğin Yolu, Asi, Fetih Töresi, Psişik Kirpi, Ruhsar, Aldatma Öğretisi, Serap Öğretisi, Keskin Ezgi Öğretisi, Zamanaltı Öğretisi | Dehşet Havası (`korku-aurasi`), Panik Atak (`endemik-ofke`), Korku Efendisi (`dehset-lordu`), Demir Hükümdar (`demir-hukumdar`), Düşün Sisi (`psiyonik-perde`), Kara Sayıklama (`karanlik-hezeyan`), Büyüleyici Nazar (`hipnotik-bakis`), Zihin Karışıklığı (`zihin-karisikligi`), Keskin Tını (`kilic-sarkisi`), Ani Donuş (`anlik-durgunluk`) | Kart bir sınır yazmıyor, oyunda da yok: her tur yeniden kullanılıyor | az | var, hâlâ geçerli |
| Element Disiplini | Alev Topu (`alev-topu`) | Dostları yakmıyor | az | yeni |
| Keskinlik Disiplini | Usta Silahlar (`kensei-silahlari`) | "Kılıç vurup tekme atarsa +2 AC": hep +2 AC | çok | ilk raporda anılıyor · **yapıldı (196)** |
| Keskinlik Disiplini | İkinci Kesiş (`kusursuz-isabet`) | "Her tur 1": her ıskada, silahsız vuruşta da | çok | yeni |
| Ejderha Disiplini | Yüce Ejderha (`yuce-ejderha`) | Tur başı hasar aurası Ki harcamadan savaş boyu açık | az | yeni |
| Biat Töresi | Hükümdar Çağrısı (`hukumdar-cagrisi`) | "Yarı can altındaki": bütün dostlar iyileşiyor | az | var, hâlâ geçerli |
| Biat Töresi, Avare, Sığınak Öğretisi | Dik Duruş (`sarsilmaz-durus`), Büyüleyici Yanıt (`buyuleyici-yanit`), Muska Sahibi (`buyu-direnci`) | Belli kurtarmalar yerine bütün CON ve WIS, bütün WIS ya da bütün kurtarmalar avantajlı | az | var, hâlâ geçerli |
| Zafer Töresi | Cesaret Aşılayan Darbe (`ilham-veren-vurus`) | "Smite vurunca": smite'sız vuruşta da | çok | yeni |
| Zafer Töresi, Silahşör | Dillere Destan (`yasayan-efsane`), Kılıç Hocası (`usta-duellocu`) | "Iskayı yeniden atar": doğrudan isabet | çok | var, hâlâ geçerli |
| Çoban, Ejder Muhafızı | Sadık Yoldaş (`sadik-yoldas`), Yadigar Yoldaşı (`ejderha-yoldasi`) | Yoldaş ölünce sınırsız yeniden çağrılıyor | az | yeni |
| Seyyah | Boyut Büyüsü ve Işınlanma Vuruşu (`boyut-buyusu-isinlanma-vurusu`) | "Bonus eylemle": eylemsiz, her tur kendiliğinden | az | yeni |
| Kovancı | Büyülü Sürü (`buyulu-suru`), Gür Sürü (`guclu-suru`) | "Hasar, itme ya da kaydırma": hasar ve itme birlikte, sormadan ve kurtarmasız. Yakın dövüşte ikinci saldırın erişim dışında kalıyor | çok | yeni |
| İzci | Iskalamaz Okçu (`iskalamaz-okcu`) | "Iskaladığı saldırı olursa": ıskalamadan da her tur | çok | var, hâlâ geçerli |
| İbliskıran | Büyü Kesen Vuruş (`buyu-kesen-vurus`) | "Kurtarma atamazsa": kurtarma yok, büyü doğrudan iptal | çok | yeni |
| İllüzyonist | Efsunlu Baskın (`buyulu-pusu`) | "İlk büyünde": silahla vurduğunda da | az | var, hâlâ geçerli |
| Dedektif | İllüzyon Avcısı (`illuzyon-avcisi`) | "Eylemle": eylemsiz, sürekli | az | yeni · **yapıldı (196)** |
| Dedektif | Açık Arama (`zayiflik-analizi`) | "Sinsi Saldırı vurduğunda +3d6": her silah isabetinde | çok | yeni |
| Silahşör | Akrobatik Zarafet (`akrobatik-zarafet`) | "Atletizm veya Akrobasi": bütün STR ve DEX kontrolleri | az | var, hâlâ geçerli |
| İlahi Kan | İlahi Köken (`ilahi-koken`) | "Başarısız kurtarma zarına": her kurtarmaya +2d4 | az | yeni |
| Paratoner | Rüzgar Fısıltısı (`ruzgar-fisiltisi`) | "1. seviye üstü büyü atınca": şartsız | az | var, hâlâ geçerli · **yapıldı (197)** |
| Alevbaz, Ruhsar, Anka Öğretisi | Basınç Boşalımı ve Havale (`basinc-bosalimi-havale`), Pus Firarı (`sisli-kacis`), Alev Kanatlı Kaçış (`alev-kanatli-kacis`) | Kartta yazmayan ikinci bir düğme: uzun dinlenmede bir, 1 dakika süzülme ya da uçuş | az | yeni |
| Kargışçı | Kargış Bağı (`kargis-bagi`) | "Lanetli hedefe 19–20": her hedefe | çok | var, hâlâ geçerli · **yapıldı (202)** |
| Kargışçı | Kargış Gölgesi (`lanetli-hayalet`) | "Lanetli düşman ölünce": her ölü düşmandan, sınırsız | çok | var, hâlâ geçerli · **yapıldı (202)** |
| Kargışçı | Zırh Kıran Lanet (`zirh-kiran-lanet`) | "Lanetli saldırınca, d6'da 4+": zar yok, lanetsiz saldıranda da hep ıska | çok | yeni · **yapıldı (199)** |
| Melek | Göklerin Siperi (`goklerin-siperi`) | "Her dinlenme sonu": her savaşın başında | az | var, hâlâ geçerli |
| Melek | Küllerinden Doğuş (`kullerinden-dogus`) | Kartta yazmayan sürekli uçuş | çok | yeni |
| Paradoks | Kader Saptırma (`kader-saptirma`) | "Sonraki tura ertelersin": vuruş doğrudan ıska, sonra da gelmiyor | çok | ilk raporda anılıyor · **yapıldı (202)** |
| Paradoks | Zaman Durgunluğu (`zaman-durgunlugu`) | "30 ft alan": bütün harita donuyor, hak sınırı yok | çok | var, hâlâ geçerli |
| Sığınak Öğretisi | Siper Uzatma (`kalkan-aktarimi`) | Sihir Zırhı'na bağlı değil: kalkanın bitmişken de emiyor | az | yeni |
| Diriltme Öğretisi | Kara Orak (`karanlik-hasat`) | "Büyüyle öldürünce": silahla da | az | var, hâlâ geçerli |
| Tezahür Öğretisi | Kararlı Çağrı (`sarsilmaz-odak`) | "Çağırma büyüleri": bütün konsantrasyonlar | az | var, hâlâ geçerli |
| Aldatma Öğretisi | Çift Tılsım (`ikiz-buyuleme`) | "Büyüleme okulu": okula bakmıyor, Fly, Invisibility ve Blindness da ikizleniyor | az | yeni |
| Keskin Ezgi Öğretisi | Siper Ezgisi (`savunma-sarkisi`) | Yuva harcamadan isabet ıskaya dönüyor | çok | ilk raporda anılıyor · **yapıldı (199)** |
| Keskin Ezgi Öğretisi | Galibiyet Ezgisi (`zafer-sarkisi`) | "Şarkıdayken, yakın dövüş": şarkısız ve menzillide de | az | yeni |
| Uzay Bükme Öğretisi | Hırçın Çekim (`siddetli-cekim`) | Hak sınırı yok: her tur 60 ft'ten 2d10 | az | var, hâlâ geçerli |
| Uzay Bükme Öğretisi | Dönüşsüz Eşik (`olay-ufku`) | Kuyu dostları da yavaşlatıp yıkıyor | az | yeni |
| Zamanaltı Öğretisi | Vakit Kaydırma (`zamansal-kayma`) | "Yeniden attırırsın": zar doğrudan başarısız | çok | var, hâlâ geçerli · **yapıldı (198)** |
| Zamanaltı Öğretisi | Birleşen Yarınlar (`yakinsayan-gelecek`) | "Bedel: 1 Yorgunluk": bedelsiz, her tur | çok | var, hâlâ geçerli |
| Anka Öğretisi | Küllerin Şifası (`kullerin-sifasi`) | "Ateş büyüsü atınca": büyüsüz de, sınırsız bonus eylemle iyileştirme | çok | var, hâlâ geçerli |
| Anka Öğretisi | Anka Kıyameti (`anka-kiyameti`) | "Can 0 olunca": 0'a düşmeden de her tur bedava 30 ft, 8d6 ateş | çok | var, hâlâ geçerli · **yapıldı (197)** |

**`PAKET-HATA-TARAMA.md` hâlâ geçerli mi?** Çoğu evet; yukarıda "var, hâlâ geçerli" yazanlar motorda yeniden görüldü. Şunlar düzelmiş (motorda doğrulandı):

- **Sıklık ve koşul:** Kader Mührü, Uzman Kahin, Sihir Zırhı, Kudret Birikimi'nin tetiği, Termal İntikal'in tetiği, Fetih'in Korku Aurası, Karanlıkta Sıçrama, Gölge Kefen, Gölgeden Gölgeye, Karanlık Yürüyüşü, Gök Savuruşu, Kombinasyon, Zihin Kesisi, Vahşi Darbe, Titan Süvarisi'nin büyümesi, Sulh Habercisi'nin Radiant'ı.
- **Sınırsız bedava ışınlanma:** Pus Firarı, Alev Kanatlı Kaçış ve Sürü Formu artık hasar alınca ve tepkiyle; Işınlanan Saldırı turda bir.
- **Zincir:** Zaman Durgunluğu ek turda yeniden kullanılamıyor (hak sınırı ise hâlâ yok).
- **Çoklu sınıf (Kalıp 5):** her güç kendi sınıfının seviyesini okuyor (Ninja 3 + Aydın 7), Cleric ve Paladin'in Channel Divinity'si ayrı ve ikisi de harcanıyor, ikinci imza alt sınıfının pasifleri ve düğmeleri geliyor.
- **Yanlış çıkan:** tarama Boşa Gitmeyen Esin için "zincir yok" diyor; oysa tutmayan zar aynı atışta ikinci kez atılıyor.
- **Geçerli, ama fazlası değil eksiği:** Işık Zırhı "tepkisiz" diyor, tepkini harcıyor; Ölümsüz Taht ve Küllerden Doğan savaş başına bir kez.

Yalnız sayısı farklı: **8** (Kritik İptali hasarı yarıya indiriyor, Alaca Barınak, Yaz Merhemi ve Şifa Pınarı'nın zar havuzu, Zihinsel Sıçrama'nın 30 ft'i, Mucizevi Yenilenme 110 can yerine 77, Çılgın Kasırga beş yerine altı vuruş, Talihli Dilenci 2 yerine 1 Focus).

### Kapanış: bekleyen 61 satır

Hepsi birleşti ve motorda oynandı (düğme, etki, hak, süre, bütün seçenekler): 49'u kural 196–198, 10'u 199, 2'si 202'de. Ayrıca bekleyenler dışında yedi satır daha kapandı: Denge Arayışı, Kaosa Dizgin, Gölge İrfanı, Siper Ezgisi, Kargış Bağı, Sonsuz Lanet, Kader Saptırma.

**Küçük parçası eksik kalan üç güç:**

| Alt sınıf | Sv. | Özellik | Hâlâ yok | Tamamlanır mı? | Fark |
|---|---|---|---|---|---|
| Ruhsar (`ruhsar`) | 1 | Peri Cazibesi (`peri-cazibesi`) | Korkutmanın "1 tur"u savaş turunun sonunda bitiyor: sıran düşmandan sonraysa hiç işlemiyor. Büyüleme doğru | **Evet.** `sure: "hedefSonrakiTurSonu"` | az |
| Lanetli (`lanetli`) | 14 | Gölgeden Gölgeye (`golge-adimi`) | Darkvision'ı olmayan karakter uzak karanlığı seçemiyor (Karanlıkta Sıçrama gibi). Loştan loşa kuralı doğru | **Hayır.** Görme koşulu motorda | az |
| Gulyabani (`gulyabani`) | 14 | Ruh Ayrışması (`ruh-ayrismasi`) | "Vurduğu Nekrotik hasar": yalnız silah vuruşunda iyileştiriyor; Nekrotik büyüde (Chill Touch) can gelmiyor | **Kısmen.** Büyü isabetini de sayan alan 198'de geldi (`buyuSaldirisi`) | az |

**Doğrularken görülen yeni küçük farklar** (hepsi az fark edilir):

- **Gür Sürü** (Kovancı 11): kart "Large ve küçük" diyor; 10 ft'lik ek itme Huge ve Gargantuan hedefi de itiyor.
- **Bilenmiş Ağız** (Keskinlik 11): +3'ten sonra "1 Ki daha" düğmesi açık kalıyor, Focus'u alıp bir şey vermiyor.
- **Usta Silahlar** (Keskinlik 6): Quarterstaff vuruşu hem kılıç hem tekme sayılıyor, tek vuruşla +2 AC geliyor.
- **Yakıcı Alev** (Işık 6): "vuruş sonrası" diyor; vurmadan da basılabiliyor.

**Nerede duruyor:**

- **Barbarian (1):** Element Alanı (`element-yolu/element-alani`)
- **Druid (1):** Kılıktan Kılığa (`element-cemberi/binbir-suret`)
- **Monk (14):** Kalkan Beden (`astral-disiplini/bedenin-uyanisi`), Fıçı Dansı (`ayyaslik-disiplini/sarhosun-dansi`), Doğa Gücü Hamleleri (`element-disiplini/element-disiplinleri`), Buz Konisi (`element-disiplini/buz-konisi`), Usta Silahlar (`keskinlik-disiplini/kensei-silahlari`), Büyülü Çelik (`keskinlik-disiplini/buyulu-celik`), Bilenmiş Ağız (`keskinlik-disiplini/keskin-bicak`), Dokunuşta Şifa ve Zehir (`azizlik-disiplini/sifa-ve-zarar-eli`), Tabip Sırrı (`azizlik-disiplini/hekim-ustaligi`), Ejder Soluğu (`ejderha-disiplini/ejderha-nefesi`), Ejderha Aurası (`ejderha-disiplini/ejderha-aurasi`), Yüce Ejderha (`ejderha-disiplini/yuce-ejderha`), Yakıcı Alev (`isik-disiplini/yakici-alev`), Işık Zırhı (`isik-disiplini/gunes-kalkani`)
- **Paladin (13):** Sadakat Töresi Büyüleri (`oath-of-devotion/oath-of-devotion-spells`), Ölülere Hükmet ve Korku Yayma (`asi-yemin-bozan/olumsuzu-yonet-dehset`), Hükümdar Çağrısı (`biat-yemini/hukumdar-cagrisi`), Yüce Muhafız (`biat-yemini/yuce-muhafiz`), Kısas Meleği (`intikam-yemini/intikam-melegi`), Boyut Muhafızı (`muhafiz-yemini/boyut-muhafizi`), Kök Hışmı (`antik-yemin/doganin-gazabi`), Dehşet Vuruşu (`fetih-yemini/dehset-vurusu`), Korku Aurası (`fetih-yemini/korku-aurasi`), Yenilmez Azap (`fetih-yemini/yenilmez-azap`), Demir Hükümdar (`fetih-yemini/demir-hukumdar`), Sulh Habercisi (`kefaret-yemini/baris-elcisi`), Merhamet Elçisi (`kefaret-yemini/kutsal-elci`)
- **Ranger (4):** Büyülü Sürü (`kovanci/buyulu-suru`), Gür Sürü (`kovanci/guclu-suru`), Ürperti Vuruşu ve Peri Cazibesi (`avare/korkunc-vurus-peri-karizmasi`), Yadigar Nefesi (`ejder-muhafizi/ejderha-nefesi`)
- **Rogue (4):** Efsunlu Baskın (`illuzyonist/buyulu-pusu`), Zihin Bıçakları (`psisik-hancerler-kirpi/ruh-bicaklari`), İllüzyon Avcısı (`dedektif/illuzyon-avcisi`), Gizli Akıncı (`kasif/pusu-oncusu`)
- **Sorcerer (7):** İlahi Köken (`ilahi-kan/ilahi-koken`), Gölgeden Gölgeye (`lanetli/golge-adimi`), Gölge Sureti (`lanetli/golge-sureti`), Rüzgar Fısıltısı (`paratoner/ruzgar-fisiltisi`), Yıldırım Gazabı (`paratoner/firtinanin-gazabi`), Kasırga Öfkesi (`paratoner/firtina-misillemesi`), Kül Zırhı ve Ateş Bükücü (`alevbaz/kul-zirhi-ates-bukucu`)
- **Warlock (9):** Elementel Uçuş (`cin/elementel-ucus`), Peri Cazibesi (`ruhsar/peri-cazibesi`), Kara Sayıklama (`ruhsar/karanlik-hezeyan`), Psişik Kalkan (`muhterem/psisik-kalkan`), Küllerinden Doğuş (`melek/kullerinden-dogus`), Korku Kılığı (`gulyabani/dehset-sureti`), Nekrotik Patlama (`gulyabani/nekrotik-patlama`), Ruh Ayrışması (`gulyabani/ruh-ayrismasi`), Gecikmeli Darbe (`paradoks/gecikmeli-darbe`)
- **Wizard (8):** Muska Sahibi (`siginak-ogretisi/buyu-direnci`), Büyüleyici Nazar (`aldatma-ogretisi/hipnotik-bakis`), Keskin Tını (`kilic-sarkisi-ogretisi/kilic-sarkisi`), Taktiksel Sapma (`harp-ogretisi/taktiksel-sapma`), Vakit Kaydırma (`zamanalti-ogretisi/zamansal-kayma`), Ani Donuş (`zamanalti-ogretisi/anlik-durgunluk`), Kızıl Odak (`anka-ogretisi/kizil-odak`), Anka Kıyameti (`anka-ogretisi/anka-kiyameti`)

## 5. İngilizce arayüzde Türkçe kalanlar

Arayüz İngilizceyken kart, savaş menüsü, rozet ve günlük tarandı.

| Yer | Türkçe kalan | Kaç |
|---|---|---|
| Paket alt sınıfları | Özellik açıklaması (Dungeondex ve oluşturucu). "Yalnız Türkçe" notu da çıkmıyor | 452 özelliğin 344'ü · **yapıldı (#291)** |
| Paket alt sınıfları | Rol yazısı | 108 alt sınıfın 80'i · **yapıldı (#291)** |
| Paket alt sınıfları | Savaş menüsündeki düğme adı. İngilizce adı pakette var, menü Türkçesini gösteriyor; biri yarım çevrilmiş ("Target Ahdi") | 152 düğmenin 137'si (kural 202'de 167'nin 133'ü) |
| Paket alt sınıfları | Hak adı (kart ve savaş çekmecesi) | 40 hakkın 38'i (kural 202'de 44'ün 40'ı) |
| Katalog eşyaları | Açıklama. "Yalnız Türkçe" notu da çıkmıyor | 471 eşyanın 466'sı |
| Katalog eşyaları | Güç adı (menü, rozet, günlük) | 351 adın 334'ü |
| Bizim alt sınıflar | "Zehir Sporu" (Cuggul Korucusu), "Ninni" (Dunganga), "Zemin: Zor zemin" ve "Zemin: Ice" (Harita), "Mind Might: Nesne" (Yaşlı Bilge) | 5 |
| Yaratıklar | "Kaltakkıran Swing" (Hex), "Hunting Horn (1/savaş)" (Horned Huntsman) | 2 |

**İki dilde de ham kimlik görünen haklar (9):** `edict`, `execution`, `vurgun`, `fate-turned`, `unbroken-union`, `mourning-wrath`, `undying-verse`, `patience`, `miracle-in-time`. Kartta ve savaş çekmecesinde ad yerine bunlar yazıyor (`data/imza.json` `kaynaklar`).

Büyüler, türler, soylar, sınıflar, Invocation, Metamagic, feat, geçmiş, durum ve kalan yaratıklar temiz. Paket alt sınıfları ve katalog eşyaları `EN-METIN-ENVANTER.md`'de yok; ilk kez burada sayıldı.

## 6. Yalnız sayısı farklı olanlar

Satır yapılmadı, toplam **49**: bizim alt sınıflar 1, katalog eşyaları 31, yaratıklar 9, paket alt sınıfları 8. Neler olduğu her grubun sonunda.

## 7. Özet

### Grup başına

| Grup | Bakılan | Eksik satır | Çok fark edilir | Hiç çalışmayan | Ters yön satırı |
|---|---|---|---|---|---|
| 1. Bizim 13 alt sınıf (**kapandı**, METIN-DUZELT PR A) | 84 özellik | 24 | 7 | 1 özellik | 17 |
| 2. Katalog eşyaları (**kapandı**, METIN-DUZELT PR B, C ve D) | 935 güç | 33 | 18 | 14 güç | 8 |
| 3. Bizim yaratıklar (**26 satır kapandı**, METIN-DUZELT PR B ve C) | 204 yaratık | 27 | 9 | 5 satır | 16 |
| 4. Paket alt sınıfları (**kapandı**; bekleyen 61 satır düzeldi) | 452 özellik | 58 yeni + ilk rapordan 171 | 28 (yenilerde) | 29 özellik | 72 |

Var olan parçalarla tamamlanır mı: 1. grup 11 Evet, 6 Kısmen, 7 Hayır; 2. grup 11 Evet, 4 Kısmen, 18 Hayır; 3. grup 6 Evet, 10 Kısmen, 11 Hayır; 4. grubun yeni satırları 25 Evet, 12 Kısmen, 21 Hayır.

### En çok fark edilecek 20 eksik

Dört grubun hepsinden, en çok fark edilenden aşağı. ALT-SINIF-VERI-1'in düzelttiği ya da düzelteceği 83 satır sayılmadı.

| # | Eksik | Grup | Tamamlanır mı? |
|---|---|---|---|
| 1 | **Altı boss taşının Savaş Sanatı** oyuna hiç gelmiyor: taşı takınca düğme çıkmıyor | 2 | **Düzeldi** (METIN-DUZELT PR B) |
| 2 | **"1 tur" süren etkiler** (16 eşya, 17 alt sınıf gücü): sıran sondaysa kimseye işlemeden bitiyor | 2, 4 | **Eşyalar düzeldi** (METIN-DUZELT PR B); 17 alt sınıf gücünün ikisi düzeldi, 15'i açık |
| 3 | **Büyülediğin düşman sana yine saldırıyor:** Aşk Tozu Şişesi, Büyülü Kin Hançeri, Korsan Kaptanı Ceketi, Islık Koleji'nin Gölge İrfanı | 2, 4 | **Düzeldi** (eşyalar METIN-DUZELT PR B, Gölge İrfanı KUCUK-MOTOR 1) |
| 4 | **Hokkabaz büyü yapamıyor:** alt sınıf ne tılsım (cantrip) ne yuva veriyor; bu yüzden Kılıç ve Büyü ancak tür ya da feat tılsımıyla, Usta Kılıç ve Büyü hiç açılmıyor | 4 | **Kısmen.** Tılsım veriyle, yuva yeni motor işi |
| 5 | **Karanlık Hünerler** (Karanlık Disiplini, 3. seviye): dört büyünün dördü de reddediliyor | 4 | **Kısmen.** Focus'a değil kendi sayacına bağlanır |
| 6 | **Totem ve biçim seçimi yok:** Şaman hep Ayı, Çağrı hep geçici can, Feza'da Kadeh ve Ejderha yok | 4 (ilk rapor) | **Kısmen.** Her seçeneğe ayrı düğme |
| 7 | **Alev Ruhu** (Anka Çemberi, 2. seviye): ruh çağrılmıyor, yalnız bir patlama var | 4 (ilk rapor) | **Kısmen.** Çağrı yaratığı tanımı |
| 8 | **Sessiz İğne Üfleci:** her atış hata veriyor, silah kullanılamıyor | 2 | **Düzeldi** (METIN-DUZELT PR B) |
| 9 | **Dile Benden Ne Dilersen** (Cin, 14): ekranda düğmesi yok | 4 | **Evet** |
| 10 | **Azami Şimşek** (Fırtına Manastırı): yıldırım ve ses hasarında zar en yükseğe çekilmiyor | 4 | **Hayır** |
| 11 | **Çevik Sıyrılma** (Öncü, 3) ve **Terazi Ayarı** (Otonom Evren, 1): alt sınıfın ilk gücü hiç sorulmuyor | 4 | **Evet.** Tepki veride |
| 12 | **Yüce Taht** (İmparator, 15) ve **Yetişen Yol** (Hızır, 20): "10 tur" yerine en çok iki tur | 1 | **Düzeldi** (METIN-DUZELT PR A) |
| 13 | **Sabır** (Yaşlı Bilge, 3) karşılık vermiyor; **Barış Azizi** (Birlik, 17) can havuzunu kurtarmıyor | 1 | **Düzeldi** (METIN-DUZELT PR A) |
| 14 | **Captive Dragon, Titan of Nightmare ve Dragon of Hexonia** korkutan bakışını saldırılarıyla aynı turda kullanamıyor | 3 | **Düzeldi** (METIN-DUZELT PR B) |
| 15 | **Kongark'ın çekimi, Horned Huntsman'ın işareti ve Spelltoad'un büyü yemesi** hiç işlemiyor | 3 | **Düzeldi** (METIN-DUZELT PR B) |
| 16 | **Sancak Çağrısı** (Sancaktar, 3): Second Wind hakkın gidiyor, kendi iyileşmen gelmiyor | 4 | **Evet** |
| 17 | **Rainbow Burst** (Sigma ejderhaları): 30 geçici can vermesi gereken dostu yaralıyor | 3 | **Düzeldi** (METIN-DUZELT PR B) |
| 18 | **Efsun Ortaklığı** (Çoban, 15): büyün hayvana değil başka bir dosta gidiyor | 4 | **Hayır** |
| 19 | **Kitabın Ruhu** (Hattat, 6): kitap gelmiyor, büyü hep senden çıkıyor | 4 | **Evet** |
| 20 | **Efsun Çalan** (İllüzyonist, 17): çaldığın büyü menüde çıkmıyor | 4 | **Hayır** |

### Alt sınıf başına, en eksikten en tama

121 alt sınıf, 536 özellik, kural 202'deki hâl: **372** tam, **136** eksik, **28** hiç çalışmıyor (denetim günü 283, 223, 30). 38 alt sınıf tam; tam çalışan tek bir özelliği olmayan 1 alt sınıf: Hortlak. Sıra: tam özelliklerin payı, eşitlikte hiç çalışmayanı çok olan önce.

**Tam:** metindeki her etki oyunda var (savaş etkisi yazmayan hikâye gücü de tam). **Eksik:** en az bir etki yok; küçük eksikler de sayıldı. **Hiç:** hiçbiri yok.

| # | Alt sınıf | Sınıf | Tam | Eksik | Hiç |
|---|---|---|---|---|---|
| 1 | Hortlak (`hortlak`) | Warlock | 0 | 3 | 1 |
| 2 | Uzay Bükme Öğretisi (`uzay-bukme-ogretisi`) | Wizard | 1 | 1 | 2 |
| 3 | İbliskıran (`ibliskiran`) | Ranger | 1 | 1 | 2 |
| 4 | Ceren Ürperten (`ceren-urperten`) | Sorcerer | 1 | 2 | 1 |
| 5 | Feza Çemberi (`feza-cemberi`) | Druid | 1 | 2 | 1 |
| 6 | Hattat Öğretisi (`hattat-ogretisi`) | Wizard | 1 | 2 | 1 |
| 7 | Hokkabaz (`hokkabaz`) | Fighter | 1 | 2 | 1 |
| 8 | Kamufle (`kamufle`) | Rogue | 1 | 2 | 1 |
| 9 | Muhafız Töresi (`muhafiz-yemini`) | Paladin | 1 | 2 | 1 |
| 10 | Sessiz Ecel (`suikastci`) | Rogue | 1 | 2 | 1 |
| 11 | Uyku Çemberi (`uyku-cemberi`) | Druid | 1 | 2 | 1 |
| 12 | Yıldız Ruhu Disiplini (`astral-disiplini`) | Monk | 1 | 2 | 1 |
| 13 | Öncü (`kasif`) | Rogue | 1 | 2 | 1 |
| 14 | Şaman Yolu (`saman-yolu`) | Barbarian | 1 | 2 | 1 |
| 15 | Alevbaz (`alevbaz`) | Sorcerer | 1 | 3 | 0 |
| 16 | Anka Çemberi (`anka-cemberi`) | Druid | 1 | 3 | 0 |
| 17 | Diriltme Öğretisi (`diriltme-ogretisi`) | Wizard | 1 | 3 | 0 |
| 18 | Hatip Koleji (`hatip-koleji`) | Bard | 1 | 3 | 0 |
| 19 | Kutsal Hiddet Yolu (`vahset-yolu`) | Barbarian | 1 | 3 | 0 |
| 20 | Lanetli (`lanetli`) | Sorcerer | 1 | 3 | 0 |
| 21 | Sancaktar (`sancaktar`) | Fighter | 1 | 3 | 0 |
| 22 | Seyyah (`seyyah`) | Ranger | 1 | 3 | 0 |
| 23 | Titan Kanı (`titan-kani`) | Sorcerer | 1 | 3 | 0 |
| 24 | İlkelliğin Yolu (`ilkelligin-yolu`) | Barbarian | 1 | 3 | 0 |
| 25 | Fırtına Manastırı (`firtina-alani`) | Cleric | 2 | 2 | 1 |
| 26 | Mezar Manastırı (`mezar-alani`) | Cleric | 2 | 3 | 0 |
| 27 | Azizlik Disiplini (`azizlik-disiplini`) | Monk | 2 | 1 | 1 |
| 28 | Harp Öğretisi (`harp-ogretisi`) | Wizard | 2 | 1 | 1 |
| 29 | Karanlık Disiplini (`karanlik-disiplini`) | Monk | 2 | 1 | 1 |
| 30 | Muhterem (`muhterem`) | Warlock | 2 | 1 | 1 |
| 31 | Otonom Evren (`otonom-evren`) | Sorcerer | 2 | 1 | 1 |
| 32 | Simya Öğretisi (`simya-ogretisi`) | Wizard | 2 | 1 | 1 |
| 33 | Akrobat Koleji (`akrobat-koleji`) | Bard | 2 | 2 | 0 |
| 34 | Anka Öğretisi (`anka-ogretisi`) | Wizard | 2 | 2 | 0 |
| 35 | Arzu Koleji (`arzu-koleji`) | Bard | 2 | 2 | 0 |
| 36 | Asi (`asi-yemin-bozan`) | Paladin | 2 | 2 | 0 |
| 37 | Avare (`avare`) | Ranger | 2 | 2 | 0 |
| 38 | Ağıt Koleji (`agit-koleji`) | Bard | 2 | 2 | 0 |
| 39 | Ejder Muhafızı (`ejder-muhafizi`) | Ranger | 2 | 2 | 0 |
| 40 | Gulyabani (`gulyabani`) | Warlock | 2 | 2 | 0 |
| 41 | Ninja (`ninja`) | Fighter | 2 | 2 | 0 |
| 42 | Pehlivan (`pehlivan`) | Fighter | 2 | 2 | 0 |
| 43 | Ruhsar (`ruhsar`) | Warlock | 2 | 2 | 0 |
| 44 | Silahşör (`silahsor`) | Rogue | 2 | 2 | 0 |
| 45 | Tezahür Öğretisi (`tezahur-ogretisi`) | Wizard | 2 | 2 | 0 |
| 46 | Varis Yolu (`varis-yolu`) | Barbarian | 2 | 2 | 0 |
| 47 | Zafer Töresi (`zafer-yemini`) | Paladin | 2 | 2 | 0 |
| 48 | Zamanaltı Öğretisi (`zamanalti-ogretisi`) | Wizard | 2 | 2 | 0 |
| 49 | Çağrı Çemberi (`cagri-cemberi`) | Druid | 2 | 2 | 0 |
| 50 | Çift Dikiş (`cift-dikis`) | Fighter | 2 | 2 | 0 |
| 51 | Şahin Gözlü (`sahin-gozlu`) | Fighter | 2 | 2 | 0 |
| 52 | Aydın Manastırı (`aydin-alani`) | Cleric | 3 | 2 | 0 |
| 53 | Hırsız (`thief`) | Rogue | 3 | 2 | 0 |
| 54 | Yakamoz Manastırı (`yakamoz-alani`) | Cleric | 3 | 2 | 0 |
| 55 | Cin (`cin`) | Warlock | 3 | 0 | 1 |
| 56 | Dedektif (`dedektif`) | Rogue | 3 | 0 | 1 |
| 57 | Sığınak Öğretisi (`siginak-ogretisi`) | Wizard | 3 | 0 | 1 |
| 58 | Çoban (`coban`) | Ranger | 3 | 0 | 1 |
| 59 | İntikam Töresi (`intikam-yemini`) | Paladin | 3 | 0 | 1 |
| 60 | Aldatma Öğretisi (`aldatma-ogretisi`) | Wizard | 3 | 1 | 0 |
| 61 | Antik Töresi (`antik-yemin`) | Paladin | 3 | 1 | 0 |
| 62 | Biat Töresi (`biat-yemini`) | Paladin | 3 | 1 | 0 |
| 63 | Diyojen Disiplini (`ayyaslik-disiplini`) | Monk | 3 | 1 | 0 |
| 64 | Ejderha Disiplini (`ejderha-disiplini`) | Monk | 3 | 1 | 0 |
| 65 | Element Disiplini (`element-disiplini`) | Monk | 3 | 1 | 0 |
| 66 | Element Yolu (`element-yolu`) | Barbarian | 3 | 1 | 0 |
| 67 | Harp Koleji (`harp-koleji`) | Bard | 3 | 1 | 0 |
| 68 | Heybet Yolu (`heybet-yolu`) | Barbarian | 3 | 1 | 0 |
| 69 | Işık Disiplini (`isik-disiplini`) | Monk | 3 | 1 | 0 |
| 70 | Kaos Yolu (`kaos-yolu`) | Barbarian | 3 | 1 | 0 |
| 71 | Kefaret Töresi (`kefaret-yemini`) | Paladin | 3 | 1 | 0 |
| 72 | Keskin Ezgi Öğretisi (`kilic-sarkisi-ogretisi`) | Wizard | 3 | 1 | 0 |
| 73 | Kraken (`kraken`) | Warlock | 3 | 1 | 0 |
| 74 | Paradoks (`paradoks`) | Warlock | 3 | 1 | 0 |
| 75 | Paratoner (`paratoner`) | Sorcerer | 3 | 1 | 0 |
| 76 | Serap Öğretisi (`serap-ogretisi`) | Wizard | 3 | 1 | 0 |
| 77 | Taktisyen (`taktisyen`) | Rogue | 3 | 1 | 0 |
| 78 | Varoluş Koleji (`varolus-koleji`) | Bard | 3 | 1 | 0 |
| 79 | Çürüyüş Çemberi (`curuyus-cemberi`) | Druid | 3 | 1 | 0 |
| 80 | Ölümsüzlük Disiplini (`olumsuzluk-disiplini`) | Monk | 3 | 1 | 0 |
| 81 | İllüzyonist (`illuzyonist`) | Rogue | 3 | 1 | 0 |
| 82 | İzci (`izci`) | Ranger | 3 | 1 | 0 |
| 83 | Savaş Manastırı (`savas-alani`) | Cleric | 4 | 1 | 0 |
| 84 | Astrolog (`imza_astrolog`) | Warlock | 6 | 0 | 0 |
| 85 | Avcı (`hunter`) | Ranger | 5 | 0 | 0 |
| 86 | Azap Öğretisi (`evoker`) | Wizard | 5 | 0 | 0 |
| 87 | Berserker Yolu (`path-of-the-berserker`) | Barbarian | 4 | 0 | 0 |
| 88 | Birlik Manastırı (`imza_birlik`) | Cleric | 6 | 0 | 0 |
| 89 | Cuggul Korucusu (`imza_ciftci`) | Ranger | 8 | 0 | 0 |
| 90 | Dalgıç (`imza_dalgic`) | Ranger | 9 | 0 | 0 |
| 91 | Demirci Manastırı (`demirci-alani`) | Cleric | 5 | 0 | 0 |
| 92 | Dunganga (`imza_dunganga`) | Sorcerer | 5 | 0 | 0 |
| 93 | Element Çemberi (`element-cemberi`) | Druid | 4 | 0 | 0 |
| 94 | Fetih Töresi (`fetih-yemini`) | Paladin | 4 | 0 | 0 |
| 95 | Geride Kalanın Yolu (`imza_geride_kalan`) | Barbarian | 6 | 0 | 0 |
| 96 | Gladyatör (`champion`) | Fighter | 6 | 0 | 0 |
| 97 | Harita Öğretisi (`imza_harita`) | Wizard | 5 | 0 | 0 |
| 98 | Hissi Kablel (`hissi-kablel`) | Fighter | 4 | 0 | 0 |
| 99 | Hızır Yemini (`imza_hizir`) | Paladin | 6 | 0 | 0 |
| 100 | Islık Koleji (`islik-koleji`) | Bard | 4 | 0 | 0 |
| 101 | Kadim Bilgi Koleji (`college-of-lore`) | Bard | 4 | 0 | 0 |
| 102 | Karadul Çemberi (`karadul-cemberi`) | Druid | 6 | 0 | 0 |
| 103 | Kargışçı (`kargisci`) | Warlock | 4 | 0 | 0 |
| 104 | Kehanet Öğretisi (`kehanet-ogretisi`) | Wizard | 4 | 0 | 0 |
| 105 | Keskinlik Disiplini (`keskinlik-disiplini`) | Monk | 4 | 0 | 0 |
| 106 | Kovancı (`kovanci`) | Ranger | 4 | 0 | 0 |
| 107 | Melek (`melek`) | Warlock | 4 | 0 | 0 |
| 108 | Psişik Kirpi (`psisik-hancerler-kirpi`) | Rogue | 4 | 0 | 0 |
| 109 | Pulkanat (`draconic-sorcery`) | Sorcerer | 5 | 0 | 0 |
| 110 | Sadakat Töresi (`oath-of-devotion`) | Paladin | 5 | 0 | 0 |
| 111 | Sadelik Disiplini (`warrior-of-the-open-hand`) | Monk | 4 | 0 | 0 |
| 112 | Toprak Çemberi (`circle-of-the-land`) | Druid | 5 | 0 | 0 |
| 113 | Yaşam Manastırı (`life-domain`) | Cleric | 5 | 0 | 0 |
| 114 | Yaşlı Bilge Disiplini (`imza_bilge`) | Monk | 7 | 0 | 0 |
| 115 | Yeniçeri (`samuray`) | Fighter | 8 | 0 | 0 |
| 116 | Zebani (`fiend-patron`) | Warlock | 5 | 0 | 0 |
| 117 | Çapkın Kavalye (`capkin-kavalye`) | Fighter | 4 | 0 | 0 |
| 118 | İlahi Kan (`ilahi-kan`) | Sorcerer | 4 | 0 | 0 |
| 119 | İmparator (`imza_imparator`) | Fighter | 8 | 0 | 0 |
| 120 | İnfazcı (`imza_infazci`) | Rogue | 6 | 0 | 0 |
| 121 | Şair Koleji (`imza_sair`) | Bard | 6 | 0 | 0 |
