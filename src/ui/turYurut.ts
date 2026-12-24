/**
 * Görev YZ-ARKA-PLAN: karar isteyen turu zar defteri üstünden yürütür (saf; React yok). Tur bir üreteçtir: karar gerekince isteği verir.
 * Hemen verilen kararla sürer; söz gelirse `bekle` onu çözüp devam ettirir. Bitince ya da elle zar/tepki gerekince `bitti` çağrılır;
 * istekten sonra aynı `kararlar` ve genişleyen defterle baştan yürütülür: verilmiş kararlar yeniden sorulmaz, zarlar aynıdır.
 */
import type { Rng } from '../rules/dice';
import { recordingRng, runStep, type DiceBook, type DiceOptions, type StepRun } from '../rules/manualDice';

export interface TurIsi<I, T, K> {
  tur: (rng: Rng) => Generator<I, T, K>;
  /** Turda şimdiye dek verilen kararlar (yürütülürken eklenir). */
  kararlar: K[];
  karar: (istek: I) => K | Promise<K>;
  bekle: (soz: Promise<K>, devam: (k: K) => void) => void;
  bitti: (r: StepRun<T>) => void;
}

export function turYurut<I, T, K>(is: TurIsi<I, T, K>, book: DiceBook, opts: DiceOptions): void {
  const akis = is.tur(recordingRng(book, opts));
  let sira = 0;
  const yuru = (ilk: { k: K } | null): void => {
    let gir = ilk;
    for (;;) {
      const giris = gir;
      // `runStep` yalnız zar/tepki isteğini yakalar: üreteç defterin kendi Rng'siyle yürür.
      const r = runStep(() => (giris ? akis.next(giris.k) : akis.next()), book, opts);
      if (!r.ok) { is.bitti(r); return; }
      if (r.value.done) { is.bitti({ ok: true, value: r.value.value, groups: [] }); return; }
      const ver = (k: K): { k: K } => { is.kararlar.push(k); sira++; return { k }; };
      if (sira < is.kararlar.length) { gir = { k: is.kararlar[sira++] as K }; continue; }
      const k = is.karar(r.value.value);
      if (k instanceof Promise) { is.bekle(k, (v) => yuru(ver(v))); return; }
      gir = ver(k);
    }
  };
  yuru(null);
}
