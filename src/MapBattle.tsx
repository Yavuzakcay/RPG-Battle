/**
 * Haritalı savaş ekranı (Adım 10a/10b): harita tam ekran, arayüz haritanın üstünde yüzen
 * parçalar (HUD). Sırası gelen savaşçının jetonunun yanında yüzen eylem menüsü, hedefin
 * yanında önizleme balonu, üstte avatarlı sıra şeridi, köşede savaş günlüğü ve toast'lar,
 * karakter çekmecesi. Hareketli katman ve harita kuralları (Adım 8) henüz yok; animasyonlar
 * en sona bırakıldı (Adım 12).
 */
import { HELP_CHECK_KEYS, helpKeyName, proficientIn } from './battle/helpCheck';
import { beceriSrdOn } from './battle/beceriSrdSurum';
import { resourceLabel } from './ui/classLabel';
import { sinif97On } from './battle/sinif97Surum';
import { karar101On } from './battle/karar101Surum';
import { heroic112On } from './battle/heroic112Surum';
import { SavasKartlari } from './ui/SavasKartlari';
import { titresimOf, titret, type Titresim } from './ui/titresim';
import { teslimOldu } from './battle/teslimSurum';
import { TeslimAkibeti, TeslimOnayi, TeslimSatiri } from './ui/gm/Teslim';
import { heldBy } from './battle/karar101';
import { gateActionsFor, gateImage, gateRule, gateState } from './battle/kaleKapi';
import { activePossession, possessedEffect } from './battle/possessionCore';
import { mindJumperOf, mindPowerName } from './battle/zihinCore';
import { homeSide } from './battle/allegiance';
import { setupWardOf } from './battle/possession';
import { freeAddProblem, freeRemoveProblem, freeShapeOf, pathAddProblem } from './battle/freeShape';
import { fissureBudget, fissureProblem, inFissure } from './battle/fissure';
import { beadDice, beadsOf, touchableBeads } from './battle/bead';
import { isBuried, quakeForecast } from './battle/quake';
import { imzaAlani, imzaHex as imzaHex0, imzaTargeted as imzaTargeted0 } from './battle/imza';
import type { MapObject, UsableFeature } from './battle/types';
import type { Rng } from './rules/dice';

/** Görev P0: hedef/altıgen isteyen özellik (imza ya da ek paket düğmesi). */
const featTargeted = (f: UsableFeature): boolean => imzaTargeted0(f.key) || (f.effect.kind === 'paket' && !!f.effect.target);
const featHex = (f: UsableFeature | undefined): 'hex' | 'after' | null => (!f ? null : imzaHex0(f.key) ?? (f.effect.kind === 'paket' ? f.effect.hex ?? null : null));
import { needSensed } from './battle/imza54';
import { changeFloorProblem, floorLinkOf } from './battle/floors';
import { metamagicProblem, TRANSMUTE_TYPES } from './battle/sorcerer';
import { buyumeyeYerYok, formEndable, overchannelProblem, palmEnding, quiveringOf } from './battle/apex';
import { boyutEngeli, ikiFormEngeli, yuvaIadeEngeli, yuvaKat, yuvaZari } from './battle/paket';
import { mountProblem } from './battle/mounted';
import { dismountOptions } from './ui/dismountOptions';
import { swallowedOnTop, swallowedStack } from './ui/swallowUi';
import { ws92On } from './battle/ws92Surum';
import { mountActions, mountBadge, moverFor, ridersOnTop, riderStack, setupMountCandidates, stripMountOf } from './ui/mountUi';
import { sizeRank } from './battle/forced';
import { eldritchSmiteProblem } from './battle/warlock';
import { availableForms, bedelsizGecis, bicimSigmaz, ekBicimler, wildShapeFeature } from './battle/druid';
import { isFusionForm } from './battle/fuzyonBicim';
import { whirlpoolCast } from './battle/girdap';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { bilgiKutusuYeri, SHEET_BAR_H, TOP_STRIP_H, isPortraitPhone, portraitScaleScreen, sheetOpenFor, sheetOpenHeight, stageBox } from './ui/battleLayout';
import { EsyaIkonu } from './ui/EsyaIkonu';
import { hasarAdi, hasarMetni } from './ui/equipmentText';
import { groupName } from './ui/heldItemName';
import { savasciSahibi, savasGiyilen, savasSilahAdi, silahKimlikIkonu } from './ui/esyaGorunumu';
import type { Spell } from './data';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type Command, type CunningOption } from './battle';
import { resourceUsable } from './rules/classFeatures';
import { pickerLevels, usesShown } from './ui/slotInfo';
import { getMap, haritaOf } from './map/maps';
import { economyBlock, freeCastResource, preferBonus } from './battle/economy';
import { readyOn } from './battle/readySurum';
import { READY_DRAFT, ReadyPanel, type ReadyDraft } from './ui/ReadyPanel';
import { HOSTILE_COMMANDS, crossProbe } from './ui/crossTarget';
import { bodyAt, bodyOf, isMultiHex } from './battle/body';
import { dimLightOn, optionalRules, ruleOf, saplandi } from './battle/maprules';
import { cekmeyeBitisik } from './battle/mapcommands';
import { standUpProblem } from './battle/grapple';
import { rageProblem, recklessProblem } from './battle/rage';
import { CUNNING, cunningOptions, hasTrait, usedThisTurn } from './battle/classTraits';
import { offhandProblem } from './battle/offhand';
import { featureProblem } from './battle/divine';
import { ilhamOf, inspirePayable } from './battle/bard';
import { bossDefeatsIn, markBossesDefeated } from './app/itemVariant';
import { loadSettings as loadPreviewSettings, loadStore as loadDiscovery, record as recordDiscovery, saveStore as saveDiscovery } from './app/discovery';
import { focusActionProblem, stunningProblem } from './battle/martial';
import { civiliansAlive, isTargetable, ozgurUyesizBitti } from './battle/common';
import { hexLabel, highJumpReachFt, occupantAt, occupantsAt, speedHexes } from './battle/movement';
import { SHARE_SHIFT, moteKindOf, planMotes, swarmKind, type SwarmMote } from './ui/swarmView';
import { altitudeCapFt, atCeiling, ceilingFt, climbingAloft } from './battle/altitude';
import { dexClimber, holdSurface } from './battle/climbing';
import { bandOf, cellsOn, levelOf, levelToFt } from './battle/cells';
import { airReach, canAirMove } from './battle/airMove';
import { flyCapFt } from './battle/altitude';
import { cloudBaseFt, cloudCastProblem, cloudPointProblem, cloudRing, stormSourceOf } from './battle/cloud';
import { speedZero as hasSpeedZero } from './rules/conditions';
import { distance, hexKey, sameHex, type Offset } from './rules/hex';
import { adjacentFt, dikeyFtWithin, dikeyHexes, ftToHex, hexToFt } from './rules/hexScale';
import { SKILLS, SKILL_IDS, skillBonus } from './rules/skills';
import { GM_CONTEXT, contextFor, dispatch, setDispatchSink, type RemotePrompt, type Session, type SessionWatch } from './ui/session';
import type { UzakKomut } from './room/host';
import type { ReactionAnswer, ReactionRequest } from './rules/reactionChoice';
import { isRecording } from './rules/manualDice';
import { getLang, t, useLang } from './i18n';
import { completeReason, defenseReason, gorunenDurum, motorText, reasonOr, reasonText } from './ui/reasons';
import { fazlarOf } from './battle/bossFazlar';
/** Motor gerekçesi seçili dile (null kalır). */
/** SD9: haritanın bölgesi (zar teması ve açılma); bulunamazsa yok. */
const mapRegionOf = (id: string): string | undefined => { try { return getMap(id).bolge; } catch { return undefined; } };
/**
 * MORA-DENGE-VE-AD (yalnız görünüm): durum rozeti sırasının x başlangıcı. Kırpılmış boss figüründe (`bossFigure`) figürün sol kenarından
 * pay bırakarak (rozetler sola dizilir, kafayı örtmez); diğer jetonlarda eskisi gibi.
 */
function badgeX(c: { avatar: { src: string } }, x: number, r: number, scale: number, badge: number): number {
  const f = bossFigure(c.avatar.src);
  if (!f || f.sigdir) return x - r * 0.62;
  const w = 2 * r * scale;
  return x - (w * (f.alt - f.ust) * f.oran) / 2 - w * f.rozetBosluk - 11 * Math.max(1, badge);
}
const loc = (m: string | null | undefined): string | null => (m ? reasonText(m, getLang()) : null);
/** Devre dışı düğmenin gerekçe satırı. */
const Why = ({ msg }: { msg: string | null | undefined }) => <small className="why-line">⊘ {reasonOr(msg, getLang())}</small>;
import { abilityTip, lineageAbilityList } from './ui/lineageText';
import { hexText } from './ui/log';
import { logEntries } from './ui/logEntries';
import { hazardHexes, HAZARD_KINDS } from './ui/hazardLayer';
import { castOrigins } from './battle/paket/p11cast';
import { BOOK } from './battle/paket/p12core';
import { CIVILIAN_LOOKS, displayName } from './battle/civilianLooks';
import { execute } from './battle';
import { LohInjuryPicker, SpellInjuryPicker } from './ui/SakatlikPickers';
import { exploreReady, exploreView } from './battle/commands';
import { shoveDc, shoveHex, shovePush, shoveSave } from './battle/forced';
import { jumpTargets, lavaOver } from './battle/jumprisk';
import { sleepingDragon, wakeRule } from './battle/dragon';
import { bosses, legendaryLeft, legendaryOf, legendaryUses } from './battle/boss';
import { karadulAna } from './battle/karadulBicim';
import { karadulDugmeAdi } from './ui/karadulAdi';
import { karadulSigmaz } from './battle/karadul';
import { cagriSayaclari } from './battle/cagirma';
import { consumablesOf } from './battle/items';
import {
  VIEW, allHexes, attackChoices, conveyorArrows, gmMapActions, hexCenter, hexPoints, jumpHexes, mapMarks, movableHexes, tokenCenter,
  placeHexes, terrainInfo, HEX_W,
} from './ui/mapView';
import {
  areaActCommand, areaActExtras, areaActPreview, areaActSpec, areaExcludable, areaFreeShape, areaPathRules, areaPointCount, areaWallPath, areaAttacksOf, attackTargets, bubbleAt, directionAims, effectTargets, hasSlotFor, onceFree, isSpellChoice, radialLayout,
  featureTeleportHexes, hemenYapilir, offCombatOnly, slotChoices, spellLightFt, spellMenu, spellTargets, summonHexes, teleportTargets, waterChoices, type AreaAct, type Box, type Point,
} from './ui/hud';
import { attackLabel } from './ui/attackLabel';
import { SECENEK_ADI } from './battle/girdapSurum';
import { effectIcons, effectRows } from './ui/effectsView';
import { SakatlikGlyph } from './ui/sakatlikGlyph';
import { anyListActor, destroyForceProblem, effectTargetCount, strideSpellOf } from './battle/spells';
import { wishCandidates } from './battle/spells69';
import { movableZoneOf } from './battle/zones';
import { DANCE_COMBINED, danceAddProblem, danceMax } from './battle/danceLights';
import { AvatarBadge, AvatarCircle } from './ui/Avatar';
import { JetonFigur } from './ui/JetonFigur';
import { ayaktan, kadinOrani } from './ui/kadinJeton';
import { HAVADA, airLiftOf, airShadowBox, airShadowOpacity, alcakYer, altPillPos, coveredBy, salinimFazi, salinimHizala, type AlcakYer } from './ui/airToken';
import { naturalLeft } from './ui/tokenMirror';
import { facesLeft as tokenFacesLeft } from './ui/tokenFacing';
import { useAnlik, useGorunumSirasi } from './ui/gorunumSirasi';
import { useDonusumKayitlari } from './ui/donusumDepo';
import { isAirborne } from './battle/flight';
import { LookFrame } from './ui/LookFrame';
/** Kuyruk AS1c: alt soyu olan oyuncu karakterinin rozetine alt soy görünümü (oran, hale, filtre, kanat); diğerleri aynen. */
const framedBadge = (c: Combatant, size: number, node: ReactNode): ReactNode => (c.avatar.look ? <LookFrame sheet={c.avatar.look} size={size} flying={isAirborne(c)}>{node}</LookFrame> : node);
import { BinekIsigi } from './ui/BinekIsigi';
import { oturmaYeri } from './ui/binekFigur';
import { seatedRiderOf } from './battle/riderCore';
import { binekliDurum } from './ui/binekGorsel';
import { gorunumluDurum } from './ui/gorunumDegisim';
import { ayakY, bossFigure, drawOrder, tokenScaleAt, uzunOf, uzunSigdir, uzunTepe } from './ui/tokenSize';
import { ucurumDibi } from './ui/ucurumDibi';
import { actionHint, actionTip } from './ui/actionHints';
import { contextStarters } from './ui/contextActions';
import { sarjBekler } from './battle/nefesKip';
import { mountControlled } from './battle/binekMb2';
import { acElDurumu, acElVurusu } from './battle/glarginCore';
import { NefsGucler } from './ui/NefsGucler';
import { acElEtiketi } from './ui/acElMetni';
import { activeSpecialGroups, costOfKey, pageOf, spellGroups, splitMenu, visible, type MenuItem, type SpecialGroup } from './ui/actionMenu';
import { BuyuOzeti, BuyuSekmesi, HedefOncesi, Kap, OgeOzeti, ogeMetni, ortakHak } from './ui/MenuSatirlari';
import type { KartIstegi } from './ui/bilgi/kart';
import { alanOzeti, hakliOgeler, nefesHaki, type AlanEylemi } from './ui/menuOge';
import { EFFECT_SPRITES, FLOAT_ICON, OUTCOME_MS, FLOAT_STAGGER_MS, damageHits, outcomeMarks, spriteFor, statusIcons, defenseIcons, type DamageHit, type OutcomeMark, type StatusIcon } from './ui/damageFloats';
import { hpFraction, hpModeFor, maskHpText } from './ui/hpVisibility';
import { SpellComps } from './ui/SpellComps';
import { addDraftGoal, bindObject, clearHexes, hasMapGoals, isPending, needsOf, pendingItems, resolveDraft, toggleHex, type GoalsDraft } from './oda/hedef';
import { withGoals } from './ui/goalSetup';
import { activeTool, hexOwner, openGoalTool, toolbarShown, type ActiveTool, type GoalPick } from './ui/mapTools';
import { hasSavedBattle, loadBattle, saveBattle } from './app/battleSave';
import { GERI, useGeri } from './app/geriTusu';
import { savasGeriAdimi } from './ui/savasGeri';
import { CikisSorusu, type CikisDurumu } from './ui/CikisSorusu';
import { saveOtoDusman, storedOtoDusman } from './ui/otoDusmanSetting';
import { ThemeButton } from './ui/theme';
import { battleSummary } from './app/setup';
import { cagriTuru, dusmanTurlari, partiTuru, uzakTurAdimi, type TurAkisi, type UzakTur } from './ui/autoplay';
import { kararVer } from './ui/kararVer';
import { yzKararci, type YzKararci } from './ui/yzKarar';
import { shiftHexes } from './battle/shift';
import { brutalOptions, brutalReady, type BrutalBlow } from './battle/brutal';
import { steedActions } from './battle/steed';
import { handReaches } from './battle/arcaneHand';
import { ramTargets, carpar, steerableSummon, steerHexes, summonDef } from './battle/summons';
import { zoneHexes, zoneSpecOf } from './battle/zones';
import { fireHexProblem, fireHexSpell, freeHexAnyOn, freeHexRule, hexCastable } from './battle/ignite';
import { globalRule } from './battle/ruleControl';
import { pickArea } from './battle/areaAttack';
import { climbLabel, climbTargets } from './battle/climb';
import { dropTargets } from './battle/drop';
import { canBurrow } from './battle/burrow';
import { breathesWater, breathLimit, inWater, submerged } from './battle/underwaterCore';
import { k73cOn } from './battle/k73cSurum';
import { airAimable } from './battle/airArea';
import { hasStandData, katlarOf, standingOn } from './battle/stand';
import { bossSuzulur } from './battle/suzulmeCore';
import { climbDc, heightDelta, heightShowRule, levelFeet, rampEdges } from './battle/heights';
import { getMonster, monsters, spells } from './data';
import { seesTrueForm, truesightRange } from './battle/sight';
import { mechanicsAt, sigmayanNote, spellAreaAt } from './battle/spellVersion';
import { breathOf } from './battle/breath';
import { useEffectsDensity, useEffectsSetting, useSpriteAnimSetting } from './ui/effectsSetting';
import { seyirciAnimasyonu } from './ui/arena/seyirciPlan';
import { saveMapTint, storedMapTint } from './ui/mapTintSetting';
import { storedHexRaw } from './ui/hexRawSetting';
import { RageFlames } from './ui/RageFlames';
import { BurcRuhu } from './ui/BurcRuhu';
import { LOOP_SCALE, MAX_ANIMATED, ROTATE_MS, beamFor, limitBadges, filterStyle, loopEffectsFor, outlineColor, placeLoops, tokenFilters, type BeamKind } from './ui/statusFx';
import { useDiceFlow, type RemoteAsker } from './ui/diceFlow';
import { DicePrompt } from './ui/DicePrompt';
import { ReactionPrompt } from './ui/ReactionPrompt';
import { reactionDecider, useReactionPolicies } from './ui/reactionSetting';
import { okSorma } from './ui/okSorma';
import { diceLead, diceSeenAtStart, diceTimings, diceTitle, keptIndex, liveDiceRolls, useDiceAnimSetting } from './ui/diceAnim';
import type { TrayItem } from './ui/DiceTray';
import { diceThemeOf } from './ui/diceTheme';
import { NewDiceNotice } from './ui/DiceThemePicker';
import { loadDiceStore, recordUnlocks, themeForRoll, unlocksFromBattle } from './app/diceUnlock';
import { resolveDice } from './app/diceOwn';
import { loadCharacters } from './app/storage';
import { dice3dAllowed } from './ui/dice3dSupport';
import { emitDiceSound } from './ui/diceSound';
import { battleSoundScene, leaveBattleEnd, playEndJingle, useSceneRequest } from './ui/audio/sound';
import { liveFinish } from './ui/audio/battleEnd';
import { endVideoPlan, type EndVideoPlan } from './ui/endVideoPlan';
import { storedEndVideo } from './ui/endVideoSetting';
import { bossIntroPlan } from './ui/bossIntroPlan';
import { AKIN_SAVAS_KEY, asilKimlik } from './app/akinKayit';
import { storedBossIntro } from './ui/bossIntroSetting';
import { SoundPanel } from './ui/SoundPanel';
import { sus } from './ui/sus';
import { gecerliBicim, PolymorphSecici } from './ui/PolymorphSecici';
import { sessizce } from './app/parcaYukle';
import { kurtarmaKaynagi } from './app/kurtarma';
import { sayfaGizlenince } from './app/depo';
import { savasiYaz } from './app/savasKaydi';
import { bosta } from './ui/bosta';

// Zar tepsisi (animasyon) ayrı, tembel parça: ilk zar atılınca yüklenir.
const DiceTray = sus(() => import('./ui/DiceTray'), (p) => p.onSkip());
// Görev ODA-6b: çevrimiçi odada özel mesaj düğmesi (Game Master ve oyuncu; yalnız odada yüklenir).
const OdaMesajDugmesi = lazy(() => import('./screens/OdaMesaj').then((m) => ({ default: m.OdaMesajDugmesi })));
/** Görev ODA-8a: Game Master'ın masa özeti (çevrimiçi odada, ≡ menüsünden). */
/** Görev ODA-8c: ortak zar günlüğü (🎲; çevrimiçi odada GM ve oyuncu). */
const ZarGunluguDugmesi = lazy(() => import('./screens/masa/ZarGunlugu').then((m) => ({ default: m.ZarGunluguDugmesi })));
const NotDefteriDugmesi = lazy(() => import('./screens/masa/NotDefteri').then((m) => ({ default: m.NotDefteriDugmesi })));
const MasaOzetiPenceresi = lazy(() => import('./screens/masa/MasaOzeti').then((m) => ({ default: m.MasaOzetiPenceresi })));
// Görev ODA-8d: savaş sisi (yalnız görünüm; tembel parça).
const SisKatmani = lazy(() => import('./screens/masa/SisKatmani'));
const SisKalemi = lazy(() => import('./screens/masa/SisKatmani').then((m) => ({ default: m.SisKalemi })));
const SisPaneli = lazy(() => import('./screens/masa/SisKatmani').then((m) => ({ default: m.SisPaneli })));
// Görev ODA-8e: işaret ve çizim (masa katmanı; tembel parça).
const CizimKatmani = lazy(() => import('./screens/masa/CizimKatmani'));
const CizimKalemi = lazy(() => import('./screens/masa/CizimKatmani').then((m) => ({ default: m.CizimKalemi })));
const CizimPaneli = lazy(() => import('./screens/masa/CizimKatmani').then((m) => ({ default: m.CizimPaneli })));
// Kuyruk MB6: havada inme irtifa seçici (yalnız bu kipte yüklenir).
// Görev MENU-HASAR-HAK PR 2: ⓘ açıklama kartı (metinler ve kart modeli yalnız bu parçada).
/** Görev YOLDAS-DUDUK: çağırma penceresi ve Game Master'ın savaş içi izni (tembel). */
const DudukPenceresi = lazy(() => import('./ui/DudukPenceresi').then((m) => ({ default: m.DudukPenceresi })));
const SavasIzni = lazy(() => import('./ui/gm/DudukIzni').then((m) => ({ default: m.SavasIzni })));
const BilgiKarti = lazy(() => import('./ui/bilgi/BilgiKarti'));
const DismountPicker = lazy(() => import('./ui/DismountPicker'));
// Hareketli harita katmanı (Adım 10c, Görev M): ayrı parça, savaş ekranı açılınca yüklenir.
const EffectsLayer = sus(() => import('./ui/EffectsLayer'));
// HAVA-H1: Game Master'ın seçtiği hava katmanı (yalnız görsel; tembel parça).
const WeatherLayer = sus(() => import('./ui/weather/WeatherLayer'));
// Görev LAV-ANIM-1: görsele çizilmiş lavın animasyonu (yalnız görsel; tembel parça).
const LavaLayer = sus(() => import('./ui/lava/LavaLayer'));
const HaritaSprite = sus(() => import('./ui/fx/HaritaSprite').then((m) => ({ default: m.HaritaSprite })));
const JetonNuru = sus(() => import('./ui/fx/JetonNuru').then((m) => ({ default: m.JetonNuru })));
/** ARENA-SEYIRCI: tribün seyircileri (yalnız `seyirci` alanlı haritada yüklenir). */
const SeyirciLayer = sus(() => import('./ui/arena/SeyirciLayer'));
// Savaş sonu efekti (Görev U): yalnızca savaş bu ekranda bitince yüklenir.
const importEndFx = () => import('./ui/EndFx');
const EndFx = sus(importEndFx);
// Görev E1: efekt katmanları (tek seferlik vuruş/alan/ışın…, aura ve duvar) ayrı parça.
const FxShots = sus(() => import('./ui/fx/FxLayer').then((m) => ({ default: m.FxShots })));
const FxGround = sus(() => import('./ui/fx/FxLayer').then((m) => ({ default: m.FxGround })));
const importEndVideo = () => import('./ui/EndVideo');
const EndVideo = sus(importEndVideo, (p) => p.onDone('error'));
const BossIntro = sus(() => import('./ui/BossIntro'), (p) => p.onDone());
// Görev SWARM95: sürü parçacıkları (yalnız görünüm, tembel parça).
const SwarmMotes = sus(() => import('./ui/SwarmMotes'));
// Kuyruk K58: hamle önizleme kartı (tembel).
const PreviewCard = sus(() => import('./ui/preview/PreviewCard'));
const SlotEffect = sus(() => import('./ui/preview/SlotEffect'));
import { movePreview, moveTap, type MovePreview } from './ui/preview/movePreview';
import { CameraHud, WorldLayer, useMapCamera } from './ui/MapCamera';
import { readableScale, tokenReadability } from './ui/tokenReadability';
import { abilitiesOf, abilityReady } from './battle/monsterAbilities';
import { dalisSpec } from './battle/dalisCore';
import { gemLineOf } from './battle/gemImzaCore';
import { SurfaceTool, type SurfacePick } from './ui/gm/SurfaceTool';
import { TrapTool, type TrapPick } from './ui/gm/TrapTool';
import { TUZAKLAR } from './battle/ornekTuzak';
import { ObjectPanel, type ObjectPick } from './ui/gm/ObjectPanel';
import { ObjectCard } from './ui/gm/ObjectCard';
import { nesneOn } from './battle/nesneSurum';
import { castBarrierKind } from './battle/castBarrier';
import { burstSprite, objectSprite, objectStateHint, zoneLook } from './ui/sprites';
import { MapObjectV2, NesneListesi } from './ui/MapObjectV2';
import { zoneShownTo } from './battle/hiddenZones';
import { ruleVersion } from './battle/ruleVersion';
import { climbs, fliesOrHovers, flySpeed, hovers, ownFlyCapFt } from './battle/flight';
import { SpriteBurst, SurfaceLayer, type SurfaceItem } from './ui/SpriteZone';
import { failHit, goalHexes, goalStatus } from './battle/goals';
import { failText, goalText } from './ui/goalText';
import { GorevSeridi, GorevSonucu } from './ui/GorevSeridi';
import { cagriHali } from './app/duduk';
import { cagirmaSorunu, cagriSigar, savastakiYoldas } from './battle/duduk';
import type { SikYoldas, YoldasIzni } from './rules/duduk';
import { gorevKaldi } from './app/gorevDurumu';
import { objectAttack, objectCommand } from './ui/gm/objectActions';
import { throwProblem } from './battle/objectMotion';
import { concealed, objectShown } from './battle/hiddenObjects';
import { OBJECTS, objectAt, onObject } from './battle/objectData';
import { hideBlockReason, hideCover, hideZones, revealPuff, tokenView, viewerOf } from './ui/stealthView';
import { setViewerHpVis } from './oda/active';
import { useWakeLock } from './ui/wakeLock';
import { IZLEYICI_GM, alanGorunur, gmTuzaklari, jetonGorunumu, kendiSavascilari, nesneGorunumu, type Izleyici } from './room/view';
import type { SisArac } from './screens/masa/SisKatmani';
import type { CizimArac } from './screens/masa/CizimKatmani';
import { MoralBar } from './ui/MoralBar';
import { DamageChip, GlyphBadges, GlyphText } from './ui/glyph/Glyph';
import { glyphLabel } from './ui/glyph/glyphs';
import { ResourceChip, iconed, plain, sharedIcons } from './ui/ResourceChip';
import { te99On } from './battle/te99Surum';
import { havaOn } from './battle/havaSurum';
import { weatherMask } from './ui/weather/weatherMask';
import { SIMSEK_NOTU } from './battle/havaTur';
import { withOldWeatherEffects } from './map/havaEski';
import { canvasEffects, lavaEffectOf } from './map/effects';
import { nesneUzak166, uzak166 } from './battle/mesafe166';
import { dokunmaSirasi, govdeAltigenleri, govdedeki, jetonaMi, kendiGovdesi, kendiYigini } from './ui/dokunma';
import { engelle, eylemEngeli } from './ui/eylemEngeli';

/** Görev OD1B: düşman HP görünürlüğü tek çözücüden (`ui/hpVisibility`). */
const enemyHpFraction = hpFraction;
const maskHp = maskHpText;

const BASE = import.meta.env.BASE_URL;
const RATIO = VIEW.w / VIEW.h;
const HEX_H = VIEW.h / 7.5;
const LONG_PRESS_MS = 450;
const TOAST_MS = 4000;
/** Görev MALEK-CAGIRMA: çağrılan birimin kısa çoğul adı (canavar kaydı `cogul`). */
const cagriAdi = (birim: string): string => { const m = getMonster(birim); return m.cogul?.[getLang() === 'en' ? 'en' : 'tr'] ?? m.name; };
/** Görev DOKUNMA: telefonda bildirimlerin (sol alt, günlük düğmesiyle) kapladığı yükseklik ve üstte gösterilince alt kenarları (ekran px). */
const BILDIRIM_PAY_PX = 200;
const BILDIRIM_UST_PX = 190;
const BUTTON = 56;

/** Görev ILK-SAVAS: eğitim katmanı ayrı parçada; düşman sırasından önceki bekleme. */
const EgitimKatmani = lazy(() => import('./ui/egitim/EgitimKatmani').then((m) => ({ default: m.EgitimKatmani })));
const EGITIM_BEKLEME_MS = 900;
type Mode = 'idle' | 'gmTrap' | 'gmSurface' | 'gmObject' | 'object' | 'attack' | 'spells' | 'areas' | 'spell' | 'aim' | 'pull' | 'erupt' | 'followup' | 'shove' | 'jump' | 'help' | 'stabilize' | 'offhand' | 'feature' | 'strike' | 'effect' | 'summon' | 'horde' | 'teleport' | 'steer' | 'distract' | 'item' | 'followHex' | 'tk' | 'sphere' | 'pick' | 'shift' | 'pickHex' | 'throwObj' | 'special' | 'ready' | 'readyHex';

/**
 * Pencereye sığan, görsel oranını koruyan sahne boyutu (kaydırma yok). Görev D: telefon dikeyde (`portrait`) sahne harita
 * alanının ölçülen boyutu (`useElementSize`), harita kamerayla kaydırılır; `vh` açık çekmecenin yüksekliği için.
 */
function useStage(): { box: Box; portrait: boolean; vw: number; vh: number } {
  const measure = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return { box: stageBox(vw, vh, RATIO), portrait: isPortraitPhone(vw, vh), vw, vh };
  };
  const [st, setSt] = useState(measure);
  useEffect(() => {
    const on = () => setSt(measure());
    window.addEventListener('resize', on);
    window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return st;
}

/** Görev D: öğenin ölçülen boyutu (ResizeObserver; yoksa ya da ölçülmeden null). */
function useElementSize(el: HTMLElement | null): Box | null {
  const [size, setSize] = useState<Box | null>(null);
  useLayoutEffect(() => {
    if (!el) { setSize(null); return; }
    const read = () => { const r = el.getBoundingClientRect(); setSize((o) => (o && Math.abs(o.w - r.width) < 0.5 && Math.abs(o.h - r.height) < 0.5 ? o : { w: r.width, h: r.height })); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return size;
}

/** Karakter çekmecesi: yetenek, zar ve ayrıntılar. */
/** Medium jetonun yarıçapı; HP çubuğu, tıklama alanı ve rozetler bu sabit boyda (jeton ölçeğinden bağımsız). */
const TOKEN_R = HEX_H * 0.36;
/** Hüzme renkleri ve taban saydamlığı (Görev V2). */
const BEAM_COLORS: Record<BeamKind, [string, number]> = {
  turn: ['#ffcc33', 0.9], selected: ['#ffd400', 0.7], target: ['#ffffff', 0.85], picked: ['#3ddc6b', 0.85],
  pickable: ['#ff3b3b', 0.75], 'area-foe': ['#ff3b3b', 0.5], 'area-friend': ['#ffc400', 0.5], goal: ['#7fd4ff', 0.7],
};

/** Uyuyan ejderhanın uyanma koşulları (bilgi paneli), varyantın değerleriyle. */
function wakeNotes(state: Parameters<typeof wakeRule>[0]): string[] {
  const w = wakeRule(state);
  const mode = state.map?.dragon;
  const W = t().battle.wake;
  return [
    W.damage, W.loud(w.loudFt, [...w.loud.names, ...w.loud.damageTypes].join(', ')), W.adjacent,
    W.perception(w.perceptionFt, w.perceptionDc), W.ai(mode?.mode ?? 'never', mode?.chancePct ?? 0), W.gm,
  ];
}

function Drawer(props: { /** Çizilen hâli (GORUNUM-SIRASI: zar dönerken eski can ve durum). */ c: Combatant; state: BattleState; /** Motorun güncel durumu: Game Master düğmeleri bununla çalışır. */ guncelDurum: BattleState; onClose: () => void; notes?: string[]; onExhaustion?: (level: number) => void;
  /** Görev TESLIM (182+): Game Master düşmanı teslim olmuş sayar (onay savaş ekranında). */ onSurrender?: (ids: string[]) => void;
  /** Görev YOLDAS-DUDUK: Game Master karakterin yoldaş iznini değiştirir. */ onIzin?: (izin: YoldasIzni) => void;
  /** Görev HEROIC-INSPIRATION-TAM (112+): Game Master Heroic Inspiration verir (`passToId`: hakkı varken alacak dost). */ onInspire?: (passToId?: string) => void; onAiRole?: (role: Combatant['aiRole'] | null) => void; onEndPossession?: () => void }) {
  const { c } = props;
  // Süren etkiler (Görev R2): tıklayınca açıklama açılır.
  const [openFx, setOpenFx] = useState<string | null>(null);
  const guncel = props.guncelDurum.combatants[c.id] ?? c;
  const fxRows = effectRows(props.state, c);
  const mod = (n: number) => (n >= 0 ? `+${n}` : String(n));
  const D = t().battle.drawer;
  return (
    <aside className="drawer" aria-label={D.details(c.name)}>
      <div className="drawer-head">
        {framedBadge(c, 56, <AvatarBadge avatar={c.avatar} size={56} ring={c.side === 'party' ? 'var(--party)' : 'var(--enemy)'} />)}
        <div>
          <strong>{displayName(c)}</strong>
          <small>{c.civilian ? `${c.name} · ` : ''}{maskHp(D.stats(c.hp, c.maxHp, c.ac, c.speed, c.fly), c)}</small>
          {c.moralMax !== undefined && <MoralBar moral={c.moral ?? 0} max={c.moralMax} />}
          {c.effects?.some((e) => e.noCast) && <span className="armor-badge" title={D.untrainedArmorTip}>⚠ {D.untrainedArmor}</span>}
        </div>
        <button className="hud-btn" aria-label={t().common.close} onClick={props.onClose}>✕</button>
      </div>
      {c.asleep && <p><b>{D.asleep}</b> {D.asleepText}</p>}
      {c.summon && !c.yoldas && <p>{t().summons.ownedBy(props.state.combatants[c.summon.by]?.name ?? c.summon.by, c.summon.bekle === undefined ? c.summon.spell : '')}</p>}
      {c.yoldas && <p>{t().duduk.sahibi(Object.values(props.state.combatants).find((x) => !x.yoldas && !x.summon && !!x.ownerId && x.ownerId === c.ownerId)?.name ?? '?')}</p>}
      {/* Görev BINEK-DENIZ-HAVA: eğitimli binek (binince kontrollü). */}
      {c.rider === undefined && mountControlled(c, props.state) && <p className="mount-line"><small className="mount-badge kontrollu" title={t().duduk.binekAciklama}>{t().duduk.binek}</small></p>}
      {/* Görev WS92: Wild Shape biçimi, kalan geçici HP; biçim savaş sonunda biter. */}
      {c.shape && !c.shape.polymorph && !c.shape.possession && !c.shape.spider && <p className="mount-line">{t().setupUi.wildFormLine(c.shape.name, c.tempHp ?? 0)}</p>}
      {/* Görev KARADUL-BICIM: Karadul'un biçimi, kalan biçim canı; Veshrathul Vidua'da kalan efsanevi eylem ve Legendary Resistance. */}
      {c.shape?.spider && c.shape.monster && <p className="mount-line">{t().setupUi.spiderFormLine(motorText(c.shape.name), c.tempHp ?? 0, ((spec) => spec && { ef: legendaryLeft(c, spec), toplam: legendaryUses(c, spec), lr: c.resources.legendaryResistance ?? 0 })(karadulAna(c) ? legendaryOf(props.state, c) : null))}</p>}
      {/* Görev MB6b: binek/binici satırı ve kontrol kipi. */}
      {(() => { const mb = mountBadge(props.state, c); if (!mb) return null; const M = t().battle.mb6b;
        const other = c.riding ? props.state.combatants[c.riding] : c.rider ? props.state.combatants[c.rider] : undefined;
        if (!other) return null;
        return <p className="mount-line">{c.riding ? M.mountLine(displayName(other)) : M.riderLine(displayName(other))} <small className={`mount-badge ${mb}`} title={M.badge[mb]}>{M.badgeShort[mb]}</small></p>; })()}
      {(props.notes ?? []).length > 0 && <ul className="wake-notes">{props.notes?.map((n) => <li key={n}>{n}</li>)}</ul>}
      {c.conditions.filter((x) => !x.startsWith('Immune:')).length > 0 && <p>{D.conditions(c.conditions.filter((x) => !x.startsWith('Immune:')).join(', '))}</p>}
      {/* Görev BOSS-ATOLYESI (124+): iki savunma (büyüsüz silah, büyü seviyesi) ve çok fazlı bossun etkin fazı. */}
      {(() => {
        const toplam = fazlarOf(c).length + 1;
        const lines = [...(toplam > 1 ? [defenseReason('faz', getLang() === 'en' ? 'en' : 'tr', { n: c.faz ?? 1, toplam })] : []), ...defenseIcons(c).map((d) => `${d.icon} ${d.title}`)];
        return lines.length ? <p className="boss-defense">{lines.join(' · ')}</p> : null;
      })()}
      {/* Görev EMMARE-KAMILE (233+): sekiz güç, açık ve kapalı. */}
      <NefsGucler state={props.state} c={c} />
      {/* Görev GEM-IMZA-HAREKET (130+): taş ejderha hat imzası. */}
      {(() => {
        const g = gemLineOf(props.state, c);
        if (!g) return null;
        const G = D.gemImza;
        const text = g.hat === 'omegaSig' ? G.omegaSig : g.hat === 'omegaDerin' ? G.omegaDerin(g.ft, g.zorunlu, g.tekTur, g.tutar) : g.hat === 'sigma' ? G.sigma(g.pct, g.gizli, g.prizma)
          : g.hat === 'delta' ? G.delta(g.ft, g.yariFt, g.zar, g.dc) : g.hat === 'alfa' ? G.alfa(g.ft, g.zar, g.dc, g.itmeFt, g.recharge, g.dalis) : G.gamma(g.shield, g.aura, g.recharge);
        return <p className="boss-defense">💎 {text}</p>;
      })()}
      {fxRows.length > 0 && (
        <div className="fx-list"><b>{t().effects.title}</b>
          <ul>{fxRows.map((r) => (
            <li key={r.key} className={r.harmful ? 'harmful' : 'helpful'}>
              <button type="button" onClick={() => setOpenFx((k) => (k === r.key ? null : r.key))} aria-expanded={openFx === r.key}>
                {r.img ? <img className="fx-row-img" src={`${BASE}${r.img}`} width={18} height={18} alt="" aria-hidden="true" /> : <span aria-hidden="true">{r.icon}</span>} {r.name}<GlyphBadges list={r.glif} />{r.detail ? <small> · {r.detail}</small> : null}
              </button>
              {/* Kuyruk B2: betimleme mekanik metnin üstünde (yoksa hiçbir şey çizilmez). */}
              {openFx === r.key && r.desc && <p className="fx-desc"><GlyphText text={r.desc} /></p>}
              {openFx === r.key && r.text && <p className="fx-text"><GlyphText text={r.text} /></p>}
            </li>
          ))}</ul>
        </div>
      )}
      {c.load && <p className="carry-badge error">⚖ {t().carry.level[c.load]}</p>}
      {!c.civilian && <p>{D.reactions(!c.economy.reaction, ['Opportunity Attack', ...(c.reactions ?? []).map((r) => motorText(r.name))].join(', '))}</p>}
      {c.hidden && <p>{D.hidden(c.hidden.dc)}</p>}
      {/* Kuyruk K58 G5: Game Master yapay zekâ rolünü atar (yoksa veriden türetilir). */}
      {props.onAiRole && !c.civilian && c.life !== 'dead' && (
        <label className="ai-role">{D.aiRole}{' '}
          <select value={guncel.aiRole ?? 'auto'} onChange={(e) => props.onAiRole?.(e.target.value === 'auto' ? null : e.target.value as Combatant['aiRole'])}>
            {['auto', 'hasarci', 'kontrolcu', 'destek', 'tank'].map((k) => <option key={k} value={k}>{D.aiRoles[k]}</option>)}
          </select>
        </label>
      )}
      {/* Kuyruk K64a: ele geçirilmiş beden; Game Master ele geçirmeyi bitirir. */}
      {possessedEffect(c) && (
        <p className="possessed-row">{t().battle.k64.possessed(props.state.combatants[possessedEffect(c)?.sourceId ?? '']?.name ?? '?')}
          {props.onEndPossession && <>{' '}<button type="button" className="hud-btn small" onClick={() => props.onEndPossession?.()}>{t().battle.k64.gmEnd}</button></>}
        </p>
      )}
      {/* Görev S1: bitkinlik (Exhaustion) seviyesi; Game Master ayarlar (tek ekran). */}
      {!c.civilian && c.life !== 'dead' && (
        <p className="exhaustion-row">{D.exhaustion((props.onExhaustion ? guncel : c).exhaustion ?? 0)}
          {props.onExhaustion && (
            <>
              {' '}<button type="button" className="hud-btn small" aria-label={D.exhaustionDown} disabled={(guncel.exhaustion ?? 0) <= 0}
                onClick={() => props.onExhaustion?.((guncel.exhaustion ?? 0) - 1)}>−</button>
              <button type="button" className="hud-btn small" aria-label={D.exhaustionUp} disabled={(guncel.exhaustion ?? 0) >= 6}
                onClick={() => props.onExhaustion?.((guncel.exhaustion ?? 0) + 1)}>+</button>
            </>
          )}
        </p>
      )}
      {props.onSurrender && <TeslimSatiri c={guncel} state={props.guncelDurum} onAsk={props.onSurrender} />}
      {/* Görev HEROIC-INSPIRATION-TAM (112+): oyuncu karakterinin hakkı; Game Master verir (varsa aktarır ya da kaybolur). */}
      {c.hi112 && c.life !== 'dead' && <HeroicRow c={guncel} state={props.guncelDurum} onInspire={props.onInspire} />}
      {props.onIzin && guncel.duduk?.izin && c.life !== 'dead' && (
        <details className="drawer-izin" data-testid="savas-izin"><summary>{t().duduk.gm.savas}</summary><Suspense fallback={null}><SavasIzni c={guncel} onIzin={props.onIzin} /></Suspense></details>
      )}
      <p>{D.moved(c.movementUsed)}</p>
      <p>{D.skills}: {SKILL_IDS.filter((s) => c.skills[s] !== undefined).map((s) => `${SKILLS[s].name} ${mod(c.skills[s] as number)}`).join(' · ') || D.noSkills}
        {' '}{D.stealth(mod(skillBonus(c, 'stealth')), c.stealthDisadvantage, mod(skillBonus(c, 'perception')))}</p>
      <p>{D.saves}: {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map((a) => `${a.toUpperCase()} ${mod(c.saves[a])}`).join(' · ')}</p>
      {/* Görev KUSANMA PR 2: giyilen büyülü zırh ve kalkan kendi adı ve ikonuyla. */}
      {((l) => l.length > 0 && <p className="giyilen">{l.map((x) => <span key={x.ad}>{x.ikon && <EsyaIkonu id={x.ikon} size={22} />} {x.ad}</span>)}</p>)(savasGiyilen(c))}
      {c.weaponOptions.length > 0 && (
        <ul>{c.weaponOptions.map((o) => <li key={o.label}>{((id) => id && <EsyaIkonu id={id} size={22} />)(silahKimlikIkonu(savasciSahibi(c), o.weaponId))} {D.weapon(savasSilahAdi(c, motorText(o.label)), mod(o.attackBonus), o.damage, hasarAdi(o.damageType ?? ''), o.range ? D.range(o.range[0], o.range[1]) : D.reach(o.reachFt ?? 5))}</li>)}</ul>
      )}
      {c.attacks.length > 0 && (
        <ul>{c.attacks.map((a, i) => <li key={i}>{attackLabel(a)}: {a.save ? `DC ${a.save.dc} ${a.save.ability.toUpperCase()}` : mod(a.bonus)} · {hasarMetni(a.text)}{a.repeat > 1 ? ` ×${a.repeat}` : ''}</li>)}</ul>
      )}
      {c.spellNames.length > 0 && <p>{D.spells(c.spellNames.join(', '))}</p>}
      {/* Görev K3: soy yetenekleri ("Drow: Faerie Fire"); oyunda olmayan ya da kısmi olanda ⓘ ipucu. */}
      {c.raceId && c.lineageId && !c.summon && ((list) => list.length > 0 && (
        <p className="card-lineage">{D.lineage}: {list.map((a, i) => {
          const tip = abilityTip(a);
          return <span key={a.label}>{i > 0 ? ' · ' : ''}{a.label}{tip ? <span className="info-tip" title={tip} aria-label={tip}>ⓘ</span> : null}</span>;
        })}</p>
      ))(lineageAbilityList({ raceId: c.raceId, lineageId: c.lineageId, level: c.level }))}
      {c.concentration && <p>{D.concentration(c.concentration.spell)}</p>}
      {(plain(usableResources(c)).length > 0 || c.sneakAttackDice > 0) && (
        <p>{D.features([
          ...plain(usableResources(c)).map(([id, n]) => `${motorText(resourceLabel(id))}${usesShown(n) === null ? '' : ` ${n}`}`),
          c.sneakAttackDice > 0 ? `Sneak Attack ${c.sneakAttackDice}d6` : '',
        ].filter(Boolean).join(' · '))}</p>
      )}
      {/* Kuyruk E4c: ikonlu kaynaklar "ikon + sayı" (ad title/aria-label'da). */}
      {iconed(usableResources(c)).length > 0 && (
        <p className="res-chips">{iconed(usableResources(c)).map(([id, n]) => <ResourceChip key={id} id={id} n={n} showName={sharedIcons(iconed(usableResources(c)).map(([x]) => x)).has(id)} />)}</p>
      )}
      {c.spellSlots.some((n) => n > 0) && <p>{D.slots(c.spellSlots.map((n, i) => (n > 0 ? D.slot(i + 1, n) : '')).filter(Boolean).join(' · '))}</p>}
    </aside>
  );
}

/** Görev MENU-HASAR-HAK: menü balonlarının eni (px; özet satırı sığsın). */
const MENU_W = 366;
/** Kuyruk 43b: slot seçiminde 0 = Divine Intervention ile slotsuz (`cast_spell.free`). */
const FREE_SLOT = 0;
/** Görev MC3: çoklu sınıfın ayrı Pact havuzu (`cast_spell.pact`; yuva seviyesi Pact seviyesi). */
const PACT_SLOT = -1;
const slotFields = (slot: number | null): { slotLevel?: number; free?: true; pact?: true } =>
  (slot === FREE_SLOT ? { free: true } : slot === PACT_SLOT ? { pact: true } : slot ? { slotLevel: slot } : {});
/** Seçilen slotun büyü seviyesi (Pact: havuzun seviyesi). */
const pickedLevel = (a: Combatant | undefined, slot: number | null): number | null => (slot === PACT_SLOT ? a?.pactSlots?.level ?? null : slot);
/** Görev MC3: bu büyü ayrı Pact havuzundan yapılabilir mi (havuzda yuva var, Pact seviyesi büyünün seviyesine yetiyor). */
const pactUsable = (a: Combatant, spell: Spell): boolean => !!a.pactSlots && a.pactSlots.left > 0 && spell.level > 0 && a.pactSlots.level >= spell.level;

/** Büyü komutuna seçilen slot seviyesi (seçilmediyse komut olduğu gibi: en düşük uygun slot). */
const withSlot = (cmd: Command, slot: number | null): Command =>
  (cmd.type === 'cast_spell' && slot !== null ? { ...cmd, ...slotFields(slot) } : cmd);

/** Büyü seçenekleri: yukarı slot ve (Görev SORCERER) Metamagic. `cmdFor`: seçili slotla yapılacak komut (hedef seçiliyse; SD7 hedef başına satırlar). */
function SpellOptions(props: { actor: Combatant; spell: Spell; value: number | null; onChange: (n: number | null) => void;
  mm: string[]; onMm: (ids: string[]) => void; tm: string; onTm: (t: string) => void; state: BattleState; cmdFor?: (slot: number | null) => Command | null }) {
  return <>
    <SlotPicker actor={props.actor} spell={props.spell} value={props.value} onChange={props.onChange} state={props.state} cmdFor={props.cmdFor} />
    <MetamagicPicker actor={props.actor} spell={props.spell} value={props.mm} onChange={props.onMm} state={props.state} />
    {props.mm.includes('transmuted') && (
      <div className="slot-picker" role="radiogroup" aria-label={t().battle.transmuteTo}>
        <small>{t().battle.transmuteTo}</small>
        {TRANSMUTE_TYPES.filter((x) => x !== props.spell.mechanics.damageType).map((x) => (
          <button key={x} role="radio" aria-checked={x === props.tm} className={x === props.tm ? 'on' : 'ghost'} onClick={() => props.onTm(x)}>
            {t().builder.featureOption[x] ?? x}</button>
        ))}
      </div>
    )}
  </>;
}

/** Görev SORCERER: Metamagic seçimi (bilinen seçenekler; geçersiz birleşimin nedeni ipucu olarak). */
function MetamagicPicker(props: { actor: Combatant; spell: Spell; value: string[]; onChange: (ids: string[]) => void; state: BattleState }) {
  const known = Object.entries(props.actor.metamagic ?? {});
  const T = t().builder;
  const B = t().battle;
  // Kuyruk 19 (11–20): Overchannel (Evoker 14) aynı seçicide bir aç/kapa düğmesi (`overchannel` sözde kimliği).
  const oc = props.actor.traits?.includes('overchannel') && props.spell.level >= 1 && props.spell.level <= 5 && !!props.spell.mechanics.damage;
  if (known.length === 0 && !oc) return null;
  const ocOn = props.value.includes('overchannel');
  const ocWhy = ocOn ? null : overchannelProblem(props.state, props.actor, props.spell, props.spell.level);
  // Kuyruk P11: paket `buyuSakla`: büyüyü sakla (yapma; sonra ateşle).
  const canStore = ruleVersion(props.state) >= 42 && !!props.actor.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.tur === 'buyuSakla'));
  const storeOn = props.value.includes('store');
  const storeBtn = canStore ? <button aria-pressed={storeOn} className={storeOn ? 'on' : 'ghost'} title={B.p11.storeInfo}
    onClick={() => props.onChange(storeOn ? props.value.filter((x) => x !== 'store') : [...props.value, 'store'])}>{B.p11.store}</button> : null;
  if (known.length === 0 && !oc && canStore) return <div className="slot-picker metamagic" role="group" aria-label={B.p11.store}>{storeBtn}</div>;
  if (known.length === 0) {
    return (
      <div className="slot-picker metamagic" role="group" aria-label={B.overchannel}>
        <button aria-pressed={ocOn} className={ocOn ? 'on' : 'ghost'} disabled={!!ocWhy} title={ocWhy ?? B.overchannelInfo}
          onClick={() => props.onChange(ocOn ? props.value.filter((x) => x !== 'overchannel') : [...props.value, 'overchannel'])}>{B.overchannel}</button>
        {storeBtn}
      </div>
    );
  }
  return (
    <div className="slot-picker metamagic" role="group" aria-label={B.metamagic(resourceLeft(props.actor, 'sorceryPoints'))}>
      <small>{B.metamagic(resourceLeft(props.actor, 'sorceryPoints'))}</small>
      {storeBtn}
      {known.map(([id, cost]) => {
        const on = props.value.includes(id);
        const next = on ? props.value.filter((x) => x !== id) : [...props.value, id];
        const why = on ? null : metamagicProblem(props.state, props.actor, next, props.spell);
        return <button key={id} aria-pressed={on} className={on ? 'on' : 'ghost'} disabled={!!why} title={why ?? T.metamagicInfo[id] ?? ''}
          onClick={() => props.onChange(next)}>{T.metamagicName[id] ?? id} ({cost})</button>;
      })}
    </div>
  );
}

/** SD7: slot seçicinin (düğmeler + etki satırları) balonda ayıracağı yükseklik; seçici yoksa 0. */
const pickerHeight = (actor: Combatant, spell: Spell): number =>
  spell.level > 0 && (slotChoices(actor, spell).length > 1 || !!freeCastResource(actor, spell.name, undefined, true) || pactUsable(actor, spell)) ? 250 : 0;

/**
 * Slot seçimi (SD7): yalnız şu an kullanılabilen seviyeler (büyü seviyesi ve üstü, kalan slotu > 0), varsayılan en düşük; seçili düğme
 * dolu vurgulu. Altında seçilen slotla atılacak zar tek satırda ve (hedef seçiliyse) hedef başına ne kadarının işleyeceği. Yukarı
 * slotla güçlenmeyen büyüde yalnız en düşük slot. "Slotsuz" yalnız hakkı varken; sınırsız yer tutucu sayı görünmez.
 */
function SlotPicker(props: { actor: Combatant; spell: Spell; value: number | null; onChange: (n: number | null) => void; state?: BattleState; cmdFor?: (slot: number | null) => Command | null }) {
  const B = t().battle;
  const usable = slotChoices(props.actor, props.spell);
  const levels = pickerLevels(usable, props.spell);
  // Kuyruk 43b: Divine Intervention gibi listeli kaynak kaldıysa "slotsuz" seçeneği (slot kalmış olsa da).
  const freeId = props.spell.level > 0 ? freeCastResource(props.actor, props.spell.name, undefined, true) : null;
  const pact = pactUsable(props.actor, props.spell);
  if (props.spell.level === 0 || (usable.length < 2 && !freeId && !pact)) return null;
  const valid = props.value === FREE_SLOT ? !!freeId : props.value === PACT_SLOT ? pact : props.value !== null && levels.includes(props.value);
  const current = valid ? (props.value as number) : (levels[0] ?? (pact ? PACT_SLOT : FREE_SLOT));
  const effLevel = current === FREE_SLOT ? props.spell.level : current === PACT_SLOT ? props.actor.pactSlots!.level : current;
  return (
    <div className="slot-picker" role="radiogroup" aria-label={B.slotPick}>
      <small>{B.slotPick}</small>
      {levels.map((l) => (
        <button key={l} role="radio" aria-checked={l === current} className={l === current ? 'on' : 'ghost'}
          onClick={() => props.onChange(l === levels[0] ? null : l)}>{B.slotLevel(l, props.actor.spellSlots[l - 1] ?? 0)}</button>
      ))}
      {pact && (
        <button role="radio" aria-checked={current === PACT_SLOT} className={current === PACT_SLOT ? 'on' : 'ghost'}
          onClick={() => props.onChange(current === PACT_SLOT ? null : PACT_SLOT)}>{B.pactSlot(props.actor.pactSlots!.level, props.actor.pactSlots!.left)}</button>
      )}
      {freeId && (
        <button role="radio" aria-checked={current === FREE_SLOT} className={current === FREE_SLOT ? 'on' : 'ghost'} title={B.freeCastInfo}
          onClick={() => props.onChange(current === FREE_SLOT ? null : FREE_SLOT)}>{B.freeCast(motorText(resourceLabel(freeId)), usesShown(resourceLeft(props.actor, freeId)))}</button>
      )}
      {props.state && (
        <Suspense fallback={null}>
          <SlotEffect state={props.state} ctx={contextFor(props.state, props.actor.id)} spell={props.spell} slotLevel={effLevel} multi={usable.length > 1}
            cmd={props.cmdFor ? props.cmdFor(current) : null} />
        </Suspense>
      )}
    </div>
  );
}

/** Görev YOLDAS-DUDUK: "Yoldaş çağır" neden soluk (savaşın durumu, Game Master izni, çağrılabilecek yaratık yok). */
function cagirNedeni(state: BattleState, c: Combatant): string | null {
  const hal = c.duduk ? cagriHali(c.duduk) : 'yok', D = t().duduk;
  if (hal === 'izinsiz') return D.izinsiz;
  return loc(cagirmaSorunu(state, c)) ?? (hal === 'bos' ? D.cagrilamaz : null);
}
/** Savaşta kullanılabilen (özelliği uygulanan) ve kalan kaynaklar, veri sırasıyla. */
const spellOf = (name: string): Spell | undefined => spells.find((s) => s.name === name);
const spellById = (id: string): Spell | undefined => spells.find((s) => s.id === id);
/** Kuyruk 19: altıgen hedefli sürdürmede motorun kabul ettiği altıgenler (Tree Stride, Faithful Hound). */
function hexFollowKeys(state: BattleState, actorId: string): string[] {
  const a = state.combatants[actorId];
  // Kuyruk A6: noktaya tekrar (Call Lightning, `repeat.point`).
  const pointSpell = a?.concentration ? spells.find((x) => x.name === a.concentration?.spell) : undefined;
  const point = !!pointSpell && !!mechanicsAt(state, pointSpell).repeat?.point;
  const held = !!a?.effects?.some((e) => e.held);
  if (!a || !state.map || (!strideSpellOf(state, a) && !movableZoneOf(state, a) && !point && !held)) return [];
  return hexTryKeys(state, actorId, (h) => ({ type: 'spell_followup', actorId, targetId: actorId, targetHex: h }));
}
/** Motorun kabul ettiği altıgenler (zar atmadan deneme). */
function hexTryKeys(state: BattleState, actorId: string, mk: (h: Offset) => Command): string[] {
  if (!state.map) return [];
  const out: string[] = [];
  const ctx = contextFor(state, actorId);
  for (let row = 0; row < state.map.tiles.length; row++) for (let col = 0; col < (state.map.tiles[0]?.length ?? 0); col++) {
    if (execute(state, mk({ col, row }), ctx, () => 0.5).ok) out.push(hexKey({ col, row }));
  }
  return out;
}
/** Görev HEROIC-INSPIRATION-TAM: çekmecede Heroic Inspiration satırı (hak var/yok; Game Master verir ya da aktarır). */
function HeroicRow(props: { c: Combatant; state: BattleState; onInspire?: (passToId?: string) => void }) {
  const { c } = props;
  const D = t().battle.drawer;
  const has = (c.resources.heroicInspiration ?? 0) > 0;
  const allies = Object.values(props.state.combatants).filter((o) => o.id !== c.id && o.hi112 && o.side === c.side && o.life !== 'dead' && !o.summon?.gone && (o.resources.heroicInspiration ?? 0) <= 0);
  const [pass, setPass] = useState('');
  return (
    <p className="heroic-row">{D.heroic(has)}
      {props.onInspire && !has && <>{' '}<button type="button" className="hud-btn small" onClick={() => props.onInspire?.()}>{D.heroicGive}</button></>}
      {props.onInspire && has && (
        <>{' '}<label>{D.heroicPass}{' '}
          <select value={pass} onChange={(e: { target: { value: string } }) => setPass(e.target.value)}>
            <option value="">{D.heroicLose}</option>
            {allies.map((o) => <option key={o.id} value={o.id}>{D.heroicTo(displayName(o))}</option>)}
          </select></label>{' '}
          <button type="button" className="hud-btn small" onClick={() => { props.onInspire?.(pass || undefined); setPass(''); }}>{D.heroicApply}</button>
        </>
      )}
    </p>
  );
}

const usableResources = (c: Combatant): Array<[string, number]> =>
  Object.entries(c.resources).filter(([id, n]) => n > 0 && resourceUsable(id));

/** Haritalı savaş ekranı. `exitLabel` çıkış düğmesinin adı (kurulum ekranına dönüş). */
/** Görev AKIN: tek oyunculu savaşta her zaman oyuncu görünümü (gizlenen düşman ve tuzaklar düşman turunda da görünmez). */
const IZLEYICI_SOLO: Izleyici = { tur: 'oyuncu', ownerIds: [] };
export function Battle(props: { initial: Session; /** Görev OD1C: haritada tamamlanacak bekleyen hedefler içeren taslak. */ goalDraft?: GoalsDraft; mapFilter?: string; /** `olaylar`: savaşın olay günlüğü (KADRO-YEDEK: ölümün nedeni). */ onExit: (final?: BattleState, olaylar?: readonly BattleEvent[], oturum?: Session) => void; exitLabel?: string; restored?: boolean;
  /** Görev ODA-1: salt izleme (çevrimiçi oda oyuncusu): oturum dışarıdan gelir; kayıt yok, dokunma kapalı. */ watch?: SessionWatch;
  /** Görev ILK-SAVAS: eğitim savaşı: hiçbir şey kaydedilmez (savaş kaydı, zar kilidi, keşif, boss işareti), düşman sırası kendiliğinden oynar, adım katmanı açık. */
  egitim?: { id: string; onAtla: () => void; onTekrar: () => void; onBitir: () => void };
  /** Görev ODA-1: olay günlüğü her değiştiğinde (çevrimiçi oda host'u yayar). */ onEvents?: (events: BattleEvent[]) => void;
  /** Görev ODA-2: odadan kurulan savaş: çevrimiçi host varsa uzak oyuncu komutları ve zar/tepki istemleri bu ekrandan. */ odaId?: string;
  /** Görev AKIN: Game Master'sız savaş. Düşman turları kendiliğinden oynanır, Game Master araçları ve kayıt menüsü yok, otomatik kayıt koşunun yuvasına. */ solo?: boolean;
  /** Görev YOLDAS-DUDUK: karakterin sık çağırdıkları (kayıtlı karakterden; bu cihazda değilse null) ve yıldızla değiştirme. */ sik?: { liste: (karakterId: string) => readonly SikYoldas[] | null; yaz: (karakterId: string, canavar: string, ekle: boolean) => void } }) {
  const stage = useStage();
  // Görev D: telefon dikey yerleşimi (üstte sıra şeridi, ortada harita, altta çekmece); yatay ve masaüstü aynı.
  const portrait = stage.portrait;
  const portraitRef = useRef(portrait);
  portraitRef.current = portrait;
  const [ptMap, setPtMap] = useState<HTMLDivElement | null>(null);
  const ptSize = useElementSize(portrait ? ptMap : null);
  const box: Box = portrait ? ptSize ?? { w: stage.vw, h: Math.max(1, stage.vh - TOP_STRIP_H - SHEET_BAR_H) } : stage.box;
  const [session, setSession] = useState<Session>(props.initial);
  const egitim = props.egitim;
  // Görev OD1C: bekleyen hedefler (altıgen/nesne haritada seçilir). `goalPick`: şu an hangi hedef için hangi seçim açık.
  const [gd, setGd] = useState<GoalsDraft | null>(props.goalDraft ?? null);
  const [goalPick, setGoalPick] = useState<GoalPick | null>(null);
  // Kuyruk KQ3 NA1: Game Master nesne ağırlığı kartı.
  const [cardId, setCardId] = useState<string | null>(null);
  // Zar modu (Game Master kurulumda seçer): fiziksel zarda gereken zar istenir, adım aynı zarlarla yeniden çalışır.
  const isPlayer = (id: string) => { const c = session.state.combatants[id]; return !!c && c.side === 'party' && !c.civilian; };
  // Tepki ayarı (Görev R1): oyuncu karakterine sor / her zaman / asla; düşmanlar yapay zekâ / her zaman / asla.
  const [policies, cyclePolicy] = useReactionPolicies();
  // Görev ODA-2: GM cihazında host köprüsü. Uzak oyuncunun komutu (yetkisi host'ta denetlenmiş) ekran boşken bu zar akışıyla
  // çalışır; uzak oyuncunun karakterinin zar/tepki istemi onun cihazına gider (Game Master yine de karar verebilir).
  const odaId = props.odaId;
  const stateRef = useRef(session.state);
  stateRef.current = session.state;
  const [odaHost, setOdaHost] = useState(false);
  /** Görev DOKUNMA: odanın çevrimiçi olup olmadığı belli oldu mu (belli olana dek düşman kendiliğinden oynamaz). */
  const [odaBelli, setOdaBelli] = useState(!props.odaId);
  const kopru = useRef<import('./screens/odaCanli').HostKoprusu | null>(null);
  const odaMod = useRef<typeof import('./screens/odaCanli') | null>(null);
  const [uzakKuyruk, setUzakKuyruk] = useState<UzakKomut[]>([]);
  const aktifUzak = useRef<UzakKomut | null>(null);
  useEffect(() => {
    if (!odaId) return undefined;
    let iptal = false;
    void import('./screens/odaCanli').then((m) => {
      if (iptal) return;
      odaMod.current = m;
      // Görev ODA-4: sayfa yenilendiyse önceki çevrimiçi oda aynı kodla, kayıtlı üyelerle geri açılır.
      void m.hostDirilt(odaId).then(() => {
        if (iptal) return;
        kopru.current = m.hostSavasBagla(odaId, (u) => setUzakKuyruk((q) => [...q, u]), () => stateRef.current);
        setOdaHost(!!kopru.current);
        setOdaBelli(true);
      });
    });
    return () => { iptal = true; kopru.current?.kapat(); kopru.current = null; setOdaHost(false); };
  }, [odaId]);
  // Görev ODA-3: izleyici. Oyuncu cihazında izlemenin söylediği (kendi karakterleri), GM cihazında (çevrimiçi host) Game
  // Master: her şeyi görür, düşman HP'si tam. Tek cihazda null: sıradan türeyen perde (`viewerOf`) aynen.
  const iz: Izleyici | null = props.watch?.viewer?.() ?? (odaHost ? IZLEYICI_GM : props.solo ? IZLEYICI_SOLO : null);
  const gmAraclari = !props.watch && !props.solo;
  /** Son yazılan olay günlüğü: aynı hâl yeniden yazılmaz, boşta duran sekme başka sekmenin yeni kaydını ezmez. */
  const yazilan = useRef(props.restored ? props.initial.events : null);
  const kaydet = (s = session) => {
    const oldu = saveBattle(s, undefined, props.solo ? AKIN_SAVAS_KEY : undefined);
    if (oldu) yazilan.current = s.events;
    return oldu;
  };
  /** Çizilmiş son hâl yazılmadıysa yazar (izleme, eğitim ve kurulum hariç). */
  const sonHaliYaz = useRef(() => { /* aşağıda */ });
  const cikis = () => { sonHaliYaz.current(); props.onExit(session.state, session.events, session); };
  // Görev SAGLAMLIK: sayfa yenilenmeden ya da ekran çökmeden önce savaş yazılır (yalnız çizilebilmiş son hâli).
  const cizilen = useRef({ session, gd });
  useEffect(() => { cizilen.current = { session, gd }; });
  const saklanir = !props.watch && !egitim, akinSavasi = !!props.solo;
  sonHaliYaz.current = () => { const s = cizilen.current.session; if (saklanir && s.state.status !== 'setup' && s.events !== yazilan.current) kaydet(s); };
  useEffect(() => (saklanir ? kurtarmaKaynagi('savas', () => ({ ...savasiYaz(cizilen.current.session, akinSavasi), ...(cizilen.current.gd ? { goalDraft: cizilen.current.gd } : {}) })) : undefined), [saklanir, akinSavasi]);
  // Savaş sonunun parçaları boşta önceden iner: yayın savaş sürerken değişse de bitiş açılır.
  useEffect(() => bosta(() => { void sessizce(importEndVideo).catch(() => { /* bitişte yeniden denenir */ }); void sessizce(importEndFx).catch(() => { /* bitişte yeniden denenir */ }); }), []);
  // Görev ODA-4 (madde 2): çevrimiçi savaşta ekran kilitlenmesin (GM cihazı uyuyunca oda durur).
  useWakeLock(odaHost || !!props.watch);
  useEffect(() => {
    if (!odaHost) return undefined;
    setViewerHpVis('tam');
    return () => setViewerHpVis(null);
  }, [odaHost]);
  const remoteAsker: RemoteAsker = {
    dice: (r) => kopru.current?.remote.dice(r) ?? null,
    reaction: (r) => kopru.current?.remote.reaction(r) ?? null,
    close: (id) => kopru.current?.remote.close(id),
  };
  // Görev KATALOG-GUC: "Bu tur sorma" yalnız bu cihazda; odada üyenin istemi kendi cihazında sorulur ve orada susar.
  const [okSus] = useState(okSorma);
  const localDecider = (req: ReactionRequest) => okSus.karar(stateRef.current, req, reactionDecider(policies, isPlayer));
  // Görev ILK-SAVAS: eğitimde tepki ve seçim (bayılt, fırsat saldırısı) sorulmaz; motorun önerisi uygulanır (ayara dokunulmaz).
  const decider = (req: ReactionRequest) => egitim ? req.suggested : (odaId && odaMod.current?.uzakSahipMi(odaId, stateRef.current, req.reactorId) ? 'ask' as const : localDecider(req));
  const uzakBitti = (hata: string | null) => { const k = aktifUzak.current; if (!k) return; aktifUzak.current = null; kopru.current?.sonuc(k, hata); };
  const dice = useDiceFlow<Session>(session.state.diceMode ?? 'auto', isPlayer, (s) => { uzakBitti(s.error); setSession(s); }, Math.random, decider, odaId ? remoteAsker : null);
  useEffect(() => {
    if (!uzakKuyruk.length || dice.pending || dice.reaction || dice.dusunuyor || aktifUzak.current) return;
    const [k, ...kalan] = uzakKuyruk as [UzakKomut, ...UzakKomut[]];
    setUzakKuyruk(kalan);
    aktifUzak.current = k;
    dice.play((rng) => dispatch(session, k.cmd, rng, k.ctx));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uzakKuyruk, dice.pending, dice.reaction, dice.dusunuyor, session]);
  // Görev ODA-2: oyuncu cihazı. Kendi karakteri savaştaysa dokunma açık; komutlar host'a gider (`setDispatchSink`), durum
  // host'un olaylarıyla değişir. Host'un zar/tepki istemleri bu cihazda sorulur (oyuncunun kendi tepki ayarıyla).
  const watchCtl = !!props.watch?.control?.();
  useEffect(() => {
    const send = props.watch?.send;
    if (!watchCtl || !send) return undefined;
    setDispatchSink((c) => send(c));
    return () => setDispatchSink(null);
  }, [watchCtl, props.watch]);
  const istemRef = useRef<RemotePrompt | null>(null);
  const [istemler, setIstemler] = useState<RemotePrompt[]>([]);
  const uzakFlow = useDiceFlow<unknown>('everyone', () => true, (v) => {
    const p = istemRef.current;
    istemRef.current = null;
    if (p?.kind === 'dice') p.answer(Array.isArray(v) ? (v as number[]) : null);
    else if (p?.kind === 'reaction') p.answer(v as ReactionAnswer);
  }, Math.random, (req) => okSus.karar(stateRef.current, req, reactionDecider(policies, () => true)));
  const uzakFlowRef = useRef(uzakFlow);
  uzakFlowRef.current = uzakFlow;
  useEffect(() => props.watch?.prompts?.((p) => {
    if (p.kind === 'cancel' && istemRef.current?.id === p.id) { istemRef.current = null; uzakFlowRef.current.cancel(); return; }
    setIstemler((q) => (p.kind === 'cancel' ? q.filter((x) => x.id !== p.id) : [...q, p]));
  }), [props.watch]);
  useEffect(() => {
    if (istemRef.current || !istemler.length || uzakFlow.pending || uzakFlow.reaction) return;
    const [p, ...kalan] = istemler as [RemotePrompt, ...RemotePrompt[]];
    setIstemler(kalan);
    if (p.kind === 'cancel') return;
    istemRef.current = p;
    if (p.kind === 'dice') uzakFlow.play((rng) => (isRecording(rng) ? rng.dice(p.request) : null));
    else uzakFlow.play((rng) => (isRecording(rng) ? rng.react(p.request) : p.request.suggested));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [istemler, uzakFlow.pending, uzakFlow.reaction]);
  // Zar animasyonu: yalnızca canlı zarlar (kayıttan yüklenen oturumun eski zarları oynamaz), sırayla.
  const [diceAnim, cycleDiceAnim] = useDiceAnimSetting();
  // SD9: tema atışa göre (`themeForRoll`: oyuncu seçimi, düşman canavar zarı, harita bölge zarı); tepsinin varsayılanı Klasik.
  const diceTheme = diceThemeOf('klasik');
  const [diceQueue, setDiceQueue] = useState<TrayItem[]>([]);
  // Kuyruk K71b: tırmanmaya başlama onayı (ilk dokunuş açıklar, ikincisi başlatır); anahtar aktör + harcanan hareket.
  // Kuyruk K71c (sürüm 58+): Hava görünümü ve seçili düzey (0 = yer).
  const [airView, setAirView] = useState(false);
  const [airLevel, setAirLevel] = useState(0);
  // Kuyruk K72: kat görünümü (null kapalı; 0 zemin; döşeme ft).
  const [katFt, setKatFt] = useState<number | null>(null);
  const seenDice = useRef(diceSeenAtStart(props.initial.events, props.restored === true));
  // Otomatik kayıt: savaş başlayınca ve bitince hemen, her sıra değişiminde az sonra (tek kayıt yuvası, olay günlüğü).
  // Görev SAGLAMLIK: sayfa gizlenince ya da kapanınca da; telefonda arkaya alınan sayfa haber vermeden kapatılabilir.
  useEffect(() => { sonHaliYaz.current(); }, [session.state.status]);
  const siraKaydi = useRef<number | null>(null);
  useEffect(() => { siraKaydi.current ??= window.setTimeout(() => { siraKaydi.current = null; sonHaliYaz.current(); }, 400); }, [session.state.round, session.state.turnIndex]);
  useEffect(() => () => { if (siraKaydi.current !== null) window.clearTimeout(siraKaydi.current); siraKaydi.current = null; }, []);
  useEffect(() => sayfaGizlenince(() => sonHaliYaz.current()), []);
  // Görev ODA-1: çevrimiçi oda. İzleyen sekme host'tan gelen oturumu çizer; host sekmesi her yeni olayı yayar.
  const watch = props.watch;
  useEffect(() => {
    if (!watch) return undefined;
    // Ekran çizilirken (abone olmadan) gelen olaylar kaçmasın: host başka olay yollamazsa ekran eski hâlde kalıyordu.
    const son = watch.current();
    if (son) setSession(son);
    return watch.subscribe((s) => setSession(s));
  }, [watch]);
  const onEvents = props.onEvents;
  useEffect(() => { onEvents?.(session.events); }, [session.events, onEvents]);
  const [mode, setMode] = useState<Mode>('idle');
  // Hazırla (Ready, sürüm 90): panel taslağı ve haritadan seçilen alan.
  const [readyDraft, setReadyDraft] = useState<ReadyDraft>(READY_DRAFT);
  const [readyPick, setReadyPick] = useState<'hex' | 'to'>('hex');
  // Kuyruk 43: seçilen sarf eşyası (iksir).
  const [itemPick, setItemPick] = useState<string | null>(null);
  const [spell, setSpell] = useState<Spell | null>(null);
  // Yukarı slot seçimi (Görev N): null en düşük uygun slot (ve Favored Enemy'nin slotsuz büyüsü).
  const [slotPick, setSlotPick] = useState<number | null>(null);
  // Görev B93: Divine Intervention kipi (hazırlanmamış Cleric büyüleri, slotsuz).
  const [diMode, setDiMode] = useState(false);
  // Görev SORCERER: bu yapımda seçilen Metamagic seçenekleri.
  const [mmPick, setMmPick] = useState<string[]>([]);
  // Kuyruk K58: önizleme ayarları ve keşif defteri (yalnız arayüz durumu; kayıt/replay dışı).
  const [pvSet] = useState(loadPreviewSettings);
  const [disc, setDisc] = useState(loadDiscovery);
  const [tmPick, setTmPick] = useState<string>('cold');
  // CILA: duvar biçimi (Wind Wall): düz ya da yay.
  const [wallShape, setWallShape] = useState<'line' | 'arc' | 'ring' | 'path'>('line');
  // Kuyruk 19: duvarın yanı (itme yönü, Wall of Fire'ın hasar yüzü).
  const [wallSide, setWallSide] = useState<'near' | 'far'>('far');
  // Etki büyüsü (Görev R2): seçilen hedefler ve seçim (beceri, hasar türü, komut).
  const [picked, setPicked] = useState<string[]>([]);
  const [choicePick, setChoicePick] = useState<string | null>(null);
  // Kuyruk 19: Dimension Door ile götürülecek bitişik dost.
  const [companionPick, setCompanionPick] = useState<string>('');
  // Kuyruk 19: Telekinesis hedefi (yaratık ya da nesne kimliği) ve yeniden kullanım mı.
  const [tkTarget, setTkTarget] = useState<string | null>(null);
  const [tkRepeat, setTkRepeat] = useState(false);
  // Kuyruk 19: Arcane Hand etkisi.
  // Kuyruk 19: genel hedef seçme kipi (Familiar saldırısı, Gaze of Two Minds): hedeften komut.
  const [pickCmd, setPickCmd] = useState<{ make: (id: string) => Command } | null>(null);
  const [pickHexCmd, setPickHexCmd] = useState<{ make: (h: Offset) => Command; hint?: string; /** Kuyruk K73b: gönüllü düşme (altıgenlerde ft ve zar). */ drop?: boolean; /** Kuyruk MB6: havada inme (irtifa seçici gösterilir). */ dismount?: boolean; /** Görev YOLDAS-DUDUK: uygun yerler hazır (tek tek denenmez); yanına dokunulursa en yakını seçilir. */ yerler?: Offset[] } | null>(null);
  const [handPick, setHandPick] = useState<'fist' | 'force' | 'grasp' | 'crush' | 'interpose'>('fist');
  // Kurulumda Find Familiar biçimi ve türü (Görev R3).
  const [famForm, setFamForm] = useState<string | null>(null);
  // Görev WS92: kurulumda "biçimde başla" seçimi.
  const [startForm, setStartForm] = useState<string | null>(null);
  const [famType, setFamType] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  // İyileştirme havuzu (Lay On Hands) kipinde seçili özellik; komut eksik HP kadar (havuz yettiğince), tam sağlıklıysa
  // ve kaldırılabilir durum varsa yalnızca durum kaldırma.
  const [featureKey, setFeatureKey] = useState<string | null>(null);
  // Görev B93: Divine Spark kipi (iyileştir / hasar türü; menüden seçilir).
  const [featureChoice, setFeatureChoice] = useState<string | null>(null);
  // Görev SAKATLIK-S3-B: Lay On Hands ile kaldırılacak sakatlık (null: can ver; maliyet `data/sakatlik.json`).
  const [lohInjury, setLohInjury] = useState<string | null>(null);
  const featureCommand = (me: Combatant, c: Combatant): Command => {
    const f = (me.features ?? []).find((x) => x.key === featureKey);
    // Görev CLERIC: Divine Spark hedef seçer; Görev B93: kip ve hasar türü menüde seçilir (yoksa dosta iyileştirme, düşmana hasar).
    if (f?.effect.kind === 'divineSpark' && featureChoice) return { type: 'use_feature', actorId: me.id, feature: f.key, targetId: c.id, choice: featureChoice };
    if (f?.effect.kind === 'divineSpark' || f?.effect.kind === 'inspire' || f?.effect.kind === 'leash' || f?.effect.kind === 'celestialHeal' || f?.effect.kind === 'karadulGaze' || (f && featTargeted(f))) return { type: 'use_feature', actorId: me.id, feature: f.key, targetId: c.id };
    const pool = f?.resource ? resourceLeft(me, f.resource) : 0;
    // Görev SAKATLIK-S3-B: "Sakatlık kaldır" seçiliyse yalnız sakatlık (HP vermez; motor hedefte bu sakatlığı arar).
    if (f?.effect.kind === 'healPool' && lohInjury) return { type: 'use_feature', actorId: me.id, feature: f.key, targetId: c.id, amount: 0, injury: lohInjury };
    const missing = Math.max(0, c.maxHp - c.hp);
    // Görev B94 (PALADIN E1; SRD 5.2.1 s. 54): kaldırılabilir durum varsa aynı kullanımda temizle + kalan havuzla iyileştir.
    const cure = f?.effect.kind === 'healPool' && pool >= f.effect.cureCost && f.effect.cures.some((x) => c.conditions.includes(x));
    const cost = cure && f?.effect.kind === 'healPool' ? f.effect.cureCost : 0;
    return { type: 'use_feature', actorId: me.id, feature: featureKey ?? '', targetId: c.id, amount: Math.min(pool - cost, missing), ...(cure ? { cure: true } : {}) };
  };
  // Kuyruk K54: yaratık + altıgen isteyen imza eylemi (Zihin Gücü: Fırlat): parlama denetimi kendi altıgeniyle,
  // hedefe tıklanınca altıgen seçimine geçer.
  const featureProbe = (me: Combatant, c: Combatant): Command => {
    const cmd = featureCommand(me, c);
    return featureKey && featHex((me.features ?? []).find((x) => x.key === featureKey)) === 'after' && me.pos && cmd.type === 'use_feature' ? { ...cmd, to: me.pos } : cmd;
  };
  const featureGo = (me: Combatant, c: Combatant) => {
    const cmd = featureCommand(me, c);
    if (featureKey && featHex((me.features ?? []).find((x) => x.key === featureKey)) === 'after' && cmd.type === 'use_feature') { setPickHexCmd({ make: (h) => ({ ...cmd, to: h }) }); setMode('pickHex'); return; }
    run(cmd);
  };
  const [aimHex, setAimHex] = useState<Offset | null>(null);
  // Kuyruk K57 (Meteor Swarm): çok noktalı alanın seçilen merkezleri.
  const [aimPts, setAimPts] = useState<Offset[]>([]);
  // Kuyruk S2 (Plant Growth): "altıgen çıkar" kipi ve dışarıda bırakılanlar.
  const [excludeOn, setExcludeOn] = useState(false);
  const [excluded, setExcluded] = useState<Offset[]>([]);
  const aimPoint = (h: Offset) => {
    if (excludeOn) { setExcluded((xs) => (xs.some((x) => sameHex(x, h)) ? xs.filter((x) => !sameHex(x, h)) : [...xs, h])); return; }
    // Kuyruk K65a (serbest şekil): dokun-ekle / dokun-çıkar; ekleme bitişik olmalı, çıkarma alanı bölmemeli (nedeni yazılır).
    const fs = areaFreeShape(state, areaAct, choicePick);
    const me = state.combatants[actorId];
    if (fs && me && areaAct?.kind === 'spell') {
      const has = aimPts.some((p) => sameHex(p, h));
      const why = has ? freeRemoveProblem(state, me, areaAct.spell, fs, aimPts, h) : freeAddProblem(state, me, areaAct.spell, fs, aimPts, h);
      if (why) { toast(why); return; }
      setAimPts(has ? aimPts.filter((p) => !sameHex(p, h)) : [...aimPts, h]);
      setAimHex(h);
      return;
    }
    // Kuyruk K65b (Wind Wall yolu): yol yalnızca son altıgene bitişik uzar, yalnızca sondan kısalır (motorla aynı denetim).
    const wp = areaWallPath(state, areaAct, wallShape);
    if (wp && me && areaAct?.kind === 'spell') {
      const last = aimPts[aimPts.length - 1];
      if (aimPts.some((p) => sameHex(p, h))) {
        if (!last || !sameHex(last, h)) { toast(B.k65.pathTail); return; }
        setAimPts(aimPts.slice(0, -1)); setAimHex(h); return;
      }
      const why = pathAddProblem(state, me, areaAct.spell, aimPts, wp, h, areaPathRules(state, areaAct));
      if (why) { toast(why); return; }
      setAimPts([...aimPts, h]); setAimHex(h); return;
    }
    // Kuyruk K67b (Dancing Lights): dokun-ekle / dokun-çıkar; eklenen ışık menzilde ve seçilmiş bir ışığın 20 ft içinde (motorla aynı ileti).
    if (areaAct?.kind === 'spell' && me && danceMax(state, areaAct.spell) && choicePick !== DANCE_COMBINED) {
      if (aimPts.some((p) => sameHex(p, h))) { setAimPts(aimPts.filter((p) => !sameHex(p, h))); setAimHex(h); return; }
      const why = danceAddProblem(state, me, areaAct.spell, aimPts, h);
      if (why) { toast(why); return; }
      setAimPts([...aimPts, h]); setAimHex(h); return;
    }
    const max = areaPointCount(state, areaAct, choicePick, wallShape);
    if (max > 1) setAimPts((ps) => (ps.some((p) => sameHex(p, h)) ? ps.filter((p) => !sameHex(p, h)) : ps.length < max ? [...ps, h] : ps));
    setAimHex(h);
  };
  // Alan eylemi (Görev R4): alan büyüsü, canavar nefesi/alan saldırısı ya da Dragonborn nefesi.
  const [areaAct, setAreaAct] = useState<AreaAct | null>(null);
  // Kuyruk K73c (sürüm 64+): havada merkezli alanın merkez yüksekliği (ft, 5 ft adım; 0 = yerde).
  const [airFt, setAirFt] = useState(0);
  // Kuyruk MB6: havada inme irtifası (ft; uçabilen binici seçer, uçamayan için seçici yok).
  const [dismountFt, setDismountFt] = useState<number | null>(null);
  useEffect(() => { setAirFt(0); }, [areaAct]);
  const [menuOpen, setMenuOpen] = useState(() => !portrait);
  // SD2: halka menü sayfası ('top' = 6 büyük düğme; 'move' ve 'items' alt menü), "Daha fazla" sayfa no, Büyü/Özel sekmeleri.
  const [menuPage, setMenuPage] = useState<'top' | 'move' | 'items'>('top');
  const [menuMore, setMenuMore] = useState(0);
  const [spellTab, setSpellTab] = useState<number | null>(null);
  const [specialTab, setSpecialTab] = useState<string | null>(null);
  const moveMenu = menuPage === 'move';
  const setMoveMenu = (v: boolean) => { setMenuPage(v ? 'move' : 'top'); setMenuMore(0); };
  const [selected, setSelected] = useState<string | null>(null);
  const [infoHex, setInfoHex] = useState<Offset | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [masaOzetAcik, setMasaOzetAcik] = useState(false);
  // Görev ODA-8d: savaş sisi. `sisArac`: Game Master'ın araç kutusu (null: kapalı); `sisli`: bu cihazda sisli altıgenler.
  const [sisArac, setSisArac] = useState<SisArac | null>(null);
  const [sisli, setSisli] = useState<Set<string> | null>(null);
  // Görev ODA-8e: işaret ve çizim aracı (null: panel kapalı; çevrimiçi odada herkes).
  const [cizimArac, setCizimArac] = useState<CizimArac | null>(null);
  // Görev K13B: Game Master yüzey aracı (savaş ekranı).
  const [surfacePick, setSurfacePick] = useState<SurfacePick>('oil');
  // Görev SRD-KALAN: örnek tuzak aracı (seçim; kaynağı bekleyen ilk dokunuş).
  const [trapPick, setTrapPick] = useState<TrapPick>({ kind: 'collapsing-roof', kademe: 0 });
  const [trapAt, setTrapAt] = useState<Offset | null>(null);
  // Görev S2: Game Master nesne aracı.
  const [objectPick, setObjectPick] = useState<ObjectPick>('inspect');
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [gateAim, setGateAim] = useState(false);
  const [artError, setArtError] = useState<string | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  /** Kuyruk 30 D1: nesne bu izleyicide nasıl görünür (çizim ve ekran okuyucu listesi aynı yerden). */
  const nesneGorunur = (ob: MapObject) => (iz ? nesneGorunumu(state, ob, iz) : objectShown(state, ob, showHidden));
  const [showZones, setShowZones] = useState(false);
  const [stripAll, setStripAll] = useState(false);
  // Kuyruk K58 G4: tehlike katmanı (yerel ayar).
  const [hazardOn, setHazardOn] = useState(() => { try { return localStorage.getItem('rpg-battle-tehlike') === '1'; } catch { return false; } });
  // Kuyruk S2: Game Master anahtarı "Gizli alanlar" (oyuncu ekranı yalnız partinin bildiği alanları çizer; kayıt dışı).
  const [showHiddenZones, setShowHiddenZones] = useState(false);
  const [confirmWake, setConfirmWake] = useState(false);
  // Görev TESLIM: onay bekleyen teslim (düşman kimlikleri).
  const [teslimIds, setTeslimIds] = useState<string[] | null>(null);
  const [jumpAim, setJumpAim] = useState<Offset | null>(null);
  // Kuyruk K58 G8: paket `buyuDegisimi.cikisCagri`: büyünün çıkış noktası (null = kendisi).
  const [originId, setOriginId] = useState<string | null>(null);
  // Kuyruk K58 G1: fırsat saldırısı riski olan yürüyüş önce önizlenir (dokun-önizle, dokun-onayla).
  const [moveAim, setMoveAim] = useState<{ to: Offset; pv: MovePreview } | null>(null);
  // Görev DOKUNMA: Hareket ▸ Yürü seçildi: kendi gövdesinin altıgenine dokunmak da yürütür (yoksa menüyü açar).
  const [walkAim, setWalkAim] = useState(false);
  // Görev DOKUNMA: boş altıgene atılan büyünün (Fire Bolt) nişanı: ilk dokunuş nişan, aynı altıgene ikincisi onay.
  const [fireAim, setFireAim] = useState<Offset | null>(null);
  const seenEvents = useRef(session.events.length);
  // Hasar efekti sprite'ları önceden yüklenir; yüklenemeyen efekt emoji/CSS animasyonuna düşer.
  const [spritesOk, setSpritesOk] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    for (const sp of EFFECT_SPRITES) {
      const img = new Image();
      img.onload = () => setSpritesOk((s) => new Set(s).add(sp.id));
      img.onerror = () => console.warn(`Efekt sprite'ı yüklenemedi: ${BASE}${sp.file}`);
      img.src = `${BASE}${sp.file}`;
    }
  }, []);
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const timings = diceTimings(diceAnim, reduceMotion);
  const seenDamage = useRef(session.events.length);
  const [toasts, setToasts] = useState<Array<{ id: number; text: string; error?: boolean; discovery?: boolean }>>([]);
  // Görev OYUNCU-HEDEF-DOST: karşı taraf hedefi (dosta saldırı, düşmana yardım) ilk dokunuşta onay ister; ikinci dokunuş uygular.
  const [crossArmed, setCrossArmed] = useState<string | null>(null);
  const confirmCross = (key: string, kind: 'ally' | 'foe', go: () => void): void => {
    if (crossArmed === key) { setCrossArmed(null); go(); return; }
    setCrossArmed(key);
    const item = { id: Math.random(), text: t().battle.crossConfirm[kind] };
    setToasts((x) => [...x, item].slice(-3));
    window.setTimeout(() => setToasts((x) => x.filter((y) => y !== item)), TOAST_MS);
  };
  const pressTimer = useRef<number | null>(null);
  // Eylem düğmesi açıklaması: farede üzerine gelince, dokunmatikte uzun basınca (basış tıklama sayılmaz).
  const [tip, setTip] = useState<string | null>(null);
  const tipTimer = useRef<number | null>(null);
  const tipPress = useRef(false);
  const longPressed = useRef(false);
  const seenLines = useRef(session.lines.length);

  // Görev BINEK-GORSEL: çağrılan bineğin görseli de yalnız çizilen durumda.
  const state = gorunumluDurum(binekliDurum(gorunenDurum(session.state)));
  // Görev D: dikey çekmece. Karar bekleyen balon/soru (DOM'dan) açar, hedeflemede kapanır; elle seçim aynı bağlamda geçerli.
  const [ptTop, setPtTop] = useState<HTMLDivElement | null>(null);
  const [ptBar, setPtBar] = useState<HTMLDivElement | null>(null);
  const [ptBody, setPtBody] = useState<HTMLDivElement | null>(null);
  const [ptPeek, setPtPeek] = useState<HTMLDivElement | null>(null);
  const [sheetDecision, setSheetDecision] = useState(false);
  const [sheetCta, setSheetCta] = useState<{ label: string; disabled: boolean } | null>(null);
  const [sheetManual, setSheetManual] = useState<{ key: string; open: boolean } | null>(null);
  const sheetKey = `${mode}|${targetId ?? ''}|${sheetDecision}|${menuOpen}|${state.order[state.turnIndex] ?? ''}|${state.round}`;
  /** Görev DOKUNMA: savaş bitince alt çekmece ve zar tepsisi kalkar; sonuç tablosu bütün alanı alır. */
  const bitti = state.status === 'finished';
  const sheetOpen = portrait && !bitti && sheetOpenFor({ idle: mode === 'idle', menuOpen, decision: sheetDecision, manual: sheetManual?.key === sheetKey ? sheetManual.open : null });
  const sheetH = sheetOpenHeight(stage.vh);
  // Görev H1: kamera (yalnızca geniş haritada; kayda girmez). Görev D: dikeyde her haritada, ölçek çekmeceden bağımsız.
  // Görev ODA-8d: sis yalnız çevrimiçi odada (oyuncu cihazı ya da çevrimiçi host). Oyuncuda ve Game Master'ın "Oyuncu
  // gözüyle" önizlemesinde gövdesi bütünüyle sisteki parti dışı yaratık (düşman, sivil) çizilmez; kendi tarafın her zaman.
  const sisAcik = !!props.watch || (odaHost && !!odaId);
  const sisGizler = !!sisli && sisli.size > 0 && (!!props.watch || !!sisArac?.onizle);
  const sisteGizli = (c: Combatant): boolean =>
    sisGizler && !!c.pos && !(c.side === 'party' && !c.civilian) && bodyOf(state, c).every((h) => sisli!.has(hexKey(h)));
  // BOYUT-GERCEK-2: uzayan kılığın (Korku Kılığı) başı haritanın üst kenarından taşıyorsa kamera o kadar yukarı çıkabilir.
  const tepeler = Object.fromEntries(Object.values(state.combatants).flatMap((c) => { const u = c.pos && !sisteGizli(c) ? uzunOf(c) : null; return u ? [[c.id, uzunTepe(tokenCenter(state, c).y, TOKEN_R * tokenScaleAt(c, state), u)]] : []; }));
  const cam = useMapCamera(state, box, portrait ? portraitScaleScreen(box.h, sheetOpen, sheetH, RATIO) : undefined, tepeler);
  const visibleSet = useMemo(() => new Set(cam.visibleHexes.map(hexKey)), [cam.visibleHexes]);
  // Savaş sonu (Görev U): bu ekranda savaş bitince bir kez görsel efekt ve ezgi (kayıttan yüklenen bitmiş savaşta değil).
  const [endFx, setEndFx] = useState<'victory' | 'defeat' | null>(null);
  // Görev U3: canlı bitişte sonuç ekranından önce başlık videosu (müzik söndükten sonra açılır; bitince ya da dokununca kapanır).
  const [endVideo, setEndVideo] = useState<{ plan: EndVideoPlan; shown: boolean } | null>(null);
  // Görev KESIM-VE-EKLEME D: boss giriş kartı, ekran açılırken bir kez (yeni savaşta; savaşa, kayda ve replay'e girmez).
  const [bossIntro, setBossIntro] = useState(() => bossIntroPlan(state, { enabled: storedBossIntro(), reducedMotion: reduceMotion }));
  const lastStatus = useRef(state.status);
  // Görev U2: ezgi bu ekran açılışı için bir kez (savaş kimliği her savaşta aynı olabilir); ekran kapanınca ezgi kısılır.
  const endKey = useRef(`${state.id}:${Date.now()}:${Math.random()}`);
  useEffect(() => {
    const outcome = liveFinish(lastStatus.current, state);
    if (outcome) {
      // GECE-KATALOG-KALAN (yalnız görünüm): görsel varyant kuralındaki boss yenildiyse (Hex → Hex'in Paladin Zırhı hasarlı).
      if (!egitim) markBossesDefeated(bossDefeatsIn(state));
      // AKIN-20: görev başarısız ama parti ayakta: bozgun sahnesi oynamaz.
      const kaldi = gorevKaldi(state);
      if (!kaldi) setEndFx(outcome);
      const plan = endVideoPlan(outcome, getLang(), { enabled: storedEndVideo() && !kaldi, reducedMotion: reduceMotion });
      playEndJingle(endKey.current, outcome, plan?.jingleMs);
      if (plan) {
        setEndVideo({ plan, shown: false });
        const timer = window.setTimeout(() => setEndVideo((v) => (v ? { ...v, shown: true } : v)), plan.startMs);
        endVideoTimer.current = timer;
      }
    }
    lastStatus.current = state.status;
  }, [state.status, state.winner]);
  const endVideoTimer = useRef<number | null>(null);
  useEffect(() => () => { leaveBattleEnd(); if (endVideoTimer.current !== null) window.clearTimeout(endVideoTimer.current); }, []);
  // Günlük kutusu geçerli dilde: olaylardan yeniden yazılır (dil değişince eski satırlar da çevrilir).
  const lang = useLang();
  // Kuyruk K58 G3: açılabilir satırlar, tür renkleri, isteğe bağlı tur özeti (ayar yerelde).
  const [logSummary, setLogSummary] = useState(() => { try { return localStorage.getItem('rpg-battle-tur-ozeti') === '1'; } catch { return false; } });
  const [logOpenRows, setLogOpenRows] = useState<Set<string>>(() => new Set());
  // Görev HAVA-H3: şimşek parlaması motorun şimşek olaylarından (sayaç; görsel zamanlayıcı yok).
  const strikes = useMemo(() => session.events.reduce((n, e) => n + (e.type === 'map_note' && e.text === SIMSEK_NOTU ? 1 : 0), 0), [session.events]);
  const logLines = useMemo(() => (logOpen ? logEntries(session.events, state, { summary: logSummary }) : []), [logOpen, session.events, state, lang, logSummary]);
  const mapDef = haritaOf(state.map);
  const variant = mapDef?.variants.find((v) => v.id === state.map?.variantId);
  const seyirci = variant?.seyirci ?? mapDef?.seyirci;
  // Görev KALE-GECE-KAPISI: kapı kademesinin görseli (kuralda `gorseller`; yoksa varyantın görseli).
  const gateArt = gateImage(state);
  // Görev HAVA-H3: 125+ savaşta haritanın hava efektleri çizilmez (hava Game Master'ın seçimi); 124 ve altında eski yerlerinde.
  const mapEffects = useMemo(() => (!variant || !state.map ? [] : havaOn(state) ? variant.effects ?? [] : withOldWeatherEffects(state.map.id, variant.id, variant.effects ?? [])),
    [variant, state.map?.id, state.kuralSurumu]);
  const canvasFx = useMemo(() => canvasEffects(mapEffects), [mapEffects]);
  const lavaFx = useMemo(() => lavaEffectOf(mapEffects), [mapEffects]);
  // Görev HAVA-H3-EK: hava görseli tavan altındaki altıgenlerde çizilmez (mekanikle aynı kural).
  const wMask = useMemo(() => weatherMask(state), [state.map?.id, state.map?.variantId, state.map?.weather, state.map?.weatherIndoor, state.kuralSurumu]);
  const [fxOn, setFxOn] = useEffectsSetting();
  // Kuyruk 15 K15C: yüzey sprite animasyonu (ayar + hareketi azalt; sekme gizliyken durur) ve tek seferlik patlamalar.
  const [spriteAnim, setSpriteAnim] = useSpriteAnimSetting();
  // Kuyruk 35: yerleşim görünümü (yalnızca görselin rengi; altıgen ızgarası ve jetonlar etkilenmez).
  const [mapTint, setMapTintState] = useState<boolean>(storedMapTint);
  const toggleMapTint = () => { saveMapTint(!mapTint); setMapTintState(!mapTint); };
  const [tabHidden, setTabHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  // Görev YOLDAS-SAVAS: oyuncu cihazında "Yapay zekâ oynasın" (çağrı, yoldaş): komutlar host'a tek tek gider.
  const [uzakYz, setUzakYz] = useState<UzakTur | null>(null);
  // Görev GORUNUM-SIRASI: çizilen durum. Zarlar dönerken jeton, can, durum, zemin ve nesne eski hâlinde durur; tıklama, hedef seçimi,
  // komutlar ve menüler hep `state`. Sekme gizliyken, savaş bitince ve oyuncudan zar ya da tepki istenirken beklemez. Oyuncunun dokunmadan
  // gelen turlar (yapay zekâ, odadaki başkaları) sıraya girer, dokunuş sırayı boşaltır; bütün sayı, işaret, efekt ve zarlar `zaman`ı kullanır.
  const donusenler = useDonusumKayitlari();
  const { durum: cizilenHam, zaman, ilkSonuca, oneCek } = useGorunumSirasi({ state: session.state, events: session.events, ...(session.gecmisSonu !== undefined ? { gecmisSonu: session.gecmisSonu } : {}), donusen: donusenler,
    zar: timings,
    // Odada tur komut komut gelir: bu cihazın yapay zekâya bıraktığı ya da başka cihazın çağrısı ve yoldaşı.
    otomatik: (once) => { const c = once.combatants[once.order[once.turnIndex] ?? '']; return !!uzakYz || (!!c && !!(c.summon ?? c.yoldas) && (odaHost ? !!odaId && !!odaMod.current?.uzakSahipMi(odaId, once, c.id) : !!iz && !kendiSavascilari(once, iz).some((x) => x.id === c.id))); },
    hemen: tabHidden || bitti || !!(dice.pending ?? dice.reaction ?? uzakFlow.pending ?? uzakFlow.reaction) });
  const gosterilen = cizilenHam === session.state ? state : gorunumluDurum(binekliDurum(gorunenDurum(cizilenHam)));
  // Durum/zemin hasarı, eylem sonucu (✔ isabet / ✖ ıska, kurtarma…), ortaya çıkma tozu ve patlama: yalnızca canlı gelen yeni olaylar.
  const [floats, floatEkle] = useAnlik<DamageHit>(OUTCOME_MS + 100, oneCek);
  const [outcomes, outcomeEkle] = useAnlik<OutcomeMark>(OUTCOME_MS + 100, oneCek);
  const [puffs, puffEkle] = useAnlik<{ at: Offset; kind: 'leaves' | 'dust' }>(900, oneCek);
  const [bursts, burstEkle] = useAnlik<{ at: Offset }>((burstSprite()?.ms ?? 0) + 50, oneCek);
  const seenBursts = useRef(-1);
  const prevObjects = useRef(new Map<string, { kind: string; at: Offset }>());
  const [fxDensity, cycleFxDensity] = useEffectsDensity();
  // Görev V2: birden çok durumlu jetonda döngü efekti ROTATE_MS'de bir sıradakine geçer; yalnızca gerekince sayar.
  const rotating = fxOn && !reduceMotion && Object.values(gosterilen.combatants).some((c) => c.pos && loopEffectsFor(c).length > 1);
  const [fxNow, setFxNow] = useState(0);
  // Görev E1: oynayan tek seferlik efektler (hedef jetonların durum döngüsü durur; ekran bütçesi paylaşılır).
  const [fxShotInfo, setFxShotInfo] = useState<{ targets: Set<string>; count: number; loopBudget: number }>(() => ({ targets: new Set(), count: 0, loopBudget: MAX_ANIMATED }));
  const fxGeo = useMemo(() => ({ hexCenter, tokenCenter: (c: Combatant) => tokenCenter(state, c), hexW: HEX_W, hexH: HEX_H }), [state]);
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => setFxNow((n) => n + ROTATE_MS), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [rotating]);
  const actorId = state.order[state.turnIndex] ?? '';
  const actorReal = state.combatants[actorId];
  // Görev B93: Divine Intervention kipinde büyü menüsü yalnız hazırlanmamış listeli büyüler (sanal büyücü; komutlar slotsuz).
  const actor = diMode && actorReal ? anyListActor(state, actorReal) ?? actorReal : actorReal;
  /** Görev BINEK-DENIZ-HAVA: hareketi yapan: kontrollü bineğin binicisinde binek, değilse sıradaki yaratık. */
  const mv = state.combatants[moverFor(state, actorId)];
  // Görev F: saldırı balonunda seçilen Cunning Strike seçenekleri (tur değişince sıfırlanır) ve Horde Breaker silahı.
  const [cunningPicks, setCunningPicks] = useState<CunningOption[]>([]);
  useEffect(() => { setCunningPicks([]); setBrutalPicks([]); setTacticalPick(''); }, [actorId, state.round]);
  // Kuyruk 19: Push ustalığı isteğe bağlı (anahtar `pushChoice`): seçim saldırı seçeneğine yazılır.
  const [pushPick, setPushPick] = useState<'auto' | 'push' | 'push5' | 'skip'>('auto');
  // Kuyruk 19: Brutal Strike seçimi (oyuncu): yok ya da etki(ler).
  const [brutalPicks, setBrutalPicks] = useState<BrutalBlow[]>([]);
  // Görev B95-B: Tactical Master (Fighter 9, SRD 5.2.1 s. 48): ustalıklı silahta bu saldırı için Push/Sap/Slow.
  const [tacticalPick, setTacticalPick] = useState<'' | 'push' | 'sap' | 'slow'>('');
  // Kuyruk 19: seçimli tek hedefli büyü (Blindness/Deafness, Sorcerous Burst): seçim komuta.
  // Görev SAKATLIK-S3-B: `sakatlik:<id>` seçimi yalnız hedefte o sakatlık varsa eklenir (eşleme veride; motor doğrular).
  const injuryChoiceOk = (cmd: Command): boolean => cmd.type === 'cast_spell' && !!choicePick?.startsWith('sakatlik:') && !!cmd.targetId
    && !!state.combatants[cmd.targetId]?.sakatliklar?.some((r) => `sakatlik:${r.id}` === choicePick);
  const withChoice = (cmd: Command): Command => (cmd.type === 'cast_spell' && choicePick && spell && cmd.spellName === spell.name
    && ((spell.mechanics.conditionChoices ?? spell.mechanics.damageChoices ?? spell.mechanics.restoreChoices ?? spell.mechanics.abilityChoices ?? []).includes(choicePick) || injuryChoiceOk(cmd)) ? { ...cmd, choice: choicePick } : cmd);
  const withCunning = (cmd: Command): Command => {
    let out = cmd.type === 'attack' && cunningPicks.length > 0 ? { ...cmd, cunning: cunningPicks } : cmd;
    // Görev TE99 (99+): 5 ft itme seçeneği (SRD "up to 10 feet").
    if (out.type === 'attack' && pushPick !== 'auto' && out.option.mastery === 'push') out = { ...out, option: { ...out.option, pushChoice: pushPick === 'push5' ? 'push' : pushPick, ...(pushPick === 'push5' ? { pushFeet: 5 as const } : {}) } };
    if (out.type === 'attack' && tacticalPick && out.option.mastery && actor?.traits?.includes('tactical-master')) out = { ...out, mastery: tacticalPick };
    if (out.type === 'attack' && brutalPicks.length && actor && brutalReady(state, actor, out.option)) out = { ...out, brutal: brutalPicks[0], ...(brutalPicks[1] ? { brutal2: brutalPicks[1] } : {}) };
    // Kuyruk 19: Grappler'ın Punch and Grab'i Unarmed Strike'ta kendiliğinden (motor turda bir kez uygular).
    if (out.type === 'attack' && out.option.weaponId === 'unarmed-strike' && actor?.traits?.includes('grappler')) out = { ...out, grab: true };
    return out;
  };
  const hordeOption = (targetId: string): AttackOption | null => (actor
    ? [...actor.weaponOptions].filter((o) => !o.spell)
      .find((option) => execute(state, { type: 'horde_breaker', actorId, targetId, option }, contextFor(state, actorId), () => 0.5).ok) ?? null
    : null);
  const setup = state.status === 'setup';
  const active = state.status === 'active';
  // Görev MALEK-CAGIRMA: boss profillerinin yaklaşan çağırma dalgaları (geri sayım, belirme yerleri).
  const sayaclar = useMemo(() => cagriSayaclari(state), [state]);
  // Y2 G2: "Düşmanı oynat" düşman turlarını tek tek oynatır, aralarında bir çerçeve bırakır (yapay zekâ kararları arayüzü
  // uzun süre bloklamasın). Zar ya da tepki beklerken durur; zar istemi iptal edilince zincir de biter.
  const [enemyRun, setEnemyRun] = useState(0);
  // Görev YZ-HIZ: savaş başına bir kez, ilk düşman turuna kadar boş anlarda ısıtma (kararları değiştirmez); izleyen cihaz karar vermez.
  const oynadi = useRef(false);
  const oynuyor = enemyRun > 0;
  if (oynuyor) oynadi.current = true;
  // Görev YZ-ARKA-PLAN: kararlar arka plan işçisinde hesaplanır, ekran donmaz (işçi yoksa eskisi gibi burada). İzleyen cihazda kurulmaz.
  const yz = useRef<YzKararci | null>(null);
  useEffect(() => {
    if (!active || watch) return undefined;
    const k = yz.current = yzKararci();
    return () => { k.kapat(); yz.current = null; };
  }, [active, !watch]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => (active && !oynuyor && !watch && !oynadi.current ? yz.current?.isit(state) : undefined), [active, oynuyor, !watch]);
  // Sıra düşmana geçince ilk kararı önceden hesaplanır (önceki turun zar animasyonu sürerken, "Düşmanı oynat"a basılmadan).
  const dusmanSirasi = active && !watch && actor?.side === 'enemies' ? `${state.round}:${state.turnIndex}:${actor.id}` : null;
  // Düşman daha bir şey yapmadan durum değişirse (ör. Game Master başka bir düşmanı oyundan çıkardı) önceki karar geçersizdir: yeniden.
  const basladi = !!actor && (actor.movementUsed > 0 || actor.economy.action || actor.economy.bonus);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (dusmanSirasi) yz.current?.onKarar({ state, dusman: true }); }, [dusmanSirasi, basladi ? null : state]);
  /** Yapay zekâ turu: kararlar arka planda, zarlar her zamanki defterden; bu arada oturum değişirse tur bırakılır. */
  const oturumRef = useRef(session);
  oturumRef.current = session;
  const yzOyna = (tur: (rng: Rng) => TurAkisi, birak?: () => void) =>
    dice.playTur(tur, { karar: (i) => yz.current?.karar(i) ?? kararVer(i), gecerli: () => oturumRef.current === session, ...(birak ? { birak } : {}) });
  // Görev ODA-4: çevrimiçi odada bağlantısı kopan oyuncunun sırası. Game Master karar verir (bekle / yapay zekâ oynasın /
  // GM oynasın / turu atla); "yapay zekâ" kararında tur `autoplayPartyTurn` ile oynanır (oyuncu dönünce sıradaki turdan
  // itibaren kontrol ona geçer: host kararı sıra geçince kaldırır).
  const [, setKararSurum] = useState(0);
  useEffect(() => (odaHost ? kopru.current?.abone(() => setKararSurum((n) => n + 1)) : undefined), [odaHost]);
  const kopuk = odaHost && active && actor && actor.side === 'party' && !actor.civilian ? kopru.current?.sahip(actor.ownerId) ?? null : null;
  const yzSirasi = !!kopuk && kopru.current?.yz(actor?.ownerId) === true;
  const yzDenenen = useRef<BattleState | null>(null);
  useEffect(() => {
    if (!yzSirasi || dice.pending || dice.reaction || dice.dusunuyor || aktifUzak.current || yzDenenen.current === session.state) return;
    yzDenenen.current = session.state;
    const timer = window.setTimeout(() => yzOyna((rng) => partiTuru(session, rng), () => { yzDenenen.current = null; }), 0);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yzSirasi, session, dice.pending, dice.reaction, dice.dusunuyor]);
  useEffect(() => {
    if (!uzakYz) return;
    const { tur, cmd } = uzakTurAdimi(uzakYz, session);
    if (cmd) dispatch(session, cmd, Math.random);
    if (tur !== uzakYz) setUzakYz(tur);
  }, [uzakYz, session]);
  const KC = t().odaCevrimici;
  const kararBar = kopuk && !kopuk.bagli && kopuk.karar !== 'gm' && actor ? (
    <div className="oda-izle-bar oda-karar kopuk" role="status" data-testid="oda-karar">
      <span>{kopuk.karar === 'yz' ? KC.aiPlaying(kopuk.ad) : kopuk.karar === 'bekle' ? KC.waiting(kopuk.ad) : KC.decideTitle(kopuk.ad, actor.name)}</span>
      {kopuk.karar !== 'yz' && (
        <span className="oda-karar-btns">
          {kopuk.karar !== 'bekle' && <button type="button" onClick={() => kopru.current?.karar(kopuk.istemciId, 'bekle')}>{KC.decide.bekle}</button>}
          <button type="button" data-testid="oda-karar-yz" onClick={() => kopru.current?.karar(kopuk.istemciId, 'yz')}>{KC.decide.yz}</button>
          <button type="button" onClick={() => kopru.current?.karar(kopuk.istemciId, 'gm')}>{KC.decide.gm}</button>
          <button type="button" onClick={() => dice.play((rng) => dispatch(session, { type: 'end_turn', actorId: actor.id }, rng))}>{KC.decide.atla}</button>
        </span>
      )}
    </div>
  ) : null;
  useEffect(() => {
    if (!enemyRun || dice.pending || dice.reaction || dice.dusunuyor) return;
    if (!active || actor?.side !== 'enemies') { setEnemyRun(0); return; }
    const timer = window.setTimeout(() => yzOyna(function* (rng) {
      const next = yield* dusmanTurlari(session, rng, 1);
      // Tur ilerlemediyse (hata) zincir durur.
      if (next.state === session.state) setEnemyRun(0);
      return next;
    }), 0);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enemyRun, session, dice.pending, dice.reaction, dice.dusunuyor]);

  // Görev ILK-SAVAS: eğitimde düşman sırası düğmesiz, kısa bir beklemeyle oynar (iki düşman arasında da).
  useEffect(() => {
    if (!egitim || enemyRun || !active || actor?.side !== 'enemies' || dice.pending || dice.reaction) return;
    const timer = window.setTimeout(() => setEnemyRun((n) => n + 1), EGITIM_BEKLEME_MS);
    return () => window.clearTimeout(timer);
  }, [egitim, enemyRun, active, actor?.side, actorId, session, dice.pending, dice.reaction]);

  // Görev AKIN: düşman turu düğmesiz başlar (giriş sahnesi bitince). Zincir hata ya da zar iptaliyle durursa düğme kalır.
  // Görev DOKUNMA: tek cihazla oynanan savaşta Game Master'ın anahtarı aynı yolu kullanır (çevrimiçi odada ve eğitimde yok).
  const [otoDusman, setOtoDusman] = useState(storedOtoDusman);
  const otoSunulur = gmAraclari && !egitim && odaBelli && !odaHost;
  const otoOyna = !!props.solo || (otoSunulur && otoDusman);
  useEffect(() => {
    if (otoOyna && active && actor?.side === 'enemies' && !bossIntro) setEnemyRun((n) => n + 1);
  }, [otoOyna, active, actorId, state.round, actor?.side, !!bossIntro]);

  // Yeni günlük satırları ve hatalar kısa süre toast olarak görünür.
  useEffect(() => {
    const fresh = session.lines.slice(seenLines.current).slice(-2);
    seenLines.current = session.lines.length;
    const items = fresh.map((text) => ({ id: Math.random(), text }));
    if (session.error) items.push({ id: Math.random(), text: reasonText(session.error, getLang()), error: true } as { id: number; text: string; error?: boolean });
    if (items.length === 0) return;
    setToasts((t) => [...t, ...items].slice(-3));
    const timer = window.setTimeout(() => setToasts((t) => t.filter((x) => !items.includes(x))), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [session]);

  const sayacSatiri = (x: (typeof sayaclar)[number]) => (
    <span key={`${x.ownerId}${x.birim}`} className={`goal${x.kalan <= 1 ? ' cagri-yakin' : ''}`} data-testid="cagri-sayac">⚙ {B.boss.calls(cagriAdi(x.birim), x.kalan)}</span>
  );
  // Görev MALEK-CAGIRMA: tur başında yaklaşan çağırma dalgasının kısa uyarısı (bu tur ya da bir tur kala; tur başına bir kez).
  useEffect(() => {
    const items = sayaclar.filter((x) => x.kalan <= 1).map((x) => ({ id: Math.random(), text: B.boss.callsSoon(cagriAdi(x.birim), x.kalan) }));
    if (!items.length) return;
    setToasts((x) => [...x.filter((y) => !items.some((i) => i.text === y.text)), ...items].slice(-3));
    window.setTimeout(() => setToasts((x) => x.filter((y) => !items.includes(y as never))), TOAST_MS * 2);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.round, active]);

  // Kuyruk K58 G1b: keşif anı. Gerçekleşen yüzey tepkimesi deftere yazılır; ilk kez görülen belirgin bildirimle bir kez.
  const seenDisc = useRef(session.events.length);
  useEffect(() => {
    const fresh = session.events.slice(seenDisc.current);
    seenDisc.current = session.events.length;
    const rows = fresh.flatMap((e) => (e.type === 'surface_reacted' && e.row ? [e.row] : []));
    if (!rows.length || egitim) return;
    const r = recordDiscovery(disc, rows);
    setDisc(r.store); saveDiscovery(r.store);
    if (!r.fresh.length) return;
    const items = r.fresh.map((id) => ({ id: Math.random(), text: t().battle.discovery.found(t().battle.discovery.name[id] ?? id), discovery: true }));
    setToasts((x) => [...x, ...items].slice(-3));
    window.setTimeout(() => setToasts((x) => x.filter((y) => !items.includes(y as never))), TOAST_MS * 2);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.events.length]);

  // Ortaya çıkma (bulundu, saldırdı, büyü yaptı): kısa toz/yaprak efekti; "hareketi azalt"ta yok. Buradaki dört efektin her
  // öğesi kendi süresinde kalkar (yeni olay zamanlayıcıyı iptal etmez; iptal edilince öğe ekranda kalıyordu).
  useEffect(() => {
    const fresh = session.events.slice(seenEvents.current);
    seenEvents.current = session.events.length;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ids = fresh.flatMap((e) => (e.type === 'revealed' ? [e.actorId] : e.type === 'searched' ? e.found : []));
    puffEkle(ids.flatMap((id) => {
      const pos = session.state.combatants[id]?.pos;
      return pos ? [{ at: pos, kind: revealPuff(session.state, pos), delay: ilkSonuca() }] : [];
    }));
  }, [session]);

  // Kuyruk 15 K15C: yüzey tepkimesi ve barut fıçısı patlaması → tek seferlik patlama sprite'ı (yalnızca görsel).
  useEffect(() => {
    const known = prevObjects.current;
    const fresh = seenBursts.current < 0 ? [] : session.events.slice(seenBursts.current);
    seenBursts.current = session.events.length;
    const sp = burstSprite();
    const hexes = sp && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? fresh.flatMap((e) => (
      e.type === 'surface_reacted' && e.reaction !== 'douse' ? e.hexes
        : e.type === 'object_destroyed' && known.get(e.objectId)?.kind === 'powderKeg' ? [known.get(e.objectId)!.at] : [])) : [];
    prevObjects.current = new Map((session.state.map?.objects ?? []).map((o) => [o.id, { kind: o.kind, at: o.at }]));
    if (!sp || hexes.length === 0) return;
    burstEkle(hexes.map((at) => ({ at, delay: ilkSonuca() })));
  }, [session]);

  const titresim = useRef<{ t: number; vib: Titresim } | null>(null);
  useEffect(() => { const b = titresim.current; if (b && oneCek) { titresim.current = null; window.clearTimeout(b.t); titret(b.vib); } }, [oneCek]);
  // Tur başı/sonu hasarı (yanma, zehir, soğuk, asit…): jetonun üstünde kısa animasyon ve -N. Birden çok
  // jetonda aynı anda olursa sırayla (FLOAT_STAGGER_MS); hareket azaltmada yalnızca sayı ve simge.
  useEffect(() => {
    const fresh = session.events.slice(seenDamage.current);
    seenDamage.current = session.events.length;
    // Zar tepsisiyle çakışmasın: önce zarlar döner, sonuç ve hasar işaretleri ardından gelir.
    const lead = ilkSonuca(), { aralik } = zaman;
    // Görev SAVAS-SONU: telefonda kısa titreşim, zarın sonucuyla birlikte.
    const vib = titresimOf(fresh, session.state);
    if (vib) { const t = window.setTimeout(() => { if (titresim.current?.t === t) titresim.current = null; titret(vib); }, lead); titresim.current = { t, vib }; }
    floatEkle(damageHits(fresh).map((h, i) => ({ ...h, delay: lead + i * aralik })));
    outcomeEkle(outcomeMarks(fresh).map((m, i) => ({ ...m, delay: lead + i * aralik })));
  }, [session]);

  // Ses (Görev S, T): savaş ekranına girince (kayıttan yükleme dahil) ortam sesi ve yavaşça açılan savaş müziği;
  // çıkınca menü müziği döner.
  useSceneRequest('battle', battleSoundScene(session.state));

  // Bekleyen sonuçlar hemen gösterilince (dokunuş, tuş, sınır) onların zarları da kalkar.
  useEffect(() => { if (oneCek) setDiceQueue([]); }, [oneCek]);
  useEffect(() => {
    const rolls = liveDiceRolls(session.events, seenDice.current);
    seenDice.current = session.events.length;
    // Zar animasyonu kapalıyken yalnızca atış ve durma sesi.
    if (!timings && rolls.length > 0) {
      for (const r of rolls) emitDiceSound({ type: 'throw', sides: r.sides, count: r.values.length });
      const last = rolls[rolls.length - 1];
      const timer = window.setTimeout(() => {
        for (const r of rolls) {
          const kept = keptIndex(r);
          const v = r.values[kept] ?? 0;
          emitDiceSound({ type: 'settle', sides: r.sides, crit: r.sides === 20 && v === 20, fumble: r.sides === 20 && v === 1 });
        }
      }, last ? 350 : 0);
      return () => window.clearTimeout(timer);
    }
    if (!timings || rolls.length === 0) return;
    // SD8 eki: oyuncunun zarı karakter kaydındaki seçimden (kayıt yoksa profil yedeği); yalnız görünüm.
    const chars = loadCharacters(), dstore = loadDiceStore();
    const charChoice = (ownerId: string) => { const ch = chars.find((x) => x.id === asilKimlik(ownerId)); return ch ? resolveDice(ch, dstore) : undefined; };
    // GORUNUM-SIRASI-2: sırada bekleyen turlarda zar grubu kısalır (seçilemeyecek kadar kısalan hiç gösterilmez), sonuç yine zarın ardından.
    const { grup, bas } = zaman, k = (grup ?? 0) / (timings.spin + timings.show);
    if (grup !== null && grup < 100) return;
    const zamanli = (i: number) => ({ ...(grup === null ? {} : { sure: { spin: timings.spin * k, show: timings.show * k } }), ...(i ? {} : { bas }) });
    setDiceQueue((q) => [...q, ...rolls.map((roll, i) => ({ ...zamanli(i), id: Math.random(), roll, title: diceTitle(roll, session.state), themeId: themeForRoll(roll.by, { state: session.state, store: dstore, regionOf: mapRegionOf, charChoice }) }))]);
  }, [session]);

  // SD9: açılma kancası: savaş olaylarını DİNLER (yenilen düşman, bölge haritası, kullanılan eşya/büyü) ve oyuncu profiline yazar
  // (idempotent; komut/reducer/olay biçimi değişmez, kayda ve replay'e girmez).
  useEffect(() => { if (!egitim) recordUnlocks(unlocksFromBattle(session.state, session.events, mapRegionOf)); }, [session.events.length, session.state.status]);

  // Sıra değişince menü yeniden açılır, kip sıfırlanır.
  // Görev B1 (kuyruk 14): Esc her seçim kipinden çıkar (hiçbir kipte kilitlenme yok).
  useEffect(() => {
    if (mode === 'idle' && !jumpAim && !walkAim) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); reset(); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  useEffect(() => { setMenuOpen(!portraitRef.current); setMode('idle'); setSpell(null); setSlotPick(null); setTargetId(null); setAimHex(null); setAimPts([]); setTip(null); setWalkAim(false); setFireAim(null); }, [actorId, state.round]);

  // Kuyruk 31: Serüven savaşı bittikten sonra keşfe devam (seçili parti üyesi serbest yürür; çıkış altıgenine varınca dönüş).
  const [exploring, setExploring] = useState(false);
  const [explorer, setExplorer] = useState<string | null>(null);
  // Düşmansız Serüven koridorunda (yeraltı nehri) keşif kendiliğinden açık.
  const exploreOn = (exploring && state.status === 'finished' && !!state.explore) || (state.status === 'active' && exploreReady(state));
  const explorerId = exploreOn ? (explorer && state.combatants[explorer]?.hp ? explorer : Object.values(state.combatants).find((c) => homeSide(c) === 'party' && !c.civilian && c.hp > 0 && c.pos)?.id ?? null) : null;
  useEffect(() => setMoveAim(null), [state.round, actorId]);
  /** Görev DOKUNMA: "☁ Hava" yalnız görünen, uçabilen ya da havada olan biri varken. */
  const havaVar = cellsOn(state) && active && Object.values(state.combatants).some((c) => c.pos && c.hp > 0 && !c.summon?.gone && (isAirborne(c) || (c.altitudeFt ?? 0) > 0)
    && !sisteGizli(c) && (iz ? jetonGorunumu(c, iz) : tokenView(state, c, showHidden)) !== 'invisible');
  const airOn = airView && havaVar;
  /** Görev ILK-SAVAS: eğitimde düşman sırası yalnız izlenir (menü, yürüyüş ve dokunma kapalı). */
  const egitimIzle = !!egitim && active && actor?.side !== 'party';
  const movable = useMemo(() => (egitimIzle ? new Map<string, number>() : exploreOn && explorerId ? movableHexes(exploreView(state, explorerId), explorerId)
    // Kuyruk K71c: Hava görünümünde uçabilen yaratık seçili düzeye birleşik uçuşla (yoksa vurgu yok).
    : active && mode === 'idle' && airOn ? new Map((state.combatants[actorId] ? airReach(state, state.combatants[moverFor(state, actorId)] as Combatant, airLevel) : []).map((x) => [hexKey(x.to), x.cost] as [string, number]))
    // Görev MB6b: kontrollü bineğin binicisinde hareket menzili bineğin hızıyla (yürüyüş komutu bineğe gider).
    : active && mode === 'idle' ? movableHexes(state, moverFor(state, actorId)) : new Map<string, number>()), [state, active, actorId, mode, exploreOn, explorerId, airOn, airLevel]);
  // Görev DOKUNMA: boşta kendi gövdesinin altıgenleri yürüme hedefi değil (dokunmak menüyü açar); "Yürü" seçiliyken hedef.
  const kendiGovde = useMemo(() => (active && mode === 'idle' && !exploreOn && !walkAim ? kendiGovdesi(state, actorId) : new Set<string>()), [state, active, actorId, mode, exploreOn, walkAim]);
  // Kuyruk K71c: havadaki jetonun yukarı kayması (px; düzey başına, en çok bir jeton yarıçapı) ve seçili düzeyde mi.
  // Kuyruk U1a: süzülen (yere değmez) irtifa 0'da da hafif yukarıda ve gölgeli (K71c havadaki jetonla aynı çizim).
  // GARGANTUAN-UCUS (yalnız görünüm): yükselme jeton boyuyla ve irtifayla ölçeklenir (üst sınır yok; `ui/airToken.ts`).
  // SUZULME-GORUNUM (yalnız görünüm): alçakta uçan (≤ `alcak.enCokFt`) ya da süzülen yaratık: figür gölgesinin tam üstünde, kendi
  // çizimiyle (`alcakYer`). Süzülen boss kendi turunda uçarken de böyle: iki çizim arasında zıplamaz. Binici bineğiyle birlikte.
  // GORUNUM-SIRASI: `d` jetonun çizildiği durum (tıklama alanlarında ve efekt yerinde güncel durum).
  const alcakOf = (c: Combatant, d: BattleState = state): AlcakYer | null => {
    const k = riderStack(d, c) ? d.combatants[c.riding ?? ''] ?? c : c;
    const alt = cellsOn(d) ? Math.max(0, k.altitudeFt ?? 0) : 0;
    const suzulen = hovers(k) || (bossSuzulur(k) && isAirborne(k));
    if ((k.altitudeFt ?? 0) < 0 || !(suzulen || (alt > 0 && alt <= HAVADA.alcak.enCokFt && isAirborne(k) && !climbingAloft(k) && !standingOn(d, k)))) return null;
    const R = TOKEN_R * readableScale(tokenScaleAt(k, d), readable);
    return alcakYer(bossFigure(k.asleep ? k.avatar.asleepSrc : k.avatar.src), R, alt, tokenCenter(d, k).y - R);
  };
  const airLift = (c: Combatant, d: BattleState = state): number => {
    const alcak = alcakOf(c, d);
    if (alcak) return alcak.kalkis;
    const alt = c.altitudeFt ?? 0;
    const up = cellsOn(d) && alt > 0, hov = alt === 0 && hovers(c);
    if (!up && !hov) return 0;
    const R = TOKEN_R * readableScale(tokenScaleAt(c, d), readable);
    return airLiftOf(up ? alt : 0, hov, R, TOKEN_R, tokenCenter(d, c).y - R - HAVADA.rozet.yazi * 2.4 * Math.max(1, readable.badge));
  };
  /** Jeton figürünün çizildiği yer (havadaysa yukarıda; alçakta süzülende gölgesinin tam üstünde). */
  const drawnAt = (c: Combatant, d: BattleState = state): { x: number; y: number } => {
    const q = tokenCenter(d, c), l = airLift(c, d);
    return l ? { x: q.x + (alcakOf(c, d) ? 0 : TOKEN_R * HAVADA.kayX), y: q.y - l } : q;
  };
  const inLevel = (c: Combatant): boolean => { const b = bandOf(c); return b.lo <= airLevel && airLevel <= b.hi; };
  const onExit = props.onExit;
  const moved = useRef(false);
  useEffect(() => {
    if (!exploreOn || !state.explore) return;
    const exits = new Set(state.explore.exits.map(hexKey));
    const out = Object.values(state.combatants).some((c) => c.side === 'party' && c.hp > 0 && c.pos && exits.has(hexKey(c.pos)) && c.id === explorerId && moved.current);
    if (out) onExit(state, session.events);
  }, [state, exploreOn, explorerId, onExit]);
  // Kuyruk 26: yükseklik katmanında tırmanılabilir/atlanabilir uçurum komşuları (Atletizm ya da düşme).
  const climbKeys = useMemo(() => {
    const me = state.combatants[moverFor(state, actorId)];
    // Kuyruk K72: sur tepesi (katmansız haritada da).
    return new Set(active && mode === 'idle' && me && (state.map?.heights || hasStandData(state)) ? climbTargets(state, me).map(hexKey) : []);
  }, [state, active, actorId, mode]);
  // Kuyruk K73b (sürüm 63+): gönüllü düşme hedefleri (menü düğmesi ve seçimde ft/zar etiketi).
  const dropPlans = useMemo(() => {
    const me = state.combatants[moverFor(state, actorId)];
    return active && me && (mode === 'idle' || (mode === 'pickHex' && pickHexCmd?.drop)) ? dropTargets(state, me) : [];
  }, [state, active, actorId, mode, pickHexCmd]);
  const heightTint = state.map?.heights && heightShowRule(state) ? state.map.heights : null;
  // Atlamalar: lav üstünden olanlar (ada atlaması, `lavJump`) yalnızca "Atla" kipinde; diğerleri
  // (5e uzun atlama) hareket kipinde.
  const allJumps = useMemo(() => (active && (mode === 'idle' || mode === 'jump') ? jumpHexes(state, actorId) : []), [state, active, actorId, mode]);
  const fromPos = state.combatants[actorId]?.pos ?? null;
  // Ada atlaması hedefleri tek kaynaktan (`jumpTargets`, yapay zekâyla aynı); hareketin yerine geçer.
  const islandTargets = useMemo(() => {
    const me = state.combatants[actorId];
    return active && me && me.movementUsed === 0 && (mode === 'idle' || mode === 'jump') ? jumpTargets(state, me) : [];
  }, [state, active, actorId, mode]);
  const islandJumps = islandTargets.map((t) => t.to);
  const jumps = mode === 'jump' ? islandJumps : allJumps.filter((h) => !fromPos || lavaOver(state, fromPos, h).length === 0);
  // Çıkış noktası seçilmişse hedefler ve seçenekler çağrının altıgeninden (büyücü oradaymış gibi) hesaplanır.
  // Kuyruk P12: çağrılar ve büyü kitabı (`castOrigins`).
  const originChoices = useMemo(() => (actor ? castOrigins(state, actor) : []), [state, actor]);
  const viewState = useMemo(() => {
    const s = originId ? originChoices.find((o) => o.id === originId) : undefined;
    return s?.pos && actor ? { ...state, combatants: { ...state.combatants, [actorId]: { ...actor, pos: s.pos } } } : state;
  }, [state, originId, actor, actorId, originChoices]);
  const withOrigin = (cmd: Command): Command => (originId && cmd.type === 'cast_spell' ? { ...cmd, originId } : cmd);
  const glowingRaw = useMemo(() => {
    if (!active) return new Set<string>();
    if (mode === 'attack') return new Set(attackTargets(state, actorId));
    if (mode === 'spell' && spell) return new Set(spellTargets(viewState, actorId, spell.name, mmPick));
    if (mode === 'effect' && spell) return new Set(effectTargets(state, actorId, spell, (spell.mechanics as { wish?: boolean }).wish ? choicePick : null));
    if (mode === 'shove') {
      // İtilebilecek bitişik hedefler (motorda zarsız denenerek: yere düşürme her zaman denenebilir).
      return new Set(Object.values(state.combatants)
        .filter((c) => c.id !== actorId && !c.civilian && execute(state, { type: 'shove', actorId, targetId: c.id, effect: 'prone' }, contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'feature' && featureKey && actor) {
      // İyileştirme havuzu (Lay On Hands): motorun kabul ettiği dostlar (kendisi dahil).
      return new Set(Object.values(state.combatants)
        .filter((c) => execute(state, featureProbe(actor, c), contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'strike') {
      // Bonus eylemle Unarmed Strike ya da Flurry vuruşu: motorun kabul ettiği hedefler.
      return new Set(Object.values(state.combatants)
        // Görev OYUNCU-HEDEF-DOST: dost da (onaylı, `crossSide`).
        .filter((c) => c.id !== actorId && crossProbe(state, actorId, { type: 'bonus_strike', actorId, targetId: c.id }) !== null)
        .map((c) => c.id));
    }
    if (mode === 'horde' && actor) {
      // Horde Breaker (Görev F): motorun kabul ettiği hedefler (herhangi bir silahla).
      return new Set(Object.values(state.combatants)
        .filter((c) => c.side !== actor.side && hordeOption(c.id) !== null)
        .map((c) => c.id));
    }
    if (mode === 'offhand') {
      // Yan el ek saldırısı: motorun kabul ettiği hedefler (zarsız denenerek).
      return new Set(Object.values(state.combatants)
        .filter((c) => c.id !== actorId && !c.civilian && execute(state, { type: 'offhand_attack', actorId, targetId: c.id }, contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'item' && itemPick) {
      // Kuyruk 43: iksir: kendisi ya da erişimdeki dost (motorda denenerek).
      return new Set(Object.values(state.combatants)
        .filter((c) => crossProbe(state, actorId, { type: 'use_item', actorId, itemId: itemPick, targetId: c.id }) !== null)
        .map((c) => c.id));
    }
    if (mode === 'help') {
      // Yardım: bitişik düşmanlar (motorda denenerek).
      return new Set(Object.values(state.combatants)
        .filter((c) => c.id !== actorId && execute(state, { type: 'help', actorId, targetId: c.id }, contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'stabilize') {
      // GENEL96 A15 (SRD 5.2.1 s. 18 Stabilizing): ölmekte olan yaratıklar (motorda denenerek).
      return new Set(Object.values(state.combatants)
        .filter((c) => c.id !== actorId && (c.life === 'dying' || c.knockedOut) && execute(state, { type: 'stabilize', actorId, targetId: c.id }, contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'steer' && actor && !steerableSummon(state, actor)?.summon?.hand) return new Set(ramTargets(state, actor).map((c) => c.id));
    if (mode === 'pick' && pickCmd) {
      return new Set(Object.values(state.combatants).filter((c) => crossProbe(state, actorId, pickCmd.make(c.id)) !== null).map((c) => c.id));
    }
    if (mode === 'followup') {
      // Konsantrasyon büyüsünü sürdürme: motorun kabul ettiği hedefler (zar atılmadan denenir).
      return new Set(Object.values(state.combatants)
        .filter((c) => execute(state, { type: 'spell_followup', actorId, targetId: c.id }, contextFor(state, actorId), () => 0.5).ok)
        .map((c) => c.id));
    }
    if (mode === 'pull' && actor?.pos) {
      return new Set(Object.values(state.combatants)
        .filter((c) => c.side === actor.side && c.id !== actor.id && c.pos && saplandi(state, c) && cekmeyeBitisik(state, actor, c))
        .map((c) => c.id));
    }
    return new Set<string>();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, active, actorId, mode, spell, featureKey, mmPick, viewState, choicePick]);
  // Kuyruk 19 (madde 27): ölü ya da kaybolmuş düşman hiçbir kipte hedef işareti (kırmızı hüzme) almaz; motor bir komutu
  // kabul etse de (itme, yan el…). Dostlar dokunulmaz (Revivify ölü dosta).
  const glowing = useMemo(() => new Set([...glowingRaw].filter((id) => {
    const c = state.combatants[id];
    return !!c && (c.side === actor?.side || (isTargetable(c) && !c.summon?.gone));
  })), [glowingRaw, state, actor?.side]);
  // Kuyruk 24c: ateşli tek hedefli büyüyle tutuşturulabilecek yanıcı haneler (gres, yağ, ağ, yanıcı nesne); motorda denenir.
  const fireKeys = useMemo(() => {
    if (!active || mode !== 'spell' || !spell || !fireHexSpell(spell) || !state.map) return new Set<string>();
    const cands = new Map<string, Offset>();
    for (const z of state.map.zones ?? []) {
      if (z.surface === 'oil' || (!z.surface && (z.spellId === 'grease' || z.spellId === 'web'))) for (const h of zoneHexes(state, z)) cands.set(hexKey(h), h);
    }
    for (const o of state.map.objects ?? []) if (!o.carriedBy && !concealed(state, o) && OBJECTS[o.kind]?.flammable) cands.set(hexKey(o.at), o.at);
    return new Set([...cands].filter(([, h]) => execute(state, { type: 'cast_spell', actorId, spellName: spell.name, targetHex: h }, contextFor(state, actorId), () => 0.5).ok).map(([k]) => k));
  }, [state, active, actorId, mode, spell]);
  // Kuyruk K70 (sürüm 54): Disintegrate ile yok edilebilecek kuvvet duvarı altıgenleri (Wall of Force; menzil ve görüş).
  const forceKeys = useMemo(() => {
    const me = state.combatants[actorId];
    if (!active || mode !== 'spell' || !spell || !state.map || !me) return new Set<string>();
    const kinds = mechanicsAt(state, spell).destroysForce;
    if (!kinds?.length) return new Set<string>();
    const out = new Set<string>();
    for (const z of state.map.zones ?? []) if (kinds.includes(z.spellId) && !z.cage) for (const h of zoneHexes(state, z)) if (!destroyForceProblem(state, me, spell, h, kinds)) out.add(hexKey(h));
    return out;
  }, [state, active, actorId, mode, spell]);
  // Kuyruk 30 D3: serbest altıgen hedefleme açıkken ateşli tek hedefli büyü menzil ve görüşteki her altıgene (boş zeminde söner).
  const freeFireKeys = useMemo(() => {
    const me = state.combatants[actorId];
    if (!active || mode !== 'spell' || !spell || !hexCastable(state, spell) || !state.map || !me || !freeHexRule(state)) return new Set<string>();
    const out = new Set<string>();
    state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!fireHexProblem(state, me, spell, h)) out.add(hexKey(h)); }));
    return out;
  }, [state, active, actorId, mode, spell]);
  // Kuyruk 30 D3: alan nişanında geçerli noktalar (menzil, görüş) vurgulu; geçersizler soluk.
  // Kuyruk K68b (Call Lightning): nişanda bulutun sınırı büyücünün çevresinde (döküm yerinin üstünde doğar).
  const cloudPreview = useMemo(() => {
    const me = state.combatants[actorId];
    if (!active || mode !== 'aim' || areaAct?.kind !== 'spell' || !me?.pos) return null;
    const m = mechanicsAt(state, areaAct.spell);
    const cl = m.cloud;
    // Kuyruk K73c (sürüm 64+): fırtına devralınırsa yeni bulut yok (halka çizilmez).
    if (cl && stormSourceOf(state, me, m)) return null;
    return cl ? { id: 'onizleme', hexes: cloudRing(state, me.pos, Math.floor(ftToHex(cl.radiusFt, state))), base: cloudBaseFt(state, cl, me.pos) } : null;
  }, [state, active, actorId, mode, areaAct]);
  const aimKeys = useMemo(() => {
    const me = state.combatants[areaAct?.kind === 'monster' && areaAct.by ? areaAct.by : actorId];
    if (!active || mode !== 'aim' || !areaAct || !me || !state.map) return null;
    // Kuyruk K66a: yarık seçicisi: seçili yönde geçerli başlangıç altıgenleri vurgulu (motorun `fissureProblem`'i).
    if (areaAct.kind === 'fissure') {
      const dir = Number((choicePick ?? 'fissure:4').slice(8));
      const out = new Set<string>();
      state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!fissureProblem(state, me, h, dir)) out.add(hexKey(h)); }));
      return out;
    }
    // Kuyruk K65a (serbest şekil): eklenebilir altıgenler vurgulu (bitişik, menzilde; ilkinde görüş), ötekiler soluk.
    const fs = areaFreeShape(state, areaAct, choicePick);
    if (fs && areaAct.kind === 'spell') {
      const out = new Set<string>();
      state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!aimPts.some((p) => sameHex(p, h)) && !freeAddProblem(state, me, areaAct.spell, fs, aimPts, h)) out.add(hexKey(h)); }));
      return out;
    }
    // Kuyruk K65b (Wind Wall yolu): eklenebilir altıgenler (son altıgene bitişik; ilki menzilde).
    const wp = areaWallPath(state, areaAct, wallShape);
    if (wp && areaAct.kind === 'spell') {
      const out = new Set<string>();
      state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!aimPts.some((p) => sameHex(p, h)) && !pathAddProblem(state, me, areaAct.spell, aimPts, wp, h, areaPathRules(state, areaAct))) out.add(hexKey(h)); }));
      return out;
    }
    // Kuyruk K68b (Call Lightning): şimşek noktası bulutun altında (dökümde büyücünün çevresinde 60 ft) ve menzilde.
    const cl = areaAct.kind === 'spell' ? mechanicsAt(state, areaAct.spell).cloud : undefined;
    if (cl && areaAct.kind === 'spell') {
      const s = areaActSpec(me, areaAct, mmPick);
      const out = new Set<string>();
      const storm = stormSourceOf(state, me, mechanicsAt(state, areaAct.spell));
      if (s) state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!('ok' in pickArea(state, me, s.spec, s.rangeFt, h)) && !cloudPointProblem(state, me, areaAct.spell, cl, h, undefined, false, { storm })) out.add(hexKey(h)); }));
      return out;
    }
    if (!freeHexRule(state)) return null;
    const s = areaActSpec(me, areaAct, mmPick);
    if (!s || s.spec.shape === 'emanation') return null;
    const out = new Set<string>();
    state.map.tiles.forEach((row, r) => [...row].forEach((_, col) => { const h = { col, row: r }; if (!('ok' in pickArea(state, me, s.spec, s.rangeFt, h))) out.add(hexKey(h)); }));
    return out;
  }, [state, active, actorId, mode, areaAct, aimPts, choicePick, mmPick]);
  // Seçili hedef öldü ya da kaldırıldıysa (Görev U) işareti kalmasın.
  useEffect(() => { if (targetId && !glowing.has(targetId)) setTargetId(null); }, [glowing, targetId]);
  // Alan önizlemesi motorla aynı (menzil, görüş, siper); yayılımda nişan gerekmez.
  const alanSahibi = areaAct?.kind === 'monster' && areaAct.by ? state.combatants[areaAct.by] : actor;
  const areaInfo = useMemo(() => (mode === 'aim' && areaAct && actor
    ? areaActPreview(state, alanSahibi ?? actor, areaAct, areaActSpec(alanSahibi ?? actor, areaAct)?.spec.shape === 'emanation' ? null : areaPointCount(state, areaAct, choicePick, wallShape) > 1 ? aimPts[0] ?? null : aimHex, wallShape === 'line' || wallShape === 'path' ? null : wallShape,
      areaPointCount(state, areaAct, choicePick, wallShape) > 1 ? aimPts : undefined, choicePick, airFt) : null),
  [state, actor, areaAct, aimHex, aimPts, mode, wallShape, choicePick, airFt]);
  const area = areaInfo?.hexes ?? [];
  const areaFriends = new Set((areaInfo?.friends ?? []).map((c) => c.id));
  const areaFoes = new Set((areaInfo?.foes ?? []).map((c) => c.id));
  // NEFES-IKI-KIP: iyileşecek dostlar (yeşil) ve zayıflığı tetiklenen hedefler.
  const areaExtras = areaInfo && !areaInfo.error && areaAct && actor ? areaActExtras(state, alanSahibi ?? actor, areaAct, aimHex, areaInfo.foes) : null;
  const areaHeals = new Set((areaExtras?.heals ?? []).map((h) => h.c.id));

  // Görev H1: geniş haritada (dünya standart pencereden büyük) kamera; 15×7'de eski formül (bit bit aynı).
  const px = (o: Offset): Point => {
    const c = hexCenter(o);
    return cam.big ? { x: (c.x - cam.cam.x) * cam.k, y: (c.y - cam.cam.y) * cam.k } : { x: (c.x / VIEW.w) * box.w, y: (c.y / VIEW.h) * box.h };
  };
  const tokenR = cam.big ? HEX_H * 0.36 * cam.k : HEX_H * 0.36 * (box.h / VIEW.h);
  // Serüven öncesi (yalnız arayüz): dar ekranda jeton ölçeği alt sınırı, HP çubuğu ve rozet boyu ekran pikselinden (`tokenReadability`).
  const readable = tokenReadability(cam.big ? cam.k : box.h / VIEW.h, TOKEN_R);
  // Görev H1: hedef/nişan seçerken seçili yaratık ve hedef ekranda kalsın (geniş haritada).
  useEffect(() => {
    const ps = [actor?.pos, targetId ? state.combatants[targetId]?.pos : null, aimHex].filter((x): x is Offset => !!x);
    // Görev YOLDAS-DUDUK: yoldaşın gelebileceği en yakın yer ekran dışındaysa kamera onu da gösterir (ikisi sığmıyorsa yeri).
    const yer = mode === 'pickHex' ? pickHexCmd?.yerler?.[0] : undefined;
    if (mode !== 'idle') cam.keepVisible(yer ? [yer, ...ps] : ps);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, aimHex?.col, aimHex?.row, mode, pickHexCmd]);
  // Görev D: dikeyde çekmece açılıp harita alanı değişince sıradaki yaratık ve hedef görünür kalsın.
  useEffect(() => {
    if (!portrait) return;
    const ps = [actor?.pos, targetId ? state.combatants[targetId]?.pos : null, aimHex].filter((x): x is Offset => !!x);
    cam.keepVisible(ps, BILDIRIM_PAY_PX);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait, Math.round(box.h)]);
  // Görev D: çekmecedeki karar balonu/sorusu ve nişan balonunun ana düğmesi (kapalı çubukta yinelenir) her çizimden sonra okunur.
  useLayoutEffect(() => {
    const body = portrait ? ptBody : null;
    const has = !!body?.querySelector('.bubble:not(.area-bubble), .dice-prompt');
    if (has !== sheetDecision) setSheetDecision(has);
    const b = body?.querySelector<HTMLButtonElement>('.area-bubble button.cta') ?? null;
    const next = b ? { label: (b.textContent ?? '').trim(), disabled: b.disabled } : null;
    if (next?.label !== sheetCta?.label || next?.disabled !== sheetCta?.disabled) setSheetCta(next);
  });
  /** Görev D: dikeyde HUD parçası çekmeceye / üst şeride taşınır (portal); yatayda olduğu yerde (DOM aynı). */
  const inPt = (node: ReactNode, el: HTMLElement | null, cls?: string): ReactNode =>
    (portrait && el ? createPortal(cls ? <div className={cls}>{node}</div> : node, el) : node);
  const setSheet = (open: boolean) => {
    if (mode === 'idle' && !sheetDecision) { setSheetManual(null); setMenuOpen(open); if (!open) setTip(null); }
    else setSheetManual({ key: sheetKey, open });
  };
  const sheetSwipe = useRef<{ y: number; swallow: boolean } | null>(null);
  // Görev H1: son komutun etkilediği yaratıklar ekran dışındaysa kenarda ok.
  const alerts = useMemo(() => {
    if (!cam.big) return [];
    const ids = new Set<string>();
    for (const e of session.events.slice(-12)) if ('targetId' in e && typeof e.targetId === 'string') ids.add(e.targetId);
    return [...ids].flatMap((id) => { const p = state.combatants[id]?.pos; return p ? [p] : []; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.events.length, cam.big]);

  const toast = (text: string) => {
    const item = { id: Math.random(), text: completeReason(text, getLang()), error: true };
    setToasts((t) => [...t, item].slice(-3));
    window.setTimeout(() => setToasts((t) => t.filter((x) => x !== item)), TOAST_MS);
  };
  // Kuyruk MB6: havada inme seçenekleri (motor sınırlarından; seçici yalnız uçabilen binici için) ve binemeyen için ret nedeni.
  const dismountOpts = useMemo(() => (actor?.riding ? dismountOptions(state, actor) : { picker: false, defaultFt: 0, levels: [] as number[], fallWarning: false }), [state, actor]);
  const mountWhy = useMemo(() => {
    if (!actor || actor.riding || !globalRule(state, 'srdK19') || mode !== 'idle') return null;
    const mounts = Object.values(state.combatants).filter((m) => m.id !== actor.id && m.hp > 0 && m.side === actor.side && !!m.pos && !!actor.pos && !!m.pos && adjacentFt(uzak166(state, actor, m), state) && sizeRank(m.size) > sizeRank(actor.size));
    if (!mounts.length || mounts.some((m) => !mountProblem(state, actor, m.id))) return null;
    return loc(mountProblem(state, actor, mounts[0]?.id ?? ''));
  }, [state, actor, mode]);
  const [cagirAcik, setCagirAcik] = useState(false);
  const reset = () => { setCagirAcik(false); setLohInjury(null); setDiMode(false); setDismountFt(null); setJumpAim(null); setMoveAim(null); setWalkAim(false); setFireAim(null); setOriginId(null); setMode('idle'); setSpell(null); setAreaAct(null); setSlotPick(null); setMmPick([]); setTargetId(null); setAimHex(null); setAimPts([]); setGateAim(false); setMenuOpen(true); setMoveMenu(false); setSpellTab(null); setSpecialTab(null); };
  /**
   * Görev OYUNCU-HEDEF-DOST: komut olduğu gibi yapılabiliyorsa çalışır (hedef dost ve eylem zararlıysa onayla); yalnız `crossSide`
   * ile yapılabiliyorsa (düşman için tanımlı eylem dosta, dost için tanımlı eylem düşmana) onaydan sonra bayrakla çalışır.
   */
  const runCross = (key: string, cmd: Command): void => {
    const how = crossProbe(state, actorId, cmd);
    const tid = (cmd as { targetId?: string }).targetId;
    const ally = !!tid && tid !== actorId && state.combatants[tid]?.side === actor?.side;
    if (!how || (how === 'plain' && !(ally && HOSTILE_COMMANDS.has(cmd.type)))) { run(cmd); return; }
    confirmCross(key, ally ? 'ally' : 'foe', () => run(how === 'cross' ? { ...cmd, crossSide: true } as Command : cmd));
  };
  const run = (cmd0: Command) => {
    const mm = mmPick.filter((x) => x !== 'overchannel' && x !== 'store');
    const cmd: Command = cmd0.type === 'cast_spell' && mmPick.length > 0
      ? { ...cmd0, ...(mm.length ? { metamagic: mm } : {}), ...(mmPick.includes('overchannel') ? { overchannel: true } : {}), ...(mmPick.includes('store') ? { store: true } : {}), ...(mm.includes('transmuted') ? { transmute: tmPick } : {}) } : cmd0;
    dice.play((rng) => dispatch(session, cmd, rng)); reset();
  };
  // Görev OD1C: başlatırken tamamlanan hedefler oturuma yazılır; tamamlanmayanlar yok sayılır ve günlüğe yazılır.
  const startBattle = () => {
    if (!gd) { run({ type: 'start_battle' }); return; }
    const left = pendingItems(gd).length;
    const patched = withGoals(session, resolveDraft(gd).goals ?? null, left > 0 ? t().oda.goal.ignored(left) : undefined);
    dice.play((rng) => dispatch(patched, { type: 'start_battle' }, rng)); reset(); setGoalPick(null);
  };
  // Kurulum: GM herkesi yerleştirir (dokun-seç-dokun ya da sürükle-bırak); olay günlüğe girer.
  const placeAt = (id: string, at: Offset) => setSession((s) => dispatch(s, { type: 'place', actorId: id, at }, Math.random, GM_CONTEXT));
  const dragId = useRef<string | null>(null);
  useEffect(() => {
    if (!setup) return;
    const up = (e: PointerEvent) => {
      const id = dragId.current;
      dragId.current = null;
      if (!id) return;
      const hex = document.elementsFromPoint(e.clientX, e.clientY)
        .map((el) => (el as HTMLElement).dataset?.hex).find((k) => k !== undefined);
      const from = session.state.combatants[id]?.pos;
      if (!hex) return;
      const [col, row] = hex.split(',').map(Number);
      const at = { col: col ?? 0, row: row ?? 0 };
      if (!from || !sameHex(from, at)) placeAt(id, at);
    };
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, [setup, session.state]);

  /** Görünen jetonlar, çizim sırasıyla (sonraki üstte); ölçek boyut sınıfından (data/token-sizes.json). Çizim ve dokunma aynı listeyi kullanır. */
  const cizimJetonlari = (d: BattleState = state) => {
    const shown = Object.values(d.combatants)
      .filter((c) => c.pos && c.life !== 'dead' && (c.hp > 0 || c.life !== 'alive' || c.regenPending || (d !== state && donusenler.has(c.id))))
      .filter((c) => !sisteGizli(c))
      .map((c) => ({ c, view: iz ? jetonGorunumu(c, iz) : tokenView(d, c, showHidden) }))
      .filter((x) => x.view !== 'invisible')
      .map((x) => ({ ...x, id: x.c.id, pos: x.c.pos as Offset, y: hexCenter(x.c.pos as Offset).y, scale: readableScale(tokenScaleAt(x.c, d), readable) }))
      // BOYUT-GERCEK-2: uzayan jetonun arkasında kalan küçükler onun üstünde çizilir.
      .map((x) => { const u = uzunOf(x.c); return u ? { ...x, sira: x.scale * u.boy } : x; });
    // Aşağıdaki jeton üstte; büyük jeton komşusundaki küçüğü örtmez (drawOrder).
    // Kuyruk K71c: aynı yerde havadaki jeton yerdekinin üstünde çizilir (kararlı sıralama: yer sırası aynı).
    // Görev MB6b: binici bineğinden sonra (üstte) çizilir.
    return swallowedOnTop(ridersOnTop(d, cellsOn(d) ? [...drawOrder(shown)].sort((a, b) => (a.c.altitudeFt ?? 0) - (b.c.altitudeFt ?? 0)) : drawOrder(shown)));
  };
  /** Görev SWARM95: altıgenini başka yaratıkla paylaşan sürü (jetonu kaymış ve küçük çizilir). */
  const swarmShared = (c: Combatant, d: BattleState = state) => !!c.pos && swarmKind(c) !== null && occupantsAt(d, c.pos, c.id).length > 0;
  /**
   * Dokunulabilen jetonlar, dokunma sırasıyla (sonraki üstte). GARGANTUAN-UCUS: havadakinin alanları önce (altta), üstüne binen
   * yerdeki yaratık kendi altıgeninden seçilir; Görev SWARM95: paylaşan sürü en üstte; Kuyruk K71c: Hava görünümünde yalnız o düzey.
   */
  const dokunmaJetonlari = (jetonlar = cizimJetonlari()) =>
    dokunmaSirasi(jetonlar.filter(({ c }) => !(airOn && !inLevel(c))), { paylasan: (c) => swarmShared(c), havada: (c) => airLift(c) > 0 });
  /** Görev DOKUNMA: boş altıgene (yanıcı hane, kuvvet duvarı, boş zemin) nişanlanmış büyüyü atar. */
  const fireAt = (h: Offset) => { if (spell) run({ type: 'cast_spell', actorId, spellName: spell.name, targetHex: h, ...slotFields(slotPick) }); };

  const onHex = (h: Offset) => {
    if (longPressed.current) { longPressed.current = false; return; }
    if (egitimIzle) return;
    // Görev ODA-8d: sisin sakladığı yaratığın altıgeni dokunulmaz (kart/hedef açılmaz; kural değil, motor reddetmez).
    if (sisGizler && Object.values(state.combatants).some((c) => sisteGizli(c) && bodyOf(state, c).some((b) => sameHex(b, h)))) return;
    // Görev S2: Game Master nesne yerleştirir/kaldırır (kurulumda da; zar yok).
    // Görev OD1C: bekleyen hedef için altıgen işaretle / nesne seç.
    // Kuyruk KQ5 GH1: dokunuşun sahibi tek aktif araç (`ui/mapTools.ts`); hedef aracı yüzey/nesne çubuğu açık olsa da önce gelir.
    const owner = hexOwner({ mode, goalPick }, setup, typeof objectPick === 'string' ? objectPick : undefined);
    if (goalPick && gd && (owner === 'goal-hex' || owner === 'goal-obj')) {
      if (goalPick.how === 'hex') { setGd(toggleHex(gd, goalPick.id, h)); return; }
      const ob = state.map?.objects?.find((o) => onObject(o, h));
      if (!ob) { toast(t().oda.goal.noObjectHere); return; }
      setGd(bindObject(gd, goalPick.id, ob.id)); setGoalPick(null); toast(t().oda.goal.boundObject(ob.id));
      return;
    }
    if (mode === 'gmObject' && objectPick === 'inspect') {
      // Kuyruk KQ5 NU1: "İncele": dokunulan nesnenin kartı (ad, açıklama, ağırlık, kaldır, hedef yap).
      const ob = state.map?.objects?.find((x) => onObject(x, h) && !x.carriedBy);
      if (!ob) { toast(t().na1.noObject); return; }
      setCardId(ob.id);
      return;
    }
    if (mode === 'gmObject') {
      const had = new Set((state.map?.objects ?? []).map((o) => o.id));
      const next = dispatch(session, objectPick === 'remove' || objectPick === 'inspect' ? { type: 'place_object', at: h } : { type: 'place_object', kind: objectPick.kind, at: h, ...(objectPick.state ? { state: objectPick.state } : {}) }, Math.random, GM_CONTEXT);
      if (next.error) toast(next.error); else {
        setSession(next);
        // Görev OD1C: "Nesne yerleştir" ile koyulan yeni nesne bekleyen hedefe kendiliğinden bağlanır.
        const fresh = (next.state.map?.objects ?? []).find((o) => !had.has(o.id));
        if (goalPick?.how === 'place' && gd && fresh) { setGd(bindObject(gd, goalPick.id, fresh.id)); setGoalPick(null); setMode('idle'); toast(t().oda.goal.boundObject(fresh.id)); }
      }
      return;
    }
    if (setup) {
      // Görev DOKUNMA: seçili yaratık bu altıgene konamıyorsa ya da seçili yoksa, gövdesine dokunulan yaratık seçilir.
      const govde = zoneKeys.has(hexKey(h)) ? null : govdedeki(state, dokunmaJetonlari().map((x) => x.c), h);
      if (govde && govde.id !== selected) setSelected(govde.id);
      else if (selected) placeAt(selected, h);
      else { const ob = state.map?.objects?.find((x) => onObject(x, h) && !x.carriedBy); if (ob) setCardId(ob.id); }
      return;
    }
    if (exploreOn && explorerId) {
      // Görev DOKUNMA: yürünemeyen altıgende başka bir parti üyesinin gövdesi: onu seç.
      if (!movable.has(hexKey(h))) { const c = govdedeki(state, dokunmaJetonlari().map((x) => x.c), h); if (c) onToken(c); return; }
      const next = dispatch(session, { type: 'explore_move', actorId: explorerId, to: h }, Math.random, contextFor(state, explorerId));
      if (next.error) toast(next.error); else { moved.current = true; setSession(next); }
      return;
    }
    // Görev DOKUNMA: altıgen görünen bir yaratığın gövdesindeyse jetona dokunulmuş sayılır (jeton hedefli kipler ve boşta).
    const k = hexKey(h);
    const uzerinde = active ? govdedeki(state, dokunmaJetonlari().map((x) => x.c), h) : null;
    const duvar = mode === 'attack' && active && actor ? (state.map?.zones ?? []).find((z) => (z.spec ?? spellById(z.spellId)?.mechanics.zone)?.panels && z.hexes.some((x) => sameHex(x, h))) : undefined;
    if (uzerinde && jetonaMi({ mode, c: uzerinde, actorId, parlayan: glowing, yurunur: movable.has(k) && !kendiGovde.has(k),
      ozel: mode === 'attack' ? !!duvar || !!objectAt(state, h) : fireKeys.has(k) || forceKeys.has(k) })) { onToken(uzerinde, h); return; }
    // Kuyruk 24c: ateşli büyüyle yanıcı haneyi tutuştur (isabet zarı yok). Kuyruk K70: Disintegrate ile kuvvet duvarını yok et.
    // Görev DOKUNMA: ilk dokunuş nişan alır, aynı altıgene ikinci dokunuş (ya da balondaki düğme) büyüyü atar.
    if (mode === 'spell' && spell && (forceKeys.has(k) || fireKeys.has(k) || (freeFireKeys.has(k) && !(uzerinde && uzerinde.hp > 0)))) {
      if (fireAim && sameHex(fireAim, h)) fireAt(h); else { setTargetId(null); setFireAim(h); }
      return;
    }
    // Görev S2: nesneye saldırı (saldırı kipinde nesne altıgeni) ve nesne kullanımı.
    // Kuyruk 30 D1: bulunmamış gizli nesne yalnızca Game Master görünümünde (gizlileri göster) seçilir ve Game Master olarak çalışır.
    // Kuyruk 19: saldırı kipinde Wall of Stone paneline saldırı.
    if (duvar && actor) {
      const cmd = objectAttack(actor, { id: `wall:${duvar.id}:${h.col},${h.row}`, kind: 'crackedWall', at: h, hp: 90 }, state);
      if (cmd) run(cmd);
      return;
    }
    const obj0 = objectAt(state, h);
    const secretObj = !!obj0 && concealed(state, obj0);
    const obj = obj0 && (!secretObj || (iz ? iz.tur === 'gm' : showHidden)) ? obj0 : null;
    // A1: "Nesne fırlat": önce bitişik nesne, sonra hedef altıgen (motor geçerliliği vurgular).
    if (obj && active && actor && mode === 'throwObj') {
      const why0 = throwProblem(state, actor, obj);
      if (why0) { toast(why0); return; }
      setPickHexCmd({ make: (to) => ({ type: 'object_use', actorId, objectId: obj.id, action: 'throw', to }), hint: B.hint.throwTarget }); setMode('pickHex');
      return;
    }
    if (obj && active && actor && (mode === 'attack' || mode === 'object')) {
      const cmd = mode === 'attack' ? objectAttack(actor, obj, state) : objectCommand(state, actor, obj);
      // Game Master görünümünde gizli nesneye dokunmak önce onu açığa çıkarır (Game Master komutu).
      if (secretObj) { const next = dispatch(session, { type: 'reveal_object', objectId: obj.id }, Math.random, GM_CONTEXT); if (next.error) toast(next.error); else setSession(next); return; }
      if (cmd) run(cmd);
      return;
    }
    // Görev SRD-KALAN: Game Master örnek tuzak koyar/kaldırır; yön isteyen tuzakta ikinci dokunuş kaynağın yeri.
    if (mode === 'gmTrap') {
      const yonlu = !!TUZAKLAR[trapPick.kind]?.yon;
      if (yonlu && !trapAt) { setTrapAt(h); return; }
      const next = dispatch(session, trapPick.kind === 'remove' ? { type: 'place_trap', at: h } : { type: 'place_trap', kind: trapPick.kind, kademe: trapPick.kademe, at: trapAt ?? h, ...(trapAt ? { to: h } : {}) }, Math.random, GM_CONTEXT);
      setTrapAt(null);
      if (next.error) toast(next.error); else setSession(next);
      return;
    }
    // Görev K13B: Game Master yüzey yerleştirir/kaldırır (zar yok; olay günlüğe girer).
    if (mode === 'gmSurface') {
      const next = dispatch(session, { type: 'place_surface', ...(surfacePick === 'remove' ? {} : { kind: surfacePick }), hexes: [h] }, Math.random, GM_CONTEXT);
      if (next.error) toast(next.error); else setSession(next);
      return;
    }
    if (!active || !actor) return;
    if (mode === 'aim' && areaAct) { aimPoint(h); return; }
    // Çağırma (Görev R3): vurgulu boş altıgene.
    // Görev B1 (kuyruk 14): menü/seçim kiplerinde panel dışına (geçersiz altıgene) dokunmak kipten çıkarır.
    if (mode === 'spells' || mode === 'areas') { reset(); return; }
    if (mode === 'tk' && spell) {
      const who = uzerinde && uzerinde.hp > 0 && uzerinde.id !== actorId ? uzerinde : undefined;
      const obj = (state.map?.objects ?? []).find((o) => o.at && onObject(o, h) && !o.carriedBy);
      if (!tkTarget) { if (who || obj) setTkTarget((who?.id ?? obj?.id) as string); return; }
      run(tkRepeat ? { type: 'spell_followup', actorId, targetId: tkTarget, targetHex: h } : { type: 'cast_spell', actorId, spellName: spell.name, targetId: tkTarget, targetHex: h, ...slotFields(slotPick) });
      return;
    }
    if ((mode === 'summon' || mode === 'teleport' || mode === 'steer' || mode === 'followHex' || mode === 'sphere' || mode === 'shift' || mode === 'pickHex') && !summonKeys.has(hexKey(h))) {
      const yakin = mode === 'pickHex' && pickHexCmd?.yerler?.length ? pickHexCmd.yerler.reduce((a, b) => (distance(b, h) < distance(a, h) ? b : a)) : null;
      if (yakin && pickHexCmd && distance(yakin, h) <= 2) { run(pickHexCmd.make(yakin)); return; }
      // Çağrının çarpacağı yaratık (Flaming Sphere) gövdesinin her yerinden seçilir.
      if (mode === 'steer' && uzerinde && glowing.has(uzerinde.id)) onToken(uzerinde); else reset();
      return;
    }
    if (mode === 'sphere') { run({ type: 'sphere_roll', actorId, to: h }); return; }
    if (mode === 'followHex') { run({ type: 'spell_followup', actorId, targetId: actorId, targetHex: h }); return; }
    if (mode === 'shift') { run({ type: 'shift_move', actorId, to: h }); return; }
    if (mode === 'pickHex' && pickHexCmd) {
      const cmd0 = pickHexCmd.make(h);
      // Kuyruk MB6: havada inme: seçilen irtifa bineğinkinden farklıysa `toFt` gönderilir (yalnız uçabilen).
      const cmd = cmd0.type === 'dismount' && dismountOpts.picker && dismountFt !== null && dismountFt !== dismountOpts.defaultFt ? { ...cmd0, toFt: dismountFt } : cmd0;
      // Kuyruk 19: Control Water biçimi; Stone Shape kapıda mühür.
      const mode2 = cmd.type === 'cast_spell' && !(spell && whirlpoolCast(state, spell)) ? spell?.mechanics.upgrade?.terraform?.mode : undefined;
      const choice = mode2 === 'controlWater' ? choicePick ?? 'whirlpool' : mode2 === 'stoneShape' && state.map?.tiles[h.row]?.[h.col] === 'O' ? 'seal'
        : cmd.type === 'cast_spell' && spell && mechanicsAt(state, spell).zone?.cage ? choicePick ?? 'box' : null;
      // Control Water (sürüm 84): girdap dışı seçenek (Flood, Part Water, Redirect Flow) yalnız Game Master notu.
      const water = cmd.type === 'cast_spell' && spell && whirlpoolCast(state, spell) && choicePick && choicePick !== 'whirlpool' ? choicePick : null;
      run((choice ?? water) && cmd.type === 'cast_spell' ? { ...cmd, choice: (choice ?? water) as string } : cmd);
      return;
    }
    if (mode === 'summon' && spell) {
      if (!summonKeys.has(hexKey(h))) return;
      // Mekanik matris B10: Arcane Hand yapımda da etki seçer (SRD "When you cast the spell … cause one of the following
      // effects"): seçilen etki ve elin 5 ft içindeki düşman (Interposing Hand hedefsiz). Motor bunu destekliyordu, arayüz sormuyordu.
      // Seçici "Ez"i göstermez (yalnız taşımada): gösterilenle gönderilen aynı olsun diye Ez → Clenched Fist.
      const handFx = summonDef(spell.id)?.handK19 && globalRule(state, 'spellsK19') ? (handPick === 'crush' ? 'fist' : handPick) : null;
      const near = handFx && handFx !== 'interpose' ? Object.values(state.combatants)
        .filter((c) => c.side !== actor?.side && !c.civilian && c.hp > 0 && handReaches(state, h, c)).sort((a, b) => a.hp - b.hp)[0] : undefined;
      run({ type: 'cast_spell', actorId, spellName: spell.name, targetHex: h,
        ...(handFx ? { choice: handFx, ...(near ? { targetId: near.id } : {}) } : choicePick ? { choice: choicePick } : {}), ...slotFields(slotPick) });
      return;
    }
    // CILA: çağrıyı bonus eylemle taşı (Flaming Sphere bitişik düşmana çarpar).
    if (mode === 'steer' && actor) {
      if (!summonKeys.has(hexKey(h))) return;
      const s = steerableSummon(state, actor);
      if (s?.summon?.hand) {
        const near = Object.values(state.combatants).filter((c) => c.side !== actor.side && !c.civilian && c.hp > 0 && handReaches(state, h, c))
          .sort((a, b) => (handPick === 'crush' ? Number(b.grapple?.by === s.id) - Number(a.grapple?.by === s.id) : 0) || a.hp - b.hp)[0];
        run({ type: 'summon_move', actorId, to: h, hand: handPick, ...(near && handPick !== 'interpose' ? { ramId: near.id } : {}) });
        return;
      }
      const foe = s?.summon?.ownerBonus?.ram ? Object.values(state.combatants)
        .filter((c) => c.side !== actor.side && !c.civilian && c.hp > 0 && c.pos && carpar(state, s, h, c)).sort((a, b) => a.hp - b.hp)[0] : undefined;
      run({ type: 'summon_move', actorId, to: h, ...(foe ? { ramId: foe.id } : {}) });
      return;
    }
    if (mode === 'teleport' && spell) {
      if (summonKeys.has(hexKey(h))) run({ type: 'cast_spell', actorId, spellName: spell.name, targetHex: h, ...(companionPick ? { targetId: companionPick } : {}), ...slotFields(slotPick) });
      return;
    }
    // Görev K3: özellikle ışınlanma (Goliath Cloud's Jaunt).
    if (mode === 'teleport' && featureKey) {
      if (summonKeys.has(hexKey(h))) run({ type: 'use_feature', actorId, feature: featureKey, to: h });
      return;
    }
    if (mode === 'erupt') { run({ type: 'map_trigger', rule: 'eruption', at: h }); return; }
    // Kuyruk 41b: Dikkat dağıt: menzildeki altıgene ses.
    if (mode === 'distract') { run({ type: 'distract', actorId, at: h }); return; }
    // Hazırla (Ready): tetik altıgeni ya da hareket varışı.
    if (mode === 'readyHex') { setReadyDraft((d) => ({ ...d, [readyPick]: h })); setMode('ready'); return; }
    if (mode === 'attack' && gm.gate && gm.gate.state === 'closed' && sameHex(gm.gate.at, h)) { setGateAim(true); return; }
    if (mode !== 'idle' && mode !== 'jump') return;
    const key = k;
    if (movable.has(key)) {
      const cmd: Command = airOn ? { type: 'move', actorId, to: h, toFt: levelToFt(airLevel) } : { type: 'move', actorId, to: h };
      const tap = moveTap(moveAim, h, pvSet.on && !exploreOn, () => movePreview(state, cmd, contextFor(state, actorId), disc, pvSet));
      if (tap.kind === 'aim') { setMoveAim({ to: h, pv: tap.pv }); return; }
      setMoveAim(null); setWalkAim(false);
      run(cmd);
    }
    else if (climbKeys.has(key)) run({ type: 'climb', actorId: moverFor(state, actorId), to: h });
    else if (jumps.some((j) => sameHex(j, h))) {
      if (jumpRisks.has(key)) setJumpAim(h);
      else run({ type: 'jump', actorId, to: h });
    }
  };
  /** `h`: jetonun dokunulan altıgeni (çok altıgenli gövdede çapadan farklı olabilir). */
  const onToken = (c: Combatant, h?: Offset) => {
    if (longPressed.current) { longPressed.current = false; return; }
    if (setup) { setSelected(c.id); return; }
    if (exploreOn) { if (homeSide(c) === 'party' && c.hp > 0) setExplorer(c.id); return; }
    if (!active) return;
    // Alan büyüsü ve patlama merkezi kendi altıgeni de olabilir.
    if (mode === 'aim' && areaAct && c.pos) { aimPoint(c.pos); return; }
    if (mode === 'erupt' && c.pos) { run({ type: 'map_trigger', rule: 'eruption', at: c.pos }); return; }
    // Kendine: iyileştirme havuzu ve koruma büyüsü (Shield of Faith) kendine de yapılır.
    if (c.id === actorId && mode === 'feature' && glowing.has(c.id) && actor) { featureGo(actor, c); return; }
    if (c.id === actorId && mode === 'spell' && spell && actor && (spell.mechanics.ward || spell.mechanics.kind === 'heal' || spell.mechanics.powerWord === 'heal')) {
      run({ type: 'cast_spell', actorId, spellName: spell.name, targetId: actorId, ...slotFields(slotPick) }); return;
    }
    // Etki büyüsü: hedef seçimi açılıp kapanır (kendisi de seçilebilir), en çok hedef sayısı kadar.
    if (mode === 'effect' && spell && glowing.has(c.id)) {
      const max = effectTargetCount(spell, pickedLevel(actor, slotPick) ?? spell.level);
      setPicked((p) => (p.includes(c.id) ? p.filter((x) => x !== c.id) : p.length < max ? [...p, c.id] : p));
      return;
    }
    // Görev DOKUNMA: "Yürü" seçiliyken kendi gövdesinin altıgenine kayılır; yoksa dokunmak menüyü açar/kapatır (binek yığını dahil).
    if (mode === 'idle' && walkAim && h && movable.has(hexKey(h))) { onHex(h); return; }
    if (mode === 'idle' && kendiYigini(state, actorId).has(c.id)) { setWalkAim(false); setMenuOpen((o) => !o); return; }
    if (c.id === actorId) { reset(); return; }
    // Görev SWARM95: yürünebilir (paylaşılabilir: SRD Swarm, Gaseous Form) altıgendeki jetona dokunmak oraya yürür.
    if (mode === 'idle' && h && movable.has(hexKey(h))) { onHex(h); return; }
    if (mode === 'idle' && c.pos && movable.has(hexKey(c.pos))) { onHex(c.pos); return; }
    // Telekinesis'in ilk adımı (yaratık seçimi).
    if (mode === 'tk' && !tkTarget && c.hp > 0) { setTkTarget(c.id); return; }
    if (mode === 'feature' && glowing.has(c.id) && actor) featureGo(actor, c);
    if ((mode === 'attack' || mode === 'spell' || mode === 'shove') && glowing.has(c.id)) { setFireAim(null); setTargetId(c.id); }
    if (mode === 'pull' && glowing.has(c.id)) run({ type: 'pull', actorId, targetId: c.id });
    if (mode === 'help' && glowing.has(c.id)) run({ type: 'help', actorId, targetId: c.id });
    if (mode === 'stabilize' && glowing.has(c.id)) run({ type: 'stabilize', actorId, targetId: c.id });
    if (mode === 'item' && itemPick && glowing.has(c.id)) runCross(`item:${c.id}`, { type: 'use_item', actorId, itemId: itemPick, targetId: c.id });
    // Görev B95-B (97+): yan el saldırısında da seçili Cunning Strike seçenekleri (motor eski sürümde yok sayar).
    if (mode === 'offhand' && glowing.has(c.id)) runCross(`offhand:${c.id}`, { type: 'offhand_attack', actorId, targetId: c.id, ...(cunningPicks.length && sinif97On(state) ? { cunning: cunningPicks } : {}) });
    if (mode === 'horde' && glowing.has(c.id)) { const option = hordeOption(c.id); if (option) run({ type: 'horde_breaker', actorId, targetId: c.id, option }); }
    if (mode === 'strike' && glowing.has(c.id)) runCross(`strike:${c.id}`, { type: 'bonus_strike', actorId, targetId: c.id, technique: 'topple' });
    if (mode === 'followup' && glowing.has(c.id)) run({ type: 'spell_followup', actorId, targetId: c.id });
    if (mode === 'pick' && pickCmd && glowing.has(c.id)) runCross(`pick:${c.id}`, pickCmd.make(c.id));
    if (mode === 'steer' && glowing.has(c.id) && c.pos) run({ type: 'summon_move', actorId, to: c.pos, ramId: c.id });
    // A1: altıgen seçiminde (nesne fırlatma hedefi) vurgulu yaratık jetonuna dokunmak o altıgeni seçer.
    if (mode === 'pickHex' && pickHexCmd && c.pos && summonKeys.has(hexKey(c.pos))) run(pickHexCmd.make(c.pos));
  };
  const press = (h: Offset) => ({
    onPointerDown: () => {
      longPressed.current = false;
      // Görev H1: harita kaydırılıyorsa (sürükleme) uzun basma bilgi kutusu açmaz.
      pressTimer.current = window.setTimeout(() => { if (cam.dragged()) return; longPressed.current = true; setInfoHex(h); }, LONG_PRESS_MS);
    },
    onPointerUp: () => { if (pressTimer.current) window.clearTimeout(pressTimer.current); },
    onPointerLeave: (e: { pointerType: string }) => {
      if (pressTimer.current) window.clearTimeout(pressTimer.current);
      if (e.pointerType === 'mouse') setInfoHex(null);
    },
    onPointerEnter: (e: { pointerType: string }) => { if (e.pointerType === 'mouse') setInfoHex(h); },
  });

  const zoneKeys = useMemo(() => new Set(setup && selected ? placeHexes(state, selected).map(hexKey) : []), [state, setup, selected]);
  const marks = useMemo(() => mapMarks(state), [state]);
  // Görev SRD-KALAN: tuzak aracı açıkken Game Master koyduklarını tek cihazda da görür.
  const gmTuzak = useMemo(() => (iz ? gmTuzaklari(state, iz) : mode === 'gmTrap' ? gmTuzaklari(state, IZLEYICI_GM) : []), [state, iz?.tur, mode]);
  const gm = useMemo(() => gmMapActions(state), [state]);
  const areaKeys = new Set(area.map(hexKey));
  const summonKeys = useMemo(() => new Set(active && mode === 'summon' && spell ? summonHexes(state, actorId, spell, choicePick).map(hexKey)
    // Işınlanma (Görev S1): görülebilen boş altıgenler aynı vurguyla.
    : active && mode === 'teleport' && spell ? teleportTargets(state, actorId, spell).map(hexKey)
      : active && mode === 'teleport' && featureKey ? featureTeleportHexes(state, actorId, featureKey).map(hexKey)
      : active && mode === 'steer' && state.combatants[actorId] ? [...steerHexes(state, state.combatants[actorId] as Combatant),
        ...((s) => (s?.summon?.hand && s.pos ? [s.pos] : []))(steerableSummon(state, state.combatants[actorId] as Combatant))].map(hexKey)
      : active && mode === 'followHex' ? hexFollowKeys(state, actorId)
      : active && mode === 'pickHex' && pickHexCmd?.yerler ? pickHexCmd.yerler.map(hexKey)
      : active && mode === 'pickHex' && pickHexCmd ? hexTryKeys(state, actorId, (h) => ((c) => (c.type === 'cast_spell' && spell && whirlpoolCast(state, spell) ? (choicePick && choicePick !== 'whirlpool' ? { ...c, choice: choicePick } : c) : c.type === 'cast_spell' && spell?.mechanics.upgrade?.terraform?.mode === 'controlWater' ? { ...c, choice: choicePick ?? 'whirlpool' } : c.type === 'cast_spell' && spell && mechanicsAt(state, spell).zone?.cage ? { ...c, choice: choicePick ?? 'box' } : c))(pickHexCmd.make(h)))
      : active && mode === 'shift' && state.combatants[actorId] ? shiftHexes(state, state.combatants[actorId] as Combatant).filter((h) => !occupantAt(state, h, actorId)).map(hexKey)
      : active && mode === 'sphere' ? hexTryKeys(state, actorId, (h) => ({ type: 'sphere_roll', actorId, to: h })) : []),
    [state, active, mode, spell, actorId, choicePick, featureKey, pickHexCmd]);
  const jumpKeys = new Set(jumps.map(hexKey));
  // Riskli atlamalar (lav üstünden, `lavJump`): uyarı rengi ve onaylı önizleme.
  const jumpRisks = new Map(mode === 'jump' ? islandTargets.flatMap((t) => (t.risk ? [[hexKey(t.to), t.risk] as const] : [])) : []);
  // Canavar resimleri sağa bakar: en yakın karakter soldaysa jeton aynalanır (hep karakterlere dönük).
  // Kuyruk K75b: parti da düşmana döner; tek saf işlev (`ui/tokenFacing.ts`), eşitlikte önceki yön korunur.
  const facing = useRef(new Map<string, boolean>());
  const facesLeft = (c: Combatant) => {
    const f = tokenFacesLeft(gosterilen.combatants, c, cam.world.w, facing.current.get(c.id), state.status !== 'setup');
    facing.current.set(c.id, f);
    return f;
  };
  // Hedef seçimi (Görev F): seçilebilir hedefin altıgeni kırmızı dolgu ve yanıp sönen kalın çerçeve,
  // jetonunda nişangâh simgesi; seçilemeyenler soluk. Renk körü için kalınlık ve simge de ayırt eder.
  const targeting = active && ['attack', 'spell', 'shove', 'help', 'stabilize', 'followup', 'pull', 'offhand', 'feature', 'strike', 'effect', 'horde'].includes(mode);
  // Görev DOKUNMA: hedefin gövdesindeki bütün altıgenler boyanır.
  const pickHexes = new Set(targeting ? [...govdeAltigenleri(state, glowing), ...fireKeys, ...forceKeys] : []);
  const hexClass = (h: Offset) => {
    const k = hexKey(h);
    // Kuyruk K67a (sürüm 51): karanlık ve loş ayrı, daha belirgin sınıflar; sürüm 50'de eski karartma.
    const dark = dimLightOn(state) ? (marks.dark.has(k) ? ' lvdark' : marks.dim.has(k) ? ' lvdim' : '') : marks.dark.has(k) ? ' dark' : '';
    return baseHexClass(h, k) + dark;
  };
  const hazardThreat = (() => { const id = drawerId ?? targetId; const c = id ? state.combatants[id] : undefined; return c && actor && c.side !== actor.side ? c.id : null; })();
  const hazard = useMemo(() => (hazardOn && state.status === 'active' ? hazardHexes(state, { actorId: active ? actorId : undefined, movable: movable.keys(), threatId: hazardThreat }) : null),
    [hazardOn, state, active, actorId, movable, hazardThreat]);
  const oaNotch = new Set((moveAim?.pv.opportunity ?? []).flatMap((o) => (o.at ? [hexKey(o.at)] : [])));
  const shoveTo = mode === 'shove' && actor && targetId && state.combatants[targetId] ? shoveHex(actor, state.combatants[targetId] as Combatant, state) : null;
  const baseHexClass = (h: Offset, k: string) => {
    if (areaKeys.has(k) || (shoveTo && sameHex(shoveTo, h))) return 'hx area';
    if (oaNotch.has(k)) return 'hx oa-notch';
    if ((moveAim && sameHex(moveAim.to, h)) || (fireAim && sameHex(fireAim, h))) return 'hx move aimed';
    if (targeting && pickHexes.has(k)) return 'hx pick';
    if (freeFireKeys.has(k)) return 'hx aimable';
    if (aimKeys) return aimKeys.has(k) ? 'hx aimable' : 'hx dim';
    if (mode === 'erupt') return 'hx aimable';
    if ((mode === 'summon' || mode === 'teleport' || mode === 'steer' || mode === 'followHex' || mode === 'sphere' || mode === 'shift' || mode === 'pickHex') && summonKeys.has(k)) return 'hx summon';
    if (mode === 'attack' && gm.gate?.state === 'closed' && sameHex(gm.gate.at, h)) return 'hx gate-target';
    if (marks.warn.has(k)) return 'hx warn';
    if (zoneKeys.has(k)) return 'hx zone';
    if (kendiGovde.has(k)) return 'hx';
    if (movable.has(k)) return movable.get(k) === 1 ? 'hx move' : 'hx move far';
    if (climbKeys.has(k)) return 'hx jump climb';
    if (jumpKeys.has(k)) return jumpRisks.has(k) ? 'hx jump risky' : 'hx jump';
    return 'hx';
  };

  // Yüzen eylem menüsü
  const hideReason = actor ? hideBlockReason(state, actor) : null;
  // Saklanma bölgeleri (Görev K): boşta ulaşılabilir ve gizlenilebilir yerler; "göster" açıkken bütün yerler
  // (ulaşılamayan ya da düşmanın gözü önündekiler soluk).
  // Eylem düğmeleri (Görev F): o an yapılamayan pasif (aria-disabled, tıklanmaz, açıklamada nedeni);
  // karakterin hiç yapamayacağı (büyüsüz karakterde Büyü, Fighter olmayanda Atılım/İkinci Soluk) hiç gösterilmez.
  const B = t().battle;
  const Y = B.why;
  const N = B.label;
  // Görev B93: Divine Spark menüde üç seçenek (iyileştir, Necrotic, Radiant); SRD 5.2.1 s. 37 seçim oyuncunun.
  const sparkItems = <T extends { key: string; label: string; act: () => void }>(f: UsableFeature, item: T): T[] => (f.effect.kind !== 'divineSpark' ? [item]
    : ['heal', ...f.effect.types].map((ch) => ({ ...item, key: `${f.key}:${ch}`, label: `${item.label}: ${N.sparkChoice(ch)}`,
      act: () => { reset(); setFeatureKey(f.key); setFeatureChoice(ch); setMode('feature'); setMenuOpen(false); } })));
  // Kuyruk K58 G2: motorun gerekçesi seçili dile (data/neden-metinleri.json).
  const why = (cmd: Command) => (actor ? loc(economyBlock(state, actor, cmd)) : Y.notYourTurn);
  /** Kuyruk K68b: motorun reddi (zar atmadan deneme; düğmeyi kapatmak ve nedenini ipucunda göstermek için). */
  const tryWhy = (cmd: Command): string | null => { const r = execute(state, cmd, contextFor(state, actorId), () => 0.5); return r.ok ? null : r.error; };
  const blocked = (cmd: Command) => why(cmd) !== null;
  const bonusCmd = (type: 'hide' | 'dash' | 'disengage'): Command => ({ type, actorId, bonus: actor ? preferBonus(actor, type) : false });
  const canAttack = actor ? !actor.economy.action || actor.economy.attacksLeft > 0 : false;
  // Menzildeki uygun hedefler (motorda zarsız denenerek); menü açıkken hesaplanır.
  const menuShown = active && !!actor && menuOpen && mode === 'idle' && !optionsOpen;
  const reach = useMemo(() => {
    const none = { attack: 0, shove: 0, help: 0, stabilize: 0, followup: 0 };
    if (!menuShown || !actor) return none;
    const ctx = contextFor(state, actorId);
    const tryOn = (cmd: (id: string) => Command, own = false) => Object.values(state.combatants)
      .filter((c) => (own || c.side !== actor.side) && c.id !== actorId && execute(state, cmd(c.id), ctx, () => 0.5).ok).length;
    return {
      attack: attackTargets(state, actorId).length,
      shove: tryOn((id) => ({ type: 'shove', actorId, targetId: id, effect: 'prone' })),
      help: tryOn((id) => ({ type: 'help', actorId, targetId: id })),
      stabilize: Object.values(state.combatants).some((c) => c.life === 'dying' || c.knockedOut) ? tryOn((id) => ({ type: 'stabilize', actorId, targetId: id }), true) : 0,
      followup: actor.concentration || actor.effects?.some((e) => e.held) ? tryOn((id) => ({ type: 'spell_followup', actorId, targetId: id }), true) : 0,
    };
  }, [state, actorId, menuShown]);
  const firstStart = session.events[0]?.type === 'battle_started' ? session.events[0].state.combatants[actorId] : undefined;
  const hasFeature = (k: string) => (firstStart?.resources[k] ?? actor?.resources[k] ?? 0) > 0;
  type Item = MenuItem;
  // Görev DOKUNMA: baygın ya da Incapacitated: yapılamayan her öğe nedeniyle pasif, rozetler sönük, "Turu bitir" önde.
  const engel = active ? eylemEngeli(state, actor) : null;
  const speedZero = actor && hasSpeedZero(actor.conditions) ? Y.speedZero : null;
  const moveItems: Item[] = actor ? [
    { key: 'walk', label: N.walk,
      reason: speedZero ?? (actor.movementUsed >= speedHexes(actor, state) ? Y.moveDone : movable.size === 0 ? Y.noFreeHex : undefined),
      act: () => { reset(); setWalkAim(true); setMoveMenu(false); setMenuOpen(false); } },
    { key: 'dash', label: N.dash, reason: why(bonusCmd('dash')) ?? undefined, act: () => { run(bonusCmd('dash')); setMoveMenu(false); } },
    { key: 'disengage', label: N.disengage, reason: why(bonusCmd('disengage')) ?? undefined, act: () => { run(bonusCmd('disengage')); setMoveMenu(false); } },
    { key: 'back', label: N.back, act: () => setMoveMenu(false) },
  ] : [];
  // Görev ARAYUZ-SADE-5 (yalnız arayüz): bağlam satırının "başlatıcıları" (duvar dibinde tırman, yerden uç/kaz/dal, yerinde zıpla,
  // Levitate'i başlat; silah bırak, kitap, yerden al) ilk görünümde açık değil: Hareket (`vert-`) ve Eşya (`held-`) alt menülerinde.
  // Aynı komutlar; süren durumun düğmeleri (havada, duvarda, yer altında, batıkken) satırda kalır. Yapılamayan öğe alt menüde gizlenir.
  const ctxItems: Item[] = !active ? [] : contextStarters(state, actor).map((c) => ({ key: c.key, label: c.label,
    ...(c.check ? { reason: loc(tryWhy(c.cmd)) ?? undefined } : {}), ...(c.tip ? { tip: c.tip } : {}), act: () => run(c.cmd) }));
  // SD2: büyü kullanılabilir mi (slot, eylem, sessizlik/zırh, bulut tavanı, oyunda çalışıyor); Büyü balonunda yalnız kullanılabilirler görünür.
  const spellInfo = (sp: Spell) => {
    const slot = hasSlotFor(actor as Combatant, sp);
    // Kuyruk K68b: Call Lightning alçak tavanda yapılamaz.
    const why = economyBlock(state, actor as Combatant, { type: 'cast_spell', actorId, spellName: sp.name })
      ?? ((cl) => (cl ? cloudCastProblem(state, actor as Combatant, sp, cl) : null))(mechanicsAt(state, sp).cloud);
    // Görev B1 (kuyruk 14): eğitimsiz zırh / sessizlik.
    const barred = castBarrierKind(state, actor as Combatant, sp);
    // SD7: tamamen savaş dışı büyü (etkisi yok) savaş menüsünde görünmez.
    const hidden = offCombatOnly(sp, mechanicsAt(state, sp));
    // SD13: Sessizlik alanındaki sözlü büyü menüde gri satır (V vurgulu, nedeni yazılı); başka nedenle yapılamayan yine görünmez.
    const base = slot && why === null && !hidden;
    return { slot, why, barred, usable: base && barred === null, silenced: base && barred === 'silence' };
  };
  const spellReason = !actor ? undefined : !actor.spellNames.length ? Y.noCaster
    : spellMenu(actor).some(({ spell: sp }) => spellInfo(sp).usable) ? undefined : Y.noSpell;
  const attackReason = !canAttack ? Y.attackUsed : reach.attack === 0 ? Y.noAttackTarget : undefined;
  const mainItems: Item[] = actor ? [
    { key: 'move', label: N.move,
      reason: moveItems.slice(0, 3).every((m) => m.reason) ? (speedZero ?? Y.cantMove) : undefined,
      act: () => setMoveMenu(true) },
    ...(ruleOf(state, 'lavJump') ? [{ key: 'jump', label: N.jump,
      reason: actor.movementUsed > 0 ? Y.jumpWalked : islandJumps.length === 0 ? Y.noIsland : undefined,
      act: () => { reset(); setMode('jump'); setMenuOpen(false); } }] : []),
    { key: 'attack', label: N.attack, reason: attackReason, act: () => { reset(); setMode('attack'); setMenuOpen(false); } },
    // Yan el ek saldırısı (Light): Attack eyleminde Light silahla saldırdıktan sonra; Nick varsa bonus eylem harcamaz.
    ...(actor.offHandOption ? [{ key: 'offhand', label: actor.nickOffhand ? N.offhandNick : N.offhand,
      reason: offhandProblem(actor) ?? why({ type: 'offhand_attack', actorId, targetId: '' }) ?? undefined,
      act: () => { reset(); setMode('offhand'); setMenuOpen(false); } }] : []),
    ...(actor.spellNames.length > 0 ? [{ key: 'spell', label: N.spell, reason: spellReason, act: () => { reset(); setMode('spells'); setMenuOpen(false); } }] : []),
    // Görev B93: Divine Intervention: herhangi bir Cleric büyüsü (≤ 5), hazırlanmamış olsa da, slotsuz.
    ...(anyListActor(state, actor) ? [{ key: 'divine-intervention', label: N.anyListSpell, act: () => { reset(); setDiMode(true); setSlotPick(FREE_SLOT); setMode('spells'); setMenuOpen(false); } }] : []),
    // Alan eylemleri (Görev R4): nefes, koni/çizgi saldırıları, Dragonborn Breath Weapon.
    ...(state.map && (areaAttacksOf(actor).length > 0 || breathOf(actor)) ? [{ key: 'area', label: t().area.menu,
      act: () => { reset(); setMode('areas'); setMenuOpen(false); } }] : []),
    { key: 'hide', label: N.hide, reason: hideReason ?? undefined, act: () => run(bonusCmd('hide')) },
    { key: 'shove', label: N.shove,
      reason: !canAttack ? Y.attackUsed : why({ type: 'shove', actorId, targetId: '', effect: 'prone' })
        ?? (reach.shove === 0 ? Y.noShoveTarget : undefined),
      act: () => { reset(); setMode('shove'); setMenuOpen(false); } },
    { key: 'dodge', label: N.dodge, reason: why({ type: 'dodge', actorId }) ?? undefined, act: () => run({ type: 'dodge', actorId }) },
    // Hazırla (Ready, sürüm 90; SRD 5.2.1 s.186–187): tetik + yanıt paneli.
    ...(state.map && readyOn(state) ? [{ key: 'ready', label: t().readyUi.menu,
      reason: why({ type: 'ready', actorId, trigger: READY_DRAFT.trigger, response: { kind: 'move', to: actor.pos ?? { col: 0, row: 0 } } }) ?? undefined,
      act: () => { reset(); setReadyDraft({ ...READY_DRAFT, ...(actor.weaponOptions[0] ? { weapon: actor.weaponOptions[0].label } : actor.attacks.length ? { attackIndex: 0 } : {}) }); setMode('ready'); setMenuOpen(false); } }] : []),
    { key: 'help', label: N.help, reason: why({ type: 'help', actorId, targetId: '' }) ?? (reach.help === 0 ? Y.noAdjEnemy : undefined),
      act: () => { reset(); setMode('help'); setMenuOpen(false); } },
    // Görev BECERI-SRD (144+; SRD 5.2.1 Help "Assist an Ability Check"): yetkin olunan kapsamdaki beceri/alet ve 5 ft içinde uygun
    // dost varken; dost seçilince sonraki o kontrolünde avantaj (motorda denenerek).
    ...(beceriSrdOn(state) ? HELP_CHECK_KEYS.filter((k) => proficientIn(actor, k) && Object.values(state.combatants)
      .some((c) => c.id !== actorId && c.side === actor.side && execute(state, { type: 'help', actorId, targetId: c.id, skill: k }, contextFor(state, actorId), () => 0.5).ok))
      .map((k) => ({ key: `helpCheck-${k}`, label: N.helpCheck(helpKeyName(k)), reason: why({ type: 'help', actorId, targetId: '', skill: k }) ?? undefined,
        act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'help', actorId, targetId: id, skill: k }) }); setMode('pick'); setMenuOpen(false); } })) : []),
    // GENEL96 A15 (SRD 5.2.1 s. 18): ölmekte olanı stabilize et (eylem, DC 10 WIS (Medicine)); yalnız ölmekte olan varken.
    ...(Object.values(state.combatants).some((c) => c.life === 'dying') ? [{ key: 'stabilize', label: N.stabilize,
      reason: reach.stabilize === 0 ? Y.noDying : undefined,
      act: () => { reset(); setMode('stabilize'); setMenuOpen(false); } }] : []),
    // Kuyruk 43: sarf eşyaları (iksir; bonus eylem, kendine ya da 5 ft içindeki dosta).
    ...consumablesOf(actor).map((it) => ({ key: `item-${it.id}`, label: it.name, hak: B.menuOzet.adet(it.count),
      reason: why({ type: 'use_item', actorId, itemId: it.id, targetId: actorId }) ?? undefined,
      act: () => { reset(); setItemPick(it.id); setMode('item'); setMenuOpen(false); } })),
    // Kuyruk 41b: Dikkat dağıt (uyuyan/habersiz grup ya da gizli parti üyesi olan haritalarda: hapishane, sızma).
    ...(state.map && ((state.groups ?? []).length > 0 || Object.values(state.combatants).some((c) => c.side === actor.side && c.hidden)) ? [{ key: 'distract', label: N.distract,
      reason: why({ type: 'distract', actorId, at: actor.pos ?? { col: 0, row: 0 } }) ?? undefined,
      act: () => { reset(); setMode('distract'); setMenuOpen(false); } }] : []),
    // Görev S2: bitişik kapı, masa ya da mangal.
    ...((state.map?.objects ?? []).some((o) => actor.pos && adjacentFt(nesneUzak166(state, actor, o), state) && !concealed(state, o) && objectCommand(state, actor, o)) ? [{ key: 'object', label: N.object,
      act: () => { reset(); setMode('object'); setMenuOpen(false); } }] : []),
    // A1: bitişik hafif/orta hareketli nesneyi fırlat (eylem; Game Master anahtarı "Nesne hareketi").
    ...((state.map?.objects ?? []).some((o) => !concealed(state, o) && !throwProblem(state, actor, o)) ? [{ key: 'throwObject', label: N.throwObject,
      reason: ((o) => (o ? why({ type: 'object_use', actorId, objectId: o.id, action: 'throw', to: o.at }) ?? undefined : undefined))((state.map?.objects ?? []).find((x) => !throwProblem(state, actor, x))),
      act: () => { reset(); setMode('throwObj'); setMenuOpen(false); } }] : []),
    { key: 'search', label: N.search, reason: why({ type: 'search', actorId }) ?? undefined, act: () => run({ type: 'search', actorId }) },
    // Görev KALE-GECE-KAPISI (128): kepenk, kilit, köprüyü tut (yalnız kapılı haritada, yakınında).
    ...gateActionsFor(state, actor).map((g) => {
      const K = t().kapi;
      const cmd: Command = g.kind === 'lift' ? { type: 'gate_lift', actorId } : g.kind === 'pick' ? { type: 'gate_pick', actorId }
        : { type: 'bridge_catch', actorId, on: g.kind === 'catch' };
      const key = g.kind === 'lift' ? 'gate_lift' : g.kind === 'pick' ? 'gate_pick' : 'bridge_catch';
      return { key, label: K[g.kind], reason: (g.why ? K.why[g.why] : null) ?? why(cmd) ?? undefined, act: () => run(cmd) };
    }),
    ...(actor.conditions.includes('Prone') ? [{ key: 'stand', label: N.stand, reason: standUpProblem(actor, state) ?? undefined,
      act: () => run({ type: 'stand_up', actorId }) }] : []),
    // KARAR101 (101+; SRD Dropping Prone): eylemsiz, hızsız yere yat.
    ...(karar101On(state) && !actor.conditions.includes('Prone') ? [{ key: 'drop_prone', label: N.dropProne, reason: why({ type: 'drop_prone', actorId }) ?? undefined,
      act: () => run({ type: 'drop_prone', actorId }) }] : []),
    ...(actor.grapple ? [{ key: 'escape_grapple', label: N.escapeGrapple, reason: why({ type: 'escape_grapple', actorId }) ?? undefined,
      act: () => run({ type: 'escape_grapple', actorId }) }] : []),
    // KARAR101 (101+): tutulan yakalamayı bırak (eylemsiz) ve kalkan tak/çıkar (Utilize).
    ...(karar101On(state) ? heldBy(state, actor).map((h) => ({ key: 'release_grapple', label: N.releaseGrapple(h.name), reason: why({ type: 'release_grapple', actorId, targetId: h.id }) ?? undefined,
      act: () => run({ type: 'release_grapple', actorId, targetId: h.id }) })) : []),
    ...(karar101On(state) && actor.shieldAc !== undefined ? [{ key: 'shield_toggle', label: actor.shieldOff ? N.shieldOn : N.shieldOff, reason: why({ type: 'shield_toggle', actorId }) ?? undefined,
      act: () => run({ type: 'shield_toggle', actorId }) }] : []),
    ...(saplandi(state, actor) ? [{ key: 'escape', label: N.escape, reason: why({ type: 'escape', actorId }) ?? undefined, act: () => run({ type: 'escape', actorId }) }] : []),
    // CILA: büyünün tuttuğu yaratık (Entangle, Web) eylemle Athletics kontrolüyle kurtulur.
    // Görev TE99: yanan yaratık (Alchemist's Fire, 99+) aynı düğmeyle eylem harcayıp Prone olarak söndürür.
    ...(!saplandi(state, actor) && actor.effects?.some((e) => e.escapeCheck || e.ongoing?.extinguish) ? [{ key: 'escapeSpell', label: isBuried(actor) ? B.k66.escapeRubble : actor.effects?.some((e) => e.ongoing?.extinguish) ? N.extinguish : N.escapeSpell, reason: why({ type: 'escape', actorId }) ?? undefined, act: () => run({ type: 'escape', actorId }) }] : []),
    ...(actor.pos && Object.values(state.combatants).some((c) => c.side === actor.side && c.id !== actor.id && c.pos && actor.pos
      && saplandi(state, c) && cekmeyeBitisik(state, actor, c))
      ? [{ key: 'pull', label: N.pull, reason: why({ type: 'pull', actorId, targetId: '' }) ?? undefined, act: () => { reset(); setMode('pull'); setMenuOpen(false); } }] : []),
    ...(hasFeature('actionSurge') ? [{ key: 'surge', label: N.surge,
      reason: resourceLeft(actor, 'actionSurge') <= 0 ? Y.surgeUsed : actor.economy.surged ? Y.surgeTurn
        : !actor.economy.action || actor.economy.attacksLeft > 0 ? Y.surgeFirst : undefined,
      act: () => run({ type: 'action_surge', actorId }) }] : []),
    // CILA: bonus eylemle taşınan çağrı (Flaming Sphere, ruh sürüsü).
    ...(steerableSummon(state, actor) ? [{ key: 'steer', label: N.steer, reason: actor.economy.bonus ? Y.steerBonus : undefined,
      act: () => { reset(); setMode('steer'); setMenuOpen(false); } }] : []),
    // CILA: Haste'in ek eylemi (eylem kullanıldıktan sonra; tek saldırı, Dash, Disengage, Hide).
    ...(actor.effects?.some((e) => e.extraAction) ? [{ key: 'haste', label: N.haste,
      reason: actor.economy.hasteUsed ? Y.hasteUsed : !actor.economy.action || actor.economy.attacksLeft > 0 ? Y.surgeFirst : undefined,
      act: () => run({ type: 'haste_action', actorId }) }] : []),
    // Görev B95-B: Tactical Shift'li Fighter tam canda da Second Wind'i kaymak için kullanabilir (SRD 5.2.1 s. 48).
    ...(hasFeature('secondWind') ? [{ key: 'wind', label: N.wind,
      reason: resourceLeft(actor, 'secondWind') <= 0 ? Y.windNone : why({ type: 'second_wind', actorId }) ?? (actor.hp >= actor.maxHp && !actor.traits?.includes('tactical-shift') ? Y.hpFull : undefined),
      act: () => run({ type: 'second_wind', actorId }) }] : []),
    // Barbarian: Rage (bonus eylem; sürüyorsa bir tur uzatır) ve Reckless Attack (turun ilk saldırısından önce).
    ...(actor.rageDamage ? [{ key: 'rage', label: actor.rage ? N.rageExtend : N.rage,
      reason: rageProblem(actor) ?? why({ type: 'rage', actorId }) ?? (actor.rage?.refreshed ? Y.rageRefreshed : undefined),
      act: () => run({ type: 'rage', actorId }) }] : []),
    ...(actor.canReckless ? [{ key: 'reckless', label: N.reckless, reason: recklessProblem(actor) ?? undefined,
      act: () => run({ type: 'reckless', actorId }) }] : []),
    // Kuyruk 18 H4: kat merdiveni (merdivendeki parti üyesi; bütün parti öbür kata).
    ...(floorLinkOf(state) && actor.side === 'party' && !actor.summon ? [{ key: 'floor', label: N.floor, reason: changeFloorProblem(state, actor) ?? why({ type: 'change_floor', actorId }) ?? undefined,
      act: () => run({ type: 'change_floor', actorId }) }] : []),
    // Kuyruk K64a: ele geçiren bedeni bırakır (bonus eylem; aktör beden ya da bedendeki ele geçiren).
    ...(activePossession(actor) || actor.possessing ? [{ key: 'unpossess', label: B.k64.leave, reason: why({ type: 'possession_leave', actorId }) ?? undefined,
      act: () => run({ type: 'possession_leave', actorId }) }] : []),
    // Görev F: Steady Aim (Rogue) ve Horde Breaker (Hunter).
    ...(hasTrait(actor, 'steady-aim') ? [{ key: 'steady', label: N.steady, reason: why({ type: 'steady_aim', actorId }) ?? undefined,
      act: () => run({ type: 'steady_aim', actorId }) }] : []),
    ...(hasTrait(actor, 'horde-breaker') ? [{ key: 'horde', label: N.horde,
      reason: usedThisTurn(state, actor, 'horde-breaker') ? Y.surgeTurn : !actor.economy.lastTargetId ? Y.noTarget : undefined,
      act: () => { reset(); setMode('horde'); setMenuOpen(false); } }] : []),
    // Monk (veriden): bonus Unarmed Strike / Flurry vuruşu (hedef seçer), Focus eylemleri, Stunning Strike (vurulan hedefe).
    ...(actor.bonusStrike ? [{ key: 'strike', label: (actor.economy.flurryLeft ?? 0) > 0 ? N.flurryStrike(actor.economy.flurryLeft ?? 0) : N.bonusStrike,
      reason: why({ type: 'bonus_strike', actorId, targetId: '' }) ?? undefined,
      act: () => { reset(); setMode('strike'); setMenuOpen(false); } }] : []),
    // Görev UC-ALT-SINIF (Glargin): Attack eyleminden sonra bonus eylemle bir Aç El vuruşu.
    ...(!actor.bonusStrike && acElVurusu(state, actor) ? [{ key: 'ac-el', label: acElEtiketi(N.acEl, acElDurumu(state, actor, acElVurusu(state, actor) as AttackOption)),
      reason: why({ type: 'bonus_strike', actorId, targetId: '' }) ?? undefined,
      act: () => { reset(); setMode('strike'); setMenuOpen(false); } }] : []),
    ...(actor.focusActions ?? []).map((a) => ({ key: a.id, label: N.focusName[a.id] ?? a.name,
      reason: focusActionProblem(actor, a.id) ?? why({ type: 'focus_action', actorId, action: a.id }) ?? undefined,
      act: () => run({ type: 'focus_action', actorId, action: a.id }) })),
    ...(actor.stunning ? [{ key: 'stunning', label: N.stunning,
      reason: stunningProblem(actor, undefined) ?? undefined,
      act: () => run({ type: 'stunning_strike', actorId, targetId: actor.economy.meleeHit?.targetId ?? '' }) }] : []),
    // Görev WARLOCK: Eldritch Smite (bu tur pact silahı isabetinden sonra, Pact slotu).
    ...(actor.traits?.includes('eldritch-smite') ? [{ key: 'eldritch-smite', label: N.eldritchSmite,
      reason: eldritchSmiteProblem(state, actor) ?? undefined, act: () => run({ type: 'eldritch_smite', actorId }) }] : []),
    // Görev SORCERER: Font of Magic (en düşük dolu slot → puan; puanla alınabilen en yüksek slot).
    ...(actor.resources.sorceryPoints !== undefined ? ((): Item[] => {
      const low = actor.spellSlots.findIndex((n) => n > 0) + 1;
      const make = [5, 4, 3, 2, 1].find((l) => !why({ type: 'font_of_magic', actorId, mode: 'toSlot', level: l })) ?? 1;
      return [
        { key: 'font-points', label: N.fontToPoints(low || 1), reason: low === 0 ? Y.noSlot : why({ type: 'font_of_magic', actorId, mode: 'toPoints', level: low }) ?? undefined,
          act: () => run({ type: 'font_of_magic', actorId, mode: 'toPoints', level: low }) },
        { key: 'font-slot', label: N.fontToSlot(make), reason: why({ type: 'font_of_magic', actorId, mode: 'toSlot', level: make }) ?? undefined,
          act: () => run({ type: 'font_of_magic', actorId, mode: 'toSlot', level: make }) },
      ];
    })() : []),
    // Sınıf özellikleri (veriden; Paladin: Lay On Hands hedef seçer, Sacred Weapon hemen).
    // Görev BOYUT-ALT-SINIF (193+): Elemental Kılık (element başına satır; hak ya da yer yoksa soluk, nedeniyle).
    ...(actor.shape ? [] : ekBicimler(monsters, actor).map((m) => ({ key: `shape-${m.id}`, label: N.shapeElemental[m.id] ?? N.shapeOn(m.name, m.cr),
      reason: why({ type: 'wild_shape', actorId, form: m.id }) ?? undefined, ...(actor.economy.bonus ? {} : { goster: true }), act: () => run({ type: 'wild_shape', actorId, form: m.id }) }))),
    // Görev DRUID: Wild Shape (biçim başına bir düğme; biçimdeyken bırak) ve Wild Resurgence.
    ...(wildShapeFeature(actor) ? (actor.shape
      ? [{ key: 'shape-off', label: N.shapeOff(actor.shape.name), reason: why({ type: 'wild_shape', actorId }) ?? undefined, act: () => run({ type: 'wild_shape', actorId }) },
        // KUCUK-MOTOR 3 (202+): biçimdeyken hak harcamadan başka biçime (Kılıktan Kılığa).
        ...availableForms(monsters, actor, state.kuralSurumu ?? 1).filter((m) => m.id !== actor.shape?.form && bedelsizGecis(actor, m.id)).map((m) => ({ key: `shape-${m.id}`, label: N.shapeOn(isFusionForm(m.id) ? `${m.name} (${N.shapeFusion})` : m.name, m.cr),
          reason: why({ type: 'wild_shape', actorId, form: m.id }) ?? undefined, ...(!actor.economy.bonus && bicimSigmaz(state, actor, m) ? { goster: true } : {}), act: () => run({ type: 'wild_shape', actorId, form: m.id }) }))]
      : availableForms(monsters, actor, state.kuralSurumu ?? 1).map((m) => ({ key: `shape-${m.id}`, label: N.shapeOn(isFusionForm(m.id) ? `${m.name} (${N.shapeFusion})` : m.name, m.cr),
        reason: why({ type: 'wild_shape', actorId, form: m.id }) ?? undefined,
        // Görev BOYUT-ALT-SINIF (193+): gövdesi buraya sığmayan biçim gizlenmez, nedeni yazar.
        ...(!actor.economy.bonus && bicimSigmaz(state, actor, m) ? { goster: true } : {}), act: () => run({ type: 'wild_shape', actorId, form: m.id }) }))) : []),
    // Biçimdeyken yuva harcayan güç (Yırtıcı Biçim): dolu yuva seviyesi başına satır.
    ...(actor.features ?? []).flatMap((f) => { const zar = yuvaZari(actor, f.key); return !zar || !actor.shape ? [] : actor.spellSlots.flatMap((n, i) => (n <= 0 ? [] : [{ key: `${f.key}-${i + 1}`, label: N.slotHeal(i + 1, yuvaKat(zar, i + 1)),
      reason: why({ type: 'use_feature', actorId, feature: f.key, amount: i + 1 }) ?? undefined, act: () => run({ type: 'use_feature', actorId, feature: f.key, amount: i + 1 }) }])); }),
    ...(actor.traits?.includes('wild-resurgence') ? [
      { key: 'resurge-shape', label: N.resurgeShape, reason: why({ type: 'wild_resurgence', actorId, mode: 'toShape' }) ?? undefined, act: () => run({ type: 'wild_resurgence', actorId, mode: 'toShape' }) },
      { key: 'resurge-slot', label: N.resurgeSlot, reason: why({ type: 'wild_resurgence', actorId, mode: 'toSlot' }) ?? undefined, act: () => run({ type: 'wild_resurgence', actorId, mode: 'toSlot' }) },
    ] : []),
    // Kuyruk 19 (11–20): Nature Magician: Wild Shape kullanımları → tek slot (kullanım başına 2 seviye).
    ...(actor.traits?.includes('nature-magician') && globalRule(state, 'featuresK19') ? [1, 2, 3, 4].map((n) => ({ key: `magician-${n}`, label: N.natureMagician(n, Math.min(9, 2 * n)),
      reason: why({ type: 'wild_resurgence', actorId, mode: 'magician', uses: n }) ?? undefined, act: () => run({ type: 'wild_resurgence', actorId, mode: 'magician', uses: n }) })) : []),
    ...(actor.features ?? []).filter((f) => f.effect.kind !== 'wildShape' && !yuvaZari(actor, f.key)).flatMap((f) => sparkItems(f, (f.effect.kind === 'healPool' || f.effect.kind === 'divineSpark' || f.effect.kind === 'inspire' || f.effect.kind === 'leash' || f.effect.kind === 'celestialHeal' || f.effect.kind === 'karadulGaze' || featTargeted(f)
      ? { key: f.key, label: N.featureName[f.key] ?? motorText(f.name),
        // Kuyruk K50: hedefli imza eylemi hedef seçilene dek yalnız kaynak denetlenir.
        // Kuyruk P11: paket `ilham.kaynaksiz` kaynak bitince de ilham verir.
        reason: (f.resource && resourceLeft(actor, f.resource) <= 0 && !(f.effect.kind === 'inspire' && (ilhamOf(state, actor)?.kaynaksiz || inspirePayable(state, actor, f))) ? Y.poolEmpty : undefined) ?? (ikiFormEngeli(actor, f) ? motorText(ikiFormEngeli(actor, f) as string) : featTargeted(f) ? undefined : why({ type: 'use_feature', actorId, feature: f.key })) ?? undefined,
        // Görev HEX-TAKIM (214): zırhı giyilmeyen silahın gücü soluk durur, nedeni yazar.
        ...(!actor.economy[f.type === 'bonus' ? 'bonus' : 'action'] && ikiFormEngeli(actor, f) ? { goster: true } : {}),
        act: () => { reset(); setFeatureKey(f.key); setMode('feature'); setMenuOpen(false); } }
      : { key: f.key, label: karadulDugmeAdi(state, actor, f) ?? N.featureName[f.key] ?? motorText(f.name),
        // Görev UC-ALT-SINIF: Geri Kusma boş mideyle soluk durur, nedeni yazar (yönü denenmiş sayılır).
        reason: imzaAlani(f.key) && actor.pos ? why({ type: 'use_feature', actorId, feature: f.key, to: directionAims(actor.pos, 5, state)[0]!.aim }) ?? undefined
          : featHex(f) === 'hex' ? (f.resource && resourceLeft(actor, f.resource) <= 0 ? Y.poolEmpty : undefined)
          : featureProblem(state, actor, { feature: f.key }) ?? why({ type: 'use_feature', actorId, feature: f.key }) ?? undefined,
        // Görev BOYUT-GERCEK: Large Form'a (190+ paketin yalnız büyüten gücüne) yer yoksa öğe gizlenmez, nedeni yazar.
        ...(!actor.economy.bonus && (buyumeyeYerYok(state, actor, f) || boyutEngeli(state, actor, f) || karadulSigmaz(state, actor, f)) ? { goster: true } : {}),
        // CANAVAR-ESYA PR 2: harcanmış yuva yokken yuva geri veren eşyanın düğmesi soluk durur, nedeni yazar.
        ...(!actor.economy[f.type === 'bonus' ? 'bonus' : 'action'] && !(f.resource && resourceLeft(actor, f.resource) <= 0) && yuvaIadeEngeli(state, actor, f) ? { goster: true } : {}),
        // Görev HEX-TAKIM (214): zırhı giyilmeyen silahın düğmeleri soluk durur, nedeni yazar.
        ...(!actor.economy[f.type === 'bonus' ? 'bonus' : 'action'] && ikiFormEngeli(actor, f) ? { goster: true } : {}),
        ...(!actor.economy.action && imzaAlani(f.key) ? { goster: true } : {}),
        act: () => (imzaAlani(f.key)
          ? (reset(), setAreaAct({ kind: 'feature', key: f.key, label: motorText(f.name), spec: imzaAlani(f.key)! }), setAimHex(null), setAimPts([]), setMode('aim'), setMenuOpen(false))
          : f.effect.kind === 'sanctuary' || featHex(f) === 'hex'
          // Kuyruk 19 (11–20): Nature's Sanctuary küpünün merkezi (varken taşıma) altıgenle seçilir.
          ? (reset(), setPickHexCmd({ make: (h) => ({ type: 'use_feature', actorId, feature: f.key, to: h }) }), setMode('pickHex'), setMenuOpen(false))
          : f.effect.kind === 'teleport' || f.effect.kind === 'landsAid' || f.effect.kind === 'blinkStep'
          ? (reset(), setFeatureKey(f.key), setMode('teleport'), setMenuOpen(false))
          : run({ type: 'use_feature', actorId, feature: f.key })) }))),
    // Görev KARAR104-KALAN A6 (104+): bu tur Unarmed Strike isabeti varken de titreşimi bitirme (Attack'in bir saldırısı).
    ...(actor.features ?? []).filter((f) => f.effect.kind === 'quiveringPalm' && palmEnding(state, 'end') && quiveringOf(state, actor).length > 0 && !!actor.economy.meleeHit)
      .map((f) => ({ key: `${f.key}-end`, label: N.quiveringEnd, reason: why({ type: 'use_feature', actorId, feature: f.key, choice: 'end' }) ?? undefined,
        act: () => run({ type: 'use_feature', actorId, feature: f.key, choice: 'end' }) })),
    // Görev BOYUT-GERCEK-2 (190+): Large Form eylemsiz bitirilir.
    ...(actor.features ?? []).filter((f) => formEndable(state, actor, f)).map((f) => ({ key: `${f.key}-end`, label: N.formEnd(N.featureName[f.key] ?? f.name), reason: why({ type: 'use_feature', actorId, feature: f.key, choice: 'end' }) ?? undefined,
      act: () => run({ type: 'use_feature', actorId, feature: f.key, choice: 'end' }) })),
    // Görev YOLDAS-DUDUK (215+): düdükle yoldaş çağır ya da geri al. Yapılamıyorsa soluk ve nedeniyle durur.
    ...(actor.duduk && !actor.yoldas ? [((y) => (y && y.hp > 0
      ? { key: 'companionRecall', label: t().duduk.geriAl(y.name), goster: true, reason: why({ type: 'recall_companion', actorId }) ?? undefined, act: () => run({ type: 'recall_companion', actorId }) }
      : { key: 'companionCall', label: t().duduk.cagir, goster: true, reason: cagirNedeni(state, actor) ?? undefined, act: () => { reset(); setCagirAcik(true); setMenuOpen(false); } }))(savastakiYoldas(state, actorId))] : []),
    // Kuyruk 19: Find Steed atının bonus eylemleri.
    ...steedActions(state, actor).map((k) => ({ key: `steed-${k}`, label: N.steed[k] ?? k, reason: actor.economy.bonus ? Y.steerBonus : undefined,
      act: () => { reset(); if (k === 'fey-step') { setPickHexCmd({ make: (h) => ({ type: 'steed_action', actorId, kind: k, to: h }) }); setMode('pickHex'); }
        else { setPickCmd({ make: (id) => ({ type: 'steed_action', actorId, kind: k, targetId: id }) }); setMode('pick'); } setMenuOpen(false); } })),
    // Kuyruk 19: Monk 18 Superior Defense (tur başında 3 Focus).
    ...(actor.traits?.includes('superior-defense') ? [{ key: 'superiorDefense', label: N.superiorDefense, reason: why({ type: 'superior_defense', actorId }) ?? undefined, act: () => run({ type: 'superior_defense', actorId }) }] : []),
    // Kuyruk 19 (SRD Mounted Combat): bin / in.
    ...(globalRule(state, 'srdK19') && !actor.riding && Object.values(state.combatants).some((m) => !mountProblem(state, actor, m.id))
      ? [{ key: 'mount', label: N.mount, act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'mount', actorId, mountId: id }) }); setMode('pick'); setMenuOpen(false); } }] : []),
    // Kuyruk MB6: uçabilen binici 5 ft adımlı irtifa seçer (`dismount.toFt`); uçamayan için seçici yok, havadaki binekten iner ve düşer.
    ...(actor.riding ? [{ key: 'dismount', label: N.dismount, reason: loc(tryWhy({ type: 'dismount', actorId })) ?? undefined,
      act: () => { reset(); setDismountFt(dismountOpts.defaultFt); setPickHexCmd({ make: (h) => ({ type: 'dismount', actorId, to: h }), dismount: true, hint: B.mb6.hint(dismountOpts.defaultFt) });
        setMode('pickHex'); setMenuOpen(false); } }] : []),
    // Görev MB6b: kontrollü bineğin Dash/Disengage/Dodge'u ve bonus eylemleri (komut `actorId` = binek; motor denetler).
    ...((() => {
      const ma = mountActions(state, actor);
      if (!ma) return [];
      const m = ma.mount;
      return ma.actions.map((a) => (a.saldiri !== undefined
        // Görev BINEK-DENIZ-HAVA: binek bağının bonus eylem saldırısı (Tazyikli Su): alan nişanıyla, sahibi binek.
        ? { key: 'mountSaldiri', label: B.mb6b.steed(m.attacks[a.saldiri]?.name ?? ''), cost: 'bonus' as const,
          reason: (sarjBekler(m, a.saldiri) ? t().area.recharge : loc(economyBlock(state, m, { type: 'monster_attack', actorId: m.id, targetId: '', attackIndex: a.saldiri }))) ?? undefined,
          act: () => { reset(); setAreaAct({ kind: 'monster', index: a.saldiri as number, by: m.id }); setMode('aim'); setMenuOpen(false); } }
        : a.cmd
        ? { key: `mount${a.key[0]?.toUpperCase()}${a.key.slice(1)}`, label: B.mb6b.act[a.key] ?? a.key, reason: loc(tryWhy(a.cmd)) ?? undefined, act: () => run(a.cmd as Command) }
        : { key: `mountSteed-${a.key}`, label: B.mb6b.steed(N.steed[a.key] ?? a.key), reason: m.economy.bonus ? Y.steerBonus : undefined,
          act: () => { reset(); if (a.key === 'fey-step') { setPickHexCmd({ make: (h) => ({ type: 'steed_action', actorId: m.id, kind: a.key as 'fey-step', to: h }) }); setMode('pickHex'); }
            else { setPickCmd({ make: (id) => ({ type: 'steed_action', actorId: m.id, kind: a.key as 'fell-glare', targetId: id }) }); setMode('pick'); } setMenuOpen(false); } }));
    })()),
    // Kuyruk MB6: binemeyen için neden satırı (uygun binek yoksa "Bin" düğmesi yerine kısa neden).
    ...(globalRule(state, 'srdK19') && !actor.riding && mountWhy ? [{ key: 'mountWhy', label: B.mb6.whyMount, reason: mountWhy, act: () => undefined }] : []),
    // Kuyruk K48: Moral tam modu: çökmüş dostu toparla (eylem; motorda denenerek).
    ...(actor.moralMax !== undefined && Object.values(state.combatants).some((c) => c.moralMax !== undefined && c.effects?.some((e) => e.id === 'moral:cokmus') && c.id !== actorId)
      ? [{ key: 'rally', label: t().view.moral.rally, reason: why({ type: 'moral_rally', actorId, targetId: Object.values(state.combatants).find((c) => c.id !== actorId && c.effects?.some((e) => e.id === 'moral:cokmus'))?.id ?? '' }) ?? undefined,
        act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'moral_rally', actorId, targetId: id }) }); setMode('pick'); setMenuOpen(false); } }] : []),
    // Kuyruk 19: Alert'in Initiative Swap'ı (1. tur, sırasını oynamamış dostla).
    ...(actor.traits?.includes('alert') && state.round === 1 && globalRule(state, 'featuresK19') && !actor.traitTurns?.['initiative-swap']
      ? [{ key: 'iswap', label: N.iswap, act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'initiative_swap', actorId, allyId: id }) }); setMode('pick'); setMenuOpen(false); } }] : []),
    // Kuyruk 19: serbest kayma (Tactical Shift, Withdraw).
    ...((actor.economy.shiftLeft ?? 0) > 0 ? [{ key: 'shift', label: N.shift(hexToFt(actor.economy.shiftLeft ?? 0, state)), act: () => { reset(); setMode('shift'); setMenuOpen(false); } }] : []),
    // Kuyruk 19: Pact of the Chain / Investment of the Chain Master / Gaze of Two Minds.
    ...(actor.traits?.includes('pact-of-the-chain') && Object.values(state.combatants).some((c) => c.summon?.by === actorId && c.summon.spellId === 'find-familiar' && !c.summon.gone && c.hp > 0)
      ? [{ key: 'famStrike', label: N.famStrike, reason: actor.economy.action && actor.economy.attacksLeft > 0 ? undefined : Y.noTarget,
        act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'familiar_strike', actorId, targetId: id }) }); setMode('pick'); setMenuOpen(false); } }] : []),
    ...(actor.traits?.includes('chain-master') ? [{ key: 'famOrder', label: N.famOrder, reason: why({ type: 'familiar_order', actorId }) ?? undefined, act: () => run({ type: 'familiar_order', actorId }) }] : []),
    ...(actor.traits?.includes('gaze-of-two-minds') ? [{ key: 'gaze', label: N.gaze, reason: actor.economy.bonus ? Y.steerBonus : undefined,
      act: () => { reset(); setPickCmd({ make: (id) => ({ type: 'gaze', actorId, targetId: id }) }); setMode('pick'); setMenuOpen(false); } }] : []),
    // Kuyruk 19: Animate Objects: bonus eylemle emir.
    ...(Object.values(state.combatants).some((c) => c.summon?.by === actorId && c.summon.commandBonus && !c.summon.gone && c.hp > 0)
      ? [{ key: 'commandSummons', label: N.commandSummons, reason: why({ type: 'command_summons', actorId }) ?? undefined, act: () => run({ type: 'command_summons', actorId }) }] : []),
    // Kuyruk 19: Resilient Sphere: içeriden yuvarla; bitişikteki küreyi kaldır/bırak.
    ...(actor.effects?.some((e) => e.sealed) && (state.kuralSurumu ?? 1) >= 16
      ? [{ key: 'sphereRoll', label: N.sphereRoll, act: () => { reset(); setMode('sphere'); setMenuOpen(false); } }] : []),
    ...Object.values(state.combatants).filter((c) => c.id !== actorId && c.pos && actor.pos && adjacentFt(uzak166(state, c, actor), state) && c.effects?.some((e) => e.sealed) && (state.kuralSurumu ?? 1) >= 16)
      .map((c) => { const mine = c.effects?.some((e) => e.sealed && e.carriedBy === actorId);
        return { key: `sphereCarry-${c.id}`, label: mine ? N.sphereDrop : N.sphereCarry, reason: why({ type: 'sphere_carry', actorId, targetId: c.id, drop: mine }) ?? undefined,
          act: () => run({ type: 'sphere_carry', actorId, targetId: c.id, drop: mine }) }; }),
    // Kuyruk 19: altıgen hedefli sürdürme (Tree Stride ağaçtan ağaca, Faithful Hound taşıma).
    ...(hexFollowKeys(state, actorId).length
      ? [{ key: 'followHex', label: N.moveHex, act: () => { reset(); setMode('followHex'); setMenuOpen(false); } }] : []),
    // Kuyruk K67b (sürüm 51): Dancing Lights'ın birden çok ışığı ayrı ayrı taşınır (ortak alan seçicisi).
    ...((mz) => (mz && danceMax(state, mz.spell) && mz.zone.hexes.length > 1
      ? [{ key: 'danceMove', label: B.k67.moveApart, reason: why({ type: 'spell_followup', actorId, targetId: actorId, targetHex: mz.zone.hexes[0] as Offset }) ?? undefined,
        act: () => { reset(); setAreaAct({ kind: 'danceMove', zoneId: mz.zone.id, count: mz.zone.hexes.length }); setMode('aim'); setMenuOpen(false); } }] : []))(movableZoneOf(state, actor)),
    // Kuyruk 19: süreli tekrarı olan bütün konsantrasyon büyüleri (Heat Metal, Call Lightning, Compulsion…) oyuncu menüsünde.
    ...(actor.concentration && (['Spiritual Weapon', "Hunter's Mark"].includes(actor.concentration.spell) || (!!spellOf(actor.concentration.spell)?.mechanics.repeat && spellOf(actor.concentration.spell)?.mechanics.repeat?.moveZoneFt === undefined) || !!spellOf(actor.concentration.spell)?.mechanics.endFunctions)
      ? [{ key: 'followup', label: actor.concentration.spell === "Hunter's Mark" ? N.mark : actor.concentration.spell === 'Spiritual Weapon' ? N.weapon : N.repeat,
        reason: why({ type: 'spell_followup', actorId, targetId: '' }) ?? (reach.followup === 0 ? Y.noTarget : undefined),
        act: () => { reset(); const sp = spellOf(actor.concentration?.spell ?? ''); if (sp?.mechanics.telekinesis && (state.kuralSurumu ?? 1) >= 16) { setSpell(sp); setTkTarget(null); setTkRepeat(true); setMode('tk'); } else setMode('followup'); setMenuOpen(false); } }] : []),
    // Kuyruk A6: elde tutulan büyü (Produce Flame: Magic eylemiyle fırlat).
    ...(actor.effects?.some((e) => e.held) && !(actor.concentration && spellOf(actor.concentration.spell)?.mechanics.repeat)
      ? [{ key: 'followup', label: N.repeat, reason: why({ type: 'spell_followup', actorId, targetId: '' }) ?? (reach.followup === 0 ? Y.noTarget : undefined),
        act: () => { reset(); setMode('followup'); setMenuOpen(false); } }] : []),
    // Kuyruk K62-ACIK: Delayed Blast Fireball boncuğu (bitişikte): dokun (DEX save) ya da dokunup fırlat (en çok 40 ft).
    ...touchableBeads(state, actor).flatMap((z) => [
      { key: `beadThrow-${z.id}`, label: B.k62.throwMenu(beadDice(z)), reason: why({ type: 'spell_followup', actorId, targetId: z.id, choice: 'bead' }) ?? undefined,
        act: () => { reset(); setAreaAct({ kind: 'bead', zoneId: z.id }); setMode('aim'); setMenuOpen(false); } },
      { key: `beadTouch-${z.id}`, label: B.k62.touchMenu(beadDice(z)), reason: why({ type: 'spell_followup', actorId, targetId: z.id, choice: 'bead' }) ?? undefined,
        act: () => run({ type: 'spell_followup', actorId, targetId: z.id, choice: 'bead' }) }]),
    // Kuyruk K66a (sürüm 50): Earthquake yarıklarını yerleştir (döküm turunda, ortak alan seçicisiyle).
    ...((fb) => (fb?.open && fb.placed < fb.count
      ? [{ key: 'fissure', label: B.k66.menu(fb.placed, fb.count), act: () => { reset(); setAreaAct({ kind: 'fissure', zoneId: fb.quake.id }); setChoicePick('fissure:4'); setMode('aim'); setMenuOpen(false); } }] : []))(fissureBudget(state, actor)),
    // Kuyruk K73b (sürüm 63+): gönüllü düşme (sur tepesi, kat kenarı/deliği, uçurum, duvarda bırakma).
    ...(dropPlans.length ? [{ key: 'drop', label: B.k73b.drop, act: () => { reset(); setPickHexCmd({ make: (h) => ({ type: 'jump_down', actorId: moverFor(state, actorId), to: h }), hint: B.k73b.dropHint, drop: true }); setMode('pickHex'); setMenuOpen(false); } }] : []),
    // Kuyruk K66a: yarıktan tırmanma (çift maliyet); hareket yetiyorsa çıkış altıgeni seçilir, yetmiyorsa yetebildiği kadar.
    ...(inFissure(state, actor) ? [{ key: 'fissureClimb', label: B.k66.climb(-(actor.altitudeFt ?? 0)), act: () => {
      const alt = actor.altitudeFt ?? 0;
      const left = speedHexes(actor, state) - actor.movementUsed;
      if (left >= dikeyHexes(-alt, 2, state) + 1) { reset(); setPickHexCmd({ make: (h) => ({ type: 'vertical_move', actorId, toFt: 0, to: h }), hint: B.k66.climbHint }); setMode('pickHex'); setMenuOpen(false); return; }
      run({ type: 'vertical_move', actorId, toFt: Math.min(-5, alt + dikeyFtWithin(left, 2, state)) });
    } }] : []),
    // Görev ALPHAZAR-RESTRAINED (yalnız arayüz): Game Master'ın yönettiği dalışlı canavar (`data/dalis.json`; Alphatain) için
    // "Dal" (bonus eylem, mevcut `dive` komutu). Yalnız Game Master bağlamı; yapılamıyorsa motorun nedeni.
    ...(contextFor(state, actorId).isGm && dalisSpec(state, actor)
      ? [{ key: 'dive', label: N.dive, cost: 'bonus' as const, reason: why({ type: 'dive', actorId }) ?? undefined,
        act: () => run({ type: 'dive', actorId }) }] : []),
    // Serüven öncesi (yalnız arayüz): canavar yetenekleri (`monster_ability`, mevcut komut): Wild Shape/Polymorph biçimi, çağrılan
    // yaratık ve Game Master canavarı. Seçili düşman hedefse o, değilse motorun varsayılanı (en yakın görünen düşman); `grant`
    // seçenekleri (Koş/Geri Çekil/Gizlen) ayrı düğme. Yetenek listesi motordan (`abilitiesOf`), hızlı eylem rozeti `cost`tan.
    ...abilitiesOf(state, actor).flatMap((a) => {
      const name = getLang() === 'en' ? a.en : a.tr;
      const foe = targetId && state.combatants[targetId]?.side !== actor.side ? targetId : undefined;
      // Görev OYUNCU-HEDEF-DOST: seçili dost hedef (kendisi değil) onaylı `crossSide` ile (yutma, çekme, hedefli yetenek).
      const ally = !foe && targetId && targetId !== actorId && state.combatants[targetId]?.side === actor.side ? targetId : undefined;
      // Görev KATALOG-GUC-TAM (109): Size Shift seçenekleri (şu anki boyut dışında).
      const opts: Array<string | undefined> = a.kind === 'resize' ? ['T', 'S', 'M', 'L', 'H', 'G'].filter((x) => x !== (actor.boyutAsil ?? actor.size))
        : a.kind === 'grant' && (a.grant?.length ?? 0) > 1 ? a.grant ?? []
          // Görev MAHSER-YOL-A PR2 (164+): Hellfire'ın bir Fireball'ı yerine geçebilen büyüler.
          : a.alternatif && (state.kuralSurumu ?? 1) >= 164 ? [undefined, ...a.alternatif.map((x) => x.spell)] : [undefined];
      return opts.map((opt): Item => {
        const plain: Command = { type: 'monster_ability', actorId, abilityId: a.id, ...(foe ? { targetId: foe } : {}), ...(opt ? { option: opt } : {}) };
        const crossCmd: Command | null = ally ? { type: 'monster_ability', actorId, abilityId: a.id, targetId: ally, crossSide: true, ...(opt ? { option: opt } : {}) } : null;
        const cmd = crossCmd && !why(crossCmd) ? crossCmd : plain;
        // Görev YOLDAS-SIGMA: Size Shift'te sığmayan boy gizlenmez, nedeniyle soluk durur; ad ve boylar iki dilde İngilizce.
        const boy = a.kind === 'resize';
        return { key: `mab-${a.id}${opt ? `-${opt}` : ''}`, label: boy ? N.mab(a.en, t().atolyeUi.sizes[opt ?? ''] ?? opt) : N.mab(name, opt ? N.mabOpt[opt] ?? opt : undefined), ...(boy ? { goster: true } : {}),
          reason: !abilityReady(actor, a) ? N.mabNotReady : why(cmd) ?? undefined, ...(a.cost === 'bonus' ? { cost: 'bonus' as const } : {}),
          act: () => (cmd === crossCmd ? confirmCross(`mab-${a.id}:${ally}`, 'ally', () => run(cmd)) : run(cmd)) };
      });
    }),
    ...ctxItems,
    { key: 'end', label: N.end, act: () => run({ type: 'end_turn', actorId }) },
  ] : [];
  // Kuyruk K64a: ele geçirilmiş beden yalnızca ele geçirenin temel eylemlerini, bedendeki ele geçiren yalnızca bırakmayı görür.
  const POSS_KEYS = ['move', 'jump', 'attack', 'area', 'hide', 'shove', 'dodge', 'help', 'search', 'stand', 'escape_grapple', 'escape', 'object', 'throwObject', 'pull', 'gate_lift', 'gate_pick', 'bridge_catch', 'unpossess', 'end'];
  // SD2: halka menü en çok 6 büyük düğme (Saldır, Hareket, Büyü, Özel, Eşya, Turu bitir); gerisi alt menülerde (`src/ui/actionMenu.ts`).
  // Üst düzey düğme yapılamıyorsa soluk kalır ve dokununca nedenini söyler; alt menüde yapılamayan öğe gizlenir.
  // Ele geçirilmiş bedende yalnız izinli anahtarlar (`POSS_KEYS`), ele geçirende yalnız Bırak ve Turu bitir (eski düz halka).
  const keep: Item[] = engelle(actor?.possessing ? mainItems.filter((i) => i.key === 'unpossess' || i.key === 'end')
    : actor && activePossession(actor) ? mainItems.filter((i) => POSS_KEYS.includes(i.key)) : mainItems, engel);
  const featType = new Map((actor?.features ?? []).map((f) => [f.key, f.type] as const));
  // Görev MENU-HASAR-HAK: hakkı olan güçte kalan / toplam; hakkı bitmiş güç gizlenmez ("Hak kalmadı").
  const menu = splitMenu((actor && active ? hakliOgeler(state, actor, keep) : keep).map((i) => ({ ...i, cost: i.cost ?? costOfKey(i.key, featType.get(i.key)) })));
  // SADE-5: bağlama özel dikey öğeler (`vert-`, yalnız ilgili durumda var) her zaman var olan "Yere yat"ın önünde (ilk sayfaya sığsın).
  const moveAll: Item[] = [...engelle(moveItems.filter((i) => i.key !== 'back'), engel), ...menu.move.filter((i) => i.key !== 'drop_prone'), ...menu.move.filter((i) => i.key === 'drop_prone')];
  const moveUsable = visible(moveAll);
  const specialGroups = activeSpecialGroups(menu);
  // Görev ARAYUZ-SADE-5: saklanma gözleri boşta kendiliğinden açılmaz (telefonda haritanın yarısını kaplıyordu). Görünür:
  // ≡ "Saklanma bölgelerini göster" (hepsi), tehlike katmanı açıkken ya da Gizlen düğmesine gelince / "Özel ▸ Diğer" açıkken
  // (gidilebilen altıgenler); Gizlen yapılamıyorsa dokunmak yine hepsini açar.
  const hideFocus = tip === 'hide' || (mode === 'special' && (specialTab && specialGroups.includes(specialTab as SpecialGroup) ? specialTab : specialGroups[0]) === 'other');
  const zones = useMemo(() => (active && actor && !actor.civilian && (showZones || hazardOn || hideFocus)
    ? hideZones(state, actor, movable.keys(), showZones) : []), [state, active, actor, movable, showZones, hazardOn, hideFocus]);
  const hasKey = (k: string) => keep.some((i) => i.key === k);
  const topItems: Item[] = !actor ? [] : engelle([
    ...(menu.top.attack ? [menu.top.attack] : []),
    { key: 'move', label: N.move, reason: moveUsable.length > 0 ? undefined : speedZero ?? Y.cantMove, act: () => { setMenuPage('move'); setMenuMore(0); } },
    { key: 'spell', label: N.spell, reason: hasKey('spell') ? spellReason : Y.noCaster,
      act: () => { reset(); setMode('spells'); setMenuOpen(false); } },
    { key: 'special', label: N.special, reason: specialGroups.length > 0 ? undefined : Y.noSpecial, act: () => { reset(); setMode('special'); setMenuOpen(false); } },
    { key: 'items', label: N.items, reason: visible(menu.items).length > 0 ? undefined : Y.noItems, act: () => { setMenuPage('items'); setMenuMore(0); } },
    ...(menu.top.end ? [menu.top.end] : []),
  ], engel);
  const withNav = (list: Item[]): Item[] => {
    const pg = pageOf(list, menuMore);
    return [...pg.shown, ...(pg.more ? [{ key: 'more', label: N.more, act: () => setMenuMore((n) => n + 1) }] : []),
      { key: 'back', label: N.back, act: () => { setMenuPage('top'); setMenuMore(0); } }];
  };
  const items: Item[] = actor?.possessing ? keep : menuPage === 'move' ? withNav(moveUsable) : menuPage === 'items' ? [] : topItems;
  const actorPx = actor?.pos ? px(actor.pos) : null;
  /** Görev DOKUNMA: telefonda sıradaki yaratık sol alttaki bildirimlerin altında kalıyorsa bildirimler haritanın üstüne çıkar. */
  const toastUstte = portrait && !!actorPx && actorPx.y > box.h - BILDIRIM_PAY_PX && actorPx.x < box.w * 0.6;
  const radial = actorPx ? radialLayout(actorPx, items.length, box, tokenR + BUTTON / 2 + 10, BUTTON) : [];
  // Görev SRD-KALAN: yan telefonda bilgi kutusu açık savaş menüsünün boş yanına.
  const bilgiYeri = !portrait && active && menuOpen && mode === 'idle' && !optionsOpen ? bilgiKutusuYeri(box, radial, BUTTON) : null;

  const target = targetId ? state.combatants[targetId] : undefined;
  // Görev MENU-HASAR-HAK: hedef seçilmeden önce silahların ya da seçilen büyünün özeti (dikey telefonda kapalı çekmecenin üstünde de).
  const [bilgi, setBilgi] = useState<{ kim: string; istek: KartIstegi } | null>(null);
  useEffect(() => setBilgi(null), [actorId, bitti]);
  const bilgiAc = (istek: KartIstegi) => setBilgi({ kim: actorId, istek });
  const hedefOncesi = (enCok?: number) => (active && actor && !target && !setup && (mode === 'attack' || ((mode === 'spell' || mode === 'effect') && spell))
    ? <HedefOncesi state={state} actor={actor} buyu={mode === 'attack' ? null : spell} slot={slotFields(slotPick)} secim={choicePick} onAc={bilgiAc} {...(enCok ? { enCok, onDaha: () => setSheet(true) } : {})} /> : null);
  const choices = active && target ? attackChoices(mode === 'spell' ? viewState : state, actorId, target.id)
    .filter((ch) => (mode === 'spell' && spell ? ch.id === `s-${spell.name}` : !isSpellChoice(ch))) : [];
  const modeHint: Record<Mode, string> = {
    idle: '', gmTrap: B.gm.surfaceTool.hint, gmSurface: B.gm.surfaceTool.hint, gmObject: B.gm.surfaceTool.hint, object: B.hint.object, attack: B.hint.attack, spells: B.hint.spells,
    spell: spell && (spell.area || spell.mechanics.zone) ? B.hint.spellArea(spell.name) : spell && freeHexAnyOn(state) && hexCastable(state, spell) ? B.hint.spellHex(spell.name) : B.hint.spell(spell?.name ?? ''), aim: areaFreeShape(state, areaAct, choicePick) ? B.k65.hint : B.hint.aim(actor && areaAct ? areaActSpec(alanSahibi ?? actor, areaAct)?.label ?? '' : ''),
    areas: t().area.pickHint,
    ready: t().readyUi.title, readyHex: t().readyUi.pickHint,
    pull: B.hint.pull, help: B.hint.help, stabilize: B.hint.stabilize, distract: B.hint.distract, item: B.hint.item, erupt: B.hint.erupt, offhand: B.hint.offhand, horde: B.hint.horde, feature: B.hint.feature, strike: actor && !actor.bonusStrike ? B.hint.acEl : B.hint.strike,
    effect: spell ? t().effects.hint(spell.name, effectTargetCount(spell, pickedLevel(actor, slotPick) ?? spell.level)) : '',
    summon: spell ? t().summons.hint(spell.name) : '',
    teleport: spell ? B.hint.teleport(spell.name, spell.mechanics.teleport?.rangeFt ?? 0)
      : ((f) => (f?.effect.kind === 'teleport' ? B.hint.teleport(f.name, f.effect.rangeFt) : ''))((actor?.features ?? []).find((x) => x.key === featureKey)),
    followup: B.hint.followup(actor?.concentration?.spell ?? ''),
    followHex: B.hint.followup(actor?.concentration?.spell ?? 'Faithful Hound'),
    tk: tkTarget ? B.hint.tkDest : B.hint.tkPick,
    sphere: B.hint.sphereRoll,
    shift: B.hint.shift,
    pick: B.hint.pickTarget,
    pickHex: pickHexCmd?.dismount ? (dismountOpts.picker ? B.mb6.hint(dismountFt ?? dismountOpts.defaultFt) : dismountOpts.fallWarning ? B.mb6.fallWarning : B.mb6.hint(dismountOpts.defaultFt)) : pickHexCmd?.hint ?? B.hint.shift,
    throwObj: B.hint.throwObject,
    shove: B.hint.shove,
    jump: B.hint.jump,
    steer: B.hint.steer,
    special: B.hint.special,
  };

  const stageNode = (
      <div className="mb-stage" data-testid="battle-stage" style={{ width: box.w, height: box.h }} {...cam.handlers}>
        {/* Katmanlar: harita görseli, hareketli efektler (Adım 10c), altıgenler ve jetonlar. Görsel düz
            <img>: yüklenemez ya da çözülemezse ekranda yazar (kara ekran yerine). */}
        <WorldLayer cam={cam}>
        {state.map && variant && (
          <img key={gateArt ?? variant.image} src={`${BASE}${gateArt ?? variant.image}`} alt="" aria-hidden="true" draggable={false}
            className={`layer map-art${state.map.mirrored ? ' mirrored' : ''}`}
            style={props.mapFilter && mapTint ? { filter: props.mapFilter } : undefined}
            onLoad={() => setArtError(null)}
            onError={() => { const img = gateArt ?? variant.image; setArtError(img); console.error(`Harita görseli yüklenemedi: ${BASE}${img}`); }} />
        )}
        {state.map && seyirci && (
          <Suspense fallback={null}>
            <SeyirciLayer seyirci={seyirci} oran={cam.world.w / cam.world.h} base={BASE} mirrored={state.map.mirrored}
              animate={seyirciAnimasyonu({ spriteAnim, reduceMotion, tabHidden })} />
          </Suspense>
        )}
        {state.map && variant && lavaFx && fxOn && spriteAnim && !reduceMotion && (
          <Suspense fallback={null}>
            <LavaLayer effect={lavaFx} image={variant.image} base={BASE} mirrored={state.map.mirrored} running={!tabHidden}
              filter={props.mapFilter && mapTint ? props.mapFilter : undefined} />
          </Suspense>
        )}
        {/* UNUTULANLAR-1 PR 2: görseldeki portal döner (Sütun Harabesi gecesi; veri `haritaSprite`). */}
        {state.map && variant && fxOn && spriteAnim && !reduceMotion && (
          <Suspense fallback={null}><HaritaSprite image={variant.image} base={BASE} mirrored={state.map.mirrored} running={!tabHidden} /></Suspense>
        )}
        {state.map && variant && (
          <Suspense fallback={null}>
            <EffectsLayer effects={canvasFx} tiles={state.map.tiles} mirrored={state.map.mirrored} enabled={fxOn} density={fxDensity} />
          </Suspense>
        )}
        {state.map?.weather && wMask !== 'none' && (
          <Suspense fallback={null}>
            <WeatherLayer weather={state.map.weather} base={BASE} animate={fxOn && spriteAnim && !reduceMotion && !tabHidden} strikes={strikes}
              win={cam.big ? { x: cam.cam.x * cam.k, y: cam.cam.y * cam.k, w: cam.screen.w, h: cam.screen.h } : null}
              mask={wMask ? { image: wMask, size: cam.big ? { w: cam.world.w * cam.k, h: cam.world.h * cam.k } : null } : null} />
          </Suspense>
        )}
        <svg viewBox={`0 0 ${cam.world.w} ${cam.world.h}`} width={cam.big ? cam.world.w * cam.k : box.w} height={cam.big ? cam.world.h * cam.k : box.h} overflow={cam.world.ust ? 'visible' : undefined} className={`layer${tabHidden || !spriteAnim ? ' sprites-paused' : ''}`} role="img" aria-label={B.mapLabel}>
          <defs>
            {/* Görev V2: ışık hüzmesi gradyanları (alttan yukarı solar; blur yok). */}
            {Object.entries(BEAM_COLORS).map(([kind, [color, alpha]]) => (
              <linearGradient key={kind} id={`beam-${kind}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor={color} stopOpacity={alpha} />
                <stop offset="0.4" stopColor={color} stopOpacity={alpha * 0.75} />
                <stop offset="1" stopColor={color} stopOpacity={0} />
              </linearGradient>
            ))}
            {/* SUZULME-GORUNUM: alçakta süzülen jetonun yumuşak gölgesi (ortası koyu, kenarı soluk). */}
            <radialGradient id="alcak-golge">
              <stop offset="0" stopOpacity={HAVADA.alcak.golge.koyu} />
              <stop offset="0.55" stopOpacity={HAVADA.alcak.golge.koyu * 0.8} />
              <stop offset="1" stopOpacity={0} />
            </radialGradient>
          </defs>
          {(cam.big ? cam.visibleHexes : allHexes()).map((h) => (
            <polygon key={hexKey(h)} points={hexPoints(h)} className={`${hexClass(h)}${infoHex && sameHex(infoHex, h) ? ' info' : ''}`} data-hex={hexKey(h)}
              onClick={() => onHex(h)} {...press(h)} />
          ))}
          {/* Kuyruk K58 G4: tehlike katmanı (tıklamayı engellemez). */}
          {hazard && [...hazard.entries()].map(([k, kinds]) => {
            const [c, r] = k.split(',').map(Number);
            return <polygon key={`hz${k}`} points={hexPoints({ col: c as number, row: r as number }, 0.9)} className={`hz ${kinds.map((x) => `hz-${x}`).join(' ')}`} />;
          })}
          {/* Kuyruk 26: yükseklik katmanı (Game Master anahtarı): seviyeye göre ton, rampa okları; tıklamayı engellemez. */}
          {heightTint && (cam.big ? cam.visibleHexes : allHexes()).map((h) => {
            const lv = heightTint[h.row]?.[h.col] ?? 0;
            return lv === 0 ? null : <polygon key={`hl${hexKey(h)}`} points={hexPoints(h, 0.98)} className={`height-tint ${lv > 0 ? 'up' : 'down'}`} style={{ opacity: Math.min(0.5, 0.1 * Math.abs(lv)) }} />;
          })}
          {/* Kuyruk K72: seçili katın döşemesi, merdiven ▲▼ ve delik ○. */}
          {katFt !== null && katFt > 0 && katlarOf(state).filter((k) => k.ft === katFt).flatMap((k) => [
            ...k.altigenler.map((key) => ({ key, cls: 'kat-floor', mark: '' })),
            ...(k.merdiven ?? []).map((key) => ({ key, cls: 'kat-stairs', mark: '▲▼' })),
            ...(k.delik ?? []).map((key) => ({ key, cls: 'kat-hole', mark: '○' })),
          ]).map(({ key, cls, mark }) => {
            const [col, row] = key.split(',').map(Number);
            const h = { col: col ?? 0, row: row ?? 0 };
            const c = hexCenter(h);
            const gone = state.map?.katCokuk?.some((x) => x.endsWith(`|${key}`));
            return <g key={`kat${cls}${key}`} className={`${cls}${gone ? ' gone' : ''}`} aria-hidden="true"><polygon points={hexPoints(h, 0.94)} />{mark && <text x={c.x} y={c.y + 4}>{mark}</text>}</g>;
          })}
          {heightTint && rampEdges(state).map((e) => {
            const a = hexCenter(e.from); const b = hexCenter(e.to);
            const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
            return <g key={`ra${hexKey(e.from)}-${hexKey(e.to)}`} className="ramp-arrow" transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${angle})`}><path d="M-8 -6 L4 0 L-8 6" /></g>;
          })}
          {[...climbKeys].filter((key) => !kendiGovde.has(key)).map((key) => {
            const [col, row] = key.split(',').map(Number);
            const h = { col: col ?? 0, row: row ?? 0 };
            const c = hexCenter(h);
            const me = state.combatants[actorId];
            // Kuyruk K71d: gerçek DC (57+ Çeviklik, uçurum sınıfı) ve 59+'da SRD maliyeti (altıgen).
            const cl = me?.pos ? climbLabel(state, me, h) : null;
            return <text key={`cl${key}`} x={c.x} y={c.y + HEX_H * 0.38} className="cost">{cl?.partial && <title>{B.k73b.climbMore}</title>}{cl?.up ? `⇡${cl.dc !== null ? `DC${cl.dc}` : ''}${cl.cost !== null ? ` ${cl.cost}` : ''}${cl.partial ? '…' : ''}` : `⇣${cl?.ft ?? 0}ft`}</text>;
          })}
          {mode === 'pickHex' && pickHexCmd?.drop && dropPlans.map((p) => {
            const c = hexCenter(p.to);
            return <text key={`dr${hexKey(p.to)}`} x={c.x} y={c.y + HEX_H * 0.38} className="cost">{B.k73b.dropLabel(p.ft, p.dice)}</text>;
          })}
          {[...movable.entries()].filter(([key]) => !kendiGovde.has(key)).map(([key, cost]) => {
            const [col, row] = key.split(',').map(Number);
            const c = hexCenter({ col: col ?? 0, row: row ?? 0 });
            return <text key={`c${key}`} x={c.x} y={c.y + HEX_H * 0.38} className="cost">{cost}</text>;
          })}
          {mode === 'jump' && [...jumpRisks.entries()].map(([key, r]) => {
            const [col, row] = key.split(',').map(Number);
            const c = hexCenter({ col: col ?? 0, row: row ?? 0 });
            return <text key={`j${key}`} x={c.x} y={c.y + HEX_H * 0.38} className="cost">DC{r.dc}</text>;
          })}
          {/* Kuyruk 21 D2b: çalışan yürüyen merdivende akış yönünde kayan oklar (CSS; hareketi azalt'ta durur). */}
          {conveyorArrows(state).map((a) => (
            <g key={`cv${a.key}`} transform={`translate(${a.x} ${a.y}) rotate(${a.angle})`} className="conveyor-arrow"><g><path d="M-14 -9 L0 0 L-14 9" /><path d="M-2 -9 L12 0 L-2 9" /></g></g>
          ))}
          {[...marks.traps].map((key) => {
            const [col, row] = key.split(',').map(Number);
            const c = hexCenter({ col: col ?? 0, row: row ?? 0 });
            return <text key={`t${key}`} x={c.x} y={c.y + 10} className="trap-mark">⚠</text>;
          })}
          {/* Görev ODA-3: Game Master tuzak katmanı (çevrimiçi odada GM cihazı): bulunmamış tuzaklar soluk. */}
          {gmTuzak.map((h) => {
            const c = hexCenter(h);
            return <text key={`gt${hexKey(h)}`} x={c.x} y={c.y + 10} className={`trap-mark gm-trap${mode === 'gmTrap' ? ' arac' : ''}`}><title>{t().odaCevrimici.gmTrap}</title>⚠</text>;
          })}
          {/* Görev SRD-KALAN: tuzak aracında kaynağın yeri ve yönü. */}
          {mode === 'gmTrap' && [...(state.map?.traps ?? []).filter((x) => x.to && !x.bitti).map((x) => [x.id, x.to as Offset, x.at] as const), ...(trapAt ? [['bekleyen', trapAt, trapAt] as const] : [])].map(([id, a, b]) => {
            const p = hexCenter(a), q = hexCenter(b);
            return <g key={`tk${id}`} className="trap-source"><line x1={p.x} y1={p.y} x2={q.x} y2={q.y} /><circle cx={p.x} cy={p.y} r={9} /></g>;
          })}
          {/* Görev B2: büyü alanları (kalıcı zemin, rüzgâr duvarı, yürüyen alanlar). Kuyruk 16 K16A: sprite'lı alanlar tek
              katmanda (tür önceliği, önbellekli taban); sprite'ı olmayanlar eskisi gibi renkli altıgen ve simge. */}
          {((zs) => {
            const items: SurfaceItem[] = [];
            const plain = zs.flatMap((z) => {
              // Kuyruk K68b: Call Lightning bulutu yalnız sınır çizgisi (aşağıda).
              if (z.cloud) return [];
              const hexes = zoneHexes(gosterilen, z);
              const look = zoneLook(z, hexes);
              if (look) { items.push({ id: z.id, look, hexes }); return []; }
              return [{ z, hexes }];
            });
            return (
              <>
                {items.length > 0 && <SurfaceLayer items={items} visible={cam.big ? visibleSet : null} animate={spriteAnim && !reduceMotion} hexW={HEX_W} base={BASE} hexPoints={hexPoints} hexCenter={hexCenter} />}
                {plain.map(({ z, hexes }) => {
                  const spec = zoneSpecOf(z);
                  const first = hexes[0];
                  return (
                    <g key={`z${z.id}`} className={`spell-zone${spec?.windWall ? ' wall' : ''}${z.surface ? ` surface ${z.surface}` : ''}`} style={{ ['--zone' as string]: spec?.color ?? (z.fissure ? (z.fissure.pending ? '#d08a3c' : '#2a1a10') : z.ward ? '#e3c86a' : '#9ab') }} aria-hidden="true">
                      <title>{motorText(z.name)}</title>
                      {hexes.map((h) => <polygon key={hexKey(h)} points={hexPoints(h, 0.92)} />)}
                      {(z.surface ? hexes : first ? [first] : []).map((h) => spec?.icon
                        ? <text key={`i${hexKey(h)}`} x={hexCenter(h).x} y={hexCenter(h).y - HEX_H * 0.22} className="zone-icon">{spec.icon}</text> : null)}
                      {/* Kuyruk K64b: koruma alanı (Magic Circle ◎, Hallow ✚) merkezinde simge. */}
                      {z.ward && z.center && <text x={hexCenter(z.center).x} y={hexCenter(z.center).y - HEX_H * 0.22} className="zone-icon">{z.ward.kind === 'hallow' ? '✚' : '◎'}</text>}
                    </g>
                  );
                })}
              </>
            );
          })((gosterilen.map?.zones ?? []).filter((z) => (iz ? alanGorunur(gosterilen, z, iz) : zoneShownTo(gosterilen, z, 'party', showHiddenZones))))}
          {/* Kuyruk K68b (sürüm 52): Call Lightning bulutunun sınırı (60 ft); nişanda büyücünün çevresinde önizleme. */}
          {((rings) => rings.map(({ id, hexes, base }) => (
            <g key={`cloud${id}`} className="cloud-ring" aria-hidden="true">
              <title>{B.k68.cloud(base)}</title>
              {hexes.map((h) => <polygon key={hexKey(h)} points={hexPoints(h, 0.92)} />)}
            </g>
          )))([
            ...(gosterilen.map?.zones ?? []).filter((z) => z.cloud).map((z) => ({ id: z.id, hexes: cloudRing(state, z.center, z.cloud?.radiusHexes ?? 0), base: z.cloud?.baseFt ?? 0 })),
            ...(cloudPreview ? [cloudPreview] : []),
          ])}
          {/* Görev S4: grup alanları (kurulumda hepsi; savaşta yalnızca uyuyan/habersiz olanlar). */}
          {(state.groups ?? []).filter((g) => setup || g.state !== 'alarmed').map((g) => {
            const first = g.hexes[0];
            return (
              <g key={`grp${g.id}`} className={`group-area ${g.state}`} aria-hidden="true">
                {g.hexes.map((h) => <polygon key={hexKey(h)} points={hexPoints(h, 0.96)} />)}
                {first && setup && <text x={hexCenter(first).x} y={hexCenter(first).y - HEX_H * 0.3}>{g.id} · {t().alarm.state[g.state]}</text>}
              </g>
            );
          })}
          {/* Görev S2: nesneler (geçici yer tutucu: renkli altıgen + simge + HP çubuğu; sprite yok). */}
          {(gosterilen.map?.objects ?? []).map((ob) => {
            // Kuyruk 30 D1: bulunmamış gizli nesne oyuncuya çizilmez; Game Master görünümünde (gizlileri göster) soluk.
            const shown = nesneGorunur(ob);
            if (shown === 'none') return null;
            const secret = shown === 'faded';
            // Görev NESNE-GORUNUM: v2 haritada resimde çizili nesne simgeyle, kalanı gerçek boyunda sprite'la.
            if (state.map?.izgara === 2) return <MapObjectV2 key={`o${ob.id}`} ob={ob} map={state.map} soluk={secret} base={BASE} birim={HEX_H} hexCenter={hexCenter} />;
            const c = hexCenter(ob.at);
            const def = OBJECTS[ob.kind];
            return (
              <g key={`o${ob.id}`} className={`map-object ${ob.kind}${ob.state ? ` ${ob.state}` : ''}${secret ? ' secret' : ''}`} aria-hidden="true">
                {/* Görev NESNE-SPRITE: durum sprite'ı (nesne-<ad>-<durum>) > taban sprite + durum ipucu > emoji. */}
                {((sp, hint) => (sp
                  ? <>
                    {hint === 'open' && <polygon points={hexPoints(ob.at, 0.78)} className="state-hint" />}
                    <image href={`${BASE}sprites/${sp.name}.webp`} x={c.x - HEX_W * sp.scale / 2} y={c.y - HEX_W * sp.scale / 2} width={HEX_W * sp.scale} height={HEX_W * sp.scale} opacity={sp.opacity} className={`sprite${hint ? ` hint-${hint}` : ''}`} />
                    {hint === 'locked' && <text x={c.x + HEX_W * 0.24} y={c.y - HEX_H * 0.22} className="object-lock">🔒</text>}
                  </>
                  : <>
                    <polygon points={hexPoints(ob.at, 0.78)} />
                    <text x={c.x} y={c.y + 2} className="object-icon">{def.icon}{ob.state === 'locked' ? '🔒' : ''}</text>
                  </>))(...((sp) => [sp, objectStateHint(ob.state, sp)] as const)(objectSprite(ob.kind, ob.at, undefined, ob.state)))}
                {ob.hp < def.hp && <rect x={c.x - 22} y={c.y + HEX_H * 0.28} width={44 * ob.hp / def.hp} height={5} className="object-hp" />}
              </g>
            );
          })}
          {((sp) => (sp ? bursts.map((b) => <SpriteBurst key={b.id} at={b.at} name={sp.name} w={HEX_W * sp.scale} ms={sp.ms} bekle={b.delay} base={BASE} hexCenter={hexCenter} />) : null))(burstSprite())}
          {zones.map(({ hex, ok }) => {
            const c = hexCenter(hex);
            return (
              <g key={`h${hexKey(hex)}`} className={`hide-zone${ok ? ' ok' : ' dim'}`} aria-hidden="true">
                <polygon points={hexPoints(hex, 0.8)} />
                <EyeSlash x={c.x + HEX_H * 0.28} y={c.y - HEX_H * 0.26} r={HEX_H * 0.13} />
              </g>
            );
          })}
          {(() => {
            const ordered = cizimJetonlari(gosterilen);
            const r = TOKEN_R;
            // GARGANTUAN-UCUS (yalnız görünüm): havadaki jetonun çizildiği yer; altında daha alçak bir yaratığın jetonu kalırsa
            // o yaratık havadakinin üstünde küçük halkalı jetonla gösterilir (`peeks`; denemede yarı saydamlıktan temiz).
            // GARGANTUAN-UCUS: görünen pencere (dünya birimi): kamera penceresi ya da bütün harita (irtifa rozeti kırpılmasın).
            const pillView = cam.big ? { x: cam.cam.x, y: cam.cam.y, w: cam.screen.w / cam.k, h: cam.screen.h / cam.k } : { x: 0, y: 0, w: cam.world.w, h: cam.world.h };
            // SUZULME-GORUNUM: salınım yalnız ayakta ve bilinçli jetonda; figür ve gölgesi aynı kimlikten (binici bineğinin adımında).
            const salOlur = fxOn && spriteAnim && !reduceMotion && !tabHidden;
            const salStil = (c: Combatant): React.CSSProperties | undefined => {
              const a = salOlur && c.hp > 0 && !c.asleep && !tokenFilters(c).some((f) => f === 'prone' || f === 'unconscious' || f === 'petrified') ? alcakOf(c, gosterilen) : null;
              return a ? { '--sal': `${a.sal.toFixed(2)}px`, '--sal-sure': `${HAVADA.alcak.salinim.sureMs}ms`, '--sal-bekle': `${-salinimFazi(riderStack(gosterilen, c) ? c.riding ?? c.id : c.id)}ms`,
                '--sal-golge': HAVADA.alcak.salinim.golgeBoy, '--sal-solma': HAVADA.alcak.salinim.golgeSolma } as React.CSSProperties : undefined;
            };
            const aloftShown = ordered.filter((x) => x.view === 'normal' && airLift(x.c, gosterilen) > 0 && !riderStack(gosterilen, x.c) && !swallowedStack(x.c));
            const peeks = ordered.filter((b) => b.view === 'normal' && aloftShown.some((a) => a.c.id !== b.c.id
              && (b.c.altitudeFt ?? 0) < (a.c.altitudeFt ?? 0) && coveredBy(drawnAt(a.c, gosterilen), r * a.scale, drawnAt(b.c, gosterilen))));
            // Sürekli durum efektleri (Görev V, V2): jeton başına tek efekt (çoklu durumda sırayla), ekranda en çok sekiz
            // animasyon; efekt ayarı kapalıysa yok; tek seferlik hasar efekti oynarken o jetonun döngüsü duraklar.
            // Görev E1: efekt ayarı kapalıyken de durum gösterilir, yalnızca animasyonsuz (tek sabit kare). Tek seferlik efekt
            // oynayan jetonun döngüsü durur; ekran bütçesi (12) tek seferliklerle paylaşılır.
            const loops = placeLoops(ordered.map((x) => x.c), { enabled: true, reduceMotion: reduceMotion || !fxOn, now: fxNow,
              budget: Math.max(0, Math.min(MAX_ANIMATED, fxShotInfo.loopBudget - floats.length)),
              paused: new Set([...floats.map((f) => f.targetId), ...fxShotInfo.targets]) });
            const loopAnimated = [...loops.entries()].filter(([, l]) => l.animated);
            const tokenUsed = new Map<string, number>([...fxShotInfo.targets].map((id) => [id, 1]));
            for (const [id] of loopAnimated) tokenUsed.set(id, (tokenUsed.get(id) ?? 0) + 1);
            const ground = (
              <Suspense key="fx-ground" fallback={null}>
                <FxGround state={gosterilen} enabled={fxOn} reduceMotion={reduceMotion} geo={fxGeo} tokenUsed={tokenUsed}
                  used={fxShotInfo.count + loopAnimated.length + floats.length} />
              </Suspense>
            );
            // Oyun akışı işaretleri (Görev V2): altıgen tabanından yukarı ışık hüzmesi, bütün jetonların arkasında ayrı katman.
            const beamOf = (c: Combatant): BeamKind | null => beamFor({
              turn: c.id === actorId && active, selected: c.id === selected && setup, target: c.id === targetId,
              picked: (mode === 'effect' && picked.includes(c.id)) || areaHeals.has(c.id), pickable: targeting && glowing.has(c.id),
              'area-foe': areaFoes.has(c.id), 'area-friend': areaFriends.has(c.id),
            });
            const beams = (
              <g key="beams" className="beams" aria-hidden="true">
                {/* Kuyruk K69: çok altıgenli gövdelerin taban izi; yürüme nişanında varış ayak izi. */}
                {Object.values(gosterilen.combatants).filter((c) => c.pos && c.hp > 0 && !c.summon?.gone && isMultiHex(gosterilen, c)).map((c) => (
                  <g key={`body${c.id}`} className={`body-base ${c.side}`}>{bodyOf(gosterilen, c).map((h) => <polygon key={hexKey(h)} points={hexPoints(h, 0.94)} />)}</g>
                ))}
                {/* GARGANTUAN-UCUS: havadaki yaratığın gölgesi asıl yerde (gövde izinin ortası, gövde genişliğinde), bütün jetonların
                    altında: kendi resmi kararmış, basık ve yarı saydam; resimsiz jetonda elips. Yükseldikçe solar. */}
                {aloftShown.map(({ c, scale }) => {
                  if (alcakOf(c, gosterilen)) return null;
                  const b0 = airShadowBox(bodyOf(gosterilen, c).map(hexCenter), HEX_W), kadin = kadinOrani(c, scale, readable.minScale), b = { ...b0, w: b0.w * kadin, h: b0.h * kadin };
                  const op = airShadowOpacity(c.altitudeFt ?? 0);
                  const src = c.avatar.src;
                  if (!src) return <ellipse key={`sh${c.id}`} cx={b.cx} cy={b.cy} rx={b.w / 2} ry={b.h / 2} className="air-shadow" style={{ opacity: op }} />;
                  const flip = (!c.civilian && facesLeft(c)) !== naturalLeft(src);
                  return (
                    <image key={`sh${c.id}`} href={src.startsWith('data:') ? src : `${BASE}${src}`} x={b.cx - b.w / 2} y={b.cy - b.h / 2} width={b.w} height={b.h}
                      preserveAspectRatio="none" className="air-shadow-img" style={{ opacity: op, filter: `brightness(0) blur(${HAVADA.golge.bulanik}px)` }}
                      transform={flip ? `translate(${2 * b.cx} 0) scale(-1 1)` : undefined} />
                  );
                })}
                {moveAim && actor && isMultiHex(state, actor) && (
                  <g key="bodyAim" className="body-base aim">{bodyAt(state, actor, moveAim.to).map((h) => <polygon key={hexKey(h)} points={hexPoints(h, 0.94)} />)}</g>
                )}
                {/* Görev OD1C: kurulumda haritada işaretlenen hedef altıgenleri. */}
                {setup && gd?.list.flatMap((g) => g.hexes ?? []).map((h) => (
                  <g key={`gp${hexKey(h)}`} className="goal-pick-cell">
                    <polygon points={hexPoints(h, 0.9)} className="goal-pick-hex" />
                    <text x={hexCenter(h).x} y={hexCenter(h).y + 6} className="goal-pick-mark" textAnchor="middle">⚑</text>
                  </g>
                ))}
                {/* Görev MALEK-CAGIRMA: yaklaşan dalganın belirme yerleri (bir tur kala; bu tur gelecekse de). */}
                {sayaclar.flatMap((x) => x.yerler).map((h) => (
                  <g key={`cagri${hexKey(h)}`} className="cagri-yer" aria-hidden="true" data-testid="cagri-yer">
                    <polygon points={hexPoints(h, 0.86)} />
                    <circle cx={hexCenter(h).x} cy={hexCenter(h).y} r={TOKEN_R * 0.42} />
                  </g>
                ))}
                {/* Görev S3: hedef altıgenleri (ulaş/çıkış, yok edilecek/alınacak/korunacak nesne). */}
                {goalHexes(state).map((h) => {
                  const p = hexCenter(h);
                  const base = p.y + HEX_H * 0.42;
                  return (
                    <g key={`goal${hexKey(h)}`} className="beam beam-goal">
                      <rect x={p.x - r * 1.25} y={base - HEX_H * 1.1} width={r * 2.5} height={HEX_H * 1.1} fill="url(#beam-goal)" />
                      <ellipse cx={p.x} cy={base} rx={r * 1.55} ry={HEX_H * 0.1} className="beam-foot" />
                    </g>
                  );
                })}
                {ordered.map(({ c }) => {
                  const kind = beamOf(c);
                  if (!kind) return null;
                  const p = tokenCenter(gosterilen, c);
                  const area = kind === 'area-foe' || kind === 'area-friend';
                  // Taban altıgenin alt kenarı; yükseklik ~1,1 altıgen (alan önizlemesinde kısa); figürün arkasında kalır.
                  const h = HEX_H * (area ? 0.75 : 1.15);
                  const w = r * (kind === 'pickable' || kind === 'selected' ? 1.9 : area ? 2 : 2.5);
                  // SUZULME-GORUNUM: alçakta süzülende halka yerde, gölgenin çevresinde.
                  const base = p.y + (alcakOf(c, gosterilen)?.zemin ?? HEX_H * 0.42);
                  return (
                    <g key={c.id} className={`beam beam-${kind}`}>
                      <rect x={p.x - w / 2} y={base - h} width={w} height={h} fill={`url(#beam-${kind})`} />
                      <ellipse cx={p.x} cy={base} rx={w * 0.62} ry={HEX_H * 0.1} className="beam-foot" />
                    </g>
                  );
                })}
                {/* SUZULME-GORUNUM: alçakta süzülenin gölgesi yumuşak oval, ayak çizgisinin yerinde (hüzmenin üstünde, bütün jetonların altında). */}
                {aloftShown.map(({ c, scale }) => {
                  const alcak = alcakOf(c, gosterilen);
                  if (!alcak) return null;
                  const q = tokenCenter(gosterilen, c), sal = salStil(c), kadin = kadinOrani(c, scale, readable.minScale);
                  return <ellipse key={`al${c.id}`} cx={q.x} cy={q.y + alcak.zemin} rx={alcak.rx * kadin} ry={alcak.ry * kadin} fill="url(#alcak-golge)" className={`alcak-golge${sal ? ' salinir' : ''}`} style={sal} onAnimationStart={salinimHizala} data-golge={c.id} />;
                })}
              </g>
            );
            // Görev SWARM95 (yalnız görünüm): başka yaratıkla aynı altıgendeki sürü jetonu yana kayar ve küçülür (ikisi de
            // görünür ve dokunulur); sürü jetonlarının parçacık konumları çizim sırasında toplanır.
            const moteItems: Array<Omit<SwarmMote, 'animated'>> = [];
            return [
              ground,
              // Görev ODA-8d: savaş sisi (zemin efektlerinin ve nesnelerin üstünde, jetonların altında; yalnız çevrimiçi odada).
              sisAcik && gosterilen.map ? (
                <Suspense key="masa-sis" fallback={null}>
                  <SisKatmani {...(odaId ? { odaId } : {})} gm={!props.watch} durum={state} hexPoints={hexPoints} onSisli={setSisli} onizle={!!sisArac?.onizle} dunya={cam.world} />
                </Suspense>
              ) : null,
              beams,
              ...ordered.map(({ c, view, scale: scale0 }) => {
                // Kuyruk K71c (sürüm 58+): havadaki jeton irtifasıyla orantılı yukarıda, yerde gölgesi; Hava görünümünde seçili
                // düzeyde olmayan jeton soluk ve dokunulmaz.
                // Görev MB6b: binici bineğinin üstünde küçük ve yukarıda (yığın; mekanik tek altıgen motordan).
                const stack = riderStack(gosterilen, c) ?? swallowedStack(c);
                const shared = !stack && swarmShared(c, gosterilen);
                const scale = stack ? scale0 * stack.scale : shared ? scale0 * SHARE_SHIFT.olcek : scale0;
                const p0 = tokenCenter(gosterilen, c);
                const lift = airLift(c, gosterilen);
                const alcak = alcakOf(c, gosterilen), sal = salStil(c);
                const p1 = drawnAt(c, gosterilen);
                // Görev BINEK-GORSEL: kendi görseli olan bineğin binicisi eyerde oturur.
                const at = c.riding ? gosterilen.combatants[c.riding] : undefined;
                const sele = stack && at ? oturmaYeri(bossFigure(at.avatar.src), at.avatar.src, r * readableScale(tokenScaleAt(at, gosterilen), readable), r * scale, facesLeft(at)) : null;
                const p = stack ? { x: p1.x + (sele?.x ?? 0), y: p1.y + (sele?.y ?? -r * stack.lift) } : shared ? { x: p1.x + r * SHARE_SHIFT.x, y: p1.y + r * SHARE_SHIFT.y } : p1;
                const mk0 = c.hp > 0 && !c.summon?.gone && view === 'normal' ? moteKindOf(c) : null;
                if (mk0) moteItems.push({ id: c.id, x: p.x, y: p.y, r: r * Math.max(1, scale), kind: mk0 });
                const offLevel = (airOn && !inLevel(c)) || (katFt !== null && (c.altitudeFt ?? 0) !== katFt);
                // Jeton filtreleri (Görev V): taşlaşma, görünmezlik, baygınlık, yerde, bitkinlik, çağrılmış.
                const filters = tokenFilters(c);
                const look = filterStyle(filters, outlineColor(c));
                const cls = ['token', c.side, scale > 1 ? 'big' : '', scale < 1 ? 'tiny' : '', c.asleep ? 'asleep' : '', c.id === actorId && active ? 'turn' : '', c.id === targetId ? 'target' : '',
                  glowing.has(c.id) ? 'glow' : '', targeting && glowing.has(c.id) ? 'pickable' : '', targeting && !glowing.has(c.id) && c.id !== actorId ? 'dim' : '',
                  c.id === selected && setup ? 'selected' : '', view !== 'normal' ? 'hidden' : '', c.unaware ? 'unaware' : '', mode === 'effect' && picked.includes(c.id) ? 'picked' : '',
                  c.hp <= 0 && !donusenler.has(c.id) ? 'down' : '', swallowedStack(c) ? 'swallowed' : '', ...filters.map((f) => `st-${f}`), filters.includes('rage') && (!fxOn || reduceMotion) ? 'rage-still' : '', areaFoes.has(c.id) ? 'in-area foe' : areaFriends.has(c.id) ? 'in-area friend' : '',
                  loops.has(c.id) ? 'has-fx' : '', offLevel ? 'air-dim' : '', lift ? 'aloft' : '',
                  // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) ve batık jeton soluk/yarı saydam.
                  c.burrowed ? 'burrowed' : '', !c.burrowed && (c.altitudeFt ?? 0) < 0 && submerged(gosterilen, c) ? 'submerged' : ''].join(' ');
                // DUSMUS-GOSTER (yalnız görünüm): uçurumun dibindeki yaratık soluk, altında derinlik rozeti.
                const dipFt = ucurumDibi(gosterilen, c);
                // KADIN-JETON (yalnız görünüm): kadın karakterin figürü ayak çizgisinden küçülür; rozetler ve can çubuğu aynı yerde.
                const kadin = kadinOrani(c, scale0, readable.minScale);
                const cover = view !== 'normal' ? hideCover(gosterilen, c.pos as Offset) : null;
                // Figür altıgen merkezinde ortalı, ölçekle her yöne eşit büyür; Zzz rozeti figürün tepesine yakın.
                // TUTSAK-UYKU: yatan (alçak) uyku figüründe rozetler figürün sırtına iner (en az bir jeton yarıçapı yukarıda).
                const uykuFig = c.asleep ? bossFigure(c.avatar.asleepSrc) : null;
                // BOYUT-GERCEK-2: uzayan kılık ayak çizgisinden uzar, başı görünen alanın (kamera payı) üstüne taşmaz; rozetler başın yanında.
                const uz0 = uzunOf(c), payUst = -(cam.world.ust ?? 0), uzama = uz0 && uzunSigdir(p.y, r * scale, uz0, payUst + 4);
                // KARADUL-BICIM: gövdesi kutusunu doldurmayan geniş figürde çubuk ayağın altında, rozetler başın üstünde.
                const jf = bossFigure(c.avatar.src), ayakta = jf?.ayakta && !stack ? jf : null, cubukY = ayakta ? p.y + r * scale * (2 * ayakta.alt - 1) + 3 : p.y + r + 3;
                const top = ayakta ? p.y - r * scale * (1 - 2 * ayakta.ust) : uzama ? uzunTepe(p.y, r * scale, uzama) : p.y - r * (uykuFig ? Math.min(scale, Math.max(1, scale * (1 - 2 * uykuFig.ust))) : scale);
                return (
                  <g key={c.id} className={dipFt === null ? cls : `${cls} dipte`}>
                    {/* GARGANTUAN-UCUS: gölge yerde ayrı katmanda (bütün jetonların altında); ip gölgeden jetonun ayağına. */}
                    {lift > 0 && !alcak && <line x1={p0.x} y1={p0.y} x2={p.x} y2={p.y + r * scale * 0.85} className="air-tether" aria-hidden="true" />}
                    {filters.includes('prone') && <ellipse cx={p.x} cy={p.y + r * 0.62} rx={r * 0.95 * kadin} ry={r * 0.32 * kadin} className="prone-shadow" aria-hidden="true" />}
                    <g className="token-filter" style={look.filter || look.opacity < 1 || c.avatar.opacity !== undefined ? { filter: look.filter || undefined, opacity: look.opacity * (c.avatar.opacity ?? 1) } : undefined}
                      transform={[look.shrink < 1 || look.tilt ? `translate(${p.x} ${p.y}) rotate(${look.tilt ?? 0}) scale(${look.shrink}) translate(${-p.x} ${-p.y})` : '', kadin < 1 ? ayaktan(p.x, p.y, r * scale, kadin) : ''].join(' ').trim() || undefined}>
                      {/* SUZULME-GORUNUM: yalnız figür sallanır; can çubuğu ve rozetler onu izler ama sallanmaz. */}
                      <g className={sal ? 'salinir' : undefined} style={sal} onAnimationStart={sal ? salinimHizala : undefined}>
                      <JetonFigur c={c} boy={(x) => readableScale(tokenScaleAt(x, gosterilen), readable)} avatar={c.avatar} cx={p.x} cy={p.y} r={r} asleep={c.asleep === true}
                        flip={!c.civilian && facesLeft(c)} scale={scale} flying={isAirborne(c)} figure={jf} asleepFigure={uykuFig} uzama={uzama} />
                      {/* Takım halkası yalnızca resimsiz (baş harfli) jetonda: resimli jetonda `.fig ~ .ring` gizler (Görev V2). */}
                      <circle cx={p.x} cy={p.y} r={r} className="ring" />
                      </g>
                      {/* UNUTULANLAR-1 PR 2: Hızır paladininin yüzünde hafif nur (baygınken yok). */}
                      {fxOn && c.hp > 0 && <Suspense fallback={null}><g className={sal ? 'salinir' : undefined} style={sal} onAnimationStart={sal ? salinimHizala : undefined}><JetonNuru src={c.avatar.src} cx={p.x} cy={p.y} w={2 * r * scale} flip={!c.civilian && facesLeft(c)} sabit={!salOlur} /></g></Suspense>}
                      {/* Görev BINEK-GORSEL: uçuş ışığı bineğin üstünde, binicinin altında (binici sonra çizilir); figürle birlikte sallanır. */}
                      {lift > 0 && <g className={sal ? 'salinir' : undefined} style={sal} onAnimationStart={sal ? salinimHizala : undefined}><BinekIsigi c={c} cx={p.x} cy={p.y} r={r * scale} flip={!c.civilian && facesLeft(c)} sabit={!salOlur} /></g>}
                    </g>
                    {/* Görev ASTROLOG-BURC: seçili burcun ruhu jetonun solunda (yalnız görünüm). */}
                    {c.burc && view === 'normal' && <BurcRuhu c={c} x={p.x} y={p.y} r={r} sabit={reduceMotion} />}
                    {filters.includes('rage') && c.hp > 0 && <RageFlames x={p.x} y={top} r={r * Math.max(1, scale)} />}
                    {c.unaware && <text x={p.x + r * 0.7} y={top + 6} className="unaware-mark" aria-hidden="true">?</text>}
                    {/* Görev E1: baygın jetonun üstünde yüzen Z (uyuyanın Zzz rozeti ayrı); animasyon ayarı/hareketi azalt kapatır. */}
                    {filters.includes('unconscious') && !c.asleep && (
                      <text x={p.x + r * 0.55} y={top + 4} className={`fx-z${fxOn && !reduceMotion ? '' : ' still'}`} aria-hidden="true">Z</text>
                    )}
                    {(() => {
                      // Tek döngü efekti (Görev V2); halka jetonun üstünde ortalı (ortası boş). Sıradakine geçişte kısa belirme.
                      const fx = loops.get(c.id);
                      if (!fx) return null;
                      const { sprite, animated } = fx;
                      const d = 2 * r * Math.max(1, scale) * LOOP_SCALE;
                      return (
                        <svg key={fx.count > 1 ? `${sprite.id}-${fxNow}` : sprite.id} className={`fx-loop${fx.count > 1 ? ' rotating' : ''}`} x={p.x - d / 2} y={p.y - d / 2} width={d} height={d}
                          viewBox={`0 0 ${sprite.size} ${sprite.size}`} overflow="hidden" aria-hidden="true" data-fx={sprite.id}>
                          <image href={`${BASE}${sprite.file}`} width={sprite.size * sprite.frames} height={sprite.size} preserveAspectRatio="none"
                            style={animated ? { '--shift': `${-sprite.size * sprite.frames}px`,
                              animation: `fx-play ${sprite.frames * sprite.frameMs}ms steps(${sprite.frames}) infinite` } as React.CSSProperties : undefined} />
                        </svg>
                      );
                    })()}
                    {targeting && glowing.has(c.id) && (
                      <g className="pick-mark" aria-hidden="true">
                        <g transform={`translate(${p.x + r * 0.78},${p.y - r * 0.78})`} className="pick-badge">
                          <circle r={15} />
                          <path d="M -9 0 H 9 M 0 -9 V 9" />
                          <circle r={6} className="pick-dot" />
                        </g>
                      </g>
                    )}
                    {cover && <HideCoverArt kind={cover} x={p.x} y={p.y} r={r} />}
                    {cover && <g className="hide-eye"><EyeSlash x={p.x + r * 0.72} y={p.y - r * 0.72} r={r * 0.36} /></g>}
                    {view === 'hidden-own' && c.hidden && (
                      <text x={Math.min(cam.world.w - 90, Math.max(90, p.x))} y={Math.max(18, p.y - r - 8)} className="hide-label">{t().view.hiddenStealth(c.hidden.dc)}</text>
                    )}
                    {/* HP çubuğu altıgenin altında sabit boyda (Tiny'de de okunur, Gargantuan'da komşuya taşmaz). */}
                    {/* Görev MB6b: binicinin HP çubuğu jetonunun üstünde (bineğinki altta kalır). */}
                    {(() => {
                      // Görev OD1: düşman HP görünürlüğü (oda ayarı; yalnız arayüz). Gizlide çubuk yok, etikette dört kademe.
                      const f = enemyHpFraction(c);
                      if (f === null) return null;
                      return (<>
                        <rect x={p.x - r} y={stack ? top - 3 - readable.hpH : cubukY} width={2 * r} height={readable.hpH} className="hpbg" />
                        <rect x={p.x - r} y={stack ? top - 3 - readable.hpH : cubukY} width={2 * r * f} height={readable.hpH} className="hp" />
                      </>);
                    })()}
                    {dipFt !== null && (
                      <g className="dip-badge" transform={`translate(${p.x},${cubukY + 5 + readable.hpH * (c.moralMax !== undefined ? 1.6 : 1)}) scale(${readable.badge.toFixed(2)})`}>
                        <title>{B.dipte.title(dipFt)}</title>
                        <rect x={-32} y={0} width={64} height={22} rx={11} />
                        <text x={0} y={16.5}>{B.dipte.badge(dipFt)}</text>
                      </g>
                    )}
                    {/* Kuyruk K48: Moral çubuğu (tam mod; HP'nin altında, ayrı renk). */}
                    {c.moralMax !== undefined && !stack && (<>
                      <rect x={p.x - r} y={cubukY + 1 + readable.hpH} width={2 * r} height={readable.hpH / 2} className="hpbg" />
                      <rect x={p.x - r} y={cubukY + 1 + readable.hpH} width={2 * r * Math.max(0, (c.moral ?? 0) / Math.max(1, c.moralMax))} height={readable.hpH / 2} className="moral" />
                    </>)}
                    {(() => {
                      // Kuyruk A2: en çok 3 rozet (öncelik veriden), fazlası "+N".
                      const all = [...statusIcons(c), ...effectIcons(gosterilen, c), ...(c.concentration ? [{ key: 'conc', icon: '◎', title: t().view.concentrating(c.concentration.spell) }] : []), ...(needSensed(gosterilen, c) ? [{ key: 'need', icon: '🕯', title: N.featureName['imza:imza_hizir/sense-of-need'] ?? 'Muhtaç Sezgisi' }] : []),
                        // Kuyruk S2: irtifa rozeti (GARGANTUAN-UCUS: ayrı, okunur rozet; aşağıda `alt-pill`).
                        // Kuyruk K66a: yarıkta (eksi irtifa).
                        ...((c.altitudeFt ?? 0) < 0 ? [{ key: 'alt', icon: `↓${-(c.altitudeFt ?? 0)}`, title: B.k66.inFissure(-(c.altitudeFt ?? 0)) }] : []),
                        // Kuyruk K66b: enkaz altında.
                        ...(isBuried(c) ? [{ key: 'buried', icon: '🪨', title: B.k66.buried }] : []),
                        // Kuyruk K63 (sürüm 47): Truesight rozeti (menzil) ve Truesight'lı oyuncunun gördüğü asıl biçim.
                        ...(ruleVersion(gosterilen) >= 47 && truesightRange(gosterilen, c) > 0 ? [{ key: 'ts', icon: `👁${truesightRange(gosterilen, c)}`, title: B.k63.truesight(truesightRange(gosterilen, c)) }] : []),
                        ...(actor && c.shape && seesTrueForm(gosterilen, actor, c) ? [{ key: 'tf', icon: '🎭', title: B.k63.trueForm(c.name) }] : []),
                        // Kuyruk K64a: ele geçirilmiş beden rozeti.
                        ...(possessedEffect(c) ? [{ key: 'poss', icon: '👻', title: (possessedEffect(c)?.dormant ? B.k64.dormant : B.k64.possessed)(gosterilen.combatants[possessedEffect(c)?.sourceId ?? '']?.name ?? '?') }] : []),
                        // Görev ZIHIN-ATLAMA-2: boş beden (zihni konakta) ve zihninde zihin atlayan olan konak.
                        ...(c.zihin?.konak ? [{ key: 'zbos', icon: '👤', title: B.zihin.empty(gosterilen.combatants[c.zihin.konak]?.name ?? '?', mindPowerName(gosterilen, c.id, getLang() === 'en' ? 'en' : 'tr') ?? B.zihin.name) }] : []),
                        ...((() => { const j = mindJumperOf(gosterilen, c); return j ? [{ key: 'zkonak', icon: '🧠', title: B.zihin.host(j.name, mindPowerName(gosterilen, j.id, getLang() === 'en' ? 'en' : 'tr') ?? B.zihin.name) }] : []; })())] as StatusIcon[];
                      if (all.length === 0) return null;
                      // Görev MB6b: 🐎 rozetinde kontrollü / bağımsız.
                      const mb = mountBadge(gosterilen, c);
                      if (mb) for (const x of all) if (x.key === 'mounted' || x.key === 'ridden') x.title = `${x.title} · ${B.mb6b.badge[mb]}`;
                      const { shown, more } = limitBadges(all), bk = Math.max(1, readable.badge);
                      const rx = ayakta ? p.x + (shown.length + (more > 0 ? 1 : 0) - 1) * 10 * bk : badgeX(c, p.x, r, scale, readable.badge);
                      return (
                        <g className="status-icons" transform={`translate(${rx},${Math.max(30 + payUst, ayakta ? top - 9 * bk : Math.min(top + r * 0.4, p.y - r * 0.7))})${readable.badge > 1 ? ` scale(${readable.badge.toFixed(2)})` : ''}`} aria-hidden="true">
                          {shown.map((s, i) => (s.img
                            // Görev E1: ikon görseli (bitkinlikte kum saati + seviye).
                            ? <g key={s.key}><title>{s.title}</title><image href={`${BASE}${s.img}`} x={-i * 20 - 11} y={-17} width={22} height={22} className="status-img" />
                              {s.count ? <text x={-i * 20 + 8} y={4} className="status-count">{s.count}</text> : null}</g>
                            : <text key={s.key} x={-i * 20} y={0}><title>{s.title}</title>{s.icon}</text>))}
                          {more > 0 && <text key="more" x={-shown.length * 20} y={0} className="status-more"><title>{all.map((x) => x.title).join(', ')}</title>{`+${more}`}</text>}
                        </g>
                      );
                    })()}
                    {/* BINEK-DENIZ-HAVA: üstünde binicisi oturan bineğin irtifası binicinin rozetinde (aynı sayı iki kez yazılmaz). */}
                    {(c.altitudeFt ?? 0) > 0 && !seatedRiderOf(gosterilen, c) && (() => {
                      // GARGANTUAN-UCUS: irtifa rozeti jetonun tepesinde, koyu zeminli ve okunur (okunabilirlik çarpanıyla büyür).
                      const label = `${climbingAloft(c) ? '⇡' : '↑'}${c.altitudeFt} ft`;
                      const fs = HAVADA.rozet.yazi, w = label.length * fs * 0.58 + fs * 0.9, h = fs * 1.35;
                      // Görünen pencerenin üst kenarına taşıyorsa jetonun yanına ya da altına (her zaman tam görünür).
                      const k = Math.max(1, readable.badge);
                      const at = altPillPos({ x: p.x, top: ayakta ? top - 30 * k : top, bottom: ayakta ? cubukY + 2 * readable.hpH : p.y + r * scale, half: r * scale * 0.8 }, w * k, h * k, pillView);
                      return (
                        <g className="alt-pill" transform={`translate(${at.x},${at.y}) scale(${k.toFixed(2)})`}>
                          <title>{climbingAloft(c) ? B.k68.climbing(c.altitudeFt ?? 0, atCeiling(gosterilen, c)) : B.s2.altitude(c.altitudeFt ?? 0)}</title>
                          <rect x={-w / 2} y={-h} width={w} height={h} rx={h / 2} />
                          <text x={0} y={-h * 0.28} style={{ fontSize: fs }}>{label}</text>
                        </g>
                      );
                    })()}
                    {c.asleep && (
                      <g className="zzz" transform={`translate(${p.x + r * 0.62},${Math.max(30, ayakta ? top - 34 * Math.max(1, readable.badge) : Math.min(top + r * 0.4, p.y - r * 0.7))})`}>
                        <rect x={-4} y={-22} width={58} height={28} rx={14} />
                        <text x={25} y={-2}>Zzz</text>
                      </g>
                    )}
                  </g>
                );
              }),
              <g key="peeks" className="air-peeks" aria-hidden="true">
                {peeks.map(({ c }) => { const q = drawnAt(c, gosterilen); const pr = TOKEN_R * HAVADA.ortme.isaretR; return (
                  <g key={`pk${c.id}`} className={`air-peek ${c.side}`}>
                    <circle cx={q.x} cy={q.y} r={pr} className="air-peek-ring" />
                    <AvatarCircle avatar={c.avatar} cx={q.x} cy={q.y} r={pr * 0.9} flip={!c.civilian && facesLeft(c)} scale={1} />
                  </g>
                ); })}
              </g>,
              <Suspense key="swarm-motes" fallback={null}>
                <SwarmMotes motes={planMotes(moteItems, { enabled: fxOn, reduceMotion, budget: MAX_ANIMATED - fxShotInfo.count - loopAnimated.length - floats.length })} />
              </Suspense>,
              // Tıklama alanları en üstte, her jetonun yalnızca kendi altıgeninde: büyük jeton komşuyu kapatmaz.
              // Görev SWARM95: paylaşılan altıgende sürünün (kaymış, küçük) tıklama alanı en sonda (üstte).
              <g key="hits" className="token-hits">
                {dokunmaJetonlari().flatMap(({ c, scale }) => {
                  // Görev A6: çok altıgenli gövdenin her altıgeni tıklanır (tek altıgenlide yalnızca kendi altıgeni).
                  // GARGANTUAN-UCUS: havadaki jetonun alanı gövde izi (gölge, asıl yer) + kaldırılmış resmin üstünde tek daire.
                  const sh = !riderStack(state, c) && !swallowedStack(c) && swarmShared(c);
                  const l = airLift(c);
                  const spots: Array<{ x: number; y: number; rr: number; hex?: Offset }> = bodyOf(state, c).map((h) => ({ x: hexCenter(h).x + (sh ? r * SHARE_SHIFT.x : 0), y: hexCenter(h).y + (sh ? r * SHARE_SHIFT.y : 0), rr: sh ? r * SHARE_SHIFT.olcek : r, hex: h }));
                  if (l > 0) { const q = drawnAt(c); spots.push({ x: q.x, y: q.y, rr: r * Math.max(1, scale) * 0.75 }); }
                  const pr = press(c.pos as Offset);
                  return spots.map((p, i) => (
                    <circle key={i ? `${c.id}:${i}` : c.id} cx={p.x} cy={p.y} r={p.rr} className={`hit${setup ? ' draggable' : ''}`} data-id={c.id} data-hex={hexKey(c.pos as Offset)}
                      onClick={() => onToken(c, p.hex)} {...pr}
                      onPointerDown={(e) => { pr.onPointerDown(); if (setup) { dragId.current = c.id; setSelected(c.id); (e.target as Element).releasePointerCapture?.(e.pointerId); } }} />
                  ));
                })}
              </g>,
            ];
          })()}
          {floats.map((fl) => {
            const c = gosterilen.combatants[fl.targetId] ?? state.combatants[fl.targetId];
            if (!c?.pos || sisteGizli(c)) return null;
            const p = hexCenter(c.pos);
            const top = p.y - TOKEN_R * Math.min(1.2 * 5 / (state.hexFeet ?? 5), tokenScaleAt(c, state));
            // Sprite (yüklendiyse, hareket azaltma kapalıysa) emojinin yerine geçer; sayı hep kalır.
            // Hareket azaltmada yalnızca sayı.
            const sprite = reduceMotion ? null : spriteFor(fl);
            const useSprite = sprite !== null && spritesOk.has(sprite.id);
            const icon = !reduceMotion && !useSprite ? FLOAT_ICON[fl.kind] : '';
            const box = TOKEN_R * 2.6;
            return (
              <g key={fl.id} aria-hidden="true" className="dmg-group">
                {useSprite && sprite && (
                  <svg className="fx-sprite" x={p.x - box / 2} y={p.y - box / 2} width={box} height={box} viewBox={`0 0 ${sprite.size} ${sprite.size}`} overflow="hidden">
                    <image href={`${BASE}${sprite.file}`} width={sprite.size * sprite.frames} height={sprite.size} preserveAspectRatio="none"
                      style={{ '--shift': `${-sprite.size * sprite.frames}px`,
                        animation: `fx-play ${sprite.frames * sprite.frameMs}ms steps(${sprite.frames}) ${fl.delay}ms both, fx-appear 1ms step-end ${fl.delay}ms backwards` } as React.CSSProperties} />
                  </svg>
                )}
                <g className={`dmg-float ${fl.kind}`} transform={`translate(${p.x},${top})`}>
                  <g className="dmg-anim" style={{ animationDelay: `${fl.delay}ms` }}>
                    {icon && <text className="dmg-icon" x={-14} y={0}>{icon}</text>}
                    <text className="dmg-num" x={icon ? 10 : 0} y={0}>{hpModeFor(c) ? '•' : `-${fl.amount}`}</text>
                  </g>
                </g>
              </g>
            );
          })}
          <Suspense fallback={null}>
            <FxShots state={state} events={session.events} gecmisSonu={session.gecmisSonu} enabled={fxOn} reduceMotion={reduceMotion} geo={{ ...fxGeo, drawnAt }} onActive={setFxShotInfo}
              lead={ilkSonuca} oneCek={oneCek} gosterilen={gosterilen} />
          </Suspense>
          {outcomes.map((m) => {
            const c = gosterilen.combatants[m.targetId] ?? state.combatants[m.targetId];
            if (!c?.pos || sisteGizli(c)) return null;
            const p = hexCenter(c.pos);
            const top = p.y - TOKEN_R * Math.min(1.2 * 5 / (state.hexFeet ?? 5), tokenScaleAt(c, state)) - 30;
            return (
              <g key={m.id} className={`outcome ${m.ok ? 'ok' : 'fail'}`} transform={`translate(${p.x},${Math.max(28, top)})`} aria-hidden="true">
                <g className="outcome-anim" style={{ animationDelay: `${m.delay}ms` }}>
                  <rect x={-58} y={-20} width={116} height={28} rx={14} />
                  <text x={0} y={0}>{m.text}</text>
                </g>
              </g>
            );
          })}
          {puffs.map((pf) => {
            const p = hexCenter(pf.at);
            return (
              <g key={pf.id} className={`puff ${pf.kind}`} transform={`translate(${p.x},${p.y})`} aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => {
                  const a = (i / 9) * Math.PI * 2;
                  return <circle key={i} r={pf.kind === 'leaves' ? 6 : 8} style={{ '--dx': `${Math.cos(a) * 46}px`, '--dy': `${Math.sin(a) * 34 - 10}px`, animationDelay: `${pf.delay}ms` } as React.CSSProperties} />;
                })}
              </g>
            );
          })}
          {/* Görev ODA-8e: çizgiler ve işaretler (jetonların üstünde), araç açıkken kalem dokunuşu yakalar. */}
          {sisAcik && state.map && (
            <Suspense fallback={null}>
              <CizimKatmani {...(odaId ? { odaId } : {})} gm={!props.watch} durum={state} />
              {cizimArac && !(sisArac?.duzenle && sisli) && <CizimKalemi {...(odaId ? { odaId } : {})} gm={!props.watch} arac={cizimArac} dunya={cam.world} />}
            </Suspense>
          )}
          {/* Görev ODA-8d: Game Master sisi düzenlerken dokunuşu yakalar (en üstte). */}
          {!props.watch && odaHost && odaId && sisArac?.duzenle && sisli && (
            <Suspense fallback={null}>
              <SisKalemi odaId={odaId} durum={state} arac={sisArac} dunya={cam.world} hexCenter={hexCenter} hexPoints={hexPoints} />
            </Suspense>
          )}
        </svg>
        {state.map?.izgara === 2 && <NesneListesi baslik={t().view.nesneListesi}
          nesneler={(state.map.objects ?? []).filter((ob) => nesneGorunur(ob) !== 'none' && !(sisGizler && sisli!.has(hexKey(ob.at))))} />}
        </WorldLayer>
        {artError && <div className="art-error" role="alert">{B.artError(artError)}</div>}

        <div className="hud">
          {cam.big && <CameraHud cam={cam} state={gosterilen} alerts={sisGizler ? alerts.filter((h) => !sisli!.has(hexKey(h))) : alerts} {...(sisGizler ? { sisli: sisli!, gizli: sisteGizli } : {})} />}
          {/* Kuyruk KQ5 NU1: tek Nesne paneli + nesne kartı + harita aracı anahtarı (Yaratık / Nesne / Yüzey / Hedef; yalnız biri etkin). */}
          {state.map && (setup || mode === 'gmObject' || mode === 'gmSurface' || mode === 'gmTrap') && (() => {
            const N = t().nu1;
            const tool = activeTool({ mode, goalPick });
            const pickGoal = () => {
              const it = gd ? gd.list.find((g) => needsOf(g).hexes) ?? gd.list.find((g) => needsOf(g).object) : undefined;
              if (!it || !gd) return;
              const next = openGoalTool({ mode, goalPick }, { id: it.id, how: needsOf(it).hexes ? 'hex' : 'obj' });
              setMode(next.mode as Mode); setGoalPick(next.goalPick); setMenuOpen(false); setOptionsOpen(false);
            };
            const btn = (id: ActiveTool, on: () => void, disabled = false, title?: string) => (
              <button key={id} type="button" className={tool === id ? 'on' : ''} aria-pressed={tool === id} disabled={disabled} title={title} onClick={on}>{N.tools[id]}</button>
            );
            return (
              <div className="map-tools" role="toolbar" aria-label={N.toolsLabel}>
                {btn('creature', () => { reset(); setGoalPick(null); setCardId(null); })}
                {btn('object', () => { reset(); setGoalPick(null); setMode('gmObject'); setObjectPick('inspect'); setMenuOpen(false); setOptionsOpen(false); })}
                {btn('trap', () => { reset(); setGoalPick(null); setCardId(null); setTrapAt(null); setMode('gmTrap'); setMenuOpen(false); setOptionsOpen(false); })}
                {btn('surface', () => { reset(); setGoalPick(null); setCardId(null); setMode('gmSurface'); setMenuOpen(false); setOptionsOpen(false); }, !active, !active ? N.surfaceOnlyActive : undefined)}
                {hasMapGoals(gd) && btn('goal', pickGoal)}
              </div>
            );
          })()}
          {toolbarShown({ mode, goalPick }, 'object') && <ObjectPanel pick={objectPick} onPick={(p) => { setObjectPick(p); setCardId(null); }} title={goalPick?.how === 'place' ? t().oda.goal.placeObject : undefined}
            onClose={() => { setMode('idle'); setMenuOpen(true); setCardId(null); if (goalPick?.how === 'place') setGoalPick(null); }} />}
          {cardId && (() => {
            const ob = state.map?.objects?.find((x) => x.id === cardId);
            if (!ob) return null;
            return (
              <ObjectCard obj={ob} weightOn={nesneOn(state)} {...(setup ? { goalKinds: ['protect', 'destroy', 'retrieve'] as Array<'protect' | 'destroy' | 'retrieve'> } : {})}
                onWeight={(lb) => { const next = dispatch(session, { type: 'set_object_weight', objectId: ob.id, lb }, Math.random, GM_CONTEXT); if (next.error) toast(next.error); else setSession(next); }}
                onRemove={() => { const next = dispatch(session, { type: 'place_object', at: ob.at }, Math.random, GM_CONTEXT); if (next.error) toast(next.error); else setSession(next); setCardId(null); }}
                onGoal={(kind) => { setGd(addDraftGoal(gd, kind, { objectId: ob.id, ...(kind === 'protect' ? { wantsObject: true } : {}) })); toast(t().nu1.card.goalAdded(t().goals.kind[kind])); }}
                onClose={() => setCardId(null)} />
            );
          })()}
          {toolbarShown({ mode, goalPick }, 'trap') && <TrapTool pick={trapPick} onPick={(p) => { setTrapPick(p); setTrapAt(null); }} waiting={!!trapAt} onClose={() => { setTrapAt(null); setMode('idle'); setMenuOpen(true); }} />}
          {toolbarShown({ mode, goalPick }, 'surface') && <SurfaceTool pick={surfacePick} onPick={setSurfacePick} onClose={() => { setMode('idle'); setMenuOpen(true); }} />}
{inPt(<>
          <div className="turn-strip" role="list" aria-label={B.order}>
            {(() => {
              // Kuyruk K58 G4: sıra şimdiki yaratıktan başlar; şimdiki + sonraki 5 (açılınca hepsi), durum simgeleri, konsantrasyon.
              const n = state.order.length;
              const rot = [...state.order.slice(state.turnIndex), ...state.order.slice(0, state.turnIndex)]
                // Görev MB6b: kontrollü binek kendi kutusunda değil, binicinin kutusunda (rozet).
                .filter((id) => { const c = state.combatants[id]; return !!c && !c.summon?.gone && !teslimOldu(c) && !stripMountOf(state, id).hide; });
              return { shown: stripAll ? rot : rot.slice(0, 6), hidden: stripAll ? 0 : Math.max(0, rot.length - 6), n };
            })().shown.map((id) => {
              const c = state.combatants[id];
              // Kaybolan çağrılmış yaratık (Görev R3) şeritte görünmez.
              if (!c || c.summon?.gone) return null;
              const out = c.life === 'dead' || (c.hp <= 0 && c.life === 'alive' && !c.regenPending);
              // Karşı tarafın gizli savaşçısı sıra şeridinde de belli olmasın.
              // Görev ODA-8d: sisin sakladığı yaratık da.
              if (sisteGizli(c) || (iz ? jetonGorunumu(c, iz) : tokenView(state, c, showHidden)) === 'invisible') {
                return <span key={id} role="listitem" className="strip-item unknown" aria-label="Bilinmeyen">?</span>;
              }
              return (
                <button key={id} role="listitem" data-side={c.side} className={`strip-item${id === actorId && active ? ' now' : ''}${out ? ' out' : ''}${c.concentration ? ' conc' : ''}${odaHost && c.side === 'party' && kopru.current?.sahip(c.ownerId)?.bagli === false ? ' kopuk' : ''}`}
                  onClick={() => setDrawerId(id)} aria-label={B.drawer.details(c.name)} title={c.concentration ? t().view.concentrating(c.concentration.spell) : c.name}>
                  {framedBadge(c, 30, <AvatarBadge avatar={c.avatar} size={30} ring={c.side === 'party' ? 'var(--party)' : 'var(--enemy)'} title={c.name} />)}
                  {c.concentration && <span className="strip-conc" aria-label={t().view.concentrating(c.concentration.spell)}>◎</span>}
                  {(() => { const sm = stripMountOf(state, id).mount; return sm ? (
                    <span className="strip-mount" title={B.mb6b.stripMount(sm.name)} aria-label={B.mb6b.stripMount(sm.name)}>
                      <AvatarBadge avatar={sm.avatar} size={16} ring="var(--party)" title={sm.name} />
                    </span>) : null; })()}
                  {statusIcons(c).length > 0 && <span className="strip-status">{statusIcons(c).slice(0, 2).map((s) => <i key={s.key} title={s.title}>{s.icon}</i>)}</span>}
                </button>
              );
            })}
            {(() => { const h = state.order.filter((id) => { const c = state.combatants[id]; return !!c && !c.summon?.gone && !stripMountOf(state, id).hide; }).length - 6;
              return h > 0 || stripAll ? <button className="strip-more" onClick={() => setStripAll((v) => !v)}>{stripAll ? '‹' : t().view.more(h)}</button> : null; })()}
          </div>
          </>, ptTop)}

          {hazard && (
            <ul className="hazard-legend" aria-label={t().view.hazard(true)}>
              {HAZARD_KINDS.map((k) => <li key={k} className={`hz-key hz-${k}`}><i />{t().view.hazardKind[k]}</li>)}
            </ul>
          )}
{inPt(<>
          <div className={`hud-corner tl${optionsOpen ? ' open' : ''}`}>
            <button className="hud-btn" aria-label={B.options} onClick={() => setOptionsOpen((o) => !o)}>≡</button>
            {optionsOpen && (
              <div className="hud-pop">
                {/* Görev ARAYUZ-SADE-5: ≡ menüsü gruplu: Savaş (tepkiler, saklanma, tehlike), Görünüm (tema, zar, efekt), Ses ve Game Master
                    katlı, Kayıt; kapanışta en altta harita değiştir. Seçenekler aynı, yalnız yerleri. */}
                <small className="pop-head">{B.sade5.menuBattle}</small>
                {active && <button onClick={() => { setShowZones((v) => !v); setOptionsOpen(false); }}>{t().view.zones(showZones)}</button>}
                {active && <button onClick={() => { setHazardOn((v) => { try { localStorage.setItem('rpg-battle-tehlike', v ? '0' : '1'); } catch { /* yok */ } return !v; }); setOptionsOpen(false); }}>{t().view.hazard(hazardOn)}</button>}
                {odaHost && odaId && <button data-testid="masa-ozet-menu" onClick={() => { setMasaOzetAcik((v) => !v); setOptionsOpen(false); }}>▤ {t().masaOzeti.open}</button>}
                {odaHost && odaId && <button data-testid="masa-sis-menu" onClick={() => { setSisArac((a) => (a ? null : { duzenle: true, mod: 'ac', sekil: 'firca', boy: 1, onizle: false })); setCizimArac(null); setOptionsOpen(false); }}>☁ {t().masaSis.menu}</button>}
                {sisAcik && <button data-testid="masa-cizim-menu" onClick={() => { setCizimArac((a) => (a ? null : { mod: 'kalem', renk: 1, kalinlik: 1, omur: 'tur' })); setSisArac((a) => (a ? { ...a, duzenle: false } : a)); setOptionsOpen(false); }}>✎ {t().masaCizim.menu}</button>}
                <button onClick={() => cyclePolicy('player')}>{t().reactions.policy.player(t().reactions.policy[policies.player])}</button>
                <button onClick={() => cyclePolicy('enemy')}>{t().reactions.policy.enemy(t().reactions.policy[policies.enemy])}</button>
                {otoSunulur && <button aria-pressed={otoDusman} data-testid="oto-dusman" onClick={() => { const v = !otoDusman; saveOtoDusman(v); setOtoDusman(v); if (!v) setEnemyRun(0); }}>{B.otoDusman(otoDusman)}</button>}
                <small className="pop-head">{B.sade5.menuView}</small>
                <ThemeButton className="" full />
                <button onClick={cycleDiceAnim}>{t().dice.anim.label(t().dice.anim[diceAnim])}</button>
                {(variant?.effects?.length ?? 0) > 0 && (
                  <>
                    <button onClick={() => setFxOn(!fxOn)}>{B.effects(fxOn)}</button>
                    {fxOn && <button onClick={cycleFxDensity}>{B.fxDensity(fxDensity)}</button>}
                    <button onClick={() => setSpriteAnim(!spriteAnim)}>{B.spriteAnim(spriteAnim)}</button>
                  </>
                )}
                {props.mapFilter && <button onClick={toggleMapTint}>{B.mapTint(mapTint)}</button>}
                <details className="pop-fold">
                  <summary>{t().sound.title}</summary>
                  <SoundPanel />
                </details>
                {gmAraclari && (<>
                <details className="pop-fold">
                  <summary>{B.sade5.menuGm}</summary>
                  <div className="pop-fold-body">
                {active && gm.triggers.includes('eruption') && <button onClick={() => { reset(); setMode('erupt'); setMenuOpen(false); setOptionsOpen(false); }}>{B.gm.erupt}</button>}
                {active && gm.triggers.includes('lavaRise') && <button onClick={() => { run({ type: 'map_trigger', rule: 'lavaRise' }); setOptionsOpen(false); }}>{B.gm.lavaRise}</button>}
                {active && gm.triggers.includes('avalanche') && <button onClick={() => { run({ type: 'map_trigger', rule: 'avalanche' }); setOptionsOpen(false); }}>{B.gm.avalanche}</button>}
                {active && gm.triggers.includes('flashFlood') && <button onClick={() => { run({ type: 'map_trigger', rule: 'flashFlood' }); setOptionsOpen(false); }}>{B.gm.flashFlood}</button>}
                {active && gm.triggers.includes('swell') && <button onClick={() => { run({ type: 'map_trigger', rule: 'swell' }); setOptionsOpen(false); }}>{B.gm.swell}</button>}
                {/* Görev KALE-GECE-KAPISI (128): kale gece kapısı kademesi ve sessiz açma. */}
                {active && gateRule(state) && (<>
                  <span className="gm-gate-stage">{t().kapi.title(t().kapi.stage[gateState(state).stage] ?? '')}</span>
                  {gateState(state).stage < 4 && <button onClick={() => { run({ type: 'gate_gm_open' }); setOptionsOpen(false); }}>{t().kapi.gmOpen}</button>}
                </>)}
                {active && gm.gate && gm.gate.state !== 'broken' && (
                  <button onClick={() => { if (gm.gate) run({ type: 'gate', at: gm.gate.at, open: gm.gate.state === 'closed' }); setOptionsOpen(false); }}>
                    {B.gm.gate(gm.gate.state === 'closed')}
                  </button>
                )}
                {active && state.map && <button onClick={() => { reset(); setGoalPick(null); setMode('gmSurface'); setMenuOpen(false); setOptionsOpen(false); }}>{B.gm.surfaceTool.open}</button>}
                {active && (state.groups ?? []).filter((g) => g.state !== 'alarmed').map((g) => (
                  <button key={`al${g.id}`} onClick={() => { dice.play((rng) => dispatch(session, { type: 'alarm_group', groupId: g.id }, rng, GM_CONTEXT)); setMenuOpen(false); }}>{t().alarm.gm.alarm(groupName(g.id))}</button>
                ))}
                {(active || setup) && state.map && <button onClick={() => { reset(); setGoalPick(null); setObjectPick('inspect'); setMode('gmObject'); setMenuOpen(false); setOptionsOpen(false); }}>{B.gm.objectTool.open}</button>}
                {active && sleepingDragon(state) && (
                  <button onClick={() => { setConfirmWake(true); setOptionsOpen(false); }}>{B.gm.wake}</button>
                )}
                {!iz && viewerOf(state) === 'gm' && Object.values(state.combatants).some((c) => c.side === 'party' && c.hidden) && (
                  <button onClick={() => setShowHidden((v) => !v)}>{B.hiddenTokens(showHidden)}</button>
                )}
                {!iz && ruleVersion(state) >= 41 && <button onClick={() => { setShowHiddenZones((v) => !v); setOptionsOpen(false); }}>{t().view.hiddenZones(showHiddenZones)}</button>}
                  </div>
                </details>
                {!egitim && <><small className="pop-head">{B.sade5.menuSave}</small>
                <button onClick={() => { toast(saveBattle(session) ? B.saved : B.saveFailed); setOptionsOpen(false); }}>{B.save}</button>
                <button disabled={!hasSavedBattle()} onClick={() => {
                  const r = loadBattle();
                  if (r.ok) {
                    // Yüklenen günlük baştan oynatıldı: eski olaylar için animasyon oynamaz.
                    seenEvents.current = r.session.events.length;
                    seenDamage.current = r.session.events.length;
                    seenDice.current = r.session.events.length;
                    setDiceQueue([]);
                    okSus.sifirla();
                    setSession(r.session); toast(B.loaded);
                  } else toast(r.error);
                  setOptionsOpen(false);
                }}>{B.load}</button></>}
                </>)}
                <button onClick={() => cikis()}>{props.exitLabel ?? B.changeMap}</button>
              </div>
            )}
          </div>
          </>, ptTop)}

{inPt(<>
          {(modeHint[mode] || setup) && (
            <div className="hud-hint">
              {setup ? B.hint.setup : modeHint[mode]}
              {hedefOncesi()}
              {/* Görev SAKATLIK-S3-B: Lay On Hands "Sakatlık kaldır" (maliyet kademeden; yalnız tapınaklık ve havuzu yetmeyen pasif, nedeni `title`'da). */}
              {mode === 'feature' && actor && (() => {
                const f = (actor.features ?? []).find((x) => x.key === featureKey);
                if (f?.effect.kind !== 'healPool') return null;
                return <LohInjuryPicker combatants={Object.values(state.combatants)} pool={f.resource ? resourceLeft(actor, f.resource) : 0} value={lohInjury} onPick={setLohInjury} />;
              })()}
              {mode === 'spell' && originChoices.length > 0 && (
                <div className="slot-picker" role="radiogroup" aria-label={B.origin.label}>
                  <small>{B.origin.label}</small>
                  {[null, ...originChoices].map((c) => (
                    <button key={c?.id ?? 'self'} role="radio" aria-checked={originId === (c?.id ?? null)} className={originId === (c?.id ?? null) ? 'on' : 'ghost'}
                      onClick={() => { setOriginId(c?.id ?? null); setTargetId(null); }}>{c ? (c.id === BOOK(actorId) ? B.p12.book : c.name) : B.origin.self}</button>
                  ))}
                </div>
              )}
              {/* Görev MB6b: binme/inme maliyeti önizleme kartında (binmede ilk uygun binek; inmede seçili irtifa). */}
              {pvSet.on && mode === 'pick' && pickCmd && (() => {
                const first = [...glowing][0];
                const cmd = first ? pickCmd.make(first) : null;
                return cmd?.type === 'mount' || (cmd?.type === 'help' && cmd.skill) ? <Suspense fallback={null}><PreviewCard state={state} cmd={cmd} ctx={contextFor(state, actorId)} disc={disc} settings={pvSet} /></Suspense> : null;
              })()}
              {pvSet.on && mode === 'pickHex' && pickHexCmd?.dismount && (
                <Suspense fallback={null}><PreviewCard state={state} cmd={{ type: 'dismount', actorId, ...(dismountFt !== null && dismountFt !== dismountOpts.defaultFt ? { toFt: dismountFt } : {}) }} ctx={contextFor(state, actorId)} disc={disc} settings={pvSet} /></Suspense>
              )}
              {/* Kuyruk MB6: havada inme irtifası (uçabilen binici; uçamayan için yalnız kısa uyarı). */}
              {mode === 'pickHex' && pickHexCmd?.dismount && (
                <Suspense fallback={null}><DismountPicker options={dismountOpts} value={dismountFt ?? dismountOpts.defaultFt} onPick={setDismountFt} /></Suspense>
              )}
              {/* Control Water (sürüm 84): dört seçenek; girdap savaşta, diğer üçü seçilince kartta ve günlükte Game Master notu. */}
              {mode === 'pickHex' && spell && whirlpoolCast(state, spell) && (
                <div className="slot-picker" role="radiogroup" aria-label={N.choicePick} data-testid="water-choices">
                  <small>{N.choicePick}</small>
                  {waterChoices(state, spell).map((x) => (
                    <button key={x} role="radio" aria-checked={x === (choicePick ?? 'whirlpool')} className={x === (choicePick ?? 'whirlpool') ? 'on' : 'ghost'} onClick={() => setChoicePick(x)}>{SECENEK_ADI[x] ?? x}</button>
                  ))}
                  <small className="why-line">{t().log.gmOptionText(`${spell.id}/${choicePick ?? 'whirlpool'}`)}</small>
                </div>
              )}
              {mode === 'pickHex' && spell?.mechanics.upgrade?.terraform?.mode === 'controlWater' && !whirlpoolCast(state, spell) && (
                <div className="slot-picker" role="radiogroup" aria-label={N.choicePick}>
                  <small>{N.choicePick}</small>
                  {(['whirlpool', 'flood', 'part'] as const).map((x) => (
                    <button key={x} role="radio" aria-checked={x === choicePick} className={x === choicePick ? 'on' : 'ghost'} onClick={() => setChoicePick(x)}>{N.water[x]}</button>
                  ))}
                </div>
              )}
              {mode === 'pickHex' && spell && mechanicsAt(state, spell).zone?.cage && (
                <div className="slot-picker" role="radiogroup" aria-label={N.choicePick}>
                  <small>{N.choicePick}</small>
                  {(['box', 'cage'] as const).map((x) => (
                    <button key={x} role="radio" aria-checked={x === choicePick} className={x === choicePick ? 'on' : 'ghost'} onClick={() => setChoicePick(x)}>{N.water[x]}</button>
                  ))}
                </div>
              )}
              {mode === 'summon' && spell && summonDef(spell.id)?.handK19 && globalRule(state, 'spellsK19') && (
                <label className="fx-choice" data-testid="hand-cast-pick">{' '}
                  <select value={handPick === 'crush' ? 'fist' : handPick} onChange={(e: { target: { value: string } }) => setHandPick(e.target.value as typeof handPick)}>
                    {(['fist', 'force', 'grasp', 'interpose'] as const).map((x) => <option key={x} value={x}>{B.hint.hand[x]}</option>)}
                  </select>
                </label>
              )}
              {mode === 'steer' && actor && steerableSummon(state, actor)?.summon?.hand && (
                <label className="fx-choice">{' '}
                  <select value={handPick} onChange={(e: { target: { value: string } }) => setHandPick(e.target.value as typeof handPick)}>
                    {(['fist', 'force', 'grasp', 'crush', 'interpose'] as const).map((x) => <option key={x} value={x}>{B.hint.hand[x]}</option>)}
                  </select>
                </label>
              )}
              {mode === 'tk' && spell && tkTarget && (
                <button className="hud-btn small" onClick={() => run(tkRepeat ? { type: 'spell_followup', actorId, targetId: tkTarget, choice: 'lift' }
                  : { type: 'cast_spell', actorId, spellName: spell.name, targetId: tkTarget, choice: 'lift', ...slotFields(slotPick) })}>{B.hint.tkLift}</button>
              )}
              {mode === 'teleport' && spell?.mechanics.teleport?.companion && actor?.pos && (
                <label className="fx-choice">{' '}{B.hint.companion}{' '}
                  <select value={companionPick} onChange={(e: { target: { value: string } }) => setCompanionPick(e.target.value)}>
                    <option value="">{B.hint.companionNone}</option>
                    {Object.values(state.combatants).filter((c) => c.id !== actor.id && c.side === actor.side && c.hp > 0 && c.pos && adjacentFt(uzak166(state, c, actor), state))
                      .map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
              )}
              {mode !== 'idle' && <button className="hud-btn small" onClick={reset} aria-label={t().common.cancel}>✕</button>}
            </div>
          )}
          </>, ptBody)}

{inPt(<>
          {active && actor && actorPx && menuOpen && mode === 'idle' && !optionsOpen && !egitimIzle && items.map((it, i) => (
            // Devre dışı düğme de açıklamasını gösterebilsin diye `disabled` değil `aria-disabled` (Chrome
            // devre dışı düğmede fare/dokunma olaylarını iletmez); tıklama yine işlemez.
            // Yapılamayan eylem tıklanmaz; dokununca yalnızca nedenini gösteren açıklama açılır.
            <button key={it.key} data-eylem={it.key} className={`radial-btn${it.reason ? ' disabled' : ''}${it.key === 'back' ? ' back' : ''}${engel && it.key === 'end' ? ' onde' : ''}`}
              aria-disabled={it.reason ? true : undefined} aria-label={`${it.label}: ${it.reason ?? it.tip ?? actionTip(it.key, it)}`}
              onClick={() => {
                if (tipPress.current) { tipPress.current = false; return; }
                // Gizlenilemiyorsa nerede gizlenilebileceği haritada gösterilir.
                if (it.reason) { setTip(it.key); if (it.key === 'hide') setShowZones(true); return; }
                it.act();
              }}
              onPointerEnter={(e: { pointerType: string }) => { if (e.pointerType === 'mouse') setTip(it.key); }}
              onPointerLeave={() => { if (tipTimer.current) window.clearTimeout(tipTimer.current); setTip((t) => (t === it.key ? null : t)); }}
              onPointerDown={(e: { pointerType: string }) => {
                if (e.pointerType === 'mouse') return;
                tipPress.current = false;
                tipTimer.current = window.setTimeout(() => { tipPress.current = true; setTip(it.key); }, LONG_PRESS_MS);
              }}
              onPointerUp={() => { if (tipTimer.current) window.clearTimeout(tipTimer.current); }}
              onContextMenu={(e: { preventDefault: () => void }) => e.preventDefault()}
              style={{ left: (radial[i]?.x ?? 0) - BUTTON / 2, top: (radial[i]?.y ?? 0) - BUTTON / 2, width: BUTTON, height: BUTTON }}>
              {it.label}
            </button>
          ))}
          </>, ptBody, 'pt-actions')}
{inPt(<>
          {active && menuOpen && mode === 'idle' && !optionsOpen && tip && (() => {
            const i = items.findIndex((x) => x.key === tip);
            const it = items[i];
            const at = radial[i];
            if (!it || !at) return null;
            // Üst kenara yakın düğmede açıklama düğmenin altında (yoksa ekrandan taşar).
            const below = at.y < box.h * 0.4;
            return (
              <div className={`radial-tip${below ? ' below' : ''}`} role="tooltip"
                style={{ left: Math.min(box.w - 120, Math.max(120, at.x)), top: below ? at.y + BUTTON / 2 + 6 : at.y - BUTTON / 2 - 6 }}>
                <b>{it.label}</b> {it.reason ?? it.tip ?? actionTip(it.key, it)}
              </div>
            );
          })()}

          {active && actor && actorPx && (mode === 'ready' || mode === 'readyHex') && (() => {
            const size = { w: 280, h: Math.min(box.h - 16, mode === 'readyHex' ? 90 : 460) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble ready-bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h, overflowY: 'auto' }}>
                {mode === 'readyHex'
                  ? <><p>{t().readyUi.pickHint}</p><button type="button" className="ghost" onClick={() => setMode('ready')}>{t().readyUi.cancel}</button></>
                  : <ReadyPanel state={state} actor={actor} draft={readyDraft} onDraft={setReadyDraft} hexLabel={hexLabel}
                    blocked={economyBlock(state, actor, { type: 'ready', actorId, trigger: readyDraft.trigger, response: { kind: 'move', to: actor.pos ?? { col: 0, row: 0 } } })}
                    onPickHex={(f) => { setReadyPick(f); setMode('readyHex'); }} onConfirm={(c) => { run(c); reset(); }} onCancel={reset} />}
              </div>
            );
          })()}

          {active && actor && actorPx && mode === 'spells' && (() => {
            // SD2: yalnız yapılabilen büyüler; sekmeler: Cantrip, 1. seviye, 2. seviye… (grup içi kaydırma serbest, ilk sekme varsayılan).
            const usable = spellMenu(actor).filter(({ spell: sp }) => spellInfo(sp).usable || spellInfo(sp).silenced);
            const tabs = spellGroups(usable.map((e) => ({ ...e, level: e.spell.level })));
            const tabLevel = spellTab !== null && tabs.some((g) => g.level === spellTab) ? spellTab : tabs[0]?.level ?? 0;
            const list = tabs.find((g) => g.level === tabLevel)?.items ?? [];
            const size = { w: MENU_W, h: Math.min(box.h - 16, 96 + (tabs.length > 0 ? 48 : 0) + Math.min(list.length, 6) * 56) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                {tabs.length > 0 && (
                  <div className="menu-tabs" role="tablist" aria-label={N.spell}>
                    {tabs.map((g) => (
                      <button key={g.level} data-seviye={g.level} role="tab" aria-selected={g.level === tabLevel} className={g.level === tabLevel ? 'on' : 'ghost'}
                        onClick={() => setSpellTab(g.level)}><BuyuSekmesi actor={actor} seviye={g.level} /></button>
                    ))}
                  </div>
                )}
                {list.length === 0 && <small>{N.noSpellsHere}</small>}
                <div className="menu-scroll">
                {list.map(({ spell: sp, kind }) => {
                  const slot = hasSlotFor(actor, sp);
                  // Kuyruk K68b: Call Lightning alçak tavanda yapılamaz (nedeni satırda).
                  const why = economyBlock(state, actor, { type: 'cast_spell', actorId, spellName: sp.name })
                    ?? ((cl) => (cl ? cloudCastProblem(state, actor, sp, cl) : null))(mechanicsAt(state, sp).cloud);
                  // Görev B1 (kuyruk 14): eğitimsiz zırh / sessizlik: gri, nedeni tek satır; hedef seçimine hiç girilmez.
                  const barred = castBarrierKind(state, actor, sp);
                  return (
                    <Kap key={sp.name} ad={sp.name} onAc={() => bilgiAc({ tur: 'buyu', spell: sp, neden: barred ? B.spellNote.barred[barred] : !slot ? B.spellNote.noSlot : loc(why), not: sigmayanNote(state, sp) })}>
                    <button data-buyu={sp.id} className={barred ? 'menu-satir barred' : 'menu-satir'} disabled={!slot || why !== null || barred !== null} onClick={() => {
                      if (barred) return;
                      if (hemenYapilir(state, sp, kind)) run({ type: 'cast_spell', actorId, spellName: sp.name });
                      // Kuyruk 19: Telekinesis iki adımda (hedef, sonra varış altıgeni ya da havaya kaldır).
                      else if (kind === 'area' && sp.mechanics.telekinesis && state.kuralSurumu !== undefined && state.kuralSurumu >= 16) { setSpell(sp); setTkTarget(null); setTkRepeat(false); setMode('tk'); }
                      else if (kind === 'area') { setSpell(sp); setAreaAct({ kind: 'spell', spell: { ...sp, area: sp.mechanics.aimArea ?? spellAreaAt(state, sp) } }); setAimHex(null); setAimPts([]); setMode('aim'); }
                      // Kuyruk K65c (sürüm 49): panelli duvarlar ortak alan seçicisinde (düz, yay, halka, serbest panel yolu).
                      else if (kind === 'target' && sp.area && mechanicsAt(state, sp).pathRules) { setSpell(sp); setAreaAct({ kind: 'spell', spell: sp }); setAimHex(null); setAimPts([]); setWallShape('path'); setMode('aim'); }
                      // Kuyruk K67b (sürüm 51): Dancing Lights ortak alan seçicisinde (dört ışık / birleşik biçim).
                      else if (danceMax(state, sp)) { setSpell(sp); setChoicePick(null); setAreaAct({ kind: 'spell', spell: sp }); setAimHex(null); setAimPts([]); setMode('aim'); }
                      else if (kind === 'target') { setSpell(sp); setChoicePick(sp.mechanics.conditionChoices?.[0] ?? sp.mechanics.damageChoices?.[0] ?? sp.mechanics.restoreChoices?.[0] ?? sp.mechanics.abilityChoices?.[0] ?? null); setMode('spell'); }
                      // Kuyruk K62 (sürüm 46): Forcecage: hedef altıgen + kutu/kafes seçimi (alan hazır ayarlı).
                      // Kuyruk K65b (sürüm 49): Forcecage serbest şekil: ortak alan seçici (kutu/kafes düğmesi, sayaç).
                      else if (mechanicsAt(state, sp).zone?.cage && freeShapeOf(state, sp)) { setSpell(sp); setChoicePick('box'); setAreaAct({ kind: 'spell', spell: sp }); setAimHex(null); setAimPts([]); setMode('aim'); }
                      else if (mechanicsAt(state, sp).zone?.cage) {
                        setSpell(sp); setChoicePick('box');
                        setPickHexCmd({ make: (h) => ({ type: 'cast_spell', actorId, spellName: sp.name, targetHex: h, ...slotFields(slotPick) }) }); setMode('pickHex');
                      }
                      else if (kind === 'effect') {
                        // Kuyruk S1: seçenekler ve hedef sayısı savaşın kural sürümündeki mekanikten (Suggestion kalıpları, Plane Shift).
                        const msp = { ...sp, mechanics: mechanicsAt(state, sp) };
                        setSpell(msp); setPicked(msp.mechanics.retreat ? [actorId] : []); setChoicePick(msp.mechanics.effect?.choices?.[0] ?? null); setMode('effect');
                      }
                      else if (kind === 'summon') { setSpell(sp); setChoicePick(summonDef(sp.id)?.choice?.options[0] ?? null); setMode('summon'); }
                      else if (kind === 'teleport') { setSpell(sp); setMode('teleport'); }
                      // Control Water girdabı (kural sürümü 84, anahtar `controlWaterWhirlpool`): yaratığın altıgeni seçilir (yalnız geçerli
                      // altıgenler parlar); seçilen slot gider (yarıçap ve zar slotla büyür).
                      else if (whirlpoolCast(state, sp)) {
                        setSpell(sp); setChoicePick('whirlpool');
                        setPickHexCmd({ make: (h) => ({ type: 'cast_spell', actorId, spellName: sp.name, targetHex: h, ...slotFields(slotPick) }) }); setMode('pickHex');
                      }
                      // Kuyruk 19: harita dönüştüren büyüler (Passwall, Stone Shape, Control Water): altıgen seçimi.
                      else if (sp.mechanics.upgrade?.terraform && globalRule(state, 'spellsK19')) {
                        setSpell(sp); setChoicePick(sp.mechanics.upgrade.terraform.mode === 'controlWater' ? 'whirlpool' : null);
                        setPickHexCmd({ make: (h) => ({ type: 'cast_spell', actorId, spellName: sp.name, targetHex: h }) }); setMode('pickHex');
                      }
                      // Kuyruk G6: Wish: bu savaşta karşı tarafın yaptığı büyülerden kopyalanacak olan seçilir, sonra hedef.
                      else if ((sp.mechanics as { wish?: boolean }).wish && globalRule(state, 'spells69')) {
                        const list = wishCandidates(state, session.events, actorId);
                        setSpell({ ...sp, mechanics: { ...sp.mechanics, effect: { targets: 1, side: 'any', choices: list } } } as typeof sp);
                        setPicked([]); setChoicePick(list[0] ?? null); setMode('effect');
                      }
                    }}>
                      <span>{sp.name}{sp.castingTime === 'bonus' && <i className="cost-badge" title={N.fast}>{N.fastMark}</i>}<SpellComps spell={sp} compact silenced={barred === 'silence'} /></span>
                      <small title={loc(why) ?? sigmayanNote(state, sp) ?? undefined}>{sigmayanNote(state, sp) && !barred ? <>{B.spellNote.gmNote} · </> : null}{barred ? B.spellNote.barred[barred] : <>{!slot ? B.spellNote.noSlot : why ? loc(why) : sp.castingTime === 'reaction' ? B.spellNote.reaction : kind === 'area' ? (freeShapeOf(state, sp) ? B.k65.note(freeShapeOf(state, sp)?.maxHexes ?? 0) : sp.rangeFt > 0 ? B.spellNote.range(sp.rangeFt) : B.spellNote.area(sp.area?.sizeFt ?? 0)) : mechanicsAt(state, sp).offCombat ? B.spellNote.offCombat : kind === 'self' ? B.spellNote.self : kind === 'summon' ? t().summons.spellNote(sp.rangeFt) : B.spellNote.range(sp.rangeFt)}{((lf) => (lf ? ` · ${B.k67.light(lf.bright, lf.dim)}` : ''))(spellLightFt(state, sp))}</>}</small>
                      <BuyuOzeti state={state} actor={actor} spell={sp} />
                    </button>
                    </Kap>
                  );
                })}
                </div>
                <button type="button" className="bubble-cancel" onClick={reset}>{t().common.cancel}</button>
              </div>
            );
          })()}

          {/* Görev MENU-HASAR-HAK: Eşya alt menüsü (adet, etki, ortalama); dokunuş sayısı halkadaki düğmelerle aynı. */}
          {active && actor && actorPx && mode === 'idle' && menuOpen && menuPage === 'items' && !optionsOpen && !egitimIzle && (() => {
            const rows = visible(menu.items);
            const size = { w: MENU_W, h: Math.min(box.h - 16, 84 + Math.min(rows.length, 6) * 56) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                <div className="menu-scroll">
                  {rows.map((it) => (
                    <Kap key={it.key} ad={it.label} onAc={() => bilgiAc({ tur: 'oge', item: it, neden: loc(it.reason) })}>
                    <button data-eylem={it.key} className="menu-satir" title={it.tip ?? (actionHint(it.key) || undefined)} disabled={!!it.reason} onClick={() => it.act()}>
                      <span>{it.label}{it.cost && <i className="cost-badge" title={N.fast}>{N.fastMark}</i>}{it.reason && <small className="menu-neden">{loc(it.reason)}</small>}</span>
                      <OgeOzeti state={state} actor={actor} item={it} />
                    </button>
                    </Kap>
                  ))}
                </div>
                <button type="button" data-eylem="back" className="bubble-cancel" onClick={() => { setMenuPage('top'); setMenuMore(0); }}>{N.back}</button>
              </div>
            );
          })()}

          {/* SD2: Özel menüsü: gruplar sekme olarak (Dövüş, Şifa ve koruma, Biçim ve slot, Büyü ve çağrılar, Diğer); yalnız yapılabilen öğeler. */}
          {active && actor && actorPx && mode === 'special' && (() => {
            const gid = (specialTab && specialGroups.includes(specialTab as SpecialGroup) ? specialTab : specialGroups[0]) as SpecialGroup | undefined;
            const rows = gid ? visible(menu.special[gid]) : [];
            const size = { w: MENU_W, h: Math.min(box.h - 16, 84 + (specialGroups.length > 1 ? 40 : 0) + Math.min(rows.length, 6) * 64 + rows.filter((r) => r.reason).length * 18) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                {specialGroups.length > 1 && (
                  <div className="menu-tabs" role="tablist" aria-label={N.special}>
                    {specialGroups.map((g) => (
                      <button key={g} role="tab" aria-selected={g === gid} className={g === gid ? 'on' : 'ghost'} onClick={() => setSpecialTab(g)}>{N.groups[g]}</button>
                    ))}
                  </div>
                )}
                {rows.length === 0 && <small>{N.noSpecialHere}</small>}
                {ortakHak(rows) && <small className="menu-ozet">{ortakHak(rows)}</small>}
                <div className="menu-scroll">
                  {rows.map((it) => (
                    <Kap key={it.key} ad={it.label} onAc={() => bilgiAc({ tur: 'oge', item: it, neden: loc(it.reason)?.replace(`${it.label}: `, '') })}>
                    <button className="menu-satir" title={actionHint(it.key) || undefined} aria-label={`${it.label}${it.cost ? ` (${N.fast})` : ''}${it.reason ? `: ${loc(it.reason)?.replace(`${it.label}: `, '')}` : ''}${it.hak ? `, ${B.menuOzet.hakTam(it.hak)}` : ''}${active && actor ? `, ${ogeMetni(state, actor, it).kisa}` : ''}`} disabled={!!it.reason} onClick={() => it.act()}>
                      <span>{it.label}{it.cost && <i className="cost-badge" title={N.fast}>{N.fastMark}</i>}{it.reason && !it.bitti && <small className="menu-neden">{loc(it.reason)?.replace(`${it.label}: `, '')}</small>}</span>
                      <OgeOzeti state={state} actor={actor} item={it} haksiz={ortakHak(rows) !== null} />
                    </button>
                    </Kap>
                  ))}
                </div>
                <button type="button" className="bubble-cancel" onClick={reset}>{t().common.cancel}</button>
              </div>
            );
          })()}

          {active && target?.pos && (mode === 'attack' || mode === 'spell') && (() => {
            const picker = mode === 'spell' && spell && actor ? pickerHeight(actor, spell) : 0;
            // Cunning Strike seçenekleri (Görev F): başlık + seçenek başına bir satır.
            const cunning = (mode === 'attack' && actor && cunningOptions(actor).max > 0 ? 64 + cunningOptions(actor).options.length * 36 : 0)
              + (mode === 'attack' && actor?.weaponOptions.some((o) => o.mastery === 'push') ? 64 + 3 * 36 : 0);
            const size = { w: 250, h: Math.min(box.h - 16, 40 + choices.length * 56 + picker + cunning) };
            const at = bubbleAt(px(target.pos), size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                <strong>{((x) => maskHp(B.targetHead(target.name, x.hp, x.maxHp, target.ac), x))(gosterilen.combatants[target.id] ?? target)}</strong>{spell && mode !== 'attack' && <SpellComps spell={spell} silenced={castBarrierKind(state, actor as Combatant, spell) === 'silence'} />}
                {choices.map((ch) => (
                  <div className="choice" key={ch.id}>
                    {ch.ikon && <EsyaIkonu id={ch.ikon} size={32} />}
                    <div><span>{ch.label}</span><small>{ch.command ? ch.detail : loc(ch.detail)}</small></div>
                    <button disabled={!ch.command} onClick={() => { if (!ch.command) return; const go = () => run(withOrigin(withCunning(withSlot(withChoice(ch.command as Command), slotPick))));
                      if (ch.cross) confirmCross(`${ch.id}:${target.id}`, ch.cross, go); else go(); }}>{mode === 'spell' ? B.cast : B.hit}</button>
                    {!ch.command && <Why msg={ch.detail || Y.noCommand} />}
                    {pvSet.on && ch.command && <Suspense fallback={null}><PreviewCard state={state} cmd={withOrigin(withCunning(withSlot(withChoice(ch.command), slotPick)))} ctx={contextFor(state, actorId)} disc={disc} settings={pvSet} /></Suspense>}
                  </div>
                ))}
                {mode === 'spell' && spell && (spell.mechanics.conditionChoices ?? spell.mechanics.damageChoices ?? spell.mechanics.restoreChoices ?? spell.mechanics.abilityChoices) && (
                  // Kuyruk 19: seçimli büyü (Blindness/Deafness: durum; Sorcerous Burst: hasar türü).
                  <div className="slot-picker" role="radiogroup" aria-label={N.choicePick}>
                    <small>{N.choicePick}</small>
                    {(spell.mechanics.conditionChoices ?? spell.mechanics.damageChoices ?? spell.mechanics.restoreChoices ?? spell.mechanics.abilityChoices ?? []).map((x) => (
                      <button key={x} role="radio" aria-checked={x === choicePick} className={x === choicePick ? 'on' : 'ghost'} onClick={() => setChoicePick(x)}>
                        {t().builder.featureOption[x] ?? x}</button>
                    ))}
                  </div>
                )}
                {/* Görev SAKATLIK-S3-B: hedefin bu büyüye uyan sakatlıkları (eşleme veride): tek kaldıran büyüde seçim, hepsini kaldıranda bilgi. */}
                {mode === 'spell' && spell && (
                  <SpellInjuryPicker spellId={spell.id} list={target.sakatliklar} value={choicePick} onPick={setChoicePick}
                    auto={spell.mechanics.conditionChoices?.[0] ?? spell.mechanics.restoreChoices?.[0] ?? null} />
                )}
                {mode === 'spell' && spell && actor && <SpellOptions actor={actor} spell={spell} value={slotPick} onChange={setSlotPick} mm={mmPick} onMm={setMmPick} tm={tmPick} onTm={setTmPick} state={state}
                  cmdFor={(slot) => { const c0 = choices.find((x) => x.command)?.command; return c0 ? withOrigin(withSlot(withChoice(c0), slot)) : null; }} />}
                {mode === 'attack' && actor && actor.traits?.includes('brutal-strike') && globalRule(state, 'brutalStrike') && (
                  <fieldset className="cunning-picks">
                    <legend>{N.brutalPick} <small>{N.cunningHint(brutalOptions(actor).max)}</small></legend>
                    {brutalOptions(actor).blows.map((b) => (
                      <label key={b}><input type="checkbox" checked={brutalPicks.includes(b)}
                        onChange={(e: { target: { checked: boolean } }) => setBrutalPicks((p) => (e.target.checked ? [...p, b].slice(-brutalOptions(actor).max) : p.filter((x) => x !== b)))} /> {N.brutalName[b] ?? b}</label>
                    ))}
                  </fieldset>
                )}
                {mode === 'attack' && actor && actor.traits?.includes('tactical-master') && globalRule(state, 'tacticalMaster') && actor.weaponOptions.some((o) => o.mastery) && (
                  <fieldset className="cunning-picks">
                    <legend>{N.tacticalPick}</legend>
                    {(['', 'push', 'sap', 'slow'] as const).map((k) => (
                      <label key={k || 'own'}><input type="radio" name="tactical-pick" checked={tacticalPick === k} onChange={() => setTacticalPick(k)} /> {N.tacticalOpt[k || 'own']}</label>
                    ))}
                  </fieldset>
                )}
                {mode === 'attack' && actor && globalRule(state, 'pushChoice') && actor.weaponOptions.some((o) => o.mastery === 'push') && (
                  <fieldset className="cunning-picks">
                    <legend>{N.pushPick}</legend>
                    {(['auto', 'push', ...(te99On(state) ? ['push5' as const] : []), 'skip'] as const).map((k) => (
                      <label key={k}><input type="radio" name="push-pick" checked={pushPick === k} onChange={() => setPushPick(k)} /> {N.pushOpt[k]}</label>
                    ))}
                  </fieldset>
                )}
                {mode === 'attack' && actor && cunningOptions(actor).max > 0 && (
                  <fieldset className="cunning-picks">
                    <legend>{N.cunning} <small>{N.cunningHint(cunningOptions(actor).max)}</small></legend>
                    {cunningOptions(actor).options.map((o) => (
                      <label key={o}><input type="checkbox" checked={cunningPicks.includes(o)}
                        onChange={(e: { target: { checked: boolean } }) => setCunningPicks((p) => (e.target.checked ? [...p, o] : p.filter((x) => x !== o)))} />
                        {N.cunningName[o] ?? o} (−{CUNNING[o].dice}d6)</label>
                    ))}
                  </fieldset>
                )}
              </div>
            );
          })()}

          {active && actor && actorPx && mode === 'effect' && spell && (() => {
            const E = t().effects;
            const max = effectTargetCount(spell, pickedLevel(actor, slotPick) ?? spell.level);
            const opts = spell.mechanics.effect?.choices ?? [];
            // Görev BICIM-KALAN: Polymorph ailesinde seçilen hedefin biçim listesi; hedef değişince uymayan seçim düşer.
            const polyHedef = spell.mechanics.effect?.polymorph ? state.combatants[picked[0] ?? ''] : undefined;
            const secim = spell.mechanics.effect?.polymorph ? gecerliBicim(state, polyHedef, choicePick) : choicePick;
            const size = { w: polyHedef ? 320 : 250, h: Math.min(box.h - 16, 110 + (opts.length ? 40 : 0) + (polyHedef ? 390 : 0) + pickerHeight(actor, spell)) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            const label = (o: string) => E.choiceName[o] ?? (SKILL_IDS.includes(o as never) ? SKILLS[o as keyof typeof SKILLS].name : o);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                <strong>{E.pick(spell.name, picked.length, max)}</strong>
                <small>{picked.map((id) => state.combatants[id]?.name ?? id).join(', ')}</small>
                {opts.length > 0 && (
                  <label className="fx-choice">{E.choice}{' '}
                    <select value={choicePick ?? ''} onChange={(e: { target: { value: string } }) => setChoicePick(e.target.value)}>
                      {opts.map((o) => <option key={o} value={o}>{label(o)}</option>)}
                    </select>
                  </label>
                )}
                {polyHedef && <PolymorphSecici key={polyHedef.id} state={state} buyucu={actor} hedef={polyHedef} secim={secim} onSec={setChoicePick} />}
                <SpellOptions actor={actor} spell={spell} value={slotPick} onChange={setSlotPick} mm={mmPick} onMm={setMmPick} tm={tmPick} onTm={setTmPick} state={state} />
                <button className="cta" disabled={picked.length === 0} onClick={() => {
                  // Görev OYUNCU-HEDEF-DOST: seçilenlerden biri yalnız `crossSide` ile olabiliyorsa onaylı bayrakla.
                  const cmd: Command = { type: 'cast_spell', actorId, spellName: spell.name, targetIds: picked, ...(secim ? { choice: secim } : {}), ...slotFields(slotPick) };
                  const crossId = picked.find((id) => crossProbe(state, actorId, { type: 'cast_spell', actorId, spellName: spell.name, targetIds: [id], ...(secim ? { choice: secim } : {}) }) === 'cross');
                  if (!crossId) { run(cmd); return; }
                  confirmCross(`effect:${spell.name}:${picked.join(',')}`, state.combatants[crossId]?.side === actor.side ? 'ally' : 'foe', () => run({ ...cmd, crossSide: true } as Command));
                }}>{E.cast}</button>
                {picked.length === 0 && <Why msg={Y.pickTarget} />}
              </div>
            );
          })()}

          {active && actor && actorPx && mode === 'summon' && spell && (() => {
            // Çağırma (Görev R3): tür / nefes türü seçimi ve slot; yer haritada vurgulu altıgenlerden seçilir.
            const S = t().summons;
            const def = summonDef(spell.id);
            const opts = def?.choice?.options ?? [];
            const size = { w: 250, h: Math.min(box.h - 16, 110 + (opts.length ? 40 : 0) + pickerHeight(actor, spell)) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                <strong>{S.head(spell.name, def?.rangeFt ?? spell.rangeFt)}</strong><SpellComps spell={spell} silenced={castBarrierKind(state, actor, spell) === 'silence'} />
                {summonKeys.size === 0 && <small>{castBarrierKind(state, actor, spell) ? B.spellNote.barred[castBarrierKind(state, actor, spell) as 'armor'] : S.noHex}</small>}
                {opts.length > 0 && def?.choice && (
                  <label className="fx-choice">{S.choice[def.choice.kind]}{' '}
                    <select value={choicePick ?? ''} onChange={(e: { target: { value: string } }) => setChoicePick(e.target.value)}>
                      {opts.map((o) => <option key={o} value={o}>{S.choiceName[o] ?? o}</option>)}
                    </select>
                  </label>
                )}
                <SpellOptions actor={actor} spell={spell} value={slotPick} onChange={setSlotPick} mm={mmPick} onMm={setMmPick} tm={tmPick} onTm={setTmPick} state={state} />
                <button type="button" className="bubble-cancel" onClick={reset}>{t().common.cancel}</button>
              </div>
            );
          })()}

          {active && target?.pos && actor && mode === 'shove' && (() => {
            const { to, out } = shovePush(state, actor, target);
            const dc = shoveDc(actor, state);
            const best = shoveSave(state, actor, target, 'push').ability.toUpperCase();
            const grab: Command = { type: 'grapple', actorId, targetId: target.id };
            const canGrab = !!globalRule(state, 'featuresK19');
            const size = { w: 260, h: canGrab ? 215 : 170 };
            const at = bubbleAt(px(target.pos), size, box, tokenR + 8);
            const cmd = (effect: 'push' | 'prone'): Command => ({ type: 'shove', actorId, targetId: target.id, effect });
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w }}>
                <strong>{B.shove.head(target.name, best, dc)}</strong>
                <div className="choice">
                  <div><span>{B.shove.push}</span><small>{to ? (out.ok ? `${hexText(to)}: ${motorText(out.note)}` : B.shove.cantPush(motorText(out.reason))) : B.shove.noPos}</small></div>
                  <button disabled={!out.ok || !!economyBlock(state, actor, cmd('push'))} onClick={() => run(cmd('push'))}>{B.shove.pushBtn}</button>
                  {out.ok && economyBlock(state, actor, cmd('push')) && <Why msg={economyBlock(state, actor, cmd('push'))} />}
                  {pvSet.on && out.ok && <Suspense fallback={null}><PreviewCard state={state} cmd={cmd('push')} ctx={contextFor(state, actorId)} disc={disc} settings={pvSet} /></Suspense>}
                </div>
                <div className="choice">
                  <div><span>{B.shove.prone}</span><small>{target.conditions.includes('Prone') ? B.shove.alreadyProne : 'Prone'}</small></div>
                  <button disabled={!!economyBlock(state, actor, cmd('prone'))} onClick={() => run(cmd('prone'))}>{B.shove.proneBtn}</button>
                  {economyBlock(state, actor, cmd('prone')) && <Why msg={economyBlock(state, actor, cmd('prone'))} />}
                </div>
                {canGrab && (
                  <div className="choice">
                    <div><span>{B.shove.grapple}</span><small>{target.grapple?.by === actor.id ? B.shove.alreadyHeld : B.shove.grappleNote(dc)}</small></div>
                    {(() => { const r = execute(state, grab, contextFor(state, actorId), () => 0.5); return (<>
                      <button disabled={!r.ok} onClick={() => run(grab)}>{B.shove.grappleBtn}</button>
                      {!r.ok && <Why msg={r.error} />}</>); })()}
                  </div>
                )}
              </div>
            );
          })()}

          {active && actor && moveAim && mode === 'idle' && (() => {
            const P = B.preview;
            const oa = moveAim.pv.opportunity;
            const ky = moveAim.pv.kenar;
            const yuru = (dikkatli: boolean) => { const to = moveAim.to; setMoveAim(null); run({ type: 'move', actorId, to, ...(dikkatli ? { dikkatli: true } : {}) }); };
            const ifsa = moveAim.pv.ifsa;
            const size = { w: 260, h: 60 + oa.length * 18 + (ky ? 72 : 0) + (ifsa ? 36 : 0) };
            const at = bubbleAt(px(moveAim.to), size, box, tokenR + 8);
            return (
              <div className="bubble warn" style={{ left: at.x, top: at.y, width: size.w }}>
                {ky && <><strong data-testid="kenar-dc">{P.edge(ky.dc)}</strong><small>{P.edgeOdds(ky.pay, Math.round(ky.p * 100), ky.ft)}</small></>}
                {ifsa && <><strong data-testid="gizli-ifsa">{P.reveal}</strong><small>{t().view.revealWhy[ifsa.neden](state.combatants[ifsa.id]?.name ?? '')}</small></>}
                {(oa.length > 0 || (!ky && !ifsa)) && <strong>{P.moveRisk(oa.length, Math.round(oa.reduce((s, o) => s + o.damage, 0)))}</strong>}
                {oa.map((o, i) => <small key={i}>{P.oa(state.combatants[o.attackerId]?.name ?? o.attackerId, o.at ? hexText(o.at) : '', Math.round(o.damage))}</small>)}
                <div className="choice">
                  <button className="ghost" onClick={() => setMoveAim(null)}>{t().common.cancel}</button>
                  {ky?.dikkatliP !== undefined && <button title={P.edgeCarefulNote} onClick={() => yuru(true)}>{P.edgeCareful(Math.round(ky.dikkatliP * 100))}</button>}
                  <button onClick={() => yuru(false)}>{P.moveGo}</button>
                </div>
              </div>
            );
          })()}

          {/* Görev DOKUNMA: boş altıgene büyü: nişan alındı, onay bekliyor (dikeyde ana düğme kapalı çubukta da görünür). */}
          {active && actor && mode === 'spell' && spell && fireAim && (() => {
            const F = B.bosAtis, fk = hexKey(fireAim);
            const size = { w: 250, h: 130 };
            const at = bubbleAt(px(fireAim), size, box, tokenR + 8);
            return (
              <div className="bubble area-bubble" style={{ left: at.x, top: at.y, width: size.w }} role="dialog" aria-label={F.head(spell.name)} data-testid="bos-atis">
                <strong>{F.head(spell.name)}</strong>
                <small>{forceKeys.has(fk) ? F.force : fireKeys.has(fk) ? F.flammable : F.empty}</small>
                <div className="choice">
                  <button className="ghost" onClick={() => setFireAim(null)}>{t().common.cancel}</button>
                  <button className="cta" onClick={() => fireAt(fireAim)}>{F.go}</button>
                </div>
              </div>
            );
          })()}

          {active && actor && jumpAim && (() => {
            const r = jumpRisks.get(hexKey(jumpAim));
            if (!r) return null;
            const pct = (x: number) => B.jump.pct(Math.round(x * 100));
            const size = { w: 260, h: 150 };
            const at = bubbleAt(px(jumpAim), size, box, tokenR + 8);
            return (
              <div className={`bubble${r.pFall > 0 || r.pBurn > 0.25 ? ' warn' : ''}`} style={{ left: at.x, top: at.y, width: size.w }}>
                <strong>{B.jump.head(r.dc, r.over.length)}</strong>
                <small>{B.jump.roll(`${r.bonus >= 0 ? '+' : ''}${r.bonus}`, r.dc)}</small>
                <small>{B.jump.odds(pct(r.pSafe), pct(r.pBurn), `${r.onFail.damage} ${r.onFail.damageType}${r.onFail.condition ? ` + ${r.onFail.condition}` : ''}`, pct(r.pFall))}</small>
                <div className="choice">
                  <button className="ghost" onClick={() => setJumpAim(null)}>{t().common.cancel}</button>
                  <button onClick={() => { const to = jumpAim; setJumpAim(null); run({ type: 'jump', actorId, to }); }}>{B.jump.go}</button>
                </div>
              </div>
            );
          })()}

          {active && actor && actorPx && mode === 'aim' && areaAct && (() => {
            // Alan önizlemesi (Görev R4): etkilenecek düşman/dost sayısı ve adları, yön okları, slot, onay.
            const A = t().area;
            const sp = areaActSpec(alanSahibi ?? actor, areaAct, mmPick);
            if (!sp) return null;
            const selfShape = sp.spec.origin === 'self' && sp.spec.shape !== 'emanation';
            const needAim = sp.spec.shape !== 'emanation';
            const picker = areaAct.kind === 'spell' ? pickerHeight(actor, areaAct.spell) : 0;
            const size = { w: 260, h: Math.min(box.h - 16, 150 + (selfShape ? 96 : 0) + picker + (areaFreeShape(state, areaAct, choicePick) ? (areaAct.kind === 'spell' && mechanicsAt(state, areaAct.spell).zone?.cage ? 100 : 56) : 0)
              + (areaAct.kind === 'spell' && danceMax(state, areaAct.spell) ? 130 : 0) + (areaAct.kind === 'spell' && airAimable(state, areaAct.spell, mechanicsAt(state, areaAct.spell)) ? 40 : 0)) };
            // Balon alanın ve jetonun üstünü kapatmasın: alanın ağırlık merkezinin karşı kenarına yaslanır.
            const pts = [actorPx, ...area.map(px)];
            const cx = pts.reduce((n, q) => n + q.x, 0) / pts.length;
            const cy = pts.reduce((n, q) => n + q.y, 0) / pts.length;
            const at = { x: cx > box.w / 2 ? 8 : Math.max(8, box.w - size.w - 8), y: Math.max(8, Math.min(box.h - size.h - 8, cy - size.h / 2)) };
            const foes = areaInfo?.foes ?? [];
            const friends = areaInfo?.friends ?? [];
            const multi = areaPointCount(state, areaAct, choicePick, wallShape);
            const freeShape = areaFreeShape(state, areaAct, choicePick);
            const ready = multi > 1 ? aimPts.length > 0 : !needAim || !!aimHex;
            // Kuyruk K67b: Dancing Lights ışıklarını ayrı taşıma balonu (motorun `danceMoveHexes`'i; bonus eylem).
            if (areaAct.kind === 'danceMove') {
              const K = B.k67;
              const done = aimPts.length >= areaAct.count || (areaAct.count === 1 && !!aimHex);
              const pts = areaAct.count > 1 ? aimPts : aimHex ? [aimHex] : [];
              return (
                <div className="bubble area-bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h + 40 }} role="dialog" aria-label={K.moveHead}>
                  <strong>{K.moveHead}</strong>
                  <small>{K.danceCount(pts.length, areaAct.count)} · {K.moveHint(areaAct.count)}</small>
                  <div className="wall-shape" role="group" aria-label={K.moveHead}>
                    <button type="button" disabled={!aimPts.length} onClick={() => setAimPts((ps) => ps.slice(0, -1))}>{B.k65.undo}</button>
                    <button type="button" disabled={!aimPts.length && !aimHex} onClick={() => { setAimPts([]); setAimHex(null); }}>{B.k65.clear}</button>
                  </div>
                  {done && areaInfo?.error && <small className="warn-text">{loc(areaInfo.error)}</small>}
                  {done && !areaInfo?.error && (
                    <small>
                      <span className="area-count foe">{A.foes(foes.length)}</span>{' · '}
                      <span className="area-count friend">{A.friends(friends.length)}</span>
                    </small>
                  )}
                  <button className="cta" disabled={!done || !!areaInfo?.error} onClick={() => run(areaActCommand(actorId, areaAct, aimHex, null, null, null, areaAct.count > 1 ? aimPts : undefined))}>{K.moveGo}</button>
                </div>
              );
            }
            // Kuyruk K62-ACIK: boncuk fırlatma balonu (ortak alan seçicisi; iniş ve küre motorla aynı `beadThrowLanding`).
            if (areaAct.kind === 'bead') {
              const K = B.k62;
              const z = beadsOf(state).find((x) => x.id === areaAct.zoneId);
              return (
                <div className="bubble area-bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h + 60 }} role="dialog" aria-label={K.head}>
                  <strong>{K.head}</strong>
                  <small>{K.dice(z ? beadDice(z) : 0)} · {K.hint}</small>
                  {!aimHex && <small>{A.pickPoint}</small>}
                  {aimHex && areaInfo?.error && <small className="warn-text">{loc(areaInfo.error)}</small>}
                  {aimHex && !areaInfo?.error && (
                    <small>
                      <span className="area-count foe">{A.foes(foes.length)}</span>{' · '}
                      <span className={`area-count friend${friends.length ? ' bad' : ''}`}>{A.friends(friends.length)}</span>
                      {foes.length + friends.length > 0 && <><br />{[...foes, ...friends].map((c) => c.name).join(', ')}</>}
                    </small>
                  )}
                  <button className="cta" disabled={!aimHex || !!areaInfo?.error} onClick={() => run(areaActCommand(actorId, areaAct, aimHex))}>{K.go}</button>
                </div>
              );
            }
            // Kuyruk K66a: yarık yerleştirme balonu (ortak alan seçicisi: dokun, yön, önizleme motorla aynı).
            if (areaAct.kind === 'fissure') {
              const K = B.k66;
              const fb = fissureBudget(state, actor);
              const pick = choicePick ?? 'fissure:4';
              return (
                <div className="bubble area-bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h + 60 }} role="dialog" aria-label={K.head}>
                  <strong>{K.head}</strong>
                  <small>{K.count(fb?.placed ?? 0, fb?.count ?? 0)} · {K.hint}</small>
                  <div className="wall-shape" role="radiogroup" aria-label={K.head} style={{ flexWrap: 'wrap' }}>
                    {K.dir.map((label: string, d: number) => (
                      <button key={d} type="button" role="radio" aria-label={K.dirName[d]} title={K.dirName[d]} aria-checked={pick === `fissure:${d}`} className={pick === `fissure:${d}` ? 'on' : ''} onClick={() => setChoicePick(`fissure:${d}`)}>{label}</button>
                    ))}
                  </div>
                  {!aimHex && <small>{A.pickPoint}</small>}
                  {aimHex && areaInfo?.error && <small className="warn-text">{loc(areaInfo.error)}</small>}
                  {aimHex && !areaInfo?.error && (
                    <small>
                      <span className="area-count foe">{A.foes(foes.length)}</span>{' · '}
                      <span className={`area-count friend${friends.length ? ' bad' : ''}`}>{A.friends(friends.length)}</span>
                      {foes.length + friends.length > 0 && <><br />{[...foes, ...friends].map((c) => c.name).join(', ')}</>}
                    </small>
                  )}
                  <button className="cta" disabled={!aimHex || !!areaInfo?.error} onClick={() => run(areaActCommand(actorId, areaAct, aimHex, null, null, pick))}>{K.go}</button>
                </div>
              );
            }
            return (
              <div className="bubble area-bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }} role="dialog" aria-label={sp.label}>
                <strong>{freeShape ? B.k65.head(sp.label) : A.head(sp.label, sp.spec.sizeFt, t().log.shapeName[sp.spec.shape] ?? sp.spec.shape)}</strong>
                {freeShape && <small>{B.k65.count(aimPts.length, multi)} · {B.k65.hint}</small>}
                {/* Kuyruk K65b (Forcecage): kutu (en çok 4) / kafes (en çok 19). */}
                {freeShape && areaAct.kind === 'spell' && mechanicsAt(state, areaAct.spell).zone?.cage && (
                  <div className="wall-shape" role="radiogroup" aria-label={N.choicePick}>
                    {(['box', 'cage'] as const).map((x) => (
                      <button key={x} type="button" role="radio" aria-checked={x === (choicePick ?? 'box')} className={x === (choicePick ?? 'box') ? 'on' : ''} onClick={() => setChoicePick(x)}>{B.k65.cageKind(N.water[x] ?? x, areaPointCount(state, areaAct, x))}</button>
                    ))}
                  </div>
                )}
                {/* Kuyruk K67b (sürüm 51, Dancing Lights): dört ayrı ışık ya da birleşik biçim. */}
                {areaAct.kind === 'spell' && danceMax(state, areaAct.spell) > 0 && (<>
                  <small>{B.k67.danceCount(choicePick === DANCE_COMBINED ? (aimHex ? 1 : 0) : aimPts.length, multi)} · {B.k67.danceHint}</small>
                  <div className="wall-shape" role="radiogroup" aria-label={B.k67.danceForm}>
                    {([null, DANCE_COMBINED] as const).map((x) => (
                      <button key={x ?? 'four'} type="button" role="radio" aria-checked={(choicePick === DANCE_COMBINED) === (x === DANCE_COMBINED)} className={(choicePick === DANCE_COMBINED) === (x === DANCE_COMBINED) ? 'on' : ''}
                        onClick={() => { setChoicePick(x); setAimPts([]); setAimHex(null); }}>{x ? B.k67.danceOne : B.k67.danceFour}</button>
                    ))}
                  </div>
                </>)}
                {freeShape && (
                  <div className="wall-shape" role="group" aria-label={B.k65.head(sp.label)}>
                    <button type="button" disabled={!aimPts.length || !!(actor && areaAct.kind === 'spell' && freeRemoveProblem(state, actor, areaAct.spell, freeShape, aimPts, aimPts[aimPts.length - 1] as Offset))}
                      onClick={() => setAimPts((ps) => ps.slice(0, -1))}>{B.k65.undo}</button>
                    <button type="button" disabled={!aimPts.length} onClick={() => { setAimPts([]); setAimHex(null); }}>{B.k65.clear}</button>
                  </div>
                )}
                {multi > 1 && !freeShape && !(areaAct.kind === 'spell' && danceMax(state, areaAct.spell)) && <small>{areaPathRules(state, areaAct) ? `${B.k65.panels(aimPts.length, multi)} · ${B.k65.pathHint}` : A.pickPoints(aimPts.length, multi)}</small>}
                {!ready && multi <= 1 && <small>{selfShape ? A.pickDir : A.pickPoint}</small>}
                {ready && areaInfo?.error && <small className="warn-text">{loc(areaInfo.error)}</small>}
                {ready && !areaInfo?.error && (
                  <small>
                    <span className="area-count foe">{A.foes(foes.length)}</span>{' · '}
                    <span className={`area-count friend${friends.length ? ' bad' : ''}`}>{A.friends(friends.length)}</span>
                    {foes.length + friends.length > 0 && <><br />{[...foes, ...friends].map((c) => c.name).join(', ')}</>}
                  </small>
                )}
                {/* NEFES-IKI-KIP: iyileşecek dostlar ve zayıflığı tetiklenen hedefler. */}
                {ready && [false, true].map((rev) => { const l = (areaExtras?.heals ?? []).filter((h) => h.revive === rev).map((h) => `${h.c.name} +${h.amount}`).join(', '); return l && <small key={String(rev)} className="area-heal">{rev ? A.revives(l) : A.heals(l)}</small>; })}
                {ready && !!areaExtras?.triggers.length && <small className="area-trigger">{A.triggers(areaExtras.triggers.map((c) => c.name).join(', '))}</small>}
                {/* Kuyruk K67a: ışık büyüsünün parlak ve loş halkası. */}
                {areaAct.kind === 'spell' && ((lf) => (lf ? <small>{B.k67.light(lf.bright, lf.dim)}</small> : null))(spellLightFt(state, areaAct.spell))}
                {/* Kuyruk K66b: Earthquake: alandaki yapılar (50 hasar, çökecekler ve çöküşün vuracakları). */}
                {ready && !areaInfo?.error && areaAct.kind === 'spell' && ((qs) => {
                  if (!qs) return null;
                  const f = quakeForecast(state, actor, area, qs);
                  if (!f.structures.length) return null;
                  return (
                    <small className={f.friends.length ? 'warn-text' : ''}>
                      {f.falling.length ? B.k66.structures(f.falling.length, f.falling.map((x) => motorText(x.label)).join(', ')) : B.k66.structuresSafe(f.structures.length)}
                      {f.falling.length > 0 && <><br />{B.k66.collapseHits(f.foes.length, f.friends.length)}</>}
                    </small>
                  );
                })(mechanicsAt(state, areaAct.spell).zone?.structures)}
                {selfShape && actor.pos && (
                  <div className="dir-pad" role="group" aria-label={A.directions}>
                    {directionAims(actor.pos, sp.spec.sizeFt, state).map(({ dir, aim }) => (
                      <button key={dir} type="button" className={`dir d${dir}`} aria-label={A.dirName[dir]}
                        onClick={() => setAimHex(aim)}>{['↑', '↗', '↘', '↓', '↙', '↖'][dir]}</button>
                    ))}
                  </div>
                )}
                {sp.spec.shape === 'wall' && (
                  <div className="wall-shape" role="group" aria-label={A.wallShape}>
                    <button type="button" className={wallShape === 'line' ? 'on' : ''} aria-pressed={wallShape === 'line'} onClick={() => setWallShape('line')}>{A.wallStraight}</button>
                    <button type="button" className={wallShape === 'arc' ? 'on' : ''} aria-pressed={wallShape === 'arc'} onClick={() => setWallShape('arc')}>{A.wallArc}</button>
                    {areaAct.kind === 'spell' && (areaAct.spell.mechanics.zone?.solid || areaAct.spell.mechanics.zone?.sideDamage) && (state.kuralSurumu ?? 1) >= 16 && (<>
                      <button type="button" className={wallSide === 'near' ? 'on' : ''} aria-pressed={wallSide === 'near'} onClick={() => setWallSide('near')}>{A.wallNear}</button>
                      <button type="button" className={wallSide === 'far' ? 'on' : ''} aria-pressed={wallSide === 'far'} onClick={() => setWallSide('far')}>{A.wallFar}</button></>)}
                    {/* Kuyruk K65c (sürüm 49): panelli duvarda serbest panel yolu. */}
                    {areaPathRules(state, areaAct) && <button type="button" className={wallShape === 'path' ? 'on' : ''} aria-pressed={wallShape === 'path'} onClick={() => { setWallShape('path'); setAimPts([]); setAimHex(null); }}>{B.k65.wallPath}</button>}
                    {sp.spec.ring && <button type="button" className={wallShape === 'ring' ? 'on' : ''} aria-pressed={wallShape === 'ring'} onClick={() => setWallShape('ring')}>{A.wallRing}</button>}
                  </div>
                )}
                {areaExcludable(state, areaAct) && aimHex && (
                  <button type="button" className={excludeOn ? 'on' : ''} aria-pressed={excludeOn} onClick={() => setExcludeOn((v) => !v)}>{A.exclude(excluded.length)}</button>
                )}
                {/* Kuyruk K73c (sürüm 64+): havada merkez: önce altıgen, sonra yükseklik (5 ft adım). */}
                {areaAct.kind === 'spell' && airAimable(state, areaAct.spell, mechanicsAt(state, areaAct.spell)) && (
                  <div className="wall-shape" role="group" aria-label={B.k73c.centerHeight(airFt)}>
                    <small>{B.k73c.centerHeight(airFt)}</small>
                    <button type="button" disabled={airFt <= 0} onClick={() => setAirFt((v) => Math.max(0, v - 5))} aria-label={B.k73c.down5}>−5</button>
                    <button type="button" onClick={() => setAirFt((v) => v + 5)} aria-label={B.k73c.up5}>+5</button>
                  </div>
                )}
                {areaAct.kind === 'spell' && <SpellOptions actor={actor} spell={areaAct.spell} value={slotPick} onChange={setSlotPick} mm={mmPick} onMm={setMmPick} tm={tmPick} onTm={setTmPick} state={state}
                  cmdFor={(slot) => (ready && !areaInfo?.error ? areaActCommand(actorId, areaAct, needAim ? aimHex : null, slot, wallShape === 'line' || wallShape === 'path' ? null : wallShape,
                    areaAct.kind === 'spell' && danceMax(state, areaAct.spell) ? (choicePick === DANCE_COMBINED ? DANCE_COMBINED : null) : areaAct.kind === 'spell' && freeShape && mechanicsAt(state, areaAct.spell).zone?.cage ? choicePick ?? 'box' : areaAct.kind === 'spell' && (areaAct.spell.mechanics.zone?.solid || areaAct.spell.mechanics.zone?.sideDamage) ? wallSide : null, multi > 1 ? aimPts : undefined,
                    areaExcludable(state, areaAct) ? excluded : undefined, airFt) : null)} />}
                {/* Kuyruk K65b: Forcecage'de önizleme kartı yok (hasar/durum yok, "etkisiz" yanıltır); içeride kalacaklar yukarıdaki listede. */}
                {pvSet.on && ready && !areaInfo?.error && !(areaAct.kind === 'spell' && freeShape && mechanicsAt(state, areaAct.spell).zone?.cage) && <Suspense fallback={null}><PreviewCard state={state} ctx={contextFor(state, actorId)} disc={disc} settings={pvSet}
                  cmd={areaActCommand(actorId, areaAct, needAim ? aimHex : null, slotPick, wallShape === 'line' || wallShape === 'path' ? null : wallShape,
                    areaAct.kind === 'spell' && danceMax(state, areaAct.spell) ? (choicePick === DANCE_COMBINED ? DANCE_COMBINED : null) : areaAct.kind === 'spell' && freeShape && mechanicsAt(state, areaAct.spell).zone?.cage ? choicePick ?? 'box' : areaAct.kind === 'spell' && (areaAct.spell.mechanics.zone?.solid || areaAct.spell.mechanics.zone?.sideDamage) ? wallSide : null, multi > 1 ? aimPts : undefined,
                    areaExcludable(state, areaAct) ? excluded : undefined, airFt)} /></Suspense>}
                <button className="cta" disabled={!ready || !!areaInfo?.error}
                  onClick={() => run(areaActCommand(actorId, areaAct, needAim ? aimHex : null, slotPick, wallShape === 'line' || wallShape === 'path' ? null : wallShape,
                    areaAct.kind === 'spell' && danceMax(state, areaAct.spell) ? (choicePick === DANCE_COMBINED ? DANCE_COMBINED : null) : areaAct.kind === 'spell' && freeShape && mechanicsAt(state, areaAct.spell).zone?.cage ? choicePick ?? 'box' : areaAct.kind === 'spell' && (areaAct.spell.mechanics.zone?.solid || areaAct.spell.mechanics.zone?.sideDamage) ? wallSide : null, multi > 1 ? aimPts : undefined,
                    areaExcludable(state, areaAct) ? excluded : undefined, airFt))}>
                  {areaAct.kind === 'spell' ? B.cast : A.go(foes.length + friends.length)}
                </button>
              </div>
            );
          })()}

          {active && actor && actorPx && mode === 'areas' && (() => {
            // Alan eylemleri listesi: canavarın alanlı saldırıları ve Dragonborn nefesi (Görev R4).
            const A = t().area;
            const list: Array<{ key: string; label: string; act: AreaAct; why: string | null }> = [
              ...areaAttacksOf(actor).map((x) => ({ key: `m${x.index}`, label: x.name, act: { kind: 'monster', index: x.index } as AreaAct,
                why: !x.ready ? A.recharge : economyBlock(state, actor, { type: 'monster_attack', actorId, targetId: '', attackIndex: x.index }) })),
              ...(breathOf(actor)?.spec.shapes ?? []).map((sh) => ({ key: `b${sh.shape}`, label: A.breathShape(sh.shape, sh.sizeFt), act: { kind: 'breath', shape: sh.shape } as AreaAct,
                why: !breathOf(actor)?.spell && (actor.resources[actor.breath?.resource ?? ''] ?? 0) <= 0 ? A.noUses : economyBlock(state, actor, { type: 'breath_weapon', actorId, shape: sh.shape, targetHex: actor.pos as Offset }) })),
            ];
            const size = { w: MENU_W, h: Math.min(box.h - 16, 12 + list.length * 64) };
            const at = bubbleAt(actorPx, size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                {list.map((x) => (
                  <Kap key={x.key} ad={x.label} onAc={() => bilgiAc({ tur: 'alan', act: x.act as AlanEylemi, ad: x.label, neden: loc(x.why) })}>
                  <button className="menu-satir" disabled={x.why !== null} onClick={() => { setAreaAct(x.act); setAimHex(null); setAimPts([]); setMode('aim'); }}>
                    <span>{x.label}</span><small>{loc(x.why) ?? ''}</small>
                    <small className="menu-ozet">{[alanOzeti(state, actor, x.act as AlanEylemi), x.act.kind === 'breath' ? nefesHaki(actor) : ''].filter(Boolean).join(' · ')}</small>
                  </button>
                  </Kap>
                ))}
              </div>
            );
          })()}
          </>, ptBody)}

          {/* Kuyruk 33: boss kartı (efsanevi eylemler, in olayı) kısa özet; düdükle çağrılan yoldaş boss değildir. */}
          {active && bosses(gosterilen).filter(({ c }) => c.hp > 0 && !c.asleep && !c.yoldas?.duduk && !karadulAna(c)).map(({ c, spec }) => (
            <div key={`boss-${c.id}`} className="goals-strip boss-card" aria-label={B.boss.title}>
              <span className="goal">☠ {B.boss.legendary(c.name, legendaryLeft(c, spec, state), legendaryUses(c, spec, state), spec.actions.map((x) => (getLang() === 'en' ? x.en : x.tr)).join(', '))}</span>
              {c.resources.legendaryResistance !== undefined && <span className="goal">🛡 {B.boss.resistance(c.resources.legendaryResistance)}</span>}
              {ruleOf(state, 'lairEruption') && <span className="goal">🌋 {B.boss.lair}</span>}
              {sayaclar.filter((x) => x.ownerId === c.id).map(sayacSatiri)}
            </div>
          ))}
          {/* Görev MALEK-CAGIRMA: efsanevi eylemi olmayan (kartı çizilmeyen) çağıranın geri sayımı. */}
          {sayaclar.some((x) => !bosses(state).some(({ c }) => c.id === x.ownerId)) && (
            <div className="goals-strip boss-card" aria-label={B.boss.title}>
              {sayaclar.filter((x) => !bosses(state).some(({ c }) => c.id === x.ownerId)).map(sayacSatiri)}
            </div>
          )}
          {setup && gd && hasMapGoals(gd) && (() => {
            const Q = t().oda.goal;
            const G = t().goals;
            const items = [
              ...gd.list.filter((g) => { const n = needsOf(g); return n.hexes || n.object; }).map((g) => ({ id: g.id, kind: g.kind as string, needs: [...(needsOf(g).hexes ? ['hex' as const] : []), ...(needsOf(g).object ? ['object' as const] : [])], hexes: g.hexes?.length ?? 0, pending: isPending(g) })),
              ...pendingItems(gd).filter((x) => x.kind === 'fail').map((x) => ({ id: x.id, kind: 'fail', needs: x.needs, hexes: 0, pending: true })),
            ];
            const left = pendingItems(gd).length;
            const cur = goalPick ? items.find((x) => x.id === goalPick.id) : undefined;
            const toggle = (id: string, how: GoalPick['how']) => { const next = openGoalTool({ mode, goalPick }, goalPick?.id === id && goalPick.how === how ? null : { id, how }); setMode(next.mode as Mode); setGoalPick(next.goalPick); if (next.goalPick) { setMenuOpen(false); setOptionsOpen(false); } };
            return (
              <div className="goals-strip goal-setup-strip" aria-label={Q.stripTitle} data-testid="goal-strip">
                {goalPick?.how === 'hex'
                  ? <strong>{Q.hexTitle(cur?.hexes ?? 0)}</strong>
                  : <><strong>{Q.stripTitle}</strong> <span className="mute">{left > 0 ? Q.warn(left) : Q.stripHelp}</span></>}
                {items.map((it) => (
                  <span key={it.id} className={`goal pending-goal${it.pending ? '' : ' ready'}`}>
                    {it.kind === 'fail' ? Q.failObject : (G.kind as Record<string, string>)[it.kind]}{it.needs.includes('hex') ? ` (${Q.hexCount(it.hexes)})` : ''}
                    {it.needs.includes('hex') && <button type="button" className={goalPick?.id === it.id && goalPick.how === 'hex' ? 'on' : ''} onClick={() => toggle(it.id, 'hex')}>{it.hexes ? Q.editHex : Q.markHex}</button>}
                    {it.needs.includes('object') && it.pending && <button type="button" className={goalPick?.id === it.id && goalPick.how === 'obj' ? 'on' : ''} onClick={() => toggle(it.id, 'obj')}>{Q.pickObject}</button>}
                    {it.needs.includes('object') && it.pending && <button type="button" className={goalPick?.id === it.id && goalPick.how === 'place' ? 'on' : ''} onClick={() => toggle(it.id, 'place')}>{Q.placeObject}</button>}
                  </span>
                ))}
                {goalPick && (
                  <span className="goal-pick-note" role="status">
                    {goalPick.how === 'hex' ? Q.tapHex : goalPick.how === 'obj' ? Q.tapObject : Q.placeNote}
                    {goalPick.how === 'hex' && <button type="button" onClick={() => setGd(clearHexes(gd, goalPick.id))}>{Q.clear}</button>}
                    {' '}<button type="button" className="cta" onClick={() => { const next = openGoalTool({ mode, goalPick }, null); setGoalPick(null); setMode(next.mode as Mode); }}>{Q.markDone}</button>
                  </span>
                )}
              </div>
            );
          })()}
          {state.goals?.ad ? <GorevSeridi state={gosterilen} /> : state.goals && (state.goals.list.length > 0 || (state.goals.fail?.length ?? 0) > 0) && (
            <div className="goals-strip" aria-label={t().goals.title}>
              {(gosterilen.goals ?? state.goals).list.map((g) => {
                const st = goalStatus(gosterilen, g);
                return <span key={g.id} className={`goal ${st}`}>{st === 'done' ? '✓' : st === 'failed' ? '✗' : '•'} {goalText(g, gosterilen)}</span>;
              })}
              {state.goals.list.length > 1 && <span className="goal-mode">({state.goals.mode === 'all' ? t().goals.all : t().goals.any})</span>}
              {(state.goals.fail ?? []).map((f, i) => <span key={`f${i}`} className={`goal fail${failHit(gosterilen, f) ? ' failed' : ''}`}>✗ {failText(f, gosterilen)}</span>)}
            </div>
          )}
          {state.map?.objective && (
            <div className="objective">{B.objective(civiliansAlive(gosterilen), state.map.objective.total)}
              {state.map.objective.strict ? B.objectiveStrict(state.map.objective.needed) : ''}</div>
          )}
{inPt(<>
          {active && actor && gateAim && gm.gate && (() => {
            const size = { w: 250, h: Math.min(box.h - 16, 40 + actor.weaponOptions.length * 56) };
            const at = bubbleAt(px(gm.gate.at), size, box, tokenR + 8);
            return (
              <div className="bubble" style={{ left: at.x, top: at.y, width: size.w, maxHeight: size.h }}>
                <strong>{B.gate}</strong>
                {actor.weaponOptions.map((w) => (
                  <div className="choice" key={w.label}>
                    <div><span>{savasSilahAdi(actor, motorText(w.label))}</span><small>{w.damage}</small></div>
                    <button onClick={() => gm.gate && run({ type: 'attack_gate', actorId, at: gm.gate.at, option: w })}>{B.hit}</button>
                  </div>
                ))}
                {actor.weaponOptions.length === 0 && <small>{B.noWeapon}</small>}
              </div>
            );
          })()}
          </>, ptBody)}
{inPt(<>
          {/* Kuyruk K71c (sürüm 58+): Hava görünümü: düğme ve düzey seçici (0'dan üst sınıra; kaydırılır). Seçili düzeyde
              olmayan jetonlar soluk ve dokunulmaz; uçabilen sıradaki yaratık vurgulu altıgene o düzeyde birleşik uçuşla gider. */}
          {havaVar && (() => {
            // Görev BINEK-DENIZ-HAVA: kontrollü bineğin binicisinde uçuş bineğin (`mv`).
            const flyer = !!mv && active && canAirMove(state, mv);
            const ceil = ceilingFt(state);
            const capFt = flyer && mv ? altitudeCapFt(state, mv) : ceil !== null ? Math.max(0, ceil - 5) : flyCapFt(state);
            const top = Math.floor(capFt / 5);
            const levels = Array.from({ length: top + 1 }, (_, i) => top - i);
            const count = (l: number) => Object.values(state.combatants).filter((c) => c.pos && c.hp > 0 && !c.summon?.gone && ((b) => b.lo <= l && l <= b.hi)(bandOf(c))).length;
            return (
              <div className={`air-panel${airView ? ' open' : ''}${mode !== 'idle' ? ' away' : ''}`} role="group" aria-label={B.k71c.panel}>
                <button className={`hud-btn small${airView ? ' on' : ''}`} aria-pressed={airView} title={B.k71c.toggleTitle}
                  onClick={() => { setAirView((v) => !v); setAirLevel(Math.min(top, Math.max(0, actor ? levelOf(actor.altitudeFt ?? 0) : 0))); }}>{B.k71c.toggle}</button>
                {airView && (
                  <>
                    <div className="air-levels" role="listbox" aria-label={B.k71c.levels}>
                      {levels.map((l) => (
                        <button key={l} role="option" aria-selected={l === airLevel} className={`air-level${l === airLevel ? ' on' : ''}${count(l) ? ' busy' : ''}`}
                          ref={l === airLevel ? (el) => el?.scrollIntoView?.({ block: 'nearest' }) : undefined}
                          onClick={() => setAirLevel(l)}>{B.k71c.level(l * 5, count(l))}</button>
                      ))}
                    </div>
                    <div className="air-hint">{flyer ? B.k71c.hintFly(airLevel * 5) : B.k71c.hintView(airLevel * 5)}</div>
                  </>
                )}
              </div>
            );
          })()}
          {/* Kuyruk K72: kat seçici (çok katlı bina; sürüm 60+). */}
          {katlarOf(state).length > 0 && state.status === 'active' && (
            <div className={`air-panel kat-panel${katFt !== null ? ' open' : ''}${mode !== 'idle' ? ' away' : ''}`} role="group" aria-label={B.k72.panel}>
              <button className={`hud-btn small${katFt !== null ? ' on' : ''}`} aria-pressed={katFt !== null} title={B.k72.toggleTitle}
                onClick={() => setKatFt((v) => (v === null ? (actor?.altitudeFt ?? 0) : null))}>{B.k72.toggle}</button>
              {katFt !== null && (
                <>
                  <div className="air-levels" role="listbox" aria-label={B.k72.panel}>
                    {[...katlarOf(state)].sort((a, b) => b.ft - a.ft).map((k) => (
                      <button key={k.id} role="option" aria-selected={katFt === k.ft} className={`air-level${katFt === k.ft ? ' on' : ''}`} onClick={() => setKatFt(k.ft)}>
                        {B.k72.floor((getLang() === 'en' ? k.en : k.ad) ?? k.id, k.ft)}</button>
                    ))}
                    <button role="option" aria-selected={katFt === 0} className={`air-level${katFt === 0 ? ' on' : ''}`} onClick={() => setKatFt(0)}>{B.k72.ground}</button>
                  </div>
                  <div className="air-hint">{B.k72.hint}</div>
                </>
              )}
            </div>
          )}
          {active && actor && (
            <div className="economy" aria-label={B.economy.label}>
              <span className={engel || (actor.economy.action && actor.economy.attacksLeft === 0) ? 'spent' : ''}>{B.economy.action(actor.economy.attacksLeft)}</span>
              <span className={engel || actor.economy.bonus ? 'spent' : ''}>{B.economy.bonus}</span>
              <span className={engel || actor.economy.reaction ? 'spent' : ''}>{B.economy.reaction}</span>
              <span className={engel?.hareketYok ? 'spent' : ''}>{B.economy.move(Math.max(0, speedHexes(mv ?? actor, state) - (mv ?? actor).movementUsed), speedHexes(mv ?? actor, state))}</span>
            </div>
          )}
          {/* SD2: alt şerit tek satır (Eylem · Hızlı eylem · Tepki · Hareket); irtifa, tırmanma, bırak/al düğmeleri ayrı bir satırda. */}
          {active && actor && mv && !engel?.hareketYok && (
            <div className="economy economy-extra" aria-label={B.economy.label}>
              {/* Kuyruk S2 (sürüm 41): irtifa, dikey hareket (uçan), elindekini bırak, yerden al. */}
              {ruleVersion(state) >= 41 && (mv.altitudeFt ?? 0) > 0 && <span>{climbingAloft(mv) ? B.k68.climbing(mv.altitudeFt ?? 0, atCeiling(state, mv)) : B.s2.altitude(mv.altitudeFt ?? 0)}</span>}
              {/* Kuyruk K68b (sürüm 52): tavanlı haritada üst sınır (tavan − boy); düğme sınırda kapalı, nedeni ipucunda. */}
              {(flySpeed(mv) > 0 || climbingAloft(mv)) && ceilingFt(state, mv.pos) !== null && <span>{B.k68.cap(altitudeCapFt(state, mv))}</span>}
              {/* Kuyruk U1a: süzülme ve yaratık başına uçuş sınırı, zorunlu iniş. */}
              {hovers(mv) ? <span title={B.u1a.hover(altitudeCapFt(state, mv))}>{B.u1a.hoverShort(altitudeCapFt(state, mv))}</span>
                : ownFlyCapFt(mv) !== null && ceilingFt(state, mv.pos) === null ? <span>{B.u1a.cap(altitudeCapFt(state, mv))}</span> : null}
              {mv.effects?.some((e) => e.pkGlide) && flySpeed(mv) > 0 && <span>{B.u1a.glide}</span>}
              {/* Görev ARAYUZ-SADE-5: yerden kalkış Hareket menüsünde (`vert-flyUp`); satırda yalnız havadayken. */}
              {ruleVersion(state) >= 41 && flySpeed(mv) > 0 && (mv.altitudeFt ?? 0) > 0 && (
                <>
                  {((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.s2.up}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) + 5 })}
                  {<button className="hud-btn small" onClick={() => run({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) - 5 })}>{B.s2.down}</button>}
                </>
              )}
              {/* Kuyruk K68b (sürüm 52): tırmanma hızıyla duvara/tavana (Spider Climb…): duvar dibinde ya da duvarda/tavanda. */}
              {/* SADE-5: duvar dibinde başlangıç Hareket menüsünde (`vert-climbUp`); satırda yalnız duvarda/tavandayken. */}
              {ruleVersion(state) >= 52 && !fliesOrHovers(mv) && climbs(mv, state) && mv.pos && climbingAloft(mv) && (
                <>
                  {((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.k68.climbUp}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) + 5 })}
                  {(mv.altitudeFt ?? 0) > 0 && ((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.k68.climbDown}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) - 5 })}
                </>
              )}
              {/* Kuyruk K71b (sürüm 57+): tırmanma hızı olmayan (Çeviklik tırmanıcısı): duvar dibinde onaylı başlangıç (Çeviklik
                  kontrolü), duvarda tırman/in (çarpanlı). */}
              {/* SADE-5: Çeviklik tırmanışının başlangıcı (kontrollü) Hareket menüsünde (`vert-climbStart`, açıklamada DC); satırda
                  yalnız duvardayken tırman/in. */}
              {dexClimber(state, mv) && climbingAloft(mv) && ((k: number) => (
                <>
                  {((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.k71.climbUp(k)}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) + 5 })}
                  {((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.k71.climbDown(k)}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) - 5 })}
                </>
              ))(holdSurface(state, mv)?.carpan ?? 2)}
              {/* Kuyruk K73c (sürüm 64+): kazma (yer altına in / yüzeye çık) ve dalış (derin suda 5 ft aşağı/yukarı), nefes sayacı. */}
              {/* SADE-5: kazmaya ve dalışa başlama Hareket menüsünde (`vert-burrow`, `vert-dive`); satırda yer altındayken/batıkken. */}
              {canBurrow(state, mv) && mv.burrowed && ((cmd: Command) => (
                <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? B.k73c.burrowHint} onClick={() => run(cmd)}>{B.k73c.surface}</button>
              ))({ type: 'vertical_move', actorId: mv.id, toFt: 0 })}
              {k73cOn(state) && inWater(state, mv) && (mv.altitudeFt ?? 0) < 0 && (
                <>
                  {((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? B.k73c.diveHint} onClick={() => run(cmd)}>{B.k73c.dive}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) - 5 })}
                  {(mv.altitudeFt ?? 0) < 0 && ((cmd: Command) => <button className="hud-btn small" disabled={!!tryWhy(cmd)} title={loc(tryWhy(cmd)) ?? undefined} onClick={() => run(cmd)}>{B.k73c.rise}</button>)({ type: 'vertical_move', actorId: mv.id, toFt: (mv.altitudeFt ?? 0) + 5 })}
                  {submerged(state, actor) && <span className="breath-note" title={B.k73c.breathHint}>{breathesWater(actor) ? B.k73c.breathWater : B.k73c.breath(actor.mapStatus.breath ?? 0, breathLimit(actor))}</span>}
                </>
              )}
              {/* Kuyruk K68b (sürüm 52): Jump: yerinde yüksek zıplama (bu tur yakın dövüşte dikey erişim). */}
              {highJumpReachFt(state, actor) > 0 && <span>{B.k68.jumped(highJumpReachFt(state, actor))}</span>}
              {ruleVersion(state) >= 41 && Object.values(state.combatants).filter((c) => (c.altitudeFt ?? 0) > 0 && c.effects?.some((e) => e.levitate && e.sourceId === actorId)).map((c) => (
                <span key={`lev${c.id}`}>
                  <button className="hud-btn small" onClick={() => run({ type: 'vertical_move', actorId, targetId: c.id, toFt: (c.altitudeFt ?? 0) + 5 })}>{`${c.name} ${B.s2.up}`}</button>
                  <button className="hud-btn small" onClick={() => run({ type: 'vertical_move', actorId, targetId: c.id, toFt: (c.altitudeFt ?? 0) - 5 })}>{`${c.name} ${B.s2.down}`}</button>
                </span>
              ))}
              {/* SADE-5: silah bırak, büyü kitabı ve yerden al Eşya menüsünde (`held-`). */}
              {/* Kuyruk P11: saklı büyüyü ateşle (hedef: seçili hedef ya da kendisi). */}
              {actor.effects?.find((e) => e.storedSpell) && <button className="hud-btn small" onClick={() => run({ type: 'spell_followup', actorId, targetId: targetId ?? actorId, choice: 'sakli', ...(aimHex ? { targetHex: aimHex } : {}) })}>{B.p11.fire(actor.effects.find((e) => e.storedSpell)?.storedSpell?.spellName ?? '')}</button>}
              {/* Kuyruk P12: dostun mühürlü büyüsünü tetikle (dostun ekonomisi harcanmaz); kitap Eşya menüsünde (SADE-5). */}
              {Object.values(state.combatants).filter((c) => c.id !== actorId && c.side === actor.side && c.hp > 0 && c.effects?.some((e) => e.storedSpell?.allies)).map((c) => (
                <button key={`seal${c.id}`} className="hud-btn small" onClick={() => run({ type: 'spell_followup', actorId, sourceId: c.id, targetId: targetId ?? actorId, choice: 'sakli', ...(aimHex ? { targetHex: aimHex } : {}) })}>
                  {B.p12.allyFire(c.name, c.effects?.find((e) => e.storedSpell)?.storedSpell?.spellName ?? '')}</button>
              ))}
            </div>
          )}
          </>, ptBody)}
          {setup && gd && pendingItems(gd).length > 0 && <span className="goal-warn" role="status">{t().oda.goal.warn(pendingItems(gd).length)}</span>}
{inPt(<>
          {setup && <button className="hud-cta" data-testid="battle-start" onClick={startBattle}>{B.start}</button>}
          </>, ptBar)}
          {bossIntro && (
            <Suspense fallback={<div className="boss-intro-cover" aria-hidden="true" />}>
              <BossIntro plan={bossIntro} label={B.bossIntroSkip} onDone={() => setBossIntro(null)} />
            </Suspense>
          )}
          {endVideo?.shown && state.status === 'finished' && (
            <Suspense fallback={null}>
              <EndVideo plan={endVideo.plan} label={B.endVideoSkip} stopJingle={leaveBattleEnd} onDone={() => setEndVideo(null)} />
            </Suspense>
          )}
          {endFx && !endVideo && state.status === 'finished' && <Suspense fallback={null}><EndFx outcome={endFx} /></Suspense>}
          {exploreOn && (
            <div className="hud-banner explore">
              <span>{B.explore.hint}</span>
              <button onClick={() => cikis()}>{props.exitLabel ?? B.newBattle}</button>
            </div>
          )}
          {state.status === 'finished' && !endVideo && !exploreOn && (() => {
            const sum = battleSummary(session.events, state);
            return (
              <div className="hud-banner summary">
                <div className="summary-head">
                  {gorevKaldi(state) && !akinSavasi ? <GorevSonucu state={state} akin={false} /> : <strong>{state.winner === 'party' ? B.summary.party : gorevKaldi(state) ? t().goals.mission.headFailed : B.summary.enemies}</strong>}
                  <span>{B.summary.rounds(sum.rounds)}</span>
                  {ozgurUyesizBitti(state) && <span>{t().log.ozgurUyeYok}</span>}
                  {sum.civilians && <span>{B.summary.civilians(sum.civilians.saved, sum.civilians.dead)}</span>}
                  {!state.goals?.ad && state.goals?.list.length ? <span className="goal-results">{t().goals.result}: {state.goals.list.map((g) => {
                    const st = goalStatus(state, g);
                    return `${st === 'done' ? '✓' : st === 'failed' ? '✗' : '–'} ${goalText(g, state)}`;
                  }).join(' · ')}</span> : null}
                  {state.explore && <button onClick={() => setExploring(true)}>{B.explore.go}</button>}
                  <button onClick={() => cikis()}>{props.exitLabel ?? B.newBattle}</button>
                </div>
                {(akinSavasi || !gorevKaldi(state)) && <GorevSonucu state={state} akin={akinSavasi} />}
                {!egitim && <NewDiceNotice />}
                <TeslimAkibeti state={state} {...(props.watch ? {} : { onChoose: (choice) => setSession((s) => dispatch(s, { type: 'surrender_fate', choice, zaman: new Date().toISOString() }, Math.random, GM_CONTEXT)) })} />
                <SavasKartlari events={session.events} state={state} />
                <table>
                  <thead><tr>{B.summary.cols.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {sum.rows.map((r) => (
                      <tr key={r.id} className={r.side}>
                        <td>{r.name}{r.civilian ? B.summary.civilian : ''}</td><td>{r.dealt}</td><td>{r.taken}</td><td>{r.healed}</td><td>{r.downed}</td>
                        <td>{r.hpEnd}/{r.maxHp} {B.summary.status[r.status] ? `(${B.summary.status[r.status]})` : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()}
{inPt(<>
          {active && actor?.side === 'enemies' && !egitim && !(otoOyna && enemyRun > 0) && (
            <button className="hud-btn enemy-play" aria-busy={dice.dusunuyor} onClick={() => setEnemyRun((n) => n + 1)}>{dice.dusunuyor ? B.enemyThinking : B.enemyPlay}</button>
          )}
          {/* Görev DOKUNMA: baygın karakterde tek yapılacak iş kapalı çekmecede de elde. */}
          {portrait && engel && actor?.side === 'party' && !egitimIzle && (!props.watch || watchCtl) && (
            <button className="hud-cta" data-testid="engel-bitir" onClick={() => run({ type: 'end_turn', actorId })}>{N.end}</button>
          )}
          {active && !engel && actor?.side === 'party' && (actor.summon || actor.yoldas) && (
            <button className="hud-btn enemy-play" disabled={!!uzakYz} onClick={() => { if (watchCtl) setUzakYz({ id: actor.id, adim: 0, gonderilen: null }); else yzOyna((rng) => cagriTuru(session, rng)); reset(); }}>{t().summons.autoplay}</button>
          )}
          </>, ptBar)}

          <div className={`hud-corner bl${logOpen ? ' open' : ''}`}>
            <div className={`toasts${toastUstte ? ' ust' : ''}`} style={toastUstte ? { bottom: box.h - BILDIRIM_UST_PX } : undefined} aria-live="polite">
              {!logOpen && toasts.map((t) => <div key={t.id} className={`toast${t.error ? ' error' : ''}${t.discovery ? ' discovery' : ''}`}>{t.text}</div>)}
            </div>
            {logOpen && (
              <ol className="log-box">
                <li className="log-tools"><label><input type="checkbox" checked={logSummary} onChange={(e) => {
                  const v = e.target.checked; setLogSummary(v); try { localStorage.setItem('rpg-battle-tur-ozeti', v ? '1' : '0'); } catch { /* yok */ } }} /> {t().log.summaryToggle}</label></li>
                {[...logLines].reverse().slice(0, 60).map((ln) => {
                  const open = logOpenRows.has(ln.key);
                  return (
                    <li key={ln.key} className={`log-${ln.kind}${ln.detail.length ? ' expandable' : ''}${open ? ' open' : ''}`}
                      title={ln.detail.length && !open ? t().log.expandHint : undefined}
                      onClick={ln.detail.length ? () => setLogOpenRows((s) => { const n = new Set(s); if (n.has(ln.key)) n.delete(ln.key); else n.add(ln.key); return n; }) : undefined}>
                      {ln.injury && <SakatlikGlyph id={ln.injury} size={16} />}{ln.head}{ln.dtypes?.map((d) => <DamageChip key={d} type={d} label={glyphLabel(d, lang)} />)}{ln.detail.length > 0 && !open && <span className="log-more"> ▸</span>}
                      {open && <ul className="log-detail">{ln.detail.map((d, k) => <li key={k}>{d}</li>)}</ul>}
                    </li>
                  );
                })}
              </ol>
            )}
            <button className="hud-btn" onClick={() => setLogOpen((o) => !o)}>{B.log(logOpen)}</button>
          </div>

          {teslimIds && state.status === 'active' && (
            <TeslimOnayi ids={teslimIds} state={state} left={Math.max(8, box.w / 2 - 140)} onCancel={() => setTeslimIds(null)}
              onGo={() => { const ids = teslimIds; setTeslimIds(null); setEnemyRun(0); dice.play((rng) => dispatch(session, { type: 'surrender', ids }, rng, GM_CONTEXT)); reset(); }} />
          )}
          {confirmWake && sleepingDragon(state) && (
            <div className="bubble warn" style={{ left: Math.max(8, box.w / 2 - 140), top: 60, width: 280 }} role="dialog" aria-label={B.wakeDialog.label}>
              <strong>{B.wakeDialog.title}</strong>
              <small>{B.wakeDialog.text(sleepingDragon(state)?.name ?? '')}</small>
              <div className="choice">
                <button className="ghost" onClick={() => setConfirmWake(false)}>{t().common.cancel}</button>
                <button onClick={() => { setConfirmWake(false); run({ type: 'wake_dragon' }); }}>{B.wakeDialog.go}</button>
              </div>
            </div>
          )}

          {infoHex && (
            <div className={`hud-corner tr info-box${bilgiYeri?.sol ? ' sol' : ''}`} style={bilgiYeri ? { maxWidth: bilgiYeri.maxWidth } : undefined}>
              <span>{mode === 'jump' && jumpRisks.get(hexKey(infoHex))
                ? B.jump.info(jumpRisks.get(hexKey(infoHex))?.dc ?? 0, jumpRisks.get(hexKey(infoHex))?.over.length ?? 0, Math.round((jumpRisks.get(hexKey(infoHex))?.pFall ?? 0) * 100))
                : mode === 'jump' && fromPos && jumpKeys.has(hexKey(infoHex)) ? B.jump.flyInfo(lavaOver(state, fromPos, infoHex).length) : ''}
                {(() => { const who = occupantAt(state, infoHex); return who?.civilian ? `${displayName(who)} · ` : ''; })()}
                {/* Kuyruk MB6: altıgendeki bineğin binicisi ya da binicinin bineği (yalnız görsel). */}
                {(() => { const who = occupantAt(state, infoHex); const rid = who?.rider ? state.combatants[who.rider] : undefined; const mnt = who?.riding ? state.combatants[who.riding] : undefined;
                  return rid ? `${B.mb6.ridden(displayName(rid))} · ` : mnt ? `${B.mb6.riding(displayName(mnt))} · ` : ''; })()}
                {terrainInfo(state, infoHex, actor, { raw: storedHexRaw() })}
                {(() => { const who = occupantAt(state, infoHex); return who ? <NefsGucler state={state} c={who} kisa /> : null; })()}</span>
              <button className="hud-btn small" aria-label={t().common.close} onClick={() => setInfoHex(null)}>✕</button>
            </div>
          )}

          {setup && selected && state.combatants[selected]?.civilian && (() => {
            // Kurulumda masum görünümü (GM): 8 görselden biri; aynı görsel birden çok masumda olabilir.
            const c = state.combatants[selected] as Combatant;
            return (
              <div className="civ-picker" role="group" aria-label={B.civPicker(c.name)}>
                <strong>{B.civPicker(c.name)}</strong>
                <div className="civ-grid">
                  {CIVILIAN_LOOKS.map((l) => (
                    <button key={l.id} className={l.id === c.gorselId ? 'on' : ''} aria-pressed={l.id === c.gorselId}
                      onClick={() => setSession((s) => dispatch(s, { type: 'choose_civilian_art', actorId: c.id, gorselId: l.id }, Math.random, GM_CONTEXT))}>
                      <img src={`${BASE}${l.image}`} alt="" draggable={false} />
                      <span>{l.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {setup && selected && (() => {
            // Kurulumda yapılan çağırma (Find Familiar ritüeli, Görev R3; Animate Dead, Görev S1): biçim ve tür seçilir,
            // yaratık sahibinin yanında belirir. Her büyü için ayrı satır.
            const c = state.combatants[selected];
            // Kuyruk MB6: kurulumda yapılan çağırmalar `summons.json` `setup` bayrağından (Phantom Steed 70+'da çağırma, döküm süresi 1 dakika ya da ritüel).
            const rituals = c && !c.summon && c.pos ? spells.filter((sp) => c.spellNames.includes(sp.name) && summonDef(sp.id)?.setup && mechanicsAt(state, sp).kind === 'summon') : [];
            if (!c || rituals.length === 0) return null;
            const F = t().summons, SU = t().setupUi;
            return (
              <div className="civ-picker familiar-picker" role="group" aria-label={F.familiar.title(c.name, rituals[0]?.name ?? '')}>
                {rituals.map((ritual) => {
                  const def = summonDef(ritual.id, state.kuralSurumu ?? 1) as NonNullable<ReturnType<typeof summonDef>>;
                  const form = famForm && def.forms?.includes(famForm) ? famForm : def.forms?.[0] ?? '';
                  const kind = famType && def.choice?.options.includes(famType) ? famType : def.choice?.options[0] ?? '';
                  return (
                    <div key={ritual.id} className="setup-summon">
                      <strong>{F.familiar.title(c.name, ritual.name)}</strong>
                      <small>{def.setupSlot ? F.familiar.noteSlot : def.mount ? F.familiar.noteMount : F.familiar.note}</small>
                      {(def.forms ?? []).length > 0 && (
                        <label className="fx-choice fx-stack"><span className="fx-label">{SU.familiarForm}</span>
                          <select value={form} onChange={(e: { target: { value: string } }) => setFamForm(e.target.value)}>
                            {(def.forms ?? []).map((f) => <option key={f} value={f}>{getMonster(f).name}</option>)}
                          </select>
                        </label>
                      )}
                      {def.choice && (
                        <>
                          <label className="fx-choice fx-stack"><span className="fx-label">{def.choice.kind === 'creatureType' ? SU.familiarType : F.choice[def.choice.kind]}</span>
                            <select value={kind} onChange={(e: { target: { value: string } }) => setFamType(e.target.value)}>
                              {def.choice.options.map((o) => <option key={o} value={o}>{def.choice?.kind === 'creatureType' ? (SU.familiarKind[o] ?? F.choiceName[o] ?? o) : F.choiceName[o] ?? o}</option>)}
                            </select>
                          </label>
                          {def.choice.kind === 'creatureType' && <small className="mute familiar-kind-note">{SU.familiarKindNote}</small>}
                        </>
                      )}
                      <button className="cta" onClick={() => dice.play((rng) => dispatch(session, { type: 'cast_spell', actorId: c.id, spellName: ritual.name, ...(form ? { form } : {}), ...(kind ? { choice: kind } : {}) }, rng))}>
                        {F.familiar.cast(ritual.name)}
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {setup && selected && ws92On(state) && (() => {
            // Görev WS92: kurulumda Wild Shape biçiminde başla (kullanım harcanır; biçim savaş sonunda biter).
            const c = state.combatants[selected];
            const f = c && !c.summon && c.pos ? wildShapeFeature(c) : undefined;
            if (!c || !f) return null;
            const SU = t().setupUi;
            if (c.shape) return <div className="civ-picker familiar-picker" role="group" aria-label={SU.wildStart(c.name)}><small>{SU.wildStartIn(c.shape.name)}</small></div>;
            const forms = availableForms(monsters, c, state.kuralSurumu ?? 1);
            const left = f.resource ? resourceLeft(c, f.resource) : 0;
            if (!forms.length || left <= 0) return null;
            const pick = forms.find((m) => m.id === startForm) ?? forms[0]!;
            return (
              <div className="civ-picker familiar-picker" role="group" aria-label={SU.wildStart(c.name)}>
                <div className="setup-summon">
                  <strong>{SU.wildStart(c.name)}</strong>
                  <small>{SU.wildStartNote(left)}</small>
                  <label className="fx-choice fx-stack"><span className="fx-label">{SU.wildStartForm}</span>
                    <select value={pick.id} onChange={(e: { target: { value: string } }) => setStartForm(e.target.value)}>
                      {forms.map((m) => <option key={m.id} value={m.id}>{m.name} (CR {m.cr})</option>)}
                    </select>
                  </label>
                  <button className="cta" onClick={() => dice.play((rng) => dispatch(session, { type: 'wild_shape', actorId: c.id, form: pick.id }, rng))}>{SU.wildStartGo(pick.name)}</button>
                </div>
              </div>
            );
          })()}

          {setup && selected && (() => {
            // Görev MB6b (B22): Game Master kurulumunda "binmiş başla" (motorun `mount`/`dismount` komutu, kurulumda GM bağlamı).
            const c = state.combatants[selected];
            if (!c) return null;
            const cands = setupMountCandidates(state, c.id);
            const on = c.riding ? state.combatants[c.riding] : undefined;
            if (!cands.length && !on) return null;
            const M = B.mb6b;
            return (
              <div className="civ-picker familiar-picker setup-mount" role="group" aria-label={M.setupTitle(c.name)}>
                <strong>{M.setupTitle(c.name)}</strong>
                <small>{M.setupNote}</small>
                {cands.map((m) => (
                  <button key={m.id} className="hud-btn" onClick={() => dice.play((rng) => dispatch(session, { type: 'mount', actorId: c.id, mountId: m.id }, rng, GM_CONTEXT))}>{M.setupMount(m.name)}</button>
                ))}
                {on && <button className="hud-btn" onClick={() => dice.play((rng) => dispatch(session, { type: 'dismount', actorId: c.id }, rng, GM_CONTEXT))}>{M.setupDismount} ({on.name})</button>}
              </div>
            );
          })()}

          {setup && selected && (() => {
            // Kuyruk K64b (sürüm 48): koruma alanı (Magic Circle 1 dakika, Hallow 24 saat): yalnızca kurulumda, büyücünün altıgeninde.
            const c = state.combatants[selected];
            const wards = c && !c.summon && c.pos ? c.spellNames.filter((n) => setupWardOf(state, n) && !(state.map?.zones ?? []).some((z) => z.ward && z.casterId === c.id && z.name === n)) : [];
            if (!c || wards.length === 0) return null;
            const W = t().battle.k64;
            return (
              <div className="civ-picker familiar-picker" role="group" aria-label={W.wardTitle(c.name)}>
                {wards.map((n) => (
                  <div key={n} className="setup-summon">
                    <strong>{W.wardTitle(c.name)}: {n}</strong>
                    <small>{W.wardNote(setupWardOf(state, n)?.kind === 'hallow')}</small>
                    <button className="cta" onClick={() => dice.play((rng) => dispatch(session, { type: 'cast_spell', actorId: c.id, spellName: n }, rng))}>{W.wardCast(n)}</button>
                    {setupWardOf(state, n)?.kind === 'circle' && (
                      <button className="hud-btn" onClick={() => dice.play((rng) => dispatch(session, { type: 'cast_spell', actorId: c.id, spellName: n, choice: 'ters' }, rng))}>{W.wardReverse}</button>
                    )}
                  </div>
                ))}
              </div>
            );
          })()}

{inPt(<>
          {timings && !bitti && diceQueue.length > 0 && (
            <Suspense fallback={null}>
              <DiceTray items={diceQueue} timings={timings} theme={diceTheme} allow3d={dice3dAllowed(diceAnim, reduceMotion)}
                onDone={(id) => setDiceQueue((q) => q.filter((x) => x.id !== id))} onSkip={() => setDiceQueue([])} />
            </Suspense>
          )}
          {portrait && !sheetOpen && hedefOncesi(5)}
          </>, ptPeek)}
{inPt(<>
          {dice.reaction && (
            <ReactionPrompt key={`${dice.reaction.reactorId}:${dice.reaction.trigger}:${session.events.length}`} request={dice.reaction} state={state} onAnswer={dice.answer}
              {...(dice.reactionRemote ? { note: t().odaCevrimici.remoteWait(state.combatants[dice.reaction.reactorId]?.name ?? '?') }
                : { onSorma: () => { okSus.sustur(state, dice.reaction!.reactorId); dice.answer(null); } })} />
          )}
          {dice.pending && (
            <DicePrompt key={dice.pending.step} request={dice.pending.request}
              whoName={dice.pending.request.by ? state.combatants[dice.pending.request.by]?.name ?? null : null}
              onEnter={dice.enter} onAuto={dice.autoRoll} onCancel={() => { setEnemyRun(0); dice.cancel(); uzakBitti(t().dice.cancel); }}
              {...(dice.pending.remote ? { note: t().odaCevrimici.remoteWait(dice.pending.request.by ? state.combatants[dice.pending.request.by]?.name ?? '?' : '?') } : {})} />
          )}
          {uzakFlow.reaction && (
            <ReactionPrompt key={`uzak:${istemRef.current?.id ?? ''}`} request={uzakFlow.reaction} state={state} onAnswer={uzakFlow.answer} note={t().odaCevrimici.remoteFrom}
              onSorma={() => { okSus.sustur(state, uzakFlow.reaction!.reactorId); uzakFlow.answer(null); }} />
          )}
          {uzakFlow.pending && (
            <DicePrompt key={`uzak:${istemRef.current?.id ?? ''}`} request={uzakFlow.pending.request} note={t().odaCevrimici.remoteFrom}
              whoName={uzakFlow.pending.request.by ? state.combatants[uzakFlow.pending.request.by]?.name ?? null : null}
              onEnter={uzakFlow.enter} onAuto={uzakFlow.autoRoll}
              onCancel={() => { const p = istemRef.current; istemRef.current = null; uzakFlow.cancel(); if (p?.kind === 'dice') p.answer(null); }} />
          )}
          </>, ptBody)}

          {drawerId && state.combatants[drawerId] && (
            <Drawer c={gosterilen.combatants[drawerId] ?? state.combatants[drawerId] as Combatant} state={gosterilen} guncelDurum={state} onClose={() => setDrawerId(null)}
              notes={gosterilen.combatants[drawerId]?.asleep ? wakeNotes(state) : undefined}
              {...(gmAraclari && !egitim ? { onSurrender: (ids: string[]) => { setDrawerId(null); setTeslimIds(ids); } } : {})}
              onExhaustion={!props.solo && state.status === 'active' ? (level) => setSession((s) => dispatch(s, { type: 'set_exhaustion', targetId: drawerId, level }, Math.random, GM_CONTEXT)) : undefined}
              {...(gmAraclari && !egitim && state.status !== 'finished' ? { onIzin: (izin: YoldasIzni) => setSession((s) => dispatch(s, { type: 'companion_permission', targetId: drawerId, izin }, Math.random, GM_CONTEXT)) } : {})}
              onInspire={!props.solo && state.status === 'active' && heroic112On(state) ? (passToId) => setSession((s) => dispatch(s, { type: 'grant_inspiration', targetId: drawerId, ...(passToId ? { passToId } : {}) }, Math.random, GM_CONTEXT)) : undefined}
              onAiRole={!props.solo && state.status === 'active' ? (role) => setSession((s) => dispatch(s, { type: 'set_ai_role', targetId: drawerId, role: role ?? null }, Math.random, GM_CONTEXT)) : undefined}
              onEndPossession={!props.solo && state.status === 'active' && possessedEffect(state.combatants[drawerId]) ? () => setSession((s) => dispatch(s, { type: 'possession_leave', actorId: drawerId, gm: true }, Math.random, GM_CONTEXT)) : undefined} />
          )}
        </div>
      </div>
  );
  // Görev DOKUNMA: geri tuşu: açık olan en üstteki şey kapanır, hiçbiri yoksa çıkış sorulur (`ui/savasGeri.ts`). Giriş sahnesi, başlık
  // videosu, mesaj/zar/not pencereleri kendi kaydıyla önce kapanır.
  const [soru, setSoru] = useState<CikisDurumu | null>(null);
  useEffect(() => { if (bitti) { setSoru(null); setDiceQueue([]); } }, [bitti]);
  useGeri(true, () => {
    // Başlık videosu henüz açılmadı: atlanır, sonuç tablosu görünür.
    if (endVideo) { setEndVideo(null); return; }
    const adim = savasGeriAdimi({
      onay: !!teslimIds || confirmWake, cekmece: !!drawerId || !!cardId, secenekler: optionsOpen, gunluk: logOpen,
      bilgi: !!infoHex, masaAraci: !!sisArac || !!cizimArac, hedef: mode !== 'idle' && (!!targetId || !!fireAim || !!jumpAim || gateAim), kip: mode !== 'idle' || walkAim || !!moveAim || !!jumpAim,
      altMenu: active && menuOpen && menuPage !== 'top', secim: setup && !!selected, altCekmece: sheetOpen, kesif: exploring && bitti,
    }, bitti);
    switch (adim) {
      case 'onay': setTeslimIds(null); setConfirmWake(false); break;
      case 'cekmece': setDrawerId(null); setCardId(null); break;
      case 'secenekler': setOptionsOpen(false); break;
      case 'gunluk': setLogOpen(false); break;
      case 'bilgi': setInfoHex(null); break;
      case 'masaAraci': setSisArac(null); setCizimArac(null); break;
      case 'hedef': setTargetId(null); setFireAim(null); setJumpAim(null); setGateAim(false); break;
      case 'kip': reset(); break;
      case 'altMenu': setMenuPage('top'); setMenuMore(0); break;
      case 'secim': setSelected(null); break;
      case 'altCekmece': setSheet(false); break;
      case 'kesif': setExploring(false); break;
      case 'cik': cikis(); break;
      case 'sor': setSoru(props.watch ? 'izleme' : egitim ? 'egitim' : setup ? 'kurulum' : kaydet() ? 'kayitli' : 'kayitsiz'); break;
    }
  });
  const cikisSorusu = soru ? <CikisSorusu durum={soru} onCancel={() => setSoru(null)} onGo={() => { setSoru(null); cikis(); }} /> : null;
  // Görev YOLDAS-DUDUK: çağırma penceresi; yaratık seçilince yeri haritadan seçilir.
  const cagirPenceresi = cagirAcik && actor?.duduk && active && !bitti ? (
    <Suspense fallback={null}>
      <DudukPenceresi kim={actor.name} cagiran={actor.duduk} sik={(actor.ownerId ? props.sik?.liste(actor.ownerId) : null) ?? actor.duduk.sik ?? []}
        yer={(m) => { const s = cagriSigar(state, actor, m.id); return s ? { boy: s.boy } : { neden: t().duduk.sigmaz }; }}
        {...(actor.ownerId && props.sik?.liste(actor.ownerId) ? { onSik: (canavar: string, ekle: boolean) => props.sik?.yaz(actor.ownerId as string, canavar, ekle) } : {})}
        onKapat={() => setCagirAcik(false)}
        onSec={(duduk, canavar, ad, gorunen) => {
          reset();
          setPickHexCmd({ make: (h) => ({ type: 'call_companion', actorId, duduk, canavar, targetHex: h, ...(ad ? { ad } : {}) }), hint: t().duduk.yerSec(gorunen), yerler: cagriSigar(state, actor, canavar)?.yerler ?? [] });
          setMode('pickHex'); setMenuOpen(false);
        }} />
    </Suspense>
  ) : null;
  const bilgiKarti = bilgi && actor && !bitti && bilgi.kim === actorId ? <Suspense fallback={null}><BilgiKarti state={state} actor={actor} istek={bilgi.istek} onClose={() => setBilgi(null)} /></Suspense> : null;
  // Görev ODA-1: salt izlemede üst şerit (dokunma kapalı; yalnız çıkış).
  const baglantiDurumu = props.watch?.connection?.() ?? 'bagli';
  const watchBar = props.watch ? (
    <div className={`oda-izle-bar${watchCtl ? ' playing' : ''}${baglantiDurumu !== 'bagli' ? ' kopuk' : ''}`} role="status" data-testid="oda-izle-bar">
      <span>{baglantiDurumu === 'yeniden' ? props.watch.connectionNote?.() ?? t().odaCevrimici.reconnecting : baglantiDurumu === 'koptu' ? t().odaCevrimici.reconnectFailed : watchCtl ? t().odaCevrimici.playing : t().odaCevrimici.watching}</span>
      <button type="button" onClick={() => cikis()}>{props.exitLabel ?? t().odaCevrimici.leaveWatch}</button>
    </div>
  ) : kararBar;
  const mesajDugmesi = odaHost || props.watch
    ? <Suspense fallback={null}><OdaMesajDugmesi gm={!props.watch} {...(odaId ? { odaId } : {})} />
      <ZarGunluguDugmesi gm={!props.watch} {...(odaId ? { odaId } : {})} />
      <NotDefteriDugmesi gm={!props.watch} {...(odaId ? { odaId } : {})} />
      {odaHost && odaId && masaOzetAcik && <MasaOzetiPenceresi odaId={odaId} state={session.state} onClose={() => setMasaOzetAcik(false)} />}
      {odaHost && odaId && sisArac && <SisPaneli odaId={odaId} arac={sisArac} onArac={setSisArac} onClose={() => setSisArac(null)} />}
      {cizimArac && <CizimPaneli {...(odaId ? { odaId } : {})} gm={!props.watch} arac={cizimArac} onArac={setCizimArac} onClose={() => setCizimArac(null)} />}</Suspense>
    : null;
  const egitimKatmani = egitim ? (
    <Suspense fallback={null}>
      <EgitimKatmani state={state} events={session.events} {...egitim} mesgul={!!dice.pending || diceQueue.length > 0} {...(portrait ? {} : { yer: { [actorPx && actorPx.y > box.h * 0.6 ? 'top' : 'bottom']: Math.max(0, (stage.vh - box.h) / 2) + (actorPx && actorPx.y > box.h * 0.6 ? 100 : 48) } })} ekran={{ mode, menuOpen, menuPage, portrait, sheetOpen, targetId,
        spellId: spell?.id ?? null, movable: new Set([...movable.keys()].filter((k) => !kendiGovde.has(k))), secilebilir: glowing, ...(attackReason ? { attackReason } : {}), ...(spellReason ? { spellReason } : {}) }} />
    </Suspense>
  ) : null;
  if (!portrait) {
    return (
      <div className={`mb-screen${props.watch && !watchCtl ? ' watching' : ''}`}>
        {watchBar}{mesajDugmesi}{egitimKatmani}{bilgiKarti}{cagirPenceresi}{cikisSorusu}
        {stageNode}
        <p className="portrait-hint">{B.portrait}</p>
      </div>
    );
  }
  // Görev D: telefon dikey: üstte sıra şeridi (+ seçenekler), ortada harita, altta iki konumlu çekmece.
  const S = B.sheet;
  const barLabel = setup ? B.hint.setup : mode === 'spell' && fireAim ? B.bosAtis.again : mode === 'idle' && walkAim && !moveAim ? B.hint.walk : mode === 'idle' && engel && !moveAim && !jumpAim ? engel.neden : mode === 'idle' && !moveAim && !jumpAim ? S.actions : modeHint[mode] || S.actions;
  const canCancel = mode !== 'idle' || walkAim || !!moveAim || !!jumpAim;
  return (
    <div className={`mb-screen portrait${props.watch && !watchCtl ? ' watching' : ''}`}>
      {watchBar}{mesajDugmesi}{egitimKatmani}{bilgiKarti}{cagirPenceresi}{cikisSorusu}
      <div className="pt-top" ref={setPtTop} />
      <div className="pt-map" ref={setPtMap}>{stageNode}</div>
      {!bitti && <div className={`pt-sheet${sheetOpen ? ' open' : ''}`} data-testid="sheet" role="region" aria-label={S.label}
        style={{ height: `calc(${sheetOpen ? sheetH : SHEET_BAR_H}px + env(safe-area-inset-bottom, 0px))` }}>
        <div className="pt-peek" ref={setPtPeek} />
        <div className="pt-bar"
          onPointerDown={(e: { clientY: number }) => { sheetSwipe.current = { y: e.clientY, swallow: false }; }}
          onPointerUp={(e: { clientY: number }) => {
            const d = sheetSwipe.current;
            if (!d) return;
            const dy = e.clientY - d.y;
            if (Math.abs(dy) > 24) { d.swallow = true; setSheet(dy < 0); }
          }}>
          <button type="button" className="pt-handle" data-testid="sheet-handle" aria-expanded={sheetOpen} aria-label={sheetOpen ? S.close : S.open}
            onClick={() => { if (sheetSwipe.current?.swallow) { sheetSwipe.current = null; return; } setSheet(!sheetOpen); }}>
            <span className="pt-grip" aria-hidden="true" />
            <span className="pt-label">{barLabel}</span>
            <span className="pt-caret" aria-hidden="true">{sheetOpen ? '▾' : '▴'}</span>
          </button>
          {sheetCta && (
            <button type="button" className="cta pt-go" disabled={sheetCta.disabled}
              onClick={() => ptBody?.querySelector<HTMLButtonElement>('.area-bubble button.cta')?.click()}>{sheetCta.label}</button>
          )}
          {canCancel && <button type="button" className="pt-cancel" aria-label={t().common.cancel} onClick={reset}>✕</button>}
          <div className="pt-bar-slot" ref={setPtBar} />
        </div>
        <div className="pt-body" ref={setPtBody} />
      </div>}
    </div>
  );
}

/** Gizli jetonun örtüsü: kum yığını, yaprak öbeği ya da gölge (yarı saydam, jetonun alt yarısı). */
function HideCoverArt(props: { kind: 'sand' | 'leaves' | 'shadow'; x: number; y: number; r: number }) {
  const { kind, x, y, r } = props;
  if (kind === 'sand') {
    return (
      <g className="hide-cover sand">
        <path d={`M ${x - r * 1.15} ${y + r * 0.95} Q ${x - r * 0.5} ${y + r * 0.05} ${x} ${y + r * 0.2} Q ${x + r * 0.55} ${y - r * 0.05} ${x + r * 1.15} ${y + r * 0.95} Z`} />
        <path d={`M ${x - r * 0.7} ${y + r * 0.6} q ${r * 0.25} -${r * 0.15} ${r * 0.5} 0 M ${x + r * 0.1} ${y + r * 0.45} q ${r * 0.25} -${r * 0.15} ${r * 0.5} 0`} className="ripple" />
      </g>
    );
  }
  if (kind === 'leaves') {
    const leaf = (cx: number, cy: number, rot: number, i: number) => (
      <ellipse key={i} cx={cx} cy={cy} rx={r * 0.34} ry={r * 0.17} transform={`rotate(${rot} ${cx} ${cy})`} />
    );
    return (
      <g className="hide-cover leaves">
        {[[-0.7, 0.55, -30], [-0.25, 0.75, 20], [0.25, 0.6, -15], [0.7, 0.7, 35], [0, 0.35, 70], [-0.5, 0.15, 50], [0.55, 0.2, -50]]
          .map(([dx, dy, rot], i) => leaf(x + (dx ?? 0) * r, y + (dy ?? 0) * r, rot ?? 0, i))}
      </g>
    );
  }
  return <ellipse className="hide-cover shadow" cx={x} cy={y + r * 0.2} rx={r * 1.15} ry={r * 0.95} />;
}

/**
 * Göz-çizgili simge (gizli, saklanılabilir): renk körü için yalnız renge güvenilmez; bölgede kesikli çerçeve ile birlikte.
 */
function EyeSlash(props: { x: number; y: number; r: number }) {
  const { x, y, r } = props;
  return (
    <g className="eye-slash" transform={`translate(${x},${y})`}>
      <circle r={r} />
      <path d={`M ${-r * 0.62} 0 Q 0 ${-r * 0.6} ${r * 0.62} 0 Q 0 ${r * 0.6} ${-r * 0.62} 0 Z`} />
      <circle r={r * 0.2} className="pupil" />
      <path d={`M ${-r * 0.6} ${r * 0.6} L ${r * 0.6} ${-r * 0.6}`} className="slash" />
    </g>
  );
}
