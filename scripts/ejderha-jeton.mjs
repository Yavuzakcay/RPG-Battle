// EJDERHA-ICE-AKTAR: 40 SRD ejderhasının jetonu (10 renk × yavru/genç/yetişkin/kadim) → public/monsters/<kimlik>.webp.
//   node scripts/ejderha-jeton.mjs [--kaynak assets-ham/dragon] [--renk red,blue] [--kuru]
// Kaynak: assets-ham/dragon/ejderha-<renk>.jpg (depo dışı), macenta zemin, 2×2: sol üst yavru, sağ üst genç, sol alt yetişkin, sağ alt kadim.
// Kesim ızgarayla değil bağlı bileşenle (lib/zemin-kesim.mjs `figurler`): sayfadaki en büyük dört bileşen gövde, yaş konumdan; gövde
// kutusunun dışına taşan kopuk parça (ağız şimşeği, sıçrama, ağız önündeki leke) atılır, kutunun içindeki kopuk parça (pençe, diken) kalır.
// Arka kanat/bacak morluğu gövdenin koyu tonuna kaydırılır (`morKaydir`). Kenar macenta sızıntısı çekirdekte bastırılır.
// Çıktı kare (eski jetonlarla aynı biçim, sağa bakar, ayak tabana yakın); kenar boyut sınıfından (BOYUT_PX): jeton haritada
// boyut ölçeğiyle büyür (token-sizes.json: H ×2, G ×3), büyük ejderha bulanık kalmasın diye büyük dosya.
// Eski jetonlar silinmez: ilk çalıştırmada git dışı assets-ham/_yedek/ejderha-jeton-eski/ altına kopyalanır (var olan yedeğe dokunulmaz).
// HEX-TAKIM: `--uyku` yalnız uyuyan jetonları yazar (uyanıklara dokunmaz): ejderha-<renk>-uyku.jpg (tek figür), renk başına tek çizim
//   dört yaşa da; aynı çekirdek, kare tuval, boy yaşa göre. Yatan figürün kutusu data/jeton-figur.json'da (`python -X utf8 scripts/jeton-figur.py`).
//   Eski dosyalar bir kez <kaynak>/../_yedek/ejderha-uyku-eski/ altına kopyalanır.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, bilesenler, figurler, figurTampon, morKaydir, kutu, kirp, kareWebp, efektSil } from './lib/zemin-kesim.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const SRC = opt('--kaynak') ?? 'assets-ham/dragon';
const DRY = args.includes('--kuru');
const RENKLER = ['red', 'blue', 'green', 'black', 'white', 'gold', 'silver', 'bronze', 'brass', 'copper'];
const SECILI = opt('--renk')?.split(',') ?? RENKLER;
const YAS = ['wyrmling', 'young', 'adult', 'ancient'];
const kimlik = (renk, yas) => (yas === 'wyrmling' ? `${renk}-dragon-wyrmling` : `${yas}-${renk}-dragon`);
/** Boyut sınıfı → kare jeton kenarı (px). Masaüstünde 1 yakınlaştırmada altıgen ≈160 px; Gargantuan ×3 ≈ 480 px, yüksek DPI payıyla 768. */
const BOYUT_PX = { T: 256, S: 256, M: 256, L: 384, H: 512, G: 768 };
const OUT = 'public/monsters';
const YEDEK = 'assets-ham/_yedek/ejderha-jeton-eski';
const KONTROL = 'harita/belgeler/ejderha-kontrol';
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
/**
 * Ağız efekti. Mavi: şimşek (parlak çekirdek + yarı saydam mavi parıltı) başın kutusunda (figür kutusunun sağ üstü, 0–1) dış zemine
 * bağlı pikseller olarak silinir (çenenin koyu konturu sınır; lib `efektSil`). Öbürlerinde renk ölçütü ağzın içine delik açıyordu
 * (bronz şimşeği ve altın lekesi ağız içiyle aynı renkte): yerine `SIL`, jeton koordinatında (0–1) dişlerin önünde elle ölçülmüş
 * kutular (harita/belgeler/ejderha-kontrol ızgara kırpıntılarından). Mor kaydırmadan önce.
 */
