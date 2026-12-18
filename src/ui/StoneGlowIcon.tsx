/**
 * Görev SILAH-AILELERI PR 3a (plan §4.7; yalnız görünüm): yuvalı eşyanın ikonu + takılı taşın element ışıması + köşede taş ikonu.
 * İkonda yuva çizilmez; ışıma kodla (`stoneGlow.ts`). İkon dosyası henüz yoksa resim gizlenir (ikonsuz izin listesi).
 */
import { stoneOf } from '../rules/sockets';
import { reducedMotion, useEffectsSetting } from './effectsSetting';
import { stoneGlow, stoneGlowStyle } from './stoneGlow';

const BASE = import.meta.env.BASE_URL;
const hide = (e: { currentTarget: { style: { visibility: string } } }) => { e.currentTarget.style.visibility = 'hidden'; };

export default function StoneGlowIcon(props: { itemId: string; stoneId?: string | null; size?: number; altin?: boolean; alt?: string }) {
  const [effects] = useEffectsSetting();
  const size = props.size ?? 48;
  const st = props.stoneId ? stoneOf(props.stoneId) : undefined;
  const g = stoneGlow(st, { effects, reducedMotion: reducedMotion(), altin: props.altin });
  const img = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
  return (
    <span className="stone-glow-icon" role="img" aria-label={props.alt ?? ''} data-glow={g ? g.tier : 0}
      style={{ position: 'relative', display: 'inline-block', width: size, height: size, verticalAlign: 'middle' }}>
      <img src={`${BASE}esya/kucuk/${props.itemId}.webp`} alt="" draggable={false} onError={hide} style={img} />
      {g && <span className="stone-glow" style={stoneGlowStyle(g)} />}
      {props.stoneId && <img className="stone-glow-stone" src={`${BASE}esya/kucuk/${props.stoneId}.webp`} alt="" draggable={false} onError={hide}
        style={{ position: 'absolute', right: -2, bottom: -2, width: Math.round(size * 0.42), height: Math.round(size * 0.42) }} />}
    </span>
  );
}
