/**
 * Görev ALTSINIF-GOVDE-IKON (yalnız görünüm): alt sınıfın L6/L7 gövde ikonları yan yana (Dungeondex alt sınıf kartı).
 * Kendi çizimi olmayan alt sınıf sınıfın genel L6/L7'sini gösterir (ayrı etiket yok; GOVDE-IKON-GENEL); ikon yoksa hiçbir şey çizilmez.
 */
import { t } from '../i18n';
import { GOVDE_KADEMELERI, govdeIkonlari } from './govdeIkon';

const BASE = import.meta.env.BASE_URL;

export function GovdeIkonlari(props: { classId: string; subclassId: string }) {
  const ik = govdeIkonlari(props.classId, props.subclassId);
  if (!ik) return null;
  const L = t().dex.govde;
  return (
    <section className="dex-sec dex-govde" data-testid="dex-govde">
      <h3>{L.title}</h3>
      <div className="dex-govde-ikonlar">
        {GOVDE_KADEMELERI.map((k) => (
          <figure key={k} className="dex-govde-ikon">
            <img src={`${BASE}${ik[k]}`} alt={L.alt(k === 'l6' ? 6 : 7)} width={128} height={128} decoding="async" draggable={false} />
            <figcaption>{L.level(k === 'l6' ? 6 : 7)}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
