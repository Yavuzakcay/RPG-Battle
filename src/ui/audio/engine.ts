/**
 * Ses motoru (Görev S, Web Audio API). Kanallar: ortam, müzik, efekt → ana ses → çıkış.
 * - AudioContext ilk kullanıcı dokunuşunda başlar (tarayıcının otomatik oynatma engeli); sekme arka plana geçince
 *   askıya alınır, geri gelince devam eder. Bu modül ayrı parça: ilk dokunuşta yüklenir (`sound.tsx`).
 * - Ortam: sahnenin her klibi (a ve b) kendi uzunluğunda ayrı döngüde çalar; döngü dikişi eşit güçlü çapraz geçişle
 *   gizlenir. Müzik de çapraz geçişli döngü.
 * - Sahne değişince eski parçalar yavaşça kapanır, yenileri açılır; artık kullanılmayan klipler bellekten atılır.
 * - Klipler yalnızca ihtiyaç olunca yüklenir (fetch + decodeAudioData). Menü müziği (≈3 MB) çalarken parça parça iner
 *   (Görev HAFIF-ACILIS: `mp3Akis.ts`, `akisDongu.ts`); parçalanamazsa öteki klipler gibi bütün yüklenir.
 * Zamanlama hesapları saf `soundPlan.ts`'te.
 */
import {
  DEFAULT_SETTINGS, SOUND, channelGain, diceGroups, effectiveCrossfade, fadeCurve, pickClip, soundUrl,
  type Channel, type DiceGroup, type SoundSettings,
} from './soundPlan';
import type { DiceSoundEvent } from '../diceSound';
import { curveAt, rampTo, setAt } from './automation';
import { AkisDongu } from './akisDongu';
import { Mp3Akisi, aralikIste } from './mp3Akis';

type Ctx = AudioContext;

/** Döngülü parça: klibin kopyaları üst üste binerek (çapraz geçiş) sırayla çalar. */
class Looper {
  private nodes: AudioBufferSourceNode[] = [];
  private timer: number | null = null;
  readonly out: GainNode;
  private stopped = false;

  constructor(private ctx: Ctx, private buffer: AudioBuffer, dest: AudioNode, private crossfade: number) {
    this.out = ctx.createGain();
    // SES-EGRI-HATA: `gain.value = 0` yok: Chrome bunu bir kuantum sonraya olay olarak yazıp start()'taki eğriyle çakıştırıyordu.
    // Kaynaklar yalnız start()'ta başlar; açılış eğrisi 0'dan başlar.
    this.out.connect(dest);
  }

  /** `fadeIn` sn içinde açılarak başlar; başlangıç noktası rastgele kayabilir (iki klip aynı anda dikiş yapmasın). */
  start(fadeIn: number, offset = 0): void {
    const now = this.ctx.currentTime;
    curveAt(this.out.gain, fadeCurve('in'), now, Math.max(0.05, fadeIn));
    this.schedule(now, offset, true);
  }

  private schedule(at: number, offset: number, first: boolean): void {
    if (this.stopped) return;
    const dur = this.buffer.duration;
    const xf = effectiveCrossfade(dur, this.crossfade);
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffer;
    const g = this.ctx.createGain();
    src.connect(g).connect(this.out);
    const playLen = dur - offset;
    // Giriş (ilk kopya hariç) ve çıkış eşit güçlü eğriyle: üst üste binen iki kopyanın toplam gücü sabit. SES-EGRI-HATA: çıkış
    // girişin bitişinden önce başlamaz (kayan nokta yuvarlaması iki eğriyi çakıştırmasın); çıkış girişi silmez (`clear` kapalı).
    const fadeIn = !first && xf > 0;
    if (fadeIn) curveAt(g.gain, fadeCurve('in'), at, xf); else setAt(g.gain, 1, at);
    if (xf > 0 && playLen > xf) {
      const outAt = Math.max(at + playLen - xf, fadeIn ? at + xf : at);
      curveAt(g.gain, fadeCurve('out'), outAt, at + playLen - outAt, false);
    }
    src.start(at, offset);
    src.stop(at + playLen + 0.05);
    this.nodes.push(src);
    src.onended = () => { this.nodes = this.nodes.filter((n) => n !== src); try { g.disconnect(); } catch { /* yok */ } };
    const next = at + Math.max(0.05, playLen - xf);
    const wait = Math.max(0, (next - this.ctx.currentTime - 1) * 1000);
    this.timer = window.setTimeout(() => this.schedule(next, 0, false), wait);
  }

