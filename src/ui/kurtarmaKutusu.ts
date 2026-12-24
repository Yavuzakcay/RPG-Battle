/**
 * Görev SAGLAMLIK: inmeyen parçanın bildirimi. React ağacının dışında düz DOM: ilk çizimden önce (metin parçası inmezse),
 * açılış ekranının üstünde ve ekranlar çökmüşken de görünür. Önce altta küçük satır, olmazsa "yeniden dene" kutusu.
 */
import { t } from '../i18n';
import { donusHazirla, yenidenBasla } from '../app/kurtarma';

type Durum = { durum: 'bekleniyor' | 'acilamadi'; tekrar?: () => void };
const durumlar = new Map<number, Durum>();
/** "Kapat" denen kutu, yeni bir parça düşene dek açılmaz (arkada denemeler sürer). */
const kapatilan = new Set<number>();
let kok: HTMLElement | null = null;

const el = (tag: string, sinif: string, metin = ''): HTMLElement => { const e = document.createElement(tag); e.className = sinif; e.textContent = metin; return e; };
function dugme(metin: string, sinif: string, test: string, fn: () => void): HTMLElement {
  const b = el('button', sinif, metin) as HTMLButtonElement;
  b.type = 'button';
  b.dataset.testid = test;
  b.onclick = () => { b.disabled = true; setTimeout(() => { b.disabled = false; }, 1500); fn(); };
  return b;
}

export function kutuGoster(id: number, durum: Durum['durum'] | null, tekrar?: () => void): void {
  if (durum) durumlar.set(id, { durum, ...(tekrar ? { tekrar } : {}) }); else { durumlar.delete(id); kapatilan.delete(id); }
  ciz();
}

function ciz(): void {
  const l = [...durumlar].filter(([id]) => !kapatilan.has(id)).map(([, d]) => d);
  const hal = l.some((d) => d.durum === 'acilamadi') ? 'acilamadi' : l.length ? 'bekleniyor' : null;
  if (kok && kok.dataset.durum === hal) return;
  kok?.remove();
  kok = null;
  if (!hal) return;
  const K = t().kurtarma;
  kok = el('div', `kurtarma ${hal}`);
  kok.dataset.durum = hal;
  kok.dataset.testid = `kurtarma-${hal}`;
  kok.setAttribute('role', hal === 'acilamadi' ? 'alertdialog' : 'status');
  if (hal === 'bekleniyor') kok.append(el('span', '', K.waiting));
  else {
    kok.setAttribute('aria-label', K.failed);
    const s = el('div', 'kurtarma-dugmeler');
    s.append(
      dugme(K.retry, 'cta', 'kurtarma-tekrar', () => { for (const d of [...durumlar.values()]) d.tekrar?.(); }),
      dugme(K.home, 'ghost', 'kurtarma-ana', () => { donusHazirla(); void yenidenBasla(null); }),
      dugme(t().common.close, 'ghost', 'kurtarma-kapat', () => { for (const id of durumlar.keys()) kapatilan.add(id); ciz(); }),
    );
    kok.append(el('strong', '', K.failed), el('p', '', K.failedNote), s);
  }
  document.body.append(kok);
}
/** Uygulama aynı sayfada baştan başlayınca eski bildirimler kalkar (denemeler sürer). */
export function kutuKapat(): void { for (const id of durumlar.keys()) kapatilan.add(id); ciz(); }
