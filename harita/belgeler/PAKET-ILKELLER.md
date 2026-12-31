# Ek paket ilkelleri (Görev P0)

Bu belge `src/content/ilkelSema.ts` tablosundan üretilir (`npx vite-node scripts/paket-ilkeller-belge.ts`); elle düzenleme. Şema, doğrulayıcı (`npm run check:icerik`) ve savaş yorumlayıcısı (`src/battle/paket/`) aynı tabloyu okur. Örnekler kurgusal ve SRD tarzıdır.

## Özet

Ek paket alt sınıfının her özelliği `ilkeller` dizisi taşıyabilir: `"ilkeller": [{ "tur": "ekHasar", ... }, ...]`. Eski alanlar (`effect`: stat, trait, reaction, effect) aynen çalışır; ikisi birlikte de yazılabilir. Paket düzeyinde `yaratiklar` dizisi `cagir` ilkelinin çağırdığı yaratıkları tanımlar.

İlkeller (78; P6: zarMuhru, engeldenGec eklendi):

| İlkel | Ne yapar | Tetikler | Mevcut sistem |
|---|---|---|---|
| `ekHasar` | Saldırı isabetinde ek hasar zarı. | `isabet` | Saldırı çözümü (`features.ts` `weaponAttackEvents`) → isabet kanca kaydı (`hitHooks.ts`); `ExtraDamage` (direnç/bağışıklık hedefe göre). |
| `direnc` | Hasar direnci, bağışıklığı ya da zaafı (koşula bağlı olabilir). | `pasif` | Süren etki `resist` / `immune` / `vulnerable` (`damageProfile`); koşullu olanlar komut sonu eşitlemesiyle eklenir/kalkar. |
| `aura` | Sahibiyle yürüyen aura (dost ya da düşmanlara etki). | `pasif`, `eylem`, `bonus` | K53 aura altyapısı (`auraCore.ts`; süren etkide `auras`, en güçlüsü uygulanır, turda bir). GM anahtarı `auraCore` kapalıysa sessiz etkisiz. |
| `tepki` | Tepkiyle çalışan koruma ya da karşılık. | `tepki` | P10: hedefAlindi hedef alınma kancasında (`registerTargeted`, zardan önce; avantajSifirla = hedefe bu komutluk `attackedAdv` + `attackedDis`), dusmanYaklasti yürüyüş adımı kancasında (`registerAfterStep`), buyuBasardi komut sonunda. P9: firsatSaldirisi/kurtulmaAttirildi komut sonu kancası (fırsat saldırısı `attack_resolved.opportunity`, `save_resolved.actorId`), isaretliVurdu/komsuHedefVuruldu saldırı sonrası kancası (`registerAfterAttack`), dusmanBuyuAtiyor büyü kancası (`registerCastHook`, Counterspell ile aynı an); hizSifir süren etki `speedZero` + `untilOwnTurnEnd` (yürüyüş fırsat saldırısından sonra durur, sürüm 38), hareketEt ışınlanma girişiyle yarı hız (`teleportEvent`; yol bulmaz, kısmi). Tepki sistemi (`reactions.ts`): banaIsabet → `ReactionSpec` (parry/reduce/halve/resist), hasarAldim+karsiVurus → retaliate; dostaIsabet etkileri ve iskalat/yonlendir/kritikIptal isabet tepki kancasında (`registerAllyHit`, hasar değiştirebilir); zorlaSonuc ikinci şans girişinde (`effectDice.ts` `secondChances`, `ExtraDie.reroll` success/forceFail). Karar `askReaction` (oyuncuya sorulur). |
| `gecicCan` | Geçici can. | `eylem`, `bonus`, `serbest`, `savasBasi`, `turBasi`, `oldurunce`, `isabet`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `buyuYuvasi` | `temp_hp` olayı (fazlası birikmez; yükseği kalır). |
| `iyilestirme` | İyileştirme (ve isteğe bağlı durum kaldırma). | `eylem`, `bonus`, `serbest`, `turBasi`, `oldurunce`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | `healed` / `condition_ended` olayları (en çok HP aşılmaz; ölüyü kaldırmaz). |
| `hasar` | Doğrudan hasar (kurtulmalı ya da kurtulmasız). | `eylem`, `bonus`, `serbest`, `turBasi`, `oldurunce`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `temas` | `save_resolved` olayı (imza eylemleriyle aynı yol: `resolveSave`, `saveDamage` Evasion, `adjustDamage`, `damageEffects`). |
| `durumUygula` | Durum uygular (kurtulmalı, süreli, tekrar kurtulmalı). | `eylem`, `bonus`, `isabet`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Süren etki `grants` + `repeatSave` (`effects.ts`), Cesaret `resistImmunityEvent` (`auraCore.ts`). |
| `isaret` | Hedefi işaretler; işaretliye avantaj ve diğer ilkellerin `isaretli:<id>` koşulu. | `bonus`, `eylem`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `isaretliOlunce` | Hedefte süren etki (`attackedAdvBy` işaretleyene, `attackedAdv` herkese; `wardSources`). |
| `cagir` | Paketin `yaratiklar` tanımından yaratık çağırır. | `eylem`, `bonus`, `savasBasi`, `sifirCan`, `oldurunce` | R3 çağırma (`summons.ts`): `summoned` olayı (yaratık olayın içinde, replay aynı), `summonCleanup` (0 HP, süre, sahip ölümü). |
| `boyut` | Büyüme: L asıl boyuttan bir, H iki kademe (190+ gerçek boyut); ek hasar zarı, erişim. | `bonus`, `eylem`, `pasif` | 190+: süren etki `size` + kademe `k109.sizeStep` (`boyut.ts` `boyutluEtki`): yer darsa sığan kademe, toplam en çok +2, aynı alt sınıfın kademeleri toplanmaz; yalnız büyüten düğme yer yoksa kullanılamaz. Pasif tetikte yalnız etiket. 189 ve altı: `size` etiketi. `hitDie`, `reachPlus` aynen. |
| `ucus` | Uçuş hızı. Kuyruk U1a (sürüm 61+) kademeleri: kalıcı (pasif), kısa süreli (bonus + `sureDakika` + `kullanim`), süzülme (`azamiIrtifaFt: 5` + `yeredegmez`), zorunlu inişli (`zorunluInis`); seviye eşiğinde parametre değişimi (`seviyeEsigi` + `esikSonrasi`). Sürüm 60 ve altında yalnız `hizFt` ve `sure`. | `pasif`, `bonus`, `eylem`, `savasBasi` | Süren etki `fly` (`flight.ts` `flySpeed`, `isAirborne`); U1a: `flightPrim.ts` `ucusAt`/`ucusBody` (etkide `flyCapFt`, `hover`, `pkGlide`), sınır `altitude.ts` `altitudeCapFt`, süzülme `flight.ts` `hovers`/`groundBound`, zorunlu iniş tur kancaları `glideTurnStartEvents`/`glideTurnEndEvents`, kullanım `content/paket.ts` örtük kaynak. |
| `isinlan` | Kendini görülen boş altıgene ışınlar. 156 `hasarAlinca` (`tepkiyle`): varış, menzilde görülen ve düşmanlardan en uzak boş altıgen. | `bonus`, `eylem`, `serbest`, `hasarAlinca`, `isabet` | K53 tek ışınlanma girişi (`teleport.ts` `teleportEvent`, `motion.ts` `withArrival`). |
| `hucum` | 212: düz hatta `mesafeFt` koşu; yoldaki ilk düşman (en çok `boyutSiniri`) kurtulamazsa öne katılıp son altıgene sürüklenir, `hasarlar`ı alır; geçilen altıgenler yüzey olur. | `eylem`, `bonus` | `paket/p212.ts` `hucumEvents` (`executeMove` serbest hareketle, `forcedMove`, `surfaceEvent`). Sürüm 212+. |
| `sicrayisSaldirisi` | 212: fırsat saldırısı tetiklemeden boş altıgene sıçrar, yolunun `menzilFt` yakınındaki düşmanlara toplam `enCok` silah saldırısı yapar. | `eylem`, `bonus` | `paket/p212.ts` `sicrayisEvents` (`teleportEvent`, `strikeApi`). Sürüm 212+. |
| `kritikYap` | 212: tutan ve kritik olmayan saldırın yük harcayarak kritiğe döner (sahibine sorulur). | `pasif` | Saldırı zarının eki (`reactionHooks.ts` `hedefEkZarlari`, `rules/attack.ts` `kritik`); kırılan silah reducer ve `core.ts` `kirikSilahsiz`. Sürüm 212+. |
| `ilkDarbe` | 212: silah sayılan kalkanınla (`kalkan` eşya kimliği) Attack eyleminde saldırınca (tutsun tutmasın) sonraki turunun başına dek aldığın ilk silah darbesi `miktar` azalır. | `pasif` | `paket/p212.ts` komut sonu kancası, süren etki `k109.flatReduce` + `e212.ilkDarbe` (reducer ilk silah isabetinde bitirir). Sürüm 212+. |
| `silahFormu` | 214: iki formlu silah (`Item.ikiForm`) bu forma geçer; kılıca dönünce sarmal çözülür. | `bonus`, `serbest` | `paket/p214.ts` `formDugmesi` (süren etki `ikiForm`; saldırı satırını seçmek de aynı geçişi yapar). Sürüm 214+. |
| `kiskac` | 214: zincir formuyla silah saldırısı; isabette `save` (`digerYetenek` varsa hedefin iyisi). Geçemeyen sarmalanır: Restrained, her tur başında saldırıda seçilen türden `zar`, o türe Vulnerability (direnci sayılmaz), altındaki altıgen `yuzey` karşılığına döner. Kaçış eylemle aynı DC (Athletics ya da Acrobatics). | `eylem` | `paket/p214.ts` `kiskacEvents` (`strikeApi`, süren etki `sarmal214` + `ongoing` + `direncKirar`, `surfaceEvent`). Sürüm 214+. |
| `buyuKaldir` | 211: vurulanın üstündeki bir büyü etkisini kontrol zarı atmadan kaldırır (Dispel Magic'in baktığı etkiler; birden çoksa ya da yalnız senin tarafının etkisi varsa seçim). 218: düğmeyle, `menzilFt` içindeki bir yaratığın ya da (`alan`) altıgenin büyü etkisi. | `isabet`, `eylem`, `bonus` | `paket/p211.ts` `buyuKaldirEvents` (`effect_ended`, `buff_removed`, `summon_vanished`, nedeni `dispelled`). Sürüm 211+. |
| `zorlaHareket` | İtme/çekme/yana kaydırma (isabette ya da eylemle). | `isabet`, `eylem`, `bonus`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | K53 tek zorla hareket girişi (`motion.ts` `forcedMove`: çarpma, düşme, zemin tetikleri). |
| `olumdenDon` | 0 HP'ye düşecekken ayakta kalır. | `sifirCan` | Death Ward yolu (`damage-effects.ts` `deathWard` etkisi; kullanılınca kaynak harcanır, gerekirse `healed`). |
| `ekSaldiri` | Ek silah saldırısı: kendin (bonus/öldürünce) ya da bir dostun (tepkisiyle); pasifte Saldırı eylemindeki saldırı sayısı. | `bonus`, `oldurunce`, `eylem`, `pasif`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Kayıtlı saldırı yolu (`reactions.ts` `strikeApi`); dost: dostun tepkisi harcanır (`reactionUsed`), en zayıf düşmana. |
| `zarEtkisi` | Zar ve savunma eklentileri: AC, kurtulma, avantaj/dezavantaj, bonus zar, inisiyatif. | `pasif`, `bonus`, `eylem`, `isabet`, `savasBasi`, `oldurunce`, `serbest`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Süren etki alanları `ac`, `saveMod`, `saveAdv`, `attackAdv`, `checkAdv`, `attackDis`, `saveDis`, `dice` (`effectDice.ts`); inisiyatif `initiativeBonus`. |
| `kaynak` | Kullanım havuzu tanımı (diğer ilkeller `kaynak.id` ile harcar). | `pasif` | Sınıf kaynakları (`data/class-features.json` `resources` biçimi; `classResources`, `rechargeResources`, savaş sonu karaktere yazılır). |
| `vahsiSekil` | 193: Wild Shape'i değiştirir (Druid): en yüksek CR, geçici can, Beast dışı ek biçimler. Biçime giriş, çıkış ve kurallar Wild Shape'in kendi yolundan. | `pasif` | `druid.ts` `sekilEki`: `wild_shape` komutu (`shapeLimits`, `wildShapeProblem`, `executeWildShape`), oluşturucunun biçim seçicisi. |
| `bicim` | Süreli biçim (dönüşüm): geçici can, AC, hız, direnç, ek hasar, uçuş, avantaj. | `atista`, `bonus`, `eylem`, `isabet`, `oldurunce`, `serbest`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Wild Shape/Karadul biçim yolu yerine tek süren etki (`tempHpNow`, `ac`, `speedFt`, `fly`, `resist`, `hitDie`, `attackAdv`); jeton değişmez. |
| `yuzeyOlustur` | Altıgenlere yüzey (yağ, buz, alev…) ya da geçici engel koyar. | `iska`, `eylem`, `bonus`, `oldurunce`, `isabet`, `buyuYuvasi`, `turBasi`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Yüzey olayı (`surfaces.ts` `surfaceEvent`; K55 çözücüsü komut sonunda tepkimeleri işler), K53 geçici engel (`barriers.ts` `barrierEvents`) ya da satır içi kurallı alan (`SpellZone.spec`: tur başı/sonu/giriş tetikleri, kurtulma, hasar, durum, zorlu arazi; `zones.ts`). |
| `buyuVer` | Her an hazır büyüler; isteğe bağlı kaynakla slotsuz. | `pasif` | Sınıf kiti `alwaysPrepared` ve kaynak `freeSpellList` (Favored Enemy yolu). P11 (sürüm 42+): `paket/p11cast.ts` (yalnız kendine, konsantrasyonsuz, kopya). P12 (sürüm 45+): `paket/p12.ts` rastgele liste (düğme `pk12:dilek:<özellik>`, seçimler `featureChoices["<özellik>/dilek<n>"]`, süren etki `grantSpell`). |
| `buyuDegisimi` | Büyü hasarına eklenti (türe/okula göre). | `pasif` | Büyü hasar ifadesi (`spells.ts` `damageExpr`; Empowered Evocation / Elemental Affinity yolu), yapım öncesi büyü dönüşümü (menzil, tür; Eldritch Spear/Transmuted yolu), kurtulma kipi (`durations.ts` `saveMode`). |
| `gorunmezlik` | Invisible durumu (saldırınca/büyü yapınca biter). | `bonus`, `eylem`, `oldurunce`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Süren etki `grants: ["Invisible"]` + `breakOnAct` (Invisibility yolu). |
| `moralEtkisi` | Moral havuzuna ekleme/çıkarma (K48; Moral kapalıyken sessiz yok sayılır). | `bonus`, `eylem`, `turBasi`, `oldurunce`, `isabet` | `moral_changed` olayı (`morale.ts` `moraleOn`). |
| `zarMuhru` | Savaş başında N adet d20 atılıp saklanır; bir d20 testinin doğal zarı saklı zarla değiştirilir (sonucu çevirecekse). | `pasif` | Savaş başında saklı zarlar sahibinde süren etki (`pkMuhur`, her zar ayrı etki); ikinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll` set/setSpoil); menzil reducer türetimi (`syncAuras` → `pkSans`). Harcanan zarın etkisi biter, kaynak düşer. |
| `engeldenGec` | Duvar, engel ve yaratıkların içinden geçer; fırsat saldırısı tetiklemez. | `bonus`, `eylem`, `pasif` | Engelden geçme (`phase.ts`: süren etki `phase`) ve `noProvoke`. |
| `hiz` | Hız artışı (pasif ya da süreli); P10: dosta ya da düşmana (eksi değerle yavaşlatma). | `pasif`, `bonus`, `eylem`, `savasBasi`, `isabet`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Süren etki `speedFt` (136: `speedMult`, `extraAction`). |
| `buyuluVurus` | Saldırılar büyülü sayılır: büyüsüz saldırıya direnç/bağışıklık (`buyusuzDirencler`) aşılır. | `pasif` | Süren etki `pkMagic`; hasar profili (`magicStrike.ts` `nonmagicalProfile`: silah ve canavar saldırısı). SRD 5.2.1 canavarlarında büyüsüz direnç yok; paket yaratıkları `buyusuzDirencler` ile tanımlar. |
| `zarDegistir` | İsabette hasar zarlarını değiştirir: en yükseğe çek, düşükleri yeniden at, ikiye katla ya da büyüt. P11: `kapsam: iyilestirme` (tetik pasif) büyü iyileştirmesinin zarlarına. | `isabet`, `pasif` | İsabet kancası (`hitHooks.ts`; bağlam artık saldırının zarlarını taşır): fark ek hasar olarak (`ExtraDamage`, direnç hedefe göre). Kurtulmalı büyü hasarı kapsam dışı (kısmi). |
| `koruma` | Pasif koruma: kritik vuruş bağışıklığı, konsantrasyon kurtulmasında avantaj, durumlara karşı kurtulma avantajı. | `pasif`, `bonus`, `eylem` | Süren etki `noCrit` (`rules/attack.ts`), `concAdv` (`damage-effects.ts` konsantrasyon), `saveAdvAgainst` (`effectDice.ts`). |
| `algi` | Algı: karanlık görüş, gerçek görüş (Truesight), görünmezi görme. | `pasif`, `bonus`, `eylem` | Süren etki `darkvision` (`darkvisionOf`), `pkTruesight` (`sight.ts` `senseSees`), `seeInvisible`. |
| `cagirGuclendir` | Sahibin çağırdığı her yaratık (büyü ya da paket) geçici can, AC ve isabette ek zar kazanır. | `pasif` | Komut sonu: bu komutta çağrılan (`summoned` olayı) ve sahibi bu ilkeli taşıyan yaratığa süren etki (`ac`, `hitDie`, `pkMagic`) ve `temp_hp`. |
| `ortakCan` | Dostları ortak can havuzuna bağlar (hasar havuzdan düşer). | `eylem`, `bonus` | Ortak can havuzu (`hpPool.ts`, `hp_pool_created`; A1). |
| `yuvaGeriKazan` | Bir büyü yuvası geri kazanılır (en çok `enCokSeviye`; büyücünün en yüksek uygun seviyesinde). | `bonus`, `eylem`, `oldurunce`, `turBasi`, `buyuYuvasi` | `slot_created` olayı (Flexible Casting yolu). Eşyada 208+ yalnız harcanmış yuva (en yüksek uygun seviye; yoksa güç kullanılmaz, hak harcanmaz); alt sınıfta ve 207 ve altında harcanmış mı bakılmaz: uygun en yüksek seviye. 155+ `buyuYuvasi` tetiğinde `okul` ve `dusukSeviye` harcanan slotun büyüsüne ve seviyesine bakar. |
| `meydanOkuma` | Hedef senden başkasına saldırırken dezavantajlı. | `bonus`, `eylem`, `isabet` | Hedefte süren etki `tauntBy` (`divine.ts` `wardSources`). |
| `saldirmadanSave` | Sana saldırmak isteyen önce kurtulma atar; başarısızsa başka hedef seçer ya da saldırı boşa gider. | `pasif`, `bonus`, `eylem` | Sanctuary yolu (süren etki `sanctuary`, olay `sanctuary_save`). Hasarsız hedefli büyü de sorulur (SRD Sanctuary büyüsünde 177+ yalnız hasarlı olan). |
| `kaynakYenile` | Bir kaynaktan kullanım geri kazanılır. | `savasBasi`, `turBasi`, `oldurunce`, `isabet`, `bonus`, `dusmanOlayi` | `feature_used` olayı (kalan artar); üst sınır savaşçıdaki `paket.kaynakBas`. |
| `tepkiHakki` | Ek tepki hakkı: her yaratığın turunda bir tepki (tur başına bir değil). | `pasif` | Süren etki `pkReactive` (reducer `turn_ended`: `reactive` özelliğiyle aynı yenilenme). Sürüm 38+. |
| `zarYenile` | Başarısız d20 testini yeniden attırır (kendin ya da menzildeki dost); ikiAtSec: iki zar atılır, iyisi seçilir. | `pasif` | İkinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll: d20` + `rerollMode: advantage`); menzil reducer türetimi (`syncAuras` → `pkSans`, tür `yenile`). Sürüm 38+. |
| `buyuPaylas` | Kendine yaptığın büyünün süren etkisi menzildeki bir dosta da uygulanır (aynı süre ve konsantrasyon). | `pasif` | Komut sonu: `cast_spell` ile büyücüye eklenen etki (`effect_added`, kaynak büyücü) en zayıf dosta kopyalanır (`…:pk-paylas`). Sürüm 38+. |
| `kontrolEt` | Düşmanı yönetir: kurtulmayı geçemezse süre boyunca senin tarafında savaşır. | `eylem`, `bonus`, `isabet`, `oldurunce` | Taraf değiştirme (`allegiance.ts`: süren etki `dominate`; Game Master anahtarı `allegianceSwap`). Sürüm 38+. |
| `zamanDurdur` | Zamanı durdurur: art arda N tur oynarsın (Time Stop yolu; başkasını etkileyince biter). | `eylem`, `bonus` | `time_stop` olayı (`spells69.ts` Time Stop ile aynı: art arda tur, başkasına etki edince biter). Sürüm 38+. |
| `flurryEk` | Flurry of Blows ek vuruş sayısı (vuruşlar farklı hedeflere dağıtılabilir; hedef her vuruşta seçilir). | `pasif` | Süren etki `pkFlurry` (`economy.ts` Flurry kalanı). Flurry vuruşuna bağlı etkiler `kosul: ["flurryVurusu"]` ile (ör. isabette `iyilestirme`). Sürüm 38+. |
| `olumZari` | Ölüm kurtulmasında başarı atınca can kazanırsın (ayağa kalkarsın). | `pasif` | Komut sonu: `death_save` (başarı) → `healed` (0 HP'den kalkış). Sürüm 38+. |
| `canArtisi` | Savaş başında en çok can artar (ve can). | `pasif` | Savaş kuruluşunda (`withPaket`) en çok can ve can artar (başlangıç olayı taşır; Aid yolu). Sürüm 38+. |
| `yetkinlik` | Alt sınıfın verdiği zırh/kalkan ve silah eğitimi (oluşturucu ve savaş: AC, yetkin saldırı, eğitimsiz zırh cezası yok). | `pasif` | `rules/classFeatures.ts` `packTraining` → `armorProficient` / `weaponProficient` (karakter sayfasının alt sınıf ve seviyesiyle). Oluşturucu ve savaş kuruluşu; kural sürümünden bağımsız (karakter verisi). |
| `ilham` | Bardic Inspiration yolunu değiştirir: başarısız kalan zar kalır ya da Bard'a döner, kaynak bitince küçük zarla bedava ilham, ilham zarı silah hasarına ya da isabet alınca AC'ye. | `pasif` | `bard.ts` `ilhamOf` (ödeme ve etki alanları `inspireKeep`/`inspireRes`/`inspireUses`), `rules/attack.ts` ikinci şans `keepOnFail` → reducer iadesi (`refund`), `paket/p11hooks.ts` isabet kancası (hasar) ve dosta isabet kancası (AC). Sürüm 42+. |
| `buyuSakla` | Büyüyü yapar ama saklarsın (slot ve eylem harcanır); sonra ateşlersin (bekleyen büyü). | `pasif` | `cast_spell.store` → süren etki `storedSpell`; ateşleme `spell_followup` `choice: "sakli"` (`paket/p11cast.ts`; slot yeniden harcanmaz). Sürüm 42+; dost tetiği sürüm 45+. |
| `gucDeposu` | Olay oldukça güç biriktirirsin; silah isabetinde biriken güç × zar ek hasar olarak boşalır. | `pasif` | Komut sonu sayaç (`pkCharge` süren etki; P12 `depo` kaynağı), isabet kancası boşaltır (seçim; `paket/p11hooks.ts`); P12 büyü hasarı ve karşı büyü `paket/p12.ts` (komut sonu). Sürüm 42+; P12 alanları 45+. |
| `zarYarisi` | Hedefle karşılıklı zar yarışı (d20 + beceri/yetenek); kazanırsan hedef işaretlenir (`kosul: zarYarisi`, avantajsız Sneak Attack). | `bonus`, `eylem` | Düğme (`use_feature`): iki d20 zar defterinden (elle zar dahil); kazanınca hedefte süren etki `pk-yaris:<sen>` + `sneakFor` (`features.ts` `canSneak`). Sürüm 42+. |
| `zarHavuzu` | Kaynakla sayılan kendi zarların: başarısız saldırıya/kurtulmaya ekle, silah isabetinde hasara ekle ya da vurulunca tepkiyle AC'ye. | `pasif` | Ortak `kaynak` alanı havuzu sayar (`kaynak` ilkeli). İkinci şans (`effectDice.ts`, `onFail`: başarıya çevirince harcanır), isabet kancası (seçim) ve dosta isabet kancası (tepki) `paket/p11hooks.ts`. Sürüm 42+. |
| `vertigo` | P12: öfkeye girince vertigo zarı (dN) atılır; tablodaki satırın etkisi öfke sürdükçe geçerli (patlama, ışınlanma, kör edici ışık, AC). Tablo sırası zar yüzüne eşit dağılır (4 satır d8: 1–2, 3–4, 5–6, 7–8) ya da satırda `yuzler`. | `pasif` | Komut sonu (`paket/p12.ts`): öfke başlayınca zar (zar defteri), süren etki `pkVertigo` (öfke bitince biter); düğmeler `pk12:vertigo:<özellik>:isinlan\|hemen\|tekrar` (`use_feature`). Sürüm 45+. |
| `vertigoKontrol` | P12: vertigo zarını yönet (aynı alt sınıfın `vertigo` ilkeline uygulanır). hasardaYenile: öfkedeyken hasar alınca tepkiyle zar yeniden atılır (yeni satır eskisinin yerine). ikiAtSec: vertigo zarı iki kez atılır, satırı sen seçersin. | `pasif` | `paket/p12.ts`: hasar sonrası tepki istemi (`askReaction`, tetik `damaged`), iki zar için seçim istemi (`askChoice`). Sürüm 45+. |
| `silahFirlat` | Yakın dövüş silahın fırlatılabilir olur ve saldırıdan sonra eline döner (Thrown özelliği + dönüş). | `pasif` | Savaş kuruluşunda (`withPaket`) Thrown özelliği olmayan her yakın dövüş silahına fırlatma seçeneği (`returns`; SRD Thrown: STR, tek el). Fırlatılan silah elden çıkmaz (döner). Sürüm 41+ (Kuyruk S2 el modeli). |
| `silahBagi` | Silahla bağ: zorla elinden alınamaz (Incapacitated değilken) ve yere düşmüşse düğmeyle eline çağrılır (aynı savaş alanında, uzaklık yok). | `bonus`, `eylem`, `serbest`, `pasif` | Savaşçıda `bonded` (savaş kuruluşu); zorlamayla bırakma (`dropEvents` `forced`, ör. Command "Drop") bağlı silahı düşürmez. Düğme: yerdeki bağlı silah `item_picked` (`bond`, nesne etkileşimi harcamaz). Sürüm 41+ (Kuyruk S2 el modeli). |
| `alanKurtulma` | 113: alan kurtulması (koni, çizgi, yayılım, küre): hasar bir kez atılır, her hedef ayrı kurtulur; başarısızlıkta hasar(lar), durumlar, itme/çekme, yere serme; hedef verilen durumdaysa ayrı dal (ör. uyku); alan geride kurtulma zarı cezalı zemin bırakabilir. | `eylem`, `bonus` | `rules/area.ts` alan altıgenleri (`areaAttack.ts` `pickArea`, `bestAim`), kurtulma `resolveSave` + `saveDice`, hasar `adjustDamage` + `damageEffects`, ikinci tür `map_effect`; durum süren etki `grants`; itme `motion.ts` `forcedMove`; zemin `SpellZone.p113` (komut sonu ve tur başında eşitlenir). Yorumlayıcı `src/battle/paket/p113.ts`. |
| `tasYankisi` | 113: tepkiyle hasar azaltan özelliğin (Stone's Endurance) zarına `ekZar` eklenir; azaltılan hasarın `oran` katı (aşağı) `menzilFt` içindeki saldırgana `hasarTuru` hasarı olarak döner. | `pasif` | KARAR101 her hasarda tepki (`karar101.ts` `stoneEnduranceFx`, kayıt `registerDamageReduceHook`) + komut sonu (`paket/p113.ts`; geri dönen hasar `map_effect`). |
| `iyilesmeYok` | 122: isabet edilen hedef, kullananın bir sonraki turunun sonuna kadar (ya da `sure` ile hedefin bir sonraki turunun başına / sonuna kadar) can kazanamaz. | `isabet` | Hedefte süren etki `noHeal` + `endAfterSourceTurn` (reducer `healed` olayını yok sayar; `effects.ts` kaynağın tur sonu). 121 ve altı savaşta çalışmaz. |
| `canCal` | 122: o isabette hedefe UYGULANAN (direnç sonrası) `hasarTuru` hasarının `oran` katı (aşağı) kadar can kazanırsın. (Görevdeki `canCal: { tur, oran, turdaBir }`: `tur` ilkel adıyla çakıştığı için alan adı `hasarTuru`; turda bir ortak `turdaBir` alanı.) | `isabet` | İsabet kancasının `after` dökümü (`hitHooks.ts` `dealtOf`: silahın payı = uygulanan toplam − ekler; tür başına), `healed` olayı. 121 ve altı savaşta çalışmaz. |
| `surekliHasar` | 136: süreli tur başı hasarı (kanama, çürük, yanma); kurtulmalıysa geçemeyene. | `isabet`, `eylem`, `bonus`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Süren etki `ongoing` (`noSave`, tur başı `effect_tick`), `endsOnHeal`, yanmada `extinguish`. |
| `saldiriEtkisi` | 136: hedefe göre saldırı zarı kipi ya da bonusu (koşullar hedefle değerlendirilir); `yon: bana` sana yapılan saldırılara. | `pasif` | Silah saldırısı kip kaynakları (`features.ts` `weaponAttackEvents`, kanca `p136hook.ts` `attackMods136`); silaha bağlı eşyada yalnız o silahla. |
| `buyuGucu` | 136: büyü kurtarma DC'si ve büyü saldırısı eklentisi (koşulsuz pasif). | `pasif` | Savaşçı kurulurken `spellSaveDc`/`spellAttack` (136+ savaş). |
| `beceriBonusu` | 136: beceri kontrollerine sabit eklenti (eksi olabilir) ya da avantaj (pasif; koşullu da). | `pasif` | Süren etki `skillPlus136` (`rules/skills.ts` `skillBonus`; koşullu da) ve avantaj `checkAdvSkill` (136+ savaş). |
| `elementSec` | 199: bu tur silahsız ve Monk silahı vuruşlarının hasar türünü seçersin (eylemsiz; aynı turdaki `alanKurtulma.elementler` de onu kullanır). | `serbest` | Süren etki `pkElement` (tur sonunda biter; `paket/p199.ts`), silah saldırısının hasar türü `features.ts` `weaponAttackEvents`. Sürüm 199+. |
| `silahOzelligi` | 136: eşya silahının özelliği (bağlı silah): saldırı/hasar yeteneği seçimi, hasar türü, Heavy yok, erişim; hasar zarı, ustalık, Light, Two-Handed, menzil (katalog silahının taban silahtan farkı). | `pasif` | Savaşçı kurulurken bağlı silahın saldırı seçenekleri (`create.ts`; 136+ savaş). |
| `bumerang` | 147 (Görev BUMERANG): bağlı silahın atış seçeneği bumerang olur: tur N atılır, N + 1 uçuşta, N + 1 + bekleme hazır (savaş turu sayacı); aynı turda ikinci atış yok, hiç yere düşmez, sahibi bayılınca elinde kalır. | `pasif` | Savaşçı kurulurken bağlı silahın menzilli seçeneğine `bumerang` (`create.ts`); kapı `battle/bumerang.ts` `bumerangProblem`, kayıt olayı `boomerang_thrown` (147+ savaş). |
| `aniOlum` | 136 (Tur 5): anında ölüm (Nine Lives Stealer, Vorpal Sword, Talisman of Pure Good). Kurtulmalı: geçemeyen ölür (Death Ward bir kez boşa çıkarır), geçen `basariZar` hasarı alır. `kafa`: kurtulmasız kafa kesme; kesilemeyen (kesme hasarına bağışık, başsız tür: ooze, elemental, plant; Gargantuan) ya da Legendary Resistance harcayan `yerineZar` alır. | `isabet`, `eylem` | Ölüm `damageEffect` (can + azami can: `instant_death`; Power Word Kill yolu, `spells69.ts`); kurtulma `resolveSave` + `saveMode`; `paket/p136.ts` `aniOlumRun`. |
| `bedel` | 136: kendine direnç dışı hasar (güç bedeli). | `eylem`, `bonus` | `effect_tick` (direnç uygulanmaz). |
| `sonrakiIsabet` | 136: sonraki isabetli saldırına ek hasar (bir kez); istenirse o turdaki saldırılara avantaj ya da bonus. | `bonus`, `eylem`, `isabet`, `oldurunce`, `turBasi`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` | Sahibinde süren etki `p136Next` (isabet kancası harcar), `attackAdv`/`attackBonus136`. |
| `gizliKal` | 136: saldırı gizliliği (Hide) bozmaz: tetiklendiği tur (isabet/düğme) ya da pasif `iskalarsa` ile yalnız bütün saldırılar ıskalayınca. | `pasif`, `isabet`, `bonus` | Tetiklenince `trait_turn` `p136:gizliKal`; `stealth.ts` `attackRevealEvents` atlar. |

## Ortak kurallar

- **Tetik** (`tetik`): `pasif`, `eylem`, `bonus`, `serbest`, `isabet`, `turBasi`, `turSonu`, `savasBasi`, `oldurunce`, `hasarAlinca`, `sifirCan`, `tepki`, `buyuYuvasi`, `dusmanOlayi`, `isaretliOlunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `temas`, `atista`, `iska`. Yazılmazsa ilkelin ilk izinli tetiği.
- **Düğme:** aynı özellikte aynı düğme tetikli (`eylem`, `bonus`, `serbest`) ilkeller tek düğmede birleşir ve sırayla çalışır; düğme bir hedef (dost/düşman) ve/veya bir altıgen ister (ilkellerin ihtiyacına göre). Kaynağı düğmedeki ilk `kaynak` alanlı ilkel belirler; düğme başına bir kez harcanır. `eylem` eylem, `bonus` bonus eylem harcar, `serbest` harcamaz.
- **Otomatik tetikler:** `isabet` (kendi saldırın isabet edince; ek hasar zarı hasardan önce, diğerleri sonra), `turBasi`/`turSonu` (kendi turun), `savasBasi` (savaş başlarken), `oldurunce` (komutunla bir düşman 0 HP'ye düşünce), `hasarAlinca` (hasar alınca), `sifirCan` (0 HP'ye düşecekken), `tepki` (tepki hakkı; oyuncuya sorulur). `pasif` sürekli (koşullu olanlar her komut sonunda eşitlenir).
- **Formül:** sayı, zar ve belirteçler: `$pb (yeterlilik)`, `$pbYari (yarısı, en az 1)`, `$lvl (karakter seviyesi)`, `$lvl2 (iki katı)`, `$str…$cha (değiştirici, en az 0)`, `$buyu (büyü değiştiricisi)`. En çok bir zar terimi; yalnız `+` ve `-` (çarpma yok): `"1d8+$wis"`, `"$lvl+2"`. Seviye tablosu: `{ "3": "1d6", "11": "2d6" }` (karakter seviyesine göre en yüksek eşik).
- **Koşul** (`kosul`, hepsi doğru olmalı): `ofke`, `yarimCanAlti`, `zirhsiz`, `avantajli`, `dostBitisik`, `konsantrasyon`, `buyuTurunda`, `seviyeliBuyuTurunda`, `hedefBuyuk`, `flurryVurusu`, `ilkTur`, `zarYarisi`, `yariCan`, `yarali`, `kalkansiz`, `hedefYariCan`, `hedefTamCan`, `kritik`, `hedefOynamadi`, `yutuldu`, `hedefTutan`, `hedefKonsantrasyon`, `gizli`, `kendiLos`, `hedefLos`, `kendiParlak`, `hedefParlak`, `hedefSuda`, `kendiSuda`, `yuksekten`, `hedefUcan`, `hedefYasayan`, `kendiTurunda`, `tekSilah`, `kalkanli`, `hedefMetal`, `hedefYaniyor`, `hedefBuzda`, `hedefSekilli`, `binekte`, `kosu20`, `dashTurunda`, `ziplamaTurunda`, `kendiYerde`, `kritikDegil`, `bagliSilah`, `bagliBuSilah`, `catlakYok`, `kendiSekilli`, `gecicCanli`, `canCeyrekAlti`, `hedefBaskasi`, `hedefMeydan`, `cilginDegil`, `lanetledim`, `sarmalimda`, `sessizlikteDegil`, `savasDurusu`, `bicim:<id>` (bu özelliğin `bicim` ilkeli etkin), `isaretli:<id>` (hedef senin bu işaretinle işaretli).
- **Kaynak:** `{ "id": "...", "maliyet": 1 }`; kimlik aynı alt sınıftaki bir `kaynak` ilkelinin `id`'si ya da sınıf kaynağı (`rage`, `focus`, `channelDivinity`, `bardicInspiration`, `sorceryPoints`, `wildShape`, `layOnHands`…). Kaynak bitince düğme kapanır, otomatik tetik çalışmaz.
- **Süre:** tur sayısı ya da `"kalici"`. Kurtulma DC'si: `"buyu"`, sayı ya da yetenek listesi (8 + PB + en iyisi).
- **Kısmi:** tabloda **Kısmi** işaretli alan kalmadı (P6). Yaklaşık kalan birleşimler: tepkide `hasarAldim` yalnız `karsiVurus` ile, `kritikIptal` hasarı yarıya indirir (kritik zarları ayrıca bilinmez). Böyle bir birleşim kullanan özellik `"kismi"` yazılmalı (`check:icerik` uyarır).

### Ortak alanlar (her ilkelde)

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `tur` | metin | evet | — | İlkelin adı (aşağıdaki listeden). |
| `id` | kimlik | hayır | — | Bu ilkelin kimliği (özellik içinde benzersiz; `bicim:<id>`, `isaretli:<id>` koşulları ve `kaynak` tanımı buna başvurur). |
| `tetik` | seçenek: `pasif`, `eylem`, `bonus`, `serbest`, `isabet`, `turBasi`, `turSonu`, `savasBasi`, `oldurunce`, `hasarAlinca`, `sifirCan`, `tepki`, `buyuYuvasi`, `dusmanOlayi`, `isaretliOlunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `temas`, `atista`, `iska` | hayır | — | Ne zaman çalışır (ilkelin izin verdikleri; yazılmazsa ilki). |
| `hedef` | seçenek: `kendi`, `dost`, `dostVeyaKendi`, `dostlar`, `dusman`, `dusmanlar`, `bitisikDusmanlar`, `alan`, `vurulan`, `olaydaki`, `vurulanCevresi`, `cagri` | hayır | — | Kime (ilkelin izin verdikleri; yazılmazsa ilki). |
| `kaynak` | kaynak başvurusu | hayır | — | Harcanan kaynak: `{ "id": "<kaynak ilkeli id ya da sınıf kaynağı (rage, focus, channelDivinity…)>", "maliyet": 1 }`. Düğmede yalnızca ilk kaynaklı ilkel harcar (düğme başına bir kez). |
| `kosul` | koşul listesi | hayır | — | Hepsi doğruysa çalışır: ofke, yarimCanAlti, zirhsiz, avantajli (isabet), dostBitisik (hedefe bitişik dost), konsantrasyon, buyuTurunda (bu tur büyü yaptın), seviyeliBuyuTurunda (bu tur slotlu büyü), hedefBuyuk (hedef senden büyük), bicim:<id>, isaretli:<id> (hedef bu işaretle işaretli), harita:<bölge> (savaş haritasının bölgesi); P9: flurryVurusu (bu tur Flurry of Blows kullanıldı), ilkTur (savaşın 1. turu); P11: zarYarisi (hedefe karşı `zarYarisi` kazanıldı); 110: yariCan (canın yarısı ya da altı), yarali, kalkansiz, hedefYariCan, hedefTamCan, kritik (isabet kritik), hedefOynamadi (savaşın 1. turunda hedef henüz oynamadı), hedefDurum:<A>/<B>, hedefTur:<a>/<b>, hedefBoyut:<boy> (en az); 122: kendiDurum:<A>/<B> (kendinde durumlardan biri), yutuldu (bir yaratığın midesindesin), hedefTutan (hedef seni tutuyor), hedefsiz bağlamda (pasif, düğme) dostBitisik = senin 5 ft içinde bilinci açık bir dost. |
| `turdaBir` | true/false | hayır | `false` | Turda en çok bir kez (her savaşçının kendi turu sayılır). |
| `s155` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: 155+ savaşta savaş başında ilkelin üstüne yazılan alanlar (aynı ilkelin alanları; `tur` ve iç içe katman yok); 154 ve altında atılır (`paket/paket155.ts`). |
| `s156` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: 156+ savaşta savaş başında ilkelin üstüne yazılan alanlar (aynı ilkelin alanları; `tur` ve iç içe katman yok); `"kapali": true` ilkeli 156+ savaştan çıkarır (yerine `surumMin` ilkeli gelir); 155 ve altında atılır (`paket/paket155.ts`). |
| `s195` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 195+ savaşta (`"kapali": true` ilkeli 195+ savaştan çıkarır); 194 ve altında atılır (`paket/paket155.ts`). |
| `s196` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 196+ savaşta (`"kapali": true` ilkeli 196+ savaştan çıkarır); 195 ve altında atılır (`paket/paket155.ts`). |
| `s197` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 197+ savaşta (`"kapali": true` ilkeli 197+ savaştan çıkarır); 196 ve altında atılır (`paket/paket155.ts`). |
| `s198` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 198+ savaşta (`"kapali": true` ilkeli 198+ savaştan çıkarır); 197 ve altında atılır (`paket/paket155.ts`). |
| `s199` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 199+ savaşta (`"kapali": true` ilkeli 199+ savaştan çıkarır); 198 ve altında atılır (`paket/paket155.ts`). |
| `gorus` | true/false | hayır | `false` | 202 `hedef: dusman` düğmesi: hedefi görmen gerekir (menzil, engel, gizlenme, görünmezlik; `range.ts` `checkReach`). |
| `s202` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 202+ savaşta (`"kapali": true` ilkeli 202+ savaştan çıkarır); 201 ve altında atılır (`paket/paket155.ts`). |
| `s211` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 211+ savaşta (`"kapali": true` ilkeli 211+ savaştan çıkarır); 210 ve altında atılır (`paket/paket155.ts`). |
| `s218` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 218+ savaşta (`"kapali": true` ilkeli 218+ savaştan çıkarır); 217 ve altında atılır (`paket/paket155.ts`). |
| `s219` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 219+ savaşta; 218 ve altında atılır (`paket/paket155.ts`). |
| `s220` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 220+ savaşta; 219 ve altında atılır (`paket/paket155.ts`). |
| `s222` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 222+ savaşta; 221 ve altında atılır (`paket/paket155.ts`). |
| `s228` | nesne/liste (açıklamadaki biçim) | hayır | — | Sürüm katmanı: `s156` ile aynı biçimde, 228+ savaşta; 227 ve altında atılır (`paket/paket155.ts`). |
| `catlakKapatir` | true/false | hayır | `false` | 218: ateş ve ışıltı hasarını birlikte taşıyan bir vuruş ya da büyü bu gücü o turun sonuna dek kapatır (Kozmik Alev Çatlağı; tepki, ölümden dönüş, konsantrasyon eki, görünmezlik). |
| `dugme` | kimlik | hayır | — | 198: düğme tetiğinde ayrı düğme (aynı özelliğin aynı tetikli, aynı `dugme` adlı ilkelleri bir düğme; adsızlar öbür düğme). |
| `buyuSaldirisi` | true/false | hayır | `false` | 198 isabet tetikli ilkel: büyü saldırısı isabetinde de (hangi sınıfın büyüsü olursa olsun; Hazırla, sürdürülen ve yinelenen büyü dahil). `turdaBir` silahla ortaktır. |
| `surumMin` | tamsayı | hayır | — | 156: ilkel yalnız bu kural sürümü ve üstündeki savaşta var (altında savaş başında çıkar; `s156.kapali` ilkelin yeni hâli). |
| `surumMax` | tamsayı | hayır | — | 193: ilkel yalnız bu kural sürümü ve altındaki savaşta var (üstünde savaş başında çıkar; yerini `surumMin`li yeni ilkel alır). |
| `buSilahla` | true/false | hayır | `false` | 220 `oldurunce` ve `tepki` `firsatSaldirisi`: yalnız eşyanın kendi silahının vuruşuyla (büyü, başka silah, süren hasar değil). |
| `besFt` | true/false | hayır | `false` | 220 `yakinVuruldum`/`iskalandim`: yalnız saldıran 5 ft içindeyse (erişimli silahla uzaktan vuran değil). |
| `yakinDovus` | true/false | hayır | `false` | 222 `yakinVuruldum`/`iskalandim`: yalnız yakın dövüş saldırısında (bitişikten atılan ok, büyü ışını ve Magic Missile değil). |
| `saldiriAdi` | metin | hayır | — | 222 isabet tetikli ilkel (ek hasar dışı): yalnız adı bu olan saldırının isabetinde (aynı özelliğin `ekSaldiri.silah.ad` atışı). |
| `kaplama` | true/false | hayır | `false` | 220: silaha sürülen kaplamanın gücü (`kosul: bicim:<id>`): sürüldükten sonra ilk saldırılan silaha bağlanır, yalnız onunla işler; Unarmed Strike değil. |
| `bagli` | true/false | hayır | `false` | 136: aynı özelliğin bu tetikteki kaynaklı ilkeli bu olayda çalıştıysa çalışır; kendisi kaynak harcamaz (bir yükle birden çok etki). |
| `tepkiyle` | true/false | hayır | `false` | 136 otomatik tetiklerde: tepki hakkı harcanır (yoksa çalışmaz; oyuncuya tepki sorusu). Aynı özelliğin `bagli` ilkelleri onunla çalışır. |
| `olayTurleri` | hasar türü listesi | hayır | — | 136 `hasarVerince`/`yakinVuruldum`: yalnız bu hasar türleri. |
| `herDurum` | true/false | hayır | `false` | 203 `durumVerince`: kendi komutunla düşmanın üstünde beliren her durum sayılır (büyü, Topple, Shove, Grapple, sınıf özelliği, itilince düşme; Exhaustion, Slow ve Sap dahil). Yazılmazsa ve 202 ve altında yalnız kaynağı yazılı durumlar (eşya, alt sınıf, süren etki). |
| `vexDahil` | true/false | hayır | `false` | 205 `herDurum` ile: verdiğin Vex işareti de sayılır (yalnız kartı Vex'i de yazan eşyada). |
| `vurulanHaric` | true/false | hayır | `false` | 136 `vurulanCevresi`: vurulanın kendisi hariç. |
| `olayBuyu` | metin | hayır | — | 136 `buyuVerince`: yalnız bu büyünün etkisi (ad, ör. Bless); Tur 5 `hasarVerince`: yalnız bu büyünün hasarı (Magic Missile). |
| `saldiriTuru` | seçenek: `silah`, `yakin`, `menzilli`, `buyu`, `hepsi` | hayır | — | 136 isabet tetikli ilkel (ek hasar dışı): yalnız bu saldırı türünün isabetinde. |
| `olayKaynagi` | seçenek: `hepsi`, `buyu`, `silah`, `cantrip`, `silahsiz`, `alan`, `aura`, `shove`, `shoveItme` | hayır | — | 205 `durumVerince`: shove = tutan Shove hamlen (itme ya da devirme), shoveItme = yalnız itmesi (ikisi de yalnız bunu yazan ilkelde sayılır). 202: aura (paketinin aurasının verdiği hasar; yalnız bunu yazan ilkelde sayılır). 136 olay tetikleri: büyü (büyü komutu), cantrip, silah (silah saldırısı), silahsız (Unarmed Strike), alan (büyü olmayan alan: nefes, sınıf/tür yeteneği alanı) ya da hepsi. |
| `konsantrasyon` | true/false | hayır | `false` | 218 `hiz` / `zarEtkisi`: etki konsantrasyon ister (önceki konsantrasyon biter; bozulunca etki de biter). |
| `secimli` | true/false | hayır | `false` | 218 otomatik tetik: aynı özelliğin `secimli` ilkellerinden yalnız biri çalışır; hangisi olduğunu sahibi seçer (adı `ad`). |
| `kontrol` | nesne/liste (açıklamadaki biçim) | hayır | — | 218 düğme: önce beceri kontrolü atılır `{ "beceri": "performance", "dc": 15 }`; tutmazsa kaynak harcanır, güç açılmaz. |
| `buyuBasina` | true/false | hayır | `false` | 218 `turdaBir` ile: hak bir büyünün bütün hedeflerine birden işler (alan büyüsünde her hedefe). |
| `hasarsiz` | true/false | hayır | `false` | 218 `saldirmadanTurSonu`: turunda hiçbir düşmana hasar vermediysen (ıskalayan saldırı sayılmaz). |
| `ad` | metin | hayır | — | Düğme/günlük adı (yoksa özelliğin TR adı). |
| `saldiriYerine` | true/false | hayır | `false` | 137 eylem düğmesi: Attack eyleminin bir saldırısının yerine (kalan saldırılar sürer; eylem harcanmadıysa Attack eylemini başlatır; fırlatılan bomba). |

## `ekHasar`

Saldırı isabetinde ek hasar zarı.

- Tetikler: `isabet` (varsayılan `isabet`).
- Sistem ve kanca: Saldırı çözümü (`features.ts` `weaponAttackEvents`) → isabet kanca kaydı (`hitHooks.ts`); `ExtraDamage` (direnç/bağışıklık hedefe göre).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `tekZar` | true/false | hayır | `false` | 218: kritikte zar iki kat atılmaz (yalnız kritikte gelen ek zar). |
| `enCok` | tamsayı | hayır | — | 218: sabit ek hasarın üst sınırı. |
| `silahsizHaric` | true/false | hayır | `false` | 218: Unarmed Strike'a eklenmez (yalnız silah saldırısı). |
| `zar` | formül | evet | — | Ek hasar (`"1d8"`, `"2d6+$wis"`, seviye tablosu `{ "3": "1d6", "11": "2d6" }`); kritikte zarlar iki kat. |
| `hasarTuru` | hasar türü | hayır | `"silah"` | Hasar türü; "silah" saldırının türü. |
| `saldiri` | seçenek: `silah`, `yakin`, `menzilli`, `buyu`, `hepsi`, `firlatma` | hayır | `"silah"` | Hangi saldırılar: silah (yakın+menzilli silah), yakin, menzilli, buyu (büyü saldırısı), hepsi; 136 firlatma: fırlatılan silah (Thrown) ya da Sling gibi atış silahı. |
| `nesneye` | true/false | hayır | `false` | 211: aynı ek zar nesneye ve büyü duvarı paneline isabette de (koşullara bakılmaz). |
| `yanHedef` | true/false | hayır | `false` | P10: ek hasar vurulan yerine ona bitişik başka bir düşmana (yoksa vurulana). |

Örnek:

```json
{"tur":"ekHasar","zar":{"3":"1d6","11":"2d6"},"hasarTuru":"radiant","saldiri":"silah","turdaBir":true}
```

## `direnc`

Hasar direnci, bağışıklığı ya da zaafı (koşula bağlı olabilir).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `resist` / `immune` / `vulnerable` (`damageProfile`); koşullu olanlar komut sonu eşitlemesiyle eklenir/kalkar.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `tepkime` | true/false | hayır | `false` | 218 bagisiklik: yalnız yüzey tepkimesinin (suda yayılan yıldırım) hasarına ve durumlarına karşı. |
| `turler` | hasar türü listesi | hayır | — | Hasar türleri (`hasarKaynagi: buyu` yoksa gerekli). |
| `tip` | seçenek: `direnc`, `bagisiklik`, `zaaf`, `azalt`, `del` | hayır | `"direnc"` | Direnç (yarı), bağışıklık (sıfır), zaaf (iki kat); 113: azalt = türlerden gelen hasar direnç sonrası `miktar` azalır (en az 0); 136: del = sahibinin verdiği bu türlerdeki hasar hedefin direncini yok sayar (bağışıklık sürer). |
| `miktar` | formül | hayır | — | 113 azalt: sabit azaltma (hasar başına); 136: eksi değer alınan hasara eklenir (eşya bedeli). |
| `hasarKaynagi` | seçenek: `hepsi`, `buyu` | hayır | `"hepsi"` | P11: buyu = yalnız büyülerden gelen hasara (her türüne) direnç; sürüm 42+. |

Örnek:

```json
{"tur":"direnc","turler":["cold","necrotic"],"kosul":["ofke"]}
```

## `aura`

Sahibiyle yürüyen aura (dost ya da düşmanlara etki).

- Tetikler: `pasif`, `eylem`, `bonus` (varsayılan `pasif`).
- Sistem ve kanca: K53 aura altyapısı (`auraCore.ts`; süren etkide `auras`, en güçlüsü uygulanır, turda bir). GM anahtarı `auraCore` kapalıysa sessiz etkisiz.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yaricapFt` | tamsayı | evet | — | Yarıçap (ft). |
| `suzgec` | seçenek: `dostlar`, `dusmanlar`, `hepsi`, `digerleri` | hayır | `"dostlar"` | Kimleri etkiler (dostlar sahibini de kapsar; digerleri sahibi hariç herkes). |
| `zaman` | seçenek: `pasif`, `turBasi`, `turSonu`, `girince` | hayır | `"pasif"` | Etki ne zaman işler (pasif: aura içindeyken sürekli). |
| `etki` | seçenek: `kurtulmaBonusu`, `hasar`, `durum`, `durumBagisikligi`, `gecicCan`, `iyilestirmeYok`, `olumKurtulmaAvantaji`, `olumKurtulmaDezavantaji`, `moral`, `direnc`, `kurtulmaDezavantaji`, `hizSifir` | evet | — | Etki türü (P7: direnc = auradakilere `turler` direnci; kurtulmaDezavantaji = auradakilerin kurtulmaları dezavantajlı; ikisi de pasif). |
| `turler` | hasar türü listesi | hayır | — | direnc etkisinin türleri (P7). |
| `hasarKaynagi` | seçenek: `hepsi`, `buyu` | hayır | `"hepsi"` | P11 direnc: buyu = auradakiler büyü hasarına (her türüne) dirençli; sürüm 42+. |
| `miktar` | formül | hayır | — | kurtulmaBonusu / gecicCan / moral miktarı (en az 1). |
| `zar` | formül | hayır | — | hasar etkisinin zarı. |
| `hasarTuru` | hasar türü | hayır | — | hasar etkisinin türü. |
| `durum` | durum | hayır | — | durum etkisinin durumu. |
| `durumlar` | durum listesi | hayır | — | durumBagisikligi listesi. |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `cesaret` | tamsayı | hayır | — | Kurtulmayı başaran bu auraya N tur bağışık (Cesaret sayacı). |
| `yaratikTurleri` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | 136: yalnız bu yaratık türlerine işler. |
| `sure` | süre | hayır | `10` | Eylem/bonus ile açılan auranın süresi. |
| `hedefDurum` | durum | hayır | — | MORA-GUC-BAGLA (119): yalnız bu durumdaki yaratıklar (K54b `requires`; Korku Beslemesi: Frightened). |
| `korkan` | true/false | hayır | `false` | 199: yalnız SENDEN korkanlar (Frightened durumunu sen verdin). |
| `duyma` | true/false | hayır | `false` | KANCA-122 (122+): duyulan aura; Deafened ya da sessizlikteki (Silence) yaratığa işlemez. |
| `dcKademe` | tamsayı | hayır | — | KANCA-122 (122+): sahibi canının her 1/N kadarını yitirdikçe kurtulma DC değeri 1 düşer (ör. 4: %75 altı −1, %50 −2, %25 −3). |

Örnek:

```json
{"tur":"aura","yaricapFt":10,"suzgec":"dostlar","etki":"kurtulmaBonusu","miktar":"$cha"}
```

## `tepki`

Tepkiyle çalışan koruma ya da karşılık.

- Tetikler: `tepki` (varsayılan `tepki`).
- Sistem ve kanca: P10: hedefAlindi hedef alınma kancasında (`registerTargeted`, zardan önce; avantajSifirla = hedefe bu komutluk `attackedAdv` + `attackedDis`), dusmanYaklasti yürüyüş adımı kancasında (`registerAfterStep`), buyuBasardi komut sonunda. P9: firsatSaldirisi/kurtulmaAttirildi komut sonu kancası (fırsat saldırısı `attack_resolved.opportunity`, `save_resolved.actorId`), isaretliVurdu/komsuHedefVuruldu saldırı sonrası kancası (`registerAfterAttack`), dusmanBuyuAtiyor büyü kancası (`registerCastHook`, Counterspell ile aynı an); hizSifir süren etki `speedZero` + `untilOwnTurnEnd` (yürüyüş fırsat saldırısından sonra durur, sürüm 38), hareketEt ışınlanma girişiyle yarı hız (`teleportEvent`; yol bulmaz, kısmi). Tepki sistemi (`reactions.ts`): banaIsabet → `ReactionSpec` (parry/reduce/halve/resist), hasarAldim+karsiVurus → retaliate; dostaIsabet etkileri ve iskalat/yonlendir/kritikIptal isabet tepki kancasında (`registerAllyHit`, hasar değiştirebilir); zorlaSonuc ikinci şans girişinde (`effectDice.ts` `secondChances`, `ExtraDie.reroll` success/forceFail). Karar `askReaction` (oyuncuya sorulur).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `varisSec` | true/false | hayır | `false` | 218 `sonraIsinlanFt`: varış altıgenini sahibi seçer (öneri düşmanlardan en uzak yer). |
| `olay` | seçenek: `banaIsabet`, `dostaIsabet`, `hasarAldim`, `zarTesti`, `dostaVuruldu`, `firsatSaldirisi`, `dusmanBuyuAtiyor`, `isaretliVurdu`, `komsuHedefVuruldu`, `kurtulmaAttirildi`, `hedefAlindi`, `dusmanYaklasti`, `buyuBasardi`, `hasarAlinca` | hayır | `"banaIsabet"` | Tetikleyen olay: sana isabet, menzildeki dosta isabet, yakın dövüşte hasar aldın, menzildeki bir yaratığın d20 testi (yalnız zorlaSonuc), menzildeki dosta saldırı isabet edip hasar verdi (P7; saldırgana karşılık); P9: firsatSaldirisi (senin fırsat saldırın isabet etti; tepki zaten harcandı, ek tepki harcanmaz), dusmanBuyuAtiyor (menzildeki düşman büyü yapmaya başlıyor; Counterspell anı), isaretliVurdu (senin `isaret`inle işaretli düşman sana ya da dostuna isabet etti), komsuHedefVuruldu (sana bitişik düşmana bir dostun isabet etti), kurtulmaAttirildi (senin etkinle bir düşman kurtulma attı; `sonuc` ile süzülür); P10: hedefAlindi (menzildeki dosta ya da sana saldırı zarı atılmak üzere), dusmanYaklasti (düşman yürüyüşte sana bitişik oldu), buyuBasardi (büyün isabet etti ya da hedef kurtulmayı geçemedi). |
| `etki` | seçenek: `acBonusu`, `hasarAzalt`, `yariya`, `direnc`, `karsiVurus`, `iskalat`, `yonlendir`, `kritikIptal`, `zorlaSonuc`, `saldiriYap`, `yansit`, `hizSifir`, `hareketEt`, `buyuIptal`, `hasarEkle`, `avantajSifirla`, `dezavantaj`, `yenidenAttir`, `yuvaKalkani`, `ertele` | evet | — | 202: ertele (banaIsabet: vuruş o an işlemez; hasarı senin sonraki turunun sonunda vurulduğun altıgende durana gelir, boşsa kaybolur; ek etkileri gelmez). 199: yenidenAttir (dostaIsabet: düşmanın isabet zarı yeniden atılır, yeni zar geçerli), yuvaKalkani (hasarAlinca: bir büyü yuvası harcanır, hasar yuva seviyesi × `yuvaBasina` azalır). Tepkinin etkisi: AC, hasar azaltma, yarıya, direnç (yarıya), karşı vuruş, ıskalatma, başka hedefe saptırma, kritiği normal vuruşa çevirme, d20 testini başarı/başarısızlık sayma; P7: saldiriYap (saldırgana silah saldırısı, erişimdeyse), yansit (alınan hasarın `oran` katı saldırgana; kurtulma verilirse yarıya); P9: hizSifir (olaydaki düşmanın hızı turunun sonuna dek 0; kurtulma verilirse başarısızlıkta), hareketEt (yarı hızın kadar fırsat saldırısı tetiklemeden uzaklaş; banaIsabet), buyuIptal (büyü boşa gider; kurtulma verilirse başarısızlıkta; eylem harcanır, yuva harcanmaz), hasarEkle (olaydaki düşmana `miktar` hasar, tür `hasarTuru`); P10: avantajSifirla (hedefAlindi: bu saldırıda avantaj ve dezavantaj sıfırlanır, zar normal); 198: dezavantaj (hedefAlindi: zar atılmadan önce, yalnız o saldırı dezavantajlı; `kim: kendi` yalnız sana, yoksa `menzilFt` içindeki dostuna da). |
| `yon` | seçenek: `uzak`, `yakin` | hayır | `"uzak"` | P10 hareketEt: olaydaki yaratıktan uzaklaş ya da ona yaklaş (bitişiğe). |
| `geriTepme` | formül | hayır | — | P10 buyuIptal: büyü boşa gidince büyücüye bu hasar (tür `hasarTuru`). |
| `hasarTuru` | hasar türü | hayır | `"force"` | P9 hasarEkle: hasar türü. 156 yansit: yazılıysa geri yansıyan hasarın türü (yoksa gelen hasarınki). |
| `iptal` | true/false | hayır | `false` | P9 dusmanBuyuAtiyor + saldiriYap: saldırı isabet ederse büyü boşa gider. |
| `calar` | true/false | hayır | `false` | P11 buyuIptal: boşa giden büyü çalınır (süren etki `grantSpell`; slotsuz bir kez yapılır). Sürüm 42+. |
| `oran` | sayı | hayır | `1` | yansit: hasarın oranı (0,5 = yarısı; P7). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `miktar` | formül | hayır | — | acBonusu (sayı) ya da hasarAzalt zarı (`"1d10+$wis"`). |
| `saldiri` | seçenek: `hepsi`, `yakin`, `menzilli` | hayır | `"hepsi"` | Yalnız bu saldırılarda. |
| `turler` | hasar türü listesi | hayır | — | hasarAzalt/direnc yalnız bu türlerde. |
| `menzilFt` | tamsayı | hayır | `30` | dostaIsabet / zarTesti: yaratığa uzaklık; yonlendir: yeni hedefin asıl hedefe uzaklığı (ft). |
| `sonuc` | seçenek: `basari`, `basarisiz` | hayır | `"basari"` | zorlaSonuc: test başarı (dost/kendi) ya da başarısızlık (düşman) sayılır. |
| `kim` | seçenek: `dost`, `kendi`, `dusman` | hayır | `"dost"` | zorlaSonuc: kimin testi (dost kendini de kapsar). 198 dezavantaj: kime yapılan saldırı. |
| `tepkisiz` | true/false | hayır | `false` | 199 yansit: tepki harcanmaz ve sorulmaz (kendiliğinden, her isabette). |
| `zarEsik` | nesne/liste (açıklamadaki biçim) | hayır | — | 199 iskalat: tepkiden sonra zar atılır, toplam `enAz` ya da üstüyse saldırı ıskalar, değilse sürer: `{ "zar": "1d6", "enAz": 4 }`. |
| `yuvaBasina` | tamsayı | hayır | `5` | 199 yuvaKalkani: yuva seviyesi başına azalan hasar. |
| `iskalayincaAvantaj` | true/false | hayır | `false` | 198 dezavantaj: o saldırı ıskalarsa senin sonraki saldırın (silah ya da büyü) avantajlı. |
| `yenidenAt` | true/false | hayır | `false` | 198 zorlaSonuc + `kim: dusman`: düşmanın tutan zarı başarısız sayılmaz, yeniden atılır; yeni zar geçerlidir (sana sorulur). |
| `testler` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol` | hayır | `["saldiri","kurtulma","kontrol"]` | zorlaSonuc: hangi d20 testleri. |
| `sonraKayFt` | tamsayı | hayır | — | 113 banaIsabet + iskalat ya da dusmanBuyuAtiyor + buyuIptal: etki tutunca (kurtulmayı geçemedi) saldırgandan/büyücüden bu kadar ft fırsat saldırısız uzaklaşırsın (zorla hareket girişi). |
| `tekHedef` | true/false | hayır | `false` | 113 dusmanBuyuAtiyor: yalnız seni tek hedef alan büyüde (komutun hedefi sensin, alan yok). |
| `depoyaEkle` | kaynak başvurusu | hayır | — | 136 dusmanBuyuAtiyor + buyuIptal + tekHedef: büyü emilince büyünün seviyesi kadar bu kaynağa eklenir (Rod of Absorption; cantrip 0). |
| `sonraIsinlanFt` | tamsayı | hayır | — | 113 hasarAlinca + yariya: hasarı yarıladıktan sonra görüş hattındaki bu kadar ft içindeki boş altıgene ışınlanırsın (düşmanlardan en uzak; fırsat saldırısı yok). |
| `suret` | nesne/liste (açıklamadaki biçim) | hayır | — | 113 hasarAlinca: bıraktığın altıgende kâbus sureti; sonraki turunun başında patlar: bitişik düşmanlar `save`; başarısızlıkta `zar` `hasarTuru` hasar ve `durum` (`sure` tur). `{ "save": {…}, "zar": "2d8", "hasarTuru": "psychic", "durum": "Frightened", "sure": 1 }`. |
| `buyuyeKarsi` | true/false | hayır | `false` | 212 banaIsabet + acBonusu: yalnız `menzilFt` içinden gelen büyü saldırısında. |
| `yariyaDa` | true/false | hayır | `false` | 212 banaIsabet + acBonusu: AC yetmezse hasar yarıya iner. |
| `buyudan` | true/false | hayır | `false` | 212 hasarAlinca: yalnız `menzilFt` içindeki düşmanın büyüsünün hasarında. |
| `sonra` | nesne/liste (açıklamadaki biçim) | hayır | — | 212: tepkinin ardından (komut sonunda) saldırgana ışın `{ "isin": { "zar", "hasarTuru", "save" } }`, çevrene yüzey `{ "yuzey": { "yuzey": "steam", "yaricapFt": 5, "sure": 2 } }`, sonraki turunun sonuna dek ilk isabetine azalan hasarın türünde ek zar `{ "isabetEk": "1d6" }`. |

Örnek:

```json
{"tur":"tepki","olay":"dostaIsabet","etki":"acBonusu","miktar":2,"menzilFt":30,"kaynak":{"id":"kalkan-sozu","maliyet":1}}
```

## `gecicCan`

Geçici can.

- Tetikler: `eylem`, `bonus`, `serbest`, `savasBasi`, `turBasi`, `oldurunce`, `isabet`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `buyuYuvasi` (varsayılan `eylem`).
- Hedefler: `kendi`, `dost`, `dostVeyaKendi`, `dostlar`, `olaydaki` (varsayılan `kendi`).
- Sistem ve kanca: `temp_hp` olayı (fazlası birikmez; yükseği kalır).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `miktar` | formül | evet | — | Geçici can (`"1d8+$lvl"`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `okul` | metin | hayır | — | 156 (`buyuYuvasi`): yalnız bu okulun (Abjuration…) slotlu büyüsünde. |
| `tavan` | tamsayı | hayır | — | 209: geçici can birikir, en çok bu kadar olur. |

Örnek:

```json
{"tur":"gecicCan","tetik":"oldurunce","miktar":"$lvl"}
```

## `iyilestirme`

İyileştirme (ve isteğe bağlı durum kaldırma).

- Tetikler: `eylem`, `bonus`, `serbest`, `turBasi`, `oldurunce`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `eylem`).
- Hedefler: `dostVeyaKendi`, `kendi`, `dost`, `dostlar`, `olaydaki` (varsayılan `dostVeyaKendi`).
- Sistem ve kanca: `healed` / `condition_ended` olayları (en çok HP aşılmaz; ölüyü kaldırmaz).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `tavanYuzde` | tamsayı | hayır | — | 218: can, en yüksek canın bu yüzdesini aşacak kadar yenilenmez. |
| `sec` | true/false | hayır | `false` | 218 dostlar: hedefleri (en çok `enCok`) sen seçersin; öneri canı en az olanlar. |
| `haricTur` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | 218: bu yaratık türlerine işlemez. |
| `yuvaBasina` | true/false | hayır | `false` | 193 düğmede: bir büyü yuvası harcanır, `miktar` zarı yuva seviyesiyle çarpılır (`1d8` → 3. seviye yuvada `3d8`). |
| `miktar` | formül | evet | — | İyileşen can. |
| `durumKaldir` | durum listesi | hayır | — | Varsa bu durumlar da kalkar. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `haricKendi` | true/false | hayır | `false` | 136 dostlar: sen hariç. |
| `yalnizYarali` | true/false | hayır | `false` | 136 dostlar: yalnız yaralı ve en az 1 canı olan. |
| `enCok` | tamsayı | hayır | — | 205 dostlar: en çok bu kadar hedef, sana en yakından başlayarak (`haricKendi` ile de sen bir sayılırsın). |

Örnek:

```json
{"tur":"iyilestirme","tetik":"bonus","hedef":"dostVeyaKendi","miktar":"2d4+$wis","menzilFt":30,"kaynak":{"id":"sifa","maliyet":1}}
```

## `hasar`

Doğrudan hasar (kurtulmalı ya da kurtulmasız).

- Tetikler: `eylem`, `bonus`, `serbest`, `turBasi`, `oldurunce`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `temas` (varsayılan `eylem`).
- Hedefler: `dusman`, `dusmanlar`, `bitisikDusmanlar`, `alan`, `vurulan`, `olaydaki`, `vurulanCevresi`, `kendi` (varsayılan `dusman`).
- Sistem ve kanca: `save_resolved` olayı (imza eylemleriyle aynı yol: `resolveSave`, `saveDamage` Evasion, `adjustDamage`, `damageEffects`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `hedefSec` | true/false | hayır | `false` | 218: hedefi sahibi seçer (`menzilFt` içinde gördüğü düşmanlar; öneri olaydaki). |
| `zar` | formül | evet | — | Hasar. |
| `hasarTuru` | hasar türü | evet | — | Hasar türü. |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `enCok` | tamsayı | hayır | — | En çok hedef (dusmanlar/alan). |
| `basarisizDurum` | durum | hayır | — | 136: kurtulmayı geçemeyene durum. |
| `basarisizSure` | süre | hayır | `1` | 136: başarısızlık eklerinin süresi. |
| `basarisizHizFt` | formül | hayır | — | 136: hız değişimi (eksi yavaşlatır). |
| `basarisizAc` | formül | hayır | — | 136: AC değişimi (eksi düşürür). |
| `basarisizKonsDez` | true/false | hayır | `false` | 136: konsantrasyon kurtulmaları dezavantajlı. |
| `basarisizItFt` | tamsayı | hayır | — | 136: bu kadar ft itilir (merkez sahibi; vurulanCevresi'nde vurulan). |
| `basarisizCekFt` | tamsayı | hayır | — | 136: sahibine doğru bu kadar ft çekilir. |
| `basarisizSaldiriDez` | true/false | hayır | `false` | 136: saldırı zarları dezavantajlı. |
| `basarisizHizCarpan` | sayı | hayır | — | 136 Tur 4: hız çarpanı (0,5 yarı, 0 durur; `speedMult`). |
| `basarisizSurekli` | nesne/liste (açıklamadaki biçim) | hayır | — | 136: başarısızlıkta süregelen hasar `{ "zar": "1d6", "hasarTuru": "fire", "sure": 2, "yanma": true }` (tur başında; yanma söndürülebilir, iyilesinceBiter). |
| `herkes` | true/false | hayır | `false` | 137 `vurulanCevresi`/`alan`: bütün yaratıklar (dostlar ve sen dahil; "tüm yaratıklar"). |
| `yuzeye` | true/false | hayır | `false` | 211: hasar, isabet gibi, değdiği altıgendeki yüzeyi de etkiler (yıldırım bağlı suda yayılır, ateş yağı tutuşturur). |

Örnek:

```json
{"tur":"hasar","tetik":"eylem","hedef":"alan","menzilFt":60,"yaricapFt":10,"zar":{"3":"2d8","11":"3d8"},"hasarTuru":"thunder","save":{"yetenek":"con","dc":"buyu","yari":true}}
```

## `durumUygula`

Durum uygular (kurtulmalı, süreli, tekrar kurtulmalı).

- Tetikler: `eylem`, `bonus`, `isabet`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `eylem`).
- Hedefler: `dusman`, `dusmanlar`, `bitisikDusmanlar`, `alan`, `vurulan`, `kendi`, `olaydaki`, `vurulanCevresi` (varsayılan `dusman`).
- Sistem ve kanca: Süren etki `grants` + `repeatSave` (`effects.ts`), Cesaret `resistImmunityEvent` (`auraCore.ts`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `durum` | durum | evet | — | SRD durumu. |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `sure` | süre | hayır | `1` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `tekrarKurtulma` | true/false | hayır | `false` | Hedef her tur sonunda yeniden kurtulma atar (başarıda biter). |
| `cesaret` | tamsayı | hayır | — | Kurtulmayı başaran N tur bağışık (K53 Cesaret sayacı). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `enCok` | tamsayı | hayır | — | En çok hedef. |
| `hasarlaBiter` | true/false | hayır | `false` | 136: sahibinin tarafından gelen hasarla biter (`breakOnDamage: casterSide`). |
| `buyuleyen` | true/false | hayır | `false` | 198 (`durum: Charmed`): gerçek Charmed: hedef sana saldıramaz (`charm`). |
| `ekDurumlar` | nesne/liste (açıklamadaki biçim) | hayır | — | 136: başarısızlıkta ek durumlar `[{ "durum": "Blinded", "sure": 1 }]` (Prone durum olarak). |
| `yaratikTurleri` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | 199: yalnız bu yaratık türleri (alanda başkası etkilenmez; uygun yaratık yoksa hak harcanmaz). |
| `itFt` | tamsayı | hayır | — | 136: başarısızlıkta itme (ft). |
| `cekFt` | tamsayı | hayır | — | 136: başarısızlıkta sahibine çekme (ft). |
| `boyutSiniri` | seçenek: `S`, `M`, `L`, `H` | hayır | `"S"` | 136: en çok bu boyuttaki hedef. |

Örnek:

```json
{"tur":"durumUygula","tetik":"isabet","hedef":"vurulan","durum":"Frightened","save":{"yetenek":"wis","dc":["cha"]},"sure":1,"turdaBir":true,"cesaret":10}
```

## `isaret`

Hedefi işaretler; işaretliye avantaj ve diğer ilkellerin `isaretli:<id>` koşulu.

- Tetikler: `bonus`, `eylem`, `isabet`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu`, `isaretliOlunce` (varsayılan `bonus`).
- Hedefler: `dusman`, `vurulan` (varsayılan `dusman`).
- Sistem ve kanca: Hedefte süren etki (`attackedAdvBy` işaretleyene, `attackedAdv` herkese; `wardSources`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `tek` | true/false | hayır | `true` | Aynı anda tek işaret (yenisi eskisini kaldırır). |
| `avantaj` | seçenek: `yok`, `isaretleyen`, `herkes` | hayır | `"yok"` | İşaretliye saldırı avantajı: yok, yalnız işaretleyen, herkes. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `aktar` | true/false | hayır | `false` | P9: işaretli 0 cana düşünce işaret `menzilFt` içindeki en yakın düşmana geçer (lanet aktarımı; kalan süreyle). 202 `tetik: isaretliOlunce`: düğmesiz; işaretli düşünce tepkiyle, seçtiğin düşmana (`gorus`: yalnız gördüğün). |
| `kurtulmaAvantaji` | true/false | hayır | `false` | P10: işaretlinin etkilerine karşı kurtulmaların avantajlı (kaynağı bilinen kurtulmalarda). **Kısmi:** Kaynağı taşımayan kurtulmalarda (bazı canavar yetenekleri, harita kuralları) uygulanmaz.. |

Örnek:

```json
{"tur":"isaret","id":"av","tetik":"bonus","menzilFt":60,"sure":10,"avantaj":"isaretleyen"}
```

## `cagir`

Paketin `yaratiklar` tanımından yaratık çağırır.

- Tetikler: `eylem`, `bonus`, `savasBasi`, `sifirCan`, `oldurunce` (varsayılan `eylem`).
- Sistem ve kanca: R3 çağırma (`summons.ts`): `summoned` olayı (yaratık olayın içinde, replay aynı), `summonCleanup` (0 HP, süre, sahip ölümü).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yaratik` | yaratık kimliği | evet | — | Paket `yaratiklar` kimliği. |
| `sayi` | formül | hayır | `1` | Kaç tane. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `konsantrasyon` | true/false | hayır | `false` | Konsantrasyon: çağıran konsantre olur (`concentration_started`; başka konsantrasyon ya da bozulma yaratığı kaldırır). |
| `lanetli` | true/false | hayır | `false` | 202 olenden: yalnız sen lanetlemişken ölen yaratık (`lanetledim`: Kargış Bağı/Sonsuz Lanet işareti, Hex, Bestow Curse). |
| `mod` | seçenek: `normal`, `olenden` | hayır | `"normal"` | olenden: bu savaşta ölen yaratıkların karesinde diriltir (ceset başına bir kez). |
| `taraf` | seçenek: `hepsi`, `dusman`, `dost` | hayır | `"hepsi"` | olenden: hangi tarafın ölüleri. |
| `boyutSiniri` | seçenek: `L`, `T`, `S`, `M`, `H`, `G` | hayır | `"L"` | olenden: bu boyut ve küçükleri (varsayılan L). |
| `inisiyatif` | seçenek: `sahip`, `ayri` | hayır | `"sahip"` | sahip: sahibinin hemen ardından oynar; ayri: kendi inisiyatifi. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `tekrar` | seçenek: `degistir`, `ekle` | hayır | `"degistir"` | Yeniden çağırınca: öncekiler kaybolur (degistir) ya da eklenir. |
| `rastgele` | yaratık kimliği listesi | hayır | — | P7: her çağırmada bu listeden zarla bir yaratık (`yaratik` yerine; eşit olasılık). |
| `sahipOlunceKaybolur` | true/false | hayır | `true` | Sahibi ölünce kaybolur. |
| `komut` | seçenek: `serbest`, `bonus` | hayır | `"serbest"` | serbest: kendi turunda kendisi oynar; bonus: sahibi bonus eylemle emretmezse yalnız Kaçın. |

Örnek:

```json
{"tur":"cagir","tetik":"eylem","yaratik":"kul-kurdu","sayi":2,"sure":10,"inisiyatif":"sahip","kaynak":{"id":"cagri","maliyet":1}}
```

## `boyut`

Büyüme: L asıl boyuttan bir, H iki kademe (190+ gerçek boyut); ek hasar zarı, erişim.

- Tetikler: `bonus`, `eylem`, `pasif` (varsayılan `bonus`).
- Hedefler: `kendi`, `cagri` (varsayılan `kendi`).
- Sistem ve kanca: 190+: süren etki `size` + kademe `k109.sizeStep` (`boyut.ts` `boyutluEtki`): yer darsa sığan kademe, toplam en çok +2, aynı alt sınıfın kademeleri toplanmaz; yalnız büyüten düğme yer yoksa kullanılamaz. Pasif tetikte yalnız etiket. 189 ve altı: `size` etiketi. `hitDie`, `reachPlus` aynen.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `boyut` | seçenek: `L`, `H`, `K` | hayır | `"L"` | Büyüme: `L` bir kademe, `H` iki kademe; 193: `K` bir kademe küçülme (`surumMin: 193` ile) (hedef boyut değil, asıl boyuttan; 189 ve altında yalnız etiket). |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `yaratik` | yaratık kimliği | hayır | — | 190, `hedef: cagri`: büyüyen paket yaratığı (yoksa bu paketten çağrılan hepsi). 189 ve altında etki sahibinde. |
| `ekHasar` | formül | hayır | — | Silah isabetinde ek zar (`"1d4"`). |
| `erisimFt` | tamsayı | hayır | — | Yakın dövüş erişimine eklenen (ft; saldırı ve fırsat saldırısı). |

Örnek:

```json
{"tur":"boyut","tetik":"bonus","boyut":"L","sure":10,"ekHasar":"1d4","kaynak":{"id":"dev-ofkesi","maliyet":1}}
```

## `ucus`

Uçuş hızı. Kuyruk U1a (sürüm 61+) kademeleri: kalıcı (pasif), kısa süreli (bonus + `sureDakika` + `kullanim`), süzülme (`azamiIrtifaFt: 5` + `yeredegmez`), zorunlu inişli (`zorunluInis`); seviye eşiğinde parametre değişimi (`seviyeEsigi` + `esikSonrasi`). Sürüm 60 ve altında yalnız `hizFt` ve `sure`.

- Tetikler: `pasif`, `bonus`, `eylem`, `savasBasi` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `fly` (`flight.ts` `flySpeed`, `isAirborne`); U1a: `flightPrim.ts` `ucusAt`/`ucusBody` (etkide `flyCapFt`, `hover`, `pkGlide`), sınır `altitude.ts` `altitudeCapFt`, süzülme `flight.ts` `hovers`/`groundBound`, zorunlu iniş tur kancaları `glideTurnStartEvents`/`glideTurnEndEvents`, kullanım `content/paket.ts` örtük kaynak.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `hizFt` | formül | hayır | `"yurume"` | Uçuş hızı (ft; "yurume" yürüme hızı kadar). `hizCarpani` ile birlikte yazılmaz. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `hizCarpani` | sayı | hayır | — | U1a: uçuş hızı = yürüme hızı × çarpan (5'in katına aşağı; 0 < çarpan ≤ 4; varsayılan 1). `hizFt` ile birlikte yazılmaz. |
| `azamiIrtifaFt` | tamsayı | hayır | — | U1a: bu uçuşla çıkılabilecek en yüksek irtifa (ft, 5'in katı; yoksa haritanın uçuş sınırı). Süzülme 5. Tırmanırken ve duruş yüzeyinde (sur tepesi, kat) uygulanmaz; başka uçuş kaynağı (kendi uçuş hızı, sınırsız uçuş etkisi, Levitate) varsa sınır yok. |
| `sureDakika` | sayı | hayır | — | U1a: süre (dakika; 1 dk = 10 tur; 0 < süre ≤ 600). `sure` ile birlikte yazılmaz. |
| `kullanim` | { "sayi", "yenilenme" } | hayır | — | U1a: dinlenme başına kullanım `{ "sayi": 1, "yenilenme": "uzun" \| "kisa" }` (`sayi`: `kaynak` ilkelinin `sayi` biçimi, varsayılan 1; `yenilenme` varsayılan `uzun`). İlkelde `id` gerekir; örtük kaynak `kullanim-<id>` (alt sınıfta benzersiz). Yalnız düğme tetiğiyle (`bonus`, `eylem`); `kaynak` ile birlikte yazılmaz. |
| `yeredegmez` | true/false | hayır | `false` | U1a: süzülme: zorlu zemin, çamur, tuzak plakası, sığ su, çukur işlemez; lav (gönüllü girilmez), derin su ve zemin alanı büyüleri/yüzeyler işler; yüksek zemin (K8) verilmez. |
| `zorunluInis` | true/false | hayır | `false` | U1a: uçuş yalnız kendi turunda (tur başında açılır, tur sonunda biter; havadaysa düşer). Celestial Kırık Kanat kipi. |
| `seviyeEsigi` | tamsayı | hayır | — | U1a: bu karakter seviyesinden itibaren `esikSonrasi` parametreleri geçerli (2–20). |
| `esikSonrasi` | uçuş parametreleri nesnesi | hayır | — | U1a: eşikten sonra üste yazılan parametreler (`hizFt`, `hizCarpani`, `azamiIrtifaFt`, `sureDakika`, `sure`, `yeredegmez`, `zorunluInis`). |

Örnek:

```json
{"tur":"ucus","id":"suzul","tetik":"bonus","hizCarpani":1,"sureDakika":1,"kullanim":{"sayi":1,"yenilenme":"uzun"},"azamiIrtifaFt":5,"yeredegmez":true}
```

## `isinlan`

Kendini görülen boş altıgene ışınlar. 156 `hasarAlinca` (`tepkiyle`): varış, menzilde görülen ve düşmanlardan en uzak boş altıgen.

- Tetikler: `bonus`, `eylem`, `serbest`, `hasarAlinca`, `isabet` (varsayılan `bonus`).
- Sistem ve kanca: K53 tek ışınlanma girişi (`teleport.ts` `teleportEvent`, `motion.ts` `withArrival`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `mesafeFt` | tamsayı | evet | — | En çok uzaklık (ft). |
| `baskasi` | true/false | hayır | `false` | 212: `menzilFt` içindeki seçilen yaratığı ışınlar (düşman `save` atar; varışı sen görmelisin). |
| `menzilFt` | tamsayı | hayır | — | 212 `baskasi`: yaratığa uzaklık (ft). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `hedefYani` | true/false | hayır | `false` | 211 `isabet`: `mesafeFt` içindeki vurulanın yanındaki boş yere (altı yandan biri; seçim). |
| `gorus` | true/false | hayır | `true` | Varış görülmeli. |
| `varisLos` | true/false | hayır | `false` | 180: varış altıgeni loş ya da karanlık olmalı (Shadowstep Cloak). |

Örnek:

```json
{"tur":"isinlan","tetik":"bonus","mesafeFt":30,"kaynak":{"id":"golge-adimi","maliyet":1}}
```

## `hucum`

212: düz hatta `mesafeFt` koşu; yoldaki ilk düşman (en çok `boyutSiniri`) kurtulamazsa öne katılıp son altıgene sürüklenir, `hasarlar`ı alır; geçilen altıgenler yüzey olur.

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Sistem ve kanca: `paket/p212.ts` `hucumEvents` (`executeMove` serbest hareketle, `forcedMove`, `surfaceEvent`). Sürüm 212+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `mesafeFt` | tamsayı | evet | — | Koşu (ft). |
| `boyutSiniri` | seçenek: `L`, `M`, `H`, `G` | hayır | `"L"` | Sürüklenebilen en büyük boyut. |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `hasarlar` | nesne/liste (açıklamadaki biçim) | evet | — | Sürüklenenin hasarları `[{ "zar": "3d6", "hasarTuru": "bludgeoning" }]`. |
| `yereSer` | true/false | hayır | `false` | Sürüklenen Prone olur. |
| `yuzey` | nesne/liste (açıklamadaki biçim) | hayır | — | Geçilen altıgenler `{ "yuzey": "fire", "sure": 2 }`. |

Örnek:

```json
{"tur":"hucum","tetik":"eylem","mesafeFt":20,"boyutSiniri":"L","save":{"yetenek":"str","dc":15},"hasarlar":[{"zar":"3d6","hasarTuru":"bludgeoning"}],"yereSer":true}
```

## `sicrayisSaldirisi`

212: fırsat saldırısı tetiklemeden boş altıgene sıçrar, yolunun `menzilFt` yakınındaki düşmanlara toplam `enCok` silah saldırısı yapar.

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Sistem ve kanca: `paket/p212.ts` `sicrayisEvents` (`teleportEvent`, `strikeApi`). Sürüm 212+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `mesafeFt` | tamsayı | evet | — | Sıçrama (ft). |
| `menzilFt` | tamsayı | hayır | `5` | Yolun iki yanı (ft). |
| `enCok` | tamsayı | hayır | `4` | En çok saldırı. |
| `hedefBasi` | tamsayı | hayır | `2` | Aynı hedefe en çok. |
| `isabette` | nesne/liste (açıklamadaki biçim) | hayır | — | İsabet edene uygulanan `surekliHasar` ilkeli. |

Örnek:

```json
{"tur":"sicrayisSaldirisi","tetik":"eylem","mesafeFt":20,"enCok":4,"hedefBasi":2}
```

## `kritikYap`

212: tutan ve kritik olmayan saldırın yük harcayarak kritiğe döner (sahibine sorulur).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Saldırı zarının eki (`reactionHooks.ts` `hedefEkZarlari`, `rules/attack.ts` `kritik`); kırılan silah reducer ve `core.ts` `kirikSilahsiz`. Sürüm 212+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `saldiri` | seçenek: `silah`, `hepsi` | hayır | `"silah"` | silah: yalnız eşyanın kendi silahı; hepsi: büyü saldırıları da. |
| `ekZar` | formül | hayır | — | Çevrilen vuruşa ek zar (iki kat atılmaz, dirençleri yok sayar). |
| `ekTur` | hasar türü | hayır | — | Ek zarın türü. |
| `kirar` | true/false | hayır | `false` | Vuruştan sonra silah kırılır; yükü bitmiş silah sonraki savaşlara kırık gelir. |

Örnek:

```json
{"tur":"kritikYap","saldiri":"silah","ekZar":"6d8","ekTur":"force","kaynak":{"id":"golge-adimi","maliyet":1}}
```

## `ilkDarbe`

212: silah sayılan kalkanınla (`kalkan` eşya kimliği) Attack eyleminde saldırınca (tutsun tutmasın) sonraki turunun başına dek aldığın ilk silah darbesi `miktar` azalır.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `paket/p212.ts` komut sonu kancası, süren etki `k109.flatReduce` + `e212.ilkDarbe` (reducer ilk silah isabetinde bitirir). Sürüm 212+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `kalkan` | metin | evet | — | Kalkanın eşya kimliği. |
| `miktar` | tamsayı | evet | — | Azalma. |
| `turler` | hasar türü listesi | evet | — | Azalan türler. |

Örnek:

```json
{"tur":"ilkDarbe","kalkan":"ornek-kalkan","miktar":4,"turler":["bludgeoning","piercing","slashing"]}
```

## `silahFormu`

214: iki formlu silah (`Item.ikiForm`) bu forma geçer; kılıca dönünce sarmal çözülür.

- Tetikler: `bonus`, `serbest` (varsayılan `bonus`).
- Sistem ve kanca: `paket/p214.ts` `formDugmesi` (süren etki `ikiForm`; saldırı satırını seçmek de aynı geçişi yapar). Sürüm 214+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `form` | seçenek: `kilic`, `zincir` | evet | `"kilic"` | Form. |

Örnek:

```json
{"tur":"silahFormu","tetik":"bonus","form":"zincir"}
```

## `kiskac`

214: zincir formuyla silah saldırısı; isabette `save` (`digerYetenek` varsa hedefin iyisi). Geçemeyen sarmalanır: Restrained, her tur başında saldırıda seçilen türden `zar`, o türe Vulnerability (direnci sayılmaz), altındaki altıgen `yuzey` karşılığına döner. Kaçış eylemle aynı DC (Athletics ya da Acrobatics).

- Tetikler: `eylem` (varsayılan `eylem`).
- Hedefler: `dusman` (varsayılan `dusman`).
- Sistem ve kanca: `paket/p214.ts` `kiskacEvents` (`strikeApi`, süren etki `sarmal214` + `ongoing` + `direncKirar`, `surfaceEvent`). Sürüm 214+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `digerYetenek` | seçenek: `dex`, `str`, `con`, `int`, `wis`, `cha` | hayır | `"dex"` | İkinci kurtulma yeteneği (hedefin iyisi). |
| `zar` | formül | evet | — | Tur başı hasarı. |
| `tasZar` | formül | evet | — | Tür zırhtaki Seviye 3 taşla eşleşince. |
| `yuzey` | nesne/liste (açıklamadaki biçim) | hayır | — | Hasar türü → yüzey (`{ "fire": "fire" }`); yazılmayan türde zemin değişmez. |

Örnek:

```json
{"tur":"kiskac","tetik":"eylem","hedef":"dusman","menzilFt":15,"save":{"yetenek":"str","dc":15},"digerYetenek":"dex","zar":"2d6","tasZar":"3d6","yuzey":{"fire":"fire"},"kaynak":{"id":"golge-adimi","maliyet":1}}
```

## `buyuKaldir`

211: vurulanın üstündeki bir büyü etkisini kontrol zarı atmadan kaldırır (Dispel Magic'in baktığı etkiler; birden çoksa ya da yalnız senin tarafının etkisi varsa seçim). 218: düğmeyle, `menzilFt` içindeki bir yaratığın ya da (`alan`) altıgenin büyü etkisi.

- Tetikler: `isabet`, `eylem`, `bonus` (varsayılan `isabet`).
- Hedefler: `vurulan` (varsayılan `vurulan`).
- Sistem ve kanca: `paket/p211.ts` `buyuKaldirEvents` (`effect_ended`, `buff_removed`, `summon_vanished`, nedeni `dispelled`). Sürüm 211+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `alan` | true/false | hayır | `false` | 218 düğme: seçilen altıgendeki büyü alanı ya da nesnedeki büyü ışığı. |
| `menzilFt` | tamsayı | hayır | `30` | 218 düğme: menzil (ft). |
| `enCokSeviye` | tamsayı | evet | — | Kaldırılabilen en yüksek büyü seviyesi (1 ve üstü; cantrip değil). |

Örnek:

```json
{"tur":"buyuKaldir","enCokSeviye":3,"saldiriTuru":"menzilli"}
```

## `zorlaHareket`

İtme/çekme/yana kaydırma (isabette ya da eylemle).

- Tetikler: `isabet`, `eylem`, `bonus`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `isabet`).
- Hedefler: `vurulan`, `dusman`, `olaydaki`, `vurulanCevresi`, `dusmanlar` (varsayılan `vurulan`).
- Sistem ve kanca: K53 tek zorla hareket girişi (`motion.ts` `forcedMove`: çarpma, düşme, zemin tetikleri).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `herkes` | true/false | hayır | `false` | 218 `vurulanCevresi`: bütün yaratıklar (dostlar ve sen dahil). |
| `yaricapFt` | sayı | hayır | — | 218 `vurulanCevresi`: yarıçap (yoksa 5 ft). |
| `merkezden` | true/false | hayır | `false` | 218 `vurulanCevresi`: vurulanın yerinden uzağa iter (vurulanın kendisi senden uzağa). |
| `yon` | seçenek: `it`, `cek`, `yana` | hayır | `"it"` | Yön (sahibine göre). |
| `mesafeFt` | tamsayı | evet | — | Uzaklık (ft). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `sonrasi` | seçenek: `yok`, `yereSer` | hayır | `"yok"` | P7: itmeden sonra (kurtulmayı geçemediyse) Prone. |
| `boyutSiniri` | seçenek: `L`, `M`, `H`, `G` | hayır | `"L"` | Bu boyut ve küçükleri. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |

Örnek:

```json
{"tur":"zorlaHareket","tetik":"isabet","yon":"it","mesafeFt":10,"boyutSiniri":"L","turdaBir":true}
```

## `olumdenDon`

0 HP'ye düşecekken ayakta kalır.

- Tetikler: `sifirCan` (varsayılan `sifirCan`).
- Sistem ve kanca: Death Ward yolu (`damage-effects.ts` `deathWard` etkisi; kullanılınca kaynak harcanır, gerekirse `healed`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `hp` | formül | hayır | `"1"` | Kalan can ("1", "yari" = en çok canın yarısı, ya da formül). |
| `gecicCan` | formül | hayır | — | 113: ayakta kalınca bu kadar geçici can. |
| `patlama` | nesne/liste (açıklamadaki biçim) | hayır | — | 113: ayakta kalınca kendinden çıkan alan (`alanKurtulma` alanları: `sekil`, `boyFt`, `save`, `hasarlar`, `durumlar`, `itme`…). |
| `ekKaynak` | kaynak başvurusu | hayır | — | 113: ikinci harcanan kaynak (ör. "uzun dinlenmede bir": `kaynak` yükü + bu kullanım hakkı); ikisi de olmalı. |
| `savastaBir` | true/false | hayır | `false` | 198: `kaynak` harcayan dönüş de savaşta bir kez. |
| `avantajTur` | tamsayı | hayır | — | KANCA-122 (122+): ayakta kalınca bir sonraki turunun sonuna dek saldırıları avantajlı (`attackAdv`; değer tur güvencesi, 1 = sonraki turun sonu). |

Örnek:

```json
{"tur":"olumdenDon","hp":"yari","kaynak":{"id":"son-nefes","maliyet":1}}
```

## `ekSaldiri`

Ek silah saldırısı: kendin (bonus/öldürünce) ya da bir dostun (tepkisiyle); pasifte Saldırı eylemindeki saldırı sayısı.

- Tetikler: `bonus`, `oldurunce`, `eylem`, `pasif`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `bonus`).
- Hedefler: `dusman`, `dost`, `dusmanlar`, `olaydaki` (varsayılan `dusman`).
- Sistem ve kanca: Kayıtlı saldırı yolu (`reactions.ts` `strikeApi`); dost: dostun tepkisi harcanır (`reactionUsed`), en zayıf düşmana.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `menzilFt` | tamsayı | hayır | `60` | Hedef menzili (ft). |
| `saldiriSayisi` | tamsayı | hayır | — | Pasif: Saldırı eylemindeki saldırı sayısı (en az; ör. 2 = ikinci saldırı). |
| `silah` | nesne/liste (açıklamadaki biçim) | hayır | — | KANCA-122 (122+): kendi saldırı seçeneği (silah envanterden değil): `{ "ad": "Tek Atım", "zar": "1d10", "hasarTuru": "piercing", "menzil": [30, 90], "yetenek": "dex", "yakinDezavantajYok": true }`; yetkin, hasara yetenek değiştiricisi eklenir; menzil yoksa yakın dövüş (5 ft). |
| `avantajTakasi` | true/false | hayır | `false` | KANCA-122 (122+, pasif, `turdaBir` ile): Saldırı eyleminin avantajlı (dezavantajsız) bir saldırısında avantajdan vazgeçilir (oyuncuya sorulur), aynı eylemde bir ek saldırı. |

Örnek:

```json
{"tur":"ekSaldiri","tetik":"bonus","hedef":"dusman","kaynak":{"id":"ofke-hamlesi","maliyet":1}}
```

## `zarEtkisi`

Zar ve savunma eklentileri: AC, kurtulma, avantaj/dezavantaj, bonus zar, inisiyatif.

- Tetikler: `pasif`, `bonus`, `eylem`, `isabet`, `savasBasi`, `oldurunce`, `serbest`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `pasif`).
- Hedefler: `kendi`, `dost`, `dostVeyaKendi`, `dostlar`, `dusman`, `vurulan`, `olaydaki`, `vurulanCevresi`, `dusmanlar` (varsayılan `kendi`).
- Sistem ve kanca: Süren etki alanları `ac`, `saveMod`, `saveAdv`, `attackAdv`, `checkAdv`, `attackDis`, `saveDis`, `dice` (`effectDice.ts`); inisiyatif `initiativeBonus`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yalnizBuyuSaldirisi` | true/false | hayır | `false` | 218: bonus zar saldırıda yalnız büyü saldırısı zarına. |
| `buyuyeBagli` | true/false | hayır | `false` | 218 `olayBuyu` ile: etki o büyünün konsantrasyonu bitince biter. |
| `buyuOkulu` | metin | hayır | — | 218: hedef, bu okuldan ilk büyüne karşı kurtarmalarını dezavantajlı atar (Necromancy…); büyü yapılınca etki biter. |
| `basarisizYuzey` | nesne/liste (açıklamadaki biçim) | hayır | — | 218 `save` ile: kurtulmayı geçemeyenin altıgeninde yüzey (`hiz` ile aynı). |
| `olumDez` | true/false | hayır | `false` | 218: ölüm kurtarma zarları da dezavantajlı. |
| `buyuDc` | sayı | hayır | — | 211: yaptığı büyülerin kurtarma DC'sine eklenen (eksi: ceza). |
| `buyuSaldiri` | sayı | hayır | — | 211: büyü saldırı zarına eklenen (eksi: ceza). |
| `atesPatlar` | nesne/liste (açıklamadaki biçim) | hayır | — | 211: taşıyan ateş hasarı alınca çevresindeki herkese (kendisi dahil) DEX kurtarmalı ateş hasarı (geçene yarısı), işaret biter: `{ "zar": "2d6", "dc": 14, "yaricapFt": 5 }`. |
| `zayifNokta` | nesne/liste (açıklamadaki biçim) | hayır | — | 211 pasif: bu kadar yakınındaki düşmana senin ve dostlarının bu türden silah isabetleri direnci yok sayar, hedef başına turda bir ek zar: `{ "yaricapFt": 5, "zar": "1d6", "tur": "piercing" }`. |
| `acBonusu` | formül | hayır | — | AC eklentisi. |
| `kurtulmaBonusu` | formül | hayır | — | Kurtulma eklentisi. |
| `kurtulmalar` | yetenek listesi | hayır | — | kurtulmaBonusu/avantaj hangi yeteneklerde (yoksa hepsi). |
| `avantaj` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol` | hayır | — | Avantaj (kurtulma/kontrol `kurtulmalar` yetenekleriyle). |
| `dezavantaj` | seçenek listesi: `saldiri`, `kurtulma` | hayır | — | Hedefe dezavantaj (saldırıları / kurtulmaları). |
| `zar` | formül | hayır | — | Bonus zar (`"1d4"`; Bless gibi), `zarYonu` ile çıkarılabilir. |
| `zarYonu` | seçenek: `arti`, `eksi` | hayır | `"arti"` | Bonus zarın yönü. |
| `zarIcin` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol` | hayır | `["saldiri","kurtulma"]` | Bonus zar hangi d20 testlerine. |
| `inisiyatifBonusu` | formül | hayır | — | İnisiyatif eklentisi (yalnız pasif). |
| `inisiyatifAvantaji` | true/false | hayır | `false` | P9: inisiyatif avantajlı (yalnız koşulsuz pasif; savaş başında atılır). |
| `d20AltSinir` | tamsayı | hayır | — | d20 alt sınırı: doğal zar bundan küçükse bu sayılır (başarıya çevirecekse uygulanır). |
| `d20Icin` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol` | hayır | `["saldiri","kurtulma","kontrol"]` | d20AltSinir hangi testlerde. |
| `kritikAralik` | tamsayı | hayır | — | Saldırıda doğal zar bu değer ve üstüyse kritik (ör. 19). |
| `tepkiYok` | true/false | hayır | `false` | KANCA-122 (122+): hedef bir sonraki turunun başına kadar tepki kullanamaz (`noReactions`; `sure` yok sayılır). |
| `save` | nesne | hayır | — | 136: düşman hedef kurtulmayı geçerse etki yok. |
| `konsantrasyonDez` | true/false | hayır | `false` | 136: hedefin konsantrasyon kurtulmaları dezavantajlı (`concDis`). |
| `susturur` | true/false | hayır | `false` | 136: hedef sözlü (V) bileşenli büyü yapamaz (`muted`). |
| `isik` | tamsayı | hayır | — | 136: hedef bu kadar ft parlak ışık yayar (süre boyunca; `light`). |
| `direncler` | hasar türü listesi | hayır | — | 136: süre boyunca bu hasar türlerine direnç (`resist`). |
| `iyilestirmeEki` | tamsayı | hayır | — | 136 pasif: verdiğin her iyileştirmeye (büyü, özellik) eklenen sabit can. |
| `yanElDegistirici` | true/false | hayır | `false` | 136 pasif: yan el (Light) saldırısının hasarına yetenek değiştiricisi eklenir (Two-Weapon Fighting gibi; eksi değiştirici eklenmez). |
| `hasarCezasi` | formül | hayır | — | 136 pasif: silah ve silahsız vuruşunun hasarından düşülen sabit değer (en az 1 hasar kalır; `damagePenalty`). |
| `zaaflar` | hasar türü listesi | hayır | — | 136: süre boyunca bu hasar türlerine zayıflık (2× hasar; `vulnerable`). |
| `saldiranaDez` | true/false | hayır | `false` | 136: süre boyunca bu yaratığa yapılan saldırılar dezavantajlı (`attackedDis`). |
| `cilginlik` | true/false | hayır | `false` | 136: çılgınlık (Berserker Axe laneti): tur başında en yakın yaratığa yürür ve saldırır; çevresinde 60 ft içinde yaratık kalmayınca tur başında biter (`berserk136`, `effects.ts`). |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |

Örnek:

```json
{"tur":"zarEtkisi","tetik":"pasif","kurtulmaBonusu":"$cha","kurtulmalar":["wis"],"kosul":["yarimCanAlti"]}
```

## `kaynak`

Kullanım havuzu tanımı (diğer ilkeller `kaynak.id` ile harcar).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Sınıf kaynakları (`data/class-features.json` `resources` biçimi; `classResources`, `rechargeResources`, savaş sonu karaktere yazılır).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `id` | kimlik | evet | — | Kaynak kimliği (alt sınıf içinde). |
| `sayi` | formül | evet | — | Kullanım: sayı, "$pb", "$str"…"$cha" (en az 1) ya da seviye tablosu `{ "3": 2, "11": 3 }`. |
| `yenilenme` | seçenek: `uzun`, `kisa`, `tur`, `depo` | hayır | `"uzun"` | Yenilenme: uzun dinlenme, kısa (ve uzun) dinlenme, her tur başı; P12 `depo`: sayaç (güç deposu): yeni karakter ve uzun dinlenme 1, kısa dinlenme yalnız 0'daysa 1; `sayi` üst sınır. |
| `uzunZar` | formül | hayır | — | 136 (eşya yükü): uzun dinlenmede yenilenen yük zarı ("1d2", "1d3"); yoksa hepsi dolar. |

Örnek:

```json
{"tur":"kaynak","id":"cagri","sayi":"$pb","yenilenme":"uzun"}
```

## `vahsiSekil`

193: Wild Shape'i değiştirir (Druid): en yüksek CR, geçici can, Beast dışı ek biçimler. Biçime giriş, çıkış ve kurallar Wild Shape'in kendi yolundan.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `druid.ts` `sekilEki`: `wild_shape` komutu (`shapeLimits`, `wildShapeProblem`, `executeWildShape`), oluşturucunun biçim seçicisi.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `crBolen` | tamsayı | hayır | — | En yüksek CR = Druid seviyesi / N (aşağı; Wild Shape'in kendi sınırından düşük olamaz). |
| `gecicCanKat` | tamsayı | hayır | — | Biçime girince geçici can = Druid seviyesi × N. |
| `bicimler` | nesne/liste (açıklamadaki biçim) | hayır | — | Beast olmasa da girilebilen biçimler (canavar kimlikleri; bilinen biçimlerden sayılmaz). |
| `maliyet` | tamsayı | hayır | `1` | Ek biçimin harcadığı Wild Shape kullanımı. |
| `gecis` | true/false | hayır | `false` | 202: Wild Shape biçimindeyken bilinen başka bir Beast biçimine hak harcamadan geçilir (bonus eylem; yeni geçici can yok). |

Örnek:

```json
{"tur":"vahsiSekil","crBolen":3,"gecicCanKat":2}
```

## `bicim`

Süreli biçim (dönüşüm): geçici can, AC, hız, direnç, ek hasar, uçuş, avantaj.

- Tetikler: `atista`, `bonus`, `eylem`, `isabet`, `oldurunce`, `serbest`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `atista`).
- Sistem ve kanca: Wild Shape/Karadul biçim yolu yerine tek süren etki (`tempHpNow`, `ac`, `speedFt`, `fly`, `resist`, `hitDie`, `attackAdv`); jeton değişmez.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `gurultuFt` | sayı | hayır | — | 218: bu biçimdeyken isabet eden saldırı vurulanın yerinde bu yarıçapta (ft) gürültü yapar. |
| `grup` | kimlik | hayır | — | 218: aynı gruptaki biçimlerden yalnız sonuncusu sürer. |
| `id` | kimlik | evet | — | Biçim kimliği (`bicim:<id>` koşulu). |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `suSolur` | true/false | hayır | `false` | 202: biçim süresince su altında soluk alır (`waterBreathing`). |
| `gecicCan` | formül | hayır | — | Girişte geçici can. |
| `acBonusu` | formül | hayır | — | AC eklentisi. |
| `boyCarpani` | sayı | hayır | — | 190: uzayan kılık: jetonun boyu ırk ölçeğinin bu katı; dikey boy 5 ft × ırk ölçeği × bu (en yakın 5 ft; göz yüksekliği, siper, görüş, uçanların geçişi; tavan alçaksa ona dek). Boyut sınıfı değişmez. |
| `enCarpani` | sayı | hayır | — | 190: uzayan kılıkta jetonun eni (ırk ölçeğinin katı; yoksa 1). |
| `boyut` | seçenek: `T`, `S`, `M`, `L`, `H` | hayır | `"T"` | 193: biçimin gerçek boyutu: asıl boydan büyükse kademe olarak eklenir (yer darsa sığdığı kadar), küçükse sabittir (başka büyüme işlemez). |
| `hareketsiz` | true/false | hayır | `false` | 193: biçimdeyken hız 0. |
| `eylemsiz` | true/false | hayır | `false` | 193: biçimdeyken saldırı, büyü ve tepki yok. |
| `saldirilanDezavantaj` | true/false | hayır | `false` | 193: biçimdekine saldırılar dezavantajlı. |
| `hizFt` | formül | hayır | — | Hız eklentisi (ft). |
| `ucusFt` | formül | hayır | — | Uçuş hızı (ft). |
| `direncler` | hasar türü listesi | hayır | — | Direnç türleri. |
| `ekHasar` | formül | hayır | — | Silah isabetinde ek zar. |
| `hasarTuru` | hasar türü | hayır | — | ekHasar türü (yoksa silahın). |
| `saldiriAvantaji` | true/false | hayır | `false` | Saldırılar avantajlı. |
| `erisimFt` | tamsayı | hayır | — | 136: biçim süresince yakın dövüş erişimine eklenen ft (`reachPlus`; aynı kimlikli biçim öncekinin yerini alır). |
| `saldiridaBiter` | seçenek: `menzilli`, `silah`, `hepsi` | hayır | `"menzilli"` | 136: sahibinin bu türden ilk saldırısından sonra biter (isabet ya da ıska; özel ok, silah kaplaması tek vuruşluk). |
| `eliksir` | true/false | hayır | `false` | 136: eliksir: uzun dinlenmeye dek sürer (savaş sonunda karakterde kalır, sonraki savaşlara taşınır; kısa dinlenme silmez); aynı anda tek eliksir (yenisi öncekini bitirir). |
| `kritikEsik` | tamsayı | hayır | — | 136: saldırı zarında bu ve üstü kritik (silah ve büyü saldırısı); zaten bu kadar ya da daha geniş kritik aralığın varsa bir düşer (`kritikEnAz` altına inmez). |
| `kritikEnAz` | tamsayı | hayır | — | 136: `kritikEsik` düşüşünün alt sınırı (varsayılan 18). |
| `buyuDc` | tamsayı | hayır | — | 136: biçim süresince büyü kurtarma DC eklentisi. |
| `buyuSaldiri` | tamsayı | hayır | — | 136: biçim süresince büyü saldırısı eklentisi. |
| `ilkBuyu` | true/false | hayır | `false` | 209: yapacağın ilk büyüden sonra biter. |
| `konsantrasyonAvantaji` | true/false | hayır | `false` | 136: konsantrasyon kurtarmasında avantaj. |
| `durumAvantaji` | durum listesi | hayır | — | 136: bu durumlara karşı kurtarmalarda avantaj. |
| `inisiyatif` | tamsayı | hayır | — | 136 (eliksir): sonraki savaşların inisiyatif eklentisi (içildiği savaşın sırası değişmez). |
| `baskinYok` | true/false | hayır | `false` | 136 (eliksir): sonraki savaşlarda baskına uğramaz (Incapacitated başlasa da inisiyatif dezavantajı yok). |

Örnek:

```json
{"tur":"bicim","id":"gece","tetik":"bonus","sure":10,"gecicCan":"$lvl","acBonusu":1,"direncler":["necrotic"],"ekHasar":"1d6","hasarTuru":"necrotic","kaynak":{"id":"gece-bicimi","maliyet":1}}
```

## `yuzeyOlustur`

Altıgenlere yüzey (yağ, buz, alev…) ya da geçici engel koyar.

- Tetikler: `iska`, `eylem`, `bonus`, `oldurunce`, `isabet`, `buyuYuvasi`, `turBasi`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `iska`).
- Sistem ve kanca: Yüzey olayı (`surfaces.ts` `surfaceEvent`; K55 çözücüsü komut sonunda tepkimeleri işler), K53 geçici engel (`barriers.ts` `barrierEvents`) ya da satır içi kurallı alan (`SpellZone.spec`: tur başı/sonu/giriş tetikleri, kurtulma, hasar, durum, zorlu arazi; `zones.ts`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yuzeyDc` | tamsayı | hayır | — | 218: yüzeyin kurtulma DC değeri. |
| `yuzeyDurum` | durum | hayır | — | 218: yüzeyin verdiği tek durum (yüzey verisindekilerin yerine; zamanı ve süresi yüzeyinki). |
| `ortusuz` | true/false | hayır | `false` | 218: yüzey görüşü kesmez. |
| `yuzey` | seçenek: `oil`, `water`, `ice`, `fire`, `burningWeb`, `steam`, `slick`, `poison`, `acid`, `engel:cizili-duvar`, `engel:dost-kalkani`, `engel:enkaz-yigini`, `alan` | evet | — | Yüzey türü (`data/yuzeyler.json`), `engel:<tür>` (`data/engeller.json`) ya da `alan` (yalnız zemin etkisi). |
| `yaricapFt` | tamsayı | hayır | `5` | Yarıçap (ft; 0 tek altıgen). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `sure` | süre | hayır | — | Süre (yoksa verideki). |
| `zaman` | seçenek listesi: `turBasi`, `turSonu`, `girince` | hayır | — | Zemin etkisi ne zaman işler (yuzey "alan" ya da yüzeye ek). |
| `hasar` | formül | hayır | — | Zemin hasarı. |
| `hasarTuru` | hasar türü | hayır | — | Zemin hasarının türü. |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `durum` | durum | hayır | — | Başarısız kurtulmada durum. |
| `zorluArazi` | true/false | hayır | `false` | Zorlu arazi (hız düşürme: altıgen başına 2 hareket). |
| `hedefler` | seçenek: `hepsi`, `dusmanlar`, `dostlar` | hayır | `"hepsi"` | Kimleri etkiler (P7: dostlar). |
| `iyilestir` | formül | hayır | — | P7: zaman tetiğinde alandaki (hedefler) yaratıkları iyileştirir (hasar yerine). |
| `karanlik` | true/false | hayır | `false` | 136 alan: büyülü karanlık (Darkness gibi; ışıkları kapatır, konsantrasyonsuz). |
| `direncYokSay` | true/false | hayır | `false` | 209: zemin hasarı kendi türünün direncini yok sayar. |
| `zemin` | seçenek: `ice`, `web` | hayır | — | 211 `alan`: bu zemin gerçek buz yüzeyi (ateşle erir) ya da Web ağıdır (yanar; tutulan eylemle Athletics'le kurtulur). DC, süre ve hedefler ilkelden. |
| `hemen` | true/false | hayır | `false` | 211 `alan`: açılınca içindekiler kurtulmayı hemen atar. |

Örnek:

```json
{"tur":"yuzeyOlustur","tetik":"eylem","yuzey":"ice","yaricapFt":5,"menzilFt":30}
```

## `buyuVer`

Her an hazır büyüler; isteğe bağlı kaynakla slotsuz.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Sınıf kiti `alwaysPrepared` ve kaynak `freeSpellList` (Favored Enemy yolu). P11 (sürüm 42+): `paket/p11cast.ts` (yalnız kendine, konsantrasyonsuz, kopya). P12 (sürüm 45+): `paket/p12.ts` rastgele liste (düğme `pk12:dilek:<özellik>`, seçimler `featureChoices["<özellik>/dilek<n>"]`, süren etki `grantSpell`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `buyular` | büyü adı listesi | hayır | — | Büyü adları (SRD adı, `data/spells*.json`; `kopyaEnCokSeviye` yoksa gerekli). |
| `bedava` | kaynak başvurusu | hayır | — | Bu kaynak kaldıkça slotsuz (`{ "id": "<kaynak>" }`). |
| `yalnizKendine` | true/false | hayır | `false` | P11: bedava (kaynakla) yapım yalnız kendine; başkasına slotla. |
| `konsantrasyonsuz` | true/false | hayır | `false` | P11: listedeki büyüler konsantrasyonsuz (süreleri kadar). |
| `kopyaEnCokSeviye` | tamsayı | hayır | — | P11: bu seviyeye dek (1+) herhangi bir büyü, bilmeden, slotsuz (kaynakla; Wish benzeri kopya). |
| `rastgeleListe` | { "sayi": N } | hayır | — | P12: `{ "sayi": 8 }`: oyuncu oluşturucuda bildiği/hazırladığı N büyüyü seçer; düğmeyle (eylem, kaynakla) dN zarı listeden birini seçer, büyü slotsuz bir kez yapılır (hedefi oyuncu seçer). Geçerli hedefi olmayan büyü yeniden atılır; hiçbiri geçerli değilse kullanım harcanmaz. |

Örnek:

```json
{"tur":"buyuVer","buyular":["Misty Step","Shield"],"bedava":{"id":"sis-adimi"}}
```

## `buyuDegisimi`

Büyü hasarına eklenti (türe/okula göre).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Büyü hasar ifadesi (`spells.ts` `damageExpr`; Empowered Evocation / Elemental Affinity yolu), yapım öncesi büyü dönüşümü (menzil, tür; Eldritch Spear/Transmuted yolu), kurtulma kipi (`durations.ts` `saveMode`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `hasarEki` | formül | hayır | — | Büyü hasarına eklenti (bir kez). |
| `hasarTurleri` | hasar türü listesi | hayır | — | Yalnız bu türlerde. |
| `okul` | metin | hayır | — | Yalnız bu okul (Evocation…). |
| `kurtulmaDezavantaji` | true/false | hayır | `false` | Büyülerine ve alan etkilerine karşı kurtulmalar dezavantajlı. |
| `turIlkBuyu` | true/false | hayır | `false` | 199 kurtulmaDezavantaji: yalnız turun ilk büyüsünde (cantrip dahil; büyünün yapımında atılan kurtulmalar). |
| `menzilEkiFt` | tamsayı | hayır | — | Menzilli (5 ft üstü) büyülerin menziline eklenen. |
| `yeniTur` | hasar türü | hayır | — | Hasar türünü değiştir (`hasarTurleri` verilirse yalnız onlardan). |
| `ikiz` | true/false | hayır | `false` | P11: Twinned Spell (yukarı slotta ek hedef alan büyü ikinci hedefe; kaynak verilirse onunla). |
| `konsantrasyonsuz` | true/false | hayır | `false` | P11: konsantrasyonlu büyü konsantrasyonsuz yapılır (kaynakla; `okul`/`enCokSeviye` süzer). |
| `enCokSeviye` | tamsayı | hayır | — | P11 konsantrasyonsuz: en çok bu seviyedeki büyüler. |
| `ceviklik` | true/false | hayır | `false` | 136: Quickened Spell gibi: eylem süreli büyü bonus eylemle (kaynakla; Metamagic `quickened`). Yalnız cantrip; `seviyeli` ile slotlu büyü de. |
| `seviyeli` | true/false | hayır | `false` | 136 ceviklik: slotlu büyüler de (yalnız cantrip değil). |
| `saldiriSonrasi` | true/false | hayır | `false` | 136 ceviklik: yalnız bu tur bir saldırı yaptıktan sonra. |
| `cikisCagri` | true/false | hayır | `false` | P11: büyü senin çağrının (paket `cagir`) altıgeninden çıkabilir (`cast_spell.originId`). |
| `yetenekEki` | yetenek | hayır | — | P11: menzili en çok `menzilEnCokFt` (varsayılan 5) olan büyünün hasarına bu yetenek değiştiricisi. |
| `menzilEnCokFt` | tamsayı | hayır | `5` | P11 yetenekEki: en çok bu menzil (ft). |
| `ikizOkul` | metin | hayır | — | P12: bu okulun (Enchantment…) tek hedefli büyüsü menzildeki ikinci bir hedefe de (kaynaksız; eylem, slot, Counterspell ve konsantrasyon bir kez). `ikiz`ten ayrı. |
| `kitapCikis` | true/false | hayır | `false` | P12: büyü kitabı savaş başında senin altıgeninde taşınan nesne (`spellbook`); büyü kitabın altıgeninden çıkabilir (`cast_spell.originId` = kitap; menzil ve görüş oradan). Bırak (`object_use put`) / al (`take`). |

Örnek:

```json
{"tur":"buyuDegisimi","hasarEki":"$buyu","hasarTurleri":["fire","cold"]}
```

## `gorunmezlik`

Invisible durumu (saldırınca/büyü yapınca biter).

- Tetikler: `bonus`, `eylem`, `oldurunce`, `hasarAlinca`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `bonus`).
- Hedefler: `kendi`, `dost` (varsayılan `kendi`).
- Sistem ve kanca: Süren etki `grants: ["Invisible"]` + `breakOnAct` (Invisibility yolu).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sure` | süre | hayır | `1` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `saldirincaBiter` | true/false | hayır | `true` | Saldırı/büyüyle biter. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `hasarlaAcilir` | true/false | hayır | `false` | 113: kontrol/korku büyüleri bozmaz; hasar veren saldırı ya da büyüden sonra o turun sonunda biter (`saldirincaBiter: false` ile). |

Örnek:

```json
{"tur":"gorunmezlik","tetik":"hasarAlinca","sure":1,"turdaBir":true,"kaynak":{"id":"sis-perde","maliyet":1}}
```

## `moralEtkisi`

Moral havuzuna ekleme/çıkarma (K48; Moral kapalıyken sessiz yok sayılır).

- Tetikler: `bonus`, `eylem`, `turBasi`, `oldurunce`, `isabet` (varsayılan `bonus`).
- Hedefler: `kendi`, `dost`, `dostVeyaKendi`, `dostlar`, `dusman`, `vurulan` (varsayılan `kendi`).
- Sistem ve kanca: `moral_changed` olayı (`morale.ts` `moraleOn`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `miktar` | formül | evet | — | Moral değişimi (eksi olabilir). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |

Örnek:

```json
{"tur":"moralEtkisi","tetik":"oldurunce","hedef":"dostlar","yaricapFt":30,"miktar":1}
```

## `zarMuhru`

Savaş başında N adet d20 atılıp saklanır; bir d20 testinin doğal zarı saklı zarla değiştirilir (sonucu çevirecekse).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaş başında saklı zarlar sahibinde süren etki (`pkMuhur`, her zar ayrı etki); ikinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll` set/setSpoil); menzil reducer türetimi (`syncAuras` → `pkSans`). Harcanan zarın etkisi biter, kaynak düşer.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sayi` | formül | evet | — | Saklanan zar sayısı (kaynak verilirse kalan kullanım kadar, en çok bu). |
| `kim` | seçenek listesi: `kendi`, `dost`, `dusman` | hayır | `["kendi","dost","dusman"]` | Kimin testinde: kendi, dost (başarısızı başarıya), düşman (başarılıyı başarısıza). |
| `menzilFt` | tamsayı | hayır | `60` | Hedef menzili (ft). |

Örnek:

```json
{"tur":"zarMuhru","sayi":2,"kim":["kendi","dost","dusman"],"kaynak":{"id":"kehanet","maliyet":1}}
```

## `engeldenGec`

Duvar, engel ve yaratıkların içinden geçer; fırsat saldırısı tetiklemez.

- Tetikler: `bonus`, `eylem`, `pasif` (varsayılan `bonus`).
- Sistem ve kanca: Engelden geçme (`phase.ts`: süren etki `phase`) ve `noProvoke`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sure` | süre | hayır | `1` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `firsatYok` | true/false | hayır | `true` | Fırsat saldırısı tetiklemez. |
| `zorluArazi` | true/false | hayır | `true` | Engel içi zorlu arazi. |

Örnek:

```json
{"tur":"engeldenGec","tetik":"bonus","sure":1,"kaynak":{"id":"golge-adimi","maliyet":1}}
```

## `hiz`

Hız artışı (pasif ya da süreli); P10: dosta ya da düşmana (eksi değerle yavaşlatma).

- Tetikler: `pasif`, `bonus`, `eylem`, `savasBasi`, `isabet`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `pasif`).
- Hedefler: `kendi`, `dost`, `dusman`, `vurulan`, `olaydaki`, `vurulanCevresi`, `dostlar` (varsayılan `kendi`).
- Sistem ve kanca: Süren etki `speedFt` (136: `speedMult`, `extraAction`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `basarisizYuzey` | nesne/liste (açıklamadaki biçim) | hayır | — | 218 `save` ile: kurtulmayı geçemeyenin altıgeninde yüzey: `{ "yuzey": "ice", "sure": 2, "suda": true }` (`suda`: yalnız sudaysa). |
| `artiFt` | formül | evet | — | Hıza eklenen (ft; eksi olabilir). |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `firsatYok` | true/false | hayır | `false` | 136 (kendi): süre boyunca hareketin fırsat saldırısı tetiklemez (`noProvoke`). |
| `bedavaDisengage` | true/false | hayır | `false` | 199 (kendi): eylemsiz Disengage de verir (bu tur). |
| `carpan` | sayı | hayır | — | 136 (kendi): hız çarpanı (Haste gibi 2; 137 verisi 0,5: yarıya iner, 0: durur). |
| `ziplamaFt` | tamsayı | hayır | — | 136 (kendi, pasif): uzun ve yüksek atlamaya eklenen ft. |
| `ekEylem` | true/false | hayır | `false` | 136 (kendi): Haste ek eylemi (tek saldırı, Dash, Disengage, Hide). |

Örnek:

```json
{"tur":"hiz","artiFt":10,"kosul":["zirhsiz"]}
```

## `buyuluVurus`

Saldırılar büyülü sayılır: büyüsüz saldırıya direnç/bağışıklık (`buyusuzDirencler`) aşılır.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `pkMagic`; hasar profili (`magicStrike.ts` `nonmagicalProfile`: silah ve canavar saldırısı). SRD 5.2.1 canavarlarında büyüsüz direnç yok; paket yaratıkları `buyusuzDirencler` ile tanımlar.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `kapsam` | seçenek listesi: `kendi`, `cagrilanlar` | hayır | `["kendi"]` | kendi saldırıları; cagrilanlar: çağırdığı yaratıkların saldırıları. |

Örnek:

```json
{"tur":"buyuluVurus","kapsam":["kendi","cagrilanlar"]}
```

## `zarDegistir`

İsabette hasar zarlarını değiştirir: en yükseğe çek, düşükleri yeniden at, ikiye katla ya da büyüt. P11: `kapsam: iyilestirme` (tetik pasif) büyü iyileştirmesinin zarlarına.

- Tetikler: `isabet`, `pasif` (varsayılan `isabet`).
- Sistem ve kanca: İsabet kancası (`hitHooks.ts`; bağlam artık saldırının zarlarını taşır): fark ek hasar olarak (`ExtraDamage`, direnç hedefe göre). Kurtulmalı büyü hasarı kapsam dışı (kısmi).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yalnizTaban` | true/false | hayır | `false` | 218 yenidenAt: yalnız silahın temel hasar zarı (kritiğin ek zarı değil); yeni sonuç düşük olsa da geçerli. |
| `mod` | seçenek: `maks`, `yenidenAt`, `carpan`, `zarBuyut`, `ikiAtSec` | evet | — | maks: zarlar en yüksek; yenidenAt: `esik` ve altı bir kez yeniden; carpan: zarlar bir kez daha eklenir; zarBuyut: her zar bir boy büyük (d6→d8); P10 ikiAtSec: bütün hasar zarları bir kez daha atılır, büyük toplam seçilir. |
| `esik` | tamsayı | hayır | `2` | yenidenAt: bu değer ve altındaki zarlar (varsayılan 2). |
| `saldiri` | seçenek: `silah`, `yakin`, `menzilli`, `buyu`, `hepsi` | hayır | `"silah"` | Hangi saldırılar. |
| `hasarTurleri` | hasar türü listesi | hayır | — | Yalnız bu hasar türlerinde. |
| `kapsam` | seçenek: `saldiri`, `iyilestirme` | hayır | `"saldiri"` | P11: saldiri (isabet hasarı) ya da iyilestirme (büyü iyileştirmesi; tetik pasif, `healed.rolls`). Sürüm 42+. |

Örnek:

```json
{"tur":"zarDegistir","mod":"maks","hasarTurleri":["lightning","thunder"],"kaynak":{"id":"focus","maliyet":1}}
```

## `koruma`

Pasif koruma: kritik vuruş bağışıklığı, konsantrasyon kurtulmasında avantaj, durumlara karşı kurtulma avantajı.

- Tetikler: `pasif`, `bonus`, `eylem` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `noCrit` (`rules/attack.ts`), `concAdv` (`damage-effects.ts` konsantrasyon), `saveAdvAgainst` (`effectDice.ts`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `itmeEnCokFt` | tamsayı | hayır | — | 218: `itmeDirenci` ve `itmeAzaltFt` yalnız bu mesafeye kadar olan itme ve çekmelere karşı. |
| `kritikBagisikligi` | true/false | hayır | `false` | Kritik vuruş normal vuruş sayılır. |
| `konsantrasyonAvantaji` | true/false | hayır | `false` | Konsantrasyon kurtulması avantajlı. |
| `durumAvantaji` | durum listesi | hayır | — | Bu durumlara karşı kurtulmalar avantajlı. |
| `buyulereAvantaj` | true/false | hayır | `false` | Büyülere karşı kurtulmalar avantajlı. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `konsantrasyonBonusu` | tamsayı | hayır | — | 114: konsantrasyon kurtulmasına sabit ek (en büyüğü; ör. Kör Nokta Cübbesi +3). |
| `itmeDirenci` | true/false | hayır | `false` | P11: bir yaratığın zorla hareketine (itme/çekme/kaydırma) avantajlı STR kurtulması; başarıda kımıldamaz (`motion.ts` `forcedMove`); sürüm 42+. |
| `agYurur` | true/false | hayır | `false` | 136: ağ (Web) zorlu arazi sayılmaz, seni tutmaz (`webWalker`). |
| `bitkiYurur` | true/false | hayır | `false` | 136: bitkisel zorlu arazi hızını kesmez (`plantWalker`). |
| `durumBagisikligi` | durum listesi | hayır | — | 136: bu durumlara bağışıklık (`immune`). |
| `itmeBagisikligi` | true/false | hayır | `false` | 136: zorla harekete (itme/çekme/kaydırma) bağışıklık. |
| `itmeAzaltFt` | tamsayı | hayır | — | 136: zorla hareket mesafesi bu kadar kısalır. |
| `kolayZemin` | metin | hayır | — | 136: bu zemin harfleri (ör. "nb": sığ su/çamur, batak) zorlu arazi değil (`normalTiles`). |
| `suUstu` | true/false | hayır | `false` | 136: Water Walk (sıvı zeminde yürür). |
| `carpmaEk` | formül | hayır | — | 136: senin ittiğin yaratık bir engele/yaratığa çarpınca ek ezici hasar ve ikisi de Prone. |
| `zeminYok` | metin | hayır | — | 209: bu yüzeyler ve büyü alanları (virgülle: `ice`, `oil`, `slick`, `grease`, `web`, `entangle`) seni yavaşlatmaz, kaydırmaz, tutmaz; `ice` haritanın buzunu da kapsar. |
| `yanmaz` | true/false | hayır | `false` | 209: Burning'e bağışıklık. |
| `canTavani` | true/false | hayır | `false` | 209: en yüksek canını düşüren ve iyileşmeni engelleyen etkiler işlemez. |
| `acInmez` | true/false | hayır | `false` | 209: AC'ni düşüren aşındırma etkileri işlemez. |
| `sesItmez` | true/false | hayır | `false` | 209: ses dalgası (gürültü hasarı veren gücün itmesi) yerinden oynatmaz. |
| `isinlanmaz` | true/false | hayır | `false` | 209: isteğin dışında ışınlanmazsın. |
| `uzunAtlamaz` | true/false | hayır | `false` | 209 (bedel): uzun atlama yapamazsın. |

Örnek:

```json
{"tur":"koruma","kritikBagisikligi":true,"konsantrasyonAvantaji":true}
```

## `algi`

Algı: karanlık görüş, gerçek görüş (Truesight), görünmezi görme.

- Tetikler: `pasif`, `bonus`, `eylem` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `darkvision` (`darkvisionOf`), `pkTruesight` (`sight.ts` `senseSees`), `seeInvisible`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `buharGozuFt` | tamsayı | hayır | — | 218: bu mesafedeki buhar yüzeyi görüşünü kesmez. |
| `karanlikGorusFt` | tamsayı | hayır | — | Karanlık görüş (ft; büyüğü geçerli). |
| `karanlikEkFt` | tamsayı | hayır | — | 209: kendi karanlık görüşüne eklenen (ft; hiç yoksa menzil bu). |
| `gercekGorusFt` | tamsayı | hayır | — | Gerçek görüş (ft; görünmez ve büyülü karanlık). |
| `gorunmezGor` | true/false | hayır | `false` | Görünmezi görür. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `isikFt` | tamsayı | hayır | — | 136: taşıyan parlak ışık yayar (ft). |
| `losFt` | tamsayı | hayır | — | 136: parlak ışığın ötesinde ek loş ışık (ft). |
| `titresimFt` | tamsayı | hayır | — | 136 pasif: Tremorsense (ft; savaşçının duyusu `senses.tremorsense`: kazan/gizli yaratığı yerden sezer). |

Örnek:

```json
{"tur":"algi","karanlikGorusFt":120,"gercekGorusFt":30}
```

## `cagirGuclendir`

Sahibin çağırdığı her yaratık (büyü ya da paket) geçici can, AC ve isabette ek zar kazanır.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Komut sonu: bu komutta çağrılan (`summoned` olayı) ve sahibi bu ilkeli taşıyan yaratığa süren etki (`ac`, `hitDie`, `pkMagic`) ve `temp_hp`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `gecicCan` | formül | hayır | — | Çağrılınca geçici can. |
| `acBonusu` | formül | hayır | — | AC eklentisi. |
| `ekHasar` | formül | hayır | — | İsabette ek zar (silah ve canavar saldırısı). |
| `buyuluVurus` | true/false | hayır | `false` | Saldırıları büyülü. |
| `turBasiCan` | formül | hayır | — | P9: çağrılan her yaratık kendi tur başında bu kadar geçici can alır (yükseği kalır). |
| `komutSaldiri` | formül | hayır | — | P11: komut verdiğin turda (`command_summons`) komutlu çağrı bu kadar ek saldırı yapar (eylemi harcanmışken); sürüm 42+. |
| `kaliciBuyume` | tamsayı | hayır | — | 193: bu paketten çağırdığın yaratık kalıcı bu kadar kademe büyür (süre ve hak yok; sığmadığı yerde kendi boyunda). |

Örnek:

```json
{"tur":"cagirGuclendir","gecicCan":"$lvl","acBonusu":2,"ekHasar":"1d6"}
```

## `ortakCan`

Dostları ortak can havuzuna bağlar (hasar havuzdan düşer).

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Hedefler: `dostlar` (varsayılan `dostlar`).
- Sistem ve kanca: Ortak can havuzu (`hpPool.ts`, `hp_pool_created`; A1).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yaricapFt` | tamsayı | hayır | `30` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `enCok` | tamsayı | hayır | `4` | En çok üye (sahip dahil). |
| `direncler` | hasar türü listesi | hayır | — | P10: havuz üyelerine bu türlere direnç (havuz sürdükçe; havuza düşen hasar yarıya). |

Örnek:

```json
{"tur":"ortakCan","tetik":"eylem","yaricapFt":30,"enCok":3,"kaynak":{"id":"cagri","maliyet":1}}
```

## `yuvaGeriKazan`

Bir büyü yuvası geri kazanılır (en çok `enCokSeviye`; büyücünün en yüksek uygun seviyesinde).

- Tetikler: `bonus`, `eylem`, `oldurunce`, `turBasi`, `buyuYuvasi` (varsayılan `bonus`).
- Sistem ve kanca: `slot_created` olayı (Flexible Casting yolu). Eşyada 208+ yalnız harcanmış yuva (en yüksek uygun seviye; yoksa güç kullanılmaz, hak harcanmaz); alt sınıfta ve 207 ve altında harcanmış mı bakılmaz: uygun en yüksek seviye. 155+ `buyuYuvasi` tetiğinde `okul` ve `dusukSeviye` harcanan slotun büyüsüne ve seviyesine bakar.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `pactDahil` | true/false | hayır | `false` | 218: çoklu sınıfta ayrı Pact Magic yuvası da (daha yüksek harcanmış yuva yoksa). |
| `enCokSeviye` | tamsayı | hayır | `3` | Yuva seviyesi sınırı. |
| `okul` | metin | hayır | — | 155 (`buyuYuvasi`): yalnız bu okulun (Divination…) slotlu büyüsünde. |
| `dusukSeviye` | true/false | hayır | `false` | 155 (`buyuYuvasi`): geri gelen yuva harcanandan en az bir seviye düşük (1. seviye slotla hiç yok); `enCokSeviye` yine sınır. |

Örnek:

```json
{"tur":"yuvaGeriKazan","tetik":"bonus","enCokSeviye":2,"kaynak":{"id":"kehanet","maliyet":1}}
```

## `meydanOkuma`

Hedef senden başkasına saldırırken dezavantajlı.

- Tetikler: `bonus`, `eylem`, `isabet` (varsayılan `bonus`).
- Hedefler: `dusman`, `vurulan` (varsayılan `dusman`).
- Sistem ve kanca: Hedefte süren etki `tauntBy` (`divine.ts` `wardSources`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sure` | süre | hayır | `1` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |

Örnek:

```json
{"tur":"meydanOkuma","tetik":"isabet","hedef":"vurulan","sure":1,"save":{"yetenek":"wis","dc":"buyu"}}
```

## `saldirmadanSave`

Sana saldırmak isteyen önce kurtulma atar; başarısızsa başka hedef seçer ya da saldırı boşa gider.

- Tetikler: `pasif`, `bonus`, `eylem` (varsayılan `pasif`).
- Sistem ve kanca: Sanctuary yolu (süren etki `sanctuary`, olay `sanctuary_save`). Hasarsız hedefli büyü de sorulur (SRD Sanctuary büyüsünde 177+ yalnız hasarlı olan).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `save` | nesne | evet | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |

Örnek:

```json
{"tur":"saldirmadanSave","save":{"yetenek":"wis","dc":"buyu"}}
```

## `kaynakYenile`

Bir kaynaktan kullanım geri kazanılır.

- Tetikler: `savasBasi`, `turBasi`, `oldurunce`, `isabet`, `bonus`, `dusmanOlayi` (varsayılan `savasBasi`).
- Sistem ve kanca: `feature_used` olayı (kalan artar); üst sınır savaşçıdaki `paket.kaynakBas`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yenile` | kaynak başvurusu | evet | — | Geri kazanılan kaynak `{ "id": "<kaynak>", "maliyet": <miktar> }` (maliyet = kazanılan, varsayılan 1). |
| `enCok` | formül | hayır | — | Üst sınır (yoksa savaş başındaki değer). |
| `olaylar` | seçenek listesi: `olum`, `kritikKurtulma` | hayır | `["olum","kritikKurtulma"]` | 113 dusmanOlayi: menzildeki düşman 0 cana düştü (herhangi bir nedenle) ya da kurtulmada doğal 1 attı; her olay bir kez. |
| `menzilFt` | tamsayı | hayır | `30` | 113 dusmanOlayi: olay olan düşmana uzaklık (ft). |
| `hedefDurum` | durum | hayır | — | 113 dusmanOlayi: düşman bu durumdaydı (komuttan önce ya da kurtulma anında). |

Örnek:

```json
{"tur":"kaynakYenile","tetik":"savasBasi","yenile":{"id":"focus","maliyet":1}}
```

## `tepkiHakki`

Ek tepki hakkı: her yaratığın turunda bir tepki (tur başına bir değil).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `pkReactive` (reducer `turn_ended`: `reactive` özelliğiyle aynı yenilenme). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `herTur` | true/false | hayır | `true` | Her yaratığın turunda tepki yenilenir (Marilith Reactive yolu). |

Örnek:

```json
{"tur":"tepkiHakki","herTur":true}
```

## `zarYenile`

Başarısız d20 testini yeniden attırır (kendin ya da menzildeki dost); ikiAtSec: iki zar atılır, iyisi seçilir.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: İkinci şans girişi (`effectDice.ts` `secondChances`, `ExtraDie.reroll: d20` + `rerollMode: advantage`); menzil reducer türetimi (`syncAuras` → `pkSans`, tür `yenile`). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `kim` | seçenek listesi: `kendi`, `dost` | hayır | `["kendi"]` | Kimin testinde (dost kendini kapsamaz). |
| `testler` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol` | hayır | `["saldiri","kurtulma","kontrol"]` | Hangi d20 testleri. |
| `mod` | seçenek: `yenidenAt`, `ikiAtSec`, `arti` | hayır | `"yenidenAt"` | yenidenAt: bir zar yeniden; ikiAtSec: iki zar, yüksek olan (avantajla yeniden atış); 136 arti: başarısız zara `miktar` eklenir (tutarsa harcanır). |
| `miktar` | formül | hayır | — | 136 arti: eklenen (sabit ya da zar). |
| `tepkiyle` | true/false | hayır | `false` | Tepki harcar (verilmezse yalnız kaynak; kaynak da yoksa sınırsız: turdaBir ile sınırla). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |

Örnek:

```json
{"tur":"zarYenile","kim":["kendi","dost"],"testler":["saldiri","kurtulma"],"mod":"ikiAtSec","kaynak":{"id":"kehanet","maliyet":1}}
```

## `buyuPaylas`

Kendine yaptığın büyünün süren etkisi menzildeki bir dosta da uygulanır (aynı süre ve konsantrasyon).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Komut sonu: `cast_spell` ile büyücüye eklenen etki (`effect_added`, kaynak büyücü) en zayıf dosta kopyalanır (`…:pk-paylas`). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `enCokSeviye` | tamsayı | hayır | `9` | Yalnız bu seviye ve altı büyüler. |

Örnek:

```json
{"tur":"buyuPaylas","menzilFt":30,"enCokSeviye":3,"kaynak":{"id":"cagri","maliyet":1}}
```

## `kontrolEt`

Düşmanı yönetir: kurtulmayı geçemezse süre boyunca senin tarafında savaşır.

- Tetikler: `eylem`, `bonus`, `isabet`, `oldurunce` (varsayılan `eylem`).
- Hedefler: `dusman`, `vurulan` (varsayılan `dusman`).
- Sistem ve kanca: Taraf değiştirme (`allegiance.ts`: süren etki `dominate`; Game Master anahtarı `allegianceSwap`). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `save` | nesne | evet | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `sure` | süre | hayır | `10` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `turler` | metin | hayır | — | Yalnız bu yaratık türleri (virgüllü: "undead,beast"). |
| `tekrarKurtulma` | true/false | hayır | `false` | Her tur sonunda yeniden kurtulma (başarıda biter). |
| `kurtulmasiz` | true/false | hayır | `false` | P10: hedef Incapacitated (ve onu içeren durumlar) ise kurtulma atılmaz. |
| `crAltinda` | formül | hayır | — | 199: hedefin CR değeri bundan düşük olmalı (`$lvl`: sınıf seviyen). |
| `bossHaric` | true/false | hayır | `false` | 199: efsanevi yaratık ve boss yönetilemez. |
| `tek` | true/false | hayır | `false` | 199: aynı anda en çok bir yaratık (yenisi tutunca öncekini bırakır). |

Örnek:

```json
{"tur":"kontrolEt","tetik":"eylem","hedef":"dusman","save":{"yetenek":"wis","dc":"buyu"},"sure":10,"turler":"undead","kaynak":{"id":"cagri","maliyet":1}}
```

## `zamanDurdur`

Zamanı durdurur: art arda N tur oynarsın (Time Stop yolu; başkasını etkileyince biter).

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Sistem ve kanca: `time_stop` olayı (`spells69.ts` Time Stop ile aynı: art arda tur, başkasına etki edince biter). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sayi` | formül | evet | — | Ek tur sayısı (zar olabilir: "1d4+1"). |

Örnek:

```json
{"tur":"zamanDurdur","tetik":"eylem","sayi":2,"kaynak":{"id":"kehanet","maliyet":1}}
```

## `flurryEk`

Flurry of Blows ek vuruş sayısı (vuruşlar farklı hedeflere dağıtılabilir; hedef her vuruşta seçilir).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `pkFlurry` (`economy.ts` Flurry kalanı). Flurry vuruşuna bağlı etkiler `kosul: ["flurryVurusu"]` ile (ör. isabette `iyilestirme`). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `ekVurus` | tamsayı | evet | — | Ek vuruş. |

Örnek:

```json
{"tur":"flurryEk","ekVurus":2}
```

## `olumZari`

Ölüm kurtulmasında başarı atınca can kazanırsın (ayağa kalkarsın).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Komut sonu: `death_save` (başarı) → `healed` (0 HP'den kalkış). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `iyilestir` | formül | evet | — | Kazanılan can. |

Örnek:

```json
{"tur":"olumZari","iyilestir":"1d4+$con","kaynak":{"id":"son-nefes","maliyet":1}}
```

## `canArtisi`

Savaş başında en çok can artar (ve can).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaş kuruluşunda (`withPaket`) en çok can ve can artar (başlangıç olayı taşır; Aid yolu). Sürüm 38+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `miktar` | formül | evet | — | Artış (formül; ör. "$lvl"). |

Örnek:

```json
{"tur":"canArtisi","miktar":"$lvl"}
```

## `yetkinlik`

Alt sınıfın verdiği zırh/kalkan ve silah eğitimi (oluşturucu ve savaş: AC, yetkin saldırı, eğitimsiz zırh cezası yok).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `rules/classFeatures.ts` `packTraining` → `armorProficient` / `weaponProficient` (karakter sayfasının alt sınıf ve seviyesiyle). Oluşturucu ve savaş kuruluşu; kural sürümünden bağımsız (karakter verisi).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `zirhlar` | seçenek listesi: `hafif`, `orta`, `agir`, `kalkan` | hayır | — | Zırh eğitimi. |
| `silahlar` | seçenek listesi: `basit`, `harp`, `cevikHarp` | hayır | — | Silah yetkinliği (harp: bütün harp silahları; cevikHarp, 216+: Finesse özellikli yakın dövüş harp silahları). |
| `silahKimlikleri` | nesne/liste (açıklamadaki biçim) | hayır | — | ALT-SINIF-ESYA (216+ savaşta): adıyla yetkin olunan silahlar (`data/weapons.json` kimlikleri; o tabandan büyülü silahlar da): `["longsword"]`. |
| `monkSilahi` | true/false | hayır | `false` | ALT-SINIF-ESYA (216+ savaşta): `silahKimlikleri` Monk silahı da sayılır (Martial Arts: DEX ve zarı). |
| `yakinSilah` | seçenek: `cha` | hayır | — | KUCUK-MOTOR 3: yakın dövüş silahıyla (fırlatma ve yan el dahil) saldırı ve hasarda bu yetenek, yüksekse (karakter kâğıdı ve savaş). |
| `kontrolEki` | nesne/liste (açıklamadaki biçim) | hayır | — | KUCUK-MOTOR 2: bir yeteneğin bütün beceri kontrollerine başka bir yetenek değiştiricisi (en az 0) eklenir: `{ "yetenek": "cha", "ek": "wis" }` (karakter kâğıdı ve savaş). |

Örnek:

```json
{"tur":"yetkinlik","zirhlar":["orta","kalkan"],"silahlar":["harp"]}
```

## `ilham`

Bardic Inspiration yolunu değiştirir: başarısız kalan zar kalır ya da Bard'a döner, kaynak bitince küçük zarla bedava ilham, ilham zarı silah hasarına ya da isabet alınca AC'ye.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `bard.ts` `ilhamOf` (ödeme ve etki alanları `inspireKeep`/`inspireRes`/`inspireUses`), `rules/attack.ts` ikinci şans `keepOnFail` → reducer iadesi (`refund`), `paket/p11hooks.ts` isabet kancası (hasar) ve dosta isabet kancası (AC). Sürüm 42+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `iade` | seçenek: `yok`, `hedefte`, `kaynaga` | hayır | `"yok"` | Zar başarıyı getirmezse: yok (harcanır), hedefte (dostta kalır), kaynaga (Bard kullanımı geri gelir). |
| `kaynaksiz` | true/false | hayır | `false` | Kullanım (ve Font of Inspiration) bitince ilham yine verilir (zar `zarBoyu`). |
| `zarBoyu` | seçenek: `d6`, `d4`, `d8`, `d10`, `d12` | hayır | `"d6"` | Kaynaksız ilhamın zarı. |
| `hedefler` | seçenek listesi: `hasar`, `ac` | hayır | — | İlhamlı dost zarı silah hasarına ekleyebilir (seçim) ya da vurulunca tepkisiyle AC'ye (ıskaya dönebilir). |

Örnek:

```json
{"tur":"ilham","iade":"kaynaga","hedefler":["hasar","ac"]}
```

## `buyuSakla`

Büyüyü yapar ama saklarsın (slot ve eylem harcanır); sonra ateşlersin (bekleyen büyü).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `cast_spell.store` → süren etki `storedSpell`; ateşleme `spell_followup` `choice: "sakli"` (`paket/p11cast.ts`; slot yeniden harcanmaz). Sürüm 42+; dost tetiği sürüm 45+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `ateslemeEylemi` | seçenek: `bonus`, `eylem`, `tepki`, `serbest` | hayır | `"bonus"` | Ateşleme maliyeti. |
| `enCokSeviye` | tamsayı | hayır | — | En çok bu seviyedeki büyü. |
| `sure` | süre | hayır | — | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `dostTetikler` | true/false | hayır | `false` | P12: saklı büyüyü bir dost da tetikleyebilir (`spell_followup` `choice: "sakli"`, `sourceId`: saklayan); dostun eylem ekonomisi harcanmaz, büyüyü saklayan yapar (menzil ve görüş saklayandan). |

Örnek:

```json
{"tur":"buyuSakla","ateslemeEylemi":"bonus","enCokSeviye":3,"kaynak":{"id":"kehanet","maliyet":1}}
```

## `gucDeposu`

Olay oldukça güç biriktirirsin; silah isabetinde biriken güç × zar ek hasar olarak boşalır.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Komut sonu sayaç (`pkCharge` süren etki; P12 `depo` kaynağı), isabet kancası boşaltır (seçim; `paket/p11hooks.ts`); P12 büyü hasarı ve karşı büyü `paket/p12.ts` (komut sonu). Sürüm 42+; P12 alanları 45+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `olay` | seçenek: `buyuYuvasi`, `hasarAlinca`, `iskalandi`, `karsiBuyu` | hayır | `"buyuYuvasi"` | Sayaç ne zaman artar: slotlu büyü yaptın, hasar aldın, sana saldırı ıskaladı; P12 `karsiBuyu`: düşman büyüsünü Counterspell ile durdurdun ya da Dispel Magic ile kırdın (komut başına +1; `depo`suz sayaçta 156+). |
| `zar` | formül | hayır | — | Güç başına ek hasar (`harca: isabet`te gerekli). |
| `enCok` | tamsayı | hayır | — | Sayaç üst sınırı (P12 `depo` verilirse kaynağın üst sınırı geçerli). |
| `hasarTuru` | hasar türü | hayır | — | Ek hasar türü (yoksa silahınki; `buyuHasari`nda varsayılan force). |
| `depo` | kaynak başvurusu | hayır | — | P12: sayaç bir kaynakta (`kaynak` ilkeli, `yenilenme: "depo"`, `sayi` üst sınır ör. "$int"): savaşlar arası taşınır, dinlenmeyle döner. |
| `harca` | seçenek: `isabet`, `buyuHasari` | hayır | `"isabet"` | Nasıl boşalır: isabet = silah isabetinde sayaç × zar (P11); P12 buyuHasari = büyün bir yaratığa/nesneye hasar verince turda bir kez 1 güç harcayıp `harcaHasar` ek hasar (çok hedefli/çok oklu büyüde tek hedefe bir kez; seçim). |
| `harcaHasar` | formül | hayır | — | P12 buyuHasari: ek hasar (ör. "$lvlYari": seviyenin yarısı). |
| `buyuListesi` | metin | hayır | — | P12 buyuHasari: yalnız bu sınıf listesinin büyüleri (Wiz, Sor…; `data/spells*.json` `classes`). |

Örnek:

```json
{"tur":"gucDeposu","olay":"buyuYuvasi","zar":"1d6","enCok":4}
```

## `zarYarisi`

Hedefle karşılıklı zar yarışı (d20 + beceri/yetenek); kazanırsan hedef işaretlenir (`kosul: zarYarisi`, avantajsız Sneak Attack).

- Tetikler: `bonus`, `eylem` (varsayılan `bonus`).
- Hedefler: `dusman` (varsayılan `dusman`).
- Sistem ve kanca: Düğme (`use_feature`): iki d20 zar defterinden (elle zar dahil); kazanınca hedefte süren etki `pk-yaris:<sen>` + `sneakFor` (`features.ts` `canSneak`). Sürüm 42+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `beceri` | metin | hayır | — | Senin becerin: beceri kimliği (insight, investigation, sleightOfHand…; 144+ SRD adı "Insight" da olur), yoksa `yetenek`. |
| `yetenek` | yetenek | hayır | `"int"` | Senin yeteneğin. |
| `hedefBeceri` | metin | hayır | — | Hedefin becerisi (deception…). |
| `hedefYetenek` | yetenek | hayır | `"cha"` | Hedefin yeteneği. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `sure` | süre | hayır | `"kalici"` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |

Örnek:

```json
{"tur":"zarYarisi","tetik":"bonus","hedef":"dusman","beceri":"insight","hedefBeceri":"deception","menzilFt":30}
```

## `zarHavuzu`

Kaynakla sayılan kendi zarların: başarısız saldırıya/kurtulmaya ekle, silah isabetinde hasara ekle ya da vurulunca tepkiyle AC'ye.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Ortak `kaynak` alanı havuzu sayar (`kaynak` ilkeli). İkinci şans (`effectDice.ts`, `onFail`: başarıya çevirince harcanır), isabet kancası (seçim) ve dosta isabet kancası (tepki) `paket/p11hooks.ts`. Sürüm 42+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `zar` | formül | evet | — | Havuz zarı (seviye tablosu olabilir: `{ "3": "1d8", "10": "1d10" }`). |
| `kullanim` | seçenek listesi: `saldiri`, `kurtulma`, `kontrol`, `hasar`, `ac` | hayır | `["saldiri","hasar"]` | Nerede kullanılır. |
| `savasBasiEnAz` | formül | hayır | — | Savaş başında havuz en az bu kadar (yenilenir). |
| `patlar` | true/false | hayır | `false` | P12: havuz zarı patlar: en yüksek yüz gelirse bir zar daha atılır ve eklenir (zincir en çok 10; her ek zar zar defterinde). |
| `havuz` | formül | hayır | — | P12: havuz büyüklüğü seviye tablosu (`{ "3": 4, "7": 5, "15": 6 }`); `kaynak` ilkelinin `sayi`sının yerine geçer. |

Örnek:

```json
{"tur":"zarHavuzu","zar":{"3":"1d8","10":"1d10"},"kullanim":["saldiri","hasar","ac"],"savasBasiEnAz":1,"kaynak":{"id":"kehanet","maliyet":1}}
```

## `vertigo`

P12: öfkeye girince vertigo zarı (dN) atılır; tablodaki satırın etkisi öfke sürdükçe geçerli (patlama, ışınlanma, kör edici ışık, AC). Tablo sırası zar yüzüne eşit dağılır (4 satır d8: 1–2, 3–4, 5–6, 7–8) ya da satırda `yuzler`.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Komut sonu (`paket/p12.ts`): öfke başlayınca zar (zar defteri), süren etki `pkVertigo` (öfke bitince biter); düğmeler `pk12:vertigo:<özellik>:isinlan|hemen|tekrar` (`use_feature`). Sürüm 45+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `zar` | tamsayı | hayır | `8` | Zar yüzü (d8 → 8). |
| `tablo` | vertigo satır listesi | evet | — | Satırlar (1–20): `{ "etki": "patlama" \| "isinlan" \| "isik" \| "acBonusu", "ad"?, "yuzler"?: [1,2], "zar"?: "1d12", "hasarTuru"?, "yaricapFt"?: 10, "save"?, "durum"?: "Blinded", "sure"?: 1, "miktar"?: 1, "mesafeFt"?: 30, "tekrar"?: true, "hemen"?: true, "suzgec"?: "dusmanlar" \| "hepsi" }`. patlama: alandakilere hasar (save varsa kurtulma, `yari`); isik: alandakilere kurtulma ya da `durum` (varsayılan Blinded) `sure` tur; acBonusu: öfke boyunca AC +miktar; isinlan: `mesafeFt` ışınlanma düğmesi (bonus eylem, öfke boyunca her tur; `hemen`: ilki bedava). `tekrar`: patlama/ışığı öfke boyunca bonus eylemle yinele. |

Örnek:

```json
{"tur":"vertigo","zar":8,"tablo":[{"etki":"patlama","zar":"1d12","hasarTuru":"force","yaricapFt":10,"save":{"yetenek":"con","dc":["con"]}},{"etki":"isinlan","mesafeFt":30,"hemen":true},{"etki":"isik","yaricapFt":10,"save":{"yetenek":"con","dc":["con"]},"sure":1},{"etki":"acBonusu","miktar":1}]}
```

## `vertigoKontrol`

P12: vertigo zarını yönet (aynı alt sınıfın `vertigo` ilkeline uygulanır). hasardaYenile: öfkedeyken hasar alınca tepkiyle zar yeniden atılır (yeni satır eskisinin yerine). ikiAtSec: vertigo zarı iki kez atılır, satırı sen seçersin.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: `paket/p12.ts`: hasar sonrası tepki istemi (`askReaction`, tetik `damaged`), iki zar için seçim istemi (`askChoice`). Sürüm 45+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `mod` | seçenek: `hasardaYenile`, `ikiAtSec` | evet | — | Kip. |
| `tepkiyle` | true/false | hayır | `true` | hasardaYenile: tepki harcar. |

Örnek:

```json
{"tur":"vertigoKontrol","mod":"hasardaYenile"}
```

## `silahFirlat`

Yakın dövüş silahın fırlatılabilir olur ve saldırıdan sonra eline döner (Thrown özelliği + dönüş).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaş kuruluşunda (`withPaket`) Thrown özelliği olmayan her yakın dövüş silahına fırlatma seçeneği (`returns`; SRD Thrown: STR, tek el). Fırlatılan silah elden çıkmaz (döner). Sürüm 41+ (Kuyruk S2 el modeli).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `normalFt` | tamsayı | hayır | `20` | Normal menzil (ft). |
| `uzunFt` | tamsayı | hayır | `60` | Uzun menzil (ft). |
| `silah` | metin | hayır | — | Yalnız bu silah kimliği (yoksa eldeki bütün yakın dövüş silahları). |

Örnek:

```json
{"tur":"silahFirlat","normalFt":20,"uzunFt":60}
```

## `silahBagi`

Silahla bağ: zorla elinden alınamaz (Incapacitated değilken) ve yere düşmüşse düğmeyle eline çağrılır (aynı savaş alanında, uzaklık yok).

- Tetikler: `bonus`, `eylem`, `serbest`, `pasif` (varsayılan `bonus`).
- Sistem ve kanca: Savaşçıda `bonded` (savaş kuruluşu); zorlamayla bırakma (`dropEvents` `forced`, ör. Command "Drop") bağlı silahı düşürmez. Düğme: yerdeki bağlı silah `item_picked` (`bond`, nesne etkileşimi harcamaz). Sürüm 41+ (Kuyruk S2 el modeli).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yalnizPakt` | true/false | hayır | `false` | 218: yalnız silah Pact of the Blade silahınsa bağlıdır. |
| `silah` | metin | hayır | — | Yalnız bu silah kimliği (yoksa eldeki bütün silahlar). |

Örnek:

```json
{"tur":"silahBagi","tetik":"bonus"}
```

## `alanKurtulma`

113: alan kurtulması (koni, çizgi, yayılım, küre): hasar bir kez atılır, her hedef ayrı kurtulur; başarısızlıkta hasar(lar), durumlar, itme/çekme, yere serme; hedef verilen durumdaysa ayrı dal (ör. uyku); alan geride kurtulma zarı cezalı zemin bırakabilir.

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Sistem ve kanca: `rules/area.ts` alan altıgenleri (`areaAttack.ts` `pickArea`, `bestAim`), kurtulma `resolveSave` + `saveDice`, hasar `adjustDamage` + `damageEffects`, ikinci tür `map_effect`; durum süren etki `grants`; itme `motion.ts` `forcedMove`; zemin `SpellZone.p113` (komut sonu ve tur başında eşitlenir). Yorumlayıcı `src/battle/paket/p113.ts`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `nisanaKadar` | true/false | hayır | `false` | 218 çizgi: seçilen altıgende biter (en çok `boyFt`; altıgen daha uzaktaysa olmaz). |
| `sekil` | seçenek: `koni`, `cizgi`, `yayilim`, `kure` | evet | `"koni"` | Alan: koni/çizgi senden (yön seçilen altıgen), yayılım senin çevren, küre `menzilFt` içindeki noktada. |
| `boyFt` | formül | evet | — | Koni/çizgi uzunluğu, yayılım/küre yarıçapı (ft); 199: seviye tablosu da (`{ "3": 20, "11": 30 }`). |
| `elementler` | hasar türü listesi | hayır | — | 199: hasar türü bunlardan seçilir (sahibine sorulur; `elementSec` ile bu tur seçilmişse o). Seçim o turun silahsız ve Monk silahı vuruşlarına da geçer. |
| `genislikFt` | tamsayı | hayır | `5` | Çizgi genişliği (ft). |
| `menzilFt` | tamsayı | hayır | `60` | Küre merkezinin en çok uzaklığı (ft). |
| `save` | nesne | evet | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `hasarlar` | nesne/liste (açıklamadaki biçim) | hayır | — | Hasarlar: `[{ "zar": "4d8", "hasarTuru": "bludgeoning" }, …]` (her biri bir kez atılır; `save.yari` başarıda yarısı). |
| `durumlar` | nesne/liste (açıklamadaki biçim) | hayır | — | Başarısızlıkta durumlar: `[{ "durum": "Frightened", "sure": 10 }]` (süre tur, varsayılan 1). |
| `itme` | nesne/liste (açıklamadaki biçim) | hayır | — | Başarısızlıkta zorla hareket: `{ "yon": "it" \| "cek", "mesafeFt": 15 }` (senden; zorla hareket girişi; 136 `merkezden: true`: küre merkezinden/merkezine). |
| `yereSer` | true/false | hayır | `false` | Başarısızlıkta Prone. |
| `direncYokSay` | true/false | hayır | `false` | 209: ilk hasar kendi türünün direncini yok sayar (bağışıklık kalır). |
| `durumluysa` | nesne/liste (açıklamadaki biçim) | hayır | — | Komuttan önce `durum`daki hedefin dalı (`hasarlar`, `durumlar`, `uyku`: `{ "sure", "turBasiZar", "turBasiHasarTuru", "uyandiranTurler" }`; uyku: Unconscious, tur başı hasar uyandırmaz, yalnız `uyandiranTurler` hasarı ya da dost sarsması uyandırır). |
| `zemin` | nesne/liste (açıklamadaki biçim) | hayır | — | Alan `sure` tur kalır; içindekilerin `kurtulmaZari` (`{ "yetenek": "wis", "zar": "-1d4" }`) kurtarmalarına eklenir. |
| `secilenCek` | tamsayı | hayır | — | Seçilen (komutun hedefi) alandaki düşman kurtulmadan bağımsız sana doğru bu kadar ft çekilir. |
| `dezavantajTur` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | KANCA-122 (122+): bu yaratık türleri kurtulmayı dezavantajlı atar (ör. `["undead", "fiend"]`). |
| `surekli` | nesne/liste (açıklamadaki biçim) | hayır | — | 136: başarısızlıkta süregelen hasar `{ "zar": "1d6", "hasarTuru": "slashing", "sure": 2, "iyilesinceBiter": true, "yanma": false }` (tur başında). |
| `basarisizEtki` | nesne/liste (açıklamadaki biçim) | hayır | — | 136: başarısızlıkta süren etki `{ "tepkiYok": true, "konsDez": true, "acBonusu": -2, "hizFt": -10, "sure": 1 }`; Tur 5: `iyilesmeYok` (süre boyunca can kazanamaz), `konsKir` (konsantrasyonu hemen biter). |
| `herkes` | true/false | hayır | `false` | 136: alandaki bütün yaratıklar (dostlar ve sen dahil değilsen dostların da; fırlatılan bomba). |
| `iyilestirHer` | formül | hayır | — | 136: hasar alan her düşman başına kendine iyileşme zarı. |
| `basariliEtki` | nesne/liste (açıklamadaki biçim) | hayır | — | 211: kurtulmayı geçende süren etki `{ "acBonusu": -1, "hizFt": -10, "sure": 3 }`. |
| `yuzey` | nesne/liste (açıklamadaki biçim) | hayır | — | 136: alanın altıgenlerine yüzey `{ "yuzey": "fire", "sure": 2 }`. |
| `siperYok` | true/false | hayır | `false` | 137: yarım ve üç çeyrek siper DEX kurtulmasına eklenmez (yüksek yaylı atış). |
| `duvarAsar` | true/false | hayır | `false` | 137: duvar ve siper aşılır: alan altıgenlerindeki her hedef (görüş denetimi yok). |
| `yerde` | true/false | hayır | `false` | 137: yalnız yerdeki (uçmayan, irtifası 0) yaratıklar. |
| `yukseklikFt` | tamsayı | hayır | — | 137: alanın tepesi (ft; ışık sütunu): daha yüksekte uçan etkilenmez (yoksa her irtifa). |
| `dostGecici` | formül | hayır | — | 137: alandaki dostlara (sen hariç) geçici can (bir kez atılır). |
| `dagit` | seçenek listesi: `karanlik`, `gaz` | hayır | — | 137: alandaki büyülü karanlık (`karanlik`) ve sis/buhar/zehir bulutları (`gaz`) dağılır. |
| `turEk` | nesne/liste (açıklamadaki biçim) | hayır | — | 137: bu yaratık türüne ek `{ "tur": "construct", "hasarlar": [...], "durumlar": [...] }` (ek hasar aynı kurtulmayla, durumlar başarısızlıkta). |
| `tekrarKurtulma` | true/false | hayır | `false` | 137: başarısızlık durumları hedefin her tur sonunda aynı kurtulmayla yenilenir (başarıda biter). |
| `tekKurtulma` | true/false | hayır | `false` | 198 (`tekrarKurtulma` ile): bütün durumlar tek kurtulmayla biter (tur sonunda tek zar; süre ilk durumunki). |
| `nesneHasari` | true/false | hayır | `false` | 137: alanda yaratık olmasa da nesneler ve duvar panelleri tam hasar alır. |

Örnek:

```json
{"tur":"alanKurtulma","tetik":"eylem","sekil":"yayilim","boyFt":15,"save":{"yetenek":"str","dc":15,"yari":true},"hasarlar":[{"zar":"3d8","hasarTuru":"bludgeoning"}],"itme":{"yon":"it","mesafeFt":10},"yereSer":true}
```

## `tasYankisi`

113: tepkiyle hasar azaltan özelliğin (Stone's Endurance) zarına `ekZar` eklenir; azaltılan hasarın `oran` katı (aşağı) `menzilFt` içindeki saldırgana `hasarTuru` hasarı olarak döner.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: KARAR101 her hasarda tepki (`karar101.ts` `stoneEnduranceFx`, kayıt `registerDamageReduceHook`) + komut sonu (`paket/p113.ts`; geri dönen hasar `map_effect`).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `ekZar` | formül | evet | — | Azaltma zarına ek. |
| `oran` | sayı | hayır | `0.5` | Azaltılan hasarın geri dönen oranı. |
| `hasarTuru` | hasar türü | hayır | `"thunder"` | Geri dönen hasarın türü. |
| `menzilFt` | tamsayı | hayır | `5` | Saldırgana en çok uzaklık (ft). |

Örnek:

```json
{"tur":"tasYankisi","ekZar":"1d8","oran":0.5,"hasarTuru":"thunder"}
```

## `iyilesmeYok`

122: isabet edilen hedef, kullananın bir sonraki turunun sonuna kadar (ya da `sure` ile hedefin bir sonraki turunun başına / sonuna kadar) can kazanamaz.

- Tetikler: `isabet` (varsayılan `isabet`).
- Hedefler: `vurulan` (varsayılan `vurulan`).
- Sistem ve kanca: Hedefte süren etki `noHeal` + `endAfterSourceTurn` (reducer `healed` olayını yok sayar; `effects.ts` kaynağın tur sonu). 121 ve altı savaşta çalışmaz.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `sure` | süre | hayır | — | KANCA-122 D: "hedefTurBasi" ya da "hedefTurSonu" (yoksa kullananın bir sonraki turunun sonu). |

Örnek:

```json
{"tur":"iyilesmeYok","tetik":"isabet","hedef":"vurulan"}
```

## `canCal`

122: o isabette hedefe UYGULANAN (direnç sonrası) `hasarTuru` hasarının `oran` katı (aşağı) kadar can kazanırsın. (Görevdeki `canCal: { tur, oran, turdaBir }`: `tur` ilkel adıyla çakıştığı için alan adı `hasarTuru`; turda bir ortak `turdaBir` alanı.)

- Tetikler: `isabet` (varsayılan `isabet`).
- Sistem ve kanca: İsabet kancasının `after` dökümü (`hitHooks.ts` `dealtOf`: silahın payı = uygulanan toplam − ekler; tür başına), `healed` olayı. 121 ve altı savaşta çalışmaz.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `hasarTuru` | hasar türü | evet | — | Sayılan hasar türü (silahın kendi payı ve aynı türdeki ekler). |
| `oran` | sayı | hayır | `0.5` | Uygulanan hasarın kazanılan oranı (0–1). |

Örnek:

```json
{"tur":"canCal","tetik":"isabet","hasarTuru":"necrotic","oran":0.5,"turdaBir":true}
```

## `surekliHasar`

136: süreli tur başı hasarı (kanama, çürük, yanma); kurtulmalıysa geçemeyene.

- Tetikler: `isabet`, `eylem`, `bonus`, `oldurunce`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `isabet`).
- Hedefler: `vurulan`, `dusman`, `dusmanlar`, `bitisikDusmanlar`, `alan`, `olaydaki`, `vurulanCevresi` (varsayılan `vurulan`).
- Sistem ve kanca: Süren etki `ongoing` (`noSave`, tur başı `effect_tick`), `endsOnHeal`, yanmada `extinguish`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `zar` | formül | evet | — | Tur başı hasarı. |
| `hasarTuru` | hasar türü | evet | — | Hasar türü. |
| `sure` | süre | hayır | `2` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `hizCarpan` | sayı | hayır | — | 198: hasarın patladığı turda hız çarpanı (0,5 yarı). |
| `tek` | true/false | hayır | `false` | 198: bir hedefte bu özellikten tek etki; yeniden konan eskisinin yerine geçer. |
| `iyilesinceBiter` | true/false | hayır | `false` | Hedef iyileşince biter (kanama). |
| `yanma` | true/false | hayır | `false` | Yanma: eylemle Prone olup söndürülür (SRD Burning; `escape`). |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `yaricapFt` | tamsayı | hayır | `10` | Alan/çoklu hedef yarıçapı (ft; `dostlar`, `dusmanlar`, `alan` hedefinde). |
| `enCok` | tamsayı | hayır | — | En çok hedef. |

Örnek:

```json
{"tur":"surekliHasar","tetik":"isabet","hedef":"vurulan","zar":"1d4","hasarTuru":"slashing","sure":2,"save":{"yetenek":"con","dc":15},"iyilesinceBiter":true,"turdaBir":true}
```

## `saldiriEtkisi`

136: hedefe göre saldırı zarı kipi ya da bonusu (koşullar hedefle değerlendirilir); `yon: bana` sana yapılan saldırılara.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Silah saldırısı kip kaynakları (`features.ts` `weaponAttackEvents`, kanca `p136hook.ts` `attackMods136`); silaha bağlı eşyada yalnız o silahla.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `etki` | seçenek: `avantaj`, `dezavantaj`, `bonus`, `siperYok`, `kalkanYok`, `konsDc` | hayır | `"avantaj"` | 209: konsDc: bu saldırının hasarının konsantrasyon kurtarmasında DC `miktar` artar. Avantaj, dezavantaj, saldırı zarına `miktar`; siperYok: `miktar` (2 yarım, 5 üç çeyrek; varsayılan 2) siperi yok sayar; kalkanYok: hedefin kalkanı sayılmaz (+2). |
| `miktar` | formül | hayır | — | Bonus (etki bonus). |
| `saldiri` | seçenek: `silah`, `yakin`, `menzilli`, `hepsi` | hayır | `"silah"` | Hangi saldırılar. |
| `firsat` | true/false | hayır | `false` | Yalnız fırsat saldırısı. |
| `yon` | seçenek: `benim`, `bana` | hayır | `"benim"` | Senin saldırıların ya da sana yapılanlar. |
| `digerSilahlar` | true/false | hayır | `false` | 136: yalnız eşyanın bağlı silahı DIŞINDAKİ silahlarla yapılan saldırılar (Berserker Axe laneti). |

Örnek:

```json
{"tur":"saldiriEtkisi","etki":"avantaj","kosul":["hedefKonsantrasyon"]}
```

## `buyuGucu`

136: büyü kurtarma DC'si ve büyü saldırısı eklentisi (koşulsuz pasif).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaşçı kurulurken `spellSaveDc`/`spellAttack` (136+ savaş).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `yalnizMenzilli` | true/false | hayır | `false` | 218: `saldiriBonusu` yalnız menzilli büyü saldırısına. |
| `dcBonusu` | tamsayı | hayır | — | Büyü kurtarma DC'sine. |
| `saldiriBonusu` | tamsayı | hayır | — | Büyü saldırı zarına. |
| `alanHasar` | tamsayı | hayır | — | 209: alan büyülerinin hasarına hedef başına eklenen. |
| `durumDc` | nesne/liste (açıklamadaki biçim) | hayır | — | 211: hedef bu durumlardan birindeyken büyülerinin DC'sine eklenen: `{ "durumlar": ["Frightened"], "ek": 1 }`. |
| `turDc` | nesne/liste (açıklamadaki biçim) | hayır | — | 211: bu türde hasar veren büyülerinin DC'sine eklenen: `{ "tur": "cold", "ek": 1 }`. |
| `yakinDezYok` | true/false | hayır | `false` | 136: yanında düşman varken menzilli büyü saldırısı dezavantajsız. |

Örnek:

```json
{"tur":"buyuGucu","dcBonusu":1,"saldiriBonusu":1}
```

## `beceriBonusu`

136: beceri kontrollerine sabit eklenti (eksi olabilir) ya da avantaj (pasif; koşullu da).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Süren etki `skillPlus136` (`rules/skills.ts` `skillBonus`; koşullu da) ve avantaj `checkAdvSkill` (136+ savaş).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `beceriler` | metin | hayır | — | Virgüllü beceri kimlikleri (stealth, perception, performance…). |
| `miktar` | sayı | hayır | — | Eklenti (tam sayı; eksi olabilir: eşya bedeli). |
| `avantaj` | true/false | hayır | `false` | Avantaj. |

Örnek:

```json
{"tur":"beceriBonusu","beceriler":"stealth","miktar":1}
```

## `elementSec`

199: bu tur silahsız ve Monk silahı vuruşlarının hasar türünü seçersin (eylemsiz; aynı turdaki `alanKurtulma.elementler` de onu kullanır).

- Tetikler: `serbest` (varsayılan `serbest`).
- Sistem ve kanca: Süren etki `pkElement` (tur sonunda biter; `paket/p199.ts`), silah saldırısının hasar türü `features.ts` `weaponAttackEvents`. Sürüm 199+.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `elementler` | hasar türü listesi | evet | — | Seçilebilen türler (ilki varsayılan). |

Örnek:

```json
{"tur":"elementSec","tetik":"serbest","elementler":["fire","cold"]}
```

## `silahOzelligi`

136: eşya silahının özelliği (bağlı silah): saldırı/hasar yeteneği seçimi, hasar türü, Heavy yok, erişim; hasar zarı, ustalık, Light, Two-Handed, menzil (katalog silahının taban silahtan farkı).

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaşçı kurulurken bağlı silahın saldırı seçenekleri (`create.ts`; 136+ savaş).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `ustalikSec` | seçenek listesi: `topple`, `push` | hayır | — | 218: karakter bu silahta ustalık seçtiyse, her isabette bunlardan biri seçilir (seçim istemi). |
| `yetenek` | seçenek: `strDex`, `strInt`, `buyu`, `sinif`, `str`, `dex`, `int`, `wis`, `cha` | hayır | `"strDex"` | Saldırı ve hasar yeteneği: strDex (Finesse gibi yüksek olanı), strInt, buyu (INT/WIS/CHA yüksek olanı), sinif (aile eşyasının kilidini açan sınıfın büyü yeteneği; yalnız eşyada) ya da sabit. |
| `hasarTuru` | hasar türü | hayır | — | Silahın hasar türü. |
| `agirYok` | true/false | hayır | `false` | Heavy özelliği yok (düşük STR/DEX dezavantajı kalkar). |
| `erisimFt` | tamsayı | hayır | — | Yakın dövüş erişimi (ft). |
| `zar` | nesne/liste (açıklamadaki biçim) | hayır | — | YAKINDA-SIFIR kilit turu: hasar zarı ("1d8"; değiştirici aynı kalır). |
| `zarIkiEl` | nesne/liste (açıklamadaki biçim) | hayır | — | İki elle tutulan seçenekte hasar zarı (Versatile ya da `ikiEl`). |
| `ustalik` | seçenek: `cleave`, `graze`, `nick`, `push`, `sap`, `slow`, `topple`, `vex` | hayır | `"cleave"` | Silahın ustalığı (karakter bu silahta ustalık seçtiyse onun yerine). |
| `hafif` | true/false | hayır | `false` | Light (saldırı seçeneği; yan el kuralı taban silahınki). **Kısmi:** Yan el (Light ek saldırısı) uygunluğu taban silahın verisinden.. |
| `ikiEl` | true/false | hayır | `false` | Two-Handed: iki elle tutulur (Great Weapon Fighting zarı). **Kısmi:** Kalkan ve yan el engeli taban silahın verisinden.. |
| `menzil` | nesne/liste (açıklamadaki biçim) | hayır | — | Menzilli/fırlatılan seçeneğin normal ve uzun menzili `[15, 45]` (ft). |

Örnek:

```json
{"tur":"silahOzelligi","yetenek":"strDex","agirYok":true}
```

## `bumerang`

147 (Görev BUMERANG): bağlı silahın atış seçeneği bumerang olur: tur N atılır, N + 1 uçuşta, N + 1 + bekleme hazır (savaş turu sayacı); aynı turda ikinci atış yok, hiç yere düşmez, sahibi bayılınca elinde kalır.

- Tetikler: `pasif` (varsayılan `pasif`).
- Sistem ve kanca: Savaşçı kurulurken bağlı silahın menzilli seçeneğine `bumerang` (`create.ts`); kapı `battle/bumerang.ts` `bumerangProblem`, kayıt olayı `boomerang_thrown` (147+ savaş).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `bekleme` | tamsayı | hayır | `1` | Uçuşta geçen tur sayısı (1: tur N atılır, N + 2 hazır). |

Örnek:

```json
{"tur":"bumerang","bekleme":1}
```

## `aniOlum`

136 (Tur 5): anında ölüm (Nine Lives Stealer, Vorpal Sword, Talisman of Pure Good). Kurtulmalı: geçemeyen ölür (Death Ward bir kez boşa çıkarır), geçen `basariZar` hasarı alır. `kafa`: kurtulmasız kafa kesme; kesilemeyen (kesme hasarına bağışık, başsız tür: ooze, elemental, plant; Gargantuan) ya da Legendary Resistance harcayan `yerineZar` alır.

- Tetikler: `isabet`, `eylem` (varsayılan `isabet`).
- Hedefler: `vurulan`, `dusman` (varsayılan `vurulan`).
- Sistem ve kanca: Ölüm `damageEffect` (can + azami can: `instant_death`; Power Word Kill yolu, `spells69.ts`); kurtulma `resolveSave` + `saveMode`; `paket/p136.ts` `aniOlumRun`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `menzilFt` | tamsayı | hayır | `30` | Hedef menzili (ft). |
| `dogal20` | true/false | hayır | `false` | Yalnız doğal 20 atılan saldırıda (kritik aralığı genişlese de). |
| `canEnCok` | tamsayı | hayır | — | Hedefin canı bundan az olmalı (ör. 100). |
| `muafTurler` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | Bu türler kurtulmayı kendiliğinden geçer. |
| `dezavantajTur` | seçenek listesi: `aberration`, `beast`, `celestial`, `construct`, `dragon`, `elemental`, `fey`, `fiend`, `giant`, `humanoid`, `monstrosity`, `ooze`, `plant`, `undead` | hayır | — | Bu türler kurtulmayı dezavantajla atar. |
| `kafa` | true/false | hayır | `false` | Kafa kesme (kurtulmasız). |
| `yerineZar` | formül | hayır | — | Kafa kesilemezse ya da Legendary Resistance harcanırsa ek hasar. |
| `yerineTur` | hasar türü | hayır | `"slashing"` | yerineZar türü. |
| `basariZar` | formül | hayır | — | Kurtulmayı geçen hedefe hasar. |
| `basariTur` | hasar türü | hayır | `"psychic"` | basariZar türü. |
| `yerde` | true/false | hayır | `false` | Hedef yerde olmalı (uçan/havada değil). |
| `olunceHarca` | true/false | hayır | `false` | Kaynak yalnız hedef ölürse harcanır (geçen kurtulma yük harcamaz). |

Örnek:

```json
{"tur":"aniOlum","tetik":"isabet","hedef":"vurulan","dogal20":true,"canEnCok":100,"save":{"yetenek":"con","dc":15},"muafTurler":["construct","undead"],"olunceHarca":true}
```

## `bedel`

136: kendine direnç dışı hasar (güç bedeli).

- Tetikler: `eylem`, `bonus` (varsayılan `eylem`).
- Sistem ve kanca: `effect_tick` (direnç uygulanmaz).

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `zar` | formül | evet | — | Hasar. |
| `hasarTuru` | hasar türü | hayır | `"necrotic"` | Tür (yalnız günlük). |

Örnek:

```json
{"tur":"bedel","tetik":"bonus","zar":"1d8","hasarTuru":"necrotic"}
```

## `sonrakiIsabet`

136: sonraki isabetli saldırına ek hasar (bir kez); istenirse o turdaki saldırılara avantaj ya da bonus.

- Tetikler: `bonus`, `eylem`, `isabet`, `oldurunce`, `turBasi`, `hasarVerince`, `kurtulunca`, `iyilestirince`, `durumVerince`, `dashYapinca`, `ziplayinca`, `yakinVuruldum`, `iskalandim`, `iyilesince`, `saldirmadanTurSonu`, `kurtulamadi`, `buyuVerince`, `uzaktanIskalandim`, `bicimeGirince`, `flurryYapinca`, `destekVerince`, `vuruldum`, `turSonu` (varsayılan `bonus`).
- Sistem ve kanca: Sahibinde süren etki `p136Next` (isabet kancası harcar), `attackAdv`/`attackBonus136`.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `enCok` | tamsayı | hayır | — | 218: sabit ek hasarın üst sınırı. |
| `zar` | formül | hayır | — | Ek hasar. |
| `hasarTuru` | hasar türü | hayır | `"silah"` | Tür ("silah": saldırının türü). |
| `olayTuru` | true/false | hayır | `false` | Tür olaydaki hasarın türü. |
| `saldiri` | seçenek: `silah`, `yakin`, `menzilli`, `buyu`, `hepsi` | hayır | `"silah"` | Hangi saldırı. |
| `avantaj` | true/false | hayır | `false` | Süre boyunca saldırıların avantajlı. |
| `bonus` | formül | hayır | — | Süre boyunca saldırı zarına. |
| `hedefe` | true/false | hayır | `false` | Yalnız olaydaki yaratığa. |
| `herkes` | true/false | hayır | `false` | 209 (`hedefe` ile): bu yaratığa yapılan ilk saldırı, kim yaparsa yapsın, avantajlı; sonra biter. |
| `sure` | süre | hayır | `"hedefTurSonu"` | Süre: tur sayısı (1 tur = 6 sn), "kalici" (savaş boyu) ya da KANCA-122 (122+): "tur" (yalnız bu tur: sahibinin bu turunun sonunda biter; `isaret`, `zarEtkisi`), "hedefTurBasi" / "hedefTurSonu" (etkiyi taşıyanın bir sonraki turunun başına / sonuna dek; `durumUygula`, `zarEtkisi`, `isaret`, `iyilesmeYok`; 121 ve altı yalnız bu tur); 198: "hedefSonrakiTurSonu" (taşıyanın SONRAKİ turunun sonu: kendi turunda konduysa o tur sayılmaz; `durumUygula`, `surekliHasar`, `alanKurtulma.durumlar`). |

Örnek:

```json
{"tur":"sonrakiIsabet","tetik":"hasarVerince","olayTurleri":["fire"],"zar":"1d4","olayTuru":true,"turdaBir":true}
```

## `gizliKal`

136: saldırı gizliliği (Hide) bozmaz: tetiklendiği tur (isabet/düğme) ya da pasif `iskalarsa` ile yalnız bütün saldırılar ıskalayınca.

- Tetikler: `pasif`, `isabet`, `bonus` (varsayılan `pasif`).
- Sistem ve kanca: Tetiklenince `trait_turn` `p136:gizliKal`; `stealth.ts` `attackRevealEvents` atlar.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `iskalarsa` | true/false | hayır | `false` | Pasif: komuttaki bütün saldırılar ıskaladıysa. |

Örnek:

```json
{"tur":"gizliKal","iskalarsa":true}
```

## Çağrı yaratığı (`yaratiklar`)

Paket düzeyinde (alt sınıfların yanında) `"yaratiklar": [ ... ]`. `cagir` ilkeli `yaratik` alanıyla buna başvurur. Yaratık R3 çağırma yolundan sıraya girer (`summoned` olayı yaratığın tamamını taşır: replay ve kayıt paket silinse de aynı). Biçim SRD canavar şemasıyla aynı alanların Türkçe karşılığı.

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `id` | kimlik | evet | — | Paket içinde benzersiz kimlik (`cagir.yaratik`). |
| `ad` | metin | evet | — | `{ "tr": "...", "en": "..." }`. |
| `boyut` | seçenek: `T`, `S`, `M`, `L`, `H`, `G` | hayır | `"M"` | Boyut (T, S, M, L, H, G). |
| `boyutSeviye` | nesne | hayır | — | 190: sahibinin sınıf seviyesine göre asıl boyut (`{ "7": "M" }`; 189 ve altında `boyut`). |
| `tur` | metin | hayır | `"beast"` | Yaratık türü (beast, fey, undead, construct, elemental, celestial, fiend, dragon, plant, aberration…). |
| `ac` | formül | evet | — | Zırh sınıfı (sayı ya da formül: `"13+$pb"`). |
| `hp` | formül | evet | — | Can (sayı, formül `"5+$lvl2"` ya da seviye tablosu `{ "3": 20, "11": 45 }`; çarpma yok). |
| `hiz` | nesne | hayır | — | `{ "yurume": 30, "ucma": 0, "yuzme": 0, "tirmanma": 0 }` (ft). |
| `yetenekler` | nesne | evet | — | `{ "str": 12, "dex": 14, "con": 12, "int": 6, "wis": 12, "cha": 6 }`. |
| `saldirilar` | nesne | hayır | — | Saldırılar (aşağıda). |
| `cokluSaldiri` | tamsayı | hayır | `1` | Saldırı eylemiyle kaç saldırı (Multiattack; 1 yok). |
| `direncler` | hasar türü listesi | hayır | — | Direnç. |
| `bagisikliklar` | hasar türü listesi | hayır | — | Bağışıklık. |
| `durumBagisikliklari` | durum listesi | hayır | — | Durum bağışıklıkları. |
| `buyusuzDirencler` | hasar türü listesi | hayır | — | P7: büyüsüz saldırılara direnç (büyülü vuruş aşar). |
| `canavar` | metin | hayır | — | P7: SRD canavar kimliği (`data/monsters.json`); verilirse stat bloğu oradan (ac/hp/yetenekler/saldırılar gerekmez). |
| `karanlikGorus` | tamsayı | hayır | — | Karanlık görüş (ft). |
| `ozellikler` | seçenek listesi: `tirmanici`, `surudeTaktik` | hayır | — | Motorun bildiği özellikler: tirmanici (Spider Climb), surudeTaktik (Pack Tactics). |
| `eylemler` | seçenek listesi: `saldiri`, `kacin`, `yardim` | hayır | `["saldiri","kacin","yardim"]` | Eylem seçenekleri; `saldiri` yoksa saldıramaz (familiar gibi). |
| `jeton` | nesne | hayır | — | Jeton: `{ "gorsel": "<canavar kimliği ya da arketip>", "ton": 0–359 (renk tonu kaydırma, derece), "halka": "#rrggbb" }`. |
| `binek` | nesne | hayır | — | MB7 (kural sürümü 70+): binek olabilen çağrı yaratığı: `{ "kural": "sahip" \| "dost", "enBuyukBinici": "T"–"G", "biniciSayisi": 1, "minSeviye": 1–20, "kontrol": "kontrollu" \| "bagimsiz" }`. MB2 (kural sürümü 74+): `kontrol`: kontrollu = binek binicinin turunda hareket eder, kendi turu yok, eylemi yalnız Dash/Disengage/Dodge; bagimsiz (varsayılan) = kendi turunda oynar. `kural`: sahip = yalnız çağıran biner, dost = her dost (varsayılan dost). `enBuyukBinici`: binicinin en büyük boyutu (motor ayrıca bineğin binicide en az bir boy büyük olmasını ister). `biniciSayisi`: şimdilik yalnız 1. `minSeviye`: çağıranın seviyesi bu eşiğin altındaysa binilmez. Alan yoksa çağrıya binilmez (70+); binme/inme, düşme ve uçan binek kuralları çekirdek binek sisteminden (MB1/MB3). |

### Saldırı (`saldirilar[]`)

| Alan | Tip | Zorunlu | Varsayılan | Açıklama |
|---|---|---|---|---|
| `ad` | metin | evet | — | Saldırı adı (TR). |
| `tur` | seçenek: `yakin`, `menzilli` | hayır | `"yakin"` | Yakın dövüş ya da menzilli. |
| `bonus` | formül | hayır | `"sahip"` | İsabet bonusu: sayı, formül ya da "sahip" (sahibinin büyü saldırı bonusu). |
| `hasar` | formül | evet | — | Hasar (`"1d8+$pb"`). |
| `hasarTuru` | hasar türü | evet | — | Hasar türü. |
| `erisimFt` | tamsayı | hayır | `5` | Erişim (ft). |
| `menzil` | nesne | hayır | — | `[normal, uzun]` (ft; menzilli). |
| `save` | nesne | hayır | — | Kurtulma: `{ "yetenek": "wis", "dc": "buyu" \| 14 \| ["wis","cha"], "yari": false }`. dc: "buyu" büyü DC'si (yoksa 8 + PB + en iyi INT/WIS/CHA), sayı sabit, liste 8 + PB + listedeki en iyi değiştirici. `yari`: başarıda yarım hasar. |
| `ek` | nesne | hayır | — | Saldırı eki (`data/attack-riders.json` biçimi: `prone`, `grapple`, `conditions`, `extra`…). |

### Jeton

Yeni görsel dosyası gerekmez. `jeton.gorsel` mevcut bir canavar kimliği (`public/monsters/<id>.webp`) ya da arketiptir; `ton` renk tonunu kaydırır (CSS `hue-rotate`, derece), `halka` jetonun altına renkli halka çizer (çizim anında; `src/ui/Avatar.tsx`). Görsel yoksa ya da tanınmazsa yedek arketip (`yaratik`) kullanılır; bu hata değil uyarıdır (`check:icerik` "jetonYedek").

| Arketip | Ödünç görsel |
|---|---|
| `ejderha` | `red-dragon-wyrmling` |
| `element` | `fire-elemental` |
| `ruzgar` | `air-elemental` |
| `kurt` | `dire-wolf` |
| `kopek` | `mastiff` |
| `bocek` | `giant-spider` |
| `golem` | `animated-armor` |
| `melek` | `deva` |
| `peri` | `sprite` |
| `binek` | `draft-horse` |
| `kus` | `hawk` |
| `zombi` | `zombie` |
| `iskelet` | `skeleton` |
| `hayalet` | `specter` |
| `bitki` | `awakened-tree` |
| `dokunac` | `roper` |
| `seytan` | `imp` |
| `kukla` | `homunculus` |
| `yaratik` | `wolf` |

Örnek:

```json
{"id":"kul-kurdu","ad":{"tr":"Kül Kurdu","en":"Ash Wolf"},"boyut":"M","tur":"beast","ac":"12+$pbYari","hp":{"3":15,"11":40},"hiz":{"yurume":40},"yetenekler":{"str":12,"dex":15,"con":12,"int":3,"wis":12,"cha":6},"saldirilar":[{"ad":"Isırık","tur":"yakin","bonus":"sahip","hasar":"1d6+$pb","hasarTuru":"piercing","ek":{"prone":{"maxSize":"M","save":{"ability":"str","dc":11}},"status":"uygulandı"}}],"ozellikler":["surudeTaktik"],"jeton":{"gorsel":"kurt","ton":200,"halka":"#7fb3ff"}}
```

## Kalıba uymayan (ilkel olmayan) kalıplar: ilk tahmin

| Kalıp | Neden ilkel değil | Yol |
|---|---|---|
| Yapışma (attach): hedefle birlikte hareket, her tur hasar, eylemle sökme | Canavar tarafında 3 kalem (ENVANTER 7d), alt sınıflarda tekil. | Arcane Hand Grasping / yakalama sürüklemesi üstüne ortak ilkel (P1 adayı). |
| Taraf değiştirme / ele geçirme (Dominate, likantrop laneti) | Savaş dengesi büyük; alt sınıf özelliklerinde nadir. | `allegianceSwap` (Kuyruk 18); ev kuralı anahtarıyla özel. |
| Yanılsama nesnesi (görüş keser, geçilir, incelemeyle bozulur) | Büyülerde 6 kalem, alt sınıfta Aldatma tarzı birkaç özellik; motorda yanılsama nesnesi yok. | K53 geçici engel `blocksSight` + bozulma eylemi (P1 adayı). |
| Biçim değişiminde jeton ve stat bloğu değişimi (gerçek Wild Shape) | `bicim` ilkeli yalnız süren etki; stat bloğu değişmez. | Wild Shape `shape_changed` yolu (canavar kimliğiyle) ileride `bicim.canavar` alanı. |
| Zarı yeniden attırma (rakibe yeni d20) | P6 zar mührü ve zorla sonuç d20 testini değiştirir; "rakip yeniden atsın, kötüsünü alsın" ayrı bir karar anı ister. | `ExtraDie.reroll` `worse` yolu genelleştirilince. |
| Savaş dışı yetenekler (sosyal, keşif, zanaat, dil, ritüel) | Savaş motoru dışı. | `hikaye` durumu. |
| Eşya üretme / sarf eşyası (iksir, ok, bomba yaratma) | `consumables` savaş başında karakterden. | `use_item` + süreli sarf eşyası ilkeli (P1 adayı). |

## Yazım kılavuzu

1. Özelliği oku; savaşta ne yaptığını tek cümleyle yaz (tetik + hedef + etki). Savaş dışıysa `"status": "hikaye"`, ilkel yazma.
2. Kullanım sınırı varsa önce bir `kaynak` ilkeli yaz (`id`, `sayi`, `yenilenme`) ya da sınıf kaynağını kullan.
3. Etkiyi yukarıdaki ilkellerden kur: bir düğmede birden çok ilkel olabilir (örn. `isinlan` + `gecicCan`, ikisi `"tetik": "bonus"`). Koşulları `kosul` ile, sınırları `turdaBir` ve `kaynak` ile ver.
4. Yaratık çağırıyorsa paket düzeyinde `yaratiklar` tanımla, `cagir.yaratik` ile başvur; jeton için arketip ya da canavar kimliği, isteğe bağlı `ton`/`halka`.
5. Durum etiketi: ilkeller özelliği tam karşılıyorsa `"calisir"`; bir kısmı eksik ya da **Kısmi** alan kullanıyorsa `"kismi"`; ilkelle karşılanamıyorsa `"calismiyor"` (motorda sistem bekliyorsa `"planli"`, savaş dışıysa `"hikaye"`). `calisir`/`kismi` yalnız `ilkeller` (ya da ok/partial `effect`) varken geçerlidir; ilkelsiz `calisir` hata verir.
6. `npm run check:icerik` çalıştır. Çıktıda hata satırı `alt-sinif/ozellik ilkeller[2].zar ilkelDeger` biçimindedir: alt sınıf ve özellik kimliği, ilkelin dizideki sırası, alan adı ve hata kodu (metin yazılmaz).

### Hata kodları

| Kod | Anlamı |
|---|---|
| `ilkelTur` | bilinmeyen ilkel adı (`tur`) |
| `ilkelAlan` | ilkelde (ya da yaratıkta) bilinmeyen alan |
| `ilkelDeger` | geçersiz değer (tip, seçenek, formül sözdizimi, tetik/hedef bu ilkelde izinli değil) |
| `ilkelEksik` | zorunlu alan yok |
| `yaratikRef` | `cagir.yaratik` paketin yaratıklarında yok |
| `kaynakRef` | `kaynak.id` alt sınıfın kaynaklarında ya da sınıf kaynaklarında yok |
| `effectStatus` | `calisir`/`kismi` ama ilkel ya da çalışan etki yok (ya da tersi) |
| `jetonYedek` | (uyarı) jeton görseli yok ya da tanınmadı; yedek arketip |