const SIMSEK = (r, g, b, a) => lum(r, g, b) > 150 || (a < 235 && b > r);
const AGIZ = [0.72, 0, 1, 0.55];
const EK = { blue: SIMSEK };
const SIL = {
  'adult-gold-dragon': [[0.94, 0.255, 0.99, 0.325]], // ağız önündeki pembe-lila leke (dişlerin arasındaki kısmı kalır)
  'adult-silver-dragon': [[0.94, 0.255, 1, 0.36], [0.955, 0.16, 1, 0.255]], // ağız önündeki ve burnu saran lila duman
  'young-bronze-dragon': [[0.97, 0.41, 1, 0.45]], // şimşek
  'adult-bronze-dragon': [[0.925, 0.275, 0.98, 0.325]],
  'ancient-bronze-dragon': [[0.89, 0.287, 0.955, 0.32]],
  'copper-dragon-wyrmling': [[0.895, 0.222, 0.955, 0.265]], // yeşil asit sıçraması
  'adult-copper-dragon': [[0.9, 0.205, 0.98, 0.245]],
};

const monsters = JSON.parse(fs.readFileSync('data/monsters.json', 'utf8'));
const liste = Array.isArray(monsters) ? monsters : monsters.monsters ?? Object.values(monsters);
const boyutOf = Object.fromEntries(liste.map((m) => [m.id, m.size]));

if (args.includes('--uyku')) { await uyuyanlar(); process.exit(0); }

const rows = [];
if (!DRY && !fs.existsSync(YEDEK)) {
  fs.mkdirSync(YEDEK, { recursive: true });
  for (const r of RENKLER) for (const y of YAS) { const f = path.join(OUT, `${kimlik(r, y)}.webp`); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(YEDEK, `${kimlik(r, y)}.webp`)); }
  console.log('yedek →', YEDEK);
}
for (const renk of SECILI) {
  const dosya = path.join(SRC, `ejderha-${renk}.jpg`);
  if (!fs.existsSync(dosya)) { console.log(renk, 'YOK'); continue; }
  const z = await zeminAyir(dosya, { work: 2048 });
  const { px, w, h } = z;
  const { comps } = bilesenler(px, w, h);
  const { figs, atilanlar } = figurler(comps, w, h, 4, { pay: 3, tutAlan: Math.round(w * h * 0.002) });
  for (let k = 0; k < 4; k++) {
    const yas = YAS[k], id = kimlik(renk, yas);
    if (!boyutOf[id]) throw new Error(`veride yok: ${id}`);
    const f = figs[k];
    const buf = figurTampon(px, w, h, f);
    const kb = kutu(buf, w, h, 0);
    let leke = 0;
    if (EK[renk]) {
      const bw = kb.x1 - kb.x0 + 1, bh = kb.y1 - kb.y0 + 1;
      const alan = [(kb.x0 + AGIZ[0] * bw) / w, (kb.y0 + AGIZ[1] * bh) / h, (kb.x0 + AGIZ[2] * bw) / w, (kb.y0 + AGIZ[3] * bh) / h];
      leke = efektSil(buf, w, h, { renk: EK[renk], r: 2, alan });
    }
    const mor = morKaydir(buf, w, h);
    const k2 = kutu(buf, w, h, 2);
    const cw = k2.x1 - k2.x0 + 1, ch = k2.y1 - k2.y0 + 1;
    const kenar = BOYUT_PX[boyutOf[id]];
    const webp = await kareWebp(kirp(buf, w, h, k2), cw, ch, kenar, { sil: args.includes('--sil-yok') ? [] : SIL[id] ?? [] });
    if (!DRY) fs.writeFileSync(path.join(OUT, `${id}.webp`), webp);
    const atilan = f.atilan.reduce((n, c) => n + c.n, 0);
    rows.push({ id, renk, yas, boyut: boyutOf[id], kenar, kesim: [cw, ch], parca: f.parcalar.length, atilanParca: f.atilan.length, atilanPx: atilan, morPx: mor.degisen, koyu: mor.koyu, leke, webp });
    console.log(id, `${cw}x${ch} → ${kenar}`, `parça ${f.parcalar.length} atılan ${f.atilan.length} (${atilan} px) mor ${mor.degisen}${leke ? ` efekt ${leke}` : ''}`);
  }
  if (atilanlar.length && !figs.length) console.log(renk, 'figür yok');
}

