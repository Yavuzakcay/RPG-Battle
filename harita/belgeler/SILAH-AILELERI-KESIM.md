# Sınıf silahı aileleri: ikon kesim görevi (kullanıcıda, yerelde)

> **Durum (2026-12-18, YADIGAR-IKON):** 84 silah ikonu kesildi ve bağlandı (`data/katalog-ikon-sayfalar.json` `silah-*.jpg` sayfaları).
> 10 İlkel taş (Sv.3 mühür taşı ikonu) ve düz `boomerang` da bağlandı (IKONSUZ-11); bekleyen ikon yok, aşağısı kayıt içindir.

Görev SILAH-AILELERI (PR 3a/3b). 12 aile × 7 evre = 84 ikon + 10 İlkel taş. Ham ikon sayfaları depoda değil, kullanıcının yerel diskinde; kesim bulutta yapılamadı. Aile eşyaları ve İlkel
Element Taşları ikonsuz birleşti (`data/esya-ikonsuz-izin.json` grubu `silah-aileleri-154`; galeri testi bu listeyle geçer). İkonlarda yuva
çizilmez; takılı taşın ışıması kodla (`src/ui/stoneGlow.ts`).

## Adımlar (PowerShell)

1. Ham sayfaları `assets-ham/esya/` altına koy (manifestteki `dosya` adıyla; zemin yeşil ya da macenta, köşeden seçilir).
2. `data/katalog-ikon-sayfalar.json` `sayfalar` dizisine her sayfa için bir kayıt ekle; `ogeler` sayfadaki sırayla (sol → sağ, yukarı → aşağı),
   kimlik aşağıdaki tablodan:

   ```json
   { "dosya": "aile-bumerang.jpg", "kolon": 4, "satir": 2, "ogeler": [
     { "id": "boomerang-l1", "ad": "Hunter's Boomerang" }, { "id": "boomerang-l2", "ad": "Steel Boomerang" } ] }
   ```

   Sayfa düzeni (kolon × satır) senin sayfanın düzeni; 7'den az hücre boş kalırsa `ogeler` 7 öğeyle biter. Aileye ait 7 ikon tek sayfada
   değilse birkaç sayfaya bölünebilir; her kimlik bir kez. Ad sütunu yalnız okunuş içindir (kesimde kimlik belirleyici); senin sayfadaki
   adlar farklıysa `data/esya-aileleri.json` `silah[].evreler[].en/tr` alanlarını düzeltip üreticiyi çalıştır (kimlik değişmez).
3. Kes ve denetle:

```powershell
npm run esya-ikon -- --sayfa aile-bumerang.jpg
```

```powershell
node scripts/katalog-ikon-kusur.mjs
```

4. İkonu kesilen kimlikleri izin listesinden düşür ve eşlemeyi yenile (üretici yalnız `public/esya/<kimlik>.webp` olmayanları listede tutar):

```powershell
node scripts/esya-aileleri.mjs
```

```powershell
npm run dd-gorsel
```

5. Denetim:

```powershell
npx vitest run src/ui/galeri src/dungeondex/gorselEsleme.test.ts src/dungeondex/esyaIkon.test.ts src/battle/silahAile.test.ts
```

`gorselEsleme.test.ts` eşya sayısı değişmez (kayıt sayısı aynı); galeri testi "ikon kazandı, listeden çıkar" uyarısı vermemeli.

## Kimlikler

