/**
 * Görev MORA-CUBBE-VE-DENGE C ("tam güç" dövüşü; yalnız simülasyon, oyuna girmez): zihin atlayan kâğıt bossun (varsayılan `mora`,
 * `data/sim-boss.json` satırı, eşliksiz Normal liste) elindeki bütün güçlerin listesi ve verilen partiye karşı kullanımı.
 * 1. Güç listesi: sınıf ve alt sınıf özellikleri (`gainedFeatures`; alt sınıf yüklü değilse "icerik yok"), hazır büyüler, eşya güçleri
 *    (katalog kaydı: güç adı + veri durumu), savaşçının düğme/tepki/özellik listeleri, Zihin Bükücü (zincir), açılış hamlesi, efsanevi
 *    eylemler, Faz 2, Legendary Resistance, silah saldırıları.
 * 2. Her güç için kaç savaşta ve savaş başına kaç kez kullanıldı; hiç kullanılmayanlar ayrı ve otomatik sınıflanmış nedenle
 *    (yapay zekâ seçmiyor / koşul oluşmuyor / veride bağlı değil / icerik yok / pasif).
 * 3. Tek savaşın (ilk tohum) tur tur dökümü: bossun komutları, kurtarmalar, zincir, bossun aldığı hasar, bitiş.
 * Kullanım (yerelde `icerik/` varsa alt sınıflar oradan yüklenir; rapor başı hangisinin kullanıldığını yazar):
 *   npx vite-node src/sim/moraTamGuc.ts -- 100 --seviye 16 --parti boss-hedef --senaryo col --yaz harita/belgeler/MORA-TAM-GUC.md
 */
import { loadTrExtra } from '../i18n';
import { classData, loadClassData, loadMonsters, spells } from '../data';
import data from '../../data/sim-boss.json';
import katalog from '../../data/items-katalog.json';
import gorselEsleme from '../../data/dungeondex-gorsel-esleme.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
const source = await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, roundLimit, seeded, setupBattle, setPartyKind, lastSetupEvents } = await import('./balance');
const { execute } = await import('../battle');
const { currentActorId } = await import('../battle/common');
const { chooseCommand } = await import('../battle/ai');
const { contextFor } = await import('../ui/session');
const { describeEvent } = await import('../ui/log');
const { homeSide } = await import('../battle/allegiance');
const { gainedFeatures } = await import('../rules/classFeatures');
const { findSubclass } = await import('../rules/subclasses');
const { kayitSheet } = await import('../app/sheetFoe');
const registry = (await import('../../data/kagit-dusmanlar.json')).default as unknown as { kagitlar: Record<string, { sheet: import('../rules/stats').CharacterSheet; cr?: string }> };
type BattleState = import('../battle').BattleState;
type BattleEvent = import('../battle').BattleEvent;
type Command = import('../battle').Command;
type Combatant = import('../battle').Combatant;

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 100);
const level = Number(opt('--seviye') ?? 16);
const party = opt('--parti') ?? 'boss-hedef';
const scenarios = (opt('--senaryo') ?? 'col').split(',');
const bossId = opt('--boss') ?? 'mora';
const out = opt('--yaz');
setPartyKind(party as never);
type Boss = { id: string; normal: Record<string, number> };
const row = (data.bosslar as unknown as Boss[]).find((b) => b.id === bossId);
if (!row) throw new Error(`boss yok: ${bossId}`);
const kagitKey = Object.keys(row.normal).find((k) => k.startsWith('kagit:'));
if (!kagitKey) throw new Error('kâğıt boss değil');
const kayit = registry.kagitlar[kagitKey.slice('kagit:'.length)];
if (!kayit) throw new Error('kâğıt yok');
const sheet = kayitSheet(kayit);

