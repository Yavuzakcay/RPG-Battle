/**
 * Kuyruk K58 G1: hamle önizleme kartı (tembel parça). Hedef seçilince, onaydan önce: isabet/kritik olasılığı, hasar
 * aralığı (en az–ortalama–en çok), kurtulma DC'si ve başarı olasılığı, düşürme olasılığı, avantaj/dezavantaj kaynakları,
 * dost ateşi (kırmızı), itme/ışınlanma varışı, fırsat saldırıları, tepkimeler (keşif moduna göre; keşfedilmemişse yalnız
 * "?" ipucu). Ayrıntı Kısa: hedef başına tek satır; Tam: kaynaklar ve durumlar da.
 */
import { useMemo } from 'react';
import { getLang, t } from '../../i18n';
import { completeReason, defenseReason, motorText } from '../reasons';
import { hexText } from '../log';
import type { BattleState, Command, CommandContext } from '../../battle/types';
import type { DiscoveryStore, PreviewSettings } from '../../app/discovery';
import { movePreview, pct, rangeText } from './movePreview';

import { hpModeFor } from '../hpVisibility';
import { DamageChip } from '../glyph/Glyph';
import { glyphLabel } from '../glyph/glyphs';

export default function PreviewCard(props: { state: BattleState; cmd: Command | null; ctx: CommandContext; disc: DiscoveryStore; settings: PreviewSettings }) {
  const P = t().battle.preview;
  const mp = useMemo(() => (props.cmd ? movePreview(props.state, props.cmd, props.ctx, props.disc, props.settings) : null), [props.state, props.cmd, props.ctx, props.disc, props.settings]);
  if (!mp) return null;
  if (!mp.ok) return <div className="preview-card bad"><small>{P.error(completeReason(mp.error ?? '', getLang()))}</small></div>;
  const full = props.settings.detail === 'tam';
  const name = (id: string) => props.state.combatants[id]?.name ?? id;
  return (
    <div className="preview-card" role="status">
      {mp.lines.filter((l) => !l.self || l.damage.max > 0 || l.healing.max > 0 || l.defense?.length).map((l) => (
        <div key={l.id} className={`pv-line${l.ally && !l.self && l.damage.max > 0 ? ' friendly' : ''}`}>
          <b>{l.name}</b>
          {l.hitP !== undefined && <span>{P.hit(pct(l.hitP))}{l.critP ? ` · ${P.crit(pct(l.critP))}` : ''}</span>}
          {l.dc !== undefined && <span>{P.save(l.ability ?? '', l.dc, pct(l.saveP))}</span>}
          {l.damage.max > 0 && <span>{P.dmg(rangeText(l.damage))}{l.dtypes.map((d) => <DamageChip key={d} type={d} label={glyphLabel(d, getLang())} />)}</span>}
          {l.healing.max > 0 && <span>{P.heal(rangeText(l.healing))}</span>}
          {l.killP > 0.01 && !hpModeFor(props.state.combatants[l.id]) && <span>{P.kill(pct(l.killP))}</span>}
          {l.movedTo && <span>{P.moved(hexText(l.movedTo))}</span>}
          {l.lav && <em className="warn">{motorText(l.lav)}</em>}
          {l.teleportedTo && <span>{P.teleport(hexText(l.teleportedTo))}</span>}
          {full && l.conditions.length > 0 && <small>{P.conditions}: {l.conditions.map(motorText).join(', ')}</small>}
          {full && l.reasons.length > 0 && <small>{l.reasons.map(motorText).join(' · ')}</small>}
          {l.defense?.map((d) => <em key={d.key} className="pv-defense">{defenseReason(d.key, getLang() === 'en' ? 'en' : 'tr', d.vars)}</em>)}
          {l.ally && !l.self && l.damage.max > 0 && <em className="warn">{P.friendly(l.name, Math.round(l.damage.avg))}</em>}
        </div>
      ))}
      {mp.mount && (
        <div className="pv-line pv-mount">
          <span>{(mp.mount.kind === 'mount' ? P.mount : P.dismount)(mp.mount.costFt, mp.mount.leftFt)}</span>
          {mp.mount.control && <small>{P.mountMode(t().battle.mb6b.badgeShort[mp.mount.control] ?? mp.mount.control)}</small>}
          {mp.mount.fell && <em className="warn">{P.mountFall}</em>}
        </div>
      )}
      {mp.help?.map((h, i) => <small key={`help-${i}`} className="pv-help">{h.kind === 'adv' ? P.helpAdv : P.helpGive(h.skill, name(h.targetId))}</small>)}
      {mp.selfDamage > 0.5 && <em className="warn">{P.self(Math.round(mp.selfDamage))}</em>}
      {mp.opportunity.map((o, i) => <em key={i} className="warn">{P.oa(name(o.attackerId), o.at ? hexText(o.at) : '', Math.round(o.damage))}</em>)}
      {mp.reactions.length > 0 && <small>{P.reactions}: {mp.reactions.map(motorText).join(', ')}</small>}
      {mp.mystery && <span className="pv-mystery" title={P.mystery}>?</span>}
      {mp.lines.length === 0 && !mp.mystery && !mp.help?.length && <small>{P.none}</small>}
    </div>
  );
}
