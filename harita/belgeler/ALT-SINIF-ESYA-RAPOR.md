# Alt sınıf eşyası raporu: silah aileleri, büyü odağı, yadigâr ikonları

Yalnız inceleme. Kod, veri ya da kural sürümü değişmedi. Tarih 2026-12-18.

**Kaynak notu:** SILAH-AILELERI PR 3a/3b bu çalışma ağacında (`harita-gorsel`) yok, `origin/claude/silah-aileleri-3b` dalında
(son commit `779561a0`, 3a `e45e5674`). Aşağıdaki silah ailesi bulguları o dala göre; ana dala birleşince dosya yolları aynı kalır.

## 1. Bugünkü model

### 1.1 Silah aileleri (SILAH-AILELERI 3a/3b, kural sürümü 154)

- Tanım `data/esya-aileleri.json` `silah[]`: 12 aile, sınıf başına bir aile (`sinif`), her biri 7 evre. Wizard ailesi `arcane-staff`
  (taban `quarterstaff`, `buyuSilahi: true`, 1d8 kuvvet INT, 60/120 ft fırlatılır ve döner). Warlock ailesi `pact-blade` (taban
  `rapier`, `uyumKosul: pact-of-the-blade`).
- Üretici `node scripts/esya-aileleri.mjs` (idempotent) her evreyi **ayrı bir eşya kaydı** olarak `data/items-katalog.json`'a yazar:
  kimlik `<aile>-l<evre>` (`arcane-staff-l1` "Apprentice's Staff" … `arcane-staff-l7` "Staff of the First Word" / "İlk Söz Asası").
  Kayıtta `aile`, `evre`, `uyumSinif: ["wizard"]`, `bonus.weapon` (L2–4 +1, L5–6 +2, L7 +3), `katalog.nadirlik` (L7 `efsanevi`).
  Aynı üretici `data/esya-silah-bagi.json` (eşya → taban silah), `data/yuva-kurallari.json` `konak.aile`, dükkân satırları (L1–L6;
  L7 dükkânda yok) ve `data/esya-ikonsuz-izin.json` grubu `silah-aileleri-154`'ü yazar.
- Karakterde aile eşyası düz bir eşya adıdır (`itemNames`). Evre yükseltmek = eski evrenin adını yenisiyle değiştirmek. Element taşı
  yuvası evreye değil **aileye** bağlıdır (`yuvalar[aile]`; kademe `evreler[].yuva` 0/0/1/1/2/2/3), bu yüzden taşlar evre değişince
  yerinde kalır.
- Kilit: `src/rules/stats.ts` `classLockMet` (yalnız `uyumSinif` + `uyumKosul`; **alt sınıf kilidi yok**), oluşturucu sorunları
  `src/rules/builder.ts` (`itemClassLock`, `familyDup`: bir aileden tek eşya, `familySameWeapon`: bir silaha tek aile eşyası).
- Savaş: `src/battle/create.ts` `withSockets` (taş eki, büyü silahında hasar türü `forceType`), ilkeller `silahOzelligi` /
  `silahFirlat` / `bumerang` paket yolundan.
- İkon: aile eşyalarının hiçbirinin ikonu yok (izin listesinde). Kesim yolu `harita/belgeler/SILAH-AILELERI-KESIM.md`:
  `data/katalog-ikon-sayfalar.json` → `npm run esya-ikon` → `public/esya/<kimlik>.webp`.

### 1.2 Büyü odağı (arcane focus, holy symbol, druidic focus, wand)

