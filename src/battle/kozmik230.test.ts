/**
 * Görev KOZMIK-IKI (kural sürümü 230): Glargin, Biçimlenemeyen Sima ve Sima Parçası. Her gücün başarılı ve başarısız hâli, eski sürüm
 * kapısı, kayıt/replay ve çevrimiçi oda.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { createMapBattle } from '../app/setup';
import { OdaHost } from '../room/host';
import { OdaIstemci } from '../room/client';
import { bellekHub } from '../room/adapters/memory';
import { SCENARIOS, partyAt, seeded } from '../sim/balance';
import { dispatch, type Session } from '../ui/session';
import { chooseCommand } from './ai';
import { legendaryOf, k19Legendary } from './boss';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion } from './create';
import { replay } from './index';
import { altitudeCapFt } from './altitude';
import { hovers } from './flight';
import { bossFigure } from '../ui/tokenSize';
import { KOZMIK_VERSION } from './kozmikSurum';
import { buyucu, mk, o, olay, yaratikSahnesi, zar, type Kur, type Sahne, type Yaratik } from './metinKit';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY, type BattleEvent, type Combatant, type Command } from './types';

const V = KOZMIK_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
type S = Sahne & { idx: (ad: string) => number };
const yar = (id: string, k: Yaratik = {}, x: Partial<Kur> = {}): S => yaratikSahnesi(id, k, { surum: V, ...x });
const glargin = (k: Yaratik = {}, x: Partial<Kur> = {}) => yar('glargin', k, x);
const sima = (k: Yaratik = {}, x: Partial<Kur> = {}) => yar('bicimlenemeyen-sima', k, x);
const vur = (r: S, ad: string, targetId: string, z = zar()) => r.yap({ type: 'monster_attack', actorId: 'X', targetId, attackIndex: r.idx(ad) }, z);
const yetenek = (r: S, abilityId: string, z = zar(), ek: object = {}) => r.yap({ type: 'monster_ability', actorId: 'X', abilityId, ...ek } as Command, z);
const TUTULU: Partial<Combatant> = { grapple: { by: 'X', escapeDc: 20 } as Combatant['grapple'], conditions: ['Grappled'] };
/** Partinin bütün kurtarmaları tutar. */
const saglam = (r: S): S => { for (const i of ['A', 'B', 'C']) r.yama(i, { saves: { str: 30, dex: 30, con: 30, int: 30, wis: 30, cha: 30 } }); return r; };
const yuzsuz = (c: Combatant) => !!c.effects?.some((e) => e.muted && e.name.endsWith('Yüzsüz'));
const mesafe = (r: S, a: string, b: string) => Math.abs((r.c(a).pos?.col ?? 0) - (r.c(b).pos?.col ?? 0)) + Math.abs((r.c(a).pos?.row ?? 0) - (r.c(b).pos?.row ?? 0));

describe('kayıt', () => {
  it('onaylı sayılar, tür ve boy; efsanevi eylem 3, Legendary Resistance 3 / 2', () => {
    const g = getMonster('glargin'), v = getMonster('bicimlenemeyen-sima'), p = getMonster('sima-parcasi');
    expect([g.cr, g.ac, g.hp, g.size, g.creatureType]).toEqual(['24', 22, 520, 'H', 'aberration']);
    expect([v.cr, v.ac, v.hp, v.size, v.creatureType]).toEqual(['20', 20, 335, 'H', 'ooze']);
    expect([p.cr, p.size, p.creatureType]).toEqual(['5', 'L', 'ooze']);
    for (const [id, lr] of [['glargin', 3], ['bicimlenemeyen-sima', 2], ['sima-parcasi', 0]] as const) {
      const c = combatantFromMonster(getMonster(id), { id: 'q' });
      expect(c.resources.legendaryResistance ?? 0, id).toBe(lr);
    }
    const r = glargin();
    expect(legendaryOf(r.state, r.c('X'))?.uses).toBe(3);
    expect(r.c('X').traits).toContain('hover');
    expect(sima().c('X').effects?.flatMap((e) => e.immune ?? [])).not.toContain('Blinded');
  });
});

