# Görev KATALOG-GUC-TAM (kural sürümü 109): data/katalog-gucler.json üreticisi (tek kaynak). Çalıştırma: python scripts/katalog-gucler.py
import json
def both(id_, name, radiusFt, filt, save, effect, triggers=('turnStart','enter')):
    return [dict(id=id_, name=name, radiusFt=radiusFt, filter=filt, trigger=t, **({'save':save} if save else {}), effect=effect, cesaret=0) for t in triggers]
madness = {"kind":"effect","rounds":1,"effect":{"name":"Cosmic Madness","icon":"🌀","dice":{"die":"1d6","sign":-1,"on":["attack","save"]},"noReactions":True,"k109":{"madAlly":2}}}
dread = {"kind":"effect","rounds":1,"effect":{"name":"Dread Tide","icon":"🌊","dice":{"die":"1d4","sign":-1,"on":["attack","save"]}}}
C = {}
C['titan-of-nightmare'] = {
  "auralar": both('non-euclidean','Non-Euclidean Aura',60,'enemies',{"ability":"wis","dc":26},madness),
  "faz2": {
    "auralar": both('non-euclidean','Non-Euclidean Aura',90,'enemies',{"ability":"wis","dc":26},madness)
      + [dict(id='sleeper-pull', name='The Sleeper Awakens', radiusFt=90, filter='enemies', trigger='turnStart', save={"ability":"str","dc":26}, effect={"kind":"pull","ft":15}, cesaret=0)],
    "zorluZemin": {"su": True,"maliyet":2},
    "tekrar": {"Eldritch Tentacle": 4}
  }
}
for k in ['ocean-nightmare','ocean-nightmare-open-sea']:
  C[k] = {"auralar": both('dread-tide','Dread Tide',30,'enemies',{"ability":"wis","dc":23},dread)}
for k in ['kozmik-anka','kozmik-anka-savas']:
  C[k] = {"auralar": [
    dict(id='halo-cleanse', name='Halo That Burns Veil and Sleep', radiusFt=40, filter='allies', trigger='turnStart', effect={"kind":"cleanse","conditions":["Frightened","Unconscious"]}, cesaret=0),
    dict(id='halo-reveal', name='Halo That Burns Veil and Sleep', radiusFt=40, filter='enemies', trigger='turnStart', effect={"kind":"cleanse","conditions":["Invisible"]}, cesaret=0),
    dict(id='halo-reveal', name='Halo That Burns Veil and Sleep', radiusFt=40, filter='enemies', trigger='enter', effect={"kind":"cleanse","conditions":["Invisible"]}, cesaret=0)]}
for k in ['dragon-of-hexonia-a','dragon-of-hexonia-b']:
  C[k] = {"auralar": [
    dict(id='ten-seals-save', name='Ten Seals Core', radiusFt=300, filter='allies', trigger='passive', effect={"kind":"saveBonus","amount":6}, cesaret=0),
    dict(id='ten-seals-mind', name='Ten Seals Core', radiusFt=300, filter='allies', trigger='passive', effect={"kind":"conditionImmune","conditions":["Frightened","Charmed"]}, cesaret=0),
    dict(id='ten-seals-hp', name='Ten Seals Core', radiusFt=300, filter='allies', trigger='turnStart', effect={"kind":"tempHp","amount":50}, cesaret=0)]}
C['sigmadrake'] = C['sigmawyrm'] = {"auralar": [dict(id='attr20-cha', name='Attribute 20 Lock (CHA)', radiusFt=60, filter='allies', trigger='passive', effect={"kind":"conditionImmune","conditions":["Blinded","Charmed"]}, cesaret=0)]}
C['deltadrake'] = C['deltawyrm'] = {"auralar": [dict(id='attr20-int', name='Attribute 20 Lock (INT)', radiusFt=60, filter='enemies', trigger='turnStart', effect={"kind":"cleanse","conditions":["Invisible"],"dice":"1d8","type":"psychic"}, cesaret=0)]}

# ---------------------------------------------------------------- Grup 2: saldırı ekleri, pasifler, ikinci hasar
def put(mid, **kw):
    e = C.setdefault(mid, {})
    for k, v in kw.items():
        if isinstance(v, dict) and isinstance(e.get(k), dict):
            for kk, vv in v.items():
                if isinstance(vv, dict) and isinstance(e[k].get(kk), dict): e[k][kk] = {**e[k][kk], **vv}
                else: e[k][kk] = vv
        else: e[k] = v
fx = lambda name, sure, **k: {"name": name, "sure": sure, **k}
# Mühür Ruhu (KATALOG-F-TASARIM §5; KATALOG-SIGMAYAN "Yaklaşık yazılanlar")
put('hydraxe', ekler={"Bite": {"corrode": {"armor": True}, "tur": "aşındırma"}},
    faz2={"etki": {"k109": {"meleeRetaliate": {"dice": "1d8", "type": "acid"}}}})
