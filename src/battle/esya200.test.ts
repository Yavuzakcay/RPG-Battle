/**
 * Görev METIN-DUZELT PR B (kural sürümü 200): katalog eşyalarının kartında yazıp savaşta olmayan güçleri
 * (`harita/belgeler/METIN-DENETIM-2.md` 2. bölüm). Her gücün 199'daki hâli de sınanır: eski savaş aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import ekVeri from '../../data/esya-etki-ek.json';
import katalog from '../../data/items-katalog.json';
import { items } from '../data';
import { setDefaultRuleVersion } from './create';
import { buyucu, esyaSahnesi, mk, o, zar, type Kahraman, type Kur, type Sahne, type Sonuc, type Zarlar } from './metinKit';
import { METIN_DUZELT2_VERSION } from './metinDuzelt2Surum';
import type { DiceHook, Rng } from '../rules/dice';
import type { ReactionRequest } from '../rules/reactionChoice';
import { CURRENT_RULES } from './ruleVersion';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const V = METIN_DUZELT2_VERSION;
const ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

const sahne = (esya: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}): Sahne => esyaSahnesi(esya, k, { surum, ...x });
const opsiyon = (r: Sahne, wid: string, menzilli?: boolean): AttackOption => r.c('A').weaponOptions.find((q) => q.weaponId === wid && (menzilli === undefined || q.ranged === menzilli)) as AttackOption;
const vur = (r: Sahne, wid: string, z: Zarlar = {}, hedef = 'B', menzilli?: boolean): Sonuc => r.yap({ type: 'attack', actorId: 'A', targetId: hedef, option: opsiyon(r, wid, menzilli) }, zar(z));
/** Eşya gücünün düğmesi (`<eşya>/<güç>`; `tetik` birden çok düğme varsa). */
const guc = (r: Sahne, key: string, x: { hedef?: string | null; to?: { col: number; row: number }; tetik?: string; z?: Zarlar } = {}): Sonuc => {
  const f = (r.c('A').features ?? []).find((q) => q.key.includes(`${key}:`) && (!x.tetik || q.key.endsWith(x.tetik)));
  if (!f) return { hata: 'düğme yok', events: [] };
  const hedefli = 'target' in f.effect && !!f.effect.target, yerli = 'hex' in f.effect && !!f.effect.hex;
  const to = x.to ?? (yerli ? o(4, 3) : undefined);
  return r.yap({ type: 'use_feature', actorId: 'A', feature: f.key, ...(x.hedef !== null && (hedefli || x.hedef) ? { targetId: x.hedef ?? 'B' } : {}), ...(to ? { to } : {}) }, zar(x.z));
};
const isabet = (s: Sonuc | BattleEvent[]) => (Array.isArray(s) ? s : s.events).filter((e) => e.type === 'attack_resolved');
const olay = <T extends BattleEvent['type']>(s: Sonuc | BattleEvent[], tur: T) => (Array.isArray(s) ? s : s.events).filter((e): e is Extract<BattleEvent, { type: T }> => e.type === tur);
/** Düşmanın eline verilen pala (oyuncu saldırısıyla aynı yol). */
const PALA = { label: 'Scimitar', weaponId: 'scimitar', attackBonus: 8, damage: '1d6+3', damageType: 'slashing', ranged: false, spell: false, tag: 'scimitar', ability: 'dex' } as unknown as AttackOption;

describe('boss taşlarının Savaş Sanatı', () => {
  const TAS = ['ember-core', 'frost-heart', 'storm-spire', 'blinding-sun-shard', 'whisper-crystal', 'void-fracture'];
  const kur = (t: string, surum: number, konak: string, ad: string) => sahne(ad, surum, { cls: 'paladin', sheet: { yuvalar: { [konak]: [t] } } });
  it.each(TAS)('%s: iki konakta da düğmesi gelir, kullanılır; ikinci kez kullanılamaz', (t) => {
    for (const konak of ['kaltakkirans-paladin-armor', 'guardian-dragon-sigil']) {
      const r = kur(t, V, konak, konak);
      const f = (r.c('A').features ?? []).filter((q) => q.key.includes(t));
      expect(f, konak).toHaveLength(1);
      const s = r.yap({ type: 'use_feature', actorId: 'A', feature: f[0]!.key, targetId: 'B', to: o(4, 3) });
      expect(s.hata, `${konak} ${t}`).toBeUndefined();
      expect(s.events.some((e) => e.type === 'save_resolved' && e.targetId === 'B')).toBe(true);
      r.taze('A');
      expect(r.yap({ type: 'use_feature', actorId: 'A', feature: f[0]!.key, targetId: 'B', to: o(4, 3) }).hata).toBeTruthy();
    }
  });
  it('199: düğme yok', () => {
    for (const t of TAS) expect((kur(t, ONCE, 'kaltakkirans-paladin-armor', 'kaltakkirans-paladin-armor').c('A').features ?? []).some((q) => q.key.includes(t)), t).toBe(false);
  });
});

