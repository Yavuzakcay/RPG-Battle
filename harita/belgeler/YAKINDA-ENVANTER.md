# Göstermelik özellik envanteri (Görev YAKINDA-SIFIR)

`npx vite-node scripts/yakinda-envanter.ts` üretir; elle düzenlenmez. Ölçüt `src/data/gostermelik.ts` (kilit testi `src/data/gostermelikYok.test.ts` aynı ölçütü kullanır).
Alt sınıf paketleri: `icerik/` (12 paket).

**Göstermelik** = kartta/listede görünüp oyunda karşılığı olmayan kayıt: oluşturucunun "yakında" etiketi ve "Yakında oyuna gelecek" listesi,
alt sınıf/katalog durumu `planli`/`calismiyor`, büyüde `unsupported`, Dungeondex rozeti "Yalnız açıklama" ya da "Game Master işler",
savaş günlüğünde "ek etki uygulanmadı". **Kısmi** serbesttir (bir parçası gerçekten çalışır). **Hikâye / savaş dışı** göstermelik sayılmaz
(kartta öyle yazar).

## Özet

Toplam kayıt: 918 · göstermelik **538** · kısmi 193 · hikâye 38 · savaş dışı 149

| Kategori | göstermelik | kısmi | hikâye | savaş dışı |
|---|---|---|---|---|
| Alt sınıf özelliği | 79 | 9 | 38 | 0 |
| Sınıf özelliği (SRD) | 1 | 2 | 0 | 0 |
| Eşya (SRD / donanım) | 11 | 0 | 0 | 149 |
| Katalog eşyası özelliği | 423 | 104 | 0 | 0 |
| Canavar saldırı eki | 19 | 78 | 0 | 0 |
| Canavar tepkisi | 3 | 0 | 0 | 0 |
| Tür soyu eki | 2 | 0 | 0 | 0 |

Tam çalışan kayıtlar listelenmez (büyü: 339 büyüden `unsupported` 0; feat, Invocation, silah ustalığı: göstermelik 0).

## Alt sınıf özelliği: göstermelik (79)

