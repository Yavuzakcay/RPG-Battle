// Görev YAKINDA-SIFIR: imza ve Karadul alt sınıf özellikleri oluşturucuda "yakında" görünmez (motor onları
// `use_feature` kind 'imza' / pasif / Karadul kancalarıyla çalıştırır; kartta tür ve durum veriden).
import { describe, expect, it } from 'vitest';
import { classData } from './index';
import { gainedFeatures } from '../rules/classFeatures';

describe('imza alt sınıf mekaniği', () => {
  const ev = classData.subclasses.filter((s) => s.ev);
  it('imza + Karadul kayıtları yüklü', () => {
    expect(ev.length).toBeGreaterThanOrEqual(13);
  });
  it('20. seviyede hiçbir özellik mekaniksiz ya da eksik değil', () => {
    const bos: string[] = [];
    for (const s of ev) for (const f of gainedFeatures(s.class, 20, s.id)) {
      if (!f.mechanic || f.mechanic.status === 'missing') bos.push(`${s.id}/${f.key}`);
    }
    expect(bos).toEqual([]);
  });
});