describe('eşyayla büyülenen düşman büyüleyene saldıramaz', () => {
  const buyule: Record<string, (r: Sahne) => Sonuc> = {
    'enthralling-mist-vial': (r) => guc(r, 'enthralling-mist-vial/o0', { to: o(4, 3) }),
    'spiteful-dagger': (r) => { const f = (r.c('A').features ?? []).find((q) => q.key.includes('spiteful-dagger')); return f ? r.yap({ type: 'use_feature', actorId: 'A', feature: f.key, targetId: 'B' }) : vur(r, 'dagger'); },
    'corsair-captains-coat': (r) => guc(r, 'corsair-captains-coat/o3'),
  };
  it.each(Object.keys(buyule))('%s', (id) => {
    for (const surum of [ONCE, V]) {
      const r = sahne(id, surum, id === 'spiteful-dagger' ? { silah: 'Dagger' } : {});
      r.yama('B', { weaponOptions: [PALA] });
      expect(buyule[id]!(r).hata).toBeUndefined();
      expect(r.c('B').conditions.includes('Charmed') || r.c('B').effects?.some((e) => e.grants?.includes('Charmed')), `${surum}`).toBe(true);
      r.turaGel('B');
      const a = r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: PALA });
      if (surum === V) expect(a.hata).toBeTruthy(); else expect(isabet(a)).toHaveLength(1);
      if (surum === ONCE) continue;
      // Başkasına saldırabilir.
      r.yama('C', { pos: o(4, 4) });
      expect(r.yap({ type: 'attack', actorId: 'B', targetId: 'C', option: PALA }).hata).toBeUndefined();
    }
  });
});

