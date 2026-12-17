/**
 * Görev ALTSINIF-GOVDE-IKON kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-govde.html; build girdisi değil).
 * Varsayılan: 12 sınıftan birer alt sınıfın L6/L7 ikonu, Dungeondex kartındaki bileşenle (`GovdeIkonlari`). `?v=hepsi`: bütün
 * eşlenen alt sınıflar; `?v=genel`: 12 sınıfın genel L1–L7 ikonları (GOVDE-IKON-GENEL); `?v=dex&id=<alt sınıf>`: gerçek Dungeondex
 * alt sınıf kartı (kapaksız; kendi çizimi olmayan alt sınıfta genel L6/L7).
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import '../screens/dungeondex.css';
import { ensureLang } from '../i18n';
import { classes, loadClassData, loadMonsters } from '../data';
import { removeStaticSplash } from '../ui/splashBoot';
import { Dungeondex } from '../screens/Dungeondex';
import { GovdeIkonlari } from '../ui/GovdeIkonlari';
import { GOVDE_EVRELERI, govdeGenel, govdeIkonluAltSiniflar } from '../ui/govdeIkon';
import { subclassesOf } from '../rules/classFeatures';
import { loadLocalFolder } from '../content/store';

const q = new URLSearchParams(location.search);
/** Varsayılan görünümde sınıf başına gösterilen alt sınıf. */
const SECIM: Record<string, string> = {
  barbarian: 'element-yolu', bard: 'imza_sair', cleric: 'firtina-alani', druid: 'karadul-cemberi', fighter: 'champion', monk: 'ejderha-disiplini',
  paladin: 'imza_hizir', ranger: 'imza_dalgic', rogue: 'suikastci', sorcerer: 'alevbaz', warlock: 'kraken', wizard: 'imza_harita',
};

function Izgara(props: { hepsi: boolean }) {
  const harita = govdeIkonluAltSiniflar();
  const satirlar = classes.flatMap((c) => (props.hepsi ? harita[c.id] ?? [] : [SECIM[c.id]].filter((x): x is string => !!x)).map((s) => ({ c, s })));
  return (
    <div style={{ padding: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10, color: '#e8e2d4' }}>
      {satirlar.map(({ c, s }) => {
        const ad = subclassesOf(c.id).find((x) => x.id === s)?.name;
        return (
          <div key={`${c.id}/${s}`} className="dex-card" style={{ padding: 8, background: '#2a2f38', borderRadius: 8 }}>
            <div style={{ fontSize: 13 }}><strong>{c.name}</strong> · {ad?.tr ?? s}</div>
            <GovdeIkonlari classId={c.id} subclassId={s} />
          </div>
        );
      })}
    </div>
  );
}

const BASE = import.meta.env.BASE_URL;

function GenelTablo() {
  return (
    <div style={{ padding: 12, color: '#e8e2d4', display: 'grid', gridTemplateColumns: '90px repeat(7, 96px)', gap: 6, alignItems: 'center' }}>
      <span />
      {GOVDE_EVRELERI.map((e) => <strong key={e} style={{ textAlign: 'center' }}>{e.toUpperCase()}</strong>)}
      {classes.map((c) => {
        const g = govdeGenel(c.id);
        return [<strong key={c.id} style={{ fontSize: 13 }}>{c.name}</strong>,
          ...GOVDE_EVRELERI.map((e) => g ? <img key={`${c.id}-${e}`} src={`${BASE}${g[e]}`} alt={`${c.name} ${e}`} width={96} height={96} /> : <span key={`${c.id}-${e}`}>—</span>)];
      })}
    </div>
  );
}

removeStaticSplash();
void (async () => {
  await ensureLang();
  await Promise.all([loadMonsters(), loadClassData()]);
  await loadLocalFolder();
  const root = createRoot(document.getElementById('root')!);
  const v = q.get('v');
  root.render(v === 'dex' ? <Dungeondex onBack={() => {}} cover={false} initial={{ cat: 'altsinif', id: q.get('id') ?? 'element-yolu' }} />
    : v === 'genel' ? <GenelTablo /> : <Izgara hepsi={v === 'hepsi'} />);
})();
