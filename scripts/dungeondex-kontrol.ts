// Görev FUZYON-KUYRUK 4: Dungeondex taraması (yalnız ölçüm; veri ve arayüz değiştirmez).
//   npx vite-node scripts/dungeondex-kontrol.ts            → konsola özet
//   npx vite-node scripts/dungeondex-kontrol.ts -- --json <yol>  → ayrıntılı JSON (rapor harita/belgeler/DUNGEONDEX-KONTROL.md elle yazılır)
// Denetler: kategori sayıları, canavar kaynak dökümü, Game Master "Tüm canavarlar" farkı, Füzyon sekmesi, kartta özellik/eylem ve açıklama
// eksikleri (TR/EN), bağlantıların hedefi, görseli olmayan kayıtlar, kâğıt boss kartları (efsanevi, Faz 2, eşya, büyü, Zihin Bükücü).
import fs from 'node:fs';
import { FUZYON_KAYNAK, KADIM_KAYNAK, MUHUR_KAYNAK, YENI_KAYNAK, katalogMonsters, loadClassData, loadMonsters, monsters, selectableKatalogMonsters } from '../src/data';
import { loadLang, loadTrExtra, setLang } from '../src/i18n';

declare const process: { argv: string[] };
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra(), loadLang('en')]);
const icerik = await (await import('../src/sim/simIcerik')).loadSimContent();
const { buildDex, loadDexExtras, loadDexBosses, DEX_CATS, DEX_FUSION, DEX_TAB_KEY } = await import('../src/dungeondex/catalog');
type DexEntry = import('../src/dungeondex/catalog').DexEntry;
const gorsel = JSON.parse(fs.readFileSync('data/dungeondex-gorsel-esleme.json', 'utf8')) as { kategoriler: Record<string, Record<string, { ref?: string; durum?: string }>> };

const base = await loadDexExtras();
const bosslar = await loadDexBosses();
setLang('tr');
const tr = buildDex({ ...base, bosslar, mapNames: {} });
setLang('en');
const en = buildDex({ ...base, bosslar, mapNames: {} });
setLang('tr');

const out: Record<string, unknown> = { icerik };
out.sayilar = Object.fromEntries(DEX_CATS.map((c) => [c, tr[c].length]));
const kaynak = (id: string) => (monsters.some((m) => m.id === id) ? 'srd' : katalogMonsters.find((m) => m.id === id)?.kaynak ?? (bosslar.some((b) => b.id === id) ? 'kagit-boss' : '?'));
const dokum: Record<string, number> = {};
for (const e of tr.canavar) dokum[kaynak(e.id)] = (dokum[kaynak(e.id)] ?? 0) + 1;
out.canavarKaynak = dokum;
const gm = monsters.length + selectableKatalogMonsters().length;
out.gmTum = { toplam: gm, srd: monsters.length, yeni: selectableKatalogMonsters().filter((m) => m.kaynak === YENI_KAYNAK).length, fuzyon: selectableKatalogMonsters().filter((m) => m.kaynak === FUZYON_KAYNAK).length };
out.gmDisi = tr.canavar.filter((e) => !monsters.some((m) => m.id === e.id) && !selectableKatalogMonsters().some((m) => m.id === e.id)).map((e) => `${e.id} (${kaynak(e.id)})`);
out.katalogDexDisi = katalogMonsters.filter((m) => !tr.canavar.some((e) => e.id === m.id)).map((m) => `${m.id} (${m.kaynak})`);
out.fuzyonSekme = tr.canavar.filter((e) => e.f[DEX_TAB_KEY] === DEX_FUSION).length;
void KADIM_KAYNAK; void MUHUR_KAYNAK;