describe('Glargin: süzülme', () => {
  const KILIC = { label: 'Kılıç', attackBonus: 9, damage: '1d8', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' } as never;
  it('uçuş 30 ft, yürümez; en çok 5 ft yükselir, orada 5 ft erişimle vurulur; 229 kaydında süzülme yok', () => {
    const r = glargin();
    expect([r.c('X').speed, hovers(r.c('X')), altitudeCapFt(r.state, r.c('X'))]).toEqual([30, true, 5]);
    expect(r.yap({ type: 'vertical_move', actorId: 'X', toFt: 10 } as Command).hata).toBeDefined();
    expect(r.yap({ type: 'vertical_move', actorId: 'X', toFt: 5 } as Command).hata).toBeUndefined();
    expect(r.c('X').altitudeFt).toBe(5);
    r.turaGel('A');
    expect(r.yap({ type: 'attack', actorId: 'A', targetId: 'X', option: KILIC }).hata).toBeUndefined();
    expect(combatantFromMonster(getMonster('glargin'), { id: 'q', kuralSurumu: ONCE }).suzulur).toBeUndefined();
  });
  it('zorlu arazi yavaşlatmaz; hızı sıfıra inse de, sersemlese de düşmez', () => {
    const tiles = Array.from({ length: 15 }, () => 't'.repeat(24));
    const yol = (r: S) => r.yap({ type: 'move', actorId: 'X', to: o(5, 11) });
    const g = glargin({}, { tiles, place: { A: o(12, 5), C: o(20, 12) } });
    expect(yol(g).hata).toBeUndefined();
    const v = sima({}, { tiles, place: { A: o(12, 5), C: o(20, 12) } });
    expect(yol(v).hata).toBeDefined();
    const d = glargin({ X: { conditions: ['Stunned'] } });
    d.yama('X', { altitudeFt: 5, conditions: ['Stunned'] });
    const once = d.c('X').hp;
    d.turaGel('B');
    expect([d.c('X').hp, d.events.some((e) => e.type === 'map_effect' && e.targetId === 'X')]).toEqual([once, false]);
  });
  it('yapay zekâ partiden kaçmaz: yükselmez, uzaktayken yaklaşır', () => {
    const r = glargin({}, { place: { A: o(18, 5), B: o(19, 7), C: o(19, 3) } });
    const uzak = mesafe(r, 'X', 'A');
    for (let i = 0; i < 12 && r.sira() === 'X' && r.state.status === 'active'; i++) { const s = r.yap(chooseCommand(r.state)); if (s.hata) break; }
    expect(Math.min(mesafe(r, 'X', 'A'), mesafe(r, 'X', 'B'), mesafe(r, 'X', 'C'))).toBeLessThan(uzak);
    expect(r.events.some((e) => e.type === 'altitude_changed' && e.targetId === 'X' && e.altitudeFt > 5)).toBe(false);
  });
  it('görünüm: iki bossun can çubuğu figürün altında; Sima süzülmez', () => {
    for (const id of ['glargin', 'bicimlenemeyen-sima']) expect(bossFigure(getMonster(id).avatar)?.ayakta, id).toBe(true);
    expect(hovers(sima().c('X'))).toBe(false);
  });
});

describe('Glargin', () => {
  // B büyücü/şifacı turu: A'yı iyileştirir; X 60 ft içinde.
  const sifa = (surum: number, uzak = false, xhp = 300) => {
    const r = glargin({ X: { hp: xhp }, A: { hp: 100 }, B: buyucu(['Cure Wounds']) }, { surum, place: { A: uzak ? o(23, 5) : o(8, 5), B: uzak ? o(22, 5) : o(9, 5) } });
    r.turaGel('B');
    r.yama('X', { hp: xhp }); r.yama('A', { hp: 100 });
    const ev = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Cure Wounds', targetId: 'A' } as Command);
    expect(ev.hata).toBeUndefined();
    return { r, ev, kazanc: r.c('A').hp - 100 };
  };
  it('Açlık: 60 ft içindeki düşman can kazanınca yarısı kadar (aşağı yuvarlanır); turda bir', () => {
    const { r, kazanc } = sifa(V);
    expect(kazanc).toBeGreaterThan(1);
    expect(r.c('X').hp).toBe(300 + Math.floor(kazanc / 2));
    r.yama('B', { economy: FRESH_ECONOMY });
    const simdi = r.c('X').hp;
    expect(r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Cure Wounds', targetId: 'A' } as Command).hata).toBeUndefined();
    expect(r.c('X').hp).toBe(simdi);
  });
  it('Açlık: uzaktaki, geçici can, tam can ve 229 savaşı tetiklemez', () => {
    expect(sifa(V, true).r.c('X').hp).toBe(300);
    expect(sifa(ONCE).r.c('X').hp).toBe(300);
    expect(sifa(V, false, 520).r.c('X').hp).toBe(520);
    const r = glargin({ X: { hp: 300 }, B: buyucu(['False Life']) }, { place: { B: o(9, 5) } });
    r.turaGel('B'); r.yama('X', { hp: 300 });
    const ev = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'False Life', targetId: 'B' } as Command);
    expect(ev.hata).toBeUndefined();
    expect(r.c('B').tempHp ?? 0).toBeGreaterThan(0);
    expect(r.c('X').hp).toBe(300);
  });
  it('Kollar: üç vuruş, 15 ft, isabette hasar (+ ateş) ve Grappled; ıskada hiçbiri', () => {
    const r = glargin();
    const ev = r.yap({ type: 'multiattack', actorId: 'X', targetId: 'A' });
    expect(olay(ev, 'attack_resolved').filter((e) => e.actorId === 'X')).toHaveLength(3);
    expect(r.c('A').grapple?.by).toBe('X');
    expect(r.c('A').hp).toBeLessThan(400);
    const iska = glargin();
    vur(iska, 'Grasping Arm', 'A', zar({ saldiri: 1 }));
    expect([iska.c('A').hp, iska.c('A').grapple]).toEqual([400, undefined]);
  });
  it('Yutma: tuttuğu hedef STR kurtarmasını kaybedince içeride; başarırsa değil; aynı anda bir kişi', () => {
    const r = glargin({ A: TUTULU, B: TUTULU });
    expect(yetenek(r, 'swallow').hata).toBeUndefined();
    const icerde = () => ['A', 'B'].filter((i) => r.c(i).effects?.some((e) => e.swallowedBy === 'X'));
    expect(icerde()).toHaveLength(1);
    r.taze('X'); expect(yetenek(r, 'swallow').hata).toBeDefined();
    expect(icerde()).toHaveLength(1);
    const g = saglam(glargin({ A: TUTULU }));
    yetenek(g, 'swallow');
    expect(g.c('A').effects?.some((e) => e.swallowedBy) ?? false).toBe(false);
  });
  it('Çekim: kaybeden 20 ft yaklaşır, başaran yerinde kalır; bonus eylem', () => {
    const r = glargin({}, { place: { B: o(14, 5) } });
    const once = mesafe(r, 'X', 'B');
    expect(yetenek(r, 'pull').hata).toBeUndefined();
    expect(mesafe(r, 'X', 'B')).toBeLessThan(once);
    expect([r.c('X').economy.bonus, !!r.c('X').economy.action]).toEqual([true, false]);
    const g = saglam(glargin({}, { place: { B: o(14, 5) } }));
    yetenek(g, 'pull');
    expect(mesafe(g, 'X', 'B')).toBe(once);
  });
  it('Çöküş: Force + Fire, başarıda yarısı', () => {
    const at = (gec = false) => { const r = gec ? saglam(glargin()) : glargin(); const ev = vur(r, 'Collapse', ''); expect(ev.hata).toBeUndefined(); return { ev, kayip: 400 - r.c('A').hp }; };
    const tam = at(), yari = at(true);
    expect(tam.kayip).toBe(8 * 5 + 8 * 4);
    expect(yari.kayip).toBe(tam.kayip / 2);
  });
  it('Son Işık: ölünce bir kez; DEX kurtarmasında yarısı; zincir ölümde yinelenmez', () => {
    const oldur = (gec: boolean, aHp = 400) => {
      const r = glargin({ X: { hp: 1, resources: {} }, A: { hp: aHp }, B: { weaponOptions: [{ label: 'Kılıç', attackBonus: 20, damage: '4d10+20', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' }] } }, { place: { B: o(5, 6) } });
      r.turaGel('B'); r.yama('X', { hp: 1 }); r.yama('A', { hp: aHp }); r.yama('B', { hp: 400 }); if (gec) saglam(r);
      const ev = r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: r.c('B').weaponOptions[0]! });
      expect(ev.hata).toBeUndefined();
      return { r, ev };
    };
    const t = oldur(false), y = oldur(true);
    const isik = (e: { events: BattleEvent[] }) => olay(e, 'area_used').length;
    expect(isik(t.ev)).toBe(1);
    expect(400 - t.r.c('A').hp).toBe(14 * 3);
    expect(400 - y.r.c('A').hp).toBe(7 * 3);
    // A bu patlamayla düşer: patlama yinelenmez; sonraki komutta da yok.
    const z = oldur(false, 5);
    expect(z.r.c('A').hp).toBe(0);
    expect(isik(z.ev)).toBe(1);
  });
  it('efsanevi: İçe Çek (STR), Kavrayan Kol, Süzülüş', () => {
    const f = (gec: boolean) => {
      const r = glargin({}, { place: { A: o(14, 5), B: o(10, 12) } });
      if (gec) saglam(r);
      const a = legendaryOf(r.state, r.c('X'))!.actions.find((q) => q.id === 'drag-in')!;
      const once = mesafe(r, 'X', 'A');
      r.state = applyEvents(r.state, k19Legendary(r.state, r.c('X'), a, [r.c('A')], zar()));
      return once - mesafe(r, 'X', 'A');
    };
    expect(f(false)).toBeGreaterThan(3);
    expect(f(true)).toBe(0);
    const r = glargin();
    expect(legendaryOf(r.state, r.c('X'))!.actions.map((a) => a.id)).toEqual(['drag-in', 'grasping-arm', 'drift']);
    r.turaGel('B');
    expect(r.events.some((e) => e.type === 'legendary_used' && e.actorId === 'X')).toBe(true);
  });
});

describe('Biçimlenemeyen Sima', () => {
  it('Yüz Alma: WIS kaybedilirse Yüzsüz (sözlü büyü yok, saldırı dezavantajlı); başarıda yok; tur sonunda yeniden atar', () => {
    const r = sima({ A: buyucu(['Fire Bolt']) });
    vur(r, 'Pseudopod', 'A');
    expect(yuzsuz(r.c('A'))).toBe(true);
    expect(olay(r.events, 'condition_save')).toHaveLength(1);
    r.turaGel('A');
    expect(r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'X' } as Command).hata).toBeDefined();
    r.yama('A', { weaponOptions: [{ label: 'Asa', attackBonus: 9, damage: '1d6', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'asa' }] });
    const s = r.yap({ type: 'attack', actorId: 'A', targetId: 'X', option: r.c('A').weaponOptions[0]! });
    expect(olay(s, 'attack_resolved')[0]?.mode).toBe('disadvantage');
    saglam(r); r.son();
    expect(yuzsuz(r.c('A'))).toBe(false);
    const g = saglam(sima());
    vur(g, 'Pseudopod', 'A');
    expect(g.c('A').hp).toBeLessThan(400);
    expect(yuzsuz(g.c('A'))).toBe(false);
  });
  it('Yüz Alma: aynı anda en çok üç kişi; biri kurtulunca yer açılır', () => {
    const D = mk('D', { side: 'party', ownerId: 'p1', hp: 400, maxHp: 400, saves: { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 } });
    const r = sima({}, { extra: [D], place: { A: o(6, 5), B: o(4, 5), C: o(5, 7), D: o(7, 5) } });
    for (const id of ['A', 'B', 'C', 'D']) { r.taze('X'); expect(vur(r, 'Pseudopod', id).hata, id).toBeUndefined(); }
    expect(['A', 'B', 'C', 'D'].filter((i) => yuzsuz(r.c(i)))).toEqual(['A', 'B', 'C']);
    r.yama('B', { effects: [] });
    r.taze('X'); vur(r, 'Pseudopod', 'D');
    expect(yuzsuz(r.c('D'))).toBe(true);
  });
  it('Kamçı Dokunaç: uzaktan yakalar ve yanına çeker; ıskada yok. Çoklu saldırıda ardından iki Yalancı Kol', () => {
    const r = sima({}, { place: { A: o(14, 5), B: o(10, 12) } });
    const ev = r.yap({ type: 'multiattack', actorId: 'X', targetId: 'A' });
    expect(olay(ev, 'attack_resolved').map((e) => e.label)).toEqual(['Lashing Tendril', 'Pseudopod', 'Pseudopod']);
    expect(mesafe(r, 'X', 'A')).toBeLessThanOrEqual(2);
    expect(r.c('A').grapple?.by).toBe('X');
    const g = sima({}, { place: { A: o(14, 5) } });
    vur(g, 'Lashing Tendril', 'A', zar({ saldiri: 1 }));
    expect([g.c('A').pos, g.c('A').grapple]).toEqual([o(14, 5), undefined]);
  });
  it('Yutma (Acid): kaybeden içeride ve tur başında asit hasarı; başaran değil', () => {
    const r = sima({ A: TUTULU });
    expect(yetenek(r, 'swallow').hata).toBeUndefined();
    const e = r.c('A').effects?.find((q) => q.swallowedBy === 'X');
    expect(e?.swallow?.type).toBe('acid');
    const g = saglam(sima({ A: TUTULU }));
    yetenek(g, 'swallow');
    expect(g.c('A').effects?.some((q) => q.swallowedBy) ?? false).toBe(false);
  });
  it('Bakış: Psychic + bir tur Frightened; başarıda yarı hasar, korku yok', () => {
    const at = (gec = false) => { const r = gec ? saglam(sima()) : sima(); expect(r.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: r.idx('Gaze'), targetHex: o(9, 5) } as Command).hata).toBeUndefined(); return r; };
    const t = at(), y = at(true);
    expect(400 - t.c('A').hp).toBe(60);
    expect(400 - y.c('A').hp).toBe(30);
    expect([t.c('A').conditions.includes('Frightened'), y.c('A').conditions.includes('Frightened')]).toEqual([true, false]);
    t.turaGel('A'); t.son();
    expect(t.c('A').conditions).not.toContain('Frightened');
  });
  it('Bölünme: yarı canda bir kez iki parça; Sima düşünce dağılırlar. 229: bölünme yok', () => {
    const KILIC = { label: 'Kılıç', attackBonus: 20, damage: '4d10+20', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' };
    const oyna = (surum: number) => {
      const r = sima({ X: { resources: {} }, B: { weaponOptions: [KILIC] } }, { surum, place: { B: o(4, 5) } });
      const parca = () => Object.values(r.state.combatants).filter((c) => c.monsterId === 'sima-parcasi' && !c.summon?.gone && c.hp > 0);
      const darbe = (hp: number) => { r.turaGel('B'); if (r.sira() !== 'B') r.turaGel('B'); r.yama('X', { hp }); expect(r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: KILIC as never }).hata).toBeUndefined(); };
      darbe(170); const ilk = parca().length;
      darbe(150); const sonra = parca().length;
      darbe(1);
      return [ilk, sonra, parca().length, r.c('X').hp];
    };
    expect(oyna(V)).toEqual([2, 2, 0, 0]);
    expect(oyna(ONCE).slice(0, 3)).toEqual([0, 0, 0]);
  });
  it('Corrosive Form: büyüsüz silah aşınır, büyülü silah aşınmaz', () => {
    const asin = (ek: object) => {
      const silah = { label: 'Kılıç', weaponId: 'longsword', attackBonus: 20, damage: '1d8', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç', ...ek };
      const r = sima({ B: { weaponOptions: [silah] } }, { place: { B: o(4, 5) } });
      r.turaGel('B');
      r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: silah as never });
      return r.c('B').effects?.some((e) => e.corroded) ?? false;
    };
    expect(asin({})).toBe(true);
    expect(asin({ enchant: 1 })).toBe(false);
  });
  it('Akış (efsanevi): Yalancı Kol erişimi dışındakine yarım hızla yürüyüp vurur; 60 ft dokunaç erişimi sayılmaz', () => {
    const r = sima({ X: { legendaryUsed: ['borrowed-voice'] } as Partial<Combatant>, A: { hp: 400 } }, { place: { A: o(9, 5), B: o(5, 13), C: o(23, 0) } });
    const a = legendaryOf(r.state, r.c('X'))!.actions.find((q) => q.id === 'ooze-forward')!;
    const ev = k19Legendary(r.state, r.c('X'), a, [r.c('A')], zar());
    expect(ev.some((e) => e.type === 'moved' && e.actorId === 'X')).toBe(true);
    expect(olay(ev, 'attack_resolved').map((e) => [e.label, e.targetId])).toEqual([['Pseudopod', 'A']]);
    r.turaGel('B');
    expect(r.events.filter((e) => e.type === 'legendary_used').map((e) => e.type === 'legendary_used' && e.actionId)).toContain('ooze-forward');
  });
  it('Command (efsanevi Ödünç Ses) ve Confusion: kaybeden etkilenir, başaran etkilenmez', () => {
    const ses = (gec: boolean) => { const r = gec ? saglam(sima()) : sima(); r.turaGel('B'); return r.events.some((e) => e.type === 'effect_added' && !!e.effect.command); };
    expect([ses(false), ses(true)]).toEqual([true, false]);
    const conf = (gec = false) => { const r = gec ? saglam(sima()) : sima(); expect(yetenek(r, 'confusion').hata).toBeUndefined(); expect(r.c('X').resources['mab:confusion']).toBe(0); return ['A', 'B', 'C'].some((i) => r.c(i).effects?.some((e) => e.confused)); };
    expect([conf(), conf(true)]).toEqual([true, false]);
  });
});

