"""Görev BINEK-GORSEL: binek jetonları (yalnız görünüm).

assets-ham/binek/*.jpg (git dışı) + data/binek-kesim.json → public/binek/<kimlik>.webp, public/binek/kucuk/<kimlik>.webp (96 px),
public/binek/isik-<tür>.webp (uçuş ışığı) ve data/binek-figur.json (çizim ölçüsü).

    python -X utf8 scripts/binek-kesim.py [--yalniz a,b] [--kontrol <png>]

- Zemin (macenta ya da yeşil) görselin köşelerinden okunur; bacak, dizgin ve üzengi arasındaki kapalı boşluklar da silinir.
- Kenar pikselinden zemin payı düşülür (saydamlık ve renk); kopuk alev parçaları kalır, gövde içi hiç saydamlaşmaz.
- Ayak kanatları önce nötrlenir (zemin yansıması gider), sonra yaratık türünün rengini alır; gövde, göz ve koşum aynı kalır.
- Asi'nin atında yalnız mor (alev, ışıyan toynak, göz) türün rengine döner; açık-koyu geçişi korunur, bordo kenar çizgisi mor değildir.
- Ölçü: `govde` kutusunun alanı her binekte aynı; boynuz, alev ve kanat kutunun dışında taşar.
"""
import argparse, json, os
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = json.load(open(os.path.join(KOK, 'data', 'binek-kesim.json'), encoding='utf8'))
TURLER = ['celestial', 'fey', 'fiend']
_ham = {}


def oku(ad):
    if ad not in _ham:
        im = np.asarray(Image.open(os.path.join(KOK, 'assets-ham', 'binek', ad)).convert('RGB')).astype(np.float32)
        k = np.concatenate([im[a, b].reshape(-1, 3) for a in (slice(0, 12), slice(-12, None)) for b in (slice(0, 12), slice(-12, None))])
        _ham[ad] = im, np.median(k, 0)
    return _ham[ad]


def zeminlik(im, K):
    """Pikseldeki zemin payı 0..1."""
    if K[0] > 128:
        return np.clip((np.minimum(im[..., 0], im[..., 2]) - im[..., 1]) / (min(K[0], K[2]) - K[1]), 0, 1)
    return np.clip((im[..., 1] - np.maximum(im[..., 0], im[..., 2])) / (K[1] - max(K[0], K[2])), 0, 1)


def anahtarla(im, K, k):
    """RGB (zemin payı düşülmüş) ve alfa. `k`: hücre birimi (1000 birimde piksel)."""
    m = zeminlik(im, K)
    cek = m > .82
    lab, n = ndi.label(cek)
    boy = ndi.sum(cek, lab, range(1, n + 1))
    cek = np.isin(lab, [i + 1 for i, b in enumerate(boy) if b >= 5 * k * k])
    bant = ndi.distance_transform_edt(~cek) <= max(4, round(5 * k))
    # Çizginin gölgesinde kalmış zemin (kuyrukla sağrı, üzengi arası, geyiğin dalları arası): çizimlerde bu renkten başka bir şey yok
    # (geyiğin çiçekleri krem ve şeftali: hiç değişmez).
    kapali = m > .13
    bant |= ndi.binary_dilation(kapali, iterations=max(1, round(k)))
    a = np.where(bant, 1 - np.clip((m - .03) / .87, 0, 1), 1.)
    a[cek] = 0
    F = np.where((a < 1)[..., None], (im - (1 - a[..., None]) * K) / np.maximum(a[..., None], .08), im)
    F = np.clip(F, 0, 255)
    if K[0] > 128:
        # Kenar bandında kalan macenta: iki kanal birden yeşile iner.
        artik = np.clip(np.minimum(F[..., 0], F[..., 2]) - F[..., 1], 0, None) * bant
        F[..., 0] -= artik
        F[..., 2] -= artik
    else:
        F[..., 1] = np.minimum(F[..., 1], np.maximum(F[..., 0], F[..., 2]))
    # Toz (JPEG): birkaç piksellik soluk parça; kopuk alevler kalır.
    lab, n = ndi.label(a > .12)
    tepe = ndi.sum(a, lab, range(1, n + 1))
    a[np.isin(lab, [i + 1 for i, t in enumerate(tepe) if t < 9 * k * k])] = 0
    return F, a, m


