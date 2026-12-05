/**
 * ALT-SINIF-KAPI-6: Serüven karakter görünümünde alt sınıf yuvaları (açık/kapalı, atama seçici, yuva açma yeri düğmesi).
 * Atama savaş dışında serbest; Serüven ekranı savaşta çizilmez, `savasta` yine de seçicileri kapatır.
 */
import { getLang, t } from '../i18n';
import { getClass } from '../data';
import { acikAltSiniflar, uygunYerler, yuvaAcik, yuvadaki } from '../journey/altSinifYuva';
import { memberSlots, type SeruvenCommand, type SeruvenState } from '../journey/seruven';
import type { JourneyMember } from '../journey/types';
import { classesOf } from '../rules/mcHook';
import { findSubclass, subclassPlainName } from '../rules/subclasses';

export function SubclassSlots(props: { state: SeruvenState; member: JourneyMember; run: (c: SeruvenCommand) => boolean; savasta?: boolean }) {
  const { state, member } = props;
  const L = t().seruven.slots;
  const lang = getLang();
  const y = memberSlots(state, member);
  const list = classesOf(member.sheet);
  // Tek sınıflı ve açık alt sınıfı en çok bir olan üyede panel gereksiz (ana yuva kapıyla dolar).
  if (list.length < 2 && acikAltSiniflar(y, list[0]!.classId).length < 2) return null;
  const yerler = uygunYerler(state, y);
  const name = (c: string, s: string) => { const d = findSubclass(c, s); return d ? subclassPlainName(d.name, lang, d.class) : s; };
  return (
    <details className="subclass-slots">
      <summary>{L.title}</summary>
      {props.savasta && <p className="mute">{L.battle}</p>}
      <ul>
        {list.map((c, i) => {
          const open = yuvaAcik(y, member.sheet, c.classId);
          const subs = acikAltSiniflar(y, c.classId);
          const cur = yuvadaki(member.sheet, c.classId) ?? '';
          return (
            <li key={c.classId}>
              <b>{getClass(c.classId).name}</b> {i === 0 ? `(${L.main})` : ''} · {open ? L.open : L.closed}
              {open && (subs.length
                ? <> <select value={cur} disabled={props.savasta} onChange={(e: { target: { value: string } }) =>
                    props.run({ type: 'subclass_slot_assign', memberId: member.id, classId: c.classId, subclassId: e.target.value || null })}>
                    <option value="">{L.empty}</option>
                    {subs.map((s) => <option key={s} value={s}>{name(c.classId, s)}</option>)}
                  </select></>
                : <> <span className="mute">{L.none}</span></>)}
              {!open && i > 0 && yerler.map((p) => (
                <span key={p.id}> <button type="button" className="ghost" disabled={props.savasta}
                  onClick={() => props.run({ type: 'subclass_slot_open', memberId: member.id, classId: c.classId, yer: p.id })}>{L.openAt(lang === 'en' ? p.ad.en : p.ad.tr)}</button></span>
              ))}
            </li>
          );
        })}
      </ul>
      <p className="mute">{L.note}</p>
    </details>
  );
}