describe('"1 tur" süren eşya gücü en az bir kez işler', () => {
  /** Etki kullananın bir sonraki turunun başına dek sürer; `son`: kullanan sırada sonuncu. */
  const oynayan = (id: string, surum: number, son: boolean, kim: string, k: Kahraman, ne: (r: Sahne) => Sonuc, sec: (e: ActiveEffect) => boolean = () => true, sira = ['B', 'C', 'D', 'A']): string[] => {
    const r = sahne(id, surum, k);
    if (son) r.state = { ...r.state, order: sira, turnIndex: 3 };
    const once = new Set((r.c(kim).effects ?? []).map((e) => e.id));
    expect(ne(r).hata, id).toBeUndefined();
    const yeni = new Set((r.c(kim).effects ?? []).filter((e) => !once.has(e.id) && e.until !== undefined && sec(e)).map((e) => e.id));
    expect(yeni.size, `${id} etki koyar`).toBeGreaterThan(0);
    const out: string[] = [];
    for (let i = 0; i < 9; i++) { r.son(); if (!(r.c(kim).effects ?? []).some((e) => yeni.has(e.id))) break; out.push(r.sira()); }
    return out;
  };
  const L: Array<[string, string, Kahraman, (r: Sahne) => Sonuc]> = [
    ['dirge-blade', 'B', { silah: 'Longsword' }, (r) => guc(r, 'dirge-blade/o1-2')],
    ['dawnseal-mace', 'B', { silah: 'Mace' }, (r) => guc(r, 'dawnseal-mace/o3')],
    ['shellbreaker-maul', 'B', { silah: 'Maul' }, (r) => vur(r, 'maul', { saldiri: 20 })],
    ['four-seasons-flail', 'B', { silah: 'Flail' }, (r) => { guc(r, 'four-seasons-flail/o1-3'); r.taze('A'); return vur(r, 'flail'); }],
    ['shockwave-maul', 'B', { silah: 'Maul' }, (r) => vur(r, 'maul')],
    ['sunstar-morningstar', 'B', { silah: 'Morningstar' }, (r) => guc(r, 'sunstar-morningstar/o2')],
    ['horizonlight-greatsword', 'B', { silah: 'Greatsword' }, (r) => guc(r, 'horizonlight-greatsword/o2')],
    ['storm-perfume-bottle', 'B', { cls: 'sorcerer', silah: 'Shortbow' }, (r) => guc(r, 'storm-perfume-bottle/o2')],
    ['flamevisage-greatshield', 'A', { sheet: { shield: true } }, (r) => guc(r, 'flamevisage-greatshield/o1')],
    ['shadowpierce-arrow', 'B', { silah: 'Longbow' }, (r) => { guc(r, 'shadowpierce-arrow/o0'); return vur(r, 'longbow'); }],
  ];
  it.each(L.map((x) => [x[0], x] as const))('%s: sırada ilk de olsa son da olsa düşman ve dostlar bir tur oynar', (_id, [id, kim, k, ne]) => {
    for (const son of [false, true]) expect(oynayan(id, V, son, kim, k, ne), `${id} ${son ? 'sonda' : 'ilk'}`).toEqual(son ? ['B', 'C', 'D'] : ['C', 'B', 'D']);
  });
  it('Işık Kapsülü: Construct\'ın Stunned\'ı bir tur, körlüğü iki tur', () => {
    const k: Kahraman = { B: { creatureType: 'construct' } };
    const at = (r: Sahne) => guc(r, 'flashblind-capsule/o0');
    expect(oynayan('flashblind-capsule', V, true, 'B', k, at, (e) => !!e.grants?.includes('Stunned'))).toEqual(['B', 'C', 'D']);
    expect(oynayan('flashblind-capsule', ONCE, true, 'B', k, at, (e) => !!e.grants?.includes('Stunned'))).toEqual([]);
    expect(oynayan('flashblind-capsule', V, false, 'B', k, at, (e) => !!e.grants?.includes('Blinded'))).toHaveLength(7);
  });
  it('Fırtına Ciriti: hedefin sonraki turunun başına dek tepki yok; sonuncu atınca da araya girenlere karşı işler', () => {
    const at = (r: Sahne) => vur(r, 'javelin', {}, 'B', true);
    expect(oynayan('stormbolt-javelin', V, true, 'B', { silah: 'Javelin' }, at, undefined, ['C', 'D', 'B', 'A'])).toEqual(['C', 'D']);
    expect(oynayan('stormbolt-javelin', ONCE, true, 'B', { silah: 'Javelin' }, at, undefined, ['C', 'D', 'B', 'A'])).toEqual([]);
  });
  it('Çürük Kemik Oku: "2 tur iyileşemez" iki tur sürer (199\'da kullananın sonraki turunun sonunda bitiyordu)', () => {
    const at = (r: Sahne) => { guc(r, 'blightbone-arrow/o0'); return vur(r, 'longbow'); };
    expect(oynayan('blightbone-arrow', V, false, 'B', { silah: 'Longbow' }, at, (e) => !!e.noHeal)).toEqual(['C', 'B', 'D', 'A', 'C', 'B', 'D']);
    expect(oynayan('blightbone-arrow', ONCE, false, 'B', { silah: 'Longbow' }, at, (e) => !!e.noHeal)).toEqual(['C', 'B', 'D', 'A']);
  });
  it('199: sonuncunun Sarsıcı Kritik\'i ve Horizonlight\'ı kimse oynamadan bitiyordu', () => {
    expect(oynayan('shellbreaker-maul', ONCE, true, 'B', { silah: 'Maul' }, (r) => vur(r, 'maul', { saldiri: 20 }))).toEqual([]);
    expect(oynayan('horizonlight-greatsword', ONCE, true, 'B', { silah: 'Greatsword' }, (r) => guc(r, 'horizonlight-greatsword/o2'))).toEqual([]);
  });
  it('kartı "o tur" diyen güçler dışarıda (yeni eşyada da); listedeki eşyaların hepsi katalogda', () => {
    const idler = new Set(items.map((i) => i.id));
    type Guc = { id: string; ad: string; metin?: string; ilkeller?: Array<{ sure?: number; surumMax?: number }> };
    for (const it of (katalog as unknown as { esyalar: Array<{ id: string; katalog?: { ozellikler?: Guc[] }; paket?: Record<string, { ozellikler?: Guc[] }> }> }).esyalar) {
      for (const f of [it.paket as { ozellikler?: Guc[] } | undefined, ...Object.values(it.paket ?? {})].flatMap((x) => x?.ozellikler ?? [])) {
        const metin = it.katalog?.ozellikler?.find((x) => x.ad === f.ad)?.metin ?? '';
        if (f.ilkeller?.some((q) => q.sure === 1 && (q.surumMax ?? V) >= V) && /(^|\s)(o|aynı|bu) tur(\s|$)/.test(metin)) expect(Object.keys(ekVeri.buTur), `${it.id}/${f.id}`).toContain(`${it.id}/${f.id}`);
      }
    }
    for (const k of [...Object.keys(ekVeri.buTur), ...Object.keys(ekVeri.ek), ...Object.keys(ekVeri.bitir), ...ekVeri.sondur, ...Object.keys(ekVeri.yukselt), ...Object.keys(ekVeri.dus), ...ekVeri.konsantrasyon]) {
      const id = k.split('/')[0] as string;
      expect(idler.has(id), k).toBe(true);
    }
  });
});

describe('Sessiz İğne Üfleci ve düz Blowgun', () => {
  it('atılır ve hasar verir (kritik dahil); 199\'da motor hata veriyordu', () => {
    const r = sahne('silent-needle-blowgun', V, { silah: 'Blowgun' }, { place: { B: o(6, 3), D: o(12, 7) } });
    const a = vur(r, 'blowgun');
    expect(a.hata).toBeUndefined();
    expect(isabet(a)[0]).toMatchObject({ hit: true });
    r.taze('A');
    expect(isabet(vur(r, 'blowgun', { saldiri: 20 }))[0]).toMatchObject({ critical: true });
  });
  it('+2 silah bağı Blowgun\'da da işler', () => {
    const id = items.find((i) => /^weapon-2$|weapon-plus-2|^weapon-\+2$/.test(i.id) || i.name === 'Weapon, +2')?.id;
    if (!id) return;
    const r = sahne(id, V, { silah: 'Blowgun' }, { place: { B: o(6, 3), D: o(12, 7) } });
    expect(vur(r, 'blowgun').hata).toBeUndefined();
  });
});

