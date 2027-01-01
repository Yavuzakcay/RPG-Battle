/**
 * Oluşturucunun "Ana saldırı" satırı: karakterin turda en çok hasar beklediği saldırı. Silahlar (Extra Attack dahil) ve, Görev
 * DOKUNMA'dan beri, seçili saldırı cantrip'leri: Wizard'da Quarterstaff değil Fire Bolt yazar. Yalnız özet metnidir; büyüye eklenen
 * sınıf güçleri (Agonizing Blast, Potent Spellcasting) sayılmaz.
 */
import { combatantFromSheet, defaultRuleVersion } from '../../battle/create';
import { kartSecenekleri } from '../../battle/weapons';
import { acElDurumu, acElGuncel } from '../../battle/glarginCore';
import { acElMetni } from '../../ui/acElMetni';
import type { BattleState, Combatant } from '../../battle/types';
import { spells } from '../../data';
import { t } from '../../i18n';
import { savasSilahAdi } from '../../ui/esyaGorunumu';
import { classKit } from '../../rules/classFeatures';
import { averageDamage } from '../../rules/crEstimate';
import { formatDice, parseDice } from '../../rules/dice';
import { classesOf } from '../../rules/mcHook';
import { deriveStats, type CharacterSheet } from '../../rules/stats';

const mod = (n: number) => (n >= 0 ? `+${n}` : String(n));
const tur = (d: string | undefined) => t().equip.damageType[d ?? ''] ?? d ?? '';

/** En iyi saldırı cantrip'i: beklenen hasarı ve metni. Büyü yapamayan ya da saldırı cantrip'i olmayan karakterde null. */
function enIyiCantrip(sheet: CharacterSheet, d: ReturnType<typeof deriveStats>): { beklenen: number; metin: string } | null {
  if (d.spellAttack === null || d.spellSaveDc === null) return null;
  const b = t().builder;
  const kat = 1 + (sheet.level >= 5 ? 1 : 0) + (sheet.level >= 11 ? 1 : 0) + (sheet.level >= 17 ? 1 : 0);
  let best: { beklenen: number; metin: string } | null = null;
  for (const ad of sheet.spellNames ?? []) {
    const sp = spells.find((x) => x.name === ad);
    const m = sp?.mechanics;
    if (!sp || sp.level !== 0 || !m?.damage || (m.kind !== 'attack' && m.kind !== 'save')) continue;
    const z = parseDice(m.damage);
    const zar = formatDice(m.scalesWithLevel ? z.count * kat : z.count, z.sides, z.bonus);
    const isin = m.raysByLevel ? kat : 1;
    const beklenen = averageDamage(zar) * isin;
    if (best && best.beklenen >= beklenen) continue;
    const hasar = `${isin > 1 ? `${isin} × ` : ''}${zar} ${tur(m.damageType)}`.trim();
    best = { beklenen, metin: m.kind === 'attack' ? b.sumAttack(sp.name, mod(d.spellAttack), hasar) : b.sumAttackSave(sp.name, (m.save ?? 'dex').toUpperCase(), d.spellSaveDc, hasar) };
  }
  return best;
}

export function mainAttack(sheet: CharacterSheet): string {
  const b = t().builder;
  // Görev KUSANMA: büyülü silah da, eşya bonusu ve özellikleriyle (savaştaki seçenekler).
  const cb = ((): Combatant | null => { try { return combatantFromSheet(sheet, { id: 'sheet', ownerId: 'sheet' }); } catch { return null; } })();
  // GLARGIN-MIDE, ELDIVEN-AILESI: Aç El'li ya da eldivenli karakterde silahsız vuruş da ana saldırı adayı (zarı o anki ellere göre).
  const durum = { kuralSurumu: defaultRuleVersion() } as BattleState;
  const options = kartSecenekleri(cb?.weaponOptions ?? []).filter((o) => (o.weaponId !== 'unarmed-strike' || !!(cb && (cb.eldiven || acElDurumu(durum, cb, o)))) && !o.spell && !/ \(fırlatma/.test(o.label))
    .map((o) => (cb ? acElGuncel(durum, cb, o) : o));
  let d: ReturnType<typeof deriveStats> | null = null;
  try { d = deriveStats(sheet); } catch { /* eksik karakter: yalnız silahlar */ }
  const cantrip = d ? enIyiCantrip(sheet, d) : null;
  if (options.length === 0) return cantrip?.metin ?? b.sumNoWeapon;
  const vurus = Math.max(1, ...classesOf(sheet).map((e) => classKit(e.classId, e.level, e.subclassId, sheet.featureChoices).attacksPerAction));
  const best = options.reduce((x, y) => (averageDamage(y.damage) > averageDamage(x.damage) ? y : x));
  if (cantrip && cantrip.beklenen > averageDamage(best.damage) * vurus) return cantrip.metin;
  const offHand = cb?.offHandOption;
  const el = cb ? acElDurumu(durum, cb, best) : null;
  return (el ? `${acElMetni(el)} · ` : '') + b.sumAttack(best.twoHands ? `${savasSilahAdi(cb!, best.label)} ${b.twoHanded}` : savasSilahAdi(cb!, best.label), mod(best.attackBonus), `${best.damage} ${tur(best.damageType)}`.trim())
    + (offHand ? ` ${b.sumOffHand(savasSilahAdi(cb!, offHand.label.replace(/ \(.*\)$/, '')), offHand.damage)}` : '');
}
