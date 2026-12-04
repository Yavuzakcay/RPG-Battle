# KANCA-122 eşya taraması (A1d)

Kural sürümü 122'nin iki düzeltmesinden davranışı değişen eşyalar. Üretici: `npx vite-node scripts/kanca122-tara.ts`.
121 ve altı savaş (eski kayıt, replay) eski davranışta kalır. Eşya ve güç sayıları değişmedi.

## A1b: bağlı silah süzgeci (18 ilkel)

Silaha bağlanan eşyanın (`data/esya-silah-bagi.json`) isabet ilkelleri yalnız bağlı silahla. Tek silahla savaşan karakterde fark yok;
ikinci silah, yan el, Unarmed Strike ya da büyü saldırısı artık eşyanın gücünü tetiklemez.

| Eşya | Katman | Güç (ilkel) | Önce | Sonra | Etki |
|---|---|---|---|---|---|
| Giantbreaker Blade (Devkıran Pala) | s110 | ekHasar 1d8 slashing koşul hedefBoyut:L | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Seeping Knife (Sızıntı Bıçağı) | s110 | ekHasar 1d8 piercing koşul kritik | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Spellbreaker Battleaxe (Büyü Kıran Balta) | s110 | ekHasar 1d4 slashing koşul yariCan | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Tidecaller Trident (Dalga Zıpkını) | s110 | ekHasar 1d8 lightning | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Skylight Longbow (Gök Işığı Uzun Yayı) | s110 | ekHasar 2d6 radiant | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Mirefang Scimitar (Bataklık Dişi Palası) | s110 | ekHasar 1d4 poison koşul hedefDurum:Poisoned | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Webrender Longsword (Ağkesen Uzun Kılıç) | s110 | ekHasar 1d6 poison koşul hedefDurum:Restrained/Grappled | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Sunstar Morningstar (Kutsal Yıldız Gürzü) | s110 | ekHasar 1d6 radiant koşul hedefTur:undead | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Vaulting Pike (Sıçrama Kargısı) | s110 | ekHasar 1d4 piercing koşul hedefTur:monstrosity | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Crimson Whisper (Kırmızı Fısıltı) | s110 | ekHasar 1d8 piercing koşul avantajli | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Crimson Whisper (Kırmızı Fısıltı) | s110 | ekHasar 1d4 piercing koşul avantajli, hedefYariCan | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Ambusher's Shortsword (Pusu Kısa Kılıcı) | s110 | ekHasar 1d6 necrotic koşul hedefOynamadi | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Sorrowthorn Dagger (Keder Hançeri) | s110 | ekHasar 1d6 necrotic koşul hedefDurum:Paralyzed/Unconscious | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Sorrowthorn Dagger (Keder Hançeri) | s110 | ekHasar 6 piercing koşul kritik | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Mindrend Shortsword (Akıl Kıran Kısa Kılıç) | s110 | ekHasar 1d6 psychic koşul avantajli | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Banshee's Wail Shortbow (Yakarış Uzun Yayı) | s110 | ekHasar 1d4 psychic koşul hedefDurum:Frightened | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Under Flame (Alevaltı) | s110 | ekHasar 2d10 necrotic koşul hedefYariCan | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |
| Bükrek Blade (Bükrek Kılıcı) | s110 | ekHasar 2d10 acid koşul hedefBoyut:H | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |

## A1a: isabet sonrası ilkellerde kritik (0 ilkel)

`durumUygula`, `zarEtkisi`, `isaret` ve öteki isabet sonrası ilkeller `kritik` koşulunu görür (önceden hep yanlış sayılıyordu;
`ekHasar` ve `zarDegistir` zaten görüyordu).

| Eşya | Katman | Güç (ilkel) | Önce | Sonra | Etki |
|---|---|---|---|---|---|
| (yok) | | | | | |
