# MORA-BAYRAK: `mora-oldu` bayrağını yazmanın en ucuz yolu (öneri; kod yok)

Tarih: 2026-12-06. Durum: **öneri, onay bekliyor**. Taban: `origin/birlesik` (kural sürümü 125, kayıt sürümü 34).

## 1. Bulgu: bayrak bugün hiçbir yerde yok

- `mora-oldu` dizgesi `origin/birlesik`'te ve uzak dalların hiçbirinde geçmiyor (`git grep` bütün `origin/*` dalları; `git log -S` boş).
  Karakol ↔ Lav Salonu kapısı da bu dalda yok: `data/seruven.json` Derinlikler sayfasında (`karakol → mezar → lav`, `mantar`, …)
  bayraklı düğüm ya da bağlantı yok; Karakol'un `floorLink`'i Mezar Labirenti'ne gidiyor. Kapı büyük olasılıkla birleşmemiş
  Derinlikler çalışmasında. Bu belge kapının `SeruvenLink.bayrak` (ya da düğüm `bayrak`) ile `mora-oldu`'yu beklediğini varsayar.
- **Mora** bir canavar değil, karakter kâğıdı düşman: `data/kagit-dusmanlar.json` `kagitlar.mora`, senaryo listesinde `kagit:mora`.
  Savaşta kimliği `mora-<n>` (`src/sim/balance.ts` `participants`: `${id.slice(6)}-${i}` → `mora-1`). Bugün yalnız boss
  ölçümünde (`data/sim-boss.json`, senaryo `col`) ve `src/sim/moraTamGuc.ts`'te.
- Kâğıt düşman `combatantFromSheet` ile kurulur; 0 HP'de canavar gibi hemen ölmeyebilir, `life` `dying`/`stable` kalabilir
  (`src/battle/damage-effects.ts:132-142`). KARAR101'den beri yakın dövüşle 0 HP'ye düşürülen `knockedOut` (bayıltılmış) da olabilir.

## 2. Bayrağın bugünkü akışı (yeniden kullanılacak boru)

1. Savaşta `map_note.flag` → reducer `BattleState.flags`'e ekler (`src/battle/reduce.ts:1035`). Bunu yazanlar yalnız harita
   olayları: gizli nesne bulma (`hiddenObjects.ts:31`), Game Master `reveal_object` (`commands.ts:605`), şelale geçidi
   (`maprules.ts:510`, `forest.ts:409`), donmuş şelale (`highlands.ts:173`). **Ölüm ya da hedef tamamlanması bayrak yazmaz**
   (`goals.ts` `goal_changed` yalnız durum kilitler).
2. Savaş bitince `battleResultCommand` (`src/app/journeyBattle.ts:63-70`) `final.flags`'i `battle_result.flags`'e kopyalar;
   `seruvenResultCommand` (`src/app/seruvenBattle.ts:131-139`) Serüven komutuna taşır.
3. Serüven `battle_result` → olay `seruven_result.flags` → reducer `s.flags`'e birleştirir (`src/journey/seruven.ts:425, 500`).
4. Kapı tarafı: `linkOpen` / `nodeVisible` `s.flags.includes(bayrak)` (`seruven.ts:588-601`).

## 3. Önerilen yol (A): sonuç komutunda veriyle "ölüm bayrağı" — savaş motoruna dokunmaz

`battleResultCommand` biten savaşın `final` durumunu zaten okuyor. Orada, düğümün (ya da senaryonun) verisinde tanımlı
"ölünce bayrak" eşlemesine bakıp `flags`'e ekle:

