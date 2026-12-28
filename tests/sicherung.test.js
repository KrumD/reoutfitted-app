import { describe, expect, it } from 'vitest';
import { beispielschrank } from '../src/beispiel.js';
import { liesSicherung, schreibeSicherung } from '../src/logik/sicherung.js';

const datei = (mehr = {}) => JSON.stringify({ app: 'reoutfitted', version: 1, teile: [], outfits: [], ...mehr });
const teil = (mehr = {}) => ({ id: 'a', name: 'Jeans', kategorie: 'hose', ...mehr });
const code = (inhalt) => {
  try {
    liesSicherung(inhalt);
  } catch (e) {
    return e.code;
  }
  return null;
};

describe('Sicherung', () => {
  it('liest, was geschrieben wurde', () => {
    const teile = beispielschrank();
    teile[0].foto = 'data:image/webp;base64,UklGRg==';
    const outfits = [{ id: 'o1', name: 'Montag', teile: [teile[0].id, teile[4].id], erstellt: 1, zuletztGetragen: '2026-12-01' }];
    expect(liesSicherung(schreibeSicherung(teile, outfits))).toEqual({ teile, outfits });
  });

  it('weist fremde oder kaputte Dateien ab', () => {
    expect(code('kein json')).toBe('json');
    expect(code('[]')).toBe('format');
    expect(code(datei({ app: 'anders' }))).toBe('format');
    expect(code(datei({ version: 2 }))).toBe('version');
    expect(code(datei({ teile: [null] }))).toBe('teil');
    expect(code(datei({ teile: [teil({ name: '  ' })] }))).toBe('teil');
    expect(code(datei({ teile: [teil({ kategorie: 'hut' })] }))).toBe('teil');
    expect(code(datei({ teile: [teil(), teil()] }))).toBe('teil');
    expect(code(datei({ outfits: [{ id: 'x' }] }))).toBe('outfit');
  });

  it('lässt nur eingebettete Rasterbilder als Foto zu', () => {
    for (const foto of ['https://example.org/a.jpg', 'data:image/svg+xml;base64,PHN2Zz4=', 'javascript:alert(1)', 5]) {
      expect(code(datei({ teile: [teil({ foto })] }))).toBe('foto');
    }
  });

  it('verwirft unbekannte Felder und ungültige Werte', () => {
    const [t] = liesSicherung(datei({ teile: [teil({ farben: ['blau', 'neon'], waerme: 'heiss', preis: -1, extra: 1, form: '<x>' })] })).teile;
    expect(t.farben).toEqual(['blau']);
    expect(t.waerme).toBe('');
    expect(t.preis).toBeNull();
    expect(t).not.toHaveProperty('extra');
    expect(t).not.toHaveProperty('form');
  });
});
