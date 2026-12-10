/**
 * ARENA-SEYIRCI (yalnız görünüm; kural ve kayıt sürümü değişmez): tribün seyircileri katmanı. Savaş parçasından ayrı, tembel
 * parça; yalnız `seyirci` alanı olan harita/varyantta yüklenir. Harita görseliyle efekt/hava/ızgara/jeton katmanları arasında
 * (jetonların ve ızgaranın altında), tıklama almaz. Konumlar yüzde: kamera ve ölçekten bağımsız.
 * Animasyon: en çok `ayar.enCokAnimasyonlu` seyirci CSS `steps()` ile atlas karelerinde döner (her biri kendi gecikmesiyle);
 * kalanı tek sabit kare. `animate` false (Efekt animasyonu kapalı, hareketi azalt, sekme gizli) iken hepsi sabit.
 */
import { useMemo } from 'react';
import veri from '../../../data/seyirci.json';
import { seyirci as seyirciEsleme } from '../../../data/sprite-esleme.json';
import { kirpmaEslemesi, seyirciPlani, type SeyirciAlani, type SeyirciAtlas, type SeyirciAyar } from './seyirciPlan';
import './seyirci.css';

export const SEYIRCI_AYAR = veri.ayar as unknown as SeyirciAyar;
export const SEYIRCI_ATLASLARI = ((seyirciEsleme as unknown as { atlaslar?: Record<string, SeyirciAtlas> }).atlaslar ?? {});
const TRIBUNLER = veri.tribunler as unknown as Record<string, SeyirciAlani>;

/** Harita/varyant `seyirci` alanı: anahtar (`data/seyirci.json` `tribunler`) ya da gömülü alan. */
export function seyirciAlani(s: string | SeyirciAlani | undefined): { alan: SeyirciAlani; anahtar: string } | null {
  if (!s) return null;
  if (typeof s === 'string') return TRIBUNLER[s] ? { alan: TRIBUNLER[s], anahtar: s } : null;
  return { alan: s, anahtar: s.gorsel ?? '' };
}

export default function SeyirciLayer(props: {
  seyirci: string | SeyirciAlani;
  /** Harita görselinin (dünyanın) genişlik / yükseklik oranı. */
  oran: number;
  animate: boolean;
  base: string;
  mirrored?: boolean;
  /** Testler: ayar/atlas ezmesi. */
  ayar?: SeyirciAyar;
  atlaslar?: Record<string, SeyirciAtlas>;
}) {
  const ayar = props.ayar ?? SEYIRCI_AYAR;
  const atlaslar = props.atlaslar ?? SEYIRCI_ATLASLARI;
  const bul = seyirciAlani(props.seyirci);
  const plan = useMemo(() => (bul ? seyirciPlani(bul.alan, ayar, atlaslar, bul.anahtar) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bul?.alan, bul?.anahtar, ayar, atlaslar]);
  if (!bul || !plan.length) return null;
  const es = kirpmaEslemesi(bul.alan.boyut, props.oran);
  const [x0, y0] = es(0, 0);
  const [x1, y1] = es(1, 1);
  const sx = x1 - x0, sy = y1 - y0;
  return (
    <div className="layer seyirci-layer" aria-hidden="true" data-testid="seyirci-layer"
      style={props.mirrored ? { transform: 'scaleX(-1)' } : undefined}>
      {plan.map((s, i) => {
        const a = atlaslar[s.atlas]!;
        const gen = s.boy * (a.kare[0] / a.kare[1]);
        const [fx, fy] = es(s.x - gen / 2 + s.kaydirPx, s.y - s.boy);
        const oynar = props.animate && s.animasyonlu;
        const kx = a.kolon > 1 ? (s.kare / (a.kolon - 1)) * 100 : 0;
        const ky = a.satir > 1 ? (s.satir / (a.satir - 1)) * 100 : 0;
        return (
          <div key={i} className={oynar ? 'seyirci oynar' : 'seyirci'} data-bakis={s.bakis} data-yon={s.yon}
            style={{
              left: `${fx * 100}%`, top: `${fy * 100}%`, width: `${gen * sx * 100}%`, height: `${s.boy * sy * 100}%`,
              backgroundImage: `url(${props.base}${a.dosya})`, backgroundSize: `${a.kolon * 100}% ${a.satir * 100}%`,
              backgroundPosition: `${kx}% ${ky}%`,
              ...(s.ayna ? { transform: 'scaleX(-1)' } : {}),
              ...(oynar ? {
                animationDuration: `${ayar.kareMs * a.kolon}ms`, animationDelay: `-${s.gecikmeMs}ms`,
                animationTimingFunction: `steps(${a.kolon}, jump-end)`,
                ['--seyirci-son' as string]: `${a.kolon > 1 ? (a.kolon / (a.kolon - 1)) * 100 : 0}%`,
              } : {}),
            }} />
        );
      })}
    </div>
  );
}
