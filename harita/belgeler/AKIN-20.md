# AKIN-20: 10 biyom × 5 seviye bandı × 4 zorluk = 200 akın

> Aşama 1: yalnız tablo, kullanıcı onayı bekliyor; oyun bu tabloyu okumaz. Bu belge `npx vite-node scripts/akin-20.ts` ile `akin-20.json`'dan üretilir, elle düzenlenmez.

## Nasıl okunur

- Düşman listeleri 4 kişilik partiye göredir ve sabittir. Referans seviye bandın Kolay'da 2., Normal ve Zor'da 3., Kâbus'ta 4. seviyesi.
- Savaş sayısı biyomun harita sayısıdır; son savaş hep bosstur. Güç, savaştaki toplam XP ile ölçüldü ve her savaşta artar.
- **öneri**: final bossu bizim yaratığımız ve bu biyoma yerleştirme kararı henüz kullanıcının değil.
- **⚠** (görevde): yapay zekânın iki tarafta da oynayabildiğinden emin değilim. **☠**: neredeyse yenilmez final. 17–20 Kâbus'un en güçlüleri ile eldeki ölçümde 20. seviye 4 kişilik partinin %5'ten az kazandığı üç Zor final (Tarrasque %2, Yavuz %3, Hodbin %4).
- SRD canavarlarının ve taş ejderhalarının adları oyundaki gibi İngilizce.
- Denge ölçülmedi. Listeler bugünkü Akın bütçesiyle kuruldu; Kâbus için bugün sayı yok, önerim XP bütçesinin ilk savaşta 1,0, son ara savaşta 1,7, bossta 2,4 katı.

### Görev kuralı

Görev başarısız olur ama parti ayakta kalırsa akın sürer, yalnız o savaşın ödülü düşer. Parti yenilirse eskisi gibi akın biter. Görevi yazmayan her savaşın hedefi düşmanı yenmektir; bütün düşmanlar ölürse görev tamamlanmamış olsa da savaş kazanılır (motorun bugünkü kuralı).

## Orman

