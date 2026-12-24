/**
 * Görev KARA-MALEK-KAGIT: art arda oynanan kâğıt boss zincirinin ölçümü (yalnız simülasyon). Zincir ve kademe tablosu
 * `data/boss-kademe.json` (`--zincir <kimlik>`): can eki, Faz 2 geçici canı ve efsanevi hasar çarpanı hâle değil SIRAYA bağlı
 * (`kademeSheet`). Parti durumu yolculuk zinciriyle aynı yoldan taşınır (`withStatus` / `applyBattleResult`): can, slot, kaynak;
 * ölü ve 0 HP'deki üye sonraki savaşa giremez (yolculuğun kuralı). Arada dinlenme yok; yalnız kademesinde `dinlenme` olan savaştan önce
 * kurallı bir uzun dinlenme (ölü üye ölü kalır, 0 candaki 1 canla kalkar; `longRestStatus`).
 *   npx vite-node src/sim/kademeZincir.ts -- 20 --kip tek --hal malek-ak --kademe 5 --cikti <jsonl>     taze parti, tek savaş
 *   … -- 40 --kip havuz --hal malek-ak --kademe 5 --havuz <önceki jsonl[,…]>                              önceki savaşı kazananlardan
 *   … -- 100 --kip zincir [--son 6] [--ters]                                                              zincir (`--son N`: ilk N savaş)
 * Ayar (veri yazılmaz): `--can-ek N`, `--faz2 XdY`, `--carpan C`. `--parti <sim partisi>`, `--ilk-tohum N` (parçalı ölçüm),
 * `--isit` savaş ekranının yapay zekâ ısıtması (`ui/yzIsitma.ts`; kararlar aynı), `--tur N` tur sınırı (yoksa `roundLimit`), `--kural-surumu N`. Her savaş bir JSON satırı (`--cikti`, eklenir); `--ozet <jsonl,…>` satırları özetler.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import kademe from '../../data/boss-kademe.json';
import type { BattleEvent, BattleState, Combatant } from '../battle';
import type { SavedCharacter } from '../rules/builder';
import type { CharacterStatus } from '../rules/characterRest';
import type { CharacterSheet } from '../rules/stats';
import { kademeSavasci, kademeSheet, type KademeZinciri } from './kademe';

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const fs = await import('node:fs');
const read = (list: string): Satir[] => list.split(',').flatMap((f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Satir));

type Say = Record<string, number>;
interface Satir {
  tohum: number; kip: string; parti: string; hal: string; kademe: number; kazandi: boolean; sinir: boolean; tur: number; ms: number;
  /** Varış: savaşa giren üye, partinin can oranı (eksik üye 0), 5+ ve 7+ slot, kaynaklar. */
  varis: { uye: number; can: number; s5: number; s7: number; kaynak: Say };
  olen: number; dusen: number; bossHp: number; bossMax: number;
  boss: { buyu: Say; slot: Say; tepki: Say; efsanevi: Say; ozellik: Say; komut: Say; faz: number; lr: number; turTepki: number; tepkiTur: number };
  parti7: { hasar: Record<string, number>; s7: number; sonra: Say };
  /** Komut ve olay karması (karar imzası). */
  imza?: string;
  /** Yapay zekâ karar süreleri (ms). */
  sure: Record<'boss' | 'cagri' | 'diger', { n: number; toplam: number; enUzun: number; neyi: string }>;
  durum: Array<{ id: string; status: CharacterStatus }>;
}
const inc = (o: Say, k: string, n = 1) => { o[k] = (o[k] ?? 0) + n; };
// `--kademeler <json>`: aynı biçimde başka bir tablo (derlenmiş araçla ayar turu; yoksa depodaki tablo).
const tablo = opt('--kademeler') ? JSON.parse(fs.readFileSync(opt('--kademeler')!, 'utf8')) as typeof kademe : kademe;
const Z = (tablo.zincirler as unknown as Record<string, KademeZinciri>)[opt('--zincir') ?? 'malek'];
if (!Z) throw new Error('zincir yok');