// Kart eksikleri.
const noDescTr = '—';
const sorun: Record<string, string[]> = { ozellikYok: [], aciklamaYokTr: [], aciklamaYokEn: [], betimlemeYokEn: [], gorselYok: [], kirikBag: [], bossEksik: [] };
const rowsOf = (e: DexEntry) => e.sections.flatMap((s) => s.rows);
for (const c of DEX_CATS) {
  const ids = new Set(tr[c].map((e) => e.id));
  void ids;
  for (const e of tr[c]) {
    for (const l of e.links) {
      if (l.filter) { if (!tr[l.cat].some((x) => (x.f[l.filter![0]] ?? '').split('|').includes(l.filter![1]))) sorun.kirikBag!.push(`${c}/${e.id} → ${l.cat} süzgeç ${l.filter.join('=')}`); continue; }
      if (l.id && !tr[l.cat].some((x) => x.id === l.id)) sorun.kirikBag!.push(`${c}/${e.id} → ${l.cat}/${l.id}`);
    }
    const g = gorsel.kategoriler[c]?.[e.id];
    if (c === 'canavar') {
      const src = e.img ?? (monsters.find((m) => m.id === e.id) ?? katalogMonsters.find((m) => m.id === e.id))?.avatar ?? `monsters/${e.id}.webp`;
      if (!fs.existsSync(`public/${src}`)) sorun.gorselYok!.push(`${c}/${e.id} (${src})`);
    } else if (!g || g.durum !== 'var' || (g.ref && !fs.existsSync(`public/${g.ref}`) && !fs.existsSync(`public/${g.ref}.webp`))) sorun.gorselYok!.push(`${c}/${e.id} (${g?.durum ?? 'eşleme yok'})`);
  }
}
const enOf = new Map(en.canavar.map((e) => [e.id, e]));
for (const e of tr.canavar) {
  const rows = rowsOf(e);
  if (!rows.length) sorun.ozellikYok!.push(`${e.id} (${kaynak(e.id)})`);
  for (const r of rows) {
    if (!r.text || (!r.text.tr && !r.text.ui) || r.text.ui === noDescTr || /henüz yok/i.test(r.text.ui ?? '')) sorun.aciklamaYokTr!.push(`${e.id}: ${r.name}`);
    else if (r.text.tr && !r.text.en) sorun.aciklamaYokEn!.push(`${e.id}: ${r.name}`);
  }
  const x = enOf.get(e.id);
  if (e.desc?.tr && !x?.desc?.en) sorun.betimlemeYokEn!.push(e.id);
}
// Kâğıt bosslar.
out.bosslar = bosslar.map((b) => {
  const e = tr.canavar.find((x) => x.id === b.id)!;
  const rows = rowsOf(e);
  const bilgi = { id: b.id, ad: b.name, cr: b.cr, ac: b.ac, hp: b.hp, lr: b.lr, efsanevi: b.legendary?.actions.length ?? 0, faz2: !!b.faz2, fazlar: b.fazlar?.length ?? 0,
    esya: b.items.length, buyu: b.spells.length, bag: e.links.length, satir: rows.map((r) => `${r.tag ?? ''}: ${r.name}`), zihin: b.zihin ?? null, img: b.img ?? null };
  if (!bilgi.efsanevi) sorun.bossEksik!.push(`${b.id}: efsanevi eylem yok`);
  if (!b.faz2 && !bilgi.fazlar) sorun.bossEksik!.push(`${b.id}: Faz 2 yok`);
  if (!bilgi.esya) sorun.bossEksik!.push(`${b.id}: eşya bağlı değil`);
  return bilgi;
});
out.sorun = Object.fromEntries(Object.entries(sorun).map(([k, v]) => [k, { sayi: v.length, liste: v }]));
// Kategori başına TR/EN açıklama kapsamı (kart gövdesi).
out.kapsam = Object.fromEntries(DEX_CATS.map((c) => {
  const enMap = new Map(en[c].map((e) => [e.id, e]));
  const trYok = tr[c].filter((e) => !e.desc?.tr && !e.desc?.ui && !e.summary?.ui).map((e) => e.id);
  const enYok = tr[c].filter((e) => e.desc?.tr && !enMap.get(e.id)?.desc?.en).map((e) => e.id);
  // Kart gövdesi açıklaması olmayan kategoride (tür, alt sınıf) metin satırlarda; satır başına TR/EN.
  const rows = tr[c].flatMap((e) => rowsOf(e).map((r) => ({ id: `${e.id}: ${r.name}`, r })));
  const satirTrYok = rows.filter(({ r }) => !r.text || (!r.text.tr && !r.text.ui) || /henüz yok/i.test(r.text.ui ?? '')).map((x) => x.id);
  const satirEnYok = rows.filter(({ r }) => r.text?.tr && !r.text.en).map((x) => x.id);
  return [c, { kartTrYok: trYok.length, enYok: enYok.length, enYokOrnek: enYok.slice(0, 12), satir: rows.length, satirTrYok: satirTrYok.length, satirTrYokOrnek: satirTrYok.slice(0, 12), satirEnYok: satirEnYok.length, satirEnYokOrnek: satirEnYok.slice(0, 12) }];
}));

const i = process.argv.indexOf('--json');
if (i >= 0 && process.argv[i + 1]) fs.writeFileSync(process.argv[i + 1]!, JSON.stringify(out, null, 1));
const kisa = { ...out, sorun: Object.fromEntries(Object.entries(sorun).map(([k, v]) => [k, { sayi: v.length, ornek: v.slice(0, 15) }])) };
console.log(JSON.stringify(kisa, null, 1));

// Kartta görünmeyen kayıt alanları: saldırısı satırlarda olmayan, efsanevi eylemi ya da Faz 2'si kartta olmayan canavarlar.
{
  const efs = JSON.parse(fs.readFileSync('data/efsanevi.json', 'utf8')) as { monsters: Record<string, { actions: unknown[] }> };
  const eks: Record<string, string[]> = { saldiriSatirdaYok: [], efsaneviKartta: [], faz2Kartta: [] };
  for (const e of tr.canavar) {
    const m = monsters.find((x) => x.id === e.id) ?? katalogMonsters.find((x) => x.id === e.id);
    if (!m) continue;
    const rows = rowsOf(e);
    const ad = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const names = new Set(rows.map((r) => ad(r.name)));
    const yok = (m.attacks ?? []).filter((a) => !names.has(ad(a.name)) && ![...names].some((n) => n.startsWith(ad(a.name)) || ad(a.name).startsWith(n)));
    if (yok.length) eks.saldiriSatirdaYok!.push(`${e.id} (${kaynak(e.id)}): ${yok.map((a) => a.name).join(', ')}`);
    if (efs.monsters[e.id]?.actions?.length && !rows.some((r) => /legendary|efsanevi/i.test(`${r.tag ?? ''} ${r.name}`))) eks.efsaneviKartta!.push(`${e.id} (${kaynak(e.id)})`);
    if (m.faz2 && !e.sections.some((s) => /faz|phase/i.test(s.title)) && !rows.some((r) => /faz|phase/i.test(`${r.name} ${r.text?.ui ?? ''}`))) eks.faz2Kartta!.push(`${e.id} (${kaynak(e.id)})`);
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(eks).map(([k, v]) => [k, { sayi: v.length, liste: v }])), null, 1));
}
