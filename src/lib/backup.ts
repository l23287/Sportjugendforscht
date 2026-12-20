// ====================================================================================================
// Dateiname: backup.ts (Ordner: src/lib)
// Chunks:    C20
// Aufgabe:   Backup: alle Daten als JSON-Datei exportieren, Dateien prüfen und wiederherstellen,
//            Backup- Hinweis berechnen.
// Erklärung: Alle Daten liegen nur im Browser. Löscht jemand den Browser-Speicher, sind sie weg.
//            Deshalb kann man sie hier als Datei herunterladen und später wieder einlesen. Vor dem
//            Einlesen wird die Datei streng geprüft. Beim Wiederherstellen werden die aktuellen
//            Daten ersetzt, nicht ergänzt.
// ====================================================================================================

// [C20] Backup aller Daten als JSON-Datei – Export und Wiederherstellen (Abstimmung im Team).
// • Enthalten: alle Trainingsdaten und Einstellungen ALLER Sportarten. Nicht enthalten: Momentzustände des Geräts
//   (laufende Stoppuhr, weggeklickte Erinnerungen, „Einführung gesehen“, Datum des letzten Backups).
// • Kopf mit App-Name, Format-Version und Exportdatum – spätere Versionen erkennen alte Backups.
// • Wiederherstellen ERSETZT die aktuellen Daten. Die Datei wird vorher streng geprüft; danach lädt die App neu, damit die
//   bestehenden Migrationen/Prüfungen beim Laden (C4, C5, C7, C11 …) auch für das Backup greifen.
// • Alles bleibt auf dem Gerät – nichts wird hochgeladen.
// [C20] Speicher- und Datums-Helfer.
import { loadJSON, saveJSON } from './storage';
import { toDateKey } from './dateKey';

// [C20] Kennung und Format-Version im Dateikopf.
export const BACKUP_APP = 'TrainerPro';
export const BACKUP_FORMAT = 1;

/** [C20] Gespeicherte Schlüssel (ohne Präfix „trainerpro:“), die ins Backup gehören. */
export const BACKUP_KEYS = [
  'plans',
  'exercises',
  'exerciseLog',
  'exerciseNotes',
  'coreGoals',
  'serveSessions',
  'stopwatchValues',
  'customSports',
  'sportId',
  'trainerFeatures',
] as const;
// [C20] Typ eines Schlüssels; LIST_KEYS = alle Schlüssel, die Listen enthalten.
export type BackupKey = (typeof BACKUP_KEYS)[number];
const LIST_KEYS = BACKUP_KEYS.filter((k) => k !== 'sportId' && k !== 'trainerFeatures');

// [C20] Aufbau einer Backup-Datei.
export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: string;
  data: Partial<Record<BackupKey, unknown>>;
}

// [C20] Anzahl je Datenart.
export interface BackupCounts {
  sports: number;
  plans: number;
  exercises: number;
  log: number;
  notes: number;
  goals: number;
  serveSessions: number;
  stopwatch: number;
}

// [C20] Speicher-Schlüssel: letztes Backup und Hinweis nach Wiederherstellen.
const LAST_BACKUP_KEY = 'lastBackupAt';
const RESTORED_KEY = 'backupRestoredFrom';

// [C20] Hilfsfunktion: kein Array → leere Liste.
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** [C20] Anzahl je Datenart – für die Übersicht in den Einstellungen und im Bestätigungsdialog. */
export function countBackup(data: BackupFile['data']): BackupCounts {
  // [C20] Sportarten zählen, die in Plänen oder Übungen vorkommen.
  const sportIds = new Set<string>();
  for (const key of ['plans', 'exercises'] as const) {
    for (const item of arr(data[key])) {
      const id = (item as { sportId?: unknown }).sportId;
      if (typeof id === 'string') sportIds.add(id);
    }
  }
  return {
    sports: sportIds.size,
    plans: arr(data.plans).length,
    exercises: arr(data.exercises).length,
    log: arr(data.exerciseLog).length,
    notes: arr(data.exerciseNotes).length,
    goals: arr(data.coreGoals).length,
    serveSessions: arr(data.serveSessions).length,
    stopwatch: arr(data.stopwatchValues).length,
  };
}

