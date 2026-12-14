# Bumerang planı (Görev BUMERANG)

Yalnız plan; kod yok. Kullanıcı kararıyla mekanik donmasının istisnası. Kaynak: `birlesik` d7dbad7a (kural sürümü 146, kayıt sürümü `SAVE_VERSION` 41).

**Kural:** Bumerang fırlatılır; sonraki savaş turu uçuştadır (kullanılamaz), ondan sonraki tur döner ve yeniden atılabilir. Sınırsızdır, yere düşmez, kaybolmaz (1 tur kullan, 1 tur bekle).

**Model (2026-12-14 güncellemesi):** Sabit 10 elemental eşya yok. Kol sayısı saldırı/hasar bonusunu ve yuva kademesini belirler; element, bumerangın tek yuvasına takılan mühür taşından gelir.

**Başlama:** V2 PR'ları (80–83) birleşti; jeton kırpma PR'ı (84) birleştikten sonra başlanır. Kural ve kayıt sürümü numarası başlama anındaki sıradaki numaradır (bugün 147 ve 42).

## Kullanıcı kararları (2026-12-14)

| # | Karar |
|---|---|
| 1 | Taban hasar **1d8 ezici (Bludgeoning)**, ustalık Vex (Dart'ınki) |
| 2 | "Tur" = savaş turu sayacı (`state.round`) |
| 3 | Aynı turda ikinci atış yok (Extra Attack'la da) |
| 4 | Uçuştayken el modeli değişmez (el boş sayılmaz) |
| 5 | Sahip bayılırsa ya da ölürse bumerang sahibinde kalır, düşmez |
| 6 | "Common" yalnız etiketse eklenir. **Bulgu: yalnız etiket**; düz Bumerang Common, dükkânda ucuz |
| 7 | Düşman bumerangı APK sonrası |
| Yuva | Tek yuva; kol sayısına göre +1..+3 saldırı/hasar |
| Taş ek hasarı | **Sv.1 +1d8, Sv.2 +2d6, Sv.3 +2d8**; türü taşın elementi, yalnız o bumeranga bağlı |
| Seviyeler | 7 seviye, kol 2, 2, 3, 4, 5, 6, 8 (7 kollu yok): 1 düz ahşap Common +0; 2 çelik Uncommon +1 (ikisinde yuva yok); 3–4 Uncommon +1, en çok Sv.1; 5–6 Rare +2, en çok Sv.2; 7 (8 kol) Very Rare +3, Sv.3 de takılır |
| Silah yuvası | Yalnız bumeranglara; kurallar dosyasında açık liste |
| Sv.3 bumerangda | Bağışıklık değil, bağlı element hasarı (+2d8) |
| İkon | 5 nötr bumerang (3, 4, 5, 6, 8 kol) yeni sayfadan; düz ve çelik eski 12 ikonluk sayfadan; ikon gelmezse PR 3 ikonsuz birleşir |
| PR sırası | PR 1 (bekleme mekaniği) ve PR 2 (arayüz) PR 3'ten (yuva ve çeşitler) bağımsız birleşir; APK yetişmezse PR 3 sonra gelir |

## 1. Mevcut akışla ilişki

| Parça | Bugün | Bumerang |
|---|---|---|
| SRD fırlatma (`weapons.ts` `optionFor(…, 'thrown')`) | Dart her tur atılır, tükenmez, düşmez | Taban; "sınırsız, kaybolmaz" bedava |
| `drop_item` / `heldItems.ts` | Yere düşme, alma, bayılınca düşürme | Kullanılmaz; yalnız `unconsciousDropEvents`'te bumerang muaf (karar 5) |
| `silahFirlat` ilkeli (`returns`) | Thrown olmayan silaha anında dönen atış | Uymaz (Dart zaten Thrown) |
| `silahBagi` ilkeli | Düşen silahı geri çağırır | Gereksiz |
| Katalog eşyası + `esya-silah-bagi` + `paket.sNNN` | Taban SRD silahına ilkel bağlar (örnek `silverneedle-dart`) | **Kullanılır**: `srdIds.test.ts` her `weapons.json` silahının SRD kaydı olmasını ister, bumerang SRD'de yok |
| `bonus.weapon` (katalog) | +N saldırı/hasar; 104+ yalnız bağlı silaha | Kol bonusu +1..+3 |
| Paket `ekHasar` isabet akışı (`paket/index.ts` isabet kancası) | Katalog silahının element ek hasarı; 122+ yalnız bağlı silahla (`featWeaponOk`) | **Taş ek hasarı buradan** (§6) |
| Mühür taşı yuvaları (`sockets.ts`, `yuva-kurallari.json`) | Yalnız zırh, kalkan, cübbe ve iki özel eşya | Silah yuvası eklenir (§6) |
| Loading kapısı (`economy.ts`, `action_used.loadingId`) | Turda bir atış | **Şablon**: aynı kapı biçimi, ama sayaç tur sonunda sıfırlanmaz |
| Katalog silahının farklı hasar zarı | **Yok** (`katalog.hasar`/`tabanFarki` yalnız görünüm) | Yeni ilkel taşır |

**Yeni paket ilkeli `bumerang`** (`src/content/ilkelSema.ts`; belge `PAKET-ILKELLER.md` yeniden üretilir):

```json
{ "tur": "bumerang", "bekleme": 1, "hasar": "1d8", "hasarTuru": "bludgeoning" }
```

- `bekleme`: uçuşta geçen tur (varsayılan 1).
- `hasar`/`hasarTuru` (isteğe bağlı): taban Dart'ın fırlatma seçeneğinin zarını ve türünü değiştirir; menzil (20/60), Finesse, Vex tabandan.
- Ek paket alt sınıfları da kullanabilir; mantık tek saf modülde `src/battle/bumerang.ts`.

## 2. Savaş durumu, kural sürümü, kayıt sürümü

| Yer | Alan |
|---|---|
| `AttackOption` | `bumerang?: { bekleme: number }` (savaş başında eşya katmanından kopyalanır; replay veriden bağımsız) |
| `Combatant` | `bumerangUcusta?: Record<silahKimliği, dönüşTuru>` |
| `attack_resolved` | `bumerang?: { weaponId, donus }`, `donus = round + 1 + bekleme` |
| Kapı | `bumerangProblem`: `state.round < donus` ise ret ("Bumerang uçuşta: N. turda döner"); saldırı, Hazırla, Haste ek eylemi, fırsat saldırısı aynı kapıdan |
| Reducer | `attack_resolved.bumerang`'dan yazar; süresi geçen kayıt sahibin tur başında silinir; dönüş olaysız (türetilir) |

- R. turda atılan bumerang R+1'de uçuşta, R+2'de hazır. Başkasının turunda (Hazırla, fırsat saldırısı) atılırsa da aynı sayaç.
- Time Stop'ta tur ilerlemez: bumerang uçuşta kalır.
- Aynı turda ikinci atış kapıdan geçemez (karar 3); el modeli aynı (karar 4).
- Wild Shape/Polymorph'ta kayıt kalır; biçim bitince sayaç sürer.

**Kural sürümü 147** (`src/battle/bumerangSurum.ts` `BUMERANG_VERSION`, `bumerangOn`; PR 1): eşya katmanı `paket.s147`. 146 ve altında katman eklenmez, eşya düz Dart gibi davranır. Eski savaşta bumerang yok, eski sürümle sim çökmez. `data/kural-surumu.json` notu ve CLAUDE.md satırı.

**Silah yuvasının sürümü (PR 3):** PR 3, PR 1'den sonra ama arada bir APK/sürüm yayımlanmadan birleşirse 147 kapısını paylaşır (yuva etkisi 146 ve altında atlanır). Arada APK çıktıysa kendi numarasını alır (`BUMERANG_YUVA_VERSION`, sıradaki boş numara): yayımlanmış 147 savaşları yuvasız kalır. Karar PR 3 açılırken verilir.

**Kayıt sürümü 42 (PR 1):** `attack_resolved.bumerang` için; `LOADABLE_VERSIONS`'a 42. 3–41 aynen yüklenir (alan yoksa reducer bir şey yapmaz). PR 3 yeni olay getirmez, kayıt sürümü değişmez. Eski uygulama 42'yi sürüm denetiminde reddeder (bugünkü davranış); oda build eşitliğini zaten ister.

## 3. Arayüz

- **Uçuşta rozeti:** jeton ve tur şeridi (`ui/damageFloats.ts` `statusIcons`, öncelik `efekt-baglama.json` `rozet`), ipucu "Bumerang uçuşta (N. turda döner)".
- **Saldırı menüsü:** seçenek gizlenmez, soluk; neden `data/neden-metinleri.json` (TR/EN) + geri sayım. **Yeni alt menü yok** (geri çağırma/yakalama kuralı yok). Yuvada taş varsa seçenekte taşın hasar türü simgesi (`DamageChip`).
- **Önizleme kartı:** "Sonraki tur kullanılamaz"; taş ek hasarı hasar aralığına girer (önizleme aynı kuru çalıştırmadan).
- **Günlük:** tur başında "Bumerang döndü" (durum farkından); taş ek hasarı mevcut ek hasar satırıyla.
- **Oluşturucu (PR 3):** yuva paneli (`src/screens/builder/Sockets.tsx`) bumerangı konak olarak kendiliğinden listeler (`socketHosts`); konak etiketi "silah" TR/EN.
- **Efekt (isteğe bağlı):** mevcut mermi bağlaması.
- Metinler `strings.ts` + `strings.en.ts`; adlar İngilizce, açıklamalar Türkçe (SD4); `aciklamalar-en.json` karşılıkları.

## 4. Yapay zekâ

- Adaylar kuru çalıştırmadan geçer; uçuştaki seçenek reddedilir, seçilmez.
- Sıcak döngülerde (`ai.ts` aday üretimi, `ai/preview.ts`) ucuz `bumerangUcusta` ön süzgeci (aynı modül), kuru çalıştırma israfı olmasın.
- Taş ek hasarı önizlemenin hasar değerine girdiği için YZ'nin silah seçimi onu kendiliğinden sayar.
- Bilinen küçük eksik: YZ "menzilli silahım var" diye yer seçer (`ai.ts` menzilli konum); tek menzillisi bumerangsa bekleme turunda yanlış yerde kalabilir. İlk sürümde not.
- Kâğıt düşman (karakter kâğıdından) eşyasıyla ve yuvasıyla otomatik kullanır. SRD canavarlarının bumerangı **APK sonrası** (karar 7; `monsters.json`'a dokunulmaz).

## 5. Testler ve denge

**Testler** (hafif doğrulama modu):

- `src/battle/bumerang.test.ts` (betikli zar): R'de atış; aynı turda Extra Attack ve R+1'de ret; R+2'de kabul; Hazırla, Haste, Time Stop, fırsat saldırısı; sahip bayılır/ölür (düşmez); Wild Shape; Dominate ile taraf değişimi; 1d8 ezici zar ve Vex; sürüm 146'da kapı ve katman yok; replay eşitliği.
- Yuva (PR 3; `src/rules/sockets.test.ts` + savaş testi): kademe sınırları (çelik/3–4 kol Sv.2'yi, 5–6 kol Sv.3'ü reddeder); taş ek hasarı yalnız bumerang isabetinde (aynı karakterin başka silahında yok); kritikte taş zarları ikiye katlanır, `bonus.weapon` katlanmaz; silah yuvasındaki taş direnç/−3/bağışıklık vermez; 146'da etkisiz.
- Kayıt: 42 gidip gelir, 41 yüklenir.
- YZ: uçuştaki seçenekte kuru çalıştırma yok.
- `src/sim/bumerangRegresyon.test.ts`: 3–4 senaryoda 146 = 147 imzası (sim partilerinde bumerang yok).
- Veri: `srdIds` katalog denetimi, `katalog.test.ts`, `check:icerik`, ilkel belgesi.

### Kritik vuruş ve ek hasar akışı

- Taş ek hasarı **silahın mevcut `ekHasar` akışından** geçer. Taş, savaş başında bumerangın eşya paketine ek bir özellik olarak yazılır: `ilkeller: [{ tur: "ekHasar", tetik: "isabet", zar, hasarTuru: <taşın türü>, saldiri: "silah" }]`, özelliğin `silah` alanı bumerangın bağlı silahı. İsabet kancası (`src/battle/paket/index.ts`) 122'den beri yalnız o silahla çalıştırır (`featWeaponOk`); başka silahın isabetine eklenmez.
- Hükümdar Vuruşu'nun yolu (`itemHits`, `features.ts` `itemHitsFor`) kullanılmaz; o yol konağa değil karaktere bağlı.
- **Kritikte ek hasar zarları ikiye katlanır.** İki akış da zarı `rollDice(…, critical)` ile atar; bu çağrı zar sayısını iki katına çıkarır, sabit değeri katlamaz (SRD 5.2.1: zarlar iki kez, değiştiriciler bir kez). Kritikte 1d8 ezici → 2d8, Sv.1 1d8 → 2d8, Sv.2 2d6 → 4d6, Sv.3 2d8 → 4d8; DEX ve +N bir kez.
- Direnç/bağışıklık taş hasarına kendi türünden ayrı uygulanır (`adjustDamage` ek hasar satırı başına).
- Zırhtaki Sv.2 taşın turda bir +1d4'ü (karakter geneli) bumerang isabetine de eklenebilir; bu birikme beklenen davranış.

### Denge tablosu (DEX +3, isabet başına ortalama)

"Tur başı" = atış ÷ 2 (bumerang iki turda bir atılır, bekleme turunda başka saldırı yok sayılır). +N isabet olasılığını da artırır; tablo yalnız isabet sonrası hasarı gösterir.

| Seviye | Kol | Bonus | Taş | Atış zarları | Atış ort. | Tur başı | Kritik atış ort. |
|---|---:|---:|---|---|---:|---:|---:|
| 1 Düz | 2 | +0 | — | 1d8 + 3 | 7,5 | 3,75 | 12,0 |
| 2 Çelik | 2 | +1 | — | 1d8 + 4 | 8,5 | 4,25 | 13,0 |
| 3 | 3 | +1 | Sv.1 | 1d8 + 1d8 + 4 | 13,0 | 6,5 | 22,0 |
| 4 | 4 | +1 | Sv.1 | 1d8 + 1d8 + 4 | 13,0 | 6,5 | 22,0 |
| 5 | 5 | +2 | Sv.2 | 1d8 + 2d6 + 5 | 16,5 | 8,25 | 28,0 |
| 6 | 6 | +2 | Sv.2 | 1d8 + 2d6 + 5 | 16,5 | 8,25 | 28,0 |
| 7 | 8 | +3 | Sv.3 | 1d8 + 2d8 + 6 | 19,5 | 9,75 | 33,0 |
| Karşılaştırma: Dart | — | +0 | — | 1d4 + 3 | 5,5 | 5,5 | 8,0 |

- Taşsız bumerang (1–2) tur başına Dart'tan zayıf; taşlı (3+) Dart'ı geçer.
- 3 ile 4 ve 5 ile 6 aynı sayıları verir; aralarındaki fark yalnız görünüm/nadirlik (kol sayısı). Farklı olması istenirse ayrı karar.

**8 kollu bumerang (Seviye 7, +3) taş seçimine göre** (aynı varsayımlar):

| Taş | Atış zarları | Atış ort. | Tur başı | Kritik atış ort. |
|---|---|---:|---:|---:|
| Yok | 1d8 + 6 | 10,5 | 5,25 | 15,0 |
| Sv.1 (+1d8) | 1d8 + 1d8 + 6 | 15,0 | 7,5 | 24,0 |
| Sv.2 (+2d6) | 1d8 + 2d6 + 6 | 17,5 | 8,75 | 29,0 |
| **Sv.3 (+2d8)** | 1d8 + 2d8 + 6 | **19,5** | **9,75** | **33,0** |

Kritikte zarlar ikiye katlanır, +3 ve DEX bir kez (§5 "Kritik vuruş").
- Sim partilerine eklenmediği için denge ölçümü yok; eklenirse yalnız o parti, 100 tohum.

## 6. Bumerang çeşitleri, yuva ve ikonlar

**Kayıtlar** (`data/items-katalog.json`, `kaynak: katalog-1` biçimi, `katalog.tur: silah`, `katalog.taban: dart`, `esya-silah-bagi` satırı `["dart"]`, ilkeller `paket.s147`). Kimlik ve ad önerisi; kimlik bir kez yazılınca değişmez.

| Seviye | Ad (öneri) | Kimlik (öneri) | Kol | `bonus.weapon` | Yuva | Nadirlik | PR |
|---|---|---|---:|---:|---|---|---|
| 1 | Boomerang (TR: Ahşap Bumerang) | `boomerang` | 2 | — | yok | Common (`siradan`) | 1 |
| 2 | Steel Boomerang (TR: Çelik Bumerang) | `steel-boomerang` | 2 | +1 | yok | Uncommon | 3 |
| 3 | Three-Armed Boomerang | `boomerang-3-arm` | 3 | +1 | 1, en çok Sv.1 | Uncommon | 3 |
| 4 | Four-Armed Boomerang | `boomerang-4-arm` | 4 | +1 | 1, en çok Sv.1 | Uncommon | 3 |
| 5 | Five-Armed Boomerang | `boomerang-5-arm` | 5 | +2 | 1, en çok Sv.2 | Rare | 3 |
| 6 | Six-Armed Boomerang | `boomerang-6-arm` | 6 | +2 | 1, en çok Sv.2 | Rare | 3 |
| 7 | Eight-Armed Boomerang | `boomerang-8-arm` | 8 | +3 | 1, Sv.1–3 | Very Rare | 3 |

Her kayıtta 1d8 ezici taban + `bumerang` ilkeli. TR ad/açıklama `katalog.tr`/`ozellikler`, EN açıklama `aciklamalar-en.json`. Dungeondex listesi kendiliğinden gelir. Düz Boomerang PR 1'de: PR 3 gecikirse APK'da mekanik oynanır kalsın diye (bütün çeşitlerin PR 3'te olması istenirse PR 1 yalnız test fikstürüyle gelir ve mekanik APK'da görünmez).

**Silah yuvası (`data/yuva-kurallari.json` + `src/rules/sockets.ts`; PR 3):**

- **Açık liste:** yeni `konak.silah` bölümü, kimlik başına kademe: `{ "boomerang-3-arm": 1, "boomerang-4-arm": 1, "boomerang-5-arm": 2, "boomerang-6-arm": 2, "boomerang-8-arm": 3 }`; kademe başına zar `{ "1": "1d8", "2": "2d6", "3": "2d8" }`. Listede olmayan katalog silahı yuva almaz; düz ve çelik bumerang listede yok. Kademe nadirlikten değil listeden okunur (bugünkü `kademe2Nadirlik` kuralı zırh ve kalkanda aynen kalır).
- `socketHosts`: listedeki bumerangı tek yuvalı silah konağı yapar (`weapon: true`, bağlı silah kimliğiyle).
- `socketParts`/`socketItemNames`: silah yuvasındaki taş **kendi etkisini vermez**: Sv.1 −3, Sv.2 direnç ve turda bir +1d4, **Sv.3 bağışıklık yok**. Karakterin eşya listesine de girmez. Yerine §5'teki bağlı `ekHasar` özelliği üretilir; Sv.3 için bu +2d8 taşın türünden.
- `stoneHostKinds`: Sv.1–2 için "bumerang", Sv.3 için "özel, 8 kollu bumerang"; Dungeondex "takılabilir" satırı.

**Sv.3 kuralı Hex'in zırhına dokunmadan:**

- Bugün `socketProblem` Sv.3'ü özel olmayan her konakta reddeder (`!host.only && st.kademe === 3 → 'ozel'`). Değişiklik yalnız bu satırın istisnası: `host.weapon && host.tier === 3` ise Sv.3 kabul. Silah konağının kademesi listeden gelir, yalnız 8 kollu bumerang 3.
- `konak.ozel` kayıtları (Hex's Paladin Armor, Guardian Dragon Sigil), onların 10 yuvası, `yalnizKademe`, `kalici`, taş sayısı kademeleri ve Hükümdar Vuruşu **değişmez**. Hex'in kâğıdı (`kagit-dusmanlar.json`) ve boss savaşları aynı kalır.
- Test: Hex'in zırhının `socketParts` çıktısı önce/sonra aynı; zırh ve kalkan Sv.3'ü hâlâ reddeder.

**Taş bumeranktan çıkarılabilir mi?**

- **Evet, savaş dışında.** Silah konağı kalıcı değil (`kalici` yok): oluşturucu/düzenleyicinin yuva panelinde (`Sockets.tsx`) değiştirilir ya da boşaltılır. Savaşta yuva değiştirilmez (bugünkü kural).
- Hex's Paladin Armor'a kaynaşmış Sv.3 taş oradan çıkmaz (oluşturucu kilitler; değişmez).
- **Bulgu:** oluşturucu bugün aynı taşı iki ayrı konağa seçtirebiliyor; yalnız aynı konakta tekrarı engelliyor. Bu yüzden kalıcı zırhta kaynaşmış bir Sv.3 bumeranga da seçilebilir. PR 3'te bir taş kimliği tek konakta olur: kalıcı konaktaki taş başka konakta listelenmez; `socketedStones` aynı taşı ikinci konakta düşürür (kalıcı konak önce). Taşa sahiplik denetimi (envanter) bugün de yok; değişmez.

**"Common" kademesi (karar 6, PR 1) yalnız etiket:** `ItemTier`'da `siradan` zaten var (TR "Sıradan", EN "Common", Dungeondex rengi `#9aa0a6`). Katalog nadirliğine eklemek için: `src/data/types.ts` nadirlik birleşimi, `itemCategory.ts` `KATALOG_TIER`, `katNadirlik` TR/EN etiketi, `srdIds.test.ts` izinli liste. Kural, fiyat ya da motor değişikliği yok (≈30 dk).

**Dükkân (PR 1):** `data/yerlesim.json` `dukkan` satırı, düz Bumerang (öneri 10 gp; SRD Dart 5 cp, mevcut dükkânda ip 1, şifacı kiti 5, iksir 50 gp). `DukkanUrun.srd` bugün zorunlu; katalog eşyası için isteğe bağlı olur (tip + test). Satın alma (`seruven.ts` `shop_buy`) kimliği parti eşyalarına ekler; katalog kimliğinin donanıma geçişi aynı PR'da doğrulanır.

**İkonlar (Gemini sayfalarından kesim; `esya-ikon:ayirt` kullanılmaz):**

| İkon | Kaynak | PR |
|---|---|---|
| Boomerang (düz, 2 kol) | Eski 12 ikonluk sayfa (`katalog-bumerang-eski`) | 1 |
| Steel Boomerang (+1, 2 kol) | Eski 12 ikonluk sayfa | 3 |
| 3, 4, 5, 6, 8 kollu bumerang (nötr) | Yeni 5 ikonluk sayfa (`katalog-bumerang-01`) | 3 |

- Eski sayfanın elemental 10 ikonu kullanılmaz (element taştan gelir; takılı taşın türü hasar türü glifiyle gösterilir, `src/ui/glyph/`). Manifestte yalnız iki hücre adlandırılır; kalan hücrelerin atlanması manifest biçiminde doğrulanır (gerekirse yer tutucu kimlik ve `yoksay`).
- Yeni sayfa gelmezse PR 3 ikonsuz birleşir (Dungeondex ve oluşturucu yedek görseli gösterir); ikonlar ayrı küçük PR'la gelir.

- Kesim adımları (her sayfa için):
  1. Sayfa `assets-ham/esya/<sayfa>.jpg` (depo dışı ham; macenta ya da yeşil zemin, köşeden seçilir).
  2. `data/katalog-ikon-sayfalar.json` `sayfalar` sonuna kayıt: `dosya`, `kolon`/`satir` (sayfaya göre), `ogeler` sol→sağ, yukarı→aşağı (`id`, `ad`, `gorunum`: kol sayısı + malzeme).
  3. Kesim:

     ```powershell
     npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json --sayfa katalog-bumerang-eski,katalog-bumerang-01 --kontrol
     ```

     ```powershell
     npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json --sayfa katalog-bumerang-eski,katalog-bumerang-01
     ```

  4. Çıktı `public/esya/<kimlik>.webp` (256) + `public/esya/kucuk/` (96). Kayıtsız kimlik uyarılır; kayıtlar ve ikonlar aynı PR'da.
  5. Kusur taraması (gözle bakılmaz):

     ```powershell
     node scripts/katalog-ikon-kusur.mjs
     ```

     Kusur çıkarsa `--duzeltme` ile düzeltme sayfası istemi; gerekiyorsa `cepTemizle` listesine kimlik.
  6. `npm run dd-gorsel` (Dungeondex görsel eşlemesi), `npm run esya-ikon:rapor`.

## 7. APK programına etkisi ve PR ayrımı

PR 1 ve PR 2 (bekleme mekaniği ve arayüz) PR 3'ten (yuva ve çeşitler) bağımsız birleşir; APK yetişmezse PR 3 sonra gelir. PR 3, PR 1'in ilkeline ve kapısına bağlıdır, PR 2'ye bağlı değildir.

| PR | İçerik | Bağımlılık | Süre |
|---|---|---|---:|
| 1 Bekleme mekaniği + düz Bumerang | `bumerang` ilkeli (zar/tür değişimi dahil), sürüm 147, kayıt 42, kapı, reducer, bayılma muafiyeti, YZ ön süzgeci, testler, regresyon; `boomerang` kaydı, Common etiketi, dükkân satırı, düz ikon (eski sayfadan); DECISIONS, CLAUDE.md | Jeton kırpma PR'ı (84) | 8–10 saat |
| 2 Arayüz | Rozet, soluk seçenek + sayaç, önizleme notu, günlük, TR/EN, tek ekran görüntüsü; savaş çizimine dokunduğu için `check:harita` | PR 1 | 4–6 saat |
| 3 Yuva + 6 çeşit | Çelik + 5 yuvalı kayıt, silah yuvası (açık liste, Sv.3 istisnası, bağlı `ekHasar`, taşın tek konakta olması, sürüm kapısı §2), oluşturucu/Dungeondex etiketleri, 30 taş açıklaması, saldırı seçeneğinde element simgesi, ikonlar (çelik eski sayfadan, 5 nötr yeni sayfadan; yoksa ikonsuz), testler | PR 1 | 9–12 saat |
| **Toplam** | **3 PR** | | **21–28 saat** |

- **APK'ya yalnız PR 1 + 2 yetişirse:** düz Boomerang oynanır (dükkânda satılır, bekleme kuralı ve arayüz tam); yuva ve çeşitler yok. Hiçbir şey yarım kalmaz: yuva kodu ve 6 kayıt tamamen PR 3'te.
- **PR 3 sonra gelirse:** kural sürümü §2'deki gibi (arada APK çıktıysa kendi numarası); kayıt sürümü değişmez.

Düşman bumerangı APK sonrası (karar 7; ≈3–4 saat, ayrı PR). Ana parçaya etki ≈0 (kod savaş parçasında ve tembel yuva parçasında, veri katalogla tembel). Risk: başka bir görev aynı anda kural/kayıt sürümü alırsa numara birleştirmede kaydırılır (ATOLYE-BIRLESTIR gibi).

## Açık kalanlar (uygulamada sorulur)

- Kimlik ve ad önerileri (§6 tablosu).
- 3 ile 4 ve 5 ile 6 kol aynı sayılarda kalsın mı.
- Düz Boomerang PR 1'de mi (öneri; APK'da oynanır), PR 3'te mi.