describe('silahın kendisi', () => {
  it.each([['deadeye-longbow', 'Longbow'], ['blooddrinker', 'Dagger'], ['gloomfang', 'Shortsword']])('%s: 19 kritiktir', (id, silah) => {
    for (const surum of [ONCE, V]) {
      const r = sahne(id, surum, { silah }, { place: { B: o(silah === 'Longbow' ? 8 : 4, 3), D: o(12, 7) } });
      expect(isabet(vur(r, silah.toLowerCase(), { saldiri: 19 }))[0], `${surum}`).toMatchObject({ critical: surum === V });
    }
  });
  it.each(['ember', 'storm', 'frost'])('%s-perfume-bottle: bitişik düşman dezavantaj vermez; Ayaz\'ın ustalığı Slow', (tur) => {
    for (const surum of [ONCE, V]) {
      const r = sahne(`${tur}-perfume-bottle`, surum, { silah: 'Dart', sheet: { weaponMasteries: ['dart'] } });
      expect(isabet(vur(r, 'dart'))[0], `${surum}`).toMatchObject({ mode: surum === V ? 'normal' : 'disadvantage' });
      if (tur === 'frost') expect(opsiyon(r, 'dart').mastery?.toLowerCase()).toBe(surum === V ? 'slow' : 'vex');
    }
  });
  it('Koçbaşı Asası: kartındaki +2 hasar', () => {
    const hasar = (surum: number) => (isabet(vur(sahne('battering-ram-staff', surum, { silah: 'Quarterstaff' }), 'quarterstaff'))[0] as { appliedDamage: number }).appliedDamage;
    expect(hasar(V)).toBeGreaterThan(hasar(ONCE));
  });
  it('Zırh Kıran Balyoz: Kabuk Yaran direnci balyozla deler, başka silahla delmez', () => {
    const k: Kahraman = { B: { resistances: ['bludgeoning'] }, sheet: { weapons: [{ name: 'Maul' }, { name: 'Club' }], silahBagi: { 'shellbreaker-maul': 'maul' } } };
    const not = (surum: number, wid: string) => (isabet(vur(sahne('shellbreaker-maul', surum, k), wid))[0] as { damageNote?: string }).damageNote ?? null;
    expect(not(V, 'maul')).not.toBe('resistant');
    expect(not(V, 'club')).toBe('resistant');
    expect(not(ONCE, 'maul')).toBe('resistant');
  });
});

describe('kaynağı geri veren güçler', () => {
  it.each([['devouts-medallion', 'cleric', 'channelDivinity', 'devouts-medallion'], ['plate-of-devotion', 'paladin', 'channelDivinity', 'plate-of-devotion/o2-1'], ['clearmind-pendant', 'monk', 'focus', 'clearmind-pendant/o1-1']])('%s', (id, cls, kaynak, key) => {
    for (const surum of [ONCE, V]) {
      const r = sahne(id, surum, { cls });
      const dolu = r.c('A').resources[kaynak] as number;
      const eksik = kaynak === 'focus' ? 4 : 1;
      r.yama('A', { resources: { ...r.c('A').resources, [kaynak]: dolu - eksik } });
      guc(r, key);
      expect(r.c('A').resources[kaynak], `${id} ${surum}`).toBe(surum === V ? dolu - eksik + (kaynak === 'focus' ? 2 : 1) : dolu - eksik);
    }
  });
});

/** Sırayla verilen kurtarma zarları (`by`), kalan zarlar `z`'den. */
const siraliKurtarma = (by: string, degerler: number[], z: Zarlar = {}): Rng => {
  const taban = zar(z) as Rng & { dice: DiceHook };
  let n = 0;
  const dice: DiceHook = (q) => (q.sides === 20 && q.kind === 'save' && q.by === by ? Array.from({ length: q.count }, () => degerler[Math.min(n++, degerler.length - 1)] as number) : taban.dice(q));
  return Object.assign((() => 0.5) as Rng, { dice, react: () => null });
};
const buyu = (r: Sahne, ad: string, x: { hedef?: string; slot?: number; z?: Zarlar } = {}): Sonuc =>
  r.yap({ type: 'cast_spell', actorId: 'A', spellName: ad, targetId: x.hedef ?? 'B', targetIds: [x.hedef ?? 'B'], slotLevel: x.slot ?? 0 }, zar(x.z));
const UZAK = { place: { B: o(6, 3), D: o(9, 7) } };
const BUYUCU: Kahraman = { cls: 'wizard', sheet: { spellNames: ['Fire Bolt', 'Ray of Sickness', 'Scorching Ray'] } };
const tur = (s: Sonuc) => (isabet(s)[0] as { extra?: Array<{ type: string }>; total?: number } | undefined);

