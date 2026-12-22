# Mahşer kadrosu: tasarım notu (MAHSER-KADRO-TASLAK)

**Durum:** onay bekliyor, kod ve oyun verisi değişmedi. Kadro: `harita/belgeler/MAHSER-KADRO-TASLAK.xlsx`. Yeni mekanik yalnız bu kadro için serbesttir.

## 1. Bugün hibrit var mı?

Kurulabilir hâli yok. Boss profili kâğıda yalnız efsanevi eylem, LR, faz ve HP ekler; canavar saldırısı, yeteneği ya da büyüsü ekleyemez. Wild Shape iki seti
birleştirir ama yalnız Beast, geçici ve büyüsüzdür. Polymorph sınıf özelliklerini siler; füzyon ve boss atölyesi sınıf taşımaz.

Depo dışı denemede Celestial Berserker'a Pit Fiend kimliği elle eklendi: silah, Rage, Berserker özellikleri, Multiattack, Magic Resistance ve Hellfire aynı
savaşçıda çalıştı. Eksikler: tür özellikleri ve profildeki efsanevi eylem atlandı, büyü DC'si canavarınkiyle ezildi (Paladin + Solar), yapay zekâ setlerden yalnız birini oynadı.

## 2. Yol A: kâğıda canavar tabanı (öneri)

- **Eklenecek:** boss profilinde `canavarTabani` (kimlik + ekler). Savaşçıda ayrı `tabanId`; `monsterId` boş kalır. Tabanın saldırıları, Multiattack'ı, yetenekleri,
  auraları, duyuları ve büyüleri kâğıda eklenir; Attack ile Multiattack aynı eylemin iki seçeneği olur; canavar büyüsü kendi DC'siyle yapılır.
- **Etkilenen:** `bossProfil.ts`, `create.ts`, `monsterSetup.ts`, `monsterTraits.ts`, `monsterAbilities.ts`, `shapeMonsterCore.ts`, `boss.ts`, `mc3.ts`, `ai.ts`, `MapBattle.tsx`.
- **Yapay zekâ:** kâğıt ve canavar adayları tek havuzda puanlanır; önce güçlendirme ve Hellfire, sonra en yüksek beklenen hasar.
- **Sürümler (tahmin):** kural sürümü 163 ya da sonraki boş numara; kayıt sürümü 43'te kalır (yeni olay gerekirse 44). Ana parçaya etkisi ≈ 0 kB (motor tembel parçada).
- **CR 31–34 (karar: kalıyor):** motor ve XP tablosu 30'da bitiyor; dört iblis için uzatılmalı.
- **İş: büyük, üç PR:** taban ve kurulum; büyü kaynağı ve yapay zekâ; 16 kayıt ve denge.
- **Riskler:** `monsterId`'yi doğrudan okuyan ≈177 satır, iki setin üst üste binen gücü, yapay zekâ süresi, Rage sürerken büyü yasağı (Gazab, Rafet).

## 3. Yol B: canavar kaydı, alt sınıf veriyle

Pit Fiend'in eylemleri eksiksiz gelir. Alt sınıftan pasif savunmalar, save'li yetenekler, ışınlanma ve bazı auralar taşınır. Rage, Smite, Focus, Metamagic, Bardic Inspiration,
Sneak Attack ve özel tepkiler taşınmaz. Tablodaki 43 satırın 12'si taşınır, 21'i yaklaşık, 10'u taşınmaz (şemaya göre sınıflandı, denenmedi). İş orta, risk düşük.

## 4. Öneri

**Yol A.** İstenen, canavarın ve alt sınıfın bütün özelliklerinin birlikte çalışması; bunu yalnız A verir. Yürütücünün iki seti zaten kabul etmesi işi yapılabilir kılıyor, sonraki
bosslar da ucuzlar. İlk PR ölçümde takılırsa B'ye dönülür. HP, AC ve hasar sayıları ölçülmemiş başlangıç tahminidir; hedef Normal'de parti kazanması %45–65.

## Yolda bulunan hata (ayrı görev)

Partiden sonra yerleşen auralı canavarın aurası, sahibi henüz haritada olmadığı için savaş başlamadan siliniyor (`reduce.ts` `pruneZones`). Düzeltmesi ayrı PR'da, kural
sürümü 162. Yol A bundan sonra ve ayrı onayla başlar.
