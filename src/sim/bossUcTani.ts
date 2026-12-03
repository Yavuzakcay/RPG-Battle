/**
 * Görev DENGE-DEVAM 3 (yalnız simülasyon, oyuna girmez): bir `data/sim-boss.json` satırının uç tanısı. Hazırlıklı kol (partiye bossun
 * elementine direnç), Normal liste, verilen parti; N tohum.
 *   - Bossun tur başına partiye verdiği gerçek hasar (partinin can + geçici can kaybı; bossun komutu ya da bossun olayı olan grupta),
 *     kaynağa göre (saldırı adı, alan/nefes, efsanevi eylem, yetenek) ve savaş başına kullanım sayısı.
 *   - Hiç kullanılmayan efsanevi eylemler ve yetenekler; kaydın `unsupported` satırları ve uygulanmayan ekleri ("planlı").
 *   - Bitiş: kazanan, tur, ölen/düşen parti üyesi, bossun kalan canı; ilk tohumun tur tur kısa dökümü.
 *   npx vite-node src/sim/bossUcTani.ts -- 25 --boss alphawyrm --parti k18-fighter [--dokum]
 */
import { loadTrExtra } from '../i18n';
import { getMonster, loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-boss.json';
import efsanevi from '../../data/efsanevi.json';
import yetenek from '../../data/canavar-yetenekleri.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, roundLimit, seeded, setupBattle, setPartyKind, setPartyResist } = await import('./balance');
const { execute } = await import('../battle');
const { currentActorId } = await import('../battle/common');
const { chooseCommand } = await import('../battle/ai');
const { contextFor } = await import('../ui/session');
const { describeEvent } = await import('../ui/log');
type BattleState = import('../battle').BattleState;
type BattleEvent = import('../battle').BattleEvent;

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 25);
const party = opt('--parti') ?? 'k18-fighter';
const bossId = opt('--boss') ?? 'alphawyrm';
const dokum = args.includes('--dokum');
type Row = { id: string; ad: string; senaryo: string; seviye: number; normal: Record<string, number>; element?: string };
const row = (data.bosslar as unknown as Row[]).find((b) => b.id === bossId);
if (!row) throw new Error(`boss yok: ${bossId}`);
const level = Number(opt('--seviye') ?? row.seviye);
const base = SCENARIOS.find((s) => s.id === row.senaryo)!;
const sc = { ...base, byLevel: { ...base.byLevel, [level]: row.normal } };
setPartyKind(party as never);
setPartyResist(row.element ? [row.element] : null);

const mon = getMonster(bossId)!;
const efs = (efsanevi as unknown as { monsters: Record<string, { actions: Array<{ id: string; en?: string; tr?: string }> }> }).monsters[bossId];
const yet = (yetenek as unknown as Record<string, { abilities?: Array<{ id: string; en?: string; tr?: string }> }>)[bossId];

const perRound = new Map<number, { dmg: number; n: number }>();
const bySource = new Map<string, { dmg: number; uses: number }>();
let wins = 0, roundsSum = 0, pcDead = 0, pcDown = 0, bossHpLeft = 0, losses = 0, bossDmgTaken = 0;
const dump: string[] = [];
const partyHp = (s: BattleState) => Object.fromEntries(Object.values(s.combatants).filter((c) => c.side === 'party' && !c.summon).map((c) => [c.id, Math.max(0, c.hp) + (c.tempHp ?? 0)]));