// ---------- 1. Güç listesi ----------
type Kind = 'sınıf' | 'alt sınıf' | 'büyü' | 'eşya' | 'düğme' | 'tepki' | 'zihin' | 'efsanevi' | 'faz' | 'LR' | 'silah';
interface Power { key: string; kind: Kind; name: string; note?: string; passive?: boolean; reason?: string; match: (u: Use) => boolean }
interface Use { cmd?: Command; ev?: BattleEvent; text: string[] }
const powers: Power[] = [];
const missing: string[] = [];
const ID_NAMES = (gorselEsleme as unknown as Record<string, Record<string, { ad?: string }>>);
const subName = (id: string): string => { for (const sec of Object.values(ID_NAMES)) if (sec && typeof sec === 'object' && sec[id]?.ad) return sec[id]!.ad!; return id; };
const classes = sheet.classes?.length ? sheet.classes : [{ classId: sheet.classId, level: sheet.level, subclassId: sheet.subclassId }];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/g, '');
const textHas = (u: Use, name: string) => u.text.some((t) => norm(t).includes(norm(name)));
for (const c of classes) {
  const sub = c.subclassId ? findSubclass(c.classId, c.subclassId) : undefined;
  if (c.subclassId && !sub) missing.push(`${c.classId} ${c.level}: alt sınıf "${subName(c.subclassId)}" (\`${c.subclassId}\`) ve bütün özellikleri`);
  for (const f of gainedFeatures(c.classId, c.level, c.subclassId)) {
    const m = f.mechanic;
    const passive = !m || m.type === 'passive';
    const none = !m || m.status === 'none' || m.status === 'missing' || (m as { story?: boolean }).story;
    powers.push({ key: `${f.from}:${c.classId}/${f.id}`, kind: f.from === 'class' ? 'sınıf' : 'alt sınıf', name: `${f.name} (${c.classId} ${f.level})`,
      passive: passive && !none, note: m ? `${m.type}/${m.status}` : 'mekanik yok',
      reason: none ? 'veride bağlı değil' : m?.type === 'reaction' ? 'koşul oluşmuyor' : 'yapay zekâ seçmiyor',
      match: (u) => (u.cmd?.type === 'use_feature' && u.cmd.feature.includes(f.id)) || (u.ev?.type === 'reaction_used' && norm(u.ev.name).includes(norm(f.name))) });
  }
}
const allSpells = [...new Set([...(sheet.spellNames ?? []), ...Object.values(sheet.magicInitiate ?? {}).flatMap((m) => [...(m.cantrips ?? []), ...(m.spell ? [m.spell] : [])])])];
for (const n of allSpells) {
  const sp = spells.find((s) => s.name === n);
  const mech = sp?.mechanics as { offCombat?: unknown; unsupported?: unknown; kind?: string } | undefined;
  const reaction = /reaction/i.test(String((sp as { castingTime?: string } | undefined)?.castingTime ?? '')) || ['Shield', 'Counterspell', 'Hellish Rebuke'].includes(n);
  powers.push({ key: `büyü:${n}`, kind: 'büyü', name: `${n}${sp ? ` (${sp.level}.)` : ''}`,
    reason: !sp ? 'veride bağlı değil (büyü kaydı yok/yüklenmedi)' : mech?.offCombat ? 'savaş dışı büyü' : mech?.unsupported ? 'veride bağlı değil' : reaction ? 'koşul oluşmuyor' : 'yapay zekâ seçmiyor',
    match: (u) => (u.ev?.type === 'spell_cast' && u.ev.label === n) || (u.ev?.type === 'reaction_used' && u.ev.name === n) });
}
const kat = (katalog as unknown as { esyalar: Array<{ id: string; name: string; katalog?: { tr: string; ozellikler: Array<{ ad: string; durum: string }> } }> }).esyalar;
for (const itemName of sheet.itemNames) {
  const it = kat.find((x) => x.name === itemName);
  for (const o of it?.katalog?.ozellikler ?? []) {
    const short = o.ad.replace(/\s*\(.*$/, '');
    const passive = /^(Cübbe|Zihin Kalkanı|Yüzyıllık Nöbet|Algıdan Silinme|Büyü odağı|Silah|Kadim İrade Kıran)$/.test(short) && o.durum !== 'planli';
    powers.push({ key: `eşya:${it!.id}/${short}`, kind: 'eşya', name: `${it!.katalog!.tr}: ${o.ad} [${o.durum}]`, passive,
      reason: o.durum === 'planli' || o.durum === 'calismiyor' ? 'veride bağlı değil' : 'koşul oluşmuyor ya da yapay zekâ seçmiyor',
      match: (u) => textHas(u, short) || (u.cmd?.type === 'use_feature' && u.cmd.feature.startsWith(`pk:esya:${it!.id}`) && norm(u.cmd.feature).includes(norm(short))) });
  }
}

// Eşya kancalarının (paket ilkelleri) adlı alt güçleri: tepki, düğme, ölümden dönüş… (olay metinlerinde adıyla geçer).
for (const itemName of sheet.itemNames) {
  const it = kat.find((x) => x.name === itemName) as unknown as { id: string; katalog?: { tr: string }; paket?: Record<string, { ilkeller?: Array<{ ad?: string; tur: string }>; ozellikler?: Array<{ ad?: string }> }> } | undefined;
  const names = new Set<string>();
  for (const blk of Object.values(it?.paket ?? {})) {
    for (const q of blk.ilkeller ?? []) if (q.ad) names.add(`${q.ad}|${q.tur}`);
    for (const o of blk.ozellikler ?? []) if (o.ad) names.add(`${o.ad}|özellik`);
  }
  for (const k of names) {
    const [ad, tur] = k.split('|') as [string, string];
    if (powers.some((p) => p.key === `kanca:${it!.id}/${ad}`)) continue;
    powers.push({ key: `kanca:${it!.id}/${ad}`, kind: 'eşya', name: `${it!.katalog?.tr ?? itemName} kancası: ${ad} (${tur})`, passive: tur === 'koruma',
      reason: tur === 'tepki' || tur === 'olumdenDon' || tur === 'kaynakYenile' ? 'koşul oluşmuyor' : 'yapay zekâ seçmiyor', match: (u) => textHas(u, ad) });
  }
}

// ---------- savaşlar ----------
interface Tally { battles: number; times: number }
const tally = new Map<string, Tally>();
const extraKeys = new Map<string, string>();
let wins = 0, rounds = 0, dead = 0;
const dump: string[] = [];
const sideOf = (s: BattleState, id: string) => { const c = s.combatants[id]; return c ? homeSide(c) : '?'; };
for (const sid of scenarios) {
  const base = SCENARIOS.find((s) => s.id === sid);
  if (!base) throw new Error(`senaryo yok: ${sid}`);
  const sc = { ...base, byLevel: { ...base.byLevel, [level]: row.normal } };
  for (let i = 0; i < runs; i++) {
    const rng = seeded(1 + i);
    let state: BattleState = setupBattle(sc, rng, level);
    const B = Object.values(state.combatants).find((c) => c.bossProfil?.zihinAtlama) ?? Object.values(state.combatants).find((c) => c.bossProfil);
    if (!B) throw new Error('boss savaşta yok');
    if (i === 0 && sid === scenarios[0]) addRuntimePowers(B);
    const seen = new Map<string, number>();
    const lrStart = B.resources.legendaryResistance ?? 0;
    const doDump = i === 0 && sid === scenarios[0];
    const log = (s: string) => { if (doDump) dump.push(s); };
    const note = (u: Use) => { for (const p of powers) if (p.match(u)) seen.set(p.key, (seen.get(p.key) ?? 0) + 1); };
    const textsOf = (e: BattleEvent): string[] => Object.values(e as unknown as Record<string, unknown>).filter((v): v is string => typeof v === 'string');
    const onEvents = (events: BattleEvent[], before: BattleState) => {
      for (const e of events) {
        const mine = ('actorId' in e && e.actorId === B.id) || ('jumperId' in e && e.jumperId === B.id) || (e.type === 'phase_changed' && e.targetId === B.id);
        if (mine) note({ ev: e, text: textsOf(e) });
        if (doDump) {
          const rel = mine || ('targetId' in e && e.targetId === B.id) || e.type === 'save_resolved' || e.type === 'mind_window' || e.type === 'battle_finished' || e.type === 'turn_ended'
            || (e.type === 'attack_resolved' && (sideOf(before, e.actorId) !== sideOf(before, e.targetId) ? e.targetId === B.id : true));
          if (rel) {
            let t = describeEvent(e, before);
            if (e.type === 'turn_ended') t = `— tur ${e.round}, sıra: ${before.combatants[e.nextActorId]?.name ?? e.nextActorId}`;
            if (t) log(`  ${t}`);
          }
        }
      }
    };
    log(`Savaş: ${sid}, tohum ${1 + i}, ${party} ${level}. seviye; sıra: ${state.order.map((id) => state.combatants[id]?.name).join(' → ')}`);
    onEvents(lastSetupEvents(), state);
    const maxRounds = roundLimit(level);
    for (let g = 0; g < 4000 && state.status === 'active' && state.round <= maxRounds; g++) {
      const a = currentActorId(state);
      for (let st = 0; st < 40; st++) {
        const cmd = chooseCommand(state);
        const before = state;
        const r = execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), rng);
        if (!r.ok || cmd.type === 'end_turn') { if (r.ok) { onEvents(r.events, before); state = r.state; } break; }
        if ('actorId' in cmd && cmd.actorId === B.id) {
          note({ cmd, text: [cmd.type, ...('spellName' in cmd ? [cmd.spellName] : []), ...('feature' in cmd ? [String(cmd.feature)] : [])] });
          log(`  » ${B.name} komut: ${cmd.type}${'spellName' in cmd ? ` ${cmd.spellName}` : ''}${'feature' in cmd ? ` ${cmd.feature}` : ''}${'targetId' in cmd && cmd.targetId ? ` → ${before.combatants[cmd.targetId as string]?.name}` : ''}`);
        }
        onEvents(r.events, before);
        state = r.state;
        if (state.status !== 'active' || currentActorId(state) !== a) break;
      }
      if (state.status === 'active' && currentActorId(state) === a) {
        const before = state;
        const r = execute(state, { type: 'end_turn', actorId: a }, contextFor(state, a), rng);
        if (!r.ok) break;
        onEvents(r.events, before);
        state = r.state;
      }
    }
    const end = state.combatants[B.id] as Combatant;
    const lrUsed = lrStart - (end.resources.legendaryResistance ?? 0);
    if (lrUsed > 0) seen.set('lr', lrUsed);
    for (const [k, n] of seen) { const t = tally.get(k) ?? { battles: 0, times: 0 }; t.battles++; t.times += n; tally.set(k, t); }
    if (state.winner === 'party') wins++;
    rounds += state.round;
    dead += Object.values(state.combatants).filter((c) => homeSide(c) === 'party' && !c.summon && !c.civilian && c.life === 'dead').length;
    if (doDump) log(`Sonuç: ${state.status === 'finished' ? (state.winner === 'party' ? 'parti kazandı' : 'boss kazandı') : 'tur sınırı'}, tur ${state.round}, ${B.name} HP ${end.hp}/${end.maxHp}.`);
  }
}

