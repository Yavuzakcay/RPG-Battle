/**
 * Kuyruk 19 (görev 7, SRD canavar yetenekleri; anahtar `srdK19`): canavar verisinde "desteklenmiyor" diye duran
 * yaygın özellikler savaş başında savaşçıya işlenir (veri `unsupported` metninden ayrıştırılır; `data/monsters.json`
 * değişmez):
 * - Durum bağışıklıkları (`immune`), Magic Resistance (büyülere save avantajı), Climb/Swim hızları (tırmanma,
 *   yüzme), Blindsight/Truesight/Tremorsense (özel duyular), Sunlight Sensitivity (gündüz haritasında saldırı
 *   dezavantajı), Illumination (ışık), Flyby (uçarken fırsat saldırısı almaz), Fire Aura (dokunana/başlayana 1d10
 *   Fire), Stench (5 ft'te tur başlayan CON save ya da Poisoned), Spider Climb, Ice Walk (buz/kar) / Web Walker (ağ).
 */
import { canavarKimligi, tabanDcEk } from './shapeMonsterCore';
import { notesOf, ozelKapali } from './ozelCanavar';
import { ws92On } from './ws92Surum';
import ws92Data from '../../data/ws92.json';
import { getMonster, monsterSpells, spells, type Monster } from '../data';
import { hasDarkness } from './maprules';
import { biyomEtkisi } from './biyom';
import { monsterAt } from './srdD1';
import { masterExceptions } from './srdD3';
import { srdD3On } from './srdD3Surum';
import { shape91On } from './shape91Surum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from './types';

const CONDS = ['Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'];

/** `m0`: canavar kaydı (Görev D2: çağrı bloğu gibi `monsters.json`'da olmayan kayıt için); yoksa `getMonster(c.monsterId)`. */
export function monsterTraitParts(state: BattleState, c: Combatant, m0?: Monster): { effects: ActiveEffect[]; traits: string[]; senses?: Combatant['senses']; zones: SpellZone[] } {
  const out = { effects: [] as ActiveEffect[], traits: [] as string[], zones: [] as SpellZone[] } as { effects: ActiveEffect[]; traits: string[]; senses?: Combatant['senses']; zones: SpellZone[] };
  const kimlik = canavarKimligi(c);
  if (!kimlik) return out;
  let m;
  try { m = m0 ?? getMonster(kimlik); } catch { return out; }
  // Görev D1: veri savaşın kural sürümünde (85 ve altı: eksik durum bağışıklığı notları SRD düzeltmesi öncesi gibi yok).
  m = monsterAt(m, state.kuralSurumu ?? 1);
  // Görev BOSS-ATOLYESI (B, 124+): kayıtlı canavarda kaydın kendi notları (hız, durum bağışıklığı, açık bırakılan özellikler).
  const u = notesOf(c, m);
  const fx: Partial<ActiveEffect> = {};
  for (const s of u) {
    // Görev WS91 (91+; SRD s. 305 Archmage "Charmed (with Mind Blank)"): koşullu bağışıklık, koşulun büyüsü stat bloğunda
    // "cast before combat" yazılıysa savaşta geçerli (`beforeCombat`).
    if (s.startsWith('Durum bağışıklığı:')) fx.immune = s.slice(18).split(',').map((x) => x.trim())
      .map((x) => (shape91On(state) ? withSpell(x, kimlik) : x)).filter((x) => CONDS.includes(x));
    // Görev WS91 (91+; SRD s. 183 "Flying", "Hover"): süzülen canavar Prone/Incapacitated/hız 0 iken düşmez (`altitude.ts`).
    else if (s === 'Hover' && shape91On(state)) out.traits.push('hover');
    else if (s.startsWith('Hız: Climb') || s === 'Trait: Spider Climb') fx.climb = true;
    else if (s.startsWith('Hız: Swim')) out.traits.push('gift-of-the-depths');
    else if (s.startsWith('Duyu:')) {
      const sense = /(Blindsight|Truesight|Tremorsense) (\d+)/.exec(s);
      if (sense) out.senses = { ...(out.senses ?? c.senses ?? {}), [sense[1]!.toLowerCase()]: Math.max(Number(sense[2]), c.tabanId ? c.senses?.[sense[1]!.toLowerCase() as keyof NonNullable<Combatant['senses']>] ?? 0 : 0) };
    } else if (s === 'Trait: Magic Resistance') fx.saveAdvAgainst = ['spell'];
    else if (s === 'Trait: Sunlight Sensitivity' && state.map && !hasDarkness(state)) fx.attackDis = {};
    // Kuyruk A7: karanlık haritada güneş ışığına (Daylight) girince (sürüm 36+, `divine.ts` wardSources).
    else if (s === 'Trait: Sunlight Sensitivity' && state.map) out.traits.push('sunlight-sensitive');
    // Görev WS92 (92+; SRD "Bright Light in a N-foot radius and Dim Light for an additional N feet"): parlak + ek loş
    // stat bloğundan (`data/ws92.json`). 91 ve altı: hepsinde 30 ft parlak.
    else if (s === 'Trait: Illumination') {
      const il = (ws92Data.illumination as Record<string, number[]>)[m.id];
      Object.assign(fx, ws92On(state) && il ? { light: il[0], lightDim: il[1] } : { light: 6 });
    }
    else if (s === 'Trait: Flyby') out.traits.push('flyby');
    // SRD: Web Walker yalnızca ağların, Ice Walk yalnızca buz/karın hareket kısıtını kaldırır (Freedom of Movement değil).
    else if (s === 'Trait: Web Walker') fx.webWalker = true;
    else if (s === 'Trait: Ice Walk') fx.iceWalker = true;
    else if (s === 'Trait: Fire Aura' || s === 'Trait: Stench') {
      const stench = s === 'Trait: Stench';
      out.zones.push({ id: `srd19:${c.id}:${stench ? 'stench' : 'fire'}`, spellId: `srd19:${stench ? 'stench' : 'fire-aura'}`, name: stench ? 'Stench' : 'Fire Aura',
        casterId: c.id, side: c.side, dc: stench ? 10 : 0, slotLevel: 0, hexes: [], anchorId: c.id, radius: 1,
        ...(stench ? {} : { damage: '1d10' }),
        spec: stench ? { on: ['start'], targets: 'enemies', save: 'con', conditions: ['Poisoned'], hold: 'turn', color: '#7a8f3a', icon: '🤢' }
          : { on: ['start', 'enter'], once: true, targets: 'enemies', damageType: 'fire', color: '#ff7a33', icon: '🔥' } });
    }
  }
  // Görev BIYOM-BINEK (224+): alışık olduğu zemin zorlu arazi sayılmaz, batırmaz.
  Object.assign(fx, biyomEtkisi(state, kimlik));
  // Görev D3 (89+): efendi istisnası (Vampire Familiar: efendisi Vampire'dan Charmed olur; `data/srd-d3.json`).
  const except = srdD3On(state) && fx.immune?.length ? masterExceptions(kimlik) : undefined;
  if (except) {
    const own = Object.fromEntries(Object.entries(except).filter(([k]) => fx.immune?.includes(k)));
    if (Object.keys(own).length) fx.immuneExcept = own;
  }
  if (Object.keys(fx).length) out.effects.push({ ...fx, id: `srd19:${c.id}:traits`, name: m.name, sourceId: c.id } as ActiveEffect);
  return out;
}

