// Görev V2-HARITA-MEKANIK Aşama 2: onaylı v2 ızgaralarını oynanır haritaya derler. Çalıştırma:
//   npm run v2-derle                        # bütün `durum: "onayli"` ızgaralar
//   npm run v2-derle -- dag-kopru           # yalnız o harita (onaylı değilse --kuru ister)
//   npm run v2-derle -- dag-kopru --kuru    # rapor: zemin, dar kenar, geçit genişliği, taşınan koordinat; yazmaz
//   npm run v2-derle -- dag-kopru --gorsel  # + v2 görselini kırpıp public/maps/<bolge>/<ad>-v2.webp yazar (ham: assets-ham/harita-v2)
// Yazılan: harita/<bolge>/izgara/<kimlik>.harita.json (elle düzenlenmez; src/map/izgara/derle.test.ts yeniden derleyip karşılaştırır).
import fs from 'node:fs';
import path from 'node:path';
import { RAW_MAPS, validateMap, type RawMap } from '../src/map/maps';
import { IZGARALAR } from '../src/map/izgara/veri';
import { izgaraHatalari, izgaraModeli, type IzgaraModeli } from '../src/map/izgara';
import { derleHarita, derleYeni, haritaJson } from '../src/map/izgara/derle';
import { hariciOf } from '../src/map/izgara/harici';
import { gecitRaporu } from '../src/map/izgara/gecit';
import { isStandable, terrainOf } from '../src/map/terrain';
import { gorselYaz } from './lib/v2-gorsel';

const ROOT = path.join(import.meta.dirname ?? '.', '..');
const args = process.argv.slice(2);
const kuru = args.includes('--kuru'), gorsel = args.includes('--gorsel');
const want = args.filter((a) => !a.startsWith('--'));
// Görev EJDER-MEZARI: v1'i olmayan yeni harita (`v1: null` + `harita` bloğu) de derlenir (`derleYeni`).
const yeni = (v: (typeof IZGARALAR)[number]): boolean => v.v1 === null && !!v.harita;
const secili = IZGARALAR.filter((v) => ((v.v1 && v.id === v.v1) || yeni(v)) && (want.length ? want.includes(v.id) : v.durum === 'onayli'));
for (const w of want) if (!secili.some((v) => v.id === w)) throw new Error(`"${w}" ızgarası yok (ya da v1 karşılığı başka kimlikte)`);
const modeller = new Map<string, IzgaraModeli>();
const modelOf = (id: string): IzgaraModeli | null => {
  const v = IZGARALAR.find((x) => x.id === id);
  if (!v) return null;
  let m = modeller.get(id);
  if (!m) { m = izgaraModeli(v); modeller.set(id, m); }
  return m;
};
let hata = false;
for (const v of secili) {
  const e = izgaraHatalari(v);
  if (e.length) { console.error(e.join('\n')); hata = true; continue; }
  const model = modelOf(v.id)!;
  const { harita, sorunlar, notlar } = yeni(v) ? derleYeni(model) : derleHarita(model, RAW_MAPS.find((m) => m.id === v.v1) as RawMap, (id) => {
    const r = RAW_MAPS.find((m) => m.id === id), iz = IZGARALAR.find((x) => x.id === id);
    return r ? { raw: r, model: iz?.durum === 'onayli' ? modelOf(id) : null } : null;
  }, hariciOf(v.id));
  // Yeni haritada "v1" boyutu yok: kaynak boyutu ızgaranınki, varyant listesi `harita` bloğununki (görsel yazımı
  // `-v2` ekini kendi koyar; derlenmiş ad verilince `-v2-v2.webp` çıkıyordu).
  const raw = yeni(v) ? { ...harita, variants: v.harita!.variants } as unknown as RawMap : RAW_MAPS.find((m) => m.id === v.v1) as RawMap;
  sorunlar.push(...validateMap(harita));
  const g = gecitRaporu(harita);
  sorunlar.push(...g.sorunlar);
  console.log(`${v.id} (${v.durum}): ${raw.size.cols}×${raw.size.rows} → ${harita.size.cols}×${harita.size.rows}; dar kenar ${Object.keys(harita.kenar?.pay ?? {}).length} (açılan ${model.hepsi().filter((b) => b.acilan).length}); Medium ulaşır %${g.medium}, tek altıgenli %${g.tek}; Large %${g.large}`);
  for (const n of notlar) console.log(`  not: ${n}`);
  if (want.length && kuru) {
    const ky = harita.kenar?.pay ?? {};
    console.log(harita.tiles.map((s, r) => `  ${String(r + 1).padStart(2)} ${s}   ${[...s].map((ch, c) => (ky[`${c},${r}`] !== undefined ? (ky[`${c},${r}`]! >= 75 ? '1' : ky[`${c},${r}`]! >= 50 ? '2' : '3') : ch === 'u' || ch === '#' ? ' ' : g.ulasilan.has(`${c},${r}`) ? '.' : isStandable(terrainOf(ch)) || ch === 'O' ? '?' : ' ')).join('')}`).join('\n'));
  }
  if (sorunlar.length) { console.error(sorunlar.map((s) => `  SORUN ${s}`).join('\n')); hata = true; }
  if (kuru) continue;
  if (v.durum !== 'onayli') { console.error('  yazılmadı: ızgara onaylı değil'); hata = true; continue; }
  if (sorunlar.length) continue;
  if (gorsel) await gorselYaz(ROOT, v, harita, raw);
  const out = path.join(ROOT, 'harita', v.bolge, 'izgara', `${v.id}.harita.json`);
  fs.writeFileSync(out, haritaJson(harita));
  console.log(`  yazıldı: ${path.relative(ROOT, out)}`);
}
if (hata) process.exit(1);
