/**
 * Görev METIN-DUZELT PR H (210 eşya verisi; yalnız yapay zekâ kararı, saf): eylemsiz takılan özel oklar. Puanlama oku takmanın sonraki
 * atıştaki kazancını göremediği için yeri burada:
 * - Büyükıran Ok: vurabileceği bir düşmanın üstünde ona yarayan 1–3. seviye büyü varsa takar, takılıyken önce ona atar.
 * - Ağ Kesesi Bombası (`agAdimi`): ağ herkesi kendi tur başında tutar; en az iki düşmanı alan, dosta değmeyen yere atar.
 * - Yer Değiştirme Oku: asıl silahı yakın dövüşse ve düşmana bu tur yürüyerek yetişemiyorsa takar, atar, düşmanın yanına ışınlanır.
 */
import { hexToFt } from '../../rules/hexScale';
import { bodyOf } from '../body';
import { gap64 } from '../adjacency';
import { dugmeler, formId, within, type Dugme } from '../paket/core';
import { kalkabilen } from '../paket/p210';
import type { Offset } from '../../rules/hex';
import type { AttackOption, BattleState, Combatant, Command } from '../types';

const okId = (d: Dugme): string | undefined => d.prims.find((x) => x.p.tur === 'bicim' && x.p.saldiridaBiter === 'menzilli')?.p.id as string | undefined;
const ortalama = (o: AttackOption): number => { const m = /^(\d+)d(\d+)([+-]\d+)?/.exec(o.damage); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : 0; };

/** Yeri `okAdimi` olan düğme: tur sonunda boşuna takılmaz (`paket/index.ts` aday üreteci). */
export const ozelOkDugmesi = (d: Dugme): boolean => !!okId(d) && d.feat.ilkeller.some((p) => p.tetik === 'isabet' && (p.tur === 'buyuKaldir' || p.hedefYani === true));

/** Oku takma ya da takılı okla atış; yoksa null. `atis` düşmana menzilli silah saldırısı (geçerli ve isabet şansı kötü olmayan). */
export function okAdimi(state: BattleState, a: Combatant, yuruyus: number, foes: () => Combatant[], atis: (f: Combatant) => Command | null, ok: (c: Command) => boolean): Command | null {
  if (!a.paket || (a.economy.action && a.economy.attacksLeft <= 0)) return null;
  for (const f of a.paket.ozellikler) for (const p of f.ilkeller) {
    if (p.tetik !== 'isabet' || (p.tur !== 'buyuKaldir' && p.hedefYani !== true)) continue;
    const d = dugmeler(a.paket).find((x) => x.feat.key === f.key && okId(x));
    if (!d) continue;
    const takili = !!a.effects?.some((e) => e.id === formId(a.id, okId(d) as string));
    const tak: Command = { type: 'use_feature', actorId: a.id, feature: d.key };
    if (!takili && !ok(tak)) continue;
    const hedefler = foes().filter((x) => (p.tur === 'buyuKaldir' ? kalkabilen(state, a, x, Number(p.enCokSeviye))[0]?.dusmandan : within(state, a, x, Number(p.mesafeFt))));
    if (p.tur !== 'buyuKaldir') {
      const yakin = Math.max(0, ...a.weaponOptions.filter((o) => !o.ranged && !o.spell).map(ortalama)), uzak = Math.max(0, ...a.weaponOptions.filter((o) => o.ranged && !o.spell).map(ortalama));
      if (yakin < uzak || foes().some((x) => hexToFt(gap64(state, a, x), state) <= yuruyus + 5)) continue;
    }
    for (const h of hedefler) { const s = atis(h); if (s) return takili ? s : tak; }
  }
  return null;
}

const AG_EN_AZ = 2;
/** Tur başında tutan ağ (`yuzeyOlustur.zemin: 'web'`, `hemen` yok): kuru çalıştırmadaki alan en az iki düşmanı alıyor, dosta değmiyorsa; yoksa null. */
export function agAdimi(state: BattleState, a: Combatant, foes: () => Combatant[], alan: (c: Command) => Offset[] | null): Command | null {
  if (!a.paket || (a.economy.action && a.economy.attacksLeft <= 0)) return null;
  let en: { cmd: Command; n: number } | null = null;
  for (const d of dugmeler(a.paket)) {
    if (!d.prims.some((x) => x.p.tur === 'yuzeyOlustur' && x.p.zemin === 'web' && x.p.hemen !== true)) continue;
    for (const f of foes().slice(0, 4)) {
      if (!f.pos) continue;
      const cmd = { type: 'use_feature', actorId: a.id, feature: d.key, to: f.pos } as Command;
      const hx = new Set((alan(cmd) ?? []).map((h) => `${h.col},${h.row}`));
      const icinde = hx.size ? Object.values(state.combatants).filter((c) => c.life !== 'dead' && !(c.altitudeFt && c.altitudeFt > 0) && bodyOf(state, c).some((h) => hx.has(`${h.col},${h.row}`))) : [];
      const n = icinde.filter((c) => c.side !== a.side && !c.conditions.includes('Restrained')).length;
      if (icinde.some((c) => c.side === a.side) || n < AG_EN_AZ || (en && n <= en.n)) continue;
      en = { cmd, n };
    }
  }
  return en ? en.cmd : null;
}
