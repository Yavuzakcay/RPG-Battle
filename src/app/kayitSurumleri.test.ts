/**
 * KAYIT-41: kayıtlı savaşın her kayıt sürümü (3–SAVE_VERSION) bugünkü kodla açılır.
 *
 * Fikstürler gerçek eski kayıtlar: `tests/fixtures/kayit/v<N>.json.gz` o sürümün commit'inde, o commit'in kendi koduyla
 * (`node scripts/kayit-fikstur.mjs`) üretildi; 41–43'te ayrıca v2 Uçurum Köprüsü (`v<N>-kopru`). Her dosyada eski kodun
 * oynattığı son durumun özeti (`beklenen`) var: bugünkü reducer aynı olaylardan aynı turu, canı, yeri ve durumları
 * çıkarmalı, kural sürümü kayıttakiyle aynı kalmalı (eski savaş eski kurallarla sürer).
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { LOADABLE_VERSIONS, SAVE_KEY, SAVE_VERSION, restoreSession } from './battleSave';
import { savedBattleCheck } from './saveKey';
import { chooseCommand } from '../battle/ai';
import { dispatch } from '../ui/session';
import { seeded } from '../sim/balance';
import { setVarsayilanIzgara } from '../map/maps';
import type { BattleState } from '../battle/types';

const KLASOR = new URL('../../tests/fixtures/kayit/', import.meta.url);
interface Fikstur {
  surum: number; harita: string; kayit: string;
  beklenen: { round: number; status: string; kuralSurumu: number | null; olay: number; savascilar: Record<string, { hp: number; pos: unknown; conditions: string[] }> };
}
const dosyalar = readdirSync(KLASOR).filter((f) => f.endsWith('.json.gz')).sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10) || a.localeCompare(b));
const oku = (f: string): Fikstur => JSON.parse(gunzipSync(readFileSync(new URL(f, KLASOR))).toString('utf8')) as Fikstur;
const tek = (text: string) => ({ getItem: (k: string) => (k === SAVE_KEY ? text : null) });

function ozet(state: BattleState) {
  return {
    round: state.round,
    status: state.status,
    kuralSurumu: state.kuralSurumu ?? null,
    savascilar: Object.fromEntries(Object.entries(state.combatants).sort(([a], [c]) => a.localeCompare(c))
      .map(([id, c]) => [id, { hp: c.hp, pos: c.pos ?? null, conditions: [...(c.conditions ?? [])].sort() }])),
  };
}

describe('kayıt sürümleri (KAYIT-41)', () => {
  it('yüklenebilen sürümler 3 ile güncel sürüm arasında kesintisiz', () => {
    expect(LOADABLE_VERSIONS).toEqual(Array.from({ length: SAVE_VERSION - 2 }, (_, i) => i + 3));
    expect(LOADABLE_VERSIONS).toContain(41);
  });

  it('her sürümün gerçek bir fikstürü var', () => {
    const surumler = new Set(dosyalar.map((f) => parseInt(f.slice(1), 10)));
    expect([...LOADABLE_VERSIONS].filter((v) => !surumler.has(v))).toEqual([]);
  });

  for (const f of dosyalar) {
    it(`${f.replace('.json.gz', '')}: açılır, eski kodla aynı durum, kural sürümü aynı, oynanmaya devam eder`, () => {
      const fx = oku(f);
      const kopru = f.includes('-kopru');
      // Uçurum Köprüsü fikstürü v2 ızgarada başladı (uygulamanın varsayılanı); testlerin varsayılanı v1.
      if (kopru) setVarsayilanIzgara(2);
      try {
        expect(JSON.parse(fx.kayit).version).toBe(fx.surum);
        expect(savedBattleCheck(tek(fx.kayit))).toEqual({ durum: 'tamam' });
        const r = restoreSession(fx.kayit);
        if (!r.ok) throw new Error(r.error);
        expect(r.session.events.length).toBe(fx.beklenen.olay);
        const { olay: _olay, ...beklenen } = fx.beklenen;
        expect(ozet(r.session.state)).toEqual(beklenen);
        if (r.session.state.status === 'active') {
          const cmd = chooseCommand(r.session.state);
          const sonra = dispatch(r.session, cmd, seeded(1));
          expect(sonra.state.kuralSurumu ?? null).toBe(fx.beklenen.kuralSurumu);
        }
      } finally {
        if (kopru) setVarsayilanIzgara(1);
      }
    });
  }

  it('açılamayan kayıt ön denetimde ayrılır: yeni, eski, bozuk', () => {
    expect(savedBattleCheck(tek(JSON.stringify({ version: SAVE_VERSION + 1, events: [{ type: 'x' }] })))).toEqual({ durum: 'yeni', surum: SAVE_VERSION + 1 });
    expect(savedBattleCheck(tek(JSON.stringify({ version: 2, events: [{ type: 'x' }] })))).toEqual({ durum: 'eski', surum: 2 });
    expect(savedBattleCheck(tek('{bozuk'))).toEqual({ durum: 'bozuk' });
    expect(savedBattleCheck(tek(JSON.stringify({ version: SAVE_VERSION, events: [] })))).toEqual({ durum: 'bozuk' });
    expect(savedBattleCheck({ getItem: () => null })).toEqual({ durum: 'yok' });
    const r = restoreSession(JSON.stringify({ version: SAVE_VERSION + 1, events: [{ type: 'x' }] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/yüklenemedi.*yeni/);
  });
});
