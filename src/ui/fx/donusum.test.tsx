/**
 * Görev DONUSUM-ANIM (yalnız görünüm): biçim değişimi ve diriltme animasyonu. Olaylar gerçek motordan: her tür için olay →
 * animasyon, dönüş (bırakma, biçim canı bitince, konsantrasyon), ele geçirme hariç, tek flaş, süreler ve zar hızı, ayar kapalıyken
 * ve geçmiş olaylarda (kayıt yükleme, geç katılma, yeniden bağlanma) oynamama, art arda olayda son biçim.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { applyEvents, execute } from '../../battle';
import { combatantFromMonster, combatantFromSheet, startBattle } from '../../battle/create';
import { GM, mk, P1 } from '../../battle/fixtures';
import { KARADUL_ID, SPIDER_KEY } from '../../battle/karadul';
import type { BattleEvent, BattleState, Combatant, Command, CommandContext } from '../../battle/types';
import { getMonster, spells } from '../../data';
import { blankCharacter, suggestedScores } from '../../rules/builder';
import type { Rng } from '../../rules/dice';
import type { Offset } from '../../rules/hex';
import type { CharacterSheet } from '../../rules/stats';
import { tokenFilters } from '../statusFx';
import { AvatarCircle } from '../Avatar';
import { fxShots } from './fxPlan';
import { canliDevam } from '../gorunumSirasi';
import { donusumAdimi, donusumPlan, donusumSuresi, donusumSuz, FLAS, ISIK, VERI } from './donusum';
import type { DonusumKaydi, FigurProps } from '../donusumDepo';
import { DonusumCizim } from './DonusumCizim';

const o = (col: number, row: number): Offset => ({ col, row });
const low: Rng = () => 0.01;
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const SLOTS = [4, 4, 4, 4, 4, 4, 4, 4, 4];
const POS: Record<string, Offset> = { A: o(3, 3), B: o(4, 3), C: o(2, 3) };

function arena(a: Combatant, b: Partial<Combatant> = {}, c: Partial<Combatant> = {}, bAs?: Combatant): BattleState {
  const parts = [a, bAs ?? mk('B', { side: 'enemies', hp: 60, maxHp: 60, monsterId: 'ogre', saves: LOW, ...b }), mk('C', { ownerId: 'p1', hp: 20, maxHp: 20, saves: LOW, ...c })];
  const s = startBattle('don', 'd-z-zemin', parts, () => 0.5, { map: { id: 'col' } }).state;
  const combatants = Object.fromEntries(Object.entries(s.combatants).map(([id, x]) => [id, { ...(x as Combatant), pos: POS[id]! }]));
  return { ...s, status: 'active', order: ['A', 'B', 'C'], turnIndex: 0, combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
}
const buyucu = (names: string[]) => mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, level: 17, spellNames: names, spellSlots: SLOTS, spellSaveDc: 30, spellAttack: 9, spellMod: 5 });
const karakter = (patch: Partial<CharacterSheet>) => combatantFromSheet({ ...blankCharacter('d').sheet, name: 'Ayla', classId: 'druid', subclassId: 'circle-of-the-land', level: 8, baseScores: suggestedScores('druid'), ...patch } as CharacterSheet, { id: 'A', ownerId: 'p1' });
function yap(s: BattleState, cmd: Command, ctx: CommandContext = P1, rng: Rng = low) {
  const r = execute(s, cmd, ctx, rng);
  if (!r.ok) throw new Error(r.error);
  return { once: s, sonra: r.state, olay: r.events, plan: donusumPlan(r.events, s, r.state).map((p) => [p.id, p.tur]) };
}
const degistir = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...s.combatants[id]!, ...p } } });
const buyu = (spellName: string, targetId: string): Command => ({ type: 'cast_spell', actorId: 'A', spellName, slotLevel: 9, targetId }) as Command;
const wild = (form?: string): Command => ({ type: 'wild_shape', actorId: 'A', ...(form ? { form } : {}) });
const tazele = (s: BattleState): BattleState => degistir(s, 'A', { economy: { ...s.combatants.A!.economy, bonus: false, action: false } });

/** `FxShots`'ın her çizimde sorduğu karar. */
const adim = (x: { once: BattleState; sonra: BattleState; olay: BattleEvent[] }, p: Partial<Parameters<typeof donusumAdimi>[0]> = {}) => {
  const gunluk: BattleEvent[] = [{ type: 'battle_started', state: x.once } as BattleEvent];
  return donusumAdimi({ onceki: { state: x.once, events: gunluk }, state: x.sonra, events: [...gunluk, ...x.olay], acik: true, an: 1000, hiz: 'normal', suren: new Map(), merkez: () => ({ x: 0, y: 0 }), lead: () => 0, ...p });
};

