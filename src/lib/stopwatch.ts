// ====================================================================================================
// Dateiname: stopwatch.ts (Ordner: src/lib)
// Chunks:    C12
// Aufgabe:   Rechenregeln der Stoppuhr: Zeit messen, formatieren, Namen prüfen, gespeicherte Daten
//            prüfen.
// Erklärung: Die Stoppuhr zählt nicht einfach hoch, denn das wird im Browser schnell ungenau. Sie
//            merkt sich den Startzeitpunkt und rechnet: jetzt minus Start. So stimmt die Zeit auch,
//            wenn das Handy zwischendurch gesperrt war. Außerdem stehen hier die Grenzen, z. B.
//            höchstens 10 gespeicherte Werte je Sportart.
// ====================================================================================================

// [C12] Stoppuhr-Logik. Die Zeit wird aus ZEITSTEMPELN berechnet (Startzeitpunkt + bereits gelaufene Zeit), nicht durch
// Hochzählen – so bleibt sie genau, auch wenn der Browser im Hintergrund drosselt oder das Handy gesperrt ist, und
// läuft nach Seitenwechsel oder Neuladen korrekt weiter. Anzeige auf Hundertstel (Abstimmung im Team).
import type { StopwatchValue } from '../types';

// [C12] Höchstzahl gespeicherter Werte pro Sportart und Höchstlänge des Namens.
export const MAX_STOPWATCH_VALUES = 10;
export const STOPWATCH_NAME_MAX_LENGTH = 40;

/** [C12] Zustand der Stoppuhr. Läuft, solange startedAt gesetzt ist (Zeitstempel in ms seit 1970). */
export interface StopwatchState {
  startedAt: number | null;
  accumulatedMs: number;
}

// [C12] Startzustand: steht, 0 ms.
export const INITIAL_STOPWATCH: StopwatchState = { startedAt: null, accumulatedMs: 0 };

// [C12] Gelaufene Zeit = bisher gesammelt + Zeit seit dem letzten Start.
export function elapsedMs(state: StopwatchState, now: number = Date.now()): number {
  return state.accumulatedMs + (state.startedAt !== null ? Math.max(0, now - state.startedAt) : 0);
}

// [C12] Starten: Startzeitpunkt merken (läuft sie schon, bleibt alles gleich).
export function startStopwatch(state: StopwatchState, now: number = Date.now()): StopwatchState {
  return state.startedAt !== null ? state : { ...state, startedAt: now };
}

// [C12] Stoppen: gelaufene Zeit sichern, Startzeitpunkt löschen.
export function stopStopwatch(state: StopwatchState, now: number = Date.now()): StopwatchState {
  return state.startedAt === null ? state : { startedAt: null, accumulatedMs: elapsedMs(state, now) };
}

// [C12] Zahl zweistellig mit führender Null.
const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * [C12] „mm:ss,hh“ (z. B. „00:12,34“), ab einer Stunde „h:mm:ss,hh“. Hundertstel werden ABGESCHNITTEN, nicht gerundet –
 * wie bei Stoppuhren üblich (12,349 s → 12,34).
 */
export function formatStopwatch(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 10)); // Hundertstel
  const hundredths = total % 100;
  const totalSeconds = Math.floor(total / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  const base = `${pad2(minutes)}:${pad2(seconds)},${pad2(hundredths)}`;
  return hours > 0 ? `${hours}:${base}` : base;
}

/** [C12] Namen prüfen (Pflicht, max. 40 Zeichen). Gleiche Namen sind erlaubt („Sprint“ mehrmals gemessen). */
export function validateStopwatchName(name: string): string | null {
  const cleaned = name.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Bitte gib dem Wert einen Namen.';
  if (cleaned.length > STOPWATCH_NAME_MAX_LENGTH) {
    return `Der Name darf höchstens ${STOPWATCH_NAME_MAX_LENGTH} Zeichen lang sein.`;
  }
  return null;
}

// [C12] Namen säubern: Ränder weg, mehrere Leerzeichen zu einem.
export function cleanStopwatchName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

/** [C12] ID des Bestwerts (kürzeste Zeit) – bei Gleichstand der zuerst gemessene. Ab zwei Werten, sonst null. */
export function bestValueId(values: StopwatchValue[]): string | null {
  if (values.length < 2) return null;
  const best = [...values].sort((a, b) => a.ms - b.ms || a.recordedAt.localeCompare(b.recordedAt))[0];
  return best.id;
}

/** [C12] Gespeicherten Zustand defensiv einlesen. */
export function sanitizeStopwatchState(value: unknown): StopwatchState {
  if (!value || typeof value !== 'object') return INITIAL_STOPWATCH;
  const { startedAt, accumulatedMs } = value as Partial<StopwatchState>;
  return {
    startedAt: typeof startedAt === 'number' && Number.isFinite(startedAt) && startedAt <= Date.now() ? startedAt : null,
    accumulatedMs: typeof accumulatedMs === 'number' && Number.isFinite(accumulatedMs) && accumulatedMs >= 0 ? accumulatedMs : 0,
  };
}

/** [C12] Gespeicherte Werte prüfen; je Sportart höchstens 10 (die ersten in der gespeicherten Reihenfolge). */
export function sanitizeStopwatchValues(value: unknown): StopwatchValue[] {
  if (!Array.isArray(value)) return [];
  const perSport = new Map<string, number>();
  const result: StopwatchValue[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue;
    const v = entry as Partial<StopwatchValue>;
    if (typeof v.id !== 'string' || typeof v.sportId !== 'string' || typeof v.name !== 'string') continue;
    if (typeof v.ms !== 'number' || !Number.isFinite(v.ms) || v.ms < 0) continue;
    const name = cleanStopwatchName(v.name).slice(0, STOPWATCH_NAME_MAX_LENGTH);
    if (!name) continue;
    const count = perSport.get(v.sportId) ?? 0;
    if (count >= MAX_STOPWATCH_VALUES) continue;
    perSport.set(v.sportId, count + 1);
    result.push({
      id: v.id,
      sportId: v.sportId,
      name,
      ms: Math.round(v.ms),
      recordedAt: typeof v.recordedAt === 'string' ? v.recordedAt : new Date().toISOString(),
    });
  }
  return result;
}
