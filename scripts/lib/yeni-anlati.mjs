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
};
