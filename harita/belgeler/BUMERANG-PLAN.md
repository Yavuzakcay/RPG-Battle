# Bumerang planı (Görev BUMERANG)

Yalnız plan; kod yok. Kullanıcı kararıyla mekanik donmasının istisnası. Kaynak: `birlesik` d7dbad7a (kural sürümü 146, kayıt sürümü `SAVE_VERSION` 41).

**Kural:** Bumerang fırlatılır; sonraki savaş turu uçuştadır (kullanılamaz), ondan sonraki tur döner ve yeniden atılabilir. Sınırsızdır, yere düşmez, kaybolmaz (1 tur kullan, 1 tur bekle).

**Başlama:** V2 PR'ları (80–83) birleşti; jeton kırpma PR'ı (84) birleştikten sonra başlanır. Kural ve kayıt sürümü numarası başlama anındaki sıradaki numaradır (bugün 147 ve 42).

## Kullanıcı kararları (2026-12-14)

| # | Karar |
|---|---|
| 1 | Atış başına ≈2 kat hasar: **1d8 ezici (Bludgeoning)**, ustalık Vex (Dart'ınki) aynı |
| 2 | "Tur" = savaş turu sayacı (`state.round`) |
| 3 | Aynı turda ikinci atış yok (Extra Attack'la da) |
| 4 | Uçuştayken el modeli değişmez (el boş sayılmaz) |
| 5 | Sahip bayılırsa ya da ölürse bumerang sahibinde kalır, düşmez |
| 6 | "Common" yalnız etiketse eklenir; pahalıysa düz bumerang Uncommon; dükkânda ucuza satılır. **Bulgu: yalnız etiket** (aşağıda), düz Bumerang Common |
| 7 | Düşman bumerangı APK sonrası |
| İkon | Tek tabandan türetilmez; hazır 12 ikonluk Gemini sayfasından kesilir. Kol sayısı kademeyi gösterir |
| Ek hasar | 3 kol +1d4, 4 kol +1d6, 6 kol +1d8, 8 kol +2d6 |

## 1. Mevcut akışla ilişki

| Parça | Bugün | Bumerang |
|---|---|---|
| SRD fırlatma (`weapons.ts` `optionFor(…, 'thrown')`) | Dart her tur atılır, tükenmez, düşmez | Taban; "sınırsız, kaybolmaz" bedava |
| `drop_item` / `heldItems.ts` | Yere düşme, alma, bayılınca düşürme | Kullanılmaz; yalnız `unconsciousDropEvents`'te bumerang muaf (karar 5) |
| `silahFirlat` ilkeli (`returns`) | Thrown olmayan silaha anında dönen atış | Uymaz (Dart zaten Thrown) |
| `silahBagi` ilkeli | Düşen silahı geri çağırır | Gereksiz |
| Katalog eşyası + `esya-silah-bagi` + `paket.sNNN` | Taban SRD silahına ilkel bağlar (örnek `silverneedle-dart`) | **Kullanılır**: `srdIds.test.ts` her `weapons.json` silahının SRD kaydı olmasını ister, bumerang SRD'de yok |
| Loading kapısı (`economy.ts`, `action_used.loadingId`) | Turda bir atış | **Şablon**: aynı kapı biçimi, ama sayaç tur sonunda sıfırlanmaz |
| Katalog silahının farklı hasar zarı | **Yok** (`katalog.hasar`/`tabanFarki` yalnız görünüm) | Yeni ilkel taşır (aşağıda) |

**Yeni paket ilkeli `bumerang`** (`src/content/ilkelSema.ts`; belge `PAKET-ILKELLER.md` yeniden üretilir):

```json
{ "tur": "bumerang", "bekleme": 1, "hasar": "1d8", "hasarTuru": "bludgeoning" }
```

- `bekleme`: uçuşta geçen tur (varsayılan 1).
- `hasar`/`hasarTuru` (isteğe bağlı): taban Dart'ın fırlatma seçeneğinin zarını ve türünü değiştirir; menzil (20/60), Finesse, Vex tabandan.
- Ek paket alt sınıfları da kullanabilir; mantık tek saf modülde `src/battle/bumerang.ts`.
- Elemental ek hasar mevcut `ekHasar` ilkeliyle (`silverneedle-dart` örneği), +1 mevcut `bonus.weapon` ile; yeni ilkel yok.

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

**Kural sürümü 147** (`src/battle/bumerangSurum.ts` `BUMERANG_VERSION`, `bumerangOn`): eşya katmanı `paket.s147`. 146 ve altında katman eklenmez, eşya düz Dart gibi davranır; eski savaşta bumerang yok, eski sürümle sim çökmez. `data/kural-surumu.json` notu ve CLAUDE.md satırı.

**Kayıt sürümü 42:** olay biçimi değişir; `LOADABLE_VERSIONS`'a 42. 3–41 aynen yüklenir (alan yoksa reducer bir şey yapmaz). Eski uygulama 42'yi sürüm denetiminde reddeder (bugünkü davranış); oda build eşitliğini zaten ister.

## 3. Arayüz

- **Uçuşta rozeti:** jeton ve tur şeridi (`ui/damageFloats.ts` `statusIcons`, öncelik `efekt-baglama.json` `rozet`), ipucu "Bumerang uçuşta (N. turda döner)".
- **Saldırı menüsü:** seçenek gizlenmez, soluk; neden `data/neden-metinleri.json` (TR/EN) + geri sayım. **Yeni alt menü yok** (geri çağırma/yakalama kuralı yok).
- **Önizleme kartı:** "Sonraki tur kullanılamaz".
- **Günlük:** tur başında "Bumerang döndü" (durum farkından).
- **Efekt (isteğe bağlı):** mevcut mermi bağlaması.
- Metinler `strings.ts` + `strings.en.ts`; adlar İngilizce, açıklamalar Türkçe (SD4); `aciklamalar-en.json` karşılıkları.

## 4. Yapay zekâ

- Adaylar kuru çalıştırmadan geçer; uçuştaki seçenek reddedilir, seçilmez.
- Sıcak döngülerde (`ai.ts` aday üretimi, `ai/preview.ts`) ucuz `bumerangUcusta` ön süzgeci (aynı modül), kuru çalıştırma israfı olmasın.
- Bilinen küçük eksik: YZ "menzilli silahım var" diye yer seçer (`ai.ts` menzilli konum); tek menzillisi bumerangsa bekleme turunda yanlış yerde kalabilir. İlk sürümde not.
- Kâğıt düşman (karakter kâğıdından) eşyasıyla otomatik kullanır. SRD canavarlarının bumerangı **APK sonrası** (karar 7; `monsters.json`'a dokunulmaz).

## 5. Testler ve denge

**Testler** (hafif doğrulama modu):

- `src/battle/bumerang.test.ts` (betikli zar): R'de atış; aynı turda Extra Attack ve R+1'de ret; R+2'de kabul; Hazırla, Haste, Time Stop, fırsat saldırısı; sahip bayılır/ölür (düşmez); Wild Shape; Dominate ile taraf değişimi; 1d8 ezici zar ve Vex; sürüm 146'da kapı ve katman yok; replay eşitliği.
- Kayıt: 42 gidip gelir, 41 yüklenir.
- YZ: uçuştaki seçenekte kuru çalıştırma yok.
- `src/sim/bumerangRegresyon.test.ts`: 3–4 senaryoda 146 = 147 imzası (sim partilerinde bumerang yok).
- Veri: `srdIds` katalog denetimi, `katalog.test.ts`, `check:icerik`, ilkel belgesi.

**Denge notu (karar 1 uygulanır):** 1d8 zar Dart'ın 1d4'ünün ≈2 katı, ama yetenek değiştiricisi ikiye katlanmaz:

| Silah (DEX +3) | Atış başı | Tur başı |
|---|---:|---:|
| Dart 1d4+3 | 5,5 | 5,5 |
| Bumerang 1d8+3 | 7,5 | 3,75 |
| 3 kol (+1d4) | 10,0 | 5,0 |
| 4 kol (+1d6) | 11,0 | 5,5 |
| 6 kol (+1d8) | 12,0 | 6,0 |
| 8 kol (+2d6) | 14,5 | 7,25 |

Düz bumerang tek başına Dart'tan zayıf kalır; bekleme turunda başka silahla saldırılabildiği için açılış vuruşu ve yan silah olarak değer taşır. Sim partilerine eklenmediği için denge ölçümü yok; eklenirse yalnız o parti, 100 tohum.

## 6. Elemental bumeranglar ve ikonlar (ayrı veri işi)

**Kayıtlar** (`data/items-katalog.json`, `kaynak: katalog-1` biçimi, `katalog.tur: silah`, `katalog.taban: dart`, `esya-silah-bagi` satırı `["dart"]`, ilkeller `paket.s147`). Kimlikler öneri; kimlik bir kez yazılınca değişmez.

| Ad | Kimlik (öneri) | Kol | Ek hasar | Hasar türü | Nadirlik (öneri) |
|---|---|---:|---|---|---|
| Boomerang | `boomerang` | 2 | — | — | Common (`siradan`) |
| +1 Boomerang | `boomerang-plus-1` | 2 | +1 saldırı/hasar (`bonus.weapon`) | — | Uncommon |
| Venom Boomerang | `venom-boomerang` | 3 | +1d4 | Poison | Uncommon |
| Acid Boomerang | `acid-boomerang` | 3 | +1d4 | Acid | Uncommon |
| Flame Boomerang | `flame-boomerang` | 4 | +1d6 | Fire | Rare |
| Frost Boomerang | `frost-boomerang` | 4 | +1d6 | Cold | Rare |
| Storm Boomerang | `storm-boomerang` | 4 | +1d6 | Lightning | Rare |
| Thunder Boomerang | `thunder-boomerang` | 6 | +1d8 | Thunder | Very Rare |
| Radiant Boomerang | `radiant-boomerang` | 6 | +1d8 | Radiant | Very Rare |
| Gravewood Boomerang | `gravewood-boomerang` | 6 | +1d8 | Necrotic | Very Rare |
| Void Boomerang | `void-boomerang` | 8 | +2d6 | Force | Legendary |
| Mind Boomerang | `mind-boomerang` | 8 | +2d6 | Psychic | Legendary |

Her kayıtta 1d8 ezici taban + `bumerang` ilkeli; elementallerde `ekHasar` (`zar`, `hasarTuru`). Nadirlik ve fiyat önerisi kol sayısına göre; kullanıcı onaylar. TR ad/açıklama `katalog.tr`/`ozellikler`, EN açıklama `aciklamalar-en.json`. Dungeondex listesi kendiliğinden gelir.

**"Common" kademesi (karar 6) yalnız etiket:** `ItemTier`'da `siradan` zaten var (TR "Sıradan", EN "Common", Dungeondex rengi `#9aa0a6`). Katalog nadirliğine eklemek için: `src/data/types.ts` nadirlik birleşimi, `itemCategory.ts` `KATALOG_TIER`, `katNadirlik` TR/EN etiketi, `srdIds.test.ts` izinli liste. Kural, fiyat ya da motor değişikliği yok (≈30 dk).

**Dükkân:** `data/yerlesim.json` `dukkan` satırı (öneri 10 gp; SRD Dart 5 cp, mevcut dükkânda ip 1, şifacı kiti 5, iksir 50 gp). `DukkanUrun.srd` bugün zorunlu; katalog eşyası için isteğe bağlı olur (tip + test). Satın alma (`seruven.ts` `shop_buy`) kimliği parti eşyalarına ekler; katalog kimliğinin donanıma geçişi aynı PR'da doğrulanır.

**İkonlar (hazır Gemini sayfasından kesim; `esya-ikon:ayirt` kullanılmaz):**

1. Sayfa `assets-ham/esya/katalog-bumerang-01.jpg` (depo dışı ham; macenta ya da yeşil zemin, köşeden seçilir).
2. `data/katalog-ikon-sayfalar.json` `sayfalar` sonuna kayıt: `dosya`, `kolon`/`satir` (12 hücre; ızgara sayfaya göre, ör. 4×3), `ogeler` sol→sağ, yukarı→aşağı yukarıdaki tablo sırasıyla (`id`, `ad`, `gorunum`: kol sayısı + renk).
3. Kesim:

```powershell
npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json --sayfa katalog-bumerang-01 --kontrol
```

```powershell
npm run esya-ikon -- --manifest data/katalog-ikon-sayfalar.json --sayfa katalog-bumerang-01
```

4. Çıktı `public/esya/<kimlik>.webp` (256) + `public/esya/kucuk/` (96). Kayıt olmadan da manifest hedefleri yazılır; kayıtsız kimlik uyarılır, bu yüzden kayıtlar ve ikonlar aynı PR'da.
5. Kusur taraması (gözle bakılmaz):

```powershell
node scripts/katalog-ikon-kusur.mjs
```

   Kusur çıkarsa `--duzeltme` ile düzeltme sayfası istemi; gerekiyorsa `cepTemizle` listesine kimlik.
6. `npm run dd-gorsel` (Dungeondex görsel eşlemesi), `npm run esya-ikon:rapor`.

`esya-ikon-ayirt.json` ve tek taban türetmesi kullanılmaz (kullanıcı düzeltmesi).

## 7. APK programına etkisi

| PR | İçerik | Süre |
|---|---|---:|
| 1 Motor + düz Bumerang | `bumerang` ilkeli (zar/tür değişimi dahil), sürüm 147, kayıt 42, kapı, reducer, bayılma muafiyeti, YZ ön süzgeci, testler, regresyon, `boomerang` kaydı, Common etiketi, DECISIONS, CLAUDE.md | 7–9 saat |
| 2 Arayüz | Rozet, soluk seçenek + sayaç, önizleme notu, günlük, TR/EN, tek ekran görüntüsü; savaş çizimine dokunduğu için `check:harita` | 4–6 saat |
| 3 Katalog + ikonlar + dükkân | 11 kayıt (+1 ve 10 elemental), 12 ikon kesimi ve kusur taraması, `esya-silah-bagi`, açıklamalar, dükkân satırı | 5–7 saat |
| **Toplam** | **3 PR** | **16–22 saat** |

Düşman bumerangı APK sonrası (karar 7; ≈3–4 saat, ayrı PR). Ana parçaya etki ≈0 (kod savaş parçasında, veri katalogla tembel). Risk: başka bir görev aynı anda kural/kayıt sürümü alırsa numara birleştirmede kaydırılır (ATOLYE-BIRLESTIR gibi).

## Açık kalanlar (uygulamada sorulur)

- Kimlikler, nadirlik ve fiyat önerileri (tablo).
- Sayfadaki ikon sırası ve ızgara (sayfa görülünce manifest yazılır).