| Aile | Sınıf | Evre | Kimlik | EN ad | TR ad |
|---|---|---|---|---|---|
| oath-greatsword | Paladin | L1 | `oath-greatsword-l1` | Squire's Greatsword | Silahtar Kılıcı |
| oath-greatsword | Paladin | L2 | `oath-greatsword-l2` | Steel Oath Greatsword | Çelik Yemin Kılıcı |
| oath-greatsword | Paladin | L3 | `oath-greatsword-l3` | Vowkeeper Greatsword | Ant Bekçisi Kılıcı |
| oath-greatsword | Paladin | L4 | `oath-greatsword-l4` | Templar Greatsword | Tapınak Şövalyesi Kılıcı |
| oath-greatsword | Paladin | L5 | `oath-greatsword-l5` | Dawnward Greatsword | Şafak Muhafızı Kılıcı |
| oath-greatsword | Paladin | L6 | `oath-greatsword-l6` | Sanctifier Greatsword | Kutsayıcı Kılıç |
| oath-greatsword | Paladin | L7 | `oath-greatsword-l7` | Oathsworn Radiance | Yeminli Işık |
| war-halberd | Fighter | L1 | `war-halberd-l1` | Recruit's Halberd | Acemi Teberi |
| war-halberd | Fighter | L2 | `war-halberd-l2` | Steel Halberd | Çelik Teber |
| war-halberd | Fighter | L3 | `war-halberd-l3` | Warden's Halberd | Muhafız Teberi |
| war-halberd | Fighter | L4 | `war-halberd-l4` | Line-Breaker Halberd | Saf Yaran Teber |
| war-halberd | Fighter | L5 | `war-halberd-l5` | Vanguard Halberd | Öncü Teberi |
| war-halberd | Fighter | L6 | `war-halberd-l6` | Warlord's Halberd | Komutan Teberi |
| war-halberd | Fighter | L7 | `war-halberd-l7` | Champion's Crescent Halberd | Şampiyon Hilal Teberi |
| rage-flail | Barbarian | L1 | `rage-flail-l1` | Brawler's Flail | Kavgacı Zinciri |
| rage-flail | Barbarian | L2 | `rage-flail-l2` | Steel Flail | Çelik Zincir |
| rage-flail | Barbarian | L3 | `rage-flail-l3` | Bonecrack Flail | Kemik Kıran Zincir |
| rage-flail | Barbarian | L4 | `rage-flail-l4` | Ironhowl Flail | Demir Uluma Zinciri |
| rage-flail | Barbarian | L5 | `rage-flail-l5` | Ragechain Flail | Öfke Zinciri |
| rage-flail | Barbarian | L6 | `rage-flail-l6` | Bloodstorm Flail | Kan Fırtınası Zinciri |
| rage-flail | Barbarian | L7 | `rage-flail-l7` | Worldbreaker Flail | Dünya Kıran Zincir |
| censer-mace | Cleric | L1 | `censer-mace-l1` | Acolyte's Censer Mace | Rahip Adayı Tütsü Gürzü |
| censer-mace | Cleric | L2 | `censer-mace-l2` | Steel Censer Mace | Çelik Tütsü Gürzü |
| censer-mace | Cleric | L3 | `censer-mace-l3` | Votive Censer Mace | Adak Tütsü Gürzü |
| censer-mace | Cleric | L4 | `censer-mace-l4` | Litany Censer Mace | Dua Tütsü Gürzü |
| censer-mace | Cleric | L5 | `censer-mace-l5` | Sanctum Censer Mace | Mabet Tütsü Gürzü |
| censer-mace | Cleric | L6 | `censer-mace-l6` | Hierophant Censer Mace | Başrahip Tütsü Gürzü |
| censer-mace | Cleric | L7 | `censer-mace-l7` | Censer of the Last Rite | Son Ayin Tütsüsü |
| arcane-staff | Wizard | L1 | `arcane-staff-l1` | Apprentice's Staff | Çırak Asası |
| arcane-staff | Wizard | L2 | `arcane-staff-l2` | Steelbound Staff | Çelik Halkalı Asa |
| arcane-staff | Wizard | L3 | `arcane-staff-l3` | Runewood Staff | Rün Ağacı Asası |
| arcane-staff | Wizard | L4 | `arcane-staff-l4` | Arcanist's Staff | Büyücü Asası |
| arcane-staff | Wizard | L5 | `arcane-staff-l5` | Astral Staff | Yıldız Asası |
| arcane-staff | Wizard | L6 | `arcane-staff-l6` | Archmage's Staff | Başbüyücü Asası |
| arcane-staff | Wizard | L7 | `arcane-staff-l7` | Staff of the First Word | İlk Söz Asası |
| eye-medallion | Sorcerer | L1 | `eye-medallion-l1` | Glimmer Eye Medallion | Pırıltı Göz Madalyonu |
| eye-medallion | Sorcerer | L2 | `eye-medallion-l2` | Steel Eye Medallion | Çelik Göz Madalyonu |
| eye-medallion | Sorcerer | L3 | `eye-medallion-l3` | Watcher's Eye Medallion | Gözcü Göz Madalyonu |
| eye-medallion | Sorcerer | L4 | `eye-medallion-l4` | Seer's Eye Medallion | Kâhin Göz Madalyonu |
| eye-medallion | Sorcerer | L5 | `eye-medallion-l5` | Bloodline Eye Medallion | Soy Göz Madalyonu |
| eye-medallion | Sorcerer | L6 | `eye-medallion-l6` | Wildsurge Eye Medallion | Taşkın Göz Madalyonu |
| eye-medallion | Sorcerer | L7 | `eye-medallion-l7` | Eye of the Unbound | Zincirsiz Göz |
| war-fan | Bard | L1 | `war-fan-l1` | Minstrel's War Fan | Ozan Yelpazesi |
| war-fan | Bard | L2 | `war-fan-l2` | Steel War Fan | Çelik Yelpaze |
| war-fan | Bard | L3 | `war-fan-l3` | Ballad War Fan | Destan Yelpazesi |
| war-fan | Bard | L4 | `war-fan-l4` | Chorus War Fan | Koro Yelpazesi |
| war-fan | Bard | L5 | `war-fan-l5` | Crescendo War Fan | Yükseliş Yelpazesi |
| war-fan | Bard | L6 | `war-fan-l6` | Encore War Fan | Bis Yelpazesi |
| war-fan | Bard | L7 | `war-fan-l7` | Fan of the Final Verse | Son Dize Yelpazesi |
| boomerang | Ranger | L1 | `boomerang-l1` | Hunter's Boomerang | Avcı Bumerangı |
| boomerang | Ranger | L2 | `boomerang-l2` | Steel Boomerang | Çelik Bumerang |
| boomerang | Ranger | L3 | `boomerang-l3` | Tri-Wing Boomerang | Üç Kanatlı Bumerang |
| boomerang | Ranger | L4 | `boomerang-l4` | Cross-Wing Boomerang | Dört Kanatlı Bumerang |
| boomerang | Ranger | L5 | `boomerang-l5` | Star Boomerang | Yıldız Bumerang |
| boomerang | Ranger | L6 | `boomerang-l6` | Sixfold Boomerang | Altı Kanatlı Bumerang |
| boomerang | Ranger | L7 | `boomerang-l7` | Eightfold Tempest Boomerang | Sekiz Kanatlı Fırtına Bumerangı |
| chakram | Monk | L1 | `chakram-l1` | Novice's Chakram | Mürit Çakramı |
| chakram | Monk | L2 | `chakram-l2` | Steel Chakram | Çelik Çakram |
| chakram | Monk | L3 | `chakram-l3` | Wind-Step Chakram | Rüzgâr Adımı Çakramı |
| chakram | Monk | L4 | `chakram-l4` | Lotus Chakram | Nilüfer Çakramı |
| chakram | Monk | L5 | `chakram-l5` | Still Water Chakram | Durgun Su Çakramı |
| chakram | Monk | L6 | `chakram-l6` | Sun-Ring Chakram | Güneş Halkası Çakramı |
| chakram | Monk | L7 | `chakram-l7` | Chakram of the Empty Hand | Boş El Çakramı |
| shadow-whip | Rogue | L1 | `shadow-whip-l1` | Cutpurse Whip | Yankesici Kırbacı |
| shadow-whip | Rogue | L2 | `shadow-whip-l2` | Steel-Tipped Whip | Çelik Uçlu Kırbaç |
| shadow-whip | Rogue | L3 | `shadow-whip-l3` | Viper Whip | Engerek Kırbacı |
| shadow-whip | Rogue | L4 | `shadow-whip-l4` | Shadowlash Whip | Gölge Şaklak Kırbacı |
| shadow-whip | Rogue | L5 | `shadow-whip-l5` | Nightsting Whip | Gece İğnesi Kırbacı |
| shadow-whip | Rogue | L6 | `shadow-whip-l6` | Guildmaster's Whip | Lonca Başı Kırbacı |
| shadow-whip | Rogue | L7 | `shadow-whip-l7` | Whip of the Unseen Hand | Görünmez El Kırbacı |
| moon-sickle | Druid | L1 | `moon-sickle-l1` | Gatherer's Sickle | Toplayıcı Orağı |
| moon-sickle | Druid | L2 | `moon-sickle-l2` | Steel Sickle | Çelik Orak |
| moon-sickle | Druid | L3 | `moon-sickle-l3` | Thornmoon Sickle | Diken Ay Orağı |
| moon-sickle | Druid | L4 | `moon-sickle-l4` | Grovewarden Sickle | Koru Bekçisi Orağı |
| moon-sickle | Druid | L5 | `moon-sickle-l5` | Harvestmoon Sickle | Hasat Ayı Orağı |
| moon-sickle | Druid | L6 | `moon-sickle-l6` | Wildheart Sickle | Yabani Yürek Orağı |
| moon-sickle | Druid | L7 | `moon-sickle-l7` | Sickle of the Turning Year | Dönen Yıl Orağı |
| pact-blade | Warlock | L1 | `pact-blade-l1` | Initiate's Pact Blade | Mürit Pakt Kılıcı |
| pact-blade | Warlock | L2 | `pact-blade-l2` | Steel Pact Blade | Çelik Pakt Kılıcı |
| pact-blade | Warlock | L3 | `pact-blade-l3` | Sigil Pact Blade | Damgalı Pakt Kılıcı |
| pact-blade | Warlock | L4 | `pact-blade-l4` | Whisper Pact Blade | Fısıltı Pakt Kılıcı |
| pact-blade | Warlock | L5 | `pact-blade-l5` | Hexbound Pact Blade | Lanet Bağlı Pakt Kılıcı |
| pact-blade | Warlock | L6 | `pact-blade-l6` | Patron's Pact Blade | Hami Pakt Kılıcı |
| pact-blade | Warlock | L7 | `pact-blade-l7` | Blade of the Sealed Bargain | Mühürlü Pazarlık Kılıcı |

