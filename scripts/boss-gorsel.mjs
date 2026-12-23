// BOSS-GORSEL-1: Mühür Ruhu yaratık görselleri (30) → public/boss/<kimlik>.webp + data/boss-gorsel.json + kontrol sayfaları.
//   node scripts/boss-gorsel.mjs [--kaynak <klasör>] [--kuru] [--kimlik a,b]
// Kaynak varsayılan assets-ham/boss/ (depo dışı; ana checkout'ta); ejderha hamları (dragon-*, tutsak-dragon) assets-ham/dragon/ (--ejderha-kaynak). Dosya adı büyük/küçük harf fark etmez (Kongark.jpg → kongark).
// Zemin: her görselin dört köşesinden ayrı örneklenir (sabit macenta varsayılmaz), köşeler arası çift doğrusal karışımla yerel zemin
// (hafif gradyanlı macentada da). Saydamlık yalnız kenardan erişilen zemin benzeri bölgede (iç pembe/macenta tonlar korunur) ve
// zemine çok yakın, yeterince büyük iç boşluklarda. Yarı saydam kenarda renk zeminden ayrıştırılır (dekontaminasyon, erozyon yok).
// Zemine yakın renkli küçük yalıtılmış parçalar (pembe hale, kırıntı) atılır; zeminden uzak koyu/parlak parçalar (kristal, kıvılcım)
// korunur. Ölçek veride (Sv.1 0.25, Sv.2 0.6, Sv.3 1), görsele gömülmez.
// GORSEL-MUCEVHER-EJDERHA: 15 mücevher ejderhası aynı hattan (`--grup mucevher`); kaynak dosya adı kimlikten farklı (MUCEVHER_DOSYA),
// çıktı `boss-gorsel.json` `mucevher` bölümüne. Ölçek yok: jeton boyutu boyut sınıfından (token-sizes.json). Kontrol sayfası ayrı
// (`sayfa-mucevher.jpg`). `--kimlik`/`--grup` ile yalnız seçilenler yazılır; json'un ve ölçüm dökümünün geri kalanı korunur, Mühür
// Ruhu kontrol sayfaları yalnız 30 Mühür Ruhu birlikte işlenince yeniden çizilir.
// KATALOG-DEX-DENGE-HAZIRLIK: kadim yaratıklar (`--grup kadim`; kaynak dosya adı = kimlik), çıktı `kadim` bölümüne; aynı görseli
// paylaşan varyant (KADIM_ORTAK: Ocean-Nightmare açık deniz fazı) ayrı dosya üretmez, `ortak` ile kaynağın dosyasını gösterir.
// BOSS-IMZA-GORSEL: üç ana boss (`--grup ana`: Hex, Princeps Tenebrarum; Dağezen Tarvok; Al-İha Mora; kaynak dosya adı = kimlik), çıktı
// `ana` bölümüne. İç boşluk kipi kimlik başına (ANA_IC): `yok` = yalnız kenardan erişilen zemin silinir, `saf` = ayrıca kapalı alanda yalnız saf
// #FF00FF'e dar toleranslı (SAF_T) ve en az SAF_MIN px bileşenler saydam (Mora: asanın fener kafesi çubukları arası, fener camı ve teal
// alev uzak tonlar; Hex: kanat–gövde ve kılıç–bacak arası cepler, alındaki yıldız (saf macentaya ≈107) ve zırh taşları uzak tonlar,
// zemine bağlı değiller). Gölgeli kapalı boşluk geçişi (renk tonu ölçütü; Hex'in yıldız haresi 184,42,186 gibi mor tonları da
// yakalayabilir) `saf`/`yok` kipinde kapalı; `saf+ton` (Mora) kipinde sıkı eşiklerle açık: kafes içindeki cepler gölgeli saf macenta
// (215,30,212 → 172,13,167), cam ve teal alevde G yüksek, mor-mavi el alevinde |R − B| büyük.
// Yön: kaynak görseller sağa bakar (sprite kuralı, src/ui/tokenFacing.ts). Kadim yan tablosunda `yon: "sol"` olan kayıt
// (Dragon of Hexonia b) yatay aynalanır; `yon: "sag"` ve yönsüz kayıtlar kaynaktaki gibi. DELTA-YAVRU-AYNA: görsel başına `DUZELT[id].ayna` da
// aynalar (Delta Yavru v2: baş solda çizildi); kayıtta `ayna: true`.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, hex, efektSil, kopukSil } from './lib/zemin-kesim.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const SRC = opt('--kaynak') ?? 'assets-ham/boss';
// EJDERHA-ICE-AKTAR: ejderha hamları ayrı klasörde (mücevher ejderhaları, Tutsak Ejderha, Dragon of Hexonia); öbür bosslar SRC'de.
const SRC_EJDERHA = opt('--ejderha-kaynak') ?? 'assets-ham/dragon';
const EJDERHA_DOSYA = (ad) => /^dragon-|^tutsak-dragon(-uyku)?$/.test(ad);
const DRY = args.includes('--kuru');
const GRUP = opt('--grup'); // muhur | mucevher | kadim | (hepsi)
const ONLY = opt('--kimlik')?.split(',');
const OUT = 'public/boss';
const KONTROL = 'harita/belgeler/boss-gorsel-kontrol';
const CIZGI = {
  ates: ['cim', 'cimbom', 'cimbombom'], soguk: ['doggie', 'wolfie', 'wolfgang'], yildirim: ['sparkle', 'thunderse', 'stormer'],
  gurultu: ['twinkle', 'gongi', 'gongar'], asit: ['hydrop', 'hydras', 'hydraxe'], zehir: ['sporlet', 'mothcoon', 'mothraq'],
  isilti: ['lumbo', 'lighty', 'lightaur'], nekrotik: ['cerbit', 'cerbedo', 'cerbones'], psisik: ['mirit', 'mirath', 'mirage'],
  kuvvet: ['kongcuk', 'kongilla', 'kongark'],
};
const OLCEK = { 1: 0.25, 2: 0.6, 3: 1 };
// Mücevher hatları (kimlikler data/canavarlar-kadim.json `hatlar`): Yavru, Genç, Yetişkin.
const MUCEVHER = {
  alpha: ['alphlet', 'alphyr', 'alphadrake'], omega: ['omeglet', 'omegyr', 'omegadrake'], delta: ['deltlet', 'deltyr', 'deltadrake'],
  sigma: ['sigmlet', 'sigmyr', 'sigmadrake'], gamma: ['gamlet', 'gammyr', 'gammadrake'],
};
const EVRE = ['yavru', 'genc', 'adult'];
// EJDERHA-ICE-AKTAR: beş kadim taş ejderhası (`--grup kadimEjderha`) ve Alfa'nın ikinci sürümleri. Kesilir; MONSTER-BOSS-DENGE'den beri beş kadim ejderha oyuna bağlı (Kadim evre; `bagli: true`), önce bağlanmıyordu (güçleri
// kullanıcı kararı bekliyor): `boss-gorsel.json` `kadimEjderha` bölümünde `bagli`; -b sürümleri `bagli: false`. Alfa'da `-a` (kare) bağlı sürüm; `-b`
// (geniş) `<kimlik>-b` adıyla kesilir, bağlanmaz.
// DELTA-GORSEL (2026-12-10): Delta hattı yeniden çizildi (v2 hamlar `dragon-delta-v2-<evre>`; eski dragon-delta-*.jpg yerinde, bağlı değil).
const KADIM_EJDERHA = { alphawyrm: 'dragon-alpha-ancient-a', omegawyrm: 'dragon-omega-ancient', deltawyrm: 'dragon-delta-v2-ancient',
  sigmawyrm: 'dragon-sigma-ancient', gammawyrm: 'dragon-gamma-ancient', 'alphadrake-b': 'dragon-alpha-adult-b', 'alphawyrm-b': 'dragon-alpha-ancient-b',
  // SIGMA-GAMMA-YENI-BICIM: Sigma (kristal couatl) ve Gamma (ametist basilisk) Yetişkin'in geniş ikinci sürümü (Alfa'daki gibi bağlı değil).
  'sigmadrake-b': 'dragon-sigma-adult-b', 'gammadrake-b': 'dragon-gamma-adult-b' };
