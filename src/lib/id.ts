// ====================================================================================================
// Dateiname: id.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Erzeugt eindeutige IDs für neue Einträge (Pläne, Übungen, Notizen …).
// Erklärung: Jeder Plan und jede Übung braucht eine eindeutige Nummer, denn zwei Pläne dürfen
//            gleich heißen. Diese Funktion erzeugt so eine zufällige Kennung. Ältere Browser
//            bekommen einen Ersatz aus Uhrzeit und Zufallszahl.
// ====================================================================================================

// [Basis] Liefert eine neue, eindeutige ID als Text.
export function generateId(): string {
  // [Basis] Bevorzugt: die eingebaute, zufällige UUID des Browsers.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // [Basis] Ersatz für ältere Browser: Zeitstempel plus Zufallszahl.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
