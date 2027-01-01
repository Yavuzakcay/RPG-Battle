/**
 * Görev EMMARE-KAMILE: iki varlığın bitiş ölçümü (seviye 20 `boss-hedef` partisi; satır `data/sim-yeni.json`). Denge ayarı yapmaz.
 *   npx vite-node src/sim/nefsOlcum.ts -- <kimlik> <ilk tohum> <adet> [can]
 * Savaş başına bir JSON satırı: sonuç (`limit`: 30 turda bitmedi; `sonra`: 100 tura uzatınca), tur, Teklif açıldı mı, varlığın son canı.
 * `can`: varlık bu canla başlar (yalnız Teklif evresinin sağlamlık denemesi; kazanma oranı sayılmaz).
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-yeni.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, playBattle, roundLimit, seeded, setGozlemci, setPartyKind, setupBattle } = await import('./balance');
const { execute } = await import('../battle');

declare const process: { argv: string[] };
const [id, ilk, adet, can] = process.argv.slice(2).filter((a) => a !== '--');
const r = (data.satirlar as unknown as Array<{ id: string; senaryo: string; parti: string; seviye: number; normal: Record<string, number> }>).find((x) => x.id === id);
if (!r) throw new Error(`satır yok: ${id}`);
const base = SCENARIOS.find((s) => s.id === r.senaryo)!;
setPartyKind(r.parti);
for (let t = Number(ilk); t < Number(ilk) + Number(adet); t++) {
  let teklif = 0;
  setGozlemci((once, olaylar) => { for (const e of olaylar) if (e.type === 'effect_added' && e.effect.nefs?.ruh && !once.combatants[e.targetId]?.effects?.some((x) => x.nefs?.ruh)) teklif++; });
  const bas = Date.now();
  try {
    const rng = seeded(t);
    let b = setupBattle({ ...base, byLevel: { ...base.byLevel, [r.seviye]: r.normal } }, rng, r.seviye);
    if (can) {
      const x = execute(b, { type: 'adjust_hp', targetId: Object.values(b.combatants).find((c) => c.monsterId === id)!.id, hp: Number(can) }, { playerId: 'gm', isGm: true }, rng);
      if (!x.ok) throw new Error(x.error);
      b = x.state;
    }
    let s = playBattle(b, rng, roundLimit(r.seviye));
    const limit = s.status !== 'finished';
    if (limit) s = playBattle(s, rng, 100);
    const x = Object.values(s.combatants).find((c) => c.monsterId === id)!;
    console.log(JSON.stringify({ id, tohum: t, sonuc: s.status === 'finished' ? s.winner : 'bitmedi', limit, tur: s.round, teklif, can: x.hp, gecen: x.effects?.find((e) => e.nefs)?.nefs?.gecen ?? null, sn: Math.round((Date.now() - bas) / 1000) }));
  } catch (e) { console.log(JSON.stringify({ id, tohum: t, sonuc: 'cokme', hata: String((e as Error).stack).slice(0, 600) })); }
}
