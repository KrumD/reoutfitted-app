import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { neueId, tagHeute } from './daten.js';
import { beispielschrank } from './beispiel.js';
import { alternativen, bewerte, schluessel, vorschlagen } from './logik/vorschlag.js';
import * as speicher from './speicher.js';
import { TEXTE, merkeSprache, startSprache, teilName } from './texte.js';
import { Dialog } from './komponenten/Dialog.jsx';
import { Sicherung } from './komponenten/Sicherung.jsx';
import { Symbol } from './komponenten/Symbol.jsx';
import { TeilFormular } from './komponenten/TeilFormular.jsx';
import { Teilbild } from './komponenten/Teilbild.jsx';
import { Leer } from './ansichten/Leer.jsx';
import { Outfits } from './ansichten/Outfits.jsx';
import { Schrank } from './ansichten/Schrank.jsx';
import { Vorschlag } from './ansichten/Vorschlag.jsx';

const ANSICHTEN = ['vorschlag', 'schrank', 'outfits'];
const ausAdresse = () => (ANSICHTEN.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'vorschlag');
const NICHTS = { outfit: {}, gruende: [], fehlt: [], anzahl: 0 };

/** Lädt die Daten und schreibt jede Änderung zuerst in die Datenbank, dann in den Zustand. */
function useDaten(beiFehler) {
  const [daten, setDaten] = useState(null);
  const [gesperrt, setGesperrt] = useState(false);
  const stand = useRef({ teile: [], outfits: [] });

  const uebernimm = useCallback((neu) => { stand.current = neu; setDaten(neu); }, []);

  useEffect(() => {
    speicher.ladeAlles().then(uebernimm, () => { setGesperrt(true); uebernimm({ teile: [], outfits: [] }); });
  }, [uebernimm]);

  const aendere = useCallback(async (neu = {}, weg = {}) => {
    try {
      if (!gesperrt) await speicher.aendere(neu, weg);
    } catch {
      beiFehler();
      return false;
    }
    const misch = (laden) => {
      const nachId = new Map(stand.current[laden].map((x) => [x.id, x]));
      for (const id of weg[laden] ?? []) nachId.delete(id);
      for (const x of neu[laden] ?? []) nachId.set(x.id, x);
      return [...nachId.values()].sort((a, b) => (a.erstellt ?? 0) - (b.erstellt ?? 0));
    };
    uebernimm({ teile: misch('teile'), outfits: misch('outfits') });
    return true;
  }, [gesperrt, beiFehler, uebernimm]);

  const ersetze = useCallback(async (alles) => {
    if (!gesperrt) await speicher.ersetzeAlles(alles);
    uebernimm(alles);
  }, [gesperrt, uebernimm]);

  return { daten, stand, gesperrt, aendere, ersetze };
}

