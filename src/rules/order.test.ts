/**
 * Görev CEKIRDEK-3: `cmpCode` ile `localeCompare`'in (Türkçe ve İngilizce) çekirdeğin gerçek anahtar kümelerinde aynı sırayı
 * verdiğinin kanıtı. Bir kümede fark çıkarsa o kümeyi sıralayan çağrı `localeCompare`'de kalır (kilit testinde istisna).
 */
import { describe, expect, it } from 'vitest';
import { cmpCode } from './order';
import { RAW_MAPS, maps } from '../map/maps';
import { IZGARALAR } from '../map/izgara/veri';
import monsterData from '../../data/monsters.json';
import yetenekData from '../../data/canavar-yetenekleri.json';

const TR = new Intl.Collator('tr');
const EN = new Intl.Collator('en');
const sign = (n: number) => Math.sign(n);

/** Kümede sırası farklı çıkan ikililer (en çok 5 örnek). */
function farklar(keys: Iterable<string>): string[] {
  const xs = [...new Set(keys)];
  const out: string[] = [];
  for (let i = 0; i < xs.length && out.length < 5; i++) for (let j = i + 1; j < xs.length && out.length < 5; j++) {
    const [a, b] = [xs[i] as string, xs[j] as string];
    const c = sign(cmpCode(a, b));
    if (sign(TR.compare(a, b)) !== c || sign(EN.compare(a, b)) !== c) out.push(`${a} | ${b}`);
  }
  return out;
}

const monsterIds = ((monsterData as unknown as { monsters?: Array<{ id: string }> }).monsters ?? (monsterData as unknown as Array<{ id: string }>)).map((m) => m.id);
const abilityIds = Object.values(yetenekData as unknown as Record<string, { abilities?: Array<{ id: string }> }>).flatMap((v) => (v.abilities ?? []).map((a) => a.id));

/** Savaşçı kimlikleri: `app/setup.ts`, `journeyBattle.ts`, `summons.ts` `newId`, `monsterAbilities.ts`, `forest.ts`, `spells69.ts`, `yeniImza.ts`. */
function combatantIds(): string[] {
  const base = [
    ...Array.from({ length: 12 }, (_, i) => `pc${i + 1}`), ...Array.from({ length: 40 }, (_, i) => `foe${i + 1}`),
    ...Array.from({ length: 8 }, (_, i) => `masum${i + 1}`), 'kabc123def', 'kz9y8x7w',
  ];
  const out = [...base];
  for (const b of ['pc1', 'pc10', 'foe2', 'foe12']) {
    for (let n = 1; n <= 3; n++) out.push(`${b}-cagri${n}`, `${b}-kivrim-${n}`, `${b}-zombie`, `${b}-kalp`);
    for (const a of abilityIds) for (const r of [1, 2, 10]) for (const k of [1, 2]) out.push(`${b}-${a}-${r}-${k}`);
  }
  for (let n = 1; n <= 12; n++) out.push(`takviye-${n}`, `kemik-${n}`);
  for (const m of monsterIds) for (const i of [1, 2, 10]) out.push(`${m}-${i}`);
  return out;
}

describe('CEKIRDEK-3: cmpCode ↔ localeCompare (tr, en) aynı sıra', () => {
  it('savaşçı kimlikleri', () => expect(farklar(combatantIds())).toEqual([]));
  it('harita kimlikleri (v1, güncel katalog)', () => expect(farklar([...RAW_MAPS.map((m) => m.id), ...maps.map((m) => m.id)])).toEqual([]));
  it('ızgara kimlikleri', () => expect(farklar(IZGARALAR.map((v) => v.id))).toEqual([]));
  it('yuva türleri (advancement)', () => expect(farklar(['asi', 'epic', 'style'])).toEqual([]));
  it('hasar türleri (ai/power)', () => expect(farklar(['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'])).toEqual([]));
  it('içerik paket yolları (content/store)', () => {
    const paths = Object.keys(import.meta.glob('../../icerik/ek-*.json'));
    expect(paths.length).toBeGreaterThan(0);
    expect(farklar(paths)).toEqual([]);
  });
  it('tur anahtarı (imza122 zıpkın sırası): fark var, çağrı localeCompare\'de kalır', () => {
    expect(farklar(['1:5', '10:1', '2:0', '3:10:t1'])).not.toEqual([]);
  });
});

describe('CEKIRDEK-3: paket durum belgesi anahtarları', () => {
  const RAW = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  type Ozellik = { ilkeller?: Array<{ tur?: unknown }> };
  const subs = Object.values(RAW).flatMap((t) => (JSON.parse(t) as { subclasses?: Array<{ id: string; class: string; features?: Ozellik[] }> }).subclasses ?? []);
  it('alt sınıf anahtarları (hikâye tablosu) aynı sıra', () => {
    expect(subs.length).toBeGreaterThan(0);
    expect(farklar(subs.map((s) => `${s.class}/${s.id}`))).toEqual([]);
  });
  it('ilkel adları (en sık ilkel tablosu): fark var, çağrı localeCompare\'de kalır', () => {
    expect(farklar(subs.flatMap((s) => (s.features ?? []).flatMap((f) => (f.ilkeller ?? []).map((p) => String(p.tur ?? '?')))))).not.toEqual([]);
  });
});
