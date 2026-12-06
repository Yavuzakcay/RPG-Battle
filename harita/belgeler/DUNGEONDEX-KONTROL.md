# Dungeondex kontrolü (FUZYON-KUYRUK 4, 2026-12-05)

Tarama aracı: `npx vite-node scripts/dungeondex-kontrol.ts [-- --json <yol>]` (yalnız ölçüm; yerel `icerik/` ile, kâğıt bosslar
motorla tam türetilmiş, TR ve EN arayüz ayrı ayrı kurulur). Aşağıdaki sayılar bu görevin düzeltmelerinden sonraki çalıştırmadan.

## 1. Sayılar

| Kategori | Kayıt |
|---|---|
| Büyü | 339 |
| Eşya | 823 |
| Canavar | 451 |
| Tür / alt soy | 10 / 38 |
| Sınıf / alt sınıf | 12 / 121 |
| Invocation / Metamagic | 28 / 10 |
| Feat / Geçmiş / Durum | 17 / 12 / 15 |

**Canavar dökümü (451):** SRD 330 · yeni yaratık (`yeni-1`) 35 · füzyon 26 · Mühür Ruhu (`katalog-1`) 30 · Kadim yaratık ve mücevher
ejderhası (`katalog-f2`) 27 · kâğıt boss (Hex, Tarvok, Mora) 3.

**Game Master "Tüm canavarlar": 391** (+ Boss atölyesinde kayıtlı canavarlar). 330 SRD + 35 yeni + 26 füzyon.
**Fark 60 bilinçli:** Mühür Ruhu 30, Kadim/mücevher 27 ve kâğıt boss 3 Game Master seçicisinde yok (`selectableKatalogMonsters`
yalnız `yeni-1` ve `fuzyon`; kâğıt bosslar kayıtlı düşman olarak Serüven/sim yolundan gelir). Dungeondex dışında kalan katalog
kaydı 2: `dragon-of-hexonia-b`, `kozmik-anka-savas` (kadim `dexGizli`: aynı yaratığın savaş varyantı).

**Hedef 500:** depoda 500'lük bir hedef tanımı bulunamadı (belgelerde ve verilerde yok). 451'den 500'e 49 kayıt eksik; bunlar
yeni veri gerektirir (yeni yaratık/boss kaydı). Aday kaynaklar: Kara Malek'in 7 renk görünümü (`data/yeni-canavar-gorsel.json`
`karaMalek`; görsel var, stat bloğu yok, "3. görev"e bırakılmış), Kaşgarlı Mamut (NPC, stat yok). Görev kuralı gereği eklenmedi.

**Füzyon sekmesi: 26** (`kaynak: fuzyon` işaretli 26 kaydın hepsi; ad kalıbına bakılmaz).

## 2. Düzeltilenler (yalnız gösterim)

| Sorun | Düzeltme |
|---|---|
| Mora kartında Zihin Bükücü yok: `bossCard` boss profilinin `zihinAtlama` alanını hiç okumuyordu | Kartın "Özellikler ve eylemler" bölümüne satır (ad profilden TR/EN, DC'ler profilden; `strings.tr2.ts`/`strings.en.ts` `dex.boss.mind`) |
| 4 canavarın `faz2` bloğu kartta yok (yalnız Mühür Ruhu kartı yazıyordu): Zincirli Heykel (Chained Colossus), Gonca-i Bükrek, Cosmic Phoenix (Kozmik Anka), Titan of Nightmare | Kartta "Faz 2" bölümü (veri notu TR/EN) |
| Füzyonlar ayrı listelenemiyordu | Canavar listesinde "Tüm canavarlar / Füzyon" sekmeleri; Game Master listesinde "Füzyon" katı |

## 3. Temiz çıkanlar

- **Kırık bağlantı: 0** ("İlgili kayıtlar" bağlantılarının hepsi var olan bir kayda ya da boş olmayan bir süzgece gidiyor; boss
  kartlarında Hex 34, Tarvok 2, Mora 47 bağlantı).
- **Canavar görseli: eksik 0** (451 kaydın vitrin görseli `public/` altında var; kâğıt bossların portresi `boss/<id>.webp`).
- **Özellik/eylem satırı olmayan canavar: 0**; 2032 satırın hepsinde TR açıklama ve EN karşılığı var ("henüz yok" 0).
- **Kart TR/EN kapsamı:** bütün kategorilerde TR'si olan her açıklamanın EN karşılığı var (EN eksik 0). Tür (9) ve alt sınıf (121)
  kartlarında gövde açıklaması yok, tasarım gereği: metin özellik satırlarında (tür 49, alt sınıf 536 satır; TR ve EN eksik 0).
- **Efsanevi eylemi olup kartta görünmeyen: 0.**
- **Boss kartları:**

| Boss | CR | AC | HP | LR | Efsanevi | Faz 2 | Eşya | Büyü | Zihin Bükücü |
|---|---|---|---|---|---|---|---|---|---|
| Hex, Princeps Tenebrarum | 24 | 18 | 191 | 3 | 3 | var | 2 | 32 | — |
| Dağezen Tarvok | 22 | 20 | 239 | 3 | 3 | var | 2 | 0 | — |
| Al-İha Mora | 21 | 16 | 260 | 3 | 3 | var | 2 | 46 | var (bu görevde) |

## 4. Yalnız rapor (veri ya da mekanik gerektirir)

1. **Mora zincir DC'si 18 idi, beklenen 16: düzeltildi (2026-12-06, kullanıcı kararı).** `data/kagit-dusmanlar.json`
   `mora…zihinAtlama.dc` 16; MORA-CUBBE-VE-DENGE (c) sapması kapandı. Eski kayıtlar kendi kopyalarıyla DC 18'de kalır (DECISIONS.md
   FUZYON-KUYRUK). Diğer değerler beklenenle aynı: boş beden kaçınma DEX DC 14 (Kör Nokta Cübbesi taşınırken), açılış bonus eylemle
   ilk oynayacak düşmana. Kart DC'yi veriden yazar ("WIS DC 16").
