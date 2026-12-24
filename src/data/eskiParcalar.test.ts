import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { basvurular, kayitOku, tasinacaklar, tipUygun } from '../../scripts/lib/eski-parcalar.mjs';

const SAAT = 3_600_000;
describe('SAGLAMLIK: eski parçalar', () => {
  it('canlı yayının parçaları taşınır, 24 saatten önce düşenler bırakılır, yenide olan taşınmaz', () => {
    const canli = { guncel: ['assets/a-11111111.js', 'assets/ortak-22222222.js'], eski: { 'assets/b-33333333.js': 100 * SAAT - 23 * SAAT, 'assets/c-44444444.js': 100 * SAAT - 25 * SAAT } };
    const g = { canli, yeni: ['assets/ortak-22222222.js'], simdi: 100 * SAAT, saat: 24 };
    expect(tasinacaklar({ ...g, yer: 99 })).toEqual({ al: [['assets/a-11111111.js', 100 * SAAT], ['assets/b-33333333.js', 77 * SAAT]], sigmayan: 0 });
    expect(tasinacaklar({ ...g, yer: 1 })).toEqual({ al: [['assets/a-11111111.js', 100 * SAAT]], sigmayan: 1 });
    expect(tasinacaklar({ ...g, yer: -5 }).al).toEqual([]);
  });

  it('kayıt yerine gelen HTML kayıt sayılmaz, klasör dışına yazan ad süzülür', () => {
    expect(kayitOku('<!doctype html>')).toBeNull();
    expect(kayitOku(JSON.stringify({ zaman: 1, guncel: ['assets/a-11111111.js', '../x-11111111.js', 'index.html'], eski: { 'assets/../y-11111111.js': 1 } }))).toEqual({ zaman: 1, guncel: ['assets/a-11111111.js'], eski: {} });
    expect(tipUygun('assets/a-11111111.js', 'text/html; charset=utf-8')).toBe(false);
    expect(tipUygun('assets/a-11111111.js', 'application/javascript')).toBe(true);
  });

  it('başvurular: html, preload listesi, göreli import, css url', () => {
    expect(basvurular('<script src="/assets/index-abcdefgh.js">["assets/M-ABCDEFG1.js","assets/M-ABCDEFG1.css"] import("./K-12345678.js") url(/assets/su-kat-isG3grbg.png)').sort())
      .toEqual(['assets/K-12345678.js', 'assets/M-ABCDEFG1.css', 'assets/M-ABCDEFG1.js', 'assets/index-abcdefgh.js', 'assets/su-kat-isG3grbg.png']);
  });
});

describe('SAGLAMLIK: eski parçalar betiği (yerel site)', () => {
  const kok = fs.mkdtempSync(path.join(os.tmpdir(), 'eski-parca-'));
  const yaz = (k: string, d: Record<string, string>) => { for (const [a, m] of Object.entries(d)) { const f = path.join(kok, k, a); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, m); } };
  let canli = 'v1', site = '';
  const s = http.createServer((q, r) => {
    const f = path.join(kok, canli, q.url === '/' ? 'index.html' : q.url!);
    const var_ = fs.existsSync(f);
    r.setHeader('content-type', !var_ || f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/json');
    r.end(fs.readFileSync(var_ ? f : path.join(kok, canli, 'index.html')));
  });
  beforeAll(async () => { await new Promise<void>((ok) => { s.listen(0, '127.0.0.1', ok); }); site = `http://127.0.0.1:${(s.address() as AddressInfo).port}`; });
  afterAll(() => { s.close(); fs.rmSync(kok, { recursive: true }); });
  const calistir = (dist: string, ...ek: string[]) => new Promise<string>((ok, hata) => { execFile(process.execPath, ['scripts/eski-parcalar.mjs', '--site', site, '--dist', path.join(kok, dist), ...ek], (e, out) => (e ? hata(e) : ok(out))); });
  const parcalar = (k: string) => fs.readdirSync(path.join(kok, k, 'assets')).sort();

  it('kayıtsız yayından tarar, sonra kayıttan sürer; dosya sınırını geçmez', async () => {
    yaz('v1', { 'index.html': '<script src="/assets/ana-11111111.js">', 'assets/ana-11111111.js': 'import("./ek-11111111.js")', 'assets/ek-11111111.js': '1' });
    yaz('v2', { 'index.html': '<script src="/assets/ana-22222222.js">', 'assets/ana-22222222.js': '2' });
    yaz('v3', { 'index.html': '<script src="/assets/ana-33333333.js">', 'assets/ana-33333333.js': '3' });
    yaz('v4', { 'index.html': '', 'assets/ana-44444444.js': '4' });
    expect(await calistir('v2')).toMatch(/sayfadan\): 2 taşındı, 0 inmedi/);
    expect(parcalar('v2')).toEqual(['ana-11111111.js', 'ana-22222222.js', 'ek-11111111.js']);
    canli = 'v2';
    expect(await calistir('v3')).toMatch(/kayıttan\): 3 taşındı/);
    expect(fs.readFileSync(path.join(kok, 'v3/assets/ek-11111111.js'), 'utf8')).toBe('1');
    canli = 'v3';
    expect(await calistir('v4', '--en-cok', '4')).toMatch(/1 taşındı, 0 inmedi, 3 sığmadı · toplam 4 dosya/);
    expect(parcalar('v4')).toEqual(['ana-33333333.js', 'ana-44444444.js']);
  });
});
