/**
 * Görev MAHSER-YOL-A PR2: canavar tabanlı kâğıt boss fikstürlerinin ölçümü (oyun verisi değil; 16 kayıt PR3'te).
 * `npx vite-node src/sim/tabanOlcumRun.ts -- [savaş] [--id cebin,hodbin,yavuz,duru] [--seviye 20] [--parti standart] [--tohum N] [--tabansiz] [--iz] [--satir mahser-hodbin,mahser-yavuz]`
 * `--yavas N`: en yavaş N kararın süresi hangi adaydan geliyor (kararı yeniden kurup adayları tek tek önizler; yalnız ölçüm).
 * `--isit`: her savaş, savaş ekranının yaptığı gibi yapay zekâ ısıtmasıyla başlar (`ui/yzIsitma.ts`; kararlar aynı).
 * `--harita <kimlik>`: savaş bu haritada, `gunduz` varyantında (yoksa Açık Buzul; Görev MALEK-HARITA-V2: boss kendi haritasında).
 * Çıktı: bossun karar süresi (telefon bütçesi `data/yapay-zeka.json` `butce`), kullandığı eylemler ve Elmas Kabuk "zırh" satırı.
 */
import { smiteOlayi } from '../battle/elmasKabuk';
import simBoss from '../../data/sim-boss.json';
import { isKagitKey, kagitSheet } from '../app/sheetFoe';
import { aiStats, previewCommand, resetAiStats } from '../battle/ai/preview';
import aiData from '../../data/yapay-zeka.json';
import { createMapBattle, planParticipants } from '../app/setup';
import { currentActorId, execute, type BattleState, type Command } from '../battle';
import { chooseCommand, scoredCandidates, yzIsitma } from '../battle/ai';
import type { BossProfil } from '../battle/bossProfil';
import { getMonster, loadClassData, loadMonsters } from '../data';
import { loadTrExtra } from '../i18n';
import { seededRng } from '../rules/dice';
import { contextFor, dispatch, GM_CONTEXT } from '../ui/session';
import { partyAt } from './balance';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
declare const process: { argv: string[] };
let args = process.argv.slice(2).filter((x) => x !== '--');
const opt = (k: string, d: string): string => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1] ?? d; args = args.filter((_, j) => j !== i && j !== i + 1); return v; };
const ids = opt('--id', 'cebin,hodbin,yavuz,duru').split(',');
const level = Number(opt('--seviye', '20'));
// PR3: `--satir mahser-hodbin,…` data/sim-boss.json satırının kadrosu (kâğıt boss + refakatçi) ve `--parti` (yoksa k18-fighter, 4 kişi).
const satirlar = opt('--satir', ''); const parti = opt('--parti', satirlar ? 'k18-fighter' : 'standart');
const ilk = Number(opt('--tohum', '1'));
const yavasN = Number(opt('--yavas', '0'));
const harita = opt('--harita', 'buzul-acik');
const tabansiz = args.includes('--tabansiz'); const iz = args.includes('--iz'); args = args.filter((x) => !x.startsWith('--'));
const runs = Number(args[0] ?? 5) || 5;

