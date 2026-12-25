# -*- coding: utf-8 -*-
"""CANAVAR-GORSEL: canavar çizim sayfaları → public/monsters/<kimlik>.webp (liste ve ayar: data/canavar-sayfalar.json).

  python -X utf8 scripts/canavar-kesim.py [--kaynak <klasör>] [--sayfa ad,ad] [--temizle] [--kuru] [--kontrol <webp>]

Sayfa ızgarayla hücreye bölünür; hücredeki kopuk parçalar da figürle kalır (en büyük parça seçilmez). Macenta zemin (#FF00FF)
renk karışımından çözülür: piksel = a·figür + (1 − a)·zemin. Kesin figür pikselleri (macenta fazlası yok) aynen kalır; karışık
pikselde figür rengi en yakın kesin pikselden ya da veride verilen parıltı/duman renginden alınır, saydamlık ona göre hesaplanır.
Böylece kenarda pembe kalmaz, ince şimşek ve duman da silinmez.
`--kontrol`: diskteki jetonların koyu/açık zeminde kontrol görseli. `--temizle`: yalnız eski üç piksel jetonun mor kenarı (kaynak git'teki ilk sürüm).
"""
import argparse
import io
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CIKTI = os.path.join(KOK, 'public', 'monsters')
ZEMIN = np.array([255., 0., 255.], np.float32)
KESIN = 22     # macenta fazlası (min(R,B) − G) bunun altındaki piksel zemine karışmamıştır
YAKIN = 14     # verilen renk, zemine en çok bu kadar px (sayfa ölçüsü) uzaktaki kesin piksele de uygulanır


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def fazla(p):
    return np.minimum(p[..., 0], p[..., 2]) - p[..., 1]


def karisim(p, c):
    """Pikseli a·c' + (1 − a)·zemin sayar; a yeşil kanaldan (zeminde yeşil yok). Yeşili c'den parlak pikselde c' beyaza doğru açılır
    (şimşek çekirdeği). Döner: karışımın piksele uzaklığı, c' ve a."""
    g = p[..., 1]
    a = np.clip(g / c[1], 0, 1)
    ac = np.clip((g - c[1]) / max(255 - c[1], 1), 0, 1)[..., None]
    f = c + (255 - c) * ac
    return np.linalg.norm(p - (f * a[..., None] + ZEMIN * (1 - a[..., None])), axis=-1), f, a


def ayir(p, renkler, tol=42):
    """p: (h, w, 3) kayan nokta; döner: figür rengi (h, w, 3) ve saydamlık (h, w; 0–1)."""
    m = fazla(p)
    zemin = np.linalg.norm(p - ZEMIN, axis=-1) < 26
    # Yalnız zemine değen bölgedeki karışım çözülür; figürün içindeki (zemine bağlı olmayan) hafif mor ton kendi rengidir.
    karisik = (m >= KESIN) & ~zemin
    lab, n = nd.label(karisik | zemin, np.ones((3, 3)))
    bagli = np.zeros(n + 1, bool)
    bagli[np.unique(lab[zemin])] = True
    bagli[0] = False
    # Zemine değmeyen ama doygun macenta tonlu küçük boşluk (bant arası) da karışımdır.
    if n:
        bagli[1:] |= nd.maximum(m, lab, np.arange(1, n + 1)) > 110
    karisik &= bagli[lab]
    kesin = ~zemin & ~karisik
    f, a = p.copy(), kesin.astype(float)
    if kesin.any():
        _, (iy, ix) = nd.distance_transform_edt(~kesin, return_indices=True)
        yakin = p[iy, ix]
        d = yakin - ZEMIN
        t = np.clip(((p - ZEMIN) * d).sum(-1) / np.maximum((d * d).sum(-1), 1), 0, 1)
        kalan = np.linalg.norm(p - (ZEMIN + t[..., None] * d), axis=-1)
        # En yakın renk karışımı açıklamıyorsa (ince çizgi, tek başına leke): macenta fazlasından nötr çözüm.
        t0 = np.clip(1 - m / 255, 0, 1)
        f0 = np.clip((p - (1 - t0[..., None]) * ZEMIN) / np.maximum(t0, .04)[..., None], 0, 255)
        nötr = kalan > 60
        f[karisik] = np.where(nötr[..., None], f0, yakin)[karisik]
        a[karisik] = np.where(nötr, t0, t)[karisik]
        # Verilen renkler: karışık piksel + zeminin yanında kalan, karışımı belli kesin piksel (parlak renkte az karışım fazlalık vermez).
        uzak = nd.distance_transform_edt(~(karisik | zemin))
        yakinKesin = kesin & (uzak <= YAKIN)
        guclu = np.maximum(p[..., 0], p[..., 2]) - p[..., 1]
        eniyi = np.where(karisik, np.where(nötr, 60, kalan) + 6, tol)
        for h in renkler:
            c = rgb(h)
            u, fc, tc = karisim(p, c)
            # Kesin piksel ancak rengin kendisinden belirgin mora kaymışsa (rengin zayıf kanalı yeşile yaklaşmış ya da geçmiş) karışımdır.
            k = 0 if c[0] < c[2] else 2
            kaymis = (p[..., k] - p[..., 1] > .6 * (c[k] - c[1]) + 4) & (guclu > max(25, max(c[0], c[2]) - c[1] + 12))
            sec = (karisik | (yakinKesin & kaymis)) & (u < tol) & (u < eniyi)
            f[sec], a[sec] = fc[sec], tc[sec]
            eniyi = np.where(sec, u, eniyi)
    a[a < .05] = 0
    # Son güvence: karışık bölgede ve hemen yanındaki kesin pikselde macenta fazlası kalmaz.
    band = nd.binary_dilation(karisik | zemin, iterations=2)
    s = np.maximum(fazla(f), 0) * band
    f[..., 0] -= s
    f[..., 2] -= s
    return np.clip(f, 0, 255), a