/** [C20] Lesbare Aufzählung („3 Sportarten · 12 Pläne · …“) – nur Datenarten, die vorkommen. */
export function describeCounts(c: BackupCounts): string {
  const part = (n: number, one: string, many: string) => (n === 0 ? null : `${n} ${n === 1 ? one : many}`);
  const parts = [
    part(c.sports, 'Sportart', 'Sportarten'),
    part(c.plans, 'Plan', 'Pläne'),
    part(c.exercises, 'Übung', 'Übungen'),
    part(c.log, 'Trainingseintrag', 'Trainingseinträge'),
    part(c.notes, 'Notiz', 'Notizen'),
    part(c.goals, 'Kernziel', 'Kernziele'),
    part(c.serveSessions, 'Aufschlag-Session', 'Aufschlag-Sessions'),
    part(c.stopwatch, 'Stoppuhr-Wert', 'Stoppuhr-Werte'),
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'Noch keine Daten';
}

/** [C20] Aktuelle Daten aus dem Speicher als Backup-Objekt. */
export function createBackup(now: Date = new Date()): BackupFile {
  const data: BackupFile['data'] = {};
  for (const key of BACKUP_KEYS) {
    const value = loadJSON<unknown>(key, undefined);
    if (value !== undefined) data[key] = value;
  }
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), data };
}

// [C20] Dateiname mit Datum, z. B. TrainerPro-Backup_2026-12-19.json.
export const backupFileName = (now: Date = new Date()) => `TrainerPro-Backup_${toDateKey(now)}.json`;

/** [C20] Backup als Datei herunterladen und das Datum merken. */
export function downloadBackup(now: Date = new Date()): void {
  const backup = createBackup(now);
  // [C20] Datei im Browser erzeugen und über einen unsichtbaren Link herunterladen.
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = backupFileName(now);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  saveJSON(LAST_BACKUP_KEY, now.toISOString());
}

// [C20] Datum des letzten Backups (oder null).
export function lastBackupAt(): string | null {
  const v = loadJSON<unknown>(LAST_BACKUP_KEY, null);
  return typeof v === 'string' && !Number.isNaN(new Date(v).getTime()) ? v : null;
}

// [C20] Kleine Typ-Prüfungen.
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';

// Mindestform je Liste – was die App beim Laden ohne weitere Prüfung voraussetzt.
const ITEM_CHECKS: Partial<Record<BackupKey, (item: Record<string, unknown>) => boolean>> = {
  plans: (p) => isStr(p.id) && isStr(p.name) && Array.isArray(p.exerciseIds) && p.exerciseIds.every(isStr),
  exercises: (e) => isStr(e.id) && isStr(e.name),
  exerciseLog: (l) => isStr(l.exerciseId) && isStr(l.completedAt),
  serveSessions: (s) => isStr(s.id) && Array.isArray(s.attempts) && isStr(s.startedAt),
};

export type ParseResult = { ok: true; backup: BackupFile; counts: BackupCounts } | { ok: false; error: string };

/** [C20] Datei-Inhalt streng prüfen. Bei jedem Fehler wird NICHTS verändert. */
export function parseBackup(text: string): ParseResult {
  // [C20] Ist es überhaupt JSON?
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Diese Datei ist kein TrainerPro-Backup (kein gültiges JSON).' };
  }
  // [C20] Kopf prüfen: richtige App, nicht zu neue Version, gültiges Exportdatum.
  if (!isObj(raw) || raw.app !== BACKUP_APP || !isObj(raw.data)) {
    return { ok: false, error: 'Diese Datei ist kein TrainerPro-Backup.' };
  }
  if (typeof raw.format !== 'number' || raw.format > BACKUP_FORMAT) {
    return { ok: false, error: 'Dieses Backup stammt aus einer neueren TrainerPro-Version und kann hier nicht gelesen werden.' };
  }
  if (!isStr(raw.exportedAt) || Number.isNaN(new Date(raw.exportedAt).getTime())) {
    return { ok: false, error: 'Das Backup ist beschädigt (Exportdatum fehlt).' };
  }
  // [C20] Jede Datenart einzeln prüfen und übernehmen.
  const data: BackupFile['data'] = {};
  for (const key of BACKUP_KEYS) {
    const value = raw.data[key];
    if (value === undefined || value === null) continue;
    if ((LIST_KEYS as readonly string[]).includes(key)) {
      const check = ITEM_CHECKS[key];
      if (!Array.isArray(value) || !value.every((item) => isObj(item) && (!check || check(item)))) {
        return { ok: false, error: 'Das Backup ist beschädigt und wurde nicht eingelesen. Deine Daten sind unverändert.' };
      }
    } else if (key === 'sportId' && !isStr(value)) {
      return { ok: false, error: 'Das Backup ist beschädigt und wurde nicht eingelesen. Deine Daten sind unverändert.' };
    } else if (key === 'trainerFeatures' && !isObj(value)) {
      return { ok: false, error: 'Das Backup ist beschädigt und wurde nicht eingelesen. Deine Daten sind unverändert.' };
    }
    data[key] = value;
  }
  const backup: BackupFile = { app: BACKUP_APP, format: raw.format, exportedAt: raw.exportedAt, data };
  return { ok: true, backup, counts: countBackup(data) };
}

