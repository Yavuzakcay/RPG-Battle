# Bumerang ve yuvalı silah/zırh aileleri planı (Görev BUMERANG)

Yalnız plan; kod yok. Kullanıcı onaylı mekanik donması istisnası (bumerang geri dönme kuralı + silah yuvası). Kaynak: `birlesik` d7dbad7a (kural sürümü 146, kayıt sürümü `SAVE_VERSION` 41). PR'lar `birlesik`'e açılır; birleştirme kullanıcı onayıyla. PR 84 (jeton sığdırma) ve PR 86 birleşti (2026-12-15); PR 1 kullanıcı onayıyla başlar. Kural ve kayıt sürümü başlangıçta boştaki ilk numara (öngörü 147 / 42; sabit varsayılmaz).

Karar paketi 2026-12-15 öncekilerin yerine geçer.

## 0. Özet

| PR | İçerik | APK için |
|---|---|---|
| 1 | Bumerang bekleme mekaniği (tur N / N+1 / N+2), kayıt alanı, kural sürümü + düz Boomerang | Gerekli |
| 2 | Arayüz (uçuşta/hazır rozeti, önizleme, günlük) + YZ'nin bumerangı bilmesi | Gerekli |
| 3 | Yuva genelleştirme + taş ek hasarı + 7 bumerang (3a); silah aileleri (3b); zırh aileleri (3c) | APK PR 3'süz çıkabilir |

PR 1 ve 2 PR 3'ten bağımsız birleşir. Hex's Paladin Armor'a dokunulmaz; kritik akışı ve "taş tek yerde" kuralı aynen.

## 1. Kesinleşen kurallar

**Bumerang:** Dart tabanlı fırlatılan silah. Tur N kullan, N+1 uçuşta, N+2 hazır; savaş turu sayacıyla. Sınırsız, hiç yere düşmez. Aynı turda ikinci atış yok. El modeli değişmez. Sahibi bayılır/ölürse sahibinde kalır. Düz bumerang Common, 1d8 ezici, Vex, ≈10 gp; element sabit değil, taştan gelir.

**7 evre (her ailede aynı):**

| Evre | Bonus | Nadirlik | Yuva | Bumerang kolu |
|---|---:|---|---|---:|
| L1 | +0 | Common | yok | 2 |
| L2 (çelik) | +1 | Uncommon | yok | 2 |
| L3 | +1 | Uncommon | 1, en çok Sv.1 | 3 |
| L4 | +1 | Uncommon | 1, en çok Sv.1 | 4 |
| L5 | +2 | Rare | 1, en çok Sv.2 | 5 |
| L6 | +2 | Rare | 1, en çok Sv.2 | 6 |
| L7 | +3 | Legendary | 1, Sv.1–3 | 8 |

**Taş (yalnız silahta):** Sv.1 +1d8, Sv.2 +2d6, Sv.3 +2d8; tür = taşın elementi; yalnız o silaha bağlı. Taşın savunma etkileri silahta bastırılır. Taş yalnız kendi elementine koruma ya da hasar verir; **karşıt elemente zayıflık vermez** (§4.8: mevcut tabloda zayıflık yok).

**Gösterim:** soket APK'da var. Silah/zırh ikonlarında yuva çizilmez. Takılı taş envanterde ve silah kartında taş ikonuyla gösterilir. Takılı taşın element renginde ışıma ikonun üstüne kodla çizilir: Sv.1 hafif, Sv.2 orta, Sv.3 güçlü; altın yüzeylerde zayıf; efekt ayarı kapalıysa ve taşsızken yok.

## 2. PR 1: bekleme mekaniği + düz Boomerang

| Parça | Bugün | Bumerang |
|---|---|---|
| SRD fırlatma (`weapons.ts` `optionFor(…, 'thrown')`) | Dart her tur atılır, tükenmez, düşmez | Taban; "sınırsız, düşmez" bedava |
| Katalog silah özelliği `silahOzelligi` (136; `create.ts` `withWeaponProps136`) | Bağlı silahın zarını, türünü, yeteneğini, menzilini değiştirir | **1d8 ezici buradan** (`zar: "1d8"`, `hasarTuru: "bludgeoning"`); yeni hasar alanı gerekmez |
| `drop_item` / `heldItems.ts` | Bayılınca silah düşer | Bumerang muaf (`unconsciousDropEvents`) |
| Loading kapısı (`economy.ts`) | Turda bir atış | Şablon; sayaç tur sonunda sıfırlanmaz |

**Yeni paket ilkeli `bumerang`** (`ilkelSema.ts`; `PAKET-ILKELLER.md` yeniden üretilir): `{ "tur": "bumerang", "bekleme": 1 }`. Mantık `src/battle/bumerang.ts`.

| Yer | Alan |
|---|---|
| `AttackOption` | `bumerang?: { bekleme }` (savaş başında eşya katmanından) |
| `Combatant` | `bumerangUcusta?: Record<silahKimliği, dönüşTuru>` |
| `attack_resolved` | `bumerang?: { weaponId, donus }`, `donus = round + 1 + bekleme` |
| Kapı | `bumerangProblem`: `state.round < donus` ise ret; saldırı, Hazırla, Haste, fırsat saldırısı aynı kapıdan |
| Reducer | Olaydan yazar; süresi geçen kayıt sahibin tur başında silinir; dönüş olaysız |

