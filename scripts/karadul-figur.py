# -*- coding: utf-8 -*-
"""KARADUL-BICIM: Karadul biçimlerinin savaş jetonu ölçüsü → data/karadul-figur.json (yalnız görünüm).

  python -X utf8 scripts/karadul-figur.py        (scripts/canavar-kesim.py --veri data/karadul-sayfalar.json sonrası)

Elle yalnız `gencEn` ve `genislik` düzenlenir: haritada görünen gövde + bacak genişliği, Genç Karadul = 1 (kullanıcı kararı). `en`, o
genişliği boyut sınıfının jeton ölçeğine (data/token-sizes.json `scale`) bölünmüş hâliyle jeton kutusunun katıdır; çizim değişince
`kutu` (alfa sınırı) yeniden ölçülür, genişlik aynı kalır.
"""
import json
import os

from PIL import Image

KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
YOL = os.path.join(KOK, 'data', 'karadul-figur.json')
ESIK = 40   # bu alfanın altındaki duman ve gölge figürün kenarı sayılmaz


def oku(ad):
    with open(os.path.join(KOK, 'data', ad), encoding='utf8') as f:
        return json.load(f)


veri, olcek = oku('karadul-figur.json'), oku('token-sizes.json')['scale']
figur = {}
for b in oku('karadul.json')['bicimler']:
    im = Image.open(os.path.join(KOK, 'public', b['jeton'])).convert('RGBA')
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > ESIK else 0).getbbox()
    en = veri['gencEn'] * veri['genislik'][b['id']] / olcek[b['boyut']]
    figur[b['id']] = {'kutu': [round(x0 / im.width, 4), round(y0 / im.height, 4), round(x1 / im.width, 4), round(y1 / im.height, 4)],
                      'en': round(en, 4), 'boy': round(en * (y1 - y0) / (x1 - x0), 4)}
veri['figur'] = figur
govde = ',\n'.join('    %s: %s' % (json.dumps(k), json.dumps(v)) for k, v in figur.items())
with open(YOL, 'w', encoding='utf8', newline='\n') as f:
    f.write('{\n  "not": %s,\n  "gencEn": %s,\n  "genislik": %s,\n  "figur": {\n%s\n  }\n}\n' % (
        json.dumps(veri['not'], ensure_ascii=False), json.dumps(veri['gencEn']), json.dumps(veri['genislik']), govde))
for k, v in figur.items():
    print(k, v)
