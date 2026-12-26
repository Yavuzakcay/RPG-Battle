/** CANAVAR-GORSEL: yeni çizimli canavar jetonları (uyuyanlar dahil) ve renkli ejderhalar piksel kuralının dışında; piksel kalan jeton yok, listeler diskle tutarlı. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import data from '../../data/canavar-sayfalar.json';
import { monsterAvatar } from '../battle/avatar';
import { getMonster } from '../data';
import { TokenFigure } from './Avatar';
import { isSoftToken, softStyle } from './yumusakJeton';

const ids = data.sayfalar.flatMap((s) => s.kimlik as Array<string | null>).filter((k): k is string => !!k);
const files = new Set(Object.keys(import.meta.glob('/public/monsters/*.webp')).map((f) => f.split('/').pop()!.slice(0, -5)));
const taban = (id: string) => id.replace(/-uyku$/, '');
/** Sayfası burada olmayan uyanık renkli ejderhalar: yumuşak çizim. */
const uyanik = [...files].filter((f) => f === taban(f) && !ids.includes(f));
const draw = (src: string, look?: { raceId: string; lineageId?: string }) =>
  renderToStaticMarkup(<svg><TokenFigure href={`/${src}`} src={src} cx={50} cy={50} w={40} {...(look ? { look } : {})} /></svg>);

describe('CANAVAR-GORSEL sayfa verisi', () => {
  it('her sayfada ızgara kadar kimlik var; kimlikler tekil, gerçek canavar ve jeton dosyası var', () => {
    for (const s of data.sayfalar) expect(s.kimlik.length, s.dosya).toBe(s.izgara[0]! * s.izgara[1]!);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) { expect(getMonster(taban(id)), id).toBeTruthy(); expect(files.has(id), id).toBe(true); }
  });
  it('piksel kalan jeton yok; sayfası olmayan jetonlar uyanık 40 ve uyuyan 8 renkli ejderha', () => {
    const cizim = new Set(ids), eski = data.eski as string[];
    const uyuyan = [...files].filter((f) => !cizim.has(f) && f !== taban(f));
    expect(eski).toEqual([]);
    expect(uyuyan).toHaveLength(8);
    for (const id of uyuyan) expect(id).toMatch(/(red|gold)-dragon.*-uyku$/);
    expect(uyanik).toHaveLength(40);
    for (const id of uyanik) expect(id).toMatch(/(black|blue|brass|bronze|copper|gold|green|red|silver|white)-dragon/);
  });
  it('kesim ayarları yalnız listedeki kimliklere bakar', () => {
    const { renk, renkTol, renkKutu, isima, hale, mor, sil, madalyon, golge } = data.kesim;
    for (const k of [renk, renkTol, renkKutu, isima, hale, mor, sil, madalyon, golge].flatMap((a) => Object.keys(a))) expect(ids).toContain(k);
  });
});

describe('CANAVAR-GORSEL image-rendering', () => {
  it('çizim jetonu, uykusu ve ejderhalar auto; karakter değil', () => {
    for (const id of [...ids, ...uyanik]) expect(softStyle(`monsters/${id}.webp`), id).toEqual({ imageRendering: 'auto' });
    for (const id of ids.filter((k) => k === taban(k))) expect(softStyle(monsterAvatar(getMonster(id)!).src), id).toEqual({ imageRendering: 'auto' });
    for (const s of ['characters/mage.webp', '', null, undefined]) expect(isSoftToken(s), String(s)).toBe(false);
  });
  it('savaş jetonu: yumuşak çizimde auto, uyuyan ejderha da', () => {
    expect(draw('monsters/air-elemental.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/wolf-uyku.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/adult-red-dragon.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/adult-red-dragon-uyku.webp')).toContain('image-rendering:auto');
  });
});
