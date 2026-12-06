# TAS-EJDERHA-TABLO: taş (mücevher) ejderhalarının tek tablosu

Tarih: 2026-12-06. Taban `origin/birlesik` (kural sürümü 125). Yalnız belge; kod ve veri değişmedi, sim çalıştırılmadı.

- **Veri:** `data/canavarlar-kadim.json`, üretici `scripts/katalog-f2-kadim.mjs`. Efsanevi eylemler `data/efsanevi.json`, nefes ekleri
  `data/katalog-gucler.json` `ekler` (`scripts/katalog-gucler.py`), parti seviyesi ve senaryo `data/sim-boss.json`.
- **Kazanım:** `harita/belgeler/DENGE.md` ve `DECISIONS.md`'deki en son `sim:boss` ölçümü. Hepsi hazırlıklı kol (partiye bossun
  elementine direnç), Normal liste, `k18-fighter` + `k18-wizard` ortalaması, 100 tohum. Hedef: Normal %45–65.
- **Alphazar notu:** bu tablo `origin/birlesik`'teki kaydı gösterir (Thunder Breath). `alphazar-hareket-seti` dalı nefesi Ice Breath'e
  çeviriyor; o dalın kaydına dokunulmadı.

## 1. Değerler

**Tur hasarı:** Multiattack ortalaması = 1 Bite + 2 Claw/Tail Lash, bütün vuruşlar isabet, Bite'ın element eki dahil.
**Efsanevi:** Yetişkin ve Kadim 3 hak/tur, her eylem 1 hak; "1/tur" = `oncePerTurn`. Yavru ve Genç'te efsanevi eylem yok.
**LR:** Legendary Resistance / gün (Yetişkin 3, Kadim 4).

