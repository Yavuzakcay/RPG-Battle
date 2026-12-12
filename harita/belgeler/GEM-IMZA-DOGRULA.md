# GEM-IMZA-DOGRULA ve TAS-EJDERHA-ADLARI-DENETIM (rapor, 2026-12-12)

Yalnız denetim: kod, veri ve kural sürümü değişmedi. Güncel kural sürümü **138** (`data/kural-surumu.json`).

## Kısa sonuç

| Hat | Bonus eylemli imza (130+) | 134 imza gücü | YZ gerçek savaşta kullanıyor mu | Kart satırı (savaş) | Dungeondex | Durum |
|---|---|---|---|---|---|---|
| Omega | Toprağa Gömül / Burrow In | Swallow (Genç+) | İmza: evet, 4 evrede 20/20 savaş. Swallow: **0/60** | var (TR/EN) | imza ve Swallow **yok** | imza çalışır; Swallow kısmi |
| Sigma | Kristal Görünmezlik / Crystal Invisibility | Prism Ward | evet (13/20 Yavru, 19–20/20 diğerleri); Prism Ward 17–20/20 | var | **yok** | çalışır |
| Delta | Yüksel / Soar (+131 dalış, yarı hasar) | Storm Veil | evet, 4 evrede 20/20; dalış işareti her savaşta | var | **yok** | çalışır (Storm Veil sayılmadı, pasif) |
| Gamma | Kuvvet Kalkanı / Force Shield + İyileştirme Engeli | Frozen Dread | evet, 20/20; kalkan emdi 18–20/20; Frozen Dread 17–20/20 | var | **yok** | çalışır; kalkan sırası tuhaf |
| Alfa | **yok** (`GemHat` içinde Alfa yok) | Tidal Surge (+ Alphazar dalışı 126+) | Tidal Surge her evrede; Alphazar dalışı 183 kez. **Yavru savaşı boşa geçiriyor** | **yok** | Tidal Surge var, dalış **yok** | **kısmi** |

## 1. Kaynaklar

- Kural sürümleri: 130 imza (`src/battle/gemImzaSurum.ts`), 131 denge katmanı `s131` (`gemDengeSurum.ts`), 132 `s132` Toprak Bükme / Attribute 20 (`gemTamSurum.ts`), 134 imza güçleri (`gemTam2Surum.ts`), 135 denge katmanı (`gemTam3Surum.ts`), 138 `s138` kolları (`dengeSifirSurum.ts`).
- Veri: `data/gem-imza.json` (yalnız Omega, Sigma, Delta, Gamma), `data/gem-tam2.json` (beş hat: nefes kademesi, korku, örtü, prizma, dalga, yut, yoldaş), `data/gem-tam3.json` (can/hasar/isabet/DC/AC kolları + `s138`), `data/dalis.json` (yalnız `alphawyrm`), `data/canavarlar-kadim.json` (kayıtlar, Dungeondex tabloları).
- Motor: `src/battle/gemImza.ts`, `gemImzaCore.ts` (kart satırı `gemLineOf`), `gemTam2.ts` (Frozen Dread, Swallow), `gemTam2Core.ts` (Storm Veil), `dalis.ts`; yetenek `monsterAbilities.ts` (`gem-imza`, bonus eylem); YZ `ai.ts` `gemImzaAiCommand`, `dalisAiCommand`.
- Kart satırı: `src/MapBattle.tsx` (💎 satırı), metin `strings.tr2.ts` / `strings.en.ts` `battle.drawer.gemImza`.

## 2. Evre değerleri (138'de savaşta geçerli olan)

Savaşçı canı/AC'si `combatantFromMonster` ile güncel sürümde alındı (135 + 138 kolları dahil).

