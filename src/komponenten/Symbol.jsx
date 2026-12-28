const PFAD = {
  schloss: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  offen: 'M7 11V8a5 5 0 0 1 9.600 -2M6 11h12v9H6z',
  tausch: 'M4 8h14l-3.500 -3.500M20 16H6l3.500 3.500',
  plus: 'M12 5v14M5 12h14',
  zu: 'M6 6l12 12M18 6L6 18',
  daten: 'M12 4v11M7.500 10.500L12 15l4.500 -4.500M5 20h14',
  merken: 'M6 4h12v16l-6 -4.500L6 20z',
  haken: 'M5 13l4.500 4.500L19 7',
};

export const Symbol = ({ name }) => (
  <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PFAD[name]} />
  </svg>
);
