/**
 * Görev UNUTULANLAR-1 PR 2 (yalnız görünüm): savaşta jetonu değişen canavarlar (Mora Bölüğü yarı canda yarım, Yâr-ı Kadim maskesi
 * düşünce düşman, Han-ı Yağma ilk hamlesine dek masum…). Motor, kayıt ve kural bilmez: savaş ekranı çizdiği durumda (`binekliDurum`
 * gibi) görseli değiştirir. Hangi canavar, hangi koşul, hangi görsel: `data/gorunum-degisim.json`. Yalnız savaş parçasında.
 */
import veri from '../../data/gorunum-degisim.json';
import type { BattleState, Combatant } from '../battle/types';

type Kosul = 'yariCan' | 'maskeDustu' | 'ilkHamleyeDek';
const CANAVARLAR = veri.canavarlar as Record<string, { kosul: Kosul; gorsel: string }>;

/** Koşullar yalnız durumdan okunur: gecikmeli çizilen durumda da görünüm, ekrandaki can ve sırayla birlikte değişir. */
const KOSULLAR: Record<Kosul, (s: BattleState, c: Combatant) => boolean> = {
  // Yarı can fazı kalıcı (iyileşse de `faz` 2 kalır); fazı olmayanda yalnız can.
  yariCan: (_, c) => (c.faz ?? 1) >= 2 || c.hp * 2 <= c.maxHp,
  maskeDustu: (s, c) => s.status !== 'setup' && !c.effects?.some((e) => e.sahteDost),
  ilkHamleyeDek: (s, c) => {
    if (s.status === 'setup') return true;
    const sira = s.order.indexOf(c.id);
    return c.hp >= c.maxHp && (s.round ?? 1) <= 1 && sira > s.turnIndex;
  },
};

/** Canavarın şu an gösterilecek değişik görseli; kaydın kendi görseli geçerliyse null. Biçim değiştirende (Polymorph) biçimin jetonu kalır. */
export function degisenGorsel(s: BattleState, c: Combatant): string | null {
  const k = c.monsterId && !c.shape ? CANAVARLAR[c.monsterId] : undefined;
  return k && KOSULLAR[k.kosul](s, c) ? k.gorsel : null;
}

const kopyalar = new WeakMap<Combatant, Combatant>();
const durumlar = new WeakMap<object, unknown>();
/** Çizim için savaş durumu: görünümü değişen canavarların görseli yerinde (yoksa durumun kendisi). Kayda ve komuta girmez. */
export function gorunumluDurum<S extends BattleState>(state: S): S {
  const hazir = durumlar.get(state);
  if (hazir) return hazir as S;
  const degisen: Record<string, Combatant> = {};
  for (const c of Object.values(state.combatants)) {
    const src = degisenGorsel(state, c);
    if (!src) continue;
    let k = kopyalar.get(c);
    if (k?.avatar.src !== src) kopyalar.set(c, k = { ...c, avatar: { ...c.avatar, src, fallbacks: [c.avatar.src, ...(c.avatar.fallbacks ?? [])] } });
    degisen[c.id] = k;
  }
  const out = Object.keys(degisen).length ? { ...state, combatants: { ...state.combatants, ...degisen } } : state;
  durumlar.set(state, out);
  return out;
}
