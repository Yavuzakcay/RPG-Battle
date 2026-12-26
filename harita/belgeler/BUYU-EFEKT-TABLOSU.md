# Büyü × efekt tablosu (Kuyruk E3)

`npm run efekt-tablosu` üretir (`scripts/buyu-efekt-tablosu.mjs`, kurallar `scripts/lib/buyu-efekt.mjs`); elle düzenlenmez. Salt okuma denetimi: oyun kodu, veri ve görseller değişmedi. Büyü durumu (savaşta / savaş dışı) `harita/belgeler/BUYU-DURUM.md` ile aynı ölçüt (`scripts/lib/buyu-durum.mjs`).

## Yöntem

**Hazır** = büyünün asıl görsel ailesi (alan patlaması, iyileştirme, ışınlanma, duvar, zemin, durum döngüsü, koruma, çağırma) için efekt anahtarı kayıt defterinde var (`data/sprite-esleme.json` `efektler`/`zones`, `data/efekt-sprites.json`, Kuyruk E2: `data/efekt-e2.json`) **ve** dosyası depoda (`public/sprites/`, `public/efektler/`, `public/efekt/`) **ve** bağlama kodu bu büyü için o anahtarı gerçekten seçiyor (`src/ui/fx/fxPlan.ts`, `src/ui/damageFloats.ts`, `src/ui/statusFx.ts`, `src/ui/sprites.ts`; olay yolu `src/battle/spells.ts`). **Genel** = yalnız varsayılan/yedek görsel (`darbe-buyu`, `cagir-portal`, `aura-altin`, renkli altıgen yer tutucusu `.spell-zone`, koni/çizginin patlama olarak çizilmesi, yalnız hasar türü şeridi ya da durum ikonu, rozet). **Eksik** = günlük ve sayı dışında görsel yok. Hasar sayıları her büyüde çıkar, sayılmaz.

Koddan çıkan bağlama kuralları:

- Büyü saldırısı ve otomatik isabet (`attack_resolved`): `efekt-baglama.json` `darbe[hasar türü]`, yoksa varsayılan `darbe-buyu` (Kuyruk E2: hasar türüne göre `darbeTon` rengiyle); kritikte `kritik-vurus`. Hedefte hasar türü şeridi yalnız ateş (`burn`), soğuk (`freeze`), asit (`acid`), zehir (`poison`).
- Alan büyüsü (`executeAreaCast` → `spell_cast.area`): alan[hasar türü] (ateş, yıldırım, ışık, nekrotik, psişik, kuvvet, gök gürültüsü; Kuyruk E2 `alanEk`: soğuk, asit, zehir, ezme). Kuyruk E2: `spell_cast.area` yalnız görsel `shape`/`aim` taşır: koni `koni[tür]` dokusu, çizgi `isin[tür]` ışını olarak çizilir.
- Kuyruk E2 büyü bağlaması (`efekt-baglama.json` `buyu`): olay etiketinden büyü kimliği → mermi (uçan), ışın, hedef, kendi, alan, gökten düşen, koni, işaret simgesi + bağ çizgisi; `zemin` (kalıcı alan dokusu), `auraBuyu` (konsantrasyon/kendi aurası), `cagirRenk` (portal tonu), `rozetBuyu` (sayı oku rozeti, genel), `konturBuyu` (Faerie Fire jeton konturu); `temp_hp` → `koruma-kutsama`, `life_restored` → `iyilestir-buyuk`. Her E2 bağlaması gerçek motordan doğrulanır (`npx vite-node scripts/e2-dogrula.ts` → `data/efekt-e2-dogrulama.json`); tablo yalnız doğrulananları hazır sayar.
- Kalıcı alan (`m.zone` → `executeZoneCast`, alan patlaması yok): `sprite-esleme.json` `zones["spells:<id>"]` (Fog Cloud, Web, Grease, Stinking Cloud) ya da `efekt-baglama.json` `duvar` (Wall of Fire/Force/Ice, Wind Wall); kalanı renkli altıgen yer tutucusu. Yaratığa bağlı alan → aura (renk hasar türünden, yoksa `aura-altin`).
- `healed` → `iyilestir-kucuk/buyuk`; `teleported` → `isinlan-cikis/giris`; `summoned` → `cagir-ruh`/`cagir-dogal` (veri listesi, dokunulamaz çağrı ruh), yoksa varsayılan `cagir-portal`; `pushed` → `itme-toz`.
- Süren etki (`effect_added`) yalnız dost/kendine: `koruma` tablosu (ac/acMin → kalkan; wardedFrom/resist/immune → ruh; +zar/tempHp/saveAdv → kutsama). Düşmana etki ve `buff_added` (Shield of Faith, Divine Favor, Magic Weapon) görsel üretmez.
- Durum: döngü şeridi (Paralyzed, Stunned, Incapacitated, Frightened, Charmed, Restrained, Grappled; Poisoned `jetonDongu`), CSS jeton filtresi (Petrified, Blinded, Invisible, Unconscious, Prone, Exhaustion), yoksa yalnız ikon (Deafened).
- Spirit Guardians yayılımı konsantrasyonda tutulur; Kuyruk E2: `groundFx` konsantrasyonu `auraBuyu`’da olan büyücünün çevresine aura çizer.

Kısmi ya da sığmayan notlu büyü: 0 (K58 sonrası 0; ayrı efekt ihtiyacı yok).

## 1. Özet

Seviye grubu × sınıf. Bir büyü birden çok sınıfta sayılır; "Tümü" satırı tekil büyü sayısıdır. **Yeni anim.** = genel ya da eksik olup bir eksik animasyon ailesine bağlanan savaş büyüsü.

