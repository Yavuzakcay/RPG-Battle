/**
 * Görev BOSS-CAN-EK-OLCUM: kâğıt boss profilinin `canEk` alanı (MORA-CUBBE-VE-DENGE 3d, kural sürümü 118+) savaşçının en yüksek ve
 * başlangıç canına eklenir; Faz 2 eşiği toplam cana göre (`faz2Due`: ⌊maxHp × eşik⌋). 117 ve altında okunmaz.
 */
import { describe, expect, it } from 'vitest';
import { withBossProfil } from './bossProfil';
import { faz2Due } from './faz2';
import { MORA_DENGE_VERSION } from './moraDengeSurum';
import { mk } from './fixtures';

describe('BOSS-CAN-EK: canEk bağlı', () => {
  const c = { ...mk('B', { side: 'enemies' }), maxHp: 200, hp: 200 };
  const p = { canEk: 100, faz2: { esik: 0.5 } };
  it('118+: en yüksek ve başlangıç cana eklenir; 117: eklenmez', () => {
    const yeni = withBossProfil(c, p, MORA_DENGE_VERSION);
    expect([yeni.maxHp, yeni.hp]).toEqual([300, 300]);
    const eski = withBossProfil(c, p, MORA_DENGE_VERSION - 1);
    expect([eski.maxHp, eski.hp]).toEqual([200, 200]);
  });
  it('Faz 2 eşiği toplam cana göre (300 × 0,5 = 150)', () => {
    const b = withBossProfil(c, p, MORA_DENGE_VERSION);
    expect(b.faz2).toBeDefined();
    expect(faz2Due({ ...b, hp: 151 })).toBe(false);
    expect(faz2Due({ ...b, hp: 150 })).toBe(true);
  });
});
