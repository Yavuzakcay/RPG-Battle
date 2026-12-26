/**
 * Görev KUSANMA: kural sürümü 203 ↔ 204'te saldırı ya da AC sayısı değişen hazır karakterler, kâğıt düşmanlar, bosslar ve sim partileri;
 * Akın ödülünün sınıf başına uygunluğu. `npx vite-node scripts/kusanma-rapor.ts [--kuru]` → harita/belgeler/KUSANMA-RAPOR.md (elle düzenlenmez).
 */
import fs from 'node:fs';
import ilk from '../data/ilk-savas.json';
import { armor, items, loadClassData, loadMonsters } from '../src/data';
import { loadSimContent } from '../src/sim/simIcerik';

await Promise.all([loadClassData(), loadMonsters()]);
await loadSimContent();
const { combatantFromSheet, setDefaultRuleVersion } = await import('../src/battle/create');
const { kartSecenekleri } = await import('../src/battle/weapons');
const { KUSANMA_VERSION } = await import('../src/battle/kusanmaSurum');
const { kagitBosslar } = await import('../src/app/sheetFoe');
const { partyAt, PARTY_KINDS } = await import('../src/sim/balance');
const { demoCharacters } = await import('../src/screens/fixtures');
const { esyaUygun, odulHavuzu } = await import('../src/app/akinOdul');
const { eligibleWeaponsOf, bindableItem } = await import('../src/rules/itemBinding');
const { eskidenKusan } = await import('../src/rules/kusanma');
const { blankCharacter } = await import('../src/rules/builder');
const { itemKind } = await import('../src/rules/itemCategory');
const { attunementCount, bareScores, classLockMet, deriveStats, maxAttuned, requirementMet } = await import('../src/rules/stats');
const { takmaEngeli } = await import('../src/rules/takmaKosulu');
type Sheet = import('../src/rules/stats').CharacterSheet;
type Item = import('../src/data').Item;

interface Ozet { ac: number; saldiri: Map<string, string> }
function ozet(sheet: Sheet, surum: number, dusman: boolean): Ozet {
  setDefaultRuleVersion(surum);
  const c = combatantFromSheet(sheet, { id: 'x', ownerId: dusman ? '' : 'x', ...(dusman ? { side: 'enemies' as const } : {}) });
  const list = [...kartSecenekleri(c.weaponOptions), ...(c.offHandOption ? [c.offHandOption] : [])].filter((o) => o.weaponId !== 'unarmed-strike');
  const ek = (id: string | undefined) => (c.itemHits ?? []).filter((h) => !h.ammo && (h.bound !== undefined ? h.bound : h.weaponId ?? id) === id).map((h) => ` +${h.dice} ${h.type}${h.replaceType || h.forceType ? ' (tür)' : ''}`).join('');
  return { ac: c.ac, saldiri: new Map(list.map((o) => [o.label, `${o.attackBonus >= 0 ? '+' : ''}${o.attackBonus}, ${o.damage} ${o.damageType}${ek(o.weaponId)}`])) };
}
type Satir = { ne: string; once: string; sonra: string };
/** `ayrilan`: eski satırın sayısı aynen büyülü silahın kendi satırında, düz taban silah bonussuz ayrı satır. `degisen`: sayının kendisi değişti. */
function fark(sheet: Sheet, dusman = false): { ayrilan: Satir[]; degisen: Satir[] } {
  const a = ozet(sheet, KUSANMA_VERSION - 1, dusman), b = ozet(sheet, KUSANMA_VERSION, dusman);
  const ayrilan: Satir[] = [], degisen: Satir[] = [];
  if (a.ac !== b.ac) degisen.push({ ne: 'AC', once: String(a.ac), sonra: String(b.ac) });
  const yeni = new Map([...b.saldiri].filter(([k]) => !a.saldiri.has(k)));
  for (const [k, v] of a.saldiri) {
    if (b.saldiri.get(k) === v) continue;
    const kendi = [...yeni].find(([, x]) => x === v)?.[0];
    if (kendi) { yeni.delete(kendi); ayrilan.push({ ne: `${k} → ${kendi}`, once: v, sonra: v }); } else degisen.push({ ne: k, once: v, sonra: b.saldiri.get(k) ?? '—' });
  }
  for (const [k, v] of yeni) { const eski = [...a.saldiri].find(([, x]) => x === v)?.[0]; if (eski) ayrilan.push({ ne: `${eski} → ${k}`, once: v, sonra: v }); else degisen.push({ ne: k, once: '—', sonra: v }); }
  return { ayrilan, degisen };
}

