/**
 * Görev ODA-8 (§11.14): masa araçları savaşı değiştirmez. Aynı tohumla iki koşu: masa araçları kapalı ve açık (her
 * komuttan sonra masa trafiği). Olay listesi, son durum ve replay sonucu eşit; kural, kayıt ve karakter kayıt sürümleri
 * sabit. Her ODA-8 dilimi kendi trafiğini `masaTrafigi`'ne ekler.
 */
import { describe, it, expect } from 'vitest';
import { demoCharacters } from '../../screens/fixtures';
import { replay } from '../../battle';
import { CURRENT_RULES } from '../../battle/ruleVersion';
import { SAVE_VERSION } from '../../app/battleSave';
import { CHARACTER_SAVE_VERSION } from '../../app/storage';
import type { Session } from '../../ui/session';
import type { SavedCharacter } from '../../rules/builder';
import { masaSavasi } from './masaSavas';
import { masaOzeti } from './ozet';
import { hazirKarsilasma } from '../../app/hazirKarsilasma';
import { seededRng } from '../../rules/dice';
import { monsters } from '../../data';
import { planParticipants } from '../../app/setup';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost } from '../host';
import { OdaIstemci } from '../client';
import { ODA_PROTOKOL } from '../protocol';
import { ozet } from '../hash';
import { acikDizinler, fircaDizinleri } from './sis';

/**
 * ODA-8 dilimlerinin savaş sırasındaki masa trafiği. 8a: özet paneli her komutta yeniden hesaplanır. 8b: Game Master
 * kurulumda hazır karşılaşma üretir ve yeniler (kendi zarıyla; savaşın zarına dokunmamalı). 8c: bellek hub'ında gerçek
 * host + oyuncu; her komuttan sonra savaş yayını, oyuncunun açık zarı ve Game Master'ın gizli zarı (`zar_at`, `zar_kaydi`).
 * 8d: Game Master'ın sisi (`sis_durum`, `sis_fark`): aç, fırçayla aç/kapat, her yeri aç/kapat.
 */
function masaTrafigi(kopyalar: readonly SavedCharacter[], oda?: Oda8c): (s: Session) => void {
  let yenile = 0;
  return (s) => {
    masaOzeti([{ istemciId: 'A', ad: 'Ada', bagli: true, kopyalar }], s.state);
    if (s.state.map) hazirKarsilasma({ id: s.state.map.id, variantId: s.state.map.variantId }, kopyalar.map((c) => c.sheet.level), 'high', seededRng(++yenile), { multiHex: true });
    if (oda) {
      oda.host.yayinla(s.events);
      oda.a.zarAt(yenile % 2 ? '1d20+3 adv' : '4d6kh3', 'herkes', 'Masa');
      oda.host.zarAt('1d100', 'gm');
      // 8d: Game Master sisi açar, her komutta fırçayla bir bölge açar, ara ara kapatır ve her yeri açar/kapatır.
      if (s.state.map && !oda.host.sisOf(oda.host.haritaAnahtari ?? '')) oda.host.sisEtkin(true);
      const k = oda.host.sisOf(oda.host.haritaAnahtari ?? '');
      if (k) {
        const merkez = { col: (yenile * 3) % k.sutun, row: (yenile * 2) % k.satir };
        oda.host.sisAltigen(fircaDizinleri(k, merkez, yenile % 3), yenile % 4 === 0 ? fircaDizinleri(k, merkez, 0) : []);
        if (yenile % 25 === 0) oda.host.sisHepsi(yenile % 50 === 0);
      }
      oda.hub.bosalt();
    }
  };
}

