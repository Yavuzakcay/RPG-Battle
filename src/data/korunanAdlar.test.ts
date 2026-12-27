/**
 * Görev EJDER-ADLARI eki: depoda korunan yaratık/ırk adı kalmaz (kod, veri, belge, betik ve dosya adları). Muaf olan yalnız eski
 * kimlik eşlemesi ve bu yasak listesi. Yakalanırsa: ad değişir; eski kayıtta durabilecek bir kimlikse eşlemeye satır eklenir.
 */
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';

const YASAK = ['beholder', 'illithid', 'flumph', 'hobbit', 'balrog'];
const MUAF = new Set(['data/eski-kimlik.json', 'src/data/korunanAdlar.test.ts']);
const KOK = new URL('../../', import.meta.url);
const git = (...a: string[]): string[] => {
  try { return execFileSync('git', a, { cwd: KOK, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean); } catch (e) {
    if ((e as { status?: number }).status === 1) return []; // git grep: eşleşme yok
    throw e;
  }
};

describe('korunan adlar', () => {
  it('hiçbir metin dosyasında geçmez', () => {
    const bulunan = git('grep', '--untracked', '-zIliE', YASAK.join('|'));
    expect(bulunan).toContain('data/eski-kimlik.json'); // tarama gerçekten çalışıyor
    expect(bulunan.filter((f) => !MUAF.has(f))).toEqual([]);
  });
  it('hiçbir dosya adında geçmez', () => {
    const dosyalar = git('ls-files', '-z', '--cached', '--others', '--exclude-standard');
    expect(dosyalar.length).toBeGreaterThan(1000);
    expect(dosyalar.filter((f) => YASAK.some((y) => f.toLowerCase().includes(y)))).toEqual([]);
  });
});
