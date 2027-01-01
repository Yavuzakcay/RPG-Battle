# Glargin / de Glargin: Warlock imza alt sınıfı (Görev UC-ALT-SINIF)

Kimlik `imza_glargin`. Hamisi Glargin: sönmek üzere olan aç yıldız; ışığı, sıcaklığı ve büyüyü yutar, hiç doymaz. Tema açlık ve yutma.
Kural sürümü 228. Jeton ve yadigâr ikonu henüz yok. Kod: `src/battle/glarginCore.ts` (yutma kararı), `yutma.ts` (komut süzgeci),
`zones.ts` (alan tetiği), `reactions.ts` (tepki büyüleri), `imzaGlargin.ts` (Aç El, Açlık Krizi, Geri Kusma), `src/rules/hazim.ts`.

- **S3 · Dipsiz Mide / Bottomless Stomach:** başkasının yaptığı büyü (dost dahil) işlemez, mideye gider: cantrip 1, öbürleri yapıldığı seviye.
  Yutma sınırı 3/5/7/9/11/13/15/17. seviyede 2/3/4/5/6/7/8/9; üstü normal işler. Kapasite CON puanı. Sığmayan büyü tam işler, ardından Unconscious
  (hasarla ya da sarsılarak uyanır, en çok 1 dakika) ve yutma dinlenmeye dek kapanır. Dinlenme mideyi boşaltır.
  Kaynaklar: `imzaMide` = midede kalan yer, `imzaMideKilit` = 1 açık, 0 kapalı (savaşlar arası karakterde).
  Bir yapım bir kez doldurur (iz `traitTurns`: `glargin:alan:<alan>`, `glargin:buyu:<yapan>`). Süzgeç boss'un büyü bağışıklığının üstünde
  (`bossSavunma.ts` `buyuBilgisi`, `touches`): hedefli büyü, alan büyüsü, kalıcı alan, Counterspell, Hellish Rebuke, Fire Shield karşılığı,
  eylemsiz canavar büyüsü, Hazırla ile salınan büyü.
- **0 HP (229+):** mide çalışmaz: büyü yutulmaz, yer doldurmaz, taşırmaz; dostun iyileştirmesi kaldırır. *At 0 HP the stomach does not work.*
- **Sürdürülen büyü (229+):** büyü adıyla tanınır; "(tekrar)" etiketi mideyi ikinci kez doldurmaz (Call Lightning hatası).
- **S3 · Aç El / Hungry Hand:** silahsız DEX Bludgeoning; doğal silahta (biçim) DEX, tür aynı, zarlardan ortalaması büyük olan. Zar (229+;
  228: hep 1d6):

  | Warlock seviyesi / level | 3 | 5 | 11 | 17 |
  |---|---|---|---|---|
  | Elde silah ya da kalkan / holding a weapon or shield | 1d6 | 1d8 | 1d10 | 1d12 |
  | İki el boş / both hands empty | 1d8 | 1d10 | 1d12 | 2d8 |

  Eli yalnız elde tutulan silah, elde tutulan kalkan ve elde tutulan büyü odağı doldurur; yakalama tutmak, eldiven, çantadaki silah ve kartında
  "elini doldurmaz" yazan eşya (küçük asa, yan silah yerindeki aile silahları, Katlanır Kalkan) bozmaz; biçimdeyken eller boş. Eldiven silah
  ailesi gelince `data/weapons.json` kaydında `bosEl: true`. *Only a held weapon, shield or spell focus fills a hand.*
  Hazır donanım ana silahı boş bırakır (göz madalyonu önerilmez), küçük asa ve Katlanır Kalkan verir; yapay zekâ yerden silah almaz. Zırhsız AC
  10 + DEX + CON. 5. seviyede iki saldırı. Seviyeli büyü yok (Mystic Arcanum kalkar; savaş başında listeden düşer, komut reddedilir). İsabetten
  sonra "Aç El: Yuva": Pact yuvası seviyesi × 1d8 Force, turda bir, kritikte iki kat. Attack eyleminin yapıldığı turda bonus eylemle bir silahsız
  vuruş daha (komut `bonus_strike`, menüde "Aç El vuruşu"; Attack hangi silahla yapılmış olursa olsun). Bir turdaki ilk Aç El isabetinde yeterlilik
  bonusu kadar geçici HP (fazlası varsa o kalır; başkasının turundaki fırsat saldırısı ayrı tur sayılır).
- **S3 · Dayanıklılık / Toughness:** azami can Warlock seviyesi başına +2 (`hpPerLevel`, çoklu sınıfta yalnız Warlock seviyesi).
- **S6 · Hazım / Digest:** yutulan büyünün seviyesi × 3 geçici HP; kısa dinlenmede ekibe yeterlilik bonusu kadar (`CharacterStatus.geciciHp`).
- **S10 · Açlık Krizi / Hunger Frenzy** (bonus eylem, 1 dakika, uzun dinlenmede bir): Aç El avantajlı, verilen hasarın yarısı kadar can; tur başı WIS
  DC 15, tutmazsa en yakındaki yaratığa saldırı (dost dahil).
- **S14 · Geri Kusma / Regurgitate** (eylem, kısa dinlenmede bir): 30 ft koni, DEX yarım (DC CON ya da CHA, yüksek olan); her 2 doluluk 1d6 Force, en
  çok 10d6; mide boşalır.

Oluşturucuda uyarı (`SubclassDef.buyuUyari`): "Seviyeli büyü yapamaz, dostunun iyileştirme büyüsü işlemez."

Yapay zekâ: bitişikteki düşmana Aç El, isabetten sonra yuva, saldırıları bitince bonus vuruş (yarı canın altında iksiri varsa bonus eylem iksire kalır); cepheye yalnız bir dostunun çarpıştığı düşmana yürür; yoksa cantrip.
Dostlar Glargin'e iyileştirme büyüsü, düşmanlar yutacağı hasar büyüsünü yapmaz.