const bolum = (baslik: string, list: Array<[string, Sheet, boolean?, number?]>): string[] => {
  const tablo = { ayrilan: new Map<string, number[]>(), degisen: new Map<string, number[]>() };
  const kim = { ayrilan: new Set<string>(), degisen: new Set<string>() };
  for (const [ad, s, d, lv] of list) {
    const f = fark(s, d);
    for (const t of ['ayrilan', 'degisen'] as const) for (const x of f[t]) {
      kim[t].add(ad);
      const key = t === 'ayrilan' ? `| ${ad} | ${x.ne} |` : `| ${ad} | ${x.ne} | ${x.once} | ${x.sonra} |`;
      tablo[t].set(key, [...(tablo[t].get(key) ?? []), ...(lv ? [lv] : [])]);
    }
  }
  const lvs = (l: number[]) => (l.length ? ` ${l[0] === l[l.length - 1] ? l[0] : `${l[0]}–${l[l.length - 1]}`} |` : ' |');
  const out = [`## ${baslik}`, '', `${list.length} kâğıt karşılaştırıldı.`, ''];
  if (tablo.degisen.size) out.push('**Sayısı değişen:**', '', '| Kim | Ne | 203 | 204 | Seviye |', '|---|---|---|---|---|', ...[...tablo.degisen].map(([k, l]) => k + lvs(l)), '');
  else out.push('Sayısı değişen yok.', '');
  if (tablo.ayrilan.size) out.push('**Sayı aynı, satır ayrıldı** (büyülü silah kendi adıyla ayrı satır; düz taban silah da bonussuz duruyor):', '', '| Kim | Eski satır → yeni satır | Seviye |', '|---|---|---|', ...[...tablo.ayrilan].map(([k, l]) => k + lvs(l)), '');
  return out;
};
const seviyeler = Array.from({ length: 20 }, (_, i) => i + 1);
const sim: Array<[string, Sheet, boolean, number]> = [];
const gorulen = new Set<string>();
for (const k of Object.keys(PARTY_KINDS)) for (const lv of seviyeler) {
  let p: Sheet[]; try { p = partyAt(lv, k); } catch { continue; }
  // Aynı üye birçok partide: bir kez. Eşyası olmayan sayfa değişemez, yine de sayılır.
  for (const s of p) { const key = JSON.stringify(s); if (!gorulen.has(key)) { gorulen.add(key); sim.push([`${s.name} (${k})`, s, false, lv]); } }
}

// Akın: ödül havuzunun sınıf başına uygunluğu (9. seviye a2-klasik/a2-karma/boss-hedef üyeleri).
const YUVA_TUR: Record<string, string> = { 'ağır': 'heavy', orta: 'medium', hafif: 'light', 'zırhsız': 'none' };
/** 203'teki kural (karşılaştırma için kopya). */
function eskiUygun(s: Sheet, it: Item): boolean {
  const sheet = { ...s, kusanmaKapali: true as const };
  if (sheet.itemNames.includes(it.name) || !classLockMet(it, sheet) || takmaEngeli(sheet, it)) return false;
  if (it.attunement && attunementCount([...sheet.itemNames, it.name], sheet) > maxAttuned(sheet)) return false;
  if (it.aile && sheet.itemNames.some((n) => { const x = items.find((i) => i.name === n); return !!x?.aile && x.katalog?.tur === it.katalog?.tur; })) return false;
  if (it.requires && !requirementMet(it, bareScores(sheet))) return false;
  if (bindableItem(it.name) && eligibleWeaponsOf(sheet, it.name).length === 0) return false;
  const kind = itemKind(it);
  if (kind === 'kalkan' && !sheet.shield) return false;
  if (kind === 'zirh') {
    const giyilen = armor.find((a) => a.name === sheet.armorName)?.type ?? 'none';
    const tur = it.katalog ? YUVA_TUR[it.katalog.yuva] : undefined;
    if (it.katalog ? tur !== giyilen : giyilen === 'none') return false;
  }
  if (it.spells?.length || it.bonus?.spell || it.bonus?.spellAttack || it.bonus?.spellDc) return deriveStats(sheet).spellSaveDc !== null;
  return true;
}
setDefaultRuleVersion(KUSANMA_VERSION);
const havuz = odulHavuzu();
const siniflar = new Map<string, Sheet>();
for (const k of Object.keys(PARTY_KINDS)) { try { for (const s of partyAt(9, k)) if (!s.classes && !siniflar.has(s.classId)) siniflar.set(s.classId, s); } catch { /* seviye verisi yok */ } }
const akin = [...siniflar].sort(([a], [b]) => (a < b ? -1 : 1)).map(([cls, s]) => {
  const say = (f: (s: Sheet, it: Item) => boolean) => { const l = havuz.filter((it) => f(s, it)); const n = (k: string) => l.filter((it) => itemKind(it) === k).length; return [l.length, n('silah'), n('zirh'), n('kalkan')]; };
  const a = say(eskiUygun), b = say(esyaUygun);
  return `| ${cls} | ${a[0]} → ${b[0]} | ${a[1]} → ${b[1]} | ${a[2]} → ${b[2]} | ${a[3]} → ${b[3]} |`;
});