put('cimbombom', ekler={"Bite": {"effect": fx("Yanma", "rounds:10", icon="🔥", ongoing={"dice": "2d6", "type": "fire", "save": "dex", "dc": 21, "extinguish": True}), "tur": "süre"}})
put('wolfgang', ekler={"Claw": {"effect": fx("Ayaz Pençesi", "sourceTurnStart", speedMult=0.5), "tur": "hız"}})
put('cerbones', ekler={"Crematorium Breath": {"effect": fx("Krematoryum", "rounds:1", noHeal=True), "tur": "süre"}},
    faz2={"auralar": [dict(id='cremation-halve', name='Krematoryum Gölgesi', radiusFt=10, filter='enemies', trigger='passive', effect={"kind": "healMult", "mult": 0.5}, cesaret=0)],
          "etki": {"hitDie": "1d8", "hitType": "necrotic"}})
put('mothraq', pasif={"k109": {"pierceResist": {"types": ["poison"]}}})
put('gongar', pasif={"k109": {"forcedImmune": True}})
put('kongark', pasif={"k109": {"forcedImmune": True}})
# Kadim (KATALOG-F2-OZELLIKLER)
put('tutsak-dragon', ekler={"Tail": {"push": {"mode": "push", "ft": 20}, "tur": "itme"},
    "Continent Roar Breath": {"push": {"mode": "push", "ft": 30, "ses": True}, "tur": "itme"}},
    saveEk={"Continent Roar Breath": [{"dice": "8d8", "type": "thunder"}]})
for h in ['dragon-of-hexonia-a', 'dragon-of-hexonia-b']:
    put(h, ekler={"Shaper Claw": {"effect": fx("Kıta Pençesi", "rounds:1", ac=-3), "tur": "süre"},
                  "Landslide Tail": {"splash": {"radiusFt": 15, "pushFt": 40, "prone": True}, "tur": "itme"},
                  "Judgment Breath": {"zeroHp": {"dies": True, "bedensiz": True}, "tur": "0 HP"},
                  # NEFES-IKI-KIP (171): Ten Seals Breath aynı eklerle; nefes kipinin ek zarı kayıtta (`kipler[].saveEk`).
                  "Ten Seals Breath": {"zeroHp": {"dies": True, "bedensiz": True}, "tur": "0 HP"}},
        saveEk={"Judgment Breath": [{"dice": "20d10", "type": "radiant"}], "Ten Seals Breath": [{"dice": "20d10", "type": "radiant"}]},
        pasif={"k109": {"pierceResist": {"ignoreImmune": True}, "forcedImmune": True}},
        # Görev BOSS-ADLARI-DEX + DEX-DUZELT: eski saldırı adları (ilk ve ara adlar) → yeni (yarım kalmış kayıtlı savaştaki savaşçı eski adla arar; katalog109Data açar).
        eskiAdlar={"Continent-Shaper Claw": "Shaper Claw", "Continent Tail": "Landslide Tail", "Tectonic Tail": "Landslide Tail", "Crushing Continental Presence": "Sovereign Presence", "Crushing Presence": "Sovereign Presence", "Continent Judgment Breath": "Judgment Breath"})
for a in ['kozmik-anka', 'kozmik-anka-savas']:
    star = {"effect": fx("Star Mark", "rounds:1", icon="✴", k109={"starMark": True}), "tur": "süre"}
    put(a, ekler={"Cosmic Beak": star, "Starfire Talons": star}, pasif={"k109": {"pierceResist": {"types": ["fire", "radiant"], "immuneToResist": True}}})
for o in ['ocean-nightmare', 'ocean-nightmare-open-sea']:
    put(o, ekler={"Fling": {"push": {"mode": "push", "ft": 60}, "tur": "itme"}}, hedefSayisi={"Storm Lightning": 3}, pasif={"freeMove": True})
put('titan-of-nightmare', ekler={"Cosmic Fling": {"push": {"mode": "push", "ft": 90}, "tur": "itme"},
    "Void-Lightning Strike": {"dropConc": True, "tur": "süre"}},
    saveEk={"Cosmic Fling": [{"dice": "3d8", "type": "force"}], "Void-Lightning Strike": [{"dice": "4d10", "type": "psychic"}]},
    hedefSayisi={"Void-Lightning Strike": 3})
