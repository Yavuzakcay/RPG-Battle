/**
 * Görev ODA-8a (ODA-TASARIM §11.1): Game Master'ın masa özeti. Odadaki oyuncu karakterlerinin tek tabloda HP, AC, büyü
 * yuvaları, kaynaklar, durumlar, Exhaustion, konsantrasyon, sarf ve eşya özeti. Saf: React, DOM, i18n yok; motoru yalnız
 * okur, hiçbir durum değiştirmez (savaş, olay, kayıt aynı). Kaynak: savaş yokken ODA-6a kopyası (`SavedCharacter` +
 * `CharacterStatus`, karakter ekranının türetmesiyle), savaş sürerken karakterin savaşçısı (`ownerId` = karakter kimliği,
 * `applyBattleResult` ile aynı eşleme).
 */
import { kusanilanlar } from '../../rules/kusanma';
import type { SavedCharacter } from '../../rules/builder';
import type { CharacterSheet } from '../../rules/stats';
import { deriveStats } from '../../rules/stats';
import { currentStatus } from '../../rules/characterRest';
import { effectiveAc } from '../../battle/divine';
import { items } from '../../data';
import type { BattleState, Combatant } from '../../battle/types';

export interface OzetSayac { id: string; kalan: number; enCok: number }
export interface OzetYuva { seviye: number; kalan: number; enCok: number }
export type OzetYasam = 'ayakta' | 'olumde' | 'stabil' | 'baygin' | 'olu';

export interface OzetSatiri {
  karakterId: string;
  ad: string;
  /** Kâğıt (arayüz sınıf/seviye etiketini buradan yazar). */
  sheet: CharacterSheet;
  sahip: { istemciId: string; ad: string; bagli: boolean } | null;
  /** Değerler savaştaki savaşçıdan mı. */
  savasta: boolean;
  yasam: OzetYasam;
  hp: number;
  hpMax: number;
  tempHp: number;
  ac: number;
  yuvalar: OzetYuva[];
  /** Çoklu sınıfın ayrı Pact Magic havuzu; savaşta savaşçının havuzu. */
  pact: OzetYuva | null;
  kaynaklar: OzetSayac[];
  /** Durum kimlikleri (savaş dışında boş). */
  durumlar: string[];
  exhaustion: number;
  /** Sürdürülen konsantrasyon büyüsü. */
  konsantrasyon: string | null;
  sakatlik: number;
  olumSave: { basari: number; basarisiz: number } | null;
  /** Sarf eşyası kimliği → adet. */
  sarf: OzetSayac[];
  esya: { zirh: string; kalkan: boolean; silahlar: string[]; esyalar: string[] };
}

export interface OzetUye { istemciId: string; ad: string; bagli: boolean; kopyalar: readonly SavedCharacter[] }

/** Süren savaştaki savaşçısı (yoksa null; kurulumda ve bitmiş savaşta kopya geçerli): parti tarafında, sivil değil, sahibi bu karakter. */
export function karakterSavascisi(state: BattleState | null | undefined, karakterId: string): Combatant | null {
  if (!state || state.status !== 'active') return null;
  return Object.values(state.combatants).find((c) => c.side === 'party' && !c.civilian && !c.yoldas && c.ownerId === karakterId) ?? null;
}

const yuvaListesi = (kalan: readonly number[], enCok: readonly number[]): OzetYuva[] =>
  enCok.map((m, i) => ({ seviye: i + 1, kalan: Math.max(0, kalan[i] ?? 0), enCok: Math.max(m, kalan[i] ?? 0) }))
    .filter((y) => y.enCok > 0);

const sarfOf = (sheet: CharacterSheet): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const n of sheet.itemNames ?? []) {
    const it = items.find((i) => i.name === n);
    if (it?.use) out[it.id] = (out[it.id] ?? 0) + 1;
  }
  return out;
};

const sayacListesi = (kalan: Readonly<Record<string, number>>, enCok: Readonly<Record<string, number>>): OzetSayac[] =>
  Object.entries(enCok).filter(([, m]) => m > 0).map(([id, m]) => ({ id, kalan: Math.max(0, kalan[id] ?? 0), enCok: m }));