Savaş sırası: Ork Kampı → Oduncu Kampı → Patika → Mielikki Gölü → Kemik Açıklığı → Kadim Açıklık (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Vahşi Orman** / Wild Forest | Hayvanlar | 1. *Ork Kampı*: 3 Hawk, Giant Weasel, Elk, 3 Giant Badger<br>2. *Oduncu Kampı*: 4 Owl, 2 Weasel, Wolf, Brown Bear<br>3. *Patika*: 2 Badger, 2 Wolf, Brown Bear, 3 Baboon<br>4. *Mielikki Gölü*: 3 Deer, 3 Boar, Giant Weasel, Brown Bear<br>5. *Kemik Açıklığı*: 3 Raven, Giant Weasel, Black Bear, 3 Ape<br>6. *Kadim Açıklık*: Giant Boar, 4 Boar | Giant Boar | 3. savaş: Haberciyi geçir |
| 1–4 | Normal | **Birleşik Hayvanlar** / Fused Beasts | Füzyon hayvanları | 1. *Ork Kampı*: 2 Kuzgun Şebek, 2 Yarasa Panter, 3 Azılı Kurt, Köstebek Mürekkep<br>2. *Oduncu Kampı*: 4 Kuzgun Şebek, Akrep Porsuk, Baykuş Kurt, 2 Köstebek Mürekkep<br>3. *Patika*: Bukalemun Maymun, 3 Boynuzlu Ayı, Baykuş Kurt, Kazıcı Domuz<br>4. *Mielikki Gölü*: Azılı Kurt, 2 Bukalemun Maymun, Kazıcı Domuz, 2 Örümcek Kaplan<br>5. *Kemik Açıklığı*: 2 Yarasa Panter, Azılı Kurt, 3 Boynuzlu Ayı, 2 Tukan Tapir<br>6. *Kadim Açıklık*: Mamut Ayı | Mamut Ayı | 2. savaş: Karşıya geç |
| 1–4 | Zor | **Peri Halkası** / Fairy Ring | Periler | 1. *Ork Kampı*: Blink Dog, Satyr, Centaur Trooper, 4 Flying Snake<br>2. *Oduncu Kampı*: 2 Sprite, Centaur Trooper, 3 Flying Snake, Sphinx of Wonder<br>3. *Patika*: Satyr, 2 Dryad, 3 Flying Snake, 2 Sphinx of Wonder<br>4. *Mielikki Gölü*: Sprite, Blink Dog, 2 Dryad, 3 Sphinx of Wonder<br>5. *Kemik Açıklığı*: Satyr, Centaur Trooper, 3 Flying Snake, 3 Sphinx of Wonder<br>6. *Kadim Açıklık*: Göl Atı, 5 Satyr | Göl Atı (öneri) | 4. savaş: Mielikki’nin muskası |
| 1–4 | Kâbus | **Goblin Baskını** / Goblin Raid | Goblinoidler | 1. *Ork Kampı*: Goblin Boss, 3 Bugbear Warrior, Bugbear Stalker<br>2. *Oduncu Kampı*: 3 Goblin Warrior, Bugbear Warrior, 2 Bugbear Stalker<br>3. *Patika*: 4 Goblin Warrior, Goblin Boss, Bugbear Warrior, 2 Bugbear Stalker<br>4. *Mielikki Gölü*: 4 Goblin Minion, Worg, 3 Bugbear Stalker<br>5. *Kemik Açıklığı*: Worg, 2 Goblin Boss, 3 Bugbear Warrior, 2 Bugbear Stalker<br>6. *Kadim Açıklık*: 4 Bugbear Stalker, 2 Goblin Boss | 4 Bugbear Stalker + 2 Goblin Boss | 1. savaş: Çalınan ganimet |
| 5–8 | Kolay | **Dolunay** / Full Moon | Likantroplar | 1. *Ork Kampı*: Werewolf, 2 Wererat<br>2. *Oduncu Kampı*: 2 Werewolf, Wererat<br>3. *Patika*: 2 Wolf, Wereboar, 2 Wererat<br>4. *Mielikki Gölü*: 4 Dire Wolf, Wereboar, Wererat<br>5. *Kemik Açıklığı*: 4 Dire Wolf, Werewolf, Wereboar<br>6. *Kadim Açıklık*: Werebear, Wereboar | Werebear | 3. savaş: Haberciyi geçir |
| 5–8 | Normal | **Yeşil Ejder Yuvası** / Green Dragon Nest | Ejderha ve soyu | 1. *Ork Kampı*: Green Dragon Wyrmling, 4 Kobold Warrior, Half-Dragon<br>2. *Oduncu Kampı*: 2 Green Dragon Wyrmling, 3 Pseudodragon, Half-Dragon<br>3. *Patika*: 4 Green Dragon Wyrmling, Half-Dragon<br>4. *Mielikki Gölü*: Green Dragon Wyrmling, 2 Half-Dragon<br>5. *Kemik Açıklığı*: 2 Green Dragon Wyrmling, 2 Half-Dragon<br>6. *Kadim Açıklık*: Young Green Dragon, 4 Green Dragon Wyrmling | Young Green Dragon | 1. savaş: Çalınan ganimet |
| 5–8 | Zor | **Ağ Ormanı** / Web Forest | Örümcekler | 1. *Ork Kampı*: 4 Giant Wolf Spider, Phase Spider, Drider<br>2. *Oduncu Kampı*: Giant Spider, 3 Ettercap, Drider<br>3. *Patika*: Spider, 3 Phase Spider, Drider<br>4. *Mielikki Gölü*: 4 Giant Centipede, 2 Drider<br>5. *Kemik Açıklığı*: 3 Giant Spider, Ettercap, 2 Drider<br>6. *Kadim Açıklık*: 2 Drider, 4 Phase Spider | 2 Drider | 2. savaş: Oduncu kampını 6 tur tut |
| 5–8 | Kâbus | **Dinozor Ormanı** / Dinosaur Forest | Dinozorlar | 1. *Ork Kampı*: 2 Allosaurus, Ankylosaurus, 2 Triceratops<br>2. *Oduncu Kampı*: Allosaurus, 3 Ankylosaurus, 2 Triceratops<br>3. *Patika*: 2 Allosaurus, Ankylosaurus, 3 Triceratops<br>4. *Mielikki Gölü*: Pteranodon, Ankylosaurus, 4 Triceratops<br>5. *Kemik Açıklığı*: 2 Ankylosaurus, 4 Triceratops<br>6. *Kadim Açıklık*: 2 Tyrannosaurus Rex, 3 Triceratops | 2 Tyrannosaurus Rex | 2. savaş: Karşıya geç |
| 9–12 | Kolay | **Kamp Ateşi** / Campfire | Haydutlar | 1. *Ork Kampı*: 4 Bandit, Berserker, Gladiator<br>2. *Oduncu Kampı*: 2 Ork Borucu, 3 Bandit Captain, Gladiator<br>3. *Patika*: 2 Scout, 3 Tough Boss, Warrior Veteran<br>4. *Mielikki Gölü*: Ork Borucu, 2 Bandit Captain, 2 Gladiator<br>5. *Kemik Açıklığı*: 3 Ork Borucu, Tough Boss, 2 Gladiator<br>6. *Kadim Açıklık*: Yâr-ı Kadim, 5 Bandit Captain | Yâr-ı Kadim | 1. savaş: Çalınan ganimet |
| 9–12 | Normal | **Kemik Açıklığı** / Bone Clearing | Ölüsüzler | 1. *Ork Kampı*: 3 Warhorse Skeleton, 3 Wraith<br>2. *Oduncu Kampı*: Minotaur Skeleton, Ogre Zombie, 3 Wraith<br>3. *Patika*: 2 Ghoul, 4 Wraith<br>4. *Mielikki Gölü*: Ghast, Wight, 4 Wraith<br>5. *Kemik Açıklığı*: Wight, 5 Wraith<br>6. *Kadim Açıklık*: Kemik Bekçisi, 4 Minotaur Skeleton | Kemik Bekçisi | 5. savaş: Ölüler kalkarken dayan |
| 9–12 | Zor | **Yürüyen Koru** / Walking Grove | Bitkiler | 1. *Ork Kampı*: 3 Awakened Tree, 3 Shambling Mound<br>2. *Oduncu Kampı*: 2 Awakened Tree, Shambling Mound, Treant<br>3. *Patika*: Awakened Tree, 2 Shambling Mound, Treant<br>4. *Mielikki Gölü*: 3 Shambling Mound, Treant<br>5. *Kemik Açıklığı*: 3 Awakened Tree, 2 Treant, Awakened Shrub<br>6. *Kadim Açıklık*: Yürüyen Koru, 5 Awakened Tree | Yürüyen Koru | 1. savaş: Çadırları yak ⚠ |
| 9–12 | Kâbus | **Boynuzlu Av** / The Horned Hunt | Boynuzlu Avcı ve sürüsü | 1. *Ork Kampı*: Gorgon, Unicorn, 2 Hydra<br>2. *Oduncu Kampı*: 2 Giant Elk, Owlbear, 3 Hydra<br>3. *Patika*: 2 Minotaur of Baphomet, Unicorn, 3 Hydra<br>4. *Mielikki Gölü*: Hell Hound, Nightmare, 4 Hydra<br>5. *Kemik Açıklığı*: 3 Chimera, 3 Hydra<br>6. *Kadim Açıklık*: Boynuzlu Avcı, 5 Gorgon | Boynuzlu Avcı | 2. savaş: Karşıya geç |
| 13–16 | Kolay | **Pullu Orman** / Scaled Forest | Sürüngenler | 1. *Ork Kampı*: 3 Giant Constrictor Snake, 2 Basilisk, Spirit Naga<br>2. *Oduncu Kampı*: Giant Constrictor Snake, 2 Giant Crocodile, Hydra<br>3. *Patika*: 3 Giant Constrictor Snake, Basilisk, Behir<br>4. *Mielikki Gölü*: 2 Giant Constrictor Snake, Giant Crocodile, 2 Hydra<br>5. *Kemik Açıklığı*: Basilisk, Hydra, Behir<br>6. *Kadim Açıklık*: 2 Behir, 3 Basilisk | 2 Behir | 2. savaş: Oduncu kampını 6 tur tut |
| 13–16 | Normal | **Cadı Meclisi** / Witches' Coven | Cadılar | 1. *Ork Kampı*: 3 Druid, Archmage<br>2. *Oduncu Kampı*: Green Hag, Night Hag, 4 Mage<br>3. *Patika*: Green Hag, 2 Mage, Archmage<br>4. *Mielikki Gölü*: 4 Night Hag, Archmage<br>5. *Kemik Açıklığı*: 2 Druid, 2 Archmage<br>6. *Kadim Açıklık*: 2 Archmage, 2 Night Hag | 2 Archmage | 4. savaş: Mielikki’nin muskası<br>5. savaş: Kemik yığınlarını dağıt ⚠ |
| 13–16 | Zor | **Orman Cuggulları** / Forest Cugguls | Cuggullar | 1. *Ork Kampı*: Orman Cuggulu, Yetişkin, Çayır Cuggulu, Yetişkin, 2 Çayır Cuggulu, Yaşlı<br>2. *Oduncu Kampı*: 2 Orman Cuggulu, Yaşlı, Çayır Cuggulu, Yaşlı<br>3. *Patika*: 2 Orman Cuggulu, Yetişkin, Orman Cuggulu, Yaşlı, 2 Çayır Cuggulu, Yaşlı<br>4. *Mielikki Gölü*: Orman Cuggulu, Filiz, Çayır Cuggulu, Filiz, 4 Çayır Cuggulu, Yaşlı<br>5. *Kemik Açıklığı*: Çayır Cuggulu, Yetişkin, 4 Orman Cuggulu, Yaşlı<br>6. *Kadim Açıklık*: Orman Cuggulu, Ulu, Çayır Cuggulu, Ulu, Orman Cuggulu, Yaşlı | Orman Cuggulu, Ulu + Çayır Cuggulu, Ulu | 1. savaş: Çadırları yak ⚠ |
| 13–16 | Kâbus | **Zehir Mührü** / Seal of Poison | Mühür ruhları | 1. *Ork Kampı*: 3 Sporlet, 2 Mothcoon<br>2. *Oduncu Kampı*: Mothcoon, 4 Drider, Spirit Naga<br>3. *Patika*: Mothcoon, 2 Drider, 3 Spirit Naga<br>4. *Mielikki Gölü*: 2 Mothcoon, 3 Wyvern, Spirit Naga<br>5. *Kemik Açıklığı*: 3 Mothcoon, Drider, Spirit Naga<br>6. *Kadim Açıklık*: Sporoth, Spore Moth, Sporlet | Sporoth, Spore Moth (öneri) | 5. savaş: Ölüler kalkarken dayan |
| 17–20 | Kolay | **Kadim Yeşil** / Ancient Green | Ejderha ve soyu | 1. *Ork Kampı*: 2 Wyvern, Young Gold Dragon<br>2. *Oduncu Kampı*: 3 Wyvern, Young Gold Dragon<br>3. *Patika*: 4 Wyvern, Young Gold Dragon<br>4. *Mielikki Gölü*: 2 Wyvern, 2 Young Gold Dragon<br>5. *Kemik Açıklığı*: Adult Green Dragon, Young Gold Dragon<br>6. *Kadim Açıklık*: Ancient Green Dragon | Ancient Green Dragon | 5. savaş: Ölüler kalkarken dayan |
| 17–20 | Normal | **Akarsu Meleği** / Angel of Stream | Melekler | 1. *Ork Kampı*: 3 Couatl, 2 Guardian Naga<br>2. *Oduncu Kampı*: 3 Guardian Naga, 2 Pegasus<br>3. *Patika*: 2 Couatl, 3 Pegasus, Sphinx of Valor<br>4. *Mielikki Gölü*: Couatl, 4 Guardian Naga<br>5. *Kemik Açıklığı*: 2 Guardian Naga, Planetar, 3 Pegasus<br>6. *Kadim Açıklık*: Armağan, Unicorn, Deva, Sphinx of Lore | Armağan (öneri) | 4. savaş: Mielikki’nin muskası |
| 17–20 | Zor | **Haset İblisi** / Demon of Envy | İblisler | 1. *Ork Kampı*: Glabrezu, 4 Succubus, Rakshasa<br>2. *Oduncu Kampı*: Nalfeshnee, Incubus, 3 Hezrou<br>3. *Patika*: Marilith, 3 Hezrou<br>4. *Mielikki Gölü*: 4 Glabrezu, Rakshasa<br>5. *Kemik Açıklığı*: 3 Nalfeshnee, Hezrou<br>6. *Kadim Açıklık*: Hasid, Spirit Naga, Rakshasa, Balor, Swarm of Venomous Snakes | Hasid (öneri) | 1. savaş: Çadırları yak ⚠<br>5. savaş: Kemik yığınlarını dağıt ⚠ |
| 17–20 | Kâbus | **Delta Hattı** / Delta Line | Taş ejderhası hattı | 1. *Ork Kampı*: 2 Deltatiny, Deltanair<br>2. *Oduncu Kampı*: 3 Deltatiny, Deltanair<br>3. *Patika*: 2 Deltatiny, Deltanite<br>4. *Mielikki Gölü*: Deltanair, Deltanite<br>5. *Kemik Açıklığı*: 4 Deltatiny, Deltanite<br>6. *Kadim Açıklık*: Deltazar | Deltazar ☠ | 3. savaş: Haberciyi geçir |

Görevler (Orman):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Çalınan ganimet / The stolen loot | Ork Kampı | eşyayı al | haritada hazır | oynar | 3 |
| Çadırları yak / Burn the tents | Ork Kampı | yok et | yeni | ⚠ emin değilim | 3 |
| Karşıya geç / Get across | Oduncu Kampı | bir yere ulaş | haritada hazır | oynar | 3 |
| Oduncu kampını 6 tur tut / Hold the lumber camp for 6 rounds | Oduncu Kampı | dayan | yeni | oynar | 2 |
| Haberciyi geçir / Get the messenger through | Patika | bir yere ulaş | haritada hazır | oynar | 3 |
| Mielikki’nin muskası / Mielikki’s amulet | Mielikki Gölü | eşyayı al | haritada hazır | oynar | 3 |
| Ölüler kalkarken dayan / Hold as the dead rise | Kemik Açıklığı | dayan | haritada hazır | oynar | 3 |
| Kemik yığınlarını dağıt / Scatter the bone piles | Kemik Açıklığı | yok et | yeni | ⚠ emin değilim | 2 |

## Buzul

Savaş sırası: Karlı Kamp → Açık Buzul → Buzul Kayalıkları → Buz Tapınağı (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Kış Kurtları** / Winter Wolves | Kurtlar | 1. *Karlı Kamp*: Wolf, 3 Jackal, Dire Wolf<br>2. *Açık Buzul*: 3 Wolf, 2 Jackal, Dire Wolf, Mastiff<br>3. *Buzul Kayalıkları*: 3 Jackal, 2 Dire Wolf, 3 Mastiff<br>4. *Buz Tapınağı*: Winter Wolf | Winter Wolf | 1. savaş: Kampın erzakı |
| 1–4 | Normal | **Yeti İzleri** / Yeti Tracks | Yaban canavarları | 1. *Karlı Kamp*: 4 Goat, Polar Bear, Giant Weasel<br>2. *Açık Buzul*: 3 Goat, 2 Giant Goat, Polar Bear, Axe Beak<br>3. *Buzul Kayalıkları*: 4 Giant Goat, Polar Bear, Axe Beak, 2 Giant Weasel<br>4. *Buz Tapınağı*: Yeti, 4 Giant Goat | Yeti | 1. savaş: Kampı 6 tur tut |
| 1–4 | Zor | **Kuzey Akıncıları** / Northern Raiders | Haydutlar | 1. *Karlı Kamp*: 2 Warrior Infantry, Scout, 2 Tough, Berserker<br>2. *Açık Buzul*: 3 Warrior Infantry, Scout, 2 Berserker<br>3. *Buzul Kayalıkları*: 4 Scout, Tough, 2 Berserker<br>4. *Buz Tapınağı*: 2 Warrior Veteran, Berserker | 2 Warrior Veteran | 1. savaş: Kampın erzakı |
| 1–4 | Kâbus | **Buz Altı** / Under the Ice | Pusucular | 1. *Karlı Kamp*: 3 Ice Mephit, 2 Polar Bear, Giant Elk<br>2. *Açık Buzul*: 3 Polar Bear, 2 Giant Elk<br>3. *Buzul Kayalıkları*: 2 Ice Mephit, 3 Polar Bear, 3 Giant Elk<br>4. *Buz Tapınağı*: Buz Altı Kapanı, 4 Polar Bear, 3 Ice Mephit | Buz Altı Kapanı | 3. savaş: Buz mührünü kır ⚠ |
| 5–8 | Kolay | **Kar Hayvanları** / Snow Beasts | Füzyon hayvanları | 1. *Karlı Kamp*: 3 Ayı Köpek, İnek Balina<br>2. *Açık Buzul*: 2 Mors Yak, 2 İnek Balina, 2 Koyun Kurt<br>3. *Buzul Kayalıkları*: Ayı Köpek, 3 Boynuzlu Kılıçdiş, 2 İnek Balina<br>4. *Buz Tapınağı*: Mamut Ayı, 4 Ayı Köpek | Mamut Ayı | 1. savaş: Kampı 6 tur tut |
| 5–8 | Normal | **Beyaz Ejder Yuvası** / White Dragon Nest | Ejderha ve soyu | 1. *Karlı Kamp*: White Dragon Wyrmling, 4 Kobold Warrior, Half-Dragon<br>2. *Açık Buzul*: White Dragon Wyrmling, 2 Half-Dragon<br>3. *Buzul Kayalıkları*: 3 White Dragon Wyrmling, 2 Half-Dragon<br>4. *Buz Tapınağı*: 2 Young White Dragon, 3 White Dragon Wyrmling | 2 Young White Dragon | 3. savaş: Kayalığı aş |
| 5–8 | Zor | **Buz Devi Kampı** / Frost Giant Camp | Devler | 1. *Karlı Kamp*: 4 Ogre, Winter Wolf, Ettin<br>2. *Açık Buzul*: 2 Ogre, 2 Ettin, Troll<br>3. *Buzul Kayalıkları*: 4 Ettin, Troll<br>4. *Buz Tapınağı*: Frost Giant, 5 Winter Wolf | Frost Giant | 1. savaş: Kampın erzakı |
| 5–8 | Kâbus | **Buz Çağı** / Ice Age | Hayvanlar | 1. *Karlı Kamp*: 3 Rhinoceros, 3 Elephant<br>2. *Açık Buzul*: Saber-Toothed Tiger, Mammoth, 3 Elephant<br>3. *Buzul Kayalıkları*: Saber-Toothed Tiger, 3 Mammoth<br>4. *Buz Tapınağı*: 3 Mammoth, 3 Rhinoceros | 3 Mammoth | 2. savaş: Yarıkları aş |
| 9–12 | Kolay | **Buzul Avcısı** / Glacier Hunter | Solucanlar | 1. *Karlı Kamp*: Ankheg, 3 Owlbear, Manticore<br>2. *Açık Buzul*: Bulette, 3 Owlbear, Manticore<br>3. *Buzul Kayalıkları*: 2 Ankheg, 2 Bulette, 2 Manticore<br>4. *Buz Tapınağı*: Remorhaz, 2 Ankheg | Remorhaz | 2. savaş: Yarıkları aş |
| 9–12 | Normal | **Efsunlu Buzul** / Enchanted Glacier | Cadılar | 1. *Karlı Kamp*: 2 Mage, 3 Giant Toad, Green Hag<br>2. *Açık Buzul*: 3 Night Hag, Mage, 2 Giant Toad<br>3. *Buzul Kayalıkları*: Night Hag, 2 Mage, Spirit Naga<br>4. *Buz Tapınağı*: Efsunbağa | Efsunbağa | 3. savaş: Buz mührünü kır ⚠ |
| 9–12 | Zor | **Kar Fırtınası** / Blizzard | Elementaller | 1. *Karlı Kamp*: 3 Invisible Stalker, 3 Ice Mephit<br>2. *Açık Buzul*: Air Elemental, 2 Water Elemental, 2 Invisible Stalker<br>3. *Buzul Kayalıkları*: 2 Water Elemental, 4 Invisible Stalker<br>4. *Buz Tapınağı*: 2 Djinni | 2 Djinni | 2. savaş: Fırtına dinene dek dayan |
| 9–12 | Kâbus | **Buz Cuggulları** / Ice Cugguls | Cuggullar | 1. *Karlı Kamp*: 3 Buz Cuggulu, Filiz, Buz Cuggulu, Yetişkin, 2 Buz Cuggulu, Yaşlı<br>2. *Açık Buzul*: 2 Buz Cuggulu, Yetişkin, 3 Buz Cuggulu, Yaşlı<br>3. *Buzul Kayalıkları*: Buz Cuggulu, Yetişkin, 4 Buz Cuggulu, Yaşlı<br>4. *Buz Tapınağı*: Buz Cuggulu, Ulu, 2 Buz Cuggulu, Yaşlı | Buz Cuggulu, Ulu | 3. savaş: Kayalığı aş |
| 13–16 | Kolay | **Bulut ve Fırtına Devleri** / Cloud and Storm Giants | Devler | 1. *Karlı Kamp*: 2 Stone Giant, Hill Giant<br>2. *Açık Buzul*: Stone Giant, 4 Hill Giant<br>3. *Buzul Kayalıkları*: Stone Giant, 2 Cloud Giant<br>4. *Buz Tapınağı*: Storm Giant, Cloud Giant | Storm Giant | 2. savaş: Yarıkları aş |
| 13–16 | Normal | **Tapınak Golemleri** / Temple Golems | Golemler | 1. *Karlı Kamp*: 2 Shield Guardian, Clay Golem<br>2. *Açık Buzul*: Shield Guardian, Clay Golem, 4 Flesh Golem<br>3. *Buzul Kayalıkları*: Flesh Golem, 3 Stone Golem<br>4. *Buz Tapınağı*: 3 Stone Golem, 2 Shield Guardian | 3 Stone Golem | 3. savaş: Buzdaki sandığı al |
| 13–16 | Zor | **Kış Gecesi** / Winter Night | Vampirler | 1. *Karlı Kamp*: Vampire Spawn, Vampire, 3 Vampire Familiar<br>2. *Açık Buzul*: 3 Vampire Spawn, 2 Wraith, Vampire<br>3. *Buzul Kayalıkları*: Wraith, 2 Vampire, 3 Vampire Familiar<br>4. *Buz Tapınağı*: 2 Vampire, 4 Vampire Spawn | 2 Vampire | 1. savaş: Kampı 6 tur tut |
| 13–16 | Kâbus | **Soğuk Mührü** / Seal of Cold | Mühür ruhları | 1. *Karlı Kamp*: 2 Winter Wolf, Ice Devil, Remorhaz<br>2. *Açık Buzul*: 3 Doggie, Ice Devil, 2 Remorhaz<br>3. *Buzul Kayalıkları*: Wolfie, Ice Devil, 2 Remorhaz<br>4. *Buz Tapınağı*: Frossgarm, Blizzard Wolf, Doggie | Frossgarm, Blizzard Wolf (öneri) | 2. savaş: Fırtına dinene dek dayan |
| 17–20 | Kolay | **Kadim Beyaz** / Ancient White | Ejderha ve soyu | 1. *Karlı Kamp*: Remorhaz, Young Silver Dragon<br>2. *Buzul Kayalıkları*: Frost Giant, Remorhaz, Young Silver Dragon<br>3. *Buz Tapınağı*: Adult White Dragon, Frost Giant, Remorhaz<br>4. *Açık Buzul*: Ancient White Dragon | Ancient White Dragon | 3. savaş: Tapınağın dört mangalını devir ⚠ |
| 17–20 | Normal | **Kar Meleği** / Angel of Snow | Melekler | 1. *Karlı Kamp*: 3 Pegasus, Couatl, 2 Sphinx of Lore<br>2. *Açık Buzul*: Deva, Sphinx of Valor<br>3. *Buzul Kayalıkları*: Sphinx of Lore, 4 Deva<br>4. *Buz Tapınağı*: Duru, Unicorn, Guardian Naga, Planetar | Duru (öneri) | 2. savaş: Fırtına dinene dek dayan |
| 17–20 | Zor | **Tembellik İblisi** / Demon of Sloth | İblisler | 1. *Karlı Kamp*: 2 Bone Devil, Ice Devil<br>2. *Açık Buzul*: Ice Devil, Erinyes, Nalfeshnee<br>3. *Buzul Kayalıkları*: Bone Devil, Marilith, 2 Erinyes<br>4. *Buz Tapınağı*: Atalet, Oni, Ice Devil, Balor, Werebear | Atalet (öneri) | 3. savaş: Buzdaki sandığı al |
| 17–20 | Kâbus | **Kozmik Anka** / Cosmic Phoenix | Anka ve ateş | 1. *Karlı Kamp*: Fire Elemental, Planetar, 2 Djinni<br>2. *Açık Buzul*: Efreeti, 3 Salamander, 2 Planetar<br>3. *Buzul Kayalıkları*: Efreeti, 3 Planetar<br>4. *Buz Tapınağı*: Kozmik Anka | Kozmik Anka (öneri) ☠ | 3. savaş: Kayalığı aş |

Görevler (Buzul):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Kampın erzakı / The camp’s supplies | Karlı Kamp | eşyayı al | haritada hazır | oynar | 3 |
| Kampı 6 tur tut / Hold the camp for 6 rounds | Karlı Kamp | dayan | yeni | oynar | 3 |
| Yarıkları aş / Past the crevasses | Açık Buzul | bir yere ulaş | haritada hazır | oynar | 3 |
| Fırtına dinene dek dayan / Hold until the storm dies down | Açık Buzul | dayan | yeni | oynar | 3 |
| Buz mührünü kır / Break the ice seal | Buzul Kayalıkları | yok et | haritada hazır | ⚠ emin değilim | 2 |
| Kayalığı aş / Cross the crags | Buzul Kayalıkları | bir yere ulaş | yeni | oynar | 3 |
| Buzdaki sandığı al / Take the chest from the ice | Buzul Kayalıkları | eşyayı al | yeni | oynar | 2 |
| Tapınağın dört mangalını devir / Topple the temple’s four braziers | Buz Tapınağı | yok et | haritada hazır | ⚠ emin değilim | 1 |

## Dağ

Savaş sırası: Uçurum Köprüsü → Yüksek Kayalıklar → Sessiz Nöbetçi → Dağ Etekleri Arenası → Geçit Karakolu (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Kobold İni** / Kobold Den | Ejderha ve soyu | 1. *Uçurum Köprüsü*: Pseudodragon, Copper Dragon Wyrmling, 2 Lizard<br>2. *Yüksek Kayalıklar*: 2 Pseudodragon, Copper Dragon Wyrmling, 4 Lizard<br>3. *Sessiz Nöbetçi*: Kobold Warrior, 3 Pseudodragon, Copper Dragon Wyrmling, 3 Lizard<br>4. *Dağ Etekleri Arenası*: 2 Kobold Warrior, 2 Copper Dragon Wyrmling, 3 Lizard<br>5. *Geçit Karakolu*: Copper Dragon Wyrmling, Gold Dragon Wyrmling | Copper Dragon Wyrmling + Gold Dragon Wyrmling | 1. savaş: Köprübaşını 6 tur tut |
| 1–4 | Normal | **Geçit Haydutları** / Pass Bandits | Haydutlar | 1. *Uçurum Köprüsü*: 4 Bandit, 2 Scout, 2 Tough<br>2. *Yüksek Kayalıklar*: Bandit, 2 Scout, 4 Tough<br>3. *Sessiz Nöbetçi*: 4 Bandit, 2 Scout, Bandit Captain<br>4. *Dağ Etekleri Arenası*: 2 Bandit, Scout, 3 Tough, Bandit Captain<br>5. *Geçit Karakolu*: Tough Boss | Tough Boss | 1. savaş: Köprüyü geç ya da yık<br>2. savaş: Devrilen arabanın yükü |
| 1–4 | Zor | **Dağ Kedileri** / Mountain Cats | Hayvanlar | 1. *Uçurum Köprüsü*: 4 Cat, Panther, Tiger, Saber-Toothed Tiger<br>2. *Yüksek Kayalıklar*: 4 Cat, Panther, 2 Tiger, Saber-Toothed Tiger<br>3. *Sessiz Nöbetçi*: Panther, Lion, 2 Tiger, Saber-Toothed Tiger<br>4. *Dağ Etekleri Arenası*: 4 Panther, Lion, 2 Saber-Toothed Tiger<br>5. *Geçit Karakolu*: Dikenli Kaplan, Saber-Toothed Tiger | Dikenli Kaplan (öneri) | 2. savaş: Kayalık geçidini aş |
| 1–4 | Kâbus | **Canlı Kayalar** / Living Rock | Elementaller | 1. *Uçurum Köprüsü*: 3 Gargoyle, Dust Mephit, Rust Monster<br>2. *Yüksek Kayalıklar*: Rust Monster, Xorn<br>3. *Sessiz Nöbetçi*: Dust Mephit, 4 Rust Monster, Xorn<br>4. *Dağ Etekleri Arenası*: 2 Gargoyle, Xorn<br>5. *Geçit Karakolu*: Earth Elemental, Xorn, Gargoyle | Earth Elemental + Xorn | 3. savaş: Heykelin dibinde 6 tur dayan |
| 5–8 | Kolay | **Dağ Kanatları** / Mountain Wings | Kanatlılar | 1. *Uçurum Köprüsü*: Hippogriff, 2 Pegasus, 3 Giant Vulture<br>2. *Yüksek Kayalıklar*: Eagle, 4 Griffon, Blood Hawk<br>3. *Sessiz Nöbetçi*: Giant Eagle, 4 Griffon, Harpy<br>4. *Dağ Etekleri Arenası*: 4 Griffon, 2 Pegasus<br>5. *Geçit Karakolu*: Wyvern, 4 Griffon | Wyvern | 4. savaş: Arenada ayakta kal |
| 5–8 | Normal | **Yayla Hayvanları** / Highland Beasts | Füzyon hayvanları | 1. *Uçurum Köprüsü*: 2 Mamut Ayı, 4 Kanatlı Geyik<br>2. *Yüksek Kayalıklar*: Boynuzlu Kılıçdiş, Mamut Ayı, Gergedan Maymun<br>3. *Sessiz Nöbetçi*: Kartal At, Kanguru Şempanze, 3 Mamut Ayı<br>4. *Dağ Etekleri Arenası*: Flamingo Zürafa, 2 Boynuzlu Kılıçdiş, 2 Gergedan Maymun<br>5. *Geçit Karakolu*: Boynuzlu Tiran, Gergedan Maymun | Boynuzlu Tiran | 2. savaş: Devrilen arabanın yükü |
| 5–8 | Zor | **Taşa Çevirenler** / Petrifiers | Taşa çevirenler | 1. *Uçurum Köprüsü*: 2 Cockatrice, 2 Basilisk, Gorgon<br>2. *Yüksek Kayalıklar*: 2 Cockatrice, 2 Gorgon, Gargoyle<br>3. *Sessiz Nöbetçi*: 4 Basilisk, Gorgon, Gargoyle<br>4. *Dağ Etekleri Arenası*: 2 Basilisk, 2 Gorgon, 2 Gargoyle<br>5. *Geçit Karakolu*: 2 Medusa, 2 Gorgon | 2 Medusa | 3. savaş: Nöbetçinin bakışından geç |
| 5–8 | Kâbus | **Arena** / The Arena | Lanetliler | 1. *Uçurum Köprüsü*: 2 Warrior Veteran, 2 Lion, 2 Gladiator<br>2. *Yüksek Kayalıklar*: 3 Gladiator, Minotaur of Baphomet, Owlbear<br>3. *Sessiz Nöbetçi*: 2 Berserker, 4 Gladiator<br>4. *Dağ Etekleri Arenası*: Berserker, 5 Gladiator<br>5. *Geçit Karakolu*: Lanetli Gladyatör, 3 Gladiator | Lanetli Gladyatör | 3. savaş: Heykelin gizli sandığını al ⚠<br>4. savaş: Arenada ayakta kal |
| 9–12 | Kolay | **Karakol Muhafızları** / Outpost Guardians | Golemler | 1. *Uçurum Köprüsü*: Flesh Golem, 3 Gargoyle<br>2. *Yüksek Kayalıklar*: Animated Armor, Shield Guardian, 2 Gargoyle<br>3. *Sessiz Nöbetçi*: Animated Armor, 2 Flesh Golem, 2 Gargoyle<br>4. *Dağ Etekleri Arenası*: Flesh Golem, Shield Guardian, 2 Gargoyle<br>5. *Geçit Karakolu*: Clay Golem, Shield Guardian | Clay Golem | 3. savaş: Nöbetçinin bakışından geç |
| 9–12 | Normal | **Roc Yuvası** / Roc Nest | Kanatlılar | 1. *Uçurum Köprüsü*: 2 Vrock, 4 Giant Owl<br>2. *Yüksek Kayalıklar*: 4 Manticore, 2 Chimera<br>3. *Sessiz Nöbetçi*: 3 Manticore, 3 Vrock<br>4. *Dağ Etekleri Arenası*: 2 Manticore, 2 Chimera, 2 Vrock<br>5. *Geçit Karakolu*: Roc, 2 Chimera | Roc | 2. savaş: Kayalık geçidini aş |
| 9–12 | Zor | **Dağ Devleri** / Mountain Giants | Devler | 1. *Uçurum Köprüsü*: Hill Giant, Stone Giant, 2 Ettin<br>2. *Yüksek Kayalıklar*: 3 Hill Giant, 3 Ettin<br>3. *Sessiz Nöbetçi*: 3 Hill Giant, Cloud Giant<br>4. *Dağ Etekleri Arenası*: 3 Stone Giant, 3 Ettin<br>5. *Geçit Karakolu*: Storm Giant, 2 Stone Giant | Storm Giant | 1. savaş: Köprüyü geç ya da yık |
| 9–12 | Kâbus | **Cehennem Geçidi** / Infernal Pass | İblisler | 1. *Uçurum Köprüsü*: Glabrezu, 4 Barbed Devil<br>2. *Yüksek Kayalıklar*: Vrock, Glabrezu, 2 Hezrou<br>3. *Sessiz Nöbetçi*: Vrock, 2 Hezrou, 2 Chain Devil<br>4. *Dağ Etekleri Arenası*: 3 Vrock, 2 Glabrezu, Chain Devil<br>5. *Geçit Karakolu*: Marilith, 2 Glabrezu | Marilith | 1. savaş: Köprüyü geç ya da yık |
| 13–16 | Kolay | **Sfenksin Sınavı** / The Sphinx's Trial | Sfenksler | 1. *Uçurum Köprüsü*: Couatl, Guardian Naga<br>2. *Yüksek Kayalıklar*: Couatl, Guardian Naga, Unicorn<br>3. *Sessiz Nöbetçi*: Couatl, Guardian Naga, 2 Unicorn<br>4. *Dağ Etekleri Arenası*: Sphinx of Lore, 3 Unicorn<br>5. *Geçit Karakolu*: Sphinx of Valor | Sphinx of Valor | 3. savaş: Nöbetçinin bakışından geç |
| 13–16 | Normal | **Kaya Cuggulları** / Rock Cugguls | Cuggullar | 1. *Uçurum Köprüsü*: 3 Kaya Cuggulu, Filiz, 2 Kaya Cuggulu, Yaşlı<br>2. *Yüksek Kayalıklar*: 3 Kaya Cuggulu, Yetişkin, 2 Kaya Cuggulu, Yaşlı<br>3. *Sessiz Nöbetçi*: Kaya Cuggulu, Yetişkin, 3 Kaya Cuggulu, Yaşlı<br>4. *Dağ Etekleri Arenası*: 3 Kaya Cuggulu, Yetişkin, 3 Kaya Cuggulu, Yaşlı<br>5. *Geçit Karakolu*: Kaya Cuggulu, Ulu, 2 Kaya Cuggulu, Yaşlı | Kaya Cuggulu, Ulu | 2. savaş: Devrilen arabanın yükü |
| 13–16 | Zor | **Demir Muhafızlar** / Iron Guardians | Golemler | 1. *Uçurum Köprüsü*: 2 Stone Golem<br>2. *Yüksek Kayalıklar*: 3 Stone Golem<br>3. *Sessiz Nöbetçi*: Stone Golem, Iron Golem<br>4. *Dağ Etekleri Arenası*: 4 Stone Golem<br>5. *Geçit Karakolu*: 2 Iron Golem, Stone Golem | 2 Iron Golem + Stone Golem | 3. savaş: Heykelin dibinde 6 tur dayan |
| 13–16 | Kâbus | **Yıldırım Mührü** / Seal of Lightning | Mühür ruhları | 1. *Uçurum Köprüsü*: Thunderse, Behir, 2 Air Elemental<br>2. *Yüksek Kayalıklar*: 3 Sparkle, Thunderse, 2 Behir<br>3. *Sessiz Nöbetçi*: Thunderse, 2 Behir, 3 Air Elemental<br>4. *Dağ Etekleri Arenası*: 2 Thunderse, 2 Behir, Air Elemental<br>5. *Geçit Karakolu*: Voltallion, Thunder Stallion, Sparkle | Voltallion, Thunder Stallion (öneri) | 1. savaş: Köprübaşını 6 tur tut |
| 17–20 | Kolay | **Kadim Bakır** / Ancient Copper | Ejderha ve soyu | 1. *Uçurum Köprüsü*: 2 Young Copper Dragon, Young Gold Dragon<br>2. *Yüksek Kayalıklar*: Young Copper Dragon, Adult Copper Dragon<br>3. *Sessiz Nöbetçi*: 2 Young Copper Dragon, Adult Copper Dragon<br>4. *Dağ Etekleri Arenası*: Young Copper Dragon, Adult Gold Dragon<br>5. *Geçit Karakolu*: Ancient Copper Dragon | Ancient Copper Dragon | 2. savaş: Kayalık geçidini aş |
| 17–20 | Normal | **Dağezen Tarvok** / Dağezen Tarvok | Barbarlar ve devler | 1. *Uçurum Köprüsü*: 3 Fire Giant, 3 Berserker<br>2. *Yüksek Kayalıklar*: 3 Fire Giant, Frost Giant, Gladiator<br>3. *Sessiz Nöbetçi*: 3 Fire Giant, 2 Frost Giant, Mammoth<br>4. *Dağ Etekleri Arenası*: 4 Fire Giant, 2 Frost Giant<br>5. *Geçit Karakolu*: Dağezen Tarvok, Berserker | Dağezen Tarvok | 4. savaş: Arenada ayakta kal |
| 17–20 | Zor | **Savaş Meleği** / Angel of War | Melekler | 1. *Uçurum Köprüsü*: Planetar, Guardian Naga<br>2. *Yüksek Kayalıklar*: Deva, Planetar, Guardian Naga<br>3. *Sessiz Nöbetçi*: 2 Planetar, 3 Pegasus<br>4. *Dağ Etekleri Arenası*: 3 Deva, 3 Guardian Naga<br>5. *Geçit Karakolu*: Yavuz, Couatl, Sphinx of Lore, Sphinx of Valor | Yavuz (öneri) ☠ | 1. savaş: Köprübaşını 6 tur tut |
| 17–20 | Kâbus | **Gamma Hattı** / Gamma Line | Taş ejderhası hattı | 1. *Uçurum Köprüsü*: Gammatiny, Gammanite<br>2. *Yüksek Kayalıklar*: 2 Gammatiny, Gammanair<br>3. *Sessiz Nöbetçi*: 3 Gammatiny, Gammanair<br>4. *Dağ Etekleri Arenası*: Gammatiny, 2 Gammanair<br>5. *Geçit Karakolu*: Gammazar | Gammazar (öneri) ☠ | 3. savaş: Heykelin gizli sandığını al ⚠ |

Görevler (Dağ):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Köprüyü geç ya da yık / Cross the bridge or bring it down | Uçurum Köprüsü | ikisinden biri | haritada hazır | oynar | 3 |
| Köprübaşını 6 tur tut / Hold the bridgehead for 6 rounds | Uçurum Köprüsü | dayan | yeni | oynar | 3 |
| Devrilen arabanın yükü / Cargo of the overturned cart | Yüksek Kayalıklar | eşyayı al | haritada hazır | oynar | 3 |
| Kayalık geçidini aş / Get through the rocky pass | Yüksek Kayalıklar | bir yere ulaş | yeni | oynar | 3 |
| Nöbetçinin bakışından geç / Past the Sentinel’s gaze | Sessiz Nöbetçi | bir yere ulaş | haritada hazır | oynar | 3 |
| Heykelin dibinde 6 tur dayan / Hold at the statue for 6 rounds | Sessiz Nöbetçi | dayan | yeni | oynar | 2 |
| Arenada ayakta kal / Last standing in the arena | Dağ Etekleri Arenası | dayan | haritada hazır | oynar | 3 |
| Heykelin gizli sandığını al / Take the statue's hidden chest | Sessiz Nöbetçi | eşyayı al | yeni | ⚠ emin değilim | 2 |

## Bataklık

Savaş sırası: Cadının Kampı → Kütük Adaları → Batık Çukur → Batık Kale (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Bataklık Sürüngenleri** / Swamp Reptiles | Sürüngenler | 1. *Cadının Kampı*: 4 Frog, 2 Lizard, Venomous Snake, Giant Toad<br>2. *Kütük Adaları*: 2 Lizard, 3 Giant Lizard, Venomous Snake, Giant Toad<br>3. *Batık Çukur*: 4 Giant Frog, Constrictor Snake, 2 Crocodile, Giant Venomous Snake<br>4. *Batık Kale*: Giant Constrictor Snake, 5 Constrictor Snake | Giant Constrictor Snake | 1. savaş: Gün doğana dek dayan (6 tur) |
| 1–4 | Normal | **Canlı Çamur** / Living Slime | Çamurlar | 1. *Cadının Kampı*: Gray Ooze, Gelatinous Cube<br>2. *Kütük Adaları*: 3 Gray Ooze, Ochre Jelly<br>3. *Batık Çukur*: Ochre Jelly, Gelatinous Cube<br>4. *Batık Kale*: Black Pudding | Black Pudding | 3. savaş: Kayıp kâşifin kitabı |
| 1–4 | Zor | **Cadının Kampı** / The Witch's Camp | Cadılar | 1. *Cadının Kampı*: Swarm of Insects, Green Hag<br>2. *Kütük Adaları*: 2 Korkuluk, 2 Swarm of Insects, Ettercap<br>3. *Batık Çukur*: Will-o’-Wisp, 2 Ettercap<br>4. *Batık Kale*: 2 Green Hag, Will-o’-Wisp | 2 Green Hag | 1. savaş: Cadının kazanını devir ⚠ |
| 1–4 | Kâbus | **Boğan Sarmaşıklar** / Choking Vines | Bitkiler | 1. *Cadının Kampı*: 4 Violet Fungus, 3 Awakened Tree<br>2. *Kütük Adaları*: 5 Violet Fungus, 3 Awakened Tree<br>3. *Batık Çukur*: Shrieker Fungus, Awakened Shrub, 6 Awakened Tree<br>4. *Batık Kale*: Shambling Mound, 5 Awakened Tree | Shambling Mound | 3. savaş: Çukuru aş |
| 5–8 | Kolay | **Batak Hayvanları** / Mire Beasts | Füzyon hayvanları | 1. *Cadının Kampı*: 3 Komodo Semender, 2 Batak Ağzı, Dev Sivrisinek<br>2. *Kütük Adaları*: 2 Zırhlı Ornitorenk, Yüzgeçli Timsah, 3 Dev Sivrisinek<br>3. *Batık Çukur*: Olm Müren, 4 Dev Sivrisinek, Kapibara Kaplumbağa<br>4. *Batık Kale*: Kapan Çene, 3 Batak Ağzı | Kapan Çene | 2. savaş: Karşı kıyıya geç |
| 5–8 | Normal | **Kara Ejder Yuvası** / Black Dragon Nest | Ejderha ve soyu | 1. *Cadının Kampı*: Black Dragon Wyrmling, 4 Kobold Warrior, Half-Dragon<br>2. *Kütük Adaları*: 4 Black Dragon Wyrmling, Half-Dragon<br>3. *Batık Çukur*: 2 Black Dragon Wyrmling, 2 Half-Dragon<br>4. *Batık Kale*: Young Black Dragon, 5 Black Dragon Wyrmling | Young Black Dragon | 2. savaş: Adadaki sandığı al |
| 5–8 | Zor | **Yosun Devleri** / Moss Giants | Devler | 1. *Cadının Kampı*: 3 Ogre, Troll<br>2. *Kütük Adaları*: Ogre, 2 Troll Limb, 2 Troll<br>3. *Batık Çukur*: 3 Ogre, Troll, Hill Giant<br>4. *Batık Kale*: Yosun Devi, Troll | Yosun Devi (öneri) | 3. savaş: Çukuru aş |
| 5–8 | Kâbus | **Batak Yayını** / Mire Catfish | Pusucular | 1. *Cadının Kampı*: 3 Crocodile, Hippopotamus, 2 Giant Crocodile<br>2. *Kütük Adaları*: Hippopotamus, 3 Giant Crocodile, 2 Giant Toad<br>3. *Batık Çukur*: 3 Hippopotamus, 2 Giant Crocodile, Kapan Çene<br>4. *Batık Kale*: Batak Yayını, 2 Giant Crocodile | Batak Yayını | 2. savaş: Karşı kıyıya geç |
| 9–12 | Kolay | **Batık Ölüler** / Sunken Dead | Ölüsüzler | 1. *Cadının Kampı*: 3 Zombie, 2 Mummy, Wraith<br>2. *Kütük Adaları*: 3 Ghoul, Ogre Zombie, 2 Wraith<br>3. *Batık Çukur*: 2 Ghast, 2 Wight, 2 Wraith<br>4. *Batık Kale*: 3 Wraith, 3 Wight | 3 Wraith | 1. savaş: Gün doğana dek dayan (6 tur) |
| 9–12 | Normal | **Sülük Anası** / Leech Mother | Asalaklar | 1. *Cadının Kampı*: 2 Dev Sivrisinek, 3 Swarm of Insects, Hydra<br>2. *Kütük Adaları*: 4 Otyugh, Stirge, Swarm of Insects<br>3. *Batık Çukur*: Dev Sivrisinek, Gibbering Mouther, 2 Hydra<br>4. *Batık Kale*: Sülük Anası | Sülük Anası | 3. savaş: Çukuru aş |
| 9–12 | Zor | **Bataklık Cuggulları** / Swamp Cugguls | Cuggullar | 1. *Cadının Kampı*: 2 Bataklık Cuggulu, Filiz, 2 Bataklık Cuggulu, Yetişkin, Bataklık Cuggulu, Yaşlı<br>2. *Kütük Adaları*: 3 Bataklık Cuggulu, Filiz, 2 Bataklık Cuggulu, Yaşlı<br>3. *Batık Çukur*: 2 Bataklık Cuggulu, Yetişkin, 2 Bataklık Cuggulu, Yaşlı<br>4. *Batık Kale*: Bataklık Cuggulu, Ulu, 4 Bataklık Cuggulu, Yetişkin | Bataklık Cuggulu, Ulu | 2. savaş: Adadaki sandığı al |
| 9–12 | Kâbus | **Sisli Gece** / Misty Night | Vampirler | 1. *Cadının Kampı*: Vampire Familiar, 2 Ghost, Vampire<br>2. *Kütük Adaları*: 3 Vampire Spawn, Night Hag, Vampire<br>3. *Batık Çukur*: Night Hag, 2 Vampire<br>4. *Batık Kale*: 2 Vampire, 3 Vampire Spawn, Swarm of Bats | 2 Vampire | 1. savaş: Gün doğana dek dayan (6 tur) |
| 13–16 | Kolay | **Naga Tapınağı** / Naga Temple | Nagalar | 1. *Cadının Kampı*: Guardian Naga, Giant Constrictor Snake, Couatl<br>2. *Kütük Adaları*: 2 Spirit Naga, 3 Swarm of Venomous Snakes, Couatl<br>3. *Batık Çukur*: Spirit Naga, Guardian Naga, 3 Couatl<br>4. *Batık Kale*: 2 Guardian Naga, 2 Spirit Naga | 2 Guardian Naga | 3. savaş: Kayıp kâşifin kitabı |
| 13–16 | Normal | **Bataklık Büyücüleri** / Swamp Mages | Büyücüler | 1. *Cadının Kampı*: 4 Druid, Priest, Archmage<br>2. *Kütük Adaları*: 3 Mage, Archmage<br>3. *Batık Çukur*: 4 Mage, Archmage, Flesh Golem<br>4. *Batık Kale*: 2 Archmage, 3 Mage | 2 Archmage | 1. savaş: Cadının kazanını devir ⚠ |
| 13–16 | Zor | **İblis Bataklığı** / Fiend Mire | İblisler | 1. *Cadının Kampı*: 3 Vrock, Glabrezu, Barbed Devil<br>2. *Kütük Adaları*: Marilith, 3 Dretch, 2 Barbed Devil<br>3. *Batık Çukur*: 3 Vrock, Marilith, Barbed Devil<br>4. *Batık Kale*: 2 Marilith | 2 Marilith | 3. savaş: Kayıp kâşifin kitabı |
| 13–16 | Kâbus | **Asit Mührü** / Seal of Acid | Mühür ruhları | 1. *Cadının Kampı*: 2 Hydrop, 2 Hydras, 2 Black Pudding<br>2. *Kütük Adaları*: 3 Hydras, 2 Black Pudding<br>3. *Batık Çukur*: 3 Hydras, 2 Hydra<br>4. *Batık Kale*: Hydraxe, Sulphur Hydra, Hydrop | Hydraxe, Sulphur Hydra (öneri) | 3. savaş: Çukurun kıyısında 6 tur dayan |
| 17–20 | Kolay | **Kadim Kara** / Ancient Black | Ejderha ve soyu | 1. *Cadının Kampı*: Hydra, 2 Young Green Dragon<br>2. *Kütük Adaları*: 2 Hydra, 2 Wyvern, Young Green Dragon<br>3. *Batık Çukur*: Adult Black Dragon, 4 Wyvern<br>4. *Batık Kale*: Ancient Black Dragon | Ancient Black Dragon | 2. savaş: Adadaki sandığı al |
| 17–20 | Normal | **Gece Meleği** / Angel of Night | Melekler | 1. *Cadının Kampı*: 3 Unicorn, 2 Guardian Naga<br>2. *Kütük Adaları*: Guardian Naga, Sphinx of Valor<br>3. *Batık Çukur*: Sphinx of Lore, 2 Guardian Naga, 2 Deva<br>4. *Batık Kale*: Candan, Couatl, Deva, Planetar | Candan (öneri) | 3. savaş: Çukurun kıyısında 6 tur dayan |
| 17–20 | Zor | **Oburluk İblisi** / Demon of Gluttony | İblisler | 1. *Cadının Kampı*: 2 Hezrou, Bone Devil, Erinyes<br>2. *Kütük Adaları*: Nalfeshnee, 2 Horned Devil, Bone Devil<br>3. *Batık Çukur*: 2 Nalfeshnee, Horned Devil, 2 Bone Devil<br>4. *Batık Kale*: Semiz, Hezrou, Nalfeshnee, Balor, Wereboar | Semiz (öneri) | 1. savaş: Cadının kazanını devir ⚠ |
| 17–20 | Kâbus | **Alfa Hattı** / Alpha Line | Taş ejderhası hattı | 1. *Cadının Kampı*: 3 Alphatiny, 2 Alphanair<br>2. *Kütük Adaları*: 3 Alphatiny, 3 Alphanair<br>3. *Batık Çukur*: 3 Alphatiny, Alphanair, Alphanite<br>4. *Batık Kale*: Alphazar | Alphazar (öneri) ☠ | 2. savaş: Karşı kıyıya geç |

Görevler (Bataklık):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Cadının kazanını devir / Topple the witch’s cauldron | Cadının Kampı | yok et | haritada hazır | ⚠ emin değilim | 3 |
| Gün doğana dek dayan (6 tur) / Hold until dawn (6 rounds) | Cadının Kampı | dayan | yeni | oynar | 3 |
| Karşı kıyıya geç / Cross to the far bank | Kütük Adaları | bir yere ulaş | haritada hazır | oynar | 3 |
| Adadaki sandığı al / Take the chest from the island | Kütük Adaları | eşyayı al | yeni | oynar | 3 |
| Kayıp kâşifin kitabı / The lost explorer’s book | Batık Çukur | eşyayı al | haritada hazır | oynar | 3 |
| Çukuru aş / Cross the pit | Batık Çukur | bir yere ulaş | yeni | oynar | 3 |
| Çukurun kıyısında 6 tur dayan / Hold at the pit's edge for 6 rounds | Batık Çukur | dayan | yeni | oynar | 2 |

## Çöl

Savaş sırası: Vaha → Kanyon Nehri → Gemi Enkazı → Sütun Harabesi → Ejder Mezarı (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Çöl Hayvanları** / Desert Animals | Hayvanlar | 1. *Vaha*: Camel, 2 Vulture, Venomous Snake, 2 Swarm of Insects<br>2. *Kanyon Nehri*: 2 Vulture, 2 Scorpion, 2 Giant Lizard, 2 Swarm of Insects<br>3. *Gemi Enkazı*: 3 Scorpion, Venomous Snake, Giant Lizard, 3 Swarm of Insects<br>4. *Sütun Harabesi*: 3 Scorpion, Giant Lizard, 4 Swarm of Insects<br>5. *Ejder Mezarı*: Giant Scorpion | Giant Scorpion | 1. savaş: Suya ulaş |
| 1–4 | Normal | **Sırtlan Sürüsü** / Hyena Pack | Gnoll sürüsü | 1. *Vaha*: Gnoll Warrior, 2 Death Dog<br>2. *Kanyon Nehri*: 3 Jackal, Giant Hyena, 2 Gnoll Warrior, Death Dog<br>3. *Gemi Enkazı*: 4 Hyena, Gnoll Warrior, 3 Death Dog<br>4. *Sütun Harabesi*: Giant Hyena, 3 Gnoll Warrior, 2 Death Dog<br>5. *Ejder Mezarı*: Lamia | Lamia | 1. savaş: Suyun başını 6 tur tut |
| 1–4 | Zor | **Kum Haydutları** / Sand Raiders | Haydutlar | 1. *Vaha*: 2 Bandit, 3 Spy, Tough<br>2. *Kanyon Nehri*: 3 Bandit, 4 Scout, Bandit Captain<br>3. *Gemi Enkazı*: 2 Tough, 2 Bandit Captain<br>4. *Sütun Harabesi*: 3 Bandit, Scout, Spy, 2 Bandit Captain<br>5. *Ejder Mezarı*: Tough Boss, Bandit Captain | Tough Boss | 3. savaş: Kaptanın sandığı<br>4. savaş: Harabedeki sandığı al |
| 1–4 | Kâbus | **Taklitçiler** / Impostors | Taklitçiler | 1. *Vaha*: Doppelganger, Spy, Swarm of Crawling Claws<br>2. *Kanyon Nehri*: 3 Mimic, 3 Spy<br>3. *Gemi Enkazı*: 2 Mimic, Doppelganger, Swarm of Crawling Claws<br>4. *Sütun Harabesi*: 2 Mimic, 2 Spy, 2 Swarm of Crawling Claws<br>5. *Ejder Mezarı*: Nazire, 2 Doppelganger | Nazire (öneri) | 3. savaş: Kaptanın sandığı |
| 5–8 | Kolay | **Çöl Melezleri** / Desert Hybrids | Füzyon hayvanları | 1. *Vaha*: Leş Yırtıcısı, 3 Hortumlu Penguen, 2 Zırhlı Deve Kuşu<br>2. *Kanyon Nehri*: Kanatlı Çakal, Sıçan Sırtlan, 4 Hortumlu Penguen<br>3. *Gemi Enkazı*: Deve Kuşu, 4 Kor Akrep, Hortumlu Penguen<br>4. *Sütun Harabesi*: Çita Kâtip, 3 Kor Akrep, 2 Hortumlu Penguen<br>5. *Ejder Mezarı*: Gergedan Maymun, 3 Kor Akrep | Gergedan Maymun | 1. savaş: Suyun başını 6 tur tut |
| 5–8 | Normal | **Çöl Ejderleri** / Desert Dragons | Ejderha ve soyu | 1. *Vaha*: Young Brass Dragon, 4 Kobold Warrior<br>2. *Kanyon Nehri*: Brass Dragon Wyrmling, Blue Dragon Wyrmling, Young Brass Dragon<br>3. *Gemi Enkazı*: Brass Dragon Wyrmling, 2 Blue Dragon Wyrmling, Young Brass Dragon<br>4. *Sütun Harabesi*: Brass Dragon Wyrmling, 3 Blue Dragon Wyrmling, Young Brass Dragon<br>5. *Ejder Mezarı*: Young Blue Dragon | Young Blue Dragon | 2. savaş: Kanyondaki sandığı al |
| 5–8 | Zor | **Dev Haşereler** / Giant Vermin | Dev haşereler | 1. *Vaha*: 2 Ankheg, 3 Giant Wasp, Bulette<br>2. *Kanyon Nehri*: 3 Giant Centipede, 2 Bulette<br>3. *Gemi Enkazı*: Ankheg, Giant Spider, 2 Bulette<br>4. *Sütun Harabesi*: Giant Scorpion, 3 Giant Spider, 2 Bulette<br>5. *Ejder Mezarı*: 3 Bulette | 3 Bulette | 2. savaş: Sel gelmeden karşıya |
| 5–8 | Kâbus | **Cin Fırtınası** / Djinni Storm | Elementaller | 1. *Vaha*: 2 Air Elemental, Earth Elemental<br>2. *Kanyon Nehri*: 3 Dust Mephit, Earth Elemental, 2 Invisible Stalker<br>3. *Gemi Enkazı*: Air Elemental, Earth Elemental, 2 Invisible Stalker<br>4. *Sütun Harabesi*: Air Elemental, 3 Earth Elemental, Invisible Stalker<br>5. *Ejder Mezarı*: Djinni, 3 Air Elemental | Djinni | 3. savaş: Enkazın güvertesini 6 tur tut |
| 9–12 | Kolay | **Suikastçılar** / Assassins | Haydutlar | 1. *Vaha*: Gladiator, 2 Doppelganger<br>2. *Kanyon Nehri*: Gladiator, 2 Warrior Veteran, Doppelganger<br>3. *Gemi Enkazı*: Mage, Gladiator, Warrior Veteran<br>4. *Sütun Harabesi*: Gladiator, Assassin<br>5. *Ejder Mezarı*: 2 Assassin | 2 Assassin | 1. savaş: Suyun başını 6 tur tut |
| 9–12 | Normal | **Zincirli Heykel** / Chained Colossus | Golemler | 1. *Vaha*: 3 Animated Armor, Clay Golem<br>2. *Kanyon Nehri*: 4 Animated Armor, Stone Golem<br>3. *Gemi Enkazı*: Clay Golem, 2 Gargoyle, Flesh Golem<br>4. *Sütun Harabesi*: 2 Animated Armor, Clay Golem, 2 Flesh Golem<br>5. *Ejder Mezarı*: Zincirli Heykel | Zincirli Heykel | 4. savaş: Harabeyi tut |
| 9–12 | Zor | **Kum Cuggulları** / Sand Cugguls | Cuggullar | 1. *Vaha*: 4 Kum Cuggulu, Filiz, Kum Cuggulu, Yetişkin, Kum Cuggulu, Yaşlı<br>2. *Kanyon Nehri*: 2 Kum Cuggulu, Filiz, 3 Kum Cuggulu, Yetişkin, Kum Cuggulu, Yaşlı<br>3. *Gemi Enkazı*: 3 Kum Cuggulu, Filiz, 2 Kum Cuggulu, Yaşlı<br>4. *Sütun Harabesi*: 2 Kum Cuggulu, Yetişkin, 2 Kum Cuggulu, Yaşlı<br>5. *Ejder Mezarı*: Kum Cuggulu, Ulu, 3 Kum Cuggulu, Yetişkin | Kum Cuggulu, Ulu | 3. savaş: Enkazın güvertesini 6 tur tut |
| 9–12 | Kâbus | **Lanetli Kral** / The Cursed King | Lanetliler | 1. *Vaha*: 2 Specter, Shadow, 3 Chain Devil<br>2. *Kanyon Nehri*: Ghost, Wraith, 3 Chain Devil<br>3. *Gemi Enkazı*: Ghost, Wight, 4 Chain Devil<br>4. *Sütun Harabesi*: Vampire Spawn, 4 Chain Devil, Kemik Yılanı<br>5. *Ejder Mezarı*: Lanetli Kral, 5 Wraith | Lanetli Kral | 4. savaş: Harabedeki sandığı al |
| 13–16 | Kolay | **İfrit Ateşi** / Efreeti Fire | Elementaller | 1. *Vaha*: Fire Elemental, 3 Salamander<br>2. *Kanyon Nehri*: Fire Elemental, Efreeti<br>3. *Gemi Enkazı*: Salamander, Efreeti, 4 Azer Sentinel<br>4. *Sütun Harabesi*: Fire Elemental, 2 Salamander, Efreeti<br>5. *Ejder Mezarı*: 2 Efreeti | 2 Efreeti | 1. savaş: Suya ulaş<br>4. savaş: Harabedeki sandığı al |
| 13–16 | Normal | **Mumya Mezarı** / Mummy's Tomb | Ölüsüzler | 1. *Vaha*: 2 Mummy, 4 Kemik Yılanı<br>2. *Kanyon Nehri*: Mummy, 5 Kemik Yılanı<br>3. *Gemi Enkazı*: Warhorse Skeleton, Mummy Lord<br>4. *Sütun Harabesi*: Mummy, 3 Minotaur Skeleton, Mummy Lord<br>5. *Ejder Mezarı*: Mummy Lord, 5 Mummy | Mummy Lord | 4. savaş: Harabeyi tut |
| 13–16 | Zor | **Rakshasa Tuzağı** / Rakshasa Trap | İblisler | 1. *Vaha*: 3 Succubus, 2 Oni, Chain Devil<br>2. *Kanyon Nehri*: Oni, Rakshasa, 3 Lamia<br>3. *Gemi Enkazı*: Incubus, Oni, 4 Chain Devil<br>4. *Sütun Harabesi*: Succubus, Rakshasa, 3 Chain Devil<br>5. *Ejder Mezarı*: 3 Rakshasa | 3 Rakshasa | 3. savaş: Kaptanın sandığı |
| 13–16 | Kâbus | **Gürültü Mührü** / Seal of Thunder | Mühür ruhları | 1. *Vaha*: 3 Twinkle, Gongi, Behir<br>2. *Kanyon Nehri*: 3 Twinkle, 3 Behir<br>3. *Gemi Enkazı*: 2 Twinkle, 2 Gongi, Behir<br>4. *Sütun Harabesi*: 3 Gongi, Stone Giant<br>5. *Ejder Mezarı*: Gongar, Bell Shell Brute, Twinkle | Gongar, Bell Shell Brute (öneri) | 2. savaş: Sel gelmeden karşıya |
| 17–20 | Kolay | **Kadim Pirinç** / Ancient Brass | Ejderha ve soyu | 1. *Vaha*: 2 Young Gold Dragon<br>2. *Kanyon Nehri*: Adult Blue Dragon<br>3. *Gemi Enkazı*: Adult Brass Dragon, Young Gold Dragon<br>4. *Sütun Harabesi*: Adult Blue Dragon, Young Gold Dragon<br>5. *Ejder Mezarı*: Ancient Brass Dragon | Ancient Brass Dragon | 2. savaş: Sel gelmeden karşıya |
| 17–20 | Normal | **Güneş Meleği** / Angel of the Sun | Melekler | 1. *Vaha*: 4 Couatl, 2 Deva<br>2. *Kanyon Nehri*: 3 Pegasus, Couatl, Sphinx of Valor<br>3. *Gemi Enkazı*: Couatl, Deva, Sphinx of Valor<br>4. *Sütun Harabesi*: 2 Couatl, 2 Deva, Planetar<br>5. *Ejder Mezarı*: Rafet, Unicorn, Deva, Sphinx of Lore | Rafet (öneri) | 4. savaş: Harabeyi tut |
| 17–20 | Zor | **Korkaklık İblisi** / Demon of Cowardice | İblisler | 1. *Vaha*: Barbed Devil, Horned Devil, Ice Devil<br>2. *Kanyon Nehri*: 3 Barbed Devil, 2 Bone Devil, Nalfeshnee<br>3. *Gemi Enkazı*: 2 Barbed Devil, 2 Erinyes, Nalfeshnee<br>4. *Sütun Harabesi*: Barbed Devil, 4 Erinyes<br>5. *Ejder Mezarı*: Cebin, Barbed Devil, Bone Devil, Balor, Bulette | Cebin (öneri) | 2. savaş: Kanyondaki sandığı al |
| 17–20 | Kâbus | **Gonca-i Bükrek** / Gonca-i Bükrek | Bükrekler ve solucanlar | 1. *Vaha*: Bükrek Yavrusu, 4 Remorhaz<br>2. *Kanyon Nehri*: 5 Remorhaz, Bulette<br>3. *Gemi Enkazı*: 2 Bükrek Yavrusu, 2 Purple Worm, 2 Remorhaz<br>4. *Sütun Harabesi*: 3 Purple Worm, Remorhaz, 2 Bulette<br>5. *Ejder Mezarı*: Gonca-i Bükrek, 2 Bükrek Yavrusu | Gonca-i Bükrek + 2 Bükrek Yavrusu ☠ | 1. savaş: Suya ulaş |

Görevler (Çöl):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Suya ulaş / Reach the water | Vaha | bir yere ulaş | haritada hazır | oynar | 3 |
| Suyun başını 6 tur tut / Hold the waterside for 6 rounds | Vaha | dayan | yeni | oynar | 3 |
| Sel gelmeden karşıya / Across before the flood | Kanyon Nehri | bir yere ulaş | haritada hazır | oynar | 3 |
| Kanyondaki sandığı al / Take the chest from the canyon | Kanyon Nehri | eşyayı al | yeni | oynar | 2 |
| Kaptanın sandığı / The captain’s chest | Gemi Enkazı | eşyayı al | haritada hazır | oynar | 3 |
| Enkazın güvertesini 6 tur tut / Hold the wreck's deck for 6 rounds | Gemi Enkazı | dayan | yeni | oynar | 2 |
| Harabeyi tut / Hold the ruins | Sütun Harabesi | dayan | haritada hazır | oynar | 3 |
| Harabedeki sandığı al / Take the chest from the ruins | Sütun Harabesi | eşyayı al | yeni | oynar | 3 |

## Yeraltı

Savaş sırası: Maden Ocağı → Yeraltı Nehri → Mantar Mağarası → Heykel Mağarası → Lav Salonu → Büyük Mağara (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Mağara Haşereleri** / Cave Vermin | Hayvanlar | 1. *Maden Ocağı*: Bat, 2 Rat, 4 Swarm of Bats, İp Yarasası<br>2. *Yeraltı Nehri*: Giant Rat, 2 Spider, 2 Giant Centipede, 3 Swarm of Bats<br>3. *Mantar Mağarası*: 2 Giant Fire Beetle, 3 Giant Centipede, 3 Swarm of Rats<br>4. *Heykel Mağarası*: Giant Rat, 4 Giant Bat, Giant Centipede, 2 Swarm of Rats<br>5. *Lav Salonu*: 2 Giant Bat, 3 Giant Centipede, Swarm of Rats, 2 Swarm of Bats<br>6. *Büyük Mağara*: Giant Spider, 7 Swarm of Bats | Giant Spider | 2. savaş: Nehrin öbür ucuna ulaş |
| 1–4 | Normal | **Kızıl Yavrular** / Red Hatchlings | Ejderha ve soyu | 1. *Maden Ocağı*: Cultist, Cultist Fanatic<br>2. *Yeraltı Nehri*: Kobold Warrior, Giant Lizard, Pseudodragon, Cultist Fanatic<br>3. *Mantar Mağarası*: 3 Kobold Warrior, Giant Lizard, 2 Pseudodragon, Cultist Fanatic<br>4. *Heykel Mağarası*: 4 Giant Lizard, Pseudodragon, 2 Cultist, Cultist Fanatic<br>5. *Lav Salonu*: 3 Giant Lizard, 4 Pseudodragon, Cultist Fanatic<br>6. *Büyük Mağara*: Red Dragon Wyrmling | Red Dragon Wyrmling | 1. savaş: Merdivene ulaş<br>5. savaş: Batı kapısına ulaş |
| 1–4 | Zor | **Karanlıktakiler** / Things in the Dark | Sapkınlar | 1. *Maden Ocağı*: 3 Grimlock, Darkmantle, Gibbering Mouther<br>2. *Yeraltı Nehri*: 4 Grimlock, 2 Darkmantle, Grick<br>3. *Mantar Mağarası*: 2 Grimlock, 4 Darkmantle, Grick<br>4. *Heykel Mağarası*: 4 Grimlock, 2 Gibbering Mouther<br>5. *Lav Salonu*: 4 Grimlock, Darkmantle, 2 Gibbering Mouther<br>6. *Büyük Mağara*: Roper | Roper | 2. savaş: Kıyıyı 6 tur tut |
| 1–4 | Kâbus | **Eriyen Mağara** / Melting Cave | Çamurlar | 1. *Maden Ocağı*: 4 Gray Ooze, Black Pudding<br>2. *Yeraltı Nehri*: 2 Gray Ooze, Ochre Jelly, Black Pudding<br>3. *Mantar Mağarası*: 2 Gray Ooze, 3 Ochre Jelly, Gelatinous Cube<br>4. *Heykel Mağarası*: 3 Gray Ooze, Ochre Jelly, Gelatinous Cube, Black Pudding<br>5. *Lav Salonu*: 3 Gray Ooze, Ochre Jelly, 4 Gelatinous Cube<br>6. *Büyük Mağara*: 3 Black Pudding | 3 Black Pudding | 3. savaş: Sandığa ulaş |
| 5–8 | Kolay | **Kemik Yılanı** / Bone Serpent | Ölüsüzler | 1. *Maden Ocağı*: 3 Zombie, Warhorse Skeleton, 2 Minotaur Skeleton<br>2. *Yeraltı Nehri*: 3 Skeleton, Minotaur Skeleton, Swarm of Crawling Claws<br>3. *Mantar Mağarası*: 3 Skeleton, 3 Minotaur Skeleton<br>4. *Heykel Mağarası*: 3 Warhorse Skeleton, 3 Minotaur Skeleton<br>5. *Lav Salonu*: Minotaur Skeleton, 2 Swarm of Crawling Claws<br>6. *Büyük Mağara*: Kemik Yılanı, 5 Skeleton | Kemik Yılanı | 4. savaş: Heykelin önünde 6 tur dayan |
| 5–8 | Normal | **Örümcek Ağı** / Spider Web | Örümcekler | 1. *Maden Ocağı*: 2 Giant Wolf Spider, Örümcek Kaplan, 3 Phase Spider<br>2. *Yeraltı Nehri*: 3 Ettercap, 2 Phase Spider, Giant Spider<br>3. *Mantar Mağarası*: Ettercap, 4 Phase Spider<br>4. *Heykel Mağarası*: 2 Ettercap, 4 Phase Spider<br>5. *Lav Salonu*: Ettercap, 5 Phase Spider<br>6. *Büyük Mağara*: 2 Drider | 2 Drider | 3. savaş: Mantarların arasında 6 tur dayan |
| 5–8 | Zor | **Pelerinli Gölgeler** / Cloaked Shadows | Sapkınlar | 1. *Maden Ocağı*: Chuul, Otyugh, 3 Rust Monster<br>2. *Yeraltı Nehri*: 2 Otyugh, 2 Rust Monster<br>3. *Mantar Mağarası*: 2 Chuul, Otyugh, 3 Rust Monster<br>4. *Heykel Mağarası*: Chuul, 2 Otyugh, 3 Rust Monster<br>5. *Lav Salonu*: Otyugh, Cloaker<br>6. *Büyük Mağara*: 2 Cloaker | 2 Cloaker | 2. savaş: Nehrin öbür ucuna ulaş |
| 5–8 | Kâbus | **Lav Salonu** / Lava Hall | Elementaller | 1. *Maden Ocağı*: 3 Magmin, 2 Xorn, Fire Elemental<br>2. *Yeraltı Nehri*: 2 Azer Sentinel, Salamander, 2 Fire Elemental<br>3. *Mantar Mağarası*: 3 Xorn, Fire Elemental<br>4. *Heykel Mağarası*: 2 Azer Sentinel, Xorn, 3 Fire Elemental<br>5. *Lav Salonu*: 3 Salamander, Xorn, Fire Elemental<br>6. *Büyük Mağara*: Efreeti, 3 Salamander | Efreeti | 5. savaş: Batı kapısına ulaş |
| 9–12 | Kolay | **Behir İni** / Behir's Lair | Sürüngenler | 1. *Maden Ocağı*: Basilisk, 2 Giant Constrictor Snake, 2 Minotaur of Baphomet<br>2. *Yeraltı Nehri*: Basilisk, 4 Manticore<br>3. *Mantar Mağarası*: 4 Basilisk, Manticore, Minotaur of Baphomet<br>4. *Heykel Mağarası*: Hydra, Minotaur of Baphomet<br>5. *Lav Salonu*: 2 Basilisk, Hydra<br>6. *Büyük Mağara*: Behir | Behir | 1. savaş: Merdivene ulaş |
| 9–12 | Normal | **Zulmet** / Zulmet | Gölgeler | 1. *Maden Ocağı*: 2 Will-o’-Wisp, 2 Specter, 2 Wraith<br>2. *Yeraltı Nehri*: 3 Wraith, 3 Darkmantle<br>3. *Mantar Mağarası*: Ghost, 3 Wraith<br>4. *Heykel Mağarası*: Will-o’-Wisp, 3 Ghost, 2 Wraith<br>5. *Lav Salonu*: 4 Ghost, 2 Wraith<br>6. *Büyük Mağara*: Zulmet, 5 Shadow | Zulmet | 4. savaş: Heykelin önünde 6 tur dayan |
| 9–12 | Zor | **Kök Cuggulları** / Root Cugguls | Cuggullar | 1. *Maden Ocağı*: 3 Kök Cuggulu, Filiz, Kök Cuggulu, Yetişkin, Kök Cuggulu, Yaşlı<br>2. *Yeraltı Nehri*: 3 Kök Cuggulu, Filiz, 2 Kök Cuggulu, Yetişkin, Kök Cuggulu, Yaşlı<br>3. *Mantar Mağarası*: 2 Kök Cuggulu, Filiz, 3 Kök Cuggulu, Yetişkin, Kök Cuggulu, Yaşlı<br>4. *Heykel Mağarası*: 3 Kök Cuggulu, Filiz, 2 Kök Cuggulu, Yaşlı<br>5. *Lav Salonu*: 3 Kök Cuggulu, Filiz, Kök Cuggulu, Yetişkin, 2 Kök Cuggulu, Yaşlı<br>6. *Büyük Mağara*: Kök Cuggulu, Ulu, 2 Kök Cuggulu, Yetişkin | Kök Cuggulu, Ulu | 3. savaş: Sandığa ulaş |
| 9–12 | Kâbus | **Mor Solucan** / Purple Worm | Solucanlar | 1. *Maden Ocağı*: 2 Ankheg, 2 Bulette, Remorhaz<br>2. *Yeraltı Nehri*: 2 Ankheg, 3 Bulette, Remorhaz<br>3. *Mantar Mağarası*: 2 Ankheg, Bulette, Purple Worm<br>4. *Heykel Mağarası*: 2 Ankheg, 2 Bulette, Purple Worm<br>5. *Lav Salonu*: 3 Bulette, 2 Remorhaz<br>6. *Büyük Mağara*: 2 Purple Worm | 2 Purple Worm | 1. savaş: Barut fıçısını patlat ⚠ |
| 13–16 | Kolay | **Yeraltı Büyücüleri** / Underground Mages | Büyücüler | 1. *Maden Ocağı*: 2 Cultist Fanatic, 2 Shield Guardian<br>2. *Yeraltı Nehri*: 2 Mage, Cultist Fanatic, Shield Guardian<br>3. *Mantar Mağarası*: 2 Cultist Fanatic, Archmage<br>4. *Heykel Mağarası*: 2 Mage, 2 Shield Guardian<br>5. *Lav Salonu*: Mage, 2 Cultist Fanatic, 3 Shield Guardian<br>6. *Büyük Mağara*: 2 Archmage, Shield Guardian | 2 Archmage + Shield Guardian | 3. savaş: Sandığa ulaş |
| 13–16 | Normal | **Derin Golemler** / Deep Golems | Golemler | 1. *Maden Ocağı*: Shield Guardian, Stone Golem<br>2. *Yeraltı Nehri*: 2 Shield Guardian, Stone Golem<br>3. *Mantar Mağarası*: 3 Shield Guardian, Clay Golem<br>4. *Heykel Mağarası*: 2 Shield Guardian, 2 Clay Golem<br>5. *Lav Salonu*: 2 Shield Guardian, 2 Stone Golem<br>6. *Büyük Mağara*: Iron Golem, 2 Clay Golem | Iron Golem + 2 Clay Golem | 1. savaş: Barut fıçısını patlat ⚠ |
| 13–16 | Zor | **Cehennem Kapısı** / Gate of Hell | İblisler | 1. *Maden Ocağı*: Bearded Devil, Barbed Devil, 2 Bone Devil<br>2. *Yeraltı Nehri*: 2 Bearded Devil, Bone Devil, Erinyes<br>3. *Mantar Mağarası*: 2 Barbed Devil, Bone Devil, Erinyes<br>4. *Heykel Mağarası*: 4 Bearded Devil, Bone Devil, Ice Devil<br>5. *Lav Salonu*: Barbed Devil, Erinyes, Ice Devil<br>6. *Büyük Mağara*: Pit Fiend | Pit Fiend | 5. savaş: Batı kapısına ulaş |
| 13–16 | Kâbus | **Kadim Kızıl** / Ancient Red | Ejderha ve soyu | 1. *Maden Ocağı*: 2 Young Red Dragon, 3 Wyvern<br>2. *Yeraltı Nehri*: 2 Young Red Dragon, 4 Wyvern<br>3. *Mantar Mağarası*: 3 Young Red Dragon, 3 Wyvern<br>4. *Heykel Mağarası*: 4 Young Red Dragon, 2 Wyvern<br>5. *Lav Salonu*: Young Red Dragon, Adult Red Dragon, 3 Wyvern<br>6. *Büyük Mağara*: Ancient Red Dragon | Ancient Red Dragon | 2. savaş: Nehrin öbür ucuna ulaş |
| 17–20 | Kolay | **Nekrotik Mührü** / Seal of Necrosis | Mühür ruhları | 1. *Maden Ocağı*: Cerbit, Cerbedo<br>2. *Yeraltı Nehri*: 4 Cerbit, Cerbedo<br>3. *Mantar Mağarası*: Mummy Lord, Wraith<br>4. *Heykel Mağarası*: 2 Cerbit, Cerbedo, 3 Wraith<br>5. *Lav Salonu*: 3 Cerbit, Mummy Lord, 2 Wraith<br>6. *Büyük Mağara*: Cerbones, Crematorium | Cerbones, Crematorium (öneri) | 2. savaş: Kıyıyı 6 tur tut |
| 17–20 | Normal | **Toprak Meleği** / Angel of Earth | Melekler | 1. *Maden Ocağı*: 2 Couatl, 2 Guardian Naga, 2 Pegasus<br>2. *Yeraltı Nehri*: 3 Couatl, Planetar<br>3. *Mantar Mağarası*: Guardian Naga, Planetar, 2 Pegasus<br>4. *Heykel Mağarası*: Couatl, Guardian Naga, Sphinx of Valor<br>5. *Lav Salonu*: 4 Couatl, Guardian Naga, Sphinx of Valor<br>6. *Büyük Mağara*: Yalın, Unicorn, Deva, Sphinx of Lore | Yalın (öneri) | 4. savaş: Heykelin önünde 6 tur dayan |
| 17–20 | Zor | **Açgözlülük İblisi** / Demon of Greed | İblisler | 1. *Maden Ocağı*: Glabrezu, 2 Horned Devil<br>2. *Yeraltı Nehri*: 4 Vrock, 2 Horned Devil<br>3. *Mantar Mağarası*: 4 Vrock, Horned Devil, Nalfeshnee<br>4. *Heykel Mağarası*: Glabrezu, Marilith, Nalfeshnee<br>5. *Lav Salonu*: 2 Vrock, 4 Horned Devil<br>6. *Büyük Mağara*: Haris, Glabrezu, Horned Devil, Balor, Griffon | Haris (öneri) | 1. savaş: Barut fıçısını patlat ⚠<br>3. savaş: Mantarların arasında 6 tur dayan |
| 17–20 | Kâbus | **Omega Hattı** / Omega Line | Taş ejderhası hattı | 1. *Maden Ocağı*: 2 Omegatiny, Omeganair<br>2. *Yeraltı Nehri*: 3 Omegatiny, Omeganair<br>3. *Mantar Mağarası*: 4 Omegatiny, Omeganair<br>4. *Heykel Mağarası*: 2 Omegatiny, 2 Omeganair<br>5. *Lav Salonu*: Omegatiny, Omeganite<br>6. *Büyük Mağara*: Omegazar | Omegazar (öneri) ☠ | 1. savaş: Merdivene ulaş |

Görevler (Yeraltı):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Merdivene ulaş / Reach the stairs | Maden Ocağı | bir yere ulaş | haritada hazır | oynar | 3 |
| Barut fıçısını patlat / Blow up the powder keg | Maden Ocağı | yok et | yeni | ⚠ emin değilim | 3 |
| Nehrin öbür ucuna ulaş / Reach the far end of the river | Yeraltı Nehri | bir yere ulaş | yeni | oynar | 3 |
| Kıyıyı 6 tur tut / Hold the bank for 6 rounds | Yeraltı Nehri | dayan | yeni | oynar | 2 |
| Sandığa ulaş / Reach the chest | Mantar Mağarası | bir yere ulaş | haritada hazır | oynar | 3 |
| Mantarların arasında 6 tur dayan / Hold among the mushrooms for 6 rounds | Mantar Mağarası | dayan | yeni | oynar | 2 |
| Heykelin önünde 6 tur dayan / Hold before the statue for 6 rounds | Heykel Mağarası | dayan | yeni | oynar | 3 |
| Batı kapısına ulaş / Reach the western door | Lav Salonu | bir yere ulaş | haritada hazır | oynar | 3 |

## Volkan

Savaş sırası: Kanyon Köprüsü → Portal Salonu → Volkanik Demirhane → Hazine Odası → Lav Adaları → Lav Tapınağı (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Mephit Sürüsü** / Mephit Swarm | Elementaller | 1. *Kanyon Köprüsü*: Steam Mephit, 2 Dust Mephit<br>2. *Portal Salonu*: 2 Steam Mephit, 2 Dust Mephit<br>3. *Volkanik Demirhane*: 3 Steam Mephit, 2 Magmin<br>4. *Hazine Odası*: 3 Magma Mephit, Dust Mephit<br>5. *Lav Adaları*: Steam Mephit, 2 Magma Mephit, Dust Mephit, Magmin<br>6. *Lav Tapınağı*: Azer Sentinel, 2 Magmin | Azer Sentinel | 5. savaş: Püskürmeye dayan |
| 1–4 | Normal | **Cehennem Tazıları** / Hell Hounds | İblisler | 1. *Kanyon Köprüsü*: 2 Lemure, Imp, Quasit, Dretch<br>2. *Portal Salonu*: 3 Lemure, Imp, Quasit, 3 Dretch<br>3. *Volkanik Demirhane*: 3 Quasit, Dretch<br>4. *Hazine Odası*: 2 Imp, Quasit, 3 Dretch<br>5. *Lav Adaları*: 4 Imp, Dretch<br>6. *Lav Tapınağı*: Hell Hound, 2 Imp | Hell Hound | 2. savaş: Portal kapanana dek dayan (6 tur) |
| 1–4 | Zor | **Ateş Tarikatı** / Cult of Fire | Tarikat | 1. *Kanyon Köprüsü*: 2 Cultist, 4 Priest Acolyte, Cultist Fanatic<br>2. *Portal Salonu*: Cultist Fanatic, Priest<br>3. *Volkanik Demirhane*: 3 Cultist, 2 Priest<br>4. *Hazine Odası*: 2 Cultist, 3 Priest Acolyte, Cultist Fanatic, Priest<br>5. *Lav Adaları*: 2 Cultist, 4 Priest Acolyte, Cultist Fanatic, Priest<br>6. *Lav Tapınağı*: Half-Dragon | Half-Dragon | 2. savaş: Üç malzemeyi portala taşı<br>3. savaş: Barut fıçılarını patlat ⚠ |
| 1–4 | Kâbus | **Kül Sürüngenleri** / Ash Reptiles | Sürüngenler | 1. *Kanyon Köprüsü*: 2 Basilisk, 2 Komodo Semender<br>2. *Portal Salonu*: 3 Giant Lizard, Basilisk, 3 Komodo Semender, Manticore<br>3. *Volkanik Demirhane*: Basilisk, 2 Manticore<br>4. *Hazine Odası*: 4 Giant Lizard, 3 Manticore<br>5. *Lav Adaları*: 3 Giant Lizard, Basilisk, 2 Komodo Semender, 2 Manticore<br>6. *Lav Tapınağı*: Kül Sürüngeni, 2 Basilisk | Kül Sürüngeni | 5. savaş: Püskürmeye dayan |
| 5–8 | Kolay | **Canlı Silahlar** / Living Weapons | Golemler | 1. *Kanyon Köprüsü*: 2 Animated Flying Sword, Animated Armor, 3 Animated Rug of Smothering<br>2. *Portal Salonu*: Homunculus, Animated Flying Sword, 4 Animated Rug of Smothering<br>3. *Volkanik Demirhane*: 2 Animated Flying Sword, Animated Armor, Flesh Golem<br>4. *Hazine Odası*: 2 Animated Flying Sword, Animated Rug of Smothering, Flesh Golem<br>5. *Lav Adaları*: 4 Animated Armor, Flesh Golem<br>6. *Lav Tapınağı*: Shield Guardian | Shield Guardian | 3. savaş: Çıkışa ulaş |
| 5–8 | Normal | **Volkan Dinozorları** / Volcano Dinosaurs | Dinozorlar | 1. *Kanyon Köprüsü*: 4 Pteranodon, Allosaurus, Triceratops<br>2. *Portal Salonu*: 2 Allosaurus, 3 Ankylosaurus<br>3. *Volkanik Demirhane*: 4 Allosaurus, Triceratops<br>4. *Hazine Odası*: Allosaurus, 2 Triceratops<br>5. *Lav Adaları*: 3 Allosaurus, Triceratops, 2 Ankylosaurus<br>6. *Lav Tapınağı*: Tyrannosaurus Rex, 4 Allosaurus | Tyrannosaurus Rex | 1. savaş: Köprüyü geç |
| 5–8 | Zor | **Ateş Devleri** / Fire Giants | Devler | 1. *Kanyon Köprüsü*: Ogre, 4 Hell Hound<br>2. *Portal Salonu*: 3 Ogre, 2 Hell Hound, Ettin<br>3. *Volkanik Demirhane*: Ogre, Hell Hound, 3 Ettin<br>4. *Hazine Odası*: 3 Hell Hound, Hill Giant, Ettin<br>5. *Lav Adaları*: 2 Ogre, 2 Hill Giant, Ettin<br>6. *Lav Tapınağı*: Fire Giant, 3 Hell Hound, Ogre | Fire Giant | 3. savaş: Çıkışa ulaş |
| 5–8 | Kâbus | **Volkan Avcıları** / Volcano Hunters | Yaban canavarları | 1. *Kanyon Köprüsü*: Manticore, Wyvern, Chimera<br>2. *Portal Salonu*: 3 Manticore, Gorgon, Chimera<br>3. *Volkanik Demirhane*: Manticore, Gorgon, 2 Chimera<br>4. *Hazine Odası*: 3 Manticore, Wyvern, 2 Gorgon<br>5. *Lav Adaları*: Manticore, 2 Wyvern, 2 Gorgon<br>6. *Lav Tapınağı*: Behir, 2 Chimera | Behir | 1. savaş: Köprüyü geç |
| 9–12 | Kolay | **Hazine Avcıları** / Treasure Hunters | Haydutlar | 1. *Kanyon Köprüsü*: Warrior Veteran, Mage<br>2. *Portal Salonu*: 2 Spy, Gladiator, 2 Warrior Veteran<br>3. *Volkanik Demirhane*: Bandit Captain, 2 Warrior Veteran, Mage<br>4. *Hazine Odası*: Bandit Captain, 2 Gladiator, Warrior Veteran<br>5. *Lav Adaları*: 2 Bandit Captain, 3 Warrior Veteran, Mage<br>6. *Lav Tapınağı*: Assassin, Mage, 3 Bandit Captain | Assassin + Mage | 4. savaş: Hazineyi kaçır |
| 9–12 | Normal | **Efreeti Sarayı** / Efreeti's Court | Elementaller | 1. *Kanyon Köprüsü*: 2 Salamander, Xorn<br>2. *Portal Salonu*: Salamander, 2 Invisible Stalker<br>3. *Volkanik Demirhane*: 2 Fire Elemental, Salamander, Invisible Stalker<br>4. *Hazine Odası*: Xorn, 3 Invisible Stalker<br>5. *Lav Adaları*: 2 Fire Elemental, 2 Salamander, Invisible Stalker<br>6. *Lav Tapınağı*: Efreeti, 2 Salamander | Efreeti | 4. savaş: Hazinenin başında 6 tur dayan |
| 9–12 | Zor | **Lav Cuggulları** / Lava Cugguls | Cuggullar | 1. *Kanyon Köprüsü*: 3 Lav Cuggulu, Filiz, Lav Cuggulu, Yetişkin, Lav Cuggulu, Yaşlı<br>2. *Portal Salonu*: 3 Lav Cuggulu, Filiz, 2 Lav Cuggulu, Yetişkin, Lav Cuggulu, Yaşlı<br>3. *Volkanik Demirhane*: 2 Lav Cuggulu, Filiz, 3 Lav Cuggulu, Yetişkin, Lav Cuggulu, Yaşlı<br>4. *Hazine Odası*: 3 Lav Cuggulu, Filiz, 2 Lav Cuggulu, Yaşlı<br>5. *Lav Adaları*: 3 Lav Cuggulu, Filiz, Lav Cuggulu, Yetişkin, 2 Lav Cuggulu, Yaşlı<br>6. *Lav Tapınağı*: Lav Cuggulu, Ulu, 2 Lav Cuggulu, Yetişkin | Lav Cuggulu, Ulu | 3. savaş: Çıkışa ulaş |
| 9–12 | Kâbus | **Kızıl Ejder** / The Red Dragon | Ejderha ve soyu | 1. *Kanyon Köprüsü*: Red Dragon Wyrmling, 2 Half-Dragon, 3 Wyvern<br>2. *Portal Salonu*: Half-Dragon, 2 Young Red Dragon<br>3. *Volkanik Demirhane*: 2 Red Dragon Wyrmling, Half-Dragon, 2 Young Red Dragon<br>4. *Hazine Odası*: 2 Half-Dragon, 2 Young Red Dragon, Wyvern<br>5. *Lav Adaları*: Red Dragon Wyrmling, 2 Young Red Dragon, 3 Wyvern<br>6. *Lav Tapınağı*: Adult Red Dragon, 2 Young Red Dragon | Adult Red Dragon | 1. savaş: Köprüyü geç |
| 13–16 | Kolay | **Ateş Büyücüleri** / Fire Mages | Büyücüler | 1. *Kanyon Köprüsü*: 3 Cultist Fanatic, 3 Flesh Golem<br>2. *Portal Salonu*: 2 Cultist Fanatic, 4 Flesh Golem<br>3. *Volkanik Demirhane*: 3 Mage, Cultist Fanatic, Flesh Golem<br>4. *Hazine Odası*: 3 Mage, 2 Flesh Golem<br>5. *Lav Adaları*: 4 Cultist Fanatic, Archmage, Flesh Golem<br>6. *Lav Tapınağı*: 2 Archmage, Flesh Golem | 2 Archmage + Flesh Golem | 2. savaş: Üç malzemeyi portala taşı |
| 13–16 | Normal | **Tapınak Muhafızları** / Temple Guardians | Nagalar | 1. *Kanyon Köprüsü*: Spirit Naga, Guardian Naga<br>2. *Portal Salonu*: Spirit Naga, Sphinx of Lore<br>3. *Volkanik Demirhane*: 2 Spirit Naga, Guardian Naga<br>4. *Hazine Odası*: Spirit Naga, 2 Guardian Naga<br>5. *Lav Adaları*: 3 Spirit Naga, Guardian Naga<br>6. *Lav Tapınağı*: Sphinx of Valor, Spirit Naga | Sphinx of Valor + Spirit Naga | 2. savaş: Üç malzemeyi portala taşı<br>4. savaş: Hazineyi kaçır |
| 13–16 | Zor | **Lav Solucanları** / Lava Worms | Solucanlar | 1. *Kanyon Köprüsü*: Remorhaz, 3 Bulette<br>2. *Portal Salonu*: Bulette, Purple Worm<br>3. *Volkanik Demirhane*: 2 Bulette, Purple Worm<br>4. *Hazine Odası*: 4 Bulette, Purple Worm<br>5. *Lav Adaları*: 2 Remorhaz, 4 Bulette<br>6. *Lav Tapınağı*: 2 Purple Worm, Remorhaz | 2 Purple Worm + Remorhaz | 5. savaş: Püskürmeye dayan |
| 13–16 | Kâbus | **Ateş Mührü** / Seal of Fire | Mühür ruhları | 1. *Kanyon Köprüsü*: 3 Cim, Cimbom, Fire Giant<br>2. *Portal Salonu*: 3 Cim, Fire Giant, 2 Efreeti<br>3. *Volkanik Demirhane*: 2 Fire Giant, 2 Efreeti<br>4. *Hazine Odası*: 2 Cim, Cimbom, 3 Fire Giant<br>5. *Lav Adaları*: Cimbom, Fire Giant, 2 Efreeti<br>6. *Lav Tapınağı*: Galathar, Lion of Hell, Cim | Galathar, Lion of Hell (öneri) | 4. savaş: Hazinenin başında 6 tur dayan |
| 17–20 | Kolay | **Demirhane Golemleri** / Foundry Golems | Golemler | 1. *Kanyon Köprüsü*: Clay Golem, Stone Golem<br>2. *Portal Salonu*: 3 Clay Golem<br>3. *Volkanik Demirhane*: 2 Clay Golem, Stone Golem<br>4. *Hazine Odası*: Clay Golem, 2 Stone Golem<br>5. *Lav Adaları*: Clay Golem, Iron Golem<br>6. *Lav Tapınağı*: 2 Iron Golem | 2 Iron Golem | 3. savaş: Barut fıçılarını patlat ⚠ |
| 17–20 | Normal | **Şafak Meleği** / Angel of Dawn | Melekler | 1. *Kanyon Köprüsü*: 2 Unicorn, Guardian Naga, Deva<br>2. *Portal Salonu*: 3 Unicorn, Sphinx of Lore, Deva<br>3. *Volkanik Demirhane*: 4 Unicorn, 2 Sphinx of Lore<br>4. *Hazine Odası*: Sphinx of Lore, 3 Guardian Naga<br>5. *Lav Adaları*: Sphinx of Lore, Guardian Naga, Planetar<br>6. *Lav Tapınağı*: Mahir, Couatl, Deva, Sphinx of Valor | Mahir (öneri) | 2. savaş: Portal kapanana dek dayan (6 tur) |
| 17–20 | Zor | **Öfke İblisi** / Demon of Wrath | İblisler | 1. *Kanyon Köprüsü*: 4 Vrock, Erinyes, Barbed Devil<br>2. *Portal Salonu*: 2 Horned Devil, 2 Barbed Devil, Glabrezu<br>3. *Volkanik Demirhane*: 3 Horned Devil, Glabrezu<br>4. *Hazine Odası*: 3 Erinyes, Glabrezu<br>5. *Lav Adaları*: Marilith, 2 Barbed Devil, 3 Glabrezu<br>6. *Lav Tapınağı*: Gazab, Vrock, Horned Devil, Balor, Minotaur of Baphomet | Gazab (öneri) | 2. savaş: Portal kapanana dek dayan (6 tur) |
| 17–20 | Kâbus | **Tutsak Ejderha** / Captive Dragon | Ejderha ve soyu | 1. *Kanyon Köprüsü*: Adult Blue Dragon, Adult Gold Dragon<br>2. *Portal Salonu*: 2 Adult Gold Dragon<br>3. *Volkanik Demirhane*: Adult Blue Dragon, Ancient Brass Dragon<br>4. *Hazine Odası*: Ancient Blue Dragon<br>5. *Lav Adaları*: Ancient Gold Dragon<br>6. *Lav Tapınağı*: Tutsak Ejderha | Tutsak Ejderha (öneri) ☠ | 4. savaş: Hazineyi kaçır |

Görevler (Volkan):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Köprüyü geç / Cross the bridge | Kanyon Köprüsü | bir yere ulaş | haritada hazır | oynar | 3 |
| Üç malzemeyi portala taşı / Bring the three materials to the portal | Portal Salonu | eşyayı al | haritada hazır | oynar | 3 |
| Portal kapanana dek dayan (6 tur) / Hold until the portal closes (6 rounds) | Portal Salonu | dayan | yeni | oynar | 3 |
| Çıkışa ulaş / Reach the exit | Volkanik Demirhane | bir yere ulaş | haritada hazır | oynar | 3 |
| Barut fıçılarını patlat / Blow up the powder kegs | Volkanik Demirhane | yok et | yeni | ⚠ emin değilim | 2 |
| Hazineyi kaçır / Make off with the hoard | Hazine Odası | eşyayı al | haritada hazır | oynar | 3 |
| Hazinenin başında 6 tur dayan / Hold by the hoard for 6 rounds | Hazine Odası | dayan | yeni | oynar | 2 |
| Püskürmeye dayan / Outlast the eruption | Lav Adaları | dayan | haritada hazır | oynar | 3 |

## Kale

Savaş sırası: Kale Önü → Kale Avlusu → Hisar → Hendekli Kale → Taht Salonu (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Korkuluklar** / Scarecrows | Korkuluklar | 1. *Kale Önü*: 2 Raven, 2 Hawk, Korkuluk, 3 Awakened Shrub<br>2. *Kale Avlusu*: 2 Raven, 2 Swarm of Ravens, 2 Hawk, Korkuluk<br>3. *Hisar*: 4 Swarm of Ravens, 2 Hawk, Korkuluk<br>4. *Hendekli Kale*: Swarm of Ravens, 3 Hawk, 2 Korkuluk<br>5. *Taht Salonu*: 3 Korkuluk | 3 Korkuluk (öneri) | 1. savaş: Kapıyı 6 tur tut |
| 1–4 | Normal | **Kale Nöbeti** / Castle Watch | Askerler | 1. *Kale Önü*: Guard, Mastiff, 2 Noble, 3 Warhorse<br>2. *Kale Avlusu*: Mastiff, 2 Pony, 4 Warhorse<br>3. *Hisar*: Warrior Infantry, Mule, 2 Riding Horse, 4 Warhorse<br>4. *Hendekli Kale*: Draft Horse, 3 Riding Horse, 4 Warhorse<br>5. *Taht Salonu*: Knight | Knight | 3. savaş: İç kaleye gir |
| 1–4 | Zor | **Canlı Zırhlar** / Living Armor | Golemler | 1. *Kale Önü*: 4 Homunculus, Animated Flying Sword, Animated Armor, Animated Rug of Smothering<br>2. *Kale Avlusu*: 4 Homunculus, Animated Flying Sword, 2 Animated Armor, Animated Rug of Smothering<br>3. *Hisar*: Animated Flying Sword, 3 Animated Armor, Animated Rug of Smothering<br>4. *Hendekli Kale*: 2 Animated Armor, 2 Animated Rug of Smothering<br>5. *Taht Salonu*: Flesh Golem | Flesh Golem | 2. savaş: Donjonun anahtarı |
| 1–4 | Kâbus | **Hobgoblin Kuşatması** / Hobgoblin Siege | Goblinoidler | 1. *Kale Önü*: 2 Hobgoblin Warrior, Worg, 3 Bugbear Warrior, Hobgoblin Captain<br>2. *Kale Avlusu*: 3 Goblin Warrior, 2 Hobgoblin Warrior, Bugbear Warrior, 2 Bugbear Stalker<br>3. *Hisar*: 2 Worg, 3 Hobgoblin Captain<br>4. *Hendekli Kale*: 2 Hobgoblin Warrior, 2 Worg, Bugbear Warrior, 3 Hobgoblin Captain<br>5. *Taht Salonu*: 4 Hobgoblin Captain, Bugbear Stalker | 4 Hobgoblin Captain | 1. savaş: Kuşatma barutunu patlat ⚠<br>4. savaş: Köprüyü geç, kuleyi al |
| 5–8 | Kolay | **Kaledeki Casuslar** / Spies in the Castle | Haydutlar | 1. *Kale Önü*: 4 Spy, 2 Bandit Captain<br>2. *Kale Avlusu*: 2 Doppelganger, Warrior Veteran<br>3. *Hisar*: Bandit Captain, 3 Warrior Veteran<br>4. *Hendekli Kale*: Spy, Doppelganger, 3 Warrior Veteran<br>5. *Taht Salonu*: Assassin | Assassin | 2. savaş: Donjonun anahtarı |
| 5–8 | Normal | **Vampir Uşakları** / Vampire Servants | Vampirler | 1. *Kale Önü*: Vampire Familiar, 3 Giant Bat, Vampire Spawn<br>2. *Kale Avlusu*: 2 Vampire Familiar, 3 Swarm of Bats, Vampire Spawn<br>3. *Hisar*: 3 Vampire Familiar, Ghoul, Vampire Spawn<br>4. *Hendekli Kale*: 4 Vampire Familiar, Ghoul, Vampire Spawn<br>5. *Taht Salonu*: 3 Vampire Spawn | 3 Vampire Spawn | 2. savaş: Avluyu 6 tur tut |
| 5–8 | Zor | **Gümüş Ejder Yuvası** / Silver Dragon Nest | Ejderha ve soyu | 1. *Kale Önü*: 2 Silver Dragon Wyrmling, Half-Dragon, Knight<br>2. *Kale Avlusu*: 2 Half-Dragon, Knight<br>3. *Hisar*: Silver Dragon Wyrmling, Half-Dragon, 4 Knight<br>4. *Hendekli Kale*: Silver Dragon Wyrmling, 3 Half-Dragon, 2 Kobold Warrior<br>5. *Taht Salonu*: Young Silver Dragon, 5 Silver Dragon Wyrmling | Young Silver Dragon | 2. savaş: Avluyu 6 tur tut |
| 5–8 | Kâbus | **Dev Kuşatması** / Giant Siege | Devler | 1. *Kale Önü*: Ogre, Hill Giant, 3 Ettin<br>2. *Kale Avlusu*: 2 Ogre, 2 Hill Giant, 2 Ettin<br>3. *Hisar*: 3 Ogre, 2 Hill Giant, Stone Giant<br>4. *Hendekli Kale*: 3 Ogre, Hill Giant, 2 Stone Giant<br>5. *Taht Salonu*: 2 Cloud Giant | 2 Cloud Giant | 1. savaş: Kuşatma barutunu patlat ⚠ |
| 9–12 | Kolay | **Kanatlı Kuşatma** / Winged Siege | Kanatlılar | 1. *Kale Önü*: Griffon, 2 Harpy, Wyvern<br>2. *Kale Avlusu*: 3 Griffon, 2 Harpy, Wyvern<br>3. *Hisar*: 3 Manticore, 2 Hippogriff, Wyvern<br>4. *Hendekli Kale*: Griffon, 3 Giant Vulture, 2 Wyvern<br>5. *Taht Salonu*: 2 Chimera, 3 Manticore | 2 Chimera | 2. savaş: Avluyu 6 tur tut |
| 9–12 | Normal | **Lanetli Yemin Bozan** / Cursed Oathbreaker | Lanetliler | 1. *Kale Önü*: 3 Warhorse Skeleton, 2 Wraith, Guard Captain<br>2. *Kale Avlusu*: Knight, Wight, 3 Wraith<br>3. *Hisar*: 2 Knight, 3 Wraith, Guard Captain<br>4. *Hendekli Kale*: Nightmare, 4 Wraith, Guard Captain<br>5. *Taht Salonu*: Lanetli Yemin Bozan | Lanetli Yemin Bozan | 4. savaş: Köprüyü geç, kuleyi al |
| 9–12 | Zor | **Aç Taht** / The Hungry Throne | Yağma (canlı eşyalar) | 1. *Kale Önü*: Mimic, 2 Nazire, Otyugh<br>2. *Kale Avlusu*: 3 Gelatinous Cube, 3 Nazire<br>3. *Hisar*: Gelatinous Cube, 4 Nazire<br>4. *Hendekli Kale*: 2 Gelatinous Cube, Nazire, 2 Cloaker<br>5. *Taht Salonu*: Taht-ı Yağma, 5 Mimic | Taht-ı Yağma | 3. savaş: Hisarı 6 tur tut |
| 9–12 | Kâbus | **Cehennem Lejyonu** / Infernal Legion | İblisler | 1. *Kale Önü*: Bearded Devil, Ice Devil<br>2. *Kale Avlusu*: 2 Chain Devil, Horned Devil<br>3. *Hisar*: 2 Bearded Devil, Bone Devil, Ice Devil<br>4. *Hendekli Kale*: Chain Devil, 2 Erinyes<br>5. *Taht Salonu*: 2 Ice Devil | 2 Ice Devil | 1. savaş: Kuşatma barutunu patlat ⚠<br>4. savaş: Hendek köprüsünü 6 tur tut |
| 13–16 | Kolay | **Saray Büyücüsü** / Court Mage | Büyücüler | 1. *Kale Önü*: Mage, Shield Guardian, 4 Priest<br>2. *Kale Avlusu*: Archmage, Priest<br>3. *Hisar*: Mage, Archmage<br>4. *Hendekli Kale*: 4 Shield Guardian, 2 Priest<br>5. *Taht Salonu*: 2 Archmage, 2 Priest | 2 Archmage + 2 Priest | 3. savaş: İç kaleye gir |
| 13–16 | Normal | **Demir Kapı** / The Iron Gate | Golemler | 1. *Kale Önü*: 2 Clay Golem<br>2. *Kale Avlusu*: Shield Guardian, 2 Clay Golem<br>3. *Hisar*: 4 Shield Guardian, Clay Golem<br>4. *Hendekli Kale*: Shield Guardian, 2 Clay Golem, Stone Golem<br>5. *Taht Salonu*: Iron Golem, 2 Stone Golem | Iron Golem | 3. savaş: İç kaleye gir |
| 13–16 | Zor | **Göksel Yargı** / Celestial Judgment | Melekler | 1. *Kale Önü*: Deva, Sphinx of Lore<br>2. *Kale Avlusu*: 2 Sphinx of Lore, Unicorn<br>3. *Hisar*: 2 Deva, Guardian Naga, Unicorn<br>4. *Hendekli Kale*: Guardian Naga, Planetar, Unicorn<br>5. *Taht Salonu*: Solar | Solar | 3. savaş: Hisarı 6 tur tut |
| 13–16 | Kâbus | **Kuvvet Mührü** / Seal of Force | Mühür ruhları | 1. *Kale Önü*: Kongilla, 4 Invisible Stalker<br>2. *Kale Avlusu*: 2 Kongcuk, 2 Kongilla, Invisible Stalker<br>3. *Hisar*: 2 Kongilla, 2 Giant Ape, Invisible Stalker<br>4. *Hendekli Kale*: 3 Kongilla, Giant Ape<br>5. *Taht Salonu*: Kongark, Tyrant of the Void, Kongilla | Kongark, Tyrant of the Void (öneri) | 1. savaş: Kapıyı 6 tur tut |
| 17–20 | Kolay | **Lich'in Kalesi** / The Lich's Keep | Ölüsüzler | 1. *Kale Önü*: Vampire, Wraith<br>2. *Kale Avlusu*: Vampire, 2 Wraith<br>3. *Hisar*: Vampire, 4 Wraith<br>4. *Hendekli Kale*: Mummy Lord, 4 Wraith<br>5. *Taht Salonu*: Lich | Lich | 2. savaş: Donjonun anahtarı |
| 17–20 | Normal | **Kadim Gümüş** / Ancient Silver | Ejderha ve soyu | 1. *Kale Önü*: Young Gold Dragon, Adult Bronze Dragon<br>2. *Kale Avlusu*: Adult Silver Dragon, Young Gold Dragon<br>3. *Hisar*: 2 Young Gold Dragon, Adult Bronze Dragon<br>4. *Hendekli Kale*: 3 Young Gold Dragon, Adult Bronze Dragon<br>5. *Taht Salonu*: Ancient Silver Dragon | Ancient Silver Dragon | 1. savaş: Kapıyı 6 tur tut |
| 17–20 | Zor | **Kibir İblisi** / Demon of Pride | İblisler | 1. *Kale Önü*: 2 Vrock, Hezrou, Nalfeshnee<br>2. *Kale Avlusu*: Vrock, Glabrezu, Marilith<br>3. *Hisar*: Hezrou, Balor<br>4. *Hendekli Kale*: 2 Vrock, Pit Fiend<br>5. *Taht Salonu*: Hodbin | Hodbin (öneri) ☠ | 4. savaş: Hendek köprüsünü 6 tur tut |
| 17–20 | Kâbus | **Hex** / Hex | Lanetliler | 1. *Kale Önü*: Lanetli Gladyatör, 2 Lanetli Cellat<br>2. *Kale Avlusu*: Lanetli Kral, Lanetli Cellat, Lanetli Kadı<br>3. *Hisar*: 3 Lanetli Gladyatör, 2 Lanetli Cellat<br>4. *Hendekli Kale*: Lanetli Gladyatör, 2 Lanetli Zindancı<br>5. *Taht Salonu*: Hex, Princeps Tenebrarum | Hex, Princeps Tenebrarum (öneri) ☠ | 4. savaş: Köprüyü geç, kuleyi al |

Görevler (Kale):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Kuşatma barutunu patlat / Blow up the siege powder | Kale Önü | yok et | haritada hazır | ⚠ emin değilim | 3 |
| Kapıyı 6 tur tut / Hold the gate for 6 rounds | Kale Önü | dayan | yeni | oynar | 3 |
| Donjonun anahtarı / Key to the keep | Kale Avlusu | eşyayı al | haritada hazır | oynar | 3 |
| Avluyu 6 tur tut / Hold the courtyard for 6 rounds | Kale Avlusu | dayan | yeni | oynar | 3 |
| İç kaleye gir / Enter the keep | Hisar | bir yere ulaş | haritada hazır | oynar | 3 |
| Hisarı 6 tur tut / Hold the keep for 6 rounds | Hisar | dayan | yeni | oynar | 2 |
| Köprüyü geç, kuleyi al / Cross the bridge, take the tower | Hendekli Kale | bir yere ulaş | haritada hazır | oynar | 3 |
| Hendek köprüsünü 6 tur tut / Hold the moat bridge for 6 rounds | Hendekli Kale | dayan | yeni | oynar | 2 |

## Şehir

Savaş sırası: Han İçi → Kasaba Hanı → Demirci ve Tapınak → Şehir Meydanı → Saray Avlusu (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Fareli Han** / Rat-Infested Inn | Fareler | 1. *Han İçi*: Commoner, 2 Rat, 4 Swarm of Rats, Cat<br>2. *Kasaba Hanı*: 4 Giant Rat, 4 Swarm of Rats<br>3. *Demirci ve Tapınak*: 2 Giant Rat, 6 Swarm of Rats<br>4. *Şehir Meydanı*: Giant Rat, 7 Swarm of Rats<br>5. *Saray Avlusu*: Wererat | Wererat | 1. savaş: Müşterileri koru ⚠ |
| 1–4 | Normal | **Pazar Hayvanları** / Market Beasts | Füzyon hayvanları | 1. *Han İçi*: 3 Angora Muhabbet, 4 Ahtapot Kedi, Zırhlı Deve Kuşu<br>2. *Kasaba Hanı*: 4 Ahtapot Kedi, 2 Karınca Zebra, Koyun Kurt, Zırhlı Deve Kuşu<br>3. *Demirci ve Tapınak*: 6 Ahtapot Kedi, 2 Koyun Kurt<br>4. *Şehir Meydanı*: 7 Ahtapot Kedi, Zırhlı Deve Kuşu<br>5. *Saray Avlusu*: 2 İnek Balina | 2 İnek Balina | 4. savaş: Pazarı kurtar ⚠ |
| 1–4 | Zor | **Kaçırıcılar** / Snatchers | Haydutlar | 1. *Han İçi*: 3 Tough, 2 Spy, 2 Bandit<br>2. *Kasaba Hanı*: Kaçırıcı, 2 Tough, Spy, 3 Bandit<br>3. *Demirci ve Tapınak*: 2 Kaçırıcı, Spy<br>4. *Şehir Meydanı*: 2 Kaçırıcı, Tough, Spy, 3 Bandit<br>5. *Saray Avlusu*: Tough Boss, Kaçırıcı | Tough Boss | 2. savaş: Hanın kasasını kurtar<br>4. savaş: Pazarı kurtar ⚠ |
| 1–4 | Kâbus | **Gece Konukları** / Night Guests | Vampirler | 1. *Han İçi*: Vampire Familiar, 2 Swarm of Bats, 4 Ghoul<br>2. *Kasaba Hanı*: 2 Vampire Familiar, 3 Swarm of Bats, 2 Ghoul<br>3. *Demirci ve Tapınak*: 3 Vampire Familiar, 4 Swarm of Bats<br>4. *Şehir Meydanı*: 3 Vampire Familiar, 3 Ghoul<br>5. *Saray Avlusu*: 2 Vampire Spawn | 2 Vampire Spawn | 1. savaş: Müşterileri koru ⚠ |
| 5–8 | Kolay | **Dolunay Gecesi** / Full Moon Night | Likantroplar | 1. *Han İçi*: 2 Werewolf, Dire Wolf<br>2. *Kasaba Hanı*: Wererat, Werewolf, 4 Dire Wolf<br>3. *Demirci ve Tapınak*: 2 Wererat, 2 Werewolf<br>4. *Şehir Meydanı*: Wereboar, Weretiger, 2 Dire Wolf<br>5. *Saray Avlusu*: Werebear, Weretiger | Werebear + Weretiger | 2. savaş: Hanı savun |
| 5–8 | Normal | **Mora Bölüğü** / Mora's Company | Askerler | 1. *Han İçi*: 4 Guard, Mage<br>2. *Kasaba Hanı*: Knight, 2 Warrior Veteran, Guard Captain<br>3. *Demirci ve Tapınak*: 3 Knight, Warrior Veteran, Guard Captain<br>4. *Şehir Meydanı*: 2 Guard Captain, Mage<br>5. *Saray Avlusu*: Mora Bölüğü, 3 Warrior Veteran | Mora Bölüğü | 1. savaş: Arka kapıya ulaş |
| 5–8 | Zor | **Han-ı Yağma** / The Hungry Inn | Yağma (canlı eşyalar) | 1. *Han İçi*: 2 Mimic, Animated Rug of Smothering, 3 Doppelganger<br>2. *Demirci ve Tapınak*: Mimic, 2 Doppelganger, Nazire<br>3. *Şehir Meydanı*: 4 Doppelganger, Nazire<br>4. *Saray Avlusu*: 2 Mimic, Animated Rug of Smothering, 2 Nazire<br>5. *Kasaba Hanı*: Han-ı Yağma, 5 Mimic | Han-ı Yağma | 4. savaş: Saraya ulaş |
| 5–8 | Kâbus | **Demirci Golemleri** / Smith's Golems | Golemler | 1. *Han İçi*: 3 Animated Armor, Flesh Golem, Shield Guardian<br>2. *Kasaba Hanı*: 3 Animated Armor, 2 Shield Guardian<br>3. *Demirci ve Tapınak*: 3 Animated Armor, Flesh Golem, Clay Golem<br>4. *Şehir Meydanı*: 2 Flesh Golem, Clay Golem<br>5. *Saray Avlusu*: Stone Golem, 2 Flesh Golem | Stone Golem | 3. savaş: Demirciyi 6 tur savun |
| 9–12 | Kolay | **Gece İblisleri** / Night Fiends | İblisler | 1. *Han İçi*: Succubus, Night Hag, Quasit<br>2. *Kasaba Hanı*: Imp, 2 Night Hag<br>3. *Demirci ve Tapınak*: 2 Incubus, 2 Succubus, Quasit<br>4. *Şehir Meydanı*: Incubus, 2 Night Hag, 3 Quasit<br>5. *Saray Avlusu*: 2 Oni | 2 Oni | 1. savaş: Müşterileri koru ⚠ |
| 9–12 | Normal | **Nur Cuggulları** / Light Cugguls | Cuggullar | 1. *Han İçi*: 3 Nur Cuggulu, Filiz, Nur Cuggulu, Yaşlı<br>2. *Kasaba Hanı*: 2 Nur Cuggulu, Yetişkin, Nur Cuggulu, Yaşlı<br>3. *Demirci ve Tapınak*: 2 Nur Cuggulu, Filiz, 3 Nur Cuggulu, Yetişkin, Nur Cuggulu, Yaşlı<br>4. *Şehir Meydanı*: 3 Nur Cuggulu, Filiz, 2 Nur Cuggulu, Yaşlı<br>5. *Saray Avlusu*: Nur Cuggulu, Ulu | Nur Cuggulu, Ulu | 3. savaş: Demirciyi 6 tur savun |
| 9–12 | Zor | **Büyücü Loncası** / Mages' Guild | Büyücüler | 1. *Han İçi*: 3 Mage, 3 Homunculus<br>2. *Kasaba Hanı*: Mage, Priest, 2 Shield Guardian<br>3. *Demirci ve Tapınak*: 4 Mage, 2 Priest<br>4. *Şehir Meydanı*: Mage, 2 Priest, 3 Shield Guardian<br>5. *Saray Avlusu*: Archmage, 2 Mage | Archmage | 2. savaş: Hanın kasasını kurtar<br>4. savaş: Meydanı aş |
| 9–12 | Kâbus | **Lanetli Kadı** / The Cursed Judge | Lanetliler | 1. *Han İçi*: Wight, Lanetli Cellat<br>2. *Kasaba Hanı*: 2 Ghost, 2 Wight, Lanetli Cellat<br>3. *Demirci ve Tapınak*: Ghost, 3 Gladiator, Lanetli Cellat<br>4. *Şehir Meydanı*: 2 Wraith, 3 Gladiator, Lanetli Cellat<br>5. *Saray Avlusu*: Lanetli Kadı, Lanetli Cellat | Lanetli Kadı + Lanetli Cellat | 3. savaş: Tapınağın bağış sandığı |
| 13–16 | Kolay | **Vampir Balosu** / Vampire Ball | Vampirler | 1. *Han İçi*: Mage, Oni, 4 Ghast<br>2. *Kasaba Hanı*: 2 Mage, Oni, 3 Ghast<br>3. *Demirci ve Tapınak*: Mage, 3 Wraith, Oni<br>4. *Şehir Meydanı*: Mage, Vampire<br>5. *Saray Avlusu*: Vampire, 3 Mage | Vampire | 2. savaş: Hanı savun |
| 13–16 | Normal | **Koro-yı Nisyan** / Choir of Oblivion | Tarikat | 1. *Han İçi*: Cultist Fanatic, Priest, 4 Mage<br>2. *Kasaba Hanı*: Spirit Naga, 2 Mage, 2 Night Hag<br>3. *Demirci ve Tapınak*: Ghost, Spirit Naga, 4 Mage<br>4. *Şehir Meydanı*: 2 Ghost, 3 Spirit Naga, Mage<br>5. *Saray Avlusu*: Koro-yı Nisyan | Koro-yı Nisyan | 1. savaş: Arka kapıya ulaş |
| 13–16 | Zor | **Lanetli Zindancı** / The Cursed Jailer | Lanetliler | 1. *Han İçi*: Bone Devil, Lanetli Gladyatör<br>2. *Kasaba Hanı*: Chain Devil, 2 Flesh Golem, Horned Devil<br>3. *Demirci ve Tapınak*: 2 Bone Devil, Horned Devil<br>4. *Şehir Meydanı*: 3 Flesh Golem, 2 Lanetli Gladyatör<br>5. *Saray Avlusu*: Lanetli Zindancı | Lanetli Zindancı | 3. savaş: Tapınağın bağış sandığı |
| 13–16 | Kâbus | **Psişik Mührü** / Seal of the Mind | Mühür ruhları | 1. *Han İçi*: Mirath, Rakshasa<br>2. *Kasaba Hanı*: 2 Rakshasa, 4 Doppelganger<br>3. *Demirci ve Tapınak*: Mirath, 2 Rakshasa<br>4. *Şehir Meydanı*: 3 Mirit, Mirath, 2 Rakshasa<br>5. *Saray Avlusu*: Mirage, Life Stealer | Mirage, Life Stealer (öneri) | 2. savaş: Hanı savun |
| 17–20 | Kolay | **Işıltı Mührü** / Seal of Radiance | Mühür ruhları | 1. *Han İçi*: Lighty, Couatl<br>2. *Kasaba Hanı*: Lumbo, Lighty, 3 Couatl<br>3. *Demirci ve Tapınak*: Lighty, Deva, Couatl<br>4. *Şehir Meydanı*: 3 Lumbo, 3 Deva<br>5. *Saray Avlusu*: Lightaur, Celestial Bull | Lightaur, Celestial Bull (öneri) | 3. savaş: Tapınağın bağış sandığı |
| 17–20 | Normal | **Al-İha Mora** / Al-İha Mora | Mora ve bölüğü | 1. *Han İçi*: Archmage, 2 Shield Guardian, Mora Bölüğü<br>2. *Kasaba Hanı*: Shield Guardian, Iron Golem, Mora Bölüğü<br>3. *Demirci ve Tapınak*: 2 Archmage, Shield Guardian, 2 Mora Bölüğü<br>4. *Şehir Meydanı*: Shield Guardian, Iron Golem, 4 Mora Bölüğü<br>5. *Saray Avlusu*: Al-İha Mora, 2 Mora Bölüğü | Al-İha Mora + 2 Mora Bölüğü (öneri) | 4. savaş: Meydanı aş |
| 17–20 | Zor | **Tarrasque** / Tarrasque | Dev canavarlar | 1. *Han İçi*: Remorhaz, 2 Behir<br>2. *Kasaba Hanı*: Remorhaz, 2 Behir, Hydra<br>3. *Demirci ve Tapınak*: Behir, 2 Hydra, Purple Worm<br>4. *Şehir Meydanı*: 2 Remorhaz, 2 Behir<br>5. *Saray Avlusu*: Tarrasque | Tarrasque ☠ | 4. savaş: Pazarı kurtar ⚠ |
| 17–20 | Kâbus | **Sigma Hattı** / Sigma Line | Taş ejderhası hattı | 1. *Han İçi*: Sigmatiny, 2 Sigmanair<br>2. *Kasaba Hanı*: 2 Sigmatiny, 2 Sigmanair<br>3. *Demirci ve Tapınak*: Sigmatiny, 3 Sigmanair<br>4. *Şehir Meydanı*: 2 Sigmatiny, Sigmanite<br>5. *Saray Avlusu*: Sigmazar | Sigmazar (öneri) ☠ | 4. savaş: Meydanı aş |

Görevler (Şehir):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Müşterileri koru / Protect the patrons | Han İçi | masumu koru | haritada hazır | ⚠ emin değilim | 3 |
| Arka kapıya ulaş / Reach the back door | Han İçi | bir yere ulaş | yeni | oynar | 2 |
| Hanı savun / Defend the inn | Kasaba Hanı | dayan | haritada hazır | oynar | 3 |
| Hanın kasasını kurtar / Save the inn's strongbox | Kasaba Hanı | eşyayı al | yeni | oynar | 2 |
| Tapınağın bağış sandığı / The temple’s offering chest | Demirci ve Tapınak | eşyayı al | haritada hazır | oynar | 3 |
| Demirciyi 6 tur savun / Defend the smithy for 6 rounds | Demirci ve Tapınak | dayan | yeni | oynar | 2 |
| Pazarı kurtar / Save the market | Şehir Meydanı | masumu koru | haritada hazır | ⚠ emin değilim | 3 |
| Meydanı aş / Cross the square | Şehir Meydanı | bir yere ulaş | yeni | oynar | 3 |
| Saraya ulaş / Reach the palace | Saray Avlusu | bir yere ulaş | haritada hazır | oynar | 1 |

## Deniz

Savaş sırası: Güverte → Açık Deniz → Ada (final).

| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |
|---|---|---|---|---|---|---|
| 1–4 | Kolay | **Kıyı Hayvanları** / Shore Animals | Hayvanlar | 1. *Güverte*: Crab, 7 Giant Crab<br>2. *Açık Deniz*: Seahorse, 2 Octopus, Piranha, 3 Giant Seahorse<br>3. *Ada*: Giant Octopus, 7 Giant Crab | Giant Octopus | 2. savaş: Akıntıyı aş ⚠ |
| 1–4 | Normal | **Deniz Hayvanları** / Sea Beasts | Füzyon hayvanları | 1. *Güverte*: Kapibara Kaplumbağa, 3 Olm Müren, Batak Ağzı<br>2. *Açık Deniz*: Fener Yunusu, 2 Kollu Denizatı, Batak Ağzı, 4 Yüzgeçli Timsah<br>3. *Ada*: 3 Mors Yak, 3 Papağan Müren | 3 Mors Yak | 1. savaş: Ambardaki sandığı al |
| 1–4 | Zor | **Sahuagin Baskını** / Sahuagin Raid | Deniz halkı | 1. *Güverte*: 8 Sahuagin Warrior<br>2. *Açık Deniz*: 3 Merfolk Skirmisher, 3 Merrow, Reef Shark<br>3. *Ada*: 3 Merrow, 5 Sahuagin Warrior | 3 Merrow | 1. savaş: Güverteyi 6 tur tut |
| 1–4 | Kâbus | **Korsan Kaptan** / Pirate Captain | Korsanlar | 1. *Güverte*: Pirate, 3 Bandit, 3 Bandit Captain, Tough<br>2. *Açık Deniz*: 2 Reef Shark, Swarm of Piranhas, 3 Hunter Shark, 2 Merrow<br>3. *Ada*: Pirate Captain, 7 Pirate | Pirate Captain | 1. savaş: Karşı güverteyi ele geçir |
| 5–8 | Kolay | **Köpekbalığı Suları** / Shark Waters | Deniz canavarları | 1. *Güverte*: Sahuagin Warrior, Giant Crocodile<br>2. *Açık Deniz*: 2 Reef Shark, Hunter Shark, 3 Killer Whale<br>3. *Ada*: 2 Giant Shark | 2 Giant Shark | 2. savaş: Yardım gelene dek dayan (6 tur) ⚠ |
| 5–8 | Normal | **Tunç Ejder Yuvası** / Bronze Dragon Nest | Ejderha ve soyu | 1. *Güverte*: 2 Bronze Dragon Wyrmling, Half-Dragon<br>2. *Açık Deniz*: 2 Bronze Dragon Wyrmling, 2 Plesiosaurus, 2 Water Elemental<br>3. *Ada*: Young Bronze Dragon, 5 Bronze Dragon Wyrmling | Young Bronze Dragon | 2. savaş: Batık sandığı çıkar ⚠ |
| 5–8 | Zor | **Boğulmuş Tayfa** / Drowned Crew | Ölüsüzler | 1. *Güverte*: Ghoul, Ghast, 4 Wight<br>2. *Açık Deniz*: 3 Specter, 2 Will-o’-Wisp, Boğulmuş Tayfa<br>3. *Ada*: 2 Boğulmuş Tayfa | 2 Boğulmuş Tayfa | 1. savaş: Güverteyi 6 tur tut |
| 5–8 | Kâbus | **Aboleth Suları** / Aboleth Waters | Sapkınlar | 1. *Güverte*: 4 Chuul, Gibbering Mouther, Sea Hag<br>2. *Açık Deniz*: 4 Chuul, Sahuagin Warrior, Aboleth<br>3. *Ada*: 2 Aboleth, 3 Chuul | 2 Aboleth | 2. savaş: Batık sandığı çıkar ⚠ |
| 9–12 | Kolay | **Su Elementalleri** / Water Elementals | Elementaller | 1. *Güverte*: 3 Steam Mephit, 2 Water Elemental<br>2. *Açık Deniz*: 2 Steam Mephit, 3 Water Elemental, Merfolk Skirmisher<br>3. *Ada*: 4 Water Elemental | 4 Water Elemental | 2. savaş: Akıntıyı aş ⚠ |
| 9–12 | Normal | **Gemi Kurdu** / Hullworm | Solucanlar | 1. *Güverte*: Hydra, 2 Giant Constrictor Snake<br>2. *Açık Deniz*: Hydra, 4 Merrow, Kapan Çene<br>3. *Ada*: Gemi Kurdu | Gemi Kurdu | 1. savaş: Ambardaki sandığı al |
| 9–12 | Zor | **Girdap Ağzı** / Maelstrom Maw | Deniz canavarları | 1. *Güverte*: 3 Chuul, 2 Kapan Çene, Plesiosaurus<br>2. *Açık Deniz*: Archelon, 4 Kapan Çene, Hippopotamus<br>3. *Ada*: Girdap Ağzı | Girdap Ağzı | 2. savaş: Yardım gelene dek dayan (6 tur) ⚠ |
| 9–12 | Kâbus | **Fırtına Devleri** / Storm Giants | Devler | 1. *Güverte*: 2 Cloud Giant, Water Elemental<br>2. *Açık Deniz*: Cloud Giant, 2 Water Elemental, Storm Giant<br>3. *Ada*: 2 Storm Giant | 2 Storm Giant | 1. savaş: Karşı güverteyi ele geçir |
| 13–16 | Kolay | **Fırtına Cinleri** / Storm Djinn | Elementaller | 1. *Güverte*: 3 Air Elemental, Invisible Stalker<br>2. *Açık Deniz*: Air Elemental, 2 Invisible Stalker, Djinni<br>3. *Ada*: 2 Djinni, 2 Air Elemental | 2 Djinni + 2 Air Elemental | 1. savaş: Güverteyi 6 tur tut |
| 13–16 | Normal | **Hayalet Gemi** / Ghost Ship | Hayaletler | 1. *Güverte*: 3 Wraith, 2 Will-o’-Wisp, Boğulmuş Tayfa<br>2. *Açık Deniz*: Ghost, Wraith, 3 Boğulmuş Tayfa<br>3. *Ada*: 2 Vampire | 2 Vampire | 1. savaş: Karşı güverteyi ele geçir |
| 13–16 | Zor | **Ejder Kaplumbağa** / Dragon Turtle | Sürüngenler | 1. *Güverte*: Archelon, 2 Hydra, 2 Giant Crocodile<br>2. *Açık Deniz*: 3 Hydra, Gemi Kurdu<br>3. *Ada*: Dragon Turtle, 4 Archelon | Dragon Turtle | 2. savaş: Akıntıyı aş ⚠ |
| 13–16 | Kâbus | **Kraken** / Kraken | Kraken | 1. *Güverte*: 2 Storm Giant, Water Elemental<br>2. *Açık Deniz*: Gemi Kurdu, Storm Giant, 3 Aboleth<br>3. *Ada*: Kraken | Kraken | 1. savaş: Barut fıçısını patlat ⚠ |
| 17–20 | Kolay | **Kadim Tunç** / Ancient Bronze | Ejderha ve soyu | 1. *Güverte*: Adult Bronze Dragon<br>2. *Açık Deniz*: Young Gold Dragon, Dragon Turtle<br>3. *Ada*: Ancient Bronze Dragon | Ancient Bronze Dragon | 1. savaş: Barut fıçısını patlat ⚠ |
| 17–20 | Normal | **Deniz Meleği** / Angel of Sea | Melekler | 1. *Güverte*: Guardian Naga, Deva, 3 Unicorn<br>2. *Açık Deniz*: Guardian Naga, Deva, Sphinx of Valor<br>3. *Ada*: Mutedil, Couatl, Sphinx of Lore, Planetar | Mutedil (öneri) | 2. savaş: Yardım gelene dek dayan (6 tur) ⚠ |
| 17–20 | Zor | **Şehvet İblisi** / Demon of Lust | İblisler | 1. *Güverte*: 3 Succubus, Marilith, Chain Devil<br>2. *Açık Deniz*: 2 Incubus, 4 Erinyes<br>3. *Ada*: Fettan, Chain Devil, Erinyes, Balor, Harpy | Fettan (öneri) | 1. savaş: Ambardaki sandığı al |
| 17–20 | Kâbus | **Kâbus Denizi** / Nightmare Sea | Kâbus | 1. *Güverte*: Ocean-Nightmare<br>2. *Açık Deniz*: Ocean-Nightmare (Open Sea)<br>3. *Ada*: Titan of Nightmare | Titan of Nightmare ☠ | — |

Görevler (Deniz):

| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |
|---|---|---|---|---|---|
| Karşı güverteyi ele geçir / Take the far deck | Güverte | bir yere ulaş | haritada hazır | oynar | 3 |
| Güverteyi 6 tur tut / Hold the deck for 6 rounds | Güverte | dayan | yeni | oynar | 3 |
| Ambardaki sandığı al / Take the chest from the hold | Güverte | eşyayı al | yeni | oynar | 3 |
| Barut fıçısını patlat / Blow up the powder keg | Güverte | yok et | yeni | ⚠ emin değilim | 2 |
| Yardım gelene dek dayan (6 tur) / Hold until help arrives (6 rounds) | Açık Deniz | dayan | yeni | ⚠ emin değilim | 3 |
| Akıntıyı aş / Cross the current | Açık Deniz | bir yere ulaş | yeni | ⚠ emin değilim | 3 |
| Batık sandığı çıkar / Recover the sunken chest | Açık Deniz | eşyayı al | yeni | ⚠ emin değilim | 2 |

## Kapsam raporu

- Akın: 200, savaş: 980, yinelenen düşman listesi: 0.
- Gerçek savaş kurulumuyla yerleşimi denenen savaş: 960; yerleşemeyen düşman yok. Açık Deniz'in 20 savaşı denenemedi (haritası hazır değil), kâğıt bosslar denemeye girmedi (hepsi tek kişilik, orta boy).
- Görevli savaş: 213; 79 farklı görev (38 haritada hazır, 41 yeni). ⚠ işaretli görevli savaş: 37.

| Grup | Tabloda | Toplam |
|---|---|---|
| SRD canavarları | 330 | 330 |
| Cuggullar | 36 | 36 |
| Füzyon hayvanları | 46 | 46 |
| Yeni yaratıklar | 35 | 35 |
| Mühür ruhları | 30 | 30 |
| Kadim yaratıklar ve taş ejderhaları | 25 | 29 |
| Çekirdek birimleri | 0 | 2 |
| Kâğıt bosslar (Mora, Tarvok, Hex, 8 iblis, 8 melek) | 19 | 19 |

### Konamayanlar

| Yaratık | Neden |
|---|---|
| Dragon of Hexonia (`dragon-of-hexonia-a`) | Kullanıcı kararı: düşman olarak hiç kullanılmaz (yalnız müttefik). |
| Dragon of Hexonia (`dragon-of-hexonia-b`) | Kullanıcı kararı: düşman olarak hiç kullanılmaz (yalnız müttefik). |
| Ember Egg (`ember-egg`) | Kozmik Anka'nın diriliş yumurtası; savaşta kendisi doğar. |
| Cosmic Phoenix (`kozmik-anka-savas`) | Kozmik Anka'nın savaş kopyası. |
| Çekirdek Kulu (`cekirdek-kulu`) | Yalnız Malek çağırır (Malek Koşusu). |
| Çekirdek Yankısı (`cekirdek-yankisi`) | Yalnız Malek çağırır (Malek Koşusu). |
| Malek (yedi hâli) | Yalnız Malek Koşusu'nda. |

### Betiğin notları

- Buzul 17–20 Kolay: final Açık Buzul haritasında (biyomun finali Buz Tapınağı).
- Şehir 5–8 Zor: final Kasaba Hanı haritasında (biyomun finali Saray Avlusu).
- Deniz 17–20 Kâbus: ilk iki savaş eşit güçte (kullanıcının verdiği sıra).
- Deniz 17–20 Kâbus: görevli savaş yok, çünkü üç savaşı da boss.

## Özgün bossların yeri

| Biyom | Kullanıcının kararı | Öneri |
|---|---|---|
| Orman | Boynuzlu Avcı; Yürüyen Koru; Kemik Bekçisi; Yâr-ı Kadim; Deltazar | Göl Atı; Sporoth, Spore Moth; Armağan; Hasid |
| Buzul | Efsunbağa; Buz Altı Kapanı; Yeti | Frossgarm, Blizzard Wolf; Duru; Atalet; Kozmik Anka |
| Dağ | Lanetli Gladyatör; Dağezen Tarvok | Dikenli Kaplan; Voltallion, Thunder Stallion; Yavuz; Gammazar |
| Bataklık | Sülük Anası; Batak Yayını | Yosun Devi; Hydraxe, Sulphur Hydra; Candan; Semiz; Alphazar |
| Çöl | Gonca-i Bükrek; Bükrek Yavrusu; Lanetli Kral; Zincirli Heykel | Nazire; Gongar, Bell Shell Brute; Rafet; Cebin |
| Yeraltı | Zulmet; Kemik Yılanı | Cerbones, Crematorium; Yalın; Haris; Omegazar |
| Volkan | Kül Sürüngeni | Galathar, Lion of Hell; Mahir; Gazab; Tutsak Ejderha |
| Kale | Taht-ı Yağma; Lanetli Yemin Bozan | Korkuluk; Kongark, Tyrant of the Void; Hodbin; Hex, Princeps Tenebrarum |
| Şehir | Koro-yı Nisyan; Lanetli Kadı; Lanetli Cellat; Lanetli Zindancı; Mora Bölüğü; Han-ı Yağma | Mirage, Life Stealer; Lightaur, Celestial Bull; Al-İha Mora; Sigmazar |
| Deniz | Girdap Ağzı; Gemi Kurdu; Boğulmuş Tayfa; Ocean-Nightmare; Ocean-Nightmare (Open Sea); Titan of Nightmare | Mutedil; Fettan |

Bu tablodaki bosslardan bazıları başka bir akında yardımcı olarak da geçer: Lanetli Gladyatör Şehir'de, lanetliler Kale'de Hex'in maiyetinde, Kemik Yılan Çöl'de. Ork Borucu Orman'da, Korkuluk Kale'den başka Bataklık'ta, Nazire Çöl'den başka Kale ve Şehir'de yardımcıdır.

## Onaydan sonra gereken işler

1. **Açık Deniz haritası oynanabilir değil.** Izgarası ertelendi, beş kural parçası yapılmadı (`ACIK-DENIZ-DURUM.md`). Deniz'in 20 akınının 2. savaşı ona bağlı.
2. Su canlıları: otomatik yerleşim, yalnız yüzebilen yaratığı da karaya koyabiliyor (Ada, Güverte, Mielikki Gölü, Kütük Adaları'nda ölçüldü). Suya yerleştirme gerekir.
3. Ocean-Nightmare Güverte'ye sığıyor, ama harita seçicinin Gargantuan süzgeci gemiyi reddediyor; bu savaş için istisna gerekir.
4. Görev başarısızlığı: motor bunu bugün savaş yenilgisi sayıyor. "Parti ayaktaysa akın sürer, ödül düşer" kuralı koşu katmanında yazılacak; motor değişmez.
5. Yeni görevlerin yeri (altıgenler, sandık, fıçı) haritanın kendi hedef kaydına eklenecek; ikinci bir liste açılmayacak. Yeni hedef türü gerekmiyor.
6. Masum koruma görevleri (Han İçi, Şehir Meydanı) için Akın savaş kurulumunun masumları da yerleştirmesi gerekir.
7. Kâğıt bossların Akın düşman listesinden kurulması (Malek Koşusu'ndaki yolla).
8. Kâbus zorluğu, Kale / Şehir / Deniz biyomları, iki akındaki final haritası değişimi (Betiğin notları).
9. Denge ölçümü (`npm run sim:akin`). Liste bandın tek seviyesine göre kurulduğu için en çok 1–4 bandında 1. seviye parti zorlanır.