# Mücevher nefes ekleri (Yavru *let, Genç *yr, Yetişkin *drake; MONSTER-BOSS-DENGE: Kadim *awyrm Yetişkin'in ekiyle)
GEM = {
  'omeg': ('Necrotic Breath', [{"effect": fx("İyileşme yok", "rounds:1", noHeal=True)}]*3),
  'delt': ('Psychic Breath', [{"effect": fx("Zihin Sarsıntısı", "rounds:1", dice={"die": "1d4", "sign": -1, "on": ["attack", "save", "check"]})},
                              {"effect": fx("Zihin Sarsıntısı", "rounds:1", dice={"die": "1d6", "sign": -1, "on": ["attack", "save", "check"]})},
                              {"effect": fx("Zihin Kırılması", "rounds:1", grants=["Stunned"], k109={"noResist": True})}]),
  'alph': ('Thunder Breath', [{"push": {"mode": "push", "ft": 10}}, {"push": {"mode": "push", "ft": 15}}, {"push": {"mode": "push", "ft": 30}, "dropConc": True}]),
  'gamm': ('Force Breath', [{"push": {"mode": "pull", "ft": 10, "adjacent": False}}, {"push": {"mode": "pull", "ft": 15}, "effect": fx("Yerçekimi", "sourceTurnStart", speedZero=True)},
                            {"push": {"mode": "pull", "ft": 30}, "effect": fx("Yerçekimi", "sourceTurnStart", speedZero=True, grants=["Prone"])}]),
}
for base, (atkn, tiers) in GEM.items():
    for suf, spec in zip(['let', 'yr', 'adrake', 'awyrm'], [*tiers, tiers[2]]):
        mid = {'gammlet': 'gamlet'}.get(base + suf, base + suf)
        put(mid, ekler={atkn: {**spec, "tur": "nefes"}})
# ALPHAZAR-HAREKET-SETI (127–131): Alphatain'in nefesi Ice Breath idi; GEM-TAM Faz 1 (132) yeniden Thunder Breath (yukarıdaki döngü).
# Ice Breath eki yalnız 131 ve altı kayıt (data/gem-tam-eski.json, saldırı adı Ice Breath) için kalır.
put('alphawyrm', ekler={"Ice Breath": {"effect": fx("Buz Nefesi", "sourceTurnStart", speedMult=0.5), "tur": "nefes"}})


# ---------------------------------------------------------------- Grup 3: canavar eylemi (alan bırakma, yamalar, efsanevi türleri)
SV3_STONES = ['ember-core', 'frost-heart', 'storm-spire', 'resonance-seal', 'dissolution-drop', 'venom-essence', 'blinding-sun-shard', 'sepulcher-orb', 'whisper-crystal', 'void-fracture']
STONES = ['cracked-elemental-stone', 'awakened-elemental-stone', *SV3_STONES]
NEG = ['Blinded', 'Charmed', 'Deafened', 'Frightened', 'Paralyzed', 'Poisoned', 'Restrained', 'Stunned', 'Grappled']
# Sanat yüzeyleri (KATALOG-F-TASARIM §5: "N tur yüzey sığmıyor"): ateş, buz, asit, zehir, su.
put('cimbombom', alanBirak={"molten-anvil-burst": {"yuzey": {"kind": "fire", "rounds": 2}}})
put('wolfgang', alanBirak={"rime-breath": {"yuzey": {"kind": "ice", "rounds": 3}}})
put('mothraq', alanBirak={"plague-cloud": {"yuzey": {"kind": "poison", "rounds": 10}}})
put('stormer', alanBirak={"sky-spear": {"yuzey": {"kind": "water", "rounds": 3}}})
put('hydraxe', yetenekler={"sulphur-deluge": {"minute": False, "rounds": 3}},
    alanBirak={"sulphur-deluge": {"alanlar": [{"name": "Sülfür Gölü", "rounds": 3, "spec": {"on": ["start", "enter"], "damage": "2d6", "damageType": "acid", "targets": "all", "hold": "turn", "color": "#7a9a2a", "icon": "🧪"}}]}})
put('lightaur', yetenekler={"golden-judgment": {"area": {"shape": "cylinder", "sizeFt": 20, "origin": "point", "rangeFt": 60, "heightFt": 40}}},
    alanBirak={"golden-judgment": {"karanlikSil": True}})
put('kongark', yetenekler={"star-collapse": {"pre": {"kind": "pull", "rangeFt": 30, "pullFt": 15, "save": {"ability": "str", "dc": 16}}}})
# Menzilli efsanevi ışın uzaktakini seçer (Mühür Ruhu Sv.3).
for boss, ray in [('cimbombom', 'flame-spit'), ('kongark', 'void-stone'), ('cerbones', 'black-spark'), ('mirage', 'mind-needle'), ('gongar', 'echo-shot'),
                  ('lightaur', 'ray-spear'), ('hydraxe', 'acid-spit'), ('mothraq', 'venom-needle'), ('stormer', 'chain-lightning'), ('wolfgang', 'ice-spear')]:
    put(boss, efsanevi=[{"id": ray, "patch": {"target": "far"}}])
put('mirage', yetenekEkle=[
    {"id": "misty-step", "tr": "Misty Step", "en": "Misty Step", "cost": "bonus", "kind": "teleport", "ft": 30, "toward": True, "uses": 3},
    {"id": "false-shadow", "tr": "Sahte Gölge", "en": "False Shadow", "cost": "action", "kind": "summon", "monster": "shadow", "count": 2, "adjacent": True, "uses": 1}])