def kucult(f, a, boy, pay):
    """Alfa kutusuna kırpar, (boy − 2·pay) karesine sığdırır, ortalar (önçarpımlı küçültme)."""
    ys, xs = np.where(a > .1)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    f, a = f[y0:y1, x0:x1], a[y0:y1, x0:x1]
    h, w = a.shape
    k = (boy - 2 * pay) / max(h, w)
    W, H = max(1, round(w * k)), max(1, round(h * k))
    kat = [np.asarray(Image.fromarray(c.astype(np.float32), 'F').resize((W, H), Image.LANCZOS)) for c in (f[..., 0] * a, f[..., 1] * a, f[..., 2] * a, a)]
    al = np.clip(kat[3], 0, 1)
    al[al < .02] = 0
    r = np.stack([np.clip(c / np.maximum(al, .02), 0, 255) for c in kat[:3]] + [al * 255], -1)
    r[al == 0] = 0
    out = np.zeros((boy, boy, 4), np.uint8)
    oy, ox = (boy - H) // 2, (boy - W) // 2
    out[oy:oy + H, ox:ox + W] = np.round(r)
    return Image.fromarray(out, 'RGBA')


def pembe(im):
    """Görünen pikselde kalan macenta fazlası (> 40) sayısı: sıfıra yakın olmalı."""
    p = np.asarray(im).astype(float)
    k = nd.binary_dilation(p[..., 3] < 128, iterations=2) & (p[..., 3] > 24)
    return int(((fazla(p) > 25) & k).sum())


def yaz(im, kimlik, kuru):
    if not kuru:
        im.save(os.path.join(CIKTI, f'{kimlik}.webp'), 'WEBP', quality=92, alpha_quality=100, method=6)


def sayfa_kes(s, veri, kaynak, kuru):
    K = veri['kesim']
    im = np.asarray(Image.open(os.path.join(kaynak, s['dosya'])).convert('RGB')).astype(np.float32)
    sut, sat = s['izgara']
    H, W = im.shape[:2]
    if len(s['kimlik']) != sut * sat:
        sys.exit(f"{s['dosya']}: {sut}×{sat} ızgara, {len(s['kimlik'])} kimlik")
    for i, kimlik in enumerate(s['kimlik']):
        r, c = divmod(i, sut)
        y0, y1, x0, x1 = H * r // sat, H * (r + 1) // sat, W * c // sut, W * (c + 1) // sut
        p = im[y0:y1, x0:x1]
        if kimlik is None:
            if (np.linalg.norm(p - ZEMIN, axis=-1) > 60).sum() > 50:
                sys.exit(f"{s['dosya']}: {i + 1}. hücre boş değil")
            continue
        h, w = p.shape[:2]
        g = K['golge'].get(kimlik)
        # Hız: yalnız çizimin kutusu çözülür (dışı düz zemin).
        ys, xs = np.where(np.abs(p - ZEMIN).max(-1) > 24)
        kutu = np.s_[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
        f, a = np.zeros_like(p), np.zeros((h, w))
        f[kutu], a[kutu] = ayir(p[kutu], K['renk'].get(kimlik, []), K['renkTol'].get(kimlik, 42))
        if g:
            gx0, gy0, gx1, gy1 = (int(v * q) for v, q in zip(g['kutu'], (w, h, w, h)))
            golge_boya(f, a, slice(gy0, gy1), slice(gx0, gx1), rgb(g['renk']))
        kenar = max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max())
        if kenar > .2:
            print(f'  UYARI {kimlik}: figür hücre kenarına değiyor')
        out = kucult(f, a, K['boy'], K['pay'])
        yaz(out, kimlik, kuru)
        b = Image.fromarray((np.asarray(out)[..., 3] > 25).astype(np.uint8)).getbbox()
        print(f'{kimlik:22} kutu {b}  pembe {pembe(out)}')