| Hat | Evre | Ad (kimlik) | CR | AC | HP | Boy | Saldırı | Nefes DC | Tur hasarı | Nefes (Recharge 5–6) | Efsanevi eylemler | LR | Yürüme / uçma / yüzme (ft) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Alfa | Yavru | Alphatiny (`alphlet`) | 7 | 17 | 155 | M | +8 | 15 CON | 45 | Thunder 10d8, 30 ft koni | — | 0 | 20 / — / 60 |
| Alfa | Genç | Alphanair (`alphyr`) | 14 | 19 | 200 | L | +12 | 19 CON | 60 | Thunder 12d8, 60 ft koni | — | 0 | 30 / — / 80 |
| Alfa | Yetişkin | Alphanite (`alphadrake`) | 21 | 21 | 378 | H | +15 | 22 CON | 89,5 | Thunder 13d10, 90 ft koni | Tail 1/tur; Body Sweep 4d8+10 1/tur; Elemental Pulse 3d10 thunder 1/tur | 3 | 30 / — / 90 |
| Alfa | Kadim | Alphazar (`alphawyrm`) | 28 | 24 | 640 | G | +18 | 26 CON | 125,5 | Thunder 18d10, 90 ft koni | Tail 1/tur; Body Sweep 6d8+10 1/tur; Elemental Pulse 5d10 thunder 1/tur | 4 | 30 / — / 90 |
| Omega | Yavru | Omegatiny (`omeglet`) | 10 | 18 | 178 | M | +10 | 17 CON | 51,5 | Necrotic 12d8, 30 ft koni | — | 0 | 40 / — / — (tırmanma 30) |
| Omega | Genç | Omeganair (`omegyr`) | 16 | 19 | 230 | L | +13 | 20 CON | 65 | Necrotic 13d8, 60 ft koni | — | 0 | 40 / — / — (tırmanma 40) |
| Omega | Yetişkin | Omeganite (`omegadrake`) | 22 | 21 | 420 | H | +15 | 22 CON | 94 | Necrotic 14d10, 90 ft koni | Tail; Body Sweep 4d8+8 1/tur; Elemental Pulse 4d10 necrotic 1/tur | 3 | 50 / — / — (tırmanma 40) |
| Omega | Kadim | Omegazar (`omegawyrm`) | 26 | 23 | 585 | G | +18 | 25 CON | 114,5 | Necrotic 17d10, 90 ft koni | Tail; Body Sweep 5d8+10 1/tur; Elemental Pulse 4d10 necrotic 1/tur | 4 | 50 / — / — (tırmanma 40) |
| Delta | Yavru | Deltatiny (`deltlet`) | 10 | 18 | 178 | M | +10 | 17 INT | 51,5 | Psychic 12d8, 30 ft koni | — | 0 | 30 / 60 (süzülme) / — |
| Delta | Genç | Deltanair (`deltyr`) | 17 | 19 | 250 | L | +14 | 21 INT | 66,5 | Psychic 14d8, 60 ft koni | — | 0 | 30 / 80 (süzülme) / — |
| Delta | Yetişkin | Deltanite (`deltadrake`) | 20 | 20 | 335 | H | +14 | 21 INT | 87 | Psychic 12d10, 90 ft koni | Tail; Body Sweep 4d8+8 1/tur; Elemental Pulse 3d10 psychic 1/tur | 3 | 30 / 100 (süzülme) / — |
| Delta | Kadim | Deltazar (`deltawyrm`) | 24 | 22 | 525 | G | +17 | 24 INT | 102 | Psychic 16d10, 90 ft koni | Tail; Body Sweep 5d8+10 1/tur; Elemental Pulse 4d10 psychic 1/tur | 4 | 30 / 100 (süzülme) / — |
| Sigma | Yavru | Sigmatiny (`sigmlet`) | 9 | 18 | 159 | M | +9 | 16 CON | 50 | Radiant 11d8, 30 ft koni | — | 0 | 30 / 60 / — |
| Sigma | Genç | Sigmanair (`sigmyr`) | 15 | 19 | 210 | L | +12 | 19 CON | 63 | Radiant 13d8, 60 ft koni | — | 0 | 40 / 80 / — |
| Sigma | Yetişkin | Sigmanite (`sigmadrake`) | 22 | 21 | 420 | H | +15 | 22 CON | 94 | Radiant 14d10, 90 ft koni | Tail; Wing Buffet 4d8+8 1/tur; Elemental Pulse 4d10 radiant 1/tur | 3 | 40 / 80 / — |
| Sigma | Kadim | Sigmazar (`sigmawyrm`) | 26 | 23 | 585 | G | +18 | 25 CON | 114,5 | Radiant 17d10, 90 ft koni | Tail; Wing Buffet 5d8+10 1/tur; Elemental Pulse 4d10 radiant 1/tur | 4 | 40 / 80 / — |
| Gamma | Yavru | Gammatiny (`gamlet`) | 11 | 18 | 182 | M | +10 | 17 STR | 53,5 | Force 12d8, 30 ft koni | — | 0 | 30 / — / — |
| Gamma | Genç | Gammanair (`gammyr`) | 19 | 20 | 307 | L | +14 | 21 STR | 72 | Force 14d8, 60 ft koni | — | 0 | 40 / — / — |
| Gamma | Yetişkin | Gammanite (`gammadrake`) | 20 | 20 | 335 | H | +14 | 21 STR | 87 | Force 12d10, 90 ft koni | Tail 1/tur; Body Sweep 4d8+8 1/tur; Elemental Pulse 3d10 force 1/tur | 3 | 40 / — / — |
| Gamma | Kadim | Gammazar (`gammawyrm`) | 26 | 23 | 585 | G | +18 | 25 STR | 114,5 | Force 17d10, 90 ft koni | Tail 1/tur; Body Sweep 5d8+10 1/tur; Elemental Pulse 4d10 force 1/tur | 4 | 40 / — / — |

Kazma hızı hiçbir kayıtta yok. Bağışıklık her kayıtta tek tür: hattın nefes türü.

## 2. Özel eylemler ve özellikler: motorda ne kadarı bağlı

