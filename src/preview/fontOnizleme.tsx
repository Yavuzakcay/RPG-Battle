/**
 * Görev BASLIK-FONT kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-font.html; build girdisi değil).
 * Gerçek başlık sınıfları (logo yazısı 700, ana menü kartı 600, ekran başlığı 700, bölüm başlığı 400, Dungeondex kartı 600,
 * Serüven sayfa adı 400) ve Draconic Text (kart açıklaması, Serüven anlatımı; rakamlar gövde fontunda) TR ve EN metinleriyle yan yana;
 * Türkçe harf satırı ve `lang="tr"` büyük harf dönüşümü (i → İ). Gövde metni sistem fontunda.
 * Durum `data-font` özniteliğinde (yuklendi/yok): dört font dosyası da gerçekten yüklendi mi.
 */
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import '../styles.css';
import { STRINGS_TR } from '../i18n/strings';
import { en } from '../i18n/strings.en';
import { APP_NAME } from '../app/appName';
import { removeStaticSplash } from '../ui/splashBoot';

const HARFLER = { tr: 'çğıiöşü · ÇĞİÖŞÜ · âîû', en: 'çğıiöşü · ÇĞİÖŞÜ · âîû' };
const ORNEK = {
  tr: { ekran: 'Ayarlar', bolum: 'Harita', dex: 'Işık Kılıcı · Görünmezlik', sayfa: 'Güney Çölü ve Ölü Şehir', buyuk: 'istanbul ışığı',
    anlatim: 'Gölün kıyısında 3 iz var; ışığı söndürüp 10 adım ilerliyorsun. Çığlık, öğle güneşi altında yankılanıyor.' },
  en: { ekran: 'Settings', bolum: 'Map', dex: 'Fireball · Invisibility', sayfa: 'Southern Desert', buyuk: 'istanbul light',
    anlatim: 'Three tracks lead to the shore; you douse the light and walk 10 paces. A scream echoes under the noon sun.' },
};

function Kolon(props: { lang: 'tr' | 'en' }) {
  const H = (props.lang === 'tr' ? STRINGS_TR : en).home;
  const o = ORNEK[props.lang];
  return (
    <main className="app" lang={props.lang} style={{ flex: 1, minWidth: 0, padding: 12, color: '#f4f2ed' }}>
      <p style={{ margin: 0, opacity: 0.7 }}>{props.lang.toUpperCase()}</p>
      <div className="home2"><header className="brand home2-brand" style={{ padding: 0 }}><h1 className="brand-title" lang="en">{APP_NAME.split('&')[0]}<span className="amp">&amp;</span>{APP_NAME.split('&')[1]}</h1></header>
        <div className="home-card" style={{ minHeight: 0 }}><span className="home-card-text"><strong>{H.player}</strong><span>{H.playerDesc}</span></span></div>
        <div className="home-card" style={{ minHeight: 0 }}><span className="home-card-text"><strong>{H.roomCreate}</strong><span>{H.roomCreateDesc}</span></span></div>
        <div className="home-card" style={{ minHeight: 0 }}><span className="home-card-text"><strong>{H.roomJoin}</strong><span>{H.roomJoinDesc}</span></span></div>
      </div>
      <h1>{o.ekran}</h1>
      <section className="panel" style={{ padding: '4px 10px' }}><h2>{o.bolum}</h2><p>Gövde metni sistem fontunda: 12 / 34 HP, AC 15.</p></section>
      <article className="dex-card"><h2>{o.dex}</h2></article>
      <header className="seruven-head"><strong>{o.sayfa}</strong></header>
      <p className="seruven-anlatim" style={{ maxWidth: 520 }}>{o.anlatim}</p>
      <h1>{HARFLER[props.lang]}</h1>
      <h1 style={{ textTransform: 'uppercase' }}>{o.buyuk}</h1>
    </main>
  );
}

function Sayfa() {
  const [durum, setDurum] = useState('bekliyor');
  useEffect(() => {
    const yuzler = ['400 32px "Draconic"', '600 32px "Draconic"', '700 32px "Draconic"', '400 32px "Draconic Text"'];
    Promise.all(yuzler.map((y) => document.fonts.load(y, 'çğıiöşüÇĞİÖŞÜ')))
      .then((f) => setDurum(f.every((x) => x.length) ? 'yuklendi' : 'yok'), () => setDurum('hata'));
  }, []);
  return (
    <div data-font={durum} style={{ display: 'flex', gap: 12, background: '#161e25', minHeight: '100vh' }}>
      <Kolon lang="tr" /><Kolon lang="en" />
      <p style={{ position: 'fixed', right: 8, bottom: 4, margin: 0, color: '#97a8b4', fontSize: 12 }}>Draconic: {durum}</p>
    </div>
  );
}

document.documentElement.dataset.theme = 'dark';
removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
