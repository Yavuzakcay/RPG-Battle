"""
K50: 11 imza alt sınıfın verisi → data/imza.json (alt sınıf kaydı + motor eylem/pasif tanımları). Kaynak belgeler
docs/imza-alt-siniflar/. Oyuncu metinleri imza-alt-siniflar-tum.md'deki sade metinler. Sayılar burada (kodda değil).
Durum: `calisir` motorda çalışır (yaklaşık olanlar `not` alanında), `planli` henüz motorda yok (kartta görünür).

    python scripts/k50-imza-veri.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SURUM = 23
# Kuyruk K54: eksik özellikler (kural sürümü 25; `k54: True` olan eylem/pasif yalnız 25+ savaşta).
SURUM_K54 = 25
# Kuyruk K54b: ikinci tur eksikler (kural sürümü 27; `k54b=True` → `surumMin: 27`, `eski=True` → `surumMax: 26`).
SURUM_K54B = 27
# Kuyruk K54c: ikinci yarı (kural sürümü 28; `k54c=True` → `surumMin: 28`, `eski28=True` → `surumMax: 27`).
SURUM_K54C = 28
# Görev KANCA-122: Cuggul Korucusu ve Dalgıç (kural sürümü 122; `k122=True` → `surumMin: 122`, `eski122=True` → `surumMax: 121`).
SURUM_K122 = 122
# Görev METIN-DUZELT PR A (kural sürümü 200; src/battle/metinDuzeltSurum.ts, test eşitliği denetler): `metin={...}` eylem alanları 200+
# savaşta kaydın üstüne yazılır (`imza.ts` `specAt`); 199 ve altı eski alanlarla. Kart metinleri sürümsüz.
SURUM_METIN = 200
# Görev UC-ALT-SINIF: Dans Koleji, Binbir Suret, Glargin (kural sürümü 228; src/battle/ucAltSinifSurum.ts, test eşitliği denetler).
SURUM_UC = 228
# Görev GLARGIN-MIDE: Geğirti ve midede bağışıklık/direnç (src/battle/mideSurum.ts).
SURUM_MIDE = 229
# Görev ASTROLOG-BURC: Burç Ruhu.
SURUM_BURC = 231
HEPSI = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder']

def F(fid, level, tr, en, dtr, den, status='calisir'):
    return {'id': fid, 'level': level, 'name': {'tr': tr, 'en': en}, 'status': status, 'description': {'tr': dtr, 'en': den}}

alt = []
eylem = {}
pasif = []

def sub(sid, cls, tr, en, rtr, ren, feats, beceri=None, kural=True, cinsiyet=None, uzmanlik=None, eskiAd=None, beceriSecimi=None, buyuUyari=None):
    d = {'id': sid, 'class': cls, 'ev': True, 'evKurali': sid if kural else None, 'name': {'tr': tr, 'en': en}, 'role': {'tr': rtr, 'en': ren}, 'features': feats}
    if beceri:
        d['ekBeceriler'] = beceri
    # Görev KANCA-122: alt sınıf seviyesinde beceri uzmanlığı (yetkinlik iki kat; `ekBeceriler` yetkinliğini verir).
    if uzmanlik:
        d['ekUzmanlik'] = uzmanlik
    # Görev METIN-DUZELT: oyuncunun seçtiği beceriler (özelliğin kartında; seçilmezse `varsayilan`; zaten yetkinse uzmanlık).
    if beceriSecimi:
        d['beceriSecimi'] = beceriSecimi
    # Görev UC-ALT-SINIF: seviyeli büyü yapamayan alt sınıf: oluşturucudaki uyarı; hazır büyü istenmez.
    if buyuUyari:
        d['buyuUyari'] = buyuUyari
    # Görev KANCA-122: yeniden adlandırılan alt sınıfın eski adı (eski kayıt ve belgeler için kayıt).
    if eskiAd:
        d['eskiAd'] = eskiAd
    # Görev AS2: cinsiyet kuralı alt sınıfın kendisinde (oluşturucuda yalnız bu cinsiyette görünür).
    if cinsiyet:
        d['cinsiyet'] = cinsiyet
    alt.append(d)

def act(sid, fid, **spec):
    if 'not_' in spec:
        spec['not'] = spec.pop('not_')
    if spec.pop('k231', False):
        spec['surumMin'] = SURUM_BURC
    if spec.pop('k54b', False):
        spec['surumMin'] = SURUM_K54B
    if spec.pop('eski', False):
        spec['surumMax'] = SURUM_K54B - 1
    if spec.pop('k54c', False):
        spec['surumMin'] = SURUM_K54C
    if spec.pop('eski28', False):
        spec['surumMax'] = SURUM_K54C - 1
    if spec.pop('k122', False):
        spec['surumMin'] = SURUM_K122
    if spec.pop('k228', False):
        spec['surumMin'] = SURUM_UC
    if spec.pop('k229', False):
        spec['surumMin'] = SURUM_MIDE
    if spec.pop('eski122', False):
        spec['surumMax'] = SURUM_K122 - 1
    eylem[f'imza:{sid}/{fid}'] = {'sinif': sid, 'ozellik': spec.pop('ozellikAdi', fid), **spec}

def pas(sid, fid, seviye, etki, not_=None, k54=False, k54b=False, k54c=False, k122=False, k228=False):
    pasif.append({'sinif': sid, 'ozellik': fid, 'seviye': seviye, 'etki': etki, **({'not': not_} if not_ else {}), **({'k54': True} if k54 else {}),
                  **({'surumMin': SURUM_K54B} if k54b else {}), **({'surumMin': SURUM_K54C} if k54c else {}), **({'surumMin': SURUM_K122} if k122 else {}), **({'surumMin': SURUM_UC} if k228 else {})})

PB = {'sayi': 'pb', 'yenilenme': 'short'}

# ---------------- Fighter: İmparator ----------------
s = 'imza_imparator'
sub(s, 'fighter', 'İmparator', 'Emperor', 'Komutan: dostlarını büyüten hükümdar', 'Commander: a ruler who lifts allies', [
    F('noble-upbringing', 3, 'Asil Terbiye', 'Noble Upbringing', 'İkna (Persuasion) becerisinde ustasın. Savaş dışı: bir dil daha bilirsin.', 'You gain Persuasion proficiency. Out of combat: you know one more language.'),
    F('decree', 3, 'Buyruk', 'Decree', 'Bir dostuna seslen: tepkisini harcayıp erişimindeki bir düşmana hemen vurur ya da hızının yarısı kadar güvenle yer değiştirir. Dinlenmeden önce birkaç kez kullanırsın.', 'Call to an ally: it spends its reaction to strike a foe within reach at once, or to move safely up to half its speed. A few times between rests.'),
    F('crown-presence', 7, 'Taht Varlığı', 'Crown Presence', 'Etrafındaki dostlar (sen dahil) korkuya ve büyülenmeye karşı daha dirençli olur.', 'Nearby allies (you included) resist fear and charm better.'),
    F('royal-word', 7, 'Hükümdar Sözü', 'Royal Word', 'Bir düşmana emret; direnemezse bir tur boyunca sana ve yanındaki (5 ft) dostlarına vurmakta zorlanır.', 'Command a foe; if it fails to resist, it struggles to hit you and the allies next to you (5 ft) for a round.'),
    F('edict', 10, 'Ferman', 'Edict', 'Ek eylem (Action Surge) kullandığında 60 ft içindeki bir dostun da ek bir eylem kazanır: tek saldırı, Dash, Disengage ya da Hide. Dostu oyun seçer: önce en çok saldıran, sonra en yakın. Uzun dinlenmede bir kez.', 'When you use Action Surge, an ally within 60 ft also gains an extra action: one attack, Dash, Disengage or Hide. The game picks the ally: the one with the most attacks, then the nearest. Once per long rest.'),
    F('wider-throne', 10, 'Genişleyen Taht', 'Wider Throne', "Taht Varlığı'nın alanı büyür.", 'Crown Presence reaches farther.'),
    F('exalted-throne', 15, 'Yüce Taht', 'Exalted Throne', '10 tur boyunca dostların daha sert vurur; sen bütün hasara dirençli olursun ve her turunun başında 2 × Fighter seviyen kadar geçici can kazanırsın.', 'For 10 rounds your allies hit harder; you resist all damage and gain temporary HP equal to twice your Fighter level at the start of each of your turns.'),
    F('undying-throne', 15, 'Ölümsüz Taht', 'Undying Throne', 'Savaşta bir kez, ölecekken 1 canla ayakta kalırsın; 30 ft içindeki dostlarının ilk saldırısı avantajlı olur.', 'Once per battle, when you would drop, you stay up at 1 HP; the next attack of each ally within 30 ft has advantage.'),
], beceri=['persuasion'], cinsiyet='erkek')
act(s, 'decree', seviye=3, tur='bonus', kaynak={'id': 'imzaBuyruk', **PB}, hedef='ally', menzilFt=30, ozel='buyruk',
    ad='Buyruk', not_='En yakın düşmana tek silah saldırısı; sürüm 28+ dostun tepkisi harcanır.')
act(s, 'decree-move', seviye=3, tur='bonus', kaynak={'id': 'imzaBuyruk', **PB}, hedef='ally', menzilFt=30, hedefVeHex=True, ozel='buyrukYer', ozellikAdi='decree',
    ad='Buyruk: Yer değiştir', k54c=True, not_='Dost tepkisiyle hızının yarısı kadar boş altıgene geçer (fırsat saldırısı yok).')
act(s, 'royal-word', seviye=7, tur='bonus', kaynak={'id': 'imzaHukumdar', 'sayi': 1, 'yenilenme': 'short'}, hedef='enemy', menzilFt=60,
    save={'yetenek': 'wis', 'dc': ['str', 'cha']}, etki={'name': 'Hükümdar Sözü', 'sure': 1, 'attackDisVs': '$actor', 'icon': '👑'},
    ad='Hükümdar Sözü', eski28=True, not_='Sürüm 23–27: dezavantaj yalnız sana karşı.')
act(s, 'royal-word-2', seviye=7, tur='bonus', kaynak={'id': 'imzaHukumdar', 'sayi': 1, 'yenilenme': 'short'}, hedef='enemy', menzilFt=60, ozellikAdi='royal-word',
    save={'yetenek': 'wis', 'dc': ['str', 'cha']}, etki={'name': 'Hükümdar Sözü', 'sure': 1, 'attackDisNear': {'id': '$actor', 'ft': 5}, 'icon': '👑'},
    ad='Hükümdar Sözü', k54c=True, not_='Sana ve 5 ft içindeki dostlarına saldırırken dezavantaj (1 tur).')
YUCE_TAHT = {'name': 'Yüce Taht', 'sure': 1, 'resist': HEPSI, 'tempHp': '$lvl2', 'icon': '👑'}
act(s, 'exalted-throne', seviye=15, tur='bonus', kaynak={'id': 'imzaYuceTaht', 'sayi': 1, 'yenilenme': 'long'}, hedef='allies', yaricapFt=30, kendisi=True,
    etki={'name': 'Yüce Taht', 'sure': 10, 'dice': {'die': '$pbHalf', 'sign': 1, 'on': ['attack']}, 'hitDie': '$pbHalf', 'icon': '👑'},
    kendiEtki=YUCE_TAHT, metin={'kendiEtki': {**YUCE_TAHT, 'sure': 10}},
    ad='Yüce Taht', not_='Sürüm 200+: senin direncin ve tur başı geçici canın da 10 tur (öncesinde bir tur).')
pas(s, 'crown-presence', 7, {'aura': {'yaricapFt': {'7': 10, '10': 20}, 'save': {'7': 1, '15': 2}, 'yetenekler': ['wis']}},
    'Kurtulma bonusu WIS kurtulmalarına (korku ve büyülenme çoğunlukla WIS); auranın içi savaş başında ve her olayda yenilenir.')
pas(s, 'undying-throne', 15, {'name': 'Ölümsüz Taht', 'deathWard': True, 'icon': '👑'}, 'Sürüm 28+: tetiklenince 30 ft içindeki dostların sonraki saldırısı avantajlı.')
pas(s, 'undying-throne-allies', 15, {'olumsuzTaht': {'menzilFt': 30}}, 'Ölümsüz Taht tetiklenince 30 ft içindeki dostlara ilk saldırı avantajı.', k54c=True)
pas(s, 'edict', 10, {'ferman': {'menzilFt': 60, 'kaynak': 'imzaFerman'}, 'kaynak': {'id': 'imzaFerman', 'sayi': 1, 'yenilenme': 'long'}},
    'Action Surge kullanınca 60 ft içindeki bir dost (en çok saldırılı, sonra en yakın) bir kez ek eylem kazanır (Haste ek eylem yolu: tek saldırı, Dash, Disengage, Hide).', k54c=True)

# ---------------- Rogue: İnfazcı ----------------
s = 'imza_infazci'
sub(s, 'rogue', 'İnfazcı', 'Vigilante', 'Hüküm veren gizli avcı', 'A hidden hunter who passes verdicts', [
    F('verdict', 3, 'Hüküm', 'Verdict', 'Gördüğün birini "hükümlü" ilan et: 10 tur boyunca ona karşı gizli saldırın çok daha sert vurur. Hükümlü ölünce vereceğin yeni hüküm hak harcamaz (turda bir).', 'Declare a foe "condemned": for 10 rounds your sneak attacks hit it much harder. When the condemned dies, your next verdict costs no use (once per turn).'),
    F('masked-justice', 3, 'Maskeli Adalet', 'Masked Justice', 'Sezgi (Insight) becerisinde ustasın. Savaş dışı: kılık değiştirmede ustasın.', 'You gain Insight proficiency. Out of combat: you master disguise.'),
    F('final-warning', 9, 'Son Uyarı', 'Final Warning', 'Hükümlüye bir uyarı yap: direnemezse korkar ve sana vurmakta zorlanır.', 'Warn the condemned: if it fails to resist it is frightened and struggles to hit you.'),
    F('intervention', 9, 'Müdahale', 'Intervention', 'Hükümlü dostuna vurursa hemen yetişir ve ona karşılık verirsin.', 'If the condemned hits an ally you rush in and strike back.'),
    F('relentless-pursuit', 13, 'Peşini Bırakmayan', 'Relentless Pursuit', 'Hükümlü kaçamaz; nerede olduğunu bilirsin ve peşinden gidersin.', 'The condemned cannot escape you.'),
    F('execution', 17, 'İnfaz', 'Execution', 'Hükümlüye bir kez, ölümcül bir vuruş yaparsın; zayıflamışsa bu vuruş onu öldürür.', 'Once, a deadly strike on the condemned; if weakened it dies.'),
], beceri=['insight'])
act(s, 'verdict', seviye=3, tur='bonus', kaynak={'id': 'imzaHukum', **PB}, hedef='enemy', menzilFt=60, tek=True,
    etki={'name': 'Hükümlü', 'sure': 10, 'icon': '⚖'}, ad='Hüküm', param={'bedavaDevir': True}, yz='hukum',
    not_='Sneak Attack d6 → d8: hükümlüye isabette Sneak Attack zarı başına +1 ek hasar (ortalama eşdeğer). Sürüm 27+: hükümlü düşünce yeni hüküm kullanım harcamaz (turda bir).')
act(s, 'final-warning', seviye=9, tur='action', kaynak={'id': 'imzaSonUyari', 'sayi': 1, 'yenilenme': 'short'}, hedef='enemy', menzilFt=30, yalnizIsaretli='verdict',
    save={'yetenek': 'wis', 'dc': ['dex']}, etki={'name': 'Son Uyarı', 'sure': 2, 'sureEfsanevi': 1, 'grants': ['Frightened'], 'attackDisVs': '$actor', 'icon': '⚖'}, ad='Son Uyarı')
pas(s, 'intervention', 9, {'mudahale': {'menzilFt': 30}}, 'Tepki: hükümlü 30 ft içindeki dosta isabet ettirince hızın yarısı kadar yanına (fırsat saldırısı yok) ve tek silah saldırısı.', k54b=True)
pas(s, 'relentless-pursuit', 13, {'takip': {'bilFt': 60}}, '60 ft içindeki hükümlünün yeri bilinir (gizli/görünmez de hedef alınır); hükümlü yürüyüp uzaklaşınca tepkisiz hızın yarısı kadar peşinden (turda bir).', k54b=True)
pas(s, 'execution', 17, {'kaynak': {'id': 'imzaInfaz', 'sayi': 1, 'yenilenme': 'long'}}, 'Hükümlüye Sneak Attack isabetinde: zarlar en yüksek; canı Rogue seviyesi × 4 altındaysa ve efsanevi değilse CON kurtulması, başarısızsa ölür (kritik sayılmaz).')

# ---------------- Ranger: Cuggul Korucusu (eski Çiftçi; Görev KANCA-122) ----------------
# Kimlik `imza_ciftci` ve özellik/eylem kimlikleri aynı (eski kayıt). Yeniden adlandırılanların mekaniği aynı; Hasat: Orakla yalnız
# 121 ve altı savaşta (`eski122`), yerine Kök Sal; Savunma Sporu, Ağın Sezgisi, Ağla Bir yalnız 122+ (`k122`).
s = 'imza_ciftci'
sub(s, 'ranger', 'Cuggul Korucusu', 'Cuggul Warden', 'Mantar ağının bekçisi: sporlarıyla iyileştirir, zehirler ve kök saldırır', 'Warden of the fungal web: heals, poisons and roots with spores', [
    F('farm-lore', 3, 'Ağ Bilgisi', 'Web Lore', 'Doğa (Nature) becerisinde uzmansın: yetkinlik bonusunun iki katı. Savaş dışı: Herbalism Kit (şifalı bitki takımı) kullanırsın.', 'Expertise in Nature: twice your proficiency bonus. Out of combat: Herbalism Kit proficiency.'),
    F('provisions', 3, 'Spor Kesesi', 'Spore Pouch', 'Uzun dinlenmede yeterlilik bonusun kadar spor toplarsın. Bonus eylemle bir spor harcarsın: Şifa Sporu (30 ft içinde bir dost ya da kendin 1d4 + WIS iyileşir) ya da Zehir Sporu (30 ft içinde bir düşmana 1d4 zehir hasarı; sonraki turuna dek hızı yarıya iner).', 'You gather spores equal to your proficiency bonus on a long rest. As a bonus action spend one: Healing Spore (an ally within 30 ft or you regains 1d4 + WIS) or Poison Spore (a foe within 30 ft takes 1d4 Poison damage and has half speed until its next turn).'),
    F('defensive-spores', 7, 'Savunma Sporu', 'Defensive Spores', 'Yakın dövüşte hasar aldığında tepkinle bir spor harcarsın: saldıran CON kurtulması yapar (DC 8 + yeterlilik + WIS); başaramazsa sonraki turunun sonuna dek Poisoned olur.', 'When melee damage hits you, use your reaction and one spore: the attacker makes a CON save (DC 8 + proficiency + WIS) or is Poisoned until the end of its next turn.'),
    F('harvest', 7, 'Spor Bulutu', 'Spore Cloud', 'Bonus eylemle iki spor harcarsın (turda bir): Şifa Bulutu (30 ft içindeki dostlar 2d6 + WIS iyileşir), Kök Sal (yanındaki düşmanlar STR kurtulması yapar; başaramayan sonraki turunun sonuna dek Restrained) ya da Spor Saç (yanındaki düşmanlar CON kurtulması yapar: 2d6 zehir hasarı ve 2 tur Poisoned; başarıda yarı hasar, durum yok).', 'As a bonus action spend two spores (once per turn): Healing Cloud (allies within 30 ft regain 2d6 + WIS), Take Root (adjacent foes make a STR save or are Restrained until the end of their next turn) or Spore Burst (adjacent foes make a CON save: 2d6 Poison damage and Poisoned for 2 rounds; half damage and no condition on a success).'),
    F('spore-hardened', 7, 'Mantar Kanı', 'Fungal Blood', 'Zehir hasarına ve Poisoned durumuna bağışıksın.', 'You are immune to Poison damage and the Poisoned condition.'),
    F('bounty', 11, 'Olgun Spor', 'Ripe Spores', "Spor zarların 1d8 olur; Şifa Sporu ayrıca 10 tur zehir direnci ve Poisoned'a karşı kurtulma avantajı verir.", 'Your spore dice become 1d8; Healing Spore also grants Poison resistance and advantage on saves against Poisoned for 10 rounds.'),
    F('web-sense', 11, 'Ağın Sezgisi', 'Web Sense', '30 ft titreşim algısı (Tremorsense): yere değen yaratıkları mantar ağı üzerinden sezersin; yer altındakileri hedef alabilir, ikiniz de yere değerken gizlenmiş yaratığın yerini bilirsin.', '30 ft Tremorsense: you sense creatures touching the ground through the fungal web; you can target burrowed ones and know where a hidden creature is while you both touch the ground.', 'calisir'),
    F('one-with-web', 15, 'Ağla Bir', 'One with the Web', 'Uzun dinlenmede bir kez, eylemle 1 dakika (10 tur) boyunca seninle yürüyen 15 ft spor aurası: auradaki düşmanlar kendi turlarının başında CON kurtulması yapar (başaramayan 2d6 zehir hasarı alır ve 1 tur Poisoned olur), dostlar 1d8 iyileşir.', 'Once per long rest, as an action, a 15 ft spore aura moves with you for 1 minute (10 rounds): foes in it make a CON save at the start of their turns (2d6 Poison damage and Poisoned for 1 round on a failure), allies regain 1d8.'),
], beceri=['nature'], uzmanlik=['nature'], eskiAd={'tr': 'Çiftçi', 'en': 'Farmer'})
URUN = {'id': 'imzaUrun', 'sayi': 'pb', 'yenilenme': 'long'}
act(s, 'grain', seviye=3, tur='bonus', kaynak=URUN, hedef='allyOrSelf', menzilFt=30, iyilestir={'3': '1d4+$wis', '11': '1d8+$wis'},
    etkiSeviye={'11': {'name': 'Olgun Spor', 'sure': 10, 'resist': ['poison'], 'saveAdvVs': ['Poisoned'], 'icon': '🍄'}}, ad='Şifa Sporu', ozellikAdi='provisions')
act(s, 'fungus', seviye=3, tur='bonus', kaynak=URUN, hedef='enemy', menzilFt=30, hasar={'zar': {'3': '1d4', '11': '1d8'}, 'tur': 'poison'},
    etki={'name': 'Zehir Sporu', 'sure': 1, 'speedMult': 0.5, 'icon': '🍄'}, ad='Zehir Sporu', ozellikAdi='provisions')
act(s, 'feed', seviye=7, tur='bonus', kaynak=URUN, maliyet=2, hedef='allies', yaricapFt=30, kendisi=True, iyilestir={'7': '2d6+$wis'}, ad='Spor Bulutu: Şifa Bulutu', ozellikAdi='harvest')
act(s, 'scythe', seviye=7, tur='bonus', kaynak=URUN, maliyet=2, hedef='adjEnemies', save={'yetenek': 'dex', 'dc': ['wis']}, yari=True,
    hasar={'zar': {'7': '2d6+$wis'}, 'tur': 'slashing'}, ad='Hasat: Orakla', ozellikAdi='harvest', eski122=True, not_='Yalnız 121 ve altı savaş (eski Çiftçi); 122+ yerine Kök Sal.')
act(s, 'root', seviye=7, tur='bonus', kaynak=URUN, maliyet=2, hedef='adjEnemies', save={'yetenek': 'str', 'dc': ['wis']},
    etki={'name': 'Kök Sal', 'sure': 1, 'grants': ['Restrained'], 'icon': '🌱'}, ad='Spor Bulutu: Kök Sal', ozellikAdi='harvest', k122=True,
    not_='Restrained 1 tur (sonraki turunun sonuna dek; tur sınırlı süre).')
act(s, 'spores', seviye=7, tur='bonus', kaynak=URUN, maliyet=2, hedef='adjEnemies', save={'yetenek': 'con', 'dc': ['wis']}, yari=True,
    hasar={'zar': {'7': '2d6'}, 'tur': 'poison'}, etki={'name': 'Spor Saç', 'sure': 2, 'grants': ['Poisoned'], 'icon': '🍄'}, ad='Spor Bulutu: Spor Saç', ozellikAdi='harvest',
    not_='"En az bir Mantar" koşulu yok (ürün türü ayrımı tutulmaz; tek sayaç).')
act(s, 'one-with-web', seviye=15, tur='action', kaynak={'id': 'imzaAglaBir', 'sayi': 1, 'yenilenme': 'long'}, hedef='self', ad='Ağla Bir', yz='aglaBir', k122=True,
    kendiEtki={'name': 'Ağla Bir', 'sure': 10, 'icon': '🍄', 'auras': [
        {'id': 'agla-bir', 'name': 'Ağla Bir', 'radiusFt': 15, 'filter': 'enemies', 'trigger': 'turnStart', 'save': {'ability': 'con', 'dcAb': ['wis']}, 'cesaret': 0,
         'effect': {'kind': 'effect', 'rounds': 1, 'dice': '2d6', 'type': 'poison', 'effect': {'name': 'Ağla Bir', 'grants': ['Poisoned'], 'icon': '🍄'}}},
        {'id': 'agla-bir-sifa', 'name': 'Ağla Bir', 'radiusFt': 15, 'filter': 'allies', 'trigger': 'turnStart', 'effect': {'kind': 'heal', 'dice': '1d8'}}]},
    not_='15 ft aura 10 tur seninle yürür; tur başı düşmana CON kurtulması (Cesaret yok), dostlara 1d8 iyileşme (sen dahil).')
pas(s, 'spore-hardened', 7, {'name': 'Mantar Kanı', 'immune': ['Poisoned'], 'immuneDamage': ['poison'], 'icon': '🍄'})
pas(s, 'defensive-spores', 7, {'savunmaSporu': {'kaynak': 'imzaUrun', 'maliyet': 1, 'save': 'con', 'dc': ['wis'], 'durum': 'Poisoned', 'sure': 1}},
    'Tepki (src/battle/imza122.ts): yakın dövüş isabetiyle hasar alınca 1 spor; saldırana CON kurtulması, başarısızsa sonraki turunun sonuna dek Poisoned.', k122=True)
pas(s, 'web-sense', 11, {'duyular': {'tremorsense': 30}},
    'Savaşçının duyularına 30 ft Tremorsense (yer altındakini hedefleme, yapay zekâ); Görev TEMIZLIK-DND (137+): ikisi de yere değerken gizlenmişin yerini bilir (src/battle/imza122.ts webSenseKnows).', k122=True)

# ---------------- Ranger: Dalgıç (Görev KANCA-122 B3; kural sürümü 122+) ----------------
# Yeni alt sınıf (ev kuralı değil, her zaman seçilebilir; cinsiyet kısıtı yok). Bütün eylem ve pasifler 122+ savaşta; mekanik
# `src/battle/imza122.ts` (zıpkın, Halatı Çek, Vurgun, Ağ At) ve ortak etki alanları (swim, climb, waterBreathing, suAltiSaldiri,
# normalTiles, escapeAdv, darkvisionPlus). Kaynak belge docs/imza-alt-siniflar/imza-ranger-dalgic.md.
s = 'imza_dalgic'
sub(s, 'ranger', 'Dalgıç', 'Diver', 'Derinlerin avcısı: zıpkın, halat ve ağla dövüşür', 'Hunter of the deep: fights with harpoon, line and net', [
    F('deep-breath', 3, 'Derin Nefes', 'Deep Breath', 'Yüzme hızın yürüme hızına eşittir; su altında nefesin tükenmez (boğulmazsın); batıkken silah saldırılarında su altı dezavantajı yoktur; çok derin su seni durdurmaz.', 'Your swimming speed equals your walking speed; you never run out of breath underwater; while submerged your weapon attacks have no underwater disadvantage; very deep water does not stop you.'),
    F('harpoon-gun', 3, 'Zıpkın Tabancası', 'Harpoon Gun', 'Tabanca kabzalı, yaylı ve halatlı zıpkın fırlatıcın bu özellikle tırmanma aracındır (ateşli silah değil); savaşta attığın zıpkın tabancası ayrı bir silahtır, Donanım\'dan kuşanılır. Zıpkını saplayıp halatla kendini çekerek tırmanırsın: yürüme hızına eşit tırmanma hızın vardır; duvar, sur ve uçurumda tırmanma kontrolü atmazsın.', 'Your pistol-gripped, spring-loaded, line-fed harpoon launcher is your climbing gear with this feature (not a firearm); the harpoon gun you fire in combat is a separate weapon, equipped from Equipment. You climb by planting the harpoon and hauling yourself up: you have a climbing speed equal to your walking speed and make no climbing checks on walls, ramparts and cliffs.'),
    F('harpoon', 3, 'Zıpkın', 'Harpoon', "Turda bir kez silah saldırın isabet edince hedef 1d6 ek delici hasar alır ve zıpkınlı olur: senin bir sonraki turunun sonuna dek senden 30 ft'ten fazla uzaklaşamaz. Aynı anda tek zıpkınlı hedefin olur.", 'Once per turn when your weapon attack hits, the target takes 1d6 extra piercing damage and is harpooned: until the end of your next turn it cannot move more than 30 ft away from you. You can have one harpooned target at a time.'),
    F('reel-in', 3, 'Halatı Çek', 'Reel In', "Bonus eylemle halatı çekersin: zıpkınlı hedef STR kurtulması yapar (DC 8 + yeterlilik + WIS); başaramayan Large ya da daha küçük hedef 15 ft sana doğru çekilir. Hedef Huge ya da daha büyükse kurtulma olmaz: sen ona doğru 15 ft çekilirsin ve bu hareket fırsat saldırısı tetiklemez.", 'As a bonus action you reel in: the harpooned target makes a STR save (DC 8 + proficiency + WIS); a Large or smaller target that fails is pulled 15 ft toward you. If the target is Huge or larger there is no save: you are pulled 15 ft toward it, and this movement provokes no opportunity attacks.'),
    F('diver-spells', 3, 'Dalgıç Büyüleri', 'Diver Spells', 'Her zaman hazır büyüler: 3. seviyede Fog Cloud, 5. Silence, 9. Water Breathing, 13. Control Water, 17. Cone of Cold.', 'Always prepared spells: Fog Cloud at 3rd level, Silence at 5th, Water Breathing at 9th, Control Water at 13th, Cone of Cold at 17th.'),
    F('pressure-born', 7, 'Basınca Alışkın', 'Pressure-Born', "Soğuk hasarına dirençlisin; Grappled ve Restrained durumundan kurtulma kontrollerinde avantajlısın; sığ su, çamur ve bataklık zemini sana ek hareket maliyeti getirmez; 60 ft karanlık görüşün olur (zaten varsa +30 ft).", 'You resist cold damage; you have advantage on checks to escape the Grappled and Restrained conditions; shallow water, mud and swamp cost you no extra movement; you gain 60 ft darkvision (+30 ft if you already have it).'),
    F('net-cast', 7, 'Ağ At', 'Cast Net', "Bonus eylemle 15 ft içindeki Large ya da daha küçük bir yaratığa ağ atarsın: DEX kurtulması (aynı DC); başaramayan 1 dakika Restrained olur. Ağdaki yaratık eylemiyle aynı DC'ye karşı STR (Athletics) kontrolüyle kurtulur. WIS değiştiricin kadar kullanım (en az 1), uzun dinlenmede yenilenir.", 'As a bonus action you throw a net at a Large or smaller creature within 15 ft: DEX save (same DC); on a failure it is Restrained for 1 minute. A netted creature escapes with an action and a STR (Athletics) check against the same DC. Uses equal to your WIS modifier (minimum 1), regained on a long rest.'),
    F('twin-line', 11, 'Çift Halat', 'Twin Line', 'Zıpkın turda iki kez ayrı hedeflere işler ve ek hasarı 1d8 olur; aynı anda iki zıpkınlı hedefin olabilir. Halatı Çek ikisini birden çeker (her biri ayrı kurtulur).', 'Harpoon applies twice per turn to different targets and its extra damage becomes 1d8; you can have two harpooned targets at a time. Reel In pulls both (each saves separately).'),
    F('vurgun', 15, 'Vurgun', 'The Bends', 'Halatı Çek ile çektiğin hedefe vurgun indirebilirsin: CON kurtulması (aynı DC); başaramayan 4d8 kuvvet hasarı alır ve bir sonraki turunun sonuna dek Stunned olur, başaran yarı hasar alır. Kullanıp kullanmayacağın çekme başarılı olunca sorulur. WIS değiştiricin kadar kullanım (en az 1), uzun dinlenmede yenilenir.', 'When Reel In pulls a target you can inflict the bends: CON save (same DC); on a failure it takes 4d8 force damage and is Stunned until the end of its next turn, on a success half damage. You are asked once the pull succeeds. Uses equal to your WIS modifier (minimum 1), regained on a long rest.'),
], kural=False)
act(s, 'reel-in', seviye=3, tur='bonus', hedef='self', ozel='halat', ad='Halatı Çek', yz='halat', k122=True,
    not_='Zıpkınlı hedef(ler): L ve küçüğü STR kurtulamazsa 15 ft çekilir; H ve büyüğüne Dalgıç 15 ft çekilir (fırsat saldırısı yok). 15+: çekilen hedefe Vurgun sorulur.')
act(s, 'net-cast', seviye=7, tur='bonus', kaynak={'id': 'imzaAg', 'sayi': 'wis', 'yenilenme': 'long'}, hedef='enemy', menzilFt=15,
    save={'yetenek': 'dex', 'dc': ['wis']}, ozel='ag', param={'boyutEnCok': 'L', 'sure': 10}, ad='Ağ At', yz='agAt', k122=True,
    not_='Large ve küçüğü; başarısız DEX: 10 tur Restrained, eylemle STR (Athletics) kurtulma aynı DC (escapeCheck).')
pas(s, 'deep-breath', 3, {'name': 'Derin Nefes', 'swim': True, 'waterBreathing': True, 'suAltiSaldiri': True, 'normalTiles': ['w'], 'icon': '🤿'},
    'Yüzme hızı (etki `swim`: derin su sınırı, yüzücü), su soluma (nefes sayacı yok), batıkken silah saldırısında su altı dezavantajı yok (menzil ötesi ıska kalır), derin suda zorlu arazi yok (yüzme).', k122=True)
pas(s, 'harpoon-gun', 3, {'name': 'Zıpkın Tabancası', 'climb': True, 'icon': '🪝'}, 'Tırmanma hızı (etki `climb`): tırmanma kontrolü yok.', k122=True)
pas(s, 'harpoon', 3, {'zipkin': {'zar': {'3': '1d6', '11': '1d8'}, 'tur': 'piercing', 'tasmaFt': 30, 'hedef': {'3': 1, '11': 2}, 'cekFt': 15, 'save': 'str', 'dc': ['wis']}},
    'İsabet kancası (imzaHit → imza122.ts): turda bir (11+: iki, ayrı hedef), tasma etkisi Dalgıç\'ın sonraki turunun sonuna dek.', k122=True)
pas(s, 'diver-spells', 3, {'alwaysPrepared': {'3': ['Fog Cloud'], '5': ['Silence'], '9': ['Water Breathing'], '13': ['Control Water'], '17': ['Cone of Cold']}})
pas(s, 'pressure-born', 7, {'name': 'Basınca Alışkın', 'resist': ['cold'], 'escapeAdv': True, 'normalTiles': ['n', 'b'], 'darkvisionPlus': {'yoksa': 60, 'varsa': 30}, 'icon': '🌊'},
    'Soğuk direnci, kurtulma kontrolünde avantaj (yakalama ve escapeCheck), sığ su/çamur/batakta zorlu arazi yok, karanlık görüş 60 (varsa +30).', k122=True)
pas(s, 'vurgun', 15, {'vurgun': {'zar': '4d8', 'tur': 'force', 'save': 'con', 'dc': ['wis']}, 'kaynak': {'id': 'imzaVurgun', 'sayi': 'wis', 'yenilenme': 'long'}},
    'Halatı Çek ile çekilen hedefe (seçim istemi; yapay zekâ canı en yüksek zıpkınlıya).', k122=True)

# ---------------- Görev UC-ALT-SINIF (kural sürümü 228+): Dans Koleji, Binbir Suret, Glargin ----------------
# Mekanik: src/battle/imzaDans.ts, imzaSuret.ts, imzaGlargin.ts. Kaynak belgeler docs/imza-alt-siniflar/imza-{bard-dans,warlock-binbir-suret,warlock-glargin}.md.

# ---------------- Bard: Dans Koleji ----------------
s = 'imza_dans'
sub(s, 'bard', 'Dans Koleji', 'College of the Whirl', 'Savaşı dansa çevirir: eş seçer, yer değiştirir, adım attıkça hızlanır', 'Turns battle into a dance: picks a partner, trades places and quickens with every step', [
    F('partner', 3, 'Eş', 'Partner', "Bonus eylemle 30 ft içindeki birini 1 dakikalığına eşin yaparsın; aynı anda tek eşin olur. Dost eş: kendi turunda bir kez, aranızda en çok 30 ft varken 5 ft hareket harcayıp onunla yer değiştirirsin; bu fırsat saldırısı doğurmaz. Düşman eş: WIS kurtulması yapar (DC 8 + yeterlilik + CHA); başaramazsa senden başkasına saldırıları dezavantajlı olur. Yeterlilik bonusun kadar kullanım, uzun dinlenmede yenilenir.",
      "As a bonus action you make someone within 30 ft your partner for 1 minute; you have one partner at a time. Allied partner: once on each of your turns, while within 30 ft of each other, you spend 5 ft of movement to swap places; this provokes no opportunity attacks. Enemy partner: it makes a WIS save (DC 8 + proficiency + CHA); on a failure its attacks against anyone but you have disadvantage. Uses equal to your proficiency bonus, regained on a long rest."),
    F('stage-arms', 3, 'Sahne Silahları', 'Stage Arms', 'Finesse özelliği olan Martial yakın dövüş silahlarında yetkinsin.', 'You are proficient with Martial melee weapons that have the Finesse property.'),
    F('rhythm', 3, 'Ritim', 'Rhythm', 'Kendi turunda en az 15 ft yürürsen 1 Ritim kazanırsın (en çok 3). Her Ritim saldırı zarlarına +1 ekler. Savaşa 1 Ritimle başlarsın. Hiç yürümeden biten turun 1 Ritim düşürür.', 'If you walk at least 15 ft on your turn you gain 1 Rhythm (maximum 3). Each Rhythm adds +1 to your attack rolls. You start a battle with 1 Rhythm. A turn that ends without any walking costs you 1 Rhythm.'),
    F('give-tempo', 6, 'Tempo Ver', 'Set the Tempo', 'Bonus eylemle 3 Ritim harcarsın: dost eşin, kullanım harcamadan Bardic Inspiration zarı alır.', 'As a bonus action you spend 3 Rhythm: your allied partner gains a Bardic Inspiration die without expending a use.'),
    F('extra-attack', 6, 'Extra Attack', 'Extra Attack', 'Attack eylemini yaptığında iki kez saldırırsın. Başka bir Extra Attack ile toplanmaz.', 'When you take the Attack action you attack twice. It does not add up with another Extra Attack.'),
    F('grand-finale', 14, 'Büyük Final', 'Grand Finale', 'Eylemle bütün Ritmini harcarsın (en az 1). 30 ft içindeki düşmanlar WIS kurtulması yapar (DC 8 + yeterlilik + CHA): başaramayan, Ritim başına 2d8 Psychic hasar alır ve Prone olur; başaran yarım hasar alır. Uzun dinlenmede bir kez.', 'As an action you spend all your Rhythm (at least 1). Enemies within 30 ft make a WIS save (DC 8 + proficiency + CHA): on a failure they take 2d8 Psychic damage per Rhythm and fall Prone; on a success they take half damage. Once per long rest.'),
], kural=False)
for f_ in alt[-1]['features']:
    if f_['id'] == 'stage-arms':
        f_['effect'] = {'type': 'passive', 'status': 'ok', 'cevikHarp': True, 'yeni229': True}
    if f_['id'] == 'extra-attack':
        f_['effect'] = {'type': 'passive', 'status': 'ok', 'stat': 'attacksPerAction', 'value': 2, 'yeni229': True}
ES = {'id': 'imzaDansEs', 'sayi': 'pb', 'yenilenme': 'long'}
act(s, 'partner-ally', seviye=3, tur='bonus', kaynak=ES, hedef='ally', menzilFt=30, etki={'name': 'Dans Eşi', 'sure': 10, 'icon': '💃'}, param={'tekAd': 'Dans Eşi'},
    ad='Eş: Dost', ozellikAdi='partner', yz='dansDost', k228=True, not_='Tek eş: yenisi eskisini bitirir.')
act(s, 'partner-foe', seviye=3, tur='bonus', kaynak=ES, hedef='enemy', menzilFt=30, save={'yetenek': 'wis', 'dc': ['cha']}, etki={'name': 'Dans Eşi', 'sure': 10, 'tauntBy': '$actor', 'icon': '💃'},
    param={'tekAd': 'Dans Eşi'}, ad='Eş: Düşman', ozellikAdi='partner', yz='dansDusman', k228=True, not_='Tutmazsa eş olmaz; kullanım harcanır.')
act(s, 'swap-places', seviye=3, tur='free', hedef='self', ozel='dansDegis', param={'menzilFt': 30, 'bedelFt': 5}, ad='Eşinle yer değiştir', ozellikAdi='partner', yz='dansDegis', k228=True,
    not_='Turda bir; iki gövde de yeni yerine sığmalı.')
act(s, 'give-tempo', seviye=6, tur='bonus', hedef='self', ozel='dansTempo', param={'ritim': 3}, ad='Tempo Ver', yz='dansTempo', k228=True)
act(s, 'grand-finale', seviye=14, tur='action', kaynak={'id': 'imzaDansFinal', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemies', yaricapFt=30, save={'yetenek': 'wis', 'dc': ['cha']}, yari=True,
    hasar={'zar': {'14': '$ritim2d8'}, 'tur': 'psychic'}, param={'tekZar': True, 'yereSer': True, 'ritimEnAz': 1, 'ritimBiter': True}, ad='Büyük Final', yz='dansFinal', k228=True,
    not_='Hasar zarı bir kez atılır (Ritim × 2d8).')
pas(s, 'rhythm', 3, {'ritim': {'yolFt': 15, 'enCok': 3, 'saldiri': 1}}, 'Yürüyüş (moved) sayılır; 15 ft dolunca hemen +1 (turda bir). Hiç yürümeden biten tur 1 düşürür (228: sıfırlar); savaş 1 ile başlar (229+).', k228=True)

# ---------------- Warlock: Binbir Suret ----------------
s = 'imza_binbir_suret'
sub(s, 'warlock', 'Binbir Suret', 'Thousand Faces', 'Hamin Biçimlenemeyen Sima: kendi yüzü olmayan, üstünde gördüğü yüzler beliren kozmik bir kütle. Sana suret verir, karşılığında kendi yüzünü unutturur.', 'Your patron is the Unshapen Visage: a cosmic mass with no face of its own, on which every face it has seen surfaces. It grants you guises and, in return, makes you forget your own face.', [
    F('borrowed-face', 3, 'Ödünç Yüz', 'Borrowed Face', 'Bonus eylemle, dilediğin kadar, gördüğün birinin yüzünü ve sesini alırsın; değerlerin ve eşyan değişmez. Bu hâldeyken CHA kontrollerin avantajlıdır. Deception ve Insight becerilerinde yetkinsin.', 'As a bonus action, as often as you like, you take on the face and voice of someone you can see; your statistics and gear do not change. While in this guise you have advantage on CHA checks. You are proficient in Deception and Insight.'),
    F('beguile', 3, 'Kandırma', 'Beguile', '30 ft içindeki bir düşmana bonus eylemle: WIS kurtulması (DC 8 + yeterlilik + CHA). Başaramayan seni dost sanır; sen ona saldırana ya da zarar verene dek (en çok 1 dakika) sana saldıramaz. Yeterlilik bonusun kadar kullanım, uzun dinlenmede yenilenir.', 'As a bonus action against an enemy within 30 ft: WIS save (DC 8 + proficiency + CHA). On a failure it takes you for a friend and cannot attack you until you attack or harm it (1 minute at most). Uses equal to your proficiency bonus, regained on a long rest.'),
    F('guise-spells', 3, 'Suret Büyüleri', 'Guise Spells', 'Her zaman hazır büyüler: 3. seviyede Disguise Self, Alter Self, Invisibility, Detect Thoughts; 7. Polymorph, Greater Invisibility; 9. Mislead, Dominate Person.', 'Always prepared spells: Disguise Self, Alter Self, Invisibility, Detect Thoughts at 3rd level; Polymorph, Greater Invisibility at 7th; Mislead, Dominate Person at 9th.'),
    F('wrong-person', 6, 'Yanlış Kişi', 'Wrong Person', 'Sana isabet eden bir saldırıyı tepkinle 5 ft yanındaki başka bir düşmana çevirirsin: hasarı o alır. Kısa ya da uzun dinlenmede bir kez. Ayrıca savaşın ilk turunda saldırıların avantajlıdır.', 'When an attack hits you, you use your reaction to turn it onto another enemy within 5 ft of you: that enemy takes the damage. Once per short or long rest. In addition, your attacks have advantage during the first round of combat.'),
    F('nameless', 10, 'Kimliksiz', 'Nameless', 'Charmed olmazsın; bu, hasara karşı koruma sağlamaz. Kimse zihnini okuyamaz. Seni dost sanan birine ilk vuruşun avantajlıdır ve isabet ederse 3d8 ek Psychic hasar verir.', 'You cannot be Charmed; this does not protect you against damage. No one can read your mind. Your first strike against someone who takes you for a friend has advantage and, on a hit, deals 3d8 extra Psychic damage.'),
    F('true-visage', 14, 'Gerçek Suret', 'True Visage', 'Eylemle 30 ft içindeki bir düşmana altındaki yüzü gösterirsin: WIS kurtulması (DC 8 + yeterlilik + CHA). Başaramayan 8d10 Psychic hasar alır ve 1 dakika Frightened olur (her turunun sonunda yeniden dener); başaran yarım hasar alır. Uzun dinlenmede bir kez.', 'As an action you show an enemy within 30 ft the face beneath: WIS save (DC 8 + proficiency + CHA). On a failure it takes 8d10 Psychic damage and is Frightened for 1 minute (it repeats the save at the end of each of its turns); on a success it takes half damage. Once per long rest.'),
], beceri=['deception', 'insight'], kural=False)
act(s, 'borrowed-face', seviye=3, tur='bonus', hedef='gorulen', ozel='yuz', etki={'name': 'Ödünç Yüz', 'sure': 100000, 'checkAdv': ['cha'], 'icon': '🎭'}, ad='Ödünç Yüz', yz='yok', k228=True,
    not_='Görülen herhangi bir yaratık (taraf farkı yok); etki kendinde, yenisi eskisinin yerine.')
act(s, 'beguile', seviye=3, tur='bonus', kaynak={'id': 'imzaKandirma', 'sayi': 'pb', 'yenilenme': 'long'}, hedef='enemy', menzilFt=30, save={'yetenek': 'wis', 'dc': ['cha']},
    etki={'name': 'Kandırma', 'sure': 10, 'charm': True, 'icon': '🎭'}, ad='Kandırma', yz='kandirma', k228=True, not_='Charmed durumu değil; senin saldırın ya da hasarınla biter (dostunkiyle bitmez).')
act(s, 'true-visage', seviye=14, tur='action', kaynak={'id': 'imzaGercekSuret', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemy', menzilFt=30, save={'yetenek': 'wis', 'dc': ['cha']}, yari=True,
    hasar={'zar': {'14': '4d10'}, 'tur': 'psychic'}, etki={'name': 'Gerçek Suret', 'sure': 10, 'grants': ['Frightened'], 'repeatSave': {'ability': 'wis', 'dc': '$dc'}, 'icon': '👁'}, ad='Gerçek Suret', yz='gercekSuret', k228=True,
    s229={'hasar': {'zar': {'14': '8d10'}, 'tur': 'psychic'}})
pas(s, 'guise-spells', 3, {'alwaysPrepared': {'3': ['Disguise Self', 'Alter Self', 'Invisibility', 'Detect Thoughts'], '7': ['Polymorph', 'Greater Invisibility'], '9': ['Mislead', 'Dominate Person']}})
pas(s, 'wrong-person', 6, {'yanlisKisi': {'menzilFt': 5}, 'kaynak': {'id': 'imzaYanlisKisi', 'sayi': 1, 'yenilenme': 'short'}}, 'Tepki: isabet eden saldırının hasarı 5 ft içindeki başka bir düşmana; 1. turda bütün saldırılar avantajlı.', k228=True)
pas(s, 'nameless', 10, {'name': 'Kimliksiz', 'immune': ['Charmed'], 'icon': '🎭', 'kimliksiz': {'zar': '3d8', 'tur': 'psychic'}}, 'Charmed bağışıklığı; kandırılmış hedefe ilk vuruş avantajlı ve isabette +3d8 Psychic.', k228=True)

# ---------------- Warlock: Glargin ----------------
s = 'imza_glargin'
# Görev GLARGIN-MIDE (229+): Aç El zarı Warlock seviyesiyle; elde silah/kalkan/odak varken ve eller boşken (`zar`: 228 ve altı).
AC_EL_SILAHLI = {'3': '1d6', '5': '1d8', '11': '1d10', '17': '1d12'}
AC_EL_BOS = {'3': '1d8', '5': '1d10', '11': '1d12', '17': '2d8'}
sub(s, 'warlock', 'Glargin', 'de Glargin', 'Adını hamin Glargin\'den alırsın: sönmek üzere olan aç bir yıldız. Işığı, sıcaklığı ve büyüyü yutar, hiç doymaz; onunla anlaşan, açlığından pay alır.', 'You take your name from your patron Glargin: a starving star on the verge of going out. It swallows light, warmth and magic and is never full; whoever bargains with it takes a share of its hunger.', [
    F('bottomless-stomach', 3, 'Dipsiz Mide', 'Bottomless Stomach', "Başkasının yaptığı büyü, dostununki bile, sana işlemez ve midene gider: cantrip 1, öbür büyüler yapıldığı seviye kadar yer kaplar. Kendi büyün ve iksirler işler. Yutabildiğin en yüksek seviye: 3. seviyede 2, 5'te 3, 7'de 4, 9'da 5, 11'de 6, 13'te 7, 15'te 8, 17'de 9; daha güçlü büyü normal işler. Midenin aldığı en çok miktar CON puanındır. Midene sığmayan büyü tam işler, Unconscious olursun (1 dakika; hasar ya da eylemiyle sarsan biri uyandırır) ve kısa ya da uzun dinlenmeye dek büyü yutamazsın. Dinlenme mideni boşaltır. 0 HP iken miden çalışmaz: büyü yutulmaz, sana her zamanki gibi işler (dostunun iyileştirmesi seni kaldırır). Yutmadan önce bağışıklığın ve direncin sayılır: büyünün bütün hasar türlerine ve durumlarına bağışıksan büyü sana işlemez, midene de gitmez; yalnız bir kısmına bağışıksan o kısım sayılmaz. Kalan hasar türlerinin hepsine dirençliysen büyü yarı yer kaplar (yukarı yuvarlanır, en az 1); yutabileceğin seviye değişmez. Yalnız büyülere karşı: silah, nefes ve büyü olmayan hasar normal işler.",
      "A spell cast by anyone else, even an ally, has no effect on you and goes to your stomach: a cantrip takes up 1, any other spell takes up the level it was cast at. Your own spells and potions work. The highest level you can swallow: 2 at 3rd level, 3 at 5th, 4 at 7th, 5 at 9th, 6 at 11th, 7 at 13th, 8 at 15th, 9 at 17th; a stronger spell works normally. Your stomach holds as much as your CON score. A spell that does not fit works fully, you fall Unconscious (1 minute; damage or someone shaking you with an action wakes you) and you cannot swallow spells until a short or long rest. A rest empties your stomach. At 0 HP your stomach does not work: nothing is swallowed and spells affect you as usual (an ally\'s healing gets you up). Your immunities and resistances count before swallowing: if you are immune to every damage type and condition of a spell, it has no effect on you and does not go to your stomach; if you are immune to only part of it, that part does not count. If you resist all the remaining damage types, the spell takes up half the space (rounded up, at least 1); the highest level you can swallow does not change. This applies to spells only: weapons, breath attacks and non-spell damage work normally."),
    F('hungry-hand', 3, 'Aç El', 'Hungry Hand', "Silahsız vuruşun DEX Bludgeoning hasar verir; zarı Warlock seviyenle büyür. Elinde silah ya da kalkan varken: 3. seviyede 1d6, 5'te 1d8, 11'de 1d10, 17'de 1d12. İki elin de boşken: 1d8, 1d10, 1d12, 2d8. Eli yalnız elde tutulan silah, elde tutulan kalkan ve elde tutulan büyü odağı doldurur. Yakalama tutmak, eldiven, çantadaki silah ve kartında \"elini doldurmaz\" yazan eşya (küçük asa, yan silah yerindeki aile silahları, Katlanır Kalkan) boş eli bozmaz. Irkından, biçiminden ya da gövdenden gelen doğal silahın varsa bununla da çalışır: DEX kullanırsın, hasar türü doğal silahınki kalır, ortalaması büyük olan zar geçer (toplanmaz); biçimdeyken ellerin boş sayılır. Zırhsızken AC'n 10 + DEX + CON. 5. seviyeden sonra Attack eyleminde iki kez saldırırsın. Seviyeli büyü yapamazsın; bunun yerine Aç El isabetinden sonra bir Pact yuvası harcayıp yuva seviyesi başına 1d8 ek Force hasar verirsin (turda bir). Attack eylemini yaptığın turda bonus eylemle bir silahsız vuruş daha yaparsın. Bir turdaki ilk Aç El isabetinde yeterlilik bonusun kadar geçici HP kazanırsın.",
      "Your unarmed strike deals DEX Bludgeoning damage with a die that grows with your Warlock level. While holding a weapon or shield: 1d6 at 3rd level, 1d8 at 5th, 1d10 at 11th, 1d12 at 17th. With both hands empty: 1d8, 1d10, 1d12, 2d8. Only a held weapon, a held shield or a held spell focus fills a hand. Holding a grapple, gloves, weapons in your pack and items whose card says they don't fill your hand (the small wand, off weapon slot family weapons, the Folding Buckler) do not. If you have a natural weapon from your species, form or body it works with this too: you use DEX, the damage type stays the natural weapon's, and the die with the larger average applies (they do not add up); in a form your hands count as empty. While unarmored your AC is 10 + DEX + CON. From 5th level you attack twice with the Attack action. You cannot cast leveled spells; instead, after a Hungry Hand hit you can spend a Pact slot to deal 1d8 extra Force damage per slot level (once per turn). On a turn you take the Attack action you can make one more unarmed strike as a bonus action. On your first Hungry Hand hit in a turn you gain temporary HP equal to your proficiency bonus."),
    F('toughness', 3, 'Dayanıklılık', 'Toughness', "Azami canın Warlock seviyesi başına 2 artar.", "Your hit point maximum increases by 2 per Warlock level."),
    F('digest', 6, 'Hazım', 'Digest', 'Yuttuğun büyünün seviyesinin 3 katı kadar geçici HP kazanırsın. Kısa dinlenmede sen ve ekibin yeterlilik bonusun kadar geçici HP kazanır; bir sonraki savaşın başına dek sürer.', 'You gain temporary HP equal to 3 times the level of a spell you swallow. On a short rest you and your party gain temporary HP equal to your proficiency bonus; it lasts until the start of the next battle.'),
    F('belch', 6, 'Geğirti', 'Belch', 'Bonus eylemle midenden yeterlilik bonusun kadar yer boşaltırsın (en çok midendeki kadar). Hasar vermez. Mide boşken ve kilitliyken kullanılamaz. Kısa ya da uzun dinlenmede bir kez.', 'As a bonus action you free space in your stomach equal to your proficiency bonus (no more than what is in it). It deals no damage. Cannot be used while your stomach is empty or locked. Once per short or long rest.'),
    F('hunger-frenzy', 10, 'Açlık Krizi', 'Hunger Frenzy', "Bonus eylemle 1 dakika: Aç El vuruşların avantajlıdır ve verdiğin hasarın yarısı kadar iyileşirsin. Her turunun başında WIS kurtulması yaparsın (DC 15); başaramazsan en yakındaki yaratığa saldırırsın, dost bile olsa. Uzun dinlenmede bir kez.", 'As a bonus action for 1 minute: your Hungry Hand strikes have advantage and you heal half the damage you deal. At the start of each of your turns you make a WIS save (DC 15); on a failure you attack the nearest creature, even an ally. Once per long rest.'),
    F('regurgitate', 14, 'Geri Kusma', 'Regurgitate', "Eylemle midendekini 30 ft'lik bir koni olarak kusarsın: içindeki herkes DEX kurtulması yapar (DC 8 + yeterlilik + CON ya da CHA, yüksek olan). Midendeki her 2 doluluk için 1d6 Force hasar (en çok 10d6), başaran yarım alır; miden boşalır. Kısa ya da uzun dinlenmede bir kez.", 'As an action you spew what is in your stomach in a 30 ft cone: everyone in it makes a DEX save (DC 8 + proficiency + CON or CHA, whichever is higher). It deals 1d6 Force damage for every 2 points in your stomach (10d6 at most), half on a success; your stomach empties. Once per short or long rest.'),
], kural=False, buyuUyari={'tr': 'Seviyeli büyü yapamaz, dostunun iyileştirme büyüsü işlemez.', 'en': 'Cannot cast leveled spells, and an ally\'s healing spell does not work on you.'})
act(s, 'slot-force', seviye=3, tur='free', hedef='self', ozel='acElYuva', param={'zar': 'd8', 'tur': 'force'}, ad='Aç El: Yuva', ozellikAdi='hungry-hand', yz='acElYuva', k228=True,
    not_='Bu tur Aç El isabeti alan hedefe; en yüksek Pact yuvası; kritikte zarlar iki kat; turda bir.')
act(s, 'belch', seviye=6, tur='bonus', kaynak={'id': 'imzaGegirti', 'sayi': 1, 'yenilenme': 'short'}, hedef='self', ozel='gegirti', ad='Geğirti', yz='gegirti', k229=True)
act(s, 'hunger-frenzy', seviye=10, tur='bonus', kaynak={'id': 'imzaAclik', 'sayi': 1, 'yenilenme': 'long'}, hedef='self', kendiEtki={'name': 'Açlık Krizi', 'sure': 10, 'aclik': {'dc': 15}, 'icon': '🌑'}, ad='Açlık Krizi', yz='aclik', k228=True)
act(s, 'regurgitate', seviye=14, tur='action', kaynak={'id': 'imzaKusma', 'sayi': 1, 'yenilenme': 'short'}, hedef='hex', ozel='kusma', save={'yetenek': 'dex', 'dc': ['con', 'cha']}, yari=True,
    param={'boyFt': 30, 'enCokZar': 10}, hasar={'zar': {'14': '$mide2d6'}, 'tur': 'force'}, ad='Geri Kusma', yz='kusma', k228=True)
pas(s, 'bottomless-stomach', 3, {'yutma': {'seviye': {'3': 2, '5': 3, '7': 4, '9': 5, '11': 6, '13': 7, '15': 8, '17': 9}, 'bayginTur': 10}, 'kaynak': {'id': 'imzaMide', 'sayi': 'conScore', 'yenilenme': 'short'}},
    'Büyü süzgeci: komut sonunda (bossSavunma.ts ile aynı olay süzgeci), alan tetiğinde ve tepki büyüsünde. Kaynak midede kalan yerdir.', k228=True)
pas(s, 'bottomless-stomach', 3, {'yutmaKilidi': True, 'kaynak': {'id': 'imzaMideKilit', 'sayi': 1, 'yenilenme': 'short'}}, 'Taşınca harcanır; dinlenmeye dek yutma yok.', k228=True)
pas(s, 'hungry-hand', 3, {'acElGuc': {'bonusVurus': 1, 'geciciCan': 'pb', 'bosZar': AC_EL_BOS}}, 'Bonus vuruş: komut `bonus_strike` (Attack eyleminden sonra). Geçici can: turdaki ilk Aç El isabeti.', k228=True)
pas(s, 'digest', 6, {'hazim': {'carpan': 3}}, 'Kısa dinlenmede ekibe geçici HP: src/rules/hazim.ts.', k228=True)
alt[-1]['replaces'] = ['warlock:mystic-arcanum']  # Seviyeli büyü yok: Mystic Arcanum kalkar.
for f_ in alt[-1]['features']:
    if f_['id'] == 'hungry-hand':
        f_['effect'] = {'type': 'free', 'status': 'ok', 'acEl': {'zar': '1d6', 'silahli': AC_EL_SILAHLI, 'saldiri': {'5': 2}, 'zirhsizAc': ['dex', 'con']}}
    if f_['id'] == 'toughness':
        f_['effect'] = {'type': 'passive', 'status': 'ok', 'hpPerLevel': 2}

# ---------------- Sorcerer: Dunganga ----------------
s = 'imza_dunganga'
sub(s, 'sorcerer', 'Dunganga', 'Dunganga', 'Ninniyle uyutan, sepete atan', 'Lulls foes to sleep and baskets them', [
    F('lullaby-blood', 3, 'Ninni Kanı', 'Lullaby Blood', 'Uyku, korku ve kâbus büyüleri hep elinin altında. Bir ninni mırıldan: duyan düşmanlar uykulanır, yavaşlar ve vurmakta zorlanır. Hakların bitince ninni 1 Sorcery Point harcar.', 'Sleep, fear and nightmare spells are always at hand. Hum a lullaby: listening foes grow drowsy, slow and clumsy. Once your uses run out, the lullaby costs 1 Sorcery Point.'),
    F('basket', 6, 'Sepet', 'Basket', 'Bir düşmanı sepete at: direnemezse birkaç tur uykuya dalıp beklemek zorunda kalır; hasar uyandırır. Hakkın bitince 3 Sorcery Point harcar.', 'Toss a foe into the basket: if it fails to resist it falls asleep for a few rounds; damage wakes it. Once your use runs out, it costs 3 Sorcery Points.'),
    F('nightmare', 14, 'Kâbus', 'Nightmare', 'Uykudan, korkudan ve büyülenmeden (Charmed) etkilenmezsin; korkan düşmanlar her tur acı çeker. Ninni daha çok kişiye ulaşır.', 'Sleep, fear and charm (Charmed) do not affect you; frightened foes suffer each round. Your lullaby reaches more foes.'),
    F('call', 18, 'Dunganga Çağrısı', 'Call of Dunganga', '10 tur boyunca etrafını karanlık bir ninni sarar: içindeki düşmanlar uykulanır, acı çeker, can yenileyemez ve ölüm kurtulmasında zorlanır. Sürerken Sepet\'i bonus eylemle, aynı anda yeterlilik bonusun kadar düşmana atabilirsin.', 'For 10 rounds a dark lullaby surrounds you: foes grow drowsy, suffer, cannot heal and struggle on death saves. While it lasts you can use Basket as a bonus action, on as many foes at once as your proficiency bonus.'),
    F('standing-firm', 3, 'Cesaret', 'Standing Firm', 'Etkiye direnen yaratık, o etkiye 10 tur bağışık olur.', 'A creature that resists an effect is immune to it for 10 rounds.'),
])
UYKULU = {'name': 'Uykulu', 'sure': 1, 'speedMult': 0.5, 'attackDis': {}, 'icon': '💤'}
SP = 'sorceryPoints'
act(s, 'lullaby', seviye=3, tur='action', kaynak={'id': 'imzaNinni', **PB}, hedef='enemies', yaricapFt=30, enCok='$cha', enCokCarpan={'14': 2},
    save={'yetenek': 'wis', 'dc': ['cha'], 'dezVs': ['Frightened']}, cesaret=10, etki=UYKULU, ad='Ninni', ozellikAdi='lullaby-blood',
    yedek={'id': SP, 'maliyet': 1}, yz='kontrol', yzYaklas=True,
    not_='Sürüm 27+: ücretsiz kullanım bitince 1 Büyücülük Puanı. 14. seviyede 2 kat hedef ek puan istemeden (K50 yaklaşımı).')
SEPET = {'name': 'Sepet', 'sure': 2, 'sureEfsanevi': 1, 'grants': ['Incapacitated'], 'speedZero': True, 'breakOnDamage': True, 'icon': '🧺'}
# Sürüm 200+: hedef uyur (Unconscious): yakından vuruş kritik, hasar uyandırır.
SEPET_UYKU = {'etki': {**SEPET, 'grants': ['Incapacitated', 'Unconscious']}}
act(s, 'basket', seviye=6, tur='action', kaynak={'id': 'imzaSepet', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemy', menzilFt=30,
    save={'yetenek': 'wis', 'dc': ['cha'], 'dezVs': ['Frightened'], 'dezEtki': ['Uykulu']}, cesaret=10,
    etki=SEPET, metin=SEPET_UYKU, ad='Sepet',
    yedek={'id': SP, 'maliyet': 3}, param={'tekAd': 'Sepet', 'cagriEtki': 'imza:imza_dunganga/call-aura'}, yz='kontrol', yzYaklas=True,
    not_='Sürüm 27+: ücretsiz kullanım bitince 3 Büyücülük Puanı; aynı anda tek sepet (Dunganga Çağrısı sürerken yeterlilik kadar).')
act(s, 'basket-swift', seviye=18, tur='bonus', kaynak={'id': 'imzaSepet', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemy', menzilFt=30,
    save={'yetenek': 'wis', 'dc': ['cha'], 'dezVs': ['Frightened'], 'dezEtki': ['Uykulu']}, cesaret=10,
    etki=SEPET, metin=SEPET_UYKU, ad='Sepet (Çağrı)',
    yedek={'id': SP, 'maliyet': 3}, param={'tekAd': 'Sepet', 'cagriEtki': 'imza:imza_dunganga/call-aura', 'gerekEtki': 'imza:imza_dunganga/call-aura', 'gerekAd': 'Dunganga Çağrısı'},
    yz='kontrol', ozellikAdi='call', k54b=True, not_='Dunganga Çağrısı sürerken Sepet bonus eylemle.')
act(s, 'call', seviye=18, tur='action', kaynak={'id': 'imzaCagri', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemies', yaricapFt=30,
    save={'yetenek': 'wis', 'dc': ['cha']}, cesaret=10, hasar={'zar': {'18': '2d10'}, 'tur': 'psychic'}, hasarHep=True,
    etki={**UYKULU, 'sure': 10, 'noHeal': True}, ad='Dunganga Çağrısı', eski=True,
    not_='Sürüm 23–26: alan hareket etmez; yapıldığı anda 30 ft içindekiler bir kez kurtulma atar (başarısızsa 10 tur Uykulu + can yenileyemez).')
# Sürüm 27+: seninle hareket eden aura (K53 auraCore): tur başı WIS (başarısızsa Uykulu + 2d10 zihin), Ömür Elinde (can yenileyemez, ölüm save dezavantajı).
act(s, 'call-aura', seviye=18, tur='action', kaynak={'id': 'imzaCagri', 'sayi': 1, 'yenilenme': 'long'}, hedef='self', ad='Dunganga Çağrısı', ozellikAdi='call', yz='cagri', k54b=True,
    kendiEtki={'name': 'Dunganga Çağrısı', 'sure': 10, 'icon': '🌑', 'auras': [
        {'id': 'dunganga-cagri', 'name': 'Dunganga Çağrısı', 'radiusFt': 30, 'filter': 'enemies', 'trigger': 'turnStart', 'save': {'ability': 'wis', 'dcAb': ['cha']}, 'cesaret': 10,
         'effect': {'kind': 'effect', 'rounds': 1, 'dice': '2d10', 'type': 'psychic', 'effect': {'name': 'Uykulu', 'speedMult': 0.5, 'attackDis': {}, 'icon': '💤'}}},
        {'id': 'omur-elinde', 'name': 'Ömür Elinde', 'radiusFt': 30, 'filter': 'enemies', 'trigger': 'passive', 'effect': {'kind': 'noHeal'}},
        {'id': 'omur-elinde-olum', 'name': 'Ömür Elinde', 'radiusFt': 30, 'filter': 'enemies', 'trigger': 'passive', 'effect': {'kind': 'deathSaveDis'}}]},
    not_='30 ft aura 10 tur seninle hareket eder; Cesaret: kurtulan düşman 10 tur bağışık.')
pas(s, 'lullaby-blood', 3, {'alwaysPrepared': {'3': ['Sleep', 'Bane', 'Invisibility', 'Darkness', 'Fear', 'Hypnotic Pattern'], '7': ['Phantasmal Killer', 'Confusion'], '9': ['Dream', 'Modify Memory']}})
pas(s, 'nightmare', 14, {'name': 'Kâbus', 'immune': ['Frightened', 'Charmed', 'Unconscious'], 'icon': '🌙'}, 'Sürüm 27+: korkan düşmana tur başı hasar (Kâbus: Korku).')
pas(s, 'nightmare-dread', 14, {'name': 'Kâbus: Korku', 'icon': '🌙', 'auras': [
    {'id': 'kabus', 'name': 'Kâbus', 'radiusFt': 495, 'filter': 'enemies', 'trigger': 'turnStart', 'requires': 'Frightened', 'effect': {'kind': 'damage', 'dice': '1d10+$cha', 'type': 'psychic'}}]},
    'Frightened düşman kendi turunun başında 1d10 + CHA zihin hasarı (harita genelinde).', k54b=True)

# ---------------- Warlock: Astrolog ----------------
s = 'imza_astrolog'
sub(s, 'warlock', 'Astrolog', 'Astrologer', 'Yıldızlardan yazgı okuyan', 'Reads and bends fate from the stars', [
    F('expanded', 3, 'Genişletilmiş büyüler', 'Expanded Spells', 'Işık, ay ve kehanet büyülerin hep hazırdır.', 'Your light, moon and divination spells are always prepared.'),
    F('star-reading', 3, 'Yıldız Falı', 'Star Reading', 'Bir dostuna uğur, bir düşmanına uğursuzluk getir: ilk zarı (saldırı, kurtulma ya da yetenek kontrolü) daha iyi ya da daha kötü gelir.', 'Bring luck to an ally or ill luck to a foe: its first roll (attack, save or ability check) goes better or worse.'),
    F('sky-guide', 3, 'Gök Rehberi', 'Sky Guide', 'Arcana becerisinde ustasın. Açık havada partice uzun dinlenme bütün partiye +1 Moral verir (Moral açıkken).', 'You gain Arcana proficiency. A long rest taken together in the open air gives the whole party +1 Morale (with Morale on).', 'calisir'),
    # Görev ASTROLOG-BURC (231+): 12 burçtan biri (`data/burclar.json`, `src/battle/burc.ts`); seçim uzun dinlenmede değişir.
    F('zodiac-spirit', 3, 'Burç Ruhu', 'Zodiac Spirit', 'On iki burçtan birini seçersin; göksel ruhu savaşta yanında süzülür ve burcunun gücünü verir. Seçimini uzun dinlenmede değiştirebilirsin. Ruh hedef alınmaz, yer kaplamaz, sıra almaz; canın 0 iken ya da Incapacitated iken güç vermez.', 'Choose one of the twelve signs; its celestial spirit floats beside you in battle and grants the power of that sign. You can change your choice on a long rest. The spirit can’t be targeted, takes no space and no turn, and grants nothing while you are at 0 HP or Incapacitated.'),
    F('fate-turned', 6, 'Yazgı Değişir', 'Fate Turned', 'Bir dostuna isabet eden saldırıyı iskaya çevirirsin; karşılığında sonraki turunda vurmak zorlaşır.', 'Turn a hit on an ally into a miss; your own attacks suffer next turn.'),
    F('comet', 10, 'Kuyruklu Yıldız', 'Comet', 'Açık havada gökten yıldız düşür: alandakiler ışıkla yanar. Kapalı yerde çalışmaz.', 'Under open sky, call down a star: all in the area burn with light.'),
    F('seal-of-fate', 14, 'Yazgı Mührü', 'Seal of Fate', 'Açık havada bir düşmanın yazgısını mühürle: ona vurmak kolaylaşır, o ise zor kurtulur.', 'Under open sky, seal a foe’s fate: easier to hit, harder to resist.'),
], beceri=['arcana'])
act(s, 'luck', seviye=3, tur='bonus', kaynak={'id': 'imzaFal', **PB}, hedef='ally', menzilFt=60,
    etki={'name': 'Uğurlu', 'sure': 2, 'dice': {'die': '1d6', 'sign': 1, 'on': ['attack', 'save', 'check'], 'single': True}, 'icon': '⭐'}, ad='Yıldız Falı: Uğur', ozellikAdi='star-reading', eski28=True,
    not_='Avantaj yerine ilk zara +1d6 (tek kullanım).')
act(s, 'ill-luck', seviye=3, tur='bonus', kaynak={'id': 'imzaFal', **PB}, hedef='enemy', menzilFt=60, save={'yetenek': 'wis', 'dc': ['cha']},
    etki={'name': 'Uğursuz', 'sure': 2, 'dice': {'die': '1d6', 'sign': -1, 'on': ['attack', 'save', 'check'], 'single': True}, 'icon': '🌑'}, ad='Yıldız Falı: Uğursuzluk', ozellikAdi='star-reading', eski28=True,
    not_='Dezavantaj yerine ilk zardan −1d6 (tek kullanım).')
act(s, 'luck-2', seviye=3, tur='bonus', kaynak={'id': 'imzaFal', **PB}, hedef='ally', menzilFt=60, yz='fal',
    etki={'name': 'Uğurlu', 'sure': 2, 'firstRoll': {'mode': 'advantage', 'on': ['attack', 'save']}, 'icon': '⭐'}, ad='Yıldız Falı: Uğur', ozellikAdi='star-reading', k54c=True,
    metin={'etki': {'name': 'Uğurlu', 'sure': 2, 'firstRoll': {'mode': 'advantage', 'on': ['attack', 'save', 'check']}, 'icon': '⭐'}},
    not_='İlk saldırı ya da kurtulma zarı avantajlı; sürüm 200+ yetenek kontrolü de (src/battle/ilkZar.ts).')
act(s, 'ill-luck-2', seviye=3, tur='bonus', kaynak={'id': 'imzaFal', **PB}, hedef='enemy', menzilFt=60, save={'yetenek': 'wis', 'dc': ['cha']}, yz='falDusman',
    etki={'name': 'Uğursuz', 'sure': 2, 'firstRoll': {'mode': 'disadvantage', 'on': ['attack', 'save']}, 'icon': '🌑'}, ad='Yıldız Falı: Uğursuzluk', ozellikAdi='star-reading', k54c=True,
    metin={'etki': {'name': 'Uğursuz', 'sure': 2, 'firstRoll': {'mode': 'disadvantage', 'on': ['attack', 'save', 'check']}, 'icon': '🌑'}},
    not_='İlk saldırı ya da kurtulma zarı dezavantajlı; sürüm 200+ yetenek kontrolü de (src/battle/ilkZar.ts).')
act(s, 'comet', seviye=10, tur='action', kaynak={'id': 'imzaKuyruklu', 'sayi': 1, 'yenilenme': 'short'}, hedef='areaEnemies', menzilFt=120, yaricapFt=20, acikHava=True,
    save={'yetenek': 'dex', 'dc': ['cha']}, yari=True, hasar={'zar': {'10': '6d10'}, 'tur': 'radiant'}, ad='Kuyruklu Yıldız', dostlarDahil=True,
    not_='Merkez seçilen düşmanın altıgeni; alandaki dostlar da kurtulma atar.')
act(s, 'seal-of-fate', seviye=14, tur='action', kaynak={'id': 'imzaMuhur', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemy', menzilFt=60, acikHava=True,
    save={'yetenek': 'wis', 'dc': ['cha']}, efsaneviBasariSure=1,
    etki={'name': 'Yazgı Mührü', 'sure': 3, 'attackedAdv': True, 'dice': {'die': '$cha', 'sign': -1, 'on': ['save']}, 'icon': '🔯'}, ad='Yazgı Mührü', eski28=True,
    not_='Sürüm 23–27: kendiliğinden isabet yerine ona yapılan saldırılar avantajlı; dostlara ek hasar yok.')
act(s, 'seal-of-fate-2', seviye=14, tur='action', kaynak={'id': 'imzaMuhur', 'sayi': 1, 'yenilenme': 'long'}, hedef='enemy', menzilFt=60, acikHava=True, ozellikAdi='seal-of-fate',
    save={'yetenek': 'wis', 'dc': ['cha']}, efsaneviBasariSure=1,
    etki={'name': 'Yazgı Mührü', 'sure': 3, 'fateSeal': {'pb': '$pb'}, 'dice': {'die': '$cha', 'sign': -1, 'on': ['save']}, 'icon': '🔯'}, ad='Yazgı Mührü', k54c=True,
    not_='Her dostun mühürlüye turdaki ilk silah saldırısı kendiliğinden isabet (kritik değil); dostların isabetine +yeterlilik hasar; kurtulmalarına −CHA.')
BURC = json.load(open(os.path.join(ROOT, 'data', 'burclar.json'), encoding='utf-8'))
for f_ in alt[-1]['features']:
    if f_['id'] == 'zodiac-spirit':
        f_['effect'] = {'type': 'passive', 'status': 'ok', 'options': [{'id': b['id']} for b in BURC['burclar']], 'default': BURC['varsayilan']}
act(s, 'virgo-heal', seviye=3, tur='bonus', kaynak={'id': 'imzaBurcSifa', 'sayi': 'pb', 'yenilenme': 'long'}, hedef='allyOrSelf', menzilFt=30, iyilestir={'3': '1d6'},
    param={'burc': 'basak'}, ad='Burç Ruhu: Başak', ozellikAdi='zodiac-spirit', k231=True, not_='Yalnız Başak burcunu seçen Astrolog (`withImza` diğerlerinde eylemi ve kaynağı kaldırır).')
pas(s, 'fate-turned', 6, {'yazgi': {'menzilFt': 60, 'kaynak': 'imzaYazgi'}, 'kaynak': {'id': 'imzaYazgi', 'sayi': 1, 'yenilenme': 'long'}},
    'Tepki: 60 ft içindeki dosta isabet ıskalanmış sayılır; bedel: sonraki turunun sonuna dek saldırıların dezavantajlı.', k54c=True)
pas(s, 'expanded', 3, {'alwaysPrepared': {'3': ['Guiding Bolt', 'Faerie Fire', 'Augury', 'Moonbeam'], '5': ['Clairvoyance', 'Daylight'], '7': ['Divination', 'Guardian of Faith'], '9': ['Scrying', 'Flame Strike']}},
    'Genişletilmiş liste her zaman hazır sayılır (Warlock büyü seçiminde ayrı liste yok).')

# ---------------- Cleric: Birlik Manastırı (ev kuralı değil) ----------------
# 2026-11-19 (kullanıcı kararı): 17. seviye özelliğin adı 'Barış Azizi' / 'Saint of Peace' (eski 'Yıkılmaz Birlik'); kimlik ve etki aynı.
s = 'imza_birlik'
sub(s, 'cleric', 'Birlik Manastırı', 'Unity Monastery', 'Yükü paylaşan: bağ, ortak can', 'Shares the burden: bonds and a shared life pool', [
    F('forge-bond', 3, 'Bağ Kurma', 'Forge Bond', 'Kendini ve yakındaki üç dostunu birbirine bağlarsın, 10 tur sürer.', 'Bind yourself and up to three nearby allies together for 10 rounds.'),
    F('lend-shoulder', 3, 'Omuz Ver', 'Lend a Shoulder', 'Bağlı bir dost saldırıda, kurtulmada ya da kontrolde zar tutturamazsa yakınındaki (30 ft) bağlı bir dost tepkisiyle ona destek olur; destek yetiyorsa zar tutar.', 'When a bonded ally fails an attack, a save or a check, another bonded ally within 30 ft uses its reaction to steady it; if that is enough, the roll succeeds.'),
    F('vigil', 3, 'Teselli Nöbeti', 'Vigil of Solace', 'Bağlı dostların geçici can ve biraz cesaret (Moral açıkken) kazanır.', 'Bonded allies gain temporary HP and a little heart (with Morale on).'),
    F('shared-vitality', 6, 'Birlik Can Havuzu', 'Shared Vitality', 'Bağlı dostların canı tek bir havuzda toplanır, hasar havuzdan düşer. Dikkat: havuz biterse bağlı herkes ölür.', 'Bonded allies pool their HP; damage comes off the pool. Warning: if the pool empties, all of them die.'),
    F('common-cure', 8, 'Ortak Şifa', 'Common Cure', 'Bağlı birini iyileştirince diğer bağlı dostlar da biraz iyileşir (turda bir).', 'Healing one bonded ally heals the others a little (once per turn).'),
    F('unbroken-union', 17, 'Barış Azizi', 'Saint of Peace', 'Havuz bitecekken bir kez, seviyenin iki katı canla ayakta kalır (tepkini harcar) ve herkesin cesareti tazelenir (Moral açıkken).', 'Once, when the pool would empty, it holds at HP equal to twice your level (this spends your reaction) and everyone takes heart (with Morale on).'),
], kural=False)
act(s, 'forge-bond', seviye=3, tur='bonus', kaynak={'id': 'imzaBag', 'sayi': 'pb', 'yenilenme': 'long'}, hedef='allies', yaricapFt=30, kendisi=True, enCok=3, bag=True,
    etki={'name': 'Bağlı', 'sure': 10, 'icon': '🔗'}, ad='Bağ Kurma', yz='bag', not_='Rahip kendisini de bağlar (3 dosta ek); yeni bağ eskisini bitirir.')
act(s, 'vigil', seviye=3, tur='action', kullan={'id': 'channelDivinity', 'maliyet': 1}, hedef='bonded', tempHp='$lvl', moral=1, ad='Teselli Nöbeti', yz='nobet')
pas(s, 'lend-shoulder', 3, {'omuz': {'menzilFt': 30}}, 'Tepki (destek veren Bağlı dostun): başarısız kurtulmaya WIS (en az 1); yalnız başarıya çevirecekse kullanılır. Sürüm 200+: tutmayan saldırı zarına (doğal 1 hariç) ve kontrole de; destek verene sorulur.', k54b=True)
pas(s, 'common-cure', 8, {'ortakSifa': {'enAz': 1}}, 'Rahibin büyüsüyle (sürüm 200+: her iyileştirmesiyle) bir Bağlı dost iyileşince diğer Bağlı dostlar WIS (en az 1) can kazanır; turda bir; havuzdakilerin payı havuza.', k54b=True)
pas(s, 'unbroken-union', 17, {'yikilmaz': {'carpan': 2, 'kaynak': 'imzaBirlik'}, 'kaynak': {'id': 'imzaBirlik', 'sayi': 1, 'yenilenme': 'long'}},
    'Tepki (uzun dinlenmede 1): havuz 0\'a düşecekken 2 × seviye canla ayakta; Bağlı dostların Motivasyonu dolar. Bağ sayısının 6\'ya çıkması yok.', k54b=True)
act(s, 'shared-vitality', seviye=6, tur='action', kaynak={'id': 'imzaHavuz', 'sayi': 1, 'yenilenme': 'long'}, hedef='bonded', ozel='havuz', ad='Birlik Can Havuzu',
    uyari={'tr': 'Dikkat: havuz biterse bağlı herkes ölür.', 'en': 'Warning: if the pool empties, everyone bonded dies.'})

# ---------------- Barbarian: Geride Kalanın Yolu ----------------
s = 'imza_geride_kalan'
sub(s, 'barbarian', 'Geride Kalanın Yolu', 'Path of the Survivor', 'Yıpranmışlığından güç alan', 'Draws power from being worn down', [
    F('wounded-heart', 3, 'Yaralı Kalp', 'Wounded Heart', 'Umudun hiçbir zaman tam dolmaz; en çok üçte birine kadar toparlanırsın. Moral kapalıyken de umut puanın vardır: ilk kez yarı canın altına inince, kritik yiyince ve korkunca 1 azalır. Azaldıkça WIS ve CHA kurtulmaların, sonra korkuya ve büyülenmeye direncin zayıflar.', 'Your heart never fills; it recovers to a third at most. You have heart points even with Morale off: you lose 1 the first time you drop below half HP, when you suffer a critical hit and when you are Frightened. As they run low your WIS and CHA saves weaken, then your resistance to fear and charm.'),
    F('strength-of-the-worn', 3, 'Yıpranmışlığın Gücü', 'Strength of the Worn', 'Ne kadar yıpranmışsan, öfkeyle o kadar sert vurursun.', 'The more worn you are, the harder you hit in rage.'),
    F('standing-in-rage', 3, 'Öfkeyle Ayakta', 'Standing in Rage', 'Öfkedeyken umudun bitse bile yıkılmazsın; öfken bitince yıkılırsın: eylem yapamaz, yerinden kıpırdayamazsın. Moral kapalıyken bu çoğu zaman savaşın sonuna dek sürer.', 'While raging you do not break even at zero heart; when the rage ends you do: no actions and no movement. With Morale off this usually lasts until the battle ends.'),
    F('mourning-wrath', 6, 'Dostunun Yası', 'Mourning Wrath', 'Bir dostun düşünce öfken taşar: tepkinle hemen öfkelenir (öfke hakkın harcanmaz), dayanıklılık kazanırsın. Bedeli 1 umut puanı.', 'When an ally falls your rage overflows: as a reaction you rage at once (no use spent) and gain temporary HP. The price is 1 heart point.'),
    F('used-to-grief', 10, 'Alışkın Acı', 'Used to Grief', 'Yıpranmışlığın seni artık zayıflatmaz; ölümün eşiğinde daha dirençlisin.', 'Wear no longer weakens you; you resist death better.'),
    F('risen-from-ashes', 14, 'Küllerden Doğan', 'Risen from Ashes', 'Savaşta bir kez, ölecekken ayağa kalkarsın: bedava öfkelenirsin, 30 ft içindeki dostların da seviyen kadar geçici can (Moral açıkken bunun yerine +1 Moral) kazanır.', 'Once per battle, when you would drop, you rise: you rage for free and allies within 30 ft gain temporary HP equal to your level (with Morale on, +1 Morale instead).'),
])
pas(s, 'strength-of-the-worn', 3, {'yipranma': {'tavanBolen': 3, 'carpan': 0.5}}, 'Öfkedeyken silah isabetine +min(PB, ⌊eksik puan / 2⌋); puan Moral (tam mod) ya da yoksa sabit üçte bir (Yıpranma sayacı tutulmaz).')
pas(s, 'used-to-grief', 10, {'name': 'Alışkın Acı', 'deathSaveAdv': True, 'icon': '🔥'})
pas(s, 'risen-from-ashes', 14, {'name': 'Küllerden Doğan', 'deathWard': True, 'icon': '🔥'}, 'Sürüm 28+: tetiklenince öfkeye girer (kullanım harcamaz), 30 ft içindeki dostlar +1 Motivasyon (Moral açıkken) ya da seviye kadar geçici can.')
pas(s, 'wounded-heart', 3, {'yaraliKalp': {'bolen': 3}}, 'Moral/Yıpranma tavanı normal üst sınırın üçte biri (en az 1); Moral kapalıyken savaşta Yıpranma havuzu (dost düşmesi, korku, ilk kez yarı can, kritik −1; zafer +1).', k54c=True)
pas(s, 'standing-in-rage', 3, {'name': 'Öfkeyle Ayakta', 'rageHoldsMoral': True, 'icon': '🔥'}, 'Öfkedeyken 0 puanda çökmez; öfke bitince hâlâ 0 ise çöker.', k54c=True)
pas(s, 'mourning-wrath', 6, {'yas': {'menzilFt': 30, 'kaynak': 'imzaYas'}, 'kaynak': {'id': 'imzaYas', 'sayi': 'pb', 'yenilenme': 'long'}},
    'Tepki: 30 ft içindeki dost 0 HP (sürüm 200+: doğrudan ölse de) ya da Çökmüş: öfke (kullanım harcamaz) + 2 × seviye geçici can, 1 puan kaybı.', k54c=True)
pas(s, 'used-to-grief-2', 10, {'name': 'Alışkın Acı (ceza yok)', 'noMoralePenalty': True, 'icon': '🔥'}, 'Düşük puan cezaları işlemez.', k54c=True)

# ---------------- Bard: Şair Koleji ----------------
s = 'imza_sair'
sub(s, 'bard', 'Şair Koleji', 'College of Poets', 'Övgüyle kaldıran, hicivle sarsan', 'Lifts with praise, shakes with satire', [
    F('verse', 3, 'Mısra', 'Verse', 'Bardic Inspiration harcayıp bir dize söylersin: dostuna dayanıklılık ve umut (Moral açıkken) verir ya da düşmanı sözlerinle sarsar; direnemezse hasar görür ve bir sonraki saldırısını kötü yapar.', 'Spend a Bardic Inspiration to speak a verse: an ally gains resilience and heart (with Morale on), or a foe is shaken: if it fails to resist it takes damage and fumbles its next attack.'),
    F('pens-power', 3, 'Kalemin Gücü', "Pen's Power", 'İki beceri seçersin: onlarda ustalaşırsın; zaten usta olduğunda uzmanlık (Expertise) kazanırsın.', 'Choose two skills: you gain proficiency in them, or Expertise if you already have it.'),
    F('night-verse', 3, 'Gece Şiiri', 'Night Verse', 'Partice uzun dinlenmede şiir okursun: dostların +1 Moral kazanır (Moral açıkken; han zaten doldurur).', 'You recite when the party takes a long rest together: your allies gain +1 Morale (with Morale on; an inn already fills it).', 'calisir'),
    F('refrain', 6, 'Nakarat', 'Refrain', 'Dizen ikinci bir kişiye de ulaşır, ama etkisi daha zayıftır.', 'Your verse reaches a second target, more weakly.'),
    F('undying-verse', 14, 'Ölümsüz Dize', 'Undying Verse', 'Bir dostun ölecekken dizenle ayakta kalır.', 'An ally about to fall stays up with your verse.'),
    F('master-poet', 14, 'Usta Şair', 'Master Poet', 'Bir mısra için artık ilham zarı harcamazsın (kısa dinlenmede bir kez).', 'Once per short rest a verse costs no inspiration.'),
], beceriSecimi={'ozellik': 'pens-power', 'varsayilan': ['performance', 'history']})
act(s, 'praise', seviye=3, tur='bonus', kullan={'id': 'bardicInspiration', 'maliyet': 1}, hedef='ally', menzilFt=60, tempHp='$bardic+$cha', moral=1, ad='Mısra: Övgü', ozellikAdi='verse',
    param={'nakarat': True}, yz='ovgu', not_='Sürüm 28+ (6. seviye Nakarat): ilk hedefin 30 ft içindeki ikinci dosta yarım geçici can ve +1 Motivasyon.')
act(s, 'satire', seviye=3, tur='bonus', kullan={'id': 'bardicInspiration', 'maliyet': 1}, hedef='enemy', menzilFt=60, save={'yetenek': 'wis', 'dc': ['cha']},
    hasar={'zar': {'3': '$bardic+$cha'}, 'tur': 'psychic'}, etki={'name': 'Hiciv', 'sure': 1, 'attackDis': {'single': True}, 'icon': '📜'}, ad='Mısra: Hiciv', ozellikAdi='verse',
    param={'nakarat': True}, yz='hiciv', not_='Sürüm 28+ (Nakarat): ilk hedefin 30 ft içindeki ikinci düşmana aynı kurtulma, yarım hasar.')
USTA = {'id': 'imzaUstaSair', 'sayi': 1, 'yenilenme': 'short'}
act(s, 'praise-master', seviye=14, tur='bonus', kaynak=USTA, hedef='ally', menzilFt=60, tempHp='1d12+$cha', moral=1, ad='Mısra: Övgü (Usta Şair)', ozellikAdi='master-poet',
    param={'nakarat': True}, k54c=True, not_='Bardic Inspiration harcamaz; zar d12 (kısa dinlenmede 1).')
act(s, 'satire-master', seviye=14, tur='bonus', kaynak=USTA, hedef='enemy', menzilFt=60, save={'yetenek': 'wis', 'dc': ['cha']},
    hasar={'zar': {'14': '1d12+$cha'}, 'tur': 'psychic'}, etki={'name': 'Hiciv', 'sure': 1, 'attackDis': {'single': True}, 'icon': '📜'}, ad='Mısra: Hiciv (Usta Şair)', ozellikAdi='master-poet',
    param={'nakarat': True}, k54c=True, not_='Bardic Inspiration harcamaz; zar d12 (kısa dinlenmede 1).')
pas(s, 'refrain', 6, {'nakarat': {'menzilFt': 30}}, 'Mısra ilk hedefin 30 ft içindeki ikinci hedefe (aynı taraftan, en yakın) yarım etkiyle ulaşır.', k54c=True)
pas(s, 'undying-verse', 14, {'olumsuz': {'menzilFt': 60, 'kaynak': 'imzaOlumsuzDize'}, 'kaynak': {'id': 'imzaOlumsuzDize', 'sayi': 1, 'yenilenme': 'long'}},
    'Tepki: 60 ft içindeki dost 0 HP\'ye düşünce 1 HP + Bard seviyesi kadar geçici can (her hasar kaynağı). Savaş dışı Moral yönü Serüven kilitliyken yok.', k54c=True)

# ---------------- Monk: Yaşlı Bilge Disiplini ----------------
s = 'imza_bilge'
sub(s, 'monk', 'Yaşlı Bilge Disiplini', 'Elder Sage Discipline', 'Gücü sabrından gelen yaşlı usta', 'An old master whose power is patience', [
    F('elder-wisdom', 3, 'Yaşlı Bilgelik', 'Elder Wisdom', "İçgörü'de ustasın.", 'You gain Insight proficiency.'),
    F('mind-might', 3, 'Zihin Gücü', 'Mind Might', 'Zihninle bir düşmanı ya da bir nesneyi iter, çeker ya da yana kaydırırsın.', 'You push, pull or slide a foe or an object with your mind.'),
    F('patience', 3, 'Sabır', 'Patience', 'Bir düşman yakın dövüşte sana vurmayı kaçırırsa tepkinle karşılık verirsin.', 'When a foe misses you in melee, you strike back with your reaction.'),
    F('calm-word', 6, 'Sakin Söz', 'Calm Word', 'Bir dostunun ya da kendinin korkusunu ve büyülenmesini (Frightened, Charmed) dağıtır, cesaretini tazelersin (Moral açıkken).', 'End fear and charm (Frightened, Charmed) on an ally or yourself and lift their heart (with Morale on).'),
    F('greater-mind-might', 11, 'Zihin Gücü genişler', 'Greater Mind Might', 'Daha uzağa, istediğin yere taşırsın; bir nesneyi fırlatıp hedefe çarpabilirsin.', 'Move foes farther and anywhere; hurl an object at a target.'),
    F('nimble-elder', 11, 'Çevik Yaşlı', 'Nimble Elder', 'Daha hızlısın, kaçarken vurulmazsın.', 'You move faster and slip away unharmed.'),
    F('final-lesson', 17, 'Son Ders', 'Final Lesson', '10 tur boyunca dostların etrafında dinginlik yayılır: daha dirençli olurlar.', 'For 10 rounds calm spreads around your allies: they resist better.'),
], beceri=['insight'])
ZIHIN = dict(seviye=3, tur='bonus', kullan={'id': 'focus', 'maliyet': 1}, hedef='enemy', menzilFt=30, menzilSeviye={'3': 30, '11': 60}, save={'yetenek': 'str', 'dc': ['wis']},
    boyutEnCok='L', ozel='zihin', mesafe=10, ozellikAdi='mind-might')
# Sürüm 23–24 savaşında eski davranış: yalnız itme (`itme`); 25+ `ozel: zihin` (forcedMove kipleri, boyut sınırı).
act(s, 'mind-might', **{**ZIHIN, 'kip': 'push'}, itme=10, ad='Zihin Gücü: İt')
act(s, 'mind-pull', **{**ZIHIN, 'kip': 'pull'}, ad='Zihin Gücü: Çek', k54=True)
act(s, 'mind-slide', **{**ZIHIN, 'kip': 'slide'}, ad='Zihin Gücü: Yana kaydır', k54=True)
act(s, 'mind-object', seviye=3, tur='bonus', kullan={'id': 'focus', 'maliyet': 1}, hedef='hex', menzilFt=30, menzilSeviye={'3': 30, '11': 60}, ozel='zihinNesne', mesafe=10,
    agirlikSeviye={'3': ['hafif'], '11': ['hafif', 'orta']}, ad='Zihin Gücü: Nesne', ozellikAdi='mind-might', k54=True,
    not_='Nesne Monk\'tan uzağa itilir (50 lb = hafif; 11. seviyede 200 lb = orta).')
act(s, 'mind-move', **{**ZIHIN, 'seviye': 11, 'kip': 'free', 'mesafe': 20, 'ozellikAdi': 'greater-mind-might'}, hedefVeHex=True, ad='Zihin Gücü: Taşı', k54=True)
act(s, 'mind-hurl', seviye=11, tur='action', kullan={'id': 'focus', 'maliyet': 3}, hedef='enemy', menzilFt=60, hedefVeHex=True, ozel='firlat',
    save={'yetenek': 'dex', 'dc': ['wis']}, yari=True, hasar={'zar': {'11': '3d6'}, 'tur': 'bludgeoning'}, ad='Zihin Gücü: Fırlat', ozellikAdi='greater-mind-might', k54=True,
    not_='İkinci seçim nesnenin altıgeni; orada hareketli nesne yoksa zemin enkazı belirir (K53).')
pas(s, 'patience', 3, {'sabir': {'ucretsiz': 'pb', 'odak': 1}, 'kaynak': {'id': 'imzaSabir', 'sayi': 'pb', 'yenilenme': 'long'}}, 'Tepki: yakın dövüşte sana iskalayan düşmana silahsız saldırı; önce ücretsiz kullanım, sonra 1 Odak.', k54=True)
act(s, 'calm-word', seviye=6, tur='bonus', kullan={'id': 'focus', 'maliyet': 1}, hedef='allyOrSelf', menzilFt=30, temizle=['Frightened', 'Charmed'], moral=1, ad='Sakin Söz')
act(s, 'final-lesson', seviye=17, tur='action', kaynak={'id': 'imzaSonDers', 'sayi': 1, 'yenilenme': 'long'}, hedef='allies', yaricapFt=30, kendisi=True,
    etki={'name': 'Son Ders', 'sure': 10, 'dice': {'die': '$wis', 'sign': 1, 'on': ['save']}, 'icon': '🍃'}, ad='Son Ders',
    # Kuyruk K54 (sürüm 25): alan Monk'la hareket eden aura (K53 auraCore): dostlara WIS kadar save, tur başı +1 Motivasyon.
    etki25={'name': 'Son Ders', 'sure': 10, 'icon': '🍃', 'auras': [
        {'id': 'son-ders-save', 'name': 'Son Ders', 'radiusFt': 30, 'filter': 'allies', 'trigger': 'passive', 'effect': {'kind': 'saveBonus', 'amount': '$wis'}},
        {'id': 'son-ders-moral', 'name': 'Son Ders', 'radiusFt': 30, 'filter': 'allies', 'trigger': 'turnStart', 'effect': {'kind': 'moral', 'amount': 1}}]},
    not_='Sürüm 25+: alan seninle hareket eder (aura); fırsat saldırısı dezavantajı yok.')
pas(s, 'nimble-elder', 11, {'name': 'Çevik Yaşlı', 'speedFt': 10, 'noProvoke': True, 'icon': '🍃'}, 'Fırsat saldırısı muafiyeti sürüm 25+ (Disengage gibi); Yönlendir yok.')

# ---------------- Paladin: Hızır Yemini ----------------
s = 'imza_hizir'
sub(s, 'paladin', 'Hızır Yemini', 'Oath of Hızır', 'İmdada yetişen', 'Arrives just in time', [
    F('oath-spells', 3, 'Yemin büyüleri', 'Oath Spells', 'İyileştirme ve koruma büyüleri listene eklenir.', 'Healing and warding spells join your list.'),
    F('just-in-time', 3, 'Tam Zamanında', 'Just in Time', 'Bir dostuna vurulurken Channel Divinity harcayıp yanına belirir, vuruşu sen karşılarsın; aldığın hasar yarıya iner.', 'As an ally is struck you spend Channel Divinity, appear beside it and take the blow; the damage you take is halved.'),
    F('sense-of-need', 3, 'Muhtaç Sezgisi', 'Sense of Need', '120 ft içinde yere düşen ya da cesareti tükenen (Moral açıkken) dostlarını bilirsin.', 'You know where fallen allies within 120 ft are, and those whose heart has run out (with Morale on).'),
    F('aura-hard-times', 7, 'Dar Gün Aurası', 'Aura of Hard Times', 'Zor durumdaki dostların ölüme daha dirençli olur ve geçici can kazanır.', 'Struggling allies resist death and gain temporary HP.'),
    F('miracle-in-time', 15, 'Yetişen Mucize', 'Miracle in Time', 'Ölecek dostunun yanına yetişir, ölümü engellersin; onu düşüren hasarın yarısı sana geçer.', 'You reach a dying ally and stop death; half of the damage that felled it passes to you.'),
    F('hastening-road', 20, 'Yetişen Yol', 'The Hastening Road', '10 tur boyunca sen ve dostların bütün hasara dirençli olursunuz. Her turda bir kez bir dostunun yanına (60 ft) bedava ışınlanabilir, bir kez de bir dosta gelen hasarı üstlenebilirsin.', 'For 10 rounds you and your allies resist all damage. Once per turn you can teleport beside an ally (60 ft) for free, and once per turn take the damage dealt to an ally.'),
])
YOL = {'name': 'Yetişen Yol', 'sure': 1, 'resist': HEPSI, 'icon': '🕊'}
act(s, 'hastening-road', seviye=20, tur='action', kaynak={'id': 'imzaYetisenYol', 'sayi': 1, 'yenilenme': 'long'}, hedef='allies', yaricapFt=30, kendisi=True,
    etki=YOL, metin={'etki': {**YOL, 'sure': 10}},
    ad='Yetişen Yol', not_='Sürüm 25+: tur başı dosta ışınlanma (Yetişen Yol: Adım) ve turda bir hasar devralma. Sürüm 200+: 10 tur (öncesinde bir tur).')
act(s, 'road-step', seviye=20, tur='free', hedef='ally', menzilFt=60, ozel='yolAdimi', ad='Yetişen Yol: Adım', ozellikAdi='hastening-road', k54=True,
    not_='Yetişen Yol sürerken turda bir: 60 ft içindeki dostun yanına ışınlanma (hareket harcamaz).')
pas(s, 'just-in-time', 3, {'tamZamaninda': {'menzilFt': 15, 'kaynak': 'channelDivinity', 'hasarPayi': 0.5}},
    'Tepki (Kanal Gücü): 15 ft içindeki dost saldırı zarından önce hedef alınınca yanına ışınlanır, saldırı sana yönelir; isabette hasarın yarısını alırsın.', k54=True)
pas(s, 'sense-of-need', 3, {'muhtac': {'menzilFt': 120, 'moral': 1}},
    '120 ft içindeki 0 HP ya da Çökmüş dostlar haritada işaretli; Elle Şifa ile iyileştirilen Çökmüş dost 1 Motivasyon kazanır (Moral tam modu).', k54=True)
pas(s, 'aura-hard-times', 7, {'name': 'Dar Gün Aurası', 'icon': '🕊', 'auras': [
    {'id': 'dar-gun', 'name': 'Dar Gün Aurası', 'radiusFt': 10, 'filter': 'allies', 'trigger': 'passive', 'effect': {'kind': 'deathSaveAdv', 'belowHalf': True}},
    {'id': 'dar-gun-can', 'name': 'Dar Gün Aurası', 'radiusFt': 10, 'filter': 'allies', 'trigger': 'turnStart', 'effect': {'kind': 'tempHp', 'amount': '$cha', 'belowHalf': True}}]},
    '10 ft aura (K53 auraCore): yarı canın altındaki dostlara ölüm save avantajı ve tur başı CHA (en az 1) geçici can.', k54=True)
pas(s, 'miracle-in-time', 15, {'mucize': {'menzilFt': 120, 'kaynak': 'imzaMucize', 'pay': 0.5, 'tavanSeviye': 3}, 'kaynak': {'id': 'imzaMucize', 'sayi': 1, 'yenilenme': 'long'}},
    'Tepki: 120 ft içindeki dost saldırıyla 0 HP\'ye düşünce yanına ışınlanıp 1 HP\'de tutarsın (Motivasyon tam); hasarın yarısı sana (en çok seviye × 3). Sürüm 200+: her hasarla düşene ve doğrudan ölene de (öncesinde yalnız saldırı hasarında).', k54=True)
pas(s, 'oath-spells', 3, {'alwaysPrepared': {'3': ['Cure Wounds', 'Sanctuary'], '5': ['Aid', 'Warding Bond'], '9': ['Beacon of Hope', 'Revivify'], '13': ['Death Ward', 'Guardian of Faith'], '17': ['Mass Cure Wounds', 'Greater Restoration']}},
    'Büyü listesi belgede yok: SRD iyileştirme/koruma büyülerinden seçildi.')

# ---------------- Wizard: Harita Öğretisi ----------------
s = 'imza_harita'
sub(s, 'wizard', 'Harita Öğretisi', 'Doctrine of the Map', 'Araziyi yeniden yazan', 'Rewrites the battlefield', [
    F('read-the-land', 3, 'Arazi Okuma', 'Read the Land', "Doğa'da ustasın. Savaşın başında yakındaki tuzakları ve tehlikeli zeminleri bilirsin.", 'You gain Nature proficiency and know nearby traps and hazards when battle starts.'),
    F('mark-the-ground', 3, 'Mevzi İşareti', 'Mark the Ground', 'Birkaç altıgeni işaretle: üzerindeki dostlar zemin engellerinden etkilenmez, daha dirençli olur.', 'Mark a few hexes: allies there ignore ground hazards and resist better.'),
    F('rewrite-the-ground', 6, 'Zemin Yeniden Yaz', 'Rewrite the Ground', 'Bir alanın zeminini değiştir: düşmanı yavaşlat, dostlarının yolunu aç ya da buz döşe.', 'Rewrite an area’s ground: slow foes, clear a path or lay ice.'),
    F('drawn-wall', 10, 'Çizili Duvar', 'Drawn Wall', 'Yere duvar çiz: geçici bir engel yükselir.', 'Draw a wall: a temporary barrier rises.'),
    F('birds-eye', 14, 'Kuşbakışı Plan', "Bird's-Eye Plan", '10 tur boyunca savaşı tepeden yönet: dostlarını her tur yeniden yerleştirirsin.', 'Command the battle from above for 10 rounds: reposition allies each round.'),
], beceri=['nature'])
# Sürüm 23–26: eski tek kip (alandaki düşmanlar yarı hız). Sürüm 27+: üç kip (alan; K55 yüzey çözücüsü).
act(s, 'rewrite-the-ground', seviye=6, tur='action', kaynak={'id': 'imzaZemin', 'sayi': 'int', 'yenilenme': 'long'}, hedef='areaEnemies', menzilFt=60, yaricapFt=20,
    etki={'name': 'Yeniden Yazılmış Zemin', 'sure': 10, 'speedMult': 0.5, 'icon': '🗺'}, ad='Zemin Yeniden Yaz', eski=True,
    not_='Sürüm 23–26: zemin değişmez, alandaki düşmanlar 10 tur yarı hızda.')
ZEMIN = dict(seviye=6, tur='action', kaynak={'id': 'imzaZemin', 'sayi': 'int', 'yenilenme': 'long'}, hedef='hex', menzilFt=60, ozel='zemin', ozellikAdi='rewrite-the-ground', k54b=True)
act(s, 'rewrite-slow', **ZEMIN, param={'kip': 'zor', 'yaricapFt': 20, 'menzilFt': 60, 'sure': 10, 'maliyet': 2}, ad='Zemin: Zor zemin', yz='zeminDusman',
    not_='20 ft yarıçap 10 tur zor zemin (uçanlar hariç); Mevzi/Yol aç altındaki dostlar etkilenmez.')
act(s, 'rewrite-clear', **ZEMIN, param={'kip': 'temizle', 'yaricapFt': 20, 'menzilFt': 60, 'sure': 10}, ad='Zemin: Yol aç',
    not_='Alandaki zemin yüzeyleri kalkar; 10 tur dostlar orada zor zemini ve zemin hasarını yok sayar.')
act(s, 'rewrite-ice', **ZEMIN, param={'kip': 'buz', 'yaricapFt': 20, 'menzilFt': 60, 'sure': 10}, ad='Zemin: Buz',
    not_='Buz yüzeyi 10 tur (K55 çözücüsü: ateş eritir, su donar…). Çamur/taş ayrı kip değil (zor zemin kipi).')
act(s, 'mark-the-ground', seviye=3, tur='bonus', kaynak={'id': 'imzaMevzi', 'sayi': 'pb', 'yenilenme': 'long'}, hedef='hex', menzilFt=60, ozel='isaret',
    param={'menzilFt': 60, 'enCokFt': 15, 'sure': 10, 'saveBonus': 1}, ad='Mevzi İşareti', yz='mevzi', k54b=True,
    not_='Seçilen altıgen + büyücüye göre iki yan altıgen; yeni işaret eskisinin yerine.')
act(s, 'drawn-wall', seviye=10, tur='action', kaynak={'id': 'imzaDuvar', 'sayi': 2, 'yenilenme': 'long'}, hedef='hex', menzilFt=60, ozel='duvar',
    param={'menzilFt': 60, 'enCokFt': 15, 'sure': 10, 'engel': 'cizili-duvar'}, ad='Çizili Duvar', yz='duvar', k54b=True,
    not_='K53 geçici engeli (data/engeller.json cizili-duvar): seçilen altıgen + iki yan altıgen, yaratık üstüne çizilmez.')
act(s, 'birds-eye', seviye=14, tur='action', kaynak={'id': 'imzaPlan', 'sayi': 1, 'yenilenme': 'long'}, hedef='allies', yaricapFt=60, kendisi=True,
    etki={'name': 'Kuşbakışı Plan', 'sure': 10, 'groundWard': True, 'icon': '🦅'}, ad='Kuşbakışı Plan', yz='plan', k54b=True,
    not_='60 ft içindeki dostlar 10 tur zor zemini ve zemin hasarını yok sayar; "Kuşbakışı: Yerleştir" açılır.')
act(s, 'plan-move', seviye=14, tur='free', hedef='allyOrSelf', menzilFt=60, hedefVeHex=True, ozel='plan', param={'menzilFt': 60, 'turdaEnCok': 2},
    ad='Kuşbakışı: Yerleştir', ozellikAdi='birds-eye', k54b=True,
    not_='Kuşbakışı Plan sürerken turda iki kez: dostu 60 ft içindeki boş altıgene ışınla ya da iki dostun yerini değiştir (fırsat saldırısı yok).')
pas(s, 'read-the-land', 3, {'araziOkuma': {'yaricapFt': 60}}, 'İlk turunun başında 60 ft içindeki tuzaklar bulunur, tehlikeli zeminler günlükte. Serüven keşif yarıçapı yok (Serüven kilitli).', k54b=True)

# Her zaman hazır büyüler özelliğin `effect`'inde (sınıf kiti okur; Karadul gibi). Pasif listeden çıkar.
for p_ in [x for x in pasif if 'alwaysPrepared' in x['etki']]:
    sub_ = next(a for a in alt if a['id'] == p_['sinif'])
    feat = next(f for f in sub_['features'] if f['id'] == p_['ozellik'])
    feat['effect'] = {'type': 'passive', 'status': 'ok', 'alwaysPrepared': p_['etki']['alwaysPrepared'], **({'note': p_['not']} if p_.get('not') else {})}
pasif = [x for x in pasif if 'alwaysPrepared' not in x['etki']]

# Kaynaklar (data/class-features.json `resources` biçimi; yüklemede birleşir, dinlenme yenilemesi oradan).
# Görev UC-ALT-SINIF: pasif kaynakların okunur adı.
KAYNAK_AD = {'imzaDansEs': 'Eş', 'imzaYanlisKisi': 'Yanlış Kişi', 'imzaMide': 'Dipsiz Mide (boş yer)', 'imzaMideKilit': 'Dipsiz Mide (açık)'}
CLS = {a['id']: a['class'] for a in alt}
kaynak = {}
def add_res(sid, fid, k, ad):
    u = k['sayi']
    uses = {'proficiency': True} if u == 'pb' else {'abilityScore': u[:3]} if isinstance(u, str) and u.endswith('Score') else {'abilityMod': u, 'min': 1} if isinstance(u, str) else {'fixed': u}
    rec = {'short': 'all', 'long': 'all'} if k['yenilenme'] == 'short' else {'long': 'all'}
    key = f"{CLS[sid]}/{sid}:{fid}"
    old = kaynak.get(k['id'])
    if old:
        if key not in old['feature']:
            old['feature'].append(key)
        return
    kaynak[k['id']] = {'name': ad, 'feature': [key], 'uses': uses, 'recharge': rec}
for e in eylem.values():
    if 'kaynak' in e:
        add_res(e['sinif'], e['ozellik'], e['kaynak'], KAYNAK_AD.get(e['kaynak']['id'], e.get('ad', e['ozellik'])))
for p_ in pasif:
    if 'kaynak' in p_['etki']:
        add_res(p_['sinif'], p_['ozellik'], p_['etki']['kaynak'], KAYNAK_AD.get(p_['etki']['kaynak']['id'], p_['ozellik']))

out = {
    'note': 'K50: imza alt sınıflar (ev kuralı; kaynak docs/imza-alt-siniflar/). `python scripts/k50-imza-veri.py` üretir; elle düzenleme betikte. '
            '`altSiniflar` oluşturucu kaydı (SubclassDef; `evKurali` ev kuralı kimliği, Birlik Manastırı için null: her zaman açık), '
            '`eylemler` savaşta use_feature (src/battle/imza.ts), `pasifler` savaş başı etkileri. `$pb`, `$lvl`, `$wis` gibi belirteçler savaşçıdan.',
    'surum': SURUM,
    'surumK54': SURUM_K54,
    'surumK54b': SURUM_K54B,
    'surumK54c': SURUM_K54C,
    'surumK122': SURUM_K122,
    'surumMetin': SURUM_METIN,
    'surumUc': SURUM_UC,
    'kapaliOrtam': {'bolgeler': ['derinlikler', 'yeralti', 'hapishane'], 'varyantSozcukleri': ['karanlik', 'los', 'ic'], 'haritalar': ['kale-taht-salonu', 'kasaba-lagim', 'magara', 'magara-genis', 'dungeon', 'orman-heykel-magarasi', 'yeralti-nehri']},
    'eskiKimlik': {'baris-alani': 'imza_birlik'},
    'altSiniflar': alt,
    'kaynaklar': kaynak,
    'eylemler': eylem,
    'pasifler': pasif,
}
json.dump(out, open(os.path.join(ROOT, 'data', 'imza.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(alt), 'alt sınıf,', len(eylem), 'eylem,', len(pasif), 'pasif')