put('mirath', yetenekEkle=[{"id": "misty-step", "tr": "Misty Step", "en": "Misty Step", "cost": "bonus", "kind": "teleport", "ft": 30, "toward": True, "uses": 1}])
# Kadim
put('tutsak-dragon', alanBirak={"Continent Roar Breath": {"alanlar": [{"name": "Çatlak Kaya", "rounds": 100000, "spec": {"difficult": 2, "targets": "all", "color": "#6b5a3a", "icon": "🪨"}}]}},
    efsanevi=[{"id": "seal-pull", "add": {"tr": "Mühür Çekimi", "en": "Seal Pull", "kind": "pull", "save": "str", "dc": 25, "rangeFt": 30, "pullFt": 30, "needsItem": STONES, "oncePerTurn": True}}])
for a in ['kozmik-anka', 'kozmik-anka-savas']:
    put(a, alanBirak={"Celestial Glide": {"tasi": True, "alanlar": [
            {"name": "Kozmik Anka Alevi", "rounds": 3, "spec": {"on": ["start"], "damage": "4d8", "damageType": "fire", "targets": "enemies", "hold": "turn", "color": "#ff8a3d", "icon": "🔥"}},
            {"name": "Kozmik Anka Alevi (şifa)", "rounds": 3, "spec": {"on": ["start"], "heal": "3d8+10", "targets": "allies", "hold": "turn", "color": "#ffd27a", "icon": "✨"}}]},
        "Köz Kanat Çırpışı": {"karanlikSil": True}},
        efsanevi=[{"id": "seal-melting-talon", "add": {"tr": "Mühür Eriten Pençe", "en": "Seal-Melting Talon", "kind": "seal", "rangeFt": 10, "oncePerTurn": True}},
                  {"id": "star-tear", "add": {"tr": "Yıldız Gözyaşı", "en": "Star Tear", "kind": "heal", "rangeFt": 60, "dice": "6d10+10", "cleanse": NEG, "oncePerTurn": True}}])
put('ocean-nightmare-open-sea', alanBirak={"Ink Cloud": {"alanlar": [{"name": "Mürekkep Bulutu", "rounds": 10, "spec": {"on": ["start"], "save": "con", "conditions": ["Blinded", "Poisoned"], "obscured": "heavy", "hold": "turn", "targets": "enemies", "color": "#1d1b2e", "icon": "🦑"}}]}})
put('titan-of-nightmare', alanBirak={"Uçurum Zehir Mürekkebi": {"alanlar": [{"name": "Uçurum Mürekkebi", "rounds": 10, "spec": {"on": ["start"], "save": "con", "conditions": ["Blinded", "Poisoned"], "obscured": "heavy", "silence": True, "hold": "turn", "targets": "enemies", "color": "#1d1b2e", "icon": "🦑"}}]}})


# ---------------------------------------------------------------- Grup 4: Faz 2 (Taş Uyanışı; KATALOG-F-TASARIM §5 gmNot ve hamle tablosu)
def aura(id_, name, radiusFt, trig, effect, save=None, filt='enemies'):
    return dict(id=id_, name=name, radiusFt=radiusFt, filter=filt, trigger=trig, **({'save': save} if save else {}), effect=effect, cesaret=0)
put('cimbombom', faz2={"oncelik": ["Bite", "Claw"], "efsaneviOnce": "tail-sweep", "yuzey": {"kind": "fire", "radiusFt": 30, "rounds": 3, "halka": True},
    "auralar": [aura('ember-heat', 'Kor Sıcağı', 15, 'turnStart', {"kind": "damage", "dice": "2d6", "type": "fire"})]})
put('kongark', faz2={"oncelik": ["Grab", "Fist"], "efsaneviOnce": "gravity-ring",
    "auralar": [aura('void-gravity', 'Boşluk Çekimi', 60, 'turnStart', {"kind": "pull", "ft": 15}, {"ability": "str", "dc": 21})]})
put('cerbones', faz2={"oncelik": ["Bite"], "efsaneviOnce": "ash-halo", "turBasiCagir": {"monster": "skeleton", "count": 2, "max": 6}})
put('mirage', faz2={"efsaneviOnce": "mirror-scream", "etki": {"images": 3},
    "auralar": [aura('whisper-dread', 'Vesvese', 60, 'turnStart', {"kind": "condition", "condition": "Frightened"}, {"ability": "wis", "dc": 21})]})
put('gongar', faz2={"oncelik": ["Shell Ram", "Bell Slam"], "efsaneviOnce": "shell-spin",
    "auralar": [aura('bell-quake', 'Çan Sarsıntısı', 10, 'turnStart', {"kind": "condition", "condition": "Prone"}, {"ability": "con", "dc": 15})]})
put('lightaur', faz2={"oncelik": ["Gore", "Hoof"], "efsaneviOnce": "halo-flare",
    "auralar": [aura('sun-glare', 'Kör Güneş', 15, 'turnStart', {"kind": "effect", "rounds": 1, "effect": {"name": "Kör Güneş", "icon": "☀", "grants": ["Blinded"]}}, {"ability": "con", "dc": 15})]})
