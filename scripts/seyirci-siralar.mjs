// ARENA-SEYIRCI-SIRA: tribün poligonlarından başlangıç seyirci SIRALARI üretir (yalnız görünüm).
//   node scripts/seyirci-siralar.mjs [tribün…] [--zorla] [--kuru]
// Her poligon iki kenardan oluşur: ilk yarısı iç (arena) kenarı, ikinci yarısı ters sırada dış kenar; aynı sıradaki noktalar aynı
// açıda (eliptik halka yayları). Sıra = iki kenar arasında doğrusal ara değer: derinlik t (0 iç kenar, 1 dış kenar) için nokta
// i = iç[i] + t·(dış[i] − iç[i]). Sıralar iç kenardan `icPay`, dış kenardan `disPay` içeride, eşit aralıklı; sıra sayısı
// tribün kalınlığından (kalınlık / `satirPx`, en az `enAz`, en çok `enCok`). Parametreler tribün kaydının `siraUretimi` alanında;
// `siraUretimi.poligon.<id>` poligon başına ezer (`icPay`, `disPay`, `satirPx`…) ve sıranın uçlarını yay uzunluğu oranıyla kırpar
// (`basKirp`: ilk noktanın ucu, `sonKirp`: son noktanın ucu; basamağın bittiği yerde tünel/duvar bloğu olan uçlar).
// Çıktı data/seyirci.json `tribunler.<anahtar>.siralar` (elle düzenlenebilir: nokta listesi, tribün, derinlik). Var olan
// siralar --zorla olmadan EZİLMEZ (elle düzeltmeler korunur).
import fs from 'node:fs';

const VERI = 'data/seyirci.json';
const args = process.argv.slice(2);
const zorla = args.includes('--zorla'), kuru = args.includes('--kuru');
const secili = args.filter((a) => !a.startsWith('--'));
const VARSAYILAN = { icPay: 0.08, disPay: 0.14, satirPx: 40, enAz: 3, enCok: 5 };

/** Dosyanın elle biçimi: girinti 1, sayı dizileri ve nokta listeleri tek satır. */
export const jsonYaz = (v) => `${JSON.stringify(v, null, 1)
  .replace(/\[[^[\]{}]*\]/g, (m) => m.replace(/\s*\n\s*/g, ' ').replace('[ ', '[').replace(' ]', ']'))
  .replace(/\[(\s*\[[^[\]]*\],?)+\s*\]/g, (m) => m.replace(/\s*\n\s*/g, ' ').replace('[ ', '[').replace(' ]', ']'))}\n`;

/** Poligonu iç ve dış kenara ayır (iç kenar merkeze yakın yarı). */
export function kenarlar(noktalar, merkez) {
  const h = noktalar.length / 2;
  if (!Number.isInteger(h)) throw new Error(`tek sayıda nokta (${noktalar.length}); iç/dış kenar eşlenemez`);
  const a = noktalar.slice(0, h), b = noktalar.slice(h).reverse();
  const ort = (ps) => ps.reduce((t, [x, y]) => t + Math.hypot(x - merkez[0], y - merkez[1]), 0) / ps.length;
  return ort(a) <= ort(b) ? { ic: a, dis: b } : { ic: b, dis: a };
}

/** Polyline'ı yay uzunluğu oranıyla iki ucundan kırpar (ara noktaya doğrusal). */
export function kirp(ps, bas = 0, son = 0) {
  if (!(bas > 0) && !(son > 0)) return ps;
  const uz = [0];
  for (let i = 1; i < ps.length; i++) uz.push(uz[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
  const L = uz.at(-1), a = L * bas, b = L * (1 - son);
  const at = (d) => {
    let i = 1;
    while (i < ps.length - 1 && uz[i] < d) i++;
    const f = (d - uz[i - 1]) / ((uz[i] - uz[i - 1]) || 1);
    return [Math.round(ps[i - 1][0] + f * (ps[i][0] - ps[i - 1][0])), Math.round(ps[i - 1][1] + f * (ps[i][1] - ps[i - 1][1]))];
  };
  return [at(a), ...ps.filter((_, i) => uz[i] > a && uz[i] < b), at(b)];
}

export function siraUret(poligon, merkez, genel) {
  const p = { ...genel, ...(genel.poligon?.[poligon.id] ?? {}) };
  const { ic, dis } = kenarlar(poligon.noktalar, merkez);
  const kalinlik = ic.reduce((t, n, i) => t + Math.hypot(dis[i][0] - n[0], dis[i][1] - n[1]), 0) / ic.length;
  const sayi = Math.max(p.enAz, Math.min(p.enCok, Math.round(kalinlik / p.satirPx)));
  const out = [];
  for (let k = 0; k < sayi; k++) {
    const t = p.icPay + ((1 - p.icPay - p.disPay) * k) / Math.max(1, sayi - 1);
    out.push({
      id: `${poligon.id}-${k + 1}`, tribun: poligon.id, derinlik: Math.round(t * 1000) / 1000,
      noktalar: kirp(ic.map((n, i) => [Math.round(n[0] + t * (dis[i][0] - n[0])), Math.round(n[1] + t * (dis[i][1] - n[1]))]), p.basKirp, p.sonKirp),
    });
  }
  return { sayi, kalinlik, siralar: out };
}

function main() {
  const veri = JSON.parse(fs.readFileSync(VERI, 'utf8'));
  for (const [anahtar, t] of Object.entries(veri.tribunler)) {
    if (secili.length && !secili.includes(anahtar)) continue;
    if (t.siralar?.length && !zorla) { console.log(`${anahtar}: ${t.siralar.length} sıra zaten var (elle düzenlenmiş olabilir); ezmek için --zorla`); continue; }
    const p = { ...VARSAYILAN, ...(t.siraUretimi ?? {}) };
    t.siraUretimi = p;
    const merkez = t.merkez ?? [t.boyut[0] / 2, t.boyut[1] / 2];
    t.siralar = [];
    for (const pol of t.poligonlar) {
      const r = siraUret(pol, merkez, p);
      t.siralar.push(...r.siralar);
      console.log(`${anahtar} ${pol.id.padEnd(15)} kalınlık ${r.kalinlik.toFixed(0).padStart(4)} px → ${r.sayi} sıra`);
    }
  }
  if (!kuru) fs.writeFileSync(VERI, jsonYaz(veri));
}

if (process.argv[1] && import.meta.url === (await import('node:url')).pathToFileURL(process.argv[1]).href) main();
