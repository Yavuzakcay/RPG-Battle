# DUSMAN-KAGIT-2B: katalog güçleri kâğıt bossta (B aşaması)

Tarih: 2026-11-28. Dal: `claude/inspiring-mendel-6qi1sm` (KAGIT-1 ve 2A'nın üstünde). Kural sürümü (110) ve kayıt sürümü (28)
**değişmedi**. Plan 2A belgesindeki B planı; 10 kod dosyası + test + 3 belge (15 sınırının altında).

## Ne yapıldı

| Parça | Dosya | Not |
|---|---|---|
| `gucKimligi(c)` | `src/battle/katalog109Data.ts` | `c.monsterId ?? c.katalogId`. `k109SetupEffect`, `k109StartEffects`, `k109SetupZones` savaşçıdan okur. |
| Katalog okumaları | `katalog109Faz.ts` (2), `faz2.ts` (1), `katalog109.ts` (1), `katalog109Ozel.ts` (3), `katalog110.ts` (1) | Faz 2 eklemeleri ve tur başı çağrısı, LR temizliği, Rebirth, Soul Bond, binek bağı, yakalama sınırı. |
| Savaş başı kurulum | `src/battle/monsterAbilities.ts` | Canavar kurulumundaki katalog satırları tek işlevde (`k109Setup`), aynı sırada; canavar kimliği olmayan, `katalogId`'li kâğıt boss yalnız bu geçişten + bağlı alanlardan geçer (aura/pasif etkisi, duyular, kuşatma, binek bağı, başlangıç etkileri). |
| Efsanevi yamalar | `src/battle/boss.ts` | Profilin efsanevi listesine katalog kaydının `patch`/`add`'i (`k109Legendary`). |
| Bağlantı | `src/battle/bossProfil.ts`, `src/battle/types.ts` | Profildeki `katalog` → kurulumda `Combatant.katalogId`. Doğrulama: kayıt `katalog-gucler.json`'da olmalı, yalnız dost olmamalı. |
| Eşya kancaları | (değişiklik yok) | Eşya torbası, `s110` kancaları A'daki gibi kâğıtta aynı kuruluyor (2A testi yeşil). |

**Sürüm neden gerekmedi:** canavar kimliği olan savaşçıda `gucKimligi` = canavar kimliği (eski yol birebir). Katalog kimliği
profildeki `katalog` alanından değil, yalnız B kurulumunda yazılan ayrı alandan (`katalogId`) okunur. 2A ile kurulmuş, profilinde
`katalog` olan bir savaşçı eski kayıtta `katalogId` taşımaz; o kayıt aynı çözülür (test).

## Kapsam dışı (kullanıcı kararı)

Canavar saldırı/yetenek adına bağlı katalog parçaları kâğıt silahlarına uymuyor:
`ekler` (`ridersA2.ts`), `saveEk` (`katalog109Hit.ts`), `hedefSayisi` (`monsters.ts`), `alanBirak` (`katalog109Alan.ts`; saldırı ya
da yetenek etiketi), `yetenekler` ve `yetenekEkle` (`monsterAbilities.ts` `abilitiesOf`; canavar yetenek sistemi). Gerekirse
profilde efsanevi eylem olarak yazılır.

## Testler (gerçek durum)

- `npm run typecheck`: yeşil. `npm run build`: yeşil; ana parça 464,13 kB / 500 kB (değişmedi).
- `src/app/bossKatalog.test.ts` (yeni, 5 test), geçti:
  - profil geçerli, bilinmeyen kayıt reddedilir; `katalogId` yalnız düşman tarafında; partideki kâğıt profilsiz kâğıtla aynı;
  - **eşdeğerlik:** aynı savaşta katalog canavarı ve aynı kayda bağlı kâğıt boss: katalog etkisi (aura/pasif) birebir aynı,
    bağlı alanlar aynı, efsanevi listesi = profil eylemi + katalog eklemeleri;
  - profilsiz düşman kâğıdı katalog kurulumu almaz;
  - 20. seviye Fighter kâğıt boss, 3 tohum: çökmesiz; katalogdan eklenen efsanevi eylem kullanıldı ve Rebirth çağrısı oldu;
    replay ve kayıt/yükleme aynı;
  - `katalogId`'siz (B öncesi) savaşçıda katalog okunmaz.
  - Test kaydı veriden seçilir (aura + pasif + efsanevi eklemeli, yalnız dost olmayan ilk kayıt), kodda ad yok.
- İlgili testler: `bossProfil` (ad taraması dahil), `sheetFoe`, `katalog109`, `katalog110`, `katalogA–G`, `katalogKanca110`,
  `faz2`, `boss`, `k19legendary`, `shape91`, `srdD2`, `binekMb2`, `data/katalog`, `data/katalogF2`, `modulBaslatma`:
  21 dosya, 209 test, geçti.
- **Canavar yolu aynı:** 26 katalog canavarı (yalnız dost olmayan, katalog gücü olan; Titan dahil) × 2 tohum, 15. seviye
  partiye karşı 8 tur: savaş olay akışı hash'i B öncesi commit (`c1257a2c`) ile birebir aynı (52/52). Hexonia yalnız dost
  olduğu için düşman olarak koşulmadı.
- 3 tohumlu regresyon `katalog110Regresyon`: savaşçı hash'leri altınla aynı, Çöl/Kale/Mağara/Orman 109 = 110 = altın.
- `sim:boss` 10 tohum Normal (Cimbombom, Kral Kalesi, Volkan): 2A öncesi tablo ile birebir aynı.
- Tam `npm test` çalıştırılmadı (hafif mod).

## Kontroller

- `check:harita`: **92 denenen, 92 geçen, 0 düşen** (`PW_CHROMIUM=/opt/pw-browsers/chromium`; projenin Playwright'ı önceden kurulu
  tarayıcıyı kendiliğinden bulmuyor).
- `check:ses`: **15 kontrol, 0 hata** (aynı `PW_CHROMIUM`).

## KARAR GEREKİYOR

- Yok (B'nin kararları kullanıcıdan alındı). Not: kapsam dışı parçalar için profilde efsanevi eylem yazmak dışında bir yol
  istenirse, kâğıt silah adlarıyla eşleme ayrı görev olur.
