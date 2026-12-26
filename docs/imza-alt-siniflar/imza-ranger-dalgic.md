# Dalgıç / Diver: Ranger imza alt sınıfı (Görev KANCA-122 B3, 2026-12-04)

Kimlik `imza_dalgic`. Ev kuralı değil: her zaman seçilebilir, cinsiyet kısıtı yok. Jeton: bu görevde dosya eklenmedi (Ranger'ın taban jetonu); sonra JETON-3-ALT-SINIF ranger ID10'a bağladı.
Bütün mekanik kural sürümü 122'den (pasif ve eylemler `surumMin: 122`); 121 ve altı savaşta (eski kayıt, replay) özellik yok.

## Kimlik
Derin suların avcısı: yaylı, halatlı zıpkın tabancasıyla avını tutar ve kendine çeker; ağ atar, basınca alışkın bedeniyle suda,
çamurda ve karanlıkta rahat dövüşür.

## Özellikler (TR / EN; sayılar `scripts/k50-imza-veri.py`)
DC: 8 + yeterlilik + WIS.

- **S3 · Derin Nefes / Deep Breath:** yüzme hızı = yürüme hızı (etki `swim`: derin su sınırı `deepWaterLimit` durdurmaz, dalma
  maliyeti tek kat), su soluma (`waterBreathing`: nefes sayacı yok), batıkken/derin sudayken silah saldırısında su altı
  dezavantajı yok (`suAltiSaldiri`; normal menzil ötesi otomatik ıska kalır), derin suda zorlu arazi yok.
- **S3 · Zıpkın Tabancası / Harpoon Gun:** tırmanma aracı (ateşli silah değil); savaşta atılan zıpkın tabancası ayrı silahtır (`harpoon-gun` ailesi, Donanım'dan kuşanılır). Tırmanma hızı = yürüme hızı
  (etki `climb`): duvar, sur ve uçurumda tırmanma kontrolü yok; tırmanma hızının mevcut kuralları geçerli.
- **S3 · Zıpkın / Harpoon:** turda bir kez silah isabetinde +1d6 delici ve hedef zıpkınlı: Dalgıç'ın sonraki turunun sonuna dek
  ondan 30 ft'ten fazla uzaklaşamaz (tasma `leash`, `endAfterSourceTurn`). Aynı anda tek zıpkınlı hedef (yenisi eskisini bitirir).
- **S3 · Halatı Çek / Reel In** (bonus eylem): zıpkınlı hedef STR kurtulması; başaramayan L ve küçüğü 15 ft Dalgıç'a doğru çekilir.
  H ve büyüğüne kurtulma yok: Dalgıç ona doğru 15 ft çekilir (zorla hareket, fırsat saldırısı yok).
- **S3 · Dalgıç Büyüleri / Diver Spells** (her zaman hazır): Fog Cloud (3), Silence (5), Water Breathing (9), Control Water (13),
  Cone of Cold (17).
- **S7 · Basınca Alışkın / Pressure-Born:** soğuk direnci; Grappled ve Restrained kurtulma kontrollerinde avantaj (`escapeAdv`:
  yakalamadan kurtulma ve `escapeCheck`'li etkiler); sığ su/çamur (`n`) ve derin batakta (`b`) zorlu arazi ve batak yürüme
  maliyeti yok (`normalTiles`; batağa saplanma ve zehri sürer); karanlık görüş 60 ft (zaten varsa +30 ft).
- **S7 · Ağ At / Cast Net** (bonus eylem, WIS kadar kullanım (en az 1), uzun dinlenme): 15 ft içinde L ve küçüğü bir yaratık DEX
  kurtulması; başaramayan 1 dakika (10 tur) Restrained; eylemle aynı DC'ye STR (Athletics) kontrolüyle kurtulur.
- **S11 · Çift Halat / Twin Line:** Zıpkın turda iki kez ayrı hedeflere, ek hasar 1d8; iki zıpkınlı hedef; Halatı Çek ikisini de
  çeker (ayrı kurtulmalar).
- **S15 · Vurgun / The Bends** (WIS kadar kullanım (en az 1), uzun dinlenme): Halatı Çek'in çektiği (kurtulmayı başaramayan)
  hedefe seçim istemiyle CON kurtulması: başaramayan 4d8 kuvvet + sonraki turunun sonuna dek Stunned, başaran yarı hasar.
  Huge ve büyüğü çekilmediği için Vurgun'a girmez.

Kod: `src/battle/imza122.ts` (`harpoonHit`, `halatEvents`, `vurgunEvents`, `netEvents`), `imza.ts` (`imzaHit`, `ozel: 'halat' | 'ag'`),
ortak etki alanları `types.ts` (`waterBreathing`, `suAltiSaldiri`, `normalTiles`, `escapeAdv`, `zipkin`); okuyanlar
`underwaterCore.ts`, `features.ts`, `movement.ts` + `maprules.ts` (`mapEnterCost` `noBog`), `mapcommands.ts`, `grapple.ts`.
Yeni olay türü yok; kayıt sürümü aynı.

## Yapay zekâ
Zıpkın isabette kendiliğinden. Halatı Çek (`halat`): zıpkınlı hedef varken her tur. Ağ At (`agAt`): 15 ft içinde ağa sığan, ağda
olmayan, menzilli saldırısı ya da büyü yuvası olan veya kaçan (canı ≤ %25 ya da Frightened) düşman, canı en yüksek önce. Dalış:
yüzme hızı olduğu için K73e su kararı (`ai.ts` `waterCommand65`: menzilli tehditte ve en yakın düşman batıkken dalar). Vurgun
önerisi: çekilen hedeflerin canı en yüksek olanına.

## Bilinen sınırlar
- Zıpkın ek hasarı yalnız silah isabetinde (büyü saldırısı değil); kritikte zar iki kat.
- Tasma Dalgıç'ın sonraki turunun sonunda biter; tepkiyle (fırsat saldırısı) Dalgıç'ın sırası gelmeden takılırsa bir tur uzun sürebilir.
- Batak (`b`) maliyeti kalkar ama batağa saplanma (`bog` girişi) ve zehir kuralı sürer (yalnız hareket maliyeti istendi).

## Denge
Hunter ile 100 tohum × 4 senaryo, ±5 hedef: S3 %34,8 / %34,0 (+0,8), S7 %4,2 / %4,0 (+0,2; parti tabanda): aralıkta, ayar yapılmadı
(düğmeler Zıpkın zarı ve Ağ At kullanımı). S11 +1,8, S15 −4,0: parti verisi 9'da bitiyor, sonuç güvenilmez. Duman (derin su, 20 savaş):
boğulma ve nefes 0, su altı dezavantajı 0, 3 dalış, 9 batık saldırı, 115 Zıpkın isabeti. Tablo `harita/belgeler/DENGE.md` (KANCA-122).
