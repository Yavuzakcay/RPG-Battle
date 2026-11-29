# YZ-STRATEJI-PLAN: güce göre strateji ve zorluk merdiveni (tasarım, 2026-11-29)

Yalnız okuma, tasarım ve rapor. Kod ve veri değişmedi; kural sürümü 113 (değişmedi). Ölçüm `birlesik` @ `705961be`.

**Durum (2026-11-29, YZ-STRATEJI-1):** adım 0a (`sim:yz-sure` zorluk bayrakları ve dağılım, `sim:yz-karsi` eşli self-play) ve
adım 1 (`src/battle/ai/power.ts`, `sim:yz-guc`) yapıldı; YZ kararı değişmedi. ONAY kararları DECISIONS.md "YZ-STRATEJI-1":
kapı 115, eski `usta` → Zor, harita dışı kaçış yok, telefon bütçesi ort. ≤ 250 ms / tek ≤ 1,5 sn, parti tarafı da strateji kullanır.

Hedef (kullanıcı): Game Master düşmanı oynatmıyorsa düşman yapay zekâsı her savaşta kendi gücüne göre en uygun stratejiyi
bulsun; zorluk basamakları "ideal oynanışa yaklaşma derecesi" olsun (Kolay hatalı/açgözlü … Usta ideale yakın); mobilde (APK)
çalışsın.

---

## 1. Mevcut durum

### 1.1 Karar hattı

| Parça | Yer | Ne yapar |
|---|---|---|
| Giriş | `src/battle/ai.ts` `chooseCommand(state)` (düşman için `chooseEnemyCommand`) | Sıradaki yaratık için **tek komut** döner; arayüz (`src/ui/autoplay.ts`) ve simülasyon onu `execute` eder, tur bitene dek yeniden çağırır (turda en çok 6 adım). Önce özel durumlar: habersiz/devriye, Incapacitated, ele geçirme, uyuyan ejderha, `bossFlightMove`, binme (K75), yerdeki silah. |
| Karar | `ai.ts` `decide()` (~450 satır) | Elle yazılmış kural zinciri (Karadul, imza, Moral toparlama, uyandırma, Cleric/Druid/Paladin/Ranger seçimleri, kaçış, kapı, fıçı, hedef koşucusu, dikey taktik K73a–f, tehlikeden çıkış …) ile değerlendiricinin karışımı. Sonunda `withMetamagic`, iniş, kontrollü binek, Dash (KALAN100). |
| "Şimdi en iyi eylem" | `evaluatedNow` → `scoredCandidates` | Adaylar `ai/actions.ts` `candidatesFor` (kayıtlı açıklayıcılar `registerAction`, kural adayları `rule: true`) + eski zincirin seçimi `bestNow` (`eski:zincir`, `eskiOncelik` puanı). Kesim **24 aday** (`MAX_CANDIDATES`; boss eşya düğmeleri önce, `bossFirst`). |
| Puanlama | `ai/evaluate.ts` `scoreCommand` / `evaluateCandidates` | Her aday **kuru çalıştırılır** (`ai/preview.ts` `previewCommand`: yoklama + olasılıklar, `attackClassP`, `saveSuccessP`, zar senaryoları %25/%75); puan = beklenen hasar (canla sınırlı), öldürme, kontrol (durum × hedef tehdidi), iyileştirme/koruma, dost ateşi, kendine hasar, tehlikeli altıgen, kaynak maliyeti (slot/özellik), konsantrasyon kırma, düşük canda maruziyet; ağırlıklar rolden. Önbellek: durum nesnesi başına `WeakMap` (`previewCache`, `tryCache`, `bestCache`, `threatCache`). |
| Hareket | `decide` içinde `reachable`, `firstMove`, yer adayları | Saldırı yeri: hedef başına en ucuz yerler; Usta'da yer adayları oradaki en iyi aday puanıyla sıralanır (`ustaSpotOrder`, `yerAday` 6). Tehlike `risk()`. Strateji/konum planı yok: "yaklaş ve vur" varsayılan. |
| Roller | `ai/evaluate.ts` `roleOf`, `data/yz-roller.json` `roller` | hasarci / kontrolcu / destek / tank (ağırlık çarpanları). Game Master atadıysa `aiRole` (`set_ai_role` komutu, çekmecede); boss profilinde `yz.rol` (113+, `bossProfil.ts`); yoksa veriden türetilir (iyileştirme/kontrol büyüsü sayısı, AC + yakın dövüş). |
| Boss | `bossProfil.ts` `yz` (`ucus`, `rol`, `kaynak`, `esyaOnceligi`), `evaluate.ts` `bossYzParts`, `data/yz-roller.json` `bossYz113` | Eşya düğmesi önceliği (`esyaOncelik` 8), güçlü slot saklama/harcama (`gucluBonus` 3 / `gucluSakla` 4, `yariCan`/`faz2`). |
| bossFlight | `ai.ts` `bossFlightMove` (GM anahtarı `bossFlight`, sürüm 11) | Efsanevi uçan boss eylemini harcadıktan sonra yer düşmanlarının erişiminden çıkar (lav üstü tercih, en yakın düşmana ≤ 6 altıgen). |
| Rng | — | YZ zar atmaz: kuru çalıştırma `noRoll`, seçim karması `hash01` (durum anahtarından). Karar komut olarak dispatch edilir; **olay değildir** (`types.ts` `yz`: "karar olay değil, kural sürümü gerekmez"). Replay olaylardan oynatılır, YZ'den bağımsızdır. |