- `data/items-srd.json` `arcane-focus`, `holy-symbol`, `druidic-focus`, `component-pouch`: hepsi `offCombat` ("oyun büyülerin malzeme
  bileşenini izlemez, bu yüzden savaşta ayrı etkisi yok"). Odak savaşta hiçbir şey yapmaz, envanterde ad olarak durur.
- Biçim varyantları (`arcane-focus/wand`, `/staff`, `/orb`, `/rod`, `/crystal`; `holy-symbol/amulet`, `/emblem`…) yalnız ikon kesim
  sayfasında (`data/esya-ikon-sayfalar.json`) var; kesimde tek kayda katlanır (`public/esya/arcane-focus.webp`). Ayrı eşya kaydı değiller.
- SRD'nin `wand-of-*` eşyaları (13) ayrı büyülü eşyalardır (yüklü, uyumlu), odakla ilgisi yok.
- `arcane-staff` metninde "büyü odağı" geçer ama bu yalnız metin; odak denetimi olmadığı için mekaniği yok.

### 1.3 "Yadigâr" adı çakışması

- Kodda `yadigar` zaten **nadirlik** adı: `src/data/types.ts` `nadirlik: … | 'yadigar'` (SRD "Artifact"), `src/rules/itemCategory.ts`
  görünümde Efsanevi kademesi, `data/yuva-kurallari.json`. Bugün yalnız Hex'in Paladin Zırhı bu nadirlikte.
- Alt sınıfın asıl eşyası ("evresiz tek örnek") kavramı kodda **yok**. Yeni alan adı nadirlikle karışmamalı (öneri: `altSinifEsyasi`
  ya da `imzaEsya`; dosya adında `yadigar` kalabilir ama tip alanında değil).
- En yakın mevcut kavram **alt sınıf kapısı** (`data/alt-sinif-kapilari.json`, ALT-SINIF-KAPI-2): 121 kapının 63'ü eşya kapısı;
  Serüven envanterinde `kapi:<altSinif>` anahtarı, geçişte harcanır (`src/journey/seruven.ts` `openSubclassGates`). Kapı eşyalarının
  adları kontrol sayfalarındaki yadigâr çizimleriyle çoğunlukla örtüşmüyor (ör. Paradoks kapısı "Geri İşleyen Kum Saati", Evocation
  "Kavrulmuş Ders Kitabı"). Kapı eşyası ikonsuz ve harcanır; yadigâr kalıcı olacaksa ikisi ayrı kayıt olmalı.

## 2. Sorular

### (a) Alt sınıf seçilince jenerik Wizard asası alt sınıfın 7. evre asasına dönüşebilir mi?

**Kısa yanıt:** mevcut altyapıyla **yalnız görünüm olarak** küçük bir değişiklikle olur; **ayrı mekanikle** (alt sınıfa özgü güç)
olması yeni alan ve kural sürümü ister.

Bugün `arcane-staff-l7` tek kayıt ve bütün Wizard'lar için aynı; alt sınıf hiçbir yerde okunmuyor. İki yol:

**Yol 1: görünüm varyantı (önerilen ilk adım; kural sürümü yok, kayda girmez).**
- `data/esya-gorsel-varyant.json` + `src/app/itemVariant.ts` zaten eşya başına görsel varyant tutuyor (`varsayilan`, `varyantlar`,
  boss yenilince kuralı; Dungeondex'te seçici). Buna alt sınıf kuralı eklenir: `arcane-staff-l7` için `altSinif: { evoker: "esya/
  arcane-staff-l7--evoker.webp", … }`, yoksa varsayılan (genel L7 ikonu).
- Değişecek dosyalar:
  - `data/esya-gorsel-varyant.json`: `arcane-staff-l7` kaydı, 15 alt sınıf varyantı.
  - `src/app/itemVariant.ts`: `VariantDef` içine `altSinif?: Record<string, string>` ve `currentVariant(id, defeated, subclassId?)`.
  - Görünen yerler: Dungeondex vitrini (`src/screens/Dungeondex.tsx` `Vitrine` / `VariantVitrine`), oluşturucunun donanım ve yuva
    panelleri (`src/screens/builder/Equipment.tsx`, `Sockets.tsx`), ileride karakter envanteri. Hepsi karakterin `subclassId`'sini
    zaten biliyor.
  - İkon üretimi: `scripts/alt-sinif-kontrol.py`'nin kestiği "Asa (7. evre)" hücreleri `public/esya/arcane-staff-l7--<alt sınıf>.webp`
    (+ `kucuk/`) olarak yazılmalı. En temiz yer `data/silah-govde-ikon-esleme.json` `silah` bölümü: dosyanın notunda "ileride silah
    ikonları için ayrıldı (boş)" yazıyor; `scripts/altsinif-govde-ikon.py` gövdedeki gibi `data/govde-ikon.json` benzeri bir çıktı
    üretebilir. Gövde ikonları için aynı kalıp hazır (`src/ui/govdeIkon.ts`: alt sınıfın kendi L6/L7'si, yoksa sınıfın genel ikonu).
  - Testler: `src/dungeondex/esyaIkon.test.ts` katalog dışı dosyaları oyun kaydına eşler; `--<varyant>` son eki mevcut kural
    (`kaltakkirans-paladin-armor--hasarli.webp` örneği) olduğu için yeni dosyalar bu kalıba girer.
- Sonuç: L1–L6 genel asa, L7'ye geçince karakterin alt sınıfının asası görünür. Alt sınıf sonradan seçilirse (Serüven kapısı) görünüm
  kendiliğinden değişir; eşya kaydı ve kayıt dosyası aynı kalır.

**Yol 2: alt sınıfa özgü eşya kaydı (mekanik farkı varsa).**
- `scripts/esya-aileleri.mjs` L7'yi alt sınıf başına ayrı kayıt olarak üretir (`arcane-staff-l7-<alt sınıf>`), kayıtta yeni alan
  `uyumAltSinif: ["evoker"]`.
- Değişecek dosyalar: `data/esya-aileleri.json` (aileye `altSinifL7` listesi: ad TR/EN, varsa güç), `scripts/esya-aileleri.mjs`,
  `src/data/types.ts` (`Item.uyumAltSinif`), `src/rules/stats.ts` `classLockMet` (alt sınıf denetimi; çoklu sınıfta o sınıfın alt
  sınıfı), `src/rules/builder.ts` sorun metni + `src/i18n/strings.ts` / `strings.en.ts`, `src/rules/issueText.ts`,
  `data/esya-ikonsuz-izin.json`, `data/dungeondex-gorsel-esleme.json` (`npm run dd-gorsel`), test sayıları (`src/data/data.test.ts`
  eşya sayısı, `src/dungeondex/gorselEsleme.test.ts`).
- Kilit davranışı değişeceği için (yanlış alt sınıfta eşya etkisiz) yeni kural sürümü gerekir (154'ün üstü), 154 ve altı kayıtta alan
  yok sayılır. Alt sınıf değişince eşya etkisizleşir; L7 dükkânda yok; ganimet olarak nereden geleceği bu yolda alt sınıfa göre
  seçilmeli (`data/bosslar-muhur.json` `ganimetEk` bugün aile eşyası değil, İlkel Element Taşı veriyor).
- Mekanik fark yoksa bu yol gereksiz yük getirir; görünüm için Yol 1 yeterli.

### (b) Paradoks'a hem asa hem wand verilebilir mi; wand envanterde nasıl durmalı?

- **Asa olarak `arcane-staff` olmaz:** `uyumSinif: ["wizard"]`; Warlock'ta `classLockMet` başarısız, eşya etkisiz ve uyum yuvası
  tutmaz. Warlock'un kendi ailesi `pact-blade` (Rapier, Pact of the Blade şartlı). Ayrıca `familyDup` bir aileden tek eşyaya izin verir;
  farklı ailelerden iki eşya serbest (asa + kılıç), ama Warlock'a asa ailesi açmak `uyumSinif`'e `warlock` eklemek demektir ki bütün
  Warlock'lar için açılır.
- **Önerilen düzen (mekaniksiz, görünüm + envanter):**
  - **Asa = Paradoks'un yadigârı** (alt sınıfın asıl eşyası, evresiz tek örnek): yeni bir eşya kaydı, `offCombat` ya da yalnız hikâye
    etiketli (Göstermelik özellik yok kuralı: savaş etkisi yoksa "savaş dışı" etiketi şart, `src/data/gostermelikYok.test.ts`).
  - **Wand = büyü odağı:** SRD'de Warlock büyü odağı olarak Arcane Focus kullanır; `arcane-focus` zaten `offCombat`. Wand ayrı mekaniksiz
    bir odak varyantı olarak durmalı: ya `arcane-focus` kaydının görsel varyantı (`data/esya-gorsel-varyant.json`, Yol 1 ile aynı
    mekanizma; anahtar `paradoks`), ya da `arcane-focus` ile aynı `offCombat` notunu taşıyan ayrı kayıt (`paradoks-wand`; SRD kaydı
    yok, `ozgun`). Odak denetimi olmadığı için ikisi arasında oyun farkı yok; ayrı kayıt envanterde iki satır, varyant tek satır verir.
  - Odak etkisi istenirse (ör. "wand tutarken +1 büyü saldırısı") bu katalog güç ilkeli (`buyuGucu`, YAKINDA-SIFIR 136) ile yazılır ve
    kural sürümü ister; o zaman `uyumAltSinif` (Yol 2'deki alan) da gerekir.
- **Dikkat:** SRD `wand-of-*` eşyaları (Wand of Fear, Wand of Web…) yüklü büyülü eşyalar; Paradoks wand'ı bunlardan biri değilse
  onlardan bağımsız kalmalı, ad çakışması olmasın ("Wand" yerine TR adla).

### (c) Yadigâr ikonlarının bağlama noktası neresi?

- **Bugün bağlanmış değil.** Yadigâr için ne eşya kaydı ne ikon yolu var. Kesilen görseller yalnız kontrol sayfalarında
  (`harita/belgeler/ALT-SINIF-KONTROL/<sınıf>.jpg`); eşleme `harita/belgeler/ALT-SINIF-KONTROL/yadigar-esleme.json`.
- **Eşya kaydı açılırsa** (yadigâr = katalog eşyası): ikon zinciri eşyalarınkiyle aynı:
  `data/katalog-ikon-sayfalar.json` (sayfa + hücre → kimlik) → `npm run esya-ikon` → `public/esya/<kimlik>.webp` + `kucuk/` →
  `npm run dd-gorsel` → `data/dungeondex-gorsel-esleme.json` (galeri ve Dungeondex vitrini buradan okur). Kusur taraması
  `node scripts/katalog-ikon-kusur.mjs`. Bu yol ham sayfa ızgarasını kendi bulur; yeşil sayfalarda çalışır, pembe zeminli Paladin
  yüzük sayfası için köşeden zemin seçimi var (macenta ailesi), ama `#FF69B4` ayrıca denenmeli.
- **Eşya kaydı açılmazsa** (yadigâr = alt sınıfın görseli): gövde ikonlarının kalıbı birebir uyar:
  `data/silah-govde-ikon-esleme.json` (ham sayfa düzeni; `silah` bölümü boş ve bunun için ayrılmış) → `scripts/altsinif-govde-ikon.py`
  → `public/esya/<klasör>/` + `data/<x>-ikon.json` → `src/ui/govdeIkon.ts` benzeri çözücü → Dungeondex alt sınıf kartı
  (`src/ui/GovdeIkonlari.tsx`, bugün L6/L7 zırhı çiziyor). Alt sınıf kartına "Yadigâr" bölümü eklenir.
- `scripts/alt-sinif-kontrol.py` yalnız denetim betiği; çıktısı oyuna girmez. Eşleme JSON'u (`yadigar-esleme.json`) iki yola da kaynak
  olabilir: hücre → alt sınıf kimliği bilgisi kesin hâlde orada (0 tahmin).

## 3. Önerilen sıra

1. Yadigârı **alt sınıf görseli** olarak bağla (Yol c-2): kural sürümü yok, kayıt yok, Dungeondex alt sınıf kartında görünür.
   Wizard 7. evre asaları da aynı veride (`silah` bölümü).
2. `arcane-staff-l7` için alt sınıf görsel varyantı (Yol a-1); Paradoks wand'ı `arcane-focus` varyantı.
3. Yadigârlara oyun etkisi istenirse ayrı görev: `uyumAltSinif` alanı + yeni kural sürümü (Yol a-2), alt sınıf kapısıyla ilişkisi
   (kapı eşyası = yadigâr mı) kullanıcı kararı.

## 4. Kullanıcı kararı gereken noktalar

- Yadigâr savaşta bir şey yapacak mı (yalnız görünüm mü, katalog eşyası mı)?
- Alt sınıf kapısının eşyası (`data/alt-sinif-kapilari.json`) yadigârla aynı nesne mi? Bugün adlar farklı ve kapı eşyası harcanıyor.
- Paradoks'un asası yadigâr, wand'ı odak mı; yoksa tersi mi?
- `yadigar` adı nadirlik adıyla çakışıyor: tipte başka alan adı kullanılmalı.
