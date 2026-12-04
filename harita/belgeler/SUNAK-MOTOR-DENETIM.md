# Yedi sunak dungeon'u: motor denetimi (SUNAK-MOTOR-DENETIM)

Salt okuma incelemesi, 2026-12-04, `birlesik` @ `eca37e68`. Kod, veri, test ve görsel değişmedi; bu belge tek çıktı.
Test, build, `check:harita`, `check:ses` çalıştırılmadı (kod değişmedi). Kanıtlar `grep`/`sed` ile okunan kaynak; satır
numarası yerine dosya ve işlev adı verildi. "Doğrulanmadı" yazan yer okunarak kanıtlanamadı.

**Okuma varsayımları (kullanıcı başında değildi):**

1. Tasarım belgesinin kendisi bu oturumda yok; görev metnindeki mekanik listesi esas alındı. "Kibir" kapsam dışı.
2. "Durum" sütunu **bugünkü** motora göredir: (a) yalnız veriyle (JSON, harita), (b) küçük kodla (mevcut bir yolu
   genişletmek, ≤ birkaç işlev), (c) yeni sistem (yeni durum alanı + olay + arayüz). Bir mekanik yeni bir yapı taşına
   bağlıysa (c) yazıldı; o yapı taşı kurulduktan sonra çoğu (a) olur (§3).
3. "30×30", "48×48" tasarım ölçüleri hem metre hem 5 ft'lik kare için hesaplandı (§5.1); hangisi kastedildiği belirsiz.
4. "Tur" savaş motorunun turu (6 sn) sayıldı; dungeon içinde başka bir zaman ölçüsü yok (§2, O3, Ş-zaman).
5. "Sunak yaratığı saldırmaz, Game Master isterse koyar" → yaratık haritada durur ama yapay zekâ saldırmaz ve savaş
   onun yüzünden "gerçek savaş"a dönmez diye okundu.

Güncel sayılar: kural sürümü **121** (`data/kural-surumu.json`), savaş kaydı `SAVE_VERSION` **32**
(`src/app/battleSave.ts`), yolculuk/Serüven kaydı `JOURNEY_VERSION` **2** (`src/app/journeySave.ts`). CLAUDE.md'deki
"kayıt sürümü 31" bilgisi eski (32 MORA-CUBBE-VE-DENGE ile geldi).

---

## 1. Özet

**Oyun zemini doğrulandı:** altıgen flat-top, odd-q (`src/rules/hex.ts` başlığı); 1 altıgen = 5 ft (≈ 1,52 m; görevdeki
"1,5 m" yuvarlak hâli); boyut 5×5 … 48×28 (`src/map/maps.ts` `MAX_GRID`, doğrulama `boyut … geçersiz`); her oda ayrı
harita; Serüven'de odalar arası geçiş üç kalıpla var (yerleşim kapısı, Hapishane kapısı, bağlantı koridoru; §2-1).
Düzeltme: **"düşmansız savaşta keşif hemen açık" yalnız yürüyüş için doğru.** Düşmansız savaş `start_battle`'dan sonra
`active` kalır (`commands.ts` `exploreReady`), ama **ilk normal komut** (`object_use`, `search`, `climb`, `end_turn`…)
`common.ts` `finish` → `winnerOf` üzerinden "düşman ayakta değil → parti kazandı" ile savaşı bitirir. Bitmiş savaşta
yalnız `explore_move` çalışır (`commands.ts` `executeCommand`: `if (state.status === 'finished') return fail('Savaş
bitti.')`). Yani bugün düşmansız haritada **sınav, nesne eylemi, tur başı etkisi, tur sayacı çalışmaz**: yedi dungeon'un
ortak engeli budur (yapı taşı YT1).

**Sayım (56 mekanik satırı, §2):**

| Durum | Sayı | Not |
|---|---:|---|
| (a) veriyle | 5 | Hepsi oda zinciri (YT1) kurulunca; bugün "yerleşim" kılığında kaba taslak olarak bile kurulabiliyor (§2-1) |
| (b) küçük kodla | 29 | Çoğu mevcut bir yolun ucu: oturum katılımcısı, bayrak kapısı, taşıma kuralı, bayıltma, Arama, aura |
| (c) yeni sistem | 22 | 17'si yalnız iki genel parçaya bağlı: **sınav noktası** (YT2) ve **gösterge** (YT3). Kalan 5'i anlatım/zaman |

Altı genel yapı taşı (YT1–YT6, §3) kurulunca (c)'lerden yalnız **sahne/anlatım** isteyenler kalır (Şehvet'in zaman
sıçraması ve Karizma bağı, Haset'in "Kavga ve İkna"sının ikna yarısı; Öfke meditasyonunun hayal metinleri ise YT2'nin
`metin` sonucuyla karşılanır).

**Bugün hangi dungeon ne ölçüde oynanır:**

| Dungeon | Bugün | Engelleyen parça |
|---|---|---|
| Öfke (Buzul) | **hayır** | Uçurum zinciri (YT2), Öfke göstergesi (YT3), tek kişilik güreş (YT4), düşmansız haritada tur yok (YT1). Ogre ile silahsız dövüş ve Knocking Out bugün bir savaş olarak oynanır ama Öfke kilidi yok |
| Açgözlülük (Dağ) | **kısmen** | Oda zinciri yerleşim kılığında yürünür; uyuyan canavar + Gizlen ve Mimic **savaş olarak** çalışır. Yok: tartı odası, kollar salonu, yük-Gizlilik bağı (Serüven savaşına taşıma kuralı geçmiyor), kalıcı eşya kaybı, çıplak çıkış |
| Şehvet (Derinlikler) | **hayır** | Tek karakterli illüzyon (YT4), trans CON sınavı (YT2), zaman sıçraması ve Karizma bağı (sahne), "Kayboldu" (O9) |
| Tembellik (Sisli orman) | **hayır** | Ninni tur başı kurtarması düşmansız haritada hiç tetiklenmez (YT1); dost taşıma/bulma, Dadı'nın öldürülemezliği ve aurası, mumlar (YT3) |
| Haset (Çöl) | **kısmen** (yalnız yürüyüş) | Rotunda + salonlar yürünür; bilgi kademesi (YT2), bayrakla kilitli arşiv (YT1), sunağa eşya atma tetiği (YT2), "kimse ölmez" kavga (YT6) yok |
| Oburluk (Bereket Konağı) | **hayır** | Kilo/tokluk/açlık göstergeleri (YT3), terazi tetikleri ve kazan zinciri (YT2), bayılma (YT6) |

**İlk açılacak iki dungeon:** **Açgözlülük** (YT1 + YT2 + YT5) ve **Oburluk** (YT1 + YT2 + YT3 + YT6). Gerekçe §4.

---

## 2. Mekanik tablosu

Sütunlar: kod · durum · kanıt (dosya: işlev) · eksik · en küçük çözüm · iş (K küçük, O orta, B büyük).