const lumOf = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const chromaOf = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b);
/**
 * EJDERHA-ICE-AKTAR görsel başına düzeltmeleri (kimlik → adımlar). `zemin`: zemin modeli (bkz. lib/zemin-kesim.mjs). `efekt`: gövde dışına
 * taşan efekt (`renk(r,g,b,zeminL)`, kapama yarıçapı `r`, isteğe bağlı kaynak kutusu `alan` 0–1). `kopuk`: kopuk küçük parçalar.
 */
const DUZELT = {
  // Ayak altındaki çizilmiş oval gölge: nötr, zeminden koyu ama kontur siyahından açık.
  omegadrake: { efekt: [{ renk: (r, g, b, L) => chromaOf(r, g, b) < 22 && lumOf(r, g, b) > 30 && lumOf(r, g, b) < L - 3, r: 5, alan: [0, 0.6, 1, 1] }] },
  // Başı saran mor dış hale (eldeki yeşil küre kalır).
  // DELTA-GORSEL: v2 çiziminde mor hale yok (eski `efekt` kuralı kalktı); dikenler/bacaklar arasındaki gölgeli kapalı macenta cepler
  // saydam, kalan macenta katkısı bastırılır (`macentaCep`). Zümrüt/altın çizimde mor ton yok, kural bütün görsele güvenle uygulanır.
  // DELTA-YAVRU-AYNA: Yavru v2 çiziminde baş solda; `ayna` kaynağı kesimde yatay aynalar (sprite kuralı: görseller sağa bakar, ham değişmez).
  deltlet: { macentaCep: true, ayna: true }, deltyr: { macentaCep: true }, deltadrake: { macentaCep: true }, deltawyrm: { macentaCep: true },
  // TUTSAK-UYKU: zincir halkaları arasında kalan küçük macenta cepler saydam; mor-gri boynuz ve pençe tonlarına dokunulmaz (renk bastırma yok).
  'tutsak-dragon-uyku': { macentaCep: 'yalniz-cep' },
  // Ağızdan çıkan şimşek: gövdeye bağlı değil.
  // Şimşek ve mavi parıltısı; çenenin koyu konturu sınır (yalnız dış zemine bağlı pikseller silinir).
  alphadrake: { efekt: [{ renk: (r, g, b, L) => (lumOf(r, g, b) > L + 6 && b > r + 8) || lumOf(r, g, b) > 165, r: 1, alan: [0.83, 0.3, 1, 0.47] }], kopuk: true },
};
/**
 * Kimlik → ham dosya adı (uzantısız). Alfa, Sigma ve Gamma Yetişkin'de iki seçenek var: `-a` (kare) bağlanır, `-b` (geniş) yedek kalır.
 * SIGMA-GAMMA-YENI-BICIM (2026-12-03): Sigma ve Gamma hatları yeniden çizildi (v2); eski hamlar assets-ham/dragon/eski/.
 */
