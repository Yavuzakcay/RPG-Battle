/**
 * Görev METIN-DUZELT PR E (kural sürümü 206; DECISIONS.md METIN-DUZELT PR E): Shove'un itmesi ve yakalayanın sürüklemesi de eşyanın ve
 * özelliğin itilme korumasına bakar (öbür itme ve çekmeler zaten bakıyordu: `motion.ts` `forcedMove`). Koruma süren etkide üç alan:
 * `k109.forcedImmune` (yerinden oynamaz), `pkPushResist` (avantajlı STR kurtarması), `pushShorten136` (mesafe kısalır). Yaprak modül, saf.
 */
import { itmeKorumaOn } from './itmeKorumaSurum';
import { itmeKapsar } from './etki218';
import type { BattleState, Combatant } from './types';

/** Zorla yerinden oynatılamaz (Boşluk Kırığı, Kıta Ölçeği, Kaya Kütlesi…). */
export const itilmez = (s: Pick<BattleState, 'kuralSurumu'>, c: Combatant): boolean => itmeKorumaOn(s) && !!c.effects?.some((e) => e.k109?.forcedImmune);
/** Zorla itilmeye ve çekilmeye karşı STR kurtarması avantajlı. */
export const itmeyeDirencli = (s: Pick<BattleState, 'kuralSurumu'>, c: Combatant, /** 218+: hareketin mesafesi (ft); koruması sınırlı olana. */ ft?: number): boolean => itmeKorumaOn(s) && !!c.effects?.some((e) => e.pkPushResist && itmeKapsar(e, ft));
/** İtilme mesafesinden düşen ft (Kaya Duruşu). */
export const itmeKisalma = (s: Pick<BattleState, 'kuralSurumu'>, c: Combatant): number => (itmeKorumaOn(s) ? Math.max(0, ...(c.effects ?? []).map((e) => e.pushShorten136 ?? 0)) : 0);
/** İtenin çarptırma eki (Altıgen Bilardosu); Shove'da yalnız 206+. */
export const carpmaEki = (s: Pick<BattleState, 'kuralSurumu'>, c: Combatant): string | undefined => (itmeKorumaOn(s) ? c.effects?.find((e) => e.carpmaEk136)?.carpmaEk136 : undefined);
