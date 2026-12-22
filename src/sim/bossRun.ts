/**
 * Kuyruk 43: boss savaşları dengesi. Veri `data/sim-boss.json`; senaryonun haritası ve kuralları `data/sim-senaryolar.json`.
 *   npm run sim:boss -- 200 [--boss beyaz-sehir] [--zorluk normal|kolay]
 * RENKLI-KADIM-DENGE: `--liste '<json>'` satırın düşman listesini ezer (ayar turu), `--senaryo` haritasını, `--seviye` parti
 * seviyesini (RENKLI-KADIM-DENGE-2; Kolay'da satırın `kolaySenaryo`/`kolaySeviye`'si). DENGE-SIFIR: Kolay'da satırın
 * `kolayDestek`'i (`geciciCan`: parti üyelerine başlangıç geçici HP'si, `kurtarmaAvantaji`: kurtarma zarlarında avantaj; `--destek '<json>'` ezer); satırın `binici`'si
 * (`--binici <canavar>`): o canavar savaş başında satırın ejderhasının üstünde (Taşıyıcı; taş ejderha Genç bağı ölçümü).
 * `--gem '{"<kimlik>":{…}}'` yalnız bu süreçte taş ejderha `gem-tam3` `s138` kollarını ezer (aday ölçümü; veri dosyasına dokunmaz).
 * KATALOG-1 F: Mühür Ruhu satırları (`element` alanlı) iki kolda ölçülür: dirençsiz (bilerek) ve hazırlıklı (sim başlangıcında
 * partiye bossun elementine direnç, `setPartyResist`). Parti listesi `--partiler k18` (12 sınıflık duman partileri) ya da
 * virgüllü liste; yoksa `--parti` (varsayılan standart). `--kol dirençsiz|hazırlıklı` tek kol; `--cizgi soguk` aynı çizginin
 * üç kademesi. Satır başına süre (sn) yazılır.
 *   npm run sim:boss -- 100 --boss wolfgang --partiler k18
 * Görev V2-KILIT: `--cok-altigen acik|kapali` çok altıgeni zorlar (yoksa haritanın varsayılanı).
 * MAHSER-YOL-A pilot: `--katki` düşman birimi başına toplam hasar, düştüğü savaş sayısı ve ayakta kaldığı tur (`katkiSayaci`).
 * GEM-KILIT-158: `--ilk-tohum N` tohumları N'den başlatır (varsayılan 1; parçalı ölçüm birleştirilir: 1–50 + 51–100).
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-boss.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
// Görev AS2: alt sınıf paketi (icerik/ ya da 12 kaydın fikstürü).
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, PARTY_KINDS, measure, setPartyKind, setPartyResist, setPartySupport, setEnemyRider, setMultiHex, setGozlemci } = await import('./balance');
type PartySupport = import('./balance').PartySupport;

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 200);
const ilkTohum = Number(opt('--ilk-tohum') ?? 1);
// Görev BOSS-ESYA-KANCA: `--kural-surumu N` (önce/sonra ölçümü; yoksa güncel).
if (opt('--kural-surumu')) (await import('../battle/create')).setDefaultRuleVersion(Number(opt('--kural-surumu')));
// DENGE-SIFIR: `--gem` aday kolları (yalnız bu sürecin bellekteki katmanı; paralel ölçümler birbirinin verisini bozmasın).
if (opt('--gem')) {
  const { GEM3 } = await import('../battle/gemTam3Core');
  const aday = JSON.parse(opt('--gem') as string) as NonNullable<typeof GEM3.s138>;
  // GEM-IMZA-DOGRULA: 140+ savaşta `s140` de üstte; aday ikisine de yazılır (en üstte kalsın).
  GEM3.s138 = { ...GEM3.s138, ...aday };
  GEM3.s140 = { ...GEM3.s140, ...aday };
  // OMEGA-DREN: 142+ savaşta `s142` en üstte.
  GEM3.s142 = { ...GEM3.s142, ...aday };
  // GEM-KILIT-158: 158+ savaşta `s158` en üstte.
  GEM3.s158 = { ...GEM3.s158, ...aday };
  // SIGMA-GORUNMEZ: 159+ savaşta `s159` en üstte.
  GEM3.s159 = { ...GEM3.s159, ...aday };
}
// Görev V2-KILIT: `--cok-altigen acik|kapali` çok altıgeni zorlar (yoksa haritanın varsayılanı: 3 ft haritada açık).
if (opt('--cok-altigen')) setMultiHex(opt('--cok-altigen') === 'acik');
// RENKLI-KADIM-DENGE-2: `kolaySenaryo` / `kolaySeviye` Kolay ölçümünün haritası ve parti seviyesi (yoksa satırınki).
type Boss = { id: string; ad: string; senaryo: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number>; element?: string; cizgi?: string; kolaySenaryo?: string; kolaySeviye?: number; kolayDestek?: PartySupport; binici?: string };
const list = (data.bosslar as unknown as Boss[]).filter((b) => (!opt('--boss') || b.id === opt('--boss')) && (!opt('--cizgi') || b.cizgi === opt('--cizgi')));
const diffs = opt('--zorluk') ? [opt('--zorluk') as 'normal' | 'kolay'] : (['normal', 'kolay'] as const);
const partyArg = opt('--partiler');
const parties = partyArg === 'k18' ? Object.keys(PARTY_KINDS).filter((k) => k.startsWith('k18-'))
  : partyArg ? partyArg.split(',') : [opt('--parti') ?? 'standart'];
const kolArg = opt('--kol');
const kollar = (b: Boss): Array<'dirençsiz' | 'hazırlıklı'> => (!b.element ? ['dirençsiz'] : kolArg === 'dirençsiz' || kolArg === 'hazırlıklı' ? [kolArg] : ['dirençsiz', 'hazırlıklı']);
const { katkiSayaci } = await import('./katki');
const t0 = Date.now();
for (const b of list) {
  // Görev YZ-DUZELT: `--senaryo <kimlik>` boss satırının senaryosunu ezer (açık/kapalı harita karşılaştırması).
  // RENKLI-KADIM-DENGE-2: `--seviye N` parti seviyesini ezer; Kolay'da satırın `kolaySenaryo`/`kolaySeviye`'si.
  const senOf = (d: 'normal' | 'kolay') => opt('--senaryo') ?? (d === 'kolay' ? b.kolaySenaryo : undefined) ?? b.senaryo;
  const lvlOf = (d: 'normal' | 'kolay') => Number(opt('--seviye') ?? (d === 'kolay' ? b.kolaySeviye : undefined) ?? b.seviye);
  for (const d of diffs) if (!SCENARIOS.some((s) => s.id === senOf(d))) throw new Error(`senaryo yok: ${senOf(d)}`);
  for (const kol of kollar(b)) {
    setPartyResist(kol === 'hazırlıklı' && b.element ? [b.element] : null);
    for (const d of diffs) {
      const base = SCENARIOS.find((s) => s.id === senOf(d))!;
      const lvl = lvlOf(d);
      // RENKLI-KADIM-DENGE: `--liste '{"…":1}'` satırın listesini ezer (ayar turu; veri yazılmaz).
      const liste = opt('--liste') ? JSON.parse(opt('--liste') as string) as Record<string, number> : b[d];
      const s = { ...base, byLevel: { ...base.byLevel, [lvl]: liste } };
      // DENGE-SIFIR: Kolay parti desteği (`kolayDestek`; `--destek '<json>'` ezer, ayar turu).
      setPartySupport(opt('--destek') ? JSON.parse(opt('--destek') as string) : d === 'kolay' ? b.kolayDestek ?? null : null);
      // DENGE-SIFIR (B): binicili ölçüm (satırın `binici`'si ya da `--binici <canavar>`; `--binici yok` kapatır).
      const binici = opt('--binici') ?? b.binici;
      setEnemyRider(binici && binici !== 'yok' ? { binici, binek: b.id } : null);
      const pcts: number[] = [];
      for (const p of parties) {
        setPartyKind(p);
        const t = Date.now();
        const katki = args.includes('--katki') ? katkiSayaci() : null;
        setGozlemci(katki ? katki.gozle : null);
        const r = measure(s, runs, ilkTohum, lvl);
        const pct = Math.round((100 * r.partyWins) / r.runs);
        pcts.push(pct);
        const extra = parties.length > 1 || b.element ? ` | ${p} | ${kol}` : '';
        console.log(`| ${b.ad} | ${lvl}${extra} | ${d === 'kolay' ? 'Kolay' : 'Normal'} | ${pct}% (${r.partyWins}/${r.runs})${r.timeouts ? ` z${r.timeouts}` : ''} | ort. tur ${r.avgRounds.toFixed(1)} | ${((Date.now() - t) / 1000).toFixed(0)} sn |`);
        if (katki) for (const l of katki.satirlar()) console.log(l);
      }
      if (parties.length > 1) {
        const mean = Math.round(pcts.reduce((a, x) => a + x, 0) / pcts.length);
        console.log(`| **${b.ad}** | ${lvl} | **ortalama ${parties.length} parti** | ${kol} | ${d === 'kolay' ? 'Kolay' : 'Normal'} | **${mean}%** (en düşük ${Math.min(...pcts)}%, en yüksek ${Math.max(...pcts)}%) | |`);
      }
    }
  }
  setPartyResist(null);
  setPartySupport(null);
  setEnemyRider(null);
}
console.log(`toplam süre: ${((Date.now() - t0) / 60000).toFixed(1)} dk`);
