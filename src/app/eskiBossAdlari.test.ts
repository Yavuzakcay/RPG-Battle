/**
 * KUCUK-ARTIK-1: yeniden adlandırılan bosslar ve nefesler. Eski adla başlamış savaş, kaydı ve Boss atölyesi paketi aynen çalışır;
 * kimlikler, görseller ve zar temaları aynı kalır.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster, execute, replay, startBattle, type BattleEvent } from '../battle';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { gucOf } from '../battle/katalog109Data';
import { mk } from '../battle/fixtures';
import { GM_CONTEXT, createSession } from '../ui/session';
import { seededRng } from '../rules/dice';
import { getMonster, katalogMonsters } from '../data';
import zarlar from '../../data/zar-gorselleri.json';
import { monsterTheme } from './diceUnlock';
import { restoreSession, serializeSession } from './battleSave';
import { paketOku, paketYaz, sablondanKayit } from './bossAtolye';

const ADLAR: Record<string, string> = {
  cimbombom: 'Galathar, Lion of Hell', wolfgang: 'Frossgarm, Blizzard Wolf', stormer: 'Voltallion, Thunder Stallion', mothraq: 'Sporoth, Spore Moth',
  cerbones: 'Cerbones, Grave Hound', kongark: 'Kongark, Tyrant of the Void', lightaur: 'Lightaur, Celestial Bull', cim: 'Cim', cimbom: 'Cimbom',
};
/** Nefesin güncel adını eskisiyle değiştirir (değişiklikten önce yazılmış kayıt gibi). */
const eskit = (s: string): string => s.replaceAll('Gravefire Breath', 'Crematorium Breath');

/** Cerbones nefes verir; `eski`: savaşçı eski saldırı adını taşır. */
function nefes(eski: boolean) {
  const d0 = { ...combatantFromMonster(getMonster('cerbones'), { id: 'D' }), initiativeBonus: 100 };
  const d = eski ? JSON.parse(eskit(JSON.stringify(d0))) as typeof d0 : d0;
  const parts = [{ ...d, pos: { col: 3, row: 3 } }, mk('A', { ownerId: 'p1', hp: 200, maxHp: 200, pos: { col: 5, row: 3 } })];
  const started = startBattle('eski-ad', 'd-z-zemin', parts, seededRng(3), { map: { id: 'col' }, kuralSurumu: CURRENT_RULES });
  const events: BattleEvent[] = [...started.events];
  let s = replay(events);
  const yap = (cmd: Parameters<typeof execute>[1]) => {
    const r = execute(s, cmd, GM_CONTEXT, seededRng(7));
    if (!r.ok) throw new Error(r.error);
    events.push(...r.events); s = replay(events);
  };
  yap({ type: 'start_battle' });
  yap({ type: 'monster_attack', actorId: 'D', targetId: 'A', targetHex: { col: 5, row: 3 }, attackIndex: s.combatants.D!.attacks.findIndex((a) => !!a.area) });
  return { s, events };
}

describe('KUCUK-ARTIK-1: boss adları', () => {
  it('yeni adlar; kimlik, görsel ve zar teması aynı', () => {
    for (const [id, ad] of Object.entries(ADLAR)) expect([getMonster(id).name, getMonster(id).avatar], id).toEqual([ad, `boss/${id}.webp`]);
    expect(monsterTheme('cimbombom')).toBe('boss-cimbombom');
    expect(JSON.stringify(zarlar)).toContain('"tr":"Galathar"');
    expect(katalogMonsters.filter((m) => /Cimbombom|Wolfgang|Stormer|Mothraq|Crematorium/.test(JSON.stringify({ ...m, eskiAdlar: undefined }))).map((m) => m.id)).toEqual([]);
  });

  it('eski nefes adı aynı güç kaydını bulur ve aynı sonucu verir', () => {
    const g = gucOf({ kuralSurumu: CURRENT_RULES }, 'cerbones')!;
    expect(g.ekler?.['Crematorium Breath']).toBe(g.ekler?.['Gravefire Breath']);
    expect(g.ekler?.['Gravefire Breath']).toBeDefined();
    const yeni = nefes(false), eski = nefes(true);
    expect(JSON.stringify(eski.events)).toContain('Crematorium Breath');
    expect(yeni.s.combatants.A!.hp).toBeLessThan(200);
    expect(JSON.parse(JSON.stringify(eski.s).replaceAll('Crematorium Breath', 'Gravefire Breath'))).toEqual(JSON.parse(JSON.stringify(yeni.s)));
  });

  it('eski adla yazılmış kayıt yüklenir, yeni adla sürer', () => {
    const { s, events } = nefes(true);
    const r = restoreSession(serializeSession(createSession(s, events)));
    if (!r.ok) throw new Error(r.error);
    expect(r.session.state.combatants.A!.hp).toBe(s.combatants.A!.hp);
    expect(r.session.state.combatants.D!.attacks.map((a) => a.name)).toEqual(['Bite', 'Gravefire Breath']);
    expect(JSON.stringify(r.session)).not.toContain('Crematorium');
  });

  it.each(['cerbones', 'cerbedo'])('%s şablonlu eski Boss atölyesi paketinde nefes kaybolmaz', (id) => {
    const p = paketOku(eskit(paketYaz('Paket', [sablondanKayit(getMonster(id), 'ozel-1')])), new Set(), () => 'ozel-2');
    expect(p.ok).toBe(true);
    expect(p.kayitlar[0]!.saldirilar.find((x) => x.ad.includes('Breath'))?.kaynak?.name).toContain('Gravefire Breath');
  });
});
