/**
 * Görev SAKATLIK-S2: kalıcı sakatlık listesi (ad, kademe, etki, nasıl iyileşir). Karakter kâğıdında tembel parça (`React.lazy`),
 * Serüven tapınağında doğrudan; tam arayüz cilası S4. Metinler `t().sakatlik`, tablo `data/sakatlik.json` (`sakatlikBilgi`).
 */
import { sakatlikBilgi, type SakatlikKaydi } from '../battle/sakatlik';
import { getLang, t } from '../i18n';

/** SRD büyü kimliğinden görünen ad (adlar İngilizce kalır; SD4). */
const spellName = (id: string): string => id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

/** Tek sakatlığın satır metni ve iyileşme yolu. */
export function sakatlikLines(r: Pick<SakatlikKaydi, 'id' | 'kademe'>): { row: string; heal: string } {
  const S = t().sakatlik;
  const b = sakatlikBilgi(r, getLang() === 'en' ? 'en' : 'tr');
  return { row: S.row(b.ad, b.kademeAd, b.etki), heal: S.heal([...b.buyu.map(spellName), S.temple].join(S.or)) };
}

export default function SakatlikList({ list }: { list: readonly SakatlikKaydi[] }) {
  if (!list.length) return null;
  const S = t().sakatlik;
  return (
    <div className="sakatlik-list">
      <small><strong>{S.title}</strong></small>
      <ul>
        {list.map((r) => {
          const l = sakatlikLines(r);
          return <li key={r.id}><small>{l.row}</small> <small className="mute">{l.heal}</small></li>;
        })}
      </ul>
    </div>
  );
}
