// Reine Rechnung: kein React, kein eigener Zufall, keine Uhr. Zufallsquelle und Datum werden übergeben.
import { FARBEN, PLAETZE, platzVon } from '../daten.js';

export const VORAUSWAHL = 12; // beste Teile je Kategorie, die in die Kombinationen gehen
const SPIELRAUM = 6; // so viele Punkte unter dem besten gilt ein Outfit noch als gleich gut
const ZIEL_WAERME = { kalt: 3, mild: 2, warm: 1 };
const STUFE = { leicht: 1, mittel: 2, warm: 3 };

const ton = (farbe) => FARBEN[farbe]?.ton ?? null;
const hauptfarbe = (teil) => teil.farben?.[0] ?? null;
const hatMuster = (teil) => Boolean(teil.muster) && teil.muster !== 'uni';

/** Wie zwei Farben zueinander stehen: offen, neutral, gleich, benachbart, gegenueber oder reibung. */
export function farbBeziehung(a, b) {
  if (!a || !b) return 'offen';
  const x = ton(a);
  const y = ton(b);
  if (x === null || y === null) return 'neutral';
  const d = Math.abs(x - y) % 360;
  const abstand = d > 180 ? 360 - d : d;
  if (abstand <= 20) return 'gleich';
  if (abstand <= 75) return 'benachbart';
  if (abstand >= 150) return 'gegenueber';
  return 'reibung';
}

const FARBPUNKTE = { offen: 0, neutral: 3, gleich: 3, benachbart: 2, gegenueber: 1, reibung: -8 };

const tageZwischen = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 86400000);

function abzugGetragen(teil, heute) {
  if (!teil.zuletztGetragen || !heute) return 0;
  const tage = tageZwischen(teil.zuletztGetragen, heute);
  if (tage <= 0) return 12;
  if (tage <= 2) return 8;
  if (tage <= 7) return 4;
  return 0;
}

/** Punkte eines einzelnen Teils für Wetter, Regen und Anlass. */
export function punkteTeil(teil, { wetter, regen, anlass, heute }) {
  const platz = platzVon(teil.kategorie);
  const gewicht = platz === 'schuhe' ? 0.5 : 1;
  const stufe = STUFE[teil.waerme] ?? null;
  let p = 0;

  if (stufe) p += [10, 3, -9][Math.abs(stufe - ZIEL_WAERME[wetter])] * gewicht;
  if (teil.kategorie === 'shorts' && wetter === 'kalt') p -= 25;
  if (teil.kategorie === 'mantel' && wetter === 'warm') p -= 12;

  if (regen) {
    if (platz === 'jacke') p += teil.regenfest ? 14 : -6;
    if (platz === 'schuhe') p += teil.regenfest ? 8 : 0;
    if (teil.kategorie === 'shorts') p -= 6;
  }

  if (teil.anlaesse?.length) p += teil.anlaesse.includes(anlass) ? 10 : -8;

  return p - abzugGetragen(teil, heute);
}

function punktePaar(a, b) {
  let p = FARBPUNKTE[farbBeziehung(hauptfarbe(a), hauptfarbe(b))];
  if (a.stil && b.stil) p += a.stil === b.stil ? 3 : -1;
  return p;
}

/** Höchstens zwei kräftige Farben und zwei Muster. */
function abzugZuViel(teile) {
  const kraeftig = new Set();
  let muster = 0;
  for (const t of teile) {
    if (ton(hauptfarbe(t)) !== null) kraeftig.add(hauptfarbe(t));
    if (hatMuster(t)) muster += 1;
  }
  return (kraeftig.size > 2 ? 25 : 0) + (muster > 2 ? 25 : 0);
}

/** Punkte eines ganzen Outfits. Gemittelt wird über die Paare, damit eine Jacke nicht allein durch ihre Anzahl gewinnt. */
function punkteOutfit(teile, einzel, paar) {
  let p = 0;
  let paare = 0;
  let paarSumme = 0;
  for (let i = 0; i < teile.length; i += 1) {
    p += einzel(teile[i]);
    for (let j = i + 1; j < teile.length; j += 1) {
      paarSumme += paar(teile[i], teile[j]);
      paare += 1;
    }
  }
  if (paare) p += (paarSumme / paare) * 3;
  return p - abzugZuViel(teile);
}

const brauchtJacke = ({ wetter, regen }) => wetter === 'kalt' || Boolean(regen);

