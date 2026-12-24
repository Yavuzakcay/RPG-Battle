# GEM-TAM durum (devam dosyası)

Görev GEM-TAM: beş taş ejderha hattı (Alfa, Sigma, Omega, Delta, Gamma), üç faz, her faz ayrı PR. Kimlikler
(alphlet…gammawyrm) değişmez. Kaynak `KATALOG-F2-OZELLIKLER.md` §6, `TAS-EJDERHA-OZELLIK.md`. Kararlar DECISIONS.md
`GEM-TAM-1`, `GEM-TAM-2` `GEM-TAM-3`. Her faz sonunda ve ara raporda güncellenir.

## Sürümler

| Faz | Dal | Kural sürümü | Sabit | Durum |
|---|---|---|---|---|
| 1 Yapı (GEM-KAYNAK-A) | `gem-tam-1` | 132 | `src/battle/gemTamSurum.ts` `GEM_TAM1_VERSION` | bitti (PR #48, birlesik'e birleşti) |
| 2 İmza güçleri (GEM-KAYNAK-B) | `gem-tam-2` | 134 | `src/battle/gemTam2Surum.ts` `GEM_TAM2_VERSION` | bitti (PR #50, birlesik'e birleşti) |
| 3 Denge (GEM-EGRI-2) | `gem-tam-3` | 135 | `src/battle/gemTam3Surum.ts` `GEM_TAM3_VERSION` | bitti (18/20 aralıkta; PR gem-tam-3) |

## Faz 1: bitenler

- B. Alphazar Thunder Breath (Ice Breath kalktı; 127–131 eski kayıtla).
- C. Kadim CR 26/27/28/29/30 (Sigma/Omega/Delta/Alfa/Gamma), eğriden.
- D. Omega Toprak Bükme (yürüme hızı; zorlu arazi yok, su/çukur yok; kazma dikey listesinden bağımsız).
- E1. Attribute 20: Alfa AC +2 dostlara + Aberration'a +2d10; Omega düşen rakipten 25 geçici can + iyileşme kilidi; Gamma ışınlanma engeli.
- E2. Bağlar: Sigma 2/UD yeniden atma, Delta tuzak/yanılsama avantajı, Gamma düşme hasarı yok, Alfa tepkiyle Bite; Sea Camouflage.
- E3. Binek: bağlı hatlar zaten eğitimli binek (yeni altyapı yok).
- E4. `src/rules/gemEggLine.ts` + `data/gem-yumurta.json` + test (Serüven bağı yok).
- E5. Dungeondex can zarı ve diller (Draconic, ⚠ varsayılan).
- Eski katman: `data/gem-tam-eski.json`, `src/battle/gemTamEski.ts`; regresyon `src/sim/gemTamRegresyon.test.ts` (131 = altın).
- Testler: `src/battle/gemTam132.test.ts`, `src/rules/gemEggLine.test.ts`.

## Faz 1 ölçümü (50 tohum, ayar yok)

Kadim: Sigma %17 (131 ile aynı), Omega %0, Delta %2, Alfa %42 (Thunder, kol elementi thunder), Gamma %0. Omega Yetişkin %4.
Ayrıntı ve olası nedenler DENGE.md "GEM-TAM Faz 1". Ayar Faz 3'te.

## Faz 2: bitenler (kural sürümü 134; 133 V2-HARITA B3'e ayrıldı)

- G. İmza nefesi: adlar Blue Lightning / Crimson Smoke / Jade Beam / Rainbow Burst / Violet Soundwave; ekler kademeyle (≥15 yok, 10–14 ×1, <10 ×2).
- H. Gamma Frozen Dread (tur başı WIS, Frightened + hız 0, başaran bağışık, Blinded/görüşsüz muaf).
- I. Delta Storm Veil (yalnız düşmana: menzilli dezavantaj, pasif Algı −5).
- J. Sigma Prism Ward (büyü hasarı %25/33/40/50; eski yarı can yansıtması kalktı).
- K. Alfa Tidal Surge (Recharge 5–6, STR, itme + Prone + ezici, 3 tur su; Blue Lightning suda yıldırım).
- L. Omega Swallow (Bite yakalar, yakaladığını yutar; boyut sınırı; %10 kusma eşiği).
- M. Yoldaş güçleri: veri + `src/rules/gemYoldas.ts` (kural sürümü 178, YOLDAS-SAVAS: karakterin yoldaşında bağlı; barış bağlanmadı).
- Testler `src/battle/gemTam133.test.ts`, `src/rules/gemYoldas.test.ts`; regresyon 131 ve 132 altını.

Faz 2 açık sorular (⚠): 7. Frozen Dread süresi bir tur (Gamma'nın sonraki tur başına dek). 8. Delta tepki kaybı süreli tepki yasağı.
9. Swallow için Bite yakalar; kusma DC 15. 10. Prism Ward yalnız `cast_spell`/`spell_followup` (canavar yetenek büyüleri sayılmaz).
11. Storm Veil'de uçuş ×2 ve şimşek yok. 12. Omega `drainMax` alan nefesinde işlemiyordu; 142'de bağlandı (OMEGA-DREN).

## Açık sorular (kullanıcı kararı bekleyen yorumlar, ⚠)

1. "Far Realm yaratıkları" = SRD Aberration türü.
2. Omega "yenilenme kilidi" = savaş boyu iyileşme engeli (düşen oyuncu iyileştirmeyle kaldırılamaz). Yalnız Regeneration mı kastedildi? **Karar (2026-12-10):** yalnız Regeneration türü süregelen iyileşme (`noRegen`), menzil 30 ft (134+); anlık iyileştirme serbest. Alfa/Gamma 60 ft ayrı karar bekliyor.
3. Gamma bağı "yerçekimi kaldırma" = binicinin düşme hasarı yok.
4. Alfa bağı "tepkiyle müttefik saldırısı" = binicinin yakın dövüş isabetinde Alfa'nın tepkiyle Bite'ı.
5. Toprak Bükme batak çamura girer (kaynak: su, derin su, boşluk yasak).
6. Diller: katalogda yok, "Draconic" yazıldı.

## Faz 2 ve 3

Görev metni (kullanıcı, 2026-12-10) DECISIONS.md'ye faz başladıkça yazılır. Faz 3 kuralları: sim-boss seviyeleri 5/10/15/20,
can sırası ≤ %85, kol başına ±%25, 50 tohum ayar / 100 son ölçüm, hat başına en çok 6 tur.


## Faz 2 ölçümü (2026-12-10)

50 tohum, ayar yok: DENGE.md "GEM-TAM Faz 2". Öne çıkan: Sigma Kadim %78 (sıra bozuk), Delta düştü (81/61/22/0), Alfa Kadim %24. Omega Yetişkin/Kadim satırları Attribute 20 düzeltmesinden önce ölçüldü; Faz 3 baz çizgisinde yeniden ölçülecek.

## Faz 3 (kural sürümü 135)

- Katman `data/gem-tam3.json` (`gemTam3Core.ts`): can, hasar, isabet, DC, AC, saldırı başına (Recharge/zar/alan); ±%25, aşım `gerekce`.
- 131 can çarpanı 135'te yok; sim-boss Sigma/Omega/Delta 5/10/15/20; can sırası ≤ %85 (Gamma Genç can 0,9).
- Alphanair can 1,4 (son çare; Tidal Surge Genç ayarıyla birlikte; Genç bağı simde binici olmadığı için ölçülmüyor).
- 6 tur (50 tohum); 3. turdan itibaren #52 (BOSS-DENGE-KATMAN) sonrası. Son ölçüm 50 tohum (hız isteği), sınırdaki 3 satır 100: DENGE.md "GEM-TAM Faz 3". 18/20 aralıkta; Omegatiny %63, Gammazar %31 gürültü payında dışarıda. Faz 3 bitti.
- Testler `src/battle/gemTam135.test.ts`; regresyon 134 altını `src/sim/gemTam134-altin.json`.
