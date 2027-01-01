// Görev ANLATI-VE-MEKANIK: yeni yaratıkların imza özellikleri (TEK YER). `scripts/yeni-canavarlar.mjs` okur.
// Kaynak belge harita/belgeler/YENI-CANAVARLAR-TASARIM.md §4 (2. görev), rapor harita/belgeler/YENI-YARATIK-MEKANIK.md.
//
// Kural: imza saldırıları taban saldırının yerine geçer; tur hasarı eğride kalır.
//  - Taban saldırılara ek (`ek`): vuruş başına hasarın `pay` kadarı ikinci türde zar olur (toplam aynı).
//  - Recharge'lı kurtarma saldırısı (nefes, bakış, feryat): hasar ortalaması = eğrinin tur hasarı × `oran` (kontrol durumlu olanlar
//    daha düşük); Multiattack'ın yerine kullanılır, tur ortalaması eğride kalır.
//  - Menzilli tek saldırı (kütük, kaya, çapa): taban vuruş hasarı (Multiattack'a girmez, `repeat: 0`).
//  - Kurtarma DC'si `taban.dc`.
// Alanlar mevcut veri kancalarına yazılır (Monster kaydı, `riders`, `data/katalog-gucler.json` (109+),
// `data/canavar-yetenekleri.json`, `data/monster-reactions.json`, `data/efsanevi.json`); özel kurallar `mek` (136+, `yeniImza.ts`).
//
// Alanlar (hepsi isteğe bağlı):
//   direnc / bagisik / zayif: hasar türleri.   durum: durum bağışıklıkları.   duyu: { blindsight, tremorsense } (ft).
//   iz: ek `unsupported` iz satırları ('Trait: Magic Resistance' …).   pack: Pack Tactics.   stat: { acEk, hpCarpan }.
//   saldiri: taban saldırı adı → { tur (hasar türü), ek: { tur, pay, yuz }, rider (attack-riders biçimi), a2 (A2 biçimi; 109+ `ekler`),
//            erisim }.
//   yeni: yeni saldırılar: { ad, tr, kind: 'save' | 'menzil', ... } (aşağıdaki `kurtarma` ve `menzilli` biçimi).
//   yetenek: canavar-yetenekleri kaydı { abilities, passive }.   guc: katalog-gucler kaydı (K109Monster).   tepki: monster-reactions listesi.
//   faz2: Faz2Block.   fazlar: FazBlock[] (görseli değişen biçim; KOZMIK-BESLI).   efsanevi: efsanevi eylemler (varsayılan ana saldırı eyleminin yerine).
//   calisan: Dungeondex'e ek özellik satırları [tur, ad, tr, en].
//   mek: Görev YAKINDA-SIFIR Tur 7 (kural sürümü 136): imza özel kuralları (`src/battle/yeniImzaCore.ts` `YeniOzel`); `data/katalog-gucler.json`
//        `canavarlar.<id>.ozel.yeni`'ye yazılır. ozel: Monster `ozel` (Relentless; `surum`). boluk: Bölük (faz 2'de saldırı sayısı yarıya).
//   kismi: { <özellik adı>: neden } — yaklaşık uygulanan imza özelliği (envanter `kismi`, bitiş raporu; `canavarlar-yeni.json` `kismi`).
//   planli: KALDIRILDI (Tur 7): her özellik çalışır; yeni "planlı" satırı yazılmaz (`src/data/gostermelikYok.test.ts` reddeder).

const D = (x) => x; // okunabilirlik

