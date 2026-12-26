/**
 * Görev MENU-HASAR-HAK PR 2 (yalnız arayüz): savaş menüsündeki satırın açıklama kartı (ⓘ). Sayılar menüdekiyle aynı ölçümden
 * (`menuOzet.ts`: motorun kuru çalıştırması); eylem bedeli ve tutan kurtarmanın sonucu da aynı komut yeniden denenerek bulunur, elle
 * yazılmaz. Metin `aciklama.ts`'ten. Bulunamayan satır yazılmaz, uydurulmaz. Yalnız tembel kart parçası içe aktarır. Saf.
 */
import type { Spell } from '../../data';
import type { ActiveEffect, BattleState, Combatant, Command } from '../../battle';
import { specAt } from '../../battle/imza';
import { dugmeOf } from '../../battle/paket/core';
import { mechanicsAt, spellAreaAt } from '../../battle/spellVersion';
import { BUYU_DATA } from '../../dungeondex/prospektus/buyu';
import { t } from '../../i18n';
import { areaActSpec } from '../hud';
import type { MenuItem } from '../actionMenu';
import { alanOlcumu, esyaOf, gucOf, havuzMu, kalanVurus, kaynakOf, nefesHaki, ogeOlcumu, saldiriSatirlari, type AlanEylemi } from '../menuOge';
import { buyuOzeti, denemeKos, denemeOf, type MenuOzet } from '../menuOzet';
import { hakMetni, isaretli, kaynakMetni, sayiMetinleri, slotsuzMetni } from '../menuOzetMetin';
import { sekmeHaklari, slotsuzHak } from '../menuHak';
import { motorText } from '../motorText';
import { saldiriTurAdi } from '../../rules/turAdi';
import { buyuAciklamasi, buyuFarki, canavarAciklamasi, nefesAciklamasi, ogeAciklamasi, silahAciklamasi, silahOzellikleri, yukariMetni } from './aciklama';

type Slot = Partial<Extract<Command, { type: 'cast_spell' }>>;
export type KartIstegi =
  | { tur: 'buyu'; spell: Spell; slot?: Slot; secim?: string | null; neden?: string | null; not?: string | null }
  | { tur: 'silah'; sira: number }
  | { tur: 'oge'; item: MenuItem; neden?: string | null }
  | { tur: 'alan'; act: AlanEylemi; ad: string; neden?: string | null };
export interface KartSatiri { etiket: string; deger: string[] }
export interface Kart { baslik: string; alt: string; neden?: string; metin: string[]; satirlar: KartSatiri[]; not: string[] }

const K = () => t().battle.menuKart;
const dolu = (l: Array<string | false | null | undefined>): string[] => l.filter((x): x is string => !!x);
const satir = (etiket: string, ...deger: Array<string | false | null | undefined>): KartSatiri[] => { const d = dolu(deger); return d.length ? [{ etiket, deger: d }] : []; };
const buyuk = (s: string): string => (s ? s.charAt(0).toLocaleUpperCase(t().battle.menuKart.dil) + s.slice(1) : s);

// --- Motordan okunanlar ---

