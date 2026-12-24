/**
 * Görev BOSS-ATOLYESI (B): Boss atölyesi (tembel parça; Game Master kurulumundan açılır). "Kayıtlı canavarlarım": seç, düzenle,
 * kopyala, sil (onaylı), dışa aktar / içe aktar (tek JSON). Düzenleyici: şablondan ya da sıfırdan; katlanır bölümler (Temel,
 * Saldırılar, Savunma, Fazlar, Yetenekler; telefon dikeyde kapalı başlar), canlı CR tahmini (Multiattack dahil), faz başına görsel
 * (cihazdan seçilir, ≤ 512 px'e küçültülür). Saf model `src/app/bossAtolye.ts`, depolama `src/app/bossAtolyeStore.ts`.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import { t } from '../i18n';
import { newId } from '../app/storage';
import { CR_STEPS } from '../rules/crEstimate';
import { FAZ_MAX } from '../rules/faz2Schema';
import type { FazBlock } from '../data';
import {
  ABILITIES, ATOLYE_GORSEL_MAX, ATOLYE_HP_MAX, ATOLYE_SALDIRI_MAX, BOYUTLAR, DURUMLAR, HASAR_TURLERI, PAKET_BOYUT_MAX, PAKET_CANAVAR_MAX,
  bosKayit, kayitCr, kayitSorunlari, kopyala, paketOku, paketYaz, sablondanKayit, sablonlar, sablonYetenekleri,
  type AtolyeSaldiri, type AtolyeSorun, type KayitliCanavar,
} from '../app/bossAtolye';
import { CANAVARLARIM_MAX, canavarKaydet, canavarlarimKimlikleri, canavarlarimYukle, canavarSil, type DepoHata } from '../app/bossAtolyeStore';
import './bossAtolye.css';

/** Görseli en çok 512 px'e küçültüp data URL yapar (sığmazsa kaliteyi, sonra boyutu düşürür). */
async function kucult(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  for (const [px, q] of [[512, 0.85], [512, 0.7], [384, 0.7], [256, 0.7]] as const) {
    const k = Math.min(1, px / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * k));
    const h = Math.max(1, Math.round(bmp.height * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.drawImage(bmp, 0, 0, w, h);
    const url = c.toDataURL('image/webp', q);
    if (url.length <= ATOLYE_GORSEL_MAX) return url;
  }
  throw new Error('big');
}

function indir(ad: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = `${ad}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const U = () => t().atolyeUi;
const num = (v: string) => (v.trim() === '' ? 0 : Number(v));

function sorunMetni(s: AtolyeSorun): string {
  const P = U().problems;
  switch (s.k) {
    case 'hp': return P.hp(ATOLYE_HP_MAX);
    case 'saldiriSayi': return P.saldiriSayi(ATOLYE_SALDIRI_MAX);
    case 'saldiriAd': case 'saldiriBonus': case 'saldiriHasar': case 'saldiriTekrar': case 'erim': return P[s.k](s.n ?? 0);
    case 'faz': return P.faz(s.ayrinti ?? '');
    default: return P[s.k];
  }
}
function depoMetni(e: DepoHata): string {
  const E = U().errors;
  return e === 'sinir' ? E.sinir(CANAVARLARIM_MAX) : E[e];
}

/** Görsel seçici (cihazdan; küçültülür). */
function GorselSec(props: { label: string; value?: string; onChange: (v: string | undefined) => void; onError: (m: string) => void }) {
  return (
    <div className="at-img">
      <label>{props.label}
        <input type="file" accept="image/*" aria-label={props.label} onChange={(e: { target: { files: FileList | null; value: string } }) => {
          const f = e.target.files?.[0];
          if (f) void kucult(f).then((v) => props.onChange(v)).catch((err: unknown) => props.onError(err instanceof Error && err.message === 'big' ? U().errors.imageBig : U().errors.image));
        }} />
      </label>
      {props.value && <><img src={props.value} alt="" width={56} height={56} /><button className="ghost" onClick={() => props.onChange(undefined)}>{U().imageRemove}</button></>}
    </div>
  );
}

function Bolum(props: { id: string; acik: boolean; children: ReactNode }) {
  return (
    <details className="at-sec" open={props.acik} data-sec={props.id}>
      <summary>{U().sec[props.id]}</summary>
      <div className="at-body">{props.children}</div>
    </details>
  );
}

/** Düzenleyici (taslak üstünde; Kaydet depoya yazar). */
function Duzenleyici(props: { draft: KayitliCanavar; set: (f: (k: KayitliCanavar) => KayitliCanavar) => void; onSave: () => void; onCancel: () => void; onError: (m: string) => void }) {
  const L = U();
  const k = props.draft;
  const set = props.set;
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 520;
  const sorunlar = kayitSorunlari(k);
  const cr = kayitCr(k);
  const yetenekler = useMemo(() => sablonYetenekleri(k.sablon), [k.sablon]);
  const multi = k.saldirilar.reduce((n, s) => n + Math.max(0, s.tekrar), 0);
  const sal = (i: number, p: Partial<AtolyeSaldiri>) => set((x) => ({ ...x, saldirilar: x.saldirilar.map((s, j) => (j === i ? { ...s, ...p } : s)) }));
  const faz = (i: number, f: (b: FazBlock) => FazBlock) => set((x) => ({ ...x, fazlar: x.fazlar.map((b, j) => (j === i ? f(b) : b)) }));
  const without = <T extends object>(o: T, key: keyof T): T => { const c = { ...o }; delete c[key]; return c; };
  const savunma = (tur: string) => (k.bagisiklik.includes(tur) ? 'bagisik' : k.direnc.includes(tur) ? 'direnc' : k.zayiflik.includes(tur) ? 'zayif' : '');
  const setSavunma = (tur: string, v: string) => set((x) => {
    const drop = (l: string[]) => l.filter((y) => y !== tur);
    return { ...x, direnc: v === 'direnc' ? [...drop(x.direnc), tur] : drop(x.direnc), bagisiklik: v === 'bagisik' ? [...drop(x.bagisiklik), tur] : drop(x.bagisiklik),
      zayiflik: v === 'zayif' ? [...drop(x.zayiflik), tur] : drop(x.zayiflik) };
  });
  const toggle = (l: string[], v: string, on: boolean) => (on ? [...new Set([...l, v])] : l.filter((y) => y !== v));
  const metinSayi = (v: string): number | string | undefined => (v.trim() === '' ? undefined : /^-?\d+$/.test(v.trim()) ? Number(v) : v.trim());
  return (
    <div className="at-editor">
      <p className="at-head">
        <b>{k.ad || '—'}</b> <small>{k.sablon ? L.fromTemplate(sablonlar().find((m) => m.id === k.sablon)?.name ?? k.sablon) : L.blank}</small>
        <small className="mute at-cr">{cr ? L.crEstimate(cr.defensive, cr.offensive, cr.cr) : L.crNone}</small>
      </p>

      <Bolum id="temel" acik={!narrow}>
        <div className="form-row">
          <label>{L.name} <input aria-label={L.name} value={k.ad} maxLength={50} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, ad: e.target.value }))} /></label>
          <label>{L.size} <select aria-label={L.size} value={k.boyut} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, boyut: e.target.value as KayitliCanavar['boyut'] }))}>
            {BOYUTLAR.map((b) => <option key={b} value={b}>{L.sizes[b]}</option>)}</select></label>
          <label>{L.ac} <input type="number" aria-label={L.ac} value={k.ac} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, ac: num(e.target.value) }))} /></label>
          <label>{L.hp} <input type="number" aria-label={L.hp} max={ATOLYE_HP_MAX} value={k.hp} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, hp: num(e.target.value) }))} /></label>
          <label>{L.cr} <select aria-label={L.cr} value={k.cr ?? ''} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, cr: e.target.value === '' ? null : e.target.value }))}>
            <option value="">{L.crAuto(cr?.cr ?? '?')}</option>
            {CR_STEPS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        </div>
        <div className="form-row">
          {(Object.keys(k.hiz) as Array<keyof KayitliCanavar['hiz']>).map((h) => (
            <label key={h}>{L.speeds[h]} <input type="number" step={5} aria-label={L.speeds[h]} value={k.hiz[h]} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, hiz: { ...x.hiz, [h]: num(e.target.value) } }))} /></label>
          ))}
        </div>
        <fieldset className="form-row"><legend>{L.abilities}</legend>
          {ABILITIES.map((a) => (
            <label key={a} className="at-ab">{a.toUpperCase()} <input type="number" aria-label={a.toUpperCase()} value={k.yetenekler[a]}
              onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, yetenekler: { ...x.yetenekler, [a]: num(e.target.value) } }))} />
              <input type="checkbox" aria-label={`${L.saves}: ${a.toUpperCase()}`} title={L.saves} checked={k.kurtarmalar.includes(a)}
                onChange={(e: { target: { checked: boolean } }) => set((x) => ({ ...x, kurtarmalar: e.target.checked ? [...new Set([...x.kurtarmalar, a])] : x.kurtarmalar.filter((y) => y !== a) }))} /></label>
          ))}
          <small className="mute">☑ {L.saves}</small>
        </fieldset>
        <GorselSec label={L.image} value={k.gorsel} onError={props.onError}
          onChange={(v) => set((x) => (v ? { ...x, gorsel: v } : without(x, 'gorsel')))} />
        <small className="mute">{L.imageHint}</small>
      </Bolum>

      <Bolum id="saldiri" acik={!narrow}>
        <small className="mute">{L.multi(multi)}</small>
        {k.saldirilar.map((s, i) => (
          <div className="at-atk" key={i}>
            <label>{L.atk.name} <input aria-label={`${L.atk.name} ${i + 1}`} value={s.ad} maxLength={50} onChange={(e: { target: { value: string } }) => sal(i, { ad: e.target.value })} /></label>
            <label>{L.atk.bonus} <input type="number" aria-label={`${L.atk.bonus} ${i + 1}`} value={s.bonus} onChange={(e: { target: { value: string } }) => sal(i, { bonus: num(e.target.value) })} /></label>
            <label>{L.atk.damage} <input aria-label={`${L.atk.damage} ${i + 1}`} value={s.hasar} onChange={(e: { target: { value: string } }) => sal(i, { hasar: e.target.value.trim() })} /></label>
            <label>{L.atk.type} <select aria-label={`${L.atk.type} ${i + 1}`} value={s.tur} onChange={(e: { target: { value: string } }) => sal(i, { tur: e.target.value })}>
              {HASAR_TURLERI.map((d) => <option key={d}>{d}</option>)}</select></label>
            <label>{L.atk.reach} <input type="number" step={5} aria-label={`${L.atk.reach} ${i + 1}`} value={s.erimFt} onChange={(e: { target: { value: string } }) => sal(i, { erimFt: num(e.target.value) })} /></label>
            <label>{L.atk.repeat} <input type="number" aria-label={`${L.atk.repeat} ${i + 1}`} value={s.tekrar} onChange={(e: { target: { value: string } }) => sal(i, { tekrar: num(e.target.value) })} /></label>
            <label className="toggle"><input type="checkbox" checked={s.menzilli} onChange={(e: { target: { checked: boolean } }) => sal(i, { menzilli: e.target.checked, erimFt: e.target.checked ? Math.max(s.erimFt, 80) : 5 })} /> {L.atk.ranged}</label>
            <label className="toggle"><input type="checkbox" checked={!!s.buyulu} onChange={(e: { target: { checked: boolean } }) => sal(i, { buyulu: e.target.checked || undefined })} /> {L.atk.magical}</label>
            <button className="ghost" aria-label={`${L.atk.remove} ${i + 1}`} onClick={() => set((x) => ({ ...x, saldirilar: x.saldirilar.filter((_s, j) => j !== i) }))}>✕</button>
            {s.kaynak && <small className="mute at-kept">{L.atk.kept}</small>}
          </div>
        ))}
        {k.saldirilar.length < ATOLYE_SALDIRI_MAX && (
          <button className="ghost" onClick={() => set((x) => ({ ...x, saldirilar: [...x.saldirilar, { ad: `${L.atk.name} ${x.saldirilar.length + 1}`, bonus: 3, hasar: '1d6+1', tur: 'slashing', menzilli: false, erimFt: 5, tekrar: 1 }] }))}>{L.atk.add}</button>
        )}
      </Bolum>

      <Bolum id="savunma" acik={!narrow}>
        <div className="at-grid">
          {HASAR_TURLERI.map((d) => (
            <label key={d}>{d} <select aria-label={d} value={savunma(d)} onChange={(e: { target: { value: string } }) => setSavunma(d, e.target.value)}>
              <option value="">—</option><option value="direnc">{L.resist}</option><option value="bagisik">{L.immune}</option><option value="zayif">{L.vuln}</option></select></label>
          ))}
        </div>
        <fieldset className="at-chips"><legend>{L.condImmune}</legend>
          {DURUMLAR.map((c) => (
            <label key={c} className="toggle"><input type="checkbox" checked={k.durumBagisiklik.includes(c)}
              onChange={(e: { target: { checked: boolean } }) => set((x) => ({ ...x, durumBagisiklik: toggle(x.durumBagisiklik, c, e.target.checked) }))} /> {c}</label>
          ))}
        </fieldset>
        <div className="form-row">
          <label>{L.lr} <input type="number" aria-label={L.lr} value={k.lr} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, lr: num(e.target.value) }))} /></label>
          <label>{L.guard} <select aria-label={L.guard} value={k.buyusuzSilah ?? ''} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, buyusuzSilah: e.target.value === '' ? null : e.target.value as 'bagisik' | 'direnc' }))}>
            {Object.entries(L.guardOpts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>{L.spellImm} <select aria-label={L.spellImm} value={k.buyuSeviyeBagisik ?? ''} onChange={(e: { target: { value: string } }) => set((x) => ({ ...x, buyuSeviyeBagisik: e.target.value === '' ? null : Number(e.target.value) }))}>
            <option value="">{L.none}</option>{Array.from({ length: 10 }, (_v, n) => <option key={n} value={n}>{L.spellImmOpt(n)}</option>)}</select></label>
        </div>
      </Bolum>

      <Bolum id="faz" acik={!narrow}>
        <small className="mute">{L.phase.hint} {L.phase.max(FAZ_MAX)}</small>
        {k.fazlar.map((b, i) => (
          <div className="at-faz" key={i}>
            <b>{L.phase.title(i + 2, k.fazlar.length + 1)}</b>
            <div className="form-row">
              <label>{L.phase.threshold} <input type="number" aria-label={`${L.phase.threshold} ${i + 2}`} value={Math.round((b.esik ?? 0.5) * 100)} onChange={(e: { target: { value: string } }) => faz(i, (x) => ({ ...x, esik: num(e.target.value) / 100 }))} /></label>
              <label>{L.phase.tempHp} <input aria-label={`${L.phase.tempHp} ${i + 2}`} value={String(b.geciciCan ?? '')} onChange={(e: { target: { value: string } }) => faz(i, (x) => { const v = metinSayi(e.target.value); return v === undefined ? without(x, 'geciciCan') : { ...x, geciciCan: v }; })} /></label>
              <label>{L.phase.ac} <input type="number" aria-label={`${L.phase.ac} ${i + 2}`} value={b.ac ?? 0} onChange={(e: { target: { value: string } }) => faz(i, (x) => (num(e.target.value) ? { ...x, ac: num(e.target.value) } : without(x, 'ac')))} /></label>
              <label>{L.phase.attack} <input aria-label={`${L.phase.attack} ${i + 2}`} value={String(b.saldiri ?? '')} onChange={(e: { target: { value: string } }) => faz(i, (x) => { const v = metinSayi(e.target.value); return v === undefined ? without(x, 'saldiri') : { ...x, saldiri: v }; })} /></label>
              <label>{L.phase.speed} <input type="number" step={5} aria-label={`${L.phase.speed} ${i + 2}`} value={b.hiz ?? 0} onChange={(e: { target: { value: string } }) => faz(i, (x) => (num(e.target.value) ? { ...x, hiz: num(e.target.value) } : without(x, 'hiz')))} /></label>
              <label>{L.phase.legendary} <input type="number" aria-label={`${L.phase.legendary} ${i + 2}`} value={b.efsaneviEk ?? 0} onChange={(e: { target: { value: string } }) => faz(i, (x) => (num(e.target.value) ? { ...x, efsaneviEk: num(e.target.value) } : without(x, 'efsaneviEk')))} /></label>
              <label className="toggle"><input type="checkbox" checked={!!b.nefesDoldur} onChange={(e: { target: { checked: boolean } }) => faz(i, (x) => (e.target.checked ? { ...x, nefesDoldur: true } : without(x, 'nefesDoldur')))} /> {L.phase.recharge}</label>
            </div>
            <div className="form-row">
              <label>{L.phase.guard} <select aria-label={`${L.phase.guard} ${i + 2}`} value={b.buyusuzSilah ?? ''} onChange={(e: { target: { value: string } }) => faz(i, (x) => (e.target.value === '' ? without(x, 'buyusuzSilah') : { ...x, buyusuzSilah: e.target.value as FazBlock['buyusuzSilah'] }))}>
                <option value="">{L.phase.keep}</option><option value="yok">{L.phase.off}</option><option value="direnc">{L.guardOpts.direnc}</option><option value="bagisik">{L.guardOpts.bagisik}</option></select></label>
              <label>{L.phase.spellImm} <select aria-label={`${L.phase.spellImm} ${i + 2}`} value={b.buyuSeviyeBagisik === undefined ? '' : b.buyuSeviyeBagisik === null ? 'off' : String(b.buyuSeviyeBagisik)}
                onChange={(e: { target: { value: string } }) => faz(i, (x) => (e.target.value === '' ? without(x, 'buyuSeviyeBagisik') : { ...x, buyuSeviyeBagisik: e.target.value === 'off' ? null : Number(e.target.value) }))}>
                <option value="">{L.phase.keep}</option><option value="off">{L.phase.off}</option>{Array.from({ length: 10 }, (_v, n) => <option key={n} value={n}>{L.spellImmOpt(n)}</option>)}</select></label>
              <label>{L.phase.note} <input aria-label={`${L.phase.note} ${i + 2}`} value={b.not?.tr ?? ''} maxLength={120} onChange={(e: { target: { value: string } }) => faz(i, (x) => (e.target.value ? { ...x, not: { tr: e.target.value, en: e.target.value } } : without(x, 'not')))} /></label>
            </div>
            <GorselSec label={`${L.phase.image} ${i + 2}`} value={b.gorsel} onError={props.onError} onChange={(v) => faz(i, (x) => (v ? { ...x, gorsel: v } : without(x, 'gorsel')))} />
            <button className="ghost" onClick={() => set((x) => ({ ...x, fazlar: x.fazlar.filter((_b, j) => j !== i) }))}>{L.phase.remove}</button>
          </div>
        ))}
        {k.fazlar.length < FAZ_MAX && (
          <button className="ghost" onClick={() => set((x) => {
            const prev = x.fazlar.at(-1)?.esik ?? 1;
            return { ...x, fazlar: [...x.fazlar, { esik: Math.max(0.05, Math.round(prev * 50) / 100) }] };
          })}>{L.phase.add}</button>
        )}
      </Bolum>

      <Bolum id="yetenek" acik={!narrow}>
        {yetenekler.length === 0 ? <small className="mute">{L.ability.none}</small> : <>
          <small className="mute">{L.ability.hint}</small>
          <ul className="at-abl">
            {yetenekler.map((y) => (
              <li key={y.anahtar}><label className="toggle"><input type="checkbox" checked={!k.kapali.includes(y.anahtar)}
                onChange={(e: { target: { checked: boolean } }) => set((x) => ({ ...x, kapali: toggle(x.kapali, y.anahtar, !e.target.checked) }))} /> {y.ad} <small className="mute">{L.ability.kinds[y.tur]}</small></label></li>
            ))}
          </ul>
        </>}
      </Bolum>

      {sorunlar.length > 0 && <ul className="problems">{sorunlar.map((s, i) => <li key={i}>{sorunMetni(s)}</li>)}</ul>}
      <div className="form-row at-actions">
        <button disabled={sorunlar.length > 0} onClick={props.onSave}>{L.save}</button>
        <button className="ghost" onClick={props.onCancel}>{L.cancel}</button>
      </div>
    </div>
  );
}

type Kip = { tur: 'liste' } | { tur: 'sablon' } | { tur: 'duzen'; draft: KayitliCanavar };

export default function BossAtolye(props: { onClose: () => void; onChanged: () => void; onPick?: (id: string) => void; picked?: Readonly<Record<string, number>> }) {
  const L = U();
  const [list, setList] = useState<KayitliCanavar[] | null>(null);
  const [kip, setKip] = useState<Kip>({ tur: 'liste' });
  useGeri(true, () => (kip.tur === 'liste' ? props.onClose() : setKip({ tur: 'liste' })), GERI.pencere);
  const [query, setQuery] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; bad?: boolean; lines?: string[] } | null>(null);
  const reload = () => { void canavarlarimYukle().then(setList); };
  useEffect(reload, []);
  const changed = () => { reload(); props.onChanged(); };
  const sablonList = useMemo(() => sablonlar(), []);
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? sablonList.filter((m) => m.name.toLowerCase().includes(q) || m.id.includes(q)) : sablonList;
  }, [query, sablonList]);
  const SHOW = 40;

  const save = async (k: KayitliCanavar) => {
    const err = await canavarKaydet({ ...k, ad: k.ad.trim() });
    if (err) { setMsg({ text: depoMetni(err), bad: true }); return; }
    setMsg({ text: L.saveOk(k.ad.trim()) });
    setKip({ tur: 'liste' });
    changed();
  };
  const del = async (k: KayitliCanavar) => {
    const err = await canavarSil(k.id);
    setConfirm(null);
    setMsg(err ? { text: depoMetni(err), bad: true } : { text: L.deleted(k.ad) });
    changed();
  };
  const ice = async (file: File) => {
    if (file.size > PAKET_BOYUT_MAX) { setMsg({ text: L.importErrors.boyut as string, bad: true }); return; }
    const r = paketOku(await file.text(), canavarlarimKimlikleri(), newId);
    if (!r.ok) {
      const e = L.importErrors[r.hata ?? 'json'];
      setMsg({ text: typeof e === 'function' ? e(PAKET_CANAVAR_MAX) : e ?? '', bad: true });
      return;
    }
    let n = 0;
    const lines = r.atlanan.map((a) => L.skipped(a.sira, a.ad, a.sorun.map(sorunMetni).join(' ')));
    for (const k of r.kayitlar) {
      const err = await canavarKaydet(k);
      if (err) lines.push(`${k.ad}: ${depoMetni(err)}`);
      else n++;
    }
    setMsg({ text: L.importDone(n, r.atlanan.length, r.yeniKimlik), bad: lines.length > 0, lines });
    changed();
  };

  return (
    <div className="boss-atolye panel" role="dialog" aria-label={L.title}>
      <div className="at-top">
        <h3>{L.title}</h3>
        <button className="ghost" onClick={props.onClose}>{L.close}</button>
      </div>
      {msg && <div className={msg.bad ? 'error at-msg' : 'at-msg'} role="status">{msg.text}{msg.lines?.length ? <ul>{msg.lines.map((l, i) => <li key={i}>{l}</li>)}</ul> : null}</div>}

      {kip.tur === 'liste' && (
        <>
          <div className="form-row at-actions">
            <button onClick={() => { setQuery(''); setKip({ tur: 'sablon' }); }}>{L.newFromTemplate}</button>
            <button className="ghost" onClick={() => setKip({ tur: 'duzen', draft: bosKayit(`ozel-${newId()}`, t().gm.custom.defaultAttack) })}>{L.newBlank}</button>
            <button className="ghost" disabled={!list?.length} onClick={() => list && indir(L.fileName, paketYaz(L.packName, list))}>{L.export}</button>
            <label className="button ghost at-import">{L.import}
              <input type="file" accept="application/json,.json" aria-label={L.import} onChange={(e: { target: { files: FileList | null; value: string } }) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void ice(f);
              }} /></label>
          </div>
          <h4>{L.saved(list?.length ?? 0)}</h4>
          {list && list.length === 0 && <p className="mute">{L.savedEmpty}</p>}
          {list?.map((k) => (
            <div className="monster-row at-row" key={k.id}>
              <span>{k.gorsel && <img src={k.gorsel} alt="" width={28} height={28} />}<b>{k.ad}</b> <small>CR {k.cr ?? kayitCr(k)?.cr ?? '?'} · HP {k.hp} · AC {k.ac}{k.fazlar.length ? ` · ${k.fazlar.length + 1}F` : ''}
                {props.picked?.[k.id] ? ` · ${L.inBattle}` : ''}</small></span>
              <span className="at-row-btns">
                {props.onPick && <button onClick={() => props.onPick?.(k.id)}>{L.addToBattle}</button>}
                <button className="ghost" onClick={() => setKip({ tur: 'duzen', draft: JSON.parse(JSON.stringify(k)) as KayitliCanavar })}>{L.edit}</button>
                <button className="ghost" onClick={() => setKip({ tur: 'duzen', draft: kopyala(k, `ozel-${newId()}`, L.copyName(k.ad)) })}>{L.copy}</button>
                <button className="ghost" onClick={() => indir(`${L.fileName}-${k.ad.replace(/[^\p{L}\p{N}-]+/gu, '-')}`, paketYaz(k.ad, [k]))}>{L.exportOne}</button>
                {confirm === k.id
                  ? <span className="confirm"><button className="danger" onClick={() => void del(k)}>{L.confirmDel}</button><button className="ghost" onClick={() => setConfirm(null)}>{L.cancel}</button></span>
                  : <button className="ghost" aria-label={L.delAria(k.ad)} onClick={() => setConfirm(k.id)}>{L.del}</button>}
              </span>
            </div>
          ))}
          <small className="mute">{L.storageNote}</small>
        </>
      )}

      {kip.tur === 'sablon' && (
        <div className="at-template">
          <label>{L.template} <input type="search" aria-label={L.search} placeholder={L.search} value={query} onChange={(e: { target: { value: string } }) => setQuery(e.target.value)} /></label>
          <small className="mute">{L.templateHint}</small>
          {hits.length === 0 && <p className="mute">{L.noMatch}</p>}
          {hits.slice(0, SHOW).map((m) => (
            <div className="monster-row" key={m.id}>
              <span><b>{m.name}</b> <small>CR {m.cr} · HP {m.hp} · AC {m.ac}</small></span>
              <button aria-label={`${L.pick}: ${m.name}`} onClick={() => setKip({ tur: 'duzen', draft: sablondanKayit(m, `ozel-${newId()}`) })}>{L.pick}</button>
            </div>
          ))}
          {hits.length > SHOW && <small className="mute">{L.more(hits.length - SHOW)}</small>}
          <button className="ghost" onClick={() => setKip({ tur: 'liste' })}>{L.back}</button>
        </div>
      )}

      {kip.tur === 'duzen' && (
        <Duzenleyici draft={kip.draft} onError={(text) => setMsg({ text, bad: true })}
          set={(f) => setKip((x) => (x.tur === 'duzen' ? { tur: 'duzen', draft: f(x.draft) } : x))}
          onSave={() => void save(kip.draft)} onCancel={() => setKip({ tur: 'liste' })} />
      )}
    </div>
  );
}
