# BOSS-PROFIL-SEMA: kâğıt bossun profili (`bossProfili`)

Görev DUSMAN-KAGIT-2 (A aşaması). Karakter kâğıdında isteğe bağlı alan: `CharacterSheet.bossProfili`. Kâğıt **düşman
tarafına** konunca (`combatantFromSheet(…, { side: 'enemies' })`; Game Master'ın "Karakter düşmanlar" grubu ya da Serüven
listesinde `kagit:<kimlik>`) savaşçıya kopyalanır (`Combatant.bossProfil`). Partideki kâğıtta yok sayılır.

Kodda hiçbir boss adı ya da kimliği yok; davranışın tamamı bu veriden. Yeni mekanik yok: her alan, canavar bosslarda bugün
çalışan altyapının aynısına gider. Doğrulama `src/battle/bossProfil.ts` `bossProfilHatalari`; **geçersiz profil hiç
uygulanmaz** (veri testi `src/app/bossProfil.test.ts` kayıt defterindeki profilleri denetler).

Kural sürümü (110) ve kayıt sürümü (28) değişmedi: profil yalnız yeni kurulan kâğıt bosslarda okunur; kayıt olay günlüğü
savaşçının kopyasını taşır, replay veri dosyasından bağımsızdır.

## Alanlar

| Alan | Tür | Ne yapar | Motorda okunduğu yer |
|---|---|---|---|
| `efsanevi` | `{ uses, actions[] }` | Efsanevi eylemler; `data/efsanevi.json` `monsters[<id>]` biçiminin aynısı (`kind`: strike, rays, command, spell, save, teleport, buff, quake, drain, heal, seal, pull) | `boss.ts` `legendaryOf` (canavar kaydı yoksa profil). Hak yenilenmesi, `oncePerTurn`, Faz 2'nin `efsaneviEk`'i, uçan boss YZ'si aynı yoldan. Game Master anahtarı `legendaryActions` kapalıysa yok. Polymorph biçimindeyken yok. |
| `lr` | 0–10 | Legendary Resistance (N/Day): başarısız save'i başarıya çevirir | Kaynak `resources.legendaryResistance` (canavardaki gibi; `effectDice.ts`) |
| `faz2` | `Faz2Block` | Yarı can fazı; canavar kaydındaki `faz2` bloğunun aynısı (doğrulama `faz2Errors`) | `Combatant.faz2` → `faz2.ts` (kural sürümü 107+) |
| `yz.ucus` | boolean | Uçan boss yapay zekâsı (efsanevi eylemli, uçan boss eyleminden sonra kalan hareketle yerdeki düşmandan uzaklaşır). Varsayılan açık; `false` kapatır | `ai.ts` `bossFlightMove` (Game Master anahtarı `bossFlight`) |
| `tetikler[]` | `{ olay, kosul?, etki }` | Genel tetik. Şimdilik: `olay: "yenildi"` (savaş bitince düşman tarafında 0 HP ya da ölü), `etki.esyaVaryant: { esya, varyant }` (eşya görsel varyantı, `data/esya-gorsel-varyant.json`). `kosul` ayrılmış, boş bırakılır | `app/itemVariant.ts` `bossDefeatsIn` (depo anahtarı `varyant:<esya>=<varyant>`; yalnız görünüm, savaşa ve kayda girmez) |
| `gorsel` | metin | Jeton görseli: `data/boss-gorsel.json` anahtarı (`ana`, `gorseller`, `kadim`, `mucevher` bölümleri; `ortak` izlenir; `olcek` varsa jeton ölçeği) | `bossProfil.ts` `withBossProfil` (kurulumda `avatar`) |
| `cr` | CR basamağı ("1/2", "17") | Serüven XP'si için elle CR; yoksa tahmin (`app/sheetFoe.ts` `sheetFoeCr`). `data/kagit-dusmanlar.json` kaydındaki `cr` bunu ezer | `app/sheetFoe.ts` `combatantCr`, `kagitCr` |
| `katalog` | metin | `data/katalog-gucler.json` canavar kaydı bağlantısı (Görev DUSMAN-KAGIT-2B). Kaydın canavar düzeyindeki güçleri kâğıt bossa gelir: aura ve pasif etkisi, başlangıç etkileri, duyular, kuşatma, binek bağı, bağlı alanlar, Faz 2 eklemeleri ve tur başı çağrısı, Rebirth, Soul Bond, LR temizliği, yakalama sınırı, efsanevi yamalar/eklemeler. Kayıt bulunmalı ve yalnız dost (`yalnizDost`) olmamalı. Kural sürümü 109+ (canavardaki gibi). **Gelmeyenler:** saldırı/yetenek adına bağlı `ekler`, `saveEk`, `hedefSayisi`, `alanBirak`, `yetenekler`, `yetenekEkle` | Kurulumda savaşçıya `katalogId`; okuma `katalog109Data.ts` `gucKimligi` (önce canavar kimliği); kurulum `monsterAbilities.ts` `monsterAbilitySetup` (canavarla aynı geçiş) |