| Seviye | Sınıf | Toplam | Savaş dışı | Hazır | Genel | Eksik | Yeni anim. |
|---|---|---|---|---|---|---|---|
| 0–3 | Bard | 73 | 31 | 42 | 0 | 0 | 0 |
| 0–3 | Cleric | 58 | 22 | 36 | 0 | 0 | 0 |
| 0–3 | Druid | 63 | 19 | 44 | 0 | 0 | 0 |
| 0–3 | Paladin | 30 | 10 | 20 | 0 | 0 | 0 |
| 0–3 | Ranger | 40 | 14 | 26 | 0 | 0 | 0 |
| 0–3 | Sorcerer | 85 | 17 | 68 | 0 | 0 | 0 |
| 0–3 | Warlock | 40 | 12 | 28 | 0 | 0 | 0 |
| 0–3 | Wizard | 110 | 36 | 74 | 0 | 0 | 0 |
| 0–3 | **Tümü** | **183** | 53 | **130** | **0** | **0** | **0** |
| 4–5 | Bard | 27 | 13 | 14 | 0 | 0 | 0 |
| 4–5 | Cleric | 22 | 11 | 11 | 0 | 0 | 0 |
| 4–5 | Druid | 33 | 11 | 22 | 0 | 0 | 0 |
| 4–5 | Paladin | 8 | 3 | 5 | 0 | 0 | 0 |
| 4–5 | Ranger | 8 | 2 | 6 | 0 | 0 | 0 |
| 4–5 | Sorcerer | 25 | 3 | 22 | 0 | 0 | 0 |
| 4–5 | Warlock | 12 | 6 | 6 | 0 | 0 | 0 |
| 4–5 | Wizard | 50 | 21 | 29 | 0 | 0 | 0 |
| 4–5 | **Tümü** | **72** | 27 | **45** | **0** | **0** | **0** |
| 6–9 | Bard | 30 | 13 | 17 | 0 | 0 | 0 |
| 6–9 | Cleric | 29 | 13 | 16 | 0 | 0 | 0 |
| 6–9 | Druid | 28 | 14 | 14 | 0 | 0 | 0 |
| 6–9 | Sorcerer | 30 | 4 | 25 | 1 | 0 | 1 |
| 6–9 | Warlock | 20 | 6 | 14 | 0 | 0 | 0 |
| 6–9 | Wizard | 58 | 22 | 35 | 1 | 0 | 1 |
| 6–9 | **Tümü** | **84** | 34 | **49** | **1** | **0** | **1** |
| **0–9** | **Tümü** | **339** | 114 | **224** | **1** | **0** | **1** |

Savaşta kullanılan 225 büyünün 224'i hazır (100%), 1'i genel, 0'i eksik; 1 büyü yeni animasyon (ya da bağlama) bekliyor.

Türe göre (savaş büyüleri):

| Tür | Hazır | Genel | Eksik |
|---|---|---|---|
| koruma | 38 | 0 | 0 |
| durum | 23 | 0 | 0 |
| zemin | 18 | 1 | 0 |
| küre/alan | 18 | 0 | 0 |
| çağırma | 16 | 0 | 0 |
| iyileştirme | 11 | 0 | 0 |
| tek hedef | 11 | 0 | 0 |
| dönüşüm | 11 | 0 | 0 |
| mermi | 10 | 0 | 0 |
| silah | 10 | 0 | 0 |
| ışın | 9 | 0 | 0 |
| aura | 8 | 0 | 0 |
| duvar | 8 | 0 | 0 |
| işaret | 7 | 0 | 0 |
| ışınlanma | 7 | 0 | 0 |
| gökten düşen | 6 | 0 | 0 |
| koni | 6 | 0 | 0 |
| dokunuş | 3 | 0 | 0 |
| iptal | 3 | 0 | 0 |
| yok | 1 | 0 | 0 |

## 2. Büyü tablosu (339)

Tür: mermi, ışın, koni, küre/alan, duvar, zemin, aura, çağırma, dönüşüm, işaret, koruma, ışınlanma, durum, yok; ayrıca tek hedef (save’li darbe), dokunuş, silah, iyileştirme, iptal, gökten düşen. Anahtar önekleri: `hasar:` hedefteki hasar türü şeridi (`public/efektler/`), `durum:` döngü şeridi, `css:` jeton filtresi, `ikon:` durum ikonu, `zemin:` yüzey sprite’ı, `yer-tutucu:` renkli altıgen, `rozet:` emoji rozeti; öneksiz olanlar `public/sprites/efekt-<ad>.webp`.

