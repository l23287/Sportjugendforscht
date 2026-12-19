// ====================================================================================================
// Datei: src/hooks/useEscapeKey.ts
// Zweck: Escape-Taste schließt Dialoge (genutzt von Modal, ConfirmDialog und weiteren Dialogen).
// Chunks in dieser Datei: C20a
// ====================================================================================================

// [C20a] Escape schließt Dialoge – zentral für alle `Modal`- und `ConfirmDialog`-Dialoge der App (beim erneuten Test von
// C20 gefunden: nur Timer und Satz-Ansicht reagierten auf Escape). Gleiches Muster wie in [C13] Die aktuelle
// Schließen-Funktion liegt in einer Ref, damit der Listener nicht bei jedem Rendern neu angemeldet wird.
// Escape im Notiz-Textfeld (C13) stoppt das Ereignis vorher und schließt daher weiterhin nur das Textfeld.
import { useEffect, useRef } from 'react';

// [C20a] Ruft onEscape auf, wenn Escape gedrückt wird – aber nur, solange active wahr ist (Dialog offen).
export function useEscapeKey(active: boolean, onEscape: () => void): void {
  const handlerRef = useRef(onEscape);
  // [C20a] Immer die neueste Schließen-Funktion merken.
  useEffect(() => {
    handlerRef.current = onEscape;
  });
  // [C20a] Tastatur-Abfrage anmelden, solange der Dialog offen ist, und danach wieder abmelden.
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handlerRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);
}