/** Ortak bağışıklık setleri. */
const CONSTRUCT = { bagisik: ['poison', 'psychic'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Paralyzed', 'Petrified', 'Poisoned'] };
const UNDEAD = { bagisik: ['poison'], durum: ['Exhaustion', 'Poisoned'] };
const LANETLI_DURUM = ['Charmed'];
/** KOZMIK-BESLI: süzülen bossun ve Kefen Kurdu sürülerinin (SRD sürü kuralları) ortak satırları. */
const SUZULUR = ['trait', 'Hover', 'Yürümez, yerin en çok 5 ft üstünde süzülür: zorlu arazi onu yavaşlatmaz, hızı sıfıra inse de düşmez. Yakın dövüşle vurulabilir.', 'It doesn\'t walk; it hovers at most 5 feet above the ground: Difficult Terrain doesn\'t slow it, and it doesn\'t fall even if its Speed is reduced to 0. Melee attacks can reach it.'];
const KEFEN_SURU = { bagisik: ['necrotic', 'poison'], direnc: ['bludgeoning', 'piercing', 'slashing'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Grappled', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned'] };
const uniq = (a) => [...new Set(a)];

/**
 * Görev EMMARE-KAMILE (kural sürümü 233; `src/battle/nefs.ts`): iki varlığın sekiz gücü, sırayla (TEK YER: sayılar, adlar ve metin). Kart, hedef
 * bilgisi ve Dungeondex satırları aynı `not`tan. Emmare hepsiyle başlar, eşikte sıradakini kaybeder; Kâmile ilkiyle başlar, eşikte sıradakini kazanır.
 */
const NEFS_DC = 28;
/** Candan'ı aşma ve Kâmile'nin tarafından kendine gelme (Rafet, Teklif; kullanıcı kararı). */
const BAG_DC = 20;
const EMMARE_GUC = [
  { id: 'semiz', tr: 'Semiz', en: 'Glutton', pay: 0.5, not: { tr: 'Vurduğu hasarın yarısı kadar iyileşir.', en: 'It heals for half the damage its hits deal.' } },
  { id: 'haris', tr: 'Haris', en: 'Grasper', ft: 60, pay: 0.5, not: { tr: '60 ft içindeki bir düşmanı iyileşince o da iyileşen canın yarısını alır.', en: 'When a foe within 60 feet is healed, it regains half that many Hit Points.' } },
  { id: 'atalet', tr: 'Atalet', en: 'Torpor', ft: 30, not: { tr: '30 ft içindeki düşmanların hızı yarıya iner, tepki kullanamazlar.', en: 'Foes within 30 feet have half Speed and can\'t take Reactions.' } },
  { id: 'fettan', tr: 'Fettan', en: 'Beguiler', ft: 60, not: { tr: `Turunun başında 60 ft içindeki bir düşman WIS kurtarma zarı atar (DC ${NEFS_DC}); başaramazsa bir sonraki turuna dek Charmed olur.`, en: `At the start of its turn, one foe within 60 feet makes a DC ${NEFS_DC} Wisdom save or has the Charmed condition until its next turn.` } },
  { id: 'hasid', tr: 'Hasid', en: 'Envier', dice: '3d8', type: 'poison', not: { tr: 'Turunun başında canı en yüksek düşmanı işaretler; ona isabetleri fazladan 3d8 zehir hasarı verir.', en: 'At the start of its turn it marks the foe with the most Hit Points; its hits on that foe deal an extra 3d8 Poison damage.' } },
  { id: 'cebin', tr: 'Cebin', en: 'Coward', azalt: 10, not: { tr: 'Aldığı her isabetin hasarı 10 azalır.', en: 'Damage from each hit against it is reduced by 10.' } },
  { id: 'gazab', tr: 'Gazab', en: 'Wrath', atk: 2, dice: '2d8', type: 'fire', not: { tr: 'Saldırı zarlarına +2 alır; isabetleri fazladan 2d8 ateş hasarı verir.', en: 'It gains +2 to attack rolls, and its hits deal an extra 2d8 Fire damage.' } },
  { id: 'hodbin', tr: 'Hodbin', en: 'Egotist', ft: 60, not: { tr: `60 ft içinde turuna başlayan düşman WIS kurtarma zarı atar (DC ${NEFS_DC}); başaramazsa bir tur Frightened olur. Kendi turunda bir düşmana Command uygular (WIS, DC ${NEFS_DC}).`, en: `A foe that starts its turn within 60 feet makes a DC ${NEFS_DC} Wisdom save or has the Frightened condition for 1 round. On its own turn it uses Command on one foe (Wisdom save, DC ${NEFS_DC}).` } },
];
const KAMILE_GUC = [
  { id: 'rafet', tr: 'Rafet', en: 'Mercy', ft: 60, pay: 0.5, not: { tr: `60 ft içinde 0 cana düşen kahraman ölmez: yarı canla kalkar ve onun tarafına geçer. Hasar aldıkça WIS kurtarma zarı atar (DC ${BAG_DC}); başarınca kendine gelir.`, en: `A hero reduced to 0 Hit Points within 60 feet doesn\'t die: they rise with half their Hit Points and join its side. Whenever they take damage they repeat a DC ${BAG_DC} Wisdom save, returning to themselves on a success.` } },
  { id: 'candan', tr: 'Candan', en: 'Heartfelt', not: { tr: `Ona saldıran önce WIS kurtarma zarı atar (DC ${BAG_DC}); başaramazsa başka hedef seçer ya da saldırısı boşa gider.`, en: `Anyone who attacks it first makes a DC ${BAG_DC} Wisdom save; on a failure they choose another target or lose the attack.` } },
  { id: 'duru', tr: 'Duru', en: 'Clarity', ft: 60, not: { tr: 'Turunun başında 60 ft içindeki düşmanların üstündeki büyü etkilerini siler.', en: 'At the start of its turn it ends the spell effects on foes within 60 feet.' } },
  { id: 'mutedil', tr: 'Mutedil', en: 'Temperance', ft: 60, pay: 0.5, not: { tr: '60 ft içindeki düşmanlar kazandıkları canın yalnız yarısını alır.', en: 'Foes within 60 feet regain only half as many Hit Points.' } },
  { id: 'armagan', tr: 'Armağan', en: 'Gift', can: 40, not: { tr: 'Turunun başında 40 can yeniler.', en: 'It regains 40 Hit Points at the start of its turn.' } },
  { id: 'yalin', tr: 'Yalın', en: 'Simplicity', not: { tr: 'Ona kritik vuruş işlemez.', en: 'Critical Hits against it become normal hits.' } },
  { id: 'mahir', tr: 'Mahir', en: 'Adept', ac: 2, dice: '2d8', type: 'radiant', not: { tr: 'AC +2 kazanır; isabetleri fazladan 2d8 kutsal ışık hasarı verir.', en: 'It gains +2 AC, and its hits deal an extra 2d8 Radiant damage.' } },
  { id: 'yavuz', tr: 'Yavuz', en: 'Valor', atk: 2, efsanevi: 1, not: { tr: 'Saldırı zarlarına +2 ve bir efsanevi eylem daha kazanır.', en: 'It gains +2 to attack rolls and one more Legendary Action use.' } },
];
const nefsSatir = (g, bas, teklif) => [['trait', bas.en, bas.trNot, bas.enNot],
  ...g.map((x, i) => ['trait', x.en, `${i + 1}. güç, ${x.tr}: ${x.not.tr}`, `Power ${i + 1}: ${x.not.en}`]),
  ['trait', 'The Offer', teklif.tr, teklif.en]];
const NEFS_DURUM = ['Charmed', 'Exhaustion', 'Frightened', 'Prone'];
const ADIM = (ad) => ({ tr: `Hızının yarısı kadar ilerler ve bir ${ad} saldırısı yapar.`, en: `It moves up to half its Speed and makes one ${ad} attack.` });

export const IMZA = {
  // ------------------------------------------------------------------ 1. madde (kullanıcı tablosu)
  scarecrow: {
    zayif: ['fire'], bagisik: ['poison'], durum: ['Charmed', 'Frightened', 'Poisoned', 'Exhaustion'],
    yetenek: (T) => ({ abilities: [{ id: 'terrifying-glare', en: 'Terrifying Glare', tr: 'Korkutan Bakış', cost: 'action', kind: 'save', save: 'wis', dc: T.dc, rangeFt: 30, conditions: ['Frightened'], hedefTurSonu: true, noHalf: true, basariBagisik: true }] }),
    calisan: [['action', 'Terrifying Glare', 'Gördüğü 30 ft içindeki bir yaratık WIS kurtarma zarı atar; kaybeden bir sonraki turunun sonuna dek Frightened olur.',
      'One creature it can see within 30 feet makes a Wisdom saving throw. On a failure, it has the Frightened condition until the end of its next turn.']],
    mek: (T) => ({ kilik: { dc: T.dc } }),
    calisanEk: (T) => [kilik(T, 'sıradan bir korkuluktan', 'an ordinary scarecrow')],
  },
  yeti: {
    bagisik: ['cold'], zayif: ['fire'],
    yeni: [{ ad: 'Chilling Gaze', tr: 'Dondurucu Bakış', kind: 'save', yetenek: 'con', oran: 0.6, zar: 8, tur: 'cold', recharge: 6,
      alan: { shape: 'cone', sizeFt: 30, origin: 'self', targets: 'enemies' },
      kosul: [{ condition: 'Paralyzed', saveEnds: true, eski: { surum: 201, maxRounds: 1 } }], half: false }],
    calisan: [['action', 'Chilling Gaze (Recharge 6)', '30 ft konideki düşmanlar CON kurtarma zarı atar; kaybeden soğuk hasar alır ve Paralyzed olur, tur sonunda yeniden kurtarma zarı atar.',
      'Each foe in a 30-foot Cone makes a Constitution saving throw. On a failure, it takes Cold damage and has the Paralyzed condition, repeating the save at the end of its turn.']],
    mek: { kamuflaj: { ad: 'Snow Camouflage', zemin: 'snow' } },
    calisanEk: [['trait', 'Snow Camouflage', 'Karda ya da buzda Gizlen (Stealth) kontrollerinde avantajlıdır.', 'It has Advantage on Stealth checks made to hide while standing on snow or ice.']],
  },
  'quill-pard': {
    pack: true,
    saldiri: { Claw: { rider: { charge: { feet: 20, extraFrac: 0.3, prone: true, save: 'str' } } } },
    guc: { pasif: { k109: { meleeRetaliate: { dice: '1d6', type: 'piercing' } } } },
    calisan: [['trait', 'Pack Tactics', 'Bitişiğinde ayakta bir dostu varsa saldırıları avantajlıdır.', 'It has Advantage on an attack roll against a creature if at least one of its allies is within 5 feet of the creature.'],
      ['trait', 'Pounce', 'En az 20 ft düz koşup Pençe ile vurursa ek hasar verir; hedef STR kurtarma zarında kaybederse Prone olur.',
        'If it moves at least 20 feet straight toward a target and hits it with a Claw, the target takes extra damage and must succeed on a Strength saving throw or have the Prone condition.'],
      ['trait', 'Quills', 'Ona yakın dövüşle isabet ettiren 1d6 delici hasar alır.', 'A creature that hits it with a melee attack takes 1d6 Piercing damage.']],
  },
  'bone-serpent': {
    zayif: ['bludgeoning'], ...UNDEAD,
    saldiri: { Tail: { rider: { grapple: { restrained: true } } } },
    calisan: [['trait', 'Constrict', 'Kuyruk isabeti hedefi yakalar (kaçış DC\'li); kavrama sürerken hedef Restrained olur.', 'A Tail hit grapples the target (escape DC); while grappled, the target has the Restrained condition.']],
    mek: (T) => ({ kilik: { dc: T.dc } }),
    calisanEk: (T) => [kilik(T, 'bir kemik yığınından', 'a pile of bones')],
  },
  'bukrek-yavrusu': {
    duyu: { tremorsense: 60, blindsight: 30 }, durum: ['Blinded'],
    saldiri: { Bite: { rider: { grapple: {} } } },
    calisan: [['trait', 'Eyeless', 'Gözsüzdür: 60 ft Tremorsense, 30 ft Blindsight; Blinded durumuna bağışıktır.', 'Eyeless: Tremorsense 60 ft, Blindsight 30 ft; immune to the Blinded condition.']],
  },
  'ash-reptile': {
    bagisik: ['fire'], zayif: ['cold'],
    saldiri: { Bite: { ek: { tur: 'fire', pay: 0.35, yuz: 6 } } },
    yeni: [{ ad: 'Ember Spit', tr: 'Kor Püskürtme', kind: 'save', yetenek: 'dex', oran: 1, zar: 6, tur: 'fire', recharge: 6,
      alan: { shape: 'cone', sizeFt: 15, origin: 'self', targets: 'all' } }],
    calisan: [['action', 'Ember Spit (Recharge 6)', '15 ft konideki yaratıklar DEX kurtarma zarı atar; kaybeden ateş hasarı alır, başaran yarısını.',
      'Each creature in a 15-foot Cone makes a Dexterity saving throw, taking Fire damage on a failure or half as much on a success.']],
  },
  'moss-giant': {
    zayif: ['fire'],
    saldiri: { Slam: { rider: { grapple: { maxSize: 'L' } } } },
    yeni: [{ ad: 'Log Throw', tr: 'Kütük Fırlatma', kind: 'menzil', menzil: [60, 240], tur: 'bludgeoning', zar: 10 }],
    calisan: [['trait', 'Grasp', 'Darbe isabeti Large ya da küçük hedefi yakalar.', 'A Slam hit grapples a Large or smaller target.']],
  },
  'bone-keeper': {
    zayif: ['bludgeoning'], bagisik: ['poison'],
    saldiri: { Claw: { erisim: 15 } },
    yetenek: { abilities: [{ id: 'raise-bones', en: 'Raise the Bones', tr: 'Kemikleri Kaldır', cost: 'action', kind: 'summon', recharge: 5, monster: 'skeleton', count: 2, adjacent: true }] },
    calisan: [['action', 'Raise the Bones (Recharge 5–6)', 'Yanında iki Skeleton kaldırır; sırası sahibinin ardından gelir.', 'It raises two Skeletons beside it; they act right after it.']],
  },
  'statue-golem': {
    ...CONSTRUCT, iz: ['Trait: Magic Resistance'],
    yeni: [{ ad: 'Chain Sweep', tr: 'Zincir Savurma', kind: 'save', yetenek: 'dex', oran: 0.9, zar: 8, tur: 'bludgeoning', recharge: 5,
      alan: { shape: 'emanation', sizeFt: 10, origin: 'self', targets: 'all' } }],
    faz2: { ac: -2, not: { tr: 'Zincirler kopar: hız +10 ft, AC 2 düşer.', en: 'The chains snap: +10 ft Speed, AC drops by 2.' } },
    guc: { faz2: { etki: { speedFt: 10 } } },
    calisan: [['trait', 'Magic Resistance', 'Büyülere karşı kurtarma zarlarında avantajlıdır.', 'It has Advantage on saving throws against spells.'],
      ['action', 'Chain Sweep (Recharge 5–6)', '10 ft içindeki yaratıklar DEX kurtarma zarı atar; kaybeden ezici hasar alır, başaran yarısını.', 'Each creature within 10 feet makes a Dexterity saving throw, taking Bludgeoning damage on a failure or half as much on a success.'],
      ['trait', 'Broken Chains', 'Canı yarıya inince zincirleri kopar: hızı 10 ft artar, AC\'si 2 düşer.', 'When it drops to half its Hit Points, its chains snap: its Speed increases by 10 feet and its AC drops by 2.']],
  },
  'cursed-gladiator': {
    durum: uniq(['Blinded', ...LANETLI_DURUM]), duyu: { blindsight: 30 },
    saldiri: { Stocks: { rider: { charge: { feet: 20, extraFrac: 0.3, prone: true, save: 'str' } }, a2: { push: { mode: 'push', ft: 10, charge: 20 }, tur: 'itme' } } },
    mek: { bagliSilah: true },
    calisan: [['trait', 'Battering Ram', 'En az 20 ft düz koşup Boyunduruk ile vurursa ek hasar verir; hedef STR kurtarma zarında kaybederse Prone olur.',
      'If it moves at least 20 feet straight toward a target and hits with its Stocks, it deals extra damage and the target must succeed on a Strength saving throw or have the Prone condition.'],
      ['trait', 'Blind Helm', '30 ft Blindsight; Blinded durumuna bağışıktır.', 'Blindsight 30 ft; immune to the Blinded condition.']],
    calisanEk: [['trait', 'Battering Ram: Push', 'En az 20 ft düz koşup Boyunduruk ile vurursa hedefi 10 ft geri iter.', 'If it moved at least 20 feet straight toward the target, a Stocks hit pushes the target 10 feet away.'],
      ['trait', 'Bound Weapon', 'Silahı eline zincirlidir: silahını bırakma etkisi (Command "Drop", Suggestion) saldırısını durdurmaz.', 'Its weapon is chained to its hand: effects that make it drop its weapon don\'t stop its attacks.']],
  },
  'cursed-king': {
    direnc: ['necrotic'], durum: uniq(['Poisoned', 'Frightened', 'Exhaustion', ...LANETLI_DURUM]),
    saldiri: { Claw: { tur: 'necrotic' } },
    yeni: [{ ad: 'Wail', tr: 'Feryat', kind: 'save', yetenek: 'wis', oran: 0.75, zar: 8, tur: 'psychic', recharge: 5,
      alan: { shape: 'cone', sizeFt: 30, origin: 'self', targets: 'enemies' }, kosul: [{ condition: 'Frightened', end: 'turnEnd', rounds: 1 }] }],
    efsanevi: (T) => [{ id: 'lesser-wail', tr: 'Küçük Feryat', en: 'Lesser Wail', kind: 'save', save: 'wis', dc: T.dc, rangeFt: 30, damage: '3d8', damageType: 'psychic', half: true, conditions: ['Frightened'], oncePerTurn: true },
      { id: 'rotting-fist', tr: 'Çürük Yumruk', en: 'Rotting Fist', kind: 'strike', attack: 'Rotting Fist' }],
    calisan: [['action', 'Wail (Recharge 5–6)', '30 ft konideki düşmanlar WIS kurtarma zarı atar; kaybeden psişik hasar alır ve bir tur Frightened olur, başaran yarı hasar alır.',
      'Each foe in a 30-foot Cone makes a Wisdom saving throw. On a failure, it takes Psychic damage and has the Frightened condition for 1 round; on a success, half damage.'],
      ['legendary', 'Lesser Wail', '30 ft içindeki tek hedef WIS kurtarma zarı atar; kaybeden 3d8 psişik hasar alır ve sonraki savaş turunun sonuna dek Frightened olur; kazanan yarı hasar alır.', 'One target within 30 feet makes a Wisdom saving throw. On a failure it takes 3d8 Psychic damage and has the Frightened condition until the end of the next round; on a success it takes half as much damage only.']],
  },
  'cursed-oathbreaker': {
    durum: uniq(['Frightened', 'Poisoned', 'Exhaustion', ...LANETLI_DURUM]), ...{ bagisik: ['poison'] },
    saldiri: { Longsword: { ek: { tur: 'necrotic', pay: 0.3, yuz: 8 }, rider: { charge: { feet: 20, extraFrac: 0.3, prone: true, save: 'str' } } },
      Hooves: { rider: { yerde: { extraFrac: 0.3 } } } },
    yetenek: (T) => ({ passive: { auras: [{ name: 'Aura of Dread', radiusFt: 10, save: 'wis', dc: T.dc, conditions: ['Frightened'], on: ['start'], targets: 'enemies' }] } }),
    calisan: [['trait', 'Trampling Charge', 'En az 20 ft düz koşup Uzun Kılıç ile vurursa ek hasar verir; hedef STR kurtarma zarında kaybederse Prone olur.',
      'If it moves at least 20 feet straight toward a target and hits with its Longsword, it deals extra damage and the target must succeed on a Strength saving throw or have the Prone condition.'],
      ['trait', 'Aura of Dread', '10 ft içinde turuna başlayan düşman WIS kurtarma zarı atar; kaybeden Frightened olur.', 'A foe that starts its turn within 10 feet makes a Wisdom saving throw or has the Frightened condition.']],
    calisanEk: [['trait', 'Hooves on the Fallen', 'Toynak isabeti Prone hedefe ek ezici hasar verir.', 'Its Hooves deal extra Bludgeoning damage to a Prone target.']],
  },
  'cursed-jailer': {
    durum: uniq(['Blinded', ...LANETLI_DURUM]), duyu: { blindsight: 60 },
    saldiri: { Chain: { rider: { grapple: { maxSize: 'M', restrained: true } } } },
    guc: { yakalamaSiniri: 2 },
    calisan: [['trait', 'Cage', 'Zincir isabeti Medium ya da küçük hedefi yakalar ve kafese kapatır (Restrained); aynı anda en çok iki hedef.',
      'A Chain hit grapples a Medium or smaller target and cages it (Restrained); at most two targets at once.'],
      ['trait', 'Blindsight', '60 ft Blindsight; Blinded durumuna bağışıktır.', 'Blindsight 60 ft; immune to the Blinded condition.']],
  },
  'cursed-executioner': { durum: LANETLI_DURUM, ...UNDEAD, durumEk: true },
  'cursed-judge': { durum: LANETLI_DURUM, ...UNDEAD, durumEk: true },
  'koro-yi-nisyan': {
    durum: ['Charmed', 'Frightened'], direnc: ['psychic'],
    saldiri: { Bite: { erisim: 15, rider: { grapple: {} } } },
    yeni: [{ ad: 'Frost Breath', tr: 'Ayaz Nefesi', kind: 'save', yetenek: 'con', oran: 1, zar: 8, tur: 'cold', recharge: 5,
      alan: { shape: 'cone', sizeFt: 30, origin: 'self', targets: 'all' } }],
    // Tur 7 (136+): Deaf to the Song (`duyma: 136`) ve Nine Voices (`dcTur: 9`; 135 ve altında ikisi de yok sayılır).
    guc: (T) => ({ auralar: [{ id: 'nisyan-song', name: 'Song of Oblivion', radiusFt: 60, filter: 'enemies', trigger: 'turnStart', save: { ability: 'wis', dc: T.dc },
      cesaret: 0, duyma: 136, dcTur: 9, effect: { kind: 'effect', rounds: 1, effect: { name: 'Nisyan', icon: '🎵', charm: true, attackDisVs: '$owner', attackedAdvBy: '$owner' } } }] }),
    tepki: (T) => [{ id: 'koro-yi-nisyan:burning-note', name: 'Burning Note', status: 'ok', kind: 'rebuke', dc: T.dc, save: 'dex', rangeFt: 60, note: 'Hasar alınca hasar verene DEX save, 2d10 Fire (Hellish Rebuke kalıbı)' }],
    calisan: [['trait', 'Song of Oblivion', '60 ft içinde turuna başlayan düşman WIS kurtarma zarı atar; kaybeden bir sonraki turunun başına dek Koro\'yu hedef alamaz, ona saldırıları dezavantajlı, onun saldırıları ona avantajlıdır.',
      'A foe that starts its turn within 60 feet makes a Wisdom saving throw. On a failure, until the start of its next turn it can\'t target the Choir, has Disadvantage on attacks against it, and the Choir has Advantage on attacks against it.'],
      ['reaction', 'Burning Note', 'Hasar alınca hasar veren DEX kurtarma zarı atar; kaybeden 2d10 ateş hasarı alır, başaran yarısını.', 'When it takes damage, the attacker makes a Dexterity saving throw, taking 2d10 Fire damage on a failure or half as much on a success.'],
      ['action', 'Frost Breath (Recharge 5–6)', '30 ft konideki yaratıklar CON kurtarma zarı atar; kaybeden soğuk hasar alır, başaran yarısını.', 'Each creature in a 30-foot Cone makes a Constitution saving throw, taking Cold damage on a failure or half as much on a success.']],
    ozel: { relentless: true, surum: 136 },
    calisanEk: [['trait', 'Deaf to the Song', 'Duymayan (Deafened ya da Silence içindeki) yaratık Song of Oblivion\'dan etkilenmez.', 'A creature that can\'t hear (Deafened or inside Silence) is unaffected by the Song of Oblivion.'],
      ['trait', 'Nine Voices', 'Şarkının DC\'si dokuz kademede yükselir: 1. turda 4 düşük başlar, her tur 1 artar, 9. turdan sonra 4 yüksek kalır.', 'The song\'s DC climbs in nine steps: it starts 4 lower in round 1, rises by 1 each round, and stays 4 higher from round 9.'],
      ['trait', 'Relentless', '0 HP\'ye ilk düşüşünde 1 HP ile kalır.', 'The first time it drops to 0 Hit Points, it drops to 1 instead.']],
  },
  'gonca-i-bukrek': {
    duyu: { tremorsense: 120 }, durum: ['Blinded'],
    saldiri: { Bite: { rider: { grapple: { maxSize: 'H' } }, a2: { swallow: { diceFrac: 0.3, type: 'acid', escapeDamage: 60, maxSize: 'H', grappledOnly: true }, tur: 'yutma' } } },
    yeni: [{ ad: 'Sand Spray', tr: 'Kum Püskürtme', kind: 'save', yetenek: 'dex', oran: 1, zar: 10, tur: 'bludgeoning', recharge: 5,
      alan: { shape: 'cone', sizeFt: 90, origin: 'self', targets: 'all' } }],
    faz2: { ac: -3, hasar: '2d10', not: { tr: 'Gül açar: AC 24 → 21, ısırık ve gövde darbesi isabet başına +2d10.', en: 'The bloom opens: AC 24 → 21, Bite and Body Slam +2d10 per hit.' } },
    calisan: [['trait', 'Eyeless', '120 ft Tremorsense; Blinded durumuna bağışıktır.', 'Tremorsense 120 ft; immune to the Blinded condition.'],
      ['trait', 'Swallow', 'Isırık isabeti Huge ya da küçük hedefi yakalar; yakaladığı hedefe ikinci ısırık isabet ederse yutar (Blinded, Restrained, tur başı asit hasarı).',
        'A Bite hit grapples a Huge or smaller target; a second Bite hit against a grappled target swallows it (Blinded, Restrained, Acid damage at the start of each turn).'],
      ['action', 'Sand Spray (Recharge 5–6)', '90 ft konideki yaratıklar DEX kurtarma zarı atar; kaybeden ezici hasar alır, başaran yarısını.', 'Each creature in a 90-foot Cone makes a Dexterity saving throw, taking Bludgeoning damage on a failure or half as much on a success.'],
      ['trait', 'The Bloom Opens', 'Canı yarıya inince başı açar: AC 21, ısırık ve gövde darbesi isabet başına +2d10.', 'At half Hit Points its head blooms open: AC 21, and Bite and Body Slam deal +2d10 per hit.']],
    mek: { kivrim: { sayi: 2, saldiri: 'Body Slam' } },
    calisanEk: [['trait', 'Bükrek Coils', 'Savaş başında yanında iki kıvrım belirir: haritada ayrı hedeftir, başla ortak can havuzunu paylaşır ve kendi sırasında Gövde Darbesi atar.', 'At the start of combat two coils appear beside it: they are separate targets on the map, share a Hit Point pool with the head, and make a Body Slam on their own turns.']],
  },

  // ------------------------------------------------------------------ yeni sekiz (Claude önerisi; kullanıcı onayı 2026-12-05)
  'lake-horse': {
    direnc: ['cold'],
    saldiri: { Bite: { rider: { grapple: {} } } },
    mek: (T) => ({ kilik: { dc: T.dc }, yapiskan: { dc: T.dc }, dibeCek: { ft: 10, dc: T.dc }, binekTuzak: true }),
    yetenek: (T) => ({ abilities: [{ id: 'lure', en: 'Lure', tr: 'Cezbetme', cost: 'action', kind: 'save', save: 'wis', dc: T.dc, rangeFt: 5, conditions: ['Charmed'],
      noHalf: true, breakOnDamage: true, recharge: 5, surum: 136, pre: { kind: 'pull', rangeFt: 30, pullFt: 25, save: { ability: 'wis', dc: T.dc } } }] }),
    calisan: [['trait', 'Adhesive Hide', 'Isırık isabeti hedefi yakalar (kaçış DC\'li).', 'A Bite hit grapples the target (escape DC).']],
    calisanEk: (T) => [kilik(T, 'sıradan bir attan', 'an ordinary horse'),
      ['trait', 'Adhesive Hide: Touch', 'Ona yakın dövüşle isabet ettiren yapışır (Grappled, kaçış DC\'li).', 'A creature that hits it with a melee attack sticks to it (Grappled, escape DC).'],
      ['trait', 'Drag Under', 'Turunun başında yapıştırdığı her yaratık STR kurtarma zarı atar; kaybeden en yakın derin suya doğru 10 ft çekilir. Sırtına yapışmış biniciyi kaybederse onu taşıyarak en yakın derin suya 10 ft koşar; zaten derin sudaysa binicisiyle dalar.',
        'At the start of its turn, each creature stuck to it makes a Strength saving throw or is dragged 10 feet toward the nearest deep water. If a rider stuck to its back fails, it gallops 10 feet toward the nearest deep water carrying the rider, or dives with the rider if it is already in deep water.'],
      ['action', 'Lure (Recharge 5–6)', '30 ft içindeki düşmanlar WIS kurtarma zarı atar, kaybeden 25 ft ona yürür; ardından yanındaki bir yaratık WIS kurtarma zarı atar, kaybeden Charmed olur (hasar alınca biter), atın sırtına çıkar ve yapışır (Grappled: inemez, kaçış DC\'li).',
        'Each foe within 30 feet makes a Wisdom saving throw or walks 25 feet toward it; then one adjacent creature makes a Wisdom saving throw or has the Charmed condition (ends if it takes damage), climbs onto its back and sticks there (Grappled: it can\'t dismount; escape DC).']],
  },
  'mire-catfish': {
    bagisik: ['lightning'],
    saldiri: { Bite: { rider: { grapple: { maxSize: 'M' } }, a2: { swallow: { diceFrac: 0.4, type: 'acid', escapeDamage: 30, maxSize: 'M', grappledOnly: true }, tur: 'yutma' } } },
    yeni: [{ ad: 'Shock', tr: 'Çarpma', kind: 'save', yetenek: 'con', oran: 0.9, zar: 10, tur: 'lightning', recharge: 5,
      alan: { shape: 'emanation', sizeFt: 20, origin: 'self', targets: 'all' }, a2: { effect: { name: 'Çarpma', noReactions: true, sure: 'ownTurnStart', sureEski: { surum: 201, sure: 'sourceTurnStart' } }, tur: 'etki' } }],
    calisan: [['trait', 'Swallow', 'Isırık isabeti Medium ya da küçük hedefi yakalar; yakaladığına ikinci isabette yutar.', 'A Bite hit grapples a Medium or smaller target; a second hit swallows it.'],
      ['action', 'Shock (Recharge 5–6)', '20 ft içindeki yaratıklar CON kurtarma zarı atar; kaybeden yıldırım hasarı alır ve bir sonraki turunun başına dek tepki kullanamaz. Sudaki yıldırım kuralı aynen işler.',
        'Each creature within 20 feet makes a Constitution saving throw, taking Lightning damage and losing its Reaction until the start of the catfish\'s next turn on a failure. Lightning in water spreads as usual.']],
    mek: { kamuflaj: { ad: 'Mud Camouflage', zemin: 'mudWater' } },
    calisanEk: [['trait', 'Mud Camouflage', 'Çamurda ve suda (ıslak zemin) Gizlen (Stealth) kontrollerinde avantajlıdır.', 'It has Advantage on Stealth checks made while standing in mud or water.']],
  },
  'leech-mother': {
    zayif: ['fire'], direnc: ['bludgeoning'],
    saldiri: { Bite: { rider: { grapple: {} } } },
    yetenek: (T) => ({ abilities: [{ id: 'release-brood', en: 'Release the Brood', tr: 'Yavruları Sal', cost: 'action', kind: 'summon', recharge: 5, monster: 'swarm-of-insects', count: 2, adjacent: true }],
      passive: { ownerTurn: [{ when: 'start', grappled: true, dice: `${Math.max(2, Math.round(T.tur * 0.2 / 3.5))}d6`, type: 'necrotic', name: 'Kan Emme', heal: 0.5 }] } }),
    calisan: [['trait', 'Latch', 'Isırık isabeti hedefi yakalar; yakaladığı her yaratık Sülük Anası\'nın tur başında nekrotik hasar alır.', 'A Bite hit grapples the target; each creature it grapples takes Necrotic damage at the start of its turn.'],
      ['action', 'Release the Brood (Recharge 5–6)', 'Yanına iki Swarm of Insects (sülük sürüsü) salar.', 'It releases two Swarms of Insects (leech swarms) beside it.']],
    calisanEk: [['trait', 'Blood Drain', 'Kan emerken verdiği hasarın yarısı kadar iyileşir.', 'It regains Hit Points equal to half the damage it drains.']],
  },
  'drowned-crew': {
    ...UNDEAD,
    saldiri: { Hook: { erisim: 15, a2: { push: { mode: 'pull', ft: 10 }, tur: 'cekme' } } },
    calisan: [['trait', 'Hook Chain', 'Kanca 15 ft erişir; isabet eden hedefi 10 ft kendine çeker.', 'Its Hook reaches 15 feet and pulls a hit target 10 feet toward it.']],
    boluk: { tr: 'Tayfa yarıya iner: saldırı sayısı yarıya düşer.', en: 'The crew is halved: its number of attacks drops by half.' },
    calisanEk: [['trait', 'Company', 'Birden çok askerden oluşan tek savaşçı; can yarıya inince yarım tayfaya düşer ve Multiattack\'ı yarıya iner.', 'One combatant made of many sailors; at half Hit Points it becomes a half crew and its Multiattack is halved.']],
  },
  hullworm: {
    stat: { acEk: 2, hpCarpan: 0.9 },
    guc: { kusatma: true },
    yeni: [{ ad: 'Beam Sweep', tr: 'Kiriş Savurma', kind: 'save', yetenek: 'dex', oran: 1, zar: 10, tur: 'bludgeoning', recharge: 5,
      alan: { shape: 'line', sizeFt: 15, widthFt: 5, origin: 'self', targets: 'all' } }],
    calisan: [['trait', 'Siege Monster', 'Nesnelere ve yapılara çift hasar verir.', 'It deals double damage to objects and structures.'],
      ['trait', 'Beam Armor', 'Taşıdığı kiriş zırh olur: AC eğrinin 2 üstünde, canı biraz altında.', 'The beam it carries serves as armor: AC 2 above the curve, Hit Points a little below.'],
      ['action', 'Beam Sweep (Recharge 5–6)', '15 ft çizgideki yaratıklar DEX kurtarma zarı atar; kaybeden ezici hasar alır, başaran yarısını.', 'Each creature in a 15-foot Line makes a Dexterity saving throw, taking Bludgeoning damage on a failure or half as much on a success.']],
    mek: (T) => ({ kilik: { dc: T.dc }, curut: { harfler: ['p'] } }),
    calisanEk: (T) => [['trait', 'Deck Breaker', `Güvertenin altında gizli başlar (bulma DC ${T.dc}); yürüdüğü tahta altıgenler savaş boyunca zorlu arazi olur (çürük tahta).`,
      `It starts hidden under the deck (DC ${T.dc} to find); the plank hexes it walks across become Difficult Terrain for the rest of the battle.`]],
  },
  'maelstrom-maw': {
    saldiri: { Bite: { rider: { grapple: { maxSize: 'L' } }, a2: { swallow: { diceFrac: 0.4, type: 'acid', escapeDamage: 40, maxSize: 'L', grappledOnly: true }, tur: 'yutma' } },
      Tendril: { rider: { grapple: {} } } },
    yeni: [{ ad: 'Anchor Fling', tr: 'Çapa Savurma', kind: 'menzil', menzil: [30, 30], tur: 'bludgeoning', zar: 10 }],
    guc: (T) => ({ auralar: [{ id: 'maelstrom', name: 'Maelstrom', radiusFt: 30, filter: 'enemies', trigger: 'turnStart', save: { ability: 'str', dc: T.dc }, cesaret: 0, effect: { kind: 'pull', ft: 10 } }] }),
    efsanevi: (T) => [{ id: 'tendril', tr: 'Dokunaç', en: 'Tendril', kind: 'strike', attack: 'Tendril' },
      { id: 'undertow', tr: 'Dip Akıntısı', en: 'Undertow', kind: 'save', save: 'str', dc: T.dc, rangeFt: 60, pull: 15, oncePerTurn: true }],
    calisan: [['trait', 'Maelstrom', '30 ft içinde turuna başlayan düşman STR kurtarma zarı atar; kaybeden 10 ft girdaba çekilir.', 'A foe that starts its turn within 30 feet makes a Strength saving throw or is pulled 10 feet toward it.'],
      ['trait', 'Swallow', 'Isırık isabeti Large ya da küçük hedefi yakalar; yakaladığına ikinci isabette yutar.', 'A Bite hit grapples a Large or smaller target; a second hit swallows it.'],
      ['legendary', 'Undertow', '60 ft içindeki bir hedef STR kurtarma zarı atar; kaybeden 15 ft çekilir.', 'One target within 60 feet makes a Strength saving throw or is pulled 15 feet toward it.']],
  },
  'walking-grove': {
    zayif: ['fire'], direnc: ['bludgeoning', 'piercing'],
    saldiri: { 'Root Lash': { rider: { grapple: { restrained: true } } } },
    yeni: [{ ad: 'Boulder Throw', tr: 'Kaya Fırlatma', kind: 'menzil', menzil: [60, 240], tur: 'bludgeoning', zar: 10 }],
    yetenek: { abilities: [{ id: 'release-birds', en: 'Release the Birds', tr: 'Kuşları Sal', cost: 'action', kind: 'summon', recharge: 5, monster: 'swarm-of-ravens', count: 1, adjacent: true }] },
    guc: { bagliAlanlar: [{ name: 'Tangled Roots', radiusFt: 10, spec: { difficult: 2, difficultFor: 'enemies', targets: 'all', color: '#4f7a3a', icon: '🌿' } }] },
    calisan: [['trait', 'Tangled Roots', '10 ft çevresi düşmanlarına zorlu arazidir.', 'The ground within 10 feet of it is Difficult Terrain for its foes.'],
      ['trait', 'Root Snare', 'Kök Kırbacı isabeti hedefi yakalar; kavrama sürerken Restrained.', 'A Root Lash hit grapples the target; while grappled, it is Restrained.'],
      ['action', 'Release the Birds (Recharge 5–6)', 'Dallarından bir Swarm of Ravens salar.', 'It releases a Swarm of Ravens from its branches.']],
  },
  'horned-huntsman': {
    darkvision: 120,
    yetenek: { abilities: [{ id: 'hunters-mark', en: 'Quarry Mark', tr: 'Av İşareti', cost: 'bonus', kind: 'spell', spell: 'Hunter\'s Mark' },
      { id: 'hunting-horn', en: 'Hunting Horn', tr: 'Av Borusu', cost: 'action', kind: 'summon', uses: 1, monster: 'tuskwolf', count: 3, adjacent: true }],
    passive: { bonusGrant: ['hide'] } },
    efsanevi: () => [{ id: 'longbow', tr: 'Uzun Yay', en: 'Longbow', kind: 'strike', attack: 'Longbow' },
      { id: 'vanish', tr: 'Ağaçlara Karış', en: 'Vanish', kind: 'teleport', ft: 30, away: true, oncePerTurn: true }],
    calisan: [['bonus', 'Quarry Mark', 'Bir hedefi işaretler (Hunter\'s Mark kalıbı): işaretliye isabetlerinde +1d8; aynı anda tek işaret.', 'It marks one target (as Hunter\'s Mark): +1d8 damage on hits against it; one mark at a time.'],
      ['action', 'Hunting Horn (1/savaş)', 'Boruyu öttürür, üç Azılı Kurt çağırır.', 'It sounds its horn, calling three Tuskwolves.'],
      ['bonus', 'Hide', 'Bonus eylemle Gizlen.', 'It takes the Hide action as a Bonus Action.'],
      ['legendary', 'Vanish', '30 ft uzağa yer değiştirir.', 'It moves 30 feet away without provoking.']],
    mek: { gizlenZemin: 'forest', isaretZari: '1d8' },
    calisanEk: [['trait', 'Forest Only', 'Bonus eylemle Gizlen yalnız ormanlık zeminde (çalılık, ağaç ya da ağaç dibi).', 'It can take the Hide action as a Bonus Action only on forested ground (brush, a tree, or next to one).']],
  },

  // ------------------------------------------------------------------ özel kuralı planlı olanlar (taban + yalnız veri parçaları)
  'orc-hornblower': {
    yetenek: { abilities: [{ id: 'war-horn', en: 'War Horn', tr: 'Savaş Borusu', cost: 'action', kind: 'summon', recharge: 5, monster: 'tough', count: 1, adjacent: true, surum: 136 }] },
    calisanEk: [['action', 'War Horn (Recharge 5–6)', 'Boruyu öttürür: yanına bir ork (Tough) takviyesi gelir; borucu ölünce takviye durur.', 'It sounds its horn: an orc reinforcement (Tough) arrives beside it; the reinforcements stop when it dies.']],
  },
  snatcher: {
    saldiri: { Club: { rider: { grapple: { maxSize: 'M' } } } }, yetenek: { passive: { abduct: true } },
    mek: { kacir: true },
    calisan: [['trait', 'Abduct', 'Sopa isabeti Medium ya da küçük hedefi yakalar; yakaladığını yavaşlamadan taşır.', 'A Club hit grapples a Medium or smaller target, and it moves a grappled creature without slowing.']],
    calisanEk: [['trait', 'Kidnap', 'Masumu yakalayıp harita kenarına taşır; yakaladığı masumla kenarda turunu bitirirse ikisi savaştan çıkar ve masum kaybedilir (koruma hedefi başarısız).',
      'It grabs an innocent and carries it to the map edge; if it ends its turn on the edge holding the innocent, both leave the battle and the innocent is lost (the protect goal fails).']],
  },
  'ice-lurker': {
    mek: (T) => ({ kilik: { dc: T.dc }, yakala: { dc: T.dc }, dibeCek: { ft: 10, dc: T.dc }, buzPatlama: { dc: T.dc } }),
    calisanEk: (T) => [['trait', 'Under the Ice', `Buzun altında gizli başlar (bulma DC ${T.dc}); gizliyken bir düşman yanına (buzun üstüne) basınca buzu kırıp çıkar: basan DEX kurtarma zarı atar, kaybeden yakalanır ve Prone olur. Yakın dövüş isabeti hedefi yakalar ve turunun başında yakaladığını STR kurtarma zarında kaybederse en yakın derin suya 10 ft çeker.`,
      `It starts hidden under the ice (DC ${T.dc} to find); while hidden, when a foe steps next to it (onto the ice above it) it bursts out: that creature makes a Dexterity saving throw or is grappled and knocked Prone. Its melee hits grapple the target, and at the start of its turn a grappled creature that fails a Strength saving throw is dragged 10 feet toward the nearest deep water.`]],
  },
  nazire: {
    mek: { kopya: true },
    kismi: { 'Mirror Copy': 'Sınıf özellikleri ve kaynakları (Sneak Attack, Rage, Action Surge…), bonus eylemler ve eşya güçleri kopyalanmaz; can stat bloğundan' },
    calisanEk: [['trait', 'Mirror Copy', 'Savaş başında en yüksek seviyeli rakibinin kâğıdını kopyalar: kurtarma zarları, yetenek değiştiricileri, becerileri, silah saldırıları ve saldırı sayısı, büyüleri ve büyü yuvaları, hızı ve boyutu; AC\'si ve kendi saldırılarının bonusu/hasarı rakibinkiyle (yüksekse). Canı kendi stat bloğundan.',
      'At the start of combat it copies the sheet of its highest-level foe: saving throws, ability modifiers, skills, weapon attacks and number of attacks, spells and spell slots, speed and size; its AC and its own attacks\' bonus and damage match the foe\'s (when higher). Its Hit Points stay its own.']],
  },
  'mora-company': {
    boluk: { tr: 'Bölük yarıya iner: saldırı sayısı yarıya düşer.', en: 'The company is halved: its number of attacks drops by half.' },
    calisanEk: [['trait', 'Company', 'Birden çok askerden oluşan tek savaşçı; can yarıya inince yarım bölüğe düşer ve Multiattack\'ı yarıya iner.', 'One combatant made of many soldiers; at half Hit Points it becomes a half company and its Multiattack is halved.']],
  },
  'yar-i-kadim': {
    mek: (T) => ({ eskiDost: { dc: T.dc } }),
    calisanEk: [['trait', 'Old Friend', 'Savaş başında en yüksek seviyeli rakibinin eski dostu kılığında onun tarafına geçer (Game Master yönetir; ilk turunda onun yanına yürür, saldırmaz). İlk turunun başında 30 ft içinde pasif Sezgisi (10 + Insight) DC\'yi geçen bir rakip varsa maskeyi görür; yoksa hasar alınca ya da ikinci turunun başında maske düşer: asıl tarafına döner ve o tur saldırıları avantajlıdır (ihanet).',
      'At the start of combat it joins its highest-level foe\'s side in the guise of an old friend (the Game Master runs it; on its first turn it walks to that friend and does not attack). At the start of its first turn, a foe within 30 feet whose passive Insight (10 + Insight) meets the DC sees through it; otherwise the mask drops when it takes damage or at the start of its second turn: it returns to its true side and has Advantage on attacks that turn (betrayal).']],
  },
  'han-i-yagma': {
    mek: (T) => ({ kalp: { ad: 'Hearth' }, mekan: { kapiKilit: true }, mobilya: { ad: 'Living Inn', radiusFt: 30, dice: `${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8`, type: 'bludgeoning', dc: T.dc } }),
    calisanEk: (T) => [['trait', 'Living Inn', `Mekânın kendisidir: canı yalnız ocakta (savaş başında yanında ayrı hedef; gövdesi her hasara bağışık, ocak düşünce han yıkılır); savaş başında kapılar kilitlenir (DC 25); turunun başında 30 ft içindeki her düşman DEX kurtarma zarı atar, kaybeden mobilya darbesiyle ${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8 ezici hasar alır, başaran yarısını.`,
      `It is the place itself: its Hit Points live only in the hearth (a separate target beside it at the start of combat; its body is immune to all damage, and the inn collapses when the hearth falls); at the start of combat its doors lock (DC 25); at the start of its turn each foe within 30 feet makes a Dexterity saving throw, taking ${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8 Bludgeoning damage from flying furniture on a failure or half as much on a success.`]],
  },
  'taht-i-yagma': {
    mek: (T) => ({ kalp: { ad: 'Throne' }, mekan: { kapiKilit: true }, mobilya: { ad: 'Living Throne', radiusFt: 30, dice: `${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8`, type: 'bludgeoning', dc: T.dc } }),
    calisanEk: (T) => [['trait', 'Living Throne', `Mekânın kendisidir: canı yalnız tahtta (savaş başında yanında ayrı hedef; gövdesi her hasara bağışık, taht düşünce saray yıkılır); savaş başında kapılar kilitlenir (DC 25); turunun başında 30 ft içindeki her düşman DEX kurtarma zarı atar, kaybeden mobilya darbesiyle ${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8 ezici hasar alır, başaran yarısını.`,
      `It is the place itself: its Hit Points live only in the throne (a separate target beside it at the start of combat; its body is immune to all damage, and the palace collapses when the throne falls); at the start of combat its doors lock (DC 25); at the start of its turn each foe within 30 feet makes a Dexterity saving throw, taking ${Math.max(2, Math.round(T.tur * 0.25 / 4.5))}d8 Bludgeoning damage from flying furniture on a failure or half as much on a success.`]],
  },
  efsunbaga: {
    mek: { buyuYiyen: { radiusFt: 30, can: 5 } },
    calisanEk: [['trait', 'Spell Eater', '30 ft içinde karşı taraf büyü yapınca büyü seviyesi × 5 (cantrip 5) geçici can kazanır ve bir sonraki turunun sonuna dek saldırıları avantajlıdır.', 'When a foe casts a spell within 30 feet, it gains Temporary Hit Points equal to 5 × the spell\'s level (5 for a cantrip) and has Advantage on attacks until the end of its next turn.']],
  },
  // Görev KOZMIK-IKI (230+): iki Warlock hamisi ve Sima Parçası.
  glargin: {
    duyu: { blindsight: 60 }, bagisik: ['fire'], direnc: ['force', 'radiant'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Prone'], iz: ['Hover'],
    saldiri: { 'Grasping Arm': { ek: { tur: 'fire', yuz: 8, zarN: 2 }, rider: { grapple: { maxSize: 'H' } } } },
    yeni: [{ ad: 'Collapse', tr: 'Çöküş', kind: 'save', yetenek: 'con', zarN: 8, zar: 10, tur: 'force', recharge: 5,
      alan: { shape: 'emanation', sizeFt: 30, origin: 'self', targets: 'all' } }],
    guc: { saveEk: { Collapse: [{ dice: '8d8', type: 'fire' }] } },
    mek: { aclik: { radiusFt: 60, oran: 0.5 } },
    yetenek: (T) => ({
      abilities: [
        { id: 'swallow', en: 'Swallow', tr: 'Yutma', cost: 'bonus', kind: 'swallow', single: true, save: 'str', dc: T.dc, dice: '8d6', type: 'fire', escapeDamage: 50, escapeDc: T.dc, maxSize: 'L' },
        { id: 'pull', en: 'Gravity Well', tr: 'Çekim', cost: 'bonus', kind: 'save', pre: { kind: 'pull', rangeFt: 60, pullFt: 20, save: { ability: 'str', dc: T.dc } } },
      ],
      passive: { deathBurst: { radiusFt: 30, save: 'dex', dc: T.dc, dice: '14d6', type: 'radiant', half: true } },
    }),
    efsanevi: [
      { id: 'drag-in', tr: 'İçe Çek', en: 'Drag In', kind: 'pull', save: 'str', dc: 22, rangeFt: 60, pullFt: 30, oncePerTurn: true },
      { id: 'grasping-arm', tr: 'Kavrayan Kol', en: 'Grasping Arm', kind: 'strike', attack: 'Grasping Arm' },
      { id: 'drift', tr: 'Süzülüş', en: 'Drift', kind: 'strike', attack: 'Grasping Arm', halfMove: true },
    ],
    calisan: (T) => [
      ['trait', 'Hover', 'Yürümez, yerin en çok 5 ft üstünde süzülür: zorlu arazi onu yavaşlatmaz, hızı sıfıra inse de düşmez. Yakın dövüşle vurulabilir.', 'It doesn\'t walk; it hovers at most 5 feet above the ground: Difficult Terrain doesn\'t slow it, and it doesn\'t fall even if its Speed is reduced to 0. Melee attacks can reach it.'],
      ['action', 'Collapse (Recharge 5–6)', '30 ft içindeki her yaratık CON kurtarma zarı atar; kaybeden güç hasarı ve ayrıca 8d8 ateş hasarı alır, başaran yarısını.',
        'Each creature within 30 feet makes a Constitution saving throw, taking Force damage plus 36 (8d8) Fire damage on a failure or half as much on a success.'],
      ['bonus', 'Gravity Well', `60 ft içindeki her düşman STR kurtarma zarı atar (DC ${T.dc}); kaybeden 20 ft ona doğru çekilir.`, `Each foe within 60 feet makes a DC ${T.dc} Strength saving throw or is pulled 20 feet toward it.`],
      ['bonus', 'Swallow', `Tuttuğu Large ya da küçük bir yaratık STR kurtarma zarı atar (DC ${T.dc}); kaybeden yutulur: Blinded ve Restrained olur, turlarının başında 8d6 ateş hasarı alır. Aynı anda tek yaratık yutar; içeriden tek turda 50 hasar alırsa kusar.`,
        `One Large or smaller creature it is grappling makes a DC ${T.dc} Strength saving throw or is swallowed: it has the Blinded and Restrained conditions and takes 28 (8d6) Fire damage at the start of its turns. Glargin can hold one creature this way and regurgitates it after taking 50 damage from inside in a single turn.`],
      ['trait', 'Last Light', `Ölünce patlar: 30 ft içindeki her yaratık DEX kurtarma zarı atar (DC ${T.dc}); kaybeden 14d6 ışıltı hasarı alır, başaran yarısını. Savaşta bir kez.`,
        `When it dies it bursts: each creature within 30 feet makes a DC ${T.dc} Dexterity saving throw, taking 49 (14d6) Radiant damage on a failure or half as much on a success. This happens only once.`],
      ['legendary', 'Drag In', `60 ft içinde, yanında olmayan bir düşman STR kurtarma zarı atar (DC ${T.dc}); kaybeden 30 ft ona doğru çekilir. Turda bir kez.`, `One foe within 60 feet that isn't next to it makes a DC ${T.dc} Strength saving throw or is pulled 30 feet toward it. Once per round.`],
      ['legendary', 'Drift', 'Hızının yarısı kadar ilerler ve bir Kavrayan Kol saldırısı yapar.', 'It moves up to half its Speed and makes one Grasping Arm attack.'],
    ],
    calisanEk: [['trait', 'Hunger', '60 ft içindeki bir düşman can kazanınca Glargin de kazanılan canın yarısı kadar iyileşir (turda bir kez; geçici can sayılmaz).',
      'When a foe within 60 feet regains Hit Points, Glargin regains half as many (once per turn; Temporary Hit Points don\'t count).']],
  },
  'bicimlenemeyen-sima': {
    bagisik: ['acid'], durum: ['Charmed', 'Deafened', 'Exhaustion', 'Frightened', 'Grappled', 'Prone', 'Restrained'],
    saldiri: (T) => ({
      Pseudopod: { ek: { tur: 'acid', yuz: 6, zarN: 3 }, a2: { effect: { name: 'Yüzsüz', sure: 'rounds:10', unique: true, icon: '😶', muted: true, attackDis: {}, repeatSave: { ability: 'wis', dc: T.dc } },
        effectSave: { ability: 'wis', dc: T.dc }, enCok: 3, tur: 'etki' } },
      'Lashing Tendril': { rider: { grapple: { maxSize: 'L' } }, a2: { push: { mode: 'pull', ft: 60, adjacent: true, maxSize: 'L' }, tur: 'cekme' } },
    }),
    yeni: [{ ad: 'Gaze', tr: 'Bakış', kind: 'save', yetenek: 'wis', zarN: 12, zar: 10, tur: 'psychic', recharge: 5,
      alan: { shape: 'cone', sizeFt: 60, origin: 'self', targets: 'enemies' }, kosul: [{ condition: 'Frightened', end: 'turnEnd', rounds: 1 }] }],
    faz2: { surum: 230, not: { tr: 'Bölünme: yanında iki Sima Parçası belirir.', en: 'Split: two Visage Fragments appear beside it.' } },
    guc: { faz2: { cagir: { 'sima-parcasi': 2 }, dagilir: true } },
    yetenek: (T) => ({
      abilities: [
        { id: 'swallow', en: 'Swallow', tr: 'Yutma', cost: 'bonus', kind: 'swallow', single: true, save: 'str', dc: T.dc, dice: '6d6', type: 'acid', escapeDamage: 40, escapeDc: T.dc, maxSize: 'L' },
        { id: 'confusion', en: 'Confusion', tr: 'Confusion', cost: 'action', kind: 'spell', spell: 'Confusion', dc: T.dc, uses: 1 },
      ],
      passive: { corrosive: true },
    }),
    efsanevi: [
      { id: 'borrowed-voice', tr: 'Ödünç Ses', en: 'Borrowed Voice', kind: 'command', count: 1, dc: 21, rangeFt: 60, word: 'grovel', oncePerTurn: true },
      { id: 'pseudopod', tr: 'Yalancı Kol', en: 'Pseudopod', kind: 'strike', attack: 'Pseudopod' },
      { id: 'ooze-forward', tr: 'Akış', en: 'Ooze Forward', kind: 'strike', attack: 'Pseudopod', halfMove: true, noOA: true },
    ],
    calisan: (T) => [
      ['trait', 'Steal Face', `Yalancı Kol isabetinde hedef WIS kurtarma zarı atar (DC ${T.dc}); kaybeden Yüzsüz olur: sözlü büyü yapamaz ve saldırıları dezavantajlıdır. Turunun sonunda yeniden zar atar. Aynı anda en çok üç Yüzsüz olabilir.`,
        `A target hit by a Pseudopod makes a DC ${T.dc} Wisdom saving throw or becomes Faceless: it can't cast spells with a Verbal component and has Disadvantage on attack rolls. It repeats the save at the end of each of its turns. At most three creatures can be Faceless at once.`],
      ['trait', 'Corrosive Form', 'Ona büyüsüz silahla isabet ettirenin silahı aşınır: o silahla saldırı zarlarına −1 (en çok −5).', 'A nonmagical weapon that hits it corrodes: attack rolls with that weapon take a −1 penalty (to a maximum of −5).'],
      ['trait', 'Reeling Grip', 'Kamçı Dokunaç isabeti Large ya da küçük hedefi yakalar ve Sima\'nın yanına çeker.', 'A Lashing Tendril hit grapples a Large or smaller target and pulls it next to the Visage.'],
      ['trait', 'Split', 'Canı ilk kez yarıya inince yanında iki Sima Parçası belirir; kendi sıraları Sima\'nın ardındadır. Sima düşünce parçalar da dağılır.', 'The first time it is reduced to half its Hit Points, two Visage Fragments appear beside it and act right after it. When the Visage falls, the fragments dissolve.'],
      ['action', 'Gaze (Recharge 5–6)', '60 ft konideki her düşman WIS kurtarma zarı atar; kaybeden psişik hasar alır ve bir sonraki turunun sonuna dek Frightened olur, başaran yarı hasar alır.',
        'Each foe in a 60-foot Cone makes a Wisdom saving throw, taking Psychic damage and having the Frightened condition until the end of its next turn on a failure, or half as much damage on a success.'],
      ['action', 'Confusion (1/Day)', `Confusion büyüsünü yapar (kurtarma DC ${T.dc}).`, `It casts Confusion (save DC ${T.dc}).`],
      ['bonus', 'Swallow', `Tuttuğu Large ya da küçük bir yaratık STR kurtarma zarı atar (DC ${T.dc}); kaybeden yutulur: Blinded ve Restrained olur, turlarının başında 6d6 asit hasarı alır. Aynı anda tek yaratık yutar; içeriden tek turda 40 hasar alırsa kusar.`,
        `One Large or smaller creature it is grappling makes a DC ${T.dc} Strength saving throw or is swallowed: it has the Blinded and Restrained conditions and takes 21 (6d6) Acid damage at the start of its turns. The Visage can hold one creature this way and regurgitates it after taking 40 damage from inside in a single turn.`],
      ['legendary', 'Borrowed Voice', `60 ft içinde gördüğü bir düşmana çaldığı bir sesle Command verir (WIS kurtarma DC ${T.dc}; kaybeden yere kapanır). Turda bir kez.`, `It casts Command on one foe it can see within 60 feet, in a stolen voice (Wisdom save DC ${T.dc}; the target grovels on a failure). Once per round.`],
      ['legendary', 'Ooze Forward', 'Hızının yarısı kadar ilerler ve bir Yalancı Kol saldırısı yapar.', 'It moves up to half its Speed and makes one Pseudopod attack.'],
    ],
  },
  'sima-parcasi': {
    bagisik: ['acid'], durum: ['Charmed', 'Deafened', 'Exhaustion', 'Frightened', 'Grappled', 'Prone', 'Restrained'],
    saldiri: { Pseudopod: { ek: { tur: 'acid', yuz: 6, pay: 0.35 } } },
  },
  // ------------------------------------------------------------------ KOZMIK-BESLI (232; kancalar src/battle/kozmik5.ts)
  'mah-i-mevt': {
    bagisik: ['poison', 'necrotic'], direnc: ['cold'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Poisoned', 'Prone'], iz: ['Hover'],
    saldiri: { 'Bone Crash': { ek: { tur: 'necrotic', yuz: 8, zarN: 1 } } },
    faz2: { surum: 232, not: { tr: 'Ay Yağmuru: gökten üç ay parçası düşer.', en: 'Moonfall: three shards of the moon fall from the sky.' } },
    guc: { auralar: [{ id: 'grave-light', name: 'Kabir Işığı', radiusFt: 60, filter: 'enemies', trigger: 'passive', effect: { kind: 'healMult', mult: 0.5 } }] },
    mek: (T) => ({ kaldir: { monster: 'skeleton', sayi: 2, enCok: 6 },
      yagmur: { ad: 'Moonfall', sayi: 3, radiusFt: 10, save: 'dex', dc: T.dc, dice: '6d8', type: 'bludgeoning', ek: [{ dice: '6d8', type: 'necrotic' }] } }),
    efsanevi: [
      { id: 'bone-crash', tr: 'Kemik Darbesi', en: 'Bone Crash', kind: 'strike', attack: 'Bone Crash' },
      { id: 'drift', tr: 'Süzülüş', en: 'Drift', kind: 'strike', attack: 'Bone Crash', halfMove: true },
      { id: 'grave-beam', tr: 'Kabir Işını', en: 'Grave Beam', kind: 'strike', attack: 'Grave Beam' },
    ],
    calisan: [SUZULUR,
      ['legendary', 'Drift', 'Hızının yarısı kadar ilerler ve bir Kemik Darbesi saldırısı yapar.', 'It moves up to half its Speed and makes one Bone Crash attack.']],
    calisanEk: (T) => [
      ['trait', 'Grave Light', '60 ft içindeki düşmanlar kazandıkları canın yalnız yarısını alır.', 'Foes within 60 feet regain only half as many Hit Points.'],
      ['trait', 'Raise the Dead', 'Her turunun başında yanında en çok iki Skeleton kalkar (aynı anda en çok altı); sıraları onun ardındadır. O düşünce iskeletler de dağılır.',
        'At the start of each of its turns, up to two Skeletons rise beside it (six at a time at most); they act right after it. When the Grave Moon falls, the skeletons crumble.'],
      ['trait', 'Moonfall', `Canı ilk kez yarıya inince gökten üç ay parçası düşer: her biri 10 ft yarıçaplı ayrı bir daire. Dairedeki her düşman DEX kurtarma zarı atar (DC ${T.dc}); kaybeden 6d8 ezici ve 6d8 nekrotik hasar alır, başaran yarısını.`,
        `The first time it is reduced to half its Hit Points, three shards of the moon fall, each on a separate 10-foot-radius circle. Each foe in a circle makes a DC ${T.dc} Dexterity saving throw, taking 27 (6d8) Bludgeoning damage plus 27 (6d8) Necrotic damage on a failure or half as much on a success.`],
    ],
  },
  // ------------------------------------------------------------------ EMMARE-KAMILE
  'nefs-i-emmare': {
    durum: NEFS_DURUM,
    fazlar: [{ gorsel: 'boss/nefs-i-emmare-2.webp', hiz: 10, not: { tr: 'Emmare’nin ikinci biçimi', en: 'The Commanding Self’s second form' } }],
    guc: { faz2: { tekrar: { 'Chained Fist': 3 } } },
    mek: { nefs: { tip: 'emmare', adim: 200, donus: 200, dc: NEFS_DC, gucler: EMMARE_GUC } },
    efsanevi: [
      { id: 'chained-fist', tr: 'Zincirli Yumruk', en: 'Chained Fist', kind: 'strike', attack: 'Chained Fist' },
      { id: 'prowl', tr: 'Sokuluş', en: 'Prowl', kind: 'strike', attack: 'Chained Fist', halfMove: true },
      { id: 'rending-claw', tr: 'Yırtıcı Pençe', en: 'Rending Claw', kind: 'strike', attack: 'Rending Claw' },
    ],
    calisan: [['legendary', 'Prowl', ADIM('Chained Fist').tr, ADIM('Chained Fist').en]],
    calisanEk: nefsSatir(EMMARE_GUC,
      { en: 'Eight Hungers', trNot: 'Sekiz gücün hepsiyle başlar. Kaybettiği her 200 canda sıradaki güç kapanır; iyileşmek kapananı geri açmaz. 800 canda ikinci biçimine geçer: hızı 10 ft artar, bir saldırı fazla yapar.',
        enNot: 'It starts with all eight powers. Each time it loses 200 Hit Points, the next power closes; healing doesn\'t reopen it. At 800 Hit Points it takes its second form: its Speed increases by 10 feet and it makes one more attack.' },
      { tr: 'Canı 1\'in altına inmez. 1 canda çıplak ruh olur: saldırmaz, güçleri durur, hasar ve iyileşme almaz. Ayaktaki her kahramana kendi turunun başında sorulur. Kabul eden bütün canını ve bir büyü yuvasını geri alır; Emmare 200 canla döner ve son kaybettiği güç açılır. Reddetmenin bedeli yoktur. Ayaktaki bütün kahramanlar arka arkaya reddederse çözülür ve parti kazanır.',
        en: 'Its Hit Points can\'t drop below 1. At 1 it becomes a bare soul: it doesn\'t attack, its powers stop, and it takes no damage or healing. Each standing hero is asked at the start of their turn. One who accepts regains all Hit Points and one spell slot; it returns with 200 Hit Points and the power it lost last. Refusing costs nothing. If every standing hero refuses in a row, it dissolves and the party wins.' }),
  },
  'nefs-i-kamile': {
    durum: NEFS_DURUM,
    fazlar: [{ gorsel: 'boss/nefs-i-kamile-2.webp', hiz: 10, not: { tr: 'Kâmile’nin ikinci biçimi', en: 'The Perfected Self’s second form' } }],
    guc: { faz2: { tekrar: { 'Golden Palm': 3 } } },
    mek: { nefs: { tip: 'kamile', adim: 200, donus: 200, dc: NEFS_DC, bagDc: BAG_DC, ret: { dice: '6d10', type: 'radiant' }, gucler: KAMILE_GUC } },
    efsanevi: [
      { id: 'golden-palm', tr: 'Altın Avuç', en: 'Golden Palm', kind: 'strike', attack: 'Golden Palm' },
      { id: 'approach', tr: 'Yaklaşma', en: 'Approach', kind: 'strike', attack: 'Golden Palm', halfMove: true },
      { id: 'pale-talon', tr: 'Ak Pençe', en: 'Pale Talon', kind: 'strike', attack: 'Pale Talon' },
    ],
    calisan: [['legendary', 'Approach', ADIM('Golden Palm').tr, ADIM('Golden Palm').en]],
    calisanEk: nefsSatir(KAMILE_GUC,
      { en: 'Eight Virtues', trNot: 'İlk gücüyle başlar. Kaybettiği her 200 canda sıradaki gücü kazanır; iyileşmek kazandığını geri almaz. 800 canda ikinci biçimine geçer: hızı 10 ft artar, bir saldırı fazla yapar.',
        enNot: 'It starts with its first power. Each time it loses 200 Hit Points, it gains the next one; healing doesn\'t take it away. At 800 Hit Points it takes its second form: its Speed increases by 10 feet and it makes one more attack.' },
      { tr: 'Canı 1\'in altına inmez. 1 canda çıplak ruh olur: saldırmaz, güçleri durur, hasar ve iyileşme almaz. Ayaktaki her kahramana kendi turunun başında sorulur. Kabul eden bütün canını geri alır ve onun tarafına geçer; Kâmile 200 canla döner ve son kazandığı güç açılır. Reddeden 6d10 kutsal ışık hasarı alır. Ayaktaki bütün kahramanlar arka arkaya reddederse çözülür ve parti kazanır.',
        en: 'Its Hit Points can\'t drop below 1. At 1 it becomes a bare soul: it doesn\'t attack, its powers stop, and it takes no damage or healing. Each standing hero is asked at the start of their turn. One who accepts regains all Hit Points and joins its side; it returns with 200 Hit Points and the power it gained last. One who refuses takes 33 (6d10) Radiant damage. If every standing hero refuses in a row, it dissolves and the party wins.' }),
  },
  karabasan: {
    bagisik: ['psychic'], direnc: ['necrotic'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Prone'],
    saldiri: { Bite: { rider: { korkan: '2d8' } }, Constrict: { rider: { grapple: { maxSize: 'H', restrained: true }, korkan: '2d8' } } },
    yeni: [{ ad: 'Dream Tide', tr: 'Düş Dalgası', kind: 'save', yetenek: 'wis', zarN: 14, zar: 10, tur: 'psychic', recharge: 5, alan: { shape: 'cone', sizeFt: 60, origin: 'self', targets: 'enemies' } }],
    fazlar: [{ gorsel: 'boss/karabasan-2.webp', not: { tr: 'Gözler açılır: kimse ondan saklanamaz, yakınındakiler korkar.', en: 'The eyes open: no one can hide from it, and those nearby are afraid.' } }],
    guc: (T) => ({ faz2: { auralar: [{ id: 'open-eyes', name: 'Açık Gözler', radiusFt: 30, filter: 'enemies', trigger: 'turnStart', save: { ability: 'wis', dc: T.dc }, cesaret: 0,
      effect: { kind: 'effect', rounds: 1, effect: { name: 'Karabasan', grants: ['Frightened'], icon: '👁' } } }], etki: { truesight: 300 } } }),
    mek: { acikGoz: true },
    efsanevi: [
      { id: 'bite', tr: 'Isırık', en: 'Bite', kind: 'strike', attack: 'Bite' },
      { id: 'slither', tr: 'Sürünüş', en: 'Slither', kind: 'strike', attack: 'Bite', halfMove: true, noOA: true },
      { id: 'constrict', tr: 'Sıkma', en: 'Constrict', kind: 'strike', attack: 'Constrict' },
    ],
    calisan: [
      ['action', 'Dream Tide (Recharge 5–6)', '60 ft konideki her düşman WIS kurtarma zarı atar; kaybeden psişik hasar alır, başaran yarısını.', 'Each foe in a 60-foot Cone makes a Wisdom saving throw, taking Psychic damage on a failure or half as much on a success.'],
      ['legendary', 'Slither', 'Fırsat saldırısı almadan hızının yarısı kadar ilerler ve bir Isırık saldırısı yapar.', 'It moves up to half its Speed without provoking Opportunity Attacks and makes one Bite attack.']],
    calisanEk: (T) => [
      ['trait', 'The Eyes Open', `Canı ilk kez yarıya inince gözlerini açar ve savaş boyunca kapatmaz. Kimse ondan saklanamaz (300 ft Truesight; gizlenmiş saldıran ona karşı avantaj kazanmaz). 30 ft içindeki her düşman turunun başında WIS kurtarma zarı atar (DC ${T.dc}); kaybeden bir sonraki turunun başına dek Frightened olur. Frightened hedefe isabet eden Isırık ve Sıkma ayrıca 2d8 psişik hasar verir.`,
        `The first time it is reduced to half its Hit Points, its eyes open and stay open. No one can hide from it (Truesight 300 feet; a hidden attacker gains no Advantage against it). Each foe within 30 feet makes a DC ${T.dc} Wisdom saving throw at the start of its turn or has the Frightened condition until the start of its next turn. Its Bite and Constrict deal an extra 9 (2d8) Psychic damage to a Frightened target.`],
    ],
  },
  'fecr-i-kazip': {
    bagisik: ['radiant'], direnc: ['psychic', 'cold'], durum: ['Blinded', 'Charmed', 'Exhaustion', 'Frightened'],
    saldiri: { Claw: { ek: { tur: 'radiant', yuz: 8, zarN: 2 }, rider: { grapple: { maxSize: 'L' } } } },
    fazlar: [{ gorsel: 'boss/fecr-i-kazip-2.webp', not: { tr: 'Tomurcuk açılır: fener söner, içindeki göz bakar.', en: 'The bud opens: the lantern goes dark and the eye within looks out.' } }],
    mek: (T) => ({ fener: { radiusFt: 60, save: 'wis', dc: T.dc } }),
    yetenek: (T) => ({ abilities: [{ id: 'false-dawn', en: 'False Dawn', tr: 'Yalancı Tan', cost: 'action', kind: 'save', faz: 2, recharge: 5, save: 'con', dc: T.dc, damage: '15d8', damageType: 'radiant', half: true,
      area: { shape: 'cone', sizeFt: 60, origin: 'self' }, yalnizDusman: true, conditions: ['Blinded'], hedefTurSonu: true }] }),
    efsanevi: [
      { id: 'claw', tr: 'Pençe', en: 'Claw', kind: 'strike', attack: 'Claw' },
      { id: 'creep', tr: 'Sokuluş', en: 'Creep', kind: 'strike', attack: 'Claw', halfMove: true },
      { id: 'bite', tr: 'Isırık', en: 'Bite', kind: 'strike', attack: 'Bite' },
    ],
    calisan: (T) => [
      ['action', 'False Dawn (Recharge 5–6)', `Yalnız ikinci biçimde. 60 ft konideki her düşman CON kurtarma zarı atar (DC ${T.dc}); kaybeden 15d8 ışıltı hasarı alır ve bir sonraki turunun sonuna dek Blinded olur, başaran yarı hasar alır.`,
        `Second form only. Each foe in a 60-foot Cone makes a DC ${T.dc} Constitution saving throw, taking 67 (15d8) Radiant damage and having the Blinded condition until the end of its next turn on a failure, or half as much damage on a success.`],
      ['legendary', 'Creep', 'Hızının yarısı kadar ilerler ve bir Pençe saldırısı yapar.', 'It moves up to half its Speed and makes one Claw attack.']],
    calisanEk: (T) => [
      ['trait', 'Lantern Light', `İlk biçimde: 60 ft içinde onu gören her düşman turunun başında WIS kurtarma zarı atar (DC ${T.dc}); kaybeden hızının yettiği kadar ona doğru yürür, sonra turuna devam eder. Lavdan, tuzaktan, başka tehlikeli zeminden ya da uçurum kenarından geçmez. Onu görmeyen ve tam siperdeki etkilenmez.`,
        `In its first form, each foe within 60 feet that can see it makes a DC ${T.dc} Wisdom saving throw at the start of its turn; on a failure, it walks toward the False Dawn as far as its Speed allows, then continues its turn. It doesn’t cross lava, traps, other hazardous ground or a cliff edge. A creature that can’t see it or has Total Cover is unaffected.`],
      ['trait', 'The Bud Opens', 'Canı ilk kez yarıya inince tomurcuk açılır: fener ışığı biter, Yalancı Tan’ı kullanabilir.', 'The first time it is reduced to half its Hit Points, the bud opens: Lantern Light ends and it can use False Dawn.'],
    ],
  },
  'hiclik-billuru': {
    bagisik: [...CONSTRUCT.bagisik], direnc: ['force'], durum: [...CONSTRUCT.durum, 'Prone'], iz: ['Trait: Magic Resistance', 'Hover'],
    saldiri: { 'Shard Slam': { ek: { tur: 'force', yuz: 8, zarN: 2 } } },
    faz2: { surum: 232, ac: -3, not: { tr: 'Kabuğu kırılır: AC 3 düşer, turda bir saldırı fazla yapar.', en: 'Its shell breaks: its AC drops by 3, and it makes one more attack each turn.' } },
    guc: { auralar: [{ id: 'null-field', name: 'Hiçlik Alanı', radiusFt: 30, filter: 'enemies', trigger: 'passive', effect: { kind: 'noReactions' } }], faz2: { tekrar: { 'Shard Slam': 4 } } },
    tepki: (T) => [{ id: 'hiclik-billuru:counterspell', name: 'Counterspell', status: 'ok', kind: 'counterspell', save: 'con', dc: T.dc, rangeFt: 60 }],
    efsanevi: [
      { id: 'shard-slam', tr: 'Billur Darbesi', en: 'Shard Slam', kind: 'strike', attack: 'Shard Slam' },
      { id: 'drift', tr: 'Süzülüş', en: 'Drift', kind: 'strike', attack: 'Shard Slam', halfMove: true },
      { id: 'force-ray', tr: 'Kuvvet Işını', en: 'Force Ray', kind: 'strike', attack: 'Force Ray' },
    ],
    calisan: (T) => [SUZULUR,
      ['trait', 'Magic Resistance', 'Büyülere ve büyülü etkilere karşı kurtarma zarları avantajlıdır.', 'It has Advantage on saving throws against spells and other magical effects.'],
      ['reaction', 'Counterspell', `60 ft içinde büyü yapan bir düşman CON kurtarma zarı atar (DC ${T.dc}); kaybedenin büyüsü boşa gider.`, `A foe casting a spell within 60 feet makes a DC ${T.dc} Constitution saving throw; on a failure, the spell dissipates with no effect.`],
      ['legendary', 'Drift', 'Hızının yarısı kadar ilerler ve bir Billur Darbesi saldırısı yapar.', 'It moves up to half its Speed and makes one Shard Slam attack.']],
    calisanEk: [
      ['trait', 'Null Field', '30 ft içindeki düşmanlar tepki kullanamaz.', 'Foes within 30 feet can’t take Reactions.'],
      ['trait', 'Broken Shell', 'Canı ilk kez yarıya inince kabuğu kırılır: AC’si 3 düşer ve Multiattack’ında bir saldırı fazla yapar.', 'The first time it is reduced to half its Hit Points, its shell breaks: its AC drops by 3, and its Multiattack gains one more attack.'],
    ],
  },
  'kefen-kurdu': {
    ...KEFEN_SURU,
    saldiri: { Bites: { ek: { tur: 'necrotic', yuz: 6, zarN: 2 }, rider: { grapple: { maxSize: 'L' }, yerine: { when: 'selfBloodied', dice: '3d8+7', type: 'piercing' } } } },
    faz2: { surum: 232, not: { tr: 'Ayrılma: yanında iki Kefen Sürüsü belirir.', en: 'Scatter: two Shroudworm Swarms break away beside it.' } },
    guc: (T) => ({ auralar: [{ id: 'grave-stench', name: 'Mezar Kokusu', radiusFt: 10, filter: 'enemies', trigger: 'turnStart', save: { ability: 'con', dc: T.dc }, cesaret: 0,
      effect: { kind: 'effect', rounds: 1, effect: { name: 'Mezar Kokusu', grants: ['Poisoned'], icon: '☠' } } }], faz2: { cagir: { 'kefen-surusu': 2 }, dagilir: true } }),
    yetenek: (T) => ({
      abilities: [{ id: 'swallow', en: 'Engulf', tr: 'Yutma', cost: 'bonus', kind: 'swallow', single: true, save: 'str', dc: T.dc, dice: '6d10', type: 'necrotic', escapeDamage: 40, escapeDc: T.dc, maxSize: 'L' }],
      passive: { swarm: true },
    }),
    efsanevi: [
      { id: 'shroud-pull', tr: 'Kefen Çekişi', en: 'Shroud Pull', kind: 'pull', save: 'str', dc: 21, rangeFt: 30, pullFt: 20, oncePerTurn: true },
      { id: 'bites', tr: 'Isırıklar', en: 'Bites', kind: 'strike', attack: 'Bites' },
      { id: 'crawl', tr: 'Kaynaşma', en: 'Crawl', kind: 'strike', attack: 'Bites', halfMove: true },
    ],
    calisan: (T) => [
      ['trait', 'Grave Stench', `10 ft içindeki her düşman turunun başında CON kurtarma zarı atar (DC ${T.dc}); kaybeden bir sonraki turunun başına dek Poisoned olur.`, `Each foe within 10 feet makes a DC ${T.dc} Constitution saving throw at the start of its turn or has the Poisoned condition until the start of its next turn.`],
      ['trait', 'Scatter', 'Canı ilk kez yarıya inince yanında iki Kefen Sürüsü belirir; sıraları onun ardındadır. Kefen Kurdu düşünce onlar da dağılır.', 'The first time it is reduced to half its Hit Points, two Shroudworm Swarms break away beside it and act right after it. When the Host falls, they disperse.'],
      ['bonus', 'Engulf', `Tuttuğu Large ya da küçük bir yaratık STR kurtarma zarı atar (DC ${T.dc}); kaybeden sürünün içine yutulur: Blinded ve Restrained olur, turlarının başında 6d10 nekrotik hasar alır. Aynı anda tek yaratık yutar; içeriden tek turda 40 hasar alırsa bırakır.`,
        `One Large or smaller creature it is grappling makes a DC ${T.dc} Strength saving throw or is engulfed: it has the Blinded and Restrained conditions and takes 33 (6d10) Necrotic damage at the start of its turns. The Host can hold one creature this way and releases it after taking 40 damage from inside in a single turn.`],
      ['legendary', 'Shroud Pull', `30 ft içinde, yanında olmayan bir düşman STR kurtarma zarı atar (DC ${T.dc}); kaybeden 20 ft ona doğru çekilir. Turda bir kez.`, `One foe within 30 feet that isn't next to it makes a DC ${T.dc} Strength saving throw or is pulled 20 feet toward it. Once per round.`],
      ['legendary', 'Crawl', 'Hızının yarısı kadar ilerler ve bir Isırıklar saldırısı yapar.', 'It moves up to half its Speed and makes one Bites attack.'],
    ],
  },
  'kefen-surusu': {
    ...KEFEN_SURU,
    yetenek: { passive: { swarm: true } },
    saldiri: { Bites: { ek: { tur: 'necrotic', yuz: 6, pay: 0.35 } } },
  },
  zulmet: {
    mek: { isiksiz: { sondurFt: 30 } },
    calisanEk: [['trait', 'Lightless', 'Karanlık altıgendeyken Blindsight ya da Truesight menzili ona yetmeyen yaratık onu hedef alamaz; turunun başında 30 ft içindeki büyülü ışıklar ve ışık etkileri söner.', 'While in a dark hex, it can\'t be targeted by a creature whose Blindsight or Truesight doesn\'t reach it; at the start of its turn, magical lights and light effects within 30 feet go out.']],
  },
};
/** Kılık satırı (False Appearance): savaşa gizlenmiş başlar. */
function kilik(T, tr, en) {
  return ['trait', 'False Appearance', `Savaşa gizlenmiş başlar (bulma DC ${T.dc}): hareket edene ya da saldırana dek ${tr} ayırt edilmez; bitişik düşman ya da Algı onu bulur.`,
    `It starts the battle hidden (DC ${T.dc} to find): until it moves or attacks it is indistinguishable from ${en}; an adjacent foe or a Perception check finds it.`];
}
// Lanetli Cellat ve Kadı: özel kuralları (Tur 7, 136+).
IMZA['cursed-executioner'].mek = { sakliBas: { ac: 15, hp: 40, dc: 15 } };
IMZA['cursed-executioner'].calisanEk = [['trait', 'Hidden Head', 'Tek başı haritanın uzak bir köşesinde saklıdır (AC 15, can 40, bulma DC 15); baş ayaktayken yığılan Cellat başın turunda yarı canla kalkar. Cellat yığılınca baş haykırır ve yeri açığa çıkar.',
  'Its single head hides in a far corner of the map (AC 15, 40 Hit Points, DC 15 to find); while the head stands, a fallen Executioner rises with half its Hit Points on the head\'s turn. When the Executioner falls, the head cries out and is revealed.']];
IMZA['cursed-judge'].mek = { ferman: { radiusFt: 60, dice: '4d10', type: 'psychic', sira: ['saldiri', 'buyu', 'hareket'] } };
IMZA['cursed-judge'].calisanEk = [['trait', 'Edict', 'Turunun başında sıradaki fermanı ilan eder (saldırı, büyü, yürüme yasağı, sırayla); 60 ft içindeki düşmanlardan yasağı çiğneyen bir kez 4d10 psişik hasar alır.',
  'At the start of its turn it proclaims the next edict (no attacks, no spells, no walking, in turn); a foe within 60 feet that breaks it takes 4d10 Psychic damage once.']];
for (const k of ['cursed-executioner', 'cursed-judge']) {
  IMZA[k].durum = uniq([...LANETLI_DURUM, 'Exhaustion', 'Poisoned']);
  delete IMZA[k].durumEk;
}
// BINEK-DENIZ-HAVA: Ak Kartal'ın dalışı: 20 ft düz uçuştan sonra Talons'a ek zar (var olan hücum kalıbı).
IMZA['white-eagle'] = { saldiri: { Talons: { rider: { charge: { feet: 20, zar: '1d8', tur: 'slashing' } } } } };
// Görev BIYOM-BINEK: lav canlıları ateşe bağışık (lav davranışı `data/biyom.json` `lav`).
IMZA['ember-axolotl'] = { bagisik: ['fire'], saldiri: { Bite: { ek: { tur: 'fire', zarN: 1, yuz: 6 } } } };
IMZA['swarm-of-cinder-piranhas'] = {
  bagisik: ['fire'], direnc: ['bludgeoning', 'piercing', 'slashing'],
  durum: ['Charmed', 'Frightened', 'Grappled', 'Paralyzed', 'Petrified', 'Prone', 'Restrained', 'Stunned'],
  yetenek: { passive: { swarm: true, yarali: true } },
  saldiri: { Bites: { ek: { tur: 'fire', zarN: 2, yuz: 6 }, rider: { yerine: { when: 'selfBloodied', dice: '1d4+3', type: 'piercing' } } } },
};
// Lav Ejderi: Mercan Ejderi'nin Water Jet'iyle aynı ölçüde ateş çizgisi ve binici bağı (`src/battle/katalog109Ozel.ts` `mountBondEvents`).
for (const [id, zarN, uzunluk] of [['lava-seadragon-young', 3, 30], ['lava-seadragon', 6, 60], ['lava-seadragon-elder', 10, 90]]) {
  IMZA[id] = {
    bagisik: ['fire'],
    yeni: [{ ad: 'Magma Jet', tr: 'Magma Püskürtme', kind: 'save', yetenek: 'dex', zarN, zar: 8, tur: 'fire', recharge: 5, alan: { shape: 'line', sizeFt: uzunluk, widthFt: 5, origin: 'self', targets: 'all' } }],
    guc: { ozel: { binekBag: { name: 'Magma Kabuğu', etki: { ac: 2, resist: ['fire'], icon: '🌋' }, binekEylemi: 'Magma Jet' } } },
    calisan: [
      ['trait', 'Magma Shell', 'Magma Kabuğu. Binicisi sırtındayken +2 AC ve ateş hasarına direnç kazanır; inince biter. Binicisi sırtındayken binicisinin turunda bonus eylemle Magma Jet kullanabilir; öbür saldırılarını yalnız binicisi yokken yapar.',
        'While a rider is on its back, the rider gains a +2 bonus to AC and has Resistance to Fire damage; this ends when the rider dismounts. While ridden, it can use its Magma Jet as a Bonus Action on its rider’s turn; it makes its other attacks only when it has no rider.'],
      ['action', 'Magma Jet (Recharge 5–6)', `Magma Püskürtme: ${uzunluk} ft uzunluğunda, 5 ft genişliğinde bir çizgideki herkes DEX kurtarma zarı atar; kaybeden ateş hasarı alır, başaran yarısını.`,
        `Each creature in a ${uzunluk}-foot-long, 5-foot-wide Line makes a Dexterity saving throw, taking Fire damage on a failure or half as much on a success.`],
    ],
  };
}
void D;
