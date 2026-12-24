/**
 * Görev HEDEF-SOR kilit testi: savaş menüsünden yapılabilen hiçbir büyü, hedef sormadan yuva harcayıp etkisiz kalmaz. Bütün büyüler
 * taranır; menünün sormadan yaptıkları (`hemenYapilir`, `MapBattle` aynı işlevi okur) gerçek motorda, düşman ve yaralı dost varken yapılır.
 */
import { describe, expect, it } from 'vitest';
import { spells } from '../data';
import { arena, caster } from '../battle/b93fixtures';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { mechanicsAt } from '../battle/spellVersion';
import type { BattleEvent, Combatant } from '../battle/types';
import { hemenYapilir, offCombatOnly, spellMenu } from './hud';
import { readySpells } from './ReadyPanel';

/** Bilinen istisna yok. Regenerate, Tsunami, Foresight ve Imprisonment (SRD dökümü 1 dakika) `battleHidden` ile menüden çıktı. */
const BILINEN: string[] = [];
/** Büyünün etkisi sayılmayan olaylar: yapımın kendisi, bedeli ve not. */
const ETKISIZ = new Set<BattleEvent['type']>(['spell_cast', 'slot_spent', 'concentration_started', 'action_used', 'feature_used', 'map_note', 'dice_rolled']);

describe('HEDEF-SOR kilidi', () => {
  it('menüden hedef sormadan yapılan her savaş büyüsünün etkisi var; yoksa motor reddeder ve yuva harcanmaz', () => {
    const bos: string[] = [];
    let sayi = 0;
    for (const sp of spells) {
      const r = arena(caster({ hp: 100, maxHp: 200, spellNames: [sp.name], spellSlots: [4, 3, 3, 3, 3, 2, 2, 1, 1] } as Partial<Combatant>),
        [['B', { hp: 60, maxHp: 200, creatureType: 'humanoid' }, { col: 6, row: 3 }]], { rules: CURRENT_RULES, ally: [{ hp: 10, maxHp: 60, conditions: ['Poisoned'] }, { col: 3, row: 4 }] });
      const kind = spellMenu(r.c('A'))[0]?.kind;
      // Savaş dışı büyü menüde görünmez (`MapBattle` `spellInfo`).
      if (!kind || offCombatOnly(sp, mechanicsAt(r.state, sp)) || !hemenYapilir(r.state, sp, kind)) continue;
      sayi++;
      const x = r.try({ type: 'cast_spell', actorId: 'A', spellName: sp.name });
      if (x.ok && x.events.every((e) => ETKISIZ.has(e.type))) bos.push(sp.name);
    }
    expect(sayi).toBeGreaterThan(8);
    expect(bos.sort()).toEqual(BILINEN);
  });
  it('dökümü 1 dakika ve üstü olan savaş dışı büyüler (`combatIfCast`) savaş menüsünde ve Hazırla listesinde yok', () => {
    const uzun = spells.filter((s) => (s.mechanics as { combatIfCast?: object }).combatIfCast).map((s) => s.name);
    expect([...uzun].sort()).toEqual(['Foresight', 'Imprisonment', 'Regenerate', 'Tsunami']);
    const a = caster({ spellNames: [...uzun, 'Fireball'] } as Partial<Combatant>);
    expect(spellMenu(a).map((x) => x.spell.name)).toEqual(['Fireball']);
    expect(readySpells(a).map((x) => x.name)).toEqual(['Fireball']);
  });
});
