// Görev BILGI-KUTUSU-KAPAT: ⓘ bilgi kutusu çekirdeği (dışarı dokunuş, ⓘ tekrar, Escape, tek açık kutu, kaydırma).
import { describe, expect, it, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { boxClick, boxIsActive, boxKey, boxOpen, boxPointerCancel, boxPointerDown, boxPointerUp, closeActive } from './infoBox';
import { InfoPop } from '../screens/builder/shared';

/** Sahte öğe: kutu sarmalayıcısı ve içindekiler. */
function box(name: string) {
  const inner = { name: `${name}-ic` };
  return { inner, el: { contains: (n: unknown) => n === inner } };
}

function sahne() {
  const opened: Record<number, boolean> = {};
  const make = (id: number) => {
    const b = box(`k${id}`);
    return { ...b, open: () => { boxOpen(id, () => b.el, () => { opened[id] = false; }); opened[id] = true; } };
  };
  return { opened, a: make(101), b: make(102) };
}

const disari = { name: 'baska-dugme' };

describe('bilgi kutusu kapanışı', () => {
  beforeEach(() => closeActive());

  it('dışarı tıklama kapatır ve ilk dokunuşu yutar', () => {
    const s = sahne();
    s.a.open();
    boxPointerDown(disari, 5, 5);
    boxPointerUp(disari, 5, 5, 1000);
    expect(s.opened[101]).toBe(false);
    expect(boxClick(disari, 1010)).toBe(true);
    // Kutu kapalıyken sonraki tıklama yutulmaz.
    boxPointerDown(disari, 5, 5);
    boxPointerUp(disari, 5, 5, 2000);
    expect(boxClick(disari, 2010)).toBe(false);
  });

  it('boş alana dokunuş (tıklamasız) da kapatır; yutma süresi geçince tıklama çalışır', () => {
    const s = sahne();
    s.a.open();
    boxPointerDown(disari, 5, 5);
    boxPointerUp(disari, 5, 5, 1000);
    expect(s.opened[101]).toBe(false);
    expect(boxClick(disari, 5000)).toBe(false);
  });

  it('imleçsiz tıklama (klavye) dışarıdaysa kapatır', () => {
    const s = sahne();
    s.a.open();
    expect(boxClick(disari)).toBe(true);
    expect(s.opened[101]).toBe(false);
  });

  it('içeri tıklama kapatmaz; ⓘ tekrar (toggle) kapatır', () => {
    const s = sahne();
    s.a.open();
    boxPointerDown(s.a.inner, 0, 0);
    boxPointerUp(s.a.inner, 0, 0);
    expect(boxClick(s.a.inner)).toBe(false);
    expect(s.opened[101]).toBe(true);
    expect(boxIsActive(101)).toBe(true);
    closeActive(); // ⓘ'nin toggle yolu
    expect(s.opened[101]).toBe(false);
  });

  it('Escape kapatır', () => {
    const s = sahne();
    s.a.open();
    expect(boxKey('Escape')).toBe(true);
    expect(s.opened[101]).toBe(false);
    expect(boxKey('Escape')).toBe(false);
  });

  it('ikinci kutu açılınca birincisi kapanır', () => {
    const s = sahne();
    s.a.open();
    s.b.open();
    expect(s.opened[101]).toBe(false);
    expect(s.opened[102]).toBe(true);
    expect(boxIsActive(102)).toBe(true);
  });

  it('kaydırma ve içeriden sürükleme kapatmaz', () => {
    const s = sahne();
    s.a.open();
    boxPointerDown(disari, 10, 10);
    boxPointerUp(disari, 10, 80);
    boxPointerDown(disari, 10, 10);
    boxPointerCancel();
    boxPointerUp(disari, 10, 10);
    boxPointerDown(s.a.inner, 10, 10);
    boxPointerUp(disari, 10, 10);
    expect(s.opened[101]).toBe(true);
  });

  it('InfoPop kapalı çizilir', () => {
    const html = renderToStaticMarkup(createElement(InfoPop, { text: 'Metin' }));
    expect(html).toContain('info-pop-btn');
    expect(html).not.toContain('term-pop');
  });
});
