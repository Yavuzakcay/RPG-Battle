/**
 * ALT-SINIF-KAPI-4: Serüven karakter kartında alt sınıf kapısı. Alt sınıfsız üye kapısına ulaşınca (eşya envanterde ya da
 * mentor bayrağı; `openSubclassGates`) onay penceresi açılır: kısa anlatım, "Kabul et" (komut `subclass_gate`) / "Şimdi değil"
 * (pencere kapanır, kartta düğme kalır). Tanımı yüklenmemiş paket alt sınıfı ve kapısı yazılmamış alt sınıf için hiçbir şey
 * çizilmez (`openSubclassGates` onları vermez).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { createPortal } from 'react-dom';
import { getLang, t } from '../i18n';
import { kapiOf } from '../journey/altSinifKapi';
import { yuvadaki } from '../journey/altSinifYuva';
import { openSubclassGates, type SeruvenCommand, type SeruvenState } from '../journey/seruven';
import type { JourneyMember } from '../journey/types';
import { findSubclass, notWorkingCount, packExperimental, subclassPlainName } from '../rules/subclasses';

export function SubclassGate(props: { state: Pick<SeruvenState, 'items' | 'flags' | 'altSinifYuva'>; member: JourneyMember; run: (c: SeruvenCommand) => boolean }) {
  const { state, member } = props;
  const gates = openSubclassGates(state, member);
  // Pencere kapıya ilk ulaşıldığında kendiliğinden açık; "Şimdi değil" bu oturumda kapatır (kartta düğme kalır).
  const [closed, setClosed] = useState<string | null>(null);
  // Pencere parti çubuğunun yığın bağlamından çıkıp `document.body`'ye (haritanın üstüne) taşınır; sunucu çiziminde (test) yerinde.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const open = gates.length > 0 && closed !== gates.join(',');
  useGeri(open, () => setClosed(gates.join(',')), GERI.pencere);
  const sub = gates[0];
  if (!sub) return null;
  const G = t().seruven.gate;
  const lang = getLang();
  const k = kapiOf(sub)!;
  const def = findSubclass(k.sinif, sub);
  const subName = def ? subclassPlainName(def.name, lang, def.class) : sub;
  const gateName = lang === 'en' ? k.ad.en : k.ad.tr;
  const broken = def ? notWorkingCount(def) : 0;
  return <>
    {' '}<button type="button" className="cta" onClick={() => setClosed(null)}>✦ {G.open}</button>
    {open && onTop(mounted, (
      <div className="subclass-gate-back">
        <section className="panel subclass-gate" role="dialog" aria-modal="true" aria-label={G.title(member.name)}>
          <h3>{G.title(member.name)}</h3>
          <p>{k.tur === 'esya' ? G.item(gateName) : k.tur === 'olay' ? G.event(gateName) : G.mentor(gateName)}</p>
          <p className="mute">{lang === 'en' ? k.aciklama.en : k.aciklama.tr}</p>
          <p><b>{yuvadaki(member.sheet, k.sinif) ? G.offerSlot(subName) : G.offer(subName)}</b>{def && packExperimental(def) ? <> <span className="tag">{G.experimental}</span></> : null}</p>
          {broken > 0 && <p className="warn">{G.notWorking(broken)}</p>}
          {k.tur === 'esya' && <p className="mute">{G.itemSpent}</p>}
          <div className="subclass-gate-actions">
            <button type="button" className="cta" onClick={() => { props.run({ type: 'subclass_gate', memberId: member.id, subclassId: sub }); }}>{G.accept}</button>
            <button type="button" className="ghost" onClick={() => setClosed(gates.join(','))}>{G.later}</button>
          </div>
        </section>
      </div>
    ))}
  </>;
}

const onTop = (mounted: boolean, node: ReactNode): ReactNode =>
  mounted && typeof document !== 'undefined' ? createPortal(node, document.body) : node;
