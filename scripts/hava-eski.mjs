// Görev HAVA-H3 (kural sürümü 125): haritaların kendi hava kurallarını ve hava amaçlı efektlerini harita verisinden çıkarıp
// data/hava-eski.json'a taşır (eski kayıt/replay, kural sürümü < 125, bunları oradan okur). İdempotent: taşınmış girdi
// yeniden yazılmaz, haritada hava kalmadıysa dosya değişmez. Harita üreticileri (scripts/*-haritalar.py, k28b-mekanikler.py,
// k22-col-mekanikler.py) yeniden çalıştırılırsa bu betik ardından çalıştırılmalı: node scripts/hava-eski.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HAVA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hava.json'), 'utf8'));
const RULES = new Set(HAVA.eski.kurallar);
const WIND_WITH = new Set(HAVA.eski.ruzgarBagli);
const EFFECTS = new Set(HAVA.eski.efektler);
const OUT = path.join(ROOT, 'data/hava-eski.json');
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { kurallar: {}, efektler: {} };
const out = { _aciklama: 'Görev HAVA-H3: haritalardan taşınan eski hava kuralları ve efektleri (anahtar "<harita kimliği>/<varyant>"; `sira` varyant listesindeki eski yeri). Yalnız kural sürümü < 125 savaşta okunur (src/map/havaEski.ts). Elle düzenlenmez: node scripts/hava-eski.mjs.', kurallar: { ...old.kurallar }, efektler: { ...old.efektler } };
// Görev HAVA-H3-EK: artık hava sayılmayan efekt türleri (`data/hava.json` `eski.efektler` dışında kalan: Volkan/Lav Salonu
// kıvılcımı `sparks`) taşınmış listeden düşer; harita verisindeki yerlerine bir kez elle geri kondu (origin/birlesik'ten).
for (const [key, list] of Object.entries(out.efektler)) {
  const keep = list.filter((e) => EFFECTS.has(e.efekt.type));
  if (keep.length) out.efektler[key] = keep; else delete out.efektler[key];
}

const files = fs.readdirSync(path.join(ROOT, 'harita'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'belgeler' && d.name !== '_ortak')
  .flatMap((d) => fs.readdirSync(path.join(ROOT, 'harita', d.name)).filter((f) => f.endsWith('.json')).map((f) => path.join(ROOT, 'harita', d.name, f)));
let moved = 0;
// HAVA-ESKI-DUZELT: aynı harita+varyant için aynı kural/efekt (JSON eşitliği) zaten taşınmışsa ikinci kez eklenmez
// (harita üreticileri yeniden çalışıp hava girdisini geri koyduğunda eskiden yinelenmiş kayıt yazılıyordu).
const sameAs = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const addNew = (list, items, field) => [...list, ...items.filter((t) => !list.some((o) => sameAs(o[field], t[field])))];
for (const f of files.sort()) {
  const raw = fs.readFileSync(f, 'utf8');
  const map = JSON.parse(raw);
  let changed = false;
  let text = raw;
  (map.variants ?? []).forEach((v, vi) => {
    const key = `${map.id}/${v.id}`;
    const rules = v.rules ?? [];
    const weatherWind = rules.some((r) => WIND_WITH.has(r.id));
    const take = rules.map((r, i) => ({ sira: i, kural: r })).filter(({ kural: r }) => RULES.has(r.id) || (r.id === 'wind' && weatherWind));
    if (take.length) {
      const before = (out.kurallar[key] ?? []).length;
      out.kurallar[key] = addNew(out.kurallar[key] ?? [], take, 'kural');
      moved += out.kurallar[key].length - before;
      for (const t of [...take].reverse()) text = removeAt(text, ['variants', vi, 'rules'], t.sira);
      changed = true;
    }
    const effs = v.effects ?? [];
    const takeE = effs.map((e, i) => ({ sira: i, efekt: e })).filter(({ efekt: e }) => EFFECTS.has(e.type));
    if (takeE.length) {
      const before = (out.efektler[key] ?? []).length;
      out.efektler[key] = addNew(out.efektler[key] ?? [], takeE, 'efekt');
      moved += out.efektler[key].length - before;
      for (const t of [...takeE].reverse()) text = removeAt(text, ['variants', vi, 'effects'], t.sira);
      changed = true;
    }
  });
  if (changed) {
    const back = JSON.parse(text);
    if (back.variants.some((v, vi) => JSON.stringify(v.rules ?? []) !== JSON.stringify((map.variants[vi].rules ?? []).filter((r) => !(out.kurallar[`${map.id}/${v.id}`] ?? []).some((t) => JSON.stringify(t.kural) === JSON.stringify(r)))))) throw new Error(`${f}: çıkarma doğrulanamadı`);
    fs.writeFileSync(f, text);
  }
}
// Biçimi koruyan çıkarma: harita dosyaları farklı biçimlerde (satır içi diziler); yalnız çıkan öğenin metni silinir.
function parseSpans(src) {
  let i = 0;
  const ws = () => { while (/\s/.test(src[i])) i++; };
  function val() {
    ws();
    const start = i; const ch = src[i];
    if (ch === '{' || ch === '[') {
      const close = ch === '{' ? '}' : ']'; i++; const kids = []; const keys = [];
      ws();
      if (src[i] === close) { i++; return { start, end: i, kids, keys }; }
      for (;;) {
        ws();
        if (ch === '{') { const k = val(); keys.push(JSON.parse(src.slice(k.start, k.end))); ws(); i++; }
        kids.push(val()); ws();
        if (src[i] === ',') { i++; continue; }
        i++; return { start, end: i, kids, keys };
      }
    }
    if (ch === '"') { i++; while (src[i] !== '"') { if (src[i] === '\\') i++; i++; } i++; return { start, end: i }; }
    while (i < src.length && !/[\s,\]\}]/.test(src[i])) i++;
    return { start, end: i };
  }
  return val();
}
function child(n, key) { return n.kids[n.keys.indexOf(key)]; }
function removeAt(src, path, idx) {
  let n = parseSpans(src);
  for (const k of path) n = typeof k === 'number' ? n.kids[k] : child(n, k);
  const e = n.kids; const k = idx;
  if (e.length === 1) return src.slice(0, n.start + 1) + src.slice(n.end - 1);
  if (k < e.length - 1) return src.slice(0, e[k].start) + src.slice(e[k + 1].start);
  return src.slice(0, e[k - 1].end) + src.slice(e[k].end);
}

const sortObj = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
out.kurallar = sortObj(out.kurallar); out.efektler = sortObj(out.efektler);
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`hava-eski: ${moved} girdi taşındı; kural ${Object.keys(out.kurallar).length} varyant, efekt ${Object.keys(out.efektler).length} varyant.`);
