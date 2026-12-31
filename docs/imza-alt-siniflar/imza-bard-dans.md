# Dans Koleji / College of the Whirl: Bard imza alt sınıfı (Görev UC-ALT-SINIF)

Kimlik `imza_dans`. Herkes seçebilir. Kural sürümü 227; 226 ve altı savaşta özellik yok. Jeton ve yadigâr ikonu henüz yok: Bard'ın taban jetonu.
DC: 8 + yeterlilik + CHA. Sayılar `scripts/k50-imza-veri.py` → `data/imza.json`, kod `src/battle/imzaDans.ts`.

- **S3 · Eş / Partner** (bonus eylem, 30 ft, 1 dakika; yeterlilik bonusu kadar, uzun dinlenme): aynı anda tek eş, yeni seçim eskisini bitirir.
  Dost eş (`partner-ally`): turda bir kez 5 ft hareketle yer değiştirme (`swap-places`; 30 ft içinde, fırsat saldırısı yok, iki gövde de yeni
  yerine sığmalı; binekte, havada, tırmanırken ve yer altında olmaz; varılan altıgenin zemini, aurası ve alanı işler).
  Düşman eş (`partner-foe`): WIS kurtulması; tutmazsa başkasına saldırıları dezavantajlı (`tauntBy`).
- **S3 · Ritim / Rhythm:** kendi turunda yürüdüğü yol (`moved`) 15 ft'i bulunca +1 (turda bir, en çok 3); Ritim başına saldırı zarına +1 (silah ve
  büyü saldırısı); hiç yürümeden biten tur sıfırlar. İtilme, ışınlanma ve yer değiştirme yürüyüş sayılmaz. Süren etki `imza:imza_dans/rhythm`.
- **S6 · Tempo Ver / Set the Tempo** (bonus eylem, 3 Ritim): dost eşe kullanım harcamadan Bardic Inspiration (`freeInspireEvents`).
- **S14 · Büyük Final / Grand Finale** (eylem, uzun dinlenmede bir): bütün Ritim; 30 ft'teki düşmanlar WIS: Ritim × 2d8 Psychic + Prone, başaran yarım.

Yapay zekâ (`src/battle/ai/uc227.ts`): eş yokken 6+ seviyede en tehlikeli dost, altında en tehlikeli düşman; 3 Ritim'de Tempo Ver; yaralı ve
sıkışıkken eşiyle yer değiştirir; turu bitirmeden Ritim için güvenli yürüyüş; Büyük Final 2+ düşmana ya da 3 Ritim'le.
