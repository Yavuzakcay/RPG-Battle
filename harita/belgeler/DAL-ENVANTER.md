# DAL-ENVANTER: uzak dalların durumu (yalnız rapor)

Tarih: 2026-11-29. Karşılaştırma ucu: `origin/birlesik` = `101b27a5` (Merge pull request #8 from claude/birlestir-3).
Hiçbir dal silinmedi; bu belge yalnız envanterdir. Açık pull request yok (GitHub'da 0 açık PR), silme hiçbir PR'ı kapatmaz.

## Yöntem

- Bulut klonu sığ (shallow) geldi; ilk sayımlar yanlıştı. `git fetch --unshallow origin` ile tam geçmiş çekildi, sayımlar ondan sonra.
- "birlesik'te olmayan" = `git rev-list --count origin/birlesik..origin/<dal>`; "birlesik'te olup dalda olmayan" = ters yön.
- B ve C ayrımı: `git cherry origin/birlesik <dal>` (`+` = eşdeğer yama birlesik'te yok, `-` = var) ve her farklı commit'in
  eklediği satırların birlesik'teki dosyada bulunma oranı; ayrıca birlesik'in kendi geçmişinde aynı görevin commit'i arandı.

## main ↔ birlesik

- `main` (son commit 2026-11-23, "Merge pull request #6 from claude/blissful-feynman-i2lr8c"): birlesik'te olmayan **0** commit,
  birlesik'in **208** commit gerisinde. Yani main tamamen birlesik'in içinde; birlesik 208 commit önde.
- `main` varsayılan dal olduğu için silme listesine girmedi.

## A: birlesik'e tamamen girmiş (fark 0) → silinebilir

| Dal | Son commit | birlesik'te olmayan | birlesik'te olup dalda olmayan | Son commit mesajı |
|---|---|---|---|---|
| `claude/birlestir-3` | 2026-11-29 | 0 | 1 | BIRLESTIR-3: g1/g6 sürüm testleri sayı yerine sabit adlarını okur (birlesik'te bayattı: 109/27) |
| `claude/elegant-thompson-os0qhw` | 2026-11-29 | 0 | 16 | SAKATLIK-S3-B: check:harita ve check:ses sonuçları belgeye |
| `claude/entegrasyon-2026-11-28` | 2026-11-28 | 0 | 21 | BIRLESTIR-2: rapor (DUSMAN-KAGIT-2A ve SAKATLIK-S2 eklendi, çakışmalar, doğrulama) |
| `claude/heroic-inspiration-tam-vm44t3` | 2026-11-28 | 0 | 41 | HEROIC-INSPIRATION-TAM: Heroic Inspiration genel kural (SRD 5.2.1 s. 7), kâğıtta kalıcı hak, Game Master ve… |
| `claude/inspiring-mendel-6qi1sm` | 2026-11-28 | 0 | 30 | DUSMAN-KAGIT-2B: rapor, şema belgesinde katalog satırı ve karar kaydı |
| `claude/katalog-dex-denge` | 2026-11-28 | 0 | 52 | DECISIONS: KATALOG-LA-SRD sonrası kararlar başlığı birleşmeden sonra kural sürümü 109'a uysun diye sürüm nu… |
| `claude/dreamy-mendel-dskdls` | 2026-11-27 | 0 | 84 | ODA-0: çevrimiçi oda sistemi tasarım belgesi (harita/belgeler/ODA-TASARIM.md; yalnız belge, kod/kural/kayıt… |
| `claude/esya-ikon-zemin-temizlik` | 2026-11-27 | 0 | 99 | ESYA-IKON-ZEMIN-TEMIZLIK: eşya ikonlarında renk bazlı kapalı boşluk anahtarı, güçlü kenar despill'i, pembe … |
| `claude/katalog-f-asama2` | 2026-11-27 | 0 | 94 | Kural sürümü 108: canavar saldırısı ek hasarı süren etkiden gelen direnci uygular |
| `claude/muhur-tasi-prospektus` | 2026-11-27 | 0 | 95 | MUHUR-TASI-PROSPEKTUS: 30 Mühür taşı Dungeondex'te bilgi olarak (kademe, hapsedilen Mühür Ruhu, TR/EN parag… |
| `claude/beautiful-davinci-ahi7yn` | 2026-11-26 | 0 | 114 | MC7 kontrol ölçümü: a2-klasik 5. ve 9. seviye (105) mc-karma ile yan yana; Sena gözlemi (yalnız belge) |
| `claude/srd-tamamlama-1-d96cec` | 2026-11-26 | 0 | 108 | SRD-TAMAMLAMA-2: çoklu sınıfta kısa dinlenmede zar türü seçimi (RestPanel, shortRestStatus byDie) ve feat s… |
| `claude/quirky-bell-a9psbw` | 2026-11-23 | 0 | 205 | DROW-MASKE-TOPLU C: kesimi yenilenen 10 Drow jetonunun otomatik maskesi yenilendi, Warlock WL-4 kadın elle … |
| `claude/quirky-brown-1bcjhj` | 2026-11-23 | 0 | 189 | JETON-KALAN-TOPLU 3 ve not: 51 küçük kesim kalıntısının adları bulunamadı (git dışı ölçü; jeton görseli, do… |
| `claude/blissful-feynman-i2lr8c` | 2026-11-22 | 0 | 209 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/blissful-feynman-i2lr8c |
| `claude/epic-euler-rnb21k` | 2026-11-22 | 0 | 226 | YASAM-MANASTIRI-GERI-AL: Yaşam Manastırı (life-domain) geri geldi, yalnız Barış Alanı kaldırıldı (47dab278 … |
| `claude/jeton-denetim-visual-o2g7fj` | 2026-11-22 | 0 | 226 | JETON-DENETIM: bütün jeton ve görünüşlerin görsel denetimi (oyunun kendi çizimiyle; yalnız rapor ve betik, … |
| `claude/seruven-ayrim-inceleme-1sfdny` | 2026-11-22 | 0 | 216 | SERUVEN-AYRIM: yeniden doğrulama (b159635e); fork seçeneği (c) ölçümüyle, S10 adımı, satır numarası ve gizl… |
| `claude/vibrant-mayer-pe4gr8` | 2026-11-22 | 0 | 221 | ROZET-CERCEVE-KIRPMA: rozet çerçevesi kemer biçiminde, jetona alfa zarfından en küçük gereken kaydırma/ölçe… |
| `claude/wizardly-cori-mc2dzm` | 2026-11-22 | 0 | 226 | DRAGONBORN-ESKI-JETON-KALDIR: Dragonborn sınıf-genel jetonları oyundan çıktı; mahkûm kıyafeti Keşiş Gariban… |
| `claude/hopeful-wright-it0bwe` | 2026-11-21 | 0 | 264 | SRD-KAPSAM: SRD 5.2.1 kapsam denetimi (salt okuma; 1870 satır, bölüm sayıları ve hiç olmayanlar listesi) |
| `claude/adventure-pre-ui-bundle-i1xsrb` | 2026-11-20 | 0 | 324 | Bırak düğmesi testi: Wild Shape biçimindeki druidin çekmecesinde düğme yok, uzun kılıçlı karakterde var (sa… |
| `claude/bard-druid-paladin-ranger-audit-taakwo` | 2026-11-20 | 0 | 266 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/bard-druid-paladin-ranger-a… |
| `claude/blissful-brown-8pb93i` | 2026-11-20 | 0 | 327 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/confident-heisenberg-7ynvol |
| `claude/bold-sagan-pl52of` | 2026-11-20 | 0 | 301 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/bold-sagan-pl52of |
| `claude/confident-galileo-y8wimh` | 2026-11-20 | 0 | 327 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/confident-heisenberg-7ynvol |
| `claude/confident-heisenberg-7ynvol` | 2026-11-20 | 0 | 291 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/confident-heisenberg-7ynvol |
| `claude/genel-savas-denetim-fixes-j4pn5x` | 2026-11-20 | 0 | 273 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/genel-savas-denetim-fixes-j… |
| `claude/gifted-keller-7q4465` | 2026-11-20 | 0 | 315 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/gifted-keller-7q4465 |
| `claude/loving-brahmagupta-p2uqgo` | 2026-11-20 | 0 | 327 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/confident-heisenberg-7ynvol |
| `claude/nice-newton-1sddok` | 2026-11-20 | 0 | 282 | DD-Kitap2 ek: eşya penceresinde gerçek ikon (dd-gorsel, 449/449), isim plakasına sığdırma (küçülme, etiket … |
| `claude/sharp-ptolemy-795vp8` | 2026-11-20 | 0 | 313 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/sharp-ptolemy-795vp8 |
| `claude/sleepy-newton-udmne7` | 2026-11-20 | 0 | 272 | Tür, feat, geçmiş, silah, zırh ve savaş donanımı denetimi (SRD 5.2.1; salt okunur, yalnız belge) |
| `claude/sweet-babbage-u22cps` | 2026-11-20 | 0 | 327 | Merge branch 'birlesik' of https://github.com/Yavuzakcay/RPG-Battle into claude/confident-heisenberg-7ynvol |
| `claude/u1b-alt-sinif-ucus-5nkqbp` | 2026-11-11 | 0 | 768 | U1b Görev 0: envanter testinde node:fs yerine JSON içe aktarma (typecheck düzeltmesi) |

Not: `claude/birlestir-3` ve `claude/elegant-thompson-os0qhw` bugün (2026-11-29) commit almış; başka bir oturum hâlâ bunlarla
çalışıyorsa silindikten sonra yeniden push edilebilir. İçerikleri birlesik'te olduğu için silmek veri kaybettirmez.

## B: farkı var ama içerik birlesik'te → büyük olasılıkla silinebilir

| Dal | Son commit | birlesik'te olmayan | Son commit mesajı | Kanıt |
|---|---|---|---|---|
| `claude/as1b-creator-lineage-view-kdzlzv` | 2026-11-12 | 1 | AS1b düzeltme: Human kültür adları (Sürgünü eki yok), Sur Dışı Sürgün seçimi, Beyaz/Siyah/Sarı görünüm adları, boş kültür–ten eşlemesi, bonus notu | Aynı görev birlesik'te ayrı commit'lerle yapılmış: `3402b432` "AS1b duzeltmesi: Human kulturleri eksiz …, Sur Disi'nda Surgun secimi", ardından `5973fc35` kültür–ten eşlemesi dolduruldu. birlesik'te `exileCulture`, `data/alt-soy-gorunum.json` `surgun` ve dolu `kulturTen` var. Dalın "kulturTen boş" hâli birlesik'te bilerek aşılmış. |
| `claude/blissful-ptolemy-odj2ve` | 2026-11-27 | 1 | KATALOG-F2-PROSPEKTUS: kadim yaratık açıklamaları bekliyor (canavar kaydı ve PDF depoda yok; …) | Dalın tek commit'i "yazılan açıklama: 0, kayıt yok" raporu. birlesik'te sonradan `c445df06` KATALOG-F2 (20 kayıt + Dungeondex TR/EN açıklamaları), `4ea4da5f`, `2d138d3b`, `ac07309e` geldi; aynı adlı belge birlesik'te gerçek sonuçla yeniden yazılmış. Dalın raporu bayat. |
| `claude/k74-truesight-hallow-r7nc2k` | 2026-11-12 | 3 | Görev K74: DENGE.md ölçümü (klasik 4 senaryo + Bataklık) | K74 birlesik'te ayrı uygulamayla: `1c1717d8` "K74: Truesight motor yollari ve Hallow toplu koruma (kural surumu 75), batiran camur bedeli … (76)", `13c921eb`, `8b0abf8a` (toplu birleşme). birlesik'te `src/battle/k74Surum.ts`, `k74.test.ts`, `src/sim/k74Regresyon.test.ts` ve DENGE.md "Kuyruk K74" bölümü var. Satır eşleşmesi düşük (%3–17) çünkü aynı iş farklı yazılmış; dal paralel ilk sürüm. |
| `claude/sd4-aciklamalar-turkce-jpx1d3` | 2026-11-12 | 1 | SD4: açıklamalar Türkçe, adlar İngilizce; Alignment adları İngilizce | SD4 birlesik'te ayrı commit'le: `c13495c4` "SD4: adlar İngilizce, açıklamalar Türkçe; Alignment İngilizce; sorun metinleri i18n'de" + `d0d5bab0` birleştirme + `1019d4cf` SD4 ad hizalaması. birlesik'te `data/aciklamalar-tr.json`, `src/data/aciklamalarTr.test.ts` var; dalın `src/data/sd4.test.ts`'i birlesik'te yok, onun yerine bu test. |

Ana grup dışı (claude/ değil) ama aynı ölçütle B:

| Dal | Son commit | birlesik'te olmayan | Kanıt |
|---|---|---|---|
| `katalog-ikon` | 2026-11-26 | 1 | `git cherry` "-": yamanın eşdeğeri birlesik'te (`data/katalog-ikon-sayfalar.json` 1067/1086, `KATALOG-IKON-PROMPTLAR.md` 1159/1159 satır birlesik'te). |
| `katalog-ikon-imza` | 2026-11-26 | 2 | İlk commit yukarıdakiyle aynı ("-"). İkincisi (imza-01/02 sayfaları) birlesik'te başka sayfa düzeniyle: imza eşyaları (`robe-of-the-blindspot`, `kaltakkirans-paladin-armor`, `abandoned-phylactery-pendulum`, `champions-crag-harness` …) birlesik'in sayfa listesinde ve `public/esya/` altında ikonlu; birlesik imza-03/04/05'e kadar ilerlemiş (`bb9fd7f8`). |
| `wip/gorev-f`, `wip/gorev-f-ilerleme`, `wip/gorev-f-ilerleme-2` | 2026-10-29 | 1–2 | Görev F (Fighter/Rogue/Ranger) yarım iş stash'leri. Görev F birlesik'te çoktan tamam (CLAUDE.md, `classTraits.ts`); eklenen satırların %76'sı birlesik'te, kalanı sonradan yeniden yazılmış kod. |
| `wip/k75b` | 2026-11-20 | 5 | Eşya ikon hattı ve Dungeondex prospektüs düzeltmesi: `scripts/esya-ikon.mjs`, `esya-ikon-rapor.ts`, `esyaIkon.test.ts`, prospektüs `ozellik.ts` satırlarının %93'ü birlesik'te (`npm run esya-ikon` birlesik'te çalışıyor). Eşleşmeyen satırlar eski Dungeondex kitap kabuğuna (`Book.tsx`, `Dungeondex.tsx`) ait; o ekran birlesik'te DD-Kitap/DD-Kitap2 ile yeniden yapıldı. |

Grup dışı A (fark 0, claude/ değil): `birlesik-toplu` (2026-11-26, 168 geride), `katalog-f2-kadim-yaratiklar` (2026-11-27, 92 geride).

## C: birlesik'te olmayan gerçek iş → silinmesin

| Dal | Son commit | birlesik'te olmayan | Ne var |
|---|---|---|---|
| `claude/practical-fermat-kebxgc` | 2026-11-22 | 2 | CELESTIAL-KESIM aracı: `scripts/celestial-kesim.py` (Celestial jetonlarını güncel ham sayfalardan yeniden kesme sürücüsü: envanter/önizleme/uygula) ve `scripts/cc-kesim.py` seçim ayarları (`SECIM`, `TABAN_DURUM` …); birlesik'te bu dosya ve ayarlar yok, "uygula" adımı da hiç çalışmamış (jeton yazılmadı). |

Ana grup dışı C (ham görsel depoları; `assets-ham/` birlesik'te bilerek yok, bu dallar ham dosyaların tek uzak kopyası olabilir):

| Dal | Son commit | Ham dosya | Ne var |
|---|---|---|---|
| `wip/e1-ham` | 2026-11-06 | 25 | E1 ham efekt sayfaları |
| `wip/e2-ham` | 2026-11-06 | 3 | E2 ham efekt sayfaları |
| `wip/e4-ham` | 2026-11-10 | 9 | E4/E5 ham efekt sayfaları, kaynak ikonları, rozet efekt 13 |
| `wip/glif-ham` | 2026-11-20 | 2 | Glif ham sayfaları (`glif-1.jpg`, `glif-2.jpg`) |
| `wip/karakter-ham` | 2026-11-19 | 364 | Karakter ham sayfaları (Warlock, Sorcerer, 9 sınıf, Dragonborn, Gariban, eksikler, Cleric ID9, Celestial Rogue ID3) |

## A grubu silme komutları (çalıştırılmadı; onaydan sonra)

```powershell
git push origin --delete claude/birlestir-3
git push origin --delete claude/elegant-thompson-os0qhw
git push origin --delete claude/entegrasyon-2026-11-28
git push origin --delete claude/heroic-inspiration-tam-vm44t3
git push origin --delete claude/inspiring-mendel-6qi1sm
git push origin --delete claude/katalog-dex-denge
git push origin --delete claude/dreamy-mendel-dskdls
git push origin --delete claude/esya-ikon-zemin-temizlik
git push origin --delete claude/katalog-f-asama2
git push origin --delete claude/muhur-tasi-prospektus
git push origin --delete claude/beautiful-davinci-ahi7yn
git push origin --delete claude/srd-tamamlama-1-d96cec
git push origin --delete claude/quirky-bell-a9psbw
git push origin --delete claude/quirky-brown-1bcjhj
git push origin --delete claude/blissful-feynman-i2lr8c
git push origin --delete claude/epic-euler-rnb21k
git push origin --delete claude/jeton-denetim-visual-o2g7fj
git push origin --delete claude/seruven-ayrim-inceleme-1sfdny
git push origin --delete claude/vibrant-mayer-pe4gr8
git push origin --delete claude/wizardly-cori-mc2dzm
git push origin --delete claude/hopeful-wright-it0bwe
git push origin --delete claude/adventure-pre-ui-bundle-i1xsrb
git push origin --delete claude/bard-druid-paladin-ranger-audit-taakwo
git push origin --delete claude/blissful-brown-8pb93i
git push origin --delete claude/bold-sagan-pl52of
git push origin --delete claude/confident-galileo-y8wimh
git push origin --delete claude/confident-heisenberg-7ynvol
git push origin --delete claude/genel-savas-denetim-fixes-j4pn5x
git push origin --delete claude/gifted-keller-7q4465
git push origin --delete claude/loving-brahmagupta-p2uqgo
git push origin --delete claude/nice-newton-1sddok
git push origin --delete claude/sharp-ptolemy-795vp8
git push origin --delete claude/sleepy-newton-udmne7
git push origin --delete claude/sweet-babbage-u22cps
git push origin --delete claude/u1b-alt-sinif-ucus-5nkqbp
```

İsteğe bağlı, grup dışı A:

```powershell
git push origin --delete birlesik-toplu
git push origin --delete katalog-f2-kadim-yaratiklar
```
