// Kleiner eigener Zugriff auf IndexedDB. Fotos liegen als Blob direkt am Teil.
const NAME = 'reoutfitted';
const LAEDEN = ['teile', 'outfits'];
let dbVersprechen = null;

function oeffne() {
  dbVersprechen ??= new Promise((ok, fehler) => {
    const anfrage = indexedDB.open(NAME, 1);
    anfrage.onupgradeneeded = () => LAEDEN.forEach((l) => anfrage.result.createObjectStore(l, { keyPath: 'id' }));
    anfrage.onsuccess = () => {
      // Damit ein neuer Stand in einem anderen Tab nicht blockiert wird.
      anfrage.result.onversionchange = () => { anfrage.result.close(); dbVersprechen = null; };
      ok(anfrage.result);
    };
    anfrage.onerror = () => { dbVersprechen = null; fehler(anfrage.error); };
  });
  return dbVersprechen;
}

async function transaktion(laeden, modus, arbeit) {
  const db = await oeffne();
  return new Promise((ok, fehler) => {
    const t = db.transaction(laeden, modus);
    const ergebnis = arbeit(t);
    t.oncomplete = () => ok(ergebnis);
    t.onerror = t.onabort = () => fehler(t.error);
  });
}

export async function ladeAlles() {
  const anfragen = await transaktion(LAEDEN, 'readonly', (t) => LAEDEN.map((l) => t.objectStore(l).getAll()));
  const [teile, outfits] = anfragen.map((a) => a.result.sort((x, y) => (x.erstellt ?? 0) - (y.erstellt ?? 0)));
  return { teile, outfits };
}

/** Schreibt und löscht in einem Zug: { teile: [...], outfits: [...] }, weg: { teile: [ids], outfits: [ids] } */
export const aendere = (neu = {}, weg = {}) =>
  transaktion(LAEDEN, 'readwrite', (t) => {
    for (const l of LAEDEN) {
      for (const id of weg[l] ?? []) t.objectStore(l).delete(id);
      for (const eintrag of neu[l] ?? []) t.objectStore(l).put(eintrag);
    }
  });

export const ersetzeAlles = (daten) =>
  transaktion(LAEDEN, 'readwrite', (t) => {
    for (const l of LAEDEN) {
      t.objectStore(l).clear();
      for (const eintrag of daten[l]) t.objectStore(l).put(eintrag);
    }
  });
