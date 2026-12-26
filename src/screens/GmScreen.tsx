/**
 * Game Master ekranı: harita, düşmanlar, masumlar ve parti seçilip savaş kurulur. Ayrı parça (tembel yüklenir;
 * savaş kurma kodu ve harita verisi giriş ekranını yavaşlatmasın).
 */
import { WeatherPicker } from '../ui/gm/WeatherPicker';
import { kapaliHarita } from '../battle/hava';
import { kampMorali } from '../app/kampMorali';
import { NO_WEATHER } from '../map/weather';
import { sheetClassLevel } from '../ui/classLabel';
import { storedCarryRule } from '../ui/carrySetting';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { classes, fuzyonEk, isBossKatalogMonster, isFusionMonster, monsters, selectableKatalogMonsters, type Monster } from '../data';
import type { DragonWakeMode } from '../battle/types';
import { isWideMap, maps, pickerVisible, variantLabel } from '../map/maps';
import { alignmentEnabled, characterHouseRules } from '../app/features';
import { AlignmentPanel } from '../ui/gm/AlignmentPanel';
import { alignmentMoralOn } from '../rules/alignmentMoral';
import { alignmentLongRest } from '../rules/alignmentRest';
import REGIONS from '../../harita/_ortak/harita-bolgeleri.json';
import { TIERS, crNumber, fitsMap, monsterEnv, tierOf, winterPick } from '../data/monsterEnv';
import { optionalRules } from '../battle/maprules';
import { characterProblems, type SavedCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { currentStatus, fullStatus, isRested, longRestStatus } from '../rules/characterRest';
import { MAX_LEVEL, changeLevel } from '../app/levelChange';
import { statusBlock } from '../app/partyStatus';
import { bossMapsOf, KAGIT_GRUPLARI, kagitBosslar, sheetFoeCr } from '../app/sheetFoe';
import { type DusmanSecimi, kadroHayvanlari, kadroSayaclari, kadroSecimi, mahserKadrosu, tekBasina, VARSAYILAN_KAGIT, VARSAYILAN_SECIM } from '../app/kadro';
import { bossSirasi, finalHaritasi } from '../app/bossSirasi';
import { regenWarning } from '../battle/encounterWarn';
import { planDifficulty } from '../app/karsilasmaZorluk';
import { gargantuanMinGrid, hexCountAt } from '../rules/footprint';
import { multiHexDefault } from '../battle/create';
import { gemTam3Monster } from '../battle/gemTam3Core';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { createMapBattle, gargantuanNoRoom, gargantuanTooBig, customMonster, customMonsterCr, customMonsterProblems, planParticipants, planProblems, type CustomMonsterInput, civilianHexProblem, civilianRule, dragonSetup, maxCivilians, type CivilianPlacement } from '../app/setup';
import { allHexes, hexCenter, hexPoints, worldOf } from '../ui/mapView';
import type { Offset } from '../rules/hex';
import { newId } from '../app/storage';
import { CUSTOM_ATTACK_MAX, CUSTOM_NAME_MAX, MAX_PARTY } from '../app/limits';
import { CR_STEPS } from '../rules/crEstimate';
import { getLang, t } from '../i18n';
import { motorText } from '../ui/motorText';
import { haritaAdi } from '../ui/haritaAdi';
import type { Session } from '../ui/session';
import type { Combatant } from '../battle';
import { seededRng } from '../rules/dice';
import { DICE_MODES, type DiceMode } from '../rules/manualDice';
import { useDiceFlow, type RemoteAsker } from '../ui/diceFlow';
import { uzakSorucu } from './odaCanli';
import { DicePrompt } from '../ui/DicePrompt';
import { HouseRulesPanel } from '../ui/gm/HouseRulesPanel';
import { RoomRules } from '../ui/settings/RoomRules';
import { Fold } from '../ui/settings/SegRow';
import { MapRulesPanel } from '../ui/gm/MapRulesPanel';
import type { RuleParams } from '../battle/ruleControl';
import type { HazirKurulum } from '../ui/gm/HazirSavas';
import { durakGorevi, gorevKurulumu } from '../app/akinGorev';
import { suCanlilari } from '../app/durakSavasi';
import { GoalsPanel, OneriHedef } from '../ui/gm/GoalsPanel';
import { HazirKarsilasma } from '../ui/gm/HazirKarsilasma';
import { GroupsPanel, type GroupChoice } from '../ui/gm/GroupsPanel';
import { goalsFromData } from '../battle/goals';
import { SEFERLER } from '../journey/sefer';
import { presetObjects } from '../battle/objects';
import { draftFromGoals, hasMapGoals, oneriSecili, oneriTaslagi, resetForMap, resolveDraft, taslakGorevi, type GoalsDraft } from '../oda/hedef';
import type { ReactNode } from 'react';
import type { Oda } from '../oda/model';
import { joinRoom, leaveRoom, partiAktif } from '../oda/store';
import { aktifMi, aktifYerVar, kadroIslemi, kadroOf, kadroSay, type KadroIslemi } from '../rules/kadro';
import { uyelikleriOf } from '../rules/odaUyeligi';
import { savasYoldasi, yoldaslarOf, yoldasYorgun } from '../rules/yoldas';
import { yoldasDinlenmesi } from '../rules/yoldasDinlenme';
import { gidenYoldas, yoldasAdi } from '../app/yoldas';
import { YoldasDugmesi } from '../ui/YoldasDugmesi';
import { YoldasPanel, YoldasUyarisi } from '../ui/YoldasPanel';
import { savedBattleActive } from '../app/saveKey';
import { olumMetni } from '../ui/olumText';
import { houseRuleDefaults, type HouseRuleId } from '../battle/houseRules';
import { HeroicGrant } from '../ui/HeroicGrant';
import { hasHeroic } from '../rules/heroicInspiration';

const BASE = import.meta.env.BASE_URL;
const className = (id: string) => classes.find((c) => c.id === id)?.name ?? id;

/** Görev BOSS-ATOLYESI (B): Boss atölyesi ve kayıtlı canavarlar (tembel parça). */
const BossAtolye = lazy(() => import('./BossAtolye'));
/** Görev HAZIR-SAVAS: Akın tablosundaki savaşlar (tembel: tablo yalnız burada yüklenir). */
const HazirSavas = lazy(() => import('../ui/gm/HazirSavas'));
/** Kayıtlı canavarlar motor kaydı olarak (tembel: model ve depolama Game Master parçasına girmez). */
async function loadStoredMonsters(): Promise<Monster[]> {
  const [st, md] = await Promise.all([import('../app/bossAtolyeStore'), import('../app/bossAtolye')]);
  return (await st.canavarlarimYukle()).map((k) => md.kayittanCanavar(k));
}

const BLANK_MONSTER: CustomMonsterInput = {
  name: '', ac: 12, hp: 15, speed: 30, attackName: 'Saldırı', attackBonus: 3, damage: '1d6+1', damageType: 'slashing', ranged: false,
};

/** Kayıtlı durumdaki HP: "HP 12/38". */
/** Görev DUSMAN-KAGIT-1: kâğıdın tahmini CR'si (hesap hatasında '?'). */
function foeCr(sheet: CharacterSheet): string {
  try { return sheetFoeCr(sheet).cr; } catch { return '?'; }
}

function hpText(c: SavedCharacter): string {
  try { return t().gm.partyHp(currentStatus(c.sheet, c.status).hp, fullStatus(c.sheet).hp); } catch { return ''; }
}

/** Görev HEROIC-INSPIRATION-TAM: kayıtlı (ya da dinlenmiş) durumda Heroic Inspiration var mı. */
function heroicOf(c: SavedCharacter): boolean {
  try { return hasHeroic(currentStatus(c.sheet, c.status)); } catch { return false; }
}

/** Kuyruk 18 H10: yerel görseli 128 px kareye küçültüp data URL yapar (yalnızca tarayıcıda; depoya girmez). */
async function shrinkImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  const k = Math.max(size / bmp.width, size / bmp.height);
  const w = bmp.width * k; const h = bmp.height * k;
  ctx.drawImage(bmp, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL('image/webp', 0.85);
}

/** Kuyruk K58 G5: yapay zekâ zorluğu. */
type AiDiff = 'kolay' | 'normal' | 'usta';
export function GmScreen(props: {
  characters: SavedCharacter[]; onStart: (s: Session, goalDraft?: GoalsDraft) => void; onBack: () => void;
  /** Dinlenme (herkes uzun dinlensin): karakter listesini günceller. */
  onUpdateCharacters?: (list: SavedCharacter[]) => void;
  /** Açılışta seçili harita, varyant ve ejderha uyandırma kipi (testler ve kısayollar için). */
  initial?: { mapId?: string; variantId?: string; dragonWake?: DragonWakeMode; allMonsters?: boolean };
  /** Kuyruk 18 V4: "Sefer" listesinden seferi aç (yolculuk ekranı, bayraktan bağımsız). */
  onSefer?: (id: string) => void;
  /** Görev OD1: oda düzenleyicisi. Verilirse zar modu, zorluk, çok altıgen ve harita mekanikleri odadan; parti odaya katılanlardan; yoksa Hızlı savaş (sade). */
  room?: Oda; locked?: boolean; onRoomChange?: (fn: (o: Oda) => Oda) => void; roomPanel?: ReactNode; title?: string; backLabel?: string;
  /** ARAYUZ-SADE-3: odanın en üstte kalan parçası (kilit notu); oda ayarları (`roomPanel`) sayfanın altına iner. */
  roomTop?: ReactNode;
  /** ARAYUZ-SADE-3: yeni kurulan oda: parti boşsa hazır karakterler (en çok `MAX_PARTY`) bir kez işaretlenir. */
  autoParty?: boolean;
}) {
  const room = props.room;
  const roomLocked = !!room && props.locked === true;
  const rm = (fn: (o: Oda) => Oda) => props.onRoomChange?.(fn);
  const valid = props.characters.filter((c) => characterProblems(c).length === 0);
  // Ölü ya da 0 HP'deki karakter savaşa giremez (önce dinlenmeli); listede nedeniyle görünür.
  // Görev KADRO-YEDEK: partiye yalnız Aktif karakterler; Yedek ve Ölü alttaki kadro katında.
  const ready = valid.filter((c) => aktifMi(c) && statusBlock(c) === null);
  const blocked = valid.filter((c) => aktifMi(c) && statusBlock(c) !== null);
  const tired = valid.filter((c) => aktifMi(c) && (!isRested(c.sheet, c.status) || yoldaslarOf(c).some(yoldasYorgun)));
  const kopyalar = new Set(room?.cevrimici.map((g) => g.karakterId));
  const yoldasYaz = (c: SavedCharacter) => props.onUpdateCharacters?.(props.characters.map((x) => (x.id === c.id ? c : x)));
  // Seçim yapılana kadar ilk dört hazır karakter (sonradan eklenenler de) partide.
  const [chosen, setParty] = useState<string[] | null>(null);
  const party = room ? ready.filter((c) => room.parti.includes(c.id)).map((c) => c.id) : chosen ?? ready.slice(0, Math.min(4, MAX_PARTY)).map((c) => c.id);
  const partyFull = party.length >= MAX_PARTY;
  // ARAYUZ-SADE-3 (ONAY BEKLİYOR): yeni odada parti boşsa hazır karakterler bir kez partiye girer (tek cihaz, çevrimiçi kopya yok).
  const autoDone = useRef(false);
  useEffect(() => {
    if (autoDone.current || !room || !props.autoParty) return;
    autoDone.current = true;
    const ids = ready.map((c) => c.id);
    if (autoPartyRoom(room, ids, roomLocked)) rm((o) => autoPartyRoom(o, ids, roomLocked) ?? o);
  }, []);
  const [counts, setCounts] = useState<Record<string, number>>(VARSAYILAN_SECIM);
  // Görev DUSMAN-KAGIT-1: düşman olarak seçilen kayıtlı karakterler (karakter kimliği → adet).
  const [foeChars, setFoeChars] = useState<Record<string, number>>(VARSAYILAN_KAGIT);
  /** Hazır kâğıt bossların hepsi (`data/kagit-dusmanlar.json`), veri `grup`una göre katlarda; var olan karakter düşman yoluyla seçilir. */
  const bossFoes = useMemo(kagitBosslar, []);
  const bossCrs = useMemo(() => Object.fromEntries(bossFoes.map((c) => [c.id, foeCr(c.sheet)])), []);
  const foeCrs = useMemo(() => Object.fromEntries(valid.map((c) => [c.id, foeCr(c.sheet)])), [props.characters]);
  /** Mahşer kadrolarının hayvanları: "Kadrosuyla ekle" ile gelir; canavar listesinde yer almaz. */
  const hayvanlar = useMemo(() => kadroHayvanlari(monsters), []);
  /** Kadrosu eklenen bosslar (boss listeden çıkınca düğme yeniden açılır). */
  const [kadrolu, setKadrolu] = useState<string[]>([]);
  // Görev BOSS-ATOLYESI (B3): Game Master'ın kayıtlı canavarları (kalıcı; eski "sıfırdan" formu da buraya yazar).
  const [customs, setCustoms] = useState<Monster[]>([]);
  const [showAtolye, setShowAtolye] = useState(false);
  const [storeError, setStoreError] = useState<string | null>(null);
  const reloadCustoms = () => { void loadStoredMonsters().then(setCustoms).catch(() => undefined); };
  useEffect(reloadCustoms, []);
  const blankMonster = (): CustomMonsterInput => ({ ...BLANK_MONSTER, attackName: t().gm.custom.defaultAttack });
  const [draft, setDraft] = useState<CustomMonsterInput>(blankMonster);
  const [showCustom, setShowCustom] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // Güç kademesi filtresi (çoklu seçim); boşsa bütün kademeler.
  const [tierFilter, setTierFilter] = useState<string[]>([]);
  const [mapId, setMapId] = useState(props.initial?.mapId ?? maps[0]?.id ?? '');
  const map = maps.find((m) => m.id === mapId) ?? maps[0];
  const mapSefer = map?.seferKurallari ?? [];
  const [variantId, setVariantId] = useState(props.initial?.variantId ?? map?.variants[0]?.id ?? '');
  const variant = map?.variants.find((v) => v.id === variantId) ?? map?.variants[0];
  const [optionsLocal, setOptions] = useState<string[]>([]);
  const [civilians, setCivilians] = useState(4);
  const [heroicNote, setHeroicNote] = useState<string | null>(null);
  const [civilianPlacement, setCivilianPlacement] = useState<CivilianPlacement>('far');
  const [civilianSeed, setCivilianSeed] = useState(1);
  const [civilianHexes, setCivilianHexes] = useState<Offset[]>([]);
  // Harita/varyant değişince masum sayısı haritanın varsayılanına (Taverna 4, Şehir Meydanı 6) döner.
  useEffect(() => {
    const m = maps.find((x) => x.id === mapId) ?? maps[0];
    const rule = m ? civilianRule(m.id, variantId || (m.variants[0]?.id ?? '')) : null;
    setCivilians(rule?.default ?? 4);
    setCivilianHexes([]);
  }, [mapId, variantId]);
  const [strictObjective, setStrictObjective] = useState(false);
  // Uyuyan ejderha varyantı: ejderha, uyandırma kipi (yalnızca yapay zekâ düşmanları) ve yüzdesi.
  const dragonConf = map && variant ? dragonSetup(map.id, variant.id) : null;
  const [dragon, setDragon] = useState<string | null>(null);
  const [dragonWake, setDragonWake] = useState<DragonWakeMode | null>(props.initial?.dragonWake ?? null);
  const [dragonChance, setDragonChance] = useState<number | null>(null);
  // Harita/varyant değişince ejderha ayarları varyantın varsayılanına döner (ilk açılışta değil).
  const dragonKey = useRef(`${mapId}/${variantId}`);
  useEffect(() => {
    if (dragonKey.current === `${mapId}/${variantId}`) return;
    dragonKey.current = `${mapId}/${variantId}`;
    setDragon(null); setDragonWake(null); setDragonChance(null);
  }, [mapId, variantId]);
  // Görev KESIM-VE-EKLEME: yeni yaratıklar ve füzyonlar SRD listesinin yanında (grubu satırda: "Lanetliler", "Füzyon"…).
  const all = useMemo(() => [...monsters, ...selectableKatalogMonsters(), ...customs], [customs]);
  // 330 canavar: varsayılan olarak seçili haritaya uyanlar (ortam listesi), "Tüm canavarlar" ile hepsi;
  // ada ya da "CR 5" yazarak süz; seçilenler hep görünür. Liste güç kademelerine ayrılır, CR'a göre sıralı.
  const [query, setQuery] = useState('');
  const [allMonsters, setAllMonsters] = useState(props.initial?.allMonsters ?? false);
  // Zar modu: fiziksel zarda inisiyatif zarları da burada, savaş kurulurken istenir.
  const [diceModeLocal, setDiceMode] = useState<DiceMode>('auto');
  const diceMode: DiceMode = room ? room.ayarlar.zarModu : diceModeLocal;
  // Kuyruk 43: çok altıgenli büyük yaratıklar (deneysel, varsayılan kapalı).
  const [multiHexLocal, setMultiHexLocal] = useState(false);
  // GARGANTUAN-UCUS: motor 3 ft (v2) haritada çok altıgeni her zaman açar (kapalı değer motora gönderilmez: `multiHexDefault`);
  // seçicinin Gargantuan uyarıları ve kutu bu gerçek durumu gösterir (kutu orada kilitli).
  const multiHexForced = multiHexDefault(map?.hexFeet);
  const multiHex = (room ? room.ayarlar.gelismis.cokAltigen : multiHexLocal) || multiHexForced;
  const setMultiHex = (v: boolean) => (room ? rm((o) => ({ ...o, ayarlar: { ...o.ayarlar, gelismis: { ...o.ayarlar.gelismis, cokAltigen: v } } })) : setMultiHexLocal(v));
  // HAVA-H1: hava (yalnız görsel; varsayılan Yok).
  const [weather, setWeather] = useState<string>(NO_WEATHER);
  // HAVA-H3-EK: kapalı haritada hava yalnız Game Master açarsa (varsayılan kapalı).
  const [weatherIndoor, setWeatherIndoor] = useState(false);
  const [aiDiffLocal, setAiDiff] = useState<{ party: AiDiff; enemies: AiDiff }>({ party: 'normal', enemies: 'normal' });
  const aiDiff = room ? room.ayarlar.zorluk : aiDiffLocal;
  // Görev K13B: ev kuralları (haritanın sefer bayrağıyla varsayılan; Game Master değiştirir).
  const [houseRules, setHouseRules] = useState<Record<HouseRuleId, boolean> | null>(null);
  // Kuyruk 24: harita mekaniği anahtarları ve parametreleri (harita ya da varyant değişince sıfırlanır).
  const [ruleTogglesLocal, setRuleToggles] = useState<Record<string, boolean>>({});
  const [ruleParamsLocal, setRuleParams] = useState<RuleParams>({});
  // Odada harita mekaniği anahtarları odanın kaydında (kimlik başına; haritada olmayan kimlik savaşa yazılmaz).
  const ruleToggles = room ? room.ayarlar.gelismis.ruleToggles : ruleTogglesLocal;
  const ruleParams: RuleParams = room ? room.ayarlar.gelismis.ruleParams : ruleParamsLocal;
  // Harita değişince liste haritanın varsayılanına döner (sefer kuralları haritaya bağlı).
  useEffect(() => { setHouseRules(null); hazirBirak(mapId); setGroupStates({}); if (!room) { setRuleToggles({}); setRuleParams({}); } }, [mapId]);
  // Görev S4: grup durumları ve komşuları (boş = haritanın varsayılanı).
  const [groupStates, setGroupStates] = useState<GroupChoice>({});
  // Görev S3: hedefler (undefined = haritanın hazır hedefleri; null = hedefsiz, eski kural).
  // Görev OD1C: hedef taslağı (yalnız tür; altıgen ve nesne haritada seçilir). Haritadaki hedefler (`undefined`) taslağa çevrilir.
  const [goalLocal, setGoalLocal] = useState<GoalsDraft | null | undefined>(undefined);
  const goalDraft = room ? room.ayarlar.hedefler : goalLocal;
  const setGoalDraft = (f: (d: GoalsDraft | null | undefined) => GoalsDraft | null | undefined) => {
    if (room) rm((o) => {
      const { hedefler, ...ayarlar } = o.ayarlar;
      const n = f(hedefler);
      return { ...o, ayarlar: { ...ayarlar, ...(n === undefined ? {} : { hedefler: n }) } };
    });
    else setGoalLocal(f);
  };
  // Görev HAZIR-SAVAS: kurulan hazır savaş; `once` seçilmeden önceki kurulum, `hedef` yazılan taslak.
  const [hazir, setHazir] = useState<(HazirKurulum & { hedef: GoalsDraft | null | undefined; once: DusmanSecimi & { hedef: GoalsDraft | null | undefined } }) | null>(null);
  const hazirAynen = !!hazir && counts === hazir.secim.canavar && foeChars === hazir.secim.kagit;
  /** Hazır savaş bırakılır: dokunulmamış liste ve görev seçimden önceki hâline döner, Game Master'ın değiştirdiği kalır. */
  const hazirBirak = (yeniHarita?: string) => {
    if (hazir) {
      if (hazirAynen) { setCounts(hazir.once.canavar); setFoeChars(hazir.once.kagit); }
      setHazir(null);
    }
    setGoalDraft((d) => { const g = hazir && JSON.stringify(d) === JSON.stringify(hazir.hedef) ? hazir.once.hedef : d; return yeniHarita === undefined ? g : resetForMap(g, yeniHarita); });
  };
  /** Haritanın kaydındaki görevin taslağı (Akın'ın kurduğu hedeflerle aynı). */
  const gorevTaslagi = (id: string): GoalsDraft | undefined => {
    const g = durakGorevi({ harita: { mapId, variantId }, gorev: id }), h = gorevKurulumu(g).goals;
    return g && h ? oneriTaslagi(h, mapId, { id, ad: g.ad }) : undefined;
  };
  const hazirSec = (k: HazirKurulum, yenile: boolean) => {
    // Görevsiz savaşta haritanın kendi hedefi de kurulmaz (Akın'daki gibi).
    const hedef = yenile && hazir ? hazir.hedef : k.gorev ? gorevTaslagi(k.gorev) : map?.goals ? null : undefined;
    setHazir({ ...k, hedef, once: hazir?.once ?? { canavar: counts, kagit: foeChars, hedef: goalDraft } });
    setCounts(k.secim.canavar); setFoeChars(k.secim.kagit);
    if (!yenile) setGoalDraft(() => hedef);
  };
  // HARITA-HEDEF: haritanın önerdiği hedef (varsayılan kapalı). Seçiliyken istediği seçenek (masumlar) ve ek nesneler savaşa girer.
  const oneri = map?.oneriHedef ?? null;
  const oneriAcik = !!oneri && oneriSecili(goalDraft, mapId);
  const gorevId = taslakGorevi(goalDraft, mapId);
  /** Taslaktaki görev (hazır savaştan) ya da öneri: nesneleri ve seçeneği savaşa girer. */
  const aktifHedef = gorevId ? durakGorevi({ harita: { mapId, variantId }, gorev: gorevId }) : oneriAcik ? oneri : null;
  /** Kurulumda aç/kapa düğmesi çizilen görev. */
  const gorevDugmesi = gorevId ?? hazir?.gorev, gorevKaydi = gorevDugmesi ? durakGorevi({ harita: { mapId, variantId }, gorev: gorevDugmesi }) : null;
  const oneriSecenek = aktifHedef?.secenekler ?? [];
  const options = [...optionsLocal, ...oneriSecenek.filter((x) => !optionsLocal.includes(x))];
  const mapGoals = useMemo(() => (map?.goals ? goalsFromData(map.goals) ?? null : null), [map]);
  const mapObjects = useMemo(() => presetObjects([...(map?.objects ?? []), ...(aktifHedef?.nesneler ?? [])]).map((o) => ({ id: o.id, kind: o.kind })), [map, aktifHedef]);
  // Kurulan savaşın katılımcıları (zarı atan oyuncu mu); tıklamada hemen gerektiği için ref.
  const starting = useRef<Combatant[]>([]);
  const isPlayer = (id: string) => starting.current.some((c) => c.id === id && c.side === 'party' && !c.civilian);
  const pendingRef = useRef<GoalsDraft | undefined>(undefined);
  // Görev ODA-2: çevrimiçi odada oyuncu karakterinin kurulum zarları (inisiyatif) sahibinin cihazında istenir.
  const remote: RemoteAsker | null = room ? uzakSorucu(room.id, (id) => starting.current.find((c) => c.id === id)?.ownerId) : null;
  const dice = useDiceFlow<Session>(diceMode, isPlayer, (s) => props.onStart(s, pendingRef.current), Math.random, undefined, remote);
  const pool = useMemo(() => (allMonsters ? all : all.filter((m) => fitsMap(m.id, mapId))), [all, allMonsters, mapId]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cr = /^cr\s*(\S+)$/.exec(q)?.[1];
    const hit = (m: Monster) => (q ? (cr ? m.cr === cr : m.name.toLowerCase().includes(q)) : pool.includes(m));
    // Kış varyantında (Dağ kış) soğuk iklim canavarları her kademenin başında.
    const cold = (m: Monster) => (winterPick(m.id, variant?.id ?? '') ? 0 : 1);
    const tierOk = (m: Monster) => tierFilter.length === 0 || tierFilter.includes(tierOf(m.cr).id);
    return all.filter((m) => (counts[m.id] ?? 0) > 0 || (pool.includes(m) && hit(m) && tierOk(m)))
      .sort((a, b) => cold(a) - cold(b) || crNumber(a.cr) - crNumber(b.cr) || a.name.localeCompare(b.name));
  }, [all, pool, query, counts, variant, tierFilter]);
  // FUZYON-KUYRUK 2: füzyonlar kademelerin dışında kendi katında (tek işaret `isFusionMonster`; arama, kademe süzgeci ve "Tüm canavarlar" aynı).
  const tiers = TIERS.map((t) => ({ tier: t, list: shown.filter((m) => !isFusionMonster(m) && !isBossKatalogMonster(m) && tierOf(m.cr) === t) })).filter((g) => g.list.length > 0);
  const fusions = shown.filter(isFusionMonster);
  // SECICI-BOSS-GORUNUR: Mühür Ruhu, taş ejderhası ve Kadim kayıtları da kendi katında; aynı adlı ikinci kayıt (Dragon of Hexonia, Cosmic Phoenix) işaretlenir.
  const bosses = shown.filter(isBossKatalogMonster);
  const secondLook = (m: Monster) => isBossKatalogMonster(m) && all.find((o) => isBossKatalogMonster(o) && o.name === m.name) !== m;
  const resolved = resolveDraft(goalDraft);
  if (!map || !variant) return null;
  const optional = optionalRules(map.id, variant.id);
  const indoorMap = kapaliHarita(map.id, variant.id);
  /** Sayaçların savaş planı; hazır savaşın düşmanları Akın'daki can çarpanıyla. */
  const olcek = (id: string) => (hazir && hazir.can !== 1 && (hazir.secim.canavar[id] ?? hazir.secim.kagit[id]) ? { can: hazir.can } : {});
  const dusmanPlani = (sec: DusmanSecimi) => ({
    enemies: [
      ...all.filter((m) => (sec.canavar[m.id] ?? 0) > 0).map((m) => ({ monster: m, count: sec.canavar[m.id] ?? 0, ...olcek(m.id) })),
      ...hayvanlar.filter((h) => (sec.canavar[h.key] ?? 0) > 0).map((h) => ({ monster: h.monster, count: sec.canavar[h.key] ?? 0, name: h.ad.tr, ...olcek(h.key) })),
    ],
    sheetEnemies: [...valid, ...bossFoes].filter((x) => (sec.kagit[x.id] ?? 0) > 0).map((x) => ({ id: x.id, sheet: x.sheet, count: sec.kagit[x.id] ?? 0, ...olcek(x.id) })),
  });
  const plan = {
    party: ready.filter((c) => party.includes(c.id)).map((c) => ({ id: c.id, sheet: c.sheet, ...(c.status ? { status: c.status } : {}),
      ...(c.yoldaslar ? { yoldaslar: c.yoldaslar } : {}), ...(c.yoldasSecili ? { yoldasSecili: c.yoldasSecili } : {}) })),
    carryRule: storedCarryRule(),
    ...dusmanPlani({ canavar: counts, kagit: foeChars }),
    // Aynalama kaldırıldı (Görev G arayüz, Kuyruk 19 motor: kural sürümü 16); eski aynalı kayıtlar açılır.
    mapId: map.id, variantId: variant.id,
    options: options.filter((o) => optional.some((r) => r.id === o)),
    civilians: Math.min(civilians, maxCivilians(map.id, variant.id, false)),
    civilianPlacement, civilianSeed, civilianHexes, strictObjective,
    ...(dragonConf ? {
      dragon: dragon ?? dragonConf.dragon, dragonWake: dragonWake ?? dragonConf.mode, dragonWakeChance: dragonChance ?? dragonConf.chancePct,
    } : {}),
  };
  // Görev MALEK-HARITA-V2: seçilen kâğıt bossun kendi haritası; yalnız öneri, zorunlu değil.
  const bossMaps = bossMapsOf(plan.sheetEnemies.map((e) => e.sheet), maps, map.id);
  const civilianMax = maxCivilians(map.id, variant.id, false);
  const manual = options.includes('objective') && civilianPlacement === 'manual';
  /** Elle yerleşim: boş geçerli altıgene dokununca masum konur, masum olan altıgende kaldırılır. */
  const toggleCivilian = (h: Offset) => {
    const at = civilianHexes.findIndex((x) => x.col === h.col && x.row === h.row);
    if (at >= 0) setCivilianHexes(civilianHexes.filter((_, i) => i !== at));
    else if (civilianHexes.length < plan.civilians && !civilianHexProblem(map.id, variant.id, false, h)) setCivilianHexes([...civilianHexes, h]);
  };
  // Kuyruk K69: çok altıgen açıkken Gargantuan yalnız orta/geniş haritada (5 ft'te en az 21×11, 3 ft'te 35×18); klasik haritada red.
  const smallMap = gargantuanTooBig(map?.size, [{ monster: { size: 'G' } }], true, map?.hexFeet);
  // Görev YOLDAS-SAVAS: Gargantuan yoldaş da aynı yer denetiminden geçer.
  const yerIsteyen = [...plan.enemies, ...plan.party.flatMap((p) => { const g = gidenYoldas(p); return g ? [{ monster: g.m }] : []; })];
  const gargSmall = gargantuanTooBig(map?.size, yerIsteyen, multiHex, map?.hexFeet);
  // GARGANTUAN-UCUS: ret metni haritanın ölçeğinden (3 ft: 37 altıgen, en az 35×18); boyut yetse de açık alan yoksa uyarı.
  const gargHex = hexCountAt('G', map?.hexFeet ?? 5), gargMin = gargantuanMinGrid({ hexFeet: map?.hexFeet });
  const gargSmallText = t().gm.multiHex.gargantuanSmall(gargHex, gargMin.cols, gargMin.rows);
  const noRoomMap = !smallMap && gargantuanNoRoom(map?.id, variant?.id, [{ monster: { size: 'G' } }], true);
  const gargNoRoom = !gargSmall && gargantuanNoRoom(map?.id, variant?.id, yerIsteyen, multiHex);
  const gargNoRoomText = t().gm.multiHex.gargantuanNoRoom(gargHex);
  const problems = [...planProblems(plan), ...(gargSmall ? [gargSmallText] : []), ...(gargNoRoom ? [gargNoRoomText] : [])];
  // Denge turu (madde 6): yenilenen düşman (Troll) varken partide ateş/asit kaynağı yoksa uyarı.
  const regenFoes = plan.enemies.some((e) => (e.monster.regeneration ?? 0) > 0) ? regenWarning(planParticipants(plan)) : [];
  // TEMIZLIK-DND C kararı: SRD 5.2.1 karşılaşma bütçesi (yalnız gösterim) ve tek boss ipucu.
  const xpDiff = planDifficulty(plan);
  const draftProblems = customMonsterProblems(draft);
  const draftCr = customMonsterCr(draft);
  const setCount = (id: string, n: number) => setCounts((c) => ({ ...c, [id]: Math.max(0, Math.min(12, n)) }));
  const num = (v: string) => Number(v);
  const L = t();
  const G = L.gm;
  const D = L.dice;
  const tierName = (id: string) => G.tierNames[id] ?? id;

  // ARAYUZ-SADE-3: canavar satırı (seçilenler ve kademe katları ortak).
  // Taş ejderhasının canı ve AC'si savaştaki (denge katmanlı) değer; Dungeondex ile aynı kaynak.
  const guncel = (m: Monster) => gemTam3Monster(m, CURRENT_RULES);
  const monsterRow = (m: Monster) => (
          <div className="monster-row" key={m.id}>
            <span><b>{m.name}</b>{winterPick(m.id, variant.id) && <span className="winter" title={G.winter}> ❄</span>}{multiHex && (smallMap || noRoomMap) && m.size === 'G' && <span className="garg-small" title={smallMap ? gargSmallText : gargNoRoomText}> ⚠</span>} <small>CR {m.cr} · HP {guncel(m).hp} · AC {guncel(m).ac}{fuzyonEk.has(m.id) ? ` · ${G.fusionGroup}` : ''}{secondLook(m) ? ` · ${G.secondLook}` : ''}{monsterEnv(m.id) ? ` · ${monsterEnv(m.id)?.tema}` : ''}</small></span>
            {customs.some((x) => x.id === m.id) && (confirmDelete === m.id
              ? <span className="confirm">
                  <button className="danger" onClick={() => {
                    void import('../app/bossAtolyeStore').then((st) => st.canavarSil(m.id)).then(reloadCustoms);
                    setCustoms((c) => c.filter((x) => x.id !== m.id));
                    setCounts((c) => { const n = { ...c }; delete n[m.id]; return n; });
                    setConfirmDelete(null);
                  }}>{L.common.confirmDelete}</button>
                  <button className="ghost" onClick={() => setConfirmDelete(null)}>{L.common.cancel}</button>
                </span>
              : <button className="ghost" aria-label={G.del(m.name)} onClick={() => setConfirmDelete(m.id)}>{L.common.delete}</button>)}
            <span className="stepper">
              <button aria-label={G.dec(m.name)} onClick={() => setCount(m.id, (counts[m.id] ?? 0) - 1)}>−</button>
              <b>{counts[m.id] ?? 0}</b>
              <button aria-label={G.inc(m.name)} onClick={() => setCount(m.id, (counts[m.id] ?? 0) + 1)}>+</button>
            </span>
          </div>
  );
  const picked = all.filter((m) => (counts[m.id] ?? 0) > 0);
  const searching = query.trim() !== '' || tierFilter.length > 0;
  const stepper = (name: string, n: number, set: (n: number) => void, L2: { dec: (n: string) => string; inc: (n: string) => string }) => (
    <span className="stepper">
      <button aria-label={L2.dec(name)} onClick={() => set(n - 1)}>−</button>
      <b>{n}</b>
      <button aria-label={L2.inc(name)} onClick={() => set(n + 1)}>+</button>
    </span>
  );
  /** Hazır savaşın listesi bu partiyle haritaya yerleşiyor mu (deneme kurulumu; savaş durumu atılır). */
  const hazirSigar = (sec: DusmanSecimi, gorev: string | undefined): boolean => {
    const foes = planParticipants({ ...plan, ...dusmanPlani(sec) });
    return Object.values(createMapBattle(foes, { mapId: map.id, variantId: variant.id, ...gorevKurulumu(durakGorevi({ harita: { mapId: map.id, variantId: variant.id }, gorev })), suda: suCanlilari(foes), ...(multiHex ? { multiHex: true } : {}) }, seededRng(1)).state.combatants).every((c) => c.pos || c.side !== 'enemies');
  };
  const setFoe = (id: string, n: number) => setFoeChars((f) => ({ ...f, [id]: Math.max(0, Math.min(12, n)) }));
  // Hazır kâğıt bosslar: arama (ad ya da "CR 21") ve kademe süzgeci canavarlarla aynı; seçilen üstte.
  const bossGorunur = (b: (typeof bossFoes)[number]) => {
    const q = query.trim().toLowerCase(), cr = /^cr\s*(\S+)$/.exec(q)?.[1], own = bossCrs[b.id] ?? '';
    return (!q || (cr ? own === cr : b.sheet.name.toLowerCase().includes(q))) && (tierFilter.length === 0 || tierFilter.includes(tierOf(own).id));
  };
  const pickedBosses = bossFoes.filter((b) => (foeChars[b.id] ?? 0) > 0);
  const pickedAnimals = hayvanlar.filter((h) => (counts[h.key] ?? 0) > 0);
  const kadroEkle = (id: string, k: NonNullable<ReturnType<typeof mahserKadrosu>>) => {
    const yeni = kadroSecimi({ canavar: counts, kagit: foeChars }, k, id);
    setCounts(yeni.canavar);
    setFoeChars(yeni.kagit);
    setKadrolu((x) => [...x.filter((y) => y !== id), id]);
  };
  const bossRow = (b: (typeof bossFoes)[number]) => {
    const kadro = mahserKadrosu(b.id);
    const eslik = kadro ? Object.keys(kadroSayaclari(kadro, b.id).canavar).map((x) => hayvanlar.find((h) => h.key === x)?.ad[getLang()] ?? all.find((m) => m.id === x)?.name ?? x) : [];
    return (
      <div className="monster-row" key={b.id} data-boss={b.id}>
        <span><b>{b.sheet.name}</b> <small>{b.sheet.bossProfili?.cr ? G.sheetFoes.lineCr(sheetClassLevel(b.sheet), b.sheet.bossProfili.cr) : G.sheetFoes.lineLv(sheetClassLevel(b.sheet), b.sheet.level)}{kadro && tekBasina(kadro) ? ` · ${G.sheetFoes.alone}` : ''}</small>
          {b.uyari && <span className="warn"> ⚠ {G.sheetFoes.warn[b.uyari] ?? b.uyari}</span>}</span>
        {kadro && !tekBasina(kadro) && (
          <button className="ghost roster-add" title={G.sheetFoes.rosterOf(b.sheet.name, eslik.join(', '))} aria-label={G.sheetFoes.rosterOf(b.sheet.name, eslik.join(', '))}
            disabled={(foeChars[b.id] ?? 0) > 0 && kadrolu.includes(b.id)} onClick={() => kadroEkle(b.id, kadro)}>{G.sheetFoes.roster}</button>
        )}
        {stepper(b.sheet.name, foeChars[b.id] ?? 0, (n) => setFoe(b.id, n), G.sheetFoes)}
      </div>
    );
  };

  return (
    <div className="menu-screen">
      <main className="app wide">
        <header>
          <h1>{props.title ?? (room ? G.title : t().oda.quickTitle)}</h1>
          <button className="ghost" onClick={props.onBack}>{props.backLabel ?? L.common.home}</button>
        </header>

        {/* ARAYUZ-SADE-3: sıra parti → harita → düşmanlar → hedefler; oda ayarları, çevrimiçi oda ve Serüven altta; Savaşı kur alttaki yapışkan çubukta. */}
        {room && props.roomTop}


        <section className="panel">
          <h2>{G.party(plan.party.length, MAX_PARTY)}</h2>
          {room && <p className="mute">{t().oda.partyHelp}</p>}
          {ready.length === 0 && (
            <p className="empty-state">{valid.length > 0 && !valid.some(aktifMi) ? L.player.kadro.empty.aktif : G.partyEmpty}</p>
          )}
          <p className={`mute party-limit${partyFull ? ' full' : ''}`}>{G.partyLimit(MAX_PARTY, partyFull)}</p>
          <div className="chips">
            {ready.map((c) => (
              <span key={c.id} className="gm-parti-uye">
              <label data-testid="party-chip" className={`chip${party.includes(c.id) ? ' on' : ''}${partyFull && !party.includes(c.id) ? ' off' : ''}`}>
                <input type="checkbox" checked={party.includes(c.id)} disabled={partyFull && !party.includes(c.id)}
                  onChange={(e: { target: { checked: boolean } }) => (room
                    ? rm((o) => (e.target.checked ? joinRoom(partiAktif(o, props.characters), c.id) : leaveRoom(o, c.id)))
                    : setParty(e.target.checked ? (partyFull ? party : [...party, c.id]) : party.filter((x) => x !== c.id)))} />
                {c.sheet.name} ({sheetClassLevel(c.sheet)}){c.status ? ` · ${hpText(c)}` : ''}{heroicOf(c) ? ' ✦' : ''}
              </label>
              {/* Görev AKIN-YOLDAS: savaşa götürdüğü yoldaş karakterin yanında. */}
              {props.onUpdateCharacters && <YoldasDugmesi c={c} gm onUpdate={yoldasYaz} kapali={roomLocked ? t().yoldas.savas : null} kilit={yoldasKilitNedeni(c, kopyalar)} />}
              </span>
            ))}
            {blocked.map((c) => (
              <span key={c.id} className="chip off">{c.sheet.name} · {G.blocked[statusBlock(c) ?? ''] ?? ''}</span>
            ))}
          </div>
          {/* Görev YOLDAS-SAVAS: güçlü yoldaş uyarısı (yalnız bilgi). */}
          {ready.filter((c) => party.includes(c.id)).map((c) => <YoldasUyarisi key={c.id} c={c} />)}
          {/* Kuyruk K49: Game Master seviye değiştirir (yükseltme: ortalama HP, yeni özellik ve slotlar; düşürme onaylı). */}
          {props.onUpdateCharacters && ready.length > 0 && (
            <details className="gm-levels">
              <summary>{G.levelChange}</summary>
              {ready.map((c) => (
                <label key={c.id} className="gm-row">{c.sheet.name}
                  <select value={c.sheet.level} onChange={(e: { target: { value: string } }) => {
                    const to = Number(e.target.value);
                    if (to < c.sheet.level && !window.confirm(G.levelDownConfirm(c.sheet.name, c.sheet.level, to))) return;
                    props.onUpdateCharacters?.(props.characters.map((x) => (x.id === c.id ? changeLevel(x, to, new Date().toISOString()) : x)));
                  }}>
                    {Array.from({ length: MAX_LEVEL }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                  </select>
                </label>
              ))}
            </details>
          )}
          {/* Görev HEROIC-INSPIRATION-TAM: Game Master savaş dışında Heroic Inspiration verir (kâğıda yazılır; en çok bir). */}
          {props.onUpdateCharacters && ready.length > 0 && (
            <details className="gm-heroic">
              <summary>{t().player.heroicTitle}</summary>
              <HeroicGrant members={ready.map((c) => ({ id: c.id, name: c.sheet.name, status: currentStatus(c.sheet, c.status) }))}
                onGrant={(statuses, note) => { setHeroicNote(note); props.onUpdateCharacters?.(props.characters.map((c) => (statuses[c.id] ? { ...c, status: statuses[c.id] } : c))); }} />
              {heroicNote && <small className="ok">{heroicNote}</small>}
            </details>
          )}
          {props.onUpdateCharacters && props.characters.length > 0 && (
            <KadroPanel characters={props.characters} kopyalar={new Set(room?.cevrimici.map((g) => g.karakterId))} kilitli={roomLocked}
              onIslem={(c, islem) => props.onUpdateCharacters?.(props.characters.map((x) => (x.id === c.id ? kadroIslemi(x, islem) : x)))} />
          )}
          {props.onUpdateCharacters && valid.some((c) => kadroOf(c) !== 'olu') && (
            <YoldaslarPanel characters={valid.filter((c) => kadroOf(c) !== 'olu')} kopyalar={kopyalar} kilitli={roomLocked} onUpdate={yoldasYaz} />
          )}
          {/* Kuyruk K51: hizalanma paneli (ev kuralı açıkken). Ölü kâğıt salt okunur. */}
          {props.onUpdateCharacters && alignmentEnabled() && props.characters.some((c) => kadroOf(c) !== 'olu') && (
            <AlignmentPanel characters={props.characters.filter((c) => kadroOf(c) !== 'olu')}
              onUpdate={(list) => { const m = new Map(list.map((c) => [c.id, c])); props.onUpdateCharacters?.(props.characters.map((c) => m.get(c.id) ?? c)); }} moralBond={alignmentMoralOn(houseRules ?? houseRuleDefaults(mapSefer, characterHouseRules()))} />
          )}
          {tired.length > 0 && props.onUpdateCharacters && (
            <div className="gm-row">
              <small className="mute">{G.restNote}</small>
              {/* Görev METIN-DUZELT: toplu uzun dinlenme kamp sayılır (Gece Şiiri, Gök Rehberi: `kampMorali`). */}
              <button className="ghost" onClick={() => props.onUpdateCharacters?.(kampMorali(props.characters.map((c) =>
                (tired.includes(c) ? yoldasDinlenmesi(alignmentLongRest({ ...c, status: longRestStatus(c.sheet, c.status) }), 'uzun', tired) : c)), !indoorMap))}>{G.restAll}</button>
            </div>
          )}
        </section>

        <section className="panel">
          <h2>{G.map}</h2>
          <div className="gm-row">
            {/* Kuyruk 25: iki adımlı seçici: önce bölge (Derinlikler Yeraltı'nın altında; `ust`), sonra bölgenin harita kartları.
                Gizli haritalar (`gizli`: yer tutucu görselli deneme haritaları, yalnızca başka haritadan girilen) listede yok. */}
            <div className="chips region-chips" role="radiogroup" aria-label={G.region}>
              {mapRegions(maps.filter((m) => pickerVisible(m))).map(({ id, list }) => (
                <button key={id} type="button" data-region={id} data-testid="map-region" role="radio" aria-checked={regionOf(map) === id} className={`chip${regionOf(map) === id ? ' on' : ''}`}
                  onClick={() => { const first = list[0]; if (first && regionOf(map) !== id) { setMapId(first.id); setVariantId(first.variants[0]?.id ?? ''); setOptions([]); } }}>
                  {G.regions[id] ?? id}
                </button>
              ))}
            </div>
            <div className="map-cards" role="radiogroup" aria-label={G.map}>
              {(mapRegions(maps.filter((m) => pickerVisible(m))).find((g) => g.id === regionOf(map))?.list ?? []).map((m) => (
                <button key={m.id} type="button" data-map={m.id} data-testid="map-card" role="radio" aria-checked={m.id === map.id} className={`map-card${m.id === map.id ? ' on' : ''}`}
                  onClick={() => { setMapId(m.id); setVariantId(m.variants[0]?.id ?? ''); setOptions([]); }}>
                  <img loading="lazy" src={`${BASE}${m.variants[0]?.image ?? ''}`} alt="" />
                  {finalHaritasi(m.id) && <span className="map-final" data-testid="map-final">{G.finalMap}</span>}
                  <b>{haritaAdi(m)}</b>
                  <small className="mute">{m.size.cols}×{m.size.rows}{dayNight(m) ? ` · ${G.dayNight}` : ''}</small>
                </button>
              ))}
            </div>
            {/* Varyantlar hep görünür düğmeler; gündüz/gece çifti tek kartın "Gündüz / Gece" anahtarı (Kuyruk 25). */}
            <div className={`chips variant-chips${dayNight(map) ? ' daynight' : ''}`} role="radiogroup" aria-label={G.variant}>
              {map.variants.map((v) => (
                <label key={v.id} className={`chip${v.id === variant.id ? ' on' : ''}`}>
                  <input type="radio" name="variant" value={v.id} checked={v.id === variant.id}
                    onChange={() => { setVariantId(v.id); setOptions([]); }} />
                  {dayNight(map) ? (v.id === dayNight(map)?.night ? G.night : G.day) : variantLabel(v, getLang())}{dragonSetup(map.id, v.id) ? ' 🐉' : ''}
                </label>
              ))}
            </div>
            {isWideMap(map) && <p className="mute map-desc">{G.mapInfo[map.id]?.desc ?? ''} {G.mapSize(map.size.cols, map.size.rows)}</p>}
            {optional.map((r) => (
              <label className="toggle" key={r.id}>
                <input type="checkbox" checked={options.includes(r.id)} disabled={oneriSecenek.includes(r.id)}
                  onChange={(e: { target: { checked: boolean } }) => setOptions((o) => (e.target.checked ? [...o, r.id] : o.filter((x) => x !== r.id)))} />
                {r.id === 'darkness' ? G.darkness : r.id === 'objective' ? G.objective : r.id}
              </label>
            ))}
            {options.includes('objective') && (
              <span className="stepper" aria-label={G.civiliansLabel}>
                <button aria-label={G.civDec} disabled={plan.civilians <= 0}
                  onClick={() => { setCivilians(Math.max(0, plan.civilians - 1)); setCivilianHexes((hs) => hs.slice(0, Math.max(0, plan.civilians - 1))); }}>−</button>
                <b>{G.civilianCount(plan.civilians)}</b>
                <button aria-label={G.civInc} disabled={plan.civilians >= civilianMax}
                  onClick={() => setCivilians(Math.min(civilianMax, plan.civilians + 1))}>+</button>
              </span>
            )}
            {options.includes('objective') && (
              <select aria-label={G.civPlacement} value={civilianPlacement}
                onChange={(e: { target: { value: string } }) => setCivilianPlacement(e.target.value as CivilianPlacement)}>
                <option value="far">{G.placement.far}</option>
                <option value="middle">{G.placement.middle}</option>
                <option value="random">{G.placement.random}</option>
                <option value="manual">{G.placement.manual}</option>
              </select>
            )}
            {options.includes('objective') && civilianPlacement === 'random' && (
              <button onClick={() => setCivilianSeed(1 + Math.floor(Math.random() * 1e9))}>{G.reroll}</button>
            )}
            {options.includes('objective') && (
              <label className="toggle" title={G.strictHint}>
                <input type="checkbox" checked={strictObjective}
                  onChange={(e: { target: { checked: boolean } }) => setStrictObjective(e.target.checked)} />
                {G.strict}
              </label>
            )}
            {dragonConf && (
              <select aria-label={G.dragon} value={plan.dragon} onChange={(e: { target: { value: string } }) => setDragon(e.target.value)}>
                {dragonConf.dragons.map((id) => <option key={id} value={id}>{G.sleeping(monsters.find((m) => m.id === id)?.name ?? id)}</option>)}
              </select>
            )}
            {dragonConf && (
              <select aria-label={G.wake} value={plan.dragonWake}
                title={G.wakeHint}
                onChange={(e: { target: { value: string } }) => setDragonWake(e.target.value as DragonWakeMode)}>
                <option value="never">{G.wakeMode.never}</option>
                <option value="chance">{G.wakeMode.chance}</option>
                <option value="gm">{G.wakeMode.gm}</option>
              </select>
            )}
            {dragonConf && plan.dragonWake === 'chance' && (
              <label className="toggle">
                {G.wakeChance}
                <input type="number" min={0} max={100} aria-label={G.wakeChanceLabel} value={plan.dragonWakeChance} style={{ width: '4em' }}
                  onChange={(e: { target: { value: string } }) => setDragonChance(Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))))} />
              </label>
            )}
          </div>
          <div className="map-thumb-wrap">
            <img className="map-thumb" src={`${BASE}${variant.image}`} alt={`${haritaAdi(map)} — ${variantLabel(variant, getLang())}`} />
            {manual && (
              <svg className="thumb-hexes" viewBox={`0 0 ${worldOf(map.size).w} ${worldOf(map.size).h}`} role="img" aria-label={G.civPlacementLabel}>
                {allHexes(map.size).map((h) => {
                  const bad = civilianHexProblem(map.id, variant.id, false, h);
                  const idx = civilianHexes.findIndex((x) => x.col === h.col && x.row === h.row);
                  const c = hexCenter(h);
                  return (
                    <g key={`${h.col},${h.row}`} onClick={() => toggleCivilian(h)} className={idx >= 0 ? 'civ on' : bad ? 'civ bad' : 'civ ok'}>
                      <polygon points={hexPoints(h)}><title>{bad ?? (idx >= 0 ? G.civRemove : G.civPlace)}</title></polygon>
                      {idx >= 0 && <text x={c.x} y={c.y + 12}>M{idx + 1}</text>}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
          {manual && <p className="mute">{G.manualNote(civilianHexes.length, plan.civilians)}</p>}
        </section>

        <Suspense fallback={null}>
          <HazirSavas mapId={map.id} variantId={variant.id} seviyeler={plan.party.map((p) => p.sheet.level)} secili={hazir} dokunulmadi={hazirAynen}
            sigar={hazirSigar} onSec={hazirSec} onKendim={() => hazirBirak()} />
        </Suspense>

        <section className="panel">
          <h2>{G.enemies(plan.enemies.reduce((n, e) => n + e.count, 0) + plan.sheetEnemies.reduce((n, e) => n + e.count, 0))}</h2>
          <div className="monster-filter">
            <input className="monster-search" type="search" placeholder={G.search(pool.length)} aria-label={G.searchLabel}
              value={query} onChange={(e: { target: { value: string } }) => setQuery(e.target.value)} />
            <details className="tier-filter">
              <summary aria-label={G.tier}>{G.tierSummary(tierFilter.length === 0 ? L.common.all : TIERS.filter((x) => tierFilter.includes(x.id)).map((x) => tierName(x.id)).join(', '))}</summary>
              <div className="tier-options" role="group" aria-label={G.tierOptions}>
                {TIERS.map((t) => (
                  <label key={t.id} className="toggle">
                    <input type="checkbox" checked={tierFilter.includes(t.id)}
                      onChange={(e: { target: { checked: boolean } }) => setTierFilter((f) => (e.target.checked ? [...f, t.id] : f.filter((x) => x !== t.id)))} />
                    {tierName(t.id)} <small>({t.label})</small>
                  </label>
                ))}
                {tierFilter.length > 0 && <button className="ghost" onClick={() => setTierFilter([])}>{L.common.all}</button>}
              </div>
            </details>
            <label className="toggle">
              <input type="checkbox" aria-label={G.allMonsters} checked={allMonsters}
                onChange={(e: { target: { checked: boolean } }) => setAllMonsters(e.target.checked)} /> {G.allMonsters}
            </label>
          </div>
          <p className="mute monster-scope">{allMonsters ? G.scopeAll(all.length) : G.scopeMap(haritaAdi(map), pool.length)}</p>
          {/* Görev ODA-8b: hazır karşılaşma (bölge üreteci); Yerleştir canavar adetlerini değiştirir, kâğıt düşmanlar kalır. */}
          <HazirKarsilasma map={{ id: map.id, variantId: variant.id, ...(map.size ? { size: map.size } : {}), ...(map.hexFeet ? { hexFeet: map.hexFeet } : {}) }}
            mapName={haritaAdi(map)} levels={plan.party.map((p) => p.sheet.level)} multiHex={multiHex}
            monster={(id) => { const m = all.find((x) => x.id === id); return m ? { name: m.name, cr: String(m.cr) } : undefined; }}
            onPlace={(enemies) => setCounts(enemies)} />
          {/* ARAYUZ-SADE-3: seçilen düşmanlar üstte; kademeler katlı (arama ya da kademe süzgeci varken açık). */}
          <div className="monster-list">
            {picked.length + pickedBosses.length + pickedAnimals.length > 0 && <h3 className="monster-picked">{L.oda.pickedFoes(picked.length + pickedBosses.length + pickedAnimals.length)}</h3>}
            {pickedBosses.map(bossRow)}
            {bossMaps.map((m) => (
              <p className="boss-map-hint" role="note" key={m.id}>{G.sheetFoes.ownMap(haritaAdi(m))}{' '}
                <button className="ghost" onClick={() => { setMapId(m.id); setVariantId(m.variants[0]?.id ?? ''); setOptions([]); }}>{G.sheetFoes.ownMapGo}</button></p>
            ))}
            {pickedAnimals.map((h) => (
              <div className="monster-row" key={h.key}>
                <span><b>{h.ad[getLang()]}</b> <small>CR {h.monster.cr} · HP {h.monster.hp} · AC {h.monster.ac}</small></span>
                {stepper(h.ad[getLang()], counts[h.key] ?? 0, (n) => setCount(h.key, n), G)}
              </div>
            ))}
            {picked.map((m) => monsterRow(m))}
            {tiers.map(({ tier, list }) => ({ tier, list: list.filter((m) => !picked.includes(m)) })).filter((g) => g.list.length > 0).map(({ tier, list }) => (
              <details key={`k-${tier.id}`} className="tier-fold" open={searching}>
                <summary><h3 className="monster-tier">{tierName(tier.id)} <small>({tier.label}) · {list.length}</small></h3></summary>
                {list.map((m) => monsterRow(m))}
              </details>
            ))}
            {((fl) => fl.length > 0 && (
              <details key="k-fuzyon" className="tier-fold fusion-fold" open={searching}>
                <summary><h3 className="monster-tier">{G.fusionGroup} <small>· {fl.length}</small></h3></summary>
                {fl.map((m) => monsterRow(m))}
              </details>
            ))(fusions.filter((m) => !picked.includes(m)))}
            {((bl) => bl.length > 0 && (
              <details key="k-boss" className="tier-fold boss-fold" open={searching}>
                <summary><h3 className="monster-tier">{G.bossGroup} <small>· {bl.length}</small></h3></summary>
                {bl.map((m) => monsterRow(m))}
              </details>
            ))(bosses.filter((m) => !picked.includes(m)))}
            {KAGIT_GRUPLARI.map((g) => ({ g, list: bossFoes.filter((b) => b.grup === g && !pickedBosses.includes(b) && bossGorunur(b)) })).filter((x) => x.list.length > 0).map(({ g, list }) => (
              <details key={`k-kagit-${g}`} className="tier-fold sheet-boss-fold" data-grup={g} open={searching}>
                <summary><h3 className="monster-tier">{G.sheetFoes.groups[g] ?? g} <small>· {list.length}</small></h3></summary>
                {list.map(bossRow)}
              </details>
            ))}
          </div>
          {valid.length > 0 && (
            <details className="sheet-foes" open={valid.some((c) => (foeChars[c.id] ?? 0) > 0)}>
              <summary>{G.sheetFoes.title(valid.reduce((n, c) => n + (foeChars[c.id] ?? 0), 0))}</summary>
              <p className="mute">{G.sheetFoes.hint}</p>
              <div className="monster-list">
                {valid.map((c) => (
                  <div className="monster-row" key={c.id}>
                    <span><b>{c.sheet.name}</b> <small>{G.sheetFoes.line(sheetClassLevel(c.sheet), foeCrs[c.id] ?? '?')}</small>
                      {party.includes(c.id) && <span className="warn" title={G.sheetFoes.inParty}> ⚠ {G.sheetFoes.inParty}</span>}</span>
                    {stepper(c.sheet.name, foeChars[c.id] ?? 0, (n) => setFoe(c.id, n), G.sheetFoes)}
                  </div>
                ))}
              </div>
            </details>
          )}
          <div className="form-row">
            <button className="ghost" onClick={() => setShowCustom((x) => !x)}>{G.customToggle(showCustom)}</button>
            <button className="ghost" aria-expanded={showAtolye} onClick={() => setShowAtolye((x) => !x)}>{L.atolyeUi.open}</button>
          </div>
          {storeError && <p className="error">{storeError}</p>}
          {showAtolye && (
            <Suspense fallback={null}>
              <BossAtolye onClose={() => setShowAtolye(false)} onChanged={reloadCustoms} picked={counts}
                onPick={(id) => { reloadCustoms(); setCount(id, Math.max(1, counts[id] ?? 0)); }} />
            </Suspense>
          )}
          {showCustom && (
            <div className="custom-monster">
              <div className="form-row">
                <label>{G.custom.name} <input value={draft.name} maxLength={CUSTOM_NAME_MAX}
                  onChange={(e: { target: { value: string } }) => setDraft({ ...draft, name: e.target.value.slice(0, CUSTOM_NAME_MAX) })} />
                  <small className="counter" aria-live="polite" aria-label={G.custom.nameCount(draft.name.length, CUSTOM_NAME_MAX)}>{draft.name.length}/{CUSTOM_NAME_MAX}</small></label>
                <label>{G.custom.ac} <input type="number" value={draft.ac} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, ac: num(e.target.value) })} /></label>
                <label>{G.custom.hp} <input type="number" value={draft.hp} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, hp: num(e.target.value) })} /></label>
                <label>{G.custom.speed} <input type="number" step={5} value={draft.speed} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, speed: num(e.target.value) })} /></label>
              </div>
              <div className="form-row">
                <label>{G.custom.attack} <input value={draft.attackName} maxLength={CUSTOM_ATTACK_MAX}
                  onChange={(e: { target: { value: string } }) => setDraft({ ...draft, attackName: e.target.value.slice(0, CUSTOM_ATTACK_MAX) })} />
                  <small className="counter" aria-live="polite">{draft.attackName.length}/{CUSTOM_ATTACK_MAX}</small></label>
                <label>{G.custom.bonus} <input type="number" value={draft.attackBonus} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, attackBonus: num(e.target.value) })} /></label>
                <label>{G.custom.damage} <input value={draft.damage} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, damage: e.target.value })} /></label>
                <label>{G.custom.type}
                  <select value={draft.damageType} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, damageType: e.target.value })}>
                    {['slashing', 'piercing', 'bludgeoning', 'fire', 'cold', 'poison', 'acid', 'lightning', 'necrotic', 'radiant', 'psychic', 'thunder', 'force'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="toggle"><input type="checkbox" checked={draft.ranged} onChange={(e: { target: { checked: boolean } }) => setDraft({ ...draft, ranged: e.target.checked })} /> {G.custom.ranged}</label>
              </div>
              <div className="form-row">
                <label>{G.custom.cr}
                  <select aria-label={G.custom.cr} value={draft.cr ?? ''} onChange={(e: { target: { value: string } }) => {
                    const { cr: _old, ...rest } = draft;
                    setDraft(e.target.value === '' ? rest : { ...rest, cr: e.target.value });
                  }}>
                    <option value="">{G.custom.auto(draftCr?.cr ?? '?')}</option>
                    {CR_STEPS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <small className="mute">{draftCr ? G.custom.estimate(draftCr.defensive, draftCr.offensive, draftCr.cr) : G.custom.noEstimate}</small>
              </div>
              <div className="form-row">
                <label>{G.custom.image}
                  <input type="file" accept="image/*" aria-label={G.custom.image} onChange={(e: { target: { files: FileList | null } }) => {
                    const f = e.target.files?.[0];
                    if (f) void shrinkImage(f).then((image) => setDraft((d) => ({ ...d, image }))).catch(() => undefined);
                  }} />
                </label>
                {draft.image && <img src={draft.image} alt="" width={48} height={48} />}
              </div>
              {draftProblems.length > 0 && <p className="error">{draftProblems.map(motorText).join(' ')}</p>}
              <button disabled={draftProblems.length > 0} onClick={() => {
                const m = customMonster(draft, `ozel-${newId()}`);
                setCustoms((c) => [...c, m]);
                setCount(m.id, 1);
                // Görev BOSS-ATOLYESI (B3): bir kez eklenen canavar kayıtlı kalır (Boss atölyesindeki kayıtlı canavarlar).
                const input = draft;
                void Promise.all([import('../app/bossAtolyeStore'), import('../app/bossAtolye')])
                  .then(([st, md]) => st.canavarKaydet(md.formdanKayit(input, m.id))
                    .then((err) => (err === 'sinir' ? L.atolyeUi.errors.sinir(st.CANAVARLARIM_MAX) : err ? L.atolyeUi.errors[err] : null)))
                  .then((e) => { setStoreError(e); if (!e) reloadCustoms(); });
                setDraft(blankMonster());
                setShowCustom(false);
              }}>{G.custom.add}</button>
            </div>
          )}
        </section>

        <section className="panel gm-goals">
          {problems.length > 0 && <ul className="problems">{problems.map((p) => <li key={p}>{motorText(p)}</li>)}</ul>}
          {regenFoes.length > 0 && <p className="warn regen-warn" role="note">{G.regenWarn(regenFoes.join(', '))}</p>}
          {xpDiff && <p className="xp-tier" role="note">{G.xpTier(G.xpTiers[xpDiff.tier] ?? xpDiff.tier, xpDiff.xp, xpDiff.high)}</p>}
          {xpDiff?.soloBoss && <p className="warn solo-boss" role="note">{G.soloBossHint(xpDiff.soloBoss)}</p>}
          {!room && <label className="dice-mode">{D.mode.label}{' '}
            <select aria-label={D.mode.label} value={diceMode} onChange={(e: { target: { value: string } }) => setDiceMode(e.target.value as DiceMode)}>
              {DICE_MODES.map((m) => <option key={m} value={m}>{D.mode[m]}</option>)}
            </select>
          </label>}
          {!room && diceMode !== 'auto' && <p className="mute">{D.mode.note}</p>}
          <WeatherPicker value={weather} onChange={setWeather} indoor={indoorMap} indoorOn={weatherIndoor} onIndoor={setWeatherIndoor} />
          {!room && <fieldset className="ai-difficulty"><legend>{G.aiDifficulty.label}</legend>
            {(['party', 'enemies'] as const).map((side) => (
              <label key={side}>{G.aiDifficulty[side]}{' '}
                <select aria-label={`${G.aiDifficulty.label}: ${G.aiDifficulty[side]}`} value={aiDiff[side]} onChange={(e: { target: { value: string } }) => setAiDiff((d) => ({ ...d, [side]: e.target.value as AiDiff }))}>
                  {(['kolay', 'normal', 'usta'] as const).map((k) => <option key={k} value={k}>{G.aiDifficulty[k]}</option>)}
                </select>
              </label>
            ))}
          </fieldset>}
          {gorevKaydi && gorevDugmesi && <OneriHedef oneri={gorevKaydi} mapId={map.id} objects={mapObjects} acik={!!gorevId} gorev={{ label: G.hazirSavas.mission, taslak: () => gorevTaslagi(gorevDugmesi) as GoalsDraft }} onChange={(d) => setGoalDraft(() => d ?? null)} />}
          {oneri && !gorevKaydi && <OneriHedef oneri={oneri} mapId={map.id} objects={mapObjects} acik={oneriAcik} onChange={(d) => setGoalDraft(() => d)} />}
          <GoalsPanel value={goalDraft === undefined ? draftFromGoals(mapGoals) : goalDraft} mapGoals={mapGoals} objects={mapObjects} size={map?.size ?? { cols: 15, rows: 7 }} onChange={(d) => setGoalDraft(() => d)} />
          {room && <Fold title={t().setupUi.advanced} help={t().setupUi.advancedHelp} className="gm-advanced"><fieldset className="oda-lock" disabled={roomLocked}>
          <label className="multihex-toggle" title={G.multiHex.note}>
            <input type="checkbox" checked={multiHex} disabled={multiHexForced} onChange={(e: { target: { checked: boolean } }) => setMultiHex(e.target.checked)} /> {G.multiHex.label}
          </label>
          <small className="mute multihex-note">{G.multiHex.note}</small>
          <MapRulesPanel key={`${map.id}/${variant.id}`} mapId={map.id} variantId={variant.id} toggles={ruleToggles} params={ruleParams}
            onChange={(tg, ps) => { if (room) rm((o) => ({ ...o, ayarlar: { ...o.ayarlar, gelismis: { ...o.ayarlar.gelismis, ruleToggles: tg, ruleParams: ps as typeof o.ayarlar.gelismis.ruleParams } } })); else { setRuleToggles(tg); setRuleParams(ps); } }} />
          <HouseRulesPanel value={houseRules ?? houseRuleDefaults(mapSefer, characterHouseRules())} onChange={setHouseRules} />
          <GroupsPanel groups={map?.groups ?? []} value={groupStates} onChange={setGroupStates} />
          </fieldset></Fold>}
        </section>

        {room && props.roomPanel}

        {props.onSefer && (
          <details className="panel set-fold gm-sefer">
            <summary>{L.journey.sefer.gmTitle}</summary>
            <p className="mute">{L.journey.sefer.gmNote}</p>
            {SEFERLER.map((s) => (
              <button key={s.id} type="button" onClick={() => props.onSefer?.(s.id)}>
                {getLang() === 'en' ? s.name.en : s.name.tr} ({s.levels.map((l) => L.journey.level(l)).join(' / ')})
              </button>
            ))}
          </details>
        )}

        {/* ARAYUZ-SADE-3: Savaşı kur her yerden ulaşılır (alt kenara yapışık); eksik varken ilk eksik ve sayısı yanında. */}
        <div className="gm-startbar">
          {dice.pending && (
            <DicePrompt key={dice.pending.step} request={dice.pending.request}
              whoName={starting.current.find((c) => c.id === dice.pending?.request.by)?.name ?? null}
              onEnter={dice.enter} onAuto={dice.autoRoll} onCancel={dice.cancel}
              {...(dice.pending.remote ? { note: t().odaCevrimici.remoteWait(starting.current.find((c) => c.id === dice.pending?.request.by)?.name ?? '?') } : {})} />
          )}
          <span className="gm-startbar-sum">
            <span>{L.oda.startSummary(plan.party.length, haritaAdi(map), plan.enemies.reduce((n, e) => n + e.count, 0) + plan.sheetEnemies.reduce((n, e) => n + e.count, 0))}</span>
            {problems.length > 0 && <small className="error">{L.oda.startMissing(problems.length, motorText(problems[0] ?? ''))}</small>}
            {roomLocked && <small className="mute oda-lock-start">{t().oda.startLocked}</small>}
          </span>
          <button className="cta" data-testid="map-start" disabled={problems.length > 0 || roomLocked}
            onClick={() => {
              // Masum görünümü tohumu bir kez seçilir: elle zar girilince kurulum aynı tohumla yeniden çalışır.
              const seed = Math.floor(Math.random() * 1e9);
              const participants = planParticipants(plan);
              starting.current = participants;
              pendingRef.current = hasMapGoals(goalDraft) ? goalDraft ?? undefined : undefined;
              dice.play((rng) => createMapBattle(participants, { ...plan, civilianArtSeed: seed, diceMode, ruleToggles, ruleParams, houseRules: houseRules ?? houseRuleDefaults(mapSefer, characterHouseRules()), ...(multiHex ? { multiHex: true } : {}), ...(weather !== NO_WEATHER && (!indoorMap || weatherIndoor) ? { weather, ...(indoorMap ? { weatherIndoor: true } : {}) } : {}), ...(aiDiff.party !== 'normal' || aiDiff.enemies !== 'normal' ? { yz: { zorluk: { ...(aiDiff.party !== 'normal' ? { party: aiDiff.party } : {}), ...(aiDiff.enemies !== 'normal' ? { enemies: aiDiff.enemies } : {}) } } } : {}), ...(resolved.goals !== undefined ? { goals: resolved.goals } : {}), ...(aktifHedef?.nesneler.length ? { ekNesneler: aktifHedef.nesneler } : {}), ...(Object.keys(groupStates).length ? { groupStates } : {}), ...(hazir ? { suda: suCanlilari(participants) } : {}) }, rng));
            }}>{G.setup}</button>
        </div>
      </main>
    </div>
  );
}