| Özellik / ek | Kimde | Motorda |
|---|---|---|
| Multiattack (1 Bite + 2 Claw/Tail Lash), Bite element eki | hepsi | bağlı (`riders` Bite "uygulandı") |
| Tail (20 ft) ve efsanevi Tail | Yetişkin, Kadim | bağlı; turda bir yalnız Alfa ve Gamma'da (`kuyrukTurdaBir`) |
| Body Sweep / Wing Buffet, Elemental Pulse | Yetişkin, Kadim | bağlı (efsanevi `save` eylemleri; DENGE-DUZELT-2'den beri seçiliyor) |
| Legendary Resistance | Yetişkin, Kadim | bağlı (metinden; Kuyruk 43) |
| Alfa nefes eki: itme 10/15/30 ft, Prone, Kadim/Yetişkin'de konsantrasyon kaybı | Alfa | bağlı (Prone `riders`; itme ve konsantrasyon `katalog-gucler` `ekler`, 109+) |
| Omega nefes eki: 1 tur iyileşemez; Yetişkin/Kadim'de en yüksek can düşer | Omega | bağlı (`ekler` `noHeal`; `riders` `drainMax`) |
| Delta nefes eki: −1d4/−1d6 zar; Yetişkin/Kadim'de 1 tur Stunned | Delta | bağlı (`ekler` `effect`) |
| Sigma nefes eki: 1 tur Blinded | Sigma | bağlı (`riders`) |
| Gamma nefes eki: 10/15/30 ft çekme; Genç'ten itibaren hız 0; Yetişkin/Kadim'de "uçuşu biter" | Gamma | kısmen: çekme ve hız 0 bağlı, "uçuşu biter" Prone ile yaklaşık (`katalog-gucler.py`) ⚠ |
| Amphibious | Alfa | bağlı (yüzme hızı, su soluma) |
| Sea Camouflage (suda Gizlenme avantajı) | Alfa | **hiç** (`unsupported`) |
| Carrier's Imprint (yumurta, Taşıyıcı'ya göre DC) | hepsi | **hiç** (DC kayıtta sabit) |
| Mount Bond (binek bağı) | Genç (bağ Yetişkin ve Kadim'de de) | kısmen: eğitimli (kontrollü) binek + biniciye element direnci (`katalog-gucler` `ozel.binekBag`); tasarımdaki ek kazanımlar yok (düzeltme: TAS-EJDERHA-OZELLIK) |
| Attribute 20 Lock (Taşıyıcı pasifi) | Yetişkin, Kadim | kısmen: Sigma (dostlara Blinded/Charmed bağışıklığı) ve Delta (düşman Invisible açığa + 1d8 psişik) auraları bağlı; Alfa, Omega, Gamma **hiç** (düzeltme: TAS-EJDERHA-OZELLIK) |
| Tırmanma hızı | Omega | **hiç** ("motorda yok") |
| Süzülme (Hover) | Delta | bağlı (`katalog-gucler` `pasif.hover`; kayıttaki "motorda yok" notu eski) (düzeltme: TAS-EJDERHA-OZELLIK) |
| Çok altıgen boy (L 3, H 7, G 19 altıgen) | Genç'ten itibaren | kısmen: yalnız `multiHex` açıkken; sim'de kapalı, tek altıgen |

## 3. Son ölçüm (kazanım)

| Ad | Parti sv. | Senaryo | Son kazanım | Kaynak (kural sürümü) | Durum |
|---|---|---|---|---|---|
| Alphatiny | 5 | Bataklık Adaları | **%94** (93 / 94) | DENGE-KARARLARI-ONAY (124) | kolay |
| Alphanair | 10 | Bataklık Adaları | **%100** (100 / 99) | DENGE-KARARLARI-ONAY (124) | kolay |
| Alphanite | 15 | Bataklık Adaları | **%81** (83 / 79) | DENGE-KARARLARI-ONAY (124) | kolay |
| Alphazar | 20 | Bataklık Adaları | **%60** (53 / 67) ⚠ | DENGE-KARARLARI-ONAY (124) | 125'te geçersiz (aşağıda) |
| Omegatiny | 7 | Kemik Açıklığı | **%97** | DENGE-DUZELT 4 (121) | kolay |
| Omeganair | 12 | Kemik Açıklığı | **%100** | DENGE-DUZELT 4 (121) | kolay |
| Omeganite | 15 | Kemik Açıklığı | **%61** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Omegazar | 20 | Kemik Açıklığı | **%59** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Deltatiny | 7 | Sütun Harabesi | **%99** | DENGE-DUZELT 4 (121) | kolay |
| Deltanair | 12 | Sütun Harabesi | **%98** | DENGE-DUZELT 4 (121) | kolay |
| Deltanite | 15 | Sütun Harabesi | **%60** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Deltazar | 20 | Sütun Harabesi | **%46** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Sigmatiny | 7 | Demirci ve Tapınak | **%97** | DENGE-DUZELT 4 (121) | kolay |
| Sigmanair | 12 | Demirci ve Tapınak | **%98** | DENGE-DUZELT 4 (121) | kolay |
| Sigmanite | 15 | Demirci ve Tapınak | **%53** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Sigmazar | 20 | Demirci ve Tapınak | **%51** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Gammatiny | 5 | Dağ Karakolu | **%64** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Gammanair | 10 | Dağ Karakolu | **%62** ⚠ eski parti | DENGE-DEVAM 4 (120) | aralıkta |
| Gammanite | 15 | Dağ Karakolu | **%62** ⚠ eski parti | DENGE-DUZELT 3 (121) | aralıkta |
| Gammazar | 20 | Dağ Karakolu | **%55** | DENGE-DUZELT-2 (121) | aralıkta |

Ölçülmemiş evre yok: yirmi kaydın hepsinin en az bir ölçümü var. Ama aşağıdakiler bayat, yeniden ölçülmeli:

- **"Eski parti":** DENGE-DUZELT-2 (2026-12-04) `k18-fighter`/`k18-wizard` partilerini `bh-*` üyeleriyle değiştirdi. Etkisi büyük
  (aynı boss verisiyle Gammazar %6 → %55). Bundan önceki ölçümler yeni partiyle tekrarlanmadı.
- **Gammazar:** DECISIONS.md DENGE-KARARLARI-ONAY "%6 şimdilik kabul" diyor. Ama DENGE.md'deki daha yeni ölçüm (DENGE-DUZELT-2, yeni
  parti) %55. Tabloda yeni ölçüm var; iki belge çelişiyor.
