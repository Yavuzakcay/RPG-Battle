# Nesne durumları ve durum sprite'ları (NESNE-DURUM-LISTE)

Yalnız okuma raporu (2026-11-29, `birlesik` 67dad71a). Kod ve veri değişmedi. Amaç: durum sprite'ı (`nesne-<ad>-<durum>.webp`) üretilecek
nesne/durum çiftlerini ve bugün çizilen ipuçlarını tek yerde toplamak.

## Çizim nasıl ayırt ediyor

Tek çizim yeri `src/MapBattle.tsx` (nesne döngüsü, "Görev NESNE-SPRITE" yorumu), yardımcılar `src/ui/sprites.ts`, stiller `src/styles.css` `.map-object`.

Öncelik sırası:

1. **Durum sprite'ı**: `objectSprite(kind, at, HAVE, ob.state)` seçilen varyantın adından `-1`'i atar, sonuna `-<durum>` ekler; dosya
   `data/sprite-mevcut.json` listesindeyse o çizilir (ipucu yok).
2. **Taban sprite + ipucu**: durum dosyası yoksa taban sprite; `objectStateHint` yalnız üç durum için ipucu verir
   (`OBJECT_STATE_HINTS = ['open', 'locked', 'tipped']`), **hangi nesne türü olursa olsun**.
3. **Emoji yolu**: sprite hiç yoksa renkli altıgen + `nesneler.json` `icon`.

Bugünkü ipuçları:

| Durum | Sprite yolunda (taban sprite) | Emoji yolunda |
|---|---|---|
| `open` | sprite soluk (`opacity 0.45`) + altında kesik çizgili altıgen (`polygon.state-hint`) | yalnız kapıda: altıgen soluk + kesik çizgi (`.door.open`); kale kapısı ve heykel gözünde fark yok |
| `locked` | sağ üstte 🔒 (`.object-lock`) | simgenin yanında 🔒 |
| `tipped` | sprite 80° dönük (`.sprite.hint-tipped`) | simge 80° dönük ve `opacity 0.6` |
| `closed`, `burning`, `read`, `out`, `loaded`, `spent` | ipucu yok (yalnız `<g>`'de CSS sınıfı, kuralı yok) | ipucu yok |

Durumdan bağımsız ayrımlar (durum sprite'ı gerekmez): bulunmamış gizli nesne Game Master'a soluk (`.secret`, 0.45), oyuncuya hiç
çizilmez; HP azalınca altta kırmızı çubuk (`ob.hp < def.hp`). Taşınan nesne (`carriedBy`), Faerie Fire parlaması (`outlined`),
nesne ışığı, Levitate irtifası ve Enlarge/Reduce çizimde ayrılmaz (ışık `litHexes` ile zeminde görünür).

**Yıkık / kırık / devrilmiş ağaç ayrı durum değil:** `object_destroyed` ve `object_removed` nesneyi listeden çıkarır (`reduce.ts`),
geride çizilecek nesne kalmaz; görünüm `tile_changed` ile zeminden gelir. Kale haritasındaki `map.gates`
(`open`/`closed`/`broken`, `mapcommands.ts` `gateAt`) nesne değil, zemin kuralıdır; nesne çizimi ona bakmaz.

## Nesne başına durumlar

Başlangıç durumu: `makeObject` `defaultState`'i yazar (`objects.ts`); harita JSON'unda `state` verilebilir (bugün: kapı `closed` ×4,
`open` ×1; kale kapısı `locked` ×2, `closed` ×1).

| Kimlik (`kind`) | Taban sprite | Durum anahtarı | Oluşturan komut / olay | Bugünkü ipucu |
|---|---|---|---|---|
| `door` | `nesne-door` | `closed` (varsayılan) | yer/kurulum; `object_use` `close`; `unlock` başarısı (kilit → kapalı) | yok (taban) |
| | | `open` | `object_use` `open` → `object_changed` | soluk + kesik altıgen (`nesne-door-open` varsa o) |
| | | `locked` | yalnız harita JSON'u / `place_object` `state` | 🔒 |
| `gate` | `nesne-gate` | `closed` (varsayılan) | kapı komutları (`def.door`), `gateLever` kolu kapatınca (`highlands.ts`) | yok |
| | | `open` | `object_use` `open`; `gateLever` kolu (`lever` `pull`) | sprite'ta soluk + kesik; emojide fark yok |
| | | `locked` | harita JSON'u | 🔒 |
| `table` | `nesne-table` | `tipped` (devrik) | `object_use` `tip` | 80° dönük |
| `brazier` | `nesne-brazier` | `tipped` (devrik) | `object_use` `knock` + `to` (kor dökülür, alev yüzeyi) | 80° dönük |
| | | `out` (sönük) | `object_use` `douse` (`brazierLight`, `wilds.ts`) | yok |
| `lever` | `nesne-lever` | `tipped` (çekili) | `object_use` `pull` (yürüyen merdiven, `objects.ts`); `gateLever` kolunun kendisi durum değiştirmez | 80° dönük |
| `statueEye` | `nesne-statue-eye` | `open` (dönmüş göz) | `object_use` `solve` (`waterfall`, `forest.ts`) | sprite'ta soluk + kesik; emojide fark yok |
| `tent` | `nesne-tent` | `burning` (yanan) | `object_use` `ignite`, ateş hasarı (`tentFire`, `forest.ts` `igniteEvents`) | yok (yalnız altındaki alev yüzeyi) |
| `plaque` | `nesne-plaque` | `read` (çözülmüş) | `object_use` `read` başarısı (`sentinelPuzzle`, `wilds.ts`) | yok |
| `cauldron` | `nesne-cauldron` | `out` (sönük) | `object_use` `douse` (`witchCauldron`) | yok |
| `ballista` | `nesne-ballista` | `loaded` (varsayılan, yüklü) | yer/kurulum; `object_use` `load` | yok (taban) |
| | | `spent` (boş) | `object_use` `fire` + `to` (`highlands.ts`) | yok |

Durumu olmayan, yalnız var/yok olan nesneler (durum sprite'ı gerekmez; değişince listeden çıkar):
`oilBarrel`, `powderKeg` (kırılınca yağ/patlama, çıkar), `chest` (açık sandık durumu yok), `tree` (`fell` → çıkar + zemin `t`/`p`/`k`),
`bridge` (yıkılınca çıkar, zemin `u`/su), `bonePile` (`scatter` ya da canlanma → çıkar), `boulderPile` (`roll` → çıkar), `iceSeal`,
`crackedWall`, `frozenFall` (kırılınca çıkar, zemin/geçit), `rock`, `key`, `benchLeg`, `chain`, `bucket`, `cudgel`, `droppedItem`,
`spellbook`, `sword`, `statue`, `potion`, `wand`, `amulet`, `ring`.

## Dosya adı biçimi

`nesne-<taban>-<durum>.webp`, `public/sprites/` altında.

- `<taban>`: `data/sprite-esleme.json` `objects.<kind>.sprites` içindeki **sprite adı** (`nesne-` öneki dahil), türün kimliği değil.
  Varyantlıysa `-1` atılır, öteki numara kalır (`nesne-x-2` → `nesne-x-2-open`).
- `<durum>`: `ObjectState` anahtarı aynen, İngilizce: `open`, `closed`, `locked`, `tipped`, `burning`, `read`, `out`, `loaded`, `spent`.
- Dosyanın adı `data/sprite-mevcut.json`'a girmeli (`npm run sprite-ice` yazar; ham dosya `assets-ham/sprite/<ad>.png|jpg` ya da
  sayfa kipinde `data/nesne-sayfalar.json` `ad`; ad kuralı `^(yuzey|nesne)-[a-z0-9]+(-[a-z0-9]+)*$`, 96 px). Eşlemeye ayrı satır
  gerekmez; ölçek/opaklık tabanınki.

Örnekler (üretilecek adaylar):

| Nesne / durum | Dosya |
|---|---|
| Açık kapı | `nesne-door-open.webp` (testteki örnek, `src/ui/sprites.test.ts`) |
| Kilitli kapı | `nesne-door-locked.webp` |
| Açık / kilitli kale kapısı | `nesne-gate-open.webp`, `nesne-gate-locked.webp` |
| Devrik masa | `nesne-table-tipped.webp` |
| Devrik mangal / sönük mangal | `nesne-brazier-tipped.webp`, `nesne-brazier-out.webp` |
| Çekili kol | `nesne-lever-tipped.webp` |
| Dönmüş heykel gözü | `nesne-statue-eye-open.webp` |
| Yanan çadır | `nesne-tent-burning.webp` |
| Çözülmüş plaka | `nesne-plaque-read.webp` |
| Sönük kazan | `nesne-cauldron-out.webp` (NESNE-KAZAN-YANAN: varsayılan `nesne-cauldron` artık altında ateş yanan kazan, `assets-ham/sprite/nesne-cadi-kazani.jpg`) |
| Boş balista | `nesne-ballista-spent.webp` |
| Yağ fıçısı (taban adı farklı) | durum yok; örnek biçim olsaydı `nesne-varil-<durum>` |

Notlar:

- Varsayılan durumların (`door`/`gate` `closed`, `ballista` `loaded`) dosyası gerekmez; yoksa taban çizilir. Varsa da çizilir
  (çağrı her zaman `ob.state` verir), bu yüzden taban ile aynı görsel olmamalı ya da hiç üretilmemeli.
- Durum sprite'ı çizilince ipucu (🔒, soluk, 80°) **eklenmez**; görsel durumu kendi göstermeli. Tersine, `closed`/`burning`/`read`/
  `out`/`loaded`/`spent` için bugün hiçbir görsel fark yok: en çok kazanç bu altı durumda (sönük mangal/kazan, yanan çadır, boş
  balista, çözülmüş plaka).