/** Kandidaten je Platz: die besten je Kategorie, festgehaltene Teile ersetzen alle anderen ihres Platzes. */
function kandidaten(teile, lage, fest, einzel) {
  const nachKategorie = new Map();
  for (const t of teile) {
    if (!platzVon(t.kategorie)) continue;
    if (!nachKategorie.has(t.kategorie)) nachKategorie.set(t.kategorie, []);
    nachKategorie.get(t.kategorie).push(t);
  }
  const je = {};
  for (const [platz, kategorien] of Object.entries(PLAETZE)) {
    const gehalten = fest[platz] && teile.find((t) => t.id === fest[platz] && platzVon(t.kategorie) === platz);
    je[platz] = gehalten
      ? [gehalten]
      : kategorien.flatMap((k) => (nachKategorie.get(k) ?? []).sort((a, b) => einzel(b) - einzel(a)).slice(0, VORAUSWAHL));
  }
  // Ein festgehaltenes Kleid schließt ein Unterteil aus, ein festgehaltenes Unterteil ein Kleid.
  if (je.unten.length && fest.unten && !fest.oben) je.oben = je.oben.filter((t) => t.kategorie !== 'kleid');
  if (!brauchtJacke(lage) && !teile.some((t) => t.id === fest.jacke && platzVon(t.kategorie) === 'jacke')) je.jacke = [];
  return je;
}

function kombinationen(je) {
  const kleider = je.oben.filter((t) => t.kategorie === 'kleid');
  const oberteile = je.oben.filter((t) => t.kategorie !== 'kleid');
  let koerper = [];
  for (const k of kleider) koerper.push([k]);
  if (oberteile.length && je.unten.length) for (const o of oberteile) for (const u of je.unten) koerper.push([o, u]);
  // Ohne vollständigen Körper trotzdem zeigen, was da ist.
  if (!koerper.length) koerper = oberteile.length ? oberteile.map((o) => [o]) : je.unten.length ? je.unten.map((u) => [u]) : [[]];
  const alle = [];
  const jacken = je.jacke.length ? je.jacke : [null];
  const schuhe = je.schuhe.length ? je.schuhe : [null];
  for (const k of koerper) for (const j of jacken) for (const s of schuhe) alle.push([j, ...k, s].filter(Boolean));
  return alle;
}

export function alsOutfit(teile) {
  const outfit = {};
  for (const t of teile) outfit[platzVon(t.kategorie)] = t.id;
  return outfit;
}

export const schluessel = (outfit) => Object.keys(PLAETZE).map((p) => outfit[p] ?? '').join('|');

/** Was für ein vollständiges Outfit im Schrank fehlt. */
export function fehlendes(teile, lage, outfit) {
  const gibt = (kategorie) => teile.some((t) => t.kategorie === kategorie);
  const fehlt = [];
  const oben = teile.find((t) => t.id === outfit.oben);
  if (oben?.kategorie !== 'kleid') {
    if (!outfit.oben) fehlt.push('oben');
    if (!outfit.unten && !PLAETZE.unten.some(gibt)) fehlt.push('unten');
  }
  if (!outfit.schuhe) fehlt.push('schuhe');
  if (!outfit.jacke && brauchtJacke(lage)) fehlt.push('jacke');
  return fehlt;
}

/** Zwei bis vier Gründe als Schlüssel mit Werten. Behauptet wird nur, was an den Teilen eingetragen ist. */
export function gruende(teile, { wetter, regen, anlass, heute }) {
  const g = [];
  const platz = (p) => teile.find((t) => platzVon(t.kategorie) === p);
  const koerper = teile.filter((t) => ['oben', 'unten', 'jacke'].includes(platzVon(t.kategorie)));
  const jacke = platz('jacke');

  if (regen && jacke) g.push({ key: jacke.regenfest ? 'regenfest' : 'nichtRegenfest', kategorie: jacke.kategorie });

  // Farben: zuerst Oberteil und Unterteil, dann die übrigen Paare.
  const reihe = [platz('oben'), platz('unten'), jacke, platz('schuhe')].filter((t) => t && hauptfarbe(t));
  if (reihe.length >= 2 && !abzugZuViel(teile)) {
    let paar = null;
    for (let i = 0; i < reihe.length && !paar; i += 1) {
      for (let j = i + 1; j < reihe.length && !paar; j += 1) {
        const art = farbBeziehung(hauptfarbe(reihe[i]), hauptfarbe(reihe[j]));
        if (art !== 'reibung') paar = { art, a: hauptfarbe(reihe[i]), b: hauptfarbe(reihe[j]) };
      }
    }
    if (paar) g.push({ key: paar.a === paar.b ? 'tonInTon' : 'farben', ...paar });
  }

  const stufen = koerper.map((t) => STUFE[t.waerme]).filter(Boolean);
  if (stufen.length) {
    const max = Math.max(...stufen);
    const schnitt = stufen.reduce((a, b) => a + b, 0) / stufen.length;
    const shorts = teile.some((t) => t.kategorie === 'shorts');
    if (wetter === 'kalt' && max === 3 && schnitt >= 2 && !shorts) g.push({ key: 'warmGenug' });
    if (wetter === 'mild' && schnitt >= 1.5 && schnitt <= 2.5) g.push({ key: 'passtMild' });
    if (wetter === 'warm' && schnitt <= 1.5) g.push({ key: 'leichtGenug' });
  }

  const mitAnlass = teile.filter((t) => t.anlaesse?.includes(anlass)).length;
  if (teile.length && mitAnlass === teile.length) g.push({ key: 'anlass', anlass });
  else if (mitAnlass >= 2) g.push({ key: 'anlassTeils', anlass, n: mitAnlass, von: teile.length });

  const stile = teile.map((t) => t.stil).filter(Boolean);
  const haeufig = stile.find((s) => stile.filter((x) => x === s).length >= 2);
  if (haeufig) g.push({ key: 'stil', stil: haeufig });

  if (heute && teile.length && teile.every((t) => abzugGetragen(t, heute) === 0) && teile.some((t) => t.zuletztGetragen)) {
    g.push({ key: 'nichtKuerzlich' });
  }

  if (g.length < 2) g.push({ key: 'bestes' });
  if (g.length < 2) g.push({ key: 'mehrAngaben' });
  return g.slice(0, 4);
}

