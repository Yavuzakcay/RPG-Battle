# -*- coding: utf-8 -*-
"""CANAVAR-GORSEL: canavar çizim sayfaları → public/monsters/<kimlik>.webp (liste ve ayar: data/canavar-sayfalar.json).

  python -X utf8 scripts/canavar-kesim.py [--kaynak <klasör>] [--sayfa ad,ad] [--kimlik a,b] [--kuru] [--kontrol <webp>]

Sayfa ızgarayla hücreye bölünür; hücredeki kopuk parçalar da figürle kalır (en büyük parça seçilmez). Macenta zemin (#FF00FF)
renk karışımından çözülür: piksel = a·figür + (1 − a)·zemin. Kesin figür pikselleri (macenta fazlası yok) aynen kalır; karışık
pikselde figür rengi en yakın kesin pikselden ya da veride verilen parıltı/duman renginden alınır, saydamlık ona göre hesaplanır.
Böylece kenarda pembe kalmaz, ince şimşek ve duman da silinmez. Sayfada `zemin: "#00FF00"` yeşil zemindir (resim ters çevrilip aynı çözümle işlenir).
`--veri`: aynı biçimde başka liste (KARADUL-BICIM: data/karadul-sayfalar.json; `klasor` assets-ham altındaki kaynak, `cikti` public altındaki
hedef). Sayfada `cevir: true` sola bakan çizimi sağa çevirir.
`--kontrol`: diskteki jetonların koyu/açık zeminde kontrol görseli. `--kimlik`: yalnız bu jetonlar.
"""
import argparse
import json
import os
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


def ayir(p, renkler, tol=42, yesil=False):
    """p: (h, w, 3) kayan nokta; döner: figür rengi (h, w, 3) ve saydamlık (h, w; 0–1).
    `renkler`: (renk, yer) çiftleri; `yer` maskesi yoksa her yerde.
    `yesil`: zemin #00FF00. Resmin tersi (255 − p) macenta zeminli olur ve karışım doğrusal kalır; aynı çözüm işler, sonuç geri çevrilir."""
    if yesil:
        p, renkler = 255 - p, [('#%02x%02x%02x' % tuple(255 - int(v) for v in rgb(h)), y) for h, y in renkler]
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
        for h, yer in renkler:
            c = rgb(h)
            u, fc, tc = karisim(p, c)
            # Kesin piksel ancak rengin kendisinden belirgin mora kaymışsa (rengin zayıf kanalı yeşile yaklaşmış ya da geçmiş) karışımdır.
            k = 0 if c[0] < c[2] else 2
            kaymis = (p[..., k] - p[..., 1] > .6 * (c[k] - c[1]) + 4) & (guclu > max(25, max(c[0], c[2]) - c[1] + 12))
            sec = (karisik | (yakinKesin & kaymis)) & (u < tol) & (u < eniyi)
            if yer is not None:
                sec &= yer
            f[sec], a[sec] = fc[sec], tc[sec]
            eniyi = np.where(sec, u, eniyi)
    a[a < .05] = 0
    # Son güvence: karışık bölgede ve hemen yanındaki kesin pikselde macenta fazlası kalmaz.
    band = nd.binary_dilation(karisik | zemin, iterations=2)
    s = np.maximum(fazla(f), 0) * band
    if yesil:
        f[..., 1] += s      # ters resimde: kenarda fazla yeşil düşer, kırmızı ve mavi aynı kalır
        return np.clip(255 - f, 0, 255), a
    f[..., 0] -= s
    f[..., 2] -= s
    return np.clip(f, 0, 255), a


def kucult(f, a, boy, pay, esik=.1):
    """Alfa kutusuna kırpar, (boy − 2·pay) karesine sığdırır, ortalar (önçarpımlı küçültme)."""
    ys, xs = np.where(a > esik)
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


