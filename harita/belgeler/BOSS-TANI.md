# BOSS-TANI: Mora ve Tarvok neden zayıf (yalnız tanı; kod ve veri değişmedi)

Tarih: 2026-11-29. Dal `boss-tani` (`origin/birlesik` 18b19f93 + `origin/boss-esya-kanca` birleştirildi: `birlesik`'te kanca dalı henüz
yoktu). Kural sürümü 113. Hedef (kullanıcı kararı): Normal'de parti kazanımı %25–40 (şimdi Mora %100, Tarvok %58; Hex yenilmez, dokunulmadı).

**Yöntem:** `sim:boss` kurulumunun aynısı (`src/sim/balance.ts` `setupBattle`: Çöl gündüz, 5 kişilik 20. seviye standart parti, eşliksiz
`kagit:` boss, yerel `icerik/`), 10 tohum, sim oyun döngüsünün kopyası; boss'un her adımında `scoredCandidates` (bütün adaylar ve puanları)
ve seçilen komut, olaylardan sayaçlar. Geçici betik depoda değil (scratchpad `tani2.ts`). Efsanevi eylem sayıları tur sonu olaylarında
olduğu için BOSS-ESYA-KANCA'nın tanısından (aynı kurulum, 10 tohum). 10 tohumluk sonuç: Mora 10/10 parti, ort. 2,4 tur; Tarvok 8/10
parti, ort. 8,3 tur (100 tohumda %58).

## Ortak

- **Parti ilk turdan menzilden vuruyor.** Başlangıçta boss partiden 10–12 altıgen (50–60 ft) uzakta, açık harita, siper yok. Bossa giden
  hasarın çoğu menzilli: Mora'da Shortbow 1038 + Longbow 527 + Javelin 346 (toplam 2270'in %84'ü), Tarvok'ta Shortbow 1904 + Longbow 641 +
  Scorching Ray 618 + Javelin 500 (4091'in %89'u). İlk hasar her tohumda 1. tur. Kapatıcı büyü, uçuş ya da görünmezlik gerekmiyor.
- **Eşlik eden yaratık yok:** partinin bütün eylemleri bossa gidiyor; boss tek savaşçı olarak 5 kişinin odak ateşini yiyor.
- Efsanevi eylem: Mora 10 savaşta 30, Tarvok 124. Legendary Resistance: Mora 15, Tarvok 23 (ikisi de tükeniyor).
- Savaş başına hasar (verdi / aldı): Mora 38 / 227, Tarvok 421 / 409.

## A) Al-İha Mora (Wizard 14 / Sorcerer 3 / Warlock 3; HP 145, AC 17)

**Bulgular**
1. **Her tur önce Hex (bonus eylem), sonra Eldritch Blast.** 17 boss turunda 15 Hex, 12 Eldritch Blast, 4 Yüzyıllık Ninni, 1 Hipnotik Bakış,
   1 Zihin Perdesi, 1 Innate Sorcery. Yuva harcaması neredeyse yalnız 1. seviye (Shield tepkisi); **5. ve üstü yuva 10 savaşta hiç
   harcanmadı**, 8. ve 9. yuvalar hiç.
2. **Konsantrasyon her tur kırılıyor:** 23 konsantrasyon kurtulmasının 10'u başarısız. Her turun başında konsantrasyon yok, Hex yeniden
   yapılıyor. Kurtulma zayıf: çoklu sınıfta kurtarma yetkinliği yalnız ilk sınıftan (Wizard: INT/WIS), CON +3 + Eldritch Mind avantajı;
   Cübbe'nin "Yüzyıllık Nöbet" (+3) kancası yok (planlı).
3. **Güçlü büyü aday, ama Hex yüzünden seçilmiyor.** Tur başında (konsantrasyonsuz) en yüksek puanlı aday Forcecage (39,6; kaynak
   cezası −12,6) ya da Ninni düğmesi (60,5); Phantasmal Killer 31–35. Seçim sırası `decide`: bonus eylem yolu (`bonusEvaluated`) eylemden
   **önce** çalışıyor ve Hex'i seçiyor; Hex konsantrasyonu alınınca konsantrasyon büyüleri (Forcecage, Phantasmal Killer, Confusion, Dominate
   Person) bir sonraki adımda aday listesinden düşüyor, geriye Eldritch Blast / Acid Splash kalıyor. Bonus + eylem çifti birlikte
   puanlanmıyor.
4. **Aday üretilmeyen büyüler:** Hold Monster, Hypnotic Pattern, Fear, Eyebite, Mass Suggestion, Greater Invisibility, Mirror Image, Misty
   Step 10 savaşta bir kez bile aday olmadı (üretilenler: Eldritch Blast, Phantasmal Killer, Mind Spike, Forcecage, Confusion, Dominate
   Person, Chromatic Orb, Acid Splash, Poison Spray). Aday komutlarında yuva seviyesi yok (en düşük yuva): yükseltme ve 8./9. yuva hiç
   denenmiyor.
5. **Büyü listesi:** hazırlananlar savaş büyüsü (18 Wizard: Shield, Counterspell, Forcecage, Hold Monster, Confusion…), ama Wizard 14
   en çok 7. seviye büyü hazırlar: Time Stop, Power Word Kill, Wish, Meteor Swarm **listede yok ve olamaz**; 8./9. yuvalar yalnız
   yükseltmeye. Hasar büyüsü az (kontrol ağırlıklı); savaş dışı büyü kitapta, hazırlananlarda değil.
