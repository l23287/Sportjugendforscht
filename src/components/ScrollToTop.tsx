// ====================================================================================================
// Datei: src/components/ScrollToTop.tsx
// Zweck: Springt bei jedem Seitenwechsel nach oben.
// Chunks in dieser Datei: Basis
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
