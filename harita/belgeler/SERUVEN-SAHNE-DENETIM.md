# SERUVEN-SAHNE-DENETIM: savaşsız sahne, diyalog ve teklif altyapısı (salt okunur denetim)

Tarih: 2026-12-04. Kod, veri ve testlere dokunulmadı; satır numaraları `birlesik` tabanlı çalışma ağacından (ae9267be).
Kullanıcı kararıyla (2026-11-30) `check:harita` / `check:ses` çalıştırılmadı; bu görev test de çalıştırmadı (yalnız okuma).

## Özet (10 satır)

1. Serüven'de savaşsız düğüm bugün **yalnız dolaylı** var: düğüm `sefer: "<sefer>:<durak>"` ile `data/seferler.json`'daki `kind: event` durağına bağlanınca anlatım (`anlatim` TR/EN) gösterilir ve "Bak" ile `visit` → `seruven_visited` olur (tek örnek `derinlikler:sandik`).
2. Event düğümünün **seçeneği yok**: tek düğme, tek sonuç (düğüm tamamlanır; ödül varsa altın/iksir/eşya).
3. Bayrak (`flags`) **yalnız savaştan, bağlantıdan ya da hapis yamasından** gelir; veriyle (JSON) bayrak koyan ya da silen savaşsız yol yok.
4. Düğüm açılışı `requires`/`all` yalnız **tamamlanan düğümlere** bakar; bayrak koşulu tek alan (`bayrak`: görünürlük), "bayrak yoksa", eşya, seviye, hizalanma koşulu yok.
5. Beceri sınavının çekirdeği hazır: `bestSkill` + `link_check` kalıbı (d20 arayüzden, DC veride, sonuç olayda).
6. Kalıcı karakter değişikliği için tek güvenli yol `set_choices`/`seruven_choices` (alt sınıf dahil), ama **pencere kurallarına bağlı** (seviye/dinlenme); "NPC teklifi" penceresi yok.
7. Hizalanma Serüven'e **hiç bağlı değil** (karakter kaydında `Character.hizalanma`, Serüven üyesinde yalnız `sheet` var); Moral bağlı (`seruven_moral`, `done()` kancası).
8. Kayıt: Serüven günlüğü yolculuk dosyasında sürümsüz; yeni olay türü eski kayıtları bozmaz, savaş `SAVE_VERSION` ve kural sürümü **etkilenmez**.
9. Arayüz: `NodeCard` (düğüm kartı) sahne metni ve düğmeler için doğrudan genişletilebilir; telefon dikeyde kart zaten `min(360px, 100vw−24px)`, çakışma yok, uzun diyalog için kaydırma gerekir.
10. En küçük yol: yeni düğüm türü `sahne` + tek komut `scene_choose` + tek olay `seruven_scene` (yama kalıbı `seruven_hapis` gibi); savaş motoruna dokunmadan 3 küçük + 1 orta görev.

### Karar tablosu

| Parça | Durum | Not |
|---|---|---|
| Savaşsız anlatım düğümü | hazır (dolaylı) | yalnız `sefer` event durağı üzerinden; doğrudan Serüven düğümü alanı yok |
| Seçenekli sahne (2–6 seçenek) | büyük ek | yeni düğüm alanı + komut + olay + kart |
| Seçenek sonucu: bayrak ekle/sil | küçük ek | reducer'da bayrak birleştirme var; silme yok |
| Seçenek sonucu: altın/iksir/eşya | hazır (kalıp) | `seruven_visited`/`seruven_shop` alanları aynı |
| Seçenek sonucu: Moral | küçük ek | `moralDeltas` yeni neden + olay dalı |
| Seçenek sonucu: sonraki düğüm/savaş | küçük ek | `move` + düğüm `bayrak` görünürlüğü ile kurulur |
| Koşul: bayrak var/yok | küçük ek | `nodeVisible` tek bayrak, olumsuzu yok |
| Koşul: eşya, seviye, altın | küçük ek | durumda alanlar var (`items`, `level`, `gold`) |
| Koşul: hizalanma | büyük ek | Serüven üyesinde hizalanma yok; ev kuralı, varsayılan kapalı |
| Beceri sınavı | hazır (kalıp) | `bestSkill` + `link_check` |
| Kabul/ret dalı (zincir değişimi) | küçük ek | iki bayrak + iki düğüm; veriyle |
| Kalıcı karakter değişikliği (alt sınıf, kalıcı etki) | büyük ek | `set_choices` pencere kurallı; kalıcı etki alanı yok |
| Geri alınamazlık | hazır | olay günlüğü yalnız ileri; "zaten seçildi" denetimi eklenmeli |
| Kayıt / replay | hazır | sürümsüz günlük; yeni olay türü geriye uyumlu |
| Kural sürümü | etkilenmez | savaş motoruna girilmiyor |

