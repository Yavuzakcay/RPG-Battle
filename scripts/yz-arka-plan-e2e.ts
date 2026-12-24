/**
 * Görev YZ-ARKA-PLAN: yapay zekâ kararı arka planda hesaplanırken ekran donuyor mu, karar aynı mı (derlenmiş uygulama, gerçek tarayıcı).
 * Her savaş için düşman sırasındaki bir kayıt yüklenir ve "Düşmanı oynat" ile bir tur oynatılır; işçi açık ve kapalı (eski yol).
 * Ölçülen: turun süresi, ana iş parçacığının en uzun kesintisi (iki çizim karesi arası). Denetlenen: işçinin verdiği her karar,
 * yolladığımız durumdan Node'da yeniden hesaplanan kararla birebir aynı; sayfa hatası yok; savaş ekranından çıkınca işçi kapanır.
 *
 * `--gecersiz`: karar beklenirken Game Master sırası gelen düşmanı oyundan çıkarır ("Teslim oldu" düğmesi varsa onunla, yoksa Exhaustion 6):
 * tur hemen bırakılır, geç gelen eski karar uygulanmaz, sıradaki düşman yeni durumdan düşünür.
 * `--kul` (Görev MALEK-CAGIRMA): birinci Kul oynadıktan sonra ikincisinin kararı beklenirken Malek teslim olur: Kullar kaybolur, eski karar
 * uygulanmaz; Malek son düşmansa savaş zaferle biter, yanında Ogre varsa sıra kaybolan Kul'da kalmaz ve savaş sürer.
 *
 *   npm run build; npx vite-node scripts/yz-arka-plan-e2e.ts [-- --satir kizil,ak] [--tur 1,2,3] [--ekran <klasör>] [--gecersiz] [--kul]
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

/** Bossun `tur`. turundaki sırası (önceki turlar yapay zekâyla oynanır); `ardisik`: ardından yine bir düşmanın sırası gelir. */
function kayit(hal: string, tur: number, parti = partyAt(20, 'boss-hedef-buyulu'), adet = 2, ardisik = false): Session {
  const cfg = { mapId: 'col', variantId: 'gunduz' };
  const kagit = kagitSheet(`kagit:malek-${hal}`) ?? kagitSheet(`kagit:${hal}`);
  const plan = planParticipants({ party: parti.map((x, i) => ({ id: `k${i + 1}`, sheet: x })),
    enemies: kagit ? [] : [{ monster: getMonster(hal), count: adet }], sheetEnemies: kagit ? [{ id: 'b', sheet: kagit }] : [], ...cfg });
  const rng = seededRng(7);
  let s = dispatch(createMapBattle(plan, cfg, rng), { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let i = 0; i < 400 && s.state.status === 'active'; i++) {
    const id = currentActorId(s.state);
    const sonraki = s.state.combatants[s.state.order[(s.state.turnIndex + 1) % s.state.order.length]!]!;
    if (s.state.combatants[id]!.side === 'enemies' && s.state.round >= tur && (!ardisik || (sonraki.side === 'enemies' && sonraki.hp > 0))) return s;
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

/** Karar beklenirken düşman sırası değişir (işçinin cevapları tutulur, sonra bırakılır). */
async function gecersiz() {
  const s = kayit('ogre', 1, partyAt(5, 'buyucu'), 5, true);
  const ilk = s.state.combatants[currentActorId(s.state)]!;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30_000);
  const hatalar: string[] = [];
  page.on('pageerror', (e) => hatalar.push(String(e)));
  await page.addInitScript((m) => {
    for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['son-video', 'off'], ['reactions', '{"player":"always","enemy":"ai"}'], ['save', m]] as const) localStorage.setItem(`rpg-battle-${k}`, v);
    const g = window as unknown as { __g: { soru: Array<{ no: number; istek: unknown }>; tut: boolean; bekleyen: Array<() => void> }; Worker: typeof Worker };
    g.__g = { soru: [], tut: true, bekleyen: [] };
    const Asil = g.Worker;
    g.Worker = class extends Asil {
      set onmessage(f: ((e: MessageEvent) => void) | null) { super.onmessage = (e: MessageEvent) => { if (g.__g.tut) g.__g.bekleyen.push(() => f?.(e)); else f?.(e); }; }
      postMessage(x: { tur: string; no: number; istek: unknown }) { if (x.tur === 'karar') g.__g.soru.push(structuredClone(x)); super.postMessage(x); }
    } as typeof Worker;
  }, serializeSession(s));
  await page.goto(url);
  await page.click('[data-testid="home-resume"]');
  await page.waitForSelector('[data-testid="battle-stage"]');
  const dugme = page.locator('.hud-btn.enemy-play').first();
  await dugme.click();
  const sorular = () => page.evaluate(() => (window as unknown as { __g: { soru: Array<{ istek: KararIstegi }> } }).__g.soru.map((x) => x.istek));
  await page.waitForFunction(() => document.querySelector('.hud-btn.enemy-play')?.getAttribute('aria-busy') === 'true');
  denet((await sorular()).length === 1, `geçersiz: ilk soru sayısı ${(await sorular()).length}`);
  // Sırası gelen düşman oyundan çıkar.
  await page.locator('.strip-item.now').first().click();
  const teslim = page.getByTestId('teslim-satiri').locator('button').first();
  const yol = await teslim.count() ? 'teslim' : 'exhaustion';
  if (yol === 'teslim') { await teslim.click(); await page.getByTestId('teslim-onay').locator('button').last().click(); }
  else for (let i = 0; i < 6; i++) { const arti = page.locator('.exhaustion-row button').last(); if (await arti.count()) await arti.click(); }
  if (ekran) await page.screenshot({ path: `${ekran}/gecersiz-${yol}.png` });
  // Eski cevaplar şimdi gelir.
  await page.evaluate(() => { const g = (window as unknown as { __g: { tut: boolean; bekleyen: Array<() => void> } }).__g; g.tut = false; for (const f of g.bekleyen.splice(0)) f(); });
  const son = async () => JSON.parse(await page.evaluate(() => localStorage.getItem('rpg-battle-save') ?? '{}')) as { events?: Array<{ type: string; actorId?: string; attackerId?: string; targetId?: string; id?: string }> };
  // Zincir: sıra partiye gelene dek düşmanlar oynar (teslimde düğmeye yeniden basılır).
  // Düğme sırası biter bitmez kaybolur: varlığı ve durumu tek adımda okunur ve basılır.
  for (let i = 0, yok = 0; i < 80 && yok < 2; i++) {
    const var_ = await page.evaluate(() => { const b = document.querySelector<HTMLButtonElement>('.hud-btn.enemy-play'); if (b && b.getAttribute('aria-busy') !== 'true') b.click(); return !!b; });
    yok = var_ ? 0 : yok + 1;
    await page.waitForTimeout(250);
  }
  denet(await dugme.count() === 0, 'geçersiz: düşman sırası bitmedi');
  // Otomatik kayıt yalnız tur (round) sonunda: elle kaydedilir.
  await page.getByRole('button', { name: '✕' }).first().click().catch(() => undefined);
  await page.getByText('≡', { exact: true }).click();
  await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
  const kayitli = (await son()).events ?? [];
  const yeniOlay = kayitli.slice(s.events.length);
  denet(yeniOlay.length > 0, 'geçersiz: savaş kaydı ilerlemedi');
  denet(!yeniOlay.some((e) => (e.type === 'moved' || e.type === 'action_used' || e.type === 'attack_resolved') && (e.actorId ?? e.attackerId) === ilk.id), `geçersiz: oyundan çıkan ${ilk.name} yine de oynadı`);
  const istekler = await sorular();
  // Çıkarmadan sonraki her karar yeni durumdan istenmiş olmalı: durumda o düşman artık savaşmıyor.
  const cikti = (st: BattleState) => { const c = st.combatants[ilk.id]!; return c.life === 'dead' || c.pos === null; };
  const ilkYeni = istekler.findIndex((x) => cikti(x.state));
  denet(ilkYeni > 0 && istekler.slice(ilkYeni).every((x) => cikti(x.state)), 'geçersiz: yeni durumdan karar istenmedi');
  denet(!hatalar.length, `geçersiz: sayfa hatası ${hatalar.join(' | ')}`);
  console.log(`geçersiz (${yol}): ${istekler.length} soru, ilk yeni durum ${ilkYeni + 1}., yeni olay ${yeniOlay.length}: ${[...new Set(yeniOlay.map((e) => e.type))].join(', ')}`);
  await ctx.close();
}
/** Malek teslim olurken Kulların sırası; `ogre`: yanında başka düşman da var. */
async function kulTeslim(ogre: boolean) {
  const ad = ogre ? 'kul+ogre' : 'kul';
  const cfg = { mapId: 'col', variantId: 'gunduz' };
  const plan = planParticipants({ party: partyAt(20, 'boss-hedef-buyulu').map((x, i) => ({ id: `k${i + 1}`, sheet: x })),
    enemies: ogre ? [{ monster: getMonster('ogre'), count: 1 }] : [], sheetEnemies: [{ id: 'b', sheet: kagitSheet('kagit:malek-ak')! }], ...cfg });
  const rng = seededRng(7);
  let s = dispatch(createMapBattle(plan, cfg, rng), { type: 'start_battle' }, rng, GM_CONTEXT);
  const kulMu = (id: string) => s.state.combatants[id]?.summon?.bekle !== undefined;
  for (let i = 0; i < 60 && !(s.state.round === 2 && kulMu(currentActorId(s.state))); i++) s = dispatch(s, { type: 'end_turn', actorId: currentActorId(s.state) }, rng, contextFor(s.state, currentActorId(s.state)));
  const [k1, k2] = [0, 1].map((i) => s.state.order[s.state.turnIndex + i]!) as [string, string];
  denet(kulMu(k1) && kulMu(k2), `${ad}: sahne kurulamadı`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30_000);
  const hatalar: string[] = [];
  page.on('pageerror', (e) => hatalar.push(String(e)));
  await page.addInitScript(({ m, tut }) => {
    for (const [k, v] of [['effects', 'off'], ['dice-anim', 'off'], ['acilis', 'off'], ['oda-sunucu', 'kapali'], ['son-video', 'off'], ['reactions', '{"player":"always","enemy":"ai"}'], ['save', m]] as const) localStorage.setItem(`rpg-battle-${k}`, v);
    // Yalnız `tut` savaşçısının kararı tutulur (cevap gelir ama verilmez).
    const g = window as unknown as { __g: { sorular: string[]; no: Record<number, string>; tut: string | null; bekleyen: Array<() => void> }; Worker: typeof Worker };
    g.__g = { sorular: [], no: {}, tut, bekleyen: [] };
    const Asil = g.Worker;
    g.Worker = class extends Asil {
      set onmessage(f: ((e: MessageEvent) => void) | null) { super.onmessage = (e: MessageEvent) => { if (g.__g.tut !== null && g.__g.no[e.data.no] === g.__g.tut) g.__g.bekleyen.push(() => f?.(e)); else f?.(e); }; }
      postMessage(x: { tur: string; no: number; istek: { state: BattleState } }) {
        if (x.tur === 'karar') { const id = x.istek.state.order[x.istek.state.turnIndex]!; g.__g.sorular.push(id); g.__g.no[x.no] = id; }
        super.postMessage(x);
      }
    } as typeof Worker;
  }, { m: serializeSession(s), tut: k2 });
  await page.goto(url);
  await page.click('[data-testid="home-resume"]');
  await page.waitForSelector('[data-testid="battle-stage"]');
  const kulSayisi = () => page.locator('.turn-strip [data-side="enemies"] img[src*="cekirdek-kulu"], .token.enemies image[href*="cekirdek-kulu"]').count();
  const once = await kulSayisi();
  await page.locator('.hud-btn.enemy-play').first().click();
  // Birinci Kul oynar, ikincisi düşünürken durur.
  await page.waitForFunction((id) => (window as unknown as { __g: { sorular: string[]; bekleyen: unknown[] } }).__g.sorular.includes(id) && (window as unknown as { __g: { bekleyen: unknown[] } }).__g.bekleyen.length > 0
    && document.querySelector('.hud-btn.enemy-play')?.getAttribute('aria-busy') === 'true', k2);
  // Az önce oynayan Malek şeridin sonunda: önce şerit açılır.
  await page.locator('.strip-more').click();
  await page.locator('.strip-item[aria-label*="Ak Malek"]').click();
  await page.getByTestId('teslim-satiri').locator('button').first().click();
  await page.getByTestId('teslim-onay').locator('button').last().click();
  const soruOnce = await page.evaluate(() => (window as unknown as { __g: { sorular: string[] } }).__g.sorular.length);
  // Eski karar şimdi gelir.
  await page.evaluate(() => { const g = (window as unknown as { __g: { tut: string | null; bekleyen: Array<() => void> } }).__g; g.tut = null; for (const f of g.bekleyen.splice(0)) f(); });
  if (!ogre) await page.getByTestId('teslim-akibet').waitFor();
  await page.waitForTimeout(600);
  if (ekran) await page.screenshot({ path: `${ekran}/${ad}-teslim.png` });
  const sonra = await kulSayisi();
  denet(once > 0 && sonra === 0, `${ad}: Kul görseli ${once} → ${sonra}`);
  if (ogre) {
    denet(await page.getByTestId('teslim-akibet').count() === 0, `${ad}: savaş erken bitti`);
    for (let i = 0, yok = 0; i < 60 && yok < 2; i++) {
      const var_ = await page.evaluate(() => { const b = document.querySelector<HTMLButtonElement>('.hud-btn.enemy-play'); if (b && b.getAttribute('aria-busy') !== 'true') b.click(); return !!b; });
      yok = var_ ? 0 : yok + 1;
      await page.waitForTimeout(250);
    }
    denet(await page.locator('.strip-item.now[data-side="party"]').count() === 1, `${ad}: sıra partiye gelmedi`);
  } else denet(await page.locator('.hud-banner.summary').count() === 1 && await page.locator('.hud-btn.enemy-play').count() === 0, `${ad}: savaş bitmedi`);
  const sorular = await page.evaluate(() => (window as unknown as { __g: { sorular: string[] } }).__g.sorular);
  denet(!sorular.slice(soruOnce).some((id) => id.startsWith(k2.split('-cagri')[0]!)), `${ad}: teslimden sonra Kul ya da Malek için karar istendi (${sorular.slice(soruOnce).join(', ')})`);
  denet(!hatalar.length, `${ad}: sayfa hatası ${hatalar.join(' | ')}`);
  console.log(`${ad}: Kul görseli ${once} → ${sonra}, teslimden önce ${soruOnce} karar, sonra ${sorular.length - soruOnce}${ogre ? '; sıra partide, savaş sürüyor' : '; zafer, akıbet soruluyor'}`);
  await ctx.close();
}
if (process.argv.includes('--gecersiz')) await gecersiz();
else if (process.argv.includes('--kul')) { await kulTeslim(false); await kulTeslim(true); }
else for (const h of satirlar) for (const t of turlar) {
  const metin = serializeSession(kayit(h, t));
  const eski = await oyna(metin, false, `${h}-${t}-eski`);
  const yeni = await oyna(metin, true, `${h}-${t}`);
  console.log(`${h} ${t}. tur  eski: tur ${eski.sure} ms, en uzun donma ${eski.kare} ms   arka plan: tur ${yeni.sure} ms, en uzun donma ${yeni.kare} ms (${yeni.karar} karar)`);
}
await browser.close();
await sunucu.httpServer.close();
console.log(hata ? `${hata} hata` : 'tamam');
process.exit(hata ? 1 : 0);
