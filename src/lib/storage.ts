// ====================================================================================================
// Dateiname: storage.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Speichern und Laden im Browser (localStorage); alle Schlüssel beginnen mit
//            „trainerpro:“.
// Erklärung: Der Browser hat einen kleinen eigenen Speicher, den localStorage. Er kann nur Text
//            speichern. saveJSON macht aus Daten einen Text und legt ihn ab, loadJSON holt den Text
//            und macht wieder Daten daraus. Ist nichts da oder etwas kaputt, kommt ein Ersatzwert
//            zurück, damit die App nicht abstürzt.
// ====================================================================================================

// [Basis] Vorsilbe für alle Speicher-Schlüssel der App.
const PREFIX = 'trainerpro:';

// [Basis] Liest einen Wert; fehlt er oder ist er beschädigt, kommt der Ersatzwert zurück.
export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// [Basis] Schreibt einen Wert als JSON-Text.
export function saveJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Speicher voll oder nicht verfügbar – Daten bleiben nur im Session-State.
  }
}