describe('tek tek güçler', () => {
  it('Ayaz Kesici: Buz Karşılığı ıskalayana gelir, vurana gelmez', () => {
    const say = (surum: number, d20: number) => {
      const r = sahne('frostbite-dagger', surum, { silah: 'Dagger' });
      r.yama('B', { weaponOptions: [PALA] });
      r.turaGel('B');
      return olay(r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: PALA }, zar({ saldiri: d20 })), 'save_resolved').filter((e) => e.targetId === 'B' && e.label === 'Buz Karşılığı' && e.appliedDamage > 0).length;
    };
    expect([say(V, 2), say(V, 18)]).toEqual([1, 0]);
    expect([say(ONCE, 2), say(ONCE, 18)]).toEqual([0, 1]);
  });

  it.each([['embermaw-greataxe', 'embermaw-greataxe/o2', { silah: 'Greataxe' }, o(5, 2)], ['earthshatter-maul', 'earthshatter-maul/o1', { silah: 'Maul' }, undefined], ['flamevisage-greatshield', 'flamevisage-greatshield/o1', { sheet: { shield: true } }, o(5, 2)]] as Array<[string, string, Kahraman, { col: number; row: number } | undefined]>)(
    '%s: "alandaki her yaratık" dostu da kapsar', (id, key, k, to) => {
      const dostlar = (surum: number) => {
        const r = sahne(id, surum, k, { place: { C: to ? o(5, 2) : o(3, 4), B: o(4, 3) } });
        const s = guc(r, key, { ...(to ? { to } : {}) });
        expect(s.hata).toBeUndefined();
        return s.events.some((e) => 'targetId' in e && e.targetId === 'C' && 'effects' in e);
      };
      expect(dostlar(V)).toBe(true);
      expect(dostlar(ONCE)).toBe(false);
    });

  it('Gök Sıçrayışı Çizmeleri: iki gücün yükü ayrı', () => {
    const yuk = (surum: number) => { const r = sahne('skyvault-boots', surum); expect(guc(r, 'skyvault-boots/o2', { to: o(3, 6) }).hata).toBeUndefined(); const k = r.c('A').resources; return [k['pk-esya-skyvault-boots-y'], k['pk-esya-skyvault-boots-y2']]; };
    expect(yuk(V)).toEqual([1, 0]);
    expect(yuk(ONCE)).toEqual([0, 1]);
  });

  it('Dalga Zıpkını: Su Çağrısı yalnız hedefin altıgenini ıslatır; Gölge Örtüsü Kalkanı hep kendi merkezinde', () => {
    const su = (surum: number) => olay(vur(sahne('tidecaller-trident', surum, { silah: 'Trident' }), 'trident'), 'zone_created')[0]?.zone.hexes?.length;
    expect(su(V)).toBe(1);
    expect(su(ONCE)).toBe(7);
    const r = sahne('shadecloak-greatshield', V, { sheet: { shield: true } });
    const z = olay(guc(r, 'shadecloak-greatshield/o1', { to: o(12, 7) }), 'zone_created')[0]?.zone;
    expect(z?.hexes?.some((h) => h.col === 3 && h.row === 3)).toBe(true);
  });

  it('Kaltakkıran: Jiletli Geri Çekiş zinciri kılıca döndürür ve sarmalı çözer', () => {
    const dene = (surum: number) => {
      const r = sahne('kaltakkirans-maw-chain-greatsword', surum, { silah: 'Greatsword' });
      guc(r, 'greatsword/o1-2'); r.taze('A'); guc(r, 'greatsword/o2'); r.taze('A');
      expect(r.c('B').effects?.some((e) => e.grants?.includes('Restrained')), `${surum} sarmal`).toBe(true);
      guc(r, 'greatsword/o3');
      return !!r.c('B').effects?.some((e) => e.grants?.includes('Restrained'));
    };
    expect(dene(V)).toBe(false);
    expect(dene(ONCE)).toBe(true);
  });

  it('Yarık Çökerten: savrulan 10 ft düşer', () => {
    const dus = (surum: number) => olay(guc(sahne('riftbreaker-greatsword', surum, { silah: 'Maul' }), 'riftbreaker-greatsword/o1', { to: o(5, 2) }), 'map_effect').some((e) => /düş/i.test(e.text ?? ''));
    expect(dus(V)).toBe(true);
    expect(dus(ONCE)).toBe(false);
  });

  it('Öz Çekirdeği Taşı: Toplu Arındırma yanmayı da söndürür', () => {
    const yanar = (surum: number) => {
      const r = sahne('aether-core-stone', surum, { sheet: { muhurYuva: { 'Aether Core Stone': 'zirh' } } });
      r.yama('C', { effects: [{ id: 'yan', name: 'Yanma', sourceId: 'B', ongoing: { dice: '1d4', type: 'fire', save: 'con', dc: 0, noSave: true, extinguish: true } } as unknown as ActiveEffect], conditions: ['Poisoned'] });
      expect(guc(r, 'aether-core-stone/o2').hata).toBeUndefined();
      return !!r.c('C').effects?.some((e) => e.id === 'yan');
    };
    expect([yanar(V), yanar(ONCE)]).toEqual([false, true]);
  });

  it('Kuzgun Kanadı Pelerini: Yel Süzülüşü 5 ft yükseltir', () => {
    const irtifa = (surum: number) => { const r = sahne('stormwing-cloak', surum); guc(r, 'stormwing-cloak/o1'); return r.c('A').altitudeFt ?? 0; };
    expect([irtifa(V), irtifa(ONCE)]).toEqual([5, 0]);
  });

  it('Gözcü Ejderha Miğferi: işaretli düşman düşünce 10 geçici can', () => {
    const can = (surum: number) => { const r = sahne('vigilant-drake-helm', surum, { silah: 'Longsword', B: { hp: 8 } }); guc(r, 'vigilant-drake-helm/o2'); r.taze('A'); vur(r, 'longsword', { hasar: 'max' }); expect(r.c('B').hp).toBe(0); return r.c('A').tempHp ?? 0; };
    expect([can(V), can(ONCE)]).toEqual([10, 0]);
  });

  it('Karanlık Kanat Muskası: yarı canda uzaklaşan fırsat saldırısı yemez', () => {
    const firsat = (surum: number, hp: number) => { const r = sahne('dreadwing-charm', surum); r.yama('B', { weaponOptions: [PALA] }); r.yama('A', { hp }); return isabet(r.yap({ type: 'move', actorId: 'A', to: o(1, 3) })).length; };
    expect(firsat(V, 5)).toBe(0);
    expect(firsat(V, 90)).toBe(1);
    expect(firsat(ONCE, 5)).toBe(1);
  });

  it('Gece Yargıcı Palası: Sessiz Kesim\'den sonra gizli kalır', () => {
    const gizli = (surum: number) => { const r = sahne('nightjudge-scimitar', surum, { silah: 'Scimitar' }); r.yama('A', { hidden: { total: 20 } as unknown as Combatant['hidden'] }); vur(r, 'scimitar'); return !!r.c('A').hidden; };
    expect([gizli(V), gizli(ONCE)]).toEqual([true, false]);
  });

  it('Körleştiren Işık Yüzüğü: hareli hedef Invisible\'dan yararlanamaz', () => {
    const acik = (surum: number) => { const r = sahne('dazzling-halo-ring', surum, BUYUCU, UZAK); buyu(r, 'Fire Bolt'); return !!r.c('B').effects?.some((e) => e.revealed); };
    expect([acik(V), acik(ONCE)]).toEqual([true, false]);
  });

  it('Aykesen Katana: konsantrasyon kurtarması ikinci zarla, düşük olan geçer', () => {
    const suruyor = (surum: number) => {
      const r = sahne('mooncut-katana', surum, { silah: 'Longsword', B: { concentration: { spell: 'Bless', slotLevel: 1, turn: '1' }, saves: { str: 0, dex: -5, con: 5, int: 0, wis: 0, cha: 0 } } });
      const f = (r.c('A').features ?? []).find((q) => q.key.includes('mooncut'))!;
      expect(r.yap({ type: 'use_feature', actorId: 'A', feature: f.key, to: o(5, 2) }, siraliKurtarma('B', [2, 15, 3])).hata).toBeUndefined();
      return !!r.c('B').concentration;
    };
    expect([suruyor(V), suruyor(ONCE)]).toEqual([false, true]);
  });
});

