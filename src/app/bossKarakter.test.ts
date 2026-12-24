/**
 * Görev BOSS-KARAKTER-VERI: `data/kagit-dusmanlar.json` boss kâğıtlarının veri doğrulaması (kodda boss adı yok; kayıtlar veriden).
 * - her kâğıt düşman tarafında `combatantFromSheet` ile kurulur, profil geçerli, sınıf seviyeleri toplamı = kâğıt seviyesi;
 * - eşya adları oyunun eşya listesinde, katalog kimlikleri `items-katalog.json`'da, yuva taşları `yuva-kurallari.json`'da;
 *   tetikteki eşya varyantı `esya-gorsel-varyant.json`'da;
 * - yerel `icerik/` varsa (alt sınıflar dış pakette) kâğıt oluşturucu kurallarından sorunsuz geçer (`olusturucu` alanı);
 * - kısa savaş (2 tur, 1 tohum): çökmesiz, replay aynı.
 * Ad taraması (`bossProfil.test.ts` "kodda boss adına koşul yok") kâğıt kayıt kimliklerini de tarar.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import katalog from '../../data/items-katalog.json';
import yuva from '../../data/yuva-kurallari.json';
import varyant from '../../data/esya-gorsel-varyant.json';
import { chooseCommand } from '../battle/ai';
import { combatantFromSheet, currentActorId, replay, sheetFoe } from '../battle';
import { bossProfilHatalari } from '../battle/bossProfil';
import { effectiveAc } from '../battle/divine';
import { damageProfile } from '../battle/common';
import { classData, items } from '../data';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { characterIssues, type SavedCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { classesOf } from '../rules/mcHook';
import { socketedStones } from '../rules/sockets';
import { activeItemNames, bareScores, finalScores, type CharacterSheet } from '../rules/stats';
import { findSubclass } from '../rules/subclasses';
import { partyAt } from '../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { createMapBattle, planParticipants } from './setup';

interface Kayit { sheet: CharacterSheet; cr?: string; olusturucu?: Pick<SavedCharacter, 'method' | 'rolled' | 'classSkills' | 'otherSkills' | 'featSkills'> }
const KAYITLAR = Object.entries((registry as unknown as { kagitlar: Record<string, Kayit> }).kagitlar);
const BOSSLAR = KAYITLAR.filter(([, k]) => k.sheet.bossProfili);
const KATALOG = new Map((katalog as unknown as { esyalar: Array<{ id: string; name: string }> }).esyalar.map((e) => [e.name, e.id]));
const TASLAR = (yuva as unknown as { taslar: Record<string, unknown> }).taslar;
const VARYANT = (varyant as unknown as { esyalar: Record<string, { varyantlar: Record<string, string> }> }).esyalar;

describe('boss kâğıtları: veri', () => {
  it('kayıt defterinde en az üç 20. seviye boss kâğıdı var', () => {
    expect(BOSSLAR.filter(([, k]) => k.sheet.level === 20).length).toBeGreaterThanOrEqual(3);
  });

  for (const [id, k] of BOSSLAR) {
    it(`${id}: düşman tarafında kurulur; profil geçerli; sınıf seviyeleri toplamı kâğıt seviyesi`, () => {
      expect(bossProfilHatalari(k.sheet.bossProfili!, id)).toEqual([]);
      const cls = classesOf(k.sheet);
      expect(cls.reduce((n, c) => n + c.level, 0)).toBe(k.sheet.level);
      expect(cls[0]!.classId).toBe(k.sheet.classId);
      const c = combatantFromSheet(k.sheet, { id: 'b', ownerId: '', side: 'enemies' });
      expect(sheetFoe(c)).toBe(true);
      expect(c.bossProfil).toBeDefined();
      expect(c.maxHp).toBeGreaterThan(0);
      // Canavar tabanlı kâğıtta Legendary Resistance tabandan da gelir (MAHSER-YOL-A).
      const taban = k.sheet.bossProfili!.canavarTabani?.kimlik;
      if (taban) expect(c.tabanId).toBe(taban);
      else expect(c.resources.legendaryResistance).toBe(k.sheet.bossProfili!.lr ?? undefined);
    });

    it(`${id}: eşyalar ve yuva taşları veride; tetik varyantı var`, () => {
      for (const n of k.sheet.itemNames) {
        expect(items.some((i) => i.name === n), `eşya: ${n}`).toBe(true);
        // HARIS-ESYA (kullanıcı kararı): boss SRD sihirli eşyası da takar (Helm of Teleportation, Luckstone).
        expect(KATALOG.has(n) || !!items.find((i) => i.name === n)?.srd?.startsWith('magic-items:'), `katalog ya da SRD: ${n}`).toBe(true);
      }
      for (const [host, stones] of Object.entries(k.sheet.yuvalar ?? {})) {
        expect([...KATALOG.values()], `konak: ${host}`).toContain(host);
        for (const s of stones) expect(TASLAR[s], `taş: ${s}`).toBeDefined();
        // Bütün taşlar geçerli yuvada (fazla ya da yanlış kademe düşmedi).
        expect(socketedStones(k.sheet).find((x) => x.host.key === host)?.stones).toEqual(stones);
      }
      for (const t of k.sheet.bossProfili!.tetikler ?? []) {
        const v = t.etki.esyaVaryant;
        if (v) expect(VARYANT[v.esya]?.varyantlar[v.varyant], `${v.esya}/${v.varyant}`).toBeDefined();
      }
    });
  }

  it('MORA-CUBBE-VE-DENGE: kâğıtların şartlı eşyaları şartı karşılar (etkin); cübbeli zihin atlayan DEX 14, AC 16 (12 + 2 + 2), WIS 16', () => {
    for (const [id, k] of BOSSLAR) {
      const gated = k.sheet.itemNames.filter((n) => items.find((i) => i.name === n)?.requires);
      for (const n of gated) expect(activeItemNames(k.sheet), `${id}: ${n}`).toContain(n);
    }
    // Zihin atlayan ve kaçınması cübbeye bağlı kâğıt veriden (kodda/testte ad yok).
    const [id, k] = BOSSLAR.find(([, x]) => x.sheet.bossProfili?.zihinAtlama?.bos?.kacinma?.esya)!;
    const robe = items.find((i) => i.id === k.sheet.bossProfili!.zihinAtlama!.bos!.kacinma!.esya)!;
    expect(robe.effects).toMatchObject({ unarmoredBase: 12, acBonus: 2 });
    expect(robe.requires).toEqual({ ability: 'wis', min: 16 });
    const sc = finalScores(k.sheet);
    expect(sc.dex, id).toBe(14);
    // Giyme şartı çıplak puana bakar (eşya artışı hariç): WIS 14 + 12. seviye ASI +2 = 16.
    expect(bareScores(k.sheet).wis, id).toBe(16);
    expect(activeItemNames(k.sheet), id).toContain(robe.name);
    expect(combatantFromSheet(k.sheet, { id: 'b', ownerId: '', side: 'enemies' }).ac, id).toBe(16);
    // Oluşturucu kaydındaki zar dizisi puanlarla aynı küme.
    const roll = (KAYITLAR.find(([x]) => x === id)![1].olusturucu?.rolled ?? []).slice().sort((a, b) => a - b);
    expect(roll).toEqual(Object.values(k.sheet.baseScores).slice().sort((a, b) => a - b));
  });

  it('yuvalı kâğıtta taşların bağışıklıkları ve kademe AC eki savaşta işler', () => {
    for (const [id, k] of BOSSLAR.filter(([, x]) => Object.keys(x.sheet.yuvalar ?? {}).length)) {
      const session = createMapBattle(planParticipants({ party: [], enemies: [], sheetEnemies: [{ id: 'b', sheet: k.sheet }], mapId: 'col', variantId: 'gunduz' }),
        { mapId: 'col', variantId: 'gunduz' }, seededRng(1));
      const c = Object.values(session.state.combatants).find(sheetFoe)!;
      const turler = Object.values(k.sheet.yuvalar!).flat().map((s) => (TASLAR[s] as { tur: string }).tur);
      const prof = damageProfile(c);
      for (const t of turler) expect(prof.immunities, `${id}: ${t}`).toContain(t);
      expect(effectiveAc(session.state, c), id).toBeGreaterThan(c.ac);
    }
  });
});

/** Yerel `icerik/` (alt sınıf paketleri; depoya girmez): yoksa oluşturucu denetimi atlanır. */
const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const HAS = Object.keys(FILES).length === 12;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

