# Alt sınıf kapısı: altyapı denetimi (ALT-SINIF-KAPI-DENETIM)

Salt okuma, 2026-12-05, `birlesik` @ `eca37e68`. Kod, veri ve test değişmedi; bu belge tek çıktı. Test, build,
`check:harita` ve `check:ses` çalıştırılmadı (kullanıcı kararı 2026-11-30). Bulutta yerel `icerik/` yok: paket alt sınıf
kimlikleri ve "çalışmıyor/planlı" sayıları doğrudan okunamadı; vekil olarak `data/<sınıf>-jeton.json` `altSiniflar`
anahtarları ve fikstür `src/rules/fixtures/srd-alt-siniflar.json` kullanıldı. Satır numaraları bu sürümden.

**Kullanıcı kararı (görevden):** Serüven'de alt sınıf zorunlu değil; alt sınıfa geçiş bir eşya (parşömen, kalıntı) ya da
mentorla, kabul edilirse kalıcı. Çoklu sınıftaki "ayna parçası" gibi işlemeli. 121 alt sınıfın her birinin ayrı kapısı olacak.

## Özet (10 satır)

1. Motor alt sınıfsız karakteri zaten oynatır (savaş, türetme, dinlenme, kaynak); kırılan yer **zorunluluk katmanı**.
2. Karakterlerim'de 3+ seviye alt sınıfsız karakter **geçersiz**: kayıt sorunu, Game Master ve oda listesinden düşer, her açılışta varsayılan alt sınıf **kendiliğinden atanır**.
3. Serüven'de alt sınıfsız üye bugün de yaşar (başlangıç ve seviye atlama denetlemez), ama "Seçimler" ekranı onu "bekleyen" sayar ve `set_choices` alt sınıfı **kapısız, bedava** ekletir.
4. Jeton: 3+ seviyede alt sınıfsız karakter Gariban'dan **sınıf-genel jetona** düşer (Dragonborn hariç); tasarım kararı gerekir.
5. "Ayna parçası" mekanizması **yok**: `yanSinifAcik()` sabit `false` döndüren bir taslak. Örnek alınacak hazır kapı kodu yok.
6. Kalıcı geçiş için **yeni bir Serüven komutu/olayı** gerekir; `set_choices` alt sınıf eklemeyi sayıya bile saymıyor, kapıyı taşıyamaz.
7. Eşya yolu: Serüven envanteri parti düzeyinde `items: string[]` (eşya kimlikleri) + `flags`; kapı eşyası için ayrı veri dosyası yeterli, `Item` şemasına dokunmak gerekmez.
8. Mentor yolu: yerleşim düğümünde `npc` işlevi var ama içi boş (yer tutucu); görev (`quest_take/claim`) yapısı mentorun ödül kolu olabilir.
9. Sayım: depoda görünen **120** (108 paket + 12 bizim); "121" jeton tablolarındaki kimlik sayısıdır ve 121. kimlik kaldırılmış `baris-alani`. "13 bizim" depoda yok (12: 11 imza + Karadul).
10. Kural sürümü gerekmez (savaş zaten sayfadan kurulur); Serüven olay biçimi yeni olay ekler, Serüven kayıt dosyası sürümsüz (`JOURNEY_VERSION` 2) kalabilir.

### Karar tablosu

| Konu | Durum | Not |
|---|---|---|
| Motorun alt sınıfsız karakteri oynatması | **hazır** | `gainedFeatures` alt sınıfsız boş döner, test var |
| Kaynak/slot yeniden hesabı (alt sınıf kazanınca) | **hazır** | `currentStatus` yeni kaynağı dolu getirir (K10) |
| Karakterlerim'de zorunluluğu kaldırmak | küçük ek | 1 koşul + göç kapısı + 3 test; ama kapsam kararı gerekir (bkz. S1) |
| Serüven'de zorunluluğu kaldırmak | küçük ek | `pendingChoices` ve Builder `choices` kipi |
| `set_choices`'ın alt sınıfı bedava eklemesini kapatmak | küçük ek | `setChoices` içinde tek red |
| Alt sınıfsız 3+ jetonu (Gariban sürsün mü) | küçük ek | `garibanTokenFile` seviye koşulu; görsel karar |
| Geçiş komutu/olayı (`alt_sinif_gec`) | küçük ek | Serüven komut/olay/reducer + test |
| Kapı verisi (120 kayıt) + doğrulama testi | **büyük ek** (içerik) | Şema küçük; 120 kapının tasarımı içerik işi |
| Teklif sahnesi / mentor diyalogu | **büyük ek** | Sahne katmanı yok (`SAHNE-ON-INCELEME.md`) |
| Ayna parçası (MC) ile ortak kapı | küçük ek (ortak çekirdek) | Ayna bugün yok; ikisi aynı "kapı" çekirdeğini paylaşabilir |

