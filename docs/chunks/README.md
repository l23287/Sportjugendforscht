# Entwicklungs-Chunks – Übersicht

Jede Weiterentwicklung von TrainerPro ist in **Chunks** eingeteilt. Für jeden Chunk gilt:

- **Code-Kommentare:** Jede Änderung im Code ist mit einer Marke in eckigen Klammern gekennzeichnet (siehe
  „Markierung im Code“ unten), z. B. `// [C1] …` bzw. `{/* [C1] … */}` in JSX. Bis C20a lautete die Schreibweise `C<n>:`.
  Suche nach allen Stellen eines Chunks: `grep -rnE "\[([^]]*[ ·])?C1([ ·][^]]*)?\]" src`
- **Zusammenfassung:** Pro Chunk eine Datei `docs/chunks/C<n>.md` (Ziel, Änderungen, Dateien, Tests).
- **Nachbesserungen** zu einem Chunk bekommen einen Buchstaben (z. B. `C2a`) und eine eigene Doku-Datei.
- **Git:** Pro Chunk ein Commit mit der Nachricht `C<n>: <Kurzbeschreibung>`.
- **Branch:** Entwicklungsphase 1 („Flowstate A“) läuft auf dem Branch `phase-1`; `main` bleibt stabil.

## Markierung im Code

Seit dem 19.12.2026 hat jede Code-Datei einen Kommentar zu jeder Datei, jeder Funktion, jedem Baustein und jedem
Abschnitt. Diese Kommentare erklären, wofür der Code da ist, und nennen die Chunks, aus denen er stammt.

**Dateikopf** – ganz oben in jeder Datei:

```ts
// ====================================================================================================
// Dateiname: backup.ts (Ordner: src/lib)
// Chunks:    C20
// Aufgabe:   Backup: alle Daten als JSON-Datei exportieren, Dateien prüfen und wiederherstellen, …
// Erklärung: Alle Daten liegen nur im Browser. Löscht jemand den Browser-Speicher, sind sie weg. …
// ====================================================================================================
```

**Marken** vor einem Abschnitt geben an, aus welchen Chunks seine Zeilen stammen. Ermittelt wurde das mit `git blame`.

| Marke | Bedeutung |
|-------|-----------|
| `[C7]` | Code aus Chunk C7 (Nachbesserungen entsprechend, z. B. `[C7a]`) |
| `[Basis]` | Code aus dem Ausgangsstand vor C1 („Codestand vom …“) |
| `[Nachtrag]` | Fehlerbehebung vom 13.12.2026 nach C20a (Escape für Datenschutz/Impressum, Handy-Navigation, Pakete) |
| `[Basis · C5 · C9]` | Der Abschnitt enthält Zeilen aus mehreren Chunks |

Die bisherigen Erklärungen der Form `C<n>: …` sind erhalten geblieben und tragen jetzt ebenfalls die Marke `[C<n>]`.
In CSS-Dateien stehen die Kommentare als `/* … */`, in `index.html` als `<!-- … -->`.
Konfigurationsdateien (JSON, `netlify.toml`, `public/_headers`) haben keine neuen Kommentare.

## Flowstate A (Phase 1)

| Chunk | Inhalt | Status | Datum | Doku |
|-------|--------|--------|-------|------|
| C1 | Eigene Sportarten hinzufügen (+ Vorauswahl von 25 Sportarten) | ✅ umgesetzt | 15.11.2026 | [C1.md](C1.md) |
| C2 | Symbole und Farben an die Sportart anpassen (inkl. Auswahl für eigene Sportarten) | ✅ umgesetzt | 15.11.2026 | [C2.md](C2.md) |
| C2a | Nachbesserung: Sporticon auch am Desktop oben rechts statt unter dem Logo | ✅ umgesetzt | 15.11.2026 | [C2a.md](C2a.md) |
| C2b | Nachbesserung: farbige Umrandung um die gesamte Sportart-Anzeige statt nur um das Icon | ✅ umgesetzt | 15.11.2026 | [C2b.md](C2b.md) |
| C2c | Nachbesserung: Umrandung des ganzen Elements auch im Sportart-Auswahlbereich (Einstellungen) | ✅ umgesetzt | 15.11.2026 | [C2c.md](C2c.md) |
| C3 | Aufschlagtraining nur noch für Tischtennis (als Reiter im Übungsbereich) | ✅ umgesetzt | 15.11.2026 | [C3.md](C3.md) |
| C4 | Sekundengenaue Übungsdauer (Uhrform, max. 3 Std.) | ✅ umgesetzt | 15.11.2026 | [C4.md](C4.md) |
| C5 | Übungen und Pläne je Sportart getrennt speichern/anzeigen | ✅ umgesetzt | 15.11.2026 | [C5.md](C5.md) |