/** Kurtarma tutunca süren hafif etki: ne ve ne zamana dek. Tanınmayan etki yazılmaz. */
function hafifMetni(e: ActiveEffect): string {
  const ne = e.speedZero ? K().hizSifir : e.attackDis?.single ? K().sonrakiSaldiri : '';
  const sure = e.untilOwnTurnEnd ? K().kendiTurun : e.untilSourceTurn ? K().seninTurun : '';
  return ne && sure ? K().hafif(ne, sure) : '';
}
/** Kurtarma tutunca ne olduğu: aynı komut, kurtarmasını tutturan kuklayla. Söylenemiyorsa ''. */
export function kurtarincaMetni(o: MenuOzet | null): string {
  const d = denemeOf(o);
  if (!d || !o?.dc) return '';
  // Yalnız kurtarmaya bağlı hasar: saldırı zarının verdiği (Ice Knife'ın bıçağı) kurtarmayla değişmez.
  const kayip = (kurtarir: boolean) => {
    const r = denemeKos(d, kurtarir);
    const c = r?.state.combatants[d.kime];
    if (!r || !c) return null;
    let etki: ActiveEffect | boolean = false, saldiri = false, itildi = false, can = 0;
    for (const e of r.events) {
      if (!('targetId' in e) || e.targetId !== d.kime) continue;
      if (e.type === 'attack_resolved' && e.hit) saldiri = true;
      if (e.type === 'pushed') itildi = true;
      // `resisted`: kurtaranın bu büyüye yeniden hedef olamayacağı kaydı (Eyebite), etki değil.
      if (e.type === 'effect_added') { if (!e.effect.resisted) etki = e.effect; } else if (e.type === 'save_resolved' && e.conditionsAdded?.length) etki ||= true;
      if (e.type === 'save_resolved') can += e.appliedDamage + (e.secondary?.applied ?? 0);
    }
    const toplam = (d.st.combatants[d.kime]?.hp ?? 0) - c.hp;
    return { can: saldiri ? can : toplam, toplam, etki, saldiri, itildi };
  };
  const kaldi = kayip(false), tuttu = kayip(true);
  if (!kaldi || !tuttu) return '';
  // Tutunca kalan daha hafif etki (Flesh to Stone, Irresistible Dance, Ray of Enfeeblement).
  if (kaldi.etki && typeof tuttu.etki === 'object') return hafifMetni(tuttu.etki);
  if (kaldi.etki && !tuttu.etki && kaldi.can === tuttu.can && kaldi.toplam > 0 && tuttu.toplam === kaldi.toplam) return K().yalnizHasar;
  // İtme: engele çarpma hasarı kurtarmanın kendi hasarı değil.
  if (kaldi.itildi && !tuttu.itildi && !tuttu.etki && tuttu.can <= 0) return K().itilmez;
  if (kaldi.can > 0) {
    if (tuttu.can <= 0) return tuttu.saldiri ? K().ekYok : tuttu.etki ? K().hasarYok : K().etkilenmez;
    const oran = tuttu.can / kaldi.can;
    return oran > 0.4 && oran < 0.6 ? K().yari : '';
  }
  return kaldi.etki && !tuttu.etki && !tuttu.saldiri && tuttu.can <= 0 ? K().etkilenmez : '';
}
/** Komutun harcadığı eylem (taze turda denenerek). */
function eylemBedeli(o: MenuOzet | null): string {
  const d = denemeOf(o);
  const c = d && 'actorId' in d.cmd ? denemeKos(d)?.state.combatants[d.cmd.actorId] : undefined;
  if (!c) return '';
  const e = c.economy;
  return e.action ? K().eylem : e.bonus ? K().bonus : e.reaction ? K().tepki : K().bedava;
}

const etkiSatirlari = (o: MenuOzet | null): KartSatiri[] => {
  if (!o) return [];
  const bos = { ...o, hasar: [], can: [], geciciCan: [], kosullu: [] };
  const L = t().dex.pro.l;
  const say = (x: Partial<MenuOzet>, adli = false) => { const m = sayiMetinleri({ ...bos, ...x }, adli); return m.length ? m.join(' · ') : ''; };
  return [
    ...satir(L.damage as string, say({ hasar: o.hasar })), ...satir(L.heal as string, say({ can: o.can })), ...satir(L.tempHp as string, say({ geciciCan: o.geciciCan })),
    ...satir(K().ek, ...o.kosullu.map((p) => say({ kosullu: [p] }, true))),
    ...satir(K().isabet, o.isabet !== undefined && isaretli(o.isabet)),
    ...(o.dc ? satir(L.save as string, `${o.dc.yetenek.toUpperCase()} DC ${o.dc.dc}`, kurtarincaMetni(o)) : []),
    ...satir(L.conditions as string, o.durumlar.join(', ')),
  ];
};

// --- Kartlar ---

