# BOSS-ATOLYESI: rapor ve ayrıntılı kararlar (2026-12-04; kural sürümü 124, kayıt sürümü 34)

> **Görev ATOLYE-BIRLESTIR (2026-12-05):** BIRLESTIR-122'de atölye KANCA-122 ve ANLATI-VE-MEKANIK 4 ile ortak kural sürümü 122'deydi
> (kayıt 33). Kendi sürümüne ayrıldı: kural sürümü 123, kayıt sürümü 34 (olay biçimi 33 ile aynı; `LOADABLE_VERSIONS` 3–34). 122 ve
> altı savaşta (122 kayıtları dahil) atölyenin üç alanı taşınmaz ve kayıtlı canavar şablon kimliğiyle savaşmaz. Aşağıdaki "122"
> atıfları bu ayrımdan sonra "123" okunur.
>
> **Görev BOSS-ATOLYESI-124 (2026-12-05):** 123 birlesik'te ANLATI-BIRLESTIR'in (kum pususu, füzyon havuzu) olduğundan atölye
> 124'e taşındı; kayıt sürümü 34 kaldı. 123 ve altında atölye davranışı yok, 124'te var. Aşağıdaki "123" atıfları "124" okunur.

DECISIONS.md'de tek kısa girdi var; ayrıntılar burada. Alan şeması `harita/belgeler/BOSS-PROFIL-SEMA.md` "BOSS-ATOLYESI".

Mekanik donmasına bilinçli istisna (kullanıcı kararı 2026-12-04). Kodda canavar ya da boss adıyla koşul yok: üç genel veri alanı canavar
kaydında (`Monster`), kâğıt bossun profilinde (`bossProfili`) ve Game Master'ın kayıtlı canavarında. Tek sabit
`src/battle/bossAtolyeSurum.ts` `BOSS_ATOLYE_VERSION` (124; önce 123, ondan önce ortak 122); 123 ve altı (eski kayıt, replay, sim imzaları) aynen. Şema
`harita/belgeler/BOSS-PROFIL-SEMA.md` "BOSS-ATOLYESI".

- **A1 `buyusuzSilah` (`bagisik` | `direnc`; özgün, SRD 5.2.1'de karşılığı yok):** isabetli saldırının (silah, silahsız vuruş, doğal
  saldırı) büyülü değilse B/P/S hasarı 0 (dirençte yarı); aynı türdeki ek zarlar da (Sneak Attack, Rage, saldırı eki). Büyülü sayılan:
  büyü saldırısı; +N ya da eşya bağı; savaşçının `buyuluSilahlar` listesindeki silah; silahı değiştiren etki (Shillelagh), `weaponPlus`
  (Oil of Sharpness), `data/boss-savunma.json` `buyuluKaynaklar` adlı etki; saldırı/hasar bonusu ya da Radiant veren güçlendirme (Magic
  Weapon, Sacred Weapon…); paket büyülü vuruşu (`pkMagic`); canavar saldırısında veride `buyulu`. Saldırı olmayan hasar (düşme, çarpma,
  yüzey, alan) etkilenmez. Tek yol: hasar profili (`bossSavunma.ts` `withGuard`), ikinci hasar yolu yok.
- **A2 `buyuSeviyeBagisik` (N, 0–9):** karşı taraftan, yapılış seviyesi (kullanılan slot; slotsuzda o yapımdaki seviye; cantrip 0) N ve
  altı olan büyünün o yaratığa hiçbir etkisi yok (hasar, durum, süren etki, itme, ışınlanma, sürgün; büyü saldırısı ıska). Aynı
  taraftan gelen büyü takılmaz. Komutun olayları tek süzgeçten (`spellImmuneFilter`, `commands.ts` `executeBase`), kalıcı alan tetiği
  alanın slot seviyesiyle (`zones.ts`), işaret büyüsü ek zarı (`features.ts` `hitExtras`); günlükte `spell_immune`.
- **A3 `fazlar` (faz listesi):** en çok 3 geçiş (toplam 4 faz), eşikler azalan; her geçiş `Faz2Block`'un bütün alanları + `gorsel`
  (jeton), `hiz` (fark), `buyusuzSilah` (aç / `yok` ile kapat), `buyuSeviyeBagisik` (N / `null` ile kapat). Geçişler birikimli; tek
  komutta birden çok eşik geçilirse sırayla, her biri kendi `phase_changed` olayıyla (`phase` 2–4). Eski `faz2` tek geçişli liste gibi
  okunur; Mora, Tarvok, Hex ve Mühür Ruhu verisine dokunulmadı.
- **A4:** hamle önizleme kartı ve günlükte neden metni, Dungeondex kartında "Savunma" ve "Fazlar", hedef çekmecesinde "Faz n/toplam"
  ve savunma simgeleri; yapay zekâ (yalnız karar) bağışık hedefe büyüsüz silahla saldırmaz (`guardFactor`), bağışık hedefe büyü
  atmaz, gerekirse bağışıklığın üstündeki en ucuz yuvayı dener (`sufficientSlot`).