type Oda8c = Awaited<ReturnType<typeof oda8c>>;
/** 8c: masa zarı trafiği için host + oyuncu (zarın kendi Rng'si, saat her atışta 1 sn ilerler: hız kovası dolmasın). */
async function oda8c() {
  const hub = bellekHub();
  const surum = { protokol: ODA_PROTOKOL, uygulama: 'masa-det', kuralSurumu: CURRENT_RULES };
  let ms = Date.parse('2026-12-19T10:00:00Z');
  const host = new OdaHost({ transport: hub.baglanti(), kod: '818181', hostId: 'gm', surum, rng: seeded(2), zarRng: seeded(99), simdi: () => (ms += 1000),
    oda: { ad: 'Det', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] } });
  await host.baslat();
  const a = new OdaIstemci({ transport: hub.baglanti(), kod: '818181', istemciId: 'A', ad: 'Ada', surum });
  await a.baglan(); hub.bosalt();
  return { hub, host, a };
}

describe('ODA-8: masa araçları savaşa dokunmaz', () => {
  it.each([7, 21])('tohum %i: açık/kapalı aynı olaylar, durum ve replay', async (tohum) => {
    const kopyalar = demoCharacters();
    const kapali = masaSavasi(kopyalar, () => {}, 60, tohum);
    const oda = await oda8c();
    const acik = masaSavasi(kopyalar, masaTrafigi(kopyalar, oda), 60, tohum);
    expect(JSON.stringify(acik.events)).toBe(JSON.stringify(kapali.events));
    expect(JSON.stringify(acik.state)).toBe(JSON.stringify(kapali.state));
    expect(JSON.stringify(replay(acik.events))).toBe(JSON.stringify(kapali.state));
    // 8c: zar trafiği aktı; oyuncunun durumu host'unkiyle aynı, masa zarı savaş günlüğüne girmedi.
    expect(oda.a.durum && ozet(oda.a.durum)).toBe(ozet(kapali.state));
    expect(oda.host.zarGunlugu().length).toBeGreaterThan(50);
    expect(oda.a.zarGunlugu.every((k) => k.gorunurluk === 'herkes')).toBe(true);
    expect(acik.events.some((e) => JSON.stringify(e).includes('Masa'))).toBe(false);
    // 8d: sis trafiği aktı; oyuncunun sisi host'unkiyle aynı (yalnız açık altıgenler), savaşa girmedi.
    const sis = oda.host.sisOf(oda.host.haritaAnahtari ?? '')!;
    expect(sis.etkin).toBe(true);
    expect(acikDizinler(oda.a.sis!)).toEqual(acikDizinler(sis));
    expect(JSON.stringify(acik.state)).not.toContain('haritaAnahtari');
  });

  it('8b: hazır karşılaşma savaşa elle seçilen listeyle aynı girer', () => {
    const kopyalar = demoCharacters();
    const party = kopyalar.map((c) => ({ id: c.id, sheet: c.sheet }));
    const hazir = hazirKarsilasma({ id: 'buzul-acik', variantId: 'gunduz' }, kopyalar.map((c) => c.sheet.level), 'moderate', seededRng(3));
    // Seçici planı canavar listesinin sırasıyla kurar (`counts` kaynağından bağımsız): elle aynı adetler ters sırayla yazılsa da.
    const elle = Object.fromEntries(Object.entries(hazir.enemies).reverse());
    const plan = (counts: Record<string, number>) => ({ party, enemies: monsters.filter((m) => (counts[m.id] ?? 0) > 0).map((m) => ({ monster: m, count: counts[m.id] ?? 0 })), mapId: 'buzul-acik', variantId: 'gunduz' });
    expect(Object.keys(hazir.enemies).length).toBeGreaterThan(0);
    expect(JSON.stringify(planParticipants(plan(hazir.enemies)))).toBe(JSON.stringify(planParticipants(plan(elle))));
  });

  it('sürümler değişmedi (kural 158, kayıt 43, karakter kaydı 4)', () => {
    expect(CURRENT_RULES).toBe(158); // GOVDE-158 (PR #145) birlesik'te; masa araçları değiştirmez
    expect(SAVE_VERSION).toBe(43);
    expect(CHARACTER_SAVE_VERSION).toBe(4);
  });
});