/** Savaşçıdan çıkan güçler (düğmeler, tepkiler, zihin, efsanevi, Faz 2, LR, silah). */
function addRuntimePowers(B: Combatant): void {
  for (const f of B.features ?? []) if (!powers.some((p) => p.key === `düğme:${f.key}`)) powers.push({ key: `düğme:${f.key}`, kind: 'düğme', name: `${f.name} (${f.type})`, reason: 'yapay zekâ seçmiyor', match: (u) => u.cmd?.type === 'use_feature' && u.cmd.feature === f.key });
  for (const r of B.reactions ?? []) powers.push({ key: `tepki:${r.id}`, kind: 'tepki', name: r.name, reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'reaction_used' && u.ev.name === r.name });
  const z = B.bossProfil?.zihinAtlama;
  if (z) {
    powers.push({ key: 'zihin:atla', kind: 'zihin', name: `${z.ad?.tr ?? 'Zihin Atlama'}: zincir atlaması (DC ${z.dc} ${z.yetenek.toUpperCase()})`, reason: 'yapay zekâ seçmiyor', match: (u) => u.ev?.type === 'mind_jump' && !u.ev.acilis });
    powers.push({ key: 'zihin:basari', kind: 'zihin', name: `${z.ad?.tr ?? 'Zihin Atlama'}: başarılı atlama (konağa geçiş)`, reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'mind_jump' && !u.ev.acilis && u.ev.success });
    powers.push({ key: 'zihin:don', kind: 'zihin', name: 'Bedene dönüş', reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'mind_returned' });
    if (z.acilis) {
      powers.push({ key: 'zihin:acilis', kind: 'zihin', name: 'Açılış hamlesi (bonus eylem)', reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'mind_jump' && !!u.ev.acilis });
      powers.push({ key: 'zihin:acilis-ok', kind: 'zihin', name: "Açılış hamlesi başarılı (hedefin save'i tutmadı; zihin konakta başladı)", reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'mind_jump' && !!u.ev.acilis && u.ev.success });
    }
  }
  for (const a of B.bossProfil?.efsanevi?.actions ?? []) powers.push({ key: `efsanevi:${a.id}`, kind: 'efsanevi', name: `${a.tr} (${a.kind})`, reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'legendary_used' && u.ev.actionId === a.id });
  if (B.bossProfil?.faz2) powers.push({ key: 'faz2', kind: 'faz', name: `Faz 2 (geçici can ${B.bossProfil.faz2.geciciCan ?? '—'})`, reason: 'koşul oluşmuyor', match: (u) => u.ev?.type === 'phase_changed' });
  if (B.bossProfil?.lr) powers.push({ key: 'lr', kind: 'LR', name: `Legendary Resistance (${B.bossProfil.lr}/gün)`, reason: 'koşul oluşmuyor', match: () => false });
  for (const w of B.weaponOptions ?? []) powers.push({ key: `silah:${w.label}`, kind: 'silah', name: `${w.label} saldırısı`, reason: 'yapay zekâ seçmiyor', match: (u) => u.cmd?.type === 'attack' && u.cmd.option.label === w.label });
  void extraKeys; void classData;
}

