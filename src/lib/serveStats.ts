// ====================================================================================================
// Dateiname: serveStats.ts (Ordner: src/lib)
// Chunks:    Basis
// Aufgabe:   Auswertung des Aufschlagtrainings (Quote und Verlauf).
// Erklärung: Beim Aufschlagtraining wird jeder Aufschlag als gut oder schlecht gezählt. Hier wird
//            daraus die Trefferquote: gute Aufschläge geteilt durch alle Aufschläge. Für das
//            Diagramm wird die Quote nach jedem einzelnen Aufschlag neu berechnet.
// ====================================================================================================

// [Basis] Datentypen der Aufschläge und des Liniendiagramms.
import type { ServeAttempt, ServeSession } from '../types';
import type { LineChartPoint } from '../components/LineChart';

// [Basis] Trefferquote nach jedem Aufschlag – Punkte für das Liniendiagramm.
export function computeServeProgress(attempts: ServeAttempt[]): LineChartPoint[] {
  let goodCount = 0;
  return attempts.map((attempt, index) => {
    if (attempt.result === 'gut') goodCount += 1;
    return { x: index + 1, y: (goodCount / (index + 1)) * 100, good: attempt.result === 'gut' };
  });
}

// [Basis] Zusammenfassung einer Session.
export interface ServeSessionSummary {
  total: number;
  good: number;
  bad: number;
  successRate: number;
}

// [Basis] Gut, schlecht, gesamt und Quote in Prozent berechnen.
export function computeServeSessionSummary(session: ServeSession): ServeSessionSummary {
  const total = session.attempts.length;
  const good = session.attempts.filter((attempt) => attempt.result === 'gut').length;
  const bad = total - good;
  const successRate = total === 0 ? 0 : Math.round((good / total) * 100);
  return { total, good, bad, successRate };
}
