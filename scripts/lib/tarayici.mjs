/**
 * Görev SAGLAMLIK: uçtan uca betikler için üç tarayıcı, tek küçük arayüz. Chromium Playwright ile; Firefox ve WebKit standart
 * WebDriver ile (PATH'te `geckodriver` + `firefox`, ya da `WebKitWebDriver` + `xvfb-run`; Safari'nin motoru WebKitGTK).
 * Sayfa: `git(url)`, `geri()` (tarayıcının geri tuşu), `tikla(x, y)` (gerçek işaretçi), `kos(işlev, değer)` (sayfada çalışır, sonucunu verir), `ekran(yol)`, `kapat()`.
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import net from 'node:net';

const MINI = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';
const bekle = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Birlikte çalışan sürücüler çakışmasın. */
const bosPort = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });

async function chromiumAc() {
  const { chromium } = await import('playwright');
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  return {
    surum: b.version(),
    yeni: async ({ w, h, olcek = 1, kur }) => {
      const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: olcek });
      if (kur) await c.addInitScript(kur.fn, kur.deger);
      const p = await c.newPage();
      return { git: (u) => p.goto(u, { waitUntil: 'commit' }), geri: () => p.goBack({ waitUntil: 'commit' }).catch(() => null), tikla: (x, y) => p.mouse.click(x, y), kos: (fn, x) => p.evaluate(fn, x), ekran: (yol) => p.screenshot({ path: yol }), kapat: () => c.close() };
    },
    kapat: () => b.close(),
  };
}

/** Firefox / WebKit: sayfa başına ayrı sürücü. `kur` ilk açılışta sayfada çalışır, sayfa yeniden açılır (init betiği yok). */
async function webdriverSayfa(tur, { w, h, kur }) {
  const port = await bosPort();
  const p = tur === 'firefox' ? spawn('geckodriver', ['--port', String(port)], { env: { ...process.env, MOZ_HEADLESS: '1' }, stdio: 'ignore', detached: true })
    : spawn('xvfb-run', ['-a', 'WebKitWebDriver', `--port=${port}`], { env: { ...process.env, WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1', LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_COMPOSITING_MODE: '1' }, stdio: 'ignore', detached: true });
  const kok = `http://127.0.0.1:${port}`;
  const cagir = async (yontem, yol, govde) => {
    const r = await fetch(kok + yol, { method: yontem, ...(govde ? { body: JSON.stringify(govde), headers: { 'content-type': 'application/json' } } : {}) });
    const j = await r.json();
    if (j.value?.error) throw new Error(`${j.value.error}: ${j.value.message}`);
    return j.value;
  };
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`${kok}/status`)).ok) break; } catch { /* açılıyor */ } await bekle(200); }
  const istek = tur === 'firefox' ? { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless'], ...(process.env.FIREFOX ? { binary: process.env.FIREFOX } : {}) } }
    : { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: process.env.MINIBROWSER ?? MINI, args: ['--automation'] } };
  const s = await cagir('POST', '/session', { capabilities: { alwaysMatch: istek } });
  const o = `/session/${s.sessionId}`;
  await cagir('POST', `${o}/timeouts`, { script: 60_000, pageLoad: 60_000 });
  try { await cagir('POST', `${o}/window/rect`, { width: w, height: h }); } catch { /* boyut sabit */ }
  const kos = async (fn, x) => {
    const r = await cagir('POST', `${o}/execute/async`, { script: `const son=arguments[arguments.length-1];Promise.resolve().then(()=>(${fn})(arguments[0])).then((v)=>son({v:v??null}),(e)=>son({h:String(e)}))`, args: [x ?? null] });
    if (r?.h) throw new Error(r.h);
    return r?.v;
  };
  let kuruldu = !kur;
  return {
    surum: s.capabilities.browserVersion,
    git: async (u) => {
      if (!kuruldu) { kuruldu = true; await cagir('POST', `${o}/url`, { url: new URL('/favicon.ico', u).href }); await kos(kur.fn, kur.deger); }
      await cagir('POST', `${o}/url`, { url: u });
    },
    geri: () => cagir('POST', `${o}/back`, {}),
    tikla: (x, y) => cagir('POST', `${o}/actions`, { actions: [{ type: 'pointer', id: 'fare', actions: [{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] }),
    kos,
    ekran: async (yol) => writeFileSync(yol, Buffer.from(await cagir('GET', `${o}/screenshot`), 'base64')),
    kapat: async () => { try { await cagir('DELETE', o); } catch { /* kapanmış */ } try { process.kill(-p.pid); } catch { /* kapanmış */ } },
  };
}

export async function tarayiciAc(tur) {
  if (tur === 'chromium') return chromiumAc();
  const t = { surum: '?', yeni: async (o) => { const s = await webdriverSayfa(tur, o); t.surum = s.surum; return s; }, kapat: async () => {} };
  return t;
}
