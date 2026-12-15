# SILINEN-DALLAR: 2026-12-15'te silinmesi onaylanan uzak dallar

Tarih 2026-12-15. Karşılaştırma ucu: `origin/birlesik` = `d7dbad7a`. Kullanıcı 49 uzak dalın silinmesini onayladı. Dal listesi ve gruplar `harita/belgeler/ESKI-DALLAR.md` (2026-12-12) ve aynı günün dal raporundan.

- **Grup 1 (41 dal):** `birlesik`'te olmayan commit'i 0 olan, tamamen birleşmiş dallar. Silinmeleri hiçbir commit'i
  kaybettirmez.
- **Grup 2 (8 dal):** aşılmış eski denemeler. Toplam 13 commit `birlesik`'te yok; aynı işler sonradan başka commit'lerle
  girdi (ayrıntı `ESKI-DALLAR.md`). Bu commit'lere yalnız aşağıdaki SHA'larla ulaşılır; GitHub erişilemeyen commit'leri bir
  süre sonra temizleyebilir, gerekirse geri alma gecikmeden yapılmalı.

Silinmeyenler: `birlesik`, `main`, `jeton-sigdirma` (PR #84), `bumerang-plan` (PR #85), `v2-acik-deniz-park` (Açık Deniz
ertelendi), bütün `wip/*` dalları (ham görseller ve Görev F/K75b denemeleri) ve içeriği yalnız dalda kalan 9 dal
(`yz-denge-a/b/c`, `boss-hedef-parti`, `tas-ejderha-tablo`, `claude/practical-fermat-kebxgc`,
`claude/brave-meitner-yaky4c`, `yz-duzelt`).

## Durum

Bulut oturumundan silme denendi, depo erişim politikası reddetti (HTTP 403): bulut oturumu yalnız kendi çalışma dalına
yazabiliyor. Bu yüzden dallar henüz silinmedi; silme kullanıcının bilgisayarından yapılır. Önce aşağıdaki SHA'ların
uzaktakiyle aynı olduğuna bakılır (`git fetch --prune` sonra `git rev-parse origin/<dal>`), sonra:

```
git push origin --delete v2-harita-mekanik-1 v2-harita-mekanik-2 v2-harita-mekanik-3 v2-harita-mekanik-4 claude/mc6-jeton-1797164410 claude/sharp-brown-frhhzy claude/omega-dren claude/kind-pasteur-n5ps7c claude/magical-hawking-kkup6w claude/wizardly-turing-pck0mx claude/renkli-kadim-denge-2 gem-tam-3 cekirdek-ayrim-envanter icerik-depoya-al delta-yavru-ayna delta-gorsel claude/adoring-ptolemy-gd05wt gem-tam-2 claude/v2-yz-hiz gem-tam-1 claude/v2-harita-b3 claude/kale-dongu-duzelt-circular-bhd9l7 claude/v2-harita-b2 gem-denge arena-seyirci-sira arena-seyirci-duzelt lav-test-sayisi claude/birlestir-3 birlesik-toplu boss-esya-kanca boss-karakter-veri boss-tani claude/affectionate-brown-mwioh0 claude/bilgi-kutusu-kapat-u1ve8q claude/eager-cray-7wnwf8 claude/elegant-thompson-os0qhw claude/great-bardeen-ethdjf claude/modest-dijkstra-ea29oi claude/sakatlik-s4-fixes-togt0h katalog-f2-kadim-yaratiklar claude/renkli-ejderha-denge-d6jd6j gem-egri claude/blissful-ptolemy-odj2ve katalog-ikon-imza katalog-ikon claude/k74-truesight-hallow-r7nc2k claude/sd4-aciklamalar-turkce-jpx1d3 claude/as1b-creator-lineage-view-kdzlzv
git push origin --delete claude/exciting-bell-rdxnot
```

`claude/exciting-bell-rdxnot` bu belgeyi hazırlayan oturumun çalışma dalı; en son silinir.

## Geri alma

