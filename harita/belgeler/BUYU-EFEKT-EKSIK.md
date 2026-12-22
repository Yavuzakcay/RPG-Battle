# Efekt bağlaması olmayan SRD büyüleri (gece kuyruğu Aşama 3c)

`node scripts/buyu-efekt-eksik.mjs` üretir (salt okuma). Ölçüt: savaşta kullanılan (savaş dışı olmayan) büyünün kimliği
`data/efekt-baglama.json`'ın `buyu`, `zemin`, `auraBuyu`, `rozetBuyu`, `konturBuyu`, `cagirRenk`, `etkiHalka` tablolarının hiçbirinde yok. Genel bağlamalar (hasar türüne göre
darbe, iyileştirme, ışınlanma, çağırma, koruma, durum halkası) bu büyülerde de çalışabilir; liste yalnız büyüye özgü bağlamanın
olmadığını gösterir. Görsel üretilmedi, bağlama eklenmedi.

Toplam: 17 büyü (süren etkili 12, anlık 5); bağlı büyü kimliği 214.

## Süren etki ya da alan bırakanlar (rozet/halka/zemin adayı)

| Büyü | Sv | Mekanik türü |
|---|---:|---|
| Fog Cloud (`fog-cloud`) | 1 | zone |
| Dragon's Breath (`dragons-breath`) | 2 | effect |
| Web (`web`) | 2 | save |
| Wind Wall (`wind-wall`) | 3 | zone |
| Wall of Fire (`wall-of-fire`) | 4 | save |
| Modify Memory (`modify-memory`) | 5 | effect |
| Wall of Force (`wall-of-force`) | 5 | zone |
| Wall of Stone (`wall-of-stone`) | 5 | zone |
| Blade Barrier (`blade-barrier`) | 6 | save |
| Wall of Ice (`wall-of-ice`) | 6 | save |
| Wall of Thorns (`wall-of-thorns`) | 6 | save |
| Prismatic Wall (`prismatic-wall`) | 9 | zone |

## Anlık (mermi/ışın/darbe adayı)

| Büyü | Sv | Mekanik türü |
|---|---:|---|
| Burning Hands (`burning-hands`) | 1 | save |
| Giant Insect (`giant-insect`) | 4 | summon |
| Stone Shape (`stone-shape`) | 4 | utility |
| Cone of Cold (`cone-of-cold`) | 5 | save |
| Passwall (`passwall`) | 5 | utility |
