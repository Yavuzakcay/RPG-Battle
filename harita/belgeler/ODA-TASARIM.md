# ODA-TASARIM: çevrimiçi oda sistemi (Görev ODA-0)

Durum: **tasarım** (2026-11-27). Bu görevde kod yazılmadı; mekanik, kural sürümü (108) ve kayıt sürümü (`SAVE_VERSION` 28) değişmedi.

**ODA-8 planı (2026-12-19, onaylandı; kararlar §11.17):** masa araçları (GM özet paneli, ortak zar günlüğü, kampanya, notlar, sis, işaret/çizim, hazır karşılaşma,
paylaşım bağlantısı, kendi haritan, yardımcı GM); §11. Kural sürümü, kayıt sürümü ve karakter kayıt sürümü değişmez.

**O1 uygulandı (Görev ODA-1, 2026-11-27):** `src/room/` çekirdeği, bellek ve sekme bağdaştırıcıları, GM "Çevrimiçi aç", oyuncu "Kodla katıl"
+ lobi, salt izleme; sürüm el sıkışması (Karar 3) ve oturum anahtarı O1'de. Belgeden farklar: canlı yapıştırıcı `src/room/canli.ts` yerine
`src/screens/odaCanli.ts` (oturum/günlük metni ekran katmanında, `src/room/` i18n'e bile bağlı değil); `anlik`/`olaylar`/`ozet`'e `donem`
alanı ve `karakter_red` mesajı eklendi; katılımda `kuralSurumuAzami` yerine `kuralSurumu` + `icerik`. Ayrıntı DECISIONS.md ODA-1.

**O2 uygulandı (Görev ODA-2, 2026-11-27):** yerel ağ aktarıcısı (`src/room/aktarici.ts` + `aktariciNode.ts`, `npm run oda-sunucu` =
`scripts/oda-sunucu.ts`, Vite eklentisi), WebSocket bağdaştırıcısı, oyuncu komutu (`auth.ts`, `setDispatchSink`), uzak zar/tepki
istemleri (`RemoteAsker`). Belgeden farklar: sunucu betiği `.ts` (vite-node); aynı kimlikle ikinci bağlantı için `Zarf.bag` (aday bağlantı,
host'un `kabul`'ü bağlar); `istem_iptal` mesajı; oyuncu cihazında ayrı `SavasSurucusu` yerine `dispatch` çıkışı. Ayrıntı DECISIONS.md ODA-2.

**O3 uygulandı (Görev ODA-3, 2026-11-28):** görünüm süzgeci `src/room/view.ts` (madde 1 önerisi: süzme çizimde, ham olaylar herkese;
sıkı mod O5'te ayrı karar). İzleyici cihaza sabit: oyuncu cihazında kendi kopyaları, çevrimiçi host'ta Game Master; tek cihazda yok
(sıradan türeyen perde aynen). HP kademesi izleyiciye bağlı (`oda/active.ts` `setViewerHpVis`; kayda `savedHpVis`), jeton/alan/nesne,
GM tuzak katmanı, oyuncu cihazında olay süzgeci (gizlenen düşmanın hareketi, Stealth/Algı zarları, GM olayları, gizli alan, düşman can
havuzu), oyuncu cihazında GM araçları/kayıt yok. Madde 4 (kullanıcı kararı): paketler oyuna gömülü, sürüm el sıkışmasından `icerik`
kalktı. Ayrıntı DECISIONS.md ODA-3.

**O4 uygulandı (Görev ODA-4, 2026-11-28):** yeniden girişte aynı dönemdeyse yalnız eksik olaylar (`katil.donem`), GM karar menüsü
(bekle / yapay zekâ oynasın / GM oynasın / turu atla; `OdaHost.kararVer`, `autoplayPartyTurn`), host sayfası yenilenince odayı aynı kod ve
anahtarlarla diriltme (`rpg-battle-oda-canli` + `Oda.cevrimici`; diriltilen host farklı dönemle başlar), istemcide kendiliğinden yeniden
bağlanma (ODA-5'ten beri 4 sn × 45), Screen Wake Lock (madde 2), kopukluk rozetleri, sürüm reddinde "Sayfayı yenile" (madde 3; build kimliği + `ozet` hash
O1'den), savaş sonucunun karaktere dönüşü (`karakter_sonuc`, madde 8). Ayrıntı DECISIONS.md ODA-4.

**O5 hazırlığı (Görev ODA-5, 2026-11-28):** madde 6 (yerel ağda uygulama oda sunucusunun kendi `http://` adresinden: lobide
`GET /oda/adres` ile `http://<ip>:<port>/?oda=<kod>` katılım adresi, `?oda=` "Odaya katıl"ı kod hazır açar), madde 7 (GM katılım onayı
`OdaHost.katilimOnayi` + `onay_bekle`/`red{onay}`; aktarıcıda kaynak başına dakikada 20 katılım denemesi ve oyuncu bağlantısı başına mesaj
kovası, `hiz`). `adapters/supabase.ts` yalnız yer tutucu arayüz (bağlanmaz); Supabase/Google girişi sonraya. Ayrıntı DECISIONS.md ODA-5.

**O6 uygulandı (Görev ODA-6, 2026-12-18):** canlı karakter kâğıdı (6a: GM'in kopyadaki değişikliği sahibinin asıl karakterine anında,
oyuncunun kaydı odaya yama olarak; sürüm + üç yönlü birleştirme, aynı alanda GM kazanır) ve özel mesaj (6b: GM ↔ tek oyuncu, herkese,
okundu bilgisi, kopuğa dönünce). Protokol 1 → 2; kural, kayıt ve karakter kayıt sürümü aynı. Ayrıntı §9 ve DECISIONS.md ODA-6.
**O7 uygulandı (Görev ODA-7, 2026-12-18; kullanıcı seçimi Cloudflare Workers + Durable Objects):** `oda-sunucu-cf/` (Worker + oda başına
Durable Object, çekirdek `aktarici.ts` aynen), internet bağdaştırıcısı `src/room/adapters/internet.ts`, 8 karakter kod, GM anahtarı (özeti
sunucuda), 24 saat bekleme, Sustur/Bildir, internette katılım onayı varsayılan açık. Belgeden farklar ve ayrıntı §10.6; kurulum ve dağıtım
adımları `oda-sunucu-cf/README.md`.

Amaç: Game Master'ın savaşta yaptığı her değişiklik oyuncuların cihazına anında yansısın. Her oyuncu kendi karakterini kendi
cihazından oynasın. İlk sürümde hesap yok, katılım oda koduyla. Google/Supabase girişi en son, yalnız bir bağlantı türü olarak eklenir.
Ağ katmanı bu yüzden değiştirilebilir olmalı.

Bu belge bugünkü kodun üstüne kurulur:

- yerel oda kaydı `src/oda/`: `Oda.kod` alanı şimdilik boş; kurallar, HP görünürlüğü ve savaş kilidi burada,
- tek komut yolu `execute` → olaylar → `applyEvent` (`src/battle/reduce.ts`), `replay(events)`,
- komut bağlamı `CommandContext { playerId, isGm }` ve `canControl` (`src/battle/common.ts`),
- zar defteri `NeedDice`/`NeedReaction`/`runStep` (`src/rules/manualDice.ts`),
- savaş kaydı (`src/app/battleSave.ts`: olay günlüğü + `content` + `hp`).

---

## 0. Verilen kararlar ve bu belgedeki yorumu

| Karar | Belgedeki karşılığı | İtiraz / ek |
|---|---|---|
| Yetkili taraf GM cihazı (host) | Yalnız host `execute` çalıştırır. İstemciler komut gönderir, olayları alır, kendi reducer'larıyla uygular. Aktarıcı sunucu oyun mantığı çalıştırmaz, yalnız iletir. | Yok. |
| 6 haneli oda kodu, hesapsız | Kodu host üretir (`100000–999999`: baştaki sıfır yazarken kaybolmasın diye `0` ile başlamaz). İstemci kimliği anonim `istemciId` (cihazda saklanır). Host katılımda bir de **oturum anahtarı** verir; yeniden girişte ikisi birlikte istenir. | **Ek:** `istemciId`'yi istemci kendisi söyler. Anahtar olmazsa başka bir cihaz aynı kimliği söyleyip kopan oyuncunun karakterini ele geçirebilir. Bu yüzden anahtar şart. |
| Oyuncu karakterini kendi cihazında seçer, GM'e kopya gönderir | `karakter_gonder` mesajı `SavedCharacter` kopyası taşır. GM tarafında `characterProblems` ile doğrulanır, oda partisine **kopya** olarak girer (oyuncunun asıl kaydı onun cihazında kalır). | **Ek:** karakter, GM cihazında olmayan bir dış paket alt sınıfı kullanabilir. Bkz. Karar bekleyen 4. Savaş sonucu karaktere geri yazılmalı. Bkz. Karar bekleyen 8. |
| Zarlar GM cihazında atılır, `dice_rolled`'a yazılır | Host'un kaydedici Rng'si (`recordingRng`) bütün otomatik zarları atar. Zar modu "yalnızca oyuncular"/"herkes" iken oyuncunun zarı (`NeedDice`) **o oyuncunun cihazından** istenir. Girilen değer host'a gelir, adım aynı defterle yeniden çalışır. Sonuç her durumda `dice_rolled` olayıdır. | Yok. Fiziksel zarda değeri oyuncu girer ama zarı yine host kaydeder. |
| Kurallar savaş başında kilitlenir | `battle_started.state.kuralSurumu`, `ruleToggles`/`ruleParams` ve oda `kilit`'i (`lockRoom`) aynen kullanılır. İstemci kural değiştiremez (komut yok). | Yok. |
| Kopan oyuncu aynı kodla geri girer; GM isterse "Yapay zekâ oynasın" | O4: GM'e karar menüsü çıkar (bekle / yapay zekâ / GM oynasın / turu atla). Yapay zekâ host'ta `chooseCommand` ile oynar. | Yok. |
| Her istemcide reducer | Korundu: istemci olay günlüğünü uygular, durumu host'unkiyle bire bir aynıdır. | **İtiraz (kısmi):** her istemcide tam durum olunca gizli bilgi (düşman HP'si, gizlenen düşmanın yeri) oyuncu cihazının belleğinde de durur. Görünüm süzgeci yalnız çizimi gizler; tarayıcı araçlarıyla okunabilir. Ev masası için kabul edilebilir. Yabancılarla internette oynanacaksa yetmez. Bkz. §4.4 ve Karar bekleyen 1. |
| Kod `src/room/` | Ağ katmanı `src/room/` (saf). Yerel oda kaydı `src/oda/` olduğu gibi kalır; `src/room/` onu içe aktarır. | Yok. İki klasör bilerek ayrı: `oda` = kayıt, `room` = ağ. |

---

## 1. Mimari özet

```
 Oyuncu cihazı (istemci)                 GM cihazı (host, yetkili)                    Diğer istemciler
 ───────────────────────                 ────────────────────────────                 ────────────────
 kullanıcı dokunur
   └─ Command ──── komut{istekId,cmd} ──▶ yetki (gönderen → ctx)
                                         execute(state, cmd, ctx, rng)
                                           ├─ NeedDice ── zar_iste ──▶ (zarı atacak oyuncu)
                                           ├─ NeedReaction ── tepki_sor ──▶ (tepki sahibi)
                                           └─ ok: events
                                         seq += events.length; günlüğe ekle; kaydet
 applyEvent ◀──────── olaylar{ilkSeq,events} ── yayın ─────────────────────────────▶ applyEvent
 görünüm(state, izleyici) → çizim                                                     görünüm(...) → çizim
```

- **Tek yetkili.** Durumu yalnız host'un `execute`'u değiştirir. İstemci hiçbir zaman olay üretmez. İstemci "tahmin edip önden uygulama" (iyimser güncelleme) da yapmaz: komutu gönderir, "bekleniyor" gösterir, host'tan olay gelince çizer. Yerel ağda gecikme birkaç ms olduğu için bu yeter, ayrışma riski de yok.
- **Önizleme istemcide.** Hamle önizleme kartı, menzil, hedef listeleri (`previewCommand`, `attackChoices`, `spellTargets` kuru çalıştırması) istemcide yerel durumla hesaplanır. Bu olay üretmez, ağa gitmez. Durum aynı olduğu için önizleme host'takiyle aynı çıkar.
- **Sıra numarası (`seq`).** Host'un olay günlüğündeki sıradır: `battle_started` = 0, sonraki her olay +1. Her `olaylar` mesajı `ilkSeq` ve olay listesini taşır. İstemci kendi `sonrakiSeq`'ini tutar:
  - `ilkSeq === sonrakiSeq` ise olayları uygular, sayacı ilerletir;
  - `ilkSeq < sonrakiSeq` ise (yinelenen) zaten uygulanmış kısmı atlar;
  - `ilkSeq > sonrakiSeq` ise (boşluk var) uygulamaz, `yakala{sonSeq}` ister.
- **Eşitleme = anlık durum + olay günlüğü.** Host istemciye bir tabanla ondan sonraki olayları gönderir (`anlik`, §3). Varsayılan taban: **tam olay günlüğü** (`seq 0..N`). İstemci bunu `restoreSession` ile aynı yoldan (`migrateFlippedMaps` → `replay`) kurar. Böylece savaş günlüğü (`describeEvents`) de eksiksiz çıkar. Günlük çok büyürse (eşik O1'de ölçülecek, öneri 2 MB) taban `BattleState` anlık görüntüsüne geçer: `{ tabanSeq, durum, sonOlaylar }`. Bu durumda günlükte yalnız son olaylar görünür. `BattleState` düz JSON'dur (`Set`/`Map` yok), doğrudan gönderilebilir.
- **Geç katılan.** Savaş sürerken katılan yeni istemci `anlik` alır. Kendi karakteri savaşta değilse **izleyici** olur; savaşa karakter eklemek kurulum işidir (bkz. Karar bekleyen 8 notu).
- **Yeniden bağlanan.** `katil{istemciId, anahtar, sonSeq}` gönderir. Host, `sonSeq`'ten sonrası günlükte varsa yalnız eksik `olaylar`'ı, yoksa `anlik` gönderir. Kopukken host'ta oyun sürmüş olabilir (GM'in kararıyla); istemci yalnız yakalar.
- **Durum özeti.** Host her K komutta bir (öneri 20) `ozet{seq, hash}` yayar. Hash, durumun kanonik JSON'undan hesaplanır; çizim için tutulan alanlar hariç tutulur. İstemci kendi hash'ini karşılaştırır, tutmazsa `yakala{sonSeq:-1}` ile tam anlık durum ister. Farklı uygulama sürümü ya da reducer hatası ancak böyle yakalanır. Testte sessizce geçmesin diye hata olarak loglanır.
- **Savaş öncesi (lobi).** Oda üyeleri, karakter kopyaları ve oda ayarlarının özeti savaş olayı değildir. Bunlar ayrı `oda_durumu` mesajıyla gider (`src/oda/model.ts` alanlarından türetilir). Savaş kurulumu (`status: 'setup'`, jeton yerleştirme) ise zaten olaylarla yürür; oyuncular kurulumu da canlı izler.
- **Kayıt.** Yalnız host kaydeder: mevcut `SAVE_KEY` + oda `kilit`'i. Kayıt biçimi aynı, **kayıt sürümü değişmez**. Host sayfası yeniden açılınca savaş kayıttan devam eder, aynı kodla oda yeniden açılır, istemciler yeniden bağlanır (O4). İstemciler isterse son günlüğü yalnız hızlı yeniden bağlanma için önbellekte tutar; bu bir kayıt sayılmaz.
- **Yapay zekâ turları.** Host'ta bugünkü gibi `autoplayEnemyTurns` çalışır; her komutun olayları ayrı `olaylar` mesajıyla yayılır, istemcide de animasyon sırası korunur. "Yapay zekâ oynasın" olarak işaretlenmiş parti karakteri için host `chooseCommand` çalıştırır. Bu işaret oda/host durumudur, savaş olayı değildir; kural ve kayıt sürümü değişmez.
- **Sürüm el sıkışması.** `katil` şunları taşır: `protokol` (`ODA_PROTOKOL` 1), `uygulama` (build kimliği; Vite `define` ile üretilir) ve `kuralSurumuAzami` (`defaultRuleVersion()`). Host aynı build'i ister, farklıysa `red{neden:'surum'}` döner (bkz. Karar bekleyen 3). **Görev SAGLAMLIK (2026-12-24):** build yerine motorun ve kural verisinin özeti (`motor`) karşılaştırılır, `red.eski` hangi sayfanın eski olduğunu söyler (`host`/`istemci`, derlenen commit'in zamanından); yalnız arayüzü değişen yayın odayı ayırmaz.

---

## 2. Bağlantı arayüzü: `RoomTransport`

Oyun kodu yalnız bu arayüzü görür. Aktarıcı mesajın içine bakmaz, yalnız zarfı (`kime`) okur.

```ts
// src/room/transport.ts (saf; React/DOM yok — tarayıcı API'si yalnız bağdaştırıcıda)
export type Rol = 'host' | 'oyuncu' | 'izleyici';
export interface Uye { istemciId: string; rol: Rol }

export interface Zarf {
  oda: string;            // 6 haneli kod
  kimden: string;         // gönderen istemciId (aktarıcı doldurur/denetler; istemcinin yazdığına güvenilmez)
  kime?: string;          // yoksa: host'tan herkese yayın / istemciden host'a
  m: OdaMesaji;           // §3
}

export type BaglantiDurumu =
  | { tur: 'baglaniyor' } | { tur: 'bagli' } | { tur: 'koptu'; neden: string }
  | { tur: 'uye_geldi'; uye: Uye } | { tur: 'uye_gitti'; istemciId: string }
  | { tur: 'kod_dolu' } | { tur: 'oda_yok' };

export interface RoomTransport {
  readonly tur: 'bellek' | 'sekme' | 'yerel-ag' | 'supabase';
  /** Host için: kodu sahiplenir (dolu ise `kod_dolu`). Oyuncu için: odaya bağlanır (yoksa `oda_yok`). */
  katil(kod: string, uye: Uye): Promise<void>;
  /** `kime` verilmezse: host gönderiyorsa herkese, istemci gönderiyorsa host'a. */
  gonder(m: OdaMesaji, kime?: string): void;
  dinle(fn: (z: Zarf) => void): () => void;
  durum(fn: (d: BaglantiDurumu) => void): () => void;
  ayril(): Promise<void>;
}
```

Bağdaştırıcılar:

| | Kullanım | Uygulama | Varlık algısı (kopma) |
|---|---|---|---|
| **bellek** (yalnız test) | vitest: host + N sanal istemci tek süreçte | `bellekHub()` → her üyeye bir `RoomTransport`. Mesajı sıraya koyar; testte elle boşaltılır, kasıtlı düşürme/geciktirme/çoğaltma kancası var (`hata: { dusur, cogalt, geciktir }`) | `hub.kopar(id)`, `hub.bagla(id)` |
| **(a) sekme** BroadcastChannel | Aynı tarayıcıda sekmeler: geliştirme, "GM bilgisayarda + oyuncu sekmesi", O1 deneyleri | Kanal `dice-hex-oda-<kod>`. Host kanalda kodu sahiplenir: `kim_var` sorar, 300 ms yanıt gelmezse kod onundur. Zarf olduğu gibi gönderilir (yapısal kopya) | Her üye 5 sn'de bir `nabiz` atar, 15 sn duyulmayan "koptu" sayılır. `pagehide`'da `ayril` |
| **(b) yerel-ağ** WebSocket aktarıcı | Aynı Wi-Fi'daki cihazlar | Bilgisayarda `npm run oda-sunucu` (`scripts/oda-sunucu.mjs`, node): **tek port**ta hem `dist/`'i sunar hem `/oda` yolunda WebSocket aktarır. Açılınca yerel IP adreslerini ve bağlantı adresini yazar (`http://192.168.x.x:5180`). Telefonlar uygulamayı bu adresten açar, böylece aynı köken olur, CORS ve karışık içerik sorunu çıkmaz. Sunucu oda kodu → {host, istemciler} eşlemesini tutar, `kimden`'i soket kimliğinden **kendisi** yazar, mesajı iletir. Kalıcılık ve oyun mantığı yok. Geliştirmede aynı aktarıcı Vite eklentisiyle `npm run dev -- --host`'a da takılır (`configureServer` upgrade). | WebSocket kapanışı + 15 sn ping/pong. Sunucu `uye_gitti` yayar |
| **(c) supabase** Realtime | İnternet üzerinden (O5) | Yer tutucu: kanal `oda:<kod>`, Broadcast mesajları, Presence ile varlık. Kimlik anonim oturum, sonra Google girişi. Mesaj boyutu sınırı yüzünden `anlik` parçalı gönderilir (`parca i/n`, §3). Ayrıntı O5'te. | Presence |

Seçim arayüzde tek yerde yapılır (`baglantiSec(ayar)`). Oyun kodu hangi bağdaştırıcıda olduğunu bilmez.

---

## 3. Mesaj protokolü

Bütün mesajlar `{ t: <tür>, ... }` biçiminde düz JSON'dur. Doğrulayıcı `src/room/protocol.ts` `mesajMi(x)` bilinmeyen türü, eksik alanı ve aşırı boyutu (öneri 4 MB) reddeder. Bozuk mesaj sessizce atılır, testte sayılır.

**İstemci → host**

| Tür | Alanlar | Not |
|---|---|---|
| `katil` | `istemciId`, `ad`, `anahtar?`, `sonSeq?`, `protokol`, `uygulama`, `kuralSurumuAzami` | İlk giriş anahtarsızdır. Yeniden girişte anahtar ve `sonSeq` gelir. |
| `karakter_gonder` | `kopya: SavedCharacter`, `paketler?: PaketJson[]` | Yalnız lobi/kurulumda. Kopya `characterProblems` ve dış içerik şemasıyla doğrulanır. |
| `karakter_geri_al` | `karakterId` | Lobide partiden çıkma (`leaveRoom`). |
| `komut` | `istekId`, `cmd: Command`, `tabanSeq` | `istekId` istemcide benzersizdir; host istemci başına son 64'ünü tutar, aynısı gelirse ilk sonucu yeniden yollar (çift dokunuş, yeniden gönderim). `tabanSeq` yalnız bilgi amaçlı; motor komutu güncel durumda yine doğrular. |
| `zar_cevap` | `istekId`, `degerler: number[]` \| `otomatik: true` | Yalnız `zar_iste` gönderilen istemciden kabul edilir. |
| `tepki_cevap` | `istekId`, `cevap: ReactionAnswer` | Yalnız `tepki_sor` gönderilen istemciden kabul edilir. |
| `yakala` | `sonSeq` (−1 = tam anlık) | Boşluk ya da özet tutmazlığında. |
| `ayril` | — | Bilerek çıkış. HIZALANMA-DUZENLE'den beri karakteri odaya üye olan oyuncu yalnız kopuk sayılır (§10.7). |
| `nabiz` | — | Yalnız aktarıcı varlık algısı yapamıyorsa (sekme). |

**Host → istemci(ler)**

| Tür | Kime | Alanlar |
|---|---|---|
| `kabul` | katılana | `istemciId`, `anahtar`, `rol`, `karakterler: string[]` (yönettiği savaşçıların `ownerId`'leri) |
| `red` | katılana | `neden: 'surum' \| 'anahtar' \| 'dolu' \| 'kilitli' \| 'kapali'`, `ayrinti?` |
| `oda_durumu` | herkes | `ad`, `asama: 'lobi' \| 'kurulum' \| 'savas' \| 'bitti'`, `uyeler: {istemciId, ad, rol, bagli, karakterler}[]`, `kurallarOzeti` (`rulesSummary`), `hpGorunurluk`, `zarModu`, `yzKarakterler: string[]` |
| `anlik` | katılana / yakalayana | `seq`, `olaylar: BattleEvent[]` **ya da** `{ tabanSeq, durum, sonOlaylar }`; büyükse `parca: {i, n, kimlik}` |
| `olaylar` | herkes | `ilkSeq`, `olaylar: BattleEvent[]`, `istekId?` (komutun sahibi kendi isteğini tanısın), `kimden?` (komutu gönderen istemci) |
| `komut_red` | gönderene | `istekId`, `neden: 'yetki' \| 'gecersiz' \| 'bekle' \| 'izleyici'`, `hata?` (motorun `fail` metni; `reasons.ts` ile okunur ad) |
| `zar_iste` | zarı atacak oyuncu | `istekId`, `istek: DiceRequest`. Ötekilere yalnız `bekleniyor{kim, tur:'zar'}` gider, içerik gitmez. |
| `tepki_sor` | tepki sahibi | `istekId`, `istek: ReactionRequest`, `sureMs` (öneri 20 000; dolunca motorun `suggested` önerisi). Ötekilere `bekleniyor{kim, tur:'tepki'}`. |
| `ozet` | herkes | `seq`, `hash` |
| `uye_durumu` | herkes | `istemciId`, `bagli`, `karar?: 'bekle' \| 'yz' \| 'gm'` (O4) |
| `karakter_sonuc` | karakterin sahibi | `karakterId`, `durum` (savaş sonu HP/kaynak/slot/Exhaustion; bkz. Karar bekleyen 8) |
| `oda_kapandi` | herkes | `neden` |

**Kopma ve yeniden bağlanma akışı**

1. Aktarıcı `uye_gitti` bildirir ya da nabız gelmez. Host üyeyi `bagli:false` yapar, `uye_durumu` yayar.
2. Sıra o oyuncunun karakterine gelmişse host bekler ve GM'e karar menüsünü açar (O4): **Bekle** / **Yapay zekâ oynasın** / **GM oynasın** (GM o turu kendi cihazından yönetir) / **Turu atla** (`end_turn`).
3. O oyuncuya açık bir `zar_iste`/`tepki_sor` varsa: tepki süre dolunca öneriyle, zar GM'in "otomatik at" düğmesiyle çözülür.
4. Oyuncu geri gelince `katil{istemciId, anahtar, sonSeq}` gönderir → `kabul` + eksik `olaylar` ya da `anlik`. Karar `yz` ise sıradaki turdan itibaren kontrol oyuncuya döner. O an oynanan turu yapay zekâ bitirir.

**Yetki reddi:** motor çalışmaz, olay üretilmez, yalnız `komut_red` döner. Aynı istemciden art arda gelen yetkisiz komutlar sayılır; 20'yi geçince GM'e bir uyarı satırı düşer (kötü niyet ya da hata).

---

## 4. Filtreli görünüm ve yetki

### 4.1 İzleyici modeli

Tek ekranda "kimin gözünden" bilgisi bugün sıradaki savaşçıdan türetiliyor (`src/ui/stealthView.ts` `viewerOf`). Ağda bu bilgi
cihaza sabitlenir:

```ts
// src/room/view.ts (saf)
export type Izleyici =
  | { tur: 'gm' }                                         // her şeyi görür (+ "Gizli alanlar" / gizli jeton anahtarları)
  | { tur: 'oyuncu'; ownerIds: string[]; savasciIds: string[] }  // kendi savaşçıları + aynı taraf
  | { tur: 'izleyici' };                                  // oyuncu görünümü, kendi savaşçısı yok
export function izleyiciGorunumu(state: BattleState, iz: Izleyici): GorunumBayraklari;
```

Çizim katmanı (`MapBattle`, jeton, günlük, önizleme, çekmece) bugünkü `viewerOf(state)` yerine bu izleyiciyi alır. Tek cihazda
izleyici yine sıradakinden türer, yani davranış değişmez.

### 4.2 Gizlenecek bilgi: motorda ne var, ne eksik

| Bilgi | Bugün var | Eksik (ağ için) |
|---|---|---|
| **Düşman HP'si** | 4 kademe `gizli/etiket/yuzde/tam` (`src/oda/active.ts` `HpVis`, `src/oda/hp.ts` `hpBand`/`hpBarFraction`); oda ayarı `hpGorunurluk`, kayıtta `hp`; yalnız arayüz. | Kademe tek global değişkende (`enemyHpVis()`): GM de aynı kademeyi görüyor. İzleyiciye bağlanmalı (`gm` → `tam`). Günlük satırlarında sayıyla hasar ve kalan HP (`src/ui/log.ts`), hasar sayıları (`damageFloats`), hamle önizleme kartındaki hedef HP'si, çekmece/stat kartındaki azami HP ve `hp_pool_*` olayları da aynı kademeye göre süzülmeli. Bu yerlerin tamamı O3'te taranıp listelenecek. |
| **Gizli tuzak** | Bulunmamış tuzak kimseye çizilmiyor (Bilinen eksikler: "GM'e gizli tuzak görünümü: yok"). Oyuncu tarafı bu yüzden zaten güvenli. | GM görünümünde tuzak katmanı yok; ağda GM'in tuzağı görebilmesi gerekiyor. Tuzak verisi harita kuralında, yani her istemcinin durumunda da duruyor (§4.4). |
| **Gizli nesne** | `concealed(state, o)`, `objectShown(state, o, gmView)` (`src/battle/hiddenObjects.ts`), `shownTerrainName`; bulunca `object_changed.found`. | `gmView` bugün ekran anahtarı; izleyiciden gelmeli. Başka eksik yok. |
| **Gizli alan** | Taraf düzeyinde `zoneShownTo(state, z, side, showAll)`, yaratık düzeyinde `zoneKnownBy(z, c)` (`src/battle/hiddenZones.ts`): Spike Growth kamuflajı `hiddenFrom`/`seenBy`, Phantasmal Force `visibleTo`; fark edince `zone_spotted`. | Oyuncu görünümü taraf düzeyinde: Phantasmal Force hedefinin yanılsamasını partinin bütün cihazları görüyor. İzleyicinin kendi savaşçılarıyla `zoneKnownBy` kullanılmalı (öneri: yanılsama yalnız hedefin oyuncusunda). Alan olayları (`zone_created`) günlükte de süzülmeli. |
| **Gizlenen düşmanın yeri** | Gözlemciye göre `hiddenTo` (`src/battle/k74Surum.ts`, Truesight dahil), `knowsWhere`, `canSeeTarget` (`src/battle/sight.ts`), `canSee` (`maprules.ts`); arayüzde `tokenView` → `invisible` (`stealthView.ts`). Hedef listeleri gizleneni dışlıyor (`ReadyPanel`). | `tokenView` izleyici parametresi almıyor. Gizli düşmanın `moved` yolu animasyonda ve günlükte ("X yürüdü") görünüyor; ses ve efekt (`fxShots`) de konum veriyor. Bunlar izleyiciye göre süzülmeli: görünmeyen yaratığın olayı "bir şey hareket etti" kalıbına iner ya da hiç çizilmez. Karanlıkta görülmeyen düşman için savaş sisi yok (tek ekranda herkes her jetonu görüyor). Öneri: ilk sürümde yalnız Hide/`hidden`; karanlık sisi sonra, ayrı karar. |
| **GM notları** | Büyü kartı/günlükte `gmNote`, `sigmayan` (`sigmayanNote`); Game Master panelleri (Hedefler, Gruplar/devriye rotası, Kural paneli, Nesne aracı) ayrı ekran ve rota. | Günlük girdilerinde görünürlük etiketi yok (`src/ui/logEntries.ts`). `gmOnly` sınıflandırması eklenmeli: GM notu, uyuyan grubun pasif Algı zarları, `dragon_perception`, `rouse_roll`, devriye (`patrol_moved` gizli grupta), alarm hazırlığı. GM panelleri oyuncu cihazında hiç yüklenmez. |
| **Sırası gelmemiş fiziksel zar** | Zar modu `askFor(mode, isPlayer)`, `NeedDice`/`DiceRequest`, `rollTag(rng, {by, kind})` etiketi, `dice_rolled`. Zar ancak adım bitince olaya yazılıyor. | İstek yalnız sahibine gider (§3), içerik başkasına sızmaz. `isPlayer` bugün "parti mi"; ağda "hangi istemci" sorusuna dönüşmeli (`ownerId` → istemci). GM'in gizli zarları (gizlenen düşmanın Stealth toplamı, GM'in `skill_check`'i) `dice_rolled` ile herkese gidiyor: oyuncu görünümünde zar animasyonu ve değeri `kind`'a göre gizlenmeli (liste O3'te). |
| **Yetki** | `canControl(c, ctx)`: parti savaşçısı `c.ownerId === ctx.playerId`, düşman/masum `ctx.isGm` (`src/battle/common.ts`); GM komutları `commands.ts`'te `ctx.isGm` denetimi; çağrılan yaratık sahibinin `ownerId`'sini alır (`summons.ts`); Dominate'te `allegiance` ile `ownerId` yönetene geçer; kontrollü binek `controlledBy`. | Arayüz bugün bağlamı komuttan türetiyor (`src/ui/session.ts` `contextFor`, `dispatch`). Kuru çalıştırmalar `isGm: true` veriyor (`hud.ts` `spellTargets`). Host bağlamı **gönderen istemciden** kurmalı, istemcinin söylediği bağlama asla güvenmemeli: `ctx = { playerId: cmd'nin savaşçısının ownerId'si, isGm: false }`, ama yalnız o `ownerId` istemcinin `karakterler`'indeyse. `actorId`'siz komutlar ve kurulum komutları yalnız GM'den. Zar ve tepki yanıtları yalnız sorulan istemciden. İzleyici hiç komut gönderemez. "Yapay zekâ oynasın" işaretli karakterin komutu oyuncudan gelirse reddedilir (`bekle`). |

### 4.3 Bir oyuncu başkasının komutunu gönderemez

Host'taki denetim sırası (`src/room/auth.ts`, saf):

1. Gönderen bağlı mı ve rolü `oyuncu` mu? Değilse `izleyici`.
2. Komutun `actorId`'si var mı? Yoksa yalnız GM gönderebilir.
3. `state.combatants[actorId].ownerId` gönderenin `karakterler` listesinde mi? Değilse `yetki`. (Çağrılan yaratık sahibinin `ownerId`'sini taşır; Dominate edilen yaratığınki yöneteninki olur.)
4. Karakter yapay zekâya verilmişse `bekle`.
5. `execute(state, cmd, { playerId: ownerId, isGm: false }, rng)` çalışır. Motorun kendi denetimleri (sıra, eylem ekonomisi, `canControl`) ikinci kat olarak kalır.

### 4.4 Gizliliğin düzeyi

İki kademe var.

- **Görünüm süzgeci** (O3, önerilen ilk sürüm): ham olaylar herkese gider, bütün süzme `src/room/view.ts` ile çizimde yapılır. Durum bire bir aynı kalır, önizleme doğru çalışır, replay testi basit olur. Bedeli: oyuncu cihazının belleğinde gizli bilgi de durur.
- **Sıkı mod** (sonra, isteğe bağlı): host her oyuncuya **izdüşürülmüş durum** (`izdus(state, izleyici)`) ile yalnız onun görebileceği olayları gönderir. İstemci reducer çalıştırmaz, yamayı uygular. Bunun bedelleri:
  - önizleme gizli bilgiye ihtiyaç duyarsa host'a sorulmalı,
  - durum ayrışma testi izdüşüm üzerinden yapılır,
  - host her komutta oyuncu başına izdüşüm ve fark hesaplar.

  İki kademede de süzme kuralları aynı saf fonksiyondadır, bu yüzden sıkı mod sonradan eklenebilir.

---

## 5. Kod yerleşimi ve paket boyutu

```
src/room/                    saf; React, DOM, localStorage yok (tarayıcı API'si yalnız bağdaştırıcı dosyalarında)
  transport.ts               RoomTransport, Zarf, BaglantiDurumu (yalnız tipler + yardımcı)
  protocol.ts                OdaMesaji birleşik tipi, ODA_PROTOKOL, mesajMi() doğrulayıcı, boyut sınırı, parçalama
  code.ts                    kodUret(rng) (6 hane), kodGecerli()
  host.ts                    OdaHost: üyeler, anahtarlar, seq günlüğü, komut kuyruğu (tek tek), istekId önbelleği,
                             NeedDice/NeedReaction yönlendirme, ozet, yakalama; execute'u enjekte alır (Rng de enjekte)
  client.ts                  OdaIstemci: sonrakiSeq, boşluk/yinelenen, anlik kurma (restoreSession yolu), bekleyen istekler
  auth.ts                    yetki denetimi (§4.3)
  view.ts                    Izleyici, izleyiciGorunumu, olay/günlük süzgeci (§4.2)
  hash.ts                    kanonik JSON özeti (ozet mesajı)
  adapters/
    memory.ts                bellekHub (test; hata enjeksiyonu)
    broadcast.ts             (a) BroadcastChannel
    websocket.ts             (b) tarayıcı WebSocket istemcisi
    supabase.ts              (c) yer tutucu (O5; SDK tembel import)
scripts/oda-sunucu.mjs       (b) aktarıcı + dist/ sunucusu (node; pakete girmez); package.json "oda-sunucu"
src/screens/                 OdaScreens.tsx'e "Çevrimiçi aç" (kod gösterir) ve "Kodla katıl"; yeni OdaLobi.tsx (tembel)
src/ui/                      MapBattle'a sürücü: `SavasSurucusu` (yerel = bugünkü dispatch; uzak = OdaIstemci.gonder);
                             izleyici prop'u; bağlantı/bekleniyor rozeti
src/i18n/strings.ts + .en.ts metinler (iki dosyaya birlikte)
```

- **Sınırlar.** `src/room/*` motoru (`execute`, `applyEvent`, `replay`) içe aktarır. Motor `src/room/`'u hiç içe aktarmaz. `src/oda/model.ts` yerel kayıt olarak kalır. Çevrimiçi parti girdisi (`{ karakterId, istemciId, kopya }`) O1'de bu modele eklenir ve `ODA_SURUM` 1 → 2 olur. Bu oda kaydının sürümüdür; savaş kaydı ve kural sürümü değişmez.
- **Tembellik.** `src/room/` yalnız tembel ekranlardan (`OdaKur`/`OdaKatil` zaten `lazy`, yeni `OdaLobi`) ve savaş parçasından dinamik `import()` ile yüklenir. Ana parça (`App.tsx`, giriş ekranı) `src/room/`'u statik içe aktarmaz. Supabase SDK yalnız (c) seçilince indirilir.
- **Paket bütçesi.** Ana parçaya etki ≈ 0 kB; yalnız menüdeki metinler, hedef ≤ 2 kB. Denetimi `scripts/paket-siniri.mjs` yapar (500 kB, şu an ≈457 kB). `src/room/` tahmini 25–40 kB, ayrı parçada.

---

## 6. Test planı

Hepsi vitest, node ortamı; görsel yok. Tohumlu Rng (`seeded`) ve `scripted` kullanılır.

1. **Protokol** (`protocol.test.ts`): her mesaj türü için geçerli ve bozuk örnek, boyut sınırı, parçalama/birleştirme.
2. **Bire bir replay** (`host.test.ts`): `bellekHub` + host + iki sanal istemci (A: `pc1`, B: `pc2`) + GM. Aynı komut dizisi (kurulum, hareket, saldırı, büyü, düşman yapay zekâ turları) aynı tohumla iki kez oynanır: (i) tek cihaz `dispatch` yolu, (ii) oda üzerinden. Beklenen:
   - host durumu ≡ (i)'nin durumu,
   - A'nın durumu ≡ B'nin durumu ≡ host durumu (`toEqual`),
   - `replay(host.olaylar)` ≡ host durumu,
   - olay günlükleri bire bir aynı.
3. **Yetki** (`auth.test.ts`): A, B'nin savaşçısı için komut gönderir → `komut_red{yetki}`, olay yok, seq değişmez. Oyuncu GM komutu (`set_hp`, `place_surface`, `actorId`'siz) gönderir → red. İzleyici komut gönderir → red. Çağrılan yaratığı sahibi yönetir, başkası yönetemez. Başkasına sorulmuş `zar_cevap`/`tepki_cevap` → yok sayılır.
4. **Zar ve tepki uzaktan:** zar modu `players`; A'nın saldırısı `NeedDice` → yalnız A'ya `zar_iste` gider, B'ye yalnız `bekleniyor`. A değer girer → sonuç, aynı değerlerle yerel `enterDice` yolunun sonucuyla aynı. Tepki sorusu süre dolunca `suggested` uygulanır.
5. **Ağ hataları:** hub mesaj düşürür → istemci boşluğu fark eder, `yakala` ister, sonunda durum eşit. Mesaj çoğaltma → yinelenen atlanır. `istekId` tekrarı → komut bir kez çalışır.
6. **Kopma ve yeniden bağlanma** (`reconnect.test.ts`): A savaş ortasında kopar, host 10 komut daha işler (GM kararı `yz`: A'nın turunu `chooseCommand` oynar). A doğru anahtarla döner → eksik olaylar → durum eşit. Yanlış anahtar → `red{anahtar}`. Günlük eşiği aşılınca `anlik` durum tabanına geçer, yine eşit.
7. **Geç katılan:** savaş 30 olay ilerledikten sonra katılan izleyici `anlik` ile kurar → eşit.
8. **Özet:** istemci durumunu elle bozan test → `ozet` tutmaz → tam anlık → düzelir.
9. **Görünüm süzgeci** (`view.test.ts`, O3): her gizli bilgi türü için bir sahne (gizlenen düşman, Spike Growth, Phantasmal Force, gizli nesne, `hpGorunurluk` 4 kademe, GM notlu günlük girdisi, gizli `dice_rolled`). GM izleyicisi görür, oyuncu izleyicisi görmez, kendi gizlenen savaşçısı "hidden-own" çizilir.
10. **Bağdaştırıcılar:** `broadcast.test.ts` (node 22'de `BroadcastChannel` global, iki örnek); `websocket.test.ts` (O2) `scripts/oda-sunucu.mjs`'yi rastgele portta başlatır, iki istemciyle 2. testi tekrarlar.
11. **Uçtan uca (elle/betik, `npm test` dışında):** `node scripts/oda-e2e.mjs`: Playwright ile iki tarayıcı bağlamı (GM + oyuncu), oda sunucusu üstünden kur → katıl → savaş → hamle. Tek ekran görüntüsü.
12. **Gerileme:** tek cihaz yolu değişmez. Mevcut `MapBattle`/`dikeyYerlesim`/oda testleri (`od1-oda`, `od1b`, `od1c`) olduğu gibi geçmeli.

---

## 7. Aşamalar

Büyüklük: **K** küçük (≈1 oturum), **O** orta (2–3), **B** büyük (4+).

| Aşama | Kapsam | Büyüklük | Bitti ölçütü |
|---|---|---|---|
| **O1** Bağlantı arayüzü + oda kodu + sekmeler arası | `transport.ts`, `protocol.ts`, `code.ts`, `host.ts`/`client.ts` çekirdeği (seq, anlik, yakala, ozet), bellek ve BroadcastChannel bağdaştırıcıları. Arayüz: Oda kur'da "Çevrimiçi aç" (kod gösterir), Odaya katıl'da "Kodla katıl", lobi (üyeler, bağlı/kopuk, karakter kopyası gönder/geri al), `ODA_SURUM` 2. Savaş **salt izleme**: oyuncu sekmesi GM'in savaşını canlı görür. Günlük boyutu ölçümü. | O | Aynı tarayıcıda iki sekme: GM oda açar, oyuncu kodla katılır ve karakter kopyası gönderir, GM savaşı başlatır, oyuncu sekmesinde her komut anında görünür. Testler 1, 2 (izleme), 5, 7, 8 yeşil. Ana parça +≤ 2 kB. typecheck/build/check:harita/check:ses yeşil. |
| **O2** Yerel ağ aktarıcı + canlı savaş | `scripts/oda-sunucu.mjs` + `npm run oda-sunucu`, WebSocket bağdaştırıcısı, Vite geliştirme eklentisi. `SavasSurucusu` (yerel/uzak), oyuncu kendi cihazından komut gönderir; uzak `zar_iste`/`tepki_sor` istemleri (mevcut zar tepsisi ve tepki sorusu yeniden kullanılır); temel yetki (§4.3 adım 1–3, 5). | B | Aynı Wi-Fi'da bilgisayar (GM) + iki telefon: telefonlar bilgisayarın yazdığı adresten uygulamayı açar, kodla katılır, kendi karakterleriyle tam bir savaş oynar; fiziksel zar modunda zarı kendi telefonundan girer. Testler 2 (komutlu), 3 (temel), 4, 10 yeşil. Tek cihaz yolu değişmedi. |
| **O3** Filtreli görünüm + yetki | `view.ts` izleyici modeli; §4.2'deki eksiklerin hepsi (HP kademesi izleyiciye bağlı, `tokenView` izleyicili, gizli düşmanın olay/animasyon/günlük süzgeci, `zoneKnownBy` oyuncu düzeyi, gizli nesne, GM tuzak katmanı, `gmOnly` günlük girdileri, gizli zarlar). Tam yetki matrisi (izleyici, yapay zekâdaki karakter, GM komutları, yanıt sahipliği, yetkisiz komut sayacı). | O | Testler 3 (tam), 9 yeşil. Elle: oyuncu telefonunda gizlenen ork, Spike Growth, gizli sandık ve "gizli" HP görünmez; GM'de görünür. Tek cihaz davranışı aynı. |
| **O4** Kopma, yeniden bağlanma, GM karar menüsü | Anahtarlı yeniden giriş, eksik olay ya da anlık ile yakalama, GM karar menüsü (bekle / yapay zekâ oynasın / GM oynasın / turu atla), açık zar/tepki isteklerinin çözümü, host sayfası yeniden açılınca odayı aynı kodla diriltme (`SAVE_KEY` + oda kaydı), Wake Lock, kopukluk rozetleri. | O | Test 6 yeşil. Elle: savaş ortasında oyuncunun Wi-Fi'ı kesilir; GM "Yapay zekâ oynasın" der, tur oynanır; oyuncu döner ve kaldığı yerden devam eder. GM sayfayı yeniler, savaş ve oda geri gelir, iki istemci kendiliğinden yeniden bağlanır. |
| **O5** Supabase bağdaştırıcısı | `adapters/supabase.ts` (Realtime Broadcast + Presence, anonim oturum, parçalı `anlik`), ortam ayarı, katılım onayı, sonra Google girişi. İsteğe bağlı sıkı mod (§4.4) burada karara bağlanır. | B | Farklı ağlardaki iki cihaz kodla aynı odada savaş oynar; O1–O4 testleri bağdaştırıcı değişmeden geçer. Mesaj boyutu sınırı parçalamayla aşılır. Ana parça değişmez (SDK tembel). |

---

## 8. Riskler ve karar bekleyenler

1. **Gizliliğin düzeyi.** Ham olaylar her oyuncuya gidince gizli bilgi tarayıcı araçlarıyla okunabilir. **Öneri:** O3'te görünüm süzgeci (ev masası için yeterli; durum aynı, önizleme doğru). Sıkı modu (host'un izdüşürdüğü durum) O5'te, yalnız internet odaları için ayrıca karara bağla.
2. **Host cihazı uyur ya da arka plana düşer.** Telefondaki GM sekmesi kilitlenince WebSocket kopar, zamanlayıcılar kısılır ve bütün oda durur. **Öneri:** GM için bilgisayar/tablet önerisi. Savaş ekranında Screen Wake Lock API. Host her komutta zaten kaydettiği için O4'teki "odayı aynı kodla dirilt" yolu en kötü durumu kurtarır.
3. **Uygulama sürümü uyumsuzluğu.** Farklı build'deki reducer farklı durum üretir ve sessizce ayrışır. **Öneri:** `katil`'de build kimliği eşitliği zorunlu (`red{surum}` + "sayfayı yenile"), artı `ozet` hash denetimi. Yerel ağda telefonlar uygulamayı oda sunucusundan açtığı için normalde zaten aynı build'i alırlar.
4. **Dış içerik paketi.** Oyuncunun karakteri GM cihazında olmayan bir paket alt sınıfını kullanabilir (mobilde `icerik/` yok). GM tarafında `combatantFromSheet` alt sınıfı bulamaz. Savaş başladıktan sonra sorun yok, çünkü paket `Combatant.paket`'e kopyalanır. **Öneri:** `karakter_gonder` karakterin kullandığı paket JSON'unu da taşısın. GM tarafında şema doğrulamasından geçirilip **yalnız oda belleğine** (localStorage'a değil) yüklensin, GM listede "dış içerik" uyarısını görsün.
5. **Aktarıcı için bağımlılık.** Node'da yerleşik WebSocket sunucusu yok. **Öneri:** `ws` paketini `devDependency` olarak ekle (yalnız `scripts/oda-sunucu.mjs`, uygulama paketine girmez). Alternatif: ≈150 satırlık kendi el sıkışma ve çerçeve kodu, bağımlılıksız ama bakım yükü var.
6. **Mobil/APK ve şifresiz bağlantı.** Uygulama `https`'ten ya da APK WebView'dan açılırsa `ws://192.168…` karışık içerik ya da cleartext yasağına takılır. **Öneri:** yerel ağda oyuncular uygulamayı oda sunucusunun kendi `http://` adresinden açsın (sunucu `dist/`'i de sunar). APK için cleartext izni ayrı karar. İnternet odaları O5'te `wss://` (Supabase) ile.
7. **Oda kodu güvenliği.** 6 hane tahmin edilebilir; internette biri odaya düşebilir. **Öneri:** yerel ağda yeterli. O5'te GM'in **katılım onayı** ("X katılmak istiyor: Kabul/Ret"), aktarıcıda hız sınırı, savaş sürerken yeni katılımı yalnız izleyici olarak almak.
8. **Savaş sonucunun karaktere dönüşü.** Bugün savaş sonu HP/kaynak/slot/Exhaustion karakter kaydına yazılıyor. Çevrimiçide karakter oyuncunun cihazında, savaştaki ise kopya. Oyuncu bu arada karakteri değiştirmiş olabilir. **Öneri:** savaş bitince host her sahibine `karakter_sonuc` göndersin, oyuncu cihazı otomatik uygulasın. Kopyada `kopyaZamani` damgası tutulsun; asıl karakter o tarihten sonra değişmişse "Savaş sonucu uygulanacak: üzerine yaz / atla" sorulsun. Savaş ortasında yeni karakter eklenmesin (yalnız kurulumda).

---

## 9. Canlı karakter kâğıdı ve özel mesaj (Görev ODA-6, uygulandı)

Savaş dışı ayrı bir hat: savaş olaylarına (`BattleEvent`), `execute`/reducer yoluna, kural sürümüne (156), `SAVE_VERSION`'a (43) ve karakter
kayıt sürümüne (4) dokunmaz. Savaş içindeki HP/durum eskisi gibi savaş olaylarıyla akar; savaş sonu `karakter_sonuc` ile.

### 9.1 Canlı kâğıt (6a)

- **Saf çekirdek** `src/room/karakter.ts`: `karakterFarki(a, b)` yol tabanlı yama (düz nesnede alan alan; dizi ve ilkel değer tek yaprak,
  `id` hiç), `yamaUygula`, `yamaGecerli` (en çok 400 adım, `id`/`__proto__` yasak), `ucYonluBirlestir(taban, ust, alt)`: farklı alanlar ikisi
  de kalır, çakışan yolda (biri ötekinin öneki) `ust` kazanır, atılan yollar `cakisan`.
- **Host** her kopya için sürüm (`rev`) ve son 16 sürümü tutar. İlk gönderim sürüm 0. Yetki: GM bütün kopyalar (`karakterDuzenle`), oyuncu
  yalnız kendi kopyası (`karakter_degistir{karakterId, tabanRev, yama}`). Taban güncelse yama doğrudan; eskiyse üç yönlü birleştirme (odadaki
  güncel hâl kazanır); taban geçmişte yoksa `karakter_red{eski}` + güncel kopya (istemci onun üstüne yeniden kurar). Doğrulama göreli:
  oyuncunun değişikliği **yeni** `characterProblems` sorunu getirirse `karakter_red{gecersiz}` (GM'in seviye artışı gibi bekleyen seçimler
  oyuncuyu kilitlemesin). Savaş ve kurulumda kâğıt kilitli (`kilitli`; GM için de).
- **Yayın** yalnız sahibine: `karakter_degisti{karakterId, rev, kopya, kimden, alanlar, cakisan?}` (tam kopya: kâğıt küçük, istemci eksik
  sürümle uğraşmaz). Öbür oyuncular kâğıdı değil, `oda_durumu` içindeki özeti görür (`UyeOzeti.kartlar`: ad, sınıf, seviye).
- **Oyuncu cihazı**: `OdaIstemci.kopyalar` (odadaki hâl + sürüm). Gelen yeni hâl asıl karaktere `ucYonluBirlestir(önceki oda hâli, yeni oda
  hâli, yerel)` ile yazılır (gönderilmemiş yerel değişiklik korunur, çakışan alanda GM kazanır); bildirim "Game Master değiştirdi: Ada
  (Seviye 4 → 5)". Ters yön: uygulama kökü her kayıtta `karakterlerKaydedildi` çağırır, istemci odadaki hâlden farkı gönderir (savaşta
  göndermez). Ana parçada yalnız `src/oda/canliKarakter.ts` (yazıcı + gönderici kancası); kalan kod tembel parçada.
- **Çevrimdışı**: kopuk oyuncu dönünce host kopyalarının güncel hâlini yollar (`kimden: 'oda'`); istemci birleştirir ve kendi farkını
  gönderir. Sayfa yenilenmişse önceki oda hâli bilinmez: odadaki hâl geçerli olur (bilinen sınır).
- **GM tarafı**: lobide kopya çipinde "✎ Düzenle" (sihirbaz; kayıt GM'in deposuna değil kopyaya), kurulumdaki seviye/ilham/Alignment/dinlenme
  araçları kopyaya yazar (`hostKopyaDuzenle`); oda kaydında `CevrimiciGirdi.rev` (isteğe bağlı, `ODA_SURUM` aynı). Diriltmede sürümler
  `KayitliUye.revler` ile korunur. Savaş sonucu kopyaya da yazılır (yeni sürüm, `karakter_sonuc.rev`); asıl karaktere uygulanması Karar 8'deki
  gibi.

### 9.2 Özel mesaj (6b)

- `ozel_mesaj{id, metin, zaman, herkese?}` host → yalnız alıcı; `ozel_alindi{id}` (✓ ulaştı); `ozel_yanit{id, metin}` oyuncu → yalnız GM.
  Düz metin, en çok 500 karakter; oyuncu yanıtı dakikada en çok 10 (host sayar). Kopuk üyeye döndüğünde (ulaşmamışlar bir kez daha);
  herkese = her üyeye ayrı kayıt. Savaş günlüğüne, kayda ve tekrar oynatmaya girmez; host üye başına son 50 mesajı bellekte tutar
  (diriltmede yazışma geri gelmez, bilinen sınır).
- Aktarıcı (yerel ağ) `kime`'yi yalnız alıcıya iletir; sekme bağdaştırıcısında herkes alır, alıcı olmayan süzer (aynı tarayıcı).
- Arayüz: GM lobisinde üye satırında ✉ (okunmamış sayısı) ve "Herkese mesaj"; oyuncu lobisinde gelen kutusu + yanıt; savaş ekranında
  sağ üstte ✉ düğmesi ve açılır panel (GM'de üye seçici). Bileşenler `src/screens/OdaMesaj.tsx` (tembel).

Testler: `src/room/oda6.test.ts` (fark/birleştirme, sürüm, yetki, geçersiz, kilit, eski taban, kopma, diriltme, mesaj yalnız alıcıya,
kopuk kuyruğu, herkese, sınırlar), `src/screens/oda6Canli.test.ts` (uygulama yapıştırıcısı uçtan uca, sekme bağlantısı).

---

## 10. ODA-7: internet taşıma katmanı (uygulandı 2026-12-18: B, Cloudflare; §10.6)

Hedef: D&D Beyond gibi her yerden erişim. Oyun tarafı hazır: GM cihazı yetkili tek taraf, aktarıcı yalnız zarfı yönlendirir
(`src/room/aktarici.ts`, saf; `kimden`'i aktarıcı yazar, aday bağlantı + `Zarf.bag`, hız sınırı). İnternette yapılacak iş bu aktarıcıyı
`wss://` ile barındırmak ve güvenlik eklerini koymaktır.

### 10.1 Barındırma seçenekleri

Fiyatlar 2026-12 itibarıyla kamuya açık fiyat sayfaları ve üçüncü taraf özetlerinden; bağlamadan önce resmî sayfada doğrulanmalı.
Kullanım tahmini: 4 oyunculu bir oturumda saatte ≈300 komut → ≈1500 giden + birkaç yüz gelen küçük mesaj; savaş başında tek `anlik`
(genelde < 200 kB, en kötü birkaç MB → parçalama zaten var).

| Seçenek | Aylık maliyet | Kurulum | Gecikme (Türkiye) | Ölçek | Bakım |
|---|---|---|---|---|---|
| **A. VPS + mevcut Node aktarıcı** (ör. Hetzner CX22, Caddy ile TLS) | ≈€4–4,5 + alan adı (≈€10/yıl) | Orta: sunucu, alan adı, TLS, systemd, güvenlik duvarı | Tek bölge (DE/FI) ≈40–70 ms | Tek çekirdek binlerce WebSocket; yüzlerce eşzamanlı oda rahat | En yüksek: işletim sistemi yamaları, izleme, yedek, DoS |
| **B. Cloudflare Workers + Durable Objects** (oda başına bir DO, WebSocket Hibernation) | Workers Paid $5 (kotalar içinde kalır); ücretsiz planda da SQLite DO var, sınırlı | Düşük–orta: `aktarici.ts` çekirdeği DO'ya ≈150–200 satır sarmalayıcı, `wrangler deploy`; `*.workers.dev` TLS hazır | Oda ilk açanın yakınına yerleşir (İstanbul PoP); ≈10–40 ms | Oda başına ayrı nesne: pratikte sınırsız; tek DO tek oda trafiği için fazlasıyla yeter | En düşük: sunucu yok; yalnız kod güncellemesi |
| **C. Fly.io + mevcut Node aktarıcı** (Docker, `shared-cpu-1x` 256 MB) | ≈$2,2 (ücretsiz katman yok); en az 1 makine hep açık olmalı | Orta: Dockerfile, `fly deploy`; `*.fly.dev` TLS hazır | Seçilen bölge (fra/ams) ≈40–60 ms | Tek küçük VM yüzlerce oda; büyüyünce ölçeklenir | Düşük–orta: imaj, bölge, otomatik durdurma ayarı (WebSocket'i koparmasın) |
| **D. Supabase Realtime** (Broadcast + Presence) | Ücretsiz: 200 eşzamanlı bağlantı, 100 mesaj/sn, 256 kB yük, aylık ≈2 M mesaj; 1 hafta boşta kalan proje uyur. Pro $25 | Orta–yüksek: SDK (tembel parça), anonim oturum, kanal yetkisi (RLS) | Supabase bölgesi (ör. eu-central) ≈40–70 ms | Ücretsiz planda 200 bağlantı ≈40 oda | Düşük ama **mimariye uymuyor**: sunucu tarafında aktarıcı mantığı yok, `kimden`'i istemci yazar (sahte gönderen), aday bağlantı/`bag` ve hız sınırı kurulamaz; yayın alıcı başına sayılır |

**Öneri: B (Cloudflare Workers + Durable Objects).** Sebepler: saf aktarıcı çekirdeği olduğu gibi taşınır (mimari aynen: `kimden`'i
aktarıcı yazar, aday bağlantı, hız sınırı); `wss` ve TLS hazır; oda başına ayrı nesne doğal yalıtım ve sınırsız ölçek; Hibernation ile
boşta maliyet ≈0; sunucu bakımı yok; oda kodu rezervasyonu ve GM anahtarı için DO deposu hazır. Yedek: **C** (mevcut `aktariciNode.ts`
değişmeden Docker'da). D'yi, sunucu tarafı mantığı olmadığı için önermem; Google girişi gerekirse sonra yalnız kimlik için eklenebilir.

### 10.2 Güvenlik

- **Oda kodu:** internet odasında 8 karakter, karışmayan 31 harfli alfabe (`0/O`, `1/I/L` yok; ≈31⁸ ≈ 8,5 × 10¹¹), `crypto.getRandomValues`.
  Yerel ağda 6 hane kalır. Katılım adresi `…/?oda=<kod>` (QR zaten var). Dakikada 20 katılım denemesi kaynak başına (aktarıcıda var) +
  kod başına başarısız deneme sayacı (10 yanlış → kod 10 dk kilit).
- **wss zorunlu:** internet bağdaştırıcısı yalnız `wss://`; `ws://` yalnız yerel ağ ve geliştirme. Uygulama `https`'ten açılınca zaten
  zorunlu (karışık içerik).
- **GM kimliği (hesapsız):** oda açılışında GM cihazı 128 bitlik rastgele **GM anahtarı** üretir, yalnız kendi `localStorage`'ında
  (`rpg-battle-oda-canli`) tutar; aktarıcı yalnız özetini (SHA-256) saklar. Kodu sahiplenmek ve diriltmek GM anahtarı ister; yanlış anahtar
  `kod_dolu`. Böylece GM'in sekmesi kapanınca biri aynı kodu alıp sahte GM olamaz (bugün yerel ağda host gidince kod boşalıyor).
  Oyuncuların oturum anahtarı (O1) aynen; katılım onayı internet odasında varsayılan açık (madde 7).
- **Mesaj boyutu ve hız:** aktarıcıda bağlantı başına mesaj kovası (var); Workers WebSocket ileti sınırına göre `parcala` azamisi
  (≈1 MiB altı) bağdaştırıcıda ayarlanır.
- **Gizlilik:** görünüm süzgeci (O3) ev masası için yeterli; ham olaylar oyuncu cihazına gider. İnternette yabancılarla oynanacaksa
  sıkı mod (host'un izdüşürdüğü durum) ayrı karar (madde 1).
- **Çevrimdışı GM:** yetkili taraf GM cihazı; sunucuda oyun durumu yok. GM kopunca aktarıcı odayı **beklemede** tutar (kod GM anahtarına
  ayrılı, varsayılan 24 saat, DO alarmıyla silinir); oyuncular "Game Master bağlı değil, bekleniyor…" görür, lobi ve kendi karakterleri
  açık kalır, savaş donar. İstemcinin yeniden bağlanma döngüsü internet odasında uzun aralıkla sürer (ör. 4 sn × 45, sonra 30 sn).
  GM dönünce O4 diriltmesi (aynı kod, kayıtlı savaş, üyeler anahtarlarıyla) çalışır. 24 saat dolunca kod serbest, oyuncular yeniden
  davet edilir.

### 10.3 APK, şifresiz bağlantı, mağaza politikası

- Depoda henüz Android sarmalayıcı yok (APK ayrı görev). Android 9+ şifresiz trafiği varsayılan kapatır. İnternet odası `wss://`
  olduğundan **şifresiz bağlantı izni gerekmez**; mağaza açısından sorun yok.
- Yerel ağ (`ws://192.168…`) APK içinden ancak `network_security_config` ile genel şifresiz izinle (IP aralığı tanımlanamaz) olur. Play bunu
  yasaklamaz ama Veri güvenliği formunda "aktarımda şifreleme" beyanıyla çelişir ve denetimde uyarı alır. **Öneri:** APK yalnız internet
  odasını (wss) kullansın; yerel ağ, tarayıcıdan oda sunucusunun adresiyle açılınca (bugünkü yol) kalsın.
- **Kullanıcı içeriği:** özel mesaj ve karakter/oda adları Play'in kullanıcı içeriği (UGC) politikasına girer: uygulama içinde
  **bildir** ve **engelle/sustur**, kullanım koşulları ve iletişim yolu ister. ODA-7 kapsamına eklenecek: GM'in üyeyi odadan atması
  (var: ret), oyuncunun bir üyeyi/GM'i susturması, "Bildir" (e-posta ya da form bağlantısı). Veri güvenliği formunda paylaşılan veri: görünen
  ad, oda kodu, mesajlar (geçici, sunucuda saklanmaz).

### 10.4 `RoomTransport` yeni bağlantıyı değişmeden alıyor mu

**Evet (arayüz değişmez).** Doğrulandı: `katil/gonder(m, kime?, bag?)/dinle/durum/ayril` ve `BaglantiHatasi` nedenleri (`kod_dolu`,
`oda_yok`, `kapali`, `hiz`) internet aktarıcısını karşılıyor; GM anahtarı uyuşmazlığı `kod_dolu`'ya düşer. Var olan `adapters/websocket.ts`
`wss://` adresiyle aynen çalışır (`odaUrl` sayfa `https` ise `wss` kurar; yeni bağdaştırıcı = aynı sınıf + başka URL). Yapılacak tek tip
değişikliği `TransportTuru` birleşimine bir ad (`'internet'`) ve arayüz etiketi; host, istemci, protokol, ekranlar değişmez.
`baglantiSec` sırası: ayarlı internet adresi (`VITE_ODA_URL`) → yerel ağ → sekme. Çekirdek testleri (O1–O6) bellek hub'ında aynen
koşar; DO sarmalayıcısı için `aktarici.test.ts`'teki senaryolar Miniflare ile.

### 10.5 Aşama önerisi (seçimden sonra)

1. ODA-7a (K–O): DO aktarıcısı (`worker/oda/`, `aktarici.ts` çekirdeği), GM anahtarı + kod rezervasyonu + 24 saat bekleme, 8 karakter kod,
   `TransportTuru` `'internet'`, `VITE_ODA_URL`, uzun yeniden bağlanma; testler + Miniflare.
2. ODA-7b (K): UGC araçları (sustur, bildir, kullanım koşulları bağlantısı), katılım onayı varsayılan açık, belge ve dağıtım talimatı
   (PowerShell).
3. Sonra: sıkı mod kararı (madde 1), Google girişi (yalnız kimlik).

### 10.6 Uygulama (Görev ODA-7, 2026-12-18)

Kullanıcı seçimi **B (Cloudflare Workers + Durable Objects)**; Fly.io yedek olarak yazılı kaldı, uygulanmadı.

- **Sunucu `oda-sunucu-cf/`** (planda `worker/oda/`): `wrangler.toml` (hesap kimliği yok; `BEKLEME_SAAT`, `IZINLI_KOKENLER` değişkenleri,
  SQLite'lı DO, `[[ratelimits]]`), `src/index.ts` (≈ 230 satır sarmalayıcı, paket 16 KB). Oda kodu → `idFromName`; nesnede
  `aktarici.ts` çekirdeği tek oda için. Çekirdeğe eklenenler (yerel ağ davranışı aynı): kod deseni seçeneği, `olay` (`host_gitti`,
  `acik`), nabız `{k:'p'}` → `{k:'pp'}` (DO'da `setWebSocketAutoResponse`, nesneyi uyandırmaz), `baglantiDurumu`/`geriYukle` (WebSocket
  Hibernation: soket ekinden geri kurulum), `hostuDusur` (devralma).
- **GM anahtarı:** 128 bit, GM cihazında `rpg-battle-oda-canli` kaydında (sayfa yenilenince aynı kod); host `katil` çerçevesinde gider,
  DO özetini (`SHA-256`) saklar, çekirdeğe anahtarsız geçer. Kod boşsa alır; ayrılıysa özet eşleşmeli; 10 dakikada 10 yanlış → 10 dakika
  kilit. **Devralma (plandan ek):** doğru anahtarla gelen yeni host bağlantısı eski (kopmuş ama sunucunun henüz kapatmadığı) host
  bağlantısını `degisti` ile düşürür: telefonda ağ değişince GM beklemeden döner.
- **GM'in kendi bağlantısı kopunca (plandan ek):** `OdaHost.yenidenBaglan(transport)` aynı kod, üyeler, savaş ve mesajlarla yeniden
  sahiplenir (4 sn arayla 10 dakika; `odaCanli.ts` `hostKoptu`). Üyeler `host_gitti` alır, anahtarlarıyla döner, aynı dönemde eksik
  olayları alır. Sayfa yenilenirse O4 diriltmesi (GM anahtarıyla).
- **24 saat:** host koparsa (açık `ayril` değilse) DO alarmı `BEKLEME_SAAT` sonra kaydı siler; açık kapanışta hemen silinir. Oyuncu
  internette 8 sn × 22, sonra 30 sn arayla 24 saate dek dener ("Game Master bağlı değil, bekleniyor…").
- **Hız sınırı:** IP başına dakikada **60** bağlantı (plandaki 20 değil: aynı evdeki oyuncular aynı IP'den yeniden bağlanırken sınıra
  takılmasın; 31⁸ kodda tahmin yine anlamsız), nesne başına kaynak başına dakikada 60 katılım, bağlantı başına saniyede 60 mesaj.
- **Parçalama:** bağdaştırıcı 300 000 karakterden uzun mesajı `parcala` ile böler, alıcı bağdaştırıcı birleştirir (Workers ileti sınırı);
  DO tek iletide 310 000 karakter kabul eder. Arayüz değişmedi.
- **Tür seçimi:** `VITE_ODA_URL` (build) ya da `rpg-battle-oda-sunucu` (geliştirme/test) ayarlıysa host önce internette açar; oyuncunun türü
  kodun biçiminden (8 karakter = internet). `wss` zorunlu; `ws://` yalnız `localhost`/`127.0.0.1` (wrangler dev).
- **UGC (Play):** Sustur (GM: üyenin yanıtları alınmaz; oyuncu: GM mesajları saklanmaz, alındı yine gider), Bildir (rapor metni
  `VITE_ODA_BILDIR` mailto/https adresine açılır, yoksa panoya; bildirince susturur; sunucuya gitmez), kural notu + `VITE_ODA_KOSULLAR`
  bağlantısı. Üyeyi odadan atma sonradan eklendi (HIZALANMA-DUZENLE, §10.7).
- **Sınama:** `src/room/oda7.test.ts` (çekirdek kancaları, ws aktarıcısında parçalı mesaj ve GM'in yeniden sahiplenmesi, susturma);
  `scripts/oda-cf-e2e.ts` yerel `wrangler dev` üstünde ham çerçeveler (A1–A9) + gerçek host/istemci (B1–B6); `scripts/oda7-e2e.mjs` iki
  tarayıcı bağlamı (internet odası, katılım onayı, mesaj, susturma, Bildir, GM sayfayı yeniler → oyuncu bekler → aynı kodla döner).
  Gerçek Cloudflare'de uyku (hibernation) dönüşü yerelde sınanamadı; geri kurulum birim testinde.
- **Dağıtım ve varsayılan adres (2026-12-19):** aktarıcı `wss://dice-hex-oda.dicehex.workers.dev/oda` adresinde; uygulamada
  varsayılan `data/oda-sunucu.json` (herkese açık, sır yok), `VITE_ODA_URL` ve yerel ayar ezer (boş/`kapali` = internet kapalı;
  testlerde kapalı). Yerel `wrangler dev` (workerd) nesneyi gerçekten uyutuyor: `oda-cf-e2e.ts --uyku 30` H adımı, tanı
  çerçevesi `{k:'tani'}` ile yeni örneği ve geri yüklenen 2 soketi gördü; mesajlar ve yeni katılım uyanıştan sonra çalıştı.
  Aynı sınamada bulunan hata: istemci kapatınca nesne kapanış çerçevesini göndermiyordu (2025-09-01 uyumluluk tarihinde
  kendiliğinden değil), istemcinin `close` olayı gecikiyordu; `webSocketClose` artık el sıkışmasını tamamlar. Canlı
  sınama (`--canli`) bulut ortamından yapılamadı (vekil WebSocket yükseltmesini geçirmiyor); adımlar `oda-sunucu-cf/README.md` §5.

### 10.7 Oda üyeliği ve "Odadan at" (Görev HIZALANMA-DUZENLE, 2026-12-24; protokol 7 → 8)

- **Üyelik karaktere bağlı, bağlantıya değil.** Host gönderilen karaktere rastgele 128 bit üyelik numarası verir; kopyaya yazılır
  (`uyelikler: [{oda, no, ad}]`) ve var olan `karakter_degisti` ile oyuncunun asıl kaydına gider. Oradan sonra oyuncu Alignment'ı değiştiremez.
- **Birden çok oda** (`src/rules/odaUyeligi.ts`): asıl karakterde oda başına bir üyelik durur; herhangi biri varken kilitli, ekran hepsinin adını
  yazar. "Odadan at" yalnız o odanınkini siler, liste boşalınca kilit açılır. Odadaki kopyada yalnız o odanınki bulunur; istemci üyelikleri
  kâğıtla göndermez, öbür odaların adı ve numarası o Game Master'a kopyayla gitmez. Eski tek `uyelik` kaydı okunurken listeye döner (`uyelikGoc`).
- **Odanın kendi değeri:** defter süren üyelikte karakterin o odadaki son Alignment'ını tutar (`UyelikKaydi.deger`). Karakter geri çekilip ya da
  oda kapanıp açılınca yeniden gönderilen kâğıtta bu değer geçerli; oyuncunun başka (kendi) odasında yaptığı değişiklik buraya taşınmaz.
- **Defter Game Master'da** (`src/room/masa/uyelik.ts`): süren üyelikler ve atılanlar. Kampanyalı odada `Kampanya.uyelikler`, kampanyasızda
  `Oda.uyelikler`; kampanya başlatılınca/içe aktarılınca birleşir (atılmışlık kalıcı). En çok 300 kayıt; önce öğrenilmiş atılanlar düşer.
- **Bitiren yalnız Game Master:** "Odadan at" (`OdaHost.at`), odada olmayan üyeler için aynı düğme (oda kapalıyken de; `uyelikleriAt`),
  "Kampanyayı bitir" (eski "Kampanyayı sil"; `kampanyaBitir`: herkes atılır, atılanlar listesi oda kaydına geçer). Bağlantıyı kesme, "Geri al",
  oda kapanışı ve oda silme bitirmez. Atılıp öğrenmemiş ya da hâlâ üye varken oda silinirse onayda uyarı çıkar (sonra kilidi açacak oda kalmaz).
- **Kopuk oyuncu:** `katil` cihazdaki üyelik numaralarını gösterir; atılmış olan varsa host önce `red{atildi, bitenler}` yollar, cihaz o
  üyelikleri siler. Oyuncu isterse yeniden katılır (yeni numara, yeniden kilit; Game Master güncel değerleri görür). Aktarıcıya durum eklenmedi.
- **Kimlik:** süren üyelik numarası da kimliktir: uygulaması kapanıp açılan oyuncu kopuk üyeliğini devralır, onay beklemez.
- **Host denetler:** üyeden gelen kâğıtta `uyelikler` ve hizalanma odadakinden alınır; alt sınıf değişince kuralın kendi güncellemesi ve dinlenme
  sayaçları geçer (`roomLocked`).
- **Bilinen sınır:** oyuncunun cihazında son bağlandığı odanın değeri görünür (kendi odasında Game Master olarak değiştirdiği de); ilk odaya bağlanınca o
  odanın değeri geri gelir.
- Testler `src/room/masa/uyelik.test.ts`, `src/screens/hizalanmaDuzenle.test.tsx`; uçtan uca `node scripts/hizalanma-duzenle-e2e.mjs`.

**Kadro durumu (Görev KADRO-YEDEK, 2026-12-24; protokol 8 aynı).** Karakterin Aktif / Yedek / Ölü durumu aynı üyeliğe bağlı: odadayken yalnız
Game Master değiştirir (kurulumda "Kadro" katı). `kadro` karakter JSON'unun içinde gider, oyuncunun yamasına girmez; host üyeden gelen kâğıtta
odadakini tutar, ölü karakterin kâğıdı salt okunurdur. Savaş sonunda ölen karakter host'ta ve oyuncunun cihazında Ölü'ye geçer. Üyelik defteri odanın
son kadro durumunu ve ölüm kaydını saklar: oyuncu karakteri başka yerde diriltse de bu odaya dönünce odanın durumu geçerli. Oyuncu Yedek ya da Ölü
karakterini de odaya gönderebilir; partiye yalnız Aktif girer.

**Yoldaş düdükleri (Görev YOLDAS-DUDUK, 2026-12-26; protokol 8 aynı).** Düdük eşya listesinde, izin (`yoldasIzni`) karakter JSON'unun içindedir. Odadayken
düdüğü ve izni yalnız Game Master verir ve alır (kurulumda karakterin yanındaki düğme, savaşta çekmece: `companion_permission`); oyuncunun yamasından
yalnız sık çağırdıkları ve dinlenme geçer (`dudukKilidi`). Çağırma oyuncunun cihazından `call_companion` komutudur; izin, düdük, seviye ve yer Game Master
cihazında, komutun işlendiği yerde denetlenir. Son hâl üyelik defterindedir (`UyelikKaydi.duduk`; eski `yoldaslar` izne çevrilir). Savaş bitince özel düdüğün
yaratığının canı ya da düştüğü önce kopyaya yazılıp `karakter_degisti` ile sahibine gider, `karakter_sonuc` eskisi gibi yalnız karakterin durumunu taşır.
Katılımın son yanıtı istemcide durur (`OdaIstemci.sonGiris`): yanıt lobi abone olmadan gelirse de oturum anahtarı kaydedilir, ret yazılır. Uçtan uca `node
scripts/duduk-e2e.mjs --bolum oda`.

## 11. ODA-8: masa araçları (plan onaylandı 2026-12-19; §11.17)

Durum: **plan, kod yok.** D&D Beyond kıyasında eksik kalan on masa aracı. Hepsi oda/masa katmanı, oyun kuralı değil:
**kural sürümü (157), `SAVE_VERSION` (43), karakter kayıt sürümü (4) değişmez.** Değişen tek sözleşme oda protokolü (§11.12).

### 11.0 Ortak ilkeler

- **Masa katmanı savaştan ayrı.** Yeni veri (zar günlüğü, sis, işaret, çizim, not, kampanya) `BattleState`'e, olaylara, `replay`'e ve
  savaş kaydına girmez. Savaş motoru (`src/battle`, `src/rules`) bu katmanı hiç içe aktarmaz; masa modülleri motoru yalnız okur.
  Sınama: masa aracı açıkken ve kapalıyken aynı tohumla oynanan savaşın olay listesi ve özeti eşit (§11.14).
- **Yetkili taraf yine GM cihazı** (`OdaHost`). Aktarıcı (yerel ağ ve Cloudflare) yükü açmaz; çoğu madde **sunucu değişikliği
  istemez** (1, 2, 4'ün canlı kısmı, 5, 6, 7, 10). Sunucu isteyenler: 3'ün bulut yedeği ve 8 (§11.11).
- **Gizli bilgi host'ta süzülür.** O3'ün görünüm süzgeci ham olayı herkese yollayıp çizimde gizliyordu; yeni masa verisinde
  "yalnız GM" olan (gizli zar, GM notu, yardımcı GM dışında sis düzenleme) **hiç gönderilmez**. Sis bunun tek istisnası (§11.5).
- **Saf çekirdek:** yeni modüller `src/room/masa/` altında (React, DOM, i18n yok; rastgelelik ve saat enjekte). Arayüz tembel parça
  `src/screens/masa/` (§11.13).
- **Hız sınırı:** host üye başına mesaj türüne göre kova (zar 5/sn, işaret 2/sn, çizim 20/dk, not 30/dk); aktarıcının bağlantı başına
  60/sn kovası aynen.

### 11.1 GM özet paneli (Faz A)

**Uygulandı (ODA-8a, 2026-12-19):** saf `src/room/masa/ozet.ts` (`masaOzeti`, `ozetSatiri`, `karakterSavascisi`; süren savaşta
savaşçıdan, kurulumda ve bitmiş savaşta kopyadan), panel `src/screens/masa/MasaOzeti.tsx` (tembel ≈9 kB): lobide "▤ Masa özeti" katı
(kopya varken; "Kopyayı düzenle" ODA-6a sihirbazına), savaş ekranında ≡ menüsünden pencere (yalnız GM host). Mesaj yok, `ODA_PROTOKOL` 2.
Determinizm testi `src/room/masa/determinizm.test.ts` (ortak sürücü `masaSavas.ts`), uçtan uca `node scripts/oda8a-e2e.mjs [--ekran]`
(`docs/oda-8/`). Plandan fark: satıra dokunmak yerine kartta "Kopyayı düzenle" düğmesi (savaşta yok, ODA-6a kuralı).

Odadaki bütün oyuncu karakterlerinin tek tabloda: HP/geçici HP, AC, büyü yuvaları (ortak + Pact), kaynaklar (Rage, Focus, Channel
Divinity…), durumlar, Exhaustion, konsantrasyon, sarf malzemesi ve eşya özeti, bağlı/kopuk.

- **Veri modeli:** saf `masaOzeti(kopyalar, durum?) → OzetSatiri[]` (`src/room/masa/ozet.ts`). Savaş yokken kaynak ODA-6a kopyası
  (`SavedCharacter` + `CharacterStatus`, karakter ekranının kullandığı türetmeyle); savaş sürerken o karakterin `Combatant`'ı (canlı HP,
  durum, etki). Satır: `{ karakterId, ad, sahip, bagli, hp, hpMax, tempHp, ac, yuvalar, pact, kaynaklar, durumlar, exhaustion,
  konsantrasyon, sarf, esyaSayisi }`.
- **Mesaj: yok.** GM cihazında kopyalar ve savaş zaten var. Oyuncuya özet gösterilmez (kendi kâğıdı var).
- **Arayüz:** GM'in oda lobisinde ve savaş ekranının ≡ menüsünde "Masa özeti" (çekmece/yan panel, dikey telefonda tam ekran
  liste). Satıra dokununca kopya sihirbazı (`hostKopyaDuzenle`, ODA-6a) açılır.
- **Boyut:** küçük. Risk: yok (veri zaten GM'de).

### 11.2 Ortak zar günlüğü (Faz A)

**Uygulandı (ODA-8c, 2026-12-19):** saf `src/room/masa/zar.ts` (`zarIfadesiCoz`, `zarAt`, `zarKaydiOlustur`, `zarGorur`, `zarHizi`,
`zarKaydiMi`), host `OdaHost.zarAt`/`zarGunlugu`/`zarKayitlari` (`zarRng`, diriltmede `oncekiZarlar`), istemci `OdaIstemci.zarAt`/`zarGunlugu`,
arayüz `src/screens/masa/ZarGunlugu.tsx` (tembel ≈9 kB; lobide "🎲 Zar günlüğü" katı, savaş ekranında ✉'nin yanında 🎲, kapalıyken gelen
zar sayısı). Protokol 2 → 3. Plandan farklar: kayıtta isteğe bağlı `atilan` (sayılmayan zarların sırası, yalnız gösterim); avantaj/dezavantaj
yalnız tek zarda (`1d20+3 adv` = `2d20kh1+3`), `avantaj`/`dezavantaj` yazımı da; ek ±1000; hatalı ifade istemcide de denetlenir (gönderilmez).
Determinizm testine gerçek host + oyuncu trafiği (her komutta savaş yayını, açık ve gizli zar), uçtan uca `node scripts/oda8c-e2e.mjs [--ekran]`.

Oda düzeyinde serbest zar: "1d20+5", "4d6 en yükseği 3", avantaj/dezavantaj; herkese açık ya da **yalnız GM**.

- **Kim atar:** **host atar** (`crypto.getRandomValues` ile; çekirdeğe `rng` enjekte). Oyuncu cihazı atıp sonucu yollasa
  sonuç değiştirilebilir; host atınca kimse hile yapamaz ve sonuç herkese aynı gider. GM'in kendi zarı da aynı yoldan.
- **Veri:** `ZarKaydi { id, zaman, kimden: { istemciId, ad }, ifade, zarlar: number[], toplam, gorunurluk: 'herkes' | 'gm',
  etiket?: string (≤ 60) }`. İfade ayrıştırma `rules/dice.ts` `parseDice` üzerine ince sarmal (`NdM±K`, `kh/kl`, `adv/dis`; en çok
  20 zar, d100'e dek). Host bellekte son **100** kaydı tutar; GM'in canlı kaydına (`rpg-battle-oda-canli`) son 50 yazılır (diriltme).
- **Mesajlar:** istemci → host `zar_at { istekId, ifade, gorunurluk, etiket? }`; host → `zar_kaydi { kayit }` (herkese açıksa herkese;
  `gm` ise yalnız GM'e ve atan oyuncuya: "GM'e gizli at" D&D Beyond'daki gibi atan da görür); katılan/geri dönen üyeye
  `zar_gecmisi { kayitlar }` (süzülmüş). Hata `zar_red { istekId, neden }`.
- **Savaş zarı ayrı kalır:** savaşın `dice_rolled` olayları savaş günlüğünde; masa günlüğü yalnız serbest zarı gösterir (isteğe
  bağlı ileride "savaş zarlarını da göster" filtresi, yine çizimde). Masa zarı **hiçbir savaş komutuna girmez.**
- **Arayüz:** savaş ekranında ve lobide 🎲 düğmesi (`OdaMesaj` gibi tembel): hızlı düğmeler (d4…d20, d100), ifade kutusu, açık/gizli
  anahtarı, günlük listesi. Zar animasyonu var olan 2D/3D yoldan (yalnız görünüm).
- **Boyut:** orta. Protokol +1.

### 11.3 Kalıcı kampanya (Faz B)

**Uygulandı (ODA-8f-1, 2026-12-19; notlar ve oturum özeti 8f-2'de):** saf `src/room/masa/kampanya.ts` (`Kampanya`, `KAMPANYA_SURUM` 1,
oyuncu/oturum/savaş özeti, engel, göç `kampanyaNormal`, dosya `kampanyaDosyasi`/`kampanyaDosyasiOku`, host görünümü `hostKampanyasi`) ve
`src/room/masa/cihaz.ts` (saf JS SHA-256/HMAC: yerel ağ http'de `crypto.subtle` yok; cihaz sırrı 128 bit, kampanya sırrı
`HMAC(cihazSırrı, "dice-hex/kampanya/"+id)`'nin ilk 128 biti, oyuncu kimliği onun SHA-256 özetinin ilk 80 biti, kurtarma kodu); depo
`src/oda/kampanyaStore.ts` (`rpg-battle-kampanya`, `rpg-battle-cihaz`), odada isteğe bağlı `kampanyaId`. Protokol 5 → 6: kampanyalı
odada yeni üyeye host `kampanya_sor` yollar, oyuncu `katil`'i `kampanyaId` + `kampanyaSir` ile yeniden yollar (aktarıcı adaydan yalnız
`katil` geçirir; aktarıcı değişmedi). Bilinen oyuncu katılım onayı açıkken de onaysız girer, son oturumdaki kopyaları kaldığı yerden
sürer; aynı oyuncunun kopuk eski üyeliği yeni bağlantıya geçer (kopyalar, rol, karar, mesajlar, istemler); engelli oyuncu `red{onay}`.
Oturum oda çevrimiçi açılınca başlar, kapanınca biter; biten savaş açık oturuma (`oda/exit.ts`). Arayüz tembel
`src/screens/masa/KampanyaPaneli.tsx` (Game Master: "📜 Kampanya" katı; oyuncu: "🔑 Cihaz kimliği"). Plandan farklar: (1) "HMAC(sır,
nonce)" doğrulanamaz (host sırrı bilmez), yerine kampanyaya özel sır + özeti (Game Master anahtarı kalıbı); (2) oda ayarları kampanyaya
kopyalanmaz, odada kalır; (3) "engelle" (Apple 1.2) bu dilimde; (4) reddedilen oyuncu artık kendiliğinden yeniden bağlanıp isteği
tekrarlamaz (ODA-5'ten kalan hata). Uçtan uca `node scripts/oda8f-e2e.mjs [--ekran]` (`docs/oda-8/kampanya.png`).

Oda kodu geçici kalır (24 saat); **kampanya** ayrı ve kalıcı: oyuncular, notlar, oturum geçmişi, son oturum, oda ayarları.

- **Veri modeli** (`src/room/masa/kampanya.ts`, saf; ayrı depo anahtarı `rpg-battle-kampanya`, kendi `KAMPANYA_SURUM` 1; `ODA_SURUM`
  değişmez, odaya yalnız isteğe bağlı `kampanyaId` alanı):
  `Kampanya { id (128 bit), ad, olusturma, guncelleme, rev, gm: { cihazId, ad }, oyuncular: Array<{ oyuncuId, ad, karakterIdler,
  ilkGorulme, sonGorulme }>, notlar: Not[] (§11.4), oturumlar: Array<{ id, basla, bitis?, odaKodu, savaslar: SavasOzeti[], ozet? }>,
  ayarlar: OdaAyarlari, bulut?: { acik: true, sonEsitleme } }`.
- **Akış:** GM "Kampanya" kartından oda açar → oda kampanyaya bağlanır (`Oda.kampanyaId`), oturum kaydı açılır. Bilinen oyuncu
  cihazı (aynı `oyuncuId`) yeniden katılınca **katılım onayı kendiliğinden geçer** ve karakter kopyası son oturumdakinden sürer.
  Oturum "Oturumu bitir" ile ya da oda kapanınca kapanır.
- **Kimlik modeli (hesapsız, öneri):** cihaz başına bir kez üretilen **cihaz anahtarı** (128 bit rastgele sır, `localStorage`
  `rpg-battle-cihaz`), görünen kimlik `cihazId = SHA-256(sır)`'ın ilk 80 biti (base32). Katılımda istemci `katil`'e `cihazId` + host'un
  verdiği nonce'la `HMAC(sır, nonce)` koyar; host (ve buluttaki kampanya nesnesi) yalnız özet/kimlik saklar. GM anahtarıyla aynı kalıp
  (§10.2), çalıştığı kanıtlı; anahtar çifti (WebCrypto P-256) gerekirse sonra. Cihaz kaybı = kimlik kaybı: Ayarlar'da **kurtarma
  kodu** (sırrın metin/QR dökümü) ve "bu cihazdan kimliği taşı". İleride Google/Supabase girişi `cihazId`'yi hesaba bağlar (yeni
  kimlik değil, bağlantı).
- **Saklama seçenekleri:**

  | Seçenek | Ne | Artı | Eksi | Maliyet |
  |---|---|---|---|---|
  | a. Yalnız GM cihazı | `localStorage` + JSON dışa/içe aktarma (`sheet/io.ts` kalıbı) | Sunucu yok, kişisel veri bizde değil, çevrimdışı | Tek cihaz; GM telefonu kaybolursa kampanya gider | 0 |
  | b. **Durable Object (SQLite)**, kampanya başına nesne | Var olan Worker'a `KampanyaNesnesi`, `idFromName(kampanyaId)` | Aynı yığın ve dağıtım; nesne içinde güçlü tutarlılık; `deleteAll` ile anında silme; AB yetki alanı seçeneği | Kampanyalar arası sorgu yok (gerek de yok) | Ücretsiz katman yeter (aşağıda) |
  | c. D1 (tek SQLite veritabanı) | Tablolar: kampanya, not, oturum | Sorgulanabilir, yedek/dışa aktarma kolay | Tek veritabanı yazma darboğazı; şema göçü | Ücretsiz katman yeter |
  | d. Supabase (Postgres + giriş) | Ayrı hizmet | Google girişi hazır | İkinci sağlayıcı, ikinci gizlilik beyanı; ücretsiz (Free) projeler 7 günlük düşük etkinlikte duraklatılır, 1 yıl içinde geri açılabilir; ücretli planda duraklatma yok (§11.17 kaynak 1) | 0 → ücretli kademe |

  **Öneri:** B-1'de **a** (GM cihazı yetkili, dışa aktarma), B-3'te isteğe bağlı **b** ("Bulutta yedekle", varsayılan kapalı, açık
  rıza). Kampanyayı bulutta tutmak oyuncu cihazlarına "son oturumdan devam"ı da verir; ama ilk adımda kişisel veriyi sunucuya
  koymamak gizlilik yükünü (§11.12) sıfırlar. Supabase yalnız Google girişi istenince.
- **Bulut yedeği (b) ayrıntısı:** HTTP uçları `PUT/GET/DELETE /kampanya/<id>` (WebSocket değil; GM cihazı 30 sn gecikmeli yazar), yetki
  GM cihaz anahtarının özeti (ilk `PUT` sahiplenir), oyuncu yalnız kendi görebileceğini `GET /kampanya/<id>/oyuncu` ile ve kendi
  `cihazId` kanıtıyla okur (GM notları hiç dönmez). Satırlar: meta 1, not başına 1, oturum başına 1 (SQLite satır sınırı içinde).
  **12 ay** hareketsiz kampanya nesne alarmıyla silinir. Nesne AB yetki alanında açılabilir (Durable Objects "jurisdiction", doğrulandı:
  §11.17 kaynak 2; ad aynı olsa da yetki alanı başka kimlik verir, sonradan taşınmaz: AB seçilecekse baştan).
- **Yük ve aylık maliyet tahmini (b):** varsayım 1000 aktif GM, ayda 4 oturum, oturum başına ≈150 satır yazımı → ≈600 bin satır/ay
  ≈ 20 bin/gün; okuma bunun birkaç katı; depolama 1000 × ≈300 KB ≈ 0,3 GB. DO SQLite ücretsiz katmanı günde 5 milyon satır okuma,
  100 bin satır yazma ve 5 GB depolama veriyor (Cloudflare DO fiyat sayfası) → **0 $**. ≈5000 aktif GM'de günlük yazma sınırına
  yaklaşılır; o noktada Workers Paid (en az 5 $/ay) gerekir. D1'in ücretsiz katmanı da aynı büyüklükte (günde 5 M okuma, 100 bin
  yazma, 5 GB); ücretli kademede aşım satır yazmada milyon başına 1 $, depolama GB-ay 0,75 $. Oda trafiği (zar, işaret, çizim) DO
  istek kotasına sayılır (gelen WebSocket iletisi 20:1 oranla istek sayılır; §11.17 kaynak 3); §11.0 hız sınırları bunu tavanlar, dağıtımdan sonra panodan ölçülür.
- **Boyut:** B-1 yerel kampanya orta; B-3 bulut yedeği + kimlik + silme büyük.

### 11.4 Kampanya notları ve oturum günlüğü (Faz B)

**Uygulandı (ODA-8f-2, 2026-12-20; protokol 6 → 7):** saf `src/room/masa/notlar.ts` (`Not`, `notYaz`/`notSil` yetki ve
`tabanRev` denetimiyle, `notlarNormal`, `notHizi`, `oyuncuNotlari`, `oturumOzetVerisi`), `Kampanya.notlar` ve oturumda
`katilanlar`/`seviyeler`/`ozetNotId`, savaş özetinde `dusenler` (`KAMPANYA_SURUM` 1 aynı; eski kayıtta boş). Host oturum boyunca
notlarda yetkili (`notYaz`, `notSil`, `notListesi`; `not` olayı uygulamada kampanya kaydına yazılır); kampanya kimliği değişince
notlar o kampanyanınki olur ve herkese yeniden gider. Mesajlar `not_yaz { istekId, not, tabanRev? }`, `not_sil { istekId, id }`;
host `notlar { notlar | null }` (katılımda; null: kampanyasız oda), `not_degisti { not, istekId? }`, `not_silindi`, `not_red
{ istekId, neden }` (`eski_rev`, `yetki`, `boyut`, `hiz`, `gecersiz`, `yok`). Sınırlar: başlık 120, metin 10 000, kampanya başına
200 not ve 400 000 karakter (yerel depo payı), oyuncu dakikada 10. Plandan farklar: (1) yazar kimliği `cihazId` değil kampanya
oyuncu kimliği (8f-1'deki kimlik modeli; Game Master null); (2) ayrı `oturum_ozeti` mesajı yok: özet `oturumId`'li bir `herkes`
notu olarak `not_degisti` ile gider; (3) oyuncunun `kendime` notu oyuncu cihazında (`src/oda/notStore.ts`), Game Master'ınki
kampanyada; (4) kimliksiz (kampanya kanıtı olmayan) ve susturulan oyuncu not yazamaz, okur; (5) oturum bitince oda açık kalırsa
yeni oturum "Yeni oturum başlat" ile (kendiliğinden açılmaz); (6) etiketler (`etiketler?`) yok. Özet taslağı: katılanlar
(oturumda görülen kampanya oyuncuları), savaşlar (harita, sonuç, tur, düşen parti üyeleri), seviye atlayanlar (oturumdaki kopya
değişiminden), açık d20 masa zarlarında doğal 20/1. Arayüz tembel `src/screens/masa/NotDefteri.tsx` (lobide 📝 katı, savaşta 📝
düğmesi), `KampanyaPaneli.tsx` "Oturumu bitir". Uçtan uca `node scripts/oda8f2-e2e.mjs [--ekran]` (`docs/oda-8/notlar.png`).

- **Veri:** `Not { id, kampanyaId, yazar: { cihazId, ad }, gorunurluk: 'herkes' | 'gm' | 'kendime', baslik (≤ 120), metin (≤ 10 000,
  düz metin + basit işaretleme), etiketler?, olusturma, guncelleme, rev }`. `kendime` notu yalnız yazarın cihazında kalır (hiç
  gönderilmez). Oyuncu `herkes` notu yazabilir, GM bütün notları düzenler/siler.
- **Mesajlar:** istemci → host `not_yaz { not, tabanRev }`, `not_sil { id }`; host → `not_degisti { not }` (görünürlüğe göre süzülür),
  `not_silindi { id }`, katılımda `notlar { notlar }`, `not_red { id, neden: 'eski_rev' | 'yetki' | 'boyut' }`. Çakışma: aynı nottaki
  eski `tabanRev` reddedilir, istemci yeniden açar (birleştirme yok; not tek kişinin metni), GM kazanır (ODA-6a kuralı).
- **Oturum sonu özeti:** "Oturumu bitir"de saf `oturumOzeti(kampanya, oturum, savaslar, zarGunlugu)` taslak üretir: katılanlar,
  oynanan savaşlar (harita, sonuç, tur sayısı, düşenler; `sonSavas` ve `battle_finished`'ten), seviye atlayanlar, öne çıkan zarlar
  (doğal 20/1 sayısı, yalnız açık zarlardan). GM serbest metni ekler, `herkes` notu olarak yayınlanır (`oturum_ozeti { not }`).
  Savaş kaydı okunur ama değiştirilmez.
- **Boyut:** orta.

### 11.5 Savaş sisi (Faz C)

**Uygulandı (ODA-8d, 2026-12-19):** saf `src/room/masa/sis.ts` (`haritaAnahtari` = `<kimlik>:<varyant>:<ızgara>[:m]`, aynalı ayrı;
bit dizisi base64, `sisDegistir`, `fircaDizinleri`, `dikdortgenDizinleri`, `sisGorunumu`, `farkiUygula`), host `sisEtkin`/`sisAltigen`/
`sisHepsi` (yalnız oynanan harita), protokol 4 `sis_durum`/`sis_fark` (yalnız host → üye). Kullanıcı kararı (2026-12-19): oyuncu
cihazına sisin **yalnız açık altıgenleri** gider; Game Master'ın öbür haritalardaki sisleri ve kapalı bölgeye dair başka masa
verisi gönderilmez. Savaş olayları O3'teki gibi ham gider (bu katman görünüm; sıkı mod ayrı karar, §8 madde 1). Sis kaydı
`Oda.masa.sis` yerine Game Master'ın canlı kaydında (`rpg-battle-oda-canli` `sisler`; diriltmede sürer, `ODA_SURUM` aynı).
Arayüz `src/screens/masa/SisKatmani.tsx` (tembel; §11.13 masa parçası): sis zemin efektlerinin ve nesnelerin üstünde, jetonların
altında; dünyanın tamamı maskeyle örtülür (ızgara dışı görsel kenarı dahil). Oyuncuda ve "Oyuncu gözüyle" önizlemede gövdesi
bütünüyle sisteki parti dışı yaratığın jetonu, hasar yazısı, mini harita noktası, sıra şeridi yüzü ("?") ve olay okları
çizilmez; o altıgene dokunuş yok sayılır. Fırça 1/3/5 ve dikdörtgen; dokunarak düzenleme kamerayı kaydırmaz (düzenlemeyi kapatınca
kamera aynen).

GM'in açıp kapattığı alanlar; **yalnız görünüm**, oyuncunun görüş modelinden (`sightConditions`, karanlık, gece görüşü) ayrı.

- **Veri:** `Sis { haritaAnahtari: '<kimlik>:<varyant>:<izgara>', acik: string (bit dizisi, base64; altıgen sırası haritanın ızgara
  dizini), etkin: boolean }`. 62×31'de 1922 altıgen ≈ 240 bayt. Odanın kaydında isteğe bağlı `Oda.masa.sis[haritaAnahtari]` (isteğe bağlı
  alan; `ODA_SURUM` 2 aynı, eski okuyucu yok sayar). Savaş kaydına girmez; savaş kayıttan açılınca sis odadan okunur.
- **Mesajlar:** host → oyuncular `sis_durum { sis }` (açılışta ve savaş başında), `sis_fark { haritaAnahtari, ac: number[], kapa:
  number[] }`. GM'in fırça/dikdörtgen/altıgen seçimiyle açma-kapama yalnız GM'de (ve izinliyse yardımcı GM'de, §11.10).
- **Kurala dokunmaz:** yapay zekâ, görüş hattı, hedefleme, Algı, alan önizlemesi sisi bilmez. Oyuncu cihazında sisli altıgenin
  zemini, nesnesi ve düşman jetonu çizilmez; oyuncunun **kendi** jetonu ve dostları her zaman görünür. Sisli altıgendeki düşmana
  hedefleme arayüzden yapılamaz (jeton çizilmiyor); motor reddetmez (kural değil).
- **Gizlilik düzeyi:** ham olaylar O3'teki gibi oyuncuya gider; sis tarayıcı araçlarıyla aşılabilir (ev masası için yeterli; sıkı
  mod §8 madde 1, ayrı karar). Bunu Ayarlar'daki açıklamada da söyle.
- **Arayüz:** `src/ui/masa/SisKatmani.tsx` (tembel; harita görselinin ve jetonların üstünde, HUD'un altında, kamera dünya
  koordinatında), GM'de "Oyuncu gözüyle önizle". Tek cihazda (çevrimiçi değil) sis yok.
- **Boyut:** orta.

### 11.6 İşaret (ping) ve çizim katmanı (Faz C)

- **İşaret:** `isaret { at: { col, row } | { x, y } (dünya koordinatı), renk }` → herkese `isaret_goster { kimden, at, renk }`;
  3 sn yaşar, kaydedilmez. Uzun basma ya da Alt+tık.
- **Çizim:** `cizim_ekle { cizgi: { id, noktalar (dünya koordinatı, 1 px'e nicemlenmiş, en çok 200 nokta), renk (8'lik palet),
  kalinlik (3 kademe), omur: 'tur' | 'savas' } }`, `cizim_sil { id | 'benimkiler' | 'hepsi' (yalnız GM) }`. Çizgi **bittiğinde** tek
  mesaj (nokta nokta değil). Host bellekte en çok 300 çizgi; `tur` çizgileri tur değişiminde, hepsi savaş sonunda silinir.
  Savaş günlüğüne ve kayda girmez.
- **Denetim:** GM "Oyuncular çizebilir" anahtarı (`masaAyar.cizim`), Sustur (§10.6) susturulan üyenin işaret ve çizimlerini de
  saklar, GM "Hepsini sil".
- **Arayüz:** savaş ekranında kalem modu (≡ menüsü), SVG katmanı `src/ui/masa/CizimKatmani.tsx` (tembel, sisle aynı katman ailesi).
- **Boyut:** orta.

**Uygulandı (ODA-8e, 2026-12-19):** saf `src/room/masa/cizim.ts` (`nicemle` 1 birim + en çok 200 nokta, doğrulayıcılar,
`kovaGec`, `cizgiEkle` en çok 300, `cizgiSil` yetkisiyle, silgi `enYakinCizgi`, `siraAnahtari`); host (`isaretKoy`, `cizimEkle`,
`cizimSil`, `cizimOyuncularAyarla`, `cizimler`) çizgi kimliğini ve sahibini kendisi verir, çizgiyi çizildiği haritanın anahtarıyla
tutar (sisle aynı `haritaAnahtari`), oyuncuya yalnız oynanan haritanınkiler gider. İstemci mesajları `isaret`, `cizim_ekle`,
`cizim_sil`; host mesajları `isaret_goster`, `cizim_durum`, `cizim_eklendi`, `cizim_silindi`: **`ODA_PROTOKOL` 4 → 5** (8d ayrı
PR'da yayınlandığı için "aynı dalda ise 4" koşulu tutmadı; sonraki dilimlerin protokol numaraları birer kayar: 8f 6, 8g 7, 8j 8; 8f ikiye bölündü: 8f-1 6, 8f-2 7, 8g 8, 8j 9).
`tur` çizgileri sıra (tur + sıradaki) değişince, hepsi savaş bitince ve yeni savaşta silinir; bitmiş savaşa çizgi eklenmez.
"Oyuncular çizebilir" (host'ta, varsayılan açık; plandaki `masaAyar.cizim` yerine, oda kaydına girmez) kapalıyken oyuncunun
işareti ve çizgisi alınmaz, kendi çizgisini silebilir; izleyici çizmez; susturulan üyenin çizgileri silinir, susturma sürdükçe
işaret/çizgisi alınmaz (kaldırınca eskiler geri gelmez). Canlı kayda girmez (diriltilen odada çizgi yok). Arayüz
`src/screens/masa/CizimKatmani.tsx` (plandaki `src/ui/masa/` yerine öbür masa araçlarıyla; tembel ≈8,9 kB): jetonların üstünde
çizgiler ve 3 sn işaret, ≡ ▸ Çizim paneli (kalem, işaret, silgi; 8 renk, 3 kalınlık, "Sıra değişince"/"Savaş bitince", benimkileri/
hepsini sil). İşaret "Alt+tık / uzun basma" yerine panelin İşaret aracıyla (savaşın dokunuşlarıyla çakışmasın). Determinizm testi
8e trafiği (iki taraftan işaret, çizgi, silme) ile; uçtan uca `node scripts/oda8e-e2e.mjs [--ekran]`.

### 11.7 Hazır karşılaşma: tek tıkla yerleştir (Faz C)

**Uygulandı (ODA-8b, 2026-12-19):** saf `src/app/hazirKarsilasma.ts` (`hazirBolge`, `hazirUygun`, `hazirKarsilasma`),
arayüz `src/ui/gm/HazirKarsilasma.tsx` (kurulumun düşmanlar bölümünde "⚄ Hazır karşılaşma" katı: Düşük/Orta/Yüksek → Üret →
bölge, XP/bütçe ve liste → Yerleştir / Yenile; zorluk değişince aynı tohumla yeniden üretilir). Yerleştir seçili canavar
adetlerini değiştirir, kâğıt düşmanlar kalır. Mesaj yok, `ODA_PROTOKOL` 2; kural/kayıt sürümü aynı. Determinizm testi 8b trafiği
(her komutta üretim, kendi zarıyla) ve "hazır liste = elle liste" denetimi; uçtan uca `node scripts/oda8b-e2e.mjs [--ekran]`,
görüntü `docs/oda-8/hazir-karsilasma.png`. Plandan fark yok.

Var olan bölge karşılaşma üreteci (`src/journey/encounter.ts` `regionEncounter`) Game Master kurulumuna bağlanır.

- **Akış:** kurulumda düşman adımında "Hazır karşılaşma": zorluk (`EncounterDifficulty`: low/moderate/high) → üret → liste önizlemesi
  (XP, bütçe) → "Yerleştir" (var olan düşman listesi ve otomatik yerleşim) / "Yenile".
- **Bölge:** seçili haritanın `REGIONS` kaydı varsa o; yoksa haritadan kurulur: `{ id: harita, harita: { mapId, variantId },
  carpan: 1 }` (ortam listesi haritanın kendi ortamlarından). Seviyeler partiden; `uygun` = Gargantuan yer denetimi
  (`gargantuanRoomAt`) ve multiHex kapalıyken büyük gövde kuralı (seçicinin bugünkü süzgeci).
- **Kod:** saf `hazirKarsilasma(map, variant, levels, difficulty, rng)` (`src/app/hazirKarsilasma.ts`), arayüz `src/ui/gm/`. Mesaj yok
  (GM tarafı); çevrimdışı tek cihazda da çalışır. Savaşa giren düşman listesi elle seçilenle aynı biçimde: kural ve kayıt aynı.
- **Boyut:** küçük.

### 11.8 Karakter paylaşım bağlantısı (Faz D)

Salt okunur, iptal edilebilir bağlantı: "Bu karakterime bak".

- **Seçenekler:** (i) bağlantının içinde sıkıştırılmış karakter (`#kart=…`): sunucusuz ama **iptal edilemez** (şartı karşılamıyor);
  (ii) **sunucuda anlık görüntü + jeton**: iptal edilebilir. Öneri ii.
- **Veri:** `Paylasim { jeton (128 bit, base32), sahipOzet (cihaz anahtarı özeti), kart (salt okunur görünüm: ad, tür/soy, sınıf/alt
  sınıf/seviye, yetenekler, AC/HP, beceriler, büyüler, eşya adları, jeton görsel kimliği, isteğe bağlı hikâye), olusturma, bitis
  (varsayılan 30 gün) }`; ≤ 64 KB. Oyuncu adı, oda, kampanya, not **girmez**.
- **Saklama:** D1 tek tablo (`paylasim`), Worker uçları `POST /kart` (yarat), `GET /kart/<jeton>` (oku, önbellek 60 sn), `DELETE
  /kart/<jeton>` (sahip kanıtıyla iptal), günlük Cron ile süresi dolanlar silinir. KV iptali dakikaya dek gecikir; D1 anında.
- **Uygulama:** karakter ekranında "Paylaş" (bağlantı + "Bağlantıyı kaldır"), açılış adresi `?kart=<jeton>` → tembel salt okunur kart
  ekranı (ana parçada yalnız adres denetimi). Kartta "Bildir" (§10.6 yolu).
- **Alternatif (düşürülürse):** var olan dosyaya aktarma (`src/screens/sheet/io.ts`) zaten paylaşım sağlar; bağlantı yalnız kolaylık.
- **Boyut:** orta.

### 11.9 Kendi haritanı yükle (Faz D)

- **Model:** dikdörtgen görsel + ızgara: `OzelHarita { kimlik: 'ozel:<sha256 ilk 16>', ad, gorsel (webp, ≤ 2048 px uzun kenar,
  ≤ 1,5 MB), sutun, satir (5×5…62×31), hexFeet (5 | 3), kenar/ofset, zemin (varsayılan açık zemin `.`; GM fırçayla duvar/zorlu
  arazi/su boyar), isiklar? }`. Var olan harita doğrulamasından (`maps.ts`) geçer; tavan, yükseklik, kural yok (sade harita).
- **Saklama:** GM cihazında IndexedDB (Boss atölyesi görsel deposu kalıbı, `rpg-battle-ozel-harita`); çalışma anında kayıt
  (`registerOzelHarita`, fikstür kaydının aynısı). Savaş kaydı yalnız var olan `map.id` alanında `ozel:<özet>` tutar: **kayıt biçimi
  değişmez**; harita cihazda yoksa "Harita bu cihazda yok" uyarısı.
- **Odada:** host oyunculara `harita_paylas { kimlik, tanim, gorsel (parçalı) }` yollar; `parcala` (§10.6) 300 000 karakterlik
  parçalarla ≈ 7 parça. Oyuncu cihazı belleğe kaydeder, oda bitince siler. **Sunucuda saklanmaz** (aktarıcı yalnız geçirir).
- **Politika riski:** yüklenen görsel başkalarına gösterilen kullanıcı içeriği (Play UGC, App Store 1.2): bildir/sustur/engelle var
  (§10.6), kullanım koşullarına telif ve uygunsuz içerik maddesi eklenmeli. Sunucuda barındırmadığımız için telif bildirimi yükü
  küçük; R2'de barındırma **önerilmez** (moderasyon ve telif sorumluluğu bize geçer).
- **Boyut:** büyük (ızgara oturtma arayüzü, fırça, doğrulama, aktarım). **Düşürülebilir/ertelenebilir.**

### 11.10 İkinci GM (yardımcı) (Faz D)

- **Rol modeli:** `rol: 'gm' | 'yardimci' | 'oyuncu' | 'izleyici'` (odada `uyeRolleri: Record<istemciId, rol>`). Yetkili cihaz yine
  tek: asıl GM'in host'u. Mesaj `rol_ver { istemciId, rol }` (yalnız asıl GM), `uye_durumu` rolü taşır.
- **İzin tablosu** (`src/room/auth.ts` genişler):

  | İş | Asıl GM | Yardımcı | Oyuncu |
  |---|---|---|---|
  | Düşman tarafı komutları (savaşçı başına atama `yonetim[combatantId]`) | ✓ | atananlar | — |
  | Gizli görünüm (GM izleyicisi, gizli zar/not) | ✓ | ✓ | — |
  | Sis, çizim silme, işaret | ✓ | ✓ | işaret/çizim |
  | Not düzenleme (`gm` notları) | ✓ | ✓ | — |
  | Karakter kopyası düzenleme, ayarlar, kurallar, katılım onayı, rol verme, savaşı bitirme, sonuç uygulama | ✓ | — | — |

- **Çakışma kuralı:** bütün komutlar host'ta sıraya girer (`tabanSeq`); aynı savaşçıya iki komut gelirse ilki uygulanır, ikincisi
  `komut_red` (bugünkü kural). Zar/tepki istemi savaşçının atandığı cihaza, atama yoksa asıl GM'e; asıl GM her istemi yanıtlayabilir
  (O2'deki "GM yine karar verebilir"). Not/sis çakışmasında asıl GM kazanır.
- **Risk:** gizli bilgi bir cihaza daha gider (yardımcıya gizli görünüm ham olarak gider: o da GM sayılır). Yardımcıya yalnız GM
  izleyicisi süzgeci uygulanır; asıl GM rolü geri alabilir.
- **Boyut:** orta–büyük.

### 11.11 Sunucu değişiklikleri özeti

| Madde | Aktarıcı (oda) | Yeni uç | Saklama |
|---|---|---|---|
| 1, 2, 4 (canlı), 5, 6, 7, 10 | değişmez (yük opak) | yok | GM cihazı |
| 3 bulut yedeği | değişmez | `/kampanya/*` (HTTP) | DO SQLite (kampanya başına) |
| 8 paylaşım | değişmez | `/kart/*` (HTTP) | D1 tek tablo |
| 9 özel harita | değişmez (parçalı geçiş) | yok | GM cihazı (IndexedDB) |

Yeni uçlar aynı Worker'da, `[[ratelimits]]` ile; depoda hesap kimliği/sır yok (D1 kimliği `wrangler.toml`'a yazılmaz, `wrangler d1
create` çıktısı kullanıcının yerel dosyasına; README adımları PowerShell).

### 11.12 Gizlilik, veri koruma, mağaza beyanları, sürümler

- **Veri envanteri:** görünen ad (takma ad), cihaz kimliği (rastgele, kişiye bağlanmaz), oda kodu, mesaj/zar/işaret/çizim (geçici,
  sunucuda tutulmaz), notlar ve kampanya (yalnız bulut yedeği açıksa sunucuda), paylaşım kartı (sunucuda, süreli), özel harita (sunucuda
  yok). Konum, e-posta, telefon, reklam kimliği **yok**.
- **KVKK/GDPR:** veri sorumlusu geliştirici; aydınlatma metni + gizlilik politikası (uygulama içinden ve mağaza sayfasından erişilir).
  Hukuki dayanak: hizmetin sunulması (sözleşme) ve bulut yedeğinde **açık rıza** anahtarı. Saklama süreleri yazılı (kampanya 12 ay
  hareketsizlik, kart 30 gün, oda 24 saat). **Yurt dışına aktarım:** Cloudflare yurt dışında; KVKK m. 9 (2024 değişikliği) standart
  sözleşme/bildirim gerektirebilir → **avukat onayı** (ICERIK-DEPOYA'daki gibi) bulut yedeği ve paylaşım bağlantısı yayına girmeden.
  Çocuklar: oyun 13+ (Play "Aileler" politikasına girmemek için hedef kitle beyanı); GDPR'de 13–16 rıza yaşı ülkeye göre.
- **Uygulama içi silme hakkı:** Ayarlar ▸ "Verilerim": kampanyayı sil (yerel + bulut `deleteAll`, anında), paylaşım bağlantılarımı
  kaldır, "Bu cihazın bütün bulut verisini sil" (cihaz anahtarına bağlı her şey) ve yerel sıfırlama. Hesap yok ama Play'in veri silme
  sorusu için web'den silme isteği adresi (gizlilik politikasında) de verilir.
- **Play "Veri güvenliği" formu:** toplanan: Uygulama etkinliği ▸ diğer kullanıcı içeriği (not, mesaj, çizim, harita), Uygulama
  bilgileri ve performans yok; Cihaz veya diğer kimlikler (cihaz kimliği; yalnız bulut yedeği/paylaşım açıkken). Üçüncü tarafla
  paylaşım: yok (diğer oyunculara gönderim kullanıcının başlattığı eylem). Aktarımda şifreleme: evet (yalnız `wss`/`https`, §10.3).
  Silme isteği: evet. Zorunlu değil: bulut yedeği isteğe bağlı.
- **Apple gizlilik etiketleri:** "Kullanıcı İçeriği (Oyun İçeriği, Diğer)" ve "Tanımlayıcılar (Kullanıcı Kimliği)": kullanıcıya bağlı,
  izleme için değil; "İzleme yok".
- **Mağaza politikasına değenler:** 2 (açık zar metni etiketi, düşük), 4 (paylaşılan not: UGC), 6 (çizim: UGC), 8 (herkese açık
  bağlantı: UGC + kişisel veri), 9 (görsel yükleme: UGC, en yüksek), 3-b (sunucuda kişisel veri: Veri güvenliği formu değişir).
  Bildir/sustur (§10.6) hepsini kapsayacak biçimde genişler; "engelle" (bir cihaz kimliğini kampanyadan kalıcı çıkarma) Faz B'de
  eklenmeli (Apple 1.2 "kullanıcıyı engelleme" ister). 1, 5, 7, 10 politikaya değmez.
- **Sürümler:** kural sürümü 157, `SAVE_VERSION` 43, karakter kayıt sürümü 4 **aynı**. `ODA_PROTOKOL` mesaj kümesini değiştiren her PR'da
  +1 (2 → 3 zar günlüğü, → 4 sis/işaret/çizim, → 5 not/kampanya, → 6 rol); katılımda build eşitliği zaten zorunlu, sayı sözleşmenin
  kaydı. `ODA_SURUM` 2 aynı (yalnız isteğe bağlı alanlar: `kampanyaId`, `masa`); kampanya kendi `KAMPANYA_SURUM` 1'iyle ayrı anahtarda.
  Canlı kayıt `rpg-battle-oda-canli`'ya isteğe bağlı `zarlar`.

### 11.13 Paket boyutu

Ana parça bugün ≈458 kB / 500 kB. Bütün masa arayüzü tembel parçalarda: `odaMasa` (özet paneli, zar günlüğü, not), `masaKatman` (sis,
çizim, işaret; savaş ekranı yalnız çevrimiçi odadayken yükler), `kampanya`, `kartSalt` (paylaşım görünümü), `ozelHarita`. Çekirdek
`src/room/masa/` yalnız `odaCanli` parçasına girer. Ana parçaya giren: `?kart=` adres denetimi ve kampanya kartı girişi (≈1 kB). Her
PR'da `scripts/paket-siniri.mjs` ölçümü raporda.

### 11.14 Test planı

- **Saf birim testleri** (`src/room/masa/*.test.ts`): özet satırları (kopya ve savaştaki savaşçı), zar ifadesi ayrıştırma ve sınırlar,
  sis bit dizisi aç/kapa ve ızgara anahtarı, çizim nicemleme/sınırlar, not rev çakışması, oturum özeti, kampanya göçü, izin tablosu.
- **Bellek hub'ında tümleşik testler** (ODA-6 kalıbı, `src/room/oda8.test.ts`): gizli zar ve GM notu **hiçbir oyuncuya gitmiyor**
  (gönderilen bütün zarflar taranır), susturulan üyenin çizimi saklanıyor, yardımcı GM'in yetki sınırları, yeniden katılımda geçmiş.
- **Değişmezlik testi:** aynı tohumla bir savaş masa araçları açık (zar, sis, çizim, not trafiğiyle) ve kapalı oynanır; olay listesi,
  `ozet` hash'i ve `replay` sonucu eşit; `CURRENT_RULES`, `SAVE_VERSION`, `CHARACTER_SAVE_VERSION` değerleri sabit.
- **Sunucu:** `scripts/oda-cf-e2e.ts`'e kampanya ve kart adımları (yerel `wrangler dev`: yetkisiz yazma reddi, silme sonrası 404, kart
  iptali anında); canlıda `--canli`.
- **Tarayıcı:** `scripts/oda8-e2e.mjs` iki bağlam (zar, sis, işaret, not, oturum özeti) ve arayüz değişen her PR'da tek ekran görüntüsü.
- Hafif doğrulama modu: typecheck, ilgili testler, build, `modulBaslatma` + `kancaYaprak`; `check:harita` yalnız savaş çizimine
  katman ekleyen PR'larda (C5, C6, D9).

### 11.15 PR dilimleri ve öneri sırası

| Sıra | PR | Madde | Boyut | Protokol | Sunucu |
|---|---|---|---|---|---|
| 1 | ODA-8a | 1 GM özet paneli | küçük | — | — |
| 2 | ODA-8b | 7 Hazır karşılaşma | küçük | — | — |
| 3 | ODA-8c | 2 Ortak zar günlüğü | orta | 3 | — |
| 4 | ODA-8d | 5 Sis (masa katmanı altyapısı) | orta | 4 | — |
| 5 | ODA-8e | 6 İşaret + çizim | orta | 4 (aynı dalda ise) | — |
| 6 | ODA-8f | 3 Kampanya (yerel) + cihaz kimliği + 4 notlar/oturum özeti | orta–büyük (iki PR'a bölünebilir; bölündü: 8f-1 kampanya + kimlik, 8f-2 notlar + oturum özeti) | 5 (gerçekleşen: 8f-1 6, 8f-2 7) | — |
| 7 | ODA-8g | 10 Yardımcı GM | orta–büyük | 6 | — |
| 8 | ODA-8h | 3-b Bulut yedeği + "Verilerim" + gizlilik metni | büyük | — | DO |
| 9 | ODA-8i | 8 Paylaşım bağlantısı | orta | — | D1 |
| 10 | ODA-8j | 9 Kendi haritan | büyük | 7 | — |

- **Neden bu sıra:** sunucusuz ve politikaya değmeyen, oyun masasına en çok katkı verenler önce (1, 7, 2, 5, 6); kampanya kimlik ve
  not modelini kurar, yardımcı GM onun rol alanını kullanır; sunucuda kişisel veri tutan işler (8h, 8i) avukat onayından sonra.
- **Düşürülebilir:** 9 (en büyük iş, en yüksek mağaza riski; yerine hazır harita kütüphanesi zaten geniş), 8 (dosyaya aktarma
  aynı işi görür), 3-b (yerel kampanya + dışa aktarma ev masası için yeter). 10 küçük masalarda gereksiz olabilir.

### 11.16 Riskler

1. **Gizli bilgi sızması:** yeni "yalnız GM" verisi host'ta süzülmezse bütün oyunculara gider. Önlem: süzgeç tek fonksiyonda
   (`masaHedefleri(mesaj, uyeler)`), tümleşik testte bütün zarflar taranır.
2. **Sisin aşılabilmesi:** ham olaylar oyuncuya gittiği sürece tarayıcı araçlarıyla okunur (O3 düzeyi). Sıkı mod ayrı karar.
3. **DO istek maliyeti:** çizim/işaret trafiği istek kotasını tüketebilir; hız sınırları ve "çizgi başına tek mesaj" tavan koyar,
   dağıtımdan sonra ölçülür.
4. **Kimlik kaybı:** cihaz anahtarı silinirse oyuncu kampanyada "yeni kişi" olur; kurtarma kodu ve GM'in elle eşlemesi ("bu oyuncu
   eskisidir") önlem.
5. **Hukuk:** yurt dışına aktarım ve çocuk kitlesi; bulut ve paylaşım yayına avukat onayıyla girer.
6. **Mağaza incelemesi:** UGC maddeleri (4, 6, 8, 9) bildir/sustur/engelle ve kullanım koşulları olmadan reddedilebilir.
7. **Özel harita ve kayıt:** `ozel:` kimlikli savaş kaydı haritası olmayan cihazda açılamaz (biçim aynı, içerik eksik); açık uyarı.
8. **Bakım yükü:** her yeni masa katmanı savaş ekranının çizim sırasına girer; katmanlar tek kapsayıcıda (`MasaKatmanlari`), savaş
   kodu yalnız bir yerde çağırır.

### 11.17 Onay, kararlar ve doğrulanan kaynaklar (2026-12-19)

**Kullanıcı kararları:**

- Plan onaylandı; sıra §11.15'teki gibi. **Hiçbir madde çıkarılmıyor.** Bulut yedeği (8h), paylaşım bağlantısı (8i) ve kendi haritan
  (8j) en sonda.
- **Kendi haritan** ilk sürümde yalnız yerel (GM cihazı + odada geçici aktarım); sunucuya yükleme yok.
- **Bulut yedeği ve paylaşım bağlantısı** kodlanabilir ama **kapalı bayrakla** gelir (`src/app/features.ts`, varsayılan kapalı); avukat/KVKK
  onayına dek açılmaz.
- Her dilim ayrı PR: küçük commit'ler, DECISIONS son commit, `birlesik` ile eşit, onay beklenir. Her PR'da savaş determinizm testi
  (`src/room/masa/determinizm.test.ts`: masa araçları açık/kapalı aynı olaylar, durum ve replay; dilim kendi trafiğini ekler) çalışır,
  her dilimde ekran görüntüsü verilir.
- `ODA_PROTOKOL` yalnız yeni mesaj türü ekleyen PR'da artar (8a ve 8b mesaj eklemez: 2 kalır).

**Doğrulanan kaynaklar** (resmî belgeler; bulut ortamı belge sitelerine erişemediği için sitelerin kaynak depolarından okundu,
2026-12-19):

1. **Supabase ücretsiz proje duraklatma:** "Supabase pauses Free Plan projects that show low activity over a 7-day period to save
   server resources." · "Projects under a paid plan cannot be paused and are not subject to automatic pausing for inactivity." ·
   "You can restore a paused project for up to 1 year after it was paused". Etkinlik ölçütü: "A Free plan project is considered
   inactive if it does not receive sufficient user database activity over the past week"; duraklatmadan yaklaşık bir hafta önce uyarı
   e-postası. Kaynak: https://supabase.com/docs/guides/platform/free-project-pausing (depo:
   `supabase/supabase` `apps/docs/content/guides/platform/free-project-pausing.mdx`). Fiyat sayfasındaki not: "Free projects are paused
   after 1 week of inactivity." (`packages/shared-data/plans.ts`, https://supabase.com/pricing). **Sonuç:** Supabase'e geçilirse ya
   ücretli plan ya da düzenli etkinlik gerekir; plan önerisi (önce DO) değişmez.
2. **Durable Objects AB'de tutma (jurisdiction):** "Jurisdictions are used to create Durable Objects that only run and store data
   within a region to comply with local regulations such as the GDPR or FedRAMP." Kullanım: `env.MY_DURABLE_OBJECT.jurisdiction("eu")`
   (önerilen; `newUniqueId({ jurisdiction: "eu" })` de olur), desteklenen yerler `eu`, `us`, `fedramp`. Sınırlar: "Workers may still
   access Durable Objects constrained to a jurisdiction from anywhere in the world. The jurisdiction constraint only controls where the
   Durable Object itself runs and persists data." · "A DurableObjectId will be logged outside of the specified jurisdiction for billing
   and debugging purposes." · "It is possible to have the same name represent different IDs in different jurisdictions."
   Kaynak: https://developers.cloudflare.com/durable-objects/reference/data-location/ (depo: `cloudflare/cloudflare-docs`
   `src/content/docs/durable-objects/reference/data-location.mdx`). **Sonuç:** bulut yedeği (8h) kampanya nesnelerini baştan
   `jurisdiction("eu")` ad alanında açar (sonradan taşıma yok); nesne kimliğinin AB dışında günlüğe yazıldığı gizlilik metninde söylenir.
   Kimlik rastgele kampanya kimliğinden türediği için kişisel veri içermez. Oda aktarıcısı (ODA-7) yetki alanı kısıtsız kalır (içerik
   saklamaz).
3. **WebSocket istek sayımı:** fiyat sayfası örneklerinde gelen WebSocket iletileri "20 for WebSocket message billing ratio" ile
   istek sayılır (ör. "72 million requests / 20"); hibernation süre ücretini düşürür. Kaynak:
   https://developers.cloudflare.com/durable-objects/platform/pricing/ (depo: `src/content/docs/durable-objects/platform/pricing.mdx`).

