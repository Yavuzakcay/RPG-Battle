/**
 * Görev ANLATI-VE-MEKANIK 6: yeni yaratıkların ve füzyonların anlatı metinleri (TR/EN, özgün; Dungeondex kartının açıklaması).
 * Bilgiler kullanıcının (görev metni); süsleme bizim. Tek kaynak: `scripts/yeni-canavarlar.mjs` → `data/canavarlar-yeni.json` `anlati`,
 * `scripts/fuzyon-canavarlar.ts` → `data/canavarlar-fuzyon.json` `anlati`.
 */

/** Ortak Mora işareti cümlesi (lanetliler). */
const MORA_TR = 'Üstünde Mora\'nın işareti taşınır: mor bir ışık, yazılı bir bez ve pirinç bir sarkaç.';
const MORA_EN = 'It bears Mora\'s mark: a violet light, a written cloth and a brass pendulum.';

export const ANLATI = {
  scarecrow: {
    tr: 'Tarla kenarında kollarını açmış bekleyen bir korkuluk. Kimse ona bakmadığında başı döner; yolcu yaklaşınca saman göğsünün altında bir şey kıpırdar.',
    en: 'A scarecrow waiting at the edge of a field with its arms spread wide. When no one is looking its head turns, and when a traveler comes close, something stirs beneath its straw chest.',
  },
  'orc-hornblower': {
    tr: 'Ork kampının borusunu taşıyan savaşçı. Borusu öttükçe çadırlardan yeni ork sürüleri çıkar; onu susturmayan kampı hiç boşaltamaz.',
    en: 'The warrior who carries the orc camp\'s horn. Each time the horn sounds, fresh bands of orcs pour from the tents; whoever fails to silence it never empties the camp.',
  },
  snatcher: {
    tr: 'Yol kesip insan kaçıran haydut. Kurbanını bir çuval gibi omzuna atar ve kimse arkasından yetişemeden ormana karışır.',
    en: 'A highwayman who ambushes roads and carries people away. It throws its victim over a shoulder like a sack and vanishes into the woods before anyone can catch up.',
  },
  yeti: {
    tr: 'Buzulların beyaz postlu dev avcısı. Bakışı kanı dondurur; donup kalanı sakin sakin sırtına alıp mağarasına götürür.',
    en: 'A huge white-furred hunter of the glaciers. Its gaze freezes the blood, and it calmly carries whoever stands frozen back to its cave.',
  },
  'quill-pard': {
    tr: 'Sırtı ok gibi dikenlerle kaplı bir dağ kaplanı. Sürüyle avlanır; dikenlerini savurduğunda kaya yamacı ok yağmuruna döner.',
    en: 'A mountain tiger whose back bristles with arrow-like quills. It hunts in packs, and when it flings its quills the rocky slope becomes a rain of arrows.',
  },
  'lake-horse': {
    tr: 'Göl kıyısında duran uysal, eyersiz bir at. Sırtına binen bir daha inemez; at hiç acele etmeden suya yürür ve gölün dibine iner.',
    en: 'A gentle, saddleless horse standing on the lakeshore. Whoever climbs onto its back can never get down again; the horse walks unhurried into the water and down to the bottom of the lake.',
  },
  'bone-serpent': {
    tr: 'Mezar dehlizlerinde kıvrılan, kemikten örülmüş bir yılan. Duvardaki kemik yığınlarından ayırt edilmez; ancak ısırdığında fark edilir.',
    en: 'A serpent woven of bones, coiling through the burial tunnels. It cannot be told apart from the bone heaps along the walls until it bites.',
  },
  'bukrek-yavrusu': {
    tr: 'Çölün altındaki dev solucanın yavrusu; başı henüz açmamıştır. Kumun altında titreşimi dinler ve üstünde duranı aşağıdan kavrar.',
    en: 'A hatchling of the giant worm beneath the desert; its head has not yet opened. It listens for tremors under the sand and seizes whoever stands above from below.',
  },
  'ice-lurker': {
    tr: 'Donmuş göllerin altında bekleyen yaratık. Buzun üstünde yürüyenin gölgesini izler; buz çatladığında kurbanı karanlık suya çeker.',
    en: 'A creature waiting beneath frozen lakes. It follows the shadows of those who walk on the ice, and when the ice cracks it drags its prey into the dark water.',
  },
  'ash-reptile': {
    tr: 'Lav kenarlarında sürüyle dolaşan kül rengi sürüngen. Ağzında kor taşır; tehdit edildiğinde kızgın kül püskürtür.',
    en: 'An ash-grey reptile that roams the lava\'s edge in packs. It carries embers in its mouth and spits scorching ash when threatened.',
  },
  nazire: {
    tr: 'Karşısındakini taklit eden yaratık. Yüzünü, sesini, hatta dövüş biçimini kopyalar; savaşın sonunda hangisinin asıl olduğunu kestirmek güçleşir.',
    en: 'A creature that imitates whoever stands before it. It copies the face, the voice, even the fighting style; by the end of a fight it is hard to tell which one is real.',
  },
  'mora-company': {
    tr: 'Mora\'nın şehirlerdeki askerleri: mor kuşaklı, yüzleri kapalı miğferli bir bölük. Tek bir beden gibi yürürler ve kalkanlarını aynı anda kaldırırlar.',
    en: 'Mora\'s soldiers in the cities: a company with violet sashes and closed-faced helmets. They march as a single body and raise their shields at the same moment.',
  },
  'moss-giant': {
    tr: 'Bataklıkta yarı gömülü uyuyan, sırtını yosun kaplamış bir dev. Uyandığında çamurdan bir tepe ayağa kalkmış gibi görünür.',
    en: 'A giant half-buried and asleep in the swamp, its back overgrown with moss. When it wakes, it looks as if a hill of mud has risen to its feet.',
  },
  'yar-i-kadim': {
    tr: 'Herkesin tanıdığını sandığı yolcu. Kamp ateşine oturur, eski bir dost gibi konuşur; ne zaman tanıştığınızı kimse hatırlamaz.',
    en: 'A traveler everyone believes they already know. It sits by the campfire and talks like an old friend, yet no one remembers when you first met.',
  },
  'han-i-yagma': {
    tr: 'Yol kenarında sıcak ışıklı, davetkâr bir han. İçine gireni bırakmaz: kapılar kilitlenir, duvarlar daralır ve han kendi misafirini yer.',
    en: 'A warm-lit, inviting inn by the roadside. It does not let its guests leave: the doors lock, the walls close in, and the inn devours those who stay.',
  },
  'drowned-crew': {
    tr: 'Batan bir geminin tayfası. Fenerleri hâlâ yanar; kıyıya sisle birlikte çıkarlar ve kancalarıyla yeni tayfa toplarlar.',
    en: 'The crew of a sunken ship. Their lanterns still burn; they come ashore with the fog and gather new hands with their hooks.',
  },
  'bone-keeper': {
    tr: 'Ormanın kemik açıklığını bekleyen dev iskelet. Açıklıkta kemikleri dağınık yatanlar onun nöbetinden geçemeyenlerdir.',
    en: 'A giant skeleton guarding the forest\'s clearing of bones. The scattered bones in the clearing belong to those who could not get past its watch.',
  },
  'statue-golem': {
    tr: 'Çöl harabelerinde zincirlere vurulmuş dev bir heykel. Zincirlerini savurarak çevresini temizler; zincirleri koptuğunda daha da hızlanır.',
    en: 'A colossal statue bound in chains among the desert ruins. It sweeps its surroundings with its chains, and once they break it only moves faster.',
  },
  'mire-catfish': {
    tr: 'Bataklığın dibinde çamura gömülü yatan dev yayın. Sırtında saz biter, küçük bir ada sanılır. Çarptığında bütün su titrer.',
    en: 'A giant catfish lying buried in mud at the bottom of the swamp. Reeds grow on its back and it is mistaken for a small island. When it strikes, all the water trembles.',
  },
  'cursed-gladiator': {
    tr: `Dağ eteklerindeki arenada dövüşen, Mora'nın cezalandırdığı bir gladyatör; arena gizli bir zindanın üstüne kuruludur. Seyirci gitmiş olsa da dövüş bitmez. ${MORA_TR}`,
    en: `A gladiator punished by Mora, fighting in the arena on the mountain foothills, built over a hidden dungeon. The crowd is long gone, yet the fight never ends. ${MORA_EN}`,
  },
  'cursed-king': {
    tr: `Eskiden Mora'nın düşmanı olan bir soylu ya da kral. Şimdi çölün altındaki kütüphanede tahtına bağlı bekler ve feryadıyla davetsiz okuyucuları kovar. ${MORA_TR}`,
    en: `A noble or king who was once Mora's enemy. Now it waits bound to its throne in the library beneath the desert, driving off uninvited readers with its wail. ${MORA_EN}`,
  },
  zulmet: {
    tr: 'Işığı söndüren karanlık. Yaklaştıkça meşaleler kısılır, büyülü ışıklar titrer; tam karanlıkta onu hiçbir göz bulamaz.',
    en: 'A darkness that snuffs out light. As it draws near, torches dim and magical lights flicker; in total darkness no eye can find it.',
  },
  hullworm: {
    tr: 'Batık gemilerin omurgasında yaşayan dev kurt. Taşıdığı kiriş en son yediği gemiden kalmadır ve onu silah gibi savurur.',
    en: 'A giant worm living in the keels of sunken ships. The beam it carries is left over from the last ship it ate, and it swings it like a weapon.',
  },
  'cursed-oathbreaker': {
    tr: `Yeminini bozmuş bir paladin; Mora'nın cezasıyla atıyla tek beden olmuştur. Yolların üstünde dörtnala gelir ve durmaz. ${MORA_TR}`,
    en: `A paladin who broke its oath; by Mora's punishment it has become one body with its horse. It comes galloping down the roads and does not stop. ${MORA_EN}`,
  },
  'taht-i-yagma': {
    tr: 'Taht salonunun başköşesindeki boş taht. Salona gireni bırakmaz; oturanı da oturmayanı da kendine çeker.',
    en: 'The empty throne at the head of the throne room. It does not let anyone who enters the hall leave; it draws in those who sit and those who do not alike.',
  },
  'leech-mother': {
    tr: 'Bataklığın sülüklerinin anası. Yavrularını sırtındaki kesede taşır, kavradığı avın kanını emerken onları da salar.',
    en: 'The mother of the swamp\'s leeches. It carries its brood in a pouch on its back and lets them loose while it drains the blood of whatever it grips.',
  },
  'cursed-executioner': {
    tr: `İdam festivalinde infazı yapan cellat. Kendi başı yoktur; başı idam meydanında bir yerde saklıdır ve o durdukça Cellat ölmez. ${MORA_TR}`,
    en: `The executioner who carries out the sentence at the execution festival. It has no head of its own; its head is hidden somewhere in the execution square, and while it remains the Executioner cannot die. ${MORA_EN}`,
  },
  efsunbaga: {
    tr: 'Büyüyü yiyen dev kurbağa. Havada bir büyü örüldüğünde dili fırlar; yuttuğu büyüyle daha da şişer.',
    en: 'A giant toad that eats magic. When a spell is woven in the air its tongue lashes out, and it swells larger with every spell it swallows.',
  },
  // KOZMIK-BESLI
  'mah-i-mevt': {
    tr: 'Çatlamış bir ay gibi göğe asılı, kafatası biçiminde bir ölü gök cismi. Soğuk ışığı yaraları kapatmaz, yalnız mezarları açar; altında yatan kemikler tek tek ayağa kalkar.',
    en: 'A dead celestial body that hangs in the sky like a cracked moon in the shape of a skull. Its cold light closes no wounds and only opens graves; the bones beneath it get up one by one.',
  },
  'nefs-i-emmare': {
    tr: 'Hiç kimseye hayır diyememiş, istediği her şeyi yutmuş ve sonunda kendi zincirleriyle bağlanmış bir ruh. Göğsündeki ateş onun değil, emrettiği herkesindir. Vuruldukça açlıkları bir bir söner; geriye kalan, eline uzanan çıplak bir ruhtur.',
    en: 'A soul that never refused itself anything, swallowed all it wanted and ended bound in its own chains. The fire in its chest belongs to everyone it has commanded. Each wound puts out another of its hungers, until only a bare soul is left, holding out its hand.',
  },
  'nefs-i-kamile': {
    tr: 'Kusurlarını tek tek söküp atmış, geriye yalnız erdemlerini bırakmış bir varlık. Göğsündeki boşluk, attıklarının yeridir. Yenildikçe daha da olgunlaşır ve karşısındakini öldürmez: bağışlar, sonra da kendine katar.',
    en: 'A being that cut away its flaws one by one and kept only its virtues. The hollow in its chest is where they used to be. Defeat only perfects it further, and it does not kill those who face it: it forgives them, then makes them its own.',
  },
  karabasan: {
    tr: 'Uyuyanların göğsüne çöken ağırlığın asıl sahibi: gövdesi düşlerden örülmüş dev bir yılan. Gözleri kapalıyken rüyada gezer. Açtığında artık uyanık olmanın da faydası yoktur.',
    en: 'The true owner of the weight that settles on a sleeper\'s chest: a vast serpent woven out of dreams. While its eyes are shut it wanders through sleep. Once they open, being awake no longer helps.',
  },
  'fecr-i-kazip': {
    tr: 'Karanlıkta asılı fenerler taşıyan kapalı bir tomurcuk. Işığını gören, sabah oldu sanıp ona yürür. Tomurcuk açılınca içinden gün değil, bakan tek bir göz çıkar.',
    en: 'A closed bud that carries hanging lanterns through the dark. Whoever sees their light takes it for morning and walks toward it. When the bud opens, what comes out is not the day but a single staring eye.',
  },
  'hiclik-billuru': {
    tr: 'Kimin yonttuğu bilinmeyen, havada duran bir billur. Çevresinde büyü susar, eller bir an geç kalkar. Kabuğu çatladıkça zayıflar, ama daha hızlı vurur.',
    en: 'A crystal hanging in the air, cut by no one knows whom. Around it magic falls silent and hands rise a moment too late. As its shell cracks it grows weaker, but it strikes faster.',
  },
  'kefen-kurdu': {
    tr: 'Binlerce mezar kurdunun tek bir kefenin içinde birleşmiş hâli. Kefen yürür, kurtlar açtır; yakaladığını içine alır ve geriye yalnız bez kalır.',
    en: 'Thousands of grave worms joined inside a single shroud. The shroud walks and the worms are hungry; it takes in whatever it catches and leaves only cloth behind.',
  },
  'kefen-surusu': {
    tr: 'Kefen Kurdu\'ndan kopan bir avuç kurt. Kendi başına uzun yaşamaz; asıl kefen düşünce o da dağılır.',
    en: 'A handful of worms torn from the Shroudworm Host. It doesn\'t last long on its own, and when the great shroud falls it scatters as well.',
  },
  // KOZMIK-IKI: iki Warlock hamisi (`data/imza.json` `imza_glargin`, `imza_binbir_suret`).
  glargin: {
    tr: 'Sönmek üzere olan aç bir yıldız: ışığı, sıcaklığı ve büyüyü yutar, hiç doymaz. Adını taşıyan Warlock\'lar onunla anlaşmış, açlığından pay almıştır. Çevresinde dönen taşlar, yuttuğu dünyalardan artakalandır.',
    en: 'A starving star on the verge of going out: it swallows light, warmth and magic and is never full. Warlocks who carry its name have struck a bargain with it and taken a share of its hunger. The stones that circle it are what is left of the worlds it has eaten.',
  },
  'bicimlenemeyen-sima': {
    tr: 'Kendi yüzü olmayan kozmik bir kütle; gördüğü her yüz bir gün üstünde belirir. Binbir Suret Warlock\'larının hamisidir: onlara suret verir, karşılığında kendi yüzlerini unutturur. Tek gözü hep yeni bir yüz arar.',
    en: 'A cosmic mass with no face of its own; every face it has seen surfaces on it one day. It is the patron of the Thousand Faces Warlocks: it gives them shapes and, in return, makes them forget their own face. Its single eye is always looking for a new one.',
  },
  'sima-parcasi': {
    tr: 'Biçimlenemeyen Sima\'dan kopan bir parça. Üstündeki yüzler ona ait değildir; Sima düşünce o da dağılır.',
    en: 'A piece torn from the Unshapen Visage. The faces on it are not its own, and when the Visage falls it dissolves as well.',
  },
  'horned-huntsman': {
    tr: 'Sonbaharda ormandan boru sesi gelir; Boynuzlu Avcı ava çıkmıştır. Avı hayvan değildir. Azılı kurtlar onun sürüsüdür.',
    en: 'In autumn a horn sounds from the forest: the Horned Huntsman is on the hunt. Its prey is not an animal. The tuskwolves are its pack.',
  },
  'cursed-judge': {
    tr: `Hükmü veren Kadı. Fermanı okunduğunda suçlu Zindancı'ya, oradan Cellat'a gider. ${MORA_TR}`,
    en: `The Judge who passes the sentence. Once its decree is read, the guilty go to the Jailer, and from there to the Executioner. ${MORA_EN}`,
  },
  'maelstrom-maw': {
    tr: 'Denizciler onu girdap sanır. Dişlerine takılı çapalar ona yakalanan gemilerindir; yaklaşanı akıntısıyla ağzına çeker.',
    en: 'Sailors mistake it for a whirlpool. The anchors caught in its teeth belong to the ships it has seized, and it pulls those who come near into its mouth with its current.',
  },
  'walking-grove': {
    tr: 'Yerini değiştiren koru. Haritacılar aynı koruyu iki ayrı yerde çizer; içinden geçen yolcu kökler arasında yolunu kaybeder.',
    en: 'A grove that changes its place. Mapmakers draw the same grove in two different spots, and travelers who pass through lose their way among the roots.',
  },
  'cursed-jailer': {
    tr: `Büyük suçluları kafeslerde taşıyan Zindancı. Mahkûmlarını şehirde teşhir yürüyüşüne çıkarır, zinciriyle kaçanı geri çeker. ${MORA_TR}`,
    en: `The Jailer who hauls great criminals in cages. It parades its prisoners through the city and drags back any who flee with its chain. ${MORA_EN}`,
  },
  'koro-yi-nisyan': {
    tr: 'Bir kasabanın altında yaşar; dokuz halktan birer yüz taşır ve durmadan tek bir nota söyler. Şarkıyı duyan ona dokunamaz, aldıklarını da hatırlamaz; geriye fazladan bir tabak, sahibi bilinmeyen bir oda kalır. Kulağı duymayan etkilenmez.',
    en: 'It lives beneath a town, bearing one face from each of nine peoples and singing a single unending note. Those who hear the song cannot touch it, nor remember what it took; all that remains is an extra plate, a room whose owner no one knows. Those who cannot hear are not affected.',
  },
  'gonca-i-bukrek': {
    tr: 'Çölün altındaki dev solucan. Halk adını anmaktan çekinir; kum dalga gibi kabardığında çöl köyleri ışıklarını söndürür. Başı açtığında bir çiçek gibi açılır.',
    en: 'The giant worm beneath the desert. People are wary of speaking its name; when the sand swells like a wave, the desert villages put out their lights. When its head opens, it blooms like a flower.',
  },
  // Görev BIYOM-BINEK.
  'polar-horse': { tr: 'Soğuk ülkelerin iri, kalın yeleli atı; geniş toynakları karda batmaz. Buzul kampları arasında kızağı ve binicisini o taşır.', en: 'The big, thick-maned horse of the cold lands; its broad hooves don’t sink in snow. It hauls sleds and riders between the glacier camps.' },
  'polar-camel': { tr: 'Soğuk ülkelerin beyaz tüylü, geniş pençeli devesi; karda da kumda da batmadan yürür. Çölde karşına kutup ayısı çıkacak kadar bahtsızsan, bari üstüne bin.', en: 'The white-furred, broad-pawed camel of the cold lands; it walks on snow and sand alike without sinking. If your luck is so bad that you run into a polar bear in the desert, you may as well ride it.' },
  'desert-bear': { tr: 'Hörgücünde su ve yağ saklayan, seyrek tüylü çöl ayısı. Kuyuların çevresinde tek başına dolaşır; kimseyi sırtına almaz.', en: 'A sparsely furred desert bear that stores water and fat in its hump. It roams alone around the wells and lets no one on its back.' },
  'ember-axolotl': { tr: 'Lav göllerinin üstünde sönmeden yürüyen, solungaçları kor gibi yanan dev bir aksolotl. Demirciler yavrularını ocak başında büyütür; büyüyünce binicisini lavın karşısına geçirir.', en: 'A giant axolotl with gills that burn like embers, walking across lava lakes unharmed. Smiths raise its young beside the forge; once grown, it carries its rider across the lava.' },
  'lava-seadragon-young': { tr: 'Mercan Ejderi’nin lavda yaşayan akrabası; kabuğunda ilk magma çatlakları yeni parlar. Uysaldır, insana alışkındır, lav göllerinin kıyısında oynar.', en: 'The Coral Seadragon’s lava-dwelling kin, the first cracks of magma just beginning to glow in its shell. It is gentle, used to people, and plays along the shores of lava lakes.' },
  'lava-seadragon': { tr: 'Mercan Ejderi’nin lavda yaşayan akrabası; kabuğunun çatlaklarından magma parlar. Uysaldır, insana alışkındır, lav gölünü binicisi kabuğunun üstünde aşar.', en: 'The Coral Seadragon’s lava-dwelling kin, with magma glowing through the cracks of its shell. It is gentle, used to people, and crosses lava lakes with a rider on its shell.' },
  'lava-seadragon-elder': { tr: 'Mercan Ejderi’nin lavda yaşayan akrabası; kabuğu yüzyıllık bazalttır, yolcular onu lavın ortasında bir ada sanır. Uysaldır, insana alışkındır.', en: 'The Coral Seadragon’s lava-dwelling kin; its shell is centuries-old basalt, and travelers take it for an island amid the lava. It is gentle and used to people.' },
  'swarm-of-cinder-piranhas': { tr: 'Lavda yaşayan, tek başına bir santimetreden küçük közlü balıklar; binlercesi tek gövde gibi yüzer. Lavdan çıkamazlar, kıyıya fazla yaklaşanı lavın içinden ısırırlar.', en: 'Smoldering fish of the lava, each less than a centimeter long; thousands swim as one body. They can’t leave the lava, but they bite anyone who comes too close to its shore.' },
  'night-raven': { tr: 'Dağ geçitlerinde ve bataklık sislerinde gece uçan dev bir kuzgun; haberciler onu eyerleyip karanlıkta yol alır.', en: 'A giant raven that flies by night through mountain passes and swamp mists; messengers saddle it to travel in the dark.' },
  'white-eagle': { tr: 'Karlı zirvelerde ve deniz kayalıklarında yuva yapan dev bir kartal; yavruyken alışan, binicisini ömür boyu taşır.', en: 'A giant eagle that nests on snowy peaks and sea cliffs; one raised by hand carries its rider for life.' },
};

