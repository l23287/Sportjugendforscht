// ====================================================================================================
// Dateiname: BlobBackground.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Hintergrund: drei weichgezeichnete, langsam schwebende Farbflecken hinter allen
//            Seiten.
// Erklärung: Reine Dekoration: drei unscharfe Farbflecken, die sich langsam bewegen. Sie liegen
//            hinter dem Inhalt. Vorleseprogramme überspringen sie.
// ====================================================================================================

// [Basis] Baustein für den Hintergrund.
export function BlobBackground() {
  return (
    // [Basis] Feste Ebene hinter dem Inhalt, für Screenreader ausgeblendet.
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* [Basis] Blauer Fleck oben links. */}
      <div className="animate-blob-float absolute -top-16 -left-10 h-72 w-72 rounded-full bg-primary opacity-45 blur-[60px]" />
      {/* [Basis] Hellblauer Fleck rechts, 2 Sekunden versetzt. */}
      <div
        className="animate-blob-float absolute top-1/3 -right-16 h-80 w-80 rounded-full bg-accent opacity-45 blur-[60px]"
        style={{ animationDelay: '2s' }}
      />
      {/* [Basis] Heller Fleck unten, 4 Sekunden versetzt. */}
      <div
        className="animate-blob-float absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-sun opacity-45 blur-[60px]"
        style={{ animationDelay: '4s' }}
      />
    </div>
  );
}
