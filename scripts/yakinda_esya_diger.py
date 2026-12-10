# -*- coding: utf-8 -*-
"""
Görev YAKINDA-SIFIR (kural sürümü 136): katalog ZIRH, KALKAN ve AKSESUAR güçlerinin paket ilkelleri (`yakinda-esya.py` içe aktarır).

Her satır: `g('<eşya>#<sıra>', [ilkeller], durum, not, bag)`; seçimli güç `secim(...)`. Zırh/aksesuar eşyası bir silaha bağlı
değildir (isabet ilkelleri her silahta); eldiven güçleri `bag='silahsiz'` ile yalnız Unarmed Strike'ta.
Kısmi (`kismi`) güçlerde not neyin yaklaşık olduğunu söyler.
"""

TUM = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder']
BPS = ['bludgeoning', 'piercing', 'slashing']
ELEM = ['acid', 'fire', 'cold', 'lightning', 'thunder']


def yukle(m):
    g, secim, P, K, R, SV = m.g, m.secim, m.P, m.K, m.R, m.SV
    ESYA = m.ESYA

    def AZ(n, turler=TUM, **kw):
        return P('direnc', tip='azalt', miktar=n, turler=turler, **kw)

    def BEC(beceri, miktar=None, avantaj=False, **kw):
        d = {'beceriler': beceri}
        if miktar is not None:
            d['miktar'] = miktar
        if avantaj:
            d['avantaj'] = True
        return P('beceriBonusu', **d, **kw)

    # ---------------------------------------------------------------- hafif zırhlar
    g('ravenwing-leather#2', [P('ekHasar', zar='1d4', hasarTuru='piercing', saldiri='menzilli', kosul=['yuksekten'], turdaBir=True)])
    g('mossmantle-armor#2', [P('iyilestirme', tetik='turBasi', hedef='kendi', miktar='1d4', kosul=['kendiYuzey:calilik/entangle/plant-growth/spike-growth'])])
    g('moonshift-hide#1', [
        P('gecicCan', tetik='bicimeGirince', hedef='kendi', miktar=18),
        P('zarEtkisi', acBonusu=1, kosul=['kendiSekilli', 'gecicCanli']),
        AZ(1, kosul=['kendiSekilli', 'gecicCanli']),
        P('koruma', buyulereAvantaj=True, kosul=['kendiSekilli', 'gecicCanli'])],
      'calisir', 'biçime girince en az 18 geçici can (Wild Shape\'in kendi geçici canı yüksekse o kalır); geçici can sürdükçe AC +1, gelen hasar −1, büyülere karşı kurtarma avantajı.')
    secim('sporewarden-leather#2', [
        ('Spor Kesesi: Boğucu Spor', [K(2, '1d2'),
            P('yuzeyOlustur', tetik='bonus', yuzey='alan', yaricapFt=10, menzilFt=15, sure=2, zaman=['girince', 'turBasi'], save=SV('con', 15),
              hasar='2d6', hasarTuru='poison', durum='Poisoned', kaynak=R())]),
        ('Spor Kesesi: Canlandıran Spor', [
            P('zarEtkisi', tetik='bonus', hedef='dostlar', yaricapFt=10, zar='1d4', zarIcin=['saldiri'], sure=1, kaynak=R()),
            P('hiz', tetik='bonus', hedef='dostlar', yaricapFt=10, artiFt=10, sure=1)]),
    ], 'kismi', 'Canlandıran Spor alan bırakmaz: bonus eylemle 10 ft çevrendeki dostlara o tur +10 ft hız ve saldırıya +1d4 verir (15 ft uzaktaki nokta yerine sen merkezsin).')
    g('crimson-stalker-leather#2', [P('ekHasar', zar='1d6', hasarTuru='piercing', saldiri='yakin', turdaBir=True), P('direnc', tip='del', turler=['piercing'])],
      'kismi', 'yalnız senin yakın dövüş silah isabetlerin (dostlarınınki yok) turda bir +1d6 delici; delici hasarın direnci deler.')
    g('twilight-leather#1', [BEC('stealth', 1)])
    g('twilight-leather#2', [BEC('stealth', 2, kosul=['kendiLos']), P('zarEtkisi', kurtulmaBonusu=1, kosul=['kendiLos'])])
    g('corsair-captains-coat#1', [BEC('persuasion', 1)])
    g('corsair-captains-coat#3', [K(1),
        P('durumUygula', tetik='bonus', hedef='dusmanlar', yaricapFt=10, enCok=2, durum='Charmed', save=SV('wis', 14), sure=1, kaynak=R())])
    g('minstrels-favor-jerkin#1', [P('gecicCan', tetik='iyilestirince', hedef='kendi', miktar=5, kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'kendi turunda bir yaratığı iyileştirince 5 geçici can (iksir dahil); Bardic Inspiration vermek tetiklemez.')

    # ---------------------------------------------------------------- orta ve ağır zırhlar
    g('shadowknight-half-plate#2', [BEC('stealth', avantaj=True, kosul=['kendiLos']), AZ(2, kosul=['kendiLos'])])
    g('venomcarapace-scale#2', [K(2, '1d2'),
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='2d6', hasarTuru='poison', save=SV('con', 15, True), tepkiyle=True, kaynak=R()),
        P('yuzeyOlustur', tetik='yakinVuruldum', yuzey='poison', yaricapFt=5, sure=2, bagli=True)])
    g('barkweave-breastplate#2', [P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d6', hasarTuru='radiant', kosul=['hedefTur:undead'])])
    g('sparkmesh-chain-shirt#2', [K(2, '1d2'),
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d8', hasarTuru='lightning', save=SV('dex', 14), tepkiyle=True, kaynak=R()),
        P('zarEtkisi', tetik='yakinVuruldum', hedef='olaydaki', tepkiYok=True, save=SV('dex', 14), sure='hedefTurBasi', bagli=True)],
      'kismi', 'yıldırım hasarı ve tepki kaybı ayrı DEX 14 kurtarma zarıyla.')
    g('mindward-half-plate#2', [P('iyilestirme', tetik='kurtulunca', olayKaynagi='buyu', hedef='kendi', miktar='1d6', turdaBir=True)])
    g('sunburst-breastplate#1', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['radiant'], hedef='vurulanCevresi', yaricapFt=10, dezavantaj=['saldiri'],
        save=SV('con', 13), sure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'dezavantaj yalnız sonraki saldırıda değil, hedefin sonraki turunun sonuna dek bütün saldırılarında.')
    g('slipstream-chain-shirt#1', [P('hiz', tetik='iyilestirince', hedef='kendi', artiFt=0, firsatYok=True, sure='tur')])
    g('hellforge-plate#2', [P('hasar', tetik='kurtulunca', olayKaynagi='buyu', hedef='olaydaki', menzilFt=60, zar='2d4', hasarTuru='fire', tepkiyle=True)])
    g('plate-of-endurance#2', [P('koruma', itmeDirenci=True, itmeAzaltFt=5)],
      'calisir', 'zorla itme/çekmeye avantajlı STR kurtarma zarı (geçersen kımıldamazsın), geçemezsen mesafe 5 ft kısalır (her mesafede).')
    g('devouring-bone-plate#1', [P('saldiriEtkisi', etki='bonus', miktar=1, saldiri='yakin')])
    g('devouring-bone-plate#2', [P('gecicCan', tetik='oldurunce', hedef='kendi', miktar=10, kosul=['kendiTurunda'], turdaBir=True),
        P('hiz', tetik='oldurunce', hedef='kendi', artiFt=10, sure=2, kosul=['kendiTurunda'], turdaBir=True)])
    g('reapers-iron-plate#1', [AZ(2), P('koruma', itmeDirenci=True)])
    g('reapers-iron-plate#2', [K(1),
        P('hasar', tetik='eylem', hedef='dusmanlar', yaricapFt=15, zar='3d6', hasarTuru='necrotic', save=SV('con', 15, True), basarisizHizCarpan=0.5, basarisizSure=2, kaynak=R())])
    g('plate-of-devotion#1', [AZ(1)])
    secim('plate-of-devotion#2', [
        ('Ebedi Adanmışlık: Channel Divinity', [K(1), P('kaynakYenile', tetik='bonus', yenile={'id': 'channelDivinity', 'maliyet': 1}, enCok=1, kaynak=R())]),
        ('Ebedi Adanmışlık: Geçici can', [P('gecicCan', tetik='bonus', hedef='kendi', miktar=12, kaynak=R())]),
    ], 'calisir', 'iki düğme aynı yükü harcar: Channel Divinity kullanımı geri gelir ya da (özelliği olmayan karakter için) 12 geçici can.')
    g('scorched-iron-plate#1', [AZ(1)])
    g('forcewave-chain-mail#1', [AZ(1)])
    g('forcewave-chain-mail#2', [P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d4', hasarTuru='force', turdaBir=True),
        P('zorlaHareket', tetik='yakinVuruldum', hedef='olaydaki', yon='it', mesafeFt=5, save=SV('str', 13), turdaBir=True)])
    g('verdigris-bastion-plate#1', [AZ(3, BPS)])
    g('verdigris-bastion-plate#2', [P('koruma', itmeBagisikligi=True, durumBagisikligi=['Prone'], kosul=['kendiYerde']), P('hiz', artiFt=-5)],
      'kismi', 'yerdeyken zorla harekete ve Prone\'a bağışıklık, hız −5 ft; uzun atlama yasağı uygulanmaz (bedelin yalnız hız kısmı).')
    g('primordial-knight-plate#1', [AZ(1)])
    g('solitude-knight-plate#1', [AZ(1, BPS)])
    g('solitude-knight-plate#2', [P('sonrakiIsabet', tetik='iskalandim', zar='1d8', saldiri='yakin', olayTuru=False, hedefe=True, sure=2, turdaBir=True)],
      'kismi', 'ıskalayan saldırgana sonraki yakın dövüş isabetin +1d8 (silah türü değil ek hasar); DC 15 STR Prone kısmı ve kalkanla vurulma tetiği yok.')
    g('royal-remnant-plate#2', [P('iyilestirme', tetik='turBasi', hedef='kendi', miktar='1d6+2', kosul=['canCeyrekAlti'])],
      'kismi', 'canın en yüksek canının çeyreğinin altındayken tur başında 1d6 + 2 iyileşirsin (çeyrek eşiğinde kesilmez).')
    g('crimson-fiend-plate#1', [P('ekHasar', zar=3, hasarTuru='silah', saldiri='hepsi'), AZ(-3)],
      'kismi', 'isabet eden silah ve büyü saldırılarına +3 (alan büyüsünün hedef başına +2\'si yok); aldığın her hasar +3.')
    g('spellblade-coat#1', [P('sonrakiIsabet', tetik='hasarVerince', olayKaynagi='buyu', zar='1d6', saldiri='silah', olayTuru=True, sure=2, turdaBir=True)],
      'kismi', 'büyüyle hasar verince sonraki silah isabetine aynı türden +1d6; yük harcayan silah yeteneğinin DC +1\'i yok.')
    g('primordial-knight-plate#2', [P('hasar', tetik='hasarVerince', olayKaynagi='alan', hedef='olaydaki', zar='1d6', hasarTuru='force')],
      'kismi', 'büyü olmayan alan yeteneğinle (Dragonborn nefesi, özellik alanı) hasar verdiğin her hedefe +1d6 (güç türünde); alanın +5 ft genişlemesi yok.')
    g('raptor-feather-coat#1', [P('ekHasar', zar='1d6', hasarTuru='silah', saldiri='silah', kosul=['ziplamaTurunda'], turdaBir=True),
        P('ekHasar', zar='1d6', hasarTuru='silah', saldiri='silah', kosul=['yuksekten'], turdaBir=True)],
      'calisir', 'atladığın turda ya da 10 ft yüksekten ilk silah isabeti (turda bir, her koşul ayrı) +1d6.')
    g('bramble-iron-plate#1', [P('hasar', tetik='dashYapinca', hedef='bitisikDusmanlar', zar='1d6', hasarTuru='piercing', turdaBir=True)],
      'kismi', 'Dash yapınca o an bitişiğindeki düşmanlar 1d6 delici alır; yol boyunca geçilen düşmanlar ve Shove/Grapple tetiği yok.')
    g('silentblade-scale#1', [BEC('stealth', avantaj=True)])
    g('silentblade-scale#2', [P('gizliKal', iskalarsa=True)],
      'kismi', 'gizliyken ıskalayan saldırın gizliliğini bozmaz (sessiz adım); Tremorsense ve uyuyan grup kuralı ayrı değil.')

    # ---------------------------------------------------------------- cübbeler (zırhsız)
    g('weavewoven-robe#1', [P('buyuGucu', dcBonusu=2, saldiriBonusu=1)])
    g('weavewoven-robe#2', [P('iyilestirme', tetik='kurtulunca', olayKaynagi='buyu', hedef='kendi', miktar='1d6', turdaBir=True)])
    g('resonant-caster-robe#1', [P('hasar', tetik='hasarVerince', olayKaynagi='cantrip', hedef='olaydaki', zar='$cha1', hasarTuru='force', turdaBir=True)],
      'kismi', 'ek hasar güç (force) türünde (cantrip\'in türünde değil).')
    g('resonant-caster-robe#2', [P('gecicCan', tetik='turBasi', hedef='kendi', miktar='$cha1')])
    g('soulmender-monk-vest#1', [P('ekSaldiri', tetik='iskalandim', hedef='olaydaki', tepkiyle=True)], bag='silahsiz')
    g('soulmender-monk-vest#2', [P('iyilestirme', tetik='kurtulunca', olayKaynagi='buyu', hedef='kendi', miktar='1d4', turdaBir=True)])
    g('tidecaller-robe#2', [P('iyilestirme', tetik='turBasi', hedef='kendi', miktar='1d4', kosul=['kendiSuda'])])
    g('tidecaller-robe#3', [K(1, kisa=True), P('yuzeyOlustur', tetik='eylem', yuzey='water', yaricapFt=10, menzilFt=30, sure=3, kaynak=R())])
    g('venomweaver-robe#2', [P('hasar', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=['poison'], hedef='olaydaki', zar='1d4', hasarTuru='poison', turdaBir=True)])
    g('vigil-shroud-robe#1', [P('iyilestirme', tetik='turBasi', hedef='dostlar', yaricapFt=10, miktar='1d4', haricKendi=True, yalnizYarali=True)])

    # ---------------------------------------------------------------- kalkanlar
    g('walking-bastion-shield#2', [K(2, '1d2'),
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='2d6', hasarTuru='force', tepkiyle=True, kaynak=R()),
        P('zorlaHareket', tetik='yakinVuruldum', hedef='olaydaki', yon='it', mesafeFt=10, save=SV('str', 16), sonrasi='yereSer', bagli=True)])
    g('deflector-knight-shield#1', [P('saldiriEtkisi', etki='dezavantaj', saldiri='menzilli', yon='bana')])
    g('deflector-knight-shield#2', [K(2, '1d2'),
        P('hasar', tetik='uzaktanIskalandim', hedef='olaydaki', menzilFt=60, zar='2d6', hasarTuru='force', save=SV('dex', 15, True), tepkiyle=True, kaynak=R())])
    g('dreadwall-shield#1', [K(1), P('yuvaGeriKazan', tetik='buyuYuvasi', enCokSeviye=1, kaynak=R())],
      'kismi', 'ek yuva yerine: ilk slotlu büyünden sonra bir 1. seviye yuva geri gelir (uzun dinlenmede bir kez).')
    g('dreadwall-shield#2', [P('aura', yaricapFt=15, suzgec='dusmanlar', etki='kurtulmaDezavantaji', durumlar=['Frightened'])])
    g('cinderback-shield#1', [K(2, '1d2'),
        P('bicim', tetik='bonus', id='cinderback-siper', sure=2, acBonusu=1, kaynak=R()),
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d6', hasarTuru='fire', kosul=['bicim:cinderback-siper']),
        P('hasar', tetik='iskalandim', hedef='olaydaki', zar='1d6', hasarTuru='fire', kosul=['bicim:cinderback-siper'])],
      'kismi', 'saldırgan 1d6 ateş alır; yüzey tutuşması yalnız ateşin değdiği yüzey çözücüsünden.')
    g('shadecloak-greatshield#1', [K(1, kisa=True),
        P('yuzeyOlustur', tetik='bonus', yuzey='alan', yaricapFt=10, sure=2, karanlik=True, kaynak=R()),
        P('bicim', tetik='bonus', id='shadecloak-perde', sure=1),
        BEC('stealth', avantaj=True, kosul=['bicim:shadecloak-perde'])])
    g('briarvine-shield#1', [K(1, kisa=True),
        P('hasar', tetik='bonus', hedef='dusman', menzilFt=10, zar='1d6', hasarTuru='piercing', save=SV('str', 13), basarisizDurum='Restrained', basarisizSure='hedefTurSonu', kaynak=R())])
    g('piercing-knight-shield#1', [P('bicim', tetik='isabet', id='piercing-siper', sure=1), AZ(4, BPS, kosul=['bicim:piercing-siper'])],
      'kismi', 'kalkanla saldırı isabet edince sonraki turunun başına dek her silah darbesi 4 azalır (yalnız ilki değil).')
    g('spellmirror-greatshield#1', [K(3, '1d3'), P('tepki', olay='hasarAlinca', etki='yariya', kaynak=R())],
      'kismi', 'tepkiyle aldığın hasar yarıya iner (yalnız büyü değil her hasarda); geri tepme ışını ve +4 AC yok.')
    g('one-eyed-mortar-shield#1', [K(2, '1d2'),
        P('hasar', tetik='eylem', hedef='alan', menzilFt=60, yaricapFt=10, zar='4d6', hasarTuru='fire', save=SV('dex', 15, True), basarisizItFt=5, kaynak=R())],
      'kismi', 'alanda yalnız düşmanlar; siper yok sayma ve yanıcı yüzey tutuşması yüzey çözücüsüne bağlı.')
    g('flamevisage-greatshield#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=15, save=SV('dex', 14, True), hasarlar=[{'zar': '3d6', 'hasarTuru': 'fire'}], kaynak=R()),
        P('zarEtkisi', tetik='eylem', hedef='kendi', acBonusu=1, sure=1),
        P('hiz', tetik='eylem', hedef='kendi', artiFt=0, carpan=0, sure='tur')],
      'kismi', 'kalan hız o tur durur (yarıya inmek yerine); +1 AC sonraki turunun başına dek; konide yanma (Burning) yok, yalnız 3d6 ateş (DEX 14 yarı).')
    g('barbed-monolith-shield#1', [P('hasar', tetik='durumVerince', hedef='olaydaki', zar='1d8', hasarTuru='piercing', kosul=['kalkanli', 'hedefDurum:Prone'], turdaBir=True)],
      'kismi', 'kalkanla birine Prone verince 1d8 delici (psişik, kanama ve itme ekleri yok).')

    # ---------------------------------------------------------------- set ve boss eşyaları (zırh)
    g('abandoned-phylactery-pendulum#3', [P('zarEtkisi', tetik='isabet', hedef='vurulan', dezavantaj=['kurtulma'], sure=1, kosul=['hedefTur:undead/construct'])],
      'kismi', 'Frightened bağışıklığı delinmez; bağışık türlere (Undead, Construct) isabetinde bir tur kurtarma dezavantajı.')
    g('robe-of-the-blindspot#6', [P('koruma', buyulereAvantaj=True, kosul=['dostBitisik'])],
      'kismi', 'set sinerjisi: dost yanındayken büyülere karşı kurtarma avantajı (Counterspell/Dispel zar dezavantajı ve Korku Yükü yok).')
    g('mountain-crushers-chained-monolith#1', [P('yuzeyOlustur', tetik='isabet', yuzey='alan', yaricapFt=5, sure='kalici', zorluArazi=True, kosul=['kritik'])],
      'kismi', 'yalnız kritikte (Prone düşürmede değil) hedefin çevresi zorlu araziye döner.')
    g('champions-crag-harness#5', [K(2),
        P('meydanOkuma', tetik='bonus', hedef='dusman', menzilFt=30, save=SV('wis', 19), sure=2, kaynak=R()),
        P('gecicCan', tetik='yakinVuruldum', hedef='kendi', miktar=10, kosul=['hedefMeydan'])],
      'kismi', 'meydan okunan düşmandan yakın dövüş darbesi aldıkça +10 geçici can (birikmez, en çok 10).')
    g('champions-crag-harness#6', [P('koruma', carpmaEk='3d6')],
      'kismi', 'çarpma hasarına +3d6 ezici; çarpışanların Prone olması yok.')
    g('kaltakkirans-maw-chain-greatsword#0', [P('saldiriEtkisi', etki='bonus', miktar=3, saldiri='yakin'),
        P('ekHasar', zar='1d6', hasarTuru='slashing', saldiri='yakin'), P('ekHasar', zar='1d6', hasarTuru='piercing', saldiri='yakin')],
      'kismi', 'zırh bağı ayrı denetlenmez; +3 saldırı, ek 1d6 kesici + 1d6 delici (adaptif tür yerine sabit).')
    secim('kaltakkirans-maw-chain-greatsword#1', [
        ('Çift Form: Kilitli Kılıç', [P('bicim', tetik='bonus', id='kaltak-form', sure='kalici', ekHasar='2d6', hasarTuru='slashing')]),
        ('Çift Form: Açık Zincir', [P('bicim', tetik='bonus', id='kaltak-form', sure='kalici', ekHasar='1d6', hasarTuru='slashing', erisimFt=10)]),
    ], 'kismi', 'iki form birbirinin yerini alır (Kilitli Kılıç +2d6, Açık Zincir +1d6 ve 15 ft erişim); ek hasar kesici (adaptif değil), ustalık değişimi yok.')
    g('kaltakkirans-maw-chain-greatsword#2', [K(2),
        P('durumUygula', tetik='eylem', hedef='dusman', menzilFt=15, durum='Restrained', save=SV('str', 18), tekrarKurtulma=True, sure=10, kaynak=R()),
        P('surekliHasar', tetik='eylem', hedef='dusman', menzilFt=15, zar='2d6', hasarTuru='necrotic', sure=10, save=SV('str', 18), kosul=['hedefDurum:Restrained'])],
      'kismi', 'saldırı zarı yerine doğrudan STR 18 kurtarma; Restrained olan tur başı 2d6 nekrotik alır (kendi STR 18 kurtarmasıyla biter); zayıflık ve yüzey dönüşümü yok.')
    g('kaltakkirans-maw-chain-greatsword#3', [
        P('hasar', tetik='bonus', hedef='dusman', menzilFt=15, zar='2d6', hasarTuru='slashing', kosul=['hedefDurum:Restrained'], basarisizCekFt=10, basarisizDurum='Prone')],
      'calisir', 'sarmaldaki (Restrained) hedefe 2d6 kesici, 10 ft çekme ve Prone.')
    g('kaltakkirans-maw-chain-greatsword#4', [P('ekHasar', zar='1d6', hasarTuru='necrotic', saldiri='yakin', kosul=['hedefDurum:Restrained'])],
      'kismi', 'taş eşleşmesi denetlenmez: sarmaldaki hedefe +1d6.')

    # ---------------------------------------------------------------- başlıklar
    g('vigilant-drake-helm#1', [P('iyilestirme', tetik='turBasi', hedef='kendi', miktar='1d4')])
    g('vigilant-drake-helm#2', [K(1, kisa=True),
        P('isaret', tetik='bonus', hedef='dusman', id='drake-av', menzilFt=30, sure=3, avantaj='isaretleyen', kaynak=R()),
        P('gecicCan', tetik='oldurunce', hedef='kendi', miktar=10, kosul=['isaretli:drake-av'])])
    g('shadowtracker-hood#1', [P('zarEtkisi', kritikAralik=19, kosul=['kendiLos'])])
    g('shadowtracker-hood#2', [K(1), P('algi', tetik='bonus', gorunmezGor=True, sure=10, kaynak=R())])
    g('weavebound-circlet#0', [P('buyuGucu', dcBonusu=1, saldiriBonusu=2), BEC('arcana', 1)])
    g('embercrown-hood#1', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['fire'], hedef='olaydaki', kurtulmaBonusu=-2, sure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'sonraki büyünün DC +2\'si yerine: ateş hasarı verdiğin düşmanın kurtarma zarları sonraki turunun sonuna dek −2.')
    g('apex-stalker-helm#1', [P('saldiriEtkisi', etki='bonus', miktar=1, saldiri='menzilli', kosul=['yuksekten'])])
    g('crimson-fury-circlet#1', [P('hasar', tetik='saldirmadanTurSonu', hedef='kendi', zar='1d4', hasarTuru='necrotic')],
      'kismi', 'turu hiçbir düşmana saldırmadan bitirince 1d4 nekrotik (ıskalanan saldırı da sayılır).')
    g('stormsong-hat#1', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['thunder', 'lightning'], hedef='olaydaki', kurtulmaBonusu=-1, sure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True),
        P('sonrakiIsabet', tetik='hasarVerince', olayTurleri=['thunder', 'lightning'], zar='1d4', hasarTuru='thunder', saldiri='buyu', sure=2, kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'DC +1 yerine vurduğun düşmanın kurtarma zarları −1; +1d4 gürültü sonraki büyü saldırısı isabetine.')
    g('diadem-of-spellstrike#0', [P('sonrakiIsabet', tetik='durumVerince', zar='$buyu1', saldiri='silah', olayTuru=False, sure=2, kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'ek hasar silahın türünde değil güç türünde; en çok +5 sınırı yok.')
    g('dawnmender-circlet#0', [P('iyilestirme', tetik='iyilestirince', hedef='kendi', miktar='1d6', kosul=['hedefBaskasi'], turdaBir=True)])
    g('quickwit-cowl#0', [P('hiz', artiFt=10, kosul=['turEnCok:2']), P('zarEtkisi', inisiyatifBonusu=1)])
    g('sparkcrest-circlet#0', [P('gecicCan', tetik='hasarVerince', olayTurleri=['lightning', 'thunder'], hedef='kendi', miktar=4, kosul=['kendiTurunda'], turdaBir=True)])
    g('pale-blood-mask#0', [P('sonrakiIsabet', tetik='hasarVerince', olayTurleri=['slashing'], zar='1d4', saldiri='silah', bonus=2, sure=2, turdaBir=True)],
      'kismi', 'kanama izlenmez: kesici hasar verdiğinde sonraki silah isabetine +2 ve +1d4.')
    g('fungal-crown#0', [P('gecicCan', tetik='durumVerince', hedef='kendi', miktar=6, kosul=['hedefDurum:Poisoned'], turdaBir=True),
        P('sonrakiIsabet', tetik='durumVerince', zar='1d6', hasarTuru='poison', saldiri='hepsi', sure=2, kosul=['hedefDurum:Poisoned'], turdaBir=True)],
      'kismi', 'yalnız senin Poisoned verdiğin düşmanda (20 ft içindeki herhangi biri ve yüzey hasarı izlenmez).')
    g('snow-witch-hat#1', [P('hasar', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=['cold'], hedef='olaydaki', zar='1d4', hasarTuru='cold', turdaBir=True)],
      'kismi', 'soğuk hasarı verdiğin büyünün hedefine turda bir +1d4 soğuk; DC +1 yok.')
    g('starstone-crown#0', [P('buyuGucu', dcBonusu=1)], 'calisir', 'INT +2 (en çok 20) eşya etkisiyle (`effects.addAbility`), büyü DC +1.')
    ESYA['starstone-crown'] = {'effects': {'addAbility': {'int': 2}}}
    g('starstone-crown#1', [P('canArtisi', miktar=-10)])
    g('silvertear-mask#0', [BEC('persuasion,deception', 1)], 'calisir', 'CHA +2 (en çok 20) eşya etkisiyle (`effects.addAbility`), Persuasion/Deception +1.')
    ESYA['silvertear-mask'] = {'effects': {'addAbility': {'cha': 2}}}
    g('silvertear-mask#1', [P('zarEtkisi', hasarCezasi=2)])

    # ---------------------------------------------------------------- pelerinler
    g('shadowstep-cloak#0', [P('gorunmezlik', tetik='oldurunce', hedef='kendi', sure=2, saldirincaBiter=True, kosul=['kendiTurunda'], turdaBir=True)])
    g('shadowstep-cloak#1', [K(1, kisa=True), P('isinlan', tetik='bonus', mesafeFt=30, gorus=True, kosul=['kendiLos'], kaynak=R()),
        P('sonrakiIsabet', tetik='bonus', avantaj=True, saldiri='hepsi', sure='tur')],
      'kismi', 'varış altıgeninin loş olması denetlenmez.')
    g('weavefold-cloak#1', [K(2, '1d2'), P('tepki', olay='hasarAlinca', etki='yariya', turler=ELEM, kaynak=R())],
      'kismi', 'tepkiyle element hasarını yarıya indirir; sonraki isabete +1d6 element yok.')
    g('stormwing-cloak#1', [K(1, kisa=True), P('ucus', tetik='bonus', hizFt='yurume', sure=3, azamiIrtifaFt=5, yeredegmez=True, kaynak=R())])
    g('shadeblood-mantle#0', [P('zarEtkisi', kritikAralik=19, kosul=['gizli']), P('zarEtkisi', acBonusu=1, kosul=['kendiLos'])])
    g('cindermoth-cloak#1', [P('surekliHasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d4', hasarTuru='fire', save=SV('dex', 14), sure=10, yanma=True, turdaBir=True)],
      'calisir', 'yakın dövüşte vuran DEX 14 geçemezse yanar: tur başı 1d4 ateş, eylemle Prone olup söndürür (en çok 10 tur).')
    g('steamshell-cloak#0', [K(1, kisa=True), P('tepki', olay='banaIsabet', etki='acBonusu', miktar=2, kaynak=R())],
      'kismi', 'tepkiyle bu saldırıya +2 AC; buhar bulutu oluşmaz.')
    g('trailblazer-cloak#0', [P('zarEtkisi', acBonusu=1, kosul=['dashTurunda']), P('saldiriEtkisi', etki='dezavantaj', yon='bana', firsat=True, kosul=['dashTurunda'])])
    g('menders-mantle#1', [P('iyilestirme', tetik='hasarVerince', olayTurleri=['poison'], hedef='kendi', miktar='1d4', kosul=['kendiTurunda'], turdaBir=True),
        P('iyilestirme', tetik='durumVerince', hedef='kendi', miktar='1d4', kosul=['kendiTurunda', 'hedefDurum:Poisoned'], turdaBir=True)])

    # ---------------------------------------------------------------- eldivenler ve bileklikler
    secim('soulcatcher-gauntlets#1', [
        ('Ruh Akışı: Ruh Şifası', [P('iyilestirme', tetik='isabet', hedef='kendi', miktar='1d8', kosul=['kendiTurunda'], turdaBir=True, saldiriTuru='yakin')]),
        ('Ruh Akışı: Ruh Odağı', [P('sonrakiIsabet', tetik='isabet', avantaj=True, saldiri='hepsi', sure='tur', kosul=['kendiTurunda'], turdaBir=True, saldiriTuru='yakin')]),
    ], 'kismi', 'iki ayrı pasif: ilk Unarmed Strike isabetinde ikisi de işler (seçim sorulmaz).', bag='silahsiz')
    g('compass-gloves#1', [K(2, '1d2'), P('isinlan', tetik='eylem', mesafeFt=20, kaynak=R())],
      'kismi', 'başka yaratık yerine kendini 20 ft ışınlarsın.')
    g('blazing-fist-gauntlets#1', [P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d4', hasarTuru='slashing', sure=2, save=SV('con', 15), turdaBir=True)], bag='silahsiz')
    g('spellquick-gloves#0', [P('buyuGucu', saldiriBonusu=1)])
    g('spellquick-gloves#1', [K(1, kisa=True), P('buyuDegisimi', ceviklik=True, kaynak=R())],
      'calisir', 'bir cantrip\'i bonus eylemle yaparsın (yük harcanır; eylem cantrip\'inden sonra da kullanılabilir).')
    g('daredevil-bracers#0', [P('buyuGucu', saldiriBonusu=1)])
    g('daredevil-bracers#1', [P('buyuGucu', yakinDezYok=True)])
    g('skythunder-gloves#0', [P('hasar', tetik='hasarVerince', olayTurleri=['lightning', 'thunder', 'radiant'], hedef='olaydaki', zar='1d4', hasarTuru='thunder',
        save=SV('con', 14), basarisizHizFt=-10, basarisizSure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True)])
    g('slingmaster-gloves#0', [P('ekHasar', zar='1d4', hasarTuru='silah', saldiri='firlatma')])
    g('luminous-gauntlets#0', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['radiant'], hedef='olaydaki', dezavantaj=['saldiri'], isik=5, sure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'hedef ışık yayar ve sonraki turunun sonuna dek saldırıları dezavantajlı (yalnız ilki değil).')
    g('twinhand-gloves#0', [P('zarEtkisi', yanElDegistirici=True), BEC('sleight-of-hand', 1)])
    g('winterclaw-gloves#0', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['cold'], hedef='olaydaki', dezavantaj=['kurtulma'], kurtulmalar=['dex'], save=SV('con', 14),
        sure='hedefTurSonu', kosul=['kendiTurunda'], turdaBir=True),
        P('yuzeyOlustur', tetik='hasarVerince', olayTurleri=['cold'], yuzey='ice', yaricapFt=0, sure=2, kosul=['kendiTurunda'], bagli=True)],
      'kismi', 'buz yüzeyi hedefin kurtarmasından bağımsız oluşur.')
    g('warding-healer-gloves#0', [P('zarEtkisi', tetik='iyilestirince', hedef='olaydaki', direncler=BPS, sure=1, kosul=['hedefBaskasi'])])
    g('ichorous-gloves#0', [P('hasar', tetik='hasarVerince', olayTurleri=['acid'], hedef='vurulanCevresi', yaricapFt=5, vurulanHaric=True, zar='1d4', hasarTuru='acid', kosul=['kendiTurunda'], turdaBir=True)])
    g('sparkhand-gloves#0', [P('saldiriEtkisi', etki='avantaj', saldiri='yakin', kosul=['hedefMetal']), P('saldiriEtkisi', etki='avantaj', saldiri='yakin', kosul=['hedefSuda']),
        P('ekHasar', zar='1d4', hasarTuru='lightning', kosul=['hedefMetal']), P('ekHasar', zar='1d4', hasarTuru='lightning', kosul=['hedefSuda'])],
      'kismi', 'metal ve su koşulları ayrı işler (ikisi birden +2d4); su altıgeninde yıldırım zinciri yüzey çözücüsünden.', bag='silahsiz')

    # ---------------------------------------------------------------- çizmeler ve sandaletler
    g('darkstep-boots#1', [P('koruma', agYurur=True, bitkiYurur=True, kolayZemin='i', durumAvantaji=['Prone', 'Restrained'])],
      'kismi', 'ağ, bitki ve buz zorlu arazi değil; Prone/Restrained kurtarmalarında avantaj (tam bağışıklık değil); yağ/gres kayması sürer.')
    g('frostspike-boots#1', [K(2, '1d2'), P('isinlan', tetik='bonus', mesafeFt=15, gorus=True, kaynak=R()),
        P('yuzeyOlustur', tetik='bonus', yuzey='ice', yaricapFt=5, sure=2),
        P('durumUygula', tetik='bonus', hedef='bitisikDusmanlar', durum='Prone', save=SV('dex', 14))])
    g('skyvault-boots#0', [P('koruma', itmeDirenci=True)])
    g('skyvault-boots#1', [K(1), P('zarYenile', kim=['kendi'], testler=['kurtulma'], mod='arti', miktar=4, tepkiyle=True, kaynak=R())])
    g('skyvault-boots#2', [K(1, kisa=True), P('isinlan', tetik='bonus', mesafeFt=30, gorus=True, kaynak=R()),
        P('hasar', tetik='bonus', hedef='bitisikDusmanlar', zar='2d6', hasarTuru='fire', save=SV('dex', 15, True))])
    g('rushstrike-boots#0', [K(2, '1d2'), P('hiz', tetik='bonus', hedef='kendi', artiFt='$hiz', sure='tur', kaynak=R()),
        P('bicim', tetik='bonus', id='rushstrike-topuk', sure='tur'),
        P('saldiriEtkisi', etki='dezavantaj', yon='bana', firsat=True, kosul=['bicim:rushstrike-topuk'])])
    g('stormstep-boots#0', [P('hasar', tetik='durumVerince', hedef='olaydaki', zar='1d4', hasarTuru='thunder', save=SV('con', 14), basarisizDurum='Prone', kosul=['kendiTurunda'], turdaBir=True)])
    g('steadyfocus-boots#0', [P('koruma', itmeBagisikligi=True, durumBagisikligi=['Prone'], kosul=['konsantrasyon']), P('hiz', artiFt=5, kosul=['konsantrasyon'])],
      'calisir', 'konsantrasyon sürerken Prone\'a ve zorla harekete bağışıklık ve +5 ft hız.')
    g('springvault-boots#0', [BEC('acrobatics', 1), P('hiz', artiFt=0, ziplamaFt=5)])
    g('springvault-boots#1', [P('hasar', tetik='ziplayinca', hedef='bitisikDusmanlar', zar='1d4', hasarTuru='thunder', kosul=['kendiTurunda'], turdaBir=True)])
    g('waterskipper-sandals#0', [P('koruma', kolayZemin='nw')],
      'kismi', 'sığ ve derin su altıgenleri zorlu arazi değil; çok derin su sınırı sürer.')
    g('waterskipper-sandals#1', [P('sonrakiIsabet', tetik='turBasi', zar='1d4', hasarTuru='lightning', saldiri='hepsi', sure=1, kosul=['kendiSuda'])])
    g('waterskipper-sandals#2', [K(1), P('koruma', tetik='bonus', suUstu=True, sure=10, kaynak=R())])
    g('windstep-sandals#0', [P('hiz', artiFt=5, kosul=['zirhsiz', 'kalkansiz']), P('ekHasar', zar='$wisYari1', hasarTuru='silah', kosul=['zirhsiz', 'kalkansiz'])],
      'kismi', 'Unarmed Strike\'a WIS değiştiricisinin yarısı (en az 1; en çok 3 sınırı yok).', bag='silahsiz')
    g('sparkstride-boots#0', [P('sonrakiIsabet', tetik='dashYapinca', zar='1d4', hasarTuru='lightning', saldiri='hepsi', bonus=1, sure=2)])
    g('mirestrider-boots#0', [P('koruma', kolayZemin='nb'), BEC('athletics', avantaj=True, kosul=['kendiZemin:nb'])])

    # ---------------------------------------------------------------- yüzükler ve tılsımlar
    g('shadowspark-ring#0', [BEC('stealth', 1)])
    g('shadowspark-ring#1', [K(3, '1d3'), P('buyuDegisimi', ceviklik=True, okul='enchantment,illusion', seviyeli=True, saldiriSonrasi=True, kaynak=R())],
      'calisir', 'kendi turunda silahla isabet ettikten sonra eylem süreli bir Enchantment/Illusion büyüsünü bonus eylemle (yük ve yuva harcanır).')
    g('high-command-ring#0', [K(1, yen='depo'), P('kaynakYenile', tetik='oldurunce', yenile=R(), enCok=1),
        P('zarDegistir', tetik='isabet', mod='carpan', kaynak=R(), saldiri='hepsi')],
      'kismi', 'bir düşmanı düşürünce dolar; sonraki isabetinin hasar zarları bir kez daha eklenir (kritik hasarı; kritiğe bağlı diğer etkiler yok, 3 tur sınırı yerine savaş sonuna dek).')
    g('dazzling-halo-ring#0', [P('zarEtkisi', tetik='hasarVerince', olayKaynagi='buyu', hedef='olaydaki', zar='2', zarYonu='eksi', zarIcin=['saldiri'], isik=5, save=SV('con', 15), sure=2,
        kosul=['kendiParlak'], turdaBir=True)])
    g('snowburst-ring#0', [P('yuzeyOlustur', tetik='hasarVerince', olayTurleri=['cold'], yuzey='alan', yaricapFt=5, sure=2, zaman=['girince', 'turBasi'],
        save=SV('dex', 13), durum='Prone', kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'buz alanı (Prone kurtarmalı); harita buz yüzeyi değil.')
    g('lightcall-ring#0', [P('ekHasar', zar=2, hasarTuru='radiant', saldiri='hepsi', kosul=['hedefParlak']),
        P('hasar', tetik='hasarVerince', olayKaynagi='buyu', hedef='olaydaki', zar=2, hasarTuru='radiant', kosul=['hedefParlak'], turdaBir=True)],
      'kismi', 'kurtarmalı büyüde turda bir hedefe.')
    g('spellstrike-ring#0', [P('sonrakiIsabet', tetik='hasarVerince', olayKaynagi='cantrip', zar='$buyu1', saldiri='silah', sure=2, kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'en çok +5 sınırı yok.')
    g('eversight-shadow-ring#1', [P('ekHasar', zar='1d4', hasarTuru='silah', saldiri='hepsi', kosul=['hedefLos'], turdaBir=True)])
    g('whispering-promise-ring#0', [P('zarEtkisi', tetik='iyilestirince', hedef='olaydaki', zar='1d4', zarIcin=['saldiri', 'kurtulma'], sure=2)])
    g('sparkswall-ring#1', [P('direnc', tip='bagisiklik', turler=['lightning'], kosul=['kendiSuda'])],
      'kismi', 'su altıgenindeyken bütün yıldırım hasarına bağışıklık (yalnız zincir hasarı değil).')
    g('flinging-ring#0', [P('ekHasar', zar='1d4', hasarTuru='silah', saldiri='firlatma')])
    g('elemental-infusion-ring#0', [P('sonrakiIsabet', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=ELEM, zar='1d4', olayTuru=True, saldiri='silah', sure=2, kosul=['kendiTurunda'])])
    g('venomthorn-ring#0', [P('hasar', tetik='hasarVerince', olayTurleri=['poison'], hedef='olaydaki', zar=2, hasarTuru='poison', turdaBir=True),
        P('saldiriEtkisi', etki='bonus', miktar=1, kosul=['hedefDurum:Poisoned'])])
    g('locksmiths-ring#0', [BEC('stealth,sleight-of-hand', 2)])
    g('locksmiths-ring#1', [BEC('persuasion,deception,performance,intimidation', -1)])
    g('rootgrip-ring#0', [P('zarEtkisi', iyilestirmeEki=2)])
    g('fracture-ring#0', [P('zarEtkisi', tetik='hasarVerince', olayTurleri=['thunder'], hedef='olaydaki', tepkiYok=True, save=SV('con', 13), sure='hedefTurBasi',
        kosul=['kendiTurunda'], turdaBir=True)])
    g('spellwell-amulet#0', [P('buyuGucu', dcBonusu=1)])