function buyuKarti(state: BattleState, c: Combatant, i: Extract<KartIstegi, { tur: 'buyu' }>): Kart {
  const sp = i.spell, P = t().dex.pro.spell, M = t().battle.menuOzet, N = t().battle.label, L = t().dex.pro.l;
  const a = spellAreaAt(state, sp), d = BUYU_DATA.kayitlar[sp.id]?.sure;
  const birim = (n: number, u: string) => { const w = P.unit[u] ?? u; return K().dil === 'en' && n === 1 ? w.replace(/s$/, '') : w; };
  const sure = d ? (d.tip === 'sure' && d.n && d.birim ? (d.enCok ? P.upTo : P.span)(d.n, birim(d.n, d.birim)) : P.dur[d.tip] ?? '') : '';
  const slotlar = sp.level === 0 ? [M.sinirsiz] : sekmeHaklari(c, sp.level).map((h) => [
    [h.tur === 'pact' ? M.pact(h.seviye) : h.tur === 'arcanum' ? M.arcanum : N.spellLevel(sp.level), hakMetni(h)].join(' '), h.tur === 'pact' ? M.dolum('hepsi', 'hepsi') : M.dolum(undefined, 'hepsi')].join(' · '));
  const bedava = slotsuzHak(c, sp);
  const bedavaDolum = bedava ? kaynakMetni(c, bedava.kaynak).dolum : '';
  return {
    baslik: sp.name, alt: [sp.level === 0 ? N.cantrip : N.spellLevel(sp.level), sp.school].filter(Boolean).join(' · '), ...(i.neden ? { neden: i.neden } : {}),
    metin: buyuAciklamasi(sp),
    satirlar: [
      ...etkiSatirlari(buyuOzeti(state, c.id, sp, i.slot, i.secim)),
      ...satir(P.range, sp.rangeFt === 0 || a?.origin === 'self' ? P.self : sp.rangeFt === 5 ? `${P.touch} (5 ft)` : `${sp.rangeFt} ft`),
      ...satir(P.area, a && `${a.sizeFt} ft ${P.shape[a.shape] ?? a.shape}`),
      ...satir(P.duration, buyuk(sure)),
      ...satir(K().kons, sp.concentration && K().konsVar),
      ...satir(K().bedel, P.casting[sp.castingTime]),
      ...satir(K().hak, ...slotlar, slotsuzMetni(c, sp) && [slotsuzMetni(c, sp), bedavaDolum].filter(Boolean).join(' · ')),
      ...satir(sp.level === 0 ? K().seviyeyle : K().yukari, yukariMetni(sp), ...yukariSatirlari(state, c, sp, i.secim)),
    ],
    not: dolu([buyuFarki(sp.id), i.not && motorText(i.not)]),
  };
}

/** Yukarı slotla hasar ya da can, karakterin sahip olduğu her slot seviyesi için motordan (o slot dolu sayılarak); zarı artmayan büyüde boş. */
export function yukariSatirlari(state: BattleState, c: Combatant, sp: Spell, secim?: string | null): string[] {
  const up = mechanicsAt(state, sp).upcast;
  if (sp.level === 0 || !up?.applied || !(up.dice || up.rays || up.burstDice)) return [];
  const st = { ...state, combatants: { ...state.combatants, [c.id]: { ...c, spellSlots: c.spellSlots.map((n) => Math.max(1, n)) } } };
  return [2, 3, 4, 5, 6, 7, 8, 9].filter((l) => l > sp.level && sekmeHaklari(c, l).some((h) => h.tur === 'slot')).flatMap((l) => {
    const o = buyuOzeti(st, c.id, sp, { slotLevel: l }, secim);
    const say = o ? sayiMetinleri({ ...o, kosullu: [] }) : [];
    return say.length ? [`${t().battle.label.spellLevel(l)}: ${say.join(' · ')}`] : [];
  });
}

function silahKarti(state: BattleState, c: Combatant, sira: number): Kart | null {
  const x = saldiriSatirlari(state, c)[sira];
  if (!x) return null;
  const L = t().dex.pro.l, n = kalanVurus(c);
  const oz = x.silah ? silahOzellikleri(x.silah) : { ozellik: [], ustalik: '' };
  const a = x.saldiri !== undefined ? c.attacks[x.saldiri] : undefined;
  return {
    baslik: x.ad, alt: [t().battle.label.attack, saldiriTurAdi(x.silah?.weaponId)].filter(Boolean).join(' · '), metin: x.silah ? silahAciklamasi(x.silah) : a ? canavarAciklamasi(c, a.name) : [],
    satirlar: [
      ...etkiSatirlari(x.olcum),
      ...satir((x.silah?.range ?? (a?.ranged && a.range) ? L.range : L.reach) as string, buyuk(x.menzil.replace(/^(erişim|reach) /, ''))),
      ...satir(K().bedel, a?.bonusAction ? K().bonus : K().saldiriEylemi, n > 0 && t().battle.menuOzet.vurus(n)),
      ...satir(L.props as string, ...oz.ozellik), ...satir(L.mastery as string, oz.ustalik),
    ],
    not: [],
  };
}

