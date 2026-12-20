# CEKIRDEK-3: çekirdekte dile bağlı sıralama ve varsayılan `Math.random` (plan, 2026-12-20)

**Uygulandı (2026-12-20, CEKIRDEK-3):** 33 çağrı `cmpCode`'a geçti, 7 imzada `rng` zorunlu, kilit testi `src/data/cekirdekBelirlenim.test.ts`. Önce/sonra kanıtı aynı (matris regresyonu, 4 regresyon, 44 kayıt fikstürü, TR ve EN dille; dil testi 18 imza). İki çağrı kaldı (§4). Aşağısı planın kendisi.

Yalnız plan; kod değişmedi. APK öncesi listesinin 6. maddesi (`APK-ONCESI.md`). Önceki plan `CEKIRDEK-AYRIM.md` §8 (2026-12-12):
bu belge onu bugünkü koda göre günceller ve riskin gerçekte ne olduğunu yazar. Taban `origin/birlesik` `5502b3307`.

## 1. Soru: Game Master cihazı tek hesaplayıcıysa risk ne?

### İstemciler savaşı yeniden hesaplıyor mu?

**Hayır.** Oyuncu cihazı yalnız host'un gönderdiği olayları kendi reducer'ıyla uygular:

- `src/room/client.ts` başlığı: "İstemci hiç olay üretmez: host'tan gelen olayları kendi reducer'ıyla uygular."
- Yeni olaylar `applyEvents(this.durum, yeni)` ile (satır 368); tam anlık `applyEvents` ya da `replay` ile (satır 348).
- `execute`, yapay zekâ ve zarlar yalnız Game Master cihazında. Oyuncu komutu host'a gider (`ui/session.ts` `setDispatchSink`), GM'in
  savaş ekranı çalıştırır (`MapBattle` `odaId`). Ortak zar günlüğünde zarı da host atar (`zarRng` = `guvenliRng`).
- Görünüm süzgeci (`src/room/view.ts`) yalnız çizimi süzer; ham olaylar herkese gider, her istemcinin durumu host'unkiyle aynıdır.
- Güvenlik ağı: host her 20 yayında bir `ozet{seq, hash}` gönderir (`host.ts` 337). İstemcinin özeti tutmazsa tam anlık ister
  (`client.ts` `ozetAl`). Ayrışma kendiliğinden onarılır, oyun durmaz; yalnız sayılır (`sayac.ozetTutmadi`).

### `localeCompare` hangi yolda?

