# ALT-AD-DENETIM: alt sınıf adlarının denetimi (2026-12-19)

Kaynak: `icerik/ek-*.json` (108 paket), `data/imza.json` (15 imza), `data/karadul.json` (Karadul) = **124 alt sınıf** (108 + 16 bizim; UC-ALT-SINIF 2026-12-31: + Dans Koleji, Binbir Suret, Glargin;  görevdeki "120 = 108 + 12" Dalgıç eklenmeden önceki sayı). Karşılaştırılan kayıtlar: `icerik-liste.txt`, `data/dungeondex-gorsel-esleme.json` `ad`, `data/jeton-hucre-sirasi.json` ve `scripts/toplu-kesim.py` hücre etiketleri, `scripts/lib/srd12-paket.ts` `AD_TR`, telif temizliği öncesi liste (`git show 77fe3e693^:icerik-liste.txt`) ve kimlikten çıkarılan ad. Betik yalnız okur; kimlikler, kayıtlar ve kural sürümü değişmedi.

## Bulgu

"Hat Bekçisi" bir yazım hatası değil: 2026-11-21 "Alt sınıf ad temizliği (telif)" commit'inde (`77fe3e693`) 26 paket alt sınıfının adı birlikte değişti, 2026-12-05 avukat onayı (ICERIK-DEPOYA) yeni adlarla olan paketi kapsıyor. Kullanıcı kararı (2026-12-19): yalnız `capkin-kavalye` "Çapkın Kavalye"ye döner, öbürleri aynı kalır. Aynı commit'te 23 paket adı (`icerik-liste.txt`) ve SRD tarafında `AD_TR`'deki `life-domain`, `oath-of-devotion` değişti; 24'ü aşağıdaki tabloda.

## Düzeltilenler

| Kimlik | Eski | Yeni | Yer |
|---|---|---|---|
| `capkin-kavalye` | Hat Bekçisi / Line Keeper | Çapkın Kavalye / Dashing Gallant | `icerik/ek-fighter.json`, `icerik-liste.txt`, `data/dungeondex-gorsel-esleme.json`, `data/jeton-hucre-sirasi.json`, `scripts/toplu-kesim.py`, `harita/belgeler/PAKET-HATA-TARAMA.md` |
| `samuray` | Ronin (`icerik-liste.txt`) | Yeniçeri | paket adı KANCA-122'den beri Yeniçeri; liste eskide kalmıştı |
| `path-of-the-berserker` | Çılgın Savaşçı (hücre etiketi) | Berserker | `data/jeton-hucre-sirasi.json`, `scripts/toplu-kesim.py` |
| `college-of-lore` | Bilgi (hücre etiketi) | Kadim Bilgi | aynı iki dosya |
| `warrior-of-the-open-hand` | Açık El (hücre etiketi) | Sadelik | aynı iki dosya |
| `oath-of-devotion` | Bağlılık (hücre etiketi) | Sadakat | aynı iki dosya |
| `draconic-sorcery` | Ejderha Büyücülüğü (hücre etiketi) | Pulkanat | aynı iki dosya |

Hücre etiketleri yalnız kesim aracının etiketi (sınıfın ekler olmadan kısa adı); hücre kodu, sayı ve sıra aynı. `capkin-kavalye` İngilizce adı "Dashing Gallant" bu görevde seçildi (telif temizliği öncesi İngilizce ad kayıtta yok; "Cavalier" bir yayıncı alt sınıf adı olduğu için kullanılmadı). Kullanıcı değiştirebilir.

Bilerek dokunulmayan: `DECISIONS.md` geçmiş girdileri (ICERIK-DEPOYA-AL satırında "Hat Bekçisi" geçer; karar kaydı olduğu için yeniden yazılmadı) ve eski tarihli raporlar (`docs/`, `ENVANTER-JETON-VE-BUYU.md`; zaten eski adı yazar).

## Kullanıcı kararına kalanlar (24 alt sınıf: 22 paket + 2 SRD)

Hepsi `77fe3e693` (2026-11-21, telif) ile değişti; şimdiki ad avukat onaylı pakette. Kitapçık adı = temizlik öncesi ad. Değiştirilmedi.

