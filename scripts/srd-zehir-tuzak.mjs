/**
 * Görev SRD-KALAN: SRD 5.2.1 "Poison" (s. 197–198, 14 örnek zehir), "Example Traps" (s. 199–201, 8 tuzak) ve eyerler (s. 100) →
 * data/srd/poisons.json, data/srd/traps.json, data/srd/saddles.json (İngilizce metin; elle düzenlenmez). Oyun kayıtları
 * data/items-srd.json (`srd: "poisons:…"`, `"saddles:…"`) ve data/ornek-tuzaklar.json bunlara bağlanır.
 * Çalıştırma: node scripts/srd-zehir-tuzak.mjs
 */
import fs from 'node:fs';
import { paragraphs, readingLines } from './srd/pdf.mjs';

const slug = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lines = await readingLines(197, 201);
/** Başlıktan (`ad`) sonraki başlığa dek satırlar: h12/h14 başlıklı kayıtlar. */
const kayitlar = (bas, son) => {
  const a = lines.findIndex((l) => /^h/.test(l.kind) && l.text.trim() === bas);
  const b = son ? lines.findIndex((l, i) => i > a && /^h/.test(l.kind) && l.text.trim() === son) : lines.length;
  if (a < 0 || b < 0) throw new Error(`başlık yok: ${bas} / ${son}`);
  const out = [];
  for (const l of lines.slice(a + 1, b)) {
    if (/^h/.test(l.kind)) out.push({ name: l.text.trim(), page: l.page, body: [] });
    else if (out.length) out[out.length - 1].body.push(l);
  }
  return out;
};
const metin = (body) => paragraphs(body).map((p) => p.text.trim()).filter(Boolean);

const poisons = kayitlar('Sample Poisons', 'Traps').map((e) => {
  const m = /^(.+?) \(([\d,]+ GP)\)$/.exec(e.name);
  if (!m) throw new Error(`zehir başlığı: ${e.name}`);
  const p = metin(e.body).join(' ');
  const t = /^(Contact|Ingested|Inhaled|Injury) Poison\s*/.exec(p);
  if (!t) throw new Error(`zehir türü: ${e.name}: ${p.slice(0, 60)}`);
  return { id: slug(m[1]), name: m[1], cost: m[2], type: t[1].toLowerCase(), text: p.slice(t[0].length), source: { page: e.page, section: `Gameplay Toolbox > Poison > ${m[1]}` } };
});
const traps = kayitlar('Example Traps').map((e) => ({ id: slug(e.name), name: e.name, text: metin(e.body).join('\n'), source: { page: e.page, section: `Gameplay Toolbox > Traps > ${e.name}` } }));

const sayfa100 = await readingLines(100, 100);
const eb = sayfa100.findIndex((l) => l.kind === 'h14' && l.text.trim() === 'Saddles');
const s100 = metin(sayfa100.slice(eb + 1, sayfa100.findIndex((l, i) => i > eb && /^h/.test(l.kind)))).join(' ').replace(/\s+/g, ' ');
const eyer = /A saddle comes with.*?needed to use the saddle\. (A Military Saddle.*?mounted\.) (An Exotic Saddle.*?mount\.)/.exec(s100);
if (!eyer) throw new Error('eyer metni bulunamadı (s. 100)');
const ortak = /A saddle comes with.*?needed to use the saddle\./.exec(s100)[0];
const saddles = [['Military Saddle', '20 GP', 30, eyer[1]], ['Exotic Saddle', '60 GP', 40, eyer[2]]].map(([name, cost, weight, t]) => ({ id: slug(name), name, cost, weight, text: `${ortak} ${t}`,
  source: { page: 100, section: 'Equipment > Mounts and Vehicles > Saddles' } }));

if (poisons.length !== 14 || traps.length !== 8) throw new Error(`beklenen 14 zehir, 8 tuzak; bulunan ${poisons.length}, ${traps.length}: ${traps.map((t) => t.name)}`);
const yaz = (ad, icerik) => fs.writeFileSync(new URL(`../data/srd/${ad}`, import.meta.url), `${JSON.stringify({ source: 'docs/SRD_CC_v5.2.1.pdf', license: 'CC-BY-4.0', generatedBy: 'scripts/srd-zehir-tuzak.mjs', ...icerik }, null, 1)}\n`);
yaz('poisons.json', { poisons }); yaz('traps.json', { traps }); yaz('saddles.json', { saddles });
console.log(`${poisons.length} zehir, ${traps.length} tuzak, ${saddles.length} eyer`);
