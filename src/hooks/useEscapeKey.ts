// C20a: Escape schließt Dialoge – zentral für alle `Modal`- und `ConfirmDialog`-Dialoge der App (beim erneuten Test von
// C20 gefunden: nur Timer und Satz-Ansicht reagierten auf Escape). Gleiches Muster wie in C13: Die aktuelle
// Schließen-Funktion liegt in einer Ref, damit der Listener nicht bei jedem Rendern neu angemeldet wird.
// Escape im Notiz-Textfeld (C13) stoppt das Ereignis vorher und schließt daher weiterhin nur das Textfeld.
import { useEffect, useRef } from 'react';

export function useEscapeKey(active: boolean, onEscape: () => void): void {
  const handlerRef = useRef(onEscape);
  useEffect(() => {
    handlerRef.current = onEscape;
  });
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handlerRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);
}