def sayfa_kes(s, veri, kaynak, kuru, yalniz=None):
    K = veri['kesim']
    im = np.asarray(Image.open(os.path.join(kaynak, s['dosya'])).convert('RGB')).astype(np.float32)
    sut, sat = s['izgara']
    H, W = im.shape[:2]
    yesil = s.get('zemin') == '#00FF00'
    Z = rgb('#00FF00') if yesil else ZEMIN
    if len(s['kimlik']) != sut * sat:
        sys.exit(f"{s['dosya']}: {sut}×{sat} ızgara, {len(s['kimlik'])} kimlik")
    for i, kimlik in enumerate(s['kimlik']):
        r, c = divmod(i, sut)
        y0, y1, x0, x1 = H * r // sat, H * (r + 1) // sat, W * c // sut, W * (c + 1) // sut
        p = im[y0:y1, x0:x1]
        if kimlik is None:
            if (np.linalg.norm(p - Z, axis=-1) > 60).sum() > 50:
                print(f'  atlandı: {i + 1}. hücre dolu ama listede null')
            continue
        if yalniz and kimlik not in yalniz:
            continue
        h, w = p.shape[:2]
        g = K['golge'].get(kimlik)
        # Hız: yalnız çizimin kutusu çözülür (dışı düz zemin).
        ys, xs = np.where(np.abs(p - Z).max(-1) > 24)
        kutu = np.s_[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
        f, a = np.zeros_like(p), np.zeros((h, w))
        yer = K['renkKutu'].get(kimlik)
        yer = maske(h, w, yer)[kutu] if yer else None
        f[kutu], a[kutu] = ayir(p[kutu], [(x, yer) for x in K['renk'].get(kimlik, [])], K['renkTol'].get(kimlik, 42), yesil)
        if kimlik in K['isima']:
            isima(p, f, a, K['isima'][kimlik])
        if kimlik in K['hale']:
            hale(f, a, K['hale'][kimlik])
        if kimlik in K['mor']:
            mor_al(f, a, K['mor'][kimlik])
        if kimlik in K.get('notr', {}):
            notr_al(f, a, K['notr'][kimlik])
        for b in K['sil'].get(kimlik, []):
            parca_sil(a, maske(h, w, b), kimlik)
        if kimlik in K['madalyon']:
            madalyon(f, K['madalyon'][kimlik])
        if g:
            gx0, gy0, gx1, gy1 = (int(v * q) for v, q in zip(g['kutu'], (w, h, w, h)))
            golge_boya(f, a, slice(gy0, gy1), slice(gx0, gx1), rgb(g['renk']))
        kenar = max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max())
        if kenar > .2:
            print(f'  UYARI {kimlik}: figür hücre kenarına değiyor')
        # sönen ışımanın ucu kırpılmasın
        if s.get('cevir'):
            f, a = f[:, ::-1], a[:, ::-1]
        out = kucult(f, a, K['boy'], K['pay'], .02 if 'renk' in K['hale'].get(kimlik, {}) else .1)
        yaz(out, kimlik, kuru)
        b = Image.fromarray((np.asarray(out)[..., 3] > 25).astype(np.uint8)).getbbox()
        print(f'{kimlik:22} kutu {b}  pembe {pembe(out)}')


def maske(h, w, b):
    m = np.zeros((h, w), bool)
    m[int(b[1] * h):int(b[3] * h), int(b[0] * w):int(b[2] * w)] = True
    return m


def isima(p, f, a, ayar):
    """Zemine yayılan parlak ışıma (`kutu` içinde, tek renk). Zeminin yeşili 0 olduğundan saydamlık doğrudan yeşil kanaldan okunur:
    pembeye kaçmış parlak piksel = `renk` × t + zemin × (1 − t)."""
    c = rgb(ayar['renk'])
    sec = maske(*a.shape, ayar['kutu']) & (p[..., 0] > 190) & (p[..., 2] > p[..., 1] + 8)
    t = np.clip((p[..., 1] - 14) / (c[1] - 14), 0, 1)      # 14: sıkıştırma gürültüsü
    f[sec], a[sec] = c, t[sec]


