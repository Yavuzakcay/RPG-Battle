# -*- coding: utf-8 -*-
"""
Görev TEMIZLIK-DND D (kural sürümü 137): taktik kararı değiştiren katalog güçlerinin alan/hedefleme düzeltmeleri.

`yakinda-esya.py` içe aktarır. Her satır `t('<eşya>#<sıra>', dönüşüm, durum, not)`: dönüşüm s136 ilkellerinden 137 ilkellerini
üretir (yalnız fark yazılır); çıktı eşyanın `paket.s137.ozellikler`'i (aynı kimlik, 137+ savaşta s136'nın yerine; 136 ve altı
aynen). `dönüşüm` None ise ilkeller aynı kalır (fark motorda, sürümle), yalnız kart durumu/notu değişir.
"""
import copy

# 'eşya#sıra' -> (dönüşüm | None, durum, not | None)
T = {}


def t(key, fn, d='calisir', n=None):
    assert key not in T, key
    T[key] = (fn, d, n)


def ekle(tur, **kw):
    """`tur` ilkeline (ilk eşleşen) alan ekler."""
    def f(prims):
        out = copy.deepcopy(prims)
        for p in out:
            if p.get('tur') == tur:
                p.update(copy.deepcopy(kw))
                break
        return out
    return f


def eylemEkle(**kw):
    """Eylem düğmesinin ilk (kaynaklı ya da değil) eylem ilkeline alan ekler."""
    def f(prims):
        out = copy.deepcopy(prims)
        for p in out:
            if p.get('tetik') == 'eylem':
                p.update(copy.deepcopy(kw))
                break
        return out
    return f


def zincir(*fns):
    def f(prims):
        for fn in fns:
            prims = fn(prims)
        return prims
    return f


def yukle(m):
    P, R, SV, H, D = m.P, m.R, m.SV, m.H, m.D

    # ---- dost ateşi: asıl metin "tüm yaratıklar" (yalnız düşman değil)
    t('tempest-trident#3', ekle('hasar', herkes=True))
    t('scourge-of-torment-mace#2', ekle('hasar', herkes=True))

    def havan(prims):
        k = [p for p in prims if p.get('tur') == 'kaynak']
        return k + [P('alanKurtulma', tetik='eylem', sekil='kure', boyFt=10, menzilFt=60, herkes=True, siperYok=True,
                      save=SV('dex', 15, True), hasarlar=[H('4d6', 'fire')], itme={'yon': 'it', 'mesafeFt': 5, 'merkezden': True}, kaynak=R())]
    t('one-eyed-mortar-shield#1', havan)
    # Şok dalgası dostun çevresinden itilir (motor, 137): ilkeller aynı.
    t('chainbreaker-warhammer#2', None)

    # ---- koni içindeki dostlar geçici can alır (30 ft çevre değil)
    def nefes(subs):
        out = []
        for ad, prims in subs:
            ps = [copy.deepcopy(p) for p in prims if p.get('tur') != 'gecicCan']
            for p in ps:
                if p.get('tur') == 'alanKurtulma':
                    p['dostGecici'] = '2d8'
            out.append((ad, ps))
        return out
    t('guardian-dragon-sigil#1', nefes)

    # ---- duvar/siper aşma, karanlık ve gaz dağıtma, sütun yüksekliği
    t('bloodrite-trident#1', ekle('alanKurtulma', duvarAsar=True))
    t('horizonlight-greatsword#2', ekle('alanKurtulma', dagit=['karanlik']))
    t('blinding-sun-shard#1', ekle('alanKurtulma', dagit=['karanlik'], yukseklikFt=40))
    t('windspiral-pike#1', ekle('alanKurtulma', dagit=['gaz']))

    # ---- Kalkan Alevi: konide yanma (Burning: söndürülebilir 1d4 ateş), hız yarıya iner
    def kalkan(prims):
        out = ekle('alanKurtulma', surekli={'zar': '1d4', 'hasarTuru': 'fire', 'sure': 10, 'yanma': True})(prims)
        for p in out:
            if p.get('tur') == 'hiz':
                p['carpan'] = 0.5
        return out
    t('flamevisage-greatshield#1', kalkan)

    # ---- fırlatılan bombalar: Attack eyleminin saldırılarından birinin yerine
    YER = dict(saldiriYerine=True)
    t('sinkhole-orb#0', eylemEkle(**YER))
    t('sparkburst-flask#0', eylemEkle(**YER), 'calisir', 'su altıgenlerindeki yıldırım zinciri yüzey tepkimesiyle (en çok 7 bağlı su altıgeni).')
    t('rimeburst-orb#0', eylemEkle(**YER), 'calisir', 'su altıgenlerinin donması soğuk hasarının yüzey tepkimesiyle.')
    t('flashblind-capsule#0', eylemEkle(**YER, turEk={'tur': 'construct', 'hasarlar': [H('1d6', 'thunder')], 'durumlar': [D('Stunned', 1)]}))
    t('websac-bomb#0', eylemEkle(**YER), 'kismi', 'ağdan kurtulma tur başındaki DEX kurtarmasıyla (eylemle Athletics kurtulması yok).')
    t('shrapnel-nailbomb#0', eylemEkle(**YER))
    t('tremor-sphere#0', eylemEkle(**YER, yerde=True), 'kismi', 'konsantrasyon dezavantajı bu hasarın kurtarmasında değil, hasardan sonra 1 tur.')
    t('dreadcenser-bomb#0', eylemEkle(**YER, tekrarKurtulma=True))
    t('armor-piercing-canister#0', eylemEkle(**YER, nesneHasari=True))
    t('enthralling-mist-vial#0', eylemEkle(**YER))
    t('cinder-cluster-bomb#0', eylemEkle(**YER, nesneHasari=True), 'calisir', 'yağ/gres/ağ tutuşması ve suyun buharlaşması yüzey tepkimesiyle.')
    t('haste-spore-pod#0', eylemEkle(**YER), 'kismi', 'bulut bırakmaz: atanın 10 ft çevresindeki dostlara (sen dahil) 1 tur Haste (+10 ft, +2 AC, ek sınırlı eylem).')
