/**
 * Menü ekranlarının (giriş, oyuncu, oluşturucu, GM kurulum, durum) hareketli arka planı:
 * `public/acilis/` altındaki video ve poster (`npm run acilis`; çapraz geçişli kesintisiz döngü).
 * Geniş/yatay ekranda `acilis-pc-*`, dikey ekranda `acilis-mobil-*`; açık temada `*-light`, koyuda `*-dark`.
 * Video önce MP4 (H.264), oynatılamazsa WebM (VP9; H.264'süz Chromium/Linux). Hareketi azalt açıksa veya efektler kapatıldıysa yalnızca poster.
 * Haritalı savaş ekranında kullanılmaz. Sayfa gizliyken (`visibilitychange`) video durur, yeniden görününce kaldığı
 * yerden sürer (başa sarılmaz).
 *
 * Yalnız kullanılan temanın dosyaları iner (Görev HAFIF-ACILIS; ilk posteri index.html önyükler). Tema değişince yeni
 * katman eklenir; posteri inene dek eski tema görünür kalır, geçişte boşluk olmaz. Açılmış katman durur (geri dönüş anında).
 * Geçişte katmanlar opaklıkla karışır; video ilk karesi hazır olana dek altında poster (videonun ilk karesi) görünür.
 */
import { useEffect, useRef, useState } from 'react';
import { useEffectsSetting } from './effectsSetting';
import { useResolvedTheme } from './theme';

const BASE = import.meta.env.BASE_URL;
type Theme = 'light' | 'dark';

/** Ekrana ve temaya göre dosyalar; hareketsizse video yok. */
export function menuBackgroundSources(opts: { portrait: boolean; dark: boolean; motion: boolean }): {
  video: { webm: string; mp4: string } | null; poster: string;
} {
  const name = `acilis/acilis-${opts.portrait ? 'mobil' : 'pc'}-${opts.dark ? 'dark' : 'light'}`;
  return { video: opts.motion ? { webm: `${name}.webm`, mp4: `${name}.mp4` } : null, poster: `${name}.webp` };
}

/**
 * Videoya ne yapılacak: etkin tema ve sayfa görünürken oynat; etkin ama sayfa gizliyken kaldığı yerde duraklat;
 * etkin olmayan temada duraklat ve başa sar (yeniden açılınca poster ile aynı kareden başlar).
 */
export function menuVideoAction(active: boolean, visible: boolean): 'play' | 'pause' | 'reset' {
  return !active ? 'reset' : visible ? 'play' : 'pause';
}

/** Sayfa görünür mü (`document.visibilityState`); `visibilitychange` ile izlenir. */
function usePageVisible(): boolean {
  const [on, setOn] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  useEffect(() => {
    const update = () => setOn(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return on;
}

/** Bir medya sorgusunu izler. */
function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, [query]);
  return on;
}

/** Bir temanın katmanı: poster ve (varsa) video. Görünmüyorken video duraklatılır. */
function Layer(props: { theme: Theme; portrait: boolean; motion: boolean; active: boolean; visible: boolean; onReady: () => void }) {
  const { active, visible } = props;
  /** Video ilk kez görününce iner; sonra tema değişse de durur (geçiş sürerken kaybolmasın). */
  const [acildi, setAcildi] = useState(active);
  useEffect(() => { if (active) setAcildi(true); }, [active]);
  const src = menuBackgroundSources({ portrait: props.portrait, dark: props.theme === 'dark', motion: props.motion });
  const ref = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoKey = src.video?.webm ?? '';
  useEffect(() => { setVideoFailed(false); setPlaying(false); }, [videoKey]);
  useEffect(() => { setPosterFailed(false); }, [src.poster]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const action = menuVideoAction(active, visible);
    if (action === 'play') {
      v.play()?.catch(() => { /* Otomatik oynatma engellenirse poster kalır. */ });
    } else if (action === 'pause') {
      v.pause(); // Sayfa gizli: kaldığı yerde durur, görününce oradan sürer (oynuyor sınıfı kalır, poster öne çıkmaz).
    } else {
      v.pause();
      v.currentTime = 0; // Yeniden açılınca poster (ilk kare) ile aynı yerden başlar.
      setPlaying(false);
    }
  }, [active, visible, videoKey, acildi]);
  const showVideo = src.video !== null && !videoFailed && acildi;
  return (
    <div className={`menu-bg-layer${active ? ' on' : ''}`}>
      {!posterFailed && (
        <img src={`${BASE}${src.poster}`} alt="" decoding="async" {...{ fetchpriority: active ? 'high' : 'low' }} onLoad={props.onReady} onError={() => { setPosterFailed(true); props.onReady(); }} />
      )}
      {showVideo && src.video && (
        <video key={videoKey} ref={ref} className={playing ? 'playing' : undefined} muted loop playsInline autoPlay={active && visible}
          preload="auto" onPlaying={() => setPlaying(true)} onError={(e) => { if (e.target === e.currentTarget) setVideoFailed(true); }}>
          {/* React, <source> hatasını <video onError>'a da iletir; video ancak son kaynak da açılamazsa düşer. */}
          <source src={`${BASE}${src.video.mp4}`} type="video/mp4" />
          <source src={`${BASE}${src.video.webm}`} type="video/webm" onError={() => setVideoFailed(true)} />
        </video>
      )}
    </div>
  );
}

export function MenuBackground() {
  const theme = useResolvedTheme();
  const portrait = useMedia('(orientation: portrait)');
  const reduce = useMedia('(prefers-reduced-motion: reduce)');
  const [effectsOn] = useEffectsSetting();
  const motion = !reduce && effectsOn;
  const visible = usePageVisible();
  /** Çizilen katmanlar ve görünen tema; seçilen tema, posteri hazır olunca görünür. */
  const [katmanlar, setKatmanlar] = useState<Theme[]>([theme]);
  const [gorunen, setGorunen] = useState<Theme>(theme);
  const [hazir, setHazir] = useState<Theme[]>([]);
  useEffect(() => { setKatmanlar((k) => (k.includes(theme) ? k : [...k, theme])); }, [theme]);
  useEffect(() => { if (hazir.includes(theme)) setGorunen(theme); }, [theme, hazir]);
  return (
    <div className={`menu-bg ${gorunen}`} aria-hidden="true">
      {katmanlar.map((th) => (
        <Layer key={th} theme={th} portrait={portrait} motion={motion} active={th === gorunen} visible={visible}
          onReady={() => setHazir((h) => (h.includes(th) ? h : [...h, th]))} />
      ))}
      <div className="menu-bg-shade" />
    </div>
  );
}