`efsanevi` içindeki `strike` eylemi kâğıtta saldırı adı **vermeden** yazılır: en iyi yakın dövüş silahıyla vurur
(`attack` adı canavar saldırısı arar; kâğıtta bulunmaz).

## Örnek

```json
{
  "kagitlar": {
    "ornek-boss": {
      "cr": "18",
      "sheet": {
        "name": "Örnek Boss",
        "raceId": "human", "classId": "fighter", "level": 20,
        "…": "kâğıdın geri kalanı (oluşturucunun kaydettiği biçim)",
        "bossProfili": {
          "efsanevi": { "uses": 3, "actions": [
            { "id": "darbe", "tr": "Darbe", "en": "Strike", "kind": "strike" },
            { "id": "isin", "tr": "Işın", "en": "Ray", "kind": "rays", "count": 1, "dice": "2d6", "damageType": "fire", "bonus": 11, "rangeFt": 60, "oncePerTurn": true },
            { "id": "buyruk", "tr": "Buyruk", "en": "Command", "kind": "command", "count": 1, "dc": 17, "rangeFt": 60, "word": "halt", "oncePerTurn": true }
          ] },
          "lr": 3,
          "faz2": { "esik": 0.5, "ac": 2, "efsaneviEk": 1, "not": { "tr": "Öfke", "en": "Wrath" } },
          "yz": { "ucus": true },
          "tetikler": [ { "olay": "yenildi", "etki": { "esyaVaryant": { "esya": "<eşya kimliği>", "varyant": "<varyant>" } } } ],
          "gorsel": "<boss-gorsel.json anahtarı>",
          "cr": "20"
        }
      }
    }
  }
}
```

Bu örnekte kayıttaki `"cr": "18"` profildeki `"20"`'yi ezer.

## Yeni boss eklemek: kontrol listesi

1. **Kâğıt:** Oluşturucuda karakteri kur (sınıf, alt sınıf, seviye, büyü, eşya, mühür yuvaları), kayıttan `sheet`'i al.
   - Kayıtlı karakter olarak kalacaksa: Game Master "Karakter düşmanlar" grubundan seçer.
   - Serüven/sefer düşmanı olacaksa: `data/kagit-dusmanlar.json` `kagitlar.<kimlik>` altına `{ "sheet": …, "cr"?: … }`;
     düğümün düşman listesine `"kagit:<kimlik>": 1`.
   - İsteğe bağlı `olusturucu: { method, rolled, classSkills, otherSkills }` (Görev BOSS-KARAKTER-VERI): oluşturucu kaydının geri
     kalanı; motor okumaz, `src/app/bossKarakter.test.ts` kâğıdı yerel `icerik/` varken `characterIssues` ile denetler. Örnek kayıtlar:
     `mora`, `tarvok`, `hex` (`harita/belgeler/BOSS-KARAKTER-VERI.md`).
   - Alt sınıf dış paketteyse (`icerik/`), paketi olmayan cihazda alt sınıf özellikleri yok ("içerik eksik").
2. **Profil:** `sheet.bossProfili` (yukarıdaki alanlar). Her alan isteğe bağlı; yalnız `cr` verilirse yalnız XP değişir.
   - Efsanevi eylem değerleri (`bonus`, `dc`, `dice`) elle yazılır; kâğıdın istatistiğinden türetilmez.
   - Doğrula: `npx vitest run src/app/bossProfil.test.ts` (kayıt defterindeki her profil `bossProfilHatalari` ile denetlenir).
3. **Jeton:** görsel `assets-ham/boss/` → `scripts/boss-gorsel.mjs` → `data/boss-gorsel.json` anahtarı; profilde `gorsel`.
   Görsel yoksa kâğıdın kendi jetonu kalır.
4. **Eşya görseli (isteğe bağlı):** `data/esya-gorsel-varyant.json`'da eşyanın varyantı; profilde `tetikler` "yenildi".
5. **Katalog güçleri (isteğe bağlı):** profilde `katalog: "<katalog-gucler.json kaydı>"`. Saldırı adına bağlı parçalar gelmez; gerekirse efsanevi eylem olarak profilde yazılır.
6. **Denge:** `sim:boss` kâğıt düşman kurmaz (kalan iş); denge şimdilik Game Master kurulumunda elle.
