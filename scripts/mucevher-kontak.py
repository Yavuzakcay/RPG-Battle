# SIGMA-GAMMA-YENI-BICIM: mücevher ejderhaları kontak sayfası (yalnız kontrol görseli; oyun okumaz).
# Üstte beş hat × dört evre (Yavru, Genç, Yetişkin, Kadim), solda açık, sağda koyu zemin. Altta her hattın Yetişkin'i haritada
# gerçek jeton boyutuyla: altıgen eni HEX px, jeton eni = HEX × data/token-sizes.json scale[boyut] (Huge 2); zemin Çöl haritası.
# Çalıştırma: PYTHONUTF8=1 python scripts/mucevher-kontak.py  →  harita/belgeler/boss-gorsel-kontrol/mucevher-kontak.jpg
import json, math
from PIL import Image, ImageDraw, ImageFont

KADIM = json.load(open('data/canavarlar-kadim.json', encoding='utf-8'))
SIZES = json.load(open('data/token-sizes.json', encoding='utf-8'))['scale']
HATLAR = ['alpha', 'omega', 'delta', 'sigma', 'gamma']
EVRE = ['Yavru', 'Genç', 'Yetişkin', 'Kadim']
MON = {m['id']: m for m in KADIM['canavarlar']}
CELL, LAB = 200, 110
try:
    FONT = ImageFont.truetype('arial.ttf', 18)
except OSError:
    FONT = ImageFont.load_default()


def grid(bg, fg):
    W, H = LAB + CELL * 4, 34 + CELL * 5
    im = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(im)
    for j, e in enumerate(EVRE):
        d.text((LAB + j * CELL + 8, 8), e, fill=fg, font=FONT)
    for i, h in enumerate(HATLAR):
        d.text((8, 34 + i * CELL + CELL // 2 - 10), h.capitalize(), fill=fg, font=FONT)
        for j, mid in enumerate(KADIM['hatlar'][h]['kimlikler']):
            t = Image.open(f'public/boss/{mid}.webp').convert('RGBA')
            t.thumbnail((CELL - 12, CELL - 12))
            im.paste(t, (LAB + j * CELL + (CELL - t.width) // 2, 34 + i * CELL + (CELL - t.height) // 2), t)
    return im


def harita():
    HEX = 64  # altıgen eni (flat-top)
    hh = HEX * math.sqrt(3) / 2
    cols, rows = 26, 6
    W, H = int(HEX * 0.75 * cols + HEX * 0.25), int(hh * rows + hh / 2)
    zemin = Image.open('public/maps/col/col-gemi-enkazi.webp').convert('RGB').resize((W, H))
    d = ImageDraw.Draw(zemin, 'RGBA')
    centers = {}
    for c in range(cols):
        for r in range(rows):
            cx = HEX / 2 + c * HEX * 0.75
            cy = hh / 2 + r * hh + (hh / 2 if c % 2 else 0)
            centers[(c, r)] = (cx, cy)
            pts = [(cx + HEX / 2 * math.cos(math.radians(a)), cy + HEX / 2 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
            d.polygon(pts, outline=(0, 0, 0, 70))
    for i, h in enumerate(HATLAR):
        mid = KADIM['hatlar'][h]['kimlikler'][2]
        k = SIZES[MON[mid]['size']]
        t = Image.open(f'public/boss/{mid}.webp').convert('RGBA')
        w = int(HEX * k)
        t = t.resize((w, int(t.height * w / t.width)))
        cx, cy = centers[(2 + i * 5, 3)]
        zemin.paste(t, (int(cx - w / 2), int(cy + hh / 2 - t.height)), t)
        d.text((cx - 30, 4), f'{h} ({MON[mid]["size"]}×{k})', fill=(255, 255, 255, 230), font=FONT)
    return zemin


a, b = grid((240, 238, 230), (20, 20, 20)), grid((24, 24, 28), (230, 230, 230))
m = harita()
W = max(a.width + b.width, m.width)
out = Image.new('RGB', (W, a.height + m.height + 10), (60, 60, 60))
out.paste(a, (0, 0)); out.paste(b, (a.width, 0)); out.paste(m, (0, a.height + 10))
out.save('harita/belgeler/boss-gorsel-kontrol/mucevher-kontak.jpg', quality=86)
print('yazıldı', out.size)
