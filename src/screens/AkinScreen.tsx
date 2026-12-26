/**
 * Görev AKIN: Game Master'sız savaş zinciri (tembel parça). Kurulum tek dokunuş (parti, zorluk ve uzunluk seçili gelir), savaş
 * arası (ödül, dinlenme, iksir, diriltme) ve sonuç. Kurallar yolculuk motorunda (`journey/engine.ts` koşu kipi), koşu akışı
 * `app/akinKosu.ts`; koşu karakterlerin kopyasıyla oynanır.
 */
import { useEffect, useRef, useState } from 'react';
import { useGeri } from '../app/geriTusu';
import { kusanmaTuru, tabanAdaylari } from '../rules/kusanma';
import { KusanmaPaneli } from '../ui/KusanmaPaneli';
import { kusanmaDegeri } from '../ui/kusanmaMetni';
import { autoShortRestDice, currentStop, isFinalStop, longRestBlock, shortRestsLeft } from '../journey/engine';
import { AKIN_UZUNLUKLAR, AKIN_ZORLUKLAR, partiSeviyesi, type AkinUzunluk, type AkinZorluk } from '../journey/akin';
import { AKIN_BANTLAR, AKIN_BIYOMLAR, TABLO_ZORLUKLAR, akinBul, oynananSavaslar, partiBandi, referansSeviyesi, tabloAyari, type TabloZorluk } from '../journey/akinTablo';
import { deneme, diriltenler, kazanilan, kosuUzunKalan, savasNo, savasSayisi } from '../journey/kosu';
import type { JourneyCommand, JourneyMember, JourneyPrize, JourneyState, JourneyStop } from '../journey/types';
import { akinBaslat, akinOturumu, yoldasYerleri, type KosuSecimi } from '../app/akinBattle';
import { HAZIR_SEVIYELER, HAZIR_VARSAYILAN, hazirParti } from '../app/akinHazir';
import { KARISIK, akinDereceleri, dereceAnahtari, malekDerecesi, tabloDereceAnahtari } from '../app/akinDerece';
import { MALEK, MALEK_SIRA, MALEK_TEKLIF_HARITA } from '../app/malekKosusu';
import { akinKomut, ekOdulEsyalari, enAzZafer, esyaAdaylari, esyaHakki, esyaVer, gucluYoldasli, kazanilanEsyalar, kosuKarakterleri, savasSonu } from '../app/akinKosu';
import { durakGorevi } from '../app/akinGorev';
import { alabilenler, iksirAlabilenler } from '../app/akinOdul';
import { ayirAkin, clearAkin, clearAkinSavas, loadAkin, loadAkinSavas, saveAkin, saveAkinSavas, type AkinKayit } from '../app/akinSave';
import { themeLabel } from '../app/diceUnlock';
import { MAX_PARTY, MAX_ROSTER } from '../app/limits';
import { savedBattleActive } from '../app/saveKey';
import { yoldasAdi, yoldasCanavari, yoldasGuclu, yoldasKarti } from '../app/yoldas';
import { monsterAvatar, sheetAvatar } from '../battle/avatar';
import { items, type Item } from '../data';
import akin from '../../data/akin.json';
import { getLang, t } from '../i18n';
import { motorText } from '../ui/motorText';
import { getMap } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import { aktifMi } from '../rules/kadro';
import { uyelikleriOf } from '../rules/odaUyeligi';
import { kosuYoldasi } from '../rules/yoldas';
import { AvatarBadge } from '../ui/Avatar';
import { sheetClassLevel } from '../ui/classLabel';
import { itemSummary } from '../ui/equipmentText';
import { kapsamMetni } from '../ui/takmaMetni';
import { describeTr, gucYazisi } from '../ui/trDesc';
import { reducedMotion } from '../ui/effectsSetting';
import { IconCrown, IconOnslaught } from '../ui/icons';
import type { Session } from '../ui/session';
import { YoldasDugmesi } from '../ui/YoldasDugmesi';
import { YoldasUyarisi } from '../ui/YoldasPanel';
import { AkinKarti } from './akin/AkinKarti';
import { BantSecimi, Secim } from './akin/BantSecimi';
import './akin.css';

const BASE = import.meta.env.BASE_URL;
const yeniTohum = () => Math.floor(Math.random() * 0x7fffffff);

/** Görev HAZIR-24: kurulumdaki seçim (yeni karakter yaratılıp dönülünce kaldığı yer). */
export interface AkinSecimi { biyom: string; bant: number | null; zorluk: TabloZorluk }