def golge_boya(f, a, sy, sx, renk):
    """Kutudaki soluk mor-gri parça (arkadaki bacak): macentaya bulanmış soluk pikseller verilen rengin tonuna çekilir, tarama çizgisi (parlaklık) kalır."""
    q, al = f[sy, sx], a[sy, sx]
    ton = q[..., 2] - q[..., 1]       # figürün taşları kahverengi (B < G), arkadaki bacak morumsu gri (B ≥ G)
    aday = (al > .5) & (ton > -2) & (np.ptp(q, axis=-1) < 30)
    lab, n = nd.label(nd.binary_closing(aday, iterations=2))
    if not n:
        return
    buyuk = 1 + int(np.argmax(nd.sum(aday, lab, range(1, n + 1))))
    sec = nd.binary_fill_holes(lab == buyuk) & (al > 0)
    L = q @ np.array([.299, .587, .114])
    q[sec] = np.clip(renk[None] * (L[sec] / np.median(L[sec]))[:, None], 0, 255)


def eski(kimlik, surum):
    b = subprocess.run(['git', 'show', f'{surum}:public/monsters/{kimlik}.webp'], cwd=KOK, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGBA')


def temizle(veri, kuru):
    """Eski piksel jetonun mor kenarı. `sil`: bu fazlalığın üstündeki açık mor hale silinir; `isima`: açık mor hale zemine karışmış
    parıltıdır, asıl rengine ve saydamlığına çözülür. Kalan mor ton (koyu kontur, soluk nefes) her yerde nötre çekilir."""
    T = veri['temizle']
    for kimlik, ayar in T['jetonlar'].items():
        once = eski(kimlik, T['surum'])
        q = np.asarray(once).astype(float)
        f, a = q[..., :3].copy(), q[..., 3] / 255
        m, acik = fazla(f), f.sum(-1) > 300
        if 'sil' in ayar:
            a[(m >= ayar['sil']) & acik] = 0
            # Halenin dış sınırında kalan soluk şerit: saydama değen hafif mor açık piksel, birkaç kat.
            for _ in range(4):
                a[(m >= 4) & (f.sum(-1) > 200) & nd.binary_dilation(a < .1, np.ones((3, 3)))] = 0
        if 'isima' in ayar:
            sec = (m >= -25) & (acik | nd.binary_dilation(a < .1, np.ones((3, 3)), iterations=2)) & (f[..., 2] > f[..., 1])
            _, fc, tc = karisim(f, rgb(ayar['isima']))
            f[sec] = fc[sec]
            a[sec] *= np.clip((tc[sec] - .3) / .7, 0, 1)
        s = np.maximum(fazla(f), 0)
        f[..., 0] -= s
        f[..., 2] -= s
        # Silinen haleden kalan tek tük piksel.
        lab, n = nd.label(a > .1, np.ones((3, 3)))
        if n:
            kucuk = np.concatenate([[False], nd.sum(a > .1, lab, range(1, n + 1)) < 4])
            a[kucuk[lab]] = 0
        r = np.dstack([f, a * 255])
        r[a < .02] = 0
        out = Image.fromarray(np.round(np.clip(r, 0, 255)).astype(np.uint8), 'RGBA')
        if not kuru:
            out.save(os.path.join(CIKTI, f'{kimlik}.webp'), 'WEBP', lossless=True, method=6)
        print(f'{kimlik:22} pembe {pembe(once)} → {pembe(out)}')


def kontrol(veri, yol, hucre=256, n=6):
    """Diskteki jetonların tek kontrol görseli: her satır önce koyu, sonra açık zeminde."""
    adlar = [k for s in veri['sayfalar'] for k in s['kimlik'] if k] + list(veri['temizle']['jetonlar'])
    W = Image.new('RGB', (n * hucre, -(-len(adlar) // n) * hucre * 2), (24, 24, 28))
    for i, ad in enumerate(adlar):
        im = Image.open(os.path.join(CIKTI, f'{ad}.webp')).convert('RGBA')
        r, c = divmod(i, n)
        for j, z in enumerate([(24, 24, 28), (240, 236, 225)]):
            t = Image.new('RGBA', im.size, z + (255,))
            t.alpha_composite(im)
            W.paste(t.convert('RGB').resize((hucre, hucre)), (c * hucre, (r * 2 + j) * hucre))
    os.makedirs(os.path.dirname(os.path.abspath(yol)), exist_ok=True)
    W.save(yol, quality=88)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kaynak', default=os.path.join(KOK, 'assets-ham', 'canavar'))
    ap.add_argument('--sayfa')
    ap.add_argument('--temizle', action='store_true')
    ap.add_argument('--kuru', action='store_true')
    ap.add_argument('--kontrol')
    o = ap.parse_args()
    with open(os.path.join(KOK, 'data', 'canavar-sayfalar.json'), encoding='utf-8') as h:
        veri = json.load(h)
    if o.kontrol:
        return kontrol(veri, o.kontrol)
    if o.temizle:
        return temizle(veri, o.kuru)
    for s in veri['sayfalar']:
        if not o.sayfa or os.path.splitext(s['dosya'])[0] in o.sayfa.split(','):
            sayfa_kes(s, veri, o.kaynak, o.kuru)


if __name__ == '__main__':
    main()
