// Görev V2-HARITA A (Aşama 1): v2 ızgara önizlemesi. Çalıştırma:
//   npx vite-node scripts/v2-izgara.ts                       # bütün ızgaralar (harita/<bolge>/izgara/*.json)
//   npx vite-node scripts/v2-izgara.ts -- kale-taht-salonu   # yalnızca verilenler
//   ... -- --varyant gece                                    # ilk görsel yerine bu varyantın görseli (ad: <kimlik>-<varyant>-v2-izgara.png)
//   ... -- --cetvel <klasör>                                 # elle köşe/poligon okumak için 100 px cetvelli kopya (depo dışına)
//   ... -- --etiket                                          # her altıgene "sütun,satır" (1 tabanlı) yazar (elle veri girmek için)
//   npm run v2-izgara -- --tablo                             # yalnız harita/belgeler/V2-IZGARA.md tablosu (bütün ızgaralar; görsel okunmaz)
//   ... -- --ham <klasör>                                    # assets-ham kökü (yoksa depo kökü, sonra ana çalışma kopyası)
// Yazar: harita/<bolge>/onizleme/<kimlik>-v2-izgara.png (v1 geniş haritaların Gemini referansı `<ad>-izgara.png` ile çakışmasın) (görsel ≤ 1400 px genişliğe küçültülür, 256 renk PNG).
// Renkler: maske dışı koyu; içeride ince sarı çizgi; engel kırmızı, yarı engel turuncu, rampa camgöbeği (seviye yazılı),
// yükseklik mavi (seviye yazılı), derin su lacivert, sığ su açık mavi, uçurum mor, tahta zemin kahve, çıkış yeşil; elle çizilen poligonlar kesikli; köşe noktaları TL/TR/BR/BL.
// Görsel kaynakları depo dışı (assets-ham/harita-v2/); önizleme PNG'si depoya girer.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import { IZGARALAR, IZGARA_DOSYALARI } from '../src/map/izgara/veri';
import { izgaraHatalari } from '../src/map/izgara/dogrula';
import { izgaraModeli, type IzgaraVeri } from '../src/map/izgara/model';
import type { Nokta, Poligon } from '../src/map/izgara/geometri';
import { hamDosya, hamOlcek } from './lib/v2-ham';

const ROOT = path.join(import.meta.dirname ?? '.', '..');
const args = process.argv.slice(2);
const opt = (k: string): string | undefined => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const valued = new Set(['--varyant', '--cetvel', '--ham'].flatMap((k) => { const i = args.indexOf(k); return i >= 0 ? [i, i + 1] : []; }));
const want = args.filter((a, i) => !a.startsWith('--') && !valued.has(i));
const varyant = opt('--varyant');
const cetvel = opt('--cetvel');
const etiketHepsi = args.includes('--etiket');
const ZEMIN_RENK: Record<string, string> = { w: '#0a4cff', n: '#39c6ff', p: '#c98a3a' };
const GENISLIK = 1400; // önizleme boyutu: harita başına ≈ 0,6 MB

