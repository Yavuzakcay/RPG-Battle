# V2-KILIT: v2 haritada (kural sürümü 145+) savaş kilitlenmesi, neden ve düzeltme planı

Kaynak: `birlesik` 6ef0f700 (kural sürümü 146). Kod değişmedi; tanı atılan bir çalışma kopyasında.

## 1. Neden (kanıtlı)

**Ana neden: 3 ft ızgarada çok altıgenli gövde dar geçitlere sığmıyor.** `data/ayak-izi.json` 3 ft tablosu: Tiny 1, Small/Medium 3 (üçgen), Large 7, Huge 19, Gargantuan 37 altıgen; 3 ft haritada `multiHex` varsayılan açık (`create.ts` `multiHexDefault`). v1'de (5 ft) çok altıgen varsayılan kapalıydı, herkes tek altıgendi. v2 görsellerinden çıkan ızgaralarda birçok geçit 1 altıgen (3 ft) geniş; Medium'un 3 altıgenlik üçgeni bile buradan geçemiyor.

Kongark (`k29-dag-karakol` v2), tohum 1:

| Ölçüm | Çok altıgen (bugün) | Herkes tek altıgen (deneme) |
|---|---|---|
| Parti → düşman yürüme yolu | yok (parti 135, Kongilla 79, Kongark 6 altıgenlik ayrı bölgelerde) | var (≈28–31 adım) |
| 20 tohum, Fighter partisi | 30 turda berabere (10/10, z10) | **%95, ort. 8,4 tur** |

Yan etken: kalenin tek kapısı kapalı (`gate`, kol içeride) ve duvarlar görüşü kesiyor. Yapay zekâ harita kapısını kırmayı (`attack_object`) ya da kolu çekmeyi bilmiyor; yolu olmayınca turunu boş geçiyor (Kongark 2. turdan sonra hiç komut vermiyor). Bugünkü "yolu kesen duvarı aç" davranışı (`ai.ts` `wallBreakCands`, Y1) yalnız büyü duvarlarına bakıyor.

**Aynı neden Kadim satırlarını da kaydırıyor.** Yürüyerek ulaşılabilen altıgen sayısı: Gammazar 1, Deltazar 4, Sigmazar 29, Kongark 6 (Alphazar 228, açık su haritası). Bosslar çoğu tur hiçbir şey yapmıyor (Gammazar 8 turda 7 kez `end_turn`), parti menzilliyle vuruyor. Fighter partisi, hazırlıklı kol, Normal; "çok altıgen" sütunu dünkü ölçümden (100 tohum, Kongark 10), "tek altıgen" 20 tohum, "144" dünkü 100 tohum:

| Boss | Çok altıgen | Tek altıgen | 144 (v1) | Hedef |
|---|---:|---:|---:|---|
| Kongark | %0 (berabere) | %95 | %98 | %45–65 |
| Gammazar | %100 | %40 | %22,5 | %20–30 |
| Deltazar | %74 | %40 | %26 | %20–30 |
| Alphazar | %100 | %75 | %25 | %20–30 |
| Sigmazar | %1 | %0 | %20 | %20–30 |

Tek altıgende bile Kadim'ler v1'e dönmüyor (3 ft geometrisi, harita yerleşimi); Sigmazar her iki durumda %0 (ayrı neden, aşağıda 5. adım).

**Kapsam taraması** (bütün senaryolar, başlangıç durumu, her savaşçıdan en az bir düşmana yürüme yolu):

| Durum | Senaryolar |
|---|---|
| Kopuk, tek altıgende bağlı (ayak izi nedeni) | k29-dag-karakol, k29-dag-kopru (parti tümden kopuk), derin-mantar (parti kopuk), sefer-salon (düşmanların hepsi), orman, orman-gece, orman-ork, orman-magara, k29-col-gemi-enkazi, k29-buzul-kayalik, k29-batak-adalar, bronz-deniz-gemi (tek tük savaşçılar) |
| Tek altıgende de kopuk (harita/tasarım) | volkan ve 5 volkan-ejder senaryosu (iki taraf da), derin-karakol (kule üstündeki düşmanlar) |
| Bağlı | kalan 57 senaryo (v1 haritalar dahil) |

Volkan senaryoları bugün de bitiyor (atlama, menzilli, uçuş), ama Cimbombom'un v2 oranı (%55) v1'den (%97) bu yüzden de farklı olabilir; 4. adımda bakılır.

## 2. Düzeltme planı

Kural ve kayıt sürümü başlangıçta boştaki ilk numara (bumerang PR 1 de 147 istiyor: önce birleşen alır, öteki bir sonrakini).

