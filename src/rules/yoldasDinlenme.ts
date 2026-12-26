/** Görev YOLDAS-SAVAS: karakterin dinlenmesine yoldaşlarının katılması ve Delta ejderhanın Serene Presence'ı (saf). */
import type { SavedCharacter } from './builder';
import { gemYoldasOf, sereneExhaustion } from './gemYoldas';
import { savasYoldasi, yoldaslarDinlen } from './yoldas';

type Dinlenen = Pick<SavedCharacter, 'status' | 'yoldaslar' | 'yoldasSecili'>;

/**
 * `ch`: kendi dinlenmesi uygulanmış karakter. Partinin götürdüğü yoldaşlardan biri Delta ejderhaysa
 * dinlenenlerin Exhaustion'ı ayrıca azalır. `parti`: birlikte dinlenenler (Game Master kurulumu, Akın); yoksa karakter kendi yoldaşıyla.
 */
export function yoldasDinlenmesi<T extends Dinlenen>(ch: T, tur: 'kisa' | 'uzun', parti: readonly Dinlenen[] = [ch]): T {
  const ek = Math.max(0, ...parti.map((p) => { const g = gemYoldasOf(savasYoldasi(p)?.canavar ?? ''); return g?.hat === 'delta' ? sereneExhaustion(g.evre, tur) : 0; }));
  const s = ch.status, n = s?.dead ? 0 : s?.exhaustion ?? 0;
  if (!s || !ek || !n) return yoldaslarDinlen(ch, tur, ek);
  const { exhaustion: _e, ...r } = s;
  return yoldaslarDinlen({ ...ch, status: { ...r, ...(n > ek ? { exhaustion: n - ek } : {}) } }, tur, ek);
}
