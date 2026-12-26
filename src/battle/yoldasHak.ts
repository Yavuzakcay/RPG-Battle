/**
 * Görev YOLDAS-SAVAS: yoldaşın günlük hakları savaşlar arasında (yaprak; ana parçadaki savaş sonu yazımı motoru yüklemeden okur). Haklar
 * savaşçının kaynakları ve motorda şarj olmayan "1/Day" saldırılarıdır (`recharge: 7`, kullanılanlar `rechargeUsed`).
 */
import type { BattleState, Combatant } from './types';

const gunluk = (ad: string): string => `gunluk:${ad}`;
const haklar = (c: Combatant): Record<string, number> => ({
  ...c.resources,
  ...Object.fromEntries(c.attacks.flatMap((a, i) => (a.recharge === 7 ? [[gunluk(a.name), c.rechargeUsed.includes(i) ? 0 : 1]] : []))),
});
/** Savaş başı: kayıtlı kalan haklar uygulanır, dolu değerler işarete yazılır (kurulumdan sonra; yoldaşsız durum aynen). */
export function yoldaslariBaslat(state: BattleState): BattleState {
  const liste = Object.values(state.combatants).filter((c) => c.yoldas);
  if (!liste.length) return state;
  const combatants = { ...state.combatants };
  for (const c of liste) combatants[c.id] = bosHaklar(c);
  return { ...state, combatants };
}
/** Yoldaş savaşa girerken: kayıtlı kalan haklar uygulanır, dolu değerler işaretine yazılır (düdükle çağrılanda çağırma anında). */
export function bosHaklar(c: Combatant): Combatant {
  const { kaynak: k = {}, ...isaret } = c.yoldas!;
  const dolu = Object.fromEntries(Object.entries(haklar(c)).filter(([, n]) => n > 0));
  return { ...c,
    resources: Object.fromEntries(Object.entries(c.resources).map(([id, n]) => [id, Math.min(n, k[id] ?? n)])),
    rechargeUsed: [...new Set([...c.rechargeUsed, ...c.attacks.flatMap((a, i) => (a.recharge === 7 && k[gunluk(a.name)] === 0 ? [i] : []))])],
    yoldas: { ...isaret, tam: c.maxHp, ...(Object.keys(dolu).length ? { dolu } : {}) } };
}
/** Rebirth from Ashes'in savaşta bir kez işareti (`traitTurns`). */
export const DOGUS_ISARETI = 'k109:rebirth';
/** Yeniden doğacak yaratığın (Rebirth from Ashes) ayaktaki yumurtası. */
export const yumurtasi = (state: Pick<BattleState, 'combatants'>, id: string): Combatant | undefined =>
  Object.values(state.combatants).find((x) => x.hp > 0 && !x.summon?.gone && x.effects?.some((e) => e.k109?.eggOf === id));
/** Savaş sonu: dolu değerin altında kalan haklar (kayda yazılır; hepsi doluysa undefined). */
export function kalanHaklar(c: Combatant): Record<string, number> | undefined {
  const simdi = haklar(c);
  const out = Object.fromEntries(Object.entries(c.yoldas?.dolu ?? {}).flatMap(([id, n]) => ((simdi[id] ?? 0) < n ? [[id, simdi[id] ?? 0]] : [])));
  return Object.keys(out).length ? out : undefined;
}
