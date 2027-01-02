# Görsel envanter (oyun + Dungeondex vitrini)

`npm run dd-gorsel` üretir (`scripts/dungeondex-gorsel-esleme.ts`, kurallar `scripts/lib/gorsel-envanter.ts`, bu metin `scripts/lib/gorsel-belge.ts`); elle düzenlenmez. Aynı çalıştırma `data/dungeondex-gorsel-esleme.json` (vitrin eşlemesi) ve `harita/belgeler/GORSEL-EKSIK.csv` (eksik listesi) yazar. Salt okuma: oyun kodu, veri ve görseller değişmez. Galeri: geliştirme sunucusunda `#galeri` (Ayarlar ▸ Gelişmiş ▸ Geliştirici).

**Durum ölçütü (her kategoride aynı):** **var** = kayda özel görsel oyunda gerçekten çiziliyor; **genel** = görsel var ama paylaşılan/aile görseli (başka kayıtlarla aynı efekt, aynı çözülmüş jeton görüntüsü, yalnız durum döngüsü/rozet/ikon); **yedek** = görsel yok, kartta ortak çerçeve + kategori glifi (`yedekler` tablosu). Sayılar betiğin çalıştığı ortamdan; bulutta `icerik/` yok (alt sınıf içeriği fikstürden).

## Özet

| Kategori | Kayıt | Var | Genel | Yedek | Kaynak (eşlemede) |
|---|---|---|---|---|---|
| Büyü | 339 | 223 | 8 | 108 | efekt 230, ikon 1, yedek 108 |
| Eşya | 1127 | 1127 | 0 | 0 | ikon 1127 |
| Canavar | 568 | 568 | 0 | 0 | jeton 568 |
| Tür | 10 | 10 | 0 | 0 | jeton 10 |
| Alt soy | 41 | 34 | 7 | 0 | jeton 41 |
| Sınıf | 12 | 12 | 0 | 0 | jeton 12 |
| Alt sınıf | 124 | 124 | 0 | 0 | jeton 124 |
| Eldritch Invocation | 28 | 0 | 0 | 28 | yedek 28 |
| Metamagic | 10 | 0 | 0 | 10 | yedek 10 |
| Feat | 17 | 0 | 0 | 17 | yedek 17 |
| Geçmiş | 18 | 0 | 0 | 18 | yedek 18 |
| Durum | 15 | 15 | 0 | 0 | efekt 8, ikon 7 |
| Yüzey | 10 | 10 | 0 | 0 | efekt 10 |
| Harita nesnesi | 34 | 34 | 0 | 0 | efekt 34 |
| Büyü alanı (savaşta) | 36 | 36 | 0 | 0 | efekt 36 |
| Zar teması | 80 | 80 | 0 | 0 | ikon 80 |
| **Toplam** | **2469** | **2273** | **15** | **181** | |

Dungeondex denetimi: Dungeondex'in 2278 kaydının hepsi eşlemede, her `ref` çözülüyor (public/ dosyası ya da `yedekler` anahtarı): sorun 0. CSV 116 satır.

## Eksik ve düzeltilecek

Büyükten küçüğe (kayıt sayısı × oyuncunun gördüğü yer). Görsel eksikleri yalnız listede (üretim Gemini işi); kodla çözülenler en altta.

| # | Eksik | Kayıt | Etki | Çözüm |
|---|---|---|---|---|
| 1 | Eşya ikonu | 1127/1127 yok | Hiçbir ekranda eşya ikonu yok (bkz. h): oluşturucu, karakter kâğıdı, savaş Eşya menüsü, Dungeondex, dükkân yalnız ad | Gemini: `public/esya/<kimlik>.webp` (öncelik: 319 sihirli eşya; nadirlik rengi çerçevede). Ara çözüm: tür glifi + nadirlik çerçevesi (eşlemede hazır) |
| 2 | Büyü kart görseli (savaş dışı) | 108 savaş dışı + 0 savaşta görselsiz | Dungeondex büyü kartında görsel yok; savaşta görsel üretmeyen 0 büyü () | Gemini: `public/buyu/<kimlik>.webp` kart ikonu; ara çözüm okul glifi |
| 3 | Harita nesnesi sprite'ı | 0/34 emoji | Haritada nesne emoji (yazı tipine göre değişir, telefonda farklı görünür) | Gemini: `assets-ham/sprite/nesne-<ad>.png` → `npm run sprite-ice` |
| 4 | Zar temaları | 80 tanımlı, 80 setli; 0 Alignment seti yok; 100 hedefine 20 tema tanımsız | Alignment zarları klasik görselle (3D renkleri farklı) | Gemini: 9 Alignment seti + 20 yeni tema (bkz. e) |
| 5 | Büyüye özel efekt (genel efektli savaş büyüsü) | 4 | Savaşta aile efekti oynuyor (ör. `darbe-buyu`, `alan-psisik`, durum döngüsü); oyun çalışır, ayırt edicilik düşük | İsteğe bağlı: `efekt-<kimlik>` hücreleri (E-serisi sayfa) |
| 6 | Ejderha yaş görselleri | 0 canavar (10 renk × 4 yaş) aynı çözülmüş görüntü | Yaş farkı yalnız boyla görünür | Gemini: 30 yeni çizim (young/adult/ancient), dosya adı aynı kalır |
| 7 | Kalıcı büyü alanı dokusu | 0 renkli altıgen + 0 varsayılan aura |  | Gemini: zemin hücresi (`efekt-zemin-<kimlik>`) |
| 8 | Mobil okunabilirlik | — | 390×844 dikeyde jeton ≈ 21 px, rozet ≈ 7 px (bkz. f) | Kod/tasarım: dar ekranda yakınlaştırma ya da rozet ölçeği (bu görevde değiştirilmedi) |
| 9 | Yüzey `warning` | 1 | Çığ uyarı yüzeyi renkli altıgen | Gemini: `yuzey-warning-1` |