2. **Mora savaşta Zihin Bükücü'yü kullanıyor** (`npx vite-node src/sim/moraTamGuc.ts -- 1 --seviye 16 --parti boss-hedef --senaryo col`,
   tek savaş): açılış hamlesi 1, zincir denemesi 39, başarılı atlama 22, bedene dönüş 8. Aynı dökümde "yapay zekâ seçmiyor" listesinde
   Mora'nın birçok büyüsü var (Forcecage, Dominate Person, Mass Suggestion dahil; tek tohum, zincir eylem ekonomisini dolduruyor):
   denge/YZ incelemesi ayrı iş.
3. **Kara Malek formları Dungeondex'te yok:** 7 renk görünümü yalnız görsel (`yeni-canavar-gorsel.json` `karaMalek`, "bağlanmaz");
   stat bloğu ve kayıt kimliği yok. Kart için veri gerekir.
4. **Görseli bekleyen (canavar dışı) kayıtlar: 223**, hepsi tasarım gereği yedek ya da genel görselle çiziliyor
   (`data/dungeondex-gorsel-esleme.json` `durum`): büyü genel 40 + yedek 109, alt soy genel 7, Invocation 28, Metamagic 10, feat 17,
   geçmiş 12 yedek. Liste `npm run dd-gorsel` → `harita/belgeler/GORSEL-EKSIK.csv`.
5. **Kartta ayrı satırı olmayan 5 saldırı**, hepsi motorun iç kopyası (veri eksiği değil): Seahorse ve Shrieker Fungus "Vuruş"
   (saldırısı olmayan yaratığın yer tutucusu), Wereboar/Werebear silahın menzilli kopyası, Sphinx of Valor'un Roar'u üç aşamaya bölünmüş
   hâli (kartta tek "Roar" satırı).
6. **Boss kartında Faz 2 geçici can satırının adı "—"** (Hex, Tarvok, Mora): satır adı boş bırakılmış, metin "Geçici can: …". Gösterim
   tercihi; dokunulmadı.

## Ek: görseli bekleyen 223 kayıt (canavar dışı)

Kategori ve durum başına (`data/dungeondex-gorsel-esleme.json` `durum`; `genel`: ortak okul/tür görseli, `yedek`: glif yedeği). Kaynak: `npx vite-node scripts/dungeondex-kontrol.ts -- --json <yol>`.

**Büyü, genel (40):** `acid-splash`, `guidance`, `shocking-grasp`, `burning-hands`, `find-familiar`, `heroism`, `hideous-laughter`, `mage-armor`, `barkskin`, `dragons-breath`, `enhance-ability`, `find-steed`, `protection-from-poison`, `shatter`, `animate-dead`, `beacon-of-hope`, `gaseous-form`, `protection-from-energy`, `stinking-cloud`, `vampiric-touch`, `dimension-door`, `freedom-of-movement`, `giant-insect`, `stoneskin`, `vitriolic-sphere`, `cone-of-cold`, `modify-memory`, `tree-stride`, `circle-of-death`, `eyebite`, `freezing-sphere`, `heal`, `fire-storm`, `resurrection`, `mind-blank`, `sunburst`, `mass-heal`, `power-word-heal`, `true-resurrection`, `weird`