Motordaki 28 `localeCompare` (`src/battle`) olay üreten ya da yapay zekâ işlevlerinde: `gateRoundEvents`, `monsterAttackEvents`,
`auraOwnerTurnEvents`, `stormStageEvents`, `lairEvents`, `burstEvents`, `wormEvents`, `madnessEvents`, `k109LegendaryEvents`,
paket `summonEvents`/`autoEvents`/`diceChange`/`fleeHex`, `vurgunEvents`, `edictEvents`, `polymorphForm` (execute'tan),
`harpoonedBy` (imza komutu ve imza YZ'si), YZ'de `hostBestAttack`, `possessCommand`, `cageSpell`, `cageAim`, `ballistaTarget`,
`refrainTarget`, `rakipKagit`, `ai/power.ts` `dominantType`. Reducer zincirinde (`reduce.ts` 472: `applyRaw` → … → `syncAuras` →
`syncRiders` → `syncAuthority` → `syncSwallowed`) `localeCompare`, `toLocale*`, `Intl` ve `Math.random` **yok**
(`reduce.ts`, `auras.ts`, `riderCore.ts`, `allegiance.ts`, `hpPool.ts` taraması).

### Sonuç: oda için gerçek risk

**Bugünkü oda mimarisinde dile bağlı sıralama cihazlar arası ayrışma üretmez.** Sıralamayı yalnız Game Master cihazı yapar;
oyuncular sonucu olay olarak alır. 2026-12-12 planının gerekçesi ("sıralamaya bağlı seçim cihazlar arasında ayrışırsa `ozet`
tutmaz") istemcinin de seçim yaptığını varsayıyordu; yapmıyor.

Kalan gerçek riskler, büyükten küçüğe:

1. **Testlerin ve simülasyonun makineler arası tekrarlanabilirliği.** Altın imzalar (regresyon testleri, `sim` imzası) bir makinede
   üretilip başka makinede denetleniyor: senin Windows'un (büyük olasılıkla `tr-TR`), bulut ortamı ve GitHub Actions (`en-US`/`C`).
   `localeCompare` eşitlik bozmada (tie-break) kullanılıyor; anahtarlar iki dilde farklı sıralanırsa aynı tohum farklı savaş
   oynatır ve test bir makinede yeşil, ötekinde kırmızı olur. Türkçe harmanlamada büyük `I` (ı'nın büyüğü) `i`'den önce gelir;
   Danca/Norveççe `aa`, Estonca `z`, Litvanca `y` de farklı sıralanır. Bugünkü savaşçı kimlikleri (`pc1`, `foe12`,
   `foe3-zombie`, …) küçük harf, rakam ve tire olduğu için fark çıkması olası değil ama **kanıtlanmadı**.
2. **Game Master'ın cihaz değiştirmesi.** Oda diriltmesi ya da GM'in telefona (APK) geçmesi: kayıt yalnız reducer'la oynatıldığı
   için geçmiş aynı kalır. Devam eden savaşta bir eşitlik bozması yeni cihazın diline göre farklı seçilebilir. Bu geçerli bir
   devamdır, kimse karşılaştırmaz; tutarsızlık değil.
3. **Oyuncu cihazındaki hamle önizlemesi.** Önizleme kartı (`ui/preview/`, `previewCommand`) `execute`'u kuru çalıştırır; oyuncunun
   dili farklıysa, eşitlik durumunda önizleme host'un gerçek sonucundan farklı hedef gösterebilir. Yalnız görünüm.
4. **İçerik yükleme sırası.** `content/store.ts` `loadLocalFolder` paket dosyalarını `localeCompare` ile sıralar (çakışan kimlikte
   ilk yüklenen kazanır). Dosya adları `ek-<sınıf>.json` (küçük ASCII); fark çıkmaz. El sıkışma içerik özeti değil build kimliği
   karşılaştırıyor (`room/protocol.ts` `SurumBilgisi`), içerik build'e gömülü.

### `Math.random` varsayılanları

`rules/dice.ts` (`rollDie`, `rollDice`, `rollExploding`, `rollD20`), `rules/attack.ts` (`resolveAttack`, `resolveSave`),
`rules/rest.ts` (`shortRest`) parametre verilmezse `Math.random` kullanır. **Ölçüm (2026-12-20):** varsayılanlar geçici olarak
kaldırılıp `tsc --noEmit` çalıştırıldı (`include: ["src"]`), sonra geri alındı: yalnız 2 çağrı varsayılana dayanıyor, ikisi de
test (`src/rules/combat.test.ts:183`, `src/rules/dice.test.ts:35`). `scripts/` altında doğrudan çağrı yok. **Bugün oyunu etkileyen
çağrı yok.** Risk geleceğe dönük: yeni bir çağrı `rng` vermeyi unutursa derleyici susar ve zar
- elle zar defterini (fiziksel zar kipi) atlar: `NeedDice` sonrası adım aynı zarlarla yeniden çalıştırıldığında farklı sonuç çıkar,
- `seeded`/`scripted` Rng'yi atlar: simülasyon ve testler tekrarlanmaz,
- odada zararsız kalır (zarı yalnız host atar, sonuç olayla gider), ama Game Master'ın kendi kaydının replay'i yine aynıdır (olay
  günlüğü), yalnız yeniden çalıştırma farklılaşır.

### Kapsam dışı ama not

- Farklı JS motorları (Chrome V8 / Safari JSC) aşkın matematik işlevlerinde (`Math.sin`, `exp`, `pow`) son bitte farklı sonuç
  verebilir. Bunlar yalnız olay üreten taraftaki geometri dosyalarında (`areaAttack.ts`, `rules/area.ts`, `motion.ts`, `wilds.ts`,
  `desert.ts`, `forest.ts`, `gemEggLine.ts`); reducer zincirinde yok. Oda için risk yok, bu görevde dokunulmaz.
- `toLocaleLowerCase('tr')` üç yerde (`paket/p136.ts`, `rules/subclasses.ts`, `journey/altSinifKapi.ts`): dil açıkça verilmiş,
  cihaza bağlı değil. Kalır.

## 2. Görev planı (CEKIRDEK-3)

Hedef: kural sürümü (158), `SAVE_VERSION` (43), karakter kayıt sürümü (4) ve bütün altın imzalar değişmesin. Tahmin yarım gün.

1. **Tek karşılaştırıcı.** `src/rules/order.ts` `cmpCode(a, b)` (UTF-16 kod birimi: `a < b ? -1 : a > b ? 1 : 0`). Çekirdekteki
   35 çağrı buna geçer: `src/battle` 28, `src/rules/advancement.ts` 1, `src/map/maps.ts` 2, `src/map/izgara/veri.ts` 1,
   `src/content/store.ts` 1, `src/content/paketDurum.ts` 2. Arayüz (`src/ui`, `src/screens`) ad sıralamaları dokunulmaz:
   kullanıcıya Türkçe/İngilizce alfabetik liste doğru olan odur.
2. **Eşitlik kanıtı (önce/sonra).** Değişiklikten önce ve sonra:
   - matris regresyonu (`src/sim/matrisRegresyon.test.ts`) ve kural sürümü regresyonlarından 3–4'ü (`govde158`, `kanca122Regresyon`,
     `yz114Regresyon`, `bossEsya113Regresyon`),
   - kayıt testi `src/app/kayitSurumleri.test.ts` (44 sürüm fikstürü),
   - **yeni dil testi:** aynı küçük sim imzasını (4 senaryo × 3 tohum) Node'u `LANG=tr_TR.UTF-8` ve `LANG=en_US.UTF-8` ile ayrı
     çalıştırıp karşılaştıran betik `scripts/cekirdek3-dil.mjs`; ayrıca kimlik kümesinde (`pc*`, `foe*`, çağrı ve kat kimlikleri)
     `localeCompare` ile `cmpCode`'un her ikili için aynı sırayı verdiğini denetleyen birim testi.
   - Bir fark çıkarsa: o çağrı değiştirilmez ve sana sorulur (seçenek: kural sürümü 159'a bağlamak).
3. **`Math.random` varsayılanları kalkar.** 7 imzada `rng` zorunlu; iki test `seeded(1)`/`scripted(...)` verir. `src/room/code.ts`
   (oda kodu üretimi) ve `src/room/adapters/websocket.ts` (parça kimliği) oyun durumuna girmez, kalır.
4. **Kilit testi.** `src/data/cekirdekBelirlenim.test.ts`: `src/battle`, `src/rules`, `src/map`, `src/room`, `src/content`,
   `src/journey` altında (testler hariç) `.localeCompare(` ve `= Math.random` yasak; istisna listesi testin içinde, gerekçeli.
5. **İsteğe bağlı (önerim: bu görevde yok):** `structuredClone` çekirdekte iki dosyada (`battle/srdD1.ts`,
   `map/izgara/derle.ts`). Android System WebView 98+'da var; APK'nın en düşük WebView sürümü kabuk görevinde (#1) seçilince karar.

Doğrulama: `npm run typecheck`, adım 2'deki testler, `npx vitest run src/app/modulBaslatma.test.ts src/app/kancaYaprak.test.ts`
(çekirdek içe aktarmaları değişir), `npm run build`. `check:harita` ve `check:ses` dokunulmaz.

DECISIONS girdisi son commit'te; `CLAUDE.md` "Mimari kurallar" "Rng enjeksiyonu" maddesine bir satır: sıralama `cmpCode` ile.

## 3. Karar istenenler

1. Plan bu kapsamla yapılsın mı (adım 1–4)? Risk oda açısından düşük çıktı; asıl kazanç testlerin makineden bağımsız olması ve
   gelecekteki `rng` unutmalarının derleyicide yakalanması.
2. Adım 2'de bir çağrıda sıra farkı çıkarsa: kural sürümü 159'a bağlamak mı, olduğu gibi bırakmak mı? Önerim: o durumda sana sorayım.

## 4. Uygulama sonucu (2026-12-20)

- **Geçen çağrılar (33):** `src/battle` 27, `src/rules/advancement.ts`, `src/map/maps.ts` 2, `src/map/izgara/veri.ts`,
  `src/content/store.ts`, `src/content/paketDurum.ts` (hikâye tablosu). Eşdeğerlik `src/rules/order.test.ts`: savaşçı kimlikleri
  (`pc*`, `foe*`, `masum*`, çağrı, takviye, kemik, zombi, yetenekle çağrı, yolculuk `<canavar>-<n>`), harita ve ızgara kimlikleri,
  yuva türleri, hasar türleri, içerik paket yolları ve paket alt sınıf anahtarlarında `cmpCode`, `Intl.Collator('tr')` ve
  `Intl.Collator('en')` her ikilide aynı sırayı verir.
- **Kalan iki çağrı (sıra farkı, karar bekliyor):**
  1. `battle/imza122.ts` zıpkın sırası: anahtar `turnKey` ("tur:sıra"). Kod biriminde "10:1" < "1:5", dil karşılaştırmasında
     "1:5" < "10:1" (dil, iki nokta üst üsteyi rakamdan önce koyar). 10. turdan sonra zıpkınların sırası değişirdi. Dile göre (tr/en)
     fark yok; fark yalnız kod birimiyle. Seçenek: olduğu gibi bırakmak ya da sayısal karşılaştırma (tur, sıra) ile kural sürümüne
     bağlamak.
  2. `content/paketDurum.ts` "en sık 5 ilkel" eşitliği: camelCase ilkel adları ("buyuluVurus" / "buyuVer", "olumdenDon" /
     "olumZari"). Yalnız `PAKET-DURUM.md` belgesinin sırası; oyuna etkisi yok.
- **Kanıt (önce = sonra):** `matrisRegresyon` (82/83 imzaları), `govde158`, `kanca122Regresyon`, `yz114Regresyon`,
  `bossEsya113Regresyon`, `kayitSurumleri` (44 fikstür): 79/79, varsayılan dil (en-US) ve `LANG=tr_TR.UTF-8`. Dil testi
  `node scripts/cekirdek3-dil.mjs`: 4 senaryo × 2 parti × 3 tohum, 3 kâğıt boss, 11./15. seviye 7 senaryo (18 imza) tr = en,
  önce = sonra; oyun süresince `localeCompare`'in her çağrısı tr/en/kod birimi sırasıyla karşılaştırıldı, fark yok.
- **Not:** dil testinin savaşlarında değişiklikten önce `localeCompare` yalnız 9 kez çağrıldı (kâğıt boss ve üst seviye yolları);
  çağrıların çoğu nadir yollarda (imza, paket, in olayı, yapay zekânın özel kararları). Bu yolların kanıtı anahtar kümesi testidir.
