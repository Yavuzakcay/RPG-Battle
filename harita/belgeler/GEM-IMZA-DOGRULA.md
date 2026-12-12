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

## 7. Düzeltmeler ve ek denetim (GEM-IMZA-DUZELT, 2026-12-12, kural sürümü 139)

Kararlar DECISIONS.md "ALFA-YZ, OMEGA-YUT, GEM-DEX". §4'ün 2, 3 ve 6. maddeleri bu görevde ele alındı; 1, 4, 5 ve 7 aynen.

### 7.1 Alfa amfibi YZ (madde 2)

- **139+ (`alfaYzSurum.ts`):** batık Alfa bu tur saldıramıyorsa ve eylemi duruyorsa yüzeye çıkar. Eylemini kullanmışsa batık kalır,
  böylece vurup dalar ve aynı turda çık-dal salınımı olmaz. Yüzeydeyken menzilli tehditten kaçınmak için yalnız eylemini kullandıktan
  sonra dalar. Batıkken saldırabiliyorsa saldırır. Alphazar'ın kendi dalış yolu aynen.
- **Test (`alfaYz.test.ts`):** Alphatiny ilk 5 turda 138'de en az 3 tur boş, 139'da 0 tur boş ve daha çok saldırı yapıyor.
  Alfa dışı satırlarda (Sigmatiny, Deltatiny) 138 = 139.

### 7.2 Omega Swallow (madde 3)

Swallow'un hiç tetiklenmemesinin nedenleri:

| Neden | Hata mı | 139'da |
|---|---|---|
| Yetişkin/Kadim Bite erişimi 15 ft. Yakalama erişimden kuruluyor, ama `grappleCleanup` her yakalamayı bitişiklikle denetliyor. Hedef aynı tur sonunda bırakılıyordu. | **Hata.** SRD 5.2.1: Grappled, yakalamanın menzili aşılınca biter. | Düzeldi: Omega'nın yakalama menzili Bite erişimi (`omegaGrappleRangeFt`). |
| Omega kendi kazısıyla yakalamayı bitiriyordu: imza (`gem-imza`), K73e kazma, Kadim'in zorunlu tur sonu kazısı. | **Hata** (YZ kendi tutuşunu bozuyordu). | Düzeldi: yutabileceği hedefi tutan Omega kazmaz (`omegaHolding`). |
| Genç yalnız Small yutar; parti Medium. | Tasarım (`yut.boyut`). | Aynen. |
| Yutma komut sonunda ayaktaki hedefte değerlendirilir. Aynı Multiattack'ın Claw'ı hedefi 0 HP'ye indirirse yutma olmaz. | Tasarım (0 HP'deki hedefe ek yok). | Aynen. |
| Oyuncu kaçışı (DC 21–26), Misty Step, Omega'nın ölümü. | Meşru. | Aynen. |
| Kadim'in Multiattack'ı tuttuğu hedef yerine başkasına yönelebiliyor (8 Multiattack'tan 4'ü). | YZ hedef seçimi; hata değil. | Aynen. |

