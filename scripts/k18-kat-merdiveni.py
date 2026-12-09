"""Kuyruk 18 H4 + DERINLIKLER-BAGLA + DERINLIKLER-GERI-AL: Derinlikler kat bağları (savaş içi kat değişimi, `floorLink`
kuralı; kural sürümü 15). Bir haritada birden çok `floorLink` olabilir (her biri ayrı `at`; motor `floors.ts` `floorLinksOf`);
`bayrak`lı bağ yalnız savaşın bayrakları onu içerince vardır. derinlikler-haritalar.py sonrası çalıştırılır (bütün floorLink
kurallarını yeniler). Koordinatlar 1 tabanlı [sütun, satır].

DERINLIKLER-GERI-AL: Maden Ocağı, Mezar Labirenti ve Mantar Mağarası eski görsel ve zeminde (uçlar eski zemine göre; yeni
görseller gelince ayrı işte yeniden yerleşecek), Lav Salonu v2 görselinde.
  Maden Ocağı merdiven 15,9–16,9 → Mezar Labirenti batı (2–4,8–9)   GEÇİCİ floorLink (ETKILESIM-1: raylı maden arabası)
  Mezar Labirenti batı 2,8–2,9 → Maden Ocağı merdiven altı
  Mezar Labirenti doğu kapısı 31,14–31,15 ↔ Mantar Mağarası batı başlangıcı 1,8–1,9
  Maden Ocağı sol üst köşe duvarı 2,2 ↔ Lav Salonu doğu rün kapısı 21,6   (bayrak `mora-oldu`)
"""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'harita', 'derinlikler')
def link(to, at, arrive, note, **kw):
  return {"id": "floorLink", "surum": 15, "to": to, "toVariant": "varsayilan", "at": at, "arrive": arrive, **kw, "note": note}
LINKS = {
  'derinlikler-magara-karakol': [
    link('derinlikler-mezar-labirenti', [[15, 9], [16, 9]], [[2, 8], [2, 9], [3, 8], [3, 9], [4, 8], [4, 9]],
      "Kuyruk 18 H4: basamaklar alt kata (Mezar Labirenti) iner; ilk inişte üç iskelet ve bir gulyabani. GEÇİCİ floorLink: ETKILESIM-1'de raylı maden arabası.",
      enemies={"skeleton": 3, "ghoul": 1}),
    link('derinlikler-lav-salonu', [[2, 2]], [[20, 6], [20, 5], [20, 7], [19, 6], [19, 5], [19, 7]],
      "DERINLIKLER-GERI-AL: sol üst köşe duvarı Lav Salonu'nun doğu rün kapısına; yalnız Mora ölünce (`mora-oldu`).",
      bayrak="mora-oldu"),
  ],
  'derinlikler-mezar-labirenti': [
    link('derinlikler-magara-karakol', [[2, 8], [2, 9]], [[14, 10], [15, 10], [16, 10], [17, 10], [18, 10], [19, 10]],
      "Kuyruk 18 H4: batı girişindeki merdiven Maden Ocağı'na çıkar."),
    link('derinlikler-mantar-magarasi', [[31, 14], [31, 15]], [[1, 9], [1, 8], [2, 9], [1, 10], [3, 9], [2, 10]],
      "DERINLIKLER-BAGLA: doğu kapısı Mantar Mağarası'nın batı girişine."),
  ],
  'derinlikler-mantar-magarasi': [
    link('derinlikler-mezar-labirenti', [[1, 8], [1, 9]], [[30, 15], [29, 15], [30, 14], [28, 15], [27, 15], [31, 13]],
      "DERINLIKLER-BAGLA: batı girişi Mezar Labirenti'nin doğu kapısına."),
  ],
  'derinlikler-lav-salonu': [
    link('derinlikler-magara-karakol', [[21, 6]], [[3, 3], [4, 3], [3, 4], [4, 4], [5, 3], [2, 5]],
      "DERINLIKLER-BAGLA: doğu rün kapısı Maden Ocağı'nın sol üst köşesine; yalnız Mora ölünce (`mora-oldu`).",
      bayrak="mora-oldu"),
  ],
}
for ad, rules in LINKS.items():
  p = os.path.join(ROOT, ad + '.json')
  m = json.load(open(p, encoding='utf8'))
  for v in m['variants']:
    v['rules'] = [r for r in v.get('rules', []) if r.get('id') != 'floorLink'] + rules
  open(p, 'w', encoding='utf8').write(json.dumps(m, ensure_ascii=False, indent=1) + '\n')
  print(ad, len(rules))
