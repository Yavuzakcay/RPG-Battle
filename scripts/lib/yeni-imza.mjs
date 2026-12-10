// Görev ANLATI-VE-MEKANIK: yeni yaratıkların imza özellikleri (TEK YER). `scripts/yeni-canavarlar.mjs` okur.
// Kaynak belge harita/belgeler/YENI-CANAVARLAR-TASARIM.md §4 (2. görev), rapor harita/belgeler/YENI-YARATIK-MEKANIK.md.
//
// Kural: imza saldırıları taban saldırının yerine geçer; tur hasarı eğride kalır.
//  - Taban saldırılara ek (`ek`): vuruş başına hasarın `pay` kadarı ikinci türde zar olur (toplam aynı).
//  - Recharge'lı kurtarma saldırısı (nefes, bakış, feryat): hasar ortalaması = eğrinin tur hasarı × `oran` (kontrol durumlu olanlar
//    daha düşük); Multiattack'ın yerine kullanılır, tur ortalaması eğride kalır.
//  - Menzilli tek saldırı (kütük, kaya, çapa): taban vuruş hasarı (Multiattack'a girmez, `repeat: 0`).
//  - Kurtarma DC'si `taban.dc`.
// Motor kodu değişmez: alanlar mevcut veri kancalarına yazılır (Monster kaydı, `riders`, `data/katalog-gucler.json` (109+),
// `data/canavar-yetenekleri.json`, `data/monster-reactions.json`, `data/efsanevi.json`). Karşılığı olmayan parça `planli`.
//
// Alanlar (hepsi isteğe bağlı):
//   direnc / bagisik / zayif: hasar türleri.   durum: durum bağışıklıkları.   duyu: { blindsight, tremorsense } (ft).
//   iz: ek `unsupported` iz satırları ('Trait: Magic Resistance' …).   pack: Pack Tactics.   stat: { acEk, hpCarpan }.
//   saldiri: taban saldırı adı → { tur (hasar türü), ek: { tur, pay, yuz }, rider (attack-riders biçimi), a2 (A2 biçimi; 109+ `ekler`),
//            erisim }.
//   yeni: yeni saldırılar: { ad, tr, kind: 'save' | 'menzil', ... } (aşağıdaki `kurtarma` ve `menzilli` biçimi).
//   yetenek: canavar-yetenekleri kaydı { abilities, passive }.   guc: katalog-gucler kaydı (K109Monster).   tepki: monster-reactions listesi.
//   faz2: Faz2Block.   efsanevi: efsanevi eylemler (varsayılan ana saldırı eyleminin yerine).
//   calisan: Dungeondex'e ek özellik satırları [tur, ad, tr, en].   planli: [[ad, tr, en, neden]] (Dungeondex'te "(planlı)").

const D = (x) => x; // okunabilirlik

/** Ortak bağışıklık setleri. */
const CONSTRUCT = { bagisik: ['poison', 'psychic'], durum: ['Charmed', 'Exhaustion', 'Frightened', 'Paralyzed', 'Petrified', 'Poisoned'] };
const UNDEAD = { bagisik: ['poison'], durum: ['Exhaustion', 'Poisoned'] };
const LANETLI_DURUM = ['Charmed'];
const uniq = (a) => [...new Set(a)];

