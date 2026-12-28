import { teilName } from '../texte.js';
import { Teilbild } from '../komponenten/Teilbild.jsx';

export function Outfits({ t, teile, outfits, onAngezogen, onLoeschen }) {
  const o = t.outfits;
  const datum = (tag) => new Date(`${tag}T12:00:00`).toLocaleDateString(t.sprache === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  if (!outfits.length) {
    return (
      <div className="nichts gross">
        <h1>{o.leer}</h1>
        <p>{o.leerText}</p>
        <a className="knopf" href="#vorschlag">{o.zumVorschlag}</a>
      </div>
    );
  }

  return (
    <div className="outfits">
      <h1>{t.titel.outfits}</h1>
      <ul>
        {[...outfits].reverse().map((outfit) => {
          const da = outfit.teile.map((id) => teile.find((x) => x.id === id)).filter(Boolean);
          const weg = outfit.teile.length - da.length;
          return (
            <li key={outfit.id}>
              <div className="bett klein">
                {da.map((teil) => <div key={teil.id} className="liegt" title={teilName(teil, t)}><Teilbild teil={teil} /></div>)}
              </div>
              <h2>{outfit.name || o.ohneName}</h2>
              <p>{da.map((teil) => teilName(teil, t)).join(', ')}</p>
              <p className="hinweis">{outfit.zuletztGetragen ? o.zuletzt(datum(outfit.zuletztGetragen)) : o.nie}</p>
              {weg > 0 && <p className="fehler">{o.fehlt(weg)}</p>}
              <div className="knopfreihe">
                <button type="button" className="knopf" onClick={() => onAngezogen(outfit)} disabled={!da.length}>{t.vorschlag.angezogen}</button>
                <button type="button" className="leise gefahr" onClick={() => onLoeschen(outfit)} aria-label={`${t.loeschen}: ${outfit.name || o.ohneName}`}>{t.loeschen}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
