#!/usr/bin/env node
/**
 * Görev SAGLAMLIK: yayından önce, sitede duran son 24 saatin parçalarını yeni derlemeye katar (açık sayfalar ve oynanan
 * savaşlar yayından sonra da eski parçalarını indirebilsin) ve `parcalar.json` kaydını yazar. Yalnız herkese açık siteyi okur;
 * sır gerekmez. Siteye ulaşılamazsa uyarı yazıp eskisiz sürer (yayın durmaz).
 *
 *   node scripts/eski-parcalar.mjs --site https://dice-hex.pages.dev [--dist dist] [--saat 24] [--en-cok 18000]
 */
import fs from 'node:fs';
import path from 'node:path';
import { KAYIT_ADI, PARCA_DESENI, basvurular, kayitOku, tasinacaklar, tipUygun } from './lib/eski-parcalar.mjs';

const al = (ad, y) => { const i = process.argv.indexOf(`--${ad}`); return i > 0 ? process.argv[i + 1] : y; };
const site = al('site'), dist = path.resolve(al('dist', 'dist')), saat = Number(al('saat', 24)), enCok = Number(al('en-cok', 18_000));
if (!site || !fs.existsSync(path.join(dist, 'index.html'))) { console.error('kullanım: --site <adres>, derlenmiş --dist klasörü'); process.exit(1); }
const uyar = (m) => console.log(process.env.GITHUB_ACTIONS ? `::warning::${m}` : `uyarı: ${m}`);

/** Üç deneme; olmazsa null. */
async function indir(yol) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(new URL(yol, site), { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
      if (r.ok) return { tip: r.headers.get('content-type'), veri: Buffer.from(await r.arrayBuffer()) };
      if (r.status === 404) return null;
    } catch { /* yeniden */ }
    await new Promise((b) => { setTimeout(b, 1000 * (i + 1)); });
  }
  return null;
}
async function sirayla(liste, is, n = 16) { const k = [...liste]; await Promise.all(Array.from({ length: n }, async () => { for (let x = k.shift(); x !== undefined; x = k.shift()) await is(x); })); }

/** Kaydı olmayan (bu görevden önceki) yayında parçalar index.html'den başlayıp başvurular izlenerek bulunur. */
async function taraKayitsiz() {
  const kok = await indir('/');
  if (!kok) return null;
  const inen = new Map(), gorulen = new Set();
  let sira = basvurular(kok.veri.toString('utf8'));
  while (sira.length) {
    const sonraki = new Set();
    await sirayla(sira.filter((a) => !gorulen.has(a)), async (ad) => {
      gorulen.add(ad);
      const d = await indir(`/${ad}`);
      if (!d || !tipUygun(ad, d.tip)) return;
      inen.set(ad, d);
      if (/\.(js|css)$/.test(ad)) for (const b of basvurular(d.veri.toString('utf8'))) if (!gorulen.has(b)) sonraki.add(b);
    });
    sira = [...sonraki];
  }
  return { canli: { guncel: [...inen.keys()], eski: {} }, inen };
}

const simdi = Date.now();
const yeni = fs.readdirSync(path.join(dist, 'assets')).map((a) => `assets/${a}`).filter((a) => PARCA_DESENI.test(a));
const adet = fs.readdirSync(dist, { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && d.name !== KAYIT_ADI).length;
const ham = await indir(`/${KAYIT_ADI}`), kayit = ham && kayitOku(ham.veri.toString('utf8'));
const kaynak = kayit ? { canli: kayit, inen: new Map() } : await taraKayitsiz();
const eski = {};
let sigmayan = 0, inmeyen = 0;
if (!kaynak) uyar(`${site} okunamadı: bu yayında eski parça yok, açık sayfalar yenilenmek zorunda kalabilir`);
else {
  const t = tasinacaklar({ canli: kaynak.canli, yeni, simdi, saat, yer: enCok - adet - 1 });
  sigmayan = t.sigmayan;
  await sirayla(t.al, async ([ad, z]) => {
    const d = kaynak.inen.get(ad) ?? await indir(`/${ad}`);
    if (!d || !tipUygun(ad, d.tip)) { inmeyen++; return; }
    fs.writeFileSync(path.join(dist, ad), d.veri);
    eski[ad] = z;
  });
}
fs.writeFileSync(path.join(dist, KAYIT_ADI), JSON.stringify({ zaman: simdi, guncel: yeni.sort(), eski }));
const tasinan = Object.keys(eski).length;
console.log(`eski parçalar (${kayit ? 'kayıttan' : 'sayfadan'}): ${tasinan} taşındı, ${inmeyen} inmedi, ${sigmayan} sığmadı · toplam ${adet + tasinan + 1} dosya (sınır ${enCok})`);
if (inmeyen) uyar(`${inmeyen} eski parça inmedi`);
if (sigmayan) uyar(`${sigmayan} eski parça ${enCok} dosya sınırına sığmadı`);