// ---------- rapor ----------
const N = runs * scenarios.length;
const lines: string[] = [];
const fikstur = source !== 'icerik';
lines.push('# MORA-TAM-GUC: zihin atlayan bossun bütün güçleri ve kullanımı');
lines.push('');
if (fikstur) {
  lines.push('> ## ⚠ BU ÖLÇÜMDE `icerik/` YOK');
  lines.push('> Bulut ortamında yerel `icerik/` klasörü yok: alt sınıflar test fikstüründen (SRD 12) yüklendi. Bossun paket alt sınıfları ve');
  lines.push('> bütün özellikleri savaşta yok; sonuçlar bossu olduğundan zayıf gösterir. Eksik kalanlar:');
  for (const m of missing) lines.push(`> - ${m}`);
  lines.push('> Yerelde (`icerik/` varken) aynı ölçüm tek komutla (PowerShell):');
  lines.push('> ```powershell');
  lines.push(`> npx vite-node src/sim/moraTamGuc.ts -- ${runs} --seviye ${level} --parti ${party} --senaryo ${scenarios.join(',')} --boss ${bossId} --yaz harita/belgeler/MORA-TAM-GUC.md`);
  lines.push('> ```');
} else {
  lines.push(`Alt sınıflar yerel \`icerik/\` klasöründen yüklendi.${missing.length ? ` Yine de eksik: ${missing.join('; ')}` : ''}`);
}
lines.push('');
lines.push(`Kurulum: \`npx vite-node src/sim/moraTamGuc.ts -- ${runs} --seviye ${level} --parti ${party} --senaryo ${scenarios.join(',')} --boss ${bossId}\` (`
  + `\`data/sim-boss.json\` \`${bossId}\` satırı, eşliksiz, Normal; tohum 1–${runs}; iki taraf yapay zekâ). Kural sürümü güncel.`);
