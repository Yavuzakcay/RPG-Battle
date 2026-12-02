/**
 * MUHUR-YUVA-DOLU (yalnız görünüm): Koruyucu Ejderha Mührü (guardian-dragon-sigil) ikonu, açılmış taşlarla.
 * Boş ana ikonun üstüne her taşın türündeki yuva katmanı (saydam, aynı kare; `data/muhur-yuva.json` ← `node scripts/muhur-yuva.mjs`).
 * Taş türü `data/yuva-kurallari.json` `taslar[id].tur`dan: aynı türden başka bir Seviye 3 taşı da o yuvayı doldurur.
 * Tembel parça: `LazySigilIcon` (`src/ui/sigilLazy.ts`).
 */
import veri from '../../data/muhur-yuva.json';
import { stoneOf } from '../rules/sockets';

const BASE = import.meta.env.BASE_URL;
const kucuk = (f: string) => f.replace(/^esya\/(muhur\/)?/, (_m, alt: string | undefined) => `esya/${alt ?? ''}kucuk/`);

/** Açılan taş kimliklerinden dolu yuvaların katman dosyaları (yuva sırasıyla, her yuva bir kez). */
export function sigilLayers(taslar: readonly string[]): string[] {
  const turler = new Set(taslar.map((id) => stoneOf(id)?.tur ?? veri.yuvalar.find((y) => y.tas === id)?.tur).filter(Boolean));
  return veri.yuvalar.filter((y) => turler.has(y.tur)).map((y) => y.dosya);
}

export default function SigilIcon(props: { taslar?: readonly string[]; dolu?: boolean; size?: number; alt?: string; className?: string }) {
  const size = props.size ?? 96;
  const k = size <= 96;
  const yol = (f: string) => `${BASE}${k ? kucuk(f) : f}`;
  const katmanlar = props.dolu ? [] : sigilLayers(props.taslar ?? []);
  const img = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
  return (
    <span className={`sigil-icon ${props.className ?? ''}`} role="img" aria-label={props.alt ?? ''} data-dolu={katmanlar.length}
      style={{ position: 'relative', display: 'inline-block', width: size, height: size }}>
      <img src={yol(props.dolu ? veri.dolu : veri.bos)} alt="" draggable={false} style={img} />
      {katmanlar.map((f) => <img key={f} src={yol(f)} alt="" draggable={false} style={img} />)}
    </span>
  );
}