| Kimlik | Sv | Okul | Tür | Efekt anahtarları | Kalite notu | Durum | Eksik aile |
|---|---|---|---|---|---|---|---|
| acid-splash | 0 | Evocation | küre/alan | `hasar:acid`, `alan:acid-splash` | E2: alan:acid-splash | hazır | — |
| chill-touch | 0 | Necromancy | dokunuş | `darbe-buyu`, `hedef:hedef-iskelet-el` | E2: hedef:hedef-iskelet-el | hazır | — |
| dancing-lights | 0 | Illusion | zemin | `yer-tutucu:.spell-zone`, `isik-katmani (zone.light)`, `zemin:zemin-dans-isik` | E2: zemin:zemin-dans-isik | hazır | — |
| druidcraft | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| eldritch-blast | 0 | Evocation | ışın | `darbe-buyu`, `isin:isin-isik` | E2: isin:isin-isik | hazır | — |
| elementalism | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| fire-bolt | 0 | Evocation | mermi | `darbe-buyu`, `hasar:burn`, `mermi:mermi-kure` | E2: mermi:mermi-kure | hazır | — |
| guidance | 0 | Divination | koruma | `koruma-kutsama`, `hedef:guidance` | E2: hedef:guidance | hazır | — |
| light | 0 | Evocation | koruma | `isik-katmani (litHexes)`, `hedef:rozet-isik` | E2: hedef:rozet-isik | hazır | — |
| mage-hand | 0 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mending | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| message | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| minor-illusion | 0 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| poison-spray | 0 | Necromancy | mermi | `darbe-buyu`, `hasar:poison`, `isin:isin-zehir-puskurtme` | E2: isin:isin-zehir-puskurtme | hazır | — |
| prestidigitation | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| produce-flame | 0 | Conjuration | mermi | `darbe-buyu`, `hasar:burn`, `mermi:mermi-kure` | E2: mermi:mermi-kure | hazır | — |
| ray-of-frost | 0 | Evocation | ışın | `darbe-buyu`, `hasar:freeze`, `isin:isin-buz` | E2: isin:isin-buz | hazır | — |
| resistance | 0 | Abjuration | koruma | `hedef:rozet-resistance`, `rozet:ok-direnc` | E2: hedef:rozet-resistance | hazır | — |
| sacred-flame | 0 | Evocation | gökten düşen | `gokten:gokten-sutun` | E2: gokten:gokten-sutun | hazır | — |
| shillelagh | 0 | Transmutation | silah | `kendi:silah-halka` | E2: kendi:silah-halka | hazır | — |
| shocking-grasp | 0 | Evocation | dokunuş | `darbe-buyu`, `hedef:shocking-grasp` | E2: hedef:shocking-grasp | hazır | — |
| sorcerous-burst | 0 | Evocation | mermi | `darbe-buyu`, `hasar:burn`, `mermi:mermi-kivilcim` | E2: mermi:mermi-kivilcim | hazır | — |
| spare-the-dying | 0 | Necromancy | iyileştirme | `hedef:iyilestir-kucuk` | E2: hedef:iyilestir-kucuk | hazır | — |
| starry-wisp | 0 | Evocation | mermi | `darbe-buyu`, `mermi:mermi-kivilcim` | E2: mermi:mermi-kivilcim | hazır | — |
| thaumaturgy | 0 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| true-strike | 0 | Divination | silah | `darbe-buyu`, `kendi:silah-kivilcim` | E2: kendi:silah-kivilcim | hazır | — |
| vicious-mockery | 0 | Enchantment | tek hedef | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| alarm | 1 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| animal-friendship | 1 | Enchantment | durum | `durum:charmed`, `hedef:rozet-buyulenme` | E2: hedef:rozet-buyulenme | hazır | — |
| bane | 1 | Enchantment | durum | `hedef:rozet-bane`, `rozet:ok-zar-eksi` | E2: hedef:rozet-bane | hazır | — |
| bless | 1 | Enchantment | koruma | `koruma-kutsama`, `hedef:hedef-kutsama`, `rozet:ok-zar-arti` | E2: hedef:hedef-kutsama | hazır | — |
| burning-hands | 1 | Evocation | koni | `alan-ates`, `hasar:burn`, `koni:koni-ates` | E2: koni:koni-ates | hazır | — |
| charm-person | 1 | Enchantment | durum | `durum:charmed`, `hedef:rozet-buyulenme` | E2: hedef:rozet-buyulenme | hazır | — |
| chromatic-orb | 1 | Evocation | mermi | `darbe-buyu`, `hasar:burn`, `mermi:mermi-kure` | E2: mermi:mermi-kure | hazır | — |
| color-spray | 1 | Illusion | koni | `css:blinded`, `koni:koni-isik` | E2: koni:koni-isik | hazır | — |
| command | 1 | Enchantment | durum | `hedef:rozet-command`, `rozet:ok-dezavantaj` | E2: hedef:rozet-command | hazır | — |
| comprehend-languages | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| create-or-destroy-water | 1 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| cure-wounds | 1 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:hedef-sifa` | E2: hedef:hedef-sifa | hazır | — |
| detect-evil-and-good | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| detect-magic | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| detect-poison-and-disease | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| disguise-self | 1 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| dissonant-whispers | 1 | Enchantment | tek hedef | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| divine-favor | 1 | Transmutation | silah | `kendi:silah-kilic` | E2: kendi:silah-kilic | hazır | — |
| divine-smite | 1 | Evocation | silah | `darbe-<silah türü>`, `hedef:silah-kivilcim` | E2: hedef:silah-kivilcim | hazır | — |
| ensnaring-strike | 1 | Conjuration | silah | `darbe-<silah türü>`, `hedef:silah-kivilcim` | E2: hedef:silah-kivilcim | hazır | — |
| entangle | 1 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `durum:restrained`, `zemin:zemin-diken` | E2: zemin:zemin-diken | hazır | — |
| expeditious-retreat | 1 | Transmutation | koruma | `kendi:rozet-hizli-gerilis`, `rozet:ok-hiz-arti` | E2: kendi:rozet-hizli-gerilis | hazır | — |
| faerie-fire | 1 | Evocation | küre/alan | `alan:alan-isik` | E2: alan:alan-isik | hazır | — |
| false-life | 1 | Necromancy | koruma | `kendi:koruma-kutsama` | E2: kendi:koruma-kutsama | hazır | — |
| feather-fall | 1 | Transmutation | koruma | `kendi:koruma-ruh` | E2: kendi:koruma-ruh | hazır | — |
| find-familiar | 1 | Conjuration | çağırma | `cagir-dogal`, `cagir:find-familiar` | E2: cagir:find-familiar | hazır | — |
| floating-disk | 1 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| fog-cloud | 1 | Conjuration | zemin | `zemin:doku/gaz-sis` |  | hazır | — |
| goodberry | 1 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| grease | 1 | Conjuration | zemin | `zemin:yuzey-gres`, `zemin:zemin-yag` | E2: zemin:zemin-yag | hazır | — |
| guiding-bolt | 1 | Evocation | mermi | `darbe-buyu`, `gokten:gokten-yildiz` | E2: gokten:gokten-yildiz | hazır | — |
| healing-word | 1 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:hedef-sifa` | E2: hedef:hedef-sifa | hazır | — |
| hellish-rebuke | 1 | Evocation | tek hedef | `hasar:burn`, `hedef:alan-ates` | E2: hedef:alan-ates | hazır | — |
| heroism | 1 | Enchantment | koruma | `koruma-ruh`, `hedef:heroism` | E2: hedef:heroism | hazır | — |
| hex | 1 | Enchantment | işaret | `isaret:isaret-lanet` | E2: isaret:isaret-lanet | hazır | — |
| hideous-laughter | 1 | Enchantment | durum | `css:prone`, `durum:incapacitated`, `hedef:hideous-laughter` | E2: hedef:hideous-laughter | hazır | — |
| hunters-mark | 1 | Divination | işaret | `isaret:isaret-nisan` | E2: isaret:isaret-nisan | hazır | — |
| ice-knife | 1 | Conjuration | mermi | `darbe-delme`, `mermi:mermi-igne+alan-buz` | E2: mermi:mermi-igne+alan-buz | hazır | — |
| identify | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| illusory-script | 1 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| inflict-wounds | 1 | Necromancy | tek hedef | `hedef:alan-nekrotik` | E2: hedef:alan-nekrotik | hazır | — |
| jump | 1 | Transmutation | koruma | `hedef:rozet-ziplama`, `rozet:ok-kanat` | E2: hedef:rozet-ziplama | hazır | — |
| longstrider | 1 | Transmutation | koruma | `hedef:rozet-uzun-adim`, `rozet:ok-hiz-arti` | E2: hedef:rozet-uzun-adim | hazır | — |
| mage-armor | 1 | Abjuration | koruma | `koruma-kalkan`, `hedef:mage-armor` | E2: hedef:mage-armor | hazır | — |
| magic-missile | 1 | Evocation | mermi | `darbe-buyu`, `mermi:mermi-ok` | E2: mermi:mermi-ok | hazır | — |
| protection-from-evil-and-good | 1 | Abjuration | koruma | `hedef:koruma-ruh`, `rozet:ok-kutsal-kalkan` | E2: hedef:koruma-ruh | hazır | — |
| purify-food-and-drink | 1 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| ray-of-sickness | 1 | Necromancy | ışın | `darbe-buyu`, `hasar:poison`, `isin:isin-zehir` | E2: isin:isin-zehir | hazır | — |
| sanctuary | 1 | Abjuration | koruma | `hedef:rozet-siginak`, `rozet:ok-kutsal-kalkan` | E2: hedef:rozet-siginak | hazır | — |
| searing-smite | 1 | Evocation | silah | `darbe-<silah türü>`, `hasar:burn`, `hedef:silah-kivilcim` | E2: hedef:silah-kivilcim | hazır | — |
| shield | 1 | Abjuration | koruma | `kendi:koruma-kalkan` | E2: kendi:koruma-kalkan | hazır | — |
| shield-of-faith | 1 | Abjuration | koruma | `hedef:koruma-kalkan`, `rozet:ok-ac-arti` | E2: hedef:koruma-kalkan | hazır | — |
| silent-image | 1 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| sleep | 1 | Enchantment | küre/alan | `durum:incapacitated`, `hedef:rozet-uyku` | E2: hedef:rozet-uyku | hazır | — |
| speak-with-animals | 1 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| thunderwave | 1 | Evocation | küre/alan | `alan-ses`, `itme-toz`, `alan:alan-gokgurultu` | E2: alan:alan-gokgurultu | hazır | — |
| unseen-servant | 1 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| acid-arrow | 2 | Evocation | mermi | `darbe-buyu`, `hasar:acid`, `mermi:mermi-ok` | E2: mermi:mermi-ok | hazır | — |
| aid | 2 | Abjuration | koruma | `hedef:koruma-kutsama` | E2: hedef:koruma-kutsama | hazır | — |
| alter-self | 2 | Transmutation | dönüşüm | `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| animal-messenger | 2 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| arcane-lock | 2 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| arcanists-magic-aura | 2 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| augury | 2 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| barkskin | 2 | Transmutation | koruma | `koruma-kalkan`, `hedef:barkskin` | E2: hedef:barkskin | hazır | — |
| blindness-deafness | 2 | Transmutation | durum | `css:blinded`, `hedef:rozet-korluk` | E2: hedef:rozet-korluk | hazır | — |
| blur | 2 | Illusion | dönüşüm | `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| calm-emotions | 2 | Enchantment | küre/alan | `alan:moral-huzur` | E2: alan:moral-huzur | hazır | — |
| continual-flame | 2 | Evocation | koruma | `isik-katmani (litHexes)`, `hedef:rozet-surekli-alev` | E2: hedef:rozet-surekli-alev | hazır | — |
| darkness | 2 | Evocation | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-kara-halka` | E2: zemin:zemin-kara-halka | hazır | — |
| darkvision | 2 | Transmutation | koruma | `hedef:goz-nabiz` | E2: hedef:goz-nabiz | hazır | — |
| detect-thoughts | 2 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| dragons-breath | 2 | Transmutation | koni | `koni:koni-<nefes türü>` | E2: koni:koni-<nefes türü> | hazır | — |
| enhance-ability | 2 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| enlarge-reduce | 2 | Transmutation | dönüşüm | `hedef:buyume-halka` | E2: hedef:buyume-halka | hazır | — |
| enthrall | 2 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| find-steed | 2 | Conjuration | çağırma | `cagir-dogal`, `cagir:find-steed` | E2: cagir:find-steed | hazır | — |
| find-traps | 2 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| flame-blade | 2 | Evocation | silah | `darbe-buyu`, `hasar:burn`, `kendi:silah-kilic` | E2: kendi:silah-kilic | hazır | — |
| flaming-sphere | 2 | Conjuration | çağırma | `cagir-ruh`, `zemin:zemin-alev-halka`, `cagir:cagir-ruh+ton` | E2: zemin:zemin-alev-halka, cagir:cagir-ruh+ton | hazır | — |
| gentle-repose | 2 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| gust-of-wind | 2 | Evocation | ışın | `itme-toz`, `isin:alan-ruzgar` | E2: isin:alan-ruzgar | hazır | — |
| heat-metal | 2 | Transmutation | silah | `darbe-buyu`, `hasar:burn`, `hedef:silah-halka` | E2: hedef:silah-halka | hazır | — |
| hold-person | 2 | Enchantment | durum | `durum:paralyzed`, `hedef:rozet-tutma` | E2: hedef:rozet-tutma | hazır | — |
| invisibility | 2 | Illusion | koruma | `css:invisible`, `hedef:rozet-gorunmezlik` | E2: hedef:rozet-gorunmezlik | hazır | — |
| knock | 2 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| lesser-restoration | 2 | Abjuration | iyileştirme | `hedef:iyilestir-kucuk` | E2: hedef:iyilestir-kucuk | hazır | — |
| levitate | 2 | Transmutation | dönüşüm | `rozet:🪽`, `hedef:yukselen-toz` | E2: hedef:yukselen-toz | hazır | — |
| locate-animals-or-plants | 2 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| locate-object | 2 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| magic-mouth | 2 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| magic-weapon | 2 | Transmutation | silah | `hedef:silah-kilic` | E2: hedef:silah-kilic | hazır | — |
| mind-spike | 2 | Divination | tek hedef | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| mirror-image | 2 | Illusion | dönüşüm | `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| misty-step | 2 | Conjuration | ışınlanma | `isinlan-cikis → isinlan-giris`, `isinlan:isinlan-sis` | E2: isinlan:isinlan-sis | hazır | — |
| moonbeam | 2 | Evocation | zemin | `yer-tutucu:.spell-zone`, `gokten:gokten-sutun`, `zemin:gokten-sutun` | E2: gokten:gokten-sutun, zemin:gokten-sutun | hazır | — |
| pass-without-trace | 2 | Abjuration | aura | `aura:aura-buz` | E2: aura:aura-buz | hazır | — |
| phantasmal-force | 2 | Illusion | durum | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| prayer-of-healing | 2 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| protection-from-poison | 2 | Abjuration | koruma | `koruma-ruh`, `hedef:protection-from-poison` | E2: hedef:protection-from-poison | hazır | — |
| ray-of-enfeeblement | 2 | Necromancy | durum | `hedef:rozet-zayiflatma`, `rozet:ok-hasar-eksi` | E2: hedef:rozet-zayiflatma | hazır | — |
| rope-trick | 2 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| scorching-ray | 2 | Evocation | ışın | `darbe-buyu`, `hasar:burn`, `isin:isin-ates` | E2: isin:isin-ates | hazır | — |
| see-invisibility | 2 | Divination | koruma | `hedef:goz-nabiz` | E2: hedef:goz-nabiz | hazır | — |
| shatter | 2 | Evocation | küre/alan | `alan-ses`, `alan:shatter` | E2: alan:shatter | hazır | — |
| shining-smite | 2 | Transmutation | silah | `darbe-<silah türü>`, `hedef:silah-kivilcim` | E2: hedef:silah-kivilcim | hazır | — |
| silence | 2 | Illusion | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-sessizlik` | E2: zemin:zemin-sessizlik | hazır | — |
| spider-climb | 2 | Transmutation | koruma | `hedef:rozet-orumcek`, `rozet:ok-hiz-arti` | E2: hedef:rozet-orumcek | hazır | — |
| spike-growth | 2 | Transmutation | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-dikenli` | E2: zemin:zemin-dikenli | hazır | — |
| spiritual-weapon | 2 | Evocation | çağırma | `darbe-buyu`, `hedef:ruh-balta` | E2: hedef:ruh-balta | hazır | — |
| suggestion | 2 | Enchantment | durum | `durum:charmed`, `hedef:rozet-hipnoz` | E2: hedef:rozet-hipnoz | hazır | — |
| warding-bond | 2 | Abjuration | işaret | `koruma-kalkan`, `isaret:isaret-zincir` | E2: isaret:isaret-zincir | hazır | — |
| web | 2 | Conjuration | zemin | `zemin:yuzey-ag`, `durum:restrained` |  | hazır | — |
| zone-of-truth | 2 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| animate-dead | 3 | Necromancy | çağırma | `cagir-ruh`, `cagir:animate-dead` | E2: cagir:animate-dead | hazır | — |
| beacon-of-hope | 3 | Abjuration | koruma | `koruma-kutsama`, `hedef:beacon-of-hope` | E2: hedef:beacon-of-hope | hazır | — |
| bestow-curse | 3 | Necromancy | işaret | `isaret:isaret-lanet` | E2: isaret:isaret-lanet | hazır | — |
| blink | 3 | Transmutation | ışınlanma | `kendi:run-cember` | E2: kendi:run-cember | hazır | — |
| call-lightning | 3 | Conjuration | gökten düşen | `alan-yildirim`, `gokten:gokten-yildirim` | E2: gokten:gokten-yildirim | hazır | — |
| clairvoyance | 3 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| conjure-animals | 3 | Conjuration | çağırma | `cagir-dogal`, `zemin:zemin-ruh-suru` | E2: zemin:zemin-ruh-suru | hazır | — |
| counterspell | 3 | Abjuration | iptal | `kendi:iptal-muhur` | E2: kendi:iptal-muhur | hazır | — |
| create-food-and-water | 3 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| daylight | 3 | Evocation | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-gunisigi` | E2: zemin:zemin-gunisigi | hazır | — |
| dispel-magic | 3 | Abjuration | iptal | `hedef:iptal-muhur` | E2: hedef:iptal-muhur | hazır | — |
| fear | 3 | Illusion | koni | `durum:frightened`, `koni:koni-yesil` | E2: koni:koni-yesil | hazır | — |
| fireball | 3 | Evocation | küre/alan | `alan-ates`, `hasar:burn`, `alan:alan-fireball` | E2: alan:alan-fireball | hazır | — |
| fly | 3 | Transmutation | dönüşüm | `rozet:🪽`, `hedef:kanat-melek` | E2: hedef:kanat-melek | hazır | — |
| gaseous-form | 3 | Transmutation | dönüşüm | `koruma-ruh`, `rozet:🪽`, `hedef:gaseous-form` | E2: hedef:gaseous-form | hazır | — |
| glyph-of-warding | 3 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| haste | 3 | Transmutation | koruma | `koruma-kalkan`, `hedef:zaman-girdap` | E2: hedef:zaman-girdap | hazır | — |
| hypnotic-pattern | 3 | Illusion | küre/alan | `durum:charmed`, `durum:incapacitated`, `hedef:rozet-hipnoz` | E2: hedef:rozet-hipnoz | hazır | — |
| lightning-bolt | 3 | Evocation | ışın | `alan-yildirim`, `isin:isin-sok` | E2: isin:isin-sok | hazır | — |
| magic-circle | 3 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| major-image | 3 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mass-healing-word | 3 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:hedef-sifa` | E2: hedef:hedef-sifa | hazır | — |
| meld-into-stone | 3 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| nondetection | 3 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| phantom-steed | 3 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| plant-growth | 3 | Transmutation | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-bitki` | E2: zemin:zemin-bitki | hazır | — |
| protection-from-energy | 3 | Abjuration | koruma | `koruma-ruh`, `hedef:protection-from-energy` | E2: hedef:protection-from-energy | hazır | — |
| remove-curse | 3 | Abjuration | iptal | `hedef:iptal-muhur` | E2: hedef:iptal-muhur | hazır | — |
| revivify | 3 | Necromancy | iyileştirme | `hedef:iyilestir-buyuk` | E2: hedef:iyilestir-buyuk | hazır | — |
| sending | 3 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| sleet-storm | 3 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-sulu-kar` | E2: zemin:zemin-sulu-kar | hazır | — |
| slow | 3 | Transmutation | durum | `hedef:zaman-kadran` | E2: hedef:zaman-kadran | hazır | — |
| speak-with-dead | 3 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| speak-with-plants | 3 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| spirit-guardians | 3 | Conjuration | aura | `alan-isik`, `aura:aura-altin` | E2: aura:aura-altin | hazır | — |
| stinking-cloud | 3 | Conjuration | zemin | `zemin:doku/gaz-zehir`, `durum:poison`, `zemin:stinking-cloud` | E2: zemin:stinking-cloud | hazır | — |
| tiny-hut | 3 | Evocation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| tongues | 3 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| vampiric-touch | 3 | Necromancy | dokunuş | `darbe-buyu`, `hedef:vampiric-touch` | E2: hedef:vampiric-touch | hazır | — |
| water-breathing | 3 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| water-walk | 3 | Transmutation | koruma | `hedef:rozet-su-uzeri`, `rozet:ok-hiz-arti` | E2: hedef:rozet-su-uzeri | hazır | — |
| wind-wall | 3 | Evocation | duvar | `duvar-ruzgar` |  | hazır | — |
| arcane-eye | 4 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| aura-of-life | 4 | Abjuration | aura | `koruma-ruh`, `aura:aura-altin` | E2: aura:aura-altin | hazır | — |
| banishment | 4 | Abjuration | ışınlanma | `durum:incapacitated`, `hedef:run-cember` | E2: hedef:run-cember | hazır | — |
| black-tentacles | 4 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `durum:restrained`, `zemin:zemin-dokunac` | E2: zemin:zemin-dokunac | hazır | — |
| blight | 4 | Necromancy | tek hedef | `hedef:alan-nekrotik` | E2: hedef:alan-nekrotik | hazır | — |
| charm-monster | 4 | Enchantment | durum | `durum:charmed`, `hedef:rozet-buyulenme` | E2: hedef:rozet-buyulenme | hazır | — |
| compulsion | 4 | Enchantment | küre/alan | `durum:charmed`, `hedef:rozet-hipnoz` | E2: hedef:rozet-hipnoz | hazır | — |
| confusion | 4 | Enchantment | küre/alan | `alan:alan-psisik` | E2: alan:alan-psisik | hazır | — |
| conjure-minor-elementals | 4 | Conjuration | çağırma | `aura:aura-kirmizi` | E2: aura:aura-kirmizi | hazır | — |
| conjure-woodland-beings | 4 | Conjuration | aura | `alan-kuvvet`, `aura:aura-altin` | E2: aura:aura-altin | hazır | — |
| control-water | 4 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| death-ward | 4 | Abjuration | koruma | `hedef:rozet-olum-korumasi`, `rozet:ok-yenilenme` | E2: hedef:rozet-olum-korumasi | hazır | — |
| dimension-door | 4 | Conjuration | ışınlanma | `isinlan-cikis → isinlan-giris`, `isinlan:dimension-door` | E2: isinlan:dimension-door | hazır | — |
| divination | 4 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| dominate-beast | 4 | Enchantment | işaret | `durum:charmed`, `isaret:isaret-pence` | E2: isaret:isaret-pence | hazır | — |
| fabricate | 4 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| faithful-hound | 4 | Conjuration | çağırma | `yer-tutucu:.spell-zone`, `zemin:zemin-buz-run` | E2: zemin:zemin-buz-run | hazır | — |
| fire-shield | 4 | Evocation | aura | `koruma-ruh`, `aura:aura-kirmizi` | E2: aura:aura-kirmizi | hazır | — |
| freedom-of-movement | 4 | Abjuration | koruma | `koruma-ruh`, `hedef:freedom-of-movement` | E2: hedef:freedom-of-movement | hazır | — |
| giant-insect | 4 | Conjuration | çağırma | `cagir-dogal` |  | hazır | — |
| greater-invisibility | 4 | Illusion | koruma | `css:invisible`, `hedef:rozet-gorunmezlik` | E2: hedef:rozet-gorunmezlik | hazır | — |
| guardian-of-faith | 4 | Conjuration | çağırma | `yer-tutucu:.spell-zone`, `zemin:zemin-duman-halka` | E2: zemin:zemin-duman-halka | hazır | — |
| hallucinatory-terrain | 4 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| ice-storm | 4 | Evocation | küre/alan | `hasar:freeze`, `alan:alan-buz` | E2: alan:alan-buz | hazır | — |
| locate-creature | 4 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| phantasmal-killer | 4 | Illusion | tek hedef | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| polymorph | 4 | Transmutation | dönüşüm | `jeton:biçimin canavar jetonu`, `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| private-sanctum | 4 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| resilient-sphere | 4 | Abjuration | koruma | `hedef:kalkan-kure` | E2: hedef:kalkan-kure | hazır | — |
| secret-chest | 4 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| stone-shape | 4 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| stoneskin | 4 | Transmutation | koruma | `koruma-ruh`, `hedef:stoneskin` | E2: hedef:stoneskin | hazır | — |
| vitriolic-sphere | 4 | Evocation | küre/alan | `hasar:acid`, `alan:vitriolic-sphere` | E2: alan:vitriolic-sphere | hazır | — |
| wall-of-fire | 4 | Evocation | duvar | `duvar-ates`, `hasar:burn` |  | hazır | — |
| animate-objects | 5 | Transmutation | çağırma | `cagir-portal`, `cagir:cagir-portal+ton` | E2: cagir:cagir-portal+ton | hazır | — |
| antilife-shell | 5 | Abjuration | aura | `aura-altin`, `kendi:kalkan-kure`, `aura:zemin-yasam-kabuk` | E2: kendi:kalkan-kure, aura:zemin-yasam-kabuk | hazır | — |
| arcane-hand | 5 | Evocation | çağırma | `cagir-portal`, `cagir:cagir-portal+ton` | E2: cagir:cagir-portal+ton | hazır | — |
| awaken | 5 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| cloudkill | 5 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `hasar:poison`, `zemin:zemin-spor` | E2: zemin:zemin-spor | hazır | — |
| commune | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| commune-with-nature | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| cone-of-cold | 5 | Evocation | koni | `hasar:freeze`, `koni:koni-buz` | E2: koni:koni-buz | hazır | — |
| conjure-elemental | 5 | Conjuration | çağırma | `cagir-portal`, `zemin:zemin-element-girdap`, `cagir:cagir-portal+ton` | E2: zemin:zemin-element-girdap, cagir:cagir-portal+ton | hazır | — |
| contact-other-plane | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| contagion | 5 | Necromancy | tek hedef | `durum:poison`, `hedef:alan-zehir` | E2: hedef:alan-zehir | hazır | — |
| creation | 5 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| dispel-evil-and-good | 5 | Abjuration | koruma | `hedef:iptal-muhur` | E2: hedef:iptal-muhur | hazır | — |
| dominate-person | 5 | Enchantment | işaret | `durum:charmed`, `isaret:isaret-kristal` | E2: isaret:isaret-kristal | hazır | — |
| dream | 5 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| flame-strike | 5 | Evocation | gökten düşen | `alan-isik`, `gokten:gokten-sutun` | E2: gokten:gokten-sutun | hazır | — |
| geas | 5 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| greater-restoration | 5 | Abjuration | iyileştirme | `hedef:iyilestir-buyuk` | E2: hedef:iyilestir-buyuk | hazır | — |
| hallow | 5 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| hold-monster | 5 | Enchantment | durum | `durum:paralyzed`, `hedef:rozet-tutma` | E2: hedef:rozet-tutma | hazır | — |
| insect-plague | 5 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `zemin:zemin-bocek` | E2: zemin:zemin-bocek | hazır | — |
| legend-lore | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mass-cure-wounds | 5 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:hedef-sifa` | E2: hedef:hedef-sifa | hazır | — |
| mislead | 5 | Illusion | koruma | `css:invisible`, `hedef:rozet-gorunmezlik` | E2: hedef:rozet-gorunmezlik | hazır | — |
| modify-memory | 5 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| passwall | 5 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| planar-binding | 5 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| raise-dead | 5 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| reincarnate | 5 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| scrying | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| seeming | 5 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| summon-dragon | 5 | Conjuration | çağırma | `cagir-portal`, `cagir:cagir-portal+ton` | E2: cagir:cagir-portal+ton | hazır | — |
| telekinesis | 5 | Transmutation | durum | `itme-toz`, `durum:restrained`, `hedef:yukselen-toz` | E2: hedef:yukselen-toz | hazır | — |
| telepathic-bond | 5 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| teleportation-circle | 5 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| tree-stride | 5 | Conjuration | ışınlanma | `isinlan-cikis → isinlan-giris`, `isinlan:tree-stride` | E2: isinlan:tree-stride | hazır | — |
| wall-of-force | 5 | Evocation | duvar | `duvar-kuvvet` |  | hazır | — |
| wall-of-stone | 5 | Evocation | duvar | `duvar-tas` |  | hazır | — |
| blade-barrier | 6 | Evocation | duvar | `duvar-bicak` |  | hazır | — |
| chain-lightning | 6 | Evocation | ışın | `isin:isin-sok` | E2: isin:isin-sok | hazır | — |
| circle-of-death | 6 | Necromancy | küre/alan | `alan-nekrotik`, `alan:circle-of-death` | E2: alan:circle-of-death | hazır | — |
| conjure-fey | 6 | Conjuration | çağırma | `darbe-buyu`, `hedef:ruh-hancer` | E2: hedef:ruh-hancer | hazır | — |
| contingency | 6 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| create-undead | 6 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| disintegrate | 6 | Transmutation | ışın | `isin:isin-kuvvet` | E2: isin:isin-kuvvet | hazır | — |
| eyebite | 6 | Necromancy | durum | `css:unconscious`, `durum:frightened`, `hedef:eyebite` | E2: hedef:eyebite | hazır | — |
| find-the-path | 6 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| flesh-to-stone | 6 | Transmutation | durum | `durum:restrained`, `durum-tas-halka (Petrified halkası)`, `hedef:rozet-taslasma` | E2: hedef:rozet-taslasma | hazır | — |
| forbiddance | 6 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| freezing-sphere | 6 | Evocation | küre/alan | `hasar:freeze`, `alan:freezing-sphere` | E2: alan:freezing-sphere | hazır | — |
| globe-of-invulnerability | 6 | Abjuration | koruma | `kendi:kalkan-kure` | E2: kendi:kalkan-kure | hazır | — |
| guards-and-wards | 6 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| harm | 6 | Necromancy | tek hedef | `hedef:alan-nekrotik` | E2: hedef:alan-nekrotik | hazır | — |
| heal | 6 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:heal` | E2: hedef:heal | hazır | — |
| heroes-feast | 6 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| instant-summons | 6 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| irresistible-dance | 6 | Enchantment | durum | `aura:rozet-dans`, `rozet:ok-dezavantaj` | E2: aura:rozet-dans | hazır | — |
| magic-jar | 6 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mass-suggestion | 6 | Enchantment | durum | `durum:charmed`, `hedef:rozet-hipnoz` | E2: hedef:rozet-hipnoz | hazır | — |
| move-earth | 6 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| planar-ally | 6 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| programmed-illusion | 6 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| sunbeam | 6 | Evocation | ışın | `alan-isik`, `css:blinded`, `isin:isin-isik` | E2: isin:isin-isik | hazır | — |
| transport-via-plants | 6 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| true-seeing | 6 | Divination | koruma | `hedef:goz-nabiz` | E2: hedef:goz-nabiz | hazır | — |
| wall-of-ice | 6 | Evocation | duvar | `duvar-buz`, `hasar:freeze` |  | hazır | — |
| wall-of-thorns | 6 | Conjuration | duvar | `duvar-diken` |  | hazır | — |
| wind-walk | 6 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| word-of-recall | 6 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| arcane-sword | 7 | Evocation | çağırma | `darbe-buyu`, `hedef:ruh-hancer` | E2: hedef:ruh-hancer | hazır | — |
| conjure-celestial | 7 | Conjuration | gökten düşen | `yer-tutucu:.spell-zone`, `gokten:gokten-sutun`, `zemin:gokten-sutun` | E2: gokten:gokten-sutun, zemin:gokten-sutun | hazır | — |
| delayed-blast-fireball | 7 | Evocation | zemin | `yer-tutucu:.spell-zone`, `hasar:burn` | renkli altıgen yer tutucusu (spec.color/icon); E2 bağlaması doğrulanmadı | genel | Zemin kutuları (kalıcı büyü alanı dokusu) |
| divine-word | 7 | Evocation | durum | `gokten:gokten-sutun` | E2: gokten:gokten-sutun | hazır | — |
| etherealness | 7 | Conjuration | dönüşüm | `kendi:run-cember` | E2: kendi:run-cember | hazır | — |
| finger-of-death | 7 | Necromancy | tek hedef | `isin:isin-nekrotik` | E2: isin:isin-nekrotik | hazır | — |
| fire-storm | 7 | Evocation | küre/alan | `alan-ates`, `hasar:burn`, `alan:fire-storm` | E2: alan:fire-storm | hazır | — |
| forcecage | 7 | Evocation | durum | `yer-tutucu:.spell-zone`, `hedef:kafes`, `zemin:zemin-kuvvet-kafes` | E2: hedef:kafes, zemin:zemin-kuvvet-kafes | hazır | — |
| magnificent-mansion | 7 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mirage-arcane | 7 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| plane-shift | 7 | Conjuration | ışınlanma | `hedef:run-cember` | E2: hedef:run-cember | hazır | — |
| prismatic-spray | 7 | Evocation | koni | `isin:isin-prizma` | E2: isin:isin-prizma | hazır | — |
| project-image | 7 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| regenerate | 7 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| resurrection | 7 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| reverse-gravity | 7 | Transmutation | küre/alan | `hedef:zemin-ters-yercekimi` | E2: hedef:zemin-ters-yercekimi | hazır | — |
| sequester | 7 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| simulacrum | 7 | Illusion | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| symbol | 7 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| teleport | 7 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| animal-shapes | 8 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| antimagic-field | 8 | Abjuration | aura | `kendi:kalkan-kure` | E2: kendi:kalkan-kure | hazır | — |
| antipathy-sympathy | 8 | Enchantment | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| befuddlement | 8 | Enchantment | tek hedef | `hedef:alan-psisik` | E2: hedef:alan-psisik | hazır | — |
| clone | 8 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| control-weather | 8 | Transmutation | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| demiplane | 8 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| dominate-monster | 8 | Enchantment | işaret | `durum:charmed`, `isaret:isaret-kristal` | E2: isaret:isaret-kristal | hazır | — |
| earthquake | 8 | Transmutation | zemin | `yer-tutucu:.spell-zone`, `css:prone`, `zemin:zemin-deprem-yarigi` | E2: zemin:zemin-deprem-yarigi | hazır | — |
| glibness | 8 | Enchantment | koruma | `kendi:rozet-akici-dil`, `rozet:ok-avantaj` | E2: kendi:rozet-akici-dil | hazır | — |
| holy-aura | 8 | Abjuration | aura | `koruma-kutsama`, `aura:aura-altin` | E2: aura:aura-altin | hazır | — |
| incendiary-cloud | 8 | Conjuration | zemin | `yer-tutucu:.spell-zone`, `hasar:burn`, `zemin:duman-kor` | E2: zemin:duman-kor | hazır | — |
| maze | 8 | Conjuration | ışınlanma | `durum:incapacitated`, `hedef:run-cember` | E2: hedef:run-cember | hazır | — |
| mind-blank | 8 | Abjuration | koruma | `koruma-ruh`, `hedef:mind-blank` | E2: hedef:mind-blank | hazır | — |
| power-word-stun | 8 | Enchantment | durum | `durum:stunned`, `hedef:rozet-sersem` | E2: hedef:rozet-sersem | hazır | — |
| sunburst | 8 | Evocation | küre/alan | `alan-isik`, `css:blinded`, `alan:sunburst` | E2: alan:sunburst | hazır | — |
| tsunami | 8 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| astral-projection | 9 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| foresight | 9 | Divination | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| gate | 9 | Conjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| imprisonment | 9 | Abjuration | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| mass-heal | 9 | Abjuration | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:mass-heal` | E2: hedef:mass-heal | hazır | — |
| meteor-swarm | 9 | Evocation | gökten düşen | `alan-ates`, `hasar:burn`, `gokten:gokten-meteor` | E2: gokten:gokten-meteor | hazır | — |
| power-word-heal | 9 | Enchantment | iyileştirme | `iyilestir-kucuk / iyilestir-buyuk`, `hedef:power-word-heal` | E2: hedef:power-word-heal | hazır | — |
| power-word-kill | 9 | Enchantment | durum | `hedef:durum-olum-sozu` | E2: hedef:durum-olum-sozu | hazır | — |
| prismatic-wall | 9 | Abjuration | duvar | `duvar-prizma` |  | hazır | — |
| shapechange | 9 | Transmutation | dönüşüm | `jeton:biçimin canavar jetonu`, `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| storm-of-vengeance | 9 | Conjuration | gökten düşen | `yer-tutucu:.spell-zone`, `ikon:deafened`, `gokten:gokten-yildirim`, `zemin:gokten-yildirim` | E2: gokten:gokten-yildirim, zemin:gokten-yildirim | hazır | — |
| time-stop | 9 | Transmutation | durum | `kendi:zaman-kure` | E2: kendi:zaman-kure | hazır | — |
| true-polymorph | 9 | Transmutation | dönüşüm | `jeton:biçimin canavar jetonu`, `hedef:donusum-flas` | E2: hedef:donusum-flas | hazır | — |
| true-resurrection | 9 | Necromancy | yok | — | günlük/kart Game Master notu | savaş dışı | — |
| weird | 9 | Illusion | küre/alan | `alan-psisik`, `durum:frightened`, `alan:weird` | E2: alan:weird | hazır | — |
| wish | 9 | Conjuration | yok | `kopyalanan büyünün efekti`, `kendi:wish` | E2: kendi:wish | hazır | — |

## 3. Eksik animasyon aileleri

Çözüm: **kod** mevcut sprite + bağlama/CSS/hue; **E2** depoda olup içe aktarılmamış ham sayfa (`assets-ham/efekt/`, aşağıdaki tablo; içe aktarma ve bağlama CC işi); **Gemini** yeni sayfa (4. bölüm).

| Aile | Büyü | Çözüm | Mevcut kaynak / E2 satırları | Büyüler |
|---|---|---|---|---|
| Zemin kutuları (kalıcı büyü alanı dokusu) (`zemin-kutu`) | 1 | E2 | zemin-kutulari.jpg: lav/kor, spor bulutu, diken/sarmaşık, mor girdap, buz rün halkası, duman halkası, bitki, kara halka | delayed-blast-fireball |

### İçe aktarılmamış E2 ham sayfaları

`assets-ham/efekt/` içinde `data/efekt-kesim.json`’da kaydı olmayan 5 sayfa (Gemini’den gelmiş, `npm run sprite-ice -- --efekt` ile içe aktarılmamış). Satırlar görsel incelemeyle; hepsi siyah zeminli (ikon sayfaları macenta zeminli). Bu sayfalar efekt sayılmadı (hazır değil).

| Sayfa | Satırlar | Karşıladığı aileler |
|---|---|---|
| anka-alev-zemin-dusman.png | (incelenmedi) | — |
| duvar-ek.jpg | (incelenmedi) | — |
| efekt-canavar-3-hexonia.png | (incelenmedi) | — |
| efekt-canavar-3-tutsak.png | (incelenmedi) | — |
| kaynak-ikonlari.jpg | (incelenmedi) | — |

## 4. Önerilen Gemini sayfaları

Yalnız E2 sayfalarında ve mevcut efektlerde karşılığı olmayan ihtiyaçlar. Aynı hücre birden çok büyüyü karşılıyorsa bir kez sayılır. Biçim mevcut sayfalarla aynı: siyah zemin, satır başına bir animasyon, 8 kare (duvar parçaları yatay şerit, `duvar-parcalar` gibi).

| Sayfa adı | Hücre | Hücreler (büyüler) |
|---|---|---|

Toplam 0 Gemini sayfası, 0 hücre.

## 5. Kodla çözülecekler (CC işi)

1 madde. Hepsi yalnız görsel (fxPlan / efekt-baglama / CSS); kural, sayı ve kural sürümü değişmez.

1. **E2 sayfalarının içe aktarılması** — `data/efekt-kesim.json`’a 5 sayfa kaydı (satır/sütun, kesim, tür, boyut) + `npm run sprite-ice -- --efekt`; ardından ailelere bağlama (mermi, koni, gökten düşen, patlama-ek, zemin kutuları, duman/kafes, dönüşüm/kanat, iptal, zaman, silah, işaret/ikon). (5: anka-alev-zemin-dusman.png, duvar-ek.jpg, efekt-canavar-3-hexonia.png, efekt-canavar-3-tutsak.png, kaynak-ikonlari.jpg)

## 6. Savaş dışı büyüler (114)

Efekt gerekmez: kartta "savaş dışı", günlükte Game Master notu (`spell_cast` notu) yeter.

- **0–3** (53): druidcraft, elementalism, mage-hand, mending, message, minor-illusion, prestidigitation, thaumaturgy, alarm, comprehend-languages, create-or-destroy-water, detect-evil-and-good, detect-magic, detect-poison-and-disease, disguise-self, floating-disk, goodberry, identify, illusory-script, purify-food-and-drink, silent-image, speak-with-animals, unseen-servant, animal-messenger, arcane-lock, arcanists-magic-aura, augury, detect-thoughts, enhance-ability, enthrall, find-traps, gentle-repose, knock, locate-animals-or-plants, locate-object, magic-mouth, prayer-of-healing, rope-trick, zone-of-truth, clairvoyance, create-food-and-water, glyph-of-warding, magic-circle, major-image, meld-into-stone, nondetection, phantom-steed, sending, speak-with-dead, speak-with-plants, tiny-hut, tongues, water-breathing
- **4–5** (27): arcane-eye, control-water, divination, fabricate, hallucinatory-terrain, locate-creature, private-sanctum, secret-chest, stone-shape, awaken, commune, commune-with-nature, contact-other-plane, creation, dream, geas, hallow, legend-lore, modify-memory, passwall, planar-binding, raise-dead, reincarnate, scrying, seeming, telepathic-bond, teleportation-circle
- **6–9** (34): contingency, create-undead, find-the-path, forbiddance, guards-and-wards, heroes-feast, instant-summons, magic-jar, move-earth, planar-ally, programmed-illusion, transport-via-plants, wind-walk, word-of-recall, magnificent-mansion, mirage-arcane, project-image, regenerate, resurrection, sequester, simulacrum, symbol, teleport, animal-shapes, antipathy-sympathy, clone, control-weather, demiplane, tsunami, astral-projection, foresight, gate, imprisonment, true-resurrection
