/**
 * Görev EFEKT-BAGLA-1 (yalnız görünüm): canavar efekt bağlamaları (data/canavar-efekt.json) gerçek motordan. Bütün bağlamaların
 * kaydı `npx vite-node scripts/canavar-efekt-dogrula.ts` → data/canavar-efekt-dogrulama.json; burada kapsam, aura kuralı ve örnekler.
 */
import { describe, expect, it } from 'vitest';
import baglama from '../../../data/efekt-baglama.json';
import ham from '../../../data/canavar-efekt.json';
import kayit from '../../../data/canavar-efekt-dogrulama.json';
import { planParticipants, createMapBattle } from '../../app/setup';
import { applyEvents, execute, startBattle } from '../../battle';
import { setVarsayilanIzgara } from '../../map/maps';
import { mk, P1, sword } from '../../battle/fixtures';
import { seededRng } from '../../rules/dice';
import { FRESH_ECONOMY, type BattleEvent, type BattleState } from '../../battle/types';
import type { CharacterSheet } from '../../rules/stats';
import { partyAt } from '../../sim/balance';
import { dispatch, GM_CONTEXT } from '../session';
import { abilityRun, attackRun, breathEvent, breathRows, drawn, legendRun, monsterField, phaseRun, verifyMonsterFx } from './canavarDogrula';
import { FX, fxShots, groundFx, stillFrame } from './fxPlan';
import { auraNature, isMonster, M, zoneNature } from './monsterFx';

/** Düşmana zarar veren auranın halkaları (canavarda `aura-dehset`; hasar türünün kendi rengi varsa o). */
const RED = ['aura-kirmizi', 'aura-mor', 'aura-dehset'];
const got = (id: string, run: ReturnType<typeof attackRun>, opts = {}) => { const s = monsterField(id, opts); return drawn(s, run(s, 11) ?? []); };
const far = { pos: { A: { col: 20, row: 10 }, B: { col: 21, row: 10 }, C: { col: 22, row: 10 } } };

describe('EFEKT-BAGLA-1: veri', () => {
  it('bağlanan bütün efektler kayıtlı', () => {
    const names = [...JSON.stringify(ham).matchAll(/"(?:sprite|sahip|zincir|iplik)":"([^"]+)"/g)].map((m) => m[1]!).filter((n) => /^[a-z]/.test(n));
    expect(names.length).toBeGreaterThan(80);
    expect([...new Set(names)].filter((n) => !FX[n])).toEqual([]);
  });
  it('düz ışınlar ejderha nefesi yelpazesini ödünç almaz (parça parça döşenince ok dizisi olur)', () => {
    const rows = [M.mermi, M.isin, M.cizgi, M.eylem].flatMap((t) => Object.values(t)).filter((r) => r.yol === 'isin');
    expect(rows.length).toBeGreaterThan(8);
    expect(rows.filter((r) => r.sprite!.includes('dragon')).map((r) => r.sprite)).toEqual([]);
  });
  it('her bağlama anahtarı gerçek motorda görülmüş (doğrulama kaydı güncel)', () => {
    const ok = new Set(Object.keys(kayit.dogrulanan));
    const need = [...Object.keys(M.eylem).map((k) => `eylem:${k}`), ...Object.keys(M.mermi).map((k) => `mermi:${k}`), ...Object.keys(M.isin).map((k) => `efsanevi-isin:${k}`),
      ...Object.keys(M.cizgi).map((k) => `cizgi:${k}`), ...Object.keys(M.kurtarma).map((k) => `kurtarma:${k}`), ...Object.keys(M.etkiAlani).map((k) => `etkiAlani:${k}`),
      ...Object.keys(M.etkiKimligi).map((k) => `etkiKimligi:${k}`), ...Object.keys(M.zemin).map((k) => `zemin:${k}`), ...Object.keys(M.etkiHalka).map((k) => `etkiHalka:${k}`),
      ...M.gunluk.map((r) => `gunluk:${r.ara}`), 'faz', 'kazma', 'dalis', 'yukselme', 'dalisVurus', 'yutma', 'cekim', 'zihin', 'yansima', 'ortu', 'diken', 'kilik', 'deprem'];
    expect(need.filter((k) => !ok.has(k))).toEqual([]);
    expect(kayit.basarisiz).toEqual([]);
  });
  it('özel sahneler (faz, tepki, tur başı, biçim) şimdi de çiziliyor', () => {
    const keys = ['faz', 'kazma', 'dalis', 'yukselme', 'yutma', 'cekim', 'zihin', 'yansima', 'ortu', 'diken', 'kilik', "eylem:Stone's Endurance", 'eylem:Kaya Yankısı', 'cagri:iskelet'];
    expect(verifyMonsterFx((k) => keys.includes(k)).filter((p) => !p.ok)).toEqual([]);
  }, 60_000);
});

