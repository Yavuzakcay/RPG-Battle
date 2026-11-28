# Entegrasyon 2026-11-28 (Görev BIRLESTIR)

Dal: `claude/entegrasyon-2026-11-28`, taban `birlesik` (`7a8c1182`). Kod değişikliği yok; yalnız birleştirme, sürüm taşıma ve
sürüm sayısını sabit yazan testlerin sabitten okuması. Kararlar DECISIONS.md "ENTEGRASYON 2026-11-28".

## Dallar (sırayla)

| # | Dal | Görev | Commit | Sonuç |
|---|---|---|---|---|
| 1 | `claude/inspiring-mendel-6qi1sm` | DUSMAN-KAGIT-1 | 4 (`fa850722`) | çakışmasız |
| 1b | DUSMAN-KAGIT-2A | — | — | uzakta dal ya da commit yok; eklenmedi |
| 2 | `claude/elegant-thompson-os0qhw` | SAKATLIK-S1 | 3 (`609b6f3e`) | çakışmasız (`create.ts` otomatik birleşti) |
| 3 | `claude/heroic-inspiration-tam-vm44t3` | HEROIC-INSPIRATION-TAM | 1 (`b12fc3c5`) | 4 dosyada çakışma |

## Çakışmalar ve çözüm

| Dosya | Çakışma | Çözüm |
|---|---|---|
| `data/kural-surumu.json` | ikisi de 111 | `surum` 112; not: 112 Heroic, 111 Sakatlık, 110 … |
| `src/app/battleSave.ts` | ikisi de kayıt 29 | 29 = sakatlık (`dying.injury`), 30 = `inspiration_granted`; `SAVE_VERSION` 30, `LOADABLE_VERSIONS` 3–30 |
| `src/battle/create.ts` | `startBattle` sonu | `hi112` işareti + `withSakatlikMarks` yan yana |
| `CLAUDE.md` | kural ve kayıt sürümü satırları | 112 Heroic önde, 111 Sakatlık, kayıt 30 |

Heroic taşıması: `heroic111Surum.ts` → `heroic112Surum.ts`, `HEROIC111_VERSION` → `HEROIC112_VERSION` (= 112), `heroic111On` →
`heroic112On`, savaşçı işareti `hi111` → `hi112`, test `heroic111.test.ts` → `heroic112.test.ts`; yorumlar, hata metni, DECISIONS
ve `HEROIC-INSPIRATION.md` 112/30.

Üç özelliğin etkileşimi:
- Kâğıt düşman (`sheetFoe`, taraf `enemies`) sakatlanmaz: `sakatlikAday` yalnız parti tarafı (SAKATLIK dalının kuralı).
- Kâğıt düşman Heroic Inspiration'da Heroic dalının kuralına uyar: kâğıttan gelen her savaşçı (`raceId`; canavar/çağrı/sivil değil)
  `hi112` alır; tam kopya Human hakkını (1) taşır ve kullanır; Game Master aktarması aynı taraf içinde.
- Parti kâğıdı ikisini birden taşır (`sakatlikOn` ev kuralı açıkken + `hi112`). Test `heroic112.test.ts` "Entegrasyon".

## Sürüm tablosu

| Kural sürümü | Davranış |
|---|---|
| ≤ 110 | eski davranış (kayıt/replay) |
| 111 | SAKATLIK-S1 (ev kuralı `sakatlik`, varsayılan kapalı; kapalıyken 111 = 110) |
| 112 (güncel) | 111 + HEROIC-INSPIRATION-TAM (`hi112`, `grant_inspiration`) |

| Kayıt sürümü | Olay |
|---|---|
| 28 | `phase_changed` (KATALOG-F0) |
| 29 | `dying.injury` (SAKATLIK-S1) |
| 30 (güncel) | `inspiration_granted` (HEROIC-INSPIRATION-TAM) |

Yüklenebilen: 3–30.

## Sürüm sayısını sabit yazan testler

