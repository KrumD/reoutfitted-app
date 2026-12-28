// Format der Sicherungsdatei und ihre Prüfung. Übernommen werden nur bekannte Felder mit gültigen Werten.
import { ANLAESSE, FARBEN, KATEGORIEN, MUSTER, SAISONS, SCHNITTE, STILE, WAERME, leeresTeil } from '../daten.js';
import { BEISPIELE } from '../beispiel.js';

export const VERSION = 1;
export const MAX_DATEI = 100 * 1024 * 1024;
const MAX_TEILE = 5000;
const FOTO = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
const FORMEN = new Set(BEISPIELE.map((b) => b[2]));
const NAMEN = new Set(BEISPIELE.map((b) => b[0]));
const TAG = /^\d{4}-\d{2}-\d{2}$/;

export class SicherungsFehler extends Error {
  constructor(code, stelle) {
    super(stelle ? `${code} (${stelle})` : code);
    this.code = code;
    this.stelle = stelle;
  }
}

const istObjekt = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
const text = (x, max) => (typeof x === 'string' ? x.slice(0, max) : '');
const eins = (x, liste) => (liste.includes(x) ? x : '');
const viele = (x, liste) => (Array.isArray(x) ? [...new Set(x.filter((v) => liste.includes(v)))] : []);
const zahl = (x, min, max) => (typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max ? x : null);
const tag = (x) => (typeof x === 'string' && TAG.test(x) && !Number.isNaN(Date.parse(x)) ? x : null);
const kennung = (x) => typeof x === 'string' && x.length > 0 && x.length <= 80;

function pruefeTeil(roh, i, ids) {
  const stelle = i + 1;
  if (!istObjekt(roh) || !kennung(roh.id) || ids.has(roh.id)) throw new SicherungsFehler('teil', stelle);
  if (typeof roh.name !== 'string' || !roh.name.trim() || !KATEGORIEN.includes(roh.kategorie)) throw new SicherungsFehler('teil', stelle);
  if (roh.foto != null && !(typeof roh.foto === 'string' && FOTO.test(roh.foto))) throw new SicherungsFehler('foto', stelle);
  ids.add(roh.id);
  const teil = {
    ...leeresTeil(),
    id: roh.id,
    name: text(roh.name.trim(), 120),
    kategorie: roh.kategorie,
    farben: viele(roh.farben, Object.keys(FARBEN)),
    muster: eins(roh.muster, MUSTER),
    stil: eins(roh.stil, STILE),
    waerme: eins(roh.waerme, WAERME),
    regenfest: roh.regenfest === true,
    anlaesse: viele(roh.anlaesse, ANLAESSE),
    saisons: viele(roh.saisons, SAISONS),
    material: text(roh.material, 120),
    schnitt: eins(roh.schnitt, SCHNITTE),
    groesse: text(roh.groesse, 40),
    preis: zahl(roh.preis, 0, 1e6),
    kaufjahr: zahl(roh.kaufjahr, 1900, 2100),
    notiz: text(roh.notiz, 2000),
    foto: roh.foto ?? null,
    beispiel: roh.beispiel === true,
    zuletztGetragen: tag(roh.zuletztGetragen),
    erstellt: zahl(roh.erstellt, 0, 1e14) ?? 0,
  };
  if (FORMEN.has(roh.form)) teil.form = roh.form;
  if (NAMEN.has(roh.beispielName)) teil.beispielName = roh.beispielName;
  return teil;
}

function pruefeOutfit(roh, i, ids) {
  const stelle = i + 1;
  if (!istObjekt(roh) || !kennung(roh.id) || ids.has(roh.id) || !Array.isArray(roh.teile)) throw new SicherungsFehler('outfit', stelle);
  ids.add(roh.id);
  return {
    id: roh.id,
    name: text(roh.name, 120),
    teile: [...new Set(roh.teile.filter(kennung))].slice(0, 10),
    erstellt: zahl(roh.erstellt, 0, 1e14) ?? 0,
    zuletztGetragen: tag(roh.zuletztGetragen),
  };
}

/** Liest den Text einer Sicherungsdatei. Fotos bleiben Data-URLs. Wirft SicherungsFehler. */
export function liesSicherung(inhalt) {
  if (inhalt.length > MAX_DATEI) throw new SicherungsFehler('gross');
  let daten;
  try {
    daten = JSON.parse(inhalt);
  } catch {
    throw new SicherungsFehler('json');
  }
  if (!istObjekt(daten) || daten.app !== 'reoutfitted' || !Array.isArray(daten.teile) || !Array.isArray(daten.outfits)) throw new SicherungsFehler('format');
  if (daten.version !== VERSION) throw new SicherungsFehler('version');
  if (daten.teile.length > MAX_TEILE || daten.outfits.length > MAX_TEILE) throw new SicherungsFehler('gross');
  const ids = new Set();
  const outfitIds = new Set();
  return {
    teile: daten.teile.map((t, i) => pruefeTeil(t, i, ids)),
    outfits: daten.outfits.map((o, i) => pruefeOutfit(o, i, outfitIds)),
  };
}

export const schreibeSicherung = (teile, outfits, datum = new Date()) =>
  JSON.stringify({ app: 'reoutfitted', version: VERSION, exportiert: datum.toISOString(), teile, outfits }, null, 1);
