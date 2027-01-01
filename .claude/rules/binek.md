---
paths:
  - "src/battle/mount*.ts"
  - "src/battle/binek*.ts"
  - "src/battle/riderCore.ts"
  - "src/battle/ai/binek*.ts"
  - "src/ui/mountUi.ts"
  - "data/binek.json"
---

# Binek

- **Binek (Kuyruk MB1–MB8, kapandı; güncel kural sürümü 74; plan ve sonuçlar `harita/belgeler/BINEK-PLAN.md`, kapanış §18):** SRD Mounted Combat `srdK19` altında, sürüm başına tek sabit (`binekSurum.ts` MB1 68 / MB3 69 / MB7 70 / MB4 72, `binekMb5Surum.ts` 73, `binekMb2Surum.ts` 74); motor `mounted.ts`, yaprak `riderCore.ts`, kontrol `binekMb2.ts`, YZ `ai/binekMb5.ts` + `ai.ts` `controlledMountStep`. Yığın modeli (binici bineğin çapa altıgeninde, hücre kaplamaz, irtifası bineğinki), bin/in hızın yarısı, isteği dışında hareket/Prone DEX 10, dikey kurallar (yığın boyu, havadan düşme, tırmanma/kazma), çok altıgenli gövde (`multiHex`), çağrılan binekler (Find Steed, Phantom Steed, paket `binek`), kontrollü binek (birleşik tur; eğitimli liste `data/binek.json` `egitimli`: 7 SRD binek + MB8'de Mastiff, yalnız Small/Tiny binici). MB8 kural sürümünü değiştirmedi: denge ölçümü `npx vite-node src/sim/binekDengeRun.ts -- 100 col,kale,magara,orman --kip yok|bagimsiz|kontrollu` (`harita/belgeler/DENGE.md`), YZ süresi `sim:yz-sure -- --binek --kontrollu`. MB6b (yalnız arayüz, `src/ui/mountUi.ts`): Hareket alt menüsünde "Binek: …" (kontrollü bineğin Dash/Disengage/Dodge ve bonus eylemleri), bineğin hızıyla hareket önizlemesi, yığın jetonu (binici üstte %72), tur şeridinde kontrollü binek binicinin kutusunda, çekmecede binek/binici + kontrollü/bağımsız, önizleme kartında bin/in maliyeti, günlükte inme ayrıntısı, Game Master kurulumunda "binmiş başla" (kurulumda yalnız GM bağlamıyla `mount`/`dismount`). Kalanlar: kurulumda eğitimli anahtarı; YZ savaş içi binme/inme eşiği ve binicinin rolüne bakan binek hareketi (MB8 ölçümü: at menzilli biniciyi düşman hattına taşıyor, Kale/Orman'da parti zayıflıyor) ve `sim-senaryolar.json` binekli senaryoları (yeni kurulum alanı gerektirir); Find Greater Steed (SRD'de yok); ⚠ yorumlar BINEK-PLAN §8.
