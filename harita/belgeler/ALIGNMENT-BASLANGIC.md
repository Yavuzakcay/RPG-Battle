# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 12.6 | 9.9 | 2.3 | 18.3 | 41.3 | 10.3 | 0.7 | 2.1 | 2.5 | **41.3** | 0.1 |
| ×0.7 | 17.9 | 10.9 | 4.9 | 19.3 | 25.8 | 12.2 | 0.9 | 3.2 | 4.9 | **25.8** | 5.4 |
| ×1 | 23.1 | 10.8 | 8.3 | 17.9 | 13.6 | 12.5 | 2.2 | 3.7 | 7.8 | **13.6** | 32.7 |
| ×1.8 | 28.6 | 9.4 | 12.4 | 13.7 | 6.3 | 9.2 | 5.6 | 4.3 | 10.6 | **6.3** | 91.9 |
| ×3 | 29.7 | 8.6 | 14.3 | 10.4 | 4.4 | 7.7 | 8.5 | 4.7 | 11.6 | **4.4** | 99.8 |

Kombinasyon sayısı (çarpandan bağımsız): 93366.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.

## Ekseninin ucundaki 16 alt sınıfla başlangıç (×0,7)

| Alt sınıf | Eksen | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | Kendi ekseni ±100 % | Herhangi eksen ±100 % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| zafer-yemini | tevazu −100 | 72.9 | 5.0 | 0.0 | 19.8 | 2.3 | 0.0 | 0.0 | 0.0 | 0.0 | 0.3 | 11.1 |
| kefaret-yemini | tevazu +100 | 92.7 | 7.3 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 36.5 | 36.6 |
| thief | comertlik −100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 3.1 | 0.0 | 11.1 | 85.8 | 78.2 | 78.2 |
| melek | comertlik +100 | 2.3 | 14.4 | 5.3 | 9.3 | 46.4 | 22.2 | 0.0 | 0.0 | 0.1 | 0.1 | 0.1 |
| illuzyonist | sevgi −100 | 0.0 | 0.0 | 0.0 | 0.0 | 5.0 | 3.7 | 1.0 | 39.7 | 50.6 | 6.0 | 8.5 |
| yakamoz-alani | sevgi +100 | 68.1 | 31.2 | 0.3 | 0.1 | 0.3 | 0.0 | 0.0 | 0.0 | 0.0 | 7.7 | 8.4 |
| path-of-the-berserker | merhamet −100 | 0.0 | 0.0 | 1.1 | 0.0 | 15.7 | 67.7 | 0.0 | 1.1 | 14.4 | 26.2 | 27.8 |
| azizlik-disiplini | merhamet +100 | 33.6 | 5.4 | 0.0 | 48.4 | 12.5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.9 | 2.6 |
| imza_dunganga | gayret −100 | 0.0 | 0.0 | 0.0 | 0.1 | 14.1 | 12.0 | 2.1 | 36.2 | 35.5 | 0.0 | 3.8 |
| demirci-alani | gayret +100 | 66.2 | 29.2 | 0.3 | 2.0 | 2.3 | 0.0 | 0.0 | 0.0 | 0.0 | 23.2 | 23.9 |
| ilkelligin-yolu | itidal −100 | 0.0 | 1.7 | 0.6 | 2.7 | 43.2 | 37.7 | 0.1 | 6.7 | 7.3 | 0.0 | 2.0 |
| circle-of-the-land | itidal +100 | 27.1 | 59.0 | 11.8 | 0.0 | 1.4 | 0.7 | 0.0 | 0.0 | 0.0 | 21.7 | 22.2 |
| arzu-koleji | iffet −100 | 0.3 | 21.8 | 22.5 | 0.7 | 22.9 | 31.8 | 0.0 | 0.0 | 0.0 | 3.6 | 5.0 |
| oath-of-devotion | iffet +100 | 100.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.3 | 59.7 |
| cift-dikis | cesaret −100 | 2.1 | 0.4 | 0.0 | 52.3 | 33.2 | 1.0 | 5.4 | 5.3 | 0.3 | 0.0 | 0.9 |
| samuray | cesaret +100 | 22.2 | 14.1 | 0.1 | 35.6 | 26.8 | 1.1 | 0.0 | 0.0 | 0.0 | 34.9 | 36.2 |
| **16'sı** | | 30.5 | 11.8 | 2.6 | 10.7 | 14.1 | 11.3 | 0.5 | 6.3 | 12.1 | | 20.4 |
