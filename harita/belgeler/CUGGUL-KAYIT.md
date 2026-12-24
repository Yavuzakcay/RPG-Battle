# CUGGUL-KAYIT: Cuggul kabileleri

9 kabile × 4 hâl = 36 savaşabilir kayıt (kullanıcı kararı 2026-12-24). Kural sürümü 181, kayıt sürümü aynı.
Üretici `node scripts/cuggul-canavarlar.mjs` → `data/canavarlar-cuggul.json` ve yan tablolar (elle düzenlenmez).

## Ortak kurallar

- **Güç:** Filiz CR 1, Yetişkin CR 4, Yaşlı CR 9, Ulu CR 15. Sayılar yeni yaratıkların eğrisinden (`scripts/lib/boss-egri.mjs`), denge için oynanmadı.
- **Direnç ve eylem:** Yaşlı günde 1, Ulu günde 2 Legendary Resistance. Yalnız Ulu'nun 3 efsanevi eylemi var (Spore Puff, Tendril).
- **Hepsi:** Plant, Poison hasarına ve Poisoned durumuna bağışık, Tremorsense (Filiz 30, Yetişkin ve Yaşlı 60, Ulu 120 ft). Lav ayrıca Fire, Buz ayrıca Cold bağışık.
- **Saldırı:** Tendril (kabilenin türünde ek hasar) ve Recharge 5–6 savunma sporu: kendinden yayılan, yalnız düşmana işleyen alan.

## Davranış (`ozel.yeni.savunur`; `src/battle/cuggul.ts`, `ai.ts` `cuggulAdimi`)

1. **Sakin:** saldırmaz, fırsat saldırısı ve efsanevi eylem yapmaz. 30 ft içinde düşman yoksa bekler.
2. **Uzaklaşma:** 30 ft içindeki düşmandan en uzağa yürür. Bitişikteyse önce Disengage, yetmezse Dash.
3. **Sıkışma:** gidecek daha uzak yeri yoksa ve düşmana yetişiyorsa saldırır; yetişemiyorsa Dodge yapar.
4. **Ağ savunması:** biri hasar alınca (tek vuruşta düşse de) ya da sıkışıp saldırınca, aynı kabilenin 30 ft'lik halkalarla ona bağlı bütün üyeleri savaşın sonuna dek sıradan düşman gibi savaşır.

### Kök kabilesi bölgesini savunur (`savunur.bolgeFt`; kullanıcı kararı)

- Uzaklaşmaz, yerinden kıpırdamaz. 15 ft içine giren düşmana olduğu yerden saldırır; saldıramıyorsa Dodge yapar.
- Düşman 15 ft'ten çıkınca bırakır: kovalamaz, fırsat saldırısı yapmaz. Ulu Kök'ün efsanevi eylemi de yalnız bölgesinde düşman varken çalışır.
- Ağa katılmaz. Uzaktan vurulursa da yerinde kalır ⚠ (uzaktan vuran partiye karşılık veremez).

Kural yapay zekânın kararıdır: Game Master bir Cuggul'u elle oynatırken istediğini yapabilir. Taraf değiştirmiş (yönetilen) Cuggul sakin sayılmaz.

## Benim seçimlerim ⚠

- Spor etkileri: Orman ve Bataklık Poisoned, Çayır Charmed, Lav Frightened, Kaya Prone, Kök Restrained, Kum ve Nur Blinded, Buz hız −10 ft.
- 30 ft'lik ağ bağı ve zincirleme; uyanan ağ yeniden sakinleşmez.
- Çayır'ın yeri Yeşil Höyük çevresi; oranın savaş haritası olmadığı için Dere Kenarı ve Orman yolu haritalarına bağlandı. Nur'un yeri Beyaz Şehir haritaları.
- Kök'ün bölgesi haritaya bağlı değil: her yerde bulunduğu noktadan 15 ft. İtilirse yeni yerini savunur, eski yerine dönmez.

## Stat tablosu (üretilir)

