// ====================================================================================================
// Dateiname: types.ts (Ordner: src)
// Chunks:    Basis · C1 · C2 · C4 · C5 · C7 · C7a · C8 · C9 · C11 · C12 · C13
// Aufgabe:   Zentrale Datentypen der App (Sportart, Übung, Plan, Aufschlag, Kernziel, Protokoll,
//            Stoppuhr, Notiz).
// Erklärung: Hier steht, wie die Daten aussehen müssen. Man kann es sich wie leere Formulare
//            vorstellen: Ein Trainingsplan hat z. B. einen Namen, ein Datum und eine Liste von
//            Übungen. TypeScript prüft damit schon beim Programmieren, ob etwas fehlt oder falsch
//            ist. Die Datei rechnet nichts und zeigt nichts an.
// ====================================================================================================

// [Basis · C1 · C11] Schwierigkeitsgrad einer Übung und Liste der Stufen.
export type Difficulty = 'Anfänger' | 'Fortgeschritten';

export const DIFFICULTIES: Difficulty[] = ['Anfänger', 'Fortgeschritten'];

// [C1] Die Sportart ist kein fester Union-Typ mehr ('Tischtennis' | 'Beach Volleyball'),
// sondern ein Objekt mit stabiler ID. So können Nutzer:innen eigene Sportarten anlegen,
// und spätere Chunks können Daten über die ID zuordnen ([C5] Pläne/Übungen je Sportart),
// ohne dass ein Umbenennen Zuordnungen zerstört. Symbol/Farbe folgen in C2.
export type SportId = string;

// [C1] Kategorien zur Gruppierung der Vorauswahl in den Einstellungen.
export type SportCategory =
  | 'Ballsport'
  | 'Rückschlagsport'
  | 'Turnen & Tanz'
  | 'Kampfsport'
  | 'Ausdauer'
  | 'Wassersport'
  | 'Outdoor & Präzision'
  // [C11] Neue Kategorie für Gym.
  | 'Kraft & Fitness'
  | 'Eigene';

// [C1 · C2 · C11] Reihenfolge der Kategorien in der Auswahl.
export const SPORT_CATEGORIES: SportCategory[] = [
  'Ballsport',
  'Rückschlagsport',
  'Turnen & Tanz',
  'Kampfsport',
  'Ausdauer',
  'Wassersport',
  'Outdoor & Präzision',
  'Kraft & Fitness',
  'Eigene',
];

// [C1] Definition einer Sportart (vorgegeben oder eigen).
export interface Sport {
  id: SportId;
  name: string;
  emoji: string;
  /** [C2] Akzentfarbe (Hex, z. B. "#f97316") für die farbliche Umrandung des Sporticons. */
  color: string;
  category: SportCategory;
  /** [C1] true = von Nutzer:in angelegt (löschbar), false = Teil der Vorauswahl. */
  custom: boolean;
}

// [Basis · C4 · C5 · C7 · C7a · C9 · C11] Eine Übung.
export interface Exercise {
  id: string;
  name: string;
  description: string;
  goal: string;
  /** [C4] Dauer in ganzen Sekunden (vorher `durationMinutes` in ganzen Minuten). Ganze Zahl statt Kommaminuten,
   *  damit beim Aufsummieren keine Rundungsfehler entstehen. Maximum: MAX_DURATION_SECONDS (3 Std.). */
  durationSeconds: number;
  /** [C9] Optional – null = „ohne Angabe“ (z. B. angelegt, während der Schwierigkeitsgrad ausgeschaltet war). */
  difficulty: Difficulty | null;
  /** [C5] Sportart, zu der die Übung gehört (stabile ID aus C1). Wird beim Anlegen automatisch gesetzt. */
  sportId: SportId;
  /** [C11] Sätze, Gewichte und Satzpause (nur bei Gym erfasst; sonst null). */
  strength: StrengthSpec | null;
  createdAt: string;
}

// [C5] `sportId` ist nicht Teil der Formulareingabe – sie wird beim Anlegen aus der aktiven Sportart gesetzt
// und beim Bearbeiten nie verändert.
export type ExerciseInput = Omit<Exercise, 'id' | 'createdAt' | 'sportId'>;

// [C7] Wiederholung eines Plans. Bewusst klein gehalten (Abstimmung im Team): wöchentlich mit Wochentagen
// und Abstand oder monatlich am selben Tag; Ende „nie“ (until = null) oder an einem Datum.
// Einzelne Termine auslassen (z. B. Ferien) ist auf später verschoben.
// [C7a] Nachgezogen – ausgelassene Termine stehen in `exceptions`.
export type RecurrenceFrequency = 'weekly' | 'monthly';

