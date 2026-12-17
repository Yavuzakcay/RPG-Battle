#!/usr/bin/env python3
"""Görev V2-HARITA-MEKANIK Aşama 0: harita başına tek satırlık v2 envanteri.

  python -X utf8 scripts/v2-envanter.py           # harita/belgeler/V2-ENVANTER.md yazar
  python -X utf8 scripts/v2-envanter.py --kuru    # yalnız özet

Kaynak: harita/belgeler/v2-harita-envanter.csv (görsel eşlemesi, elle bakılmış açı/düzen), harita/<bolge>/*.json
(v1 mekanikleri) ve harita/<bolge>/izgara/*.json (ızgara durumu). "v2'de eklenecek mekanik" sütunu V2-KUYRUK.md §5
tablosundan (kullanıcı kararları); burada yeni kural uydurulmaz.
"""
import csv, glob, json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.chdir(ROOT)
BELGE = 'harita/belgeler/V2-ENVANTER.md'

# V2-KUYRUK.md §5: haritaya özgü eklenecekler. VAR olan mekanikler v1 sütununda; burada yalnız yeni/taşınacak not.
EK = {
    'kale-esas': 'YENİ: gece kapısı kademe 1–4 (`kapiGecidi`, kural 128 hazır; bağlama Aşama 2). İki ayrı harita: kare `kale-esas-kare` (31×24; gece kademeleri kale-ic-avlu-gece-kademe2–4 dosyaları) ve altıgen `kale-esas-altigen` (52×30; kademe 1–4)',
    'kale-ic-avlu': 'YENİ: gece kapısı kademe 2–4 (`kapiGecidi`, kural 128 hazır; bağlama Aşama 2)',
    'kale-baskini': 'taşı: gruplar, hedefler, nesneler, sefer bayrağı',
    'kale-taht-salonu': 'YENİ (yalnız veri): podyum 1, platform 2, merdivenler rampa',
    'kasaba-han-ici': 'YENİ (yalnız veri): merdiven + sahanlık 1, masa siperi, çift kanat kapı',
    'deniz-acik': 'ERTELENDİ (ACIK-DENIZ-DURUM.md)',
    'dag-karakol': 'taşı; `mora-oldu` kapısı Serüven aşamasında',
    'derinlikler-lav-salonu': 'taşı; `mora-oldu` kapısı Serüven aşamasında',
    'derinlikler-kripta-kaya-yuvarlama': 'YENİ: yuvarlanan kaya (önce ETKILESIM ve `rockRoll` kontrolü)',
    'derinlikler-kripta-donen-zemin': 'YENİ: tek yönlü portal bulmacası (19 portal)',
    'derinlikler-kripta-buz': 'YENİ: kayma bulmacası, ayrı 18×11 ızgara, çukurda DEX kurtulma + alt kat',
    'derinlikler-kripta-galeri-a': 'karar yok (kuyruk tablosunda geçmiyor)',
    'derinlikler-kripta-galeri-b': 'karar yok (kuyruk tablosunda geçmiyor)',
    'derinlikler-kripta-sahte-duvarlar': 'karar yok (kuyruk tablosunda geçmiyor)',
    'derinlikler-isinlanma-salonu': 'yeni harita; lav köprüsü; düğümü Serüven aşamasında',
    'volkan-hazine': 'yeni harita: portal (K53), hazine terası yüksekliği, iki köprü girişi, iskelet ve sütun engeli',
    'volkan': 'taşı; görünen ad "Lav Adaları" → "Lav Gölü"',
    'col-ejder-mezari': 'yalnız görsel + ızgara; etkileşimi Serüven aşamasında',
    'orman-aciklik': 'yeni harita (yalnız v2): Kadim Yeşil satırı; düğümü Serüven aşamasında',
    'dag-arena': 'seyirci katmanı (hazır, sürümsüz); zemin deseni yalnız görsel',
    'gemi': 'taşı: `floorLink`, çürük güverte, derin su; ambar su basması YENİ bağlama',
    'ada': 'taşı; kıyı/kayalık/plato yükseklik katmanı YENİ (yalnız veri)',
}
BIYOM_EK = {
    'buzul': 'taşı; hava yalnız `map.weather`’dan (kural 125)',
    'dag': 'taşı; hava yalnız `map.weather`’dan (kural 125)',
    'bataklik': 'taşı; zehir efekti; hava yalnız `map.weather`’dan (kural 125)',
    'orman': 'taşı', 'col': 'taşı', 'volkan': 'taşı (lav animasyonu hazır)', 'hapishane': 'taşı',
}
KAPSAM_DISI = {
    'derinlikler-mezar-labirenti': "kapsam dışı (3D'de kalır)",
    'dag': 'klasik; v2’de silinir (karar: Yeni Dağ paketi)',
}
YALNIZ_GORUNUM = {'mudNote', 'effects'}
BOLGE_SIRA = ['yerlesim', 'kale', 'sehir', 'dag', 'orman', 'buzul', 'bataklik', 'col', 'derinlikler', 'volkan', 'hapishane', 'deniz', 'yeralti']


