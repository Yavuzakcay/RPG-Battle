# Sabah raporu

## Gece kuyruğu 19: tek sayfa özet

**Dal:** `wip/k19` (K18 `0c75c0c` üstünde), her büyük görevde commit'lendi ve pushlandı. Yeni mekaniklerin hepsi Game Master anahtarlı ve kural sürümü 16'ya bağlı; eski kayıt ve replay'ler aynı kalıyor. Anahtarlar: `spellsK19`, `featuresK19`, `invocationsK19`, `srdK19`, `spells69`, `monsterDrain`, `bardicInspirationFix`, `nightVision`, `stormRules`. Kararlar DECISIONS.md'de, ölçümler `harita/belgeler/DENGE.md`'de, SRD durumu `docs/SRD-DENETIM.md`'de.

### Yapıldı / yapılmadı

| Görev | Yapıldı | Yapılmadı |
|---|---|---|
| -1 harf büyüklüğü çakışması | `endVideo.ts` → `endVideoPlan.ts`; çakışma testi eklendi | – |
| -2 aynalama, check:harita | Aynalama kaldırıldı (eski kayıt yüklenir). check:harita her harita/mod için bir kez çalışıyor (96 kontrol). Game Master ekranı açılmama hatası (create.ts TDZ) düzeltildi | – |
| 0a 4–5. seviye kısmi büyüler | Kısmi 38 → 0 | – |
| 0b sınıf/alt sınıf kısmileri | `featuresK19`: serbest kayma, Knock Out, Poison, Grapple, Feral Senses, Roving, Divine Sense, Natural Recovery, Jumper ve diğerleri | – |
| 0c savaş dışı büyülerin savaş yönü | Passwall, Stone Shape, Control Water, Modify Memory | – |
| 0f invocation'lar, Flaming Sphere | Kalan bütün invocation'lar; Flaming Sphere yol üstündeki yaratığa çarpıyor | – |
| 0g arayüz maddeleri (24–30, Durum) | Menü katmanı ve kaydırma, ölü hedef işareti, savaş sonu ses/görsel, giriş müziği önçözme; madde 26, 29, 32 ve Durum düğmesi doğrulandı; eylem duman testi | – |
| 1 Bardic Inspiration | Düzeltildi (`bardicInspirationFix`, sürüm 16) | – |
| 2 seviye tavanı 20 | `UPPER_LEVEL_CAP` 20; XP, slot, Extra Attack, ASI/Epic Boon tablodan | – |
| 4–5 11–20 sınıf/alt sınıf özellikleri | 12 sınıf ve 12 SRD alt sınıfının hepsi; Epic Boon'lar; Spell Mastery/Signature Spells seçimi | – |
| 3+6 6.–9. seviye büyüler, Yakında 12 | 84 büyü (`spells69`; 33 savaş dışı); Mystic Arcanum, Greater Divine Intervention (Wish), Words of Creation, Use Magic Device. Yakında listesi zaten boştu | – |
| 7 SRD tam denetim | Silah, zırh, eşya, sihirli eşya, feat, tür, geçmiş, savaş kuralı, büyü ve canavar yeteneği: **"yok" 0, "kısmi" 0**. Son 8 canavar tepkisi bu turda kapandı | – (savaş dışı: 67 eşya, 87 sihirli eşya, 112 büyü, 55 canavar yeteneği, 2 tür özelliği) |
| 8 11–20 karşılaşmaları | Çöl/Kale/Mağara/Orman için `enemies.11/15/20`; 100 tohum ölçüldü; 11+ katmanı senaryo listeleri (seçicide "Efsanevi CR 15+" kademesi zaten var) | – (ayar yapılmadı; kural gereği yalnızca kayıt) |
| 9 K18-3 düşmanları | Nöbetçi +Ghast/Wight; Kamp/Karakol Bandit 3→5; Kayalık Harpy 2→4; 30 tohum | – |
| 10 gece ve fırtına görüşü | `nightVision`, `stormRules` (varsayılan kapalı); SRD görüşü, düz ceza yok; gece açık/kapalı 30 tohum | – |
| 11 duman testleri ve kontroller | 12 sınıf × 12/16/20 duman testi; typecheck, tam test, build, check:harita, check:ses | – |

**"Tam" sayılanların bir kısmı yaklaşık.** SRD-DENETIM.md'de "tam" olarak sayılan 227 büyünün 73'ü "yaklaşık" notlu, canavar tepkilerinden bazıları da öyle. Yaklaşıkların her biri DECISIONS.md'de gerekçesiyle yazılı. Örnekler:
- Beacon of Hope'ta hedef sayısı 6 ile sınırlı.
- Shield Guardian'da muska yerine 5 ft içindeki herhangi bir dost korunuyor.
- Rust Monster yalnızca silahı aşındırıyor, zırhı değil.

### Bu turda bulunan ve düzeltilen hatalar (srdK19 açıkken)

1. **Web Walker ve Ice Walk**, Freedom of Movement gibi bütün zorlu araziyi yok saydırıyordu. Orman Gece'de kazanma %80'den %10'a düşmüştü; düzeltmeden sonra %70 (10 tohum).
2. **Burrow'lu canavarlar** (Adult Blue Dragon gibi) bir turda sınırsız Multiattack yapıyordu. Freedom of Movement istisnası `multiattack`, `dodge`, `search` gibi komutları da bedava yapıyordu.
3. **Treant Animate Trees** canlandırdığı ağaçlara da yeteneği veriyordu; ağaçlar üstel olarak çoğalıyordu.
4. Dış içerik doğrulayıcısında `use-magic-device` ve `words-of-creation` işaretleri eksikti.

### Ölçüm özeti (yalnızca kayıt)

- **11/15/20. seviye** (100 tohum): 12 satırdan 2'si aralıkta. Çöl 15 %70, Kale 20 %73.
  - Mağara 11/15 %99–100 (tek boss).
  - Kale 15 %29, Orman 15/20 %21/%38.
- **K18-3 düşmanları:** Nöbetçi %100, Buzul Kamp %97, Dağ Karakol %100, Dağ Kayalık %100. Hâlâ kolay.
- **Gece görüşü** (kapalı → açık): Orman Gece %43 → %53, Kale Gece %73 → %90, Büyük suç %100 → %100.
  - Partinin 3/5'inde Darkvision olduğu için kural partiye yarıyor.
  - Darkvision'sız üyeler (Human, Halfling) karanlıkta 2 altıgen ötesini göremiyor.
- **Orman Gece** kapalıyken %43; K18'in 30 tohumluk %59–61'inin altında. Kalan fark srdK19 canavar özelliklerinden (tırmanma, bağışıklıklar).

### Karar bekleyenler (öneriyle)

1. **11+ dengesi**: Mağara 11/15'e ikinci bir boss ya da yardımcılar eklenmeli. Kale 15'te bir Cloud Giant çıkarılmalı; Orman 15/20'de Treant sayısı azaltılmalı. Ayrı denge görevi olarak önerilir.
2. **K18-3 senaryoları** hâlâ %97–100. Öneri: düşmanlara bir kademe daha eklemek ya da bu dört senaryoyu "kolay" olarak etiketlemek.
3. **Orman Gece** srdK19 açıkken %43. Öneri: srdK19 varsayılan açık kalsın; Orman Gece listesinden bir Giant Spider çıkarılsın.
4. **Gece görüşü** açıkken parti güçleniyor. Öneri: anahtar varsayılan kapalı kalsın; düşman listelerinde Darkvision'lı canavar oranı artırıldıktan sonra yeniden ölçülsün.

**Doğrulama:** typecheck temiz. Tam test 236 dosya, 2212 test, hepsi geçti. Build ana parça **430,77 kB** (≤ 440). check:harita 96 kontrol, 0 hata. check:ses 15 kontrol, 0 hata. Tarayıcı kontrolleri `PW_CHROMIUM=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell` ile çalıştı: projenin Playwright'ı eski headless modunu istiyor, bu ortamın tam Chromium'u da onu kaldırmış.


## Gece kuyruğu 18 (+ K18b): tek sayfa özet

