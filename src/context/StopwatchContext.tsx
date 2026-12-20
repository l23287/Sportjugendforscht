// ====================================================================================================
// Dateiname: StopwatchContext.tsx (Ordner: src/context)
// Chunks:    C12
// Aufgabe:   Stellt allen Seiten eine gemeinsame Stoppuhr bereit, die beim Seitenwechsel und
//            Neuladen weiterläuft.
// Erklärung: Würde die Stoppuhr nur in ihrer Seite leben, wäre sie beim Seitenwechsel weg. Deshalb
//            liegt sie hier, oberhalb aller Seiten. Der Zustand wird zusätzlich im Browser
//            gespeichert und übersteht so auch ein Neuladen. Das Rechnen selbst steht in
//            lib/stopwatch.ts.
// ====================================================================================================

// [C12] Neuer Context – EINE Stoppuhr für die ganze App. Sie läuft weiter bei Reiter- oder Seitenwechsel und nach dem
// Neuladen (Zustand in localStorage). Der Übungsbereich zeigt am Reiter einen Punkt, solange sie läuft.
// [C12] React-Bausteine, Speicherfunktionen und die Rechenregeln der Stoppuhr.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadJSON, saveJSON } from '../lib/storage';
import {
  INITIAL_STOPWATCH,
  elapsedMs,
  sanitizeStopwatchState,
  startStopwatch,
  stopStopwatch,
  type StopwatchState,
} from '../lib/stopwatch';

// [C12] Was der Context anbietet: Zustand, läuft ja/nein, Start, Stopp, Zurücksetzen, aktuelle Zeit.
interface StopwatchContextValue {
  state: StopwatchState;
  running: boolean;
  start: () => void;
  stop: () => void;
  reset: () => void;
  /** Aktuelle Zeit in ms (für Speichern; die Anzeige aktualisiert sich selbst per requestAnimationFrame). */
  getElapsed: () => number;
}

// [C12] Der Context selbst (leer, bis der Provider ihn füllt).
const StopwatchContext = createContext<StopwatchContextValue | null>(null);

// [C12] Provider: lädt den Stoppuhr-Zustand beim Start aus dem Speicher.
export function StopwatchProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StopwatchState>(() => sanitizeStopwatchState(loadJSON<unknown>('stopwatch', null)));

  // [C12] Bei jeder Änderung speichern (so läuft die Uhr auch nach dem Neuladen weiter).
  useEffect(() => saveJSON('stopwatch', state), [state]);

  // [C12] Werte und Funktionen bündeln; „läuft“ heißt: es gibt einen Startzeitpunkt.
  const value = useMemo<StopwatchContextValue>(
    () => ({
      state,
      running: state.startedAt !== null,
      start: () => setState((s) => startStopwatch(s)),
      stop: () => setState((s) => stopStopwatch(s)),
      reset: () => setState(INITIAL_STOPWATCH),
      getElapsed: () => elapsedMs(state),
    }),
    [state],
  );

  // [C12] Alle Bausteine darunter bekommen Zugriff.
  return <StopwatchContext.Provider value={value}>{children}</StopwatchContext.Provider>;
}

// [C12] Zugriff auf die Stoppuhr aus einem Baustein; Fehler, wenn der Provider fehlt.
export function useStopwatch(): StopwatchContextValue {
  const ctx = useContext(StopwatchContext);
  if (!ctx) throw new Error('useStopwatch must be used within StopwatchProvider');
  return ctx;
}