6. **yz alanları cimri oynatmıyor, etkisiz:** `yz.rol/kaynak/esyaOnceligi` geçici kapatılınca 10 tohum birebir aynı (10/10, 2,4 tur,
   aynı seçimler). Karar bonus-önce yolunda veriliyor; `kaynak.carpan`/`guclu` yalnız eylem aday puanını değiştiriyor ve o adaylar Hex'ten
   sonra listede yok.
7. **Eşya:** Kör Nokta Perdesi 17, Shield 9, Yankı 8/10 savaşta (1 HP + 30 geçici can), Ninni 4, Zihin Perdesi 1; **Gölge Kayması 0**:
   tepki hakkı isabette önce Kör Nokta Perdesi'ne ya da Shield'a gidiyor (aynı saldırıda ikinci tepki yok).

**Kök nedenler (önem sırası):** (1) YZ sırası: bonus eylem (Hex) eylemden önce seçiliyor ve konsantrasyonu alıyor; güçlü konsantrasyon
büyüleri hiç denenmiyor. (2) Dayanıklılık: 145 HP / AC 17, eşliksiz, açık harita, ilk turdan 5 kişinin menzilli ateşi (~100 hasar/tur).
(3) Konsantrasyon kurtulması zayıf (çoklu sınıf CON yetkinliği yok, Cübbe +3 yok). (4) Aday üretimi dar ve yuva seviyesi seçilmiyor.

**Öneriler (onay bekler):**
- YZ (en büyük etki): bonus eylem ile eylemi birlikte puanla ya da konsantrasyon çakışmasında eylem adayını önce değerlendir; profil
  alanı olarak `yz.bonusSonra` / "konsantrasyon büyüsü önce" seçeneği. Aday komutlarına yuva seviyesi (en yüksek uygun yuva) ekle.
- Kâğıt: sınıf sırası Sorcerer ilk (PDF "1. Seviye Başlangıcı: CON kurtarma zarı yeterliliği"; çoklu sınıfta kurtarma ilk sınıftan) ya da
  Cübbe'nin Yüzyıllık Nöbet kancası (+3 konsantrasyon).
- Dayanıklılık: savaş başında Zihin Perdesi / Greater Invisibility (efsanevi ya da Faz 1 kuralı), eşlik eden ön saf (ölü baykuş/akbaba:
  SRD `giant-owl`, `vulture`), Faz 2 geçici can 6d10 → 10d10; HP/AC'yi kâğıtta yükseltmek SRD dışı.
- Önce YZ düzeltmesi ölçülmeli; tek başına %25–40'a inmesi beklenmez, dayanıklılık önerilerinden biriyle birlikte.

## B) Dağezen Tarvok (Barbarian 14 / Fighter 6; HP 239, AC 20)

**Bulgular**
1. **Uzaktan oynuyor:** 130 saldırı zarının 121'i "Maul (fırlatma, döner)" (Heybet Yolu Element Rünü'nün geri dönen fırlatması), 9'u yakın
   dövüş; isabet 114/130. Hasar iyi (verdiği 421/savaş), ama hiç yakına girmiyor: **Dairesel Yıkım 37 kez aday, 0 kez seçildi** (15 ft'te
   düşman yok), **Kaya Yankısı geri vuruşu 0** (saldıranlar 5 ft'te değil), kavrama 0 (Grappler kullanılmıyor; shove 2 aday).
2. Rage 10 savaşın 8'inde açıldı; Reckless 26; Action Surge 10 (savaş başına bir); Brutal Strike 12; Relentless Rage 1; Second Wind 21;
   Heybet Dev Savuruşu 40 (bonus); Ulu'sal Paranoya (Huge) 1 kez (53 aday).
3. Stone's Endurance 48 kez, toplam 369 hasar azalttı; Taşın Kalbi pasif (oklara −4 her isabette); Zincirli Mermi 15 kez (gürültü kısmı 187).
4. Sonuç dağılımı iki uçlu: 5 tohumda parti 2–5 turda kazanıyor (Tarvok 2–4 turda düşüyor), 2 tohumda Tarvok 17 turda kazanıyor.

**Kök nedenler:** (1) Partinin menzilli odak ateşi (aldığının %89'u) karşısında 239 HP + LR; bossun yakın dövüş güçleri (Dairesel Yıkım,
Kaya Yankısı, Sentinel benzeri yok) devreye girmiyor çünkü YZ fırlatmayı tercih edip mesafede kalıyor. (2) Huge biçimine (Ulu'sal
Paranoya: erişim +10 ft) neredeyse hiç geçmiyor. (3) Eşlik eden yok.

**Öneriler (onay bekler):** YZ: `yz.rol: tank` iken yakına kapanma tercihi (fırlatma yerine yaklaşıp Dairesel Yıkım/Huge); Ulu'sal Paranoya'yı
savaş başında aç; eşlik eden 2–3 ön saf (arena gladyatörleri: SRD `gladiator`); Faz 2 geçici can 5d10 → 8d10. %58'den %25–40'a inmek için
YZ yakın dövüş düzeltmesi + bir dayanıklılık önerisi birlikte ölçülmeli.

## Hex

Ölçülmedi (yenilmez boss kararı).