### 2.1 Ortak (O1–O10)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **O1** Düşmansız harita, G/Ç, tek yön, odalar arası | b | Yerleşim kapı zinciri: `src/yerlesim/yerlesim.ts` `YerlesimHarita.kapilar` (`to`: hedef harita, `null` = hub), `src/app/seruvenBattle.ts` `yerlesimSession` (yalnız parti, `explore.exits` = kapılar, `girisler` gelinen haritaya göre varış), `yerlesimCrossCommand`; Hapishane: `SeruvenNode.kapilar`/`girisler`, `hapisSession`, `hapisResultCommands`; koridor: `linkSession`, `linkCrossCommand`, `SeruvenLink.geriKilit`; keşif: `battle/commands.ts` `exploreReady`, `executeExploreMove` | (1) Düşmansız savaş ilk normal komutta biter (`common.ts` `winnerOf` + `finish`; §1). (2) Kapı bayrağa/koşula bağlanamaz (`YerlesimKapi.nesne` veride var, kodda okunmuyor). (3) Tek yön zorlanmaz: hub "haritalar" bölümü görülen her haritaya geri atlatır (`YerlesimHub.tsx` `maps` = `seen`). (4) `yerlesimCrossCommand` savaşın bayraklarını Serüven'e taşımaz (yalnız durumlar; Hapishane ve koridor taşıyor). (5) Dungeon düğüm türü ve dönüş öneki (`yer:`, `hapis:` benzeri) yok | YT1: `data/sunaklar.json` oda zinciri + `BattleState.savassiz` (`winnerOf` düşmansızlıkla bitirmez; bitiş çıkış/hedefle) + koşullu ve tek yönlü kapı + bayrak dönüşü | O |
| **O2** Sınav noktası Z (altıgen/nesne, kim atar, DC, sonuç) | c | Tek tek, haritaya özel kurallar: `battle/forest.ts` `executeForestUse` (`statueEye` `solve`: beceri listesi + DC veriden, başarıda `waterfallOpenEvents` → `tile_changed` + not), `battle/wilds.ts` `plaque` `read` (`sentinelPuzzle`, History), `treeFell` (Athletics); ortak zar `battle/maprules.ts` `checkEffect` (avantaj/dezavantaj, Reliable Talent, ek zarlar), `saveEffect`; harita kuralı `ruleOf` **ilk eşleşeni** döner (harita başına bir tane). Serüven tarafı: `link_check` (`journey/seruven.ts`, partinin en iyisi `bestSkill`), `world_check` (`world/roam.ts`, `kirmizi`/`beyaz` tekrar kuralı, başarıda `bayrak`) | Genel tetik (altıgene giriş / tur başı / nesne eylemi), "kim atar" seçimi, çok sonuçlu çıktı (bayrak, gösterge, kapı, taşıma, durum, metin), zincir/basamak, eşik aralıkları | YT2 (§3) | O |
| **O3** Gösterge (sayaç, eşik, kayıt, arayüz) | c | Benzerleri: Serüven `HapisDurum.alarm` (olayla +1, sonraki düğümlere takviye; `journey/hapishane.ts`, `seruven.ts` `bulguEvent`), Moral havuzu + çubuk (`rules/moral.ts`, `ui/MoralBar.tsx`), haritaya bağlı tur alanları `MapState.hornRound`, `avalancheRound`, `floodRound`, `crackedIce` (`battle/types.ts`), `coldExposure` (her N turda CON save → Exhaustion; `battle/highlands.ts`), Exhaustion (`rules/exhaustion.ts`) | Genel, veriyle tanımlanan sayaç yok; olaydan artış kuralları, eşik sonuçları, odalar arası taşıma, arayüz çubuğu | YT3 | O |
| **O4** Sunak kırılınca Ç açılır, kalıcı bayrak; ilk sunakta yakalanma → Hapishane | b | Bayrak: `SeruvenState.flags`, `BattleState.flags` (`map_note.flag`); Hapishane: `seruven.ts` `hapseAtEvent` (dışa açık; emanet, tasma, hücre bloğu), komut `hapse_at` (Game Master; `hapisCommand`), `teslim_ol`, `suc_basla`/`suc_sonuc` | Sunak olayı komutu; "ilk kırılan" bilgisi (öneri: `sunak:<ad>` bayrağı; sayısı 0 ise ilk); yakalanma anında `hapseAtEvent` çağrısı. ⚠ `hapishaneHaftalik` anahtarı (varsayılan açık, `world/prison.ts`) adayı haftada bir açıyor: sunaktan gönderimle takvim çakışması doğrulanmadı | YT1'in çıkış sonucu: `{ "sunakKir": true, "ilkseHapis": true }` | K |
| **O5** Bölünmüş parti (ayrı yerlerde, ayrı ekran) | c | Motor tek parti tarafı (`battle/types.ts` `Side`), `App` tek oturum; kat sistemi bütün partiyi taşır (`battle/floors.ts`, `change_floor`); plan `harita/belgeler/SERUVEN-AYRIM.md` §5.3 (sıralı cephe, S9 "B") | Hepsi | **Kaçın:** tasarımdaki ayrılıkların hepsi tek harita içinde duvarla bölünmüş odalarla kurulabilir (kollar salonu, tek kişilik geçit; §5.3). Gerçek bölünme SERUVEN-AYRIM S9 | B |
| **O6** Tek karakter oynar, diğerleri izler | b | Oturumlar `state.party`'nin hepsini koyar (`journeyBattle.ts` `stopParticipants`, `yerlesimSession`); dönüşte durum birleşimi üye kimliğiyle ve eksik üye eski durumunu korur (`seruven.ts` `reduceBase`: `e.statuses[m.id] ?? m.status`) | Oturuma üye alt kümesi; seçim arayüzü | YT4: oturum kurulurken `uyeler: string[]` | K |
| **O7** Silah/eşya yasağı, bırakma, her şeyin alınması, çıplak çıkış | b | Oturumluk el koyma: `journey/hapishane.ts` `confiscated` (zırh, kalkan, silahlar, eşya, yan el); Serüven havuzu emanete `hapseAtEvent` / iade `emanetGeri`; savaşta `drop_item`/`pick_up` (`battle/heldItems.ts`), yerdeki eşya nesnesi `droppedItem`; mahkûm görünümü `Avatar.outfit: 'mahkum'` | Kalıcı kayıp: üye sayfasını (`armorName`, `weapons`, `itemNames`, `shield`) değiştiren Serüven olayı yok (`seruven_choices` yalnız seçim alanları); **kıyafet modeli yok** (zırh dışında giysi kaydı yok); çıplak görünüm yok | YT5: `seruven_esya` olayı + "çıplak" görünüm (`outfit` yeni değer) | O |
| **O8** Yük/ağırlık eşikleri, yükün Gizlilik'e etkisi | b | `rules/carry.ts` `carriedWeight`, `carryLoad` (kapalı / SRD / kademeli; kademelide Güç×5 ve ×10 eşikleri), `battle/create.ts` `combatantFromSheetBase` (ağır yükte `load:heavy` etkisi: STR/DEX/CON kontrol ve save dezavantajı → Stealth de); nesne taşıma `battle/nesneAgirlik.ts` (kural sürümü 80+) | **Serüven savaşlarına taşıma kuralı geçmiyor:** `journeyBattle.ts` `combatantFromSheet(m.sheet, { id, ownerId })` `carryRule` vermez → `'off'`; `seruvenHouse` `tasima` vermez → `limitsOn` kapalı. Kademeli dışında "her N lb'de Gizlilik −1" yok | YT5: Serüven oturumunda `carryRule: 'tiered'`; ince ceza isteniyorsa YT2 koşulu "yük" | K |
| **O9** "Kayboldu" sonu | b | `SeruvenState.result: 'won'\|'lost'`, `seruven_finished`; sonuçtan sonra her komut "Serüven bitti." (`executeSeruven`); `bozgundaYenidenDene` (varsayılan açık) bozgunda uzun dinlenip yeniden denetir (son dinlenmeye dönüş kuralı **yok**, yerinde dinlenir) | Üye başına "kayboldu" işareti (bugün yalnız `status.dead`); "kayboldu" metni; dungeon'un tamamı için ayrı son | `CharacterStatus` yerine Serüven'de `kayip: string[]` (ölüden ayrı, diriltilmez) + `seruven_finished` nedeni | K |
| **O10** Bilgi kademesi, CHA en düşüğe lanetli eşya, bayrakla kilitli oda | b | Bayraklar `SeruvenState.flags` (düğüm görünürlüğü `nodeVisible`, kapı `world_check` `bayrak`); ödül eşyası `seruven_visited.items` → **parti havuzu** `SeruvenState.items` (üye başına değil); lanet yalnız SRD metninde (`data/srd/magic-items.json` "cursed"), mekanik işaret yok; Keşif Defteri (`app/discovery.ts`) yalnız yüzey tepkimeleri ve kayıt dışı | Kademeyi zara bağlamak (YT2 sonucu `bayrak`), "CHA en düşük" seçimi (`finalScores` ile birkaç satır), üyeye eşya verme (üye sayfasına `itemNames`; YT5 olayı), lanetin mekaniği (karar) | YT2 + YT5; kilitli oda = YT1 koşullu kapı | K–O |

