/**
 * Kuyruk K51: Game Master "Hizalanma" paneli (ev kuralı açıkken): seçili karakterin ızgarası (ibre + başlangıç),
 * eksen çubukları, katlı sekiz eksen, hazır olay düğmeleri (azalan getiri), serbest giriş (Düzen, İyilik ya da tek eksen, −20…+20, gerekçe), günlük (geri al /
 * geri getir), kartta gizle ve başlangıcı yeniden belirle. Her değişim karakterin `hizalanma.gunluk`ına yazılır.
 * Kuyruk K52: Moral bağı (`moralBond`: hizalanma + moralSistemi + hizalanmaMoral) açıkken olay uygulanmadan önce Moral
 * önizlemesi (düğmede ve serbest girişte), "bu olayda Moral etkisi yok" seçeneği, karakterin Moral'i ve savrulma.
 */
import '../../app/alignDiceHook';
import { useState } from 'react';
import { ALIGN, ALIGN_EVENTS, alignmentLabel, alignmentOf, axisValues, correctValue, labelOf, labelPath, lastAnchorIndex, repeatFactor, toggleUndo, VIRTUES, type Alignment, type AlignmentEntry, type Axis, type FullValue, type Virtue } from '../../rules/alignment';
import { applyAlignAct, applyTurningPoint, characterMoral, swingOf, type AlignAct, type MoralCtx, type MoralResult } from '../../rules/alignmentMoral';
import { currentStatus } from '../../rules/characterRest';
import type { SavedCharacter } from '../../rules/builder';
import { AlignmentGrid } from '../AlignmentGrid';
import { AlignmentAxes, AxisEditor } from '../AlignmentAxes';
import { Fold } from '../settings/SegRow';
import { getLang, t } from '../../i18n';

const today = () => new Date().toISOString().slice(0, 10);

