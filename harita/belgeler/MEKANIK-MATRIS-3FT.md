# Mekanik doğrulama matrisi: 3 ft (v2) ızgara

Üretim: `npx vite-node src/sim/mekanikMatris.ts -- --izgara 3 --yaz`. Kural sürümü 164. 5 ft raporu: [`MEKANIK-MATRIS.md`](MEKANIK-MATRIS.md).

## Özet

- Doğru: **6583/6615**; doğru olmayan 32.
- Motor hatası **31** satır (5 kök neden), ölçüm hatası **1** satır, sınıflandırılmamış **0** satır.
- Hiçbiri düzeltilmedi (yalnız rapor).

| Kural sürümü | Doğru | Yanlış |
|---:|---:|---:|
| 162 | 6583 | 32 |
| 163 | 6583 | 32 |
| 164 | 6583 | 32 |

## Sebep kategorisi

| Kategori | Satır | Motor hatası | Ölçüm hatası |
|---|---:|---:|---:|
| menzil | 4 | 4 | 0 |
| alan şekli | 8 | 8 | 0 |
| aşırı yakınlık | 19 | 19 | 0 |
| diğer | 1 | 0 | 1 |

## Kök nedenler

### I1 — Arcane Hand: elin 5 ft'i çapadan ölçülüyor (aşırı yakınlık; motor hatası; 13 satır)

- **Neden:** Large el 3 ft ızgarada 7 altıgen. Etki koşulu "hedef elin 5 ft içinde" iki çapa altıgeni arasında ≤ 1 istiyor; gövdeler çakışmadan çapalar en az 2 altıgen uzakta kaldığı için el yapımda hedefin dibine konsa da Clenched Fist hiç vurmuyor (slot harcanıyor, etki yok).
- **Yer:** `src/battle/arcaneHand.ts` `handEffectEvents`: `adjacentFt(distance(t.pos, hand.pos), state)`

### I2 — Conjure Elemental: ruhun alanı kendi gövdesinin içinde kalıyor (aşırı yakınlık; motor hatası; 4 satır)

- **Neden:** Yaratığa bağlı alan (`anchorId` + yarıçap) çapa altıgeninden çiziliyor. Large ruhun 5 ft'lik alanı = 1 altıgen = ruhun kendi 7 altıgeni; bitişikteki düşman alanda sayılmıyor, save hiç atılmıyor. Aynı ölçü bütün bağlı alanlarda geçerli (Spirit Guardians, canavar auraları bu matriste Medium taşıyıcıyla doğru çıktı; büyük taşıyıcıda alan kısa kalır).
- **Yer:** `src/battle/zones.ts` `zoneHexes`: `withinRange(at, z.radius)`

### I3 — Tree Stride: "ağacın 5 ft yanı" yalnız çapa altıgeninin komşularında aranıyor (aşırı yakınlık; motor hatası; 2 satır)

- **Neden:** Gövdenin öteki altıgenleri ağaca bitişikken çapası değilse büyü reddediliyor. Etkisi sınırlı: çapası ağaca bitişen başka bir varış altıgeni seçilebilir; başlangıçta ise büyücünün yer değiştirmesi gerekir.
- **Yer:** `src/battle/teleport.ts` `byTree`

### I4 — Control Water girdabı: slot başına +5 ft her adımda aşağı yuvarlanıyor (alan şekli; motor hatası; 8 satır)

- **Neden:** Yarıçap ⌊10/3⌋ + n × ⌊5/3⌋ = 3 + n altıgen; doğrusu ⌊(10 + 5n)/3⌋. Slot 5: 12 ft (15 olmalı), slot 6: 15 (18), slot 7: 18 (24), slot 8: 21 (24). Slot 4 ve 9 doğru.
- **Yer:** `src/battle/girdap.ts` `whirlpoolSize`

### I5 — Blindsight/Truesight menzili çapadan ölçülüyor (menzil; motor hatası; 4 satır)

- **Neden:** 10 ft Blindsight'lı Large/Huge canavar, gövdesinden 9 ft ötedeki görünmez hedefi göremiyor (çapadan 12 ft ve üstü): saldırı dezavantajlı. Yalnız kısa menzilli duyularda ve büyük gövdede ortaya çıkar.
- **Yer:** `src/battle/sight.ts` `senseSees`: `distance(observer.pos, target.pos)`