if (opt('--ozet')) { ozetle(read(opt('--ozet')!)); } else { await kos(); }

async function kos(): Promise<void> {
  await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
  const kaynak = await (await import('./simIcerik')).loadSimContent();
  const { SCENARIOS, partyAt, roundLimit, seeded } = await import('./balance');
  const { combatantFromSheet, execute } = await import('../battle');
  const { currentActorId } = await import('../battle/common');
  const { chooseCommand, yzIsitma } = await import('../battle/ai');
  const { contextFor } = await import('../ui/session');
  const { createMapBattle } = await import('../app/setup');
  const { applyBattleResult, statusBlock, withStatus } = await import('../app/partyStatus');
  const { kagitSheet, sheetFoeCombatant } = await import('../app/sheetFoe');
  const { currentStatus, fullStatus, longRestStatus, shortRestStatus } = await import('../rules/characterRest');
  const { describeEvent } = await import('../ui/log');
  // `--kural-surumu N`: önce/sonra karşılaştırması (yeni savaşlar o sürümle).
  if (opt('--kural-surumu')) (await import('../battle/create')).setDefaultRuleVersion(Number(opt('--kural-surumu')));

  const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 40);
  const ilk = Number(opt('--ilk-tohum') ?? 1);
  const kip = opt('--kip') ?? 'tek';
  const parti = opt('--parti') ?? 'boss-hedef-buyulu';
  const cikti = opt('--cikti');
  const uzunHer = Number(opt('--uzun') ?? 0);
  // Bilgi seçenekleri (zincir karşılaştırması; oyunda karşılığı yok): `--parti-kaynak C` parti üyelerine boss profilindeki
  // `yz.kaynak.carpan` (yapay zekâ taraf ayırmadan okur; kâğıt yükleyicisi yalnız düşmana kopyalar), `--parti-sakla N` ile N. seviye ve üstü
  // slotlar yarı canın altına saklanır; `--yuva-yok 8,9` altı renkli hâl o seviyelerin slotlarını harcamış başlar (Kara Malek hariç).
  const pKaynak = opt('--parti-kaynak');
  const pSakla = opt('--parti-sakla');
  const tutumlu = (c: Combatant): Combatant => (pKaynak || pSakla ? { ...c, bossProfil: { yz: { kaynak: {
    ...(pKaynak ? { carpan: Number(pKaynak) } : {}), ...(pSakla ? { guclu: { yuvaEnAz: Number(pSakla), zaman: 'yariCan' as const } } : {}) } } } } : c);
  const yuvaYok = new Set((opt('--yuva-yok') ?? '').split(',').filter(Boolean).map(Number));
  const parca = (c: Combatant, k: number): Combatant => (yuvaYok.size && !Z!.kademeler[k - 1]!.dinlenme ? { ...c, spellSlots: c.spellSlots.map((n, i) => (yuvaYok.has(i + 1) ? 0 : n)) } : c);
  const dokumTum = Number(opt('--dokum-tum') ?? 0);
  // `--adim N`: bir turda en çok N komut (bilgi; varsayılan 12 = balance.ts).
  const adimSiniri = Number(opt('--adim') ?? 12);
  const maxTur = Number(opt('--tur') ?? roundLimit(20));
  const sc = SCENARIOS.find((s) => s.id === (opt('--senaryo') ?? 'col'));
  if (!sc?.map) throw new Error('senaryo yok');
  const sheets = partyAt(20, parti);
  const taze = (): SavedCharacter[] => sheets.map((sheet, i) => ({ id: `p${i + 1}`, sheet }) as unknown as SavedCharacter);
  const ayar = { ...(opt('--can-ek') !== undefined ? { canEk: Number(opt('--can-ek')) } : {}), ...(opt('--faz2') ? { faz2Can: opt('--faz2')! } : {}), ...(opt('--carpan') ? { efsaneviCarpan: Number(opt('--carpan')) } : {}) };

  const savas = (chars: SavedCharacter[], hal: string, k: number, tohum: number): { satir: Satir; sonra: SavedCharacter[] } => {
    const t0 = Date.now();
    const rng = seeded(tohum * 100 + k);
    const base = kagitSheet(`kagit:${hal}`);
    if (!base) throw new Error(`kâğıt yok: ${hal}`);
    const boss: CharacterSheet = kademeSheet(base, { ...Z!.kademeler[k - 1]!, ...ayar });
    const giren = chars.filter((c) => statusBlock(c) === null);
    const st = giren.map((c) => currentStatus(c.sheet, c.status));
    const top = (a: number[] | undefined, from: number) => (a ?? []).slice(from).reduce((x, y) => x + y, 0);
    const kaynaklar: Say = {};
    for (const s of st) for (const [id, n] of Object.entries(s.resources)) if (n > 0) inc(kaynaklar, id, n);
    const varis = { uye: giren.length, can: st.reduce((n, s, i) => n + s.hp / fullStatus(giren[i]!.sheet).hp, 0) / chars.length, s5: st.reduce((n, s) => n + top(s.slots, 4), 0), s7: st.reduce((n, s) => n + top(s.slots, 6), 0), kaynak: kaynaklar };
    const session = createMapBattle([
      ...giren.map((c, i) => tutumlu(withStatus(combatantFromSheet(c.sheet, { id: `pc${i + 1}`, ownerId: c.id }), c))),
      kademeSavasci(parca(sheetFoeCombatant(boss, { id: `${hal}-1` }), k), Z!.kademeler[k - 1]!)], { ...sc!.map!, mirrored: false }, rng);
    const begun = execute(session.state, { type: 'start_battle' }, { playerId: 'gm', isGm: true }, rng);
    if (!begun.ok) throw new Error(begun.error);
    let state: BattleState = begun.state;
    if (args.includes('--isit')) for (const _ of yzIsitma(state));
    const B = `${hal}-1`;
    const boy: Satir['boss'] = { buyu: {}, slot: {}, tepki: {}, efsanevi: {}, ozellik: {}, komut: {}, faz: 0, lr: 0, turTepki: 0, tepkiTur: 0 };
    const p7: Satir['parti7'] = { hasar: {}, s7: 0, sonra: {} };
    const lr0 = state.combatants[B]!.resources.legendaryResistance ?? 0;
    // Karar süreleri (ms, bu makinede; telefon tahmini `data/yapay-zeka.json` `butce.telefonCarpan`).
    const sure = { boss: { n: 0, toplam: 0, enUzun: 0, neyi: '' }, cagri: { n: 0, toplam: 0, enUzun: 0, neyi: '' }, diger: { n: 0, toplam: 0, enUzun: 0, neyi: '' } };
    const tepkiler: Say = {};
    // Karar imzası: savaşın bütün komutları ve ürettiği olaylar (FNV-1a); hızlandırma kararları değiştirmediyse aynı kalır.
    let imza = 2166136261;
    const imzala = (x: unknown) => { const s = JSON.stringify(x); for (let i = 0; i < s.length; i++) imza = Math.imul(imza ^ s.charCodeAt(i), 16777619) >>> 0; };
    const caster = new Set(Object.values(state.combatants).filter((c) => c.side === 'party' && (c.spellSlots ?? []).slice(6).some((n) => n > 0)).map((c) => c.id));
    const canOf = (s: BattleState) => { const c = s.combatants[B]; return c ? Math.max(0, c.hp) + (c.tempHp ?? 0) : 0; };
    const isle = (evs: readonly BattleEvent[], once: BattleState, sonra: BattleState, actor: string) => {
      for (const e of evs) {
        if (e.type === 'reaction_used' && e.actorId === B) { inc(boy.tepki, e.name); inc(tepkiler, String(once.round)); }
        if (e.type === 'legendary_used' && e.actorId === B) inc(boy.efsanevi, e.actionId);
        if (e.type === 'phase_changed' && e.targetId === B) boy.faz++;
        if (e.type === 'slot_spent' && caster.has(e.actorId) && e.level >= 7) p7.s7++;
      }
      const d = canOf(once) - canOf(sonra);
      if (d > 0) { const a = once.combatants[actor]; inc(p7.hasar, (a?.side === 'party' ? (a.summon ? once.combatants[a.summon.by]?.ownerId : a.ownerId) : null) ?? 'diger', d); }
    };
    for (let g = 0; g < 4000 && state.status === 'active' && state.round <= maxTur; g++) {
      const a = currentActorId(state);
      const adim = (cmd: Parameters<typeof execute>[1]): boolean => {
        const r = execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), rng);
        imzala(cmd);
        if (!r.ok) return false;
        imzala(r.events);
        // `--dokum-tum N`: N. turdan sonra herkesin komutu, yeri ve günlüğü.
        if (dokumTum && state.round >= dokumTum) {
          const c = state.combatants[a]!;
          console.log(`T${state.round} ${c.name} HP ${c.hp}/${c.maxHp} @${c.pos?.col},${c.pos?.row} [${c.conditions.join('+')}|${(c.effects ?? []).map((e) => e.name).join('+')}] » ${cmd.type} ${JSON.stringify({ ...cmd, type: undefined, actorId: undefined })}`, r.events.map((e) => describeEvent(e, state)).filter(Boolean).join(' | ').slice(0, 500));
        }
        if (a === B) {
          inc(boy.komut, cmd.type);
          // `--dokum`: bossun kendi turundaki komutları ve günlük satırları (nedeni bulmak için).
          if (args.includes('--dokum')) console.log(`T${state.round} HP ${state.combatants[B]!.hp}+${state.combatants[B]!.tempHp ?? 0} » ${cmd.type} ${'spellName' in cmd ? cmd.spellName : 'feature' in cmd ? cmd.feature : ''}`, r.events.map((e) => describeEvent(e, state)).filter(Boolean).slice(0, 4).join(' | ').slice(0, 260));
          // Büyüler komuttan sayılır: saldırı büyüsü `spell_cast` olayı üretmez; seviye harcanan slottan.
          if (cmd.type === 'cast_spell') {
            const sl = r.events.find((e) => e.type === 'slot_spent' && e.actorId === B);
            const lv = sl?.type === 'slot_spent' ? sl.level : 0;
            inc(boy.buyu, `${cmd.spellName}${lv ? `@${lv}` : ''}`);
            if (lv) inc(boy.slot, String(lv));
          }
          if ('feature' in cmd) inc(boy.ozellik, String(cmd.feature));
          const mm = (cmd as { metamagic?: unknown }).metamagic;
          if (mm) for (const m of Array.isArray(mm) ? mm : [mm]) inc(boy.ozellik, `metamagic:${typeof m === 'string' ? m : JSON.stringify(m)}`);
        }
        if (caster.has(a) && !(state.combatants[a]!.spellSlots ?? []).slice(6).some((n) => n > 0)) inc(p7.sonra, cmd.type === 'cast_spell' ? `büyü: ${cmd.spellName}` : cmd.type);
        isle(r.events, state, r.state, a);
        state = r.state;
        return true;
      };
      for (let step = 0; step < adimSiniri; step++) {
        const c0 = performance.now();
        const cmd = chooseCommand(state);
        const su = sure[a === B ? 'boss' : state.combatants[a]!.summon?.bekle !== undefined ? 'cagri' : 'diger'], c1 = performance.now() - c0;
        su.n++; su.toplam += c1;
        if (c1 > su.enUzun) { su.enUzun = c1; su.neyi = `T${state.round} ${cmd.type} ${'spellName' in cmd ? cmd.spellName : ''}`; }
        if (cmd.type === 'end_turn' || !adim(cmd)) break;
        if (state.status !== 'active' || currentActorId(state) !== a) break;
      }
      if (state.status === 'active' && currentActorId(state) === a && !adim({ type: 'end_turn', actorId: a })) break;
    }
    const son = state.combatants[B]!;
    boy.lr = lr0 - (son.resources.legendaryResistance ?? 0);
    const ts = Object.values(tepkiler);
    boy.turTepki = ts.length ? Math.max(...ts) : 0;
    boy.tepkiTur = ts.reduce((x, y) => x + y, 0) / Math.max(1, state.round);
    const kazandi = state.status === 'finished' && state.winner === 'party';
    const sonra = applyBattleResult(chars, state);
    const pcs = Object.values(state.combatants).filter((c) => !c.summon && /^pc\d+$/.test(c.id));
    const satir: Satir = { tohum, kip, parti, hal, kademe: k, kazandi, sinir: state.status !== 'finished', tur: state.round, ms: Date.now() - t0, varis,
      olen: pcs.filter((c) => c.life === 'dead').length, dusen: pcs.filter((c) => c.life !== 'dead' && c.hp <= 0).length, bossHp: Math.max(0, son.hp), bossMax: son.maxHp,
      boss: boy, parti7: p7, sure, imza: imza.toString(16), durum: kazandi ? sonra.flatMap((c) => (c.status ? [{ id: c.id, status: c.status }] : [])) : [] };
    if (cikti) fs.appendFileSync(cikti, `${JSON.stringify(satir)}\n`);
    return { satir, sonra };
  };

  const satirlar: Satir[] = [];
  if (kip === 'zincir') {
    const n = Math.min(Z!.sira.length, Number(opt('--son') ?? Z!.sira.length));
    // `--ters`: dinlenmeye kadarki savaşlar ters sırayla (dinlenmeden sonrakiler yerinde).
    const uzun = Z!.kademeler.findIndex((x) => x.dinlenme);
    const once = Z!.sira.slice(0, uzun < 0 ? Z!.sira.length : uzun);
    const sira = args.includes('--ters') ? [...once.reverse(), ...Z!.sira.slice(once.length)] : Z!.sira;
    for (let i = 0; i < runs; i++) {
      let chars = taze();
      for (let k = 1; k <= n; k++) {
        if (k > 1 && Z!.kademeler[k - 1]!.dinlenme) chars = chars.map((c) => (c.status ? { ...c, status: longRestStatus(c.sheet, c.status, seeded((ilk + i) * 1000 + k)) } : c));
        const r = savas(chars, sira[k - 1]!, k, ilk + i);
        satirlar.push(r.satir);
        if (!r.satir.kazandi) break;
        chars = r.sonra;
        // Bilgi seçenekleri (görevin zinciri dinlenmesiz): `--uzun N` her N savaştan sonra uzun dinlenme (tam kadro), `--kisa` her savaştan
        // sonra kısa dinlenme (kalan bütün can zarlarıyla; 0 HP'deki üye dinlenemez).
        if (uzunHer && k % uzunHer === 0) chars = taze();
        else if (args.includes('--kisa')) chars = chars.map((c) => {
          const s = currentStatus(c.sheet, c.status);
          return s.hp <= 0 ? c : { ...c, status: shortRestStatus(c.sheet, c.status, Math.max(0, c.sheet.level - (s.hitDiceSpent ?? 0)), seeded((ilk + i) * 1000 + k)).status };
        });
      }
    }
  } else {
    // Havuz: `--havuz-kademe N` yalnız N. kademeyi geçen partiler; `--havuz-uzun` savaştan önce kurallı bir uzun dinlenme (ölü üye ölü kalır,
    // 0 candaki 1 canla kalkar; `longRestStatus`).
    const hk = Number(opt('--havuz-kademe') ?? 0);
    const havuz = kip === 'havuz' ? read(opt('--havuz')!).filter((s) => s.kazandi && s.durum.length && (!hk || s.kademe === hk)) : [];
    if (kip === 'havuz' && !havuz.length) throw new Error('havuz boş');
    const hal = opt('--hal')!;
    const k = Number(opt('--kademe') ?? Z!.sira.indexOf(hal) + 1);
    for (let i = 0; i < runs; i++) {
      const tohum = ilk + i;
      const d = havuz.length ? havuz[(tohum - 1) % havuz.length]!.durum : null;
      const chars = taze().map((c) => { const s = d?.find((x) => x.id === c.id); return s ? { ...c, status: args.includes('--havuz-uzun') ? longRestStatus(c.sheet, s.status, seeded(tohum * 1000 + k)) : s.status } : c; });
      satirlar.push(savas(chars, hal, k, tohum).satir);
    }
  }
  console.log(`alt sınıflar: ${kaynak}`);
  ozetle(satirlar);
}

