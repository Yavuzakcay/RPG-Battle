# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 13.3 | 9.7 | 2.0 | 19.3 | 40.9 | 9.3 | 0.7 | 2.2 | 2.6 | **40.9** | 0.2 |
| ×0.7 | 18.6 | 10.7 | 4.3 | 20.1 | 25.8 | 11.1 | 1.0 | 3.5 | 4.9 | **25.8** | 5.6 |
| ×1 | 24.3 | 10.5 | 7.3 | 18.4 | 13.4 | 11.6 | 2.5 | 4.1 | 8.0 | **13.4** | 33.1 |
| ×1.8 | 29.7 | 9.0 | 11.0 | 13.9 | 6.5 | 8.7 | 5.8 | 4.7 | 10.7 | **6.5** | 91.9 |
| ×3 | 31.0 | 8.3 | 12.7 | 10.5 | 4.4 | 7.3 | 8.8 | 5.1 | 11.8 | **4.4** | 99.8 |

Kombinasyon sayısı (çarpandan bağımsız): 67431.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.

## Ekseninin ucundaki 16 alt sınıfla başlangıç (×0,7)

| Alt sınıf | Eksen | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | Kendi ekseni ±100 % | Herhangi eksen ±100 % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| zafer-yemini | tevazu −100 | 72.0 | 4.1 | 0.0 | 21.7 | 2.2 | 0.0 | 0.0 | 0.0 | 0.0 | 0.2 | 13.6 |
| kefaret-yemini | tevazu +100 | 93.7 | 6.3 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 35.3 | 35.5 |
| thief | comertlik −100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 3.7 | 0.0 | 11.4 | 84.8 | 74.4 | 74.4 |
| melek | comertlik +100 | 2.8 | 15.0 | 3.9 | 9.3 | 46.9 | 21.9 | 0.0 | 0.0 | 0.2 | 0.2 | 0.2 |
| illuzyonist | sevgi −100 | 0.0 | 0.0 | 0.0 | 0.0 | 6.7 | 3.2 | 1.4 | 42.0 | 46.7 | 5.3 | 8.3 |
| yakamoz-alani | sevgi +100 | 70.2 | 28.8 | 0.4 | 0.2 | 0.4 | 0.0 | 0.0 | 0.0 | 0.0 | 7.3 | 7.9 |
| path-of-the-berserker | merhamet −100 | 0.0 | 0.0 | 1.6 | 0.0 | 16.0 | 65.1 | 0.0 | 1.4 | 16.0 | 28.6 | 30.2 |
| azizlik-disiplini | merhamet +100 | 34.7 | 3.9 | 0.0 | 49.5 | 11.8 | 0.0 | 0.0 | 0.0 | 0.0 | 1.0 | 2.8 |
| imza_dunganga | gayret −100 | 0.0 | 0.0 | 0.0 | 0.2 | 16.0 | 9.3 | 3.0 | 38.3 | 33.3 | 0.0 | 4.1 |
| demirci-alani | gayret +100 | 67.9 | 26.0 | 0.4 | 2.6 | 3.2 | 0.0 | 0.0 | 0.0 | 0.0 | 22.1 | 22.9 |
| ilkelligin-yolu | itidal −100 | 0.0 | 2.4 | 0.6 | 3.7 | 43.8 | 33.1 | 0.2 | 7.7 | 8.5 | 0.0 | 2.4 |
| circle-of-the-land | itidal +100 | 28.0 | 60.2 | 8.9 | 0.0 | 2.0 | 1.0 | 0.0 | 0.0 | 0.0 | 19.5 | 20.3 |
| arzu-koleji | iffet −100 | 0.4 | 24.3 | 18.3 | 1.0 | 24.5 | 31.6 | 0.0 | 0.0 | 0.0 | 3.6 | 5.1 |
| oath-of-devotion | iffet +100 | 100.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.4 | 60.4 |
| cift-dikis | cesaret −100 | 2.8 | 0.6 | 0.0 | 53.8 | 29.0 | 1.0 | 6.3 | 6.3 | 0.2 | 0.0 | 1.0 |
| samuray | cesaret +100 | 23.7 | 11.4 | 0.2 | 37.3 | 26.4 | 1.0 | 0.0 | 0.0 | 0.0 | 38.7 | 39.8 |
| **16'sı** | | 31.0 | 11.4 | 2.1 | 11.2 | 14.3 | 10.7 | 0.7 | 6.7 | 11.9 | | 20.5 |
