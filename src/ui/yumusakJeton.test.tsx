/** CANAVAR-GORSEL: yeni çizimli canavar jetonları piksel kuralının dışında, eskiler ve uyku görselleri aynı; liste veriyle tutarlı. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import data from '../../data/canavar-sayfalar.json';
import { monsterAvatar } from '../battle/avatar';
import { getMonster } from '../data';
import { TokenFigure } from './Avatar';
import { isSoftToken, softStyle } from './yumusakJeton';

const ids = data.sayfalar.flatMap((s) => s.kimlik as Array<string | null>).filter((k): k is string => !!k);
const draw = (src: string, look?: { raceId: string; lineageId?: string }) =>
  renderToStaticMarkup(<svg><TokenFigure href={`/${src}`} src={src} cx={50} cy={50} w={40} {...(look ? { look } : {})} /></svg>);

describe('CANAVAR-GORSEL sayfa verisi', () => {
  it('her sayfada ızgara kadar kimlik var; kimlikler tekil, gerçek canavar ve jeton dosyası var', () => {
    for (const s of data.sayfalar) expect(s.kimlik.length, s.dosya).toBe(s.izgara[0]! * s.izgara[1]!);
    expect(new Set(ids).size).toBe(ids.length);
    const files = new Set(Object.keys(import.meta.glob('/public/monsters/*.webp')).map((f) => f.split('/').pop()));
    for (const id of ids) { expect(getMonster(id), id).toBeTruthy(); expect(files.has(`${id}.webp`), id).toBe(true); }
  });
  it('kesim ayarları yalnız listedeki kimliklere bakar', () => {
    for (const k of [...Object.keys(data.kesim.renk), ...Object.keys(data.kesim.renkTol), ...Object.keys(data.kesim.golge)]) expect(ids).toContain(k);
  });
});

describe('CANAVAR-GORSEL image-rendering', () => {
  it('listedeki kimlik auto; eski jeton, temizlenen piksel jeton, uyku görseli ve karakter değil', () => {
    for (const id of ids) expect(softStyle(monsterAvatar(getMonster(id)!).src)).toEqual({ imageRendering: 'auto' });
    for (const s of ['monsters/wolf.webp', 'monsters/specter.webp', 'monsters/bandit-uyku.webp', 'monsters/bandit-captain-uyku.webp', 'characters/mage.webp', '', null, undefined]) expect(isSoftToken(s), String(s)).toBe(false);
  });
  it('savaş jetonu: yeni çizimde auto, eskisinde kural eklenmez', () => {
    expect(draw('monsters/air-elemental.webp')).toContain('image-rendering:auto');
    expect(draw('monsters/wolf.webp')).not.toContain('image-rendering');
  });
});