**Kayda özel resim GEREKMEYENLER** (ortak çerçeve + kategori glifi yeterli; CSV'ye girmez): feat 17, geçmiş 18, Eldritch Invocation 28, Metamagic 10, sınıf özelliği satırı 185 (bkz. g). Bilinçli "orijinal" alt soy görünümleri de eksik sayılmaz.

**Bu görevde kodla çözülen:** `data/dungeondex-gorsel-esleme.json` `yedekler` tablosu (eşya türü, büyü okulu, feat kategorisi, geçmiş, Invocation, Metamagic, eylem türü, hasar türü, nesne, alan, zar: tek kaynak, galeri ve vitrin aynı glifi çizer) ve `nadirlikRenkleri` (oluşturucunun kenar şeridiyle aynı). Oyun ekranlarında eşleme/efekt/boyut kodu değişmedi: aşağıda yanlış eşleşmiş efekt bulunmadı (ödünç renkler bilinçli), boyut oranı ve rozet ölçeği tasarım kararı (öneri f).

## (a) Büyüler (339)

Yöntem: her büyü açık bir 21×11 haritada gerçek `cast_spell` komutuyla dökülür (E2 doğrulayıcısının hedefleme denemeleri: hedef, altıgen, dost, kendi, çoklu nokta; gerekirse sürdürme/verilen nefes), çıkan olaylar `fxShots`, sonraki durum `groundFx`, alan dokusu (`sprite-esleme.json` `zones`), durum döngüsü (`statusFx`), rozet (`effectIcons`) ve CSS jeton filtresiyle çizime çevrilir (`src/ui/fx/e2Verify.ts` `observeSpell`). Döküm gözlenemeyen (kurulumda ritüel, hedef ağaç) çağırma/ışınlanma büyülerinde `fxPlan` kuralı. Savaş/savaş dışı ayrımı `scripts/lib/buyu-durum.mjs` (BUYU-DURUM.md ile aynı).

| | Toplam | Var (büyüye özel) | Genel | Yedek (görsel yok) |
|---|---|---|---|---|
| Savaşta | 225 | 221 | 4 | 0 |
| Savaş dışı | 114 | 2 | 4 | 108 |

Büyüye özel = çizilen efekt büyünün kendi bağlamasından (`efekt-baglama.json` `buyu`, `zemin`, `duvar`, `auraBuyu`, `etkiHalka`, `cagirRenk` ya da `sprite-esleme.json` `zones["spells:<kimlik>"]`).

**Savaşta genel görselli büyüler (alt türler):**

- aile/paylaşılan sprite (4): `burning-hands`, `cone-of-cold`, `dragons-breath`, `giant-insect`

**Savaşta görselsiz (0):** —. Light ve Continual Flame yalnız ışık katmanında (gece görüşü) görünür; Wish kopyaladığı büyünün efektini oynatır.

**Savaş dışı ama döküldüğünde efekt oynatan (6):** `animal-shapes`, `control-water`, `enhance-ability`, `modify-memory`, `resurrection`, `true-resurrection`.

**Yalnız rozetli (1):** `enhance-ability`. `rozetBuyu`'ya bağlı 17 büyüden 16 tanesi rozetin yanında sprite efekti de oynatıyor (E5 canlandırması ya da koruma satırı).

**Birden çok büyünün paylaştığı efekt** (gözlenen çizimlerde; 42 efekt ≥ 2 büyüde, ilk 20):

| Efekt | Büyü | Büyüler |
|---|---|---|
| `darbe-buyu` | 19 | acid-arrow, arcane-sword, chromatic-orb, conjure-fey, divine-smite, eldritch-blast, fire-bolt, guiding-bolt, magic-missile, poison-spray, produce-flame, ray-of-frost … |
| `donusum-flas` | 7 | alter-self, animal-shapes, blur, mirror-image, polymorph, shapechange, true-polymorph |
| `alan-psisik` | 7 | befuddlement, confusion, dissonant-whispers, mind-spike, phantasmal-force, phantasmal-killer, vicious-mockery |
| `itme-toz` | 7 | forcecage, gust-of-wind, prismatic-wall, thunderwave, wall-of-force, wall-of-ice, wall-of-stone |
| `koruma-kutsama` | 6 | aid, animal-shapes, false-life, polymorph, shapechange, true-polymorph |
| `iyilestir-buyuk` | 6 | conjure-celestial, greater-restoration, resurrection, revivify, spare-the-dying, true-resurrection |
| `run-cember` | 5 | banishment, blink, etherealness, maze, plane-shift |
| `koruma-ruh` | 5 | calm-emotions, feather-fall, fire-shield, protection-from-evil-and-good, summon-dragon |
| `gokten-sutun` | 5 | conjure-celestial, divine-word, flame-strike, moonbeam, sacred-flame |
| `silah-kivilcim` | 5 | divine-smite, ensnaring-strike, searing-smite, shining-smite, true-strike |
| `cagir-portal` | 4 | animate-objects, arcane-hand, conjure-elemental, summon-dragon |
| `kalkan-kure` | 4 | antilife-shell, antimagic-field, globe-of-invulnerability, resilient-sphere |
| `aura:aura-altin` | 4 | aura-of-life, conjure-woodland-beings, holy-aura, spirit-guardians |
| `rozet-hipnoz` | 4 | compulsion, hypnotic-pattern, mass-suggestion, suggestion |
| `iptal-muhur` | 4 | counterspell, dispel-evil-and-good, dispel-magic, remove-curse |
| `hedef-sifa` | 4 | cure-wounds, healing-word, mass-cure-wounds, mass-healing-word |
| `koruma-kalkan` | 4 | haste, shield, shield-of-faith, warding-bond |
| `rozet-buyulenme` | 3 | animal-friendship, charm-monster, charm-person |
| `alan-nekrotik` | 3 | blight, harm, inflict-wounds |
| `mermi-kure` | 3 | chromatic-orb, fire-bolt, produce-flame |

**Yanlış eşleşme denetimi:** hasar türü ile çizilen element sprite'ı (alan/ışın/koni) karşılaştırıldı. Uyuşmayanlar (2) bağlamada bilinçli ödünç: `contagion` necrotic → `alan-zehir`; `eldritch-blast` force → `isin-isik` (hue 230°: renk düzeltilmiş). Zehir ışını sprite'ı yok (Poison Spray asit ışınını, Ray of Sickness nekrotik ışını ödünç alır); düzeltme yeni sprite ister (Gemini), kod değil. E3 tablosu (BUYU-EFEKT-TABLOSU.md) aynı sonucu verir: savaştaki 225 büyünün 223'ü "hazır".

## (b) Eşyalar (449 = 38 silah + 12 zırh + 80 donanım + 319 sihirli eşya)

Eşyanın hiçbir görseli yok: `src/ui/icons.tsx` yalnız ana menünün 10 SVG simgesi (oyna, kullanıcı, zar, durum, ayar, güneş, ay, otomatik, kitap, ses); kaynak ikonları (`public/kaynak/`, 8 adet) sınıf kaynakları için (Ki, ilham…), eşya değil; `sprite-esleme.json` yalnız iki harita nesnesi (fıçılar). Savaş haritasındaki eşya nesneleri (iksir 🧪, değnek 🪄, muska 📿, yüzük 💍, kılıç 🗡) emoji.

| Tür | Kayıt |
|---|---|
| sihirli eşya (nadir) | 314 |
| sihirli eşya (olağandışı) | 301 |
| sihirli eşya (çok nadir) | 165 |
| sihirli eşya (efsanevi) | 140 |
| donanım | 96 |
| silah | 38 |
| sihirli eşya (sıradan) | 37 |
| çalgı | 24 |
| zırh | 12 |

| Tür yedeği (eşleme `ref`) | Glif | Kayıt |
|---|---|---|
| `esya/potion-of-greater-healing.webp` |  | 1 |
| `esya/potion-of-healing.webp` |  | 1 |
| `esya/potion-of-superior-healing.webp` |  | 1 |
| `esya/potion-of-supreme-healing.webp` |  | 1 |
| `esya/acid.webp` |  | 1 |
| `esya/alchemists-fire.webp` |  | 1 |
| `esya/antitoxin.webp` |  | 1 |
| `esya/healers-kit.webp` |  | 1 |
| `esya/holy-water.webp` |  | 1 |
| `esya/amulet-of-health.webp` |  | 1 |
| `esya/bag-of-holding.webp` |  | 1 |
| `esya/belt-of-hill-giant-strength.webp` |  | 1 |
| `esya/boots-of-speed.webp` |  | 1 |
| `esya/bracers-of-defense.webp` |  | 1 |
| `esya/cloak-of-displacement.webp` |  | 1 |
| `esya/cloak-of-protection.webp` |  | 1 |
| `esya/gauntlets-of-ogre-power.webp` |  | 1 |
| `esya/headband-of-intellect.webp` |  | 1 |
| `esya/poisoners-kit.webp` |  | 1 |
| `esya/ring-of-protection.webp` |  | 1 |
| `esya/staff-of-healing.webp` |  | 1 |
| `esya/wand-of-fireballs.webp` |  | 1 |
| `esya/wand-of-magic-missiles.webp` |  | 1 |
| `esya/ammunition.webp` |  | 1 |
| `esya/arcane-focus.webp` |  | 1 |
| `esya/backpack.webp` |  | 1 |
| `esya/ball-bearings.webp` |  | 1 |
| `esya/barrel.webp` |  | 1 |
| `esya/poison-basic.webp` |  | 1 |
| `esya/basket.webp` |  | 1 |
| `esya/bedroll.webp` |  | 1 |
| `esya/bell.webp` |  | 1 |
| `esya/blanket.webp` |  | 1 |
| `esya/block-and-tackle.webp` |  | 1 |
| `esya/book.webp` |  | 1 |
| `esya/bottle-glass.webp` |  | 1 |
| `esya/bucket.webp` |  | 1 |
| `esya/lantern-bullseye.webp` |  | 1 |
| `esya/burglars-pack.webp` |  | 1 |
| `esya/caltrops.webp` |  | 1 |
| `esya/candle.webp` |  | 1 |
| `esya/case-crossbow-bolt.webp` |  | 1 |
| `esya/case-map-or-scroll.webp` |  | 1 |
| `esya/chain.webp` |  | 1 |
| `esya/chest.webp` |  | 1 |
| `esya/climbers-kit.webp` |  | 1 |
| `esya/clothes-fine.webp` |  | 1 |
| `esya/clothes-travelers.webp` |  | 1 |
| `esya/component-pouch.webp` |  | 1 |
| `esya/costume.webp` |  | 1 |
| `esya/crowbar.webp` |  | 1 |
| `esya/diplomats-pack.webp` |  | 1 |
| `esya/druidic-focus.webp` |  | 1 |
| `esya/dungeoneers-pack.webp` |  | 1 |
| `esya/entertainers-pack.webp` |  | 1 |
| `esya/explorers-pack.webp` |  | 1 |
| `esya/flask.webp` |  | 1 |
| `esya/grappling-hook.webp` |  | 1 |
| `esya/holy-symbol.webp` |  | 1 |
| `esya/lantern-hooded.webp` |  | 1 |
| `esya/hunting-trap.webp` |  | 1 |
| `esya/ink.webp` |  | 1 |
| `esya/ink-pen.webp` |  | 1 |
| `esya/jug.webp` |  | 1 |
| `esya/ladder.webp` |  | 1 |
| `esya/lamp.webp` |  | 1 |
| `esya/lock.webp` |  | 1 |
| `esya/magnifying-glass.webp` |  | 1 |
| `esya/manacles.webp` |  | 1 |
| `esya/map.webp` |  | 1 |
| `esya/mirror.webp` |  | 1 |
| `esya/net.webp` |  | 1 |
| `esya/oil.webp` |  | 1 |
| `esya/paper.webp` |  | 1 |
| `esya/parchment.webp` |  | 1 |
| `esya/perfume.webp` |  | 1 |
| `esya/pole.webp` |  | 1 |
| `esya/pot-iron.webp` |  | 1 |
| `esya/pouch.webp` |  | 1 |
| `esya/priests-pack.webp` |  | 1 |
| `esya/quiver.webp` |  | 1 |
| `esya/ram-portable.webp` |  | 1 |
| `esya/rations.webp` |  | 1 |
| `esya/robe.webp` |  | 1 |
| `esya/rope.webp` |  | 1 |
| `esya/sack.webp` |  | 1 |
| `esya/scholars-pack.webp` |  | 1 |
| `esya/shovel.webp` |  | 1 |
| `esya/signal-whistle.webp` |  | 1 |
| `esya/spikes-iron.webp` |  | 1 |
| `esya/spyglass.webp` |  | 1 |
| `esya/string.webp` |  | 1 |
| `esya/tent.webp` |  | 1 |
| `esya/tinderbox.webp` |  | 1 |
| `esya/torch.webp` |  | 1 |
| `esya/vial.webp` |  | 1 |
| `esya/waterskin.webp` |  | 1 |
| `esya/adamantine-armor.webp` |  | 1 |
| `esya/ammunition-of-slaying.webp` |  | 1 |
| `esya/ammunition-1.webp` |  | 1 |
| `esya/ammunition-2.webp` |  | 1 |
| `esya/ammunition-3.webp` |  | 1 |
| `esya/amulet-of-proof-against-detection-and-location.webp` |  | 1 |
| `esya/amulet-of-the-planes.webp` |  | 1 |
| `esya/animated-shield.webp` |  | 1 |
| `esya/apparatus-of-the-crab.webp` |  | 1 |
| `esya/armor-of-invulnerability.webp` |  | 1 |
| `esya/armor-of-resistance-acid.webp` |  | 1 |
| `esya/armor-of-resistance-bludgeoning.webp` |  | 1 |
| `esya/armor-of-resistance-cold.webp` |  | 1 |
| `esya/armor-of-resistance-fire.webp` |  | 1 |
| `esya/armor-of-resistance-force.webp` |  | 1 |
| `esya/armor-of-resistance-lightning.webp` |  | 1 |
| `esya/armor-of-resistance-necrotic.webp` |  | 1 |
| `esya/armor-of-resistance-piercing.webp` |  | 1 |
| `esya/armor-of-resistance-poison.webp` |  | 1 |
| `esya/armor-of-resistance-psychic.webp` |  | 1 |
| `esya/armor-of-resistance-radiant.webp` |  | 1 |
| `esya/armor-of-resistance-slashing.webp` |  | 1 |
| `esya/armor-of-resistance-thunder.webp` |  | 1 |
| `esya/armor-of-vulnerability-bludgeoning.webp` |  | 1 |
| `esya/armor-of-vulnerability-piercing.webp` |  | 1 |
| `esya/armor-of-vulnerability-slashing.webp` |  | 1 |
| `esya/armor-1.webp` |  | 1 |
| `esya/armor-2.webp` |  | 1 |
| `esya/armor-3.webp` |  | 1 |
| `esya/arrow-catching-shield.webp` |  | 1 |
| `esya/bag-of-beans.webp` |  | 1 |
| `esya/bag-of-devouring.webp` |  | 1 |
| `esya/bag-of-tricks.webp` |  | 1 |
| `esya/bead-of-force.webp` |  | 1 |
| `esya/bead-of-nourishment.webp` |  | 1 |
| `esya/belt-of-cloud-giant-strength.webp` |  | 1 |
| `esya/belt-of-dwarvenkind.webp` |  | 1 |
| `esya/belt-of-fire-giant-strength.webp` |  | 1 |
| `esya/belt-of-frost-giant-strength.webp` |  | 1 |
| `esya/belt-of-stone-giant-strength.webp` |  | 1 |
| `esya/belt-of-storm-giant-strength.webp` |  | 1 |
| `esya/berserker-axe.webp` |  | 1 |
| `esya/boots-of-elvenkind.webp` |  | 1 |
| `esya/boots-of-levitation.webp` |  | 1 |
| `esya/boots-of-striding-and-springing.webp` |  | 1 |
| `esya/boots-of-the-winterlands.webp` |  | 1 |
| `esya/bowl-of-commanding-water-elementals.webp` |  | 1 |
| `esya/bracers-of-archery.webp` |  | 1 |
| `esya/brazier-of-commanding-fire-elementals.webp` |  | 1 |
| `esya/brooch-of-shielding.webp` |  | 1 |
| `esya/broom-of-flying.webp` |  | 1 |
| `esya/candle-of-invocation.webp` |  | 1 |
| `esya/cape-of-the-mountebank.webp` |  | 1 |
| `esya/carpet-of-flying.webp` |  | 1 |
| `esya/censer-of-controlling-air-elementals.webp` |  | 1 |
| `esya/chime-of-opening.webp` |  | 1 |
| `esya/circlet-of-blasting.webp` |  | 1 |
| `esya/cloak-of-arachnida.webp` |  | 1 |
| `esya/cloak-of-elvenkind.webp` |  | 1 |
| `esya/cloak-of-invisibility.webp` |  | 1 |
| `esya/cloak-of-the-bat.webp` |  | 1 |
| `esya/cloak-of-the-manta-ray.webp` |  | 1 |
| `esya/crystal-ball.webp` |  | 1 |
| `esya/crystal-ball-of-mind-reading.webp` |  | 1 |
| `esya/crystal-ball-of-telepathy.webp` |  | 1 |
| `esya/crystal-ball-of-true-seeing.webp` |  | 1 |
| `esya/cube-of-force.webp` |  | 1 |
| `esya/cubic-gate.webp` |  | 1 |
| `esya/dagger-of-venom.webp` |  | 1 |
| `esya/dancing-sword.webp` |  | 1 |
| `esya/decanter-of-endless-water.webp` |  | 1 |
| `esya/deck-of-illusions.webp` |  | 1 |
| `esya/defender.webp` |  | 1 |
| `esya/demon-armor.webp` |  | 1 |
| `esya/dimensional-shackles.webp` |  | 1 |
| `esya/dragon-orb.webp` |  | 1 |
| `esya/dragon-scale-mail.webp` |  | 1 |
| `esya/dragon-slayer.webp` |  | 1 |
| `esya/dust-of-disappearance.webp` |  | 1 |
| `esya/dust-of-dryness.webp` |  | 1 |
| `esya/dust-of-sneezing-and-choking.webp` |  | 1 |
| `esya/dwarven-plate.webp` |  | 1 |
| `esya/dwarven-thrower.webp` |  | 1 |
| `esya/efficient-quiver.webp` |  | 1 |
| `esya/efreeti-bottle.webp` |  | 1 |
| `esya/elemental-gem.webp` |  | 1 |
| `esya/elixir-of-health.webp` |  | 1 |
| `esya/elven-chain.webp` |  | 1 |
| `esya/energy-bow.webp` |  | 1 |
| `esya/eversmoking-bottle.webp` |  | 1 |
| `esya/eyes-of-charming.webp` |  | 1 |
| `esya/eyes-of-minute-seeing.webp` |  | 1 |
| `esya/eyes-of-the-eagle.webp` |  | 1 |
| `esya/feather-token.webp` |  | 1 |
| `esya/figurine-of-wondrous-power.webp` |  | 1 |
| `esya/flame-tongue.webp` |  | 1 |
| `esya/folding-boat.webp` |  | 1 |
| `esya/frost-brand.webp` |  | 1 |
| `esya/gem-of-brightness.webp` |  | 1 |
| `esya/gem-of-seeing.webp` |  | 1 |
| `esya/giant-slayer.webp` |  | 1 |
| `esya/glamoured-studded-leather.webp` |  | 1 |
| `esya/gloves-of-missile-snaring.webp` |  | 1 |
| `esya/gloves-of-swimming-and-climbing.webp` |  | 1 |
| `esya/gloves-of-thievery.webp` |  | 1 |
| `esya/goggles-of-night.webp` |  | 1 |
| `esya/hammer-of-thunderbolts.webp` |  | 1 |
| `esya/handy-haversack.webp` |  | 1 |
| `esya/hat-of-disguise.webp` |  | 1 |
| `esya/hat-of-many-spells.webp` |  | 1 |
| `esya/helm-of-brilliance.webp` |  | 1 |
| `esya/helm-of-comprehending-languages.webp` |  | 1 |
| `esya/helm-of-telepathy.webp` |  | 1 |
| `esya/helm-of-teleportation.webp` |  | 1 |
| `esya/holy-avenger.webp` |  | 1 |
| `esya/horn-of-blasting.webp` |  | 1 |
| `esya/horn-of-valhalla.webp` |  | 1 |
| `esya/horseshoes-of-speed.webp` |  | 1 |
| `esya/horseshoes-of-a-zephyr.webp` |  | 1 |
| `esya/immovable-rod.webp` |  | 1 |
| `esya/instant-fortress.webp` |  | 1 |
| `esya/ioun-stone.webp` |  | 1 |
| `esya/iron-bands.webp` |  | 1 |
| `esya/iron-flask.webp` |  | 1 |
| `esya/javelin-of-lightning.webp` |  | 1 |
| `esya/lantern-of-revealing.webp` |  | 1 |
| `esya/luck-blade.webp` |  | 1 |
| `esya/mace-of-disruption.webp` |  | 1 |
| `esya/mace-of-smiting.webp` |  | 1 |
| `esya/mace-of-terror.webp` |  | 1 |
| `esya/mantle-of-spell-resistance.webp` |  | 1 |
| `esya/manual-of-bodily-health.webp` |  | 1 |
| `esya/manual-of-gainful-exercise.webp` |  | 1 |
| `esya/manual-of-golems.webp` |  | 1 |
| `esya/manual-of-quickness-of-action.webp` |  | 1 |
| `esya/marvelous-pigments.webp` |  | 1 |
| `esya/medallion-of-thoughts.webp` |  | 1 |
| `esya/mirror-of-life-trapping.webp` |  | 1 |
| `esya/mithral-armor.webp` |  | 1 |
| `esya/mysterious-deck.webp` |  | 1 |
| `esya/necklace-of-adaptation.webp` |  | 1 |
| `esya/necklace-of-fireballs.webp` |  | 1 |
| `esya/necklace-of-prayer-beads.webp` |  | 1 |
| `esya/nine-lives-stealer.webp` |  | 1 |
| `esya/oathbow.webp` |  | 1 |
| `esya/oil-of-etherealness.webp` |  | 1 |
| `esya/oil-of-sharpness.webp` |  | 1 |
| `esya/oil-of-slipperiness.webp` |  | 1 |
| `esya/pearl-of-power.webp` |  | 1 |
| `esya/periapt-of-health.webp` |  | 1 |
| `esya/periapt-of-proof-against-poison.webp` |  | 1 |
| `esya/periapt-of-wound-closure.webp` |  | 1 |
| `esya/philter-of-love.webp` |  | 1 |
| `esya/pipes-of-haunting.webp` |  | 1 |
| `esya/pipes-of-the-sewers.webp` |  | 1 |
| `esya/plate-armor-of-etherealness.webp` |  | 1 |
| `esya/portable-hole.webp` |  | 1 |
| `esya/potion-of-animal-friendship.webp` |  | 1 |
| `esya/potion-of-clairvoyance.webp` |  | 1 |
| `esya/potion-of-climbing.webp` |  | 1 |
| `esya/potion-of-cloud-giant-strength.webp` |  | 1 |
| `esya/potion-of-diminution.webp` |  | 1 |
| `esya/potion-of-fire-giant-strength.webp` |  | 1 |
| `esya/potion-of-flying.webp` |  | 1 |
| `esya/potion-of-frost-giant-strength.webp` |  | 1 |
| `esya/potion-of-gaseous-form.webp` |  | 1 |
| `esya/potion-of-growth.webp` |  | 1 |
| `esya/potion-of-heroism.webp` |  | 1 |
| `esya/potion-of-hill-giant-strength.webp` |  | 1 |
| `esya/potion-of-invisibility.webp` |  | 1 |
| `esya/potion-of-invulnerability.webp` |  | 1 |
| `esya/potion-of-longevity.webp` |  | 1 |
| `esya/potion-of-mind-reading.webp` |  | 1 |
| `esya/potion-of-poison.webp` |  | 1 |
| `esya/potion-of-resistance-acid.webp` |  | 1 |
| `esya/potion-of-resistance-bludgeoning.webp` |  | 1 |
| `esya/potion-of-resistance-cold.webp` |  | 1 |
| `esya/potion-of-resistance-fire.webp` |  | 1 |
| `esya/potion-of-resistance-force.webp` |  | 1 |
| `esya/potion-of-resistance-lightning.webp` |  | 1 |
| `esya/potion-of-resistance-necrotic.webp` |  | 1 |
| `esya/potion-of-resistance-piercing.webp` |  | 1 |
| `esya/potion-of-resistance-poison.webp` |  | 1 |
| `esya/potion-of-resistance-psychic.webp` |  | 1 |
| `esya/potion-of-resistance-radiant.webp` |  | 1 |
| `esya/potion-of-resistance-slashing.webp` |  | 1 |
| `esya/potion-of-resistance-thunder.webp` |  | 1 |
| `esya/potion-of-speed.webp` |  | 1 |
| `esya/potion-of-stone-giant-strength.webp` |  | 1 |
| `esya/potion-of-storm-giant-strength.webp` |  | 1 |
| `esya/potion-of-vitality.webp` |  | 1 |
| `esya/potion-of-water-breathing.webp` |  | 1 |
| `esya/quarterstaff-of-the-acrobat.webp` |  | 1 |
| `esya/ring-of-animal-influence.webp` |  | 1 |
| `esya/ring-of-djinni-summoning.webp` |  | 1 |
| `esya/ring-of-elemental-command.webp` |  | 1 |
| `esya/ring-of-evasion.webp` |  | 1 |
| `esya/ring-of-feather-falling.webp` |  | 1 |
| `esya/ring-of-free-action.webp` |  | 1 |
| `esya/ring-of-invisibility.webp` |  | 1 |
| `esya/ring-of-jumping.webp` |  | 1 |
| `esya/ring-of-mind-shielding.webp` |  | 1 |
| `esya/ring-of-regeneration.webp` |  | 1 |
| `esya/ring-of-resistance-acid.webp` |  | 1 |
| `esya/ring-of-resistance-bludgeoning.webp` |  | 1 |
| `esya/ring-of-resistance-cold.webp` |  | 1 |
| `esya/ring-of-resistance-fire.webp` |  | 1 |
| `esya/ring-of-resistance-force.webp` |  | 1 |
| `esya/ring-of-resistance-lightning.webp` |  | 1 |
| `esya/ring-of-resistance-necrotic.webp` |  | 1 |
| `esya/ring-of-resistance-piercing.webp` |  | 1 |
| `esya/ring-of-resistance-poison.webp` |  | 1 |
| `esya/ring-of-resistance-psychic.webp` |  | 1 |
| `esya/ring-of-resistance-radiant.webp` |  | 1 |
| `esya/ring-of-resistance-slashing.webp` |  | 1 |
| `esya/ring-of-resistance-thunder.webp` |  | 1 |
| `esya/ring-of-shooting-stars.webp` |  | 1 |
| `esya/ring-of-spell-storing.webp` |  | 1 |
| `esya/ring-of-spell-turning.webp` |  | 1 |
| `esya/ring-of-swimming.webp` |  | 1 |
| `esya/ring-of-telekinesis.webp` |  | 1 |
| `esya/ring-of-three-wishes.webp` |  | 1 |
| `esya/ring-of-warmth.webp` |  | 1 |
| `esya/ring-of-water-walking.webp` |  | 1 |
| `esya/ring-of-x-ray-vision.webp` |  | 1 |
| `esya/ring-of-the-ram.webp` |  | 1 |
| `esya/robe-of-eyes.webp` |  | 1 |
| `esya/robe-of-scintillating-colors.webp` |  | 1 |
| `esya/robe-of-stars.webp` |  | 1 |
| `esya/robe-of-useful-items.webp` |  | 1 |
| `esya/robe-of-the-archmagi.webp` |  | 1 |
| `esya/rod-of-absorption.webp` |  | 1 |
| `esya/rod-of-alertness.webp` |  | 1 |
| `esya/rod-of-lordly-might.webp` |  | 1 |
| `esya/rod-of-resurrection.webp` |  | 1 |
| `esya/rod-of-rulership.webp` |  | 1 |
| `esya/rod-of-security.webp` |  | 1 |
| `esya/rope-of-climbing.webp` |  | 1 |
| `esya/rope-of-entanglement.webp` |  | 1 |
| `esya/scarab-of-protection.webp` |  | 1 |
| `esya/scimitar-of-speed.webp` |  | 1 |
| `esya/sending-stones.webp` |  | 1 |
| `esya/sentinel-shield.webp` |  | 1 |
| `esya/shield-of-missile-attraction.webp` |  | 1 |
| `esya/shield-of-the-cavalier.webp` |  | 1 |
| `esya/shield-1.webp` |  | 1 |
| `esya/shield-2.webp` |  | 1 |
| `esya/shield-3.webp` |  | 1 |
| `esya/slippers-of-spider-climbing.webp` |  | 1 |
| `esya/sovereign-glue.webp` |  | 1 |
| `esya/spell-scroll.webp` |  | 1 |
| `esya/spellguard-shield.webp` |  | 1 |
| `esya/sphere-of-annihilation.webp` |  | 1 |
| `esya/staff-of-charming.webp` |  | 1 |
| `esya/staff-of-fire.webp` |  | 1 |
| `esya/staff-of-frost.webp` |  | 1 |
| `esya/staff-of-power.webp` |  | 1 |
| `esya/staff-of-striking.webp` |  | 1 |
| `esya/staff-of-swarming-insects.webp` |  | 1 |
| `esya/staff-of-thunder-and-lightning.webp` |  | 1 |
| `esya/staff-of-withering.webp` |  | 1 |
| `esya/staff-of-the-magi.webp` |  | 1 |
| `esya/staff-of-the-python.webp` |  | 1 |
| `esya/staff-of-the-woodlands.webp` |  | 1 |
| `esya/stone-of-controlling-earth-elementals.webp` |  | 1 |
| `esya/stone-of-good-luck.webp` |  | 1 |
| `esya/sun-blade.webp` |  | 1 |
| `esya/sword-of-life-stealing.webp` |  | 1 |
| `esya/sword-of-sharpness.webp` |  | 1 |
| `esya/sword-of-wounding.webp` |  | 1 |
| `esya/talisman-of-pure-good.webp` |  | 1 |
| `esya/talisman-of-ultimate-evil.webp` |  | 1 |
| `esya/talisman-of-the-sphere.webp` |  | 1 |
| `esya/thunderous-greatclub.webp` |  | 1 |
| `esya/tome-of-clear-thought.webp` |  | 1 |
| `esya/tome-of-leadership-and-influence.webp` |  | 1 |
| `esya/tome-of-understanding.webp` |  | 1 |
| `esya/trident-of-fish-command.webp` |  | 1 |
| `esya/universal-solvent.webp` |  | 1 |
| `esya/vicious-weapon.webp` |  | 1 |
| `esya/vorpal-sword.webp` |  | 1 |
| `esya/wand-of-binding.webp` |  | 1 |
| `esya/wand-of-enemy-detection.webp` |  | 1 |
| `esya/wand-of-fear.webp` |  | 1 |
| `esya/wand-of-lightning-bolts.webp` |  | 1 |
| `esya/wand-of-magic-detection.webp` |  | 1 |
| `esya/wand-of-paralysis.webp` |  | 1 |
| `esya/wand-of-polymorph.webp` |  | 1 |
| `esya/wand-of-secrets.webp` |  | 1 |
| `esya/wand-of-web.webp` |  | 1 |
| `esya/wand-of-wonder.webp` |  | 1 |
| `esya/wand-of-the-war-mage-1.webp` |  | 1 |
| `esya/wand-of-the-war-mage-2.webp` |  | 1 |
| `esya/wand-of-the-war-mage-3.webp` |  | 1 |
| `esya/weapon-of-warning.webp` |  | 1 |
| `esya/weapon-1.webp` |  | 1 |
| `esya/weapon-2.webp` |  | 1 |
| `esya/weapon-3.webp` |  | 1 |
| `esya/well-of-many-worlds.webp` |  | 1 |
| `esya/wind-fan.webp` |  | 1 |
| `esya/winged-boots.webp` |  | 1 |
| `esya/wings-of-flying.webp` |  | 1 |
| `esya/calgi/calgi-lavta-1.webp` |  | 1 |
| `esya/calgi/calgi-flut-1.webp` |  | 1 |
| `esya/calgi/calgi-boru-1.webp` |  | 1 |
| `esya/calgi/calgi-gayda-1.webp` |  | 1 |
| `esya/calgi/calgi-pan-flut-1.webp` |  | 1 |
| `esya/calgi/calgi-lir-1.webp` |  | 1 |
| `esya/assassins-blood.webp` |  | 1 |
| `esya/burnt-othur-fumes.webp` |  | 1 |
| `esya/crawler-mucus.webp` |  | 1 |
| `esya/essence-of-ether.webp` |  | 1 |
| `esya/malice.webp` |  | 1 |
| `esya/midnight-tears.webp` |  | 1 |
| `esya/oil-of-taggit.webp` |  | 1 |
| `esya/pale-tincture.webp` |  | 1 |
| `esya/purple-worm-poison.webp` |  | 1 |
| `esya/serpent-venom.webp` |  | 1 |
| `esya/spiders-sting.webp` |  | 1 |
| `esya/torpor.webp` |  | 1 |
| `esya/truth-serum.webp` |  | 1 |
| `esya/wyvern-poison.webp` |  | 1 |
| `esya/military-saddle.webp` |  | 1 |
| `esya/exotic-saddle.webp` |  | 1 |
| `esya/giantbreaker-blade.webp` |  | 1 |
| `esya/starcleave.webp` |  | 1 |
| `esya/crimson-maw.webp` |  | 1 |
| `esya/mute-iron.webp` |  | 1 |
| `esya/cinderheart-greatsword.webp` |  | 1 |
| `esya/duelists-signet.webp` |  | 1 |
| `esya/dirge-blade.webp` |  | 1 |
| `esya/windpoise.webp` |  | 1 |
| `esya/stormbrand.webp` |  | 1 |
| `esya/whispering-rapier.webp` |  | 1 |
| `esya/stride-scimitar.webp` |  | 1 |
| `esya/blooddrinker.webp` |  | 1 |
| `esya/gloomfang.webp` |  | 1 |
| `esya/spiteful-dagger.webp` |  | 1 |
| `esya/frostbite-dagger.webp` |  | 1 |
| `esya/seeping-knife.webp` |  | 1 |
| `esya/firstblood-shortsword.webp` |  | 1 |
| `esya/vigil-halberd.webp` |  | 1 |
| `esya/embermaw-greataxe.webp` |  | 1 |
| `esya/breeze-glaive.webp` |  | 1 |
| `esya/wyrmbreath-glaive.webp` |  | 1 |
| `esya/spellbreaker-battleaxe.webp` |  | 1 |
| `esya/dawnseal-mace.webp` |  | 1 |
| `esya/shellbreaker-maul.webp` |  | 1 |
| `esya/chainbreaker-warhammer.webp` |  | 1 |
| `esya/four-seasons-flail.webp` |  | 1 |
| `esya/shockwave-maul.webp` |  | 1 |
| `esya/tempest-trident.webp` |  | 1 |
| `esya/dusklight-spear.webp` |  | 1 |
| `esya/tidecaller-trident.webp` |  | 1 |
| `esya/homing-pike.webp` |  | 1 |
| `esya/staff-of-the-confluence.webp` |  | 1 |
| `esya/ashen-bone-staff.webp` |  | 1 |
| `esya/hoarfrost-staff.webp` |  | 1 |
| `esya/sparkweave-staff.webp` |  | 1 |
| `esya/purging-wand-staff.webp` |  | 1 |
| `esya/skylight-longbow.webp` |  | 1 |
| `esya/deadeye-longbow.webp` |  | 1 |
| `esya/forcebolt-hand-crossbow.webp` |  | 1 |
| `esya/giant-sinew-longbow.webp` |  | 1 |
| `esya/twinspark-greataxe.webp` |  | 1 |
| `esya/brimstone-flail.webp` |  | 1 |
| `esya/glacierbreak-maul.webp` |  | 1 |
| `esya/scaldstream-battleaxe.webp` |  | 1 |
| `esya/mirefang-scimitar.webp` |  | 1 |
| `esya/thunderclap-mace.webp` |  | 1 |
| `esya/webrender-longsword.webp` |  | 1 |
| `esya/pitchtorch-club.webp` |  | 1 |
| `esya/sparkling-handaxe.webp` |  | 1 |
| `esya/lancers-charge-lance.webp` |  | 1 |
| `esya/barbed-chain-whip.webp` |  | 1 |
| `esya/sunstar-morningstar.webp` |  | 1 |
| `esya/delvers-war-pick.webp` |  | 1 |
| `esya/silent-needle-blowgun.webp` |  | 1 |
| `esya/starstone-sling.webp` |  | 1 |
| `esya/tide-sickle.webp` |  | 1 |
| `esya/giantcore-club.webp` |  | 1 |
| `esya/silverneedle-dart.webp` |  | 1 |
| `esya/skyfall-heavy-crossbow.webp` |  | 1 |
| `esya/battering-ram-staff.webp` |  | 1 |
| `esya/stormbolt-javelin.webp` |  | 1 |
| `esya/earthshatter-maul.webp` |  | 1 |
| `esya/hooklash-glaive.webp` |  | 1 |
| `esya/gale-light-hammer.webp` |  | 1 |
| `esya/vaulting-pike.webp` |  | 1 |
| `esya/oathshatter-warhammer.webp` |  | 1 |
| `esya/crimson-whisper.webp` |  | 1 |
| `esya/nightjudge-scimitar.webp` |  | 1 |
| `esya/hellcinder-hand-crossbow.webp` |  | 1 |
| `esya/ambushers-shortsword.webp` |  | 1 |
| `esya/shadowveil-shortbow.webp` |  | 1 |
| `esya/sorrowthorn-dagger.webp` |  | 1 |
| `esya/mindrend-shortsword.webp` |  | 1 |
| `esya/nightscout-dagger.webp` |  | 1 |
| `esya/archmages-conduit-staff.webp` |  | 1 |
| `esya/incandescent-ember-staff.webp` |  | 1 |
| `esya/sovereigns-staff.webp` |  | 1 |
| `esya/resonance-staff.webp` |  | 1 |
| `esya/harmonic-rapier.webp` |  | 1 |
| `esya/staff-of-arcane-benediction.webp` |  | 1 |
| `esya/sylvan-voice-scimitar.webp` |  | 1 |
| `esya/acidarrow-staff.webp` |  | 1 |
| `esya/shattervow-greatsword.webp` |  | 1 |
| `esya/marshals-banner-longsword.webp` |  | 1 |
| `esya/banshees-wail-shortbow.webp` |  | 1 |
| `esya/pactbound-warhammer.webp` |  | 1 |
| `esya/scourge-of-torment-mace.webp` |  | 1 |
| `esya/bloodrite-dagger.webp` |  | 1 |
| `esya/unbound-balance-staff.webp` |  | 1 |
| `esya/frenzied-blood-flail.webp` |  | 1 |
| `esya/flame-siphon-greatsword.webp` |  | 1 |
| `esya/frostcrescent-greatsword.webp` |  | 1 |
| `esya/corkscrew-executioner-sword.webp` |  | 1 |
| `esya/riftbreaker-greatsword.webp` |  | 1 |
| `esya/whirlwind-katana.webp` |  | 1 |
| `esya/mooncut-katana.webp` |  | 1 |
| `esya/bloodtide-katana.webp` |  | 1 |
| `esya/horizonlight-greatsword.webp` |  | 1 |
| `esya/blackflame-oathblade.webp` |  | 1 |
| `esya/golden-poise-greatsword.webp` |  | 1 |
| `esya/cinderfrost-katana.webp` |  | 1 |
| `esya/twin-starblades.webp` |  | 1 |
| `esya/nebula-wing-scimitar.webp` |  | 1 |
| `esya/stardust-flail.webp` |  | 1 |
| `esya/meteor-jaw-war-pick.webp` |  | 1 |
| `esya/cinderdrag-maul.webp` |  | 1 |
| `esya/sawtooth-wheel-greataxe.webp` |  | 1 |
| `esya/homing-forge-hammer.webp` |  | 1 |
| `esya/homing-forge-greataxe.webp` |  | 1 |
| `esya/shadowbloom-maul.webp` |  | 1 |
| `esya/scarlet-anvil-maul.webp` |  | 1 |
| `esya/bellringer-mace.webp` |  | 1 |
| `esya/sparkforge-hammer.webp` |  | 1 |
| `esya/blindspot-backhand-blades.webp` |  | 1 |
| `esya/luster-twinblade.webp` |  | 1 |
| `esya/bloodrite-trident.webp` |  | 1 |
| `esya/skybolt-spear.webp` |  | 1 |
| `esya/windspiral-pike.webp` |  | 1 |
| `esya/ribbon-whip-blade.webp` |  | 1 |
| `esya/dryleaf-handwraps.webp` |  | 1 |
| `esya/gale-footwraps.webp` |  | 1 |
| `esya/ember-perfume-bottle.webp` |  | 1 |
| `esya/storm-perfume-bottle.webp` |  | 1 |
| `esya/frost-perfume-bottle.webp` |  | 1 |
| `esya/crimson-needle-rapier.webp` |  | 1 |
| `esya/ravenwing-leather.webp` |  | 1 |
| `esya/mossmantle-armor.webp` |  | 1 |
| `esya/moonshift-hide.webp` |  | 1 |
| `esya/sporewarden-leather.webp` |  | 1 |
| `esya/crimson-stalker-leather.webp` |  | 1 |
| `esya/twilight-leather.webp` |  | 1 |
| `esya/spidersilk-armor.webp` |  | 1 |
| `esya/corsair-captains-coat.webp` |  | 1 |
| `esya/minstrels-favor-jerkin.webp` |  | 1 |
| `esya/scarlet-scout-leather.webp` |  | 1 |
| `esya/armor-of-fleetness.webp` |  | 1 |
| `esya/shadowknight-half-plate.webp` |  | 1 |
| `esya/venomcarapace-scale.webp` |  | 1 |
| `esya/stormplate-scale.webp` |  | 1 |
| `esya/serpentscale-mail.webp` |  | 1 |
| `esya/barkweave-breastplate.webp` |  | 1 |
| `esya/sparkmesh-chain-shirt.webp` |  | 1 |
| `esya/mindward-half-plate.webp` |  | 1 |
| `esya/sunburst-breastplate.webp` |  | 1 |
| `esya/slipstream-chain-shirt.webp` |  | 1 |
| `esya/briarwander-hide.webp` |  | 1 |
| `esya/hellforge-plate.webp` |  | 1 |
| `esya/plate-of-endurance.webp` |  | 1 |
| `esya/devouring-bone-plate.webp` |  | 1 |
| `esya/reapers-iron-plate.webp` |  | 1 |
| `esya/marshals-crested-plate.webp` |  | 1 |
| `esya/plate-of-devotion.webp` |  | 1 |
| `esya/mindfortress-plate.webp` |  | 1 |
| `esya/dwarven-anvil-splint.webp` |  | 1 |
| `esya/scorched-iron-plate.webp` |  | 1 |
| `esya/forcewave-chain-mail.webp` |  | 1 |
| `esya/weavewoven-robe.webp` |  | 1 |
| `esya/resonant-caster-robe.webp` |  | 1 |
| `esya/robe-of-supreme-focus.webp` |  | 1 |
| `esya/soulmender-monk-vest.webp` |  | 1 |
| `esya/tidecaller-robe.webp` |  | 1 |
| `esya/nimble-cat-tunic.webp` |  | 1 |
| `esya/venomweaver-robe.webp` |  | 1 |
| `esya/walking-bastion-shield.webp` |  | 1 |
| `esya/deflector-knight-shield.webp` |  | 1 |
| `esya/dreadwall-shield.webp` |  | 1 |
| `esya/sunward-shield.webp` |  | 1 |
| `esya/cinderback-shield.webp` |  | 1 |
| `esya/shadecloak-greatshield.webp` |  | 1 |
| `esya/briarvine-shield.webp` |  | 1 |
| `esya/piercing-knight-shield.webp` |  | 1 |
| `esya/spellmirror-greatshield.webp` |  | 1 |
| `esya/one-eyed-mortar-shield.webp` |  | 1 |
| `esya/flamevisage-greatshield.webp` |  | 1 |
| `esya/barbed-monolith-shield.webp` |  | 1 |
| `esya/raptor-feather-coat.webp` |  | 1 |
| `esya/bramble-iron-plate.webp` |  | 1 |
| `esya/silentblade-scale.webp` |  | 1 |
| `esya/crimson-fiend-plate.webp` |  | 1 |
| `esya/royal-remnant-plate.webp` |  | 1 |
| `esya/vigil-shroud-robe.webp` |  | 1 |
| `esya/verdigris-bastion-plate.webp` |  | 1 |
| `esya/spellblade-coat.webp` |  | 1 |
| `esya/primordial-knight-plate.webp` |  | 1 |
| `esya/solitude-knight-plate.webp` |  | 1 |
| `esya/abandoned-phylactery-pendulum.webp` |  | 1 |
| `esya/robe-of-the-blindspot.webp` |  | 1 |
| `esya/mountain-crushers-chained-monolith.webp` |  | 1 |
| `esya/champions-crag-harness.webp` |  | 1 |
| `esya/kaltakkirans-paladin-armor.webp` |  | 1 |
| `esya/kaltakkirans-maw-chain-greatsword.webp` |  | 1 |
| `esya/vigilant-drake-helm.webp` |  | 1 |
| `esya/focus-surge-helm.webp` |  | 1 |
| `esya/shadowtracker-hood.webp` |  | 1 |
| `esya/weavebound-circlet.webp` |  | 1 |
| `esya/embercrown-hood.webp` |  | 1 |
| `esya/apex-stalker-helm.webp` |  | 1 |
| `esya/crimson-fury-circlet.webp` |  | 1 |
| `esya/stormsong-hat.webp` |  | 1 |
| `esya/diadem-of-spellstrike.webp` |  | 1 |
| `esya/dawnmender-circlet.webp` |  | 1 |
| `esya/mindshield-helm.webp` |  | 1 |
| `esya/quickwit-cowl.webp` |  | 1 |
| `esya/sparkcrest-circlet.webp` |  | 1 |
| `esya/shadowstep-cloak.webp` |  | 1 |
| `esya/weavefold-cloak.webp` |  | 1 |
| `esya/stormwing-cloak.webp` |  | 1 |
| `esya/fleshrender-cloak.webp` |  | 1 |
| `esya/shadeblood-mantle.webp` |  | 1 |
| `esya/frostmist-cloak.webp` |  | 1 |
| `esya/cindermoth-cloak.webp` |  | 1 |
| `esya/thunderskin-cloak.webp` |  | 1 |
| `esya/steamshell-cloak.webp` |  | 1 |
| `esya/trailblazer-cloak.webp` |  | 1 |
| `esya/menders-mantle.webp` |  | 1 |
| `esya/soulcatcher-gauntlets.webp` |  | 1 |
| `esya/compass-gloves.webp` |  | 1 |
| `esya/blazing-fist-gauntlets.webp` |  | 1 |
| `esya/spellquick-gloves.webp` |  | 1 |
| `esya/daredevil-bracers.webp` |  | 1 |
| `esya/skythunder-gloves.webp` |  | 1 |
| `esya/slingmaster-gloves.webp` |  | 1 |
| `esya/luminous-gauntlets.webp` |  | 1 |
| `esya/twinhand-gloves.webp` |  | 1 |
| `esya/winterclaw-gloves.webp` |  | 1 |
| `esya/warding-healer-gloves.webp` |  | 1 |
| `esya/ichorous-gloves.webp` |  | 1 |
| `esya/dexterous-silk-gloves.webp` |  | 1 |
| `esya/sparkhand-gloves.webp` |  | 1 |
| `esya/darkstep-boots.webp` |  | 1 |
| `esya/boots-of-unyielding.webp` |  | 1 |
| `esya/frostspike-boots.webp` |  | 1 |
| `esya/skyvault-boots.webp` |  | 1 |
| `esya/rushstrike-boots.webp` |  | 1 |
| `esya/stormstep-boots.webp` |  | 1 |
| `esya/steadyfocus-boots.webp` |  | 1 |
| `esya/springvault-boots.webp` |  | 1 |
| `esya/waterskipper-sandals.webp` |  | 1 |
| `esya/windstep-sandals.webp` |  | 1 |
| `esya/sparkstride-boots.webp` |  | 1 |
| `esya/mirestrider-boots.webp` |  | 1 |
| `esya/starstone-crown.webp` |  | 1 |
| `esya/silvertear-mask.webp` |  | 1 |
| `esya/pale-blood-mask.webp` |  | 1 |
| `esya/fungal-crown.webp` |  | 1 |
| `esya/snow-witch-hat.webp` |  | 1 |
| `esya/shadowspark-ring.webp` |  | 1 |
| `esya/high-command-ring.webp` |  | 1 |
| `esya/gamblers-edge-ring.webp` |  | 1 |
| `esya/dazzling-halo-ring.webp` |  | 1 |
| `esya/snowburst-ring.webp` |  | 1 |
| `esya/searing-acid-ring.webp` |  | 1 |
| `esya/lightcall-ring.webp` |  | 1 |
| `esya/spellstrike-ring.webp` |  | 1 |
| `esya/eversight-shadow-ring.webp` |  | 1 |
| `esya/whispering-promise-ring.webp` |  | 1 |
| `esya/sparkswall-ring.webp` |  | 1 |
| `esya/flinging-ring.webp` |  | 1 |
| `esya/leaping-current-ring.webp` |  | 1 |
| `esya/elemental-infusion-ring.webp` |  | 1 |
| `esya/venomthorn-ring.webp` |  | 1 |
| `esya/locksmiths-ring.webp` |  | 1 |
| `esya/rootgrip-ring.webp` |  | 1 |
| `esya/fracture-ring.webp` |  | 1 |
| `esya/lifespring-amulet.webp` |  | 1 |
| `esya/spellwell-amulet.webp` |  | 1 |
| `esya/rebirth-idol-amulet.webp` |  | 1 |
| `esya/devouts-medallion.webp` |  | 1 |
| `esya/spellspark-pendant.webp` |  | 1 |
| `esya/subjugation-pendant.webp` |  | 1 |
| `esya/feyward-amulet.webp` |  | 1 |
| `esya/brandbreaker-amulet.webp` |  | 1 |
| `esya/venomkiss-pendant.webp` |  | 1 |
| `esya/torment-conduit-amulet.webp` |  | 1 |
| `esya/clearmind-pendant.webp` |  | 1 |
| `esya/miststep-pendant.webp` |  | 1 |
| `esya/dreadwing-charm.webp` |  | 1 |
| `esya/silverthread-locket.webp` |  | 1 |
| `esya/emberheart-talisman.webp` |  | 1 |
| `esya/ember-sigil-stone.webp` |  | 1 |
| `esya/frost-sigil-stone.webp` |  | 1 |
| `esya/storm-sigil-stone.webp` |  | 1 |
| `esya/stone-sigil-stone.webp` |  | 1 |
| `esya/venom-sigil-stone.webp` |  | 1 |
| `esya/masterwork-sigil-stone.webp` |  | 1 |
| `esya/umbral-sigil-stone.webp` |  | 1 |
| `esya/radiant-sigil-stone.webp` |  | 1 |
| `esya/aether-core-stone.webp` |  | 1 |
| `esya/mounting-of-power.webp` |  | 1 |
| `esya/mystical-mounting.webp` |  | 1 |
| `esya/ancient-imbuement-relic.webp` |  | 1 |
| `esya/cracked-elemental-stone-fire.webp` |  | 1 |
| `esya/cracked-elemental-stone-cold.webp` |  | 1 |
| `esya/cracked-elemental-stone-lightning.webp` |  | 1 |
| `esya/cracked-elemental-stone-thunder.webp` |  | 1 |
| `esya/cracked-elemental-stone-acid.webp` |  | 1 |
| `esya/cracked-elemental-stone-poison.webp` |  | 1 |
| `esya/cracked-elemental-stone-radiant.webp` |  | 1 |
| `esya/cracked-elemental-stone-necrotic.webp` |  | 1 |
| `esya/cracked-elemental-stone-psychic.webp` |  | 1 |
| `esya/cracked-elemental-stone-force.webp` |  | 1 |
| `esya/awakened-elemental-stone-fire.webp` |  | 1 |
| `esya/awakened-elemental-stone-cold.webp` |  | 1 |
| `esya/awakened-elemental-stone-lightning.webp` |  | 1 |
| `esya/awakened-elemental-stone-thunder.webp` |  | 1 |
| `esya/awakened-elemental-stone-acid.webp` |  | 1 |
| `esya/awakened-elemental-stone-poison.webp` |  | 1 |
| `esya/awakened-elemental-stone-radiant.webp` |  | 1 |
| `esya/awakened-elemental-stone-necrotic.webp` |  | 1 |
| `esya/awakened-elemental-stone-psychic.webp` |  | 1 |
| `esya/awakened-elemental-stone-force.webp` |  | 1 |
| `esya/ember-core.webp` |  | 1 |
| `esya/frost-heart.webp` |  | 1 |
| `esya/storm-spire.webp` |  | 1 |
| `esya/resonance-seal.webp` |  | 1 |
| `esya/dissolution-drop.webp` |  | 1 |
| `esya/venom-essence.webp` |  | 1 |
| `esya/blinding-sun-shard.webp` |  | 1 |
| `esya/sepulcher-orb.webp` |  | 1 |
| `esya/whisper-crystal.webp` |  | 1 |
| `esya/void-fracture.webp` |  | 1 |
| `esya/guardian-dragon-sigil.webp` |  | 1 |
| `esya/sinkhole-orb.webp` |  | 1 |
| `esya/sparkburst-flask.webp` |  | 1 |
| `esya/rimeburst-orb.webp` |  | 1 |
| `esya/flashblind-capsule.webp` |  | 1 |
| `esya/websac-bomb.webp` |  | 1 |
| `esya/shrapnel-nailbomb.webp` |  | 1 |
| `esya/tremor-sphere.webp` |  | 1 |
| `esya/dreadcenser-bomb.webp` |  | 1 |
| `esya/haste-spore-pod.webp` |  | 1 |
| `esya/armor-piercing-canister.webp` |  | 1 |
| `esya/enthralling-mist-vial.webp` |  | 1 |
| `esya/cinder-cluster-bomb.webp` |  | 1 |
| `esya/watersplash-arrow.webp` |  | 1 |
| `esya/steamveil-arrow.webp` |  | 1 |
| `esya/hoarfrost-arrow.webp` |  | 1 |
| `esya/roaring-knockback-arrow.webp` |  | 1 |
| `esya/blightbone-arrow.webp` |  | 1 |
| `esya/arcing-bolt-arrow.webp` |  | 1 |
| `esya/splitflight-arrow.webp` |  | 1 |
| `esya/transposition-arrow.webp` |  | 1 |
| `esya/spellsever-arrow.webp` |  | 1 |
| `esya/knockdown-blunt-arrow.webp` |  | 1 |
| `esya/blessed-mending-arrow.webp` |  | 1 |
| `esya/shadowpierce-arrow.webp` |  | 1 |
| `esya/oil-of-precision.webp` |  | 1 |
| `esya/oil-of-combustion.webp` |  | 1 |
| `esya/magebane-venom.webp` |  | 1 |
| `esya/arsonists-tincture.webp` |  | 1 |
| `esya/hoarfrost-coating.webp` |  | 1 |
| `esya/oil-of-hexing.webp` |  | 1 |
| `esya/drowsleep-venom.webp` |  | 1 |
| `esya/crawler-paralytic.webp` |  | 1 |
| `esya/crimson-wyrm-toxin.webp` |  | 1 |
| `esya/ironhide-armour-potion.webp` |  | 1 |
| `esya/spellward-armour-potion.webp` |  | 1 |
| `esya/nimble-tumble-potion.webp` |  | 1 |
| `esya/stoneskin-draught.webp` |  | 1 |
| `esya/strong-will-draught.webp` |  | 1 |
| `esya/angelic-reprieve-potion.webp` |  | 1 |
| `esya/elixir-of-bloodlust.webp` |  | 1 |
| `esya/elixir-of-vigilance.webp` |  | 1 |
| `esya/elixir-of-viciousness.webp` |  | 1 |
| `esya/elixir-of-battlemage-focus.webp` |  | 1 |
| `esya/elixir-of-peerless-focus.webp` |  | 1 |
| `esya/emerald-tea-brew.webp` |  | 1 |
| `esya/mucevher-ejderha-yumurtasi.webp` |  | 1 |
| `esya/kor-yumurtasi.webp` |  | 1 |
| `esya/phoenix-flame-torch.webp` |  | 1 |
| `esya/twins-of-night-and-day-day.webp` |  | 1 |
| `esya/twins-of-night-and-day-night.webp` |  | 1 |
| `esya/under-flame.webp` |  | 1 |
| `esya/sacred-yataghan.webp` |  | 1 |
| `esya/bukrek-fang.webp` |  | 1 |
| `esya/bukrek-blade.webp` |  | 1 |
| `esya/boomerang.webp` |  | 1 |
| `esya/khopesh.webp` |  | 1 |
| `esya/pharaohs-nemes.webp` |  | 1 |
| `esya/kanabo.webp` |  | 1 |
| `esya/samurai-armor.webp` |  | 1 |
| `esya/roped-harpoon.webp` |  | 1 |
| `esya/war-scythe.webp` |  | 1 |
| `esya/gladiators-helm.webp` |  | 1 |
| `esya/captains-tricorn.webp` |  | 1 |
| `esya/frost-giants-axe.webp` |  | 1 |
| `esya/horned-helm.webp` |  | 1 |
| `esya/ice-devils-spear.webp` |  | 1 |
| `esya/antler-crown.webp` |  | 1 |
| `esya/bone-fiend-mask.webp` |  | 1 |
| `esya/bear-pelt-cloak.webp` |  | 1 |
| `esya/marksmans-eyepatch.webp` |  | 1 |
| `esya/soul-sack.webp` |  | 1 |
| `esya/lich-crown.webp` |  | 1 |
| `esya/floating-grimoire.webp` |  | 1 |
| `esya/goblin-kings-crown.webp` |  | 1 |
| `esya/barding.webp` |  | 1 |
| `esya/salamander-spear.webp` |  | 1 |
| `esya/oath-greatsword-l1.webp` |  | 1 |
| `esya/oath-greatsword-l2.webp` |  | 1 |
| `esya/oath-greatsword-l3.webp` |  | 1 |
| `esya/oath-greatsword-l4.webp` |  | 1 |
| `esya/oath-greatsword-l5.webp` |  | 1 |
| `esya/oath-greatsword-l6.webp` |  | 1 |
| `esya/oath-greatsword-l7.webp` |  | 1 |
| `esya/war-halberd-l1.webp` |  | 1 |
| `esya/war-halberd-l2.webp` |  | 1 |
| `esya/war-halberd-l3.webp` |  | 1 |
| `esya/war-halberd-l4.webp` |  | 1 |
| `esya/war-halberd-l5.webp` |  | 1 |
| `esya/war-halberd-l6.webp` |  | 1 |
| `esya/war-halberd-l7.webp` |  | 1 |
| `esya/rage-flail-l1.webp` |  | 1 |
| `esya/rage-flail-l2.webp` |  | 1 |
| `esya/rage-flail-l3.webp` |  | 1 |
| `esya/rage-flail-l4.webp` |  | 1 |
| `esya/rage-flail-l5.webp` |  | 1 |
| `esya/rage-flail-l6.webp` |  | 1 |
| `esya/rage-flail-l7.webp` |  | 1 |
| `esya/censer-mace-l1.webp` |  | 1 |
| `esya/censer-mace-l2.webp` |  | 1 |
| `esya/censer-mace-l3.webp` |  | 1 |
| `esya/censer-mace-l4.webp` |  | 1 |
| `esya/censer-mace-l5.webp` |  | 1 |
| `esya/censer-mace-l6.webp` |  | 1 |
| `esya/censer-mace-l7.webp` |  | 1 |
| `esya/arcane-staff-l1.webp` |  | 1 |
| `esya/arcane-staff-l2.webp` |  | 1 |
| `esya/arcane-staff-l3.webp` |  | 1 |
| `esya/arcane-staff-l4.webp` |  | 1 |
| `esya/arcane-staff-l5.webp` |  | 1 |
| `esya/arcane-staff-l6.webp` |  | 1 |
| `esya/arcane-staff-l7.webp` |  | 1 |
| `esya/eye-medallion-l1.webp` |  | 1 |
| `esya/eye-medallion-l2.webp` |  | 1 |
| `esya/eye-medallion-l3.webp` |  | 1 |
| `esya/eye-medallion-l4.webp` |  | 1 |
| `esya/eye-medallion-l5.webp` |  | 1 |
| `esya/eye-medallion-l6.webp` |  | 1 |
| `esya/eye-medallion-l7.webp` |  | 1 |
| `esya/war-fan-l1.webp` |  | 1 |
| `esya/war-fan-l2.webp` |  | 1 |
| `esya/war-fan-l3.webp` |  | 1 |
| `esya/war-fan-l4.webp` |  | 1 |
| `esya/war-fan-l5.webp` |  | 1 |
| `esya/war-fan-l6.webp` |  | 1 |
| `esya/war-fan-l7.webp` |  | 1 |
| `esya/boomerang-l1.webp` |  | 1 |
| `esya/boomerang-l2.webp` |  | 1 |
| `esya/boomerang-l3.webp` |  | 1 |
| `esya/boomerang-l4.webp` |  | 1 |
| `esya/boomerang-l5.webp` |  | 1 |
| `esya/boomerang-l6.webp` |  | 1 |
| `esya/boomerang-l7.webp` |  | 1 |
| `esya/chakram-l1.webp` |  | 1 |
| `esya/chakram-l2.webp` |  | 1 |
| `esya/chakram-l3.webp` |  | 1 |
| `esya/chakram-l4.webp` |  | 1 |
| `esya/chakram-l5.webp` |  | 1 |
| `esya/chakram-l6.webp` |  | 1 |
| `esya/chakram-l7.webp` |  | 1 |
| `esya/shadow-whip-l1.webp` |  | 1 |
| `esya/shadow-whip-l2.webp` |  | 1 |
| `esya/shadow-whip-l3.webp` |  | 1 |
| `esya/shadow-whip-l4.webp` |  | 1 |
| `esya/shadow-whip-l5.webp` |  | 1 |
| `esya/shadow-whip-l6.webp` |  | 1 |
| `esya/shadow-whip-l7.webp` |  | 1 |
| `esya/moon-sickle-l1.webp` |  | 1 |
| `esya/moon-sickle-l2.webp` |  | 1 |
| `esya/moon-sickle-l3.webp` |  | 1 |
| `esya/moon-sickle-l4.webp` |  | 1 |
| `esya/moon-sickle-l5.webp` |  | 1 |
| `esya/moon-sickle-l6.webp` |  | 1 |
| `esya/moon-sickle-l7.webp` |  | 1 |
| `esya/pact-blade-l1.webp` |  | 1 |
| `esya/pact-blade-l2.webp` |  | 1 |
| `esya/pact-blade-l3.webp` |  | 1 |
| `esya/pact-blade-l4.webp` |  | 1 |
| `esya/pact-blade-l5.webp` |  | 1 |
| `esya/pact-blade-l6.webp` |  | 1 |
| `esya/pact-blade-l7.webp` |  | 1 |
| `esya/knight-sword-l1.webp` |  | 1 |
| `esya/knight-sword-l2.webp` |  | 1 |
| `esya/knight-sword-l3.webp` |  | 1 |
| `esya/knight-sword-l4.webp` |  | 1 |
| `esya/knight-sword-l5.webp` |  | 1 |
| `esya/knight-sword-l6.webp` |  | 1 |
| `esya/knight-sword-l7.webp` |  | 1 |
| `esya/throwing-star-l1.webp` |  | 1 |
| `esya/throwing-star-l2.webp` |  | 1 |
| `esya/throwing-star-l3.webp` |  | 1 |
| `esya/throwing-star-l4.webp` |  | 1 |
| `esya/throwing-star-l5.webp` |  | 1 |
| `esya/throwing-star-l6.webp` |  | 1 |
| `esya/throwing-star-l7.webp` |  | 1 |
| `esya/wrist-blade-l1.webp` |  | 1 |
| `esya/wrist-blade-l2.webp` |  | 1 |
| `esya/wrist-blade-l3.webp` |  | 1 |
| `esya/wrist-blade-l4.webp` |  | 1 |
| `esya/wrist-blade-l5.webp` |  | 1 |
| `esya/wrist-blade-l6.webp` |  | 1 |
| `esya/wrist-blade-l7.webp` |  | 1 |
| `esya/crystal-dagger-l1.webp` |  | 1 |
| `esya/crystal-dagger-l2.webp` |  | 1 |
| `esya/crystal-dagger-l3.webp` |  | 1 |
| `esya/crystal-dagger-l4.webp` |  | 1 |
| `esya/crystal-dagger-l5.webp` |  | 1 |
| `esya/crystal-dagger-l6.webp` |  | 1 |
| `esya/crystal-dagger-l7.webp` |  | 1 |
| `esya/duelist-rapier-l1.webp` |  | 1 |
| `esya/duelist-rapier-l2.webp` |  | 1 |
| `esya/duelist-rapier-l3.webp` |  | 1 |
| `esya/duelist-rapier-l4.webp` |  | 1 |
| `esya/duelist-rapier-l5.webp` |  | 1 |
| `esya/duelist-rapier-l6.webp` |  | 1 |
| `esya/duelist-rapier-l7.webp` |  | 1 |
| `esya/war-axe-l1.webp` |  | 1 |
| `esya/war-axe-l2.webp` |  | 1 |
| `esya/war-axe-l3.webp` |  | 1 |
| `esya/war-axe-l4.webp` |  | 1 |
| `esya/war-axe-l5.webp` |  | 1 |
| `esya/war-axe-l6.webp` |  | 1 |
| `esya/war-axe-l7.webp` |  | 1 |
| `esya/war-bow-l1.webp` |  | 1 |
| `esya/war-bow-l2.webp` |  | 1 |
| `esya/war-bow-l3.webp` |  | 1 |
| `esya/war-bow-l4.webp` |  | 1 |
| `esya/war-bow-l5.webp` |  | 1 |
| `esya/war-bow-l6.webp` |  | 1 |
| `esya/war-bow-l7.webp` |  | 1 |
| `esya/war-yataghan-l1.webp` |  | 1 |
| `esya/war-yataghan-l2.webp` |  | 1 |
| `esya/war-yataghan-l3.webp` |  | 1 |
| `esya/war-yataghan-l4.webp` |  | 1 |
| `esya/war-yataghan-l5.webp` |  | 1 |
| `esya/war-yataghan-l6.webp` |  | 1 |
| `esya/war-yataghan-l7.webp` |  | 1 |
| `esya/siege-hammer-l1.webp` |  | 1 |
| `esya/siege-hammer-l2.webp` |  | 1 |
| `esya/siege-hammer-l3.webp` |  | 1 |
| `esya/siege-hammer-l4.webp` |  | 1 |
| `esya/siege-hammer-l5.webp` |  | 1 |
| `esya/siege-hammer-l6.webp` |  | 1 |
| `esya/siege-hammer-l7.webp` |  | 1 |
| `esya/headsman-axe-l1.webp` |  | 1 |
| `esya/headsman-axe-l2.webp` |  | 1 |
| `esya/headsman-axe-l3.webp` |  | 1 |
| `esya/headsman-axe-l4.webp` |  | 1 |
| `esya/headsman-axe-l5.webp` |  | 1 |
| `esya/headsman-axe-l6.webp` |  | 1 |
| `esya/headsman-axe-l7.webp` |  | 1 |
| `esya/harpoon-gun-l1.webp` |  | 1 |
| `esya/harpoon-gun-l2.webp` |  | 1 |
| `esya/harpoon-gun-l3.webp` |  | 1 |
| `esya/harpoon-gun-l4.webp` |  | 1 |
| `esya/harpoon-gun-l5.webp` |  | 1 |
| `esya/harpoon-gun-l6.webp` |  | 1 |
| `esya/harpoon-gun-l7.webp` |  | 1 |
| `esya/wayfarer-staff-l1.webp` |  | 1 |
| `esya/wayfarer-staff-l2.webp` |  | 1 |
| `esya/wayfarer-staff-l3.webp` |  | 1 |
| `esya/wayfarer-staff-l4.webp` |  | 1 |
| `esya/wayfarer-staff-l5.webp` |  | 1 |
| `esya/wayfarer-staff-l6.webp` |  | 1 |
| `esya/wayfarer-staff-l7.webp` |  | 1 |
| `esya/flying-sword-l1.webp` |  | 1 |
| `esya/flying-sword-l2.webp` |  | 1 |
| `esya/flying-sword-l3.webp` |  | 1 |
| `esya/flying-sword-l4.webp` |  | 1 |
| `esya/flying-sword-l5.webp` |  | 1 |
| `esya/flying-sword-l6.webp` |  | 1 |
| `esya/flying-sword-l7.webp` |  | 1 |
| `esya/katana-l1.webp` |  | 1 |
| `esya/katana-l2.webp` |  | 1 |
| `esya/katana-l3.webp` |  | 1 |
| `esya/katana-l4.webp` |  | 1 |
| `esya/katana-l5.webp` |  | 1 |
| `esya/katana-l6.webp` |  | 1 |
| `esya/katana-l7.webp` |  | 1 |
| `esya/tide-trident-l1.webp` |  | 1 |
| `esya/tide-trident-l2.webp` |  | 1 |
| `esya/tide-trident-l3.webp` |  | 1 |
| `esya/tide-trident-l4.webp` |  | 1 |
| `esya/tide-trident-l5.webp` |  | 1 |
| `esya/tide-trident-l6.webp` |  | 1 |
| `esya/tide-trident-l7.webp` |  | 1 |
| `esya/throwing-dagger-l1.webp` |  | 1 |
| `esya/throwing-dagger-l2.webp` |  | 1 |
| `esya/throwing-dagger-l3.webp` |  | 1 |
| `esya/throwing-dagger-l4.webp` |  | 1 |
| `esya/throwing-dagger-l5.webp` |  | 1 |
| `esya/throwing-dagger-l6.webp` |  | 1 |
| `esya/throwing-dagger-l7.webp` |  | 1 |
| `esya/spell-wand-l1.webp` |  | 1 |
| `esya/spell-wand-l2.webp` |  | 1 |
| `esya/spell-wand-l3.webp` |  | 1 |
| `esya/spell-wand-l4.webp` |  | 1 |
| `esya/spell-wand-l5.webp` |  | 1 |
| `esya/spell-wand-l6.webp` |  | 1 |
| `esya/spell-wand-l7.webp` |  | 1 |
| `esya/starhunger-gauntlet-l1.webp` |  | 1 |
| `esya/starhunger-gauntlet-l2.webp` |  | 1 |
| `esya/starhunger-gauntlet-l3.webp` |  | 1 |
| `esya/starhunger-gauntlet-l4.webp` |  | 1 |
| `esya/starhunger-gauntlet-l5.webp` |  | 1 |
| `esya/starhunger-gauntlet-l6.webp` |  | 1 |
| `esya/starhunger-gauntlet-l7.webp` |  | 1 |
| `esya/knight-shield-l1.webp` |  | 1 |
| `esya/knight-shield-l2.webp` |  | 1 |
| `esya/knight-shield-l3.webp` |  | 1 |
| `esya/knight-shield-l4.webp` |  | 1 |
| `esya/knight-shield-l5.webp` |  | 1 |
| `esya/knight-shield-l6.webp` |  | 1 |
| `esya/knight-shield-l7.webp` |  | 1 |
| `esya/folding-buckler-l1.webp` |  | 1 |
| `esya/folding-buckler-l2.webp` |  | 1 |
| `esya/folding-buckler-l3.webp` |  | 1 |
| `esya/folding-buckler-l4.webp` |  | 1 |
| `esya/folding-buckler-l5.webp` |  | 1 |
| `esya/folding-buckler-l6.webp` |  | 1 |
| `esya/folding-buckler-l7.webp` |  | 1 |
| `esya/calgi/calgi-keman-1.webp` |  | 1 |
| `esya/calgi/calgi-tef-1.webp` |  | 1 |
| `esya/calgi/calgi-baglama-1.webp` |  | 1 |
| `esya/calgi/calgi-ud-1.webp` |  | 1 |
| `esya/calgi/calgi-duduk-1.webp` |  | 1 |
| `esya/calgi/calgi-cembe-1.webp` |  | 1 |
| `esya/calgi/calgi-arp-1.webp` |  | 1 |
| `esya/calgi/calgi-sitar-1.webp` |  | 1 |
| `esya/calgi/calgi-koto-1.webp` |  | 1 |
| `esya/calgi/calgi-didgeridoo-1.webp` |  | 1 |
| `esya/calgi/calgi-pikap-1.webp` |  | 1 |
| `esya/calgi/calgi-gitar-1.webp` |  | 1 |
| `esya/calgi/calgi-erhu-1.webp` |  | 1 |
| `esya/calgi/calgi-balalayka-1.webp` |  | 1 |
| `esya/calgi/calgi-kalimba-1.webp` |  | 1 |
| `esya/calgi/calgi-virjinal-1.webp` |  | 1 |
| `esya/calgi/calgi-akordeon-1.webp` |  | 1 |
| `esya/calgi/calgi-carkli-viyola-1.webp` |  | 1 |
| `esya/wooden-whistle.webp` |  | 1 |
| `esya/steel-whistle.webp` |  | 1 |
| `esya/silver-whistle.webp` |  | 1 |
| `esya/golden-whistle.webp` |  | 1 |
| `esya/diamond-whistle.webp` |  | 1 |
| `esya/sapphire-whistle.webp` |  | 1 |
| `esya/ruby-whistle.webp` |  | 1 |
| `esya/emerald-whistle.webp` |  | 1 |
| `esya/crystal-whistle.webp` |  | 1 |
| `esya/amethyst-whistle.webp` |  | 1 |
| `esya/chromatic-whistle.webp` |  | 1 |
| `esya/metallic-whistle.webp` |  | 1 |
| `esya/whistle-of-hexonia.webp` |  | 1 |
| `esya/phoenix-whistle.webp` |  | 1 |
| `esya/bukrek-whistle.webp` |  | 1 |
| `esya/tarrasque-whistle.webp` |  | 1 |
| `esya/dagger.webp` |  | 1 |
| `esya/handaxe.webp` |  | 1 |
| `esya/javelin.webp` |  | 1 |
| `esya/mace.webp` |  | 1 |
| `esya/quarterstaff.webp` |  | 1 |
| `esya/spear.webp` |  | 1 |
| `esya/greatclub.webp` |  | 1 |
| `esya/light-hammer.webp` |  | 1 |
| `esya/sickle.webp` |  | 1 |
| `esya/light-crossbow.webp` |  | 1 |
| `esya/shortbow.webp` |  | 1 |
| `esya/battleaxe.webp` |  | 1 |
| `esya/flail.webp` |  | 1 |
| `esya/glaive.webp` |  | 1 |
| `esya/greataxe.webp` |  | 1 |
| `esya/greatsword.webp` |  | 1 |
| `esya/halberd.webp` |  | 1 |
| `esya/longsword.webp` |  | 1 |
| `esya/maul.webp` |  | 1 |
| `esya/morningstar.webp` |  | 1 |
| `esya/rapier.webp` |  | 1 |
| `esya/scimitar.webp` |  | 1 |
| `esya/shortsword.webp` |  | 1 |
| `esya/trident.webp` |  | 1 |
| `esya/warhammer.webp` |  | 1 |
| `esya/whip.webp` |  | 1 |
| `esya/hand-crossbow.webp` |  | 1 |
| `esya/heavy-crossbow.webp` |  | 1 |
| `esya/longbow.webp` |  | 1 |
| `esya/club.webp` |  | 1 |
| `esya/dart.webp` |  | 1 |
| `esya/sling.webp` |  | 1 |
| `esya/lance.webp` |  | 1 |
| `esya/pike.webp` |  | 1 |
| `esya/war-pick.webp` |  | 1 |
| `esya/blowgun.webp` |  | 1 |
| `esya/musket.webp` |  | 1 |
| `esya/pistol.webp` |  | 1 |
| `esya/padded-armor.webp` |  | 1 |
| `esya/leather-armor.webp` |  | 1 |
| `esya/studded-leather-armor.webp` |  | 1 |
| `esya/hide-armor.webp` |  | 1 |
| `esya/chain-shirt.webp` |  | 1 |
| `esya/scale-mail.webp` |  | 1 |
| `esya/breastplate.webp` |  | 1 |
| `esya/half-plate-armor.webp` |  | 1 |
| `esya/ring-mail.webp` |  | 1 |
| `esya/chain-mail.webp` |  | 1 |
| `esya/splint-armor.webp` |  | 1 |
| `esya/plate-armor.webp` |  | 1 |

Tür `src/rules/itemCategory.ts` (`itemKind`: SRD sihirli eşya türü + ad sözcükleri), nadirlik `itemTier` → `nadirlikRengi` (yalnız sihirli eşyada; renkler oluşturucunun kenar şeridiyle aynı: olağandışı yeşil, nadir mavi, çok nadir mor, efsanevi turuncu).

## (c) Canavarlar (330)

Jeton: `public/monsters/<kimlik>.webp` (256×256; `monsterAvatar`). **568/330 dosyası var, silüet ya da yer tutucu yok** (yer tutucu baş harfli daire yalnız Game Master'ın eklediği özel canavarda). Klasör 352 dosya = 330 ana + 22 `-uyku`; çözülmüş piksel özdeşliğiyle 352 farklı görüntü.

**Genel (0):** ejderhaların dört yaşı (wyrmling, young, adult, ancient) aynı görüntü, 0 renk: . Uyuyan varyant (`-uyku`, 22): `adult-gold-dragon`, `adult-red-dragon`, `ancient-gold-dragon`, `ancient-red-dragon`, `bandit-captain`, `bandit`, `brown-bear`, `dire-wolf`, `goblin-warrior`, `gold-dragon-wyrmling`, `hell-hound`, `hill-giant`, `hobgoblin-warrior`, `minotaur-of-baphomet`, `ogre`, `owlbear`, `red-dragon-wyrmling`, `troll`, `wolf`, `wyvern`, `young-gold-dragon`, `young-red-dragon`.

| Boyut | Kayıt | Görsel ölçek (`token-sizes.json`) | Jeton çapı / altıgen yüksekliği | `multiHex` açıkken altıgen |
|---|---|---|---|---|
| T | 25 | 0,30 | 0,22 | 1 |
| S | 23 | 0,50 | 0,36 | 1 |
| M | 126 | 1,00 | 0,72 | 1 |
| L | 107 | 1,50 | 1,08 | 3 |
| H | 34 | 2,00 | 1,44 | 7 |
| G | 15 | 4,00 | 2,88 | 19 |

## (d) Tür (10), alt soy (41), sınıf (12), alt sınıf (120)

- **Tür:** 10/10 jeton (`characters/<tür>-<male|female>-<sınıf>.webp`, 216 sınıf-genel jeton = 9 tür × 2 cinsiyet × 12 sınıf; Dragonborn'da sınıf-genel jeton yok (`data/jeton-genel.json`), temsilci Gariban; Gariban `-GR` 240). Eşlemede temsilci jeton erkek Fighter; ırk ölçeği `token-sizes.json` `race` (Halfling/Gnome 0,5 … Goliath 1,4).
- **Alt soy:** 41 = 38 tür soyu + 3 Göksel Uyanış; ayrı jeton yok, görünüm ırk jetonuna katman (Kuyruk AS1c: `lineageLook`, `Avatar.look`). Kayda özel görünüm **34**, ırk tabanıyla aynı **7** (hepsi `alt-soy-gorunum.json` `orijinal: true` ya da bilinçli boyasız: `elf/wood-elf`, `gnome/forest-gnome`, `goliath/stone`, `halfling/slender`, `human/khadyrga`, `orc/wildwood`, `tiefling/infernal`).
  - Human ten tonları (AS1b/AS1c): 3 ton (Orijinal boyasız, Koyu, Altın), kültür eşlemesi Tenhausser → Koyu, Khadyrga → Orijinal, Saf Kent → Altın, Sur Dışı üçü (varsayılan Orijinal) + Sürgün; ten maskesi `public/characters/maske/human-*`.
  - Kanat: `data/kanat-esleme.json` 3 slot (Tiefling Winged, Celestial Kırık Kanat 3+, Dragonborn 5+); Dragonborn kanat sürümü KW2: taban `dragonborn.webp` + zar + pençe katmanı, soy rengine göre palet; 4 jeton kendi çiziminde kanatlı (`kanatsiz`). `public/kanat/` 7 görsel; `melek-acik.webp` hiçbir slota bağlı değil (kullanılmayan).
  - Ayrıntı: aşağıdaki tablo (görünüm parçaları).

| Alt soy | Durum | Görünüm |
|---|---|---|
| `dragonborn/black` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/blue` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/brass` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/bronze` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/copper` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/gold` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/green` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/red` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/silver` | var | soy rengi, kanat 5+. seviye |
| `dragonborn/white` | var | soy rengi, kanat 5+. seviye |
| `dwarf/crag` | var | soy rengi |
| `dwarf/knoll` | var | oran 1.04×1 |
| `dwarf/undervault` | var | soy rengi |
| `elf/drow` | var | soy rengi |
| `elf/high-elf` | var | soy rengi |
| `elf/wood-elf` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `gnome/forest-gnome` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `gnome/rock-gnome` | var | soy rengi |
| `gnome/subterranean` | var | soy rengi |
| `goliath/cloud` | var | soy rengi |
| `goliath/fire` | var | soy rengi |
| `goliath/frost` | var | soy rengi |
| `goliath/hill` | var | soy rengi |
| `goliath/stone` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `goliath/storm` | var | soy rengi |
| `halfling/slender` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `halfling/sturdy` | var | oran 1.07×0.93 |
| `human/tenhausser` | var | ten tonu Koyu |
| `human/khadyrga` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `human/pure-city` | var | ten tonu Altın |
| `human/outwall` | var | ten tonu seçilebilir (Orijinal, Koyu, Altın) |
| `orc/glacier` | var | soy rengi |
| `orc/wildwood` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `orc/fen` | var | soy rengi |
| `tiefling/abyssal` | var | soy rengi |
| `tiefling/chthonic` | var | soy rengi |
| `tiefling/infernal` | genel | orijinal görünüm (ırk tabanı; kullanıcı kararı) |
| `tiefling/winged` | var | soy rengi, kanat (tiefling-kanatli) |
| `celestial/parlayan-ruh` | var | hale |
| `celestial/gece-gozyasi` | var | CSS filtresi |
| `celestial/kirik-kanat` | var | kanat (celestial-kirik-kanat) |

- **Sınıf:** 12/12 sınıf-genel jeton. Eldritch Invocation (28) ve Metamagic (10) DUNGEONDEX-DUZEN'den beri ayrı Dungeondex kategorisi, görselsiz (glif; bkz. g).
- **Alt sınıf:** 124 (jeton tabloları `data/<sınıf>-jeton.json`; Barış Alanı kaldırıldı, Birlik Manastırı hücresini paylaşırdı). **Gerçek jeton 124/124, yedek 0**; her alt sınıfın kendi hücresi ve 10 tür × izinli cinsiyet jetonu var (cinsiyet kısıtı: Karadul yalnız kadın, İmparator yalnız erkek; ikinci form: Pehlivan 10+). **İçerik eksik 0/124** bu ortamda (yerel `icerik/`); tarayıcıda `icerik/` yoksa yalnız 12 bizim alt sınıf yüklenir (108/120 "içerik eksik"), jeton yine çözülür (jeton tablosu içerikten bağımsız).

## (e) Durumlar, yüzeyler, nesneler, alanlar, zar temaları

- **Durum (15):** 15/15 ikon (`sprites/efekt-ikon-*`); döngü şeridi 8 (charmed, frightened, grappled, incapacitated, paralyzed, poisoned, restrained, stunned); CSS jeton filtresi 6 (petrified, blinded, invisible, unconscious, prone, exhaustion). Savaş rozetinde Blinded, Petrified, Unconscious ikonu bilinçli olarak yok (E1: karartma, taş filtresi, yüzen Z; test `damageFloats.test.ts`); bu üç ikon yalnız galeri/vitrinde. Ekranda en çok 8 döngü animasyonu (`statusFx`), efekt bütçesi ekranda 12, jeton başına 2.
- **Yüzey (10):** sprite 10; yok: —.
- **Harita nesnesi (34):** sprite 34 (oilBarrel, powderKeg, chest, table, door, gate, brazier, lever, statueEye, tent, tree, bridge, bonePile, plaque, boulderPile, cauldron, iceSeal, crackedWall, key, benchLeg, chain, bucket, cudgel, ballista, frozenFall, rock, droppedItem, spellbook, sword, statue, potion, wand, amulet, ring), emoji 0: .
- **Büyü alanı (savaştaki 36 kalıcı alan):** doku 36, varsayılan aura 0 (), renkli altıgen yer tutucusu 0 ().
- **Zar teması:** `zar-gorselleri.json` 80 tema; görsel seti (d4…d100, 7 görsel) 80; seti olmayan 0 (: `seti` yazılı, klasör yok → klasik görsel + 3D renkleri). **72 → 100 sorunu:** kullanıcı hedefi 100 tema; veride 80 tanımlı, yalnız 80'ünün görseli var. 100'e ulaşmak için 20 yeni tema kimliği (henüz yok; uydurma kimlik eklenmedi, karar kullanıcıda) + 9 Alignment seti = 20 ham sayfa (`assets-ham/zarlar/zar-<tema>.jpg` → `npm run zarlar`). Kategori dağılımı: (malzeme) 12, (sinif) 12, (irk) 10, (harita) 15, (dusman) 12, (esya) 2, (hizalanma) 9, (boss) 8.

## (f) Jeton / altıgen oranı ve mobil okunabilirlik

Dünya ölçüsü 15×7 = 1280×715; altıgen eni 111,3 px, yüksekliği 95,3 px; Medium jeton çapı 0,72 × yükseklik = 68,6 px (`TOKEN_R`); rozet 22 px, aralık 20 px, en çok 3 + "+N". Ölçek yalnız görsel (`tokenScale`); `multiHex` kapalıyken her yaratık tek altıgen, büyük jeton komşu altıgenlere taşar (`drawOrder` küçükleri üste alır).

| Boyut | Ölçek | Kapalı: jeton çapı (altıgen yüksekliği) | Açık: gövde altıgeni | Açık: gövde yüksekliği (altıgen) | Açık: jeton/gövde |
|---|---|---|---|---|---|
| M | 1,0 | 0,72 | 1 | 1,0 | %72 |
| L | 1,5 | 1,08 | 3 | 2,0 | %54 |
| H | 2,0 | 1,44 | 7 | 3,0 | %48 |
| G | 4,0 | 2,88 | 19 | 5,0 | %58 |

Kapalıyken (varsayılan) Large 1,08, Huge 1,44, Gargantuan 2,16 altıgen yüksekliğinde çizilir: tek altıgende duran yaratık için okunur, komşuya taşma bilinçli. Açıkken jeton gövdenin yarısı kadar kalır (Huge ≈ %48, Gargantuan ≈ %43): gövde tabanı (`.body-base`) gövdeyi gösterir ama jeton küçük görünür. Öneri: `multiHex` açıkken ölçek = gövde yüksekliği × 0,72 (ayrı görev; bu görevde değiştirilmedi, deneysel anahtar).

| Ekran | Ölçek (zoom 1) | Altıgen eni | Medium jeton | Tiny jeton | Huge jeton | Rozet | Not |
|---|---|---|---|---|---|---|---|
| 1280×800 (masaüstü) | 1,000 | 111,3 px | 68,6 px | 20,6 px | 137,3 px | 22,0 px | — |
| 844×390 (telefon yatay) | 0,545 | 60,7 px | 37,4 px | 11,2 px | 74,9 px | 12,0 px | rozet küçük |
| 390×844 (telefon dikey) | 0,305 | 33,9 px (< 44 px dokunma sınırı) | 20,9 px | 6,3 px | 41,8 px | 6,7 px | rozet ve Tiny jeton okunmaz |

Efekt kalabalığı: ekranda en çok 12 animasyonlu efekt + 8 durum döngüsü, jeton başına 2 katman, rozet 3 + "+N"; 390 px enli dikey ekranda 15 sütun sığdığı için bir altıgene ≈ 26 px düşer ve 3 rozet jetondan geniş olur. Geniş haritalarda kamera yakınlaştırır (en çok 2,5×; alt sınır altıgen ≥ 44 px); klasik 15×7 haritada yakınlaştırma yok. Öneri: dar dikey ekranda (ölçek < 0,5) rozetleri tek "+N" rozetine indirmek ve klasik haritada da kamerayı açmak (tasarım kararı; bu görevde kod değişmedi).

## (g) Sınıf özellikleri, feat, Invocation, Metamagic, geçmiş, büyü okulu, hasar türü

| Grup | Kayıt | Bugün ikon/glif | Gösterildiği ekranlar | Önerilen çözüm | Kayda özel resim gerekir |
|---|---|---|---|---|---|
| Sınıf özelliği (SRD tablo satırı) | 185 benzersiz (258 satır); mekanik türü: bonus 12, passive 107, free 9, (mekaniksiz/genel satır) 48, reaction 4, action 4, resource 1 | yok (savaş menüsünde yalnız "hızlı" yazı rozeti) | oluşturucu "Sınıf güçlerin", karakter kâğıdı, savaş Özel menüsü, Dungeondex sınıf kartı | ortak çerçeve + eylem türü glifi (`eylem-action/bonus/reaction/passive/free/resource`) | 0 |
| Feat | 17 (Origin 4, General 2, Fighting Style 4, Epic Boon 7) | yok | oluşturucu (köken/ASI adımı), kâğıt, Dungeondex | çerçeve + kategori glifi (`feat-origin/general/fighting-style/epic-boon`) | 0 |
| Eldritch Invocation | 28 | yok | oluşturucu (Warlock), kâğıt, Dungeondex | çerçeve + `invocation` glifi | 0 |
| Metamagic | 10 | yok | oluşturucu (Sorcerer), savaş büyü seçicisi, Dungeondex | çerçeve + `metamagic` glifi | 0 |
| Geçmiş | 18 | yok | oluşturucu "Karakter"/hikâye adımı, Dungeondex | çerçeve + `gecmis` glifi (vitrin için isteğe bağlı sahne resmi: 18) | 0 (isteğe bağlı 18) |
| Büyü okulu | 8 (Abjuration, Conjuration, Divination, Enchantment, Evocation, Illusion, Necromancy, Transmutation) | yok | Dungeondex büyü kartı başlığı ve süzgeci | çerçeve + okul glifi (`okul-*`); büyü kartının yedeği de bu | 0 |
| Hasar türü | 13 | 4 emoji yalnız hasar sayısında (ateş 🔥, zehir ☠, soğuk ❄, asit 💧: `damageFloats.ts` `FLOAT_ICON`) | savaş hasar sayıları, günlük, Dungeondex olgu satırı | çerçeve + hasar glifi (`hasar-*`, 13) | 0 |

Bütün glifler eşlemenin `yedekler` tablosunda (tek kaynak); galeri ve vitrin aynı çerçeveyi çizer. Kayda özel resim gerektiren yok: bu grupların ayırt edici bilgisi metin (ad, tür, maliyet), resim değil.

## (h) İkon kullanan ekranlar ve eşya ikonu

| Ekran | Dosya | Görsel/ikon kullanımı | Eşya gösterimi |
|---|---|---|---|
| Ana menü ve karakter listesi | `src/screens/Screens.tsx` | logo, 10 SVG simge (`ui/icons.tsx`), karakter jetonu (`CharacterFigure`), kaynak ikonları (`ResourceChip`) | — |
| Karakter sihirbazı: donanım | `src/screens/builder/Equipment.tsx` | yok (çağrı yaratığı listesinde canavar jetonu: `builder/Features.tsx`) | **yalnız ad** + etki seviyesi kenar şeridi (CSS) |
| Karakter sihirbazı: önizleme | `src/screens/Builder.tsx` | `CharacterFigure` (jeton + alt soy görünümü) | — |
| Karakter kartı | `src/screens/sheet/SheetView.tsx` | jeton (`AvatarBadge`) | **yalnız ad** |
| Savaş: saldırı menüsü | `src/MapBattle.tsx` | halka menü yazı; durum rozetleri (ikon + emoji), kaynak ikonları, efektler | silah **yalnız ad** |
| Savaş: Eşya menüsü (`item-<kimlik>`) | `src/MapBattle.tsx` | yazı | iksir/eşya **yalnız ad** (+ adet) |
| Savaş haritası nesneleri | `src/MapBattle.tsx` | 2 sprite, 32 emoji (`nesneler.json` `icon`) | yerdeki eşya 🗡, iksir 🧪, değnek 🪄 emoji |
| Game Master kurulumu | `src/screens/GmScreen.tsx` | harita küçük resimleri, özel canavarın yüklenen görseli (canavar listesi metin) | — |
| Dungeondex | `src/screens/Dungeondex.tsx` | yok (kart yalnız metin) | **yalnız ad** |
| Serüven: dükkân | `src/screens/YerlesimHub.tsx` `HubShop` | yok | **yalnız ad** + fiyat |
| Serüven: han | `src/screens/YerlesimHub.tsx` `HubInn` | yok | eşya yok |
| Sefer haritası ve ödül sahnesi | `src/screens/SeferMap.tsx` | harita görseli, düğüm küçük resimleri | iksir 🧪 emoji |
| Zar seçici / tepsi | `src/ui/DiceStep.tsx`, `DiceTray.tsx` | zar görselleri (63 set) | — |

**Sonuç:** eşya ikonu hiçbir ekranda gösterilmiyor (6 ekranda yalnız ad, 2 yerde emoji). İkon gelince tek bileşen (çerçeve + `ref` ya da glif + nadirlik rengi) bu altı yere eklenebilir; eşleme JSON'u hazır.

## Öneri (sıra)

1. Eşya ikonları (1127; önce 319 sihirli eşya ve 38 silah): Gemini, 128 px saydam, `public/esya/<kimlik>.webp`; eşleme betiği dosyayı görünce `kaynak: ikon` yapar (yeniden `npm run dd-gorsel`).
2. Görselsiz büyülerin kart ikonları (savaş dışı 108 + savaşta 0): `public/buyu/<kimlik>.webp` (betik görünce `kaynak: ikon`).
3. Harita nesnesi sprite'ları (0 emoji): mevcut `nesne-<ad>` hattı (`npm run sprite-ice`).
4. Zar: 0 Alignment seti, sonra 100 hedefine 20 tema (önce kimlik listesi kullanıcıdan).
5. Mobil: dar dikey ekranda rozet ölçeği ve klasik haritada kamera (kod görevi).
6. İsteğe bağlı: genel efektli savaş büyülerine özel hücreler, ejderha yaşları, 5 alan dokusu, `warning` yüzeyi.

## Yöntem ve yeniden üretim

- `npm run dd-gorsel` (yazmadan denetim: `npm run dd-gorsel -- --kuru`); test `src/dungeondex/gorselEsleme.test.ts` (her Dungeondex kaydı eşlemede, her `ref` public/ dosyasına ya da `yedekler` anahtarına çözülüyor, efekt kimlikleri kayıtlı).
- Görsel eklenince yeniden çalıştırılır; eşleme ve bu belge kendiliğinden güncellenir. Eşya ve büyü ikonu klasörleri (`public/esya/`, `public/buyu/`) henüz yok; betik varsa okur.

