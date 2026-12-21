import { describe, it, expect } from 'vitest';
import { menuBackgroundSources, menuVideoAction } from './MenuBackground';

describe('menü arka planı', () => {
  it('ekran yönüne ve temaya göre dosya; hareketsizde yalnızca poster', () => {
    expect(menuBackgroundSources({ portrait: false, dark: false, motion: true }))
      .toEqual({ video: { webm: 'acilis/acilis-pc-light.webm', mp4: 'acilis/acilis-pc-light.mp4' }, poster: 'acilis/acilis-pc-light.webp' });
    expect(menuBackgroundSources({ portrait: true, dark: true, motion: true }))
      .toEqual({ video: { webm: 'acilis/acilis-mobil-dark.webm', mp4: 'acilis/acilis-mobil-dark.mp4' }, poster: 'acilis/acilis-mobil-dark.webp' });
    expect(menuBackgroundSources({ portrait: true, dark: false, motion: false }).video).toBe(null);
  });
  it('sayfa gizliyken etkin video kaldığı yerde durur, görününce sürer; etkin olmayan tema başa sarılır', () => {
    expect(menuVideoAction(true, true)).toBe('play');
    expect(menuVideoAction(true, false)).toBe('pause');
    expect(menuVideoAction(false, true)).toBe('reset');
    expect(menuVideoAction(false, false)).toBe('reset');
  });
});
