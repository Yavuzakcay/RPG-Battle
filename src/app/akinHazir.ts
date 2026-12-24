/** Görev AKIN: karakteri olmayana hazır parti (`data/akin.json` `hazirParti`): oluşturucunun önerileriyle kurulur, kayda yazılmaz. */
import data from '../../data/akin.json';
import { newCharacter, savableCharacter, suggestedScores, withSkills, type SavedCharacter } from '../rules/builder';
import { withSuggestions } from '../screens/builderDefaults';

export const HAZIR_SEVIYELER: readonly number[] = data.hazirParti.seviyeler;
export const HAZIR_VARSAYILAN: number = data.hazirParti.varsayilan;

export function hazirParti(level: number): SavedCharacter[] {
  const adlar: string[] = [];
  return data.hazirParti.uyeler.map((u, i) => {
    const c = newCharacter(`hazir-${i + 1}`);
    const r = withSuggestions({ ...c, sheet: { ...c.sheet, classId: u.sinif, raceId: u.tur, gender: u.cinsiyet as 'erkek' | 'kadin', level, baseScores: suggestedScores(u.sinif), backgroundBonuses: {} } }, adlar);
    adlar.push(r.sheet.name);
    return savableCharacter(withSkills(r));
  });
}