describe('dönüşüm: olay → animasyon', () => {
  it('Wild Shape', () => {
    expect(yap(arena(karakter({})), wild('wolf')).plan).toEqual([['A', 'donusum']]);
  });
  it.each([['Polymorph', 'B'], ['Polymorph', 'C'], ['True Polymorph', 'B'], ['Shapechange', 'A']])('%s (%s)', (ad, hedef) => {
    const r = yap(arena(buyucu([ad])), buyu(ad, hedef));
    expect(r.sonra.combatants[hedef]!.shape?.polymorph).toBe(true);
    expect(r.plan).toEqual([[hedef, 'donusum']]);
  });
  it('Animal Shapes: savaşta yapılamaz (kullanıcı kararı, G6); biçim olayı gelirse her hedefte oynar', () => {
    expect(spells.find((x) => x.name === 'Animal Shapes')!.mechanics).toMatchObject({ offCombat: true, battleHidden: true });
    const s = arena(buyucu(['Polymorph']));
    const stats = (yap(s, buyu('Polymorph', 'C')).olay.find((e) => e.type === 'shape_changed') as Extract<BattleEvent, { type: 'shape_changed' }>).stats;
    const olay: BattleEvent[] = ['A', 'C'].map((actorId) => ({ type: 'shape_changed', actorId, stats }));
    expect(donusumPlan(olay, s, applyEvents(s, olay)).map((p) => [p.id, p.tur])).toEqual([['A', 'donusum'], ['C', 'donusum']]);
  });
  it('Karadul örümcek biçimi ve bırakma', () => {
    const s = arena(karakter({ raceId: 'human', subclassId: KARADUL_ID, gender: 'kadin', level: 6, baseScores: { str: 8, dex: 14, con: 8, int: 10, wis: 15, cha: 16 } }));
    const r = yap(s, { type: 'use_feature', actorId: 'A', feature: SPIDER_KEY } as Command);
    expect(r.sonra.combatants.A!.shape?.spider).toBeTruthy();
    expect(r.plan).toEqual([['A', 'donusum']]);
    expect(yap(tazele(r.sonra), { type: 'use_feature', actorId: 'A', feature: SPIDER_KEY } as Command).plan).toEqual([['A', 'donus']]);
  });
  it('biçimden biçime de dönüşümdür; hedef kurtarmayı geçerse oynamaz', () => {
    const kurt = yap(arena(karakter({})), wild('wolf')).sonra;
    expect(yap(tazele(kurt), wild('black-bear')).plan).toEqual([['A', 'donusum']]);
    const s = arena(buyucu(['Polymorph']), { saves: { ...LOW, wis: 40 } });
    expect(yap(s, buyu('Polymorph', 'B')).plan).toEqual([]);
  });
  it('ele geçirme (Possession) hariç: girerken ve çıkarken', () => {
    const hayalet = { ...combatantFromMonster(getMonster('ghost'), { id: 'B' }), side: 'enemies' as const, ownerId: null };
    const s0 = arena(mk('A', { ownerId: 'p1', hp: 40, maxHp: 40, saves: LOW }), {}, {}, hayalet);
    const s = { ...s0, turnIndex: 1 };
    const attackIndex = s.combatants.B!.attacks.findIndex((x) => x.name === 'Possession');
    const r = yap(s, { type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex } as Command, GM);
    expect(r.olay.some((e) => e.type === 'shape_changed')).toBe(true);
    expect(r.sonra.combatants.A!.shape?.possession).toBeTruthy();
    expect(r.plan).toEqual([]);
    const cik: BattleEvent[] = [{ type: 'shape_changed', actorId: 'A', stats: null }];
    expect(donusumPlan(cik, r.sonra, applyEvents(r.sonra, cik))).toEqual([]);
  });
});

