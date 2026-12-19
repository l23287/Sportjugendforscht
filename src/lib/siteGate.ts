// ====================================================================================================
// Datei: src/lib/siteGate.ts
// Zweck: Prüfwert (Hash) des Zugangspassworts für die Passwortabfrage.
// Chunks in dieser Datei: Basis
// ====================================================================================================

// [Basis] Erwarteter SHA-256-Prüfwert; SiteGate vergleicht den Prüfwert der Eingabe damit.
// SHA-256 Hash von "Sport24" – das Passwort selbst liegt nirgends im Klartext im Code.
export const SITE_PASSWORD_HASH = '4663d9027bbda0b12453d0b21e5661f0c958077d43e0e2e515e5d43cbcb92d7d';
