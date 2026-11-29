/**
 * Görev SAKATLIK-S3-B (yalnız arayüz): Serüven kampında şifa seçenekleri (`sakatlikSifaSecenekleri`: motorun kuru çalıştırması),
 * kamp bölümü (`CampHeal`: şifacı + yol düğmeleri, pasif düğmede neden, ölü üye notu, "Tapınakta" etiketi), `SakatlikList`
 * eylem yuvası ve "Şifa evi" adının "Tapınak" olması (TR/EN, şehir görünümü binaları).
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { executeSeruven, sakatlikSifaSecenekleri, type SeruvenState } from '../journey/seruven';
import { partyAt } from '../sim/balance';
import { CampHeal } from './SeruvenScreen';
import SakatlikList from '../ui/SakatlikList';
import type { SakatlikKaydi } from '../battle/sakatlik';
import { STRINGS_TR } from '../i18n/strings';
import { t } from '../i18n';
import gorunum from '../../data/sehir-gorunum.json';

const KORLUK: SakatlikKaydi = { id: 'korluk', kademe: 'orta', tur: 'radiant' };
const YARA: SakatlikKaydi = { id: 'yara-izi', kademe: 'hafif', tur: 'fire' };

function begin(): SeruvenState {
  const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, toggles: { irkBaslangic: false }, party: partyAt(3).map((sh, i) => ({ id: `p${i + 1}`, name: sh.name, sheet: sh })) });
  if (!r.ok) throw new Error(r.error);
  const s = r.state;
  return { ...s, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, sakatliklar: [KORLUK, YARA] } }
    : i === 1 ? { ...m, sheet: { ...m.sheet, spellNames: [...(m.sheet.spellNames ?? []), 'Lesser Restoration'] }, status: { ...m.status, slots: [4, 3, 0, 0, 0, 0, 0, 0, 0] } } : m)) };
}

describe('SAKATLIK-S3-B: kamp şifa seçenekleri', () => {
  it('bilen üyenin büyüsü uygun; slotu yoksa pasif ve nedeni; yalnız tapınaklık ve ölü üyede seçenek yok', () => {
    const s = begin();
    const ok = sakatlikSifaSecenekleri(s, 'p1', 'korluk').find((o) => o.casterId === 'p2' && o.yol === 'lesser-restoration');
    expect(ok).toMatchObject({ ok: true, spellName: 'Lesser Restoration', slot: 2 });
    const noSlot = { ...s, party: s.party.map((m, i) => (i === 1 ? { ...m, status: { ...m.status, slots: [4, 0, 0, 0, 0, 0, 0, 0, 0] } } : m)) };
    const bad = sakatlikSifaSecenekleri(noSlot, 'p1', 'korluk').find((o) => o.yol === 'lesser-restoration');
    expect(bad?.ok).toBe(false);
    expect(bad?.why).toMatch(/slot yok/);
    expect(sakatlikSifaSecenekleri(s, 'p1', 'yara-izi')).toEqual([]);
    const dead = { ...s, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, dead: true } } : m)) };
    expect(sakatlikSifaSecenekleri(dead, 'p1', 'korluk')).toEqual([]);
  });
  it('kamp bölümü: şifacı düğmesi, "Tapınakta" etiketi; ölü üyede not ve düğme yok', () => {
    const s = begin();
    const html = renderToStaticMarkup(<CampHeal state={s} run={() => true} />);
    const K = t().sakatlik;
    expect(html).toContain(K.campTitle);
    expect(html).toContain(K.campSpell('Lesser Restoration', 2));
    expect(html).toContain(K.templeOnly);
    const dead = { ...s, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, dead: true } } : m)) };
    const dh = renderToStaticMarkup(<CampHeal state={dead} run={() => true} />);
    expect(dh).toContain(K.deadNote);
    expect(dh).not.toContain('<button');
  });
  it('SakatlikList: eylem yalnız uygun satırda; karakter listesinde (eylemsiz) düğme yok', () => {
    const withAct = renderToStaticMarkup(<SakatlikList list={[KORLUK, YARA]} actions={() => <button type="button">X</button>} />);
    expect((withAct.match(/<button/g) ?? []).length).toBe(1);
    expect(renderToStaticMarkup(<SakatlikList list={[KORLUK, YARA]} />)).not.toContain('<button');
  });
  it('"Şifa evi" adı kalmadı: TR "Tapınak", şehir görünümü binaları "Tapınak"/"Temple"', () => {
    expect(STRINGS_TR.sakatlik.templeTitle).toMatch(/^Tapınak/);
    expect(JSON.stringify(STRINGS_TR)).not.toMatch(/Şifa evi/);
    const names = JSON.stringify(gorunum);
    expect(names).not.toMatch(/Şifa evi|House of Healing/);
  });
});