describe.skipIf(!HAS)('boss kâğıtları: oluşturucu kuralları (yerel icerik/)', () => {
  const saved = [...classData.subclasses];
  beforeAll(async () => {
    classData.subclasses = saved.filter((s) => s.ev);
    const store = mem();
    await loadLocalFolder(store, FILES);
    applyStoredContent(store);
  });
  afterAll(() => { classData.subclasses = saved; });

  for (const [id, k] of BOSSLAR) {
    it(`${id}: alt sınıflar pakette; kâğıt sorunsuz`, () => {
      for (const c of classesOf(k.sheet)) if (c.subclassId) expect(findSubclass(c.classId, c.subclassId), `${c.classId}/${c.subclassId}`).toBeDefined();
      expect(k.olusturucu, 'olusturucu alanı').toBeDefined();
      const saved: SavedCharacter = { id, ...k.olusturucu!, sheet: k.sheet };
      expect(characterIssues(saved).map((i) => `[${i.step}] ${i.text}`)).toEqual([]);
    });
  }
});

function play(session: Session, seed: number, maxRounds: number): Session {
  const rng = seededRng(seed);
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let guard = 0; guard < 1500 && s.state.status === 'active' && s.state.round <= maxRounds; guard++) {
    const actorId = currentActorId(s.state);
    for (let step = 0; step < 12; step++) {
      const next = dispatch(s, chooseCommand(s.state), rng);
      if (next.error) break;
      s = next;
      if (currentActorId(s.state) !== actorId || s.state.status !== 'active') break;
    }
    if (s.state.status === 'active' && currentActorId(s.state) === actorId) {
      const next = dispatch(s, { type: 'end_turn', actorId }, rng);
      if (next.error) break;
      s = next;
    }
  }
  return s;
}

describe('boss kâğıtları: kısa savaş', () => {
  const heroes = partyAt(20, 'standart');
  for (const [id, k] of BOSSLAR) {
    it(`${id}: 20. seviye partiye karşı 2 tur çökmesiz, replay aynı`, () => {
      const session = createMapBattle(planParticipants({ party: heroes.map((sheet, i) => ({ id: `k${i + 1}`, sheet })), enemies: [],
        sheetEnemies: [{ id: 'b', sheet: k.sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seededRng(7));
      const end = play(session, 7, 2);
      expect(end.state.round, id).toBeGreaterThan(0);
      expect(JSON.stringify(replay(end.events))).toBe(JSON.stringify(end.state));
    }, 600_000);
  }
});
