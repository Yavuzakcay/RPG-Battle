/**
 * Yolculuk durağının savaşı ile savaş motoru arasındaki ortak parça (Yolculuk, sefer ve Görev AKIN): kayıtlı durumuyla parti,
 * listeden düşmanlar, biten savaştan üye durumları. Simülasyon ya da Serüven verisi içe aktarmaz (Akın APK'da da çalışır).
 */
import { combatantFromMonster, combatantFromSheet, type BattleState, type Combatant } from '../battle';
import { swimSpeedAt } from '../battle/srdD1';
import { getMonster, type Monster } from '../data';
import type { SavedCharacter } from '../rules/builder';
import type { CharacterStatus } from '../rules/characterRest';
import type { JourneyState } from '../journey/types';
import type { Yoldas } from '../rules/yoldas';
import { applyBattleResult, withStatus } from './partyStatus';
import { yoldasSavascisi } from './yoldas';
import { yoldasSonucu } from './yoldasSonuc';
import { KAGIT_PREFIX, isKagitKey, kagitSheet, sheetFoeCombatant } from './sheetFoe';

/** Savaşa girebilen üyeler (ölü ve 0 HP'deki savaşamaz). */
export const fighters = (j: JourneyState) => j.party.filter((m) => !m.status.dead && m.status.hp > 0);

/** Savaşabilen üyelerin savaşçıları (`pc1`…; `ownerId` üye kimliği). */
export const durakPartisi = (j: JourneyState): Combatant[] =>
  fighters(j).map((m, i) => withStatus(combatantFromSheet(m.sheet, { id: `pc${i + 1}`, ownerId: m.id }), m));

/** Üyenin yoldaşı karakter kaydındaki biçimde (savaşa giriş ve savaş sonu ortak işlevleri için). */
const sahip = (m: JourneyState['party'][number]) => ({ id: m.id, sheet: m.sheet, yoldaslar: m.yoldas ? [m.yoldas] : [], ...(m.yoldas ? { yoldasSecili: m.yoldas.no } : {}) });
/**
 * Görev AKIN-YOLDAS: savaşabilen üyelerin yoldaşları (`yol1`…; sahibi olmayan ya da ölen yoldaş gelmez). Partiyi ayakta tutmaz: karakterlerin
 * hepsi düşünce savaş biter.
 */
export const durakYoldaslari = (j: JourneyState): Combatant[] => fighters(j).flatMap((m, i) => {
  const c = yoldasSavascisi(sahip(m), `yol${i + 1}`);
  return c?.yoldas ? [{ ...c, yoldas: { ...c.yoldas, ayaktaTutmaz: true as const } }] : [];
});

/** Biten savaştan yoldaşların yeni hâli (yalnız savaşa girenler). */
export const yoldasDurumlari = (j: JourneyState, final: BattleState): Record<string, Yoldas> => Object.fromEntries(j.party.flatMap((m) => {
  const once = sahip(m), y = yoldasSonucu(once as SavedCharacter, final).yoldaslar?.[0];
  return y && y !== once.yoldaslar[0] ? [[m.id, y]] : [];
}));

/** Düşman listesinden savaşçılar (Görev DUSMAN-KAGIT-1: `kagit:<kimlik>` karakter kâğıdından; kayıt yoksa atlanır). `ozel`: kendi adı ve jetonuyla gelen canavar (Mahşer kadrosunun hayvanı). */
export function durakDusmanlari(list: Record<string, number>, ozel: Record<string, { monster: Monster; name: string }> = {}): Combatant[] {
  const foes: Combatant[] = [];
  for (const [id, n] of Object.entries(list)) {
    if (isKagitKey(id)) {
      const k = kagitSheet(id);
      for (let i = 1; k && i <= n; i++) foes.push(sheetFoeCombatant(k, { id: `${id.slice(KAGIT_PREFIX.length)}-${i}`, name: n > 1 ? `${k.name} ${i}` : k.name }));
      continue;
    }
    if (n <= 0) continue;
    const { monster, name } = ozel[id] ?? { monster: getMonster(id), name: getMonster(id).name };
    for (let i = 1; i <= n; i++) foes.push(combatantFromMonster(monster, { id: `${id}-${i}`, name: n > 1 ? `${name} ${i}` : name }));
  }
  return foes;
}

/** Yalnız yüzen (karada en çok 10 ft sürünen) yaratık: suya yerleşir. */
export function yalnizYuzer(id: string): boolean {
  if (id.startsWith('kagit:')) return false;
  const m = getMonster(id);
  return !m.fly && m.speed <= 10 && (m.swim ?? swimSpeedAt(id) ?? 0) > m.speed;
}

/** Savaşçılardan suya yerleşecekler (`createMapBattle` `suda`). */
export const suCanlilari = (foes: readonly Combatant[]): Set<string> => new Set(foes.filter((c) => c.monsterId && yalnizYuzer(c.monsterId)).map((c) => c.id));

/** Biten savaştan üyelerin yeni durumu (normal savaştakiyle aynı hesap). */
export function uyeDurumlari(j: JourneyState, final: BattleState): Record<string, CharacterStatus> {
  const statuses: Record<string, CharacterStatus> = {};
  for (const c of applyBattleResult(j.party as unknown as SavedCharacter[], final)) if (c.status) statuses[c.id] = c.status;
  return statuses;
}
