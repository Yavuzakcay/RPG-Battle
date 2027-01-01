"""
Görev YUZEY-ASIT: asit gölünün iç dokusu, mevcut su dokusunun (yumuşak dalgalar) asit yeşiline boyanmış kopyasıdır: koyular
zeytin, açıklar sarı-yeşil. Su dosyaları yalnız okunur. public/sprites/doku/yuzey-su-<n>.webp → asit-su-<n>.webp.
Kullanım: python -X utf8 scripts/asit-doku.py ; `data/sprite-mevcut.json` `doku` listesine adlar yazılır.
"""
import json
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'sprites', 'doku')
# parlaklık yüzdeliği (2, 50, 85, 99.5) → renk
RENK = [(0x52, 0x70, 0x16), (0x75, 0xa0, 0x22), (0x96, 0xbc, 0x2e), (0xd3, 0xe2, 0x5a)]

adlar = []
for n in (1, 2):
    im = Image.open(os.path.join(OUT, f'yuzey-su-{n}.webp')).convert('RGBA')
    a = np.asarray(im).astype(float)
    y = a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
    nokta = np.percentile(y[a[..., 3] > 0], [2, 50, 85, 99.5])
    boyali = np.stack([np.interp(y, nokta, [c[i] for c in RENK]) for i in range(3)] + [a[..., 3]], axis=2)
    Image.fromarray(boyali.round().astype(np.uint8), 'RGBA').save(os.path.join(OUT, f'asit-su-{n}.webp'), quality=92)
    adlar.append(f'doku/asit-su-{n}')

LIST = os.path.join(ROOT, 'data', 'sprite-mevcut.json')
s = open(LIST, encoding='utf-8', newline='').read()
d = json.loads(s)
d['doku'] = sorted(set(d.get('doku', [])) | set(adlar))
nl = '\r\n' if '\r\n' in s else '\n'
open(LIST, 'w', encoding='utf-8', newline='').write(json.dumps(d, ensure_ascii=False, indent=2).replace('\n', nl) + nl)
print(adlar)
