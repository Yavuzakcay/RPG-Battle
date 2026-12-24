/**
 * Görev SAGLAMLIK PR-2: yazılamayan ve okunamayan kayıtların bildirimi (`depoDinle`). Kurtarma kutusu gibi düz DOM: her ekranda ve
 * savaşta görünür. Yazılamayan kayıt: "Yedek al" ve "Yeniden dene"; kapatılırsa başka bir kayıt da yazılamayana dek açılmaz.
 * Okunamayan kayıt adıyla bir kez bildirilir; listesi Ayarlar ▸ Genel'de.
 */
import { t } from '../i18n';
import { yazilamayan, yerelDepo } from '../app/depo';
import { GORULDU_KEY, okunamayanlar, yedekIndir, yenidenYaz, type Okunamayan } from '../app/yedek';

/** Bildirimde ve Ayarlar'da görünen ad: `karakter "Kael"`, `oda listesi`. */
export function okunamayanAdi(o: Pick<Okunamayan, 'anahtar' | 'ad'>): string {
  const Y = t().yedek, k = o.anahtar.replace('rpg-battle-', '');
  return o.ad ? `${Y.kind[k] ?? k} "${o.ad}"` : Y.whole[k] ?? Y.kind[k] ?? k;
}

const goruldu = (): string[] => { try { const v = JSON.parse(yerelDepo()?.getItem(GORULDU_KEY) ?? '[]') as unknown; return Array.isArray(v) ? v as string[] : []; } catch { return []; } };
let kapatilan = new Set<string>();
/** Bu sayfada bildirilenler (depo yazılamasa da yeniden sorulmasın). */
const gosterilen = new Set<string>();
let kok: HTMLElement | null = null, cizilen = '';

export function uyar(): void {
  if (!yazilamayan.size) kapatilan = new Set();
  const yazim = [...yazilamayan.keys()].some((k) => !kapatilan.has(k));
  const eski = goruldu();
  const yeni = yazim ? [] : okunamayanlar().filter((o) => !eski.includes(o.k) && !gosterilen.has(o.k));
  const hal = yazim ? 'yazilamadi' : yeni.map((o) => o.k).join();
  if (hal === cizilen && (!hal || kok?.isConnected)) return;
  kok?.remove();
  kok = null;
  cizilen = hal;
  if (!hal) return;
  const Y = t().yedek;
  kok = document.createElement('div');
  kok.className = 'kurtarma kayit-uyari';
  kok.dataset.testid = yazim ? 'kayit-yazilamadi' : 'kayit-okunamadi';
  kok.setAttribute('role', yazim ? 'alert' : 'status');
  const p = document.createElement('p'), s = document.createElement('div');
  s.className = 'kurtarma-dugmeler';
  const dugme = (metin: string, sinif: string, fn: () => void) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = sinif; b.textContent = metin; b.onclick = fn;
    s.append(b);
  };
  if (yazim) {
    const h = document.createElement('strong');
    h.textContent = Y.notWritten;
    p.textContent = Y.notWrittenNote;
    kok.append(h);
    dugme(Y.take, 'cta', () => { void yedekIndir().then((ad) => { p.textContent = Y.taken(ad); }); });
    dugme(Y.retry, 'ghost', () => { yenidenYaz(); uyar(); });
    dugme(t().common.close, 'ghost', () => { kapatilan = new Set(yazilamayan.keys()); uyar(); });
  } else {
    p.textContent = Y.unread(yeni.map(okunamayanAdi).join(', '));
    dugme(t().common.close, 'ghost', () => {
      for (const o of yeni) gosterilen.add(o.k);
      const duran = new Set(okunamayanlar().map((o) => o.k));
      try { yerelDepo()?.setItem(GORULDU_KEY, JSON.stringify([...eski.filter((k) => duran.has(k)), ...yeni.map((o) => o.k)])); } catch { /* bu sayfada bir daha sorulmaz */ }
      uyar();
    });
  }
  kok.append(p, s);
  document.body.append(kok);
}
