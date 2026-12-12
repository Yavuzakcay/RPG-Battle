# -*- coding: utf-8 -*-
"""
Görev YAKINDA-SIFIR (kural sürümü 136): katalog eşyalarının "planlı" güçlerini paket ilkelleriyle bağlar.

Her güç `paket.s136.ozellikler` altında ayrı özellik olur (kimlik `o<sıra>` ya da seçimli güçte `o<sıra>-<n>`); güç
katalog kaydında `durum` calisir/kismi ve `not` "YAKINDA-SIFIR (136): …" olur. Eşya düzeyi büyüler (`spells`, `charges`,
`recharge`, `dc`, `mod`) `ESYA` tablosundan. Betik idempotent: s136 her çalıştırmada baştan yazılır.

Çalıştırma (depo kökünden):  python scripts/yakinda-esya.py
Ardından:                    npx vite-node scripts/yakinda-envanter.ts
"""
import json, os, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YOL = os.path.join(KOK, 'data', 'items-katalog.json')
sys.path.insert(0, os.path.join(KOK, 'scripts'))

NOT_OK = 'YAKINDA-SIFIR (kural sürümü 136) ile bağlandı.'


def P(tur, **kw):
    d = {'tur': tur}
    d.update(kw)
    return d


def K(n, zar=None, id='y', kisa=False, yen=None):
    """Yük kaynağı (pasif): n yük, uzun (ya da kısa) dinlenmede yenilenir; `zar` uzun dinlenmede yenilenen yük; `yen` başka yenilenme (depo)."""
    d = {'tur': 'kaynak', 'id': id, 'sayi': n, 'yenilenme': yen or ('kisa' if kisa else 'uzun')}
    if zar:
        d['uzunZar'] = zar
    return d


def R(id='y', m=1):
    return {'id': id, 'maliyet': m}


def SV(ab, dc, yari=False):
    d = {'yetenek': ab, 'dc': dc}
    if yari:
        d['yari'] = True
    return d


def H(zar, tur):
    return {'zar': zar, 'hasarTuru': tur}


def D(durum, sure=1):
    return {'durum': durum, 'sure': sure}


# Güç tablosu: 'eşya#sıra' -> (durum, not ya da None, ilkeller | [(ad, ilkeller), ...]).
G = {}
# Eşya düzeyi alanlar (büyü, yük): 'eşya' -> {...}.
ESYA = {}
# Aynı ilkellerle çalışır hâle gelen başka güçler (taban "Silah" farkı gibi): 'eşya#sıra' -> not.
EK = {}


def g(key, prims, d='calisir', n=None, bag=None, yuva=None):
    """`bag`: 'yok' (eşyanın silahına bağlı değil) ya da 'silahsiz' (yalnız Unarmed Strike); yoksa eşyanın silahı.
    `yuva` (Tur 5): Mühür Taşı yuvası (silah/zirh/tilsim; özellik yalnız o yuvada). `d`: calisir, kismi ya da hikaye (ilkelsiz)."""
    assert key not in G, key
    G[key] = (d, n, prims, bag, yuva)


def secim(key, subs, d='calisir', n=None, bag=None):
    """`subs`: [(ad, ilkeller)] ya da Tur 5 [(ad, ilkeller, yuva)]."""
    assert key not in G, key
    G[key] = (d, n, subs, bag, None)


# Tur 5: yenilenmeyen tek kullanımlık yük (bomba, ok, yağ, eliksir; her seçilen eşya bir adet).
def TEK(n=1, id='y'):
    return {'tur': 'kaynak', 'id': id, 'sayi': n}


# Tur 5: SRD eşyalarının (data/items-srd.json) güçleri: 'eşya' -> [özellik, ...]; eşya alanları SRD_ESYA.
SRD = {}
SRD_ESYA = {}


def bicimSec(key, k, ad, tabanId, secenekler, sure, n=None, d='calisir', aksiyon='bonus', ek=None):
    """Seçimli kip (element aşılama, mevsim): her seçenek bir biçim (süre, direnç) + biçim koşullu isabet ek hasarı."""
    subs = []
    for i, (sad, tur, direnc) in enumerate(secenekler):
        bid = f'{tabanId}-{tur}'
        prims = ([k] if i == 0 and k else []) + [
            P('bicim', tetik=aksiyon, id=bid, sure=sure, **({'direncler': [tur]} if direnc else {}), kaynak=R()),
            P('ekHasar', zar='1d4', hasarTuru=tur, kosul=[f'bicim:{bid}']),
        ]
        if ek and tur in ek:
            prims += [dict(x, kosul=[f'bicim:{bid}']) for x in ek[tur]]
        subs.append((f'{ad}: {sad}', prims))
    secim(key, subs, d, n)


ELEMENT5 = [('Asit', 'acid', True), ('Ateş', 'fire', True), ('Soğuk', 'cold', True), ('Yıldırım', 'lightning', True), ('Gürültü', 'thunder', True)]

import yakinda_esya_silah  # noqa: E402  (silah güçleri)
yakinda_esya_silah.yukle(sys.modules[__name__])
try:
    import yakinda_esya_diger  # noqa: E402  (zırh, aksesuar, mühür taşı, sarf, özel)
    yakinda_esya_diger.yukle(sys.modules[__name__])
except ImportError:
    pass
try:
    import yakinda_esya_son  # noqa: E402  (Tur 5: mühür yuvaları, bombalar, oklar, yağlar, eliksirler, SRD eşyaları)
    yakinda_esya_son.yukle(sys.modules[__name__])
except ImportError:
    pass
try:
    import yakinda_esya_srd  # noqa: E402  (Tur 6: "savaş dışı" SRD eşyalarının savaşta işe yarayanları)
    yakinda_esya_srd.yukle(sys.modules[__name__])