  /** `fade` sn içinde kapanır ve durur. */
  stop(fade: number): void {
    this.stopped = true;
    if (this.timer !== null) window.clearTimeout(this.timer);
    const now = this.ctx.currentTime;
    // SES-EGRI-HATA: açılış eğrisi sürerken de çakışmasız kısma (eğri o anki değerinde tutulur).
    rampTo(this.out.gain, 0, now, Math.max(0.05, fade));
    const end = now + fade + 0.1;
    for (const n of this.nodes) { try { n.stop(end); } catch { /* yok */ } }
    window.setTimeout(() => { try { this.out.disconnect(); } catch { /* yok */ } }, (fade + 0.2) * 1000);
  }
}

export interface Scene {
  /** Sahne kimliği (aynıysa değişiklik yok). */
  key: string;
  ambient: string[];
  music: string | null;
  /** Müzik kanalı mı menü seviyesi mi (menü müziği daha alçak). */
  musicLevel: 'battle' | 'menu';
  /** Müziğin açılış süresi (sn; savaş başlarken yavaşça). */
  musicFadeIn: number;
  /** Görev U2: bu sahneye geçerken gidenlerin kısılma süresi (sn; verilmezse `exitFadeSec`; savaş sonu sessizliği). */
  exitFade?: number;
}

export class SoundEngine {
  private ctx: Ctx | null = null;
  private buses: Partial<Record<Channel, GainNode>> = {};
  private menuGain: GainNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  /** Bağlamdan önce indirilen ham baytlar (Görev U: menü müziği ilk dokunuşu beklemeden önyüklenir). */
  private raw = new Map<string, Promise<ArrayBuffer | null>>();
  private loops = new Map<string, Looper | AkisDongu>();
  /** Menü müziğinin akışları; inen baytlar kalır, temaya ya da menüye dönünce yeniden inmez. */
  private akislar = new Map<string, Mp3Akisi>();
  private scene: Scene | null = null;
  private settings: SoundSettings = DEFAULT_SETTINGS;
  private lastClip = new Map<DiceGroup, string>();
  private lastPlayed = new Map<string, number>();
  private unlocked = false;
  /** Çalınan efekt klipleri (tarayıcı doğrulaması için sayaç ve son adlar). */
  private effects: string[] = [];
  /** Görev U2: çalan efektler (erken durdurma için) ve durdurma istekleri (yüklenmesi bitmemiş efekt çalmasın). */
  private active = new Map<string, { src: AudioBufferSourceNode; g: GainNode }>();
  private stoppedAt = new Map<string, number>();
  private base: string;

  constructor(base = '/') {
    this.base = base;
  }

  /** Bağlamı kur (kullanıcı dokunuşundan sonra çağrılır). */
  private ensure(): Ctx | null {
    if (this.ctx) return this.ctx;
    const AC = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
      ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.connect(ctx.destination);
    this.buses.master = master;
    for (const ch of ['ambient', 'music', 'effects'] as const) {
      const g = ctx.createGain();
      g.connect(master);
      this.buses[ch] = g;
    }
    // Menü müziği müzik kanalından geçer ama kendi seviyesiyle.
    this.menuGain = ctx.createGain();
    this.menuGain.connect(this.buses.music as GainNode);
    this.applySettings(this.settings);
    return ctx;
  }

  /** Kullanıcı dokunuşunda çağrılır: bağlamı başlat ve bekleyen sahneyi çal. */
  unlock(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    void ctx.resume();
    if (!this.unlocked) {
      this.unlocked = true;
      const pending = this.scene;
      this.scene = null;
      if (pending) this.setScene(pending);
    }
  }

  /** Sekme gizlenince askıya al, görünür olunca devam et. */
  visibility(hidden: boolean): void {
    if (!this.ctx) return;
    if (hidden) void this.ctx.suspend();
    else if (this.unlocked) void this.ctx.resume();
  }

  applySettings(v: SoundSettings): void {
    this.settings = v;
    if (!this.ctx) return;
    const L = SOUND.levels;
    const set = (g: GainNode | undefined, value: number) => {
      if (!g || !this.ctx) return;
      g.gain.setTargetAtTime(value, this.ctx.currentTime, 0.05);
    };
    set(this.buses.master, channelGain(v, 'master'));
    set(this.buses.ambient, channelGain(v, 'ambient', L.ambientDb));
    set(this.buses.music, channelGain(v, 'music', L.musicDb));
    set(this.buses.effects, channelGain(v, 'effects', L.effectsDb));
    // Menü müziği müzik kanalının -9 dB'ini geri alıp kendi seviyesini uygular.
    set(this.menuGain ?? undefined, 10 ** ((L.menuDb - L.musicDb) / 20));
  }