- Time Stop'ta tur ilerlemez, bumerang uçuşta kalır. Wild Shape/Polymorph'ta kayıt sürer.
- **Kural sürümü** (öngörü 147, `bumerangSurum.ts` `BUMERANG_VERSION`): eşya katmanı `paket.s<N>`; altında eşya düz Dart gibi.
- **Kayıt sürümü** (öngörü 42): `attack_resolved.bumerang`; 3–41 aynen yüklenir.
- Düz Boomerang kaydı, Common etiketi (`siradan` zaten `ItemTier`'da: yalnız katalog nadirlik birleşimine, `KATALOG_TIER`'a, TR/EN etikete ve `srdIds` izinli listesine eklenir; ≈30 dk), dükkân satırı (`DukkanUrun.srd` isteğe bağlı olur), düz ikon (eski 12 ikonluk sayfadan).
- YZ: PR 1'de yalnız doğruluk (uçuştaki seçenek kuru çalıştırmada reddedilir); bilgili kullanım PR 2'de.

## 3. PR 2: arayüz + YZ

- Uçuşta/hazır rozeti (jeton, tur şeridi; `statusIcons`), saldırı seçeneği soluk + geri sayım (`data/neden-metinleri.json`), önizleme notu "Sonraki tur kullanılamaz", günlükte "Bumerang döndü". Yeni alt menü yok. TR/EN. Savaş çizimine dokunduğu için `check:harita`.
- YZ: sıcak döngülerde `bumerangUcusta` ön süzgeci (kuru çalıştırma israfı yok); bekleme turunda menzilli konum seçimi bumerangı saymaz (`ai.ts` menzilli konum); kâğıt düşman eşyasıyla kullanır. Düşman bumerangı (SRD canavarı) ertelendi.

## 4. PR 3a: yuva genelleştirme + taş ek hasarı + 7 bumerang

### 4.1 Bugünkü iki taş sistemi (karışmasın)

| Sistem | Taşlar | Yuva | Etki |
|---|---|---|---|
| **Element taşları** (KATALOG-GUC-TAM D, `sockets.ts`, `yuva-kurallari.json`, karakterde `yuvalar`) | 10 Çatlak (Sv.1), 10 Uyanmış (Sv.2), 10 benzersiz Sv.3 | Zırh, kalkan, cübbe (1 yuva); Hex's Paladin Armor ve Guardian Dragon Sigil (10, yalnız Sv.3, kalıcı) | Sv.1: türüne −3; Sv.2: direnç + turda bir silah isabetine +1d4 (karakter geneli); Sv.3: bağışıklık |
| **Mühür Taşları** (YAKINDA-SIFIR Tur 5, `sigilSlot.ts`, karakterde `muhurYuva`) | 10 `*-sigil-stone` + efsun | Yuva **türü**: silah, zırh ya da tılsım (eşya parçası izlenmez) | Silah yuvasında bağlı silaha ek hasar (örn. +1d4 ateş), zırh yuvasında direnç |

