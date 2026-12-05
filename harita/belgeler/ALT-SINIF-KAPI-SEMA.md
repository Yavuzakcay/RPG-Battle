# Alt sınıf kapısı: veri şeması (ALT-SINIF-KAPI-2)

Veri `data/alt-sinif-kapilari.json`, doğrulayıcı `src/journey/altSinifKapi.ts` (saf; React/DOM yok), test
`src/journey/altSinifKapi.test.ts`. Kullanıcı kararı (2026-12-05): alt sınıf zorunlu değil; Serüven'de boş alt sınıftan seçime
geçiş yalnız kapıyla (eşya ya da mentor, oyuncu kabul ederse). Karakterlerim serbest.

## Biçim

```json
{
  "_not": "…",
  "surum": 1,
  "kapilar": [
    {
      "altSinif": "<alt sınıf kimliği>",
      "sinif": "<sınıf kimliği>",
      "tur": "esya | mentor | olay",
      "ad": { "tr": "…", "en": "…" },
      "nerede": "<Serüven sayfa kimliği>",
      "aciklama": { "tr": "<tek cümle>", "en": "<one sentence>" }
    }
  ]
}
```

| Alan | Kural |
|---|---|
| `altSinif` | Görünen alt sınıf kimliği (`eskiKimlik` değil); alt sınıf başına en çok bir kapı |
| `sinif` | Alt sınıfın sınıfı; başka sınıfın kimliği reddedilir |
| `tur` | `esya` (eşya, geçen için harcanır), `mentor` ya da `olay` (bayrak; kalır, her karakter kendisi geçer; ALT-SINIF-KAPI-6) |
| `ad` | Eşyanın ya da mentorun adı; TR ve EN dolu; dil başına yinelenmez (büyük/küçük harf duyarsız) |
| `nerede` | `data/seruven.json` sayfa sırasındaki (gizli olmayan) sayfa: `buzul`, `dag`, `orman`, `bataklik`, `col`, `bati-kiyisi`, `derinlikler`, `volkan` |
| `aciklama` | Tek cümle; TR ve EN dolu |

Bilinmeyen alan reddedilir. Paket metni (`icerik/`) veriye girmez; yalnız alt sınıf kimliği ve özgün kapı metni.

## Serüven anahtarı

- Eşya kapısı: Serüven envanterinde (`SeruvenState.items`) `kapi:<altSinif>` (`kapiAnahtari`).
- Mentor kapısı: Serüven bayrağı (`SeruvenState.flags`) `kapi:<altSinif>`.

## Durum ve sayım

`kapiDurumu(sinif, altSinif)`:

| Durum | Anlam |
|---|---|
| `var` | Alt sınıf yüklü, kapı yazılmış |
| `yazilmamis` | Alt sınıf yüklü, kapı yok: Serüven'de kapalı (hata değil, sayım) |
| `yok` | Alt sınıfın tanımı yüklenmemiş (paket yok: mobil/APK): kapı görünmez, açılmaz |

`kapiSayimi(siniflar)` sınıf başına yüklü / kapılı / kapalı ve yüklenmemiş alt sınıfa yazılmış kapı sayısını veriden çıkarır
(kodda sabit sayı yok).

## Test

Şema (eksik alan, tür, yer, TR/EN simetrisi, yinelenen alt sınıf ve ad, bilinmeyen alan) kurgusal fikstürle; gerçek veride
şema ve depodaki kimlikler (imza, Karadul, SRD fikstürü) her zaman; paket kimlikleri yerel `icerik/` tamken (`as2.test.ts`
düzeni, yoksa atlanır).
