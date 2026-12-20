// ====================================================================================================
// Dateiname: Disclaimer.tsx (Ordner: src/components)
// Chunks:    Basis · Nachtrag
// Aufgabe:   Fester Hinweis-Streifen unten auf jeder Seite (Testphase, KI, kein Datenschutz).
// Erklärung: Ein kleiner Streifen mit einem festen Hinweistext, der immer am unteren Rand steht. Er
//            liegt in App.tsx außerhalb der Passwort-Sperre und ist deshalb schon vor der Anmeldung
//            zu sehen.
// ====================================================================================================

// [Basis] Baustein für den Hinweis-Streifen.
export function Disclaimer() {
  return (
    // [Basis · Nachtrag] Unsichtbare Leiste über die ganze Breite (lässt Klicks durch); nur der Text
    // selbst ist anklickbar.
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-2 pb-1">
      <p className="pointer-events-auto rounded-full border border-border bg-surface/90 px-3 py-0.5 text-center text-[10px] font-medium leading-tight text-muted-2 backdrop-blur">
        Projekt in der Testphase - mit KI generiert - kein Datenschutz - Website ausschliesslich für private Zwecke
      </p>
    </div>
  );
}
