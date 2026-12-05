/** ALT-SINIF-KAPI-4: Serüven karakter kartındaki kapı onay penceresi (kurgusal kapılar; sonra geri alınır). */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SubclassGate } from './SubclassGate';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import { KAPI_VERISI, type AltSinifKapisi } from '../journey/altSinifKapi';
import type { JourneyMember } from '../journey/types';

const KAPILAR: AltSinifKapisi[] = [
  { altSinif: 'champion', sinif: 'fighter', tur: 'esya', ad: { tr: 'Deneme Madalyası', en: 'Test Medal' }, nerede: 'col', aciklama: { tr: 'Kurgusal deneme.', en: 'Fictional test.' } },
  { altSinif: 'uydurma-alt', sinif: 'fighter', tur: 'esya', ad: { tr: 'Uydurma', en: 'Made up' }, nerede: 'col', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
];
let saved: AltSinifKapisi[] = [];
beforeEach(() => { saved = [...KAPI_VERISI.kapilar]; KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...KAPILAR); });
afterEach(() => { KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...saved); });

const member = (patch: Partial<JourneyMember['sheet']> = {}): JourneyMember => {
  const sheet = { ...blankCharacter('k4').sheet, name: 'Bor', classId: 'fighter', level: 3, baseScores: suggestedScores('fighter'), ...patch };
  return { id: 'p1', name: 'Bor', sheet, status: fullStatus(sheet) };
};
const html = (items: string[], m = member()) => renderToStaticMarkup(<SubclassGate state={{ items, flags: [] }} member={m} run={() => true} />);

describe('ALT-SINIF-KAPI-4: kapı penceresi', () => {
  it('kapı eşyası envanterdeyken pencere açık: anlatım, Kabul et / Şimdi değil', () => {
    const m = html(['kapi:champion']);
    expect(m).toContain('role="dialog"');
    expect(m).toContain('Deneme Madalyası');
    expect(m).toContain('Kabul et');
    expect(m).toContain('Şimdi değil');
    expect(m).toContain('Eşya bu geçişte harcanır.');
  });
  it('yüklenmemiş paket alt sınıfı, kapısı yazılmamış alt sınıf, alt sınıflı üye ve eşyasız üye: hiçbir şey çizilmez', () => {
    expect(html(['kapi:uydurma-alt'])).toBe('');
    expect(html(['kapi:battle-master'])).toBe('');
    expect(html(['kapi:champion'], member({ subclassId: 'champion' }))).toBe('');
    expect(html([])).toBe('');
  });
});
