import { ANLAESSE, PLAETZE, WETTER } from '../daten.js';
import { teilName } from '../texte.js';
import { Teilbild } from '../komponenten/Teilbild.jsx';
import { Symbol } from '../komponenten/Symbol.jsx';

function Wahl({ label, werte, namen, wert, onChange, name }) {
  return (
    <fieldset className="wahl">
      <legend className="nur-vorlesen">{label}</legend>
      {werte.map((k) => (
        <label key={k}>
          <input type="radio" name={name} value={k} checked={wert === k} onChange={() => onChange(k)} />
          <span>{namen[k]}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Vorschlag({ t, teile, lage, setLage, ergebnis, fest, meldung, onFest, onAustauschen, onAnderes, onSpeichern, onAngezogen, onNeu }) {
  const v = t.vorschlag;
  const stueck = (platz) => teile.find((x) => x.id === ergebnis.outfit[platz]);
  const plaetze = Object.keys(PLAETZE).filter((p) => stueck(p) || ergebnis.fehlt.includes(p));
  const mitJacke = plaetze.includes('jacke');
  const hatOutfit = Object.keys(ergebnis.outfit).length > 0;
  const gruende = ergebnis.gruende.map((g) => t.grund[g.key](g, t.farbe, t)).filter(Boolean);

  return (
    <div className="vorschlag">
      <section className="lage">
        <h1>{v.frage}</h1>
        <div className="wetterzeile">
          <Wahl name="wetter" label={v.wetter} werte={WETTER} namen={t.wetter} wert={lage.wetter} onChange={(wetter) => setLage({ ...lage, wetter })} />
          <label className="schalter">
            <input type="checkbox" role="switch" checked={lage.regen} onChange={(e) => setLage({ ...lage, regen: e.target.checked })} />
            <span>{v.regen}</span>
          </label>
        </div>
        <Wahl name="anlass" label={v.anlass} werte={ANLAESSE} namen={t.anlass} wert={lage.anlass} onChange={(anlass) => setLage({ ...lage, anlass })} />
      </section>

      <section className="ergebnis" aria-label={v.outfit}>
        <div className={`bett outfit${mitJacke ? ' mit-jacke' : ''}`}>
          {plaetze.map((platz) => {
            const teil = stueck(platz);
            if (!teil) {
              return (
                <div key={platz} className={`platz ${platz} fehlt`}>
                  <p>{v.fehlt[platz]}</p>
                  <button type="button" className="knopf" onClick={() => onNeu(PLAETZE[platz][0])}>{v.anlegen}</button>
                </div>
              );
            }
            const name = teilName(teil, t);
            const gehalten = fest[platz] === teil.id;
            return (
              <figure key={platz} className={`platz ${platz}`}>
                <div className="liegt" key={teil.id}><Teilbild teil={teil} /></div>
                <figcaption>
                  <span>{name}</span>
                  <span className="werkzeug">
                    <button type="button" className="rund" aria-pressed={gehalten} aria-label={v.festhalten(name)} title={v.festhalten(name)} onClick={() => onFest(platz, teil.id)}><Symbol name={gehalten ? 'schloss' : 'offen'} /></button>
                    <button type="button" className="rund" aria-label={v.austauschen(name)} title={v.austauschen(name)} onClick={() => onAustauschen(platz)}><Symbol name="tausch" /></button>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
        {gruende.length > 0 && (
          <div className="gruende">
            <h2>{v.gruende}</h2>
            <ul>{gruende.map((g) => <li key={g}><Symbol name="haken" />{g}</li>)}</ul>
          </div>
        )}
      </section>

      <div className="aktionen">
        <p className="hinweis" role="status">{meldung}</p>
        <div className="aktionsreihe">
          <button type="button" className="haupt" onClick={onAnderes} disabled={!hatOutfit}>{v.anderes}</button>
          <button type="button" className="knopf" onClick={onAngezogen} disabled={!hatOutfit}>{v.angezogen}</button>
          <button type="button" className="knopf" onClick={onSpeichern} disabled={!hatOutfit}><Symbol name="merken" /><span>{t.speichern}</span></button>
        </div>
      </div>
    </div>
  );
}
