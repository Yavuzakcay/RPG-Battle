/** Görev UNUTULANLAR-1 PR 3: 19. seviye Epic Boon önerisi ve oluşturucunun "seçilmedi" sorunu. */
import { describe, expect, it } from 'vitest';
import { classes } from '../data';
import veri from '../../data/onerilen-baslangic.json';
import { advSlotKey, featById, fitAdvancements } from '../rules/advancement';
import { characterIssues, newCharacter, suggestedScores, withSkills } from '../rules/builder';
import { finalScores } from '../rules/stats';
import { applyReco, clearReco, emptyBoonIssues, withSuggestions } from './builderDefaults';

const kur = (classId: string, level: number) => {
  const c = newCharacter('x');
  return withSuggestions({ ...c, sheet: { ...c.sheet, classId, level, baseScores: suggestedScores(classId), backgroundBonuses: {} } });
};
const boon = (c: ReturnType<typeof kur>) => (c.sheet.advancements ?? []).filter((a) => featById(a.featId)?.category === 'Epic Boon');

describe('Epic Boon önerisi', () => {
  it('her sınıfta 19 ve 20. seviyede bir boon ve +1; sorun yok; 18\'de yok', () => {
    for (const k of classes) {
      for (const lv of [19, 20]) {
        const c = kur(k.id, lv), b = boon(c);
        expect(b.map((a) => a.level), k.id).toEqual([19]);
        expect(Object.values(b[0]!.abilities ?? {}), k.id).toEqual([1]);
        expect(emptyBoonIssues(c.sheet), k.id).toEqual([]);
        expect(characterIssues(withSkills(c)).map((x) => x.text), k.id).toEqual([]);
        const once = finalScores({ ...c.sheet, advancements: c.sheet.advancements!.filter((a) => a !== b[0]) });
        const ab = Object.keys(b[0]!.abilities!)[0] as keyof typeof once;
        expect(finalScores(c.sheet)[ab], k.id).toBeGreaterThan(once[ab]);
      }
      expect(boon(kur(k.id, 18)), k.id).toEqual([]);
    }
  });
  it('boş boon yuvası sorun listesinde, yuvasıyla; temizle ve öner düğmeleri boon\'u da kapsar', () => {
    const c = kur('fighter', 20), bos = clearReco(c, 'asi');
    expect(boon(bos)).toEqual([]);
    const slot = fitAdvancements(bos.sheet).slots.find((x) => x.kind === 'epic')!;
    expect(emptyBoonIssues(bos.sheet)).toEqual([{ step: 'progress', slot: advSlotKey(bos.sheet, slot), text: '19. seviye Epic Boon seçilmedi.' }]);
    expect(boon(applyReco(bos, 'asi'))).toHaveLength(1);
    // Kayıtlı karakter listede ve savaşta engellenmez.
    expect(characterIssues(withSkills(bos)).map((x) => x.text)).toEqual([]);
  });
  it('veri: her sınıfın sırası var, kimlikler Epic Boon', () => {
    const { _aciklama, ...d } = veri.destansi;
    expect(Object.keys(d).sort()).toEqual(['genel', ...classes.map((k) => k.id)].sort());
    for (const id of Object.values(d).flat()) expect(featById(id)?.category, id).toBe('Epic Boon');
  });
});
