# DUSMAN-KAGIT-2A: boss altyapısını kâğıt düşmana bağlamak (A aşaması)

Tarih: 2026-11-28. Dal: `claude/inspiring-mendel-6qi1sm` (DUSMAN-KAGIT-1'in üstünde; `origin/birlesik` henüz ikisini de
içermiyor: önce KAGIT-1, sonra bu dal birleştirilmeli). Kural sürümü (110) ve kayıt sürümü (28) **değişmedi** (kullanıcı
kararı). Şema: `harita/belgeler/BOSS-PROFIL-SEMA.md`.

## Ne yapıldı

| Parça | Dosya | Not |
|---|---|---|
| Profil şeması ve kurulum | `src/battle/bossProfil.ts` (yeni), `src/rules/stats.ts`, `src/battle/types.ts`, `src/battle/create.ts` | `CharacterSheet.bossProfili` → düşman tarafında `Combatant.bossProfil` (kopya). Doğrulama `bossProfilHatalari`; geçersiz profil uygulanmaz. Partide yok sayılır: savaşçı profilsiz kâğıtla birebir aynı (testte JSON eşitliği). |
| Efsanevi eylemler | `src/battle/boss.ts` | `legendaryOf`: canavar kaydı yoksa profil (`efsanevi.json` biçimi). Hak, yenilenme, `oncePerTurn`, Faz 2 `efsaneviEk` aynı yoldan. |
| Legendary Resistance | `bossProfil.ts` | `lr` → `resources.legendaryResistance` (canavardaki kaynak; kullanım `effectDice.ts`). |
| Faz 2 | `bossProfil.ts` | `faz2` → `Combatant.faz2` (107+; `faz2.ts` aynen). |
| Boss YZ bayrağı | `src/battle/ai.ts` | `yz.ucus: false` uçan boss hareketini kapatır; varsayılan canavarla aynı. |
| Genel tetik (Hex zırhı) | `src/app/itemVariant.ts` | Profil `tetikler: [{ olay: "yenildi", etki: { esyaVaryant } }]` → depo anahtarı `varyant:<esya>=<varyant>`; `currentVariant` okur. `bossYenilince.boss` (canavar kimliği) yolu aynen. |
| Boss görseli | `bossProfil.ts` | `gorsel` → `data/boss-gorsel.json` (ana, gorseller, kadim, mucevher; `ortak`, `olcek`). |
| Elle CR, Serüven XP | `src/app/sheetFoe.ts`, `src/app/journeyBattle.ts`, `data/kagit-dusmanlar.json` | `kayitSheet`: kayıttaki `cr` profildekini ezer; `combatantCr` profil `cr`'sini kullanır (`battleEnemyXp` ve durak XP'si bundan). |
| Katalog eşya kancaları | (değişiklik yok) | Eşya torbası, `paket.s110` kancaları, isabet ekleri kâğıt düşmanda partidekiyle aynı kuruluyor (test). |
| `katalog` alanı | şema | Geçerli ama motor okumuyor (B aşaması). |

0 HP'de kâğıt boss canavar gibi düşer, ölüm save'i yok (kullanıcı kararı; değişmedi).

## Testler (gerçek durum)

