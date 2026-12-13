# BECERI-DENETIM: 18 becerinin SRD 5.2.1 uyumu

Görev BECERI-SRD (2026-12-13). Kaynak: `docs/SRD_CC_v5.2.1.pdf` (sayfa numaraları basılı SRD sayfası), `data/srd/*.json`.
Kapsam kararı: SRD'de olup eksik/yanlış olan tamamlanır; SRD dışı yeni mekanik eklenmez.

Durum: **çalışır** (SRD ile aynı), **kısmi** (çalışan bir parça var, eksik/yanlış parça var), **yok** (SRD tanımlıyor, oyunda yok),
**yanlış** (oyun SRD'den farklı hesaplıyor), **kapsam dışı** (savaş dışı/sosyal; Serüven ya da Game Master işi).
Tür: **sürümlü** (savaş davranışı değişir, kural sürümü gerekir) / **sürümsüz** (veri, oluşturucu, arayüz).

Düzeltme önerileri `Dn` kimliğiyle; **D1 kullanıcı onaylı ve uygulandı** (kural sürümü 144). Kalanlar onay bekliyor.

## 1. Ortak çekirdek

| Konu | SRD 5.2.1 | Oyunda | Durum | Öneri | Tür |
|---|---|---|---|---|---|
| Beceri ↔ yetenek eşlemesi | s. 9 Skills tablosu | `src/rules/skills.ts` `SKILLS` (18 beceri) | çalışır | — | — |
| Yetkinlik / uzmanlık | s. 8–9; Expertise s. 182 (PB ×2, bir kez) | `skillTable`: yetkin + PB, uzmanlıkta 2 × PB; uzmanlık yalnız yetkin beceriye (`checkSkills`, `withSkills`) | çalışır | — | — |
| "Bonus birikmez" | s. 8 | İki kaynaktan aynı beceri tek sayılır (`withSkills`, `checkSkills` reddeder) | çalışır | — | — |
| Ortak kontrol yolu | D20 Test kuralları | `skillBonus` + `checkMode` + `checkBase` + `finishCheck` (`maprules.ts` `checkEffect`, `checks.ts` `rollSkillCheck`): Jack, Rage/Primal Knowledge, Remarkable Athlete, Enhance Ability, Poisoned (96+), Frightened (görüşte), alt soy, Reliable Talent, Guidance, Exhaustion −2×, ikinci şanslar (Bardic Inspiration, Tactical Mind, Stroke of Luck, Heroic Inspiration, Luck…) | çalışır | Ortak yolu atlayan yerler aşağıda (D3–D8) | — |
| Pasif Algı | s. 186: 10 + WIS (Perception) bonusu, avantaj +5 / dezavantaj −5 | Gizlen karşısında `stealth.ts` `passivePerception` (96+ ±5 kiple; loş ışık, hafif örtü, Poisoned, alt soy) | çalışır (Gizlen) | Tuzak/gizli nesne pasifi ±5'siz: D6 | sürümlü |
| Pasif diğer beceriler | SRD'de yalnız Pasif Algı | "Old Friend" pasif Sezgi (`yeniImza.ts:271`) ham | kısmi | D7 | sürümlü |
| Exhaustion | s. 181: D20 Test −2 × seviye | `checkDice` `exhaustionDice` (kontrol, inisiyatif) | çalışır | Pasif skora uygulanmaz (d20 atılmıyor; SRD ile uyumlu okuma) | — |
| Poisoned / Frightened | s. 186 / s. 182 | `checkBase` (Poisoned 96+, Frightened kaynak görüşteyken) | çalışır | — | — |
| Jack of All Trades | Bard 2 (s. 32): yetkin olunmayan ve PB kullanmayan her kontrole ⌊PB/2⌋ | `plainBonus` + inisiyatif (`stats.ts:551`, Alert varsa onun yerine) | kısmi | `skillBonus`'u atlayan yollarda yok (Stabilize, kilit, Old Friend, `zarYarisi`, 143- tırmanış): D3, D5, D7, D8; karakter kâğıdı gösterimi D15 | sürümlü + sürümsüz |
| Reliable Talent | Rogue 7 (s. 63): yetkin beceride d20 ≤ 9 → 10 | `checkNatural`: `skill in c.skills` | yanlış (kenar) | Alt soy beceri bonusu (`withSoySkills`) yetkin olunmayan beceriyi de `skills` tablosuna yazıyor; Undervault/Subterranean Gizlilik, Outwall Algı/Hayatta Kalma yetkinsizken Reliable Talent alıyor (Druid biçimi `wildSkills` aynı): D9 | sürümlü |
| Help: kontrole yardım | s. 182–183: yardım eden yetkin olduğu beceriyi seçer, dost o beceriyle sonraki kontrolünde avantaj (yardım edenin sonraki tur başına dek) | `help` yalnız saldırı yardımı + dostu sarsma/kurtarma (`durations.ts` `executeHelp`) | yok | D10 | sürümlü |
| Study / Search / Influence / Utilize | s. 189 / 187 / 184 / 191 | Search: Algı ile gizlenen/tuzak/gizli alan (`executeSearch`); Study yalnız Phantasmal Force'ta Investigation (`escape`); Influence yok; Utilize ayrı komut değil, nesne/kalkan/eşya eylemlerinin içinde | kısmi | Influence (sosyal, tavır tablosu) ve Search'ün Insight/Medicine/Survival kolu savaş dışı: **kapsam dışı** (Serüven). Değişiklik önerilmiyor | — |

## 2. Beceri başına

| Beceri | Yetenek | SRD kullanımları | Oyunda (nerede) | Durum | Öneri | Tür |
|---|---|---|---|---|---|---|
| Acrobatics | DEX | Dengede kalma; yakalamadan kaçış (s. 182, Athletics ya da Acrobatics); zorlu araziye uzun atlama inişi DC 10 (s. 184); suya düşüş DC 15 (s. 182) | Yakalama kaçışı en iyisi (`grapple.ts`), uzun atlama inişi (`movement.ts` 96+), suya düşüş (`fall.ts`), dalış tutma (`dalis.ts`) | kısmi | Canavar yeteneğiyle yakalanan Restrained'den kaçış yalnız Athletics: `escapeCheck.skills` tipte yok, yok sayılıyor (`monsterAbilities.ts:367`): D4 | sürümlü |
| Animal Handling | WIS | Influence (Beast/Monstrosity), sınıf listeleri; binekte SRD'de beceri yok (s. 15–16 DEX save) | Savaşta yok; binek kontrolü veriden | çalışır (SRD binekte istemiyor) / Influence kapsam dışı | — | — |
| Arcana | INT | Study (büyü, eşya, düzlem; Aberration, Construct, Elemental, Fey, Monstrosity) | Yok (Game Master `skill_check`) | kapsam dışı | Thaumaturge (Cleric) / Magician (Druid) bonusu oluşturucuda: D14'te doğrula | sürümsüz |
| Athletics | STR | Tırmanma (s. 178–179: ek hareket; kaygan/az tutamaklı yüzeyde DC 15 Athletics, Game Master'ın tercihiyle); alçak engel aşma DC 10 (s. 185, isteğe bağlı); dalgalı suda yüzme DC 15 (isteğe bağlı); yakalama kaçışı; suya düşüş; kırma | Yakalama kaçışı, `escape` etkileri (Web, Entangle, ağ, enkaz, çamur), batak, ağır zırhla su, katman `climb` (≤ 56 ve haritasız), ağaç devirme, kale kapısı, lav atlayışı, suya düşüş, dalış tutma. **Duvar/uçurum/sur tırmanışı 57–143 yetkinliksiz Çeviklik** | yanlış → **D1 uygulandı (144)** | D1: tırmanma Athletics. D2: haritasız `change_height` `climbMod` = en iyi(Athletics, Acrobatics) → Athletics. D5: lav atlayışı ortak yolu atlıyor | sürümlü |
| Deception | CHA | Influence | Yalnız paket ilkeli `zarYarisi` hedef becerisi | kapsam dışı | D8 (`zarYarisi`) | sürümlü |
| History | INT | Study (Giant, Humanoid) | Nöbetçi levhası bulmacası DC 14 (`wilds.ts`, ortak yol) | çalışır | — | — |
| Insight | WIS | Search (niyet) | "Old Friend" maskesi pasif Sezgi (ham), `zarYarisi` | kısmi | D7, D8 | sürümlü |
| Intimidation | CHA | Influence | Yok (Intimidating/Frightful Presence SRD'de WIS save) | kapsam dışı | — | — |
| Investigation | INT | Study (tuzak, şifre, bulmaca) | Phantasmal Force'tan kurtulma (`escape`, Study), heykel bulmacası (en iyisi Investigation/Perception) | çalışır | — | — |
| Medicine | WIS | Stabilize DC 10 (s. 18), Knocking Out ilk yardımı DC 10 (s. 184), Search | `stabilize` (`commands.ts:838`): bonus `skills.medicine ?? wis` | kısmi | D3: `skillBonus` ile (Jack, `beceriBonusu`) | sürümlü |
| Nature | INT | Study | Yok | kapsam dışı | — | — |
| Perception | WIS | Search; Pasif Algı; Gizlenen bulma; loş ışıkta görmeye dayalı dezavantaj (s. 184) | Search, Gizlen pasifi, alarm, ejderha uyanışı, kum pususu, heykel bulmacası; tuzak ve gizli nesne pasifi `10 + skillBonus` | kısmi | D6: tuzak/gizli nesne pasifi ±5 (loş/hafif örtü/Poisoned); ejderha zarı (`dragon.ts`) ortak yolu atlıyor: D5'e dahil | sürümlü |
| Performance | CHA | Influence | Yok | kapsam dışı | — | — |
| Persuasion | CHA | Influence | Yok (yalnız sakatlık dezavantajı) | kapsam dışı | — | — |
| Religion | INT | Study (Celestial, Fiend, Undead) | Yok | kapsam dışı | — | — |
| Sleight of Hand | DEX | Cep kesme, nesne gizleme; Fast Hands (Thief) | Kilit açma (99+: Thieves' Tools DEX + PB, Sleight of Hand yetkinliği avantaj, SRD s. 9), kale kapısı kilidi: ikisi de ham `rollD20` | kısmi | D5: `checkBase` (Poisoned/Frightened), Exhaustion, Guidance (Sleight of Hand seçiliyse), ikinci şanslar | sürümlü |
| Stealth | DEX | Hide DC 15, ağır zırh dezavantajı, Invisible (s. 183) | Gizlen: DC = en büyük(15, gören düşmanların pasif Algısı); zırh dezavantajı; `hidden` işareti (hedef alınamaz, saldırıda avantaj, açığa çıkma) | kısmi (bilinçli) | DC'nin pasif Algıyla yükselmesi ve "görüş dışında olma" yerine gizlenme yerleri **bilinçli tasarım** (CLAUDE.md "Gizlenme"); öneri yok. Invisible'ın inisiyatif avantajı gizlenenin işaretinde yok: önemsiz (savaş içinde inisiyatif atılmıyor) | — |
| Survival | WIS | Search (iz, yiyecek) | Yok | kapsam dışı | — | — |

## 3. Savaş içi kullanımlar (ayrıntı)

| Kullanım | SRD 5.2.1 | Oyunda | Durum | Öneri | Tür |
|---|---|---|---|---|---|
| Duvar/uçurum/sur tırmanışı | s. 178–179 (ek hareket; Game Master tercihiyle DC 15 Athletics) | K71b: tırmanışın başında bir kez kontrol, DC kaba 10 / duvar 12 / pürüzsüz 15; 57–143 yetkinliksiz DEX | yanlış → düzeldi | **D1 (uygulandı, 144):** Strength (Athletics), ortak yol; DC/maliyet/muafiyet aynı; YZ olasılığı Athletics ve kiple | sürümlü |
| Katman `climb` ≤ 56 | — | Athletics, `checkEffect` | çalışır (eski) | — | — |
| Haritasız yükseklik (`change_height`) | Tırmanma | `climbMod` = en iyi(Athletics, Acrobatics), kurulumda dondurulmuş (`create.ts:486`) | yanlış | D2: Athletics `skillBonus` | sürümlü |
| Yüksek/uzun atlama | s. 183–185 | Mesafe STR'den; zorlu iniş DC 10 Acrobatics (96+); alçak engel zarı yok (isteğe bağlı kural, ⚠ belgeli) | çalışır | — | — |
| Lav atlayışı (harita kuralı) | — (D20 Test genel kuralları) | `jumprisk.ts` `rollJump`: `skillBonus` ama kip hep normal, `finishCheck` yok | kısmi | D5 | sürümlü |
| Yüzme | s. 189 (ek hareket; dalgalı suda isteğe bağlı DC 15) | Zar yok; ağır zırhla batma Athletics DC 12 (harita) | çalışır | — | — |
| Suya düşüş | s. 182 DC 15 Athletics ya da Acrobatics | `fall.ts` (63+) | çalışır | — | — |
| Grapple / Shove | s. 190: Unarmed Strike, hedef STR ya da DEX save, DC 8 + STR + PB | `forced.ts`: DC 8 + STR (Monk DEX) + PB, hedef iyisini seçer | çalışır | — | — |
| Yakalamadan kaçış | s. 182: eylem, Athletics ya da Acrobatics | `escape_grapple` en iyisi, ortak yol | çalışır | Canavar yeteneğinin Restrained+yakalaması: D4 | sürümlü |
| Restrained etkilerinden kaçış (`escape`) | Büyüye göre (Web/Entangle STR (Athletics)) | `escapeCheck.skill ?? athletics`, ortak yol | çalışır | D4 | sürümlü |
| Stabilize / ilk yardım | s. 18 / s. 184 DC 10 Medicine | Healer's Kit otomatik; bonus `skills.medicine ?? wis` | kısmi | D3 | sürümlü |
| Hide / Search | s. 183 / 187 | Yukarıda | kısmi (bilinçli) | — | — |
| Binek | s. 15–16 (DEX save, beceri yok) | Aynı | çalışır | — | — |
| Kilit / kale kapısı kilidi | s. 9 alet + beceri avantajı | Ham d20 | kısmi | D5 | sürümlü |
| Ejderha uyanışı Algı | — | `dragon.ts` ham | kısmi | D5 | sürümlü |
| Paket `zarYarisi` | — | Ham d20 + `skills[anahtar] ?? modifiers[anahtar]`; şema örneği büyük harfli (`'Insight'`) → bonus 0 (bugün veri kullanmıyor) | yanlış | D8 | sürümlü + sürümsüz (şema örneği) |

## 4. Sınıf / tür / geçmiş / feat ve oluşturucu

| Konu | SRD 5.2.1 | Oyunda | Durum | Öneri | Tür |
|---|---|---|---|---|---|
| Sınıf beceri listeleri ve sayıları | s. 28–77 Core Traits | `data/classes.json` `skillChoices`: 12 sınıfın sayı ve listesi SRD ile birebir (Bard 3 herhangi, Ranger 3, Rogue 4, diğerleri 2) | çalışır | — | — |
| Geçmiş becerileri | s. 83 (Acolyte, Criminal, Sage, Soldier) | Kilitli, SRD ile aynı; çakışan sınıf becerisi oluşturucuda engellenir (`skillBothSources`, `skillFromBackground`), geçmiş değişince öneri yenilenir | çalışır | — | — |
| Tür becerisi | Human Skillful (1 herhangi), Elf Keen Senses (Insight/Perception/Survival) s. 85–86 | `races.json` `skillChoice`; liste denetleniyor | kısmi | D11: seçilmemiş tür becerisi sorun olarak gösterilmiyor | sürümsüz |
| Skilled | s. 87: 3 beceri ya da alet, tekrar alınabilir | Yalnız beceri (aletler oyunda yok, arayüz söylüyor), tekrarlanabilir, çakışma engelli | çalışır (alet bilinçli dışarıda) | — | — |
| Expertise (Rogue 1/6, Bard 2/9, Ranger Deft Explorer 2 + 9, Wizard Scholar 2) | s. 32, 59, 61, 78 | Sayılar doğru, yalnız yetkin beceriye, Scholar listesi | kısmi | D12: eksik seçim ve yinelenen seçim sorun değil; seçici `known` listesi Skilled / alt sınıf / çok sınıf becerisini içermiyor; seçici sınırı ilk sınıfın toplam seviyesiyle (sorun denetimi sınıf başına) | sürümsüz |
| Primal Knowledge (Barbarian 3) | s. 29 | Ek beceri + Rage'de STR ile kontrol | kısmi | D13: çok sınıfta ek beceri ilk sınıfın kitiyle toplam seviyede hesaplanıyor (`builder.ts:401`, `Builder.tsx:1105`); Barbarian ikinci sınıfsa hiç verilmiyor | sürümsüz |
| Çok sınıf becerisi | s. 25, 31, 57, 61 (Bard 1 herhangi, Ranger/Rogue 1 listeden) | `data/cok-sinif.json` SRD ile aynı; `ClassEntry.ekBeceri` | kısmi | D13: seçilmemiş ek beceri sorun değil; mevcut beceriyle çakışan sessizce düşüyor (yerine seçim istenmiyor) | sürümsüz |
| Remarkable Athlete | s. 49: inisiyatif ve Athletics avantajı | Var | çalışır | — | — |
| Reliable Talent | s. 63 | Var; alt soy bonuslu yetkinsiz becerede yanlış | yanlış (kenar) | D9 | sürümlü |
| Thaumaturge / Magician | s. 37 / 42: Arcana/Religion ya da Arcana/Nature'a + WIS | Savaşta bilgi kontrolü yok | kapsam dışı | D14: yalnız karakter kâğıdında gösterim doğrulaması (öneri: dokunma) | — |
| Guidance | s. 138: seçilen beceriye 1d4 | `effectDice` beceri eşleşmesi | çalışır | — | — |
| Bardic Inspiration | s. 31: başarısız D20 Test'e zar | Kontrollerde ikinci şans | çalışır | — | — |
| Alert | s. 87: inisiyatife PB | Jack'in yerine geçer (birikmez) | çalışır | — | — |
| Alt soy beceri etkileri | (oyunun alt soyları, SRD dışı) | `withSoySkills` sabit ekleri `skills` tablosuna yazar | yanlış (yan etki) | D9 (Reliable Talent), D15 (gösterim) | sürümlü + sürümsüz |
| Karakter kâğıdı | — | `src/screens/sheet/sheetModel.ts:68-69`: yetkinsiz beceri ve Pasif Algı Jack'siz | yanlış (gösterim) | D15 | sürümsüz |
| `otherSkillsMax` sorunu | — | Ham uzunluk 3 ile denetleniyor, gerçek sınır `otherSkillMax` (geçmiş varken tür hakkı) | kısmi | D11 | sürümsüz |
| Canavar becerileri | Stat bloğu | `combatantFromMonster` stat bloğu toplamlarını kopyalar; yoksa yetenek değiştiricisi | çalışır | — | — |

## 5. Düzeltme listesi (kullanıcı onayı 2026-12-13: D1–D13 ve D15 uygulandı, D14 dokunulmadı)

| # | Düzeltme | Tür | Etki | Öneri |
|---|---|---|---|---|
| D1 | Duvar/uçurum/sur tırmanışı Strength (Athletics), ortak yol; YZ olasılığı (`climbOdds`) ve arayüz açıklaması | sürümlü (144) | **Uygulandı** | — |
| D2 | Haritasız `change_height` (haritasız savaş): `climbMod` (en iyi Athletics/Acrobatics) → Athletics `skillBonus` | sürümlü | Küçük, eski kip | **Uygulandı** |
| D3 | Stabilize / ilk yardım Medicine bonusu `skillBonus` (Jack, eşya beceri eki) | sürümlü | Küçük | **Uygulandı** |
| D4 | Canavar yeteneğiyle yakalama-Restrained kaçışı Athletics ya da Acrobatics (en iyisi): `escapeCheck.skills` tipe eklenir, `escape` iyisini seçer | sürümlü | Küçük | **Uygulandı** |
| D5 | Ortak yolu atlayan kontroller (lav atlayışı, kilit, kale kapısı kilidi, ejderha uyanış Algısı) `checkBase` + `finishCheck` (Poisoned/Frightened, Exhaustion, Guidance, ikinci şans, Reliable Talent tek yerden) | sürümlü | Orta | **Uygulandı** |
| D6 | Tuzak ve gizli nesne pasif Algısı Gizlen'deki gibi ±5 (loş ışık, hafif örtü, Poisoned, alt soy) | sürümlü | Orta (tuzak bulma oranı düşer) | **Uygulandı** |
| D7 | "Old Friend" pasif Sezgi: `skillBonus` + ±5 kip | sürümlü | Küçük | **Uygulandı** |
| D8 | Paket `zarYarisi`: `skillBonus` ve ortak kip; anahtar küçük harfe/kimliğe normalleştirilir; şema örneği düzeltilir | sürümlü + sürümsüz | Bugün veri yok | **Uygulandı** |
| D9 | Reliable Talent yalnız gerçekten yetkin becerilerde: savaşçıda yetkin beceri listesi (`profSkills`), alt soy eki ve biçim tablosu ayrı | sürümlü | Küçük | **Uygulandı** |
| D10 | Help: "Assist an Ability Check" (yardım eden yetkin olduğu beceriyi seçer; dostun o beceriyle sonraki kontrolünde avantaj, yardım edenin sonraki tur başına dek) | sürümlü | Orta (yeni komut alanı + etki; YZ kullanmaz) | **Uygulandı** |
| D11 | Oluşturucu: seçilmemiş tür becerisi (Human/Elf) sorun; `otherSkillsMax` gerçek sınırla | sürümsüz | Küçük | **Uygulandı** |
| D12 | Oluşturucu: eksik/yinelenen uzmanlık sorun; uzmanlık seçicisi bütün yetkin becerileri (Skilled, alt sınıf, çok sınıf) gösterir; sınır sınıf başına | sürümsüz | Küçük | **Uygulandı** |
| D13 | Çok sınıf: Primal Knowledge ek becerisi Barbarian'ın kendi seviyesiyle; seçilmemiş ya da çakışan çok sınıf ek becerisi sorun | sürümsüz | Küçük | **Uygulandı** |
| D14 | Thaumaturge/Magician bilgi kontrolü bonusu | — | Savaş dışı | Dokunulmadı |
| D15 | Karakter kâğıdı: yetkinsiz beceri ve Pasif Algı Jack ile (`skillBonus` üstünden) | sürümsüz | Gösterim | **Uygulandı** |

Kapsam dışı (öneri yok): Influence ve Study/Search'ün sosyal ve bilgi kolları, Thaumaturge/Magician (savaşta bilgi kontrolü yok),
Gizlen DC'si ve gizlenme yeri modeli (bilinçli tasarım), alçak engel ve dalgalı su zarları (SRD'de Game Master tercihi), Skilled'in
alet kolu (oyunda alet yok).

## 6. D1 ölçümü (uygulandı)

- Duvarlı 6 harita (`src/sim/beceriSrdDuvar.test.ts`, 3 tohum, 3. seviye standart parti; 143 ↔ 144): çökme ve kilitlenme yok. Kale
  Baskını aynı (tırmanma 5/8, kazanç %33), Ork Kampı 143'te 1/3 tırmanma, 144'te YZ tırmanmadı (yetkinliksiz düşük STR'li üye için
  olasılık düştü; kazanç ikisinde de %100, tur 8,0 → 8,3), öteki dört haritada tırmanma yok, iki sürüm aynı.
- Hızlı sim (30 tohum, 3. seviye standart parti; Çöl, Kale, Mağara, Orman): 143 ve 144 bütün sütunlarda aynı (kazanç %43 / %100 /
  %67 / %67); bu senaryolarda tırmanış yok.

## 7. D2–D15 uygulaması (144)

- **D2** haritasız `change_height`: Athletics `skillBonus` (143: `climbMod`). **D3** stabilize/ilk yardım: Medicine `skillBonus`.
  **D4** `escapeCheck.skills` (Athletics ya da Acrobatics) verildiğinde ve kontrol becerisi sabit değilse iyisi; `escape_grapple`
  zaten iyisini seçiyordu, 144+'da yardım avantajı (+5 sayılır) seçime girer.
- **D5** lav atlayışı (`jumprisk.ts` `rollJump(…, actor)`), nesne kilidi (`objects.ts`), kale kapısı kilidi (`kaleKapi.ts`
  `executeGatePick`), uyuyan ejderhanın uyanış Algısı (`dragon.ts`) `checkBase` + `finishCheck` ortak yolundan. Kilitte Thieves'
  Tools yetkinliği ve Sleight of Hand yetkinliği avantajı aynı; Reliable Talent alet yetkinliğinde de (`checkNatural`).
- **D6** tuzak, sarmaşık kapanı ve gizli nesne pasif Algısı `maprules.ts` `passiveAt` (Gizlen'in `passivePerception`'ı: loş ışık,
  hafif örtü, kip ±5; kanca `moduleSlots.passive`, döngüsüz). **D7** Old Friend pasif Sezgi `passiveSkill`.
- **D8** `zarYarisi`: anahtar `skillKeyOf` ile normalleşir ("Insight" → insight), beceri `skillBonus` + kip + `finishCheck`; beceri
  olmayan anahtar yetenek değiştiricisi. Şema örneği küçük harfe (`ilkelSema.ts`, `PAKET-ILKELLER.md`).
- **D9** savaşçıda `nonProfSkills` (alt soyun yetkinsiz beceri ekleri; `stats.ts` `soySkills`): Reliable Talent bunlarda işlemez,
  Yardım'da yetkin sayılmaz. 143 ve altı savaşta alan silinir (`startBattle`).
- **D10** aşağıda §8. **D11** geçmişli karakterde türün beceri hakkı (Human Skillful, Elf Keen Senses) seçilmemişse sorun; öneri
  doldurur (`builderDefaults.ts` `withSpeciesSkills`). **D12** eksik/yinelenen uzmanlık sorun; uzmanlık hakkı sınıf başına kendi
  seviyesiyle (`expertiseKit`), seçici bütün yetkin becerileri gösterir (`proficientSkills`); öneri doldurur (`withExpertise`).
  **D13** çok sınıfta sonraki sınıfların ek becerisi (Primal Knowledge) kendi seviyesi ve listesiyle (`classSkillRule`), eksik ya
  da çakışan çok sınıf ek becerisi sorun. **D15** karakter kâğıdı beceri ve Pasif Algı `skillBonus` üstünden (Jack of All Trades).

## 8. D10: Help "Assist an Ability Check" kapsamı

Savaşta gerçekten atılan kontroller taraması (motor):

| Kontrol | Yer | Beceri/alet | Yardım |
|---|---|---|---|
| Duvar/uçurum/sur tırmanışı | `climbing.ts` `climbCheckEvent` | Athletics | **kapsamda** |
| Katmanlı tırmanma (≤ 56) ve haritasız yükselme | `maprules.ts` `checkEffect`, `commands.ts` | Athletics | **kapsamda** |
| Yakalanmadan kaçış | `grapple.ts` `executeEscapeGrapple` | Athletics/Acrobatics | **kapsamda** |
| Restrained/alan/etki kaçışı (Web, Entangle, ağ, enkaz, Ensnaring, canavar yakalaması, bataklık) | `mapcommands.ts` `executeEscape` | Athletics/Acrobatics (Phantasmal Force: Investigation) | **kapsamda** |
| Dostu kurtarma, bataklıktan çekme | `allyEscapeEvents`, `executePull` | Athletics | **kapsamda** |
| Stabilize / ilk yardım | `commands.ts` stabilize | Medicine | **kapsamda** |
| Kilit açma (nesne, kale kapısı) | `objects.ts`, `kaleKapi.ts` | Thieves' Tools | **kapsamda** |
| Gizlen, Ara | `stealth.ts` | Stealth, Perception | kapsam dışı (görüş/gizlilik modeli; yardım edenin "görmeden" yardım etmesi ayrı karar) |
| Harita kuralı kontrolleri (kepenk kaldırma, köprü tutma, ağaç devirme, bulmacalar, lav atlayışı, uzun atlayış inişi) | `kaleKapi.ts`, `forest.ts`, `wilds.ts`, `jumprisk.ts` | çeşitli | kapsam dışı (ortak/çok kişili ya da hareketin parçası) |
| Tuzak bulma | yalnız pasif | Perception | yok (etkisizleştirme komutu yok) |
| Tetiklenen kontroller (derin su, batıran çamur, kum pususu, suya düşme, dalış yakalaması, ejderha uyanışı) | çeşitli | çeşitli | kapsam dışı (tepki anında, yardım edilemez) |

Kural: yardım eden kapsamdaki beceride/alette yetkin olmalı (alt soyun yetkinsiz eki sayılmaz), hedef 5 ft içindeki aynı taraftan
başka bir dost; eylem harcar; dostun o beceriyle yapacağı ilk kontrolde avantaj (kullanılınca biter), en geç yardım edenin sonraki
turunun başında düşer. Veri `data/yardim-kontrol.json`, motor `src/battle/helpCheck.ts`, komut `help.skill`, etki
`effect_added` (`helpCheck`). Sosyal, bilgi ve keşif kontrolleri Serüven'de.

## 9. D2–D15 ölçümü

Hızlı sim (30 tohum, 3. seviye standart parti; Çöl, Kale, Mağara, Orman): 143 ve 144 bütün sütunlarda aynı (kazanç %43 / %100 /
%67 / %67). Bu haritalarda tuzak/gizli nesne (D6), uyuyan ejderha, lav atlayışı ve kilit (D5) yok; yapay zekâ kontrole yardım etmez.

## 10. BECERI-KALAN (146)

İki kalan kapandı: yapay zekânın tırmanma olasılığı (`climbOdds`) kontrole yardımın avantajını sayar; Wild Shape/Polymorph biçiminde
yetkinsiz beceri listesi (`nonProfSkills`, alt soy eki) biçimle kurulur (Wild Shape'te kalır, biçimin stat bloğundaki beceri yetkin;
Polymorph'ta boş; çıkınca geri gelir). Ayrıntı DECISIONS.md BECERI-KALAN.
