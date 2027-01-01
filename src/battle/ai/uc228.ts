/**
 * Görev UC-ALT-SINIF (228+): yeni üç alt sınıfın yapay zekâ adımları (bonus ve serbest eylemler, yürüyüş). Eylem harcayanlar
 * (Büyük Final, Gerçek Suret, Geri Kusma) `imzaAi.ts` ipuçlarıyla değerlendiricide puanlanır.
 * - Dans: 3 Ritim ve dost eş varsa Tempo Ver; eş yoksa 6+ seviyede dost, altında en tehlikeli düşman; sıkışmış ve yaralıysa boştaki
 *   eşiyle yer değiştirir; turu bitirmeden önce Ritim için güvenli yürüyüş.
 * - Suret: Kandırma vurmayacağı en tehlikeli düşmana; 10+ seviyede (Kimliksiz) vuracağı hedefe.
 * - Glargin: Aç El isabetinden sonra yuva; yanında yalnız düşman varken Açlık Krizi; bitişikteki düşmana Aç El, saldırıları bitince bonus
 *   eylemle bir vuruş daha (yarı canın altında iksiri varsa bonus eylem ona kalır); yanında düşman yoksa bir dostunun çarpıştığı düşmanın yanına (güvenliyse) yürür.
 * Saf; adaylar çağıranın denemesinden (`ok`) geçer.
 */
import type { Offset } from '../../rules/hex';
import { withinFt } from '../../rules/hexScale';
import { dansYolu, DANS, dostEs, esVar, ritimOf } from '../imzaDans';
import { acElYuvaProblem } from '../imzaGlargin';
import { acElMi, acElVurusu, GLARGIN, glarginMi, MIDE } from '../glarginCore';
import { kandirilmis, SURET } from '../imzaSuret';
import { hasImza, imzaLevelOf } from '../imzaCore';
import { uzak166 } from '../mesafe166';
import { enemyAdjacent } from '../range';
import { ucOn } from '../ucAltSinifSurum';
import { resourceLeft, type BattleEvent, type BattleState, type Combatant, type Command } from '../types';

export interface UcYardim {
  /** Öncelik sırasıyla görülen düşmanlar. */ foes: () => Combatant[];
  tehdit: (c: Combatant) => number;
  /** Komutun olayları; geçersizse null. */ dene: (c: Command) => BattleEvent[] | null;
  /** Güvenli (riski düşük) yürüme yerleri ve maliyetleri. */ yerler: () => Array<{ to: Offset; cost: number }>;
}
const guc = (a: Combatant, k: string, x: object = {}): Command => ({ type: 'use_feature', actorId: a.id, feature: `imza:${k}`, ...x } as Command);
/** Yürüyüş fırsat saldırısı ya da hasar doğuruyor mu. */
const temiz = (a: Combatant, evs: BattleEvent[] | null): boolean => !!evs && !evs.some((e) => e.type === 'attack_resolved' || ('targetId' in e && e.targetId === a.id && 'appliedDamage' in e && (e.appliedDamage ?? 0) > 0));
const bitisik = (s: BattleState, a: Combatant, b: Combatant) => withinFt(uzak166(s, a, b), 5, s);

