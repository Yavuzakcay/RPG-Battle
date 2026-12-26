/**
 * Görev MALEK-HARITA-V2: Kara Malek Krateri haritaları (yalnız v2, 35×18, 3 ft, tek aydınlık varyant). Seçicide kendi bölgesi;
 * her girişten her çıkışa Medium gövde (3 altıgen) geçer; köprüler ve merdiven ana yolun parçası; Malek kendi haritasında
 * yerleşir ve iki taraf yürüyerek birbirine ulaşır. Yalnız var olan mekanikler: `pitFall` (Neon Arena bacaları), `f` zemini (Yaşayan Laboratuvar'da `zeminTuru` ile asit) ve `ice`
 * (Ayaz Ocağı); karanlık yok. Kulların ve Yankı'nın çıkış yerleri haritanın `belirme` alanında; gerçek savaşta oradan belirirler (MALEK-CAGIRMA).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { V2_FILES, loadMap, pickerVisible, type RawMap } from './maps';
import { izgaraModeli } from './izgara';
import { IZGARALAR } from './izgara/veri';
import { gecitRaporu, ulasilan } from './izgara/gecit';
import { mapRegions } from '../screens/GmScreen';
import { STRINGS_TR } from '../i18n/strings';
import { en } from '../i18n/strings.en';
import { footprint, footprintDistance } from '../rules/footprint';
import { isSafeStart, isStandable, terrainOf } from './terrain';
import { neighbors, type Offset } from '../rules/hex';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from '../sim/balance';
import { maps, setVarsayilanIzgara } from './maps';
import { bossMapsOf, kagitSheet, kagitBosslar } from '../app/sheetFoe';
import { execute, type BattleState } from '../battle';
import { winnerOf } from '../battle/common';
import { advanceTo } from '../battle/fixtures';
import { goalOutcome, goalsFromData } from '../battle/goals';
import { terrainAt } from '../battle/movement';
import { terrainRowFor, terrainTags } from '../battle/terrainSpell';
import { setLang } from '../i18n';
import { damageHits, spriteFor } from '../ui/damageFloats';
import { describeEvent } from '../ui/log';
import { terrainInfo } from '../ui/mapView';
import ses from '../../data/ses.json';
import { zincirler } from '../../data/boss-kademe.json';

/** Harita kimliği (Malek'in kâğıt kimliğiyle aynı) → senaryo. */
const HARITALAR: Record<string, string> = Object.fromEntries(['azurit', 'kizil', 'yesim', 'altin', 'ak', 'mor', 'kara'].map((h) => [`malek-${h}`, `krater-${h}`]));
/** Haritanın var olan mekaniklerden kullandıkları (kimlikler); yazılmayan harita kuralsız. */
const KURALLAR: Record<string, string[]> = { 'malek-azurit': ['pitFall'], 'malek-yesim': ['zeminTuru'], 'malek-ak': ['ice'] };
const IDS = Object.keys(HARITALAR);
const RENKLER = ['azurit', 'kizil', 'yesim', 'altin', 'ak', 'mor'];
const ham = (id: string): RawMap => Object.values(V2_FILES).find((m) => m.id === id)!;
const izgara = (id: string) => IZGARALAR.find((v) => v.id === id)!;
const key = (o: Offset): string => `${o.col},${o.row}`;

beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

