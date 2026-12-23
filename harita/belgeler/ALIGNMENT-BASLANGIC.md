# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 13.0 | 9.9 | 2.1 | 18.5 | 41.2 | 9.9 | 0.7 | 2.1 | 2.6 | **41.2** | 0.2 |
| ×0.7 | 18.3 | 10.8 | 4.5 | 19.3 | 26.1 | 11.7 | 1.0 | 3.3 | 5.0 | **26.1** | 5.4 |
| ×1 | 23.8 | 10.6 | 7.8 | 17.8 | 13.6 | 12.2 | 2.4 | 3.8 | 8.0 | **13.6** | 32.5 |
| ×1.8 | 29.2 | 9.2 | 11.6 | 13.6 | 6.4 | 9.0 | 5.5 | 4.5 | 10.9 | **6.4** | 91.6 |
| ×3 | 30.5 | 8.4 | 13.4 | 10.3 | 4.4 | 7.6 | 8.4 | 4.9 | 12.0 | **4.4** | 99.8 |

Kombinasyon sayısı (çarpandan bağımsız): 72618.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.

## Ekseninin ucundaki 16 alt sınıfla başlangıç (×0,7)

| Alt sınıf | Eksen | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | Kendi ekseni ±100 % | Herhangi eksen ±100 % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| zafer-yemini | tevazu −100 | 72.7 | 4.2 | 0.0 | 20.9 | 2.2 | 0.0 | 0.0 | 0.0 | 0.0 | 0.2 | 13.2 |
| kefaret-yemini | tevazu +100 | 93.6 | 6.4 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 38.6 | 38.8 |
| thief | comertlik −100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 3.5 | 0.0 | 10.6 | 85.9 | 75.3 | 75.3 |
| melek | comertlik +100 | 2.6 | 14.8 | 4.2 | 8.6 | 46.9 | 22.7 | 0.0 | 0.0 | 0.2 | 0.2 | 0.2 |
| illuzyonist | sevgi −100 | 0.0 | 0.0 | 0.0 | 0.0 | 6.2 | 3.1 | 1.3 | 40.1 | 49.3 | 6.2 | 9.0 |
| yakamoz-alani | sevgi +100 | 68.9 | 30.2 | 0.4 | 0.2 | 0.4 | 0.0 | 0.0 | 0.0 | 0.0 | 7.0 | 7.9 |
| path-of-the-berserker | merhamet −100 | 0.0 | 0.0 | 1.5 | 0.0 | 14.8 | 67.0 | 0.0 | 1.3 | 15.4 | 27.1 | 28.8 |
| azizlik-disiplini | merhamet +100 | 34.8 | 4.6 | 0.0 | 48.2 | 12.5 | 0.0 | 0.0 | 0.0 | 0.0 | 1.1 | 2.7 |
| imza_dunganga | gayret −100 | 0.0 | 0.0 | 0.0 | 0.2 | 15.2 | 10.6 | 2.7 | 36.8 | 34.4 | 0.0 | 3.8 |
| demirci-alani | gayret +100 | 66.7 | 27.7 | 0.4 | 2.4 | 2.9 | 0.0 | 0.0 | 0.0 | 0.0 | 21.8 | 22.5 |
| ilkelligin-yolu | itidal −100 | 0.0 | 2.2 | 0.5 | 3.5 | 42.5 | 35.9 | 0.2 | 7.1 | 8.1 | 0.0 | 2.2 |
| circle-of-the-land | itidal +100 | 26.0 | 61.0 | 10.3 | 0.0 | 1.8 | 0.9 | 0.0 | 0.0 | 0.0 | 18.7 | 19.4 |
| arzu-koleji | iffet −100 | 0.4 | 23.1 | 20.1 | 0.9 | 23.3 | 32.2 | 0.0 | 0.0 | 0.0 | 3.5 | 4.9 |
| oath-of-devotion | iffet +100 | 100.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.4 | 59.0 |
| cift-dikis | cesaret −100 | 2.6 | 0.5 | 0.0 | 52.6 | 31.3 | 0.9 | 5.9 | 6.0 | 0.2 | 0.0 | 0.9 |
| samuray | cesaret +100 | 23.3 | 12.6 | 0.2 | 35.9 | 27.1 | 0.9 | 0.0 | 0.0 | 0.0 | 38.1 | 39.2 |
| **16'sı** | | 30.7 | 11.7 | 2.3 | 10.8 | 14.2 | 11.1 | 0.6 | 6.4 | 12.1 | | 20.5 |
