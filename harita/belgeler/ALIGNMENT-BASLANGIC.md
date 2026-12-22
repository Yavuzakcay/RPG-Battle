# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 13.2 | 10.2 | 2.0 | 21.0 | 37.6 | 8.8 | 0.7 | 3.3 | 3.2 | **37.6** | 0.4 |
| ×0.7 | 18.7 | 10.7 | 4.2 | 20.5 | 22.9 | 10.0 | 1.7 | 5.1 | 6.2 | **22.9** | 7.5 |
| ×1 | 24.3 | 9.9 | 7.0 | 18.3 | 11.3 | 9.7 | 4.4 | 5.8 | 9.2 | **11.3** | 39.2 |
| ×1.8 | 28.7 | 8.9 | 9.6 | 14.3 | 6.2 | 7.8 | 7.4 | 5.5 | 11.6 | **6.2** | 94.6 |
| ×3 | 30.7 | 7.9 | 11.4 | 11.0 | 4.1 | 6.6 | 10.0 | 5.5 | 12.8 | **4.1** | 99.9 |

Kombinasyon sayısı (çarpandan bağımsız): 62244.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.

## Ekseninin ucundaki 16 alt sınıfla başlangıç (×0,7)

| Alt sınıf | Eksen | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | Kendi ekseni ±100 % | Herhangi eksen ±100 % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| zafer-yemini | tevazu −100 | 65.4 | 4.1 | 0.0 | 26.5 | 4.1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.4 | 16.7 |
| kefaret-yemini | tevazu +100 | 90.4 | 7.1 | 0.0 | 1.5 | 1.1 | 0.0 | 0.0 | 0.0 | 0.0 | 34.6 | 37.2 |
| thief | comertlik −100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.2 | 5.8 | 0.0 | 13.2 | 80.8 | 72.2 | 72.2 |
| melek | comertlik +100 | 1.7 | 16.0 | 6.2 | 11.8 | 45.3 | 15.0 | 0.0 | 0.2 | 3.8 | 1.1 | 1.3 |
| illuzyonist | sevgi −100 | 0.0 | 0.0 | 0.0 | 0.0 | 9.2 | 5.1 | 1.5 | 41.2 | 42.9 | 5.3 | 15.0 |
| yakamoz-alani | sevgi +100 | 69.7 | 22.6 | 0.6 | 1.9 | 4.9 | 0.2 | 0.0 | 0.0 | 0.0 | 7.9 | 13.2 |
| path-of-the-berserker | merhamet −100 | 0.0 | 0.0 | 4.3 | 0.0 | 19.2 | 53.0 | 0.0 | 2.8 | 20.7 | 34.6 | 36.3 |
| azizlik-disiplini | merhamet +100 | 30.8 | 4.1 | 0.0 | 52.1 | 11.5 | 0.0 | 0.4 | 1.1 | 0.0 | 6.6 | 9.2 |
| imza_dunganga | gayret −100 | 0.0 | 0.0 | 0.0 | 0.9 | 15.8 | 9.8 | 3.8 | 38.0 | 31.6 | 0.0 | 10.3 |
| demirci-alani | gayret +100 | 65.2 | 20.7 | 0.2 | 6.4 | 6.8 | 0.6 | 0.0 | 0.0 | 0.0 | 22.4 | 25.0 |
| ilkelligin-yolu | itidal −100 | 0.0 | 3.4 | 1.5 | 4.5 | 39.1 | 26.5 | 1.1 | 10.7 | 13.2 | 0.4 | 4.5 |
| circle-of-the-land | itidal +100 | 32.3 | 47.4 | 9.0 | 0.9 | 6.4 | 4.1 | 0.0 | 0.0 | 0.0 | 19.9 | 20.7 |
| arzu-koleji | iffet −100 | 0.4 | 23.3 | 18.4 | 1.1 | 27.1 | 29.3 | 0.0 | 0.0 | 0.4 | 10.9 | 13.5 |
| oath-of-devotion | iffet +100 | 100.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.1 | 62.2 |
| cift-dikis | cesaret −100 | 3.8 | 1.1 | 0.0 | 49.8 | 23.7 | 0.9 | 10.0 | 9.0 | 1.7 | 0.0 | 1.1 |
| samuray | cesaret +100 | 21.6 | 10.3 | 0.4 | 39.5 | 25.0 | 1.7 | 0.0 | 1.1 | 0.4 | 37.6 | 38.9 |
| **16'sı** | | 30.1 | 10.0 | 2.5 | 12.3 | 15.0 | 9.5 | 1.1 | 7.3 | 12.2 | | 23.6 |