**Flowstate A ist abgeschlossen.** Alle fünf Chunks (plus die Nachbesserungen C2a–C2c) sind auf `phase-1` umgesetzt.

## Flowstate B (Phase 2)

Läuft auf demselben Branch `phase-1` weiter und wird in diesem Ordner dokumentiert (Abstimmung im Team).

| Chunk | Inhalt | Status | Datum | Doku |
|-------|--------|--------|-------|------|
| C6 | Kalendertool mit Monatsansicht im Menü | ✅ umgesetzt | 16.11.2026 | [C6.md](C6.md) |
| C6a | Nachbesserung: Status „Heute / Ausstehend / Vergangen“ statt „Überfällig“, Kalender nach „Übungen“, Tage ohne Rahmen | ✅ umgesetzt | 16.11.2026 | [C6a.md](C6a.md) |
| C7 | Wiederkehrende Trainings: Uhrzeit und Wiederholungen (wöchentlich/monatlich) für Pläne, im Kalender sichtbar | ✅ umgesetzt | 16.11.2026 | [C7.md](C7.md) |
| C7a | Nachbesserung: Trainings auch bei Serien austragen (dieser / folgende / ganze Serie) und wiederherstellen | ✅ umgesetzt | 16.11.2026 | [C7a.md](C7a.md) |
| C8 | Zielsetzungstool: bis zu drei Kernziele je Sportart auf der Startseite, festgelegt in den Einstellungen | ✅ umgesetzt | 16.11.2026 | [C8.md](C8.md) |
| C8a | Nachbesserung: Suchleiste auf der Startseite über den Kernzielen | ✅ umgesetzt | 16.11.2026 | [C8a.md](C8a.md) |
| C9 | Trainer-Funktionen (Zielgruppe, Schwierigkeitsgrad) in den Einstellungen ein-/ausschaltbar | ✅ umgesetzt | 16.11.2026 | [C9.md](C9.md) |
| C9a | Nachbesserung: Hauptschalter „Alle Funktionen“ (mit Zwischenzustand) | ✅ umgesetzt | 16.11.2026 | [C9a.md](C9a.md) |
| C10 | Einführung in die App beim ersten Öffnen (Entwurf mit Claude Design) | ✅ umgesetzt | 16.11.2026 | [C10.md](C10.md) |

**Flowstate B ist abgeschlossen.** Alle fünf Chunks (C6–C10) plus die Nachbesserungen C6a, C7a, C8a und C9a sind auf `phase-1` umgesetzt.

### Für später vorgemerkt

- ~~Einzelne Termine einer Serie auslassen (z. B. Ferien) – aus C7 verschoben~~ → erledigt in [C7a](C7a.md).

## Flowstate C (Phase 3)

Läuft weiter auf dem Branch `phase-1` und wird in diesem Ordner dokumentiert.