export function AkinScreen(props: {
  characters: SavedCharacter[]; onBack: () => void; onBattle: (s: Session, restored: boolean) => void; onUpdateCharacters: (list: SavedCharacter[]) => void;
  /** Savaş ekranından dönen oturum (kayıt yazılamadıysa da kaybolmasın). */
  donen?: Session | null;
  /** Görev HAZIR-24: koşunun istediği seviyeyle yeni karakter. */ onYeni?: (seviye: number, secim: AkinSecimi) => void; secim?: AkinSecimi;
}) {
  const A = t().akin;
  const [ilk] = useState(loadAkin);
  const [bozuk, setBozuk] = useState(ilk === 'bozuk');
  const [kayit, setKayit] = useState<AkinKayit | null>(ilk === 'bozuk' ? null : ilk);
  const [error, setError] = useState<string | null>(null);
  const savas = useRef<Session | null>(props.donen ?? null);
  const yaz = (k: AkinKayit) => { saveAkin(k); setKayit(k); setError(null); };

  // Durağın savaşı: ekrandan dönen ya da kayıttaki. Bitmişse koşuya bir kez işlenir (durak bitince yeniden işlenmez).
  useEffect(() => {
    if (!kayit || kayit.ek.savas !== kayit.state.stop) return;
    const s = savas.current ?? loadAkinSavas();
    savas.current = s;
    if (s?.state.status !== 'finished') return;
    const k = savasSonu(kayit, s.state, Math.random);
    savas.current = null;
    clearAkinSavas();
    yaz(k);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = (cmd: JourneyCommand): AkinKayit | null => {
    const r = akinKomut(kayit, cmd, Math.random);
    if (!r.ok) { setError(r.error); return null; }
    yaz(r.kayit);
    return r.kayit;
  };
  /** Durağın savaşını açar; süren savaş varsa ona döner. */
  const savasa = (k: AkinKayit) => {
    const suren = k.ek.savas === k.state.stop ? savas.current ?? loadAkinSavas() : null;
    const s = suren ?? akinOturumu(k.state);
    if (!s) return;
    if (!suren) { saveAkinSavas(s); yaz({ ...k, ek: { ...k.ek, savas: k.state.stop } }); }
    props.onBattle(s, !!suren);
  };
  const sifirla = () => { clearAkin(); savas.current = null; setKayit(null); setBozuk(false); setError(null); };

  return (
    <div className="menu-screen">
      <main className="app akin">
        <header><h1>{A.title}{kayit && <small data-testid="akin-biyom-adi"> · {kosuAdi(kayit.state)}</small>}</h1><button type="button" className="ghost" onClick={props.onBack}>{t().common.home}</button></header>
        {bozuk ? (
          <section className="panel akin-son"><p role="alert">{A.broken}</p><button type="button" onClick={() => { ayirAkin(); sifirla(); }}>{A.clear}</button></section>
        ) : !kayit ? (
          <Kurulum characters={props.characters.filter(aktifMi)} {...(props.secim ? { secim: props.secim } : {})} {...(props.onYeni && props.characters.length < MAX_ROSTER ? { onYeni: props.onYeni } : {})} onUpdate={(c) => props.onUpdateCharacters(props.characters.map((x) => (x.id === c.id ? c : x)))} onStart={(party, secim, hazir) => {
            const r = akinKomut(null, akinBaslat(party, secim, yeniTohum()), Math.random, hazir ? { hazir: true } : {});
            // Görev YOLDAS-SIGMA: ilk haritaya sığmayan yoldaş varsa savaştan önce partinin ekranı (uyarı üyenin yanında).
            if (!r.ok) setError(r.error);
            else if (Object.values(yoldasYerleri(r.kayit.state)).includes('bekler')) yaz(r.kayit);
            else savasa(r.kayit);
          }} />
        ) : kayit.state.result ? (
          <Sonuc kayit={kayit} characters={props.characters} onAgain={sifirla} onBack={props.onBack} onGive={(itemId, karakterId) => {
            const r = esyaVer(kayit, props.characters, itemId, karakterId);
            if (r) { yaz(r.kayit); props.onUpdateCharacters(r.characters); }
          }} />
        ) : (
          <Ara kayit={kayit} run={run} onFight={savasa} onAbandon={sifirla} />
        )}
        {error && <p className="error" role="alert">{motorText(error)}</p>}
      </main>
    </div>
  );
}

const haritaAdi = (mapId?: string): string => { try { return mapId ? t().gm.mapInfo[mapId]?.name ?? getMap(mapId).name : ''; } catch { return ''; } };
const biyomAdi = (id: string = KARISIK): string => t().akin.biome[id] ?? id;
const gorevAdi = (stop: JourneyStop | undefined): string => { try { return durakGorevi(stop)?.ad[getLang()] ?? ''; } catch { return ''; } };
const GOREV_BASLIK = { tamam: 'done', yapilmadi: 'notDone', basarisiz: 'failed' } as const;
const malekMi = (j: JourneyState): boolean => j.route.kosu?.ozel === MALEK;
const kosuAdi = (j: JourneyState): string => { const k = j.route.kosu, ad = biyomAdi(malekMi(j) ? MALEK : k?.biyom); return k?.bant ? `${ad} · ${j.route.name[getLang()]}` : ad; };
const zorlukAdi = (j: JourneyState): string => t().home.akinDiff[j.route.kosu?.zorluk ?? j.difficulty] ?? '';
/** Malek Koşusu'nun derecesi: "5/7" ya da "7/7 · 2. deneme". */
const malekDerece = (): string => {
  const d = malekDerecesi(), n = MALEK_SIRA.length;
  return !d ? '' : d.kazanilan >= n ? `${n}/${n} · ${t().akin.attempt(d.deneme)}` : `${d.kazanilan}/${n}`;
};

// ------------------------------------------------------------------ kurulum
function Kurulum(props: { secim?: AkinSecimi; onYeni?: (seviye: number, secim: AkinSecimi) => void; characters: SavedCharacter[]; onUpdate: (c: SavedCharacter) => void; onStart: (party: SavedCharacter[], secim: KosuSecimi, hazir: boolean) => void }) {
  const A = t().akin;
  const H = t().home;
  const [hazir, setHazir] = useState(props.characters.length === 0);
  const [secili, setSecili] = useState<string[]>(() => props.characters.slice(0, MAX_PARTY).map((c) => c.id));
  const [seviye, setSeviye] = useState(HAZIR_VARSAYILAN);
  const [zorluk, setZorluk] = useState<TabloZorluk>(props.secim?.zorluk ?? 'normal');
  const [uzunluk, setUzunluk] = useState<AkinUzunluk>(5);
  const [biyom, setBiyom] = useState(props.secim?.biyom ?? KARISIK);
  const [hazirlar] = useState(() => new Map<number, SavedCharacter[]>());
  const hazirlik = (lv: number) => { const l = hazirlar.get(lv) ?? hazirParti(lv); hazirlar.set(lv, l); return l; };
  const party = hazir ? hazirlik(seviye) : props.characters.filter((c) => secili.includes(c.id));
  // Görev AKIN-YOLDAS: yoldaş partinin seviyesine ve düşman ölçeğine girmez.
  const [savas] = useState(() => savedBattleActive());
  const yoldaslilar = party.flatMap((c) => { const y = kosuYoldasi(c), m = y && yoldasCanavari(y); return m ? [{ c, guclu: yoldasGuclu(m, c.sheet.level) }] : []; });
  const dereceler = akinDereceleri();
  const malek = biyom === MALEK;
  const malekEnIyi = malekDerece();
  const seviyeler = party.map((c) => c.sheet.level);
  const partininki = partiBandi(seviyeler);
  // Bant partinin seviyesiyle gelir; dokunulursa seçilen kalır.
  const [seciliBant, setBant] = useState<number | null>(props.secim?.bant ?? null);
  const bant = seciliBant ?? partininki;
  const kartlar = useRef<HTMLDivElement>(null);
  /** Biyom seçilince kartlar ekranın altında kalmasın (telefon). */
  const biyomSec = (id: string) => {
    setBiyom(id);
    if (id !== KARISIK && id !== MALEK) requestAnimationFrame(() => kartlar.current?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }));
  };
  const akini = biyom === KARISIK || malek ? undefined : akinBul(biyom, bant, zorluk);
  /** Yeni karaktere önerilen seviye: tablonun referans seviyesi, yoksa partinin ortalaması. */
  const oneri = akini ? referansSeviyesi(bant, zorluk) : seviyeler.length ? Math.round(seviyeler.reduce((a, b) => a + b, 0) / seviyeler.length) : 3;
  const savaslar = akini ? oynananSavaslar(akini) : [];
  // Kâbus yalnız tablo akınlarında.
  const karisikZorluk: AkinZorluk = zorluk === 'kabus' ? 'zor' : zorluk;
  const anahtar = (id: string) => (id === KARISIK ? dereceAnahtari(karisikZorluk, uzunluk) : tabloDereceAnahtari(id, bant, zorluk));
  const sayi = (id: string) => { const a = id === KARISIK ? undefined : akinBul(id, bant, zorluk); return a ? oynananSavaslar(a).length : uzunluk; };
  const n = dereceler[anahtar(biyom)] ?? 0;
  const derece = malek ? malekEnIyi : n ? `${n}/${sayi(biyom)}` : '';
  const ayar = akini ? { ...tabloAyari(savaslar.length), uzunluk: savaslar.length } : { ...akin.dinlenme, yenilgiEnAzZafer: akin.kosuSonu.yenilgiEnAzZafer, ekOdul: true, uzunluk: akin.kosuSonu.ekOdulUzunluk };
  const secim: KosuSecimi = malek ? { tur: 'malek' } : akini ? { tur: 'tablo', biyom, bant, zorluk } : { tur: 'karisik', zorluk: karisikZorluk, uzunluk };
  return (
    <section className="panel akin-kurulum">
      <p className="akin-giris">{A.intro}</p>
      <div className="akin-satir">
        <h2>{A.party}{!hazir && <small> {A.count(party.length, MAX_PARTY)}</small>}</h2>
        {props.characters.length > 0 && (
          <Secim label={A.party} value={hazir} options={[[false, A.mine], [true, A.ready]]} onPick={setHazir} />
        )}
      </div>
      {props.characters.length === 0 && <p className="mute">{A.noMine}</p>}
      {hazir && <Secim label={A.level} value={seviye} options={HAZIR_SEVIYELER.map((n) => [n, String(n)])} onPick={setSeviye} show />}
      <div className="akin-kadro">
        {(hazir ? party : props.characters).map((c) => {
          const on = hazir || secili.includes(c.id);
          const odalar = uyelikleriOf(c);
          return (
            <div key={c.id} className="akin-uye-kutu">
            <button type="button" className={`akin-uye${on ? ' on' : ''}`} aria-pressed={on} disabled={hazir}
              onClick={() => setSecili((l) => (l.includes(c.id) ? l.filter((x) => x !== c.id) : l.length < MAX_PARTY ? [...l, c.id] : l))}>
              <AvatarBadge avatar={sheetAvatar(c.sheet)} size={44} />
              <span><strong>{c.sheet.name || t().common.unnamed}</strong><small>{sheetClassLevel(c.sheet)}</small></span>
            </button>
            {!hazir && <YoldasDugmesi c={c} kosu onUpdate={props.onUpdate} kapali={savas ? t().yoldas.savas : null} kilit={odalar.length ? t().yoldas.oda(odalar.map((x) => x.ad).join(', ')) : null} />}
            </div>
          );
        })}
      </div>
      {props.onYeni && props.characters.length < MAX_PARTY && (!hazir || props.characters.length === 0) && <button type="button" className="akin-yeni" data-testid="akin-yeni" onClick={() => props.onYeni?.(oneri, { biyom, bant: seciliBant, zorluk })}>{A.yeniKarakter(oneri)}</button>}
      {hazir && props.characters.length > 0 && <p className="mute">{A.readyNote}</p>}
      {yoldaslilar.length > 0 && <p className="mute">{A.companionNote}</p>}
      <div className="akin-nerede">
        <h2>{A.where}</h2>
        <div className="akin-biyomlar" role="radiogroup" aria-label={A.where}>
          {[KARISIK, ...AKIN_BIYOMLAR.map((b) => b.id)].map((id) => {
            const d = dereceler[anahtar(id)];
            return (
              <button key={id} type="button" role="radio" aria-checked={biyom === id} data-testid={`akin-biyom-${id}`} className={`akin-biyom ${id}${biyom === id ? ' on' : ''}`} onClick={() => biyomSec(id)}>
                <img src={`${BASE}akin/${id}.webp`} alt="" draggable={false} />
                <span><strong>{biyomAdi(id)}</strong>{d ? <small aria-label={A.best(`${d}/${sayi(id)}`)}>{d}/{sayi(id)}</small> : null}</span>
              </button>
            );
          })}
          <button type="button" role="radio" aria-checked={malek} data-testid="akin-biyom-malek" className={`akin-biyom malek${malek ? ' on' : ''}`} onClick={() => setBiyom(MALEK)}>
            <img src={`${BASE}akin/malek.webp`} alt="" draggable={false} />
            <span><span><strong>{biyomAdi(MALEK)}</strong><em>{A.malek.warn}</em></span>{malekEnIyi && <small aria-label={A.best(malekEnIyi)}>{malekEnIyi}</small>}</span>
          </button>
        </div>
        {!akini && <p className="mute">{malek ? A.malek.note : A.mixedNote}</p>}
      </div>
      {akini && (
        <div className="akin-tablolar" ref={kartlar}>
          <h2>{biyomAdi(biyom)}</h2>
          <BantSecimi bant={bant} seviyeler={seviyeler} onPick={setBant} />
          <div className="akin-kartlar" role="radiogroup" aria-label={A.pickRun}>
            {TABLO_ZORLUKLAR.map((z) => {
              const a = akinBul(biyom, bant, z);
              return a && <AkinKarti key={z} akin={a} secili={z === zorluk} derece={dereceler[tabloDereceAnahtari(biyom, bant, z)] ?? 0} onPick={() => setZorluk(z)} />;
            })}
          </div>
        </div>
      )}
      {!malek && !akini && <Secim label={A.difficulty} value={karisikZorluk} options={AKIN_ZORLUKLAR.map((z) => [z, H.akinDiff[z] ?? z])} onPick={setZorluk} show />}
      {!malek && !akini && <Secim label={A.length} value={uzunluk} options={AKIN_UZUNLUKLAR.map((u) => [u, A.battles(u)])} onPick={setUzunluk} show />}
      {yoldaslilar.some((x) => x.guclu) && <div className="akin-uyari" data-testid="akin-guclu-yoldas">{yoldaslilar.map((x) => <YoldasUyarisi key={x.c.id} c={x.c} kosu />)}<p>{A.companionStrong}</p></div>}
      <button type="button" className="akin-ana" data-testid="akin-basla" disabled={party.length === 0} onClick={() => props.onStart(party, secim, hazir)}>
        <IconOnslaught size={24} /><span>{A.start}</span>
      </button>
      <p className="akin-derece">{party.length === 0 ? A.pickOne : derece ? A.best(derece) : A.noBest}</p>
      <p className="mute">{malek ? A.malek.rules : A.rules(ayar.kisa, ayar.uzun)}{malek ? !hazir && ` ${A.malek.itemRule}` : !hazir && ` ${A.itemRule(ayar.yenilgiEnAzZafer, ayar.ekOdul ? ayar.uzunluk : 0)}`}</p>
    </section>
  );
}

