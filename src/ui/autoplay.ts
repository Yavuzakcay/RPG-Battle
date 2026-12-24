/** Düşman turlarını otomatik oynatma (GM yardımcısı); kararları `battle/ai.ts` verir. */
import { currentActorId, type Command } from '../battle';
import { chooseCommand, chooseEnemyCommand } from '../battle/ai';
import type { Rng } from '../rules/dice';
import { kararVer, type KararIstegi } from './kararVer';
import { dispatch, type Session } from './session';

export { chooseEnemyCommand };

/** Bir düşmanın turunda en çok kaç komut denenir (yürü, saldır, yürü...). */
const MAX_STEPS = 6;

/** Yapay zekâ turu: karar gerekince isteği verir, komutu alır (Görev YZ-ARKA-PLAN: karar arka planda da hesaplanabilir). */
export type TurAkisi = Generator<KararIstegi, Session, Command>;
/** Turu baştan sona bu iş parçacığında oynatır. */
export function hemenOynat(akis: TurAkisi): Session {
  let r = akis.next();
  while (!r.done) r = akis.next(kararVer(r.value));
  return r.value;
}

/**
 * Sıra bir oyuncuya gelene veya savaş bitene kadar düşman turlarını oynatır. Y2 G2: `maxTurns` (arayüz 1 verir) en çok
 * kaç düşman turu oynanacağı: arayüz turlar arasında bir çerçeve bırakır (`MapBattle` sıradaki düşmanı zamanlayıcıyla
 * oynatır), elle zarda da girilen zarla yalnız o düşmanın turu yeniden çalışır.
 */
export function* dusmanTurlari(session: Session, rng: Rng, maxTurns = 40): TurAkisi {
  let s = session;
  for (let guard = 0; guard < Math.min(40, maxTurns); guard++) {
    const st = s.state;
    if (st.status !== 'active') break;
    const actor = st.combatants[currentActorId(st)];
    if (!actor || actor.side !== 'enemies') break;
    for (let step = 0; step < MAX_STEPS; step++) {
      const cmd = yield { state: s.state, dusman: true };
      if (cmd.type === 'end_turn') break;
      const played = dispatch(s, cmd, rng);
      if (played.error !== null) break;
      s = played;
      if (s.state.status !== 'active' || currentActorId(s.state) !== actor.id) break;
    }
    if (s.state.status !== 'active') break;
    if (currentActorId(s.state) !== actor.id) continue;
    const ended = dispatch(s, { type: 'end_turn', actorId: actor.id }, rng);
    if (ended.error !== null) return ended;
    s = ended;
  }
  return s;
}
export const autoplayEnemyTurns = (session: Session, rng: Rng, maxTurns = 40): Session => hemenOynat(dusmanTurlari(session, rng, maxTurns));

/**
 * Görev ODA-4: parti savaşçısının (çağrı, yoldaş ya da çevrimiçi odada bağlantısı kopan oyuncunun karakteri, GM kararı "Yapay
 * zekâ oynasın") turunu yapay zekâ oynar ve bitirir (`chooseCommand`).
 */
export function* partiTuru(session: Session, rng: Rng): TurAkisi {
  let s = session;
  const actor = s.state.combatants[currentActorId(s.state)];
  if (!actor || actor.side !== 'party' || s.state.status !== 'active') return s;
  for (let step = 0; step < MAX_STEPS; step++) {
    const cmd = yield { state: s.state, dusman: false };
    if (cmd.type === 'end_turn') break;
    const played = dispatch(s, cmd, rng);
    if (played.error !== null) break;
    s = played;
    if (s.state.status !== 'active' || currentActorId(s.state) !== actor.id) return s;
  }
  if (s.state.status !== 'active' || currentActorId(s.state) !== actor.id) return s;
  const ended = dispatch(s, { type: 'end_turn', actorId: actor.id }, rng);
  return ended.error !== null ? s : ended;
}
export const autoplayPartyTurn = (session: Session, rng: Rng): Session => hemenOynat(partiTuru(session, rng));

/**
 * Oyuncunun çağrılmış yaratığının ya da yoldaşının (Görev YOLDAS-SAVAS) turunu yapay zekâ oynar (Görev R3; "Yapay zekâ oynasın" düğmesi): en yakın düşmana
 * saldırır, sahibine bitişik düşmanı öne alır (familiar Yardım ya da Kaçın yapar), sonra turu bitirir.
 */
export function* cagriTuru(session: Session, rng: Rng): TurAkisi {
  const actor = session.state.combatants[currentActorId(session.state)];
  return !actor?.summon && !actor?.yoldas ? session : yield* partiTuru(session, rng);
}
export const autoplaySummonTurn = (session: Session, rng: Rng): Session => hemenOynat(cagriTuru(session, rng));

/** Oyuncu cihazında yapay zekâya bırakılan tur: `gonderilen` son komutun gittiği oturum, `bitti` tur bitirme komutu gitti. */
export interface UzakTur { id: string; adim: number; gonderilen: Session | null; bitti?: true }
/**
 * Görev YOLDAS-SAVAS: çevrimiçi odada oyuncu cihazı komutu kendisi çalıştırmaz (host'a gider), bu yüzden tur tek tek oynanır: her adım
 * host'un yeni durumundan seçilir. Dönen `cmd` gönderilir; `tur` null ise bitti. Reddedilen komuttan sonra tur bitirilir.
 */
export function uzakTurAdimi(tur: UzakTur, session: Session): { tur: UzakTur | null; cmd?: Command } {
  const st = session.state;
  if (st.status !== 'active' || currentActorId(st) !== tur.id) return { tur: null };
  const red = tur.gonderilen?.state === st;
  if (session === tur.gonderilen || (red && !session.error)) return { tur };
  if (tur.bitti) return { tur: null };
  const sec = red || tur.adim >= MAX_STEPS ? null : chooseCommand(st);
  const bitti = !sec || sec.type === 'end_turn';
  return { tur: { id: tur.id, adim: tur.adim + 1, gonderilen: session, ...(bitti ? { bitti: true as const } : {}) }, cmd: bitti ? { type: 'end_turn', actorId: tur.id } : sec };
}