- **Alphazar:** %60, sisli Bataklık Adaları'na (kural 124) ait. HAVA-H3 (125) sisi haritadan kaldırdı. Birleşmemiş dallardaki
  ölçümler (`alphazar-dalis`, `denge-notu`; bu belgenin tabanında yok): 125'te %98 (97 / 99), 126'da (dalış) %96 (94 / 98). Bu sayılar
  sayımda aşağıda ayrıca belirtildi.
- Hiçbir ölçüm 125'te (HAVA-H3) yapılmadı. Hava kuralı yalnız Bataklık Adaları gibi eski hava kurallı haritaları etkiledi ⚠ (çıkarım).

## 4. Hedef dışı hatlar ve ortak neden

**Tabloya göre (son ölçümler):** 20 kaydın 9'u hedef aralığın (%45–65) dışında, hepsi kolay tarafta:

- Alfa Yavru, Genç, Yetişkin.
- Omega, Delta ve Sigma'nın Yavru ve Genç'i.

Sayım:

- Aşırı kolay (> %85): 8. Alphanite %81 hedef dışı ama bu eşiğin altında.
- Aşırı zor (< %25): 0.
- Alphazar'ın birleşmemiş 125/126 ölçümü sayılırsa dışarıdakiler 10, aşırı kolaylar 9 olur.

**Ortak nedenler** (ölçüm belgelerindeki tanılardan; ⚠ işaretliler çıkarım):

1. **Yavru ve Genç'te efsanevi eylem ve LR yok.** Kazanımı > %85 olan 8 kaydın hepsi efsanevi eylemsiz, LR'siz tek düşman. 4–5 kişilik
   partiye karşı eylem ekonomisi yetmiyor. DENGE-DUZELT 4'e göre CR +4 sınırında da aralığa girmediler. Aralık için CR ≈+8 gerekiyordu;
   bu, evre ve hat sırasını bozuyor.
2. **Tek tür hasar ve hazırlıklı kol.** Nefes, Bite eki ve Elemental Pulse hattın tek türünde. Ölçüm kolu partiye tam o türe direnç
   veriyor. Bu yüzden nefesin ve Bite ekinin yarısı baştan gidiyor. Hasarın çoğu Bite/Claw'da kalıyor ⚠. Gamma'nın Yavru ve Genç'i de
   tek tür (force), ama CR'leri hattın en yükseği: Gammatiny CR 11, Alphatiny CR 7. Ayrıca STR nefesinde çekme ve hız 0 var. İkisi de
   aralıkta.
3. **Derin su ve hız: yalnız Alfa.** Alfa karada 20–30 ft, yüzerken 60–90 ft. DENGE-DEVAM 4 tanısı: Kanyon Nehri'nde Multiattack savaş
   başına 0,1 kez. Bataklık Adaları'na taşınınca Yetişkin %100 → %51, Kadim %97 → %11 oldu (DENGE-DUZELT 5). Ama HAVA-H3 sisi kaldırınca
   Alphazar yeniden %98'e çıktı (birleşmemiş ölçüm). Alfa hattında belirleyici etken harita (su + sis) ⚠.
4. **Nefes DC'si ve saldırı bonusu ortak neden değil.** Değerler eğriden (`scripts/lib/boss-egri.mjs`) ve hat içinde düzenli:
   - Yavru/Genç saldırı bonusu +8–14, DC 15–21.
   - Yetişkin/Kadim saldırı bonusu +14–18, DC 21–26.
   - Aynı DC ve bonusla Yetişkin/Kadim aralıkta, Yavru/Genç değil. Fark efsanevi eylem ve LR'de.

**Önerilecek yön (karar kullanıcının):**

- **Yavru/Genç kolaylığı:**
  - (a) Kabul: DENGE-KARARLARI-ONAY 4. maddesi, "kolay boss katmanı".
  - (b) Liste ayarı: eşlikçi canavar ya da parti seviyesi.
- **Önce parti verisi:** "eski parti" satırları, k18 parti verisi 20. seviyeye tamamlandıktan sonra yeniden ölçülmeli (DENGE-KARARLARI-ONAY
  madde 6). Yeni karar ondan sonra.