function hamKok(): string {
  const verilen = opt('--ham') ?? process.env.V2_HAM;
  const adaylar = [verilen, path.join(ROOT, 'assets-ham')];
  try {
    // Worktree'de assets-ham yok: ana çalışma kopyasınınkine bak.
    const ortak = execSync('git rev-parse --git-common-dir', { cwd: ROOT }).toString().trim();
    adaylar.push(path.join(path.resolve(ROOT, ortak), '..', 'assets-ham'));
  } catch { /* git yok */ }
  const k = adaylar.find((a) => a && fs.existsSync(path.join(a, 'harita-v2')));
  if (!k) throw new Error('assets-ham/harita-v2 bulunamadı (--ham <klasör> verin)');
  return k;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pts = (p: readonly Nokta[], k: number): string => p.map(([x, y]) => `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`).join(' ');

function svg(v: IzgaraVeri, w: number, h: number, k: number): string {
  const m = izgaraModeli(v);
  const o: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`];
  // Yazı boyu ortadaki altıgenin ekran çapından.
  const orta = m.hexKoseEkran({ col: Math.floor(v.izgara.sutun / 2), row: Math.floor(v.izgara.satir / 2) });
  const cap = Math.hypot((orta[0]?.[0] ?? 0) - (orta[3]?.[0] ?? 0), (orta[0]?.[1] ?? 0) - (orta[3]?.[1] ?? 0));
  const fs1 = Math.max(9, Math.min(14, 0.32 * cap * k));
  // Önce zemin, sonra yükseltilmiş ve rampa (önde çizilen sonra).
  const sira = [...m.hepsi()].sort((a, b) => (a.rampa ? 1 : 0) - (b.rampa ? 1 : 0) || a.seviye - b.seviye || a.ekran[1] - b.ekran[1]);
  for (const b of sira) {
    const p = pts(m.hexKoseEkran(b.hex), k);
    let fill = 'none', fo = 0, stroke = '#ffd84a', so = 0.55, sw = 1;
    if (!b.icerde) { fill = '#000'; fo = 0.5; stroke = '#000'; so = 0.25; }
    else if (b.engel) { fill = '#e02424'; fo = 0.45; stroke = '#ff6b6b'; so = 0.9; }
    else if (b.yariEngel) { fill = '#ff8a00'; fo = 0.4; stroke = '#ffb35c'; so = 0.9; }
    else if (b.rampa) { fill = '#00c8d8'; fo = 0.35; stroke = '#7ff4ff'; so = 0.95; sw = 1.4; }
    else if (b.seviye > 0) { fill = '#2f6bff'; fo = 0.22 + 0.12 * b.seviye; stroke = '#a9c3ff'; so = 0.9; }
    else if (ZEMIN_RENK[b.harf]) { fill = ZEMIN_RENK[b.harf] as string; fo = 0.3; }
    if (b.icerde && b.engel && b.harf === 'u') { fill = '#7a3cff'; stroke = '#c9a6ff'; }
    if (b.icerde && b.cikis) { fill = '#1fbf4a'; fo = 0.5; stroke = '#8dff9f'; so = 1; }
    o.push(`<polygon points="${p}" fill="${fill}" fill-opacity="${fo}" stroke="${stroke}" stroke-opacity="${so}" stroke-width="${sw}"/>`);
    if (b.icerde && (b.rampa || b.seviye > 0)) {
      const [x, y] = b.ekran;
      o.push(`<text x="${(x * k).toFixed(1)}" y="${(y * k + fs1 * 0.35).toFixed(1)}" font-family="Arial" font-size="${fs1.toFixed(1)}" font-weight="bold" fill="#fff" stroke="#000" stroke-width="0.6" text-anchor="middle">${Number.isInteger(b.seviye) ? b.seviye : b.seviye.toFixed(1)}</text>`);
    }
  }
  const kesik = (pol: Poligon, renk: string): void => { o.push(`<polygon points="${pts(pol, k)}" fill="none" stroke="${renk}" stroke-width="1.5" stroke-dasharray="6 4"/>`); };
  for (const p of v.maske ?? []) kesik(p, '#ffffff');
  for (const a of v.engeller ?? []) kesik(a.poligon, '#ff4d4d');
  for (const a of v.yariEngel ?? []) kesik(a.poligon, '#ffae42');
  for (const a of v.yukseklik ?? []) kesik(a.poligon, '#6f9bff');
  for (const a of v.cikis ?? []) kesik(a.poligon, '#5dff7a');
  for (const r of v.rampa ?? []) if (r.kose) kesik(r.kose, '#7ff4ff');
  // Kenar numaraları: üst sıra sütun, sol sütun satır (5'te bir).
  for (const b of m.hepsi()) {
    const { col, row } = b.hex;
    const etiket = etiketHepsi ? `${col + 1},${row + 1}` : row === 0 && (col + 1) % 5 === 0 ? `${col + 1}` : col === 0 && (row + 1) % 5 === 0 ? `${row + 1}` : '';
    if (!etiket || (!etiketHepsi && (b.rampa || b.seviye))) continue;
    const [x, y] = b.ekran;
    o.push(`<text x="${(x * k).toFixed(1)}" y="${(y * k + (etiketHepsi ? 12 : 4)).toFixed(1)}" font-family="Arial" font-size="${etiketHepsi ? 8 : 11}" fill="#fff" stroke="#000" stroke-width="0.5" text-anchor="middle">${etiket}</text>`);
  }
  ['TL', 'TR', 'BR', 'BL'].forEach((ad, i) => {
    const [x, y] = v.izgara.kose[i] as Nokta;
    o.push(`<circle cx="${x * k}" cy="${y * k}" r="6" fill="#ff00ff" stroke="#fff" stroke-width="2"/><text x="${x * k + 9}" y="${y * k - 7}" font-family="Arial" font-size="14" font-weight="bold" fill="#ff00ff" stroke="#fff" stroke-width="0.6">${ad}</text>`);
  });
  const oz = m.ozet();
  const satir = [
    `${esc(v.ad)} (${v.id}) · ${v.izgara.sutun}×${v.izgara.satir} · ${v.durum}`,
    `toplam ${oz.toplam} · içeride ${oz.icerde} · dışarıda ${oz.disarida} · yürünür ${oz.yurunur}`,
    `engel ${oz.engel} · yarı engel ${oz.yariEngel} · rampa ${oz.rampa} · yüksek ${oz.yuksek} · çıkış ${oz.cikis}`,
  ];
  o.push(`<rect x="8" y="${h - 70}" width="${Math.min(w - 16, 560)}" height="62" rx="6" fill="#000" fill-opacity="0.7"/>`);
  satir.forEach((s, i) => o.push(`<text x="16" y="${h - 50 + i * 19}" font-family="Arial" font-size="14" fill="#fff">${s}</text>`));
  o.push('</svg>');
  return o.join('');
}

function cetvelSvg(w: number, h: number, k: number, gw: number, gh: number): string {
  const o: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`];
  for (let x = 0; x <= gw; x += 100) o.push(`<line x1="${x * k}" y1="0" x2="${x * k}" y2="${h}" stroke="${x % 500 ? '#0ff' : '#f0f'}" stroke-opacity="${x % 500 ? 0.45 : 0.8}" stroke-width="1"/><text x="${x * k + 2}" y="12" font-family="Arial" font-size="11" fill="#fff" stroke="#000" stroke-width="0.4">${x}</text>`);
  for (let y = 0; y <= gh; y += 100) o.push(`<line x1="0" y1="${y * k}" x2="${w}" y2="${y * k}" stroke="${y % 500 ? '#0ff' : '#f0f'}" stroke-opacity="${y % 500 ? 0.45 : 0.8}" stroke-width="1"/><text x="2" y="${y * k - 2}" font-family="Arial" font-size="11" fill="#fff" stroke="#000" stroke-width="0.4">${y}</text>`);
  o.push('</svg>');
  return o.join('');
}

