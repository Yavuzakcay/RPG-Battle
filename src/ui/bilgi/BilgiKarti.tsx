/**
 * Görev MENU-HASAR-HAK PR 2 (yalnız arayüz; tembel parça): savaş menüsünde ⓘ ile açılan açıklama kartı. Komut göndermez, satırı seçmez.
 * Dışına dokunmak, Esc, geri tuşu ve ✕ kapatır; odak kartta kalır, kapanınca açan düğmeye döner.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { GERI, useGeri } from '../../app/geriTusu';
import { loadEnMonsterDescriptions, loadMonsterDescriptions } from '../../data';
import type { BattleState, Combatant } from '../../battle';
import { getLang, t } from '../../i18n';
import { GlyphText } from '../glyph/Glyph';
import { loadSrdSiniflar } from './aciklama';
import { canavarMetniGerek, kartOf, type KartIstegi } from './kart';

export default function BilgiKarti(props: { state: BattleState; actor: Combatant; istek: KartIstegi; onClose: () => void }) {
  const { state, actor, istek } = props;
  const M = t().battle.menuKart;
  const kutu = useRef<HTMLDivElement | null>(null);
  const kapat = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const acan = document.activeElement as HTMLElement | null;
    kapat.current?.focus();
    return () => { if (acan?.isConnected) acan.focus(); };
  }, []);
  useGeri(true, props.onClose, GERI.ust);
  // Canavar metinleri ve İngilizce sınıf metinleri ayrı parçada: kart önce sayılarla açılır, metin inince eklenir (inmezse sayılar kalır).
  const [metinler, setMetinler] = useState(0);
  const canavar = canavarMetniGerek(actor, istek), en = getLang() === 'en';
  useEffect(() => {
    let acik = true;
    Promise.all([...(canavar ? [loadMonsterDescriptions()] : []), ...(canavar && en ? [loadEnMonsterDescriptions()] : []), ...(en && istek.tur === 'oge' ? [loadSrdSiniflar()] : [])]).then(() => { if (acik) setMetinler((n) => n + 1); }, () => undefined);
    return () => { acik = false; };
  }, [canavar, en, istek.tur]);
  const kart = useMemo(() => kartOf(state, actor, istek), [state, actor, istek, metinler]);
  if (!kart) return null;
  return (
    <div className="bilgi-ortu" data-testid="bilgi-ortu" onClick={(e) => { if (e.target === e.currentTarget) props.onClose(); }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); props.onClose(); }
        // Odaklanabilen iki yer var: kayan metin ve ✕.
        if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === kapat.current ? kutu.current : kapat.current)?.focus(); }
      }}>
      <div className="bilgi-kart" role="dialog" aria-modal="true" aria-label={kart.baslik} data-testid="bilgi-kart">
        <header>
          <div><strong>{kart.baslik}</strong>{kart.alt && <small>{kart.alt}</small>}</div>
          <button ref={kapat} type="button" aria-label={M.kapat} onClick={props.onClose}>✕</button>
        </header>
        <div className="bilgi-govde" ref={kutu} tabIndex={0} role="document" aria-label={kart.baslik}>
          {kart.neden && <p className="bilgi-neden">⛔ {M.neden(kart.neden)}</p>}
          {kart.metin.map((m, i) => <p key={i}><GlyphText text={m} /></p>)}
          <dl>
            {kart.satirlar.map((s, i) => <div key={i}><dt>{s.etiket}</dt><dd>{s.deger.map((d, j) => <span key={j}>{d}</span>)}</dd></div>)}
          </dl>
          {kart.not.map((n, i) => <p key={i} className="bilgi-not">{M.not}: {n}</p>)}
        </div>
      </div>
    </div>
  );
}