function ogeKarti(state: BattleState, c: Combatant, i: Extract<KartIstegi, { tur: 'oge' }>): Kart {
  const it = i.item, o = ogeOlcumu(state, c, it.key), f = gucOf(c, it.key), e = esyaOf(it.key);
  const L = t().dex.pro.l, P = t().dex.pro.spell;
  const paket = f ? dugmeOf(c, f.key)?.prims.map((x) => x.p as Record<string, unknown>) ?? [] : [];
  const enCok = (ad: string): number => Math.max(0, ...paket.map((p) => (typeof p[ad] === 'number' ? (p[ad] as number) : 0)));
  const imza = f?.key.startsWith('imza:') ? specAt(f.key, state) : undefined;
  const ef = (f?.effect ?? e?.use ?? {}) as { rangeFt?: number; reachFt?: number; radiusFt?: number };
  const menzil = ef.rangeFt ?? ef.reachFt ?? imza?.menzilFt ?? enCok('menzilFt');
  const alan = ef.radiusFt ?? enCok('yaricapFt');
  const k = kaynakOf(c, it.key);
  const bedel = f?.when === 'attackAction' || (f?.effect as { saldiriYerine?: boolean } | undefined)?.saldiriYerine ? K().saldiriYerine
    : eylemBedeli(o) || (it.cost === 'bonus' ? K().bonus : it.cost === 'reaction' ? K().tepki : f ? (f.type === 'action' ? K().eylem : f.type === 'bonus' ? K().bonus : K().bedava) : '');
  return {
    baslik: it.label, alt: e ? t().battle.label.items : t().battle.label.special, ...(i.neden ? { neden: i.neden } : {}),
    metin: ogeAciklamasi(state, c, it.key, it.tip),
    satirlar: [
      ...(havuzMu(c, it.key) ? satir(L.heal as string, t().battle.menuOzet.havuz) : etkiSatirlari(o)),
      ...satir(P.range, menzil > 0 && `${menzil} ft`), ...satir(P.area, alan > 0 && `${alan} ft`),
      ...satir(K().bedel, bedel),
      ...satir(e ? K().adet : K().hak, it.hak, !e && (it.dolum || (k ? kaynakMetni(c, k).dolum : ''))),
    ],
    not: [],
  };
}

function alanKarti(state: BattleState, c: Combatant, i: Extract<KartIstegi, { tur: 'alan' }>): Kart {
  const o = alanOlcumu(state, c, i.act), s = areaActSpec(c, i.act), P = t().dex.pro.spell;
  const a = i.act.kind === 'monster' ? c.attacks[i.act.index] : undefined;
  return {
    baslik: i.ad, alt: t().area.menu, ...(i.neden ? { neden: i.neden } : {}),
    metin: a ? canavarAciklamasi(c, a.name) : nefesAciklamasi(),
    satirlar: [
      ...etkiSatirlari(o), ...satir(P.range, s && s.rangeFt > 0 && `${s.rangeFt} ft`), ...satir(P.area, s && `${s.spec.sizeFt} ft ${P.shape[s.spec.shape] ?? s.spec.shape}`),
      ...satir(K().bedel, eylemBedeli(o)), ...satir(K().hak, i.act.kind === 'breath' && nefesHaki(c), !!a?.recharge && K().sarj(a.recharge)),
    ],
    not: [],
  };
}

export function kartOf(state: BattleState, c: Combatant, i: KartIstegi): Kart | null {
  return i.tur === 'buyu' ? buyuKarti(state, c, i) : i.tur === 'silah' ? silahKarti(state, c, i.sira) : i.tur === 'oge' ? ogeKarti(state, c, i) : alanKarti(state, c, i);
}
/** Açıklaması canavar metinlerinde olan satır (metinler ayrı parçada, kart açılınca iner). */
export const canavarMetniGerek = (c: Combatant, i: KartIstegi): boolean => (i.tur === 'silah' && !!c.attacks.length) || (i.tur === 'alan' && i.act.kind === 'monster') || (i.tur === 'oge' && i.item.key.startsWith('mab-'));
