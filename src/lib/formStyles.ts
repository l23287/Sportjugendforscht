// ====================================================================================================
// Dateiname: formStyles.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Styling: gemeinsame Tailwind-Klassen für Formularfelder, damit alle Formulare gleich
//            aussehen.
// Erklärung: Alle Eingabefelder sollen gleich aussehen. Deshalb steht ihr Aussehen einmal hier und
//            wird von den Formularen übernommen. Es sind nur Texte mit Tailwind-Klassen, also
//            kurzen Namen für Farben, Abstände und Formen.
// ====================================================================================================

// [Basis] Einzeiliges Textfeld.
export const inputClass =
  'h-14 w-full rounded-2xl border border-border bg-bg-soft px-4 text-ink placeholder:text-muted-2 outline-none transition focus:border-primary';

// [Basis] Mehrzeiliges Textfeld (Beschreibung, Notizen).
export const textareaClass =
  'w-full rounded-2xl border border-border bg-bg-soft px-4 py-3 text-ink placeholder:text-muted-2 outline-none transition focus:border-primary resize-none';

// [Basis] Auswahlliste (select).
export const selectClass =
  'h-14 w-full rounded-2xl border border-border bg-bg-soft px-4 text-ink outline-none transition focus:border-primary';

// [Basis] Beschriftung über einem Feld.
export const labelClass = 'mb-2 block text-sm font-medium text-muted';
