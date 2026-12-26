/** Görev MENU-HASAR-HAK PR 2: ⓘ kartı. Metin var olan açıklamadan ve iki dilde, sayılar menüdekiyle aynı ölçümden, bedel ve kurtarma motordan. */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { createMapBattle } from '../../app/setup';
import type { BattleState, Combatant } from '../../battle';
import { combatantFromMonster, combatantFromSheet } from '../../battle/create';
import { getMonster, items, loadEnMonsterDescriptions, loadMonsterDescriptions, spells, weapons, type Spell } from '../../data';
import { ensureLang, setLang, t } from '../../i18n';
import { subclassDefs } from '../../rules/subclasses';
import type { CharacterSheet } from '../../rules/stats';
import { partyAt } from '../../sim/balance';
import type { MenuItem } from '../actionMenu';
import { buyuOzeti } from '../menuOzet';
import { sayiMetinleri } from '../menuOzetMetin';
import { dispatch } from '../session';
import { buyuAciklamasi, esyaAciklamasi, loadSrdSiniflar, ogeAciklamasi, silahAciklamasi, yukariMetni } from './aciklama';
import { kartOf, type Kart } from './kart';

const SINIFLAR = ['fighter', 'wizard', 'cleric', 'rogue', 'ranger', 'barbarian', 'paladin', 'monk', 'sorcerer', 'warlock', 'bard', 'druid'];
function savas(k: string, lv: number, ek: Partial<CharacterSheet> = {}, c: Partial<Combatant> = {}): { st: BattleState; a: Combatant } {
  const a = combatantFromSheet({ ...partyAt(lv, `k18-${k}`).find((x) => x.classId === k)!, ...ek }, { id: 'a', ownerId: 'p1' });
  const f = { ...combatantFromMonster(getMonster('ogre'), { id: 'ogre' }), maxHp: 9000, hp: 9000 };
  const s = dispatch(createMapBattle([{ ...a, initiativeBonus: 99 }, f], { mapId: 'orman', variantId: 'orman' } as never, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  const st = { ...s.state, combatants: { ...s.state.combatants, a: { ...s.state.combatants.a!, ...c } } };
  return { st, a: st.combatants.a! };
}
const buyu = (ad: string): Spell => spells.find((x) => x.name === ad)!;
const oge = (key: string, ek: Partial<MenuItem> = {}): MenuItem => ({ key, label: key, act: () => {}, ...ek });
const deger = (k: Kart | null, etiket: string): string[] => k?.satirlar.find((x) => x.etiket === etiket)?.deger ?? [];
const L = () => t().dex.pro.l as Record<string, string>;
const K = () => t().battle.menuKart;

afterEach(async () => { await setLang('tr'); });

describe('açıklama metni', () => {
  it.each(['tr', 'en'] as const)('%s: her büyünün, eşyanın ve silahın açıklaması var; ham kesik metin yok', async (dil) => {
    await setLang(dil); await ensureLang();
    expect(spells.filter((x) => !buyuAciklamasi(x).length).map((x) => x.id)).toEqual([]);
    expect(spells.filter((x) => x.level > 0 && x.mechanics.upcast?.applied && !yukariMetni(x)).map((x) => x.id)).toEqual([]);
    expect(items.filter((x) => !esyaAciklamasi(x.id).length).map((x) => x.id)).toEqual([]);
    // SRD metni büyü listesiyle biten yüzük: noktasız ama tam.
    expect(items.filter((x) => x.id !== 'ring-of-animal-influence' && esyaAciklamasi(x.id).some((m) => !/[.!?)…:]$/.test(m))).map((x) => x.id)).toEqual([]);
    expect(weapons.filter((w) => !w.gizli && !silahAciklamasi({ weaponId: w.id } as never).length).map((w) => w.id)).toEqual([]);
  });
  it.each(SINIFLAR)('%s: bütün alt sınıflarda her gücün açıklaması var (iki dilde)', async (k) => {
    await loadSrdSiniflar();
    const eksik: string[] = [];
    let n = 0;
    for (const sc of subclassDefs(k)) {
      const { st, a } = savas(k, 20, { subclassId: sc.id, ...(sc.cinsiyet ? { gender: sc.cinsiyet } : {}) } as Partial<CharacterSheet>);
      for (const dil of ['tr', 'en'] as const) {
        await setLang(dil); await ensureLang();
        for (const key of [...(a.features ?? []).map((f) => f.key), ...(a.focusActions ?? []).map((f) => f.id)]) { n++; if (!ogeAciklamasi(st, a, key).length) eksik.push(`${dil} ${key}`); }
      }
    }
    expect(eksik).toEqual([]);
    if (['paladin', 'monk', 'cleric', 'druid'].includes(k)) expect(n).toBeGreaterThan(0);
  });
  it('savaş ekranının Özel ve Eşya menüsündeki her sabit satırın açıklaması var (iki dilde)', async () => {
    const kaynak = readFileSync('src/MapBattle.tsx', 'utf8') + readFileSync('src/ui/contextActions.ts', 'utf8');
    // Menü öğesi: anahtarın hemen ardında etiket. Güç anahtarlı satırlar (`${f.key}…`, `mab-`) yukarıdaki sınamada.
    const keys = [...kaynak.matchAll(/key: ([`'])([^`']*)\1, label:/g)].map((m) => m[2]!).filter((k) => !/^(\$|mab-|vert-|b\$|m\$)|^(back|more)$/.test(k))
      .flatMap((k) => (k.startsWith('steed-') ? ['steed-fell-glare', 'steed-fey-step', 'steed-healing-touch'] : k.startsWith('mount${') ? ['mountDash', 'mountDisengage', 'mountDodge'] : [k.replace(/\$\{.*$/, 'x')]));
    expect(keys.length).toBeGreaterThan(50);
    const { st, a } = savas('fighter', 7);
    for (const dil of ['tr', 'en'] as const) { await setLang(dil); await ensureLang(); expect(keys.filter((k) => !k.startsWith('item-') && !ogeAciklamasi(st, a, k).length), dil).toEqual([]); }
  });
  it('İngilizcesi olmayan metinde bugünkü not', async () => {
    await setLang('en'); await ensureLang();
    expect(silahAciklamasi({ weaponId: 'greataxe' } as never)).toEqual([t().common.descTrOnly]);
  });
});

describe('sayılar menüyle aynı, bedel ve kurtarma motordan', () => {
  it('Fireball: hasar, tutan kurtarmada yarı, alan, süre, slot, 4. seviye slot', () => {
    const { st, a } = savas('wizard', 7);
    const k = kartOf(st, a, { tur: 'buyu', spell: buyu('Fireball') });
    expect(deger(k, L().damage!)).toEqual([sayiMetinleri(buyuOzeti(st, 'a', buyu('Fireball'))!).join(' · ')]);
    expect(deger(k, L().save!)).toEqual(['DEX DC 15', K().yari]);
    expect(deger(k, K().bedel)).toEqual(['Eylem']);
    expect(deger(k, 'Süre')).toEqual(['Anında']);
    expect(deger(k, K().hak)).toEqual(['3. seviye 3/3 · uzun dinlenmede dolar']);
    expect(deger(k, K().yukari)[1]).toBe('4. seviye: 9d6 ateş · ort. 31,5');
    expect(deger(k, K().kons)).toEqual([]);
  });
  it('kurtarma tutunca: Hold Person etkilenmez, Ice Knife yalnız soğuk hasarı kaybeder, süren etkide Concentration yazar', () => {
    const s0 = savas('wizard', 7), a = { ...s0.a, spellNames: [...s0.a.spellNames, 'Ice Knife', 'Hold Person'] };
    const st = { ...s0.st, combatants: { ...s0.st.combatants, a } };
    const hold = kartOf(st, a, { tur: 'buyu', spell: buyu('Hold Person') });
    expect(deger(hold, L().save!)[1]).toBe(K().etkilenmez);
    expect(deger(hold, L().conditions!)).toEqual(['Paralyzed']);
    expect(deger(hold, K().kons)).toHaveLength(1);
    expect(deger(kartOf(st, a, { tur: 'buyu', spell: buyu('Ice Knife') }), L().save!)[1]).toBe(K().ekYok);
  });
  it('kurtarma tutunca (METIN-SON): kurtarmalı her büyüde sonuç yazar; altı özel büyü iki dilde', async () => {
    const s0 = savas('wizard', 17), adlar = spells.filter((x) => x.level > 0).map((x) => x.name);
    const a = { ...s0.a, spellNames: adlar, spellSlots: s0.a.spellSlots.map((n) => Math.max(n, 1)) };
    const st = { ...s0.st, combatants: { ...s0.st.combatants, a } };
    const sonuc = (ad: string) => deger(kartOf(st, a, { tur: 'buyu', spell: buyu(ad) }), L().save!)[1];
    const OZEL: Array<[string, string, string]> = [
      ['Heat Metal', 'kurtarma tutarsa yalnız hasarı alır', 'takes only the damage on a successful save'],
      ['Ray of Enfeeblement', 'kurtarma tutarsa yalnız sonraki saldırısı dezavantajlı olur (senin sonraki turunun başına dek)', 'on a successful save, only its next attack has Disadvantage (until the start of your next turn)'],
      ['Gust of Wind', 'kurtarma tutarsa itilmez', 'not pushed on a successful save'],
      ['Eyebite', 'kurtarma tutarsa etkilenmez', 'no effect on a successful save'],
      ['Flesh to Stone', 'kurtarma tutarsa yalnız hızı 0 olur (senin sonraki turunun başına dek)', 'on a successful save, only its Speed is 0 (until the start of your next turn)'],
      ['Irresistible Dance', 'kurtarma tutarsa yalnız hızı 0 olur (kendi sonraki turunun sonuna dek)', 'on a successful save, only its Speed is 0 (until the end of its next turn)'],
    ];
    expect(OZEL.map(([ad]) => sonuc(ad))).toEqual(OZEL.map((x) => x[1]));
    // Kurtarma satırı olup sonucu yazmayan büyü kalmadı.
    const eksik = spells.filter((x) => { const d = deger(kartOf(st, a, { tur: 'buyu', spell: x }), L().save!); return d.length === 1; }).map((x) => x.name);
    expect(eksik).toEqual([]);
    await setLang('en'); await ensureLang();
    expect(OZEL.map(([ad]) => sonuc(ad))).toEqual(OZEL.map((x) => x[2]));
  });
  it('bitmiş güçte de açılır: neden, 0/2 ve ne zaman dolduğu', () => {
    const { st, a } = savas('paladin', 7);
    const f = a.features!.find((x) => x.key === 'paladin:channel-divinity')!;
    const k = kartOf(st, a, { tur: 'oge', item: oge(f.key, { reason: 'Hak kalmadı', bitti: true, hak: '0/2', dolum: 'kısa dinlenme +1, uzun hepsi' }), neden: 'Hak kalmadı' });
    expect(k?.neden).toBe('Hak kalmadı');
    expect(deger(k, K().hak)).toEqual(['0/2', 'kısa dinlenme +1, uzun hepsi']);
    expect(deger(k, K().bedel)).toEqual(['Bonus eylem']);
  });
  it('silah: isabet, hasar, koşullu ek, özellik ve ustalık metni', () => {
    const { st, a } = savas('barbarian', 7);
    const k = kartOf(st, a, { tur: 'silah', sira: a.weaponOptions.findIndex((o) => o.weaponId === 'greataxe') });
    expect(k?.baslik).toBe('Greataxe');
    expect(deger(k, K().ek)).toEqual(['+2 koşullu (Rage)']);
    expect(deger(k, L().props!)).toHaveLength(2);
    expect(deger(k, L().mastery!)[0]).toContain('ikinci bir yaratığa');
    expect(a.weaponOptions.filter((o) => !silahAciklamasi(o).length).map((o) => o.weaponId)).toEqual([]);
  });
  it('canavarın alan saldırısı ve Dragonborn nefesi: DC, yarı hasar, alan, şarj/hak, açıklama', async () => {
    await Promise.all([loadMonsterDescriptions(), loadEnMonsterDescriptions()]);
    const { st, a } = savas('fighter', 7, { raceId: 'dragonborn' } as Partial<CharacterSheet>);
    const d = { ...combatantFromMonster(getMonster('adult-red-dragon'), { id: 'a' }), side: 'enemies', pos: a.pos } as Combatant;
    const st2 = { ...st, combatants: { ...st.combatants, a: d, ogre: { ...st.combatants.ogre!, side: 'party' as const } } };
    const index = d.attacks.findIndex((x) => x.recharge);
    for (const dil of ['tr', 'en'] as const) {
      await setLang(dil); await ensureLang();
      const k = kartOf(st2, d, { tur: 'alan', act: { kind: 'monster', index }, ad: 'x', neden: 'y' });
      expect(k?.metin).toHaveLength(1);
      expect(deger(k, L().save!)).toEqual([expect.stringMatching(/^DEX DC \d+$/), K().yari]);
      expect(deger(k, K().hak)).toEqual([K().sarj(5)]);
      expect(k?.neden).toBe('y');
    }
    await setLang('tr');
    const n = kartOf(st, a, { tur: 'alan', act: { kind: 'breath', shape: 'cone' }, ad: 'Nefes' });
    expect(n?.metin.length).toBe(1);
    expect(deger(n, L().save!)[1]).toBe(K().yari);
    expect(deger(n, K().hak)).toHaveLength(1);
  });
  it('kart hiçbir şeyi değiştirmez', () => {
    const { st, a } = savas('cleric', 7);
    const once = JSON.stringify(st);
    for (const ad of a.spellNames) kartOf(st, a, { tur: 'buyu', spell: buyu(ad) });
    for (const f of a.features ?? []) kartOf(st, a, { tur: 'oge', item: oge(f.key) });
    expect(JSON.stringify(st)).toBe(once);
  });
});