<!-- uret:cuggul-stat -->
| kimlik | ad (EN / TR) | CR | boyut | AC | can | saldırı | DC | tur hasarı (eğri / gerçek) | dokunaç | savunma sporu | LR |
|---|---|---|---|---|---|---|---|---|---|---|---|
| cuggul-forest-1 | Forest Cuggul Sprout / Orman Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 zehir ×1, 5 ft | Boğucu Spor: 10 ft, CON, 1d8 zehir, Poisoned | — |
| cuggul-forest-2 | Adult Forest Cuggul / Orman Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 zehir ×2, 10 ft | Boğucu Spor: 15 ft, CON, 4d8 zehir, Poisoned | — |
| cuggul-forest-3 | Elder Forest Cuggul / Orman Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 zehir ×2, 10 ft | Boğucu Spor: 20 ft, CON, 7d8 zehir, Poisoned | 1 |
| cuggul-forest-boss | Great Forest Cuggul / Orman Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 zehir ×3, 15 ft | Boğucu Spor: 30 ft, CON, 9d8 zehir, Poisoned | 2 |
| cuggul-meadow-1 | Meadow Cuggul Sprout / Çayır Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 psişik ×1, 5 ft | Yatıştıran Polen: 10 ft, WIS, 1d8 psişik, Charmed | — |
| cuggul-meadow-2 | Adult Meadow Cuggul / Çayır Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 psişik ×2, 10 ft | Yatıştıran Polen: 15 ft, WIS, 4d8 psişik, Charmed | — |
| cuggul-meadow-3 | Elder Meadow Cuggul / Çayır Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 psişik ×2, 10 ft | Yatıştıran Polen: 20 ft, WIS, 7d8 psişik, Charmed | 1 |
| cuggul-meadow-boss | Great Meadow Cuggul / Çayır Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 psişik ×3, 15 ft | Yatıştıran Polen: 30 ft, WIS, 9d8 psişik, Charmed | 2 |
| cuggul-ice-1 | Ice Cuggul Sprout / Buz Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 soğuk ×1, 5 ft | Kırağı Sporu: 10 ft, CON, 1d8 soğuk, hız -10 ft | — |
| cuggul-ice-2 | Adult Ice Cuggul / Buz Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 soğuk ×2, 10 ft | Kırağı Sporu: 15 ft, CON, 4d8 soğuk, hız -10 ft | — |
| cuggul-ice-3 | Elder Ice Cuggul / Buz Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 soğuk ×2, 10 ft | Kırağı Sporu: 20 ft, CON, 7d8 soğuk, hız -10 ft | 1 |
| cuggul-ice-boss | Great Ice Cuggul / Buz Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 soğuk ×3, 15 ft | Kırağı Sporu: 30 ft, CON, 9d8 soğuk, hız -10 ft | 2 |
| cuggul-lava-1 | Lava Cuggul Sprout / Lav Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 ateş ×1, 5 ft | Kor Sporu: 10 ft, DEX, 1d8 ateş, Frightened | — |
| cuggul-lava-2 | Adult Lava Cuggul / Lav Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 ateş ×2, 10 ft | Kor Sporu: 15 ft, DEX, 4d8 ateş, Frightened | — |
| cuggul-lava-3 | Elder Lava Cuggul / Lav Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 ateş ×2, 10 ft | Kor Sporu: 20 ft, DEX, 7d8 ateş, Frightened | 1 |
| cuggul-lava-boss | Great Lava Cuggul / Lav Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 ateş ×3, 15 ft | Kor Sporu: 30 ft, DEX, 9d8 ateş, Frightened | 2 |
| cuggul-rock-1 | Rock Cuggul Sprout / Kaya Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 ezici ×1, 5 ft | Taş Tozu: 10 ft, STR, 1d8 ezici, Prone | — |
| cuggul-rock-2 | Adult Rock Cuggul / Kaya Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 ezici ×2, 10 ft | Taş Tozu: 15 ft, STR, 4d8 ezici, Prone | — |
| cuggul-rock-3 | Elder Rock Cuggul / Kaya Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 ezici ×2, 10 ft | Taş Tozu: 20 ft, STR, 7d8 ezici, Prone | 1 |
| cuggul-rock-boss | Great Rock Cuggul / Kaya Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 ezici ×3, 15 ft | Taş Tozu: 30 ft, STR, 9d8 ezici, Prone | 2 |
| cuggul-root-1 | Root Cuggul Sprout / Kök Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 nekrotik ×1, 5 ft | Bağlayan Kök Ağı: 10 ft, STR, 1d8 nekrotik, Restrained | — |
| cuggul-root-2 | Adult Root Cuggul / Kök Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 nekrotik ×2, 10 ft | Bağlayan Kök Ağı: 15 ft, STR, 4d8 nekrotik, Restrained | — |
| cuggul-root-3 | Elder Root Cuggul / Kök Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 nekrotik ×2, 10 ft | Bağlayan Kök Ağı: 20 ft, STR, 7d8 nekrotik, Restrained | 1 |
| cuggul-root-boss | Great Root Cuggul / Kök Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 nekrotik ×3, 15 ft | Bağlayan Kök Ağı: 30 ft, STR, 9d8 nekrotik, Restrained | 2 |
| cuggul-sand-1 | Sand Cuggul Sprout / Kum Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 kesici ×1, 5 ft | Kör Eden Toz: 10 ft, CON, 1d8 kesici, Blinded | — |
| cuggul-sand-2 | Adult Sand Cuggul / Kum Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 kesici ×2, 10 ft | Kör Eden Toz: 15 ft, CON, 4d8 kesici, Blinded | — |
| cuggul-sand-3 | Elder Sand Cuggul / Kum Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 kesici ×2, 10 ft | Kör Eden Toz: 20 ft, CON, 7d8 kesici, Blinded | 1 |
| cuggul-sand-boss | Great Sand Cuggul / Kum Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 kesici ×3, 15 ft | Kör Eden Toz: 30 ft, CON, 9d8 kesici, Blinded | 2 |
| cuggul-swamp-1 | Swamp Cuggul Sprout / Bataklık Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 asit ×1, 5 ft | Aşındıran Spor: 10 ft, CON, 1d8 asit, Poisoned | — |
| cuggul-swamp-2 | Adult Swamp Cuggul / Bataklık Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 asit ×2, 10 ft | Aşındıran Spor: 15 ft, CON, 4d8 asit, Poisoned | — |
| cuggul-swamp-3 | Elder Swamp Cuggul / Bataklık Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 asit ×2, 10 ft | Aşındıran Spor: 20 ft, CON, 7d8 asit, Poisoned | 1 |
| cuggul-swamp-boss | Great Swamp Cuggul / Bataklık Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 asit ×3, 15 ft | Aşındıran Spor: 30 ft, CON, 9d8 asit, Poisoned | 2 |
| cuggul-light-1 | Light Cuggul Sprout / Nur Cuggulu, Filiz | 1 | S | 13 | 26 | +5 | 11 | 9 / 9 | 1d6+3 + 1d6 ışıltı ×1, 5 ft | Nur Sporu: 10 ft, CON, 1d8 ışıltı, Blinded | — |
| cuggul-light-2 | Adult Light Cuggul / Nur Cuggulu, Yetişkin | 4 | M | 15 | 82 | +6 | 13 | 28 / 26 | 1d12+4 + 1d6 ışıltı ×2, 10 ft | Nur Sporu: 15 ft, CON, 4d8 ışıltı, Blinded | — |
| cuggul-light-3 | Elder Light Cuggul / Nur Cuggulu, Yaşlı | 9 | M | 18 | 159 | +9 | 16 | 50 / 48 | 2d8+5 + 3d6 ışıltı ×2, 10 ft | Nur Sporu: 20 ft, CON, 7d8 ışıltı, Blinded | 1 |
| cuggul-light-boss | Great Light Cuggul / Nur Cuggulu, Ulu | 15 | L | 19 | 210 | +12 | 19 | 71 / 75 | 2d10+7 + 2d6 ışıltı ×3, 15 ft | Nur Sporu: 30 ft, CON, 9d8 ışıltı, Blinded | 2 |
<!-- /uret:cuggul-stat -->
