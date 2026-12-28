import { beispielschrank } from '../beispiel.js';
import { Teilbild } from '../komponenten/Teilbild.jsx';

const SCHAU = beispielschrank().filter((t) => ['hoodie', 'jeans', 'sneaker'].includes(t.beispielName));

export function Leer({ t, onNeu, onBeispiel }) {
  return (
    <section className="leer">
      <div className="bett schau" aria-hidden="true">
        {SCHAU.map((teil) => <div key={teil.beispielName} className="liegt"><Teilbild teil={teil} /></div>)}
      </div>
      <div>
        <h1>{t.leer.titel}</h1>
        <p>{t.leer.text}</p>
        <div className="knopfreihe">
          <button type="button" className="haupt" onClick={onNeu}>{t.leer.erstes}</button>
          <button type="button" className="knopf" onClick={onBeispiel}>{t.leer.beispiel}</button>
        </div>
      </div>
    </section>
  );
}
