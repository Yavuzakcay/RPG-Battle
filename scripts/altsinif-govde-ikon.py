"""
Görev ALTSINIF-GOVDE-IKON: alt sınıf gövde (zırh/cüppe) ikonlarının L6/L7 kesimi; Görev GOVDE-IKON-GENEL: sınıfın genel
gövde ikonları L1–L7 (sayfada `genel: true`, düzen `genel`: üst satır L1–L4, alt satır L5–L7; ham sayfa `--kaynak`'ın üst
klasöründe `govde-<sınıf>.jpg`). L1–L7 karakter seviyesi değil, gövde eşyasının evresi.

Kaynak: ham sayfalar `assets-ham/esya/alt-sinif-zirh/` (depo dışı; --kaynak ile başka klasör). Düz zemin (yeşil, Wizard Harita
sayfasında pembe) köşelerden ölçülür. Sayfa düzeni ve sahiplik `data/silah-govde-ikon-esleme.json` `govde.sayfalar`'da (elle);
ödünç ikonlar `govde.odunc`. Çıktı:
  public/esya/govde/govde-<sınıf>-<altsınıf>-l6|l7.webp (256 px, şeffaf) + public/esya/govde/kucuk/ (96 px)
  public/esya/govde/govde-<sınıf>-l1..l7.webp (genel; aynı klasör ve küçük kopya)
  data/govde-ikon.json (üretilir: `ikonlar` sınıf → alt sınıf → {l6, l7}; `genel` sınıf → {l1..l7}; oyun bunu okur)
  harita/belgeler/ALTSINIF-GOVDE-IKON.md (rapor: sayılar, yeşil kalıntı ölçümü, eşlenmeyen kimlikler)
Kesim: zemin uzaklığından yumuşak alfa (t0..t1), kenarda zemin rengi geri çıkarılır (decontam) + kenar bandında renk taşması
bastırılır (despill; sayfada `despill: "tum"` bütün ikonda), bileşenler küçültülmüş maskede kapamayla birleşir (sayfa `kapama`),
satırlara gruplanır, düzene göre seçilir. Kırpma payı 4 px, kenar yumuşatma ≤ 1 px.

Kullanım: python -X utf8 scripts/altsinif-govde-ikon.py [--kaynak <klasör>] [--sayfa a,b] [--kontrol <png>] [--kuru]
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ESLEME = os.path.join(ROOT, 'data', 'silah-govde-ikon-esleme.json')
URETILEN = os.path.join(ROOT, 'data', 'govde-ikon.json')
RAPOR = os.path.join(ROOT, 'harita', 'belgeler', 'ALTSINIF-GOVDE-IKON.md')
OUT = os.path.join(ROOT, 'public', 'esya', 'govde')
OUTK = os.path.join(OUT, 'kucuk')
VARSAYILAN_KAYNAK = os.path.normpath(os.path.join(ROOT, '..', 'RPG-Battle', 'assets-ham', 'esya', 'alt-sinif-zirh'))

BUYUK, KUCUK, PAY = 256, 96, 4
OLCEK = 4  # bileşen bulma küçültmesi
GENEL = ''  # genel sayfanın sahibi (alt sınıf yok)


def zemin_rengi(a):
    h, w, _ = a.shape
    k = 24
    parca = np.concatenate([a[:k, :k].reshape(-1, 3), a[:k, -k:].reshape(-1, 3), a[-k:, :k].reshape(-1, 3), a[-k:, -k:].reshape(-1, 3)])
    return np.median(parca, axis=0)


def alfa_hesapla(a, bg, t0, t1):
    d = np.sqrt(((a - bg) ** 2).sum(axis=2))
    al = np.clip((d - t0) / (t1 - t0), 0, 1)
    k = 6  # sayfa kenarındaki açık çizgi (bazı sayfalarda 2–3 px) ikon sayılmaz
    al[:k] = 0; al[-k:] = 0; al[:, :k] = 0; al[:, -k:] = 0
    return al


def bilesenler(alfa, kapama, ayri, birlestir=0):
    """Küçültülmüş maskede kapama + bileşen; büyükler ikon, küçükler yakın ikona (≤ `ayri` px) bağlanır, gerisi atılır."""
    h, w = alfa.shape
    hs, ws = h // OLCEK, w // OLCEK
    m = alfa[: hs * OLCEK, : ws * OLCEK].reshape(hs, OLCEK, ws, OLCEK).max(axis=(1, 3)) > 0.5
    if kapama > 0:
        yy, xx = np.mgrid[-kapama:kapama + 1, -kapama:kapama + 1]
        disk = xx * xx + yy * yy <= kapama * kapama
        m = ndi.binary_closing(np.pad(m, kapama + 1), structure=disk)[kapama + 1:-kapama - 1, kapama + 1:-kapama - 1]
    m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(m)
    if n == 0:
        return []
    alan = ndi.sum(m, lab, range(1, n + 1))
    buyuk = [i + 1 for i in range(n) if alan[i] >= 0.15 * alan.max()]
    ilk_buyuk = set(buyuk)
    if birlestir > 0 and len(buyuk) > 1:
        # kutuları birbirine `birlestir` px'ten yakın büyük parçalar tek ikon (ör. ayrı gövde + etek)
        kutu = {b: sl for b, sl in zip(range(1, n + 1), ndi.find_objects(lab)) if b in buyuk}
        ata = {b: b for b in buyuk}
        def kok(b):
            while ata[b] != b:
                b = ata[b]
            return b
        for i, b in enumerate(buyuk):
            for c in buyuk[i + 1:]:
                sb, sc = kutu[b], kutu[c]
                dy = max(0, max(sb[0].start, sc[0].start) - min(sb[0].stop, sc[0].stop))
                dx = max(0, max(sb[1].start, sc[1].start) - min(sb[1].stop, sc[1].stop))
                if max(dx, dy) * OLCEK <= birlestir:
                    ata[kok(c)] = kok(b)
        for b in buyuk:
            if kok(b) != b:
                lab[lab == b] = kok(b)
        buyuk = [b for b in buyuk if kok(b) == b]
    kucuk = [i + 1 for i in range(n) if i + 1 not in ilk_buyuk]
    # küçükleri en yakın büyüğe bağla (uzaklık dönüşümüyle)
    sonuc = {b: lab == b for b in buyuk}
    if kucuk:
        # her küçük bileşenin her büyüğe en kısa uzaklığı (vektörel); yakın olana bağlanır
        uz = np.stack([ndi.minimum(ndi.distance_transform_edt(~sonuc[b]), lab, kucuk) for b in buyuk])
        hedef = uz.argmin(axis=0)
        esleme = np.zeros(n + 1, np.int32)
        kutular = ndi.find_objects(lab)
        for j, k in enumerate(kucuk):
            b = buyuk[hedef[j]]
            if kutular[k - 1][0].start >= kutular[b - 1][0].stop:
                continue  # büyüğün tamamen altında kalan küçük parça (sayfa rakamı) atılır
            if uz[hedef[j], j] * OLCEK <= ayri:
                esleme[k] = buyuk[hedef[j]]
        bagli = esleme[lab]
        for b in buyuk:
            sonuc[b] = sonuc[b] | (bagli == b)
    out = []
    for b, km in sonuc.items():
        ys, xs = np.nonzero(km)
        out.append({'maske': km, 'x0': xs.min() * OLCEK, 'x1': (xs.max() + 1) * OLCEK, 'y0': ys.min() * OLCEK, 'y1': (ys.max() + 1) * OLCEK})
    return out


def satirlara(ikonlar):
    """Merkez y'ye göre satırlara grupla (boşluk > ortanca yüksekliğin yarısı), satır içinde x'e göre sırala."""
    if not ikonlar:
        return []
    for i in ikonlar:
        i['cy'] = (i['y0'] + i['y1']) / 2
        i['cx'] = (i['x0'] + i['x1']) / 2
    yuk = np.median([i['y1'] - i['y0'] for i in ikonlar])
    s = sorted(ikonlar, key=lambda i: i['cy'])
    satir = [[s[0]]]
    for i in s[1:]:
        if i['cy'] - np.mean([j['cy'] for j in satir[-1]]) > yuk * 0.5:
            satir.append([i])
        else:
            satir[-1].append(i)
    return [sorted(r, key=lambda i: i['cx']) for r in satir]


def dikis(km, hedef, bant):
    """km (küçük ölçek) içinde hedef x'e yakın, maskeyi en az kesen yukarıdan aşağı dikiş; her satır için sınır x'i."""
    h, w = km.shape
    x0, x1 = max(1, int(hedef - bant)), min(w - 1, int(hedef + bant))
    xs = np.arange(x0, x1)
    cost = km[:, x0:x1].astype(float) * 10 + np.abs(xs - hedef)[None, :] * 0.01
    acc = cost.copy()
    geri = np.zeros(acc.shape, np.int8)
    for y in range(1, h):
        on = acc[y - 1]
        sol = np.r_[np.inf, on[:-1]]
        sag = np.r_[on[1:], np.inf]
        st = np.stack([sol, on, sag])
        g = st.argmin(axis=0)
        acc[y] += st[g, np.arange(len(on))]
        geri[y] = g - 1
    x = int(acc[-1].argmin())
    yol = np.zeros(h, int)
    for y in range(h - 1, -1, -1):
        yol[y] = x + x0
        x = min(max(x + int(geri[y, x]), 0), len(xs) - 1)
    return yol


def bol(satir, merkezler):
    """Satırdaki birleşik ikonları, beklenen sütun merkezlerine göre dikişle ayırır."""
    if len(merkezler) < 2:
        return satir
    aralik = np.median(np.diff(merkezler))
    out = []
    for ik in satir:
        icerde = [c for c in merkezler if ik['x0'] - aralik * 0.25 <= c <= ik['x1'] + aralik * 0.25]
        if len(icerde) < 2:
            out.append(ik)
            continue
        km = ik['maske']
        h, w = km.shape
        izin_sol = np.ones_like(km)
        parcalar = []
        for a, b in zip(icerde, icerde[1:]):
            yol = dikis(km, (a + b) / 2 / OLCEK, aralik * 0.3 / OLCEK)
            sol = np.arange(w)[None, :] < yol[:, None]
            parcalar.append(izin_sol & sol)
            izin_sol = izin_sol & ~sol
        parcalar.append(izin_sol)
        for iz in parcalar:
            pm = km & iz
            ys, xs = np.nonzero(pm)
            if len(ys) == 0:
                continue
            out.append({'maske': pm, 'izin': iz, 'x0': xs.min() * OLCEK, 'x1': (xs.max() + 1) * OLCEK, 'y0': ys.min() * OLCEK, 'y1': (ys.max() + 1) * OLCEK,
                        'cx': (xs.min() + xs.max() + 1) / 2 * OLCEK, 'cy': (ys.min() + ys.max() + 1) / 2 * OLCEK})
    return sorted(out, key=lambda i: i['cx'])


def ayir(satir):
    """En dolu satırın sütun merkezleriyle eksik satırlardaki birleşik ikonları ayırır."""
    if not satir:
        return satir
    en = max(satir, key=len)
    merkez = [i['cx'] for i in en]
    return [bol(r, merkez) if len(r) < len(en) else r for r in satir]


def secimler(sayfa, satir):
    """Düzene göre (sahip, seviye, ikon) listesi."""
    d = sayfa['duzen']
    og = sayfa.get('ogeler', [])
    out = []
    hata = []
    if d == 'std':
        if len(satir) < 2:
            return [], [f"std düzen 2 satır bekler, {len(satir)} bulundu"]
        for sv, r in (('l6', satir[0]), ('l7', satir[1])):
            if len(r) < len([o for o in og]):
                hata.append(f"{sv} satırında {len(r)} ikon, {len(og)} sütun bekleniyordu")
            for k, o in enumerate(og):
                if o and k < len(r):
                    out.append((o, sv, r[k]))
    elif d in ('567', '47'):
        r = max(satir, key=len) if d == '47' else satir[-1]
        tum = [i for rr in satir for i in rr]
        tum.sort(key=lambda i: i['cx'])
        bek = 3 if d == '567' else 4
        if len(tum) != bek:
            hata.append(f"{d} düzen {bek} ikon bekler, {len(tum)} bulundu")
        if len(tum) >= bek:
            out += [(og[0], 'l6', tum[bek - 2]), (og[0], 'l7', tum[bek - 1])]
    elif d == 'dikey2':
        tum = sorted([i for rr in satir for i in rr], key=lambda i: i['cy'])
        if len(tum) != 2:
            hata.append(f"dikey2 düzen 2 ikon bekler, {len(tum)} bulundu")
        if len(tum) >= 2:
            out += [(og[0], 'l6', tum[0]), (og[0], 'l7', tum[-1])]
    elif d == 'genel':
        if [len(x) for x in satir] != [4, 3]:
            hata.append(f"genel düzen satırları [4, 3] bekler, {[len(x) for x in satir]} bulundu")
        if len(satir) >= 2:
            for k, ik in enumerate(satir[0][:4] + satir[1][:3]):
                out.append((GENEL, f"l{k + 1}", ik))
    elif d == 'alt-orta-sag':
        if len(satir) < 2 or len(satir[-1]) != 3:
            hata.append(f"alt satırda 3 ikon bekleniyordu: satırlar {[len(r) for r in satir]}")
        if satir and len(satir[-1]) >= 3:
            r = satir[-1]
            out += [(og[0], 'l6', r[1]), (og[0], 'l7', r[2])]
    else:
        hata.append(f"bilinmeyen düzen {d}")
    return out, hata


def kes(a, bg, alfa, ikon, despill, t1):
    """İkonu kırp: alfa (bileşen bölgesi), decontam, despill; kare tuval, pay 4 px, 256 ve 96 px."""
    h, w = alfa.shape
    # bileşen bölgesi küçük ölçekte 2 hücre genişletilir (tam ölçekte ≈ 8 px), yalnız kutusunda büyütülür
    km = ndi.binary_dilation(ikon['maske'], iterations=2)
    if ikon.get('izin') is not None:
        km &= ikon['izin']  # dikişle ayrılmış komşunun tarafına taşma
    ys, xs = np.nonzero(km)
    by0, by1, bx0, bx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    bolge = np.kron(km[by0:by1, bx0:bx1], np.ones((OLCEK, OLCEK), bool))
    Y0, X0 = by0 * OLCEK, bx0 * OLCEK
    Y1, X1 = min(h, Y0 + bolge.shape[0]), min(w, X0 + bolge.shape[1])
    al = np.where(bolge[: Y1 - Y0, : X1 - X0], alfa[Y0:Y1, X0:X1], 0.0)
    ys, xs = np.nonzero(al > 0.02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgb = a[Y0 + y0:Y0 + y1, X0 + x0:X0 + x1].copy()
    al = al[y0:y1, x0:x1]
    # decontam: gözlenen = a·ön + (1−a)·zemin
    yari = (al > 0) & (al < 1)
    aa = np.maximum(al, 1e-3)[..., None]
    on = (rgb - (1 - aa) * bg) / aa
    rgb = np.where(yari[..., None], np.clip(on, 0, 255), rgb)
    # despill: zemin kromasının baskın kanal(lar)ını kenar bandında (ya da bütün ikonda) sınırla
    seffaf = al < 0.5
    band = ndi.binary_dilation(seffaf, iterations=4) & ~seffaf if despill != 'tum' else ~seffaf
    rgb = despill_uygula(rgb, bg, band)
    # tek piksellik saçağı kes: 1 px aşındırılmış alfa ile yumuşak kenar (≤ 1 px)
    sert = ndi.binary_erosion(al > 0.5, iterations=1)
    al = np.maximum(np.minimum(al, ndi.gaussian_filter(sert.astype(float), 0.6) * 1.0), 0)
    al[al < 0.04] = 0
    rgba = np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    kenar = max(im.width, im.height)
    hedef = BUYUK - 2 * PAY
    sc = hedef / kenar
    nw, nh = max(1, round(im.width * sc)), max(1, round(im.height * sc))
    pre = premul(im)
    kucult = pre.resize((nw, nh), Image.LANCZOS)
    tuval = Image.new('RGBA', (BUYUK, BUYUK), (0, 0, 0, 0))
    tuval.paste(unpremul(kucult), ((BUYUK - nw) // 2, (BUYUK - nh) // 2))
    tuval = kenar_despill(temizle(tuval), bg)
    kucuk = unpremul(premul(tuval).resize((KUCUK, KUCUK), Image.LANCZOS))
    return tuval, kenar_despill(temizle(kucuk), bg)


def kenar_despill(im, bg):
    """Küçültmeden sonra yarı saydam kenar piksellerinde zemin kromasını bastırır (Lanczos halkası ve düşük alfa rengi)."""
    a = np.asarray(im).astype(np.float32)
    yari = (a[..., 3] > 0) & (a[..., 3] < 250)
    rgb = despill_uygula(a[..., :3], bg, yari)
    a[..., :3] = rgb
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def despill_uygula(rgb, bg, band):
    c = bg - bg.mean()
    out = rgb.copy()
    if c[1] > 60 and c[0] < 0 and c[2] < 0:  # yeşil: G ≤ max(R, B)
        lim = np.maximum(rgb[..., 0], rgb[..., 2])
        out[..., 1] = np.where(band, np.minimum(rgb[..., 1], lim), rgb[..., 1])
    elif c[0] > 40 and c[1] < -40:  # pembe/macenta: R ve B, G'ye ve birbirine göre fazlaysa kısılır
        g = rgb[..., 1]
        lim_r = g + (rgb[..., 0] - g) * 0.35
        lim_b = g + (rgb[..., 2] - g) * 0.35
        pembe = (rgb[..., 0] - g > 40) & (rgb[..., 2] - g > 15)
        m = band & pembe
        out[..., 0] = np.where(m, np.minimum(rgb[..., 0], lim_r), rgb[..., 0])
        out[..., 2] = np.where(m, np.minimum(rgb[..., 2], lim_b), rgb[..., 2])
    return out


def premul(im):
    a = np.asarray(im).astype(np.float32)
    a[..., :3] *= a[..., 3:4] / 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def unpremul(im):
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3:4]
    a[..., :3] = np.where(al > 0, np.clip(a[..., :3] * 255 / np.maximum(al, 1), 0, 255), 0)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def temizle(im):
    a = np.asarray(im).copy()
    a[a[..., 3] < 8] = 0
    return Image.fromarray(a, 'RGBA')


def kalinti(im, bg):
    """Yeşil (pembe) kalıntı: opak kenar bandında (2 px) zemin kromasına çalan piksel sayısı + bütün ikonda güçlü zemin rengi."""
    a = np.asarray(im).astype(int)
    al = a[..., 3] > 0
    # yalnız yarı saydam kenar: opak yeşil süs (Harita cüppesinin şeridi gibi) kalıntı sayılmaz
    kenar = al & ~ndi.binary_erosion(al, iterations=2) & (a[..., 3] < 250)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    c = bg - bg.mean()
    if c[1] > 60:
        yesil = (g > np.maximum(r, b) + 30)
        guclu = (g > np.maximum(r, b) + 90) & (g > 180)
    else:
        yesil = (r - g > 70) & (b - g > 30) & (abs(r - 255) < 40)
        guclu = (r - g > 120) & (b - g > 50)
    return int((yesil & kenar).sum()), int((guclu & al).sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--kaynak', default=VARSAYILAN_KAYNAK)
    ap.add_argument('--sayfa')
    ap.add_argument('--kontrol')
    ap.add_argument('--kuru', action='store_true')
    arg = ap.parse_args()
    es = json.load(open(ESLEME, encoding='utf8'))['govde']
    yalniz = set(arg.sayfa.split(',')) if arg.sayfa else None
    os.makedirs(OUTK, exist_ok=True)
    yazilan = {}  # (sınıf, altsınıf) → {l6, l7}
    ekler = set()  # alt sınıf olmayan sahipler (Kanarya yoldaşı)
    olcum = []
    hatalar = []
    kontrol = []
    gorseller = {}
    for s in es['sayfalar']:
        ad = s['dosya']
        if yalniz and ad.replace('.jpg', '') not in yalniz and ad not in yalniz:
            continue
        yol = os.path.join(os.path.dirname(os.path.normpath(arg.kaynak)) if s.get('genel') else arg.kaynak, ad)
        if not os.path.exists(yol):
            hatalar.append(f"{ad}: dosya yok")
            continue
        a = np.asarray(Image.open(yol).convert('RGB')).astype(np.float32)
        bg = zemin_rengi(a)
        t0, t1 = s.get('t0', 50), s.get('t1', 130)
        alfa = alfa_hesapla(a, bg, t0, t1)
        ikonlar = bilesenler(alfa, s.get('kapama', 2), s.get('ayri', 60), s.get('birlestir', 0))
        satir = satirlara(ikonlar)
        if s['duzen'] != 'genel':  # genel sayfada alt satır (3) üst satırın 4 sütununa bölünmez
            satir = ayir(satir)
        sec, h = secimler(s, satir)
        for x in h:
            hatalar.append(f"{ad}: {x}")
        for sahip, sv, ikon in sec:
            buyuk, kucuk = kes(a, bg, alfa, ikon, s.get('despill', 'kenar'), t1)
            gorseller[(ad, ikon['x0'], ikon['y0'])] = (buyuk, kucuk)
            # UC-ALT-GORSEL: 'sınıf/altsınıf' sahibi sayfanın sınıfını ezer (bir sayfada iki sınıf)
            sinif, alt = sahip.split('/') if '/' in sahip else (s['sinif'], sahip)
            adlar = [(sinif, alt, sv)]
            for o in es.get('odunc', []):
                if o['sayfa'] == ad and o['kaynakSutun'] == alt and o['kaynakSeviye'] == sv:
                    for hs in o['seviyeler']:
                        adlar.append((o['sinif'], o['alt'], hs))
            for (sn, al, hs) in adlar:
                if al.startswith('_'):
                    continue  # bağlanmayan sütun (yalnız ölçülür)
                dosya = f"govde-{sn}-{hs}.webp" if al == GENEL else f"govde-{sn}-{al}-{hs}.webp"
                if not arg.kuru:
                    buyuk.save(os.path.join(OUT, dosya), 'WEBP', quality=90, alpha_quality=100, method=4)
                    kucuk.save(os.path.join(OUTK, dosya), 'WEBP', quality=90, alpha_quality=100, method=4)
                yazilan.setdefault((sn, al), {})[hs] = f"esya/govde/{dosya}"
                if s.get('ek'):
                    ekler.add((sn, al))
                kk, gg = kalinti(buyuk, bg)
                olcum.append({'dosya': dosya, 'sayfa': ad, 'kenar': kk, 'ic': gg})
                kontrol.append((dosya, buyuk))
        print(f"{ad}: satırlar {[len(r) for r in satir]}, seçilen {len(sec)}")
    # üretilen veri (yalnız tam çalıştırmada bütünüyle yazılır)
    if not arg.kuru and not yalniz:
        ikon, ek, genel = {}, {}, {}
        for (sn, al), v in sorted(yazilan.items()):
            if al == GENEL:
                genel[sn] = {f"l{n}": v.get(f"l{n}") for n in range(1, 8)}
                continue
            (ek if (sn, al) in ekler else ikon).setdefault(sn, {})[al] = {'l6': v.get('l6'), 'l7': v.get('l7')}
        cikti = {
            'note': 'ÜRETİLİR: python -X utf8 scripts/altsinif-govde-ikon.py (elle düzenlenmez). Görev ALTSINIF-GOVDE-IKON: alt sınıf gövde (zırh/cüppe) ikonlarının L6/L7 dosyaları; kaynak ve düzen data/silah-govde-ikon-esleme.json `govde`. L1–L7 karakter seviyesi değil, gövde eşyasının evresi. `ikonlar` içinde olmayan alt sınıf L6/L7 için `genel` içindeki sınıf ikonunu kullanır (Görev GOVDE-IKON-GENEL).',
            'ikonlar': ikon,
            'genel': genel,
            'ekler': ek,
        }
        with open(URETILEN, 'w', encoding='utf8') as f:
            json.dump(cikti, f, ensure_ascii=False, indent=1)
            f.write('\n')
        rapor(es, {k: v for k, v in yazilan.items() if k not in ekler and k[1] != GENEL}, olcum, hatalar,
              sorted(sn for (sn, al) in yazilan if al == GENEL))
    if arg.kontrol:
        kontrol_gorseli(kontrol, arg.kontrol)
    print(f"{len(olcum)} ikon, {sum(1 for k in yazilan if k[1] != GENEL)} alt sınıf, {sum(1 for k in yazilan if k[1] == GENEL)} genel sınıf; hata {len(hatalar)}")
    for x in hatalar:
        print('  HATA', x)
    kotu = [o for o in olcum if o['kenar'] > 40 or o['ic'] > 30]
    for o in kotu:
        print(f"  kalıntı: {o['dosya']} kenar {o['kenar']} iç {o['ic']}")
    return 1 if hatalar else 0


def rapor(es, yazilan, olcum, hatalar, genel):
    sat = ['# Gövde ikonları (genel L1–L7, alt sınıf L6/L7)', '',
           'Üretilir: `python -X utf8 scripts/altsinif-govde-ikon.py` (Görev ALTSINIF-GOVDE-IKON, GOVDE-IKON-GENEL). Kaynak düzeni `data/silah-govde-ikon-esleme.json` `govde`, çıktı `public/esya/govde/` (+ `kucuk/`), oyun verisi `data/govde-ikon.json`. L1–L7 gövde eşyasının evresi (karakter seviyesi değil).', '',
           f"- Kesilen dosya: {len(olcum)} (256 px) + {len(olcum)} (96 px)",
           f"- Genel ikonlu sınıf: {len(genel)} × 7 (L1–L7; {', '.join(genel)})",
           f"- Eşlenen alt sınıf: {len(yazilan)} (ödünç: Uzay Bükme ve Simya, tek kıyafet L6 = L7; ayrıca Kanarya yoldaşı `ekler`'de)",
           f"- Kesim hatası: {len(hatalar)}", '']
    if hatalar:
        sat += ['## Kesim hataları', ''] + [f"- {h}" for h in hatalar] + ['']
    sat += ['## Yeşil (pembe) kalıntı ölçümü', '',
            '`kenar`: kenarın 2 px bandındaki yarı saydam piksellerden zemin kromasına çalanlar; `iç`: ikonun herhangi bir yerinde güçlü zemin rengi. Eşik: kenar > 40 ya da iç > 30.', '',
            '| Dosya | Sayfa | Kenar | İç |', '|---|---|---:|---:|']
    for o in sorted(olcum, key=lambda o: -(o['kenar'] + o['ic'])):
        if o['kenar'] > 40 or o['ic'] > 30:
            sat.append(f"| {o['dosya']} | {o['sayfa']} | {o['kenar']} | {o['ic']} |")
    if not any(o['kenar'] > 40 or o['ic'] > 30 for o in olcum):
        sat.append('| (eşik üstü ikon yok) | | | |')
    sat += ['', f"Eşik altında kalan: {sum(1 for o in olcum if o['kenar'] <= 40 and o['ic'] <= 30)} / {len(olcum)}", '']
    sat += ['## Genel ikonda kalan alt sınıflar (L6/L7 yedeği sınıfın genel ikonu)', '']
    for x in es.get('genelIkon', []):
        sat.append(f"- `{x['sinif']}/{x['alt']}` ({x['ad']}): {x['neden']}")
    sat += ['', '## Kesilip bağlanmayan sütunlar', '']
    for x in es.get('baglanmayan', []):
        sat.append(f"- {x['sayfa']} sütun {x['sutun']} ({x['ad']}): {x['neden']}")
    sat.append('')
    with open(RAPOR, 'w', encoding='utf8') as f:
        f.write('\n'.join(sat))


def kontrol_gorseli(kontrol, yol):
    n = len(kontrol)
    kol = 12
    sat = (n + kol - 1) // kol
    hucre = 160
    tuval = Image.new('RGBA', (kol * hucre, sat * hucre), (40, 40, 48, 255))
    for i, (_, im) in enumerate(kontrol):
        x, y = (i % kol) * hucre, (i // kol) * hucre
        # dama zemini (saydamlık görünsün)
        d = Image.new('RGBA', (hucre, hucre), (70, 70, 80, 255))
        tuval.paste(d, (x, y))
        k = im.resize((hucre - 8, hucre - 8), Image.LANCZOS)
        tuval.alpha_composite(k, (x + 4, y + 4))
    tuval.convert('RGB').save(yol)


if __name__ == '__main__':
    sys.exit(main())