/** `harita/belgeler/V2-IZGARA.md`: ızgara başına bir satır, sayılar modelden. */
function tablo(): void {
  const o = ['# v2 ızgaraları', '', '`npm run v2-izgara -- --tablo` üretir, elle düzenlenmez. Veri `harita/<bolge>/izgara/<kimlik>.json`, önizleme `harita/<bolge>/onizleme/<kimlik>-v2-izgara.png`.',
    '', '- **Altıgen**: bütün ızgara; **içeride**: maske içi, yükseltinin altında kalmayan; **yürünür**: içeride ve engelsiz (yarı engel ve su dahil); **kopuk**: çıkıştan yürüyerek ulaşılamayan.',
    '- Bütün ızgaralar `taslak`: oyun bu veriyi henüz okumuyor.', '',
    '| Izgara | Bölge | v1 | Görseller | Boyut | Altıgen | İçeride | Engel | Yarı engel | Rampa | Yüksek | Çıkış altıgeni | Yürünür | Kopuk | Not |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  const t = { n: 0, toplam: 0, icerde: 0, yurunur: 0 };
  for (const v of [...IZGARALAR].sort((a, b) => a.bolge.localeCompare(b.bolge) || a.id.localeCompare(b.id))) {
    const m = izgaraModeli(v), z = m.ozet();
    t.n++; t.toplam += z.toplam; t.icerde += z.icerde; t.yurunur += z.yurunur;
    o.push(`| \`${v.id}\` ${v.ad} | ${v.bolge} | ${v.v1 ? `\`${v.v1}\`` : 'yeni'} | ${v.gorseller.map((g) => g.varyant).join(', ')} | ${v.izgara.sutun}×${v.izgara.satir} | ${z.toplam} | ${z.icerde} (%${Math.round((100 * z.icerde) / z.toplam)}) | ${z.engel} | ${z.yariEngel} | ${z.rampa} | ${z.yuksek} | ${z.cikis} | ${z.yurunur} | ${m.kopukHexler().length} | ${v.not ?? ''} |`);
  }
  o.push('', `Toplam ${t.n} ızgara, ${t.toplam} altıgen, ${t.icerde} içeride, ${t.yurunur} yürünür.`, '');
  fs.writeFileSync(path.join(ROOT, 'harita', 'belgeler', 'V2-IZGARA.md'), o.join('\n'));
  console.log(o[o.length - 2]);
}
if (args.includes('--tablo')) { tablo(); process.exit(0); }

const HAM = path.join(hamKok(), 'harita-v2');
const liste = IZGARALAR.filter((v) => want.length === 0 || want.includes(v.id));
if (liste.length === 0) throw new Error(`Izgara bulunamadı: ${want.join(', ') || '(hiç yok)'}`);
let hata = false;
for (const v of liste) {
  const yol = Object.entries(IZGARA_DOSYALARI).find(([, x]) => x === v)?.[0];
  const e = izgaraHatalari(v);
  if (e.length) { console.error(e.join('\n')); hata = true; continue; }
  const g = varyant ? v.gorseller.find((x) => x.varyant === varyant) : v.gorseller[0];
  if (!g) { console.error(`${v.id}: "${varyant}" varyant görseli yok`); hata = true; continue; }
  let src: string;
  try { src = hamDosya(HAM, g.dosya); } catch (e) { console.error(`${v.id}: görsel yok: ${(e as Error).message}`); hata = true; continue; }
  const meta = await sharp(src).metadata();
  // Hizasız görsel aynı oranda başka boyutta olabilir (önizleme zaten ilk görselin boyutuna örnekler); hizalıda boyut birebir.
  try { if (g.hiza ? meta.width !== g.boyut[0] || meta.height !== g.boyut[1] : (hamOlcek(meta.width!, meta.height!, g.boyut, g.dosya), false)) throw new Error(`görsel ${meta.width}×${meta.height}, veride ${g.boyut.join('×')}`); }
  catch (e) { console.error(`${v.id}: ${(e as Error).message}`); hata = true; continue; }
  const [gw, gh] = v.gorseller[0]!.boyut;
  const k = Math.min(1, GENISLIK / gw);
  const w = Math.round(gw * k), h = Math.round(gh * k);
  let taban = sharp(src).resize(w, h);
  if (g.hiza) {
    // Az kaymış varyant: ilk görselin çerçevesine yeniden örneklenir (ızgara ilk görselin pikselinde).
    const { olcek: [ox, oy], kayma: [kx, ky] } = g.hiza;
    const uW = Math.round(g.boyut[0] / ox), uH = Math.round(g.boyut[1] / oy), sol = Math.round(-kx / ox), ust = Math.round(-ky / oy);
    const buyuk = await sharp(src).resize(uW, uH, { fit: 'fill' }).extend({ left: Math.max(0, sol), top: Math.max(0, ust), right: Math.max(0, gw - uW) + Math.max(0, -sol), bottom: Math.max(0, gh - uH) + Math.max(0, -ust), extendWith: 'copy' }).toBuffer();
    taban = sharp(await sharp(buyuk).extract({ left: Math.max(0, -sol), top: Math.max(0, -ust), width: gw, height: gh }).toBuffer()).resize(w, h);
  }
  if (cetvel) {
    fs.mkdirSync(cetvel, { recursive: true });
    const c = path.join(cetvel, `${v.id}-cetvel.png`);
    await taban.clone().composite([{ input: Buffer.from(cetvelSvg(w, h, k, g.boyut[0], g.boyut[1])) }]).png().toFile(c);
    console.log('cetvel:', c);
  }
  const ad = varyant && varyant !== v.gorseller[0]?.varyant ? `${v.id}-${varyant}-v2-izgara.png` : `${v.id}-v2-izgara.png`;
  const out = path.join(ROOT, 'harita', v.bolge, 'onizleme', ad);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await taban.composite([{ input: Buffer.from(svg(v, w, h, k)) }]).png({ palette: true, colors: 256, quality: 80, effort: 8 }).toFile(out);
  const model = izgaraModeli(v), oz = model.ozet();
  const kopuk = model.kopukHexler();
  if (kopuk.length) console.log(`  kopuk (çıkıştan ulaşılamıyor) ${kopuk.length}: ${kopuk.map((o) => `${o.col + 1},${o.row + 1}`).join(' ')}`);
  if (model.tutmayan.length) console.log(`  hex tutmuyor: ${model.tutmayan.join(', ')}`);
  console.log(`${yol} → ${path.relative(ROOT, out)} (${Math.round(fs.statSync(out).size / 1024)} kB) ${v.izgara.sutun}×${v.izgara.satir}: içeride ${oz.icerde}/${oz.toplam}, engel ${oz.engel}, yarı ${oz.yariEngel}, rampa ${oz.rampa}, yüksek ${oz.yuksek}, çıkış ${oz.cikis}`);
}
if (hata) process.exit(1);
