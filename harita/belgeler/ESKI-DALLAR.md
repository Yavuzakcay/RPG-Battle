# ESKI-DALLAR: birlesik'e girmemiş uzak dallar (yalnız liste)

Tarih 2026-12-12. Karşılaştırma ucu: `origin/birlesik` = `f2be99c4` (Merge pull request #56, CEKIRDEK-AYRIM). Hiçbir dal
silinmedi, birleştirilmedi. Önceki envanter: `harita/belgeler/DAL-ENVANTER.md` (2026-11-29; o tarihten sonra birleşenler
bu listede yok).

Yöntem: tam geçmişle (`git fetch --unshallow`; bulut klonu sığ gelince `--no-merged` 36 dal sayıyor, gerçek sayı 24)
`git branch -r --no-merged origin/birlesik`. Listeyi çıkardıktan sonra `cekirdek-ayrim-envanter` (PR 56) birlesik'e
rebase edilip birleştirildi; tabloda kayıt için duruyor, artık birleşmemiş dal 23. "Benzersiz" = `git cherry origin/birlesik <dal>` içinde `+` olan commit sayısı
(eşdeğer yaması birlesik'te olmayan). "Durum" bir tahmindir; kod/veri birleştirmeden önce dal yeniden incelenmeli.

`main`: birlesik'te olmayan 0 commit, birlesik 639 commit önde (main birlesik'in içinde).

| Dal | Son commit | Benzersiz | PR | Konu | Durum (tahmin) |
|---|---|---:|---|---|---|
| `cekirdek-ayrim-envanter` | 2026-12-10 | 1 | #56 birleşti | CEKIRDEK-AYRIM: kural çekirdeğini arayüzden ayırma envanteri (yalnız belge) | Birleşti (2026-12-12, rebase sonrası; dalın eski ucu artık birlesik'te değil) |
| `claude/renkli-ejderha-denge-d6jd6j` | 2026-12-10 | 2 | #51 birleşti | RENKLI-KADIM-DENGE-2 ilk deneme: `sim:boss` Kolay için `kolaySenaryo`/`kolaySeviye` | Aşıldı: aynı iş PR 58 (`a281ccc3`) ile girdi |
| `gem-egri` | 2026-12-10 | 2 | — | GEM-EGRI Tur 1: s134 katmanı, can çarpanı (kural sürümü 134 dalı) + DENGE notu | Aşıldı: kapsam GEM-TAM'a devredildi, 134 GEM-TAM-2'nin |
| `tas-ejderha-tablo` | 2026-12-06 | 2 | — | TAS-EJDERHA-OZELLIK dökümü + `TAS-EJDERHA-TABLO.md` | `TAS-EJDERHA-OZELLIK.md` birlesik'te aynı; `TAS-EJDERHA-TABLO.md` yalnız dalda (belge) |
| `boss-hedef-parti` | 2026-11-29 | 7 | — | BOSS-OLCUM-YEREL: Mora 15–17 / Tarvok 11–13 ölçümü, `sim-boss`/`sim-partiler`/`kagit-dusmanlar` değişiklikleri | Birleşmedi; boss dengesi sonra RENKLI/DENGE-SIFIR ile yeniden yapıldı, veri büyük olasılıkla bayat |
| `yz-denge-a` | 2026-11-29 | 1 | — | YZ-DENGE-OLCUM-A: 113 ↔ 114 ölçümü Çöl, Kale (`DENGE-YZ114-A.md`) | Yalnız belge, birlesik'te yok |
| `yz-denge-b` | 2026-11-29 | 1 | — | YZ-DENGE-OLCUM-B: Mağara, Orman (`DENGE-YZ114-B.md`) | Yalnız belge, birlesik'te yok |
| `yz-denge-c` | 2026-11-29 | 1 | — | YZ-DENGE-OLCUM-C: Mora/Tarvok/Hex boss 113 ↔ 114 (`DENGE-YZ114-C.md`) | Yalnız belge, birlesik'te yok |
| `claude/blissful-ptolemy-odj2ve` | 2026-11-27 | 1 | — | KATALOG-F2-PROSPEKTUS: kadim yaratık açıklamaları bekliyor (not) | Aşıldı: KATALOG-F2 birlesik'te (DAL-ENVANTER B) |
| `katalog-ikon-imza` | 2026-11-26 | 1 | — | KATALOG-IKON-IMZA: imza eşyaları ikon sayfaları 01/02 + promptlar | Aşıldı: birlesik imza-03/04/05'e ilerledi (DAL-ENVANTER B) |
| `katalog-ikon` | 2026-11-26 | 0 | — | KATALOG-IKON-HAZIRLIK: sayfa listesi ve Gemini promptları | Eşdeğer yama birlesik'te |
| `claude/practical-fermat-kebxgc` | 2026-11-22 | 2 | — | CELESTIAL-KESIM aracı (`scripts/celestial-kesim.py`, `cc-kesim.py` ayarları; jeton yazılmadı) | Birleşmedi; araç birlesik'te yok |
| `wip/k75b` | 2026-11-20 | 4 | — | Dungeondex alt sınıf prospektüsü + eşya ikon hattı (yarım iş) | Büyük ölçüde aşıldı (DD-Kitap, `esya-ikon` birlesik'te) |
| `wip/glif-ham` | 2026-11-20 | 1 | — | Glif ham sayfaları (`assets-ham/esya/glif-1/2.jpg`) | Ham varlık deposu (assets-ham git dışı tutuluyor) |
| `wip/karakter-ham` | 2026-11-19 | 6 | — | Karakter ham sayfaları (364 dosya: sınıflar, Dragonborn, Gariban, Cleric ID9…) | Ham varlık deposu |
| `claude/k74-truesight-hallow-r7nc2k` | 2026-11-12 | 3 | — | Görev K74: Truesight/Hallow + DENGE ölçümü | Aşıldı: K74 birlesik'te ayrı uygulamayla (sürüm 75–76) |
| `claude/sd4-aciklamalar-turkce-jpx1d3` | 2026-11-12 | 1 | — | SD4: açıklamalar Türkçe, adlar İngilizce | Aşıldı: SD4 birlesik'te ayrı commit'le |
| `claude/as1b-creator-lineage-view-kdzlzv` | 2026-11-12 | 1 | — | AS1b düzeltme: Human kültür adları, Sürgün seçimi | Aşıldı: AS1b düzeltmesi birlesik'te (CLAUDE.md "Human kültürleri") |
| `wip/e4-ham` | 2026-11-10 | 3 | — | E4/E5 ham efekt sayfaları, kaynak ikonları, rozet efekt 13 | Ham varlık deposu |
| `wip/e1-ham` | 2026-11-06 | 1 | — | E1 ham efekt sayfaları (25 dosya) | Ham varlık deposu |
| `wip/e2-ham` | 2026-11-06 | 1 | — | E2 ham efekt sayfaları (3 dosya) | Ham varlık deposu |
| `wip/gorev-f-ilerleme-2` | 2026-10-29 | 1 | — | Görev F ilerleme 2 (stash) | Aşıldı: Görev F birlesik'te tamam |
| `wip/gorev-f-ilerleme` | 2026-10-29 | 1 | — | Görev F ilerleme (stash) | Aşıldı |
| `wip/gorev-f` | 2026-10-29 | 1 | — | Görev F yarım iş (Fighter/Rogue/Ranger) | Aşıldı |

Özet: 23 dal birleşmemiş; açık PR yok. İçeriği birlesik'te olmayan belgeler:
`yz-denge-a/b/c` (113 ↔ 114 ölçüm notları), `tas-ejderha-tablo` (`TAS-EJDERHA-TABLO.md`) ve `boss-hedef-parti`
(Mora/Tarvok yerel ölçümü); hepsi sonraki denge turlarıyla bayatladı, istenirse yalnız belge olarak alınabilir. `wip/*-ham`
dalları ham görsellerin tek uzak kopyası olabilir: silmeden önce yerelde `assets-ham/` yedeği doğrulanmalı.
