// ====================================================================================================
// Dateiname: onboarding.ts (Ordner: src/lib)
// Chunks:    Basis · C10
// Aufgabe:   Merkt sich, ob die Einführung (Onboarding) schon gesehen wurde.
// Erklärung: Die Einführung soll nur einmal erscheinen. Deshalb wird im Browser gemerkt, welche
//            Version der Einführung man schon gesehen hat. Gibt es später eine neue Version,
//            erscheint sie noch einmal.
// ====================================================================================================

// [C10] Gesehen-Markierung mit Versionsnummer. Version 2 = neue Einführung aus C10.
// Vorher (Version 1) gab es nur 'trainerpro:onboarding-seen' = '1' → bestehende Nutzer:innen sehen die neue
// Einführung einmal (Abstimmung im Team), danach nicht mehr.
// [C10] Speicher-Schlüssel und aktuelle Version der Einführung.
const VERSION_KEY = 'trainerpro:onboarding-version';
const LEGACY_KEY = 'trainerpro:onboarding-seen';
export const ONBOARDING_VERSION = 2;

// [Basis · C10] Wurde die aktuelle Einführung schon gesehen?
export function hasSeenOnboarding(): boolean {
  // [C10] Abgesichert wie loadJSON – ohne verfügbaren Speicher (z. B. privater Modus) würde die Einführung sonst bei
  // jedem Seitenwechsel erneut erscheinen. Dann lieber direkt in die App.
  try {
    return Number(localStorage.getItem(VERSION_KEY)) >= ONBOARDING_VERSION;
  } catch {
    return true;
  }
}

// [Basis · C10] Einführung als gesehen speichern.
export function markOnboardingSeen(): void {
  try {
    localStorage.setItem(VERSION_KEY, String(ONBOARDING_VERSION));
    // [C10] Alte Markierung aufräumen.
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // Speicher nicht verfügbar – Einführung wird beim nächsten Besuch erneut gezeigt.
  }
}
