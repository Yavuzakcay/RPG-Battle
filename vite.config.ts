import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { APP_NAME } from './src/app/appName';
import { splashDieCss, splashStaticHtml } from './src/ui/splashLogic';
import { adresYaniti, odaAktarici, ODA_ADRES_YOLU } from './src/room/aktariciNode';
import { motorOzeti } from './scripts/lib/motor-ozeti.mjs';
import { acilisKorumasi, anaEtiketle } from './scripts/lib/acilis-korumasi.mjs';

/**
 * index.html (Görev L, L2): başlık APP_NAME'den; açılış ekranının stili (zar dönüşü @keyframes dahil) satır içi ve ilk
 * statik karesi #root'un yanında `#splash-static` (JavaScript yüklenmeden kömür zemin ve 3D zarın ilk yönelimi
 * görünür; tembel açılış bileşeni aynı yapıyı çizip bunu kaldırır).
 */
function appShell(): Plugin {
  return {
    name: 'app-shell',
    transformIndexHtml(html) {
      const css = fs.readFileSync(new URL('./src/ui/splash.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ') + splashDieCss();
      return anaEtiketle(html)
        .replaceAll('%APP_NAME%', APP_NAME.replace(/&/g, '&amp;'))
        .replace('</head>', `<style>${css}</style>\n  </head>`)
        .replace('<head>', `<head>\n    <script>${acilisKorumasi}</script>`)
        .replace('<div id="root"></div>', `<div id="root"></div>\n    ${splashStaticHtml(APP_NAME)}`);
    },
  };
}

/**
 * Görev ODA-1: build kimliği (`__APP_BUILD__`): sürüm + git kısa kimliği, işlenmemiş değişiklikte `*`. Görev SAGLAMLIK: derleme
 * saati içinde değil (aynı commit aynı kimlik); `zaman` commit zamanı (kirli ağaçta şu an, git yoksa 0): iki sayfadan hangisi eski.
 */
function yapi(): { kimlik: string; zaman: number } {
  const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version?: string };
  const git = (k: string) => { try { return execSync(`git ${k}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
  const kirli = git('status --porcelain --untracked-files=no') !== '';
  return { kimlik: `${pkg.version ?? '0'}+${git('rev-parse --short=8 HEAD') || 'yerel'}${kirli ? '*' : ''}`, zaman: kirli ? Math.floor(Date.now() / 1000) : Number(git('log -1 --format=%ct')) || 0 };
}

/**
 * Görev SAGLAMLIK: derlemede bütün `import()` çağrıları Vite'ın ön yükleme yardımcısından geçer; yardımcı `parcaYukle` ile
 * sarılır (inmeyen parça: src/app/parcaYukle.ts). Vite yardımcıyı değiştirirse derleme hata verir, koruma sessizce düşmez.
 */
function parcaDayanikli(): Plugin {
  const YARDIMCI = '\0vite/preload-helper.js', DISA = 'export const __vitePreload = ';
  let sarildi = false;
  return {
    name: 'parca-dayanikli',
    apply: 'build',
    transform(code, id) {
      if (id !== YARDIMCI) return null;
      if (code.split(DISA).length !== 2 || !code.includes('assetsURL')) this.error('parca-dayanikli: Vite ön yükleme yardımcısı değişmiş; vite.config.ts parcaDayanikli güncellenmeli.');
      sarildi = true;
      const yol = JSON.stringify(fileURLToPath(new URL('./src/app/parcaYukle.ts', import.meta.url)).replace(/\\/g, '/'));
      // Parçanın kendisi tek dosyaysa listede yoktur: adı `import("./x.js")` metninden okunur; listede hep sonda.
      return `import { parcaYukle } from ${yol};
${code.replace(DISA, 'const hamOnYukle = ')}
const kendisi = (yukle) => { const m = /import\\(\\s*["'\`]([^"'\`]+)["'\`]/.exec(String(yukle)); return m ? [new URL(m[1], import.meta.url).pathname] : []; };
export const __vitePreload = (yukle, deps, u) => parcaYukle(() => hamOnYukle(yukle, deps, u), () => {
  const k = kendisi(yukle);
  return [...(deps ?? []).map((d) => assetsURL(d, u)).filter((d) => !k.includes(d)), ...k];
});
`;
    },
    generateBundle() { if (!sarildi) this.error('parca-dayanikli: Vite ön yükleme yardımcısı bulunamadı.'); },
  };
}

/**
 * Görev ODA-2: geliştirme (`npm run dev -- --host`) ve önizleme (`npm run preview -- --host`) sunucusuna oda aktarıcısı
 * (`/oda`, WebSocket). Telefon aynı sunucudan açınca yerel ağ odası çalışır. Test sunucusunda (http sunucusu yok) etkisiz.
 */
/** Görev ODA-5 (madde 6): `GET /oda/adres` (oda lobisi telefonlara yerel ağ adresini gösterir). */
function adresUcu(server: { httpServer: unknown; middlewares: { use: (yol: string, fn: (q: unknown, r: { setHeader: (a: string, b: string) => void; end: (s: string) => void }) => void) => void } }): void {
  server.middlewares.use(ODA_ADRES_YOLU, (_q, r) => {
    const adr = (server.httpServer as { address?: () => unknown } | null)?.address?.();
    const port = adr && typeof adr === 'object' && 'port' in adr ? Number((adr as { port: number }).port) : 5173;
    r.setHeader('Content-Type', 'application/json; charset=utf-8');
    r.end(adresYaniti(port));
  });
}

function odaAktariciEklentisi(): Plugin {
  return {
    name: 'oda-aktarici',
    configureServer(server) { if (server.httpServer && 'on' in server.httpServer) odaAktarici(server.httpServer as import('node:http').Server); adresUcu(server); },
    configurePreviewServer(server) { if (server.httpServer && 'on' in server.httpServer) odaAktarici(server.httpServer as import('node:http').Server); adresUcu(server); },
  };
}

const YAPI = yapi();
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), appShell(), parcaDayanikli(), odaAktariciEklentisi()],
  define: {
    __APP_BUILD__: JSON.stringify(YAPI.kimlik),
    __APP_ZAMAN__: YAPI.zaman,
    // Görev SAGLAMLIK: oda uyumu. Geliştirmede kaynak her an değişebilir: aynı sunucunun sayfaları birbirine uyar.
    __MOTOR_OZETI__: JSON.stringify(command === 'build' ? motorOzeti() : `dev-${isPreview ? 'onizleme' : Date.now().toString(36)}`),
  },
  // Görev YZ-ARKA-PLAN: yapay zekâ işçisi (`src/ui/yzIsci.ts`) veriyi tembel parçalarla yükler: ES modülü olarak derlenir.
  worker: { format: 'es' },
  // Kuyruk 19C: harita/ altındaki kaynak görseller, önizlemeler ve prompt'lar derlemeye girmez (yalnızca public/ ve
  // içe aktarılan JSON); geliştirme sunucusu bunlar değişince yeniden yüklenmesin.
  server: { watch: { ignored: ['**/harita/*/gorsel/**', '**/harita/*/onizleme/**', '**/harita/*/prompt/**', '**/assets-ham/**'] } },
  // Canavar verisi tembel yüklenir (src/data/index.ts loadMonsters); testlerden önce yüklenir.
  test: { setupFiles: ['src/test-setup.ts'] },
}));
