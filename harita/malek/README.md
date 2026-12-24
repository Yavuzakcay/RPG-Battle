<!-- npm run varlik-indeks üretir (Kuyruk 19 D3/19C); elle düzenlemeyin, harita/_ortak/harita-bolgeleri.json'u düzenleyin. -->
# Kara Malek Krateri (`malek`)

Görev MALEK-HARITA-V2: Kara Malek'in yedi hâlinin savaş haritaları (yalnız v2, 35×18, hexFeet 3, tek aydınlık varyant). Kimlik = Malek'in kâğıt kimliği (malek-<hâl>). Görseller depo dışı assets-ham/harita-v2/malek/. Boss'suz ara harita: Vaat Edilen Bahçe (malek-teklif).

| Yol | İçerik |
|---|---|
| `<ad>.json` | Harita verisi (kural, zemin, varyantlar; dosya adı = ad tabanı, kimlik JSON'un `id` alanında; `bolge` = bu klasör). |
| `gorsel/<ad>.jpg` | Kaynak görseller (tam üstten çizilmiş; `npm run harita-gorsel -- <kimlik>` ortadan kırpıp `public/maps/malek/<ad>.webp` üretir). `*-ornek.jpg`: eski örnekler (işlem hattı kullanmaz). |
| `onizleme/<ad>-izgara.png`, `-izgarasiz.png` | Üretilen önizlemeler (`npm run harita-referans`). |
| `prompt/<ad>.md` | Gemini prompt'ları (`npm run harita-referans`). |
| `duzeltme/<ad>.json` | Elle zemin düzeltmeleri (K20 aracı için; şimdilik yok). |

**Haritalar (kimlik → ad):** bir haritanın bütün dosyaları ad tabanını taşır (`<ad>.json`, `gorsel/<ad>.jpg`, `onizleme/<ad>-izgara.png`, `prompt/<ad>.md`, `duzeltme/<ad>.json`); kimlik JSON'un `id` alanında kalır.

- (henüz yok)

**Görsel adları** (kaynak `gorsel/<ad>.jpg`, ham `assets-ham/harita/malek/<ad>.png`, çıktı `public/maps/malek/<ad>.webp`):

- (henüz yok)
