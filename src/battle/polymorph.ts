/**
 * Kuyruk 18 H2: Polymorph (SRD 5.2.1). Hedef bir Beast'e dönüşür: biçimin CR'si hedefin CR'sini (canavar) ya da
 * seviyesini (oyuncu) aşamaz; oyun değerleri biçiminkiyle değişir (Wild Shape'in `shape_changed` olayı; canavarda
 * saldırılar ve Multiattack da), biçimin HP'si kadar geçici HP. Geçici HP bitince ya da konsantrasyon düşünce asıl
 * hâline döner (`shapeCleanup`). Biçim seçimi `choice` (Beast kimliği); verilmezse düşmana en zayıf (en az HP), dosta
 * sınır içindeki en güçlü (CR, sonra HP) Beast.
 */
import { katalogMonsters, monsters, type Monster } from '../data';
import { bicim227At } from './bicim227Surum';
import { combatantFromMonster } from './create';
import { shapeOptsAt, shapeStats } from './druid';
import { creatureTypeAt, monsterAt } from './srdD1';
import { shapeMonsterPart } from './shapeMonster';
import { fusionForms, isFusionForm } from './fuzyonBicim';
import type { BattleEvent, BattleState, Combatant } from './types';
import { cmpCode } from '../rules/order';

const crValue = (cr: string | number): number => (typeof cr === 'number' ? cr : cr.includes('/') ? Number(cr.split('/')[0]) / Number(cr.split('/')[1]) : Number(cr));

/** Biçimin CR sınırı: canavarda CR'si, oyuncuda seviyesi. BICIM-KALAN (227+): katalog canavarında da (öncesinde 0 sayılıyordu). */
export function polymorphLimit(target: Combatant, v?: number): number {
  const id = target.monsterId;
  if (!id) return target.level;
  const kayit = monsters.find((m) => m.id === id) ?? (bicim227At(v) ? katalogMonsters.find((m) => m.id === id) : undefined);
  return crValue(kayit?.cr ?? 0);
}

/** Hedefin alabileceği Beast biçimleri (CR sınırı). Görev D1: `v` kural sürümü (yoksa güncel tür). */
export function polymorphForms(target: Combatant, v?: number): Monster[] {
  const limit = polymorphLimit(target, v);
  // Görev ANLATI-BIRLESTIR (123+): füzyonlar da biçim havuzunda (`fuzyonBicim.ts`; FUZYON-56'dan beri bütün Beast füzyonlar); 122 ve altı yalnız SRD Beast'leri.
  return [...monsters.filter((m) => creatureTypeAt(m.id, v) === 'beast' && crValue(m.cr) <= limit).map((m) => monsterAt(m, v)),
    ...fusionForms(v).filter((m) => crValue(m.cr) <= limit)];
}

export function polymorphForm(caster: Combatant, target: Combatant, choice?: string, v?: number): Monster | undefined {
  const forms = polymorphForms(target, v);
  const chosen = choice ? forms.find((m) => m.id === choice) : undefined;
  if (chosen) return chosen;
  const hostile = target.side !== caster.side;
  // Görev ANLATI-BIRLESTIR (123+): füzyon yalnız seçilince (`choice`); kendiliğinden seçim SRD Beast'lerinden (122 ile aynı).
  return forms.filter((m) => !isFusionForm(m.id)).sort((a, b) => (hostile ? a.hp - b.hp : crValue(b.cr) - crValue(a.cr) || b.hp - a.hp) || cmpCode(a.id, b.id))[0];
}

export function polymorphEvents(state: BattleState, caster: Combatant, target: Combatant, choice?: string): BattleEvent[] {
  const m = polymorphForm(caster, target, choice, state.kuralSurumu ?? 1);
  if (!m) return [];
  // Kuyruk 19 (Golem Immutable Form; srdK19): şekil değiştirmez.
  if (target.traits?.includes('immutable-form')) return [{ type: 'map_note', text: `${target.name}: Immutable Form (şekil değiştirmez).` }];
  const beast = combatantFromMonster(m, { id: `${target.id}:poly`, name: m.name, kuralSurumu: state.kuralSurumu ?? 1 });
  const base = target.shape ? { ...target, ...target.shape.prev } : target;
  // Kural sürümü 87 (SRD 5.2.1 s.153): bütün oyun değerleri biçimin stat bloğundan (INT/WIS/CHA, kurtarmalar); anahtar
  // `bicimYuzme` açıksa biçimin yüzme hızı.
  // Görev WS91 (91+; s.153): stat bloğunun kalanı canavar kurulumunun geçişinden (`shapeMonster.ts`).
  const mp = shapeMonsterPart(state, target, m, 'poly');
  const stats = { ...shapeStats(m, base, shapeOptsAt(state, m, 'poly')), polymorph: true,
    ...(mp ? { monster: mp.monster, attacks: mp.attacks, multiattack: mp.multiattack } : { attacks: beast.attacks, multiattack: beast.multiattack }) };
  return [{ type: 'shape_changed', actorId: target.id, stats }, { type: 'temp_hp', targetId: target.id, amount: m.hp, label: `Polymorph (${m.name})` }];
}