export function App() {
  const [sprache, setSprache] = useState(startSprache);
  const t = TEXTE[sprache];
  const [ansicht, setAnsicht] = useState(ausAdresse);
  const [hinweis, setHinweis] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [lage, setLage] = useState({ wetter: 'mild', regen: false, anlass: 'freizeit' });
  const [fest, setFest] = useState({});
  const [ergebnis, setErgebnis] = useState(NICHTS);
  const [meldung, setMeldung] = useState('');
  const gesehen = useRef(new Set());

  const sag = useCallback((text, zurueck) => setHinweis({ text, zurueck, nr: Math.random() }), []);
  const speicherFehler = useCallback(() => sag(TEXTE[sprache].fehlerSpeichern), [sag, sprache]);
  const { daten, stand, gesperrt, aendere, ersetze } = useDaten(speicherFehler);
  const teile = daten?.teile ?? [];
  const outfits = daten?.outfits ?? [];
  const lageHeute = { ...lage, heute: tagHeute() };

  useEffect(() => {
    const wechsel = () => { setAnsicht(ausAdresse()); setDialog(null); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', wechsel);
    return () => window.removeEventListener('hashchange', wechsel);
  }, []);

  useEffect(() => {
    document.documentElement.lang = sprache;
    document.title = `${t.titel[ansicht]} · ReOutfitted`;
  }, [sprache, ansicht, t]);

  // Der Link „#beispiel“ füllt einen leeren Schrank gleich mit den Beispielen.
  const geladen = Boolean(daten);
  useEffect(() => {
    const fuelle = () => {
      if (!geladen || location.hash !== '#beispiel') return;
      history.replaceState(null, '', '#vorschlag');
      if (!stand.current.teile.length) ladeBeispiel();
    };
    fuelle();
    window.addEventListener('hashchange', fuelle);
    return () => window.removeEventListener('hashchange', fuelle);
  }, [geladen]);

  useEffect(() => {
    if (!hinweis) return undefined;
    const uhr = setTimeout(() => setHinweis(null), hinweis.zurueck ? 10000 : 4000);
    return () => clearTimeout(uhr);
  }, [hinweis]);

  // Neu gerechnet wird nur, wenn sich Lage oder Schrank ändern, nicht schon durch „Heute angezogen“.
  const signatur = JSON.stringify([lage, teile.map((x) => [x.id, x.kategorie, x.farben, x.muster, x.stil, x.waerme, x.regenfest, x.anlaesse])]);
  useLayoutEffect(() => {
    gesehen.current = new Set();
    const neu = vorschlagen(teile, lageHeute, { fest, zufall: Math.random });
    gesehen.current.add(schluessel(neu.outfit));
    setErgebnis(neu);
    setMeldung('');
  }, [signatur]);

  function anderes() {
    const aktuell = schluessel(ergebnis.outfit);
    const neu = vorschlagen(teile, lageHeute, { fest, gesehen: gesehen.current, aktuell, zufall: Math.random });
    const gleich = schluessel(neu.outfit) === aktuell;
    if (neu.vonVorn) gesehen.current = new Set([aktuell]);
    gesehen.current.add(schluessel(neu.outfit));
    setErgebnis(neu);
    if (gleich) setMeldung(Object.keys(fest).length ? t.vorschlag.allesFest : t.vorschlag.nurEines);
    else setMeldung(neu.vonVorn ? t.vorschlag.vonVorn : '');
  }

  function halte(platz, id) {
    setFest((f) => {
      const neu = { ...f };
      if (neu[platz] === id) delete neu[platz];
      else neu[platz] = id;
      return neu;
    });
    gesehen.current = new Set([schluessel(ergebnis.outfit)]);
  }

  function setzeOutfit(outfit) {
    setErgebnis((e) => ({ ...e, ...bewerte(teile, outfit, lageHeute) }));
    // Festgehaltenes folgt der Wahl; was nicht mehr im Outfit liegt, ist nicht mehr festgehalten.
    setFest((f) => Object.fromEntries(Object.keys(f).filter((p) => outfit[p]).map((p) => [p, outfit[p]])));
    gesehen.current.add(schluessel(outfit));
    setMeldung('');
    setDialog(null);
  }

  async function angezogen(ids, outfit) {
    const heute = tagHeute();
    const vorherTeile = stand.current.teile.filter((x) => ids.includes(x.id));
    const gleich = (o) => o.teile.length === ids.length && o.teile.every((id) => ids.includes(id));
    const treffer = outfit ? [outfit] : stand.current.outfits.filter(gleich);
    const ok = await aendere({
      teile: vorherTeile.map((x) => ({ ...x, zuletztGetragen: heute })),
      outfits: treffer.map((o) => ({ ...o, zuletztGetragen: heute })),
    });
    if (ok) sag(t.vorschlag.getragen, () => aendere({ teile: vorherTeile, outfits: treffer }));
  }

  async function speichereTeil(teil, istNeu) {
    if (!(await aendere({ teile: [teil] }))) return;
    setDialog(null);
    sag(istNeu ? t.form.angelegt : t.form.geaendert);
  }

  async function loescheTeil(teil) {
    setDialog(null);
    if (await aendere({}, { teile: [teil.id] })) sag(t.form.geloescht(teilName(teil, t)), () => aendere({ teile: [teil] }));
  }

  async function ladeBeispiel() {
    if (await aendere({ teile: beispielschrank() })) sag(t.schrank.beispieleDa);
  }

  async function beispieleWeg() {
    const weg = stand.current.teile.filter((x) => x.beispiel);
    if (await aendere({}, { teile: weg.map((x) => x.id) })) sag(t.schrank.beispieleWeg, () => aendere({ teile: weg }));
  }

  async function loescheOutfit(outfit) {
    if (await aendere({}, { outfits: [outfit.id] })) sag(t.outfits.geloescht(outfit.name || t.outfits.ohneName), () => aendere({ outfits: [outfit] }));
  }

  async function ersetzeMitRueckweg(neu, text) {
    const vorher = stand.current;
    await ersetze(neu);
    setFest({});
    setDialog(null);
    sag(text, () => ersetze(vorher).catch(speicherFehler));
  }

  function willSpeichern() {
    const ids = Object.values(ergebnis.outfit);
    const schon = outfits.find((o) => o.teile.length === ids.length && o.teile.every((id) => ids.includes(id)));
    if (schon) sag(t.vorschlag.schon(schon.name || t.outfits.ohneName));
    else setDialog({ art: 'outfit', ids, name: `${t.anlass[lage.anlass]}, ${t.wetter[lage.wetter].toLowerCase()}` });
  }

  async function speichereOutfit(e) {
    e.preventDefault();
    const name = e.currentTarget.elements.outfitname.value.trim() || t.outfits.ohneName;
    const ok = await aendere({ outfits: [{ id: neueId(), name, teile: dialog.ids, erstellt: Date.now(), zuletztGetragen: null }] });
    if (!ok) return;
    setDialog(null);
    sag(t.vorschlag.gespeichert);
  }

  function wechsleSprache() {
    const neu = sprache === 'de' ? 'en' : 'de';
    merkeSprache(neu);
    setSprache(neu);
    setHinweis(null);
    setMeldung('');
  }

  const neuesTeil = (kategorie) => setDialog({ art: 'teil', kategorie: typeof kategorie === 'string' ? kategorie : undefined });
  const leer = <Leer t={t} onNeu={neuesTeil} onBeispiel={ladeBeispiel} />;

  let inhalt = <p className="nichts">{t.laedt}</p>;
  if (daten) {
    if (ansicht === 'outfits') {
      inhalt = <Outfits t={t} teile={teile} outfits={outfits} onAngezogen={(o) => angezogen(o.teile.filter((id) => teile.some((x) => x.id === id)), o)} onLoeschen={loescheOutfit} />;
    } else if (!teile.length) inhalt = leer;
    else if (ansicht === 'schrank') {
      inhalt = <Schrank t={t} teile={teile} onNeu={neuesTeil} onOeffne={(teil) => setDialog({ art: 'teil', teil })} onBeispieleWeg={beispieleWeg} />;
    } else {
      inhalt = (
        <Vorschlag t={t} teile={teile} lage={lage} setLage={setLage} ergebnis={ergebnis} fest={fest} meldung={meldung}
          onFest={halte} onAustauschen={(platz) => setDialog({ art: 'tausch', platz })} onAnderes={anderes} onSpeichern={willSpeichern}
          onAngezogen={() => angezogen(Object.values(ergebnis.outfit))} onNeu={neuesTeil} />
      );
    }
  }

  const tausch = dialog?.art === 'tausch' ? alternativen(teile, ergebnis.outfit, dialog.platz, lageHeute) : null;

  return (
    <>
      <a className="sprung" href="#inhalt" onClick={(e) => { e.preventDefault(); document.getElementById('inhalt').focus(); }}>{t.zumInhalt}</a>
      <header className="kopf">
        <a className="marke" href="#vorschlag">ReOutfitted</a>
        <nav aria-label={t.nav}>
          {ANSICHTEN.map((a) => <a key={a} href={`#${a}`} aria-current={a === ansicht ? 'page' : undefined}>{t.titel[a]}</a>)}
        </nav>
        <button type="button" className="kopfknopf" onClick={wechsleSprache} aria-label={t.andereSprache.label} lang={sprache === 'de' ? 'en' : 'de'}>{t.andereSprache.kurz}</button>
        <button type="button" className="kopfknopf" onClick={() => setDialog({ art: 'daten' })} disabled={!daten}><Symbol name="daten" /><span>{t.sicherung}</span></button>
      </header>

      <main id="inhalt" tabIndex={-1}>
        {gesperrt && <p className="band warnung" role="alert">{t.keinSpeicher}</p>}
        {inhalt}
      </main>

      <footer className="fuss">
        <a href="https://doudieh.de/">{t.fuss.von}</a>
        <a href="https://github.com/KrumD/reoutfitted-app">{t.fuss.code}</a>
        <a href="https://doudieh.de/impressum.html">{t.fuss.impressum}</a>
        <a href="https://doudieh.de/datenschutz.html">{t.fuss.datenschutz}</a>
      </footer>

      <div className="hinweisleiste" role="status">
        {hinweis && (
          <div key={hinweis.nr}>
            <span>{hinweis.text}</span>
            {hinweis.zurueck && <button type="button" onClick={() => { const z = hinweis.zurueck; setHinweis(null); z(); }}>{t.rueckgaengig}</button>}
          </div>
        )}
      </div>

      {dialog?.art === 'teil' && <TeilFormular t={t} teil={dialog.teil} kategorie={dialog.kategorie} onSpeichern={speichereTeil} onLoeschen={loescheTeil} onClose={() => setDialog(null)} />}
      {dialog?.art === 'daten' && <Sicherung t={t} teile={teile} outfits={outfits} onErsetzen={ersetzeMitRueckweg} onFertig={(text) => { setDialog(null); sag(text); }} onClose={() => setDialog(null)} />}
      {dialog?.art === 'outfit' && (
        <Dialog titel={t.vorschlag.speichernTitel} t={t} onClose={() => setDialog(null)}>
          <form onSubmit={speichereOutfit}>
            <label className="feld"><span>{t.vorschlag.name}</span><input name="outfitname" defaultValue={dialog.name} maxLength={120} autoComplete="off" /></label>
            <footer>
              <button type="button" className="leise" onClick={() => setDialog(null)}>{t.abbrechen}</button>
              <button type="submit" className="haupt">{t.speichern}</button>
            </footer>
          </form>
        </Dialog>
      )}
      {tausch && (
        <Dialog titel={t.vorschlag.waehlen[dialog.platz]} t={t} onClose={() => setDialog(null)}>
          {tausch.length ? (
            <ul className="raster wahlraster">
              {tausch.map(({ teil, outfit }) => (
                <li key={teil.id}>
                  <button type="button" onClick={() => setzeOutfit(outfit)}>
                    <span className="bildfeld"><Teilbild teil={teil} /></span>
                    <b>{teilName(teil, t)}</b>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p>{t.vorschlag.keineWeiteren}</p>}
        </Dialog>
      )}
    </>
  );
}