describe('"saldırına ekle" diyen güçler büyü saldırısında da', () => {
  it('Büyü Kıvılcımı Asası: sonraki büyü saldırısına +1 ve 1d4', () => {
    const ikinci = (surum: number) => { const r = sahne('sparkweave-staff', surum, BUYUCU, UZAK); buyu(r, 'Fire Bolt'); r.taze('A'); return isabet(buyu(r, 'Fire Bolt'))[0] as { total: number; appliedDamage: number }; };
    expect(ikinci(V).total).toBe(ikinci(ONCE).total + 1);
    expect(ikinci(V).appliedDamage).toBeGreaterThan(ikinci(ONCE).appliedDamage);
  });

  it('Kıvılcım Çizmeleri: Dash\'ten sonraki büyü saldırısına da ek hasar', () => {
    const hasar = (surum: number) => { const r = sahne('sparkstride-boots', surum, BUYUCU, UZAK); r.yap({ type: 'dash', actorId: 'A' }); r.taze('A'); return (isabet(buyu(r, 'Fire Bolt'))[0] as { appliedDamage: number }).appliedDamage; };
    expect(hasar(V)).toBeGreaterThan(hasar(ONCE));
  });

  it('silaha bağlı güç büyüye geçmez', () => {
    for (const surum of [ONCE, V]) expect(tur(buyu(sahne('starcleave', surum, { ...BUYUCU, silah: 'Longsword', sheet: { ...BUYUCU.sheet, weapons: [{ name: 'Longsword' }], silahBagi: { starcleave: 'longsword' } } }, UZAK), 'Fire Bolt'))?.extra ?? []).toEqual([]);
  });

  it('Büyü Kesen: düşman büyü yaparken Counterspell sorulur', () => {
    const sor = (surum: number) => {
      const r = sahne('sparkweave-staff', surum, BUYUCU, UZAK);
      r.yama('B', { spellNames: ['Hold Person'], spellSlots: [4, 3, 2, 0, 0, 0, 0, 0, 0], spellSaveDc: 14, spellAttack: 6 });
      r.turaGel('B');
      const sorulan: ReactionRequest[] = [];
      r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Hold Person', targetId: 'A', targetIds: ['A'], slotLevel: 2 }, zar({ kurtulma: 5, sorulan }));
      return sorulan.some((q) => q.trigger === 'cast' && q.reactorId === 'A');
    };
    expect([sor(V), sor(ONCE)]).toEqual([true, false]);
  });
});

