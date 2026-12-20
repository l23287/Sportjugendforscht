// ====================================================================================================
// Dateiname: reminders.ts (Ordner: src/lib)
// Chunks:    C19
// Aufgabe:   Berechnet die Erinnerungen auf der Startseite (Termin gleich / gerade begonnen / heute
//            ohne Uhrzeit).
// Erklärung: Hier wird entschieden, ob gerade eine Erinnerung nötig ist. Das gilt von 15 Minuten
//            vor bis 15 Minuten nach Beginn eines Trainings. Pläne ohne Uhrzeit erscheinen den
//            ganzen Tag als Hinweis. Hat man schon angefangen, kommt keine Erinnerung. Die Karten
//            dazu zeichnet components/ReminderCards.tsx.
// ====================================================================================================

// [C19] Erinnerungen in der App (Startseite). Abstimmung im Team:
//  • Termine MIT Uhrzeit: Karte ab 15 Min. vor Beginn („Gleich geht's los · in n Min.“) bis 15 Min. nach Beginn
//    („Hat gerade begonnen · seit n Min.“), danach verschwindet sie von selbst.
//  • Heutige Termine OHNE Uhrzeit: ein allgemeiner Hinweis „Heute steht an“ (den ganzen Tag, bis weggeklickt).
//  • Über ALLE Sportarten hinweg; wegklickbar (✕) je Termin bzw. für den Tageshinweis.
//  • Kein Hinweis, wenn für den Termin schon eine Übung dieses Plans beendet wurde (Protokoll C11) – man hat begonnen.
// Termine kommen aus derselben Berechnung wie Kalender/Startseite (C7, inkl. ausgetragener Termine aus C7a).
// [C19] Datentypen, Datums-Helfer und Serien-Berechnung.
import type { ExerciseLogEntry, SportId, TrainingPlan } from '../types';
import { isDateKey, parseDateKey, toDateKey, type DateKey } from './dateKey';
import { occurrencesInRange } from './recurrence';
import { isoToDateKey } from './streak';

// [C19] Zeitfenster vor/nach Beginn (Minuten) und Höchstzahl gleichzeitiger Karten.
export const REMINDER_BEFORE_MIN = 15;
export const REMINDER_AFTER_MIN = 15;
export const MAX_TIMED_REMINDERS = 3;

// [C19] Eine Erinnerung mit Uhrzeit.
export interface TimedReminder {
  /** Schlüssel zum Wegklicken: Plan + Tag. */
  key: string;
  planId: string;
  sportId: SportId;
  planName: string;
  time: string;
  /** 'soon' = vor Beginn, 'started' = seit Beginn (max. 15 Min.). */
  phase: 'soon' | 'started';
  /** Minuten bis zum Beginn (soon, aufgerundet, ≥ 1) bzw. seit Beginn (started, abgerundet, ≥ 0). */
  minutes: number;
}

// [C19] Ein heutiger Plan ohne Uhrzeit.
export interface DayPlan {
  planId: string;
  sportId: SportId;
  planName: string;
}

// [C19] Gesamtergebnis: Karten mit Uhrzeit und der Tageshinweis.
export interface Reminders {
  timed: TimedReminder[];
  /** Heutige Pläne ohne Uhrzeit (allgemeiner Hinweis); leer, wenn weggeklickt oder keine. */
  today: DayPlan[];
  /** Schlüssel des Tageshinweises (zum Wegklicken). */
  todayKey: string;
}

// [C19] Schlüssel zum Merken weggeklickter Hinweise.
export const reminderKey = (planId: string, day: DateKey) => `${planId}|${day}`;
export const dayHintKey = (day: DateKey) => `heute|${day}`;

/** [C19] Beginn eines Termins als lokale Uhrzeit (DateKey + „HH:MM“). */
function startOf(day: DateKey, time: string): Date | null {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!m) return null;
  const date = parseDateKey(day);
  date.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return date;
}

// [C19] Hauptfunktion: aus Plänen, Protokoll und Uhrzeit die aktuellen Erinnerungen bilden.
export function computeReminders(
  plans: Pick<TrainingPlan, 'id' | 'name' | 'sportId' | 'date' | 'time' | 'recurrence'>[],
  log: Pick<ExerciseLogEntry, 'planId' | 'completedAt'>[],
  now: Date,
  dismissed: ReadonlySet<string>,
): Reminders {
  // [C19] Pläne merken, zu denen heute schon eine Übung beendet wurde.
  const today = toDateKey(now);
  const started = new Set<string>();
  for (const entry of log) {
    const day = isoToDateKey(entry.completedAt);
    if (entry.planId && day === today) started.add(entry.planId);
  }

  // [C19] Jeden Plan prüfen: findet er heute statt, wurde er schon begonnen, liegt er im Zeitfenster?
  const timed: (TimedReminder & { at: number })[] = [];
  const untimed: DayPlan[] = [];
  for (const plan of plans) {
    if (!plan.date || !isDateKey(plan.date)) continue;
    if (!occurrencesInRange(plan, today, today).includes(today)) continue;
    if (started.has(plan.id)) continue;
    const key = reminderKey(plan.id, today);
    if (!plan.time) {
      untimed.push({ planId: plan.id, sportId: plan.sportId, planName: plan.name });
      continue;
    }
    if (dismissed.has(key)) continue;
    const start = startOf(today, plan.time);
    if (!start) continue;
    const diffMs = start.getTime() - now.getTime();
    if (diffMs > REMINDER_BEFORE_MIN * 60_000 || diffMs <= -REMINDER_AFTER_MIN * 60_000) continue;
    timed.push({
      key,
      planId: plan.id,
      sportId: plan.sportId,
      planName: plan.name,
      time: plan.time,
      phase: diffMs > 0 ? 'soon' : 'started',
      minutes: diffMs > 0 ? Math.max(1, Math.ceil(diffMs / 60_000)) : Math.floor(-diffMs / 60_000),
      at: start.getTime(),
    });
  }

  // [C19] Nach Uhrzeit sortieren, auf drei Karten begrenzen und Hilfsfeld `at` entfernen.
  timed.sort((a, b) => a.at - b.at || a.planName.localeCompare(b.planName, 'de'));
  const hintKey = dayHintKey(today);
  return {
    timed: timed.slice(0, MAX_TIMED_REMINDERS).map((r) => ({
      key: r.key,
      planId: r.planId,
      sportId: r.sportId,
      planName: r.planName,
      time: r.time,
      phase: r.phase,
      minutes: r.minutes,
    })),
    today: dismissed.has(hintKey) ? [] : untimed.sort((a, b) => a.planName.localeCompare(b.planName, 'de')),
    todayKey: hintKey,
  };
}

/** [C19] Weggeklickte Einträge vergangener Tage entfernen (Speicher wächst nicht). */
export function pruneDismissed(keys: string[], today: DateKey): string[] {
  return keys.filter((key) => {
    const day = key.split('|')[1];
    return isDateKey(day) && day >= today;
  });
}
