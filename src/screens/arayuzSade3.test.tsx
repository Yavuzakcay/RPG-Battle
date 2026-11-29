/**
 * Görev ARAYUZ-SADE-3 (yalnız Oda lobisi): sıra parti → harita → düşmanlar → hedefler, oda ayarları/çevrimiçi/Serüven altta ve katlı,
 * "Savaşı kur" alttaki yapışkan çubukta (eksikse ilk eksik yanında), kademeler katlı (seçilenler üstte), yeni odada parti otomatik.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GmScreen, autoPartyRoom } from './GmScreen';
import { RoomPanel } from './OdaScreens';
import { demoCharacters } from './fixtures';
import { newRoom } from '../oda/model';
import { joinRoom } from '../oda/store';

const chars = demoCharacters();
const lobby = (room = newRoom('a', 'Masa', 'now'), extra: Record<string, unknown> = {}) => renderToStaticMarkup(
  <GmScreen characters={chars} room={room} roomPanel={<RoomPanel room={room} locked={false} onChange={() => {}} onRename={() => {}} onUnlock={() => {}} />}
    onStart={() => {}} onBack={() => {}} onSefer={() => {}} {...extra} />);

describe('ARAYUZ-SADE-3 Oda lobisi', () => {
  it('sıra: parti → harita → düşmanlar → oda ayarları (katlı, özetli) → Serüven (katlı) → Savaşı kur çubuğu', () => {
    const m = lobby(joinRoom(newRoom('a', 'Masa', 'now'), chars[0]?.id ?? ''));
    const at = (s: string) => m.indexOf(s);
    expect(at('<h2>Parti')).toBeGreaterThan(-1);
    expect(at('<h2>Parti')).toBeLessThan(at('<h2>Harita</h2>'));
    expect(at('<h2>Harita</h2>')).toBeLessThan(at('<h2>Düşmanlar'));
    expect(at('<h2>Düşmanlar')).toBeLessThan(at('room-settings-fold'));
    expect(at('room-settings-fold')).toBeLessThan(at('gm-sefer'));
    expect(at('gm-sefer')).toBeLessThan(at('gm-startbar'));
    expect(m).toMatch(/<details class="panel set-fold oda-panel room-settings-fold"><summary>/);
    expect(m).toContain('Zar: Otomatik · HP: Tam');
    expect(m).toMatch(/<details class="panel set-fold gm-sefer">/);
    expect(m).not.toMatch(/<details class="set-fold room-rules-fold" open/);
    expect(m).toMatch(/class="gm-startbar"[\s\S]*data-testid="map-start"/);
    expect(m).toContain('Parti 1 · ');
  });
  it('parti boşken çubukta eksik sayısı ve ilk eksik', () => {
    expect(lobby()).toMatch(/class="error">1 eksik: /);
  });
  it('kademeler katlı; seçilen düşman (2 Wolf) üstte "Seçilenler" altında ve kademede tekrar etmez', () => {
    const m = lobby();
    expect(m).toContain('Seçilenler (1)');
    expect(m).toMatch(/<details class="tier-fold"><summary><h3 class="monster-tier">/);
    expect(m).not.toMatch(/<details class="tier-fold" open/);
    expect((m.match(/<b>Wolf<\/b>/g) ?? []).length).toBe(1);
  });
  it('yeni odada parti boşsa hazır karakterler en çok 6 işaretlenir; kilitli, dolu ya da çevrimiçi kopyalı odada değişmez', () => {
    const r = newRoom('a', 'Masa', 'now');
    expect(autoPartyRoom(r, ['x', 'y'], false)?.parti).toEqual(['x', 'y']);
    expect(autoPartyRoom(r, Array.from({ length: 8 }, (_, i) => `c${i}`), false)?.parti).toHaveLength(6);
    expect(autoPartyRoom(r, ['x'], true)).toBeNull();
    expect(autoPartyRoom(joinRoom(r, 'z'), ['x'], false)).toBeNull();
    expect(autoPartyRoom({ ...r, cevrimici: [{ karakterId: 'k', istemciId: 'i', kopya: chars[0]!, kopyaZamani: 'now' }] }, ['x'], false)).toBeNull();
  });
});