- `npm run typecheck`: yeşil. `npm run build`: yeşil; ana parça 464,13 kB / 500 kB (değişmedi; profil kodu savaş parçasında).
- `src/app/bossProfil.test.ts` (yeni, 10 test), geçti:
  - şema (geçerli fikstür, hatalı alanlar, kayıt defterindeki profiller);
  - partide yok sayılma ve profilsiz düşman kâğıdının DUSMAN-KAGIT-1 ile aynı olması;
  - düşmanda efsanevi, LR 3, Faz 2, görsel, CR; kayıttaki `cr`'nin ezmesi;
  - katalog eşya kancaları (`paket`/`s110`) düşman tarafında partidekiyle aynı;
  - 20. seviye Fighter kâğıt boss (3 efsanevi eylem, LR 3, Faz 2) ↔ 4 kişilik 20. seviye parti, 3 tohum: iki boss turu
    arasında en çok 3 efsanevi eylem (Faz 2'de +1), efsanevi eylem, LR ve Faz 2 gerçekten kullanıldı, `replay` ve
    kayıt/yükleme aynı durum;
  - rakip parti: profilli Fighter + düz Wizard kâğıdı, çökmesiz; düz kâğıt efsanevi kullanmaz; replay aynı;
  - genel tetik: yenilen profilli boss eşya varyantını açar, yenilmeyen açmaz;
  - **ad taraması**: kaynak kodda (test dışı) boss kimliği alanlarıyla (`monsterId`, `bossProfil…`, `boss…`, `kagit…`,
    `.name`) boss adı karşılaştırması yok. Adlar veriden (`boss-gorsel.json` `ana` + kâğıt kayıtları). Tarama kendi
    örneğini yakalıyor (kendini sınama testi). "hex" genel sözcük de olduğu için (altıgen hedef türü, SRD Hex büyüsü)
    serbest dize araması yapılmadı.
- İlgili testler (16 dosya, 172 test): `sheetFoe`, `setup`, `itemVariant`, `boss`, `faz2`, `k19legendary`, `katalog109`,
  `kapsam103`, `seruven`, `journey/app`, `modulBaslatma`, `setup-ui`, `classFeatures`, `bossGorsel`, `bossImzaGorsel`: geçti.
- 3 tohumlu regresyon `src/sim/katalog110Regresyon.test.ts`: savaşçı hash'leri altınla aynı; Çöl/Kale/Mağara/Orman
  109 = 110 = altın. Geçti.
- `sim:boss` 10 tohum, Normal (Cimbombom, Kral Kalesi, Volkan ejderhası): değişiklikten önce ve sonra çıktı tablosu birebir
  aynı. Titan ve Hexonia `sim-boss.json`'da yok (Hexonia yalnız dost); onlar için ayrı koşu yapılmadı, canavar yolu
  regresyon imzasıyla kapsanıyor.
- Tam `npm test` çalıştırılmadı (hafif mod).

## Kontroller

- `check:harita`: **92 denenen, 92 geçen, 0 düşen.** İlk denemede bulutta projenin Playwright sürümü önceden kurulu
  tarayıcıyı bulamadı (`chromium-1140` yok); betiğin desteklediği `PW_CHROMIUM=/opt/pw-browsers/chromium` ile çalıştırıldı.
- `check:ses`: **15 kontrol, 0 hata** (aynı `PW_CHROMIUM` ile).

## Yapılamayan / sınırlar

- Katalog güçleri (`katalog`): B aşaması.
- `efsanevi` `strike` eyleminde saldırı adı kâğıtta çalışmaz (canavar saldırısı arar); adsız yazılırsa en iyi yakın dövüş silahı.
- `sim:boss` kâğıt boss kurmaz; kâğıt boss dengesi ölçülmedi.
- Game Master ekranında profil düzenleyici yok (profil kâğıda veri olarak yazılır).

## KARAR GEREKİYOR

1. **Wild Shape'teki kâğıt boss:** `legendaryOf` biçimdeyken (`shape.monster`, Polymorph ve Wild Shape ikisi de) efsanevi eylem
   vermez (canavar yolundaki Polymorph kuralının aynısı). Druid boss Wild Shape'te efsanevi eylemini korusun mu?
2. **Efsanevi `strike` saldırı adı:** kâğıtta silah adıyla (`weaponOptions` adı) seçim istenir mi? Şimdilik adsız = en iyi silah.
3. **Tetik koşulları:** `kosul` alanı ayrıldı, desteklenen koşul yok (yalnız "yenildi"). Hangi koşullar gerekli (ör. Faz 2'de
   yenildi, belirli turdan önce)?
4. **Etiket:** boss görselinde jeton etiketi kâğıdın adından (ilk harfler); çoklu kopyada (Ad 1, Ad 2) aynı etiket.

## B planı (katalog güçleri bağlantısı)

Amaç: profildeki `katalog: "<katalog-gucler.json canavar kimliği>"` kâğıt bossa o kaydın canavar düzeyindeki güçlerini versin.
Canavar yolu (`monsterId` önce) aynen kalmalı.

| Dosya | İş |
|---|---|
| `src/battle/katalog109Data.ts` | `gucKimligi(c) = c.monsterId ?? c.bossProfil?.katalog`; `k109SetupEffect`, `k109StartEffects`, `k109SetupZones` savaşçıdan |
| `src/battle/katalog109Faz.ts` | faz eklemeleri ve tur başı çağrı (2 çağrı) |
| `src/battle/faz2.ts` | katalog faz bloğu (1 çağrı) |
| `src/battle/katalog109.ts` | `lrCleanse` (1) |
| `src/battle/katalog109Ozel.ts` | Rebirth, Soul Bond, binek bağı (3) |
| `src/battle/katalog110.ts` | yakalama sınırı (1) |
| `src/battle/monsterAbilities.ts` / `src/battle/create.ts` | kâğıt boss için savaş başı katalog kurulumu (aura/pasif etkisi, başlangıç etkileri, duyular, kuşatma, bağlı alanlar): canavar kurulumundan ayrı küçük giriş |
| `src/battle/boss.ts` | `k109Legendary` yamaları profilin efsanevi listesine (kimlik eşleşirse) |
| test + belge | kâğıt boss + katalog kaydı; regresyon (3 tohum, sim:boss), şema belgesinde `katalog` satırı |

Kapsam dışı kalacaklar (karar): saldırı adına bağlı katalog parçaları (`ekler`, `saveEk`, `hedefSayisi`;
`monsters.ts`, `ridersA2.ts`, `katalog109Hit.ts`, `katalog109Alan.ts`) canavar saldırı adlarıyla anahtarlı, kâğıt silahlarına
uymuyor. Tahmini iş: ≈10 dosya, orta. Kural sürümü: canavar yolu değişmezse ve yalnız `bossProfil.katalog`'lu yeni kâğıt
bosslar okursa gerekmez; çözülme yolu mevcut kayıtları etkilerse yeni sürüm (B'de yeniden bakılacak).
