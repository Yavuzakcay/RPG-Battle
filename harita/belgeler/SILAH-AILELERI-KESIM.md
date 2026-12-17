# Sınıf silahı aileleri: ikon kesim görevi (kullanıcıda, yerelde)

Görev SILAH-AILELERI (PR 3a/3b). Ham ikon sayfaları depoda değil, kullanıcının yerel diskinde; kesim bulutta yapılamadı. Aile eşyaları ve İlkel
Element Taşları ikonsuz birleşti (`data/esya-ikonsuz-izin.json` grubu `silah-aileleri-154`; galeri testi bu listeyle geçer). İkonlarda yuva
çizilmez; takılı taşın ışıması kodla (`src/ui/stoneGlow.ts`).

## Adımlar (PowerShell)

1. Ham sayfaları `assets-ham/esya/` altına koy (manifestteki `dosya` adıyla; zemin yeşil ya da macenta, köşeden seçilir).
2. `data/katalog-ikon-sayfalar.json` `sayfalar` dizisine her sayfa için bir kayıt ekle; `ogeler` sayfadaki sırayla (sol → sağ, yukarı → aşağı),
   kimlik aşağıdaki tablodan:

   ```json
   { "dosya": "aile-bumerang.jpg", "kolon": 4, "satir": 2, "ogeler": [
     { "id": "boomerang-l1", "ad": "Hunter's Boomerang" }, { "id": "boomerang-l2", "ad": "Steel Boomerang" } ] }
   ```

   Sayfa düzeni (kolon × satır) senin sayfanın düzeni; 7'den az hücre boş kalırsa `ogeler` 7 öğeyle biter.
3. Kes ve denetle:

```powershell
npm run esya-ikon -- --sayfa aile-bumerang.jpg
```

```powershell
node scripts/katalog-ikon-kusur.mjs
```

4. İkonu kesilen kimlikleri izin listesinden düşür ve eşlemeyi yenile (üretici yalnız `public/esya/<kimlik>.webp` olmayanları listede tutar):

```powershell
node scripts/esya-aileleri.mjs
```

```powershell
npm run dd-gorsel
```

5. Denetim:

```powershell
npx vitest run src/ui/galeri src/dungeondex/gorselEsleme.test.ts src/dungeondex/esyaIkon.test.ts src/battle/silahAile.test.ts
```

`gorselEsleme.test.ts` eşya sayısı değişmez (kayıt sayısı aynı); galeri testi "ikon kazandı, listeden çıkar" uyarısı vermemeli.

## Kimlikler

| Aile | Sınıf | Evre | Kimlik | EN ad | TR ad |
|---|---|---|---|---|---|
| boomerang | Ranger | L1 | `boomerang-l1` | Hunter's Boomerang | Avcı Bumerangı |
| boomerang | Ranger | L2 | `boomerang-l2` | Steel Boomerang | Çelik Bumerang |
| boomerang | Ranger | L3 | `boomerang-l3` | Tri-Wing Boomerang | Üç Kanatlı Bumerang |
| boomerang | Ranger | L4 | `boomerang-l4` | Cross-Wing Boomerang | Dört Kanatlı Bumerang |
| boomerang | Ranger | L5 | `boomerang-l5` | Star Boomerang | Yıldız Bumerang |
| boomerang | Ranger | L6 | `boomerang-l6` | Sixfold Boomerang | Altı Kanatlı Bumerang |
| boomerang | Ranger | L7 | `boomerang-l7` | Eightfold Tempest Boomerang | Sekiz Kanatlı Fırtına Bumerangı |

## İlkel Element Taşları (10; ham ikon yok, Gemini sayfası gerekiyor)

Plan §4.5'in ayrı Sv.3 taşları. Yerelde ikon sayfası yoksa ikonsuz kalır (izin listesinde). Görünüm önerisi: benzersiz Sv.3 taşlarından
(Ember Core, Frost Heart…) ayırt edilsin diye ham, kesilmemiş kristal biçimi, element renginde iç ışık.

| Kimlik | EN ad | TR ad |
|---|---|---|
| `primal-elemental-stone-fire` | Primal Elemental Stone (Fire) | İlkel Element Taşı (Ateş) |
| `primal-elemental-stone-cold` | Primal Elemental Stone (Cold) | İlkel Element Taşı (Soğuk) |
| `primal-elemental-stone-lightning` | Primal Elemental Stone (Lightning) | İlkel Element Taşı (Yıldırım) |
| `primal-elemental-stone-thunder` | Primal Elemental Stone (Thunder) | İlkel Element Taşı (Gürültü) |
| `primal-elemental-stone-acid` | Primal Elemental Stone (Acid) | İlkel Element Taşı (Asit) |
| `primal-elemental-stone-poison` | Primal Elemental Stone (Poison) | İlkel Element Taşı (Zehir) |
| `primal-elemental-stone-radiant` | Primal Elemental Stone (Radiant) | İlkel Element Taşı (Işıltı) |
| `primal-elemental-stone-necrotic` | Primal Elemental Stone (Necrotic) | İlkel Element Taşı (Nekrotik) |
| `primal-elemental-stone-psychic` | Primal Elemental Stone (Psychic) | İlkel Element Taşı (Psişik) |
| `primal-elemental-stone-force` | Primal Elemental Stone (Force) | İlkel Element Taşı (Kuvvet) |