// Kontrol: renk × yaş tablosu, koyu ve açık zeminde (tek boy hücre; jetonlar kendi karesinde).
if (!DRY && rows.length === RENKLER.length * 4) {
  fs.mkdirSync(KONTROL, { recursive: true });
  const T = 200, G = 6, ETK = 90;
  for (const [ad, bg] of [['koyu', '#1c1f26'], ['acik', '#f2efe6']]) {
    const comps = [];
    for (let ri = 0; ri < RENKLER.length; ri++) for (let yi = 0; yi < 4; yi++) {
      const r = rows.find((q) => q.renk === RENKLER[ri] && q.yas === YAS[yi]);
      comps.push({ input: await sharp(r.webp).resize(T, T).png().toBuffer(), left: ETK + G + yi * (T + G), top: G + ri * (T + G) });
    }
    for (let ri = 0; ri < RENKLER.length; ri++) comps.push({ input: Buffer.from(`<svg width="${ETK}" height="${T}"><text x="4" y="${T / 2}" font-size="18" font-family="sans-serif" fill="${ad === 'koyu' ? '#ddd' : '#222'}">${RENKLER[ri]}</text></svg>`), left: 0, top: G + ri * (T + G) });
    await sharp({ create: { width: ETK + G + 4 * (T + G), height: G + RENKLER.length * (T + G), channels: 3, background: bg } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(KONTROL, `srd-${ad}.jpg`));
  }
  fs.writeFileSync(path.join(KONTROL, 'srd-olcum.json'), JSON.stringify(rows.map(({ webp, ...r }) => r), null, 1) + '\n');
}

async function uyuyanlar() {
  const yedek = path.join(SRC, '..', '_yedek', 'ejderha-uyku-eski');
  for (const renk of opt('--renk')?.split(',') ?? ['red', 'gold']) {
    const dosya = path.join(SRC, `ejderha-${renk}-uyku.jpg`);
    if (!fs.existsSync(dosya)) { console.log(renk, 'uyku YOK'); continue; }
    const { px, w, h } = await zeminAyir(dosya, { work: 2048 });
    const { comps } = bilesenler(px, w, h);
    const { figs: [f] } = figurler(comps, w, h, 1, { pay: 3, tutAlan: Math.round(w * h * 0.002), sirala: 'soldanSaga' });
    const buf = figurTampon(px, w, h, f);
    const mor = morKaydir(buf, w, h);
    const k = kutu(buf, w, h, 2), cw = k.x1 - k.x0 + 1, ch = k.y1 - k.y0 + 1;
    for (const yas of YAS) {
      const id = kimlik(renk, yas), ad = `${id}-uyku.webp`, hedef = path.join(OUT, ad);
      if (!boyutOf[id]) throw new Error(`veride yok: ${id}`);
      const kenar = BOYUT_PX[boyutOf[id]];
      const webp = await kareWebp(kirp(buf, w, h, k), cw, ch, kenar);
      if (!DRY) {
        if (fs.existsSync(hedef) && !fs.existsSync(path.join(yedek, ad))) { fs.mkdirSync(yedek, { recursive: true }); fs.copyFileSync(hedef, path.join(yedek, ad)); }
        fs.writeFileSync(hedef, webp);
      }
      console.log(ad, `${cw}x${ch} → ${kenar}`, `atılan ${f.atilan.length} mor ${mor.degisen} ${(webp.length / 1024).toFixed(1)} kB`);
    }
  }
}
