/**
 * Görev BILGI-KUTUSU-KAPAT (yalnız arayüz): ⓘ ile açılan bilgi kutularının ortak açık/kapalı davranışı, tek yer.
 * - Aynı anda tek kutu açık (yenisi açılınca öncekini kapatır).
 * - Kutu açıkken kutunun ve kendi ⓘ düğmesinin (ikisi de `ref` verilen sarmalayıcıda) dışına dokunuş/tıklama kapatır;
 *   `disariYutar` açıksa o dokunuş yalnız kapatır (altındaki düğmenin tıklaması yutulur).
 * - Basıp `kaydirmaEsigiPx`'ten çok kayan dokunuş kaydırmadır, kapatmaz; dokunmatik kaydırmada tıklama da gelmez.
 * - Escape kapatır. İçerideki bağlantı ve kaydırma etkilenmez. Ayarlar `data/bilgi-kutusu.json`.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { GERI, geriKaydet } from '../app/geriTusu';
import ayar from '../../data/bilgi-kutusu.json';

type Box = { contains: (n: never) => boolean };
type Active = { id: number; el: () => Box | null; close: () => void };

let active: Active | null = null;
let nextId = 1;
let down: { x: number; y: number; outside: boolean } | null = null;
let listening = false;
let swallowUntil = 0;
let geriSil: (() => void) | null = null;

function isOutside(target: unknown): boolean {
  const el = active?.el();
  return !(el && target != null && el.contains(target as never));
}

/** Çekirdek (testler doğrudan çağırır): basma anı. */
export function boxPointerDown(target: unknown, x: number, y: number) {
  down = active ? { x, y, outside: isOutside(target) } : null;
}

/** Çekirdek: kaydırma ya da iptal (dokunmatik kaydırma `pointercancel` verir): bu dokunuş kapatmaz. */
export function boxPointerCancel() { down = null; }

/**
 * Çekirdek: bırakma anı. Dışarıda basılıp kaymadan bırakıldıysa kutuyu kapatır (boş alana dokunuşta tarayıcı tıklama
 * üretmeyebilir; bu yüzden kapanış burada). Ardından gelen tıklama `disariYutar` açıksa yutulur.
 */
export function boxPointerUp(target: unknown, x: number, y: number, now = Date.now()) {
  const d = down;
  down = null;
  if (!active || !d || !d.outside || !isOutside(target)) return;
  if (Math.hypot(x - d.x, y - d.y) > ayar.kaydirmaEsigiPx) return;
  closeActive();
  if (ayar.disariYutar) swallowUntil = now + ayar.yutmaSuresiMs;
}

/** Çekirdek: tıklama. Yutulacaksa true (bırakmada kapanan dokunuşun tıklaması ya da imleçsiz tıklamayla kapanış). */
export function boxClick(target: unknown, now = Date.now()): boolean {
  if (swallowUntil) {
    const yut = now <= swallowUntil;
    swallowUntil = 0;
    if (yut) return true;
  }
  // İmleç olayı olmadan gelen tıklama (klavye, yardımcı teknoloji): dışarıdaysa kapatır.
  if (!active || !isOutside(target)) return false;
  closeActive();
  return ayar.disariYutar;
}

/** Çekirdek: tuş. Escape açık kutuyu kapatır. */
export function boxKey(key: string): boolean {
  if (key !== 'Escape' || !active) return false;
  closeActive();
  return true;
}

/** Çekirdek: kutuyu aç (öncekini kapatır). */
export function boxOpen(id: number, el: () => Box | null, close: () => void) {
  if (active && active.id !== id) closeActive();
  active = { id, el, close };
  // Görev DOKUNMA: geri tuşu da açık kutuyu kapatır.
  geriSil?.();
  geriSil = geriKaydet(closeActive, GERI.ust);
  listen();
}

export function boxIsActive(id: number): boolean { return active?.id === id; }

/** Açık kutu kaydını (ve geri tuşu kaydını) düşürür. */
function birak() {
  active = null;
  down = null;
  geriSil?.();
  geriSil = null;
}

export function closeActive() {
  const a = active;
  birak();
  a?.close();
}

const onPointerDown = (e: PointerEvent) => boxPointerDown(e.target, e.clientX, e.clientY);
const onPointerUp = (e: PointerEvent) => boxPointerUp(e.target, e.clientX, e.clientY);
const onClick = (e: MouseEvent) => { if (boxClick(e.target)) { e.preventDefault(); e.stopPropagation(); } };
const onKey = (e: KeyboardEvent) => { boxKey(e.key); };

/** Belge dinleyicileri ilk açılışta bir kez (yakalama evresinde) eklenir; açık kutu yokken hiçbir şey yapmaz. */
function listen() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('pointerdown', onPointerDown as EventListener, true);
  document.addEventListener('pointerup', onPointerUp as EventListener, true);
  document.addEventListener('pointercancel', boxPointerCancel, true);
  document.addEventListener('click', onClick as EventListener, true);
  document.addEventListener('keydown', onKey as EventListener, true);
}

/** Bilgi kutusu kancası: `ref` ⓘ düğmesini ve kutuyu saran öğeye verilir. */
export function useInfoBox() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement | null>(null);
  const id = useRef(0);
  if (!id.current) id.current = nextId++;

  const toggle = useCallback(() => {
    if (boxIsActive(id.current)) closeActive();
    else { boxOpen(id.current, () => ref.current, () => setOpen(false)); setOpen(true); }
  }, []);

  useEffect(() => () => { if (boxIsActive(id.current)) birak(); }, []);

  return { open, toggle, ref };
}
