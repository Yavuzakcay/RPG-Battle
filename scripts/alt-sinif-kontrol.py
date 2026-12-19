"""
Alt sınıf kontrol sayfaları (yalnız belge; oyun okumaz).

Sınıf başına bir JPG: harita/belgeler/ALT-SINIF-KONTROL/<sınıf>.jpg. Her satır bir alt sınıf: ad | jeton (Human erkek,
`data/<sınıf>-jeton.json` hücresi) | zırh L7 | yadigâr evre 3 | Serüven yoldaşı | çağrı yaratığı. Eksik hücreye "yok".
  - Yoldaş: ../RPG-Battle/assets-ham/seruven-yoldaslar/ görselleri, eşleme harita/belgeler/ALT-SINIF-KONTROL/yoldas-esleme.json
    (künyedeki alt sınıf; görseli olmayan yoldaş "yok" + adı).
  - Çağrı: icerik/ek-<sınıf>.json `yaratiklar` (alt sınıfın özelliklerinde kimliği geçen), görsel ödünç arketip
    (src/content/ilkelSema.ts JETON_ARKETIP → public/monsters/<id>.webp), `jeton.ton` kadar renk döndürülmüş.
  - Alt sınıf listesi: icerik/ek-<sınıf>.json + data/imza.json + data/karadul.json (data/alt-sinif-gorunum.json `kaldirilan` hariç),
    jeton hücresi sırasıyla.
  - Zırh L7: assets-ham/esya/alt-sinif-zirh/govde-*.jpg sayfalarından kesilmiş ikon (public/esya/govde/*-l7.webp, eşleme
    data/govde-ikon.json ← scripts/altsinif-govde-ikon.py). Sınıfın genel gövde yedeği sayılmaz.
  - Yadigâr evre 3: assets-ham/esya/alt-sinif-yadigar/yadigar-*.jpg; ızgara sayfadan otomatik bulunur (satırlar büyük bileşenlerin
    dikey kümesi, sütunlar dikey izdüşüm bantları), evre 3 = satırın en sağ hücresi. Satır → alt sınıf eşlemesi
    harita/belgeler/ALT-SINIF-KONTROL/yadigar-esleme.json (kesin / tahmin; tahmin "?" ile işaretli). Sınıfın sayfalarında
    eşlenmemiş satırlar sayfanın altında ayrı şeritte.
  - Ayrıca README.md (özet) ve _izgara/ altında sayfa başına ızgara kontrol görseli.

Kullanım: python -X utf8 scripts/alt-sinif-kontrol.py [--yadigar <klasör>] [--sinif a,b]
Varsayılan yadigâr klasörü: ana depodaki ../RPG-Battle/assets-ham/esya/alt-sinif-yadigar (varsa), yoksa bu ağacınki.
"""
import argparse
import json
import os
import re
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'harita', 'belgeler', 'ALT-SINIF-KONTROL')
ESLEME = os.path.join(OUT, 'yadigar-esleme.json')
YOLDAS_ESLEME = os.path.join(OUT, 'yoldas-esleme.json')
# src/content/ilkelSema.ts JETON_ARKETIP ile aynı (yalnız belge için kopya)
ARKETIP = {'ejderha': 'red-dragon-wyrmling', 'element': 'fire-elemental', 'ruzgar': 'air-elemental', 'kurt': 'dire-wolf', 'kopek': 'mastiff',
           'bocek': 'giant-spider', 'golem': 'animated-armor', 'melek': 'deva', 'peri': 'sprite', 'binek': 'draft-horse', 'kus': 'hawk',
           'zombi': 'zombie', 'iskelet': 'skeleton', 'hayalet': 'specter', 'bitki': 'awakened-tree', 'dokunac': 'roper', 'seytan': 'imp',
           'kukla': 'homunculus', 'yaratik': 'wolf'}
SINIFLAR = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard']
SINIF_TR = {'barbarian': 'Barbarian', 'bard': 'Bard', 'cleric': 'Cleric', 'druid': 'Druid', 'fighter': 'Fighter', 'monk': 'Monk',
            'paladin': 'Paladin', 'ranger': 'Ranger', 'rogue': 'Rogue', 'sorcerer': 'Sorcerer', 'warlock': 'Warlock', 'wizard': 'Wizard'}

ZEMIN = (238, 234, 226)
KART = (250, 248, 243)
CIZGI = (190, 182, 168)
METIN = (40, 34, 28)
SOLUK = (120, 110, 98)
TAHMIN = (196, 110, 20)
KESIN = (46, 120, 60)
YOK = (170, 60, 50)

AD_EN, HUCRE, PAY = 430, 280, 16
SATIR = HUCRE + 50 + 14


def font(boyut, kalin=False):
    for ad in (['segoeuib.ttf', 'arialbd.ttf'] if kalin else ['segoeui.ttf', 'arial.ttf']):
        yol = os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts', ad)
        if os.path.exists(yol):
            return ImageFont.truetype(yol, boyut)
    return ImageFont.load_default()


F_BASLIK, F_AD, F_KUCUK, F_ORTA, F_YOK = font(44, True), font(26, True), font(17), font(20), font(40, True)


def oku(yol):
    with open(yol, encoding='utf8') as f:
        return json.load(f)


# --- alt sınıf listesi -------------------------------------------------------------------------------------------------------

def hucre_sirasi(h):
    m = re.search(r'(\d+)$', h or '')
    return (0, h[:-len(m.group(1))], int(m.group(1))) if m else (1, h or '', 0)


def alt_siniflar(sinif):
    kaldir = {k['id'] for k in oku(os.path.join(ROOT, 'data', 'alt-sinif-gorunum.json'))['kaldirilan']}
    liste = []
    paket = os.path.join(ROOT, 'icerik', f'ek-{sinif}.json')
    if os.path.exists(paket):
        liste += [(s['id'], s['name']['tr']) for s in oku(paket)['subclasses']]
    liste += [(s['id'], s['name']['tr']) for s in oku(os.path.join(ROOT, 'data', 'imza.json'))['altSiniflar'] if s.get('class') == sinif]
    kd = oku(os.path.join(ROOT, 'data', 'karadul.json'))['subclass']
    if kd.get('class', 'druid') == sinif:
        liste.append((kd['id'], kd['name']['tr']))
    jt = oku(os.path.join(ROOT, 'data', f'{sinif}-jeton.json'))
    hucre = jt['altSiniflar']
    gor = set()
    out = []
    for i, ad in liste:
        if i in kaldir or i in gor:
            continue
        gor.add(i)
        out.append({'id': i, 'ad': ad, 'hucre': hucre.get(i), 'cinsiyet': (jt.get('cinsiyet') or {}).get(i)})
    out.sort(key=lambda s: hucre_sirasi(s['hucre']))
    return out