const yasamOf = (c: Combatant): OzetYasam =>
  c.life === 'dead' ? 'olu' : c.knockedOut ? 'baygin' : c.life === 'dying' ? 'olumde' : c.life === 'stable' ? 'stabil' : 'ayakta';

/** Tek karakterin satırı. */
export function ozetSatiri(ch: SavedCharacter, sahip: OzetSatiri['sahip'], state?: BattleState | null): OzetSatiri {
  const sheet = ch.sheet;
  const d = deriveStats(sheet);
  const st = currentStatus(sheet, ch.status);
  // Görev KUSANMA: giyilen büyülü zırh ve silah kendi adıyla.
  const k = kusanilanlar(sheet);
  const esya = { zirh: k.armor, kalkan: k.shield, silahlar: k.weapons, esyalar: k.items };
  const resMax = st.resourceMax ?? st.resources;
  const slotMax = st.slotMax ?? d.spellSlots;
  const c = karakterSavascisi(state, ch.id);
  if (c && state) {
    const sarfMax = { ...sarfOf(sheet), ...Object.fromEntries(Object.entries(c.consumables ?? {}).map(([id, n]) => [id, Math.max(n, sarfOf(sheet)[id] ?? 0)])) };
    return {
      karakterId: ch.id, ad: sheet.name, sheet, sahip, savasta: true, yasam: yasamOf(c),
      hp: Math.max(0, c.hp), hpMax: c.maxHp, tempHp: c.tempHp ?? 0, ac: effectiveAc(state, c),
      yuvalar: yuvaListesi(c.spellSlots, slotMax),
      pact: c.pactSlots ? { seviye: c.pactSlots.level, kalan: c.pactSlots.left, enCok: c.pactSlots.max } : null,
      kaynaklar: sayacListesi(c.resources, resMax),
      durumlar: [...c.conditions], exhaustion: c.exhaustion ?? 0, konsantrasyon: c.concentration?.spell ?? null,
      sakatlik: st.sakatliklar?.length ?? 0,
      olumSave: c.life === 'dying' ? { basari: c.deathSaves.successes, basarisiz: c.deathSaves.failures } : null,
      sarf: sayacListesi(c.consumables ?? {}, sarfMax), esya,
    };
  }
  return {
    karakterId: ch.id, ad: sheet.name, sheet, sahip, savasta: false, yasam: st.dead ? 'olu' : st.hp <= 0 ? 'baygin' : 'ayakta',
    hp: st.hp, hpMax: st.hpMax ?? d.maxHp, tempHp: 0, ac: d.ac,
    yuvalar: yuvaListesi(st.slots, slotMax),
    pact: d.pactSlots ? { seviye: d.pactSlots.level, kalan: st.pactSlots ?? d.pactSlots.count, enCok: d.pactSlots.count } : null,
    kaynaklar: sayacListesi(st.resources, resMax),
    durumlar: [], exhaustion: st.exhaustion ?? 0, konsantrasyon: null, sakatlik: st.sakatliklar?.length ?? 0, olumSave: null,
    sarf: sayacListesi(sarfOf(sheet), sarfOf(sheet)), esya,
  };
}

/** Bütün üyelerin kopyaları; sıra üye sırası, sonra kopya sırası. Okunamayan kâğıt (eksik içerik) atlanır. */
export function masaOzeti(uyeler: readonly OzetUye[], state?: BattleState | null): OzetSatiri[] {
  const out: OzetSatiri[] = [];
  for (const u of uyeler) {
    for (const k of u.kopyalar) {
      try { out.push(ozetSatiri(k, { istemciId: u.istemciId, ad: u.ad, bagli: u.bagli }, state)); } catch { /* kâğıt türetilemedi */ }
    }
  }
  return out;
}

/** Dikkat isteyen satır (arayüzde vurgu): ölüm save'i, yarı canın altı, Exhaustion ya da durum. */
export const ozetDikkat = (r: OzetSatiri): boolean =>
  r.yasam !== 'ayakta' || r.hp * 2 < r.hpMax || r.exhaustion > 0 || r.durumlar.length > 0;
