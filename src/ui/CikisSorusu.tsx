/** Görev DOKUNMA: çıkış soruları (tam ekran örtü; dışına dokunmak, Esc ve geri tuşu vazgeçer). Savaşta ve karakter sihirbazında. */
import { useEffect, useRef } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { t } from '../i18n';

/** Savaşın çıkınca ne olacağı: kaydedildi, kaydedilemedi, yerleşim (kayıt yok), eğitim (kayıt yok), izleyen cihaz. */
export type CikisDurumu = 'kayitli' | 'kayitsiz' | 'kurulum' | 'egitim' | 'izleme';

/** Ortak kutu: `stay` odakta açılır (yanlışlıkla çıkılmasın). */
export function CikisKutusu(props: { title: string; text: string; stay: string; go: string; onCancel: () => void; onGo: () => void }) {
  const kal = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { kal.current?.focus(); }, []);
  useGeri(true, props.onCancel, GERI.ust);
  return (
    <div className="cikis-soru" data-testid="cikis-soru" onClick={(e) => { if (e.target === e.currentTarget) props.onCancel(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); props.onCancel(); } }}>
      <div className="cikis-kutu" role="dialog" aria-modal="true" aria-label={props.title}>
        <strong>{props.title}</strong>
        <p>{props.text}</p>
        <div className="choice">
          <button ref={kal} type="button" className="ghost" onClick={props.onCancel}>{props.stay}</button>
          <button type="button" data-testid="cikis-onay" onClick={props.onGo}>{props.go}</button>
        </div>
      </div>
    </div>
  );
}

/** Süren savaştan çıkış: "Çıkılsın mı?" ve savaşın gerçek kayıt durumu. */
export function CikisSorusu(props: { durum: CikisDurumu; onCancel: () => void; onGo: () => void }) {
  const S = t().battle.cikis;
  return <CikisKutusu title={S.title} text={S.durum[props.durum]} stay={S.stay} go={S.go} onCancel={props.onCancel} onGo={props.onGo} />;
}