/**
 * Görev KADRO-YEDEK: Game Master'ın kadro katı: her karakterin durumu ve "Kadroya al / Yedeğe al / Geri getir". Çevrimiçi kopyalar
 * (odanın oyuncuları) yalnız buradan değişir; bu cihazın karakteri başka bir odanın üyesiyse o odanın Game Master'ına aittir. Aktif
 * sınırı karakterin sahibine göre: kopyalarda kopyalar, ötekilerde bu cihazın listesi. Savaş sürerken kapalı.
 */
export function KadroPanel(props: { characters: SavedCharacter[]; kopyalar: ReadonlySet<string>; kilitli: boolean; onIslem: (c: SavedCharacter, islem: KadroIslemi) => void }) {
  const K = t().player.kadro;
  const [savas] = useState(() => savedBattleActive());
  const kapali = props.kilitli || savas;
  return (
    <details className="gm-kadro" data-testid="gm-kadro">
      <summary>{K.gm(kadroSay(props.characters, 'yedek'), kadroSay(props.characters, 'olu'))}</summary>
      <small className="mute">{kapali ? K.savas : K.gmHelp}</small>
      {props.characters.map((c) => {
        const d = kadroOf(c), kopya = props.kopyalar.has(c.id), odalar = kopya ? [] : uyelikleriOf(c);
        const islem: KadroIslemi = d === 'olu' ? 'getir' : d === 'yedek' ? 'al' : 'ver';
        const dolu = islem === 'al' && !aktifYerVar(props.characters.filter((x) => props.kopyalar.has(x.id) === kopya));
        const neden = kapali ? K.savas : odalar.length ? K.oda(odalar.map((x) => x.ad).join(', ')) : dolu ? K.dolu(MAX_PARTY) : null;
        return (
          <div key={c.id} className="gm-row" data-testid="gm-kadro-satir">
            <span>{c.sheet.name} <small className="mute">({sheetClassLevel(c.sheet)}){kopya ? ` · ${K.kopya}` : ''} · {K.tabs[d]}{d === 'olu' ? ` · ${olumMetni(c.status?.olum)}` : ''}</small></span>
            <button type="button" className="ghost" data-testid={`gm-kadro-${islem}`} disabled={!!neden} title={neden ?? undefined} onClick={() => props.onIslem(c, islem)}>{K[islem]}</button>
          </div>
        );
      })}
    </details>
  );
}