describe('eski hâle dönüş', () => {
  const kurt = () => tazele(yap(arena(karakter({})), wild('wolf')).sonra);
  it('bırakınca ve Incapacitated olunca', () => {
    expect(yap(kurt(), wild()).plan).toEqual([['A', 'donus']]);
    expect(yap(degistir(kurt(), 'A', { conditions: ['Incapacitated'] }), { type: 'end_turn', actorId: 'A' }).plan).toEqual([['A', 'donus']]);
  });
  it('biçim canı (geçici HP) bitince ve konsantrasyon düşünce', () => {
    const p = yap(arena(buyucu(['Polymorph'])), buyu('Polymorph', 'B')).sonra;
    expect(yap(degistir(p, 'B', { tempHp: 0 }), { type: 'end_turn', actorId: 'A' }).plan).toEqual([['B', 'donus']]);
    const s = degistir(p, 'A', { concentration: null });
    expect(yap(s, { type: 'end_turn', actorId: 'A' }).plan).toEqual([['B', 'donus']]);
  });
  it('dönünce jetonun kendi görünümü (alt soy, boya) geri gelir; biçimdeyken yok', () => {
    const s = arena(karakter({ raceId: 'elf', lineageId: 'drow' }));
    const av = s.combatants.A!.avatar;
    expect(av.look ?? av.tint).toBeTruthy();
    const r = yap(s, wild('wolf'));
    const b = r.sonra.combatants.A!.avatar;
    expect([b.look, b.tint, b.src]).toEqual([undefined, undefined, 'monsters/wolf.webp']);
    expect(yap(tazele(r.sonra), wild()).sonra.combatants.A!.avatar).toEqual(av);
  });
  it('biçimdeyken sınıf efekti (öfke) yok, dönünce var', () => {
    const c = { conditions: [], life: 'alive', exhaustion: 0, frenzy: true, rage: { refreshed: false, added: [] } };
    expect(tokenFilters({ ...c, shape: { form: 'Frog' } } as never)).not.toContain('rage');
    expect(tokenFilters({ ...c, shape: { form: 'A', possession: {} } } as never)).toContain('rage');
    expect(tokenFilters(c as never)).toContain('rage');
  });
});