put('hydraxe', faz2={"efsaneviOnce": "acid-drool",
    "alan": {"name": "Erime Gölü", "radiusFt": 10, "rounds": 100000, "spec": {"on": ["start", "enter"], "damage": "2d6", "damageType": "acid", "targets": "enemies", "hold": "turn", "color": "#7a9a2a", "icon": "🧪"}}})
put('mothraq', faz2={"oncelik": ["Proboscis", "Wing"], "efsaneviOnce": "spore-burst", "yuzey": {"kind": "poison", "radiusFt": 15, "rounds": 10}})
put('stormer', faz2={"oncelik": ["Hoof"], "efsaneviOnce": "chain-lightning", "yuzey": {"kind": "water", "radiusFt": 20, "rounds": 10}})
put('wolfgang', faz2={"oncelik": ["Bite", "Claw"], "efsaneviOnce": "frost-halo", "yuzey": {"kind": "ice", "radiusFt": 30, "rounds": 10}})


# Hexonia: Out-of-Time Storm (ikinci inisiyatif 15, turda bir isabet iptali), Crystal Shell, LR etki silmesi.
for h in ['dragon-of-hexonia-a', 'dragon-of-hexonia-b']:
    put(h, pasif={"k109": {"negateOnce": True, "secondInit": 15, "reflectSpell": True}}, lrCleanse=True)


# ---------------------------------------------------------------- Grup 5–8: Hexonia, Anka, mücevher, Captive
for h in ['dragon-of-hexonia-a', 'dragon-of-hexonia-b']:
    put(h, yalnizDost=True,
        yetenekEkle=[{"id": "size-shift", "tr": "Boyut Değiştirme", "en": "Size Shift", "cost": "free", "kind": "resize", "perTurn": 2}],
        bagliAlanlar=[{"name": "Kıta Ölçeği", "radiusFt": 10, "spec": {"difficult": 2, "difficultFor": "enemies", "coverFor": "allies", "targets": "all", "color": "#c9a227", "icon": "🛡"}}])
for a in ['kozmik-anka', 'kozmik-anka-savas']:
    put(a, ozel={"rebirth": {"radiusFt": 60, "dc": 27, "dice": "16d10", "type": "fire", "healAllies": 80, "egg": "ember-egg", "hp": 450, "yenile": "Celestial Glide"},
                 "soulBond": {"sinif": "ranger", "radiusFt": 60, "pay": 0.5}})
put('tutsak-dragon', baslangic=[{"tur": 2, "etki": {"name": "Groggy Veil", "icon": "💤", "saveDis": ["int"], "k109": {"flyMult": 0.5}}}],
    auralar=[dict(id='armors-betrayal', name="Armor's Betrayal", radiusFt=60, filter='enemies', trigger='turnStart', save={"ability": "wis", "dc": 24},
                  requiresItem=['kaltakkirans-paladin-armor'], cesaret=0,
                  effect={"kind": "effect", "rounds": 1, "effect": {"name": "Armor's Betrayal", "icon": "⛓", "speedZero": True, "attackDisVs": "$owner", "attackedAdvBy": "$owner"}})])
BAG = {'sigm': 'radiant', 'omeg': 'necrotic', 'delt': 'psychic', 'alph': 'thunder', 'gamm': 'force'}
for base, t in BAG.items():
    for mid in (base + 'yr', base + 'adrake', base + 'awyrm'):
        put(mid, ozel={"binekBag": {"name": "Mücevher Binek Bağı", "etki": {"resist": [t], "icon": "💎"}}})


# Abyssal Swallow (yutma; A2 swallow yolu), kadim durum bağışıklıkları (Dungeondex yan tablosu `dex`), süzülme (Hover).
put('ocean-nightmare-open-sea', ekler={"Abyssal Swallow": {"swallow": {"dice": "6d6", "type": "acid", "escapeDamage": 70, "escapeDc": 25, "maxSize": "H"}, "tur": "yutma"}})
put('titan-of-nightmare', ekler={"Abyssal Swallow": {"swallow": {"dice": "8d6", "type": "acid", "dice2": "6d6", "type2": "psychic", "escapeDamage": 80, "escapeDc": 27, "maxSize": "H"}, "tur": "yutma"}})
_kadim = json.load(open('data/canavarlar-kadim.json', encoding='utf-8'))
for mid, dx in _kadim.get('dex', {}).items():
    if dx.get('conditionImmunities'):
        put(mid, pasif={"immune": dx['conditionImmunities']})
for mid in ['dragon-of-hexonia-a', 'dragon-of-hexonia-b', 'kozmik-anka', 'kozmik-anka-savas', 'titan-of-nightmare', 'deltlet', 'deltyr', 'deltadrake', 'deltawyrm']:
    put(mid, pasif={"hover": True})