const MUCEVHER_DOSYA = Object.fromEntries(Object.entries(MUCEVHER).flatMap(([hat, ids]) =>
  ids.map((id, i) => [id, `dragon-${hat}${hat === 'delta' ? '-v2' : ''}-${EVRE[i]}${['alpha', 'sigma', 'gamma'].includes(hat) && i === 2 ? '-a' : ''}`])));
// Kadim yaratıklar (data/canavarlar-kadim.json): görseli olanlar. Ember Egg'in kendi çizimi yok: jetonu eşya ikonu (KADIM_ESYA).
const KADIM = ['tutsak-dragon', 'dragon-of-hexonia-a', 'dragon-of-hexonia-b', 'kozmik-anka', 'kozmik-anka-savas', 'ocean-nightmare', 'titan-of-nightmare'];
/** Görseli başka bir kaydınkiyle aynı olan varyantlar (kimlik → görselin sahibi). */
const KADIM_ORTAK = { 'ocean-nightmare-open-sea': 'ocean-nightmare' };
/** Görev IKON-KUCUK-TUR: jetonu bir eşya ikonu olan kadim kayıt (kimlik → public/esya/<eşya>.webp; yeni çizim yok). Ember Egg = Kor Yumurtası. */
const KADIM_ESYA = { 'ember-egg': 'kor-yumurtasi' };
const KADIM_DEX = fs.existsSync('data/canavarlar-kadim.json') ? JSON.parse(fs.readFileSync('data/canavarlar-kadim.json', 'utf8')).dex ?? {} : {};
const AYNA = new Set(KADIM.filter((id) => KADIM_DEX[id]?.yon === 'sol'));
/**
 * TUTSAK-UYKU: uyuyan jetonu olan kayıtlar (yaratık kimliği; `--grup uyku`). Kaynak dosya adı `<kimlik>-uyku`, çıktı `boss/<kimlik>-uyku.webp`,
 * kayıt `boss-gorsel.json` `uyku` bölümüne yaratık kimliğiyle; katalog üreticisi `avatarUyku` olarak bağlar. Yeni uyuyan jeton = bu listeye kimlik.
 */
