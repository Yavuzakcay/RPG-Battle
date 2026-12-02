/**
 * KUCUK-ARTIKLAR-2 B2: savaşta kalıcı sakatlığın görünümü: etki satırı "kalıcı" (≈999999 tur değil), boş "kaynak:" yok, arayüz
 * dilinde ad, zararlı renk, sakatlık simgesi (jeton rozeti de); günlükte alınan sakatlık satırı ve simgesi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from '../battle/fixtures';
import type { BattleEvent, BattleState } from '../battle';
import { sakatlikEffect } from '../battle/sakatlik';
import { setLang } from '../i18n';
import { effectIcons, effectRows } from './effectsView';
import { eventInjury } from './logEntries';

const korluk = { id: 'korluk', kademe: 'hafif' as const, tur: 'piercing' };
const savasci = () => mk('C', { sakatliklar: [{ id: 'korluk', kademe: 'hafif' }, { id: 'solgunluk', kademe: 'hafif' }] as never, effects: [sakatlikEffect('korluk', 'hafif')!] });
const durum = (c = savasci()): BattleState => ({ round: 3, combatants: { C: c } } as unknown as BattleState);

describe('sakatlık görünümü', () => {
  afterEach(() => setLang('tr'));
  it('etki satırı: kalıcı, kaynaksız, zararlı, simgeli; etkisiz sakatlık da satır', () => {
    const rows = effectRows(durum(), savasci()).filter((r) => r.key.startsWith('sakatlik:'));
    expect(rows.map((r) => r.key)).toEqual(['sakatlik:korluk', 'sakatlik:solgunluk']);
    for (const r of rows) {
      expect(r.detail).toBe('kalıcı');
      expect(r.detail).not.toMatch(/tur|kaynak/);
      expect(r.harmful).toBe(true);
      expect(r.img).toMatch(/^glif\/kucuk\/sakatlik-/);
    }
    expect(rows[0]!.name).toBe('Sakatlık: Bulanık görüş');
    expect(effectIcons(durum(), savasci()).find((i) => i.key === 'fx-sakatlik:korluk')?.img).toBe('glif/kucuk/sakatlik-korluk.webp');
  });
  it('EN arayüzde İngilizce ad', () => {
    setLang('en');
    const r = effectRows(durum(), savasci()).find((x) => x.key === 'sakatlik:korluk')!;
    expect(r.name).toBe('Injury: Blurred vision');
    expect(r.detail).toBe('permanent');
  });
  it('günlük: 0 HP etkisindeki sakatlık satıra yazılır ve simge kimliği taşır', () => {
    const e = { type: 'damage_applied', targetId: 'C', amount: 9, damageType: 'piercing', targetHpAfter: 0, effects: [{ kind: 'dying', injury: korluk }] } as unknown as BattleEvent;
    expect(eventInjury(e)).toBe('korluk');
    expect(eventInjury({ type: 'injury_healed', targetId: 'C', id: 'sagirlik', label: 'Heal' } as BattleEvent)).toBe('sagirlik');
  });
});