# ---------------------------------------------------------------- GECE-KATALOG-KALAN (kural sürümü 110): `s110` katmanı
# 110+ savaşta `s110` anahtarları kaydın aynı üst anahtarlarının yerine geçer (109 ve altı eski değerleri okur). Tam değer yazılır.
import copy
def put110(mid, key, value):
    C.setdefault(mid, {}).setdefault('s110', {})[key] = value
def faz2_110(mid, **kw):
    f = copy.deepcopy(C[mid]['faz2'])
    f.update(kw)
    put110(mid, 'faz2', f)
# ⚠ düzeltmesi (kullanıcı kararı): Kongark Boşluk Çekimi her 2 turda bir (PDF "2 turda bir").
faz2_110('kongark', auralar=[{**a, "everyRounds": 2} for a in C['kongark']['faz2']['auralar']])
# ⚠ düzeltmesi (kullanıcı kararı): Mirage Vesvese her tur başında 60 ft içindeki rastgele **bir** parti üyesine (PDF "bir oyuncuya").
faz2_110('mirage', auralar=[{**a, "trigger": "ownerTurnStart"} for a in C['mirage']['faz2']['auralar']])

# GECE-KATALOG-KALAN 4 (110): motor yaklaşıkları. Değerler kayıttaki PDF metninden; sayı vermeyen güç (Voltallion, Sporoth, Frossgarm
# Taş Uyanışı ayrıntıları) eklenmedi (KATALOG-SIGMAYAN.md).
import re
MIL = 5280
for m in _kadim['canavarlar']:
    sens = {}
    for u in m.get('unsupported', []):
        if not u.startswith('Duyu:'): continue
        for name, key in (('Blindsight', 'blindsight'), ('Truesight', 'truesight'), ('Tremorsense', 'tremorsense')):
            mm = re.search(name + r' (\d+) (ft|mil)', u)
            if mm: sens[key] = int(mm.group(1)) * (MIL if mm.group(2) == 'mil' else 1)
    if sens: put110(m['id'], 'duyular', sens)
    if 'Siege Monster' in (m.get('traits') or ''): put110(m['id'], 'kusatma', True)
# Dokunaç hedef sınırı (KATALOG-F2-OZELLIKLER: Ocean-Nightmare 8, Titan 12).
for mid, cap in [('ocean-nightmare', 8), ('ocean-nightmare-open-sea', 8), ('titan-of-nightmare', 12)]:
    put110(mid, 'yakalamaSiniri', cap)
# Titan Dream Call (KATALOG-F2-OZELLIKLER §5.14): 120 ft, DC 27 WIS; kaybeden 30 ft yaklaşır ve silahını düşürür.
put110('titan-of-nightmare', 'efsanevi', [*C['titan-of-nightmare'].get('efsanevi', []),
    {"id": "dream-call", "add": {"tr": "Rüya Çağrısı", "en": "Dream Call", "kind": "save", "save": "wis", "dc": 27, "rangeFt": 120, "pull": 30, "dropHeld": True, "oncePerTurn": True}}])
# Kongark Taş Uyanışı: düşük yerçekimi, itme/çekme +5 ft (2 turda bir çekimle birlikte; yukarıdaki faz2_110'un üstüne).
C['kongark']['s110']['faz2']['etki'] = {**C['kongark']['s110']['faz2'].get('etki', {}), "k109": {"lowGravity": 5}}
# Galathar Taş Uyanışı: arena kenarı 3 tur alev (bossun çevresindeki 30 ft halka yerine).
faz2_110('cimbombom', yuzey={"kind": "fire", "radiusFt": 30, "rounds": 3, "kenar": True})
# Lightaur Taş Uyanışı: harita parlak ışıkla dolar (bütün harita ışık alanı; savaş boyu).
faz2_110('lightaur', alan={"name": "Kör Güneş Işığı", "radiusFt": 1000, "rounds": 100000, "spec": {"light": 1, "targets": "all"}})

# ANLATI-VE-MEKANIK: yeni yaratıkların güç verisi (tek kaynak scripts/lib/yeni-imza.mjs; `node scripts/yeni-canavarlar.mjs` hem bu tabloyu
# hem katalog-gucler.json'daki kendi satırlarını yazar). Burada yalnız birleştirilir; yeniden çalışınca kaybolmasın.
# CUGGUL-KAYIT: Cugguller de (`node scripts/cuggul-canavarlar.mjs`).
# BINEK-DENIZ-HAVA: Mercan Ejderi'nin binek bağı (`npx vite-node scripts/fuzyon-canavarlar.ts`).
for dosya in ('data/canavarlar-yeni.json', 'data/canavarlar-cuggul.json', 'data/canavarlar-fuzyon.json'):
    for mid, g in json.load(open(dosya, encoding='utf-8')).get('gucler', {}).items():
        C[mid] = g

