/**
 * Görev AKIN uçtan uca (npm test dışında), gerçek tarayıcıda: ana menü kartı → hazır partiyle tek dokunuş → Game Master araçları
 * olmayan, düşman turları kendiliğinden oynanan savaş → çıkış, sayfa yenileme, ana menüden sürdürme → savaş sonu (ölü üyeyle) →
 * Diriltme ödülü, dinlenme, sonraki savaş → boss → sonuç, açılan zar; biyom koşusu (kartlar, harita, kendi derecesi); Malek Koşusu
 * (kart, altı savaş, dinlenme ve teklif sahnesi, sayfa yenileme, yenilgiden dönüş, kabul, 2. denemede zafer). Sonra kendi karakterleriyle: 3 zaferden sonraki yenilgide bir
 * eşya asıl karaktere yazılır, başka hiçbir alanı değişmez; 7 savaşı bitiren iki eşya seçer. Savaş sonları olay eklenerek kurulur (savaşın kendisi birim testlerinde).
 *
 * AKIN-20 bölümü (`--bolum tablo`): seviye bandı, dört akın kartı, bant uyarısı, savaş ekranında görev ve canlı biten iki görev (tamam, başarısız).
 * AKIN-YOLDAS bölümü (`--bolum yoldas`; 360 px ve masaüstü): karakter kartındaki kat, Akın'da ve Game Master kurulumunda yoldaş düğmesi ve penceresi, savaşta
 * yoldaşın sırası, savaş arası can, ölüm ve Diriltme; asıl kayıttaki yoldaş değişmez; güçlü yoldaşta uyarı ve derecesiz sonuç.
 * Çalıştırma: `node scripts/akin-e2e.mjs [--ekran <klasör>] [--yalniz telefon|masaustu] [--bolum genel|tablo|yoldas]` (Vite sunucusu kendiliğinden açılır).
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { join } from 'node:path';

const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : null; };
const ekran = arg('ekran');
const server = await createServer({
  server: { port: 0, host: '127.0.0.1' }, logLevel: 'error',
  optimizeDeps: { entries: ['index.html', 'src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}', '!src/test-setup.ts'] },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const hatalar = [];
const bekle = (kosul, m) => { if (!kosul) throw new Error(m); };

/** Süren Akın savaşını olay ekleyerek bitirir; `olen`: ölecek üyenin sırası. */
const savasiBitir = (p, { kazanan = 'party', olen = -1 } = {}) => p.evaluate(async ([win, o]) => {
  const [veri, i18n, kayit, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinSave.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const s = kayit.loadAkinSavas();
  if (!s) throw new Error('Akın savaş kaydı yok');
  const pc = Object.values(s.state.combatants).filter((c) => c.side === 'party' && !c.summon)[o];
  const foe = Object.values(s.state.combatants).find((c) => c.side === 'enemies');
  const olay = [...(pc ? [{ type: 'extra_damage', actorId: foe.id, targetId: pc.id, label: 'Claw', rolls: [99], raw: 99, applied: 99, damageType: 'slashing', damageNote: 'normal', targetHpAfter: 0, effects: [{ kind: 'instant_death' }] }] : []), { type: 'battle_finished', winner: win }];
  kayit.saveAkinSavas({ ...s, events: [...s.events, ...olay], state: indir.applyEvents(s.state, olay) });
  return pc?.name ?? null;
}, [kazanan, olen]);
/** Süren Akın savaşını verilen tura, partinin sıradaki son üyesine getirir (turu bitince yeni tur başlar); `yoldas`: yoldaşın sırasına. */
const turaGetir = (p, tur, yoldas = false) => p.evaluate(async ([round, y]) => {
  const [veri, i18n, kayit, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinSave.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
  await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
  const s = kayit.loadAkinSavas();
  const son = s.state.order.filter((id) => s.state.combatants[id].side === 'party' && !s.state.combatants[id].summon && (!y || s.state.combatants[id].yoldas)).at(-1);
  const olay = [{ type: 'turn_ended', actorId: s.state.order[s.state.turnIndex], nextActorId: son, round }];
  kayit.saveAkinSavas({ ...s, events: [...s.events, ...olay], state: indir.applyEvents(s.state, olay) });
}, [tur, yoldas]);
/** İki kaydın farklı alanları (yol: önce → sonra). */
const alanFarki = (a, b, yol = '') => {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return [`${yol}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => alanFarki(a[k], b[k], `${yol}/${k}`));
};
const akinAc = async (p) => { await p.goto(url); await p.click('[data-testid="home-akin"]'); };

/** AKIN-20: seviye bandı → dört kart → görevli savaş; görevler savaş ekranında gerçekten biter. */
async function tabloBolumu(p, { ad, adim, resim }) {
  const tasmaz = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && [...document.querySelectorAll('.akin-tkart, .akin-tkart *')].every((x) => x.scrollWidth <= x.clientWidth + 1 || getComputedStyle(x).display === 'inline'));
  const kartlar = () => p.evaluate(() => [...document.querySelectorAll('.akin-tkart')].map((k) => ({ z: k.dataset.testid.replace('akin-kart-', ''), on: k.getAttribute('aria-checked') === 'true', yazi: k.innerText, resim: [...k.querySelectorAll('img')].some((i) => i.complete && i.naturalWidth > 0), x: Math.round(k.getBoundingClientRect().x), y: Math.round(k.getBoundingClientRect().y) })));
  const bant = (n) => p.locator('.akin-tablolar').getByRole('radio', { name: n, exact: true });
  const turuBitir = async (kosul) => {
    for (let i = 0; i < 200 && !(await p.locator(kosul).count()); i++) {
      // Dikey telefonda düğme kapalı çekmecede.
      const tutamak = p.locator('[data-testid="sheet-handle"][aria-expanded="false"]');
      if (await tutamak.count()) await tutamak.click({ timeout: 3000 }).catch(() => {});
      const b = p.getByRole('button', { name: /^Turu bitir/ }).first();
      if (await b.isVisible().catch(() => false)) await b.click({ timeout: 3000 }).catch(() => {});
      await p.waitForTimeout(500);
    }
    await p.waitForSelector(kosul, { timeout: 5000 });
  };
  const savasta = () => p.waitForFunction(() => !!document.querySelector('[data-testid="gorev-serit"]'));

  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-basla"]:not([disabled])');
  await p.click('[data-testid="akin-biyom-col"]');
  await p.waitForFunction(() => document.querySelectorAll('.akin-tkart').length === 4 && [...document.querySelectorAll('.akin-tkart img')].every((i) => i.complete && i.naturalWidth > 0));
  bekle(await bant('5–8').getAttribute('aria-checked') === 'true', 'bant partinin seviyesiyle gelmedi (5. seviye → 5–8)');
  let k = await kartlar();
  bekle(k.map((x) => x.z).join() === 'kolay,normal,zor,kabus' && k.every((x) => x.resim && /\d savaş/.test(x.yazi) && /Final: \S/.test(x.yazi) && /⚑ \d\. savaş: /.test(x.yazi) && /Henüz oynanmadı/.test(x.yazi)), `kart eksik: ${JSON.stringify(k)}`);
  bekle(k.filter((x) => x.on).map((x) => x.z).join() === 'normal' && new Set(k.map((x) => x.x)).size === (ad === 'telefon' ? 1 : 2), 'kart seçimi ya da sütunu yanlış');
  bekle(await tasmaz(), 'kartlar yana taşıyor');
  bekle(await p.locator('[data-testid="akin-bant-uyari"]').count() === 0, 'partinin bandında uyarı var');
  await p.waitForTimeout(700);
  bekle(await p.evaluate(() => { const r = document.querySelector('.akin-tablolar').getBoundingClientRect(); return r.top >= -2 && (r.top < 60 || window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2); }), 'biyom seçilince kartlar görünmüyor');
  await resim('t1-kartlar-pencere');
  await resim('t1-kartlar', true);
  await bant('17–20').click();
  k = await kartlar();
  bekle(/Partin 5\. seviye/.test(await p.locator('[data-testid="akin-bant-uyari"]').innerText()) && !(await p.locator('[data-testid="akin-basla"]').isDisabled()), 'bant dışında uyarı yok ya da başlanamıyor');
  bekle(/Neredeyse yenilmez/.test(k.at(-1).yazi) && !/Neredeyse yenilmez/.test(k[0].yazi), '"Neredeyse yenilmez" yanlış kartta');
  bekle(await tasmaz(), '17–20 kartları yana taşıyor');
  await resim('t2-bant-disi', true);
  await bant('5–8').click();
  adim('Çöl: bant partiden geldi, dört kart (boss çizimi, görev), bant dışında uyarı, ☠ yalnız Kâbus');

  // Dayanma görevi savaş ekranında biter: 6. turun sonu.
  await p.click('[data-testid="akin-kart-kolay"]');
  await p.click('[data-testid="akin-basla"]');
  await savasta();
  bekle(/Suyun başını 6 tur tut/.test(await p.locator('[data-testid="gorev-serit"]').innerText()) && /Tur 1\/6/.test(await p.locator('[data-testid="gorev-serit"]').innerText()), `görev şeridi: ${await p.locator('[data-testid="gorev-serit"]').innerText()}`);
  await p.waitForTimeout(1200);
  await resim('t3-gorev-savas');
  await p.goto(url);
  await turaGetir(p, 6);
  await akinAc(p);
  await p.click('[data-testid="akin-savas"]');
  await savasta();
  bekle(/Tur 6\/6/.test(await p.locator('[data-testid="gorev-serit"]').innerText()), 'şeritte tur ilerlemedi');
  await turuBitir('[data-testid="gorev-sonuc"]');
  bekle(/Görev tamamlandı: Suyun başını 6 tur tut/.test((await p.locator('[data-testid="gorev-sonuc"]').innerText()).replace(/\s+/g, ' ')) && /bir eşya daha/.test(await p.locator('[data-testid="gorev-sonuc"]').innerText()), 'savaş sonunda görev yazmıyor');
  await resim('t4-gorev-tamam');
  await p.locator('.summary').getByRole('button', { name: 'Akın', exact: true }).click();
  await p.waitForSelector('[data-testid="akin-gorev"][data-hal="tamam"]');
  bekle(await p.locator('[data-testid="akin-odul-esya"]').count() === 2, 'görev payı teklifte yok');
  bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'savaş arası yana taşıyor');
  await resim('t5-ara', true);
  adim('görev şeritte ilerledi, 6. turun sonunda canlı bitti; sonuç kartı ve savaş arası "tamamlandı", ikinci eşya sunuldu');
  await p.getByRole('button', { name: 'Koşuyu bırak' }).click();
  await p.getByRole('button', { name: 'Evet, bırak' }).click();

  // Tur sınırlı ulaşma görevi başarısız: parti ayakta, ödül yok, akın sürer.
  await p.click('[data-testid="akin-biyom-col"]');
  await p.click('[data-testid="akin-kart-zor"]');
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item');
  await savasiBitir(p);
  await akinAc(p);
  await p.click('[data-testid="akin-odul-kisa"]'); await p.click('[data-testid="akin-al"]');
  bekle(/Görev: /.test(await p.locator('[data-testid="akin-sonraki"]').innerText()), 'sıradaki görev düğmede yazmıyor');
  await resim('t6-siradaki-gorev', true);
  await p.click('[data-testid="akin-sonraki"]');
  await savasta();
  const sinir = Number(/(\d+) tur geçerse/.exec(await p.locator('[data-testid="gorev-serit"]').innerText())?.[1]);
  bekle(sinir > 0, 'tur sınırı şeritte yok');
  await p.goto(url);
  await turaGetir(p, sinir);
  await akinAc(p);
  await p.click('[data-testid="akin-savas"]');
  await savasta();
  await turuBitir('[data-testid="gorev-sonuc"]');
  const son = await p.locator('.summary').innerText();
  bekle(/Görev başarısız, parti ayakta/.test(son) && /ödülü yok/.test(son) && !/üşmanlar kazandı/.test(await p.locator('body').innerText()), `başarısız görev: ${son}`);
  await resim('t7-gorev-basarisiz');
  await p.locator('.summary').getByRole('button', { name: 'Akın', exact: true }).click();
  await p.waitForSelector('[data-testid="akin-gorev"][data-hal="basarisiz"]');
  bekle(await p.locator('.akin-odul').count() === 0 && !(await p.locator('[data-testid="akin-sonraki"]').isDisabled()), 'başarısız görevden sonra ödül var ya da akın sürmüyor');
  await resim('t8-ara-basarisiz', true);
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item');
  await savasiBitir(p, { kazanan: 'enemies' });
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-gorevler"]');
  bekle(/başarısız/.test(await p.locator('[data-testid="akin-gorevler"]').innerText()), 'koşu sonunda görev listesi yok');
  await resim('t9-sonuc', true);
  adim('tur sınırı dolan görev: bozgun yerine "parti ayakta", ödülsüz sürdü; koşu sonunda görevler listelendi');

  // İngilizce: aynı kartlar, taşma yok.
  await p.evaluate(() => { localStorage.removeItem('rpg-battle-akin'); localStorage.setItem('rpg-battle-lang', 'en'); });
  await akinAc(p);
  await p.click('[data-testid="akin-biyom-yeralti"]');
  await bant('17–20').click();
  await p.waitForFunction(() => document.querySelectorAll('.akin-tkart').length === 4 && [...document.querySelectorAll('.akin-tkart img')].every((i) => i.complete && i.naturalWidth > 0));
  k = await kartlar();
  bekle(/Nearly unbeatable/.test(k.at(-1).yazi) && k.every((x) => !/[ğışĞİŞ]/.test(x.yazi.replace(/Final: .*/, ''))) && await tasmaz(), `EN kartlar: ${JSON.stringify(k.map((x) => x.yazi))}`);
  await resim('t10-en', true);
  await p.evaluate(() => localStorage.setItem('rpg-battle-lang', 'tr'));
  adim('EN kartlar tam ve taşmıyor');
}

/** AKIN-YOLDAS. */
async function yoldasBolumu(p, { ad, adim, resim }) {
  const tasmaz = async (yer) => bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${yer} yana taşıyor`);
  const kayitli = () => p.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters')).map((c) => c.yoldaslar ?? null));
  /** Pencerede arayıp ekler, kapatır. */
  const ekle = async (kok, ara, id) => {
    await kok.locator('[data-testid="yoldas-ekle"] > summary').click();
    await kok.locator('[data-testid="yoldas-ara"]').fill(ara);
    await kok.locator(`[data-yoldas="${id}"]`).click();
  };
  const pencere = p.locator('[data-testid="yoldas-pencere"]');
  await p.goto(url);
  await p.evaluate(async () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith('rpg-battle-akin')) localStorage.removeItem(k);
    const f = await import('/src/screens/fixtures.ts');
    localStorage.setItem('rpg-battle-characters', JSON.stringify(f.demoCharacters().slice(0, 4).map((c, i) => ({ ...c, id: `k${i + 1}`, sheet: { ...c.sheet, level: 5 } }))));
  });
  // Karakter kartı: kat boşken "Yoldaş ekle", eklenince jeton ve ad.
  await p.goto(url);
  await p.click('.home-card.player');
  const kart = p.locator('.char-card').first();
  bekle(/Yoldaş ekle/.test(await kart.locator('[data-testid="yoldas-kati"] > summary').innerText()), 'kartta "Yoldaş ekle" yok');
  await kart.locator('[data-testid="yoldas-kati"] > summary').click();
  await ekle(kart, 'hexonia', 'dragon-of-hexonia-a');
  bekle(await kart.locator('[data-testid="yoldas-aday"]').count() === 1, 'Dragon of Hexonia listede bir kez değil');
  await kart.locator('[data-testid="yoldas-cikar"]').click();
  await kart.getByRole('button', { name: 'Evet, çıkar' }).click();
  await kart.locator('[data-testid="yoldas-ara"]').fill('wolf');
  await kart.locator('[data-yoldas="wolf"]').click();
  await kart.locator('.yoldas-ad').fill('Boz');
  await kart.locator('.yoldas-ad').blur();
  await p.waitForFunction(() => /savaşa: Boz/.test(document.querySelector('[data-testid="yoldas-kati"] > summary').innerText));
  await kart.locator('[data-testid="yoldas-kati"] > summary').click();
  await p.waitForFunction(() => { const i = document.querySelector('[data-testid="yoldas-kati"] > summary img'); return i?.complete && i.naturalWidth > 0; });
  await tasmaz('Karakterlerim');
  await resim('y1-kart');
  adim('karakter kartı: "Yoldaş ekle" katı, eklenince jeton ve ad; Dragon of Hexonia listede bir kez');

  // Akın kurulumu: üyenin yanında yoldaşı; "+ Yoldaş" penceresi.
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-basla"]:not([disabled])');
  const dugme = (i) => p.locator('.akin-uye-kutu').nth(i).locator('[data-testid="yoldas-dugme"]');
  bekle(/Boz/.test(await dugme(0).innerText()) && /\+ Yoldaş/.test(await dugme(1).innerText()), 'yoldaş düğmeleri eksik');
  await tasmaz('Akın kurulumu');
  await resim('y2-akin-kurulum');
  await dugme(1).click();
  await pencere.waitFor();
  await ekle(pencere, 'gammanite', 'gammadrake');
  await pencere.locator('[data-testid="yoldas-uyari"]').waitFor();
  await tasmaz('yoldaş penceresi');
  await resim('y3-pencere');
  await p.keyboard.press('Escape');
  await pencere.waitFor({ state: 'detached' });
  bekle(/Gammanite ⚠/.test(await dugme(1).innerText()), 'eklenen yoldaş üyenin yanında değil');
  bekle(/en iyi dereceye yazılmaz/.test(await p.locator('[data-testid="akin-guclu-yoldas"]').innerText()), 'güçlü yoldaş uyarısı yok');
  await p.locator('[data-testid="akin-guclu-yoldas"]').scrollIntoViewIfNeeded();
  await resim('y4-guclu-uyari');
  adim('Akın kurulumu: jeton + ad, "+ Yoldaş" penceresi, başlamadan önce derece uyarısı');

  // Güçlü yoldaşla koşu: oynanır, eşya sunulur, derece yazılmaz.
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  await savasiBitir(p);
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-odul-esya"]');
  bekle( await p.locator('[data-testid="akin-yoldas"]').count() === 2, 'güçlü yoldaşlı koşuda ödül ya da yoldaş satırı yok');
  bekle(await p.evaluate(() => localStorage.getItem('rpg-battle-akin-dereceler')) === null, 'güçlü yoldaşlı koşu dereceye yazıldı');
  await p.getByRole('button', { name: 'Koşuyu bırak' }).click();
  await p.getByRole('button', { name: 'Evet, bırak' }).click();
  await dugme(1).click();
  await pencere.locator('[data-testid="yoldas-cikar"]').click();
  await pencere.getByRole('button', { name: 'Evet, çıkar' }).click();
  await p.click('[data-testid="yoldas-kapat"]');
  bekle(await p.locator('[data-testid="akin-guclu-yoldas"]').count() === 0, 'uyarı kalkmadı');

  // Zayıf yoldaşla: savaşta kendi sırası, yaralı taşınır, ölür, Diriltme ile döner.
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  // Sıra yoldaşa getirilir (rastgele zarda sırasından önce düşebilir).
  await p.goto(url);
  await turaGetir(p, 1, true);
  await akinAc(p);
  await p.click('[data-testid="akin-savas"]');
  await p.waitForSelector('.strip-item.now');
  await p.waitForTimeout(1200);
  const tutamak = p.locator('[data-testid="sheet-handle"][aria-expanded="false"]');
  if (await tutamak.count()) await tutamak.click();
  const yz = p.getByRole('button', { name: /Yapay zekâ oynasın/ }).first();
  await yz.waitFor();
  await resim('y5-savas');
  await yz.click();
  await yz.waitFor({ state: 'hidden' });
  await p.waitForTimeout(1500);
  await p.goto(url);
  await p.evaluate(async () => {
    const [veri, i18n, kayit, indir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinSave.ts', '/src/battle/reduce.ts'].map((x) => import(/* @vite-ignore */ x)));
    await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
    const s = kayit.loadAkinSavas(), l = Object.values(s.state.combatants), y = l.find((c) => c.yoldas), foe = l.find((c) => c.side === 'enemies');
    const olay = [{ type: 'extra_damage', actorId: foe.id, targetId: y.id, label: 'Claw', rolls: [5], raw: 5, applied: 5, damageType: 'slashing', damageNote: 'normal', targetHpAfter: 0, effects: [{ kind: 'instant_death' }] }, { type: 'battle_finished', winner: 'party' }];
    kayit.saveAkinSavas({ ...s, events: [...s.events, ...olay], state: indir.applyEvents(s.state, olay) });
  });
  await akinAc(p);
  await p.waitForSelector('.akin-yoldas.olu');
  await p.click('[data-testid="akin-odul-diriltme"]');
  await tasmaz('savaş arası');
  await resim('y6-diriltme', true);
  await p.click('[data-testid="akin-al-yoldas"]');
  bekle(/\b1\/11 HP/.test(await p.locator('[data-testid="akin-yoldas"]').innerText()), `dirilen yoldaş 1 HP değil: ${await p.locator('[data-testid="akin-yoldas"]').innerText()}`);
  await p.getByRole('button', { name: /^Uzun dinlen/ }).click();
  await p.waitForFunction(() => /11\/11 HP/.test(document.querySelector('[data-testid="akin-yoldas"]').innerText));
  bekle(JSON.stringify((await kayitli())[0]) === JSON.stringify([{ no: 'y1', canavar: 'wolf', ad: 'Boz' }]), `asıl yoldaş değişti: ${JSON.stringify((await kayitli())[0])}`);
  bekle(await p.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-akin-dereceler') ?? '{}')['normal:5']) === 1, 'zayıf yoldaşlı koşu dereceye yazılmadı');
  adim('savaşta kendi sırası; ölünce Diriltme ile 1 HP döndü, uzun dinlenme doldurdu; asıl kayıt aynı, derece yazıldı');

  // Game Master kurulumu (odasız): parti satırında aynı düğme.
  await p.click('.akin header .ghost');
  await p.click('[data-testid="home-room-create"]');
  await p.click('[data-testid="oda-create"]');
  await p.waitForSelector('[data-testid="party-chip"]');
  const gm = p.locator('.gm-parti-uye');
  bekle(/Boz/.test(await gm.nth(0).innerText()) && /\+ Yoldaş/.test(await gm.nth(1).innerText()), 'kurulumda yoldaş düğmesi yok');
  await gm.nth(0).scrollIntoViewIfNeeded();
  await tasmaz('Game Master kurulumu');
  await resim('y7-gm');
  await gm.nth(1).locator('[data-testid="yoldas-dugme"]').click();
  await pencere.locator('[data-testid="yoldas-panel"]').waitFor();
  await p.click('[data-testid="yoldas-kapat"]');
  adim('Game Master kurulumu: parti satırında yoldaş ve "+ Yoldaş" penceresi');
}

async function senaryo(ad, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, ...(ad === 'telefon' ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  p.setDefaultTimeout(45_000);
  p.on('pageerror', (e) => hatalar.push(`${ad}: ${e}`));
  p.on('dialog', (d) => { void d.accept(); });
  await p.addInitScript(() => { for (const [x, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['reactions', '{"player":"never","enemy":"ai"}']]) localStorage.setItem(`rpg-battle-${x}`, v); });
  const adim = (s) => console.log(`· ${ad}: ${s}`);
  const resim = async (x, tam = false) => { if (ekran) { await p.waitForTimeout(500); await p.screenshot({ path: join(ekran, `akin-${ad}-${x}.png`), fullPage: tam }); } };

  /** Süren savaşı kazanır, ödülü alır, sonraki savaşı açar. */
  const gec = async (odul = 'kisa') => {
    await savasiBitir(p);
    await akinAc(p);
    await p.click(`[data-testid="akin-odul-${odul}"]`);
    await p.locator('[data-testid="akin-al"]').first().click();
    await p.click('[data-testid="akin-sonraki"]');
    await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  };

  if (arg('bolum') === 'yoldas') { await yoldasBolumu(p, { ad, adim, resim }); await ctx.close(); return; }
  if (arg('bolum') !== 'genel') await tabloBolumu(p, { ad, adim, resim });
  if (arg('bolum') === 'tablo') { await ctx.close(); return; }
  await p.goto(url);
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('rpg-battle-akin') || k === 'rpg-battle-zar-acilanlar') localStorage.removeItem(k); });
  await p.goto(url);
  await p.waitForSelector('[data-testid="home-akin"]');
  await resim('1-menu');
  await p.click('[data-testid="home-akin"]');
  await p.waitForSelector('[data-testid="akin-basla"]:not([disabled])');
  bekle(await p.locator('.akin-uye.on').count() === 4, 'hazır parti dört kişi değil');
  // AKIN-20: on bir kart ve ayrı Malek Koşusu kartı, görselleri yüklü; Karışık seçili; telefonda iki sütun (Karışık bütün satır), masaüstünde üç.
  const kartlar = await p.evaluate(() => [...document.querySelectorAll('.akin-biyom')].map((b) => { const r = b.getBoundingClientRect(); const i = b.querySelector('img'); return { id: b.dataset.testid.replace('akin-biyom-', ''), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), img: i.complete && i.naturalWidth > 0, on: b.getAttribute('aria-checked') === 'true', tasan: b.querySelector('strong').scrollWidth > r.width }; }));
  bekle(kartlar.length === 12 && kartlar.at(-1).id === 'malek' && kartlar.every((k) => k.img && !k.tasan && k.h >= 44), `biyom kartları eksik: ${JSON.stringify(kartlar)}`);
  bekle(kartlar.filter((k) => k.on).map((k) => k.id).join() === 'karisik', 'Karışık seçili gelmedi');
  bekle(new Set(kartlar.map((k) => k.x)).size === (ad === 'telefon' ? 2 : 3), `biyom kartlarının sütunu: ${JSON.stringify(kartlar.map((k) => k.x))}`);
  bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'kurulum yana taşıyor');
  await resim('2-kurulum', true);
  await p.click('[data-testid="akin-basla"]');
  // Boss girişi yoksa doğrudan savaş: parti sırası gelene dek düşman turları düğmesiz geçer.
  await p.waitForSelector('.strip-item.now');
  await p.waitForFunction(() => !!document.querySelector('.strip-item.now') && !document.querySelector('.enemy-play') && !document.querySelector('[data-testid="battle-start"]'));
  await p.waitForTimeout(1500);
  bekle(await p.locator('.enemy-play').count() === 0, 'düşman turu düğme bekliyor');
  await resim('3-savas');
  adim('tek dokunuşla savaş; düşman turları kendiliğinden');
  const menuAc = async () => { await p.locator('.hud-corner button', { hasText: '≡' }).first().click(); };
  await menuAc();
  const menu = await p.locator('.options-pop, .hud-pop').first().innerText().catch(() => p.locator('body').innerText());
  bekle(!/Game Master|Kaydet|Yükle/.test(menu), `savaş menüsünde Game Master / kayıt araçları var: ${menu}`);
  await p.getByRole('button', { name: 'Akın', exact: true }).last().click();
  await p.waitForSelector('[data-testid="akin-savas"]');
  bekle(/Savaşa dön/.test(await p.locator('[data-testid="akin-savas"]').innerText()), 'yarım savaşa dönüş yok');
  await p.goto(url);
  bekle(/Akın sürüyor/.test(await p.locator('[data-testid="home-akin"]').innerText()), 'ana menüde yarım koşu yok');
  await p.click('[data-testid="home-akin"]');
  await p.click('[data-testid="akin-savas"]');
  await p.waitForSelector('.strip-item.now');
  adim('sayfa yenilenince savaş ana menüden sürüyor');

  const olen = await savasiBitir(p, { olen: 1 });
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-odul-diriltme"]');
  bekle(await p.locator('[data-testid="akin-sonraki"][disabled]').count() === 1, 'ödül seçilmeden ilerleniyor');
  await p.click('[data-testid="akin-odul-diriltme"]');
  await resim('4-odul', true);
  await p.locator('[data-testid="akin-al"]', { hasText: olen }).click();
  bekle(/\b1\/\d+ HP/.test(await p.locator('.akin-kart', { hasText: olen }).innerText()), 'dirilen 1 HP değil');
  await p.getByRole('button', { name: /^Kısa dinlen \(2 hak\)/ }).click();
  await p.waitForSelector('text=Kısa dinlen (1 hak)');
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  adim(`ölen ${olen} Diriltme ödülüyle 1 HP döndü, dinlenme hakkı düştü, 2. savaş açıldı`);
  for (let i = 2; i <= 5; i++) {
    await savasiBitir(p);
    await akinAc(p);
    if (i === 5) break;
    await p.click('[data-testid="akin-odul-kisa"]'); await p.click('[data-testid="akin-al"]');
    if (i === 4) bekle(/Boss/.test(await p.locator('[data-testid="akin-sonraki"]').innerText()), 'son savaş boss değil');
    await p.click('[data-testid="akin-sonraki"]');
    await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
    if (i === 4) await resim('5-boss');
  }
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  const son = await p.locator('main').innerText();
  bekle(/Akın tamamlandı/.test(son) && /5\/5 savaş/.test(son) && /Yeni zar açıldı/.test(son), `sonuç ekranı eksik: ${son}`);
  bekle(await p.evaluate(() => localStorage.getItem('rpg-battle-characters')) === null || await p.evaluate(() => JSON.parse(localStorage.getItem('rpg-battle-characters')).length) === 0, 'hazır parti kayda yazıldı');
  await p.click('[data-testid="akin-yeni"]');
  await p.waitForSelector('[data-testid="akin-basla"]');
  bekle(/En iyi: 5\/5/.test(await p.locator('main').innerText()), 'en iyi derece yok');
  adim('boss yenildi: sonuç, zar teması, en iyi derece');

  // Tablo akını: seçilen biyomun haritalarında, tablodaki savaş sayısıyla başlar, başlıkta adı; derecesi kendi kartında, Karışık'ınki değişmez.
  await p.click('[data-testid="akin-biyom-orman"]');
  bekle(await p.locator('.akin-secim', { hasText: /Uzunluk|Zorluk/ }).count() === 0 && await p.locator('.akin-tkart').count() === 4, 'tablo akınında uzunluk seçiliyor ya da kartlar yok');
  await resim('8-biyom', true);
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  const rota = await p.evaluate(() => { const l = JSON.parse(localStorage.getItem('rpg-battle-akin')).events.map((e) => e.route ?? e.state?.route).find(Boolean); return { biyom: l.kosu.biyom, bant: l.kosu.bant, haritalar: l.stops.map((x) => x.harita.mapId) }; });
  bekle(rota.biyom === 'orman' && rota.bant >= 1 && rota.haritalar.every((x) => x.startsWith('orman')) && rota.haritalar.at(-1) === 'orman-aciklik' && new Set(rota.haritalar).size === 6, `biyom güzergâhı: ${JSON.stringify(rota)}`);
  await savasiBitir(p);
  await akinAc(p);
  bekle(/Orman/.test(await p.locator('[data-testid="akin-biyom-adi"]').innerText()), 'koşu başlığında biyom adı yok');
  await p.click('[data-testid="akin-odul-kisa"]'); await p.click('[data-testid="akin-al"]');
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  await savasiBitir(p, { kazanan: 'enemies' });
  await akinAc(p);
  await p.click('[data-testid="akin-yeni"]');
  await p.waitForSelector('[data-testid="akin-basla"]');
  const kartYazi = async (id) => (await p.locator(`[data-testid="akin-biyom-${id}"]`).innerText()).replace(/\s+/g, ' ').trim();
  bekle(/1\/6/.test(await kartYazi('orman')) && /5\/5/.test(await kartYazi('karisik')) && !/\//.test(await kartYazi('dag')), `kart dereceleri: ${await kartYazi('orman')} | ${await kartYazi('karisik')} | ${await kartYazi('dag')}`);
  adim('tablo akını: Orman haritaları, final Kadim Açıklık, başlıkta ad, kendi derecesi');

  // Malek Koşusu: ayrı kart; zorluk ve uzunluk yok; altı savaş ödülsüz ve dinlenmesiz.
  const malekBasla = async () => { await p.click('[data-testid="akin-biyom-malek"]'); await p.click('[data-testid="akin-basla"]'); await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro')); };
  await p.click('[data-testid="akin-biyom-malek"]');
  bekle(/20\. seviye/.test(await p.locator('[data-testid="akin-biyom-malek"]').innerText()), 'Malek kartında uyarı yok');
  bekle(await p.locator('.akin-secim', { hasText: /Zorluk|Uzunluk/ }).count() === 0, 'Malek Koşusu\'nda zorluk ya da uzunluk seçiliyor');
  bekle(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Malek kurulumu yana taşıyor');
  await resim('9-malek-kurulum', true);
  await malekBasla();
  await resim('10-malek-savas');
  /** Süren savaşı bitirip savaş arasına döner. */
  const bitirDon = async (x) => { await savasiBitir(p, x); await akinAc(p); };
  const altiSavas = async () => {
    for (let i = 1; i <= 6; i++) {
      await bitirDon({ olen: i === 6 ? 1 : -1 });
      await p.waitForSelector('[data-testid="akin-sonraki"]');
      bekle(await p.locator('.akin-odul, .akin-dinlen').count() === 0, `Malek ${i}: ödül ya da dinlenme sunuldu`);
      if (i === 1) await resim('11-malek-ara', true);
      if (i === 6) bekle(/Uzun dinlen/.test(await p.locator('[data-testid="akin-sonraki"]').innerText()) && await p.locator('.akin-kart.olu').count() === 1, 'altıncıdan sonra uzun dinlenme ya da ölü yok');
      await p.click('[data-testid="akin-sonraki"]');
      await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro') || !!document.querySelector('[data-testid="akin-teklif"]'));
    }
  };
  await altiSavas();
  await p.waitForSelector('[data-testid="akin-teklif"]');
  const can = () => p.evaluate(() => [...document.querySelectorAll('.akin-kart .akin-can')].map((x) => x.getAttribute('aria-label')));
  bekle((await can()).length === 4 && (await can()).every((x) => { const [a, b] = x.match(/\d+/g); return a === b; }), `dinlenmeden sonra herkes tam canda değil: ${await can()}`);
  await resim('12-malek-teklif', true);
  await p.goto(url);
  bekle(/7\/7\. savaş · Malek Koşusu/.test(await p.locator('[data-testid="home-akin"]').innerText()), 'ana menüde teklif sahnesindeki koşu yok');
  await p.click('[data-testid="home-akin"]');
  await p.waitForSelector('[data-testid="akin-teklif"]');
  bekle(await p.evaluate(() => [...document.querySelectorAll('.akin-sahne img')].every((i) => i.complete && i.naturalWidth > 0) && document.documentElement.scrollWidth <= window.innerWidth), 'teklif sahnesinin görseli ya da eni bozuk');
  adim('Malek Koşusu: altı savaş ödülsüz ve dinlenmesiz, ölen dirildi, teklif sahnesi sayfa yenilenince sürüyor');
  await p.click('[data-testid="akin-ret"]');
  await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  await bitirDon({ kazanan: 'enemies' });
  await p.waitForSelector('[data-testid="akin-deneme"]');
  bekle(/2\. deneme/.test(await p.locator('[data-testid="akin-teklif"]').innerText()) && /6\/7 ile bitir/.test(await p.locator('[data-testid="akin-bitir"]').innerText()), 'yenilgiden dönüş: deneme sayısı ya da bitirme yok');
  await resim('13-malek-donus', true);
  await p.click('[data-testid="akin-ret"]');
  await p.waitForFunction(() => !!document.querySelector('.strip-item') || !!document.querySelector('.boss-intro'));
  await bitirDon();
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  bekle(/7\/7 savaş kazanıldı · 2\. deneme/.test(await p.locator('main').innerText()), `Malek sonucu: ${await p.locator('main').innerText()}`);
  await resim('14-malek-zafer', true);
  await p.click('[data-testid="akin-yeni"]');
  bekle(/7\/7 · 2\. deneme/.test(await kartYazi('malek')) && /5\/5/.test(await kartYazi('karisik')), `Malek derecesi: ${await kartYazi('malek')}`);
  await malekBasla();
  await altiSavas();
  await p.click('[data-testid="akin-kabul"]');
  bekle(await p.locator('[data-testid="akin-sonuc"]').count() === 0, 'kabul sormadan bitirdi');
  await p.click('[data-testid="akin-onayla"]');
  await p.waitForSelector('[data-testid="akin-sonuc"]');
  bekle(/Teklifi kabul ettin/.test(await p.locator('main').innerText()) && /6\/7 savaş/.test(await p.locator('main').innerText()) && !/Yeni zar/.test(await p.locator('main').innerText()), 'kabul sonucu yanlış');
  await resim('15-malek-kabul', true);
  await p.click('[data-testid="akin-yeni"]');
  bekle(/7\/7 · 2\. deneme/.test(await kartYazi('malek')), 'kabul iyi dereceyi ezdi');
  adim('Malek Koşusu: Kara\'ya yenilen 2. denemeyle döndü ve kazandı; ikinci koşuda teklif kabul edildi, derece korundu');

  // Kendi karakterleriyle: kopya oynar, sonda bir eşya asıl karaktere.
  await p.evaluate(async () => {
    const [veri, i18n, hazir] = await Promise.all(['/src/data/index.ts', '/src/i18n/index.ts', '/src/app/akinHazir.ts'].map((x) => import(/* @vite-ignore */ x)));
    await Promise.all([veri.loadMonsters(), veri.loadClassData(), i18n.ensureLang?.()]);
    localStorage.setItem('rpg-battle-characters', JSON.stringify(hazir.hazirParti(5)));
  });
  await akinAc(p);
  // Uygulama yeni yazılmış kaydı açılışta sürümüyle bir kez yazar; karşılaştırma ondan sonra.
  await p.waitForFunction(() => !!JSON.parse(localStorage.getItem('rpg-battle-characters'))[0].surum);
  const once = await p.evaluate(() => localStorage.getItem('rpg-battle-characters'));
  await p.waitForSelector('[data-testid="akin-basla"]');
  bekle(await p.locator('.akin-uye.on:not([disabled])').count() === 4, 'kendi kadrosu seçili gelmedi');
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  await savasiBitir(p, { olen: 0 });
  await akinAc(p);
  await p.click('[data-testid="akin-odul-esya"]');
  await p.locator('[data-testid="akin-al"]').first().click();
  await p.click('[data-testid="akin-sonraki"]');
  await p.waitForSelector('.strip-item.now');
  for (let i = 2; i <= 3; i++) await gec();
  const simdi = await p.evaluate(() => localStorage.getItem('rpg-battle-characters'));
  bekle(simdi === once, `koşu sürerken asıl karakter değişti: ${alanFarki(JSON.parse(once), JSON.parse(simdi)).join(', ')}`);
  await savasiBitir(p, { kazanan: 'enemies' });
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-ver"]');
  await resim('6-sonuc', true);
  const kim = await p.locator('[data-testid="akin-ver"]').first().innerText();
  await p.locator('[data-testid="akin-ver"]').first().click();
  await p.waitForSelector('.akin-verildi');
  // Görev KUSANMA: kazanılan silah, zırh ya da kalkan kuşanılır, yerinden çıkan çantaya geçer; beklenen kâğıt oyunun kendi işlevinden.
  const fark = await p.evaluate(async ([o, ad2]) => {
    const { esyaKazan, esyasiVar } = await import(/* @vite-ignore */ '/src/rules/kusanma.ts');
    const a = JSON.parse(o), b = JSON.parse(localStorage.getItem('rpg-battle-characters'));
    const i = b.findIndex((c) => c.sheet.name === ad2);
    const yeni = [...b[i].sheet.itemNames, ...(b[i].sheet.canta ?? [])].filter((n) => !esyasiVar(a[i].sheet, n) && a[i].sheet.armorName !== n);
    const sirali = (x) => JSON.stringify(x, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([m], [n]) => (m < n ? -1 : 1))) : v));
    if (yeni.length === 1) a[i].sheet = esyaKazan(a[i].sheet, yeni[0]);
    return { yeni, ayni: sirali(a) === sirali(b) };
  }, [once, kim]);
  bekle(fark.yeni.length === 1 && fark.ayni, `asıl karaktere yalnız bir eşya yazılmalıydı: ${JSON.stringify(fark)}`);
  bekle(await p.locator('[data-testid="akin-ver"]').count() === 0, 'ikinci eşya verilebiliyor');
  adim(`3 zaferden sonra yenilgide ${fark.yeni[0]} ${kim} karakterine yazıldı; ölüm ve başka alan yazılmadı`);

  // 7 savaş: bitiren, kazandıklarından birine ek olarak üç yeni eşyadan birini seçer.
  await p.click('[data-testid="akin-yeni"]');
  await p.getByRole('radio', { name: '7 savaş' }).click();
  await p.click('[data-testid="akin-basla"]');
  await p.waitForSelector('.strip-item.now');
  await gec('esya');
  for (let i = 2; i <= 6; i++) await gec();
  await savasiBitir(p);
  await akinAc(p);
  await p.waitForSelector('[data-testid="akin-ek-esya"]');
  bekle(await p.locator('[data-testid="akin-ek-esya"] .akin-odul').count() === 3, 'ek seçimde üç eşya yok');
  await resim('7-yedi', true);
  const say = () => p.evaluate(async () => {
    const { items } = await import(/* @vite-ignore */ '/src/data/index.ts');
    return JSON.parse(localStorage.getItem('rpg-battle-characters')).flatMap((c) => [...c.sheet.itemNames, ...(c.sheet.canta ?? [])]).filter((n) => items.some((x) => x.name === n)).length;
  });
  const ilk = await say();
  for (const x of ['akin-ek-esya', 'akin-esya']) { await p.locator(`[data-testid="${x}"] [data-testid="akin-ver"]`).first().click(); await p.waitForSelector(`[data-testid="${x}"] .akin-verildi`); }
  bekle(await say() === ilk + 2 && await p.locator('[data-testid="akin-ver"]').count() === 0, '7 savaşta iki eşya seçilmeliydi');
  adim('7 savaş bitti: ek seçimle birlikte iki eşya yazıldı');
  await ctx.close();
}

let sonuc = 0;
try {
  const yalniz = arg('yalniz');
  const l = [['telefon', { width: 360, height: 740 }], ['masaustu', { width: 1280, height: 800 }]].filter(([ad]) => !yalniz || ad === yalniz);
  for (const [ad, v] of l) await senaryo(ad, v);
  if (hatalar.length) throw new Error(`sayfa hataları:\n${hatalar.join('\n')}`);
  console.log('Akın uçtan uca: tamam');
} catch (e) { sonuc = 1; console.error(e); } finally { await browser.close(); await server.close(); }
process.exit(sonuc);