- **Veri:** `data/seruven.json` ilgili düğümde (Mora'nın olduğu düğüm) isteğe bağlı alan, ör.
  `"olumBayraklari": { "kagit:mora": "mora-oldu" }` (anahtar senaryo listesindeki düşman anahtarı; kodda Mora adı geçmez).
  Alternatif yer: `data/seferler.json` durağı (sefer düğümüyse) — aynı biçim.
- **Kod:** `src/app/journeyBattle.ts` `battleResultCommand` (ya da yalnız Serüven için `seruvenResultCommand`):
  anahtarın kimlik öneki (`mora-`; kâğıtta `kagit:` atılır, canavarda `<id>-`) ile eşleşen düşmanlardan biri "öldü" sayılıyorsa
  bayrağı `flags`'e ekle (yinelenmesiz). Tür alanı `SeruvenNode` (`seruven.ts:39-53`) için 1 satır.
- **Yaklaşık satır:** kod 8–12 (tür 1, yardımcı 5–8, bağlama 2), veri 1, test 20–30 (biten durum fikstürüyle: Mora ölü →
  bayrak var; sağ → yok; bayıltılmış → karar).
- **Kural sürümü:** gerekmez (savaş kuralı değişmiyor, yeni savaş olayı yok).
- **Kayıt sürümü / replay:** savaş olay akışı aynı kalır → savaş replay'i ve sim imzaları değişmez. Serüven tarafında bayrak
  `battle_result` komutunun içinde taşındığı için Serüven olay günlüğünün yeniden oynatılması da aynı sonucu verir (komut
  kaydedilmiş bayrağı taşır, yeniden hesaplanmaz). Eski Serüven kayıtları etkilenmez (alan yoksa davranış aynı).
- **Karar gereken tek nokta — "öldü" ne demek:** öneri `hp <= 0 && !knockedOut` (ölü, ölmekte ya da stabil sayılır; savaş
  bittiğinde kâğıt düşman çoğu kez `dying` kalır). Bayıltılmış Mora'yı (KARAR101) saymamak hikâyeye uygun ("öldürmeden
  geçtin"); istenirse ayrı bayrak (`mora-bayildi`) aynı eşlemeyle eklenebilir. Parti kaybettiği hâlde Mora ölmüşse de bayrak
  yazılır (sonuçtan bağımsız; istenmezse `won` koşulu eklenir — 1 satır).

## 4. Elenen seçenekler

| Seçenek | Ne gerekir | Neden seçilmedi |
|---|---|---|
| B. Hedefe bayrak (`Goal.flag`, `goals.ts` tamamlanınca `map_note.flag`) | `types.ts` Goal alanı, `goalEvents` 3–5 satır; hedef `defeat` + `ids: ["mora-1"]` | Savaş olay akışına yeni olay girer; kullanılan haritada eski replay ile yeni arasında fark (veriye bağlı olduğu için kural sürümü şart değil ama `goals` yalnız tanımlı hedefi olan savaşta çalışır, Lav Salonu'nun VEYA hedefini de değiştirir). A'dan pahalı. |
| C. Ölüm olayında bayrak (savaşçıda `olumBayragi`, `life` → `dead` reducer'ında `flags`) | `Combatant` alanı, reducer/`damage-effects` kancası, kurulumda alanın atanması | Reducer davranışı değişir → kural sürümü kapısı gerekir (`flags` savaş durumunda); kâğıt düşmanın `dying` kalma sorunu burada da var. En pahalı. |
| D. Bayrağı kapının kendisi yerine düğümün `done`'ı ile açmak (`requires: ["<mora düğümü>"]`) | Yalnız veri | Kod sıfır, ama "Mora'yı öldürmeden geçme" (kaçma, bayıltma, atlama) ayrımı kaybolur; Mora düğümü kazanılınca kapı açılır. Ayrım gerekmiyorsa **en ucuzu budur** — onay sorusu olarak bırakıldı. |

## 5. Onay soruları

1. Ayrım gerekli mi? Gerekmiyorsa D (yalnız veri: kapı düğümüne `requires`); gerekiyorsa A.
2. A'da bayıltılmış Mora "öldü" sayılsın mı? (öneri: hayır)
3. Parti bozgununda Mora ölmüşse bayrak yazılsın mı? (öneri: evet)
4. Eşleme yeri: `data/seruven.json` düğümü mü, `data/seferler.json` durağı mı? (öneri: Mora'nın oynandığı düğüm hangisiyse orası)
