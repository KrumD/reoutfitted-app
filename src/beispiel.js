// Beispielschrank: zwölf gezeichnete Teile. Namen kommen je Sprache aus texte.js (beispielName).
import { leeresTeil, neueId } from './daten.js';

// [Schlüssel, Kategorie, Form, Farbe, Wärme, Stil, Anlässe, Saisons, regenfest]
const F = 'fruehling', S = 'sommer', H = 'herbst', W = 'winter';
export const BEISPIELE = [
  ['tshirt', 'oberteil', 'shirt', 'weiss', 'leicht', 'casual', ['freizeit', 'sport', 'abend'], [F, S], false],
  ['hemd', 'oberteil', 'hemd', 'hellblau', 'mittel', 'business', ['buero', 'abend'], [F, S, H, W], false],
  ['pullover', 'oberteil', 'pulli', 'olivgruen', 'warm', 'casual', ['freizeit', 'buero'], [H, W], false],
  ['hoodie', 'oberteil', 'hoodie', 'bordeaux', 'warm', 'streetwear', ['freizeit', 'sport'], [F, H, W], false],
  ['jeans', 'hose', 'jeans', 'blau', 'mittel', 'casual', ['freizeit', 'abend', 'buero'], [F, H, W], false],
  ['chino', 'hose', 'hose', 'beige', 'mittel', 'business', ['buero', 'freizeit', 'abend'], [F, S, H], false],
  ['shorts', 'shorts', 'shorts', 'khaki', 'leicht', 'casual', ['freizeit', 'sport'], [S], false],
  ['sneaker', 'schuhe', 'sneaker', 'weiss', 'mittel', 'casual', ['freizeit', 'sport', 'buero'], [F, S, H], false],
  ['stiefel', 'schuhe', 'stiefel', 'braun', 'warm', 'casual', ['freizeit', 'buero'], [H, W], true],
  ['lederschuhe', 'schuhe', 'leder', 'schwarz', 'mittel', 'business', ['buero', 'abend'], [F, S, H, W], false],
  ['regenjacke', 'jacke', 'jacke', 'navy', 'mittel', 'casual', ['freizeit', 'buero', 'sport'], [F, H], true],
  ['wollmantel', 'mantel', 'mantel', 'grau', 'warm', 'business', ['buero', 'abend', 'freizeit'], [H, W], false],
];

export const beispielschrank = () =>
  BEISPIELE.map(([key, kategorie, form, farbe, waerme, stil, anlaesse, saisons, regenfest]) => ({
    ...leeresTeil(), id: neueId(), beispielName: key, name: key, kategorie, form, farben: [farbe],
    muster: 'uni', waerme, stil, anlaesse, saisons, regenfest, beispiel: true, erstellt: Date.now(),
  }));