describe('Kara Malek Krateri', () => {
  it('kendi bölgesinde, seçicide görünür; ad ve açıklama TR + EN; ses eşlemesi var', () => {
    const list = IDS.map((id) => loadMap(ham(id)));
    expect(mapRegions([...list].reverse()).map((g) => [g.id, g.list.map((m) => m.id)])).toEqual([['malek', zincirler.malek.sira]]); // boss haritaları; ara harita malek-teklif: bossSirasi.test.tsx
    expect(STRINGS_TR.gm.regions.malek).toBe('Kara Malek Krateri');
    expect(en.gm.regions.malek).toBeTruthy();
    for (const m of list) {
      expect(pickerVisible(m), m.id).toBe(true);
      expect(STRINGS_TR.gm.mapInfo[m.id]?.name, m.id).toBe(m.name);
      expect(STRINGS_TR.gm.mapInfo[m.id]?.desc && en.gm.mapInfo[m.id]?.name && en.gm.mapInfo[m.id]?.desc, m.id).toBeTruthy();
      expect((ses.maps as Record<string, Record<string, unknown>>)[m.id]?.[m.variants[0]!.id], m.id).toBeTruthy();
    }
  });

  it.each(IDS)('%s: v2, 35×18, 3 ft; tek aydınlık varyant, yalnız var olan kurallar', (id) => {
    const m = ham(id);
    expect([m.izgara, m.hexFeet, m.size.cols, m.size.rows, izgara(id).v1]).toEqual([2, 3, 35, 18, null]);
    expect(m.variants.map((v) => [v.id, v.rules.map((r) => r.id)])).toEqual([['gunduz', KURALLAR[id] ?? []]]);
  });

  it.each(IDS)('%s: her girişten her çıkışa ve düşman başlangıcına Medium gövde geçer', (id) => {
    const m = ham(id), v = izgara(id), model = izgaraModeli(v);
    const cikislar = (v.cikis ?? []).map((c) => ({ ad: c.ad, hexler: model.hepsi().filter((b) => b.cikis === c.ad && !b.engel).map((b) => b.hex) }));
    expect(cikislar.length).toBeGreaterThan(0);
    const dusman = m.startZones.enemies.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    for (const g of cikislar) {
      // Girişe basan (gövdesinin bir altıgeni girişte) bütün çapalar; sığmayanı `ulasilan` eler.
      const giris = new Set(g.hexler.map(key));
      const s = ulasilan(m, 'M', model.hepsi().map((b) => b.hex).filter((h) => footprint(h, 'M', 3).some((o) => giris.has(key(o)))));
      expect(g.hexler.filter((h) => s.has(key(h))).length, `${id} ${g.ad}`).toBeGreaterThanOrEqual(2);
      for (const c of cikislar) expect(c.hexler.some((h) => s.has(key(h))), `${id}: ${g.ad} → ${c.ad}`).toBe(true);
      expect(dusman.every((h) => s.has(key(h))), `${id}: ${g.ad} → düşman başlangıcı`).toBe(true);
    }
    expect(gecitRaporu(m).medium).toBeGreaterThanOrEqual(95);
  });

  it('Savaş Dökümhanesi: üç köprünün üçünden de Medium geçer; üçü de kapanınca yakalar kopar', () => {
    const m = ham('malek-kizil'), v = izgara('malek-kizil'), kopruler = ['kopru-kuzey', 'kopru-orta', 'kopru-guney'];
    const kapat = (kapali: string[]): RawMap => {
      const model = izgaraModeli({ ...v, zemin: v.zemin!.map((z) => (kapali.includes(z.ad) ? { ...z, harf: '~' } : z)) });
      return { ...m, tiles: model.zeminSatirlari() };
    };
    const bati = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const dogu = m.startZones.enemies.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const gecer = (k: string[]): boolean => { const s = ulasilan(kapat(k), 'M', bati); return dogu.some((h) => s.has(key(h))); };
    for (const acik of kopruler) expect(gecer(kopruler.filter((k) => k !== acik)), acik).toBe(true);
    expect(gecer(kopruler)).toBe(false);
  });

  it('Çekirdek Taht: taht platformu 1 seviye, yalnız merdivenden çıkılır; platformun çevresi uçurum', () => {
    const m = ham('malek-kara'), g = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const yuksek = m.tiles.flatMap((s, row) => [...s].flatMap((ch, col) => (ch === '.' && m.heights![row]![col] === 1 && !m.ramps!.some(([c, r]) => c === col + 1 && r === row + 1) ? [{ col, row }] : [])));
    expect(yuksek.length).toBeGreaterThanOrEqual(4);
    const s = ulasilan(m, 'M', g);
    for (const h of yuksek) expect(s.has(key(h)), key(h)).toBe(true);
    expect(m.ramps!.length).toBeGreaterThanOrEqual(6);
    // Açık zeminin oyun dışına değen kenarı yalnız iskelede (haritanın alt sırası).
    expect(m.tiles.flatMap((r) => [...r]).filter((ch) => ch === 'u').length).toBeGreaterThan(60);
  });

  it('Yaşayan Laboratuvar: koza setine ve iki sahanlığa basamakla çıkılır; asit havuzu hasarlı ama ölümcül değil', () => {
    const m = ham('malek-yesim'), s = ulasilan(m, 'M', m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 })));
    expect(m.ramps!.length).toBe(11);
    for (const [c, r] of [[18, 6], [28, 6], [6, 10]] as const) { expect(m.heights![r - 1]![c - 1], `${c},${r}`).toBe(1); expect(s.has(`${c - 1},${r - 1}`), `${c},${r}`).toBe(true); }
    expect(m.tiles.join('').split('f').length - 1).toBeGreaterThan(20);
  });

  it('Yaşayan Laboratuvar: havuz gerçek asit (giriş, tur sonu, bilgi kutusu, günlük TR/EN); sıcak sayılmaz, ateş efekti yok; kuralsız haritada f aynı', () => {
    const m = ham('malek-yesim');
    const havuz = m.tiles.flatMap((row, r) => [...row].flatMap((h, c) => (h === 'f' ? [{ col: c, row: r }] : [])));
    let st = setupBattle(SCENARIOS.find((x) => x.id === 'krater-yesim')!, seeded(3), 5);
    const pc = Object.values(st.combatants).find((c) => c.side === 'party')!;
    const dip = havuz[0]!, ctx = { playerId: pc.ownerId ?? 'gm', isGm: true };
    const kenar = neighbors(dip, { cols: 35, rows: 18 }).find((h) => isSafeStart(terrainOf(m.tiles[h.row]![h.col]!)))!;
    st = advanceTo({ ...st, combatants: { ...st.combatants, [pc.id]: { ...pc, pos: kenar, hp: pc.maxHp } } }, pc.id);
    const gir = execute(st, { type: 'move', actorId: pc.id, to: dip }, ctx, seeded(5));
    if (!gir.ok) throw new Error(gir.error);
    const bit = execute(gir.state, { type: 'end_turn', actorId: pc.id }, ctx, seeded(6));
    if (!bit.ok) throw new Error(bit.error);
    const zarar = (r: typeof gir) => r.events.filter((e) => e.type === 'map_effect' && e.targetId === pc.id);
    expect([gir, bit].map((r) => zarar(r).map((e) => (e.type === 'map_effect' ? [e.rule, e.text, e.damage?.type, e.damage?.rolls.length] : [])))).toEqual([
      [['acid', 'Asit altıgenine girdi', 'acid', 1]], [['acid', 'Asit içinde turu bitirdi', 'acid', 1]],
    ]);
    const vurus = damageHits(gir.events).filter((f) => f.targetId === pc.id);
    expect(vurus.map((f) => f.kind)).toEqual(['acid']);
    expect(spriteFor(vurus[0]!)?.id ?? '').not.toMatch(/ates|fire|yan/i);
    expect(terrainInfo(st, dip)).toMatch(/ Asit ·.*1d6 acid/);
    setLang('en');
    try {
      expect(terrainInfo(st, dip)).toMatch(/ Acid ·.*1d6 acid/);
      expect(describeEvent(zarar(gir)[0]!, gir.state)).toContain('entered Acid');
    } finally { setLang('tr'); }
    // Arazi × büyü: havuz sıcak değil (soğuk büyü buhar çıkarmaz); kuralı olmayan haritada aynı harf eskisi gibi.
    expect(terrainTags(st, dip)).toEqual([]);
    expect(terrainRowFor(st, 'cold', dip)).toBeNull();
    const kuralsiz = { ...st, map: { ...st.map!, id: 'malek-kara' } };
    expect([terrainAt(kuralsiz, dip), terrainTags(kuralsiz, dip)]).toEqual([terrainOf('f'), ['sicak']]);
    expect(terrainOf('f')).toMatchObject({ name: 'Alev', hazard: { damage: '1d6', damageType: 'fire' } });
  });

  it('Neon Arena: yanan bacaya giren bir kez düşme ve bir kez ateş hasarı alır, yürüyüş biter, sonraki turu kayıp; uçan etkilenmez', () => {
    const m = ham('malek-azurit');
    const baca = m.tiles.flatMap((row, r) => [...row].flatMap((h, c) => (h === 'C' ? [`${c + 1},${r + 1}`] : [])));
    expect(baca).toHaveLength(16);
    let st = setupBattle(SCENARIOS.find((x) => x.id === 'krater-azurit')!, seeded(3), 5);
    const pc = Object.values(st.combatants).find((c) => c.side === 'party')!;
    const bas = { col: 9, row: 5 }, dip = { col: 7, row: 5 };
    // Bacanın çevresi boş: öteki yaratıklar yerinde (parti merdivende, düşman ortada).
    st = advanceTo({ ...st, combatants: { ...st.combatants, [pc.id]: { ...pc, pos: bas, hp: pc.maxHp } } }, pc.id);
    const yuru = (s: typeof st) => {
      const r = execute(s, { type: 'move', actorId: pc.id, to: dip }, { playerId: pc.ownerId ?? 'gm', isGm: true }, seeded(5));
      if (!r.ok) throw new Error(r.error);
      return { son: r.state.combatants[pc.id]!, hasar: r.events.flatMap((e) => (e.type === 'map_effect' && e.rule === 'pitFall' ? [e.damage] : [])) };
    };
    const a = yuru(st);
    expect(a.hasar.map((d) => [d?.type, d?.rolls.length])).toEqual([['bludgeoning', 1], ['fire', 1]]);
    expect(a.son.hp).toBe(pc.maxHp - a.hasar.reduce((n, d) => n + (d?.applied ?? 0), 0));
    expect(a.son.effects?.some((e) => e.command === 'halt')).toBe(true);
    expect(terrainInfo(st, dip)).toContain('1d6 düşme hasarı + 1d6 ateş hasarı');
    // Düşme canını bitirirse ateş ayrıca vurmaz (ölüm save'ini bozmaz).
    const zayif = yuru({ ...st, combatants: { ...st.combatants, [pc.id]: { ...st.combatants[pc.id]!, hp: 1 } } });
    expect(zayif.hasar.map((d) => d?.type)).toEqual(['bludgeoning']);
    const ucan = yuru({ ...st, combatants: { ...st.combatants, [pc.id]: { ...st.combatants[pc.id]!, fly: 60, altitudeFt: 10 } } });
    expect(ucan.hasar).toEqual([]);
  });
  it('Ayaz Ocağı: yarık doğu yakasını ayırır; demir köprüden Medium geçer', () => {
    const m = ham('malek-ak'), g = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 })), dogu = '30,15';
    expect(ulasilan(m, 'M', g).has(dogu)).toBe(true);
    // Kuzeydeki kristal geçidi kapanınca tek yol köprü; o da kapanınca doğu yakası kopar.
    const kristalsiz = { ...m, tiles: m.tiles.map((x, i) => (i >= 7 && i <= 11 ? x.slice(0, 26) + '#'.repeat(9) : x)) };
    expect(ulasilan(kristalsiz, 'M', g).has(dogu)).toBe(true);
    expect(ulasilan({ ...m, tiles: kristalsiz.tiles.map((x) => x.replace(/p/g, 'u')) }, 'M', g).has(dogu)).toBe(false);
  });

  it.each(IDS)('%s: belirme noktaları güvenli zeminde, Medium gövde (3 altıgen) sığar, partiden güvenli zeminde yürüyerek ulaşılır, gövdeler binmez', (id) => {
    const m = ham(id), kara = id === 'malek-kara', nokta = m.belirme!;
    expect(izgara(id).harita!.belirme).toEqual(nokta);
    expect(izgara(id).not).not.toContain('[[');
    expect(nokta.length).toBeGreaterThanOrEqual(kara ? 6 : 4);
    expect(nokta.length).toBeLessThanOrEqual(6);
    // Altı renkli haritada nokta herkesin; Çekirdek Taht'ta her hâlin bir yuvası.
    expect(nokta.map((n) => n[2]).sort()).toEqual(kara ? [...RENKLER].sort() : nokta.map(() => undefined));
    expect(loadMap(m).belirme).toEqual(nokta.map(([c, r, g]) => ({ col: c - 1, row: r - 1, ...(g ? { gorunum: g } : {}) })));
    // Hasarlı ya da tehlikeli zemin (lav, asit, baca, uçurum) yürüyüşte de kapalı sayılır.
    const guvenli: RawMap = { ...m, tiles: m.tiles.map((x) => [...x].map((h) => { const z = terrainOf(h); return isStandable(z) && (z.hazard || z.rule === 'pitFall') ? '#' : h; }).join('')) };
    const parti = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 })), s = ulasilan(guvenli, 'M', parti);
    const govdeler = nokta.map(([c, r]) => footprint({ col: c - 1, row: r - 1 }, 'M', 3));
    for (const g of govdeler) {
      const ad = `${id} ${g[0]!.col + 1},${g[0]!.row + 1}`;
      expect(g, ad).toHaveLength(3);
      for (const h of g) { const z = terrainOf(m.tiles[h.row]?.[h.col] ?? '#'); expect(isSafeStart(z) && !z.rule && !z.cover, `${ad}: ${z.name}`).toBe(true); }
      expect(s.has(key(g[0]!)), ad).toBe(true);
      // Gövde tam bu noktadan yürümeye başlayınca partinin başlangıcına varır (çevresine sıkışmış nokta geçmez).
      const geri = ulasilan(guvenli, 'M', [g[0]!]);
      expect(parti.some((p) => geri.has(key(p))), `${ad} → parti`).toBe(true);
      // Yuvalar çizimde sabit: Çekirdek Taht'ın Mor ve Ak yuvası girişe 24 ft.
      expect(3 * Math.min(...parti.map((p) => footprintDistance(g, [p]))), ad).toBeGreaterThanOrEqual(kara ? 24 : 30);
    }
    expect(new Set(govdeler.flat().map(key)).size).toBe(govdeler.length * 3);
  });

  /** Malek kendi haritasında, 20. seviye parti karşısında; savaş başlamış. */
  const savas = (id: string, tohum = 1): { s: BattleState; malek: string } => {
    const base = SCENARIOS.find((x) => x.id === HARITALAR[id])!;
    const s = setupBattle({ ...base, byLevel: { ...base.byLevel, 20: { [`kagit:${id}`]: 1 } } }, seeded(tohum), 20);
    return { s, malek: Object.values(s.combatants).find((c) => c.side !== 'party' && !c.summon)!.id };
  };
  const cagrilan = (s: BattleState, by: string) => Object.values(s.combatants).filter((c) => c.summon?.by === by && !c.summon.gone && c.hp > 0);

  it.each(RENKLER)('malek-%s: ilk dalganın dört Kulu haritanın belirme noktalarında çıkar', (renk) => {
    const id = `malek-${renk}`, { s: s0, malek } = savas(id), s = advanceTo(s0, malek);
    expect([s.round, s.order[s.turnIndex]]).toEqual([1, malek]);
    const kul = cagrilan(s, malek), nokta = ham(id).belirme!.map(([c, r]) => `${c - 1},${r - 1}`);
    expect(kul.map((c) => c.avatar?.src)).toEqual(Array.from({ length: 4 }, () => `boss/cekirdek-kulu-${renk}.webp`));
    expect(new Set(kul.map((c) => key(c.pos!))).size).toBe(4);
    for (const c of kul) expect(nokta, `${id} ${c.name}`).toContain(key(c.pos!));
  });

  it('önerilen hedef (bütün düşmanları yen): Malek düşünce sahadaki Kullar savaşı uzatmaz, Malek ayaktayken hedef bitmez', () => {
    for (const id of IDS) expect(loadMap(ham(id)).oneriHedef!.goals.list.map((g) => g.kind), id).toEqual(['defeat']);
    const { s: s0, malek } = savas('malek-ak'), s: BattleState = { ...advanceTo(s0, malek), goals: goalsFromData(loadMap(ham('malek-ak')).oneriHedef!.goals)! };
    expect(cagrilan(s, malek)).toHaveLength(4);
    expect([goalOutcome(s), winnerOf(s)]).toEqual([null, null]);
    const dusmus: BattleState = { ...s, combatants: { ...s.combatants, [malek]: { ...s.combatants[malek]!, hp: 0 } } };
    expect([goalOutcome(dusmus), winnerOf(dusmus)]).toEqual(['party', 'party']);
  });

  it('Çekirdek Taht: Faz 2\'nin iki Yankısı kendi renginin yuvasında çıkar (altı renk de)', () => {
    const { s: s0, malek } = savas('malek-kara'), b = s0.combatants[malek]!;
    expect(cagrilan(advanceTo(s0, malek), malek)).toEqual([]);
    const yuva = new Map(ham('malek-kara').belirme!.map(([c, r, g]) => [g!, `${c - 1},${r - 1}`]));
    const s = { ...s0, combatants: { ...s0.combatants, [malek]: { ...b, hp: Math.floor(b.maxHp / 2) } } };
    const gelen = new Set<string>();
    for (const zar of [0.05, 0.2, 0.4, 0.55, 0.7, 0.9]) {
      const sirada = s.combatants[s.order[s.turnIndex]!]!;
      const r = execute(s, { type: 'end_turn', actorId: sirada.id }, { playerId: sirada.ownerId ?? 'gm', isGm: sirada.side !== 'party' }, () => zar);
      if (!r.ok) throw new Error(r.error);
      const yanki = cagrilan(r.state, malek);
      expect(yanki).toHaveLength(2);
      for (const c of yanki) {
        const renk = /malek-(\w+)\./.exec(c.avatar!.src!)![1]!;
        gelen.add(renk);
        expect(key(c.pos!), renk).toBe(yuva.get(renk));
      }
    }
    expect([...gelen].sort()).toEqual([...RENKLER].sort());
  });

  it.each(IDS)('%s: Malek kendi haritasında yerleşir; iki taraf aynı yürünür alanda', (id) => {
    const base = SCENARIOS.find((s) => s.id === HARITALAR[id])!;
    expect(base.map?.mapId).toBe(id);
    const s = setupBattle({ ...base, byLevel: { ...base.byLevel, 20: { [`kagit:${id}`]: 1 } } }, seeded(1), 20);
    const hepsi = Object.values(s.combatants);
    for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
    const dusman = hepsi.filter((c) => c.side !== 'party' && !c.summon), parti = hepsi.filter((c) => c.side === 'party');
    expect(dusman).toHaveLength(1);
    // Boss ortada (tahtın önünde) başlar: orta sütundan (17) en çok 4 altıgen sapar.
    expect(Math.abs(dusman[0]!.pos!.col - 17), dusman[0]!.name).toBeLessThanOrEqual(4);
    const alan = ulasilan(ham(id), 'M', [dusman[0]!.pos!]);
    for (const c of parti) expect(alan.has(key(c.pos!)), c.name).toBe(true);
  });
  it('kurulum önerisi: Malek hâli seçilince kendi haritası çıkar; o haritadayken ve başka karakterde çıkmaz', () => {
    expect(kagitBosslar().filter((b) => b.grup === 'malek').map((b) => b.id).sort()).toEqual(IDS.map((id) => `kagit:${id}`).sort());
    for (const id of IDS) {
      const s = kagitSheet(`kagit:${id}`)!;
      expect(bossMapsOf([s], maps, 'orman').map((m) => m.id), id).toEqual([id]);
      expect(bossMapsOf([s], maps, id), id).toEqual([]);
    }
    expect(bossMapsOf([{ ...kagitSheet('kagit:malek-ak')!, bossProfili: undefined }], maps, 'orman')).toEqual([]);
  });
});
