// ====================================================================================================
// Datei: src/lib/id.ts
// Zweck: Erzeugt eindeutige IDs für neue Einträge (Pläne, Übungen, Notizen …).
// Chunks in dieser Datei: Basis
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
