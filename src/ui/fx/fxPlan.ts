/**
 * Görev E1: efekt bağlama (yalnızca görsel; motoru, kuralları, sayıları ve kural sürümünü değiştirmez). Saf: React/DOM yok.
 * Sprite tablosu `npm run sprite-ice -- --efekt` → data/sprite-esleme.json `efektler` (public/sprites/efekt-<ad>.webp, yatay
 * şerit, siyah zeminli sayfalardan parlaklık alfası, `screen` karışımı). Olay → efekt kuralları data/efekt-baglama.json.
 * - Tek seferlik efektler (`fxShots`): yalnızca motorda ZATEN olan olaylardan (saldırı isabeti, iyileştirme, ışınlanma,
 *   alan, koruma etkisi, çağırma, itme, çarpma, Moral); ölüm olay değil durum farkıdır (`deathShots`: önceki durumda
 *   ayakta olup şimdi ölü/kaybolmuş jeton).
 * - Kalıcı efektler (`groundFx`): aura (K53 aura etkisi ya da yaratığa bağlı büyü alanı) ve engel/duvar alanları.
 * - Bütçe (`allocate`): ekranda en çok `butce.ekran` animasyon, jeton başına en çok `butce.jeton`; aşan statik tek kare.
 *   Efekt ayarı kapalı ya da "hareketi azalt" açıkken hepsi statik tek kare.
 */
import esleme from '../../../data/sprite-esleme.json';
import e2 from '../../../data/efekt-e2.json';
import baglama from '../../../data/efekt-baglama.json';
import { distance, neighbors, type Offset } from '../../rules/hex';
import { ftToHex, hexesWithin, linearHexesAt, type HexScaleSrc } from '../../rules/hexScale';
import { formMonsterId } from '../../battle/shapeMonsterCore';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from '../../battle/types';
import { govde165 } from '../../battle/mesafe165';
import { mesafe166On } from '../../battle/mesafe166';
import { tokenScaleAt } from '../tokenSize';
import { flameBody, planFlames, type Flame, type FlameSpec } from './flames';
import { M as CANAVAR, auraNature, isMonster, monsterFx, zoneNature, type AuraNature } from './monsterFx';

export interface FxSprite {
  /** Sprite adı (efekt- öneki olmadan, ör. `darbe-kesik`). */
  id: string; file: string; frames: number; ms: number; kind: string; loop: boolean; w: number; h: number;
  dir: 'sag' | null; blend: string; overlap: number;
  /** Kuyruk E4c: hareketi azaltta gösterilen kare (0 tabanlı; yoksa ortadaki). */
  still?: number;
  /** EFEKT-KESIM-1: ışın parçaları dönüşümlü aynalanır (iki ucu uyuşmayan şerit; dikiş görünmez). */
  mirror?: boolean;
  /** EFEKT-KESIM-2: kareler tek uzun şeridin ardışık parçaları (zincir): ışın boyunca i. parça i kare önden gider. */
  chained?: boolean;
}
interface Rec { kare: number; sure: number; tur: string; karisim: string; yon: string | null; en: number; boy: number; dongu: boolean; ortusme?: number; yol?: string; sabit?: number; ayna?: boolean; ardisik?: boolean }

// Kuyruk E2: E2 sayfaları ayrı kayıtta (data/efekt-e2.json, public/efekt/; yalnızca bu tembel parça okur).
const RECS = { ...((esleme as unknown as { efektler?: Record<string, Rec> }).efektler ?? {}), ...((e2 as unknown as { efektler?: Record<string, Rec> }).efektler ?? {}) };
export const FX: Record<string, FxSprite> = Object.fromEntries(Object.entries(RECS).map(([name, r]) => {
  const id = name.replace(/^efekt-/, '');
  return [id, { id, file: r.yol ? `${r.yol}.webp` : `sprites/${name}.webp`, frames: r.kare, ms: r.sure, kind: r.tur, loop: r.dongu, w: r.en, h: r.boy,
    dir: r.yon === 'sag' ? 'sag' : null, blend: r.karisim, overlap: r.ortusme ?? 0, ...(r.sabit !== undefined ? { still: r.sabit } : {}), ...(r.ayna ? { mirror: true } : {}), ...(r.ardisik ? { chained: true } : {}) }];
}));
/** Kuyruk E2: ikon sayfaları (işaret simgeleri, sayı okları): önek → ad → public/ yolu (uzantısız). */
export const SIMGE: Record<string, Record<string, string>> = (e2 as unknown as { simgeler?: Record<string, Record<string, string>> }).simgeler ?? {};
/** Simge tek kareli sprite olarak (işaret: hedefin üstünde kısa süre). */
export function simgeSprite(onek: string, ad: string | undefined): FxSprite | null {
  const yol = ad ? SIMGE[onek]?.[ad] : undefined;
  return yol ? { id: `${onek}-${ad}`, file: `${yol}.webp`, frames: 1, ms: 1100, kind: 'isaret', loop: false, w: 128, h: 128, dir: null, blend: 'normal', overlap: 0 } : null;
}

/**
 * Kuyruk E2: olay etiketinden büyü kimliği (SRD kimliği adın küçük harfli, tireli biçimi; 339 büyünün hepsinde aynı).
 * Ekler ("(tekrar)", ": patlama") atılır.
 */
