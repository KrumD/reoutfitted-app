import { describe, expect, it } from 'vitest';
import { ANLAESSE, FARBEN, KATEGORIEN, WETTER, leeresTeil, platzVon } from '../src/daten.js';
import { beispielschrank } from '../src/beispiel.js';
import { alternativen, bewerte, farbBeziehung, punkteTeil, schluessel, vorschlagen } from '../src/logik/vorschlag.js';

let n = 0;
const teil = (kategorie, mehr = {}) => ({ ...leeresTeil(), id: `t${++n}`, name: kategorie, kategorie, ...mehr });
const lage = (mehr = {}) => ({ wetter: 'mild', regen: false, anlass: 'freizeit', heute: '2026-12-29', ...mehr });
const basis = () => [teil('oberteil'), teil('hose'), teil('schuhe')];

// Kleiner fester Zufallsgenerator, damit die Läufe wiederholbar sind.
const saat = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

describe('Farben', () => {
  it('erkennt neutrale, gleiche, benachbarte, gegenüberliegende und reibende Paare', () => {
    expect(farbBeziehung('navy', 'beige')).toBe('neutral');
    expect(farbBeziehung('rot', 'schwarz')).toBe('neutral');
    expect(farbBeziehung('blau', 'hellblau')).toBe('gleich');
    expect(farbBeziehung('rot', 'orange')).toBe('gleich');
    expect(farbBeziehung('gelb', 'olivgruen')).toBe('benachbart');
    expect(farbBeziehung('blau', 'orange')).toBe('gegenueber');
    expect(farbBeziehung('rot', 'gruen')).toBe('reibung');
    expect(farbBeziehung('rot', null)).toBe('offen');
  });
});