/** Bewertet ein vorhandenes Outfit (zum Beispiel nach dem Austauschen). */
export function bewerte(alleTeile, outfit, lage) {
  const teile = Object.keys(PLAETZE).map((p) => alleTeile.find((t) => t.id === outfit[p])).filter(Boolean);
  return {
    outfit: alsOutfit(teile),
    punkte: punkteOutfit(teile, (t) => punkteTeil(t, lage), punktePaar),
    gruende: teile.length ? gruende(teile, lage) : [],
    fehlt: fehlendes(alleTeile, lage, alsOutfit(teile)),
  };
}

/**
 * Sucht ein Outfit.
 * fest: { platz: id } festgehaltene Teile. gesehen: Set der schon gezeigten Schlüssel.
 * aktuell: Schlüssel des gerade gezeigten Outfits, kommt beim Neubeginn nicht sofort wieder.
 * zufall: Funktion mit Werten in [0, 1), wählt unter den etwa gleich guten.
 */
export function vorschlagen(teile, lage, { fest = {}, gesehen = new Set(), aktuell = null, zufall = () => 0 } = {}) {
  const cache = new Map();
  const einzel = (t) => {
    let p = cache.get(t);
    if (p === undefined) cache.set(t, (p = punkteTeil(t, lage)));
    return p;
  };
  const paarCache = new Map();
  const paar = (a, b) => {
    let zeile = paarCache.get(a);
    if (!zeile) paarCache.set(a, (zeile = new Map()));
    let p = zeile.get(b);
    if (p === undefined) zeile.set(b, (p = punktePaar(a, b)));
    return p;
  };

  const alle = kombinationen(kandidaten(teile, lage, fest, einzel))
    .filter((k) => k.length)
    .map((k) => ({ teile: k, punkte: punkteOutfit(k, einzel, paar), key: schluessel(alsOutfit(k)) }))
    .sort((a, b) => b.punkte - a.punkte);

  if (!alle.length) return { outfit: {}, punkte: 0, gruende: [], fehlt: fehlendes(teile, lage, {}), anzahl: 0, vonVorn: false };

  let offen = alle.filter((k) => !gesehen.has(k.key));
  const vonVorn = !offen.length;
  if (vonVorn) offen = alle.length > 1 ? alle.filter((k) => k.key !== aktuell) : alle;
  const gut = offen.filter((k) => k.punkte >= offen[0].punkte - SPIELRAUM).slice(0, 8);
  const wahl = gut[Math.min(gut.length - 1, Math.floor(zufall() * gut.length))];
  const outfit = alsOutfit(wahl.teile);
  return { outfit, punkte: wahl.punkte, gruende: gruende(wahl.teile, lage), fehlt: fehlendes(teile, lage, outfit), anzahl: alle.length, vonVorn };
}

/** Alle Teile, die an einen Platz können, die passendsten zuerst. */
export function alternativen(alleTeile, outfit, platz, lage) {
  return alleTeile
    .filter((t) => platzVon(t.kategorie) === platz && t.id !== outfit[platz])
    .map((t) => {
      const neu = { ...outfit, [platz]: t.id };
      if (platz === 'oben') {
        if (t.kategorie === 'kleid') delete neu.unten;
        else if (!neu.unten) {
          // Vom Kleid zum Oberteil: das passendste Unterteil kommt dazu.
          const unten = alternativen(alleTeile, neu, 'unten', lage)[0];
          if (unten) neu.unten = unten.teil.id;
        }
      }
      return { teil: t, outfit: neu, punkte: bewerte(alleTeile, neu, lage).punkte };
    })
    .sort((a, b) => b.punkte - a.punkte);
}
