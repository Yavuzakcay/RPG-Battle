/** Görev EJDER-ADLARI: görünen adlarda eski ek kalmadı; eski adla yazılmış kayıt yeni adla, eksiksiz açılır. */
import { describe, expect, it, vi } from 'vitest';
import { bossDengeEski, gemTamEski, getMonster, katalogMonsters, monsters } from '../data';
import { chooseCommand } from '../battle/ai';
import { combatantFromMonster, startBattle } from '../battle/create';
import { mk } from '../battle/fixtures';
import { seeded } from '../sim/balance';
import { fxShots } from '../ui/fx/fxPlan';
import { applyEvent } from '../battle/reduce';
import { createSession, dispatch, type Session } from '../ui/session';
import { restoreSession, serializeSession } from './battleSave';
import { paketOku, paketYaz, sablondanKayit } from './bossAtolye';
import { CANAVARLARIM_KEY, canavarlarimYukle } from './bossAtolyeStore';
import { ejderAdlariniYenile, yeniEjderAdi } from './ejderAdlari';

const ESKI_EK = /(tiny|nair|nite|zar)$/i;
const HATLAR = { Alpha: ['alphlet', 'alphyr', 'alphadrake', 'alphawyrm'], Omega: ['omeglet', 'omegyr', 'omegadrake', 'omegawyrm'], Delta: ['deltlet', 'deltyr', 'deltadrake', 'deltawyrm'],
  Sigma: ['sigmlet', 'sigmyr', 'sigmadrake', 'sigmawyrm'], Gamma: ['gamlet', 'gammyr', 'gammadrake', 'gammawyrm'] };
const YENI = ['dust', 'shard', 'lith', 'tain'], ESKI = ['tiny', 'nair', 'nite', 'zar'];
const EJDERLER = Object.entries(HATLAR).flatMap(([hat, idler]) => idler.map((id, i) => ({ id, yeni: hat + YENI[i]!, eski: hat + ESKI[i]! })));

describe('EJDER-ADLARI: görünen adlar', () => {
  it('hiçbir canavarın adı (eski kural sürümü kayıtları dahil) eski eklerle bitmez', () => {
    const hepsi = [...monsters, ...katalogMonsters, ...Object.values(bossDengeEski.canavarlar), ...Object.values(gemTamEski.canavarlar)];
    expect(hepsi.length).toBeGreaterThan(500);
    expect(hepsi.filter((m) => ESKI_EK.test(m.name)).map((m) => `${m.id}: ${m.name}`)).toEqual([]);
  });

  it('20 taş ejderha yeni adında, bütün kural sürümlerinde', () => {
    for (const e of EJDERLER) for (const v of [119, 131, 134, undefined]) {
      expect(combatantFromMonster(getMonster(e.id), { id: 'W', ...(v ? { kuralSurumu: v } : {}) }).name, `${e.id} ${v}`).toBe(e.yeni);
    }
  });

  it('eski ad yalnız kendi kimliğinde ve bütün sözcükken çevrilir', () => {
    for (const e of EJDERLER) { expect(yeniEjderAdi(e.eski, e.id)).toBe(e.yeni); expect(yeniEjderAdi(`${e.eski} 2`)).toBe(`${e.yeni} 2`); }
    expect(yeniEjderAdi('Alphawyrm')).toBe('Alphatain');
    expect(yeniEjderAdi('Alphazard')).toBe('Alphatain');
    expect(yeniEjderAdi('Alphazar', 'lich')).toBe('Alphazar');
    expect(yeniEjderAdi('Alphazar Avcısı')).toBe('Alphazar Avcısı');
  });
});

