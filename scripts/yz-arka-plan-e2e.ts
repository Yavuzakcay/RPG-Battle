/**
 * Görev YZ-ARKA-PLAN: yapay zekâ kararı arka planda hesaplanırken ekran donuyor mu, karar aynı mı (derlenmiş uygulama, gerçek tarayıcı).
 * Her savaş için düşman sırasındaki bir kayıt yüklenir ve "Düşmanı oynat" ile bir tur oynatılır; işçi açık ve kapalı (eski yol).
 * Ölçülen: turun süresi, ana iş parçacığının en uzun kesintisi (iki çizim karesi arası). Denetlenen: işçinin verdiği her karar,
 * yolladığımız durumdan Node'da yeniden hesaplanan kararla birebir aynı; sayfa hatası yok; savaş ekranından çıkınca işçi kapanır.
 *
 *   npm run build; npx vite-node scripts/yz-arka-plan-e2e.ts [-- --satir kizil,ak] [--tur 1,2,3] [--ekran <klasör>]
 */
import { chromium } from 'playwright';
import { preview } from 'vite';
import { createMapBattle, planParticipants } from '../src/app/setup';
import { kagitSheet } from '../src/app/sheetFoe';
import { serializeSession } from '../src/app/battleSave';
import { currentActorId, type BattleState, type Command } from '../src/battle';
import { chooseCommand } from '../src/battle/ai';
import { getMonster, loadClassData, loadMonsters } from '../src/data';
import { loadTrExtra } from '../src/i18n';
import { seededRng } from '../src/rules/dice';
import { partyAt } from '../src/sim/balance';
import { loadSimContent } from '../src/sim/simIcerik';
import { kararVer, type KararIstegi } from '../src/ui/kararVer';
import { contextFor, dispatch, GM_CONTEXT, type Session } from '../src/ui/session';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await loadSimContent();
const opt = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const satirlar = (opt('--satir') ?? 'kizil,ak').split(',');
const turlar = (opt('--tur') ?? '1,2,3').split(',').map(Number);
const ekran = opt('--ekran');

/** Bossun `tur`. turundaki sırası (önceki turlar yapay zekâyla oynanır). */
function kayit(hal: string, tur: number): Session {
  const cfg = { mapId: 'col', variantId: 'gunduz' };
  const kagit = kagitSheet(`kagit:malek-${hal}`) ?? kagitSheet(`kagit:${hal}`);
  const plan = planParticipants({ party: partyAt(20, 'boss-hedef-buyulu').map((x, i) => ({ id: `k${i + 1}`, sheet: x })),
    enemies: kagit ? [] : [{ monster: getMonster(hal), count: 2 }], sheetEnemies: kagit ? [{ id: 'b', sheet: kagit }] : [], ...cfg });
  const rng = seededRng(7);
  let s = dispatch(createMapBattle(plan, cfg, rng), { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let i = 0; i < 400 && s.state.status === 'active'; i++) {
    const id = currentActorId(s.state);
    if (s.state.combatants[id]!.side === 'enemies' && s.state.round >= tur) return s;
    let r = dispatch(s, chooseCommand(s.state), rng, contextFor(s.state, id));
    if (r.error !== null) r = dispatch(s, { type: 'end_turn', actorId: id }, rng);
    s = r;
  }
  throw new Error(`${hal}: ${tur}. tura gelinemedi`);
}

const sunucu = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = sunucu.resolvedUrls!.local[0]!;
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let hata = 0;
const denet = (ok: boolean, m: string) => { if (!ok) { hata++; console.log(`HATA  ${m}`); } };

async function oyna(metin: string, isci: boolean, ad: string) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  const hatalar: string[] = [];
  page.on('pageerror', (e) => hatalar.push(String(e)));
  await page.addInitScript(({ metin: m, isci: w }) => {
    for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['son-video', 'off'], ['reactions', '{"player":"always","enemy":"ai"}'], ['save', m]] as const) localStorage.setItem(`rpg-battle-${k}`, v);
    const g = window as unknown as { __k: Record<number, { istek: unknown; cmd?: unknown }>; Worker?: typeof Worker };
    g.__k = {};
    if (!w) { delete g.Worker; return; }
    const Asil = g.Worker!;
    g.Worker = class extends Asil {
      constructor(u: string | URL, o?: WorkerOptions) { super(u, o); this.addEventListener('message', (e) => { const k = g.__k[e.data.no]; if (k) k.cmd = e.data.cmd ?? { hata: e.data.hata }; }); }
      postMessage(x: { tur: string; no: number; istek: unknown }) { if (x.tur === 'karar') g.__k[x.no] = { istek: structuredClone(x.istek) }; super.postMessage(x); }
    } as typeof Worker;
  }, { metin, isci });
  await page.goto(url);
  await page.click('[data-testid="home-resume"]');
  await page.waitForSelector('[data-testid="battle-stage"]');
  const dugme = page.locator('.hud-btn.enemy-play').first();
  await dugme.waitFor();
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const g = window as unknown as { __kare: number; __son: number };
    g.__kare = 0; g.__son = performance.now();
    const tik = () => { const t = performance.now(); g.__kare = Math.max(g.__kare, t - g.__son); g.__son = t; requestAnimationFrame(tik); };
    requestAnimationFrame(tik);
  });
  const t0 = Date.now();
  await dugme.click();
  if (ekran && isci) { await page.waitForTimeout(150); await page.screenshot({ path: `${ekran}/${ad}.png` }); }
  await dugme.waitFor({ state: 'detached' });
  const sure = Date.now() - t0;
  await page.waitForTimeout(100);
  const { kare, kararlar } = await page.evaluate(() => { const g = window as unknown as { __kare: number; __k: Record<number, { istek: unknown; cmd?: unknown }> }; return { kare: g.__kare, kararlar: Object.values(g.__k) }; });
  denet(!hatalar.length, `${ad}: sayfa hatası ${hatalar.join(' | ')}`);
  denet(isci === kararlar.length > 0, `${ad}: işçi ${isci ? 'kullanılmadı' : 'kapalıyken kullanıldı'}`);
  let farkli = 0;
  for (const k of kararlar as Array<{ istek: KararIstegi; cmd?: Command }>) {
    if (!k.cmd) continue;
    if (JSON.stringify(kararVer({ ...k.istek, state: k.istek.state as BattleState })) !== JSON.stringify(k.cmd)) farkli++;
  }
  denet(farkli === 0, `${ad}: ${farkli} karar farklı`);
  denet(!isci || page.workers().length === 1, `${ad}: işçi sayısı ${page.workers().length}`);
  await ctx.close();
  return { sure, kare: Math.round(kare), karar: kararlar.length };
}

for (const h of satirlar) for (const t of turlar) {
  const metin = serializeSession(kayit(h, t));
  const eski = await oyna(metin, false, `${h}-${t}-eski`);
  const yeni = await oyna(metin, true, `${h}-${t}`);
  console.log(`${h} ${t}. tur  eski: tur ${eski.sure} ms, en uzun donma ${eski.kare} ms   arka plan: tur ${yeni.sure} ms, en uzun donma ${yeni.kare} ms (${yeni.karar} karar)`);
}
await browser.close();
await sunucu.httpServer.close();
console.log(hata ? `${hata} hata` : 'tamam');
process.exit(hata ? 1 : 0);