| Sınıf | Kimlik | Şimdiki TR ad | Şimdiki EN ad | Temizlik öncesi ad (kitapçık) | Not |
|---|---|---|---|---|---|
| Barbarian | `vahset-yolu` | Kutsal Hiddet Yolu | Path of Holy Fury | Vahşet Yolu |  |
| Cleric | `aydin-alani` | Aydın Manastırı | Monastery of Illumination | Aydın Alanı |  |
| Cleric | `demirci-alani` | Demirci Manastırı | Monastery of the Smith | Demirci Alanı |  |
| Cleric | `firtina-alani` | Fırtına Manastırı | Monastery of the Storm | Fırtına Alanı |  |
| Cleric | `mezar-alani` | Mezar Manastırı | Monastery of the Grave | Mezar Alanı |  |
| Cleric | `savas-alani` | Savaş Manastırı | Monastery of War | Savaş Alanı |  |
| Cleric | `yakamoz-alani` | Yakamoz Manastırı | Monastery of Seaglow | Yakamoz Alanı |  |
| Fighter | `samuray` | Yeniçeri | Janissary | Samuray | Ronin (77fe3e6) → Yeniçeri (KANCA-122, 2026-12-04) |
| Monk | `astral-disiplini` | Yıldız Ruhu Disiplini | Discipline of the Star Soul | Astral Disiplini |  |
| Monk | `ayyaslik-disiplini` | Diyojen Disiplini | Discipline of Diogenes | Ayyaşlık Disiplini |  |
| Paladin | `antik-yemin` | Antik Töresi | Ancient Code | Antik Yemin |  |
| Paladin | `asi-yemin-bozan` | Asi | Rebel | Asi / Yemin Bozan |  |
| Paladin | `biat-yemini` | Biat Töresi | Code of Allegiance | Biat Yemini |  |
| Paladin | `fetih-yemini` | Fetih Töresi | Code of Conquest | Fetih Yemini |  |
| Paladin | `intikam-yemini` | İntikam Töresi | Code of Retribution | İntikam Yemini |  |
| Paladin | `kefaret-yemini` | Kefaret Töresi | Code of Atonement | Kefaret Yemini |  |
| Paladin | `muhafiz-yemini` | Muhafız Töresi | Code of the Guardian | Muhafız Yemini |  |
| Paladin | `zafer-yemini` | Zafer Töresi | Code of Victory | Zafer Yemini |  |
| Rogue | `kasif` | Öncü | Vanguard | Kaşif |  |
| Rogue | `psisik-hancerler-kirpi` | Psişik Kirpi | Psychic Hedgehog | Psişik Hançerler (Kirpi) |  |
| Rogue | `suikastci` | Sessiz Ecel | Silent Death | Suikastçi |  |
| Wizard | `kilic-sarkisi-ogretisi` | Keskin Ezgi Öğretisi | Keen Melody Doctrine | Kılıç Şarkısı Öğretisi |  |
| Cleric (SRD) | `life-domain` | Yaşam Manastırı | Monastery of Life | Yaşam Alanı | `AD_TR`'de aynı commit |
| Paladin (SRD) | `oath-of-devotion` | Sadakat Töresi | Code of Loyalty | Sadakat Yemini | `AD_TR`'de aynı commit |

## Kimlikten sapan SRD adları (bilgi; değiştirilmedi)

SRD 5.2.1'in 12 alt sınıfı SRD kimliğini taşır, adı kullanıcının kitapçığından (Görev AS2, `AD_TR`). Kimlikten sapmaları beklenen durum.

