# SAKATLIK — kalıcı yaralanma (ev kuralı, Serüven)

Durum: **S1–S4 uygulandı, kapandı** (SAKATLIK-KAPANIS 2026-11-30; kural sürümü 111, kayıt sürümü 29 sakatlıkla geldi, S2–S4 ve kapanış sürüm değiştirmedi; bkz. §9–§14). Kalan: simge çizimi (§14 şartnamesi). Kullanıcı kararı 2026-11-28 (mekanik donmasına bilinçli istisna); kararlar G1–G12 onaylandı (2026-11-28, §6'daki önerilerle; G6, G7 kullanıcı metniyle).
Neden durduruldu: görev kuralı "15 dosyadan büyükse ya da motor çekirdeğine geniş dokunuyorsa DUR". Tam iş ≈35 dosya
ve çekirdek (`damage-effects.ts`, `reduce.ts`, `types.ts`, `create.ts`, `battleSave.ts`) değişiyor. Aşağıda ≤15 dosyalık
dört aşamaya bölünmüş plan, SRD okuması, taslak tablo ve KARAR GEREKİYOR listesi var. Hiçbir kod/veri değişmedi.

## 1. Kural (kullanıcı onaylı, değişmez)

- Yalnız parti tarafının oyuncu karakterleri (kâğıttan gelen, `allegiance.side ?? side === 'party'`, çağrı/sivil değil).
  Canavar, kâğıt düşman (düşman tarafındaki kâğıt), boss: asla.
- Tetik: hasar hedefi 0 HP'ye düşürürse `artan = hasar − o anki HP` (bugünkü `src/battle/damage-effects.ts` satır 132).
  - `artan ≥ azami HP` → anında ölüm (SRD; Death Ward, Relentless Endurance/Rage aynen önce çalışır).
  - `azami HP / 2 ≤ artan < azami HP` → **kalıcı sakatlık** + yine ölmekte (0 HP, ölüm save'leri).
  - daha azı → yalnız ölmekte.
- Zaten 0 HP'deki (ölmekte/stabil) karaktere gelen hasar sakatlık vermez (tetik "0 HP'ye düşürürse").
- Doğrulama örnekleri (test olarak yazılacak):

| Azami | Can | Hasar | Artan | Sonuç |
|---|---|---|---|---|
| 40 | 25 | 40 | 15 | yok |
| 40 | 25 | 50 | 25 | sakatlık |
| 40 | 25 | 65 | 40 | ölüm |
| 60 | 60 | 80 | 20 | yok |
| 60 | 60 | 95 | 35 | sakatlık |
| 60 | 60 | 120 | 60 | ölüm |
| 60 | 8 | 45 | 37 | sakatlık |

## 2. Motorda nereye oturur (inceleme bulguları)

- `damageEffects(target, applied, damageType, critical, rng)` 27 dosyadan 48 kez çağrılıyor ve `state` almıyor. Kural sürümü
  ve ev kuralı kapısı bu yüzden **savaşçı işaretiyle** (mevcut `srd96`/`te99`/`k103` kalıbı): `startBattle` (create.ts)
  sürüm ≥ 111 ve `sakatlik` açıkken parti kâğıtlarına `sakatlik: true` yazar. 48 çağrı yeri değişmez.
- `damageEffects` son dalında `{ kind: 'dying' }` yerine, işaretli hedefte ve eşik aşılınca
  `{ kind: 'dying', injury: { id, kademe, tur, oran } }` (alan yalnız o zaman; eski olaylar aynı). Hesap zarsız ve
  deterministik (tablo + oran), replay güvenli.
- Reducer (`reduce.ts` `dying` dalı, satır ~384): `injury` varsa süren etkiyi `sakatlik:<id>` ekler ve savaşçının
  `sakatliklar` listesine yazar.
- **Çok türlü hasar sınırı:** `damageEffects` tek tür alıyor; çağıranlar bileşenleri toplayıp birincil türle geçiyor
  (ör. `spells.ts:360` `adjusted + adjusted2`, `damageType`). "En büyük bileşen" için ana yollara (silah saldırısı
  `features.ts:373`, canavar saldırısı `monsters.ts:242`, iki türlü büyü `spells.ts:360/1116`) baskın türü hesaplayan
  küçük yardımcı gerekir; kalan 40+ yol tek türlü zaten. → KARAR G4.
- Karakterde kalıcılık: `CharacterStatus` (`src/rules/characterRest.ts`) içine isteğe bağlı `sakatliklar` (likantrop
  `lanet` kalıbı: `moralPart` dinlenmelerde taşır, kısa/uzun dinlenme silmez). Alan isteğe bağlı → karakter kayıt sürümü
  (4) artmaz, eski kayıt aynen yüklenir. Savaş sonu yazımı ve savaş başı uygulaması `src/app/partyStatus.ts`
  (`withStatus`, lanetle aynı yer).
- Mevcut altyapı yeterli (yeni etki alanı gerekmiyor): `ActiveEffect.grants` (Blinded/Deafened/Poisoned),
  `speedFt` (eksi), `checkDis` (yetenek), `checkDisSkill` (beceri), `dice` (−1d4 saldırı), `attackDis`, savaşçı
  `maxHpLoss` (Greater Restoration'ın zaten kaldırdığı alan), `ability_drained` olayının yetenek düşüşü hesabı.
- Kayıt sürümü: `dying.injury` olay biçimi değişikliği → `SAVE_VERSION` 28 → 29 (28 yüklenir kalır).
- Kural sürümü: yeni tek sabit `src/battle/sakatlikSurum.ts` `SAKATLIK_VERSION = 111`; ≤ 110 kayıt/replay'de yok.

## 3. SRD 5.2.1 okuması (PDF'ten; `data/srd/*.json` aynı metin, sayfalar kayıttan)

| Kaynak | Sayfa | SRD metni (özet, birebir anlam) | Sakatlıkta karşılığı |
|---|---|---|---|
| Lay On Hands | s. 53 | Havuzdan 5 HP harcayarak Poisoned kaldırır; bu puanlar HP vermez | Kalıp genişletilir: kademeye göre havuzdan maliyet (ev kuralı) |
| Restoring Touch (Paladin 14) | s. 53 | LoH ile Blinded, Charmed, Deafened, Frightened, Paralyzed, Stunned; durum başına 5 HP | Ev kuralının LoH maliyeti bunun üstüne kurulur |
| Lesser Restoration | s. 144 | Bir durumu bitirir: Blinded, Deafened, Paralyzed, Poisoned | Körlük (Blinded), sağırlık (Deafened), kalıcı Poisoned. Başka sakatlık **yok** |
| Greater Restoration | s. 137 | 1 Exhaustion; Charmed/Petrified; lanet; **yetenek puanı düşüşü**; **HP maksimumu düşüşü** | Necrotic (azami HP), Psychic ve Poison yetenek düşüşleri. Durum veren sakatlık **yok** (Blinded/Deafened listede değil) |
| Heal | s. 139 | 70 HP; Blinded, Deafened, Poisoned biter | Lesser Restoration ile aynı küme |
| Mass Heal | — | Blinded, Deafened, Poisoned kaldırılır | Aynı küme |
| Power Word Heal | — | Charmed, Frightened, Paralyzed, Poisoned, Stunned biter | Kalıcı Frightened (seçilirse), kalıcı Poisoned |
| Regenerate | s. 158 | 4d8 + 15 HP, 1 saat tur başı 1 HP, "severed body parts regrow after 2 minutes" | Yalnız yaralı uzuv (Slashing/Piercing/Bludgeoning) |
| Wish (Instant Health) | — | Greater Restoration listesindeki etkileri bitirir | Greater Restoration ile aynı |
| Remove Curse | s. 158 | Lanetler | Hiçbiri (sakatlık lanet değil) |

SRD'de yara izi (Fire/Acid) ve soğuk hasarı hızına (Cold) uyan büyü yok → yalnız şifa evi/tapınak. Force: SRD'de karşılık yok.

## 4. Taslak tablo (`data/sakatlik.json`; kodda sayı yok) — ONAY BEKLİYOR

Kademe artanın azami HP'ye oranından: **hafif** 0,50–<0,67 · **orta** 0,67–<0,84 · **ağır** 0,84–<1,00.

| Tür | Sakatlık | Hafif | Orta | Ağır | İyileşir (SRD) |
|---|---|---|---|---|---|
| Radiant | Körlük | Algı (görme) kontrolü dezavantaj (`checkDisSkill` perception) | + saldırı −1d4 (`dice`) | **Blinded** (`grants`) | Lesser Rest., Heal, Mass Heal |
| Lightning, Thunder | Sağırlık | Algı dezavantaj | + inisiyatif dezavantaj? (KARAR G6) | **Deafened** (`grants`) | Lesser Rest., Heal, Mass Heal |
| Necrotic | Solgunluk | azami HP −%10 | −%20 | −%30 (`maxHpLoss`, aşağı yuvarla, en az 1) | Greater Rest., Wish |
| Fire, Acid | Yara izi | İkna (Persuasion) dezavantaj | CHA kontrolleri dezavantaj (`checkDis` cha) | CHA kontrolleri dezavantaj + CHA −1 | yok (yalnız tapınak) |
| Cold | Donuk uzuv | hız −5 ft | hız −10 ft (kullanıcının değeri) | hız −15 ft | yok (yalnız tapınak) |
| Bludgeoning | Kırık bacak | hız −5 ft | hız −10 ft | hız −10 ft + saldırı −1d4 | Regenerate |
| Slashing, Piercing | Yaralı kol | saldırı −1d4 (`dice`) | STR/DEX saldırısı dezavantaj tek saldırı? (KARAR G7) | yakın dövüş saldırısı dezavantaj (`attackDis` melee) | Regenerate |
| Psychic | Zihin yarası | WIS ya da INT −1 (yüksek olan) | −2 | −3 (alternatif: kalıcı Frightened; KARAR G5) | Greater Rest., Wish |
| Poison | Zehir izi | CON −1 | CON −2 | **Poisoned** (`grants`) | hafif/orta Greater Rest.; ağır Lesser Rest., Heal, PW Heal |
| Force | — | öneri bekliyor (G3) | | | |

Not: yetenek düşüşü savaşçıya `ability_drained` hesabıyla (değiştirici, save, saldırı) savaş başında uygulanır; karakter
kâğıdının kendisi değişmez, liste `CharacterStatus.sakatliklar`'da.

### İyileştirme taslakları — ONAY BEKLİYOR

- **Lay On Hands** (ev kuralı): havuzdan hafif 5 / orta 10 / ağır 20 HP; bu puanlar HP vermez (SRD'nin Poisoned kalıbı).
  Restoring Touch gerekmez mi, gerekir mi → KARAR G8.
- **Şifa evi/tapınak** (Serüven hub `tapinak`; `moral_dirilt` yolu emsal, tapınak diriltmesi 300 altın):
  hafif 50 altın / 1 gün · orta 150 altın / 3 gün · ağır 300 altın / 7 gün. Gün = uzun dinlenme sayısı (Hapishane
  takvimi gibi). Yeni Serüven komutu `sakatlik_tedavi` + olay `seruven_tedavi`.
- **Büyüler**: yalnız §3 tablosundaki eşleme; uymayan büyü o sakatlığı kaldırmaz. Savaşta yapılan büyü süren etkiyi
  kaldırır, savaş sonu listeden düşer. Savaş dışı büyü yapma arayüzü yok → KARAR G9.

## 5. Anahtar ve sürüm

- Ev kuralı `sakatlik` (`data/ev-kurallari.json`, Game Master "Ev kuralları" panelinde). Varsayılan: Serüven'de açık
  (`src/app/seruvenBattle.ts` `houseRules` satırı), hızlı savaş/GM kurulumunda kapalı (`default: false`).
  **KARAR GEREKİYOR G1** — değiştirmek tek satır (`default`).
- Kural sürümü 111 (`SAKATLIK_VERSION`), kayıt sürümü 29. Simülasyon varsayılanı kapalı (ev kuralı kapalı).
- Regresyon: `src/sim/sakatlikRegresyon.test.ts`, 3 tohum, 4 senaryo: 110 imzası = altın, 111 (kural kapalı) = 110,
  111 (açık) çökmesiz.

## 6. KARAR GEREKİYOR

| # | Konu | Öneri |
|---|---|---|
| G1 | Hızlı savaş/GM kurulumunda varsayılan | Kapalı (Serüven açık) |
| G2 | Sınır: bir karakterde en çok kaç sakatlık; aynı tür tekrarı | En çok 3. Aynı tür tekrarında kademe +1 (ağır üstü değişmez). 3 doluyken yeni türde yeni sakatlık yazılmaz, en hafif olanın kademesi +1 |
| G3 | Force sakatlığı | (a) yok, ya da (b) "iç kanama" = Necrotic gibi azami HP düşüşü (Greater Restoration). Öneri (b) |
| G4 | Çok türlü hasarda tür | Ana dört yolda baskın bileşen (silah, canavar saldırısı, iki türlü büyü); diğer yollar tek türlü |
| G5 | Psychic: kalıcı Frightened mı yetenek düşüşü mü | Yetenek düşüşü. Kaynaksız Frightened, sürüm 2'den beri `frightenedNow` kaynak görüşü istediği için tutarsız |
| G6 | Körlük/sağırlık hafif-orta kademeleri (Blinded/Deafened ikili) | Tablodaki beceri/zar cezaları; tam durum yalnız ağırda |
| G7 | Yaralı kol orta kademe | Saldırı −1d4 + hasar −1d4 (`damagePenalty`) |
| G8 | LoH ile sakatlık kaldırma Restoring Touch (14) ister mi | İstemez (1. seviyeden, yalnız maliyetle) |
| G9 | Savaş dışı büyüyle iyileştirme | Bu görevde yok; Serüven karakter ekranına "büyüyle tedavi" düğmesi (slot harcar) ayrı aşama |
| G10 | Likantrop dönüşümü sakatlık yazar mı | Yazar (0 HP'ye düşüş gerçekleşti) |
| G11 | Ölen karakterin sakatlıkları diriltmede | Kalır (diriltme sakatlığı silmez) |
| G12 | Tablodaki bütün sayılar (kademe eşikleri, cezalar, LoH maliyeti, tapınak altın/gün) | Taslak; onay |

## 7. Plan (dört aşama, her biri ≤ 15 dosya)

**S1 — Motor (15):** `data/sakatlik.json`, `data/ev-kurallari.json`, `data/kural-surumu.json`,
`src/battle/sakatlikSurum.ts`, `src/battle/sakatlik.ts` (eşik, kademe, tür seçimi, etki kurma), `damage-effects.ts`,
`types.ts` (`dying.injury`, `Combatant.sakatlik`/`sakatliklar`), `reduce.ts`, `create.ts` (işaret), `battleSave.ts`
(29), `features.ts`/`monsters.ts`/`spells.ts` baskın tür (G4), `src/battle/sakatlik.test.ts` (yukarıdaki 7 örnek,
kâğıt düşman/boss/canavar/çağrı muaf, Death Ward, sürüm 110'da yok), regresyon testi. Belgeler DECISIONS/CLAUDE.md.

**S2 — Karakter ve Serüven (≈12):** `characterRest.ts` (`sakatliklar`, dinlenmede taşınır), `partyStatus.ts`
(savaş sonu yaz, savaş başı uygula: süren etki + `maxHpLoss` + yetenek düşüşü), `seruvenBattle.ts` (varsayılan açık),
`src/journey/seruven.ts` (`sakatlik_tedavi`), hub tapınak (`YerlesimHub.tsx`/ortak `HubTemple`), testler, metinler.

**S3 — Savaşta iyileştirme (≈8):** `divine.ts` (LoH seçeneği), `spells.ts` `cure` yolunun sakatlık eşlemesi
(`data/sakatlik.json` `iyilesir`), LoH seçim arayüzü, testler.

**S4 — Arayüz (≈10):** karakter listesi kartı (`Screens.tsx`), Serüven karakter ekranı (`SeruvenScreen.tsx`):
ad, kademe, etki, nasıl iyileşir; günlük "sakatlandı: …" (`logEntries.ts`, `strings.tr2.ts`, `strings.en.ts`);
ölmekte uyarısı; `strings.ts`/`strings.en.ts`; tek ekran görüntüsü.

Genel ilke her aşamada: kodda hasar türü ya da sakatlık adıyla koşul yok, hepsi `data/sakatlik.json`'dan.

## 8. Test sonuçları

Kod değişmediği için test çalıştırılmadı (typecheck/build/test: dokunulmadı; `check:harita`, `check:ses`: dokunulmadı).

## 9. S1 sonucu (2026-11-28)

**Sürümler** (kodlama anında birlesik okundu: kural sürümü 110, kayıt sürümü 28): kural sürümü **111** (tek sabit
`src/battle/sakatlikSurum.ts` `SAKATLIK_VERSION`), savaş kayıt sürümü **29** (`dying.injury`; 3–28 yüklenir kalır).
Karakter kayıt sürümü (4) değişmedi.

**Ne yapıldı**
- Veri `data/sakatlik.json` (eşik `oran` 0,5; kademeler 0,50 / 0,67 / 0,84; `turler` hasar türü → sakatlık; 10 sakatlık ×
  3 kademe; `enCok` 3, `doluysa: enHafifArtar`). Kodda hasar türü ya da sakatlık adıyla koşul yok.
- Ev kuralı `sakatlik` (`data/ev-kurallari.json`, varsayılan kapalı; Game Master "Ev kuralları" panelinde kendiliğinden
  listelenir). Serüven'de varsayılan açık (G1) S2'de `seruvenBattle.ts`'te tek satır.
- Motor `src/battle/sakatlik.ts`: `withSakatlikMarks` (savaş başı; `startBattle` sonu), `sakatlikFor` (eşik, kademe, tür,
  G2 tekrar/sınır, azami HP ve yetenek farkı), `sakatlikPatch` + `sakatlikEffect` (reducer), `dominantType` (G4).
- `damage-effects.ts`: `dying` dalında, yalnız `sakatlikOn` işaretli hedefte; anında ölüm, Death Ward, Relentless
  Endurance/Rage, Knocking Out önceki gibi (Knocking Out `dying`'i düşürünce sakatlık da düşer: 1 HP'de kalır).
- `reduce.ts` `dying`: liste `sakatliklar`, `maxHpLoss`, `abilityLoss` (+ değiştirici, save), süren etki
  `sakatlik:<id>` (`effect_ended` + `effect_added` yolundan: Blinded/Deafened/Poisoned `grants` durum listesine girer).
- G4 baskın tür dört yolda: silah saldırısı (`features.ts`), canavar saldırısı (`monsters.ts`), iki türlü save büyüsü ve
  büyü saldırısı (`spells.ts`).
- G6 hafif körlük için yeni `attackDis.ranged` (yalnız menzilli saldırı; `divine.ts` `wardSources`; başka etki kullanmıyor).

**Uygulanan tablo** (§4'ün onaylı hâli; sayılar G12 TASLAK)

| Sakatlık (tür) | Hafif | Orta | Ağır |
|---|---|---|---|
| Körlük (Radiant) | Algı + menzilli saldırı dezavantaj | Blinded | Blinded |
| Sağırlık (Lightning, Thunder) | Algı dezavantaj ⚠ | Deafened | Deafened |
| Solgunluk (Necrotic) | azami HP −%10 | −%20 | −%30 |
| İç kanama (Force, G3) | azami HP −%10 | −%20 | −%30 |
| Yara izi (Fire, Acid) | İkna dezavantaj | CHA kontrolü dezavantaj | + CHA −1 |
| Donuk uzuv (Cold) | hız −5 ft | −10 ft | −15 ft |
| Kırık bacak (Bludgeoning) | hız −5 ft | −10 ft | −10 ft + saldırı −1d4 |
| Yaralı kol (Slashing, Piercing) | saldırı −1d4 | saldırı −1d4 + hasar −1d4 (G7) | saldırı dezavantaj + hasar −1d4 |
| Zihin yarası (Psychic, G5) | WIS/INT'in yükseği −1 | −2 | −3 |
| Zehir izi (Poison) | CON −1 | CON −2 | Poisoned + CON −2 |

Azami HP düşüşü aşağı yuvarlanır, en az 1; azami HP 1'in altına inmez. Yetenek puanı 1'in altına inmez.

**⚠ ve yaklaşıklar**
- Hafif sağırlıkta "işitmeye dayalı saldırı dezavantajı" uygulanmadı: motorda işitmeye bağlı ayrı saldırı yolu yok,
  görülmeyen hedefe saldırı zaten dezavantajlı ve dezavantaj birikmez. Yalnız Algı dezavantajı (görmeye/işitmeye ayrımı
  yok; Algı'nın tamamı).
- Yetenek düşüşü beceri ve saldırı bonuslarına yansımaz (mevcut `ability_drained` ile aynı yaklaşım).
- Savaşta Greater Restoration (`drain_restored`) sakatlığın azami HP/yetenek düşüşünü de geri verir ama kaydı silmez:
  S3'te büyü eşlemesiyle düzeltilecek.
- Sakatlık listesi yalnız savaşçıda; savaştan sonra karaktere yazılması ve savaş başında yeniden uygulanması S2.
- Simülasyonda ev kuralı kapalı (varsayılan); sim komut satırı anahtarı eklenmedi.

**Dosyalar** (16; yeni 5): `data/sakatlik.json`, `src/battle/sakatlikSurum.ts`, `src/battle/sakatlik.ts`,
`src/battle/sakatlik.test.ts`, `src/sim/sakatlikRegresyon.test.ts`; değişen `data/ev-kurallari.json`,
`data/kural-surumu.json`, `src/battle/{types,damage-effects,reduce,create,divine,features,monsters,spells}.ts`,
`src/app/battleSave.ts`; belgeler `DECISIONS.md`, `CLAUDE.md`, bu dosya. Bayat sürüm beklentisi düzeltilen üç test:
`src/battle/ruleVersion.test.ts` (106 → 111), `src/battle/s1.test.ts` ve `src/ui/statusFx.test.ts` (27 → 29); üçü birlesik'te
zaten başarısızdı (110 ve 28'e güncellenmemişlerdi).

**Test sonuçları** (hafif doğrulama modu)
- `src/battle/sakatlik.test.ts`: 25/25 geçti: 7 doğrulama örneği (40/25: 40 yok, 50 sakatlık, 65 ölüm; 60/60: 80 yok,
  95 sakatlık, 120 ölüm; 60/8: 45 sakatlık), kademe, tür tablosu, işaretsiz hedef + Death Ward, ölmekteyken hasar;
  savaş başı işareti yalnız parti kâğıdında (kâğıt düşman, canavar, parti tarafında canavar, masum işaretsiz), 110'da ve
  ev kuralı kapalıyken kimse, kapalıyken 111 başlangıç durumu = 110; reducer (Blinded, hafif körlük, azami HP, Psychic
  yetenek, tekrar → kademe +1, 3 sınırı); baskın tür; uçtan uca düşman saldırısı + replay; parti saldırısında kâğıt
  düşman etkilenmez.
- `src/sim/sakatlikRegresyon.test.ts` (3 tohum): sürüm 111 tek sınıflı savaşçılar altınla aynı; Çöl/Kale/Mağara/Orman
  imzası **110 = 111 = altın** (MC3 altını); ev kuralı açıkken Çöl/Kale 3 tohum çökmesiz, sakatlık yalnız parti kâğıtlarında.
- İlgili mevcut testler: `battleSave`, `ruleVersion`, `karar101`, `effects`, `s1`, `mc3`, `k52moral`, `content`,
  `statusFx`, `katalog110`, `te99` geçti (bayat üç beklenti düzeltildikten sonra).
- `npm run typecheck`: temiz. `npm run build`: geçti; ana parça 463,83 kB / sınır 500 kB (sakatlık kodu savaş parçasında).
- `check:harita`, `check:ses`: dokunulmadı. Tam `npm test`: çalıştırılmadı (hafif mod).

## 10. S2 sonucu (2026-11-28)

**Dal:** S1 birlesik'te değildi (origin/birlesik `7a8c1182`, kural sürümü 110); S2, S1'in dalı `claude/elegant-thompson-os0qhw`
üstünde. Yeni sürüm numarası gerekmedi: kural sürümü 111, savaş kayıt sürümü 29, karakter kayıt sürümü 4 aynı.

**Ne yapıldı**
1. **Kalıcı liste** `CharacterStatus.sakatliklar` (isteğe bağlı; yoksa yazılmaz). `withStatus` kayıtları savaşçıya koyar,
   `applyBattleResult` savaşçıdan karaktere yazar (ölen ve likantrop dönüşen dahil). Dinlenmeler (`moralPart`) taşır; kısa/uzun
   dinlenme yaralı azami HP'nin üstüne iyileştirmez (`sakatlikHp`, `capHp`).
2. **Savaş başı** `sakatlikStart` (`withSakatlikMarks` içinden; yalnız kural açık + 111+ + parti kâğıdı): süren etki ve verdiği
   durum, `maxHpLoss`, `abilityLoss`. Kayıt değerleri toplam; S1'in sınırı, tekrar kuralı ve yalnız-fark kuralı karakter
   düzeyinde de geçerli (testli).
3. **G10/G11**: likantrop dönüşümünde liste yazılır; diriltme (`revivedStatus`, tapınak ya da büyü) listeyi taşır.
4. **Serüven anahtarı** `sakatlik` (`data/seruven.json`, varsayılan açık; Serüven kuralları panelinden değişir), savaşlara
   `seruvenHouse` (Moral + sakatlık). Hızlı savaş ve Game Master kurulumunda ev kuralı varsayılanı kapalı kaldı.
5. **Tapınak tedavisi** `sakatlik_tedavi` → `seruven_tedavi`: tapınaklı yerleşim (şu an yalnız Beyaz Şehir `hub.tapinak`),
   diri üye, yeterli altın; bedel `data/sakatlik.json` `tapinak` (TASLAK: hafif 50 altın / 1 gün, orta 150 / 3, ağır 300 / 7).
   Zaman: serbest gezintide `saat += 24 × gün`, yoksa gün = uzun dinlenme sayısı (`rests += gün`). Ret nedenleri: tapınak yok,
   üye yok, ölü üye, sakatlık yok, altın yetmiyor (gereken miktarla).
6. **Gösterim**: karakter kâğıdında "Sakatlıklar" (`src/ui/SakatlikList.tsx`, tembel parça: ad, kademe, etki, nasıl iyileşir);
   tapınakta üye başına tedavi satırları. Etki metni ve iyileştirebilecek büyüler veride (`aciklama`, `buyu`; yalnız gösterim).
   Yara izi, donuk uzuv, iç kanama: yalnız tapınak. TR ve EN metin `t().sakatlik`.

**Yapılmadı / sınırlar**
- Büyü ve Lay On Hands ile kaldırma (S3); tam arayüz, günlük satırı, ölmekte uyarısı (S4).
- Karakter kartının HP satırı (`HP a/b`) azami HP'yi sakatlıksız gösteriyor (S4 cilası).
- Yetenek düşüşü savaş dışı kontrollere (Serüven beceri sınavı, `link_check`) yansımıyor.

**KARAR GEREKİYOR**

| # | Konu | Şimdiki davranış / öneri |
|---|---|---|
| S2-1 | Ev kuralı kapalı savaşta (hızlı savaş, Game Master varsayılanı) karakterin mevcut sakatlıkları | Etkisiz durur, kayıt korunur. Alternatif: sakatlık karakterin gerçeği sayılıp her savaşta uygulanır (yeni sakatlık yine yalnız kural açıkken) |
| S2-2 | Tapınaktaki günler partiyi dinlendirir mi | Yalnız zaman ilerler (saat ya da `rests` sayacı); `rests` artınca biçim değişimi/seçim pencereleri ve Hapishane takvimi de ilerler. Alternatif: gün başına uzun dinlenme |
| S2-3 | İç kanama (Force) yalnız tapınakta | Kullanıcı kararıyla öyle; ⚠ SRD Greater Restoration "Any reduction to the target's Hit Point maximum" bunu da kaldırırdı (S3'te kesinleşmeli) |
| S2-4 | Hafif körlük/sağırlık (durum yok) ve ağır zehir izi (Poisoned + CON) hangi büyüyle | Hafif: yalnız tapınak (Lesser Restoration bir durum bitirir, burada durum yok). Ağır zehir: Greater Restoration listede, Poisoned için Lesser de gerekir mi S3 |
| S2-5 | Ölü üye tedavisi | Reddedilir (önce diriltme) |
| S2-6 | Tapınak yalnız `hub.tapinak` yerleşimde (Beyaz Şehir) | Kasaba "Demirci ve Tapınak" haritası var ama hub'da tapınak yok; eklenmesi tek satır veri |
| S2-7 | Bedeller (altın, gün) | TASLAK, onay bekliyor |

**Dosyalar** (kod 14, yeni 2): `data/sakatlik.json`, `data/seruven.json`, `src/rules/characterRest.ts`, `src/app/partyStatus.ts`,
`src/battle/sakatlik.ts`, `src/app/seruvenBattle.ts`, `src/journey/seruven.ts`, `src/screens/{YerlesimHub,SehirGorunum,Screens}.tsx`,
`src/ui/SakatlikList.tsx` (yeni), `src/i18n/strings.ts`, `src/i18n/strings.en.ts`, `src/journey/sakatlikS2.test.ts` (yeni);
belgeler `DECISIONS.md`, `CLAUDE.md`, bu dosya.

**Test sonuçları** (hafif doğrulama modu)
- `src/journey/sakatlikS2.test.ts`: 8/8 geçti: 3 savaşlık zincir (Necrotic hafif yazılır → JSON kayıt/yükleme → uzun ve kısa
  dinlenme silmez, uzun dinlenme yaralı azami HP'de durur → 2. savaş başında azami HP düşük, aynı tür kademe +1 ve yalnız fark →
  3. savaş kural kapalı: etkisiz, kayıt aynen döner → kural açık yeni savaşta yine uygulanır → 110 savaşında uygulanmaz), orta
  körlük savaş başında Blinded, likantrop dönüşümü + diriltme, kâğıt düşmandaki kayıt uygulanmaz, eski kayıt alan yazmaz,
  Serüven varsayılanı açık/anahtarla kapalı, tapınak altın + gün (saat ve `rests`), dört ret durumu.
- İlgili mevcut testler: `src/journey` (hepsi), `characterRest`, `src/yerlesim` (hepsi), `seruven-ui`, `k4`, `k5`, `k6`,
  `sakatlik` (S1), `karar104`: 24 dosya, 211 test geçti.
- `src/sim/sakatlikRegresyon.test.ts` (3 tohum): 110 = 111 = altın; ev kuralı açık Çöl/Kale çökmesiz. Geçti.
- `npm run typecheck` temiz; `npm run build` geçti, ana parça 464,88 kB / 500 kB.
- `npm run check:harita`: 92 denendi, 92 geçti. `npm run check:ses`: 15 kontrol, 0 hata. İkisi de bu ortamda varsayılan
  Playwright tarayıcısını bulamadı; ortamın Chromium'uyla (`$env:PW_CHROMIUM` / `PW_CHROMIUM=/opt/pw-browsers/chromium`) çalıştı.
- Tam `npm test`: çalıştırılmadı (hafif mod).

## 11. S3 planı (2026-11-28) — DUR: 15 dosya sınırı aşılıyor, A/B'ye bölündü

Önkoşul: S1 + S2 entegrasyon dalında değil (origin/birlesik `7a8c1182`); S3, S2'nin dalında (`claude/elegant-thompson-os0qhw`)
kurulacak. Kural sürümü 111 ve savaş kayıt sürümü 29 içinde kalınır (29 henüz yayımlanmadı; yeni olay 29'a eklenir), yeni
sürüm kapısı yok. Kodda büyü/sakatlık adı koşulu yok; eşleme `data/sakatlik.json`'da.

**Kararlar (kullanıcı onaylı, 2026-11-28):** S2-1 mevcut sakatlıklar kural kapalı savaşta da uygulanır (yalnız yeni sakatlık
kapalı) · S2-2 tapınak günü = gün başına uzun dinlenme · S2-3 Greater Restoration iç kanama ve zihin yarasını da kaldırır,
döküm başına tek sakatlık, tapınak alternatif · S2-4 Lesser Restoration: hafif körlük, hafif sağırlık, hafif zehir izi;
Greater Restoration: ağır zehir izi · S2-5 ölü üye tedavi edilmez · S2-6 kasabaya tapınak (tek satır veri) · S2-7 sayılar
taslak, değişmez · ad "Tapınak".

**İncelemede çıkanlar**
- Regenerate veride savaş dışı (döküm süresi 1 dakika; `offCombat`): yalnız kampta uygulanır, savaş içi büyü kartında olmaz.
- Greater Restoration'ın savaştaki "HP maksimumu / yetenek azalması" seçimleri (`restoreChoices` `gr-maxhp`/`gr-ability`)
  bugün sakatlığın payını da geri veriyor, kayıt kalıyor ve sonraki savaşta yeniden uygulanıyor: A'da bu seçimler sakatlık
  payını dışarıda bırakır, sakatlık ayrı `sakatlik:<id>` seçimiyle kalkar.
- Lay On Hands savaşta `use_feature` (`healPool`, `cure`) yolunda; sakatlık maliyeti havuzdan, HP vermez (SRD Poisoned kalıbı).

**Büyü eşlemesi (veride `sifa`; gösterimdeki `buyu` alanının yerine)**

| Sakatlık | Hafif | Orta | Ağır | Lay On Hands |
|---|---|---|---|---|
| Körlük, Sağırlık | Lesser Restoration | Lesser Restoration | Lesser Restoration | 5 / 10 / 20 |
| Solgunluk, İç kanama, Zihin yarası | Greater Restoration | Greater Restoration | Greater Restoration | 5 / 10 / 20 |
| Zehir izi | Lesser ya da Greater Restoration | Greater Restoration | Greater Restoration | 5 / 10 / 20 |
| Kırık bacak, Yaralı kol | Regenerate (kamp) | Regenerate | Regenerate | 5 / 10 / 20 |
| Yara izi, Donuk uzuv | yalnız tapınak | yalnız tapınak | yalnız tapınak | yok |

**S3-A — motor ve kamp (arayüzsüz; 11 kod dosyası)**
1. `data/sakatlik.json`: kademede `sifa` (büyü kimlikleri), sakatlıkta `yalnizTapinak`, kademe başına `layOnHands` (5/10/20).
2. `data/yerlesim.json`: kasaba `hub.tapinak: true` (S2-6).
3. `src/battle/sakatlik.ts`: S2-1 (111+ savaşta kayıtlar kural kapalıyken de uygulanır; yeni sakatlık yine yalnız kural açık),
   `sakatlikSifaOk` (yol/büyü uygun mu, veriden), `sakatlikKaldir` (azami HP ve yetenek payını geri ver, süren etkiyi kaldır).
4. `src/battle/types.ts`: olay `injury_healed` (kayıt sürümü 29 içinde), `use_feature.injury`.
5. `src/battle/reduce.ts`: `injury_healed` (liste boş kalırsa `[]`: savaş sonu yazımı önceki kaydı geri getirmesin).
6. `src/battle/divine.ts`: Lay On Hands sakatlık seçeneği (maliyet veriden, Restoring Touch şartı yok).
7. `src/battle/spells.ts`: `cure` büyüsünde `choice: 'sakatlik:<id>'`; Greater Restoration'ın HP/yetenek seçimleri sakatlık
   payını hariç tutar (`restoreOptions`).
8. `src/journey/seruven.ts`: kamp komutu `sakatlik_sifa` (büyü: bilen/hazırlayan diri üye + uygun slot; Lay On Hands: havuz
   kaynağı; ölü üyeye yok), tapınak günleri gün başına uzun dinlenme (S2-2).
9. Testler: yeni `src/battle/sakatlikS3.test.ts` (Lay On Hands, üç büyü, tek sakatlık/döküm, Greater Restoration payı, S2-1,
   kâğıt düşman), `src/journey/sakatlikS2.test.ts` (S2-1 beklentisi değişir; kamp komutu, tapınak uzun dinlenmesi).

**S3-B — arayüz (7 kod dosyası)**
1. `src/MapBattle.tsx`: büyü kartında hedefin sakatlıkları seçim olarak (Lesser/Greater Restoration), Lay On Hands
   panelinde sakatlık seçeneği.
2. `src/screens/SeruvenScreen.tsx`: kamp/karakter ekranında üyenin sakatlığına büyü ya da Lay On Hands uygulama.
3. `src/ui/SakatlikList.tsx`: satıra eylem düğmesi yuvası.
4. `src/screens/YerlesimHub.tsx`: başlık "Tapınak" (metinler).
5. `src/i18n/strings.ts`, `src/i18n/strings.en.ts`.
6. Arayüz testi + tek ekran görüntüsü (kamp ekranında tedavi).

Belgeler her aşamada: bu dosya, `DECISIONS.md`, `CLAUDE.md`.

**KARAR GEREKİYOR (S3)**
- K1: Heal, Mass Heal (Blinded/Deafened/Poisoned bitirir) ve Wish (Greater Restoration etkileri) SRD'ye göre de uyuyor; eşlemeye
  girsin mi? Öneri: şimdilik hayır (yalnız istenen üç büyü), istenirse yalnız veri.
- K2: Lay On Hands orta/ağır körlükte de 10/20 puanla kaldırsın mı (Restoring Touch'ın Blinded'ı 14. seviyede)? Öneri: evet (G8: şart yok).
- K3: Savaş dışı (Serüven dışı) karakter listesinde de kamp tedavisi olsun mu? Öneri: hayır, yalnız Serüven kampı.

## 12. S3-A sonucu (2026-11-28)

**Dal:** `claude/entegrasyon-2026-11-28` (S1 + S2 + Heroic 112/30) dalıma birleştirildi; origin/birlesik'te S1/S2 hâlâ yok
(birlesik 110/28). Sürüm açılmadı: kural kapısı `SAKATLIK_VERSION` (111), yeni olay `injury_healed` ve `drain_restored.keep`
kayıt sürümü 29 içinde (`SAVE_VERSION` şu an 30, Heroic; ikisi de yayımlanmadı).

**Ne yapıldı** (14 kod dosyası): eşleme veride (`sifa`, `yalnizTapinak`, `layOnHands` 5/10/20, `buyuKurali`; Wish yok, Heal ve
Mass Heal var); Lay On Hands `use_feature.injury`; Lesser/Greater Restoration `choice: 'sakatlik:<id>'` (seçimsiz Lesser:
durumu veren sakatlık ya da ilk uygun), döküm başına tek; Greater Restoration'ın HP/yetenek seçimleri sakatlık payını geri
vermez; Heal/Mass Heal uyan bütün sakatlıkları kaldırır; S2-1 (kural kapalıyken mevcut sakatlık uygulanır, yenisi yok); kamp
komutu `sakatlik_sifa` (büyü slotu ya da Lay On Hands havuzu; Regenerate yalnız burada); tapınak günü = uzun dinlenme
(S2-2); kasabaya tapınak (S2-6); günlük satırı `injury_healed` (TR/EN). Ayrıntı `DECISIONS.md` SAKATLIK-S3-A.

**Test sonuçları**
- `src/battle/sakatlikS3.test.ts` 10/10 (S2-1, Lay On Hands 2, Lesser, Greater + pay, Heal, kâğıt düşman, kamp büyüsü, Regenerate,
  kasaba tapınağı uzun dinlenme); `sakatlikS2` 8/8 (S2-1 beklentisi güncellendi), `sakatlik` (S1) 25/25.
- İlgili mevcut testler: `src/journey`, `src/yerlesim`, `paladin`, `b98`, `k19tier4a`, `k19drain`, `k19spells`, `k59uyum`,
  `sheetFoe`, `characterRest`, `b93cleric`, `log`, `s1`, `statusFx`: toplam 31 dosya, 327 test geçti. Typecheck temiz.
- Regresyon (3 tohum): `sakatlikRegresyon` 110 = 111 = altın, ev kuralı açık çökmesiz; `entegrasyon112Regresyon`
  110 = 111 = 112 = altın. Geçti.
- `npm run build` geçti, ana parça 468,60 kB / 500 kB. `check:harita` 92/92, `check:ses` 15 kontrol 0 hata
  (`PW_CHROMIUM=/opt/pw-browsers/chromium`). Tam `npm test` çalıştırılmadı.

**S3-B arayüz yüzeyleri**
1. `src/MapBattle.tsx`: büyü kartında hedefin uygun sakatlıkları seçim olarak (`choice: 'sakatlik:<id>'`; Lesser ve Greater
   Restoration), Lay On Hands panelinde (satır ~729 `use_feature`) "Sakatlık kaldır" seçeneği ve maliyeti (`injury`).
2. `src/screens/SeruvenScreen.tsx` parti çubuğu / kamp: üyenin sakatlığına "büyü / Lay On Hands uygula" (komut
   `sakatlik_sifa`; şifacı ve yol seçimi, slot/havuz göstergesi, ölü üyede kapalı).
3. `src/ui/SakatlikList.tsx`: satıra eylem yuvası; "İyileşir" satırı artık mekanik eşlemeden (`sifa`).
4. `src/screens/YerlesimHub.tsx`: başlık "Tapınak" (S2 metni `templeTitle` "Şifa evi: …" → "Tapınak: …"), tedavi satırında
   günlerin uzun dinlenme sayıldığı notu.
5. Metinler `strings.ts`/`strings.en.ts` (`sakatlik` bloğu); tek ekran görüntüsü (kamp ekranında tedavi).

## 13. S3-B sonucu (2026-11-29)

**Yalnız arayüz**; kural sürümü (111/112) ve kayıt sürümü (29/30) değişmedi, yeni mekanik yok. 11 dosya.

**Ne yapıldı**
1. `src/MapBattle.tsx`: Lesser/Greater Restoration kartında hedefin uygun sakatlıkları "Otomatik / Sakatlık: …" seçimi
   (`choice: 'sakatlik:<id>'`); `hepsi` kurallı büyüde (Heal, Mass Heal) "Ayrıca kaldırır: …" bilgisi. Lay On Hands panelinde
   "Can ver / Sakatlık kaldır" seçimi, satırda maliyet (5/10/20 puan); yara izi ve donuk uzuv pasif ("Yalnız tapınakta
   iyileşir"), havuz yetmezse pasif ("Havuzda N puan var (M gerekir)"). Uygunluk tek yerden (`sakatlikAdaylari`,
   `sakatlikSifaOk`, `sakatlikLohMaliyet`); kodda büyü adı yok.
2. `src/screens/SeruvenScreen.tsx` `CampHeal` ("Kampta şifa"): sakatlıklı her üye; satırda şifacı + yol düğmeleri (büyü slotu
   ya da Lay On Hands havuzu, Regenerate yalnız burada). Seçenekler `seruven.ts` `sakatlikSifaSecenekleri` (motorun
   `injuryCampHeal` kuru çalıştırması: uygun değilse düğme pasif, `title` nedeni). Ölü üyede "Ölü üye tedavi edilemez
   (önce diriltilmeli)", düğme yok.
3. `src/ui/SakatlikList.tsx`: satır başına `actions` yuvası; yalnız tapınaklık sakatlıkta "Tapınakta" etiketi. Karakter
   listesinde `actions` verilmez (K3).
4. "Şifa evi" → "Tapınak" (TR) / "Temple" (EN): `templeTitle`, hub `heal` satırı, `data/sehir-gorunum.json`
   `beyaz-sehir/sifa-evi` ve `liman/sifa-evi` etiketleri (kimlikler aynı). Tarama: başka geçiş yok. Tedavi düğmesi
   "N gün = N uzun dinlenme".
5. Metinler `strings.ts`/`strings.en.ts` `sakatlik` bloğu.

Ekran görüntüsü: `docs/sakatlik/s3b-kamp.png` (kamp: Lesser Restoration uygun, Regenerate slot yok, yara izi "Tapınakta",
ölü üye notu).

**Test sonuçları**: typecheck temiz; `src/screens/sakatlikS3b.test.tsx` 4/4; ilgili 17 dosya 125 test geçti (sakatlik,
sakatlikS2, sakatlikS3, src/yerlesim, seruven-ui, birakDugmesi, dikeyYerlesim, od1b, od1c, k4, k5, src/i18n). Build geçti,
ana parça 469,17 kB / 500 kB. `check:harita` 92/92, `check:ses` 15 kontrol 0 hata (`PW_CHROMIUM=/opt/pw-browsers/chromium`). Metin
düzeltmesinden sonra typecheck + 8 dosya 52 test yeniden geçti. Tam `npm test` çalıştırılmadı.

**S4 listesi (bilinen sınırlar)**
- Çoklu sınıflı şifacıda Lay On Hands havuzu yalnız ilk sınıfın kitinden aranır (`classKit`); Paladin ikinci sınıfsa kampta seçenek çıkmaz.
- Warlock Pact slotu kampta harcanmaz (yalnız ortak Spellcasting yuvası).
- `data/sehir-gorunum.json` "Tapınak" etiketleri elle; `npm run sehir-gorunum` `assets-ham` düğüm dosyalarından yeniden üretilirse "Şifa evi"ne döner (kaynak düğüm dosyaları da düzeltilmeli).
- Hub `heal` satırı ("Tapınak: dinlen ve iyileş") yalnız han olan yerleşimlerde de "Tapınak" der.
- `MapBattle` seçicilerinin (büyü kartı, Lay On Hands) statik çizim testi yok (iç kip durumu); yalnız kamp bölümü ve yardımcı test edildi.
- Tam arayüz cilası (karakter kâğıdında tembel parça, simgeler) S4.

### S4 sonucu (2026-11-29)

Kural sürümü ve kayıt sürümü değişmedi; yeni mekanik/olay yok. Ayrıntı `DECISIONS.md` SAKATLIK-S4.

| S4 maddesi | Durum |
|---|---|
| Çoklu sınıfta Lay On Hands | **tamam**: kamp birleşik sınıf kitinden (`sheetKit`); savaş zaten doğruydu, test eklendi |
| Warlock Pact slotu kampta | **tamam**: ayrı Pact havuzu, yuva seviyesi ≥ büyü seviyesi; eşitlikte Pact (onaylandı 2026-11-30) |
| Şehir görünümü "Tapınak" kalıcı | **tamam**: betik ham "Şifa evi/Şifa Evi"yi "Tapınak"/"Temple" yazar (`scripts/lib/sehir-ad.mjs`), test |
| Tapınaksız yerleşimde "Tapınak" satırı | **tamam, onaylandı 2026-11-30**: Liman'a tapınak; şifa binası ve "Tapınak: dinlen" yalnız tapınaklı yerleşimde |
| `MapBattle` seçicilerinin çizim testi | **tamam**: `src/ui/SakatlikPickers.tsx` + `src/ui/sakatlikPickers.test.tsx` |
| Tam arayüz cilası (simgeler) | envanter ve şartname §14 (SAKATLIK-KAPANIS); çizim bekliyor |

**Test sonuçları**: typecheck temiz; `src/journey/sakatlikS4.test.ts` 6/6 (düzeltmesiz kodda 4'ü kırılıyor),
`src/ui/sakatlikPickers.test.tsx` 7/7; ilgili 18 dosya 129 test geçti (sakatlik, S2, S3, S3-B, src/yerlesim, moral, seruven,
seruven-ui, birakDugmesi, dikeyYerlesim, readyPanel, src/i18n). `node scripts/sehir-gorunum.mjs --kuru` hatasız. Build geçti, ana parça
470,26 kB / 500 kB. `check:harita` 92/92, `check:ses` 15 kontrol 0 hata (`PW_CHROMIUM=/opt/pw-browsers/chromium`). Tam `npm test`
çalıştırılmadı.

## 14. Kapanış (SAKATLIK-KAPANIS, 2026-11-30)

**Onaylar (kullanıcı, 2026-11-30; ikisi de S4'te önerildiği gibi uygulanmıştı, kod değişmedi):**
- Kampta Pact Magic eşitliği: ortak yuva ile Pact yuvası aynı seviyedeyse Pact harcanır (kısa dinlenmede döner); düşük seviye her
  zaman önce. `seruven.ts` `campSlot`, test `src/journey/sakatlikS4.test.ts` (3 Pact testi).
- Liman tapınağı: Liman'da `hub.tapinak: true` (tedavi, diriltme, tasma); şifa binası ve "Tapınak: dinlen" satırı yalnız tapınaklı
  yerleşimde, Kral Kalesi ve kopyaları tapınaksız. `data/yerlesim.json`, `sehirGorunum.ts` `dugumHedefi`, test `src/ui/sakatlikPickers.test.tsx`.

Kural sürümü (116) ve kayıt sürümü (31) değişmedi: onaylar mevcut davranışı kesinleştirdi, yeni mekanik/olay yok.

### Simge envanteri (yalnız tespit; simge çizilmedi)

Sakatlık türleri (`data/sakatlik.json`, 10 tür × 3 kademe; tür = baskın hasar türü):

| Kimlik | TR / EN | Hasar türü | Kademe etkisi (durum veren) | Yalnız tapınak |
|---|---|---|---|---|
| `korluk` | Körlük / Blindness | radiant | orta, ağır: Blinded | |
| `sagirlik` | Sağırlık / Deafness | lightning, thunder | orta, ağır: Deafened | |
| `solgunluk` | Solgunluk / Withering | necrotic | azami HP payı | |
| `yara-izi` | Yara izi / Scar | fire, acid | kontrol dezavantajı, ağır: CHA −1 | evet |
| `donuk-uzuv` | Donuk uzuv / Frostbitten limb | cold | hız | evet |
| `kirik-bacak` | Kırık bacak / Broken leg | bludgeoning | hız (+ ağır: zar) | |
| `yarali-kol` | Yaralı kol / Wounded arm | slashing, piercing | saldırı zarı/hasar | |
| `zihin-yarasi` | Zihin yarası / Mind scar | psychic | WIS/INT düşüşü | |
| `zehir-izi` | Zehir izi / Lingering poison | poison | CON düşüşü, ağır: Poisoned | |
| `ic-kanama` | İç kanama / Internal bleeding | force | azami HP payı | |

Yüzeyler ve bugünkü gösterim (bütün türlerde aynı; türe özgü simge **hiçbir yerde yok**):

| Yüzey | Dosya | Bugün | Durum |
|---|---|---|---|
| Karakter kartı (liste) | `Screens.tsx` durum satırı + `SakatlikList` `compact` | yalnız metin: "Durum: … · 2 sakatlık", katta ad + kademe; yalnız tapınaklıkta metin etiketi "Tapınakta" | simge yok |
| Karakter kâğıdı | — | sakatlık hiç gösterilmiyor | eksik (simgeden bağımsız) |
| Jeton rozeti (savaş) | `effectsView.ts` `effectIcons` | süren etki `sakatlik:<id>`'de `icon` yok → ortak yer tutucu **✦** (bütün büyü etkileriyle aynı); `rozetBuyu` görseli yok | yer tutucu |
| Jeton rozeti, durum veren kademe | `damageFloats.ts` `statusIcons`, `statusFx.ts` | Deafened, Poisoned: ortak durum ikonu (`efekt-ikon-deafened`, `-poisoned`); Blinded: rozet listesinde yok, yalnız durum efekti (`statusFx` `blinded`) | ortak simge (durumun simgesi, sakatlığın değil) |
| Hedef/çekmece etki satırı | `effectsView.ts` `effectRows` | ✦ + "Sakatlık: <TR ad>" | yer tutucu |
| Tur şeridi | `MapBattle.tsx` `strip-status` | yalnız durum simgeleri (ilk 2) | sakatlık görünmez |
| Savaş seçicileri | `SakatlikPickers.tsx` | metin (ad, kademe, maliyet) | simge yok |
| Serüven kampı | `SeruvenScreen.tsx` `CampHeal` + `SakatlikList` | metin + şifa düğmeleri, "Tapınakta" etiketi | simge yok |
| Tapınak (yerleşim hub) | `YerlesimHub.tsx` `sakatlik-tedavi` | üye adı + metin satırı + "N altın, N gün" düğmesi | simge yok |
| Günlük | `log.ts` `injuryHealed`, `dying.injury` | metin | simge yok |

Yolda görülen gösterim kusurları (bu görevde düzeltilmedi, arayüz işi): (1) rozet ve etki satırında süre `until: 1_000_000`'den
"≈999999 tur" ve kaynak boş "kaynak: " olarak yazılıyor (`effectRows`; sakatlıkta süre/kaynak gizlenmeli); (2) etki adı her dilde
Türkçe "Sakatlık: <tr>" (`sakatlik.ts` `sakatlikEffect`; EN'de `en` alanı kullanılmalı); (3) `harmful` yalnız `attackDis`/`damagePenalty`
olan kademelerde kırmızı, ötekiler (hız, HP, yetenek) iyi etki gibi görünüyor.

Geçici çözüm (görsel gelene dek, istenirse): türün hasar türü glifi (`public/glif/<hasar>.webp`; korluk → radiant …) zaten var; ama
glif "hasar türü" anlamı taşıdığı için sakatlık simgesi yerine geçmesi önerilmez.

### Görsel şartnamesi (yeni simge seti `sakatlik`)

- **Kaç simge: 11.** 10 tür + 1 genel "sakatlık" simgesi (karakter kartı durum satırı, tur şeridi, sayı rozetinin zemini). Kademe
  (hafif/orta/ağır) ayrı görsel değil: CSS ile 1–3 nokta/çentik. "Tapınakta" ve tapınak hizmeti için mevcut Tapınak binası simgesi
  yoksa ayrı görsel istenmez (metin etiketi kalır).
- **Adlar (dosya = kimlik):** `korluk`, `sagirlik`, `solgunluk`, `yara-izi`, `donuk-uzuv`, `kirik-bacak`, `yarali-kol`,
  `zihin-yarasi`, `zehir-izi`, `ic-kanama`, `sakatlik` (genel).
- **Motif önerisi (renk ailesi glifteki hasar türüyle uyumlu, ama sargı/çatlak dili ortak):** korluk sargılı göz (altın), sağırlık
  çatlak kulak (mavi-mor), solgunluk solmuş kalp/kurumuş el (soluk yeşil-gri), yara izi çapraz iz (turuncu), donuk uzuv buzlu ayak
  (buz mavisi), kırık bacak kırık kemik (kemik beyazı), yaralı kol sargılı kol (kan kırmızısı), zihin yarası çatlak kafatası/beyin
  (pembe-mor), zehir izi damla + damar (zehir yeşili), iç kanama içte damla/çatlak gövde (koyu kırmızı), genel: sargı bezi çapraz.
  Hepsinde aynı madalyon çerçevesi (glif setiyle aynı aile), simge ortada, düz ışık, metin yok.
- **Hücre düzeni:** tek sayfa `assets-ham/sakatlik/sakatlik-ikon.jpg`, **4×3 ızgara** (12 hücre; 11 simge, satır sırası yukarıdaki ad
  sırası, 12. hücre boş). Sayfa 2048×1536 px, hücre 512×512 px, madalyon hücrenin ortasında ≈ 420 px çapında, kenarda ≥ 40 px boşluk;
  komşu hücreye taşma yok.
- **Zemin:** düz macenta **#FF00FF** (glif ve kaynak ikon kesimiyle aynı; madalyonda macentaya yakın ton kullanılmaz).
- **Çıktı boyutu:** `public/sakatlik/<ad>.webp` 128 px + `public/sakatlik/kucuk/<ad>.webp` 48 px (jeton rozeti ≥ 12 px, kart 20–24 px;
  glif boyutlarıyla aynı). Kesim mevcut `scripts/lib/madalyon.mjs` çekirdeğiyle (`npm run glif` kalıbında yeni sayfa; eşleme
  `data/sakatlik.json`'a değil ayrı görünüm kaydına, ör. `data/glif-esleme.json` `sakatlik` bölümü).
- **Bağlanacak yerler (çizimden sonra, yalnız görünüm):** `sakatlikEffect` `icon` yerine görsel yolu (`effectIcons` `img`), `SakatlikList`
  satır başı, karakter kartı durum satırı (genel simge + sayı), Tapınak `sakatlik-tedavi` satırı, kamp, `SakatlikPickers`.