# ---------------------------------------------------------------- GEM-TAM Faz 1 (kural sürümü 132): `s132` katmanı
# 132+ savaşta `s132` anahtarları 110 birleşik kaydın aynı üst anahtarlarının yerine geçer (131 ve altı aynen; katalog109Data.ts gucOf).
# Tam değer yazılır (mevcut 110 değeri + ek). Kaynak KATALOG-F2-OZELLIKLER.md §6 (Yetişkin pasifleri, Genç evre bağları).
def cur132(mid, key):
    e = C.get(mid, {})
    return copy.deepcopy(e.get('s110', {}).get(key, e.get(key)))
def put132(mid, key, value):
    C.setdefault(mid, {}).setdefault('s132', {})[key] = value
# Alfa Sea Camouflage (bütün evreler, amfibi): suda Gizlen avantajı.
for mid in ['alphlet', 'alphyr', 'alphadrake', 'alphawyrm']:
    put132(mid, 'pasif', {**(cur132(mid, 'pasif') or {}), "checkAdvSkill": [{"skill": "stealth", "when": "water"}]})
# Attribute 20 Lock (Yetişkin, Kadim): Alfa 60 ft içindeki dostlara (kendisi hariç) AC +2; Gamma 60 ft içindeki düşmanlar ışınlanamaz.
# (Alfa +2d10 Far Realm eki katalog-f2-kadim.mjs saldırı eklerinde; Omega düşen rakip data/gem-imza.json s132 + src/battle/gemTam.ts;
# Gamma Kuvvet bağışıklığı hattın kendi bağışıklığı, zaten var.)
for mid in ['alphadrake', 'alphawyrm']:
    put132(mid, 'auralar', [*(cur132(mid, 'auralar') or []), dict(id='attr20-str', name='Attribute 20 Lock (STR/CON)', radiusFt=60, filter='alliesOther', trigger='passive', effect={"kind": "acBonus", "amount": 2}, cesaret=0)])
for mid in ['gammadrake', 'gammawyrm']:
    put132(mid, 'auralar', [*(cur132(mid, 'auralar') or []), dict(id='attr20-wis', name='Attribute 20 Lock (WIS/INT)', radiusFt=60, filter='enemies', trigger='passive', effect={"kind": "noTeleport"}, cesaret=0)])
# Genç evre bağları (Genç, Yetişkin, Kadim; binicinin süren etkisi `binekBag.etki`): Sigma 2/UD d20 yeniden atma (hak ejderhada),
# Delta tuzak ve yanılsama kurtarmalarında avantaj, Gamma yerçekimi kaldırma (düşme hasarı yok), Alfa binicinin yakın dövüş isabetinde
# tepkiyle Bite (src/battle/gemTam.ts). Omega'nın bağı (direnç + darbede iyileşme engeli) değişmedi.
BAG132 = {'sigm': ({"yenidenAt": 2}, {"gemReroll": True}), 'delt': ({}, {"saveAdvKind": ["trap", "illusion"]}),
          'gamm': ({}, {"fallMult": 0}), 'alph': ({"tepkiSaldiri": "Bite"}, {})}
for base, (bag, etki) in BAG132.items():
    for mid in (base + 'yr', base + 'adrake', base + 'awyrm'):
        o = cur132(mid, 'ozel') or {}
        b = o.get('binekBag', {})
        put132(mid, 'ozel', {**o, "binekBag": {**b, **bag, "etki": {**b.get('etki', {}), **etki}}})

# ---------------------------------------------------------------- GEM-TAM Faz 2 (kural sürümü 134)
# İmza nefesi adları (data/gem-tam2.json `nefes`): ekler yeni adla, eski ad `eskiAdlar`la açılır (132 ve altı savaşçısı eski adla
# kurulur). Alfa Tidal Surge: başarısızlıkta itme (Kadim 20 ft) ve alan 3 tur su yüzeyi (`alanBirak`); Prone saldırı ekinde.
G2 = json.load(open('data/gem-tam2.json', encoding='utf-8'))
for hat, ids in G2['kimlikler'].items():
    n = G2['nefes'][hat]
    for evre, mid in enumerate(ids):
        e = C.setdefault(mid, {})
        for blok in [e, e.get('s110')]:
            if blok and n['eski'] in blok.get('ekler', {}):
                blok['ekler'] = {(n['ad'] if k == n['eski'] else k): v for k, v in blok['ekler'].items()}
        e['eskiAdlar'] = {**e.get('eskiAdlar', {}), n['eski']: n['ad']}
        if hat == 'alpha':
            dg = G2['dalga']
            e.setdefault('ekler', {})['Tidal Surge'] = {"push": {"mode": "push", "ft": dg['itmeFt'][evre]}, "tur": "dalga"}
            e.setdefault('alanBirak', {})['Tidal Surge'] = {"yuzey": {"kind": "water", "rounds": dg['suTur']}}

