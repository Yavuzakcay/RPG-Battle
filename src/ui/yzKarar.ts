/**
 * Görev YZ-ARKA-PLAN: yapay zekâ kararını arka plan işçisine sorar (`yzIsci.ts`): hesap sürerken ekran donmaz. İşçi yoksa (eski tarayıcı,
 * test), kurulamazsa, hata verirse ya da çok gecikirse karar eskisi gibi burada hesaplanır; komut iki yolda da aynıdır.
 * Aynı durumun kararı bir kez hesaplanır: `onKarar` sıra düşmana geçince ilk kararı önceden ister (önceki turun zar animasyonu sürerken).
 * Karar durumun kendisine bağlıdır: durum değişirse (ör. sırası gelen düşman oyundan çıktı) eski karar kullanılmaz, yenisi sorulur.
 */
import type { BattleState, Command } from '../battle';
import { trDescriptions } from '../data';
import { externalSubclasses } from '../rules/subclasses';
import data from '../../data/yapay-zeka.json';
import { kararVer, type KararIstegi } from './kararVer';
import type { IsciCevabi, IsciIstegi } from './yzIsci';
import { isit } from './yzIsitma';

/** İşçinin kullanılan yüzü (testte sahtesi verilir). */
export interface IsciUcu { postMessage(m: IsciIstegi): void; terminate(): void; onmessage: ((e: { data: IsciCevabi }) => void) | null; onerror: ((e: unknown) => void) | null; onmessageerror?: ((e: unknown) => void) | null }
export interface YzKararci {
  /** Kararı ister: işçi varsa söz, yoksa hemen komut. */
  karar(istek: KararIstegi): Command | Promise<Command>;
  /** Kararı önceden hesaplatır (işçi yoksa etkisiz: ekran donmasın). */
  onKarar(istek: KararIstegi): void;
  /** Karar kodunu ısıtır (`yzIsitma`): işçide, yoksa burada boş anlarda. Dönen işlev durdurur. */
  isit(state: BattleState): () => void;
  kapat(): void;
}

const kur = (): IsciUcu | null => {
  if (!data.arkaPlan.acik || typeof Worker === 'undefined') return null;
  try { return new Worker(new URL('./yzIsci.ts', import.meta.url), { type: 'module' }) as unknown as IsciUcu; } catch { return null; }
};

export function yzKararci(isciKur: () => IsciUcu | null = kur, enCokMs: number = data.arkaPlan.enCokMs): YzKararci {
  interface Bekleyen { istek: KararIstegi; ver: (c: Command) => void; zaman: ReturnType<typeof setTimeout> }
  const bekleyen = new Map<number, Bekleyen>();
  const verilen = new WeakMap<BattleState, Promise<Command>>();
  let no = 0;
  let isci = isciKur();
  let kapandi = false;
  /** Turun beklediği son durum (`karar`); yalnız önceden istenen ya da geçersiz kalan karar burada hesaplanmaz. */
  let istenen: BattleState | null = null;
  /** İşçiyi bırakır; turun beklediği karar burada hesaplanır. */
  const birak = () => {
    isci?.terminate();
    isci = null;
    if (kapandi) return;
    const kalan = [...bekleyen.values()];
    bekleyen.clear();
    for (const b of kalan) {
      clearTimeout(b.zaman);
      if (b.istek.state === istenen) b.ver(kararVer(b.istek)); else verilen.delete(b.istek.state);
    }
  };
  if (isci) {
    isci.onmessage = ({ data: m }) => {
      const b = bekleyen.get(m.no);
      if (!b) return;
      if (!m.cmd) { birak(); return; }
      bekleyen.delete(m.no);
      clearTimeout(b.zaman);
      b.ver(m.cmd);
    };
    isci.onerror = birak;
    isci.onmessageerror = birak;
    try { isci.postMessage({ tur: 'hazirla', altSiniflar: externalSubclasses(), notlar: trDescriptions.buyuSecenek }); } catch { birak(); }
  }
  const sor = (istek: KararIstegi): Promise<Command> => {
    const var_ = verilen.get(istek.state);
    if (var_) return var_;
    const soz = new Promise<Command>((ver) => {
      const n = ++no;
      bekleyen.set(n, { istek, ver, zaman: setTimeout(birak, enCokMs) });
      try { isci?.postMessage({ tur: 'karar', no: n, istek }); } catch { birak(); }
    });
    verilen.set(istek.state, soz);
    return soz;
  };
  return {
    karar: (istek) => { istenen = istek.state; return isci || verilen.has(istek.state) ? sor(istek) : kararVer(istek); },
    onKarar: (istek) => { if (isci) void sor(istek); },
    isit: (state) => {
      if (!isci) return isit(state);
      try { isci.postMessage({ tur: 'isit', state }); } catch { birak(); }
      return () => undefined;
    },
    kapat: () => { kapandi = true; for (const b of bekleyen.values()) clearTimeout(b.zaman); bekleyen.clear(); birak(); },
  };
}