- **İz (30'ar tohum, standart parti, 139):** Omeganite 23 yakalama, Omegazar 25 yakalama, Swallow yine 0.
- **Yakalamaların bitme nedenleri:**
  - kaçış: 6 / 10;
  - yakalayanın ölümü: 10 (Omeganite);
  - "mesafe açıldı": 7 / 12. Bunların hepsi 0 HP'deki hedef ya da ışınlanmadan; elle bakılan bütün imza ve kazı kayıplarında tutulan hedef 0 HP'deydi.
- **Sonuç:** iki hata düzeldi; Swallow artık mümkün ama bu partilerle seyrek. Seyrekliğin nedeni yukarıdaki tasarım ve meşru nedenler.
- **Test:** `omegaYut.test.ts`. 15 ft'teki yakalama 139'da sürer ve ikinci Bite yutar; 138'de biter; menzil dışında biter; tutan Omega imzayla kazmaz.

### 7.3 Dungeondex ve Omegazar metni (madde 6)

- **Dungeondex kartı:** taş ejderha kartında "Taş ejderha imzası / Gem dragon signature" bölümü (`src/dungeondex/gemDex.ts`):
  - bonus eylemli imza (Omega, Sigma + Prism Ward, Delta, Gamma);
  - Frozen Dread, Storm Veil;
  - Swallow (Genç+);
  - Alphazar dalışı;
  - not: "Sayılar taban değerdir; savaşta evre ayarı uygulanır".
- **Hız satırı:** Omega derin kazı hızı eklendi (Omeganite kazma 40 ft, Omegazar 50 ft).
- **Alfa Yavru/Genç/Yetişkin kartı:** Alfa'nın bonus imzası yok (madde 1), bu kartlarda bölüm çıkmaz.
- **Omegazar metni:** "en çok bir tam tur yer altında kalır, sonra yüzeye çıkar ve o tur yeniden kazamaz; sonraki bir turunu yüzeyde bitirirse kendiliğinden yeniden kazar" (TR/EN). Aynı metin savaş kartında ve Dungeondex'te.

### 7.4 Baz yaratık imzaları denetimi (yalnız denetim, kod yazılmadı)

Kaynak: DECISIONS.md GEM-TAM-2 (G–M), `data/gem-tam2.json`, `src/rules/gemYoldas.ts`, `gemTam2Breath.ts`, testler `gemTam134`, `gemYoldas`.

| Konu | Durum | Ayrıntı |
|---|---|---|
| (a) Sigma barış: koruma + charm (Guardian Veil) | **yok** | Yalnız veri `prizma.baris: ["koruma", "charm"]`; kodda okuyan yok, Serüven/yerleşim arayüzü yok. Savaştaki Sigma Attribute 20 aurası (60 ft dostlara Blinded/Charmed bağışıklığı) ayrı ve çalışır. |
| (a) Delta barış: "dinginlik" | **yok** | Yalnız veri `ortu.baris: ["dinginlik"]`; bağlanma noktası `alarm.ts` `calm` olarak not edilmiş, çağıran yok. Simülasyon hep alarmlı. |
| (b) Sigma Radiant Mending (zaferden sonra partiye 2d8/4d8/6d8/8d8) | **kısmi** (yalnız veri + saf fonksiyon) | `radiantMendingDice`; savaş sonu/Serüven zafer adımına bağlı değil. |
| (b) Gamma Force Bulwark (savaş başı parti geçici canı 5/10/20/40) | **kısmi** (yalnız veri + saf fonksiyon) | `forceBulwarkTempHp`; `startBattle`'a bağlı değil. |
| (b) Alfa Tide Passage (su soluma, yüzme, derin su sınırı yok, su sınavına avantaj) | **kısmi** (yalnız veri + saf fonksiyon) | `tidePassage`; `deepWater.ts` ve `link_check`'e bağlı değil. |
| (b) Omega Earthen Path (30 ft parti zorlu arazisiz, gizli geçit avantajı) | **kısmi** (yalnız veri + saf fonksiyon) | `earthenPath`; `moveCostFn`'e bağlı değil. |
| (b) Delta Serene Presence (dinlenmede +1 Exhaustion azalması; Yavru yalnız uzun) | **kısmi** (yalnız veri + saf fonksiyon) | `sereneExhaustion`; `characterRest.ts`'e bağlı değil. |
| (b) Ortak not | — | Ejderha yoldaşı/bineği olarak partiye katılma akışı (Carrier's Imprint, `gemEggLine`) da Serüven'e bağlı değil. Yoldaş güçlerinin hepsi bu yüzden oyuncuya şu an ulaşmıyor. |
| (c) Alfa Mavi Şimşek (Blue Lightning) | **var** | Deafened + Prone + itme 10/15/30/30 ft (Yetişkin+ konsantrasyon kırma); suya yıldırım elementi. ×2'de itme ft'si iki kat (10 → 20 ft gözlendi), Deafened süresi iki kat. |
| (c) Omega Kızıl Duman (Crimson Smoke) | **var** | İyileşme engeli (`noHeal`) 1 tur, ×2'de 2 tur. ⚠ "En yüksek can düşüşü" alan nefesi yolunda işlemiyor (GEM-TAM-2 G, değişmedi). |
| (c) Delta Yeşim Işın (Jade Beam) | **var** | Tepki kaybı + Yavru −1d4 / Genç −1d6 zar cezası, Yetişkin/Kadim Stunned. ×2'de süre 2 tur ve −2d4/−2d6. |
| (c) Sigma Gökkuşağı (Rainbow Burst) | **var** | Blinded (süresi kademeyle); nefes Sigma'nın yerini açığa çıkarır. |
| (c) Gamma Mor Ses Dalgaları (Violet Soundwave) | **var** | Çekme 10/15/30/30 ft, Genç+ hız 0, Yetişkin+ Prone. ×2'de çekme ft'si iki kat, hedef Gamma'ya ulaşınca durur. ⚠ "Kaynağın tur başına dek" süreli hız 0 ×1'de de 2 tura yazılıyor (`until` +2); etkisi aynı (Gamma'nın sonraki tur başında biter). |
| (c) Kademe ölçeği | **var** | Kurtarma toplamı ≥ 15 ek etki yok, 10–14 ×1, < 10 ×2 (`gemKademe`; test "kademe sınırları: 15 → yok, 14 ve 10 → ×1, 9 → ×2"). Ek etki kurtarmayı başaran hedefe de gelir; hasar kademeden bağımsız. 0 HP'deki hedefe ek yok. |
| (d) Omega yenilenme kilidi | **var** | Yalnız Yetişkin ve Kadim (`dusenGecici` yalnız omegadrake/omegawyrm). Menzil 30 ft (134+; 132–133'te 60 ft). Etki `noRegen`: canavar Regeneration'ı, `regen` (Ring of Regeneration, Regenerate) ve tur başı iyileştiren aura engellenir. İksir, Healing Word, Cure Wounds, Lay On Hands, Hit Die ve Second Wind serbest. Testler `gemTam134` "menzil 30 ft", "Ring of Regeneration…", "anlık iyileştirme serbest". |

**Eksik listesi:**
- (a) iki barış etkisi: yok.
- (b) beş yoldaş gücü, Sigma'nın savaş sonrası iyileştirmesi dahil: yalnız veri + saf fonksiyon, bağlı değil.
- (c) Omega "en yüksek can düşüşü" alan nefesinde: yok.
- Bunlar için kod yazılmadı (görev yalnız denetimdi).

### 7.5 Alfa denge (100 tohum)

Ölçüm sürüyor (4 satır × Normal/Kolay × k18-fighter, k18-wizard, 100 tohum); sonuç ayrı commit ile.

### 7.6 Doğrulama

- typecheck temiz; build yeşil (ana parça 444,66 kB / 500).
- Testler geçti:
  - `omegaYut`, `alfaYz`, `grapple`;
  - `gemTam134`, `gemImza130`, `gemDenge131`, `gemTam132`, `gemTam135`;
  - `k73e`, `dalis`, `ruleVersion`, `g6`;
  - `modulBaslatma`, `kancaYaprak`;
  - `gemDex`, `dungeondex`, `canavarAciklama`, `strings`;
  - `gostermelikYok`, `bossDengeKilit`.
- `check:harita` ve `check:ses`: dokunulmadı.