### O1 — Thunderwave: itilen hedef sahnedeki ikinci düşmana çarpıyor (diğer; ölçüm hatası; 1 satır)

- **Neden:** İkinci düşman 5 ft'te itme ekseninin dışında; 3 ft'te 3 altıgenlik gövdeler yolda kesişiyor. Motor ev kuralı `carpmaHasari`'nı (3d6) doğru uyguluyor; beklenen değer çarpmasız yazıldığı için fark çıkıyor. SRD hasarı iki hedefte de doğru.
- **Yer:** `src/sim/matris/buyu.ts` "alan içi hedefler" sahnesi

## Doğru olmayan satırlar

| Grup | Büyü/saldırı | Bağlam | Beklenen | Gerçek |
|---|---|---|---|---|
| O1 | Thunderwave | alan içi hedefler (2 içeride, 1 dışarıda) | etkilenen=T+U; U hasarı=10 | etkilenen=T+U; U hasarı=22 |
| I1 | Arcane Hand | normal (isabet) | ışın=1; kip=normal; doğal=8; AC=15; isabet=evet; kritik=hayır; zar=5d8; hasar=25; tür=force; slot=5; kons=Arcane Hand | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; zar=yok; hasar=0; tür=yok; slot=5; kons=Arcane Hand |
| I1 | Arcane Hand | ıska (doğal 1) | ışın=1; kip=normal; doğal=1; AC=15; isabet=hayır; kritik=hayır; hasar=0; tür=— | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=— |
| I1 | Arcane Hand | kritik (doğal 20) | ışın=1; kip=normal; doğal=20; AC=15; isabet=evet; kritik=evet; zar=10d8; hasar=50; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; zar=yok; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef direnç (force) | ışın=1; kip=normal; doğal=8; AC=15; isabet=evet; kritik=hayır; hasar=12; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef zayıflık (force) | ışın=1; kip=normal; doğal=8; AC=15; isabet=evet; kritik=hayır; hasar=50; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef bağışıklık (force) | ışın=1; kip=normal; doğal=8; AC=15; isabet=evet; kritik=hayır; hasar=0; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef Restrained | ışın=1; kip=advantage; doğal=16; AC=15; isabet=evet; kritik=hayır; hasar=25; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef Prone (yakın: avantaj) | ışın=1; kip=advantage; doğal=16; AC=15; isabet=evet; kritik=hayır; hasar=25; tür=force | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=yok |
| I1 | Arcane Hand | hedef Invisible | ışın=1; kip=disadvantage; doğal=2; AC=15; isabet=hayır; kritik=hayır; hasar=0; tür=— | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=— |
| I1 | Arcane Hand | büyücü Frightened (kaynak görüşte) | ışın=1; kip=disadvantage; doğal=2; AC=15; isabet=hayır; kritik=hayır; hasar=0; tür=— | ışın=0; kip=—; doğal=—; AC=—; isabet=—; kritik=—; hasar=0; tür=— |
| I1 | Arcane Hand | hedefin konsantrasyonu (CON save başarısız) | kons. save DC=12; kons. bitti=evet | kons. save DC=—; kons. bitti=hayır |
| I1 | Arcane Hand | hedefte Shield (tepki) | tepki=T:Shield; AC=20; isabet=hayır; hasar=0 | tepki=yok; AC=—; isabet=—; hasar=0 |
| I1 | Arcane Hand | yüzey: hedef suda (force → forceWater) | tepkime=forceWater | tepkime=yok |
| I2 | Conjure Elemental | tetik: hedefin tur başı (save başarısız) | tetik save=1; tetik hasarı=40; durum=Restrained | tetik save=0; tetik hasarı=0; durum=yok |
| I2 | Conjure Elemental | tetik: hedefin tur başı (save başarılı) | tetik save=1; tetik hasarı=0 | tetik save=0; tetik hasarı=0 |
| I2 | Conjure Elemental | tetik: direnç (fire) | tetik save=1; tetik hasarı=20; durum=Restrained | tetik save=0; tetik hasarı=0; durum=yok |
| I2 | Conjure Elemental | tetik: bağışıklık (fire) | tetik save=1; tetik hasarı=0; durum=Restrained | tetik save=0; tetik hasarı=0; durum=yok |
| I3 | Tree Stride | ağaçtan ağaca (hedef ağacın yanı) | kabul | red: Tree Stride: başlangıç ve varış yerinin yanında ağaç olmalı. |
| I3 | Tree Stride | Counterspell (büyücünün CON save'i başarısız) | kabul | red: Tree Stride: başlangıç ve varış yerinin yanında ağaç olmalı. |
| I4 | Control Water | slot 5, STR save başarısız (hedefin tur başı) | yarıçap=3; save=str; başarı=hayır; hasar=15; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water | yarıçap=2.4; save=str; başarı=hayır; hasar=15; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water |
| I4 | Control Water | slot 5, STR save başarılı (hedefin tur başı) | yarıçap=3; save=str; başarı=evet; hasar=7; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water | yarıçap=2.4; save=str; başarı=evet; hasar=7; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water |
| I4 | Control Water | slot 6, STR save başarısız (hedefin tur başı) | yarıçap=4; save=str; başarı=hayır; hasar=20; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water | yarıçap=3; save=str; başarı=hayır; hasar=20; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water |
| I4 | Control Water | slot 6, STR save başarılı (hedefin tur başı) | yarıçap=4; save=str; başarı=evet; hasar=10; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water | yarıçap=3; save=str; başarı=evet; hasar=10; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water |
| I4 | Control Water | slot 7, STR save başarısız (hedefin tur başı) | yarıçap=5; save=str; başarı=hayır; hasar=25; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water | yarıçap=4; save=str; başarı=hayır; hasar=25; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water |
| I4 | Control Water | slot 7, STR save başarılı (hedefin tur başı) | yarıçap=5; save=str; başarı=evet; hasar=12; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water | yarıçap=4; save=str; başarı=evet; hasar=12; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water |
| I4 | Control Water | slot 8, STR save başarısız (hedefin tur başı) | yarıçap=5; save=str; başarı=hayır; hasar=30; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water | yarıçap=4.2; save=str; başarı=hayır; hasar=30; tür=bludgeoning; yakalandı=evet; konsantrasyon=Control Water |
| I4 | Control Water | slot 8, STR save başarılı (hedefin tur başı) | yarıçap=5; save=str; başarı=evet; hasar=15; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water | yarıçap=4.2; save=str; başarı=evet; hasar=15; tür=bludgeoning; yakalandı=hayır; konsantrasyon=Control Water |
| I5 | Giant Constrictor Snake: Bite | hedef Invisible (Blindsight/Truesight: normal) | kip=normal; toplam=25; AC=15; isabet=evet; kritik=hayır; taban ham=12; taban uygulanan=12; tür=piercing | kip=disadvantage; toplam=11; AC=15; isabet=hayır; kritik=hayır; taban ham=0; taban uygulanan=0; tür=piercing |
| I5 | Half-Dragon: Claw | hedef Invisible (Blindsight/Truesight: normal) | kip=normal; toplam=26; AC=15; isabet=evet; kritik=hayır; taban ham=7; taban uygulanan=7; tür=slashing | kip=disadvantage; toplam=12; AC=15; isabet=hayır; kritik=hayır; taban ham=0; taban uygulanan=0; tür=slashing |
| I5 | Giant Venomous Snake: Bite | hedef Invisible (Blindsight/Truesight: normal) | kip=normal; toplam=25; AC=15; isabet=evet; kritik=hayır; taban ham=7; taban uygulanan=7; tür=piercing | kip=disadvantage; toplam=11; AC=15; isabet=hayır; kritik=hayır; taban ham=0; taban uygulanan=0; tür=piercing |
| I5 | Shield Guardian: Fist | hedef Invisible (Blindsight/Truesight: normal) | kip=normal; toplam=26; AC=15; isabet=evet; kritik=hayır; taban ham=12; taban uygulanan=12; tür=bludgeoning | kip=disadvantage; toplam=12; AC=15; isabet=hayır; kritik=hayır; taban ham=0; taban uygulanan=0; tür=bludgeoning |

## Yöntem

- Satırlar 5 ft matrisiyle birebir aynı (aynı kahin, aynı zar). Yalnız sahne değişir (`src/sim/matris/izgara.ts`): konumlar ft kafesinde yazılıdır, motora giderken altıgen mesafesi ⌊ft / 3⌋ olacak biçimde yerleşir.
- Mesafe gövde kenarından gövde kenarına tutturulur (3 ft'te Medium 3, Large 7, Huge 19, Gargantuan 37 altıgen). Nişan noktası, siper bandı, yüzey ve ağaç da ft konumundan çevrilir; gövdeler çakışmaz.
- Tutturulamayan mesafe varsa satırın notunda "sahne sapması" yazar. Aşağıdaki yanlış satırların hiçbirinde sapma yok.
- **Motor hatası kanıtı:** I1–I5'in beş ölçüsü depo dışı bir deneme kopyasında değiştirildi (çapa yerine gövde; ft toplanıp bir kez yuvarlanıyor). 31 satırın hepsi doğruya döndü, başka satır bozulmadı. Bu değişiklikler depoya girmedi; düzeltme kullanıcı kararı bekliyor.

## Sınırlar

- Mesafeler 3 ft'in katına aşağı yuvarlanır (5 ft → 1 altıgen = 3 ft, 10 ft → 9 ft): SRD'nin tam sınır değerleri değil, motorun kendi "N ft içinde" tanımı ölçülür.
- Alan kenarları ayrıntılı ölçülmez; yalnız açıkça içeride ve dışarıda konumlar.
- **Matris satırı olmayan gözlem (yorum gerekir):** alan ve saldırı hasarının yüzey tepkimesi yalnız hedefin çapa altıgenine bakıyor (`src/battle/hexResolver.ts`). Gövdesinin bir altıgeni suda, çapası kuruda olan yaratıkta tepkime olmuyor. Matriste hedefin bütün gövdesi yüzeye konduğu için satırlar doğru.

- **Sahne sapması:** 6793 sahne kurulumunun 347 tanesinde en az bir önemli mesafe tam tutturulamadı (gövdeler sığmadığı için). Bu satırlar doğru çıktı ama ölçtükleri mesafe tabloda yazdığı kadar farklı:

| Sapma | Kurulum |
|---|---:|
| nişan–A 24 ft (istenen 15) | 100 |
| nişan–A 18 ft (istenen 15) | 64 |
| nişan–A 21 ft (istenen 15) | 63 |
| B–T 30 ft (istenen 35) | 33 |
| nişan–T 6 ft (istenen 5) | 25 |
| B–T 27 ft (istenen 30) | 11 |
| K–T 45 ft (istenen 50) | 10 |
| B–T 42 ft (istenen 45) | 6 |
| T–A 27 ft (istenen 30) | 6 |
| U–A 27 ft (istenen 30) | 6 |
| U–A 30 ft (istenen 35) | 6 |
| U–A 42 ft (istenen 45) | 6 |
| Z–T 21 ft (istenen 25) | 6 |
| Z–nişan 21 ft (istenen 20) | 6 |
| Z–nişan 36 ft (istenen 35) | 6 |
| Z–T 15 ft (istenen 20) | 5 |
| U–A 81 ft (istenen 85) | 3 |
| Z–T 72 ft (istenen 75) | 3 |
| A varış–T 21 ft (istenen 25) | 2 |
| B–T 36 ft (istenen 40) | 2 |
| T–A 21 ft (istenen 25) | 2 |
| F–T 36 ft (istenen 40) | 1 |
| K–nişan 51 ft (istenen 50) | 1 |
| U–A 120 ft (istenen 125) | 1 |
| U–A 186 ft (istenen 190) | 1 |
| U–A 36 ft (istenen 40) | 1 |
| U–A 51 ft (istenen 55) | 1 |
| U–A 60 ft (istenen 65) | 1 |
| Z–T 27 ft (istenen 30) | 1 |
| Z–T 42 ft (istenen 45) | 1 |
| Z–T 51 ft (istenen 55) | 1 |
