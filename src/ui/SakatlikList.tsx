/**
 * Görev SAKATLIK-S2: kalıcı sakatlık listesi (ad, kademe, etki, nasıl iyileşir). Karakter kâğıdında tembel parça (`React.lazy`),
 * Serüven tapınağında doğrudan; tam arayüz cilası S4. Metinler `t().sakatlik`, tablo `data/sakatlik.json` (`sakatlikBilgi`).
 */
import type { ReactNode } from 'react';
import { sakatlikBilgi, sakatlikYalnizTapinak, type SakatlikKaydi } from '../battle/sakatlik';
import { getLang, t } from '../i18n';
import { SakatlikGlyph } from './sakatlikGlyph';

/** SRD büyü kimliğinden görünen ad (adlar İngilizce kalır; SD4). */
const spellName = (id: string): string => id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

/**
 * Tek sakatlığın satır metni ve iyileşme yolu. `compact` (ARAYUZ-SADE-4, karakter kartı): kademe adı sakatlığın adıyla aynıysa
 * bir kez ("Körlük (Blinded)"), yalnız tapınakta iyileşende iyileşme satırı yok ("Tapınakta" etiketi yeter).
 */
export function sakatlikLines(r: Pick<SakatlikKaydi, 'id' | 'kademe'>, compact = false): { row: string; heal: string; ad: string } {
  const S = t().sakatlik;
  const b = sakatlikBilgi(r, getLang() === 'en' ? 'en' : 'tr');
  const row = compact && b.kademeAd === b.ad ? `${b.ad}${b.etki ? ` (${b.etki})` : ''}` : S.row(b.ad, b.kademeAd, b.etki);
  const heal = compact && sakatlikYalnizTapinak(r.id) ? '' : S.heal([...b.buyu.map(spellName), S.temple].join(S.or));
  return { row, heal, ad: b.ad };
}

/**
 * Görev SAKATLIK-S3-B: `actions` satır başına eylem düğmeleri (Serüven kampı: kim, hangi yolla); yalnız tapınakta iyileşen
 * sakatlıkta düğme yerine "Tapınakta" etiketi. Karakter listesinde `actions` verilmez (K3: orada kamp tedavisi yok).
 */
export default function SakatlikList({ list, actions, compact }: { list: readonly SakatlikKaydi[]; actions?: (r: SakatlikKaydi) => ReactNode;
  /** ARAYUZ-SADE-4: karakter kartı: başlıkta sayı ve adlar, ayrıntı katta, tekrarsız satırlar. */ compact?: boolean }) {
  if (!list.length) return null;
  const S = t().sakatlik;
  if (compact) {
    return (
      <details className="sakatlik-list sakatlik-fold">
        <summary>{list.map((r) => <SakatlikGlyph key={r.id} id={r.id} size={16} />)} <small><strong>{S.listSummary(list.length, list.map((r) => sakatlikLines(r, true).ad).join(', '))}</strong></small></summary>
        <ul>
          {list.map((r) => {
            const l = sakatlikLines(r, true);
            return <li key={r.id} data-sakatlik={r.id}><SakatlikGlyph id={r.id} /> <small>{l.row}</small>{l.heal ? <> <small className="mute">{l.heal}</small></> : null}
              {sakatlikYalnizTapinak(r.id) ? <> <small className="tag" title={S.templeOnlyWhy}>{S.templeOnly}</small></> : null}</li>;
          })}
        </ul>
      </details>
    );
  }
  return (
    <div className="sakatlik-list">
      <small><strong>{S.title}</strong></small>
      <ul>
        {list.map((r) => {
          const l = sakatlikLines(r);
          const temple = sakatlikYalnizTapinak(r.id);
          return <li key={r.id} data-sakatlik={r.id}><SakatlikGlyph id={r.id} /> <small>{l.row}</small> <small className="mute">{l.heal}</small>
            {temple ? <> <small className="tag" title={S.templeOnlyWhy}>{S.templeOnly}</small></> : actions ? <> {actions(r)}</> : null}</li>;
        })}
      </ul>
    </div>
  );
}