/** Başka bir odanın üyesi olan karakterde yoldaş kilidi (odadaki kopyada kilit yok). */
const yoldasKilitNedeni = (c: SavedCharacter, kopyalar: ReadonlySet<string>): string | null => {
  const odalar = kopyalar.has(c.id) ? [] : uyelikleriOf(c);
  return odalar.length ? t().yoldas.oda(odalar.map((x) => x.ad).join(', ')) : null;
};
/** Görev YOLDAS-SAVAS: Game Master'ın yoldaş katı: her karakterin yoldaşları (odadaki kopyada yalnız buradan verilir, alınır, geri getirilir). */
export function YoldaslarPanel(props: { characters: SavedCharacter[]; kopyalar: ReadonlySet<string>; kilitli: boolean; onUpdate: (c: SavedCharacter) => void }) {
  const Y = t().yoldas;
  return (
    <details className="gm-yoldas" data-testid="gm-yoldas">
      <summary>{Y.gmTitle}</summary>
      <small className="mute">{Y.gmHelp}</small>
      {props.characters.map((c) => {
        const giden = savasYoldasi(c);
        return (
          <details key={c.id} data-testid="gm-yoldas-satir">
            <summary>{c.sheet.name} <small className="mute">({sheetClassLevel(c.sheet)}){giden ? ` · ${yoldasAdi(giden)}` : ''}</small></summary>
            <YoldasPanel c={c} gm onUpdate={props.onUpdate} kapali={props.kilitli ? Y.savas : null} kilit={yoldasKilitNedeni(c, props.kopyalar)} />
          </details>
        );
      })}
    </details>
  );
}