describe('Vorschlag', () => {
  it('nimmt Oberteil, Unterteil und Schuhe, bei mildem Wetter keine Jacke', () => {
    const teile = [...basis(), teil('jacke')];
    const v = vorschlagen(teile, lage());
    expect(Object.keys(v.outfit).sort()).toEqual(['oben', 'schuhe', 'unten']);
    expect(v.fehlt).toEqual([]);
  });

  it('nimmt bei Kälte und bei Regen eine Jacke', () => {
    const teile = [...basis(), teil('mantel')];
    expect(vorschlagen(teile, lage({ wetter: 'kalt' })).outfit.jacke).toBeDefined();
    expect(vorschlagen(teile, lage({ regen: true })).outfit.jacke).toBeDefined();
  });

  it('zieht bei Regen die regenfeste Jacke vor und sagt das', () => {
    const fest = teil('jacke', { regenfest: true });
    const teile = [...basis(), teil('jacke'), fest];
    const v = vorschlagen(teile, lage({ regen: true }));
    expect(v.outfit.jacke).toBe(fest.id);
    expect(v.gruende.map((g) => g.key)).toContain('regenfest');
  });

  it('kombiniert ein Kleid ohne Unterteil', () => {
    const teile = [teil('kleid'), teil('schuhe')];
    const v = vorschlagen(teile, lage());
    expect(v.outfit.unten).toBeUndefined();
    expect(v.fehlt).toEqual([]);
  });

  it('sagt genau, was fehlt', () => {
    expect(vorschlagen([teil('oberteil'), teil('hose')], lage()).fehlt).toEqual(['schuhe']);
    expect(vorschlagen([teil('hose'), teil('schuhe')], lage()).fehlt).toEqual(['oben']);
    expect(vorschlagen([teil('oberteil'), teil('schuhe')], lage()).fehlt).toEqual(['unten']);
    expect(vorschlagen(basis(), lage({ wetter: 'kalt' })).fehlt).toEqual(['jacke']);
    expect(vorschlagen([], lage()).fehlt).toEqual(['oben', 'unten', 'schuhe']);
  });

  it('wählt die Wärme passend zum Wetter', () => {
    const leicht = teil('oberteil', { waerme: 'leicht' });
    const warm = teil('oberteil', { waerme: 'warm' });
    const teile = [leicht, warm, teil('hose'), teil('schuhe'), teil('mantel', { waerme: 'warm' })];
    expect(vorschlagen(teile, lage({ wetter: 'warm' })).outfit.oben).toBe(leicht.id);
    const kalt = vorschlagen(teile, lage({ wetter: 'kalt' }));
    expect(kalt.outfit.oben).toBe(warm.id);
    expect(kalt.gruende.map((g) => g.key)).toContain('warmGenug');
  });

  it('richtet sich nach dem Anlass', () => {
    const buero = teil('oberteil', { anlaesse: ['buero'] });
    const sport = teil('oberteil', { anlaesse: ['sport'] });
    const teile = [buero, sport, teil('hose'), teil('schuhe')];
    expect(vorschlagen(teile, lage({ anlass: 'buero' })).outfit.oben).toBe(buero.id);
    expect(vorschlagen(teile, lage({ anlass: 'sport' })).outfit.oben).toBe(sport.id);
  });

  it('vermeidet drei kräftige Farben', () => {
    const neutral = teil('schuhe', { farben: ['weiss'] });
    const teile = [teil('oberteil', { farben: ['rot'] }), teil('hose', { farben: ['blau'] }), teil('schuhe', { farben: ['gelb'] }), neutral];
    expect(vorschlagen(teile, lage()).outfit.schuhe).toBe(neutral.id);
  });

  it('zieht kürzlich Getragenes ab', () => {
    const gestern = teil('oberteil', { zuletztGetragen: '2026-12-28' });
    const frei = teil('oberteil');
    expect(punkteTeil(gestern, lage())).toBeLessThan(punkteTeil(frei, lage()));
    expect(vorschlagen([gestern, frei, teil('hose'), teil('schuhe')], lage()).outfit.oben).toBe(frei.id);
  });

  it('behält festgehaltene Teile', () => {
    const teile = beispielschrank();
    const shorts = teile.find((t) => t.kategorie === 'shorts');
    const v = vorschlagen(teile, lage({ wetter: 'kalt' }), { fest: { unten: shorts.id } });
    expect(v.outfit.unten).toBe(shorts.id);
  });

  it('lässt bei festgehaltenem Unterteil kein Kleid zu', () => {
    const hose = teil('hose');
    const v = vorschlagen([teil('kleid', { anlaesse: ['freizeit'] }), teil('oberteil'), hose, teil('schuhe')], lage(), { fest: { unten: hose.id } });
    expect(v.outfit.unten).toBe(hose.id);
  });

  it('zeigt nacheinander andere Outfits und fängt dann von vorn an', () => {
    const teile = [teil('oberteil'), teil('oberteil'), teil('hose'), teil('schuhe')];
    const gesehen = new Set();
    const erstes = vorschlagen(teile, lage(), { gesehen });
    gesehen.add(schluessel(erstes.outfit));
    const zweites = vorschlagen(teile, lage(), { gesehen });
    expect(schluessel(zweites.outfit)).not.toBe(schluessel(erstes.outfit));
    gesehen.add(schluessel(zweites.outfit));
    expect(vorschlagen(teile, lage(), { gesehen }).vonVorn).toBe(true);
  });

  it('wiederholt beim Neubeginn nicht das gerade gezeigte Outfit', () => {
    const teile = [teil('oberteil', { anlaesse: ['freizeit'] }), teil('oberteil'), teil('hose'), teil('schuhe')];
    const beste = vorschlagen(teile, lage());
    const gesehen = new Set([schluessel(beste.outfit), schluessel({ ...beste.outfit, oben: teile[1].id })]);
    const v = vorschlagen(teile, lage(), { gesehen, aktuell: schluessel(beste.outfit) });
    expect(v.vonVorn).toBe(true);
    expect(v.outfit.oben).toBe(teile[1].id);
  });

  it('nimmt keine Jacke bei warmem Wetter, wenn das festgehaltene Teil gelöscht ist', () => {
    const v = vorschlagen([...basis(), teil('jacke')], lage({ wetter: 'warm' }), { fest: { jacke: 'weg' } });
    expect(v.outfit.jacke).toBeUndefined();
  });

  it('gibt mit derselben Zufallsquelle dasselbe Ergebnis', () => {
    const teile = beispielschrank();
    const a = vorschlagen(teile, lage(), { zufall: saat(7) });
    const b = vorschlagen(teile, lage(), { zufall: saat(7) });
    expect(a).toEqual(b);
  });

  it('nennt für jede Lage zwei bis vier Gründe', () => {
    const teile = beispielschrank();
    for (const wetter of WETTER) {
      for (const anlass of ANLAESSE) {
        for (const regen of [false, true]) {
          const v = vorschlagen(teile, lage({ wetter, anlass, regen }));
          expect(v.gruende.length).toBeGreaterThanOrEqual(2);
          expect(v.gruende.length).toBeLessThanOrEqual(4);
          if (wetter === 'kalt') expect(teile.find((t) => t.id === v.outfit.unten).kategorie).not.toBe('shorts');
        }
      }
    }
  });

  it('bleibt bei 300 Teilen schnell', () => {
    const z = saat(3);
    const aus = (l) => l[Math.floor(z() * l.length)];
    const teile = Array.from({ length: 300 }, (_, i) => teil(KATEGORIEN[i % KATEGORIEN.length], {
      farben: [aus(Object.keys(FARBEN))], waerme: aus(['leicht', 'mittel', 'warm']), anlaesse: [aus(ANLAESSE)], regenfest: z() > 0.5,
    }));
    const start = performance.now();
    const v = vorschlagen(teile, lage({ wetter: 'kalt', regen: true }), { zufall: z });
    expect(performance.now() - start).toBeLessThan(1500);
    expect(Object.keys(v.outfit)).toHaveLength(4);
  });
});

describe('Austauschen', () => {
  it('listet nur andere Teile desselben Platzes, die besten zuerst', () => {
    const teile = beispielschrank();
    const v = vorschlagen(teile, lage());
    const liste = alternativen(teile, v.outfit, 'oben', lage());
    expect(liste.every((a) => platzVon(a.teil.kategorie) === 'oben' && a.teil.id !== v.outfit.oben)).toBe(true);
    expect(liste.map((a) => a.punkte)).toEqual([...liste.map((a) => a.punkte)].sort((a, b) => b - a));
    expect(bewerte(teile, liste[0].outfit, lage()).outfit.oben).toBe(liste[0].teil.id);
  });

  it('ergänzt beim Wechsel vom Kleid zum Oberteil ein Unterteil', () => {
    const teile = [...basis(), teil('kleid')];
    const liste = alternativen(teile, { oben: teile[3].id }, 'oben', lage());
    expect(liste[0].outfit.unten).toBe(teile[1].id);
  });

  it('nimmt beim Wechsel auf ein Kleid das Unterteil heraus', () => {
    const teile = [...basis(), teil('kleid')];
    const liste = alternativen(teile, { oben: teile[0].id, unten: teile[1].id }, 'oben', lage());
    expect(liste[0].outfit.unten).toBeUndefined();
  });
});
