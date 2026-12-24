# Mahşer kadrosu: tasarım notu (MAHSER-KADRO-TASLAK)

**Durum:** 16 alt sınıf seçildi, Yol A onaylandı (kullanıcı, 2026-12-22); PR1 (taban) birleşti, PR2 (imza silahı, Elmas Kabuk, büyü kaynağı, yapay zekâ) yalnız mekanizma; Hodbin ve Yavuz pilotta (#205), kalan yedi iblis PR3b'de kayıt oldu (ayar ve ölçüm `harita/belgeler/DENGE.md`), melekler sıradaki PR'da. Kadro: `harita/belgeler/MAHSER-KADRO-TASLAK.xlsx`. Yeni mekanik yalnız bu kadro için serbesttir. Yedi melek ve Yavuz'un yeni kadrosu da kayıt oldu; tutmayanlar "ayar bekliyor" (`DENGE.md`). 174 doğrulama turu: 16 kadronun 14'ü hedefte ya da kabul edildi; Duru 2 puan altta, Atalet ayar bekliyor.

**Kalıp:** her varlık = Celestial (melek yükselmiş, iblis Fallen Angel) + canavar tabanı (iblis Pit Fiend, melek Solar) + geçmiş + sınıf ve alt sınıf + hayvandan bir imza
özellik. Örnek: Hodbin = Celestial Fallen Angel + Pit Fiend + Soylu + Paladin (Zafer Töresi).

**Seçilen alt sınıflar** (melek–iblis çifti aynı sınıftan olmak zorunda değil, tema önce):

| İblis | Alt sınıf | Melek | Alt sınıf |
|---|---|---|---|
| Hodbin (Kibir) | Paladin, Zafer Töresi | Yalın (Tevazu) | Paladin, Kefaret Töresi |
| Haris (Açgözlülük) | Rogue, Hırsız | Armağan (Cömertlik) | Warlock, Melek |
| Hasid (Haset) | Rogue, İllüzyonist | Candan (Sevgi) | Cleric, Yakamoz Manastırı |
| Gazab (Öfke) | Barbarian, Berserker Yolu | Rafet (Merhamet) | Monk, Azizlik Disiplini |
| Atalet (Tembellik) | Sorcerer, Dunganga | Mahir (Gayret) | Cleric, Demirci Manastırı |
| Semiz (Oburluk) | Barbarian, İlkelliğin Yolu | Mutedil (İtidal) | Druid, Toprak Çemberi |
| Fettan (Şehvet) | Bard, Arzu Koleji | Duru (İffet) | Paladin, Sadakat Töresi |
| Cebin (Korkaklık) | Fighter, Çift Dikiş | Yavuz (Cesaret) | Fighter, Yeniçeri |

Seçimlerin çatışma notları ve çözüm önerileri xlsx "Ölçüm planı"nda, karar bekleyenler "Açık sorular"da.

**CR:** hepsi "ölçülecek". Tahmini CR ve CR'den türetilen hedefler kaldırıldı (bkz. 5).

**Sıra:** 1) bu belge, 2) onaydan sonra Yol A (aura düzeltmesinden sonra), 3) 16 varlığın veri kaydı, 4) ölçüm ve CR atama.

## 1. Bugün hibrit var mı?

Kurulabilir hâli yok. Boss profili kâğıda yalnız efsanevi eylem, LR, faz ve HP ekler; canavar saldırısı, yeteneği ya da büyüsü ekleyemez. Wild Shape iki seti
birleştirir ama yalnız Beast, geçici ve büyüsüzdür. Polymorph sınıf özelliklerini siler; füzyon ve boss atölyesi sınıf taşımaz.

Depo dışı denemede Celestial Berserker'a Pit Fiend kimliği elle eklendi: silah, Rage, Berserker özellikleri, Multiattack, Magic Resistance ve Hellfire aynı
savaşçıda çalıştı. Eksikler: tür özellikleri ve profildeki efsanevi eylem atlandı, büyü DC'si canavarınkiyle ezildi (Paladin + Solar), yapay zekâ setlerden yalnız birini oynadı.

## 2. Yol A: kâğıda canavar tabanı (onaylandı)