export function AlignmentPanel(props: { characters: SavedCharacter[]; onUpdate: (list: SavedCharacter[]) => void; moralBond?: boolean }) {
  const H = t().view.hizalanma;
  const lang = getLang();
  const [id, setId] = useState<string>(props.characters[0]?.id ?? '');
  const [axis, setAxis] = useState<Axis | Virtue>('iyilik');
  const [amount, setAmount] = useState(1);
  const [reason, setReason] = useState('');
  const [moralOff, setMoralOff] = useState(false);
  const [redo, setRedo] = useState<FullValue | null>(null);
  const [fix, setFix] = useState<FullValue | null>(null);
  const [tpTitle, setTpTitle] = useState('');
  const [tpReason, setTpReason] = useState('');
  const [tpHide, setTpHide] = useState(false);
  const c = props.characters.find((x) => x.id === id) ?? props.characters[0];
  if (!c) return null;
  const a = alignmentOf(c.hizalanma);
  const full = (): FullValue => ({ duzen: a.duzen, iyilik: a.iyilik, eksenler: axisValues(a) });
  const now = () => new Date().toISOString();
  const sign = (n: number) => (n > 0 ? `+${n}` : String(n));
  const cm = props.moralBond ? characterMoral(c.sheet, c.status) : null;
  const ctx: MoralCtx | null = cm ? { ...cm, day: today() } : null;
  const put = (next: Alignment, moral?: number) => props.onUpdate(props.characters.map((x) => (x.id === c.id
    ? { ...x, hizalanma: next, ...(moral !== undefined ? { status: { ...currentStatus(x.sheet, x.status), moral } } : {}) } : x)));
  const run = (act: AlignAct): MoralResult => applyAlignAct(a, act, 'gm', now(), ctx, moralOff);
  const commit = (r: MoralResult) => { if (r.changed) put(r.alignment, r.delta ? r.moral : undefined); };
  const moralText = (r: { delta: number; nedenler: string[]; tavan?: true }) => [...(r.nedenler.length ? [H.moralDelta(r.delta, r.nedenler.map((n) => H.reasons[n] ?? n).join(', '))] : []), ...(r.tavan ? [H.roadCap] : [])].join(' · ');
  // Tek eksene serbest giriş: günlükte İyilik ortalaması yerine eksenin adı ve miktarı.
  const change = (e: AlignmentEntry) => {
    const one = e.tur === 'serbest' && e.eksenler ? VIRTUES.find((v) => e.eksenler?.[v]) : undefined;
    return one ? `${H.axes[one].join(' ↔ ')} ${sign(e.eksenler?.[one] ?? 0)}` : `${H.law} ${sign(e.duzen)}, ${H.good} ${sign(e.iyilik)}`;
  };
  const preview = (r: MoralResult) => (r.delta || r.tavan ? ` · ${moralText(r)}` : '');
  const free: AlignAct = { kind: 'serbest', eksen: axis, miktar: amount, gerekce: reason.trim() };
  const freePreview = ctx && amount && reason.trim() ? run(free) : null;
  return (
    <details className="gm-align panel">
      <summary>{H.panel}</summary>
      <label className="gm-row">{H.pick}
        <select value={c.id} onChange={(e: { target: { value: string } }) => setId(e.target.value)}>
          {props.characters.map((x) => <option key={x.id} value={x.id}>{x.sheet.name}</option>)}
        </select>
      </label>
      <AlignmentGrid value={a} start={a.baslangic} label={a} bars />
      <Fold title={H.axesTitle} className="align-axes-fold"><AlignmentAxes value={axisValues(a)} /></Fold>
      {labelPath(a, lang).length > 0 && <p className="align-path" title={H.pathHelp}>{H.path}: {labelPath(a, lang).join(' → ')}</p>}
      {cm && (
        <p className="mute">{H.moralLine(cm.moral, cm.max)}{swingOf(cm) !== 1 ? ` · ${H.swing(swingOf(cm))}` : ''}</p>
      )}
      {cm && <label className="gm-row"><input type="checkbox" checked={moralOff} onChange={(e: { target: { checked: boolean } }) => setMoralOff(e.target.checked)} /> {H.moralOff}</label>}
      <h4>{H.quick}</h4>
      <div className="align-quick">
        {ALIGN_EVENTS.map((e) => {
          const r = run({ kind: 'olay', olayId: e.id });
          return (
            <button key={e.id} type="button" className="chip" title={`${H.law} ${sign(e.duzen)} · ${H.good} ${sign(e.iyilik)}${preview(r)}`}
              onClick={() => commit(r)}>{e.ad[lang]}{repeatFactor(a, e.id) < 1 ? <small className="align-moral"> ×{repeatFactor(a, e.id)}</small> : null}{r.delta ? <small className={r.delta < 0 ? 'align-moral bad' : 'align-moral good'}> {sign(r.delta)}</small> : null}</button>
          );
        })}
      </div>
      <h4>{H.free}</h4>
      <div className="align-free">
        <select value={axis} onChange={(e: { target: { value: string } }) => setAxis(e.target.value as Axis | Virtue)} aria-label={H.axis}>
          <option value="duzen">{H.law}</option><option value="iyilik">{H.goodAll}</option>
          {VIRTUES.map((v) => <option key={v} value={v}>{H.axes[v].join(' ↔ ')}</option>)}
        </select>
        <input type="number" min={-ALIGN.serbestEnCok} max={ALIGN.serbestEnCok} value={amount} aria-label={H.amount}
          onChange={(e: { target: { value: string } }) => setAmount(Number(e.target.value))} style={{ width: '4.5em' }} />
        <input type="text" value={reason} placeholder={H.reason} aria-label={H.reason} onChange={(e: { target: { value: string } }) => setReason(e.target.value)} />
        <button type="button" disabled={!amount || !reason.trim()} onClick={() => { commit(run(free)); setReason(''); }}>{H.add}</button>
      </div>
      {freePreview && (freePreview.delta !== 0 || freePreview.tavan) && <p className="mute">{moralText(freePreview)}</p>}
      <h4>{H.log}</h4>
      {a.gunluk.length === 0 ? <p className="mute">{H.empty}</p> : (
        <ul className="align-log">
          {[...a.gunluk].map((e, i) => ({ e, i })).reverse().slice(0, 20).map(({ e, i }) => e.tur === 'donum' && e.donum ? (
            <li key={e.id} className="align-turn"><strong>{H.turnLine(e.donum.baslik, e.gerekce.slice(e.donum.baslik.length + 2), alignmentLabel(e.donum.eski.kova.duzen, e.donum.eski.kova.iyilik, lang), alignmentLabel(e.donum.yeni.kova.duzen, e.donum.yeni.kova.iyilik, lang), `${e.donum.eski.duzen}/${e.donum.eski.iyilik}`, `${e.donum.yeni.duzen}/${e.donum.yeni.iyilik}`)}</strong>
              {e.moral ? <small> · {moralText(e.moral)}</small> : null}</li>
          ) : e.tur === 'duzelt' ? (
            <li key={e.id} className="mute">{e.zaman.slice(0, 10)} · {H.fixed(...(e.gerekce.split(' → ') as [string, string]))}</li>
          ) : (
            <li key={e.id} className={e.geriAlindi ? 'undone' : ''}>
              <span>{e.zaman.slice(0, 10)} · {e.gerekce} ({change(e)}){e.azalim === 0 ? ` · ${H.none}` : e.azalim === 0.25 ? ` · ${H.quarter}` : e.yarim || e.azalim === 0.5 ? ` · ${H.half}` : ''}
                {e.carpan ? ` · ${H.swing(e.carpan)}` : ''}{e.moral ? ` · ${moralText(e.moral)}` : ''}</span>
              {(e.tur === 'olay' || e.tur === 'serbest') && i > lastAnchorIndex(a) && <button type="button" className="ghost" onClick={() => put(toggleUndo(a, e.id))}>{e.geriAlindi ? H.redo : H.undo}</button>}
            </li>
          ))}
        </ul>
      )}
      <label className="gm-row"><input type="checkbox" checked={!!a.gizli} onChange={(e: { target: { checked: boolean } }) => put({ ...a, gizli: e.target.checked })} /> {H.hide}</label>
      <h4>{H.turning}</h4>
      {redo ? (
        <div className="align-free align-turn-form">
          <p className="mute">{H.turningHelp}</p>
          <AxisEditor value={redo} onChange={setRedo} min={a.arindi ? 0 : undefined} />
          <input type="text" value={tpTitle} placeholder={H.turnTitle} aria-label={H.turnTitle} onChange={(e: { target: { value: string } }) => setTpTitle(e.target.value)} />
          <input type="text" value={tpReason} placeholder={H.turnReason} aria-label={H.turnReason} onChange={(e: { target: { value: string } }) => setTpReason(e.target.value)} />
          <label><input type="checkbox" checked={tpHide} onChange={(e: { target: { checked: boolean } }) => setTpHide(e.target.checked)} /> {H.hide}</label>
          <button type="button" className="cta" disabled={!tpTitle.trim() || !tpReason.trim()} onClick={() => {
            const r = applyTurningPoint(a, redo, tpTitle.trim(), tpReason.trim(), 'gm', now(), ctx, moralOff, tpHide || undefined);
            put(r.alignment, r.delta ? r.moral : undefined); setRedo(null); setTpTitle(''); setTpReason(''); setTpHide(false);
          }}>{H.turnApply}</button>
          <button type="button" className="ghost" onClick={() => setRedo(null)}>{H.turnCancel}</button>
        </div>
      ) : <button type="button" className="ghost" onClick={() => setRedo(full())}>{H.turning}</button>}
      {fix ? (
        <div className="align-free">
          <p className="mute">{H.fixHelp}</p>
          <AxisEditor value={fix} onChange={setFix} min={a.arindi ? 0 : undefined} />
          <button type="button" onClick={() => { put(correctValue(a, fix, 'gm', now())); setFix(null); }}>{H.fixApply}</button>
          <button type="button" className="ghost" onClick={() => setFix(null)}>{H.turnCancel}</button>
        </div>
      ) : <button type="button" className="ghost align-fix" title={H.fixHelp} onClick={() => setFix(full())}>{H.fix}</button>}
    </details>
  );
}