type SpellRef = { name: string; level?: number; note?: string };

/** "Charmed (with Mind Blank)": büyü canavarın büyülerinde "cast before combat" ise "Charmed", değilse olduğu gibi (sayılmaz). */
function withSpell(x: string, monsterId: string): string {
  const m = /^(\w+) \(with (.+)\)$/.exec(x);
  if (!m) return x;
  const rec = monsterSpells[monsterId] as MonsterSpellRec | undefined;
  const all = [...(rec?.spellcasting?.atWill ?? []), ...(rec?.spellcasting?.daily ?? []).flatMap((g) => g.spells)];
  return all.some((r) => r.name === m[2] && r.note === 'cast before combat') ? (m[1] as string) : x;
}
type MonsterSpellRec = {
  spellcasting?: { ability: string; dc: number; attack?: number; atWill: SpellRef[]; daily: { uses: number; spells: SpellRef[] }[] };
  bonus?: { entry: string; uses?: number; spells: SpellRef[] }[];
  action?: { entry: string; uses?: number; spells: SpellRef[] }[];
};

/**
 * SRD canavar büyüleri (`data/canavar-buyuleri.json`): At Will slotsuz ve sınırsız (`atWill`), N/Day büyü başına N
 * kullanımlık kaynak (`mspell:<büyü>`), bonus eylem girdileri (Misty Step, Divine Aid) `mspell-b:<girdi>` kaynağıyla bonus
 * eylemle; "level N version" `castLevels`. DC ve saldırı bonusu bloktan (saldırı yazmıyorsa DC − 8). Oyunda kaydı olmayan
 * büyüler (6.+ seviye; görev 3+6) ve savaş dışı büyüler listeye girmez; "included in AC" (Mage Armor) zaten AC'de.
 */