describe('EFEKT-BAGLA-1: aura rengi etkisinden', () => {
  it('kural ada değil etkiye bakar', () => {
    expect(['damage', 'healMult', 'pull'].map((kind) => auraNature({ kind, mult: 0.5 }, 'enemies'))).toEqual(['zararli', 'zararli', 'cekim']);
    expect(auraNature({ kind: 'healMult', mult: 1.5 }, 'allies')).toBe('yararli');
    expect(zoneNature({ spec: { save: 'wis', conditions: ['Frightened'], targets: 'enemies' } as never })).toBe('zararli');
    expect(zoneNature({ spec: { targets: 'allies', save: 'wis' } as never })).toBe('yararli');
  });
  it.each(['cursed-oathbreaker', 'pit-fiend', 'gammatiny'])('%s: düşmana zarar veren aura dehşet halkası', (id) => {
    const real = id === 'gammatiny' ? 'gammyr' : id;
    const a = groundFx(monsterField(real)).auras.filter((x) => x.radius > 0 && !x.zemin);
    expect(a.length).toBeGreaterThan(0);
    for (const x of a) expect(x.sprite.id, `${id} ${x.key}`).toBe('aura-dehset');
  });
  it('Pit Fiend tabanlı kâğıt boss (Mahşer iblisi) aynı kuraldan dehşet halkası; oyuncu Paladin aurası altın', () => {
    const party = partyAt(20, 'standart');
    const sheet = { ...party.find((s) => s.classId === 'fighter')!, name: 'Tabanlı', bossProfili: { canavarTabani: { kimlik: 'pit-fiend' } } } as CharacterSheet;
    const s = dispatch(createMapBattle(planParticipants({ party: party.map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [], sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }),
      { mapId: 'col', variantId: 'gunduz' }, seededRng(3)), { type: 'start_battle' }, seededRng(3), GM_CONTEXT).state;
    const boss = Object.values(s.combatants).find((c) => c.name === 'Tabanlı')!;
    expect([boss.tabanId, boss.monsterId, isMonster(boss)]).toEqual(['pit-fiend', undefined, true]);
    const own = groundFx(s).auras.filter((x) => x.ownerId === boss.id && x.radius > 0);
    expect(own.length).toBeGreaterThan(0);
    for (const x of own) expect(x.sprite.id).toBe('aura-dehset');
    for (const x of groundFx(s).auras.filter((y) => s.combatants[y.ownerId]?.side === 'party' && y.radius > 0)) expect(RED).not.toContain(x.sprite.id);
  });
});

