import { useId, useLayoutEffect, useRef } from 'react';
import { Symbol } from './Symbol.jsx';

export function Dialog({ titel, t, onClose, klickDanebenSchliesst = true, children }) {
  const ref = useRef(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Beim Schließen geht der Fokus zurück auf das auslösende Element.
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (klickDanebenSchliesst && e.target === ref.current) onClose(); }}
    >
      <div className="dialog-inhalt">
        <header>
          <h2 id={id}>{titel}</h2>
          <button type="button" className="rund" onClick={onClose} aria-label={t.schliessen}><Symbol name="zu" /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
