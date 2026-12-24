# Özgün yaratıklar: kayıt envanteri ve tasarım planı

**Görev:** OZGUN-CANAVAR-KAYIT-PLAN (2026-12-22). Kaynak: `origin/birlesik` `98ec4246`, kural sürümü 164. **Hiçbir kayıt, veri ya da kod değişmedi.** Cuggul kayıtları sonradan yapıldı: `CUGGUL-KAYIT.md`.
Satır satır tablo: `OZGUN-CANAVAR-KAYIT-PLAN.csv` (194 satır; CR, AC, can ve saldırılar JSON'dan betikle okundu). ⚠ = kullanıcı kararı ya da yorum.
Mahşer kadrosu (yedi iblis, sunak hayvanları, melekler) kapsam dışı.

## 1. Sonuç

- **Taş ejderhalarında eksik yok.** Beş hattın dört evresi, yirmi kaydın hepsi var.
- **Mühür Ruhlarında eksik yok.** On soyun üç formu, otuz kaydın hepsi var; on son formun efsanevi eylemi ve ikinci fazı da var.
- **Malek (7 hâl) canavar kaydı olmayacak.** Kullanıcı kararı: kâğıt düşman, bkz. KARA-MALEK-KAGIT (§5).
- **Cuggul: 32 kayıt öneriliyor** (8 kabile × 4 evre). Görselleri kesilmiş ve depoda. Nur Cuggulu'nun kaydı olmayacak (kullanıcı kararı).
- **Kırık Yeminliler (3) ve Zebercet (2 hâl):** kayıtları yok, bu bilgisayarda görselleri de bulunamadı. Şimdilik yapılmayacak.
- Önerilen her kayıt bir SRD canavarının AC, can ve CR değerlerini kullanır; sıfırdan stat bloğu yok.
- **Ayrı bir açık:** Mühür Ruhları, taş ejderhaları ve Kadimler (59 kayıt) Game Master'ın düşman seçicisinde görünmüyor.
  Oyunda yalnız Boss Atölyesi'nde şablon olarak seçilip kopyalanınca savaşa giriyorlar; Serüven'de de yoklar.

## 2. Envanter: kaydı olanlar

| Grup | Kayıt | CR aralığı | Dosya | Game Master seçicisi |
|---|---|---|---|---|
| Mühür Ruhları | 30 (10 soy × 3) | 2–27 | `data/bosslar-muhur.json` | yok (yalnız Boss Atölyesi şablonu) |
| Taş ejderhaları | 20 (5 hat × 4) | 7–30 | `data/canavarlar-kadim.json` | yok (yalnız Boss Atölyesi şablonu) |
| Kadimler | 9 (2'si gizli savaş varyantı) | 0–40 | `data/canavarlar-kadim.json` | yok (yalnız Boss Atölyesi şablonu) |
| Kıtanın yaratıkları (Lanetliler, Gonca-i Bükrek, Koro-yı Nisyan…) | 35 | 1–27 | `data/canavarlar-yeni.json` | var |
| Füzyon hayvanlar | 46 | 0–7 | `data/canavarlar-fuzyon.json` | var |
| Kâğıt bosslar: Hex, Tarvok, Mora | 3 | kâğıttan hesaplanır | `data/kagit-dusmanlar.json` | karakter olarak ("kâğıt düşman") |

Hepsi bulutta (`origin/birlesik`). Birleşmemiş dallarda Malek ya da Cuggul kaydı yok.

### Taş ejderhaları (CR / can)

Can ve CSV'deki AC savaştaki değerdir: güncel kural sürümünün denge katmanı (`data/gem-tam3.json`) kayıttakini değiştirir.

| Hat | Yavru | Genç | Yetişkin | Kadim |
|---|---|---|---|---|
| Alfa | Alphatiny 7 / 183 | Alphanair 14 / 220 | Alphanite 21 / 473 | Alphazar 29 / 836 |
| Omega | Omegatiny 10 / 134 | Omeganair 16 / 276 | Omeganite 22 / 378 | Omegazar 27 / 766 |
| Delta | Deltatiny 10 / 142 | Deltanair 17 / 213 | Deltanite 20 / 285 | Deltazar 28 / 544 |
| Sigma | Sigmatiny 9 / 127 | Sigmanair 15 / 241 | Sigmanite 22 / 357 | Sigmazar 26 / 497 |
| Gamma | Gammatiny 11 / 167 | Gammanair 19 / 276 | Gammanite 20 / 335 | Gammazar 30 / 662 |

### Mühür Ruhları (CR / can)

| Soy | 1. form | 2. form | 3. form (boss) |
|---|---|---|---|
| Ateş | Cim 3 / 75 | Cimbom 14 / 200 | Cimbombom 24 / 525 |
| Kuvvet | Kongcuk 3 / 75 | Kongilla 13 / 190 | Kongark 21 / 378 |
| Nekrotik | Cerbit 3 / 75 | Cerbedo 13 / 190 | Cerbones 23 / 473 |
| Psişik | Mirit 3 / 75 | Mirath 13 / 190 | Mirage 24 / 525 |
| Gök gürültüsü | Twinkle 3 / 75 | Gongi 13 / 190 | Gongar 27 / 613 |
| Radiant | Lumbo 3 / 75 | Lighty 13 / 190 | Lightaur 19 / 307 |
| Asit | Hydrop 2 / 60 | Hydras 12 / 186 | Hydraxe 23 / 473 |
| Zehir | Sporlet 2 / 60 | Mothcoon 12 / 186 | Mothraq 25 / 555 |
| Yıldırım | Sparkle 2 / 60 | Thunderse 12 / 186 | Stormer 25 / 555 |
| Soğuk | Doggie 2 / 60 | Wolfie 12 / 186 | Wolfgang 24 / 525 |

## 3. Envanter: kaydı olmayanlar

| Yaratık | Elde ne var | Öneri |
|---|---|---|
| Malek, 7 hâl | kesilmiş görsel (`public/boss/kara-malek*.webp`) | kayıt yok: kâğıt düşman (§5) |
| Cuggul, 8 kabile × 4 evre | kesilmiş görsel (`public/boss/cuggul-*.webp`) | 32 kayıt (§6), onay bekliyor |
| Nur Cuggulu, 4 evre | kesilmiş görsel (`public/boss/cuggul-light-*.webp`) | kayıt yok (kullanıcı kararı) |
| Kırık Yeminliler: Ahid Bozan, İnfazcı, Kara Komutan | yalnız metin | sonra: 3 kayıt, önce görsel (§7) |
| Zebercet: normal ve dönüşmüş | yalnız metin; belge "görsel tamam" diyor, dosya adıyla bulunamadı | sonra: 2 kayıt (§7) |
| Genel ölüler: 10 halk × kadın/erkek | 20 ham görsel, yalnız bu bilgisayarda (`assets-ham/seruven-yoldaslar/olu-sablon/`) | yeni kayıt değil: SRD Zombie'ye 20 görünüm |
| Lanetliler ve dönüşmüşler: Dunganga, Muhterem, Gulyabani, Titan Kanı… | ham görsel, yalnız bu bilgisayarda | kayıt yok: sınıfı olan kişiler, karakter kâğıdıyla düşman olur |
| Kaşgarlı Mamut (2), Dragonborn ara formu (2), dört taş ejderhasının ikinci çizimi | kesilmiş görsel | kayıt yok: usta, oyuncu görünümü ve ikinci görünüm |
| Dadı | yalnız metin | kayıt yok: öldürülemeyen devriye, Tembellik Sunağı'nın mekaniği |

"Bağlanmamış" 75 görselin dökümü: Cuggul 36, Kara Malek 7, Mahşer 24, Mamut 2, ara form 2, ikinci ejderha çizimi 4.

## 4. Kayıt yöntemi

- **SRD şablonu:** canavar kaydındaki `sablon` alanı (kural sürümü 124'ten beri, Boss Atölyesi kullanıyor) SRD canavarının yetenek, tepki, büyü, efsanevi eylem ve ek etkilerini olduğu gibi getirir.
  Yeni kayıt yalnız ad, görsel, boyut, hız ve hasar türünü değiştirir, istenmeyen yeteneği `kapali` listesine yazar.
- **Sınırları:**
  - Ek etkiler ve Multiattack saldırının adıyla aranır. Saldırı yeniden adlandırılırsa (Bite → Kök Darbesi) bağ kopar; ayrı bir "görünen ad" alanı ya da üretici betikte veri kopyası gerekir.
  - Büyü listesi topluca kapanır, tek büyü değiştirilemez.
  - Dungeondex kartı şablonu okumuyor; kartta yetenekler görünsün diye üretici onları karta yazmalı.
- **Dosya:** `data/canavarlar-ozgun.json` + üretici betik; `selectableKatalogMonsters` bu kaynağı da gösterir.
- Boyut, uçma ve kapatılan yetenekler gücü biraz değiştirir. CR şimdilik SRD'deki gibi yazıldı; kayıttan sonra `npm run sim:boss` ile ölçülür.

## 5. Malek: kâğıt düşman

**Kullanıcı kararı (2026-12-04): Malek canavar kaydı değil, karakter kâğıdı düşman; bkz. KARA-MALEK-KAGIT.** Bu belgenin ilk taslağındaki SRD Lich önerisi geçersizdir.
Kurulumlar, güçler ve ölçüm hedefleri o görevin raporunda (`harita/belgeler/KARA-MALEK-KAGIT.md`) yer alacak. Yedi hâl eşit güçte değildir.

| Hâl | Kimlik | Hasar türü |
|---|---|---|
| Azurit Malek | `malek-azurit` | Force + silah |
| Kızıl Malek | `malek-kizil` | Fire |
| Yeşim Malek | `malek-yesim` | Poison, Acid |
| Altın Malek | `malek-altin` | Lightning, Thunder |
| Ak Malek | `malek-ak` | Cold |
| Mor Malek | `malek-mor` | Psychic |
| Kara Malek (son hâl) | `malek-kara` | Necrotic |

## 6. Tasarım: Cugguller

> Bu bölüm eski öneridir. Uygulanan karar `CUGGUL-KAYIT.md`.

Tür hepsinde Plant. Evre 1 saldıramaz, yalnız çığlık atar (Shrieker Fungus). Üst evreler kabilenin elementine uyan SRD canavarıdır.
Bölgeler: Orman → Orman, Buz → Buzul, Lav → Volkan Adası, Kaya → Dağ, Kök → Derinlikler, Kum → Çöl, Bataklık → Bataklık, Çayır → Yeşil Höyük çevresi.
Kök Cuggulu Derinlikler'de **bölgesini savunur** (kullanıcı kararı).

| Ad (kimlik) | SRD tabanı | CR | AC / can | Saldırılar | Yetenek, efsanevi, tepki | Tabandan fark | Mevcut efekt |
|---|---|---|---|---|---|---|---|
| Orman Cuggulu, Filiz (`cuggul-forest-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Orman Cuggulu, Yetişkin (`cuggul-forest-2`) | Dryad | 1 | 16 / 22 | Vine Lash; Thorn Burst | Tree Stride | büyüler kapalı | darbe-kesik; darbe-delme; isinlan-cikis; isinlan-giris |
| Orman Cuggulu, Yaşlı (`cuggul-forest-3`) | Shambling Mound | 5 | 15 / 110 | Charged Tendril; Engulf (yıldırım → zehir) | — | boyut M; yıldırım türü ve bağışıklığı yerine zehir; Lightning Absorption kapalı | darbe-ezme |
| Orman Cuggulu, Ulu (`cuggul-forest-boss`) | Treant | 9 | 16 / 138 | Slam; Hail of Bark | Animate Trees | boyut L; Animate Trees aynen (iki ağaç çağırır) | darbe-ezme; darbe-delme; cagir-portal |
| Çayır Cuggulu, Filiz (`cuggul-meadow-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Çayır Cuggulu, Yetişkin (`cuggul-meadow-2`) | Satyr | 1/2 | 13 / 31 | Hooves; Mockery | — | Mockery polen bulutu olarak anlatılır | darbe-ezme |
| Çayır Cuggulu, Yaşlı (`cuggul-meadow-3`) | Unicorn | 5 | 12 / 97 | Hooves; Radiant Horn | Unicorn’s Blessing | boyut M; efsanevi eylem ve Legendary Resistance kapalı | darbe-ezme; darbe-buyu+radiant; iyilestir-kucuk |
| Çayır Cuggulu, Ulu (`cuggul-meadow-boss`) | Treant | 9 | 16 / 138 | Slam; Hail of Bark (delme → zehir) | — | boyut L; Hail of Bark türü zehir (polen); Animate Trees kapalı | darbe-ezme; darbe-buyu+poison |
| Buz Cuggulu, Filiz (`cuggul-ice-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Buz Cuggulu, Yetişkin (`cuggul-ice-2`) | Ice Mephit | 1/2 | 11 / 21 | Claw; Frost Breath | — | boyut M; uçma kapalı | darbe-kesik; koni-buz |
| Buz Cuggulu, Yaşlı (`cuggul-ice-3`) | Winter Wolf | 3 | 13 / 75 | Bite; Cold Breath | — | boyut M; Cold Breath spor bulutu olarak anlatılır | darbe-delme; koni-buz |
| Buz Cuggulu, Ulu (`cuggul-ice-boss`) | Frost Giant | 8 | 15 / 149 | Frost Axe; Great Bow | War Cry | boyut L | darbe-kesik; darbe-delme; koruma-kutsama (War Cry) |
| Lav Cuggulu, Filiz (`cuggul-lava-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Lav Cuggulu, Yetişkin (`cuggul-lava-2`) | Magma Mephit | 1/2 | 11 / 18 | Claw; Fire Breath | — | boyut M; uçma kapalı | darbe-kesik; koni-ates |
| Lav Cuggulu, Yaşlı (`cuggul-lava-3`) | Salamander | 5 | 15 / 90 | Flame Spear; Constrict | — | boyut M | darbe-delme; aura-kirmizi (Fire Aura) |
| Lav Cuggulu, Ulu (`cuggul-lava-boss`) | Fire Giant | 9 | 18 / 162 | Flame Sword; Hammer Throw | — | boyut L | darbe-kesik; darbe-ezme |
| Kaya Cuggulu, Filiz (`cuggul-rock-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Kaya Cuggulu, Yetişkin (`cuggul-rock-2`) | Gargoyle | 2 | 15 / 67 | Claw | — | uçma ve Flyby kapalı | darbe-kesik |
| Kaya Cuggulu, Yaşlı (`cuggul-rock-3`) | Earth Elemental | 5 | 17 / 147 | Slam; Rock Launch | — | boyut M | darbe-ezme |
| Kaya Cuggulu, Ulu (`cuggul-rock-boss`) | Stone Golem | 10 | 18 / 220 | Slam; Force Bolt | Slow | aynen | darbe-ezme; darbe-buyu+force; büyü: slow |
| Kök Cuggulu, Filiz (`cuggul-root-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Kök Cuggulu, Yetişkin (`cuggul-root-2`) | Violet Fungus | 1/4 | 5 / 18 | Rotting Touch | — | hız 20 ft | darbe-buyu+necrotic |
| Kök Cuggulu, Yaşlı (`cuggul-root-3`) | Roper | 5 | 20 / 93 | Bite; Tentacle | Reel | boyut M; hız 20 ft | darbe-delme |
| Kök Cuggulu, Ulu (`cuggul-root-boss`) | Hydra | 8 | 15 / 184 | Bite | — | boyut L; yüzme kapalı | darbe-delme |
| Kum Cuggulu, Filiz (`cuggul-sand-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Kum Cuggulu, Yetişkin (`cuggul-sand-2`) | Dust Mephit | 1/2 | 12 / 17 | Claw; Blinding Breath | — | boyut M; uçma ve Sleep kapalı | darbe-kesik |
| Kum Cuggulu, Yaşlı (`cuggul-sand-3`) | Air Elemental | 5 | 15 / 90 | Thunderous Slam; Whirlwind | — | boyut M; uçma yerine 30 ft yürüme | darbe-buyu+thunder |
| Kum Cuggulu, Ulu (`cuggul-sand-boss`) | Clay Golem | 9 | 14 / 123 | Slam | Hasten | asit türü ve bağışıklığı aynen | darbe-ezme |
| Bataklık Cuggulu, Filiz (`cuggul-swamp-1`) | Shrieker Fungus | 0 | 5 / 13 | — | Shriek (alarm gürültüsü) | boyut S; hız 20 ft; saldırısı yok | — |
| Bataklık Cuggulu, Yetişkin (`cuggul-swamp-2`) | Gray Ooze | 1/2 | 9 / 22 | Pseudopod | — | hız 20 ft; Amorphous kapalı | darbe-buyu+acid |
| Bataklık Cuggulu, Yaşlı (`cuggul-swamp-3`) | Otyugh | 5 | 14 / 104 | Bite; Tentacle; Tentacle Slam | — | boyut M | darbe-delme |
| Bataklık Cuggulu, Ulu (`cuggul-swamp-boss`) | Hezrou | 8 | 18 / 157 | Rend | — | Magic Resistance ve Demonic Restoration kapalı | darbe-kesik; aura-altin (Stench) |

### "Saldırmaz, sıkışınca savunur": motorda karşılığı yok

- **Bugün:** habersiz (`calm`) grup turunu atlar, ama 60 ft içinde gördüğü kahramana kendiliğinden saldırıya geçer. Yalnız harita gruplarında çalışır. Yapay zekânın "saldırmaz" kipi yok.
- **Öneri:** canavar kaydına `savunur: true` ve küçük bir yapay zekâ kuralı (yeni kural sürümü; eski savaşlar değişmez):
  1. Kışkırtılana dek saldırmaz: düşmandan uzaklaşır, uzaklaşamazsa Kaçın (Dodge) yapar.
  2. Kışkırtma: kendisi ya da 30 ft içindeki bir Cuggul hasar alırsa, ya da yanında düşman varken kaçacak altıgeni kalmazsa ⚠.
  3. Kışkırtılınca önce kaçıran ve etkisiz bırakan gücünü (kör eden spor, itme, kök tutması), sonra saldırısını yalnız kışkırtana kullanır.
  4. Savaşı kazanmak için öldürülmeleri gerekmez ⚠.
- **Kök Cuggulu** aynı kuralın bölge biçimini kullanır: yurduna girilince savunmaya geçer. Bölgenin sınırı kayıt işinde haritaya göre belirlenir ⚠.
- Bu kural yazılmadan kayıtlar eklenirse Cugguller sıradan düşman gibi saldırır.

## 7. Tasarım: küçük gruplar

| Ad (kimlik) | SRD tabanı | CR | AC / can | Saldırılar | Yetenek, efsanevi, tepki | Tabandan fark | Mevcut efekt |
|---|---|---|---|---|---|---|---|
| Ahid Bozan (`ahid-bozan`) | Knight | 3 | 18 / 52 | Greatsword | Parry | ek Radiant hasar Necrotic olur; tatar yayı kalkar | darbe-kesik |
| İnfazcı (`infazci`) | Gladiator | 5 | 16 / 112 | Spear; Shield Bash | Parry | mızrak yerine kılıç (Kızıl Hüküm); uzak saldırı kalkar | darbe-delme |
| Kara Komutan (`kara-komutan`) | Erinyes | 12 | 18 / 178 | Withering Sword; Entangling Rope | Parry | tür Humanoid; uçma ve Diabolical Restoration kapalı; ateş ve zehir bağışıklığı kalkar | darbe-kesik |

Mevcut `cursed-oathbreaker` (Lanetli Yemin Bozan, CR 13) ayrı bir yaratıktır.

| Ad (kimlik) | SRD tabanı | CR | AC / can | Saldırılar | Yetenek, efsanevi, tepki | Tabandan fark | Mevcut efekt |
|---|---|---|---|---|---|---|---|
| Zebercet (normal) (`zebercet`) | Dire Wolf | 1 | 14 / 22 | Bite | — | boyut M | darbe-delme |
| Zebercet (dönüşmüş) (`zebercet-donusmus`) | Hell Hound | 3 | 15 / 58 | Bite; Fire Breath | — | tür Monstrosity ⚠; kalan aynen | darbe-delme; koni-ates |
| Genel ölüler (20 görünüm) (`genel-oluler`) | Zombie | 1/4 | 8 / 15 | Slam | — | yok: yeni kayıt değil, Zombie için 10 halk × kadın/erkek görünüm | darbe-ezme |

## 8. Eksik efektler

Canavar saldırısının efekti hasar türünden ve alan şeklinden seçilir (`src/ui/fx/fxPlan.ts`). Yakın dövüş, nefes ve patlamaların çoğu bu yüzden hazır. Eksikler, onlara ihtiyaç duyan en yüksek CR'ye göre:

### Planlanan kayıtlar için

| Öncelik | En yüksek CR | Eksik | Kim için | Öneri |
|---|---|---|---|---|
| 1 | 12 | Tek hedefli kurtarma saldırısında hiç efekt yok | Kara Komutan (ip), İnfazcı (kalkan), Yaşlı Orman, Lav, Kum ve Bataklık; Yetişkin Çayır | hedefte tür vuruşu; kök ve ip için boşta duran `efekt-emme-akis` |
| 2 | 10 | Uzak saldırıda mermi ya da ışın yok; yalnız hedefte vuruş görünür | Ulu Kaya, Orman, Çayır, Lav ve Buz Cuggulu, Yaşlı Lav ve Kaya | mevcut `isin-*` ve mermi efektleri saldırı türüne göre bağlanır; yeni çizim gerekmez |
| 3 | 8 | Kötü koku ve spor aurası altın renkte görünür | Ulu Bataklık Cuggulu (SRD Ghast ve Hezrou'da da böyle) | yeşil ton ya da `zemin-spor` |
| 4 | 5 | Hasarsız tutma saldırısı (Tentacle) görünmez | Yaşlı Kök Cuggulu | `zemin-dokunac` bağlanır |
| 5 | 1/2 | Hasarsız koni (kör eden spor) görünmez | Yetişkin Kum Cuggulu | `zemin-spor` ya da boşta duran `efekt-alan-bitki` |
| 6 | 0 | Çığlığın ses halkası yok | 8 Filiz | mevcut `alan-ses` bağlanır |

Hepsi mevcut çizimlerle kapanabilir; zorunlu yeni efekt sayfası yok. İsteğe bağlı tek yeni çizim: Ulu Cuggullere özel spor halesi.

### Kaydı olan özgün yaratıklarda bulunanlar

| En yüksek CR | Eksik | Kim için |
|---|---|---|
| 40 | Hasar türü olmayan alan saldırısı görünmez | Dragon of Hexonia, Captive Dragon, Ocean-Nightmare (Açık Deniz) |
| 35 | Tek hedefli kurtarma saldırısında efekt yok | Titan of Nightmare, Ocean-Nightmare (iki hâli) |
| 27 | Ezme türündeki koni ışık konisi gibi görünür (kum püskürtme) | Gonca-i Bükrek |
| 15 | Uzak saldırıda mermi yok | Girdap Ağzı, Yürüyen Koru, Boynuzlu Avcı, Yosun Devi |
| 12 | Ezme türündeki çizgi görünmez (kiriş savurma) | Gemi Kurdu |

## 9. Sıra

1. **Malek:** KARA-MALEK-KAGIT görevi (yedi kâğıt, ölçüm, rapor).
2. **59 kaydın seçicide görünmesi** (Mühür, taş ejderhası, Kadim): ayrı küçük PR, yalnız görünürlük.
3. **Efektler:** EFEKT-BAGLA-1 oturumunda; bu belgenin §8'i yalnız girdi.
4. **Cugguller:** kullanıcı onayından sonra; önce `savunur` kuralı, sonra 32 kayıt.
5. **Kırık Yeminliler, Zebercet, 20 ölü görünümü:** şimdilik yapılmıyor.

## 10. Kararlar

| Konu | Durum |
|---|---|
| Malek canavar mı, kâğıt mı | karar verildi: kâğıt düşman |
| Yedi hâlin gücü ve hasar türleri | karar verildi: KARA-MALEK-KAGIT |
| Çayır Cuggulu nerede | karar verildi: Yeşil Höyük çevresi |
| Nur Cuggulu | yeni karar (2026-12-24): kaydı var, `CUGGUL-KAYIT.md` |
| Kök Cuggulu | **yapıldı (2026-12-24):** bölgesini savunur (15 ft, kovalamaz), `CUGGUL-KAYIT.md` |
| 59 kayıt seçicide görünsün mü | karar verildi: evet, ayrı PR |
| Cuggul kayıtları ve davranışı (§6) | **yapıldı (2026-12-24, kural sürümü 181):** 36 kayıt, `CUGGUL-KAYIT.md`; §6'daki SRD tabanlı 32 kayıtlık öneri kullanılmadı |

## 11. Doğrulama

- Yapılan: kayıt sayıları, CR, AC, can ve saldırılar JSON'dan; efekt açıkları `efekt-baglama.json` ve `fxPlan.ts` kurallarından hesaplandı. Alan şekli saldırı metninden okundu; oyun açılıp izlenmedi.
- `npm run typecheck`, testler, build, `check:harita`, `check:ses`: dokunulmadı (yalnız belge).