Uygulama yöntemi: Motor bağlı (imza.ts / karadul.ts eylem-pasif); oluşturucuya mekanik eşlemesi (tür + durum) yüklemede eklenir. Planlı olanlar: Moral dinlenme bağı.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| barbarian/imza_geride_kalan | Wounded Heart (`barbarian/imza_geride_kalan:wounded-heart`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| barbarian/imza_geride_kalan | Strength of the Worn (`barbarian/imza_geride_kalan:strength-of-the-worn`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| barbarian/imza_geride_kalan | Standing in Rage (`barbarian/imza_geride_kalan:standing-in-rage`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| barbarian/imza_geride_kalan | Mourning Wrath (`barbarian/imza_geride_kalan:mourning-wrath`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| barbarian/imza_geride_kalan | Used to Grief (`barbarian/imza_geride_kalan:used-to-grief`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| barbarian/imza_geride_kalan | Risen from Ashes (`barbarian/imza_geride_kalan:risen-from-ashes`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| bard/imza_sair | Verse (`bard/imza_sair:verse`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| bard/imza_sair | Pen's Power (`bard/imza_sair:pens-power`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| bard/imza_sair | Night Verse (`bard/imza_sair:night-verse`) | 3 | durum: planli |
| bard/imza_sair | Refrain (`bard/imza_sair:refrain`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| bard/imza_sair | Undying Verse (`bard/imza_sair:undying-verse`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| bard/imza_sair | Master Poet (`bard/imza_sair:master-poet`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Forge Bond (`cleric/imza_birlik:forge-bond`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Lend a Shoulder (`cleric/imza_birlik:lend-shoulder`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Vigil of Solace (`cleric/imza_birlik:vigil`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Shared Vitality (`cleric/imza_birlik:shared-vitality`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Common Cure (`cleric/imza_birlik:common-cure`) | 8 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| cleric/imza_birlik | Saint of Peace (`cleric/imza_birlik:unbroken-union`) | 17 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| druid/karadul-cemberi | Bewitching Gaze (`druid/karadul-cemberi:bewitching-gaze`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| druid/karadul-cemberi | Spider Shape (`druid/karadul-cemberi:spider-shape`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| druid/karadul-cemberi | Sweet Snare (`druid/karadul-cemberi:sweet-snare`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| druid/karadul-cemberi | Web Sense (`druid/karadul-cemberi:web-sense`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| druid/karadul-cemberi | Final Kiss (`druid/karadul-cemberi:final-kiss`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Noble Upbringing (`fighter/imza_imparator:noble-upbringing`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Decree (`fighter/imza_imparator:decree`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Crown Presence (`fighter/imza_imparator:crown-presence`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Royal Word (`fighter/imza_imparator:royal-word`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Edict (`fighter/imza_imparator:edict`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Wider Throne (`fighter/imza_imparator:wider-throne`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Exalted Throne (`fighter/imza_imparator:exalted-throne`) | 15 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| fighter/imza_imparator | Undying Throne (`fighter/imza_imparator:undying-throne`) | 15 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Elder Wisdom (`monk/imza_bilge:elder-wisdom`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Mind Might (`monk/imza_bilge:mind-might`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Patience (`monk/imza_bilge:patience`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Calm Word (`monk/imza_bilge:calm-word`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Greater Mind Might (`monk/imza_bilge:greater-mind-might`) | 11 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Nimble Elder (`monk/imza_bilge:nimble-elder`) | 11 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| monk/imza_bilge | Final Lesson (`monk/imza_bilge:final-lesson`) | 17 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| paladin/imza_hizir | Just in Time (`paladin/imza_hizir:just-in-time`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| paladin/imza_hizir | Sense of Need (`paladin/imza_hizir:sense-of-need`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| paladin/imza_hizir | Aura of Hard Times (`paladin/imza_hizir:aura-hard-times`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| paladin/imza_hizir | Miracle in Time (`paladin/imza_hizir:miracle-in-time`) | 15 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| paladin/imza_hizir | The Hastening Road (`paladin/imza_hizir:hastening-road`) | 20 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Web Lore (`ranger/imza_ciftci:farm-lore`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Spore Pouch (`ranger/imza_ciftci:provisions`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Defensive Spores (`ranger/imza_ciftci:defensive-spores`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Spore Cloud (`ranger/imza_ciftci:harvest`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Fungal Blood (`ranger/imza_ciftci:spore-hardened`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Ripe Spores (`ranger/imza_ciftci:bounty`) | 11 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | Web Sense (`ranger/imza_ciftci:web-sense`) | 11 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_ciftci | One with the Web (`ranger/imza_ciftci:one-with-web`) | 15 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Deep Breath (`ranger/imza_dalgic:deep-breath`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Harpoon Gun (`ranger/imza_dalgic:harpoon-gun`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Harpoon (`ranger/imza_dalgic:harpoon`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Reel In (`ranger/imza_dalgic:reel-in`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Pressure-Born (`ranger/imza_dalgic:pressure-born`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Cast Net (`ranger/imza_dalgic:net-cast`) | 7 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | Twin Line (`ranger/imza_dalgic:twin-line`) | 11 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| ranger/imza_dalgic | The Bends (`ranger/imza_dalgic:vurgun`) | 15 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Verdict (`rogue/imza_infazci:verdict`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Masked Justice (`rogue/imza_infazci:masked-justice`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Final Warning (`rogue/imza_infazci:final-warning`) | 9 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Intervention (`rogue/imza_infazci:intervention`) | 9 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Relentless Pursuit (`rogue/imza_infazci:relentless-pursuit`) | 13 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| rogue/imza_infazci | Execution (`rogue/imza_infazci:execution`) | 17 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| sorcerer/imza_dunganga | Standing Firm (`sorcerer/imza_dunganga:standing-firm`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| sorcerer/imza_dunganga | Basket (`sorcerer/imza_dunganga:basket`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| sorcerer/imza_dunganga | Nightmare (`sorcerer/imza_dunganga:nightmare`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| sorcerer/imza_dunganga | Call of Dunganga (`sorcerer/imza_dunganga:call`) | 18 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| warlock/imza_astrolog | Star Reading (`warlock/imza_astrolog:star-reading`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| warlock/imza_astrolog | Sky Guide (`warlock/imza_astrolog:sky-guide`) | 3 | durum: planli |
| warlock/imza_astrolog | Fate Turned (`warlock/imza_astrolog:fate-turned`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| warlock/imza_astrolog | Comet (`warlock/imza_astrolog:comet`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| warlock/imza_astrolog | Seal of Fate (`warlock/imza_astrolog:seal-of-fate`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| wizard/imza_harita | Read the Land (`wizard/imza_harita:read-the-land`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| wizard/imza_harita | Mark the Ground (`wizard/imza_harita:mark-the-ground`) | 3 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| wizard/imza_harita | Rewrite the Ground (`wizard/imza_harita:rewrite-the-ground`) | 6 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| wizard/imza_harita | Drawn Wall (`wizard/imza_harita:drawn-wall`) | 10 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |
| wizard/imza_harita | Bird's-Eye Plan (`wizard/imza_harita:birds-eye`) | 14 | oluşturucu "yakında" (özellikte mekanik/ilkel yok) |

## Sınıf özelliği (SRD): göstermelik (1)

Uygulama yöntemi: Savaş dışı (hikâye) etiketi.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| rogue | Thieves’ Cant (`rogue:thieves-cant`) | 1 | Savaş dışı (hikâye): gizli dil; savaşta mekanik karşılığı yok. |

## Eşya (SRD / donanım): göstermelik (11)

Uygulama yöntemi: Eşya paket ilkeli ya da mevcut eşya alanı (onHit, use, effects); kod bağlıysa prospektüs rozeti.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| esya | Poisoner's Kit (`poisoners-kit`) |  | veride mekanik yok ("Yalnız açıklama") |
| esya | Berserker Axe (`berserker-axe`) |  | Game Master — savaşta uygulanmaz: lanet (uyum bozulmaz, kana susama WIS save) — eşya laneti ilkeli yok |
| esya | Defender (`defender`) |  | Game Master — savaşta uygulanmaz: silah bonusunu tur başında AC'ye aktarma seçimi — eşya seçim kancası yok |
| esya | Energy Bow (`energy-bow`) |  | Game Master — savaşta uygulanmaz: enerji oku (ok yaratma, menzil seçimi) — eşya saldırı biçimi kancası yok |
| esya | Hat of Many Spells (`hat-of-many-spells`) |  | Game Master — savaşta uygulanmaz: rastgele büyü tablosu — eşya büyüsünde rastgele sonuç yok |
| esya | Nine Lives Stealer (`nine-lives-stealer`) |  | Game Master — savaşta uygulanmaz: anında öldürme (HP ≤ 100, CON save, yük) — eşya isabet kancasında ölüm yok |
| esya | Quarterstaff of the Acrobat (`quarterstaff-of-the-acrobat`) |  | Game Master — savaşta uygulanmaz: biçim değiştirme (sırık, yay) ve Acrobatics — eşya biçim kancası yok |
| esya | Rod of Lordly Might (`rod-of-lordly-might`) |  | Game Master — savaşta uygulanmaz: altı düğmeli biçim değişimi (silah, merdiven, kilit) — eşya biçim kancası yok |
| esya | Talisman of Pure Good (`talisman-of-pure-good`) |  | Game Master — savaşta uygulanmaz: kötü uyumlu tutana hasar, uçurum açma yükü — hizalanma savaşa girmez |
| esya | Talisman of Ultimate Evil (`talisman-of-ultimate-evil`) |  | Game Master — savaşta uygulanmaz: iyi uyumlu tutana hasar, uçurum yükü — hizalanma savaşa girmez |
| esya | Vorpal Sword (`vorpal-sword`) |  | Game Master — savaşta uygulanmaz: doğal 20'de kafa kesme — eşya isabet kancasında ölüm yok |

## Katalog eşyası özelliği: göstermelik (423)

Uygulama yöntemi: Paket ilkeli (eşya `paket.s136` katmanı, kural sürümü 136); sığmayanda en yakın çalışan karşılık.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| giantbreaker-blade | Giantbreaker Blade: Dev Duruşu (`giantbreaker-blade#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starcleave | Starcleave: Odak Yırtığı (`starcleave#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starcleave | Starcleave: Zihin Kırığı (`starcleave#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-maw | Crimson Maw: Kan İçen (`crimson-maw#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-maw | Crimson Maw: Yıkım Bedeli (`crimson-maw#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mute-iron | Mute Iron: Sözü Kes (`mute-iron#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| duelists-signet | Duelist's Signet: Zarif Duruş (`duelists-signet#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| duelists-signet | Duelist's Signet: Meydan Oku (`duelists-signet#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| duelists-signet | Duelist's Signet: Keskin Karşılık (`duelists-signet#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dirge-blade | Dirge Blade: İki Ton (3 yük, uzun dinlenme 1d3) (`dirge-blade#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| windpoise | Windpoise: Kasırga Kesimi (`windpoise#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stormbrand | Stormbrand: Silahın ek etkisi (`stormbrand#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| whispering-rapier | Whispering Rapier: Silahın ek etkisi (`whispering-rapier#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| whispering-rapier | Whispering Rapier: Ürperti Fısıltısı (`whispering-rapier#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stride-scimitar | Stride Scimitar: Atik Adım (`stride-scimitar#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| blooddrinker | Blooddrinker: Yan El Siperi (`blooddrinker#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| blooddrinker | Blooddrinker: Derin Yara (`blooddrinker#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| gloomfang | Gloomfang: Silahın ek etkisi (`gloomfang#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| gloomfang | Gloomfang: Gölge Avcısı (`gloomfang#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spiteful-dagger | Spiteful Dagger: Gölgeden Vuruş (`spiteful-dagger#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spiteful-dagger | Spiteful Dagger: Zihin Çelme (`spiteful-dagger#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frostbite-dagger | Frostbite Dagger: Silahın ek etkisi (`frostbite-dagger#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frostbite-dagger | Frostbite Dagger: Buz Karşılığı (`frostbite-dagger#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| firstblood-shortsword | Firstblood Shortsword: İlk Çizik (`firstblood-shortsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vigil-halberd | Vigil Halberd: Tetikte Gözcü (`vigil-halberd#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vigil-halberd | Vigil Halberd: Durduran Tepki (`vigil-halberd#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| embermaw-greataxe | Embermaw Greataxe: Kor Savurması (`embermaw-greataxe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| breeze-glaive | Breeze Glaive: Silahın ek etkisi (`breeze-glaive#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| breeze-glaive | Breeze Glaive: Yel Süpürmesi (`breeze-glaive#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| breeze-glaive | Breeze Glaive: Mühür Bozma (`breeze-glaive#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| wyrmbreath-glaive | Wyrmbreath Glaive: Element Aşıla (`wyrmbreath-glaive#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellbreaker-battleaxe | Spellbreaker Battleaxe: Odak Yıkan (`spellbreaker-battleaxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dawnseal-mace | Dawnseal Mace: Şafak Halesi (`dawnseal-mace#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dawnseal-mace | Dawnseal Mace: Sönmeyen Nefes (1 yük, uzun dinlenme) (`dawnseal-mace#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dawnseal-mace | Dawnseal Mace: Güneş Huzmesi (1 yük, uzun dinlenme) (`dawnseal-mace#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shellbreaker-maul | Shellbreaker Maul: Kabuk Yaran (`shellbreaker-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shellbreaker-maul | Shellbreaker Maul: Sarsıcı Kritik (`shellbreaker-maul#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| chainbreaker-warhammer | Chainbreaker Warhammer: Bağları Parçala (`chainbreaker-warhammer#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| four-seasons-flail | Four-Seasons Flail: Mevsim Değiştir (`four-seasons-flail#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shockwave-maul | Shockwave Maul: İniş Sarsıntısı (`shockwave-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shockwave-maul | Shockwave Maul: Kırık Kan (`shockwave-maul#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tempest-trident | Tempest Trident: Silahın ek etkisi (`tempest-trident#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tempest-trident | Tempest Trident: Gök Patlaması (`tempest-trident#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dusklight-spear | Dusklight Spear: Gölge Kesimi (`dusklight-spear#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tidecaller-trident | Tidecaller Trident: Su Çağrısı (`tidecaller-trident#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| homing-pike | Homing Pike: Silahın ek etkisi (`homing-pike#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| homing-pike | Homing Pike: Yüksekten Saplama (`homing-pike#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| staff-of-the-confluence | Staff of the Confluence: Büyü Pili (1 yük, uzun dinlenme) (`staff-of-the-confluence#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| staff-of-the-confluence | Staff of the Confluence: Element Uyumu (1 yük, kısa dinlenme) (`staff-of-the-confluence#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ashen-bone-staff | Ashen Bone Staff: Solgun Emme (`ashen-bone-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ashen-bone-staff | Ashen Bone Staff: Çürütme (2 yük, uzun dinlenme 1d2) (`ashen-bone-staff#3`) |  | eşya büyüsünde yük maliyeti uygulanmıyor (2 yük yerine 1 düşer) ve Necromancy save dezavantajı yok; kanca |
| hoarfrost-staff | Hoarfrost Staff: Silahın ek etkisi (`hoarfrost-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| hoarfrost-staff | Hoarfrost Staff: Ayaz Yüreği (`hoarfrost-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| hoarfrost-staff | Hoarfrost Staff: Buz Kıskacı (`hoarfrost-staff#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkweave-staff | Sparkweave Staff: Kıvılcım Akışı (`sparkweave-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkweave-staff | Sparkweave Staff: Büyü Kesen (1 yük, uzun dinlenme) (`sparkweave-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| purging-wand-staff | Purging Wand-Staff: Su ve Arındırma (3 yük, uzun dinlenme 1d3) (`purging-wand-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skylight-longbow | Skylight Longbow: Gök İvmesi (1 yük, uzun dinlenme) (`skylight-longbow#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| deadeye-longbow | Deadeye Longbow: Keskin Nişan (`deadeye-longbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| deadeye-longbow | Deadeye Longbow: Kule Üstünlüğü (`deadeye-longbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| forcebolt-hand-crossbow | Forcebolt Hand Crossbow: Silahın ek etkisi (`forcebolt-hand-crossbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| forcebolt-hand-crossbow | Forcebolt Hand Crossbow: Gölge Koru (`forcebolt-hand-crossbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| giant-sinew-longbow | Giant-Sinew Longbow: Ağır Çekiş (`giant-sinew-longbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| giant-sinew-longbow | Giant-Sinew Longbow: Sarsan Ok (`giant-sinew-longbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twinspark-greataxe | Twinspark Greataxe: Sıçrayan Kıvılcım (`twinspark-greataxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twinspark-greataxe | Twinspark Greataxe: Alev Halesi (2 yük, UD 1d2) (`twinspark-greataxe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| brimstone-flail | Brimstone Flail: Aşındıran Darbe (3 yük, UD 1d3) (`brimstone-flail#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| glacierbreak-maul | Glacierbreak Maul: Donmuş Zemin (`glacierbreak-maul#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| glacierbreak-maul | Glacierbreak Maul: Buzul Darbesi (2 yük, UD 1d2) (`glacierbreak-maul#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scaldstream-battleaxe | Scaldstream Battleaxe: Silahın ek etkisi (`scaldstream-battleaxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scaldstream-battleaxe | Scaldstream Battleaxe: Buhar Gözü (`scaldstream-battleaxe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scaldstream-battleaxe | Scaldstream Battleaxe: Kaynayan Kesim (2 yük, UD 1d2) (`scaldstream-battleaxe#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mirefang-scimitar | Mirefang Scimitar: Batak Dumanı (2 yük, UD 1d2) (`mirefang-scimitar#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| webrender-longsword | Webrender Longsword: Silahın ek etkisi (`webrender-longsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| webrender-longsword | Webrender Longsword: İpek Bağ (2 yük, UD 1d2) (`webrender-longsword#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| pitchtorch-club | Pitchtorch Club: Körüklü Alev (`pitchtorch-club#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkling-handaxe | Sparkling Handaxe: Metal Çekimi (`sparkling-handaxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| lancers-charge-lance | Lancer's Charge Lance: Silahın ek etkisi (`lancers-charge-lance#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| lancers-charge-lance | Lancer's Charge Lance: Süvari Hücumu (`lancers-charge-lance#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| barbed-chain-whip | Barbed Chain Whip: Zincir Çekişi (3 yük, UD 1d3) (`barbed-chain-whip#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sunstar-morningstar | Sunstar Morningstar: Şafak Patlaması (2 yük, UD 1d2) (`sunstar-morningstar#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| delvers-war-pick | Delver's War Pick: Kaya Yaran (`delvers-war-pick#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| delvers-war-pick | Delver's War Pick: Zırh Çatlağı (2 yük, UD 1d2) (`delvers-war-pick#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silent-needle-blowgun | Silent Needle Blowgun: Silahın ek etkisi (`silent-needle-blowgun#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silent-needle-blowgun | Silent Needle Blowgun: Fısıltı Atışı (`silent-needle-blowgun#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silent-needle-blowgun | Silent Needle Blowgun: Uyku İğnesi (3 yük, UD 1d3) (`silent-needle-blowgun#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starstone-sling | Starstone Sling: Silahın ek etkisi (`starstone-sling#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starstone-sling | Starstone Sling: Sarsan Taş (2 yük, UD 1d2) (`starstone-sling#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tide-sickle | Tide Sickle: Kıyı Üstünlüğü (`tide-sickle#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silverneedle-dart | Silverneedle Dart: Gümüş Uç (`silverneedle-dart#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skyfall-heavy-crossbow | Skyfall Heavy Crossbow: Kanat Kıran (`skyfall-heavy-crossbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skyfall-heavy-crossbow | Skyfall Heavy Crossbow: Çekme Halatı (2 yük, UD 1d2) (`skyfall-heavy-crossbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| battering-ram-staff | Battering Ram Staff: Koç Darbesi (`battering-ram-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| battering-ram-staff | Battering Ram Staff: Sarsan Toslama (2 yük, UD 1d2) (`battering-ram-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stormbolt-javelin | Stormbolt Javelin: Yüksek Gerilim (`stormbolt-javelin#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| earthshatter-maul | Earthshatter Maul: Yer Vuruşu (2 yük, UD 1d2) (`earthshatter-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| hooklash-glaive | Hooklash Glaive: Kanca Çekişi (3 yük, UD 1d3) (`hooklash-glaive#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| gale-light-hammer | Gale Light Hammer: Rüzgâr İtişi (1 yük, KD) (`gale-light-hammer#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vaulting-pike | Vaulting Pike: Sırık Sıçraması (`vaulting-pike#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| oathshatter-warhammer | Oathshatter Warhammer: Kuvvet Vuruşu (1 yük, KD) (`oathshatter-warhammer#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-whisper | Crimson Whisper: Kızıl Sis (2 yük, UD 1d2) (`crimson-whisper#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| nightjudge-scimitar | Nightjudge Scimitar: Kör Eden Gölge (`nightjudge-scimitar#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| nightjudge-scimitar | Nightjudge Scimitar: Sessiz Kesim (2 yük, UD 1d2) (`nightjudge-scimitar#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| hellcinder-hand-crossbow | Hellcinder Hand Crossbow: Pusu Alevi (`hellcinder-hand-crossbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowveil-shortbow | Shadowveil Shortbow: Gölge Nişanı (`shadowveil-shortbow#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowveil-shortbow | Shadowveil Shortbow: Körleştirici Ok (2 yük, UD 1d2) (`shadowveil-shortbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| archmages-conduit-staff | Archmage's Conduit Staff: Örgü Emici (`archmages-conduit-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sovereigns-staff | Sovereign's Staff: Hükümdar Karşılığı (2 yük, UD 1d2) (`sovereigns-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| resonance-staff | Resonance Staff: Silahın ek etkisi (`resonance-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| resonance-staff | Resonance Staff: Element Yankısı (`resonance-staff#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| harmonic-rapier | Harmonic Rapier: Silahın ek etkisi (`harmonic-rapier#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| harmonic-rapier | Harmonic Rapier: Uyumlu Tını (1 yük, KD) (`harmonic-rapier#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| staff-of-arcane-benediction | Staff of Arcane Benediction: Güçlü Kutsama (`staff-of-arcane-benediction#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sylvan-voice-scimitar | Sylvan Voice Scimitar: Büyüsel Kavrayış (`sylvan-voice-scimitar#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shattervow-greatsword | Shattervow Greatsword: Son Hüküm (Tek Kullanım) (`shattervow-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| marshals-banner-longsword | Marshal's Banner Longsword: Silahın ek etkisi (`marshals-banner-longsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| marshals-banner-longsword | Marshal's Banner Longsword: Coşturan İnfaz (`marshals-banner-longsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| marshals-banner-longsword | Marshal's Banner Longsword: Komutan Buyruğu (2 yük, UD 1d2) (`marshals-banner-longsword#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| banshees-wail-shortbow | Banshee's Wail Shortbow: Ürperten Ok (3 yük, UD 1d3) (`banshees-wail-shortbow#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| pactbound-warhammer | Pactbound Warhammer: Bağ Gücü (`pactbound-warhammer#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scourge-of-torment-mace | Scourge of Torment Mace: Azap Patlaması (`scourge-of-torment-mace#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bloodrite-dagger | Bloodrite Dagger: Kan Adakı (`bloodrite-dagger#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bloodrite-dagger | Bloodrite Dagger: İsabet Bereketi (`bloodrite-dagger#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| unbound-balance-staff | Unbound Balance Staff: Yalın Yumruk (`unbound-balance-staff#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frenzied-blood-flail | Frenzied Blood Flail: Kanla Diril (`frenzied-blood-flail#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frenzied-blood-flail | Frenzied Blood Flail: Doymayan Öfke (`frenzied-blood-flail#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| flame-siphon-greatsword | Flame-Siphon Greatsword: Can Sömürüsü (`flame-siphon-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| flame-siphon-greatsword | Flame-Siphon Greatsword: Yanan Yarık (2 yük, UD 1d2) (`flame-siphon-greatsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frostcrescent-greatsword | Frostcrescent Greatsword: Silahın ek etkisi (`frostcrescent-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frostcrescent-greatsword | Frostcrescent Greatsword: Ayaz Hilali (2 yük, UD 1d2) (`frostcrescent-greatsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| corkscrew-executioner-sword | Corkscrew Executioner Sword: Dönen İnfaz (2 yük, UD 1d2) (`corkscrew-executioner-sword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| riftbreaker-greatsword | Riftbreaker Greatsword: Yerçekimi Yarığı (2 yük, UD 1d2) (`riftbreaker-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| whirlwind-katana | Whirlwind Katana: Çelik Dansı (2 yük, UD 1d2) (`whirlwind-katana#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mooncut-katana | Mooncut Katana: Kından Kesim (3 yük, UD 1d3) (`mooncut-katana#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bloodtide-katana | Bloodtide Katana: Kızıl Yara (`bloodtide-katana#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bloodtide-katana | Bloodtide Katana: Kan Yayı (2 yük, UD 1d2) (`bloodtide-katana#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| horizonlight-greatsword | Horizonlight Greatsword: Altın Ufuk Dalgası (2 yük, UD 1d2) (`horizonlight-greatsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| blackflame-oathblade | Blackflame Oathblade: Kara Alev Yargısı (2 yük, UD 1d2) (`blackflame-oathblade#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| golden-poise-greatsword | Golden Poise Greatsword: Sarsılmaz Duruş (2 yük, UD 1d2) (`golden-poise-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| cinderfrost-katana | Cinderfrost Katana: Buzlu Yıldırım (2 yük, UD 1d2) (`cinderfrost-katana#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twin-starblades | Twin Starblades: Yıldız Çekimi (2 yük, UD 1d2) (`twin-starblades#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| nebula-wing-scimitar | Nebula Wing Scimitar: Bulutsu Mayınları (3 yük, UD 1d3) (`nebula-wing-scimitar#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stardust-flail | Stardust Flail: Yıldız Halkası (2 yük, UD 1d2) (`stardust-flail#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| meteor-jaw-war-pick | Meteor Jaw War Pick: Gök Dikeni (3 yük, UD 1d3) (`meteor-jaw-war-pick#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| cinderdrag-maul | Cinderdrag Maul: Kızgın Hücum (2 yük, UD 1d2) (`cinderdrag-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sawtooth-wheel-greataxe | Sawtooth Wheel Greataxe: Dönen Dişli (2 yük, UD 1d2) (`sawtooth-wheel-greataxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| homing-forge-hammer | Homing Forge Hammer: Silahın ek etkisi (`homing-forge-hammer#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| homing-forge-hammer | Homing Forge Hammer: Ağır Fırlatış (`homing-forge-hammer#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| homing-forge-greataxe | Homing Forge Greataxe: Bumerang Kesimi (2 yük, UD 1d2) (`homing-forge-greataxe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowbloom-maul | Shadowbloom Maul: Üçlü Çöküş (2 yük, UD 1d2) (`shadowbloom-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scarlet-anvil-maul | Scarlet Anvil Maul: Çürük Darbesi (2 yük, UD 1d2) (`scarlet-anvil-maul#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bellringer-mace | Bellringer Mace: Çınlayan Tokmak (1 yük, KD) (`bellringer-mace#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkforge-hammer | Sparkforge Hammer: Silahın ek etkisi (`sparkforge-hammer#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| blindspot-backhand-blades | Blindspot Backhand Blades: Kör Nokta Kayışı (3 yük, UD 1d3) (`blindspot-backhand-blades#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| luster-twinblade | Luster Twinblade: Parlaklık Yükü (`luster-twinblade#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| luster-twinblade | Luster Twinblade: Altın Girdap Işını (`luster-twinblade#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bloodrite-trident | Bloodrite Trident: Kızıl Ayin (2 yük, UD 1d2) (`bloodrite-trident#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skybolt-spear | Skybolt Spear: Kadim Şimşek Atışı (2 yük, UD 1d2) (`skybolt-spear#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| windspiral-pike | Windspiral Pike: Hortum Burgusu (2 yük, UD 1d2) (`windspiral-pike#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ribbon-whip-blade | Ribbon Whip-Blade: Jilet Uzaması (2 yük, KD) (`ribbon-whip-blade#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dryleaf-handwraps | Dryleaf Handwraps: Avuç Patlaması (2 yük, KD) (`dryleaf-handwraps#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| gale-footwraps | Gale Footwraps: Silahın ek etkisi (`gale-footwraps#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| gale-footwraps | Gale Footwraps: Gökten İniş Tekmesi (2 yük, UD 1d2) (`gale-footwraps#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ember-perfume-bottle | Ember Perfume Bottle: Silahın ek etkisi (`ember-perfume-bottle#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ember-perfume-bottle | Ember Perfume Bottle: Yürüyen Kıvılcım (2 yük, UD 1d2) (`ember-perfume-bottle#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| storm-perfume-bottle | Storm Perfume Bottle: Silahın ek etkisi (`storm-perfume-bottle#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| storm-perfume-bottle | Storm Perfume Bottle: Kıvılcım Yağmuru (2 yük, UD 1d2) (`storm-perfume-bottle#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frost-perfume-bottle | Frost Perfume Bottle: Ayaz Sisi (1 yük, KD) (`frost-perfume-bottle#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-needle-rapier | Crimson Needle Rapier: Kızıl Çürük (`crimson-needle-rapier#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-needle-rapier | Crimson Needle Rapier: İğne Hücumu (2 yük, UD 1d2) (`crimson-needle-rapier#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ravenwing-leather | Ravenwing Leather: Yüksek Avcı (`ravenwing-leather#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mossmantle-armor | Mossmantle Armor: Yeşil Kök (`mossmantle-armor#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| moonshift-hide | Moonshift Hide: Ay Koruması (`moonshift-hide#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sporewarden-leather | Sporewarden Leather: Spor Kesesi (2 yük, UD 1d2) (`sporewarden-leather#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-stalker-leather | Crimson Stalker Leather: Zayıf Nokta Aurası (`crimson-stalker-leather#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twilight-leather | Twilight Leather: Zırh ek etkisi (`twilight-leather#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twilight-leather | Twilight Leather: Gölge Koruması (`twilight-leather#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| corsair-captains-coat | Corsair Captain's Coat: Zırh ek etkisi (`corsair-captains-coat#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| corsair-captains-coat | Corsair Captain's Coat: Kaptanın Emri (1 yük, UD) (`corsair-captains-coat#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| minstrels-favor-jerkin | Minstrel's Favor Jerkin: Paylaşılan Moral (`minstrels-favor-jerkin#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowknight-half-plate | Shadowknight Half Plate: Gölge Zırhı (`shadowknight-half-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| venomcarapace-scale | Venomcarapace Scale: Spor Patlaması (2 yük, UD 1d2) (`venomcarapace-scale#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| barkweave-breastplate | Barkweave Breastplate: Meşe Yansıması (`barkweave-breastplate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkmesh-chain-shirt | Sparkmesh Chain Shirt: Çarpan Halka (2 yük, UD 1d2) (`sparkmesh-chain-shirt#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mindward-half-plate | Mindward Half Plate: Zihin Dirilişi (`mindward-half-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sunburst-breastplate | Sunburst Breastplate: Kamaştıran Hare (`sunburst-breastplate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| slipstream-chain-shirt | Slipstream Chain Shirt: Kaygan Şifa (`slipstream-chain-shirt#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| hellforge-plate | Hellforge Plate: Kor Karşılığı (`hellforge-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| plate-of-endurance | Plate of Endurance: Kaya Duruşu (`plate-of-endurance#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| devouring-bone-plate | Devouring Bone Plate: Zırh ek etkisi (`devouring-bone-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| devouring-bone-plate | Devouring Bone Plate: Avcı İştahı (`devouring-bone-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| reapers-iron-plate | Reaper's Iron Plate: Zırh ek etkisi (`reapers-iron-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| reapers-iron-plate | Reaper's Iron Plate: Ölü Feryadı (1 yük, UD) (`reapers-iron-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| plate-of-devotion | Plate of Devotion: Zırh ek etkisi (`plate-of-devotion#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| plate-of-devotion | Plate of Devotion: Ebedi Adanmışlık (1 yük, UD) (`plate-of-devotion#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| scorched-iron-plate | Scorched Iron Plate: Zırh ek etkisi (`scorched-iron-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| forcewave-chain-mail | Forcewave Chain Mail: Zırh ek etkisi (`forcewave-chain-mail#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| forcewave-chain-mail | Forcewave Chain Mail: Kuvvet Geri Tepmesi (`forcewave-chain-mail#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| weavewoven-robe | Weavewoven Robe: Cübbe ek etkisi (`weavewoven-robe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| weavewoven-robe | Weavewoven Robe: Örgü Yutucu (`weavewoven-robe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| resonant-caster-robe | Resonant Caster Robe: Gür Cantrip (`resonant-caster-robe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| resonant-caster-robe | Resonant Caster Robe: Canlı Hare (`resonant-caster-robe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| soulmender-monk-vest | Soulmender Monk Vest: Akıcı Karşılık (`soulmender-monk-vest#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| soulmender-monk-vest | Soulmender Monk Vest: Sakin Ruh (`soulmender-monk-vest#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tidecaller-robe | Tidecaller Robe: Sulu Diriliş (`tidecaller-robe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| tidecaller-robe | Tidecaller Robe: Dalga Çağrısı (1 yük, KD) (`tidecaller-robe#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| venomweaver-robe | Venomweaver Robe: Zehir İzi (`venomweaver-robe#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| walking-bastion-shield | Walking Bastion Shield: Hisar Karşılığı (2 yük, UD 1d2) (`walking-bastion-shield#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| deflector-knight-shield | Deflector Knight Shield: Kalkan ek etkisi (`deflector-knight-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| deflector-knight-shield | Deflector Knight Shield: Mermi Saptırma (2 yük, UD 1d2) (`deflector-knight-shield#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dreadwall-shield | Dreadwall Shield: Kalkan ek etkisi (`dreadwall-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dreadwall-shield | Dreadwall Shield: Dehşet Yüzü (`dreadwall-shield#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| cinderback-shield | Cinderback Shield: Alevli Siper (2 yük, UD 1d2) (`cinderback-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadecloak-greatshield | Shadecloak Greatshield: Karanlık Perdesi (1 yük, KD) (`shadecloak-greatshield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| briarvine-shield | Briarvine Shield: Dikenli Sarmaşık (1 yük, KD) (`briarvine-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| piercing-knight-shield | Piercing Knight Shield: Siperli Saplama (`piercing-knight-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellmirror-greatshield | Spellmirror Greatshield: Ayna Yansıtması (3 yük, UD 1d3) (`spellmirror-greatshield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| one-eyed-mortar-shield | One-Eyed Mortar Shield: Havan Atışı (2 yük, UD 1d2) (`one-eyed-mortar-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| flamevisage-greatshield | Flamevisage Greatshield: Kalkan Alevi (2 yük, UD 1d2) (`flamevisage-greatshield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| barbed-monolith-shield | Barbed Monolith Shield: Dikenli İtiş (`barbed-monolith-shield#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| raptor-feather-coat | Raptor Feather Coat: Atlayış Kesimi (`raptor-feather-coat#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| bramble-iron-plate | Bramble Iron Plate: Dikenli Temas (`bramble-iron-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silentblade-scale | Silentblade Scale: Zırh ek etkisi (`silentblade-scale#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silentblade-scale | Silentblade Scale: Suskun Adım (`silentblade-scale#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-fiend-plate | Crimson Fiend Plate: Kızıl Bedel (`crimson-fiend-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| royal-remnant-plate | Royal Remnant Plate: Kraliyet Dirilişi (`royal-remnant-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vigil-shroud-robe | Vigil Shroud Robe: Sükûnet Halesi (`vigil-shroud-robe#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| verdigris-bastion-plate | Verdigris Bastion Plate: Zırh ek etkisi (`verdigris-bastion-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| verdigris-bastion-plate | Verdigris Bastion Plate: Kaya Kütlesi (`verdigris-bastion-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellblade-coat | Spellblade Coat: Silah Sanatı Odağı (`spellblade-coat#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| primordial-knight-plate | Primordial Knight Plate: Zırh ek etkisi (`primordial-knight-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| primordial-knight-plate | Primordial Knight Plate: Kadim Şekil Gücü (`primordial-knight-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| solitude-knight-plate | Solitude Knight Plate: Zırh ek etkisi (`solitude-knight-plate#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| solitude-knight-plate | Solitude Knight Plate: Siper Karşılığı (`solitude-knight-plate#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| abandoned-phylactery-pendulum | Abandoned Phylactery Pendulum: Kadim İrade Kıran (`abandoned-phylactery-pendulum#3`) |  | MORA-GUC-BAGLA B4: bağlanmadı; durum bağışıklığını kurtulma avantajına indiren ilkel yok (KATALOG-SIGMAYAN). |
| robe-of-the-blindspot | Robe of the Blindspot: Set Sinerjisi (Filakteri Sarkacı ile) (`robe-of-the-blindspot#6`) |  | MORA-GUC-BAGLA B4: bağlanmadı; başka eşyanın kaynağına yük ekleyen tetik (suret korkutunca) ve sahibine karşı atılan Counterspell/Dispel Magic zarına dezavantaj ilkeli yok (KATALOG-SIGMAYAN). |
| mountain-crushers-chained-monolith | Mountain-Crusher's Chained Monolith: Sütun Sarsıntısı (`mountain-crushers-chained-monolith#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| champions-crag-harness | Champion's Crag Harness: "Sağlam Oyuncak!" Meydan Okuması (2/UD, Bonus Eylem) (`champions-crag-harness#5`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| champions-crag-harness | Champion's Crag Harness: Set Sinerjisi (Zincirli Dikilitaş ile — Altıgen Bilardosu) (`champions-crag-harness#6`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| kaltakkirans-maw-chain-greatsword | Kaltakkıran: Zırha Kilitli Bağ (`kaltakkirans-maw-chain-greatsword#0`) |  | zırh bağı kancası yok; zırhsız kullanım engellenemediği için +3 ve üç fiziksel tür motora verilmedi (taban Greatsword yalın) |
| kaltakkirans-maw-chain-greatsword | Kaltakkıran: Çift Form Geçişi (`kaltakkirans-maw-chain-greatsword#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| kaltakkirans-maw-chain-greatsword | Kaltakkıran: Boğucu Kıskaç ve Zaaf Akımı (2 yük, UD; Karanlık Final'de 3 yük) (`kaltakkirans-maw-chain-greatsword#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| kaltakkirans-maw-chain-greatsword | Kaltakkıran: Jiletli Geri Çekiş (`kaltakkirans-maw-chain-greatsword#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| kaltakkirans-maw-chain-greatsword | Kaltakkıran: Taş Yankısı (`kaltakkirans-maw-chain-greatsword#4`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vigilant-drake-helm | Vigilant Drake Helm: Ejderha Dirilişi (`vigilant-drake-helm#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| vigilant-drake-helm | Vigilant Drake Helm: Av İşareti (1 yük, KD) (`vigilant-drake-helm#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowtracker-hood | Shadowtracker Hood: Karanlık Keskinliği (`shadowtracker-hood#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowtracker-hood | Shadowtracker Hood: Görünmezi Seç (1 yük, UD) (`shadowtracker-hood#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| weavebound-circlet | Weavebound Circlet: Temel etki (`weavebound-circlet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| embercrown-hood | Embercrown Hood: Kor Odaklanması (`embercrown-hood#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| apex-stalker-helm | Apex Stalker Helm: Kaya Gözcüsü (`apex-stalker-helm#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| crimson-fury-circlet | Crimson Fury Circlet: Sönmeyen Hırs (`crimson-fury-circlet#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stormsong-hat | Stormsong Hat: Fırtına Yükselişi (`stormsong-hat#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| diadem-of-spellstrike | Diadem of Spellstrike: Büyüsel Ahenk (`diadem-of-spellstrike#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dawnmender-circlet | Dawnmender Circlet: Şifa Yankısı (`dawnmender-circlet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| quickwit-cowl | Quickwit Cowl: İlk İvme (`quickwit-cowl#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkcrest-circlet | Sparkcrest Circlet: Statik Kalkan (`sparkcrest-circlet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowstep-cloak | Shadowstep Cloak: Ölüm Perdesi (`shadowstep-cloak#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowstep-cloak | Shadowstep Cloak: Gölge Adımı (1 yük, KD) (`shadowstep-cloak#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| weavefold-cloak | Weavefold Cloak: Element Emme (2 yük, UD 1d2) (`weavefold-cloak#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stormwing-cloak | Stormwing Cloak: Yel Süzülüşü (1 yük, KD) (`stormwing-cloak#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadeblood-mantle | Shadeblood Mantle: Pusu Keskinliği (`shadeblood-mantle#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| cindermoth-cloak | Cindermoth Cloak: Köz Kıvılcımı (`cindermoth-cloak#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| steamshell-cloak | Steamshell Cloak: Buhar Kaçışı (1 yük, KD) (`steamshell-cloak#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| trailblazer-cloak | Trailblazer Cloak: Koşu Perdesi (`trailblazer-cloak#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| menders-mantle | Mender's Mantle: Zehirden Şifa (`menders-mantle#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| soulcatcher-gauntlets | Soulcatcher Gauntlets: Ruh Akışı (`soulcatcher-gauntlets#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| compass-gloves | Compass Gloves: Konum Kaydır (2 yük, UD 1d2) (`compass-gloves#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| blazing-fist-gauntlets | Blazing Fist Gauntlets: Kızgın Tırnak (`blazing-fist-gauntlets#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellquick-gloves | Spellquick Gloves: Temel etki (`spellquick-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellquick-gloves | Spellquick Gloves: Hızlı Cantrip (1 yük, KD) (`spellquick-gloves#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| daredevil-bracers | Daredevil Bracers: Temel etki (`daredevil-bracers#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| daredevil-bracers | Daredevil Bracers: Yakın Nişan (`daredevil-bracers#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skythunder-gloves | Skythunder Gloves: Yankı Çatlağı (`skythunder-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| slingmaster-gloves | Slingmaster Gloves: Güçlü Savurma (`slingmaster-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| luminous-gauntlets | Luminous Gauntlets: Parlayan İz (`luminous-gauntlets#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| twinhand-gloves | Twinhand Gloves: Çift El Ustalığı (`twinhand-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| winterclaw-gloves | Winterclaw Gloves: Donan Ayaklar (`winterclaw-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| warding-healer-gloves | Warding Healer Gloves: Kutsanmış Zırh (`warding-healer-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ichorous-gloves | Ichorous Gloves: Asit Sıçraması (`ichorous-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkhand-gloves | Sparkhand Gloves: İletken Darbe (`sparkhand-gloves#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| darkstep-boots | Darkstep Boots: Karanlık Denge (`darkstep-boots#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| frostspike-boots | Frostspike Boots: Ayaz Adımı (2 yük, UD 1d2) (`frostspike-boots#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skyvault-boots | Skyvault Boots: Temel etki (`skyvault-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skyvault-boots | Skyvault Boots: Sarsılmaz Adım (1 yük, UD) (`skyvault-boots#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| skyvault-boots | Skyvault Boots: Kor Sıçrayışı (1 yük, KD) (`skyvault-boots#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| rushstrike-boots | Rushstrike Boots: Topuk İvmesi (2 yük, UD 1d2) (`rushstrike-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| stormstep-boots | Stormstep Boots: Sarsan Yankı (`stormstep-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| steadyfocus-boots | Steadyfocus Boots: Köklü Odak (`steadyfocus-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| springvault-boots | Springvault Boots: Temel etki (`springvault-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| springvault-boots | Springvault Boots: Gümleyen İniş (`springvault-boots#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| waterskipper-sandals | Waterskipper Sandals: Temel etki (`waterskipper-sandals#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| waterskipper-sandals | Waterskipper Sandals: Fırtına Suyu (`waterskipper-sandals#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| waterskipper-sandals | Waterskipper Sandals: Su Üstünde (1 yük, UD) (`waterskipper-sandals#2`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| windstep-sandals | Windstep Sandals: Bilge Adım (`windstep-sandals#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkstride-boots | Sparkstride Boots: Koşu Kıvılcımı (`sparkstride-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mirestrider-boots | Mirestrider Boots: Sağlam Taban (`mirestrider-boots#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starstone-crown | Starstone Crown: Temel etki (`starstone-crown#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| starstone-crown | Starstone Crown: Taş Ağırlığı (`starstone-crown#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silvertear-mask | Silvertear Mask: Temel etki (`silvertear-mask#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| silvertear-mask | Silvertear Mask: Sıvı Bilek (`silvertear-mask#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| pale-blood-mask | Pale Blood Mask: Kan Coşkusu (`pale-blood-mask#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| fungal-crown | Fungal Crown: Spor Beslenmesi (`fungal-crown#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| snow-witch-hat | Snow Witch Hat: Kış İradesi (`snow-witch-hat#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowspark-ring | Shadowspark Ring: Temel etki (`shadowspark-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| shadowspark-ring | Shadowspark Ring: Hızlı Yanılsama (3 yük, UD 1d3) (`shadowspark-ring#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| high-command-ring | High Command Ring: İnfaz Mührü (1 yük, UD) (`high-command-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dazzling-halo-ring | Dazzling Halo Ring: Körleştiren Hare (`dazzling-halo-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| snowburst-ring | Snowburst Ring: Kırağı Halkası (`snowburst-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| lightcall-ring | Lightcall Ring: Aydınlık Avı (`lightcall-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellstrike-ring | Spellstrike Ring: Cantrip Ahengi (`spellstrike-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| eversight-shadow-ring | Eversight Shadow Ring: Gölge Kesiği (`eversight-shadow-ring#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| whispering-promise-ring | Whispering Promise Ring: Şifa Kutsaması (`whispering-promise-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sparkswall-ring | Sparkswall Ring: Yalıtımlı Taban (`sparkswall-ring#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| flinging-ring | Flinging Ring: Keskin Savuruş (`flinging-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| elemental-infusion-ring | Elemental Infusion Ring: Element Kaplaması (`elemental-infusion-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| venomthorn-ring | Venomthorn Ring: Zehir Keskinliği (`venomthorn-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| locksmiths-ring | Locksmith's Ring: Temel etki (`locksmiths-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| locksmiths-ring | Locksmith's Ring: Gölge Soğukluğu (`locksmiths-ring#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| rootgrip-ring | Rootgrip Ring: Temel etki (`rootgrip-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| fracture-ring | Fracture Ring: Yankı Kesintisi (`fracture-ring#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellwell-amulet | Spellwell Amulet: Temel etki (`spellwell-amulet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| rebirth-idol-amulet | Rebirth Idol Amulet: Kül Dirilişi (1 yük, UD) (`rebirth-idol-amulet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| devouts-medallion | Devout's Medallion: Temel etki (`devouts-medallion#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellspark-pendant | Spellspark Pendant: Ek Güdümlü Ok (`spellspark-pendant#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| spellspark-pendant | Spellspark Pendant: Element Güçlendirmesi (`spellspark-pendant#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| subjugation-pendant | Subjugation Pendant: Sinir Kilidi (1 yük, UD) (`subjugation-pendant#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| brandbreaker-amulet | Brandbreaker Amulet: Zayıf Damga (1 yük, UD) (`brandbreaker-amulet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| venomkiss-pendant | Venomkiss Pendant: Zehirli Şifa (`venomkiss-pendant#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| torment-conduit-amulet | Torment Conduit Amulet: Yüzey Aktarımı (`torment-conduit-amulet#0`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| clearmind-pendant | Clearmind Pendant: İç Dinginlik (1 yük, UD) (`clearmind-pendant#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| dreadwing-charm | Dreadwing Charm: Son Kaçış (`dreadwing-charm#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| ember-sigil-stone | Ember Sigil Stone: Temel etki (`ember-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| ember-sigil-stone | Ember Sigil Stone: Silah yuvası (`ember-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| ember-sigil-stone | Ember Sigil Stone: Zırh yuvası (`ember-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| frost-sigil-stone | Frost Sigil Stone: Temel etki (`frost-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| frost-sigil-stone | Frost Sigil Stone: Silah yuvası (`frost-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| frost-sigil-stone | Frost Sigil Stone: Zırh yuvası (`frost-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| storm-sigil-stone | Storm Sigil Stone: Temel etki (`storm-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| storm-sigil-stone | Storm Sigil Stone: Silah yuvası (`storm-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| storm-sigil-stone | Storm Sigil Stone: Zırh yuvası (`storm-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| stone-sigil-stone | Stone Sigil Stone: Temel etki (`stone-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| stone-sigil-stone | Stone Sigil Stone: Silah yuvası (`stone-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| stone-sigil-stone | Stone Sigil Stone: Zırh yuvası (`stone-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| venom-sigil-stone | Venom Sigil Stone: Temel etki (`venom-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| venom-sigil-stone | Venom Sigil Stone: Silah yuvası (`venom-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| venom-sigil-stone | Venom Sigil Stone: Zırh yuvası (`venom-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| venom-sigil-stone | Venom Sigil Stone: Tılsım yuvası (`venom-sigil-stone#3`) |  | yalnız silah saldırı zarına +1 kancası yok |
| masterwork-sigil-stone | Masterwork Sigil Stone: Temel etki (`masterwork-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| masterwork-sigil-stone | Masterwork Sigil Stone: Silah yuvası (`masterwork-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| masterwork-sigil-stone | Masterwork Sigil Stone: Zırh yuvası (`masterwork-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| umbral-sigil-stone | Umbral Sigil Stone: Temel etki (`umbral-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| umbral-sigil-stone | Umbral Sigil Stone: Silah yuvası (`umbral-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| umbral-sigil-stone | Umbral Sigil Stone: Zırh yuvası (`umbral-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| radiant-sigil-stone | Radiant Sigil Stone: Temel etki (`radiant-sigil-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| radiant-sigil-stone | Radiant Sigil Stone: Silah yuvası (`radiant-sigil-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| radiant-sigil-stone | Radiant Sigil Stone: Zırh yuvası (`radiant-sigil-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| radiant-sigil-stone | Radiant Sigil Stone: Tılsım yuvası (`radiant-sigil-stone#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| aether-core-stone | Aether Core Stone: Temel etki (`aether-core-stone#0`) |  | K3: soket sistemi yok, taş tılsım olarak taşınır; yalnız Tılsım yuvası etkisi |
| aether-core-stone | Aether Core Stone: Silah yuvası (Zehirli Kaplama) (`aether-core-stone#1`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| aether-core-stone | Aether Core Stone: Zırh yuvası (Toplu Arındırma) (`aether-core-stone#2`) |  | K3 tılsım modu: silah/zırh yuvası etkisi uygulanmaz |
| aether-core-stone | Aether Core Stone: Tılsım yuvası (Kaçınma Halesi) (`aether-core-stone#3`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| mounting-of-power | Mounting of Power: Temel etki (`mounting-of-power#0`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| mystical-mounting | Mystical Mounting: Temel etki (`mystical-mounting#0`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| ancient-imbuement-relic | Ancient Imbuement Relic: Temel etki (`ancient-imbuement-relic#0`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| ancient-imbuement-relic | Ancient Imbuement Relic: Silah (`ancient-imbuement-relic#1`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| ancient-imbuement-relic | Ancient Imbuement Relic: Zırh veya Kalkan (`ancient-imbuement-relic#2`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| ancient-imbuement-relic | Ancient Imbuement Relic: Başlık, Eldiven, Bot, Pelerin veya Takı (`ancient-imbuement-relic#3`) |  | K3: zanaat eklentisi yalnız veri (soket/çerçeve sistemi yok) |
| ember-core | Ember Core: Boss Savaş Sanatı — Erimiş Örs Patlaması (1/UD, Eylem) (`ember-core#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| frost-heart | Frost Heart: Boss Savaş Sanatı — Kırağı Nefesi (1/UD, Eylem) (`frost-heart#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| storm-spire | Storm Spire: Boss Savaş Sanatı — Gök Mızrağı (1/UD, Eylem) (`storm-spire#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| resonance-seal | Resonance Seal: Boss Savaş Sanatı — Kanyon Yırtığı (1/UD, Eylem) (`resonance-seal#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| dissolution-drop | Dissolution Drop: Boss Savaş Sanatı — Sülfür Tufanı (1/UD, Eylem) (`dissolution-drop#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| venom-essence | Venom Essence: Boss Savaş Sanatı — Veba Bulutu (1/UD, Eylem) (`venom-essence#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| blinding-sun-shard | Blinding Sun Shard: Boss Savaş Sanatı — Altın Yargı Sütunu (1/UD, Eylem) (`blinding-sun-shard#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| sepulcher-orb | Sepulcher Orb: Boss Savaş Sanatı — Kara Alev Kesiği (1/UD, Eylem) (`sepulcher-orb#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| whisper-crystal | Whisper Crystal: Boss Savaş Sanatı — Zihin Kıran Çığlık (1/UD, Eylem) (`whisper-crystal#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| void-fracture | Void Fracture: Boss Savaş Sanatı — Yıldız Çöküşü (1/UD, Eylem) (`void-fracture#1`) |  | zırh bağı kancası yok: güç yalnız Hex'in Paladin Zırhı giyiliyken ve kaynaşmışken (Kaltakkıran B-4 ile aynı); kaynaşma sistemi G anlatımında |
| guardian-dragon-sigil | Guardian Dragon Sigil: Koruyucunun Nefesi (1/UD, Eylem) (`guardian-dragon-sigil#1`) |  | yeni kanca ya da paket ilkeli gerekir (KATALOG-2) |
| sinkhole-orb | Sinkhole Orb: Nasıl kullanılır (`sinkhole-orb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| sparkburst-flask | Sparkburst Flask: Nasıl kullanılır (`sparkburst-flask#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| rimeburst-orb | Rimeburst Orb: Nasıl kullanılır (`rimeburst-orb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| flashblind-capsule | Flashblind Capsule: Nasıl kullanılır (`flashblind-capsule#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| websac-bomb | Websac Bomb: Nasıl kullanılır (`websac-bomb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| shrapnel-nailbomb | Shrapnel Nailbomb: Nasıl kullanılır (`shrapnel-nailbomb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| tremor-sphere | Tremor Sphere: Nasıl kullanılır (`tremor-sphere#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| dreadcenser-bomb | Dreadcenser Bomb: Nasıl kullanılır (`dreadcenser-bomb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| haste-spore-pod | Haste Spore Pod: Nasıl kullanılır (`haste-spore-pod#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| armor-piercing-canister | Armor-Piercing Canister: Nasıl kullanılır (`armor-piercing-canister#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| enthralling-mist-vial | Enthralling Mist Vial: Nasıl kullanılır (`enthralling-mist-vial#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| cinder-cluster-bomb | Cinder Cluster Bomb: Nasıl kullanılır (`cinder-cluster-bomb#0`) |  | alanlı fırlatma motorda yok (use.throw tek hedefe save; radiusFt okunmuyor); alan, yüzey, çekme/itme, süreli durum ve tur sonu save O7 şema genişlemesini bekler (KATALOG-2) |
| watersplash-arrow | Watersplash Arrow: Nasıl kullanılır (`watersplash-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| steamveil-arrow | Steamveil Arrow: Nasıl kullanılır (`steamveil-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| hoarfrost-arrow | Hoarfrost Arrow: Nasıl kullanılır (`hoarfrost-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| roaring-knockback-arrow | Roaring Knockback Arrow: Nasıl kullanılır (`roaring-knockback-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| blightbone-arrow | Blightbone Arrow: Nasıl kullanılır (`blightbone-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| arcing-bolt-arrow | Arcing Bolt Arrow: Nasıl kullanılır (`arcing-bolt-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| splitflight-arrow | Splitflight Arrow: Nasıl kullanılır (`splitflight-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| transposition-arrow | Transposition Arrow: Nasıl kullanılır (`transposition-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| spellsever-arrow | Spellsever Arrow: Nasıl kullanılır (`spellsever-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| knockdown-blunt-arrow | Knockdown Blunt Arrow: Nasıl kullanılır (`knockdown-blunt-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| blessed-mending-arrow | Blessed Mending Arrow: Nasıl kullanılır (`blessed-mending-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| shadowpierce-arrow | Shadowpierce Arrow: Nasıl kullanılır (`shadowpierce-arrow#0`) |  | K12: özel oklar yalnız veri; özel cephane seçimi ve atış başına tüketim motorda yok (KATALOG-2) |
| oil-of-precision | Oil of Precision: Nasıl kullanılır (`oil-of-precision#0`) |  | yalnız kaplanan silahın saldırı zarına +2 (hasarsız) motorda yok: weaponPlus hasara da ekler, zar etkisi bütün saldırılara (büyü dahil) işler; O7 (KATALOG-2) |
| oil-of-combustion | Oil of Combustion: Nasıl kullanılır (`oil-of-combustion#0`) |  | işaretli hedefin ateş hasarı alınca patlaması tetik kancası ister (PDF: yeni kanca); use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| magebane-venom | Magebane Venom: Nasıl kullanılır (`magebane-venom#0`) |  | use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| arsonists-tincture | Arsonist's Tincture: Nasıl kullanılır (`arsonists-tincture#0`) |  | hedefin ateş direncini geçici bastıran etki yok (PDF: yeni kanca); use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| oil-of-hexing | Oil of Hexing: Nasıl kullanılır (`oil-of-hexing#0`) |  | use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| drowsleep-venom | Drowsleep Venom: Nasıl kullanılır (`drowsleep-venom#0`) |  | use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| crawler-paralytic | Crawler Paralytic: Nasıl kullanılır (`crawler-paralytic#0`) |  | use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| crimson-wyrm-toxin | Crimson Wyrm Toxin: Nasıl kullanılır (`crimson-wyrm-toxin#0`) |  | use.coat yalnız isabete ek zar ve tür verir; isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| angelic-reprieve-potion | Angelic Reprieve Potion: Nasıl kullanılır (`angelic-reprieve-potion#0`) |  | PDF: 2 tur kesintisiz uyku sonrası savaş içi Short Rest + 1–2. sv. yuva yenileme kancası (KATALOG-2) |
| elixir-of-bloodlust | Elixir of Bloodlust: Nasıl kullanılır (`elixir-of-bloodlust#0`) |  | K12: eliksirler yalnız veri; uzun dinlenmeye dek süren etki ve "aynı anda tek eliksir" motorda yok (O8, KATALOG-2) |
| elixir-of-vigilance | Elixir of Vigilance: Nasıl kullanılır (`elixir-of-vigilance#0`) |  | K12: eliksirler yalnız veri; uzun dinlenmeye dek süren etki ve "aynı anda tek eliksir" motorda yok (O8, KATALOG-2) |
| elixir-of-viciousness | Elixir of Viciousness: Nasıl kullanılır (`elixir-of-viciousness#0`) |  | K12: eliksirler yalnız veri; uzun dinlenmeye dek süren etki ve "aynı anda tek eliksir" motorda yok (O8, KATALOG-2) |
| elixir-of-battlemage-focus | Elixir of Battlemage Focus: Nasıl kullanılır (`elixir-of-battlemage-focus#0`) |  | K12: eliksirler yalnız veri; uzun dinlenmeye dek süren etki ve "aynı anda tek eliksir" motorda yok (O8, KATALOG-2) |
| elixir-of-peerless-focus | Elixir of Peerless Focus: Nasıl kullanılır (`elixir-of-peerless-focus#0`) |  | K12: eliksirler yalnız veri; uzun dinlenmeye dek süren etki ve "aynı anda tek eliksir" motorda yok (O8, KATALOG-2) |
| mucevher-ejderha-yumurtasi | Gem Dragon Egg: Çatlama (`mucevher-ejderha-yumurtasi#0`) |  | BOSS-IMZA-GORSEL: yalnız veri ve görsel; çatlama Serüven kararına bağlı (harita/belgeler/KATALOG-F2-OZELLIKLER.md §6). Görsel şimdilik tek yumurta; rengi hatta göre ileride değişecek. |
| kor-yumurtasi | Ember Egg: Küllerden doğuş (`kor-yumurtasi#0`) |  | BOSS-IMZA-GORSEL: yalnız veri ve görsel; eşya gücü tanımlı değil (harita/belgeler/KATALOG-F2-OZELLIKLER.md §3b). |
| phoenix-flame-torch | Phoenix Flame Torch: Ankayı Diriltme (`phoenix-flame-torch#1`) |  | yalnız metin; Serüven'de bağlanacak (Kor Yumurtası gibi), savaşta etkisi yok |
| twins-of-night-and-day-day | Twin of Day: Tek Uyum (`twins-of-night-and-day-day#3`) |  | motor bir eşyayı tek silaha bağlar (KARAR104 A10): ikizler iki ayrı kayıt, her biri kendi uyumunu ister (KANCA-122 D'de değişmedi; iki silahı tek uyumla bağlayan eşya modeli yok) |
| twins-of-night-and-day-night | Twin of Night: Tek Uyum (`twins-of-night-and-day-night#3`) |  | motor bir eşyayı tek silaha bağlar (KARAR104 A10): ikizler iki ayrı kayıt, her biri kendi uyumunu ister (KANCA-122 D'de değişmedi; iki silahı tek uyumla bağlayan eşya modeli yok) |
| bukrek-fang | Bükrek Fang: Kum Duyusu (`bukrek-fang#4`) |  | eşyanın süren etki Tremorsense'i kural sürümü 96+ savaşta işlemez (görme sayılmaz; yer bulma yalnız canavar duyusundan okunuyor); eşya duyusu kancası gerekir (KANCA-122 A'da yok, D'de bağlanmadı) |

## Canavar saldırı eki: göstermelik (19)

Uygulama yöntemi: Saldırı eki A2 biçimiyle (`data/canavar-ekleri-a2.json`) ya da katalog gücü (`data/katalog-gucler.json`), sürüm 136.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| sprite | Heart Sight (`sprite:Heart Sight`) |  | özel metin etkisi uygulanmıyor |
| incubus | Restless Touch (`incubus:Restless Touch`) |  | lanet/kalıcı etki uygulanmıyor; HP eşiğiyle öldürme uygulanmıyor |
| barbed-devil | Hurl Flame (`barbed-devil:Hurl Flame`) |  | özel metin etkisi uygulanmıyor |
| aboleth | Dominate Mind (`aboleth:Dominate Mind`) |  | HP eşiğiyle öldürme uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı) |
| horned-devil | Hurl Flame (`horned-devil:Hurl Flame`) |  | özel metin etkisi uygulanmıyor |
| rakshasa | Cursed Touch (`rakshasa:Cursed Touch`) |  | lanet/kalıcı etki uygulanmıyor |
| otyugh | Bite (`otyugh:Bite`) |  | özel hasar metni uygulanmıyor |
| vampire | Bite (`vampire:Bite`) |  | 0 HP'de tetiklenen etki uygulanmıyor |
| tutsak-dragon | Continent Roar Breath (`tutsak-dragon:Continent Roar Breath`) |  | ikinci hasar, savrulma, yüzey |
| dragon-of-hexonia-a | Landslide Tail (`dragon-of-hexonia-a:Landslide Tail`) |  | savurma |
| dragon-of-hexonia-b | Landslide Tail (`dragon-of-hexonia-b:Landslide Tail`) |  | savurma |
| ocean-nightmare | Fling (`ocean-nightmare:Fling`) |  | fırlatma |
| ocean-nightmare-open-sea | Fling (`ocean-nightmare-open-sea:Fling`) |  | fırlatma |
| ocean-nightmare-open-sea | Ink Cloud (`ocean-nightmare-open-sea:Ink Cloud`) |  | kalıcı bulut |
| titan-of-nightmare | Cosmic Fling (`titan-of-nightmare:Cosmic Fling`) |  | ikinci hasar, fırlatma |
| dragon-of-hexonia-a | Continent Tail (`dragon-of-hexonia-a:Continent Tail`) |  | savurma |
| dragon-of-hexonia-a | Tectonic Tail (`dragon-of-hexonia-a:Tectonic Tail`) |  | savurma |
| dragon-of-hexonia-b | Continent Tail (`dragon-of-hexonia-b:Continent Tail`) |  | savurma |
| dragon-of-hexonia-b | Tectonic Tail (`dragon-of-hexonia-b:Tectonic Tail`) |  | savurma |

## Canavar tepkisi: göstermelik (3)

Uygulama yöntemi: Canavar yeteneği olarak çalışanlar doğru etiket; çalışmayan tepki mevcut alarm/tepki yoluna.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| ochre-jelly | Split (`ochre-jelly:split`) |  | Tepki listesinde yok; Split srdK19 anahtarıyla canavar yeteneği olarak çalışır (src/battle/monsterAbilities.ts, data/canavar-yetenekleri.json) |
| black-pudding | Split (`black-pudding:split`) |  | Tepki listesinde yok; Split srdK19 anahtarıyla canavar yeteneği olarak çalışır (src/battle/monsterAbilities.ts, data/canavar-yetenekleri.json) |
| shrieker-fungus | Shriek (`shrieker-fungus:shriek`) |  | Savaşta mekanik etkisi yok (300 ft duyulan çığlık) |

## Tür soyu eki: göstermelik (2)

Uygulama yöntemi: Oluşturucu seçimi (cantrip) ya da savaş dışı etiketi.

| Kaynak | Özellik | Seviye | Neden çalışmıyor |
|---|---|---|---|
| elf/high-elf | Cantrip değiştirme (`elf/high-elf:Cantrip swap`) |  | Uzun dinlenmede Prestidigitation yerine başka bir Wizard cantrip'i seçme henüz oyunda yok |
| gnome/rock-gnome | Mekanik aletler (`gnome/rock-gnome:Clockwork devices`) |  | Prestidigitation'la küçük mekanik alet yapma (en çok 3) henüz oyunda yok |

## Kısmi (193)

Bir parçası çalışır; neden sütunu verideki nottur.

| Kategori | Kaynak | Özellik | Neden kısmi |
|---|---|---|---|
| Alt sınıf özelliği | barbarian/kaos-yolu | Search for Balance (`barbarian/kaos-yolu:denge-arayisi`) |  |
| Alt sınıf özelliği | barbarian/kaos-yolu | Bridle the Chaos (`barbarian/kaos-yolu:kontrol-saglama`) |  |
| Alt sınıf özelliği | bard/islik-koleji | Shadow Guise (`bard/islik-koleji:golge-sureti`) |  |
| Alt sınıf özelliği | fighter/ninja | Master Move (`fighter/ninja:ustun-taktik`) |  |
| Sınıf özelliği (SRD) | paladin | Faithful Steed (`paladin:faithful-steed`) | Find Steed slotsuz bir kez (uzun dinlenmede yenilenir) ve her zaman hazır. Kuyruk 19 (featuresK19): atın Life Bond'u ve bonus eylemleri (Fell Glare, Fey Step, Healing Touch; savaşta bir kez) çalışır; binek olarak kullanma (mounted combat) SRD denetiminde (Görev 7). |
| Sınıf özelliği (SRD) | warlock | Eldritch Invocations (`warlock:eldritch-invocations`) | Sayı SRD tablosundan; seçim oluşturucuda. Savaşa etkisi olmayanlar Game Master notuyla |
| Alt sınıf özelliği | warlock/cin | Ask What You Will (`warlock/cin:sinirli-dilek`) |  |
| Alt sınıf özelliği | wizard/aldatma-ogretisi | Double Charm (`wizard/aldatma-ogretisi:ikiz-buyuleme`) |  |
| Alt sınıf özelliği | wizard/harp-ogretisi | Power Accumulation (`wizard/harp-ogretisi:guc-deposu`) |  |
| Alt sınıf özelliği | wizard/hattat-ogretisi | Spirit of the Book (`wizard/hattat-ogretisi:kitabin-ruhu`) |  |
| Alt sınıf özelliği | wizard/zamanalti-ogretisi | Spell Sealing (`wizard/zamanalti-ogretisi:buyu-muhurleme`) |  |
| Katalog eşyası özelliği | giantbreaker-blade | Giantbreaker Blade: İri Avı (`giantbreaker-blade#1`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: ek 1d8 çalışır; STR 16 save ve Prone yok. |
| Katalog eşyası özelliği | cinderheart-greatsword | Cinderheart Greatsword: Silah (`cinderheart-greatsword#0`) | ek 1d4 ateş derin suda da işler (sönme yok) |
| Katalog eşyası özelliği | cinderheart-greatsword | Cinderheart Greatsword: Silahın ek etkisi (`cinderheart-greatsword#1`) | 10 ft parlak + 10 ft loş ışık çalışır; yağ/gres/ağ tutuşturma ve buhar yok |
| Katalog eşyası özelliği | stormbrand | Stormbrand: Silah (`stormbrand#0`) | saldırı ve hasarda INT seçimi yok (kanca) |
| Katalog eşyası özelliği | breeze-glaive | Breeze Glaive: Silah (`breeze-glaive#0`) | taban silah glaive; fark henüz oyunda yok: +Finesse, −Heavy |
| Katalog eşyası özelliği | tempest-trident | Tempest Trident: Yel Örtüsü (`tempest-trident#2`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: +10 ft çalışır; düşme hasarı direnci yok. |
| Katalog eşyası özelliği | homing-pike | Homing Pike: Silah (`homing-pike#0`) | taban silah pike; fark henüz oyunda yok: +Thrown |
| Katalog eşyası özelliği | skylight-longbow | Skylight Longbow: Işık İşareti (3 yük, uzun dinlenme 1d3) (`skylight-longbow#2`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: ek 2d6 ışıltı çalışır (yük varken her isabette kendiliğinden); sonraki saldırı avantajı yok; yük her savaş başında dolu (eşya yükünde dinlenme takibi yok); UD 1d2 yenilenme yerine tam. |
| Katalog eşyası özelliği | forcebolt-hand-crossbow | Forcebolt Hand Crossbow: Silah (`forcebolt-hand-crossbow#0`) | taban silah hand-crossbow; fark henüz oyunda yok: hasar türü kuvvet |
| Katalog eşyası özelliği | thunderclap-mace | Thunderclap Mace: Çan Patlaması (2 yük, UD 1d2) (`thunderclap-mace#1`) | Thunderwave çalışır; su yüzeyini bir halka genişletme yok |
| Katalog eşyası özelliği | ambushers-shortsword | Ambusher's Shortsword: Silahın ek etkisi (`ambushers-shortsword#1`) | inisiyatif +2 çalışır; Perception avantajı yok (yalnız yetenek düzeyinde avantaj var) |
| Katalog eşyası özelliği | nightscout-dagger | Nightscout Dagger: Silahın ek etkisi (`nightscout-dagger#1`) | 30 ft Darkvision çalışır; Stealth avantajı yok (yalnız yetenek düzeyinde avantaj var) |
| Katalog eşyası özelliği | incandescent-ember-staff | Incandescent Ember Staff: Silahın ek etkisi (`incandescent-ember-staff#1`) | ateş direnci çalışır; yalnız menzilli büyü saldırısına +1 ve sınırsız Fire Bolt yok |
| Katalog eşyası özelliği | banshees-wail-shortbow | Banshee's Wail Shortbow: Korku Avcısı (`banshees-wail-shortbow#1`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: ek 1d4 psişik çalışır; saldırı zarına +2 yok (hedef koşullu saldırı bonusu yok). |
| Katalog eşyası özelliği | riftbreaker-greatsword | Riftbreaker Greatsword: Silah (`riftbreaker-greatsword#0`) | taban silah maul; fark henüz oyunda yok: adı kılıç, istatistiği Maul (2d6 ezici, Topple) |
| Katalog eşyası özelliği | whirlwind-katana | Whirlwind Katana: Silah (`whirlwind-katana#0`) | taban silah longsword; fark henüz oyunda yok: ustalık Vex≠Sap, +Finesse, +Reach |
| Katalog eşyası özelliği | mooncut-katana | Mooncut Katana: Silah (`mooncut-katana#0`) | taban silah longsword; fark henüz oyunda yok: ustalık Vex≠Sap, +Finesse |
| Katalog eşyası özelliği | bloodtide-katana | Bloodtide Katana: Silah (`bloodtide-katana#0`) | taban silah longsword; fark henüz oyunda yok: ustalık Vex≠Sap, +Finesse |
| Katalog eşyası özelliği | cinderfrost-katana | Cinderfrost Katana: Silah (`cinderfrost-katana#0`) | taban silah longsword; fark henüz oyunda yok: ustalık Vex≠Sap, +Finesse |
| Katalog eşyası özelliği | twin-starblades | Twin Starblades: Silah (`twin-starblades#0`) | taban silah greatsword; fark henüz oyunda yok: ustalık Cleave≠Graze |
| Katalog eşyası özelliği | homing-forge-hammer | Homing Forge Hammer: Silah (`homing-forge-hammer#0`) | taban silah warhammer; fark henüz oyunda yok: +Thrown |
| Katalog eşyası özelliği | homing-forge-greataxe | Homing Forge Greataxe: Silah (`homing-forge-greataxe#0`) | taban silah greataxe; fark henüz oyunda yok: +Thrown |
| Katalog eşyası özelliği | luster-twinblade | Luster Twinblade: Silah (`luster-twinblade#0`) | taban silah longsword; fark henüz oyunda yok: SRD karşılığı yok: 1d8 kesici, Finesse+Two-Handed, Vex |
| Katalog eşyası özelliği | bloodrite-trident | Bloodrite Trident: Silah (`bloodrite-trident#0`) | taban silah trident; fark henüz oyunda yok: +Reach |
| Katalog eşyası özelliği | skybolt-spear | Skybolt Spear: Silah (`skybolt-spear#0`) | taban silah spear; fark henüz oyunda yok: zar 1d8 (1d10)≠1d6 (1d8), +Finesse |
| Katalog eşyası özelliği | ribbon-whip-blade | Ribbon Whip-Blade: Silah (`ribbon-whip-blade#0`) | taban silah whip; fark henüz oyunda yok: zar 1d6≠1d4 |
| Katalog eşyası özelliği | dryleaf-handwraps | Dryleaf Handwraps: Silah (`dryleaf-handwraps#0`) | taban silah mace; fark henüz oyunda yok: Unarmed Strike'ı silah sayma (1d6 ezici, Finesse/Light, Push) |
| Katalog eşyası özelliği | gale-footwraps | Gale Footwraps: Silah (`gale-footwraps#0`) | taban silah flail; fark henüz oyunda yok: Unarmed Strike'ı silah sayma (1d8 ezici, Finesse/Light, Topple) |
| Katalog eşyası özelliği | ember-perfume-bottle | Ember Perfume Bottle: Silah (`ember-perfume-bottle#0`) | taban silah dart; fark henüz oyunda yok: SRD karşılığı yok: 1d6 ateş, 15 ft, Finesse/Light |
| Katalog eşyası özelliği | storm-perfume-bottle | Storm Perfume Bottle: Silah (`storm-perfume-bottle#0`) | taban silah dart; fark henüz oyunda yok: SRD karşılığı yok: 1d6 yıldırım, 15 ft, Finesse/Light |
| Katalog eşyası özelliği | frost-perfume-bottle | Frost Perfume Bottle: Silah (`frost-perfume-bottle#0`) | taban silah dart; fark henüz oyunda yok: SRD karşılığı yok: 1d6 soğuk, 15 ft, Finesse/Light |
| Katalog eşyası özelliği | ravenwing-leather | Ravenwing Leather: Zırh ek etkisi (`ravenwing-leather#1`) | inisiyatif +2 çalışır; Stealth avantajı yok (beceri düzeyinde avantaj kancası) |
| Katalog eşyası özelliği | mossmantle-armor | Mossmantle Armor: Zırh ek etkisi (`mossmantle-armor#1`) | CON kurtarma avantajı (konsantrasyon dahil) çalışır; yalnız büyü DC'sine +1 (saldırıya değil) kancası yok |
| Katalog eşyası özelliği | sporewarden-leather | Sporewarden Leather: Zırh ek etkisi (`sporewarden-leather#1`) | nekrotik direnci çalışır; yalnız büyü DC'sine +1 kancası yok |
| Katalog eşyası özelliği | spidersilk-armor | Spidersilk Armor: Zırh ek etkisi (`spidersilk-armor#1`) | CON kurtarma avantajı ve Web Walker (ağ zorlu arazi değil, Restrained etmez) çalışır; Stealth +1 yok |
| Katalog eşyası özelliği | corsair-captains-coat | Corsair Captain's Coat: İnatçı Kaptan (1 yük, UD) (`corsair-captains-coat#2`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: 1 HP'de kalma çalışır; 8 geçici can yok. |
| Katalog eşyası özelliği | scarlet-scout-leather | Scarlet Scout Leather: Zırh ek etkisi (`scarlet-scout-leather#1`) | inisiyatif +1 çalışır; Stealth +1 ve bitki örtüsünde zorlu arazi muafiyeti yok |
| Katalog eşyası özelliği | armor-of-fleetness | Armor of Fleetness: Zırh (`armor-of-fleetness#0`) | Breastplate giyilmeli (taban 14 + sihirli +2); başka zırh giyilirse ek yine eklenir (O3b bağı yok); orta zırhta DEX tavanı kalkmıyor (motor sabit +2) |
| Katalog eşyası özelliği | shadowknight-half-plate | Shadowknight Half Plate: Karanlık Kalkanı (1 yük, UD) (`shadowknight-half-plate#3`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: +2 AC 3 tur çalışır; konsantrasyon bağı yok. |
| Katalog eşyası özelliği | stormplate-scale | Stormplate Scale: Şok Yansıması (`stormplate-scale#2`) | 1d4 yıldırım karşılığı çalışır (retort: 5 ft içinden yakın dövüş isabeti hasar verince); su altıgeninde yıldırım zinciri yok |
| Katalog eşyası özelliği | serpentscale-mail | Serpentscale Mail: Zırh (`serpentscale-mail#0`) | Breastplate giyilmeli (taban 14 + sihirli +1); başka zırh giyilirse ek yine eklenir (O3b bağı yok); orta zırhta DEX tavanı kalkmıyor (motor sabit +2) |
| Katalog eşyası özelliği | briarwander-hide | Briarwander Hide: Zırh ek etkisi (`briarwander-hide#1`) | DEX kurtarma +1 çalışır; Nature +1 (savaş dışı) ve çalılıkta zorlu arazi muafiyeti yok |
| Katalog eşyası özelliği | hellforge-plate | Hellforge Plate: Zırh (`hellforge-plate#0`) | Plate Armor giyilmeli (taban 18 + sihirli +2); başka zırh giyilirse ek yine eklenir (O3b bağı yok); STR şartı ve eğitimsiz giyme muafiyeti yok |
| Katalog eşyası özelliği | hellforge-plate | Hellforge Plate: Zırh ek etkisi (`hellforge-plate#1`) | ateş direnci ve tüm hasarda −2 çalışır (KATALOG-GUC-TAM: sabit azaltma); Burning bağışıklığı yok |
| Katalog eşyası özelliği | dwarven-anvil-splint | Dwarven Anvil Splint: Zırh ek etkisi (`dwarven-anvil-splint#1`) | CON kurtarma +1 ve delici hasarda −2 çalışır (KATALOG-GUC-TAM: sabit azaltma); en yüksek can +10 yok |
| Katalog eşyası özelliği | scorched-iron-plate | Scorched Iron Plate: Sıcak Zırh (`scorched-iron-plate#2`) | 1d4 ateş karşılığı çalışır (retort: her yakın dövüş isabeti hasar verince); yağ/ağ üstündeki saldırganı tutuşturma yok |
| Katalog eşyası özelliği | weavewoven-robe | Weavewoven Robe: Cübbe (`weavewoven-robe#0`) | zırhsız ve kalkansızken (motor kalkan taşınırken eki düşürür) |
| Katalog eşyası özelliği | resonant-caster-robe | Resonant Caster Robe: Cübbe (`resonant-caster-robe#0`) | zırhsız ve kalkansızken (motor kalkan taşınırken eki düşürür) |
| Katalog eşyası özelliği | soulmender-monk-vest | Soulmender Monk Vest: Cübbe (`soulmender-monk-vest#0`) | zırhsız ve kalkansızken (motor kalkan taşınırken eki düşürür) |
| Katalog eşyası özelliği | tidecaller-robe | Tidecaller Robe: Cübbe (`tidecaller-robe#0`) | zırhsız ve kalkansızken (motor kalkan taşınırken eki düşürür) |
| Katalog eşyası özelliği | nimble-cat-tunic | Nimble Cat Tunic: Cübbe ek etkisi (`nimble-cat-tunic#1`) | DEX kontrollerinde ve inisiyatifte avantaj, DEX kurtarma +1 çalışır; Long Jump +5 ft yok |
| Katalog eşyası özelliği | shadecloak-greatshield | Shadecloak Greatshield: Kalkan (`shadecloak-greatshield#0`) | +2 AC çalışır; Perception avantajı yok (beceri düzeyinde avantaj kancası) |
| Katalog eşyası özelliği | piercing-knight-shield | Piercing Knight Shield: Kalkan (`piercing-knight-shield#0`) | kalkan +2 AC çalışır (K8); kalkanla silah saldırısı (1d8 + 2 delici, STR/DEX, Vex) kancası yok, en yakın SRD silahı Rapier |
| Katalog eşyası özelliği | barbed-monolith-shield | Barbed Monolith Shield: Kalkan (`barbed-monolith-shield#0`) | +2 AC çalışır; zorla itilmeye karşı STR kurtarma avantajı yok |
| Katalog eşyası özelliği | vigil-shroud-robe | Vigil Shroud Robe: Cübbe (`vigil-shroud-robe#0`) | zırhsız ve kalkansızken (motor kalkan taşınırken eki düşürür) |
| Katalog eşyası özelliği | abandoned-phylactery-pendulum | Abandoned Phylactery Pendulum: Büyü odağı (`abandoned-phylactery-pendulum#0`) | MORA-CUBBE-VE-DENGE (kural sürümü 118): büyü saldırısı +3, DC +2 ayrı bonus (`bonus.spellAttack`, `bonus.spellDc`; çoklu sınıfta her sınıfın değerine). Frightened/Charmed/Unconscious hedefe DC +3 koşulu yok. |
| Katalog eşyası özelliği | abandoned-phylactery-pendulum | Abandoned Phylactery Pendulum: Silah (`abandoned-phylactery-pendulum#1`) | +3 saldırı/hasar ve 2d6 psişik bağlı Quarterstaff ile çalışır; isabette 10 ft geri itme yok |
| Katalog eşyası özelliği | abandoned-phylactery-pendulum | Abandoned Phylactery Pendulum: Korku Beslemesi (`abandoned-phylactery-pendulum#2`) | MORA-GUC-BAGLA B4 (kural sürümü 119, paket.s119): 60 ft içindeki Frightened düşman kendi tur başında 1d8 psişik hasarı alır (aura `hedefDurum`). Frightened hedefe psişik/nekrotik büyülerde +1d8 yok (save'li büyü hasarına koşullu ek zar ve büyü hasar türü süzgeci ilkeli yok; KATALOG-SIGMAYAN). |
| Katalog eşyası özelliği | abandoned-phylactery-pendulum | Abandoned Phylactery Pendulum: Korku Yükleri (6 yük, UD 1d4+2; 30 ft içinde korkmuş düşman ölünce veya kritik başarısız save atınca +1 yük) (`abandoned-phylactery-pendulum#4`) | BOSS-ESYA-KANCA (kural sürümü 113, paket.s113): 6 yük, +1 yük (30 ft içinde Frightened düşman düşünce ya da kurtulmada doğal 1); Yüzyıllık Ninni (koni, dal, Kâbus Uykusu, Kâbus Sisi), Kör Nokta Perdesi (isabet eden saldırı ya da tek hedefli büyü; DC 19 INT, 15 ft kayma), Boş Filakterinin Yankısı (1 HP + 30 geçici can + 20 ft patlama, uzun dinlenmede bir) çalışır. ⚠ yükler her savaş dolu başlar (UD 1d4+2 yenilenmesi yok); Kozmik Alev kilidi yok. |
| Katalog eşyası özelliği | mountain-crushers-chained-monolith | Mountain-Crusher's Chained Monolith: Silah (`mountain-crushers-chained-monolith#0`) | +3 saldırı/hasar ve 1d8 gürültü bağlı Maul ile çalışır; 2d8 zarı, Reach 10 ft, geri dönen Thrown 20/60 ve Push seçimi yok |
| Katalog eşyası özelliği | champions-crag-harness | Champion's Crag Harness: Koşum (`champions-crag-harness#0`) | zırhsız AC'ye +3 (Unarmored Defense ile toplanır); kalkan taşınırken motor eki düşürür |
| Katalog eşyası özelliği | champions-crag-harness | Champion's Crag Harness: Kaya Yankısı (`champions-crag-harness#3`) | BOSS-ESYA-KANCA (113): her hasarda azaltma tepkisinde (Stone's Endurance ve paket hasarAlinca) zara +1d12 (Taş Golyatında 1d12 + CON + 1d12 = 2d12 + CON) ve azaltılanın yarısı 5 ft içindeki saldırgana gürültü. ⚠ isabet tepkileri (Uncanny Dodge, Deflect Attacks) kapsam dışı. |
| Katalog eşyası özelliği | champions-crag-harness | Champion's Crag Harness: Yıkılmaz Duruş (`champions-crag-harness#4`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: zorla itme/çekmeye direnç çalışır; irade dışı Prone bağışıklığı yok. |
| Katalog eşyası özelliği | kaltakkirans-paladin-armor | Hex's Paladin Armor: Kalıcı Kaynaşma (`kaltakkirans-paladin-armor#1`) | KATALOG-GUC-TAM D: 10 Seviye 3 yuvası, kaynaşan taş sökülemez (oluşturucu kilitler), taşların bağışıklıkları çalışır; Savaş Sanatları planlı |
| Katalog eşyası özelliği | kaltakkirans-paladin-armor | Hex's Paladin Armor: Gövde Onarımı ve Uyum Bedeli (`kaltakkirans-paladin-armor#2`) | KATALOG-GUC-TAM D: 5–9 taşta fiziksel direnç, 10 taşta fiziksel bağışıklık; Uyum yuvası bedeli ve İhanet Çatlağı anları yok |
| Katalog eşyası özelliği | kaltakkirans-paladin-armor | Hex's Paladin Armor: Hükümdar Vuruşu (`kaltakkirans-paladin-armor#3`) | KATALOG-GUC-TAM D: silah isabetine kaynaşmış taş türünden 1d6 / 1d8 (5+) / 2d6 (10); BOSS-ESYA-KANCA (kural sürümü 113): turda bir kez ve tür kaynaşmış taşlardan seçilir (öneri hedefe en çok işleyen). Seçilen türde direnç yok sayma yok. |
| Katalog eşyası özelliği | focus-surge-helm | Focus Surge Helm: Vuruştan Odak (`focus-surge-helm#0`) | CON kurtarma +1 çalışır; silah isabetinden sonra ilk büyüye DC/saldırı +2 kancası yok |
| Katalog eşyası özelliği | shadowtracker-hood | Shadowtracker Hood: Temel etki (`shadowtracker-hood#0`) | inisiyatif +2 çalışır; Perception +2 (beceri bonusu) yok |
| Katalog eşyası özelliği | crimson-fury-circlet | Crimson Fury Circlet: Yaralı Öfke (`crimson-fury-circlet#0`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: +2 nekrotik çalışır; +1 isabet yok. |
| Katalog eşyası özelliği | stormwing-cloak | Stormwing Cloak: Temel etki (`stormwing-cloak#0`) | +1 AC çalışır; düşme hasarına direnç yok |
| Katalog eşyası özelliği | frostmist-cloak | Frostmist Cloak: Ayaz Tepkisi (`frostmist-cloak#1`) | 1d4 soğuk karşılığı çalışır (retort); turda bir DC 13 CON hız −10 ft ve su altıgenini buza çevirme yok |
| Katalog eşyası özelliği | thunderskin-cloak | Thunderskin Cloak: Çınlayan Deri (`thunderskin-cloak#1`) | 1d4 gürültü karşılığı çalışır (retort); turda bir DC 14 CON Deafened yok |
| Katalog eşyası özelliği | soulcatcher-gauntlets | Soulcatcher Gauntlets: Temel etki (`soulcatcher-gauntlets#0`) | Unarmed Strike isabetine 1d8 kuvvet çalışır; CON +2 (en fazla 20) yok |
| Katalog eşyası özelliği | blazing-fist-gauntlets | Blazing Fist Gauntlets: Temel etki (`blazing-fist-gauntlets#0`) | büyü saldırısı/DC +1 ve STR kurtarma +1 çalışır; silaha 1d4, Unarmed Strike'a 1d6 ateş eki yok (eşyada tek isabet eki) |
| Katalog eşyası özelliği | dexterous-silk-gloves | Dexterous Silk Gloves: Temel etki (`dexterous-silk-gloves#0`) | DEX 18 sabitlemesi çalışır (zaten 18+ ise etkisiz); silah saldırısına +1 yok |
| Katalog eşyası özelliği | darkstep-boots | Darkstep Boots: Gece Sıçraması (1 yük, KD) (`darkstep-boots#2`) | 2. seviye Misty Step slotsuz çalışır; eşya yükü yalnız uzun dinlenmede yenilenir (kısa dinlenme yok) |
| Katalog eşyası özelliği | boots-of-unyielding | Boots of Unyielding: Temel etki (`boots-of-unyielding#0`) | hız +10 ft ve Paralyzed/Restrained kurtarma avantajı çalışır; zorlu arazi muafiyeti ve itilmeye karşı STR avantajı yok |
| Katalog eşyası özelliği | frostspike-boots | Frostspike Boots: Temel etki (`frostspike-boots#0`) | soğuk direnci ve buz/kar zorlu arazi değil (Ice Walk) çalışır; buzda kayıp Prone olmama yok |
| Katalog eşyası özelliği | gamblers-edge-ring | Gambler's Edge Ring: Kumar Bedeli (`gamblers-edge-ring#1`) | bütün yetenek kurtarmalarında dezavantaj (konsantrasyon dahil) çalışır; ölüm kurtarmasında dezavantaj yok |
| Katalog eşyası özelliği | spellwell-amulet | Spellwell Amulet: Yuva Pınarı (1 yük, UD) (`spellwell-amulet#1`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: büyü yuvası çalışır; Warlock Pact Magic yuvası ayrı seçilmez. |
| Katalog eşyası özelliği | miststep-pendant | Miststep Pendant: Sis Kaçışı (1 yük, KD) (`miststep-pendant#0`) | 2. seviye Misty Step slotsuz çalışır; eşya yükü yalnız uzun dinlenmede yenilenir (kısa dinlenme yok) |
| Katalog eşyası özelliği | dreadwing-charm | Dreadwing Charm: Temel etki (`dreadwing-charm#0`) | karanlık görüşü olmayana 30 ft çalışır; olanın menziline +30 ft eklenmez (motorda en yüksek değer) |
| Katalog eşyası özelliği | silverthread-locket | Silverthread Locket: Acil Müdahale (2 yük, UD 1d2) (`silverthread-locket#0`) | GECE-KATALOG-KALAN (kural sürümü 110) ile bağlandı: bonus eylem kolu çalışır; eylemle 3 dosta 1d6 + 2 kolu yok; yük her savaş başında dolu (eşya yükünde dinlenme takibi yok); UD 1d2 yenilenme yerine tam. |
| Katalog eşyası özelliği | frost-sigil-stone | Frost Sigil Stone: Tılsım yuvası (`frost-sigil-stone#3`) | hız +5 ft ve buz/kar zorlu arazi değil (Ice Walk) çalışır; buzda kayıp Prone olmama yok |
| Katalog eşyası özelliği | umbral-sigil-stone | Umbral Sigil Stone: Tılsım yuvası (`umbral-sigil-stone#3`) | 60 ft karanlık görüş çalışır; Stealth +2 yok |
| Katalog eşyası özelliği | ember-core | Ember Core: Temel etki (`ember-core#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | frost-heart | Frost Heart: Temel etki (`frost-heart#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | storm-spire | Storm Spire: Temel etki (`storm-spire#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | resonance-seal | Resonance Seal: Temel etki (`resonance-seal#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | dissolution-drop | Dissolution Drop: Temel etki (`dissolution-drop#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | venom-essence | Venom Essence: Temel etki (`venom-essence#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | blinding-sun-shard | Blinding Sun Shard: Temel etki (`blinding-sun-shard#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | sepulcher-orb | Sepulcher Orb: Temel etki (`sepulcher-orb#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | whisper-crystal | Whisper Crystal: Temel etki (`whisper-crystal#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | void-fracture | Void Fracture: Temel etki (`void-fracture#0`) | KATALOG-GUC-TAM D: Hex'in Paladin Zırhı ya da Koruyucu Ejderha Mührü yuvasında türüne bağışıklık çalışır; ek durum bağışıklıkları ve yüzey kuralları yok |
| Katalog eşyası özelliği | guardian-dragon-sigil | Guardian Dragon Sigil: Temel etki (`guardian-dragon-sigil#0`) | tüm kurtarma +1 ve Frightened bağışıklığı çalışır; uzun dinlenmede seçilen 2 türe direnç seçimi yok |
| Katalog eşyası özelliği | hoarfrost-coating | Hoarfrost Coating: Nasıl kullanılır (`hoarfrost-coating#0`) | her silah isabetine +1d4 soğuk 5 tur çalışır (Basic Poison yolu; kaplama bütün silah saldırılarına işler); DC 14 CON −10 ft hız ve su altıgenini dondurma: isabet sonrası save'li etki/durum O7 şema genişlemesini bekler (KATALOG-2) |
| Katalog eşyası özelliği | ironhide-armour-potion | Ironhide Armour Potion: Nasıl kullanılır (`ironhide-armour-potion#0`) | 12 geçici can çalışır; geçici canın süre sonunda bitmesi motorda yok (use.effect geçici canı kalıcı verir); geçici can sürdükçe B/P/S hasarına −2 her darbede sabit azaltma (O10) ve koşul kancası ister (KATALOG-2) |
| Katalog eşyası özelliği | spellward-armour-potion | Spellward Armour Potion: Nasıl kullanılır (`spellward-armour-potion#0`) | 12 geçici can çalışır; geçici canın süre sonunda bitmesi motorda yok (use.effect geçici canı kalıcı verir); "geçici can sürdükçe büyü kurtarma avantajı" koşul kancası ister (KATALOG-2), avantaj verilmedi |
| Katalog eşyası özelliği | nimble-tumble-potion | Nimble Tumble Potion: Nasıl kullanılır (`nimble-tumble-potion#0`) | 2 tur sana yapılan saldırılar dezavantajlı (attackedDis) ve hareketin fırsat saldırısı tetiklemez (noProvoke) çalışır; Dodge koşulları (hız 0 ya da Blinded iken kapanması) bu etkiye bağlı değil |
| Katalog eşyası özelliği | stoneskin-draught | Stoneskin Draught: Nasıl kullanılır (`stoneskin-draught#0`) | 20 geçici can, B/P/S direnci, Poisoned/Stunned bağışıklığı ve yarı hız 3 tur çalışır; Burning motorda durum değil (yanma süren etkisi), bağışıklığı yok; geçici canın süre sonunda bitmesi motorda yok (use.effect geçici canı kalıcı verir) |
| Katalog eşyası özelliği | strong-will-draught | Strong Will Draught: Nasıl kullanılır (`strong-will-draught#0`) | 3 tur Frightened/Charmed/Blinded bağışıklığı ve 10 geçici can çalışır; üzerindeki bu durumların anında kalkması eşya yolunda yok (cureOnCast yalnız büyüde işler); geçici canın süre sonunda bitmesi motorda yok (use.effect geçici canı kalıcı verir) |
| Katalog eşyası özelliği | emerald-tea-brew | Emerald Tea Brew: Nasıl kullanılır (`emerald-tea-brew#0`) | 2 tur her tur +1 bonus eylem (extraBonus) ve +10 ft yürüme hızı çalışır; eylemsiz (serbest) içme motorda yok: use_item bonus eylem harcar (KATALOG-2) |
| Katalog eşyası özelliği | sacred-yataghan | Sacred Yataghan: Silah (`sacred-yataghan#0`) | taban silah longsword; fark henüz oyunda yok: +Finesse |
| Canavar saldırı eki | brass-dragon-wyrmling | Sleep Breath (`brass-dragon-wyrmling:Sleep Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | bronze-dragon-wyrmling | Repulsion Breath (`bronze-dragon-wyrmling:Repulsion Breath`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | copper-dragon-wyrmling | Slowing Breath (`copper-dragon-wyrmling:Slowing Breath`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | gold-dragon-wyrmling | Weakening Breath (`gold-dragon-wyrmling:Weakening Breath`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | silver-dragon-wyrmling | Paralyzing Breath (`silver-dragon-wyrmling:Paralyzing Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | young-brass-dragon | Sleep Breath (`young-brass-dragon:Sleep Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | young-bronze-dragon | Repulsion Breath (`young-bronze-dragon:Repulsion Breath`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | young-copper-dragon | Slowing Breath (`young-copper-dragon:Slowing Breath`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | young-gold-dragon | Weakening Breath (`young-gold-dragon:Weakening Breath`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | young-silver-dragon | Paralyzing Breath (`young-silver-dragon:Paralyzing Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | adult-brass-dragon | Sleep Breath (`adult-brass-dragon:Sleep Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | adult-bronze-dragon | Repulsion Breath (`adult-bronze-dragon:Repulsion Breath`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | adult-copper-dragon | Slowing Breath (`adult-copper-dragon:Slowing Breath`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | adult-gold-dragon | Spellcasting (`adult-gold-dragon:Spellcasting`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | adult-gold-dragon | Weakening Breath (`adult-gold-dragon:Weakening Breath`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | adult-silver-dragon | Paralyzing Breath (`adult-silver-dragon:Paralyzing Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | ancient-brass-dragon | Sleep Breath (`ancient-brass-dragon:Sleep Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | ancient-bronze-dragon | Repulsion Breath (`ancient-bronze-dragon:Repulsion Breath`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | ancient-copper-dragon | Slowing Breath (`ancient-copper-dragon:Slowing Breath`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | ancient-gold-dragon | Spellcasting (`ancient-gold-dragon:Spellcasting`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | ancient-gold-dragon | Weakening Breath (`ancient-gold-dragon:Weakening Breath`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | ancient-silver-dragon | Paralyzing Breath (`ancient-silver-dragon:Paralyzing Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | merfolk-skirmisher | Ocean Spear (`merfolk-skirmisher:Ocean Spear`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | merfolk-skirmisher | Ocean Spear (menzilli) (`merfolk-skirmisher:Ocean Spear (menzilli)`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | stirge | Proboscis (`stirge:Proboscis`) | A2 bağlı; günlük hâlâ "yapışma/ele geçirme uygulanmıyor; sürekli hasar (her tur) uygulanmıyor" yazıyor |
| Canavar saldırı eki | dretch | Fetid Cloud (`dretch:Fetid Cloud`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | steam-mephit | Steam Breath (`steam-mephit:Steam Breath`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | darkmantle | Crush (`darkmantle:Crush`) | A2 bağlı; günlük hâlâ "yapışma/ele geçirme uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | satyr | Hooves (`satyr:Hooves`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | harpy | Luring Song (`harpy:Luring Song`) | A2 bağlı; günlük hâlâ "durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | gibbering-mouther | Bite (`gibbering-mouther:Bite`) | A2 bağlı; günlük hâlâ "HP eşiğiyle öldürme uygulanmıyor; 0 HP'de tetiklenen etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | merrow | Harpoon (`merrow:Harpoon`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | merrow | Harpoon (menzilli) (`merrow:Harpoon (menzilli)`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | sea-hag | Death Glare (`sea-hag:Death Glare`) | A2 bağlı; günlük hâlâ "HP eşiğiyle öldürme uygulanmıyor" yazıyor |
| Canavar saldırı eki | wererat | Bite (`wererat:Bite`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | mummy | Rotting Fist (`mummy:Rotting Fist`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor; HP eşiğiyle öldürme uygulanmıyor" yazıyor |
| Canavar saldırı eki | vampire-familiar | Umbral Dagger (`vampire-familiar:Umbral Dagger`) | A2 bağlı; günlük hâlâ "0 HP'de tetiklenen etki uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | vampire-familiar | Umbral Dagger (menzilli) (`vampire-familiar:Umbral Dagger (menzilli)`) | A2 bağlı; günlük hâlâ "0 HP'de tetiklenen etki uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | werewolf | Bite (`werewolf:Bite`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | tough-boss | Warhammer (`tough-boss:Warhammer`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | wereboar | Gore (`wereboar:Gore`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | weretiger | Bite (`weretiger:Bite`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | air-elemental | Whirlwind (`air-elemental:Whirlwind`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | gorgon | Petrifying Breath (`gorgon:Petrifying Breath`) | A2 bağlı; günlük hâlâ "ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | half-dragon | Claw (`half-dragon:Claw`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | half-dragon | Dragon’s Breath (`half-dragon:Dragon’s Breath`) | A2 bağlı; günlük hâlâ "özel hasar metni uygulanmıyor" yazıyor |
| Canavar saldırı eki | werebear | Bite (`werebear:Bite`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | invisible-stalker | Vortex (`invisible-stalker:Vortex`) | A2 bağlı; günlük hâlâ "sürekli hasar (her tur) uygulanmıyor" yazıyor |
| Canavar saldırı eki | pirate-captain | Rapier (`pirate-captain:Rapier`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | cloaker | Attach (`cloaker:Attach`) | A2 bağlı; günlük hâlâ "yapışma/ele geçirme uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | frost-giant | Great Bow (`frost-giant:Great Bow`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | fire-giant | Hammer Throw (`fire-giant:Hammer Throw`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | djinni | Create Whirlwind (`djinni:Create Whirlwind`) | A2 bağlı; günlük hâlâ "sürekli hasar (her tur) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | erinyes | Entangling Rope (`erinyes:Entangling Rope`) | A2 bağlı; günlük hâlâ "durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | ice-devil | Ice Spear (`ice-devil:Ice Spear`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | ice-devil | Ice Spear (menzilli) (`ice-devil:Ice Spear (menzilli)`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | mummy-lord | Rotting Fist (`mummy-lord:Rotting Fist`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor; HP eşiğiyle öldürme uygulanmıyor; 0 HP'de tetiklenen etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | balor | Flame Whip (`balor:Flame Whip`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | balor | Lightning Blade (`balor:Lightning Blade`) | A2 bağlı; günlük hâlâ "hız/eylem kısıtı uygulanmıyor" yazıyor |
| Canavar saldırı eki | solar | Slaying Bow (`solar:Slaying Bow`) | A2 bağlı; günlük hâlâ "HP eşiğiyle öldürme uygulanmıyor" yazıyor |
| Canavar saldırı eki | kraken | Swallow (`kraken:Swallow`) | A2 bağlı; günlük hâlâ "yutma/içine alma uygulanmıyor; sürekli hasar (her tur) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | cultist | Ritual Sickle (`cultist:Ritual Sickle`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | gray-ooze | Pseudopod (`gray-ooze:Pseudopod`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | magmin | Touch (`magmin:Touch`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | rust-monster | Antennae (`rust-monster:Antennae`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | worg | Bite (`worg:Bite`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | death-dog | Bite (`death-dog:Bite`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor; ikinci aşama (second failure) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | animated-rug-of-smothering | Smother (`animated-rug-of-smothering:Smother`) | A2 bağlı; günlük hâlâ "sürekli hasar (her tur) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | gelatinous-cube | Engulf (`gelatinous-cube:Engulf`) | A2 bağlı; günlük hâlâ "yutma/içine alma uygulanmıyor; sürekli hasar (her tur) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | phase-spider | Bite (`phase-spider:Bite`) | A2 bağlı; günlük hâlâ "0 HP'de tetiklenen etki uygulanmıyor" yazıyor |
| Canavar saldırı eki | black-pudding | Dissolving Pseudopod (`black-pudding:Dissolving Pseudopod`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | ettin | Morningstar (`ettin:Morningstar`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | lamia | Corrupting Touch (`lamia:Corrupting Touch`) | A2 bağlı; günlük hâlâ "lanet/kalıcı etki uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | fire-elemental | Burn (`fire-elemental:Burn`) | A2 bağlı; günlük hâlâ "özel metin etkisi uygulanmıyor" yazıyor |
| Canavar saldırı eki | roper | Tentacle (`roper:Tentacle`) | A2 bağlı; günlük hâlâ "durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | shambling-mound | Charged Tendril (`shambling-mound:Charged Tendril`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor" yazıyor |
| Canavar saldırı eki | shambling-mound | Engulf (`shambling-mound:Engulf`) | A2 bağlı; günlük hâlâ "itme/çekme uygulanmıyor; sürekli hasar (her tur) uygulanmıyor; durum etkisi uygulanmıyor (süresi ayrıştırılamadı)" yazıyor |
| Canavar saldırı eki | water-elemental | Whelm (`water-elemental:Whelm`) | A2 bağlı; günlük hâlâ "sürekli hasar (her tur) uygulanmıyor" yazıyor |

## Hikâye ve savaş dışı (187)

Göstermelik sayılmaz; kartta "Hikâye" ya da "Savaş dışı" yazar.

| Kategori | Kaynak | Özellik | Durum |
|---|---|---|---|
| Alt sınıf özelliği | barbarian/saman-yolu | Body Bond | hikâye |
| Alt sınıf özelliği | barbarian/saman-yolu | Wild Intuition | hikâye |
| Alt sınıf özelliği | druid/uyku-cemberi | Moonlight Refuge | hikâye |
| Alt sınıf özelliği | fighter/pehlivan | Huge Giant | hikâye |
| Alt sınıf özelliği | fighter/ninja | Silent Observer | hikâye |
| Alt sınıf özelliği | fighter/cift-dikis | Shadow Scouting | hikâye |
| Alt sınıf özelliği | fighter/sancaktar | Envoy's Tongue | hikâye |
| Alt sınıf özelliği | monk/astral-disiplini | Spirit Mask | hikâye |
| Alt sınıf özelliği | monk/azizlik-disiplini | Rapid Healing | hikâye |
| Alt sınıf özelliği | paladin/intikam-yemini | Inescapable Hunter | hikâye |
| Alt sınıf özelliği | paladin/muhafiz-yemini | Anti-Dimensional Strike | hikâye |
| Alt sınıf özelliği | ranger/ibliskiran | Cover of the Unseen | hikâye |
| Alt sınıf özelliği | ranger/ibliskiran | Backhand Strike | hikâye |
| Alt sınıf özelliği | rogue/illuzyonist | Invisible Hand and Illusion | hikâye |
| Alt sınıf özelliği | rogue/kamufle | Death’s Twin | hikâye |
| Alt sınıf özelliği | rogue/taktisyen | Reading the True Face | hikâye |
| Alt sınıf özelliği | rogue/taktisyen | Steel Mind | hikâye |
| Alt sınıf özelliği | rogue/dedektif | Sharp Eye | hikâye |
| Alt sınıf özelliği | rogue/suikastci | Poison Mastery | hikâye |
| Alt sınıf özelliği | rogue/suikastci | Flawless Identity | hikâye |
| Alt sınıf özelliği | rogue/kasif | Nimble Slip | hikâye |
| Alt sınıf özelliği | sorcerer/ceren-urperten | Telepathic Intuition | hikâye |
| Alt sınıf özelliği | sorcerer/otonom-evren | Scales Adjustment | hikâye |
| Alt sınıf özelliği | warlock/cin | Rest Inside the Vessel | hikâye |
| Alt sınıf özelliği | warlock/kraken | Whirlpool Transfer | hikâye |
| Alt sınıf özelliği | warlock/muhterem | Mind Bridge | hikâye |
| Alt sınıf özelliği | warlock/muhterem | Mental Obedience | hikâye |
| Alt sınıf özelliği | warlock/hortlak | Defying Time | hikâye |
| Alt sınıf özelliği | wizard/evoker | Torment Savant | hikâye |
| Alt sınıf özelliği | wizard/siginak-ogretisi | Sturdy Cover | hikâye |
| Alt sınıf özelliği | wizard/tezahur-ogretisi | Summoning Skill | hikâye |
| Alt sınıf özelliği | wizard/aldatma-ogretisi | Mind Change | hikâye |
| Alt sınıf özelliği | wizard/serap-ogretisi | Master Delusion | hikâye |
| Alt sınıf özelliği | wizard/simya-ogretisi | Opus Transmutation | hikâye |
| Alt sınıf özelliği | wizard/simya-ogretisi | Great Masterpiece | hikâye |
| Alt sınıf özelliği | wizard/uzay-bukme-ogretisi | Weight Adjustment | hikâye |
| Alt sınıf özelliği | wizard/harp-ogretisi | Retaliatory Deflection | hikâye |
| Alt sınıf özelliği | wizard/hattat-ogretisi | Head Scribe | hikâye |
| Eşya (SRD / donanım) | esya | Bag of Holding | savaş dışı |
| Eşya (SRD / donanım) | esya | Ammunition | savaş dışı |
| Eşya (SRD / donanım) | esya | Arcane Focus | savaş dışı |
| Eşya (SRD / donanım) | esya | Backpack | savaş dışı |
| Eşya (SRD / donanım) | esya | Ball Bearings | savaş dışı |
| Eşya (SRD / donanım) | esya | Barrel | savaş dışı |
| Eşya (SRD / donanım) | esya | Basket | savaş dışı |
| Eşya (SRD / donanım) | esya | Bedroll | savaş dışı |
| Eşya (SRD / donanım) | esya | Bell | savaş dışı |
| Eşya (SRD / donanım) | esya | Blanket | savaş dışı |
| Eşya (SRD / donanım) | esya | Block and Tackle | savaş dışı |
| Eşya (SRD / donanım) | esya | Book | savaş dışı |
| Eşya (SRD / donanım) | esya | Bottle, Glass | savaş dışı |
| Eşya (SRD / donanım) | esya | Bucket | savaş dışı |
| Eşya (SRD / donanım) | esya | Burglar’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Caltrops | savaş dışı |
| Eşya (SRD / donanım) | esya | Case, Crossbow Bolt | savaş dışı |
| Eşya (SRD / donanım) | esya | Case, Map or Scroll | savaş dışı |
| Eşya (SRD / donanım) | esya | Chain | savaş dışı |
| Eşya (SRD / donanım) | esya | Chest | savaş dışı |
| Eşya (SRD / donanım) | esya | Climber’s Kit | savaş dışı |
| Eşya (SRD / donanım) | esya | Clothes, Fine | savaş dışı |
| Eşya (SRD / donanım) | esya | Clothes, Traveler’s | savaş dışı |
| Eşya (SRD / donanım) | esya | Component Pouch | savaş dışı |
| Eşya (SRD / donanım) | esya | Costume | savaş dışı |
| Eşya (SRD / donanım) | esya | Crowbar | savaş dışı |
| Eşya (SRD / donanım) | esya | Diplomat’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Druidic Focus | savaş dışı |
| Eşya (SRD / donanım) | esya | Dungeoneer’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Entertainer’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Explorer’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Flask | savaş dışı |
| Eşya (SRD / donanım) | esya | Grappling Hook | savaş dışı |
| Eşya (SRD / donanım) | esya | Holy Symbol | savaş dışı |
| Eşya (SRD / donanım) | esya | Hunting Trap | savaş dışı |
| Eşya (SRD / donanım) | esya | Ink | savaş dışı |
| Eşya (SRD / donanım) | esya | Ink Pen | savaş dışı |
| Eşya (SRD / donanım) | esya | Jug | savaş dışı |
| Eşya (SRD / donanım) | esya | Ladder | savaş dışı |
| Eşya (SRD / donanım) | esya | Lock | savaş dışı |
| Eşya (SRD / donanım) | esya | Magnifying Glass | savaş dışı |
| Eşya (SRD / donanım) | esya | Manacles | savaş dışı |
| Eşya (SRD / donanım) | esya | Map | savaş dışı |
| Eşya (SRD / donanım) | esya | Mirror | savaş dışı |
| Eşya (SRD / donanım) | esya | Oil | savaş dışı |
| Eşya (SRD / donanım) | esya | Paper | savaş dışı |
| Eşya (SRD / donanım) | esya | Parchment | savaş dışı |
| Eşya (SRD / donanım) | esya | Perfume | savaş dışı |
| Eşya (SRD / donanım) | esya | Pole | savaş dışı |
| Eşya (SRD / donanım) | esya | Pot, Iron | savaş dışı |
| Eşya (SRD / donanım) | esya | Pouch | savaş dışı |
| Eşya (SRD / donanım) | esya | Priest’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Quiver | savaş dışı |
| Eşya (SRD / donanım) | esya | Ram, Portable | savaş dışı |
| Eşya (SRD / donanım) | esya | Rations | savaş dışı |
| Eşya (SRD / donanım) | esya | Robe | savaş dışı |
| Eşya (SRD / donanım) | esya | Rope | savaş dışı |
| Eşya (SRD / donanım) | esya | Sack | savaş dışı |
| Eşya (SRD / donanım) | esya | Scholar’s Pack | savaş dışı |
| Eşya (SRD / donanım) | esya | Shovel | savaş dışı |
| Eşya (SRD / donanım) | esya | Signal Whistle | savaş dışı |
| Eşya (SRD / donanım) | esya | Spikes, Iron | savaş dışı |
| Eşya (SRD / donanım) | esya | Spyglass | savaş dışı |
| Eşya (SRD / donanım) | esya | String | savaş dışı |
| Eşya (SRD / donanım) | esya | Tent | savaş dışı |
| Eşya (SRD / donanım) | esya | Tinderbox | savaş dışı |
| Eşya (SRD / donanım) | esya | Vial | savaş dışı |
| Eşya (SRD / donanım) | esya | Waterskin | savaş dışı |
| Eşya (SRD / donanım) | esya | Amulet of Proof against Detection and Location | savaş dışı |
| Eşya (SRD / donanım) | esya | Amulet of the Planes | savaş dışı |
| Eşya (SRD / donanım) | esya | Apparatus of the Crab | savaş dışı |
| Eşya (SRD / donanım) | esya | Bag of Beans | savaş dışı |
| Eşya (SRD / donanım) | esya | Bag of Devouring | savaş dışı |
| Eşya (SRD / donanım) | esya | Bead of Nourishment | savaş dışı |
| Eşya (SRD / donanım) | esya | Bowl of Commanding Water Elementals | savaş dışı |
| Eşya (SRD / donanım) | esya | Brazier of Commanding Fire Elementals | savaş dışı |
| Eşya (SRD / donanım) | esya | Candle of Invocation | savaş dışı |
| Eşya (SRD / donanım) | esya | Censer of Controlling Air Elementals | savaş dışı |
| Eşya (SRD / donanım) | esya | Chime of Opening | savaş dışı |
| Eşya (SRD / donanım) | esya | Crystal Ball | savaş dışı |
| Eşya (SRD / donanım) | esya | Crystal Ball of Mind Reading | savaş dışı |
| Eşya (SRD / donanım) | esya | Crystal Ball of Telepathy | savaş dışı |
| Eşya (SRD / donanım) | esya | Crystal Ball of True Seeing | savaş dışı |
| Eşya (SRD / donanım) | esya | Cubic Gate | savaş dışı |
| Eşya (SRD / donanım) | esya | Decanter of Endless Water | savaş dışı |
| Eşya (SRD / donanım) | esya | Deck of Illusions | savaş dışı |
| Eşya (SRD / donanım) | esya | Dimensional Shackles | savaş dışı |
| Eşya (SRD / donanım) | esya | Dragon Orb | savaş dışı |
| Eşya (SRD / donanım) | esya | Dust of Dryness | savaş dışı |
| Eşya (SRD / donanım) | esya | Efficient Quiver | savaş dışı |
| Eşya (SRD / donanım) | esya | Efreeti Bottle | savaş dışı |
| Eşya (SRD / donanım) | esya | Eversmoking Bottle | savaş dışı |
| Eşya (SRD / donanım) | esya | Eyes of Minute Seeing | savaş dışı |
| Eşya (SRD / donanım) | esya | Folding Boat | savaş dışı |
| Eşya (SRD / donanım) | esya | Gem of Seeing | savaş dışı |
| Eşya (SRD / donanım) | esya | Gloves of Swimming and Climbing | savaş dışı |
| Eşya (SRD / donanım) | esya | Gloves of Thievery | savaş dışı |
| Eşya (SRD / donanım) | esya | Handy Haversack | savaş dışı |
| Eşya (SRD / donanım) | esya | Hat of Disguise | savaş dışı |
| Eşya (SRD / donanım) | esya | Helm of Comprehending Languages | savaş dışı |
| Eşya (SRD / donanım) | esya | Helm of Telepathy | savaş dışı |
| Eşya (SRD / donanım) | esya | Immovable Rod | savaş dışı |
| Eşya (SRD / donanım) | esya | Instant Fortress | savaş dışı |
| Eşya (SRD / donanım) | esya | Iron Flask | savaş dışı |
| Eşya (SRD / donanım) | esya | Lantern of Revealing | savaş dışı |
| Eşya (SRD / donanım) | esya | Manual of Bodily Health | savaş dışı |
| Eşya (SRD / donanım) | esya | Manual of Gainful Exercise | savaş dışı |
| Eşya (SRD / donanım) | esya | Manual of Golems | savaş dışı |
| Eşya (SRD / donanım) | esya | Manual of Quickness of Action | savaş dışı |
| Eşya (SRD / donanım) | esya | Marvelous Pigments | savaş dışı |
| Eşya (SRD / donanım) | esya | Medallion of Thoughts | savaş dışı |
| Eşya (SRD / donanım) | esya | Mirror of Life Trapping | savaş dışı |
| Eşya (SRD / donanım) | esya | Mysterious Deck | savaş dışı |
| Eşya (SRD / donanım) | esya | Pearl of Power | savaş dışı |
| Eşya (SRD / donanım) | esya | Philter of Love | savaş dışı |
| Eşya (SRD / donanım) | esya | Pipes of Haunting | savaş dışı |
| Eşya (SRD / donanım) | esya | Pipes of the Sewers | savaş dışı |
| Eşya (SRD / donanım) | esya | Portable Hole | savaş dışı |
| Eşya (SRD / donanım) | esya | Potion of Animal Friendship | savaş dışı |
| Eşya (SRD / donanım) | esya | Potion of Clairvoyance | savaş dışı |
| Eşya (SRD / donanım) | esya | Potion of Longevity | savaş dışı |
| Eşya (SRD / donanım) | esya | Potion of Mind Reading | savaş dışı |
| Eşya (SRD / donanım) | esya | Potion of Water Breathing | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of Animal Influence | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of Djinni Summoning | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of Elemental Command | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of Spell Storing | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of Three Wishes | savaş dışı |
| Eşya (SRD / donanım) | esya | Ring of X-ray Vision | savaş dışı |
| Eşya (SRD / donanım) | esya | Robe of Useful Items | savaş dışı |
| Eşya (SRD / donanım) | esya | Rod of Absorption | savaş dışı |
| Eşya (SRD / donanım) | esya | Rod of Rulership | savaş dışı |
| Eşya (SRD / donanım) | esya | Rod of Security | savaş dışı |
| Eşya (SRD / donanım) | esya | Rope of Climbing | savaş dışı |
| Eşya (SRD / donanım) | esya | Sending Stones | savaş dışı |
| Eşya (SRD / donanım) | esya | Sovereign Glue | savaş dışı |
| Eşya (SRD / donanım) | esya | Spell Scroll | savaş dışı |
| Eşya (SRD / donanım) | esya | Sphere of Annihilation | savaş dışı |
| Eşya (SRD / donanım) | esya | Stone of Controlling Earth Elementals | savaş dışı |
| Eşya (SRD / donanım) | esya | Stone of Good Luck (Luckstone) | savaş dışı |
| Eşya (SRD / donanım) | esya | Talisman of the Sphere | savaş dışı |
| Eşya (SRD / donanım) | esya | Tome of Clear Thought | savaş dışı |
| Eşya (SRD / donanım) | esya | Tome of Leadership and Influence | savaş dışı |
| Eşya (SRD / donanım) | esya | Tome of Understanding | savaş dışı |
| Eşya (SRD / donanım) | esya | Universal Solvent | savaş dışı |
| Eşya (SRD / donanım) | esya | Wand of Enemy Detection | savaş dışı |
| Eşya (SRD / donanım) | esya | Wand of Magic Detection | savaş dışı |
| Eşya (SRD / donanım) | esya | Wand of Secrets | savaş dışı |
| Eşya (SRD / donanım) | esya | Well of Many Worlds | savaş dışı |
