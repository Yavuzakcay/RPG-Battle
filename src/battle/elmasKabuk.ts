/**
 * Görev MAHSER-YOL-A PR2: Elmas Kabuk (kural sürümü 164; yalnız profilinde `elmasKabuk` olan kâğıt boss: Cebin). Tek vuruşun ham
 * toplamı `esik`in altındaysa hasar yok; `gecen` türler (force, psychic) eşiğe takılmaz. B/P/S direnci ayrı (`resistances`).
 * Eşik yalnız doğrudan vuruş ve büyü hasarında: hasar yolu `damageEffects`'e ham parçaları (`vurus`) verir. Süregelen hasar, aura,
 * zemin ve yüzey parça vermez: eşik işlemez, yalnız direnç. Tek uygulama yeri `damageEffects`.
 * PR2b (kullanıcı kararı): hasar örneği saldırının toplam hasarıdır. Saldırının ek zarları zaten aynı vuruştadır; isabetten sonra ayrı
 * olayla gelen ek (Smite, paketin kurtulmasız isabet hasarı) `vurusaEkle` ile o isabete eklenir: toplam eşiği geçerse kesilen de döner.
 */
import { spells } from '../data';
import type { BattleEvent, BattleState, Combatant } from './types';

export interface HasarParcasi { raw: number; applied: number; type?: string | undefined }
/** Eşiğe ve dirence takılmayan türler. */
export const KABUK_GECEN = ['force', 'psychic'];
export const KABUK_BPS = ['bludgeoning', 'piercing', 'slashing'];
const tip = (t: string | undefined) => (t ?? '').trim().toLowerCase();

export const tekParca = (raw: number, applied: number, type: string | undefined): HasarParcasi[] => [{ raw, applied, type }];
/** Saldırının ana hasarı + ek zarları. */
export const vurusParcalari = (raw: number, applied: number, type: string | undefined, extras: ReadonlyArray<{ raw: number; applied: number; type: string }>): HasarParcasi[] =>
  [{ raw, applied, type }, ...extras.map((x) => ({ raw: x.raw, applied: x.applied, type: x.type }))];

/** Kabuğun kestiği hasar (kesmiyorsa 0). `applied`: direnç ve tepkilerden sonraki toplam. */
export function kabukKeser(t: Pick<Combatant, 'elmasKabuk'>, applied: number, vurus: readonly HasarParcasi[] | undefined): number {
  const k = t.elmasKabuk;
  if (!k || !vurus || applied <= 0) return 0;
  const gecer = (p: HasarParcasi) => k.gecen.includes(tip(p.type));
  const ham = vurus.filter((p) => !gecer(p)).reduce((n, p) => n + p.raw, 0);
  if (ham >= k.esik) return 0;
  return Math.max(0, applied - vurus.filter(gecer).reduce((n, p) => n + Math.max(0, p.applied), 0));
}

/** Olayın saldıranda bıraktığı iz: son isabetin eşiğe sayılan ham toplamı ve kabuğun kestiği (yalnız kabuklu hedef; `economy.kabukVurus`). */
export interface KabukVurus { targetId: string; ham: number; kesilen: number; yakin: boolean }

/** İsabete sonradan eklenen hasar: `vurus` parçaları ve toplam eşiği geçince geri dönen (önce kesilmiş) hasar. Kabuksuz hedefte yalnız kendisi. */
export function vurusaEkle(actor: Pick<Combatant, 'economy'>, t: Pick<Combatant, 'id' | 'elmasKabuk'>, raw: number, applied: number, type: string | undefined, yakin = false): { vurus: HasarParcasi[]; ham: number; geri: number } {
  const v = actor.economy.kabukVurus;
  const ek = tekParca(raw, applied, type);
  if (!t.elmasKabuk || !v || v.targetId !== t.id || (yakin && !v.yakin)) return { vurus: ek, ham: 0, geri: 0 };
  const toplam = v.ham + (t.elmasKabuk.gecen.includes(tip(type)) ? 0 : raw);
  return { vurus: [{ raw: v.ham, applied: 0 }, ...ek], ham: v.ham, geri: toplam >= t.elmasKabuk.esik ? v.kesilen : 0 };
}

/** Olay bir Smite büyüsünün hasarı mı (saldırı zarı yok, etiketi büyünün adı; Magic Missile gibi kendiliğinden isabet değil). */
export const smiteOlayi = (e: Extract<BattleEvent, { type: 'attack_resolved' }>): boolean =>
  e.d20.length === 0 && spells.some((s) => s.mechanics.kind === 'smite' && (e.label === s.name || e.label === `${s.name} (kritik)`));

/** Reducer: kabuklu hedefe isabetin izi (iz değişmiyorsa undefined). Smite ve kurtulmasız paket hasarı son isabetin ekidir. */
export function kabukIzi(before: BattleState, e: Extract<BattleEvent, { type: 'attack_resolved' | 'save_resolved' }>): KabukVurus | undefined {
  const k = before.combatants[e.targetId]?.elmasKabuk;
  if (!k) return undefined;
  const parca = [{ raw: e.rawDamage, type: e.damageType }, ...(e.type === 'attack_resolved' ? e.extra ?? [] : [])];
  const kesilen = e.effects.reduce((n, x) => n + (x.kind === 'reduced' && x.effectId === 'elmas-kabuk' ? x.amount : 0), 0);
  const eski = before.combatants[e.actorId]?.economy.kabukVurus;
  const ek = e.type === 'attack_resolved' ? smiteOlayi(e) : e.d20.length === 0 && e.dc === 0;
  if (ek) {
    if (eski?.targetId !== e.targetId) return undefined;
    const ham = eski.ham + (k.gecen.includes(tip(e.damageType)) ? 0 : e.rawDamage);
    return { ...eski, ham, kesilen: ham >= k.esik ? 0 : eski.kesilen + kesilen };
  }
  if (e.type !== 'attack_resolved' || !e.hit) return undefined;
  return { targetId: e.targetId, kesilen, yakin: !!(e.melee || e.meleeWeapon), ham: parca.filter((p) => !k.gecen.includes(tip(p.type))).reduce((n, p) => n + p.raw, 0) };
}

/** Yapay zekâ ön puanı: ortalama ham hasarın kabuktan geçen payı (0–1). */
export function kabukPayi(t: Pick<Combatant, 'elmasKabuk'>, ham: number, type: string | undefined): number {
  const k = t.elmasKabuk;
  if (!k || k.gecen.includes(tip(type))) return 1;
  return ham < k.esik ? 0 : KABUK_BPS.includes(tip(type)) ? 0.5 : 1;
}
