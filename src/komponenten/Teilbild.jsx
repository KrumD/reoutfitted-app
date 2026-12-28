import { useEffect, useId, useState } from 'react';
import { FARBEN } from '../daten.js';

// Umrisse in Kästen von 100 x 108. Oberteile, Hosen und Schuhe stammen aus der Vorschau auf der Portfolio-Seite.
const FORM = {
  shirt: 'M33 12Q50 24 67 12L93 26L84 47L73 42V98Q50 103 27 98V42L16 47L7 26Z',
  lang: 'M34 12Q50 22 66 12L84 20Q91 52 96 92L83 96L74 54V98Q50 103 26 98V54L17 96L4 92Q9 52 16 20Z',
  hose: 'M29 5H71L79 104H56L50 38L44 104H21Z',
  shorts: 'M27 14H73L80 68H55L50 44L45 68H20Z',
  sneaker: 'M10 62Q22 60 31 42L45 47Q58 62 82 66Q91 69 91 80H10Z',
  stiefel: 'M24 12H50V52Q62 62 80 67Q88 70 88 82H22Z',
  leder: 'M10 60Q24 58 30 44L46 48Q62 60 86 64Q92 68 92 78H36V74H28V80H10Z',
  jacke: 'M37 7H63L84 18Q92 52 97 91L83 95L75 52V96Q50 100 25 96V52L17 95L3 91Q8 52 16 18Z',
  mantel: 'M37 4L50 14L63 4L83 13Q90 50 94 89L81 92L72 44L79 104H21L28 44L19 92L6 89Q10 50 17 13Z',
  rock: 'M32 16H68L86 88Q50 99 14 88Z',
  kleid: 'M34 4H41Q50 20 59 4H66L71 30L64 46L84 99Q50 110 16 99L36 46L29 30Z',
  tasche: 'M20 42H80L87 100H13Z',
};

const linie = { fill: 'none', stroke: '#0004', strokeWidth: 1.8 };
const DETAIL = {
  shirt: <path d="M33 12Q50 30 67 12" {...linie} strokeWidth={2.4} />,
  hemd: (
    <>
      <path d="M50 22V99M34 12L42 28L50 21L58 28L66 12" {...linie} strokeWidth={2} />
      <g fill="#fff9">{[40, 56, 72, 88].map((y) => <circle key={y} cx="53.5" cy={y} r="1.6" />)}</g>
    </>
  ),
  pulli: <path d="M27 90Q50 95 73 90M34 13Q50 27 66 13" {...linie} strokeWidth={3} />,
  hoodie: (
    <>
      <path d="M31 14Q50 44 69 14Q60 2 50 2Q40 2 31 14Z" fill="#0003" />
      <path d="M36 70H64L69 88H31Z" fill="#0002" />
      <path d="M45 30V50M55 30V47" stroke="#fff9" strokeWidth="1.8" />
    </>
  ),
  hose: <path d="M29 11H71M50 11V38M31 22Q37 24 39 13M69 22Q63 24 61 13" {...linie} />,
  jeans: (
    <>
      <path d="M29 11H71M50 11V38M31 22Q37 24 39 13M69 22Q63 24 61 13" {...linie} />
      <path d="M32 96H44M56 96H68" stroke="#fff6" strokeWidth="1.4" strokeDasharray="2 2" />
    </>
  ),
  shorts: <path d="M27 20H73M50 20V44" {...linie} />,
  sneaker: (
    <>
      <path d="M10 74H91V81Q50 86 10 81Z" fill="#fff" stroke="#0002" />
      <path d="M36 50L46 56M41 47L51 53" stroke="#0005" strokeWidth="2.4" />
    </>
  ),
  stiefel: (
    <>
      <path d="M22 77H88V86H22Z" fill="#0006" />
      <path d="M36 24H48M36 34H48M37 44H50" stroke="#fff6" strokeWidth="2.2" />
    </>
  ),
  leder: <path d="M10 77H28V72H36V76H92V80H36V84H10Z" fill="#0006" />,
  jacke: (
    <>
      <path d="M50 17V98M37 7Q50 27 63 7M31 68L40 62M69 68L60 62M25 88H75" {...linie} />
      <path d="M50 24V32" stroke="#fffa" strokeWidth="2.4" />
    </>
  ),
  mantel: (
    <>
      <path d="M37 4L44 38L50 14L56 38L63 4M50 38V104M31 66H42M58 66H69" {...linie} />
      <g fill="#0006">{[48, 62, 76].map((y) => <circle key={y} cx="54.5" cy={y} r="2" />)}</g>
    </>
  ),
  rock: <path d="M32 23H68M42 24L34 91M50 24V93M58 24L66 91" {...linie} />,
  kleid: <path d="M36 46Q50 51 64 46M45 50L36 101M55 50L64 101" {...linie} />,
  tasche: (
    <>
      <path d="M34 50V30Q34 14 50 14Q66 14 66 30V50" fill="none" stroke="#0007" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M19 52H81" {...linie} />
    </>
  ),
};