- **Eklenecek:** boss profilinde `canavarTabani` (kimlik + ekler). Savaşçıda ayrı `tabanId`; `monsterId` boş kalır. Tabanın saldırıları, Multiattack'ı, yetenekleri,
  auraları, duyuları ve büyüleri kâğıda eklenir; Attack ile Multiattack aynı eylemin iki seçeneği olur; canavar büyüsü kendi DC'siyle yapılır.
- **Etkilenen:** `bossProfil.ts`, `create.ts`, `monsterSetup.ts`, `monsterTraits.ts`, `monsterAbilities.ts`, `shapeMonsterCore.ts`, `boss.ts`, `mc3.ts`, `ai.ts`, `MapBattle.tsx`.
- **Yapay zekâ:** kâğıt ve canavar adayları tek havuzda puanlanır; önce güçlendirme ve Hellfire, sonra en yüksek beklenen hasar.
- **Sürümler (tahmin):** kural sürümü 163'ten sonraki ilk boş numara (163 yüzücü ejderha ve Blood Frenzy işinin); kayıt sürümü 43'te kalır (yeni olay gerekirse 44). Ana parçaya etkisi ≈ 0 kB (motor tembel parçada).
- **CR üst sınırı:** motor ve XP tablosu 30'da bitiyor; yalnız ölçümden 30 üstü çıkarsa uzatılır.
- **İş: büyük, üç PR:** taban ve kurulum; büyü kaynağı ve yapay zekâ; 16 kayıt ve denge.
- **Riskler:** `monsterId`'yi doğrudan okuyan ≈177 satır, iki setin üst üste binen gücü, yapay zekâ süresi, Rage sürerken taban büyüleri kapalı (SRD, karar): Gazab ve Semiz, ölçümde Rage açık ve kapalı ayrı yazılır.

## 3. Yol B: canavar kaydı, alt sınıf veriyle

Pit Fiend'in eylemleri eksiksiz gelir. Alt sınıftan pasif savunmalar, save'li yetenekler, ışınlanma ve bazı auralar taşınır. Rage, Smite, Focus, Metamagic, Bardic Inspiration,
Sneak Attack ve özel tepkiler taşınmaz. İlk taslağın alt sınıflarıyla, tablodaki 43 satırın 12'si taşınır, 21'i yaklaşık, 10'u taşınmaz (şemaya göre sınıflandı, denenmedi). İş orta, risk düşük.

## 4. Öneri

**Yol A.** İstenen, canavarın ve alt sınıfın bütün özelliklerinin birlikte çalışması; bunu yalnız A verir. Yürütücünün iki seti zaten kabul etmesi işi yapılabilir kılıyor, sonraki
bosslar da ucuzlar. İlk PR ölçümde takılırsa B'ye dönülür. Güç, aşağıdaki ölçümle belirlenir.

## 5. Ölçüm planı (kısa; tamamı xlsx'te)

- **Araç:** `npm run sim:boss -- 100`, satırlar `data/sim-boss.json` (`kagit:<kimlik>`), partiler `k18-fighter` ve `k18-wizard`, harita `k29-buzul-acik`.
- **Parti seviyesi:** 20 (CR buradan), 17 (kontrol). **Tohum:** 100; son ayar 101–200 ile doğrulanır.
- **Hedef parti kazanması (kadro):** iblis %5–15 (Hodbin tek başına), melek %35–50, Yavuz ≈%5 (kabul %3–8; Hodbin kadar güçlü) ve en zor melek.
- **CR'nin türetilmesi:** CR'si bilinen SRD bossları (Pit Fiend 20, Solar 21, Kadim ejderhalar 20–24) aynı koşulda ölçülür, kazanma oranı → CR eğrisi çıkarılır. Varlığın oranı bu
  eğride hangi CR'ye düşüyorsa o yazılır; hata payı da not edilir. En güçlü referansın altına inen oran "30 üstü" sayılır, kesin sayı kullanıcıya sorulur.
- **Ayar kolları (kayıt başına en çok 2 tur):** yapay zekâ hatası, can eki, efsanevi vuruş, sınıf seviyesi (11–20). `data/monsters.json` değişmez.

## 6. Savaş kadrosu, imza silahı, zırh (onaylandı, 2026-12-22)

