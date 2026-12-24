/** Görev DOKUNMA: süren savaşta geri tuşu: "Çıkılsın mı?" (tam ekran örtü; dışına dokunmak ve Esc vazgeçer). */
import { useEffect, useRef } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { t } from '../i18n';

/** Savaşın çıkınca ne olacağı: kaydedildi, kaydedilemedi, yerleşim (kayıt yok), eğitim (kayıt yok), izleyen cihaz. */
export type CikisDurumu = 'kayitli' | 'kayitsiz' | 'kurulum' | 'egitim' | 'izleme';

export function CikisSorusu(props: { durum: CikisDurumu; onCancel: () => void; onGo: () => void }) {
  const S = t().battle.cikis;
  const kal = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { kal.current?.focus(); }, []);
  useGeri(true, props.onCancel, GERI.ust);
  return (
    <div className="cikis-soru" data-testid="cikis-soru" onClick={(e) => { if (e.target === e.currentTarget) props.onCancel(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); props.onCancel(); } }}>
      <div className="cikis-kutu" role="dialog" aria-modal="true" aria-label={S.title}>
        <strong>{S.title}</strong>
        <p>{S.durum[props.durum]}</p>
        <div className="choice">
          <button ref={kal} type="button" className="ghost" onClick={props.onCancel}>{S.stay}</button>
          <button type="button" data-testid="cikis-onay" onClick={props.onGo}>{S.go}</button>
        </div>
      </div>
    </div>
  );
}