// ------------------------------------------------------------------ savaş arası
function Yol({ j }: { j: JourneyState }) {
  const A = t().akin;
  const n = kazanilan(j);
  return (
    <ol className="akin-yol" aria-label={A.track}>
      {j.route.stops.filter((s) => s.kind === 'battle').map((s, i) => {
        const durum = i < n ? 'gecti' : i === n && j.result === 'lost' && !j.kosu?.teklif ? 'dustu' : i === n && !j.result ? 'simdi' : '';
        return <li key={s.id} className={`${durum}${s.boss ? ' boss' : ''}`} aria-current={durum === 'simdi' ? 'step' : undefined} aria-label={`${A.stop(i + 1, savasSayisi(j))}${s.boss ? `, ${A.boss}` : ''}`}>{s.boss ? <IconCrown size={18} /> : i + 1}</li>;
      })}
    </ol>
  );
}

function Ara(props: { kayit: AkinKayit; run: (c: JourneyCommand) => AkinKayit | null; onFight: (k: AkinKayit) => void; onAbandon: () => void }) {
  const A = t().akin;
  const j = props.kayit.state;
  const [birak, setBirak] = useState(false);
  useGeri(birak, () => setBirak(false));
  const stop = currentStop(j);
  const malek = malekMi(j);
  const oduller = j.kosu?.oduller ?? [];
  const sonraki = j.route.stops[j.stop + 1];
  const teklif = !!stop?.teklif && !j.stopDone;
  const G = t().goals.mission;
  // Görev YOLDAS-SIGMA: sıradaki savaşın gerçek kurulumundan (ekran çizildikten sonra); süren savaşta yok.
  const [yerler, setYerler] = useState<ReturnType<typeof yoldasYerleri>>({});
  const suruyor = props.kayit.ek.savas === j.stop && !j.stopDone;
  useEffect(() => { setYerler({}); if (suruyor || !j.party.some((m) => m.yoldas)) return; const z = window.setTimeout(() => setYerler(yoldasYerleri(j)), 0); return () => window.clearTimeout(z); }, [j, suruyor]);
  const gorev = gorevAdi(stop);
  const gorevi = stop && j.stopDone ? j.kosu?.gorevler?.[stop.id] : undefined;
  const sonrakiGorev = gorevAdi(sonraki);
  return (
    <>
      <section className="panel akin-durum">
        <Yol j={j} />
        {teklif ? null : j.stopDone ? <h2>{gorevi === 'basarisiz' ? A.passed(kazanilan(j)) : A.won(kazanilan(j))}</h2>
          : <h2>{A.stop(savasNo(j), savasSayisi(j))}{malek ? ` · ${stop?.name[getLang()] ?? ''}` : stop?.boss ? ` · ${A.boss}` : ''}<small> {haritaAdi(stop?.harita?.mapId)}{malek && stop?.boss ? ` · ${A.attempt(deneme(j))}` : ''}</small></h2>}
        {teklif && <Teklif j={j} onAnswer={(kabul) => { const k = props.run({ type: 'answer_offer', kabul }); if (k && !kabul) props.onFight(k); }} onFinish={() => props.run({ type: 'finish_run' })} />}
        {gorev && (gorevi
          ? <div className="akin-gorev" data-testid="akin-gorev" data-hal={gorevi}><strong>{gorevi === 'tamam' ? '✓' : '✗'} {G[GOREV_BASLIK[gorevi]]}</strong> {gorev}<small>{G.reward[gorevi]}</small></div>
          : !j.stopDone && <div className="akin-gorev" data-testid="akin-gorev"><strong>⚑ {A.missionNext(gorev)}</strong><small>{A.missionNote}</small></div>)}
        {!j.stopDone && !teklif && (
          <button type="button" className="akin-ana" data-testid="akin-savas" onClick={() => props.onFight(props.kayit)}>
            <IconOnslaught size={24} /><span>{props.kayit.ek.savas === j.stop ? A.back : A.fight}</span>
          </button>
        )}
      </section>
      {j.stopDone && oduller.length > 0 && <Oduller key={j.stop} j={j} oduller={oduller} onPick={(index, memberId, yoldas) => props.run({ type: 'pick_prize', index, ...(memberId ? { memberId } : {}), ...(yoldas ? { yoldas } : {}) })} />}
      <section className="panel">
        <h2>{A.partyTitle}</h2>
        <div className="akin-parti">{j.party.map((m) => <Uye key={m.id} j={j} m={m} yer={yerler[m.id]} run={props.run} />)}</div>
        {j.stopDone && !malek && (
          <div className="akin-dinlen">
            <button type="button" disabled={!shortRestsLeft(j)} onClick={() => props.run({ type: 'short_rest', dice: autoShortRestDice(j) })}>{A.shortRest(shortRestsLeft(j) ?? 0)}</button>
            <button type="button" disabled={longRestBlock(j) !== null} onClick={() => props.run({ type: 'long_rest' })}>{A.longRest(kosuUzunKalan(j))}</button>
          </div>
        )}
      </section>
      {j.stopDone && !isFinalStop(j) && (
        <div className="akin-devam">
          <button type="button" className="akin-ana" data-testid="akin-sonraki" disabled={oduller.length > 0} onClick={() => { const k = props.run({ type: 'advance' }); if (k && !sonraki?.dinlenme) props.onFight(k); }}>
            {sonraki?.dinlenme ? <><IconOnslaught size={24} /><span>{A.malek.rest}<small>{A.malek.restNote}</small></span></>
              : <>{sonraki?.boss ? <IconCrown size={24} /> : <IconOnslaught size={24} />}<span>{sonraki?.boss ? A.nextBoss : A.next}<small>{malek ? `${sonraki?.name[getLang()] ?? ''} · ` : ''}{haritaAdi(sonraki?.harita?.mapId)}</small>{sonrakiGorev && <small>⚑ {A.missionNext(sonrakiGorev)}</small>}</span></>}
          </button>
          {sonrakiGorev && <p className="akin-gorev"><small>{A.missionNote}</small></p>}
          {oduller.length > 0 && <p className="mute">{A.prizeFirst}</p>}
        </div>
      )}
      {!(teklif && deneme(j) > 1) && <p className="akin-birak">
        {birak
          ? <><span>{A.abandonAsk}</span> <button type="button" className="danger" onClick={props.onAbandon}>{A.abandonYes}</button> <button type="button" className="ghost" onClick={() => setBirak(false)}>{t().common.cancel}</button></>
          : <button type="button" className="ghost" onClick={() => setBirak(true)}>{A.abandon}</button>}
      </p>}
    </>
  );
}

