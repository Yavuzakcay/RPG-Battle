# -*- coding: utf-8 -*-
"""
Görev YAKINDA-SIFIR Tur 5 (kural sürümü 136): kalan katalog güçleri (`yakinda-esya.py` içe aktarır) ve SRD eşyalarının
(data/items-srd.json) Game Master'a bırakılmış güçleri.

- Mühür Taşları: yuva (`muhurYuva`, `src/rules/sigilSlot.ts`): silah/zırh/tılsım yuvasına göre güç (`yuva`); çerçeveler taşın yuvasıyla.
- Bombalar (fırlatılan alan), özel oklar (serbest eylemle hazırlanan, ilk menzilli saldırıda biten biçim + isabet ilkelleri),
  silah yağları (bonus eylemle süreli biçim + isabet ilkelleri), eliksirler (uzun dinlenmeye dek; `bicim.eliksir`).
- Kısmi (`kismi`) güçlerde not neyin yaklaşık olduğunu söyler; `hikaye` güçler savaş dışı anlatı (Serüven, Game Master).
"""

BPS = ['bludgeoning', 'piercing', 'slashing']


def yukle(m):
    g, secim, P, K, R, SV, H, D = m.g, m.secim, m.P, m.K, m.R, m.SV, m.H, m.D
    TEK, ESYA, EK, SRD, SRD_ESYA = m.TEK, m.ESYA, m.EK, m.SRD, m.SRD_ESYA

    # ---------------------------------------------------------------- tılsım ve kolyeler
    g('rebirth-idol-amulet#0', [K(1), P('olumdenDon', hp='$canYari', kaynak=R())],
      'calisir', '0 HP\'ye düşecekken (savaşta) en yüksek canın yarısıyla ayakta kalırsın; yük uzun dinlenmede dolar.')
    g('devouts-medallion#0', [P('buyuGucu', dcBonusu=2)])
    g('spellspark-pendant#0', [P('hasar', tetik='hasarVerince', olayBuyu='Magic Missile', hedef='vurulan', zar='1d4+1', hasarTuru='force', turdaBir=True)],
      'calisir', 'Magic Missile hasar verdiği turda ek ok (1d4 + 1 kuvvet) ilk vurulan hedefe.')
    g('spellspark-pendant#1', [P('hasar', tetik='hasarVerince', olayKaynagi='cantrip', olayTurleri=[t], hedef='vurulan', zar='$buyu1', hasarTuru=t, turdaBir=True)
                               for t in ['acid', 'fire', 'cold', 'lightning', 'thunder']])
    g('subjugation-pendant#0', [K(1),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Paralyzed', save=SV('con', 15), sure=2, tekrarKurtulma=True, saldiriTuru='silah',
          kosul=['kritik', 'hedefTur:humanoid'], kaynak=R())],
      'calisir', 'yük kritik silah isabetinde kendiliğinden harcanır.', bag='yok')
    secim('brandbreaker-amulet#0', [
        (f'Zayıf Damga: {ad}', ([K(1)] if i == 0 else []) + [
            P('zarEtkisi', tetik='bonus', hedef='dusman', menzilFt=30, save=SV('con', 14), zaaflar=[t], sure=2, kaynak=R())])
        for i, (ad, t) in enumerate([('Ezici', 'bludgeoning'), ('Delici', 'piercing'), ('Kesici', 'slashing')])
    ], 'kismi', 'zayıflık 2 tur boyunca o türden her isabette sürer (ilk isabette bitmez).')
    g('venomkiss-pendant#0', [P('bicim', tetik='iyilesince', id='zehirli-sifa', sure=3),
        P('ekHasar', zar='1d6', hasarTuru='poison', saldiri='silah', kosul=['bicim:zehirli-sifa'])], bag='yok')
    g('torment-conduit-amulet#0', [
        P('hasar', tetik='hasarVerince', olayKaynagi='buyu', hedef='vurulan', zar='1d4', hasarTuru=t, kosul=[f'kendiYuzey:{y}'], turdaBir=True)
        for y, t in [('fire', 'fire'), ('ice', 'cold'), ('water', 'lightning'), ('poison', 'poison')]],
      'kismi', 'ek zar büyünün ilk vurduğu hedefe (turda bir); asit yüzeyi oyunda yok.')
    secim('clearmind-pendant#1', [
        ('İç Dinginlik: Focus', [K(1), P('kaynakYenile', tetik='bonus', yenile={'id': 'focus'}, enCok=2, kaynak=R())]),
        ('İç Dinginlik: Büyü yuvası', [P('yuvaGeriKazan', tetik='bonus', enCokSeviye=2, kaynak=R())]),
        ('İç Dinginlik: Geçici can', [P('gecicCan', tetik='bonus', hedef='kendi', miktar=10, kaynak=R())]),
    ], 'calisir', 'üç seçenekten biri (Focus savaş başındaki sayıya dek; geçici can seçeneği Focus/yuva varken de seçilebilir).')
    g('dreadwing-charm#1', [P('hiz', artiFt=0, firsatYok=True, kosul=['yariCan'])])

    # ---------------------------------------------------------------- Mühür Taşları (yuva: `muhurYuva`)
    YUVA_NOT = 'yuva oluşturucuda seçilir (Donanım ▸ eşya ▸ Yuva: silah/zırh/tılsım; varsayılan tılsım); hangi parçaya takıldığı izlenmez.'
    TASLAR = [  # eşya, silah zarı, tür, ek ilkeller
        ('ember-sigil-stone', '1d4', 'fire', 'int'), ('frost-sigil-stone', '1d4', 'cold', 'int'), ('storm-sigil-stone', '1d4', 'lightning', 'dex'),
        ('stone-sigil-stone', '1d4', 'acid', 'str'), ('venom-sigil-stone', '1d4', 'poison', 'dex'), ('umbral-sigil-stone', '1d6', 'necrotic', 'dex'),
        ('radiant-sigil-stone', '1d6', 'radiant', 'int'),
    ]
    for iid, zar, tur, _ab in TASLAR:
        EK[f'{iid}#0'] = YUVA_NOT
        ESYA[iid] = {'muhur': 'tas'}
        silah = [P('ekHasar', zar=zar, hasarTuru=tur, saldiri='silah')]
        if iid == 'radiant-sigil-stone':
            silah.append(P('algi', losFt=10))
        g(f'{iid}#1', silah, yuva='silah')
        zirh = [P('direnc', turler=[tur])]
        if iid == 'venom-sigil-stone':
            zirh.append(P('koruma', durumAvantaji=['Poisoned']))
        g(f'{iid}#2', zirh, yuva='zirh')
    ESYA['masterwork-sigil-stone'] = {'muhur': 'tas'}
    EK['masterwork-sigil-stone#0'] = YUVA_NOT
    g('masterwork-sigil-stone#1', [P('ekHasar', zar='2', hasarTuru='silah', saldiri='silah')], yuva='silah')
    g('masterwork-sigil-stone#2', [P('direnc', tip='azalt', miktar=2, turler=BPS)], yuva='zirh')
    g('venom-sigil-stone#3', [P('saldiriEtkisi', etki='bonus', miktar=1, saldiri='silah')], yuva='tilsim', bag='yok')
    g('radiant-sigil-stone#3', [P('zarEtkisi', iyilestirmeEki=3)], yuva='tilsim', bag='yok')
    ESYA['aether-core-stone'] = {'muhur': 'tas'}
    EK['aether-core-stone#0'] = YUVA_NOT + ' Günde 1 yük (uzun dinlenmede dolar).'
    g('aether-core-stone#1', [K(1), P('bicim', tetik='bonus', id='zehirli-kaplama', sure=3, kaynak=R()),
        P('ekHasar', zar='2d4', hasarTuru='poison', saldiri='silah', kosul=['bicim:zehirli-kaplama'])], yuva='silah')
    g('aether-core-stone#2', [K(1), P('iyilestirme', tetik='eylem', hedef='dostlar', yaricapFt=15, miktar='2d6', durumKaldir=['Poisoned', 'Blinded'], kaynak=R())],
      yuva='zirh', bag='yok')
    g('aether-core-stone#3', [K(1), P('zarEtkisi', tetik='bonus', hedef='dostlar', yaricapFt=10, acBonusu=2, saldiranaDez=True, sure=2, kaynak=R())],
      yuva='tilsim', bag='yok')
    # Çerçeveler: geçirildiği taşın yuvasıyla (`muhurCerceve`, yoksa taşınan ilk taş).
    ESYA['mounting-of-power'] = {'cerceve': True, 'cerceveNitelik': {iid: ab for iid, _z, _t, ab in TASLAR} | {'masterwork-sigil-stone': 'str'}}
    EK['mounting-of-power#0'] = 'çerçevenin taşı oluşturucuda seçilir (yoksa taşınan ilk Mühür Taşı); taşa göre +1 yetenek (tavan 20) her yuvada.'
    secim('mystical-mounting#0', [
        ('Mistik Çerçeve: Silah yuvası', [P('saldiriEtkisi', etki='bonus', miktar=1, saldiri='silah')], 'silah'),
        ('Mistik Çerçeve: Zırh yuvası', [P('zarEtkisi', kurtulmaBonusu=1, kurtulmalar=['con'])], 'zirh'),
        ('Mistik Çerçeve: Tılsım yuvası', [P('buyuGucu', dcBonusu=1), P('zarEtkisi', inisiyatifBonusu=1)], 'tilsim'),
    ], 'calisir', 'çerçevenin taşı oluşturucuda seçilir; bonus taşın yuvasına göre (silah yuvasında taşın bağlı silahıyla).')
    ESYA['mystical-mounting'] = {'cerceve': True}
    # Kalıcı efsun: yuvası silah / zırh / takı (tılsım).
    ESYA['ancient-imbuement-relic'] = {'muhur': 'efsun'}
    EK['ancient-imbuement-relic#0'] = 'uygulandığı parça oluşturucuda yuva olarak seçilir (silah/zırh/tılsım = takı); taşındıkça kalıcı.'
    g('ancient-imbuement-relic#1', [P('ekHasar', zar='1d4', hasarTuru='lightning', saldiri='silah')], yuva='silah')
    g('ancient-imbuement-relic#2', [P('zarEtkisi', acBonusu=1), P('direnc', turler=['lightning'])], yuva='zirh', bag='yok')
    g('ancient-imbuement-relic#3', [P('zarEtkisi', kurtulmaBonusu=1, inisiyatifBonusu=1)], yuva='tilsim', bag='yok')

    # ---------------------------------------------------------------- 3. seviye taşların Boss Savaş Sanatları (1/UD, Eylem)
    def SANAT(key, prims, d='calisir', n=None):
        g(key, [K(1)] + prims, d, n, bag='yok')

    SANAT('ember-core#1', [P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=15, save=SV('dex', 16, True), hasarlar=[H('5d6', 'fire')],
        itme={'yon': 'it', 'mesafeFt': 10}, yuzey={'yuzey': 'fire', 'sure': 2}, kaynak=R())])
    SANAT('frost-heart#1', [P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=20, save=SV('con', 16, True), hasarlar=[H('5d6', 'cold')],
        durumlar=[D('Restrained', 1)], yuzey={'yuzey': 'ice', 'sure': 3}, kaynak=R())])
    SANAT('storm-spire#1', [P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=10, menzilFt=60, save=SV('dex', 16, True), hasarlar=[H('6d6', 'lightning')],
        basarisizEtki={'tepkiYok': True, 'sure': 1}, kaynak=R())], 'calisir', 'su altıgenindeki zincir şok yüzey tepkimesiyle (K55).')
    SANAT('resonance-seal#1', [P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, genislikFt=10, save=SV('con', 16, True), hasarlar=[H('5d6', 'thunder')],
        itme={'yon': 'it', 'mesafeFt': 15}, yereSer=True, durumlar=[D('Deafened', 2)], kaynak=R())],
        'kismi', 'kırılabilir duvar ve nesnelere iki kat hasar yok (yalnız yaratıklar).')
    SANAT('dissolution-drop#1', [P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=15, menzilFt=30, save=SV('dex', 16, True), hasarlar=[H('5d6', 'acid')],
        basarisizEtki={'acBonusu': -3, 'sure': 3}, kaynak=R())],
        'kismi', 'başarıda AC −1 yok; asit yüzeyi oyunda yok (alan iz bırakmaz).')
    SANAT('venom-essence#1', [
        P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=15, menzilFt=30, save=SV('con', 16, True), hasarlar=[H('4d6', 'poison')], durumlar=[D('Poisoned', 2)], kaynak=R()),
        P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=15, menzilFt=30, sure=3, zaman=['turBasi'], save=SV('con', 16, True), hasar='4d6', hasarTuru='poison',
          durum='Poisoned', hedefler='dusmanlar')],
        'kismi', 'zehir direncini yok saymaz.')
    SANAT('blinding-sun-shard#1', [P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=10, menzilFt=60, save=SV('con', 16, True), hasarlar=[H('6d6', 'radiant')],
        durumlar=[D('Blinded', 2)], kaynak=R())], 'kismi', 'büyülü karanlığı dağıtmaz; yükseklik alan kuralıyla.')
    SANAT('sepulcher-orb#1', [P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=25, save=SV('con', 16, True), hasarlar=[H('5d6', 'necrotic')],
        basarisizEtki={'iyilesmeYok': True, 'sure': 2}, kaynak=R())], 'kismi', 'en yüksek can tavanı düşmez (yalnız 2 tur iyileşme kilidi).')
    SANAT('whisper-crystal#1', [P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=20, save=SV('int', 16, True), hasarlar=[H('5d6', 'psychic')],
        durumlar=[D('Stunned', 1)], basarisizEtki={'konsKir': True}, kaynak=R())])
    SANAT('void-fracture#1', [
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=30, save=SV('str', 16), itme={'yon': 'cek', 'mesafeFt': 15}, kaynak=R()),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('str', 16, True), hasarlar=[H('6d6', 'force')], yereSer=True)],
      'calisir', 'önce çekme (STR 16 engeller), sonra 10 ft içindekilere ayrı STR 16 kurtarmasıyla kuvvet hasarı ve Prone.')
    secim('guardian-dragon-sigil#1', [
        (f'Koruyucunun Nefesi: {ad}', ([K(1)] if i == 0 else []) + [
            P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=30, save=SV('dex', 17, True), hasarlar=[H('6d8', t)], kaynak=R()),
            P('gecicCan', tetik='eylem', hedef='dostlar', yaricapFt=30, miktar='2d8')])
        for i, (ad, t) in enumerate([('Asit', 'acid'), ('Ateş', 'fire'), ('Soğuk', 'cold'), ('Yıldırım', 'lightning'), ('Zehir', 'poison')])
    ], 'kismi', 'geçici can konideki değil 30 ft içindeki dostlara (sen dahil).', bag='yok')

    # ---------------------------------------------------------------- bombalar (fırlatılan alan; tek kullanımlık)
    BOMBA = 'Attack eyleminin yerine eylemle fırlatılır (saldırılardan yalnız birinin yerine değil); alandaki herkes (dostlar dahil) kurtulur.'

    def bomba(key, prims, n=None):
        g(key, [TEK()] + prims, 'kismi', BOMBA + (' ' + n if n else ''), bag='yok')

    def AK(boy, save, **kw):
        return P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=boy, menzilFt=30, herkes=True, save=save, kaynak=R(), **kw)

    bomba('sinkhole-orb#0', [AK(10, SV('str', 13), hasarlar=[H('1d6', 'force')], itme={'yon': 'cek', 'mesafeFt': 10, 'merkezden': True}, yereSer=True)])
    bomba('sparkburst-flask#0', [AK(10, SV('dex', 13, True), hasarlar=[H('2d6', 'lightning')])], 'Su zinciri yüzey tepkimesiyle.')
    bomba('rimeburst-orb#0', [AK(10, SV('dex', 13, True), hasarlar=[H('2d4', 'cold')], yereSer=True, yuzey={'yuzey': 'ice', 'sure': 2})])
    bomba('flashblind-capsule#0', [AK(15, SV('con', 14, True), hasarlar=[H('2d6', 'radiant')], durumlar=[D('Blinded', 2)])], 'Construct ek gürültü hasarı yok.')
    g('websac-bomb#0', [TEK(), P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=10, menzilFt=30, sure=3, zaman=['girince', 'turBasi'], save=SV('dex', 13),
        durum='Restrained', zorluArazi=True, hedefler='hepsi', kaynak=R())], 'kismi', BOMBA + ' Ağdan kurtulma tur başındaki DEX kurtarmasıyla (Athletics eylemi yok).', bag='yok')
    bomba('shrapnel-nailbomb#0', [AK(10, SV('dex', 14, True), hasarlar=[H('3d6', 'piercing')], surekli={'zar': '1d4', 'hasarTuru': 'piercing', 'sure': 2})])
    bomba('tremor-sphere#0', [AK(15, SV('str', 14, True), hasarlar=[H('2d6', 'bludgeoning')], yereSer=True, basarisizEtki={'konsDez': True, 'sure': 1})],
          'Uçanlar da kurtulur; konsantrasyon dezavantajı hasardan sonra 1 tur.')
    bomba('dreadcenser-bomb#0', [AK(15, SV('wis', 14), hasarlar=[H('1d6', 'psychic')], durumlar=[D('Frightened', 2)])], 'Tur sonu tekrar kurtarması yok.')
    g('haste-spore-pod#0', [TEK(), P('hiz', tetik='eylem', hedef='dostlar', yaricapFt=10, artiFt=10, ekEylem=True, sure=1, kaynak=R()),
        P('zarEtkisi', tetik='eylem', hedef='dostlar', yaricapFt=10, acBonusu=2, sure=1)],
      'kismi', 'bulut bırakmaz: eylemle atanın 10 ft çevresindeki dostlara (sen dahil) 1 tur Haste (+10 ft, +2 AC, ek sınırlı eylem).', bag='yok')
    bomba('armor-piercing-canister#0', [AK(10, SV('dex', 15, True), hasarlar=[H('4d6', 'force')])], 'Nesne ve duvar panellerine hasar yok.')
    g('enthralling-mist-vial#0', [TEK(), P('durumUygula', tetik='eylem', hedef='alan', menzilFt=30, yaricapFt=15, durum='Charmed', save=SV('wis', 15), sure=2,
        hasarlaBiter=True, kaynak=R())], 'kismi', 'Attack eyleminin yerine eylemle fırlatılır; yalnız düşmanlar.', bag='yok')
    bomba('cinder-cluster-bomb#0', [AK(15, SV('dex', 16, True), hasarlar=[H('6d6', 'fire')], yuzey={'yuzey': 'fire', 'sure': 2})], 'Yağ/ağ tutuşması yüzey tepkimesiyle.')

    # ---------------------------------------------------------------- özel oklar (serbest eylemle takılır; ilk menzilli saldırıda biter)
    OK_NOT = 'ok serbest eylemle takılır (düğme), sonraki menzilli saldırıda kullanılır (isabet ya da ıska; tek kullanımlık).'

    def ok(key, bid, prims, d='calisir', n=None):
        kos = [f'bicim:{bid}']
        lst = [TEK(), P('bicim', tetik='serbest', id=bid, sure='kalici', saldiridaBiter='menzilli', kaynak=R())]
        for q in prims:
            q = dict(q)
            q['kosul'] = kos + q.get('kosul', [])
            if q['tur'] == 'ekHasar':
                q.setdefault('saldiri', 'menzilli')
            else:
                q.setdefault('saldiriTuru', 'menzilli')
            lst.append(q)
        g(key, lst, d, OK_NOT + (' ' + n if n else ''), bag='yok')

    ok('watersplash-arrow#0', 'ok-su', [P('yuzeyOlustur', tetik='isabet', yuzey='water', yaricapFt=5, sure=3)], 'kismi', 'boş altıgene atış yok (isabette).')
    ok('steamveil-arrow#0', 'ok-buhar', [P('yuzeyOlustur', tetik='isabet', yuzey='steam', yaricapFt=10, sure=2)])
    ok('hoarfrost-arrow#0', 'ok-kiragi', [P('ekHasar', zar='1d6', hasarTuru='cold'), P('yuzeyOlustur', tetik='isabet', yuzey='ice', yaricapFt=5, sure=2)],
       'calisir', 'buz yüzeyinin kurtarma DC\'si yüzey verisinden.')
    ok('roaring-knockback-arrow#0', 'ok-gurleyen', [P('ekHasar', zar='1d6', hasarTuru='thunder'),
        P('zorlaHareket', tetik='isabet', hedef='vurulanCevresi', yon='it', mesafeFt=10, save=SV('str', 13), boyutSiniri='L')],
       'kismi', 'itme senden uzağa (patlama merkezinden değil).')
    ok('blightbone-arrow#0', 'ok-curuk', [P('ekHasar', zar='1d6', hasarTuru='necrotic'), P('iyilesmeYok', tetik='isabet', hedef='vurulan', sure=2)])
    ok('arcing-bolt-arrow#0', 'ok-sicrayan', [P('ekHasar', zar='1d8', hasarTuru='lightning'),
        P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=10, enCok=2, vurulanHaric=True, zar='1d8', hasarTuru='lightning', save=SV('dex', 14, True))])
    ok('splitflight-arrow#0', 'ok-bolunen', [P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=15, enCok=3, vurulanHaric=True, zar='1d4', hasarTuru='piercing')],
       'kismi', 'sekme hasarı sabit 1d4 delici (silahın temel hasarının yarısı yerine).')
    g('transposition-arrow#0', [TEK(), P('isinlan', tetik='eylem', mesafeFt=60, gorus=True, kaynak=R())],
      'kismi', 'eylemle görülen boş altıgene (60 ft) ışınlanma; düşmana isabetle bitişiğe ışınlanma yok.', bag='yok')
    ok('spellsever-arrow#0', 'ok-buyukiran', [P('ekHasar', zar='1d6', hasarTuru='force'),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', konsantrasyonDez=True, sure=1)], 'kismi', 'büyülü etki kaldırma (Dispel Magic) yok.')
    ok('knockdown-blunt-arrow#0', 'ok-kut', [P('durumUygula', tetik='isabet', hedef='vurulan', durum='Prone', save=SV('str', 13), boyutSiniri='L')],
       'kismi', 'hasar türü delici kalır.')
    g('blessed-mending-arrow#0', [TEK(), P('iyilestirme', tetik='eylem', hedef='dost', menzilFt=60, miktar='2d6+2', kaynak=R())],
      'kismi', 'dosta eylemle (Attack eyleminin yerine); yanmayı söndürmez, su yüzeyi bırakmaz.', bag='yok')
    ok('shadowpierce-arrow#0', 'ok-golge', [P('ekHasar', zar='2d6', hasarTuru='necrotic'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Blinded', save=SV('con', 15), sure=1),
        P('yuzeyOlustur', tetik='isabet', yuzey='alan', yaricapFt=5, sure=2, karanlik=True)])

    # ---------------------------------------------------------------- silah yağları (bonus eylem, süreli)
    def yag(key, bid, sure, prims, d='calisir', n=None):
        kos = [f'bicim:{bid}']
        lst = [TEK(), P('bicim', tetik='bonus', id=bid, sure=sure, kaynak=R())]
        for q in prims:
            q = dict(q)
            q['kosul'] = kos + q.get('kosul', [])
            if q['tur'] == 'ekHasar':
                q.setdefault('saldiri', 'silah')
            elif q['tur'] != 'saldiriEtkisi':
                q.setdefault('saldiriTuru', 'silah')
            lst.append(q)
        g(key, lst, d, n, bag='yok')

    yag('oil-of-precision#0', 'yag-isabet', 10, [P('saldiriEtkisi', etki='bonus', miktar=2, saldiri='silah')])
    yag('oil-of-combustion#0', 'yag-yanici', 5, [
        P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=5, zar='2d6', hasarTuru='fire', save=SV('dex', 14, True), kosul=['hedefYaniyor'], turdaBir=True)],
        'kismi', 'işaret yok: yanan (Burning ya da yanma etkisi) hedefe isabette patlama (5 ft, DEX 14).')
    yag('magebane-venom#0', 'yag-buyukiran', 5, [
        P('zarEtkisi', tetik='isabet', hedef='vurulan', save=SV('con', 14), konsantrasyonDez=True, zar='2', zarYonu='eksi', zarIcin=['saldiri'], sure=2)],
        'kismi', 'büyü DC\'si cezası yok; −2 bütün saldırı zarlarına.')
    yag('arsonists-tincture#0', 'yag-kundakci', 5, [
        P('zarEtkisi', tetik='isabet', hedef='vurulan', save=SV('con', 15), zaaflar=['fire'], sure=2, kosul=['hedefDirenc:fire'])],
        'calisir', 'direnç + zayıflık = normal hasar (SRD); yalnız ateşe dirençli hedefte.')
    yag('oil-of-hexing#0', 'yag-lanet', 5, [
        P('zarEtkisi', tetik='isabet', hedef='vurulan', save=SV('cha', 13), zar='1d4', zarYonu='eksi', zarIcin=['saldiri', 'kurtulma'], sure=2)])
    yag('drowsleep-venom#0', 'yag-uyku', 5, [P('durumUygula', tetik='isabet', hedef='vurulan', durum='Unconscious', save=SV('con', 14), sure=2, hasarlaBiter=True)],
        'kismi', 'Help ile sarsma uyandırmaz (yalnız hasar).')
    yag('crawler-paralytic#0', 'yag-felc', 5, [
        P('hasar', tetik='isabet', hedef='vurulan', zar='1d6', hasarTuru='poison', save=SV('con', 15), basarisizDurum='Paralyzed', basarisizSure='hedefTurSonu')])
    yag('crimson-wyrm-toxin#0', 'yag-kizil', 3, [
        P('hasar', tetik='isabet', hedef='vurulan', zar='4d6', hasarTuru='poison', save=SV('con', 16, True), basarisizDurum='Poisoned', basarisizSure=2)])

    # ---------------------------------------------------------------- iksir ve eliksirler
    g('angelic-reprieve-potion#0', [TEK(),
        P('durumUygula', tetik='eylem', hedef='kendi', durum='Unconscious', sure=2, hasarlaBiter=True, kaynak=R()),
        P('bicim', tetik='eylem', id='melek-uykusu', sure=2),
        P('yuvaGeriKazan', tetik='turBasi', enCokSeviye=2, kosul=['bicim:melek-uykusu', 'kendiDurum:Unconscious'], turdaBir=True),
        P('iyilestirme', tetik='turBasi', hedef='kendi', miktar='$lvl', kosul=['bicim:melek-uykusu', 'kendiDurum:Unconscious'], turdaBir=True)],
      'kismi', 'uyku sürerken tur başlarında birer 1–2. seviye yuva ve seviye kadar can (kısa dinlenmenin yerine); hasar uykuyu bozar.', bag='yok')

    def eliksir(key, bid, **alan):
        g(key, [TEK(), P('bicim', tetik='bonus', id=bid, sure='kalici', eliksir=True, kaynak=R(), **alan)],
          'calisir', 'uzun dinlenmeye dek (savaş sonunda karakterde kalır, kısa dinlenme silmez); yeni eliksir öncekini bitirir.', bag='yok')

    g('elixir-of-bloodlust#0', [TEK(), P('bicim', tetik='bonus', id='kan-eliksiri', sure='kalici', eliksir=True, kaynak=R()),
        P('gecicCan', tetik='oldurunce', hedef='kendi', miktar=8, kosul=['bicim:kan-eliksiri', 'kendiTurunda'], turdaBir=True),
        P('hiz', tetik='oldurunce', hedef='kendi', artiFt=0, ekEylem=True, sure='tur', kosul=['bicim:kan-eliksiri', 'kendiTurunda'], turdaBir=True)],
      'calisir', 'uzun dinlenmeye dek; kendi turunda düşman öldürünce 8 geçici can ve o tur Haste ek eylemi.', bag='yok')
    g('elixir-of-vigilance#0', [TEK(), P('bicim', tetik='bonus', id='gozcu-eliksiri', sure='kalici', eliksir=True, kaynak=R(), inisiyatif=5, baskinYok=True)],
      'calisir', 'uzun dinlenmeye dek; içildiği savaşın inisiyatif sırası değişmez, sonraki savaşlarda +5 inisiyatif ve baskın dezavantajı yok.', bag='yok')
    eliksir('elixir-of-viciousness#0', 'keskin-eliksir', kritikEsik=19, kritikEnAz=18)
    eliksir('elixir-of-battlemage-focus#0', 'odak-eliksiri', buyuDc=2, buyuSaldiri=2)
    eliksir('elixir-of-peerless-focus#0', 'essiz-odak', konsantrasyonAvantaji=True, durumAvantaji=['Charmed'])

    # ---------------------------------------------------------------- hikâye ve özel
    g('mucevher-ejderha-yumurtasi#0', [], 'hikaye', 'çatlama Serüven/Game Master anlatısı; hat seçimi saf fonksiyon (`src/rules/gemEggLine.ts`), savaşta etkisi yok.')
    EK['kor-yumurtasi#0'] = 'Kozmik Anka\'nın kendi Rebirth from Ashes güdüsü (K109, `katalog109Ozel.ts`) yumurtayı savaşta yaratık olarak kurar; eşya o yumurtanın kalıntısıdır.'
    g('phoenix-flame-torch#1', [], 'hikaye', 'Kozmik Anka\'yı yeniden tutuşturma Serüven/Game Master anlatısı (savaş dışı).')
    for iid in ('twins-of-night-and-day-day', 'twins-of-night-and-day-night'):
        ESYA[iid] = {'uyumGrubu': 'ikizler-gece-gunduz'}
        EK[f'{iid}#3'] = 'iki ikiz tek uyum yuvası sayılır (`uyumGrubu`, oluşturucu sayacı ve savaş).'
    g('bukrek-fang#4', [P('algi', titresimFt=30)], bag='yok')

    # ---------------------------------------------------------------- SRD eşyaları (data/items-srd.json; Game Master'a bırakılmışlar)
    def oz(id_, ad, ilkeller, bag=None):
        return {'id': id_, 'ad': ad, 'ilkeller': ilkeller, **({'bag': bag} if bag else {})}

    SRD['berserker-axe'] = [
        oz('can', 'Hit Point artışı', [P('canArtisi', miktar='$lvl')], 'yok'),
        oz('lanet', 'Curse (berserk)', [
            P('zarEtkisi', tetik='hasarAlinca', hedef='kendi', save=SV('wis', 15), cilginlik=True, sure='kalici', kosul=['cilginDegil'], ad='Berserk'),
            P('saldiriEtkisi', etki='dezavantaj', digerSilahlar=True)]),
    ]
    SRD['defender'] = [
        oz(f'aktar-{n}', f'Defender: {n} bonusu AC\'ye', [P('zarEtkisi', tetik='serbest', hedef='kendi', acBonusu=n, zar=str(n), zarYonu='eksi', zarIcin=['saldiri'],
            hasarCezasi=n, sure='hedefTurBasi', kosul=['kendiTurunda'], turdaBir=True)])
        for n in (1, 2, 3)
    ]
    SRD['energy-bow'] = [
        oz('enerji', 'Energy arrow', [P('silahOzelligi', hasarTuru='force')]),
        oz('kisitlama', 'Arrow of Restraint', [
            P('bicim', tetik='serbest', id='kisitlama-oku', sure='kalici', saldiridaBiter='menzilli'),
            P('durumUygula', tetik='isabet', hedef='vurulan', durum='Restrained', save=SV('str', 15), sure=10, tekrarKurtulma=True, saldiriTuru='menzilli',
              kosul=['bicim:kisitlama-oku'])]),
    ]
    SRD['hat-of-many-spells'] = [
        oz('bilinmeyen', 'Unknown Spell', [K(1, kisa=True), P('buyuVer', kopyaEnCokSeviye=5, bedava={'id': 'y'})], 'yok'),
    ]
    SRD['nine-lives-stealer'] = [
        oz('can-calma', 'Life Stealing', [TEK(5), P('aniOlum', tetik='isabet', hedef='vurulan', dogal20=True, canEnCok=100, save=SV('con', 15),
            muafTurler=['construct', 'undead'], olunceHarca=True, kaynak=R())]),
    ]
    SRD['quarterstaff-of-the-acrobat'] = [
        oz('isik', 'Dim Light', [P('algi', losFt=10)], 'yok'),
        oz('akrobasi', 'Acrobatic Assist', [P('beceriBonusu', beceriler='acrobatics', avantaj=True)], 'yok'),
        oz('savusturma', 'Attack Deflection', [K(1, kisa=True), P('tepki', olay='banaIsabet', etki='acBonusu', miktar=5, kaynak=R())], 'yok'),
        oz('firlatma', 'Ranged Weapon', [P('silahFirlat', normalFt=30, uzunFt=120)]),
    ]
    SRD['rod-of-lordly-might'] = [
        oz('dugme1', 'Button 1: flame blade', [P('bicim', tetik='bonus', id='alev-kilici', sure='kalici', ekHasar='2d6', hasarTuru='fire')]),
        oz('can-emme', 'Drain Life', [K(1, id='dr'), P('hasar', tetik='isabet', hedef='vurulan', zar='4d6', hasarTuru='necrotic', save=SV('con', 17), saldiriTuru='yakin',
            kaynak=R('dr')), P('iyilestirme', tetik='isabet', hedef='kendi', miktar='2d6', bagli=True)]),
        oz('felc', 'Paralyze', [K(1, id='pa'), P('durumUygula', tetik='isabet', hedef='vurulan', durum='Paralyzed', save=SV('con', 17), sure=10, tekrarKurtulma=True,
            saldiriTuru='yakin', kaynak=R('pa'))]),
        oz('dehset', 'Terrify', [K(1, id='te'), P('durumUygula', tetik='eylem', hedef='dusmanlar', yaricapFt=30, durum='Frightened', save=SV('wis', 17), sure=10,
            tekrarKurtulma=True, kaynak=R('te'))], 'yok'),
    ]
    SRD['talisman-of-pure-good'] = [
        oz('aforoz', 'Pure Rebuke', [TEK(7), P('aniOlum', tetik='eylem', hedef='dusman', menzilFt=120, save=SV('dex', 20), dezavantajTur=['fiend', 'undead'],
            basariZar='4d6', basariTur='psychic', yerde=True, kaynak=R())], 'yok'),
    ]
    SRD['talisman-of-ultimate-evil'] = [
        oz('son', 'Ultimate End', [TEK(6), P('aniOlum', tetik='eylem', hedef='dusman', menzilFt=120, save=SV('dex', 20), dezavantajTur=['celestial'],
            basariZar='4d6', basariTur='psychic', yerde=True, kaynak=R())], 'yok'),
    ]
    SRD['vorpal-sword'] = [
        oz('kesme', 'Vorpal', [P('direnc', tip='del', turler=['slashing']),
            P('aniOlum', tetik='isabet', hedef='vurulan', dogal20=True, kafa=True, yerineZar='30', yerineTur='slashing')]),
    ]

    # Rod of Absorption: tek hedefli büyüyü tepkiyle emme (`tepki.depoyaEkle`), depolanan seviyeyi büyü yuvasına çevirme.
    SRD['rod-of-absorption'] = [
        oz('enerji', 'Absorbed energy', [TEK(5, 'e')], 'yok'),
        oz('emme', 'Spell Absorption', [P('tepki', olay='dusmanBuyuAtiyor', etki='buyuIptal', tekHedef=True, depoyaEkle={'id': 'e'})], 'yok'),
    ] + [oz(f'yuva-{n}', f'Stored energy: level {n} slot', [P('yuvaGeriKazan', tetik='bonus', enCokSeviye=n, kaynak=R('e', n))], 'yok') for n in range(1, 6)]
    SRD_ESYA['rod-of-absorption'] = {'offCombat': None, 'text': 'tek hedefli büyüyü tepkiyle emer (etkisiz), seviyesi depoya; depodan 1–5. seviye büyü yuvası (bonus eylem, seviye kadar enerji)'}
    # Spell Scroll: parşömenin büyüsü kayıtta tutulmaz: bir kez, 3. seviyeye dek herhangi bir büyü slotsuz.
    SRD['spell-scroll'] = [
        oz('okuma', 'Read the scroll', [TEK(1), P('buyuVer', kopyaEnCokSeviye=3, bedava={'id': 'y'})], 'yok'),
    ]
    SRD_ESYA['spell-scroll'] = {'offCombat': None, 'text': 'tek kullanımlık: 3. seviyeye dek bir büyü slotsuz yapılır (parşömenin büyüsü savaşta seçilir)'}
    # Wand of Enemy Detection: en yakın karşılık: görünmez/gizlenmiş yaratıkları görme (1 dakika).
    SRD['wand-of-enemy-detection'] = [
        oz('sezme', 'Enemy detection', [K(7, '1d6+1'), P('algi', tetik='eylem', gorunmezGor=True, sure=10, kaynak=R())], 'yok'),
    ]
    SRD_ESYA['wand-of-enemy-detection'] = {'offCombat': None, 'text': 'eylem, 1 yük: 1 dakika görünmez yaratıkları görürsün (düşmanın yönünü sezmenin savaş karşılığı); 7 yük, şafakta 1d6 + 1'}