**Büyü, yedek (109):** `druidcraft`, `elementalism`, `mage-hand`, `mending`, `message`, `minor-illusion`, `prestidigitation`, `thaumaturgy`, `alarm`, `comprehend-languages`, `create-or-destroy-water`, `detect-evil-and-good`, `detect-magic`, `detect-poison-and-disease`, `disguise-self`, `floating-disk`, `goodberry`, `identify`, `illusory-script`, `purify-food-and-drink`, `silent-image`, `speak-with-animals`, `unseen-servant`, `animal-messenger`, `arcane-lock`, `arcanists-magic-aura`, `augury`, `detect-thoughts`, `enthrall`, `find-traps`, `gentle-repose`, `knock`, `locate-animals-or-plants`, `locate-object`, `magic-mouth`, `prayer-of-healing`, `rope-trick`, `zone-of-truth`, `clairvoyance`, `create-food-and-water`, `glyph-of-warding`, `magic-circle`, `major-image`, `meld-into-stone`, `nondetection`, `phantom-steed`, `sending`, `speak-with-dead`, `speak-with-plants`, `tiny-hut`, `tongues`, `water-breathing`, `arcane-eye`, `divination`, `fabricate`, `hallucinatory-terrain`, `locate-creature`, `private-sanctum`, `secret-chest`, `stone-shape`, `awaken`, `commune`, `commune-with-nature`, `contact-other-plane`, `creation`, `dream`, `geas`, `hallow`, `legend-lore`, `passwall`, `planar-binding`, `raise-dead`, `reincarnate`, `scrying`, `seeming`, `telepathic-bond`, `teleportation-circle`, `contingency`, `create-undead`, `find-the-path`, `forbiddance`, `guards-and-wards`, `heroes-feast`, `instant-summons`, `magic-jar`, `move-earth`, `planar-ally`, `programmed-illusion`, `transport-via-plants`, `wind-walk`, `word-of-recall`, `magnificent-mansion`, `mirage-arcane`, `project-image`, `regenerate`, `sequester`, `simulacrum`, `symbol`, `teleport`, `antipathy-sympathy`, `clone`, `control-weather`, `demiplane`, `tsunami`, `astral-projection`, `foresight`, `gate`, `imprisonment`, `wish`

**Alt soy, genel (7):** `elf/wood-elf`, `gnome/forest-gnome`, `goliath/stone`, `halfling/slender`, `human/khadyrga`, `orc/wildwood`, `tiefling/infernal`

**Invocation, yedek (28):** `agonizing-blast`, `armor-of-shadows`, `ascendant-step`, `devils-sight`, `devouring-blade`, `eldritch-mind`, `eldritch-smite`, `eldritch-spear`, `fiendish-vigor`, `gaze-of-two-minds`, `gift-of-the-depths`, `gift-of-the-protectors`, `investment-of-the-chain-master`, `lessons-of-the-first-ones`, `lifedrinker`, `mask-of-many-faces`, `master-of-myriad-forms`, `misty-visions`, `one-with-shadows`, `otherworldly-leap`, `pact-of-the-blade`, `pact-of-the-chain`, `pact-of-the-tome`, `repelling-blast`, `thirsting-blade`, `visions-of-distant-realms`, `whispers-of-the-grave`, `witch-sight`

**Metamagic, yedek (10):** `careful`, `distant`, `empowered`, `extended`, `heightened`, `quickened`, `seeking`, `subtle`, `transmuted`, `twinned`

**Feat, yedek (17):** `ability-score-improvement`, `alert`, `archery`, `boon-of-combat-prowess`, `boon-of-dimensional-travel`, `boon-of-fate`, `boon-of-irresistible-offense`, `boon-of-spell-recall`, `boon-of-the-night-spirit`, `boon-of-truesight`, `defense`, `grappler`, `great-weapon-fighting`, `magic-initiate`, `savage-attacker`, `skilled`, `two-weapon-fighting`

**Geçmiş, yedek (12):** `soldier`, `sage`, `ciftci`, `buz-madencisi`, `denizci`, `acolyte`, `avci-izci`, `sifaci-yardimcisi`, `soylu`, `gezgin-ozan`, `criminal`, `tuccar`