| Chunk | Inhalt | Status | Datum | Doku |
|-------|--------|--------|-------|------|
| C11 | Gewichte, Sätze und Satzpausen für die Sportart Gym (Gewicht in der Ausführung anpassbar) | ✅ umgesetzt | 17.11.2026 | [C11.md](C11.md) |
| C11a | Nachbesserung: Gewicht in der Ausführung in 0,5-kg-Schritten statt 2,5 kg | ✅ umgesetzt | 17.11.2026 | [C11a.md](C11a.md) |
| C12 | Stoppuhr im Übungsbereich (Hundertstel), bis zu 10 benannte Werte je Sportart, Bestwert | ✅ umgesetzt | 17.11.2026 | [C12.md](C12.md) |
| C13 | Notizen in der Ausführung (automatisch gespeichert), als Verlauf im Plandetail | ✅ umgesetzt | 17.11.2026 | [C13.md](C13.md) |
| C14 | Statistiken erweitern (Woche/Monat, Planerfüllung, Bestwerte, Kernziele, lange nicht trainiert) und wöchentlicher Flammenstreak | ✅ umgesetzt | 17.11.2026 | [C14.md](C14.md) |
| C14a | Nachbesserung: Flammenstreak in Tagen statt Wochen, Titel „Übungen lange nicht trainiert“ | ✅ umgesetzt | 17.11.2026 | [C14a.md](C14a.md) |
| C15 | Einstellungen und Notizen klappbar, Sportfarben als dezentes Leuchten, finale Kontrolle aller Funktionen | ✅ umgesetzt | 17.11.2026 | [C15.md](C15.md) |

**Flowstate C ist abgeschlossen.** Alle Chunks (C11–C15) plus die Nachbesserungen C11a und C14a sind auf `phase-1` umgesetzt.

### Für später vorgemerkt (Flowstate C)

- Aus C14 (Punkte 9–13 der Statistik-Liste): Trainingsvolumen, Verlauf der Aufschlag-Quote, Lieblings-Trainingstag,
  Hinweis „Neuer Bestwert!“, Notizen-Feed in den Statistiken.

## Flowstate D (Phase 4)

Läuft weiter auf dem Branch `phase-1` und wird in diesem Ordner dokumentiert.

| Chunk | Inhalt | Status | Datum | Doku |
|-------|--------|--------|-------|------|
| C16 | Plan als PDF herunterladen (A4 hochkant, Button im Plandetail) | ✅ umgesetzt | 22.11.2026 | [C16.md](C16.md) |
| C16a | Fix: fehlendes Paket „jspdf“ nach `git pull` – automatische Paketprüfung vor `dev`/`build` | ✅ umgesetzt | 22.11.2026 | [C16a.md](C16a.md) |
| C17 | Pläne duplizieren (Dialog mit Name „(Kopie)“ und Datum, Wiederholung standardmäßig aus; Plankarte + Plandetail) | ✅ umgesetzt | 22.11.2026 | [C17.md](C17.md) |
| C18 | Favoriten: bis zu 5 meistgenutzte Übungen (Pläne + Ausführungen der letzten 8 Wochen) oben im Übungspool, leicht blau hervorgehoben | ✅ umgesetzt | 22.11.2026 | [C18.md](C18.md) |
| C19 | Erinnerungen auf der Startseite: 15 Min. vor bis 15 Min. nach Beginn, Tageshinweis für Pläne ohne Uhrzeit, über alle Sportarten, wegklickbar | ✅ umgesetzt | 29.11.2026 | [C19.md](C19.md) |
| C20 | Backup aller Daten als JSON (Einstellungen) inkl. Wiederherstellen („aktuelle Daten werden ersetzt“, vorher Sicherung) und Backup-Hinweis nach 30 Tagen | ✅ umgesetzt | 29.11.2026 | [C20.md](C20.md) |
| C20a | Erneuter Test von C20 (Handywechsel, Altformat, Abbrechen, Tastatur – 34 Prüfungen); Fix: Escape schließt jetzt alle Dialoge | ✅ umgesetzt | 29.11.2026 | [C20a.md](C20a.md) |

**Flowstate D ist abgeschlossen.** Alle Chunks (C16–C20) plus die Nachbesserungen C16a und C20a sind auf `phase-1` umgesetzt.

### Für später vorgemerkt (Flowstate D)

- Aus C18: Übungen zusätzlich von Hand mit einem Stern als Favorit markieren.
- Aus C19: Push-Benachrichtigungen bei geschlossener App; Erinnerungen in den Einstellungen ein-/ausschalten bzw. Vorlaufzeit wählen.
