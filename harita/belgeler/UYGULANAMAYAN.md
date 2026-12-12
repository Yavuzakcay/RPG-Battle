# Uygulanamayan özellikler (Görev YAKINDA-SIFIR)

Göstermelik (kartta/listede görünüp oyunda çalışmayan) kayıt kalmaması için tek istisna listesi. Kilit testi
`src/data/gostermelikYok.test.ts` bu tablodaki kimlikleri göstermelik sayımından düşer; her satırda denenen yollar ve neden
olmadığı yazılı olmalı, durum sütunu "kullanıcı kararı bekliyor" demeli. Listede olup artık göstermelik olmayan (uygulanmış)
satır testte kırmızı yanar: satır silinir.

Görev bitişinde (2026-12-11): **kayıt yok**. Bütün özellikler çalışır, kısmi (gerçek bir parçası çalışır, notu kartta) ya da
hikâye / savaş dışı etiketli.

| Kategori | Kimlik | Ad | Denenen yollar | Neden olmadı | Durum |
|---|---|---|---|---|---|
