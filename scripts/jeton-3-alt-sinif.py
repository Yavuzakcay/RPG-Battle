#!/usr/bin/env python3
"""Görev JETON-3-ALT-SINIF (2026-12-04): Dalgıç, Cuggul Korucusu ve Yeniçeri jetonları (60 = 10 ırk × 2 cinsiyet × 3 alt sınıf).

Kesim çekirdeği scripts/toplu-kesim.py'den (components_of_sheet, render; parametreler data/kesim-parametre.json); bu betik yalnız
yeni sayfa düzenlerini ve çıktı adlarını ekler. Ham sayfalar (depoya girmez) assets-ham/karakter/ (ya da CC_HAM):
  dalgic-<erkek|kadin>.jpg, cuggul-korucusu-<erkek|kadin>.jpg, yeniceri-<erkek|kadin>.jpg   3×3: human elf dwarf / halfling gnome orc / goliath tiefling celestial
  uc-alt-sinif-dragonborn.jpg   3 sütun × 2 satır: sütun Dalgıç, Cuggul Korucusu, Yeniçeri; satır erkek, kadın
Çıktı: public/characters/<ırk>-<erkek|kadin>-<sınıf>-<hücre>.webp (+ kucuk/ 96 px): Dalgıç ranger-ID10, Cuggul Korucusu ranger-ID9
(eski Çiftçi hücresi), Yeniçeri fighter-ID8 (eski Ronin hücresi). Ölçek: figür başına, mevcut jetonlar gibi (boy ≤ 240, en ≤ 252, ayak
tabanı y = 247, yatay ortada). Figürler sayfada sağa bakıyor; mevcut jetonların kaynak yönü de sağ (çevirme yok).
Kapalı zemin cepleri (Dalgıç ağının gözenekleri, kol-gövde arası): saf macenta tonundaki (R ≈ B, G düşük) piksel boyutundan bağımsız
saydamlaşır; kırmızı ten/kaftan (B düşük) dokunulmaz. Kenar bandı (alfa sınırı 1 px) zemin rengi oranı ölçülüp rapora yazılır.
Rapor data/jeton-3-alt-sinif-rapor.json, kontak sayfası docs/sabah/jeton-3-alt-sinif/kesim.jpg.
Çalıştırma: PYTHONUTF8=1 python scripts/jeton-3-alt-sinif.py [--kuru]
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

_s = importlib.util.spec_from_file_location('tk', 'scripts/toplu-kesim.py'); tk = importlib.util.module_from_spec(_s); _s.loader.exec_module(tk)
RAW = os.environ.get('CC_HAM', 'assets-ham/karakter')
OUT = 'public/characters'
DOC = 'docs/sabah/jeton-3-alt-sinif'
KURU = '--kuru' in sys.argv
RACES9 = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc', 'goliath', 'tiefling', 'celestial']   # sayfadaki hücre sırası
ALT = {'dalgic': ('ranger', 'ID10'), 'cuggul-korucusu': ('ranger', 'ID9'), 'yeniceri': ('fighter', 'ID8')}
tk.CLASSES['uc_alt_9'] = (3, 3, '', RACES9, {})
tk.CLASSES['uc_alt_db'] = (3, 2, '', ['dalgic-erkek', 'cuggul-erkek', 'yeniceri-erkek', 'dalgic-kadin', 'cuggul-kadin', 'yeniceri-kadin'], {})
# Kapalı zemin cebi: macenta tonu (R ve B yüksek, birbirine yakın, G düşük). Kenar ölçümü daha geniş bir eşikle (karışık pikseller).
CEP = {'kroma': 90, 'rbFark': 60}
SACAK = {'kroma': 60, 'rbFark': 70}
AYRISTIR = {'px': 4, 'kroma': 25}   # karışım ayrıştırma: saydamlığa en çok 4 px, macenta payı > 25


def jobs():
    out = []
    for stem, (cls, cell) in ALT.items():
        for g in ('erkek', 'kadin'):
            f = f'{RAW}/{stem}-{g}.jpg'
            out.append((f, 'uc_alt_9', {i + 1: f'{r}-{g}-{cls}-{cell}' for i, r in enumerate(RACES9)}))
    order = [('dalgic', 'erkek'), ('cuggul-korucusu', 'erkek'), ('yeniceri', 'erkek'), ('dalgic', 'kadin'), ('cuggul-korucusu', 'kadin'), ('yeniceri', 'kadin')]
    out.append((f'{RAW}/uc-alt-sinif-dragonborn.jpg', 'uc_alt_db', {i + 1: f'dragonborn-{g}-{ALT[s][0]}-{ALT[s][1]}' for i, (s, g) in enumerate(order)}))
    return out


def magenta_like(rgb, p):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (np.minimum(r, b) - g > p['kroma']) & (np.abs(r - b) < p['rbFark'])


def clear_pockets(rgba):
    """Alfa içinde kalan macenta tonlu pikseller (kapalı cep, ağ gözeneği) saydam. Saydamlığa `ayristirPx` px yakın, zeminle karışmış
    pikseller (ince halat, ağ ipi, kenar) silinmez: macenta payı ayrıştırılır, renk = (piksel − α·macenta) / (1 − α),
    α = (min(R, B) − G) / 255; yalnız macenta tonunda (R ≈ B) ve α eşiğin üstündeyse (kırmızı ten ve kaftan B düşük: dokunulmaz)."""
    a = rgba.copy(); al = a[..., 3] > 0
    kill = al & magenta_like(a[..., :3], CEP)
    a[kill, 3] = 0; al &= ~kill
    near = al & (ndi.distance_transform_edt(al) <= AYRISTIR['px'])
    rgb = a[..., :3].astype(float)
    am = (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]) / 255.0
    m = near & (am * 255 > AYRISTIR['kroma']) & (np.abs(rgb[..., 0] - rgb[..., 2]) < SACAK['rbFark'])
    am = np.clip(am, 0, 0.85)[..., None]
    fg = np.clip((rgb - am * tk.MAGENTA) / (1 - am), 0, 255)
    a[..., :3] = np.where(m[..., None], fg.round(), rgb).astype(np.uint8)
    return a, int(kill.sum()), int(m.sum())


def fringe(tok):
    """Kenar bandı (görünür piksel, alfa ≥ 128, yarı saydam/saydam komşulu) içinde zemin (macenta) tonlu piksel oranı."""
    a = np.array(tok); al = a[..., 3] >= 128
    band = al & ndi.binary_dilation(~al)
    n = int(band.sum()); bad = int((band & magenta_like(a[..., :3], SACAK)).sum())
    return bad / max(n, 1), bad, n


def main():
    os.makedirs(f'{OUT}/kucuk', exist_ok=True); os.makedirs(DOC, exist_ok=True)
    rep = {'_not': 'scripts/jeton-3-alt-sinif.py raporu (Görev JETON-3-ALT-SINIF)', 'jetonlar': {}, 'elle': [], 'eksik': []}
    toks = []
    for path, lay, names in jobs():
        comps = tk.components_of_sheet(path, lay)
        for n, stem in names.items():
            c = comps.get(n)
            if c is None: rep['eksik'].append(stem); continue
            rgba, bb, warn = c
            if any(w.startswith('ELLE') for w in warn): rep['elle'].append({'jeton': stem, 'neden': warn[0]})
            rgba, cep, ayr = clear_pockets(rgba)
            b = tk.bbox(rgba); h, w = b[3] - b[1], b[2] - b[0]
            sc = min(tk.FIG_H / h, (tk.SIZE - 4) / w)
            tok, nh, shifted = tk.render(rgba, b, sc, (b[0] + b[2]) / 2)
            fr, bad, nb = fringe(tok)
            rep['jetonlar'][stem] = {'sayfa': os.path.basename(path), 'hucre': n, 'olcek': round(sc, 4), 'cepPx': cep, 'ayristirPx': ayr, 'sacak': round(fr * 100, 3), 'sacakPx': [bad, nb], 'uyari': warn}
            toks.append((stem, tok))
            if not KURU:
                tok.save(f'{OUT}/{stem}.webp', 'WEBP', quality=92, alpha_quality=100, method=4)
                tok.resize((96, 96), Image.LANCZOS).save(f'{OUT}/kucuk/{stem}.webp', 'WEBP', quality=82, method=4)
    # kontak sayfası (koyu zemin)
    px = 128; cols = 10
    im = Image.new('RGB', (px * cols, (px + 14) * ((len(toks) + cols - 1) // cols)), (40, 42, 50)); d = ImageDraw.Draw(im)
    for i, (stem, t) in enumerate(sorted(toks)):
        ox, oy = (i % cols) * px, (i // cols) * (px + 14); tt = t.resize((px, px), Image.LANCZOS)
        im.paste(tt, (ox, oy + 14), tt); d.text((ox + 2, oy + 1), stem[:24], fill=(255, 255, 255))
    im.save(f'{DOC}/kesim.jpg', quality=85)
    worst = max(rep['jetonlar'].values(), key=lambda r: r['sacak']) if rep['jetonlar'] else None
    rep['ozet'] = {'jeton': len(rep['jetonlar']), 'enKotuSacak': worst and worst['sacak'], 'ortSacak': round(float(np.mean([r['sacak'] for r in rep['jetonlar'].values()])), 3)}
    if not KURU:
        with open('data/jeton-3-alt-sinif-rapor.json', 'w', encoding='utf-8', newline='\n') as f: json.dump(rep, f, ensure_ascii=False, indent=1); f.write('\n')
    print(json.dumps(rep['ozet'], ensure_ascii=False), 'elle', rep['elle'], 'eksik', rep['eksik'])
    for k, r in sorted(rep['jetonlar'].items(), key=lambda kv: -kv[1]['sacak'])[:8]: print('  ', k, r['sacak'], '% sacak, cep', r['cepPx'], r['uyari'])


if __name__ == '__main__':
    main()
