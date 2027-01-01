# -*- coding: utf-8 -*-
"""Jeton figür ölçüsü (JETON-SIGDIRMA; yalnız görünüm): kare olmayan `public/boss/` jetonlarının alfa sınırı → `data/jeton-figur.json`.

Savaş jetonu (`src/ui/Avatar.tsx` `TokenFigure`) kare olmayan görseli kare kutuya kırparak çiziyordu. Artık bu tablodaki görsel
saydam kenarı atılmış figürüyle, orantısı bozulmadan çizilir (`src/ui/tokenSize.ts` `bossFigure`). Resim dosyalarına dokunmaz.

Çalıştırma: python -X utf8 scripts/jeton-figur.py [--denetle]
"""
import glob
import json
import os
import re
import sys

from PIL import Image

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CIKTI = os.path.join(KOK, 'data', 'jeton-figur.json')
ALFA = 8       # bu değerin üstündeki piksel figürden sayılır (yumuşak kenar ve ince bıyık da kesilmez)
KARE = 0.02    # en/boy farkı bunun altındaysa görsel kare sayılır, eski tam kutu çizimi kalır

NOT = ('JETON-SIGDIRMA (yalnız görünüm; `python -X utf8 scripts/jeton-figur.py` üretir, elle yalnız `olcu` düzenlenir): kare olmayan boss/füzyon '
       'jetonlarının alfa sınırı. `kutu` = [sol, üst, sağ, alt] görselin eninin/boyunun oranı (saydam kenar dışarıda), `oran` = figürün en / boy oranı. '
       'Figür kırpılmadan, orantılı çizilir; alanı aynı boyut sınıfındaki kare jetonunkine eşit (en × boy = jeton kutusu²), `olcu.enCokEn` ve '
       '`olcu.enCokBoy` (jeton kutusunun katı) aşılmaz, ayak çizgisi `olcu.ayak`. `olcu.esitUzunluk` (TUTSAK-UYKU): uyuyan jeton → uyanık jeton; '
       'uyuyan kayda `en` yazılır, kuyruk–burun uzunluğu uyanıkla eşit (en az jeton kutusu); `olcu.uykuBuyut` (HEX-TAKIM) bu uzunluğun çarpanı: '
       'dik duran uyanık ejderhanın yanında yatan figür küçük kalmasın (baş boyu eşit). `olcu.ayakOzel`: görsele özel ayak çizgisi; yatan '
       'alçak figür altıgenin alt kenarında değil üstünde durur (Lav Gölü: kraterin lavının içinde). `olcu.cubukAltta` (KOZMIK-IKI): can çubuğu figürün altında, rozetler üstünde. '
       'Jeton ölçeği, tokenReadability alt sınırları, ayak izi ve tıklama '
       'alanı değişmez. `bossFigur` (data/token-sizes.json) listesindeki görseller burada yok.')


def basvurular():
    """Verideki bütün `boss/*.webp` başvuruları (jeton, durum ve faz görselleri)."""
    s = set()
    for f in glob.glob(os.path.join(KOK, 'data', '**', '*.json'), recursive=True):
        if os.path.basename(f) == os.path.basename(CIKTI):
            continue
        with open(f, encoding='utf-8') as h:
            s.update(re.findall(r'"(boss/[^"/]+\.webp)"', h.read()))
    return sorted(s)


def eyer_ciftleri():
    """Canavar kayıtlarındaki eyersiz (`avatar`) ve eyerli (`eyerli`) görsel çiftleri."""
    s = set()
    for ad in ('canavarlar-yeni', 'canavarlar-fuzyon'):
        with open(os.path.join(KOK, 'data', ad + '.json'), encoding='utf-8') as h:
            s.update((m['avatar'], m['eyerli']) for m in json.load(h)['canavarlar'] if 'eyerli' in m)
    return sorted(s)


def kayit(a):
    """Jetonun boyutu, figürünün en / boy oranı ve alfa kutusu."""
    im = Image.open(os.path.join(KOK, 'public', a)).convert('RGBA')
    w, h = im.size
    x0, y0, x1, y1 = im.split()[3].point(lambda v: 255 if v > ALFA else 0).getbbox()
    j = {'oran': round((x1 - x0) / (y1 - y0), 4), 'boyut': [w, h]}
    if (x0, y0, x1, y1) != (0, 0, w, h):
        j['kutu'] = [round(x0 / w, 4), round(y0 / h, 4), round(x1 / w, 4), round(y1 / h, 4)]
    return j