# ---------------------------------------------------------------- METIN-DUZELT PR B (kural sürümü 201): `s201` katmanı
# 201+ savaşta `s201` anahtarları 132 birleşik kaydın aynı üst anahtarlarının yerine geçer (200 ve altı aynen; katalog109Data.ts gucOf).
def cur201(mid, key):
    e = C.get(mid, {})
    return copy.deepcopy(e.get('s132', {}).get(key, e.get('s110', {}).get(key, e.get(key))))
def put201(mid, key, value):
    C.setdefault(mid, {}).setdefault('s201', {})[key] = value
# Deltalith, Deltatain Attribute 20 Lock: 1d8 psişik saldırılarına eklenir (açığa çıkarırken bir kez değil); yanılsamaları da dağıtır.
for mid in ['deltadrake', 'deltawyrm']:
    a201 = cur201(mid, 'auralar')
    for a in a201:
        if a['id'] == 'attr20-int': a['effect'] = {"kind": "cleanse", "conditions": ["Invisible"], "yanilsama": True}
    put201(mid, 'auralar', a201)
    put201(mid, 'baslangic', [*(cur201(mid, 'baslangic') or []), {"tur": 100000, "etki": {"name": "Attribute 20 Lock", "icon": "🧠", "hitDie": "1d8", "hitType": "psychic"}}])
# Gammalith, Gammatain Attribute 20 Lock: taşıdığı binici kuvvet hasarına bağışık.
for mid in ['gammadrake', 'gammawyrm']:
    o = cur201(mid, 'ozel') or {}
    b = o.get('binekBag', {})
    put201(mid, 'ozel', {**o, "binekBag": {**b, "etki": {**b.get('etki', {}), "immuneDamage": ["force"]}}})
# Cosmic Phoenix Halo That Burns Veil and Sleep: düşmanın yanılsamaları da dağılır.
for mid in ['kozmik-anka', 'kozmik-anka-savas']:
    a201 = cur201(mid, 'auralar')
    for a in a201:
        if a['id'] == 'halo-reveal': a['effect'] = {**a['effect'], "yanilsama": True}
    put201(mid, 'auralar', a201)
# Alpha Resonance: Alfa hattının gök gürültüsü hasarında direnç yok.
for mid in ['ocean-nightmare', 'ocean-nightmare-open-sea', 'titan-of-nightmare']:
    pas = cur201(mid, 'pasif') or {}
    put201(mid, 'pasif', {**pas, "k109": {**pas.get('k109', {}), "hattaDirencsiz": {"hat": "alpha", "tur": "thunder"}}})
# Titan of Nightmare: Cosmic Fling'in iniş yeri (10 ft) ve Void-Lightning Strike'ın konsantrasyon yasağı (Titan'ın sonraki turuna dek).
ek201 = cur201('titan-of-nightmare', 'ekler')
ek201['Cosmic Fling'] = {**ek201['Cosmic Fling'], "inis": {"radiusFt": 10, "save": {"ability": "dex", "dc": 28}, "parts": [{"dice": "6d10", "type": "bludgeoning"}, {"dice": "3d8", "type": "force"}], "prone": True}}
ek201['Void-Lightning Strike'] = {**ek201['Void-Lightning Strike'], "effect": fx("Void-Lightning Strike", "sourceTurnStart", icon="⚡", k109={"noConc": True})}
put201('titan-of-nightmare', 'ekler', ek201)
# Lightaur Altın Yargı Sütunu: kartı ve bıraktığı taşın kartı 10 ft yarıçap yazıyor (109–200'da 20 ft idi).
yt201 = cur201('lightaur', 'yetenekler')
yt201['golden-judgment']['area']['sizeFt'] = 10
put201('lightaur', 'yetenekler', yt201)

# Görev KARA-MALEK-KAGIT: kâğıt bossların kendi kaydı (`bossProfili.katalog` = kâğıt kimliği) bu betikte üretilmez; dosyadaki satır korunur.
_eski = json.load(open('data/katalog-gucler.json', encoding='utf-8'))['canavarlar']
for kid, k in json.load(open('data/kagit-dusmanlar.json', encoding='utf-8'))['kagitlar'].items():
    if k['sheet'].get('bossProfili', {}).get('katalog') == kid and kid in _eski:
        C.setdefault(kid, _eski[kid])

out = {"_not": "Görev KATALOG-GUC-TAM (kural sürümü 109): KATALOG-SIGMAYAN.md güçlerinin verisi, canavar kimliğine göre (src/battle/katalog109Types.ts K109Monster). 108 ve altında okunmaz. Elle düzenlenir; aura ve bağlı alan yarıçapı ft (`radiusFt`; savaşta ⌊ft / hexFeet⌋ altıgen, Görev V2-HARITA B2). Kaynak harita/belgeler/KATALOG-F2-OZELLIKLER.md, KATALOG-F-TASARIM.md.", "canavarlar": C}
json.dump(out, open('data/katalog-gucler.json','w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(C), 'canavar yazıldı')