Bir dalı geri getirmek için (PowerShell'de de aynı):

```
git push origin <sha>:refs/heads/<dal>
```

Örnek: `git push origin e75deecc49a088471959befaa1eb70829b89740a:refs/heads/claude/renkli-ejderha-denge-d6jd6j`

## Grup 1: tamamen birleşmiş (41 dal)

| Dal | SHA | birlesik'te olmayan commit |
|---|---|---:|
| `v2-harita-mekanik-1` | `cfb420d55a6b15d6061a289bca7786599001f744` | 0 |
| `v2-harita-mekanik-2` | `bf29a4828a5d672809c5fc5c871dcc48d5197f52` | 0 |
| `v2-harita-mekanik-3` | `fffe41991ecac602e855af8876e4ff0edc0ccdad` | 0 |
| `v2-harita-mekanik-4` | `f342fdecfe8d783d36d011366a1129d72e139b4b` | 0 |
| `claude/mc6-jeton-1797164410` | `e29871e24aec12214e980dd70046159f64c1e9bf` | 0 |
| `claude/exciting-bell-rdxnot` | `3359eab3709194c8c302ed58edc1b545f2cd8a0c` | 0 |
| `claude/sharp-brown-frhhzy` | `8249eb0be69945f6ec363696034e3c5950721ca0` | 0 |
| `claude/omega-dren` | `894fe198f13dcb51be573b2812766f1e5d725ff4` | 0 |
| `claude/kind-pasteur-n5ps7c` | `df2ee12f53ab3b40489d333952e3204bb6f508af` | 0 |
| `claude/magical-hawking-kkup6w` | `c5ad21a4a5b0ec651e811138a6d0aafbaf9f80a1` | 0 |
| `claude/wizardly-turing-pck0mx` | `1595d8c7cb34e2bb9a4fe33f0c56d3b01d2d3356` | 0 |
| `claude/renkli-kadim-denge-2` | `a2921df74a9a565224b74fdd6230eecca7d42fd7` | 0 |
| `gem-tam-3` | `8a88d27e48c1005256b50455c29aceae9e722e13` | 0 |
| `cekirdek-ayrim-envanter` | `967fcf3bd2a633ba32998505a15adb3f6f03878d` | 0 |
| `icerik-depoya-al` | `82cef124589472029c837108464bffc2e8d869ec` | 0 |
| `delta-yavru-ayna` | `992621f36aa7739f838bf25c44d9f61769b188ce` | 0 |
| `delta-gorsel` | `49e26c8ecdb3e34be484af3efcf86f2ab40d41b5` | 0 |
| `claude/adoring-ptolemy-gd05wt` | `ea4774e562efdc2df964e8dff7f16f190aeea822` | 0 |
| `gem-tam-2` | `525a5211513dc3e103fe4f39cedd87d8b1bdb5c3` | 0 |
| `claude/v2-yz-hiz` | `e92de549039ae9e8bc5a50c2d2df31f42df2e92d` | 0 |
| `gem-tam-1` | `fa71e3b6f0844a762e587f24c6102708e26edc7d` | 0 |
| `claude/v2-harita-b3` | `7fd69dfc54aac72bf31407a4dbfcf8bd980b8ef1` | 0 |
| `claude/kale-dongu-duzelt-circular-bhd9l7` | `383aa38d6d45068b0ca219fc0be44725932e3b74` | 0 |
| `claude/v2-harita-b2` | `729a966c4c4baa644a937dcccd04203baee139a3` | 0 |
| `gem-denge` | `368d552a031014d78c29d17cb56fe3b9a95e5339` | 0 |
| `arena-seyirci-sira` | `e659e5456c6c9764fba8595a3ca955ecca1243d7` | 0 |
| `arena-seyirci-duzelt` | `a0b17f929344d104e367ccc101b8cf546c55f6d5` | 0 |
| `lav-test-sayisi` | `4da92a270b34d348cfdfb76e066fad83136a0d15` | 0 |
| `claude/birlestir-3` | `57e6ce9a82fcb2a3cef42a27e212ed792329e788` | 0 |
| `birlesik-toplu` | `a50fd8ede2303ac0477706b06ec84f214f121b47` | 0 |
| `boss-esya-kanca` | `702eb2e359c2fd2b88bc6648c212052945a13232` | 0 |
| `boss-karakter-veri` | `7d801a2c978d2e52b79f32973a919730e515a00e` | 0 |
| `boss-tani` | `c25dc7485e6e49974c6a4922fe30ed8d731960e5` | 0 |
| `claude/affectionate-brown-mwioh0` | `b0ad8fb773ce138f79d6f820821a878885e151f8` | 0 |
| `claude/bilgi-kutusu-kapat-u1ve8q` | `2a8740fbbb85a8bba6e592e6521d9804793772bb` | 0 |
| `claude/eager-cray-7wnwf8` | `079662db427b9d777063d1aed2593a3c1457302a` | 0 |
| `claude/elegant-thompson-os0qhw` | `8af010e947a583cd4aaa89a589e88bd71b086b1c` | 0 |
| `claude/great-bardeen-ethdjf` | `fa12310734ea82e7bf85a1c33e397e547307aa12` | 0 |
| `claude/modest-dijkstra-ea29oi` | `4611af8d3281ee48d09c893aa371e309dbdf6439` | 0 |
| `claude/sakatlik-s4-fixes-togt0h` | `37d3429d5a3c4a964dcaf6e484eeb48a66d5f245` | 0 |
| `katalog-f2-kadim-yaratiklar` | `54bf6b30545e72aae8d569396baf6c9d90cbfab2` | 0 |

## Grup 2: aşılmış eski denemeler (8 dal)

| Dal | SHA | birlesik'te olmayan commit |
|---|---|---:|
| `claude/renkli-ejderha-denge-d6jd6j` | `e75deecc49a088471959befaa1eb70829b89740a` | 2 |
| `gem-egri` | `94043e6b023c43188d48e9ddb0b95121c1211e6e` | 2 |
| `claude/blissful-ptolemy-odj2ve` | `f49ae805c34deaace259e29c394824c1a9363fc5` | 1 |
| `katalog-ikon-imza` | `70507f328980601ab2aa66155cf86b01cd484800` | 2 |
| `katalog-ikon` | `39e23e59d68b6cad0fac94f74c6d12e4e549c532` | 1 |
| `claude/k74-truesight-hallow-r7nc2k` | `98d2ebeaefee249dd46b9f89d2888e35bd53bb67` | 3 |
| `claude/sd4-aciklamalar-turkce-jpx1d3` | `aad9cd404bd20a1b2f8eb33139da8fbf79590ea1` | 1 |
| `claude/as1b-creator-lineage-view-kdzlzv` | `4ce4dda744c8351ff247fcd12205c4d6e0447bda` | 1 |