/** Malek Koşusu: Kara Malek'in teklifi. Kabul koşuyu bitirdiği için bir kez daha sorulur; Kara'ya yenilmiş parti burada bitirebilir. */
function Teklif(props: { j: JourneyState; onAnswer: (kabul: boolean) => void; onFinish: () => void }) {
  const A = t().akin;
  const M = A.malek;
  const [sor, setSor] = useState<'kabul' | 'bitir' | null>(null);
  useGeri(sor !== null, () => setSor(null));
  const n = deneme(props.j);
  const skor = `${kazanilan(props.j)}/${savasSayisi(props.j)}`;
  return (
    <div className="akin-teklif" data-testid="akin-teklif">
      <div className="akin-sahne">
        <img src={`${BASE}maps/malek/${MALEK_TEKLIF_HARITA}-v2.webp`} alt="" draggable={false} />
        <img className="kara" src={`${BASE}boss/malek-kara.webp`} alt={currentStop(props.j)?.name[getLang()] ?? ''} draggable={false} />
        <small>{haritaAdi(MALEK_TEKLIF_HARITA)}</small>
      </div>
      <h2>{M.offerTitle}</h2>
      {n > 1 && <p className="akin-donus" data-testid="akin-deneme">{M.returned(n)}</p>}
      <p>{M.scene}</p>
      <blockquote>{M.speech}</blockquote>
      <p className="mute">{M.choice}</p>
      {sor ? (
        <div className="akin-onay" role="group" aria-label={sor === 'kabul' ? M.accept : M.finish(skor)}>
          <p>{sor === 'kabul' ? M.acceptAsk(skor) : M.finishAsk(skor)}</p>
          <button type="button" className="akin-al" data-testid="akin-onayla" onClick={() => (sor === 'kabul' ? props.onAnswer(true) : props.onFinish())}>{sor === 'kabul' ? M.acceptYes : M.finishYes}</button>
          <button type="button" className="ghost" onClick={() => setSor(null)}>{t().common.cancel}</button>
        </div>
      ) : (
        <>
          <button type="button" className="akin-ana" data-testid="akin-ret" onClick={() => props.onAnswer(false)}><IconCrown size={24} /><span>{M.refuse}<small>{M.refuseNote(A.attempt(n))}</small></span></button>
          <button type="button" data-testid="akin-kabul" onClick={() => setSor('kabul')}>{M.accept}</button>
          {n > 1 && <button type="button" className="ghost" data-testid="akin-bitir" onClick={() => setSor('bitir')}>{M.finish(skor)}</button>}
        </>
      )}
    </div>
  );
}

