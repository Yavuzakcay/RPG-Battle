/**
 * Mekanik matris duman testi: ölçüm düzeneği (src/sim/matris) motorla birlikte derlenip çalışıyor mu. Sonuç sayıları
 * denetlenmez (motor bulguları düzeldikçe değişir); yalnızca satır üretimi ve sonuç sınıfları.
 */
import { describe, expect, it } from 'vitest';
import { tumBuyuSatirlari } from './matris/tum';
import { saldiriSatirlari } from './matris/saldiri';
import { siniflandir, KATALOG } from './matris/rapor';
import { setVarsayilanIzgara } from '../map/maps';
import { setMatrisFt } from './matris/izgara';
import { caster, flatTiles, scene } from './matris/kurulum';

const SONUC = ['doğru', 'yanlış', 'çökme', 'uygulanmıyor', 'karar bekliyor'];

describe('mekanik matris (duman)', () => {
  it('örnek büyüler ve saldırılar satır üretir', () => {
    const rows = [...tumBuyuSatirlari(['Fireball', 'Fire Bolt', 'Hold Person', 'Cure Wounds', 'Bless']), ...saldiriSatirlari(['Longsword', 'Goblin Warrior'])];
    expect(rows.length).toBeGreaterThan(60);
    for (const r of siniflandir(rows)) {
      expect(SONUC).toContain(r.sonuc);
      expect(r.baglam.length).toBeGreaterThan(0);
    }
    // Fire Bolt'un temel bağlamı (isabet, kritik, direnç) motorla tutarlı.
    expect(rows.filter((r) => r.ad === 'Fire Bolt' && /normal|kritik|direnç/.test(r.baglam)).every((r) => r.sonuc === 'doğru')).toBe(true);
  });
  it('sahne ızgarası haritaların v2 ızgarasından bağımsız: varsayılan 5 ft', () => {
    // MATRIS-SAHNE: sahne kale-onu'dan kuruluyordu; harita v2'ye (3 ft) geçince 295 satır yanlış görünüyordu.
    setVarsayilanIzgara(2);
    try {
      const s = scene([caster()], flatTiles());
      expect(s.hexFeet ?? 5).toBe(5);
      const rows = [...tumBuyuSatirlari(['Fireball', 'Burning Hands', 'Fire Bolt']), ...saldiriSatirlari(['Longsword', 'Shield Guardian'])];
      expect(rows.filter((r) => r.sonuc !== 'doğru')).toEqual([]);
    } finally { setVarsayilanIzgara(1); }
  });
  it('3 ft sahne: aynı satırlar 3 ft altıgende kurulur', () => {
    const beş = tumBuyuSatirlari(['Fireball', 'Burning Hands']).map((r) => r.baglam);
    setMatrisFt(3);
    try {
      expect(scene([caster()], flatTiles()).hexFeet).toBe(3);
      const rows = tumBuyuSatirlari(['Fireball', 'Burning Hands']);
      expect(rows.map((r) => r.baglam)).toEqual(beş);
      expect(rows.filter((r) => r.sonuc !== 'doğru')).toEqual([]);
    } finally { setMatrisFt(5); }
  });
  it('MESAFE-GOVDE-3FT: beş mesafe hatasının 3 ft satırları doğru', () => {
    setMatrisFt(3);
    try {
      const rows = [...tumBuyuSatirlari(['Arcane Hand', 'Conjure Elemental', 'Tree Stride', 'Control Water']), ...saldiriSatirlari(['Giant Constrictor Snake', 'Half-Dragon', 'Giant Venomous Snake', 'Shield Guardian'])];
      expect(rows.length).toBeGreaterThan(80);
      expect(rows.filter((r) => r.sonuc !== 'doğru').map((r) => `${r.ad} | ${r.baglam}`)).toEqual([]);
    } finally { setMatrisFt(5); }
  });
  it('bulgu kimlikleri tekil', () => {
    expect(new Set(KATALOG.map((k) => k.id)).size).toBe(KATALOG.length);
  });
});