/**
 * [C20] Backup einspielen – ersetzt ALLE Daten (fehlende Datenarten werden geleert). Danach muss die App neu laden,
 * damit alle Bereiche die Daten über ihre üblichen Prüfungen/Migrationen einlesen.
 */
export function restoreBackup(backup: BackupFile): void {
  // [C20] Jede Datenart löschen und – falls im Backup – neu schreiben.
  for (const key of BACKUP_KEYS) {
    try {
      localStorage.removeItem(`trainerpro:${key}`);
    } catch {
      // Speicher nicht verfügbar – nichts zu tun.
    }
    const value = backup.data[key];
    if (value !== undefined) saveJSON(key, value);
  }
  // Momentzustände, die nicht mehr passen, zurücksetzen (laufende Stoppuhr, weggeklickte Erinnerungen).
  for (const key of ['stopwatch', 'reminderDismissed']) {
    try {
      localStorage.removeItem(`trainerpro:${key}`);
    } catch {
      // ignorieren
    }
  }
  saveJSON(RESTORED_KEY, backup.exportedAt);
}

/** [C20] Einmaliger Hinweis nach dem Neuladen („Backup vom … wiederhergestellt“). */
export function takeRestoredNotice(): string | null {
  const v = loadJSON<unknown>(RESTORED_KEY, null);
  if (v === null) return null;
  try {
    localStorage.removeItem(`trainerpro:${RESTORED_KEY}`);
  } catch {
    // ignorieren
  }
  return isStr(v) ? v : null;
}

/**
 * [C20] Backup-Hinweis auf der Startseite: nach 30 Tagen ohne Backup (oder seit den ersten Daten, wenn es noch keins
 * gibt). „Später“ verschiebt ihn um 7 Tage.
 */
export const BACKUP_REMINDER_DAYS = 30;
export const BACKUP_SNOOZE_DAYS = 7;
const SNOOZE_KEY = 'backupReminderSnoozedUntil';

/** Frühester Zeitpunkt, zu dem Daten angelegt wurden (Pläne, Übungen, Trainingsverlauf). */
export function firstDataAt(): number | null {
  let first: number | null = null;
  const consider = (iso: unknown) => {
    if (!isStr(iso)) return;
    const t = new Date(iso).getTime();
    if (!Number.isNaN(t) && (first === null || t < first)) first = t;
  };
  for (const item of arr(loadJSON<unknown>('plans', []))) consider((item as { createdAt?: unknown }).createdAt);
  for (const item of arr(loadJSON<unknown>('exercises', []))) consider((item as { createdAt?: unknown }).createdAt);
  for (const item of arr(loadJSON<unknown>('exerciseLog', []))) consider((item as { completedAt?: unknown }).completedAt);
  return first;
}

// [C20] Ist der Backup-Hinweis fällig? (nicht wenn „Später“ noch gilt)
export function backupReminderDue(now: Date = new Date()): { due: boolean; daysSince: number | null } {
  const snoozed = loadJSON<unknown>(SNOOZE_KEY, null);
  if (isStr(snoozed) && new Date(snoozed).getTime() > now.getTime()) return { due: false, daysSince: null };
  const last = lastBackupAt();
  const since = last ? new Date(last).getTime() : firstDataAt();
  if (since === null) return { due: false, daysSince: null };
  const days = Math.floor((now.getTime() - since) / 86_400_000);
  return { due: days >= BACKUP_REMINDER_DAYS, daysSince: last ? days : null };
}

// [C20] „Später“: Hinweis um 7 Tage verschieben.
export function snoozeBackupReminder(now: Date = new Date()): void {
  saveJSON(SNOOZE_KEY, new Date(now.getTime() + BACKUP_SNOOZE_DAYS * 86_400_000).toISOString());
}
