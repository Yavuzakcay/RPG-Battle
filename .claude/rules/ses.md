---
paths:
  - "src/ui/audio/**"
  - "data/ses*.json"
  - "public/ses/**"
  - "scripts/*ses*"
---

# Ses

- Ses (Web Audio): menülerde ve Game Master kurulumunda temaya göre menü müziği, savaş ekranında haritanın ortam sesi + savaş müziği, zar sesleri, savaş sonunda zafer/yenilgi ezgisi ve görsel efekt (Görev U2: müzik ve ortam `end.fadeOutMs` içinde kısılır, ezgi `end.jingleDelayMs` sonra çalar, bitmiş savaş sessiz kalır; `src/ui/audio/battleEnd.ts`); Görev U3: canlı bitişte sonuç ekranından önce tam ekran başlık videosu, dile göre zafer/bozgun ya da victory/defeat, `data/son-video.json`, `public/son/` (`npm run son-video`), tembel `src/ui/EndVideo.tsx`, Ayarlar'da açık/kapalı, hareketi azaltta poster; "Ses" ayarları (ana, ortam, müzik, efekt). Eşleme `data/ses.json` (koşullu kurallar: Volkan'da ejderha → gece müziği), dosyalar `public/ses/` (`npm run ses`; ham `assets-ham/ses/`, Suno).
```powershell
npm run ses            # assets-ham/ses/*.mp3 → public/ses/ (normalize, sessizlik kırpma, zar kliplerini bölme; ffmpeg) + data/ses-klipler.json
npm run ses:yer-tutucu # zafer/yenilgi ezgisi yer tutucuları (ffmpeg sentezi) → assets-ham/ses/son-*.mp3; sonra npm run ses -- son-zafer son-yenilgi
npm run check:ses      # gerçek tarayıcıda ses akışı kontrolü (önce sayılmayan ısınma sayfası, ilk açılış sınırı 90 sn; bağlam, önyükleme, otomatik oynatma, kanallar, sahneler, zar sesleri; Playwright)
```