export interface Recurrence {
  freq: RecurrenceFrequency;
  /** [C7] Abstand in Wochen (1 = jede Woche, 2 = jede 2. Woche …); bei „monthly“ immer 1. */
  interval: number;
  /** [C7] Wochentage 0 = Montag … 6 = Sonntag (nur bei „weekly“, mindestens einer). */
  weekdays: number[];
  /** [C7] Letzter möglicher Termin (JJJJ-MM-TT) oder null = endet nie. */
  until: string | null;
  /** [C7a] Ausgetragene Einzeltermine der Serie (JJJJ-MM-TT), z. B. Ferien. Werden bei der Berechnung übersprungen. */
  exceptions: string[];
}

// [Basis · C5 · C7] Ein Trainingsplan.
export interface TrainingPlan {
  id: string;
  name: string;
  description: string;
  targetGroup: string;
  date: string | null;
  exerciseIds: string[];
  /** [C7] Uhrzeit „HH:MM“ (optional). */
  time: string | null;
  /** [C7] Wiederholungsregel (optional). `date` ist dann der erste Termin der Serie. */
  recurrence: Recurrence | null;
  /** [C5] Sportart, zu der der Plan gehört (stabile ID aus C1). Wird beim Anlegen automatisch gesetzt. */
  sportId: SportId;
  createdAt: string;
}

// [C5] `sportId` ist nicht Teil der Formulareingabe (siehe ExerciseInput).
export type PlanInput = Omit<TrainingPlan, 'id' | 'createdAt' | 'sportId'>;

// [Basis] Aufschlagtraining (Tischtennis): Länge, Platzierung und Ergebnis eines Aufschlags.
export type ServeLength = 'Kurz' | 'Halblang' | 'Lang';

export const SERVE_LENGTHS: ServeLength[] = ['Kurz', 'Halblang', 'Lang'];

export type ServePlacement = 'Vorhand' | 'Mitte' | 'Rückhand';

export const SERVE_PLACEMENTS: ServePlacement[] = ['Vorhand', 'Mitte', 'Rückhand'];

export type ServeResult = 'gut' | 'schlecht';

// [Basis] Ein einzelner Aufschlag.
export interface ServeAttempt {
  id: string;
  result: ServeResult;
  createdAt: string;
}

// [Basis] Ziel einer Aufschlag-Session.
export interface ServeSessionGoal {
  length: ServeLength;
  placement: ServePlacement;
  type: string;
}

// [Basis · C8 · C11 · C12 · C13] Eine Aufschlag-Session mit allen Versuchen; endedAt = null heißt: läuft
// noch.
export interface ServeSession extends ServeSessionGoal {
  id: string;
  attempts: ServeAttempt[];
  startedAt: string;
  endedAt: string | null;
}

// [C8] Kernziel – bis zu drei je Sportart, angezeigt auf der Startseite (Trainingspläne), gepflegt in den Einstellungen.
// Bewusst „Kernziel“ statt „Ziel“, weil „Ziel“ schon bei Übungen und im Aufschlagtraining verwendet wird.
export interface CoreGoal {
  id: string;
  /** [C8] Sportart (stabile ID aus C1) – Kernziele sind wie Pläne/Übungen je Sportart getrennt. */
  sportId: SportId;
  text: string;
  /** [C8] Optionales Zieldatum „JJJJ-MM-TT“. */
  dueDate: string | null;
  achieved: boolean;
  createdAt: string;
}

// [C11] Ein Satz einer Kraftübung. weightKg = 0 bedeutet Körpergewicht.
export interface StrengthSet {
  reps: number;
  weightKg: number;
}

// [C11] Vorlage einer Gym-Übung – eigene Werte je Satz (gleiche Sätze oder Pyramide) und eine Satzpause.
export interface StrengthSpec {
  sets: StrengthSet[];
  restSeconds: number;
}

// [C11] Abschluss-Eintrag einer ausgeführten Übung. Grundlage für den Flammenstreak und die Statistiken in C14
// („erhöht sich, wenn eine Übung beendet wird“). Bei Gym mit den tatsächlich trainierten Sätzen/Gewichten.
export interface ExerciseLogEntry {
  id: string;
  exerciseId: string;
  sportId: SportId;
  planId: string | null;
  completedAt: string;
  sets: StrengthSet[] | null;
}

// [C12] Gespeicherter Stoppuhr-Wert – je Sportart höchstens 10, mit Namen (z. B. „Sprint 30 m“).
export interface StopwatchValue {
  id: string;
  sportId: SportId;
  name: string;
  /** Gemessene Zeit in Millisekunden; angezeigt auf Hundertstel. */
  ms: number;
  recordedAt: string;
}

// [C13] Notiz zu einer Übung in einem Plan, geschrieben während der Ausführung. Mehrere Notizen je Übung bilden einen
// Verlauf mit Datum (Abstimmung im Team); angezeigt im Plandetail.
export interface ExerciseNote {
  id: string;
  planId: string;
  exerciseId: string;
  sportId: SportId;
  text: string;
  createdAt: string;
  /** [C13] Zuletzt im Plandetail bearbeitet (sonst null). */
  updatedAt: string | null;
}