---

## 1. Seçenekli sahne bugün yalnız JSON ile yazılabilir mi?

**Hayır.** Yalnız tek düğmeli anlatım yazılabilir.

Var olanlar:
- Durak türü `'battle' | 'rest' | 'reward' | 'event'` ve `anlatim` alanı: `src/journey/types.ts:14`, `:40`; sefer verisinden kopyalanır `src/journey/sefer.ts:11`, `:19`, `:43`. Örnek `data/seferler.json` `derinlikler` → `sandik` (≈ satır 377–390).
- Serüven düğümü event durağını yalnız `sefer` alanıyla görür: `nodeStop` `src/journey/seruven.ts:204` (sefer → `seferRoute(...).stops`); `data/seruven.json` satır 706 `"sefer": "derinlikler:sandik"`. Doğrudan `scenario`'suz/`sefer`'siz düğüm ancak `yerlesim` olabilir (52 düğüm sayımı: `scenario` 26, `sefer` 15, `yerlesim` 11, `bayrak` 1).
- `visit` komutu `src/journey/seruven.ts:290–302`: savaş değilse, dinlenmeyse `seruven_rested`, değilse `seruven_visited` (altın, iksir, eşya) ve düğüm `done`'a girer (reducer `:417`). Seçim parametresi yok.
- Arayüz: kart anlatımı `src/screens/SeruvenScreen.tsx:470` (`seferNode?.anlatim`), tek düğme `:490–492` (`S.take`/`S.rest`/`S.look`); harita simgesi `?` `:363`.

Olmayanlar (alan → durum):