const UYKU = ['tutsak-dragon'];
const UYKU_IDS = UYKU.map((id) => `${id}-uyku`);
/** Ana bosslar ve iç boşluk kipi (bkz. başlık). Tarvok'un yedeği tarvok-sert.jpg bağlanmaz. */
const ANA = ['hex', 'tarvok', 'mora'];
const ANA_IC = { hex: 'saf', tarvok: 'varsayilan', mora: 'saf+ton' };
/** `saf` kipinde saf macentaya (255, 0, 255) RGB uzaklık sınırı ve en küçük bileşen (işlem boyunda px). */
const SAF_T = 48;
const SAF_MIN = 40;
const WORK = 1024; // işlem boyu (uzun kenar)
const OUT_H = 512; // çıktı uzun kenarı

const listOf = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)) : []);
const dirOf = {};
const files = {};
for (const [dir, keep] of [[SRC, (ad) => !EJDERHA_DOSYA(ad)], [SRC_EJDERHA, EJDERHA_DOSYA]]) for (const f of listOf(dir)) {
  const ad = f.replace(/\.[^.]+$/, '').toLowerCase(); if (!keep(ad)) continue; files[ad] = f; dirOf[f] = dir;
}
const SRC_OF = (id) => dirOf[files[id]];
for (const [id, ad] of [...Object.entries(MUCEVHER_DOSYA), ...Object.entries(KADIM_EJDERHA)]) if (files[ad]) files[id] = files[ad];