---

## S1. Alt sınıfsız karakter bugün geçerli mi? Zorunluluk nerede, kaldırmak neyi kırar?

### Bulgular

**Motor (hazır).**
- `src/rules/classFeatures.ts:43-71` `gainedFeatures`: `findSubclass(classId, undefined)` boş; alt sınıf özellikleri hiç
  eklenmez (`:59-60`). Etkin seviye `max(f.level, subclassLevel)` (`:62`) yalnız alt sınıf varsa işler.
- `src/rules/subclass.test.ts:13-21` alt sınıfsız Barbarian 3'ün savaşçısını kurar (`combatantFromSheet`, `frenzy`
  yok): savaş girişi alt sınıfsız çalışıyor ve testli.
- `src/rules/characterRest.ts:147-160` `currentStatus`: sonradan eklenen kaynak (alt sınıf kaynağı) yoksa dolu gelir.
- Hizalanma: `src/rules/alignment.ts:108` `startContributions` `subclassId?` isteğe bağlı; tabloda olmayan alt sınıf 0
  katkı (DECISIONS.md :1287).

**Karakterlerim / oluşturucu (zorunlu).**
- `src/rules/builder.ts:485`: tek sınıflı, `needsSubclass` ve alt sınıf boşsa `subclassNeeded` sorunu.
  `:549-553` `needsSubclass`: seviye ≥ `subclassLevel` ve sınıfın listesi boş değilse.
- Çoklu sınıf: `src/rules/mcImpl.ts:343` her sınıf için `mcSubclass` sorunu.
- Sorunlu karakter **savaşa giremez**: `src/screens/GmScreen.tsx:112` ve `src/screens/OdaScreens.tsx:235`
  `characterProblems(c).length === 0` süzgeci. Kart "eksik" gösterir (`src/screens/Screens.tsx:194`).
- **Kendiliğinden atama:** `src/App.tsx:191-196` her açılışta (sınıf verisi yüklenince) `migrateSubclasses`;
  `src/rules/builder.ts:559-569` 3+ seviyede alt sınıfsız her karaktere `defaultSubclass` (`data/alt-sinif-gorunum.json`
  `varsayilan`, `src/rules/subclasses.ts:73-76`) yazar, bildirim `strings.ts:23` "SRD alt sınıfı atandı".
  `icerik/` yoksa (mobil) varsayılan bulunmaz, atama olmaz (`subclasses.ts:75`) — yani bu davranış platforma göre değişiyor.
- Sihirbaz önerisi: `src/screens/builderDefaults.ts:199-205` `withClassChoices` ve `:405-417`
  `recommendedSubclassId`/`pickSubclass` alt sınıf boşsa öneri yazar ("İleri"de eksik kalmasın diye).
- Seçici: `src/screens/Builder.tsx:823-834` boş seçenek (`T.subclassNone`) zaten var; alt sınıfsız seçim teknik olarak
  yapılabiliyor, yalnız sorun listesine düşüyor.

**Serüven (yarı serbest).**
- `src/journey/seruven.ts:268-284` `start`: sayfa sorunu denetlemez; `src/screens/SeruvenScreen.tsx:166` yalnız
  `statusBlock` (ölü vb.) süzer. Karakterlerim'den gelen 3+ karakter göç yüzünden zaten alt sınıflıdır.