### 1.2 Zorluk ayarı bugün

- Durumda `state.yz.zorluk` taraf başına (`party` / `enemies`), değerler **kolay / normal / usta**, varsayılan Normal (`difficultyOf`). Game Master kurulumunda taraf başına (`GmScreen.tsx` → `createMapBattle(…, { yz })`; odada `room.ayarlar.zorluk`). `yz.eski: true` Y1 öncesi zinciri çalıştırır (yalnız ölçüm).
- Simülasyonda `setSimYz` ya da `YZ_ZORLUK` / `YZ_ZORLUK_DUSMAN`; ölçüm aracı `src/sim/k59Zorluk.ts` (`--ayar normal,dusman-usta,parti-usta,…`).
- Parametreler `data/yz-roller.json` `zorluk`:

| Basamak | Değiştirdiği | Değer |
|---|---|---|
| Kolay | `pickByDifficulty`: en iyi adayı `enIyi` olasılıkla, yoksa ilk `aday` içinden biri (deterministik karma) | 0,6 / 4 |
| Normal | en yüksek puanlı aday | — |
| Usta (deneysel) | ilk `ileriBakis` adayda bir adım ileri bakış (aynı yaratığın sonraki en iyi komutu × `ileriAgirlik`), Y2 terimleri `kesin`/`odak`/`tehdit`/`zamanlama`, yer seçimi (`yerAday` 6, `yerMaliyet` 0,5), temassız yer değiştirme yalnız parti (`yerDegistir` 1,5) | 3 / 0,5 / … |

