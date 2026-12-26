/** Görev YOLDAS-DUDUK: karakterin dinlenmesine düdüklerinin katılması ve Delta düdüğünün Serene Presence'ı (saf). */
import type { SavedCharacter } from './builder';
import { dudukDinlen, tasidigiDudukler } from './duduk';
import { tasinanEvre } from './dudukKural';
import { sereneExhaustion } from './gemYoldas';

type Dinlenen = Pick<SavedCharacter, 'sheet' | 'status' | 'dudukDurum' | 'evreMuaf'>;

/**
 * `ch`: kendi dinlenmesi uygulanmış karakter. Birlikte dinlenenlerden biri Delta düdüğünü (Emerald Whistle) taşıyorsa hepsinin Exhaustion'ı
 * ayrıca azalır. `parti`: birlikte dinlenenler (Game Master kurulumu, Akın); yoksa karakter tek başına.
 */
export function dudukDinlenmesi<T extends Dinlenen>(ch: T, tur: 'kisa' | 'uzun', parti: readonly Dinlenen[] = [ch]): T {
  const ek = Math.max(0, ...parti.map((p) => {
    if (p.status?.dead) return 0;
    const { evre } = tasinanEvre('delta', { dudukler: tasidigiDudukler(p.sheet), seviye: p.sheet.level, ...(p.evreMuaf ? { muaf: p.evreMuaf } : {}) });
    return evre < 0 ? 0 : sereneExhaustion(evre, tur);
  }));
  const s = ch.status, n = s?.dead ? 0 : s?.exhaustion ?? 0;
  if (!s || !ek || !n) return dudukDinlen(ch, tur, ek);
  const { exhaustion: _e, ...r } = s;
  return dudukDinlen({ ...ch, status: { ...r, ...(n > ek ? { exhaustion: n - ek } : {}) } }, tur, ek);
}