/**
 * Görev FUZYON-EK-4: füzyon sayılan dört yeni yaratık (yalnız etiket ve hikâye: Kara Malek'in deneyleri). Stat bloğu, CR ve tür aynı;
 * iki ebeveyn Dungeondex'in "Ebeveynler" satırında. `scripts/yeni-canavarlar.mjs` → `data/canavarlar-yeni.json` `ebeveyn` + `anlati` notu.
 */
export const FUZYON_EK = {
  'quill-pard': [{ tr: 'Tiger', en: 'Tiger' }, { tr: 'Kirpi', en: 'Hedgehog' }],
  'lake-horse': [{ tr: 'Riding Horse', en: 'Riding Horse' }, { tr: 'Yılan balığı', en: 'Eel' }],
  'ice-lurker': [{ tr: 'Giant Toad', en: 'Giant Toad' }, { tr: 'Balık', en: 'Fish' }],
  zulmet: [{ tr: 'Fener balığı', en: 'Anglerfish' }, { tr: 'Maymun', en: 'Monkey' }],
};
/** Dört kaydın anlatısının sonuna eklenen cümle. */
export const FUZYON_EK_NOT = { tr: "İki yaratığın füzyonu, Kara Malek'in deneylerinden.", en: "A fusion of two creatures, one of Kara Malek's experiments." };