export function monsterSpellParts(c: Combatant): Partial<Combatant> | null {
  // Görev BOSS-ATOLYESI (B, 124+): kayıtlı canavarda şablonun büyüleri kapatılabilir (`buyu`).
  if (ozelKapali(c, 'buyu')) return null;
  // Görev MAHSER-YOL-A PR2: canavar tabanlı kâğıtta büyüler ayrı kaynak olur (`tabanBuyu`, `spellByClass.taban`): sınıf DC'si değişmez.
  const kimlik = canavarKimligi(c);
  const rec = kimlik ? (monsterSpells[kimlik] as MonsterSpellRec | undefined) : undefined;
  if (!rec) return null;
  const known = (r: SpellRef) => { const sp = spells.find((x) => x.name === r.name); return sp && !sp.mechanics.offCombat && r.note !== 'included in AC' ? sp : undefined; };
  const names: string[] = []; const atWill: Record<string, 'any'> = {}; const resources: Record<string, number> = {};
  const free: Record<string, string> = {}; const levels: Record<string, number> = {};
  const add = (r: SpellRef) => { if (!names.includes(r.name)) names.push(r.name); if (r.level) levels[r.name] = r.level; };
  const sc = rec.spellcasting;
  for (const r of sc?.atWill ?? []) if (known(r)) { add(r); atWill[r.name] = 'any'; }
  for (const g of sc?.daily ?? []) for (const r of g.spells) if (known(r) && !atWill[r.name]) { add(r); const id = `mspell:${r.name}`; resources[id] = g.uses; free[r.name] = id; }
  for (const [kind, list] of [['b', rec.bonus], ['a', rec.action]] as const) {
    for (const e of list ?? []) {
      const ok = e.spells.filter((r) => known(r));
      if (!ok.length) continue;
      const id = `mspell-${kind}:${e.entry}`;
      for (const r of ok) { add(r); if (e.uses || kind === 'b') free[r.name] = id; else atWill[r.name] = 'any'; }
      if (e.uses || kind === 'b') resources[id] = e.uses ?? 99;
    }
  }
  if (!names.length) return null;
  const ability = (sc?.ability ?? 'cha') as keyof Combatant['modifiers'];
  const mod = c.modifiers[ability] ?? 0;
  const dc = sc?.dc || 8 + mod + 2;
  if (!c.monsterId) {
    const ek = tabanDcEk(c);
    return {
      spellNames: [...new Set([...c.spellNames, ...names])],
      tabanBuyu: Object.fromEntries(names.map((n) => [n, { ...(c.spellNames.includes(n) ? {} : { yalniz: true as const }), ...(levels[n] ? { level: levels[n] } : {}) }])),
      spellByClass: { ...(c.spellByClass ?? {}), taban: { dc: dc + ek, attack: (sc?.attack ?? dc - 8) + ek, mod } },
      atWill: { ...atWill, ...(c.atWill ?? {}) }, resources: { ...resources, ...c.resources }, freeSpells: { ...free, ...(c.freeSpells ?? {}) },
    };
  }
  return {
    spellNames: [...new Set([...c.spellNames, ...names])], spellSaveDc: dc, spellAttack: sc?.attack ?? dc - 8, spellMod: mod,
    atWill: { ...(c.atWill ?? {}), ...atWill }, resources: { ...c.resources, ...resources }, freeSpells: { ...(c.freeSpells ?? {}), ...free },
    ...(Object.keys(levels).length ? { castLevels: levels } : {}),
  };
}

/**
 * Tek canavarın özellik kurulumu (canavar özellikleri, duyular, auralar, canavar büyüleri). Savaş başında
 * `withMonsterTraits`, Görev D2'den beri (sürüm 88) savaş sırasında eklenen canavarda `monsterSetup.ts` aynı işlevi kullanır.
 */
export function monsterTraitSetup(state: BattleState, c0: Combatant, m?: Monster): { c: Combatant; zones: SpellZone[] } {
  let c = c0;
  const p = monsterTraitParts(state, c, m);
  const sp = monsterSpellParts(c);
  if (sp) c = { ...c, ...sp };
  return {
    zones: p.zones,
    c: !p.effects.length && !p.traits.length && !p.senses ? c : {
      ...c, effects: [...(c.effects ?? []), ...p.effects], ...(p.traits.length ? { traits: [...new Set([...(c.traits ?? []), ...p.traits])] } : {}),
      ...(p.senses ? { senses: p.senses } : {}),
    },
  };
}

/** Savaş başında bütün canavarlara (ve haritaya: auralar) uygulanır. */
export function withMonsterTraits(state: BattleState): BattleState {
  const combatants: Record<string, Combatant> = {};
  const zones: SpellZone[] = [];
  for (const [id, c] of Object.entries(state.combatants)) {
    const r = monsterTraitSetup(state, c);
    zones.push(...r.zones);
    combatants[id] = r.c;
  }
  const map = state.map && zones.length ? { ...state.map, zones: [...(state.map.zones ?? []), ...zones] } : state.map;
  return { ...state, combatants, ...(map ? { map } : {}) };
}

export type { BattleEvent };
