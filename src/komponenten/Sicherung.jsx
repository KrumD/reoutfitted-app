import { useState } from 'react';
import { MAX_DATEI, SicherungsFehler, liesSicherung, schreibeSicherung } from '../logik/sicherung.js';
import { blobZuDataUrl, dataUrlZuBlob } from '../bild.js';
import { tagHeute } from '../daten.js';
import { Dialog } from './Dialog.jsx';

export function Sicherung({ t, teile, outfits, onErsetzen, onFertig, onClose }) {
  const [fehler, setFehler] = useState('');
  const [sicher, setSicher] = useState(false);
  const d = t.daten;
  const leer = !teile.length && !outfits.length;

  async function exportiere() {
    const mitText = await Promise.all(teile.map(async (teil) => ({ ...teil, foto: teil.foto ? await blobZuDataUrl(teil.foto) : null })));
    const url = URL.createObjectURL(new Blob([schreibeSicherung(mitText, outfits)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `reoutfitted-${tagHeute()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    onFertig(d.exportiert);
  }

  async function importiere(e) {
    const datei = e.target.files?.[0];
    e.target.value = '';
    if (!datei) return;
    setFehler('');
    try {
      if (datei.size > MAX_DATEI) throw new SicherungsFehler('gross');
      const neu = liesSicherung(await datei.text());
      neu.teile = neu.teile.map((teil) => ({ ...teil, foto: teil.foto ? dataUrlZuBlob(teil.foto) : null }));
      await onErsetzen(neu, d.importiert(neu.teile.length, neu.outfits.length));
    } catch (err) {
      const meldung = d.fehler[err.code];
      setFehler(`${typeof meldung === 'function' ? meldung(err.stelle) : meldung ?? t.fehlerSpeichern} ${d.nichtGeaendert}`);
    }
  }

  return (
    <Dialog titel={t.sicherung} t={t} onClose={onClose}>
      <p>{d.ort}</p>
      <div className="stapel">
        <button type="button" className="haupt" onClick={exportiere} disabled={leer}>{d.export}</button>
        <label className="knopf datei">
          <input type="file" accept="application/json,.json" onChange={importiere} data-testid="import" />
          <span>{d.import}</span>
        </label>
        <p className="hinweis">{d.importHinweis}</p>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <p className="hinweis" role="status">{sicher && d.allesFrage(teile.length, outfits.length)}</p>
        <button type="button" className="leise gefahr" disabled={leer}
          onClick={() => (sicher ? onErsetzen({ teile: [], outfits: [] }, d.allesWeg).catch(() => setFehler(t.fehlerSpeichern)) : setSicher(true))}>
          {sicher ? d.allesSicher : d.alles}
        </button>
      </div>
    </Dialog>
  );
}
