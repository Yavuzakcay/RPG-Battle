/**
 * Görev SD3: oluşturucu adımlarının ortak küçük parçaları (yalnızca Builder parçasında).
 */
import { useState, type ReactNode } from 'react';
import { GlyphText } from '../../ui/glyph/Glyph';
import { useInfoBox } from '../../ui/infoBox';

export function toggle<T>(list: T[], x: T, on: boolean): T[] {
  return on ? (list.includes(x) ? list : [...list, x]) : list.filter((y) => y !== x);
}

/** Küçük bilgi simgesi (fare ipucu; dokunmatikte açılmaz: önemli bilgi için `InfoPop`). */
export function InfoTip(props: { text: string }) {
  return <span className="info-tip" title={props.text} aria-label={props.text}>ⓘ</span>;
}

/**
 * Dokununca açılan ⓘ (SD3; BILGI-KUTUSU-KAPAT: dışarı dokunuş/Escape kapatır, tek kutu açık, `ui/infoBox.ts`): İngilizce kural adı ve ayrıntı yalnızca burada görünür; dokunmatikte de çalışır. `desc`: metnin
 * açıklama olan baş kısmı (ortak simgeler, glif, yalnız bu kısımda; kalan metin ve `title` aynen).
 */
export function InfoPop(props: { text: string; label?: string; desc?: string }) {
  const { open, toggle, ref } = useInfoBox();
  if (!props.text) return null;
  return (
    <span className="info-pop-wrap" ref={ref}>
      <button type="button" className={`info-tip info-pop-btn${open ? ' on' : ''}`} aria-expanded={open} aria-label={props.label ?? props.text} title={props.text}
        onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); toggle(); }}>ⓘ</button>
      {open && <span className="term-pop" role="tooltip">
        {props.desc && props.text.startsWith(props.desc) ? <><GlyphText text={props.desc} />{props.text.slice(props.desc.length)}</> : props.text}
      </span>}
    </span>
  );
}

/**
 * Görev K18: dokununca (ya da basılı tutunca) kısa açıklama açılan terim (Weapon Mastery, silah özelliği). Seçim
 * yapmaz; farede `title` ile de görünür.
 */
export function TermTip(props: { name: string; text: string }) {
  const { open, toggle, ref } = useInfoBox();
  return (
    <span className="term-tip" ref={ref}>
      <button type="button" className={`term-btn${open ? ' on' : ''}`} aria-expanded={open} title={props.text}
        onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); toggle(); }}>{props.name}</button>
      {open && <span className="term-pop" role="tooltip">{props.text}</span>}
    </span>
  );
}

/**
 * Gelişmiş bölümü (SD3): varsayılan kapalı katlanan alan. `open` verilirse (ör. eksik seçim varken) açık başlar. Başlık
 * satırında kısa özet (şu anki seçim) görünür; iç liste her zaman DOM'da (yerel katlama).
 */
export function Fold(props: { /** "Düzelt"in bulduğu yuva anahtarı (`data-slot`). */ slot?: string; title: ReactNode; summary?: ReactNode; open?: boolean; className?: string; onOpenChange?: (open: boolean) => void; children: ReactNode }) {
  const [open, setOpen] = useState(!!props.open);
  return (
    <details className={`wiz-fold${props.className ? ` ${props.className}` : ''}`} open={open} data-slot={props.slot}
      onToggle={(e: { currentTarget: { open: boolean } }) => { setOpen(e.currentTarget.open); props.onOpenChange?.(e.currentTarget.open); }}>
      <summary><span className="fold-title">{props.title}</span>{props.summary ? <small className="mute fold-sum"> {props.summary}</small> : null}</summary>
      <div className="fold-body">{props.children}</div>
    </details>
  );
}
