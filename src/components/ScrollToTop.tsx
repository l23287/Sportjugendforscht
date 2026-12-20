// ====================================================================================================
// Dateiname: ScrollToTop.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Springt bei jedem Seitenwechsel nach oben.
// Erklärung: Beim Wechsel der Seite würde man sonst mitten auf der neuen Seite landen, wenn man
//            vorher nach unten gescrollt hat. Dieser Baustein beobachtet die Adresse und springt
//            bei jeder Änderung nach oben. Er zeigt selbst nichts an.
// ====================================================================================================

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// [Basis] Baustein ohne eigene Anzeige.
export function ScrollToTop() {
  const { pathname } = useLocation();

  // [Basis] Bei jeder neuen Adresse ganz nach oben scrollen (sonst bliebe die alte Scrollposition).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // [Basis] Zeichnet selbst nichts.
  return null;
}