// Eski karakterler (App'in bir kerelik geçişi `eskidenKusan`): AC'si düşen örnekler.
const ornek = (p: Partial<Sheet>): Sheet => ({ ...blankCharacter('x').sheet, name: 'Örnek', raceId: 'human', classId: 'fighter', level: 9, weapons: [], itemNames: [], shield: false,
  baseScores: { str: 16, dex: 14, con: 14, int: 10, wis: 10, cha: 10 }, ...p });
const ESKI: Array<[string, Sheet, string]> = [
  ['Plate Armor + Shadowknight Half Plate', ornek({ armorName: 'Plate Armor', itemNames: ['Shadowknight Half Plate'] }), 'İki zırh toplanıyordu (18 + 2); artık yalnız Shadowknight giyilir (16 + DEX 2)'],
  ['Plate Armor + Armor, +1 + Plate of Endurance', ornek({ armorName: 'Plate Armor', itemNames: ['Armor, +1', 'Plate of Endurance'] }), 'İki büyülü zırhın +1\'i birden sayılıyordu; artık biri giyilir (18 + 1)'],
  ['Chain Mail + Shield + Deflector Knight Shield + Walking Bastion Shield', ornek({ armorName: 'Chain Mail', shield: true, itemNames: ['Deflector Knight Shield', 'Walking Bastion Shield'] }), 'İki büyülü kalkanın bonusu birden sayılıyordu; artık tek kalkan (2 + 2)'],
];
const eskiler = ESKI.map(([ad, s, neden]) => {
  const eski = deriveStats({ ...s, kusanmaKapali: true }).ac, g = eskidenKusan(s);
  return `| ${ad} | ${eski} → ${deriveStats(g.sheet).ac} | ${neden} | ${[g.sheet.armorName, ...g.sheet.itemNames].join(', ')} | ${(g.sheet.canta ?? []).join(', ') || '—'} |`;
});

const md = ['# KUSANMA: sayısı değişenler (203 → 204)', '',
  'Üreten: `npx vite-node scripts/kusanma-rapor.ts`. Saldırı satırı: saldırı bonusu, hasar ve o silahın isabet ekleri. Denge ayarı yapılmadı.', '',
  ...bolum('Kâğıt düşmanlar ve bosslar', kagitBosslar().map((k) => [k.id.replace('kagit:', ''), k.sheet, true] as [string, Sheet, boolean])),
  ...bolum('Hazır karakterler', [['İlk savaş eğitimi', (ilk as unknown as { karakter: Sheet }).karakter], ...demoCharacters().map((c) => [`Örnek: ${c.sheet.name}`, c.sheet] as [string, Sheet])]),
  ...bolum('Sim partileri (1–20. seviye)', sim),
  '## Eski karakterler: AC\'si düşenler', '', 'Fighter, 9. seviye, DEX 14. Hiçbir eşya silinmez; giyilmeyen çantada.', '',
  '| Eski donanım | AC | Neden | Kuşanılan (taban, eşya) | Çanta |', '|---|---|---|---|---|', ...eskiler, '',
  '## Akın ödülü uygunluğu', '', `Havuz ${havuz.length} eşya; 9. seviye sim üyesinin alabildikleri (203 kuralı → 204).`, '',
  '| Sınıf | Toplam | Silah | Zırh | Kalkan |', '|---|---|---|---|---|', ...akin, ''].join('\n');
if (process.argv.includes('--kuru')) console.log(md); else { fs.writeFileSync('harita/belgeler/KUSANMA-RAPOR.md', md); console.log(md.split('\n').length, 'satır'); }
