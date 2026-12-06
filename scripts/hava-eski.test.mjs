// HAVA-ESKI-DUZELT: scripts/hava-eski.mjs iki kez art arda çalışınca çıktı değişmez (geçici kopyada; kalıcı veriye dokunulmaz).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hava-eski-'));
  fs.mkdirSync(path.join(dir, 'scripts'));
  fs.mkdirSync(path.join(dir, 'data'));
  fs.mkdirSync(path.join(dir, 'harita', 'bataklik'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'scripts/hava-eski.mjs'), path.join(dir, 'scripts/hava-eski.mjs'));
  for (const f of ['hava.json', 'hava-eski.json']) fs.copyFileSync(path.join(ROOT, 'data', f), path.join(dir, 'data', f));
  // Haritayı, üreticisi yeniden çalışmış gibi taşınmış hava efektleri ve kuralları geri konmuş hâlde yaz.
  const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hava-eski.json'), 'utf8'));
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'harita/bataklik/batak-adalar.json'), 'utf8'));
  for (const v of map.variants) {
    const key = `${map.id}/${v.id}`;
    for (const { sira, efekt } of old.efektler[key] ?? []) (v.effects ??= []).splice(sira, 0, efekt);
    for (const { sira, kural } of old.kurallar[key] ?? []) (v.rules ??= []).splice(sira, 0, kural);
  }
  fs.writeFileSync(path.join(dir, 'harita/bataklik/batak-adalar.json'), JSON.stringify(map, null, 1));
  return dir;
}
const run = (dir) => execFileSync(process.execPath, [path.join(dir, 'scripts/hava-eski.mjs')], { encoding: 'utf8' });
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');

describe('hava-eski betiği', () => {
  it('iki kez çalışınca hava-eski.json ve harita değişmez, yinelenen girdi yok', () => {
    const dir = sandbox();
    try {
      run(dir);
      const first = read(dir, 'data/hava-eski.json');
      const firstMap = read(dir, 'harita/bataklik/batak-adalar.json');
      expect(first).toBe(read(dir, 'data/hava-eski.json'));
      run(dir);
      expect(read(dir, 'data/hava-eski.json')).toBe(first);
      expect(read(dir, 'harita/bataklik/batak-adalar.json')).toBe(firstMap);
      // Geri konan girdiler ilk çalıştırmada da ikinci kez eklenmedi: kalıcı dosyayla aynı.
      expect(first).toBe(fs.readFileSync(path.join(ROOT, 'data/hava-eski.json'), 'utf8'));
      const out = JSON.parse(first);
      for (const group of [out.kurallar, out.efektler]) for (const list of Object.values(group)) {
        const keys = list.map((e) => JSON.stringify(e.kural ?? e.efekt));
        expect(new Set(keys).size).toBe(keys.length);
      }
      // Hava girdileri haritadan çıkarıldı.
      const map = JSON.parse(firstMap);
      expect(map.variants.some((v) => (v.effects ?? []).some((e) => ['rain', 'fog', 'snow'].includes(e.type)))).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