/**
 * ARAYUZ-SADE-3: yeni kurulan odada parti boşsa hazır karakterler (en çok `MAX_PARTY`) partiye girer; kilitli odada, çevrimiçi
 * kopya varken ya da parti doluyken değişmez (null). Oda kaydının biçimi aynı (`parti` kimlik listesi).
 */
export function autoPartyRoom(o: Oda, readyIds: string[], locked: boolean): Oda | null {
  if (locked || o.parti.length > 0 || o.cevrimici.length > 0 || readyIds.length === 0) return null;
  return readyIds.slice(0, MAX_PARTY).reduce(joinRoom, o);
}

/** Kuyruk 25: bölgenin seçicideki üst bölgesi (`harita-bolgeleri.json` `ust`; Derinlikler → Yeraltı). */
const PARENT: Record<string, string> = Object.fromEntries(REGIONS.bolgeler.filter((b) => (b as { ust?: string }).ust).map((b) => [b.id, (b as { ust?: string }).ust as string]));
export const regionOf = (m: { bolge?: string }): string => PARENT[m.bolge ?? ''] ?? m.bolge ?? '';

/** Kuyruk 25: gündüz/gece çifti (iki varyant, biri `night` kurallı): tek kart, "Gündüz / Gece" anahtarı. */
export function dayNight(m: { variants: Array<{ id: string; rules: Array<{ id: string }> }> }): { day: string; night: string } | null {
  if (m.variants.length !== 2) return null;
  const night = m.variants.find((v) => v.rules.some((r) => r.id === 'night'));
  const day = m.variants.find((v) => v !== night);
  return night && day && !day.rules.some((r) => r.id === 'night') ? { day: day.id, night: night.id } : null;
}

/** Kuyruk 21 D4 + 25: haritalar üst bölgeye göre gruplu (bölge sırası veriden; alt bölge üstünün sonunda; bölgede önce Klasik, sonra geniş; Kara Malek Krateri boss sırasıyla, `bossSirasi`). */
export function mapRegions<M extends { id: string; bolge?: string; size: { cols: number; rows: number } }>(list: readonly M[]): Array<{ id: string; list: M[] }> {
  const order = REGIONS.bolgeler.map((b) => b.id);
  const ids = [...order, ...new Set(list.map((m) => m.bolge ?? '').filter((b) => !order.includes(b)))].filter((id) => !PARENT[id]);
  const rank = (m: M) => (PARENT[m.bolge ?? ''] ? 2 : 0) + Number(isWideMap(m));
  return ids.map((id) => ({ id, list: list.filter((m) => regionOf(m) === id).sort((a, b) => rank(a) - rank(b) || bossSirasi(a.id) - bossSirasi(b.id)) }))
    .filter((g) => g.list.length > 0);
}