| Evre | Ad | Can / AC (savaş) | İmza değeri |
|---|---|---|---|
| Omega Yavru | Omegatiny | 151 / 17 | sığ kazı (yarı hasar), tremorsense 30 ft |
| Omega Genç | Omeganair | 276 / 19 | sığ kazı, tremorsense 60; Swallow S, 3d6 |
| Omega Yetişkin | Omeganite | 336 / 21 | derin kazı (hedeflenemez), kazma 40 ft, tremorsense 90; Swallow M, 6d6; düşen rakipten 25 geçici can (30 ft) |
| Omega Kadim | Omegazar | 613 / 24 | derin kazı + `tekTur` + `zorunlu`, kazma 50, tremorsense 120; Swallow L, 10d6 |
| Sigma Yavru→Kadim | Sigmatiny / Sigmanair / Sigmanite / Sigmazar | 127/18, 263/19, 483/21, 702/23 | görünmezlik + konum gizli; Prism Ward %25 / %33 / %40 / %50 (yalnız büyü hasarı) |
| Delta Yavru→Kadim | Deltatiny / Deltanair / Deltanite / Deltazar | 169/17, 213/19, 302/20, 480/23 | yüksel 10 / 20 / 40 / 60 ft; 20 ft ve üstünde yarı hasar; dalış 1d6/2d6/3d6/4d6, DEX 16/20/22/25; Storm Veil 20/40/80/120 ft, Algı −5 |
| Gamma Yavru→Kadim | Gammatiny / Gammanair / Gammanite / Gammazar | 158/18, 276/20, 335/20, 523/22 | kalkan **2 / 5 / 50 / 10**, Recharge 6; iyileştirme engeli aurası 5/10/15/20 ft; Frozen Dread 10/20/40/60 ft |
| Alfa Yavru→Kadim | Alphatiny / Alphanair / Alphanite / Alphazar | 155–669 | bonus eylemli imza yok; Tidal Surge yarıçap 10/15(Genç 135+: 20)/20/30 ft, itme 10/10/10/20 ft, su 3 tur, Recharge 5 (Genç 4); Alphazar dalışı (DC 18 Atletizm, Restrained) |

## 3. YZ gerçek savaşta kullanıyor mu (sayaç)

Yöntem: `data/sim-boss.json`'un 20 taş ejderha satırı, satırın Normal listesi, senaryosu, seviyesi ve bincisi; parti `standart`; 20 tohum; sim:boss ile aynı oynatma döngüsü (`playBattle` eşi), her komut ve olay sayıldı. Betik oturumun geçici klasöründe (depoya girmedi). Bu ölçüm denge ölçümü değildir (parti k18 değil); kazanma yüzdeleri yalnız bağlam için.

| Satır | Parti % | İmza / özel güç kullanımı (20 savaşta) |
|---|---|---|
| Omegatiny | 70 | `gem-imza` 105 kez, 20/20 savaş; sığ kazı etkisi 20/20 |
| Omeganair | 15 | `gem-imza` 131, 20/20; **Swallow 0** |
| Omeganite | 25 | `gem-imza` 252, derin kazı 264 olay; **Swallow 0** |
| Omegazar | 0 | `gem-imza` 93; kazdı/yorgun işaretleri 186/175; **Swallow 0** |
| Sigmatiny | 75 | `gem-imza` 13 savaşta; Prism Ward 73 yansıtma (18/20) |
| Sigmanair / Sigmanite / Sigmazar | 10 / 5 / 0 | `gem-imza` 19–20/20; Prism Ward 80 / 127 / 190 |
| Deltatiny…Deltazar | 30 / 15 / 10 / 10 | `gem-imza` 87 / 152 / 162 / 254, hepsi 20/20; dalış işareti 192–486 |
| Gammatiny…Gammazar | 65 / 40 / 0 / 0 | `gem-imza` 40 / 36 / 50 / 37 (20/20); kalkan hasar emdi 33 / 29 / 154 / 38; Frozen Dread 108 / 230 / 262 / 418 |
| Alphatiny | 100 | Tidal Surge **1 savaşta**, Blue Lightning 10 kez; 237 ejderha turunda ≈ 14 komut |
| Alphanair (binici gladiator) | 0 | Tidal Surge 25, Blue Lightning 101 |
| Alphanite | 0 | Tidal Surge 16, Blue Lightning 109 |
| Alphazar | 0 | `dive` 183, dalış yakalaması 5, Tidal Surge 57 |