# --- görsel yardımcıları -------------------------------------------------------------------------------------------------------

def kutuya(im, boyut):
    """RGBA görseli kart rengine bindirip boyut × boyut kutuya ortalar."""
    im = im.convert('RGBA')
    bb = im.getchannel('A').getbbox()
    if bb:
        im = im.crop(bb)
    oran = min((boyut - 12) / im.width, (boyut - 12) / im.height)
    im = im.resize((max(1, round(im.width * oran)), max(1, round(im.height * oran))), Image.LANCZOS)
    kutu = Image.new('RGB', (boyut, boyut), KART)
    kutu.paste(im, ((boyut - im.width) // 2, (boyut - im.height) // 2), im)
    return kutu


def yoldas_kutu(yol, boyut):
    """Düz koyu zeminli yoldaş görseli: zeminden ayrılan figürün çevresi kırpılır, kutuya oturtulur."""
    im = Image.open(yol).convert('RGB')
    im.thumbnail((900, 900))
    a = np.asarray(im).astype(np.float32)
    d = np.sqrt(((a - zemin_rengi(a)) ** 2).sum(axis=2))
    m = ndi.binary_opening(d > 45, iterations=2)
    lab, n = ndi.label(m)
    if n:
        alan = ndi.sum(m, lab, range(1, n + 1))
        m = np.isin(lab, [i + 1 for i in range(n) if alan[i] >= 0.02 * alan.max()])
        yy, xx = np.nonzero(m)
        p = 14
        im = im.crop((max(0, xx.min() - p), max(0, yy.min() - p), min(im.width, xx.max() + p), min(im.height, yy.max() + p)))
    oran = min(boyut / im.width, boyut / im.height)
    im = im.resize((max(1, round(im.width * oran)), max(1, round(im.height * oran))), Image.LANCZOS)
    kutu = Image.new('RGB', (boyut, boyut), (52, 54, 58))
    kutu.paste(im, ((boyut - im.width) // 2, (boyut - im.height) // 2))
    return kutu


def ton_dondur(im, ton):
    """Oyundaki jeton tonu (hue-rotate, derece) yaklaşığı."""
    if not ton:
        return im
    im = im.convert('RGBA')
    al = im.getchannel('A')
    h, s_, v = im.convert('RGB').convert('HSV').split()
    h = h.point(lambda x: (x + round(ton / 360 * 255)) % 256)
    out = Image.merge('HSV', (h, s_, v)).convert('RGBA')
    out.putalpha(al)
    return out


def cagrilar(sinif):
    """alt sınıf kimliği → [(ad, arketip, canavar dosyası, ton)]: paket yaratığının kimliği alt sınıf metninde geçiyorsa."""
    paket = os.path.join(ROOT, 'icerik', f'ek-{sinif}.json')
    if not os.path.exists(paket):
        return {}
    d = oku(paket)
    out = {}
    for a in d['subclasses']:
        t = json.dumps(a, ensure_ascii=False)
        for y in d.get('yaratiklar') or []:
            if f'"{y["id"]}"' in t:
                g = (y.get('jeton') or {}).get('gorsel', 'yaratik')
                mon = ARKETIP.get(g, g)
                out.setdefault(a['id'], []).append((y['name']['tr'] if 'name' in y else y['ad']['tr'], g, mon,
                                                    (y.get('jeton') or {}).get('ton', 0)))
    return out


def zemin_rengi(a):
    k = 24
    return np.median(np.concatenate([a[:k, :k].reshape(-1, 3), a[:k, -k:].reshape(-1, 3), a[-k:, :k].reshape(-1, 3),
                                     a[-k:, -k:].reshape(-1, 3)]), axis=0)


def kumele(v, bosluk):
    v = sorted(v)
    g = [[v[0]]]
    for x in v[1:]:
        if x - g[-1][-1] > bosluk:
            g.append([x])
        else:
            g[-1].append(x)
    return [float(np.mean(x)) for x in g]


class YadigarSayfa:
    """Düz zeminli yadigâr sayfası: ızgarayı bulur, hücreyi şeffaf keser."""

    def __init__(self, yol):
        self.yol = yol
        self.kutular, self.kesimler = {}, {}
        self.ad = os.path.basename(yol)
        self.a = np.asarray(Image.open(yol).convert('RGB')).astype(np.float32)
        h, w, _ = self.a.shape
        self.bg = zemin_rengi(self.a)
        self.yesil = self.bg[1] - max(self.bg[0], self.bg[2]) > 120
        self.cizgi = 0
        if self.yesil:
            self.cizgi_sil()
        self.d = np.sqrt(((self.a - self.bg) ** 2).sum(axis=2))
        # alfa: zeminden uzaklık; yeşil zeminde ayrıca "parlak ve yeşil baskın" piksel (dış parlama, yeşil hale) zemin sayılır
        al = np.clip((self.d - 40) / 70, 0, 1)
        if self.yesil:
            r, g, b = self.a[..., 0], self.a[..., 1], self.a[..., 2]
            gn = g - np.maximum(r, b)
            zeminimsi = np.clip((gn - 25) / 60, 0, 1) * np.clip((g - 160) / 50, 0, 1)
            al = np.minimum(al, 1 - zeminimsi)
            al[al < 0.5] = 0
        self.al = al
        m = al > 0.5
        m[:6] = 0; m[-6:] = 0; m[:, :6] = 0; m[:, -6:] = 0
        m = ndi.binary_opening(m, iterations=2)
        self.m = m
        # satırlar: büyük bileşenlerin dikey merkez kümeleri (ipler satırları birleştirse de çalışır)
        lab, n = ndi.label(m)
        alan = ndi.sum(m, lab, range(1, n + 1))
        kut = ndi.find_objects(lab)
        buyuk = [i for i in range(n) if alan[i] >= 0.12 * alan.max()]
        yuk = np.median([kut[i][0].stop - kut[i][0].start for i in buyuk])
        self.satirlar = kumele([(kut[i][0].start + kut[i][0].stop) / 2 for i in buyuk], yuk * 0.45)
        # sütunlar: dikey izdüşüm bantları (bir nesnenin ayrık parçaları sütun bölmez)
        on = m.sum(axis=0) > 3
        bant, i = [], 0
        while i < w:
            if on[i]:
                j = i
                while j < w and on[j]:
                    j += 1
                if bant and i - bant[-1][1] < w * 0.02:
                    bant[-1][1] = j
                else:
                    bant.append([i, j])
                i = j
            else:
                i += 1
        self.sutunlar = [(b[0] + b[1]) / 2 for b in bant if b[1] - b[0] > w * 0.03]
        # çapraz uzun eşyalar (asa, wand) izdüşümde üst üste biner: bir satırda bulunan sütundan fazla büyük bileşen varsa
        # sütunlar büyük bileşenlerin yatay merkez kümelerinden
        satir_say = {}
        for i in buyuk:
            cy = (kut[i][0].start + kut[i][0].stop) / 2
            r = int(np.argmin([abs(cy - y) for y in self.satirlar]))
            satir_say[r] = satir_say.get(r, 0) + 1
        if len(self.sutunlar) <= 1 and max(satir_say.values()) > 1:
            gen = np.median([kut[i][1].stop - kut[i][1].start for i in buyuk])
            self.sutunlar = kumele([(kut[i][1].start + kut[i][1].stop) / 2 for i in buyuk], gen * 0.45)
        # her bileşen merkezine en yakın satır/sütun hücresine (komşu satırdan taşan uç ya da kırıntı kendi hücresinde kalır)
        self.lab = lab
        self.hucre_bilesen = {}
        for i in range(n):
            sl = kut[i]
            cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
            r = int(np.argmin([abs(cy - y) for y in self.satirlar]))
            c = int(np.argmin([abs(cx - x) for x in self.sutunlar]))
            self.hucre_bilesen.setdefault((r, c), []).append(i + 1)

    def cizgi_sil(self):
        """Hücre bölme çizgileri (koyu yeşil, sayfa boyu): çizgi satır/sütunundaki yeşil baskın pikseller zemine boyanır."""
        a = self.a
        gn = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
        fark = np.sqrt(((a - self.bg) ** 2).sum(axis=2))
        aday = (gn > 50) & (fark > 14)
        h, w = aday.shape
        satir = np.nonzero(aday.mean(axis=1) > 0.45)[0]
        sutun = np.nonzero(aday.mean(axis=0) > 0.45)[0]
        boya = np.zeros_like(aday)
        for y in satir:
            boya[max(0, y - 2):y + 3] = True
        for x in sutun:
            boya[:, max(0, x - 2):x + 3] = True
        boya &= (gn > 50)
        a[boya] = self.bg
        self.cizgi = len(satir) + len(sutun)

    @property
    def boyut(self):
        return len(self.satirlar), len(self.sutunlar)

    def maske(self, satir, sutun):
        ids = self.hucre_bilesen.get((satir, sutun))
        return np.isin(self.lab, ids) if ids else None

    def kutu(self, satir, sutun):
        if (satir, sutun) in self.kutular:
            return self.kutular[(satir, sutun)]
        k = self.kutular[(satir, sutun)] = self._kutu(satir, sutun)
        return k

    def _kutu(self, satir, sutun):
        mm = self.maske(satir, sutun)
        if mm is None:
            return None
        yy, xx = np.nonzero(mm)
        return xx.min(), yy.min(), xx.max() + 1, yy.max() + 1

    def numara(self, n):
        """Tekil sayfada hücre numarası (1'den, satır satır) → (satır, sütun), 0'dan."""
        k = len(self.sutunlar)
        return (n - 1) // k, (n - 1) % k

    def hucre(self, satir, sutun=-1):
        """satir 0'dan; sutun -1 = en sağ (evre 3). Şeffaf RGBA kesim."""
        if satir >= len(self.satirlar):
            return None
        sutun = sutun % len(self.sutunlar)
        if (satir, sutun) in self.kesimler:
            return self.kesimler[(satir, sutun)]
        k = self.kutu(satir, sutun)
        if k is None:
            return None
        x0, y0, x1, y1 = k
        p = 8
        x0, y0 = max(0, x0 - p), max(0, y0 - p)
        x1, y1 = min(self.a.shape[1], x1 + p), min(self.a.shape[0], y1 + p)
        a = self.a[y0:y1, x0:x1].copy()
        al = self.al[y0:y1, x0:x1].copy()
        # komşu hücreden taşan parça atılır: yalnız kutunun içindeki maskeye bağlı alfa
        komsu = ndi.binary_dilation(self.maske(satir, sutun)[y0:y1, x0:x1], iterations=4)
        al = al * komsu
        # kenarda zemin rengini geri çıkar + yeşil taşmasını bastır
        kenar = (al > 0.02) & (al < 0.98)
        aa = np.maximum(al, 1e-3)[..., None]
        a[kenar] = np.clip((a - (1 - aa) * self.bg) / aa, 0, 255)[kenar]
        if self.yesil:
            # yeşil taşma: yarı saydam pikseller ve saydam kenara (dış hat, iç delikler) 3 px içindeki opak saçak
            seffaf = al < 0.05
            serit = ndi.binary_dilation(seffaf, iterations=3) & ~seffaf
            g = a[..., 1]
            sinir = np.maximum(a[..., 0], a[..., 2])
            tasma = (g > sinir) & ((al < 0.999) | serit)
            a[..., 1] = np.where(tasma, sinir, g)
        rgba = np.dstack([a, al * 255]).astype(np.uint8)
        return Image.fromarray(rgba, 'RGBA')

    def dondur(self):
        """Bütün hücreleri keser, sayfa dizilerini bırakır (süreçler arasında küçük taşınır, bellek boşalır)."""
        for r in range(len(self.satirlar)):
            for c in range(len(self.sutunlar)):
                self.kesimler[(r, c)] = self.hucre(r, c)
        for alan in ('a', 'd', 'al', 'm', 'lab'):
            delattr(self, alan)
        return self

    def kontrol(self, yol):
        im = Image.fromarray(self.a.astype(np.uint8))
        dr = ImageDraw.Draw(im)
        for r in range(len(self.satirlar)):
            for c in range(len(self.sutunlar)):
                k = self.kutu(r, c)
                if k:
                    dr.rectangle(k, outline=(255, 0, 0) if c == len(self.sutunlar) - 1 else (255, 255, 255), width=8)
                    dr.text((k[0] + 10, k[1] + 6), f'{r + 1}', fill=(255, 0, 0), font=font(60, True))
        im.thumbnail((900, 900))
        im.save(yol, quality=85)


def sayfa_hazirla(is_):
    """İşçi süreç: bir kaynak sayfayı okur, ızgara önizlemesini yazar, hücrelerini keser."""
    yol, onizleme = is_
    sp = YadigarSayfa(yol)
    sp.kontrol(onizleme)
    return sp.dondur()


def konum(e, sayfalar):
    """Eşleme kaydı → (sayfa, satır0, sütun0) ya da ('dosya', yol, None); çözülemezse None."""
    if e.get('dosya'):
        return ('dosya', e['dosya'], None)
    sp = sayfalar.get(e.get('sayfa'))
    if sp is None:
        return None
    if 'hucre' in e:
        r, c = sp.numara(e['hucre'])
        return (e['sayfa'], r, c)
    return (e['sayfa'], e['satir'] - 1, len(sp.sutunlar) - 1)


def kes(e, sayfalar):
    k = konum(e, sayfalar)
    if k is None:
        return None
    if k[0] == 'dosya':
        yol = os.path.join(ROOT, k[1])
        return Image.open(yol).convert('RGBA') if os.path.exists(yol) else None
    return sayfalar[k[0]].hucre(k[1], k[2])


def tarih(e, sayfalar):
    """Aday kaydının dosya tarihi (mtime); çözülemezse -1."""
    if e.get('dosya'):
        yol = os.path.join(ROOT, e['dosya'])
        return os.path.getmtime(yol) if os.path.exists(yol) else -1
    sp = sayfalar.get(e.get('sayfa'))
    return os.path.getmtime(sp.yol) if sp is not None else -1


def gecerli(e, sayfalar):
    """Aday hücresi sayfada var mı (satır/hücre ızgaranın içinde)."""
    if e.get('dosya'):
        return os.path.exists(os.path.join(ROOT, e['dosya']))
    sp = sayfalar.get(e.get('sayfa'))
    if sp is None:
        return False
    if 'hucre' in e:
        return 1 <= e['hucre'] <= sp.boyut[0] * sp.boyut[1]
    return 1 <= e['satir'] <= sp.boyut[0]


def secim(sinif, alt_id, sayfalar):
    """Kural (kullanıcı, 2026-12-18): adaylar arasından dosya tarihi en yeni olan; elle yazılan (`esleme`) varsa o kazanır.
    Döner: (seçilen kayıt, 'elle' | 'en güncel', geçerli adaylar, otomatik seçim) ya da (None, None, [], None)."""
    elle = secim_esleme.get(sinif, {}).get(alt_id)
    ham = ([elle] if elle else []) + list(secim_aday.get(sinif, {}).get(alt_id, []))
    ad, gor = [], set()
    for e in ham:
        k = (e.get('dosya'), e.get('sayfa'), e.get('satir'), e.get('hucre'))
        if k not in gor and gecerli(e, sayfalar):
            gor.add(k)
            ad.append(e)
    if not ad:
        return (elle, 'elle' if elle else None, [], None)
    oto = max(ad, key=lambda e: tarih(e, sayfalar))  # eşit tarihte ilk (elle) kalır
    if elle and gecerli(elle, sayfalar):
        return (elle, 'elle', ad, oto)
    return (oto, 'en güncel', ad, oto)


def kaynak_etiket(e, sayfalar):
    if e.get('dosya'):
        return os.path.basename(e['dosya'])
    kisa = e['sayfa'].replace('yadigar-', '').rsplit('.', 1)[0]
    if len(kisa) > 22:
        kisa = kisa[:20] + '…'
    return f"{kisa} h{e['hucre']}" if 'hucre' in e else f"{kisa} s{e['satir']}"


# --- sayfa çizimi --------------------------------------------------------------------------------------------------------------

def yok_kutu(not_=None):
    k = Image.new('RGB', (HUCRE, HUCRE), (243, 238, 232))
    dr = ImageDraw.Draw(k)
    dr.rectangle([0, 0, HUCRE - 1, HUCRE - 1], outline=CIZGI, width=2)
    dr.text((HUCRE // 2, HUCRE // 2 - (12 if not_ else 0)), 'yok', fill=YOK, font=F_YOK, anchor='mm')
    if not_:
        dr.text((HUCRE // 2, HUCRE // 2 + 34), not_, fill=SOLUK, font=F_KUCUK, anchor='mm')
    return k


def sar(dr, metin, fnt, genislik):
    satirlar, s = [], ''
    for kelime in metin.split():
        t = (s + ' ' + kelime).strip()
        if dr.textlength(t, font=fnt) > genislik and s:
            satirlar.append(s)
            s = kelime
        else:
            s = t
    if s:
        satirlar.append(s)
    return satirlar


def sinif_sayfasi(sinif, esleme, sayfalar, govde, hata):
    alt = alt_siniflar(sinif)
    yes = yoldas_esleme.get(sinif, {})
    cg = cagrilar(sinif)
    em = esleme.get(sinif, {})
    haric = set(esleme_haric)
    sinif_sayfalari = sorted(s for s in sayfalar if s.startswith(f'yadigar-{sinif}-') and s not in haric
                             and s not in eski_sayfalar)
    # başka sınıfa eşlenen satır (Astrolog, Paradoks…) da kullanılmış sayılır
    kullanilan = set()
    for k in kullanilan_konumlar:
        if k[0] != 'dosya':
            kullanilan.add((k[0], k[1] + 1))
    artik = []
    for s in sinif_sayfalari:
        for r in range(sayfalar[s].boyut[0]):
            if (s, r + 1) not in kullanilan:
                artik.append((s, r + 1))

    ekm = ek_esleme.get(sinif, {})
    ncol = 6 if ekm else 5
    sutun_x = [PAY + AD_EN + i * (HUCRE + PAY * 2) for i in range(ncol)]
    en = sutun_x[-1] + HUCRE + PAY * 2
    bas = 150
    artik_sira = max(1, (en - PAY * 2) // (200 + PAY))
    artik_yuk = (60 + ((len(artik) + artik_sira - 1) // artik_sira) * (200 + 56)) if artik else 0
    boy = bas + len(alt) * SATIR + PAY + artik_yuk + 40
    sayfa = Image.new('RGB', (en, boy), ZEMIN)
    dr = ImageDraw.Draw(sayfa)
    dr.text((PAY, 18), f'{SINIF_TR[sinif]} — alt sınıf kontrolü', fill=METIN, font=F_BASLIK)
    dr.text((PAY, 74), f'{len(alt)} alt sınıf · jeton: Human erkek · zırh: L7 · yadigâr: evre 3 (satırın en sağı) · yoldaş: Serüven künyesi · '
                       f'çağrı: paket yaratığı' + (f' · {ek_baslik.get(sinif, "ek eşya")}' if ekm else '') + ' · turuncu satır = birden fazla aday (sayı)', fill=SOLUK, font=F_ORTA)
    basliklar = ['Jeton (Human erkek)', 'Zırh L7', 'Yadigâr', 'Serüven yoldaşı', 'Çağrı yaratığı']
    if ekm:
        basliklar.append(ek_baslik.get(sinif, 'Ek eşya'))
    for i, ad in enumerate(basliklar):
        dr.text((sutun_x[i] + HUCRE // 2, bas - 22), ad, fill=METIN, font=F_ORTA, anchor='mm')

    sayac = {'jeton': 0, 'zirh': 0, 'yadigar': 0, 'tahmin': 0, 'yoldas': 0, 'yoldas_gorselsiz': 0, 'cagri': 0}
    for n, s in enumerate(alt):
        y = bas + n * SATIR
        _sp = secim(sinif, s['id'], sayfalar)
        _turuncu = len(_sp[2]) > 1
        dr.rectangle([PAY // 2, y, en - PAY // 2, y + SATIR - 10],
                     fill=(253, 232, 210) if _turuncu else (KART if n % 2 == 0 else (245, 242, 235)),
                     outline=TAHMIN if _turuncu else CIZGI, width=4 if _turuncu else 1)
        # ad sütunu
        yy = y + 20
        for sat in sar(dr, s['ad'], F_AD, AD_EN - 30):
            dr.text((PAY + 6, yy), sat, fill=METIN, font=F_AD)
            yy += 34
        dr.text((PAY + 6, yy + 4), s['id'], fill=SOLUK, font=F_KUCUK)
        dr.text((PAY + 6, yy + 28), f"jeton hücresi: {s['hucre'] or '—'}" + (f" · yalnız {s['cinsiyet']}" if s['cinsiyet'] else ''),
                fill=SOLUK, font=F_KUCUK)

        # jeton
        cy = y + 14
        jeton, jnot = None, None
        if s['hucre']:
            cins = 'erkek'
            if s['cinsiyet'] and s['cinsiyet'] != 'erkek':
                cins = s['cinsiyet']
                jnot = f'{cins} jetonu (alt sınıf yalnız {cins})'
            yol = os.path.join(ROOT, 'public', 'characters', f"human-{cins}-{sinif}-{s['hucre']}.webp")
            if os.path.exists(yol):
                jeton = kutuya(Image.open(yol), HUCRE)
            else:
                jnot = os.path.basename(yol)
        if jeton:
            sayac['jeton'] += 1
            sayfa.paste(jeton, (sutun_x[0], cy))
            dr.rectangle([sutun_x[0], cy, sutun_x[0] + HUCRE - 1, cy + HUCRE - 1], outline=CIZGI)
            dr.text((sutun_x[0] + HUCRE // 2, cy + HUCRE + 16), jnot or f"human-erkek-{sinif}-{s['hucre']}", fill=SOLUK,
                    font=F_KUCUK, anchor='mm')
        else:
            sayfa.paste(yok_kutu(jnot or 'jeton hücresi yok'), (sutun_x[0], cy))
            hata.append(f"{sinif}/{s['id']}: jeton yok ({jnot or 'hücre yok'})")

        # zırh L7
        z = govde.get(sinif, {}).get(s['id'], {}).get('l7')
        zyol = os.path.join(ROOT, 'public', z) if z else None
        if zyol and os.path.exists(zyol):
            sayac['zirh'] += 1
            sayfa.paste(kutuya(Image.open(zyol), HUCRE), (sutun_x[1], cy))
            dr.rectangle([sutun_x[1], cy, sutun_x[1] + HUCRE - 1, cy + HUCRE - 1], outline=CIZGI)
            dr.text((sutun_x[1] + HUCRE // 2, cy + HUCRE + 16), os.path.basename(zyol), fill=SOLUK, font=F_KUCUK, anchor='mm')
        else:
            sayfa.paste(yok_kutu(), (sutun_x[1], cy))

        # yadigâr
        e, nasil, adaylar, oto = secim(sinif, s['id'], sayfalar)
        im = kes(e, sayfalar) if e else None
        if im is not None:
            sayac['yadigar'] += 1
            supheli = len(adaylar) > 1
            sayac['tahmin'] += supheli
            sayfa.paste(kutuya(im, HUCRE), (sutun_x[2], cy))
            dr.rectangle([sutun_x[2], cy, sutun_x[2] + HUCRE - 1, cy + HUCRE - 1], outline=TAHMIN if supheli else CIZGI,
                         width=4 if supheli else 1)
            if supheli:
                dr.ellipse([sutun_x[2] + HUCRE - 46, cy + 6, sutun_x[2] + HUCRE - 6, cy + 46], fill=TAHMIN)
                dr.text((sutun_x[2] + HUCRE - 26, cy + 26), str(len(adaylar)), fill=(255, 255, 255), font=F_AD, anchor='mm')
            dr.text((sutun_x[2] + HUCRE // 2, cy + HUCRE + 16), f"{kaynak_etiket(e, sayfalar)} · {nasil}",
                    fill=TAHMIN if supheli else KESIN, font=F_KUCUK, anchor='mm')
            if supheli:
                notlar = [f'{len(adaylar)} aday · seçilen en güncel'] if oto is e else \
                    [f'{len(adaylar)} aday · ÇAKIŞMA: elle seçim', f'en güncel: {kaynak_etiket(oto, sayfalar)}']
                for i_, n_ in enumerate(notlar):
                    dr.text((PAY + 6, yy + 60 + i_ * 24), n_, fill=TAHMIN, font=F_KUCUK)
                supheli_satirlar.append((sinif, s['id'], s['ad'], e, nasil, adaylar, oto))
        else:
            sayfa.paste(yok_kutu('yenisi yapılacak' if s['id'] in yeniden_cizilecek.get(sinif, []) else None), (sutun_x[2], cy))
            if e:
                hata.append(f"{sinif}/{s['id']}: eşlenen yadigâr bulunamadı ({kaynak_etiket(e, sayfalar)})")

        # ek eşya (Wizard asası, Paladin 2. eşyası, Paradoks asa + wand)
        if ekm:
            el = ekm.get(s['id']) or []
            ims = [(x, kes(x, sayfalar)) for x in el]
            ims = [(x, i) for x, i in ims if i is not None]
            for x in el:
                if kes(x, sayfalar) is None:
                    hata.append(f"{sinif}/{s['id']}: ek eşya bulunamadı ({kaynak_etiket(x, sayfalar)})")
            if ims:
                sayac['ek'] = sayac.get('ek', 0) + 1
                kutu = Image.new('RGB', (HUCRE, HUCRE), KART)
                yar = HUCRE // len(ims)
                for j, (x, i) in enumerate(ims):
                    parca = kutuya(i, yar) if len(ims) > 1 else kutuya(i, HUCRE)
                    kutu.paste(parca, (j * yar, (HUCRE - parca.height) // 2))
                sayfa.paste(kutu, (sutun_x[5], cy))
                dr.rectangle([sutun_x[5], cy, sutun_x[5] + HUCRE - 1, cy + HUCRE - 1], outline=CIZGI)
                dr.text((sutun_x[5] + HUCRE // 2, cy + HUCRE + 16), ' + '.join(x['nesne'] for x, _ in ims)[:34],
                        fill=KESIN, font=F_KUCUK, anchor='mm')
            else:
                sayfa.paste(yok_kutu(), (sutun_x[5], cy))

        # Serüven yoldaşı
        yl = (yes.get(s['id']) or [None])[0]
        ygol = os.path.join(yoldas_kok, yl['gorsel']) if yl and yl.get('gorsel') else None
        if ygol and os.path.exists(ygol):
            sayac['yoldas'] += 1
            tahmin = yl.get('durum') != 'kesin'
            sayfa.paste(yoldas_kutu(ygol, HUCRE), (sutun_x[3], cy))
            dr.rectangle([sutun_x[3], cy, sutun_x[3] + HUCRE - 1, cy + HUCRE - 1], outline=CIZGI)
            ad = yl['ad'] if len(yl['ad']) <= 30 else yl['ad'][:28] + '…'
            dr.text((sutun_x[3] + HUCRE // 2, cy + HUCRE + 16), ad + (' · tahmin' if tahmin else ''),
                    fill=SOLUK if tahmin else KESIN, font=F_KUCUK, anchor='mm')
        elif yl:
            sayac['yoldas_gorselsiz'] += 1
            sayfa.paste(yok_kutu('görsel yok'), (sutun_x[3], cy))
            dr.text((sutun_x[3] + HUCRE // 2, cy + HUCRE + 16), yl['ad'][:30], fill=SOLUK, font=F_KUCUK, anchor='mm')
            if ygol:
                hata.append(f"{sinif}/{s['id']}: yoldaş görseli bulunamadı ({yl['gorsel']})")
        else:
            sayfa.paste(yok_kutu(), (sutun_x[3], cy))

        # çağrı yaratığı (paket)
        cl = cg.get(s['id']) or []
        if cl:
            sayac['cagri'] += 1
            ad, g, mon, ton = cl[0]
            myol = os.path.join(ROOT, 'public', 'monsters', f'{mon}.webp')
            if os.path.exists(myol):
                sayfa.paste(kutuya(ton_dondur(Image.open(myol), ton), HUCRE), (sutun_x[4], cy))
                dr.rectangle([sutun_x[4], cy, sutun_x[4] + HUCRE - 1, cy + HUCRE - 1], outline=CIZGI)
            else:
                sayfa.paste(yok_kutu(f'{mon}.webp'), (sutun_x[4], cy))
            dr.text((sutun_x[4] + HUCRE // 2, cy + HUCRE + 16), f'{ad} ({mon})' + (f' +{len(cl) - 1}' if len(cl) > 1 else ''),
                    fill=SOLUK, font=F_KUCUK, anchor='mm')
        else:
            sayfa.paste(yok_kutu(), (sutun_x[4], cy))

    if artik:
        y = bas + len(alt) * SATIR + PAY
        dr.text((PAY, y), 'Eşlenmemiş yadigâr satırları (evre 3) — hangi alt sınıfın olduğu bilinmiyor ya da yerine yenisi var:',
                fill=METIN, font=F_ORTA)
        y += 40
        for i, (s, r) in enumerate(artik):
            x = PAY + (i % artik_sira) * (200 + PAY)
            yy = y + (i // artik_sira) * (200 + 56)
            im = sayfalar[s].hucre(r - 1)
            sayfa.paste(kutuya(im, 200) if im else yok_kutu().resize((200, 200)), (x, yy))
            dr.rectangle([x, yy, x + 199, yy + 199], outline=CIZGI)
            kisa = s.replace('yadigar-', '').rsplit('.', 1)[0]
            if len(kisa) > 20:
                kisa = kisa[:18] + '…'
            dr.text((x + 100, yy + 214), f'{kisa} s{r}', fill=SOLUK, font=F_KUCUK, anchor='mm')
            yn = yedek_not.get((s, r))
            if yn:
                dr.text((x + 100, yy + 238), yn[:30], fill=TAHMIN, font=F_KUCUK, anchor='mm')

    sayfa.save(os.path.join(OUT, f'{sinif}.jpg'), quality=88)
    return alt, sayac, artik, sinif_sayfalari


def yedek_sayfasi(sayfalar, ortak):
    """Karışık (sınıfa bağlı olmayan) sayfaların kullanılmayan hücreleri: yedek.jpg."""
    T, Y = 200, 60
    hucreler = []
    for ad, tur in ortak.items():
        sp = sayfalar.get(ad)
        if sp is None:
            continue
        nr, nc = sp.boyut
        for r in range(nr):
            for c in ([nc - 1] if tur == 'evre' else range(nc)):
                if (ad, r, c) in kullanilan_konumlar or (ad, r, c) in atilan_konumlar or sp.kutu(r, c) is None:
                    continue
                hucreler.append((ad, r, c, tur))
    sira = 8
    en = PAY * 2 + sira * (T + PAY)
    boy = 130 + ((len(hucreler) + sira - 1) // sira) * (T + Y + 20) + 30
    sayfa = Image.new('RGB', (en, max(boy, 200)), ZEMIN)
    dr = ImageDraw.Draw(sayfa)
    dr.text((PAY, 18), 'Yedek — karışık sayfaların kullanılmayan eşyaları', fill=METIN, font=F_BASLIK)
    dr.text((PAY, 74), 'evre sayfası: yalnız sağ sütun (evre 3) · tekil sayfa: her hücre · silinmedi, yalnız eşlenmedi',
            fill=SOLUK, font=F_ORTA)
    for i, (ad, r, c, tur) in enumerate(hucreler):
        x = PAY + (i % sira) * (T + PAY)
        y = 130 + (i // sira) * (T + Y + 20)
        im = sayfalar[ad].hucre(r, c)
        sayfa.paste(kutuya(im, T) if im else yok_kutu().resize((T, T)), (x, y))
        dr.rectangle([x, y, x + T - 1, y + T - 1], outline=CIZGI)
        kisa = ad.replace('yadigar-', '').rsplit('.', 1)[0][:20]
        yer = f's{r + 1}' if tur == 'evre' else f'h{r * len(sayfalar[ad].sutunlar) + c + 1}'
        dr.text((x + T // 2, y + T + 14), f'{kisa} {yer}', fill=SOLUK, font=F_KUCUK, anchor='mm')
        yn = yedek_not.get(('hucre', ad, r, c)) or (yedek_not.get((ad, r + 1)) if tur == 'evre' else None)
        if yn:
            dr.text((x + T // 2, y + T + 38), yn[:28], fill=TAHMIN, font=F_KUCUK, anchor='mm')
    sayfa.save(os.path.join(OUT, 'yedek.jpg'), quality=88)
    return hucreler


esleme_haric = []
ek_esleme = {}
ek_baslik = {}
kullanilan_konumlar = set()
secim_esleme = {}
secim_aday = {}
supheli_satirlar = []
yeniden_cizilecek = {}
atilan_konumlar = set()
yoldas_esleme = {}
yoldas_kok = ''
eski_sayfalar = {}
yedek_not = {}


def main():
    global esleme_haric, eski_sayfalar, yedek_not, yoldas_esleme, yoldas_kok, ek_esleme, ek_baslik, kullanilan_konumlar, secim_esleme, secim_aday, yeniden_cizilecek
    ap = argparse.ArgumentParser()
    ana = os.path.normpath(os.path.join(ROOT, '..', 'RPG-Battle', 'assets-ham', 'esya', 'alt-sinif-yadigar'))
    yerel = os.path.join(ROOT, 'assets-ham', 'esya', 'alt-sinif-yadigar')
    ap.add_argument('--yadigar', default=ana if os.path.isdir(ana) else yerel)
    ap.add_argument('--sinif', default=','.join(SINIFLAR))
    arg = ap.parse_args()
    ye = oku(YOLDAS_ESLEME)
    yoldas_esleme = ye['esleme']
    yoldas_kok = os.path.normpath(os.path.join(ROOT, '..', 'RPG-Battle', ye['kaynak']))
    if not os.path.isdir(yoldas_kok):
        yoldas_kok = os.path.join(ROOT, ye['kaynak'])
    os.makedirs(os.path.join(OUT, '_izgara'), exist_ok=True)

    es = oku(ESLEME)
    esleme_haric = es['haric']['sayfalar']
    eski_sayfalar = (es.get('eski_sayfalar') or {}).get('sayfalar', {})
    ek_esleme = (es.get('ek') or {}).get('esleme', {})
    ek_baslik = (es.get('ek') or {}).get('baslik', {})
    secim_esleme = es['esleme']
    yeniden_cizilecek = (es.get('yeniden_cizilecek') or {}).get('altSiniflar', {})
    secim_aday = (es.get('adaylar') or {}).get('esleme', {})
    gi = oku(os.path.join(ROOT, 'data', 'govde-ikon.json'))
    govde = {k: dict(v) for k, v in gi['ikonlar'].items()}
    for k, v in (gi.get('ekler') or {}).items():
        govde.setdefault(k, {}).update(v)

    sayfalar = {}
    adlar = [ad for ad in sorted(os.listdir(arg.yadigar)) if ad.lower().endswith(('.jpg', '.png'))]
    isler = [(os.path.join(arg.yadigar, ad), os.path.join(OUT, '_izgara', ad.rsplit('.', 1)[0] + '.jpg')) for ad in adlar]
    with ProcessPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as havuz:
        sayfalar = dict(zip(adlar, havuz.map(sayfa_hazirla, isler)))
    for y in (es.get('yeniden_cizilecek') or {}).get('atilan', []):
        atilan_konumlar.add(konum(y, sayfalar))
    yedek_not = {}
    for y in (es.get('yedek') or {}).get('satirlar', []):
        k = konum(y, sayfalar)
        if k:
            yedek_not[(k[0], k[1] + 1)] = y['not']
            yedek_not[('hucre', k[0], k[1], k[2])] = y['not']
    secilen = {}
    for sinif in SINIFLAR:
        for a in set(secim_esleme.get(sinif, {})) | set(secim_aday.get(sinif, {})):
            e = secim(sinif, a, sayfalar)[0]
            if e:
                secilen[(sinif, a)] = e
    for v in [*secilen.values(), *(x for es_ in ek_esleme.values() for v in es_.values() for x in (v if isinstance(v, list) else [v]))]:
        k = konum(v, sayfalar)
        if k:
            kullanilan_konumlar.add(k)

    hata, satirlar, tum_tahmin = [], [], []
    for sinif in arg.sinif.split(','):
        alt, sayac, artik, ss = sinif_sayfasi(sinif, es['esleme'], sayfalar, govde, hata)
        satirlar.append(f"| {SINIF_TR[sinif]} | {len(alt)} | {sayac['jeton']} | {sayac['zirh']} | {sayac['yadigar']} "
                        f"({sayac['tahmin']} çok adaylı) | {sayac['yoldas']} (+{sayac['yoldas_gorselsiz']} görselsiz) | {sayac['cagri']} | {len(artik)} | "
                        f"{', '.join(ss) or '—'} |")
        ids = {s['id']: s['ad'] for s in alt}
        for i, e in es['esleme'].get(sinif, {}).items():
            if i not in ids:
                hata.append(f'{sinif}/{i}: eşlemede var, alt sınıf listesinde yok')
            pass
        for i in yoldas_esleme.get(sinif, {}):
            if i not in ids:
                hata.append(f'{sinif}/{i}: yoldaş eşlemesinde var, alt sınıf listesinde yok')
        zirh_disi = [i for i in govde.get(sinif, {}) if i not in ids]
        for i in zirh_disi:
            hata.append(f'{sinif}/{i}: zırh ikonu var, alt sınıf listesinde yok')
        print(f"{sinif}: {len(alt)} alt sınıf, jeton {sayac['jeton']}, zırh {sayac['zirh']}, yadigâr {sayac['yadigar']} "
              f"({sayac['tahmin']} çok adaylı), yoldaş {sayac['yoldas']} (+{sayac['yoldas_gorselsiz']} görselsiz), çağrı {sayac['cagri']}, "
              f"eşlenmemiş satır {len(artik)}")

    yh = yedek_sayfasi(sayfalar, (es.get('ortak_sayfalar') or {}).get('sayfalar', {}))
    print(f'yedek.jpg: {len(yh)} kullanılmayan hücre')
    tum_tahmin = [f"| {SINIF_TR[c]} | {ad_} (`{i}`) | {kaynak_etiket(e, sayfalar)} ({n}) | {len(a)} | "
                  f"{'—' if o is e else kaynak_etiket(o, sayfalar)} |" for c, i, ad_, e, n, a, o in supheli_satirlar]
    # kullanılmayan kaynak dosyaları: hiçbir hücresi seçilmemiş ve ek eşya da olmayan sayfalar (silme adayı; silinmez)
    kullanilan_sayfa = {k[0] for k in kullanilan_konumlar}
    kullanilmayan = [ad for ad in sayfalar if ad not in kullanilan_sayfa]
    print(f'kullanılmayan kaynak dosyası: {len(kullanilmayan)}')
    for ad in kullanilmayan:
        print('  -', ad)
    izgara = [f'| {ad} | {s.boyut[0]} × {s.boyut[1]} |' + (f' çizgi silindi ({s.cizgi})' if s.cizgi else '') for ad, s in sayfalar.items()]
    md = ['# Alt sınıf kontrol sayfaları', '',
          'Üretilir: `python -X utf8 scripts/alt-sinif-kontrol.py` (elle düzenlenmez; yalnız `yadigar-esleme.json` elle).', '',
          'Her sınıf için `<sınıf>.jpg`: satır başına alt sınıf; jeton (Human erkek, `data/<sınıf>-jeton.json` hücresi; yalnız kadın '
          'alt sınıfta kadın jetonu, notlu), zırh L7 (`assets-ham/esya/alt-sinif-zirh/govde-*.jpg` sayfalarından kesilmiş '
          '`public/esya/govde/*-l7.webp`, eşleme `data/govde-ikon.json`; sınıfın genel gövde yedeği sayılmaz), yadigâr evre 3 '
          f'(`{os.path.relpath(arg.yadigar, ROOT)}`, ızgara otomatik; satır eşlemesi `yadigar-esleme.json`). Eksik hücre "yok". '
          'Yadigâr seçimi: alt sınıfın aday hücreleri (`esleme` + `adaylar`) arasından dosya tarihi en yeni olan; elle yazılan (`esleme`) '
          'varsa o kazanır (hücre altında "elle" ya da "en güncel"). Turuncu satır = birden fazla aday var, yanlış olabilir (daire içinde '
          'aday sayısı; elle seçim en güncel değilse en güncel aday da yazılır). Sayfanın altındaki şerit: sınıfın yadigâr '
          'sayfalarında eşlenmemiş satırlar. `_izgara/`: sayfa başına bulunan ızgara (kırmızı = evre 3).', '',
          'Yadigâr tekil eşya sayfalarından da gelir (`hucre` numarası: satır satır, soldan sağa); Anka Çemberi depodaki '
          '`public/esya/phoenix-flame-torch.webp`. Son sütun (yalnız Paladin, Sorcerer, Warlock, Wizard): ikinci eşya (Wizard asası 7. evre, '
          'Paladin 2. eşyası, Paradoks asa + wand; `yadigar-esleme.json` `ek`). Yeşil zeminde ızgara çizgileri silinir, dış '
          'parlama ve yeşil saçak kırpılır; pembe zemin (`paladin-yuzukler`) sayfanın köşesinden ölçülür. `yedek.jpg`: karışık '
          'sayfaların (4a–4d, 5a, 5b, asa ve wand sayfaları) kullanılmayan eşyaları; hiçbir şey silinmez.', '',
          'Yoldaş sütunu: Serüven yoldaşı (`yoldas-esleme.json`, görseller `../RPG-Battle/assets-ham/seruven-yoldaslar/`; künyede var ama '
          'görseli olmayan "yok · görsel yok"). Çağrı sütunu: ek paketin `yaratiklar` kaydı, oyundaki ödünç arketip görseli ve tonuyla.', '',
          '| Sınıf | Alt sınıf | Jeton | Zırh L7 | Yadigâr | Yoldaş | Çağrı | Eşlenmemiş satır | Yadigâr sayfaları |',
          '|---|---|---|---|---|---|---|---|---|',
          *satirlar, '', '## Birden fazla adayı olan satırlar (turuncu)', '', '| Sınıf | Alt sınıf | Seçilen (nasıl) | Aday | En güncel (farklıysa) |', '|---|---|---|---|---|',
          *tum_tahmin, '', '## Hiçbir hücresi kullanılmayan kaynak dosyaları (silme adayı, silinmedi)', '',
          *([f'- {a}' for a in kullanilmayan] or ['- yok']), '', '## Bulunan ızgaralar (satır × evre)', '', '| Sayfa | Izgara |', '|---|---|', *izgara, '',
          f"Alt sınıfa ait sayılmayan sayfalar: {', '.join(esleme_haric)}.", '',
          *[f'Eski sayfa (şeride girmez): {a}: {b}.' for a, b in eski_sayfalar.items()], '',
          'Şeritte turuncu etiketli satırlar `yadigar-esleme.json` `yedek` listesinden (YEDEK ya da yerine yenisi gelmiş).', '',
          '## Notlar', '']
    md += [f'- {h}' for h in hata] or ['- yok']
    with open(os.path.join(OUT, 'README.md'), 'w', encoding='utf8', newline='\n') as f:
        f.write('\n'.join(md) + '\n')
    for h in hata:
        print('  not:', h)


if __name__ == '__main__':
    main()