- `level_up` (`seruven.ts:347-362`) ve reducer `seruven_leveled` (`:497`, `leveledSheet` `:1013-1021`) alt sınıf atamaz.
- `src/rules/levelChoices.ts:122-125` `pendingChoices`: alt sınıfsız 3+ üye için `'subclassId'` "bekleyen";
  `SeruvenScreen.tsx:456-457` düğmeyi `cta` yapar.
- `src/screens/Builder.tsx:196-198` `choices` kipinde (Serüven) alt sınıf sorunu açılışta da olsa **istenir**
  ("Serüven'de otomatik atanmaz", B95).
- Serüven savaşı sayfadan kurulur, `characterProblems` süzgeci yok: alt sınıfsız üye Serüven savaşına girer.

**Jeton (karar gerekir).**
- `src/battle/avatar.ts:176-180` `garibanTokenFile` yalnız `level < 3`; `:217-219` 3+ seviyede alt sınıf yoksa
  `subclassTokenFile` undefined (`:157`) → **sınıf-genel jeton** (`characterTokenFile`), Dragonborn'da Gariban
  (`retiredBaseFile` `:188-189`, `data/jeton-genel.json`). Kırılmaz ama "kapıyı geçmemiş kahraman" görsel olarak
  sınıf-genel kıyafete atlar.
- Kanat: `avatar.ts:234-235` `hasSubclassWing(undefined)` false, sorun yok.

**Dungeondex:** karakterin alt sınıfına bakmaz; alt sınıf vitrini veri kaydından (CLAUDE.md DD/DEX). Etkilenmez.

### Zorunluluğu kaldırmak neyi kırar

| Değişiklik | Dosya:satır | Kırılan test / davranış |
|---|---|---|
| `subclassNeeded` sorununu kaldırmak (ya da kipe bağlamak) | `builder.ts:485`, `mcImpl.ts:343` | `src/rules/subclass.test.ts:23-29` ("3. seviye ve üstünde alt sınıf zorunlu"); `src/screens/mc5.test.tsx` MC sorunları (doğrulanmadı) |
| Göçü durdurmak | `App.tsx:196`, `builder.ts:559-569` | `subclass.test.ts:30-41`, `src/rules/altSinifYonlendirme.test.ts:32`, `src/screens/birlikJeton.test.tsx:98` |
| `pendingChoices`'tan `subclassId`'yi çıkarmak | `levelChoices.ts:122-125` | `src/rules/levelChoices.test.ts:158-171` (bekleyen alt sınıf ve `set_choices` ile seçim) |
| `set_choices` alt sınıfı reddetmek | `seruven.ts:984-998` | `levelChoices.test.ts:164-171` |
| Builder `choices` kipi `subNeed` | `Builder.tsx:196-198` | arayüz testi (B95 ekran testleri; doğrulanmadı) |
| Öneri (`withClassChoices`) alt sınıf yazmasın | `builderDefaults.ts:199-205` | Hızlı kur / SD3 öneri testleri (doğrulanmadı) |

**Kapsam önerisi:** kararı yalnız Serüven'e uygula, Karakterlerim serbest kalsın. Bu, çoklu sınıf planındaki ayrımla
aynı (`MULTICLASS-PLAN.md:14-15` K2/K3: "Karakterlerim: her zaman açık; Serüven: yalnız aynada"). O zaman
`builder.ts:485`, göç ve Game Master süzgeci **olduğu gibi kalır**; değişiklik Serüven katmanında (`pendingChoices`,
`set_choices`, `choices` kipi, jeton). Karakterlerim'de de alt sınıfsız 3+ istenirse ayrı karar: o zaman sorun yerine
uyarı, göç kaldırılır, GM süzgecinden düşmez.

---

## S2. `defaultSubclass` (eski kayıt ataması) yeni modelle çelişir mi?

- Atama yalnız **Karakterlerim** listesine uygulanır (`App.tsx:196`); Serüven partisi (`SeruvenState.party`, kayıt
  `src/app/seruvenSave.ts`) göçten geçmez. Serüven'de alt sınıfsız üye bugün de kendiliğinden doldurulmuyor.