export const IMZA = {
  // ------------------------------------------------------------------ 1. madde (kullanıcı tablosu)
  scarecrow: {
    zayif: ['fire'], bagisik: ['poison'], durum: ['Charmed', 'Frightened', 'Poisoned', 'Exhaustion'],
    yetenek: (T) => ({ abilities: [{ id: 'terrifying-glare', en: 'Terrifying Glare', tr: 'Korkutan Bakış', cost: 'action', kind: 'save', save: 'wis', dc: T.dc, rangeFt: 30, conditions: ['Frightened'], noHalf: true }] }),
    calisan: [['action', 'Terrifying Glare', 'Gördüğü 30 ft içindeki bir yaratık WIS kurtarma zarı atar; kaybeden bir sonraki turunun sonuna dek Frightened olur.',
      'One creature it can see within 30 feet makes a Wisdom saving throw. On a failure, it has the Frightened condition until the end of its next turn.']],
    planli: [['False Appearance', 'Hareketsizken sıradan bir korkuluktan ayırt edilmez.', 'While motionless, it is indistinguishable from an ordinary scarecrow.',
      'Kılık: jeton fark edilene dek başka görselle gösterilemiyor (D15)']],
  },
  yeti: {
    bagisik: ['cold'], zayif: ['fire'],
    yeni: [{ ad: 'Chilling Gaze', tr: 'Dondurucu Bakış', kind: 'save', yetenek: 'con', oran: 0.6, zar: 8, tur: 'cold', recharge: 6,
      alan: { shape: 'cone', sizeFt: 30, origin: 'self', targets: 'enemies' },
      kosul: [{ condition: 'Paralyzed', end: 'turnEnd', rounds: 1, saveEnds: true, maxRounds: 1 }], half: false }],
    calisan: [['action', 'Chilling Gaze (Recharge 6)', '30 ft konideki düşmanlar CON kurtarma zarı atar; kaybeden soğuk hasar alır ve Paralyzed olur, tur sonunda yeniden kurtarma zarı atar.',
      'Each foe in a 30-foot Cone makes a Constitution saving throw. On a failure, it takes Cold damage and has the Paralyzed condition, repeating the save at the end of its turn.']],
    planli: [['Snow Camouflage', 'Karda Gizlen kontrollerinde avantajlıdır.', 'It has Advantage on Stealth checks made to hide in snow.',
      'Zemine bağlı Gizlen avantajı için canavar verisinde alan yok (küçük kod)']],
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
    planli: [['False Appearance', 'Hareketsizken kemik yığınından ayırt edilmez.', 'While motionless, it is indistinguishable from a pile of bones.', 'Kılık (D15)']],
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
    saldiri: { Stocks: { rider: { charge: { feet: 20, extraFrac: 0.3, prone: true, save: 'str' } } } },
    calisan: [['trait', 'Battering Ram', 'En az 20 ft düz koşup Boyunduruk ile vurursa ek hasar verir; hedef STR kurtarma zarında kaybederse Prone olur.',
      'If it moves at least 20 feet straight toward a target and hits with its Stocks, it deals extra damage and the target must succeed on a Strength saving throw or have the Prone condition.'],
      ['trait', 'Blind Helm', '30 ft Blindsight; Blinded durumuna bağışıktır.', 'Blindsight 30 ft; immune to the Blinded condition.']],
    planli: [['Battering Ram: Push', 'Hücumda hedefi 10 ft iter.', 'The charge pushes the target 10 feet.', 'Hücum ekinde itme alanı yok (küçük kod)'],
      ['Bound Weapon', 'Silahı elinden düşürülemez.', 'Its weapon can\'t be disarmed.', 'Canavarda silah düşürme bağışıklığı alanı yok (küçük kod)']],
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
      ['legendary', 'Lesser Wail', '30 ft içindeki tek hedef WIS kurtarma zarı atar; kaybeden 3d8 psişik hasar alır ve Frightened olur.', 'One target within 30 feet makes a Wisdom saving throw, taking 3d8 Psychic damage and gaining the Frightened condition on a failure.']],
  },
  'cursed-oathbreaker': {
    durum: uniq(['Frightened', 'Poisoned', 'Exhaustion', ...LANETLI_DURUM]), ...{ bagisik: ['poison'] },
    saldiri: { Longsword: { ek: { tur: 'necrotic', pay: 0.3, yuz: 8 }, rider: { charge: { feet: 20, extraFrac: 0.3, prone: true, save: 'str' } } } },
    yetenek: (T) => ({ passive: { auras: [{ name: 'Aura of Dread', radiusFt: 10, save: 'wis', dc: T.dc, conditions: ['Frightened'], on: ['start'], targets: 'enemies' }] } }),
    calisan: [['trait', 'Trampling Charge', 'En az 20 ft düz koşup Uzun Kılıç ile vurursa ek hasar verir; hedef STR kurtarma zarında kaybederse Prone olur.',
      'If it moves at least 20 feet straight toward a target and hits with its Longsword, it deals extra damage and the target must succeed on a Strength saving throw or have the Prone condition.'],
      ['trait', 'Aura of Dread', '10 ft içinde turuna başlayan düşman WIS kurtarma zarı atar; kaybeden Frightened olur.', 'A foe that starts its turn within 10 feet makes a Wisdom saving throw or has the Frightened condition.']],
    planli: [['Hooves on the Fallen', 'Prone hedefe toynak saldırısı ek hasar verir.', 'Its Hooves deal extra damage to a Prone target.', 'Saldırı ekinde "hedef Prone" koşulu yok (küçük kod); toynak Multiattack\'ta sıradan saldırı']],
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
    guc: (T) => ({ auralar: [{ id: 'nisyan-song', name: 'Song of Oblivion', radiusFt: 60, filter: 'enemies', trigger: 'turnStart', save: { ability: 'wis', dc: T.dc },
      cesaret: 0, effect: { kind: 'effect', rounds: 1, effect: { name: 'Nisyan', icon: '🎵', charm: true, attackDisVs: '$owner', attackedAdvBy: '$owner' } } }] }),
    tepki: (T) => [{ id: 'koro-yi-nisyan:burning-note', name: 'Burning Note', status: 'ok', kind: 'rebuke', dc: T.dc, save: 'dex', rangeFt: 60, note: 'Hasar alınca hasar verene DEX save, 2d10 Fire (Hellish Rebuke kalıbı)' }],
    calisan: [['trait', 'Song of Oblivion', '60 ft içinde turuna başlayan düşman WIS kurtarma zarı atar; kaybeden bir sonraki turunun başına dek Koro\'yu hedef alamaz, ona saldırıları dezavantajlı, onun saldırıları ona avantajlıdır.',
      'A foe that starts its turn within 60 feet makes a Wisdom saving throw. On a failure, until the start of its next turn it can\'t target the Choir, has Disadvantage on attacks against it, and the Choir has Advantage on attacks against it.'],
      ['reaction', 'Burning Note', 'Hasar alınca hasar veren DEX kurtarma zarı atar; kaybeden 2d10 ateş hasarı alır, başaran yarısını.', 'When it takes damage, the attacker makes a Dexterity saving throw, taking 2d10 Fire damage on a failure or half as much on a success.'],
      ['action', 'Frost Breath (Recharge 5–6)', '30 ft konideki yaratıklar CON kurtarma zarı atar; kaybeden soğuk hasar alır, başaran yarısını.', 'Each creature in a 30-foot Cone makes a Constitution saving throw, taking Cold damage on a failure or half as much on a success.']],
    planli: [['Deaf to the Song', 'Kulağı duymayan (Deafened) Nisyan\'dan etkilenmez.', 'A creature that can\'t hear is unaffected by the song.', 'Aura etkisinde "duyma" koşulu yok (KANCA-122 duyma)'],
      ['Nine Voices', 'Şarkının DC\'si dokuz kademede yükselir.', 'The song\'s DC climbs in nine steps.', 'KANCA-122 dcKademe'],
      ['Relentless', '0 HP\'ye ilk düşüşünde 1 HP ile kalır.', 'The first time it drops to 0 Hit Points, it drops to 1 instead.', 'KANCA-122 ozel.relentless']],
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
    planli: [['Bükrek Coils', 'İki kıvrım haritada ayrı hedeftir, başla ortak can havuzunu paylaşır ve kuyruk darbesi atar.', 'Two coils are separate targets on the map, share a Hit Point pool with the head, and make tail strikes.',
      'Savaş başında ortak can havuzuyla ek gövde kurma yok (hpPool yalnız Game Master komutu; küçük kod)']],
  },

  // ------------------------------------------------------------------ yeni sekiz (Claude önerisi; kullanıcı onayı 2026-12-05)
  'lake-horse': {
    direnc: ['cold'],
    saldiri: { Bite: { rider: { grapple: {} } } },
    calisan: [['trait', 'Adhesive Hide', 'Isırık isabeti hedefi yakalar (kaçış DC\'li).', 'A Bite hit grapples the target (escape DC).']],
    planli: [['False Appearance', 'Hareketsizken sıradan bir attan ayırt edilmez (Riding Horse görünümü).', 'While motionless, it is indistinguishable from an ordinary horse.', 'Kılık (D15)'],
      ['Adhesive Hide: Touch', 'Ona yakın dövüşle dokunan da yapışır.', 'A creature that touches it with a melee attack also sticks to it.', 'Yakın dövüşle vurana durum veren pasif yok (küçük kod)'],
      ['Drag Under', 'Yapıştırdığını derin suya sürükler.', 'It drags a stuck creature into deep water.', 'YZ davranışı (D9/D13)'],
      ['Lure', 'Binen inemez, at suya yürür.', 'A rider can\'t dismount, and the horse walks into the water.', 'Düşman bineğe binme yok (D13)']],
  },
  'mire-catfish': {
    bagisik: ['lightning'],
    saldiri: { Bite: { rider: { grapple: { maxSize: 'M' } }, a2: { swallow: { diceFrac: 0.4, type: 'acid', escapeDamage: 30, maxSize: 'M', grappledOnly: true }, tur: 'yutma' } } },
    yeni: [{ ad: 'Shock', tr: 'Çarpma', kind: 'save', yetenek: 'con', oran: 0.9, zar: 10, tur: 'lightning', recharge: 5,
      alan: { shape: 'emanation', sizeFt: 20, origin: 'self', targets: 'all' }, a2: { effect: { name: 'Çarpma', noReactions: true, sure: 'sourceTurnStart' }, tur: 'etki' } }],
    calisan: [['trait', 'Swallow', 'Isırık isabeti Medium ya da küçük hedefi yakalar; yakaladığına ikinci isabette yutar.', 'A Bite hit grapples a Medium or smaller target; a second hit swallows it.'],
      ['action', 'Shock (Recharge 5–6)', '20 ft içindeki yaratıklar CON kurtarma zarı atar; kaybeden yıldırım hasarı alır ve bir sonraki turunun başına dek tepki kullanamaz. Sudaki yıldırım kuralı aynen işler.',
        'Each creature within 20 feet makes a Constitution saving throw, taking Lightning damage and losing its Reaction until the start of the catfish\'s next turn on a failure. Lightning in water spreads as usual.']],
    planli: [['Mud Camouflage', 'Çamurda ve suda Gizlen kontrollerinde avantajlıdır.', 'Advantage on Stealth checks in mud and water.', 'Zemine bağlı Gizlen avantajı yok (küçük kod)']],
  },
  'leech-mother': {
    zayif: ['fire'], direnc: ['bludgeoning'],
    saldiri: { Bite: { rider: { grapple: {} } } },
    yetenek: (T) => ({ abilities: [{ id: 'release-brood', en: 'Release the Brood', tr: 'Yavruları Sal', cost: 'action', kind: 'summon', recharge: 5, monster: 'swarm-of-insects', count: 2, adjacent: true }],
      passive: { ownerTurn: [{ when: 'start', grappled: true, dice: `${Math.max(2, Math.round(T.tur * 0.2 / 3.5))}d6`, type: 'necrotic', name: 'Kan Emme' }] } }),
    calisan: [['trait', 'Latch', 'Isırık isabeti hedefi yakalar; yakaladığı her yaratık Sülük Anası\'nın tur başında nekrotik hasar alır.', 'A Bite hit grapples the target; each creature it grapples takes Necrotic damage at the start of its turn.'],
      ['action', 'Release the Brood (Recharge 5–6)', 'Yanına iki Swarm of Insects (sülük sürüsü) salar.', 'It releases two Swarms of Insects (leech swarms) beside it.']],
    planli: [['Blood Drain', 'Kan emerken verdiği hasarın yarısı kadar iyileşir.', 'It regains Hit Points equal to half the damage it drains.', 'KANCA-122 canCal']],
  },
  'drowned-crew': {
    ...UNDEAD,
    saldiri: { Hook: { erisim: 15, a2: { push: { mode: 'pull', ft: 10 }, tur: 'cekme' } } },
    calisan: [['trait', 'Hook Chain', 'Kanca 15 ft erişir; isabet eden hedefi 10 ft kendine çeker.', 'Its Hook reaches 15 feet and pulls a hit target 10 feet toward it.']],
    planli: [['Company', 'Birden çok askerden oluşan tek savaşçı; can yarıya inince yarım tayfaya düşer.', 'One combatant made of many sailors; at half Hit Points it becomes a half crew.', 'Bölük kuralı (D8)']],
  },
  hullworm: {
    stat: { acEk: 2, hpCarpan: 0.9 },
    guc: { kusatma: true },
    yeni: [{ ad: 'Beam Sweep', tr: 'Kiriş Savurma', kind: 'save', yetenek: 'dex', oran: 1, zar: 10, tur: 'bludgeoning', recharge: 5,
      alan: { shape: 'line', sizeFt: 15, widthFt: 5, origin: 'self', targets: 'all' } }],
    calisan: [['trait', 'Siege Monster', 'Nesnelere ve yapılara çift hasar verir.', 'It deals double damage to objects and structures.'],
      ['trait', 'Beam Armor', 'Taşıdığı kiriş zırh olur: AC eğrinin 2 üstünde, canı biraz altında.', 'The beam it carries serves as armor: AC 2 above the curve, Hit Points a little below.'],
      ['action', 'Beam Sweep (Recharge 5–6)', '15 ft çizgideki yaratıklar DEX kurtarma zarı atar; kaybeden ezici hasar alır, başaran yarısını.', 'Each creature in a 15-foot Line makes a Dexterity saving throw, taking Bludgeoning damage on a failure or half as much on a success.']],
    planli: [['Deck Breaker', 'Güvertenin altından çıkar, geçtiği tahtayı çürütür.', 'It bursts from under the deck and rots the planks it passes.', 'D14']],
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
    planli: [['Forest Only', 'Bonus eylemle gizlenme yalnız ormanlık zeminde.', 'Bonus-action Hide only on forested ground.', 'Zemin koşullu bonus eylem yok; her zeminde gizlenir (yaklaşık)']],
  },

  // ------------------------------------------------------------------ özel kuralı planlı olanlar (taban + yalnız veri parçaları)
  'orc-hornblower': { planli: [['War Horn', 'Ayakta ve alarmdayken her birkaç turda ork takviyesi çağırır, ölünce durur.', 'While standing and alarmed, it calls orc reinforcements every few rounds; stops when it dies.', 'D10']] },
  snatcher: {
    saldiri: { Club: { rider: { grapple: { maxSize: 'M' } } } }, yetenek: { passive: { abduct: true } },
    calisan: [['trait', 'Abduct', 'Sopa isabeti Medium ya da küçük hedefi yakalar; yakaladığını yavaşlamadan taşır.', 'A Club hit grapples a Medium or smaller target, and it moves a grappled creature without slowing.']],
    planli: [['Kidnap', 'Masumu çıkış altıgenine taşır; ulaşırsa koruma hedefi başarısız olur.', 'It carries an innocent to an exit hex; if it reaches it, the protect goal fails.', 'D11 (YZ ve hedef bağlantısı)']],
  },
  'ice-lurker': { planli: [['Under the Ice', 'İnce buzun altında gizli bekler, üstüne basılınca buzu kırıp çıkar ve avını suya çeker.', 'It waits hidden under thin ice, bursts out when stepped on, and drags prey under.', 'D9']] },
  nazire: { planli: [['Mirror Copy', 'Savaş başında bir parti üyesinin kâğıdını kopyalar.', 'At the start of combat it copies a party member\'s character sheet.', 'D2']] },
  'mora-company': { planli: [['Company', 'Birden çok askerden oluşan tek savaşçı; can yarıya inince yarım bölüğe düşer.', 'One combatant made of many soldiers; at half Hit Points it becomes a half company.', 'D8']] },
  'yar-i-kadim': { planli: [['Old Friend', 'Parti tarafında başlar, sonra taraf değiştirir.', 'It starts on the party\'s side, then turns.', 'D3']] },
  'han-i-yagma': { planli: [['Living Inn', 'Mekânın kendisidir: kapılar kilitlenir, mobilyalar saldırır, can yalnız ocakta.', 'It is the place itself: doors lock, furniture attacks, and only the hearth can be hurt.', 'D5']] },
  'taht-i-yagma': { planli: [['Living Throne', 'Mekânın kendisidir: kapılar kilitlenir, mobilyalar saldırır, can yalnız tahtta.', 'It is the place itself: doors lock, furniture attacks, and only the throne can be hurt.', 'D5']] },
  efsunbaga: { planli: [['Spell Eater', '30 ft içinde yapılan büyüden geçici can ve güç kazanır.', 'It gains Temporary Hit Points and power from spells cast within 30 feet.', 'D4']] },
  zulmet: { planli: [['Lightless', 'Karanlıkta hedef alınamaz, ışıkları söndürür.', 'It can\'t be targeted in darkness and snuffs out lights.', 'D6']] },
};
// Lanetli Cellat ve Kadı: özel kuralları planlı.
IMZA['cursed-executioner'].planli = [['Hidden Head', 'Tek başı idam meydanında saklıdır (AC 15, can 40, bulma DC 15); baş durdukça Cellat ölmez.', 'Its single head is hidden at the execution square (AC 15, 40 Hit Points, DC 15 to find); while the head lasts, it can\'t die.', 'D7']];
IMZA['cursed-judge'].planli = [['Edict', 'Her tur bir ferman ilan eder; çiğneyen psişik hasar alır.', 'Each round it proclaims an edict; breakers take Psychic damage.', 'D1']];
for (const k of ['cursed-executioner', 'cursed-judge']) {
  IMZA[k].durum = uniq([...LANETLI_DURUM, 'Exhaustion', 'Poisoned']);
  delete IMZA[k].durumEk;
}
void D;
