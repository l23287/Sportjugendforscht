// ====================================================================================================
// Dateiname: streak.ts (Ordner: src/lib)
// Chunks:    C14 · C14a
// Aufgabe:   Berechnet den Flammenstreak (Tage in Folge mit Aktivität) und die Daten des
//            Aktivitäts-Kalenders.
// Erklärung: Der Streak zählt, wie viele Tage in Folge man aktiv war. Die Funktion geht vom
//            heutigen Tag rückwärts und zählt, bis ein Tag ohne Aktivität kommt. Heute darf noch
//            leer sein, der Tag ist ja noch nicht vorbei. Die Zahl wird immer neu berechnet und nie
//            gespeichert.
// ====================================================================================================

// [C14a] Umgestellt auf einen TAGES-Streak (Abstimmung im Team nach C14): Ein Tag zählt als aktiv, wenn darin mindestens
// eine Übung beendet oder neu erstellt wurde. Heute ohne Aktivität ist „noch offen“; die Serie reißt erst, wenn ein
// ganzer Tag ohne Aktivität vergangen ist. Global, berechnet, zeitzonensicher – wie in C14.
// (Ursprünglich [C14]) Flammenstreak – WOCHEN-Streak (Abstimmung im Team).
// Eine Woche (Montag–Sonntag) zählt als aktiv, wenn darin mindestens eine Übung BEENDET (Abschluss-Protokoll aus C11)
// oder NEU ERSTELLT wurde. Der Streak reißt erst, wenn eine ganze Woche ohne Aktivität vergangen ist – Ruhetage gehören
// zum Training. Er gilt für die PERSON über alle Sportarten und wird aus dem Verlauf BERECHNET (nie als Zahl
// gespeichert), damit er immer stimmt. Alle Tage als zeitzonensichere DateKeys (C6).
// [C14 · C14a] Datentypen und Datums-Helfer.
import type { Exercise, ExerciseLogEntry } from '../types';
import { isDateKey, toDateKey, type DateKey } from './dateKey';
import { addDays, daysBetween, weekdayOf } from './recurrence';

/** [C14] ISO-Zeitstempel → lokaler Tag (oder null bei ungültigem Datum, z. B. Altdaten). */
export function isoToDateKey(iso: string): DateKey | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : toDateKey(date);
}

/** [C14] Montag der Woche eines Tages. */
export function weekStartOf(day: DateKey): DateKey {
  return addDays(day, -weekdayOf(day));
}

/**
 * [C14] Aktivität je Tag. Beendete Übungen zählen einzeln; NEU ERSTELLTE Übungen höchstens EINMAL pro Tag
 * (Schutz davor, den Streak mit leeren Übungen hochzutreiben). Gelöschte Übungen senken nichts – das Protokoll bleibt.
 */
export function activityByDay(log: Pick<ExerciseLogEntry, 'completedAt'>[], exercises: Pick<Exercise, 'createdAt'>[]): Map<DateKey, number> {
  const counts = new Map<DateKey, number>();
  for (const entry of log) {
    const day = isoToDateKey(entry.completedAt);
    if (day) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const creationDays = new Set<DateKey>();
  for (const exercise of exercises) {
    const day = isoToDateKey(exercise.createdAt);
    if (day) creationDays.add(day);
  }
  for (const day of creationDays) counts.set(day, (counts.get(day) ?? 0) + 1);
  return counts;
}

export interface StreakInfo {
  /** [C14a] Aktuelle Serie in Tagen (0 = keine). */
  current: number;
  /** [C14a] Längste Serie in Tagen. */
  longest: number;
  /** [C14a] Aktivitäten heute. */
  today: number;
  /** [C14a] true, wenn die Serie bis gestern läuft, heute aber noch keine Aktivität hatte („noch offen“). */
  atRisk: boolean;
}

/** [C14a] Tages-Streak aus den aktiven Tagen berechnen (vorher [C14] Wochen). */
export function computeStreak(activity: Map<DateKey, number>, today: DateKey): StreakInfo {
  // [C14a] Alle Tage mit Aktivität bis heute sammeln.
  const activeDays = new Set<DateKey>();
  for (const [day, count] of activity) if (count > 0 && day <= today) activeDays.add(day);

  // Heute ohne Aktivität beendet die Serie noch nicht – der Tag ist nur „offen“.
  let cursor = activeDays.has(today) ? today : addDays(today, -1);
  // [C14 · C14a] Rückwärts zählen, solange jeder Vortag aktiv war.
  let current = 0;
  while (activeDays.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  // [C14 · C14a] Längste Serie: sortierte Tage durchgehen und zusammenhängende Läufe zählen.
  const sorted = [...activeDays].sort();
  let longest = 0;
  let run = 0;
  sorted.forEach((day, index) => {
    run = index > 0 && daysBetween(sorted[index - 1], day) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  });

  return { current, longest, today: activity.get(today) ?? 0, atRisk: current > 0 && !activeDays.has(today) };
}

/** [C14] Tage für den Aktivitäts-Kalender – 12 volle Wochen bis einschließlich der laufenden (Spalten = Wochen). */
export function heatmapWeeks(today: DateKey, weeks = 12): DateKey[][] {
  const lastMonday = weekStartOf(today);
  return Array.from({ length: weeks }, (_, w) => {
    const monday = addDays(lastMonday, -(weeks - 1 - w) * 7);
    return Array.from({ length: 7 }, (_, d) => addDays(monday, d));
  });
}

/** [C14] Intensitätsstufe 0–3 für eine Kalenderzelle. */
export function heatLevel(count: number): 0 | 1 | 2 | 3 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return 3;
}

/** [C14] Erster protokollierter Tag (Beginn der Verlaufsdaten) – für den ehrlichen Hinweis „Daten seit …“. */
export function trackingStart(log: Pick<ExerciseLogEntry, 'completedAt'>[]): DateKey | null {
  // [C14] Frühesten Tag im Protokoll suchen.
  let first: DateKey | null = null;
  for (const entry of log) {
    const day = isoToDateKey(entry.completedAt);
    if (day && isDateKey(day) && (!first || day < first)) first = day;
  }
  return first;
}