def govde_eni(a):
    """Kuyruk–burun uzunluğu / figür eni: figürün alt yarısının alfa eni (üstte kalan kanat uçları ölçüye girmez)."""
    m = Image.open(os.path.join(KOK, 'public', a)).convert('RGBA').split()[3].point(lambda v: 255 if v > ALFA else 0)
    m = m.crop(m.getbbox())
    x0, _, x1, _ = m.crop((0, m.height // 2, m.width, m.height)).getbbox()
    return (x1 - x0) / m.width


def esit_en(j, g, kaynak, gk, olcu):
    """Çizim eni (jeton kutusunun katı): gövde uzunluğu kaynak jetonunkiyle eşit; jeton kutusundan kısa olmaz (en az 1)."""
    o = kaynak['oran'] if kaynak else 1
    en = min(o ** 0.5, olcu['enCokEn'], olcu['enCokBoy'] * o)
    return round(min(olcu['enCokEn'], max(1, en * gk / g)), 4)


def main():
    with open(os.path.join(KOK, 'data', 'token-sizes.json'), encoding='utf-8') as h:
        eski = set(json.load(h)['bossFigur']['oran'])
    # `olcu` elle düzenlenir; aşağıdaki yalnız dosya yokken kullanılan başlangıç.
    olcu = {'enCokEn': 1.25, 'enCokBoy': 1.15, 'ayak': 0.969}
    if os.path.exists(CIKTI):
        with open(CIKTI, encoding='utf-8') as h:
            olcu = json.load(h)['olcu']
    jeton = {}
    for a in basvurular():
        p = os.path.join(KOK, 'public', a)
        if a in eski or not os.path.exists(p):
            continue
        w, h = Image.open(p).size
        if abs(w / h - 1) <= KARE:
            continue
        jeton[a] = kayit(a)
    # BIYOM-BINEK: eyerli/eyersiz çift aynı tuvalde hizalı; ikisi de ortak kutuyla çizilir (gövde aynı boyda, aynı yerde durur).
    for a, b in eyer_ciftleri():
        if a not in jeton or b not in jeton:
            continue
        w, h = jeton[a]['boyut']
        assert jeton[b]['boyut'] == [w, h], (a, b)
        ka, kb = (jeton[x].get('kutu', [0, 0, 1, 1]) for x in (a, b))
        k = [min(ka[0], kb[0]), min(ka[1], kb[1]), max(ka[2], kb[2]), max(ka[3], kb[3])]
        for x in (a, b):
            jeton[x].update(kutu=k, oran=round((k[2] - k[0]) * w / ((k[3] - k[1]) * h), 4))
    # HEX-TAKIM: uyku eşlemesindeki `monsters/` jetonu kare tuvalde yatan figürdür; kare sayılmaz, saydam kenarı `kutu`yla atılır.
    for a in olcu.get('esitUzunluk', {}):
        if a not in jeton:
            jeton[a] = kayit(a)
    for a, b in olcu.get('esitUzunluk', {}).items():
        jeton[a]['en'] = esit_en(jeton[a], govde_eni(a), jeton.get(b), govde_eni(b) * olcu.get('uykuBuyut', {}).get(a, 1), olcu)
    satir = ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in jeton.items())
    metin = f'{{\n  "not": {json.dumps(NOT, ensure_ascii=False)},\n  "olcu": {json.dumps(olcu)},\n  "jeton": {{\n{satir}\n  }}\n}}\n'
    if '--denetle' in sys.argv:
        with open(CIKTI, encoding='utf-8') as h:
            ayni = h.read() == metin
        print('güncel' if ayni else 'ESKİ: betiği yeniden çalıştır')
        sys.exit(0 if ayni else 1)
    with open(CIKTI, 'w', encoding='utf-8', newline='\n') as h:
        h.write(metin)
    print(len(jeton), 'jeton →', os.path.relpath(CIKTI, KOK))


if __name__ == '__main__':
    main()
