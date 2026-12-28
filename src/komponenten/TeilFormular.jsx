import { useState } from 'react';
import { ANLAESSE, FARBEN, KATEGORIEN, MUSTER, SAISONS, SCHNITTE, STILE, WAERME, leeresTeil, neueId } from '../daten.js';
import { verkleinere } from '../bild.js';
import { teilName } from '../texte.js';
import { Dialog } from './Dialog.jsx';
import { Teilbild } from './Teilbild.jsx';

function Auswahl({ label, wert, liste, namen, leer, onChange }) {
  return (
    <label className="feld">
      <span>{label}</span>
      <select value={wert} onChange={(e) => onChange(e.target.value)}>
        <option value="">{leer}</option>
        {liste.map((k) => <option key={k} value={k}>{namen[k]}</option>)}
      </select>
    </label>
  );
}

function Mehrfach({ titel, liste, namen, werte, onChange }) {
  return (
    <fieldset>
      <legend>{titel}</legend>
      <div className="chips">
        {liste.map((k) => (
          <label key={k} className="chip">
            <input type="checkbox" checked={werte.includes(k)} onChange={() => onChange(werte.includes(k) ? werte.filter((w) => w !== k) : [...werte, k])} />
            <span>{namen[k]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function TeilFormular({ t, teil, kategorie, onSpeichern, onLoeschen, onClose }) {
  const [entwurf, setEntwurf] = useState(() => (teil ? { ...teil, name: teilName(teil, t) } : { ...leeresTeil(), kategorie: kategorie ?? 'oberteil' }));
  const [laedt, setLaedt] = useState(false);
  const [fotoFehler, setFotoFehler] = useState(false);
  const [nameFehlt, setNameFehlt] = useState(false);
  const setze = (feld, wert) => setEntwurf((e) => ({ ...e, [feld]: wert }));

  async function nimmFoto(e) {
    const datei = e.target.files?.[0];
    e.target.value = '';
    if (!datei) return;
    setLaedt(true);
    setFotoFehler(false);
    try {
      setze('foto', await verkleinere(datei));
    } catch {
      setFotoFehler(true);
    }
    setLaedt(false);
  }

  function absenden(e) {
    e.preventDefault();
    const name = entwurf.name.trim();
    if (!name) {
      setNameFehlt(true);
      e.currentTarget.elements.teilname.focus();
      return;
    }
    const fertig = { ...entwurf, name, id: entwurf.id ?? neueId(), erstellt: entwurf.erstellt ?? Date.now() };
    // Ein umbenanntes Beispiel behält seinen eigenen Namen in beiden Sprachen.
    if (teil?.beispielName) {
      if (name === teilName(teil, t)) fertig.name = teil.name;
      else delete fertig.beispielName;
    }
    // Ein Wechsel der Kategorie verwirft die alte Zeichnung.
    if (teil && teil.kategorie !== fertig.kategorie) delete fertig.form;
    onSpeichern(fertig, !teil);
  }

  const zahl = (wert) => (wert === '' ? null : Number(wert));
  const f = t.form;

  return (
    <Dialog titel={teil ? f.bearbeiten : f.neu} t={t} onClose={onClose} klickDanebenSchliesst={false}>
      <form onSubmit={absenden} noValidate>
        <div className="fotofeld">
          <div className="vorschau"><Teilbild teil={entwurf} /></div>
          <div className="fotoknoepfe">
            <label className="knopf datei">
              <input type="file" accept="image/*" capture="environment" onChange={nimmFoto} />
              <span>{f.aufnehmen}</span>
            </label>
            <label className="knopf datei">
              <input type="file" accept="image/*" onChange={nimmFoto} data-testid="bildwahl" />
              <span>{f.auswaehlen}</span>
            </label>
            {entwurf.foto && <button type="button" className="leise" onClick={() => setze('foto', null)}>{f.fotoWeg}</button>}
          </div>
          <p className="hinweis" role="status">{laedt ? f.fotoLaedt : fotoFehler ? f.fotoFehler : entwurf.foto ? '' : f.zeichnung}</p>
        </div>

        <label className="feld">
          <span>{f.name}</span>
          <input id="teilname" name="teilname" value={entwurf.name} maxLength={120} autoComplete="off" required aria-invalid={nameFehlt || undefined} aria-describedby={nameFehlt ? 'namefehler' : undefined} onChange={(e) => { setze('name', e.target.value); setNameFehlt(false); }} />
          {nameFehlt && <strong id="namefehler" className="fehler" role="alert">{f.nameFehlt}</strong>}
        </label>
        <label className="feld">
          <span>{f.kategorie}</span>
          <select name="kategorie" value={entwurf.kategorie} onChange={(e) => setze('kategorie', e.target.value)}>
            {KATEGORIEN.map((k) => <option key={k} value={k}>{t.kategorie[k]}</option>)}
          </select>
        </label>

        <fieldset>
          <legend>{f.farben} <small>({t.freiwillig})</small></legend>
          <div className="farben">
            {Object.keys(FARBEN).map((k) => {
              const nr = entwurf.farben.indexOf(k);
              return (
                <button key={k} type="button" className="farbe" aria-pressed={nr >= 0} title={t.farbe[k]} aria-label={t.farbe[k]} onClick={() => setze('farben', nr >= 0 ? entwurf.farben.filter((x) => x !== k) : [...entwurf.farben, k])}>
                  <i style={{ background: FARBEN[k].hex }} />
                </button>
              );
            })}
          </div>
          <p className="hinweis">{entwurf.farben.length ? entwurf.farben.map((k) => t.farbe[k]).join(', ') + '. ' : ''}{f.hauptfarbe}</p>
        </fieldset>

        <details>
          <summary>{f.fuerVorschlag} <small>({t.freiwillig})</small></summary>
          <div className="spalten">
            <Auswahl label={f.waerme} wert={entwurf.waerme} liste={WAERME} namen={t.waerme} leer={t.keineAngabe} onChange={(v) => setze('waerme', v)} />
            <Auswahl label={f.stil} wert={entwurf.stil} liste={STILE} namen={t.stil} leer={t.keineAngabe} onChange={(v) => setze('stil', v)} />
            <Auswahl label={f.muster} wert={entwurf.muster} liste={MUSTER} namen={t.muster} leer={t.keineAngabe} onChange={(v) => setze('muster', v)} />
            <label className="haken">
              <input type="checkbox" checked={entwurf.regenfest} onChange={(e) => setze('regenfest', e.target.checked)} />
              <span>{f.regenfest}</span>
            </label>
          </div>
          <Mehrfach titel={f.anlaesse} liste={ANLAESSE} namen={t.anlass} werte={entwurf.anlaesse} onChange={(v) => setze('anlaesse', v)} />
          <Mehrfach titel={f.saisons} liste={SAISONS} namen={t.saison} werte={entwurf.saisons} onChange={(v) => setze('saisons', v)} />
        </details>

        <details>
          <summary>{f.weitere} <small>({t.freiwillig})</small></summary>
          <div className="spalten">
            <label className="feld"><span>{f.material}</span><input value={entwurf.material} maxLength={120} onChange={(e) => setze('material', e.target.value)} /></label>
            <Auswahl label={f.schnitt} wert={entwurf.schnitt} liste={SCHNITTE} namen={t.schnitt} leer={t.keineAngabe} onChange={(v) => setze('schnitt', v)} />
            <label className="feld"><span>{f.groesse}</span><input value={entwurf.groesse} maxLength={40} onChange={(e) => setze('groesse', e.target.value)} /></label>
            <label className="feld"><span>{f.preis}</span><input type="number" inputMode="decimal" min="0" step="0.01" value={entwurf.preis ?? ''} onChange={(e) => setze('preis', zahl(e.target.value))} /></label>
            <label className="feld"><span>{f.kaufjahr}</span><input type="number" inputMode="numeric" min="1900" max="2100" value={entwurf.kaufjahr ?? ''} onChange={(e) => setze('kaufjahr', zahl(e.target.value))} /></label>
          </div>
          <label className="feld"><span>{f.notiz}</span><textarea rows="3" value={entwurf.notiz} maxLength={2000} onChange={(e) => setze('notiz', e.target.value)} /></label>
        </details>

        <footer>
          {teil && <button type="button" className="leise gefahr" onClick={() => onLoeschen(teil)}>{t.loeschen}</button>}
          <button type="button" className="leise" onClick={onClose}>{t.abbrechen}</button>
          <button type="submit" className="haupt" disabled={laedt}>{t.speichern}</button>
        </footer>
      </form>
    </Dialog>
  );
}