| Kimlik | Şimdiki TR ad | EN ad | Kaynak |
|---|---|---|---|
| `champion` | Gladyatör | Gladiator | SRD Champion; AS2 kitapçık adı Gladyatör (`scripts/lib/srd12-paket.ts` `AD_TR`, istisna: EN de Gladiator) |
| `warrior-of-the-open-hand` | Sadelik Disiplini | Discipline of Simplicity | SRD Warrior of the Open Hand; kitapçık adı Sadelik Disiplini (`AD_TR`). Hücre etiketi eskiden "Açık El" idi, eşitlendi |
| `oath-of-devotion` | Sadakat Töresi | Code of Loyalty | SRD Oath of Devotion; kitapçık adı Sadakat Töresi (`AD_TR`, telif temizliğinde güncellendi). Hücre etiketi eskiden "Bağlılık" idi, eşitlendi |
| `draconic-sorcery` | Pulkanat | Scalewing | SRD Draconic Sorcery; kitapçık adı Pulkanat (`AD_TR`). Hücre etiketi eskiden "Ejderha Büyücülüğü" idi, eşitlendi |
| `fiend-patron` | Zebani | Hellwarden | SRD Fiend Patron; kitapçık adı Zebani (`AD_TR`), alt ad "İblis Hamisi" kullanıcı kararı (`ALT_AD`, rol satırında). Hücre etiketi "İblis Hamisi" alt ad olduğu için bırakıldı |
| `evoker` | Azap Öğretisi | Torment Doctrine | SRD Evoker; kitapçık adı Azap Öğretisi (`AD_TR`) |

## Bizim alt sınıflarda dikkat çeken (bilgi)

- `imza_hizir` "Hızır Yemini": paket Paladin adları "… Töresi" kalıbında, imza alt sınıfı "Yemini" kalıbında kaldı (telif temizliği yalnız paketi kapsadı). Hata değil; kalıp birliği istenirse kullanıcı kararı.

## Tam liste (124 alt sınıf)