async function processOne(id) {
  const file = files[id];
  if (!file) return { id, yok: true };
  const icKip = ANA_IC[id] ?? 'varsayilan';
  const dz = DUZELT[id] ?? {};
  const { px, w, h, meta, cs, noise, T0, T1, dist, holes, edge, leak, zemin } = await zeminAyir(path.join(SRC_OF(id), file), { work: WORK, icKip, safT: SAF_T, safMin: SAF_MIN, ...(dz.zemin ? { zeminModel: dz.zemin } : {}) });
  const zL = lumOf(...zemin);
  let efektSilinen = 0;
  for (const e of dz.efekt ?? []) efektSilinen += efektSil(px, w, h, { renk: (r, g, b) => e.renk(r, g, b, zL), r: e.r, alan: e.alan });
  const kopukSilinen = dz.kopuk ? kopukSil(px, w, h) : 0;
  // DELTA-GORSEL: macenta cep (min(R,B) − G > 18, R ≈ B) → saydam; sonra her opak pikselde macenta fazlası (min(R,B) > G) R ve B'den düşülür.
  let cepSilinen = 0;
  const yalnizCep = dz.macentaCep === 'yalniz-cep';
  if (dz.macentaCep) for (let j = 0; j < w * h; j++) {
    const i = j * 4; if (px[i + 3] === 0) continue;
    const r = px[i], g = px[i + 1], b = px[i + 2]; const m = Math.min(r, b) - g;
    if (m > (yalnizCep ? 30 : 18) && Math.abs(r - b) < 80) { px[i + 3] = 0; cepSilinen++; } else if (m > 0 && !yalnizCep) { px[i] = r - m; px[i + 2] = b - m; }
  }
  // Küçük yalıtılmış parçalar: alan < %0,15 ve ortalama zemin uzaklığı < T1 + 40 (pembe hale/kırıntı) → sil. Diğerleri kalır.
  const lab = new Int32Array(w * h).fill(-1); let removed = 0, kept = 0;
  const comps = [];
  for (let j0 = 0; j0 < w * h; j0++) {
    if (lab[j0] >= 0 || px[j0 * 4 + 3] < 24) continue;
    const comp = []; const st = [j0]; lab[j0] = comps.length;
    while (st.length) { const j = st.pop(); comp.push(j); const x = j % w, y = (j / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const k = ny * w + nx; if (lab[k] < 0 && px[k * 4 + 3] >= 24) { lab[k] = comps.length; st.push(k); } } }
    comps.push(comp);
  }
  const biggest = Math.max(...comps.map((c) => c.length));
  for (const comp of comps) {
    if (comp.length === biggest) continue;
    const md = comp.reduce((n, j) => n + dist[j], 0) / comp.length;
    if (comp.length < w * h * 0.0015 && md < T1 + 40) { removed++; for (const j of comp) px[j * 4 + 3] = 0; }
    else kept++;
  }
  // Kırp, küçült, yaz.
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const pad = 4; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const img = sharp(Buffer.from(px.buffer), { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const k = Math.min(1, OUT_H / Math.max(cw, ch));
  const ow = Math.round(cw * k), oh = Math.round(ch * k);
  const ayna = AYNA.has(id) || !!dz.ayna;
  let son = ayna ? img.resize(ow, oh).flop() : img.resize(ow, oh);
  if (dz.macentaCep && !yalnizCep) { // küçültmenin karıştırdığı kenar piksellerinde de macenta fazlası bastırılır (DELTA-GORSEL)
    const o = await son.raw().toBuffer();
    for (let i = 0; i < o.length; i += 4) { const m = Math.min(o[i], o[i + 2]) - o[i + 1]; if (m > 0) { o[i] -= m; o[i + 2] -= m; } }
    son = sharp(o, { raw: { width: ow, height: oh, channels: 4 } });
  }
  const webp = await son.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  if (!DRY) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `${id}.webp`), webp); }
  const kenarSizinti = edge ? leak / edge : 0;
  return {
    id, file, ham: [meta.width, meta.height], cikti: [ow, oh], zemin: hex(cs.map((x) => x.c).reduce((a, c) => a.map((v, i) => v + c[i] / 4), [0, 0, 0])),
    koseler: cs.map((x) => hex(x.c)), gurultu: Math.round(noise), esik: [Math.round(T0), Math.round(T1)], icBosluk: holes,
    silinenParca: removed, kalanParca: kept, ...(efektSilinen ? { efektSilinen } : {}), ...(kopukSilinen ? { kopukSilinen } : {}), ...(cepSilinen ? { cepSilinen } : {}), kenarSizinti: Number(kenarSizinti.toFixed(3)), ...(ayna ? { ayna: true } : {}), webp,
  };
}

const MUHUR_IDS = Object.values(CIZGI).flat();
const MUCEVHER_IDS = Object.values(MUCEVHER).flat();
const KADIM_EJDERHA_IDS = Object.keys(KADIM_EJDERHA);
const GRUPLAR = { muhur: MUHUR_IDS, mucevher: MUCEVHER_IDS, kadim: KADIM, ana: ANA, kadimEjderha: KADIM_EJDERHA_IDS, uyku: UYKU_IDS };
const ids = Object.entries(GRUPLAR).filter(([g]) => !GRUP || GRUP === g).flatMap(([, v]) => v).filter((id) => !ONLY || ONLY.includes(id));
const rows = [];
for (const id of ids) { const r = await processOne(id); rows.push(r); console.log(id, r.yok ? 'YOK' : `${r.file} → ${r.cikti.join('x')} zemin ${r.zemin} sızıntı ${r.kenarSizinti} silinen ${r.silinenParca}`); }