/** Ejderhaya karşı `n` komut oynanmış savaş (iki tarafı yapay zekâ oynar). */
function savas(id: string, kural: number, n: number): Session {
  const foe = combatantFromMonster(getMonster(id), { id: 'W', kuralSurumu: kural });
  const { state, events } = startBattle('w', 'd-z-zemin', [mk('A', { ownerId: 'p1', name: 'Mara', hp: 400, maxHp: 400 }), foe], seeded(3), { map: { id: 'col' }, kuralSurumu: kural });
  let s = createSession(state, events);
  const rng = seeded(5);
  const yap = (cmd: Parameters<typeof dispatch>[1]) => { s = dispatch(s, cmd, rng); if (s.error) throw new Error(s.error); };
  yap({ type: 'place', actorId: 'A', at: { col: 2, row: 2 } });
  yap({ type: 'place', actorId: 'W', at: { col: 12, row: 2 } });
  yap({ type: 'start_battle' });
  for (let i = 0; i < n && s.state.status === 'active'; i++) yap(chooseCommand(s.state));
  return s;
}
/** Oynanan olayların canavar efektleri (sprite adları). */
const efektler = (s: Session): string[] => {
  const out: string[] = [];
  let st = (s.events[0] as Extract<Session['events'][number], { type: 'battle_started' }>).state;
  for (const e of s.events.slice(1)) { out.push(...fxShots([e], st).map((x) => JSON.stringify(x.sprite))); st = applyEvent(st, e); }
  return out;
};

describe('EJDER-ADLARI: eski kayıt', () => {
  it('kısa metin: ejderha ve günlük yeni adla; aynı adı taşıyan karakter varsa dokunulmaz', () => {
    const j = (pc: string) => JSON.stringify({ e: [{ name: 'Alphazar 2', side: 'enemies', monsterId: 'alphawyrm' }, { name: pc, side: 'party', monsterId: null }, { text: 'Alphazar 2: dalar\nAlphazar 2 çıktı' }] });
    expect(ejderAdlariniYenile(j('Mara'))).toBe(j('Mara').replaceAll('Alphazar', 'Alphatain'));
    expect(ejderAdlariniYenile(j('Alphazar'))).toBe(j('Alphazar'));
    expect(ejderAdlariniYenile('{"name":"Mara"}')).toBe('{"name":"Mara"}');
  });

  for (const [id, kural] of [['alphawyrm', 131], ['omegyr', 119], ['gammadrake', 217], ['sigmlet', 159]] as const) {
    it(`${id} (kural sürümü ${kural}): eski adlı kayıt aynı durumla, yeni adla açılır; jeton ve efektler aynı; oynanır`, () => {
      const { eski, yeni } = EJDERLER.find((e) => e.id === id)!, s = savas(id, kural, 24);
      const metin = serializeSession(s).replaceAll(yeni, eski).replaceAll(yeni.toLowerCase(), eski.toLowerCase());
      expect(metin).toContain(`"name":"${eski}"`);
      const r = restoreSession(metin);
      if (!r.ok) throw new Error(r.error);
      expect(r.session.state).toEqual(JSON.parse(JSON.stringify(s.state)));
      expect(r.session.lines).toEqual(s.lines);
      const w = r.session.state.combatants.W!;
      expect(w.name).toBe(yeni);
      expect(w.avatar.src).toContain(`boss/${id}`);
      const fx = efektler(r.session);
      expect(fx.length).toBeGreaterThan(0);
      expect(fx).toEqual(efektler(s));
      if (r.session.state.status === 'active') expect(dispatch(r.session, chooseCommand(r.session.state), seeded(1)).error).toBeNull();
    }, 60_000);
  }

  it('Boss atölyesi: şablonun değiştirilmemiş eski adı yenisiyle okunur, verilen ad kalır', async () => {
    const k = sablondanKayit(getMonster('alphawyrm'), 'ozel-1');
    const ham = JSON.stringify({ surum: 1, kayitlar: [{ ...k, ad: 'Alphazar' }, { ...k, id: 'ozel-2', ad: 'Derya' }] });
    vi.stubGlobal('localStorage', { getItem: (a: string) => (a === CANAVARLARIM_KEY ? ham : null), setItem: () => {}, removeItem: () => {} });
    try { expect((await canavarlarimYukle()).map((x) => x.ad)).toEqual(['Alphatain', 'Derya']); } finally { vi.unstubAllGlobals(); }
    expect(paketOku(paketYaz('p', [{ ...k, ad: 'Alphazar' }]), new Set(), () => 'yeni').kayitlar.map((x) => x.ad)).toEqual(['Alphatain']);
  });
});
