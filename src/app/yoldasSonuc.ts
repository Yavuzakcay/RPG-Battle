/** Görev YOLDAS-DUDUK: biten savaştan düdüğün kaydı (ana parçada: motoru içe aktarmaz; savaşa giriş `battle/duduk.ts`). */
import type { BattleState, Combatant } from '../battle/types';
import { kalanHaklar, yumurtasi } from '../battle/yoldasHak';
import type { SavedCharacter } from '../rules/builder';
import { DUDUKLER, dudukDurumYaz, izinYaz, ozelDuduk, type DudukDurumu } from '../rules/duduk';
import { yaratiginDudugu } from '../rules/dudukKural';

const sahibi = (c: Combatant): string | null => c.allegiance?.ownerId ?? c.ownerId;
/**
 * Sahibin kaydı: özel düdüğün yaratığı kalan canını, Exhaustion'ını ve azalan haklarını korur (dinlenmişse kayıt silinir), düştüyse uzun
 * dinlenme ister; hayvan ve füzyonun kaydı yoktur. Eski düzende (214 ve altı) süren savaşın yoldaşı da kendi düdüğüne yazılır. Game
 * Master'ın savaşta değiştirdiği izin karaktere geçer. Değişen yoksa aynı nesne.
 */
export function dudukSonucu(ch: SavedCharacter, state: BattleState): SavedCharacter {
  if (state.status !== 'finished') return ch;
  const benim = Object.values(state.combatants).filter((c) => sahibi(c) === ch.id && !c.civilian);
  const izinli = benim.find((c) => c.duduk?.izinDegisti);
  const out = izinli ? izinYaz(ch, izinli.duduk!.izin) : ch;
  const c = benim.find((x) => x.yoldas && !!x.monsterId && (x.yoldas.duduk || x.yoldas.no));
  const duduk = c && (c.yoldas!.duduk ?? yaratiginDudugu(c.monsterId!));
  if (!c || !duduk || !DUDUKLER[duduk] || !ozelDuduk(duduk)) return out;
  // Geri alınan canını saklar; küllerinden doğacak olan (yumurtası ayakta) doğuş canıyla döner.
  const hp = c.yoldas!.geriHp ?? (c.hp > 0 || !c.yoldas!.dogus || !yumurtasi(state, c.id) ? Math.max(0, c.hp) : c.yoldas!.dogus);
  const tam = c.yoldas!.tam ?? c.maxHp, kaynak = kalanHaklar(c), bitkinlik = c.exhaustion ?? 0;
  const d: DudukDurumu = { canavar: c.monsterId!, ...(hp <= 0 ? { dustu: true as const } : hp < tam ? { hp, tam } : {}), ...(bitkinlik ? { bitkinlik } : {}), ...(kaynak ? { kaynak } : {}) };
  return dudukDurumYaz(out, duduk, Object.keys(d).length > 1 ? d : null);
}
