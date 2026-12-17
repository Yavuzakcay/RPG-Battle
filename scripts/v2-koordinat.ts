// Görev V2-HARITA-MEKANIK Aşama 1B: v1 harita koordinatlarını v2 ızgarasına taşır. Çalıştırma:
//   npm run v2-koordinat -- kale-taht-salonu --kuru                     # rapor; hiçbir şey yazmaz
//   npm run v2-koordinat -- kale-taht-salonu --kuru --onizleme <klasör> # + taşınan altıgenler görselin üstünde (PNG)
//   npm run v2-koordinat -- --kuru                                      # v1 karşılığı olan bütün ızgaralar
//   npm run v2-koordinat -- --hepsi --kuru                              # bütün v1 haritalar; ızgarası olmayan için düz (maskesiz) deneme ızgarası
//   npm run v2-koordinat -- kale-taht-salonu                            # yazar: yalnız `durum: "onayli"` ızgarada
// Yazılan dosya: harita/<bolge>/izgara/<kimlik>.tasima.json (üretilir, elle düzenlenmez; aynı girdi aynı çıktı). Oyunun okuduğu
// v1 JSON'larına dokunmaz: Aşama 2 bu dosyayı v2 harita kaydına uygular. Mantık: src/map/izgara/koordinat.ts.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import ayar from '../data/v2-izgara.json';
import seruven from '../data/seruven.json';
import yerlesim from '../data/yerlesim.json';
import seferler from '../data/seferler.json';
import hapishane from '../data/hapishane.json';
import efekt from '../data/efekt-baglama.json';
import senaryolar from '../data/sim-senaryolar.json';
import { RAW_MAPS } from '../src/map/maps';
import { hamDosya } from './lib/v2-ham';
import { terrainOf } from '../src/map/terrain';
import { IZGARALAR } from '../src/map/izgara/veri';
import { duzlemBoyutu, donusturucu, hariciKoordinatlar, inceBoyut, izgaraHatalari, izgaraModeli, koordinatlariTopla, type IzgaraModeli, type IzgaraVeri, type Tasima } from '../src/map/izgara';

const ROOT = path.join(import.meta.dirname ?? '.', '..');
const args = process.argv.slice(2);
const kuru = args.includes('--kuru');
const hepsi = args.includes('--hepsi');
const onIx = args.indexOf('--onizleme');
const onizleme = onIx >= 0 ? args[onIx + 1] : undefined;
const want = args.filter((a, i) => !a.startsWith('--') && !(onIx >= 0 && i === onIx + 1));

type Ham = (typeof RAW_MAPS)[number] & { bolge?: string; tiles: string[]; heights?: number[][] };
const hamlar = RAW_MAPS as unknown as Ham[];
const harici = {
  yerlesim, seruven, seferler, hapishane, efekt,
  senaryoHarita: new Map((senaryolar as unknown as { scenarios: { id: string; map?: { mapId: string } }[] }).scenarios.flatMap((s) => (s.map ? [[s.id, s.map.mapId] as const] : []))),
};
const boyut = (h: Ham): { cols: number; rows: number } => ({ cols: h.tiles[0]!.length, rows: h.tiles.length });

/** Izgarası olmayan harita için düz deneme ızgarası (maske/engel yok): yalnız katalog ve sayım denetimi. */
function denemeIzgarasi(h: Ham): IzgaraVeri {
  const { sutun, satir } = inceBoyut(boyut(h), ayar.inceCarpan as [number, number]);
  const { g, y } = duzlemBoyutu(sutun, satir);
  return {
    id: h.id, ad: h.name, bolge: h.bolge ?? '', v1: h.id, durum: 'taslak',
    gorseller: [{ varyant: 'deneme', dosya: 'yok/yok.jpg', boyut: [Math.round(g * 20), Math.round(y * 20)] }],
    izgara: { sutun, satir, kose: [[0, 0], [g * 20, 0], [g * 20, y * 20], [0, y * 20]], duzlem: 'zemin' },
  };
}
// Bir v1 haritasının birden çok ızgarası olabilir (gecesi ayrı kamera): kimliği v1 ile aynı olan esas; öbürü adıyla istenir.
const izgaraOf = new Map([...IZGARALAR].filter((v) => v.v1).sort((a, b) => Number(a.id === a.v1) - Number(b.id === b.v1)).map((v) => [v.v1 as string, v]));
for (const v of IZGARALAR) if (v.v1 && v.id !== v.v1 && want.includes(v.id)) { izgaraOf.set(v.v1, v); want.splice(want.indexOf(v.id), 1, v.v1); }
const modeller = new Map<string, IzgaraModeli>();
const modelOf = (id: string): IzgaraModeli | null => {
  const var1 = modeller.get(id); if (var1) return var1;
  const v = izgaraOf.get(id) ?? (hepsi ? (() => { const h = hamlar.find((x) => x.id === id); return h && denemeIzgarasi(h); })() : undefined);
  if (!v) return null;
  const m = izgaraModeli(v); modeller.set(id, m); return m;
};