Birim testleri (bu görevde çalıştırıldı, hepsi geçti, 82 test): `gemImza130`, `gemDenge131`, `gemTam132`, `gemTam134`, `gemTam135`, `dengeSifir`, `dalis`, `katalogF2`, `bossGorsel`.

## 4. Çalışmayan ya da kısmi olanlar

1. **Alfa'nın bonus eylemli imzası yok.** `gem-imza.json` ve `GemHat` yalnız dört hat; Alfa'nın "imzası" Tidal Surge (eylem, Recharge) ve yalnız Kadim'de dalış. Savaş kartında Alfa için 💎 satırı çıkmıyor.
2. **Alphatiny YZ'si savaşı boşa geçiriyor.** İlk turunda suya dalıyor (−5 ft) ve sonra her turu yalnız `end_turn` ile bitiriyor; batıkken de can kaybediyor. Üç partide de (standart, k18-fighter, k18-wizard) tohum 1'de aynı. Neden: `src/battle/ai.ts` `waterCommand65` "menzilli tehdit sürerken yüzücü batık kalır" (satır ≈3277); Alfa amfibi olduğu için nefes sınırı da çıkarmıyor. Sonuç: DENGE-SIFIR'ın Alphatiny ölçümü (%68) büyük ölçüde hareketsiz bir ejderhayı ölçüyor. Genç/Yetişkin de her savaşta bir kez dalıyor (21 `vertical_move`), saldırıyorlar ama tur başına komut oranları düşük; ayrıca bakılmalı.
3. **Omega Swallow gerçek savaşta hiç olmadı** (Genç+ 60 savaşta 0). Birim testi yolu kanıtlıyor (Bite önce yakalar, sonra yutar), ama YZ'nin akışında koşul oluşmuyor. Kısmi.
4. **Sigmazar `s131.yansitma: 0.8` ölü değer.** 134+'da Prism Ward evre oranı (%50, yalnız büyü hasarı) geçiyor; eski "yarı canda vurana yansıma" kalktı (`gemImza.ts` komut sonu kancası). Veride kalan 0,8 hiçbir güncel savaşı etkilemiyor.
5. **Gamma kalkanı sırası:** 2 / 5 / 50 / 10 (Kadim < Yetişkin). Bilinçli (DECISIONS GEM-KADIM-DENGE 2), ama kartta oyuncuya tuhaf görünür.
6. **Omegazar kart metni:** hem "turunu yüzeyde bitirirse kendiliğinden yeniden kazar" hem "art arda en çok bir tur yer altında, sonra bir tur yüzeyde" yazıyor; ikisi birlikte okunduğunda çelişkili görünüyor (davranış `gemDenge131` testinde doğru).
7. **Storm Veil** pasif olduğu için sayaçta görünmez; yalnız birim testiyle doğrulandı.

## 5. TR/EN metni ve kart satırı

