// ====================================================================================================
// Dateiname: chartPalette.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Styling: Farben für Diagramme (Donut-Diagramm in den Statistiken).
// Erklärung: Eine kurze Liste von Farben für das Ringdiagramm. Sie sind so gewählt, dass man sie
//            auf dunklem Grund gut unterscheiden kann, auch bei einer Farbsehschwäche. Grau steht
//            für alles Übrige.
// ====================================================================================================

// Validierte kategoriale Palette (dunkler Modus) aus der dataviz-Skill-Referenzpalette,
// gegen die App-Oberfläche (#16223c) geprüft: Lightness-Band, Chroma-Floor, CVD-Trennung
// (worst adjacent ΔE 8.4), Normalsicht-Floor (19.3) und Kontrast (>=3:1) bestehen alle.
// [Basis] Fünf gut unterscheidbare Farben für die einzelnen Übungen.
export const CATEGORICAL_PALETTE_DARK = [
  '#3987e5', // blue
  '#d95926', // orange
  '#199e70', // aqua
  '#c98500', // yellow
  '#d55181', // magenta
] as const;

// [Basis] Grau für den Sammelposten „Sonstige“.
export const CHART_OTHER_COLOR = '#64748b';
