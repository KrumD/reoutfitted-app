import { useState } from 'react';
import { ANLAESSE, KATEGORIEN, SAISONS } from '../daten.js';
import { teilName } from '../texte.js';
import { Teilbild } from '../komponenten/Teilbild.jsx';
import { Symbol } from '../komponenten/Symbol.jsx';

const LEER = { suche: '', kategorie: '', anlass: '', saison: '' };

export function Schrank({ t, teile, onNeu, onOeffne, onBeispieleWeg }) {
  const [filter, setFilter] = useState(LEER);
  const s = t.schrank;
  const suche = filter.suche.trim().toLocaleLowerCase(t.sprache);
  const sichtbar = teile.filter((teil) =>
    (!filter.kategorie || teil.kategorie === filter.kategorie)
    && (!filter.anlass || teil.anlaesse.includes(filter.anlass))
    && (!filter.saison || teil.saisons.includes(filter.saison))
    && (!suche || [teilName(teil, t), t.kategorie[teil.kategorie], teil.material, teil.notiz, ...teil.farben.map((f) => t.farbe[f])].join(' ').toLocaleLowerCase(t.sprache).includes(suche)));
  const beispiele = teile.filter((x) => x.beispiel).length;

  const auswahl = (feld, liste, namen) => (
    <label className="feld">
      <span>{s[feld]}</span>
      <select value={filter[feld]} onChange={(e) => setFilter({ ...filter, [feld]: e.target.value })}>
        <option value="">{s.alle}</option>
        {liste.map((k) => <option key={k} value={k}>{namen[k]}</option>)}
      </select>
    </label>
  );

  return (
    <div className="schrank">
      <div className="kopfzeile">
        <div>
          <h1>{t.titel.schrank}</h1>
          <p role="status">{s.anzahl(sichtbar.length, teile.length)}</p>
        </div>
        <button type="button" className="haupt" onClick={() => onNeu()}><Symbol name="plus" /><span>{s.neu}</span></button>
      </div>

      <div className="filter">
        <label className="feld suche">
          <span>{s.suche}</span>
          <input type="search" value={filter.suche} onChange={(e) => setFilter({ ...filter, suche: e.target.value })} />
        </label>
        {auswahl('kategorie', KATEGORIEN, t.kategorie)}
        {auswahl('anlass', ANLAESSE, t.anlass)}
        {auswahl('saison', SAISONS, t.saison)}
      </div>

      {beispiele > 0 && (
        <div className="band">
          <span>{s.beispielHinweis(beispiele)}</span>
          <button type="button" className="knopf" onClick={onBeispieleWeg}>{s.beispielWeg}</button>
        </div>
      )}

      {sichtbar.length ? (
        <ul className="raster">
          {sichtbar.map((teil) => (
            <li key={teil.id}>
              <button type="button" onClick={() => onOeffne(teil)}>
                <span className="nur-vorlesen">{s.bearbeiten(teilName(teil, t))}</span>
                <span className="bildfeld" aria-hidden="true">
                  <Teilbild teil={teil} />
                  {teil.beispiel && <em>{s.beispiel}</em>}
                </span>
                <b aria-hidden="true">{teilName(teil, t)}</b>
                <small>{t.kategorie[teil.kategorie]}{teil.beispiel && <span className="nur-vorlesen">, {s.beispiel}</span>}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="nichts">
          <p>{s.nichts}</p>
          <button type="button" className="knopf" onClick={() => setFilter(LEER)}>{s.zuruecksetzen}</button>
        </div>
      )}
    </div>
  );
}
