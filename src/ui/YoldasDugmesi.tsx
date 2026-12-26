/**
 * Görev AKIN-YOLDAS: karakterin yanında savaşa götürdüğü yoldaş (jeton ve ad) ya da "+ Yoldaş" (tembel; Akın ve Game Master kurulumu).
 * Dokununca "Yoldaşlarım" paneli pencerede açılır. `kosu`: Akın; yoldaş dinlenmiş gelir.
 */
import { useEffect, useRef, useState } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { yoldasAdi, yoldasCanavari, yoldasGuclu } from '../app/yoldas';
import { monsterAvatar } from '../battle/avatar';
import { t } from '../i18n';
import type { SavedCharacter } from '../rules/builder';
import { kosuYoldasi, savasYoldasi } from '../rules/yoldas';
import { AvatarBadge } from './Avatar';
import { YoldasPanel, useCanavarlar } from './YoldasPanel';

export function YoldasDugmesi(props: { c: SavedCharacter; onUpdate: (c: SavedCharacter) => void; kilit?: string | null; kapali?: string | null; gm?: boolean; kosu?: boolean }) {
  const { c } = props, Y = t().yoldas;
  const [acik, setAcik] = useState(false);
  if (!useCanavarlar()) return null;
  const y = props.kosu ? kosuYoldasi(c) : savasYoldasi(c), m = y && yoldasCanavari(y);
  const guclu = !!m && yoldasGuclu(m, c.sheet.level);
  const kim = c.sheet.name || t().common.unnamed;
  return (
    <>
      <button type="button" className={`yoldas-dugme${m ? ' dolu' : ''}`} data-testid="yoldas-dugme" aria-label={y && m ? Y.dugme(kim, yoldasAdi(y)) : Y.dugmeBos(kim)} onClick={() => setAcik(true)}>
        {y && m ? <><AvatarBadge avatar={monsterAvatar(m)} size={32} /><span>{yoldasAdi(y)}{guclu ? ' ⚠' : ''}</span></> : <span>+ {Y.tek}</span>}
      </button>
      {acik && <Pencere baslik={Y.pencere(kim)} onClose={() => setAcik(false)}><YoldasPanel c={c} onUpdate={props.onUpdate} kilit={props.kilit ?? null} kapali={props.kapali ?? null} gm={!!props.gm} kosu={!!props.kosu} /></Pencere>}
    </>
  );
}

function Pencere(props: { baslik: string; onClose: () => void; children: React.ReactNode }) {
  const kapat = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { kapat.current?.focus(); }, []);
  useGeri(true, props.onClose, GERI.pencere);
  return (
    <div className="yoldas-pencere" data-testid="yoldas-pencere" onClick={(e) => { if (e.target === e.currentTarget) props.onClose(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); props.onClose(); } }}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={props.baslik}>
        <header><h2>{props.baslik}</h2><button ref={kapat} type="button" className="ghost" data-testid="yoldas-kapat" onClick={props.onClose}>{t().yoldas.tamam}</button></header>
        {props.children}
      </div>
    </div>
  );
}
