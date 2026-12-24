/**
 * Görev ILK-SAVAS: eğitim savaşının kurulumu (tembel; veri `data/ilk-savas.json`). Var olan yoldan kurulur (`createMapBattle`,
 * `place`, `start_battle`); inisiyatifte kahraman ilk olana dek tohum denenir, savaşın kendi zarları serbesttir. Hiçbir şey kaydetmez.
 */
import veri from '../../data/ilk-savas.json';
import { getMonster } from '../data';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { GM_CONTEXT, dispatch, type Session } from '../ui/session';
import { createMapBattle, planParticipants } from './setup';

export const ILK_SAVAS = veri;
export const KAHRAMAN = 'pc1';
const TOHUM_SINIRI = 60;

export function ilkSavasOturumu(): Session {
  const plan = {
    party: [{ id: 'ilk-savas', sheet: veri.karakter as unknown as CharacterSheet }],
    enemies: veri.dusmanlar.map((d) => ({ monster: getMonster(d.id), count: d.adet })),
    mapId: veri.harita, variantId: veri.varyant,
  };
  const savascilar = planParticipants(plan).map((c) => (c.id === KAHRAMAN ? { ...c, hp: Math.max(1, c.maxHp - veri.yara), spellSlots: [...veri.yuvalar] } : c));
  for (let tohum = 1; tohum <= TOHUM_SINIRI; tohum++) {
    const rng = seededRng(tohum);
    let s = createMapBattle(savascilar, plan, rng);
    for (const [id, [col, row]] of Object.entries(veri.yerler) as Array<[string, [number, number]]>) {
      s = dispatch(s, { type: 'place', actorId: id, at: { col, row } }, rng, GM_CONTEXT);
      if (s.error) throw new Error(`ilk savaş yerleşimi: ${id}: ${s.error}`);
    }
    s = dispatch(s, { type: 'start_battle' }, rng);
    if (s.error) throw new Error(`ilk savaş: ${s.error}`);
    if (s.state.order[s.state.turnIndex] === KAHRAMAN) return s;
  }
  throw new Error('ilk savaş: kahraman ilk sırayı alamadı');
}
