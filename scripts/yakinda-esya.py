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


def g(key, prims, d='calisir', n=None, bag=None):
    """`bag`: 'yok' (eşyanın silahına bağlı değil) ya da 'silahsiz' (yalnız Unarmed Strike); yoksa eşyanın silahı."""
    assert key not in G, key
    G[key] = (d, n, prims, bag)


def secim(key, subs, d='calisir', n=None, bag=None):
    assert key not in G, key
    G[key] = (d, n, subs, bag)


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


def main():
    j = json.load(open(YOL, encoding='utf-8'))
    esya = {e['id']: e for e in j['esyalar']}
    # Önce eski s136'yı temizle (idempotent).
    for e in j['esyalar']:
        pk = e.get('paket')
        if pk and 's136' in pk:
            del pk['s136']
            if not pk:
                del e['paket']
    sayac = {'calisir': 0, 'kismi': 0}
    for key, (d, n, prims, bag) in G.items():
        iid, idx = key.split('#')
        idx = int(idx)
        e = esya[iid]
        oz = e['katalog']['ozellikler'][idx]
        ozellikler = []
        if prims and isinstance(prims[0], tuple):
            for k, (ad, lst) in enumerate(prims, 1):
                ozellikler.append({'id': f'o{idx}-{k}', 'ad': ad, 'ilkeller': lst, **({'bag': bag} if bag else {})})
        elif prims:
            ozellikler.append({'id': f'o{idx}', 'ad': oz['ad'], 'ilkeller': prims, **({'bag': bag} if bag else {})})
        if ozellikler:
            pk = e.setdefault('paket', {})
            pk.setdefault('s136', {'ozellikler': []})['ozellikler'].extend(ozellikler)
        oz['durum'] = d
        oz['not'] = NOT_OK if d == 'calisir' and not n else f'YAKINDA-SIFIR (kural sürümü 136): {n}' if n else NOT_OK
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
    print(f"s136: {len(G)} güç ({sayac['calisir']} çalışır, {sayac['kismi']} kısmi), {len(EK)} taban farkı, {len(ESYA)} eşya alanı")


if __name__ == '__main__':
    main()
