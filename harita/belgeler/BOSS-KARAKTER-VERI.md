# BOSS-KARAKTER-VERI: üç ana boss karakter kâğıdı + onay listesi + eşya gücü durumu

Tarih: 2026-11-29. Dal: `boss-karakter-veri` (`origin/birlesik` 101b27a5 üstünde; BIRLESTIR-3 içeride: SAKATLIK-S1–S3B,
DUSMAN-KAGIT-1/2A/2B, HEROIC-INSPIRATION-TAM). **Yalnız veri**: kod değişmedi, kural sürümü (112) ve kayıt sürümü (30) değişmedi.
Kaynaklar: `docs/katalog/` (yerel, depo dışı) "1. ve 2. Ana Boss Kataloğu" ve "Hex'in Paladin Zırhı ve On Mühür Taşı Sistemi" PDF'leri,
`data/items-katalog.json` (BOSS#1–#18), `data/yuva-kurallari.json`, şema `harita/belgeler/BOSS-PROFIL-SEMA.md`.

Kâğıtlar `data/kagit-dusmanlar.json` `kagitlar.mora`, `kagitlar.tarvok`, `kagitlar.hex` (Serüven/sefer listesinde `kagit:<kimlik>`).
Kayıtta yeni isteğe bağlı alan `olusturucu` (`method`, `rolled`, `classSkills`, `otherSkills`): kâğıdın oluşturucu kaydının geri
kalanı; motor okumaz, veri testi oluşturucu kurallarıyla denetler. Test `src/app/bossKarakter.test.ts`.

## (a) Kuruldu / kurulamadı

| | Al-İha Mora (`mora`) | Dağezen Tarvok (`tarvok`) | Hex, Princeps Tenebrarum (`hex`) |
|---|---|---|---|
| Irk / soy | Elf, Dark Elf (`drow`; "Karanlık Elf, Gölge Soyu"), soy büyüleri INT | Goliath, Stone (`stone`; "Taş Golyatı, Taş Devi Soyu") | Celestial, Göksel Uyanış `kirik-kanat` ("Kırık Kanat, Düşmüş Göksel Soy"; 13+ seviyede normal uçuş) |
| Cinsiyet, seviye | erkek, 20 | erkek, 20 | erkek, 20 |
| Sınıflar | Wizard 14 (`aldatma-ogretisi`) / Sorcerer 3 (`ceren-urperten`) / Warlock 3 (`hortlak`) | Barbarian 14 (`heybet-yolu`) / Fighter 6 (`pehlivan`) | Paladin 11 (`asi-yemin-bozan`) / Warlock 5 (`kargisci`) / Sorcerer 4 (`ilahi-kan`) |
| Alt sınıf paketi | `icerik/ek-wizard/sorcerer/warlock.json`: bulundu | `ek-barbarian/fighter.json`: bulundu | `ek-paladin/warlock/sorcerer.json`: bulundu |
| Geçmiş | Sage (Bilge; +2 INT, +1 CON; Magic Initiate Wizard: Acid Splash, Dancing Lights, Hideous Laughter) | Soldier (Asker; +2 STR, +1 CON; Savage Attacker) | Soldier (Asker; +2 STR, +1 CON; Savage Attacker) |
| Skorlar (son) | INT 20, CHA 18, CON 16, WIS 16, DEX 14, STR 8 (PDF; ZIHIN-ATLAMA-2'nin DEX 13'ü MORA-CUBBE-VE-DENGE'de geri alındı) | STR 20, CON 20, DEX 14, CHA 12, WIS 8, INT 6 (PDF STR 22) | CHA 20, STR 18, CON 18, WIS 14, DEX 12, INT 12 (PDF CHA 22) |
| Seviye yuvaları | Wizard 4/8/12: ASI (INT+2, INT+2, WIS+2) | Fighter 1: Great Weapon Fighting; Barbarian 4/8/12: ASI (STR+2, CON+2, CON+2); Fighter 4: Grappler (STR+1); Fighter 6: ASI (CON+1, DEX+1) | Paladin 2: Great Weapon Fighting; Paladin 4/8: ASI (CHA+2, CHA+2); Warlock 4: ASI (STR+1, CON+1); Sorcerer 4: ASI (CON+2) |
| Büyüler | Wizard: 5 cantrip, 18 hazır (1–7. seviye: Shield, Counterspell, Hypnotic Pattern, Phantasmal Killer, Greater Invisibility, Hold Monster, Dominate Person, Eyebite, Mass Suggestion, Forcecage…), kitapta 32; Sorcerer: 4 cantrip + 6; Warlock: Eldritch Blast, True Strike + Hex, Bane, Darkness, Hellish Rebuke | yok | Paladin 10 (Command, Divine/Searing/Shining Smite, Bless, Shield of Faith, Divine Favor, Magic Weapon, Aid, Dispel Magic); Warlock 3 cantrip + 6 (Hex, Hellish Rebuke, Misty Step, Hold Person, Counterspell, Fear); Sorcerer 5 cantrip + 7 (Shield, Chromatic Orb, Magic Missile, Mirror Image, Blur, Scorching Ray, Shatter) |
| Diğer seçimler | Invocation: Eldritch Mind, Repelling Blast, Agonizing Blast (Eldritch Blast); Metamagic: Subtle, Heightened | Weapon Mastery: Maul, Javelin, Greataxe, Greatsword | Invocation: Pact of the Blade (Greatsword), Eldritch Smite, Thirsting Blade, Eldritch Mind, Agonizing Blast; Metamagic: Quickened, Heightened; Weapon Mastery: Greatsword, Longsword |
| Ekipman | Zırhsız; Quarterstaff ↔ Filakteri Sarkacı (`silahBagi`); Kör Nokta Cübbesi | Zırhsız; Maul ↔ Zincirli Dikilitaş, Javelin; Kaya Koşumu | Plate Armor + Hex'in Paladin Zırhı (10/10 Sv.3 taş: `yuvalar`), Greatsword ↔ Kaltakkıran |
| Savaşçı (düşman) | AC 16 (Cübbe 12 + DEX + 2; MORA-CUBBE-VE-DENGE), HP 145, DC 19, büyü +11; yuva 4/3/3/3/2/1/1/1/1 + Pact 2×2. | AC 20 (zırhsız 17 + Koşum 3), HP 239, hız 40; Dikilitaş +14, 2d6+8 (+1d8 gürültü), 2 saldırı | AC 18, savaşta 20 (10 taş kademesi +2), HP 191, DC 19; Kaltakkıran +11, 2d6+5 (CHA, Pact of the Blade), 2 saldırı; 13 hasar türüne bağışık; yuva 4/3/3/3/2 + Pact 2×3. |
| Oluşturucu kuralları | sorunsuz (`characterIssues` boş) | sorunsuz | sorunsuz |
| Boss profili | efsanevi 3 (Psişik Mızrak ışın 3d8, Gölge Kayması 30 ft ışınlanma, Yüzyıllık Ninni 30 ft koni DC 19 WIS 3d8 + Frightened), LR 3, Faz 2 (6d10 geçici can, +1 efsanevi), görsel `mora` | efsanevi 3 (Dikilitaş Savuruşu vuruş, Dairesel Yıkım 15 ft DC 19 STR 4d8 + 15 ft itme + Prone, Kan Isınması 2d6+8 geçici can kendine), LR 3, Faz 2 (5d10 geçici can, isabete +1d6, +1 efsanevi), görsel `tarvok` | efsanevi 3 (Kaltakkıran Savuruşu vuruş, Dehşet Görünümü 10 ft DC 20 WIS Frightened, Jiletli Geri Çekiş 15 ft DC 18 STR 2d6 kesici + 10 ft çekme + Prone), LR 3, Faz 2 (6d10 geçici can, isabete +1d8 nekrotik, +1 efsanevi), `yz.ucus`, tetik "yenildi" → zırh `hasarli`, görsel `hex` |
| Kurulamayan | — | Huge 3×3 gövde ve +10 ft erişim (Heybet Yolu paketinin işi; kâğıtta boy alanı yok), STR 22 (tavan 20), GWM/Sentinel/Tough (SRD 5.2.1'de yok) | CHA 22 (tavan 20), Kararma/İhanet (motorda yok) |

Profil eylemlerinin değerleri (DC, zar) PDF'teki eşya/sınıf güçlerinden yaklaşık alındı; hepsi ONAY BEKLİYOR.

### Kısa savaş denemesi (bilgi; denge ölçümü değil)

Yerel `icerik/` ile, Çöl (gündüz), 5 kişilik 20. seviye standart parti, 3 tohum, 20 tur sınırı (`chooseCommand` iki taraf):

| Boss | Sonuç |
|---|---|
| Mora | 3/3 parti kazanır, 2. turda; efsanevi 2–4, LR 1–2 harcandı, Faz 2 açıldı. YZ yalnız Hex ve Acid Splash yaptı (yüksek seviye büyü seçmedi). |
| Tarvok | 3/3 parti kazanır, 3–10. turda; efsanevi 2–16, Faz 2 açıldı; bir tohumda 2 kahraman düştü. |
| Hex | **0/3 bitmedi**: 20 turda 191 HP'nin 8–13'ünü kaybetti (10/10 taş: 13 hasar türüne bağışık + fiziksel bağışıklık). Faz 2 hiç açılmadı. PDF'teki yenilme anahtarı (İhanet Çatlağı) motorda yok. |

## (b) ONAY BEKLİYOR

1. **CR önerileri (Serüven XP'si; elle, hesaplanmaz):**
   - Mora **21** (33 000 XP). Gerekçe: savunması zayıf (HP 145, AC 16; tahmin CR 6), saldırısı 9. seviye yuva ve DC 19 büyüler + 3 efsanevi
     eylem + LR 3; ilk ana boss olarak en düşük. Deneme: 2 turda düşüyor; profil güçlenmezse 20 de savunulabilir.
   - Tarvok **22** (41 000 XP). Gerekçe: HP 239, AC 20, öfke direnci, 2 saldırı +14; efsanevi ve Faz 2 ile Mora'dan uzun yaşıyor.
   - Hex **24** (62 000 XP). Gerekçe: son ana boss, 13 türe bağışık, AC 20, Pact + Paladin smite. Bağışıklık sorunu (madde 2) çözülmeden
     CR anlamsız (yenilemiyor).
2. **Hex'in 10/10 taşı (KARAR GEREKİYOR):** PDF'e göre 3. boss savaşında zırh 10 taşla tam. Bugün motorda İhanet Çatlağı (Üstün Varlık
   Çekimi, duruşu kırılınca 2 taşın bağışıklığının düşmesi) yok; sonuç: parti Hex'e hasar veremiyor. Seçenekler: (a) BOSS-ESYA-KANCA'da
   İhanet Çatlağı kancası (önerim), (b) o gelene dek bossun kâğıdında daha az taş (ör. 5: fiziksel direnç + 5 tür bağışıklığı),
   (c) Faz 2'de `bagisiklikKaldir` (yalnız temel bağışıklığı kaldırır; taş bağışıklığı süren etkiden geldiği için işlemez, kod ister).
3. **Skor tavanı:** PDF Tarvok STR 22, Hex CHA 22; SRD tavanı 20 (Epic Boon yok: hiçbir sınıf 19. seviyede değil). 20 yazıldı. 22 istenirse:
   eşya (ör. Belt of Giant Strength) ya da profil alanı gerekir.
4. **Geçmişler:** Mora Sage (PDF "Yasak İlimler Bilgesi"), Tarvok Soldier (PDF "Gladyatör"), Hex Soldier (PDF "Sürgün Komutan";
   alternatif Soylu: STR/INT/CHA, Skilled). Özgün boss geçmişi yok.
5. **Feat'ler:** SRD 5.2.1'de genel feat yalnız ASI ve Grappler: Tarvok'ta Grappler (Pehlivan), PDF'teki Great Weapon Master + Sentinel +
   Tough yok. Fighting Style: Tarvok ve Hex Great Weapon Fighting. Origin: Mora Magic Initiate (Wizard), diğerleri Savage Attacker.
6. **Büyü listeleri** (yukarıdaki tablo): Mora korku/zihin, Hex smite + Shield. PDF'teki Psychic Lance, Mind Sliver SRD'de yok.
   Mora'da PDF "Hızlandırılmış" de anıyor; Sorcerer 3'te 2 Metamagic: Subtle + Heightened seçildi (Quickened yerine).
7. **Invocation'lar:** Mora Eldritch Mind ("Kadim Zihin"), Repelling Blast ("İtici Işın"), Agonizing Blast; Hex Pact of the Blade,
   Eldritch Smite ("Kargışçı Çarpması": kuvvet + Prone), Thirsting Blade (Paladin Extra Attack ile toplanmaz), Eldritch Mind, Agonizing Blast.
8. **Boş uyum yuvası:** Mora ve Tarvok 2/3 uyumlu eşya taşıyor (üçüncü yuva boş). Katalogdan üçüncü eşya istenirse adını yaz.
   Hex'te zırh PDF'e göre 10 taşta 3 uyum yuvasını kilitler; motorda 1 sayılıyor.
9. **Boss profili eylemleri ve Faz 2 değerleri** (tablodaki üçer eylem, 5d10/6d10 geçici can, +1d6/+1d8): eşya güçlerinin yerine değil,
   kancalar gelene dek yaklaşık. Tarvok "Kan Isınması" PDF'te +15 geçici can; zar ifadesi 2d6+8 (ort. 15).
10. **YZ rolü, kaynak kullanımı, imza eşya önceliği:** BOSS-ESYA-KANCA'da (kural sürümü 113) şemaya eklendi ve Mora/Tarvok profillerine yazıldı (`yz.rol`, `yz.kaynak`, `yz.esyaOnceligi`; DECISIONS.md BOSS-ESYA-KANCA). Önceki not: profil şemasında yalnız `yz.ucus` var; bilinmeyen alan profili tümden geçersiz
    kılar (uygulanmaz), bu yüzden yazılmadı. Öneri (şema + kod gerektirir): `yz.rol` (Mora kontrol/büyücü, Tarvok ön saf, Hex ön saf/
    smite), `yz.kaynak` (Mora önce 5+ yuva kontrol büyüsü, Hex isabette smite), `yz.esyaOnceligi` (eşya güçleri kancalanınca).
    Game Master kurulumunda rol bugün de seçilebiliyor (`set_ai_role`).
11. **Jeton etiketi:** boss görselinde etiket adın ilk iki sözcüğünden: "AM", "DT", "HP" (Hex, Princeps → "HP", can ile karışabilir).

## (c) Eşya güçleri: motorda durum

Görev BOSS-ESYA-KANCA (kural sürümü 113, 2026-11-29) sonrası güncel: bu görevin bağladıkları **çalışıyor (113)** yazılı; 112 ve altı savaşta eski durum.

Etiketler: **çalışıyor** (motor yapıyor; kısmi olan ayrıca yazıldı) · **eşya kancası eksik** (motorda yapı taşları var, eşyaya bağlanmadı)
· **mekanik alan boş** (veride mekanik yok: savaş dışı, Serüven ya da yeni sistem). PDF'in "Oyundaki durum" satırındaki kanca adları
parantezde.

Kâğıt kurulumunda `ekler`, `saveEk`, `hedefSayisi`, `alanBirak`, `yetenekler`, `yetenekEkle` anahtarları **gerekmedi** (bu bosslar katalog
canavarı değil; güçler eşya ve sınıf verisinden).

### Al-İha Mora

**PDF'ten sapmalar (MORA-CUBBE-VE-DENGE, 2026-11-30; kural sürümü 118):**

| Alan | PDF / önceki | Şimdi | Durum |
|---|---|---|---|
| Zincir save DC'si (`zihinAtlama.dc`) | 16 | **18** | **geçici, yerel ölçüme kadar** (kullanıcı daha önce DC 16'yı yeterli bulmuştu; bulut ölçümü `icerik/` olmadan) |
| Faz 2 geçici can (`faz2.geciciCan`) | 6d10 | **30d10** | **geçici, yerel ölçüme kadar** (bulutta `icerik/` yok; paket alt sınıf özellikleri sayılmadı) |
| YZ: zincir bitince bedenine dön (`data/yapay-zeka.json` `zihin.zincirBitinceDon`) | açık (MORA-DENGE a) | kapalı | yalnız YZ kararı (ölçümde kapalı daha zor) |
| YZ: öncelikli kontrol büyüleri (`yz.buyuOnceligi`) | yok | Forcecage, Dominate Person, Hypnotic Pattern, Mass Suggestion; ilk 2 tur | yalnız YZ kararı |
| Açılış hamlesi (`zihinAtlama.acilis`) | yok | bonus eylemle savaş başında zihin atlama | kullanıcı isteği (MORA-CUBBE-VE-DENGE 2) |
| Efsanevi eylem hakkı (`efsanevi.uses`) | 3 | 3 | denendi (4): etkisiz, hak tavanına hiç ulaşılmıyor; değişmedi |
| HP | kâğıttan | kâğıttan | `canEk` alanı hazır, kullanılmadı |

**Zihin Bükücü** (EN **Mindbender**; boss profili `zihinAtlama`, `ad`; kural sürümü 116, ZIHIN-ATLAMA-1/2, MORA-GUC-ADI): kendi turunda sıradaki düşmana WIS save (DC veride); başarısız olanın zihnine geçer, o yaratık kendi saldırısıyla kendi dostuna saldırır, zincir başarılı save'e ya da tavana dek sürer; boş beden yalnız isabetli saldırıdan hasar alır, Kör Nokta Cübbesi ile DEX kaçınma (LR'siz). Kimlikler ve olay adları (`mind_jump`, `mind_return`) aynı; yalnız görünen ad.

**Kara Malek'in Terk Edilmiş Filakteri Sarkacı** (`abandoned-phylactery-pendulum`, Quarterstaff'a bağlı)

| Güç | Ne yapar | Durum |
|---|---|---|
| Büyü odağı | Wizard/Sorcerer/Warlock ortak odak; büyü saldırısı +3, DC +2; hedef Frightened/Charmed/Unconscious ise DC +3 | **kısmen (118, MORA-CUBBE-VE-DENGE)**: `bonus.spellAttack` 3, `bonus.spellDc` 2 (çoklu sınıfın sınıf başına değerlerine de); koşullu DC +3 yok |
| Silah | +3 asa, 1d6+3 ezici + 2d6 psişik | çalışıyor |
| Silah: geri itme | isabette 10 ft geri itme | eşya kancası eksik (forcedMove hazır) |
| Korku Beslemesi | 60 ft'teki Frightened düşman tur başı 1d8 psişik; bu hedeflere psişik/nekrotik büyülere +1d8 | eşya kancası eksik |
| Kadim İrade Kıran | Frightened bağışıklığını deler, yalnız save avantajına indirger | eşya kancası eksik (fearImmunityPierce) |
| Korku Yükleri | 6 yük, UD 1d4+2; 30 ft'te korkmuş düşman ölünce ya da kritik başarısız save'de +1 yük | **çalışıyor (113)**: `paket.s113` kaynak 6 + `kaynakYenile` `dusmanOlayi` (30 ft içinde Frightened düşman düşünce ya da kurtulmada doğal 1: +1, en çok 6). ⚠ yükler her savaş dolu başlar (UD 1d4+2 yenilenmesi yok: eşya kaynakları savaş başında dolu) |
| (1) Yüzyıllık Ninni | 2 yük, eylem: 30 ft koni DC 19 WIS; başarısız 3d8 psişik + 1 dk Frightened; zaten korkmuşsa 4d8 + Kâbus Uykusu (Unconscious, tur başı 2d6 psişik uyandırmaz, fiziksel darbe/dost uyandırır); koni 2 tur Kâbus Sisi (WIS −1d4) | **çalışıyor (113)**: düğme (eylem, 2 yük), `alanKurtulma` koni 30 ft; korkmuş hedefe dal: 4d8 + Kâbus Uykusu (Unconscious, tur başı 2d6 psişik uyandırmaz; fiziksel hasar `breakOnDamageTypes` ya da dost sarsması uyandırır; ⚠ süre 10 tur, kurtulma başarısında etki yok); Kâbus Sisi 2 tur (`SpellZone.p113`, içindekilerin WIS kurtarmasına −1d4). Profildeki efsanevi "Yüzyıllık Ninni" ayrıca durur |
| (2) Kör Nokta Perdesi | 1 yük, tepki: saldıran DC 19 INT geçemezse saldırı boşa, 15 ft fırsat saldırısız kayma | **çalışıyor (113)**: isabet eden saldırıda (`tepki` `banaIsabet` + `iskalat` + `save`) ve seni tek hedef alan büyüde (`dusmanBuyuAtiyor` `tekHedef`, `spellTargetHook.ts`); DC 19 INT başarısızsa saldırı ıska / büyü boşa (slot harcanmaz) ve 15 ft fırsat saldırısız uzaklaşma (zorla hareket girişi). ⚠ ıskalayacak saldırıda tetiklenmez |
| (3) Boş Filakterinin Yankısı | 3 yük, 1/UD: 0 HP'de 1 HP + 30 geçici can; 20 ft DC 19 WIS (4d8 psişik + 15 ft itme + Frightened) | **çalışıyor (113)**: `olumdenDon` + `gecicCan` 30 + `patlama` (20 ft yayılım, DC 19 WIS, 4d8 psişik + 15 ft itme + Frightened ⚠ 10 tur) + `ekKaynak` (uzun dinlenmede bir); 3 yük |
| Risk: Uykusuzluk Yankısı | uzun dinlenmede harcanan Can Zarlarının yarısı | mekanik alan boş (dinlenme) |
| Risk: Kozmik Alev Çatlağı | ateş + ışıltı birlikte (Anka alevi) altında Kör Nokta Perdesi ve 0 HP kurtuluşu kilitlenir | mekanik alan boş (phoenixFlameDispel) |
| Uyum koşulu | yalnız Wizard/Sorcerer/Warlock | mekanik alan boş (oluşturucu denetimi yok) |

**Kör Nokta Cübbesi** (`robe-of-the-blindspot`)

| Güç | Ne yapar | Durum |
|---|---|---|
| Cübbe | zırh eğitimi gerekmeden AC 12 + DEX, +2 AC; WIS 16 gerekir | çalışıyor (MORA-CUBBE-VE-DENGE: `unarmoredBase` 12 + `acBonus` 2, genel giyme şartı `requires`, çıplak puana bakar: Mora WIS 14 + ASI 2 = 16) |
| Zihin Kalkanı | psişik direnci, Charmed/Frightened bağışıklığı | çalışıyor |
| Yüzyıllık Nöbet | konsantrasyon save'ine +3 | eşya kancası eksik |
| Algıdan Silinme | 30 ft ve ötesinden (hedef Frightened ise 15 ft) saldırılar dezavantajlı | **çalışıyor (118, MORA-CUBBE-VE-DENGE)**: pasif `attackedDisFromFt` 30 / `attackedDisFromFtFrightened` 15 (saldıran Frightened ise); yatay gövde aralığı × 5 ft |
| Gölge Kayması | 2/UD, tepki: hasarı yarıla, kâbus sureti bırak, 20 ft görüş içinde fırsat saldırısız ışınlan; suret sonraki tur başı patlar: 5 ft DC 19 WIS 2d8 psişik + 1 tur Frightened | **çalışıyor (113)**: her hasarda tepki (`damageReduceHook.ts`; olay `stone_endurance` biçimi), görüş hattında 20 ft içindeki boş altıgene ışınlanma (⚠ varış otomatik: düşmanlardan en uzak), suret sonraki tur başında patlar (bitişik düşmanlar DC 19 WIS, 2d8 psişik + 1 tur Frightened; ⚠ başarıda etki yok). Aynı saldırıda başka tepki harcandıysa tetiklenmez (`reactedTarget`, 113+) |
| Zihin Perdesi | 1/UD, bonus: 2 tur Invisible; kontrol/korku/aldatma büyüleri bozmaz, doğrudan hasar 1 tur sonra açar | **çalışıyor (113)**: bonus eylem, 2 tur Invisible (`breakOnAct` yok: kontrol/korku büyüleri bozmaz); hasar veren saldırı ya da büyüden sonra o turun sonunda biter (`p113.perde`) |
| Set Sinerjisi | suret korkuttuğunda sarkaca +1 yük; sana karşı Counterspell ve Dispel Magic dezavantajlı | eşya kancası eksik |
| Risk: Silik Varlık | Persuasion dezavantajı, Stealth/Intimidation avantajı | mekanik alan boş (savaş dışı) |
| Risk: Kozmik Alev Çatlağı | Anka alevi altında o tur Algıdan Silinme, Zihin Perdesi ve +3 kapanır | mekanik alan boş (phoenixFlameDispel) |

### Dağezen Tarvok

**Dağ Ezen'in Zincirli Dikilitaşı** (`mountain-crushers-chained-monolith`, Maul'a bağlı)

