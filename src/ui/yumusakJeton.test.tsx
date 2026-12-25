/** CANAVAR-GORSEL: yeni çizimli canavar jetonları (uyuyanlar dahil) ve uyanık ejderhalar piksel kuralının dışında; piksel kalan yalnız sekiz uyuyan ejderha, listeler diskle tutarlı. */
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
  it('`eski` = sekiz uyuyan kırmızı ve altın ejderha; sayfası olmayan diğer jetonlar uyanık 40 renkli ejderha', () => {
    const cizim = new Set(ids);
    const kalan = [...files].filter((f) => !cizim.has(f));
    expect([...data.eski].sort()).toEqual(kalan.filter((f) => f !== taban(f)).sort());
    expect(data.eski).toHaveLength(8);
    for (const id of data.eski) expect(id).toMatch(/(red|gold)-dragon.*-uyku$/);
    expect(uyanik).toHaveLength(40);
    for (const id of uyanik) expect(id).toMatch(/(black|blue|brass|bronze|copper|gold|green|red|silver|white)-dragon/);
  });
  it('kesim ayarları yalnız listedeki kimliklere bakar', () => {
    const { renk, renkTol, renkKutu, isima, hale, mor, sil, madalyon, golge } = data.kesim;
    for (const k of [renk, renkTol, renkKutu, isima, hale, mor, sil, madalyon, golge].flatMap((a) => Object.keys(a))) expect(ids).toContain(k);
  });
});

describe('CANAVAR-GORSEL image-rendering', () => {
  it('çizim jetonu, uykusu ve uyanık ejderha auto; uyuyan ejderha ve karakter değil', () => {
    for (const id of [...ids, ...uyanik]) expect(softStyle(`monsters/${id}.webp`), id).toEqual({ imageRendering: 'auto' });
    for (const id of ids.filter((k) => k === taban(k))) expect(softStyle(monsterAvatar(getMonster(id)!).src), id).toEqual({ imageRendering: 'auto' });
    for (const s of [...data.eski.map((k) => `monsters/${k}.webp`), 'characters/mage.webp', '', null, undefined]) expect(isSoftToken(s), String(s)).toBe(false);
  });
  it('savaş jetonu: yumuşak çizimde auto, uyuyan ejderhada kural eklenmez', () => {
    expect(draw('monsters/air-elemental.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/wolf-uyku.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/adult-red-dragon.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/adult-red-dragon-uyku.webp')).not.toContain('image-rendering');
  });
});