for (let i = 0; i < runs; i++) {
  const rng = seeded(1 + i);
  let state: BattleState = setupBattle(sc, rng, level);
  const B = Object.values(state.combatants).find((c) => c.monsterId === bossId);
  if (!B) throw new Error('boss savaşta yok');
  const bossMax = B.maxHp;
  const roundDmg = new Map<number, number>();
  const log = (s: string) => { if (dokum && i === 0) dump.push(s); };
  const onBatch = (events: BattleEvent[], before: BattleState, after: BattleState, byBoss: boolean) => {
    const mine = events.filter((e) => 'actorId' in e && e.actorId === B.id);
    if (!byBoss && !mine.length) return;
    const h0 = partyHp(before), h1 = partyHp(after);
    const dmg = Object.keys(h0).reduce((n, k) => n + Math.max(0, (h0[k] ?? 0) - (h1[k] ?? 0)), 0);
    roundDmg.set(before.round, (roundDmg.get(before.round) ?? 0) + dmg);
    let attackDmg = 0;
    const labels: string[] = [];
    for (const e of mine) {
      if (e.type === 'attack_resolved') {
        const s = bySource.get(`saldırı: ${e.label}`) ?? { dmg: 0, uses: 0 };
        s.uses++; s.dmg += e.appliedDamage; attackDmg += e.appliedDamage; bySource.set(`saldırı: ${e.label}`, s);
      } else if (e.type === 'legendary_used') labels.push(`efsanevi: ${e.name}`);
      else if (e.type === 'area_used') labels.push(`alan: ${e.label}`);
      else if (e.type === 'spell_cast') labels.push(`büyü: ${e.label}`);
    }
    const rest = Math.max(0, dmg - attackDmg);
    for (const l of [...new Set(labels)]) {
      const s = bySource.get(l) ?? { dmg: 0, uses: 0 };
      s.uses++; s.dmg += rest / labels.length; bySource.set(l, s);
    }
    if (dokum && i === 0) for (const e of events) {
      if (('actorId' in e && e.actorId === B.id) || ('targetId' in e && e.targetId === B.id) || e.type === 'battle_finished') {
        const t = describeEvent(e, before); if (t) log(`  ${t}`);
      }
    }
  };
  log(`Savaş: ${row.senaryo}, tohum 1, ${party} ${level}. seviye; sıra: ${state.order.map((id) => state.combatants[id]?.name).join(' → ')}`);
  const maxRounds = roundLimit(level);
  let lastRound = 0;
  for (let g = 0; g < 4000 && state.status === 'active' && state.round <= maxRounds; g++) {
    if (state.round !== lastRound) { lastRound = state.round; log(`— tur ${state.round}: ${B.name} ${state.combatants[B.id]!.hp}/${bossMax}; parti ${Object.values(partyHp(state)).join('/')}`); }
    const a = currentActorId(state);
    for (let st = 0; st < 40; st++) {
      const cmd = chooseCommand(state);
      const before = state;
      const r = execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), rng);
      if (!r.ok) break;
      if (a === B.id && cmd.type !== 'end_turn') {
        const k = `komut: ${cmd.type}${'abilityId' in cmd ? ` ${String(cmd.abilityId)}` : ''}`;
        const s = bySource.get(k) ?? { dmg: 0, uses: 0 }; s.uses++; bySource.set(k, s);
      }
      onBatch(r.events, before, r.state, a === B.id);
      state = r.state;
      if (cmd.type === 'end_turn' || state.status !== 'active' || currentActorId(state) !== a) break;
    }
    if (state.status === 'active' && currentActorId(state) === a) {
      const before = state;
      const r = execute(state, { type: 'end_turn', actorId: a }, contextFor(state, a), rng);
      if (!r.ok) break;
      onBatch(r.events, before, r.state, false);
      state = r.state;
    }
  }
  const won = state.status === 'finished' && state.winner === 'party';
  if (won) wins++; else { losses++; bossHpLeft += state.combatants[B.id]!.hp / bossMax; }
  roundsSum += state.round;
  bossDmgTaken += bossMax - Math.max(0, state.combatants[B.id]!.hp);
  for (const c of Object.values(state.combatants)) if (c.side === 'party' && !c.summon) { if (c.life === 'dead') pcDead++; else if (c.hp <= 0) pcDown++; }
  for (const [r, d] of roundDmg) { const p = perRound.get(r) ?? { dmg: 0, n: 0 }; p.dmg += d; p.n++; perRound.set(r, p); }
  log(`Bitiş: ${won ? 'parti kazandı' : state.status === 'finished' ? 'boss kazandı' : 'tur sınırı'}, tur ${state.round}; ${B.name} ${state.combatants[B.id]!.hp}/${bossMax}`);
}

const f = (x: number) => x.toFixed(1);
console.log(`## ${row.ad} — ${party} ${level}. seviye, ${row.senaryo}, hazırlıklı, Normal (${runs} tohum)`);
console.log(`Kazanım ${Math.round((100 * wins) / runs)}%, ort. tur ${f(roundsSum / runs)}, savaş başına ölen ${f(pcDead / runs)} / düşen ${f(pcDown / runs)}; kayıplarda bossun kalan canı %${losses ? Math.round((100 * bossHpLeft) / losses) : '—'}; bossa savaş başına hasar ${f(bossDmgTaken / runs)} (can ${mon.hp}, AC ${mon.ac})`);
console.log('\n| Tur | Bossun partiye hasarı (ort.) | Savaş sayısı |\n|---|---|---|');
for (const [r, p] of [...perRound].sort((a, b) => a[0] - b[0])) console.log(`| ${r} | ${f(p.dmg / p.n)} | ${p.n} |`);
console.log('\n| Kaynak | Savaş başına kullanım | Savaş başına hasar | Kullanım başına |\n|---|---|---|---|');
for (const [k, s] of [...bySource].sort((a, b) => b[1].dmg - a[1].dmg)) console.log(`| ${k} | ${f(s.uses / runs)} | ${f(s.dmg / runs)} | ${s.uses ? f(s.dmg / s.uses) : '—'} |`);
const low = (x: string) => x.normalize('NFC').toLocaleLowerCase('tr');
const usedNames = new Set([...bySource.keys()].map((k) => low(k.replace(/^[^:]+: /, ''))));
const efsYok = (efs?.actions ?? []).filter((a) => ![...usedNames].some((u) => [a.en, a.tr, a.id].some((n) => n && u === low(n))));
const yetYok = (yet?.abilities ?? []).filter((a) => ![...usedNames].some((u) => u.includes(a.id) || u === low(a.en ?? '')));
console.log(`\nHiç kullanılmayan efsanevi eylemler: ${efsYok.map((a) => a.en ?? a.id).join(', ') || 'yok'}`);
console.log(`Hiç kullanılmayan yetenekler: ${yetYok.map((a) => a.en ?? a.id).join(', ') || 'yok'}`);
console.log(`Kayıtta bağlı olmayan (unsupported): ${(mon.unsupported ?? []).join('; ') || 'yok'}`);
const riders = (mon as unknown as { riders?: Record<string, { status?: string }> }).riders ?? {};
const ridersYok = Object.entries(riders).filter(([, r]) => r.status && r.status !== 'uygulandı').map(([k, r]) => `${k} (${r.status})`);
console.log(`Uygulanmayan ekler: ${ridersYok.join(', ') || 'yok'}`);
if (dokum) console.log(`\n### Döküm (tohum 1)\n\n${dump.join('\n')}`);
