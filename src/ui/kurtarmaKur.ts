/** Görev SAGLAMLIK: sayfa genelinde hata günlüğü ve inmeyen parça ortamının bağlanması (`main.tsx`). */
import { parcaYokla, yenileVeDon } from '../app/kurtarma';
import { surumDurumu } from '../app/surumDenetimi';
import { depoDinle } from '../app/depo';
import { parcaOrtamiAyarla, sessizce } from '../app/parcaYukle';
import { bosta } from './bosta';
import { logError } from './errorLog';
import { kutuGoster } from './kurtarmaKutusu';

/** Tarayıcının zararsız ölçüm uyarısı. */
const ONEMSIZ = /ResizeObserver loop/;
const AYNI_MS = 5000;

/** Yakalanmayan hataları hata günlüğüne yazar (aynı hata 5 sn'de bir). */
export function hatalariDinle(w: Pick<Window, 'addEventListener'> = window, yaz: typeof logError = logError): void {
  const son = new Map<string, number>();
  const kaydet = (where: string, e: unknown, mesaj?: string) => {
    const message = e instanceof Error ? e.message : mesaj ?? String(e);
    const z = son.get(message) ?? -Infinity;
    if (ONEMSIZ.test(message) || Date.now() - z < AYNI_MS) return;
    if (son.size > 50) son.clear();
    son.set(message, Date.now());
    yaz({ where, message, ...(e instanceof Error && e.stack ? { stack: e.stack } : {}) });
  };
  w.addEventListener('error', (e) => { if (e instanceof ErrorEvent || 'message' in e) kaydet('pencere', (e as ErrorEvent).error, (e as ErrorEvent).message); });
  w.addEventListener('unhandledrejection', (e) => kaydet('promise', e.reason));
}

export function kurtarmaKur(): void {
  // Ana betik indi: index.html korumasının deneme sayacı (scripts/lib/acilis-korumasi.mjs) sıfırlanır.
  try { sessionStorage.removeItem('rpg-battle-ana-deneme'); } catch { /* depo yok */ }
  hatalariDinle();
  parcaOrtamiAyarla({
    surum: surumDurumu, yokla: parcaYokla, bekle: (ms) => new Promise((r) => { setTimeout(r, ms); }), yenile: yenileVeDon, goster: kutuGoster,
  });
  // Yazılamayan ve okunamayan kayıtların bildirimi (tembel; ağ kesilse de çıksın diye boşta önceden iner).
  const uyar = () => { void sessizce(() => import('./kayitUyarisi')).then((m) => m.uyar(), () => { /* sonraki sorunda yeniden denenir */ }); };
  depoDinle(uyar);
  bosta(uyar);
}