def v1_oku():
    out = {}
    for f in glob.glob('harita/*/*.json'):
        f = f.replace('\\', '/')
        if f.split('/')[1] in ('belgeler', '_ortak'):
            continue
        d = json.load(open(f, encoding='utf8'))
        if isinstance(d, dict) and 'id' in d:
            out[d['id']] = d
    return out


def v1_mekanik(d):
    kural = []
    def ekle(liste):
        for r in liste or []:
            if r.get('id') and r['id'] not in kural and r['id'] not in YALNIZ_GORUNUM:
                kural.append(r['id'])
    ekle(d.get('rules'))
    nesne = list(d.get('objects') or [])
    for v in d.get('variants') or []:
        ekle(v.get('rules'))
        if v.get('objects'):
            nesne = nesne or v['objects']
    ek = []
    if nesne: ek.append(f"{len(nesne)} nesne")
    if d.get('groups'): ek.append(f"{len(d['groups'])} grup")
    if d.get('goals'): ek.append('hedef')
    if d.get('surfaces'): ek.append('yüzey')
    if d.get('heights') or any(v.get('heights') for v in d.get('variants') or []): ek.append('yükseklik')
    return ', '.join([f'`{k}`' for k in kural] + ek) or '—'


def aci(a, kimlik):
    if not a: return '—'
    n = int(a)
    if kimlik == 'deniz-acik': return f'yandan kesit (görsel {n}°)'
    return f"{'dik' if n >= 70 else 'izometrik' if n <= 40 else 'eğik'} ({n}°)"


