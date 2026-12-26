/**
 * Görev HAFIF-ACILIS: giriş ekranının stili. `src/styles.css` bütün ekranların tek stil dosyasıdır; ilk açılışta yalnız giriş
 * ekranında eşleşebilecek kuralları gerekir. Bu betik onları aynı sırayla `src/giris.css`'e kopyalar; ana parça onu, öteki
 * ekranlar (`src/app/karakterIsleri.ts`) tam dosyayı yükler. Tam dosya sonra gelir ve aynı kuralların hepsini içerir: sonuç
 * tek dosyayla aynıdır. `giris.css` elle düzenlenmez.
 *
 * Seçim: bir seçicinin bütün sınıfları giriş ekranını çizen dosyalarda (`KAYNAK`) sözcük olarak geçiyorsa kural alınır.
 * Çalıştırma: `node scripts/giris-css.mjs` (yalnız denetim: `--kontrol`; test `src/ui/girisCss.test.ts`).
 */
import fs from 'node:fs';
import postcss from 'postcss';

/** İlk ekranda çizilebilen bileşenler: giriş, arka plan, ses paneli, yeni sürüm ve kurtarma kutuları, açılış, "Yükleniyor". */
export const KAYNAK = [
  'src/screens/Screens.tsx', 'src/App.tsx', 'src/ui/MenuBackground.tsx', 'src/ui/SoundPanel.tsx', 'src/ui/YeniSurum.tsx', 'src/ui/KokSinir.tsx',
  'src/ui/kurtarmaKutusu.ts', 'src/ui/icons.tsx', 'src/ui/Splash.tsx', 'src/ui/splashBoot.ts', 'src/ui/sus.tsx', 'index.html',
];

export function girisCss() {
  const sozcuk = new Set(KAYNAK.flatMap((f) => fs.readFileSync(f, 'utf8').match(/[A-Za-z][\w-]*/g) ?? []));
  const uyar = (secici) => (secici.replace(/\[[^\]]*\]/g, '').match(/\.-?[A-Za-z_][\w-]*/g) ?? []).every((c) => sozcuk.has(c.slice(1)));
  const kok = postcss.parse(fs.readFileSync('src/styles.css', 'utf8'));
  kok.walkComments((c) => { c.remove(); });
  kok.walkRules((r) => {
    if (r.parent?.type === 'atrule' && /keyframes$/.test(r.parent.name)) return;
    const kalan = r.selectors.filter(uyar);
    if (kalan.length === 0) r.remove(); else if (kalan.length < r.selectors.length) r.selectors = kalan;
  });
  const metin = [];
  kok.walkDecls(/^animation/, (d) => { metin.push(d.value); });
  const adlar = new Set(metin.join(' ').match(/[\w-]+/g) ?? []);
  kok.walkAtRules(/keyframes$/, (a) => { if (!adlar.has(a.params.trim())) a.remove(); });
  kok.walkAtRules((a) => { if (a.nodes && a.nodes.length === 0) a.remove(); });
  // İçi boşalan dış bloklar (iç içe @media / @supports) ikinci geçişte.
  kok.walkAtRules((a) => { if (a.nodes && a.nodes.length === 0) a.remove(); });
  return `/* Üretilir: node scripts/giris-css.mjs (kaynak src/styles.css). Elle düzenlenmez. */\n${kok.nodes.map((n) => n.toString()).join('\n')}\n`;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/giris-css.mjs')) {
  const css = girisCss();
  const eski = fs.existsSync('src/giris.css') ? fs.readFileSync('src/giris.css', 'utf8').replace(/\r\n/g, '\n') : '';
  if (process.argv.includes('--kontrol')) { if (eski !== css) { console.error('giris.css eski: node scripts/giris-css.mjs'); process.exit(1); } }
  else fs.writeFileSync('src/giris.css', css);
  console.log(`giris.css ${(css.length / 1000).toFixed(1)} kB (styles.css ${(fs.statSync('src/styles.css').size / 1000).toFixed(1)} kB)`);
}
