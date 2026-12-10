# -*- coding: utf-8 -*-
"""
Görev YAKINDA-SIFIR (kural sürümü 136): katalog SİLAH güçlerinin paket ilkelleri (`yakinda-esya.py` içe aktarır).

Her satır: `g('<eşya>#<sıra>', [ilkeller], durum, not)`; seçimli güç `secim(...)`, element/mevsim kipi `bicimSec(...)`.
Kısmi (`kismi`) güçlerde not neyin yaklaşık olduğunu söyler.
"""


def yukle(m):
    g, secim, bicimSec, P, K, R, SV, H, D = m.g, m.secim, m.bicimSec, m.P, m.K, m.R, m.SV, m.H, m.D
    ESYA, E5 = m.ESYA, m.ELEMENT5

    # ---------------------------------------------------------------- büyük kılıçlar, meçler, uzun kılıçlar
    g('giantbreaker-blade#2', [K(2, '1d2'),
        P('boyut', tetik='bonus', boyut='L', sure=10, kaynak=R()),
        P('gecicCan', tetik='bonus', hedef='kendi', miktar=15, bagli=True),
        P('zarEtkisi', tetik='bonus', hedef='kendi', avantaj=['kurtulma'], kurtulmalar=['str'], sure=10)],
      'kismi', 'boyut tek basamak (Large) büyür; STR kurtarma avantajı ve geçici can aynı düğmede.')
    g('starcleave#1', [P('saldiriEtkisi', etki='avantaj', kosul=['hedefKonsantrasyon'])])
    g('starcleave#2', [K(2, '1d2'),
        P('ekHasar', zar='2d6', hasarTuru='psychic', kaynak=R(), turdaBir=True),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Stunned', save=SV('int', 15), sure='hedefTurSonu', bagli=True)])
    g('crimson-maw#1', [P('iyilestirme', tetik='isabet', hedef='kendi', miktar='1d6', kosul=['kendiTurunda', 'hedefYasayan'], turdaBir=True)])
    g('crimson-maw#2', [K(1),
        P('bedel', tetik='bonus', zar='1d8', hasarTuru='necrotic', kaynak=R()),
        P('sonrakiIsabet', tetik='bonus', zar='3d6', hasarTuru='slashing', saldiri='silah', sure='tur')])
    g('mute-iron#1', [K(3, '1d3'),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', save=SV('con', 14), susturur=True, konsantrasyonDez=True, sure=2, kaynak=R(), turdaBir=True)])
    g('duelists-signet#1', [P('zarEtkisi', kritikAralik=19, kosul=['tekSilah'])])
    g('duelists-signet#2', [P('meydanOkuma', tetik='bonus', hedef='dusman', menzilFt=15, save=SV('wis', 16), sure=2)])
    g('duelists-signet#3', [K(3, '1d3'),
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='2d6', hasarTuru='necrotic', tepkiyle=True, kaynak=R())])
    secim('dirge-blade#1', [
        ('İki Ton: İlahi Ezgi', [K(3, '1d3'),
            P('zarEtkisi', tetik='bonus', hedef='dostlar', yaricapFt=15, zar='1d4', zarIcin=['saldiri'], sure=3, kaynak=R())]),
        ('İki Ton: Ağıt Çınlaması', [
            P('hasar', tetik='bonus', hedef='dusman', menzilFt=15, zar='2d6', hasarTuru='thunder', save=SV('con', 14, True),
              basarisizDurum='Deafened', basarisizSure=1, kaynak=R())]),
    ])
    g('windpoise#1', [K(2, '1d2'), P('ekSaldiri', tetik='eylem', hedef='dusmanlar', menzilFt=5, kaynak=R())])
    g('stormbrand#1', [], 'calisir', 'silahın yıldırım ek hasarı 136+ su yüzeyinde zincir tepkimesini tetikler (ek hasar türü yüzey çözücüsüne girer).')
    g('whispering-rapier#1', [P('buyuGucu', dcBonusu=1)])
    g('whispering-rapier#2', [K(2, '1d2'),
        P('hasar', tetik='bonus', hedef='dusman', menzilFt=30, zar='1d8', hasarTuru='psychic', save=SV('wis', 14),
          basarisizDurum='Frightened', basarisizSure='hedefTurSonu', kaynak=R())])
    g('stride-scimitar#1', [P('hiz', tetik='isabet', hedef='kendi', artiFt=10, sure='tur', firsatYok=True, kosul=['kendiTurunda'], turdaBir=True)],
      'kismi', 'fırsat saldırısı yokluğu turun kalanında bütün düşmanlara (yalnız vurulana değil).')
    g('blooddrinker#1', [P('zarEtkisi', acBonusu=1, kosul=['yanEl:dagger'])])
    g('blooddrinker#2', [K(3, '1d3'),
        P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d6', hasarTuru='piercing', sure=3, save=SV('con', 16), iyilesinceBiter=True, kaynak=R(), turdaBir=True),
        P('sonrakiIsabet', tetik='isabet', bonus=2, sure=2, bagli=True)])
    g('gloomfang#1', [P('zarDegistir', mod='yenidenAt', esik=2, saldiri='silah')],
      'kismi', 'yeniden atma silahın bütün hasar zarlarında (temel zar ayrımı yok).')
    g('gloomfang#2', [P('saldiriEtkisi', etki='avantaj', kosul=['hedefLos'])])
    g('spiteful-dagger#1', [P('ekHasar', zar='1d6', hasarTuru='psychic', kosul=['gizli'])])
    g('spiteful-dagger#2', [K(2, '1d2'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Charmed', save=SV('wis', 15), sure=2, hasarlaBiter=True, kaynak=R(), turdaBir=True)])
    g('frostbite-dagger#1', [P('zarEtkisi', acBonusu=1, kosul=['yanEl:dagger'])])
    g('frostbite-dagger#2', [
        P('hasar', tetik='yakinVuruldum', hedef='olaydaki', zar='1d6', hasarTuru='cold', tepkiyle=True),
        P('hiz', tetik='yakinVuruldum', hedef='olaydaki', artiFt=-10, save=SV('con', 13), sure='hedefTurSonu', bagli=True),
        P('yuzeyOlustur', tetik='yakinVuruldum', yuzey='ice', sure=2, kosul=['hedefSuda'], bagli=True)])
    g('firstblood-shortsword#2', [P('ekHasar', zar='1d6', hasarTuru='piercing', kosul=['hedefTamCan'], turdaBir=True)])
    g('vigil-halberd#1', [P('zarEtkisi', inisiyatifBonusu=2), P('beceriBonusu', beceriler='perception', avantaj=True)])
    g('vigil-halberd#2', [P('saldiriEtkisi', etki='avantaj', firsat=True),
        P('tepki', olay='firsatSaldirisi', etki='hizSifir', save=SV('str', 15))])
    g('embermaw-greataxe#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=15, save=SV('dex', 15, True), hasarlar=[H('3d6', 'fire')], kaynak=R())])
    g('breeze-glaive#1', [P('silahOzelligi', yetenek='strDex', agirYok=True)])
    g('breeze-glaive#2', [P('ekSaldiri', tetik='eylem', hedef='dusmanlar', menzilFt=10, kaynak=R('item:breeze-glaive'))])
    g('breeze-glaive#3', [], 'calisir', 'eşyanın yüklü büyüsü: Dispel Magic (3. seviye, 2 yük; kontrol bonusu +3).')
    ESYA['breeze-glaive'] = {'spells': [{'name': 'Dispel Magic', 'level': 3}], 'charges': 2, 'recharge': '1d2', 'mod': 3}
    bicimSec('wyrmbreath-glaive#1', K(1), 'Element Aşıla', 'wyrm', E5, 10)
    g('spellbreaker-battleaxe#1', [P('saldiriEtkisi', etki='avantaj', kosul=['hedefKonsantrasyon'])],
      'kismi', 'konsantrasyon DC +2 eki yok; avantaj çalışır.')
    g('dawnseal-mace#1', [P('algi', isikFt=20, losFt=20),
        P('aura', yaricapFt=20, suzgec='dusmanlar', zaman='turBasi', etki='durum', durum='Blinded', save=SV('con', 15), yaratikTurleri=['fiend', 'undead'])])
    g('dawnseal-mace#2', [K(1), P('olumdenDon', tetik='sifirCan', hp='2d8', kaynak=R())])
    g('dawnseal-mace#3', [K(1, id='y2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, save=SV('con', 16, True), hasarlar=[H('5d8', 'radiant')], durumlar=[D('Blinded')], kaynak=R('y2'))])
    g('shellbreaker-maul#1', [P('direnc', tip='del', turler=['bludgeoning'])])
    g('shellbreaker-maul#2', [P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, kosul=['kritik']),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Stunned', save=SV('con', 15), sure=1, kosul=['kritik'])])
    g('chainbreaker-warhammer#2', [K(2, '1d2'),
        P('iyilestirme', tetik='eylem', hedef='dost', menzilFt=5, miktar=0, durumKaldir=['Grappled', 'Paralyzed', 'Restrained', 'Stunned'], kaynak=R()),
        P('hasar', tetik='eylem', hedef='vurulanCevresi', yaricapFt=10, zar='2d6', hasarTuru='thunder', save=SV('str', 15), basarisizItFt=10)],
      'kismi', 'şok dalgası dostun 10 ft çevresi yerine seçilen dostun çevresindeki düşmanlar.')
    bicimSec('four-seasons-flail#1', K(3, '1d3'), 'Mevsim Değiştir', 'mevsim',
        [('Yaz', 'fire', False), ('Kış', 'cold', False), ('Güz', 'acid', False)], 5,
        ek={'acid': [P('zarEtkisi', tetik='isabet', hedef='vurulan', acBonusu=-1, save=SV('con', 13), sure=1)]})
    g('shockwave-maul#1', [P('hasar', tetik='ziplayinca', hedef='bitisikDusmanlar', zar='1d4', hasarTuru='thunder', kosul=['kendiTurunda'], turdaBir=True)])
    g('shockwave-maul#2', [P('iyilesmeYok', tetik='isabet', hedef='vurulan', sure=1)])
    g('tempest-trident#1', [], 'calisir', 'motor fırlatılan silahı elden düşürmez (Trident SRD Thrown 20/60).')
    g('tempest-trident#3', [P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=10, zar='2d6', hasarTuru='thunder',
        save=SV('con', 16, True), saldiriTuru='menzilli', turdaBir=True)], 'kismi', 'patlama yalnız düşmanlara (dostlar etkilenmez).')
    g('dusklight-spear#2', [P('ekHasar', zar='1d6', hasarTuru='necrotic', kosul=['kendiLos'])])
    g('tidecaller-trident#1', [P('yuzeyOlustur', tetik='isabet', yuzey='water', sure=2)])
    g('homing-pike#1', [P('silahFirlat', normalFt=20, uzunFt=60, silah='pike')])
    g('homing-pike#2', [P('ekHasar', zar='1d4', hasarTuru='piercing', saldiri='menzilli', kosul=['yuksekten'])])

    # ---------------------------------------------------------------- asalar
    g('staff-of-the-confluence#2', [K(1), P('yuvaGeriKazan', tetik='bonus', enCokSeviye=5, kaynak=R())],
      'kismi', 'büyü pili harcanmış yuvayı geri verir (yuva saklama yerine).')
    subs = []
    for i, (ad, tur, _d) in enumerate(E5):
        bid = f'konf-{tur}'
        subs.append((f'Element Uyumu: {ad}', ([K(1, id='uyum', kisa=True)] if i == 0 else []) + [
            P('bicim', tetik='bonus', id=bid, sure='kalici', direncler=[tur], kaynak=R('uyum')),
            P('ekHasar', zar='1d6', hasarTuru=tur, saldiri='buyu', kosul=[f'bicim:{bid}'], turdaBir=True)]))
    secim('staff-of-the-confluence#3', subs, 'kismi', 'ek 1d6 büyü saldırısı isabetinde; ücretsiz 3. seviye element büyüsü eşyanın yüklü büyüsü (Fireball, Lightning Bolt, Sleet Storm; 1 yük).')
    ESYA['staff-of-the-confluence'] = {'spells': [{'name': 'Fireball', 'level': 3}, {'name': 'Lightning Bolt', 'level': 3}, {'name': 'Sleet Storm', 'level': 3}],
                                       'charges': 1, 'recharge': 'all'}
    g('ashen-bone-staff#2', [P('iyilestirme', tetik='kurtulamadi', olayKaynagi='buyu', hedef='kendi', miktar='1d4', kosul=['kendiTurunda'], turdaBir=True)])
    g('ashen-bone-staff#3', [P('zarEtkisi', tetik='bonus', hedef='dusman', menzilFt=60, dezavantaj=['kurtulma'], sure=1, kaynak=R('item:ashen-bone-staff'))],
      'kismi', 'çürütme hedefin kurtarmalarına dezavantaj (o turun büyüsüyle sınırlı değil); Blight eşyanın yüklü büyüsü.')
    ESYA['ashen-bone-staff'] = {'spells': [{'name': 'Blight', 'level': 4, 'cost': 2}], 'charges': 2, 'recharge': '1d2', 'dc': 15}
    g('hoarfrost-staff#1', [P('buyuVer', buyular=['Ray of Frost'])])
    g('hoarfrost-staff#2', [P('hasar', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=['cold'], hedef='olaydaki', zar=2, hasarTuru='cold', turdaBir=True),
        P('yuzeyOlustur', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=['cold'], yuzey='ice', sure=2, kosul=['hedefSuda'], bagli=True)])
    g('hoarfrost-staff#3', [K(2, '1d2'),
        P('durumUygula', tetik='hasarVerince', olayTurleri=['cold'], hedef='olaydaki', durum='Restrained', save=SV('con', 15), sure='hedefTurSonu', kaynak=R(), turdaBir=True)])
    g('sparkweave-staff#1', [P('sonrakiIsabet', tetik='hasarVerince', olayKaynagi='buyu', zar='1d4', hasarTuru='lightning', saldiri='buyu', bonus=1, sure=2, turdaBir=True)])
    g('sparkweave-staff#2', [], 'calisir', 'eşyanın yüklü büyüsü: Counterspell (3. seviye, tepki; 1 yük, uzun dinlenmede).')
    ESYA['sparkweave-staff'] = {'spells': [{'name': 'Counterspell', 'level': 3}], 'charges': 1, 'recharge': 'all'}
    g('purging-wand-staff#1', [P('yuzeyOlustur', tetik='eylem', yuzey='water', yaricapFt=10, menzilFt=30, sure=3, kaynak=R('item:purging-wand-staff'))],
      'kismi', 'Dispel Magic eşyanın yüklü büyüsü (2 yük; 3. seviye, otomatik kaldırma eşiği kontrol zarıyla).')
    ESYA['purging-wand-staff'] = {'spells': [{'name': 'Dispel Magic', 'level': 3, 'cost': 2}], 'charges': 3, 'recharge': '1d3'}

    # ---------------------------------------------------------------- yaylar, arbaletler
    g('skylight-longbow#3', [K(1),
        P('hiz', tetik='bonus', hedef='kendi', artiFt=0, carpan=2, ekEylem=True, sure=3, kaynak=R()),
        P('zarEtkisi', tetik='bonus', hedef='kendi', acBonusu=2, avantaj=['kurtulma'], kurtulmalar=['dex'], sure=3)],
      'kismi', 'Haste konsantrasyonsuz; bitişte uyuşukluk yok.')
    g('deadeye-longbow#1', [P('saldiriEtkisi', etki='siperYok', miktar=2)])
    g('deadeye-longbow#2', [P('ekHasar', zar='1d6', hasarTuru='piercing', kosul=['yuksekten'], turdaBir=True)])
    g('forcebolt-hand-crossbow#1', [P('silahOzelligi', hasarTuru='force')])
    g('forcebolt-hand-crossbow#2', [P('ekHasar', zar='1d6', hasarTuru='fire', kosul=['gizli'])])
    g('giant-sinew-longbow#1', [P('ekHasar', zar='$str', kosul=['kendiMod:str:2'])])
    g('giant-sinew-longbow#2', [K(2, '1d2'),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, save=SV('str', 14), boyutSiniri='L', kaynak=R(), turdaBir=True)])

    # ---------------------------------------------------------------- baltalar, gürzler, balyozlar
    g('twinspark-greataxe#1', [P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=10, vurulanHaric=True, enCok=1, zar='1d8', hasarTuru='lightning',
        kosul=['kendiTurunda'], turdaBir=True)], 'kismi', 'sıçrama 10 ft içindeki bir düşmana (su zinciri yüzey çözücüsünden).')
    g('twinspark-greataxe#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='bonus', sekil='yayilim', boyFt=10, save=SV('dex', 16, True), hasarlar=[H('3d6', 'fire')], kaynak=R())])
    g('brimstone-flail#1', [K(3, '1d3'),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', save=SV('con', 15), acBonusu=-2, sure=2, kaynak=R(), turdaBir=True),
        P('yuzeyOlustur', tetik='isabet', yuzey='oil', yaricapFt=10, sure=3, bagli=True)])
    g('glacierbreak-maul#2', [P('ekHasar', zar='1d8', hasarTuru='cold', kosul=['hedefBuzda'], turdaBir=True)])
    g('glacierbreak-maul#3', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('dex', 15), hasarlar=[H('2d6', 'cold')], yereSer=True,
          yuzey={'yuzey': 'ice', 'sure': 3}, kaynak=R())])
    g('scaldstream-battleaxe#1', [P('yuzeyOlustur', tetik='isabet', yuzey='steam', yaricapFt=5, sure=2, kosul=['hedefSuda'])])
    g('scaldstream-battleaxe#2', [P('algi', gercekGorusFt=10)], 'kismi', 'buhar örtüsünü 10 ft içinde gerçek görüşle deler (her türlü görüş engeli).')
    g('scaldstream-battleaxe#3', [K(2, '1d2'),
        P('yuzeyOlustur', tetik='bonus', yuzey='steam', yaricapFt=10, menzilFt=30, sure=2, kaynak=R())])
    g('mirefang-scimitar#2', [K(2, '1d2'),
        P('yuzeyOlustur', tetik='isabet', yuzey='poison', yaricapFt=5, sure=2, kaynak=R(), turdaBir=True)],
      'kismi', 'zehir bulutunun kurtarma DC\'si ve hasarı yüzey verisinden.')
    g('webrender-longsword#1', [P('koruma', agYurur=True)])
    g('webrender-longsword#3', [K(2, '1d2'),
        P('yuzeyOlustur', tetik='bonus', yuzey='alan', yaricapFt=5, menzilFt=15, sure=3, zaman=['girince'], save=SV('dex', 14),
          durum='Restrained', zorluArazi=True, hedefler='dusmanlar', kaynak=R())],
      'kismi', 'ipek alanı Restrained kurtarmalı zorlu arazi (yakma yok).')
    g('pitchtorch-club#1', [P('ekHasar', zar='1d4', hasarTuru='fire', kosul=['hedefYaniyor'])])
    g('sparkling-handaxe#1', [P('saldiriEtkisi', etki='bonus', miktar=1, kosul=['hedefMetal']),
        P('saldiriEtkisi', etki='bonus', miktar=1, kosul=['hedefSuda'])], 'kismi', 'metal zırhlı ve suda iken iki ek birikir (+2).')
    g('lancers-charge-lance#1', [P('zarEtkisi', avantaj=['kurtulma'], kurtulmalar=['dex'], kosul=['binekte'])])
    g('lancers-charge-lance#2', [P('ekHasar', zar='2d8', hasarTuru='piercing', kosul=['kosu20'], turdaBir=True),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, save=SV('str', 16), sonrasi='yereSer', kosul=['kosu20'], turdaBir=True)])
    g('barbed-chain-whip#1', [K(3, '1d3'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Restrained', save=SV('str', 15), sure='hedefTurBasi', cekFt=5, boyutSiniri='L', kaynak=R(), turdaBir=True)])
    g('sunstar-morningstar#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('con', 15, True), hasarlar=[H('3d6', 'radiant')], durumlar=[D('Blinded')], kaynak=R())])
    g('delvers-war-pick#1', [P('ekHasar', zar='1d8', hasarTuru='piercing', kosul=['hedefTur:construct'])],
      'kismi', 'ek hasar Construct hedeflere; nesne ve duvar paneli saldırılarında yok.')
    g('delvers-war-pick#2', [K(2, '1d2'),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', acBonusu=-2, sure='hedefTurSonu', kosul=['hedefAcEnAz:17'], kaynak=R(), turdaBir=True)],
      'kismi', 'ağır zırh ayrımı yok; AC 17+ hedeflerde.')
    g('silent-needle-blowgun#1', [], 'calisir', 'eşyanın zehir ek hasarı (1d6) silahın isabetinde (onHit).')
    g('silent-needle-blowgun#2', [P('gizliKal', iskalarsa=True)])
    g('silent-needle-blowgun#3', [K(3, '1d3'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Poisoned', save=SV('con', 14), sure=2, ekDurumlar=[D('Blinded')], kaynak=R(), turdaBir=True)],
      'kismi', 'uyku yerine Poisoned + Blinded (1 tur).')
    g('starstone-sling#1', [], 'calisir', 'Sling SRD\'de DEX ile ve tek elle atılır.')
    g('starstone-sling#2', [K(2, '1d2'),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, save=SV('con', 14), sonrasi='yereSer', kaynak=R(), turdaBir=True)])
    g('tide-sickle#1', [P('saldiriEtkisi', etki='avantaj', kosul=['hedefSuda']),
        P('yuzeyOlustur', tetik='isabet', yuzey='ice', sure=2, kosul=['hedefSuda'], turdaBir=True)])
    g('silverneedle-dart#1', [P('ekHasar', zar='1d4', hasarTuru='radiant', kosul=['hedefSekilli'])])
    g('skyfall-heavy-crossbow#1', [P('ekHasar', zar='1d8', hasarTuru='piercing', kosul=['hedefUcan']),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Prone', save=SV('str', 15), kosul=['hedefUcan'])])
    g('skyfall-heavy-crossbow#2', [K(2, '1d2'),
        P('zorlaHareket', tetik='eylem', hedef='dusman', menzilFt=60, yon='cek', mesafeFt=20, save=SV('str', 15), boyutSiniri='L', kaynak=R())])
    g('battering-ram-staff#1', [P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, boyutSiniri='L', kosul=['kendiTurunda'], turdaBir=True)])
    g('battering-ram-staff#2', [K(2, '1d2'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Stunned', save=SV('con', 15), sure='hedefTurSonu', boyutSiniri='L',
          kosul=['kendiTurunda'], kaynak=R(), turdaBir=True)])
    g('stormbolt-javelin#1', [P('ekHasar', zar='1d4', hasarTuru='lightning', saldiri='menzilli'),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', saldiriTuru='menzilli', save=SV('con', 13), tepkiYok=True, sure=1)])
    g('earthshatter-maul#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('str', 14, True), hasarlar=[H('2d6', 'thunder')],
          itme={'yon': 'it', 'mesafeFt': 5}, yereSer=True, kaynak=R())])
    g('hooklash-glaive#1', [K(3, '1d3'),
        P('hasar', tetik='bonus', hedef='dusman', menzilFt=20, zar='1d6', hasarTuru='piercing', save=SV('str', 14), basarisizCekFt=10,
          kosul=['hedefBoyutEnCok:L'], kaynak=R())])
    g('gale-light-hammer#1', [K(1, kisa=True),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, save=SV('str', 13), boyutSiniri='L', kosul=['kritikDegil'], kaynak=R(), turdaBir=True),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, save=SV('str', 13), boyutSiniri='L', kosul=['kritik'], turdaBir=True)])
    g('vaulting-pike#1', [P('hiz', artiFt=0, ziplamaFt=5)])
    g('oathshatter-warhammer#1', [K(1, kisa=True),
        P('ekHasar', zar='1d6', hasarTuru='force', kaynak=R(), turdaBir=True),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=15, save=SV('str', 13), boyutSiniri='L', bagli=True)])
    g('crimson-whisper#2', [K(2, '1d2'),
        P('gorunmezlik', tetik='oldurunce', hedef='kendi', sure=2, saldirincaBiter=True, kaynak=R())])
    g('nightjudge-scimitar#1', [P('durumUygula', tetik='isabet', hedef='vurulan', durum='Blinded', save=SV('con', 15), sure=1, kosul=['kendiLos', 'avantajli'], turdaBir=True)])
    g('nightjudge-scimitar#2', [K(2, '1d2'),
        P('ekHasar', zar='1d6', hasarTuru='psychic', kosul=['gizli'], kaynak=R(), turdaBir=True),
        P('gizliKal', tetik='isabet', bagli=True)])
    g('hellcinder-hand-crossbow#1', [P('hasar', tetik='isabet', hedef='vurulan', zar='1d6', hasarTuru='fire', save=SV('dex', 15),
        basarisizSurekli={'zar': '1d6', 'hasarTuru': 'fire', 'sure': 3, 'yanma': True}, kosul=['gizli'])],
      'kismi', 'Invisible (gizlenmeden) ayrımı yok; gizliyken.')
    g('shadowveil-shortbow#1', [P('saldiriEtkisi', etki='bonus', miktar=2, kosul=['kendiLos'])])
    g('shadowveil-shortbow#2', [K(2, '1d2'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Blinded', save=SV('con', 14), sure='hedefTurSonu', kaynak=R(), turdaBir=True)])
    g('archmages-conduit-staff#2', [P('iyilestirme', tetik='kurtulunca', olayKaynagi='buyu', hedef='kendi', miktar='1d6')])
    g('sovereigns-staff#2', [K(2, '1d2'),
        P('hasar', tetik='kurtulunca', hedef='olaydaki', zar='2d6', hasarTuru='psychic', save=SV('int', 15), basarisizDurum='Stunned',
          basarisizSure='hedefTurSonu', tepkiyle=True, kaynak=R())])
    g('resonance-staff#1', [P('buyuGucu', dcBonusu=1)])
    secim('resonance-staff#2', [(f'Element Yankısı ({t})', [P('bicim', tetik='hasarVerince', olayKaynagi='buyu', olayTurleri=[t], id='rezonans', sure=2, direncler=[t])])
                                for t in ['acid', 'fire', 'cold', 'lightning', 'thunder', 'radiant', 'necrotic']],
          'calisir', 'yeni element önceki direncin yerine geçer (aynı biçim kimliği).')
    g('harmonic-rapier#1', [P('beceriBonusu', beceriler='performance', miktar=1)])
    g('harmonic-rapier#2', [K(1, kisa=True),
        P('bicim', tetik='bonus', id='tini', sure=5, kaynak=R()),
        P('ekHasar', zar='$cha', kosul=['bicim:tini'], saldiri='yakin')],
      'kismi', 'Performance kontrolü atılmaz; tını kendiliğinden tutar (CHA en az 0).')
    g('staff-of-arcane-benediction#1', [P('zarEtkisi', tetik='buyuVerince', olayBuyu='Bless', hedef='olaydaki', zar='1d4', zarIcin=['saldiri'], sure=10)],
      'kismi', 'ek 1d4 bütün saldırı zarlarına (yalnız büyü saldırısına değil).')
    g('sylvan-voice-scimitar#1', [P('silahOzelligi', yetenek='buyu'), P('koruma', bitkiYurur=True)])
    g('shattervow-greatsword#1', [K(1, zar='0'),
        P('ekHasar', zar='6d8', hasarTuru='force', kaynak=R(), turdaBir=True),
        P('ekHasar', zar='2d6', hasarTuru='silah', bagli=True)],
      'kismi', 'mühür kırılınca isabet kritik yerine silah zarı kadar ek hasar; yük bir daha dolmaz (kılıç kırılmaz, gücü tükenir).')
    g('marshals-banner-longsword#1', [P('beceriBonusu', beceriler='persuasion,intimidation', miktar=2)])
    g('marshals-banner-longsword#2', [P('gecicCan', tetik='oldurunce', hedef='dostlar', yaricapFt=30, miktar=5, turdaBir=True)])
    g('marshals-banner-longsword#3', [K(2, '1d2'), P('ekSaldiri', tetik='bonus', hedef='dost', menzilFt=30, kaynak=R())])
    g('banshees-wail-shortbow#2', [K(3, '1d3'),
        P('durumUygula', tetik='isabet', hedef='vurulan', durum='Frightened', save=SV('wis', 15), sure=2, kaynak=R(), turdaBir=True)])
    g('pactbound-warhammer#1', [P('silahBagi', tetik='bonus', silah='warhammer'),
        P('saldiriEtkisi', etki='bonus', miktar=1, kosul=['bagliSilah']),
        P('ekHasar', zar=1, kosul=['bagliSilah']),
        P('ekHasar', zar='1d6', hasarTuru='lightning', kosul=['bagliSilah'])],
      'kismi', 'bağ bonus eylemle paket silah bağı (Pact of the Blade ayrıca tanınmaz); bağlıyken zorla düşmez.')
    g('scourge-of-torment-mace#2', [P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=5, vurulanHaric=True, zar='1d6', hasarTuru='necrotic')],
      'kismi', 'azap patlaması yalnız düşmanlara (sen ve dostların etkilenmez).')
    g('bloodrite-dagger#1', [P('bedel', tetik='bonus', zar='1d4', hasarTuru='slashing'),
        P('zarEtkisi', tetik='bonus', hedef='kendi', zar='1d4', zarIcin=['saldiri', 'kurtulma'], sure=2)])
    g('bloodrite-dagger#2', [P('zarEtkisi', tetik='isabet', hedef='kendi', zar='1d4', zarIcin=['saldiri', 'kurtulma'], sure=1)])
    g('unbound-balance-staff#1', [P('saldiriEtkisi', etki='bonus', miktar=1), P('ekHasar', zar=1, hasarTuru='silah')], bag='silahsiz')
    g('frenzied-blood-flail#1', [K(2, id='kan'),
        P('kaynakYenile', tetik='turBasi', yenile=R('kan', 2), enCok=2),
        P('iyilestirme', tetik='isabet', hedef='kendi', miktar='1d4', kosul=['hedefYasayan'], kaynak=R('kan'))])
    g('frenzied-blood-flail#2', [P('hasar', tetik='saldirmadanTurSonu', hedef='kendi', zar='1d4', hasarTuru='psychic', save=SV('wis', 12),
        basarisizSaldiriDez=True, basarisizSure=2)])
    g('flame-siphon-greatsword#1', [P('iyilestirme', tetik='oldurunce', hedef='kendi', miktar='1d8', kosul=['hedefYasayan'])])
    g('flame-siphon-greatsword#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, save=SV('dex', 16, True), hasarlar=[H('5d6', 'fire')], yereSer=True,
          iyilestirHer='1d6', yuzey={'yuzey': 'fire', 'sure': 2}, kaynak=R())])
    g('frostcrescent-greatsword#1', [P('silahOzelligi', yetenek='strInt')])
    g('frostcrescent-greatsword#2', [K(2, '1d2'),
        P('bicim', tetik='bonus', id='hilal', sure=3, kaynak=R()),
        P('ekSaldiri', tetik='eylem', hedef='dusman', silah={'ad': 'Ayaz Hilali', 'zar': '2d6', 'hasarTuru': 'cold', 'menzil': [30, 30], 'yetenek': 'strInt', 'bonus': 3},
          kosul=['bicim:hilal']),
        P('hiz', tetik='isabet', hedef='vurulan', artiFt=-10, save=SV('con', 16), sure=1, saldiriTuru='menzilli', kosul=['bicim:hilal']),
        P('yuzeyOlustur', tetik='isabet', yuzey='ice', sure=2, kosul=['bicim:hilal', 'hedefSuda'])],
      'kismi', 'hilal atışı ayrı eylem düğmesi (Saldırı eyleminin içinde değil).', bag='yok')
    g('corkscrew-executioner-sword#1', [K(2, '1d2'),
        P('ekSaldiri', tetik='eylem', hedef='dusman', silah={'ad': 'Dönen İnfaz', 'zar': '1d8', 'hasarTuru': 'slashing', 'menzil': [20, 20], 'bonus': 2},
          saldiriSayisi=3, kaynak=R())], 'kismi', 'dönüş yayının 1d4 kuvvet ve itmesi yok.')
    g('riftbreaker-greatsword#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, save=SV('str', 15, True), hasarlar=[H('4d6', 'force')], yereSer=True,
          zemin={'sure': 2, 'zorluArazi': True}, kaynak=R())])

    # ---------------------------------------------------------------- katanalar, özel kılıçlar
    g('whirlwind-katana#1', [K(2, '1d2'),
        P('isinlan', tetik='eylem', mesafeFt=20, kaynak=R()),
        P('ekSaldiri', tetik='eylem', hedef='dusmanlar', menzilFt=5),
        P('surekliHasar', tetik='eylem', hedef='bitisikDusmanlar', zar='1d4', hasarTuru='slashing', sure=1, save=SV('con', 16))],
      'kismi', 'sıçrama ışınlanma; varışta erişimdeki her düşmana birer saldırı (dört kesim sınırı yok), kanama bitişik düşmanlara kurtulmalı.')
    g('mooncut-katana#1', [K(3, '1d3'),
        P('alanKurtulma', tetik='bonus', sekil='cizgi', boyFt=25, save=SV('dex', 15, True), hasarlar=[H('3d6', 'force')],
          basarisizEtki={'konsDez': True, 'sure': 1}, kaynak=R())])
    g('bloodtide-katana#1', [P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d4', hasarTuru='slashing', sure=2, save=SV('con', 15),
        kosul=['hedefYasayan'], turdaBir=True)])
    g('bloodtide-katana#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=15, save=SV('dex', 15, True), hasarlar=[H('3d6', 'slashing'), H('2d6', 'fire')],
          surekli={'zar': '1d6', 'hasarTuru': 'slashing', 'sure': 2}, kaynak=R())])
    g('horizonlight-greatsword#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=30, save=SV('con', 16, True), hasarlar=[H('6d6', 'radiant')], durumlar=[D('Blinded')], kaynak=R())],
      'kismi', 'konideki büyülü karanlığı dağıtmaz.')
    g('blackflame-oathblade#1', [K(2, '1d2'),
        P('bicim', tetik='eylem', id='kara-alev', sure='tur', kaynak=R()),
        P('sonrakiIsabet', tetik='eylem', zar='3d6', hasarTuru='necrotic', saldiri='yakin', sure='tur'),
        P('ekSaldiri', tetik='eylem', hedef='dusman', menzilFt=10),
        P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d6', hasarTuru='necrotic', sure=2, yanma=True, kosul=['bicim:kara-alev'], turdaBir=True)],
      'kismi', 'en yüksek can düşüşü yok.')
    g('golden-poise-greatsword#1', [K(2, '1d2'),
        P('gecicCan', tetik='bonus', hedef='kendi', miktar=10, kaynak=R()),
        P('bicim', tetik='bonus', id='altin-durus', sure=1, direncler=['bludgeoning', 'piercing', 'slashing']),
        P('koruma', tetik='bonus', itmeDirenci=True, durumAvantaji=['Prone'], sure=1),
        P('sonrakiIsabet', tetik='bonus', zar='1d8', hasarTuru='slashing', saldiri='yakin', sure=1)],
      'kismi', 'Prone bağışıklığı yerine Prone kurtarmasında avantaj ve itme direnci.')
    g('cinderfrost-katana#1', [K(2, '1d2'),
        P('bicim', tetik='bonus', id='buzlu-yildirim', sure=3, kaynak=R()),
        P('hasar', tetik='bonus', hedef='bitisikDusmanlar', zar='1d8', hasarTuru='lightning', save=SV('dex', 14)),
        P('ekHasar', zar='1d4', hasarTuru='cold', kosul=['bicim:buzlu-yildirim']),
        P('ekHasar', zar='1d4', hasarTuru='lightning', kosul=['bicim:buzlu-yildirim'])])
    g('twin-starblades#1', [K(2, '1d2'),
        P('bicim', tetik='eylem', id='yildiz-cekimi', sure='tur', kaynak=R()),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=20, save=SV('str', 16), hasarlar=[H('2d6', 'force')], itme={'yon': 'cek', 'mesafeFt': 15}),
        P('alanKurtulma', tetik='bonus', sekil='yayilim', boyFt=10, save=SV('str', 16, True), hasarlar=[H('4d6', 'force')], yereSer=True,
          kosul=['bicim:yildiz-cekimi'])])
    g('nebula-wing-scimitar#1', [K(3, '1d3'),
        P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=5, menzilFt=15, sure=2, zaman=['girince', 'turBasi'], save=SV('dex', 15, True),
          hasar='3d6', hasarTuru='force', hedefler='dusmanlar', kaynak=R())],
      'kismi', 'mayın alanı 3 altıgen yerine 5 ft yarıçap; alana girene patlar.')
    g('stardust-flail#1', [K(2, '1d2'),
        P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=10, menzilFt=0, sure=2, zaman=['girince', 'turBasi'], save=SV('dex', 15, True),
          hasar='3d6', hasarTuru='force', hedefler='dusmanlar', kaynak=R()),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('dex', 15, True), hasarlar=[H('3d6', 'force')], itme={'yon': 'it', 'mesafeFt': 5})],
      'kismi', 'küreler bütün 10 ft çevrede (5 altıgen seçimi yok); anında da patlar.')
    g('meteor-jaw-war-pick#1', [K(3, '1d3'),
        P('hasar', tetik='eylem', hedef='dusman', menzilFt=40, zar='4d6', hasarTuru='force', save=SV('dex', 15, True), basarisizDurum='Prone', kaynak=R())])
    g('cinderdrag-maul#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=20, save=SV('str', 15), hasarlar=[H('3d6', 'bludgeoning'), H('2d6', 'fire')], yereSer=True,
          yuzey={'yuzey': 'fire', 'sure': 2}, kaynak=R())],
      'kismi', 'koşu ve sürükleme yok; çizgideki düşmanlar kurtulmayı geçemezse hasar alır ve yere serilir, çizgi alev yüzeyi olur.')
    g('sawtooth-wheel-greataxe#1', [K(2, '1d2'),
        P('bicim', tetik='bonus', id='disli', sure=2, kaynak=R()),
        P('ekHasar', zar='1d6', hasarTuru='slashing', kosul=['bicim:disli']),
        P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d6', hasarTuru='slashing', sure=2, save=SV('con', 14), iyilesinceBiter=True, kosul=['bicim:disli'])])
    g('homing-forge-hammer#1', [P('silahFirlat', normalFt=30, uzunFt=90, silah='warhammer')])
    g('homing-forge-hammer#2', [P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, boyutSiniri='L', saldiriTuru='menzilli'),
        P('ekHasar', zar='1d4', hasarTuru='fire', saldiri='menzilli', turdaBir=True)])
    g('homing-forge-greataxe#1', [K(2, '1d2'), P('silahFirlat', normalFt=20, uzunFt=60, silah='greataxe'),
        P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=5, vurulanHaric=True, enCok=1, zar='1d12+1', hasarTuru='slashing',
          save=SV('dex', 14, True), saldiriTuru='menzilli', kaynak=R(), turdaBir=True)])
    g('shadowbloom-maul#1', [K(2, '1d2'),
        P('hasar', tetik='eylem', hedef='dusman', menzilFt=5, zar='2d6', hasarTuru='bludgeoning', kaynak=R()),
        P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=5, menzilFt=5, save=SV('str', 15, True), hasarlar=[H('2d6', 'radiant')]),
        P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=10, menzilFt=5, save=SV('str', 15, True), hasarlar=[H('2d6', 'radiant')], yereSer=True)])
    g('scarlet-anvil-maul#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('con', 14, True), hasarlar=[H('2d6', 'acid')],
          surekli={'zar': '1d4', 'hasarTuru': 'acid', 'sure': 2}, kaynak=R()),
        P('yuzeyOlustur', tetik='eylem', yuzey='alan', yaricapFt=10, menzilFt=0, sure=2, zaman=['girince', 'turBasi'], hasar='1d4', hasarTuru='acid', hedefler='dusmanlar')],
      'kismi', 'asit yüzeyi alan tehlikesi (girişte 1d4 asit) olarak.')
    g('bellringer-mace#1', [K(1, kisa=True),
        P('zarEtkisi', tetik='isabet', hedef='vurulanCevresi', yaricapFt=10, vurulanHaric=True, konsantrasyonDez=True, sure=1, kaynak=R(), turdaBir=True),
        P('hasar', tetik='isabet', hedef='vurulanCevresi', yaricapFt=10, vurulanHaric=True, zar='1d6', hasarTuru='thunder', bagli=True)])
    g('sparkforge-hammer#1', [], 'calisir', 'silahın yıldırım ek hasarı 136+ su yüzeyinde zincir tepkimesini tetikler.')
    g('blindspot-backhand-blades#1', [K(3, '1d3'),
        P('bicim', tetik='bonus', id='kor-nokta', sure='tur', kaynak=R()),
        P('sonrakiIsabet', tetik='bonus', zar='1d6', hasarTuru='piercing', saldiri='yakin', sure='tur'),
        P('isinlan', tetik='bonus', mesafeFt=10),
        P('ekSaldiri', tetik='bonus', hedef='dusman', menzilFt=5),
        P('saldiriEtkisi', etki='kalkanYok', kosul=['bicim:kor-nokta'])])
    g('luster-twinblade#1', [P('kaynak', id='parlak', sayi=4, yenilenme='depo'),
        P('kaynakYenile', tetik='isabet', yenile={'id': 'parlak', 'maliyet': 1}, enCok=4, kosul=['hedefYasayan'])],
      'kismi', 'yükler savaş başında boş başlar ve savaş sonunda sıfırlanır (depo).')
    secim('luster-twinblade#2', [(f'Altın Girdap Işını ({n} yük)', [
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=40, save=SV('dex', 16, True), hasarlar=[H(f'{2 * n}d6', 'radiant')], kaynak=R('parlak', n))])
        for n in (2, 3, 4)])
    g('bloodrite-trident#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=15, save=SV('con', 16, True), hasarlar=[H('3d6', 'fire'), H('2d6', 'necrotic')],
          surekli={'zar': '1d6', 'hasarTuru': 'slashing', 'sure': 2}, kaynak=R()),
        P('bicim', tetik='eylem', id='kizil-ayin', sure=2),
        P('ekHasar', zar='1d6', hasarTuru='fire', kosul=['bicim:kizil-ayin'])],
      'kismi', 'patlama duvar arkasına geçmez (alan görüş kuralıyla).')
    g('skybolt-spear#1', [K(2, '1d2'),
        P('ekSaldiri', tetik='eylem', hedef='dusman', silah={'ad': 'Kadim Şimşek', 'zar': '6d8', 'hasarTuru': 'lightning', 'menzil': [100, 100], 'yetenek': 'dex'}, kaynak=R()),
        P('zorlaHareket', tetik='isabet', hedef='vurulan', yon='it', mesafeFt=10, boyutSiniri='L', sonrasi='yereSer', saldiriTuru='menzilli', bagli=True)],
      'kismi', 'atış saldırısına yetenek değiştiricisi eklenir; itme düğmeyle aynı yükte (bağlı).')
    g('windspiral-pike#1', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=30, save=SV('str', 15, True), hasarlar=[H('4d6', 'piercing'), H('2d6', 'radiant')],
          itme={'yon': 'it', 'mesafeFt': 15}, kaynak=R())], 'kismi', 'çizgideki gaz bulutlarını dağıtmaz.')
    g('ribbon-whip-blade#1', [K(2, kisa=True),
        P('sonrakiIsabet', tetik='bonus', zar='1d8', hasarTuru='piercing', saldiri='yakin', sure=1, kaynak=R()),
        P('bicim', tetik='bonus', id='jilet', sure=1),
        P('zarEtkisi', tetik='isabet', hedef='vurulan', tepkiYok=True, sure=1, kosul=['bicim:jilet'], turdaBir=True)],
      'kismi', 'erişim 15 ft\'e çıkmaz (Whip 10 ft); hasar türü değişmez.')
    g('dryleaf-handwraps#1', [K(2, kisa=True),
        P('hasar', tetik='eylem', hedef='dusman', menzilFt=5, zar='3d6', hasarTuru='force', save=SV('str', 14, True), basarisizItFt=15,
          basarisizDurum='Prone', kaynak=R())])
    g('gale-footwraps#1', [P('hiz', artiFt=0, ziplamaFt=10)])
    g('gale-footwraps#2', [K(2, '1d2'),
        P('isinlan', tetik='eylem', mesafeFt=20, kaynak=R()),
        P('alanKurtulma', tetik='eylem', sekil='yayilim', boyFt=10, save=SV('dex', 15, True), hasarlar=[H('4d6', 'bludgeoning')], yereSer=True)])
    g('ember-perfume-bottle#1', [], 'calisir', 'silahın ateş hasarı 136+ yüzey çözücüsünde yağ, gres ve ağı tutuşturur.')
    g('ember-perfume-bottle#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='cizgi', boyFt=15, save=SV('dex', 14, True), hasarlar=[H('3d6', 'fire')], yuzey={'yuzey': 'fire', 'sure': 2}, kaynak=R())])
    g('storm-perfume-bottle#1', [], 'calisir', 'silahın yıldırım hasarı 136+ su yüzeyinde zincir tepkimesini tetikler.')
    g('storm-perfume-bottle#2', [K(2, '1d2'),
        P('alanKurtulma', tetik='eylem', sekil='koni', boyFt=15, save=SV('dex', 14, True), hasarlar=[H('3d6', 'lightning')],
          basarisizEtki={'tepkiYok': True, 'sure': 1}, kaynak=R())])
    g('frost-perfume-bottle#1', [K(1, kisa=True),
        P('yuzeyOlustur', tetik='bonus', yuzey='ice', yaricapFt=10, menzilFt=0, sure=2, kaynak=R())])
    g('crimson-needle-rapier#1', [P('surekliHasar', tetik='isabet', hedef='vurulan', zar='1d4', hasarTuru='acid', sure=2, save=SV('con', 14),
        iyilesinceBiter=True, turdaBir=True)])
    g('crimson-needle-rapier#2', [K(2, '1d2'),
        P('sonrakiIsabet', tetik='bonus', zar='1d8', hasarTuru='acid', saldiri='yakin', avantaj=True, sure='tur', kaynak=R()),
        P('isinlan', tetik='bonus', mesafeFt=10),
        P('ekSaldiri', tetik='bonus', hedef='dusman', menzilFt=5)],
      'kismi', 'düz kayma yerine 10 ft ışınlanma.')