**Dal:** her şey `wip/k18` dalının çalışma ağacında (K17/K26/K44b commit'lerinin üstünde, `claude/rpg-battle-project-wu0f4f` ile aynı noktadan). Commit/push/pull yapılmadı. Kural sürümü **15** (Kuyruk 18: 14, K18b: 15). Goliath dosyalarına dokunulmadı.

| Görev | Durum | Kısa not |
|---|---|---|
| H1 taraf değiştirme | **tam** | Dominate → `allegianceSwap` (anahtar, sürüm 14) |
| H2 8 büyü + YZ | **tam** | 72 büyüde "yok" 0; Resilient Sphere, Wall of Force/Stone, Polymorph, Dominate yapay zekâsı |
| H3 6–10 özellikler | **tam** | 6–10'da "çalışmıyor" 0 (37 tam, 4 kısmi, 1 hikâye); Overchannel/Mystic Arcanum/Greater DI 11+ ve 6.+ büyü ister |
| H4 kat değişimi | **tam** | Maden Ocağı ↔ Mezar Labirenti, `floorLink`, tek savaş, replay aynı |
| H5 yapay zekâ hedefleri | **tam** | anahtarlar + takviyede çadır; Kale Baskını %53, Ork Kampı %80 |
| H6 K43b kalanları | **doğrulandı** | yalnızca karar maddeleri açık |
| H7 K26 dengesi | **kısmi** | 4/8 aralıkta, 3'ü %83, Nöbetçi %100 |
| H8 SP2 | **atlandı** | önceden bitmiş |
| H9 sınıf dengesi | **kayıt** | 9. seviye, 14 parti × 4 senaryo × 100 tohum: Wizard'sız partiler Mağara/Orman'da %0–3; Sorcerer %84, 6 kişilik %90, Cleric partisi %73 (DENGE.md) |
| H10 küçük işler | **tam / eksik dosya** | Durum düğmesi kaldırıldı; özel canavar görseli eklendi; hata listesi dosyası depoda yok |
| K18b yüzey × yüzey | **tam** | 29 satırlık tablo, 15 yeni etkileşim, hepsi anahtarlı (sürüm 15) |
| Kuyruk sonu | bkz. doğrulama | `docs/MEKANIK-DURUM.md`: eksik 0 |

**Doğrulama:** typecheck temiz; tam test 213 dosya (iki hata — dış içerik şeması ve eylem açıklaması — düzeltildi, ilgili testler yeşil); build ana parça **424,72 kB** (≤ 440); check:ses 15/0; check:harita **tamamlanamadı**: iki deneme de süre sınırında durdu (30 dk ve 2 sa); ölçülen görünümlerde kara ekran yok (ilk tur 136, ikinci tur 121 tamam), düşenlerin hepsi `waitForSelector` 30 sn zaman aşımı (dev sunucu yavaşlığı; aynı haritanın başka varyantı geçiyor). Tam tur yerel makinede `npm run check:harita` ile tekrarlanmalı.

**Karar bekleyenler** (öneriyle):
1. **Bardic Inspiration hatası:** işaretli (trait) savaşçıda ikinci şans listesinden düşüyor. Öneri: kural sürümü 16 ile düzelt (eski replay'ler aynı kalsın).
2. **11+ seviye özellikleri** (Overchannel, Mystic Arcanum, Greater Divine Intervention): oyunun sınırı 10; öneri: 6.+ seviye büyüler gelene dek ertele.
3. **Nöbetçi (Dağ) dengesi** %100: öneri bir Ghast ya da Wight ekle; Kamp/Karakol/Dağ Kayalık %83 için bir Bandit/Harpy fazlası.
4. **Ork Kampı çadır yapay zekâsı** %93 → %80: öneri bu sürüm kalsın (tutuşturma hikâyeye uygun); istenmezse `aiTentTarget` kapatılır.
5. **Kat değişimi tasarımı:** kat değiştiren hep bütün parti. Öneri: bölünmüş parti (iki kat aynı anda) ayrı görev olsun.
6. **Spell Mastery/Signature Spells seçimi:** şimdilik ilk hazırlanan büyüler; öneri oluşturucuya seçim adımı.
7. **Özel canavar görseli** tarayıcıda data URL (kayıtta büyür, en çok 200 000 karakter). Öneri: böyle kalsın.
8. **Mağara/Orman 9. seviye listeleri** Wizard'sız partide %0–3 (H9). Öneri: Troll ve uçan düşmanları azaltan ayrı denge görevi. Ayrıca **"hata-ve-yapilacaklar" listesi** depoda yok; 24–28 ve 30'u kapatmak için dosyayı paylaş.

## Gece kuyruğu 18: görev bölümleri

### H1 taraf değiştirme — tam
`allegianceSwap` (global anahtar, varsayılan açık, kural sürümü 14). Dominate etkisi sürerken yaratık büyücünün tarafına/oyuncusuna geçer, bitince döner; kazanma ve ölüm save'i asıl tarafa bakar. Testler: açık, kapalı, eski sürüm, geri dönüş, replay (`src/battle/k18h1.test.ts`).

### H2 ertelenen 8 büyü + yapay zekâ — tam (yaklaşıklarla)
Dominate Beast/Person, Polymorph, Telekinesis, Antilife Shell, Arcane Hand, Conjure Elemental, Tree Stride uygulandı; 72 büyüde **yok 0** (tam 7, kısmi 38, savaş dışı 27). Yaklaşıklar DECISIONS.md'de (Arcane Hand yalnızca Clenched Fist; Conjure Elemental tek tutsak yok; Telekinesis nesne yok). Yapay zekâ: Resilient Sphere (yaralı dostu koru / güçlü düşmanı yalıt), Wall of Force/Stone (düşmanı böl), Polymorph ve Dominate hedef seçimi. Sim duman testi 30 tohum (9. seviye Wizard + Druid, üç Ogre; anahtar açık/kapalı): çökme yok, yapay zekâ Polymorph'u kullanıyor (`src/sim/k18h2smoke.test.ts`).

### H3 kalan 6–10 sınıf özellikleri — tam (6–10'da "çalışmıyor" 0)
`docs/A2-OZELLIK-DENETIMI.md`: çalışır 37, kısmi 4 (Roving, Natural Recovery, Self-Restoration, Aura of Devotion), hikâye 1 (Acrobatic Movement). Hepsi kural sürümü 14 ve kendi Game Master anahtarıyla; testler `src/battle/k18h3.test.ts` (açık / anahtar kapalı / sürüm 13), 12 sınıf × 6/8/10 duman testi geçti.

| Özellik | Yapıldı | Yapılmadı |
|---|---|---|
| Aura of Protection dostlara (save bonusu tek yerde: `syncAuras` + `saveDice`) | ✓ | |
| Divine Intervention (slotsuz düğme, K43b) | ✓ | |
| Instinctive Pounce, Brutal Strike (+ yapay zekâ), Mindless Rage girişi | ✓ | |
| Countercharm (ikinci şans + tepki), Magical Discoveries (oluşturucu, 2 büyü sınırı) | ✓ | |
| Abjure Foes, Tactical Master, Heroic Warrior, Wholeness of Body, Heightened Focus (geçici HP) | ✓ | |
| Supreme Sneak (Stealth Attack), Tireless (kısa dinlenme Exhaustion −1), Nature's Ward (Poisoned bağışıklığı), Contact Patron (her zaman hazır) | ✓ | |
| Extra Attack kademeleri (Fighter 11/20) | ✓ (önceden) | |
| Spell Mastery, Signature Spells (ilk hazırlanan büyüler; seçim arayüzü yok) | ✓ (kısmi) | |
| Overchannel (Evoker 14), Mystic Arcanum (Warlock 11+), Greater Divine Intervention (Cleric 20) | | 6–10 dışı: Mystic Arcanum ve Wish 6.+ seviye büyü ister (oyunda yok); Overchannel 14. seviye ve bütün büyü hasar yollarına "en yüksek zar" kancası ister. Karar bekliyor (aşağıda) |

**Bulunan eski hata (düzeltilmedi, karar bekliyor):** `effectDice.ts` `secondChances`: özelliği (trait) olan savaşçıda Bardic Inspiration zarı ikinci şans listesinden düşüyor. Düzeltmek eski replay'leri değiştirir; öneri: kural sürümü 16 ile düzelt.

### H4 savaş içi kat değişimi — tam (kural sürümü 15)
`src/battle/floors.ts`, harita kuralı `floorLink` (Game Master anahtarı). Maden Ocağı'nın `l` basamakları Mezar Labirenti'ne iner (ilk inişte 3 iskelet + 1 gulyabani), Mezar'ın batı girişi geri çıkar (`scripts/k18-kat-merdiveni.py`). Merdivendeki parti üyesi "Merdivenden geç" düğmesiyle bütün partiyi taşır; tek savaş, tek sıra; bırakılan kat haritası ve oradakiler saklanır (`offFloor`: sırada atlanır, hedef alınmaz, kazanma sayımına girmez), dönüşte aynen gelir. Testler `src/battle/k18h4.test.ts` (iniş, yeni düşmanlar sırada, geri dönüş, replay, anahtar kapalı, sürüm 14).

### H5 yapay zekâ hedef paketi — tam
Devriye, taşıyıcıyı/çıkışı kesme ve barut fıçısı K16D'de vardı; hepsine global anahtar (`aiPatrol`, `aiCutRunner`, `aiKeg`). Yeni: takviye (hornReinforce) sürerken parti çadır hedefler (`aiTentTarget`, sürüm 15): bitişikteki çadırı tutuşturur; 4 altıgende düşman yokken ve ≤ 2 düşman görürken çadıra saldırır/yürür. 30 tohum, 3. seviye: **Kale Baskını %53**, **Ork Kampı %80** (çadır hedeflemesi kapalı %93; ilk, koşulsuz sürüm %43'e düşürdü, daraltıldı).

### H6 K43b kalanları — doğrulandı
Divine Intervention düğmesi, Hapishane, Mağara/Orman, Volkan maddeleri bitmiş; Tough/Lucky SRD 5.2.1 dışı (dokunulmadı). Açık kalan yalnızca K43b'nin karar maddeleri (Orman 9 Kolay için Dire Wolf; ekran görüntüsü alınmadı).

### H8 SP2 — atlandı (bitmiş)
SP2 = K15C (sprite alan doldurma, animasyon, ağırlık) + K16A kalite düzeltmesi; yeni iş yok.

### H10 küçük işler
- Giriş ekranındaki **Durum** düğmesi kaldırıldı (test güncellendi).
- **hata-ve-yapilacaklar** listesi depoda yok (24–28 ve 30 numaralı maddeler doğrulanamadı; dosya sende olmalı).
- Özel canavar: 50 karakter ad sınırı **zaten yapılmış** (Görev U); **yerel görsel eklendi** (dosya seçici, 128 px'e küçültülmüş data URL jeton; `src/app/k18h10.test.ts`).

### K18b yüzey × yüzey etkileşimleri — tam (kural sürümü 15)
Tablo `data/yuzey-etkilesim.json` (29 satır), motor `src/battle/surfaceMix.ts`, her yenisi Game Master anahtarı (varsayılan açık).
- **Zaten vardı (11):** Alev + Yağ, Alev + Gres, Alev + Ağ (yanan ağ), Alev + Buz (erir), Alev + Su (buhar), Alev + Barut fıçısı, Soğuk + Su (donar), Yıldırım + Su (yayılım), Gres + Hareket, Buz + Hareket, Su + ağır zırh (derin su, ince buz), Asit + Ahşap nesne (nesne alan hasarı).
- **Eklendi (15):** Alev + Yağ yayılması ve anında hasar, Alev + Ağ tutsağa anında yanık, Alev + Sis, Su + Alev (söner, buhar), Alev + Zehir artık patlamaz, Su + Gres (2 tur), Su + Zehir (1 tur), Su + Ağ (çözülür, tutsak kurtulur), Soğuk + Buhar (su), Yıldırım + Buz (çatlar), Yıldırım + Yağ/Gres (tutuşur), Rüzgâr + Sis/Zehir/Buhar (sürüklenir, seyrelir), Kuvvet/Gök gürültüsü + Su (taşar), Asit + Ağ (erir), Yağ + Hareket (kayma).
- **Kural gereği değişmez (2):** Su + Yağ (yağ suyun üstünde kalır, yine tutuşur), Su + Buz.
- **Yapılamadı:** yok. Sınırlar: "Su + X" su yüzeyi oluşunca tetiklenir (GM aracı aynı altıgendeki yüzeyi değiştirdiği için yerleştirme dökme sayılmaz); rüzgâr yalnızca haritanın `wind` kuralından (Gust of Wind büyüsü bulut sürüklemez); itme (Shove) suyu taşırmaz, yalnızca alanlı kuvvet/gök gürültüsü hasarı.
Testler `src/battle/k18b.test.ts` (15 etkileşim × açık/anahtar kapalı/sürüm 14 = 45 + tablo), sim duman `src/sim/k18bsmoke.test.ts` (30 tohum, üç harita, çökme yok). İki eski test (zehir patlaması) gerekçeyle sürüm 14'e sabitlendi.

## Gece kuyruğu 17 (çekirdek sonrası mekanikler): tek sayfa özet

**Dal:** her şey `wip/k17` dalında (K26 ve K44b/K44c'nin işlenmemiş değişiklikleri de bu dalın çalışma ağacında; `wip/k26` ve `wip/k44b` aynı noktadan ayrıldı, ayrı commit yok). Ayrı `wip/k17-<görev>` dalı gerekmedi (düzelmeyen görev kalmadı). Commit/push/pull yapılmadı.

| Görev | Durum | Not |
|---|---|---|
| G1 4–5. seviye büyüler | **kısmi** | 72'nin 60'ı önceden vardı (Kuyruk 40/41b; 27 savaş dışı etiketli). K17: Banishment, Resilient Sphere, Wall of Force, Wall of Stone eklendi; 8 "Yakında" (yeni sistem) ertelendi. Yapay zekâ Banishment kullanır; küre ve duvarları kullanmaz |
| G2 6–10 sınıf özellikleri | **kısmi** | Tavan zaten 10. Eklenen: Monk Empowered Strikes, Heightened Focus (Flurry 3), Self-Restoration; Paladin Aura of Courage, Aura of Devotion; Berserker Mindless Rage (kural sürümü 13). 12 sınıf × 6/8/10 duman testi; denetim `docs/ASAMA2-DENETIM.md`. Kalan 10 özellik yeni sistem |
| G3 Alt sınıf motoru | **tam** (bu ortamda) | `icerik/` yokken araç ve uygulama çalışır; Harp S10, Biat S3, max(seviye, 3), 10 uyarlamanın seviyelerinde kurgusal duman testi. 109 paketlik "0 hata" ölçümü senin makinende yapılmalı |
| G4 Geçmişler (K42) | **tam** (önceden) | K42 tanımı vardı ve uygulanmış; yeni iş yok |
| G5 Yükseklik | **kısmi** | Tapınak, Açık Buzul, Nöbetçi'ye katman; yapay zekâ tırmanır; düşme/yüksek zemin zaten SRD'ye uygun ve anahtarlı. Savaş içi kat değişimi (Derinlikler merdiveni) ertelendi |
| G6 Zar temaları | **tam** | 4 tema (Klasik, Kemik, Obsidyen, Altın), Ayarlar'da seçici, yalnızca görünüm; şema doku setine açık |

**Doğrulama:** typecheck temiz; tam test 204 dosya / 1901 test (bir veri beklentisi gerekçesiyle güncellendi: Devotion Paladin'in ilk "deneysel" seviyesi 7 → 11); build ana parça 424,07 kB (≤ 440); check:ses 15/0; check:harita 488/0. Kural sürümü 13.

**Karar bekleyenler** (öneriyle):
1. **Ertelenen 8 büyü** (Dominate ×2, Polymorph, Telekinesis, Antilife Shell, Arcane Hand, Conjure Elemental, Tree Stride): öneri önce taraf değiştirme (Dominate ×2), çünkü iki büyüyü birden açar.
2. **Aura of Protection'ın dostlara uzanması:** save bonusunu tek noktaya toplamak gerekir (orta büyüklükte motor işi). Öneri: Aşama 2'nin sıradaki işi olsun (Paladin'in en güçlü 6. seviye özelliği).
3. **Wall of Force şeffaflığı:** şimdi görüşü de kesiyor (taş duvar gibi). Öneri: kalsın; görüş/etki hattı ayrımı başka büyülerde de gerekirse ayrılsın.
4. **Savaş içi kat değişimi:** öneri Derinlikler için iki ayrı harita + "merdiven" çıkış altıgeni (Serüven keşif kalıbı `explore_move` ile, savaş durumunu taşıyarak). Ayrı tasarım görevi.
5. **Sınıf başına 100 tohumluk 6–10 ölçümü** yapılmadı (süre). Öneri: "Dungeondex öncesi tam test turu"na bırak.
6. **Buzul/Dağ (K26) 8 haritası 3. seviyede fazla kolay (%97–100):** düşman listeleri güçlendirilsin mi? Öneri: 5. seviye listelerini 3'e kaydır, 5'e yeni liste.
7. **Zar teması sesi:** temalar yalnızca görsel (istek böyleydi). Doku görselleri gelince `npm run zarlar` ile eklenebilir.

## Görev K26 (Buzul + Dağ paketleri): son özet (yapıştırılabilir)

Dal `wip/k26` (K44b/K44c'nin işlenmemiş değişiklikleri de bu dalda); commit/push yapılmadı.

**Denetim:** 8 harita ve görselleri (gündüz + gece) Kuyruk 29 K27b/K28b'den beri vardı; seçicide Buzul ve Dağ bölgelerinde, gizli değil. Eksik görsel yok, atlanan harita yok. İstenen mekaniklerin yarısı zaten çalışıyordu; yalnızca eksikleri eklendi (`src/battle/highlands.ts`, kural sürümü 12).

| Madde | Durum | Not |
|---|---|---|
| A1 Dört Buzul haritası, seçici | **vardı** | K27b; değişiklik yok |
| A2 Kar yağışı 4 kademe, rüzgâr | **vardı** | `snowfall` 0–3 (Game Master parametresi; orta+ görüşü kısaltır); kar fırtınası + rüzgâr `sandstorm kind: kar` + `wind` (Kayalık gecesi); kayıtta `ruleParams` |
| A3 İnce buz | **eklendi** | Uyarı turu (ilk giriş çatırdar, `map.crackedIce`), ikinci giriş DEX save; başarısızsa soğuk + Prone + bir tur Restrained. Ağır zırh koşulu K28b'den korundu |
| A4 Çığ | **eklendi** | Kayalık'a çığ (4. turda kendiliğinden, 1 tur uyarı); uyarı yüzeyi `warning` (yapay zekâ kaçınır); başarısızda Prone + bir altıgen sürüklenme. Kamp'taki çığ Game Master tetiklemeli kaldı |
| A5 Donmuş şelale | **eklendi** | Tapınak doğu duvarı; buz nesne, ateş iki kat; kırılınca ya da eriyince 4 altıgen açılır, bayrak `buzul-selale-gecidi` |
| A6 Dondurucu soğuk | **eklendi** | `coldExposure`, varsayılan kapalı; SRD Extreme Cold savaş ölçeğinde (3. turdan her 3 turda CON DC 10 ya da 1 Exhaustion; soğuğa dirençli geçer) |
| B1 Dört Dağ haritası, sisli gece | **vardı** | Gece varyantlarında `fog` hava kuralı (ayrı yüzey değil) |
| B2 Köprü çökmesi | **vardı** | `bridgeBreak` (HP'li köprü, geçit kapanır, düşme save'i) |
| B3 Kapı kolu + balista | **eklendi** | `gateLever` (kol kapıyı açar/kapatır), `ballista` (yükle/ateşle; SRD'de yok, genel 5e değerleri) |
| B4 Yükseklik (hafif) | **vardı** | Var olan katman (Kuyruk 26 H3) yeterli; yeni kod yok |
| B5 Sessiz Nöbetçi nişi | **eklendi** | Gizli sandık (pasif Algı DC 15) bulununca ya da bulmaca çözülünce niş açılır; gece yüz ışığı zaten vardı |
| C Testler | **bitti** | `src/battle/k26.test.ts` (14 test: her mekanik açık/kapalı/sürüm 11, replay, 8 haritada sim duman testi açık+kapalı) |

**Atlananlar / kalanlar:** yapay zekâ kol, balista ve donmuş şelaleyi kullanmıyor. Yükseklikte yapay zekâ tırmanmıyor; Tapınak, Açık Buzul ve Nöbetçi'de yükseklik katmanı yok (tam H3 işi). Soğukta kışlık giysi muafiyeti yok (eşya modeli yok). Balistanın SRD'deki nişan alma adımı yok (yükle + ateşle).

**Kararlar** (DECISIONS.md, K26): sürüm 12 koruması (eski kayıt/replay aynı), balista değerleri, soğuğun savaş ölçeği, ince buzda ağır zırh koşulu, çığ uyarı yüzeyi, ölçüm yöntemi (Kolay = en kalabalık düşmandan bir eksik).

**Ölçüm** (`npm run sim:k26 -- 30`, 3. seviye, gündüz; ayrıntı `harita/belgeler/DENGE.md`):

| Harita | Normal | Kolay |
|---|---|---|
| Açık Buzul | 97% | 100% |
| Buzul Kampı | 100% | 97% |
| Buzul Kayalık | 100% | 100% |
| Buz Tapınağı | 100% | 100% |
| Geçit Karakolu | 100% | 100% |
| Dağ Kayalık | 100% | 100% |
| Dağ Köprüsü | 100% | 100% |
| Sessiz Nöbetçi | 100% | 100% |

**Karar bekleyenler:**
1. 8 harita da 3. seviyede fazla kolay (%97–100). Düşman listeleri güçlendirilsin mi (5. seviye listeleri 3. seviyeye mi kaydırılsın)?
2. Balista değerleri SRD dışı (genel 5e): kalsın mı, yoksa ev kuralı olarak mı işaretlensin?
3. Dondurucu soğuk aralığı 3 tur uygun mu (SRD'de saatte bir)?
4. İnce buz yalnızca ağır zırhlıya mı kalsın, yoksa herkese mi (istekte "Dex save" genel geçiyordu)?
5. Yapay zekâ kol, balista ve kaya yığınını kullansın mı?
6. Kamp çığı da kendiliğinden gelsin mi (`autoRound`)?

Doğrulama: typecheck temiz; ilgili testler + `k26.test.ts` yeşil; tam test 199 dosya / 1861 test; build: ana parça 423,91 kB; check:ses 15/0; check:harita 488/0.

## Kuyruk 44c (ızgara boyutu): son özet (yapıştırılabilir)

Dal `wip/k44b`; commit/push yapılmadı.

| İş | Durum | Not |
|---|---|---|
| Izgara A–L × 1–6 | **bitti** | `data/kita-izgara.json` `sutunlar` "ABCDEFGHIJKL", `satirlar` 6; `hucreKonum` veriden okuduğu için kod aynı; yerleşim hücreleri aynı |
| Ejderha Kalesi alanı | **bitti** | `alan: ["K5", "L6"]` (Volkan adası); düğüm hücresi K5 |
| Testler | **bitti** | `src/yerlesim/k44b.test.ts`: L ve 6 geçerli, M ve 7 dışarıda, alan hücreleri geçerli |

Doğrulama: tam test 198 dosya / 1847 test; check:harita 488/0; check:ses 15/0; ana parça 423,91 kB.

## Kuyruk 44b (Liman 12. yerleşim, kıta ızgarası): son özet (yapıştırılabilir)

Dal `wip/k44b`; commit/push yapılmadı. Goliath dosyalarına dokunulmadı. Doğrulama: tam test 198 dosya / 1846 test; check:harita 488/0; check:ses 15/0; ana parça 423,91 kB.

| İş | Durum | Not |
|---|---|---|
| Liman yerleşimi | **bitti** | `data/yerlesim.json` 12. kayıt (kasaba şablonu, insan; dükkân + han, tek harita Liman Meydanı). Batı Kıyısı'ndaki Liman düğümü artık girilebilir. Taverna NPC, Demirci Yakında |
| Liman şehir görünümü | **yer tutucu** | `data/sehir-gorunum.json` 10 bina, tahmini koordinat (`yerTutucu`), görsel yok → eski hub |
| Kıta ızgarası | **bitti** | `data/kita-izgara.json` tek tablo (11 hücre + örnek kasaba), `src/journey/kitaIzgara.ts` |
| İkon boşlukları | **bitti** | Düğüm eksiği yoktu (11/11, Elf/Ejder/Tiefling dahil); ayırt edici simge yoktu → kale ♜, kasaba ⌂, şehir ♛, Liman ⚓. Yarımcık ve Gnom doğru yerleşime bağlı |
| Testler | **bitti** | `src/yerlesim/k44b.test.ts`; sayım 12; iki eski test güncellendi (Liman artık "Yakında" değil; her yerleşimin ırkı veride) |

`npm run sehir-gorunum -- --kuru` uyarıları (çıkış 0): ham klasör yok (`assets-ham/yerlesim`); 12 yerleşimin hepsinde "görsel yok (eski hub)"; Liman dışındaki 10 yerleşimde "düğüm yok" (Beyaz Şehir'in 21 düğümü var); Liman "düğüm koordinatları yer tutucu".

### Karar bekleyenler

1. **Izgara ile Batı Kıyısı sayfası çelişiyor:** ızgarada Liman D3 (Beyaz Şehir C4'ün doğusu ve kuzeyi), sayfada Liman Beyaz Şehir'in batısında ve güneyinde (sayfa görselindeki limanda). Sayfa düğümü taşınmadı.
2. **Bütün kıta haritası ekranı** yok; ızgara şimdilik veri. İleride tek kıta görseli gelirse hücreden koordinat çevrimi `hucreKonum`.
3. Liman'ın gerçek görseli ve düğüm koordinatları (`npm run sehir-gorunum`); Liman'a görev ya da tapınak eklensin mi?

## Kuyruk 44 (yerleşim şehir görünümü): son özet (yapıştırılabilir)

Commit/push yapılmadı. Ekran görüntüsü: `docs/sabah/k44-beyaz-sehir.png` (arka plan geçici yer tutucu: Saray Avlusu harita görseli; gerçek görsel `npm run sehir-gorunum` ile).

| İş | Durum | Not |
|---|---|---|
| Veri + işlev eşlemesi | **bitti** | `data/sehir-gorunum.json`, `src/yerlesim/sehirGorunum.ts`; tablo DECISIONS.md |
| Şehir görünümü ekranı | **bitti** | `src/screens/SehirGorunum.tsx`: en-boy korunur, düğüm 44 px, ad dokununca/üzerine gelince, Yakında soluk + açıklama, çıkış her zaman üst çubukta |
| Eski hub | **korundu** | Hub bölümleri ortak (`HubShop`, `HubInn`, `HubQuests`, `HubTemple`); ayar kapalıyken ya da görsel yoksa aynen |
| Ayar | **bitti** | Ayarlar → "Şehir görünümü" (Game Master, varsayılan açık, kayıt dışı) |
| Görsel betiği | **bitti (senin makinende çalışacak)** | `npm run sehir-gorunum` (`--kuru` rapor); sahte girdiyle denendi |
| 12 yerleşimin görseli/düğümü | **yapılamadı (bu oturumda)** | `assets-ham/yerlesim/` konteynerde yok; Beyaz Şehir düğümleri veride, görseli yok → hepsi şimdilik eski hub |

### Karar bekleyenler

1. **`npm run sehir-gorunum` çalıştır**; çıktıdaki eşlenmeyen grup/dosya uyarılarına bak (Liman yerleşim değil, atlanır). Düğüm adları ASCII ise TR/EN adlar betikte aynı kalır; istersen `data/sehir-gorunum.json`'da düzelt (kimlik değişmez).
2. **"12 yerleşim"**: veride 11 yerleşim var (Beyaz Şehir, Kral, Cüce, Goliath, Ejder, Elf, Yarımcık, Tiefling, Ork, Gnom + örnek kasaba); Liman görseli bir yerleşime bağlı değil. Liman yerleşimi eklensin mi?
3. **Beyaz Şehir Taverna ve Demirci**: şehrin harita zincirinde taverna ve demirci haritası yok → Taverna NPC, Demirci Yakında. Zincire eklenirse bağlanır.
4. **Canlandırma hizmeti** (Şifa evi) motorda yok.

## Kuyruk 43b (denge ve küçük ekler): son özet (yapıştırılabilir)

Commit/push yapılmadı (kullanıcı yapacak); bütün değişiklikler çalışma ağacında.

| Madde | Durum | Not |
|---|---|---|
| 1 Hapishane zinciri | **bitti** | Dış Halka 4 → 3 Guard: %47 → %53. Ek tek kolaylaştırma: İskele'de 1 Guard yerine Bandit → **%57** (Kolay %86). Dış Halka Bandit denemesi etkisiz (%52), geri alındı. Müdür Kulesi zincir listesi aynı |
| 2 Mağara/Orman | **bitti (kısmen)** | Mağara 9 Kolay %34 → %72 (klasik), %76 (karma). Orman 9 Kolay da Troll 2 → 1: %78–81, hedefin biraz üstü. 7/9 bütün satırlar 200 tohumla tabloda (DENGE.md) |
| 3 Divine Intervention düğmesi | **bitti** | Büyü seçeneklerinde "Slotsuz: Divine Intervention (n)"; yalnızca hakkı olan 10+ Cleric'te ve listedeki 1.–5. seviye büyüde. Magic eylemi, slot harcanmaz. TR/EN, replay testi (`src/battle/k43b.test.ts`) |
| 4 Tough/Lucky | **dokunulmadı** | SRD 5.2.1 dışı |
| 5 Volkan | **bitti** | `volkan-ejder` 5. seviye listesi = boss listesi (Wyvern 1, Magmin 2), eşitlik testi; %82 → %61. Beyaz Şehir/Kral Kalesi listeleri yalnızca `sim-boss.json`'da |

| Ölçüm (200 tohum) | Önce | Sonra |
|---|---|---|
| Hapishane zinciri Normal | 47% | 57% |
| Hapishane zinciri Kolay | 72% | 86% |
| Mağara 9 Kolay (klasik / karma / ateş) | 34 / 61 / 85% | 72 / 76 / 94% |
| Orman 9 Kolay (klasik / karma / ateş) | 54 / 47 / 80% | 78 / 81 / 95% |
| Volkan 5. seviye | 82% | 61% |

### Karar bekleyenler

1. **Divine Intervention yenilenmesi:** istekte "2d4 tam dinlenme" yazıyordu; SRD 5.2.1'de 10. seviye özelliği bir uzun dinlenmede yenilenir (2d4 Long Rest yalnızca 20. seviye Greater Divine Intervention ile Wish seçilince). SRD'ye göre uzun dinlenme bırakıldı.
2. **Orman 9 Kolay** tek Troll ile %78–81 (hedef 70–85'in içinde, görevdeki 60–75'in üstü); istenirse bir Dire Wolf eklenebilir.
3. **Bandit İskele ortamında:** ortam testi için `monster-ortamlari.json`'da Bandit'e `hapishane-iskele` eklendi (kaçakçı); canavar verisi aynı.
4. Arayüz değişikliğinin (Divine Intervention düğmesi) ekran görüntüsü alınmadı.

## Kuyruk 43 (boss ve savaş motoru): son özet (yapıştırılabilir)

| Madde | Durum | Commit | Not |
|---|---|---|---|
| 1 Legendary Resistance + Commanding Presence | **bitti** | 50b14bd | LR SRD metninden (günde N), başarısız save'i başarıya çevirir; yapay zekâ başarısız save'de kullanır, turda en çok bir (`lrLock`). Boss kartında sayaç. Commanding Presence (Kırmızı Ejderha, 2 hedef, WIS save, Grovel) |
| 2 Pounce | **bitti** | 50b14bd | Yarım hızla hareket + saldırı (`halfMove`); yapay zekâ en yakın hedefe yarım hız içinde yaklaşır |
| 3 multiHex kalanları | **bitti (kısmen)** | (bu commit) | Otomatik yerleşim, alan/zemin etkileri, itme, görüş, YZ sırası, Gargantuan yalnızca 21×11+; Game Master'da "deneysel" anahtar. Kalan: atlama/ışınlanma sığma, taban gölgesi |
| 4 Yapay zekâ | **bitti** | 52f790d | Metamagic: Twinned (slot kazancı ya da ikinci hedef), Quickened (eylem harcanmışken). Thirsting Blade motorda zaten sınırlı (test). Cutting Words değişmedi (zaten SRD sırası) |
| 5 Savaşta eşya | **bitti** | b4abdee | İksirler bonus eylem, kendine/komşu dosta; envanter azalır; kayıt sürümü 22, replay testi |
| 6 Boss dengesi | **bitti** | 52f790d | 200 tohum, 8/8 satır hedef aralıkta (tablo aşağıda) |

| Boss | Seviye | Normal | Kolay |
|---|---|---|---|
| Beyaz Şehir — Saray Avlusu | 5 | 64% (önce 100%) | 84% (önce 100%) |
| Kral Kalesi — Taht Salonu | 5 | 55% (100%) | 72% (100%) |
| Hapishane — Müdür Kulesi | 3 | 58% (100%) | 80% (100%) |
| Volkan — uyuyan Young Red Dragon | 5 | 61% (82%) | 82% (100%) |

### Karar bekleyenler

1. **Boss listeleri oyunda nerede?** Beyaz Şehir ve Kral Kalesi yerleşimleri savaşsız hub; boss düğümü eklenince `data/sim-boss.json` listeleri kullanılabilir. Müdür Kulesi'nin Serüven zincirindeki listesi değişmedi (zincir zaten %48): boss listesi zincire geçerse zincir düşer.
2. **İksir envanteri:** savaşta her iksir bir adet karakter sayfasından; Serüven'in ortak iksir sayacı savaşa taşınmıyor.
3. **multiHex Serüven'de:** bayrak yalnızca Game Master kurulumunda; Serüven/yolculukta açılsın mı?

## Kuyruk 42 (geçmiş çeşitlendirme): son özet (yapıştırılabilir)

| Madde | Durum | Not |
|---|---|---|
| 8 özgün geçmiş | **bitti** | Madenci, Çiftçi, Kervan Tüccarı, Kıyı Tayfası, Gezgin Ozan, Şifacı Çırağı, Avcı İzci, Beyaz Şehir Soylusu; SRD'nin 4'ü aynen. 18 beceri kapsanıyor. |
| Seçici | **bitti** | Kaydırmalı ızgara + SRD/özgün etiketi; 390 px'te taşma yok (`docs/sabah/k42-gecmis-390.png`). |
| Testler | **bitti** | `src/rules/k42.test.ts`: kural yapısı, beceri kapsamı, ASI, eski kayıt, 288 kombinasyon duman (12 geçmiş × 12 sınıf × 2 seviye); `g1.test` 12 × 12 ekran duman testi. |

### Karar bekleyenler

1. **Tough / Lucky:** SRD 5.2.1 köken feat'i değil; istenirse SRD dışı ev kuralı feat'i olarak eklenebilir.
2. **Alet yetkinliği** hâlâ yalnızca metin (SRD geçmişlerindeki gibi); alet kontrolleri oyunda yok.

## Kuyruk 41b (Aşama 2 kalanları + K41 karar maddeleri): son özet (yapıştırılabilir)

| Madde | Durum | Commit | Not |
|---|---|---|---|
| 1 srd:buyu birleştirme | **bitti** | 1082f7c | Elle yazılmış upcast (zar, `durationBySlot`, `bonusBySlot`…) ve ritüel/uzun döküm süresi korunur; yalnızca eksik upcast doldurulur. 5 test. |
| 2 bekleyen büyüler | **bitti** | b1684cd | Yaklaşık uygulanan 7: Death Ward, Guardian of Faith, Faithful Hound, Mislead, Contagion, Giant Insect, Animate Objects. 12'si menüde gri + "Yakında". 4–5. seviye: tam 7, kısmi 26, savaş dışı 27, yok 12. |
| 3 Aşama 2 özellikleri | **bitti (kısmen)** | 8ff5303 | Divine Intervention kısmen (slot bitince bir kez slotsuz). Spell Mastery, Signature Spells, Overchannel, Mystic Arcanum: seviye 11+ (sınır 10), gri + neden. |
| 4 yenilenme + tur sınırı | **bitti** | 17789ba, 943cf5e | Yapay zekâ Trol'ü ateş/asitle bitirir; 6+ seviyede sim 30 tur. Beraberlik: karma 9 Mağara z47 → z18, Orman z26 → z5; 7. seviyede neredeyse yok. |
| 5 Kale Baskını gizli | **bitti** | b4e74a9 | `ustSeviyeGizli` (seçici + Serüven düğümü). Kale Baskını zaten gizli ve Serüven'de yoktu; bayrak genel. |
| 6 üst seviye arayüzü | **bitti** | 943cf5e | Eksik açıklama yok; 390 px'te iki taşma (yan el `select`, ızgara öğeleri) CSS ile düzeldi. Görüntü `docs/sabah/k41b-donanim-390.png`. |
| 7 K36 açıkları | **bitti** | e351da5 | Mahkûm turuncu tonu (emanet + tasma), "Dikkat dağıt" eylemi, çıkış/başarısızlıkta emanet + tasma iadesi, Dış Halka kayalık çukuru (1d6 + tur kaybı). |

### Yakında kalan 12 büyü (verim sırası: kazanç yüksek/maliyet düşük olan önce)

1. Wall of Stone, Wall of Force — geçilmez duvar (yeni zemin/engel katmanı; Wind Wall alanı temel olabilir)
2. Banishment — savaştan geçici çıkış (sıra ve hedef dışı bırakma)
3. Antilife Shell — hareket engelleyen aura
4. Conjure Elemental — dokunulamaz ruh + tek tutsak
5. Arcane Hand — bonus eylemli dört seçenek (Flaming Sphere sahibi-bonus yolu genişler)
6. Resilient Sphere — hedeflenemez, geçilmez küre
7. Telekinesis — sürekli taşıma
8. Dominate Beast / Dominate Person — taraf değiştirme
9. Polymorph — stat bloğu takası
10. Tree Stride — ağaç nesnesi bağlantısı

### Karar bekleyenler

1. **Partiler arası güç farkı (K41'den sürüyor):** karma parti 9. seviyede Normal %41, ates/klasik %50–86. Seçenekler K41 maddesindeki gibi.
2. **9. seviye klasik Mağara Kolay %34:** 30 turda beraberlikler yenilgiye döndü (drider + iki trol). Kolay listesi hafifletilsin mi?
3. **Ates 7. seviye Kolay %95:** ortak liste ayarı karmayı düşürüyor; aynı karar.
4. **Divine Intervention seçimi:** şimdi yalnızca slot bitince; ayrı "Divine Intervention ile yap" düğmesi istenir mi?
5. **Seviye 11+ özellikler:** seviye sınırı 10 kaldıkça çalışmıyor; sınır kalkarsa seçim arayüzleri gerekir.
6. **Emanet kuralı değişti:** çıkışta/başarısızlıkta emanet ve büyüler (tasma) geri; tapınak tasma hizmeti artık yalnızca başka yoldan takılan tasma için. Eski "emanet kaybolur" sertliği istenirse anahtar eklenebilir.
7. **Dikkat dağıt** yapay zekâ kullanmaz; menüde yalnızca uyuyan/habersiz grup ya da gizli parti üyesi olan haritalarda.
8. **Hapishane zinciri %48** (önce %62, hedef 55–65): kayalık çukur halkadaki yolu uzattı. Öneri: Dış Halka'da 4 Guard → 3.

## Kuyruk devamı (K37 → K41): son özet (yapıştırılabilir)

| Görev | Durum | Commit | Not |
|---|---|---|---|
| K37 ırk yerleşimleri | **bitti** | a078438 | Sekiz kopya yerleşim (Cüce, Elf, Yarımcık, Ork, Gnom, Goliath, Ejderha Doğumlu, Tiefling) yurt kıta sayfalarında düğüm. |
| K38 seviye 6–10 altyapısı | **bitti** | f3935c8 | "Üst seviye (6–10)" anahtarı (Ayarlar + Serüven `ustSeviye`), SRD 5.2.1 tabloları denetlendi, XP bütçesi `data/butce.json`, `docs/A2-BUTCE.md`. Tam test 186 / 1776 yeşil. |
| K39 6–10 sınıf özellikleri | **bitti** | b94800e | `docs/A2-OZELLIK-DENETIMI.md`: çalışır 19, kısmi 5, planlı 3, hikâye 1, çalışmıyor 14; her sınıfta en az bir çalışan özellik. |
| K40 4.–5. seviye büyüler | **bitti** | 0d7f64b | 72 SRD büyüsü: tam 7, kısmi 19, savaş dışı 27, çalışmıyor 19 (menüde gri). `data/spells-45.json` tembel; ana parça 417,7 kB. |
| K41 üst seviye denge | **bitti (hedef kısmen)** | 27e6ca1, 7b4f27c, 9ef9f58 + son | 3 parti × 7/9 × Normal/Kolay × 4 senaryo, 100 tohum. Ortalama Normal %70/%67 (hedef 45–65), Kolay %84/%82 (hedefte). Tablo DENGE.md. |
| Ek: Hapishane Dış Halka görseli | **bitti** | 99da651 | Kullanıcının yeni görseli (çember tam), zemin yeniden hizalandı; Dış Halka %83 (önce %81). |

**Doğrulama (K41 sonu):** tam test 188 dosya / 1788 test yeşil; typecheck, build; ana parça **417,66 kB**; check:ses 15/0; check:harita (K40'ta 488 kontrol, değişen Dış Halka 4/0). Üst seviye kapalı → seviye 3 hızlı regresyon (Çöl, Kale Baskını, Mağara, Orman) K40 öncesiyle birebir. wip dalı yok.

### Karar bekleyenler

1. **Partiler arası güç farkı (K41):** ates (Fighter/Sorcerer/Ranger/Cleric) ve klasik 7–9'da Normal %75–84, karma (Paladin/Barbarian/Bard/Druid) %47–50. Ortak düşman listesi ikisini birden hedefe sokamıyor. Seçenekler: (a) hedefi parti ortalamasıyla değerlendirmek (şu an Normal %67–70), (b) karma partinin seçimlerini güçlendirmek (büyüler, alt sınıf), (c) Normal listeleri bir kademe daha güçlendirip karmayı %35–40'a razı olmak.
2. **20 tur sınırı beraberlikleri:** Mağara/Orman'da trol ve drider rejenerasyonu (9. seviye karma Mağara 47 beraberlik). Yapay zekânın rejenerasyonu ateş/asitle kesmesi ya da üst seviyede tur sınırının 30'a çıkması istenir mi?
3. **Kale üst seviyede hep kolay** (ates %100): asker listeleri çoğaltılmalı mı, yoksa Kale yalnızca 1–5 senaryosu mu kalsın?
4. **`npm run srd:buyu` kayıplı (K40):** eşitleme elle yazılmış upcast'leri (Flame Strike) ve `durationBySlot`'u eziyor; çalıştırılmadı. Betik birleştirme yapacak şekilde düzeltilsin mi?
5. **"Karar bekliyor" 10 büyü (K40):** Giant Insect, Death Ward, Faithful Hound, Polymorph, Guardian of Faith, Animate Objects, Antilife Shell, Arcane Hand, Conjure Elemental, Tree Stride — her biri için yaklaşık mı, yeni sistem mi?
6. **Ölçülmeyen sınıflar:** Warlock, Monk ve diğer sınıflar 7/9 partilerinde yok (üç temsilci parti); Warlock 7/9 yakarışları sim verisinde seçilmedi.
7. **K36 maddeleri** (aşağıda) hâlâ açık; Dış Halka'nın çukuru yeni görselde de kayalık boşluk, kuralda derin su.

## Kuyruk 36 (Hapishane Adası): son özet (yapıştırılabilir)

| Madde | Durum | Not |
|---|---|---|
| M0 denetim | **bitti** | DECISIONS.md: jeton tek parça (kıyafet = Keşiş jetonu + turuncu hale), kilit/taşıma/alarm/hedef/derin su vardı; doğaçlama silah, anahtar, öldürmeyen 0 HP yoktu. |
| M1 dört harita | **bitti** | `hapishane-iskele`, `-dis-halka`, `-hucre-platformu`, `-mudur-kulesi`; 21×11, tek loş varyant; zemin gelen görsellerden okundu. |
| M2 ada sayfası | **bitti** | `hapishane-adasi` (gizli), 4 düğüm, kapı geçişleri; kaçış → Batı Kıyısı Liman, `kacis-tamam`; kıta görseli işlendi. |
| M3 Büyük suç | **bitti** | Beyaz Şehir hub'ı: 3 suç, ön savaş + baskın; kaybet / Teslim ol → ada. |
| M4 mahkûm durumu | **bitti** | Emanet + sandık iadesi, tasma (+ anahtar), doğaçlama silahlar, "Hapishane kuralları" anahtarı. |
| M5 hedef/alarm/perdeler | **bitti (kısmi)** | VEYA hedefleri, kilitli hücre + anahtar, alarm takviyesi, mahkûm ve hücre arkadaşı NPC. Dikkat dağıtma (nesne at) yok. |
| M6 kostüm | **bitti (kısmi)** | Keşiş jetonu + turuncu hale; gerçek elbise boyası yok (kıyafet maskesi gerekir). |
| M7 başarısızlık | **bitti** | Beyaz Şehir hub'ı, eşyasız, tasma kalır; tapınak 50 altın ya da hizmet. |
| M8 denge + test | **bitti** | Normal zincir %62, Kolay %89 (+4); `src/journey/hapishane.test.ts` 12 test. Kayıt sürümü 21. |

**Sim/regresyon:** kural sürümü 11 aynı; hızlı regresyon (Çöl, Kale Baskını, Mağara, Orman) birebir aynı. **Doğrulama:** ilgili testler 159 dosya / 1545 test yeşil; ana parça **417,0 kB**.

### Karar bekleyenler

1. **Kapı yerleri** görsellere göre: iskele kapısı dış halkanın güney kapısı (görevde "güneydoğu kule"); dış halkanın çukuru görselde kayalık uçurum, kuralda derin su.
2. **Dikkat dağıtma (nesne at)** yeni eylem ister; şimdilik yok.
3. **Mahkûm kıyafeti**: gerçek turuncu elbise için jeton başına kıyafet maskesi gerekir.
4. **Kaçışta iade edilmemiş emanet kaybolur** (ekipman döner). Daha yumuşak kural istenir mi?
5. **Kolay %89** (hedef 75–85): istenirse Kolay'da alarm takviyesi kapatılır.

## Kuyruk 35 (yerleşim tamamlama + Serüven test anahtarı): son özet (yapıştırılabilir)

| Madde | Durum | Not |
|---|---|---|
| M1 kasaba seti | **bitti** | `kasaba-demirci-tapinak` (gündüz + gece), `kasaba-lagim` (karanlık; kanal/havuz derin su zorlu, iki köprü), 21×11. |
| M2 kasaba zinciri | **bitti** | Meydan → taverna / han / demirci-tapınak / lağım ve geri; kale avlusundan isteğe bağlı zindan dalı (Dungeon meşaleli), geri dönüş. |
| M3 görünümler | **bitti** | 9 ırk görünümü + sahiplik veride; filtre savaş harita görselinde (ızgara/jeton etkilenmez); Ayarlar + savaş menüsünde anahtar; 8 ırk kopyası yalnızca JSON. |
| M4 Savaşları atla | **bitti** | Serüven "Test" bölümünde, varsayılan kapalı; "Savaşı kazanılmış say", XP/ödül normal, kayıtta "atlandı". |
| M5 Celestial | **bitti** | Batı Kıyısı / Beyaz Şehir. |
| M6 test ve belgeler | **bitti** | `src/yerlesim/k35.test.ts` (9 test); TASARIM, DECISIONS, CLAUDE.md. |

**Düzeltme:** veride verilen parti başlangıcı (yerleşim varışı, sefer `partyStart`) haritanın oyuncu bölgesi dışında reddediliyordu; artık Game Master bağlamıyla yerleşir, kapı altıgenine kimse konmaz.

**Sim/regresyon:** kural ve kayıt sürümü aynı (11, v20). Hızlı regresyon (Çöl, Kale, Mağara, Orman; 10 tohum) ve Volkan sefer zinciri (8 tohum) K35 öncesiyle birebir aynı.

**Doğrulama:** tam test **183 dosya / 1754 test yeşil**; ana parça **414,5 kB** (≤ 440); check:harita **464/0** (30 dk oturum sınırı yüzünden iki parçada: 392 + kalan 8 harita 72), check:ses **15/0** (commit 822e036). Bu ortamda Playwright'ın Chromium'u `PW_CHROMIUM=<chromium_headless_shell>/headless_shell` ile.

### Karar bekleyenler

1. **Irk kopyaları** kıta düğümüne bağlı değil (yalnızca tanım). Hangi sayfada hangi ırk yerleşimi açılsın?
2. **Beyaz Şehir lağımı** `dungeon` `mesale` kaldı (gerekçe DECISIONS.md); ayrı şehir lağımı haritası istenir mi?
3. **Filtre tonları** CSS ile tahmini; görsel inceleme sonrası değerler `data/yerlesim.json` `gorunumler`'de ayarlanabilir.
4. **Varış altıgenleri** çoğu kapıda 4; 5–6 kişilik partide kalanlar haritanın parti bölgesinden başlar (kapıya değil).

## Kuyruk 34b (yerleşim sistemi + ırka göre başlangıç): son özet (yapıştırılabilir)

| Madde | Durum | Not |
|---|---|---|
| M1 veri modeli | **bitti** | `data/yerlesim.json`: kale/kasaba/şehir; `kral-kalesi`, `beyaz-sehir`, `kasaba-ornek`. |
| M2 kapı geçişi | **bitti** | Kapı altıgenine yürüyünce sonraki harita; durum korunur; yalnızca keşifte; anahtar `yerlesimKapi`. |
| M3 hub | **bitti** | Dükkân (sabit fiyat), han (uzun dinlenme), 2 görev şablonu, haritalar. `docs/sabah/k34b-hub-bati-kiyisi.png` |
| M4 Serüven bağlantısı | **bitti** | Batı Kıyısı'nda Kral Kalesi ve Beyaz Şehir hub açar; Liman "Yakında". |
| M5 görünümler | **kısmi** | `insan` + `test-cuce` (CSS filtre); yalnızca hub başlığında, savaş haritasında yok. |
| M6 test | **bitti** | Zincir ileri-geri, hub, anahtarlar kapalı, veri geçerliliği (`src/yerlesim/yerlesim.test.ts`). |
| M7 ırka göre başlangıç | **bitti** | 9 tür; anahtar kapalı ya da yurtsuz tür → Buzul; yurttan başlayınca sayfa geçişleri iki yönde. |

**Sim/regresyon:** savaş motoru değişmedi; hızlı regresyon (Çöl, Kale, Mağara, Orman, Maden Ocağı, Heykel Gölü; 10 tohum) K34b öncesiyle birebir aynı.

**Doğrulama:** tam test (sonda bir kez) **182 dosya / 1745 test yeşil**; ana parça **413,3 kB** (≤ 440; yerleşim kodu ve verisi Serüven parçasında, 47 kB); check:harita **460/0**, check:ses **15/0** (commit bfb5fb9).

### Karar bekleyenler

1. **"Gir" düğmesi** ayrı değil: kapı altıgenine varmak yeterli (keşif çıkışı). Düğme istenir mi?
2. **Dükkân ürünleri** (iksir dışı) savaşta kullanılamıyor; envanter sistemi ayrı iş.
3. **Görünüm filtresi** savaş haritasına uygulanmadı.
4. **Sayfa sırası:** yurttan başlayınca bütün sayfa çıkışları açık (boss/portal/bağlantı koşulları aynı). Daha sıkı bir kural (yalnızca komşu sayfa) istenir mi?
5. **Celestial** için yurt yok (Buzul'dan başlar).
6. **Lağım** için `dungeon`/`mesale` seçildi.

## Kuyruk 34a (yerleşim haritaları): son özet (yapıştırılabilir)

Girdi tam (11/11 görsel). Kayıt v20 ve mevcut harita kimlikleri aynı.

| Madde | Durum | Not |
|---|---|---|
| M0 ana parçada yer | **bitti** | TR savaş metinleri (log, battle, hints, view) tembel `strings.tr2.ts`; 438,9 → 409,8 kB; haritalarla birlikte **412,7 kB**. Sim betikleri tembel metni yükler. |
| Kale Önü `kale-onu` | **bitti** | 21×11, gündüz+gece; hendek suyu zorlu (`w`), taş köprü ve kapı ana yol. |
| Kale Avlusu `kale-ic-avlu` | **bitti** | 21×11, gündüz+gece; donjon kapısı `donjon-kapi` nesnesi (K34b). Kimlik `kale-avlu` geniş haritada olduğu için `kale-ic-avlu` (dosya adı `kale-avlu`). |
| Taht Salonu `kale-taht-salonu` | **bitti** | 15×7, tek iç mekân; kürsü yükseklik 1, sütunlar geçilmez, güney çift kapı çıkış. |
| Kasaba Hanı `kasaba-han` | **bitti** | 21×11, gündüz+gece; han/ahır geçilmez, çit zorlu, kuyu geçilmez, araba/yalak/varil siper; güney kapı. |
| Beyaz Şehir Kapısı `beyaz-sehir-dis-kapi` | **bitti** | 21×11, gündüz+gece; kuru hendek zorlu (`t`), köprü ve kapı ana yol; çadır/kazık/araba siper. |
| Saray Avlusu `beyaz-sehir-saray-avlusu` | **bitti** | 21×11, gündüz+gece; havuz sığ su zorlu (`n`), çeşme/heykeller geçilmez; güney kemerli kapı. |

Seçicide yeni "Yerleşimler" grubu; ses eşlemesi (Kale ortamı / şehir meydanı / zindan); Gemini referans önizlemeleri; sim senaryoları `k34-*` 1. ve 5. seviyede 20'şer tohum: çökme/NaN yok (hepsi %100 kazanma; düşman listeleri hafif, denge K34b'ye).

**Regresyon:** Çöl, Kale, Mağara, Orman, Maden Ocağı, Heykel Gölü (10 tohum) M0 öncesiyle birebir aynı.

**Doğrulama:** typecheck ve ilgili testler; tam test (sonda bir kez) **181 dosya / 1738 test yeşil**; ana parça **412,7 kB** (≤ 440; TR savaş metinleri 29,3 kB tembel parça); check:harita **460/0** (11 yeni varyant dahil), check:ses **15/0** (commit 5b116cc).

### Karar bekleyenler

1. **`kale-avlu` kimlik çakışması:** yeni avlu `kale-ic-avlu` oldu; K34b'de Serüven bu kimliği kullanmalı.
2. **Hendekler:** Kale Önü su hendeği ve Beyaz Şehir kuru hendeği "zorlu" seçildi (geçilmez değil); kale klasik haritasındaki gibi ağır zırhta batma kuralı eklenmedi.
3. **Saray havuzu** sığ su (zorlu); çeşme geçilmez.
4. **Yerleşim düşman listeleri** (muhafız, haydut, kabadayı, izci, şövalye, kıdemli savaşçı) yer tutucu; denge yapılmadı.
5. **Taht salonu** görseli 2546×1438; harita oranına ortadan kırpıldı (üstten 8 px).

## Kuyruk 33 (Batı Kıyısı + boss paketi): son özet (yapıştırılabilir)

Ön koşul tamam: `harita/kita/kita-bati.jpg` ve `public/kita/kita-bati.webp` (2752×1536) depoda. Kayıt v20 ve harita kimlikleri aynı; kural sürümü 10 → 11 (yalnızca yeni savaşlar).

| Madde | Durum | Not |
|---|---|---|
| M1 Batı Kıyısı sayfası | **bitti** | Çöl → Batı Kıyısı → Derinlikler; 5 düğüm (giriş, Kral Kalesi, Beyaz Şehir, Liman, Derinlikler girişi); yerleşimler "Yakında", savaşsız, yolu kapatmaz; Serbest gezinti sayfa sırasını da aşar. `docs/sabah/k33-seruven-bati-kiyisi.png` |
| M2 Boss paketi | **bitti (kısmi ayrıntılar)** | Efsanevi eylemler (SRD Adult/Ancient Red; yuvadaki genç ejderhaya ev kuralı), in olayı lav püskürmesi, uçan boss yapay zekâsı, savaş ekranında boss kartı; üç Game Master anahtarı. `docs/BATI-KIYISI-BOSS.md` |
| M3 Dağ balistası / köprü | **atlandı** | Zaman. |

**Sim:** hızlı regresyon (Çöl, Kale, Mağara, Orman, Maden Ocağı, Heykel Gölü + iki Volkan ejderha senaryosu; 10 tohum) yeni kurallar kapalıyken K33 öncesiyle birebir aynı; açıkken yalnızca ejderha senaryoları değişiyor. Boss savaşı 200 tohum × 3 senaryo, açık ve kapalı (1200 savaş): çökme/NaN yok; kazanma oranı açık/kapalı Adult %79/%79, Ancient %79/%79, Young (uyanma şanslı) %80/%82 (ejderha çoğu savaşta uyumadığı için etki küçük).

**Doğrulama:** typecheck ve ilgili testler her adımda; tam test (sonda bir kez) **181 dosya / 1737 test yeşil**; ana parça **438,94 kB** (≤ 440; boss kodu savaş motoru parçasında, Batı Kıyısı verisi Serüven parçasında 31,4 kB); check:harita **416/0**, check:ses **15/0** (commit 178e813).

### Karar bekleyenler

1. **Efsanevi eylem seçimi** oyuncuya/Game Master'a sorulmuyor; motor kural tabanlı seçiyor (ışın önce, sonra Pounce). Game Master'ın elle seçmesi istenir mi?
2. **Genç ejderhaya efsanevi eylem** (Wyrmling/Young, SRD'de yok) ev kuralı; Serüven boss'u bu yüzden güçlendi. Kapalı başlasın mı?
3. **Pounce hareketi**, Commanding Presence, Legendary Resistance, "in'de 4 kullanım" yok.
4. **İn olayı** lav zemini yerine bir tur alev yüzeyi (lav zemini ölümcül düşme kuralını tetiklerdi).
5. **Ana parça** 438,9 kB: yeni TR metinleri ana parçada (tüm TR metinleri gibi); sınıra 1,1 kB kaldı, sonraki kuyruklarda metinlerin bir kısmı tembel parçaya alınmalı.
6. **M3** (balista, köprü ağırlık çökmesi) sıradaki kuyruğa.

## Kuyruk 32 (Serüven tamamlama): son özet (yapıştırılabilir)

Kıta resimleri bu kuyrukta geldi (7 webp güncel; `npm run kita` yeniden üretince değişiklik yok). Kayıt v20 ve harita kimlikleri aynı; mevcut düğüm koordinatlarına dokunulmadı (yalnızca Volkan ve yeni düğümler).

| Madde | Durum | Not |
|---|---|---|
| M1 Volkan koordinatları | **bitti** | Görevdeki 6 koordinat; giriş 0,97/0,27, çıkış 0,88/0,86. `docs/sabah/k32-seruven-volkan.png` |
| M2 Yeraltı nehri | **bitti** | Vaha ↔ Mielikki Gölü bağlantısı (başta gizli; DC 13 Hayatta Kalma/Doğa, başarısızsa uzun dinlenmeden sonra; "Yeraltı nehrini aç" anahtarı), su damlası simgeleri, yürünür koridor `yeralti-nehri` (21×11, gece yok), çıkışta karşı düğüm, "Koridor pususu" (kapalı; SRD Giant Frog/Crocodile), Orman→Çöl Batık Kale'ye dek kapalı ("Serbest gezinti" açar). check:harita listesinde. |
| M3 Mağaraya gir | **bitti** | Mielikki kartında, şelale geçidi bulununca (keşif bayrağı); Heykel Mağarası isteğe bağlı alt düğüm. |
| M4 Seviye atla | **bitti** | XP eşiği geçilince parti çubuğunda; yalnızca Serüven kuralları paneli açıkken (Game Master); anahtar "Serüven seviye atlama" (açık). |
| M5 Derinlikler dinlenmesi | **bitti** | Maden Ocağı ile Mezar arası, 0,44/0,27; bir uzun dinlenme. |
| M6 Balista / köprü çökmesi | **atlandı** | Zaman yetmedi; tasarım DECISIONS'ta (kural sürümü 11). |
| M7 Derinlikler sayfası | **bitti** | Sayfa oranı veriden (`boyut`), boşluk yok, düğümler yerinde. `docs/sabah/k32-seruven-derinlikler.png` |

**Kazanma oranı değişimi:** yok. Hızlı regresyon (Çöl, Kale, Mağara, Orman, Mağara Karakolu, Heykel Gölü; 10 tohum) K32 öncesiyle birebir aynı. Yeni senaryo `k32-yeralti-nehri` (pusu) 1/3/5. seviyede %100 (20 tohum; hafif pusu, bilerek).

**Doğrulama:** typecheck ve ilgili testler her adımda; tam test (sonda bir kez) **179 dosya / 1728 test yeşil**; ana parça **438,5 kB** (≤ 440; Serüven ayrı parça). check:harita **416/0** (yeni koridor haritası dahil), check:ses **15/0** (commit 93cae1e üzerinde).

### Karar bekleyenler

1. **M6** (Geçit Karakolu kapı kolu + balista, Uçurum Köprüsü ağırlık çökmesi) yapılmadı; sıradaki kuyruğa.
2. **Seviye atlamada seçimler:** parti seviyesi artar ama ASI/feat, alt sınıf ve büyü seçimleri oluşturucuda elle yapılmalı; Serüven içinde seçim ekranı istenir mi?
3. **Yeraltı nehri sınavı** partinin en iyi becerisiyle tek zar (yardım/avantaj yok); zar Game Master'ın zar moduna bağlı değil (otomatik).
4. **Pusu düşmanları** hafif (1–2 kurbağa/timsah); daha güçlü bir koridor istenirse `sim-senaryolar.json` `k32-yeralti-nehri`.
5. **Koridor gece varyantı** yok (görev gereği); yeraltı olduğu için `karanlik` varyant eklenebilir.

## Kuyruk 31 (Serüven ekranı): son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). **Kıta resimleri bu dalda yok:** `git pull` yeni commit getirmedi, `harita/kita/` mevcut değil (kullanıcının push'u başka dala gitmiş olabilir). Ekran resimsiz yedek zeminle çalışıyor; resimler `harita/kita/` altına gelince `npm run kita` webp'e çevirir. Kayıt v20 ve harita kimlikleri aynı.

| Madde | Durum | Not |
|---|---|---|
| 1. Kıta sayfaları | **kısmi** | 7 sayfa veride; webp dönüştürücü hazır (`npm run kita`), resimler yok → yedek zemin. |
| 2. Düğüm verisi | **bitti** | `data/seruven.json`: 6 kıta sayfası + Volkan Adası, görevdeki koordinatlar; her düğüm mevcut harita/senaryoya ya da sefer düğümüne bağlı (eksik/gizlenen düğüm yok). 6 harita için yeni sim senaryosu (k29-*). "Av Mevsimi" haritası yok (Kemik Açıklığı tek). |
| 3. Ekran | **bitti** | Ana menüde Serüven; sayfa adı, sayfa sayacı, altın/iksir, düğümler (kilitli/açık/tamam/güçlü), yollar, giriş/çıkış okları, portal, parti işareti (yürüme animasyonu), bilgi kartı (Gir/Al/İncele, gündüz/gece), parti çubuğu, sayfa geçişi, kıta sonu. Savaş sonrası Serüven'e dönüş; bozgunda düğüm açık kalır. |
| Keşfe devam | **bitti (yürüyüş)** | Bitmiş savaşta serbest yürüyüş, çıkış altıgenine varınca dönüş. Keşifte saldırı/nesne yok. |
| 4. Kayıt | **bitti** | Yolculuk dosyasında isteğe bağlı `seruven` alanı; eski kayıtlar Serüven'siz açılır. |
| 5. Serüven kuralları | **bitti** | Keşfe devam, yürüme animasyonu, otomatik gündüz, serbest açılış, bozgunda yeniden dene; kayıtta. |
| 6. Düğüm aracı | **bitti** | `#dugum` ile koordinat gösterimi + kopyala; `npm run seruven-dugum`. |
| 7. Test | **bitti** | Her sayfa çizilir, her düğümden savaş kurulur (gece dahil), sayfa geçişleri, kayıt/yükleme, eski kayıt, anahtarlar, keşif yürüyüşü + replay. Ekran görüntüleri `docs/sabah/k31-seruven-{buzul,orman,bataklik,volkan}.png` (yedek zeminle). |

**Kazanma oranı değişimi:** yok. Hızlı regresyon (Çöl, Kale, Mağara, Orman, Maden Ocağı; 10 tohum) önceki commit'le birebir aynı.

**Doğrulama:** typecheck ve ilgili testler her adımda; tam test (sonda bir kez) **178 dosya / 1720 test yeşil**; ana parça **437,7 kB** (≤ 440; Serüven ekranı ayrı parça 23,6 kB). check:harita **412/0**, check:ses **15/0** (son commit üzerinde).

### Karar bekleyenler

1. **Kıta resimleri:** `harita/kita/` bu dala gelmedi; doğru dala push edilince `npm run kita` ve koordinat ince ayarı (`#dugum`).
2. **Irk yurdu başlangıcı** yok (herkes Buzul girişinden başlar); batı kıyısı sayfası yok (Çöl'den doğrudan Derinliklere).
3. **Heykel Mağarası:** keşif bayrağı Serüven'e yazılıyor ama mağaraya Serüven'den giriş düğümü yok (Mielikki Gölü kartında "Mağaraya gir" eklensin mi?).
4. **Seviye atlama** Serüven'de yok (XP birikiyor); kilometre taşı mı (sayfa sonu) XP mi?
5. **Av Mevsimi** adlı harita yok; Kemik Açıklığı düğümü tek harita.
6. **Keşfe devam** yalnızca yürüyüş (saldırı, büyü, nesne, gizli nesne aramaları yok); çıkış = parti başlangıç altıgenleri.
7. **Derinliklerin dinlenme düğümü** Serüven'e konmadı; Serüven'de dinlenme yalnızca bozgun anahtarıyla.

## Kuyruk 30 (küçük düzeltmeler D1–D4): son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). Kuyruk 29 bittikten sonra başladı. Kayıt sürümü (20) ve harita kimlikleri aynı; kural sürümü 9 → **10**; üç yeni Game Master anahtarı (varsayılan açık, kayıtta saklı).

| Madde | Commit | Durum | Not |
|---|---|---|---|
| D1 gizli nesneler | `0e29c3c` | **bitti** | Bulunmamış gizli nesne oyuncuya çizilmez, adı bilgi kutusunda/gizlenme satırında yazmaz, eylem menüsünde yok, oyuncu komutu reddedilir. Komşuya girince ya da pasif Algıyla (DC 12, 3 altıgen) bulunur, uçan da bulur; keşif bayrağı. Game Master görünümünde soluk, dokununca açığa çıkar. Gizlenen: Mielikki Gölü heykel gözü ve geçit sandığı (diğerleri savaş nesnesi; liste DECISIONS.md). Anahtar "Gizli nesneleri oyunculardan sakla". |
| D2 suda yüzey | `8fe727e` | **bitti** | Suda gres/yağ her tur yarıya iner (kıyıya yakın önce, en az 1), 2–3 turda gider; suya düşen alev bir sonraki tur başında söner; kara aynı. Anahtar "Suda yüzey etkileri azalsın". |
| D3 serbest altıgen | `9beba07` | **bitti (eşyasız)** | Ateş büyüsü menzil/görüşteki her altıgene (boş zeminde söner, isabet zarı yok); alan nişanında geçerli/soluk altıgenler (alan büyüleri zaten her noktaya atılıyordu). Gres → ateş zinciri test edildi. Atılabilir eşya komutu oyunda yok. Anahtar "Alan/atma etkileri her altıgene atılabilir". |
| D4 Paladin büyü ekranı | `5c63357` | **düzeltildi** | Cantrip 0/0 doğruydu; Blessed Warrior cantrip'leri ekranda görünüyordu ama sayaç ve sınır yoktu → "Seçenek cantrip: n/2" sayacı ve sınır. |

**Kazanma oranı değişimi:** yok. Hızlı regresyon (Çöl, Kale, Mağara, Orman, Mağara Karakolu, Heykel Gölü; 10 tohum) K30 öncesiyle yeni kurallar kapalı ve açıkken **birebir aynı** (yapay zekâ bu mekanikleri kullanmıyor).

**Doğrulama:** her adımda typecheck ve ilgili testler; tam test (sonda bir kez) **176 dosya / 1707 test yeşil**; ana parça **435,2 kB** (≤ 440). check:harita **412/0**, check:ses **15/0** (son commit üzerinde).

### Karar bekleyenler

1. **Atılabilir eşyalar** (Alchemist's Fire, yağ şişesi, meşale): savaşta eşya kullanma/atma komutu yok; D3 bunlar için ayrı bir "eşya at" komutu ister (envanter, menzil 20 ft, isabet ya da DEX save). Yapılsın mı?
2. **Suda yanan yağ** "1–2 tur" yerine tek tur sönüyor (alanın oluşma turu tutulmuyor). Parametreli iki tur istenirse alana alan eklenir.
3. **Gizli nesne listesi:** yalnızca heykel gözü ve geçit sandığı gizli. Tuzaklı sandık, kemik yığınları ya da Derinlikler sandıkları da gizlensin mi?
4. **Pasif Algı menzili** 3 altıgen ve DC 12 (nesnede `bulDc` ile değişir); aktif "Ara" eylemi yok.

## Kuyruk 29 (K27b → K26b → K28b → K22): son özet (yapıştırılabilir)

**Görev metni tam geldi.** Başta `git pull` (4f30520: Buzul, Dağ, Bataklık kaynak görselleri). Kayıt sürümü (20) ve mevcut harita kimlikleri aynı; `assets-ham`, `assets/bas`, `assets/soy-bas` dokunulmadı. Kural sürümü 7 → **8** (K28b) → **9** (K22); yeni davranış yalnızca yeni savaşlarda, her mekanik Game Master anahtarlı.

| Adım | Commit | Durum | Not |
|---|---|---|---|
| K27b 12 harita | `3aa2359` | **bitti** | Buzul (Açık Buzul, Karlı Kamp, Buzul Kayalıkları, Buz Tapınağı), Dağ (Uçurum Köprüsü, Geçit Karakolu, Yüksek Kayalıklar, Sessiz Nöbetçi), Bataklık (Cadının Kampı, Batık Kale, Kütük Adaları, Batık Çukur); 21×11, gündüz + gece. Klasör `harita/bataklik/`, kimlikler `batak-*` (bölgeye `onekler`). Yeni bölge `buzul`. Zemin etiketli ızgaradan (`scripts/harita-etiket.ts`), TR/EN, ses, canavar ortamı. Duman testi 12 × 2 varyant. |
| K26b yükseklik | `6a84b7b` | **bitti** | Yüksek Kayalıklar 0–3 teras, Geçit Karakolu kuleler +2, Uçurum Köprüsü uçurum −3, Karlı Kamp, Buzul Kayalıkları. Ekran görüntüsü `docs/sabah/k26b-yuksek-kayaliklar.png`. |
| K28b mekanikler | `b25fb4b` | **bitti (kısmi madde)** | `src/battle/wilds.ts`: kar yağışı, sis, batıran çamur, ince buz, çığ, mühür, mangal ışığı + kırık duvar, köprü (yıkılır) + rüzgâr, kapı, kaya yuvarlama, heykel bulmacası + gece bakışı, Green Hag kampı ve kazanı, hortlak kemikler, kütük köprüler + sülük, zehirli gaz. Testler 21. |
| K22 Çöl | `3865473` | **bitti** | `src/battle/desert.ts`: ani sel (Kanyon Nehri), çürük güverte (Gemi Enkazı), kum pususu (Vaha; SRD Ankheg), fırtınada rüzgâr (kum/kar; Sütun Harabesi, Buzul Kayalıkları gece). Testler 10. |

**Sim (20 tohum, 3. sv, açık / kapalı; hepsi ≥ %95 kazanç):** Açık Buzul %95 / %100 (4,8 / 4,0 tur), Cadının Kampı 5,0 / 4,3 tur, Batık Çukur 3,7 / 2,3 tur, Vaha 5,8 / 4,5 tur (pusu düşmanı), Gemi Enkazı 3,3 / 3,5 tur; Karlı Kamp, Uçurum Köprüsü, Sessiz Nöbetçi, Kanyon Nehri, Sütun Harabesi aynı (Game Master tetiklemeli ya da savaş alanına değmeyen mekanikler). **Kazanma oranı değişimi:** eski haritalarda yok; hızlı regresyon (Çöl, Kale, Mağara, Orman, Mağara Karakolu; 10 tohum) K28b ve K22 sonrası yeni kurallar kapalı ve açıkken **birebir aynı**.

**Doğrulama:** her adımda typecheck ve ilgili testler; tam test (sonda bir kez) **173 dosya / 1691 test yeşil**; ana parça **435,1 kB** (≤ 440; K27b'nin 12 haritası ana parçaya +5 kB: metinler ve ses eşlemesi; harita verisi tembel). check:harita **412/0**, check:ses **15/0** (son commit üzerinde).

### Karar bekleyenler

1. **Uygulanmayan K28b maddeleri:** Geçit Karakolu balistası (2 tur kurulum) yok; Uçurum Köprüsü "2+ ağır yaratık ağırlığıyla çökme" yok (köprü yalnızca saldırıyla yıkılır). Eklensin mi?
2. **Çığ "gömülme"** Prone ile yaklaşıklandı; ayrı durum (Restrained + kazma) istenir mi?
3. **Mühürün "ışıkla erimesi"** ayrı tetik değil; ateş/ışıltı hasarı nesne hasarı olarak sayılıyor.
4. **Kum solucanı:** SRD'de yok; Ankheg (CR 2) kullanıldı. Daha güçlü bir pusu için özel blok mu, Bulette (CR 5) mu?
5. **Çürük güvertede** ağırlık/boyut ayrımı yok (her yürüyen çökertir); küçük yaratık muaf olsun mu?
6. **Ani sel** varsayılan olarak yalnızca Game Master tetiklemesiyle (sim'de etkisiz); `autoRound` varsayılanı 0'dan bir tura çekilsin mi?
7. **Yapay zekâ** yeni nesne eylemlerini (kaya yuvarlama, kazanı söndürme, plaka) kullanmıyor ve gizli tehlikelerden (çürük tahta, sel) kaçmıyor.

## Gece kuyruğu 2 (K27 → K26 → K28): son özet (yapıştırılabilir)

**Görev metni tam geldi** (ilk gönderim "batak-kale" satırında kesikti; tamamı ikinci mesajda). Önceki gece kuyruğu bittikten sonra başladı. Kayıt sürümü (20) ve mevcut harita kimlikleri aynı; `assets-ham`, `assets/bas`, `assets/soy-bas` dokunulmadı. Kaynak görsel eklenmedi (Çöl'ün kaynakları zaten depodaydı; yalnızca araçların ürettiği WebP/önizleme eklendi, DECISIONS.md). Kural sürümü bu kuyrukta 6 (K26) → **7** (K28 rüzgâr); görevdeki "4 → 5" eski numara.

| Adım | Commit | Durum | Not |
|---|---|---|---|
| K27 Çöl | `970aa73` | **bitti** | Gemi Enkazı, Sütun Harabesi, Vaha, Kanyon Nehri (21×11, gündüz + gece tek kart, `heat` gündüz / `night` gece). Zemin etiketli ızgaradan elle (`scripts/col-haritalar.py`), görsel üstünde doğrulandı. Klasik Çöl seçicide gizli. EN adlar, canavar ortamı, ses. Duman testi 4 harita × 2 varyant (yükle, jeton, yürü, kaydet/yükle) 10/10. |
| K27 Buzul, Dağ, Bataklık | — | **atlandı** | 12 haritanın görselleri bu çalışma kopyasında yok (`harita/buzul/`, `harita/batak/` yok; `harita/dag/` yalnızca klasik). Kural gereği atlandı. |
| K26 Yükseklik | `fbeef00`, `0a1edb8` | bitti (veri hariç) | Önceki kuyrukta yapılmıştı; bu kuyrukta yapay zekâ yüksek zemin tercihi (hafif) ve kayıt/yükleme testi eklendi. Beş haritanın yükseklik verisi haritalar olmadığı için yok. |
| K28 Mekanikler | `c5cc8be` | **kısmi** | Yalnızca ortak rüzgâr: şiddetli rüzgâra karşı menzilli saldırı dezavantajı (Game Master parametresi `strength`, varsayılan hafif = eski). Diğer bütün mekanikler (kar yağışı, sis, çamur, ince buz, çığ, köprü, balista, heykel bulmacası, Cadı, kemikler, kütük köprüler, zehirli gaz…) haritalarına bağlı olduğu için eklenmedi. `wip/` dalı gerekmedi (yarım iş yok). |

**Kazanma oranı değişimi:** yok. Hızlı regresyonlar (K26 yapay zekâ, K28 rüzgâr; Çöl, Kale, Mağara, Orman, Mantar Mağarası, Ork Kampı; 3. sv, 10 tohum) önceki commit'le yeni kurallar kapalı ve açıkken **birebir aynı**. Yeni Çöl haritalarına sim senaryosu eklenmedi.

**Doğrulama:** her adımda typecheck ve ilgili testler; tam test (sonda bir kez) **170 dosya / 1632 test yeşil**; ana parça **429,8 kB** (harita verisi mevcut düzenle ana parçada: dört harita +1,8 kB). check:harita **316/0** (Çöl paketiyle), check:ses **15/0**.

### Karar bekleyenler

1. **Buzul, Dağ, Bataklık görselleri:** `harita/<bolge>/gorsel/` altına depoya eklenmeli (ya da kullanıcı yerelde aynı betik düzeniyle çalıştırmalı); sonra K27'nin 12 haritası, K26 yükseklik verisi ve K28 mekanikleri yapılabilir.
2. **Üretilmiş görseller:** `public/maps/col/*.webp` ve `harita/col/onizleme/*.png` depoya eklendi (testler ve uygulama istiyor). Kural yalnızca kaynak görseller için mi, yoksa bunlar da dışarıda mı kalmalı?
3. **Klasik Çöl** seçicide gizlendi (görev "eski sürümler gizli" diyordu); geri açılsın mı?
4. **Çöl zemin okuması:** Gemi Enkazı'ndaki geminin küpeşteleri duvar sayılmadı (güverteye her yandan girilir); kanyon nehri kıyıları uçurum değil (yükseklik katmanı gelince kanyon tabanı −1 olabilir). Sütun Harabesi kemerinin ayakları yaklaşık.
5. **Cadının Kampı:** SRD'de Green Hag (CR 3) var; özel blok yerine o kullanılacak.
6. **Rüzgâr "karşı" tanımı:** atış yönüyle rüzgâr yönü arasında 120°'den geniş açı; daha dar (yalnızca tam karşı) mı olsun?

## Kuyruk 26 (H3) — yükseklik sistemi: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`, `assets/bas`, `assets/soy-bas` dosyalarına dokunulmadı; kayıt sürümü (20) ve harita kimlikleri aynı; yeni olay türü yok (yeni komut `climb`; olaylar `map_effect` + `moved`). Yeni davranış **kural sürümü 6** ve yalnızca `heights` katmanı olan haritalarda. Mevcut yükseklik kodunun özeti ve bütün kararlar DECISIONS.md'de. Commit `fbeef00`.

| Madde | Durum | Not |
|---|---|---|
| 1. Veri | çalışıyor | Harita JSON'unda `heights` (tiles boyutu, −3..+8; yükleyici boyut/aralık/tamsayı doğrular) ve `ramps`. Katman yoksa H/h = 1, z = 2 (eski). `heightAt`, `heightDelta`, `isRamp`; bir seviye `levelFt` (Game Master, 10 ft). |
| 2. Hareket | çalışıyor | Çıkış 1 + 1 (param.), iniş normal; 2+ seviye uçurum yürünmez (oyuncu, yapay zekâ yol bulma, yürüyüş aynı `moveCostFn`); rampa normal; tırmanma `climb` (Atletizm DC 12, başarısızsa hareket biter); aşağı atlama; uçan/tırmanıcı muaf. Yapay zekâ tırmanmaz, rampayı kullanır (test). |
| 3. Düşme | çalışıyor | Gönüllü, itme ve zemin çökmesi (`tile_changed` → uçurum): seviye × 10 ft, 1d6/10 ft (en çok 20d6), hasar alırsa Prone; zarlar kayıtta. "Düşme hasarı" anahtarı. Lav önce; derin suya düşüş hasarsız. |
| 4. Yüksek zemin | çalışıyor | Seviye farkıyla avantaj/dezavantaj (mevcut kural katmandan), 2+ seviye üstten normal menzil +1 altıgen, kenar arkasındaki hedef yarım siper. |
| 5. Görüş | çalışıyor | Aradaki altıgen iki uçtan da yüksekse kapalı, eşitse açık; zemin görüş kuralıyla birlikte (sıkı olan). |
| 6. Arayüz | çalışıyor | Bilgi kutusunda "yükseklik: N (X ft)" ve rampa; "Yükseklik katmanını göster" anahtarı (ton + rampa okları; kapalıyken görsel aynı); uçurum komşuları "⇡DC12" / "⇣20ft". Ekran görüntüsü `docs/sabah/k26-yukseklik.png` (Dağ'a geçici katman). |
| 7. Haritalar | **yapılmadı** | `dag-kayalik`, `dag-karakol`, `dag-kopru`, `buzul-kamp`, `buzul-kayalik` depoda yok (`harita/dag/` yalnızca klasik Dağ, `harita/buzul/` yok). Görev gereği eklenmedi; katman yalnızca test fikstüründe. |
| 8. Testler | yeşil | `heights.test.ts` (16: katmansız eski davranış, maliyet, duvar, rampa, tırmanma geçer/geçmez, düşme + Prone, itme, çökme, avantaj/dezavantaj, menzil, görüş, kenar siperi, anahtarlar kapalı/eski sürüm, yapay zekâ, replay), `heightScene.test.ts` (sim aç/kapa). |

**Sahne simülasyonu** (fikstür `yukseklik-sahnesi`: 2 scout + 3 bandit + bandit-captain platoda, parti zeminde; 3. sv, standart parti, 20 tohum): mekanikler **açık 20/20 (ort. 5,2 tur)**, **kapalı 20/20 (ort. 4,3 tur)**. Yükseklik savaşı uzatıyor (rampa dolambacı, okçuların avantajı) ama bu düşman listesinde sonucu değiştirmiyor.

**Kazanma oranı değişimi:** yok. Hızlı regresyon (Çöl, Kale, Mağara, Orman, Mantar Mağarası, Mezar Labirenti; 3. sv, 10 tohum) önceki commit'le anahtarlar **kapalı ve açık** iken **birebir aynı** (hiçbir haritada katman yok).

**Doğrulama:** typecheck, build (ana parça **428,0 kB**), ilgili testler; tam test **168 dosya / 1619 test yeşil**. check:harita **284/0**, check:ses **15/0**.

### Karar bekleyenler

1. **Beş yükseklik haritası** depoda yok: veri (zemin + görsel) gelince `heights`/`ramps` eklenecek (`npm run harita-zemin` önerisi + elle seviye). Klasik Dağ'a da katman eklensin mi?
2. **Kontrollü iniş** şimdilik zarsız aşağı atlama (tam düşme hasarı). Akrobasi ile hasar azaltma ya da Atletizm ile tırmanarak inme istenir mi?
3. **Uçanın yüksekliği** modellenmedi: uçan yaratık görüşte ve yüksek zeminde altındaki altıgenin seviyesini kullanır.
4. **Yüksek zemin kuralı** her seviye farkında (1 seviye dahil) ve büyü saldırılarında da geçerli (mevcut kural); görevdeki "yalnızca menzilli ve yakın dövüş" silah saldırısı mı demek, netleşsin.
5. **Kenar siperi** yalnızca hedefin önündeki son ara altıgene bakar (kenar saldıranla aynı seviyedeyse); daha geniş "aşağıdaki hedef görünmez" kuralı yok.

## Gece kuyruğu (K24c → K24d → K25 → G2): son özet (yapıştırılabilir)

**Görev metni tam geldi.** Her adım ayrı commit + push; `wip/` dalı gerekmedi. `assets-ham/`, `assets/bas`, `assets/soy-bas` dosyalarına dokunulmadı; kayıt sürümü (20) ve harita kimlikleri aynı; yeni olay türü yok. Yeni davranışlar **kural sürümü 5**'e bağlı (eski kayıtlar eskisi gibi). Her yeni mekanik Game Master anahtarı (varsayılan açık, savaş kaydında, simde açık/kapalı testli).

| Adım | Commit | Durum | Not |
|---|---|---|---|
| K24c Gres | `dae07b2` | çalışıyor | "Gres yanıcıdır" (harita bağımsız `greaseFlammable`, 3 tur yanar). Ateş değen Grease alanı mevcut alev yüzeyine döner; alevdeki yaratık bir kez yanar; yanan gres buhar üretmez. Alansız ateş büyüsüyle yalnızca yanıcı haneye (gres, yağ, ağ, çadır/fıçı/masa) hedefleme; yapay zekâ kullanmaz. 6 test. |
| K24d Çok derin su | `f31fca5` | çalışıyor | `deepWaterLimit` (eşik 3, önbellekli, yol bulmada). Kıyıdan ≥ 3 derin suya yalnızca yüzen canavar, suda yürüme etkisi, uçan. Çok derin hanesi olan tek harita **Mielikki (Heykel) Gölü** (4 altıgen). Mağara keşif bayrağı uçan/ışınlanan/itilen için de (hane tabanlı). 5 test. |
| K25 Seçici ve adlar | `7ccbc2e` | çalışıyor | İki adımlı seçici (bölge → kart; Derinlikler Yeraltı altında), gündüz/gece tek kart, görselsiz 4 geniş harita + Heykel Mağarası `gizli`, adlar (Patika, Mielikki Gölü, Portal Salonu, Lav Adaları, Maden Ocağı), alt sınıf kopyası politikası (Paket/SRD/İkisi de), arayüzde "Serüven". Ekran görüntüsü `docs/sabah/k25-harita-secici.png`. Denetimler aşağıda. |
| G2 Denetim | `191d558` | rapor | `docs/G2-RAPOR.md`: check:icerik (örnek paket 0 hata; `icerik/` bu ortamda yok), mekanik alanlarının tam listesi, 36 çalışmayan/planlı özellik (7 mevcut alanla, 25 yeni kancayla, gruplu), harita etkileri denetimi, bölge başına duman testi 10/10. |

**K25 denetimleri (yalnızca rapor):**
- (a) **Derinlikler merdivenleri:** haritalar arası kat merdiveni yok; Maden Ocağı ve Mantar Mağarası'ndaki `l` basamaklar yalnızca yükseklik, Mezar Labirenti ve Lav Salonu'nda `o` kapılar; Dungeon "Yürüyen merdiven" varyantı tek harita içinde. Katlar arası geçiş yalnızca Serüven düğümleriyle.
- (b) **Serüven geçişleri:** Volkan doğrusal 7 düğüm (salon → tapınak → köprü → kamp (dinlenme) → demirhane → ejder → ödül); Derinlikler dallanan 10 düğüm (karakol → dinlenme → mezar/mantar dalları → sandık (olay) → meşale → merdiven → hazine/lav → çıkış (ödül)). Geçişler savaş sonucu ya da olay/dinlenme düğümüyle; eksik bağ yok.
- (c) **"Keşfe devam" / haritalar arası yürüme:** yok. `battle_finished` durumu kilitler; gereken yerler: `winnerOf`/hedeflere "çıkış altıgeni" hedefi, savaş sonu ekranı ve video, `journeyBattle.battleResultCommand`, yolculuk `advance`, harita kenarı çıkış haneleri. Tasarım kararı gerekir.
- (d) **Çadıra saldırı:** var (saldırı kipinde nesne hanesi → `attack_object`; AC 11, HP 13; testli). Ayrı "yık" eylemi yok.

**Kazanma oranı değişimi:** yok. K24c ve K24d hızlı regresyonu (Çöl, Kale, Mağara, Orman; 3. sv, 10 tohum; K24d'de ayrıca Mielikki Gölü) yeni anahtarlar **kapalı ve açık** iken önceki commit'le **birebir aynı** (sim partisi gres büyüsü yapmıyor; çok derin suya yaklaşan yok). K25 ve G2 motora dokunmadı.

**Doğrulama:** her adımda typecheck, ilgili testler, build (ana parça **427,8 kB**). Tam test paketi (sonda bir kez): **166 dosya / 1602 test yeşil**. check:harita **284/0**, check:ses **15/0** (K25 seçicisiyle; önce betiklerin `pickMap`'i Game Master ekranı yüklenmeden bölge çiplerini sayıyordu ve varsayılan bölge dışındaki haritalar zaman aşımına düşüyordu: uygulama hatası değil, betik düzeltildi, `b27f211`).

### Karar bekleyenler

1. **Şelale geçidinin kıyı uzaklığı 0** (görev "tam 3" diyordu): geçit kıyıya bitişik; zemin değiştirilmedi. Geçit suyun içine mi alınsın?
2. **Water Walk** büyüsü savaş dışı; çok derin su yalnızca `water-walk` etki kimliğiyle açılıyor. Savaşta büyü olarak eklensin mi?
3. **Silahla gres tutuşturma:** silah saldırısı haneyi hedeflemiyor (yanıcı nesneye `attack_object` var). Ateşli silah/meşale ile gres hanesi gerekli mi?
4. **Aynı kimlikli paket alt sınıfı:** yükleyici SRD ile aynı kimliği hâlâ reddediyor; kopya politikası yalnızca ad eşleşmesinde işe yarıyor. Çakışma kuralı gevşetilsin mi?
5. **"Av Mevsimi"** adında harita yok; hangi haritaya verilecek?
6. **"Dungeon" bölgesi** veride Yeraltı (Dungeon + Mağara + Derinlikler); bölge adı "Dungeon" olsun mu?
7. **Kale Baskını** seçiciden gizli (görselsiz, Serüven haritası). Görsel gelince açılsın mı?
8. **Game Master anahtarı olmayan 21 harita kuralı** (bog, climb, cold, ice, crenel, moat, gate, trap, hiddenTrap, highGround, stairShove, stairwellFall, conveyor, lavJump, storm, swell, deepWater (yüzme), night, stealth, loot, mudNote): hangilerine anahtar eklensin?
9. **"Keşfe devam"** (savaştan sonra harita kenarından sonraki haritaya yürüme): yukarıdaki (c) tasarımı onaylansın mı?
10. **4. seviye Ork Kampı %10** (Kuyruk 24b'den): takviye varsayılanları denge turunda.


## Kuyruk 24b — K24 ek düzeltmeleri: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı; kayıt sürümü (20) ve harita kimlikleri aynı; yeni olay türü yok (mevcut `map_note` ve `summoned`). Yeni davranışlar kural sürümü 4'e bağlı (K24'ün sürüm 3 kayıtları eskisi gibi).

| İş | Durum | Not |
|---|---|---|
| 1. Ork Kampı sürekli takviye | çalışıyor | Boynuz eskisi gibi (nöbetçi alarmından 1 tur sonra; önce düşerse iptal). Sonra her 2 turda 1 ork, ayakta kalan çadırların yanından; toplam ≤ 12; bütün çadırlar yıkık/yanık olunca durur. Game Master: "Sürekli takviye" aç/kapa (kapalı = eski tek seferlik), aralık, dalga, üst sınır. Takviye Tough/Berserker sırayla (SRD'de ork yok), `summoned` olayıyla kayıtta. Çadır yıkma: saldırı (AC 11, HP 13) ya da ateş. |
| 2. Heykel Gölü keşif bayrağı | çalışıyor | Geçide ilk giren parti üyesi bir kez "mağara keşfedildi" (`map_note.flag`); bayrak `heykel-magarasi-kesfedildi` savaş durumunda (`flags`) ve yolculuk sonucunda (`JourneyState.flags`). Seçici, harita ve zafer ekranı değişmedi; sandık duruyor. Mekanik kapalıysa üretilmez. Sefer ekranı kullanacak (DECISIONS.md). |

**Ork Kampı** (`sim:tek`, 20 tohum, parti standart, gündüz; 4. seviye 5. seviye listesiyle; ayar yapılmadı): sürekli takviye açık **3. sv %90, 4. sv %10, 5. sv %100** (ort. 9,3 / 10,9 / 5,2 tur); kapalı (eski davranış) 3. sv %100, 5. sv %100. **Sim partisi çadırlara saldırmıyor** (yapay zekâ nesne hedeflemez): takviye yalnızca üst sınır ya da savaş sonuyla duruyor; oyuncular çadırları yakarak/yıkarak kesebilir.

**Doğrulama:** typecheck, build (ana parça 426,8 kB); yeni testler (takviye gelir, son çadırda durur, üst sınır, nöbetçi önce düşerse yok, Game Master kapalı ve sürüm 3'te eski davranış, keşif bir kez / kapalıyken yok, replay); hızlı regresyon (Çöl, Kale, Mağara; 3. sv, 10 tohum) önceki commit'le **birebir aynı**; tam test **162 dosya / 1578 test yeşil**; check:harita **284/0**, check:ses **15/0**.

### Karar bekleyenler

1. **4. seviye Ork Kampı %10:** 5. seviye düşman listesi + sürekli takviye 4. seviye partiye ağır; aralık/üst sınır varsayılanı denge turunda.
2. **Yapay zekâ çadır hedeflemesi:** parti yapay zekâsı takviyeyi kesmek için çadıra saldırsın mı (ortak yapay zekâ)?
3. **Ayrı "çadırı yık" eylemi:** arayüzde nesne başına tek varsayılan eylem (tutuştur) olduğu için eklenmedi; saldırıyla yıkılıyor.
4. **Uçan parti üyesi** geçide "girmediği" için keşif bayrağı üretmez (zemin girişi kuralı).


## Kuyruk 24 — Heykel Mağarası + Orman mekanikleri: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı; kayıt sürümü (20) ve mevcut harita kimlikleri aynı; ayrı sistem yazılmadı (nesneler, yüzeyler, gizli tuzak, alarm grupları, `tile_changed`, `summoned`, ağ yüzeyinin kurtulma kuralı yeniden kullanıldı). Yeni mekanikler kural sürümü 3'e bağlı (eski kayıtlar eskisi gibi).

**Adım 0:** Heykel Mağarası (`orman-heykel-magarasi`, 21×11, yeraltı, tek "Karanlık mağara" varyantı, üç oda ortak koridorlarla bağlı; senaryo `orman-magara`, SRD mağara yaratıkları 1/3/5). Klasik Orman'ın görünen adı **Dere Kenarı** (EN Creekside; kimlik/dosya aynı).

**Game Master kontrolü:** kurulum ekranında "Harita mekanikleri" paneli (`docs/sabah/k24-harita-mekanikleri.png`): her mekanik aç/kapa + parametreler (DC, hasar, tur, altıgen, rüzgâr yönü), varsayılan açık, savaş kaydına yazılır (replay aynı). Kapalıyken görsel/zemin/nesne aynı, yalnızca etki durur. Sim: `--kural-kapali a,b` / `--kural-acik c` (ya da `KURAL_KAPALI`/`KURAL_ACIK`), `sim:zincir` dahil.
**Mevcut mekanik denetimi:** heat, sandstorm, lavaEdge, eruption, lavaRise'ın anahtarı **yoktu**; aynı kalıpla eklendi (parametreleriyle). Oduncu Kampı "Nehir geçilmez" anahtarı eklendi (varsayılan kapalı = yüzülür).

| Mekanik | Durum | Not |
|---|---|---|
| 1. Heykel Gölü — şelale arkası geçit | çalışıyor (kısmi) | Heykelin gözü INT (Investigation)/WIS (Perception) DC 13 → şelale ayrılır, geçit açılır (`tile_changed`). Nilüfer taşları sığ, gölün geri kalanı derin. **Mağara bağlantısı yok** (volkan↔lav salonu bağlantısı da henüz yalnızca planlı): geçidin arkasında sandık. |
| 2a. Ork Kampı — alarm boynuzu | çalışıyor | Nöbetçi alarmından 1 tur sonra (param.) ayaktaysa boynuz → kamp (habersiz grup) alarmlanır; o ana dek etkisizse iptal. Gizli yaklaşma mevcut gizlenme/sürpriz kurallarıyla. |
| 2b. Ork Kampı — çadır yangını | çalışıyor | Ateş hasarı ya da meşale (eylem) tutuşturur; tur başında rüzgâr yönündeki (±60°, 4 altıgen) çadıra sıçrar; bitişikteki 1d6 ateş. |
| 3. Oduncu Kampı — ağaç devirme + köprüler | çalışıyor | STR DC 15 ya da HP 0 → düşüş hattında DEX DC 13 (2d6, yarım); gövde yarım siper; agac1 uçurumu tek altıgende keser → geçit. Üç köprü HP'li; kırılınca geçit kapanır. |
| 4. Kemik Açıklığı — kemik yığınları | çalışıyor | 2 tur sonra (gece 1) SRD Skeleton; dağıt eylemi ya da ateş/ışıltı önler. Gizli savaşçı yerine yığın nesnesi + tur sayacı. |
| 5. Dere Kenarı — sarmaşık + kütük | kısmi | Sarmaşık: gizli (pasif Algı DC 13), STR DC 12, Restrained + eylemle kurtulma — çalışıyor. Kütük: yarım siper; **yükseklik yok** (mevcut yükseklik kuralı yalnızca yüksek zemine bakar). |

**Rüzgâr parametresi çöl kum fırtınasıyla ortak:** tek kural `wind` (`kind: fire | sand`, `dir`); çöl akşamında da var ama kum fırtınasının etkisini henüz değiştirmiyor (çöl paketi bağlayacak).

**Kazanma oranları** (`sim`, 20 tohum, parti standart, gündüz/Normal; mekanikler açık → kapalı; 4. seviye 5. seviye listesiyle; ayar yapılmadı):

| Harita | 3. sv | 4. sv | 5. sv | Kapalı 3. / 5. sv |
|---|---:|---:|---:|---:|
| Dere Kenarı | 95% | 10% | 70% | 100% / 75% |
| Heykel Gölü | 100% | 100% | 100% | 100% / 100% |
| Oduncu Kampı | 100% | 100% | 100% | 100% / 100% |
| Ork Kampı | 100% | 80% | 100% | 100% / 100% |
| Kemik Açıklığı | 90% | 95% | 100% | 100% / 100% |
| Heykel Mağarası | 100% | 100% | 100% | 100% / 100% |

Sim partisi Orman nesnelerini kullanmaz (göz çözme, devirme, dağıtma yok); düşman yapay zekâsı da çadır yakmaz. Oranlar yalnızca pasif etkileri (sarmaşık, iskeletler, boynuz, yangın hasarı) gösterir.

**Doğrulama:** typecheck, build (ana parça 426,8 kB); yeni testler `forest.test.ts` (21: her mekanik tetiklenir / eski kayıtta ve Game Master kapatınca tetiklenmez / replay) ve `ruleControl.test.ts` (5); tam test **162 dosya / 1571 test yeşil**. Hızlı regresyon (Çöl, Orman, Kale, Mağara; 3. sv, 10 tohum): Çöl, Kale, Mağara birebir aynı; Orman `--kural-kapali vineTrap,logCover` ile birebir aynı (mekanikler o haritanın kendisi). check:harita **284/0**, check:ses **15/0**.

### Karar bekleyenler

1. **Heykel Gölü ↔ Heykel Mağarası bağlantısı:** sefer/harita geçişi mekanizması yok (volkan↔lav salonu da planlı). Şimdilik geçidin arkasında sandık; bağlantı sefer düğümü mü, harita içi geçiş mi olsun?
2. **Ork kampı habersiz:** uyuyan kampta parti yapay zekâsı uyuyanlara saldırmadığı için savaş 3. seviyede %80 berabere bitiyordu; kamp "habersiz" yapıldı. Uyuyan kamp istenirse yapay zekâya "uyuyan grup üyesine saldır" eklenmeli (ortak motor; Kale Baskını'nı etkiler).
3. **Meşale:** herkesin meşalesi var sayıldı (tutuşturma eylemi). Envanterle sınırlansın mı?
4. **Kütük yüksekliği:** üstüne çıkana yükseklik avantajı için yeni bir zemin (yükseltili + yarım siper) gerekir.
5. **Rüzgârın kum fırtınasına etkisi** (ör. rüzgâra karşı menzilli dezavantaj): çöl paketine bırakıldı.
6. **Yapay zekâ ve Orman nesneleri:** parti/düşman yapay zekâsı gözü çözmez, ağaç devirmez, yığın dağıtmaz, çadır yakmaz.
7. **Dere Kenarı 4. seviye %10:** 5. seviye düşman listesi 4. seviye partiye ağır (eski durum; mekanik farkı küçük). Denge turuna.


## Kuyruk 23 — Orman paketi (haritalar): son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). Çöl paketine (K22) ve `assets-ham/`'a dokunulmadı; kayıt sürümü (20) ve harita kimlikleri aynı; seferlere bağlanmadı.

**Yapılanlar**
- **Dört yeni harita** (`harita/orman/<ad>.json`, kimlik = ad, gündüz + gece): Heykel Gölü (31×17), Oduncu Kampı (31×17), Ork Kampı (21×11), Kemik Açıklığı (21×11). Zemin görselin koordinatlı ızgarasından elle (`scripts/orman-haritalar.py` → `duzeltme/<ad>.json` → `npm run harita-zemin`); eğik nesnelerde geçilmez altıgen yalnızca tabanda. Görseller `npm run harita-gorsel`, önizleme ve prompt'lar `npm run harita-referans`, indeks `npm run varlik-indeks`.
- **Zemin yorumu:** göl kıyısı sığ su (n), göl ortası ve nehir derin su (w, mevcut yüzme kuralı), heykelli ve şelale kayalığı duvar (s), kıyı kayaları örtü (r); oduncu kampında uçurum (u) yalnızca iki ahşap köprüden geçilir, güney köprüsü nehrin tek kuru geçidi (testli), harabe duvarları ve kulübeler geçilmez, kütük kökleri zorlu (t); ork kampında çadır/silah rafı/ateş çukuru geçilmez, meşaleler örtü değil, doğudaki çukur yol zorlu; kemik açıklığında iki büyük koyu ağaç geçilmez, çalılar zorlu, kemikler dekor, devrik kütük örtü (k), çadır geçilmez.
- **Gece:** mevcut gece yöntemiyle (aynı harita, ayrı `<ad>-gece` görseli, `night` kuralı: ışıklar, pasif Algı −5, gizlenme avantajı).
- **Senaryolar** (1/3/5. seviye, SRD 5.2.1): Heykel Gölü — su ve pusu (giant frog, sahuagin, crocodile, merrow, constrictor snake); Oduncu Kampı — köprü boğazı (eşkıyalar; hedef VEYA: yen ya da herkes güney köprüsünden karşıya); Ork Kampı — ork akını (SRD'de ork yok: Berserker, Tough, Tough Boss, Worg); Kemik Açıklığı — ölümsüz + orman canavarı (skeleton, ghoul, wight, dire wolf, owlbear).
- **Klasik Orman → "Yol":** kimlik `orman` aynı; görünen ad "Yol" (EN "Road"); görseller `gorsel/orman-yol.webp` ve `-gece.webp` (1280×715, hedef boyutta: olduğu gibi kopyalandı); eski `orman-klasik*` dosyaları kaldırıldı. Ad çakışması yüzünden geniş Orman yolu'nun ad tabanı `orman-genis-yol` oldu (kimlik `orman-yolu` aynı). `harita-gorsel` artık `gorsel/` altında png/webp de okur.
- **Seçici:** Orman bölgesinde gündüz/gece varyant düğmeleriyle 6 harita (aşağıda).

**Kazanma oranları** (`sim:tek`, 20 tohum, parti standart, gündüz; ayar yapılmadı): 3. seviye ve 5. seviyede dördü de **%100** (ort. 3,2–6,0 tur; hedef aralığın üstünde). Tablo `harita/belgeler/DENGE.md`.

**Doğrulama:** typecheck, build (ana parça ≈426 kB), ilgili testler yeşil (yeni testler: yükleme, gece varyantı, ulaşılabilirlik, uçurum ve nehir geçitleri); tam test **160 dosya / 1544 test yeşil**; check:harita **280/0**, check:ses **15/0** (`af46630`).

### Karar bekleyenler

1. **Orman grubunda 6 harita:** görev "5 harita" diyor; geniş Orman yolu (Görev H2) da Orman bölgesinde. Gizlensin ya da başka bölgeye mi alınsın?
2. **Ad karışıklığı:** klasik harita "Yol", geniş harita "Orman yolu" adını taşıyor; birinin adı değişebilir.
3. **Denge:** dört senaryo %100; düşman listeleri "Dungeondex öncesi tam test turu"nda ağırlaştırılabilir.
4. **Nehir/göl derin su:** mevcut kural yüzmeye izin veriyor; köprüyü gerçekten tek geçit yapmak için suyu geçilmez sayan bir harita kuralı gerekir.
5. **Ork:** SRD 5.2.1'de ork stat bloğu yok; Berserker/Tough ile temsil edildi. Dış içerikle gerçek ork eklenebilir.

## Kuyruk 20 — alt sınıf altyapısı: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı; kayıt sürümü (20) ve harita kimlikleri aynı; çalışan sistem baştan yazılmadı.

| Görev | Durum |
|---|---|
| A1 | **Görev E1'den zaten vardı, doğrulandı:** 12 SRD alt sınıfı jenerik şemada (TR/EN ad ve rol, özellik başına seviye, TR/EN açıklama, durum çalışır/planlı/hikâye/çalışmıyor, `class-features.json` mekaniğiyle etki), etkin seviye max(seviye, 3), JSON-yalnız yükleyici (çakışma, boyut/adet sınırı, şema, TR/EN hata; bozuk dosya uygulamayı bozmaz), Ayarlar → Dış içerik (aç/kapa, sil), silinen içerikte "içerik eksik", `.gitignore` (`icerik/`, `data/custom/`), `npm run check:icerik`, testler (şema, yükleme, çakışma, silme, 3. seviye, 12 SRD regresyonu). **Tamamlanan eksikler:** yerel çalıştırmada depo kökündeki `icerik/*.json` açılışta kendiliğinden yüklenir (tembel; klasör yoksa boş; silinen klasör paketi geri gelmez; Ayarlar'da "icerik/ klasöründen" etiketi); `docs/ornek-paket/` kurgusal örnek + README (testteki fikstürle aynı). 2 yeni test. |
| A2 | Altı durum (Stunned, Incapacitated, Paralyzed, Frightened, Prone, Invisible) yeniden denetlendi; Görev H ve K16E'den beri çoğu tam. **Eklenen:** sürünme: kalkacak hareketi kalmayan yerdeki yaratık reddedilmek yerine sürünür (altıgen başına 2; kural sürümü 2). `docs/DURUM-DENETIMI.md` güncel. Kalan: isteğe bağlı yere yatma komutu, "görmeyi gerektiren etki" genel denetimi. |
| A3 | Motor kancası raporu aşağıda (kod yazılmadı). |

**Doğrulama:** typecheck, build (ana parça 423,9 kB), tam test **160 dosya / 1542 test yeşil** (buz testi iletisi sürünme yüzünden güncellendi, gerekçe commit'te); hızlı regresyon (Çöl, Orman, Kale, Mağara; 3. sv, 10 tohum) önceki commit'le bit bit aynı; check:harita **232/0**, check:ses **15/0** (`76a7663`).

### A3 — motor kancası raporu

| Özellik | Mevcut motorla | Ne eksik |
|---|---|---|
| **Biat Yemini S3** (WIS save'i başaramayan hedef Paladin merkezli 30 ft dışına çıkamaz) | **Çalışır.** Görev A4 tasması: özellik etkisi `kind: 'leash'` (WIS save, yarıçap, merkez = kullanan; `use_feature`), `moveCostFn` ve atlama sınır dışına adımı yasaklar, merkez ölünce kalkar; dış içerikte kullanılabilir. | Süre/kullanım sayısı veride verilmeli; yapay zekâ bu özelliği kendiliğinden kullanmaz (oyuncu kullanır). |
| **Harp Koleji S10** (ek eylem hakkı) | **Kısmen.** Ek *bonus* eylem `stat: extraBonusActions` (Görev A5) çalışır. Ek *eylem* için tek yol Fighter'ın `action_surge` komutu; kaynağı (`actionSurge`) Fighter tablosundan sayılır. | Alt sınıfa özgü kaynak tanımı (kullanım sayısı, yenilenme) dış içerikte yok: şema `resource` olarak yalnızca var olan kaynakları kabul eder. Gerekirse `resources` kaydına veri ile yeni kaynak + `action_surge` ile aynı etki. |
| **Avare S15** (SRD Sprite çağırma) | **Kısmen.** Sprite `data/monsters.json`'da var (CR 1/4, SRD canavarı; `data/srd/` canavar içermez, canavarlar zaten SRD'den). Çağırma motoru (R3) büyü verisinden (`summons.json`, `kind: summon`) çalışır; familiar biçimleri `monsters.json`'dan. | Sınıf/alt sınıf özelliğinden çağırma etkisi yok (`effect` türlerinde `summon` yok); dış içerik `summons.json`'a kayıt ekleyemez. Gereken: özellik etkisi `kind: 'summon'` (canavar kimliği, süre, kullanım) ve `use_feature` yolu. |
| **Çapkın Kavalye S18** (düşman turu başına 1 ek fırsat saldırısı) | **Çalışmaz.** Tepki ekonomisi tek hak (`economy.reaction`, kendi turunda yenilenir); havuzlu kullanım (`pool`) yalnızca canavar tepkilerinde ve tur bazlı değil. | "Yalnızca fırsat saldırısı için, her düşman turunda yenilenen ek tepki" sayacı (`canReact` + `reactionUsed` içinde ayrı hak; düşman tur başında sıfırlama). |
| **Samuray S18** (0 HP'ye düşünce tepkiyle 1 HP'de kalır ve 1 saldırı yapar) | **Çalışmaz.** Tepki tetiklerinde (`hit`, `targeted`, `leave`, `cast`, `damaged`, `fall`, `redirect`, `turnStart`) "0 HP'ye düşecek" yok; `damaged` hasar uygulandıktan sonra gelir. Orc Relentless Endurance da bu yüzden yok. | Hasar uygulanmadan önce `zeroHp` tetiği (hasarı 1 HP'de durdurma, `damageEffects` içinde) + tepki içinde tek saldırı (`registerStrikes` yolu). Relentless Endurance ile ortak kanca. |

### Karar bekleyenler

1. **Yerel klasör yalnızca yerel çalıştırmada:** yayınlanan sürümde (`icerik/` yok) içerik dosya/klasör seçiciyle yüklenir. Masaüstü kabuk (Electron/Tauri) olursa klasör doğrudan okunabilir.
2. **A3 kancaları:** Harp Koleji, Avare, Kavalye ve Samuray için gereken üç motor genişletmesi (veriyle kaynak tanımı, özellikten çağırma, OA'ya özel ek tepki, 0 HP tetiği) ayrı görev olarak sıraya alınabilir; Samuray kancası Orc Relentless Endurance'ı da açar.

## Kuyruk 21 — Derinlikler: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı; kayıt sürümü (20) ve mevcut harita kimlikleri aynı; soru sorulmadı, kararlar DECISIONS.md'de.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| D1 | `43dbb15` | `npm run harita-zemin -- <kimlik> [--boyut 31x17 --gorsel <bolge>/<ad>] [--izgara] [--cikti] [--yaz]`: görselden altıgen zemin önerisi (renk kümeleme, palet `harita/_ortak/zemin-renkleri.json`, boşluk eşiği) + `harita/<bolge>/duzeltme/<ad>.json` elle düzeltme (satır/dikdörtgen/hücre). Çekirdek `src/map/terrainGuess.ts`, 4 test. |
| D2+D5 | `4232f95` | Dört harita `harita/derinlikler/<ad>.json` (kimlik = ad): Mağara Karakolu 31×17, Mezar Labirenti 31×17, Mantar Mağarası 31×17, Lav Salonu 21×11. Kapı, mangal, sandık, **tuzaklı sandık**, tuzak, zehir yüzeyleri, hedef VEYA (çıkış/merdiven/sandık). Görseller `public/maps/derinlikler/`, önizleme + prompt, ses, ortam listeleri, senaryolar `derin-*` (1/3/5/7), `varlik-indeks`. Yalnız SRD düşmanları. |
| D2b | `0fa6bba` | **Yürüyen merdiven** (zemin `Y`, kural `conveyor`, **kol** nesnesi): dungeon'a `merdiven-yuruyen` varyantı (yalnızca kısa kol geçersiz kılındı; eski merdiven aynı). Yokuş yukarı adım bir altıgen geri kayar; uçan/ışınlanan muaf; Y'ye inen atlayış kayar; yapay zekâ yukarı kenarı kullanmaz. Akış okları, altıgen bilgisi TR/EN, 6 test, sim senaryosu `derin-merdiven`. |
| D3+D4+D6 | `653fe0a` | **Dallanan sefer** "Derinlikler" (5 ve 7. seviye): karakol → dinlenme → mezar → {mantar → tuzaklı sandık (yutulma) → meşale → yürüyen merdiven → hazine (600 altın, 2 iksir, Cloak + Ring of Protection) \| lav → volkan çıkışı}. Yol ayrımında düğmeler, gidilen dal haritada. Volkan kampı (0,14; 0,47). Game Master harita seçicisi **bölgeye göre** (Derinlikler ayrı grup). `sim:zincir --dal`. |

**Denge (D6, 20 tohum, 3 deneme):** 5. seviye Normal **mantar %60, lav %55** (hedefte). Aralık dışı: 5. seviye Kolay mantar %90 / lav %65; 7. seviye Normal iki dal %85 (7. seviye parti verisi eksik). Ayrıntı `harita/belgeler/DENGE.md`.

**Doğrulama:** typecheck ve build yeşil; ana parça **423,75 kB** (≤ 440); tam test **160 dosya / 1539 test yeşil**; hızlı regresyon: 4 senaryo × 10 tohum (D2b) ve "ilk gün" + Volkan Seferi zincirleri (D3) önceki commit'le **bit bit aynı**; check:harita **224/0**, check:ses **15/0** (`4232f95`); son kod commit'i `653fe0a`: check:harita **232/0**, check:ses **15/0**. Ekran görüntüsü `docs/sabah/k21-derinlikler.png` (solda bölgeye göre seçici, sağda yol ayrımındaki sefer haritası).

### Karar bekleyenler

1. **Kolay ve 7. seviye dengesi:** 5. seviye Kolay mantar %90 / lav %65, 7. seviye Normal %85. 7. seviye için `data/sim-partiler.json`'a 6–7. seviye seçimleri (ASI/feat, büyüler) eklenmeden ölçüm güvenilir değil. Lav dalı kısa (3 savaş) olduğundan Kolay'da son savaş belirleyici; istenirse lav dalına bir savaş daha (ör. volkan tüneli) eklenebilir.
2. **harita-zemin önerisinin kalitesi:** koyu mağara zemini ve ince labirent duvarlarında öneri kaba; iki harita tam satırla düzeltildi. Daha iyi öneri için palet harita başına (`duzeltme/<ad>.json` içinde) verilebilir.
3. **Yürüyen merdiven:** kol yalnızca durdurur (geri açılmaz); parti yapay zekâsı kolu kullanmaz (simde parti üst sahanlığa hiç çıkmaz). Düşmanlar yürüyen varyantta alt katta başlar.
4. **Dal seçimi:** labirentin hangi çıkışından çıkıldığı dalı zorlamaz; dal savaştan sonra yol ayrımında seçilir. Çıkışa göre otomatik dal istenirse savaş sonucu hedef kimliğini yolculuğa taşımalı.
5. **Tuzaklı sandık düğümünün konumu** verilmemişti: (0,56; 0,13). `volkan-cikis` ganimetsiz; ada bağlantısı ileride.

## Kuyruk 19D — harita dosya adları birleştirildi: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı. Commit `55966a0` (`git mv`, betik `scripts/harita-ad-birlestir.py`). **Kural:** bir haritanın bütün dosyaları aynı `<ad>` tabanını taşır (`<ad>` = ilk varyantın görsel adı); kimlik yalnızca JSON'un `id` alanında.

| Eski yol | Yeni yol |
|---|---|
| `harita/<bolge>/<kimlik>.json` (ör. `harita/volkan/kanyon-koprusu.json`) | `harita/<bolge>/<ad>.json` (`harita/volkan/volkan-kopru.json`) |
| `harita/<bolge>/onizleme/<kimlik>-izgara(siz).png` | `harita/<bolge>/onizleme/<ad>-izgara(siz).png` |
| `harita/<bolge>/prompt/<kimlik>.md` | `harita/<bolge>/prompt/<ad>.md` |
| `harita/belgeler/{BUYU-DENETIMI*,SALDIRI-DENETIMI,UPCAST,ALT-IRK-GORSEL}.md`, `canavar-listesi.csv` | `docs/` |

Kimlik → ad (21 harita; çakışma yok): ada → `deniz-ada`, bataklik → `bataklik-klasik`, col → `col-klasik`, dag → `dag-klasik`, dungeon → `yeralti-zindan`, gemi → `deniz-gemi`, isinlanma-salonu → `volkan-portal-salonu`, kale → `kale-klasik`, kale-avlu → `kale-avlu`, kale-baskini → `kale-baskini`, kanyon-koprusu → `volkan-kopru`, lav-tapinagi → `volkan-tapinak`, magara → `yeralti-magara`, magara-genis → `yeralti-magara-genis`, orman → `orman-klasik`, orman-yolu → `orman-yol`, ortamlar-diyari → `vitrin-ortamlar-diyari`, sehir-meydani → `sehir-meydani`, taverna → `sehir-taverna`, volkan → `volkan-boss`, volkanik-demirhane → `volkan-demirhane`.

**Doğrulama:** yüklenen nesneler taşımadan önce ve sonra aynı; tek fark `kale-baskini` `notes.tasarim` (D3, beklenen); "ilk gün" ve Volkan Seferi zincirleri bit bit aynı; `harita-gorsel -- volkan` mevcut görseli korudu; tam test **158 / 1524 yeşil**; ana parça **421,2 kB**; `docs/VARLIK-HARITASI.md` harita başına tek satır, "bulunamadı" yok; check:harita **208/0**, check:ses **15/0** (`55966a0`).

### Karar bekleyenler

1. **Ana ekran harita adı:** dosya adı artık kimlik olmadığından, kayıtlı savaş varken ana ekran harita adını bulmak için 21 küçük harita parçasını tembel yükler (yalnızca kayıt varken). Daha hafif istenirse kimlik → dosya indeksi `harita/_ortak/` altında üretilebilir.

## Kuyruk 19C — tek kök harita düzeni harita/<bolge>/: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı. Commit `0d275ec` (taşıma `git mv`, tarihçe korundu; betik `scripts/harita-tek-kok-tasi.py`).

| Eski yol | Yeni yol |
|---|---|
| `data/maps/<kimlik>.json` | `harita/<bolge>/<kimlik>.json` |
| `docs/harita/referans/<bolge>/*.jpg` | `harita/<bolge>/gorsel/*.jpg` |
| `docs/harita/onizleme/<kimlik>-*.png` | `harita/<bolge>/onizleme/<kimlik>-*.png` |
| `docs/harita/prompt/<kimlik>.md` | `harita/<bolge>/prompt/<kimlik>.md` |
| `data/maps/duzeltme/` | `harita/<bolge>/duzeltme/` (şimdilik boş; bölge README'sinde anlatılır) |
| `docs/harita/*` (kök: DENGE, şartname, görev/tasarım, denetimler, `terrain-ek.json`, prototip…) | `harita/belgeler/*` |
| `docs/harita/README.md`, `docs/harita/referans/<bolge>/README.md` | `harita/belgeler/README.md`, `harita/<bolge>/README.md` (üretilen) |
| `data/harita-bolgeleri.json`, `data/harita-referans.json` | `harita/_ortak/` |
| `public/maps/<bolge>/*.webp` | aynı (üretilen; her bölgede "elle düzenlenmez" README'si) |

`docs/harita/` ve `data/maps/` boşaldı, kaldırıldı. H0 envanteri: `docs/sabah/harita-yol-envanteri.md`.

**Doğrulama:** 21 haritanın yüklenmiş nesnesi taşımadan önce ve sonra **bayt bayt aynı**; "ilk gün" ve Volkan Seferi zincirleri taşıma öncesiyle aynı; `harita-gorsel` mevcut görseli koruyor; yol/bölge eşleşmesi testi eklendi; tam test **158 dosya / 1524 test yeşil**; ana parça **420,87 kB**; `npm run varlik-indeks` çıktısında "bulunamadı" yok; check:harita **208/0**, check:ses **15/0** (`0d275ec`).

### Karar bekleyenler

1. **Harita dışı belgeler de `harita/belgeler/`'de:** görev "docs/harita kökündeki her şey" dediği için `BUYU-DENETIMI*.md`, `SALDIRI-DENETIMI.md`, `UPCAST.md`, `ALT-IRK-GORSEL.md`, `canavar-listesi.csv` da taşındı. İstenirse bunlar `docs/`'a alınabilir.
2. **`kale-baskini.json` `tasarim` notu** eski `docs/harita/SEFER-TASARIMI.md` yolunu anıyor; yüklenen nesne birebir aynı kalsın diye değiştirilmedi.
3. **Geçmiş kayıtlar** (DECISIONS.md, eski sabah raporları, `docs/sabah/` envanterleri, DENGE.md'deki eski notlar) eski yolları anmaya devam ediyor (tarihçe).

## Kuyruk 19B — eksik işler: temizlik, harita klasörleri, dinlenme düğümü: son özet (yapıştırılabilir)

**Görev metni tam geldi** (son satır "Kuyruk sonu:"). `assets-ham/`'a dokunulmadı (yalnızca `.gitignore`'a `assets-ham/` satırı eklendi; git'teki dosyalar etkilenmez).

| Görev | Commit | Ne yapıldı |
|---|---|---|
| M0 | `ff28b3e` | `docs/sabah/harita-klasorleri-envanteri.md`: harita klasörleri (yol, dosya, boyut, başvuran) ve `docs/harita/ornek/` için dosya dosya karar. |
| M1–M4 | `ff28b3e`, `916b07a` | Tek düzen (CLAUDE.md "Harita klasörleri", `docs/harita/README.md`): `data/maps/<kimlik>.json`, `data/maps/duzeltme/` (README), `docs/harita/referans/<bolge>/`, `public/maps/<bolge>/`, `docs/harita/onizleme/<kimlik>-*.png`, `docs/harita/prompt/<kimlik>.md`, `docs/harita/`. `harita-referans`, testler, `varlik-indeks`, belgeler yeni yollarda; `npm run varlik-indeks` çıktısında "bulunamadı" yok. |
| T2–T3 | `5d6be38` | `harita-gorsel` kaynak yoksa mevcut görseli korur + uyarı; yer tutucu yalnızca görsel yoksa ya da `--yer-tutucu` ile (`artSourcePlan`, test). Bölge adları aynı. |
| T1 | `e0bb2e4` | **"Temizlik: kullanılmayan dosyalar"** (tek `git revert` ile geri alınır): 16 dosya, ≈5,0 MB. |
| V6 | `6178a83` | "Dinlenme" düğümü (kimlik `kamp`): uzun dinlenme açmaz, bir kez sınıra sayılmayan kısa dinlenme; düşmanlar asıl kartlara doğru; zincir hedefte. Ekran görüntüsü `docs/sabah/v6b-sefer-dinlenme.png`. |

**Taşınan / kaldırılan klasörler:** `docs/harita/ornek/` (dağıtıldı, boşalınca kalktı), `docs/harita/maps/` (boş, kaldırıldı); `docs/harita/referans/<bolge>/` içindeki ızgara PNG'leri → `docs/harita/onizleme/`, prompt'lar → `docs/harita/prompt/`; `docs/sabah/v1-*-izgara.png` (4 dosya, önizlemelerle aynı hash) kaldırıldı. Çakışan (aynı adlı farklı içerik) dosya çıkmadı.

**Silinen dosyalar (T1):**

| Dosya | Boyut |
|---|---:|
| `docs/sabah/k13b-yuzey-araci-masaustu.png` | 1,2 MB |
| `docs/sabah/r1-rozetsiz.png` | 540 kB |
| `docs/sabah/k13b-yuzey-araci-mobil.png` | 443 kB |
| `docs/sabah/k21-inceleme.png` | 398 kB |
| `docs/sabah/k21-drow.png` | 301 kB |
| `docs/harita/ornek/ver_sehir-meydani.jpg` | 279 kB |
| `docs/harita/ornek/ver_gemi.jpg` | 228 kB |
| `docs/harita/ornek/ver_taverna.jpg` | 227 kB |
| `docs/harita/ornek/ver_bataklik.jpg` | 206 kB |
| `docs/harita/ornek/ver_dag.jpg` | 203 kB |
| `docs/harita/ornek/ver_ada.jpg` | 200 kB |
| `docs/harita/ornek/ver_orman.jpg` | 192 kB |
| `docs/harita/ornek/ver_magara.jpg` | 187 kB |
| `docs/harita/ornek/ver_dungeon.jpg` | 180 kB |
| `docs/harita/ornek/ver_kale.jpg` | 173 kB |
| `docs/harita/ornek/ver_buzul.jpg` | 171 kB |

Korunanlar (kullanılmayan listesinde ama kural gereği): `data/ses-adlari.json` (veri, belgede adı geçiyor), `docs/sabah/l6-*` (14) ve `l7-omuz-*` (4) (eski raporda desenle tek tek sayılıyor), `docs/sabah/m2-mini-harita-mobil.png` (raporda adı geçiyor), `assets-ham/` altındakiler.

**Sefer zinciri (60 tohum):** 3. sv Normal **%50** / Kolay **%80**, 5. sv Normal **%48** / Kolay **%83**. Dört satır da hedefte (3 deneme). Tek savaş: salon 98/100, tapınak 97/88, köprü 100/100, demirhane 100/100 (3./5. sv); ejder ortak senaryo 73/82. Ayrıntı `docs/harita/DENGE.md`.

**Doğrulama:** tam test **158 dosya / 1524 test yeşil**; check:harita **208/0**, check:ses **15/0**; ana parça **420,8 kB**; hızlı regresyon: eski "ilk gün" zinciri (10 tohum) V6 öncesiyle bit bit aynı.

### Karar bekleyenler

1. **`assets-ham/` git'te hâlâ izleniyor:** `.gitignore` satırı yalnızca yeni dosyaları dışarıda tutar; depodan çıkarmak için yerelde `git rm -r --cached assets-ham` gerekir (sizin işiniz; bu kuyrukta dokunulmadı).
2. **Serbest kısa dinlenme:** Normal'de iki kısa dinlenme hakkı ilk savaşlarda bitiyordu; düğüme veriden bir kez sınıra sayılmayan kısa dinlenme (`kisaDinlenme`) eklendi. Ev kuralının kendisi değişmedi.
3. **Eski sefer kayıtları:** K19 "Kül Kampı" kaydı kendi güzergâhını taşıdığından uzun dinlenmeli sürer (kayıttaki ad "Kül Kampı"); kamp öncesi kayıtta düğüm karanlık görünür.
4. **Sefer haritasında** parti işareti "Dinlenme" düğümündeyken "Kanyon Köprüsü" adına biraz biniyor (verilen konum 0,14; 0,40). İstenirse etiket ya da işaret kaydırılır.
5. **`docs/harita/referans/col/col-klasik(-aksam).jpg`** artık kaynak: `npm run harita-gorsel -- col` bunları ortadan kırparak yeniden işler (sonuç bugünküyle neredeyse aynı).

## Kuyruk 19 — Düzen, klasörleme, temizlik, sefere dinlenme: son özet (yapıştırılabilir)

**Not:** görev metni D3'ün ortasında kesildi ("her harita,"); D4 ve V6'nın metni gelmedi. En makul okuma uygulandı (DECISIONS.md): D3 harita görsel indeksi + README'ler, D4 yalnızca temizlik **önerisi** (hiçbir şey silinmedi), V6 köprü–demirhane arasına dinlenme durağı.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| D0 | `a4890a8` | `npm run varlik-envanter`: 1512 dosya (254 MB) → `docs/VARLIK-ENVANTERI.md` (yol, boyut, başvuran: kod/test/veri/betik/belge); kullanılmayan 100 dosya (90 MB) → `docs/sabah/kullanilmayan-dosyalar.md`. |
| D1 | `de48c8e` | 30 harita görseli `git mv` ile bölge klasörlerine: `public/maps/<bolge>/<bolge>-<ad>.webp` (ASCII); kayıtlarda `bolge` + `gorsel`, **kimlikler aynı**, kayıt sürümü aynı. Volkan adları görevdeki gibi (`volkan-portal-salonu`, `-tapinak`, `-kopru`, `-demirhane`, `-boss`, ödül sahnesi `-hazine`). Referans çıktıları `docs/harita/referans/<bolge>/`'e. Boş `derinlikler` bölgesi üç kökte README ile (6 planlanan ad). |
| D2 | `de48c8e` | `harita-gorsel` kimlikle çalışır, kaynağı bölge klasöründen bulur (ham → referans jpg → yer tutucu); `harita-referans`, testler (`maps.test`, `mapArt.test`), şartname ve CLAUDE.md yolları güncellendi; `validateMap` ad kuralını denetler. |
| D3 | `de48c8e` | `npm run varlik-indeks` → `docs/VARLIK-HARITASI.md` (bölge başına harita, varyant, işlenmiş/kaynak/ham/ızgara durumu, planlananlar, sahneler) + bölge README'leri; bölgeler `data/harita-bolgeleri.json`. |
| D4 | — | Temizlik yalnızca öneri (aşağıda); silme yok. |
| V6 | `8692632` | "Kül Kampı" dinlenme durağı (13 sa yürüyüş, 22:00 varış, uzun dinlenme açık). Düğüm haritası simgeli düğüm; düğüm durumu kimlikle (eski 6 duraklı kayıt bozulmaz). Ekran görüntüsü `docs/sabah/v6-sefer-kamp.png`. |

**Zincir (60 tohum):** 3. sv Normal **%78** / Kolay %85, 5. sv Normal **%73** / Kolay %85. Normal iki seviyede de hedefin (45–65) üstünde; üç denemeden sonra bırakıldı (`docs/harita/DENGE.md`). Ejder eşlikçisi çok hassas (3. sv'de bir hell hound %78 → %30).

**Doğrulama:** tam test **158 dosya / 1522 test yeşil**; check:harita **208/0**, check:ses **15/0** (taşıma sonrası, `de48c8e`); ana parça **420,8 kB**. Oyun motoru değişmedi (yalnızca veri, harita kayıt alanları ve yol düzeni); eski kayıtlar görseli kimlikten güncel veriden bulur.

### Karar bekleyenler

1. **Eksik görev metni:** D3'ün devamı, D4 ve V6 metni gelmedi; yapılan okumalar DECISIONS.md'de. Farklı bir şey istendiyse belirtin.
2. **Temizlik (D4) önerisi:** kullanılmayan 100 dosyadan büyükleri: 60 işlenmemiş ham zar teması (`assets-ham/zarlar/`, ≈85 MB; yalnızca `klasik` kullanılıyor), eski rapor ekran görüntüleri (`docs/sabah/l6-*`, `l7-*`, `k13b-*`, `k21-*`…), `docs/harita/ornek/ver_*.jpg` (12 eski örnek), `data/ses-adlari.json`. Silinsin mi, depodan çıkarılıp (ör. `assets-ham` → depo dışı) README ile mi anlatılsın?
3. **`assets-ham` depoda:** görevde "depo dışı ham" dendi, ama `assets-ham/` (158 dosya, 158 MB) şu an depoda. `assets-ham/harita/<bolge>/` yalnızca README taşıyor; geri kalanın depo dışına alınması ayrı karar.
4. **Bölge adları:** tema bazlı seçildi (`col`, `dag`, `orman`, `bataklik`, `deniz`, `kale`, `sehir`, `yeralti`, `volkan`, `vitrin`, `derinlikler`); klasik 15×7 haritalar `<bolge>-klasik`. "klasik" adlı ayrı bir bölge istenirse yalnızca `scripts/harita-bolge-tasi.py` tablosu ve kayıtlar değişir.
5. **`harita-gorsel` tehlikesi (eski davranış):** kaynak yoksa yer tutucu yazar ve mevcut gerçek görseli ezer (denemede Volkan görseli ezildi, git'ten geri alındı). Öneri: mevcut görsel varsa yer tutucuyu yalnızca `--yer-tutucu` ile yazmak.
6. **Sefer dengesi:** Normal %78/%73 (hedef üstü). Ejder savaşı bir canavarla sert sıçradığı için ince ayar listeyle zor; efsanevi eylem gelince yeniden ölçülmeli.
7. **Ödül sahnesi görseli:** artık `public/maps/volkan/volkan-hazine.webp` (kaynak `docs/harita/referans/volkan/volkan-hazine.jpg`; komut `npm run harita-gorsel -- volkan-hazine`).

## Kuyruk 18 — Volkan Seferi (V0–V5), son özet (yapıştırılabilir)

**V0 atlandı, V1–V5 yapıldı.** Dal `claude/rpg-battle-project-wu0f4f`, kayıt sürümü artmadı.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| V0 | — | `yuzey-alev-4` depoda yok, atlandı. |
| V1 | `9253852` | 4 harita: Işınlanma Salonu, Lav Tapınağı, Kanyon Köprüsü (21×11), Volkanik Demirhane (31×17; çıkışa yalnızca taş zinciri, 2 yağ havuzu, fıçılar). Seçicide "Volkan Seferi" grubu. Yeni hedef türü **VEYA** (düşmanları yen VEYA herkes çıkışa / salonda 3 malzemeyi üniteye taşı). Izgara görselleri `docs/sabah/v1-<ad>-izgara.png`. |
| V2 | `f3cbc0d`, `717a1c6`, `51dc56d` | Sefer motoru: `data/seferler.json` → yolculuk güzergâhı (ikinci motor yok; ilerleme yolculuk kaydında). Ejder düğümü mevcut Volkan "uyuyan ejderha" haritası + SRD Red Dragon Wyrmling; giriş/çıkış sefer verisinde. |
| V3+V4 | `0649a20` | Sefer düğüm haritası (renk şeritleri veriden, kesikli etiketli kenarlar, karanlık/parlak/güncel düğüm, parti işareti) ve ödül sahnesi ("Geri ışınla" seferi bitirir, ana ekrana döner). Game Master ekranında her zaman açık "Sefer" paneli; bayrak açıkken yolculuk listesinde de var. Ekran görüntüsü `docs/sabah/v4-sefer-ekrani.png`. |
| V5 | `f5ac528`, `5b43f29` | Denge (yalnızca düşman listeleri) + Sefer düğmesinin tarayıcı kontrollerini bozması düzeltildi. |

**Zincir (60 tohum, standart parti):** 3. sv Normal **%53** / Kolay **%83**; 5. sv Normal **%63** / Kolay **%90** (hedef 70–85'in üstünde, bırakıldı). İlk ölçümde hepsi %0'dı (seferde dinlenme yeri yok). Tek savaş (dinlenmiş, 40 tohum): salon/tapınak/köprü/demirhane 3. sv 100/100/100/100, 5. sv 100/98/100/100. Ayrıntı `docs/harita/DENGE.md`.

**Doğrulama:** tam test **158 dosya / 1521 test yeşil**; check:harita **208/0**, check:ses **15/0** (`5b43f29`); ana parça **420,8 kB**; yeni haritalarda ulaşılamaz altıgen yok (test), yapay zekâ her haritayı iki taraftan oynadı (simülasyon). VEYA'sız eski senaryolar bit bit aynı (Çöl/Orman/Kale/Kale Baskını).

### Karar bekleyenler

1. **Görseller yok:** `docs/harita/referans/<ad>.jpg` (4 harita + `odul-sahnesi.jpg`) depoda yoktu; haritalar verilen koordinatlarla kuruldu, görselleri yer tutucu. Gelince: `npm run harita-gorsel -- isinlanma-salonu lav-tapinagi kanyon-koprusu volkanik-demirhane odul-sahnesi` (ortadan kırpma hazır). Zemin, gerçek görsele göre yeniden gözden geçirilmeli (özellikle lav sınırları ve merdivenler).
2. **"Ejder Yuvası" haritası depoda yok** (bu dalda da main'de de). Ejder düğümü mevcut Volkan / uyuyan ejderha varyantını kullanıyor; giriş batı, çıkış doğu sefer verisinde. Gerçek harita gelirse yalnızca `data/seferler.json` düğümü değişir.
3. **Seferde dinlenme yeri yok:** beş savaş uzun dinlenmesiz. Düşmanlar bu yüzden epey hafif (ör. 3. sv demirhane 2 scout + 2 cultist + 1 mephit). Öneri: köprü ile demirhane arasına bir dinlenme düğümü; o zaman listeler büyütülebilir.
4. **5. sv Kolay %90:** Kolay'ın diriltme/sınırsız kısa dinlenme kuralından; düşman ayarıyla Normal bozulmadan düşmüyor.
5. **Ödül:** SRD'de hazine tablosu yok; sabit ödül (400 altın, 2 iksir, Cloak of Protection, Potion of Resistance). Eşyalar yolculuk kaydında kalıyor, karaktere/savaşa geçmiyor.
6. **Demirhane ikincil hedefi (fırını söndür) yapılmadı:** su/söndürme mekaniği nesnelerde yok.
7. **Ejder:** Red Dragon Wyrmling (SRD, CR 4), efsanevi eylem yok; uyuyor, eşlikçi 3. sv 1 kobold, 5. sv 1 hell hound.
8. **Kayıt tek yuva:** yolculuk sürerken seferi açmak o yolculuğu gösterir; ayrı sefer yuvası istenirse yeni anahtar gerekir.

## Kuyruk 16 — son özet (yapıştırılabilir)

**Beş görevden dördü yapıldı, biri atlandı** (K16A, K16B, K16D, K16E yapıldı; K16C: `yuzey-alev-4` depoda yok, atlandı). Her görev ayrı commit, `claude/rpg-battle-project-wu0f4f` dalında ve gönderildi; `wip/` dalı yok.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| K16A | `eb6f939` | Sprite alanları tek katmanda: altıgen başına tek tür (öncelik alev > patlama > yağ > gres > buz > su > zehir > buhar > sis > ağ). Taban önbellekli tuvalde (yalnızca yüzey değişince): sıvı/katı tam opak (yağ 0,95, neredeyse siyah), dışa bulanık hale, 1 px iç kenar (su/buz açık, yağ/gres koyu). `sprite-ice`'a magenta anahtar halesi (sentetik test). |
| K16B | `2c317cd`, `5aa772d` | "Ortamlar Diyarı" 31×17 vitrin haritası: bütün 31 zemin harfi, 8 bölge, ortada 9 yüzey türü (3×3; su+buz ve yağ+alev bitişik), nesneler. Harita verisinde hazır yüzeyler (`surfaces`), seçicide "Test ve vitrin" grubu, denge dışı. Ek: ses eşlemesi ve canavar ortamları (tam testte yakalandı). |
| K16C | — | Atlandı: `yuzey-alev-4` yok. Gelince eşlemeye ağırlık 0,5 ile eklenir; alt kenara hizalı çizim için yükseklik oranı ayarı gerekecek. |
| K16D | `ea9e061` | Devriye (grup `route`/`pause`, `patrol_moved`), düşman YZ'si hedef koşucusunu/çıkışı keser, barut fıçısını (alanında ≥ 2 kahraman, 0 müttefik) hedefler. Kale Baskını devriyesine rota. |
| K16E | `050fce7` | Kural sürümü (`kuralSurumu`; yoksa 1). Sürüm 2: Prone saldırısı mesafeyle, Frightened yalnızca kaynak görüş hattındayken (saldırı + yetenek kontrolü, kaynağa yaklaşamaz), Invisible inisiyatif avantajı. |

**Doğrulama:**
- Tam test kuyruk sonunda: **156 dosya / 1511 test yeşil** (ilk koşuda 2 hata: yeni haritanın ses eşlemesi ve canavar ortamı eksikti; `5aa772d` ile düzeltildi, ikinci koşu yeşil).
- check:harita / check:ses: K16B (`2c317cd`) ve son kod commit'i (`5aa772d`) 192/0 ve 15/0 (yeni haritayla 4 kontrol fazla).
- Ana parça **419,1 kB** (≤ 440).
- Regresyon: K16B ve K16D'de Çöl/Orman/Kale/Mağara bit bit aynı; K16E'de `KURAL_SURUMU=1` ile HEAD'e bit bit aynı.

**K16A — kare süresi (headless Chromium, yazılım çizimi; 5 sn, ms):**

| Durum | Görsel | Ortalama | p95 | Hedef |
|---|---|---|---|---|
| 15×7, animasyon açık | 117 | **16,6** | 16,8 | ≤ 20 |
| 48×28 (bütün altıgenler), animasyon açık | 1964 | **23,6** | 50,0 | ≤ 30 |
| 48×28, animasyon kapalı | 1136 | 16,6 | 16,8 | — |

Maske yok (önceki denemede 71 ms); sis/zehir/buharın ikinci kopyası altıgenlerin yarısında (48×28: 34 → 23,6 ms).

**Ekran görüntüleri:** `docs/sabah/k16a-yuzeyler.png` (su 4×4, buz 4×4, yağ 3×3, alev 3×3, gres 3×3, sis 4×4, zehir 3×3), `docs/sabah/k16a-su-buz-sinir.png`, `docs/sabah/k16a-yag-alev-sinir.png`, `docs/sabah/k16a-zehir-yakin.png`; oyunda Ortamlar Diyarı: `docs/sabah/k16b-genel.png`, `k16b-meydan-ust.png`, `k16b-meydan-alt.png`, `k16b-orman-bataklik.png`, `k16b-kale-dag.png`, `k16b-kar-volkan.png`, `k16b-col-magara.png`.
Kabul: sıvı/katı iç altıgenlerde zemin görünmüyor, dış çevre zemine eriyor, türler birbirine binmiyor. **Zehir sprite'ının içinde ince magenta çizgiler duruyor** (depodaki dosya eski araçla işlenmiş): `npm run sprite-ice` ile ham görsel yeniden işlenince yeni magenta hale adımı temizler.

**K16D — Kale Baskını (30 tohum; hobgoblin / insan; hedef 3. sv %35–55, 5. sv %70–90; ayar yok):**

| Durum | 3. seviye | 5. seviye |
|---|---|---|
| K15A (önce) | 40% / 57% | 93% / 80% |
| + kesme ve barut (rota yok) | 60% / 60% | 97% / 83% |
| + devriye rotası (uygulanan) | **53% / 50%** | **87% / 80%** |

**K16E — durum denetimi önce/sonra (kural sürümü 1 → 2; 30 tohum, 3. seviye; parti kazanma):**

| Parti | Çöl | Orman | Kale | Mağara |
|---|---|---|---|---|
| standart | 100 → 100 | 100 → 100 | 93 → 93 | 80 → 80 |
| monk (Open Hand Technique) | 77 → 83 | 77 → 77 | 97 → 97 | 60 → 63 |
| rogue (Cunning Strike) | 80 → 80 | 73 → 73 | 97 → 97 | 73 → 73 |

Open Hand Technique: Monk bitişikten vurduğu için iki sürümde de avantajlı; değişen, partinin bitişikten menzilli saldırısı (dezavantaj → avantaj, yakın düşman dezavantajıyla normal) ve 10 ft erişimli yakın dövüş (avantaj → dezavantaj). Cunning Strike (Trip): uzaktan yay saldırısı iki sürümde de dezavantajlı; pratikte değişiklik yok.

**Karar bekleyenler (Kuyruk 16):**
- **Zehir sprite'ı:** magenta artığı dosyanın içinde; ham görseli yeni `sprite-ice` ile yeniden işle.
- **K16C:** `yuzey-alev-4` ekleyince haber ver (ağırlık 0,5 ve alt kenara hizalı çizim hazırlanacak).
- **Vitrin haritası bölge boyutu:** üst/alt banttaki 4 bölge 9×5/8×5 (6×6 yerine ≥ 40 altıgen); meydana iki sıra yüzey sığsın diye. İstenirse meydan tek sıraya inip bantlar 6 satıra çıkar.
- **Kayıt sürümü:** `kuralSurumu` isteğe bağlı alan olduğu için `SAVE_VERSION` artırılmadı (eski kayıt = sürüm 1). İstenirse 21.
- **Prone sürünme ve isteğe bağlı yere yatma** uygulanmadı (motor yürümeden önce ayağa kaldırır); ayrı görev olabilir.
- **Kale Baskını:** rotasız ara ölçümde parti güçleniyordu (düşmanlar kuleye en yakını kovalıyor); devriyeyle dengede. Başka sızma haritalarında kesme davranışı yeniden ölçülmeli.

## Kuyruk 17 — son özet (yapıştırılabilir)

**İki görev de bitti** (E1 → H). İkisi de daha önce yapılmıştı (Görev E1 `410cfa7`, Görev H `ef17f1c`); baştan yazılmadı, her madde koda ve SRD 5.2.1 metnine karşı yeniden denetlendi ve eksikler kapatıldı. Commit'ler `claude/rpg-battle-project-wu0f4f` dalında ve gönderildi; `wip/` dalı yok.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| E1 | `96c6812`, `7ae610f` | Denetim: her madde yerinde. **Bulunan hata:** `npm run check:icerik` çöküyordu (EN metinleri ayrı parçaya ayrılınca `STRINGS` dışa aktarımı kalkmıştı); `STRINGS_TR` ile düzeltildi, betiği gerçekten çalıştıran test eklendi. |
| H | `fb48b0e` | Incapacitated/Stunned/Paralyzed SRD metniyle tam; eksik tek madde eklendi: inisiyatif atılırken Incapacitated (ve onu içeren durumlar) **dezavantajlı** atar. Frightened/Prone/Invisible raporu `docs/DURUM-DENETIMI.md`. |

**Doğrulama:** tam test kuyruk sonunda bir kez **153 dosya / 1490 test yeşil**; ana parça **418,7 kB** (≤ 440); check:harita 188/0 ve check:ses 15/0 (son commit `fb48b0e`). Hızlı regresyon (H motor değişikliği): Çöl, Orman, Kale, Mağara (3. seviye, 20 tohum) **bit bit aynı**.

**E1 — jenerik alt sınıf şeması (`src/content/schema.ts`, `data/subclasses.json`):**
- Alt sınıf: `id` (küçük harf/rakam/tire, 2–48; SRD ve yüklü paketlerle çakışırsa red, aynı görünen ad iki sınıfta olabilir), `class`, `name` ve `role` (TR/EN), `features`.
- Özellik: `level` (1–20), `name` ve `description` (TR/EN), `status` (`calisir` / `planli` / `hikaye` / `calismiyor`), isteğe bağlı `effect` (class-features.json mekanizmasıyla aynı biçim; bilinmeyen etki red, "çalışır" yalnızca uygulanan etkiyle).
- Etkin seviye = max(seviye, 3).
- Paket: `format`, `version`, `id`, `name`, `author?`, `subclasses`.

**Yükleyici sınırları (`LIMITS`):** dosya 256 KB, en çok 20 paket, paket başına 24 alt sınıf, alt sınıf başına 30 özellik, ad 60 karakter, metin 4000 karakter. Yalnızca JSON, kod çalıştırılmaz; bozuk dosya hata olarak döner, uygulamayı bozmaz; hatalar TR/EN. Ayarlar > Dış içerik: dosya ve klasör seçici, aç/kapa, sil; kayıtlı içerik açılışta yeniden doğrulanır. Silinen içerik: karakter bozulmaz, "içerik eksik", alt sınıf özelliksiz oynar. `.gitignore`: `data/custom/`, `icerik/`; testte yalnızca kurgusal paket (`src/content/fixtures/ornek-paket.json`: "Kehribar Muhafızı", "Sis Yolcusu").

**check:icerik çıktısı (kurgusal paket):** `fighter/kehribar-muhafizi: 4 özellik · çalışır 1, planlı 1, hikâye 1, çalışmıyor 1`, `rogue/sis-yolcusu: 2 özellik · çalışır 1, çalışmıyor 1`; bozuk JSON eklenince "1 hatalı", çıkış kodu 1.

**SRD 12 regresyonu:** 12 alt sınıf × 1–20. seviye kazanılan özellik ve sınıf kiti taşıma öncesi fikstürle birebir aynı (sonradan bilerek değiştirilen F/CLERIC/WIZARD/SORCERER/WARLOCK/BARD/DRUID alt sınıfları testte ayrıca belirtili); 13 içerik testi yeşil.

**H — durum denetimi:**

| Madde | Incap. | Stunned | Paralyzed |
|---|---|---|---|
| Eylem / bonus / tepki yok, konsantrasyon kesilir | ✓ | ✓ | ✓ |
| İnisiyatifte dezavantaj | **eklendi** | **eklendi** | **eklendi** |
| Hız 0 | — | — (5.2.1'de yok) | ✓ |
| STR/DEX save otomatik başarısız, saldırılar avantajlı | — | ✓ | ✓ |
| 5 ft içinden isabet kritik | — | — | ✓ |
| Bitiş (tur / save / kaynağın turu) | ✓ | ✓ | ✓ |

Yalnızca rapor (uygulanmadı):
- **Frightened:** dezavantaj görüş hattı koşulsuz; yetenek kontrollerinde dezavantaj yok; "kaynağa yaklaşamaz" yok.
- **Prone:** mesafe yerine saldırı türüne bakıyor (10 ft erişimli yakın dövüş avantaj alıyor, bitişikten menzilli dezavantaj alıyor; SRD tersini söylüyor).
- **Invisible:** inisiyatifte avantaj yok; "görmeyi gerektiren etki" denetimi genel değil.

Etkilenen özellikler: **6 alt sınıf özelliği** (Berserker Mindless Rage, Intimidating Presence; Land Nature's Sanctuary; Open Hand Technique; Thief Supreme Sneak; Fiend Hurl Through Hell) ve **11 sınıf özelliği** (Rage, Danger Sense, Countercharm, Channel Divinity, Wild Shape, Stunning Strike, Cunning Strike, Evasion, Elusive, Nature's Veil, Eldritch Invocations). Bu turun değişikliği hiçbirini etkilemez.

**Karar bekleyenler (Kuyruk 17):**
- **Kayıt sürümü artırılmadı:** görev "bir artır" diyordu; dış içerik alanı kayda Görev E1'de girmiş ve sürüm o zaman artmıştı (şimdi 20). Bu turda biçim değişmedi. İstenirse 21'e çıkarılır (içerik aynı).
- **Frightened / Prone / Invisible düzeltmeleri:** ayrı görev olarak verilsin mi? Prone ve Frightened düzeltmesi eski senaryoları değiştirebilir (Open Hand Technique, Cunning Strike Prone'u kullanıyor).
- **"Masaüstünde belirli bir klasörden okuma":** tarayıcı uygulaması diske kendiliğinden erişemez; klasör seçiciyle (bir kez seçilir, içindeki JSON'lar yüklenir) ve `npm run check:icerik` (varsayılan `icerik/`) ile karşılandı.

## Kuyruk 15 — son özet (yapıştırılabilir)

**Üç görev de bitti** (K15A → K15B → K15C), her biri ayrı commit, `claude/rpg-battle-project-wu0f4f` dalında ve gönderildi; `wip/` dalı yok.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| K15A | `6c30f6b` | Kale Baskını matrisi (alarm 6/7/8 × parti YZ gizlenmesi açık/kapalı, 3. ve 5. seviye, iki grup, 30 tohum). Seçim: **alarm 6 tur, gizlenme açık** (yalnızca `data/alarm.json` `failRounds` 8 → 6). Yeni sim bayrakları `--alarm-tur`, `--yz-gizlen`. |
| K15B | `05ed749` | Yolculuk: yol oyun içi saat harcar (kamp → mağara 5, mağara → han 6 sa; handa SRD 16 saat kuralıyla uzun dinlenme). Mağara durağında bir bugbear eksik (`JourneyStop.enemies`). Bayrak varsayılan kapalı. |
| K15C | `89bfca5` | Gerçek 25 sprite eşlendi (eksiz ad = `-1`, ağırlık: su-3 0,3). Alan: baskın renkli bulanık taban + %50–75 büyük örtüşen yamalar (dönüş/ayna/varyant hash'ten), kenar yaması küçük ve yarı saydam. CSS animasyon (sis/zehir kayma, alev döngü + titreme, su/buz parlama, buhar yükselme), patlama tek seferlik (`surface_reacted`, barut fıçısı). "Efekt animasyonu" ayarı, hareketi azalt, sekme gizli. Betiklerde Windows `pathToFileURL` testi. |

**Doğrulama:**
- Tam test paketi kuyruk sonunda bir kez: **153 dosya / 1488 test yeşil**.
- check:harita / check:ses: K15A (`6c30f6b`) ve son commit (`89bfca5`) 188/0 ve 15/0.
- Ana parça **418,7 kB** (≤ 440). Savaş parçası 140,7 kB.
- Hızlı regresyon: K15A Çöl/Orman/Kale bit bit aynı (20 tohum). K15B ve K15C motoru değiştirmedi (K15C yalnızca görsel; K15B yalnızca yolculuk verisi ve durak düşman listesi).

**K15A — Kale Baskını (hobgoblin / insan kazanma, 30 tohum; hedef 3. sv %35–55, 5. sv %70–90):**

| Alarm | Gizlenme | 3. seviye | 5. seviye |
|---|---|---|---|
| 6 | kapalı | 7% / 13% | 67% / 60% |
| **6** | **açık** | **40% / 57%** | **93% / 80%** |
| 7 | kapalı | 7% / 20% | 80% / 70% |
| 7 | açık | 53% / 67% | 93% / 87% |
| 8 | kapalı | 23% / 33% | 93% / 80% |
| 8 | açık | 60% / 73% | 93% / 90% |

Tam uyan hücre yok; en yakını 6 + açık (sapma 5 puan: insan 3. sv +2, hobgoblin 5. sv +3; 30 tohum gürültüsü ±9). Hobgoblin 5. seviye gizlenmeli her hücrede %93: sayaç bu satırı oynatmıyor.

**K15B — yolculuk zinciri (3. seviye, 3 savaş, 30 tohum; hedef Kolay %70–85, Normal %45–65):**

| Seçenek | Normal | Kolay |
|---|---|---|
| mevcut | 17% | 60% |
| (a) yalnızca dinlenme/saat | 43% | 53% |
| (b) yalnızca hafif Mağara | 23% | 43% |
| **(c) ikisi (uygulandı)** | **63%** | **80%** |

**K15C — kare süresi (headless Chromium, yazılım çizimi = GPU'suz en kötü durum; 5 sn rAF aralıkları, ms):**

| Durum | Görsel sayısı | Ortalama | p95 | En kötü |
|---|---|---|---|---|
| 48×28, beş tür, bütün altıgenler, animasyon açık | 2246 | 27,1 | 66,6 | 66,8 |
| 48×28, animasyon kapalı | 1135 | 16,6 | 16,7 | 16,8 |
| 15×7 pencere (oyunda geniş harita bu kadarını çizer), animasyon açık | 137 | 17,3 | 16,8 | 33,4 |
| (denenen) bulanık maskeyle 15×7 | 137 | 71,0 | 133,3 | 283,4 |

Maske bu yüzden kaldırıldı; animasyonlar 1/6 sn tıkına hizalı adımlı (harita her karede değil, saniyede ≈6 kez yeniden çizilir).

**Ekran görüntüleri:** `docs/sabah/k15c-sprite-alanlar.png` (sis, su, alev, zehir, buhar), `docs/sabah/k15c-patlama.png`, `docs/sabah/k15c-zehir-yakin.png`, `docs/sabah/k15c-oyun-ici.png` (oyunda Game Master yüzey aracıyla su, alev, zehir, buhar).

**Sprite kenar artıkları:** sis, buhar, su, alev, buz, yağ temiz (yarı saydam kenar pikseli yok, yeşil/magenta yok). **Zehir 1/2'de magenta tonlu piksel %2,4 / %2,8** (bulut kenarlarında ince mor çizgiler, yakın görüntüde belli). Öneri: ham görsel yeşil zeminliyse bu çizim parçası olabilir; değilse `npm run sprite-ice -- --tolerans 90 yuzey-zehir-1 yuzey-zehir-2` ya da `sprite-ice`'a magenta hale temizliği (yeşil hale adımının aynısı, R ve B > G + 30 olan kenar pikseli → komşu ortalaması). Buhar için ayar gerekmiyor.

**Karar bekleyenler (Kuyruk 15):**
- **K15A:** hobgoblin kalesi 5. seviye %93 (hedef üstü +3). İstenirse 5. seviye düşman listesine bir hobgoblin; sayaç bu satırı etkilemiyor.
- **K15B hedef aralığı:** TASARIM tek aralık (%70–85) veriyordu; Kolay %70–85, Normal %45–65 olarak yazıldı. Onay.
- **K15B uzun dinlenme yeri:** "ikinci duraktan sonra" handa (4. durak) olarak yorumlandı; kampta (2. durak) istenirse yol saatleri yeniden düzenlenir ve ölçülür.
- **Zehir sprite'ı:** magenta artığı; ham görseli yeniden işle ya da magenta hale adımı eklensin mi.
- **Alev:** sprite geniş/basık (128×83), yamalar 1,75 ölçekte bile dikeyde turuncu tabanı gösteriyor; daha yüksek bir alev varyantı görünümü iyileştirir.

## Kuyruk 14 — son özet (yapıştırılabilir)

**Dört görev de bitti** (B1 → K14A → SP1 → Y0+Y1+Y4), her biri ayrı commit, `claude/rpg-battle-project-wu0f4f` dalında ve gönderildi; `wip/` dalı yok.

| Görev | Commit | Ne yapıldı |
|---|---|---|
| B1 | `282f9d2` | Eğitimsiz zırhta büyü engeli tek yerde (`castBarrier`). Büyü menüsünde engelli büyü gri + tek satır neden, hedef seçimine girilmiyor; Esc / haritada dışarı dokunma / "Vazgeç" her seçim kipinden çıkarıyor. Ritüel (kurulumda Find Familiar) engeli atlıyordu, düzeltildi. Oluşturucuda kuşanmadan önce uyarı + "Yine de kuşan", kartta "⚠ Eğitimsiz zırh" rozeti. |
| K14A | `131cadd` | Alarm sayacı 8 tur (veride). Sızma haritasında SRD Hide: yürümek gizlenmeyi bozmaz, uyanık düşman pasif Algıyla bulursa çıkar. Parti yapay zekâsı gözcü yakınken gizlenir, gizli ilerler. Düşman yolundaki kapalı kapıyı açar (kilitliyi değil). |
| SP1 | `2e3920c` | `npm run sprite-ice`: yeşil zemin + iç delik + hale + (`--golge-sil`) gölge temizliği, kırpma, en yakın komşu küçültme, WebP. `data/sprite-esleme.json` (sis, ağ, gres, yağ, alev, buhar, buz, su, zehir, patlama; varil, barut varili). Sprite varsa çizilir, yoksa görüntü aynı. Boyutlar `docs/sprite-boyutlari.md`. |
| Y0+Y1+Y4 | `e9eee09` | Yolculuk motoru (komut/olay/reducer, replay, ayrı kayıt `rpg-battle-yolculuk`), 5 duraklı doğrusal güzergâh, yolculuk ekranı (bayrak arkasında, varsayılan kapalı), zincir simülasyonu `npm run sim:zincir`. |

**Doğrulama:**
- Tam test paketi kuyruk sonunda bir kez: **152 dosya / 1482 test yeşil**.
- check:harita / check:ses: B1, K14A ve SP1 commit'lerinde 188/0 ve 15/0; Y commit'inin kontrolü raporun yazıldığı sırada sürüyordu (sonuç sohbette).
- Ana parça **418,4 kB** (≤ 440; kuyruk başında 415,3). Yolculuk ekranı ayrı parça (≈40 kB).
- Hızlı regresyon (eski senaryolar bit bit aynı): B1 (büyücü partisi Çöl/Orman/Mağara), K14A (Çöl/Orman/Kale/Taverna), Y (simulate ayrıştırması: Çöl/Mağara/Kale).
- Ekran görüntüleri: `docs/sabah/b1-zirh-buyu.png`, `docs/sabah/sp1-sprite.png` (sentetik sprite'larla; depoya sprite girmedi), `docs/sabah/y1-yolculuk.png`.

**Ölçümler (30 tohum):**

| | Senaryo | Sonuç | Beklenen |
|---|---|---|---|
| K14A, 3. seviye | Kale Baskını hobgoblin / insan | %60 / %73 | %35–55 |
| K14A, 5. seviye | Kale Baskını hobgoblin / insan | %93 / %90 | %70–90 |
| Y4 zincir, 3. seviye, 3 savaş | Normal / Kolay | %17 / %60 bitirme | %70–85 |

Aralık dışı; kural gereği ayar yapılmadı, öneriler `docs/harita/DENGE.md`'de.

**Karar bekleyenler (Kuyruk 14):**
- **K14A denge:** 3. seviye üstte. Öneri: sayaç 7 tur ya da kule grubuna bir gözcü ya da habersiz görüş 60 → 80 ft (birini seç, yeniden ölç).
- **Gizlenme her yerde SRD'ye geçsin mi?** Şimdi yalnızca uyuyan/habersiz grup olan haritalarda yürümek gizlenmeyi bozmuyor; diğer haritalarda eski kural (yürüyen ortaya çıkar) kaldı ki eski senaryolar değişmesin.
- **B1 kalkan uyarısı** SRD'ye göre "kalkanın AC bonusunu alamazsın" (istenen metindeki büyü/dezavantaj yalnızca zırh için geçerli).
- **SP1:** patlama tek seferlik efekt eşlemede ama çizimi yok (sonraki görev). Sprite gelince `npm run sprite-ice` yeterli.
- **Y4 zincir dengesi** (%17 Normal): (a) Mağara yerine hafif karşılaşma; (b) han uzun dinlenme yeri olsun (saat kuralı için gece konaklama düğümü); (c) Normal'de kısa dinlenme sınırı 3.
- **Yolculuk ↔ karakter deposu:** yolculuk karakter kopyalarıyla ilerliyor; yolculuk bitince sonuç (HP, seviye) depoya yazılsın mı? Seviye atlayan karakterin ASI/büyü seçimleri sihirbazda yapılmalı (Y2+).
- **Yolculukta fiziksel zar** yok (zarlar otomatik); istenirse zar akışı (`useDiceFlow`) bağlanır.

**Kullanıcıdan beklenenler:**
- Sprite'lar: Gemini çıktılarını `assets-ham/sprite/` altına ad kuralıyla (`yuzey-ag.png`, `yuzey-ag-2.png`, `yuzey-sis.png`, `yuzey-gres-1.png`…, `nesne-varil.png`, `nesne-barut-varili.png`) koyup `npm run sprite-ice` (gölgeli olanlar için `npm run sprite-ice -- --golge-sil`). Liste `data/sprite-esleme.json`.
- Yolculuğu denemek için Ayarlar → "Deneysel: Yolculuk".
- Kale Baskını arka planı (önceki kuyruktan): `docs/harita/prompt/kale-baskini.md`.

---

**Gece kuyruğu 13 (K13A → K13B → S2 → S3 → S4 → KB):** altısı da bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok.
- **Commit'ler:** K13A `b581cf5`, K13B `2ac4e75`, S2 `1979151`, S3 `9ce4b0b`, S4 `ca1062b`, KB `90ecb90`, kuyruk sonu (rapor, DENGE, ses eşlemesi) son commit.
- **Doğrulama:**
  - Tam paket bir kez, kuyruk sonunda: **147 dosya / 1462 test yeşil** (KB'nin ses eşlemesi eksikti, kuyruk sonu commit'inde eklendi).
  - check:harita / check:ses: K13B, S2, S3 commit'lerinde 184/0 ve 15/0; KB sonucu aşağıda. S4'ün ayrı kontrolü çalışmadı (KB commit'i S4'ü içeriyor).
  - Ana parça **415,3 kB** (hedef ≤ 440; kuyruk başında 411,8).
  - Kayıt sürümü 20 kaldı (yeni olaylar eklendi, eski olay biçimi değişmedi).
- **Hızlı regresyon:** S2 (Çöl, Mağara, Orman), S3 (Taverna, Taverna arka, Kale, Mağara; masumlu eski `objective` dahil), S4 (Çöl, Orman, Volkan uyuyan ejderha) önceki commit'le **bit bit aynı**.
- **K13A:** S0/J0 karar düzeltmeleri belgelere işlendi (ev kuralı listesi, sefer bayrakları).
- **K13B:** yapay zekâ buhar cezası (suda duran hedefe ateş ×0,5; alan büyüsünde buhar varsa 3 düşman), Stinking Cloud = zehir bulutu yüzeyi, `data/ev-kurallari.json` + Game Master kurulumunda ev kuralları listesi, savaşta "Yüzey yerleştir" aracı (yağ, su, buz, alev, buhar, zehir bulutu, kaygan). Mağara ölçümü DENGE.md'de.
- **S2 — nesne katmanı** (`map.objects`): yağ fıçısı (kırılınca 3 altıgen yağ, ateşle alev), barut fıçısı (patlama ev kuralı: DC 13 DEX, 2d10 ateş, 10 ft; SRD Collapsing Roof ölçeği), sandık (taşınabilir), masa (devrilince yarım örtü), kapı (aç/kapa serbest, kilit DEX Sleight of Hand DC 15, kırılır), mangal (dökülünce alev). SRD nesne AC/HP. Nesne zemini değiştirir (hareket/örtü/görüş tek yerden). Game Master "Nesne yerleştir" aracı savaşta ve kurulumda. Ekran `docs/sabah/s2-nesneler.png`.
- **S3 — hedefler:** defeat, reach, protect, destroy, survive, retrieve; all/any; fail (tur, masum, nesne, korunan, alarm + N tur). Üst şerit ✓/✗, hedef hüzmesi, sonuç ekranı, günlük; Game Master hedef paneli (hazırlar dahil). Hedefsiz savaş eskisiyle aynı. Ekran `docs/sabah/s3-hedefler.png`.
- **S4 — uyuyan gruplar ve alarm:** grup alanı haritada; uyuyan/habersiz üyenin turu atlanır; hasar, gürültü (gök gürültüsü 100 ft, kapı 60 ft, patlama 120 ft) ve pasif Algı (uyuyan −5) alarm verir; alarmlanan grup dezavantajlı inisiyatifle sıraya girer (SRD Surprise); komşuya haber yalnızca ev kuralı `alarmKosusu`. Game Master grup paneli ve "grubunu alarmla". Sim `--alarm hemen|yok`.
- **KB — Kale Baskını** (`kale-baskini`, 31×17): orman kenarı, hendek ve dış kapı, avluda kuyu ve su, koğuş (uyuyor), devriye ve güneydoğu kulesi (habersiz), mahzende 3 yağ + 1 barut fıçısı, iç kapı (demir kale kapısı AC 19, HP 27, dışarıdan görünmez), kuzeydoğu kulesi hedef. Hedef any(iç kapıyı kır, kuleye çık), alarmdan 6 tur sonra başarısız; sefer bayrağı barut patlaması + alarm koşusu. İki karşılaşma × 3./5. seviye (1700–3600 XP). Yer tutucu görsel + Gemini referans paketi `docs/harita/referans/kale-baskini*`. Ekranlar `docs/sabah/kb-kale-baskini.png`, `docs/sabah/kb-kurulum.png` (S4 grup paneli de burada).
  - Yol üstünde bulunan iki açık düzeltildi: nesneye saldırıda görüş hattı yoktu (okçular duvar arkasındaki kapıyı vuruyordu); iç kapı dış kapıyla aynı hizadaydı.
- **30 tohum ölçümü** (`docs/harita/DENGE.md`):

| Parti, seviye | Senaryo | Sessiz giriş | Tam alarm | Normal |
|---|---|---|---|---|
| standart 3 | Hobgoblin kalesi | 100% | 87% (ölüm 23%) | 7% |
| standart 3 | İnsan muhafızlar | 100% | 83% (berabere 10%) | 13% |
| standart 5 | Hobgoblin kalesi | 100% | 100% | 67% |
| standart 5 | İnsan muhafızlar | 100% | 100% | 60% |

  Büyücü partisi, 5. seviye, yüzey açık/kapalı: hobgoblin 60%/60%, insan 80%/70%.

- **Eksik sprite listesi** (hepsi yer tutucu: renkli altıgen + emoji):
  - S0 §1.6 zemin desenleri: `yuzey-yag`, `yuzey-buz`, `yuzey-su`, `yuzey-asit`, `yuzey-diken`, `yuzey-kaygan`; döngüler `bulut-zehir`, `bulut-buhar`, `alev-zemin`; tek seferlik `tepki-tutusma`, `tepki-sonme`, `tepki-yildirim-su`, `tepki-donma`.
  - Nesneler (S2/KB): yağ fıçısı, barut fıçısı, sandık (yerde/taşınırken), masa (dik/devrik), kapı (açık/kapalı/kilitli/kırık), kale kapısı (açık/kapalı/kilitli/kırık), mangal (yanan/devrik); kırılma ve patlama efektleri.
  - S3/S4: hedef işareti (şimdilik mavi hüzme), habersiz jeton işareti (şimdilik "?"), alarm efekti.
  - KB arka planı: Gemini görseli kullanıcıda (`docs/harita/prompt/kale-baskini.md`).

**Gece kuyruğu 12 (Z1 → Z2 → M2 → HG1 → Z3 → Z4 → Y1):** yedisi de bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok (Z4'ün geçici `wip/main-birlestirme-denemesi` dalı silindi, gönderilmedi).
- **Commit'ler:** Z1 `11d7c27`, Z2 `483ae49`, M2 `5c66070`, HG1 `0cd083f`, Z3 `0a85ed7`, Z4 `8182c58`, Y1 `eb341eb`.
- **Doğrulama:**
  - Kayıt sürümü 20 kaldı.
  - Son tam paket: **143 dosya / 1431 test yeşil**.
  - check:harita / check:ses: M2, HG1, Z1, Y1 commit'lerinde 184/0 ve 15/0. Z2'nin kontrolü ayrıca çalışmadı; Y1 commit'i Z2'yi içeriyor.
  - Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0).
  - Ana parça **411,8 kB** (hedef ≤ 440).
- **Z1 — renk kararları:**
  - Drow varsayılan paleti **D** (gece-mavi).
  - Erkek Dragonborn White eski K8b yönteminde: tek veri satırı. Maskesiz olduğu için beyazlık kıyafete de yansır (K8b gibi).
  - Taşmalara dokunulmadı.
  - Goliath kafa görseli kutuyla ±2 px eşleşirse ölçeklenmez (×1); değilse eski ölçekleme ve uyarı. Mevcut görseller hâlâ ×1,93–2,1 ölçekleniyor ve uyarı veriyor.
  - Ekran görüntüsü `docs/sabah/z1-renk.png`. Renk işi kapandı.
- **Z2 — üç kural düzeltmesi:**
  - **Powerful Build:** SRD taşıma tablosundaki boyut çarpanıyla Goliath "bir boy büyük" (Medium → Large): kapasite, kademeli eşikler ve sürükleme/itme sınırı ×2. Hangi türün bu özelliği taşıdığı SRD tür metninden test ediliyor.
  - **Thirsting Blade:** zaten K13'te SRD'ye göre (pact silahıyla); kod değişmedi.
  - **Cutting Words:** Bard artık zarı atmadan önce "saldırı zarından" ya da "hasardan" düşmeyi seçiyor (SRD 5.2.1: iki ayrı tetik). Saldırıya uygulanan zar isabeti çeviremezse hasar azalmıyor; eskiden zar atıldıktan sonra en yararlısı seçiliyordu (cömertti).
- **M2:** mini haritada pencere sürüklenir (fare + dokunma), dışına dokunuş oraya gider, takip o tur durur. Dokunmatik sürüklemeden sonra sonraki dokunuşun kaybolması hatası bulundu ve düzeltildi. Ekran görüntüleri `docs/sabah/m2-mini-harita-masaustu.png`, `-mobil.png`.
- **HG1:**
  - Şartname `docs/harita/gorsel-sartnamesi.md`.
  - Her geniş harita için `docs/harita/onizleme/<harita>-izgara.png`, `-izgarasiz.png`, `docs/harita/prompt/<harita>.md` (`npm run harita-referans`; Kuyruk 19B yolları).
  - `npm run harita-gorsel` `assets-ham/harita/<harita>.png` varsa boyut ve oranı denetler: %0,5–3 sapmada uyarı, %3 üstünde hata ve dosya yazılmaz. Sonra WebP'ye çevirir.
  - **Kullanıcının yapacakları:**
    1. Prompt dosyasını aç.
    2. Gemini'ye ızgarasız referansı, Klasik stil örneğini ve İngilizce metni ver.
    3. Çıktıyı `assets-ham/harita/<harita>.png` olarak kaydet.
    4. `npm run harita-gorsel -- <harita>` çalıştır ve oyunda ⤢ ile kontrol et.
- **Z3:** J0 ve S0 belgelerinin başına "Kararlar" yazıldı, "Karar bekleyenler" kapandı. Kullanıcının karar vermediği maddeler "Claude kararı" olarak işaretlendi: rota 6–8 durak, zincir dengesi %70–85, alev yayılması/fıçı patlaması/alarm koşusu/kuşatma yok, yüzeyler durağa taşınmaz. SRD dışı 97 alt sınıf varsayılan pakete girmez (DECISIONS).
- **Z4:** çatışma yok. main (`fca3ebe`) zaten bu dalın atası; `logo-mobil-zarsiz.jpg` main'de değil bu dalda (`e63837c`). main ← dal yönü çatışmasız birleşir (564 dosya). Ayrıntı aşağıda.
- **Y1 — yüzey sistemi çekirdeği** (`src/battle/surfaces.ts`, `data/yuzeyler.json`):
  - **Yüzeyler:** yağ, su, buz, alev, yanan ağ, buhar, zehir bulutu. Mevcut `map.zones` katmanında; girme ve tur tetikleri, zorlu zemin, örtü ve çizim aynı yoldan.
  - **Tepkimeler:**
    - yağ + ateş → alev;
    - ağ + ateş → yanan ağ (SRD);
    - buz + ateş → su;
    - su + ateş → buhar;
    - zehir bulutu (Stinking Cloud dahil) + ateş → patlama (2d6 ateş, DEX yarıya), bulut kalkar;
    - su + soğuk → buz;
    - su + yıldırım → bağlı ≤ 7 su altıgeni;
    - Sleet Storm alevi söndürür (SRD).
  - **Teknik:** tepkime derinliği 1. Olay tabanlı ve replay uyumlu; zarlar zar modunu izliyor (elle zar testi var). Bayrak `yuzeyEtkilesimi` varsayılan açık.
  - **Yapay zekâ:** tehlikeli yüzeyi risk olarak görür, 50'nin altında kaldığı için kazanç varsa girer.
  - **Arayüz:** geçici renkli yer tutucu + simge, bilgi baloncuğunda "yüzey: Buz (10 tur) — ev kuralı". Ekran görüntüsü `docs/sabah/y1-yuzeyler.png`.
  - **Testler:** 13 test (her tepkime, alev 5 ateş, buzda Prone, söndürme, bayrak, zar defteri, geniş haritada yayılım, yapay zekâ riski, kısa savaş).
  - **Regresyon:** tablo aşağıda.
  - **SRD'den sapmalar / kural dışı:**
    - Grease SRD'de yanmaz: yağ sayılmadı.
    - Yağ ve zehir bulutu yüzeyinin mevcut büyülerde kaynağı yok: Game Master `place_surface` komutu (arayüz düğmesi yok).
    - Ice Storm ve Wall of Fire oyunda yok.
    - Lightning Bolt verisindeki eksik `lightning` türü eklendi (dirençler artık işliyor).
    - Ev kuralları: su, buz, buhar, patlama, suda yıldırım.
    - Gust of Wind bulut dağıtmıyor.
    - Yanan ağ altıgenindeki Restrained bitmiyor.
  - **Eksik sprite'lar (üretilmedi, yer tutucu renk + emoji):**
    - zemin döngüleri: yağ birikintisi, su yüzeyi, buz, zemin alevi, yanan ağ, buhar bulutu, zehir bulutu;
    - tek seferlik tepkime efektleri: tutuşma, buharlaşma, donma, erime, patlama, suda yıldırım, söndürme.
    - Mevcut `burn`, `freeze`, `poison`, `acid` yalnızca yaratık durum efekti.
- **Y1 hızlı regresyonu** (5. seviye, 50 tohum; eski = Y1 öncesi `8182c58`, ayar yapılmadı; `docs/harita/DENGE.md`):

| Senaryo | Parti | Eski kazanma / berabere / tur | Yeni |
|---|---|---|---|
| Orman | standart | 78 / 0 / 5,8 | 78 / 0 / 5,8 |
| Mağara — karanlık | standart | 90 / 10 / 7,5 | **82 / 16 / 9,0** |
| Kale — Gündüz | standart | 96 / 2 / 8,2 | 94 / 2 / 8,0 |
| Orman yolu — pusu | standart | 98 / 2 / 5,6 | 100 / 0 / 5,2 |
| Orman | büyücü | 100 / 0 / 3,5 | 100 / 0 / 3,5 |
| Mağara — karanlık | büyücü | 92 / 8 / 5,4 | 92 / 8 / 4,9 |
| Kale — Gündüz | büyücü | 98 / 2 / 5,0 | 98 / 2 / 5,0 |
| Orman yolu — pusu | büyücü | 100 / 0 / 3,7 | 100 / 0 / 3,9 |

  Mağara/standart `--yuzey-kapali` ile eskisiyle birebir aynı: fark sığ sudaki düşmana atılan ateşin bıraktığı buhardan (görüş kesiliyor, savaş uzuyor).

**Z4 — main ile birleştirme denemesi (2026-10-31):** çatışma **yok**; birleştirilecek bir şey de yok.
- `origin/main`'in ucu `fca3ebe` ("Light mobil acilis arka plani: taht odasi videosu") bu dalın zaten atası: birleşme tabanı = main'in ucu (`git merge-base --is-ancestor origin/main HEAD` doğru). main daha önce `b76e02c` birleştirmesiyle bu dala girmiş.
- `assets-ham/logo/logo-mobil-zarsiz.jpg` main'de **yok**; bu dalda (`e63837c`, 2026-10-29) var. Kullanıcının "main'de" sandığı dosya aslında bu dala gönderilmiş.
- Deneme geçici `wip/main-birlestirme-denemesi` dalında, ayrı çalışma ağacında yapıldı:
  - `git merge origin/main --no-commit --no-ff` → "Already up to date", 0 dosya.
  - Ters yön (main'in ucuna bu dal, `--no-commit --no-ff`) → "Automatic merge went well": 564 dosya değişir, 0 çatışma. main bu dala fast-forward edilebilir.
- Deneme geri alındı. Geçici dal ve çalışma ağacı silindi (dal uzak depoya gönderilmedi); main'e ve çalışma dalına hiçbir şey birleştirilmedi.
- **Öneri:** PR açılırsa birleştirme çatışmasız olur (fast-forward ya da birleştirme commit'i). Kullanıcı main'e yeni commit atarsa deneme tekrarlanmalı.

**Gece kuyruğu 11 (R1 → DP → H1 → H2 → J0 → S0):** altısı da bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: R1 `3fb6ad5`, DP (DROW-PALET, kuyruktan önce yapılmıştı, atlandı) `88503ba`, H1 `8e5d73b`, H2 `08e931f` + `b5f7c0a` (ses eşlemesi; tam paket yakaladı), J0 `37c290f`, S0 `80a05f1`. Kayıt sürümü 20 kaldı (H1/H2 boyutu `tiles`'tan çıkarıyor; kayıt biçimi aynı). Son tam paket: **141 dosya / 1402 test yeşil**. Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0). check:harita / check:ses: R1 160/0, 15/0; H2 (`08e931f`) 184/0 (15 harita), 15/0; ses eşlemesinden sonra (`b5f7c0a`) check:ses 15/0.
- **R1:** jetonlardaki soy rozetleri kaldırıldı (kod, veri, stil); "rozet yok" testi. ΔE'si 15–20 arasında kalan çiftler (yalnızca renkle ayrışıyor):

| Soy | Çift (en düşük ΔE, sınıf) |
|---|---|
| Dragonborn kadın | brass/copper 17,4 (cleric) · brass/gold 18,6 (sorcerer) · black/silver 19,2 (wizard) · bronze/copper 19,7 (bard) |
| Dragonborn erkek | copper/red 16,5 (barbarian) · black/silver 17,0 (ranger) · silver/white 17,7 (barbarian) · brass/gold 19,7 (barbarian) |
| Elf kadın | high-elf/wood-elf 19,4 (cleric) |
| Goliath kadın | cloud/frost 18,5 (fighter) · hill/stone 18,8 · fire/hill 19,1 |
| Goliath erkek | hill/stone 18,2 · fire/hill 18,5 |

- **H1:** boyut veride serbest (5×5…48×28; kademeler 15×7, 21×11, 31×17), kamera (tekerlek, sürükleme, çimdik, klavye), takip, "Tümünü göster", mini harita, ekran dışı oklar; yalnızca görünen altıgenler çizilir. 15×7 savaş ekranı DOM'u H1 öncesiyle aynı tohumda birebir aynı. Ekran görüntüleri `docs/sabah/h1-genis-1280.png`, `h1-genis-844.png`, `h1-genis-390.png`.
- **H2:** üç geniş harita (Klasik 12'ye dokunulmadı), seçicide "Klasik / Geniş haritalar" grupları, ad + açıklama TR/EN, her haritada 2 örnek karşılaşma (1/3/5. seviye listeleri), erişilebilirlik testi (ulaşılamaz bölge ve çıkmaz başlangıç yok), taraf başına ≥ 19 başlangıç altıgeni. Görseller zemin harflerinden üretildi (elle çizim gelince değişir). Ekran görüntüsü (Tümünü göster) `docs/sabah/h2-genis-haritalar.png`.
- **J0:** `docs/yolculuk/TASARIM.md` (düğümlü güzergâh, SRD dinlenme ve zaman sayacı, XP/kilometre taşı, zincir dengesi, olay günlüklü kayıt + Supabase RLS taslağı, arayüz taslağı, Y0–Y8 yol haritası).
- **S0:** `docs/harita/SEFER-TASARIMI.md` (yüzey matrisi: yağ, kaygan, su, buz, zehir bulutu, buhar, alev, lav, asit, diken; yalnızca SRD kaynakları; tepki sırası tek tablo, zincir derinliği 1; "ıslak etkisi yok, su yıldırımı yayar"; nesneler, alarm, hedefler, uyuyan gruplar, sis, kuşatma/Harita 2.0 sınırı, ejderha boss, iki örnek harita, S1–S8 yol haritası, H3 harita başına tek satır). Not: SRD 5.2.1'de "lair action" yok; yalnızca "in Lair" sayaç artışı var.
- **Ölçümler:**

| Ölçüm | Değer |
|---|---|
| Ana parça (`index-*.js`) | 410,5 kB (gzip 131,5; hedef ≤ 440) |
| Yapay zekâ tur süresi (3 tohum, 4 goblin warrior + 2 kurt, 5. seviye parti; ort. / en uzun) | 15×7: 12,6 / 54 ms · 31×17: 17,9 / 64 ms · 48×28: 25,1 / 77 ms |
| Savaş açılışı | 31×17 ≈ 1,4 sn · 48×28 ≈ 1,9 sn |
| Kaydırma karesi | ≈ 31 ms (2 rAF); çizilen altıgen ≈ 145–155 |

- **Hızlı denge (H2; standart 5 kişilik parti, 3. seviye, 30 tohum, ince ayar yok):**

| Harita / karşılaşma | XP | Kazanma | Ort. tur | Ölüm (en az 1) | Başlangıç mesafesi (en az / ort. / en çok altıgen) |
|---|---:|---:|---:|---:|---|
| Orman yolu — eşkıya pususu | 850 | %100 | 6,7 | %0 | 26 / 27,9 / 31 |
| Kale ve avlu — muhafızlar | 900 | %100 | 8,0 | %10 | 12 / 19,5 / 30 |
| Mağara (orta) — derinlik yaratıkları | 850 | %100 | 3,5 | %0 | 13 / 17,0 / 20 |

- **Değişen eski testler:** `tint.test` (R1: rozet testi yerine "rozet yok"), `maps.test` (harita listesi 12 → 15, aynalanamayanlara `kale-avlu`), `mapView.test` (yalnızca test adı).

**Görev DROW-PALET:** Drow teni 7 duraklı, gölge/ışık detayını koruyan gradyanla (S-eğrisi kontrast, orijinal kroma sapmasının %35'i korunur). Dört palet seçilebilir: `data/soy-renkleri.json` → `elf.drowPalet` (A kömür-mavi, B mor-mavi, C kül-gri, D gece-mavi); geçersiz değer A'ya düşer ve uyarır. **Varsayılan A:** klasik Drow mavi-grisi, detaylı ve canlı; B Tiefling'e, C Goliath'a, D Dragonborn Blue'ya yaklaşıyor (DECISIONS.md). Hepsinde en açık vurgu L 56, High/Wood Elf'e ΔE ≥ 46, diğer ırkların çıktısı bit bit aynı. İnceleme sayfasında "Drow paletleri" bölümü (Monk, Barbarian, Sorcerer, Fighter, Rogue; kadın/erkek; yanında High Elf ve Wood Elf); ekran görüntüsü `docs/sabah/drow-paletleri.png`. Değişen eski testler: `tint.test` Drow ortalama açıklığı ≤ 33 → ≤ 40 ve en açık piksel ≤ 55 → ≤ 60 (bilerek daha geniş, detaylı skala; K19 sınırı L ≈ 60).

**Görev F1 (feat tamamlama + paket boyutu):** üç parça ayrı commit, bu dalda ve gönderildi. Commit'ler: Magic Initiate `3ab8eb8`, Savage Attacker `b078c11`, paket boyutu `02e5435`. Tam paket: 139 dosya / 1386 test yeşil. Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0). Kural kaynağı SRD 5.2.1 metni (`data/srd/feats.json`).
- **Magic Initiate:** 1. seviye büyü uzun dinlenmede bir kez slotsuz (slotu olmayan sınıfta da), sonra slotla; kaynak `magic-initiate-<liste>` mevcut kaynak sistemiyle (dinlenmede dolar). Yetenek INT/WIS/CHA seçilir (varsayılan Cleric/Druid → WIS, Wizard → INT); zorluk sınıfı ve saldırı bonusu büyü başına buna göre. Savaş menüsünde "bir kez, slotsuz". SRD'ye göre ASI/Epic Boon yuvasından da alınabilir (her seferinde farklı liste). **Spell Change** (seviye atlarken bir büyüyü değiştirme): seviye geçmişi tutulmadığından oluşturucuda seçimler her zaman değiştirilebilir (kuraldan geniş).
- **Savage Attacker:** turda bir kez silah isabetinde hasar zarları iki kez; SRD "either roll" diyor, oyun büyük olanı kullanır (düşüğü seçmenin yararı yok). İkinci atış zar defterine yazılır, elle zarda ayrıca istenir; replay testi var.
- **Açıklama kartları SRD ile karşılaştırıldı:** farklı bulunanlar düzeltildi: Magic Initiate (yetenek seçimi, her zaman hazır, slotla da kullanım, tekrar alınabilirlik eksikti), Alert (Incapacitated iken takas yok eksikti). Savage Attacker ve Skilled kartları SRD ile uyumlu. Geçmiş kartları (G1) SRD'deki yetenek/feat/beceri verisiyle test ediliyor.
- **Ana parça boyutu:**

| | Önce | Sonra |
|---|---|---|
| Ana parça (`index-*.js`) | 464,5 kB (gzip 150,8) | **408,8 kB** (gzip 130,7) |
| Çeviri tablosu ana parçada | 109,4 kB (TR + EN) | 54,6 kB (yalnızca TR) |
| İngilizce metinler | ana parçada | ayrı parça `strings.en-*.js` 56,2 kB (gzip 20,8), EN seçilince |
| react-dom | 227,4 kB | 227,4 kB (değişmez) |

  Feat açıklamaları ve sihirbaz zaten ayrı parçada; geçmiş verisi, K22/K24 yardımcıları ve harita adları ya küçük ya da zaten tembel olduğu için taşınmadı (DECISIONS.md). Kayıtlı dil EN ise ilk çizim EN tablosu yüklenince yapılır; TR açılışında fark yok.
- **Değişen eski testler:** `advancement.test` (ASI yuvası seçeneklerine köken feat'leri eklendi; SRD kuralı), `classFeatures.test` (feat kaynakları SRD feat'ine bağlanıyor), `g1.test` (Magic Initiate yeteneği), `strings.test` ve `k18.test` (EN tablosu ayrı dosyadan).

**Gece kuyruğu 10, bölüm 1 (N1 → G1 → K23, sonra K24):** dördü de bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: N1 `8689cf3`, G1 `b31ad24`, K23 `7c402aa`. Kayıt sürümü 19 → 20 (G1). Son tam paket: 136 dosya / 1367 test yeşil; ana parça 456,3 → 463,1 kB; check:harita 160/0 ve check:ses 15/0 (N1, G1, K23 commit'lerinin her birinde). Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0).
- **N1:** ad "Dice & Hex" (`APP_NAME`; başlık çubuğu, ana menü, açılış ekranı). Ana menü başlığı büyük harf "DICE & HEX", "&" vurgu renginde. Kayıt anahtarları ve dosya adları değişmedi. Gömülü yazı: logo görselleri zaten "DICE & HEX" yazıyor (yeni adla uyumlu); savaş sonu videolarında yalnızca ZAFER/BOZGUN/VICTORY/DEFEAT var, oyun adı yok. Ekran görüntüsü `docs/sabah/n1-ad.png`.
- **G1:** SRD 5.2.1 geçmişleri (s. 83; kullanıcının beklentisiyle birebir aynı). Karakter adımında dört kart, bonus yalnızca geçmişin üç yeteneğine, köken feat'i geçmişten (kilitli), iki beceri kilitli (sınıf ve Skilled çakışması uyarısı), Magic Initiate cantrip + 1. seviye büyü seçimi (slotsuz kullanım eksik), geçmiş değişince yok sayılan seçimler geri dönünce gelir, geçmişsiz eski kayıt eskisi gibi ("Geçmiş seç" önerisi). Yeni karakter Soldier ile başlar. 12 sınıf × 4 geçmiş duman testi çöken yok. Ekran görüntüsü `docs/sabah/g1-gecmis.png`.
- **K23:** Goliath Paladin/Fighter/Cleric'te kafa dışı boyanmaz (`govdeBoya: false`), boyun geçişi 2 px yumuşak; görünür dikiş yok. Kafa dışı maske pikselleri omuz zırhıymış (artık boyanmıyor); yüz dışında açık ten yok, el maskesi önerisi yok. ΔE yalnızca kafada: en düşük 18,2 (≥ 15); rozetler aynı. Yalnızca bu 6 jetonun ölçümü değişti. Ekran görüntüsü `docs/sabah/k23-goliath.png` (SRD'de Goliath'ın 6 dev soyu var: orijinal + 6 sütun).
- **K24 (ilk sürüm iptal edildi; yerine ham maske içe aktarma):** `npm run soy-maske-ice`: `assets/soy-maske-ham/<jeton>.png|jpg` (her boyut) → `assets/soy-maske-el/<jeton>.png` (256×256, 0/255). Çerçeve/boşluk kırpma, en-boy uyarısı, kırpılmış karakterde opak kutuya oturtma, eşik (`--esik`), saydam piksellerde sıfır, küçük bileşen ve delik temizliği; IoU < 0,3 hizasız, beyaz oranı %2–%80 dışı, taşma uyarıları. Var olan elle maske `--zorla` olmadan ezilmez. İnceleme sayfasında "ELLE (yapay zekâ)" ve "ham maske" sütunu. Belge `docs/soy-maske-yz.md` (Gemini yönergesi). Depoda yapay zekâ maskesi henüz yok; araç deneme girdisiyle doğrulandı (IoU 0,985), deneme dosyaları silindi. Ekran görüntüsü `docs/sabah/k24-ham-maske.png`.
- **Değişen eski testler:** `logo.test` ve `splash.test` (ad "Dice & Hex"), `statusFx.test`, `areaView.test`, `s1.test` (kayıt sürümü 20), `headOverlay.test` (kapsam kaydı `{ siniflar, govdeBoya }` biçimi).

**Gece kuyruğu 9 (K20 → M1 → K22; öncesinde K21):** dördü de bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: K21 `4212ff3` (K20 ve M1 verilmeden önce çalıştı), K20 `0fc9b16`, M1 `2574e9d` + `945e998` (ses kontrol betiği seçicisi), K22 `497b205`. Uzak dala gelen kafa görselleri `de9687d` birleştirildi. Kayıt sürümü 19 kaldı. Son tam paket: 135 dosya / 1352 test yeşil; ana parça 456,3 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0).
- **K20:** köken feat'i ayrı kutu, 18 feat için "Ne yapar? / Örnek" (TR/EN), Skilled beceri seçimi ve kayıt engeli, "Dövüş Stili (Fighting Style)" etiketleri, adım hata sınırı + Durum ekranında hata günlüğü. **Duman testi: 180 kombinasyonda (12 sınıf × seviye 1/5/9 × 5 ırk) çöken yok;** bildirilen çökme yeniden üretilemedi. Ekran görüntüsü `docs/sabah/k20-ilerleme.png`.
- **M1:** yeni ana menü (masaüstü sol logo + sağ cam panel; mobil alta yapışık panel), arka planda karartma yok, SVG simgeler, kayıt özeti, sürüm satırı, ad "Hex & Dice". Ekran görüntüleri `docs/sabah/m1-masaustu.png` (kayıt var), `m1-mobil.png`, `m1-masaustu-acik.png` (kayıt yok, açık tema). Ana parça 448,0 → 454,2 kB (ilk denemede harita adları ana parçaya girip 479 kB olmuştu; tembel yüklemeyle düzeltildi).
- **K22:** Goliath Paladin/Fighter/Cleric kafa kaplaması (6 jeton, atlanan yok). Kafa görselleri opak siyah zeminliydi ve 1× çizilmiş (kadın 28×33, erkek 26×29 opak px; gereken ≈ 56×64 ve 48×59, ≈ ×2 ölçek). Goliath Hill'e rozet eklendi. Ekran görüntüsü `docs/sabah/k22-goliath.png`.
- **Değişen eski testler:** `advancement.test` (Skilled becerileri ayrı alan), `logo.test` ve `splash.test` (ad "Hex & Dice"), `tint.test` (Goliath Hill rozeti), K21'de `tint.test` (Drow mavi-gri).

**Gece kuyruğu 8 (K19 → A1 → A2 → A3 → A4 → A5 → A6):** yedisi de bitti (A6 kısmen, bayrak arkasında), her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: K19 `20cd688`, A1 `c71fd6a`, A2 `90b1dc4`, A3 `c261da9`, A4 `0e5357e`, A5 `1988134`, A6 `8bb5d1e`. Kayıt sürümü 19 kaldı (yalnızca yeni olay türleri ve isteğe bağlı alanlar). Son tam paket: 131 dosya / 1337 test yeşil; ana parça 441,4 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi değişmedi (tam 62, kısmi 68, savaş dışı 53, yok 0). Hızlı regresyon (4 senaryo × standart/paladin × 3./5. seviye, 100 tohum): A1, A2–A5 ve A6 sonrası birebir aynı (A1'de paladin 5 zaman sınırına takıldı, A2–A5 ölçümünde tam).
- **K19:** Dragonborn kadın maskesi delik doldurma + kapatma + sınırlı büyütme + açma (benek kalmadı, K8b'ye dönülmedi); erkek Blue/Brass/Bronze/Copper/Gold/Red/Silver K8b yönteminde (Copper tonu 14 → 20), Black/Green/White K15 yolunda; Goliath kadın Cloud dövme kontrastı; Drow ≈%32 koyu (en açık L 46). ΔE ≥ 15 her yerde (12'ye inmek gerekmedi). Rozetler cinsiyete göre. Ekran görüntüsü `docs/sabah/k19-soylar.png`.
- **A1:** ortak can havuzu (`create_hp_pool`, komut sonunda eşitleme). **A2:** engelden geçme (`phase`, Incorporeal Movement). **A3:** iki aşamalı durumlar veriyle (Sleep, Cockatrice). **A4:** tasma (`leash`). **A5:** ek bonus eylem kancası. **A6:** ayak izi + motor entegrasyonu, `multiHex` bayrağı varsayılan kapalı (tasarım ve kalanlar `docs/harita/COKLU-ALTIGEN.md`).
- **Değişen eski testler:** `tint.test` (rozetler cinsiyete göre), `riders.test` (Cockatrice: yok 61 → 60, süreli etki 16 → 17), `content.test` (kitteki yeni `extraBonus` alanı özet dışında, SRD'de 0).

**Gece kuyruğu 7 (K17 → K16 → K18 → K15):** dördü de bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: K17 `a63ddf1`, K16 `7949349`, K18 `0d5bb3f`, K15 `4e92373`, kuyruk sonu `c186d59`. Kayıt sürümü 19 kaldı. Son tam paket: 124 dosya / 1304 test yeşil; ana parça 440,2 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi yeniden üretildi, değişmedi (183: tam 62, kısmi 68, savaş dışı 53, yok 0).
- **K17:** sınıf değişince sınıfa bağlı seçimler sınıf başına taslakta saklanır, geri dönünce yalnızca seviyeye ve sınırlara uyanlar gelir; başka sınıfın seçimleri uyarı vermez, kayda yazılmaz.
- **K16:** Puanlar adımında yer değiştirme, "Önerilen dağılım" ve "Sıfırla" (`docs/sabah/k16-puanlar.png`).
- **K18:** Öğren/Hazırla/Kitaba ekle etiketleri, terim ipuçları, ustalık yıldızı, 137 özellik özeti ve renk açıklaması (tembel `data/aciklamalar.json`), Wild Shape biçim kartları (`docs/sabah/k18-ozellikler.png`, `k18-ustalik.png`).
- **K15:** sprite başına ten maskesi (120 maske, `npm run soy-maske`), LCh kaydırma, Drow üç duraklı gradyan, Wood Elf boyamasız, High Elf aynı; erkek Goliath artık değişiyor. Lab ΔE eşiği 15: eşik altında kalan yok (`docs/sabah/k15-soylar.png`). Rozetler: Dragonborn Brass/Bronze/Copper/Gold/Silver, Goliath Frost, Wood Elf.
- **Değişen eski testler:** `builder.test` ve `paladin.test` (K17: başka sınıfın büyüsü artık uyarı değil, sessizce düşer), `k6.test` (etiket "Hazır" → "Hazırla"), `tint.test` (HSL aralık testleri maskeli yola göre yeniden yazıldı; Wood Elf boyamasız; rozet listesi ölçüme göre).

**Gece kuyruğu 6 (K13 → K14 → DENGE-4 → U3):** dördü de bitti, her biri ayrı commit, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: K13 `79768fe`, K14 `d583380`, DENGE-4 `3283fab`, U3 `5565846` (videolar uzak dala `1c68b78` ile eklenmişti; `e5b1193` birleştirme). Kayıt sürümü 19 kaldı (olaya isteğe bağlı alan: `action_used.pactOnly`). Son tam paket: 121 dosya / 1286 test yeşil; ana parça 432,0 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi yeniden üretildi, 0–3 aynı (183: tam 62, kısmi 68, savaş dışı 53, yok 0); yeni `BUYU-DENETIMI-4-5.md`: 72 büyü, oyunda 2; 27 savaş dışı, 16 yalnızca veri, 18 küçük ek, 9 yeni sistem.
- **K13:** Thirsting Blade yalnızca pact silahıyla; soy rozeti 12 zayıf soyda (Goliath 6, Gnome 2, Dragonborn Brass/Bronze/Gold, Wood Elf; `docs/sabah/k13-goliath-soy-rozeti.png`); Wild Shape biçim saldırılarında canavar ek etkileri (Prone, zehir/ek hasar, yakalama, hücum, süreli durum).
- **DENGE-4:** `--parti buyucu` (6 kişi). 3. ve 5. seviyede çoğu senaryo %90–100 (parti 6 kişi). Teşhiste Bard'ın slotla ilham verip kontrol büyüsü yapmadığı bulundu; iki yapay zekâ düzeltmesi (DECISIONS). Hızlı regresyon birebir aynı.
- **U3:** savaş sonu başlık videosu (`docs/sabah/u3-son-video.png`); dosyalar mp4 266–995 kB + webm yedeği 229–616 kB + poster; tek seferde yalnızca bir dosya indirilir. EndVideo tembel parça (1,7 kB).
- **Değişen eski testler:** `warlock.test` (Thirsting Blade: `attacksPerAction` 2 → 1 ve `pactAttacks` 2; SRD "with your pact weapon"). Diğer değişiklikler yeni testler.

**Gece kuyruğu 5 (K11 → K12 → WARLOCK → BARD → DRUID → U4 → U3):** altısı bitti, U3 atlandı (`assets-ham/son-videolar/` yok); hepsi bu dalda ve gönderildi, `wip/` dalı yok. Commit'ler: K11 `4ff57bd`, K12 `03dc696`, WARLOCK `dabdfe1` (+ ekran görüntüsü commit'i), BARD `5c896e3`, DRUID `e945d8e`, U4 `05accfb`. Kayıt sürümü 19 kaldı. Son tam paket: 120 dosya / 1276 test yeşil; ana parça 430,8 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi yeniden üretildi, değişmedi (183: tam 62, kısmi 68, savaş dışı 53, yok 0). U4 açılış zar sesi `public/ses/acilis-zar.mp3`: 1,54 sn, 25 kB.
- **Değişen eski testler:** `classFeatures.test` (Bard 1–5 artık eksiksiz; `wildShape` kaynağı artık savaşta kullanılabilir), `content.test` alt sınıf regresyon özeti (Warlock, Bard, Druid bilerek değişti: listeye eklendi, aynı kalması gereken kayıt sayısı 60).
- **Denge** (DENGE.md "Görev K12" ve "Gece kuyruğu 5"): K12 Cleric kazancının tamamı Channel Divinity yapay zekâsından (Preserve Life); SRD'ye uygun, değiştirilmedi. WARLOCK, BARD, DRUID sonrası regresyon birebir aynı.
- Ekran görüntüsü: `docs/sabah/warlock-invocations.png`.

**Gece kuyruğu 4 (K8b → K9d-kalkan → K10 → CLERIC → WIZARD → SORCERER):** altı görev de bitti, bu dalda ve gönderildi; `wip/` dalı yok. Commit'ler: K8b `dea0ae9`, K9d-kalkan `29b6446`, K10 `5d37bbe`, CLERIC `cd807b6` + `9a518e0` + `3d4cfd4`, WIZARD `6e2a2d8`, SORCERER `c1d21c8`, büyü denetimi `9ff62e8`, Hold Person düzeltmesi `4ff59e6`, kuyruk sonu `fabd4fd`. Kayıt sürümü 19 kaldı. Son tam paket: 117 dosya / 1250 test yeşil; ana parça 423,6 kB; check:harita 160/0, check:ses 15/0. Büyü denetimi: 183 büyü, tam 62, kısmi 68, savaş dışı 53, **yok 0**.
- **Değişen eski testler:** `characterRest.test` (K10: kaynak en çoğu), `k4.test`, `b5.test`, `spells.test` (CLERIC/WIZARD verisi), `content.test` alt sınıf regresyon özeti (Cleric, Wizard, Sorcerer bilerek değişti: 240 içinde 120 kayıt aynı kalmalı; yeni kit alanları diğer sınıflarda varsayılan değerde denetlenir).
- **Denge** (DENGE.md "Gece kuyruğu 4"): Cleric (Life Domain) +3…+23 puan; WIZARD + SORCERER ±1. Kuyruk sonu regresyonu WIZARD'ın Hold Person sezgisinin Kale 5'i 87 → 68 düşürdüğünü buldu; kural ≤3 düşmana sınırlandı, geri döndü.
- Ekran görüntüleri: `docs/sabah/k8b-dragonborn-soy.png`, `docs/sabah/sorcerer-metamagic.png`.

**Gece kuyruğu 3 (K9 → K2 → K8-inceleme):** dokuz görev de bitti, her biri ayrı commit, bu dalda; `wip/` dalı yok. Kayıt sürümü 19 kaldı (olaylara yalnızca isteğe bağlı alanlar: `jumped.traitTurns`). Ayrıntı aşağıda "Kuyruk 3" bölümünde.

**Gece kuyruğu 2 (K5 → K6 → K7):** üç görev de bitti, bu dalda ve gönderildi; `wip/` dalı yok. Öncesinde aynı oturumda L7, K3, H-SLOT ve K4 de bitti. Kayıt sürümü 19 kaldı (yalnızca isteğe bağlı alanlar). Son tam paket: 107 dosya / 1184 test yeşil; ana parça 402,3 kB (sınır 500); check:harita 160/0, check:ses 15/0.

**Gece kuyruğu 1 (K1 → L6 → B3 → B4 → B5 → CILA):** önceki gece bitti (aşağıdaki bölümler).

## YARIM KALANLAR

Kuyruk 2'den (kısmi kalanlar; ayrıntı ilgili bölümde):
- **K5 — SRD sınırının savaştaki etkisi:** kapasiteyi aşan (yalnızca eski kayıtta olabilir) karakter savaşta cezasız; kademeli kuralda ağır yüklü sayılır.
- **K7 — Warlock Eldritch Invocations:** yok (Thirsting Blade'in ek saldırısı, Agonizing Blast…); denetimde ⚠️.
- **K7 — Flurry of Blows 10. seviye üçüncü vuruş** ve **Push** yalnızca son saldırıda (bilinen kısmi).

Kuyruk 1'den; görev bitti ama şu parçalar kısmi kaldı (ayrıntı ilgili bölümde ve `DECISIONS.md`'de):
- **CILA 4 — Wind Wall biçimi:** düz ve yay biçimi var; serbest çizim (50 ft'lik istenen yol) yok.
- **CILA 5 — Blindness/Deafness seçimi:** motor `choice` ile Deafened alır; arayüzde ve yapay zekâda seçim düğmesi yok (her zaman Blinded).
- **CILA 6 — Flaming Sphere çarpması:** yalnızca taşımanın sonunda bitişik yaratığa (yol üstündeki ilk yaratıkta durma yok).
- **B4 — Water Walk, Knock**: karar bekliyor (aşağıda). (B3 Sleep, B5 Sanctuary, Warding Bond ve Bestow Curse kuyruk 4'te çözüldü.)


## Karar bekleyenler (özet)

**Kuyruk 13:**

- **KB — denge:** normal kipte (alarm açık) 3. seviye %7–13: yapay zekâ gizlenmediği için devriye ilk turda görüyor, kule 7+ turda. Seçenekler: (a) alarm sayacı 3. seviyede 8 tur; (b) kule hedefi daha yakın ya da iç kapı daha zayıf; (c) yapay zekâya gizlenme gelince yeniden ölç. 5. seviyede tam alarm %100 (kolay; listeye bir kaptan eklenebilir).
- **KB — "tam alarm" ölçümü** sayaçsız (baştan alarmda olunca alarm olayı yok); sayaç baştan işlesin mi?
- **S4 — devriye yürüyüşü** yok (habersiz grup yerinde durur); `suspicious` (gürültüye yürüme) ara durumu yok.
- **S4 — gürültü yarıçapları** (100/60/120 ft) ve habersiz görüş 60 ft SRD'de sayı olarak yok; Game Master kararı olarak `data/alarm.json`'da.
- **S3 — düşman hedef davranışı:** düşmanlar taşıyıcıyı/çıkışı/kapıyı kesmeye çalışmıyor (yalnızca eski masum davranışı).
- **S3 — hedef bitince olay sırası:** günlükte "Hedef ✓" satırı "Savaş bitti"den sonra yazılıyor (görsel).
- **S2 — yağ fıçısı** ateş hasarında HP beklemeden tutuşuyor (basitleştirme); nesnelere save yok (SRD: nesne save'de başarısız, tam hasar).
- **S2 — yapay zekâ nesneyi kendiliğinden kullanmıyor** (barut fıçısını düşmanın yanında patlatma, kapı açma); yalnızca hedef nesneye vuruyor ve riskten kaçıyor. Yapay zekâ kapı açmadığı için KB'nin dış kapısı açık başlıyor.
- **S4 ekran görüntüsü** KB ile alındı (grup verisi olan ilk harita).

**Kuyruk 12:**

- **Y1 — Mağara buharı:** standart parti Mağara'da −8 puan (buhar görüşü kesiyor). Seçenekler:
  - (a) böyle kalsın;
  - (b) yapay zekâ suda duran hedefe ateş seçerken buharı hesaba katsın;
  - (c) buhar yalnızca "turun sonuna dek" sürsün.
- **Y1 — Game Master yüzey arayüzü:** yağ, su ve zehir bulutu için `place_surface` komutu var, kurulum ekranında düğmesi yok. Eklensin mi?
- **Y1 — sonraki adım:**
  - Gust of Wind bulutları dağıtsın mı?
  - Yapay zekâ yüzey yaratmayı ve itmeyle tehlikeye sokmayı bilerek seçsin mi (Z3 izin veriyor)?
  - Yanan ağ altıgenindeki Restrained bitsin mi?
- **Y1 — sprite'lar:** yedi zemin döngüsü + yedi tepkime efekti yok (liste yukarıda); üretilince `npm run efektler`.
- **Z2 — Cutting Words bilgi farkı:** motorda saldırı ve hasar aynı adımda atıldığı için istemde hasar da görünüyor (SRD'de saldırı tetiğinde Bard hasarı bilmez). Kabul edildi; istenirse saldırı seçeneğinde hasar gizlenebilir.
- **Z2 — Powerful Build:** Grappled'dan kurtulma avantajı yok (oyuncunun yakalama eylemi de yok). Sürükleme/itme sınırı hesaplanıyor ama gösterilmiyor.
- **Z3 — "tek oyunculu varyant"** ayrı bir tek kişilik mod olarak anlaşıldı (MVP dışı); MVP mevcut Game Master + oyuncular düzeninde. Yanlışsa düzeltilmeli.
- **Z1 — Goliath kafaları:** kullanıcı yeniden çizince `npm run soy-maske` yeterli (±2 px eşleşirse ölçekleme yok).
- **HG1:** üç geniş haritanın Gemini görselleri kullanıcıda.

**Kuyruk 11:**

- **H2 — Harita görselleri:** üç geniş haritanın arka planı zemin harflerinden üretilmiş yer tutucu (`npm run harita-gorsel`); elle çizim istenirse dünya boyutu 31×17 için 2616×1668, 21×11 için 1781×1096 px.
- **H2 — Denge:** üç karşılaşma 3. seviyede %100 (kolay); geniş haritalarda yaklaşma turları uzun. Liste ayarı "Dungeondex öncesi tam test turu"na bırakıldı.
- **(Z3'te kapandı) J0 (`docs/yolculuk/TASARIM.md` sonu, 8 madde):** XP mi kilometre taşı mı; savaş sonunda süren etkilerin düşmesi (ev kuralı); kısa dinlenme sınırı; ölüm kalıcılığı / "Kolay"da 1 HP; zincir denge hedefi %70–85; güzergâh uzunluğu; Supabase'in sırası; ilk sürümde eşya ganimeti.
- **(Z3'te kapandı) S0 (`docs/harita/SEFER-TASARIMI.md` sonu, 11 madde):** ıslak zayıflığı (varsayılan yok); su yıldırımı yayar (varsayılan açık, 7 altıgen sınırı); buhar/donma/erime tepkileri; alevin yayılması; asit havuzu (SRD kaynağı yok); fıçı patlaması; yükseklikten avantaj; lair (SRD 5.2.1'de yok); alarm koşusu; kuşatma silahları; yüzeylerin duraklar arası kalıcılığı.

**Kuyruk 10:**

- **(F1'de çözüldü) G1 — Magic Initiate slotsuz kullanım:** cantrip'ler ve 1. seviye büyü savaşta biliniyor, ama 1. seviye büyünün "uzun dinlenmede bir kez slotsuz" kullanımı yok (slotsuz sınıfta bu büyü yapılamaz). Kaynak sistemi büyü adını veride sabit bekliyor (`freeSpell`); seçilen büyüye göre kaynak için savaşçıda büyü → kaynak eşlemesi gerekir. Seçenekler: (a) savaşçıya `freeSpellOf` eşlemesi + `magicInitiate` kaynağı (dinlenme ve durum kaydı da güncellenir); (b) şimdilik böyle kalsın.
- **(F1'de çözüldü) G1 — Savage Attacker:** Soldier'ın feat'i veride `missing`; hasar zarını iki kez atıp iyisini seçme yok. Uygulanması küçük (turda bir kez silah isabetinde ikinci hasar atışı) ama elle zar akışında ikinci atış istenecek; onay bekliyor.
- **(F1'de çözüldü) G1 — Magic Initiate yetenek seçimi:** SRD'de büyü yeteneği INT/WIS/CHA'dan seçilir; şimdi büyücü sınıfta sınıfınki, değilse en yükseği (soy büyüleriyle aynı). İstenirse İlerleme adımında seçim eklenebilir.
- **G1 — Geçmiş kaldırma:** geçmiş seçildikten sonra "geçmişsiz"e dönüş yok (yalnızca dört geçmiş arasında geçiş). Eski kayıtlar geçmişsiz açılır; istenirse "Geçmiş yok (serbest köken feat'i)" seçeneği eklenebilir.

**Kuyruk 9:**

- **K22 — Kafa görselleri:** gelen dosyaların arka planı opak siyahtı (şeffaf değil) ve kafalar 1× çizilmiş (opak kafa kadın 28×33, erkek 26×29 px); ≈ ×2 en yakın komşuyla ölçekleniyor. Seçenekler: (a) böyle kalsın; (b) 2× boyutta (kadın ≈ 56×64, erkek ≈ 48×59 px) şeffaf zeminli yeniden çizim (`docs/soy-bas.md`). Fighter ve Paladin'de omuz plakaları hâlâ ten rengine boyanıyor (kafa dışında, bu görevin kapsamı dışında): `goliath-female-fighter`, `goliath-male-fighter`, `goliath-female-paladin`, `goliath-male-paladin`, `goliath-female-cleric`, `goliath-male-cleric` için elle maske önerilir (K21 akışı).
- **M1 — Açık tema başlığı:** (ad kararı N1'de verildi: "Dice & Hex".) Açık temada başlık metni parlak arka plan görselinde (açık tema görseli) yalnızca beyaz gölgeyle okunuyor; istenirse başlığa da cam zemin verilebilir.
- **K20 — Geçmiş (background) seçimi:** uygulamada geçmiş seçilemiyor, bu yüzden "geçmişin önerisi/verdiği feat" gösterilemiyor; köken feat'i serbest seçim. Seçenekler: (a) böyle kalsın; (b) SRD 5.2.1'in dört geçmişi (Acolyte, Criminal, Sage, Soldier) seçilebilir olsun: feat, beceriler ve yetenek bonusu kalıbı geçmişten gelsin, feat kilitli bilgi olsun (sihirbazda yeni alan, eski kayıtlar için göç).

**K21 (soy maskeleri) — kullanıcının yapması gerekenler:** `npm run soy-incele`, sayfayı açıp kırmızı örtüsü taşan jetonlara `docs/soy-maske-el.md`'deki gibi elle maske çizmek. Örtüsü ten dışına taşan (muhtemel) jetonlar:
- Goliath: `goliath-female-fighter`, `goliath-male-fighter`, `goliath-female-paladin`, `goliath-male-paladin`, `goliath-female-cleric`, `goliath-male-cleric` (omuz plakaları); `goliath-male-barbarian` (kürk/kemer), `goliath-female-barbarian` (balta sapı).
- Dragonborn: `dragonborn-male-barbarian`, `dragonborn-male-monk`, `dragonborn-female-monk` (kıyafet), `dragonborn-female-barbarian`, `dragonborn-female-sorcerer`, `dragonborn-female-druid` (saç, kürk), `dragonborn-male-druid`, `dragonborn-male-bard` (el/çalgı sınırı).
- Drow (elf): `elf-female-monk`, `elf-male-monk` (turuncu kıyafet), `elf-female-barbarian`, `elf-male-barbarian` (kürk/kemer), `elf-female-sorcerer`, `elf-male-sorcerer` (saç ucu).
Bu liste 128 px görüntüden; kesin karar inceleme sayfasında.

**Kuyruk 8:**

- **A6 — Çok altıgenli boyutu açmak:** motor bayrağı `multiHex` hazır ama varsayılan kapalı ve arayüzde yok; kalan işler `docs/harita/COKLU-ALTIGEN.md` "Kalanlar" (kurulumda otomatik yerleşim, zemin etkileri, itme, görüş hattı, yapay zekâ hedef sırası). Açılınca simülasyon senaryolarındaki Large+ canavarlar (ogre, ejderhalar…) değişir; denge yeniden ölçülmeli. Seçenekler: (a) kalanlar bitince Game Master kurulumunda "deneysel" anahtar, varsayılan kapalı; (b) kalanlar bitince varsayılan açık + denge turu; (c) kapalı kalsın.
- **A4 — Biat Yemini verisi:** SRD'de yok; genel `leash` etkisi ve özellik türü hazır. İçerik paketinde Biat Yemini S3 şöyle yazılır: `"effect": { "type": "action", "status": "ok", "effect": { "kind": "leash", "rangeFt": 30, "radiusFt": 30, "save": "wis", "rounds": 10 } }` (kaynak/kullanım sayısı paketin metnine göre). Kullanım bedeli (Channel Divinity mi?) ve süresi kitabın metninden doğrulanmalı.
- **A5 — Harp Koleji S10:** genel kanca hazır (`stat: extraBonusActions`, `value`). Harp verisi depoda yok; içerik paketinde S10 özelliğine bu satır eklenmeli; "her turda mı, kısa dinlenmede bir mi" kitaptan doğrulanmalı (kanca her tur yenileniyor).
- **K19 — erkek Dragonborn White:** istekte hem "eski yönteme dönsün" listesinde hem "yeni yolda kalsın" cümlesinde; yeni yolda (K15) bırakıldı. Eski yönteme almak tek satır veri (`byGender.male.lineages.white`: K8b `{h 200, s 0.03, l 1.45}`). Erkek Copper K8b değerinden tek sapma: ton 14 → 20 (Red ile ayrışsın diye).

**Kuyruk 7:**

- **K15 — Eşik altında kalan soy yok** (ΔE ≥ 15, 120 jetonun hepsinde). Sınırda kalanlar: Dragonborn Brass/Gold 16,0, Black/Silver 16,5, Brass/Copper 17,4 (rozet duruyor). Maske sınırları: Dragonborn boynuz ve kuyruğu, Tiefling boynuzları ten paletine yakın olduğu için boyanıyor; Goliath Cleric/Fighter/Paladin'de yalnızca baş boyanıyor (kol ve el zırhla aynı renkte); erkek Dragonborn Ranger ve kadın Druid'de el, asa/yay dışlama kutusunda kaldığı için boyanmıyor. Seçenekler: (a) böyle kalsın; (b) sorunlu jetonlar için elle çizilmiş maske; (c) soy başına ayrı görsel seti.
- **K17 — Taslağın kalıcılığı:** sınıf değişince eski seçimler yalnızca sihirbaz açıkken taslakta tutuluyor; kaydedip yeniden açınca eski sınıfın seçimleri yok (kayıt biçimi bozulmasın diye). Seçenekler: (a) böyle kalsın; (b) taslağı karaktere yaz (kayıt biçimi değişir).

**Kuyruk 6:**

- **DENGE-4 — Büyücü partisinin büyüklüğü:** görev "dört sınıf + Fighter ve Cleric" dediği için parti 6 kişi; senaryo bütçeleri 5 kişiye göre olduğundan sonuçlar diğer partilerle doğrudan karşılaştırılamaz. Seçenekler: (a) böyle kalsın (sınıf teşhisi üye başına hasarla yapıldı); (b) 5 kişilik varyant (ör. Bor çıkar) ekleyip yeniden ölç; (c) 6 kişilik partiler için senaryo düşmanlarını ölçekle.
- **DENGE-4 — Sorcerer yapay zekâsı Metamagic ve Font of Magic kullanmıyor:** Sorcerer zaten Wizard düzeyinde hasar verdiği için eklenmedi. Seçenekler: (a) kalsın; (b) basit kural (Quickened + cantrip, Careful dost alandayken) ve yeniden ölçüm.

- **K13 — Wild Shape biçim saldırılarında kapsam dışı kalanlar:** recharge'lı ve save'li saldırılar (Giant Spider Web, Swarm of Ravens Cacophony, Lion Roar, Constrictor Snake Constrict) ve alan saldırıları biçimde seçenek değil; Death Dog ısırığının hastalığı (lanet/ikinci aşama; canavarda da yok); sürülerin "kendi Bloodied" hasar değişimi Druid'in HP'sine bakar (biçimin ayrı HP'si yok, SRD 5.2.1). Seçenekler: (a) kalsın; (b) save'li biçim saldırıları için `monster_attack` benzeri ayrı komut.

**Kuyruk 5:**

- **U3 — Savaş sonu başlık videoları:** kuyruk 5'te klasör yoktu, atlandı; videolar eklendi, **kuyruk 6'da yapıldı** (aşağıda).
- **Yeni sınıflar için denge partisi:** Warlock, Bard ve Druid (ve Sorcerer) denge partilerinde yok; mevcut partiler birebir aynı sonuç verdi (DENGE.md). Seçenekler: (a) böyle kalsın; (b) dört sınıftan oluşan "büyücü" partisi (`data/sim-partiler.json`, SRD'ye göre eksiksiz 1/3/5 sayfaları) + 100 tohum.
- **DRUID — Wild Shape kuralı:** görevde "biçimin HP havuzu, taşan hasar asıl HP'ye" yazıyordu; bu 2014 kuralı. SRD 5.2.1'de Druid kendi HP'sini korur ve seviyesi kadar geçici HP alır; uygulama SRD 5.2.1'i izliyor. Seçenekler: (a) SRD 5.2.1 kalsın (önerilen; kaynak yalnızca SRD 5.2.1); (b) eski kural (SRD dışı, önerilmez).
- **DRUID — Beast saldırılarının ek etkileri:** biçimdeyken saldırılar silah seçeneği olarak; canavarın saldırı ek etkileri (Wolf'un yere düşürmesi, Giant Spider'ın zehri), recharge'lı ve save'li saldırılar yok. Seçenekler: (a) kalsın; (b) biçim saldırılarını canavar saldırısı yolundan (`monster_attack`, rider'lar) yürütmek.
- **WARLOCK — Thirsting/Devouring Blade:** ek saldırı pact silahıyla sınırlanmıyor. Seçenekler: (a) kalsın (Warlock'un tek yakın silahı çoğunlukla pact silahı); (b) saldırı başına silah denetimi.
- **BARD — Cutting Words zar seçimi:** SRD'de tepki anında saldırı ya da hasar zarı seçilir; oyunda zar atıldıktan sonra yararlı olana uygulanıyor; kontrol başarısı ve büyü hasarı tetikleri yok. Seçenekler: (a) kalsın; (b) oyuncuya "saldırı / hasar" seçimi sorulsun.
- **Song of Rest** SRD 5.2.1'de yok (2014 kuralı); eklenmedi.

**Kuyruk 4:**

- **CLERIC — Divine Intervention (10) ve Greater Divine Intervention (20):** veride `none`, Aşama 2 (5. seviyeye dek herhangi bir Cleric büyüsü / Wish; oyunda 4.+ seviye büyü yok). Seçenekler: (a) 4.+ seviye büyüler gelene dek kalsın; (b) şimdilik 0–3. seviye büyülerden birini slotsuz yapma (eksik bir uyarlama).
- **WIZARD — Spell Mastery (18) ve Signature Spells (20), Overchannel (Evoker 14):** veride Aşama 2 (1–3. seviye büyüler slotsuz / en yüksek hasar; Overchannel 1–5. seviye). Seçenekler: (a) kalsın; (b) Spell Mastery ve Signature Spells oluşturucuda büyü seçimiyle şimdi (büyüler 1–3. seviye olduğu için mümkün), Overchannel 1–3. seviyeye sınırlı.
- ~~**SORCERER — Seeking Spell ve Transmuted Spell:**~~ **Çözüldü (K11):** (b). SRD 5.2.1'de 10 Metamagic var; oyunda 8. Seeking (ıskalayan büyü saldırısını yeniden at, 1 SP) ve Transmuted (Acid/Cold/Fire/Lightning/Poison/Thunder arasında tür değiştir, 1 SP). Görevde yazılmadığı için eklenmedi. Seçenekler: (a) kalsın; (b) ikisi de eklensin (Seeking: saldırı yolunda ikinci d20; Transmuted: `damageChoices` kalıbıyla).
- **SORCERER — Elemental Affinity "renk":** SRD 5.2.1'de ejderha rengi yok; beş hasar türünden biri seçilir (tek seçim, varsayılan Fire). Seçenekler: (a) böyle kalsın; (b) Dragonborn soyuyla eşleşen tür varsayılan olsun (yalnızca öneri; seçim yine serbest).
- ~~**SORCERER — Innate Sorcery kapsamı:**~~ **Çözüldü (K11):** (b) `classSpells`. SRD "Sorcerer büyüleri"; oyunda karakterin bütün büyüleri (soy büyüleri dahil). Seçenekler: (a) kalsın (küçük sapma); (b) büyünün kaynağı (sınıf/soy) izlenip yalnızca sınıf büyülerine.
- **SORCERER — Font of Magic ve Metamagic yapay zekâsı:** yapay zekâ yalnızca Innate Sorcery kullanır. Seçenekler: (a) kalsın (denge partilerinde Sorcerer yok); (b) Sorcerer'lı yeni denge partisi + basit Metamagic sezgisi (Quickened cantrip, Twinned Hold Person, Careful Fireball).
- **K8b — Renk farkı yetersiz kalan soylar** (rozet mi, ek görsel mi): **Goliath'ın 6 soyu** (gri ten metal zırhla aynı tonda: ten az değişiyor, zırh renkleniyor; en zayıf), **Gnome Rock / Forest** (fark küçük, Rock temel görünüme çok yakın), **Dragonborn Brass / Bronze / Gold** (birbirine yakın sarı-kahve tonlar; altın süslü zırhta zırh da boyanıyor), **Wood Elf** (temel görünüme yakın). İyi ayrışanlar: Dragonborn Black/Blue/Green/Red/Copper/Silver/White, Tiefling üç soy, Drow, High Elf. Seçenekler: (a) böyle kalsın; (b) zayıf soylara köşe rozeti (yedek; veri rengi hazır); (c) Goliath (ve istenirse Gnome) için ayrı görsel seti (Goliath 120 görsel, ≈2,6 MB).

**Kuyruk 3:**

- **K8 — Alt ırk görselleri** (`docs/harita/ALT-IRK-GORSEL.md`): (1) yalnızca soy rozeti (0 görsel, ≈0 kB); (2) kodla palet değiştirme (CSS hue-rotate önerilmez; ten maskesiyle derlemede Dragonborn için 216 jeton, ≈5,6 MB depo); (3) tamamen ayrı görseller (456 görsel, ≈10 + 1,6 MB depo). Sayfa başına yük üçünde de değişmez. **Öneri:** şimdi (1), sonra yalnızca Dragonborn için (2) derlemede, Drow için istenirse (3).
- ~~**K9b — Karmaşık yukarı slot etkileri:**~~ **Çözüldü (WIZARD):** (b) yapıldı (`targetIds` ile çok hedefli save, Chromatic Orb sıçraması). Eski metin: Hold Person ve Blindness/Deafness slot başına +1 hedef (tek hedefli save komutu; çok hedef seçimi ve yapay zekâ hedef seçimi gerekir), Chromatic Orb sıçraması (aynı zar iki kez gelince yeni hedefe; slot seviyesi kadar). Seçenekler: (a) kalsın (veride, `applied` yok); (b) save büyülerine `targetIds` (Bless'teki çok hedef kalıbı) + Chromatic Orb için zincir hedef komutu.
- ~~**K9d — Kalkan:**~~ **Çözüldü (K9d-kalkan):** SRD metni birebir alıntılandı (DECISIONS.md): kalkan yalnızca AC'yi kaybettirir; davranış kaldı.
- **K9c — Jump maliyeti:** SRD "10 ft hareket harcayarak 30 ft'e kadar zıpla"; oyunda büyülü zıplama 2 altıgen harcar, yalnızca gerekince (engel, menzil ya da daha ucuz) ve turda bir kez. Seçenekler: (a) böyle kalsın; (b) zıplama her zaman yürüme maliyetiyle (görevdeki "ek maliyet yok" sözünün dar okuması).

**Önceki kuyruklar:**

Kuyruk 2 ve aynı gecenin görevleri: K3 (adım sayısı, soy büyüsü yeteneği, Goliath isabet yetenekleri, Stone's Endurance kapsamı, oyunda olmayan soy özellikleri), K4 (yetkin olunmayan zırh cezası, dağıtılmamış geçmiş bonusu), K7 (Eldritch Invocations; aşağıda). K5 ve K6'da karar bekleyen yok (sınıf tabloları eksiksiz).

- **K7 — Warlock Eldritch Invocations:** SRD 5.2.1'de 1. seviyeden seçilen yetenekler (Agonizing Blast, Pact of the Blade, Thirsting Blade: 5. seviyede Pact silahıyla Extra Attack…). Oyunda yok. Seçenekler: (a) yok kalsın (Warlock büyüleriyle oynar); (b) sihirbazda Invocation seçimi + en çok kullanılan birkaçının mekaniği (Agonizing Blast: Eldritch Blast hasarına CHA; Thirsting Blade: `attacksPerAction` 2; Repelling Blast: itme), diğerleri "oyunda yok" ⓘ ile.

- ~~**K1 — "Zarla" yöntemi:**~~ **Çözüldü (K2a):** (b) yapıldı, 4d6 en düşük atılır; otomatik ya da masa zarı.
- **K1 — "Aynı 4 alakasız alt sınıf" dolgusu depoda bulunamadı:** her sınıfın tam bir SRD alt sınıfı var. Olası kaynak tarayıcıdaki dış içerik paketi (Ayarlar → Dış içerik) ya da yerel `icerik/` klasörü. Sihirbaz kuralı genel uygulandı (veride alt sınıf yoksa "Yakında"; açılışta sınıfta olmayan alt sınıf temizlenir). Kaynak dış içerikse paketi Ayarlar'dan kaldırman yeterli.

- ~~**L6 — Açılış katman çözünürlüğü:**~~ **Çözüldü (K2b):** (b) 1800 px (kapalı katmanlar 1200).
- ~~**B3 — Sleep ikinci aşaması:**~~ **Çözüldü (WIZARD):** (b) `escalate` + `wakeOnDamage`. Eski metin: SRD 5.2.1'de başarısız save Incapacitated, sonraki tur sonunda ikinci başarısız save Unconscious. Oyunda yalnızca tur sonu save'le biten Incapacitated. Seçenekler: (a) böyle kalsın; (b) iki aşamalı zamanlayıcı (`conditionTimers`'a "ikinci başarısızlıkta durum değişir" alanı; "second failure" kalıbını canavar etkileri de kullanır, Bilinen eksikler'de).
- **B3 — Suggestion serbest metin:** oyunda iki öneri var ("savaşı bırak", "uzaklaş"). Seçenekler: (a) böyle kalsın; (b) Game Master'ın yazdığı öneri günlüğe yazılır, etki yine "turunu kaybeder" olur; (c) öneri listesi veride genişletilir (ör. "silahını bırak", "dostuna yaklaş").
- ~~**B3 — Charm Person/Animal Friendship hasarla bitme kaynağı:**~~ **Çözüldü (K2c):** (b) `casterSide`.
- **B4 — Water Walk:** haritalarda su, bataklık ve lav altıgenleri var (derin su geçilmez, bataklık zorlu). Seçenekler: (a) savaş dışı not kalsın (şimdiki); (b) süren etki `waterWalk`: sıvı altıgenleri düz zemin sayılır (derin su/bataklık kuralı atlanır, lavın hasarı sürer), 10 dosta kadar.
- **B4 — Knock:** Kale haritasında kapı kuralı (`gate`) var. Seçenekler: (a) savaş dışı not kalsın; (b) Knock kapıyı açar (kapı kuralına "açıldı" olayı; 300 ft'lik gürültü yok sayılır).
- **B4 — Ana parça büyüdü:** büyü verisi (`data/spells.json`; B3–B5'te 109 → 168 kayıt) ana parçada; 358 → 385 kB (sınır 500). Seçenekler: (a) böyle kalsın; (b) büyü verisini tembel yüklemeye geçir (`loadSpells()`, canavar ve sınıf verisi gibi; çağrı yerlerinde yükleme sırası gerekir).
- ~~**B5 — Sanctuary:**~~ **Çözüldü (CLERIC):** (b). Eski metin: seçenekler: (a) karar bekliyor kalsın; (b) saldırı/büyü hedeflenirken saldıran WIS save, başarısızsa saldırı boşa gider (eylem/saldırı harcanır; silah, canavar ve büyü yollarına ortak bir "hedef alma" denetimi); (c) basit yaklaşık: korunana saldırılar dezavantajlı (SRD'den uzak).
- ~~**B5 — Warding Bond:**~~ **Çözüldü (CLERIC):** (b). Eski metin: seçenekler: (a) karar bekliyor kalsın; (b) hedefe +1 AC/save ve direnç, hedef hasar alınca büyücüye aynı miktarda ikinci hasar olayı (bütün hasar yollarında ortak kanca); (c) bölüşmesiz (yalnızca güçlendirme; dengesiz).
- ~~**B5 — Jump / Spider Climb:**~~ **Çözüldü (K9c):** (b) yapıldı (ayrıntı DECISIONS.md).
- ~~**B5 — Bestow Curse'ün diğer üç seçeneği**~~ **Çözüldü (CLERIC):** (b). (saldırıya dezavantaj, tur başı WIS save ya da eylem kaybı, büyücünün isabetlerinde +1d8 necrotic): seçenekler: (a) yalnızca ilk seçenek kalsın; (b) üçü de `variants` ile eklensin (tur başı save için B3 zorlama kalıbına "save ile" eki gerekir).

- **K3 — Sihirbaz adım sayısı:** kimlik + tür + sınıf birleşince büyücüde 7, büyücü olmayanda 6 adım oldu (görevde 8/7 yazıyordu; üç adım birleşince iki adım düşer). Seçenekler: (a) 7/6 kalsın; (b) "Soy ve özellikler" gibi ayrı bir adım eklenip 8/7'ye çıkılsın.
- **K3 — Soy büyülerinin yeteneği:** SRD'de soy seçilirken INT/WIS/CHA seçilir; oyunda büyücü sınıfta sınıfın yeteneği, değilse en yükseği. Seçenekler: (a) böyle kalsın; (b) sihirbaza "soy büyüsü yeteneği" seçimi (kayıtta yeni isteğe bağlı alan; büyücü sınıfta ayrı DC gerekir).
- **K3 — Goliath isabet yetenekleri (Fire's Burn, Frost's Chill, Hill's Tumble):** oyunda silah isabetinde otomatik, turda bir kez; oyuncuya sorulmuyor, büyü saldırısında yok. Seçenekler: (a) böyle kalsın; (b) isabette oyuncuya sor (tepki istemi kalıbıyla "kullan / sakla"; yapay zekâ kural tabanlı); (c) büyü saldırılarına da açılsın.
- **K3 — Stone's Endurance kapsamı:** yalnızca saldırı isabetinin hasarında; büyü save'i, alan ve zemin hasarında yok. Seçenekler: (a) böyle kalsın; (b) bütün hasar yollarına ortak "hasar alınca" tepki kancası (Warding Bond ile aynı kanca).
- **K3 — Oyunda olmayan soy özellikleri:** Goliath Large Form (5. seviye) ve Powerful Build, High Elf'in uzun dinlenmede cantrip değiştirmesi, Rock Gnome'un mekanik aletleri. Seçenekler: (a) ⓘ notuyla kalsın; (b) Large Form süren etki olarak (boyut L, hız +10, STR avantajı; yalnızca görsel ölçek değişir), cantrip değiştirme dinlenme ekranında seçim.

- ~~**K4 — Yetkin olunmayan zırhın cezası:**~~ **Çözüldü (K9d):** (b) motorda ceza + sihirbaz uyarısı.
- ~~**K4 — Dağıtılmamış geçmiş bonusu:**~~ **Çözüldü (K9e):** (c) yumuşak uyarı, kaydı engellemez.

---

## K1: Karakter oluşturma sihirbazı

- Tek uzun form 9 adımlı sihirbaza çevrildi (Kimlik, Irk, Sınıf, Puanlar, Beceriler, İlerleme, Donanım, Büyüler, Özet); büyü seçemeyen sınıfta 8 adım.
- Veri, kayıt biçimi ve kurallar aynı: sorunlar `characterIssues` ile adımlara bağlandı (metinler aynı). Eksik "Devam"ı engellemez; Kaydet yalnızca Özet'te ve eksik yoksa çalışır. Eksikler kırmızı düğme, ilgili adıma götürür.
- Masaüstü: üstte adım çubuğu (✓ yeşil / turuncu geçerli / kırmızı "!"), sağda 290 px özet paneli. Mobil: "4 / 9 · Puanlar" başlığı, ilerleme çubuğu, alt özet çubuğu ("N eksik" açılır liste), 48 px Geri/Devam.
- Puanlar: altı kutu tek sırada (mobilde 2 sütun), "N temel + M geçmiş", standart dizide değer tek kutuda (yer değiştirme), puan satın almada "Kalan puan X / 27" çubuğu; geçmiş bonusu ve seviye artışı alttaki kutuda.
- Beceriler: 18 becerilik tek liste, Sınıf (turuncu) / Geçmiş (yeşil, kilitli) rozetleri, sayaçlar. Donanım: zırh türü düğmeleri + Kalkan, silah kartlarında ustalık düğmesi ("★ Nick"), "Silahlar: seçili N · Ustalık X / Y". Geliştirici etiketleri ⓘ ipucunda.
- Alt sınıfı veride olmayan sınıfta "Yakında" kutusu, eksik sayılmaz; kayıtlı geçersiz alt sınıf açılırken boşa çevrilir (bir kerelik not).
- Sihirbaz ayrı parça (`Builder`, 31,9 kB): ana parça **383 → 358 kB**.
- Testler: 7 yeni sihirbaz testi; tam paket 96 dosya / 1097 test; check:harita 160/0, check:ses 15/0.
- Ekran görüntüleri: `docs/sabah/k1-puanlar-masaustu.jpg`, `docs/sabah/k1-puanlar-mobil.jpg`.
- Commit 60186b6.
- Sapmalar: "Zarla" yöntemi yok (karar bekliyor); oyunda ayrı bir "geçmiş" varlığı olmadığı için geçmiş becerilerini oyuncu seçer (en çok 3), seçildiğinde kilitli rozetle gösterilir.

---

## L6: Açılışta kapalıdan açık kanada geçiş

- Kanıt toplandı: açılış dondurulup (Web Animations API) 2x ekran görüntüsü ve katman opaklık/z-sıraları alındı (masaüstü 1280×800, mobil 390×844).
- (a) Kapalı ve açık kanat ilk ≈160 ms'de aynı karede (0,9/0,06 → 0,1/1). Düzeltme: kapalı kanatlar açık kanatlardan önce tamamen söner (140 ms, `wing-at`'ta biter), açık kanatlar katlı pozdan ≈110 ms'de belirir. Sonra: 0 ms 0/0, 60 ms 0/0,84; iki siluet yok.
- (b) Kaynak görselde şerit/çentik yok. Canlı katmanda `will-change: transform` katlı pozda rasterleştirip büyütüyordu; kaldırıldı. Katman çözünürlüğü (1400 px) karar bekliyor.
- (c) Son logo karesinde çentik yok; açılış sırasında kanat katmanının kök kenarındaki dikey kesik (katman kutusu sınırı) kapalı gövdenin üstünde basamak gibi görünüyordu. Kök kenarına %3'lük yumuşak maske; tam açık görünüm aynı. Canlı zarın silueti bu bölgenin dışında (sorun zardan değil).
- Önce/sonra kareleri: `docs/sabah/l6-once-*.jpg`, `docs/sabah/l6-sonra-*.jpg` (0060 çift kanat, 0700 kök basamağı, 2000 son kare, mobil 0700), yakın plan `l6-kanat-koku-once/sonra.jpg`.
- Commit 5bc7f7d.
- Testler: açılış testleri (soğuk açılış, dönüş, atlama, hareketi azalt) yeşil + 1 yeni (kanat devri süresi). Tam paket 96 dosya / 1098 test; check:harita 160/0, check:ses 15/0. Ana parça 357,9 kB.

---

## B3: Zihin kontrolü ve yanılsama

- Yeni motor parçaları (`src/battle/mind.ts` + süren etki alanları): büyüleme (`charm`: büyüleyene saldırı yok), hasarla bitme (`breakOnDamage`), hasarla yeniden save (`damageSave`, Hideous Laughter avantajlı), zorlama hareketi (`compelEvents`: Command Approach/Flee, Fear kaçışı Dash ile, Suggestion "uzaklaş"; tur başında motorca, sonra tur biter), süren zorlama (`commandPersist`), büyücünün turunda hasar (`sourceTurnDamage`), Mirror Image kopyaları (`images`; isabette d6 ≥ 3 kopyaya), Protection from Evil and Good'un Charmed/Frightened koruması (`wardedFrom`, reducer).
- Büyüler: Charm Person, Animal Friendship (yeni), Command (5 sözcük; Drop yalnızca tur kaybı), Hideous Laughter, Fear, Hypnotic Pattern, Calm Emotions (yeni), Suggestion (yeni; iki seçenek), Mirror Image, Phantasmal Force (yeni), Protection from Evil and Good. Büyü sayısı 109 → 113.
- Savaş dışı işaretlenenler (denetimde "savaş dışı"): Minor Illusion, Prestidigitation, Disguise Self, Unseen Servant, Arcanist's Magic Aura, Silent Image, Major Image.
- **Denetim (0–3. seviye, 183 büyü):** önce tam 56 / kısmi 42 / yok 85 → sonra tam 56 / kısmi 47 / yok 80. Zihin kontrolü grubundaki büyülerin hepsi artık kısmi (sapmalar `approx` notunda); hiçbiri "tam" değil çünkü her birinde SRD'den küçük bir sapma var.
- Testler: `src/battle/b3.test.ts` 12 test (her büyü; konsantrasyon, süre, hasarla bitme, zorlama hareketi, replay). Kayıt uyumluluğu: olay biçimi değişmedi (yalnızca süren etkiye isteğe bağlı alanlar ve yeni hasar etkisi `effect_save`); `SAVE_VERSION` 19 kaldı, eski kayıt testleri yeşil.
- Teknik düzeltme: hasar profili takma adları (`const profileOf = damageProfile`) yeni döngüsel içe aktarmayla modül yüklenirken tanımsız kalıyordu; tembel sarmalayıcı yapıldı (7 dosya, davranış aynı).
- Hızlı regresyon (HEAD'e karşı, 100 tohum; standart ve paladin, 3. ve 5. seviye; Mağara, Dungeon, Kale, Volkan): **16 satırın hepsi aynı** (simülasyon partileri yeni büyüleri kullanmıyor).
- Commit d386872. Tam paket 97 dosya / 1110 test yeşil. Ana parça 361,3 kB. check:harita 160/0, check:ses 15/0.
- **Eksik sprite/ikon:** durum sprite'ları Charmed, Frightened, Incapacitated için var. Eksik: Mirror Image kopyaları (jetonda kopya göstergesi yok, yalnızca etki simgesi 👥), Phantasmal Force yanılsaması, Calm Emotions kayıtsızlığı, zorlama hareketi (Command/Fear kaçışı) için ayrı görsel; şimdilik etki simgeleri (emoji).

---

## B4: Aydınlatma, algılama, nesne büyüleri

- Işık: büyü ışıkları karanlık/gece haritalarının ışık listesine (`litHexes`) eklendi: süren etkide `light` (Light, Continual Flame, Flame Blade, Faerie Fire, Starry Wisp) ve alanda `zone.light` (Dancing Lights, Daylight). Yalnızca parlak ışık; ışıksız haritada etkisiz.
- Darkness: yoğun örtü alanı + büyülü karanlık (ışık aydınlatamaz, karanlık görüş içini göremez); Daylight örtüşen Darkness'ı kaldırır.
- Görünmezlik: Faerie Fire (DEX save; saldırılar avantajlı, Invisible yararı yok, ışık), Starry Wisp (isabette aynı işaret), See Invisibility (görünmeze dezavantaj yok). Ortak yer `src/battle/sight.ts`.
- Flame Blade (bonus eylemle hazır, saldırı "Büyüyü sürdür" ile aynı turda da; 3d6 + yetenek, slot başına +1d6), Sorcerous Burst (tür seçimi; patlayan zar yok).
- **Savaş dışı (Game Master'a not):** 25 büyü (Mage Hand, Thaumaturgy, Elementalism, Purify Food and Drink, Arcane Lock, Create Food and Water, Detect Magic, Detect Evil and Good, Detect Poison and Disease, Detect Thoughts, Find Traps, Locate Animals or Plants, Locate Object, Sending, Meld into Stone, Water Breathing, Water Walk, Knock + B3'ün 7 yanılsaması). Sihirbaz çipinde "savaş dışı" etiketi, savaş menüsünde "savaş dışı · Game Master", günlükte not. Ekran görüntüsü: `docs/sabah/b4-savas-disi.jpg`.
- **Denetim:** önce tam 56 / kısmi 47 / yok 80 → sonra tam 56 / kısmi 57 / savaş dışı 25 / yok 45 (yeni durum: savaş dışı). Büyü sayısı 113 → 145.
- Testler: `src/battle/b4.test.ts` 9 test (ışık, karanlık + Daylight, Dancing Lights konsantrasyonu, Faerie Fire, See Invisibility, Starry Wisp, Flame Blade, Sorcerous Burst, savaş dışı notu; replay). `spells.test.ts` yukarı slot listesine Flame Blade eklendi (veri değişikliği). Kayıt sürümü 19 kaldı (yalnızca isteğe bağlı alanlar ve `zone_ended` nedeni `dispelled`).
- Hızlı regresyon (HEAD'e karşı, 100 tohum; standart ve paladin, 3. ve 5. seviye; Mağara, Dungeon, Kale, Volkan): **16 satırın hepsi aynı** (Mağara karanlık haritası dahil; simülasyon partileri yeni büyüleri kullanmıyor).
- Commit f869fbf. Tam paket 98 dosya / 1119 test yeşil. Ana parça 373,8 kB (+12,5 kB büyü verisi; karar bekliyor). check:harita 160/0, check:ses 15/0.

---

## B5: Özel mekanikli büyüler

- Denetimdeki "özel mekanik" grubunun 31 büyüsü (+ Alter Self; Detect Magic B4'te) tek tek ele alındı:
  - **Çalışıyor (14):** Color Spray, Expeditious Retreat, Ice Knife, Alter Self, Darkvision, Dragon's Breath, Enhance Ability, Pass without Trace, Protection from Poison, Bestow Curse, Dispel Magic, Remove Curse (çoğu kısmi, sapmalar `approx`'ta); Darkvision ve Pass without Trace tam.
  - **Savaş dışı (10):** Druidcraft, Comprehend Languages, Floating Disk, Goodberry, Speak with Animals, Animal Messenger, Enthrall, Gentle Repose, Speak with Dead, Tongues.
  - **Karar bekliyor (4):** Sanctuary, Warding Bond, Jump, Spider Climb (yukarıda seçenekler).
  - **Kısmi kaldı (5):** Hex, Mage Armor, Invisibility, Magic Weapon, Mind Spike.
- Küçük motor kancaları: `darkvisionOf`, `checkAdv` (`checkMode`), `stealthAuraFor`, `cureOnCast`, `burst`, `kind: dispel`. Yeni geniş sistem yok.
- **Denetim:** önce tam 56 / kısmi 57 / savaş dışı 25 / yok 45 → sonra tam 58 / kısmi 67 / savaş dışı 35 / yok 23. Büyü sayısı 145 → 168.
- Testler: `src/battle/b5.test.ts` 12 test (veri sınıflaması, Ice Knife patlaması ıskada da, Color Spray süresi, Dragon's Breath, Expeditious Retreat, Alter Self, Darkvision, Enhance Ability, Pass without Trace konsantrasyonu, Protection from Poison, Bestow Curse + Remove Curse, Dispel Magic; replay). Kayıt sürümü 19 kaldı (yalnızca isteğe bağlı alanlar ve `effect_ended` nedeni `dispelled`).
- Hızlı regresyon (HEAD'e karşı, 100 tohum; standart ve paladin, 3. ve 5. seviye; Mağara, Dungeon, Kale, Volkan): **16 satırın hepsi aynı**.
- Commit 62eeb18. Tam paket 99 dosya / 1131 test yeşil. Ana parça 382,9 kB (büyü verisi +23 kayıt). check:harita 160/0, check:ses 15/0.

---

## CILA: B1/B2 sapmalarının düzeltmeleri

1. **Haste / Slow / Ray of Enfeeblement:** Haste'in ek eylemi ("Hızlı eylem", eylemden sonra; tek silah saldırısı, Dash, Disengage, Hide; yapay zekâ kullanır). Slow: DEX save −2, eylem ya da bonus eylem (ikisi değil), Attack tek saldırı. Ray of Enfeeblement: yakın dövüş (STR) saldırıları ve STR kontrolleri dezavantajlı. Ekran görüntüsü: `docs/sabah/cila-hizli-eylem.jpg`.
2. **Entangle/Web:** tur sonu save'i kalktı; eylemle ("Kurtul") Athletics kontrolü büyünün DC'sine karşı. Yapay zekâ tutulunca önce kurtulmayı dener.
3. **Sis içinden görüş:** iki taraf da örtünün dışındayken aradaki yoğun örtü iki tarafı görünmez yapar (avantaj ve dezavantaj birbirini götürür).
4. **Wind Wall:** menzilli silah saldırısı duvardan geçerken otomatik ıskalar (günlükte neden; yapay zekâ boşa atmaz); duvar düz ya da yay biçiminde (önizleme balonunda seçim).
5. **Acid Arrow** yukarı slotta gecikmeli hasar da +1d4; **Silence** içindeki yaratık Thunder'a bağışık; **Blindness/Deafness** Deafened seçilebilir (motor), Deafened Command ve Suggestion'ı engeller.
6. **Flaming Sphere ve ruh sürüsü:** kendi turları yok; sahibi bonus eylemle 30 ft taşır ("Çağrıyı taşı"); küre bitişik düşmana çarptırılır. Yapay zekâ basit kuralla taşır.
7. **Yapay zekâ zemin büyüleri:** Entangle, Web, Grease, Spike Growth, Sleet Storm, Stinking Cloud, Moonbeam: alanda en az iki düşman ve hiç dost yoksa.
- **Denetim:** önce tam 58 / kısmi 67 / savaş dışı 35 / yok 23 → sonra tam 59 / kısmi 66 / savaş dışı 35 / yok 23 (Acid Arrow tam). Kısmi kalanlardaki notlar daraldı (Haste, Slow, Ray of Enfeeblement, Entangle, Web, Fog Cloud, Wind Wall, Silence, Blindness/Deafness, Flaming Sphere, Conjure Animals).
- Testler: `src/battle/cila.test.ts` 11 test (her madde; replay). `b2.test.ts` ve `spells.test.ts` bilerek değişen davranışa göre güncellendi (commit mesajında gerekçe).
- **Hızlı regresyon** (HEAD'e karşı, 100 tohum; standart ve paladin × 3./5. seviye; Mağara, Dungeon, Kale, Volkan): en büyük fark ±2 puan (standart 3 Volkan 62 → 63, Dungeon 91 → 90; paladin 5 Volkan 89 → 91); aralık dışı satırlar önceden de dışındaydı (`docs/harita/DENGE.md`).
- Tam paket 100 dosya / 1142 test yeşil. Ana parça 384,8 kB. check:harita 160/0, check:ses 15/0. Kayıt sürümü 19 (yeni olaylar `haste_action`, `summon_steered`; eski kayıtlar yüklenir).
- Commit 1c745ed.

---

## L7: Son logo karesinde zarın omuzlarındaki çentik

- Kanıt (2x, son kare, koyu/açık, masaüstü/mobil): (A) L6'nın kök kenarı maskesi kaldırılınca omuzlardaki açık kırmızı çentik kayboluyor; fark yalnızca kanat kökünün %3'lük şeridinde (maske şeridi yarı saydam bırakıp alttaki geniş gövdenin hafif kaymış konturunu gösteriyordu). (B) Canlı zar/parlama/göz gizlenince omuzlarda değişen piksel yok. (C) Canlı zar son karede sönmüş (devir), silueti çentiğe katkı vermiyor; kaynak `logo-acilis.webp` omuzlarda temiz. **Neden: A (L6 maskesi).**
- Düzeltme: maske yalnızca kanatlar açılırken; tam açılınca maske kutusu büyüyüp saydam şerit katmanın dışına çıkıyor (`splash.css`, `splash-mask-off`). L6'nın açılış sırasındaki kök basamağı düzeltmesi korunuyor.
- Önce–sonra: `docs/sabah/l7-omuz-{dark,light}-{masaustu,mobil}.jpg` (2x, 5x/10x büyütme), tam kare `l7-once-masaustu-koyu.jpg` / `l7-sonra-masaustu-koyu.jpg`, deneyler `l7-deney-A-maske.jpg`, `l7-deney-B-zarsiz.jpg`.
- Açılış testleri 21/21 yeşil; typecheck ve build yeşil; check:harita 160 kontrol 0 hata, check:ses 15 kontrol 0 hata. Ana parça 384,8 kB (değişmedi). Kaynak görselde kusur yok (karar bekleyen yok).

## K3: Tek ilk adım ve tür soyları

- **İlk adım "Karakter":** kimlik (ad, seviye, görünüm), tür kartları ("Yetenek puanı bonusu türden değil, geçmişten gelir." notuyla), soy kartları, sınıf kartları, alt sınıf ve özellikler tek adımda. Adım sayısı büyücüde 7, büyücü olmayanda 6 (karar bekleyenlerde). Adım çubuğu, ilerleme çubuğu ve eksik düğmeleri yeni adıma gidiyor ("Ad boş" → Karakter).
- **Jeton önizlemesi:** jetonu tür, görünüm ve sınıf belirliyor; üçü de anında değiştiriyor (test). Masaüstünde sağ panelde büyük (200 px), mobilde üstte küçük yapışkan şerit. Görüntüler: `docs/sabah/k3-karakter-masaustu.jpg`, `docs/sabah/k3-karakter-mobil.jpg`.
- **Soy seçici:** açılır liste yerine kartlar (masaüstünde yan yana, mobilde alt alta); kartta ad ve yalnızca ayıran özelliklerin kısa özeti (veride `summary`, TR/EN). Aynı özet özet panelinde ve karakter kartında.
- **Dragonborn:** 10 ata türü nefes türünü ve direnci zaten doğru veriyordu (test eklendi). **Tiefling:** direnç vardı; soy büyüleri (Abyssal, Chthonic, Infernal; 3. ve 5. seviye) eklendi, Hellish Rebuke slotsuz tepki.
- **Elf** (Drow: karanlık görüş 120 ft, Dancing Lights, Faerie Fire, Darkness; High Elf: Prestidigitation, Detect Magic, Misty Step; Wood Elf: hız 35 ft, Druidcraft, Longstrider, Pass without Trace), **Gnome** (Forest: Minor Illusion, Speak with Animals yetkinlik bonusu kadar; Rock: Mending, Prestidigitation), **Goliath** (6 ata, yetkinlik bonusu kadar): mevcut sistemlerle bağlandı. Seviyeli soy büyüsü uzun dinlenmede bir kez slotsuz; büyücü olmayan karakterde büyü yeteneği INT/WIS/CHA'nın en yükseği.
- **Goliath:** Fire/Frost/Hill silah isabetinde otomatik (turda bir), Stone ve Storm tepki, Cloud bonus eylemle 30 ft ışınlanma (savaş menüsünde altıgen seçilir). Kısmi olanlar yalnızca ⓘ ipucunda.
- **Soy yetenekleri** özette ve savaş kartında soy adıyla ("Drow: Faerie Fire"); savaş dışı ya da oyunda olmayanlar ⓘ ile.
- **Eski kayıt:** soyu boş Elf/Gnome/Goliath karakter ilk soyu alır, bir kerelik not. Kayıt sürümü 19.
- **Celestial:** veride alt seçeneği yok, dokunulmadı.
- **Testler:** `src/battle/lineage.test.ts` (10: özet verisi, 10 Dragonborn atası, Tiefling/Elf/Gnome büyü ve kaynakları, Drow slotsuz Faerie Fire + replay, Goliath isabet/tepki/ışınlanma + replay, eski kayıt), `wizard.test.tsx` (+3: eksiklerin adımı, jeton önizlemesi, soy kartları ve özette soy). Değişen eski testler: adım adları ve sayıları, "miras" → "soy" metni.
- **Doğrulama:** typecheck, tam paket 101 dosya / 1155 test yeşil, build (ana parça 384,8 → 394,2 kB: tür ve kaynak verisi + soy modülü; sınır 500), check:harita 160/0, check:ses 15/0. Hızlı regresyon (HEAD'e karşı, 100 tohum, standart ve paladin, 3. ve 5. seviye, Mağara/Dungeon/Kale/Volkan): kazanma oranları ±2 puan içinde (Elf üyelere soy yazıldı).

## H-SLOT: Yarım büyücünün (Ranger, Paladin) büyü yuvası yok

- **Yeniden üretim:** (a) sihirbazla yeni Ranger/Paladin 1/3/5 ve (b) hazır örnekler savaşa doğru yuvayla giriyor (1: 2, 3: 3, 5: 4 + 2); (c) **kayıtlı durumu olan** karakter (boş formun varsayılanı Fighter iken dinlenmiş ya da savaşmış, sonra Ranger/Paladin yapılmış ya da seviye atlamış) savaşa 0 yuvayla giriyordu: menüde her büyü "slot yok".
- **Neden:** yuvalar kayda yazılmıyor, savaşa girişte sınıf tablosundan hesaplanıyor (tablo doğru, 1. seviyeden başlıyor; sihirbaz alanı yazmıyor). Savaşlar arası durum kalan yuvayı tutup yeni tabloyla "en az" alındığından kazanılan yuvalar kayboluyordu.
- **Düzeltme:** durumda en çok yuvalar da (`slotMax`) tutuluyor; harcanan düşülüyor. Eski kayıtlarda yuvalar açılışta bir kez tamamlanıyor, kısa not ("Büyü yuvaları sınıf ve seviyeye göre tamamlandı"). Kayıt sürümü 19.
- **Testler:** `src/rules/slots.test.ts` (her sınıf ve seviye 1–20 için yuva tablosu, sihirbazla oluşturulan Ranger/Paladin 1/3/5 savaşta, Fighter → Ranger ve seviye atlama, eski kayıt onarımı). Değişen eski test: savaş sonucu durumu artık `slotMax` içeriyor.
- **Ekran görüntüsü:** `docs/sabah/h-slot-ranger-buyu-menusu.jpg` (eski kayıtlı 5. seviye Ranger, onarımdan sonra büyü menüsü: hepsi seçilebilir).
- **Doğrulama:** typecheck, tam paket 102 dosya / 1159 test yeşil, build (ana parça 395,0 kB), check:harita 160/0, check:ses 15/0; hızlı regresyon (standart ve paladin, 3. ve 5. seviye, 4 senaryo) HEAD ile birebir aynı.

## K4: Karakter sihirbazı cilası

- **İlerleme adımı:** yetenek artışı her ASI yuvasının kendi kartında (altı yetenek −/+, "Kalan puan n / 2", önce → sonra skoru; +2 / +1+1, 20 sınırı aynı). Puanlar adımında yalnızca temel puan ve geçmiş bonusu.
- **Puanlar:** standart dizide açılır liste yok; kutuya dokun, değer çipini seç (başka kutudaki değer soluk, seçilirse yer değiştirir). Geçmiş bonusu tek satır; mobilde ≥ 44 px.
- **Beceriler:** Türkçe adlar (İngilizce adı yanında küçük), düğmeler ≥ 44 px, mobilde okunaklı düzen.
- **Donanım:** zırh/kalkan/silahta "yetkin / yetkin değil" rozeti (zırh eğitimi SRD sınıf tablosundan `armorTraining`), "Yalnızca yetkin olduklarım" süzgeci (varsayılan açık). Zırh cezası motorda olmadığı için uyarı konmadı (karar bekleyenlerde).
- **Uyum sınırı:** motor bütün uyumlu eşyaları uyguluyordu; artık en çok 3 (ilk 3). Dördüncü seçilemez, sayaç "uyum n / 3"; eski kayıtta fazlası Donanım eksiği.
- **Özet:** tek Kaydet; dağıtılmamış geçmiş bonusu satırı kaldırıldı (eksik sayılmıyor; karar bekleyenlerde).
- **Alt sınıf adları:** "Evokasyon Ustası (Evoker)", "Yaşam Etki Alanı (Life Domain)", "Bilgi Koleji (College of Lore)"; listede TR + SRD adı.
- **Testler:** `src/screens/k4.test.tsx` (8: değer çipleri, uyum sınırı sorun/etki/arayüz, zırh eğitimi, rozet ve süzgeç, tek Kaydet, Türkçe adlar), `asi-ui.test.tsx` yeni yere göre yeniden yazıldı; wizard testinde beceri adı ve kutu sınıfı güncellendi. Tam paket 103 dosya / 1168 test yeşil; build (ana parça 396,7 kB), check:harita 160/0, check:ses 15/0; hızlı regresyon HEAD ile birebir aynı.
- **Ekran görüntüleri:** `docs/sabah/k4-ilerleme-masaustu.jpg`, `docs/sabah/k4-ilerleme-mobil.jpg`.

## K5: Taşıma kapasitesi

- **Veri:** bütün silah, zırh ve eşyalarda `weight` (lb); silah/zırh SRD tablolarından, eşyalar SRD Adventuring Gear tablosundan; SRD'de ağırlığı olmayan sihirli eşyalarda varsayım `weightApprox: true` (DECISIONS.md). Kalkan 6 lb ve eşikler `data/tasima.json`.
- **Kural:** kapasite Güç × 15 lb. Ayarlar'da "Taşıma yükü kuralı": Kapalı / SRD sınırı (varsayılan) / Kademeli (Güç × 5 üstü Yüklü −10 ft; Güç × 10 üstü Ağır yüklü −20 ft + STR/DEX/CON testleri, kurtarmalar ve saldırılarda dezavantaj).
- **Sihirbaz:** Donanım adımında "Taşınan x / y lb" çubuğu (kademelide eşik çizgileri), aşınca kırmızı uyarı; kartlarda ağırlık. SRD sınırında aşan karakter Özet'te eksik (Kaydet kapalı). Eski kayıt açılır, listede ve savaş kartında "⚖" rozeti.
- **Testler:** `src/rules/carry.test.ts` (5: veri, kapasite/yük, SRD sınırı ve eski kayıt, kademeli hız ve dezavantaj, kapalı kural), `src/screens/k5.test.tsx` (2: çubuk ve ağırlıklar, aşınca uyarı ve Özet'te eksik). Tam paket 105 dosya / 1175 test; check:harita 160/0, check:ses 15/0. Hızlı regresyon HEAD ile birebir aynı (simülasyonda kural kapalı).
- **Boyut:** ana parça 396,7 → 400,4 kB (ağırlık verisi, taşıma modülü ve metinler).
- **Sapmalar:** savaşta SRD sınırının (kapasiteyi aşmanın) etkisi yok; aşan karakter yalnızca eski kayıtta olabilir.
- **Ekran görüntüleri:** `docs/sabah/k5-donanim-masaustu.jpg` (kademeli kural), `docs/sabah/k5-donanim-mobil.jpg` (SRD sınırı).

## K6: Büyü seçim sınırları ve sınıf büyü listeleri

- **Sınırlar SRD sınıf tablolarından** (eksik tablo yok): Cantrip, Hazırlanan (Prepared Spells), en yüksek büyü seviyesi; Wizard büyü kitabı 6 + 2/seviye; Warlock'ta 2024 kuralı (Prepared Spells sütunu, Pact Magic yuvaları).
- **Büyüler adımı:** cantrip ve seviye grupları, sayaçlar ("Cantrip 3 / 4", "Hazırlanan 7 / 9", "Büyü kitabı 10 / 14"), sınırda seçim kapalı, erişilemeyen seviyeler kilitli, oyunda olmayan SRD büyüleri soluk ("oyunda yok"). Wizard'da Kitap → Hazır. `savaş dışı` etiketleri ve büyü kartları aynı.
- **Sınıf listeleri:** 8 sınıfın SRD 5.2.1 listesi kimlikle bağlı (`data/sinif-buyuleri.json`, yalnızca oluşturucu parçasında).
- **Fazla seçim:** seviye/sınıf değişince ayıklanmıyor; Özet'te "Hazırlanan büyü fazla (n / m)" eksiği (eski kayıt da açılır, eksik olarak işaretlenir).
- **Savaş:** menü yalnızca hazırlanan + cantrip (+ her zaman hazır, soy). Bonus eylem büyü kuralı: SRD 5.2.1'deki karşılığı "turda tek yuvalı büyü" zaten uygulanıyordu (test eklendi); 2014'teki "yalnızca eylemlik cantrip" kısıtı 5.2.1'de yok (DECISIONS.md).
- **Testler:** `src/screens/k6.test.tsx` (6: 8 sınıf × 1–5 tablo sayıları, listelerin SRD ile aynılığı, Wizard 5 sayaçları ve kilitli seviyeler, sınırda kapalı düğmeler ve kitap şartı, eski kayıtta fazla seçim, turda tek yuvalı büyü). Tam paket 106 dosya / 1181 test; check:harita 160/0, check:ses 15/0; hızlı regresyon HEAD ile birebir aynı.
- **Boyut:** ana parça 402,3 kB; oluşturucu parçası 68,5 kB (sınıf listeleri burada).
- **Ekran görüntüleri:** `docs/sabah/k6-buyuler-masaustu.jpg`, `docs/sabah/k6-buyuler-mobil.jpg` (Wizard 5).

## Kuyruk 3: K9a–K9e, K2a–K2c, K8

| Görev | Commit | Özet |
|---|---|---|
| K9a | `553c464` | 18 savaş dışı büyü, Game Master notu TR/EN (`gmNoteEn`); denetimde "yok" 23 → 5 |
| K9b | `c6a0f05` | `docs/harita/UPCAST.md` (61 büyü: 54 uygulanıyor, 1 kısmen, 2 yalnızca süre, 4 karar/ayrı iş, 0 uygulanmayan). Fireball, Cure Wounds, Bless… kod hazırdı, `applied` bayrağı eksikti; Fog Cloud yarıçapı, Ice Knife patlaması, Dragon's Breath, Enhance Ability, Magic Weapon +2/+3, Bestow Curse süre/konsantrasyon |
| K9c | `4d0444c` | Dikey hareket bayrağı (`ignoresHeight`/`climbs`); Spider Climb ve Jump süren etki; Fly/Levitate/Gaseous Form zaten yükseklik ve zemin engelini yok sayıyordu |
| K9d | `25f1736` | Eğitimsiz zırh: STR/DEX saldırı/save/kontrol dezavantajı, büyü yok; eğitimsiz kalkan AC vermez (SRD); sihirbaz uyarısı. **Örnek karakter:** Tavi (Cleric) Chain Mail → Half Plate (AC 18 → 17) |
| K9e | `cc4d78f` | Özet'te yumuşak uyarı, kaydı engellemez, eksik sayılmaz |
| K2a | `0eb251f` | "Zarla (4d6)": otomatik ya da masa zarı (elle zar defteri), yeniden atma yok, kutu seçimiyle yerleştirme |
| K2b | `1ce29d6` | Açılış 1400 → 1800 px, kapalı katmanlar 900 → 1200; açılış dosyaları 243 → 328 kB; ana parça etkilenmedi |
| K2c | `165fe75` | Charm Person / Animal Friendship `breakOnDamage: 'casterSide'` |
| K8 | `6bfcb23` | `docs/harita/ALT-IRK-GORSEL.md` (yalnız inceleme) |

- **Değişen eski testler:** `spells.test.ts` (uygulanan yukarı slot listesi 18 → 55; Fireball beklentisinde `applied`), `b5.test.ts` (Jump/Spider Climb artık süren etki), `k6.test.tsx` ("oyunda yok" örneği kilitli 4+ seviyede), `k4.test.tsx` (eğitimsiz zırh uyarısı var; geçmiş bonusu yumuşak uyarısı var), `logo.test.tsx` (logo-acilis genişliği 1800), `b3.test.ts` (Animal Friendship `breakOnDamage: 'casterSide'`).
- **Denge** (`docs/harita/DENGE.md`): K9b 16 satır ±2 içinde. K9d aralık dışı iki satır: standart 3 Kale %84 → %78 (−6), paladin 3 Kale %90 → %86 (−4); neden Tavi'nin AC'si. K9c ve K2c sim partilerini etkilemiyor (ölçülmedi, gerekçe DECISIONS.md'de).
- **Ekran görüntüleri:** `docs/sabah/k2a-zarla.png`, `k9d-zirh-uyari.png`, `k9e-gecmis-bonusu.png`.
- **Kuyruk sonu:** tam paket 111 dosya / 1205 test yeşil; check:harita 160/0, check:ses 15/0; ana parça 412,9 kB (sınır 500).
- **Not:** gece boyunca bir kez işçi süreci yeniden başladı (bellek); yarıda kalan K9d regresyonu ve kontroller baştan, sırayla koşuldu. Kayıp yok.

---

## K7: Saldırı ve büyü sayısı denetimi

- **Denetim:** `docs/harita/SALDIRI-DENETIMI.md` (her sınıf 1–5. seviye Attack eylemi saldırısı, Fighter 11/20; bonus eylem ve tepki saldırıları, ustalıklar; cantrip ölçeği, ışın sayıları, tur sınırları, Haste/Slow, turda tek yuva).
- **Sonuç:** Extra Attack sayıları, Light/Nick, Martial Arts/Flurry, fırsat saldırısı, Cleave, Sneak Attack turda bir, Spirit Guardians, Divine Smite, Haste tek saldırı, cantrip ölçeği ve Eldritch Blast ışınları SRD ile uyumlu.
- **Düzeltilen:** Magic Missile ve Scorching Ray'in yukarı slot dartı/ışını uygulanmıyordu (slot başına +1); düzeltildi, test `src/battle/k7.test.ts` (dart/ışın sayıları, Eldritch Blast 1/5/11/17, Extra Attack tablosu).
- **Regresyon:** paladin 5 Mağara 70 → 74 (+4; `docs/harita/DENGE.md`), diğer satırlar ±1 içinde.
- **Değişen eski test:** `spells.test.ts` uygulanan yukarı slot listesi (Magic Missile, Scorching Ray eklendi).
- **Karar bekleyen:** Eldritch Invocations (yukarıda). Tam paket 107 dosya / 1184 test; ana parça 402,3 kB; check:harita 160/0, check:ses 15/0.

