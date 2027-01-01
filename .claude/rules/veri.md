---
paths:
  - "data/**"
  - "scripts/srd*"
  - "scripts/check-icerik*"
---

# Veri ve SRD betikleri

- **Veri JSON'da, kodda değil.**
  - `data/canavar-esya.json` (Görev CANAVAR-ESYA PR 2): canavarın jetonunda görünen eşyalar (canavar → en çok 3 var olan eşya kimliği; nadirlik merdiveni testte); yalnız Dungeondex "Üstünde taşıdığı" ve Akın ödülünün önceliği okur, savaş değerine girmez.
  - `data/ses.json`: ses eşlemesi (harita/varyant → ortam ve müzik, kurallar, seviyeler, zar grupları); `data/ses-klipler.json` `npm run ses` üretir; `data/ses-adlari.json` ham dosyaların eski adları.
  - `data/*.json`: ırk, sınıf, büyü, canavar, silah, zırh, ortam, `monster-ortamlari.json`, `monster-reactions.json` (canavar tepkileri), `token-sizes.json`, `stealth.json` (gizlenme genel kuralları), `class-features.json` (sınıf özelliği, kaynak ve feat mekaniği), `sim-partiler.json` ve `sim-senaryolar.json` (denge simülasyonu partileri ve seviyeye göre düşman listeleri).
  - `data/srd/*.json`: SRD 5.2.1 PDF'inden betikle üretilir (`npm run srd`; canavar stat blokları `data/srd/monsters.json` ayrı: `npm run srd:canavar`, aynı çalıştırma `data/canavar-turleri.json` ve `data/yuzme-hizi.json`'ı da üretir, `src/data/srdCanavar.test.ts` 330 canavarı karşılaştırır; elle düzenlenmez): sınıf tabloları ve özellikleri, alt sınıflar, feat'ler, büyüler, sihirli eşyalar, silah/zırh ve silah ustalıkları, donanım (`gear.json`, Adventuring Gear), türler ve tür özellikleri (`species.json`), `progression.json`, `rapor.json`. Her kayıtta sayfa referansı.
  - `data/spells.json` (0–3. seviye) ve `data/spells-45.json` (4.–5. seviye, Kuyruk 40, tembel) mekaniği elle; seviye, sınıf, okul, konsantrasyon ve yukarı slot tanımı (`mechanics.upcast`) `npm run srd:buyu` ile SRD'den (rapor `docs/BUYU-ESITLEME.md`; Kuyruk 41b: birleştirme, elle yazılmış upcast ve ritüel/uzun döküm süresi korunur, `scripts/lib/buyu-birlestir.mjs`). Motor yalnızca `upcast.applied` olanları uygular.
  - `harita/<bolge>/<ad>.json`: haritalar; varyantlar ve kural parametreleri haritanın JSON'unda. Hareketli efekt katmanı (`effects`: tür, `intensity`, `speed`, `params`) da varyantta; çizim `src/ui/EffectsLayer.tsx` (tembel parça, ızgara ve jetonların altında). Gizlenme yerleri haritanın `hide` alanında (zemin harfi → bonus, bitişik engel, örtü görüntüsü).
  - Işıklar tek yerde: `darkness` (görüş sınırı) ve `night` (gece gizlenmesi) aynı ışık listesini kullanır (`litHexes`); ışıkları iki kurala birden yazma.
```powershell
npm run paket-durum    # Kuyruk K58: icerik/ (ya da verilen klasör) → harita/belgeler/PAKET-DURUM.md (check:icerik sayıları; paket metni yazılmaz)
npm run check:icerik   # icerik/ (ya da verilen klasör) dış içerik paketlerini doğrular: çakışma, eksik alan, bilinmeyen etki/ilkel (satır: alt-sinif/ozellik ilkeller[i].alan kod), seviye, alt sınıf başına çalışır/kısmi/çalışmıyor/planlı/hikâye, yedek jeton ve kısmi alan uyarıları
npm run srd            # docs/SRD_CC_v5.2.1.pdf → data/srd/*.json (sınıf, alt sınıf, feat, tür, büyü, eşya, silah, zırh)
npm run srd:buyu       # data/spells.json'u SRD ile eşitle, docs/BUYU-ESITLEME.md raporu (önce npm run srd)
npm run srd:canavar    # Görev D1: SRD canavar stat blokları → data/srd/monsters.json + data/canavar-turleri.json (tür) + data/yuzme-hizi.json (yüzme hızı); -- --kuru yalnızca rapor
```