def onalti(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def rampa(L, renk, koyu, acik):
    """Parlaklık (0..1) → renk: siyah, ana (`koyu`), açık (`acik`), en açık (1)."""
    ana, ack, enk = (onalti(x) for x in renk)
    d = [0, koyu, acik, 1]
    return np.stack([np.interp(L, d, [0, ana[i], ack[i], enk[i]]) for i in range(3)], -1)


def ayak_maskesi(F, m, r, k, macenta_leylak):
    """Dört ayak kanadı: çokgen içindeki açık renkli, bacaktan ayrı parçalar."""
    h, w = m.shape
    mx = F.max(-1)
    s = (mx - F.min(-1)) / np.maximum(mx, 1)
    out = np.zeros((h, w), bool)
    for p in r['ayak']:
        c = np.zeros((h, w), bool)
        for dx, dy in ((0, 0), (-11, 0), (-9, 9), (-3, 9), (-6, -6), (-10, -4)):
            t = Image.new('L', (w, h))
            ImageDraw.Draw(t).polygon([((x + dx) * k, (y + dy) * k) for x, y in p], fill=255)
            c |= np.asarray(t) > 0
        krem = F[..., 2] < F[..., 1] - (7 if macenta_leylak else 30)
        t = c & (m < .8) & (mx > 95) & (s < .34) & ~krem
        t = ndi.binary_closing(t, iterations=max(2, round(3 * k))) & c & (m < .8)
        lab, n = ndi.label(t)
        if n:
            b = ndi.sum(t, lab, range(1, n + 1))
            t = np.isin(lab, [i + 1 for i, x in enumerate(b) if x > .1 * max(b)])
        out |= ndi.binary_fill_holes(t)
    return out


def boya_kanat(F, maske, renk, k):
    y = np.clip(ndi.gaussian_filter(ndi.binary_dilation(maske, iterations=max(1, round(k))).astype(np.float32), .9 * k), 0, 1)[..., None]
    L = (F @ np.array([.3, .59, .11], np.float32)) / 255
    return F * (1 - y) + rampa(np.clip(L * 1.02, 0, 1), renk, .5, .8) * y


def boya_alev(F, renk):
    """Mor pikseller: yeşili en düşük, mavisi kırmızısından az olmayan. Bordo, boynuz ve gri çelik dışarıda kalır."""
    R, G, B = F[..., 0], F[..., 1], F[..., 2]
    mor = np.clip(np.minimum(R, B) - G, 0, None)
    # Payın eşiği parlaklığa göre: göz çukurunun koyu mor halkası da döner, soğuk gri çelik ve siyah gövde dönmez.
    oran = mor / np.maximum(F.max(-1), 1)
    y = (np.clip((oran - .07) / .08, 0, 1) * np.clip((mor - 3) / 3, 0, 1) * np.clip((B - R * .92) / np.maximum(.08 * R, 2), 0, 1))[..., None]
    L = np.clip((.35 * R + .3 * G + .35 * B) / 255, 0, 1)
    # Doygunluk çizimdeki kadar: yalnız ışık vuran toynak hafif, alev tam renkli.
    d = np.clip(mor / np.maximum(F.max(-1), 1) / .42, 0, 1)[..., None]
    return F * (1 - y) + (L[..., None] * 255 * (1 - d) + rampa(L, renk, .42, .7) * d) * y


def r4(x):
    return round(float(x), 4)


def kucult(F, a, olcek):
    """Alfayla çarpılmış küçültme (kenarda renk karışmaz)."""
    h, w = a.shape
    boy = (max(1, round(w * olcek)), max(1, round(h * olcek)))
    al = lambda x: np.asarray(Image.fromarray(x.astype(np.float32), 'F').resize(boy, Image.LANCZOS))
    A = np.clip(al(a), 0, 1)
    P = np.stack([al(F[..., i] * a) for i in range(3)], -1)
    C = np.clip(P / np.maximum(A[..., None], 1e-3), 0, 255)
    return Image.fromarray(np.dstack([C, A * 255]).round().astype(np.uint8), 'RGBA')


def yaz(im, ad):
    kl = os.path.join(KOK, 'public', 'binek')
    os.makedirs(os.path.join(kl, 'kucuk'), exist_ok=True)
    q = V['cikti']['kalite']
    im.save(os.path.join(kl, ad + '.webp'), quality=q, method=6, alpha_quality=100)
    n = V['cikti']['kucuk']
    if not ad.startswith('isik-'):
        kc = im.copy()
        kc.thumbnail((n, n), Image.LANCZOS)
        # Rozet kare çerçevede: kare tuval, figür ortada.
        t = Image.new('RGBA', (n, n))
        t.paste(kc, ((n - kc.width) // 2, (n - kc.height) // 2))
        t.save(os.path.join(kl, 'kucuk', ad + '.webp'), quality=q, method=6, alpha_quality=100)


def binek(ad):
    r = V['binekler'][ad]
    ham, K = oku(r['dosya'])
    x0, y0, x1, y1 = r['hucre']
    im = ham[y0:y1, x0:x1]
    kx, ky = im.shape[1] / 1000, im.shape[0] / 1000
    F, a, m = anahtarla(im, K, kx)
    gx0, gy0, gx1, gy1 = (v * q for v, q in zip(r['govde'], (kx, ky, kx, ky)))
    gw, gh = gx1 - gx0, gy1 - gy0
    ys, xs = np.where(a > .04)
    sol, ust, sag, alt = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    olcek = V['cikti']['govde'] / (gw * gh) ** .5
    if 'ayak' in r:
        mk = ayak_maskesi(F, m, r, kx, r['dosya'] == 'binek-1.jpg')
        cesit = [(f'{ad}-{t}', boya_kanat(F, mk, V['kanatRengi'][t], kx)) for t in TURLER]
    elif r.get('alev'):
        cesit = [(f'{ad}-{t}', F if V['alevRengi'][t] is None else boya_alev(F, V['alevRengi'][t])) for t in TURLER]
    else:
        cesit = [(ad, F)]
    out = [(n, kucult(f[ust:alt, sol:sag], a[ust:alt, sol:sag], olcek)) for n, f in cesit]
    for n, g in out:
        yaz(g, n)
    w, h = sag - sol, alt - ust
    # Çizim: gövde kutusu jeton kutusunun `olcek` katı (alanca); görselin geri kalanı taşar. Alt kenar toynak çizgisi.
    c = V['cikti']['olcek']
    fig = {'kutu': [r4((gx0 - sol) / w), r4((gy0 - ust) / h), r4((gx1 - sol) / w), r4((gy1 - ust) / h)],
           'en': round(c * (gw / gh) ** .5, 4), 'boy': round(c * (gh / gw) ** .5, 4)}
    if 'sirt' in r:
        fig['sirt'] = [r4((r['sirt'][0] * kx - sol) / w), r4((r['sirt'][1] * ky - ust) / h)]
    return fig, out


def isik():
    r = V['isik']
    ham, K = oku(r['dosya'])
    F, a, _ = anahtarla(ham, K, ham.shape[1] / 1000)
    ys, xs = np.where(a > .04)
    pay = 60
    sol, ust, sag, alt = max(0, xs.min() - pay), max(0, ys.min() - pay), xs.max() + pay, ys.max() + pay
    F, a = F[ust:alt, sol:sag], a[ust:alt, sol:sag]
    L = np.clip((F @ np.array([.3, .59, .11], np.float32)) / 255, 0, 1)
    # Işık: tüy çizgileri siyah değil rengin koyu tonunda, tüyler en açık tonda; silikken de açık ve koyu zeminde okunur.
    L = np.clip(.42 + .66 * L, 0, 1)
    for t in TURLER:
        renk = V['kanatRengi'][t]
        # Hafif parıltı görselin içinde: kanadın bulanık rengi arkada (çalışma anında filtre yok).
        hale = ndi.gaussian_filter(a, 22) * .8
        A = a + hale * (1 - a)
        C = (rampa(L, renk, .45, .75) * a[..., None] + onalti(renk[1]) * (hale * (1 - a))[..., None]) / np.maximum(A[..., None], 1e-3)
        yaz(kucult(C, A, r['boy'] / a.shape[0]), f'isik-{t}')
    k = ham.shape[1] / 1000
    return {'oran': round(a.shape[1] / a.shape[0], 4), 'kok': [r4((r['kok'][0] * k - sol) / a.shape[1]), r4((r['kok'][1] * k - ust) / a.shape[0])]}


def tek(ad):
    return (isik(), []) if ad == 'isik' else binek(ad)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--yalniz')
    p.add_argument('--kontrol')
    o = p.parse_args()
    cikti = os.path.join(KOK, 'data', 'binek-figur.json')
    eski = json.load(open(cikti, encoding='utf8')) if os.path.exists(cikti) else {'figur': {}}
    sec = o.yalniz.split(',') if o.yalniz else [*V['binekler'], 'isik']
    hepsi = []
    with Pool(min(4, os.cpu_count() or 1)) as havuz:
        sonuc = havuz.map(tek, sec, chunksize=1)
    for ad, (olcu, g) in zip(sec, sonuc):
        if ad == 'isik':
            eski['isik'] = olcu
            continue
        eski['figur'][ad] = olcu
        hepsi += g
        print(ad, g[0][1].size, eski['figur'][ad])
    fig = {k: eski['figur'][k] for k in V['binekler'] if k in eski['figur']}
    satir = ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in fig.items())
    with open(cikti, 'w', encoding='utf8') as f:
        f.write('{\n  "not": "Üretilir: python -X utf8 scripts/binek-kesim.py (elle düzenleme). Binek çizimi: `kutu` gövde kutusu (görsel oranı), `en`/`boy` gövdenin jeton kutusundaki ölçüsü, `sirt` uçuş ışığının kökü; `isik` ışık görselinin oranı ve kökü.",\n'
                f'  "isik": {json.dumps(eski.get("isik"))},\n  "figur": {{\n{satir}\n  }}\n}}\n')
    if o.kontrol:
        n = 6
        S = Image.new('RGB', (n * 470, -(-len(hepsi) // n) * 520), (70, 92, 70))
        for i, (_, g) in enumerate(hepsi):
            S.paste(g, ((i % n) * 470 + 10, (i // n) * 520 + 510 - g.height), g)
        S.save(o.kontrol)