def hale(f, a, ayar):
    """Çizimin dışındaki yarı saydam hale. Çizim = kesin (saydam olmayan) büyük parçalar; ondan `pay` px uzaktaki her piksel haledir:
    `renk` varsa o renkte, `guc` saydamlığında ve `yaricap` px içinde sönen ışımaya çevrilir, yoksa silinir."""
    cizim = nd.binary_opening(a >= ayar.get('esik', .97), iterations=1)
    cizim = nd.binary_fill_holes(nd.binary_dilation(cizim, iterations=ayar['pay'])) if ayar.get('doldur') else nd.binary_dilation(cizim, iterations=ayar['pay'])
    dis = ~cizim
    if 'renk' in ayar:
        d = nd.distance_transform_edt(dis)
        isik = ayar['guc'] * np.clip(1 - d / ayar['yaricap'], 0, 1) ** 1.6
        f[dis] = rgb(ayar['renk'])
        a[dis] = isik[dis]
    else:
        a[dis] = 0


def mor_al(f, a, ayar):
    """Zeminin moruna bulanmış soluk arka parça: macenta fazlası `esik` üstündeki piksel, parlaklığı (× `koyu`) korunarak `renk` tonuna çekilir.
    Asıl gövde zaten bu tonda olduğundan değişmez. `acik`: yalnız bu parlaklığın üstü; `kutu`: yalnız bu hücre oranı; `dolgu`: zemin sanılıp yarı saydam kalan parçayı doldurur."""
    L = f @ np.array([.299, .587, .114])
    w = np.clip((fazla(f) - ayar['esik']) / 10, 0, 1) * (a > 0)
    if 'acik' in ayar:
        w = w * (L > ayar['acik'])
    if 'kutu' in ayar:
        w = w * maske(*L.shape, ayar['kutu'])
    c = rgb(ayar['renk'])
    yeni = np.clip(c * (L * ayar.get('koyu', 1) / (c @ np.array([.299, .587, .114])))[..., None], 0, 255)
    f[:] = f * (1 - w[..., None]) + yeni * w[..., None]
    if ayar.get('dolgu'):
        a[:] = np.where(w > .5, np.clip(a * 2.2, 0, 1), a)


def notr_al(f, a, ayar):
    """Soluk arka bacağın moru nötr griye: `esik` üstündeki macenta fazlası kırmızı ve maviden eşit düşer, parlaklık korunur (kırmızı bant kırmızı kalır)."""
    L = f @ np.array([.299, .587, .114])
    s = np.maximum(fazla(f) - ayar['esik'], 0) * (a > 0)
    y = f - s[..., None] * np.array([1, 0, 1], np.float32)
    f[:] = np.clip(y * (L / np.maximum(y @ np.array([.299, .587, .114]), 1))[..., None], 0, 255)
    if ayar.get('lila'):
        # Kalan mavimsi lila (yeşili kırmızısına yakın) da gri; camgöbeği göz ve enerji çizgisi (yeşili mavisine yakın) aynen kalır.
        mr = f[..., 2] - f[..., 0]
        w = np.clip((mr - 3) / 8, 0, 1) * np.clip((.62 - (f[..., 1] - f[..., 0]) / np.maximum(mr, 1)) / .2, 0, 1)
        f[:] = f * (1 - w[..., None]) + L[..., None] * w[..., None]


def parca_sil(a, m, kimlik):
    """Bütünüyle kutunun içinde kalan kopuk parçaları siler; gövdeye bağlı hiçbir şeye dokunmaz."""
    lab, _ = nd.label(a > .3, np.ones((3, 3)))
    ic = [i for i in np.unique(lab[m]) if i and not (lab == i)[~m].any()]
    print(f'  {kimlik}: {len(ic)} kopuk parça silindi')
    parca = np.isin(lab, ic)
    a[nd.binary_dilation(parca, iterations=6) & ((lab == 0) | parca)] = 0


