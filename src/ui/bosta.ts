/** Görev SAGLAMLIK: işi tarayıcı boşalınca yapar (ön yükleme); dönen işlev vazgeçer. */
export function bosta(fn: () => void, gecikmeMs = 1500): () => void {
  const w = globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  let bos: number | null = null;
  const zaman = setTimeout(() => { if (w.requestIdleCallback) bos = w.requestIdleCallback(fn, { timeout: 5000 }); else fn(); }, gecikmeMs);
  return () => { clearTimeout(zaman); if (bos !== null) w.cancelIdleCallback?.(bos); };
}
