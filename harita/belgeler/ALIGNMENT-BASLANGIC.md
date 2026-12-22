# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 12.9 | 10.1 | 2.1 | 21.2 | 37.8 | 8.9 | 0.7 | 3.3 | 3.1 | **37.8** | 0.3 |
| ×0.7 | 18.4 | 10.6 | 4.2 | 20.7 | 23.0 | 10.1 | 1.8 | 5.1 | 6.1 | **23.0** | 7.4 |
| ×1 | 24.0 | 9.9 | 7.0 | 18.6 | 11.3 | 9.6 | 4.5 | 5.9 | 9.2 | **11.3** | 39.0 |
| ×1.8 | 28.5 | 8.8 | 9.6 | 14.4 | 6.3 | 7.8 | 7.4 | 5.5 | 11.7 | **6.3** | 94.7 |
| ×3 | 30.6 | 7.9 | 11.3 | 11.1 | 4.1 | 6.6 | 10.1 | 5.6 | 12.9 | **4.1** | 99.9 |

Kombinasyon sayısı (çarpandan bağımsız): 62244.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.

## Ekseninin ucundaki 16 alt sınıfla başlangıç (×0,7)

| Alt sınıf | Eksen | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | Kendi ekseni ±100 % | Herhangi eksen ±100 % |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| zafer-yemini | tevazu −100 | 65.4 | 4.1 | 0.0 | 26.5 | 4.1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.4 | 16.7 |
| kefaret-yemini | tevazu +100 | 90.4 | 7.1 | 0.0 | 1.5 | 1.1 | 0.0 | 0.0 | 0.0 | 0.0 | 34.6 | 37.2 |
| fiend-patron | comertlik −100 | 0.0 | 0.0 | 0.0 | 0.0 | 3.4 | 1.9 | 1.9 | 48.5 | 44.2 | 33.8 | 34.8 |
| life-domain | comertlik +100 | 87.0 | 13.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 12.8 | 22.6 |
| illuzyonist | sevgi −100 | 0.0 | 0.0 | 0.0 | 0.0 | 9.2 | 5.1 | 1.5 | 41.2 | 42.9 | 5.3 | 15.0 |
| yakamoz-alani | sevgi +100 | 69.7 | 22.6 | 0.6 | 1.9 | 4.9 | 0.2 | 0.0 | 0.0 | 0.0 | 7.9 | 13.2 |
| intikam-yemini | merhamet −100 | 68.2 | 3.2 | 0.0 | 25.2 | 3.4 | 0.0 | 0.0 | 0.0 | 0.0 | 0.6 | 9.8 |
| azizlik-disiplini | merhamet +100 | 30.8 | 4.1 | 0.0 | 52.1 | 11.5 | 0.0 | 0.4 | 1.1 | 0.0 | 6.6 | 9.2 |
| imza_dunganga | gayret −100 | 0.0 | 0.0 | 0.0 | 0.9 | 15.8 | 9.8 | 3.8 | 38.0 | 31.6 | 0.0 | 10.3 |
| hattat-ogretisi | gayret +100 | 16.9 | 11.8 | 1.3 | 35.9 | 28.2 | 3.8 | 0.0 | 1.3 | 0.9 | 53.6 | 53.8 |
| curuyus-cemberi | itidal −100 | 6.8 | 11.8 | 1.3 | 27.4 | 38.5 | 8.8 | 0.0 | 2.6 | 3.0 | 0.0 | 0.2 |
| circle-of-the-land | itidal +100 | 32.3 | 47.4 | 9.0 | 0.9 | 6.4 | 4.1 | 0.0 | 0.0 | 0.0 | 19.9 | 20.7 |
| arzu-koleji | iffet −100 | 0.4 | 23.3 | 18.4 | 1.1 | 27.1 | 29.3 | 0.0 | 0.0 | 0.4 | 10.9 | 13.5 |
| oath-of-devotion | iffet +100 | 100.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.1 | 62.2 |
| karanlik-disiplini | cesaret −100 | 4.9 | 0.0 | 0.0 | 63.2 | 7.9 | 0.0 | 17.5 | 6.4 | 0.0 | 6.4 | 9.2 |
| samuray | cesaret +100 | 21.6 | 10.3 | 0.4 | 39.5 | 25.0 | 1.7 | 0.0 | 1.1 | 0.4 | 37.6 | 38.9 |
| **16'sı** | | 37.1 | 9.9 | 1.9 | 17.3 | 11.7 | 4.0 | 1.6 | 8.8 | 7.7 | | 23.0 |