const F: Record<string, { parti: string; sinif: string; alt?: string; profil: BossProfil }> = {
  cebin: { parti: 'fighter', sinif: 'fighter', alt: 'cift-dikis', profil: { canavarTabani: { kimlik: 'pit-fiend', acEk: -7, silah: 'fugitive-harpoon' }, elmasKabuk: { esik: 10 } } },
  hodbin: { parti: 'paladin', sinif: 'paladin', alt: 'zafer-yemini', profil: { canavarTabani: { kimlik: 'pit-fiend', silah: 'crownbreaker' } } },
  yavuz: { parti: 'fighter', sinif: 'fighter', alt: 'samuray', profil: { canavarTabani: { kimlik: 'solar', silah: 'vanguard-yatagan' } } },
  duru: { parti: 'paladin', sinif: 'paladin', alt: 'oath-of-devotion', profil: { canavarTabani: { kimlik: 'solar', silah: 'oath-of-snow' } } },
};
const B = (aiData as unknown as { butce: { telefonCarpan: number; ortMs: number; tekMs: number } }).butce;
const yuzde = (a: number, b: number) => (b ? `%${Math.round((100 * a) / b)}` : '–');
type Satir = { id: string; seviye: number; normal: Record<string, number> };
const puan = process.argv.includes('--puan');
for (const satir of satirlar ? satirlar.split(',') : ids) {
  const row = satirlar ? (simBoss.bosslar as unknown as Satir[]).find((b) => b.id === satir) : undefined;
  if (satirlar && !row) throw new Error(`satır yok: ${satir}`);
  const kagit = row && Object.keys(row.normal).find(isKagitKey); const kagitSh = kagit ? kagitSheet(kagit)! : undefined;
  const id = kagitSh?.name ?? satir; const kadro = Object.entries(row?.normal ?? {}).filter(([k]) => !isKagitKey(k)).map(([m, count]) => ({ monster: getMonster(m), count }));
  const f = kagitSh ? { parti, sinif: kagitSh.classId, profil: kagitSh.bossProfili! } as (typeof F)[string] : F[id];
  if (!f) throw new Error(`--id ${Object.keys(F).join(',')}`);
  const sheet = kagitSh ?? { ...partyAt(level, f.parti).find((s) => s.classId === f.sinif)!, name: id, ...(f.alt ? { subclassId: f.alt } : {}), ...(tabansiz ? {} : { bossProfili: f.profil }) };
  const yavas: Array<{ ms: number; st: BattleState; cmd: Command; seed: number }> = [];
  const etiket = (c: Command): string => { const x = c as { spellName?: string; feature?: string; abilityId?: string; slotLevel?: number }; return `${c.type}${x.spellName ? `:${x.spellName}` : x.feature ? `:${x.feature}` : x.abilityId ? `:${x.abilityId}` : ''}`; };
  const sure: number[] = []; const hepsi: number[] = []; const eylem: Record<string, number> = {};
  // Karar imzası (YZ-HIZ): bütün kararlar ve ürettikleri olaylar, FNV-1a (kademeZincir.ts ile aynı); hızlandırma kararı değiştirmediyse aynı.
  let imza = 2166136261;
  const imzala = (x: unknown) => { const q = JSON.stringify(x); for (let i = 0; i < q.length; i++) imza = Math.imul(imza ^ q.charCodeAt(i), 16777619) >>> 0; };
  let saldiri = 0; let iska = 0; let isabet = 0; let sifir = 0; let ham = 0; let kesilen = 0; let islenen = 0; let muaf = 0; let kazanan = 0; let tur = 0; let sonSifir = false;
  for (let seed = ilk; seed < ilk + runs; seed++) {
    const rng = seededRng(seed);
    let s = createMapBattle(planParticipants({ party: partyAt(level, parti).map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: kadro, sheetEnemies: [{ id: 'b', sheet }],
      mapId: harita, variantId: 'gunduz' }), { mapId: harita, variantId: 'gunduz' }, rng);
    s = dispatch(s, { type: 'start_battle' }, rng, GM_CONTEXT);
    let st = s.state;
    if (process.argv.includes('--isit')) for (const _ of yzIsitma(st));
    const bid = Object.values(st.combatants).find((c) => c.name === id)!.id;
    const sonlar: string[] = [];
    for (let g = 0; g < 4000 && st.status === 'active' && st.round <= 30; g++) {
      const a = currentActorId(st);
      resetAiStats(); const t0 = performance.now(); let cmd: Command = chooseCommand(st); const ms = performance.now() - t0; hepsi.push(ms);
      if (a === bid) {
        if (iz) console.log(st.round, ms.toFixed(0), `[aday ${aiStats.candidates} kuru ${aiStats.previewMisses} deneme ${aiStats.tryMisses}]`, JSON.stringify(cmd).slice(0, 170));
        if (puan) { const q = st.combatants[bid]!; console.log('   DURUM', q.hp, JSON.stringify(q.pos), q.altitudeFt ?? 0, q.conditions.join(), (q.effects ?? []).map((e) => e.name).join('|'), 'alan:', (st.map?.zones ?? []).map((z) => `${z.name}:${z.side}:${z.hexes.length}`).join('|')); }
        if (puan && cmd.type !== 'end_turn') for (const q of scoredCandidates(st, st.combatants[bid]!).scored.slice(0, 40)) console.log('     ', q.score.toFixed(1), JSON.stringify(q.cmd).slice(28, 130), JSON.stringify(Object.fromEntries(Object.entries(q.parts).map(([k, v]) => [k, Math.round(v as number * 10) / 10]))));
        sure.push(ms);
        if (yavasN) { yavas.push({ ms, st, cmd, seed }); yavas.sort((q, w) => w.ms - q.ms); yavas.length = Math.min(yavas.length, yavasN); }
        const x = cmd as { type: string; option?: unknown; feature?: string; spellName?: string; abilityId?: string };
        const hd = cmd as { targetId?: string; targetIds?: string[] };
        const dost = [hd.targetId, ...(hd.targetIds ?? [])].some((q) => !!q && q !== bid && st.combatants[q]?.side === 'enemies') ? '→dost' : '';
        const k = (cmd.type === 'use_feature' ? `özellik:${x.feature}` : cmd.type === 'cast_spell' ? `büyü:${x.spellName}` : cmd.type === 'monster_ability' ? `yetenek:${x.abilityId}${typeof x.option === 'string' ? `+${x.option}` : ''}` : cmd.type) + dost;
        if (k !== 'end_turn' && k !== 'move') eylem[k] = (eylem[k] ?? 0) + 1;
      }
      if (process.argv.includes('--son') && st.round >= 27) sonlar.push(`${st.round} ${st.combatants[a]!.name} hp${st.combatants[a]!.hp} ${JSON.stringify(st.combatants[a]!.pos)} ft${st.combatants[a]!.altitudeFt ?? 0} ${st.combatants[a]!.conditions.join()} ${JSON.stringify(cmd).slice(0, 150)}`);
      let r = execute(st, cmd, contextFor(st, a), rng);
      imzala(cmd); if (r.ok) imzala(r.events);
      if (!r.ok) { cmd = { type: 'end_turn', actorId: a }; r = execute(st, cmd, contextFor(st, a), rng); }
      if (!r.ok) break;
      for (const e of r.events) {
        if (!('targetId' in e) || e.targetId !== bid) continue;
        const fx = (e as { effects?: Array<{ kind: string; effectId?: string; amount?: number }> }).effects?.find((q) => q.kind === 'reduced' && q.effectId === 'elmas-kabuk');
        const kes = fx?.amount ?? 0;
        if (e.type === 'attack_resolved') {
          // PR2b: Smite son isabetin ekidir: ayrı saldırı sayılmaz; toplam eşiği geçip geri dönen hasar kesilenden düşer.
          if (smiteOlayi(e)) {
            const geri = (e.extra ?? []).reduce((n, q) => n + q.applied, 0);
            ham += e.rawDamage; kesilen += kes - geri; islenen += e.appliedDamage - kes;
            if (sonSifir && e.appliedDamage - kes > 0) { sifir--; sonSifir = false; }
            continue;
          }
          sonSifir = false; saldiri++; if (!e.hit) { iska++; continue; }
          isabet++; ham += e.rawDamage + (e.extra ?? []).reduce((n, q) => n + q.raw, 0); kesilen += kes; islenen += e.appliedDamage - kes;
          if (e.appliedDamage - kes <= 0) { sifir++; sonSifir = true; }
        } else if (e.type === 'effect_tick' || e.type === 'map_effect') muaf += (e as { appliedDamage?: number }).appliedDamage ?? 0;
        else if (e.type === 'save_resolved') { islenen += e.appliedDamage - kes; kesilen += kes; ham += e.success ? Math.floor(e.rawDamage / 2) : e.rawDamage; }
      }
      st = r.state;
    }
    if (st.status === 'active' && process.argv.includes('--son')) { console.log('ALAN', JSON.stringify((st.map?.zones ?? []).map((z) => [z.name, z.side, z.anchorId, z.hexes.map((h) => `${h.col},${h.row}`).join(' ')])).slice(0, 1500)); for (const c of Object.values(st.combatants)) if (c.hp > 0) console.log('CAN', c.name, c.side, c.hp, JSON.stringify(c.pos), c.altitudeFt ?? 0, c.conditions.join(), JSON.stringify((c.effects ?? []).map((e) => [e.name, e.sourceId, e.charm, e.until])).slice(0, 400)); }
    if (st.status === 'active') console.log(`tohum ${seed} BİTMEDİ\n${sonlar.join('\n')}`);
    tur += st.round;
    if (st.status !== 'active' && !(st.combatants[bid] && st.combatants[bid]!.hp > 0)) kazanan++;
  }
  const ort = sure.reduce((n, x) => n + x, 0) / Math.max(1, sure.length); const max = Math.max(0, ...sure); const p95 = [...sure].sort((x, y) => x - y)[Math.max(0, Math.ceil(sure.length * 0.95) - 1)] ?? 0;
  console.log(`${satirlar ? satir : id}: ${runs} savaş, parti kazandı ${kazanan}, ort. tur ${(tur / runs).toFixed(1)} | boss kararı ${sure.length}, ort ${ort.toFixed(1)} ms (telefon ${(ort * B.telefonCarpan).toFixed(0)} / ${B.ortMs}), p95 ${p95.toFixed(0)} ms (telefon ${(p95 * B.telefonCarpan).toFixed(0)}), en uç ${max.toFixed(0)} ms (telefon ${(max * B.telefonCarpan).toFixed(0)} / ${B.tekMs})`);
  const genel = hepsi.reduce((n, x) => n + x, 0) / Math.max(1, hepsi.length);
  console.log(`  savaş geneli (bütün yaratıklar): karar ${hepsi.length}, ort ${genel.toFixed(1)} ms (telefon ${(genel * B.telefonCarpan).toFixed(0)} / ${B.ortMs}), en uç ${Math.max(...hepsi).toFixed(0)} ms (telefon ${(Math.max(...hepsi) * B.telefonCarpan).toFixed(0)} / ${B.tekMs}); karar imzası ${imza.toString(16)}`);
  for (const y of yavas) {
    // Kopya durum: önizleme önbelleği duruma bağlı, her ölçüm sıfırdan.
    const sicak = { ...y.st }; const tk = performance.now(); chooseCommand(sicak); const isinmis = performance.now() - tk;
    const bosta = { ...y.st }; const t0 = performance.now(); const { scored } = scoredCandidates(bosta, bosta.combatants[currentActorId(bosta)]!); const toplam = performance.now() - t0;
    const grup = new Map<string, { ms: number; n: number }>();
    for (const q of scored) {
      const kopya = { ...y.st }; const t1 = performance.now(); previewCommand(kopya, q.cmd); const ms = performance.now() - t1;
      const g = grup.get(etiket(q.cmd)) ?? { ms: 0, n: 0 }; g.ms += ms; g.n++; grup.set(etiket(q.cmd), g);
    }
    const sirali = [...grup].sort((q, w) => w[1].ms - q[1].ms).slice(0, 5).map(([k, g]) => `${k} ${g.ms.toFixed(0)} ms (${g.n} aday)`).join(', ');
    console.log(`  YAVAS tohum ${y.seed} tur ${y.st.round}: ${y.ms.toFixed(0)} ms (telefon ${(y.ms * B.telefonCarpan).toFixed(0)}), seçilen ${etiket(y.cmd)}; aynı karar ısınmış ${isinmis.toFixed(0)} ms (telefon ${(isinmis * B.telefonCarpan).toFixed(0)}), aday puanlama ${toplam.toFixed(0)} ms, ${scored.length} aday; önizleme: ${sirali}`);
  }
  console.log(`  eylemler: ${Object.entries(eylem).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  if (f.profil.elmasKabuk) console.log(`  zırh: ıskalama ${yuzde(iska, saldiri)} (${iska}/${saldiri}), sıfırlanan isabet ${yuzde(sifir, isabet)} (${sifir}/${isabet}), kesilen hasar ${yuzde(ham - islenen, ham)} (eşik ${kesilen}, toplam ham ${ham}, işlenen ${islenen}); süregelen/aura/zemin ${muaf}`);
}