## İlkel Element Taşları (10; ham ikon yok, Gemini sayfası gerekiyor)

Plan §4.5'in ayrı Sv.3 taşları. Yerelde ikon sayfası yoksa ikonsuz kalır (izin listesinde). Görünüm önerisi: benzersiz Sv.3 taşlarından
(Ember Core, Frost Heart…) ayırt edilsin diye ham, kesilmemiş kristal biçimi, element renginde iç ışık.

| Kimlik | EN ad | TR ad |
|---|---|---|
| `primal-elemental-stone-fire` | Primal Elemental Stone (Fire) | İlkel Element Taşı (Ateş) |
| `primal-elemental-stone-cold` | Primal Elemental Stone (Cold) | İlkel Element Taşı (Soğuk) |
| `primal-elemental-stone-lightning` | Primal Elemental Stone (Lightning) | İlkel Element Taşı (Yıldırım) |
| `primal-elemental-stone-thunder` | Primal Elemental Stone (Thunder) | İlkel Element Taşı (Gürültü) |
| `primal-elemental-stone-acid` | Primal Elemental Stone (Acid) | İlkel Element Taşı (Asit) |
| `primal-elemental-stone-poison` | Primal Elemental Stone (Poison) | İlkel Element Taşı (Zehir) |
| `primal-elemental-stone-radiant` | Primal Elemental Stone (Radiant) | İlkel Element Taşı (Işıltı) |
| `primal-elemental-stone-necrotic` | Primal Elemental Stone (Necrotic) | İlkel Element Taşı (Nekrotik) |
| `primal-elemental-stone-psychic` | Primal Elemental Stone (Psychic) | İlkel Element Taşı (Psişik) |
| `primal-elemental-stone-force` | Primal Elemental Stone (Force) | İlkel Element Taşı (Kuvvet) |