| Gerekli alan | Durum |
|---|---|
| Doğrudan Serüven düğümünde metin (`anlatim`/`metin`) | yok (`SeruvenNode` `:29–43`'te yalnız `ad`) |
| Seçenek listesi (`secenekler[]`) | yok |
| Seçenek koşulu | yok |
| Seçenek sonucu: bayrak ekle | yok (savaşsız yol yok; bayrak yalnız `seruven_result`, `seruven_link_crossed`, `seruven_hapis` yamasıyla, `:414`, `:448`, `:443`) |
| Bayrak sil | yok (hiçbir reducer bayrak çıkarmaz; hapis yaması `flags` alanını bütün olarak yazar `:117`) |
| Altın/iksir/eşya | var (`seruven_visited` alanları), ama eşya **çıkarma** yalnız `seruven_shop.remove` (tek eşya) |
| Moral | yok (Moral nedenleri sabit liste `src/journey/moral.ts:12`) |
| XP | yok (yalnız savaş ve hapis yaması) |
| Sonraki düğüm | dolaylı: düğüm `bayrak` ile görünür olur (`nodeVisible` `:469`), oyuncu `move` eder |
| Savaş başlatma | dolaylı: hedef düğüm savaş düğümüyse kartta "Gir" |

## 2. Teklif parçaları

| Parça | Durum | Kanıt / eksik |
|---|---|---|
| Koşul: bayrak | kısmen | `nodeVisible` yalnız "bayrak varsa görünür" `:469–470`; "bayrak yoksa" ve çoklu bayrak yok |
| Koşul: düğüm tamam | hazır | `reqMet` `:220`, `nodeOpen` `:224` (`requires`/`all`) |
| Koşul: eşya | eksik | `state.items` var (`:83` civarı `SeruvenState`) ama düğüm koşulu yok |
| Koşul: seviye | eksik | `state.level` var; koşul alanı yok |
| Koşul: hizalanma | eksik (büyük) | hizalanma `Character.hizalanma` `src/rules/builder.ts:51`; Serüven üyesi `JourneyMember` yalnız `sheet` + `status` (`src/journey/types.ts:49`). Ev kuralı, varsayılan kapalı (`src/app/features.ts`); `src/journey/` ve `src/app/seruven*` içinde hiç kullanılmıyor. Ayrıca CLAUDE.md: "savaşa ve kural sürümüne girmez" (K51) |
| Kabul/ret dalı | küçük ek | iki seçenek → iki bayrak → iki gizli düğüm (`bayrak`): biri savaş (ret = savaş), biri sahne/ödül (kabul = Lich Sonu). Bugünkü `bayrak` alanıyla hedef düğümler yazılabilir; eksik yalnız bayrağı koyan seçim |
| Kalıcı sonuç: alt sınıf | büyük ek | tek yazma yolu `set_choices` `:800–815`: `choicesBound` (`data/secim-degisim.json`'da sınıf olmalı), `fitChanges` pencere kuralı: `subclassId` "yalnız eklenir" (`src/rules/levelChoices.ts:68`, json `_not`). Boş alt sınıfı doldurmak serbest; **var olanı değiştirmek** (NPC'nin farklı alt sınıf teklifi) reddedilir. Teklif için ayrı, olaya bağlı bir izin gerekir (ör. olayın `patch`'i `pickChoiceFields` + `characterIssues` denetimi, pencere yerine sahne kimliği) |
| Kalıcı sonuç: kalıcı etki (lanet, lütuf) | büyük ek | `CharacterSheet`'te Serüven kaynaklı kalıcı etki alanı yok; savaşa taşımak `combatantFromSheet` + kural sürümü ister |
| Geri alınamazlık | hazır (kalıp) | günlük yalnız ileri (`applySeruvenEvents` `:454`); `visit` "Zaten alındı" denetimi `:296` aynı kalıpla sahnede "zaten seçildi" olur |

## 3. Disco tarzı diyalog (altı seçenek, beceri sınaması)

**Yeni komut + olay gerekir**, ama event düğümünün üstüne kurulur; ayrı motor gerekmez.

Gerekçe: `visit` parametresiz ve sonucu duraktan sabit (`:301`); seçenek indeksi ve zar sonucu taşımaz. `link_check` kalıbı (`:315–325`: zar komutta `roll`, sonuç olayda `total`/`dc`/`success`/`by`) sınama için birebir örnek. Zar arayüzde atılır (`SeruvenScreen.tsx:518` `Math.random`), olaya yazılır; replay zarsız çalışır. CLAUDE.md "Rng enjeksiyonu" kuralı Serüven'de de bu kalıpla korunur (motor saf, zar komut girdisi).

En küçük ek:
- Komut `scene_choose { node, choice, roll? }`.
- Olay `seruven_scene { key, choice, check?: { total, dc, success, by }, patch: SeruvenPatch-benzeri { flags+, flags-, gold, potions, items+, items-, xp }, moral?: number, next?: string }`.
- Reducer bir dal; Moral `moralDeltas` (`src/journey/moral.ts:33`) içinde `seruven_scene` için yeni neden `sahne` (sayı olayda).
- Çok adımlı diyalog için düğüm içi alt durum: `SeruvenState.sahne?: Record<key, string>` (bulunulan diyalog adımı). Tek adımlı teklifte gerekmez.

İd/Ego/Süperego: oyun sistemi değil, yalnız **etiket** (`ton: "id" | "ego" | "superego"`) olarak tutulmalı; mekanik karşılığı beceri (SRD becerileri `bestSkill` ile) ve isteğe bağlı hizalanma eğilimi (yalnız hizalanma Serüven'e bağlanınca).

Taslak şema (UYGULANMADI; yalnız örnek):

```json
{
  "id": "kara-malek-teklif", "x": 0.52, "y": 0.31, "requires": ["mezar"],
  "sahne": {
    "baslik": { "tr": "Kara Malek", "en": "The Black Malek" },
    "metin":  { "tr": "Gölgenin içinden bir ses: \"Ruhunu ver, ölümsüzlüğü al.\"", "en": "…" },
    "gorsel": "sahne/kara-malek.webp",
    "tekSefer": true,
    "secenekler": [
      { "id": "kabul", "ton": "id", "metin": { "tr": "Kabul et.", "en": "Accept." },
        "sonuc": { "bayrakEkle": ["malek-kabul"], "moral": -2, "kalici": { "uye": "secilen", "altSinif": "lich-yolu" } } },
      { "id": "ret", "ton": "superego", "metin": { "tr": "Reddet.", "en": "Refuse." },
        "sonuc": { "bayrakEkle": ["malek-ret"], "sonraki": "malek-savasi" } },
      { "id": "kandir", "ton": "ego", "metin": { "tr": "[Aldatma] Onu oyala.", "en": "…" },
        "kosul": { "bayrakYok": ["malek-kizgin"] },
        "sinama": { "beceriler": ["deception", "persuasion"], "dc": 18,
          "basari":  { "bayrakEkle": ["malek-kandirildi"], "altin": 100 },
          "basarisiz": { "bayrakEkle": ["malek-kizgin"], "sonraki": "malek-savasi" } } },
      { "id": "sunak", "metin": { "tr": "Sunağa iblis kanı dök.", "en": "…" },
        "kosul": { "esya": ["magic-items:…"], "seviyeEnAz": 9 },
        "sonuc": { "esyaSil": ["magic-items:…"], "bayrakEkle": ["sunak-1"] } }
    ]
  }
}
```

Hedef düğümler bugünkü alanlarla: `{ "id": "malek-savasi", "bayrak": "malek-ret", "scenario": "…", "requires": ["kara-malek-teklif"] }`, `{ "id": "lich-sonu", "bayrak": "malek-kabul", … }`. Koşulda `bayrakYok` ve çoklu `bayrak` için `nodeVisible`'a küçük genişleme (`bayraklar`, `bayrakYok`) gerekir.

## 4. Kayıt ve replay

- Savaş kaydı `SAVE_VERSION = 25`, `LOADABLE_VERSIONS` 3–25 (`src/app/battleSave.ts:36`, `:44`): **etkilenmez**; sahne savaş olayı üretmez.
- Kural sürümü (`src/battle/ruleVersion.ts`, güncel 103): **etkilenmez**; savaş motoruna girilmez. İstisna: kalıcı etkinin savaşta bir mekaniği olacaksa o mekanik ayrı görev ve kural sürümü ister.
- Serüven günlüğü yolculuk dosyasında isteğe bağlı `seruven` alanı, kendi sürüm alanı yok (`src/app/seruvenSave.ts:11`, `:17–27`); yolculuk dosyası `JOURNEY_VERSION = 2` (`src/app/journeySave.ts:10–11`) Serüven'i taşır ama sürümlemez.
- Geriye uyum: yeni olay türü eski günlükte yok, eski kayıtlar aynen oynar. Yeni düğüm alanları isteğe bağlı olursa veri de geriye uyumlu.
- İleriye uyum riski (not): `reduceBase` `switch`'inin `default`'u yok (`src/journey/seruven.ts:402–452`); eski sürüm uygulama yeni olay türünü görürse `undefined` durum döner. `loadSeruven` `try/catch` istisnayı yakalar ama `undefined`'ı değil. Tek cihazda sorun değil; APK/web sürüm karışımında yeni kayıt eskide açılmaz. Önerilen: `default: return s;` (sürümsüz küçük düzeltme) ya da Serüven günlüğüne sürüm alanı.
- Tamamen sürümsüz kalabilecekler: yeni düğüm alanları, `scene_choose` komutu, `seruven_scene` olayı, Moral nedeni, arayüz. Sürüm isteyebilecek tek parça: kalıcı karakter etkisinin savaşa girmesi.

## 5. Arayüz

Yeniden kullanılabilir:
- `NodeCard` `src/screens/SeruvenScreen.tsx:447–495`: başlık, anlatım paragrafı, düğme satırı; seçenek düğmeleri `:490` satırının yerine liste olarak eklenir. `LinkActions` `:498–525` zar atıp komut gönderen sınama düğmesi için birebir örnek (DC metni `S.riverFind(dc)`).
- `YerlesimHub` `src/screens/YerlesimHub.tsx:19–40` ve `HubQuests` `:81` NPC adı (`npc.tr/en`) ve görev akışı; NPC teklifi şehir görünümündeki `npc` işlevli düğüme (`src/yerlesim/sehirGorunum.ts:13`, `:40–43`, `:76` hep `{ tur: 'npc' }` yer tutucu) bağlanabilir: bugün NPC düğümü hiçbir şey yapmaz, sahne kimliği alanı eklenince sahne kartını açar.
- Seçim düzenleme: `Builder` `choices` kipi (`src/screens/Builder.tsx:160`, `:190`; Serüven'de `SeruvenScreen.tsx:262–263`): alt sınıf teklifinde "kabul" sonrası alt sınıf adımı bu kiple açılabilir.
- Metinler `src/i18n/strings.ts` / `strings.en.ts` `seruven` bölümü (yeni anahtarlar iki dosyaya).

Telefon dikey:
- `.seruven-card` `position: fixed; right: 12px; bottom: 56px; max-width: min(360px, calc(100vw - 24px))` (`src/styles.css:1275`): dar ekranda sığar. Yükseklik sınırı yok: 4–6 seçenek + uzun metin ekranı aşabilir; `max-height` + iç kaydırma gerekir.
- Görev D'nin savaş çekmecesi (`isPortraitPhone`, `src/ui/battleLayout.ts`) Serüven ekranında kullanılmıyor; çakışma yok. Savaş içi diyalog istenirse ayrı iş (çekmece portalı).
- Ana parça sınırı (500 kB): sahne kartı Serüven ekranı içinde (zaten tembel parça), sahne verisi `data/seruven.json`'da kalırsa ana parçaya girmez.

## 6. Test ve simülasyon

Kapsayan / dokunulacak:
- `src/journey/seruven.test.ts`, `seruven32.test.ts`, `seruven33.test.ts`: komut/olay/replay kalıbı; yeni sahne testleri buraya (ya da yeni `seruvenSahne.test.ts`).
- `src/journey/moral.test.ts`: yeni Moral nedeni eklenirse.
- `src/screens/seruven-ui.test.tsx`: kart düğmeleri; seçenek listesi eklenince yeni durum.
- `src/yerlesim/k44.test.tsx` (şehir görünümü NPC düğümleri) NPC → sahne bağı eklenirse.
- `src/rules/levelChoices.test.ts`: alt sınıf teklifi `set_choices` dışında bir yol açarsa.

Kapsamayan:
- `npm run sim:zincir` (`src/sim/chainRun.ts`) yolculuk motorunu (`JourneyState`) koşar, Serüven'i değil; sahne düğümünü görmez. Event durağı zincirde `advance` ile geçilir, bozulmaz.
- `npm run sim:hapishane` (`src/sim/hapishaneRun.ts:12–53`) `executeSeruven` ile Hapishane zincirini koşar; hapis sayfasına sahne eklenmezse etkilenmez.
- `src/sim/seruvenYuksekDuman.test.ts`: Serüven düğümlerini değil senaryoları (`SCENARIOS`, `seruvenEnemyPlan`) koşar; sahne düğümünden etkilenmez.

Bozulabilecekler:
- `data/seruven.json` düğüm şekline bakan testler (`seruven33.test.ts` Batı Kıyısı, `k37.test.ts` yerleşim düğümleri) yeni alanları tanımaz ama alan **eklemek** onları bozmaz; düğüm sayan tek test `src/journey/seruven33.test.ts:29` (Batı Kıyısı: 1 + düğüm + çıkış = 5): sahne düğümü Batı Kıyısı'na eklenirse bu değer güncellenmeli (gerekçe commit'te); başka sayfalarda sayım testi yok.
- `nodeStop` düğümü sahne olarak döndürmezse `visit` "Bu düğüm savaş." hatası verir (`:293`): sahne düğümü `nodeStop`'ta event durağına çevrilmeli.

## En küçük uygulama önerisi

| Adım | Kapsam | Boyut | Sürüm etkisi |
|---|---|---|---|
| S1 | `SeruvenNode.sahne` (başlık, metin, seçenekler; koşul: `bayrakVar`/`bayrakYok`/`esya`/`seviyeEnAz`/`altinEnAz`; sonuç: bayrak ekle/sil, altın, iksir, eşya ekle/sil, XP, `sonraki`), `nodeStop` sahneyi `event` durağına çevirir, komut `scene_choose`, olay `seruven_scene`, reducer dalı + `default: return s`; `nodeVisible`'a `bayrakYok`. Testler `seruvenSahne.test.ts` (seçim, koşul reddi, tek seçim, replay). | küçük–orta | yok (Serüven günlüğü sürümsüz; savaş/kural sürümü aynı) |
| S2 | `NodeCard`'da seçenek listesi (koşulu tutmayan soluk + neden), `max-height` kaydırma, TR/EN metinler, tek ekran görüntüsü (dikey). | küçük | yok |
| S3 | Beceri sınaması (`sinama`: beceriler, DC, başarı/başarısız sonucu; `bestSkill`, zar komutta) + Moral nedeni `sahne` (`moralDeltas`). | küçük | yok |
| S4 | NPC bağı: şehir görünümü `npc` düğümüne ve `gorevler[].npc`'ye `sahne` kimliği; örnek içerik (Kara Malek teklifi, bir sunak) `data/seruven.json`'da gizli düğümlerle. | küçük | yok |
| S5 (sonra, karar ister) | Kalıcı karakter sonucu: olaya bağlı alt sınıf değişimi (`set_choices` penceresinden ayrı izin, `characterIssues` denetimi) ve hizalanmanın Serüven üyesine taşınması (`JourneyMember`'a `hizalanma` ya da karakter deposundan okuma). Kalıcı etkinin savaş mekaniği varsa ayrı görev + kural sürümü. | büyük | kalıcı savaş etkisi varsa kural sürümü; yoksa yok |

Kullanıcı kararı bekleyenler: (a) "Lich Sonu" gibi Serüveni bitiren kabul `seruven_finished` mi (yeni sonuç türü `'won' | 'lost'` dışında bir son?) yoksa ayrı bir sayfa mı; (b) alt sınıf teklifi var olan alt sınıfı değiştirebilir mi (SRD dışı, ev kuralı); (c) hizalanma ev kuralı açıkken sahne seçimleri hizalanmayı oynatsın mı.