/** Turun başından itibaren her adımda sorulan bonus/serbest karar; yoksa null. */
export function ucAdimi(s: BattleState, a: Combatant, h: UcYardim): Command | null {
  if (!a.imza || !ucOn(s) || !a.pos) return null;
  const ilk = (cs: Command[]): Command | null => cs.find((c) => h.dene(c)) ?? null;
  if (hasImza(a, DANS)) {
    const es = dostEs(s, a);
    if (!a.economy.bonus) {
      if (es && ritimOf(a) >= 3 && imzaLevelOf(a, DANS) >= 6) { const c = ilk([guc(a, `${DANS}/give-tempo`)]); if (c) return c; }
      if (!esVar(s, a) && resourceLeft(a, 'imzaDansEs') > 0) {
        const dostlar = Object.values(s.combatants).filter((c) => c.side === a.side && c.id !== a.id && c.hp > 0 && !c.civilian && !c.summon && withinFt(uzak166(s, a, c), 30, s)).sort((x, y) => h.tehdit(y) - h.tehdit(x));
        const dusman = [...h.foes()].filter((f) => withinFt(uzak166(s, a, f), 30, s)).sort((x, y) => h.tehdit(y) - h.tehdit(x));
        const dostEsi = dostlar.map((c) => guc(a, `${DANS}/partner-ally`, { targetId: c.id })), dusmanEsi = dusman.map((c) => guc(a, `${DANS}/partner-foe`, { targetId: c.id }));
        const c = ilk((imzaLevelOf(a, DANS) >= 6 ? [...dostEsi, ...dusmanEsi] : dusmanEsi).slice(0, 3));
        if (c) return c;
      }
    }
    if (es && a.hp <= a.maxHp * 0.6 && es.hp > es.maxHp * 0.4 && enemyAdjacent(s, a) && !enemyAdjacent(s, es)) { const c = ilk([guc(a, `${DANS}/swap-places`)]); if (c) return c; }
  }
  if (hasImza(a, SURET) && !a.economy.bonus && resourceLeft(a, 'imzaKandirma') > 0) {
    const foes = h.foes();
    const acik = foes.filter((f) => !kandirilmis(f, a.id) && withinFt(uzak166(s, a, f), 30, s) && !f.effects?.some((e) => e.grants?.includes('Incapacitated')));
    // Kimliksiz: vuracağı hedef (eylemi duruyorsa). Altında: vurmayacağı en tehlikeli düşman (tek düşman kandırılmaz: ilk vuruşu bozar).
    const hedef = imzaLevelOf(a, SURET) >= 10 && !a.economy.action ? acik.slice(0, 2) : foes.length > 1 ? acik.filter((f) => f.id !== foes[0]?.id).sort((x, y) => h.tehdit(y) - h.tehdit(x)).slice(0, 2) : [];
    const c = ilk(hedef.map((f) => guc(a, `${SURET}/beguile`, { targetId: f.id })));
    if (c) return c;
  }
  if (glarginMi(s, a)) {
    // GLARGIN-MIDE (229+): mide dolmaya yakın (en çok 3 boş yer) ve büyü yapabilen düşman varsa Geğirti (motor sürümü denetler).
    if (!a.economy.bonus && resourceLeft(a, MIDE) <= 3 && Object.values(s.combatants).some((f) => f.side !== a.side && f.hp > 0 && (f.spellNames.length > 0 || !!f.reactions?.some((r) => r.spell)))) {
      const c = ilk([guc(a, `${GLARGIN}/belch`)]); if (c) return c;
    }
    if (!acElYuvaProblem(s, a)) { const c = ilk([guc(a, `${GLARGIN}/slot-force`)]); if (c) return c; }
    const foes = h.foes();
    const yanda = foes.filter((f) => bitisik(s, a, f));
    const dostYanda = Object.values(s.combatants).some((c) => c.side === a.side && c.id !== a.id && c.hp > 0 && !!c.pos && bitisik(s, a, c));
    if (!a.economy.bonus && !a.economy.action && yanda.length && !dostYanda && resourceLeft(a, 'imzaAclik') > 0 && imzaLevelOf(a, GLARGIN) >= 10) { const c = ilk([guc(a, `${GLARGIN}/hunger-frenzy`)]); if (c) return c; }
    const saldirir = !a.economy.action || a.economy.attacksLeft > 0;
    const yuva = a.pactSlots ? a.pactSlots.left > 0 : a.spellSlots.some((n) => n > 0);
    // Saldırılar bitti: bonus eylemle bir Aç El vuruşu daha.
    const iksir = a.hp <= a.maxHp * 0.5 && Object.values(a.consumables ?? {}).some((n) => n > 0);
    const bonusVurus = !a.economy.bonus && !iksir && (!!a.bonusStrike || !!acElVurusu(s, a));
    if (bonusVurus && a.economy.action && !saldirir) { const c = ilk(yanda.slice(0, 3).map((f): Command => ({ type: 'bonus_strike', actorId: a.id, targetId: f.id }))); if (c) return c; }
    const el = a.weaponOptions.filter((o) => acElMi(s, a, o)).at(0);
    if (el && saldirir && (yuva || bonusVurus || a.economy.attacksLeft > 0 || a.effects?.some((e) => e.aclik))) {
      const c = ilk(yanda.slice(0, 3).map((f): Command => ({ type: 'attack', actorId: a.id, targetId: f.id, option: el })));
      if (c) return c;
      // Yanında düşman yokken, canı yerindeyse bir dostunun çarpıştığı en öncelikli düşmanın yanına yürür (cepheye tek başına çıkmaz).
      if (!yanda.length && !a.economy.action && a.hp > a.maxHp * 0.5) {
        const yer = h.yerler();
        const cephe = (f: Combatant) => Object.values(s.combatants).some((c) => c.side === a.side && c.id !== a.id && c.hp > 0 && !!c.pos && withinFt(uzak166(s, c, f), 10, s));
        for (const f of foes.filter(cephe).slice(0, 2)) {
          const aday = yer.filter((y) => withinFt(uzak166(s, { ...a, pos: y.to }, f), 5, s)).sort((x, y) => x.cost - y.cost).slice(0, 3);
          for (const y of aday) { const git: Command = { type: 'move', actorId: a.id, to: y.to }; if (temiz(a, h.dene(git))) return git; }
        }
      }
    }
  }
  return null;
}

/** Turu bitirmeden önce Ritim yürüyüşü: 15 ft'i tamamlayan, düşmandan uzak kalan, bedelsiz yer; yoksa null. */
export function ritimYuruyusu(s: BattleState, a: Combatant, h: UcYardim): Command | null {
  if (!a.imza || !ucOn(s) || !hasImza(a, DANS) || !a.pos || dansYolu(s, a) >= 15) return null;
  if (ritimOf(a) >= 3 && dansYolu(s, a) > 0) return null;
  const eksik = 15 - dansYolu(s, a);
  const foes = h.foes();
  if (!foes.length) return null;
  const yakin = (p: Offset) => Math.min(...foes.map((f) => uzak166(s, { ...a, pos: p }, f)));
  const simdi = yakin(a.pos);
  const aday = h.yerler().filter((y) => !withinFt(y.cost, eksik - 1, s) && !withinFt(yakin(y.to), 5, s)).sort((x, y) => Math.abs(yakin(x.to) - simdi) - Math.abs(yakin(y.to) - simdi) || x.cost - y.cost).slice(0, 6);
  for (const y of aday) {
    const c: Command = { type: 'move', actorId: a.id, to: y.to };
    const evs = h.dene(c);
    if (temiz(a, evs) && evs?.some((e) => e.type === 'effect_added' && e.targetId === a.id && e.effect.ritim) || (ritimOf(a) >= 3 && temiz(a, evs))) return c;
  }
  return null;
}
