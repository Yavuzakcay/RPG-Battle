/** Görev MENU-HASAR-HAK: menüdeki sayılar motorunkiyle aynı (gerçek savaş durumunda tohumlu komutların ortalaması), haklar doğru sayılır. */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { createMapBattle } from '../app/setup';
import { contextFor, dispatch } from './session';
import { applyEvent, execute, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
import { combatantFromMonster, combatantFromSheet } from '../battle/create';
import { getMonster, spells } from '../data';
import { ensureLang, setLang } from '../i18n';

import type { CharacterSheet } from '../rules/stats';
import { partyAt, seeded } from '../sim/balance';
import { buyuOzeti, komutOzeti, ortalama, silahOzeti } from './menuOzet';
import { buyuSatiri, kaynakMetni, sekmeMetni, slotsuzMetni } from './menuOzetMetin';
import { hakliOgeler, kalanVurus, kaynakOf, saldiriSatirlari } from './menuOge';
import { HedefOncesi, ogeMetni, ortakHak } from './MenuSatirlari';
import { visible, type MenuItem } from './actionMenu';

const SINIFLAR = ['fighter', 'wizard', 'cleric', 'rogue', 'ranger', 'barbarian', 'paladin', 'monk', 'sorcerer', 'warlock', 'bard', 'druid'];
const kagit = (k: string, lv: number, ek: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...partyAt(lv, `k18-${k}`).find((x) => x.classId === k)!, ...ek });
/** Karakter, yanında canı ve kurtulması nötr bir hedefle; sırası onda. */
function savas(sheet: CharacterSheet, ek: Partial<Combatant> = {}): { st: BattleState; a: Combatant } {
  const a = combatantFromSheet(sheet, { id: 'a', ownerId: 'p1' });
  const f = { ...combatantFromMonster(getMonster('ogre'), { id: 'ogre' }), maxHp: 9000, hp: 9000, ac: 5 };
  const s = dispatch(createMapBattle([{ ...a, initiativeBonus: 99 }, f], { mapId: 'orman', variantId: 'orman' } as never, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  const st = { ...s.state, combatants: { ...s.state.combatants, a: { ...s.state.combatants.a!, ...ek } } };
  return { st, a: st.combatants.a! };
}
const oge = (key: string, ek: Partial<MenuItem> = {}): MenuItem => ({ key, label: key, act: () => {}, ...ek });

/** Kritik olmayan isabetlerde hedefin kaybettiği canın ortalaması (gerçek komut, tohumlu zar). */
function olculen(st: BattleState, cmd: Command, kez = 1500, saveli = false): number {
  const rng = seeded(7);
  const ctx = contextFor(st, 'a');
  let top = 0, n = 0;
  for (let i = 0; i < kez; i++) {
    const r = execute(st, cmd, ctx, rng);
    if (!r.ok) throw new Error(r.error);
    const e = r.events.find((x): x is Extract<BattleEvent, { type: 'attack_resolved' }> => x.type === 'attack_resolved');
    if (e ? !e.hit || e.critical : !saveli) continue;
    const son = r.events.reduce(applyEvent, st).combatants.ogre!;
    top += 9000 - son.hp; n++;
  }
  return n ? top / n : 0;
}

afterEach(async () => { await setLang('tr'); });

describe('menüdeki ortalama = motorun ortalaması', () => {
  it.each(SINIFLAR)('%s: her silahın ortalaması', (k) => {
    const { st, a } = savas(kagit(k, 7));
    const yakin = a.weaponOptions.filter((o) => !o.range).slice(0, 2);
    expect(yakin.length).toBeGreaterThan(0);
    for (const option of yakin) {
      const m = silahOzeti(st, 'a', (targetId) => ({ type: 'attack', actorId: 'a', targetId, option }), false)!;
      // Hedef bitişikte değilse yanına al.
      const o = st.combatants.ogre!, yan = { col: a.pos!.col + 1, row: a.pos!.row };
      const bitisik = { ...st, combatants: { ...st.combatants, ogre: { ...o, pos: yan } } };
      const v = olculen(bitisik, { type: 'attack', actorId: 'a', targetId: 'ogre', option });
      // Koşulsuz hasar; koşullu ek (Divine/Primal Strike, Sneak Attack) yalnız ayrı yazılır, sahnede gelmişse toplama girer.
      const alt = ortalama(m.hasar), ust = alt + ortalama(m.kosullu);
      const yakinMi = (x: number) => Math.abs(v - x) <= Math.max(0.35, x * 0.05);
      expect(yakinMi(alt) || yakinMi(ust), `${option.label}: menü ${alt} (+${ust - alt}), motor ${v}`).toBe(true);
      expect(m.isabet).toBe(option.attackBonus);
    }
  });
});

describe('büyünün ortalaması = motorun ortalaması', () => {
  it.each(['wizard', 'cleric', 'sorcerer', 'warlock', 'bard', 'druid'])('%s: hasar büyüleri', (k) => {
    const { st: s0, a } = savas(kagit(k, 7));
    // Kurtulması hep tutmayan, bitişik olmayan hedef.
    const o = s0.combatants.ogre!;
    const st = { ...s0, combatants: { ...s0.combatants, ogre: { ...o, pos: { col: a.pos!.col + 2, row: a.pos!.row }, saves: Object.fromEntries(Object.keys(o.saves).map((x) => [x, -40])) as typeof o.saves } } };
    let n = 0;
    for (const sp of spells.filter((x) => a.spellNames.includes(x.name) && (x.mechanics.kind === 'attack' || x.mechanics.kind === 'save'))) {
      const cmd = [{ targetId: 'ogre' }, { targetId: '', targetHex: st.combatants.ogre.pos! }]
        .map((h) => ({ type: 'cast_spell', actorId: 'a', spellName: sp.name, ...h, ...(sp.mechanics.damageChoices ? { choice: sp.mechanics.damageChoices[0] } : {}) }) as Command).find((c) => execute(st, c, contextFor(st, 'a'), seeded(1)).ok);
      // Tür seçilen büyüde menü, ekranın ilk seçili türüyle yazar.
      const m = buyuOzeti(st, 'a', sp);
      if (!cmd || !m?.hasar.length || m.herTur || m.hasar.some((p) => p.kat > 1)) continue;
      const v = olculen(st, cmd, 1200, true);
      const x = ortalama(m.hasar);
      expect(Math.abs(v - x), `${sp.name}: menü ${x}, motor ${v}`).toBeLessThanOrEqual(Math.max(0.35, x * 0.05));
      n++;
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe('silah listesi', () => {
  it('büyülü silah kendi adıyla, tabanı ve menziliyle; Rage ayrı ve koşullu', () => {
    const s = kagit('barbarian', 7);
    const { st, a } = savas({ ...s, itemNames: [...(s.itemNames ?? []), 'Weapon of Warning'], esyaTaban: { 'weapon-of-warning': 'longsword' } } as CharacterSheet);
    const l = saldiriSatirlari(st, a);
    const w = l.find((x) => x.ad.includes('Weapon of Warning'));
    expect(w?.ozet).toMatch(/isabet \+\d+ · .*kesici · ort\. .*erişim 5 ft.*koşullu \(Rage\)/);
    expect(l.some((x) => /\d+\/\d+ ft/.test(x.ozet))).toBe(true);
    expect(kalanVurus(a)).toBe(2);
    expect(kalanVurus({ ...a, economy: { ...a.economy, action: true, attacksLeft: 1 } })).toBe(1);
  });
  it('Sneak Attack koşullu ek', () => {
    const { st, a } = savas(kagit('rogue', 7));
    expect(saldiriSatirlari(st, a)[0]?.ozet).toContain('+4d6 koşullu (Sneak Attack)');
  });
  it('dar yerde en çok beş silah, kalanı sayıyla', () => {
    const { st, a } = savas(kagit('barbarian', 7));
    const cok = { ...a, weaponOptions: Array.from({ length: 7 }, () => a.weaponOptions[0]!) };
    const r = renderToStaticMarkup(<HedefOncesi onAc={() => {}} state={{ ...st, combatants: { ...st.combatants, a: cok } }} actor={cok} enCok={5} />);
    expect(r).toContain('+2 silah daha');
  });
  it('canavarın saldırıları da yazılır', () => {
    const { st: s0 } = savas(kagit('fighter', 7));
    const st = { ...s0, turnIndex: s0.order.indexOf('ogre') };
    expect(saldiriSatirlari(st, st.combatants.ogre!).map((x) => x.ozet).join()).toMatch(/isabet \+6 · 2d8\+4 .*ort\. 13/);
  });
});

describe('büyü satırı', () => {
  it('Fireball ve yukarı slot, Cure Wounds, hasarsız büyü', () => {
    const { st } = savas(kagit('wizard', 9));
    const b = (ad: string) => spells.find((s) => s.name === ad)!;
    expect(buyuSatiri(st, 'a', b('Fireball')).kisa).toMatch(/^8d6 ateş · ort\. 28 · 20 ft küre · DEX DC \d+$/);
    expect(buyuSatiri(st, 'a', b('Fireball'), { slotLevel: 5 } as never).kisa).toMatch(/^10d6 ateş · ort\. 35/);
    expect(buyuSatiri(savas({ ...kagit('cleric', 9), spellNames: ['Cure Wounds'] }).st, 'a', b('Cure Wounds')).kisa).toMatch(/2d8\S* can · ort\./);
    const m = buyuSatiri(st, 'a', b('Mage Armor')).kisa;
    expect(m.length).toBeGreaterThan(5);
    expect(m).not.toMatch(/ort\.|\dd\d/);
  });
  it('İngilizcede de yazılır', async () => {
    await setLang('en'); await ensureLang();
    const { st } = savas(kagit('wizard', 9));
    expect(buyuSatiri(st, 'a', spells.find((s) => s.name === 'Fireball')!).kisa).toMatch(/^8d6 fire · avg 28 · 20 ft/i);
  });
  it('bütün büyüler satır verir, çökmez; durum değişmez', () => {
    const { st: s0, a } = savas(kagit('wizard', 17));
    const bos: string[] = [];
    for (const sp of spells) {
      const st = { ...s0, combatants: { ...s0.combatants, a: { ...a, spellNames: [sp.name], spellSlots: [4, 3, 3, 3, 3, 2, 2, 1, 1] } } };
      const once = JSON.stringify(st);
      if (!buyuSatiri(st, 'a', sp).kisa) bos.push(sp.name);
      expect(JSON.stringify(st) === once, sp.name).toBe(true);
    }
    expect(bos).toEqual([]);
  }, 60000);
  it('süren etki de sayılır: Hex hasarı', () => {
    const { st } = savas(kagit('warlock', 7));
    expect(buyuOzeti(st, 'a', spells.find((s) => s.name === 'Eldritch Blast')!)?.hasar.reduce((n, p) => n + p.kat, 0)).toBeGreaterThanOrEqual(2);
  });
});

describe('kalan hak', () => {
  it('slot: kalan / toplam ve noktalar; cantrip sınırsız', () => {
    const { a } = savas(kagit('wizard', 7), { spellSlots: [4, 1, 2, 1, 0, 0, 0, 0, 0] });
    expect(sekmeMetni(a, 0).metin).toBe('sınırsız');
    expect(sekmeMetni(a, 3).metin).toBe('●●○ 2/3');
    expect(sekmeMetni(a, 2)).toEqual({ metin: '●○○ 1/3', tam: '1/3 hak' });
  });
  it('Pact Magic ve Mystic Arcanum ayrı', () => {
    const { a } = savas(kagit('warlock', 11));
    expect(sekmeMetni(a, 5).metin).toBe('Pact ●●● 3/3');
    expect(sekmeMetni(a, 1).metin).toBe('Pact (5. sv) ●●● 3/3');
    expect(sekmeMetni(a, 6).metin).toMatch(/^Arcanum ● 1\/1$/);
  });
  it('çoklu sınıf: ortak slot ile Pact havuzu ayrı sayılır', () => {
    const s = partyAt(9, 'mc-karma').find((x) => x.classes?.some((c) => c.classId === 'warlock'))!;
    const { a } = savas(s);
    expect(a.pactSlots).toBeTruthy();
    const m = sekmeMetni(a, 1).metin;
    expect(m).toMatch(new RegExp(`${a.spellSlots[0]}/${a.spellSlots[0]} · Pact.* ${a.pactSlots!.left}/${a.pactSlots!.max}`));
  });
  it('bedava ve eşya kullanımı ayrı; bitince 0 yazar', () => {
    const { a } = savas(kagit('ranger', 7));
    const sp = spells.find((s) => s.name === 'Hunter\'s Mark')!;
    expect(slotsuzMetni(a, sp)).toMatch(/^bedava \d\/\d$/);
    expect(slotsuzMetni({ ...a, resources: { ...a.resources, favoredEnemy: 0 } }, sp)).toMatch(/^bedava 0\/\d$/);
    const w = savas({ ...kagit('wizard', 9), itemNames: ['Wand of Fireballs'] }).a;
    expect(slotsuzMetni(w, spells.find((s) => s.name === 'Fireball')!)).toMatch(/^yük 7\/7/);
  });
  it('güç: kalan / toplam, dolduğu dinlenme, ortalama', () => {
    const { st, a } = savas(kagit('fighter', 7));
    const [w] = hakliOgeler(st, a, [oge('wind')]);
    expect(w?.hak).toBe(`${a.resources.secondWind}/${a.resourceCaps?.secondWind}`);
    expect(ogeMetni(st, a, w!).kisa).toBe('1d10+7 can · ort. 12,5 · kısa dinlenme +1, uzun hepsi');
    expect(kaynakOf(a, 'surge')).toBe('actionSurge');
    expect(kaynakMetni(a, 'actionSurge')).toEqual({ hak: '1/1', dolum: 'kısa dinlenmede dolar' });
  });
  it('hakkı biten güç gizlenmez, soluk ve "Hak kalmadı"; hakkı olmayan güç aynen', () => {
    const { st, a } = savas(kagit('fighter', 7), { resources: { ...kagitKaynak('fighter'), secondWind: 0 } });
    const l = hakliOgeler(st, a, [oge('wind', { reason: 'Second Wind hakkı yok' }), oge('dodge', { reason: 'x' }), oge('strike')]);
    expect(visible(l).map((x) => x.key)).toEqual(['strike', 'wind']);
    const w = l.find((x) => x.key === 'wind')!;
    expect(w).toMatchObject({ bitti: true, reason: 'Hak kalmadı' });
    expect(ogeMetni(st, a, w).kisa).toMatch(/^Hak kalmadı · kısa dinlenme \+1, uzun hepsi · 1d10\+7 can · ort\. 12,5$/);
    expect(l.find((x) => x.key === 'dodge')).toEqual(expect.objectContaining({ reason: 'x' }));
    // Hakkı varken başka nedenle kapalı (eylem harcandı) güç bugünkü gibi gizli.
    expect(visible(hakliOgeler(st, { ...a, resources: { ...a.resources, secondWind: 1 } }, [oge('wind', { reason: 'Hızlı eylem kullanıldı' })]))).toEqual([]);
  });
  it('Wild Shape: hak grubun başında bir kez, bitince biçim listesi yerine tek satır', () => {
    const { st, a } = savas(kagit('druid', 7));
    const l = hakliOgeler(st, a, [oge('shape-wolf'), oge('shape-ape')]);
    expect(ortakHak(l)).toMatch(/^3\/3 · kısa dinlenme \+1/);
    const b = { ...a, resources: { ...a.resources, wildShape: 0 } };
    const k = hakliOgeler(st, b, [oge('shape-wolf', { reason: 'yok' }), oge('shape-ape', { reason: 'yok' })]);
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ label: 'Wild Shape', hak: '0/3', reason: 'Hak kalmadı' });
  });
  it('Lay On Hands: motorun varsayılan miktarı değil, havuz', () => {
    const { st, a } = savas(kagit('paladin', 7));
    const f = a.features!.find((x) => x.effect.kind === 'healPool')!;
    const [x] = hakliOgeler(st, a, [oge(f.key)]);
    expect(x?.hak).toBe('35/35');
    expect(ogeMetni(st, a, x!).kisa).toBe('havuzdan seçtiğin kadar can · uzun dinlenmede dolar');
  });
  it('eşya: iksirin zarı ve ortalaması', () => {
    const { st } = savas({ ...kagit('cleric', 7), itemNames: ['Potion of Healing'] });
    const o = komutOzeti(st, 'a', 'x', (kime) => [{ type: 'use_item', actorId: 'a', itemId: 'potion-of-healing', targetId: kime }]);
    expect(ortalama(o!.can)).toBe(7);
    expect(ogeMetni(st, st.combatants.a!, oge('item-potion-of-healing')).kisa).toBe('2d4+2 can · ort. 7');
  });
});
function kagitKaynak(k: string): Record<string, number> { return combatantFromSheet(kagit(k, 7), { id: 'a', ownerId: 'p1' }).resources; }
