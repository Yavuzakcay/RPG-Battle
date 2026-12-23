# CANAVAR-EFEKT-TARAMA: özgün yaratıkların eylemleri oyunda nasıl görünüyor?

Görev CANAVAR-EFEKT-TARAMA (2026-12-22, `birlesik` @ `94cdb410`). **Salt okuma:** kod, veri ve görsel değişmedi.
Satır satır liste: `CANAVAR-EFEKT-TARAMA.csv` (874 satır mevcut yaratık + 136 satır Mahşer).

> **Tarama sonrası (2026-12-22):** EFEKT-KESIM-1 (PR #200) birleşti; 33 büyü ve 20 ejderha nefesi artık kendi efektinde. Aşağıdaki sayılar `94cdb410` anına aittir, #200'den öncedir.
>
> **EFEKT-BAGLA-1 (2026-12-22):** eksiklerin çoğu depodaki efektlerle bağlandı: **A 150 → 36, B 114 → 37.** Güncel durum ve hâlâ istenen görseller **§8**'de; CSV'nin son üç sütunu satır satır gösterir. §1–§5 tarama anını anlatır.
>
> **EFEKT-KESIM-2 (2026-12-22):** kalan 11 görsel kesildi ve bağlandı: **A 36 → 0, B 37 → 0.** Güncel durum **§9**'da.

## 1. Sonuç

- Bakılan 153 özgün yaratıkta **hiçbir eylemin canavara özel efekti yok.** Oyunda canavar adına ya da yeteneğine bağlı efekt tablosu bulunmuyor. Her şey hasar türünden ya da olayın cinsinden gelen ortak efekt; "özel" görünen 65 satır, adı bir büyüyle aynı olanlar (3 kâğıt boss'un büyüleri, Misty Step, Quarry Mark).
- **A, en acil (150 satır):** eylem ya hiç çizilmiyor ya da yalnız rozet, hasar sayısı, itme tozu gibi yan izler görünüyor. Efsanevi ışın atışları, tek hedefli yıldırım, korku ve bakışlar, yutma, kazma, faz geçişi, çekme.
- **B (114 satır):** efekt var ama eylemi anlatmıyor. Bütün auralar aynı üç halka, beş nefes türü ödünç koni, su dalgası toprak patlaması, bütün çağrılar aynı portal.
- **C, isteğe bağlı (374 satır):** ısırık, pençe gibi fiziksel vuruşlar ve elementi doğru genel nefesler. Ortak efekt yetebilir.
- **Gereken yeni görsel: A 17 + B 20 = 37.** Vuruşlar da ayrılsın denirse +5, Mahşer için +3; hepsi 45.
- **Yeni görsel istemeyen iş:** A ve B'nin 264 satırından 90'ı, depodaki efektlerin bağlanmasıyla kapanır.

**Öneri:** önce yalnız bağlama turu (90 satır, görsel yok), sonra A'nın 17 görseli, sonra B'nin 20'si. C1'i ertelemek uygun.

### Yaratık ailesine göre

"Özel, Genel, Yalnız durum, Hiç" görsel gerektirebilecek satırların bugünkü hâli. "Görsel gerekmez" saf kural pasifleri (Legendary Resistance, Amphibious…) ve savaş dışı büyülerdir.

| Aile | Yaratık | Satır | Özel | Genel | Yalnız durum | Hiç | Görsel gerekmez | A | B | C |
|---|---|---|---|---|---|---|---|---|---|---|
| Mühür Ruhu | 30 | 122 | 2 | 112 | 0 | 8 | 0 | 25 | 28 | 67 |
| Kadim ve taş ejderha | 29 | 314 | 0 | 171 | 39 | 29 | 75 | 71 | 65 | 103 |
| Yeni yaratık | 35 | 189 | 1 | 111 | 14 | 11 | 52 | 36 | 15 | 85 |
| Füzyon | 46 | 129 | 0 | 90 | 0 | 0 | 39 | 0 | 0 | 90 |
| Kâğıt boss | 3 | 110 | 62 | 26 | 12 | 5 | 5 | 18 | 6 | 19 |
| Paket çağrısı | 10 | 10 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 10 |
| **Toplam** | 153 | 874 | 65 | 520 | 65 | 53 | 171 | 150 | 114 | 374 |

- **Mühür Ruhu:** 10 hat × 3 seviye (Cimbombom … Wolfgang). **Kadim ve taş ejderha:** 20 taş ejderha, Captive Dragon, Dragon of Hexonia ×2, Cosmic Phoenix ×2, Ember Egg, Ocean-Nightmare ×2, Titan of Nightmare.
- **Yeni yaratık:** lanetliler, Choir of Oblivion (Koro-yı Nisyan), Gonca-i Bükrek, sıradan düşman paketi. **Füzyon:** 46 kayıt; FUZYON-EK-4'ün dördü (Thorned Tiger, Lake Horse, Ice Lurker, Zulmet) "yeni yaratık" dosyasında durduğu için o satırda, toplam 50.
- Füzyonların hepsi yalnız fiziksel vuruş yapıyor; A ve B'de satırları yok.
- Mühür Ruhu'nda pasif listesi veride olmadığından yalnız eylemler, auralar ve Faz 2 yazıldı.

## 2. Eksik grupları

Biçimler: **ışın** 4 karelik şerit, 256 px · **zemin** 4 kare, 192 px · **aura halkası** 12 kare, 192 px · **jeton üstü** tek kare + canlandırma, 256 px · **alan**, **koni**, **mermi** bugünkü aynı tür efektlerin düzeninde. Hepsi siyah zeminli.
"Yalnız bağlama" sütunu yeni görsel istemeyen satır sayısıdır. Bir görsel iki grupta kullanılıyorsa bir kez sayıldı.

### A: hiç çizilmeyen ya da yalnız yan izi görünen

| Kod | Ne eksik | Satır | Yalnız bağlama | Yeni görsel | Bağlanacak mevcut efekt | Yaratık (örnek) |
|---|---|---|---|---|---|---|
| A1 | Efsanevi ışın atışları (motorda `rays`) | 11 | 8 | **2**: `isin-psisik` (ışın), `isin-ses` (ışın) | `isin-ates`, `isin-kuvvet`, `isin-nekrotik`, `isin-isik`, `isin-asit`, `isin-zehir`, `isin-sok`, `isin-buz` | Cimbombom, Kongark, Cerbones, Mirage ve 7 yaratık daha |
| A2 | Çizgi alan ama ışın dokusu yok | 2 | 1 | **1**: `isin-toprak` (ışın) | `isin-ses` (A1) | Gongar, Hullworm |
| A3 | Tek hedefli yıldırım ve ateş kurtarması | 7 | 7 | **0** | `gokten-yildirim` (Void için mor ton), `alan-ates` | Ocean-Nightmare, Ocean-Nightmare (Open Sea), Titan of Nightmare, Choir of Oblivion |
| A4 | Korku, bakış, feryat (hasarsız ya da tek hedef) | 15 | 3 | **2**: `alan-dehset` (alan), `goz-bakis` (jeton üstü) | — | Captive Dragon, Dragon of Hexonia, Titan of Nightmare, Gammatiny ve 7 yaratık daha |
| A5 | Mürekkep bulutu | 2 | 0 | **1**: `zemin-murekkep` (zemin) | — | Ocean-Nightmare (Open Sea), Titan of Nightmare |
| A6 | Yutma | 8 | 0 | **1**: `yutma-agiz` (jeton üstü) | — | Ocean-Nightmare (Open Sea), Titan of Nightmare, Omeganair, Omeganite ve 4 yaratık daha |
| A7 | Yer altına kazma, suya dalma, alttan çıkma | 11 | 0 | **2**: `kazma-toprak` (jeton üstü), `dalis-su` (jeton üstü) | — | Alphazar, Omegatiny, Omeganair, Omeganite ve 3 yaratık daha |
| A8 | Kalkan, kristal görünmezlik, yansıtma | 23 | 17 | **1**: `kristal-kirilma` (jeton üstü) | `kalkan-kure`, `rozet-gorunmezlik` | Dragon of Hexonia, Deltatiny, Deltanair, Deltanite ve 12 yaratık daha |
| A9 | Faz geçişi (yarı can) | 18 | 0 | **1**: `faz-patlama` (jeton üstü, tonlu) | — | Cimbombom, Kongark, Cerbones, Mirage ve 14 yaratık daha |
| A10 | Çekme, zincir, kanca | 15 | 1 | **2**: `cekim-iz` (jeton üstü, yönlü), `isin-zincir` (ışın) | — | Kongark, Mothraq, Mothcoon, Captive Dragon ve 7 yaratık daha |
| A11 | Ferman, mühür, kılık, boy değişimi, ışık söndürme | 18 | 17 | **1**: `ferman-tomar` (jeton üstü) | `iptal-muhur`, `donusum-flas`, `buyume-halka`, `zemin-kara-halka`, `isaret-zincir` | Mirage, Dragon of Hexonia, Cosmic Phoenix, Scarecrow ve 10 yaratık daha |
| A12 | Havaya yükselme | 8 | 8 | **0** | `yukselen-toz` | Deltatiny, Deltanair, Deltanite, Deltazar |
| A13 | Fırlatılan ve atılan nesne (uçan mermi yok) | 8 | 2 | **2**: `mermi-kaya` (mermi), `mermi-agir` (mermi: çapa, kütük, düşman) | `mermi-ok` | Ocean-Nightmare, Ocean-Nightmare (Open Sea), Titan of Nightmare, Moss Giant ve 3 yaratık daha |
| A14 | Mekân saldırısı (mobilyalar) | 2 | 0 | **1**: `mobilya-savrulma` (jeton üstü) | — | The Hungry Inn, The Hungry Throne |
| A15 | Deprem | 2 | 2 | **0** | `alan-toprak`, `zemin-deprem-yarigi` | Dragon of Hexonia |

### B: çizilen ama eylemi anlatmayan

| Kod | Ne eksik | Satır | Yalnız bağlama | Yeni görsel | Bağlanacak mevcut efekt | Yaratık (örnek) |
|---|---|---|---|---|---|---|
| B1 | Nefes konisi ödünç dokuyla ya da adına uymayan renkle | 32 | 0 | **6**: `koni-ses` (koni), `koni-psisik` (koni), `koni-nekrotik` (koni), `koni-kuvvet` (koni), `koni-toprak` (koni), `koni-gokkusagi` (koni) | — | Kongark, Kongilla, Cerbones, Cerbedo ve 27 yaratık daha |
| B2 | Aura hep aynı üç halkadan | 32 | 6 | **6**: `aura-kabus` (aura halkası), `aura-nota` (aura halkası), `aura-girdap` (aura halkası), `aura-muhur` (aura halkası), `aura-dehset` (aura halkası), `aura-mucevher` (aura halkası, hat rengiyle tonlu) | `zemin-bitki` | Kongark, Cerbones, Mirage, Gongar ve 22 yaratık daha |
| B3 | Yerde kalan alan yalnız renkli altıgen | 8 | 3 | **3**: `zemin-asit-gol` (zemin), `zemin-kozmik-alev` (zemin), `zemin-curuk-guverte` (zemin) | `zemin-deprem-yarigi`, `zemin-gunisigi` | Lightaur, Hydraxe, Captive Dragon, Cosmic Phoenix ve 2 yaratık daha |
| B4 | Çağırma hep aynı portalla | 9 | 5 | **2**: `cagir-kemik` (çağırma efekti), `boru-dalga` (jeton üstü) | `cagir-dogal`, `cagir-ruh`, `donusum-flas` | Cerbones, Mirage, Orc Hornblower, Bone Keeper ve 5 yaratık daha |
| B5 | Süpürme, kanat, kuyruk alanı | 24 | 4 | **1**: `supurme-yay` (alan) | `alan-ruzgar` | Cimbombom, Kongark, Cerbones, Mirage ve 19 yaratık daha |
| B6 | Su dalgası toprak patlamasıyla | 6 | 6 | **0** | `alan-su` | Ocean-Nightmare, Ocean-Nightmare (Open Sea), Alphatiny, Alphanair ve 2 yaratık daha |
| B7 | Yeniden doğuş | 3 | 0 | **2**: `supernova` (alan), `yumurta-catlama` (jeton üstü) | — | Cosmic Phoenix, Ember Egg |

B1'in altı konisi yerine tek nötr duman konisi, ses konisi ve gökkuşağı konisi çizilip ötekiler renklendirilirse görsel sayısı 6'dan 3'e iner.

### C: ortak efektle yetinilebilecekler

| Kod | Ne eksik | Satır | Yalnız bağlama | Yeni görsel | Bağlanacak mevcut efekt | Yaratık (örnek) |
|---|---|---|---|---|---|---|
| C1 | Fiziksel vuruş: üç ortak darbe | 294 | 23 | **5**: `vurus-isirik` (jeton üstü), `vurus-pence` (jeton üstü), `vurus-kuyruk` (jeton üstü; gövde ve yumruk da), `vurus-dokunac` (jeton üstü), `vurus-boynuz` (jeton üstü) | — | Cimbombom, Cim, Cimbom, Kongark ve 140 yaratık daha |
| C2 | Elementi doğru genel efekt (nefes, alan, vuruş, ışınlanma, koruma) | 76 | 76 | **0** | — | Cimbombom, Cimbom, Kongark, Cerbones ve 41 yaratık daha |
| C3 | Can emme | 4 | 4 | **0** | `emme-akis` | Cosmic Phoenix, Leech Mother, Spelltoad |

C1 ve C2'de "yalnız bağlama", ortak efektin yeterli sayıldığı satırları da içerir.

## 3. Yanlış izlenim verenler

- **Aura of Dread** (Cursed Oathbreaker), Pit Fiend'in Fear Aura'sı ve Hezrou'nun Stench'i **altın** halkayla, yani dost aurası gibi çiziliyor. Hasar türü ve `enemies` işareti olmayan her aura altına düşüyor (`aura.varsayilan`).
- Gamma'nın iyileştirme engeli aurası da altın.
- Omega'nın kızıl dumanı, rengi kaydırılmış yeşil zehir konisiyle; Gongar'ın çan kükremesi ve Alfa'nın mavi yıldırımı buz konisiyle çiziliyor.
- Omega'nın sığ kazması dost koruma efekti (`koruma-ruh`) gösteriyor.
- Çekme, itmeyle aynı toz efektini kullanıyor; yönü okunmuyor.
- Stormer'ın Chain Lightning'i, aynı adlı büyünün efektini almıyor.

## 4. Mahşer kadrosu (planlanan)

Kaynak: `docs/MAHSER-KADRO-TASARIM.md` §6 ve `MAHSER-KADRO-TASLAK.xlsx` ("Kadro", "İmza silahları", "Zırh"). Bu özellikler henüz oyunda yok; "şu anki motorda görünen" sütunu, aynı tür olayın bugün nasıl çizildiğine göre **tahmindir**.

- Plandaki 39 satırın **7'si** mevcut efektle karşılanıyor, **21'i** yalnız bağlama istiyor, **11'i** yeni görsel istiyor.
- Bu 11'in 9'u yukarıdaki A ve B görselleriyle kapanır (`isin-zincir`, `cekim-iz`, `kristal-kirilma`, `alan-dehset`, `goz-bakis`, `aura-nota`, `aura-dehset`).
- **Yalnız Mahşer için 3 yeni görsel (M):** `mermi-silah` (dönen ışıklı silah izi; meleklerin 120 ft fırlatması, yedi silahta ortak, tonlu; bu silahların tabloda "bağlama yeter" yazan ek etkileri bundan ayrıdır), `aura-uyku` (Atalet), `goz-tavus` (Yalın'ın tavus gözleri).
- AC, hız ve avantaj okları (`ok-ac-eksi`, `ok-hiz-eksi`, `ok-avantaj`, `ok-dezavantaj`) hazır, ama bugün yalnız büyü adına bağlı rozetlerde kullanılıyor. Silah etkilerine ayrıca bağlanmalı.

### İmza silahları, Elmas Kabuk, Kutsal Silah, imza özellikleri

| Kayıt | Özellik ve etki | Tür | Şu anki motorda görünen | Durum | Gereken efekt |
|---|---|---|---|---|---|
| Hodbin | Taç Kıran: radiant ek hasar, Prone | imza silahı | prone jeton filtresi + darbe-kesik | hayır (karşılanıyor) | isteğe bağlı bağlama: alan-isik |
| Haris | Kesesiz: necrotic, fırlatılır, elindekini düşürtür | imza silahı | darbe-delme; düşen eşya haritada simgeyle | evet, bağlama yeter | mermi: ruh-hancer (mor ton) |
| Hasid | Yeşil Göz: psychic, bir tur can kazanamaz | imza silahı | darbe-delme; genel rozet | evet, bağlama yeter | goz-nabiz (yeşil ton) |
| Gazab | Kızıl Boynuz: fire, 10 ft itme | imza silahı | darbe-kesik + itme-toz | hayır (karşılanıyor) | — |
| Atalet | Ninni Çanı: thunder, hız −10 ft | imza silahı | darbe-ezme; genel rozet | evet, bağlama yeter | alan-ses (küçük) + ok hiz-eksi rozeti |
| Semiz | Kasap Çengeli: acid, 10 ft çekme | imza silahı | darbe-delme + itme-toz (yönü ters okunur) | evet, yeni görsel | isin-zincir (A10) |
| Fettan | Kızıl Tüy: psychic, Charmed | imza silahı | darbe-kesik + durum döngüsü charmed | hayır (karşılanıyor) | isteğe bağlı bağlama: rozet-buyulenme |
| Cebin | Kaçak Zıpkın: force, 60/180 ft, 10 ft geri çekilme | imza silahı | darbe-delme; mermi yok | evet, bağlama yeter | mermi-ok (mavi ton) + yukselen-toz |
| Cebin | Elmas Kabuk: eşik 10, B/P/S yarı (PR2) | pasif | hiçbir efekt; hasar notu günlükte | evet, yeni görsel | kristal-kirilma (A8, elmas ton) + isaret run-kalkan rozeti |
| Yalın | Toprak Asası: radiant, sonraki saldırı dezavantajlı | imza silahı | darbe-ezme; genel rozet | evet, bağlama yeter | ok dezavantaj rozeti; fırlatmada mermi-silah (M) |
| Armağan | Pınar Yayı: radiant, en yaralı dost 10 can | imza silahı | darbe-delme + iyilestir-kucuk | evet, bağlama yeter | mermi-ok (altın ton) + emme-akis (dosta) |
| Candan | Yakamoz Orağı: cold + radiant, hedef parlar, saldırılar avantajlı | imza silahı | darbe-kesik; genel rozet | evet, bağlama yeter | konturBuyu (Faerie Fire konturu) + ok avantaj rozeti; fırlatmada mermi-silah (M) |
| Rafet | Şefkat Eli: radiant, tepki yok, bayıltır | imza silahı | darbe-ezme; genel rozet | evet, bağlama yeter | rozet-sersem; bayıltmada rozet-uyku; fırlatmada mermi-silah (M) |
| Mahir | Şafak Çekici: fire, AC −2 | imza silahı | darbe-ezme; genel rozet | evet, bağlama yeter | ok ac-eksi rozeti + silah-kivilcim; fırlatmada mermi-silah (M) |
| Mutedil | Medcezir Mızrağı: cold + radiant, 10 ft itme ya da çekme | imza silahı | darbe-delme + itme-toz | evet, yeni görsel | çekmede cekim-iz (A10), isteğe bağlı su-dalga; fırlatmada mermi-silah (M) |
| Duru | Kar Yemini: cold + radiant, hız yarıya | imza silahı | darbe-kesik; genel rozet | evet, bağlama yeter | ok hiz-eksi rozeti + zaman-kadran (Slow), fırlatmada mermi-silah (M) |
| Duru | Kutsal Silah (Sacred Weapon): isabet bonusu, 20 ft ışık | sınıf özelliği | yalnız ışık katmanı ve ✦ rozet; dökümde efekt yok | evet, bağlama yeter | silah-kilic (altın ton) |
| Yavuz | Serdengeçti Yatağanı: fire + radiant, aynı hedefe avantaj | imza silahı | darbe-kesik; genel rozet | evet, bağlama yeter | isaret capraz-kilic + ok avantaj rozeti; fırlatmada mermi-silah (M) |
| Hodbin | Kükreyen Gurur: 30 ft kükreme, Frightened | imza özellik (öneri) | durum döngüsü frightened | evet, yeni görsel | alan-dehset (A4) |
| Haris | Parlayanı Kap: geçici can çalar | imza özellik (öneri) | koruma-kutsama | evet, bağlama yeter | emme-akis |
| Hasid | Kem Göz: hedef işareti, avantaj | imza özellik (öneri) | genel rozet | evet, yeni görsel | goz-bakis (A4) |
| Gazab | Boynuz Hücumu: 15 ft itme, Prone | imza özellik (öneri) | itme-toz + prone filtresi | hayır (karşılanıyor) | isteğe bağlı vurus-boynuz (C1) |
| Atalet | Ağır Uyku Havası: 20 ft aura: yavaşlatma, tepki yok | imza özellik (öneri) | aura-kirmizi | evet, yeni görsel | aura-uyku (M) |
| Semiz | Doymaz: ısırıktan can kazanır | imza özellik (öneri) | iyilestir-kucuk | evet, bağlama yeter | emme-akis |
| Fettan | Siren Ezgisi: 20 ft yaklaştırma, Charmed | imza özellik (öneri) | durum döngüsü charmed | evet, yeni görsel | aura-nota (B2) + cekim-iz (A10) |
| Cebin | Zırhına Kapan: hasar yarı, 30 ft yuvarlanma | imza özellik (öneri) | koruma-ruh | evet, bağlama yeter | kalkan-kure + yukselen-toz |
| Yalın | Bin Göz: 30 ft, Blinded | imza özellik (öneri) | blinded jeton filtresi | evet, yeni görsel | goz-tavus (M) |
| Armağan | Meyve Payı: dosta 20 geçici can, zehir biter | imza özellik (öneri) | koruma-kutsama + iyilestir | hayır (karşılanıyor) | — |
| Candan | Kurtaran Dalga: dostu 30 ft çeker, 20 geçici can | imza özellik (öneri) | itme-toz + koruma-kutsama | evet, yeni görsel | cekim-iz (A10) + su-dalga |
| Rafet | Gazel Sıçrayışı: 30 ft sıçrama | imza özellik (öneri) | hareket çizimi; dostta koruma-kutsama | evet, bağlama yeter | yukselen-toz |
| Mahir | Keskin Gözlem: 120 ft: gizlenme ve yanılsama işlemez | imza özellik (öneri) | hiçbir efekt | evet, bağlama yeter | goz-nabiz (altın ton) |
| Mutedil | Sarsılmaz: Prone ve itme yok | imza özellik (öneri) | hiçbir efekt | evet, bağlama yeter | koruma-kalkan (denendiğinde) |
| Duru | Kanat Siperi: tepkiyle hasar yarı | imza özellik (öneri) | hiçbir efekt | evet, bağlama yeter | kanat-melek + koruma-kalkan |
| Yavuz | Cesaret Kükremesi: korkuyu kaldırır, 15 geçici can | imza özellik (öneri) | koruma-kutsama | evet, bağlama yeter | alan-isik |
| 8 iblis | Fear Aura (Pit Fiend tabanı): 20 ft Frightened | taban aurası | aura-altin (korku aurası altın çiziliyor) | evet, yeni görsel | aura-dehset (B2) |
| 8 iblis | Bite, Devilish Claw, Hellfire Spellcasting (Pit Fiend tabanı): poison, necrotic; Fireball vb. | taban saldırısı | darbe-delme, darbe-buyu (mor), Fireball alan-fireball | hayır (karşılanıyor) | — |
| 8 melek | Radiant Teleport (Solar tabanı): ışınlanma | taban efsanevi eylemi | isinlan-cikis/giris | hayır (karşılanıyor) | isteğe bağlı bağlama: alan-isik (varışta) |
| 8 melek | Slaying Bow (Solar tabanı): kurtarma ya da ölüm | taban saldırısı | hiçbir efekt | evet, bağlama yeter | mermi-ok (altın ton) |
| 8 melek | Blinding Gaze (Solar tabanı): Blinded | taban efsanevi eylemi | blinded jeton filtresi | evet, yeni görsel | goz-bakis (A4) |

İmza özellikleri xlsx'te **öneri** durumunda; onaylanmazsa satırları düşer. "8 iblis" ve "8 melek" satırları ortak canavar tabanından (Pit Fiend, Solar) gelir.

### Refakatçiler ve hayvan yoldaşlar: boşluklar

43 SRD yaratığının eylemleri motorda oynatıldı; 71 satır karşılanıyor (CSV'de). Karşılanmayan 26 satır:

| Refakatçi / hayvan (kimin) | Eylem | Şu an | Durum | Gereken efekt |
|---|---|---|---|---|
| Dretch (Semiz) | Fetid Cloud | yalnız durum ikonu: durum döngüsü poison (efekt-sprites.json) | evet, bağlama yeter | alan-zehir |
| Harpy (Fettan (hayvan)) | Luring Song | yalnız durum ikonu: durum döngüsü incapacitated (efekt-sprites.json), durum döngüsü charmed (efekt-sprites.json) | evet, yeni görsel | aura-nota (B2) |
| Quasit (Haris) | Scare | yalnız durum ikonu: durum döngüsü frightened (efekt-sprites.json) | evet, yeni görsel | goz-bakis (A4) |
| Nightmare (Atalet) | Ethereal Stride | yalnız durum ikonu: yalnız genel rozet ✦ (effectsView.ts) | evet, bağlama yeter | isinlan-sis |
| Incubus (Hasid) | Nightmare | hiçbir efekt (yalnız hasar sayısı ve günlük) | evet, bağlama yeter | rozet-uyku |
| Succubus (Fettan) | Draining Kiss | hiçbir efekt (yalnız hasar sayısı ve günlük) | evet, bağlama yeter | emme-akis |
| Bulette (Cebin (hayvan)) | Deadly Leap | yalnız durum ikonu: jeton filtresi prone (statusFx.ts) | evet, bağlama yeter | alan-toprak + yukselen-toz |
| Vrock (Gazab) | Spores | yalnız durum ikonu: durum döngüsü poison (efekt-sprites.json) | evet, bağlama yeter | zemin-spor |
| Oni (Atalet) | Nightmare Ray | genel efekt: darbe-buyu (efekt-baglama.json darbe.varsayilan + darbeTon), durum döngüsü frightened (efekt-sprites.json) | evet, yeni görsel | isin-psisik (A1) |
| Chain Devil (Fettan) | Conjure Infernal Chain | yalnız durum ikonu: durum döngüsü restrained (efekt-sprites.json) | evet, yeni görsel | isin-zincir (A10) |
| Spirit Naga (Hasid) | Necrotic Ray | genel efekt: darbe-buyu (efekt-baglama.json darbe.varsayilan + darbeTon) | evet, bağlama yeter | isin-nekrotik |
| Guardian Naga (Duru) | Poisonous Spittle | yalnız durum ikonu: jeton filtresi blinded (statusFx.ts) | evet, bağlama yeter | isin-zehir-puskurtme |
| Horned Devil (Gazab) | Hurl Flame | genel efekt: darbe-buyu (efekt-baglama.json darbe.varsayilan + darbeTon) | evet, bağlama yeter | mermi-kure (ateş ton) |
| Horned Devil (Gazab) | Infernal Tail | yalnız durum ikonu: yalnız genel rozet ✦ (effectsView.ts) | evet, bağlama yeter | darbe-delme |
| Barbed Devil (Cebin) | Hurl Flame | genel efekt: darbe-buyu (efekt-baglama.json darbe.varsayilan + darbeTon) | evet, bağlama yeter | mermi-kure (ateş ton) |
| Sphinx of Lore (Mutedil) | Weight of Years | yalnız durum ikonu: jeton filtresi exhaustion (statusFx.ts) | evet, bağlama yeter | zaman-kumsaati |
| Sphinx of Valor (Yavuz) | First Roar | yalnız durum ikonu: durum döngüsü frightened (efekt-sprites.json) | evet, yeni görsel | alan-dehset (A4) |
| Sphinx of Valor (Yavuz) | Second Roar | motorda tetiklenmedi | evet, yeni görsel | alan-dehset (A4) |
| Sphinx of Valor (Yavuz) | Third Roar | motorda tetiklenmedi | evet, bağlama yeter | alan-ses (motorda tetiklenmedi) |
| Sphinx of Valor (Yavuz) | Weight of Years | yalnız durum ikonu: jeton filtresi exhaustion (statusFx.ts) | evet, bağlama yeter | zaman-kumsaati |
| Erinyes (Hodbin, Fettan) | Entangling Rope | yalnız durum ikonu: durum döngüsü restrained (efekt-sprites.json) | evet, yeni görsel | isin-zincir (A10) |
| Lamia (Hodbin) | Corrupting Touch | yalnız durum ikonu: durum döngüsü charmed (efekt-sprites.json), durum döngüsü poison (efekt-sprites.json) | evet, bağlama yeter | darbe-buyu (pembe ton) |
| Glabrezu (Haris) | Pummel | hiçbir efekt (yalnız hasar sayısı ve günlük) | evet, bağlama yeter | darbe-ezme |
| Couatl (Candan, Mahir, Mutedil, Yavuz) | Constrict | yalnız durum ikonu: durum döngüsü restrained (efekt-sprites.json), durum döngüsü grappled (efekt-sprites.json) | evet, bağlama yeter | darbe-ezme |
| Chain Devil (Fettan) | Unnerving Gaze | yalnız durum ikonu: durum döngüsü frightened (veriden) | evet, yeni görsel | goz-bakis (A4) |
| Hezrou (Semiz) | Stench | genel efekt: aura-altin (efekt-baglama.json aura.varsayilan) | evet, bağlama yeter | zemin-spor |

Melek hayvanları yalnız kafa şekli olduğu için efekt satırı yok.

## 5. Yöntem ve sınırlar

- 140 katalog canavarı ve 3 kâğıt boss'un her saldırısı, yeteneği, efsanevi eylemi, silahı, aurası ve faz geçişi gerçek savaş motorunda oynatıldı. Çıkan olaylar oyunun kendi efekt planlayıcısından (`src/ui/fx/fxPlan.ts` `fxShots`, `groundFx`; `src/ui/statusFx.ts`; `src/ui/damageFloats.ts`) geçirildi. Ekranda gözle bakılmadı.
- Motorda oynatılmayan satırlar: pasifler ve özel kancalar olay üreten koddan okundu; "(veriden)" yazanlar (paket çağrıları, kâğıt boss eşyaları, Ten Seals Burst) yalnız veriden çıkarıldı.
- Efekt kaynağı her satırda dosya ve anahtarla yazılı (`data/efekt-baglama.json`, `data/efekt-sprites.json`, `data/sprite-esleme.json`).
- "Gereken efekt" sütunu öneridir; adlar taslaktır.

## 6. Kapsam dışı ve belirsiz

- **Güncelleme (kullanıcı, 2026-12-22):** Kara Malek kâğıt düşman olarak kuruluyor (KARA-MALEK-KAGIT), Cuggul kayıtları yazılıyor (CUGGUL-KAYIT). "Mantar boss" ayrı bir yaratık değil: her biyom Cuggul'unun 4. hâli (`cuggul-<biyom>-boss`). Kayıtlar gelince bu yaratıklar ayrıca taranmalı.
- **Görseli olup savaş kaydı olmayanlar** (eylemi yok, taranamaz): Kara Malek, Cuggul kabileleri (8 × 4 + 4), sunak hayvanları, `iblis-*` ve `melek-*` boss görselleri (Mahşer kadrosu, §4), Dragonborn ara formları.
- **Taş ejderha yumurtaları:** yalnız veri, savaş kaydı yok. Ember Egg'in kaydı var, saldırısı yok.
- **Kraken** SRD kaydıdır, kapsam dışı; özgün karşılığı Ocean-Nightmare tarandı.
- **"Mantar boss":** tarama sırasında bu adla savaş kaydı yoktu (yukarıdaki güncellemeye bakın). Mantar Zombisi (paket çağrısı) tarandı.

## 7. Yolda bulunan hata (sonradan düzeltildi)

**MESAFE-GOVDE-3FT (PR #197, kural sürümü 165) ile düzeltildi ve birleşti.** Tarama anındaki durum:

3 ft'lik (v2) haritalarda Huge yaratığın yanına çağırma yeteneği hiç çalışmıyor: Bone Keeper *Raise the Bones*, Leech Mother *Release the Brood*, Walking Grove *Release the Birds*. `src/battle/monsterAbilities.ts` `summonEvents` boş yeri yalnız yaratığın merkez altıgeninin çevresinde arıyor, orası gövdenin kendisiyle dolu. Çok altıgen kapalıyken çalışıyor.

## 8. EFEKT-BAGLA-1 sonrası (2026-12-22)

Yalnız bağlama: yeni görsel üretilmedi, kural değişmedi. Bağlamalar `data/canavar-efekt.json`, çizim `src/ui/fx/monsterFx.ts`. Her bağlama gerçek motorda en az bir kez çizdirildi (`data/canavar-efekt-dogrulama.json`, 142/142). 12 örnek: `EFEKT-BAGLA-1/kontak.jpg`.

| | Tarama | #200 ile kapanan | Bağlamayla kapanan | Kalan |
|---|---|---|---|---|
| **A** | 150 | 2 | 112 | **36** |
| **B** | 114 | 20 | 57 | **37** |

- **#200 ile kapananlar:** taş ejderhaların 20 nefesi (ses, psişik ve gaz dahil), Mora'nın Eyebite ve Hideous Laughter büyüleri.
- **A'da artık hiç çizilmeyen satır yok.** Kalan 36 satırda en yakın efekt çiziliyor, ama eylemi tam anlatmıyor.
- Sigma'nın Attribute 20 halkası EFEKT-KESIM-1b (#202) kararıyla çizilmiyor; satırları kapandı sayıldı.
- **B'de kalan 37:** 19 süpürme (toprak patlaması), 18 aura (rengi doğru, şekli ortak halka).
- Refakatçi ve hayvanların A ve B'deki 20 satırının 17'si kapandı. Mahşer'in ortak tabanından gelen Slaying Bow ve Blinding Gaze de kapandı; ötekiler özellikleri oyuna girince bağlanacak.

**Aura rengi:** renk artık yaratığın adına değil auranın etkisine bağlı. Düşmana hasar, korku, zayıflatma ya da engel veren aura kırmızı (hasar türünün kendi rengi varsa o), içeri çeken aura girdap, dosta yarayan aura altın. Cursed Oathbreaker, Gamma'nın iyileştirme engeli ve Pit Fiend'in Fear Aura'sı düzeldi; Pit Fiend tabanlı Mahşer iblisleri aynı kuraldan kırmızı alıyor (testte denetleniyor). §3'teki öteki yanlış izlenimler de düzeldi.

### Hâlâ yeni görsel isteyenler (EFEKT-KESIM-2 ile kapandı, §9)

Taramadaki 40 öneriden 11'i kaldı. Hepsi 6 kare, siyah zemin.

| Görsel | Grup | Tür | Kapattığı satır | Sayfa | Bugün çizilen |
|---|---|---|---|---|---|
| `supurme-yay` | B5 | alan | 19: kuyruk, gövde, zincir süpürmeleri (Mühür Ruhu 8, taş ejderha 8, Chained Colossus, Tarvok 2) | 2 | `alan-toprak` |
| `faz-patlama` | A9 | jeton | 18: bütün yarı can geçişleri (tonlanabilir çizilsin) | 1 | `donusum-flas` |
| `aura-dehset` | B2 | aura | 16 + 8 iblisin Fear Aura'sı: korku, zayıflatma, engel auraları | 2 | `aura-kirmizi` (alevli halka) |
| `yutma-agiz` | A6 | jeton | 8: Swallow, Abyssal Swallow | 1 | `zemin-girdap` |
| `isin-zincir` | A10 | ışın | 6 + 3: Hook, Hook Chain, Chain ×2, Zincirli Mermi, Boğucu Kıskaç; Chain Devil, Erinyes, Semiz | 2 | kesik çizgi |
| `mermi-kaya` | A13 | mermi | 3: Log Throw, Anchor Fling, Boulder Throw | 1 | `mermi-kure` (toprak ton) |
| `aura-nota` | B2 | aura | 2 + 2: Çan Sarsıntısı, Song of Oblivion; Harpy, Fettan | 2 | `aura-kirmizi` |
| `ferman-tomar` | A11 | jeton | 1: Edict | 1 | `rozet-tutma` |
| `mermi-silah` | Mahşer | mermi | 7 melek silahının fırlatması (tonlanabilir çizilsin) | 1 | henüz oyunda yok |
| `aura-uyku` | Mahşer | aura | 1: Atalet, Ağır Uyku Havası | 2 | henüz oyunda yok |
| `goz-tavus` | Mahşer | jeton | 1: Yalın, Bin Göz | 1 | henüz oyunda yok |

- **Sayfa 1, jeton ve mermi:** 6 satır × 6 kare, kare 192 px (1152 × 1152): `faz-patlama`, `yutma-agiz`, `ferman-tomar`, `goz-tavus`, `mermi-kaya`, `mermi-silah`.
- **Sayfa 2, alan, aura ve ışın:** 5 satır × 6 kare, kare 256 px (1536 × 1280): `supurme-yay`, `aura-dehset`, `aura-nota`, `aura-uyku`, `isin-zincir`.
- **Listeden düşenler:** taramanın öteki 29 önerisini depodaki bir efekt ya da onun tonu yeterince karşılıyor (ör. bakış için `eyebite`, korku alanı için `circle-of-death`, psişik ve ses ışını için tonlu `isin-isik`, mürekkep için koyu tonlu `stinking-cloud`). `aura-kabus` ve `aura-mucevher`, `aura-dehset` ile birleşti.
- C1'in beş vuruş görseli (ısırık, pençe, kuyruk, dokunaç, boynuz) hâlâ isteğe bağlı, bu listede yok.

## 9. EFEKT-KESIM-2 sonrası (2026-12-22)

§8'in 11 görseli iki ham sayfadan kesildi ve bağlandı; ek olarak Anka'nın iki efekti ve sekiz nefes şeridi (altı ejder, iki Anka). Kural değişmedi. Görüntü: `EFEKT-KESIM-2/kontak.jpg`.

| | §8'de kalan | Kapanan | Kalan |
|---|---|---|---|
| **A** | 36 | 36 | **0** |
| **B** | 37 | 37 | **0** |

Refakatçi ve hayvan satırları (Harpy, Chain Devil, Erinyes) ile Pit Fiend tabanının Fear Aura'sı da kapandı. CSV'de yeni görsel isteyen satır kalmadı.

| Görsel | Bağlandığı yer |
|---|---|
| `faz-patlama` | bütün yarı can geçişleri (18); rengi fazın hasar türünden, yoksa yaratığın nefesinden; türü olmayanda kızıl |
| `yutma-agiz` | bütün yutmalar (8) |
| `mermi-kaya` | Log Throw, Anchor Fling, Boulder Throw |
| `ferman-tomar` | Edict ilanı ve cezası |
| `isin-zincir` | Hook, Hook Chain, Chain ×2, Zincirli Mermi, Boğucu Kıskaç, Conjure Infernal Chain, Entangling Rope (ip tonu), Kasap Çengeli |
| `supurme-yay` | 19 süpürme; yay ilk hedefe döner |
| `aura-dehset` | canavarın zararlı aurası; hasar türünün kendi rengi varsa (ateş, soğuk, nekrotik) o kalır |
| `aura-nota` | Çan Sarsıntısı, Song of Oblivion, Harpy'nin Luring Song'u |
| `mermi-silah` | yedi melek silahının fırlatması, silah başına ton |
| `isin-kozmik-alev` | Cosmic Phoenix Celestial Glide (yerdeki alev alanları eski hâlinde) |
| `alan-supernova` | Ember Wing Flap ve Anka'nın 0 can patlaması |
| `ejder-isin-hexonia`, `ejder-nefes-hexonia` | Dragon of Hexonia (a, b) Judgment Breath: çizgi / koni |
| `ejder-isin-tutsak`, `ejder-nefes-tutsak` | Captive Dragon Continent Roar Breath: çizgi / koni |
| `ejder-isin-muhur`, `ejder-nefes-muhur` | Dragon of Hexonia (a, b) Ten Seals Breath: çizgi / koni |
| `anka-isin`, `anka-nefes` | Cosmic Phoenix (iki kaydı) Star Flame Breath: çizgi / koni |
| `aura-uyku`, `goz-tavus` | tabloda hazır (`canavar-efekt.json` `hazir`); Atalet ve Yalın'ın özellikleri henüz oyunda yok |

- **Mahşer:** imza silahları oyunda (`data/imza-silahlari.json`), bu yüzden fırlatmalar ve Kasap Çengeli şimdiden bağlı; bossun kaydı gelince kendiliğinden görünür. Hodbin ve Yavuz PR #205 ile oyunda: Hodbin'de `aura-dehset`, Yavuz'un yatağan fırlatmasında `mermi-silah` kendi kayıtlarıyla motorda doğrulandı. İmza özellikleri (Kükreyen Gurur, Cesaret Kükremesi) henüz oyunda değil. Fettan'ın Siren Ezgisi de `hazir` tablosunda (`aura-nota`).
- **Kırmızı halkada bilerek kalanlar:** Lightaur'un Kör Güneş'i ve Cosmic Phoenix'in ışık halesi (dehşet değil, kör eden ışık).
- **Eylem bekleyenler:** iki kipli nefesler (Judgment, Ten Seals, Continent Roar ve Star Flame Breath; ışın + koni) NEFES-IKI-KIP (#212) ile oyunda; 11 satırın hepsi gerçek eylemle doğrulandı, kontakta da gerçek eylemle çizildi. **Yaratık bekleniyor** (yalnız `hazir` tablosu): Atalet / Ağır Uyku Havası (`aura-uyku`), Yalın / Bin Göz (`goz-tavus`), Fettan / Siren Ezgisi (`aura-nota`; efektin kendisi başka yaratıklarda oyunda). Atalet ve Fettan kâğıtları #221 ile oyunda, ama bu iki imza gücü henüz yok (ikisi de `aura-dehset` çizer); Yalın henüz yok. Güçler oyuna girince satırlar ilgili tabloya taşınır ve `npx vite-node scripts/canavar-efekt-dogrula.ts` yeniden koşulur.
- **Doğrulama:** `data/canavar-efekt-dogrulama.json` 179 bağlama motorda, 3 bekleyen, 0 başarısız. Ayrıca CSV'de bekleyen, oyunda olan 77 satırın 72'si kendi yaratığıyla tek tek oynatıldı; kalan 5'i (Edict, üç eşya eylemi, Pit Fiend tabanı) kendi sahnesiyle doğrulandı.