except ImportError:
    pass
# Görev TEMIZLIK-DND D (137): alan/hedefleme düzeltmeleri `paket.s137` (aynı kimlik, 137+ savaşta s136'nın yerine).
import temizlik_esya  # noqa: E402
temizlik_esya.yukle(sys.modules[__name__])
NOT137_OK = 'TEMIZLIK-DND (kural sürümü 137) ile tamamlandı.'
SRD_YOL = os.path.join(KOK, 'data', 'items-srd.json')


def ozellikleriKur(idx, ad, prims, bag, yuva):
    out = []
    if prims and isinstance(prims[0], tuple):
        for k, sub in enumerate(prims, 1):
            sad, lst = sub[0], sub[1]
            sy = sub[2] if len(sub) > 2 else None
            out.append({'id': f'o{idx}-{k}', 'ad': sad, 'ilkeller': lst, **({'bag': bag} if bag else {}), **({'yuva': sy} if sy else {})})
    elif prims:
        out.append({'id': f'o{idx}', 'ad': ad, 'ilkeller': prims, **({'bag': bag} if bag else {}), **({'yuva': yuva} if yuva else {})})
    return out


def main():
    j = json.load(open(YOL, encoding='utf-8'))
    esya = {e['id']: e for e in j['esyalar']}
    # Önce eski s136/s137'yi temizle (idempotent).
    for e in j['esyalar']:
        pk = e.get('paket')
        for kat in ('s136', 's137'):
            if pk and kat in pk:
                del pk[kat]
        if pk is not None and not pk:
            del e['paket']
    sayac = {'calisir': 0, 'kismi': 0, 'hikaye': 0}
    for key, (d, n, prims, bag, yuva) in G.items():
        iid, idx = key.split('#')
        idx = int(idx)
        e = esya[iid]
        oz = e['katalog']['ozellikler'][idx]
        ozellikler = []
        if prims and isinstance(prims[0], tuple):
            for k, sub in enumerate(prims, 1):
                ad, lst = sub[0], sub[1]
                sy = sub[2] if len(sub) > 2 else None
                ozellikler.append({'id': f'o{idx}-{k}', 'ad': ad, 'ilkeller': lst, **({'bag': bag} if bag else {}), **({'yuva': sy} if sy else {})})
        elif prims:
            ozellikler.append({'id': f'o{idx}', 'ad': oz['ad'], 'ilkeller': prims, **({'bag': bag} if bag else {}), **({'yuva': yuva} if yuva else {})})
        if ozellikler:
            pk = e.setdefault('paket', {})
            pk.setdefault('s136', {'ozellikler': []})['ozellikler'].extend(ozellikler)
        oz['durum'] = d
        oz['not'] = NOT_OK if d == 'calisir' and not n else f'YAKINDA-SIFIR (kural sürümü 136): {n}' if n else NOT_OK
        # Görev TEMIZLIK-DND D (137): düzeltilen güç (kart 137 davranışını söyler; 136 ve altı kayıt eski hâliyle).
        if key in temizlik_esya.T:
            fn, d7, n7 = temizlik_esya.T[key]
            if fn is not None:
                o7 = ozellikleriKur(idx, oz['ad'], fn(prims), bag, yuva)
                e.setdefault('paket', {}).setdefault('s137', {'ozellikler': []})['ozellikler'].extend(o7)
            oz['durum'] = d7
            oz['not'] = (f'TEMIZLIK-DND (kural sürümü 137) ile tamamlandı: {n7}' if n7 else NOT137_OK) if d7 == 'calisir' else f'TEMIZLIK-DND (kural sürümü 137): {n7}'
            d = d7
        sayac[d] += 1
    for key, n in EK.items():
        iid, idx = key.split('#')
        oz = esya[iid]['katalog']['ozellikler'][int(idx)]
        oz['durum'] = 'calisir'
        oz['not'] = f'YAKINDA-SIFIR (kural sürümü 136): {n}'
    for iid, alan in ESYA.items():
        e = esya[iid]
        for k, v in alan.items():
            # Sözlük alanları birleşir (eşyanın `effects`'i gibi); diğerleri yerini alır.
            e[k] = {**e[k], **v} if isinstance(v, dict) and isinstance(e.get(k), dict) else v
    txt = json.dumps(j, ensure_ascii=False, indent=1)
    open(YOL, 'w', encoding='utf-8').write(txt)
    # Tur 5: SRD eşyaları (tek satırlık sıkı biçim korunur).
    if SRD or SRD_ESYA:
        L = json.load(open(SRD_YOL, encoding='utf-8'))
        by = {e['id']: e for e in L}
        for e in L:
            pk = e.get('paket')
            if pk and 's136' in pk:
                del pk['s136']
                if not pk:
                    del e['paket']
        for iid, oz in SRD.items():
            by[iid].setdefault('paket', {})['s136'] = {'ozellikler': oz}
        for iid, alan in SRD_ESYA.items():
            e = by[iid]
            for k, v in alan.items():
                if v is None:
                    e.pop(k, None)
                else:
                    e[k] = {**e[k], **v} if isinstance(v, dict) and isinstance(e.get(k), dict) else v
        open(SRD_YOL, 'w', encoding='utf-8').write(json.dumps(L, ensure_ascii=False, separators=(',', ':')) + '\n')
        print(f"SRD s136: {len(SRD)} eşya, {len(SRD_ESYA)} eşya alanı")
    print(f"s136: {len(G)} güç ({sayac['calisir']} çalışır, {sayac['kismi']} kısmi), {len(EK)} taban farkı, {len(ESYA)} eşya alanı; s137: {len(temizlik_esya.T)} düzeltme")


if __name__ == '__main__':
    main()