describe('tepkiyle dezavantaj (KUCUK-MOTOR 1) eşyanın kaynaklarından sonra sorulur', () => {
  type Ilkel = Record<string, unknown>;
  const paket = (key: string, ad: string, ilkel: Ilkel) => ({ key, ad, ilkeller: [ilkel] });
  const KALKAN = paket('muhterem/psisik-kalkan', 'Psişik Kalkan', { tur: 'tepki', olay: 'hedefAlindi', etki: 'dezavantaj', kim: 'kendi' });
  const dene = (vuran: Ilkel | null, savunan: Ilkel | null, ne: (r: Sahne) => Sonuc) => {
    const r = sahne([], V, { cls: 'sorcerer', sheet: { weapons: [{ name: 'Shortbow' }] } }, { place: { B: o(9, 3), D: o(12, 6) } });
    const ekle = (id: string, f: unknown[]) => r.yama(id, { paket: { ...r.c(id).paket, ozellikler: [...(r.c(id).paket?.ozellikler ?? []), ...f] } as unknown as Combatant['paket'] });
    r.yama('A', { ...buyucu(['Guiding Bolt']) });
    if (vuran) ekle('A', [paket('esya:deneme/o0', 'Deneme', { tur: 'saldiriEtkisi', saldiri: 'hepsi', ...vuran })]);
    ekle('B', [KALKAN, ...(savunan ? [paket('esya:deneme/o0', 'Deneme', savunan)] : [])]);
    const s = ne(r);
    expect(s.hata).toBeUndefined();
    return { kip: (isabet(s)[0] as { mode?: string } | undefined)?.mode, tepki: olay(s, 'reaction_used').filter((e) => e.actorId === 'B').length };
  };
  const buyu = (r: Sahne) => r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Guiding Bolt', targetId: 'B' } as Command, zar());
  const ok = (r: Sahne) => vur(r, 'shortbow');
  it.each([['büyü', buyu], ['silah', ok]] as const)('%s: zaten dezavantajlı saldırıda tepki boşa gitmez; avantajlıda sorulur', (_ad, ne) => {
    expect(dene(null, null, ne)).toEqual({ kip: 'disadvantage', tepki: 1 });
    expect(dene({ etki: 'dezavantaj' }, null, ne)).toEqual({ kip: 'disadvantage', tepki: 0 });
    expect(dene({ etki: 'avantaj' }, null, ne)).toEqual({ kip: 'normal', tepki: 1 });
  });
  it('savunanın eşyası (Saptıran Şövalye Kalkanı: menzilli silah saldırıları dezavantajlı) varken de sorulmaz', () => {
    const kalkan = { tur: 'saldiriEtkisi', etki: 'dezavantaj', saldiri: 'menzilli', yon: 'bana' };
    expect(dene(null, kalkan, ok)).toEqual({ kip: 'disadvantage', tepki: 0 });
    expect(dene(null, kalkan, buyu)).toEqual({ kip: 'disadvantage', tepki: 1 });
  });
});