def madalyon(f, ayar):
    """Göğüsteki işareti kaldırır (kutu, iki yanındaki kumaş renginden doldurulur) ve yerine düz yuvarlak madalyon çizer."""
    h, w = f.shape[:2]
    for x0, y0, x1, y1 in ayar['sil']:
        x0, x1, y0, y1 = int(x0 * w), int(x1 * w), int(y0 * h), int(y1 * h)
        sol, sag = np.median(f[y0:y1, x0 - 5:x0], 1), np.median(f[y0:y1, x1:x1 + 5], 1)
        sol, sag = nd.gaussian_filter1d(sol, 4, axis=0), nd.gaussian_filter1d(sag, 4, axis=0)
        t = np.linspace(0, 1, x1 - x0)[None, :, None]
        f[y0:y1, x0:x1] = sol[:, None] * (1 - t) + sag[:, None] * t
    cx, cy, R = ayar['merkez'][0] * w, ayar['merkez'][1] * h, ayar['yaricap'] * w
    Y, X = np.mgrid[0:h, 0:w]
    d = np.hypot(X - cx, Y - cy) / R
    isik = np.clip(.5 - ((X - cx) + (Y - cy)) / (2.6 * R), 0, 1)[..., None]
    altin = rgb(ayar['koyu']) * (1 - isik) + rgb(ayar['acik']) * isik
    altin = np.where(((d > .66) & (d < .75))[..., None], altin * .62, altin)      # düz yüzü ayıran ince halka
    kontur = rgb('#1d140c')
    for sinir, renk in ((1, kontur), (.86, altin)):
        k = np.clip((sinir - d) * R + .5, 0, 1)[..., None]
        f[:] = f * (1 - k) + renk * k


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


def kontrol(veri, yol, sec=None, hucre=256, n=6):
    """Diskteki jetonların tek kontrol görseli: her satır önce koyu, sonra açık zeminde."""
    adlar = [k for s in veri['sayfalar'] for k in s['kimlik'] if k]
    if sec:
        adlar = sec
    W = Image.new('RGB', (n * hucre, -(-len(adlar) // n) * hucre * 2), (24, 24, 28))
    for i, ad in enumerate(adlar):
        im = Image.open(os.path.join(CIKTI, f'{ad}.webp')).convert('RGBA')
        r, c = divmod(i, n)
        for j, z in enumerate([(24, 24, 28), (240, 236, 225)]):
            t = Image.new('RGBA', im.size, z + (255,))
            t.alpha_composite(im)
            W.paste(t.convert('RGB').resize((hucre, hucre)), (c * hucre, (r * 2 + j) * hucre))
    os.makedirs(os.path.dirname(os.path.abspath(yol)), exist_ok=True)
    W.save(yol, quality=74, method=6)


def main():
    global CIKTI
    ap = argparse.ArgumentParser()
    ap.add_argument('--veri', default=os.path.join(KOK, 'data', 'canavar-sayfalar.json'))
    ap.add_argument('--kaynak')
    ap.add_argument('--sayfa')
    ap.add_argument('--kimlik')
    ap.add_argument('--kuru', action='store_true')
    ap.add_argument('--kontrol')
    o = ap.parse_args()
    with open(o.veri, encoding='utf-8') as h:
        veri = json.load(h)
    CIKTI = os.path.join(KOK, 'public', veri.get('cikti', 'monsters'))
    os.makedirs(CIKTI, exist_ok=True)
    o.kaynak = o.kaynak or os.path.join(KOK, 'assets-ham', veri.get('klasor', 'canavar'))
    sec = o.kimlik.split(',') if o.kimlik else None
    if o.kontrol:
        return kontrol(veri, o.kontrol, sec)
    for s in veri['sayfalar']:
        if (not o.sayfa or os.path.splitext(s['dosya'])[0] in o.sayfa.split(',')) and (not sec or set(sec) & set(s['kimlik'])):
            sayfa_kes(s, veri, o.kaynak, o.kuru, sec)


if __name__ == '__main__':
    main()