/** Eşyanın ne yaptığı: katalog eşyasında güçlerinin metni (İngilizcede hepsi çevriliyse), yoksa etki özeti ve açıklaması. */
export function esyaAciklama(it: Item): string {
  const kd = kusanmaTuru(it) ? kusanmaDegeri(it, tabanAdaylari(it).length === 1 ? tabanAdaylari(it)[0] as string : null) : '';
  const kim = kapsamMetni(it);
  const deger = (kd ? `${kd}. ` : '') + (kim ? `${kim}. ` : '');
  const yazi = (it.katalog?.ozellikler ?? []).filter((o) => o.durum === 'calisir').map((o) => gucYazisi(o, getLang()));
  const guc = getLang() === 'tr' || yazi.every((g) => !g.tr) ? yazi.map((g) => g.metin).join(' ') : '';
  const uyum = it.attunement ? ` ${t().equip.attunement}.` : '';
  if (guc) return `${deger}${guc}${uyum}`;
  const ozet = itemSummary(it, !!kd);
  const metin = describeTr('esya', it.id);
  return deger + (!metin || ozet.includes(metin) ? ozet : `${ozet}. ${metin}`);
}

const Ikon = ({ id }: { id: string }) => <img className="akin-ikon" src={`${BASE}esya/kucuk/${id}.webp`} alt="" draggable={false} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />;