- Savaş kartı (💎 satırı, `MapBattle.tsx`): Omega, Sigma, Delta, Gamma için TR ve EN metinler var, değerler evreden doğru geliyor (motorun `gemLineOf` çıktısı yukarıdaki tabloyla aynı). Alfa için satır yok.
- Menü adı (`gemImzaName`): Toprağa Gömül / Burrow In, Kristal Görünmezlik / Crystal Invisibility, Yüksel / Soar, Kuvvet Kalkanı / Force Shield.
- **Dungeondex kartında imza yok:** özellik listesi (`canavarlar-kadim.json` `ozellikler`) yalnız stat bloğu satırlarını içeriyor. Bonus eylemli imza, Frozen Dread, Storm Veil, Prism Ward, Swallow ve Alphazar dalışı TR/EN açıklamalarda hiç geçmiyor. Tidal Surge ve nefes kademesi var.
- Dungeondex sayıları katalog tabanıdır: 135/138 kolları yansımaz (ör. Gammazar Dungeondex'te HP 697, nefes DC 27; savaşta 523 ve DC −3). Omega Yetişkin/Kadim kazma hızı (40/50 ft) Dungeondex hız satırında yok (`dex` kaydında `kazma` alanı yok).

## 6. TAS-EJDERHA-ADLARI-DENETIM

Beklenen: Yavru -tiny, Genç -nair, Yetişkin -nite, Kadim -zar (EJDERHA-AD-YENILE).

- Kayıt adları (`canavarlar-kadim.json` `name`): 20 kaydın hepsi doğru (Alphatiny … Gammazar).
- Dungeondex: ad doğrudan `m.name` (`src/dungeondex/catalog.ts`); 20 kayıt Dungeondex'te doğru adla. Gizli varyant yok.
- Savaş jetonu/kartı, boss girişi (`bossIntroPlan.ts`), sim-boss `ad`, `dungeondex-gorsel-esleme.json` `ad`, `boss-denge-eski.json`, `gem-tam-eski.json`: hepsi yeni adla.
- Eski ad kalıbı taraması (`Alphlet`, `Omegyr`, `…drake`, `…wyrm`, `…zard`; büyük harfle, `data/`, `src/`, `public/`, `icerik/`): **0 bulgu**. Küçük harfli kimlikler (`alphlet`, `omegawyrm` …) bilinçli olarak aynı kaldı; ekranda görünmüyor.
- Belge notu (ekran değil): `harita/belgeler/KATALOG-F2-PROSPEKTUS.md` tablosu adları doğru yazıyor ama yalnız 3 evreyi listeliyor (-zar satırı yok) ve CR/HP eski.
- EN açıklamalarda evre sözcükleri "Wyrmling / Young / Adult / Ancient" (evre adı, yaratık adı değil).

## Doğrulama

Yalnız belge: typecheck ve build gerekmedi, `check:harita` ve `check:ses` dokunulmadı. İlgili birim testleri çalıştırıldı (82 geçti).

## Düzeltme durumu (GEM-IMZA-DOGRULA düzeltmesi, 2026-12-12; kural sürümü 140)

Tek sabit `src/battle/gemDogrulaSurum.ts` `GEM_DOGRULA_VERSION`; 139 ve altı kayıt/replay aynen. Kararlar DECISIONS.md GEM-IMZA-DOGRULA.

| Madde | Durum | Ne yapıldı |
|---|---|---|
| 2. Alphatiny YZ'si savaşı boşa geçiriyor | **düzeldi (140)** | Yüzücü yapay zekâsı menzilli tehditten yalnız kaçarken (can ≤ `k73e.kacisCan`, %50) dalar ve batık kalır (`ai.ts` `waterCommand65`, `swimFlees`). 10 tohumluk sayaç (standart parti): 139'da ejderhanın 110 turunun 106'sı boş, 140'ta 55/55 tur saldırı. Bütün yüzücüleri etkiler (bilinçli; batıkta saldıramayan yüzücü artık yüzeye çıkar). |
| 3. Omega Swallow gerçek savaşta hiç olmadı | **YZ düzeldi (140), yutma hâlâ nadir** | Neden: Omega her tur Bite'tan sonra imzayla kazıp uzaklaşıyordu; kazı yakalamayı bitirdiği için ikinci Bite hiç gelmiyordu. 140'ta yutacağı (boyutu sığan, canlı) rakibi tutarken imzayla kazmaz (imza YZ'si ve genel yetenek adayı), K73e kazısı yapmaz, Kadim'in tur sonu zorunlu kazısı işlemez (`gemTam2Core.ts` `omegaHolds`). Sonra (Yetişkin + Kadim, 30 tohum): 43 yakalama, yutma 0. Kalan nedenler oyunun meşru akışı: yakalanan kaçış kontrolü ya da Misty Step ile kurtuluyor, pençeler aynı Multiattack'ta hedefi düşürüyor, Omega ölüyor. Genç'in sınırı Small (standart partide Small yok). Tasarım değişikliği (ör. tek Bite'ta yutma) kullanıcı kararı. |
| 1. Alfa'nın bonus eylemli imzası ve kart satırı yok | **açık (kullanıcı kararı)** | Yeni mekanik gerektirir; yapılmadı. Alphazar dalışı Dungeondex'e eklendi. |
| 4. Sigmazar `s131.yansitma` ölü değer | değişmedi | 134+'da Prism Ward oranı geçerli; veri 131–133 kayıtları için kalır. |
| 5. Gamma kalkanı sırası 2/5/50/10 | değişmedi | Bilinçli (GEM-KADIM-DENGE). |
| 6. Omegazar kart metni çelişkili | **düzeldi (metin)** | Savaş kartı (`battle.drawer.gemImza.omegaDerin`, TR/EN): "yer altında art arda en çok bir tur kalır, çıktığı tur yeniden kazamaz; bunun dışında turunu yüzeyde bitirirse kendiliğinden yeniden kazar". |
| §5 Dungeondex'te imza yok | **düzeldi (sürümsüz)** | `scripts/katalog-f2-kadim.mjs` `imzaFeatures`: Burrow In, Swallow, Crystal Invisibility, Prism Ward, Soar, Storm Veil, Force Shield, Frozen Dread, Alphazar Deep Dive (TR/EN, savaştaki değerlerle). İmza satırları kaydın `traits` dizgesine girmez. |
| §5 Dungeondex sayıları katalog tabanı (baz yaratık doğrulaması) | **düzeldi (sürümsüz)** | Dungeondex CA/HP/saldırılar savaş katmanıyla (`catalog.ts` `gemTam3Monster`, 135 + 138), metindeki DC, isabet, zar, Recharge, alan ve can zarı aynı katmandan; Omega Yetişkin/Kadim kazma hızı hız satırında. Kayıtlar (`canavarlar`) baz kaldı. Kilit: `src/dungeondex/gemDexDogrula.test.ts` (20 evre: can zarı = savaştaki azami can, CA, nefes DC'si ve Recharge'ı, Bite isabeti, imza satırları). `canavarAciklama.test.ts` sayısal tutarlılığı taş ejderhada savaş katmanıyla karşılaştırır. Ayrıca üretici artık `sim-boss.json`'daki var olan taş ejderha satırlarını yeniden yazmaz (GEM-TAM Faz 3 / DENGE-SIFIR ayarlarını siliyordu). |

## Baz yaratık imzası denetimi (2026-12-12; yalnız belge, kod yazılmadı)

Kullanıcının istediği dört başlık. Kaynak: `data/gem-tam2.json` (`ortu`, `prizma`, `yoldas`, `nefes`, `kilit`), `src/battle/gemTam2Breath.ts`,
`src/battle/gemTam.ts`, `src/rules/gemYoldas.ts`. **Var**: savaşta çalışır ve testli. **Kısmi**: bir parçası çalışır ya da yalnız saf
fonksiyon. **Yok**: yalnız veri etiketi, hiçbir kod okumuyor.

| Başlık | Hat | Tasarım | Durum | Ayrıntı |
|---|---|---|---|---|
| Barış etkisi | Sigma | koruma ve charm (`prizma.baris`: koruma, charm) | **yok** | Yalnız veri etiketi; hiçbir modül okumuyor. Ejderhanın barışçıl (düşman olmayan) karşılaşması yok, etkinin bağlanacağı yer (Serüven düğümü ya da yoldaş) tanımlı değil. |
| Barış etkisi | Delta | barışta dinginlik (`ortu.baris`: dinginlik) | **yok** | Aynı neden. Delta'nın Storm Veil'i (savaş) çalışır; barış kolu yok. |
| İyi özellik (yoldaş) | Sigma | Radiant Mending: zaferden sonra partiye 2d8/4d8/6d8/8d8 | **kısmi** | `radiantMendingDice` saf fonksiyon + test; savaş sonuna, Serüven'e ve dinlenmeye bağlı değil (çağıran yok). Ejderha parti yoldaşı olarak taşınamıyor; yalnız binek bağı (`binekBag`) var. |
| İyi özellik (yoldaş) | Gamma | Force Bulwark: savaş başında partiye 5/10/20/40 geçici can | **kısmi** | `forceBulwarkTempHp` saf fonksiyon; aynı neden. |
| İyi özellik (yoldaş) | Alfa | Tide Passage: su soluma, yüzme, derin su sınırı yok, su sınavına avantaj | **kısmi** | `tidePassage` saf fonksiyon; aynı neden. |
| İyi özellik (yoldaş) | Omega | Earthen Path: 30 ft'te zorlu arazi yok, gizli geçide avantaj | **kısmi** | `earthenPath` saf fonksiyon; aynı neden. |
| İyi özellik (yoldaş) | Delta | Serene Presence: dinlenmede Exhaustion ek −1 (Yavru yalnız uzun) | **kısmi** | `sereneExhaustion` saf fonksiyon; dinlenmeye bağlı değil. |
| Ağız imzası kademesi | hepsi | değdiği herkese kurtarma toplamıyla: ≥ 15 ek yok, 10–14 ×1, < 10 ×2 (süre, zar, itme ft) | **var** | `gemTam2Breath.ts` `gemBreathTier`/`gemBreathEvents` (134+); hasar kademeden bağımsız. Test `gemTam134.test.ts`. |
| Ağız imzası eki | Alfa | Blue Lightning: Deafened (+ katalog ekleri); suda yıldırım yüzeyi | **var** | Deafened `nefes.alpha.durum`, tur × kademe; yüzey `yuzeyEk`. |
| Ağız imzası eki | Omega | Crimson Smoke: iyileşme alamaz | **var** | `noHeal` etkisi, kademe kadar tur. |
| Ağız imzası eki | Delta | Jade Beam: tepki kaybı (+ katalog zar cezası) | **var** | `noReactions` kademe kadar tur; −1d4/−1d6 zar kademeyle iki kat. |
| Ağız imzası eki | Sigma | Rainbow Burst: yeri açığa çıkar (+ katalog Blinded) | **kısmi** | Blinded kademeyle ölçekli. "Yeri açığa çıkar" Sigma'nın kendi konumu (131 `gem131:acik`), hedefe ek değil ve kademeyle ölçeklenmiyor; imzaya özgü hedef eki yok. |
| Ağız imzası eki | Gamma | Violet Soundwave: (imzaya özgü ek yok) | **kısmi** | Katalog ekleri (çekme, hız 0) kademeyle ölçekli; imzanın kendi eki tanımlı değil (`trEk` boş). Tasarımda ek varsa veri eksik. |
| Omega yenilenme kilidi | Omega (Yetişkin, Kadim) | düşen rakipten 25 geçici can + yenilenme kilidi | **var** | `gemTam.ts` (134+): menzil 30 ft, kilit yalnız yenilenme (`noRegen`: Regeneration, `regen`, iyileştiren aura); anlık iyileştirme serbest (kullanıcı kararı 2026-12-10). 132–133 eski 60 ft + tam iyileşme engeli. Test `gemTam134.test.ts`. Alfa/Gamma'nın 60 ft Attribute 20'si ayrı karar bekliyor. |

**Sonuç:** savaştaki imzalar (nefes kademesi, ekler, Omega kilidi) çalışıyor; kalan iki boşluk savaş dışı: barış etkileri (yalnız etiket)
ve yoldaş güçleri (fonksiyon var, bağlantı yok). İkisi de ejderhanın parti yoldaşı ya da barışçıl karşılaşma olarak bir yeri olmasını
gerektiriyor (Serüven tasarımı); bu yüzden kod yazılmadı. Sigma ve Gamma nefesinin imzaya özgü hedef eki tasarımda tanımlıysa veri eklenebilir.

**Kullanıcı kararı (2026-12-12):** barış etkileri (Sigma koruma ve charm, Delta dinginlik) ve yoldaş güçleri (Radiant Mending,
Force Bulwark, Tide Passage, Earthen Path, Serene Presence) **Serüven aşamasına kaldı**; o aşamaya dek kod yazılmaz, durumları
yukarıdaki tablodaki gibi (yok / kısmi) kalır.
