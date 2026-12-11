# -*- coding: utf-8 -*-
"""
Görev YAKINDA-SIFIR Tur 6 (kural sürümü 136): "savaş dışı" (`offCombat`) etiketli SRD eşyalarının denetimi. Savaşta etkisi olan
eşyalar (SRD 5.2.1 metnine göre) gerçek mekanikle bağlanır; etiket kaldırılır (`offCombat: None`), kısa Türkçe özet `text`'e yazılır.
Gerçekten savaş dışı kalanlar (kap, giysi, keşif, uzun süreli/düzlemler arası işler) etiketli kalır.

`yakinda-esya.py` içe aktarır (SRD → `data/items-srd.json` `paket.s136`; SRD_ESYA → eşya alanları).
"""


def yukle(m):
    P, K, R, SV, H, TEK, SRD, SRD_ESYA = m.P, m.K, m.R, m.SV, m.H, m.TEK, m.SRD, m.SRD_ESYA

    def oz(id_, ad, ilkeller, bag='yok'):
        return {'id': id_, 'ad': ad, 'ilkeller': ilkeller, **({'bag': bag} if bag else {})}

    def alan(iid, text, **kw):
        SRD_ESYA[iid] = {'offCombat': None, 'text': text, **kw}

    # ---------------------------------------------------------------- büyü yuvası, şans, çan
    SRD['pearl-of-power'] = [oz('yuva', 'Regain a spell slot', [K(1), P('yuvaGeriKazan', tetik='eylem', enCokSeviye=3, kaynak=R())])]
    alan('pearl-of-power', 'eylem: harcanmış 1–3. seviye bir büyü yuvası geri gelir; şafakta (uzun dinlenme) yenilenir')
    SRD['ring-of-spell-storing'] = [oz('sakla', 'Spell storing', [P('buyuSakla', ateslemeEylemi='eylem', enCokSeviye=5)])]
    alan('ring-of-spell-storing', 'kendi 1–5. seviye büyünü saklarsın, sonra eylemle salarsın (kısmi: başkasının doldurduğu büyü yok)')
    SRD['stone-of-good-luck'] = [oz('sans', 'Luck', [P('zarEtkisi', zar='1', zarYonu='arti', zarIcin=['kontrol'])])]
    alan('stone-of-good-luck', 'yetenek kontrollerine ve kurtarmalara +1', effects={'saveBonus': 1})
    SRD['pipes-of-haunting'] = [oz('ezgi', 'Haunting tune', [K(3, '1d3'), P('durumUygula', tetik='eylem', hedef='dusmanlar', yaricapFt=30, durum='Frightened',
        save=SV('wis', 15), sure=10, tekrarKurtulma=True, kaynak=R())])]
    alan('pipes-of-haunting', 'eylem, 1 yük: 30 ft içindeki düşmanlar WIS 15 ya da 1 dakika Frightened (tur sonu tekrar); 3 yük, şafakta 1d3')

    # ---------------------------------------------------------------- Sphere of Annihilation ve tılsımı
    SRD['sphere-of-annihilation'] = [oz('kure', 'Control the sphere', [K(1), P('hasar', tetik='eylem', hedef='dusman', menzilFt=60, zar='8d10', hasarTuru='force',
        save=SV('dex', 19), kaynak=R())])]
    alan('sphere-of-annihilation', 'eylem (savaşta bir kez): küreyi 60 ft içindeki bir düşmana sürersin: DEX 19 ya da 8d10 kuvvet (kısmi: Arcana DC 25 denetim zarı yok)')
    SRD['talisman-of-the-sphere'] = [oz('arcana', 'Sphere mastery', [P('beceriBonusu', beceriler='arcana', avantaj=True)])]
    alan('talisman-of-the-sphere', 'Arcana kontrollerinde avantaj (kürenin denetimi zarsız olduğundan genel Arcana avantajı)')

    # ---------------------------------------------------------------- algı, ışık, duman
    SRD_ESYA['lantern-of-revealing'] = {'offCombat': None, 'text': '30 ft parlak + 30 ft loş ışık; görünmez yaratıkları görürsün (kısmi: yalnız taşıyan görür)',
                                        'passive': {'light': 6, 'lightDim': 6, 'seeInvisible': True}}
    SRD['gem-of-seeing'] = [oz('gor', 'True seeing', [K(3, '1d3'), P('algi', tetik='eylem', gercekGorusFt=120, sure=100, kaynak=R())])]
    alan('gem-of-seeing', 'eylem, 1 yük: 10 dakika 120 ft Truesight; 3 yük, şafakta 1d3')
    SRD['eversmoking-bottle'] = [oz('duman', 'Open the bottle', [K(1), P('yuzeyOlustur', tetik='eylem', yuzey='steam', yaricapFt=60, menzilFt=5, sure=100, kaynak=R())])]
    alan('eversmoking-bottle', 'eylem: 60 ft yoğun duman bulutu (yoğun örtü, 10 dakika); kısmi: bulut büyümez, şişe kapatılmaz')

    # ---------------------------------------------------------------- hareket, nefes
    SRD_ESYA['gloves-of-swimming-and-climbing'] = {'offCombat': None, 'text': 'tırmanma ve yüzme hızı (hızın kadar); tırmanma/yüzme Atletizm +5 (kısmi: her Atletizm kontrolüne)',
                                                   'passive': {'climb': True, 'swim': True, 'skillPlus136': {'athletics': 5}}}
    SRD_ESYA['potion-of-water-breathing'] = {'offCombat': None, 'text': 'içince 24 saat su altında nefes alırsın (savaşta: nefes sınırı yok)',
                                             'use': {'kind': 'effect', 'action': 'bonus', 'reachFt': 5, 'rounds': 14400, 'effect': {'waterBreathing': True}}}

    # ---------------------------------------------------------------- yüklü büyüler (eşya düzeyi `spells`)
    alan('iron-flask', 'eylem, bir kez: Banishment (DC 17) ile hedefi şişeye hapsetmenin savaş karşılığı (kısmi: şişedeki yaratığı salma yok)',
         spells=[{'name': 'Banishment'}], charges=1, dc=17)
    alan('cubic-gate', 'eylem, 1 yük: Gate ya da Plane Shift; 3 yük, şafakta 1d3', spells=[{'name': 'Plane Shift'}, {'name': 'Gate'}], charges=3, recharge='1d3')
    alan('ring-of-three-wishes', '1 yük: Wish; 3 yük, yenilenmez', spells=[{'name': 'Wish'}], charges=3)
    alan('potion-of-animal-friendship', 'içince bir kez 3. seviye Animal Friendship (DC 13)', spells=[{'name': 'Animal Friendship', 'level': 3}], charges=1, dc=13)
    alan('ring-of-animal-influence', '1 yük: Animal Friendship, Fear ya da Speak with Animals (DC 13); 3 yük, şafakta 1d3 (kısmi: Fear yalnız Beast değil)',
         spells=[{'name': 'Animal Friendship'}, {'name': 'Fear'}, {'name': 'Speak with Animals'}], charges=3, recharge='1d3', dc=13)
    alan('helm-of-telepathy', 'Detect Thoughts ya da Suggestion (DC 13), şafakta yenilenir (kısmi: iki büyü ortak 2 yük; telepati yok)',
         spells=[{'name': 'Detect Thoughts'}, {'name': 'Suggestion'}], charges=2, recharge='all', dc=13)
    alan('amulet-of-the-planes', 'eylem: Plane Shift (kısmi: Arcana DC 15 kontrolü ve rastgele düzlem tablosu yok)', spells=[{'name': 'Plane Shift'}], charges=99, recharge='all')
    alan('dragon-orb', '7 yük (şafakta 1d4 + 3): Cure Wounds (9. seviye, 4), Daylight (1), Death Ward (2), Detect Magic (0), Scrying (3, DC 18) (kısmi: CHA 15 denetim kurtarması ve ejderha çağrısı yok)',
         spells=[{'name': 'Cure Wounds', 'cost': 4, 'level': 9}, {'name': 'Daylight', 'cost': 1}, {'name': 'Death Ward', 'cost': 2}, {'name': 'Detect Magic', 'cost': 0},
                 {'name': 'Scrying', 'cost': 3}], charges=7, recharge='1d4+3', dc=18)
    # Ring of Elemental Command: bağlı düzlem seçimi yok: dört listenin büyüleri (SRD tablosu, DC 18), Elemental Bane ve Compulsion.
    alan('ring-of-elemental-command', '5 yük (şafakta 1d4 + 1): dört element listesinin büyüleri (DC 18); Elementallere saldırıda avantaj; eylemle Elementali buyurma (WIS 18) (kısmi: düzlem odağı yok)',
         spells=[{'name': 'Chain Lightning', 'cost': 3}, {'name': 'Feather Fall', 'cost': 0}, {'name': 'Gust of Wind', 'cost': 2}, {'name': 'Wind Wall', 'cost': 1},
                 {'name': 'Earthquake', 'cost': 5}, {'name': 'Stone Shape', 'cost': 2}, {'name': 'Stoneskin', 'cost': 3}, {'name': 'Wall of Stone', 'cost': 3},
                 {'name': 'Burning Hands', 'cost': 1}, {'name': 'Fireball', 'cost': 2}, {'name': 'Fire Storm', 'cost': 4}, {'name': 'Wall of Fire', 'cost': 3},
                 {'name': 'Create or Destroy Water', 'cost': 1}, {'name': 'Ice Storm', 'cost': 2}, {'name': 'Tsunami', 'cost': 5}, {'name': 'Wall of Ice', 'cost': 3},
                 {'name': 'Water Walk', 'cost': 2}], charges=5, recharge='1d4+1', dc=18)
    SRD['ring-of-elemental-command'] = [
        oz('bane', 'Elemental Bane', [P('saldiriEtkisi', etki='avantaj', saldiri='hepsi', kosul=['hedefTur:elemental'])]),
        oz('buyur', 'Elemental Compulsion', [P('kontrolEt', tetik='eylem', hedef='dusman', menzilFt=60, save=SV('wis', 18), turler='elemental', sure=1)]),
    ]

    # ---------------------------------------------------------------- çağırma (SRD canavarı ödünç; sahibinin ardından)
    def cagri(iid, yid, canavar, ad, kaynak, sure, text, **kw):
        SRD[iid] = [oz('cagir', ad, [kaynak, P('cagir', tetik='eylem', yaratik=yid, sure=sure, kaynak=R(), **kw)])]
        alan(iid, text, paket={'yaratiklar': [{'id': yid, 'ad': {'tr': ad, 'en': ad}, 'canavar': canavar, 'jeton': {'gorsel': canavar}}]})

    cagri('bowl-of-commanding-water-elementals', 'su', 'water-elemental', 'Water Elemental', K(1), 'kalici', 'eylem: Water Elemental çağırırsın (1 saat, senin ardından oynar); şafakta yenilenir (kısmi: su dolu kâse şartı yok)')
    cagri('brazier-of-commanding-fire-elementals', 'ates', 'fire-elemental', 'Fire Elemental', K(1), 'kalici', 'eylem: Fire Elemental çağırırsın (1 saat); şafakta yenilenir')
    cagri('censer-of-controlling-air-elementals', 'hava', 'air-elemental', 'Air Elemental', K(1), 'kalici', 'eylem: Air Elemental çağırırsın (1 saat); şafakta yenilenir')
    cagri('stone-of-controlling-earth-elementals', 'toprak', 'earth-elemental', 'Earth Elemental', K(1), 'kalici', 'eylem: Earth Elemental çağırırsın (30 ft içinde, 1 saat); şafakta yenilenir', menzilFt=30)
    cagri('ring-of-djinni-summoning', 'cin', 'djinni', 'Djinni', K(1), 'kalici', 'eylem: Djinni çağırırsın (konsantrasyon, en çok 1 saat); 24 saatte bir (uzun dinlenme)', konsantrasyon=True, menzilFt=120)
    cagri('efreeti-bottle', 'ifrit', 'efreeti', 'Efreeti', TEK(), 'kalici', 'eylem, bir kez: Efreeti sana hizmet eder (1 saat) (kısmi: d100 tablosu yok, hep "hizmet eder")', menzilFt=30)
    cagri('pipes-of-the-sewers', 'fare', 'swarm-of-rats', 'Swarm of Rats', K(3, '1d3'), 100, 'eylem, 1 yük: sana dost bir Swarm of Rats gelir; 3 yük, şafakta 1d3 (kısmi: yakında fare şartı ve WIS 15 sürü buyurma yok)')

    # ---------------------------------------------------------------- yönetim, mum, kale, sürahi, kuru toz
    SRD['rod-of-rulership'] = [oz('buyruk', 'Command obedience', [K(1), P('durumUygula', tetik='eylem', hedef='dusmanlar', yaricapFt=120, durum='Charmed', save=SV('wis', 15),
        sure='kalici', hasarlaBiter=True, kaynak=R())])]
    alan('rod-of-rulership', 'eylem: 120 ft içindeki düşmanlar WIS 15 ya da Charmed (8 saat; zarar görünce biter); şafakta yenilenir')
    SRD['candle-of-invocation'] = [oz('isik', 'Light the candle', [K(1),
        P('zarEtkisi', tetik='eylem', hedef='dostlar', yaricapFt=30, avantaj=['saldiri', 'kurtulma', 'kontrol'], sure='kalici', kaynak=R())])]
    alan('candle-of-invocation', 'eylem: yakınca 30 ft içindeki dostlar (sen dahil) savaş boyu d20 testlerinde avantajlı; ya da bir kez Gate (mum yok olur) (kısmi: ışık alanı izlenmez, Cleric/Druid slotsuz 1. seviye yok)',
         spells=[{'name': 'Gate'}], charges=1)
    SRD['instant-fortress'] = [oz('kale', 'Raise the fortress', [K(1), P('yuzeyOlustur', tetik='eylem', yuzey='engel:enkaz-yigini', yaricapFt=5, menzilFt=10, sure='kalici', kaynak=R())])]
    alan('instant-fortress', 'eylem: 10 ft içinde adamantin kule (geçilmez, görüşü kesen engel; altıgen başı can) (kısmi: kule içi, kat ve mazgal yok; içindekiler itilmez)')
    SRD['decanter-of-endless-water'] = [oz('fiskiye', 'Geyser', [P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, genislikFt=5, save=SV('str', 13),
        hasarlar=[H('1d4', 'bludgeoning')], yereSer=True, yuzey={'yuzey': 'water', 'sure': 10})])]
    alan('decanter-of-endless-water', 'eylem: 30 ft fışkırma: çizgideki düşmanlar STR 13 ya da 1d4 ezici ve Prone; yer ıslanır (kısmi: yalnız bir hedef değil çizgideki düşmanlar)')
    SRD['dust-of-dryness'] = [oz('toz', 'Dry an elemental', [TEK(7), P('hasar', tetik='eylem', hedef='dusman', menzilFt=5, zar='10d6', hasarTuru='necrotic',
        save=SV('con', 13, True), kosul=['hedefTur:elemental'], kaynak=R())])]
    alan('dust-of-dryness', 'bir tutam (7): 5 ft içindeki Elemental CON 13, 10d6 nekrotik (başarıda yarı) (kısmi: yalnız su elementali değil her Elemental; suyu kurutma yok)')

    # ---------------------------------------------------------------- kitaplar (okunmuş sayılır: +2, en çok 30)
    for iid, ab in [('manual-of-bodily-health', 'con'), ('manual-of-gainful-exercise', 'str'), ('manual-of-quickness-of-action', 'dex'),
                    ('tome-of-clear-thought', 'int'), ('tome-of-leadership-and-influence', 'cha'), ('tome-of-understanding', 'wis')]:
        alan(iid, f'okunmuş sayılır: {ab.upper()} +2 (tavan 22); kısmi: 48 saatlik çalışma ve kitabın büyüsünü yitirmesi izlenmez',
             effects={'addAbility': {ab: 2}, 'addAbilityMax': 22})

    # ---------------------------------------------------------------- donanım (Utilize; kısa dinlenmede toplanır)
    SRD['ball-bearings'] = [oz('dok', 'Spill', [K(1, kisa=True), P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=5, menzilFt=10, sure='kalici', zaman=['girince'],
        save=SV('dex', 10), durum='Prone', hedefler='hepsi', kaynak=R())])]
    alan('ball-bearings', 'eylem: 10 ft içinde bilyeler: giren DEX 10 ya da Prone; kısa dinlenmede toplanır')
    SRD['caltrops'] = [oz('dok', 'Spread', [K(1, kisa=True), P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=0, menzilFt=5, sure='kalici', zaman=['girince'],
        save=SV('dex', 15), hasar='1', hasarTuru='piercing', zorluArazi=True, hedefler='hepsi', kaynak=R())])]
    alan('caltrops', 'eylem: bitişik altıgene dikenler: giren DEX 15 ya da 1 delici; zorlu arazi (kısmi: hız 0 yerine zorlu arazi); kısa dinlenmede toplanır')
    SRD['oil'] = [oz('dok', 'Douse a space', [TEK(), P('yuzeyOlustur', tetik='eylem', yuzey='oil', yaricapFt=0, menzilFt=20, kaynak=R())])]
    alan('oil', 'eylem: 20 ft içine yağ birikintisi (ateş değince yanar) (kısmi: yaratığı yağla kaplama ve +5 ateş yok)')
    SRD['hunting-trap'] = [oz('kur', 'Set the trap', [K(1, kisa=True), P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=0, menzilFt=5, sure='kalici', zaman=['girince'],
        save=SV('dex', 13), hasar='1d4', hasarTuru='piercing', durum='Restrained', hedefler='dusmanlar', kaynak=R())])]
    alan('hunting-trap', 'eylem: bitişik altıgene kapan: giren düşman DEX 13 ya da 1d4 delici ve Restrained (kısmi: zincir boyu yerine Restrained)')
    for iid, ad, ab, dc, t in [('manacles', 'Bind', 'dex', 20, 'kelepçe: Grappled düşmanı bağlarsın (DEX 20 kurtarması; tur sonu tekrar), Restrained'),
                               ('chain', 'Wrap', 'dex', 18, 'zincir: Grappled düşmanı sararsın (DEX 18 kurtarması; tur sonu tekrar), Restrained'),
                               ('rope', 'Bind', 'dex', 15, 'ip: Grappled düşmanı bağlarsın (DEX 15 kurtarması; tur sonu tekrar), Restrained')]:
        SRD[iid] = [oz('bagla', ad, [K(1, kisa=True), P('durumUygula', tetik='eylem', hedef='dusman', menzilFt=5, durum='Restrained', save=SV(ab, dc),
            sure='kalici', tekrarKurtulma=True, kosul=['hedefDurum:Grappled'], kaynak=R())])]
        alan(iid, f'eylem: {t} (kısmi: senin kontrolün yerine hedefin kurtarması; Incapacitated/Restrained hedef ayrıca sayılmaz)')

    # Boyut Kelepçesi: yalnız Incapacitated hedefe; kurtarmasız (SRD: ayda bir DC 30); ışınlanma engeli yok (kısmi).
    SRD['dimensional-shackles'] = [oz('bagla', 'Shackle', [P('durumUygula', tetik='eylem', hedef='dusman', menzilFt=5, durum='Restrained', sure='kalici',
        kosul=['hedefDurum:Incapacitated'])])]
    alan('dimensional-shackles', 'eylem: 5 ft içindeki Incapacitated düşmanı kelepçelersin: savaş boyu Restrained (kısmi: ışınlanma/düzlem engeli ve boyut sınırı yok)')

    # Büyü odakları ve bileşen kesesi: oyun malzeme bileşeni izlemez (etiket açıklaması; savaş dışı kalır).
    for iid in ['arcane-focus', 'druidic-focus', 'holy-symbol', 'component-pouch']:
        SRD_ESYA[iid] = {'offCombat': 'büyü odağı/bileşen kesesi: oyun büyülerin malzeme bileşenini izlemez, bu yüzden savaşta ayrı etkisi yok'}

    # ---------------------------------------------------------------- kilit turu: katalog silahlarının taban farkı (#0 "Silah")
    # Notları "fark henüz oyunda yok" diyordu. Farkı başka güçle zaten uygulanan eşyalarda not düzeltilir (EK); kalanlar
    # `silahOzelligi` ile (hasar zarı, ustalık, Light, Two-Handed, menzil, yetenek, erişim; kural sürümü 136).
    g, EK = m.g, m.EK
    TF = 'taban silah {t}; fark ({f}) {y}.'
    for iid, t, f, y in [
        ('breeze-glaive', 'glaive', '+Finesse, −Heavy', 'silah özelliği gücüyle uygulanır'),
        ('homing-pike', 'pike', '+Thrown 20/60', 'fırlatma gücüyle uygulanır'),
        ('forcebolt-hand-crossbow', 'hand-crossbow', 'hasar türü kuvvet', 'silah özelliği gücüyle uygulanır'),
        ('homing-forge-hammer', 'warhammer', '+Thrown', 'fırlatma gücüyle uygulanır (30/90)'),
        ('homing-forge-greataxe', 'greataxe', '+Thrown', 'fırlatma gücüyle uygulanır (20/60)'),
    ]:
        EK[f'{iid}#0'] = TF.format(t=t, f=f, y=y)
    EK['riftbreaker-greatsword#0'] = 'adı kılıç, istatistiği Maul (2d6 ezici, Heavy, Two-Handed, Topple): oyunda da taban Maul, fark yok.'

    def taban(iid, t, f, d='calisir', n=None, **kw):
        g(f'{iid}#0', [P('silahOzelligi', **kw)], d, n or TF.format(t=t, f=f, y='uygulanır'))

    for iid in ['mooncut-katana', 'bloodtide-katana', 'cinderfrost-katana']:
        taban(iid, 'longsword', 'ustalık Vex, +Finesse', yetenek='strDex', ustalik='vex')
    taban('whirlwind-katana', 'longsword', 'ustalık Vex, +Finesse, +Reach', yetenek='strDex', ustalik='vex', erisimFt=10)
    taban('sacred-yataghan', 'longsword', '+Finesse', yetenek='strDex')
    taban('twin-starblades', 'greatsword', 'ustalık Cleave', ustalik='cleave')
    taban('luster-twinblade', 'longsword', '1d8 kesici, Finesse, Two-Handed, Vex', yetenek='strDex', zar='1d8', zarIkiEl='1d8', ikiEl=True, ustalik='vex',
          d='kismi', n='taban silah longsword; fark (1d8, Finesse, Two-Handed, Vex) uygulanır; kalkan/yan el engeli taban Longsword verisinden (Versatile).')
    taban('bloodrite-trident', 'trident', '+Reach', erisimFt=10)
    taban('skybolt-spear', 'spear', 'zar 1d8 (iki el 1d10), +Finesse', zar='1d8', zarIkiEl='1d10', yetenek='strDex')
    taban('ribbon-whip-blade', 'whip', 'zar 1d6', zar='1d6')
    taban('dryleaf-handwraps', 'mace', '1d6 ezici, Finesse, Light, Push', yetenek='strDex', hafif=True, ustalik='push', d='kismi',
          n='taban silah mace; fark (Finesse, Light, Push) uygulanır; Unarmed Strike sayılmaz (Monk silahı ve yan el kuralı taban Mace verisinden).')
    taban('gale-footwraps', 'flail', '1d8 ezici, Finesse, Light, Topple', yetenek='strDex', hafif=True, ustalik='topple', d='kismi',
          n='taban silah flail; fark (Finesse, Light, Topple) uygulanır; Unarmed Strike sayılmaz (Monk silahı ve yan el kuralı taban Flail verisinden).')
    for iid, tur in [('ember-perfume-bottle', 'fire'), ('storm-perfume-bottle', 'lightning'), ('frost-perfume-bottle', 'cold')]:
        taban(iid, 'dart', f'1d6 {tur}, 15 ft, Finesse/Light', zar='1d6', hasarTuru=tur, menzil=[15, 45], hafif=True,
              n=f'taban silah dart; fark (1d6 {tur}, 15 ft menzil (uzun 45), Light) uygulanır.')