`ruleVersion.test.ts` (`CURRENT_RULES = HEROIC112_VERSION > SAKATLIK_VERSION`), `s1.test.ts`, `statusFx.test.ts`, `areaView.test.ts`
(`SAVE_VERSION` = `LOADABLE_VERSIONS` sonuncusu; 3..`SAVE_VERSION` hepsi). Gerekçe: her yeni sürümde aynı satırlar çakışıyordu.
`areaView.test.ts` `birlesik`'te zaten bayattı (27 bekliyordu, kayıt 28).

## Doğrulama (gerçek durum)

| Adım | Sonuç |
|---|---|
| `npm run typecheck` | geçti |
| İlgili testler: heroic112, heroicInspiration, heroicSeruven, sakatlik, sheetFoe, ruleVersion, s1, statusFx, areaView, battleSave, te99, room auth, i18n, ck1 | 14 dosya, 160/160 geçti |
| `k59uyum` (kural sürümü 1–112 × her kayıt sürümü 3–30, ev kuralları tek tek) | 29/29 geçti |
| `sakatlikRegresyon` (3 tohum: 110 = 111 = altın; ev kuralı açıkken yalnız parti kâğıdı) | 3/3 geçti |
| `entegrasyon112Regresyon` (yeni; 3 tohum, Çöl/Kale/Mağara/Orman: 110 = 111 = 112 = MC3 altını; 112 kurulum hash'leri altınla aynı) | 3/3 geçti |
| `npm run build` | geçti; ana parça 467,55 kB / 500 kB |
| `npm run check:harita` (`PW_CHROMIUM=/opt/pw-browsers/chromium`) | 92/92 geçti |
| `npm run check:ses` (aynı) | 15 kontrol, 0 hata |

Tam `npm test` çalıştırılmadı (hafif mod).

## BIRLESTIR-2 (eksik commit'ler)

| İş | Dalda var mıydı | Sonuç |
|---|---|---|
| DUSMAN-KAGIT-2A (`claude/inspiring-mendel-6qi1sm`; `0f859ec2`, `9221f9da`, `e3ec5f4e`, `c1257a2c`: `bossProfil`, `BOSS-PROFIL-SEMA.md`, `DUSMAN-KAGIT-2A.md`) | yok | eklendi, çakışmasız |
| SAKATLIK-S2 (`claude/elegant-thompson-os0qhw`; `58fffce5` kod, `11a07178` rapor: `sakatlikS2.test.ts`, tapınak `sakatlik_tedavi`) | yok | eklendi; 3 çakışma |

Çakışmalar: `src/journey/seruven.ts` (komut ve olay birlikleri: Heroic `ilham_ver`/`seruven_ilham` + S2 `sakatlik_tedavi`/`seruven_tedavi`, ikisi de tutuldu), `src/screens/Screens.tsx` (içe aktarmalar: `HeroicBadge`/`hasHeroic` + tembel `SakatlikList`), `CLAUDE.md` (kural sürümü satırının 111 sakatlık bölümü S2 metniyle; 112 Heroic aynen). `characterRest.ts` ve `partyStatus.ts` otomatik birleşti (Heroic hakkı ve S2 `sakatliklar` yan yana).

Sürümler değişmedi: kural 111 (sakatlık) / 112 (Heroic), savaş kaydı 30, karakter kaydı 4. `entegrasyon112Regresyon.test.ts`'teki sabit `111` → `KATALOG110_VERSION + 1`; S2 ve 2A testleri sürümü zaten sabitten okuyor.

| Doğrulama | Sonuç |
|---|---|
| typecheck | geçti |
| İlgili testler (sakatlikS2, bossProfil, sakatlik, heroic112, heroicInspiration, heroicSeruven, sheetFoe, ruleVersion, s1, statusFx, areaView, battleSave, seruven, characterRest, multiclass, i18n, ck1) | 17 dosya, 158/158 geçti |
| k59uyum (kural 1–112 × kayıt 3–30) + sakatlikRegresyon + entegrasyon112Regresyon (3 tohum, 110 = 111 = 112 = altın) | 35/35 geçti |
| build | geçti; ana parça 468,60 kB / 500 kB |
| check:harita (`PW_CHROMIUM`) | 92/92 geçti |
| check:ses (`PW_CHROMIUM`) | 15 kontrol, 0 hata |

Tam `npm test` çalıştırılmadı.
