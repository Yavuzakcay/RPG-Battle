/**
 * Görev YZ-KARANLIK (kural sürümü 193+; yalnız karar, saf): karanlıkta hiç düşman görmeyen yaratık karşı tarafı arayarak yürür.
 * Sırayla ilk ulaşılabilen: bir dostunun o an gördüğü düşman, karşı tarafın en son görüldüğü yer, karşı başlangıç bölgesi, haritanın
 * bakılmamış en yakın yeri. Görülmeyenin gerçek yeri okunmaz (`karanlikIz.ts`). Görüş menzilinde kalan ve aydınlık altıgenler bakılmış
 * sayılır; adımı görüş menzili kadardır, her adımda yeniden bakar. Uyuyan ve habersiz düşman aranmaz; gizlenen `gizli191.ts`'indir. Eylem ve Dash harcanmaz.
 */
import { distance, hexKey, type Offset } from '../../rules/hex';
import { cmpCode } from '../../rules/order';
import { haritaOf } from '../../map/maps';
import { turBakisi, uyanikKarsi } from '../karanlikIz';
import { canSee, darkSightHexes, litHexes } from '../maprules';
import { terrainAt } from '../movement';
import { speedHexes } from '../reduce';
import type { BattleState, Combatant, Command } from '../types';
import { yeniOzel } from '../yeniImzaCore';
import { yzKaranlikOn } from '../yzKaranlikSurum';
import { gizliler, type GizliAraclari } from './gizli191';
import { knowsWhere } from '../sight';

/** Bir aşamada yol aranan en çok yer ve denenen en çok varış. */
const YER = 12, DENE = 6, GUVENLI = 50;

/** Yeri bilinen (son görüldüğü yer dahil) gizlenmiş düşman var mı: önce o aranır. */
export const izliGizli = (s: BattleState, actor: Combatant): boolean => gizliler(s, actor).some((c) => !!c.gizliIz?.yer || knowsWhere(s, actor, c));

type Nokta = { x: number; y: number };
const nokta = (h: Offset): Nokta => ({ x: h.col * 1.5, y: (h.row + (h.col & 1) / 2) * Math.sqrt(3) });
const ortasi = (l: readonly Offset[]): Nokta => { const p = l.map(nokta), n = Math.max(1, p.length); return { x: p.reduce((t, q) => t + q.x, 0) / n, y: p.reduce((t, q) => t + q.y, 0) / n }; };
const duz = (h: Offset, o: Nokta): number => { const p = nokta(h); return Math.round(Math.hypot(p.x - o.x, p.y - o.y) * 100); };

/** `gordugu`: bir dostun o an gördüğü düşmanlar (`ai.ts` `foesOf`). */
export function karanlikAdimi(s: BattleState, actor: Combatant, x: GizliAraclari, gordugu: (a: Combatant) => Combatant[]): Command | null {
  if (!yzKaranlikOn(s) || !s.map || !actor.pos || actor.riding || actor.civilian || actor.movementUsed >= speedHexes(actor, s) || yeniOzel(s, actor)?.savunur) return null;
  const pos = actor.pos;
  if (!uyanikKarsi(s, actor.side).some((c) => !canSee(s, actor, c))) return null;
  const menzil = darkSightHexes(s, actor), hepsi = x.yerler(s, actor);
  // Görüş menzili kadar yürüyüp yeniden bakar: düşmanın dibinden fark etmeden geçmesin.
  const yakin = hepsi.filter((y) => distance(pos, y.to) <= Math.max(2, menzil));
  /** `n` ölçüsünü en çok azaltan güvenli yer; eşitlerden hedeflerin ortasına en düz gideni (iki taraf kenarlardan geçip ıskalamasın). */
  const ileri = (n: (h: Offset) => number, hedef: Combatant[]): Command | null => {
    const orta = ortasi(hedef.map((h) => h.pos as Offset));
    const simdi = n(pos), secilen: typeof hepsi = [];
    if (!Number.isFinite(simdi)) return null;
    for (const { y } of (yakin.some((y) => n(y.to) < simdi) ? yakin : hepsi).map((y) => ({ y, n: n(y.to) })).filter((o) => o.n < simdi).sort((a, b) => a.n - b.n || duz(a.y.to, orta) - duz(b.y.to, orta) || a.y.cost - b.y.cost)) {
      if (x.risk(s, actor, y.to) < GUVENLI) secilen.push(y);
      if (secilen.length >= DENE) break;
    }
    return x.koru(s, actor, x.yuru(s, actor, secilen));
  };

  const dostlar = Object.values(s.combatants).filter((c) => c.side === actor.side && c.id !== actor.id && c.hp > 0 && c.pos && !c.asleep && !c.unaware && !c.civilian
    && !c.conditions.includes('Blinded') && !c.conditions.includes('Unconscious'));
  const gorulen = [...new Map(dostlar.flatMap(gordugu).filter((f) => f.pos && !f.unaware).map((f) => [f.id, f])).values()];
  if (gorulen.length) { const git = ileri(x.yol(s, actor, gorulen), gorulen); if (git) return git; }

  const iz = s.karanlikIz?.[actor.side], isik = litHexes(s);
  const bakilan = [...(iz?.bakilan ?? []), ...turBakisi(actor, menzil)];
  const bakilmadi = (h: Offset): boolean => !isik.has(hexKey(h)) && !bakilan.some((b) => distance(b, h) <= b.r);
  const bolge = haritaOf(s.map)?.startZones[actor.side === 'party' ? 'enemies' : 'players'] ?? [];
  const butun = (): Offset[] => (s.map?.tiles ?? []).flatMap((t, row) => Array.from({ length: t.length }, (_, col) => ({ col, row })))
    .filter((h) => bakilmadi(h) && !['blocked', 'deadly'].includes(terrainAt(s, h).movement));
  let ilk: Combatant[] | null = null;
  // Başlangıç bölgesinde önce orta (kurulum yaratıkları oraya koyar), öbür aşamalarda en yakın yer.
  for (const [asama, merkez] of [[() => (iz?.son ?? []).filter(bakilmadi), null], [() => bolge.filter(bakilmadi), ortasi(bolge)], [butun, null]] as Array<[() => Offset[], Nokta | null]>) {
    // Aranan yer, orada duran bir gölge (kimliği yerinden: yol önbelleği gerçek yaratıkla karışmaz).
    const golge = asama().map((h) => ({ h, d: merkez ? duz(h, merkez) : distance(pos, h) })).sort((a, b) => a.d - b.d || cmpCode(hexKey(a.h), hexKey(b.h))).slice(0, YER)
      .map(({ h }): Combatant => ({ ...actor, id: `kz:${hexKey(h)}`, pos: h, size: 'M', altitudeFt: 0, riding: undefined }));
    if (!golge.length) continue;
    ilk ??= golge;
    const git = ileri(x.yol(s, actor, golge), golge);
    if (git) return git;
  }
  // Yürüme yolu yok (kapalı kapı, yarık): kuş uçuşu yaklaşır.
  return ilk ? ileri((h) => Math.min(...(ilk as Combatant[]).map((g) => distance(h, g.pos as Offset))), ilk) : null;
}