Bu plan **element taşlarını** silah ailelerine açar. Mühür Taşı sistemi değişmez. Risk: bir karakter aynı silaha hem Mühür Taşı (silah yuvası) hem element taşı bağlayabilir; ikisi birikir (planlı, Dungeondex'te iki ayrı satır).

### 4.2 Uyum koşulu (sınıfa kilit)

- **Bugün desteklenmiyor.** `katalog.uyumKosulu` yalnız metin (23 eşyada "Büyücü" gibi; Dungeondex'te gösterilir, motor bakmaz). Motorun eşya şartı yalnız yetenek puanı (`Item.requires`, `activeItemNames` → `requirementMet`) ve uyum sayısı (en çok 3).
- **En küçük ekleme:** `Item.uyumSinif?: string[]` (sınıf kimlikleri). `activeItemNames`'te `requires` ile aynı yerde: karakterin sınıflarından biri (çoklu sınıfta herhangi biri) listede değilse eşya etkisiz. Oluşturucuda sorun metni (`issues`), Dungeondex "Uyum: Ranger" satırı. Ailelerin hepsi `attunement: true` (3 uyum sınırına sayılır).
- Sürüm: yalnız yeni eşyalarda alan olduğu için mevcut kâğıtları etkilemez (sürümsüz, `requires` emsali). Eski 23 eşyanın metin koşulu ayrı iş, dokunulmaz.

### 4.3 Silah yuvası izin listesi (aile bazında, kodsuz genişler)

- `yuva-kurallari.json` `konak.aile`: aile kimliği → `true` (silah) ya da `"zirh"`. Konak, eşyanın `aile` alanından tanınır; **kademe evreden** (L3–4 → 1, L5–6 → 2, L7 → 3), nadirlikten değil. Yeni aile = yalnız veri (aile kaydı + bu listeye bir satır); kod değişmez.
- Bugünkü `kademe2Nadirlik` kuralı ailesiz zırh/kalkan/cübbede aynen kalır.
- **Yuva anahtarı aile kimliği** (`yuvalar["boomerang"]`): karakterde bir ailenin tek eşyası olur; ileride demircide evre yükselince (Serüven aşaması) taş taşınmadan yeni evreye geçer.
- Bir SRD silah girdisi tek aile eşyası taşır (iki katalog eşyası aynı Dart'a bağlanamaz; oluşturucu sorunu). Örnek: Bumerang ve Göz Madalyonu ikisi de Dart tabanlı.

### 4.4 Taş ek hasarı ve kritik

- Silah yuvasındaki taş savaş başında bağlı silahın eşya paketine ek özellik olarak yazılır: `ekHasar` (`tetik: isabet`, `zar` Sv.1 1d8 / Sv.2 2d6 / Sv.3 2d8, `hasarTuru` taşın türü, `saldiri: silah`, özelliğin `silah` alanı bağlı silah). İsabet kancası (`paket/index.ts`) 122'den beri yalnız o silahla çalıştırır (`featWeaponOk`).
- **Kritikte ek hasar zarları ikiye katlanır**: `rollDice(…, critical)` zar sayısını iki katına çıkarır, sabitleri (yetenek, +N) bir kez ekler.
- **Savunma bastırma:** silah yuvasındaki taş kendi etkisini vermez (Sv.1 −3, Sv.2 direnç ve +1d4, Sv.3 bağışıklık yok) ve karakterin eşya listesine girmez (`socketParts`/`socketItemNames`).
- **Büyü silahları** (Asa, Göz Madalyonu, Yelpaze, Pakt Kılıcı): taşsız doğal tür; taş takılıysa silahın kendi hasarı da taşın elementine döner (KANCA-122 `forceType`, yalnız bağlı silah) + taşın ek zarı.
- Sürüm: PR 3a, PR 1'den sonra ama arada APK yayımlanmadan birleşirse PR 1'in numarasını paylaşır; arada APK çıktıysa sıradaki boş numarayı alır. Yeni olay yok, kayıt sürümü değişmez.

### 4.5 Sv.3 kuralı, Hex'e dokunmadan; ayrı Sv.3 taşları

- Bugün `socketProblem` Sv.3'ü özel olmayan her konakta reddeder (`!host.only && st.kademe === 3`). Tek değişiklik: aile konağı kademe 3 ise kabul. `konak.ozel` (Hex's Paladin Armor, Guardian Dragon Sigil), 10 yuvası, kalıcı kaynaşma, kademe eşikleri ve Hükümdar Vuruşu değişmez. Test: Hex'in `socketParts` çıktısı önce/sonra aynı.
- **Ayrı Sv.3 taş kayıtları (öneri, uygulanır):** 10 benzersiz taş Hex'te kaynaşık olduğu için aileler için 10 yeni kayıt: `primal-elemental-stone-<element>` (Primal Elemental Stone; TR "İlkel Element Taşı"), `kademe: 3`, `tur` element. Silahta +2d8 bağlı hasar; zırhta türüne direnç + −3 (§6.4 yedek (1); bağışıklık yalnız Hex). Bunlar Hex'in özel konağına takılmaz (yalnız 10 benzersiz taş).
- **Düşüş kaynağı (rapor):** bugün `bosslar-muhur.json` her Mühür Ruhu'na tek `ganimet` verir: Sv.1 bosslar (Cim, Kongcuk…) Çatlak taş, Sv.2 bosslar Uyanmış taş, Sv.3 bosslar (Cimbombom, Kongark, Cerbones, Mirage, Gongar, Lightaur, Hydraxe, Mothraq, Stormer, Wolfgang) benzersiz Hex taşı. Bu alanı bugün yalnız Dungeondex okuyor; Serüven'de ganimet dağıtımı yok. Öneri: Sv.3 bosslara `ganimetEk: "primal-elemental-stone-<element>"` (benzersiz taş ilk zaferde, İlkel taş sonraki zaferlerde) + taş ejderhalarının Kadim evresi (Sigma ışıltı, Omega nekrotik, Delta psişik, Alfa gürültü, Gama kuvvet) çok nadir ganimet. Dağıtım kodu Serüven aşamasında; şimdi veri + Dungeondex satırı.

### 4.6 Taş çıkarma ve "taş tek yerde"

- Aile yuvasındaki taş savaş dışında çıkarılır/değiştirilir (konak kalıcı değil). Hex'e kaynaşmış taş çıkmaz.
- **Bulgu:** oluşturucu bugün aynı taşı iki ayrı konağa seçtirebiliyor (yalnız aynı konakta tekrarı engelliyor). PR 3a: bir taş kimliği tek konakta; kalıcı konaktaki taş başka konakta listelenmez; `socketedStones` ikinci konaktaki kopyayı düşürür.

### 4.7 Gösterim

- Yuva ikonda çizilmez. Envanter ve silah kartında taş ikonu (`public/esya/<taş>.webp`, küçük kopya).
- Işıma: ikonun üstüne CSS/SVG katmanı, taşın element rengi (hasar türü glif renkleri), şiddet Sv.1/2/3 üç kademe; ikon manifestinde `altin: true` olan ikonlarda zayıf; efekt ayarı kapalı ya da hareketi azaltta ve taşsızken yok. Saf yardımcı `src/ui/stoneGlow.ts` + bileşen; test (taşsız yok, ayar kapalıyken yok, kademe sınıfları).

### 4.8 Mevcut taş değerleri (değiştirilmez) ve zayıflık denetimi

| Taş | Zırh/kalkan/cübbe yuvasında |
|---|---|
| Sv.1 Çatlak | Türüne gelen her hasar −3 (en az 0) |
| Sv.2 Uyanmış | Türüne direnç + kendi turunda ilk silah isabetine +1d4 o türden (karakter geneli) |
| Sv.3 (Hex/Sigil) | Türüne bağışıklık; Hex'te 5+ taş AC +1 ve fiziksel direnç, 10 taş AC +2 ve fiziksel bağışıklık; Hükümdar Vuruşu 1d6/1d8/2d6 |

- `yuva-kurallari.json`'da zayıflık ya da ceza **yok**. 30 taş kaydında zayıflık yok.
- Yalnız metin olan cezalar: 10 benzersiz Sv.3 taşın `riskler`inde "geri sökülemez" ve "Kararmayı kalıcı hızlandırır" (Kararma tablosu katalog metninde; motorda uygulanmıyor). Ayrı İlkel taşlarda bu metin yok.
- Mühür Ruhu **boss'larının** kendi zayıflıkları var (örn. Cimbombom soğuğa zayıf); taşla ilgisi yok.

### 4.9 Zırh ve cübbe: aynı gövde yuvası mı? (soru)

- **Hayır, ayrı.** Karakter SRD zırhı (`armorName`) ve katalog cübbesini (`itemNames`) birlikte taşıyabilir. Cübbenin zırhsız taban AC'si (`unarmoredBase`) zırh giyiliyken işlemez, ama diğer etkileri ve **taş yuvası çalışır**: zırh + cübbe + kalkan = 3 taş yuvası.
- İkinci bulgu: katalog zırhı (örn. Hex's Paladin Armor) SRD zırhına bağlı giyildiğinde hem `$armor` (1 yuva) hem katalog zırhı konak olur.
- Öneri (zırh ailesi işiyle, PR 3c): cübbe yuvası zırh giyiliyken etkisiz; katalog zırhı varken `$armor` konağı düşer. Mevcut kâğıtları etkiler: sürümlü (PR 3c'nin numarası).

## 5. Silah aileleri (12 × 7 = 84 kayıt)

| Grup | Sınıf | Aile (EN ad öneri) | SRD taban | Mekanik yolu (mevcut) | Ustalık |
|---|---|---|---|---|---|
| Yakın | Paladin | Büyük Kılıç | Greatsword (2d6, Heavy, Two-Handed) | Taban aynen | Graze |
| Yakın | Fighter | Teber | Halberd (1d10, Heavy, Reach, Two-Handed) | Taban aynen | Cleave |
| Yakın | Barbarian | Zincir | Flail (1d8) | Taban aynen | Sap |
| Yakın | Cleric | Tütsü Gürzü | Mace (1d6) | Taban aynen | Sap |
| Menzilli | Wizard | Asa | Quarterstaff (1d6, Versatile 1d8) | `silahFirlat` 60/120 (döner) + `silahOzelligi` `zar 1d8`, `hasarTuru force`, `yetenek int` | Topple |
| Menzilli | Sorcerer | Göz Madalyonu (tutulan odak) | Dart (Thrown 20/60) | `silahOzelligi` `menzil [60,120]`, `zar 1d8`, `hasarTuru radiant`, `yetenek cha` | Vex |
| Menzilli | Bard | Yelpaze | Dagger (1d4, Finesse, Light, Thrown) | `silahOzelligi` `menzil [30,60]`, `zar 1d6`, `hasarTuru thunder`, `yetenek cha` | Nick |
| Menzilli | Ranger | Bumerang | Dart | `bumerang` + `silahOzelligi` `zar 1d8`, `hasarTuru bludgeoning` | Vex |
| Hibrit | Monk | Çakram | Handaxe (1d6, Light, Thrown 20/60) | Taban aynen (Monk silahı; Martial Arts zarı büyükse o) | Vex |
| Hibrit | Rogue | Kırbaç | Whip (1d4, Finesse, Reach) | Taban aynen | Slow |
| Hibrit | Druid | Orak | Sickle (1d4, Light) | `silahFirlat` 20/60 (döner) | Nick |
| Hibrit | Warlock | Pakt Kılıcı | Rapier (1d8, Finesse) | `silahFirlat` 30/60 + `silahOzelligi` `yetenek cha` | Vex |

- Adlar İngilizce (SD4), açıklamalar Türkçe. Her aile `uyumSinif: [<sınıf>]`.
- **Shillelagh `weaponOverride` yolu kullanılmaz:** yalnız yakın dövüş (`!option.ranged`), büyüyle gelen geçici etki. Aynı işi kalıcı olarak 136'nın `silahOzelligi`'si (yetenek `int`/`cha`/`buyu`, tür, zar) ve 41'in `silahFirlat`'ı (menzil, döner) yapıyor; **yeni mekanik gerekmiyor.** Not: `silahOzelligi` yetenek ve türü silahın bütün seçeneklerine uygular (Asa yakın dövüşte de INT/force).
- Özellikler ve ustalıklar korunur: aile eşyası taban silaha bağlanır (`esya-silah-bagi`); Heavy, Reach, Two-Handed, Versatile, Finesse, Light, Thrown ve ustalık tabandan. Yuva ustalığı bozmaz (yalnız ek hasar satırı). Taban saldırı seçenekleri dışında yeni seçenek yalnız `silahFirlat`'ın fırlatma seçeneği.
- **Yetkinlik:** Barbarian, Fighter, Paladin, Ranger harp + basit; Rogue Finesse/Light harp (Whip ✓); Monk basit (Handaxe ✓); Cleric, Druid, Bard, Sorcerer, Wizard basit (Mace, Sickle, Dagger, Dart, Quarterstaff ✓). **Warlock Rapier'de yetkin değil** (yalnız Pact of the Blade'in pakt silahında yetkin ve CHA; `weapons.ts` `pact`). Bkz. §9 karar 1.

### 5.1 Veri şeması önerisi

- `data/esya-aileleri.json` (elle): `evreler` (7 satır: bonus, nadirlik, yuva kademesi, fiyat), `silah` ve `zirh` aile listeleri (aile kimliği, sınıf/ırk teması, taban, 7 EN/TR ad, ortak ilkeller, evre ilkel farkları; bumerangda kol sayısı yalnız ikon/ad).
- Üretici `node scripts/esya-aileleri.mjs` (idempotent) → `items-katalog.json` satırları: kimlik `<aile>/<evre>` (proje varyant biçimi), `aile`, `evre` alanları, `bonus.weapon`, nadirlik, `uyumSinif`, `paket.s<N>`; `esya-silah-bagi` satırları; ikon manifesti hedefleri. Her evre ayrı satır: oluşturucu/Game Master donanım seçiminde ve dükkânda ayrı seçilir.
- Dükkân: her evre satırı (öneri fiyat SRD değer tablosu: L1 10, L2 400, L3 450, L4 500, L5 4000, L6 5000, L7 dükkânda yok, yalnız Game Master/ganimet; karar §9).
- Demirci geliştirmesi (altın + malzeme, seviye kapıları) Serüven aşamasında; şema hazır (aile + evre + aile anahtarlı yuva).
- İkon: aile başına 7 ikonluk Gemini sayfası (bumerang: 5 nötr yeni sayfa + düz/çelik eski sayfadan); manifest `katalog-ikon-sayfalar.json`, kesim `npm run esya-ikon`, kusur taraması `node scripts/katalog-ikon-kusur.mjs`. İkon gelmezse aile ikonsuz birleşir.

## 6. Denge

### 6.1 Aileler, isabet başına (yetenek +3)

| Aile | Taban | L1 | L2 | L3–4 Sv.1 | L5–6 Sv.2 | L7 taşsız | L7 Sv.3 | Kritik L7 Sv.3 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Büyük Kılıç (Paladin) | Greatsword 2d6 | 10,0 | 11,0 | 15,5 | 19,0 | 13,0 | **22,0** | 38,0 |
| Teber (Fighter) | Halberd 1d10 | 8,5 | 9,5 | 14,0 | 17,5 | 11,5 | **20,5** | 35,0 |
| Zincir (Barbarian) | Flail 1d8 | 7,5 | 8,5 | 13,0 | 16,5 | 10,5 | **19,5** | 33,0 |
| Tütsü Gürzü (Cleric) | Mace 1d6 | 6,5 | 7,5 | 12,0 | 15,5 | 9,5 | **18,5** | 31,0 |
| Asa (Wizard) | 1d8 Force | 7,5 | 8,5 | 13,0 | 16,5 | 10,5 | **19,5** | 33,0 |
| Göz Madalyonu (Sorcerer) | 1d8 Radiant | 7,5 | 8,5 | 13,0 | 16,5 | 10,5 | **19,5** | 33,0 |
| Yelpaze (Bard) | 1d6 Thunder | 6,5 | 7,5 | 12,0 | 15,5 | 9,5 | **18,5** | 31,0 |
| Bumerang (Ranger) | 1d8 ezici | 7,5 | 8,5 | 13,0 | 16,5 | 10,5 | **19,5** | 33,0 |
| Çakram (Monk) | Handaxe 1d6 | 6,5 | 7,5 | 12,0 | 15,5 | 9,5 | **18,5** | 31,0 |
| Kırbaç (Rogue) | Whip 1d4 | 5,5 | 6,5 | 11,0 | 14,5 | 8,5 | **17,5** | 29,0 |
| Orak (Druid) | Sickle 1d4 | 5,5 | 6,5 | 11,0 | 14,5 | 8,5 | **17,5** | 29,0 |
| Pakt Kılıcı (Warlock) | Rapier 1d8 | 7,5 | 8,5 | 13,0 | 16,5 | 10,5 | **19,5** | 33,0 |

Taş zarı tabandan bağımsız olduğu için küçük zarlı silahlarda payı büyük: L7'de Sv.3 Kırbaç/Orak'ta hasarın %51'i, Büyük Kılıç'ta %41'i. Bu tasarımın amacına uygun (taş eşitler); Dagger 1d4 + 2d8 ile Greatsword 2d6 + 2d8 arası fark 4,5'e iner.

### 6.2 Tur başına, 20. seviye (yetenek +5, L7)

| Aile | Saldırı/tur | L7 taşsız | L7 Sv.3 | Sv.3 katkısı |
|---|---:|---:|---:|---:|
| Teber (Fighter, Extra Attack ×4) | 4 | 54,0 | 90,0 | +36,0 |
| Pakt Kılıcı (Devouring Blade) | 3 | 37,5 | 64,5 | +27,0 |
| Çakram (Monk, 2 + bonus vuruş) | 3 | 34,5 | 61,5 | +27,0 |
| Büyük Kılıç (Paladin) | 2 | 30,0 | 48,0 | +18,0 |
| Zincir (Barbarian) | 2 | 25,0 | 43,0 | +18,0 |
| Asa / Göz Madalyonu | 1 | 12,5 | 21,5 | +9,0 |
| Tütsü Gürzü / Yelpaze | 1 | 11,5 | 20,5 | +9,0 |
| Kırbaç / Orak | 1 | 10,5 | 19,5 | +9,0 |
| Bumerang (iki turda bir) | 0,5 | 6,2 | 10,8 | +4,5 |

(Monk'ta Martial Arts zarı d12 Handaxe'tan büyük; tablo taban zarla. Rogue'a Sneak Attack, Paladin'e smite eklenmedi.)

### 6.3 L7 + Sv.3 ile mevcut Legendary silahlar (isabet başına, yetenek +5, koşulsuz ek)

| Silah | Nadirlik | İsabet başına |
|---|---|---:|
| Büyük Kılıç L7 + Sv.3 | Legendary | **24,0** |
| Teber L7 + Sv.3 | Legendary | 22,5 |
| Abandoned Phylactery Pendulum (Quarterstaff +3, +2d6 psişik) | Legendary (katalog) | 18,5 |
| Flame Siphon Greatsword (+3, +1d6 ateş) | Legendary (katalog) | 18,5 |
| Horizonlight Greatsword (+3, +1d6 ışıltı) | Legendary (katalog) | 18,5 |
| Asa L7 + Sv.3 | Legendary | 21,5 |
| Kırbaç L7 + Sv.3 | Legendary | 19,5 |
| Holy Avenger (Longsword +3; Fiend/Undead'e +2d10) | Legendary (SRD) | 12,5 (koşulda 23,5) |
| Vorpal Sword / Defender (Longsword +3) | Legendary (SRD) | 12,5 |
| Flame Tongue (+2d6 ateş) | Rare (SRD) | 16,5 (Longsword, +0) |
| Büyük Kılıç L7 taşsız | Legendary | 15,0 |

- **Sorun:** L7 + Sv.3 bütün katalog Legendary silahlarının (en güçlü koşulsuz ek 2d6) ve SRD Legendary'lerin koşulsuz değerinin üstünde; çok saldırılı sınıflarda tur başına +18…+36.
- **Öneri (karar §9):** (a) kabul: Sv.3 boss ganimeti, Legendary sınırında; (b) Sv.3 ek hasarı turda bir (Hükümdar Vuruşu ve Sv.2 zırh +1d4 gibi): çok saldırılıda +9/tur, tek saldırılı aileler ve bumerang etkilenmez; (c) Sv.3 +2d8 yerine +2d6 (Sv.2 ile aynı zar, fark yalnız L7 +3). Öneri (b).
- Erken evre: L3 + Sv.1 (+1d8) 3. seviyede isabet başı hasarı %55–80 artırır (SRD'de Uncommon +1 silah yalnız +1; Rare Flame Tongue +2d6). Sv.1 boss ganimeti (Cim, Kongcuk… 3. seviye) olduğu için kabul edilebilir; Dungeondex öncesi tam test turunda izlenmeli.

### 6.4 Zırh: L7'de Sv.3 bağışıklığı (boss ölçümü, 100 tohum)

Yöntem: `npm run sim:boss -- 100 --boss <kimlik> --partiler <parti> --kol hazırlıklı --zorluk normal`, iki parti (`k18-fighter`, `k18-wizard`) ortalaması, parti 20. seviye, tohum 1–100. Kollar: **direnç** (bugünkü "hazırlıklı" kol: partiye bossun elementine direnç; yedek (1)'in tabanı) ve **bağışık** (aynı element bağışıklık = L7 zırhta Sv.3). Bağışık kol yalnız atılan ölçüm kopyasında bir satırla (`src/sim/balance.ts` `sim:hazirlik` etkisinde `resist` yerine `immuneDamage`); depoya kod girmedi. Hedefler (DENGE-DEVAM 4, DENGE-SIFIR): Mühür Sv.3 %45–65, Kadim taş ejderha %20–30. Kongark v2'de 10 tohum (aşağıda neden).

Ölçüm iki kural sürümünde: **146** (güncel, v2 haritalar 3 ft) ve **144** (v1, DENGE-SIFIR tabanıyla aynı ızgara). Kadim satırlarının DENGE-SIFIR değerleri (%22–26) yalnız 144'te tekrar çıkıyor; 146'da aynı haritaların v2 kaydı savaşı baştan değiştiriyor.

| Boss | Element | 146 direnç | 146 bağışık | 144 direnç | 144 bağışık | Hedef |
|---|---|---:|---:|---:|---:|---|
| Sigmazar (Kadim) | radiant | %0,5 | %5 | %26 | **%78,5** | %20–30 |
| Omegazar (Kadim) | necrotic | %88 | %97,5 | %22 | **%46** | %20–30 |
| Deltazar (Kadim) | psychic | %81 | %95,5 | %25,5 | **%99** | %20–30 |
| Alphazar (Kadim) | thunder | %100 | %100 | %23,5 | **%53,5** | %20–30 |
| Gammazar (Kadim) | force | %100 | %100 | %22,5 | **%61** | %20–30 |
| Cimbombom (Sv.3) | fire | %55,5 | **%69,5** | %97 | %99,5 | %45–65 |
| Kongark (Sv.3) | force | %0 (10 tohum, hepsi 30 tur) | %0 (aynı) | %98 | %100 | %45–65 |
| Cerbones (Sv.3) | necrotic | %100 | %100 | — | — | %45–65 |
| Mirage (Sv.3) | psychic | %99,5 | %100 | (%100, 20 tohum) | — | %45–65 |
| Gongar (Sv.3) | thunder | %100 | %100 | — | — | %45–65 |
| Lightaur (Sv.3) | radiant | %98 | %100 | — | — | %45–65 |
| Hydraxe (Sv.3) | acid | %100 | %100 | — | — | %45–65 |
| Mothraq (Sv.3) | poison | %100 | %100 | — | — | %45–65 |
| Stormer (Sv.3) | lightning | %99,5 | %100 | — | — | %45–65 |
| Wolfgang (Sv.3) | cold | %100 | %100 | — | — | %45–65 |

Sonuç:

- **Kadim taş ejderhalar (144, kayıtlı taban):** bağışıklık beşini de hedefin dışına itiyor: +24 (Omega) ile +73,5 (Delta) puan. Delta en çok etkileniyor (asıl hasarı psişik nefes ve aura). **Aralık dışı → yedek gerekli.**
- **Mühür Sv.3:** bugünkü partiyle 10 bossun 8'i direnç kolunda bile %98–100; bağışıklık bunlarda fark yaratmıyor (zaten tavanda). Bu kayma zırhtan bağımsız ve eski: DENGE-DEVAM 4 (%46–59) eski partiyle ölçülmüştü; DENGE-DUZELT-2'de parti `bh-*` üyelerine geçince Sv.3 satırları yeniden ölçülmemiş (Mirage 144'te de %100). Bağışıklığın ölçülebildiği tek Mühür satırı Cimbombom (146: %55,5 → %69,5, hedefin üstüne).
- **v2 haritası farkı (ayrı iş):** Kadim satırları 146'da dağılıyor (Sigma %0,5; Alpha, Gamma %100); Kongark 146'da `k29-dag-karakol` v2'de 20 savaşın hepsi 30 tur sınırında berabere (kimse kimseye ulaşamıyor), 144'te %98 ve 8 turda bitiyor. Bunlar V2-HARITA-MEKANIK'in boss satırlarına dokunan, bu plandan bağımsız sorunları; DENGE.md'ye ayrı görevde işlenmeli.

**Öneri: yedek (1).** L7 zırhta Sv.3 = kendi elementine **direnç + küçük ek** (öneri: Sv.1'in mevcut `k109.flatReduce` −3'ü dirençten sonra, yani "direnç, sonra −3"); bağışıklık yalnız Hex's Paladin Armor'da (bugünkü `konak.ozel`, dokunulmaz). Direnç kolu = yedek (1)'in tabanı ve Kadim satırlarında hedefte (%22–26); −3 eki isabet başına küçük, ancak ayrı ölçülmedi (PR 3c'de 100 tohumla ölçülür, aralık dışıysa ek kaldırılır). Yedek (2) (bağışıklık yalnız Hex'in benzersiz Sv.3 taşlarına) etkiyi değil sıklığı sınırlar: aynı elementin benzersiz taşına sahip oyuncu Kadim'i yine %46–99'a çeker (Gongar'ın taşı thunder → Alphazar %53,5; Mirage'ın psychic → Deltazar %99); bu yüzden önerilmez.

## 7. PR 3c: zırh aileleri (12 ırk × 7 evre)

- Irk listesi kullanıcıdan bekleniyor (bilinen 10: SRD 9 + Celestial). Irk kilidi yok (yalnız görünüm/tema); uyum koşulu yok ya da sınıf kilidi gerekmez.
- Soket mevcut (zırh konağı); taş sınırları silahlardaki gibi (evre → kademe, `konak.aile` `"zirh"`). Koruma mevcut taş etkisinden (§4.8, değiştirilmez); L7 Sv.3 zırhta bağışıklık değil direnç + −3 (§6.4 yedek (1), karar 4).
- Hafif zırhlı ırk aileleri (Elf, Halfling, Gnome, Tiefling) büyücü sınıflar için: **Wizard ve Sorcerer'ın zırh eğitimi yok**; eğitimsiz zırhta motor (TE99) inisiyatif/Gizlen dezavantajı ve yalnız STR/DEX saldırısı uygular, SRD büyü yapmayı da yasaklar. Bard ve Warlock hafif zırhta eğitimli. Bkz. §9 karar 2.
- Cübbe ailesi ayrı iş (APK sonrası).

## 8. Testler

- PR 1: `src/battle/bumerang.test.ts` (N/N+1/N+2, Extra Attack ve aynı tur reddi, Hazırla, Haste, Time Stop, fırsat saldırısı, bayılma/ölüm düşmez, Wild Shape, taraf değişimi, 1d8 ezici + Vex, eski sürümde kapı yok, replay), kayıt 42/41, `bumerangRegresyon` (3–4 senaryo, eski = yeni imza).
- PR 2: rozet/sayaç arayüz testi, YZ ön süzgeci (kuru çalıştırma sayısı).
- PR 3a: `sockets.test.ts` (aile konağı, evre → kademe, Sv.3 yalnız L7, Hex çıktısı aynı, taş tek yerde, savunma bastırma), savaş testi (yalnız bağlı silahta ek zar, kritikte ikiye katlanma, büyü silahında `forceType`, eski sürümde etkisiz), uyum sınıf kilidi (tek ve çoklu sınıf), ışıma yardımcısı, üretici idempotent, `srdIds`/`katalog.test.ts`.
- PR 3b/3c: aile başına veri testi (7 satır, taban, ustalık, yetkinlik, `uyumSinif`).

## 9. Senin kararın (DUR noktaları)

1. **Pakt Kılıcı (Rapier) yetkinliği:** Warlock yalnız Pact of the Blade'in pakt silahında yetkin. Seçenekler: (a) uyum koşulu "Warlock + Pact of the Blade, pakt silahı bu Rapier" (mevcut mekanik, CHA ve yetkinlik pakttan; öneri); (b) eşyaya silah yetkinliği veren yeni ilkel (yeni mekanik); (c) taban basit silah (Dagger/Sickle).
2. **Hafif zırh aileleri büyücülere:** (a) eşyaya zırh eğitimi (yeni mekanik: `yetkinlik` ilkeli bugün yalnız alt sınıftan okunuyor); (b) bu aileler zırhsız giysi (cübbe gibi `unarmoredBase`; mevcut) ama cübbe yuvası Sv.1 almıyor ve nadirlik istiyor: aile listesi bunu ezer (veri); (c) hafif zırh kalır, büyücüler eğitimsiz. Öneri (b).
3. **L7 + Sv.3 dengesi** (§6.3): öneri Sv.3 ek hasarı turda bir.
4. **L7 Sv.3 zırh** (§6.4): bağışıklık Kadim taş ejderhaları %46–99'a çıkarıyor (hedef %20–30). Öneri yedek (1): L7 zırhta Sv.3 = direnç + dirençten sonra −3; bağışıklık yalnız Hex'te.
5. **Büyü silahında taş türü:** taş takılınca silahın kendi hasarı da taşın elementine döner (öneri; `forceType`), yoksa yalnız ek zar.
6. **Dükkân:** her evre satırı satılsın mı; L7 dükkânda olsun mu (öneri: hayır).
7. **Aile adları** (EN) ve kimlikler (`<aile>/<evre>`).

## 10. Süre ve sıra

| PR | İçerik | Süre |
|---|---|---:|
| 1 | Bekleme mekaniği + düz Boomerang (Common etiketi, dükkân, ikon) | 7–9 saat |
| 2 | Arayüz + YZ | 5–7 saat |
| **APK yolu** | **PR 1 + 2** | **12–16 saat** |
| 3a | Yuva genelleştirme, taş ek hasarı ve kritik, uyum sınıf kilidi, 10 İlkel taş + ganimet verisi, taş tek yerde, ışıma/taş ikonu, aile şeması + üretici, 7 bumerang | 16–20 saat |
| 3b | 11 silah ailesi, 3–4 PR (aile başına veri, açıklama, ikon, test) | 22–33 saat |
| 3c | 12 zırh ailesi (ırk listesi ve karar 2 sonrası) + cübbe/zırh yuva düzeltmesi | 26–32 saat |
| **Toplam** | | **76–101 saat** |

Sonraki iş (APK sonrası, yalnız başlık): silah ailelerinin sırası Büyük Kılıç, Asa, Kırbaç, Zincir, Yelpaze, sonra kalanlar; cübbe ailesi; demirci geliştirmesi; Serüven ganimet dağıtımı; düşman bumerangı.

**Riskler:** kural/kayıt numarası çakışması (başlangıçta boştaki numara); iki taş sisteminin aynı silahta birikmesi (§4.1); L7 + Sv.3 dengesi (§6.3); büyücü zırhı (§7); 84 + 84 ikon sayfası Gemini'ye bağlı (ikonsuz birleşebilir); Serüven ganimet dağıtımı yok (İlkel taşlar şimdilik yalnız Game Master/oluşturucuda).
