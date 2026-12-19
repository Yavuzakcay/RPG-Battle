# Görev BASLIK-FONT: başlık yazı tipleri (Draconic ailesi; eski taslak yazı tipleri iptal) → public/font/ (woff2; brotli yoksa woff).
# Dosyalar: Draconic-Regular, Draconic-SemiBold, Draconic-Bold ("Draconic" 400/600/700) ve DraconicText-Regular ("Draconic Text" 400).
# Kaynak: her ad için assets-ham/font/ ya da public/font/ altında <ad>.ttf (.otf, .woff); ya da --kaynak <dosya ...> (çıktı adı dosyanın adı).
# Depoda yalnız woff2 kalır; ham TTF'ler ayrıca silinir.
# Meta veri: name tablosunda Copyright (0) ve Designer (9) satırı TELIF olarak yazılır;
# glifler ve diğer tablolar olduğu gibi kalır (fontTools kayıpsız yeniden paketler).
# Türkçe denetimi: ç ğ ı i ö ş ü Ç Ğ İ Ö Ş Ü (+ â î û Â Î Û) fontun cmap'inde yoksa uyarır (tarayıcı o harfi yedek fonttan çizer).
# Gerek: pip install fonttools brotli
# Çalıştırma: python -X utf8 scripts/font-donustur.py [--kaynak <dosya ...>] [--kuru]
import argparse
import io
import os
import sys

from fontTools.ttLib import TTFont

ADLAR = ('Draconic-Regular', 'Draconic-SemiBold', 'Draconic-Bold', 'DraconicText-Regular')
KAYNAK_KLASORLER = (os.path.join('assets-ham', 'font'), os.path.join('public', 'font'))
HEDEF_KLASOR = os.path.join('public', 'font')
TELIF = 'Draconic — Dice & Hex için ChatGPT (OpenAI) ile üretilmiş özgün yazı tipi'
YAZAR = TELIF
TURKCE = 'çğıiöşüÇĞİÖŞÜâîûÂÎÛ'


def kaynak_bul(ad):
    for klasor in KAYNAK_KLASORLER:
        for uzanti in ('.ttf', '.otf', '.woff'):
            yol = os.path.join(klasor, ad + uzanti)
            if os.path.exists(yol):
                return yol
    return None


# Mac (platform 1) kayıtları mac_roman: ş ğ ı İ yok, harf karşılığıyla yazılır; Windows/Unicode kayıtları tam metin.
MAC_KARSILIK = str.maketrans({'ş': 's', 'Ş': 'S', 'ğ': 'g', 'Ğ': 'G', 'ı': 'i', 'İ': 'I'})


def meta_yaz(font):
    ad = font['name']
    for kimlik, metin in ((0, TELIF), (9, YAZAR)):
        # Var olan bütün kayıtları değiştir; yoksa Windows (3,1,0x409) ve Mac (1,0,0) kaydı ekle.
        var = [r for r in ad.names if r.nameID == kimlik]
        yaz = lambda pl, enc, dil: ad.setName(metin.translate(MAC_KARSILIK) if pl == 1 else metin, kimlik, pl, enc, dil)
        for r in var:
            yaz(r.platformID, r.platEncID, r.langID)
        if not any(r.platformID == 3 for r in var):
            yaz(3, 1, 0x409)
        if not any(r.platformID == 1 for r in var) and any(r.platformID == 1 for r in ad.names):
            yaz(1, 0, 0)


def donustur(yol, kuru):
    ad = os.path.splitext(os.path.basename(yol))[0]
    font = TTFont(yol)
    cmap = font.getBestCmap() or {}
    eksik = [c for c in TURKCE if ord(c) not in cmap]
    aile = font['name'].getDebugName(1)
    agirlik = font['OS/2'].usWeightClass if 'OS/2' in font else '?'
    print(f'kaynak: {yol} ({os.path.getsize(yol)} B), aile: {aile}, ağırlık: {agirlik}, glif: {len(font.getGlyphOrder())}, '
          f'sürüm: {font["head"].fontRevision:.3f}')
    print('  Türkçe harfler: ' + ('tamam' if not eksik else 'EKSİK ' + ' '.join(eksik)))
    meta_yaz(font)
    try:
        import brotli  # noqa: F401
        bicim = 'woff2'
    except ImportError:
        bicim = 'woff'
        print('uyarı: brotli yok (pip install brotli), woff yazılıyor', file=sys.stderr)
    font.flavor = bicim
    hedef = os.path.join(HEDEF_KLASOR, f'{ad}.{bicim}')
    tampon = io.BytesIO()
    font.save(tampon)
    veri = tampon.getvalue()
    # Doğrulama: yazılan dosya geri okunur, meta satırı yerinde olmalı.
    geri = TTFont(io.BytesIO(veri))
    assert geri['name'].getDebugName(0) == TELIF, 'telif satırı yazılamadı'
    assert len(geri.getGlyphOrder()) == len(font.getGlyphOrder()), 'glif sayısı değişti'
    print(f'  hedef: {hedef} ({len(veri)} B)')
    if kuru:
        return
    os.makedirs(HEDEF_KLASOR, exist_ok=True)
    with open(hedef, 'wb') as f:
        f.write(veri)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--kaynak', nargs='+')
    p.add_argument('--kuru', action='store_true', help='yalnız rapor, dosya yazmaz')
    a = p.parse_args()
    yollar = a.kaynak or [kaynak_bul(ad) for ad in ADLAR]
    eksik = [ad for ad, yol in zip(ADLAR, yollar) if not yol] if not a.kaynak else []
    if eksik:
        print('font-donustur: bulunamadı: ' + ', '.join(f'{ad}.ttf' for ad in eksik)
              + f' ({" ya da ".join(KAYNAK_KLASORLER)})', file=sys.stderr)
        return 1
    for yol in yollar:
        donustur(yol, a.kuru)
    return 0


if __name__ == '__main__':
    sys.exit(main())