- Ölçülen ayrışma (DENGE.md K58/K59, 1. sv standart parti): Düşman Kolay → parti %83 (Normal %68–73); **Düşman Usta → parti %70 (Normal'e göre −2,8, hedef −3 tutmadı)**; Parti Usta +5,2. Yani düşman tarafında Normal ile Usta pratikte ayrışmıyor; hiçbir basamak "savaşın gücüne göre strateji" yapmıyor (kaç/kapan/menzilde kal kararı yok; kaçış yalnız tek tek kurallarda: K73e/f kazma kaçışı, `dropCommand`, Plane Shift `retreatChoice`).

### 1.3 Karar başına süre (bu makine, 4 çekirdek, tek süreç; `sim:yz-sure` mantığı, zorluk için geçici kopya `--zorluk` ile iki tarafa)

Komut: geçici kopya `npx vite-node <scratch>/yzSureZ.ts -- 3 <senaryo> --parti <p> [--seviye 9] --zorluk <z>` (depodaki
`npm run sim:yz-sure` ile aynı döngü; yalnız `state.yz.zorluk` iki tarafa yazılır; Normal Kale satırı depodaki araçla aynı
koşul). 3 savaş, her `chooseCommand`. Son satır (9. sv Usta) eski zincir ölçümüyle aynı anda koştu (hafif gürültü).

| Senaryo | Parti / sv | Zorluk | Karar | Ort. ms | p50 | p95 | En çok | ×4 ort. | ×4 p95 | Aday/karar | Kuru çalıştırma/karar | tryCmd/karar (önbellek dışı) |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Kale | büyücü / 5 | Kolay | 945 | 35,6 | 12,2 | 118,1 | 2409,6 | 142,2 | 472,6 | 8,5 | 13,2 | 287,5 (276,7) |
| Kale | büyücü / 5 | Normal | 801 | 34,9 | 11,7 | 113,9 | 2485,3 | 139,7 | 455,8 | 8,2 | 12,5 | 316,8 (305,6) |
| Kale | büyücü / 5 | Usta | 763 | 53,0 | 12,0 | 200,6 | 2445,0 | 211,9 | 802,6 | 19,8 | 25,1 | 462,0 (437,8) |
| Orman | büyücü / 5 | Kolay | 389 | 26,4 | 5,3 | 112,6 | 520,5 | 105,5 | 450,3 | 7,3 | 12,5 | 93,3 (84,1) |
| Orman | büyücü / 5 | Normal | 313 | 21,3 | 7,1 | 86,9 | 402,6 | 85,2 | 347,7 | 7,4 | 12,3 | 94,5 (86,5) |
| Orman | büyücü / 5 | Usta | 259 | 60,0 | 5,5 | 346,3 | 681,3 | 239,8 | 1385,2 | 26,7 | 48,3 | 140,1 (119,2) |
| Kale | standart / 9 | Normal | 873 | 63,3 | 14,5 | 137,3 | 3537,1 | 253,1 | 549,1 | 8,3 | 13,0 | 230,4 (211,1) |
| Kale | standart / 9 | Usta | 869 | 97,4 | 18,9 | 352,1 | 5512,5 | 389,5 | 1408,2 | 19,6 | 27,6 | 268,7 (238,3) |

Y2 bütçesi (bu makine ort. ≤ 60 ms, p95 ≤ 200 ms): 5. seviye Kolay/Normal tutuyor; **9. seviye Normal ortalamada sınırda
(63 ms), Usta her yerde aşıyor** (p95 200–352 ms). Usta ≈ 1,5–2,8 × Normal (aday 2,5–3,6 kat).

Gözlemler:
- Maliyetin çoğu `tryCmd` (`execute` noRoll ile; karar başına ~300 çağrı, %95'i önbellek dışı): hareket yeri taramaları ve aday geçerlilik denetimleri. Değerlendiricinin önizlemesi karar başına ~8 aday / ~12 kuru çalıştırma (Usta'da ~20 / ~25).
- **En çok 2,4–5,5 sn**lik tekil kararlar var (Kale; üç zorlukta ve eski zincirde de): ortalama bütçeyi tutsa da telefonda (×4) ~10 sn donma demek. Ayrı inceleme gerekir (Aşama 0b).
- Arayüz YZ'yi ana iş parçacığında, eşzamanlı çağırır (düşman turları arasında bir çerçeve bırakılır, tek karar bölünmez; Y2 "açık madde"). Rollout'lu bir Usta bu hâliyle telefonda kabul edilemez donmalar yapar → bütçe ve bölünebilir arama şart.

---

## 2. Tasarım önerisi

### 2.1 (a) Savaş başı ve tur başı güç değerlendirmesi → strateji

Yeni saf modül `src/battle/ai/power.ts` + veri `data/yz-strateji.json` (eşikler, katsayılar). Taraf başına, analitik ve ucuz
(karar başına değil, **tur başına bir kez**; durum anahtarı `round|side` ile önbellek):

| Bileşen | Tahmin |
|---|---|
| Hasar gücü (DPR) | yaratık başına `threatOf` (silah/canavar saldırısı/büyü ortalaması × saldırı sayısı) × karşı tarafın ort. AC'sine karşı isabet olasılığı (`attackClassP`) ya da save başarısızlık olasılığı; alan büyüsü × beklenen hedef sayısı; kalan slot/kaynakla sınırlı |
| Etkin can | HP + geçici HP; direnç/bağışıklıkla karşı tarafın baskın hasar türüne göre çarpan (`adjustDamage`); iyileştirme havuzu (kalan iyileştirme büyüsü/özelliği ortalaması) |
| Öldürme süresi | TTK_biz = karşı etkin can / bizim DPR; TTK_onlar tersi; **güç oranı R = TTK_onlar / TTK_biz** (R > 1 biz önde) |
| Menzil ve hareket | menzilli DPR payı, ort. hız, uçuş; karşı tarafın yakın dövüşçülerinin bize ulaşma süresi (tur) |
| Kontrol | kontrol büyüsü/yeteneği sayısı × hedef tehdidi; karşı tarafın konsantrasyonları |
| Bağlam | hedefler (`goals`: koru/ulaş/hayatta kal), harita (siper, darboğaz, tehlike yüzeyi, ışık), boss profili, alarm/grup durumu |

İsteğe bağlı doğrulama (yalnız Usta, savaş başında bir kez): iki ucuz politikayla (eski zincir) 1–2 turluk tohumlu kısa
simülasyon; analitik R'yi düzeltir. Telefonda bütçeye sığmazsa atlanır (aşağıda bütçe).

Strateji seçimi (eşikler veride; tur başında yeniden; geri gidip gelmeyi önlemek için iki eşikli ölü bant):

| Strateji | Koşul (örnek eşikler) | Değerlendiriciye etkisi |
|---|---|---|
| **Saldır** | R ≥ 1,2 | bugünkü davranış; odak ateşi açık |
| **Odak ateşi** | (her stratejiye katman) | hedef sırası "öldürme sırası": en yüksek tehdit / en düşük etkin can; ölüme yakın hedefe ek değer (Usta'daki `odak`/`kesin` Normal'e açılır) |
| **Menzilde kal** | menzilli DPR payı ≥ %60 ve karşı yakın dövüşçüleri ≥ 1 tur uzakta | yer puanında karşı yakın erişimin dışı + siper; Disengage/geri çekilme adayları öne |
| **Kapan (pusu)** | R < 1 ama karşı taraf bize yürümek zorunda (menzilli/alan gücü, darboğaz ya da yüksek zemin) | yerinde kal/siper, yaklaşma cezası; ilk turda alan büyüsünü sakla; Hazırla (Ready) YZ'ye gelince (R3) bu stratejinin aracı |
| **Savun** | koru/hayatta kal hedefi, ya da destek/boss koruması | tank → koruduğu dostla düşman arasına; destek iyileştirme ağırlığı ↑ |
| **Kaç** | R ≤ 0,4 ya da tarafın can havuzu ≤ %25 ve yaratık türü kaçabilir (`data/yz-strateji.json` `kacabilir`: Beast, Humanoid…; Undead/Construct/bağlı çağrı hayır) | uzaklaşma + Disengage/Dash/Dodge; harita dışına çıkış yeni mekanik (ONAY 4) |

Uygulama yolu: strateji değerlendiricide **ağırlık çarpanı** (`roller` gibi, `strateji.<ad>.agirlik`) ve **yer puanı terimi**
(`reachable` yer sıralamasına tek fonksiyon) olarak girer; elle yazılmış zincir dokunulmaz, yalnız yaklaşma/yer seçimi ve hedef
sırası stratejiden okur. Tekil yaratık stratejiden sapabilir (örn. kaçışta köşeye sıkışan saldırır).

### 2.2 (b) Tur içinde aday seçimi: zorluk = ideale yakınlık

Dört basamak önerisi (kullanıcının ölçüt çiftleri Usta-Zor, Zor-Normal, Normal-Kolay):

| Basamak | Strateji | Aday değerlendirme | Bilinçli hata | Bütçe (kuru çalıştırma) |
|---|---|---|---|---|
| **Kolay** | yok ("hep saldır", en yakın hedef) | bugünkü puan; kendi riskini ve dost ateşini yarı ağırlıkla görür (açgözlü) | %40 en iyi değil (bugünkü), odak yok, kaynak israfı serbest | bugünkü |
| **Normal** | analitik R, 3 strateji (saldır/odak/menzilde kal) | bugünkü puan + strateji çarpanı | yok (argmax) | bugünkü (+%10) |
| **Zor** | 6 strateji, tur başında | bugünkü Usta: ilk 3 adayda bir adım ileri bakış + yer seçimi | yok | ≤ 2 × Normal |
| **Usta** | Zor + savaş başı kısa simülasyonla düzeltilmiş R | en iyi **N = 4** aday için **M = 4** tohumlu rollout, derinlik "yaratığın bir sonraki turunun başına dek" (1 tur), ucuz politika; yaprak değeri = güç modelinden can/öldürme/kontrol farkı | yok | sabit sayımlı bütçe (2.3) |

Rollout uygulanabilirliği: motor saf ve tohumlu (`execute(state, cmd, ctx, rng)`, `seeded`), durumlar değişmez nesne →
klonlama gerekmez, rollout mümkün. Rng oyunun rng'si **değil**: `seeded(hash(round, turnIndex, actorId, k))`; adaylar arasında
aynı tohumlar (ortak rastgele sayılar → varyans düşer, karşılaştırma adil). Maliyet: bugünkü Normal kararı ~20–35 ms; 1 turluk
rollout ≈ (yaratık sayısı × ~3 adım) karar → Normal politikayla rollout başına 0,5–1 sn: **çok pahalı**. Bu yüzden rollout
politikası ucuz olmalı: eski kural zinciri (`yz.eski`, `bestNow`; ölçüm aşağıda) ya da "ilk geçerli saldırı + en yakın hedefe
yürü" politikası, karar başına ≤ 2 ms hedef. N × M = 16 rollout × ~20 ucuz karar ≈ 320 ucuz karar.

Ölçüm (eski zincir `yz.eski`, Kale, büyücü 5. sv, 850 karar): ort. **26,5 ms**, p50 3,0, p95 86,2, en çok 2347 ms; değerlendirici
yok (aday 0) ama `tryCmd` yine ~304/karar. Yani eski zincir rollout politikası olarak **yeterince ucuz değil**: maliyet aday
puanlamasında değil, hareket yeri taramalarında (`reachable`, yer adaylarının `tryCmd` denetimi). Rollout politikası için ayrı,
taramasız bir "ucuz politika" yazılmalı (en yakın/öncelikli hedefe A* yürü + erişimdeki en yüksek ortalamalı saldırı/büyü;
özel kurallar yok), hedef karar başına ≤ 1–2 ms; aksi hâlde 16 rollout × ~20 karar ≈ 8–10 sn (bu makinede) eder.

### 2.3 (c) Zaman bütçesi ve güvenli geri çekilme

- **Telefon hedefi** (orta Android, ×4 tahmini; gerçek cihazda doğrulanacak): karar başına ortalama ≤ 250 ms, p95 ≤ 600 ms,
  tek karar en çok 1,5 sn; düşman turu en çok ~2 sn. Bugün Normal ×4: ort. 85–140 ms (5. sv), 253 ms (9. sv), p95 350–550 ms → ortalamada sınırda;
  **en çok 2,4–3,5 sn ×4 ≈ 10–14 sn tutmuyor**, Usta 9. sv en çok 5,5 sn ×4 ≈ 22 sn (Aşama 0b).
- **Bütçe milisaniye değil sayım**: `performance.now()` karara girerse aynı durumda farklı cihaz/yükte farklı karar → simülasyon
  ve testler tekrarlanamaz. Bütçe "mantıksal kuru çalıştırma sayısı" (önbellek isabetleri de sayılır; yoksa arayüzün önizleme
  önbelleği kararı değiştirir). Basamak başına sayı veride (`zorluk.<basamak>.butce`); ms karşılığı `sim:yz-sure` ile kalibre.
- **Kademeli (anytime) arama**: Usta önce bugünkü puanlamayı yapar (her zaman geçerli bir yanıt), sonra adayları sırayla rollout
  ile iyileştirir; sayaç bütçeyi aşınca o ana dek en iyi seçim döner (bugünkü puanlama = güvenli geri çekilme).
- **Cihaz kademesi**: Game Master kurulumunda Usta seçilince cihaz hızı bir kez ölçülür (kısa kıyaslama) ve sayım bütçesi
  `yz.butce` olarak savaş durumuna yazılır: aynı savaşta aynı bütçe, kayıtta sabit. Arayüzde düşünürken "Düşman düşünüyor…".
- Kararı bölmek için (ana iş parçacığı donmasın) iki yol: (1) aramayı üreteç (generator) olarak yazıp rollout'lar arasında
  çerçeve bırakmak (basit, sayıma dayalı olduğu için deterministik); (2) Web Worker (motor + veri işçide; daha büyük iş, ana parça
  sınırına dokunmaz). Öneri: önce (1), gerekirse (2).

### 2.4 (d) Tekil ve grup kipi

`YZ-DUZELT` bu dalda yok (belge/commit bulunamadı); tanımı bilinmiyor. Varsayım: **tekil** = her yaratık kendi başına karar
verir (bugün), **grup** = taraf düzeyinde eşgüdüm. Bu plan ikisiyle uyumlu: güç değerlendirmesi ve strateji **taraf düzeyinde**
(tur başına bir kez) hesaplanır, aday seçimi yaratık düzeyinde kalır. Grup kipi varsa strateji onun "ortak niyet" girdisi olur
(odak hedefi, toplanma noktası, kaçış yönü); tekil kipte her yaratık aynı tarafa ait stratejiyi kendi rolüyle uygular. Çakışma
riski: iki görev de `ai.ts` `decide`/hareket yeri ve `ai/evaluate.ts`'e dokunur → YZ-DUZELT önce birleşmeli (ONAY 1).

### 2.5 (e) Determinizm ve kural sürümü

- Karar komut olarak dispatch edilir, replay olaylardan oynar → YZ değişikliği replay'i bozmaz, kayıt sürümü (`SAVE_VERSION`)
  değişmez. Strateji bir **olay** olarak günlüğe yazılırsa ("Düşmanlar geri çekiliyor") kayıt sürümü artar; ilk aşamalarda
  olay yok, strateji durumdan saf olarak yeniden hesaplanır (ölü bant histerezisin yerine).
- YZ'de `Math.random`, saat, cihaz bilgisi yok; bütçe sayım; rollout rng'si durumdan türetilir.
- **Kural sürümü kapısı**: zorunlu değil (karar olay değil) ama emsal var (K73a 62, K73e 65: "yalnız YZ kararı" sürüm kapısıyla)
  ve eski sürüm simülasyon imzalarını (regresyon testleri, `*_TOHUM` altınları) korur. Öneri: Normal ve Kolay'ın davranış
  değişikliği **115** (114 YZ-DUZELT'e kalırsa) kapısıyla (`src/battle/yzStratejiSurum.ts` `YZ_STRATEJI_VERSION`,
  `yzStratejiOn`); Zor/Usta yeni basamak olduğu için kapısız da olur, ama aynı kapıya bağlamak tek kural verir.

---

## 3. Ölçüt

**Ayrışma (merdiven)**: oyunlar asimetrik (parti ↔ canavar), ayna maç yok; bu yüzden "çapraz ızgara": bir taraf Normal'de
sabit, diğeri basamak basamak.

| Ölçüm | Kurulum | Eşik (eşli tohum, 400 savaş) |
|---|---|---|
| Düşman merdiveni | parti Normal; düşman Kolay/Normal/Zor/Usta | parti kazanma oranı tekdüze düşmeli: Kolay − Normal ≥ +8 puan, Normal − Zor ≥ +5, Zor − Usta ≥ +4 (400 savaşta fark SE ≈ 3 puan; eşli tohumlarla McNemar p < 0,05) |
| Parti merdiveni | düşman Normal; parti basamak basamak | tersine tekdüze, aynı eşikler |
| Çapraz 4×4 | iki taraf her basamak (16 ayar × 4 senaryo × 50 tohum) | satır ve sütunlarda tekdüzelik; bir hücre en çok 2 puan ters |
| Seviye | 1, 5, 9 (standart; 9'da `a2-karma`), büyücü partisi 5 | merdiven her seviyede tutmalı (yalnız düşük seviyede tutan strateji = kalibrasyon hatası) |
| Boss | `sim:boss` (Normal hedef %45–65) | Usta boss Normal'den ≥ 5 puan zor |
| Strateji gözlemi | strateji seçim sayısı + "doğru strateji" testleri (ör. R ≤ 0,4 sürü kaçar, okçular menzilde kalır) | birim testleri (`ai/power.test.ts`) |

Senaryolar: Kale, Orman, Çöl, Mağara (Normal'de %60–80 aralığına ayarlı, iki yönde de yer var) + Dungeon (karanlık) ve bir
boss. Araç: `src/sim/k59Zorluk.ts`'e `zor` ve çapraz ayarlar (`--ayar dusman-zor,parti-usta+dusman-kolay`) eklenir; `npm run sim`
paralel süreçler için `YZ_ZORLUK`/`YZ_ZORLUK_DUSMAN` zaten var. Çalışma kuralı gereği (hafif doğrulama) tam ızgara yalnız
"Dungeondex öncesi tam test turu"nda ya da kullanıcı izniyle; aşama başına 3–4 senaryo × 100 tohum.

**Süre**: `sim:yz-sure`'e `--zorluk` ve `--eski` bayrağı (bu rapordaki geçici kopyanın kalıcı hâli); basamak başına ort./p95/en çok
ve ×4; eşik 2.3'teki telefon hedefi. Son doğrulama APK'da gerçek cihazda (Chrome uzaktan hata ayıklayıcı, `performance` izi; ×4
yalnız tahmin).

---

## 4. Aşamalı yol haritası

| Aşama | Kapsam | Dokunulan dosyalar | Risk | Süre |
|---|---|---|---|---|
| 0a Ölçüm araçları | `yzSureRun` `--zorluk`/`--eski`; `k59Zorluk` çapraz + `zor`; karar başına en çok süre kaydı (hangi komut) | `src/sim/yzSureRun.ts`, `src/sim/k59Zorluk.ts` | düşük (yalnız sim) | 0,5 gün |
| 0b Uç kararlar | 2,4 sn'lik kararların nedeni (hangi tarama) ve budama; karar değişmemeli (imza aynı) | `ai.ts` hareket taramaları | orta (YZ-DUZELT çakışması) | 1 gün |
| 1 Güç modeli | `ai/power.ts` saf (R, menzil, kontrol), `data/yz-strateji.json`; davranış değişmez; sim'de günlüğe yazıp sonuçla ilişki (kalibrasyon) | yeni dosyalar + test | düşük | 1 gün |
| 2 Strateji (Normal/Zor) | strateji seçimi + değerlendirici çarpanı + yer puanı terimi + odak ateşi; kapı 115 | `ai/evaluate.ts`, `ai.ts` (yer sıralaması, `byPriority`), `data/yz-roller.json`, yeni sürüm dosyası, `data/kural-surumu.json` | **yüksek**: denge kayar, sim imzaları (115'te) değişir; YZ-DUZELT ile aynı yerler | 2–3 gün + ölçüm |
| 3 Dört basamak | `AiDifficulty` + `zor` (bugünkü Usta → Zor), Kolay'ı açgözlü yap; arayüz seçici, TR/EN metin, oda ayarı, `difficultyNote` | `ai/evaluate.ts`, `data/yz-roller.json`, `types.ts`, `GmScreen.tsx`, `src/room/*`, `strings.ts`/`strings.en.ts` | orta (eski kayıtta `usta` anlamı: ONAY 3) | 1 gün |
| 4 Sayımlı bütçe + anytime | mantıksal sayaç, bütçe aşınca en iyi o anki; `yz.butce` | `ai.ts` `evaluatedNow`, `ai/evaluate.ts` `pickByDifficulty`, `ai/preview.ts` sayaç | orta | 1 gün |
| 5 Usta rollout | taramasız ucuz rollout politikası (≤ 1–2 ms/karar), N×M rollout, ortak tohumlar, yaprak değeri güç modelinden; savaş başı kısa sim | yeni `ai/rollout.ts`, `ai.ts` | orta–yüksek (süre) | 2–3 gün |
| 6 Mobil | arayüzde üreteçle bölünmüş karar, "düşünüyor" göstergesi, cihaz kademesi; gerekirse Web Worker; APK'da ölçüm | `src/ui/autoplay.ts`, `MapBattle.tsx`, `GmScreen.tsx` | orta | 1–2 gün |
| 7 (isteğe bağlı) | strateji olayı/günlüğü (kayıt sürümü 26), harita dışına kaçış (yeni mekanik), Hazırla'nın YZ'de kullanımı (R3) ile pusu | motor + arayüz | yüksek | ayrı görevler |

**Öneri**: 0a → 1 → 3 → 2 → 4 → 5 → 6 sırası. 0a ve 1 davranış değiştirmediği için YZ-DUZELT'ten bağımsız hemen yapılabilir;
2'den itibaren YZ-DUZELT birleştikten sonra. İlk görünür kazanç (Zor ≠ Normal, kaçan/menzilde kalan düşman) 2 + 3 sonunda.

**ONAY BEKLİYOR**
1. YZ-DUZELT bu planın 2. aşamasından önce mi birleşecek, ve "grup kipi"nin tanımı nedir (taraf düzeyi strateji onun girdisi olsun mu)?
2. Kural sürümü kapısı: 115 (114 YZ-DUZELT) uygun mu, yoksa YZ değişikliği kapısız mı olsun (eski sürüm sim imzaları değişir)?
3. Dört basamak (Kolay/Normal/Zor/Usta): eski kayıtlardaki `usta` yeni Usta'ya mı (daha güçlü, daha yavaş) yoksa Zor'a mı eşlensin?
4. "Kaç" stratejisi: canavarlar harita dışına kaçıp savaştan çıkabilsin mi (yeni mekanik, kazanma koşulu değişir), yoksa yalnız uzaklaşma/savunma mı?
5. Telefon bütçesi (karar ort. ≤ 250 ms, en çok 1,5 sn, düşman turu ~2 sn) ve Usta'da "düşünüyor…" bekleme kabul mü?
6. Parti tarafının YZ'si (çağrı, kopan oyuncu, "Yapay zekâ oynasın") de stratejiyi kullansın mı, yoksa yalnız düşman mı?