describe('birikme ve fırlatma', () => {
  it.each([['whispering-promise-ring', 'Bless'], ['oil-of-hexing', 'Bane']])('%s: %s ile üst üste binmez', (id, b) => {
    const zarlar = (surum: number): number => {
      const r = sahne(id, surum, { silah: 'Longsword' });
      const kim = id === 'oil-of-hexing' ? 'B' : 'A';
      r.yama('A', { hp: 20 });
      if (kim === 'A') r.yap({ type: 'second_wind', actorId: 'A' }); else { guc(r, `${id}/o0`); r.taze('A'); vur(r, 'longsword'); }
      r.yama(kim, { effects: [...(r.c(kim).effects ?? []), { id: 'bb', name: b, spell: b, sourceId: 'C', dice: { die: '1d4', sign: b === 'Bless' ? 1 : -1, on: ['attack', 'save'] } } as unknown as ActiveEffect] });
      r.taze('A');
      if (kim === 'B') { r.yama('B', { weaponOptions: [PALA] }); r.turaGel('B'); }
      const s = kim === 'A' ? vur(r, 'longsword') : r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: PALA });
      return (isabet(s)[0] as { bonusDice?: unknown[] }).bonusDice?.length ?? 0;
    };
    expect(zarlar(V)).toBe(1);
    expect(zarlar(ONCE)).toBe(2);
  });

  it.each(['slingmaster-gloves', 'flinging-ring'])('%s: Nesne Fırlat\'a +1d4', (id) => {
    const hasar = (surum: number) => {
      const r = sahne(id, surum, {}, UZAK);
      r.state = { ...r.state, map: { ...r.state.map!, objects: [{ id: 'm', kind: 'rock', at: o(3, 4), hp: 10 }] } } as BattleState;
      expect(r.yap({ type: 'object_use', actorId: 'A', objectId: 'm', action: 'throw', to: o(6, 3) } as Command).hata).toBeUndefined();
      return 300 - r.c('B').hp;
    };
    expect(hasar(V)).toBe(hasar(ONCE) + 2);
  });

  it('Kan Susuzu: "sonraki saldırı +2" onu veren vuruşta harcanmaz', () => {
    const toplam = (surum: number) => { const r = sahne('blooddrinker', surum, { silah: 'Dagger' }); const a = isabet(vur(r, 'dagger'))[0] as { total: number }; r.taze('A'); const b = isabet(vur(r, 'dagger'))[0] as { total: number }; return b.total - a.total; };
    expect([toplam(V), toplam(ONCE)]).toEqual([2, 0]);
  });
});

describe('Süvari Hücum Kargısı: binekten düşme kurtarması avantajlı', () => {
  /** A biner, bineği yanındaki düşman iter: DEX 10 kurtarması. Ardından, hâlâ binekteyken sıradan bir DEX kurtarması (Sacred Flame). */
  const it2 = (surum: number, esya: string[]) => {
    const r = esyaSahnesi(esya, { ...(esya.length ? { silah: 'Lance' } : {}), B: { strScore: 18, modifiers: { str: 4, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, ...buyucu(['Sacred Flame']) } },
      { surum, place: { B: o(5, 3), C: o(1, 7) }, extra: [mk('H', { ownerId: 'p1', size: 'L', speed: 60, hp: 200, maxHp: 200, saves: { str: -20, dex: -20, con: 0, int: 0, wis: 0, cha: 0 } })] });
    r.yama('H', { pos: o(4, 3) });
    expect(r.yap({ type: 'mount', actorId: 'A', mountId: 'H' }).hata).toBeUndefined();
    r.turaGel('B');
    const e = r.yap({ type: 'shove', actorId: 'B', targetId: 'H', effect: 'push' });
    const dusme = e.events.find((x) => x.type === 'save_resolved' && x.label === 'Binekten düşme');
    r.taze('B');
    const f = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Sacred Flame', targetId: 'A' } as Command);
    const ates = f.events.find((x) => x.type === 'save_resolved' && x.targetId === 'A');
    return { hata: e.hata ?? f.hata, dusme: dusme?.type === 'save_resolved' ? [dusme.mode, dusme.d20.length] : null, ates: ates?.type === 'save_resolved' ? ates.d20.length : null };
  };
  it('200: yalnız düşme kurtarmasında iki d20; 199: binekteyken bütün DEX kurtarmalarında', () => {
    // Çöl sıcağı Sacred Flame kurtarmasını dezavantajlı yapar (iki d20); kargının avantajı işleseydi ikisi birbirini götürürdü (tek d20).
    expect(it2(V, ['lancers-charge-lance'])).toEqual({ hata: undefined, dusme: ['advantage', 2], ates: 2 });
    expect(it2(V, [])).toEqual({ hata: undefined, dusme: ['normal', 1], ates: 2 });
    expect(it2(ONCE, ['lancers-charge-lance']).ates).toBe(1);
  });
});

describe('tüketilen eşyaların adı', () => {
  it('iki bombanın düğmesi ve rozeti ayrı adla görünür', () => {
    const r = sahne(['cinder-cluster-bomb', 'rimeburst-orb'], V);
    const ad = (r.c('A').features ?? []).filter((f) => f.key.startsWith('pk:esya:')).map((f) => f.name);
    expect(new Set(ad).size).toBe(ad.length);
    expect(ad).not.toContain('Nasıl kullanılır');
  });
  it('kart cümleleri yarım kalmaz: parantez kapanır, satır noktalı virgülle bitmez', () => {
    const yarim = items.flatMap((i) => (((i as { katalog?: { ozellikler?: Array<{ ad: string; metin: string }> } }).katalog?.ozellikler ?? [])
      .filter((x) => x.metin.split('(').length !== x.metin.split(')').length || /[;,(]$/.test(x.metin)).map((x) => `${i.name}: ${x.ad}`)));
    expect(yarim).toEqual([]);
  });
});
void buyucu;