function Oduller(props: { j: JourneyState; oduller: JourneyPrize[]; onPick: (index: number, memberId?: string, yoldas?: true) => void }) {
  const A = t().akin;
  const [acik, setAcik] = useState<number | null>(null);
  const party = props.j.party;
  const esya = (p: JourneyPrize): Item | undefined => (p.tur === 'esya' || p.tur === 'iksir' ? items.find((i) => i.id === p.id) : undefined);
  const kime = (p: JourneyPrize): JourneyMember[] => {
    const it = esya(p);
    return p.tur === 'diriltme' ? party.filter((m) => m.status.dead) : p.tur === 'iksir' ? iksirAlabilenler(party, p.ad) : it ? alabilenler(party, it) : [];
  };
  return (
    <section className="panel">
      <h2>{A.prizes}</h2>
      <div className="akin-oduller">
        {props.oduller.map((p, i) => {
          const it = esya(p);
          const on = acik === i;
          return (
            <div key={i} className={`akin-odul ${p.tur}${on ? ' on' : ''}`}>
              <button type="button" aria-expanded={on} data-testid={`akin-odul-${p.tur}`} onClick={() => setAcik(on ? null : i)}>
                {it ? <Ikon id={it.id} /> : <span className="akin-ikon sembol" aria-hidden="true">{p.tur === 'kisa' ? '⛺' : '✚'}</span>}
                <span><small>{A.prizeKind[p.tur]}</small><strong>{it?.name ?? (p.tur === 'kisa' ? A.prizeRest : A.prizeRevive)}</strong>
                  <span className="akin-aciklama">{it ? esyaAciklama(it) : p.tur === 'kisa' ? A.prizeRestDesc : A.prizeReviveDesc}</span></span>
              </button>
              {on && (
                <div className="akin-kime">
                  {p.tur === 'kisa'
                    ? <button type="button" className="akin-al" data-testid="akin-al" onClick={() => props.onPick(i)}>{A.take}</button>
                    : <><span>{p.tur === 'diriltme' ? A.reviveWho : A.toWhom}</span>{kime(p).map((m) => <button key={m.id} type="button" className="akin-al" data-testid="akin-al" onClick={() => props.onPick(i, m.id)}>{m.name}</button>)}
                      {p.tur === 'diriltme' && party.map((m) => m.yoldas?.olu && <button key={`y-${m.id}`} type="button" className="akin-al" data-testid="akin-al-yoldas" onClick={() => props.onPick(i, m.id, true)}>{A.companion(yoldasAdi(m.yoldas))}</button>)}</>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Uye(props: { j: JourneyState; m: JourneyMember; /** Yoldaşının sıradaki savaştaki yeri. */ yer?: YoldasYeri; run: (c: JourneyCommand) => AkinKayit | null }) {
  const A = t().akin;
  const { j, m } = props;
  const [acik, setAcik] = useState(false);
  const max = fullStatus(m.sheet);
  const olu = !!m.status.dead;
  const slots = max.slots.map((n, i) => (n > 0 ? `${m.status.slots[i] ?? 0}/${n}` : '')).filter(Boolean).join(' · ');
  const iksirler = j.stopDone && !olu && m.status.hp < max.hp ? [...new Set(m.sheet.itemNames)].filter((n) => items.find((i) => i.name === n)?.use?.kind === 'heal') : [];
  return (
    <div className={`akin-kart${olu ? ' olu' : m.status.hp <= 0 ? ' baygin' : ''}`}>
      <AvatarBadge avatar={sheetAvatar(m.sheet)} size={44} />
      <div>
        <strong>{m.name}</strong> <small>{sheetClassLevel(m.sheet)}</small>
        <div className="akin-can" role="img" aria-label={olu ? A.dead : A.hp(m.status.hp, max.hp)}><span style={{ width: `${olu ? 0 : Math.round((100 * m.status.hp) / Math.max(1, max.hp))}%` }} /></div>
        <small>{olu ? A.dead : `${A.hp(m.status.hp, max.hp)}${m.status.hp <= 0 ? ` (${A.down})` : ''}`}{!olu && slots ? ` · ${A.slots(slots)}` : ''}{!olu && m.status.pactSlots !== undefined ? ` · ${A.pact(m.status.pactSlots)}` : ''}</small>
        {iksirler.map((n) => <button key={n} type="button" className="akin-kucuk" onClick={() => props.run({ type: 'drink_potion', memberId: m.id, item: n })}>{A.drink(n)}</button>)}
        {olu && j.stopDone && diriltenler(j.party).map((d) => (
          <button key={`${d.casterId}${d.spell}`} type="button" className="akin-kucuk" data-testid="akin-dirilt" onClick={() => props.run({ type: 'revive_spell', casterId: d.casterId, memberId: m.id, spell: d.spell })}>{A.revive(d.name, d.spell, d.slot)}</button>
        ))}
        {m.yoldas && <UyeYoldasi y={m.yoldas} sahipsiz={olu || m.status.hp <= 0} yer={props.yer} />}
        {/* Görev KUSANMA PR 2: savaş arasında kuşan / çıkar (savaş sürerken yalnız bakılır). */}
        <details className="akin-kusanma" data-testid="akin-kusanma" onToggle={(e: { currentTarget: { open: boolean } }) => setAcik(e.currentTarget.open)}>
          <summary>{t().builder.wiz.gearFold}</summary>
          {acik && <KusanmaPaneli sheet={m.sheet} kapali={j.stopDone ? null : A.equipLater} onIslem={(item, giy) => props.run({ type: 'equip_item', memberId: m.id, item, giy })} />}
        </details>
      </div>
    </div>
  );
}

/** Üyenin yoldaşı: jeton, ad, can; ölü ya da bekliyor (sahibi savaşamıyor, gövdesi sıradaki haritaya sığmıyor). */
type YoldasYeri = ReturnType<typeof yoldasYerleri>[string];
function UyeYoldasi({ y, sahipsiz, yer }: { y: NonNullable<JourneyMember['yoldas']>; sahipsiz: boolean; yer?: YoldasYeri }) {
  const A = t().akin, m0 = yoldasCanavari(y);
  if (!m0) return null;
  const m = yoldasKarti(m0), hp = Math.min(m.hp, y.hp ?? m.hp);
  return (
    <div className={`akin-yoldas${y.olu ? ' olu' : ''}`} data-testid="akin-yoldas">
      <AvatarBadge avatar={monsterAvatar(m)} size={32} />
      <div>
        <strong>{yoldasAdi(y)}</strong>
        <div className="akin-can" role="img" aria-label={y.olu ? A.dead : A.hp(hp, m.hp)}><span style={{ width: `${y.olu ? 0 : Math.round((100 * hp) / Math.max(1, m.hp))}%` }} /></div>
        <small>{y.olu ? A.dead : [A.hp(hp, m.hp), y.bitkinlik ? t().yoldas.bitkinlik(y.bitkinlik) : '', y.kaynak ? t().yoldas.hak : '', sahipsiz ? A.companionWaits : yer && yer !== 'bekler' ? A.companionTight(t().atolyeUi.sizes[yer] ?? yer) : ''].filter(Boolean).join(' · ')}</small>
        {!y.olu && !sahipsiz && yer === 'bekler' && <small className="warn yoldas-uyari" role="status" data-testid="akin-yoldas-bekler">⚠ {A.companionNoRoom(yoldasAdi(y))}</small>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ sonuç
function Sonuc(props: { kayit: AkinKayit; characters: SavedCharacter[]; onGive: (itemId: string, karakterId: string) => void; onAgain: () => void; onBack: () => void }) {
  const A = t().akin;
  const H = t().home;
  const { state: j, ek } = props.kayit;
  const all = savasSayisi(j);
  const malek = malekMi(j);
  const list = ek.hazir ? [] : kazanilanEsyalar(j);
  const ekList = ek.hazir ? [] : ekOdulEsyalari(j);
  const kendi = kosuKarakterleri(j, props.characters);
  const secim = (id: string, baslik: string, not: string, esyalar: Item[], verildi: AkinKayit['ek']['verildi']) => {
    const verilen = verildi ? items.find((i) => i.id === verildi.esya) : undefined;
    if (verildi && verilen) return <section className="panel" data-testid={id}><p className="akin-verildi"><Ikon id={verilen.id} />{A.kept(verildi.karakter, verilen.name)}</p></section>;
    if (!esyalar.length || !kendi.length) return null;
    return (
      <section className="panel" data-testid={id}>
        <h2>{baslik}</h2>
        <p className="mute">{not}{kendi.some((c) => uyelikleriOf(c).length > 0) ? ` ${A.keepRoom}` : ''}</p>
        <div className="akin-oduller">
          {esyalar.map((it) => {
            const kime = esyaAdaylari(j, props.characters, it);
            return (
              <div key={it.id} className="akin-odul on">
                <div className="akin-odul-bas"><Ikon id={it.id} /><span><strong>{it.name}</strong><span className="akin-aciklama">{esyaAciklama(it)}</span></span></div>
                <div className="akin-kime">{kime.length ? kime.map((c) => <button key={c.id} type="button" className="akin-al" data-testid="akin-ver" onClick={() => props.onGive(it.id, c.id)}>{c.sheet.name || t().common.unnamed}</button>) : <span>{A.keepNone}</span>}</div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };
  const dereceler = akinDereceleri();
  const { biyom, bant, zorluk } = j.route.kosu ?? {};
  const tablo = biyom && bant && zorluk ? { biyom, bant, zorluk } : null;
  const gorevler = j.route.stops.flatMap((s, i) => { const hal = j.kosu?.gorevler?.[s.id], ad = gorevAdi(s); return hal && ad ? [{ hal, ad, n: i + 1 }] : []; });
  return (
    <>
      <section className={`panel akin-son ${j.result ?? ''}`} data-testid="akin-sonuc">
        <h2>{j.kosu?.teklif ? A.malek.accepted : j.result === 'won' ? (malek ? A.malek.complete : A.complete) : A.fallen}</h2>
        {j.kosu?.teklif && <p>{A.malek.acceptedNote}</p>}
        <p className="akin-skor">{(gorevler.some((g) => g.hal === 'basarisiz') ? A.resultPassed : A.result)(kazanilan(j), all)}{malek && j.result === 'won' ? ` · ${A.attempt(deneme(j))}` : ''}</p>
        <Yol j={j} />
        <p>{malek ? kosuAdi(j) : `${zorlukAdi(j)} · ${A.battles(all)}`}{ek.rekor ? <strong className="akin-rekor"> {A.record}</strong> : ''}</p>
        {gorevler.length > 0 && <ul className="akin-gorevler" aria-label={A.missions} data-testid="akin-gorevler">{gorevler.map((g) => <li key={g.n} data-hal={g.hal}>{g.hal === 'tamam' ? '✓' : '✗'} {A.mission(g.n, g.ad)} <small>({A.missionState[g.hal]})</small></li>)}</ul>}
        {gucluYoldasli(j) && <p className="mute" data-testid="akin-derecesiz">{A.companionStrongEnd}</p>}
        {ek.zar && <p className="akin-zar"><img src={`${BASE}zarlar/${ek.zar}/d20.webp`} alt="" width={56} height={56} />{A.die(themeLabel(ek.zar, getLang()))}</p>}
      </section>
      {esyaHakki(j)
        ? <>{secim('akin-ek-esya', malek ? A.malek.extra : A.extra(all), malek ? A.malek.extraNote : A.extraNote, ekList, ek.ekVerildi)}{secim('akin-esya', A.keep, A.keepNote, list, ek.verildi)}</>
        : list.length > 0 && kendi.length > 0 && <section className="panel"><p className="mute">{A.needWins(enAzZafer(j))}</p></section>}
      <section className="panel">
        <h2>{A.bestTitle}<small> · {kosuAdi(j)}</small></h2>
        {malek ? <p className="akin-skor" data-testid="akin-malek-derece">{malekDerece()}</p> : tablo ? <table className="akin-tablo">
          <tbody>{TABLO_ZORLUKLAR.map((z) => { const a = akinBul(tablo.biyom, tablo.bant, z), d = dereceler[tabloDereceAnahtari(tablo.biyom, tablo.bant, z)]; return <tr key={z}><th>{H.akinDiff[z]}</th><td className={z === tablo.zorluk ? 'bu' : ''}>{d && a ? `${d}/${oynananSavaslar(a).length}` : '–'}</td></tr>; })}</tbody>
        </table> : <table className="akin-tablo">
          <thead><tr><th aria-hidden="true" />{AKIN_UZUNLUKLAR.map((n) => <th key={n}>{A.battles(n)}</th>)}</tr></thead>
          <tbody>{AKIN_ZORLUKLAR.map((z) => <tr key={z}><th>{H.akinDiff[z]}</th>{AKIN_UZUNLUKLAR.map((n) => { const d = dereceler[dereceAnahtari(z, n, j.route.kosu?.biyom)]; return <td key={n} className={z === j.difficulty && n === all ? 'bu' : ''}>{d ? `${d}/${n}` : '–'}</td>; })}</tr>)}</tbody>
        </table>}
      </section>
      <div className="akin-devam iki">
        <button type="button" className="akin-ana" data-testid="akin-yeni" onClick={props.onAgain}><IconOnslaught size={24} /><span>{A.again}</span></button>
        <button type="button" onClick={props.onBack}>{t().common.home}</button>
      </div>
    </>
  );
}
