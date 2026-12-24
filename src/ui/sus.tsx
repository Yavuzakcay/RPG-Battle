/**
 * Görev SAGLAMLIK: olmasa da oyunun sürdüğü tembel katman (süs efekti, video, zar animasyonu). Parçası inmezse kullanıcıya bir şey
 * sorulmaz, ekran çökmez: katman çizilmez ve oyunun beklediği haber (`bitir`: video bitti, zarlar gösterildi) hemen verilir.
 */
import { lazy, useEffect, type ComponentType } from 'react';
import { parcaHatasiMi, sessizce } from '../app/parcaYukle';
import { logError } from './errorLog';

/** Oyunu bekleten katmanın parçası en çok bu kadar beklenir. */
export const SUS_BEKLEME_MS = 4000;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function sus<T extends ComponentType<any>>(yukle: () => Promise<{ default: T }>, bitir?: (p: React.ComponentProps<T>) => void) {
  function Yedek(p: React.ComponentProps<T>) {
    useEffect(() => { bitir?.(p); });
    return null;
  }
  const yedek = { default: Yedek as unknown as T };
  return lazy(() => {
    const p = sessizce(yukle).catch((e: unknown) => {
      if (!parcaHatasiMi(e)) logError({ where: 'sus', message: e instanceof Error ? e.message : String(e), ...(e instanceof Error && e.stack ? { stack: e.stack } : {}) });
      return yedek;
    });
    return bitir ? Promise.race([p, new Promise<{ default: T }>((r) => { setTimeout(() => r(yedek), SUS_BEKLEME_MS); })]) : p;
  });
}
