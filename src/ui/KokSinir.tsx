/**
 * Görev SAGLAMLIK: kök hata sınırı. Bir ekran çökerse sayfa boşalmaz: süren savaş kaydedilir, kullanıcı kaldığı yerden sürdürür,
 * ana ekrana döner ya da hatayı kopyalar (sürüm, ekran, mesaj; karakter verisi yok).
 */
import { Component, Fragment, useState, type ReactNode } from 'react';
import { t } from '../i18n';
import { YAPI } from '../app/yapi';
import { YERINDE, bekleyenDonus, donusHazirla, yenidenBasla, type Donus } from '../app/kurtarma';
import { logError } from './errorLog';
import { kutuKapat } from './kurtarmaKutusu';

interface Durum { hata: Error | null; donus: Donus | null; n: number }

export class KokSinir extends Component<{ children: ReactNode }, Durum> {
  state: Durum = { hata: null, donus: null, n: 0 };
  /** Çocuklar sökülmeden önce: savaş ekranı hâlâ kayıtlıyken kaydedilir (yalnız çizilebilmiş son durum). */
  static getDerivedStateFromError(e: unknown): Partial<Durum> { return { hata: e instanceof Error ? e : new Error(String(e)), donus: donusHazirla() }; }
  componentDidCatch(error: Error) { logError({ where: `kok:${this.ekran()}`, message: error.message, stack: error.stack }); }
  private ekran() { return this.state.donus?.ekran.name ?? bekleyenDonus()?.ekran.name ?? 'home'; }
  private bastan = () => { kutuKapat(); this.setState((s) => ({ hata: null, donus: null, n: s.n + 1 })); };
  componentDidMount() { window.addEventListener(YERINDE, this.bastan); }
  componentWillUnmount() { window.removeEventListener(YERINDE, this.bastan); }
  render() {
    const { hata, donus, n } = this.state;
    if (!hata) return <Fragment key={n}>{this.props.children}</Fragment>;
    return <KokHata mesaj={hata.message} ekran={this.ekran()} {...(donus ? { devam: () => { void yenidenBasla(donus); }, kayitsiz: donus.kayitsiz } : {})} ana={() => { void yenidenBasla(null); }} />;
  }
}

export const hataMetni = (ekran: string, mesaj: string): string => `Dice & Hex ${YAPI}\n${ekran}\n${mesaj}`;

export function KokHata(p: { ekran: string; mesaj: string; devam?: () => void; ana: () => void; /** Süren savaş yazılamadı. */ kayitsiz?: boolean | undefined }) {
  const K = t().kurtarma;
  const [kopya, setKopya] = useState<'var' | 'yok' | null>(null);
  const metin = hataMetni(p.ekran, p.mesaj);
  const kopyala = async () => { try { await navigator.clipboard.writeText(metin); setKopya('var'); } catch { setKopya('yok'); } };
  return (
    <div className="menu-screen">
      <main className="app"><section className="panel kok-hata" role="alert" data-testid="kok-hata">
        <h1>{K.crash}</h1>
        <p>{p.kayitsiz ? K.crashUnsaved : K.crashNote}</p>
        <div className="kurtarma-dugmeler">
          {p.devam && <button type="button" className="cta" data-testid="kok-devam" onClick={p.devam}>{K.resume}</button>}
          <button type="button" className={p.devam ? 'ghost' : 'cta'} data-testid="kok-ana" onClick={p.ana}>{K.home}</button>
          <button type="button" className="ghost" data-testid="kok-kopyala" onClick={() => { void kopyala(); }}>{kopya === 'var' ? K.copied : K.copy}</button>
        </div>
        {/* Pano kapalıysa (http, izin yok) metin elle seçilir. */}
        {kopya === 'yok' && <pre className="kok-metin">{metin}</pre>}
      </section></main>
    </div>
  );
}