Kararlar (kullanıcı, 2026-12-22): iblis kadrosu boss + 3 Fiend + hayvan yoldaş (5 birim; Hodbin tek), melek kadrosu boss + 3 Celestial (4 birim; melek hayvanı yalnız kafa şekli). Refakatçi ve
hayvan yalnız SRD'den, yeni stat bloğu yok. Hayvan kendi turu olan ayrı birimdir. Her kayıt kendi imza silahını taşır; Duru'nun Kutsal Silah'ı kendi silahında çalışır, toplam isabet en çok +17.
Hedefler kadronundur, boss tek başına ayrıca raporlanır. Pilot: Hodbin ve Yavuz. Değerler ve gerekçeler xlsx "İmza silahları", "Refakatçiler", "Zırh" sayfalarında.

| Kayıt | İmza silahı | AC | Refakatçiler (CR) | Hayvan yoldaş |
|---|---|---|---|---|
| Hodbin | Taç Kıran | 21 | yok (tek savaşır) | yok |
| Haris | Kesesiz | 21 | Glabrezu (9), Horned Devil (11), Balor (19) | Griffon (2), kuzgun görünümüyle |
| Hasid | Yeşil Göz | 21 | Spirit Naga (8), Rakshasa (13), Balor (19) | Swarm of Venomous Snakes (2) |
| Gazab | Kızıl Boynuz | 21 | Vrock (6), Horned Devil (11), Balor (19) | Minotaur of Baphomet (3) |
| Atalet | Ninni Çanı | 21 | Oni (7), Ice Devil (14), Balor (19) | Werebear (5) |
| Semiz | Kasap Çengeli | 21 | Hezrou (8), Nalfeshnee (13), Balor (19) | Wereboar (4) |
| Fettan | Kızıl Tüy | 21 | Chain Devil (8), Erinyes (12), Balor (19) | Harpy (1) |
| Cebin | Kaçak Zıpkın | 14 | Barbed Devil (5), Bone Devil (9), Balor (19) | Bulette (5) |
| Yalın | Toprak Asası | 21 | Unicorn (5), Deva (10), Sphinx of Lore (11) | yok |
| Armağan | Pınar Yayı | 21 | Unicorn (5), Deva (10), Sphinx of Lore (11) | yok |
| Candan | Yakamoz Orağı | 21 | Couatl (4), Deva (10), Planetar (16) | yok |
| Rafet | Şefkat Eli | 21 | Unicorn (5), Deva (10), Sphinx of Lore (11) | yok |
| Mahir | Şafak Çekici | 24 | Couatl (4), Deva (10), Sphinx of Valor (17) | yok |
| Mutedil | Medcezir Mızrağı | 21 | Couatl (4), Sphinx of Lore (11), Planetar (16) | yok |
| Duru | Kar Yemini | 21 | Unicorn (5), Guardian Naga (10), Planetar (16) | yok |
| Yavuz | Serdengeçti Yatağanı | 21 | Couatl (4), Sphinx of Lore (11), Sphinx of Valor (17) | yok |

**Refakatçi kuralı (kullanıcı, son liste):** üç SRD refakatçisi, yedi iblis kadrosunun hepsinde en güçlüsü Balor; ortalama CR 10–14 (toplam 30–42); en düşük CR iblislerde 5, göksellerde 4; Pit Fiend ve Solar refakatçi olmaz. Hodbin tek başına savaşır. İstisna: ayarda zor kalan Yalın, Armağan ve Rafet'in en güçlü refakatçisi CR 10–11 bir göksele indi (ortalama 8,7), Mahir'inki de (10,3).

**Elmas Kabuk (Cebin, onaylandı; PR2'de):** AC 14; tek vuruşun ham toplamı (saldırının ek zarları ve Smite dahil) 8'in (PR3b'ye dek 10) altındaysa hasar yok; B/P/S (büyülü dahil) yarıya iner; force ve psychic geçer. Alan büyüsünde
hedefe gelen hasar, çok ışınlı büyüde her ışın ayrı örnektir. Süregelen hasar, aura ve zemin eşiğe takılmaz, yalnız direnç uygulanır. Yapay zekâ beklenen hasarı kabuktan geçirir. Ayrıntı xlsx "Zırh" sayfasının altında.

## Yolda bulunan hata (ayrı görev)

Partiden sonra yerleşen auralı canavarın aurası, sahibi henüz haritada olmadığı için savaş başlamadan siliniyor (`reduce.ts` `pruneZones`). Düzeltmesi ayrı PR'da (#182), kural
sürümü 162. Birleşti.