  /** Dosyanın baytlarını indir (bağlam gerekmez; dokunuştan önce de yapılabilir). */
  prefetch(name: string): Promise<ArrayBuffer | null> {
    const hit = this.raw.get(name);
    if (hit) return hit;
    const p = fetch(soundUrl(name, this.base)).then((res) => (res.ok ? res.arrayBuffer() : null), () => null);
    this.raw.set(name, p);
    return p;
  }

  /**
   * Tarayıcı izin veriyorsa dokunuşu beklemeden başla (Görev U): bağlam kurulur ve sürdürülmeye çalışılır; otomatik
   * oynatma kısıtı varsa bağlam askıda kalır ve ilk dokunuşta `unlock` açar. Döner: başladı mı.
   */
  async tryAutoStart(waitMs = 400): Promise<boolean> {
    if (this.unlocked) return true;
    const ctx = this.ensure();
    if (!ctx) return false;
    await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, waitMs))]);
    if (ctx.state !== 'running') return false;
    this.unlock();
    return true;
  }

  private load(name: string): Promise<AudioBuffer | null> {
    const hit = this.buffers.get(name);
    if (hit) return hit;
    const p = (async () => {
      const ctx = this.ensure();
      if (!ctx) return null;
      try {
        // Önyüklenen baytlar bir kez kullanılır (decodeAudioData tamponu devralır).
        const early = this.raw.get(name);
        this.raw.delete(name);
        const bytes = early ? await early : await fetch(soundUrl(name, this.base)).then((res) => (res.ok ? res.arrayBuffer() : null));
        if (!bytes) return null;
        return await ctx.decodeAudioData(bytes);
      } catch {
        return null; // dosya yok ya da çözülemedi: sessiz
      }
    })();
    this.buffers.set(name, p);
    return p;
  }

  private akis(name: string): Mp3Akisi {
    let a = this.akislar.get(name);
    if (!a) {
      a = new Mp3Akisi(aralikIste(soundUrl(name, this.base)), (b) => (this.ctx as Ctx).decodeAudioData(b));
      this.akislar.set(name, a);
    }
    return a;
  }

  /** Parçanın döngüsü: menü müziği akışla, ötekiler (ve ilk parçası açılamayan menü müziği) bütün klipten. */
  private async dongu(name: string, menu: boolean, bus: GainNode, xf: number): Promise<{ loop: Looper | AkisDongu; sure: number } | null> {
    const ilk = menu ? await this.akis(name).parca(0) : null;
    if (ilk && this.ctx) return { loop: new AkisDongu(this.ctx, this.akis(name), ilk, bus, xf), sure: 0 };
    const buf = await this.load(name);
    return buf && this.ctx ? { loop: new Looper(this.ctx, buf, bus, xf), sure: buf.duration } : null;
  }

  /**
   * Sahneyi çal: ortam klipleri ve müzik. Aynı kalan parçalar sürer; giden parçalar `exitFadeSec`'te kapanır,
   * gelenler açılır. Kullanılmayan klipler bellekten atılır. Bağlam açılmadan önce yalnızca istek saklanır.
   */
  setScene(next: Scene): void {
    if (this.scene?.key === next.key && this.unlocked) return;
    this.scene = next;
    if (!this.unlocked) {
      // Dokunuş beklenirken sahnenin dosyaları indirilir ve (Kuyruk 19, madde 30) askıdaki bağlamda çözülür: açılınca
      // müzik hemen başlar. Bağlam kurulamazsa yalnızca indirme. Menü müziğinin yalnız ilk parçası hazırlanır.
      const menu = next.musicLevel === 'menu' && this.ensure() ? next.music : null;
      if (menu) void this.akis(menu).parca(0);
      for (const n of [...(next.music && !menu ? [next.music] : []), ...next.ambient]) {
        void this.prefetch(n);
        if (this.ensure()) void this.load(n);
      }
      return;
    }
    if (!this.ensure()) return;
    const T = SOUND.timing;
    const want = new Map<string, { bus: GainNode; xf: number; fadeIn: number }>();
    for (const a of next.ambient) want.set(`a:${a}`, { bus: this.buses.ambient as GainNode, xf: T.loopCrossfadeSec, fadeIn: T.ambientFadeInSec });
    if (next.music) {
      want.set(`${next.musicLevel === 'menu' ? 'menu' : 'm'}:${next.music}`, {
        bus: (next.musicLevel === 'menu' ? this.menuGain : this.buses.music) as GainNode, xf: T.musicCrossfadeSec, fadeIn: next.musicFadeIn,
      });
    }
    for (const [key, loop] of this.loops) {
      if (!want.has(key)) {
        loop.stop(next.exitFade ?? (key.startsWith('menu:') ? T.themeCrossfadeSec : T.exitFadeSec));
        this.loops.delete(key);
      }
    }
    for (const [key, w] of want) {
      if (this.loops.has(key)) continue;
      const name = key.slice(key.indexOf(':') + 1);
      void this.dongu(name, key.startsWith('menu:'), w.bus, w.xf).then((d) => {
        if (!d || this.scene !== next || this.loops.has(key)) return;
        // Ortamın ikinci klibi farklı yerden başlar: iki döngünün dikişleri çakışmaz.
        d.loop.start(w.fadeIn, key.startsWith('a:') && next.ambient.indexOf(name) > 0 ? d.sure / 2 : 0);
        this.loops.set(key, d.loop);
      });
    }
    // Bellek: sahnede ve zar kliplerinde olmayan çözülmüş klipler atılır (geçiş bittikten sonra yeniden yüklenebilir).
    const keep = new Set([...want.keys()].map((k) => k.slice(k.indexOf(':') + 1)));
    for (const name of [...this.buffers.keys()]) if (!keep.has(name) && !name.startsWith('zar-')) this.buffers.delete(name);
    for (const [name, a] of this.akislar) if (!keep.has(name)) a.bosalt();
  }

  /** Efekt klibi çal (yükleme bitince); aynı klip 40 ms içinde ikinci kez çalmaz (çoklu zar aynı anda durunca). */
  playEffect(name: string, gain = 1): void {
    if (!this.unlocked || !this.ensure()) return;
    const now = performance.now();
    if ((this.lastPlayed.get(name) ?? -1e9) > now - 40) return;
    this.lastPlayed.set(name, now);
    void this.load(name).then((buf) => {
      if (!buf || !this.ctx || (this.stoppedAt.get(name) ?? -1) >= now) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      setAt(g.gain, gain, this.ctx.currentTime);
      src.connect(g).connect(this.buses.effects as GainNode);
      src.start();
      this.effects = [...this.effects.slice(-19), name];
      this.active.set(name, { src, g });
      src.onended = () => { if (this.active.get(name)?.src === src) this.active.delete(name); try { g.disconnect(); } catch { /* yok */ } };
    });
  }

  /** Görev U2: çalan efekti `fade` sn içinde kısıp durdur (savaş sonu ezgisi ekran erken kapanınca); yükleniyorsa çalmaz. */
  stopEffect(name: string, fade: number): void {
    this.stoppedAt.set(name, performance.now());
    const a = this.active.get(name);
    if (!a || !this.ctx) return;
    this.active.delete(name);
    const now = this.ctx.currentTime;
    rampTo(a.g.gain, 0, now, Math.max(0.05, fade));
    try { a.src.stop(now + fade + 0.05); } catch { /* yok */ }
  }

  /** Zar olayı → klip(ler): rastgele, art arda aynı klip seçilmez. */
  dice(e: DiceSoundEvent): void {
    const groups = diceGroups(e.type === 'throw' ? { type: 'throw', count: e.count }
      : e.type === 'bounce' ? { type: 'bounce' } : { type: 'settle', crit: e.crit, fumble: e.fumble });
    const strength = e.type === 'bounce' ? Math.max(0.35, e.strength) : 1;
    for (const g of groups) {
      const clip = pickClip(g, this.lastClip.get(g), Math.random);
      if (!clip) continue;
      this.lastClip.set(g, clip);
      this.playEffect(clip, strength);
    }
  }

  /** Tarayıcı doğrulaması için durum (kanallar bağlı mı, ne çalıyor). */
  debug(): { state: string; unlocked: boolean; playing: string[]; buses: string[]; scene: string | null; effects: string[]; prefetched: string[]; activeEffects: string[] } {
    return {
      // Kuyruk 19: dokunuştan önce çözülmeye başlanan klipler de önyüklenmiş sayılır (ham baytları çözüme devredilir).
      prefetched: [...new Set([...this.raw.keys(), ...this.buffers.keys(), ...this.akislar.keys()])],
      state: this.ctx?.state ?? 'none', unlocked: this.unlocked, playing: [...this.loops.keys()],
      buses: Object.keys(this.buses), scene: this.scene?.key ?? null, effects: [...this.effects], activeEffects: [...this.active.keys()],
    };
  }
}
