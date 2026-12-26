/**
 * Görev ARAYUZ-SADE-2 (kullanıcı kararı 2026-11-29): yeni karakterin "Hızlı kur" tek ekranı. Yalnız yerleşim: ad ve görünüm,
 * tür ve sınıf kartları, canlı jeton ve kısa özet; puanlar, beceriler, geçmiş, donanım, büyüler ve Alignment önerilerle hazır
 * (`builderDefaults.ts`). "Ayrıntılı düzenle" aynı karakterle 6/7 adımlı sihirbazı açar. Parçalar Builder'dan gelir (döngüsel
 * içe aktarma yok); kural, kayıt ya da kimlik eklemez.
 */
import type { ReactNode } from 'react';
import { t } from '../../i18n';

/** Görev HAZIR-24: yeni karakterin ilk seçimi. */
export function IlkSecim(props: { onHazir: () => void; onSifirdan: () => void; onCancel: () => void }) {
  const L = t();
  const H = L.builder.hazir;
  return (
    <div className="menu-screen">
      <main className="app wide builder wizard ilk-secim">
        <header className="wiz-head">
          <button type="button" className="ghost wiz-back" aria-label={L.common.cancel} onClick={props.onCancel}>‹</button>
          <h1>{L.builder.newTitle}</h1>
        </header>
        <section className="panel wiz-card ilk-secim-kartlar">
          <button type="button" className="pick-card" data-testid="hazir-karakter" onClick={props.onHazir}><b>{H.dugme}</b><small>{H.dugmeAlt}</small></button>
          <button type="button" className="pick-card" data-testid="sifirdan" onClick={props.onSifirdan}><b>{H.sifirdan}</b><small>{H.sifirdanAlt}</small></button>
        </section>
      </main>
    </div>
  );
}

export function QuickBuild(props: { title: string; intro: string; onBack: () => void; onCancel: () => void; preview: ReactNode; identity: ReactNode; races: ReactNode;
  classes: ReactNode; summary: ReactNode; problems: ReactNode; actions: ReactNode }) {
  const L = t();
  const W = L.builder.wiz;
  return (
    <div className="menu-screen">
      <main className="app wide builder wizard quick-build">
        <header className="wiz-head">
          <button className="ghost wiz-back" aria-label={L.common.cancel} onClick={props.onBack}>‹</button>
          <h1>{props.title}</h1>
          <button className="ghost wiz-cancel" onClick={props.onCancel}>{L.common.cancel}</button>
        </header>
        <section className="panel wiz-card quick-card">
          <p className="mute">{props.intro}</p>
          <div className="quick-top">
            {props.preview}
            <div className="quick-top-main">{props.identity}{props.summary}</div>
          </div>
          <h3>{W.raceTitle}</h3>
          {props.races}
          <h3>{W.classTitle}</h3>
          {props.classes}
          {props.problems}
          <div className="wiz-nav quick-nav">{props.actions}</div>
        </section>
      </main>
    </div>
  );
}