export const spellSlug = (label: string | undefined): string =>
  (label ?? '').split(/ \(|: /)[0]!.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Durum ikonları (SRD durum adı küçük harf → sprite yolu). */
export const STATUS_ICON_FILES: Record<string, string> = Object.fromEntries(
  Object.entries((esleme as unknown as { efektIkonlari?: Record<string, string> }).efektIkonlari ?? {}).map(([k, v]) => [k, `sprites/${v}.webp`]));

export const B = baglama;
export const SCREEN_BUDGET = B.butce.ekran;
export const TOKEN_BUDGET = B.butce.jeton;

/** Tek seferlik efekt: jetonun üstünde (`targetId`) ya da altıgende (`at`); ışın `from`→`to`. */
export interface FxShot {
  sprite: FxSprite; delay: number;
  targetId?: string; at?: Offset; from?: Offset; to?: Offset;
  /** Çizim boyu (altıgen eni katı; alanda yarıçaptan). */
  scale: number;
  /** Derece; yönlü sprite (itme) hedefin itilme yönüne. */
  rotate?: number;
  /** Kuyruk E2: `from`→`to` arasında uçan tek sprite (mermi); yoksa ışın parçaları. */
  travel?: boolean;
  /** Kuyruk E2: koni dokusu (`from` çıkış, `to` nişan; `scale` boy altıgen). */
  cone?: boolean;
  /** EFEKT-KESIM-1: ejderha nefesi (`nefes` tablosu). Çizgide `scale` kalınlıktır (altıgen eni katı); konide şekil sprite'ın alfasında (kırpma yok). */
  breath?: boolean;
  /** EFEKT-KESIM-1c: serbest şekilli alan alevi: kor tabanı (`hexes`) ve üstünde öncelik sıralı alevler (her biri bütçede bir animasyon). */
  fire?: { hexes: Offset[]; flames: Flame[]; body: ReturnType<typeof flameBody>; kor: { taban: string; koz: string; opaklik: number } };
  /** EFEKT-KESIM-1b: aynı sprite bu altıgenlerin her birinde, kendi gecikmesiyle (çok noktalı alan: Meteor Swarm; bütçede tek efekt). */
  points?: Array<{ at: Offset; delay: number }>;
  /** Kuyruk E2: bağ çizgisi (`from`→`to`, sprite yok sayılır). */
  link?: boolean;
  /** Kuyruk E2: renk çarpanı (beyaz sprite) ve CSS hue-rotate derecesi. */
  ton?: string;
  hue?: number;
  /** Kuyruk E2: jeton merkezinden dikey kayma (altıgen eni katı; simge jetonun üstünde). */
  dy?: number;
  /** Kuyruk E4c: çapa oranı (karenin üstten) jetonun tabanına, saydamlık. */
  anchor?: number;
  alpha?: number;
}

/** Kuyruk E2: büyü bağlaması (data/efekt-baglama.json `buyu`). */
export interface SpellFx { yol: 'mermi' | 'isin' | 'hedef' | 'kendi' | 'alan' | 'gokten' | 'koni' | 'isaret' | 'isinlan'; sprite?: string; simge?: string; ton?: string; hue?: number;
  olcek?: number; ek?: string; zincir?: boolean; hedefBasina?: boolean; bag?: boolean;
  /** Kuyruk E4c: şeridin çapa yeri (karenin üstten oranı): jetonun tabanına oturur (yükselen toz); `opaklik` tek seferlik efektin saydamlığı. */
  ankraj?: number; opaklik?: number;
  /** GORSEL-KUCUK-ISLER: yalnız etkilenen hedefte (kurtarmada başarısız, isabet, etki kazanan); `yerine`: bu büyünün genel
   *  efekti (iyileşme, koruma, darbe) çizilmez, kendi efekti onun yerine. `isinlan` yolu: sprite çıkışta ve varışta. */
  basarisiz?: boolean; yerine?: boolean;
  /** Alan parçalarla kaplanır. `yaricapFt` (Meteor Swarm): bu yarıçapta parçalar (`coverPoints`), `sprite` yoksa büyünün kendi sprite'ı, `araMs`
   *  parçalar arası gecikme. `alev` + `kor` (EFEKT-KESIM-1c, Fire Storm): kor tabanı üstünde büyük örtüşen alevler (`flames.ts`). */
  dose?: { yaricapFt?: number; sprite?: string; araMs?: number; alev?: FlameSpec; kor?: { taban: string; koz: string; opaklik: number } } }
export const SPELL_FX = (baglama as unknown as { buyu?: Record<string, SpellFx> }).buyu ?? {};
/** GORSEL-KUCUK-ISLER: bu büyünün kendi efekti genel efektin yerine geçer (`yerine`). */
const replaces = (label: string | undefined): boolean => !!label && !!SPELL_FX[spellSlug(label)]?.yerine;

const sp = (id: string | undefined): FxSprite | null => (id && FX[id]) || null;
const scaleOf = (kind: string): number => (B.olcek as Record<string, number>)[kind] ?? 2;

/** Flat-top odd-q altıgen merkezi (birim: altıgen eni 1; yalnızca açı ve uzaklık için). */
function center(h: Offset): { x: number; y: number } {
  return { x: h.col * 0.75, y: (h.row + (h.col & 1 ? 0.5 : 0)) * (Math.sqrt(3) / 2) };
}
export const angleDeg = (a: Offset, b: Offset): number => {
  const p = center(a); const q = center(b);
  return (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
};

/** Koruma satırı: süren etkinin ilk eşleşen alanı (data `koruma`). */
export function protectionSprite(e: Partial<ActiveEffect> & Record<string, unknown>): FxSprite | null {
  for (const r of B.koruma as Array<{ alan: string; isaret?: number; sprite: string }>) {
    const v = (e as Record<string, unknown>)[r.alan];
    if (v === undefined || v === null || v === false) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (typeof v === 'number' && v <= 0) continue;
    if (r.isaret !== undefined && (v as { sign?: number }).sign !== r.isaret) continue;
    return sp(r.sprite);
  }
  return null;
}

/** Çağırma satırı: dokunulamaz (ruh sürüsü, Flaming Sphere) ya da veri listesi; yoksa portal. */
export function summonSprite(c: Pick<Combatant, 'summon'>): FxSprite | null {
  const id = c.summon?.spellId ?? '';
  const C = B.cagir;
  // Kuyruk E2: büyüye özel portal (renk `summonTint`).
  const R = (B as unknown as { cagirRenk?: Record<string, { sprite: string }> }).cagirRenk?.[id];
  if (R && sp(R.sprite)) return sp(R.sprite);
  if (c.summon?.intangible || C.ruhBuyuler.includes(id)) return sp(C.ruh);
  if (C.dogalBuyuler.includes(id)) return sp(C.dogal);
  return sp(C.varsayilan);
}

/** Çıkıştan en uzak alan altıgeni (çizgi alanın ucu). */
const farthest = (from: Offset, hexes: Offset[]): Offset =>
  hexes.reduce((b, h) => (Math.hypot(h.col - from.col, h.row - from.row) > Math.hypot(b.col - from.col, b.row - from.row) ? h : b), hexes[0]!);

/** EFEKT-KESIM-2: geniş çizginin ucu: nişan ekseninde en ilerideki altıgen (en uzak altıgen köşededir, ışını eğer). */
const axisEnd = (from: Offset, hexes: Offset[], aim: Offset | undefined): Offset => {
  if (!aim || (aim.col === from.col && aim.row === from.row)) return farthest(from, hexes);
  const a = center(from); const b = center(aim); const d = Math.hypot(b.x - a.x, b.y - a.y);
  const score = (h: Offset) => { const p = center(h); const x = p.x - a.x; const y = p.y - a.y; return (x * (b.x - a.x) + y * (b.y - a.y) - 3 * Math.abs(x * (b.y - a.y) - y * (b.x - a.x))) / d; };
  return hexes.reduce((m, h) => (score(h) > score(m) ? h : m), hexes[0]!);
};

/** Alanın kapladığı yarıçap (altıgen): altıgen sayısından (1 + 3r(r+1) ≈ n). */
const radiusOf = (n: number): number => Math.max(1, (-3 + Math.sqrt(9 + 12 * Math.max(0, n - 1))) / 6);
/** MESAFE-GOVDE-3FT (165+ ince ızgara): yaratığa bağlı alan gövdeden ölçülür; aura çizimi gövdenin yarıçapı kadar büyür (tek altıgende 0). */
const govdePayi = (state: BattleState, c: Combatant): number =>
  c.pos ? (-3 + Math.sqrt(9 + 12 * (govde165(state, c, c.pos).length - 1))) / 6 : 0;
const centroid = (hexes: Offset[]): Offset => {
  const c = hexes.reduce((s, h) => ({ col: s.col + h.col, row: s.row + h.row }), { col: 0, row: 0 });
  const p = { col: c.col / hexes.length, row: c.row / hexes.length };
  return hexes.reduce((b, h) => (Math.hypot(h.col - p.col, h.row - p.row) < Math.hypot(b.col - p.col, b.row - p.row) ? h : b), hexes[0]!);
};

/** EFEKT-KESIM-1b: sprite içeriğinin yarıçapı (kare yarısına oran; veri `alanIcerik`). */
export const CONTENT = (baglama as unknown as { alanIcerik: Record<string, number> }).alanIcerik;
/** Alan efektinin ölçeği: eski ölçek, ama içerik en uzak altıgenin merkezine (`r` altıgen) ulaşacak kadar (çizimde kare = ölçek × 0,75 altıgen eni). */
const coverScale = (s: FxSprite, base: number, r: number): number => (CONTENT[s.id] ? Math.max(base, (2 * r * (Math.sqrt(3) / 2)) / (0.75 * CONTENT[s.id]!)) : base);
/** EFEKT-KESIM-1c: büyük alanda (`buyukAlan.yaricap` 5 ft altıgenden geniş) opaklık sınırı. */
const BIG = (baglama as unknown as { buyukAlan: { yaricap: number; opaklik: number } }).buyukAlan;
const bigArea = (r: number, src: HexScaleSrc): { alpha?: number } => (r > linearHexesAt(BIG.yaricap, src) + 1e-9 ? { alpha: BIG.opaklik } : {});
/** Alanın merkezden en uzak altıgenine uzaklığı (altıgen). */
const reachOf = (at: Offset, hexes: Offset[]): number => Math.max(0, ...hexes.map((h) => distance(at, h)));
/** Alan patlamasının yeri ve ölçeği. Küpte nişan kenarda olabilir: merkez alanın ortası. Yarıçap merkezden en uzak altıgene (harita kenarında kesilen küre tam boy). */
export function areaSpot(s: FxSprite, hexes: Offset[], aim: Offset | undefined, shape: string | undefined, src: HexScaleSrc): { at: Offset; scale: number; alpha?: number } {
  const at = (shape !== 'cube' && aim) || centroid(hexes);
  const r = reachOf(at, hexes);
  return { at, scale: coverScale(s, 2 * radiusOf(hexes.length) + 1.2, r), ...bigArea(r, src) };
}
/** `points` parçalarının en çok bu kadar farklı gecikmesi olur (çizimde gecikme başına tek animasyon). */
const PHASES = 4;
/** Altıgenleri `r` yarıçaplı parçalarla kaplayan merkezler (açgözlü: her adımda en çok açıkta altıgen); `max`'ı aşarsa yarıçap büyür. */
export function coverPoints(hexes: Offset[], r: number, max = 12): { points: Offset[]; radius: number } {
  for (let radius = r; ; radius++) {
    const points: Offset[] = [];
    let open = hexes;
    while (open.length && points.length < max) {
      let best = open[0]!; let most = -1;
      for (const h of hexes) { const n = open.reduce((k, o) => k + (distance(h, o) <= radius ? 1 : 0), 0); if (n > most) { most = n; best = h; } }
      points.push(best);
      open = open.filter((o) => distance(best, o) > radius);
    }
    if (!open.length) return { points, radius };
  }
}

/** EFEKT-KESIM-1: nefes tablosu (data/efekt-baglama.json `nefes`): canavar kimliği → eylem adı → sprite kimliği. */
/** EFEKT-KESIM-2: iki kipli nefes (çizgi ışın, koni nefes) alanın şekline göre iki sprite. */
/** METIN-DUZELT PR C: `sutun` gökten inen sütun kipi (alan şekli `sphere`). */
export type BreathLook = string | { cizgi?: string; koni?: string; sutun?: string };
export interface BreathTable { satirlar: Array<{ kimlikler: string[]; eylemler: Record<string, BreathLook> }> }
export const NEFES = (baglama as unknown as { nefes: BreathTable }).nefes;
const BREATH = new Map(NEFES.satirlar.flatMap((r) => r.kimlikler.map((id) => [id, r.eylemler] as const)));
/** Canavarın (biçimdeyse biçimin) bu adlı eyleminin nefes efekti; yoksa null (genel koni/ışın). */
export function breathSprite(c: Pick<Combatant, 'monsterId' | 'shape' | 'tabanId'> | undefined, label: string | undefined, shape?: string): FxSprite | null {
  const id = c && formMonsterId(c);
  const x = (id && label && BREATH.get(id)?.[label]) || undefined;
  // Şekil verilmediyse (yalnız "bağlı mı" sorusu) eldeki görsel.
  return sp(typeof x === 'object' ? (shape === 'cone' ? x.koni : shape === 'line' ? x.cizgi : shape === 'sphere' ? x.sutun : x.cizgi ?? x.koni) : shape === 'sphere' ? undefined : x);
}

/** Bu olaylardaki tek seferlik efektler (sırayla; `stagger` ms aralıkla). `before`: olaylardan önceki durum (konumlar). */
export function fxShots(events: BattleEvent[], before: BattleState, stagger = 120): FxShot[] {
  const out: FxShot[] = [];
  let d = 0;
  const push = (s: FxSprite | null, x: Omit<FxShot, 'sprite' | 'delay' | 'scale'> & { scale?: number; delay?: number }) => {
    if (!s) return;
    out.push({ sprite: s, scale: x.scale ?? scaleOf(s.kind), ...x, delay: d + (x.delay ?? 0) });
    d += stagger;
  };
  const posOf = (id: string): Offset | null => before.combatants[id]?.pos ?? null;
  const areas = new Set<string>();
  const area = (actorId: string, hexes: Offset[], type: string | undefined, shape?: string, aim?: Offset) => {
    if (!hexes.length || !type) return;
    const key = hexes.map((h) => `${h.col},${h.row}`).sort().join(';');
    if (areas.has(key)) return;
    areas.add(key);
    const from = posOf(actorId);
    // Kuyruk E2: koni alan dokusu (hasar türünden; çıkış büyücü, yön nişan ya da alanın merkezi).
    if (shape === 'cone' && from) {
      const k = coneOf(type);
      const s = sp(k?.sprite);
      if (s) { push(s, { from, to: aim ?? centroid(hexes), cone: true, scale: coneLen(from, hexes), ...(k?.hue ? { hue: k.hue } : {}) }); return; }
    }
    if (shape === 'line' && from) {
      // Çizgi alan: ışın parçaları, çıkıştan en uzak altıgene.
      const far = farthest(from, hexes);
      push(sp((B.isin as Record<string, string>)[type]), { from, to: far, scale: 1 });
      return;
    }
    const s = sp(alanOf(type));
    if (s) push(s, areaSpot(s, hexes, aim, shape, before));
  };
  // Kuyruk E2: bu olaylardaki bağlı büyüler (kimlik → büyücü, alan, hedefler); bağlı büyünün alanı genel patlamayla yinelenmez.
  const spells = collectSpells(events);
  const once = new Set<string>();
  const pushOnce = (key: string, s: FxSprite | null, x: Parameters<typeof push>[1]) => { if (!s || once.has(key)) return; once.add(key); push(s, x); };
  // EFEKT-BAGLA-1: canavar ve kâğıt boss eylemleri (data/canavar-efekt.json); `true`: olayın genel efekti çizilmez.
  const own = monsterFx(events, before, {
    sp, push, pushOnce, wait: (ms) => { d += ms; }, angle: angleDeg, farthest, centroid, radius: radiusOf, coneLen, impact: impactOf,
    limit: (at, hexes) => bigArea(reachOf(at, hexes), before),
    bound: (label, c) => !!SPELL_FX[spellSlug(label)] || !!breathSprite(c, label), hasBeam: (t) => !!sp((B.isin as Record<string, string>)[t]),
  });
  for (const [i, e] of events.entries()) {
    if (own(e, i)) continue;
    switch (e.type) {
      case 'attack_resolved':
        if (e.hit && !replaces(e.label)) {
          const named = (B.darbe as Record<string, string>)[e.damageType];
          const ton = !e.critical && !named ? (B as unknown as { darbeTon?: Record<string, string> }).darbeTon?.[e.damageType] : undefined;
          push(sp(e.critical ? B.darbe.kritik : named ?? B.darbe.varsayilan), { targetId: e.targetId, ...(ton ? { ton } : {}) });
        }
        break;
      case 'healed':
        if (e.amount > 0 && !replaces(e.label)) push(sp(e.amount >= B.iyilestirBuyuk ? 'iyilestir-buyuk' : 'iyilestir-kucuk'), { targetId: e.targetId });
        break;
      case 'teleported': {
        // GORSEL-KUCUK-ISLER: büyüye özel ışınlanma (`yol: isinlan`, Misty Step sisi): aynı sprite çıkışta ve varışta.
        const own = SPELL_FX[spellSlug(e.label)];
        const t = own?.yol === 'isinlan' ? sp(own.sprite) : null;
        push(t ?? sp(B.isinlan.cikis), { at: e.from, ...(t && own?.olcek ? { scale: own.olcek } : {}) });
        push(t ?? sp(B.isinlan.giris), { at: e.to, delay: B.isinlan.girisGecikme, ...(t && own?.olcek ? { scale: own.olcek } : {}) });
        break;
      }
      case 'area_used': {
        const from = posOf(e.actorId);
        const s = from && e.hexes.length ? breathSprite(before.combatants[e.actorId], e.label, e.shape) : null;
        if (s && from && (e.shape === 'cone' || e.shape === 'line')) {
          push(s, e.shape === 'line'
            ? { from, to: axisEnd(from, e.hexes, e.aim), breath: true, scale: Math.max(1, ftToHex(e.widthFt ?? 5, before)) }
            : { from, to: e.aim ?? centroid(e.hexes), breath: true, cone: true, scale: coneLen(from, e.hexes) });
          break;
        }
        if (s && e.shape === 'sphere') { push(s, areaSpot(s, e.hexes, e.aim, e.shape, before)); break; }
        area(e.actorId, e.hexes, e.damageType, e.shape, e.aim);
        break;
      }
      case 'spell_cast':
        if (e.area && !areaBound(spells.get(spellSlug(e.label)))) area(e.actorId, e.area.hexes.length ? e.area.hexes : e.area.airHexes ?? [], e.area.damageType, e.area.shape, e.area.aim);
        break;
      case 'temp_hp':
        if (e.amount > 0) pushOnce(`${(B as unknown as { tempHp?: string }).tempHp}:${e.targetId}`, sp((B as unknown as { tempHp?: string }).tempHp), { targetId: e.targetId });
        break;
      case 'life_restored':
        pushOnce(`${(B as unknown as { dirilme?: string }).dirilme}:${e.targetId}`, sp((B as unknown as { dirilme?: string }).dirilme), { targetId: e.targetId });
        break;
      case 'effect_added':
        if (!replaces(e.effect.name) && (e.effect.sourceId === e.targetId || before.combatants[e.effect.sourceId]?.side === before.combatants[e.targetId]?.side)) {
          const s = protectionSprite(e.effect as unknown as Record<string, unknown>);
          // Kuyruk E2: aynı jetonda aynı koruma bir kez (bağlı büyü, geçici HP olayı).
          pushOnce(`${s?.id}:${e.targetId}`, s, { targetId: e.targetId });
        }
        break;
      case 'summoned':
        if (e.combatant.pos) {
          const ton = summonTint(e.combatant);
          push(summonSprite(e.combatant), { at: e.combatant.pos, ...(ton ? { ton } : {}) });
        }
        break;
      case 'pushed':
        push(sp(B.itme), { at: e.from, rotate: angleDeg(e.from, e.to) });
        break;
      case 'map_effect': {
        const C = B.carpma as Record<string, string>;
        if (e.rule === 'carpmaHasari') push(sp(/nesne/.test(e.text) ? C.nesne : C.carpmaHasari), { targetId: e.targetId });
        else if (C[e.rule]) push(sp(C[e.rule]), { targetId: e.targetId });
        break;
      }
      // UNUTULANLAR-1 PR 2: ele geçirme: sis ele geçirenden bedene uçar, bedende ruh eli belirir; bitince sis bedenden çıkar.
      case 'possessed': {
        const from = posOf(e.possessorId), to = posOf(e.hostId);
        if (from && to && distance(from, to) > 0) push(sp(ELE.gecis), { from, to, travel: true });
        push(sp(ELE.varis), { targetId: e.hostId, delay: from && to ? 200 : 0 });
        break;
      }
      case 'possession_ended':
        push(sp(ELE.gecis), { targetId: e.hostId });
        break;
      case 'moral_changed':
        push(sp((B.moral as Record<string, string>)[e.reason]), { targetId: e.targetId });
        break;
      default:
        break;
    }
  }
  // Kuyruk E2: bağlı büyülerin efektleri (olay sırasıyla).
  for (const [id, u] of spells) spellShots(id, u, before, push, pushOnce);
  return out;
}

/** EFEKT-BAGLA-1: hasar türünün darbe efekti ve (kendi sprite'ı yoksa) tonu; saldırı darbesiyle aynı tablo. */
export function impactOf(type: string): { sprite: FxSprite | null; ton?: string } {
  const named = (B.darbe as Record<string, string>)[type];
  const ton = named ? undefined : (B as unknown as { darbeTon?: Record<string, string> }).darbeTon?.[type];
  return { sprite: sp(named ?? B.darbe.varsayilan), ...(ton ? { ton } : {}) };
}
/** Kuyruk E2: koni dokusu (hasar türü → satır; yoksa varsayılan). */
function coneOf(type: string | undefined): { sprite: string; hue?: number } | undefined {
  const K = (B as unknown as { koni?: Record<string, { sprite: string; hue?: number }> }).koni ?? {};
  return (type && K[type]) || K.varsayilan;
}
/** Alan patlaması: alan tablosu + Kuyruk E2 ek türleri (soğuk, asit, zehir, ezme). */
export function alanOf(type: string | undefined): string | undefined {
  if (!type) return undefined;
  return (B.alan as Record<string, string>)[type] ?? (B as unknown as { alanEk?: Record<string, string> }).alanEk?.[type];
}
/** Koni boyu (altıgen): çıkıştan en uzak alan altıgenine. */
const coneLen = (from: Offset, hexes: Offset[]): number => Math.max(1, ...hexes.map((h) => Math.hypot(center(h).x - center(from).x, center(h).y - center(from).y)));

/** Bağlı büyünün kendi alan görseli var (genel patlama yinelenmesin). */
const areaBound = (u: SpellUse | undefined): boolean => !!u && ['alan', 'gokten', 'koni', 'isin'].includes(u.fx.yol);

interface SpellUse { fx: SpellFx; actorId?: string; area?: { hexes: Offset[]; shape?: string; aim?: Offset }; targets: string[]; hits: string[];
  /** GORSEL-KUCUK-ISLER: büyüden gerçekten etkilenenler (kurtarmada başarısız, isabet alan, etki/iyileşme kazanan). */
  affected: string[] }

/** Olay → büyü kimliği (etiket, tepki adı, etki adı, buff kaynağı) ve yapan/hedef. */
function spellRef(e: BattleEvent): { id: string; actorId?: string; targetId?: string | null; hit?: boolean } | null {
  switch (e.type) {
    case 'spell_cast': return { id: spellSlug(e.label), actorId: e.actorId, targetId: e.targetId };
    case 'reaction_used': return { id: spellSlug(e.name), actorId: e.actorId };
    case 'attack_resolved': return { id: spellSlug(e.label), actorId: e.actorId, targetId: e.targetId, hit: true };
    case 'save_resolved': return { id: spellSlug(e.label), actorId: e.actorId, targetId: e.targetId, hit: true };
    case 'healed': return { id: spellSlug(e.label), actorId: e.actorId, targetId: e.targetId };
    case 'temp_hp': return { id: spellSlug(e.label), targetId: e.targetId };
    case 'hp_boosted': return { id: spellSlug(e.label), targetId: e.targetId };
    case 'life_restored': return { id: spellSlug(e.label), targetId: e.targetId };
    case 'effect_added': return { id: spellSlug(e.effect.name), actorId: e.effect.sourceId, targetId: e.targetId };
    case 'buff_added': return { id: spellSlug(e.buff.source), actorId: e.buff.by, targetId: e.targetId };
    case 'time_stop': return { id: 'time-stop', actorId: e.actorId };
    // Kuyruk E4: özel yollu büyü (Prismatic Spray: `spell_cast` hedefsiz, ışınlar hedef başına `map_effect`; etiket "Büyü (Renk)").
    // Kuyruk E4b: Reverse Gravity (alandaki her yaratık için save/düşüş olayı; sütun yaratığın üstünde). Kuyruk E4c: Power Word Kill (hedefte `map_effect`; `spell_cast` hedefsiz).
    case 'map_effect': return e.rule === 'spells69' && (e.text.startsWith('Prismatic Spray (') || e.text.startsWith('Reverse Gravity') || e.text.startsWith('Power Word Kill')) ? { id: spellSlug(e.text), actorId: undefined, targetId: e.targetId, hit: true } : null;
    default: return null;
  }
}

/** Olaylardaki bağlı büyüler (ilk geçiş sırasıyla). */
export function collectSpells(events: BattleEvent[]): Map<string, SpellUse> {
  const out = new Map<string, SpellUse>();
  for (const e of events) {
    const r = spellRef(e);
    const fx = r && SPELL_FX[r.id];
    if (!r || !fx) continue;
    let u = out.get(r.id);
    if (!u) { u = { fx, targets: [], hits: [], affected: [] }; out.set(r.id, u); }
    if (r.actorId && !u.actorId) u.actorId = r.actorId;
    if (e.type === 'spell_cast' && e.area?.hexes.length && !u.area) u.area = { hexes: e.area.hexes, shape: e.area.shape, aim: e.area.aim };
    if (r.targetId && !u.targets.includes(r.targetId)) u.targets.push(r.targetId);
    const hitNow = e.type === 'save_resolved' ? !e.success : e.type === 'attack_resolved' ? e.hit : e.type !== 'spell_cast' && e.type !== 'reaction_used';
    if (r.targetId && hitNow && !u.affected.includes(r.targetId)) u.affected.push(r.targetId);
    // Mermi/ışın: saldırı başına bir (Magic Missile, Scorching Ray); en çok 6.
    if (r.hit && r.targetId && u.hits.length < 6) u.hits.push(r.targetId);
  }
  return out;
}

type Push = (s: FxSprite | null, x: Omit<FxShot, 'sprite' | 'delay' | 'scale'> & { scale?: number; delay?: number }) => void;

/** Tek bağlı büyünün efektleri. */
function spellShots(id: string, u: SpellUse, before: BattleState, push: Push, pushOnce: (k: string, s: FxSprite | null, x: Parameters<Push>[1]) => void): void {
  const f = u.fx;
  const tint = { ...(f.ton ? { ton: f.ton } : {}), ...(f.hue ? { hue: f.hue } : {}) };
  const s = f.yol === 'isaret' ? simgeSprite('isaret', f.simge) : sp(f.sprite);
  if (!s) return;
  const pos = (cid: string | undefined): Offset | null => (cid ? before.combatants[cid]?.pos ?? null : null);
  const from = pos(u.actorId);
  // GORSEL-KUCUK-ISLER: `basarisiz` (durum rozetleri): yalnız etkilenen hedefler (kurtarmayı geçen ya da ıskalanan hedefte oynamaz).
  const targets = (f.basarisiz ? u.affected : u.targets).filter((t) => t !== u.actorId || f.yol === 'hedef' || f.yol === 'isaret');
  const onTargets = (list: string[]) => {
    const scale = f.olcek ? { scale: f.olcek } : {};
    const extra = { ...(f.ankraj !== undefined ? { anchor: f.ankraj } : {}), ...(f.opaklik !== undefined ? { alpha: f.opaklik } : {}) };
    for (const t of list) pushOnce(`${s.id}:${t}`, s, { targetId: t, ...scale, ...tint, ...extra });
  };
  switch (f.yol) {
    case 'mermi':
    case 'isin': {
      if (!from) break;
      const hits = u.hits.length ? u.hits : targets;
      const line = f.yol === 'isin' && u.area?.shape === 'line' && u.area.hexes.length;
      if (line) {
        const far = farthest(from, u.area!.hexes);
        push(s, { from, to: far, scale: 1, ...tint });
        break;
      }
      let prev = from;
      for (const t of hits) {
        const to = pos(t);
        if (!to) continue;
        push(s, { from: f.zincir ? prev : from, to, scale: 1, ...(f.yol === 'mermi' ? { travel: true } : {}), ...tint });
        if (f.zincir) prev = to;
        if (f.ek) pushOnce(`${id}:ek:${t}`, sp(f.ek), { targetId: t, scale: 1.6, delay: 200 });
      }
      break;
    }
    case 'koni': {
      if (!from || !u.area) break;
      push(s, { from, to: u.area.aim ?? centroid(u.area.hexes), cone: true, scale: coneLen(from, u.area.hexes), ...tint });
      break;
    }
    case 'alan':
    case 'gokten': {
      if (u.area && f.dose?.alev && f.dose.kor) {
        // EFEKT-KESIM-1c: Fire Storm: seçilen şekilde kor tabanı, üstünde altıgenlerin üçte birinden çıkan alevler.
        const { alev, kor } = f.dose;
        push(s, { at: u.area.hexes[0]!, scale: 1, fire: { hexes: u.area.hexes, flames: planFlames(u.area.hexes, alev), body: flameBody(alev), kor } });
      } else if (u.area && f.dose?.yaricapFt) {
        // EFEKT-KESIM-1b: Meteor Swarm'un dört noktası: alan parçalarla kaplanır.
        const ds = f.dose.sprite ? sp(f.dose.sprite) : s;
        const { points, radius } = coverPoints(u.area.hexes, Math.max(1, Math.round(ftToHex(f.dose.yaricapFt, before))));
        const wait = f.dose.araMs ?? 0;
        if (ds) {
          push(ds, { at: points[0]!, points: points.map((at, i) => ({ at, delay: (i % PHASES) * wait })), scale: coverScale(ds, 2 * radius + 1.2, radius), ...bigArea(radius, before), ...tint });
        }
      } else if (u.area && !f.hedefBasina) {
        const a = areaSpot(s, u.area.hexes, u.area.aim, u.area.shape, before);
        push(s, { ...a, scale: f.olcek ?? a.scale, ...tint });
      }
      if (u.area && !f.hedefBasina) break;
      const list = targets.length ? targets : u.actorId ? [u.actorId] : [];
      for (const t of list) pushOnce(`${s.id}:${t}`, s, { targetId: t, scale: f.olcek ?? (f.yol === 'gokten' ? 2 : 1.8), ...tint });
      break;
    }
    case 'hedef':
      onTargets(targets.length ? targets : u.actorId && !f.basarisiz ? [u.actorId] : []);
      break;
    case 'kendi':
      onTargets(u.actorId ? [u.actorId] : []);
      break;
    case 'isaret':
      for (const t of targets) {
        pushOnce(`${id}:${t}`, s, { targetId: t, scale: 0.9, dy: -0.55 });
        const to = pos(t);
        if (f.bag && from && to && t !== u.actorId) push(s, { from, to, link: true, scale: 1, ton: f.ton ?? '#e8d8ff' });
      }
      break;
    default:
      break;
  }
}

/** Kuyruk E2: çağrının portal tonu (veride büyü kimliğiyle; paket çağrısında yok). */
export function summonTint(c: Pick<Combatant, 'summon'>): string | undefined {
  return (B as unknown as { cagirRenk?: Record<string, { ton?: string }> }).cagirRenk?.[c.summon?.spellId ?? '']?.ton;
}

/** Haritada çizilen (ayakta ya da ölmekte) jeton: savaş ekranının jeton süzgeciyle aynı. */
export const onBoard = (c: Combatant | undefined): boolean =>
  !!c && !!c.pos && c.life !== 'dead' && !c.summon?.gone && (c.hp > 0 || c.life !== 'alive' || !!c.regenPending);

/** Ölüm: önceki durumda haritada olan, şimdi ölü ya da kaybolmuş (0 HP canavar, çağrı) jeton → toz (son konumunda). */
export function deathShots(before: BattleState, after: BattleState): FxShot[] {
  const s = sp(B.olum);
  if (!s) return [];
  const out: FxShot[] = [];
  for (const c of Object.values(before.combatants)) {
    if (!onBoard(c) || onBoard(after.combatants[c.id])) continue;
    // Kat değişimi ya da keşifte haritadan alınan (ölmeyen) jeton toz bırakmaz.
    const n = after.combatants[c.id];
    if (n && n.life === 'alive' && n.hp > 0 && !n.summon?.gone) continue;
    out.push({ sprite: s, at: c.pos as Offset, scale: scaleOf(s.kind), delay: 0 });
  }
  return out;
}

/** Aura rengi: hasar türü (ateş/nekrotik kırmızı, soğuk buz); yoksa etkisinden (EFEKT-BAGLA-1 `auraNature`): düşmana zarar kırmızı, içeri çeken girdap, dosta yarar altın. EFEKT-KESIM-2: canavarın zararlı aurası `aura-dehset`, aura kimliğiyle ayrılanlar `kimlik` tablosundan. */
function auraSprite(type: string | undefined, nature: AuraNature, owner?: Combatant, id = ''): FxSprite | null {
  const A = B.aura as Record<string, string>;
  const own = (CANAVAR.aura.kimlik as Record<string, string>)[id];
  if (own) return sp(own);
  if (nature === 'zararli' && !(type && A[type]) && isMonster(owner)) return sp(CANAVAR.aura.dehset);
  return sp((type && A[type]) || (nature === 'cekim' ? CANAVAR.aura.cekim : nature === 'zararli' ? A.enemies : A.varsayilan));
}

/** EFEKT-KESIM-2: uzak ucu alanın yayına göre sönen nefes konileri. */
export const ARC_FADE = new Set((baglama as unknown as { nefes: { yaySondur: string[] } }).nefes.yaySondur);
/** EFEKT-KESIM-2: büyük auranın sabit hâli (`buyukAura`): soluk dolgu, kenar halkası, şeridin rengi. */
export const BIG_AURA = (baglama as unknown as { buyukAura: { dolgu: number; halka: number; renk: Record<string, string> } }).buyukAura;
export interface GroundAura {
  key: string; ownerId: string; radius: number; sprite: FxSprite;
  /** Kuyruk E4b: durum halkası (taşlaşma): yarıçap 0, jetonun görsel ölçeği (halka jetona uyar). */
  ring?: number;
  /** EFEKT-KESIM-2: büyük auranın (kuralın yarıçapı, gövde payı hariç) opaklık sınırı. */
  alpha?: number;
  /** EFEKT-BAGLA: yaratığa bağlı alanın `zemin` dokusu (doğrulamada `zemin:` anahtarı). */
  zemin?: boolean;
}
/** Kuyruk E2: kalıcı alan zemin dokusu (alanın merkezinde, alan kadar). */
/** Kuyruk E4c: altıgenin 12 çeşit görünümü (6 döndürme × aynalama), koordinattan türetilmiş (aynı altıgen her çizimde aynı). */
export const hexVariant = (h: Offset): number => (((h.col * 73856093) ^ (h.row * 19349663)) >>> 0) % 12;
/** Kuyruk E4c: altıgen başına döşenen zemin dokuları (data/efekt-baglama.json `zeminKaro`). */
const KARO = ((B as unknown as { zeminKaro?: Record<string, NonNullable<GroundPatch['karo']>> }).zeminKaro ?? {});
export interface GroundPatch {
  key: string; at: Offset; radius: number; sprite: FxSprite; ton?: string;
  /** Kuyruk E4b: alanın altıgenleri (zemin dokusu bu altıgenlerin birleşimine kırpılır). */
  hexes: Offset[];
  /** Kuyruk E4c: dokuyu altıgen başına (koordinattan türetilmiş döndürme/aynalama) döşe; opaklık. Tek seferlik (loop=false) doku son karede kalır. */
  karo?: { opaklik: number; tekKaro?: number; /** ANKA-ZEMIN: altıgen başına bütün doku, bir kez (doku eni, altıgen eni katı). */ altigen?: number };
  loop: boolean;
  /** Control Water: dokunun üstüne alanın altıgen çizgileri (`zeminIzgara`). */
  grid?: boolean;
}
export interface GroundWall {
  key: string; hexes: Array<{ at: Offset; rotate: number }>; sprite: FxSprite; tint?: string; outline?: string;
  /** Kuyruk E4b: dikişsiz olmayan duvar (rüzgâr): parça uçlarının yumuşama oranı (parça enine); yoksa dikişsiz. */
  soft?: number;
}

/**
 * Control Water efekt sayfası (yalnız görünüm): küçük alanın ikinci varyantı (`efekt-baglama.json` `zeminKucuk`: alan yarıçapı
 * `enCokYaricapFt` (ft; altıgene `hexesWithin`) ya da küçükse) ve üstüne ızgara çizilen dokular (`zeminIzgara`).
 */
const SMALL = ((B as unknown as { zeminKucuk?: Record<string, { efekt: string; enCokYaricapFt: number } | string> }).zeminKucuk ?? {});
const GRID = new Set((B as unknown as { zeminIzgara?: { liste: string[] } }).zeminIzgara?.liste ?? []);
/** EFEKT-BAGLA: zemin dokusunun en büyük çizim yarıçapı (5 ft altıgeni; DBF boncuğu patlama alanının merkezinde küçük kalır). V2-HARITA B3: fiziksel uzunluk, ızgaraya `linearHexesAt`. */
const RADIUS_CAP = ((B as unknown as { zeminYaricap?: Record<string, number> }).zeminYaricap ?? {});
/** EFEKT-KESIM-1: alanı yüzey olarak kurulan büyünün kendi yüzey türü (`zeminYuzey`, Stinking Cloud); dokusu yalnız o tür sürerken çizilir. */
const OWN_SURFACE = ((B as unknown as { zeminYuzey?: Record<string, string> }).zeminYuzey ?? {});
/** EFEKT-BAGLA-1: canavar alanlarının dokusu (alan kimliği → sprite). */
const ZEMIN_CANAVAR: Record<string, string> = Object.fromEntries(Object.entries(CANAVAR.zemin).map(([id, r]) => [id, r.sprite]));
export function zoneSprite(spellId: string, hexCount: number, Z: Record<string, string>, s: HexScaleSrc): string | undefined {
  const k = SMALL[spellId];
  if (k && typeof k === 'object' && radiusOf(hexCount) <= hexesWithin(k.enCokYaricapFt, s) + 1e-6) return k.efekt;
  return Z[spellId];
}

/** Kalıcı efektler: auralar (yaratığa bağlı) ve duvarlar (engel alanları). */
/** EFEKT-KESIM-1b: çizilmeyen auralar (data `auraGizle`). */
const HIDDEN_AURAS = new Set((baglama as unknown as { auraGizle: { kimlikler: string[] } }).auraGizle.kimlikler);

/**
 * EFEKT-KESIM-2: aura haritanın bütün altıgenlerini kapsıyor: çizilmez (kenarı görünmez, dolgusu bütün haritayı boyar). Durum halkası ve
 * yaratığa bağlı alanın kendi dokusu aura sayılmaz. Rozetler ve tehlike katmanı (`hazardLayer.ts`) buradan okumaz.
 */
function coversMap(state: BattleState, a: GroundAura): boolean {
  const at = state.combatants[a.ownerId]?.pos; const tiles = state.map?.tiles;
  if (!at || !tiles?.length || a.ring !== undefined || a.zemin || a.radius <= 0) return false;
  return tiles.every((row, r) => { for (let col = 0; col < row.length; col++) if (distance(at, { col, row: r }) > a.radius) return false; return true; });
}

/** UNUTULANLAR-1 PR 2: ele geçirme görseli (veri `eleGecirme`). */
const ELE = (baglama as unknown as { eleGecirme: { gecis: string; varis: string; halka: string; olcek: number } }).eleGecirme;

export function groundFx(state: BattleState): { auras: GroundAura[]; walls: GroundWall[]; patches: GroundPatch[] } {
  const auras: GroundAura[] = []; const walls: GroundWall[] = []; const patches: GroundPatch[] = [];
  const AB = (B as unknown as { auraBuyu?: Record<string, { sprite: string; ft: number }> }).auraBuyu ?? {};
  const anchored = (id: string, spellId: string) => (state.map?.zones ?? []).some((z) => z.anchorId === id && z.spellId === spellId);
  for (const c of Object.values(state.combatants)) {
    if (!c.pos || c.hp <= 0 || c.summon?.gone) continue;
    // Kuyruk E2: konsantrasyon yayılımı (Spirit Guardians) ve kendi üstündeki aura büyüleri (Fire Shield).
    const own = new Set<string>();
    if (c.concentration) own.add(spellSlug(c.concentration.spell));
    for (const e of c.effects ?? []) if (e.sourceId === c.id) own.add(spellSlug(e.name));
    for (const id of own) {
      const a = AB[id];
      const s = a && sp(a.sprite);
      if (s) auras.push({ key: `${c.id}:buyu:${id}`, ownerId: c.id, radius: Math.max(1, Math.round(ftToHex(a.ft, state))) + (anchored(c.id, id) || mesafe166On(state) ? govdePayi(state, c) : 0), sprite: s });
    }
    // Kuyruk E4b: durum halkası (Petrified → taş halka; Flesh to Stone'un üçüncü başarısızlığı ve her taşlaşma).
    const H = (B as unknown as { durumHalka?: Record<string, string> }).durumHalka ?? {};
    for (const cond of c.conditions ?? []) {
      const rs = H[cond] && sp(H[cond]);
      if (rs) auras.push({ key: `${c.id}:durum:${cond}`, ownerId: c.id, radius: 0, sprite: rs, ring: tokenScaleAt(c, state) });
    }
    const ele = c.effects?.some((e) => e.possessed && !e.dormant) ? sp(ELE.halka) : null;
    if (ele) auras.push({ key: `${c.id}:ele-gecirme`, ownerId: c.id, radius: 0, sprite: ele, ring: tokenScaleAt(c, state) * ELE.olcek });
    // Kuyruk E5: süren etkiye bağlı döngü (Irresistible Dance: etki sürdükçe jetonun üstünde döner; `etkiHalka[büyü kimliği]` → sprite).
    const EH = (B as unknown as { etkiHalka?: Record<string, { sprite: string; olcek: number }> }).etkiHalka ?? {};
    for (const e of c.effects ?? []) {
      const ch = CANAVAR.etkiHalka[e.name];
      const cs = ch && sp(ch.sprite);
      if (cs) auras.push({ key: `${c.id}:canavar:${e.id}`, ownerId: c.id, radius: 0, sprite: cs, ring: tokenScaleAt(c, state) * ch.olcek });
      const id = spellSlug(e.name);
      const es = EH[id] && sp(EH[id].sprite);
      if (es) auras.push({ key: `${c.id}:etki:${id}`, ownerId: c.id, radius: 0, sprite: es, ring: tokenScaleAt(c, state) * EH[id]!.olcek });
    }
    for (const e of c.effects ?? []) {
      for (const a of [...(e.aura ? [e.aura] : []), ...(e.auras ?? [])]) {
        if (HIDDEN_AURAS.has(a.id)) continue;
        const type = a.effect.kind === 'damage' ? a.effect.type : undefined;
        const s = auraSprite(type, auraNature(a.effect, a.filter), c, a.id);
        if (s) auras.push({ key: `${c.id}:${e.id}:${a.id}`, ownerId: c.id, radius: a.radius + (mesafe166On(state) ? govdePayi(state, c) : 0), sprite: s, ...bigArea(a.radius, state) });
      }
    }
  }
  const zones: SpellZone[] = state.map?.zones ?? [];
  const Z = { ...((B as unknown as { zemin?: Record<string, string> }).zemin ?? {}), ...ZEMIN_CANAVAR };
  const placed = new Set<string>(); // ANKA-ZEMIN: altıgen başına tek çizim (hasar ve şifa kuralı aynı altıgenlerde iki alan)
  for (const z of zones) {
    const zid = CANAVAR.zemin[`ad:${z.name}`] ? `ad:${z.name}` : z.spellId;
    const zs = (!z.surface || z.surface === OWN_SURFACE[z.spellId]) && z.hexes.length ? sp((z.side === 'party' && CANAVAR.zemin[zid]?.dost) || zoneSprite(zid, z.hexes.length, Z, state)) : null;
    const once = zs && KARO[zs.id]?.altigen ? z.hexes.filter((h) => { const k = `${zs.id}:${h.col},${h.row}`; return !placed.has(k) && !!placed.add(k); }) : z.hexes;
    if (zs && once.length) patches.push({ key: `zp:${z.id}`, at: centroid(z.hexes), radius: Math.min(radiusOf(z.hexes.length), linearHexesAt(RADIUS_CAP[zs.id] ?? Infinity, state)), sprite: zs, hexes: once, loop: zs.loop, ...(KARO[zs.id] ? { karo: KARO[zs.id]! } : {}), ...(GRID.has(zs.id) ? { grid: true } : {}), ...(CANAVAR.zemin[zid]?.ton ? { ton: CANAVAR.zemin[zid]!.ton! } : {}) });
    if (z.anchorId && z.radius !== undefined && state.combatants[z.anchorId]?.pos && !z.surface) {
      // EFEKT-BAGLA: yaratığa bağlı alanın (Flaming Sphere, ruh sürüsü, Conjure Elemental) altıgen listesi boş; `zemin` bağlaması
      // varsa doku bağlı yaratıkla yürüyen aura olarak çizilir (varsayılan renkli aura yerine). Bağlı yaratığın `auraBuyu` aurası bu
      // çizimde zaten varsa (Antilife Shell, Spirit Guardians konsantrasyonda) varsayılan aura ikinci kez çizilmez.
      const zb = Z[z.spellId] ? sp(Z[z.spellId]) : null;
      const s = zb ?? (auras.some((a) => a.key === `${z.anchorId}:buyu:${z.spellId}`) ? null : auraSprite(z.spec?.damageType, zoneNature(z), state.combatants[z.anchorId]));
      if (s) auras.push({ key: `z:${z.id}`, ownerId: z.anchorId, radius: z.radius + govdePayi(state, state.combatants[z.anchorId]!), sprite: s, ...bigArea(z.radius, state), ...(zb ? { zemin: true } : {}) });
    }
    const D = B.duvar as Record<string, string>;
    const name = (z.barrier && D[z.barrier.kind]) || D[z.spellId];
    const s = sp(name);
    if (!s || !name || !z.hexes.length) continue;
    const outline = ((B as unknown as { kontur?: Record<string, string> }).kontur ?? {})[name];
    const soft = (B as unknown as { duvarYumusak?: Record<string, number> }).duvarYumusak?.[name];
    walls.push({ key: z.id, sprite: s, tint: (B.ton as Record<string, string>)[name], ...(outline ? { outline } : {}), ...(soft ? { soft } : {}), hexes: z.hexes.map((h) => ({ at: h, rotate: wallAngle(h, z.hexes) })) });
  }
  // EFEKT-KESIM-2: aynı yaratığın aynı görünen büyük auraları (Ten Seals'ın üç kuralı) tek çizilir; üst üste binip sınırı aşmasın.
  const seen = new Set<string>();
  const single = auras.filter((a) => { if (coversMap(state, a)) return false; if (a.alpha === undefined) return true; const k = `${a.ownerId}:${a.sprite.id}:${a.radius}`; if (seen.has(k)) return false; seen.add(k); return true; });
  return { auras: single, walls, patches };
}

/** Duvar parçasının açısı: duvarın komşu altıgenine doğru (üç eksenden biri: dikey eksene göre 0°/60°/120°). */
export function wallAngle(h: Offset, all: Offset[]): number {
  const nb = all.filter((o) => (o.col !== h.col || o.row !== h.row) && Math.hypot(center(o).x - center(h).x, center(o).y - center(h).y) < 0.9);
  if (!nb.length) return 0;
  // Komşuların ortalama doğrultusu (180° katlı), üç eksenden en yakını: 90° (dikey), 30°, 150°.
  const deg = nb.map((o) => ((angleDeg(h, o) % 180) + 180) % 180);
  const AXES = [30, 90, 150];
  const score = (ax: number) => deg.reduce((s, d) => s + Math.min(Math.abs(d - ax), 180 - Math.abs(d - ax)), 0);
  return AXES.reduce((b, ax) => (score(ax) < score(b) ? ax : b), AXES[0]!);
}

/**
 * Kuyruk E4b: su altıgeni ve dokusu (nehir/kıyı = dalga, göl/vaha/okyanus = havuz). Kuyruk SU3: `shallow` (resimde net su olan
 * bilinçli sığ `n` halkası, `su.ekle`; dalga, daha soluk), `shore` (komşusu doku çizilmeyen kıyı altıgeni; soluk + yumuşak kenar).
 */
export interface WaterHex { at: Offset; kind: 'dalga' | 'havuz'; shallow?: boolean; shore?: boolean }
type HexAddr = ReadonlyArray<readonly [number, number]>;
interface SuData {
  harf: string[]; nehirHarf: string[]; kiyiUzaklikFt: number; havuzHaritalari: string[]; denizHaritalari: string[]; sigHarf: string[];
  sprite: Record<'dalga' | 'havuz', string>; opaklik: Record<'dalga' | 'havuz', number>; karoEn: number;
  /** Kuyruk SU3: kıyı altıgeninin opaklık oranı, kenar bulanıklığı (px, dünya birimi), `ekle` altıgeninin opaklık oranı. */
  kiyiOpaklik: number; kenarYumusat: number; ekleOpaklik: number;
  /** Kuyruk SU3: harita kimliği → `[sütun, satır]` (1 tabanlı, harita JSON'u gibi); doku çizilmeyecek / çizilecek altıgenler. */
  haric: Record<string, HexAddr>; ekle: Record<string, HexAddr>;
}
export const SU = (baglama as unknown as { su: SuData }).su;
// Zemin dizisi → (harita kimliği → liste). Aynı zemin farklı kimlikle (test, varyant) başka listeye düşebilir.
const waterCache = new WeakMap<string[], Map<string, WaterHex[]>>();
const hexKey0 = (c: number, r: number): string => `${c},${r}`;

/**
 * Savaş haritasının su dokusu altıgenleri ve türleri (yalnız görsel; mekanik su sorguları bunu KULLANMAZ). Sıra: (1) `tiles`'tan
 * türet: `R` harfi ya da kıyıya (suda olmayan altıgen) `kiyiUzaklikFt` (ft; altıgene `hexesWithin`) içindeki su dalga, daha açık su havuz;
 * `havuzHaritalari` bütün suyu havuz yapar; (2) `su.haric[haritaKimliği]` altıgenlerini düş (resimde kara olan `w`, mekanik
 * `w` kalır); (3) `su.ekle[haritaKimliği]` altıgenlerini sığ dalga olarak ekle (yalnız hâlâ sığ su `n` olanlar);
 * (4) komşusu listede olmayan (kara, `haric`, `n`; harita kenarı sayılmaz) altıgene `shore` işareti koy. Önbellekli (zemin
 * dizisi ve harita kimliği aynı kaldıkça; suyun kuruması ya da taşması `tiles`'ı değiştirir).
 */
export function waterHexes(state: Pick<BattleState, 'map' | 'hexFeet'>): WaterHex[] {
  const m = state.map;
  if (!m?.tiles?.length) return [];
  const id = (m as { id?: string }).id ?? '';
  const byId = waterCache.get(m.tiles) ?? new Map<string, WaterHex[]>();
  const hit = byId.get(id);
  if (hit) return hit;
  const isWater = (ch: string | undefined): boolean => !!ch && SU.harf.includes(ch);
  const water: Array<{ at: Offset; ch: string }> = []; const land: Offset[] = [];
  m.tiles.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      const ch = line[col]!;
      if (isWater(ch)) water.push({ at: { col, row }, ch }); else land.push({ col, row });
    }
  });
  // v2 ızgarasında su harfleri görselden çizildi: v1 görseline göre yazılmış düzeltme listeleri geçmez.
  const v2 = state.map?.izgara === 2;
  const lake = SU.havuzHaritalari.includes(id);
  const kiyi = hexesWithin(SU.kiyiUzaklikFt, state);
  // Okyanus haritasında sığ su (n) kıyı sayılmaz: kıyı yalnız gerçek karadır.
  const shores = SU.denizHaritalari.includes(id) ? land.filter((l) => !SU.sigHarf.includes(m.tiles[l.row]![l.col]!)) : land;
  const base: WaterHex[] = water.map(({ at, ch }) => {
    if (lake) return { at, kind: 'havuz' as const };
    if (SU.nehirHarf.includes(ch)) return { at, kind: 'dalga' as const };
    // Kıyıya uzaklık: suda olmayan en yakın altıgen (haritanın kenarı kıyı sayılmaz).
    const shore = shores.some((l) => distance(at, l) <= kiyi);
    return { at, kind: shore ? 'dalga' as const : 'havuz' as const };
  });
  const drop = new Set((v2 ? [] : SU.haric[id] ?? []).map(([c, r]) => hexKey0(c - 1, r - 1)));
  let list = drop.size ? base.filter((w) => !drop.has(hexKey0(w.at.col, w.at.row))) : base;
  const add = (v2 ? [] : SU.ekle[id] ?? []).flatMap(([c, r]): WaterHex[] => {
    const ch = m.tiles[r - 1]?.[c - 1];
    return ch !== undefined && SU.sigHarf.includes(ch) && !list.some((w) => w.at.col === c - 1 && w.at.row === r - 1)
      ? [{ at: { col: c - 1, row: r - 1 }, kind: 'dalga', shallow: true }] : [];
  });
  if (add.length) list = [...list, ...add];
  // Kıyı altıgenleri: komşularından biri (harita içinde) doku çizilmeyen altıgen.
  const size = { cols: m.tiles[0]?.length ?? 0, rows: m.tiles.length };
  const has = new Set(list.map((w) => hexKey0(w.at.col, w.at.row)));
  const out: WaterHex[] = list.map((w) => (neighbors(w.at, size).some((n) => !has.has(hexKey0(n.col, n.row))) ? { ...w, shore: true } : w));
  byId.set(id, out); waterCache.set(m.tiles, byId);
  return out;
}