// data/boss-gorsel.json: işlenen kayıtlar yazılır, diğerleri (ve bölüm sırası) korunur.
const kademeOf = (id) => { for (const ids3 of Object.values(CIZGI)) { const i = ids3.indexOf(id); if (i >= 0) return i + 1; } return 0; };
const cizgiOf = (id) => Object.entries(CIZGI).find(([, v]) => v.includes(id))?.[0];
const hatOf = (id) => Object.entries(MUCEVHER).find(([, v]) => v.includes(id))?.[0];
const evreOf = (id) => MUCEVHER[hatOf(id)].indexOf(id) + 1;
const JSON_YOL = 'data/boss-gorsel.json';
if (!DRY) {
  const prev = fs.existsSync(JSON_YOL) ? JSON.parse(fs.readFileSync(JSON_YOL, 'utf8')) : {};
  const gorseller = { ...(prev.gorseller ?? {}) };
  const mucevher = { ...(prev.mucevher ?? {}) };
  const kadim = { ...(prev.kadim ?? {}) };
  const ana = { ...(prev.ana ?? {}) };
  const kadimEjderha = { ...(prev.kadimEjderha ?? {}) };
  const uyku = { ...(prev.uyku ?? {}) };
  for (const r of rows) {
    if (UYKU_IDS.includes(r.id)) {
      uyku[r.id.replace(/-uyku$/, '')] = r.yok ? { dosya: null, kaynak: r.id } : { dosya: `boss/${r.id}.webp`, kaynak: r.file, boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
      continue;
    }
    if (ANA.includes(r.id)) {
      ana[r.id] = r.yok ? { dosya: null, kaynak: r.id } : { dosya: `boss/${r.id}.webp`, kaynak: r.file, icBosluk: ANA_IC[r.id], boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
      continue;
    }
    if (KADIM_EJDERHA_IDS.includes(r.id)) {
      const hat = KADIM_EJDERHA[r.id].split('-')[1];
      kadimEjderha[r.id] = r.yok ? { dosya: null, hat, kaynak: KADIM_EJDERHA[r.id], bagli: !r.id.endsWith('-b') }
        : { dosya: `boss/${r.id}.webp`, hat, evre: 4, kaynak: r.file, bagli: !r.id.endsWith('-b'), boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
      continue;
    }
    if (MUHUR_IDS.includes(r.id)) {
      const k = kademeOf(r.id);
      gorseller[r.id] = r.yok ? { dosya: null, kademe: k, cizgi: cizgiOf(r.id), olcek: OLCEK[k] }
        : { dosya: `boss/${r.id}.webp`, kademe: k, cizgi: cizgiOf(r.id), olcek: OLCEK[k], boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
    } else if (KADIM.includes(r.id)) {
      kadim[r.id] = r.yok ? { dosya: null, kaynak: r.id } : { dosya: `boss/${r.id}.webp`, kaynak: r.file, ...(AYNA.has(r.id) ? { ayna: true } : {}), boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
    } else {
      mucevher[r.id] = r.yok ? { dosya: null, hat: hatOf(r.id), evre: evreOf(r.id), kaynak: MUCEVHER_DOSYA[r.id] }
        : { dosya: `boss/${r.id}.webp`, hat: hatOf(r.id), evre: evreOf(r.id), kaynak: r.file, ...(r.ayna ? { ayna: true } : {}), boyut: r.cikti, hamBoyut: r.ham, zemin: r.zemin };
    }
  }
  const order = (o, list) => Object.fromEntries(list.filter((id) => o[id]).map((id) => [id, o[id]]));
  const out = {
    _not: 'BOSS-GORSEL-1: Mühür Ruhu yaratık görselleri; scripts/boss-gorsel.mjs üretir (kaynak depo dışı assets-ham/boss/; ejderhalar assets-ham/dragon/), elle düzenlenmez. `dosya` public/ altındaki yol; görsel yoksa null (jeton yedek görünüme düşer). `olcek`: jeton görsel boyutu boss yüksekliğine göre (Sv.1 0.25, Sv.2 0.6, Sv.3 1); görsele gömülmez. `mucevher` (GORSEL-MUCEVHER-EJDERHA): 15 mücevher ejderhası (`hat`, `evre` 1 Yavru / 2 Genç / 3 Yetişkin, `kaynak` ham dosya); ölçek yok, jeton boyutu boyut sınıfından; scripts/katalog-f2-kadim.mjs `avatar` olarak bağlar. `kadim` (KATALOG-DEX-DENGE-HAZIRLIK): kadim yaratıklar, aynı biçim; `ortak` = görseli paylaşılan kaydın kimliği (ayrı dosya yok); `esya` (IKON-KUCUK-TUR) = jetonu eşya ikonu olan kayıt (Ember Egg → Kor Yumurtası); `ayna`: kaynak yatay aynalandı (yan tabloda `yon: sol`). `ana` (BOSS-IMZA-GORSEL): üç ana boss (hex = Hex, Princeps Tenebrarum; tarvok = Dağezen Tarvok; mora = Al-İha Mora; adlar i18n `dex.pro.anaBoss`), `icBosluk` iç boşluk kipi (yok: yalnız kenardan; saf: kapalı alanda yalnız saf #FF00FF). `kadimEjderha` (EJDERHA-ICE-AKTAR): beş kadim taş ejderhası (`evre` 4) ve Alfa `-b` (geniş) sürümleri; kesildi; beş kadim ejderha MONSTER-BOSS-DENGE’den beri Kadim evre olarak bağlı (`bagli: true`), `-b` sürümleri (Alfa Yetişkin ve Kadim, SIGMA-GAMMA-YENI-BICIM’den beri Sigma ve Gamma Yetişkin geniş sürümleri) bağlı değil. SIGMA-GAMMA-YENI-BICIM: Sigma kristal couatl, Gamma ametist basilisk (v2 hamlar; eskiler assets-ham/dragon/eski/). Ejderha hamları assets-ham/dragon/. Kontrol: harita/belgeler/BOSS-GORSEL-KONTROL.md. `mahser` (MAHSER-YOL-A pilot): Mahşer kâğıt bosslarının jetonu (`iblis-<ad>`, `melek-<erdem>`; kesim data/iblis-cuggul-gorsel.json ve data/melek-nur-gorsel.json), elle eklenir, betik korur. `uyku` (TUTSAK-UYKU): uyuyan jeton (anahtar yaratık kimliği; dosya `boss/<kimlik>-uyku.webp`), katalog üreticisi `avatarUyku` olarak bağlar; yalnız savaşta, uyurken çizilir.',
    olcek: OLCEK,
    gorseller: order(gorseller, [...MUHUR_IDS, ...Object.keys(gorseller).filter((id) => !MUHUR_IDS.includes(id))]),
    mucevher: order(mucevher, MUCEVHER_IDS),
    kadim: {
      ...order(kadim, KADIM),
      ...Object.fromEntries(Object.entries(KADIM_ORTAK).filter(([, src]) => kadim[src]?.dosya).map(([id, src]) => [id, { dosya: kadim[src].dosya, ortak: src }])),
      ...Object.fromEntries(Object.entries(KADIM_ESYA).filter(([, e]) => fs.existsSync(`public/esya/${e}.webp`)).map(([id, e]) => [id, { dosya: `esya/${e}.webp`, esya: e }])),
    },
    // Malek'in yedi hâli (KARA-MALEK-KAGIT) scripts/yeni-canavar-gorsel.mjs'te kesilir; kayıtları burada korunur.
    ana: order(ana, [...ANA, ...Object.keys(ana).filter((id) => !ANA.includes(id))]),
    kadimEjderha: order(kadimEjderha, KADIM_EJDERHA_IDS),
    uyku: order(uyku, UYKU),
    // MAHSER-YOL-A pilot: elle eklenen bölüm (kesim başka betiklerde).
    ...(prev.mahser ? { mahser: prev.mahser } : {}),
  };
  fs.writeFileSync(JSON_YOL, JSON.stringify(out, null, 2) + '\n');
}

// Kontrol sayfaları: çizgi başına bir satır (ham | sonuç damalı | sonuç koyu), 5 çizgi bir sayfada. Bir grubun sayfaları yalnız o grubun
// bütün kayıtları bu çalıştırmada işlendiyse yeniden çizilir (kısmi çalıştırma eski sayfayı bozmasın).
if (!DRY) {
  fs.mkdirSync(KONTROL, { recursive: true });
  const TH = 140, GAP = 6;
  const checker = async (wd, ht) => {
    const s = 12, buf = Buffer.alloc(wd * ht * 3);
    for (let y = 0; y < ht; y++) for (let x = 0; x < wd; x++) { const v = ((x / s | 0) + (y / s | 0)) % 2 ? 200 : 245; buf.fill(v, (y * wd + x) * 3, (y * wd + x) * 3 + 3); }
    return sharp(buf, { raw: { width: wd, height: ht, channels: 3 } }).png().toBuffer();
  };
  const cell = async (r) => {
    const rawT = await sharp(path.join(dirOf[r.file], r.file)).resize({ height: TH }).png().toBuffer();
    const rawW = (await sharp(rawT).metadata()).width;
    const res = await sharp(r.webp).resize({ height: TH, width: TH, fit: 'inside' }).png().toBuffer();
    const rm = await sharp(res).metadata();
    const chk = await sharp(await checker(TH, TH)).composite([{ input: res, left: Math.round((TH - rm.width) / 2), top: Math.round((TH - rm.height) / 2) }]).png().toBuffer();
    const dark = await sharp({ create: { width: TH, height: TH, channels: 3, background: '#20232a' } }).composite([{ input: res, left: Math.round((TH - rm.width) / 2), top: Math.round((TH - rm.height) / 2) }]).png().toBuffer();
    return { parts: [[rawT, rawW], [chk, TH], [dark, TH]], w: rawW + 2 * TH + 2 * GAP };
  };
  const page = async (lines, name) => {
    const comps = []; let maxW = 0; let y = GAP;
    for (const [, idsL] of lines) {
      let x = GAP;
      for (const id of idsL) {
        const r = rows.find((q) => q.id === id); if (!r || r.yok) continue;
        const c = await cell(r);
        for (const [buf, wd] of c.parts) { comps.push({ input: buf, left: x, top: y }); x += wd + GAP; }
        x += GAP * 3;
      }
      maxW = Math.max(maxW, x); y += TH + GAP * 2;
    }
    await sharp({ create: { width: maxW, height: y, channels: 3, background: '#ffffff' } }).composite(comps).jpeg({ quality: 82 }).toFile(path.join(KONTROL, name));
  };
  const all = (list) => list.every((id) => rows.some((r) => r.id === id && !r.yok));
  if (all(MUHUR_IDS)) { const lines = Object.entries(CIZGI); await page(lines.slice(0, 5), 'sayfa-1.jpg'); await page(lines.slice(5, 10), 'sayfa-2.jpg'); }
  if (all(MUCEVHER_IDS)) await page(Object.entries(MUCEVHER), 'sayfa-mucevher.jpg');
  if (all(KADIM)) await page([['a', KADIM.slice(0, 4)], ['b', KADIM.slice(4)]], 'sayfa-kadim.jpg');
  if (all(ANA)) await page([['ana', ANA]], 'sayfa-ana.jpg');
  if (all(KADIM_EJDERHA_IDS)) await page([['a', KADIM_EJDERHA_IDS.slice(0, 4)], ['b', KADIM_EJDERHA_IDS.slice(4)]], 'sayfa-kadim-ejderha.jpg');
  // Ölçüm dökümü: işlenen kayıtlar güncellenir ya da sona eklenir, diğerleri korunur.
  const OLCUM = path.join(KONTROL, 'olcum.json');
  const olcum = fs.existsSync(OLCUM) ? JSON.parse(fs.readFileSync(OLCUM, 'utf8')) : [];
  for (const { webp, ...r } of rows) { if (r.yok) continue; const i = olcum.findIndex((q) => q.id === r.id); if (i >= 0) olcum[i] = r; else olcum.push(r); }
  fs.writeFileSync(OLCUM, JSON.stringify(olcum, null, 1) + '\n');
}