1. **Kilit testi (önce, kodsuz kural):** `src/sim/v2Kopukluk.test.ts`: her v2 senaryosunda ve `sim-boss.json` boss satırında, her savaşçının gerçek ayak iziyle en az bir düşmana yürüme yolu olmalı; bossun başlangıçta en az N altıgen yürüyebilmesi. Bilinen tasarım istisnaları (volkan, derin-karakol kuleleri) adlı listede, gerekçeli. Bugün kırmızı; aşağıdaki adımlarla yeşile döner. (2–3 saat)
2. **Dar geçitte sıkışma (SRD 5.2.1 s. 181, kural sürümü):** "bir boy küçük yaratığa göre açılmış dar geçit zorlu arazidir". 3 ft tablosunda Small = Medium olduğu için bir boy küçük gövde bir şey değiştirmiyor; öneri: sıkışma gövdesi **bir halka küçük şekil** (Medium 3 → 1, Large 7 → 3, Huge 19 → 7, Gargantuan 37 → 19), adım zorlu arazi (2 kat), dar geçitte **durulmaz**: yürüyüş yalnız tam gövdenin sığdığı altıgende biter. Tek giriş `movement.ts` `moveCostFn` + `bodyFitProblem`; YZ yol alanı (`approachField`) aynı maliyetten. 5 ft haritada değişiklik yok. ⚠ yorum: "bir boy küçük" yerine "bir halka küçük" (karar 1). (6–8 saat)
3. **YZ: kapı ve kol (kural sürümü, aynı numara):** yürüme yolu yokken ya da yol uzunsa (Y1'deki `DUVAR_FARK` kuralı): erişimdeki kapalı harita kapısına/kapısına saldırı (`attack_object`, `gate`/`door`, HP'si olanlar) ya da erişimdeki kolu çekme (`object_use` `pull`). `wallBreakCands`'i harita nesnelerine genişletir; iki taraf da kullanır. (4–5 saat)
4. **Volkan haritası:** v2 volkanda iki taraf tek altıgende de kopuk. Görsel/ızgara tasarımı mı (lav adaları, atlama ile geçiş) yoksa ızgara hatası mı, `node scripts/v2-ekran.mjs volkan --tehlike` ile bakılır; hataysa ızgara verisinde geçit açılır (`harita/volkan/izgara/`), tasarımsa test istisnasına yazılır. (2–3 saat)
5. **Yeniden ölçüm ve denge (ayrı adım, onayınla):** 1–4'ten sonra 15 boss satırı 146+ (yeni sürüm) 100 tohumla; aralık dışı satırlar DENGE.md'ye; ayar `sim-boss.json` liste/harita/başlangıç yeriyle (canavar verisi değişmez). Sigmazar'ın iki durumda da %0 olması ayrıca incelenir (görünmezlik + 3 ft menzil). Ölçüm ≈5–6 saat arka planda; ayar ayrı görev.

Toplam (1–4): 14–19 saat; 5 ayrı.

## 3. Senin kararın

1. **Sıkışma kuralı:** (a) bir halka küçük şekil, zorlu arazi, dar geçitte durulmaz (öneri); (b) 3 ft tablosunda Small'u 1 altıgene indirip SRD'nin "bir boy küçük"ünü harfiyen uygulamak (2026-12-10 onaylı tabloyu değiştirir); (c) kural yok, yalnız ızgaralarda dar geçitleri genişletmek (harita başına el işi, yeni haritalarda tekrar eder).
2. **Dar geçitte durma:** öneri: durulmaz. İstersen durulabilir (SRD bunu yasaklamıyor; o zaman gövde yarım kalır, saldırı/alan kuralları karmaşıklaşır).
3. **Sıra:** 1 → 2 → 3 → 4 tek PR mı (APK engeli tek seferde kalkar, öneri), yoksa 1+2 ayrı, 3+4 ayrı mı.

## 4. Kullanıcı kararları (2026-12-16)

1. **Sıkışma kuralı:** yeni mekanik eklemeyen en küçük seçenek (mekanik donması geçerli). Kök nedenler (kapı/kol erişimi, çok altıgenli
   gövdenin dar geçitte takılması) hata düzeltmesi olarak ele alınır; SRD "Squeezing" zorlu arazi maliyeti eklenmez.
2. **Dar geçitte durma:** gövdesi sığmıyorsa o hücrede durulmaz; geçilebiliyorsa geçer, durmak için sığması şart.
3. **PR yapısı:** ayrı PR'lar, her biri kendi kural sürümüyle.
   - **PR A (148):** yapay zekâ kapıyı açar/kırar, kol içeride kalsa da kale kilitlenmez (Kongark).
   - **PR B (149):** çok altıgenli bossların v2 haritada hareketi; Kadim sapması bunun içinde.
4. **Doğrulama (hafif mod):** Kongark 30 tura takılmaz; çok altıgen açık/kapalı 100 tohum yalnız etkilenen bosslarda; Kadim oranları
   `DENGE.md`'ye, ayar yok; 145/146 sırası teyit edilir.

## 5. PR A sonucu (kural sürümü 148)

- **Ek kök neden (tanıda görülmedi):** yapay zekânın yaklaşma alanı (`ai/climbAi.ts` `foeField`, K73a) düşmanın yalnız çapa
  altıgeninin komşularından başlıyordu. Huge (19 altıgen) Kongark'ın çapa komşularının hepsi kendi gövdesi olduğundan alan hiç
  kurulmuyor, yol "yok" görünüyordu (kapı açılsa bile). 148+: alan, yürüyenin gövdesini düşmanın gövdesine bitişik koyan ve gövdesi
  sığan çapalardan başlar (tek altıgenlilerde eskisiyle aynı).
- **Kapı:** v2 Dağ Karakolu'nda kale kapısı (`kapi`, 19,8) duvar arasında değil, açık alanda tek altıgen; Medium üçgen gövdenin
  geçeceği yeri kesiyor. Kapı kilitsiz: yapay zekâ yürüyüp açar (`doorPathCommand`). Kol (18,7) içeride; yalnız bitişikken çekilir.
- Kongark ve Kongilla (Large) kapı açıkken de kendi ceplerinden çıkamıyor (ayak izi): PR B. Parti içeri girip saldırır.