| Güç | Ne yapar | Durum |
|---|---|---|
| Silah | +3, 1d8 gürültü | çalışıyor |
| Silah: zar ve özellikler | 2d8 ezici (Maul 2d6), Reach 10 ft, Thrown 20/60 zincirle geri döner | eşya kancası eksik (`silahFirlat`/geri dönüş ve Reach paket ilkelinde var) |
| Silah: ustalık | saldırıda Topple ya da Push (10 ft) seçimi | çalışıyor (Topple, Maul'un SRD ustalığı); Push seçimi eşya kancası eksik |
| Sütun Sarsıntısı | kritikte ya da Prone düşürünce hedef + 6 komşu altıgen Kırık Kaya (zorlu arazi) | eşya kancası eksik (yüzey hazır) |
| Arena Yaran Savuruş (1) Dairesel Yıkım | 2/UD, eylem: 15 ft DC 19 STR, 4d8 ezici + 2d8 gürültü + 15 ft savrulma + Prone, başarıda yarı | **çalışıyor (113)**: ayrı düğme (eylem), `alanKurtulma` yayılım 15 ft, DC 19 STR, 4d8 ezici + 2d8 gürültü (`map_effect`), başarısızlıkta 15 ft itme + Prone, başarıda yarı; ortak 2 kullanım (⚠ her savaş dolu). Profildeki efsanevi "Dairesel Yıkım" ayrıca durur |
| Arena Yaran Savuruş (2) Zincirli Mermi | 30 ft hat DC 19 DEX, 4d8 + 2d8, seçilen hedef 15 ft çekilir | **çalışıyor (113)**: ayrı düğme, `alanKurtulma` çizgi 30 ft, DC 19 DEX, başarıda yarı; seçilen hedef (komutun hedefi) kurtulmadan bağımsız 15 ft çekilir (⚠ yorum) |
| Risk: Dağın Ağırlığı | STR 19 altında saldırı dezavantajı ve −10 ft | mekanik alan boş |
| Uyum yoksa | Savuruş ve Sarsıntı kapalı | mekanik alan boş |

**Şampiyonun Kaya Koşumu** (`champions-crag-harness`)

| Güç | Ne yapar | Durum |
|---|---|---|
| Koşum | zırh sayılmaz, zırhsız AC +3 | çalışıyor |
| Taşın Kalbi | ezici/delici/kesici hasar direnç sonrası −4 | **çalışıyor (113)**: `direnc` `tip: azalt` (`damageProfile.flat`, direnç sonrası −4, en az 0) |
| Dağın Derisi | öfkede psişik hariç bütün türlere direnç | çalışıyor (yalnız Barbarian Rage) |
| Kaya Yankısı | Taşın Dayanıklılığı / tepkiyle azaltmaya +1d12 (Taş Golyatında 2d12 + CON); emilenin yarısı 5 ft saldırgana gürültü | **çalışıyor (113)**: `tasYankisi`: Stone's Endurance zarına +1d12 (Taş Golyatında 1d12 + CON + 1d12 = 2d12 + CON) ve paket `hasarAlinca` azaltmasında; azaltılanın yarısı (aşağı) 5 ft içindeki saldırgana gürültü (`map_effect`). ⚠ isabet tepkileri (Uncanny Dodge, Deflect Attacks) kapsam dışı |
| Yıkılmaz Duruş | zorla itme/çekmeye ve irade dışı Prone'a bağışıklık | çalışıyor (itme/çekme direnci); Prone bağışıklığı eşya kancası eksik |
| "Sağlam Oyuncak!" | 2/UD, bonus: 30 ft DC 19 WIS, 2 tur başkasına saldırı dezavantajı, o hedeften her darbe +10 geçici can (en çok 30) | eşya kancası eksik |
| Set Sinerjisi (Altıgen Bilardosu) | fırlatma/itme çarpışmasında +3d6 ezici, iki yaratık Prone | eşya kancası eksik (collisionBonusDamage; çarpma hasarı ev kuralı var) |
| Risk: Çatlak Zihin Mirası | psişik zayıflığı, INT save dezavantajı | eşya kancası eksik (zayıflık/dezavantaj alanları motorda var) |
| Risk: Hantal Kaya Kütlesi | Stealth dezavantajı, yüzme/tırmanma yarı | eşya kancası eksik |

Boss mekaniği (PDF; eşya değil): Kan Isınması (psişik yemediği turun başında +15 geçici can, ilk saldırı avantajlı) → profilde efsanevi
"Kan Isınması" yaklaşık; Çatlak Zihin (psişik hasar ya da başarısız INT save'de 1 tur tepki yok, dirençler düşer, İnatçı Öfke çalışmaz:
psychicMindShatter) mekanik alan boş.

### Hex, Princeps Tenebrarum

**Hex'in Paladin Zırhı** (`kaltakkirans-paladin-armor`; Plate Armor ile, 10 Sv.3 taş)

| Güç | Ne yapar | Durum |
|---|---|---|
| Zırh | AC 18; 5+ taşta 19, 10 taşta 20; Stealth dezavantajı | çalışıyor (savaşta AC 20) |
| Giyme 10 dk / çıkarma 5 dk, savaşta değiştirilemez | ağır zırh kuralı | mekanik alan boş (savaş dışı) |
| Kalıcı Kaynaşma | Sv.3 taş zırha basılınca sökülemez; bütün taşların bağışıklığı, pasifi ve savaş sanatı birlikte | çalışıyor (yuva, oluşturucu kilidi, bağışıklık); pasif ve savaş sanatları aşağıda |
| Gövde Onarımı: fiziksel | 5–9 taşta ezici/delici/kesici direnci, 10 taşta bağışıklık | çalışıyor |
| Uyum Bedeli | 0–4 taşta 1, 5–9 taşta 2, 10 taşta 3 uyum yuvası | eşya kancası eksik (motorda 1) |
| İhanet Çatlağı istisnası | çatlak anında fiziksel bağışıklık düşer | mekanik alan boş (superiorBeingBetrayal) |
| Hükümdar Vuruşu | turda bir kez silah isabetine seçilen taş türünden +1d6 (5+ taşta 1d8, 10 taşta 2d6 + o türde direnci yok sayma) | **çalışıyor (113)**: 2d6 (10 taş), turda bir kez (`traitTurns`), tür kaynaşmış taşlardan seçilir (seçim istemi; öneri hedefe en çok işleyen: zaaf > normal > direnç). 112 ve altı her isabet, ilk taş. Seçilen türde direnç yok sayma eşya kancası eksik |
| Kararma Sayacı | savaş başına 2 + 2×taş (+2 kılıçla), uzun dinlenme 5 + 3×taş, çıkarınca −10; 25/50/75/100 eşikleri (diyalog kilidi, çıkarma WIS save'i, kalıcı kilit) | mekanik alan boş (corruptionTrack, dialogueAlignmentLock) |
| Üstün Varlık Çekimi (İhanet A) | 60 ft'te üstün varlık: savaş başı ve onun ağır yeteneğinde DC 12 + taş WIS/CHA (Kararma 50+ dezavantajlı); başarısızsa 1 tur hız yarı, rastgele 2 taşın (10/10'da fiziksel) bağışıklığı düşer, o varlığa saldırı dezavantajlı | mekanik alan boş (superiorBeingBetrayal) |
| 3. boss anahtarı (İhanet B) | ejderha çanı/mührü ya da art arda Prone/Shove/Intimidation ile duruşu kırılınca her tur İhanet Çatlağı; 0 HP'de zırh parçalanır, taşlar bölgelere | mekanik alan boş; parçalanma `yuva-kurallari.json` `parcalaninca` yalnız veri |
| 100 Kararma çıkışı (İhanet C) | üstün varlık karşısında boyun eğme seçimi + DC 18 WIS/CHA | mekanik alan boş (Serüven) |
| Eğitimsiz / STR 15 | eğitimsiz STR/DEX dezavantajı ve büyü yok; STR 15 altında −10 ft | çalışıyor (SRD ağır zırh kuralı, Plate) |
| Hasarlı varyant | boss yenilince zırh görseli `hasarli` | çalışıyor (profil tetiği; yalnız görünüm). Not: `esya-gorsel-varyant.json` `bossYenilince.boss: "hex"` canavar kimliği yolu; böyle bir canavar yok, kâğıt bossta profil tetiği işler |

On Seviye 3 taş (zırhta; hepsinin türüne **bağışıklık çalışıyor**):

| Taş | Pasif (bağışıklık dışı) | Savaş Sanatı (1/UD, eylem) | Durum |
|---|---|---|---|
| Kor Çekirdeği (ateş) | Burning bağışıklığı, alev/lav yüzeyi 0 | Erimiş Örs Patlaması: 15 ft DC 16 DEX 5d6 ateş + 10 ft itme, 2 tur alev yüzeyi | pasif ve sanat eşya kancası eksik |
| Ayaz Kalbi (soğuk) | iceWalker (buzda zorlu arazi/kayma yok) | Kırağı Nefesi: 20 ft koni DC 16 CON 5d6 soğuk + 1 tur Restrained, 3 tur buz | eşya kancası eksik |
| Fırtına Mili (yıldırım) | yıldırım kaynaklı tepki kesme işlemez | Gök Mızrağı: 60 ft nokta, 10 ft DC 16 DEX 6d6 yıldırım + sonraki tur tepki yok; suda zincir | eşya kancası eksik |
| Çınlama Mührü (gürültü) | Deafened bağışıklığı, ses itmesi işlemez | Kanyon Yırtığı: 30 ft × 10 ft çizgi DC 16 CON 5d6 + 15 ft itme + Prone + 2 tur Deafened; nesnelere ×2 | eşya kancası eksik |
| Erime Damlası (asit) | asit yüzeyi ve AC aşındırma işlemez | Sülfür Tufanı: 30 ft'te 15 ft DC 16 DEX 5d6 asit + 3 tur AC −3 (başarıda −1), 3 tur asit yüzeyi | eşya kancası eksik |
| Ağu Özü (zehir) | Poisoned bağışıklığı, zehir bulutu görüşü etkilemez | Veba Bulutu: 30 ft'te 15 ft 3 tur bulut, DC 16 CON 4d6 + 2 tur Poisoned, zehir direncini yok sayar | eşya kancası eksik |
| Güneş Parçası (ışıltı) | Blinded bağışıklığı; bonus eylemle 20 ft ışık | Altın Yargı Sütunu: 60 ft'te 10 ft × 40 ft, DC 16 CON 6d6 + 2 tur Blinded; büyülü karanlığı dağıtır | eşya kancası eksik |
| Mezar Küresi (nekrotik) | en yüksek can azaltma ve noHeal işlemez | Kara Alev Kesiği: 25 ft çizgi DC 16 CON 5d6 nekrotik + 2 tur noHeal + en yüksek can yarı hasar kadar düşer | eşya kancası eksik |
| Vesvese Kristali (psişik) | Charmed/Frightened bağışıklığı | Zihin Kıran Çığlık: 20 ft DC 16 INT 5d6 psişik + 1 tur Stunned + konsantrasyon kırılır | eşya kancası eksik |
| Boşluk Kırığı (kuvvet) | iradesi dışında itilemez, çekilemez, ışınlanamaz | Yıldız Çöküşü: 30 ft DC 16 STR 15 ft çekme, ardından 10 ft 6d6 kuvvet + Prone (uçanlar düşer) | eşya kancası eksik |

**Kaltakkıran** (`kaltakkirans-maw-chain-greatsword`; Greatsword'e bağlı; uyum istemez)

| Güç | Ne yapar | Durum |
|---|---|---|
| Zırha Kilitli Bağ | yalnız Hex'in Paladin Zırhı giyiliyken çalışır; ayrı uyum harcamaz; zırhsız taş kesilir | eşya kancası eksik (eşya ↔ eşya bağı; bu yüzden kılıca +3 ve çoklu tür verilmedi: bugün yalın Greatsword) |
| +3 ve üç fiziksel tür | +3 saldırı/hasar; isabet 1d6 kesici + 1d6 ezici + 1d6 delici + 3 + STR, hedefin dirençsiz olduğu fiziksel türe yazılır | eşya kancası eksik |
| Adaptif hasar (Zaaf Çözümleyici) | Kilitli +2d6 / Zincir +1d6 (sarmalda 2d6) adaptif tür: önce zayıflık; yoksa direnç/bağışıklık dışı havuzdan (Ölümsüz/İblis → ışıltı, Göksel → nekrotik, metal zırh/su → yıldırım, en düşük INT/WIS → psişik, diğer → kuvvet); hepsine dirençliyse kuvvet ve direnç yok sayılır | eşya kancası eksik (adaptiveWeaknessResolver) |
| Çift Form Geçişi | bonus eylemle (ya da saldırıdan önce serbest) Kilitli Kılıç 5 ft, Graze ↔ Açık Zincir 15 ft, Topple ya da 5 ft çekme | eşya kancası eksik (chainFormTether). Graze: Greatsword'ün SRD ustalığı olarak **çalışıyor** |
| Kilitli formda ıska | ıskada STR kadar ezici (Graze) | çalışıyor (Graze ustalığı; Hex'in ustalık listesinde Greatsword var) |
| Boğucu Kıskaç ve Zaaf Akımı | 2/UD (Karanlık Final 3): Zincir formunda eylemle 15 ft tek saldırı; isabette DC 18 STR/DEX, başarısız Restrained (kaçış tur sonu eylemle DC 18); sarmalda her tur başı 2d6 adaptif + o türe zayıflık (direnç kırılır) + altıgen elemente uygun yüzey | eşya kancası eksik |
| Jiletli Geri Çekiş | bonus: sarmalı bozar, 2d6 kesici + 10 ft çekme + Prone | eşya kancası eksik. Profilde efsanevi eylem olarak yaklaşık (DC 18 STR save'li) |
| Taş Yankısı | adaptif tür kaynaşmış bir taşla eşleşirse adaptif ve akım 2d6 → 3d6 | eşya kancası eksik |
| Risk: Kararma +2 | kullanıldığı her savaş | mekanik alan boş |
| Risk: sarmaldayken başka hedef | önce sarmal bırakılmalı | eşya kancası eksik |
| Final Akıbeti | Yol A'da söner (Devrim Simgesi), Yol B'de 3/UD | mekanik alan boş (dragonEvolutionFinale, bondSacrificeLedger) |
| Kimler kullanamaz | Martial yetkinlik yoksa yetkinlik bonusu yok; STR 13 altında dezavantaj | çalışıyor (yetkinlik SRD); STR 13 dezavantajı mekanik alan boş |

Boss mekaniği (PDF; eşya değil): Kırık Kanat Uyanışı (bonus 1/UD, 1 dk 30 ft uçuş, açılışta 10 ft DC 20 WIS 1 tur Frightened, turda bir
isabete nekrotik) → motorda Göksel Uyanış `kirik-kanat` (10 tur uçuş, turda bir +PB ışıltı; korku ve nekrotik yok) **kısmen**; profilde
"Dehşet Görünümü" ve Faz 2 nekrotik eki yaklaşık.

## Görsel notu

Hex'in kanatları görkemli olmalı (kırık/yıpranmış değil). Kâğıtta boss görseli `boss-gorsel.json` `ana.hex` (`boss/hex.webp`) jetonun
yerine geçer; profil jetonu düz görselle kurar (`withBossProfil`: `look` yok), Celestial kanat katmanı (`kanat-esleme.json`
`celestial-kirik-kanat`, 13+ seviyede `celestial-kirik-kanat-iyi`) bu jetonda çizilmez. Kanatların görünümü `hex.jpg`'nin kendisine
bağlı; görsel üretilmedi, bakılmadı.

## Doğrulama (gerçek durum)

- `npm run typecheck`: yeşil.
- İlgili testler (`--dir src`; 9 dosya, 65 test): `bossKarakter` (yeni, 14 test: veri, yuva/bağışıklık/AC, yerel `icerik/` ile oluşturucu
  kuralları, 3 kısa savaş + replay), `bossProfil` (ad taraması dahil), `bossKatalog`, `sheetFoe`, `srdIds`, `katalog`, `katalogF2`,
  `sockets`, `itemVariant`: geçti. Not: dosya süzgeci `--dir src` olmadan `.claude/worktrees/` altındaki eski kopyaları da çalıştırıyor
  (orada 11 hata; bu dalın dosyaları değil).
- `npm run build`: yeşil; ana parça 469,21 kB / 500 kB (veri savaş/kayıt parçasında; kod değişmedi).
- `npm run check:harita`: 92 denenen, 92 geçen, 0 düşen (harita/çizim koduna dokunulmadı; görev istediği için çalıştırıldı).
- `npm run check:ses`: **çalışmadı**: iki denemede de `page.goto: Timeout 30000ms exceeded` (ilk sayfa yüklemesi, kontrollere
  geçilmedi). Ses dosyasına, motoruna ya da `data/ses*.json`'a dokunulmadı. Olası neden yerel ortam: `scripts/kara-ekran.mjs` Vite
  bağımlılık taramasını `optimizeDeps.entries` ile `src/`'e süzüyor, `scripts/ses-kontrol.mjs` süzmüyor; bu kopyada `.claude/worktrees/`
  altında üç eski çalışma ağacı var (doğrulanmadı).
- Tam `npm test` çalıştırılmadı (hafif mod).
