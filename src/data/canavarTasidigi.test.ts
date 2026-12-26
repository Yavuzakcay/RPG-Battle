/** Görev CANAVAR-ESYA PR 2: `data/canavar-esya.json`: kimlikler var, canavar başına 1–3 eşya, nadirlik merdiveni aşılmıyor. */
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import tablo from '../../data/canavar-esya.json';
import { armor, items, katalogMonsters, monsters, weapons } from './index';
import { crNumber } from './monsterEnv';
import { ITEM_TIERS, itemTier } from '../rules/itemCategory';

const T = Object.entries(tablo.canavarlar as Record<string, string[]>);
/** Büyüsüz silah ve zırh `items`'ta değil; ikisi de sıradan. */
const sade = new Set([...weapons.map((w) => w.id), ...(armor as Array<{ srd?: string }>).flatMap((a) => (a.srd ? [a.srd.split(':')[1]!] : []))]);
const kademe = (id: string): number => { const x = items.find((i) => i.id === id); return x ? ITEM_TIERS.indexOf(itemTier(x)) : sade.has(id) ? 0 : -1; };
const enCok = (cr: number): number => (cr <= 0.5 ? 0 : cr <= 4 ? 1 : cr <= 10 ? 2 : cr <= 16 ? 3 : 4);

it('her canavar ve eşya kimliği var; en çok 3 eşya, yinelenmez; ikonu var', () => {
  const canavar = new Set([...monsters, ...katalogMonsters].map((m) => m.id));
  for (const [id, l] of T) {
    expect(canavar.has(id), id).toBe(true);
    expect(l.length, id).toBeGreaterThan(0);
    expect(l.length, id).toBeLessThanOrEqual(3);
    expect(new Set(l).size, id).toBe(l.length);
    for (const e of l) { expect(kademe(e), `${id}: ${e}`).toBeGreaterThanOrEqual(0); expect(existsSync(`public/esya/kucuk/${e}.webp`), e).toBe(true); }
  }
});

it('nadirlik merdiveni: üstüne çıkılmaz, en çok bir basamak altı', () => {
  for (const [id, l] of T) {
    const ust = enCok(crNumber([...monsters, ...katalogMonsters].find((m) => m.id === id)!.cr));
    for (const e of l) { expect(kademe(e), `${id}: ${e}`).toBeLessThanOrEqual(ust); expect(kademe(e), `${id}: ${e}`).toBeGreaterThanOrEqual(Math.max(0, ust - 1)); }
  }
});
