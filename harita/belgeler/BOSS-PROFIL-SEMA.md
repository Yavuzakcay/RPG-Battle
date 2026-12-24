# BOSS-PROFIL-SEMA: kâğıt bossun profili (`bossProfili`)

Görev DUSMAN-KAGIT-2 (A aşaması). Karakter kâğıdında isteğe bağlı alan: `CharacterSheet.bossProfili`. Kâğıt **düşman
tarafına** konunca (`combatantFromSheet(…, { side: 'enemies' })`; Game Master'ın "Karakter düşmanlar" grubu ya da Serüven
listesinde `kagit:<kimlik>`) savaşçıya kopyalanır (`Combatant.bossProfil`). Partideki kâğıtta yok sayılır.

Kodda hiçbir boss adı ya da kimliği yok; davranışın tamamı bu veriden. Yeni mekanik yok: her alan, canavar bosslarda bugün
çalışan altyapının aynısına gider. Doğrulama `src/battle/bossProfil.ts` `bossProfilHatalari`; **geçersiz profil hiç
uygulanmaz** (veri testi `src/app/bossProfil.test.ts` kayıt defterindeki profilleri denetler).

Kural sürümü (110) ve kayıt sürümü (28) değişmedi (Görev BOSS-ATOLYESI'nin üç alanı hariç: kural sürümü 124, kayıt sürümü 34 (BOSS-ATOLYESI-124; ATOLYE-BIRLESTIR ile 123, önce ortak 122 / 33); aşağıda): profil yalnız yeni kurulan kâğıt bosslarda okunur; kayıt olay günlüğü
savaşçının kopyasını taşır, replay veri dosyasından bağımsızdır.

## Alanlar

| Alan | Tür | Ne yapar | Motorda okunduğu yer |
|---|---|---|---|
| `efsanevi` | `{ uses, actions[] }` | Efsanevi eylemler (`uses` en az 1; `canavarTabani` olan kâğıtta 0 = tabanın efsanevi eylemleri kapalı); `data/efsanevi.json` `monsters[<id>]` biçiminin aynısı (`kind`: strike, rays, command, spell, save, teleport, buff, quake, drain, heal, seal, pull) | `boss.ts` `legendaryOf` (canavar kaydı yoksa profil). Hak yenilenmesi, `oncePerTurn`, Faz 2'nin `efsaneviEk`'i, uçan boss YZ'si aynı yoldan. Game Master anahtarı `legendaryActions` kapalıysa yok. Polymorph biçimindeyken yok. |
| `lr` | 0–10 | Legendary Resistance (N/Day): başarısız save'i başarıya çevirir | Kaynak `resources.legendaryResistance` (canavardaki gibi; `effectDice.ts`) |
| `faz2` | `Faz2Block` | Yarı can fazı; canavar kaydındaki `faz2` bloğunun aynısı (doğrulama `faz2Errors`) | `Combatant.faz2` → `faz2.ts` (kural sürümü 107+) |
| `yz.ucus` | boolean | Uçan boss yapay zekâsı (efsanevi eylemli, uçan boss eyleminden sonra kalan hareketle yerdeki düşmandan uzaklaşır). Varsayılan açık; `false` kapatır | `ai.ts` `bossFlightMove` (Game Master anahtarı `bossFlight`) |
| `yz.buyuOnceligi` | `{ buyuler: [büyü adı], turEnCok?: 1–20 }` | MORA-CUBBE-VE-DENGE 3a (yalnız YZ kararı; kural sürümü 118+): listedeki güçlü kontrol büyüleri savaşın ilk `turEnCok` turunda (yoksa her tur) her görülen düşmana aday olur (alanlıda düşmanın altıgenine), aday kesiminden önce öne alınır ve düşmanlarda beklenen etkiyle (durum/etkisiz bırakma/süren etki olasılığı, en çok 1; hedefsiz kafes 1) `bossYz113.buyuOncelik` × sıra katsayısı değer alır | `ai.ts` `bossSpellCands`, `bossFirst`; `ai/evaluate.ts` `bossSpellRank`, `bossYzParts` |
| `canEk` | −200…500 (0 olmaz) | MORA-CUBBE-VE-DENGE 3d (kural sürümü 118+): kâğıt bossun can eki (en yüksek ve başlangıç HP'ye). Denge kolu; eksi değer canı düşürür. Mora (115), Malek hâlleri (KARA-MALEK-KAGIT: altısında 168, Kara Malek 100; değerler `data/boss-kademe.json` kademe tablosundan, `src/sim/kademe.test.ts` kâğıtla uyumu denetler), Hodbin (+100) ve Yavuz (−50) | `bossProfil.ts` `withBossProfil` |
| `canavarTabani` | `{ kimlik, acEk?, dcEk?, hasarEk?, silah?, kapali? }` | MAHSER-YOL-A (kural sürümü 164+; 163 ve altında okunmaz): kâğıda bir canavarın seti eklenir (saldırılar, Multiattack, tepkiler, yetenekler, auralar, duyular, bağışıklıklar, boyut, Legendary Resistance, efsanevi eylemler). Yetenek puanı, kurtarma, beceri, AC, HP ve hızda yüksek olan kalır. `acEk` ve `dcEk` −10…10, `hasarEk` −15…15 (`acEk` AC, `dcEk` taban saldırı/yetenek/aura DC'si, `hasarEk` taban saldırılarının sabit hasarı). `kapali`: `saldiri:<ad>`, `multiattack`, `yetenek:<id>`, `pasif`, `efsanevi:<id>`. Profilin `efsanevi` ve `lr` alanı varsa tabanınkinin yerine geçer. Taban canavarın Spellcasting büyüleri canavarın DC’si ve hakkıyla gelir (PR2), sınıf büyüleri sınıfın DC’si ve yuvasıyla kalır; konsantrasyon tektir | `taban.ts` `withTaban`, `create.ts` `combatantFromSheet` |
| `canavarTabani.silah` | `data/imza-silahlari.json` kimliği | MAHSER-YOL-A PR2 (164+): imza silahı tabanın kendi silah saldırısının ve kâğıdın silahlarının yerine geçer (zar, tür, erişim/menzil, etki veriden; `isabetTavan` toplam isabeti sınırlar). Attack eyleminde sınıf ekleri (Rage, Smite, Sneak Attack, Kutsal Silah, Extra Attack) işler; Multiattack'ta tabanın kendi hasarı | `taban.ts`, `imzaSilah.ts`, `imzaSilahEtki.ts` |
| `elmasKabuk` | `{ esik: 1–30 }` | MAHSER-YOL-A PR2 (164+): Elmas Kabuk. Doğrudan vuruş ya da büyü örneğinin dirençten önceki hasarı eşiğin altındaysa 0; B/P/S direnci (büyülü dahil); force ve psychic eşiğe ve dirence takılmaz. Her ışın ayrı, alanda hedefin payı tek örnek. Saldırının bütün ek zarları (Sneak Attack, Divine Strike, Colossus Slayer, paketin kurtulmasız isabet hasarı) ve isabetten sonra yapılan Smite aynı örnektir: toplam eşiği geçerse kesilen silah hasarı Smite'la birlikte işler (`economy.kabukVurus`, PR2b). Süregelen hasar, aura ve zemin eşiğe takılmaz, yalnız direnç | `elmasKabuk.ts` → `damage-effects.ts` |
| `tetikler[]` | `{ olay, kosul?, etki }` | Genel tetik. Şimdilik: `olay: "yenildi"` (savaş bitince düşman tarafında 0 HP ya da ölü), `etki.esyaVaryant: { esya, varyant }` (eşya görsel varyantı, `data/esya-gorsel-varyant.json`). `kosul` ayrılmış, boş bırakılır | `app/itemVariant.ts` `bossDefeatsIn` (depo anahtarı `varyant:<esya>=<varyant>`; yalnız görünüm, savaşa ve kayda girmez) |
| `gorsel` | metin | Jeton görseli: `data/boss-gorsel.json` anahtarı (`ana`, `gorseller`, `kadim`, `mucevher` bölümleri; `ortak` izlenir; `olcek` varsa jeton ölçeği) | `bossProfil.ts` `withBossProfil` (kurulumda `avatar`) |
| `cr` | CR basamağı ("1/2", "17") | Serüven XP'si için elle CR; yoksa tahmin (`app/sheetFoe.ts` `sheetFoeCr`). `data/kagit-dusmanlar.json` kaydındaki `cr` bunu ezer | `app/sheetFoe.ts` `combatantCr`, `kagitCr` |
| `zihinAtlama` | `{ ad?: { tr, en }, dc, yetenek, tavan?, bos?: { kacinma?: { yetenek, dc, esya? } }, acilis?: { eylem: 'bonus' } }` | `ad`: gücün görünen adı (MORA-GUC-ADI; günlük ve rozet, yalnız gösterim; yoksa "Zihin Bükücü"/"Mindbender"). Görev ZIHIN-ATLAMA-1 (kural sürümü 116+; 115 ve altında okunmaz). Zincirli zihin atlama: kendi turunda eylemsiz `mind_jump` komutu başlangıç sırasında sıradaki düşmana (dolanır; ölü, 0 HP, haritada olmayan, `possessionImmune`'unda bu boss olan, Protection from Evil and Good'lu, ele geçirilmiş ve zaten içinde olunan atlanır) `yetenek` save'i (DC `dc`) yaptırır. Başarısız: zihin ona geçer, önceki konak serbest (bağışıklık yok); konak bossun tarafına geçer, o anda ve bossun her tur başında bir Attack eylemi (Extra Attack dahil) + hareket penceresi alır (yalnız `move` ve saldırı, yalnız kendi asıl dostlarına); konağın kendi sırası da bossu yönetenle oynanır (yalnız saldırı/hareket komutları). Başarılı save zinciri o tur keser, zihin olduğu yerde kalır (ilk denemede bossun bedeninde). `tavan`: tur başına en çok deneme (teknik güvenlik tavanı, varsayılan 12, 1–50). Bossun bedeni zihni konaktayken boş: haritada kalır, hedef alınır, sırası atlanmaz; yalnız `mind_jump`/`end_turn`, tepki ve efsanevi eylem yok; her hasara bağışık, yalnız isabetli saldırının (silah, canavar saldırısı, büyü saldırısı) hasarı geçer. `bos.kacinma`: boş bedene her isabette bedenin `yetenek` save'i (DC `dc`; tepki/kaynak harcamaz), başarıda hasar yok; `esya` verilirse yalnız o eşya bedendeyken (eşyanın `item:<kimlik>` etkisi). Konak 0 HP/öldü/haritadan ayrıldı ya da bossun bedeni düştü: zihin bedenine döner. ZIHIN-ATLAMA-2: kaçınma save'i Legendary Resistance'a kapalı; yapay zekâ kendi saldırısından sonra atlar, konakta konağın dostlarına saldırır, gerekirse `mind_return` ile döner (`ai.ts` `mindAiStep`). `acilis` (MORA-CUBBE-VE-DENGE, kural sürümü 117+; 116 ve altında okunmaz): savaş başlar başlamaz, ilk turdan önce boss bonus eylemiyle inisiyatif sırasında ilk oynayacak uygun düşmana aynı save'i yaptırır (uygun değilse sıradaki, kimse uygun değilse hamle yok; menzil/görüş şartı atlamayla aynı: yok); tutmazsa zihin o bedende başlar, tutarsa bedeninde kalır; zincir sayacına ve tavana girmez, pencere açmaz; bossun 1. turdaki bonus eylemi harcanır (olay `mind_jump` `acilis: true`, kayıt sürümü 32) | `zihinAtlama.ts` (`executeMindJump`, `zihinGate`, `zihinCleanup`), `zihinCore.ts` (isabet kapsamı), `common.ts` `damageProfile`, `allegiance.ts` |
| `katalog` | metin | `data/katalog-gucler.json` canavar kaydı bağlantısı (Görev DUSMAN-KAGIT-2B). Kaydın canavar düzeyindeki güçleri kâğıt bossa gelir: aura ve pasif etkisi, başlangıç etkileri, duyular, kuşatma, binek bağı, bağlı alanlar, Faz 2 eklemeleri ve tur başı çağrısı, Rebirth, Soul Bond, LR temizliği, yakalama sınırı, efsanevi yamalar/eklemeler. Kayıt bulunmalı ve yalnız dost (`yalnizDost`) olmamalı. Kural sürümü 109+ (canavardaki gibi). **Gelmeyenler:** saldırı/yetenek adına bağlı `ekler`, `saveEk`, `hedefSayisi`, `alanBirak`, `yetenekler`, `yetenekEkle` | Kurulumda savaşçıya `katalogId`; okuma `katalog109Data.ts` `gucKimligi` (önce canavar kimliği); kurulum `monsterAbilities.ts` `monsterAbilitySetup` (canavarla aynı geçiş) |

| `fazlar` | `FazBlock[]` (1–3) | Görev BOSS-ATOLYESI (kural sürümü 124+): sıralı faz geçişleri (toplam en çok 4 faz); verilirse `faz2`'nin yerine. Ayrıntı aşağıda "BOSS-ATOLYESI" | `bossFazlar.ts` `bossGuardsOf` → `Combatant.fazlar` → `faz2.ts` |
| `buyusuzSilah` | `bagisik` \| `direnc` | Görev BOSS-ATOLYESI (124+): büyüsüz silah/doğal saldırının B/P/S hasarına bağışıklık ya da direnç | `Combatant.buyusuzSilah` → `bossSavunma.ts` |
| `buyuSeviyeBagisik` | 0–9 | Görev BOSS-ATOLYESI (124+): karşı taraftan N. seviye ve altında yapılan büyülere bağışıklık (0 = yalnız cantrip) | `Combatant.buyuSeviyeBagisik` → `bossSavunma.ts` |
| `cagirma` | `[{ birim, gorunum?, sayi, ilkTur + aralik \| faz, ustSinir?, yer?, can?, hasarCarpani? }]` | Görev MALEK-CAGIRMA (185+): eylemsiz yaratık çağırma; aşağıda | `Combatant.bossProfil.cagirma` → `cagirma.ts` |
| `suzulme` | `{ ft: 5, ucusFt?: 10–60 }` | Görev MALEK-CAGIRMA (185+): savaş boyunca süzülme; `ucusFt`: yalnız kendi turunda uçuş; aşağıda | süren etki `boss:suzulme`, işaret `hover` → `suzulmeCore.ts`, `suzulme.ts` |

`efsanevi` içindeki `strike` eylemi kâğıtta saldırı adı **vermeden** yazılır: en iyi yakın dövüş silahıyla vurur
(`attack` adı canavar saldırısı arar; kâğıtta bulunmaz).

Canavar tabanlı kâğıtta (`canavarTabani`) `attack` **yazılır** ve imza silahının Türkçe adıdır (`data/imza-silahlari.json` `ad.tr`):
vuruş canavar saldırısı yolundan gider; silahın kendi ek zarı ve etkisi işler, sınıf ekleri (Radiant Strikes, Smite, yemin gücü) işlemez.
Ad verilmezse sınıfın silah saldırısı kullanılır ve sınıf ekleri de girer (test: `src/battle/mahserPilot.test.ts`).

## Mahşer kaydının ayar sırası (MAHSER-YOL-A pilot)

Ayarlar kaydın kendi profilinde durur; taban canavara ve `data/monsters.json`'a dokunulmaz. Sıra: yapay zekâ hatası → can eki (`canEk`) →
efsanevi eylem (`efsanevi`) → sınıf seviyesi (11–20). Kayıt başına en çok iki ayar turu; deneme 30 tohum, son ölçüm 100 tohum. Tutmayan
satır `DENGE.md`'ye yazılır.

Her kayıt taban değerlerden başlar (can eki ve efsanevi vuruş yok), ölçülür ve gerekirse şu iki kolla ayarlanır:

```json
"bossProfili": {
  "gorsel": "iblis-<ad>", "canavarTabani": { "kimlik": "pit-fiend", "silah": "<imza silahı>" }, "canEk": 50,
  "efsanevi": { "uses": 1, "actions": [{ "id": "<silah>", "tr": "<silahın TR adı>", "en": "<EN adı>", "kind": "strike", "attack": "<silahın TR adı>" }] }
}
```

Ölçüm: `npm run sim:boss -- 100 --boss mahser-<ad> --zorluk normal --parti k18-fighter --katki` (`--katki`: birim başına hasar payı ve ayakta kaldığı tur).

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

## BOSS-ATOLYESI (kural sürümü 124, kayıt sürümü 34; BOSS-ATOLYESI-124 öncesi 123, ATOLYE-BIRLESTIR öncesi 122 / 33)

Görev BOSS-ATOLYESI (DECISIONS.md BOSS-ATOLYESI, rapor `harita/belgeler/BOSS-ATOLYESI-RAPOR.md`). Üç alan aynı adla üç yerde: canavar kaydı (`Monster`, `data/*.json` ya da katalog),
kâğıt bossun profili (`bossProfili`, yukarıdaki tablo) ve Game Master'ın kayıtlı canavarı (Boss atölyesi). Savaşçıya kurulumda
kopyalanır; 123 ve altı savaşta taşınmaz. Doğrulama `src/rules/faz2Schema.ts` (`fazlarErrors`, `buyusuzSilahErrors`, `buyuSeviyeErrors`).

### `buyusuzSilah` (A1; özgün, SRD 5.2.1'de karşılığı yok)

`bagisik`: isabetli saldırının (silah, silahsız vuruş, doğal saldırı) büyülü değilse Bludgeoning/Piercing/Slashing hasarı 0; `direnc`:
yarı. Aynı türdeki ek zarlar da (Sneak Attack, Rage, saldırı eki). Büyülü sayılan: büyü saldırısı; +N ya da eşya bağı; savaşçının
`buyuluSilahlar` listesi; Shillelagh ve silahı değiştiren etkiler; `weaponPlus`; `data/boss-savunma.json` `buyuluKaynaklar`; saldırı/hasar
bonusu ya da Radiant veren güçlendirme (Magic Weapon, Sacred Weapon…); paket büyülü vuruşu; canavar saldırısında `buyulu: true`.
Saldırı olmayan hasar (düşme, çarpma, yüzey, alan) etkilenmez.

### `cagirma` (Görev MALEK-CAGIRMA, kural sürümü 185+)

184 ve altında alan savaşçıya hiç yazılmaz. Boss ya da birim adına özel kod yok.

| Alan | Değer | Anlamı |
|---|---|---|
| `birim` | canavar kimliği | Çağrılan yaratık (`data/canavarlar-cekirdek.json`: `cekirdek-kulu`, `cekirdek-yankisi`; başka bir canavar da olur) |
| `gorunum` | anahtar ya da farklı anahtarların listesi | `Monster.gorunumler`: jeton, hasar türü, bağışıklık. Liste: her çağrılana birbirinden farklı rastgele biri |
| `sayi` | 1–8 | Bir çağırmada gelen |
| `ilkTur`, `aralik` | 1–20 | Dalga: çağıranın kendi turunun başında (1 ve 4 → 1, 5, 9, 13…) |
| `faz` | 2–4 | Dalga yerine: o faza geçtiği anda bir kez |
| `ustSinir` | 1–16 | Aynı anda sahada en çok; aşan kısım gelmez |
| `yer` | `harita` (varsayılan) \| `yakin` | Haritanın belirme noktaları (`belirme`), yoksa çağıranın en yakın boş yeri; `yakin`: çağıranın yanı; haritada birimin kendi görünümünün noktası varsa orası |
| `can`, `hasarCarpani` | 10–40, 0,25–2 | Ayar düğmeleri; kademe tablosu yazar (`kulCan`, `kulHasarCarpani`) |

- Çağrılan sıradaki ayrı savaşçıdır, çağıranın hemen ardından oynar, belirdiği tur oynamaz (`summon.bekle`), tarafı ayakta tutmaz, çağıran düşünce kaybolur.
- Birim kaydında `basitYz: true` (Kul): yapay zekâsı sade, en yakın düşmana yürür, vurur (yetişemezse Dash); karar süresi için. Yankı olağan kararla oynar.
- Çağıran o anda Incapacitated ya da haritada değilse dalga atlanır, ertelenmez. Yer yetmezse sığan kadarı gelir.
- Harita JSON'unda isteğe bağlı `belirme`: `[[sütun, satır], …]` (1 tabanlı, durulabilir zemin); isteğe bağlı üçüncü öğe görünüm: `[12, 5, "kizil"]` yalnız o görünümün yuvası (Kızıl Kul ve Kızıl Yankı), görünümsüz nokta `yer: harita` satırlarının hepsinin. Yankı (`yer: yakin`) çekilen rengin noktası varsa orada, yoksa ya da yuva doluysa çağıranın yanında belirir. Nokta doluysa en çok 10 ft yakını kullanılır. Yazan haritalar: Kara Malek Krateri'nin yedisi (`harita/malek/izgara/malek-<hâl>.json` `harita.belirme`; `npm run v2-derle` taşır).
- Arayüz: boss kartında geri sayım, bir tur kala uyarı ve belirme yerleri (`cagriSayaclari`).

### `suzulme` (Görev MALEK-CAGIRMA, kural sürümü 185+)

- Var olan süzülme (Kuyruk U1a, `flight.ts` `hovers`): yürüme hızında, en çok 5 ft. Uçurum, yarık, çukur üstünden geçer; zorlu arazi, buz, tuzak işlemez. Lav, asit ve alanlar eskisi gibi işler. Yakın dövüşle vurulur, yüksek zemin almaz ve vermez.
- `hover` işareti: Incapacitated, Prone ya da hız 0 iken düşmez.
- `ucusFt`: kendi turunun başında uçuş etkisi gelir; tur sonunda, harita etkilerinden önce kalkar ve boss 5 ft'e hasarsız iner.
- Yapay zekâ: turunu (ve efsanevi hamlesini) lav, uçurum, yarık, çukur ya da düşman asidi üstünde, ya da partinin yürüyerek ulaşamadığı yerde bitirmez; oraya itilmişse çıkar.

### `buyuSeviyeBagisik` (A2)

N (0–9): karşı taraftan, yapılış seviyesi N ve altı olan büyünün (kullanılan slot; slotsuzda o yapımdaki seviye; cantrip 0) o yaratığa
hiçbir etkisi yok; büyü saldırısı ıska sayılır, kalıcı alanın tetiği alanın slot seviyesiyle. Aynı taraftan gelen büyü takılmaz.
Günlükte `spell_immune`. 184+ (BAGISIK-TEPKI-2): tepkiyle yapılan büyü de (Hellish Rebuke, Counterspell, Hazırla ile salınan) işlemez; istemde yetmeyen
slot kapalı, tepki ve slot harcanmaz. 186+ (HAZIRLA-HEDEF): Fire Shield'ın karşılık hasarı da (yapıldığı slotun seviyesiyle; en az 4) işlemez.
Holy Aura'nın karşılığı 8. seviye büyünündür, eskisi gibi seviyesine bakılmaz.

### `fazlar` (A3)

| Alan | Tür | Ne yapar |
|---|---|---|
| `esik` | 0–1 | Can ⌊maxHp × eşik⌋'e inince geçer; sıradaki geçişin eşiği bir öncekinden küçük olmalı |
| `faz2` alanları | `Faz2Block` | `geciciCan`, `ac`, `saldiri`, `hasar`/`hasarTuru`, direnç/zayıflık/bağışıklık ekle/kaldır, `nefesDoldur`, `nefesAlan`, `efsaneviEk`, `not` ({ tr, en }) |
| `gorsel` | metin | Jeton görseli: `data/boss-gorsel.json` anahtarı, `public/` yolu ya da (kayıtlı canavarda) data URL |
| `hiz` | −120..120, 5'in katı | Yürüme hızı farkı |
| `buyusuzSilah` | `bagisik` \| `direnc` \| `yok` | O fazda A1'i açar ya da kapatır (`yok`); yoksa değişmez |
| `buyuSeviyeBagisik` | 0–9 \| `null` | O fazda A2'yi açar ya da kapatır (`null`); yoksa değişmez |

Geçişler birikimli (değerler bir önceki fazın üstüne); tek komutta birden çok eşik geçilirse sırayla, her biri kendi `phase_changed`
olayıyla (`phase` 2–4, `image`, `speedDelta`, `guard`). Eski `faz2` tek geçişli liste gibi okunur.

### Kayıtlı canavar (Boss atölyesi)

Model `src/app/bossAtolye.ts` `KayitliCanavar`, depolama `src/app/bossAtolyeStore.ts`, ekran `src/screens/BossAtolye.tsx`.

| Alan | Tür | Not |
|---|---|---|
| `id` | `ozel-…` | Kayıt kimliği |
| `sablon` | canavar kimliği \| `null` | SRD ya da özgün şablon; `null` sıfırdan |
| `ad`, `boyut`, `ac`, `hp` | | Ad 1–50, AC 1–30, HP 1–2500 |
| `hiz` | `{ yurume, ucus, yuzme, tirmanma, kazma }` | 0–120 ft, 5'in katı |
| `yetenekler`, `kurtarmalar` | 6 puan (1–30), yetkin kurtarmalar | Kurtarma bonusu = değiştirici + CR'nin yeterlik bonusu |
| `cr` | CR basamağı \| `null` | `null`: canlı tahmin (Multiattack dahil) |
| `saldirilar` | en çok 10: `{ ad, bonus, hasar, tur, menzilli, erimFt, tekrar, buyulu?, kaynak? }` | `tekrar` Multiattack'taki sayı (0 = girmez); `kaynak` şablonun asıl saldırısı (kurtarma, alan, Recharge, ek etki) |
| `direnc`, `bagisiklik`, `zayiflik`, `durumBagisiklik` | listeler | 13 hasar türü, 15 durum |
| `lr` | 0–10 | Legendary Resistance (günde) |
| `buyusuzSilah`, `buyuSeviyeBagisik`, `fazlar` | yukarıdaki gibi | Faz görselleri data URL |
| `kapali` | anahtarlar | Kapatılan şablon yetenekleri: `trait:<ad>`, `ozellik:packTactics\|undeadFortitude\|regeneration`, `yetenek:<id>`, `pasif`, `efsanevi:<id>`, `tepki:<id>`, `buyu` |
| `gorsel` | data URL | Ana jeton görseli (≤ 512 px, ≤ 400.000 karakter) |

Motor (124+): `kayittanCanavar` → `Monster` (`sablon`, `kapali`); savaşçının `monsterId`'si şablon, `ozel: { id, kapali, notlar }`
(`src/battle/ozelCanavar.ts`). Depolama: localStorage `rpg-battle-canavarlarim` (`{ surum: 1, kayitlar }`, en çok 100), görseller
IndexedDB `rpg-battle-canavar-gorsel` (yoksa kayıtta gömülü). Paket dosyası: `{ tur: "dice-and-hex-canavar-paketi", surum: 1, ad,
canavarlar: KayitliCanavar[] }`, en çok 50 canavar, 20 MB.