/** Bütçe isteği: anahtar, jeton (varsa) ve öncelik sırası (dizideki sıra). */
export interface FxReq { key: string; tokenId?: string }

/**
 * Animasyon bütçesi: istekler sırayla (öncelik dizideki sıra); ekranda en çok `screen`, jeton başına en çok `perToken`.
 * Ayar kapalı ya da hareketi azaltta hiçbiri animasyonlu değil (statik tek kare). Dönen küme animasyonlu anahtarlar.
 */
export function allocate(reqs: FxReq[], opts: { enabled: boolean; reduceMotion: boolean; screen?: number; perToken?: number; used?: number; tokenUsed?: ReadonlyMap<string, number> }): Set<string> {
  const out = new Set<string>();
  if (!opts.enabled || opts.reduceMotion) return out;
  let left = (opts.screen ?? SCREEN_BUDGET) - (opts.used ?? 0);
  const per = new Map(opts.tokenUsed ?? []);
  const cap = opts.perToken ?? TOKEN_BUDGET;
  for (const r of reqs) {
    if (left <= 0) break;
    if (r.tokenId) {
      const n = per.get(r.tokenId) ?? 0;
      if (n >= cap) continue;
      per.set(r.tokenId, n + 1);
    }
    out.add(r.key);
    left--;
  }
  return out;
}

/** Statik görünümde gösterilecek kare (ortadaki; tek kare). */
export const stillFrame = (s: Pick<FxSprite, 'frames'> & { still?: number }): number => Math.min(s.frames - 1, s.still ?? Math.floor(s.frames / 2));
