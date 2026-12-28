// Feste Listen der App. Gespeichert werden immer die Schlüssel, die Anzeige kommt aus texte.js.
export const KATEGORIEN = ['oberteil', 'hose', 'shorts', 'rock', 'kleid', 'jacke', 'mantel', 'schuhe', 'accessoire'];

// ton: Winkel im Farbkreis. null heißt neutral und passt zu allem.
export const FARBEN = {
  schwarz: { hex: '#2b2d33', dunkel: '#17181c', ton: null },
  weiss: { hex: '#f1efe9', dunkel: '#d9d5ca', ton: null },
  grau: { hex: '#a0a4ab', dunkel: '#7c8088', ton: null },
  beige: { hex: '#d3bd98', dunkel: '#b59d74', ton: null },
  braun: { hex: '#8a5a38', dunkel: '#653f25', ton: null },
  navy: { hex: '#2c3a5e', dunkel: '#1b2642', ton: null },
  blau: { hex: '#3d5f9e', dunkel: '#294478', ton: 220 },
  hellblau: { hex: '#8fb0d6', dunkel: '#6d92bf', ton: 208 },
  gruen: { hex: '#4f8a58', dunkel: '#376541', ton: 125 },
  olivgruen: { hex: '#6f7443', dunkel: '#52572f', ton: 75 },
  rot: { hex: '#b8473c', dunkel: '#8f3129', ton: 5 },
  bordeaux: { hex: '#74283a', dunkel: '#531a28', ton: 345 },
  rosa: { hex: '#e6a9bb', dunkel: '#cc879d', ton: 340 },
  lila: { hex: '#8a63b8', dunkel: '#694594', ton: 275 },
  gelb: { hex: '#e8c547', dunkel: '#c7a42c', ton: 50 },
  orange: { hex: '#d97a34', dunkel: '#b55d1f', ton: 25 },
  khaki: { hex: '#a59a74', dunkel: '#857b57', ton: null },
  mint: { hex: '#a5d9c2', dunkel: '#7fbea3', ton: 155 },
};

export const MUSTER = ['uni', 'gestreift', 'kariert', 'gepunktet', 'gemustert'];
export const STILE = ['casual', 'streetwear', 'business', 'elegant', 'sport', 'outdoor'];
export const WAERME = ['leicht', 'mittel', 'warm'];
export const ANLAESSE = ['freizeit', 'buero', 'abend', 'sport'];
export const SAISONS = ['fruehling', 'sommer', 'herbst', 'winter'];
export const SCHNITTE = ['slim', 'regular', 'oversized'];
export const WETTER = ['kalt', 'mild', 'warm'];

// Plätze in einem Outfit und die Kategorien, die dort liegen können.
export const PLAETZE = {
  jacke: ['jacke', 'mantel'],
  oben: ['oberteil', 'kleid'],
  unten: ['hose', 'shorts', 'rock'],
  schuhe: ['schuhe'],
};

export const platzVon = (kategorie) => Object.keys(PLAETZE).find((p) => PLAETZE[p].includes(kategorie)) ?? null;

export const neueId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const tagHeute = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const leeresTeil = () => ({
  name: '', kategorie: 'oberteil', farben: [], muster: '', stil: '', waerme: '', regenfest: false,
  anlaesse: [], saisons: [], material: '', schnitt: '', groesse: '', preis: null, kaufjahr: null, notiz: '',
  foto: null, beispiel: false, zuletztGetragen: null,
});