const RENK: Record<string, string> = { players: '#39a0ff', enemies: '#ff4d4d', kapi: '#1fdf5a', girisler: '#ffe14d', nokta: '#ff7bff', alan: '#ff9d2e' };
async function resim(v: IzgaraVeri, m: IzgaraModeli, liste: Tasima[], klasor: string): Promise<void> {
  let ham = path.join(ROOT, 'assets-ham');
  if (!fs.existsSync(path.join(ham, 'harita-v2'))) ham = path.join(path.resolve(ROOT, execSync('git rev-parse --git-common-dir', { cwd: ROOT }).toString().trim()), '..', 'assets-ham');
  const g = v.gorseller[0]!, k = Math.min(1, 1600 / g.boyut[0]);
  const w = Math.round(g.boyut[0] * k), h = Math.round(g.boyut[1] * k);
  const o = [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`];
  const ciz = (c: number, r: number, ic: string): void => { o.push(`<polygon points="${m.hexKoseEkran({ col: c, row: r }).map(([x, y]) => `${(x * k).toFixed(1)},${(y * k).toFixed(1)}`).join(' ')}" ${ic}/>`); };
  for (const b of m.hepsi()) if (b.icerde) ciz(b.hex.col, b.hex.row, `fill="${b.engel ? '#000' : 'none'}" fill-opacity="0.45" stroke="#fff" stroke-opacity="0.35"`);
  for (const t of liste) {
    if (t.tur === 'sutunAralik' || t.tur === 'kutu' || !t.v2) continue;
    const ad = /players|enemies|girisler/.exec(t.yol)?.[0] ?? t.tur;
    const hex = (t.v1Hex === 1 && typeof (t.v2 as unknown[])[0] === 'number' ? [t.v2] : t.v2) as [number, number][];
    for (const [c, r] of hex) ciz(c - 1, r - 1, `fill="${RENK[ad]}" fill-opacity="0.4" stroke="${RENK[ad]}" stroke-width="2"`);
  }
  o.push('</svg>');
  fs.mkdirSync(klasor, { recursive: true });
  const cikti = path.join(klasor, `${v.id}-v2-tasima.png`);
  await sharp(hamDosya(path.join(ham, 'harita-v2'), g.dosya)).resize(w, h).composite([{ input: Buffer.from(o.join('')) }]).png({ palette: true }).toFile(cikti);
  console.log(`  önizleme: ${cikti} (mavi parti, kırmızı düşman, yeşil kapı, sarı giriş, mor nokta, turuncu alan)`);
}

const secili = hamlar.filter((h) => (want.length ? want.includes(h.id) : hepsi || izgaraOf.has(h.id)));
if (!secili.length) throw new Error(`v1 haritası bulunamadı: ${want.join(', ') || '(ızgarası olan yok)'}`);
let hata = false;
const top = { harita: 0, alan: 0, v1: 0, v2: 0, kayan: 0, kayip: 0, bilinmeyen: 0 };
for (const h of secili) {
  const v = izgaraOf.get(h.id);
  const model = modelOf(h.id);
  if (!model) { console.error(`${h.id}: ızgarası yok (harita/<bolge>/izgara; --hepsi düz deneme ızgarasıyla sayar)`); hata = true; continue; }
  const sorun = izgaraHatalari(model.veri);
  if (v && sorun.length) { console.error(sorun.join('\n')); hata = true; continue; }
  const d = donusturucu(model, { ...boyut(h), tiles: h.tiles });
  const { kayitlar, bilinmeyen } = koordinatlariTopla(h);
  const isler = [
    ...kayitlar.map((kayit) => ({ dosya: `harita/${h.bolge}/${(h as unknown as { gorsel?: string }).gorsel?.split('/')[1] ?? h.id}.json`, kayit })),
    ...hariciKoordinatlar(h.id, harici),
  ];
  const sonuc = isler.map(({ dosya, kayit }) => {
    if (kayit.hedef) {
      const hm = modelOf(kayit.hedef), hh = hamlar.find((x) => x.id === kayit.hedef);
      if (!hm || !hh) return { dosya, t: { yol: kayit.yol, tur: kayit.tanim.tur, v1: kayit.deger, v2: null, v1Hex: 0, v2Hex: 0, kayan: [], notlar: [`hedef harita "${kayit.hedef}" ızgarası yok: o harita hex'lenince`] } satisfies Tasima };
      return { dosya, t: donusturucu(hm, { ...boyut(hh), tiles: hh.tiles }).tasi(kayit) };
    }
    return { dosya, t: d.tasi(kayit) };
  });
  const oz = model.ozet();
  const kayip = sonuc.flatMap(({ t }) => t.notlar.filter((n) => n.includes('uygun yer yok')));
  const s = { v1: 0, v2: 0, kayan: 0 };
  for (const { t } of sonuc) { s.v1 += t.v1Hex; s.v2 += t.v2Hex; s.kayan += t.kayan.length; }
  top.harita++; top.alan += sonuc.length; top.v1 += s.v1; top.v2 += s.v2; top.kayan += s.kayan; top.kayip += kayip.length; top.bilinmeyen += bilinmeyen.length;
  console.log(`${h.id}${v ? ` (${v.durum})` : ' (düz deneme)'}: ${boyut(h).cols}×${boyut(h).rows} → ${model.veri.izgara.sutun}×${model.veri.izgara.satir} · ${sonuc.length} koordinat alanı · ${s.v1} → ${s.v2} altıgen · kayan ${s.kayan} · yersiz ${kayip.length} · bilinmeyen ${bilinmeyen.length}`);
  if (bilinmeyen.length) { console.error(`  KATALOGDA YOK (data/v2-koordinat.json): ${bilinmeyen.join(', ')}`); hata = true; }

  const zemin = d.ornekle<string>(h.tiles).map((r) => r.join(''));
  if (v) {
    let acikKapali = 0, kapaliAcik = 0, ayni = 0;
    for (const b of model.hepsi()) {
      if (!b.icerde) continue;
      const k1 = terrainOf(zemin[b.hex.row]![b.hex.col]!).movement === 'blocked', k2 = Boolean(b.engel || b.yariEngel);
      if (k1 === k2) ayni++; else if (k2) acikKapali++; else kapaliAcik++;
    }
    console.log(`  zemin: içeride ${oz.icerde}, v1 ile aynı (açık/kapalı) %${Math.round((100 * ayni) / oz.icerde)}; v2'de yeni kapalı ${acikKapali}, v2'de açılan ${kapaliAcik}`);
    for (const { dosya, t } of sonuc) {
      const ek = [t.kayan.length ? `kayan ${t.kayan.map((x) => `[${x.v1.join(',')}]+${x.adim}`).join(' ')}` : '', ...t.notlar].filter(Boolean).join('; ');
      console.log(`  ${dosya} ${t.yol} [${t.tur}] ${JSON.stringify(t.v1).slice(0, 110)} → ${JSON.stringify(t.v2).slice(0, 150)}${ek ? `  (${ek})` : ''}`);
    }
    if (onizleme) await resim(v, model, sonuc.filter((_, i) => !isler[i]!.kayit.hedef).map((x) => x.t), onizleme);
  }
  if (kuru || bilinmeyen.length) continue;
  if (!v || v.durum !== 'onayli') { console.error(`  yazılmadı: ızgara onaylı değil (--kuru ile bakın)`); hata = true; continue; }
  const cikti = path.join(ROOT, 'harita', v.bolge, 'izgara', `${v.id}.tasima.json`);
  const veri = {
    note: 'npm run v2-koordinat üretir (elle düzenlenmez). v1 koordinatlarının v2 ızgarasındaki karşılığı; yol ve taban v1 dosyasındakiyle aynı.',
    id: v.id, v1: h.id, boyut: [model.veri.izgara.sutun, model.veri.izgara.satir],
    zemin, ...(h.heights ? { heights: d.ornekle(h.heights).map((r) => r.join(' ')) } : {}),
    tasima: sonuc.map(({ dosya, t }) => ({ dosya, yol: t.yol, tur: t.tur, v2: t.v2, ...(t.kayan.length ? { kayan: t.kayan } : {}), ...(t.notlar.length ? { notlar: t.notlar } : {}) })),
  };
  fs.writeFileSync(cikti, `${JSON.stringify(veri, null, 1)}\n`);
  console.log(`  yazıldı: ${path.relative(ROOT, cikti)}`);
}
if (secili.length > 1) console.log(`TOPLAM ${top.harita} harita · ${top.alan} alan · ${top.v1} → ${top.v2} altıgen · kayan ${top.kayan} · yersiz ${top.kayip} · katalogda olmayan ${top.bilinmeyen}`);
if (hata) process.exit(1);
