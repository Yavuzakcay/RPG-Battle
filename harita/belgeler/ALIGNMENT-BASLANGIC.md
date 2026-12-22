# Alignment başlangıç karesi dağılımı (SD12)

Üretim: `npx vite-node scripts/alignment-baslangic.ts`. Kombinasyon = sınıf × geçmiş × alt sınıf (tablodaki alt sınıflar + alt sınıf yok) × ırk/soy. Eksen başına kırpma ±100, Düzen dört, İyilik sekiz eksenin ortalaması, etiket eşiği 12, histerezis 3; ayarlar `data/hizalanma.json` `katkiCarpani`, `esik`.

| Çarpan | Lawful Good | Neutral Good | Chaotic Good | Lawful Neutral | True Neutral | Chaotic Neutral | Lawful Evil | Neutral Evil | Chaotic Evil | TN % | En az bir eksen ±100 % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ×0.5 | 12.8 | 9.9 | 2.1 | 21.3 | 38.2 | 9.0 | 0.7 | 3.0 | 2.9 | **38.2** | 0.2 |
| ×0.7 | 18.4 | 10.6 | 4.2 | 20.8 | 23.2 | 10.3 | 1.7 | 4.9 | 5.9 | **23.2** | 5.9 |
| ×1 | 24.1 | 9.9 | 7.1 | 18.5 | 11.4 | 9.8 | 4.5 | 5.7 | 9.0 | **11.4** | 35.5 |
| ×1.8 | 28.6 | 8.9 | 9.6 | 14.3 | 6.3 | 7.9 | 7.4 | 5.4 | 11.5 | **6.3** | 94.4 |
| ×3 | 30.7 | 7.9 | 11.3 | 11.0 | 4.1 | 6.7 | 10.0 | 5.5 | 12.8 | **4.1** | 99.9 |

Kombinasyon sayısı (çarpandan bağımsız): 62244.

**Seçilen ayar: ×0.7 ve etiket eşiği 12** (kullanıcı kararı 2026-12-22; önce ×3 ve eşik 34). Son sütun: başlangıçta en az bir ekseni ±100 kırpmasına dayanan (o yönde ilerleyemeyen) kombinasyonlar.