### 2.2 Öfke (Buzul)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Öfke-uçurum** 6 çıkıntı, ardışık 6 Athletics, DC 8→18, toplam < 8 zemine, başarısız 8–14 bir aşağı, 15+ yerinde, her düşüş Öfke +1 | c | Tırmanma DEX kontrolü (yetkinliksiz), başarısızlıkta **düşme yok**, yalnız hareket yanar (`battle/climbing.ts` `climbAttempt`, `data/dikey.json` `tirmanma`); katman `climb` (`battle/climb.ts` `executeClimb`, yükseklik −3..+8); düşme `battle/fall.ts` `fall`, `maprules.ts` `fallEffect` | Athletics zinciri, basamak durumu, toplam aralığına göre üç sonuç, gösterge artışı | YT2 zinciri (`zincir: 6`, `dc: [8,10,12,14,16,18]`, `esik` aralıkları) + YT3. Harita: 6 çıkıntı = 6 yükseklik seviyesi (`heights` 0…+6) ya da tek "uçurum yüzü" nesnesi (§5) | O |
| **Öfke-gösterge** kampta başlar; süre, düşme, nesneye saldırı, odayı didikleme artırır | c | Bkz. O3. Olay kaynakları var: tur (`round`), düşme (`map_effect` `rule: 'fall'`), nesneye saldırı (`attack_object`), Arama (`search`, `battle/stealth.ts` `executeSearch`) | Sayaç ve olay → artış kuralı | YT3 `artis` listesi bu dört olayı dinler | O |
| **Öfke-güreş** seçilen biri, silahsız, Ogre'ye karşı; Öfke dolmadan kazanılamaz | c | Ogre SRD'de var (`data/monsters.json`); silahsız saldırı herkese (`classTraits`), Grapple/itme (`battle/forced.ts` `executeGrapple`, `featuresK19`); bayıltma yalnız oyuncu seçimiyle, yakın dövüşte (`battle/karar101.ts` `knockOutFx`, öneri `null`: YZ bayıltmaz) | Tek kişilik oturum (O6), silah yasağı (O7), "gösterge dolmadan kazanılmaz" kilidi (Ogre'ye süren etki: `immuneAll` benzeri, eşikte kalkar), yenilginin ölümsüz olması (YT6) | YT4 + YT3 eşik sonucu `etkiKaldir` + YT6 | O |
| **Öfke-yazılar** Perception açar, Insight "sakinleş" verir | c | Bugün harita başına bir yazıt: `wilds.ts` `plaque` `read` (yalnız History, sonuç sabit); gizli nesne bulma `battle/hiddenObjects.ts` (`bulDc`, pasif Algı/komşuluk) | Çoklu yazıt, beceri seçimi, sonuçta gösterge −N | YT2 (nesne tetiği, iki beceri dalı) | K (YT2 sonrası veri) |
| **Öfke-meditasyon** her hayal için WIS save | c | `saveEffect` (`maprules.ts`); anlatım alanı yok (savaşta yalnız `map_note` metni) | "Hayal" metni + save + sonuç; herkes atar | YT2 `kim: "herkes"`, `zar.tur: "kurtarma"`, sonuç `metin` | K (YT2 sonrası) |
| **Öfke-kırılma** herkes çıkınca sunak kırılır | b | Çıkış denetimi tek üyeyle: `linkCrossCommand`, `yerlesimCrossCommand`, `hapisResultCommands` ("bir parti üyesi kapıdaysa") | "Bütün (yaşayan) üyeler çıkışta" koşulu | YT1 çıkışında `herkes: true` | K |

### 2.3 Açgözlülük (Dağ)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Aç-iniş** tek yönlü iniş | a | Kapı zinciri yönü veriden (geri kapı konmaz); yükseklik katmanı ve basamak harfleri `l`/`y` (`src/map/terrain.ts`) | Hub'dan geri atlama (O1-3) | YT1 tek yön | K |
| **Aç-uyuyan** çok güçlü uyuyan canavar, Gizlen ile geçilir | a | Uyuyan gruplar: harita `groups` (`asleep`), `battle/alarm.ts` `formGroupsEvent`, `notices` (uyuyan pasif Algı −5), `alarmEvents`; Gizlen DC 15 (`battle/stealth.ts`); uyuyan grup üyesi tarafı ayakta tutar (`winnerOf`: `!(c.asleep && !c.group)`) | Alarm olursa **gerçek savaş** olur (tasarımın "savaşsız"ı ile çelişki değil, başarısızlık yolu); ⚠ uyuyan grup varken düşmansızlık bitişi yaşanmaz, yani bu odalar bugün de "açık" kalır | — (veri) | K |
| **Aç-mimic** sahte sandıklar | b | Mimic SRD'de var; nesneden yaratık çıkarma kalıbı: kemik yığını → Skeleton (`battle/forest.ts` `boneRise`, `summoned`) | Sandık nesnesine dokununca Mimic (`chest` → yaratık); False Appearance görünümü doğrulanmadı | `boneRise` kalıbının genelleşmesi ya da YT2 sonucu `cagir: "mimic"` | K |
| **Aç-yük-gizlilik** yük arttıkça Gizlilik zorlaşır | b | O8; `checkEffect` `stealthDisadvantage` (zırh) | Serüven'de kural kapalı; kademeli dışında ölçek yok | YT5 (`tiered`); ince ölçek YT2 koşulu | K |
| **Aç-tünel** dar sürünme tüneli, ağır yük geçemez | b | Hareket maliyeti tek yerde (`battle/movement.ts` `moveCostFn`); sığma kuralları boyuta göre (`bodyFitProblem`, Gaseous Form `squeeze`) | Yüke göre geçilmez altıgen | Harita kuralı `dar` (altıgen listesi + `yukEnCok` lb) `moveCostFn` içinde; kural sürümüne bağlı (`surum`) | K |
| **Aç-tartı** kapı yalnız yük sıfırken açılır (kıyafet dahil) | c | Kapı nesnesi `door`/`gate` (`battle/objects.ts` `open`/`close`), kol→kapı bağı `gateLever` (`battle/highlands.ts`), yük `carriedWeight` | "Altıgendeki toplam yük" tetiği; kıyafet modeli (O7) | YT2 tetik `plaka` + koşul `yuk: { enCok: 0 }` + sonuç `nesneDurum` | O |
| **Aç-çukur** bırakılan kalıcı yok olur | b | `drop_item` → `droppedItem` nesnesi (`heldItems.ts`); nesne silme `object_destroyed` | Çukur altıgenine düşen nesneyi silme + Serüven'e kalıcı kayıp | YT2 tetik `nesneGirdi` + sonuç `yokEt`; YT5 olayı | K |
| **Aç-kollar** dört kol birbirini görmez, oyuncu sayısı kadar kol, su saati + çan (INT/Investigation), aynı anda çekilince sunak kırılır | c | Kol nesnesi `lever` `pull` (`objects.ts`), harita başına bir kol-kapı bağı (`gateLever`); duvar görüşü keser (`s` `blocksSight`) | Çoklu kol, "aynı tur" koşulu, parti sayısına göre kol, bulmaca ipucu sınavı | Tek harita, duvarla bölünmüş 4 hücre (O5'e gerek yok) + YT2 (`ayniTur: ["kol1",…]`, kurulumda `partiKadar`) | O |
| **Aç-çıplak** parti çıplak çıkar | b | O7 | Kalıcı alma + görünüm | YT5 | O |

### 2.4 Şehvet (Derinlikler)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Şeh-gerçek** merdiven, kemerler, sunak odası, trans yerleri | a | Basamak `l`/`y`, kapı `o`/`O`, kat sistemi `floorLink` (`battle/floors.ts`), yükseklik katmanı | Trans yerlerinin işaretlenmesi (YT2 alanı) | Veri; YT1 | K |
| **Şeh-illüzyon** kahramana özel harita, tek karakter | b | O6; ayrı harita = ayrı oda kaydı | Tek kişilik oturum | YT4 | K |
| **Şeh-zaman** günler/haftalar | c | Savaşta tur; Serüven'de `saat` (yalnız serbest gezintide), `rests` (gün) | Anlatısal zaman sıçraması | Sahne/anlatım (SAHNE-ON-INCELEME planı); kısa yol: YT2 sonucu `saat: +N` (Serüven saatine) + metin | O |
| **Şeh-karizma** Karizma bağı | c | CHA save/kontrol `saveEffect`/`checkEffect` | Bağın sayaç mı (YT3) zar mı olduğu tasarımda belirsiz (§6) | YT2 + YT3 | O |
| **Şeh-icoda** iç oda seçimi (karanlık yol / uyanış), ayrılış eşiği | a | Kapı seçimi = yürünen kapı (`kapilar` iki ayrı `to`) | — | Veri; YT1 | K |
| **Şeh-trans** herkes CON ile çıkar, herkes çıkınca kırılır | c | `saveEffect` | Herkes için tekrar edilen save, sonuç "çıktı/kaldı" | YT2 `kim: "herkes"`, tetik `turBasi` + Öfke-kırılma koşulu | K (YT2 sonrası) |
| **Şeh-kayboldu** çıkamayan "Kayboldu" | b | O9 | — | O9 | K |

### 2.5 Tembellik (Sisli orman)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Tem-ninni-bolge** halka bölgesine göre DC 8/10/12/14/16 | b | Yüzeyler veriden: `data/yuzeyler.json` `kinds` (ZoneSpec biçimi: `on: enter/start/end`, `save`, `conditions`, `dc`), harita varyantında hazır `surfaces` (`src/map/maps.ts` `RawSurface`) | **Düşmansız harita tur almaz** (O1); DC tür başına, bölge başına beş tür gerekir (`ninni-8`…); Unconscious'un yüzeyden gelince süresi/uyanışı doğrulanmadı | YT1 + beş yüzey türü (veri); ya da YT2 alan tetiği | K |
| **Tem-ninni-tur** duyulan her turda WIS | b | Yüzey `on: ["start"]` + `save: "wis"` | Aynı | Aynı | K |
| **Tem-tasima** uyuyan taşınır, parti yavaşlar | b | Grapple: `forced.ts` `executeGrapple` taraf denetlemiyor, Unconscious STR/DEX save'i otomatik başarısız (`autoFailsStrDexSave`); yakalayan yarı hızla sürükler | Arayüzün dost hedefi sunması doğrulanmadı (`crossSide` listesinde `grapple` yok; `src/battle/crossSide.ts`) | Grapple'ı `crossOk` listesine almak | K |
| **Tem-kabus** geride bırakılanın rüyası kabus, her tur HP | b | Süregelen hasar `ongoing` (`battle/effects.ts`), tur başı hasar | Uyuyana bağlı tetik | YT2 tetik `turBasi` + koşul "durum: Unconscious, yalnız" | K |
| **Tem-bulma** Perception ile bulunana dek | b | `executeSearch` yalnız **karşı taraftaki** gizleneni bulur (`c.side !== actor.side`) | Dost bulma | Arama'ya "kayıp dost" (`hidden` + `kayip` işareti) | K |
| **Tem-dadi** öldürülemez devriye | b | Devriye: grup `route`/`pause` (`alarm.ts` `patrolOf`, `patrolEvents`); hasar bağışıklığı kalıbı `immuneAll` (boş beden, `battle/zihinAtlama.ts`) | Öldürülemezlik, alarmlansa da saldırmama (alarm → saldırı), "yakalarsa" sonucu | Canavar kaydına değil oturuma `pasif` + `olumsuzHedef` işareti; YZ hareket eder, saldırmaz | K–O |
| **Tem-dadi-aura** yanında ninni DC +2 | b | Aura altyapısı `battle/auraCore.ts` `aurasOn`, `passiveAuraOf` (`saveBonus` var, DC artışı yok); yaratığa bağlı alan `SpellZone` bağlı yaratık + yarıçap (büyü alanlarında) | Haritadan yaratığa bağlı yüzey ya da "DC +N" aurası | YT2 alanında `yakinda: { id: "dadi", ft: 10, dc: +2 }` | K |
| **Tem-mum** zaman ipuçları | c | — | Sayaç + görünür ipucu (nesne durumu değişimi `object_changed`) | YT3 eşik sonucu `nesneDurum` | K (YT3 sonrası) |
| **Tem-sunak** uyumayanlar tek DEX (DC 18, dezavantaj); beceremeyen WIS 16 | c | `checkEffect` dezavantaj kipi | Herkes için tek atış, zincirli ikinci sınav | YT2 (`basarisiz` → ikinci sınav) | K (YT2 sonrası) |
| **Tem-uyanis** sunak kırılınca uyuyanlar uyanır | b | Durum kaldırma `condition_changed` | Sonuç türü | YT2 sonucu `durumKaldir: "Unconscious", herkes` | K |
| **Tem-disari** herkes uyursa ormanın dışında uyanır | b | Yenilgi yerine konum değişimi kalıbı: `hapisYenilgi` (hücreye geri / şehre sürükleme `dragBack`) | Dungeon yenilgi sonucu | YT1 `yenilgi: { sayfa, dugum, uyan: true }` | K |

### 2.6 Haset (Çöl)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Has-rotunda** merkez + isteğe bağlı 4 salon | a | Kapı zinciri; oda sayısı serbest (`yerlesim.json` `haritalar`) | — | Veri; YT1 | K |
| **Has-arsiv** Muhafız'la tanışmadan kilitli arşiv (ilk sunaksa) | b | Bayrak + kapı (`O` kapalı kapı, `door` nesnesi) | Bayrağa bağlı kapı (O1-2); "Muhafız'la tanışma"nın kaynağı (NPC/sahne) | YT1 koşullu kapı; tanışma = YT2 nesne/NPC tetiği `bayrak` | K |
| **Has-esya-at** eşyaları sunağa atma | b | Nesne fırlatma (`battle/objectMotion.ts`, `data/nesne-hareket.json`), `drop_item` | "Sunak altıgenine düşen eşya" tetiği + kalıcı kayıp | YT2 `nesneGirdi` + YT5 | K |
| **Has-itme** sopa/kumaşla itme kısa yolu | b | Nesne itme (`objectMotion.ts`), doğaçlama silahlar (`benchLeg`, `cudgel`) | Ne itildiği belirsiz (§6); doğrulanmadı | YT2 tetiği | K |
| **Has-kavga** "Kavga ve İkna": kimse ölmez, yenilen bayılır | c | Bayıltma yalnız oyuncu seçimi + yakın dövüş (`knockOutFx`); Serüven'de `nonlethal` yalnız savaş sonrası Hapishane için (`hapishane.ts`); parti içi saldırı (`crossSide`) saldırı komutu için doğrulanmadı; ikna = diyalog yok | Savaş içi "ölüm yok" kuralı (YT6), ikna (sahne) | YT6 + sahne (ya da YT2 `secim`) | O |

### 2.7 Oburluk (Bereket Konağı)

| Kod | Durum | Kanıt | Eksik | En küçük çözüm | İş |
|---|---|---|---|---|---|
| **Obu-giris-terazi** 4 kişinin toplam kilosu 2 katına çıkana dek platform inmez | c | Karakterde **vücut kilosu alanı yok** (grep boş); nesne ağırlığı `agirlikLb` yalnız nesnede | Üye başına kilo, başlangıç kilosu (tür/boyuttan tablo), plaka tetiği | YT3 `kapsam: "uye"` + YT2 `plaka` koşulu `gosterge.kilo.toplam ≥ 2 × baslangic` | O |
| **Obu-dis-agirlik** dışarıdan konan ağırlık yok olur | b | `object_destroyed`, `drop_item` | Plakaya giren nesneyi silme | YT2 `nesneGirdi` → `yokEt` | K |
| **Obu-tokluk** tokluk göstergesi | c | O3 | — | YT3 | K (YT3 sonrası) |
| **Obu-aclik** yemedikçe CON | c | `coldExposure` aynı kalıp (her `interval` turda CON save → Exhaustion; harita başına bir) | Göstergeye bağlı artan DC | YT3 + YT2 `turBasi` | K (YT3 sonrası) |
| **Obu-hafiflik** tek kişilik geçit, herkes başlangıç kilosuna inmeli, geçen öbür yanda bekler | c | Tek altıgenlik geçit zeminle kurulur (`o`/`O`); taşıma yok | Kişi başına kilo koşulu, geçitte "bir kişi" koşulu | Tek harita (O5'e gerek yok) + YT2 `plaka` `kisi: 1` + YT3 | O |
| **Obu-kazan** 6 kademe; itiş Athletics 12, tutma STR 10, açlık CON 10 + 1/tur; devrilince sunak yıkılır | c | `checkEffect`, `saveEffect` | Kademe sayacı, iki ayrı sınav türü, tur başı açlık | YT2 zinciri + YT3 (`kademe`, `aclik`) + sonuç `sunakKir` | O |
| **Obu-antrenman** antrenman köşesi | c | — | Ne kazandırdığı belirsiz (§6) | YT2 tekrar edilebilir sınav + YT3 | K |
| **Obu-bayilma** bayılma (kavga yok) | b | `nonlethal` savaş sonrası; Exhaustion | Savaş içi "ölüm yok" | YT6 | K |

---

## 3. Ortak yapı taşları

Altı parça yedi dungeon'u karşılar. Hepsi mevcut kalıpların uzantısı; ikinci bir motor yok.

### YT1. Sunak oda zinciri ve savaşsız oturum

**Kapsar:** O1, O4, O9, Öfke-kırılma, Aç-iniş, Şeh-gerçek, Şeh-icoda, Has-rotunda, Has-arsiv, Tem-disari; ve
dolaylı olarak düşmansız haritada tur isteyen **her** mekanik (ninni, açlık, kabus, gösterge artışı).

Bugünkü en yakın kalıp yerleşim kapı zinciri (`yerlesim.json` + `yerlesimSession` + `yerlesim_map`). Bugün veriyle
kaba bir taslak bile kurulabilir (sunak = `yerlesimler[]` kaydı, düğümde `yerlesim`), ama hub ekranı, geri atlama,
bayrak dönmemesi ve "savaş ilk komutta biter" sorunu yüzünden önerilmez.

```json
// data/sunaklar.json (taslak)
{
  "sunaklar": [{
    "id": "ofke", "iblis": "gazab", "sayfa": "buzul", "dugum": "ofke-sunagi",
    "ilkseHapis": true,
    "olumsuz": true,
    "tasima": "tiered",
    "gostergeler": ["ofke"],
    "odalar": [
      { "id": "kamp", "mapId": "sunak-ofke-kamp", "variantId": "gunduz",
        "girisler": { "_": [[2, 6]] },
        "kapilar": [{ "hexes": [[21, 6]], "to": "ucurum", "tekYon": true }] },
      { "id": "sunak", "mapId": "sunak-ofke-sunak", "variantId": "gunduz",
        "kapilar": [{ "hexes": [[11, 1]], "to": null, "kosul": { "bayrak": "sunak:ofke" }, "herkes": true }] }
    ],
    "yenilgi": { "sayfa": "buzul", "dugum": "giris", "uyan": true }
  }]
}
```

- Serüven: düğümde `sunak: "<id>"`; komutlar `sunak_gir`, `sunak_oda { to, statuses, flags, gostergeler }`, `sunak_cik`
  (`yerlesim_*` kalıbı); durumda `SeruvenState.sunak = { id, oda, from, seen, gostergeler, uyeler? }`; dönüş öneki
  `sunak:` (`App.tsx` / `SeruvenScreen.tsx` önek işleme kalıbı).
- Savaş: `createMapBattle` seçeneği `savassiz: true` → `BattleState.savassiz`. `common.ts` `winnerOf`: `savassiz` iken
  "düşman ayakta değil" parti zaferi sayılmaz; bitiş yalnız hedef (`goals`) ya da Serüven'in çıkış okuması. Gerisi aynı:
  sıra partide döner, tur sayılır, `object_use`/`search`/`climb` çalışır, yüzeyler ve tur kancaları işler.
- Kapı: `kosul: { bayrak?, bayrakYok?, gosterge? }`, `tekYon` (hub/geri atlama yok), `herkes` (yaşayan bütün üyeler
  çıkış altıgenlerinde). Bayraklar `yerlesimCrossCommand`'ın aksine Serüven'e taşınır.
- **Kayıt/replay:** Serüven'e yeni olay türleri (`seruven_sunak`), alanlar isteğe bağlı → `JOURNEY_VERSION` aynı kalabilir
  (yeni olay eski uygulamada tanınmaz; Serüven kaydının ileri uyumu zaten yok). Savaş: yeni olay yok, yalnız isteğe bağlı
  durum alanı → `SAVE_VERSION` gerekmez.
- **Kural sürümü:** gerekmez (alan yalnız sunak oturumunda kurulur; eski savaşlarda yok). Yine de `winnerOf`'a dokunduğu
  için tek sabitle (`SUNAK_VERSION`) bağlamak proje alışkanlığına uygun.

### YT2. Sınav noktası (Z)

**Kapsar:** O2, O10 (kademe), Öfke-uçurum/yazılar/meditasyon, Aç-tartı/çukur/kollar, Şeh-trans, Tem-kabus/sunak/uyanış/
dadi-aura, Has-arsiv (tanışma)/esya-at/itme, Obu-giris-terazi/dis-agirlik/aclik/hafiflik/kazan/antrenman.

Bugünkü `waterfall`/`sentinelPuzzle`/`treeFell` kurallarının genellemesi: aynı zar (`checkEffect`, `saveEffect`), aynı
sonuç olayları (`tile_changed`, `object_changed`, `map_note.flag`, `condition_changed`, `pushed`/`teleported`), harita
başına **liste**.

```json
// harita varyantında (taslak): "sinavlar": [ ... ]
{
  "id": "cikinti",
  "tetik": { "tur": "nesne", "nesne": "ucurum-yuzu", "eylem": "tirman" },
  // diğer tetikler: { "tur": "altigen", "hexes": [[5,4]], "an": "giris" | "turBasi" | "turSonu" }
  //                 { "tur": "plaka", "hexes": [[..]] }   (üstündeki yük/kişi değişince)
  //                 { "tur": "nesneGirdi", "hexes": [[..]] } (bırakılan/fırlatılan nesne)
  "kim": "eden",                    // eden | enIyi | herkes | secilen
  "zar": { "tur": "beceri", "beceri": ["athletics"], "dc": [8, 10, 12, 14, 16, 18], "mod": "normal",
           "tekrar": "her" },       // bir | her | bayrakla; kurtarma: { "tur": "kurtarma", "yetenek": "wis" }
  "zincir": { "uzunluk": 6, "basla": 0 },
  "kosul": { "bayrakYok": "sunak:ofke", "gosterge": { "ofke": { "enCok": 9 } }, "yuk": { "enCok": 0 },
             "kisi": 1, "ayniTur": ["kol1", "kol2", "kol3", "kol4"], "yakinda": { "id": "dadi", "ft": 10, "dc": 2 } },
  "basari": [{ "basamak": 1 }, { "bayrak": "ofke-tepe" }],
  "esik": [
    { "toplamEnCok": 7,  "sonuc": [{ "basamak": "sifir" }, { "gosterge": { "ofke": 1 } }, { "dusme": true }] },
    { "toplamEnCok": 14, "sonuc": [{ "basamak": -1 }, { "gosterge": { "ofke": 1 } }, { "dusme": true }] },
    { "toplamEnAz": 15,  "sonuc": [] }
  ],
  "sonuclar": ["bayrak", "gosterge", "nesneDurum", "zemin", "tasi", "durumEkle", "durumKaldir", "hasar",
               "metin", "cagir", "yokEt", "sunakKir", "secim"]
}
```

- Komut: mevcut `object_use` (yeni eylem adları: `tirman`, `incele`, `cek`, `it`, `meditasyon`) ve yeni bir altıgen
  komutu gerekmez (giriş/tur başı tetikleri motor kancalarında: `registerAfterStep`, tur başı/sonu zinciri).
- `kim: "secilen"`: arayüz `askChoice` yolu (`src/rules/choice.ts`; zar defterine yazılır, replay güvenli).
- `metin`/`secim`: savaşta `map_note` metni ve `askChoice` seçenekleri; tam diyalog ağacı YT dışı (sahne planı).
- **Kayıt/replay:** sonuçlar mevcut olaylarla; zar `map_effect.roll`. Zincir basamağı ve "bir kez" kaydı için yeni bir
  olay (`sinav_durum`) ya da `map_effect`'e isteğe bağlı alan → **`SAVE_VERSION` +1** (yeni kayıt eski uygulamada açılmaz).
- **Kural sürümü:** var. Harita kuralı `surum` mekanizması (Kuyruk 24: eski savaşta yok sayılır) yeterli; tek sabit
  `SUNAK_VERSION` (122) önerilir. Mevcut haritalara dokunmaz.

### YT3. Gösterge

**Kapsar:** O3, Öfke-gösterge (+ güreş kilidi), Tem-mum, Obu-giris-terazi/tokluk/aclik/hafiflik/kazan/antrenman,
Şeh-karizma (bağ sayaçsa).

```json
// data/sunaklar.json içinde (taslak)
"gostergeTanim": {
  "ofke": { "tr": "Öfke", "en": "Wrath", "kapsam": "parti", "baslangic": 0, "enCok": 10, "gorunur": true,
    "artis": [
      { "olay": "tur", "her": 3, "miktar": 1 },
      { "olay": "dusme", "miktar": 1 },
      { "olay": "nesneSaldiri", "miktar": 1 },
      { "olay": "arama", "miktar": 1 }
    ],
    "esikler": [{ "deger": 10, "sonuc": [{ "bayrak": "ofke-dolu" }, { "etkiKaldir": { "hedef": "ogre", "etki": "dokunulmaz" } }] }] },
  "kilo": { "tr": "Kilo", "en": "Weight", "kapsam": "uye", "baslangicTablo": "tur", "birim": "kg", "gorunur": true }
}
```

- Savaş: `BattleState.gostergeler: Record<id, number | Record<uyeId, number>>`, olay `gauge_changed { id, uye?, delta,
  neden }` (reducer'da), komut sonu kancası artış kurallarını uygular (alarm/devriye kancasının yanında,
  `commands.ts` komut sonu). Eşik sonuçları YT2 sonuç biçimiyle aynı.
- Serüven: `SeruvenState.sunak.gostergeler` (oda geçişinde taşınır; `sunak_oda` komutu son değeri verir).
- Arayüz: `ui/MoralBar.tsx` kalıbında çubuk (parti üstte, üye başına kartta).
- **Kayıt/replay:** yeni savaş olayı → `SAVE_VERSION` +1 (YT2 ile aynı artış). **Kural sürümü:** YT2 ile aynı sabit.

### YT4. Katılımcı seçimi (tek karakter)

**Kapsar:** O6, Öfke-güreş, Şeh-illüzyon. Oda kaydında `katilim: "secilen"` (oturum kurulmadan seçim penceresi) ya da
`"hepsi"`. Oturum yalnız seçilenlerle kurulur (`stopParticipants`/`yerlesimSession`'a `uyeler` süzgeci); dönüşte
durum birleşimi bugünkü gibi kimlikle. Diğerleri "izler" = oturumda yok. **Kayıt:** Serüven olayında `uyeler` alanı.
**Kural sürümü:** yok (motor değişmez).

### YT5. Envanter ve yük

**Kapsar:** O7, O8, O10 (eşya verme), Aç-yük-gizlilik/tünel/çukur/çıplak, Has-esya-at.

- Serüven olayı `seruven_esya { memberId, patch: { armorName?, shield?, weapons?, itemNames? }, kayip: string[], havuz?:
  { gold?, items? } }` (kalıcı; `seruven_choices`'ın seçim alanı kısıtı olmadan, yalnız ekipman alanları).
- "Çıplak": `armorName: 'Zırhsız'`, boş silah/eşya + görünüm `Avatar.outfit` yeni değeri (`'mahkum'` kalıbı). Kıyafetin
  ağırlığı isteniyorsa `data/tasima.json`'a sabit "giysi" lb (karar §6).
- Sunak oturumlarında `carryRule: 'tiered'` + `tasima` (bugün Serüven'de hiç geçmiyor, O8).
- Dar tünel: harita kuralı `dar` (`yukEnCok`) `moveCostFn` içinde.
- **Kayıt:** Serüven olayı (isteğe bağlı). **Kural sürümü:** `dar` kuralı hareketi değiştirdiği için `surum` ister;
  taşıma kuralını geçirmek sürüm istemez (mevcut kural).

### YT6. Ölümsüz oturum (bayıltma)

**Kapsar:** Öfke-güreş, Has-kavga, Obu-bayilma; Tembellik kabusunun 0 HP sonu.

- `BattleState.olumsuz: true` → 0 HP'ye düşen herkes (yapay zekâ dahil, büyü hasarı dahil) `knocked_out` alır (KARAR101
  olayı; bugün yalnız yakın dövüş + oyuncu seçimi, `karar101.ts` `knockOutFx`); ölüm save'i ve Sakatlık yok
  (Serüven'in `sakatlik` anahtarı varsayılan açık: `seruvenHouse` bunu sunak oturumunda kapatmalı).
- Dönüşte `nonlethal` (`journey/hapishane.ts`) aynı.
- **Kural sürümü:** hasar yoluna dokunur; alan yalnız sunak oturumunda kurulduğu için eski replay'i bozmaz, yine de
  `SUNAK_VERSION`'a bağlanması önerilir. **Kayıt:** yeni olay yok (`knocked_out` var).

### Yapı taşı dışında kalan küçük işler

| İş | Kanıt | Çözüm |
|---|---|---|
| Sunak yaratığı "saldırmaz" | GM'in eklediği canavar düşman sayılır, YZ saldırır; uyuyan/sakin grup alarmda saldırır | Savaşçıda `pasif: true` (YZ adayı üretmez, tarafı ayakta tutmaz); Dadı da bununla |
| Dost taşıma (Tembellik) | `crossSide.ts` listesinde `grapple` yok | `grapple`'ı `crossOk` kapısına almak |
| Dost bulma (Tembellik) | `executeSearch` yalnız karşı taraf | `kayip` işaretli dostu da bulur |
| Lanetli eşya | Mekanik işaret yok | Karar (§6); en kısa yol üye sayfasına eşya + Serüven bayrağı |

---

## 4. Önerilen uygulama sırası

| Adım | Parça | Açılan |
|---|---|---|
| 1 | **YT1** oda zinciri + `savassiz` | Yedisinin de yürüyüşü; Haset rotunda/salonlar, Açgözlülük inişi, Şehvet gerçek harita + iç oda seçimi; uyuyan canavar odaları zaten çalışır |
| 2 | **YT2** sınav noktası | Haset bilgi salonları (O10 kademesi), Açgözlülük kollar/çukur/tartı (yük koşulu hariç), Tembellik sunağı, Şehvet trans, Öfke yazıları ve meditasyonu |
| 3 | **YT5** envanter ve yük | **Açgözlülük tam** (tünel, yük-Gizlilik, çıplak çıkış); Haset eşya atma |
| 4 | **YT3** gösterge | Öfke uçurumu, Tembellik mumları, Oburluk göstergeleri; **Tembellik tam** (küçük işlerle) |
| 5 | **YT6** + **YT4** | **Oburluk tam**, **Öfke tam** (güreş), Haset kavga yarısı |
| 6 | Sahne/anlatım (SAHNE-ON-INCELEME planı, ayrı görev) | Şehvet (zaman, Karizma bağı), Haset "İkna" |

**İlk iki dungeon: Açgözlülük ve Oburluk.**

- **Açgözlülük** üç parçayla (YT1, YT2, YT5) tamamlanır; gösterge gerekmez; en çok mevcut sistemi (uyuyan grup, Gizlen,
  Mimic, taşıma, nesne) yeniden kullanır. Tasarımda "ilk sunak" olma ihtimali olan O4 (Hapishane) da küçük iş.
- **Oburluk** dört genel parçayla (YT1, YT2, YT3, YT6) tamamlanır ve **hiç özel kod istemez**: bütün mekaniği
  "plaka + gösterge + zincir + bayılma"dır. Bu yüzden YT2/YT3 biçiminin doğru olup olmadığının en iyi sınavıdır;
  Öfke ve Tembellik ondan sonra veriyle gelir.
- Öfke ilk ikiye girmedi: YT4 + YT6 + "gösterge dolmadan kazanılmaz" kilidi ister. Tembellik altı küçük ek iş ister.
  Şehvet en son (sahne katmanı).

---

## 5. Haritaları etkileyen bulgular

### 5.1 Altıgen ölçüsü

`harita/belgeler/gorsel-sartnamesi.md` §1–2 ve `src/map/mapArt.ts` `artSize`: S ≈ 55,65 px, HH ≈ 95,33 px; komşu
altıgen merkezleri arası 5 ft. Flat-top düzende **sütun adımı 1,5·S = 4,33 ft (1,32 m)**, **satır adımı 5 ft (1,52 m)**:
yatayda altıgen sayısı aynı genişlikte ≈ %15 daha fazla. Harita dış ölçüsü: genişlik = (1,5·sütun + 0,5) · 2,887 ft,
yükseklik = (satır + 0,5) · 5 ft.

| Izgara | Görsel (px) | Gerçek ölçü (yaklaşık) |
|---|---|---|
| 15 × 7 | 1280 × 715 | 20 m × 11 m |
| 21 × 11 | 1781 × 1096 | 28 m × 17,5 m |
| 31 × 17 | 2616 × 1668 | 41 m × 27 m |
| 48 × 28 (üst sınır) | 4035 × 2717 | 64 m × 43 m |

**Tasarım ölçülerinin sığması** (`MAX_GRID` 48 × 28):

| Tasarım | Metre okunursa | 5 ft kare okunursa |
|---|---|---|
| 30 × 30 | 23 × 20 altıgen: **sığar** (özel boyut; kademelerin dışında, veri serbest) | 35 × 30: **satır 2 fazla, sığmaz** |
| 48 × 48 | 37 × 32: **satır 4 fazla, sığmaz** | 56 × 48: **sığmaz** |

Kare tasarımlar altıgende **satır** sınırına (28 satır = 43 m) takılır. Seçenekler: (1) odayı iki haritaya bölmek
(kapı zinciri YT1 bunu bedava verir; tasarımda doğal bir eşik varsa en ucuzu); (2) kareyi enine yatırmak (48 sütun
64 m'ye kadar); (3) `MAX_GRID`'i büyütmek (yükleyici sınırı tek sabit, ama kamera, yol bulma, mini harita ve telefon
başarımı 48 × 28 için ölçüldü; `scripts/yuzey-olcum.mjs` "48×28, 4× CPU" ölçeği; doğrulanmadı ve önerilmez).

### 5.2 Oda başına önerilen boyut

Kural: oyuncunun dokunduğu her şeyin (kapı, kol, plaka, yazıt, çıkıntı) en az bir altıgen boşlukla ayrı durması; sızma
odalarında uyuyan canavarın duyma yarıçapının (`data/alarm.json` `asleepHearFt`) dışından geçecek bir yol.

| Dungeon | Oda | Boyut | Not |
|---|---|---|---|
| Öfke | Kamp | 21 × 11 | Gösterge burada başlar |
| Öfke | Uçurum | 21 × 11 | 6 çıkıntı = `heights` 0…+6 (katman sınırı +8) ya da tek "uçurum yüzü" nesnesi; dikey tırmanış üstten görünüşte zayıf okunur, çıkıntılar yatay bir patikaya dizilebilir |
| Öfke | Güreş alanı | 15 × 7 | Tek kişi + Ogre |
| Öfke | Sunak odası | 21 × 11 | Duvar yazıları (nesne), meditasyon altıgenleri |
| Açgözlülük | İniş + canavar odaları | 31 × 17 (2 oda) | Sızma için geniş; uyuyan grup `groups` alanı |
| Açgözlülük | Sandık odası | 21 × 11 | Gerçek ve sahte sandıklar |
| Açgözlülük | Sürünme tüneli | 21 × 11 | İnce koridor (`dar` altıgenleri), bir oda içinde de olabilir |
| Açgözlülük | Tartı + çukur | 15 × 7 | Plaka altıgenleri, çukur, kapı |
| Açgözlülük | Kollar salonu | 31 × 17 | 4 duvarlı hücre + orta salon (su saati, çan); O5 yerine tek harita |
| Şehvet | Gerçek harita | 31 × 17 | Merdiven (`l`/`y`), kemerler, trans altıgenleri, sunak |
| Şehvet | İllüzyon | 21 × 11 | Tek karakter; iç oda iki kapı (karanlık yol / uyanış) |
| Tembellik | Labirent halkaları | 48 × 28 ya da 2 × 31 × 17 | 5 halka bölgesi; 48 × 28 telefon başarımı sınırında, bölmek daha güvenli |
| Tembellik | Sunak | 21 × 11 | |
| Haset | Rotunda | 21 × 11 | 4 kapı + mühürlü arşiv kapısı |
| Haset | Okuma salonları | 4 × 15 × 7 | İsteğe bağlı; bilgi kademesi nesneleri |
| Haset | Mühürlü arşiv | 15 × 7 | Bayrakla kilitli |
| Haset | Sunak odası | 21 × 11 | Sunak altıgeni + itilebilir nesneler |
| Oburluk | Giriş terazisi | 15 × 7 | Plaka altıgenleri |
| Oburluk | Ziyafet salonu | 31 × 17 | Tokluk nesneleri |
| Oburluk | Hafiflik terazisi | 21 × 11 | Tek altıgenlik geçit; geçenlerin bekleme alanı karşıda |
| Oburluk | Kazan sunağı + antrenman köşesi | 21 × 11 | Kazan 6 kademe yolu |

### 5.3 Nesne türleri ve zemin harfleri

Var olan (`src/map/terrain.ts`, `data/nesneler.json`):

- Zemin: `.` açık, `s` duvar (görüş keser), `o` kapı/geçit, `O` kapalı kapı, `l`/`y` basamak, `u` uçurum/yarık, `C`
  kayalık çukur (`pitFall`), `w` derin su, `n` sığ su, `g` çalılık, `a` ağaç (görüş keser), `q` kar, `i` buz, `t`
  taşlık, `h`/`z` yükseltili, `x` varil/sandık/masa, `m` direk/sütun, `j` gizli tuzak, `e` ışıklı kristal.
- Nesneler: `door`, `gate`, `lever`, `chest`, `table`, `brazier`, `plaque`, `statue`, `statueEye`, `cauldron`,
  `boulderPile`, `rock`, `key`, `benchLeg`, `cudgel`, `chain`, `bucket` ve diğerleri (`data/nesneler.json` `kinds`).

Gereken yeni nesne türleri (veri; davranış YT2'den): `altar` (sunak; kırılınca `sunakKir`), `scale`/plaka (terazi;
nesne değil altıgen listesi de olabilir), `ledge` (çıkıntı; uçurum zinciri), `waterClock` + `bell` (kollar bulmacası),
`candle` (Tembellik mumları; durum değişimiyle), `pedestal`/`trough` (Oburluk kazanı için `cauldron` yeniden
kullanılabilir). Yeni zemin harfi gerekmez; "dar tünel" altıgen listesi, "ninni bölgesi" yüzey türü, "trans yeri"
sınav alanıdır.

**Haritada işaretlenecek noktalar** (harita JSON'unda, 1 tabanlı altıgen): G = oda kaydı `girisler`; Ç = `kapilar`
(koşul ve `tekYon` ile); Z = `sinavlar[].tetik.hexes` ya da `nesne`; plaka/geçit altıgenleri; uyuyan grup alanı
(`groups`); devriye rotası (`route`); hazır yüzeyler (`surfaces`, ninni bölgeleri); sunak yaratığının yeri.

### 5.4 Gemini görselleri için "nesne ayak izi" kuralı

Şartname §2 "Tek altıgenlik nesneler kendi altıgeninin ortasında ve içinde kalmalı" kuralını sunak haritalarına
genişletin:

1. **Etkileşimli her nesne tek altıgen** (sunak, kol, plaka, yazıt, çan, su saati, mum, kazan): görselde kendi
   altıgeninin içinde, ortada; komşu altıgene taşmaz. Büyük görünmesi gereken sunak/kazan bile mekanikte tek altıgen
   (`multiHex` kapalı; jeton ölçeği gibi yalnız görsel).
2. **Etkileşimli nesnenin en az bir komşusu boş ve yürünebilir** (nesneye bitişik durulur: `executeForestUse`
   "Nesneye bitişik olmalısın", `objects.ts` aynı denetim).
3. **Plaka/terazi ve dar tünel zeminin parçası** olarak çizilir (nesne değil): sınırı altıgen kenarına oturan
   desenli zemin; tünel genişliği tam bir altıgen sırası.
4. **Duvarla bölünmüş hücreler** (kollar salonu, hafiflik geçidi) tam altıgen sırasıyla çizilir; görselde duvarın
   kalınlığı bir altıgen (`s`), aralık yok (görüş kesmesi verideki duvardan; görsel yalnız uyumlu olmalı).
5. **Çıkıntılar ve basamaklar** her biri ayrı altıgen; yükseklik farkı görselde gölgeyle okunur, mekaniği `heights`.
6. Önizlemeler `npm run harita-referans` (ızgaralı/ızgarasız) ile, nesne altıgenleri işaretli üretilip Gemini'ye
   verilmeli (şartname §3).

---

## 6. Belirsiz kalanlar ve tasarımdaki çelişkiler

1. **"Savaşsız" ile gerçek savaş:** Açgözlülük'teki uyuyan canavar ve Mimic, alarm ya da açılışta gerçek savaş
   olur (motor bunu doğru yapar). Tasarım "düşman yok" diyor; başarısızlık yolu olarak savaş kabul mü, yoksa Mimic de
   "saldırmayan" bir engel mi? Karar.
2. **"Seviye ve dinlenme anlamsız"** ile **Serüven kuralları** çakışır: `sakatlik` (varsayılan açık) 0 HP'de kalıcı
   sakatlık verir, `bozgundaYenidenDene` bozgunda uzun dinlendirir, `seviyeAtlama` XP ister, `moralSistemi` açıksa
   Moral düşer. Sunak oturumunda hangileri kapanır? (Önerim: sakatlık ve Moral kapalı, XP yok.)
3. **Öfke uçurumu:** "toplam 8 altı zemine döner" ile "başarısız ve 8–14 bir çıkıntı aşağı" aralıkları DC 8'lik ilk
   çıkıntıda örtüşür (toplam 7 hem başarısız hem < 8). Önerilen okuma: önce `< 8` (zemine), sonra başarısızlık
   aralıkları. Yükseklikten düşüş hasarı var mı (SRD Falling) yok mu, belirtilmemiş.
4. **Güreş "Öfke maksimuma ulaşmadan kazanılamaz":** Ogre bu sürede hasar almıyor mu, yoksa bayıltılamıyor mu? Kilit
   biçimi (dokunulmazlık / bayılmazlık / hedef kilidi) karar ister.
5. **Haset "Kavga ve İkna":** kavga parti üyeleri arasında mı (motor iki tarafı `party`/`enemies` ile tutar; parti
   içi saldırı `crossSide` saldırı komutunda doğrulanmadı) yoksa Muhafız'la mı? "Sopa/kumaşla itme kısa yolu"nda ne
   itiliyor (eşyalar mı, sunak mı)?
6. **Oburluk kilosu:** başlangıç kilosu nereden (tür/boy tablosu mu, oyuncu mu girer)? Kıyafet ve eşya kiloya
   sayılır mı (giriş terazisi "dışarıdan konan ağırlık yok olur" diyor, yani yalnız beden)? Antrenman köşesi neyi
   değiştirir (kademe DC'si mi, açlık artışı mı)?
7. **Açgözlülük tartı odası "kıyafet dahil":** motorda kıyafet kaydı yok; zırh = kıyafet mi, yoksa sabit bir "giysi"
   ağırlığı mı?
8. **Kollar "oyuncu sayısı kadar kol açık":** parti 1 kişiyse tek kol mu, bulmaca tek kişiyle çözülebilir mi?
   "Aynı anda" = aynı tur mu (öneri), aynı inisiyatif adımı mı (sıra tabanlı motorda imkânsız)?
9. **Şehvet zaman ölçeği:** "günler/haftalar" Serüven takvimine (`saat`, `rests`, Hapishane haftası) yansıyor mu?
   Yansırsa `hapishaneHaftalik` ve Serüven saati etkilenir.
10. **O4 "ilk kırılan sunak":** yedi sunaktan hangisi ilk olursa olsun mu, yoksa tasarımda sabit bir ilk sunak mı var
    (Haset'te "ilk sunaksa" arşiv kilidi ayrıca geçiyor)? Hapishane akışı Beyaz Şehir'deki "Büyük suç"a bağlı
    tasarlandı (`suc` alanı); sunaktan gönderimde suç kimliği ne yazılacak?
11. **O9 "Kayboldu":** tek üyenin kaybolması mı, bütün dungeon'un sonu mu? Kaybolan üye diriltilebilir mi
    (`moral_dirilt`, tapınak)?
12. **Sunak yaratığı:** Game Master'ın Serüven oturumunda canavar ekleme yolu doğrulanmadı (Serüven savaşı
    "Game Master yerine oyuncu yerleştirir"; `seruvenBattleSession` belgesi). Yaratık oda kaydında hazır mı gelmeli?