function ozetle(rows: Satir[]): void {
  const f = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
  const ort = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const zincir = rows.filter((r) => r.kip === 'zincir' && r.kademe === 1).length;
  console.log('| Kademe | Hâl | Parti | Varan | Koşullu % | Birikimli % | Tur | Sınır | Varış canı % | Üye | 5+ slot | 7+ slot | Ölen | 0 HP | Boss canı | Kalan (kayıpta) | sn |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  const gr = new Map<string, Satir[]>();
  for (const r of rows) { const k = `${r.kademe}|${r.hal}|${r.parti}`; gr.set(k, [...(gr.get(k) ?? []), r]); }
  const sorted = [...gr].sort(([a], [b]) => a.localeCompare(b));
  for (const [key, g] of sorted) {
    const [k, hal, parti] = key.split('|');
    const w = g.filter((r) => r.kazandi).length;
    const kayip = g.filter((r) => !r.kazandi);
    console.log(`| ${k} | ${hal} | ${parti} | ${g.length} | ${Math.round((100 * w) / g.length)} | ${zincir ? Math.round((100 * w) / zincir) : '—'} | ${f(ort(g.map((r) => r.tur)))} | ${g.filter((r) => r.sinir).length} | ${Math.round(100 * ort(g.map((r) => r.varis.can)))} | ${f(ort(g.map((r) => r.varis.uye)))} | ${f(ort(g.map((r) => r.varis.s5)))} | ${f(ort(g.map((r) => r.varis.s7)))} | ${f(ort(g.map((r) => r.olen)), 2)} | ${f(ort(g.map((r) => r.dusen)), 2)} | ${g[0]!.bossMax} | ${kayip.length ? Math.round(ort(kayip.map((r) => r.bossHp))) : '—'} | ${f(ort(g.map((r) => r.ms)) / 1000)} |`);
  }
  if (!args.includes('--sayim')) return;
  for (const [key, g] of sorted) {
    const topla = (pick: (r: Satir) => Say) => { const o: Say = {}; const s: Say = {}; for (const r of g) for (const [k, n] of Object.entries(pick(r))) { inc(o, k, n); inc(s, k); } return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${f(n / g.length, 2)} (${s[k]}/${g.length})`).join(', ') || '—'; };
    console.log(`\n### ${key} (${g.length} savaş; savaş başına, parantezde kullanıldığı savaş)`);
    console.log(`- Büyü: ${topla((r) => r.boss.buyu)}`);
    console.log(`- Slot seviyesi: ${topla((r) => r.boss.slot)}`);
    console.log(`- Tepki: ${topla((r) => r.boss.tepki)}; turda ort. ${f(ort(g.map((r) => r.boss.tepkiTur)), 2)}, en çok ${Math.max(...g.map((r) => r.boss.turTepki))}`);
    console.log(`- Efsanevi: ${topla((r) => r.boss.efsanevi)}`);
    console.log(`- Özellik ve Metamagic: ${topla((r) => r.boss.ozellik)}`);
    console.log(`- Komut: ${topla((r) => r.boss.komut)}`);
    console.log(`- Faz 2: ${g.filter((r) => r.boss.faz > 0).length}/${g.length}; LR ort. ${f(ort(g.map((r) => r.boss.lr)), 2)}`);
    const h: Say = {}; for (const r of g) for (const [k, n] of Object.entries(r.parti7.hasar)) inc(h, k, n);
    const t = Object.values(h).reduce((a, b) => a + b, 0) || 1;
    console.log(`- Bossa giden hasarın payı: ${Object.entries(h).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} %${Math.round((100 * n) / t)}`).join(', ')}; büyücülerin 7+ slotu ${f(ort(g.map((r) => r.parti7.s7)), 2)}`);
    console.log(`- 7+ slot bitince: ${topla((r) => r.parti7.sonra)}`);
    console.log(`- Varış kaynakları: ${topla((r) => r.varis.kaynak)}`);
  }
}
