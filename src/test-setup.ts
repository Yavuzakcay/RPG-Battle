/** Vitest: canavar verisi tembel yüklenir; testlerden önce bir kez yüklenir. F1: İngilizce metinler de (ayrı parça). */
import { classData, loadClassData, loadMonsters, type SubclassDef } from './data';
import { loadLang } from './i18n';
import { loadWingData } from './ui/wingData';
import { setSubTokenWarnings } from './battle/avatar';
import { setVarsayilanIzgara } from './map/maps';
import srdAltSiniflar from './rules/fixtures/srd-alt-siniflar.json';

await Promise.all([loadMonsters(), loadClassData(), loadLang('en'), loadWingData()]);
// Görev AS2: SRD'nin 12 alt sınıfı uygulamada dış pakette (icerik/, depoya girmez). Testler depodaki aynı kimlik ve
// mekanikteki fikstürle oyunun kendi alt sınıflarının önüne alır (eski sıra; dış paket kaydını sıfırlayan testler etkilenmez).
classData.subclasses.unshift(...(srdAltSiniflar as unknown as { subclasses: SubclassDef[] }).subclasses);

// Görev V2-HARITA-MEKANIK: testler v1 (5 ft) ızgarada: altıgen numarasına yazılmış testler ve sim altınları, haritalar v2'ye
// geçtikçe değişmesin. v2 haritaların kendi testleri (`v2Oyun.test.ts`, `darKenar.test.ts`) `setVarsayilanIzgara(2)` ile açar.
setVarsayilanIzgara(1);

// Alt sınıf jetonu eksik uyarısı testlerde kapalı (src/battle/wizardJeton.test.ts açar).
setSubTokenWarnings(false);