| Sınıf | Kimlik | TR ad | EN ad | Kaynak |
|---|---|---|---|---|
| Barbarian | `path-of-the-berserker` | Berserker Yolu | Path of the Berserker | paket |
| Barbarian | `element-yolu` | Element Yolu | Path of the Elements | paket |
| Barbarian | `imza_geride_kalan` | Geride Kalanın Yolu | Path of the Survivor | imza |
| Barbarian | `heybet-yolu` | Heybet Yolu | Path of Majesty | paket |
| Barbarian | `kaos-yolu` | Kaos Yolu | Path of Chaos | paket |
| Barbarian | `vahset-yolu` | Kutsal Hiddet Yolu | Path of Holy Fury | paket |
| Barbarian | `varis-yolu` | Varis Yolu | Path of the Heir | paket |
| Barbarian | `ilkelligin-yolu` | İlkelliğin Yolu | Path of Primitiveness | paket |
| Barbarian | `saman-yolu` | Şaman Yolu | Path of the Shaman | paket |
| Bard | `akrobat-koleji` | Akrobat Koleji | College of the Acrobat | paket |
| Bard | `arzu-koleji` | Arzu Koleji | College of Desire | paket |
| Bard | `agit-koleji` | Ağıt Koleji | College of Lament | paket |
| Bard | `harp-koleji` | Harp Koleji | College of War | paket |
| Bard | `hatip-koleji` | Hatip Koleji | College of the Orator | paket |
| Bard | `islik-koleji` | Islık Koleji | College of the Whistle | paket |
| Bard | `college-of-lore` | Kadim Bilgi Koleji | College of Ancient Lore | paket |
| Bard | `varolus-koleji` | Varoluş Koleji | College of Existence | paket |
| Bard | `imza_sair` | Şair Koleji | College of Poets | imza |
| Bard | `imza_dans` | Dans Koleji | College of the Whirl | imza |
| Cleric | `aydin-alani` | Aydın Manastırı | Monastery of Illumination | paket |
| Cleric | `imza_birlik` | Birlik Manastırı | Unity Monastery | imza |
| Cleric | `demirci-alani` | Demirci Manastırı | Monastery of the Smith | paket |
| Cleric | `firtina-alani` | Fırtına Manastırı | Monastery of the Storm | paket |
| Cleric | `mezar-alani` | Mezar Manastırı | Monastery of the Grave | paket |
| Cleric | `savas-alani` | Savaş Manastırı | Monastery of War | paket |
| Cleric | `yakamoz-alani` | Yakamoz Manastırı | Monastery of Seaglow | paket |
| Cleric | `life-domain` | Yaşam Manastırı | Monastery of Life | paket |
| Druid | `anka-cemberi` | Anka Çemberi | Circle of the Phoenix | paket |
| Druid | `element-cemberi` | Element Çemberi | Circle of the Elements | paket |
| Druid | `feza-cemberi` | Feza Çemberi | Circle of the Cosmos | paket |
| Druid | `karadul-cemberi` | Karadul Çemberi | Circle of the Black Widow | karadul |
| Druid | `circle-of-the-land` | Toprak Çemberi | Circle of the Land | paket |
| Druid | `uyku-cemberi` | Uyku Çemberi | Circle of Sleep | paket |
| Druid | `cagri-cemberi` | Çağrı Çemberi | Circle of the Call | paket |
| Druid | `curuyus-cemberi` | Çürüyüş Çemberi | Circle of Decay | paket |
| Fighter | `champion` | Gladyatör | Gladiator | paket |
| Fighter | `hissi-kablel` | Hissi Kablel | Premonition | paket |
| Fighter | `hokkabaz` | Hokkabaz | Trickster | paket |
| Fighter | `ninja` | Ninja | Ninja | paket |
| Fighter | `pehlivan` | Pehlivan | Wrestler | paket |
| Fighter | `sancaktar` | Sancaktar | Standard-Bearer | paket |
| Fighter | `samuray` | Yeniçeri | Janissary | paket |
| Fighter | `capkin-kavalye` | Çapkın Kavalye | Dashing Gallant | paket |
| Fighter | `cift-dikis` | Çift Dikiş | Double Stitch | paket |
| Fighter | `imza_imparator` | İmparator | Emperor | imza |
| Fighter | `sahin-gozlu` | Şahin Gözlü | Hawk-Eyed | paket |
| Monk | `azizlik-disiplini` | Azizlik Disiplini | Discipline of Sainthood | paket |
| Monk | `ayyaslik-disiplini` | Diyojen Disiplini | Discipline of Diogenes | paket |
| Monk | `ejderha-disiplini` | Ejderha Disiplini | Discipline of the Dragon | paket |
| Monk | `element-disiplini` | Element Disiplini | Discipline of the Elements | paket |
| Monk | `isik-disiplini` | Işık Disiplini | Discipline of Light | paket |
| Monk | `karanlik-disiplini` | Karanlık Disiplini | Discipline of Darkness | paket |
| Monk | `keskinlik-disiplini` | Keskinlik Disiplini | Discipline of Sharpness | paket |
| Monk | `warrior-of-the-open-hand` | Sadelik Disiplini | Discipline of Simplicity | paket |
| Monk | `imza_bilge` | Yaşlı Bilge Disiplini | Elder Sage Discipline | imza |
| Monk | `astral-disiplini` | Yıldız Ruhu Disiplini | Discipline of the Star Soul | paket |
| Monk | `olumsuzluk-disiplini` | Ölümsüzlük Disiplini | Discipline of Immortality | paket |
| Paladin | `antik-yemin` | Antik Töresi | Ancient Code | paket |
| Paladin | `asi-yemin-bozan` | Asi | Rebel | paket |
| Paladin | `biat-yemini` | Biat Töresi | Code of Allegiance | paket |
| Paladin | `fetih-yemini` | Fetih Töresi | Code of Conquest | paket |
| Paladin | `imza_hizir` | Hızır Yemini | Oath of Hızır | imza |
| Paladin | `kefaret-yemini` | Kefaret Töresi | Code of Atonement | paket |
| Paladin | `muhafiz-yemini` | Muhafız Töresi | Code of the Guardian | paket |
| Paladin | `oath-of-devotion` | Sadakat Töresi | Code of Loyalty | paket |
| Paladin | `zafer-yemini` | Zafer Töresi | Code of Victory | paket |
| Paladin | `intikam-yemini` | İntikam Töresi | Code of Retribution | paket |
| Ranger | `avare` | Avare | Vagabond | paket |
| Ranger | `hunter` | Avcı | Hunter | paket |
| Ranger | `imza_ciftci` | Cuggul Korucusu | Cuggul Warden | imza |
| Ranger | `imza_dalgic` | Dalgıç | Diver | imza |
| Ranger | `ejder-muhafizi` | Ejder Muhafızı | Dragon Guardian | paket |
| Ranger | `kovanci` | Kovancı | Beekeeper | paket |
| Ranger | `seyyah` | Seyyah | Wayfarer | paket |
| Ranger | `coban` | Çoban | Shepherd | paket |
| Ranger | `ibliskiran` | İbliskıran | Fiendbreaker | paket |
| Ranger | `izci` | İzci | Scout | paket |
| Rogue | `dedektif` | Dedektif | Detective | paket |
| Rogue | `thief` | Hırsız | Thief | paket |
| Rogue | `kamufle` | Kamufle | Camouflaged | paket |
| Rogue | `psisik-hancerler-kirpi` | Psişik Kirpi | Psychic Hedgehog | paket |
| Rogue | `suikastci` | Sessiz Ecel | Silent Death | paket |
| Rogue | `silahsor` | Silahşör | Duelist | paket |
| Rogue | `taktisyen` | Taktisyen | Tactician | paket |
| Rogue | `kasif` | Öncü | Vanguard | paket |
| Rogue | `illuzyonist` | İllüzyonist | Illusionist | paket |
| Rogue | `imza_infazci` | İnfazcı | Vigilante | imza |
| Sorcerer | `alevbaz` | Alevbaz | Pyromancer | paket |
| Sorcerer | `ceren-urperten` | Ceren Ürperten | Gazelle Shiverer | paket |
| Sorcerer | `imza_dunganga` | Dunganga | Dunganga | imza |
| Sorcerer | `lanetli` | Lanetli | The Cursed | paket |
| Sorcerer | `otonom-evren` | Otonom Evren | Autonomous Universe | paket |
| Sorcerer | `paratoner` | Paratoner | Lightning Rod | paket |
| Sorcerer | `draconic-sorcery` | Pulkanat | Scalewing | paket |
| Sorcerer | `titan-kani` | Titan Kanı | Titan Blood | paket |
| Sorcerer | `ilahi-kan` | İlahi Kan | Divine Blood | paket |
| Warlock | `imza_astrolog` | Astrolog | Astrologer | imza |
| Warlock | `imza_binbir_suret` | Binbir Suret | Thousand Faces | imza |
| Warlock | `imza_glargin` | Glargin | de Glargin | imza |
| Warlock | `cin` | Cin | Djinn | paket |
| Warlock | `gulyabani` | Gulyabani | Ghoul | paket |
| Warlock | `hortlak` | Hortlak | Revenant | paket |
| Warlock | `kargisci` | Kargışçı | Curser | paket |
| Warlock | `kraken` | Kraken | Kraken | paket |
| Warlock | `melek` | Melek | Angel | paket |
| Warlock | `muhterem` | Muhterem | The Venerable | paket |
| Warlock | `paradoks` | Paradoks | Paradox | paket |
| Warlock | `ruhsar` | Ruhsar | Soul Like | paket |
| Warlock | `fiend-patron` | Zebani | Hellwarden | paket |
| Wizard | `aldatma-ogretisi` | Aldatma Öğretisi | Deception Doctrine | paket |
| Wizard | `anka-ogretisi` | Anka Öğretisi | Phoenix Doctrine | paket |
| Wizard | `evoker` | Azap Öğretisi | Torment Doctrine | paket |
| Wizard | `diriltme-ogretisi` | Diriltme Öğretisi | Resurrection Doctrine | paket |
| Wizard | `imza_harita` | Harita Öğretisi | Doctrine of the Map | imza |
| Wizard | `harp-ogretisi` | Harp Öğretisi | War Doctrine | paket |
| Wizard | `hattat-ogretisi` | Hattat Öğretisi | Calligrapher Doctrine | paket |
| Wizard | `kehanet-ogretisi` | Kehanet Öğretisi | Prophecy Doctrine | paket |
| Wizard | `kilic-sarkisi-ogretisi` | Keskin Ezgi Öğretisi | Keen Melody Doctrine | paket |
| Wizard | `serap-ogretisi` | Serap Öğretisi | Mirage Doctrine | paket |
| Wizard | `simya-ogretisi` | Simya Öğretisi | Alchemy Doctrine | paket |
| Wizard | `siginak-ogretisi` | Sığınak Öğretisi | Shelter Doctrine | paket |
| Wizard | `tezahur-ogretisi` | Tezahür Öğretisi | Manifestation Doctrine | paket |
| Wizard | `uzay-bukme-ogretisi` | Uzay Bükme Öğretisi | Space-Bending Doctrine | paket |
| Wizard | `zamanalti-ogretisi` | Zamanaltı Öğretisi | Undertime Doctrine | paket |
