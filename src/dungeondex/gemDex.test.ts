/** Görev GEM-DEX: Dungeondex taş ejderha kartında imza bölümü (TR/EN), Omega kazma hızı ve taban değer notu. */
import { beforeAll, describe, expect, it } from 'vitest';
import { buildDex, loadDexExtras, type DexEntry, type DexExtras } from './catalog';
import { setLang } from '../i18n';

let extras: Omit<DexExtras, 'mapNames'>;
beforeAll(async () => { extras = await loadDexExtras(); }, 60_000);
const card = (id: string): DexEntry => buildDex({ ...extras, mapNames: {} }).canavar.find((e) => e.id === id)!;
const sec = (e: DexEntry) => e.sections.find((s) => s.title === 'Taş ejderha imzası' || s.title === 'Gem dragon signature');
const names = (e: DexEntry) => sec(e)?.rows.map((r) => r.name) ?? [];
const txt = (e: DexEntry, n: string) => { const r = sec(e)?.rows.find((x) => x.name === n)?.text; return r && 'ui' in r ? r.ui : ''; };

describe('GEM-DEX', () => {
  it('TR: dört hattın bonus imzası, Frozen Dread, Storm Veil, Swallow, Alphazar dalışı, not', async () => {
    await setLang('tr');
    expect(names(card('omegadrake'))).toEqual(['Toprağa Gömül', 'Swallow', 'Not']);
    expect(names(card('omeglet'))).toEqual(['Toprağa Gömül', 'Not']);
    expect(names(card('sigmawyrm'))[0]).toBe('Kristal Görünmezlik');
    expect(txt(card('sigmawyrm'), 'Kristal Görünmezlik')).toContain('%50');
    expect(names(card('deltyr'))).toEqual(['Yüksel', 'Storm Veil', 'Not']);
    expect(txt(card('deltyr'), 'Storm Veil')).toContain('40 ft');
    expect(names(card('gammawyrm'))).toEqual(['Kuvvet Kalkanı', 'Frozen Dread', 'Not']);
    expect(txt(card('gammawyrm'), 'Frozen Dread')).toContain('60 ft');
    expect(names(card('alphawyrm'))).toEqual(['Alphazar dalışı', 'Not']);
    expect(names(card('alphlet'))).toEqual([]);
    expect(txt(card('omegawyrm'), 'Swallow')).toContain('10d6');
    expect(card('omegawyrm').facts.find(([k]) => k === 'Hız')?.[1]).toContain('kazma 50 ft');
    expect(card('omegyr').facts.find(([k]) => k === 'Hız')?.[1]).not.toContain('kazma');
    expect(txt(card('omegawyrm'), 'Not')).toContain('taban');
  });
  it('EN: aynı satırlar İngilizce', async () => {
    await setLang('en');
    expect(names(card('omegadrake'))).toEqual(['Burrow In', 'Swallow', 'Note']);
    expect(txt(card('alphawyrm'), 'Alphazar dive')).toContain('DC 18 Athletics');
    expect(card('omegadrake').facts.find(([k]) => k === 'Speed')?.[1]).toContain('burrow 40 ft');
    await setLang('tr');
  });
});