def main():
    r = list(csv.DictReader(open('harita/belgeler/v2-harita-envanter.csv', encoding='utf8')))
    v1 = v1_oku()
    izgara = {}
    for f in glob.glob('harita/*/izgara/*.json'):
        d = json.load(open(f, encoding='utf8'))
        izgara[d['id']] = d
    gruplar = {}
    for x in r:
        gruplar.setdefault(x['kimlik'], []).append(x)

    satir, say = [], {'harita': 0, 'surum': 0, 'kademe': 0, 'gorselsiz': 0, 'yeni': 0, 'pilot': 0}
    for k, xs in gruplar.items():
        b = xs[0]['bolge']
        if k == 'beyaz-sehir-3d':  # diyorama, savaş haritası değil
            continue
        def tur(x):
            d = x['v2_durum']
            if not x['v2_gorsel']: return 'yok'
            if 'taslak / eski' in d: return 'taslak'
            if 'oyun haritası değil' in d: return 'diyorama'
            if 'alt durum' in d: return 'kademe'
            return 'ana'
        ana = [x for x in xs if tur(x) == 'ana']
        # Taht Salonu: eski tepeden görsel kullanılmaz (V2-HEX-IZGARA-GOREV), izometrik geçerli.
        if k == 'kale-taht-salonu': ana = [x for x in ana if 'izometrik' in x['v2_gorsel']]
        kademe = [x for x in xs if tur(x) == 'kademe']
        eksik = [x['varyant'] for x in xs if x['varyant'] and tur(x) == 'yok']
        if k == 'kale-ic-avlu': eksik = []  # gece = kademe görselleri
        if k == 'volkan': eksik = []        # uyuyan ejderha aynı görsel
        jsonlu = k in v1
        durum = KAPSAM_DISI.get(k)
        if not durum:
            if k in izgara: durum = f"pilot ızgara ({izgara[k]['izgara']['sutun']}×{izgara[k]['izgara']['satir']}, {izgara[k]['durum']})"
            elif k == 'dag-arena': durum = 'görsel sürümü v3 (seyirci katmanı buna bağlı)'
            elif ana or kademe: durum = 'görsel var, ızgara yok'
            else: durum = 'görsel yok'
        if eksik and (ana or kademe): durum += f"; görseli eksik: {', '.join(eksik)}"
        hepsi = ana or [x for x in xs if tur(x) == 'taslak' and k == 'dag-arena']
        ad = '<br>'.join(f"`{x['v2_gorsel']}`" for x in hepsi) or '—'
        if kademe: ad += f"<br>+ {len(kademe)} alt durum görseli"
        boy = '<br>'.join(dict.fromkeys(f"{x['v2_boyut']} ({x['v2_oran']})" for x in hepsi)) or '—'
        a = hepsi[0] if hepsi else None
        kapsam = k not in KAPSAM_DISI
        if kapsam:
            say['harita'] += 1
            say['surum'] += len(hepsi) if k != 'dag-arena' else 1
            # Kale İç Avlu gecesi yalnız kademe görselleriyle: bir versiyon sayılır.
            if k == 'kale-ic-avlu': say['surum'] += 1
            say['kademe'] += len(kademe)
            say['gorselsiz'] += 0 if hepsi else 1
            say['yeni'] += 0 if jsonlu else 1
            say['pilot'] += k in izgara
        ek = EK.get(k) or (BIYOM_EK.get(b) if jsonlu else None) or ('taşı' if jsonlu else 'belirlenmedi')
        if not kapsam: ek = '—'
        satir.append((BOLGE_SIRA.index(b), k, f"| `{k}` | {b} | {ad} | {boy} | {aci(a['v2_aci'], k) if a else '—'} | {a['v2_duzenli'] if a else '—'} | {'evet' if jsonlu else 'hayır (yeni)'} | {v1_mekanik(v1[k]) if jsonlu else '—'} | {ek} | {durum} |"))
    satir.sort()
    bas = f"""# V2 envanteri (V2-HARITA-MEKANIK Aşama 0)

Üretim: `python -X utf8 scripts/v2-envanter.py` (kaynak `v2-harita-envanter.csv`, harita ve ızgara JSON'ları; elle düzenlenmez). Görsel başına ayrıntı ve notlar: `V2-HARITA-ENVANTER.md` §6. Kullanıcı kararı 2026-12-12: yeni harita eklenmez, "100 harita" hedefi bırakıldı; envanter eldeki haritalarla kapanır. Sunaklar (26), Malek (7) ve Mezar Labirenti 3D'de: sayılmaz.

| ölçü | değer |
|---|---|
| kapsamdaki harita | {say['harita']} |
| v2 görseli olan harita | {say['harita'] - say['gorselsiz']} |
| v2 görseli olmayan harita | {say['gorselsiz']} |
| görselli versiyon (gündüz/gece; kademe ve taslak sayılmaz) | {say['surum']} |
| alt durum (kademe, kapı/portal) görseli | {say['kademe']} |
| v1 JSON'u olmayan (yeni) harita | {say['yeni']} |
| ızgara taslağı olan (pilot) | {say['pilot']} |

"Düzenli" = tek düz zemin düzlemi (dört köşe yeter); "hayır" = çok düzey, uçurum ya da düzensiz dış sınır (maske/rampa/yükseklik poligonu gerekir). "taşı" = v1 mekaniği aynen, koordinatları `npm run v2-koordinat` ile v2 ızgarasına.

| kimlik | bölge | v2 görseli (`assets-ham/harita-v2/`) | boyut (oran) | açı | düzenli | v1 JSON | v1 mekanikleri | v2'de eklenecek | durum |
|---|---|---|---|---|---|---|---|---|---|
"""
    print(say)
    if '--kuru' in sys.argv: return
    open(BELGE, 'w', encoding='utf8', newline='\n').write(bas + '\n'.join(s for _, _, s in satir) + '\n')


main()