/** Welche Zeichnung ein Teil ohne Foto bekommt: [Umriss, Verzierung] */
function zeichnungFuer({ form, kategorie, waerme, stil }) {
  if (form) {
    const umriss = { hemd: 'lang', pulli: 'lang', hoodie: 'lang', jeans: 'hose' }[form] ?? form;
    return [umriss, form];
  }
  switch (kategorie) {
    case 'oberteil': return waerme === 'warm' ? ['lang', 'pulli'] : waerme === 'mittel' ? ['lang', 'hemd'] : ['shirt', 'shirt'];
    case 'schuhe': {
      const art = waerme === 'warm' ? 'stiefel' : stil === 'business' || stil === 'elegant' ? 'leder' : 'sneaker';
      return [art, art];
    }
    case 'accessoire': return ['tasche', 'tasche'];
    default: return [kategorie, kategorie];
  }
}

function Muster({ id, art }) {
  const gemeinsam = { id, patternUnits: 'userSpaceOnUse' };
  if (art === 'gestreift') return <pattern {...gemeinsam} width="10" height="10"><path d="M0 2H10" stroke="#fff8" strokeWidth="3" /></pattern>;
  if (art === 'kariert') return <pattern {...gemeinsam} width="14" height="14"><path d="M0 4H14M4 0V14" stroke="#fff6" strokeWidth="3" /><path d="M0 11H14M11 0V14" stroke="#0003" strokeWidth="1.500" /></pattern>;
  if (art === 'gepunktet') return <pattern {...gemeinsam} width="11" height="11"><circle cx="3" cy="3" r="2" fill="#fff9" /><circle cx="8.500" cy="8.500" r="2" fill="#fff9" /></pattern>;
  return <pattern {...gemeinsam} width="18" height="18"><path d="M3 5Q7 1 9 6T15 8M4 14l3 -3l3 3" fill="none" stroke="#fff9" strokeWidth="1.800" /><circle cx="14" cy="15" r="1.800" fill="#0004" /></pattern>;
}

function Zeichnung({ teil }) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const [umriss, detail] = zeichnungFuer(teil);
  const farbe = FARBEN[teil.farben?.[0]] ?? { hex: '#cbc6dc', dunkel: '#aea8c4' };
  // Die zweite Farbe färbt das Muster nicht ein, sie erscheint als schmaler Saum.
  const muster = teil.muster && teil.muster !== 'uni' ? teil.muster : null;
  const stueck = (
    <>
      <path className="kontur" d={FORM[umriss]} fill={`url(#${id}f)`} />
      {muster && <path d={FORM[umriss]} fill={`url(#${id}m)`} />}
      {DETAIL[detail]}
    </>
  );
  const paar = teil.kategorie === 'schuhe';
  return (
    <svg className="zeichnung" viewBox="0 0 100 108" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2=".5">
          <stop offset=".35" stopColor={farbe.hex} />
          <stop offset="1" stopColor={farbe.dunkel} />
        </linearGradient>
        {muster && <Muster id={`${id}m`} art={muster} />}
      </defs>
      {paar ? (
        <>
          <g transform="translate(13 -2) scale(.9)">{stueck}</g>
          <g transform="translate(-3 28) scale(.9)">{stueck}</g>
        </>
      ) : <g transform={umriss === 'shorts' ? 'translate(0 13)' : undefined}>{stueck}</g>}
    </svg>
  );
}

function Foto({ blob }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const neu = URL.createObjectURL(blob);
    setUrl(neu);
    return () => URL.revokeObjectURL(neu);
  }, [blob]);
  return url ? <img className="foto" src={url} alt="" /> : <span className="foto" />;
}

export const Teilbild = ({ teil }) => (teil.foto ? <Foto blob={teil.foto} /> : <Zeichnung teil={teil} />);