describe('EFEKT-BAGLA-1: örnekler', () => {
  it('efsanevi ışın, menzilli mermi, bakış, çekme', () => {
    expect(got('kongark', legendRun('Void Stone'), far)).toContain('isin-kuvvet');
    expect(got('wolfgang', legendRun('Ice Spear'), far)).toContain('isin-buz');
    expect(got('horned-devil', attackRun('Hurl Flame'), far)).toContain('mermi-kure');
    expect(got('scarecrow', abilityRun('Terrifying Glare'), far)).toContain('eyebite');
    expect(got('nazire', abilityRun('yok'))).toEqual([]);
  });
  it('EFEKT-KESIM-1d: 30 ft yarıçaptan büyük canavar alanı büyülerle aynı sınırda (buyukAlan); küçüğünde ve tek hedefte sınır yok', () => {
    const alpha = (id: string, run: ReturnType<typeof attackRun>) => { const s = monsterField(id); return fxShots(run(s, 11) ?? [], s).filter((x) => x.at).map((x) => x.alpha); };
    const max = baglama.buyukAlan.opaklik;
    expect(alpha('tutsak-dragon', attackRun('Crushing Presence'))).toEqual([max]);
    expect(alpha('adult-blue-dragon', legendRun('Wing Attack')).concat(alpha('vrock', attackRun('Spores')))).not.toContain(max);
  });
  it.each([['titan-of-nightmare', 'Eldritch Tentacle'], ['ocean-nightmare-open-sea', 'Tentacle']] as const)('yutma ok atmaz, kapanan ağız (%s)', (id, dokunac) => {
    // 201+: Abyssal Swallow yalnız tuttuğu yaratığa. Hedefi önce kendi dokunacı tutar, sonra yutar.
    const bos = monsterField(id);
    expect(attackRun('Abyssal Swallow')(bos, 11)).toBeNull();
    const s = applyEvents(bos, attackRun(dokunac)(bos, 11) ?? []);
    expect(s.combatants.A?.grapple?.by).toBe('D');
    const tutan: BattleState = { ...s, combatants: { ...s.combatants, D: { ...s.combatants.D!, economy: FRESH_ECONOMY } } };
    const x = drawn(tutan, attackRun('Abyssal Swallow')(tutan, 11) ?? []);
    expect(x).toContain('yutma-agiz');
    expect(x).not.toContain('mermi-ok');
  });
  it('EFEKT-KESIM-2: zincir, kaya, süpürme yayı, şarkı ve hasar türü renkli aura', () => {
    const s = monsterField('cursed-jailer', { pos: { A: { col: 17, row: 10 }, B: { col: 20, row: 12 } } });
    const bag = fxShots(attackRun('Chain')(s, 11) ?? [], s).filter((x) => x.from && !x.travel);
    expect(bag.map((x) => [x.sprite.id, x.link ?? false])).toEqual([['isin-zincir', false]]);
    expect([FX['isin-zincir']!.chained, FX['isin-zincir']!.blend, FX['mermi-kaya']!.blend, FX['yutma-agiz']!.blend, FX['ferman-tomar']!.blend, FX['goz-tavus']!.blend]).toEqual([true, 'normal', 'normal', 'normal', 'normal', 'normal']);
    expect(got('walking-grove', attackRun('Boulder Throw'), far)).toContain('mermi-kaya');
    const c = monsterField('cimbombom');
    const yay = fxShots(legendRun('Tail Sweep')(c, 11) ?? [], c).filter((x) => x.sprite.id === 'supurme-yay');
    expect(yay).toHaveLength(1);
    expect(yay[0]!.rotate).toBeDefined();
    // Faz patlamasının rengi: fazın hasar türü, yoksa yaratığın nefesi (Wolfgang soğuk); ateş kendi kızılında.
    const faz = (id: string) => { const f = monsterField(id); return fxShots((phaseRun(f, 3) ?? []) as BattleEvent[], f).find((x) => x.sprite.id === 'faz-patlama')?.hue; };
    expect([faz('wolfgang'), faz('cerbones'), faz('cimbombom')]).toEqual([ham.faz.hue.cold, ham.faz.hue.necrotic, undefined]);
    const halo = (id: string) => [...new Set(groundFx(monsterField(id, { pos: { D: { col: 2, row: 2 } } })).auras.filter((x) => x.ownerId === 'D' && x.radius > 0).map((x) => x.sprite.id))];
    expect(halo('koro-yi-nisyan')).toEqual(['aura-nota']);
    expect(halo('balor')).toEqual(['aura-kirmizi']);
    expect(got('harpy', attackRun('Luring Song'))).toContain('aura-nota');
  });
  it('EFEKT-KESIM-2: Hodbin ve Yavuz kendi kayıtlarıyla (dehşet aurası, yatağan fırlatması)', () => {
    expect(groundFx(monsterField('kagit:hodbin')).auras.filter((a) => a.ownerId === 'D').map((a) => a.sprite.id)).toContain('aura-dehset');
    const s = monsterField('kagit:yavuz', { pos: { A: { col: 20, row: 10 } } });
    expect(drawn(s, attackRun('Serdengeçti Yatağanı (menzilli)')(s, 11) ?? [])).toContain('mermi-silah');
  }, 60_000);

  it('EFEKT-KESIM-2: ejder nefesi eylem adı ve alan şekline göre; iki kip de gerçek eylemle (bekleyen yok)', () => {
    const p = verifyMonsterFx((k) => k.startsWith('nefes:'));
    expect(p).toHaveLength(breathRows.length);
    expect(p.filter((x) => !x.ok)).toEqual([]);
    expect(p.filter((x) => x.bekliyor)).toEqual([]);
    const s = monsterField('dragon-of-hexonia-b');
    // METIN-DUZELT PR C: sütun kipi gökten inen sütunla, alanın ortasında.
    expect(fxShots(breathEvent(s, 'Judgment Breath', 'sutun', 60), s).map((x) => [x.sprite.id, !!x.breath, !!x.at])).toEqual([['gokten-sutun', false, true]]);
    const shot = (ad: string, sekil: 'cizgi' | 'koni') => fxShots(breathEvent(s, ad, sekil, 60, 30), s).filter((x) => x.breath).map((x) => [x.sprite.id, !!x.cone, !!x.sprite.chained, x.sprite.blend]);
    expect(shot('Judgment Breath', 'cizgi')).toEqual([['ejder-isin-hexonia', false, true, 'normal']]);
    expect(shot('Judgment Breath', 'koni')).toEqual([['ejder-nefes-hexonia', true, false, 'normal']]);
    expect(shot('Ten Seals Breath', 'cizgi')).toEqual([['ejder-isin-muhur', false, true, 'screen']]);
    expect(shot('Ten Seals Breath', 'koni')).toEqual([['ejder-nefes-muhur', true, false, 'screen']]);
    // Geniş hatta (30 ft) ışın nişan ekseninde: ucun satırı nişanınkiyle aynı, köşeye kaymaz.
    const duz = monsterField('dragon-of-hexonia-b', { pos: { A: { col: 23, row: 10 } } });
    expect(fxShots(breathEvent(duz, 'Judgment Breath', 'cizgi', 60, 30), duz).find((x) => x.breath)!.to!.row).toBe(10);
    const anka = monsterField('kozmik-anka-savas');
    expect((['cizgi', 'koni'] as const).map((x) => fxShots(breathEvent(anka, 'Star Flame Breath', x, 60, 20), anka).find((y) => y.breath)?.sprite.id)).toEqual(['anka-isin', 'anka-nefes']);
    expect(got('kozmik-anka', legendRun('Ember Wing Flap'))).toContain('alan-supernova');
  });
  it('EFEKT-KESIM-2: 30 ft yarıçaptan büyük aura opaklık sınırında; aynı görünenler tek çizilir', () => {
    const big = (id: string) => groundFx(monsterField(id, { pos: { D: { col: 2, row: 2 } } })).auras.filter((a) => a.ownerId === 'D' && a.alpha !== undefined).map((a) => [a.sprite.id, a.alpha]);
    const max = baglama.buyukAlan.opaklik;
    expect(big('kozmik-anka')).toEqual([['aura-altin', max], ['aura-kirmizi', max]]);
    expect(big('pit-fiend')).toEqual([]); // 20 ft: sınır yok
    for (const [id] of [...big('kozmik-anka'), ...big('maelstrom-maw'), ...big('koro-yi-nisyan'), ...big('tutsak-dragon')]) expect(baglama.buyukAura.renk).toHaveProperty(id as string);
  });
  it('EFEKT-KESIM-2: haritanın bütün altıgenlerini kapsayan aura çizilmez; ölçüt geometri, durum halkası kalır', () => {
    const at = (id: string, col: number, row: number) => groundFx(monsterField(id, { pos: { D: { col, row } } })).auras.filter((a) => a.ownerId === 'D' && !a.zemin && a.ring === undefined).map((a) => a.sprite.id);
    // Ten Seals (300 ft) haritanın her yerinden bütün altıgenleri kapsar; kenarı haritaya düşen Anka (40 ft) kalır.
    expect([at('dragon-of-hexonia-a', 15, 10), at('dragon-of-hexonia-a', 0, 0)]).toEqual([[], []]);
    expect(at('kozmik-anka', 15, 10)).toEqual(['aura-altin', 'aura-kirmizi']);
    // Aynı yaratık, aynı aura (60 ft; v2 ızgara, 3 ft altıgen): ortada haritayı kaplar, köşede kenarı haritada kalır.
    setVarsayilanIzgara(2);
    try { expect([at('tutsak-dragon', 15, 10), at('tutsak-dragon', 1, 1)]).toEqual([[], ['aura-dehset']]); } finally { setVarsayilanIzgara(1); }
    const s = monsterField('dragon-of-hexonia-a');
    const tas = { ...s, combatants: { ...s.combatants, D: { ...s.combatants.D!, conditions: ['Petrified'] } } } as typeof s;
    expect(groundFx(tas).auras.some((a) => a.ownerId === 'D' && a.ring !== undefined)).toBe(true);
  });
  it('ANKA-ZEMIN: Kozmik Anka Alevi altıgen başına bir kez; düşman Anka\'nınki düşman, partinin Anka\'sınınki dost görseli', () => {
    const glide = (id: string, dost: boolean) => {
      const s = monsterField(id, dost ? { boss: { side: 'party', ownerId: 'p1' }, hero: { side: 'enemies', ownerId: undefined } } : {});
      for (const seed of [11, 12, 13, 14]) { const ev = attackRun('Celestial Glide')(s, seed); if (ev?.some((e) => e.type === 'zone_created')) return applyEvents(s, ev); }
      throw new Error('alan kurulmadı');
    };
    for (const id of ['kozmik-anka', 'kozmik-anka-savas']) for (const dost of [false, true]) {
      const after = glide(id, dost);
      const zones = after.map!.zones!.filter((z) => z.spellId === 'k109:Celestial Glide');
      expect(zones).toHaveLength(2); // hasar ve şifa kuralı, aynı altıgenler
      const p = groundFx(after).patches;
      expect(p.map((x) => x.sprite.id)).toEqual([dost ? 'zemin-anka-dost' : 'zemin-anka-dusman']);
      expect(p[0]!.hexes).toEqual(zones[0]!.hexes);
      expect(p[0]!.karo?.altigen).toBeGreaterThan(1);
      expect([p[0]!.loop, stillFrame(p[0]!.sprite)]).toEqual([true, 0]); // hareketi azaltta tek kare
    }
    // Üst üste gelen ikinci koridor: ortak altıgenler ikinci kez çizilmez.
    const s = glide('kozmik-anka', false); const z = s.map!.zones!.find((x) => x.spellId === 'k109:Celestial Glide')!;
    const more = { ...s, map: { ...s.map!, zones: [...s.map!.zones!, { ...z, id: 'ikinci', hexes: [z.hexes[0]!, { col: 0, row: 0 }] }] } } as typeof s;
    expect(groundFx(more).patches.map((x) => x.hexes.length)).toEqual([z.hexes.length, 1]);
  });
  it('EFEKT-KESIM-2: oyunda henüz kaydı olmayan efektler tabloda hazır', () => {
    const rows = Object.values(ham.hazir).filter((r): r is Exclude<typeof r, string> => typeof r !== 'string');
    expect(rows.map((r) => r.sprite).sort()).toEqual(['aura-nota', 'aura-uyku', 'goz-tavus']);
    for (const r of rows) expect(FX[r.sprite], r.sprite).toBeDefined();
  });
  it('ejderha nefesi tablosu ve oyuncu saldırısı aynı', () => {
    expect(got('adult-red-dragon', attackRun('Fire Breath')).some((x) => x.startsWith('red-dragon') || x.includes('dragon'))).toBe(true);
    const bow = { ...sword, label: 'Longbow', ranged: true, range: [150, 600], attackBonus: 40, damageType: 'fire' };
    const s = startBattle('t', 't', [mk('A', { ownerId: 'p1', weaponOptions: [bow] as never }), mk('B', { side: 'enemies', ac: 1, hp: 90, maxHp: 90 })], seededRng(1), { map: { id: 'col', variantId: 'gunduz' } } as never).state;
    const f = { ...s, status: 'active', order: ['A', 'B'], turnIndex: 0, round: 1, combatants: { ...s.combatants, A: { ...s.combatants.A!, pos: { col: 3, row: 6 } }, B: { ...s.combatants.B!, pos: { col: 7, row: 6 } } } } as typeof s;
    const r = execute(f, { type: 'attack', actorId: 'A', targetId: 'B', option: bow } as never, P1, seededRng(4));
    expect(r.ok).toBe(true);
    if (r.ok) expect(fxShots(r.events, f).filter((x) => x.from).map((x) => x.sprite.id)).toEqual([]);
  });
});