describe('diriltme', () => {
  const olu = (p: Partial<Combatant> = {}) => degistir(arena(buyucu(['Revivify', 'Spare the Dying'])), 'C', { hp: 0, life: 'dead', diedRound: 1, conditions: ['Unconscious', 'Prone'], ...p });
  it('Revivify; diriltme ışığı bir kez (animasyonun içinde)', () => {
    const s = { ...olu() };
    const r = yap(degistir(s, 'C', { diedRound: s.round }), { type: 'cast_spell', actorId: 'A', spellName: 'Revivify', slotLevel: 3, targetId: 'C' } as Command);
    expect(r.plan).toEqual([['C', 'diriltme']]);
    const once = fxShots(r.olay, r.once), kalan = donusumSuz(once, donusumPlan(r.olay, r.once, r.sonra), () => 1200);
    expect(once.filter((x) => x.targetId === 'C' && x.sprite.id === ISIK!.id).length).toBeGreaterThan(0);
    expect(kalan.filter((x) => x.targetId === 'C' && x.sprite.id === ISIK!.id)).toEqual([]);
  });
  it('savaşta çalışan öbür diriltmeler: dirilten nefes, küllerinden doğma (can geri verilir)', () => {
    const s = olu();
    const olaylar: BattleEvent[][] = [
      [{ type: 'life_restored', targetId: 'C', hpAfter: 5, life: 'alive', label: 'Judgment Breath', to: o(2, 4) } as BattleEvent],
      [{ type: 'hp_adjusted', targetId: 'C', hpBefore: 0, hpAfter: 12, life: 'alive' } as unknown as BattleEvent],
    ];
    for (const e of olaylar) expect(donusumPlan(e, s, applyEvents(s, e)).map((p) => [p.id, p.tur])).toEqual([['C', 'diriltme']]);
  });
  it('sabitleme ve sıradan iyileştirme diriltme değildir', () => {
    const s = degistir(arena(buyucu(['Spare the Dying', 'Cure Wounds'])), 'C', { hp: 0, life: 'dying', conditions: ['Unconscious', 'Prone'] });
    expect(yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Spare the Dying', targetId: 'C' } as Command).plan).toEqual([]);
    const yarali = degistir(s, 'C', { hp: 3, life: 'alive', conditions: [] });
    expect(yap(yarali, { type: 'cast_spell', actorId: 'A', spellName: 'Cure Wounds', slotLevel: 1, targetId: 'C' } as Command).plan).toEqual([]);
  });
});

describe('süre ve tek flaş', () => {
  it('süreler veride: dönüşüm en çok 1,6 sn, dönüş 0,8, diriltme 1,2; Hızlı hızda yarısı', () => {
    expect(VERI.sureMs).toMatchObject({ donusum: 1600, donus: 800, diriltme: 1200 });
    for (const t of ['donusum', 'donus', 'diriltme'] as const) {
      expect(donusumSuresi(t, 'normal')).toBe(VERI.sureMs[t]);
      expect(donusumSuresi(t, 'off')).toBe(VERI.sureMs[t]);
      expect(donusumSuresi(t, 'fast')).toBe(VERI.sureMs[t] / 2);
    }
    expect(FLAS?.id).toBe('donusum-flas');
  });
  it.each(['Polymorph', 'True Polymorph', 'Shapechange'])('%s: büyünün kendi flaşı ayrıca oynamaz; geçici can parıltısı sonra', (ad) => {
    const hedef = ad === 'Shapechange' ? 'A' : 'B';
    const r = yap(arena(buyucu([ad])), buyu(ad, hedef));
    const flas = (x: ReturnType<typeof fxShots>) => x.filter((y) => y.targetId === hedef && y.sprite.id === 'donusum-flas').length;
    const ham = fxShots(r.olay, r.once), son = donusumSuz(ham, donusumPlan(r.olay, r.once, r.sonra), () => 1600);
    expect(flas(ham)).toBe(1);
    expect(flas(son)).toBe(0);
    expect(son.filter((y) => y.targetId === hedef && y.sprite.id === 'koruma-kutsama').every((y) => y.delay >= 1600)).toBe(true);
    // Hedef kurtarmayı geçerse (biçim değişmez) büyünün flaşı kalır.
    expect(flas(donusumSuz(ham, [], () => 1600))).toBe(1);
  });
});

describe('ne zaman oynar', () => {
  const r = () => yap(arena(karakter({})), wild('wolf'));
  it('canlı olayda oynar: zar beklemesi, süre ve eski hâl kayıtta', () => {
    const x = r(), a = adim(x, { lead: () => 700, hiz: 'fast' });
    expect(a.yaz).toHaveLength(1);
    expect(a.yaz[0]![1]).toMatchObject({ id: 'A', tur: 'donusum', sure: 800, gecikme: 700, an: 1000, once: { avatar: x.once.combatants.A!.avatar } });
  });
  it('efekt ayarı kapalı ya da hareketi azalt: kayıt yok, büyünün kendi efekti süzülmez', () => {
    const a = adim(r(), { acik: false });
    expect([a.plan, a.yaz, a.taze.length > 0]).toEqual([[], [], true]);
  });
  it('kayıt yükleme ve odaya geç katılma (tam anlık): geçmiş oynamaz', () => {
    const x = r(), b: BattleEvent = { type: 'battle_started', state: x.once } as BattleEvent;
    // Ekran yüklenmiş günlükle açılır: yeni olay yok.
    const g = [b, ...x.olay];
    expect(adim(x, { onceki: { state: x.sonra, events: g }, events: g })).toMatchObject({ canli: true, plan: [], yaz: [] });
    // Açık ekrana başka günlük gelir (yükle, tam anlık): aynı uzunlukta ya da uzun olsa da devam sayılmaz.
    const baska = [{ ...b }, ...x.olay.map((e) => ({ ...e }))];
    expect(adim(x, { onceki: { state: x.once, events: [b] }, events: baska })).toMatchObject({ canli: false, taze: [], plan: [], yaz: [] });
    expect(canliDevam(g, [b])).toBe(false);
  });
  it('yeniden bağlanınca yakalanan geçmiş oynamaz, sonraki canlı olay oynar', () => {
    const x = r(), b: BattleEvent = { type: 'battle_started', state: x.once } as BattleEvent;
    const g = [b, ...x.olay];
    expect(adim(x, { gecmisSonu: g.length })).toMatchObject({ canli: false, plan: [] });
    const y = yap(tazele(x.sonra), wild());
    const son = donusumAdimi({ onceki: { state: y.once, events: g }, state: y.sonra, events: [...g, ...y.olay], gecmisSonu: g.length, acik: true, an: 0, hiz: 'normal', suren: new Map(), merkez: () => ({ x: 0, y: 0 }), lead: () => 0 });
    expect(son.plan.map((p) => p.tur)).toEqual(['donus']);
  });
  it('art arda: son biçim güncel durumdan; bekleyen animasyon ekrandaki hâlden sürer, eski hâle dönmüşse kalkar', () => {
    const x = r(), b = x.once.combatants.A!;
    const kayit = { tur: 'donusum' as const, once: b, an: 1000, gecikme: 900, sure: 1600 };
    const ayi = yap(tazele(x.sonra), wild('black-bear'));
    // Zarlar hâlâ dönüyor: ekranda insan var, ayıya insandan geçer.
    expect(adim(ayi, { an: 1500, suren: new Map([['A', kayit]]) }).yaz[0]![1]!.once.shape).toBeUndefined();
    // Başlamış: ekrandaki kurttan.
    expect(adim(ayi, { an: 2500, suren: new Map([['A', kayit]]) }).yaz[0]![1]!.once.shape?.form).toBe(x.sonra.combatants.A!.shape!.form);
    const don = yap(tazele(x.sonra), wild());
    expect(adim(don, { an: 1500, suren: new Map([['A', kayit]]) }).yaz).toEqual([['A', null]]);
    // Tek adımda girip çıkan (olaylar birlikte): değişen bir şey yok.
    const ikisi = [...x.olay, { type: 'shape_changed', actorId: 'A', stats: null } as BattleEvent];
    expect(donusumPlan(ikisi, x.once, applyEvents(x.once, ikisi))).toEqual([]);
  });
});

describe('çizim', () => {
  const figurOf = (c: Combatant, scale: number): FigurProps => ({ avatar: c.avatar, cx: 100, cy: 80, r: 20, scale }) as FigurProps;
  const ciz = (x: ReturnType<typeof yap>, id: string, boylar: [number, number], hiz: 'normal' | 'fast' = 'normal') => {
    const k = { ...adim(x, { hiz }).yaz.find(([y]) => y === id)![1]!, no: 1, Ciz: DonusumCizim } as DonusumKaydi;
    const c = x.sonra.combatants[id]!;
    return renderToStaticMarkup(<svg><DonusumCizim kayit={k} c={c} figur={figurOf(c, boylar[1])} boy={(y) => (y === c ? boylar[1] : boylar[0])} /></svg>);
  };
  it('dönüşüm: eski ve yeni biçimin figürü ve silüeti, boy eskiden yeniye, tek flaş, süre değişkenleri', () => {
    const ogre = { ...combatantFromMonster(getMonster('ogre'), { id: 'B' }), saves: LOW };
    const x = yap(arena(buyucu(['Polymorph']), {}, {}, ogre), buyu('Polymorph', 'B'));
    const html = ciz(x, 'B', [2, 1]);
    // Sunucu çiziminde görsel yüklenmez: figür jetonun baş harfleridir (figür + silüet = iki kez).
    const kac = (c: Combatant) => html.split(`>${c.avatar.label}</text>`).length - 1;
    expect(x.once.combatants.B!.avatar.label).not.toBe(x.sonra.combatants.B!.avatar.label);
    expect([kac(x.once.combatants.B!), kac(x.sonra.combatants.B!)]).toEqual([2, 2]);
    expect(html).toContain('data-donusum="donusum" data-eski="2.000" data-yeni="1.000"');
    expect(html).toMatch(/--sure:1600ms;--bekle:0ms/);
    expect(html).toMatch(/--buyu:0\.5;--kucul:2/);
    expect(html.split('data-fx="donusum-flas"').length - 1).toBe(1);
  });
  it('Hızlı hızda aynı kareler yarı sürede; diriltmede ışık önde ve arkada, yerde kalan (Prone) yarı doğrulur', () => {
    expect(ciz(yap(arena(karakter({})), wild('wolf')), 'A', [1, 1], 'fast')).toContain('--sure:800ms');
    const s0 = arena(buyucu(['Revivify']));
    const s = degistir(s0, 'C', { hp: 0, life: 'dead', diedRound: s0.round, conditions: ['Unconscious', 'Prone'] });
    const x = yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Revivify', slotLevel: 3, targetId: 'C' } as Command);
    const html = ciz(x, 'C', [1, 1]);
    expect(html).toContain('data-donusum="diriltme"');
    expect(html.split(`data-fx="${ISIK!.id}"`).length - 1).toBe(2);
    expect(html).toContain(`data-yatik="${x.sonra.combatants.C!.conditions.includes('Prone') ? 1 : 0}"`);
    expect(html).toContain('--sure:1200ms');
  });
  it('kayıt yokken jeton düz figürdür', async () => {
    const { JetonFigur } = await import('../JetonFigur');
    const c = arena(karakter({})).combatants.A!;
    const f = figurOf(c, 1);
    expect(renderToStaticMarkup(<svg><JetonFigur c={c} boy={() => 1} {...f} /></svg>)).toBe(renderToStaticMarkup(<svg><AvatarCircle {...f} /></svg>));
  });
});