- **B Kayıtlı canavarlar (kullanıcı kararı 2026-12-04: bir kez kaydedilen kayıtlı kalır):** Boss atölyesi (`src/screens/BossAtolye.tsx`,
  tembel) SRD ya da özgün canavardan (kâğıt düşmanlar hariç) ya da sıfırdan kurar; eski "sıfırdan" formu da aynı kayda yazar
  (`formdanKayit`). Kayıt localStorage `rpg-battle-canavarlarim` (`{ surum: 1, kayitlar }`, en çok 100), görseller tarayıcıda varsa
  IndexedDB `rpg-battle-canavar-gorsel` (kayıtta `idb:` başvurusu), yoksa gömülü; depolama dolarsa kayıt yazılmaz, hata gösterilir.
  Can üst sınırı 999 → 2500, tek görsel 200.000 → 400.000 karakter (≤ 512 px'e küçültülür; ana + 3 faz = en çok 4 görsel).
- **B Motor bağı (124+):** kayıtlı canavar şablonun kimliğiyle savaşır (`Monster.sablon` → savaşçının `monsterId`'si şablon, `ozel`
  kaydın kimliği, kapatılanlar ve kendi notları; `src/battle/ozelCanavar.ts`): şablonun yetenekleri, pasifleri, efsanevi eylemleri,
  tepkileri, büyüleri ve saldırı ekleri gelir, kapatılanlar (`kapali`) süzülür; değerler kaydın. Savaş kaydı savaşçının kopyasını
  taşır (silinen ya da değişen kayıtlı canavar süren savaşı bozmaz). 123 ve altında kayıtlı canavar kendi kimliğiyle (şablon verisi yok).
- **B Dışa / içe aktarma:** tek JSON (`tur: dice-and-hex-canavar-paketi`, `surum: 1`, `ad`, `canavarlar`, görseller gömülü); yalnız
  JSON okunur, kod çalıştırılmaz; en çok 50 canavar ve 20 MB; şema temizliği (bilinmeyen alan atılır, eksik alan varsayılan);
  saldırının şablon kaynağı dosyadan alınmaz (şablonun aynı adlı saldırısı); biçimsiz ya da çakışan kimliğe yeni `ozel-` kimliği;
  hatalı kayıt atlanır ve nedeniyle bildirilir. Oyun hiçbir paketi kendisi indirmez ve hazır paketle gelmez.
- **Yaklaşık / yapılmayan:** fiziksel zar kipinde A2'ye bağışık hedefin save zarı yine istenebilir (sonuç uygulanmaz); başka komutun
  içinde yapılan tepki büyüleri (Hellish Rebuke vb.) A2 süzgecinden geçmez; bağışık hedefe atılan konsantrasyon büyüsünde konsantrasyon
  büyücüde kalır ve büyünün büyücüye yan etkisi (Vampiric Touch iyileşmesi) kalabilir; Graze ıska hasarına A1 uygulanmaz; Irresistible
  Offense'in (Overcome Defenses) B/P/S direncini yok sayması A1 direncini kapsamaz (yok sayma A1'den önce). Kayıtlı canavarda Multiattack yalnız saldırıların tekrar sayısıyla (şablonun
  Multiattack planı ve "ya … ya da" seçenekleri kullanılmaz); yeniden adlandırılan saldırı şablon ekini (rider) kaybeder; "pasif"
  kapatması şablonun bütün pasiflerini birlikte kapatır; katalog güçlerinin canavar düzeyindeki kısmı (aura, bağlı alan, Faz 2
  eklemeleri) tek tek kapatılamaz; şablon yüzüyorsa yüzme notu (su soluma) kalır; atlama mesafesi ve Karadul CR karşılaştırması
  şablonun DEX/CR'sine bakar.
- **Modül döngüsü:** A'da `bossSavunma.ts` → `divine.ts` içe aktarması `features` girişinde başlatma sırasını bozdu
  (`modulBaslatma.test.ts`); tek satırlık `activeBuffs` yerinde yazıldı.
- **Regresyon:** `src/sim/bossAtolyeRegresyon.test.ts` (altın `src/sim/bossAtolye-altin.json`, değişiklik öncesi `eca37e68`): 121
  imzaları (Mora, Tarvok, Hex kısa savaşı; Çöl/Kale/Mağara/Orman) altınla aynı; ATOLYE-BIRLESTIR'den beri 122 imzaları birlesik'in ortak 122 ağacındaki altınla (`surum122`, `5120f17d`) aynı; BOSS-ATOLYESI-124'ten beri 123 imzaları birlesik `4c43a13f` ağacındaki 123 altınıyla (`surum123`) aynı, 124 = 123 (alanlar kullanılmadığında; önceki dal hâlinde 123 = 122).
- **Testler:** `src/battle/bossAtolye.test.ts` (A), `src/app/bossAtolye.test.ts` (B model, motor bağı, paket, depolama), arayüz uçtan
  uca `node scripts/boss-atolye-e2e.mjs [--ekran]` (şablondan kur → kaydet → yenile → duruyor → dışa aktar → sil → içe aktar → savaşa
  ekle → savaşta), ekran görüntüsü `docs/boss-atolye/atolye.png`.
