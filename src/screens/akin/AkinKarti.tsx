/** Görev AKIN-20: tablodaki bir akının kartı (zorluk başına bir): ad, tema, final bossu ve çizimi, savaş sayısı, görevler, en iyi derece. */
import { kadroHayvani } from '../../app/kadro';
import { isKagitKey, kagitSheet, sheetFoeAvatar } from '../../app/sheetFoe';
import { monsterAvatar } from '../../battle/avatar';
import type { Avatar } from '../../battle/types';
import { getMonster } from '../../data';
import { getLang, t } from '../../i18n';
import { oynananSavaslar, temaAdi, yenilmezMi, yenilmezSavas, type AkinSavasi, type AkinTanimi } from '../../journey/akinTablo';
import { getMap } from '../../map/maps';
import { AvatarBadge } from '../../ui/Avatar';

/** Yaratığın adı ve rozeti (kâğıt boss kendi kâğıdından). */
export function yaratik(id: string): { ad: string; avatar: Avatar | null } {
  if (isKagitKey(id)) { const k = kagitSheet(id); return { ad: k?.name ?? '', avatar: k ? sheetFoeAvatar(k) : null }; }
  const m = getMonster(id);
  return { ad: m.name, avatar: monsterAvatar(m) };
}

/** Listedeki düşmanın adı; kâğıt bossun hayvanı kendi adıyla. */
function dusmanAdi(id: string, liste: Record<string, number>): string {
  const h = kadroHayvani(Object.keys(liste)[0] as string);
  return h?.monster.id === id ? h.ad[getLang()] : yaratik(id).ad;
}

/** Tablodaki savaşın görevinin adı (haritanın kaydından); görevsizse boş. */
export function savasGorevi(s: AkinSavasi): string {
  if (!s.gorev) return '';
  const m = getMap(s.harita);
  return (s.gorev === 'oneri' ? m.oneriHedef : m.gorevler?.[s.gorev])?.ad[getLang()] ?? '';
}

export function AkinKarti(props: { akin: AkinTanimi; secili: boolean; derece?: number; onPick: () => void; /** HAZIR-SAVAS: akının yalnız bu savaşı (partiye göre listesiyle). */ savas?: { savas: AkinSavasi; dusmanlar: Record<string, number> } }) {
  const A = t().akin;
  const { akin: a, savas: tek } = props;
  const savaslar = oynananSavaslar(a);
  const bosslar = a.final.map(yaratik);
  const avatar = (tek ? yaratik(Object.keys(tek.dusmanlar)[0] as string) : bosslar[0])?.avatar;
  const gorevler = tek ? [savasGorevi(tek.savas)].filter(Boolean) : savaslar.flatMap((s, i) => { const ad = savasGorevi(s); return ad ? [A.mission(i + 1, ad)] : []; });
  return (
    <button type="button" role="radio" aria-checked={props.secili} data-testid={`akin-kart-${a.zorluk}`} className={`akin-tkart ${a.zorluk}${props.secili ? ' on' : ''}`} onClick={props.onPick}>
      {avatar && <AvatarBadge avatar={avatar} size={72} eager />}
      <span className="akin-tkart-metin">
        <span className="akin-tkart-ust"><em>{t().home.akinDiff[a.zorluk]}</em>{!tek && <small>{props.derece ? A.best(`${props.derece}/${savaslar.length}`) : A.noBest}</small>}</span>
        <strong>{tek ? temaAdi(a, getLang()) : a.ad[getLang()]}</strong>
        {tek ? <span>{Object.entries(tek.dusmanlar).map(([id, n]) => `${n}\u00a0×\u00a0${dusmanAdi(id, tek.dusmanlar)}`).join(', ')}</span> : (
          <>
            <span>{temaAdi(a, getLang())} · {A.battles(savaslar.length)}</span>
            <span>{A.finalLabel}: <b>{bosslar.map((b) => b.ad).join(' + ')}</b></span>
          </>
        )}
        {(tek ? yenilmezSavas(tek.dusmanlar) : yenilmezMi(a)) && <span className="akin-yenilmez">☠ {A.deadly}</span>}
        <small>{gorevler.length ? `⚑ ${gorevler.join(' · ')}` : A.noMission}</small>
      </span>
    </button>
  );
}
