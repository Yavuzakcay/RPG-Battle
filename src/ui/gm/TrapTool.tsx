/**
 * Görev SRD-KALAN: Game Master "Tuzak" aracı: SRD 5.2.1 örnek tuzağı ve seviye kademesi seçilir, haritada dokunulan altıgene konur
 * (`place_trap`); heykel, ok ve taşta ikinci dokunuş kaynağın yeridir. Adlar İngilizce, açıklama dile göre (`data/ornek-tuzaklar.json`).
 */
import { TUZAKLAR, TUZAK_KADEMELERI } from '../../battle/ornekTuzak';
import { getLang, t } from '../../i18n';

export interface TrapPick { kind: string | 'remove'; kademe: number }

/** Tür değişince geçerli kademe: seçili kademe o tuzakta yoksa ilk var olan. */
export const trapPickOf = (kind: string, kademe: number): TrapPick => {
  const k = TUZAKLAR[kind]?.kademe;
  return { kind, kademe: !k || k[kademe] ? kademe : k.findIndex((x) => !!x) };
};

export function TrapTool(props: { pick: TrapPick; onPick: (p: TrapPick) => void; /** İlk dokunuş yapıldı: kaynak bekleniyor. */ waiting: boolean; onClose: () => void }) {
  const S = t().battle.gm.trapTool;
  const { pick } = props;
  const def = TUZAKLAR[pick.kind];
  return (
    <div className="gm-tool trap-tool" role="toolbar" aria-label={S.title}>
      <strong className="gm-tool-title">{S.title}</strong>
      <select aria-label={S.kind} value={def ? pick.kind : ''} onChange={(e) => props.onPick(trapPickOf(e.target.value, pick.kademe))}>
        {!def && <option value="" disabled>{S.kind}</option>}
        {Object.entries(TUZAKLAR).map(([k, d]) => <option key={k} value={k}>{d.icon} {d.ad}</option>)}
      </select>
      {def && (
        <select aria-label={S.level} value={pick.kademe} onChange={(e) => props.onPick({ ...pick, kademe: Number(e.target.value) })}>
          {TUZAK_KADEMELERI.map((ad, i) => def.kademe[i] && <option key={ad} value={i}>{S.levels(ad)}</option>)}
        </select>
      )}
      <button type="button" className={pick.kind === 'remove' ? 'on' : ''} aria-pressed={pick.kind === 'remove'} onClick={() => props.onPick({ ...pick, kind: 'remove' })}>✕ {S.remove}</button>
      <button type="button" onClick={props.onClose}>{S.close}</button>
      <small>{!def ? S.removeHint : props.waiting ? S.source : `${getLang() === 'en' ? def.en : def.tr} ${def.kilit ? S.lock : S.place}`}</small>
    </div>
  );
}
