/**
 * Görev YZ-ARKA-PLAN: yapay zekâ kararını hesaplayan arka plan işçisi (Web Worker). Ana sayfa savaş durumunun kopyasını yollar, işçi
 * aynı motorla (`battle/ai.ts`) komutu seçip döndürür. Karar zar kullanmaz ve yalnız duruma bakar: ana sayfada hesaplananla aynıdır.
 * Veri ana sayfadakiyle aynı sırada yüklenir; dış paketlerin doğrulanmış alt sınıfları ana sayfadan gelir (`hazirla`). DOM ve kayıt yok.
 */
import type { BattleState, Command } from '../battle';
import { applyPackSubclasses } from '../content/paket';
import { loadClassData, loadMonsters, trDescriptions, type SubclassDef } from '../data';
import { yzIsitma } from '../battle/ai';
import { kararVer, type KararIstegi } from './kararVer';

export type IsciIstegi = { tur: 'hazirla'; altSiniflar: SubclassDef[]; /** Motorun olaya yazdığı büyü seçeneği notları (açıklama dosyası indirilmez). */ notlar: Record<string, string> } | { tur: 'isit'; state: BattleState } | { tur: 'karar'; no: number; istek: KararIstegi };
export interface IsciCevabi { no: number; cmd?: Command; hata?: string }

const kapi = self as unknown as { onmessage: ((e: { data: IsciIstegi }) => void) | null; postMessage: (m: IsciCevabi) => void };
let hazir: Promise<void> = Promise.resolve();
/** Isıtma gerçek karar gelince bırakılır (o karar zaten ısıtır). */
let isitma: Generator<unknown> | null = null;

const isit = () => {
  if (!isitma) return;
  try { if (isitma.next().done) isitma = null; } catch { isitma = null; }
  if (isitma) setTimeout(isit, 0);
};

kapi.onmessage = ({ data: m }) => {
  if (m.tur === 'hazirla') { hazir = Promise.all([loadMonsters(), loadClassData({ aciklamalar: false })]).then(() => { applyPackSubclasses(m.altSiniflar); Object.assign(trDescriptions.buyuSecenek, m.notlar); }); return; }
  if (m.tur === 'isit') { void hazir.then(() => { isitma = yzIsitma(m.state); isit(); }, () => undefined); return; }
  hazir.then(() => { isitma = null; kapi.postMessage({ no: m.no, cmd: kararVer(m.istek) }); })
    .catch((e: unknown) => kapi.postMessage({ no: m.no, hata: e instanceof Error ? e.message : String(e) }));
};