- **Çelişki 1 (yalnız global kararda):** Karakterlerim'de alt sınıfsız 3+ izinliyse `migrateSubclasses` her açılışta onu
  geri doldurur ve "atandı" bildirimi verir. Global kararda göç bir kez çalışmış eski kayıtlarla sınırlanmalı (karakter
  kayıt sürümü `CHARACTER_SAVE_VERSION` 4'ten küçük kayıtta çalıştır, yenisinde çalıştırma; `builder.ts:59`).
- **Çelişki 2 (Serüven kapsamında):** sihirbaz önerisi `recommendedSubclassId` (`builderDefaults.ts:405-408`) Serüven
  `choices` kipinde kullanılmamalı; aksi hâlde "Önerilen" etiketi kapıyı atlatır. Bugün `choices` kipinde
  `withClassChoices` çağrılıyor mu doğrulanmadı (Builder `suggest` yalnız yeni karakterde: CLAUDE.md SD3).
- **Çelişki 3 (platform):** varsayılan kimlikler dış pakette; `icerik/` yoksa atama olmuyor (`subclasses.ts:75`).
  Aynı eski kayıt masaüstünde alt sınıflı, mobilde alt sınıfsız açılıyor. Yeni modelde bu fark zararsızlaşır.

**Önerilen geçiş (görevdeki öneriyle uyumlu):** eski kayıt aynen (atanmış alt sınıf kalır, geri alınmaz);
Serüven'e yeni başlayan karakter alt sınıf seviyesine alt sınıfsız varır; Serüven'e 3+ alt sınıflı giren karakter
alt sınıfını korur (kapı zaten "geçilmiş" sayılır). İsteğe bağlı Serüven anahtarı `altSinifKapisi` (varsayılan açık)
ile eski Serüven kayıtları eski akışta (bekleyen seçim + `set_choices`) bırakılabilir.

---

## S3. "Alt sınıfa geçiş" tek komut/olay olarak nasıl modellenir? `set_choices` yeter mi?

### `set_choices` yetmez

- `src/rules/levelChoices.ts:57-70` `changeCounts`: alt sınıf yalnız **dolu → farklı** olunca 1 sayılır (`:68`); boştan
  doluya geçiş 0'dır, yani pencere/sayı denetimine hiç takılmaz. `data/secim-degisim.json` `_not`: "Alt sınıf … yalnız
  eklenir". Sonuç: bugün herhangi bir anda, kapısız, bedelsiz alt sınıf eklenebilir (`seruven.ts:984-998`).
- Komut yalnız sayfa yaması taşır; eşya harcamak, bayrak yazmak, kapı kimliği ve konum koşulu için alan yok.
- `CHOICE_FIELDS` (`levelChoices.ts:21-22`) `classes`'ı içermez: çoklu sınıflı üyenin ikinci/üçüncü sınıfının alt sınıfı
  (`ClassEntry.subclassId`, `src/rules/stats.ts:120-124`) bu yolla hiç seçilemiyor; `pendingChoices` de yalnız ilk
  sınıfa ve **toplam** seviyeye bakıyor (`levelChoices.ts:124-125`) — MC'de bekleyen alt sınıf yanlış/eksik çıkar.

### Önerilen model (yeni komut + olay)

```ts
// SeruvenCommand
| { type: 'alt_sinif_gec'; memberId: string; kapi: string; /** MC: hangi sınıfın alt sınıfı (yoksa üyenin ilk sınıfı). */ classId?: string }
// SeruvenEvent (sayfa yaması olayın içinde: replay veri değişse de aynı sonucu verir)
| { type: 'seruven_alt_sinif'; memberId: string; kapi: string; classId: string; subclassId: string;
    patch: Partial<CharacterSheet>; harcanan?: string; bayrak?: string }
```

- **Doğrulama (`executeSeruven`):** kapı veride var; üye canlı; üyenin o sınıfta seviyesi ≥ `subclassLevel`; o sınıfta
  alt sınıf **boş** (geri alma/değiştirme yok); `genderVisible` (`subclasses.ts:28-30`); konum koşulu (sayfa/düğüm ya
  da yerleşim); eşya kapısında `state.items` eşyayı içerir; mentor kapısında görev/bayrak koşulu; kapının ek koşulu.
- **Reducer:** üyenin sayfasına `patch` (tek sınıfta `subclassId`; MC'de `classes[i].subclassId` + `syncClassFields`),
  `items`'tan bir adet düş (`seruven_shop` `remove` kalıbı `seruven.ts:502-505`), `flags`'e bayrak.
- **Yeniden hesap:** kalıcı veri yalnız `subclassId`; türetme (`deriveStats`, `classKit`, `gainedFeatures`) her seferinde
  sayfadan. Durum (`CharacterStatus`) `currentStatus` ile tamamlanır: yeni kaynak dolu gelir (`characterRest.ts:156-158`).
  Alt sınıfın getirdiği yeni **seçim** gerekleri (her zaman hazır büyüler kendiliğinden; `ekBeceriler`; `spellbookBonus`,
  Karadul `replaces` ile Wild Shape biçimlerinin düşmesi) geçişten sonra `pendingChoices` ile istenir; bu, geçişin
  ardından bir kez açılan seçim penceresi olarak `choiceUse`'a yazılabilir (yeni pencere türü `kapi`).
- **Geri alma yok:** `set_choices` alt sınıf alanını kapı açıkken hiç kabul etmemeli (dolu → farklı zaten pencereye
  bağlı, boş → dolu da reddedilmeli). Karadul gibi `replaces` taşıyan alt sınıfta uyarı metni zaten var
  (`Builder.tsx` `karadulSwapText`).

---

## S4. Kapı verisi: şema ve doğrulama testi

### Sayım ve kimlik kaynağı

- Görünen alt sınıf: `visibleSubclasses` = `classData.subclasses` (imza 11 + Karadul, `src/data/index.ts:180`) + dış
  paket (`setExternalSubclasses`) − `kaldirilan` (`subclasses.ts:57-66`). `data/subclasses.json` boş.
- Depo içi kimlik listesi: 12 sınıfın `data/<sınıf>-jeton.json` `altSiniflar` anahtarları toplamı **121** =
  108 paket + 12 bizim + `baris-alani` (kaldırılmış, `eskiKimlik` → `imza_birlik`, `data/alt-sinif-gorunum.json`).
  Sınıf başına: barbarian 9, bard 9, cleric 9, druid 8, fighter 11, monk 11, paladin 10, ranger 9, rogue 10, sorcerer 9,
  warlock 11, wizard 15. `src/content/as2.test.ts` beklenen dağılım (paket + bizim) bununla uyumlu.
- **Karar:** kapı listesi 120 görünen alt sınıfa mı, 121'e (Barış Alanı dahil) mı yazılacak? Öneri: 120;
  `baris-alani` eski kimlik olduğu için kapısı `imza_birlik`'inkidir. Görevdeki "13 bizim" depoda karşılıksız
  (12 bizim); 13. bir alt sınıf planlanıyorsa önce veriye girmeli.

### Şema önerisi (`data/alt-sinif-kapilari.json`)

```json
{
  "_not": "ALT-SINIF-KAPI: Serüven'de alt sınıfa geçiş kapıları. Kimlik = alt sınıf kimliği (eskiKimlik değil).",
  "surum": 1,
  "kapilar": [
    {
      "altSinif": "evoker",
      "sinif": "wizard",
      "tur": "esya",
      "ad": { "tr": "Alev Mektebi'nin parşömeni", "en": "Scroll of the Flame School" },
      "esya": "kapi-evoker-parsomen",
      "bulunur": [{ "page": "col", "node": "vaha" }],
      "kosul": { "bayrak": null, "gorev": null, "sinifSeviye": 3 },
      "harcanir": true,
      "notlar": "Yer tutucu."
    },
    {
      "altSinif": "imza_birlik",
      "sinif": "cleric",
      "tur": "mentor",
      "ad": { "tr": "Birlik rahibesi (yer tutucu)", "en": "Sister of Unity (placeholder)" },
      "mentor": { "yerlesim": "beyaz-sehir", "bina": "tapinak" },
      "kosul": { "gorev": "kayip-kervan", "bayrak": null, "altin": 0 },
      "harcanir": false,
      "notlar": ""
    }
  ],
  "esyalar": [
    { "id": "kapi-evoker-parsomen", "tr": "Alev Mektebi'nin parşömeni", "en": "Scroll of the Flame School", "kapi": "evoker" }
  ]
}
```

Alanlar: `tur` `esya | mentor` (ileride `ayna` aynı şemaya: MC ayna parçası, `altSinif` yerine `sinif`);
`bulunur` eşyanın düştüğü düğümler (düğüm ödülü `reward.items` `seruven.ts:336` ile verilebilir) ya da dükkân;
`mentor` yerleşim + bina (`data/sehir-gorunum.json` düğüm kimliği) ya da Serüven düğümü; `kosul` görev durumu
(`SeruvenState.quests`), bayrak (`flags`), sınıf seviyesi, isteğe bağlı altın.

Kapı eşyaları SRD eşyası değildir: `data/items.json`'a ve `srdIds` kimlik kuralına (`src/data/srdIds.test.ts`) girmemeli,
yoksa SRD karşılıksız kayıt reddedilir. Serüven `items` zaten serbest kimlik dizisi (`seruven.ts:85`), ayrı tablo yeter.

### Doğrulama testi (`src/data/altSinifKapilari.test.ts` önerisi)

1. Her kapı kaydında `altSinif`, `sinif`, `tur`, `ad.tr/en` dolu; `tur` ∈ {esya, mentor}; eşya kapısında `esya`,
   mentor kapısında `mentor` var.
2. **Kimlikler gerçek (depo içi):** her `altSinif` jeton tablosunda o `sinif` altında var (121 kimliklik depo listesi,
   yukarıda) ya da `classData.subclasses`'ta; `kaldirilan`/`eskiKimlik` anahtarı kapı almaz.
3. **Tam kapsam (depo içi, her zaman):** 11 imza + Karadul'un her birinin tam bir kapısı var.
4. **Tam kapsam (paket, yerel):** `as2.test.ts` kalıbı (`import.meta.glob('../../icerik/ek-*.json')`, `describe.skipIf(!HAS)`)
   ile 108 paket alt sınıfının her birinin tam bir kapısı var; kapısı olup pakette olmayan kimlik yok.
5. Her `bulunur.page/node` `data/seruven.json`'da, her mentor yerleşimi/binası `data/yerlesim.json` ve
   `data/sehir-gorunum.json`'da; her `kosul.gorev` `data/yerlesim.json` `gorevler`de; her kapı eşyası tek kapıya bağlı.
6. Cinsiyetli alt sınıfta (Karadul, İmparator) kapının adı/notu bunu söyler (yalnız uyarı).

---

## S5. Eşya ve mentor yolunun en küçük ortak noktası; teklif sahnesi gerekir mi?

- **Ortak çekirdek:** saf bir yardımcı `kapiAcik(state, kapi, memberId): { ok } | { neden }` (konum + koşul + eşya varlığı)
  ve tek komut `alt_sinif_gec`. Eşya ile mentor yalnız iki noktada ayrılır: koşulun kaynağı (`items` mı, `quests/flags`
  ve konum mu) ve `harcanir`. MC ayna parçası aynı çekirdeğe üçüncü tür olarak girer; bugün yalnız `yanSinifAcik`
  taslağı var (`seruven.ts:1005` `yanSinifAcik`, sabit `false`, `level_up` `:353-360` çağırır; `MULTICLASS-PLAN.md:24`,
  `:128`, `:154`). İkisini aynı modülde (`src/journey/kapi.ts`) yazmak ayna işini de çözer.
- **Mevcut yapı taşları:**
  - Envanter: `SeruvenState.items: string[]` (`seruven.ts:85`), ekle/düş olayı `seruven_shop` (`:502-505`), düğüm ödülü
    `seruven_visited.items` (`:336`, `:476`), hapiste emanet (`:667-684`; kapı eşyası emanete girer, doğru davranış).
  - Bayrak: `SeruvenState.flags` (`:83`), düğüm `bayrak` ile görünürlük (`:534-535`).
  - Görev: `quest_take/claim` + `quests` (`:641-650`), görev kaydında `npc` adı (`data/yerlesim.json` `gorevler[].npc`):
    mentorun "önce şu işi yap" kolu hazır.
  - Yerleşim hizmetleri: `src/yerlesim/sehirGorunum.ts:13-20` işlev `npc` ve hedef `{ tur: 'npc' }` var ama içi boş
    (yer tutucu); tapınak hizmeti (`hub.tapinak`, `seruven.ts:774`, `:797`, `:817`) mentor için ikinci aday.
- **Teklif sahnesi:** mantık için **gerekmez**: kapı eşyası envanterdeyken üye kartında "Alt sınıfa geç" düğmesi ve
  bir onay penceresi (alt sınıf adı, rol, özellikleri, "N özellik çalışmıyor" `notWorkingCount` `subclasses.ts:50`,
  "Deneysel" `packExperimental` `:48`, "geri alınamaz") yeterli; mentor için `npc` düğümüne aynı pencere. Anlatım/diyalog
  isteniyorsa sahne katmanı gerekir, o yok (`SAHNE-ON-INCELEME.md`, ilk dilim önerisi). Görevin andığı
  `SERUVEN-SAHNE-DENETIM` belgesi depoda henüz yok; bu belge sahneyi ön koşul saymaz.
- **Seçilebilirlik (AS2):** her alt sınıf her zaman seçilebilir (`visibleSubclasses`), çalışmayan özellik yalnız etiket.
  Kapıda da aynı kural önerilir: kapı alt sınıfı gizlemez, yalnız onay penceresinde etiket gösterir.
  ⚠ `icerik/` olmayan ortamda (mobil/APK) 108 paket alt sınıfı yüklenmez: kapısı Serüven verisinde duran ama
  tanımı yüklenmemiş alt sınıf için geçiş reddedilmeli ("içerik eksik", `subclassMissing` `subclasses.ts:96-97`).

---

## S6. Sim partileri ve testler

- Sim partileri alt sınıfı veride açıkça taşır; denge ölçümü alt sınıflı yapılıyor ve öyle kalabilir (Serüven kararı
  simi etkilemez). Testler: `src/sim/balance.test.ts:66-74` (tek sınıf, 3+ alt sınıf zorunlu), `:95-113` (MC sınıf başına),
  `src/rules/subclass.test.ts:42-46`. Bunlar sim verisinin eksiksizliğini denetler; yeni modelde **değişmesi gerekmez**.
- Alt sınıfsız gücün ölçümü istenirse yeni parti (`altsiz-<seviye>`, aynı üyeler `subclassId` yok) eklenir; eksiksizlik
  testleri bu partiyi alt sınıf denetiminden muaf tutmalı (`kind` listesi). Hafif doğrulama kuralına göre yeni partide
  100 tohum, aralık dışı satırlar `DENGE.md`'ye. Beklenen: 3–5. seviyede fark küçük, 6+ (alt sınıf 6/10/14 özellikleri)
  büyür; Serüven karşılaşma üreteci (`src/journey/encounter.ts`) alt sınıfsız partiyi bilmiyor.
- `srdIds.test.ts`: kapı eşyaları ayrı dosyada kalırsa etkilenmez (bkz. S4).
- Jeton eşleme testleri (`src/battle/mc6Jeton.test.ts` 9216 jeton özeti, `src/app/dragonbornEskiJeton.test.ts`):
  yalnız `garibanTokenFile` seviye koşulu değişirse kırılır (3+ alt sınıfsız jeton Gariban'a döner). `mc6Ozet.ts`
  özeti yeniden üretilmeli; değişiklik bilinçli olduğundan commit'te gerekçe yazılmalı.
- Kırılacak diğer testler S1 tablosunda (`subclass.test.ts`, `levelChoices.test.ts:158-171`, `altSinifYonlendirme`,
  `birlikJeton`); Serüven kapsamlı uygulamada yalnız `levelChoices.test.ts` ve jeton testleri değişir.

---

## S7. Kayıt ve kural sürümü etkisi

| Parça | Sürüm | Neden |
|---|---|---|
| Kapı verisi, doğrulama testi, onay penceresi, jeton kararı | **sürümsüz** | Veri + arayüz; savaş olayı yok |
| `pendingChoices`/`set_choices` alt sınıf kuralı | sürümsüz (Serüven anahtarıyla) | Eski Serüven kayıtları `altSinifKapisi` kapalıyla eski akışta; replay'de `seruven_choices` yaması olduğu gibi uygulanır (`seruven.ts:489-495`) |
| `alt_sinif_gec` → `seruven_alt_sinif` | **sürümsüz** | Yeni Serüven olayı; eski kayıtta yok, olay yamayı taşıdığı için replay veri değişse de aynı. `JOURNEY_VERSION` (`src/app/journeySave.ts:10`, 2) artırılmayabilir: eski istemci bilinmeyen olayı okuyamaz ama Serüven kaydı tek cihazda (doğrulanmadı: bilinmeyen olayda reducer davranışı) |
| Karakter kayıt sürümü | değişmez (Serüven kapsamında) | Global kararda göç kapısı için `CHARACTER_SAVE_VERSION` 4 → 5 |
| Savaş kural sürümü / `SAVE_VERSION` | **değişmez** | Savaşçı sayfadan kurulur; alt sınıfsız savaşçı zaten destekli; yeni savaş olayı yok |

---

## En küçük uygulama önerisi

1. **KAPI-1 (sürümsüz, Serüven):** Serüven anahtarı `altSinifKapisi` (varsayılan açık). Açıkken `pendingChoices`
   `subclassId` döndürmez, `setChoices` alt sınıf alanını reddeder ("Alt sınıf yalnız kapıyla"), Builder `choices`
   kipinde alt sınıf seçicisi salt okunur ve `subNeed` yok. Testler: `levelChoices.test.ts:158-171` anahtara bağlanır.
   MC için `pendingChoices` sınıf başına seviyeye düzeltilir (ayrı küçük hata).
2. **KAPI-2 (sürümsüz, veri):** `data/alt-sinif-kapilari.json` şeması + depo içi 12 kapı (imza + Karadul) + doğrulama
   testi (depo kimlikleri her zaman, 108 paket kimliği yerel `icerik/` varken). Kapı eşyaları ayrı tabloda.
3. **KAPI-3 (sürümsüz, Serüven motoru):** `src/journey/kapi.ts` `kapiAcik` + komut `alt_sinif_gec` + olay
   `seruven_alt_sinif` (yama, eşya düşümü, bayrak); MC `classes[i]` desteği; `yanSinifAcik` aynı çekirdeğe bağlanacak
   biçimde imza. Testler: geçiş, red nedenleri, replay, `currentStatus` ile yeni kaynak.
4. **KAPI-4 (sürümsüz, arayüz):** üye kartında "Alt sınıfa geç" (kapı eşyası varken), yerleşim `npc` düğümünde mentor
   penceresi, onay penceresinde AS2 etiketleri; jeton kararı (3+ alt sınıfsızda Gariban sürsün: `garibanTokenFile`
   koşulu + `mc6Ozet` yeniden üretimi). Tek ekran görüntüsü.
5. **KAPI-5 (içerik, büyük):** 108 paket alt sınıfının kapı tasarımı (yerel `icerik/` ile; kapı metinleri depoya
   girer, paket metni girmez); istenirse alt sınıfsız sim partisi ve 100 tohum ölçümü.

**Açık kararlar:** (a) kapsam yalnız Serüven mi, Karakterlerim de mi (öneri: yalnız Serüven); (b) 120 mi 121 mi kapı,
"13 bizim"in 13.'sü; (c) 3+ alt sınıfsız jetonu; (d) Serüven'e alt sınıflı giren karakterin kapısı "geçilmiş" mi
sayılsın; (e) mobilde yüklenmemiş paket alt sınıfının kapısı görünsün mü.