describe('kayıt/replay, yapay zekâ ve çevrimiçi oda', () => {
  const SURUM = { protokol: 1, uygulama: 'kozmik', kuralSurumu: CURRENT_RULES };
  it.each([['glargin', 'buyuk-magara', 20], ['bicimlenemeyen-sima', 'k29-batak-kamp', 14]] as const)('%s: yapay zekâ savaşı replay ile ve odadaki iki oyuncuda aynı', async (id, sen, lvl) => {
    const sc = SCENARIOS.find((x) => x.id === sen)!;
    const party = partyAt(lvl, 'boss-hedef').map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i}`, ownerId: `p${i}` }));
    const rng = seeded(4);
    const hub = bellekHub();
    const host = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: 'gm', surum: SURUM, rng: seeded(1),
      oda: { ad: 'Masa', gmAdi: 'GM', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] } });
    await host.baslat();
    const uye = ['A', 'B'].map((istemciId) => new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId, ad: istemciId, surum: SURUM }));
    for (const u of uye) await u.baglan();
    hub.bosalt();
    let s: Session = createMapBattle([...party, combatantFromMonster(getMonster(id), { id: 'boss' })], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, rng);
    const yay = () => { host.yayinla(s.events); hub.bosalt(); };
    yay();
    s = dispatch(s, { type: 'start_battle' }, rng); yay();
    for (let i = 0; i < 45 && s.state.status === 'active'; i++) {
      const cmd = chooseCommand(s.state);
      const next = dispatch(s, cmd, rng);
      s = next.error && 'actorId' in cmd ? dispatch(s, { type: 'end_turn', actorId: cmd.actorId }, rng) : next;
      yay();
    }
    expect(s.state.kuralSurumu).toBe(CURRENT_RULES);
    expect(s.events.some((e) => e.type === 'legendary_used' && e.actorId === 'boss')).toBe(true);
    expect(replay(JSON.parse(JSON.stringify(s.events)) as BattleEvent[])).toEqual(JSON.parse(JSON.stringify(s.state)));
    for (const u of uye) { expect(u.durum?.round).toBe(s.state.round); expect(u.durum?.combatants.pc0?.hp).toBe(s.state.combatants.pc0?.hp); }
  }, 60000);
});