/** Füzyonlar: kıtanın hayvanları iki türün karışımı; halk sıradan hayvan sayar. Tek cümle: iki ebeveynden ne aldığı + yaşadığı yer. */
export const FUZYON_ANLATI = {
  // Görev BINEK-DENIZ-HAVA (üretici sonuna FUZYON_EK_NOT ekler).
  'polar-kangal': { tr: 'Kutup ayısının iriliğini ve beyaz kürkünü, Sivas kangalının sadakatini ve bekçi yüreğini taşır; buzul kamplarında sürüyü ve sahibini korur.', en: 'It has the polar bear\'s bulk and white fur and the Sivas kangal\'s loyalty and guardian\'s heart, and protects herds and masters in the glacier camps.' },
  'crag-goat': { tr: 'Dağ keçisinin boynuzlarını ve gekonun her yüzeye tutunan ayaklarını taşır; sarp kayalıklarda binicisiyle dimdik duvarlara tırmanır.', en: 'It has the mountain goat\'s horns and the gecko\'s clinging feet, and climbs sheer cliff faces with its rider.' },
  'scaled-ox': { tr: 'Misk öküzünün gücünü ve pangolinin iç içe geçen pullarını taşır; dağ geçitlerinde ağır yükü ve binicisini taşır.', en: 'It has the musk ox\'s strength and the pangolin\'s overlapping scales, and carries heavy loads and riders over the mountain passes.' },
  'basalt-rhino': { tr: 'Gergedanın boynuzunu ve ankilozorun zırhlı sırtıyla topuzlu kuyruğunu taşır; lav gölleri arasındaki bazalt düzlüklerde yaşar, lava düşse de yanmaz.', en: 'It has the rhinoceros\'s horn and the ankylosaurus\'s armored back and clubbed tail, and lives on the basalt flats between lava lakes, unburned even if it falls in.' },
  'ember-oryx': { tr: 'Oriksin uzun boynuzlarını ve kertenkelenin sıcağa dayanıklı pullarını taşır; yanardağ eteklerinde ve çölde kor taşların üstünde koşar.', en: 'It has the oryx\'s long horns and the lizard\'s heatproof scales, and runs over glowing stones on volcano slopes and in the desert.' },
  'manta-otter': { tr: 'Su samurunun oyuncu yüzünü ve kürkünü, manta vatozunun geniş yüzgeçlerini taşır; uysaldır, insana alışkındır, kıyı köylerinde balıkçıları sırtında gezdirir.', en: 'It has the otter\'s playful face and fur and the manta ray\'s broad fins; gentle and used to people, it carries fishers on its back around coastal villages.' },
  'coral-tortoise': { tr: 'Dev kaplumbağanın mercan tutmuş kabuğunu ve ankilozorun dikenli bacaklarını taşır; uysaldır, insana alışkındır, ada kıyılarında yükü ve yolcuyu sırtında taşır.', en: 'It has the giant tortoise\'s coral-crusted shell and the ankylosaur\'s spiked legs; gentle and used to people, it hauls cargo and travelers along island shores.' },
  'coral-seadragon-young': { tr: 'Plesiozorun uzun boynunu ve deniz kaplumbağasının kabuğunu taşır; kabuğunda ilk mercanlar yeni filizlenir; uysaldır, insana alışkındır, sığ koylarda çocuklarla yüzer.', en: 'It has the plesiosaur\'s long neck and the sea turtle\'s shell, where the first corals are just sprouting; gentle and used to people, it swims with children in shallow coves.' },
  'coral-seadragon': { tr: 'Plesiozorun uzun boynunu ve deniz kaplumbağasının mercan bahçesine dönmüş kabuğunu taşır; uysaldır, insana alışkındır, açık denizde binicisini kabuğunun üstünde taşır.', en: 'It has the plesiosaur\'s long neck and the sea turtle\'s shell, grown into a coral garden; gentle and used to people, it carries its rider on its shell across the open sea.' },
  'coral-seadragon-elder': { tr: 'Plesiozorun uzun boynunu ve deniz kaplumbağasının kabuğunu taşır; kabuğundaki mercanlar yüzyıllıktır, denizciler onu yüzen ada sanır; uysaldır, insana alışkındır.', en: 'It has the plesiosaur\'s long neck and the sea turtle\'s shell; the corals on it are centuries old, and sailors take it for a floating island; it is gentle and used to people.' },
  tuskwolf: { tr: 'Kurdun sürü aklını ve yaban domuzunun azı dişlerini taşır; orman ve dağ yamaçlarında sürüyle dolaşır.', en: 'It has the wolf\'s pack cunning and the boar\'s tusks, and roams forests and mountain slopes in packs.' },
  finjaw: { tr: 'Timsahın çenesini ve köpekbalığının yüzgecini taşır; bataklıklarda ve ada kıyılarında avlanır.', en: 'It has the crocodile\'s jaws and the shark\'s fin, and hunts in swamps and along island shores.' },
  'sky-jackal': { tr: 'Çakalın leş kokusunu alan burnunu ve şahinin kanatlarını taşır; çölün üstünde süzülür.', en: 'It has the jackal\'s nose for carrion and the hawk\'s wings, and glides above the desert.' },
  stingbadger: { tr: 'Porsuğun kazıcı pençelerini ve akrebin iğneli kuyruğunu taşır; orman ve dağ topraklarında yuva kazar.', en: 'It has the badger\'s digging claws and the scorpion\'s stinging tail, and burrows in forest and mountain soil.' },
  hornbear: { tr: 'Ayının gücünü ve dağ keçisinin kıvrık boynuzlarını taşır; ormanlık dağ yollarında yaşar.', en: 'It has the bear\'s strength and the mountain goat\'s curled horns, and lives along wooded mountain paths.' },
  snapjaw: { tr: 'Dev kaplumbağanın kabuğunu ve dev timsahın çenesini taşır; deniz kıyılarında ve göllerde bekler.', en: 'It has the giant turtle\'s shell and the giant crocodile\'s jaws, and lies in wait along coasts and lakes.' },
  'rat-hyena': { tr: 'Sırtlanın gülüşünü ve sıçanın her deliğe sığan çevikliğini taşır; çöl ve düzlüklerde leş arar.', en: 'It has the hyena\'s laugh and the rat\'s knack for squeezing into any hole, and scavenges deserts and plains.' },
  bogmaw: { tr: 'Su aygırının iriliğini ve kurbağanın yapışkan dilini taşır; bataklık sularında yarı batık yatar.', en: 'It has the hippopotamus\'s bulk and the frog\'s sticky tongue, and lies half-sunk in swamp waters.' },
  reachhorse: { tr: 'Denizatının uysal gövdesini ve ahtapotun kollarını taşır; deniz ve göl kıyılarında yaşar.', en: 'It has the seahorse\'s gentle body and the octopus\'s arms, and lives along sea and lake shores.' },
  tuskbear: { tr: 'Mamutun hortumunu ve dişlerini, boz ayının pençelerini taşır; buzul ve dağ kamplarının çevresinde dolaşır.', en: 'It has the mammoth\'s trunk and tusks and the brown bear\'s claws, and roams around glacier and mountain camps.' },
  owlwolf: { tr: 'Dev kurdun gövdesini ve baykuşun gece gözlerini taşır; ormanda karanlıkta avlanır.', en: 'It has the dire wolf\'s body and the owl\'s night eyes, and hunts the forest in darkness.' },
  skyelk: { tr: 'Geyiğin boynuzlarını ve kartalın kanatlarını taşır; orman açıklıkları ile dağ arasında uçar.', en: 'It has the elk\'s antlers and the eagle\'s wings, and flies between forest clearings and the mountains.' },
  hornfang: { tr: 'Kılıçdişin dişlerini ve keçinin boynuzlarını taşır; dağ ve orman yollarında pusu kurar.', en: 'It has the saber-tooth\'s fangs and the goat\'s horns, and lays ambushes along mountain and forest trails.' },
  burrowboar: { tr: 'Dev yaban domuzunun hücumunu ve porsuğun kazma pençelerini taşır; orman toprağının altında tünel açar.', en: 'It has the giant boar\'s charge and the badger\'s digging claws, and tunnels beneath the forest floor.' },
  chameleape: { tr: 'Maymunun ellerini ve kertenkelenin renk değiştiren derisini taşır; ada ormanlarında ağaçlara karışır.', en: 'It has the ape\'s hands and the lizard\'s color-shifting skin, and blends into the trees of island forests.' },
  'carrion-raptor': { tr: 'Dev kertenkelenin koşusunu ve akbabanın leş gözünü taşır; ada ve orman düzlüklerinde avlanır.', en: 'It has the great lizard\'s stride and the vulture\'s eye for carrion, and hunts island and forest plains.' },
  ravenbaboon: { tr: 'Şebeğin el becerisini ve kuzgunun taklit eden sesini taşır; ada ormanlarında sürü hâlinde yaşar.', en: 'It has the baboon\'s nimble hands and the raven\'s mimicking voice, and lives in troops in island forests.' },
  emberscorp: { tr: 'Dev akrebin kıskaçlarını ve ateş böceğinin parlayan bezelerini taşır; çöl harabelerinde ışık saçar.', en: 'It has the giant scorpion\'s pincers and the fire beetle\'s glowing glands, and casts light among desert ruins.' },
  silkbat: { tr: 'Yarasanın kanatlarını ve örümceğin ipini taşır; mağara tavanlarında ağ gerer.', en: 'It has the bat\'s wings and the spider\'s silk, and strings webs across cave ceilings.' },
  'horned-tyrant': { tr: 'Tiranın çenesini ve üç boynuzlunun boynuzlu kalkanını taşır; ada ormanlarının en büyük avcısıdır.', en: 'It has the tyrant\'s jaws and the three-horn\'s horned frill, and is the greatest hunter of the island forests.' },
  lanternfin: { tr: 'Yunusun zekâsını ve fener balığının ışığını taşır; gece denizlerinde gemilere eşlik eder.', en: 'It has the dolphin\'s wit and the anglerfish\'s lantern, and escorts ships through night seas.' },
  'kiwi-camel': { tr: 'Devenin dayanıklılığını ve kivinin uzun gagasını taşır; çöl kumunda yem arar.', en: 'It has the camel\'s endurance and the kiwi\'s long beak, and forages in the desert sand.' },
  bearhound: { tr: 'Beyaz ayının iriliğini ve kalın beyaz kürkünü, altın köpeğin sadakatini taşır; dağ ve buzul kamplarının yanında yaşar.', en: 'It has the white bear\'s bulk and thick white fur, and the golden dog\'s loyalty, and lives beside mountain and glacier camps.' },
  'trunk-penguin': { tr: 'Filin hortumunu ve iriliğini, penguenin yürüyüşünü taşır; kıyılarda ve düzlüklerde paytak paytak dolaşır.', en: 'It has the elephant\'s trunk and size and the penguin\'s waddle, and toddles along coasts and plains.' },
  'hornback-ape': { tr: 'Dev maymunun kollarını ve gergedanın boynuzunu taşır; ada ve göl kıyılarında hüküm sürer.', en: 'It has the giant ape\'s arms and the rhinoceros\'s horn, and rules island and lakeside shores.' },
  'dusk-panther': { tr: 'Panterin sessiz adımlarını ve dev yarasanın kanatlarını taşır; alacakaranlıkta orman üstünde avlanır.', en: 'It has the panther\'s silent tread and the giant bat\'s wings, and hunts above the forest at dusk.' },
  // Görev FUZYON-50: 20 yeni füzyon (üretici anlatının sonuna FUZYON_EK_NOT ekler).
  'ant-zebra': { tr: 'Karıncanın eklemli bacaklarını ve sert kabuğunu, zebranın çizgili postunu taşır; orman yollarında ve düzlüklerde sürüyle dolaşır.', en: 'It has the ant\'s jointed legs and hard shell and the zebra\'s striped hide, and roams forest roads and plains in herds.' },
  'web-tiger': { tr: 'Beyaz kaplanın gövdesini ve örümceğin sekiz bacağını taşır; mağara tavanlarından ve orman dallarından avının üstüne iner.', en: 'It has the white tiger\'s body and the spider\'s eight legs, and drops onto its prey from cave ceilings and forest branches.' },
  'platypus-croc': { tr: 'Timsahın zırhlı sırtını ve ornitorengin ördek gagasını taşır; bataklıklarda ve ada kıyılarında çamuru eşeler.', en: 'It has the crocodile\'s armored back and the platypus\'s duck bill, and roots through the mud of swamps and island shores.' },
  'whale-cow': { tr: 'İneğin alacalı postunu ve boynuzlarını, balinanın yüzgeçlerini taşır; kıyı köylerinin açığında denizde otlar.', en: 'It has the cow\'s spotted hide and horns and the whale\'s flippers, and grazes the sea off coastal villages.' },
  'tentacle-cat': { tr: 'Kedinin yumuşak tüylerini ve ağzından sarkan ahtapot kollarını taşır; liman ve kasaba sokaklarında balık kokusunu izler.', en: 'It has the cat\'s soft fur and octopus arms dangling from its mouth, and follows the smell of fish through harbor and town streets.' },
  'flamingo-giraffe': { tr: 'Flamingonun pembe tüylerini ve uzun bacaklarını, zürafanın boynunu taşır; göl kıyılarında ve dağ eteklerinde yüksek dallardan beslenir.', en: 'It has the flamingo\'s pink feathers and long legs and the giraffe\'s neck, and feeds from high branches along lakeshores and mountain foothills.' },
  'angora-budgie': { tr: 'Angora tavşanının kabarık beyaz tüylerini, muhabbet kuşunun gagasını ve kanatlarını taşır; kasabalarda ve dağ köylerinde kafesten kaçmış gibi dolaşır.', en: 'It has the angora rabbit\'s fluffy white fur and the budgie\'s beak and wings, and flits through towns and mountain villages as if escaped from a cage.' },
  'armor-ostrich': { tr: 'Armadillonun halkalı zırhını ve deve kuşunun uzun bacaklarını taşır; mağara ağızlarında ve dağ yamaçlarında koşar.', en: 'It has the armadillo\'s banded armor and the ostrich\'s long legs, and runs along cave mouths and mountain slopes.' },
  'parrot-moray': { tr: 'Mürenin uzun gövdesini ve dişli ağzını, papağan balığının gökkuşağı pullarını taşır; bataklık sularında ve ada kıyılarında kayalar arasında saklanır.', en: 'It has the moray\'s long body and toothy mouth and the parrotfish\'s rainbow scales, and hides among the rocks of swamp waters and island shores.' },
  'walrus-yak': { tr: 'Morsun dişlerini ve yüzgeçlerini, yakın boynuzlarını ve kalın postunu taşır; buzul kıyılarında ve dağ geçitlerinde sürü hâlinde yatar.', en: 'It has the walrus\'s tusks and flippers and the yak\'s horns and thick coat, and lies in herds along glacier shores and mountain passes.' },
  'toucan-tapir': { tr: 'Tukanın renkli dev gagasını ve tapirin alacalı gövdesini taşır; orman ve dağ yollarında meyve arar.', en: 'It has the toucan\'s huge colorful beak and the tapir\'s two-toned body, and forages for fruit along forest and mountain paths.' },
  'capy-snapper': { tr: 'Kapibaranın sakin yüzünü ve bağa kaplumbağasının sert kabuğunu taşır; orman göllerinde ve ada kıyılarında güneşlenir.', en: 'It has the capybara\'s calm face and the snapping turtle\'s hard shell, and basks by forest lakes and island shores.' },
  'olm-moray': { tr: 'Olmun solgun pembe başını ve solungaçlarını, mürenin uzun gövdesini taşır; bataklık sularında ve vaha kuyularında kıvrılır.', en: 'It has the olm\'s pale pink head and gills and the moray\'s long body, and coils through swamp waters and oasis wells.' },
  'cheetah-secretary': { tr: 'Çitanın benekli gövdesini ve hızını, kâtip kuşunun tepelikli başını ve yılan ezen ayaklarını taşır; çölde ve dağ düzlüklerinde avlanır.', en: 'It has the cheetah\'s spotted body and speed and the secretary bird\'s crested head and snake-stomping feet, and hunts in the desert and on mountain plateaus.' },
  'mole-cuttle': { tr: 'Köstebeğin pençelerini, mürekkep balığının yüzgeçli eteğini ve dokunaçlarını taşır; orman toprağında ve bataklık çamurunda tünel açar.', en: 'It has the mole\'s claws and the cuttlefish\'s finned mantle and tentacles, and tunnels through forest soil and swamp mud.' },
  'eagle-horse': { tr: 'Kartalın başını, gagasını ve pençeli ayaklarını, atın gövdesini taşır; kanadı yoktur, dağ yollarında ve kale avlularında dörtnala koşar.', en: 'It has the eagle\'s head, beak and taloned feet and the horse\'s body; it has no wings, and gallops along mountain roads and castle courtyards.' },
  'kanga-chimp': { tr: 'Kangurunun güçlü bacaklarını ve kalın kuyruğunu, şempanzenin ellerini ve yüzünü taşır; orman ve dağ yollarında sıçrayarak ilerler.', en: 'It has the kangaroo\'s powerful legs and thick tail and the chimpanzee\'s hands and face, and hops along forest and mountain paths.' },
  'wolf-sheep': { tr: 'Kurdun dişlerini ve koyunun kabarık yününü taşır; sürülerin arasına karışıp orman ve dağ meralarında avlanır.', en: 'It has the wolf\'s fangs and the sheep\'s thick wool, and slips in among the flocks to hunt forest and mountain pastures.' },
  'komodo-salamander': { tr: 'Komodo ejderinin iri gövdesini ve çatal dilini, semenderin kara-sarı benekli derisini taşır; bataklıklarda, vahalarda ve ada kıyılarında dolaşır.', en: 'It has the Komodo dragon\'s heavy body and forked tongue and the salamander\'s black-and-yellow spotted skin, and roams swamps, oases and island shores.' },
  'giant-mosquito': { tr: 'Bir sivrisineğin kanatlarını, bacaklarını ve hortumunu fil boyunda taşır; bataklıkların ve mağaraların üstünde vızıldar, kanını emdiği avına yapışır.', en: 'It has a mosquito\'s wings, legs and proboscis at the size of an elephant; it drones over swamps and caves and clings to the prey whose blood it drinks.' },
  // Görev FUZYON-56: altı yeni füzyon.
  'grizzly-panda': { tr: 'Boz ayının omuzlarını ve pençelerini, pandanın kara beyaz postunu taşır; orman ve dağ yamaçlarında ağaçlara tırmanıp nöbet tutar.', en: 'It has the grizzly bear\'s shoulders and claws and the panda\'s black-and-white coat, and climbs the trees of forests and mountain slopes to keep watch.' },
  'squirrel-lynx': { tr: 'Vaşağın püsküllü kulaklarını ve benekli postunu, sincabın kabarık kuyruğunu taşır; orman ve dağ yollarında daldan dala sıçrayıp avının üstüne iner.', en: 'It has the lynx\'s tufted ears and spotted coat and the squirrel\'s bushy tail, and leaps from branch to branch along forest and mountain trails to drop onto its prey.' },
  peaswan: { tr: 'Kuğunun beyaz gövdesini ve perdeli ayaklarını, tavus kuşunun göz benekli kuyruğunu taşır; göl ve deniz kıyılarında yüzer, kuyruğunu açınca bakanı büyüler.', en: 'It has the swan\'s white body and webbed feet and the peacock\'s eye-spotted tail; it swims along lake and sea shores and entrances those who watch it fan its tail.' },
  butterlizard: { tr: 'Kertenkelenin pullu gövdesini, kelebeğin mavi kanatlarını ve antenlerini taşır; adalarda, bataklıklarda ve vahalarda duvardan duvara süzülür.', en: 'It has the lizard\'s scaly body and the butterfly\'s blue wings and antennae, and flits from wall to wall across islands, swamps and oases.' },
  'parrot-gull': { tr: 'Martının gagasını ve perdeli ayaklarını, papağanın rengârenk kanatlarını taşır; gemi direklerinde, adalarda ve iskelelerde yem kollar.', en: 'It has the gull\'s beak and webbed feet and the parrot\'s many-colored wings, and watches for scraps from ship masts, islands and docks.' },
  'unlucky-wasp': { tr: 'Eşek arısının iğnesini ve ince belini, uğur böceğinin benekli kırmızı kabuğunu taşır; orman yollarında uçar ve konduğu kimseye uğur getirmez.', en: 'It has the wasp\'s stinger and narrow waist and the ladybug\'s spotted red shell; it flies along forest paths and brings no luck to anyone it lands on.' },
};