lines.push('');
lines.push(`Sonuç: parti kazanımı %${Math.round((100 * wins) / N)} (${wins}/${N}), ort. tur ${(rounds / N).toFixed(1).replace('.', ',')}, ölen karakter / savaş ${(dead / N).toFixed(2).replace('.', ',')}.`);
lines.push('');
lines.push('## 1–2. Güçler ve kullanım');
lines.push('');
lines.push('Sayım: kullanıldığı savaş sayısı ve savaş başına kullanım (bütün savaşlar üzerinden). Pasif güçler (her zaman açık) sayılmaz. Eşya kancası satırları bossun olay metinlerinde güç adının geçtiği sayıdır (aynı adlı efsanevi eylem de sayılır: Yüzyıllık Ninni hem eşya düğmesi hem efsanevi eylem).');
lines.push('');
lines.push('| Tür | Güç | Not | Savaş | Savaş başına |');
lines.push('|---|---|---|---|---|');
const used = powers.filter((p) => tally.has(p.key));
for (const p of used) { const t = tally.get(p.key)!; lines.push(`| ${p.kind} | ${p.name} | ${p.note ?? ''} | ${t.battles}/${N} | ${(t.times / N).toFixed(2).replace('.', ',')} |`); }
lines.push('');
lines.push('### Pasif (her zaman açık; kullanım sayılmaz)');
lines.push('');
for (const p of powers.filter((x) => x.passive && !tally.has(x.key))) lines.push(`- ${p.kind}: ${p.name}${p.note ? ` (${p.note})` : ''}`);
lines.push('');
lines.push('### Hiç kullanılmayanlar (neden otomatik sınıflandı: veri durumu, güç türü)');
lines.push('');
const unused = powers.filter((p) => !p.passive && !tally.has(p.key));
for (const r of [...new Set(unused.map((p) => p.reason ?? '?'))]) {
  lines.push(`- **${r}**: ${unused.filter((p) => p.reason === r).map((p) => `${p.name}`).join('; ')}`);
}
if (missing.length) lines.push(`- **icerik yok**: ${missing.join('; ')}`);
lines.push('');
lines.push('## 3. Tek savaşın tur tur dökümü (ilk tohum)');
lines.push('');
lines.push('```');
lines.push(...dump);
lines.push('```');
const text = lines.join('\n') + '\n';
if (out) { const { writeFileSync } = await import('node:fs'); writeFileSync(out, text); console.log(`yazıldı: ${out}`); } else console.log(text);
