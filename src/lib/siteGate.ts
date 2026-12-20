// ====================================================================================================
// Dateiname: siteGate.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Prüfwert (Hash) des Zugangspassworts für die Passwortabfrage.
// Erklärung: Hier steht nur der Prüfwert (Hash) des richtigen Passworts. Die Passwort-Sperre
//            rechnet die Eingabe ebenfalls in einen Prüfwert um und vergleicht beide. Die Sperre
//            läuft im Browser und ist deshalb nur ein einfacher Schutz, keine echte Sicherheit.
// ====================================================================================================

// [Basis] Erwarteter SHA-256-Prüfwert; SiteGate vergleicht den Prüfwert der Eingabe damit.
// SHA-256 Hash von "Sport24" – das Passwort selbst liegt nirgends im Klartext im Code.
export const SITE_PASSWORD_HASH = '4663d9027bbda0b12453d0b21e5661f0c958077d43e0e2e515e5d43cbcb92d7d';
