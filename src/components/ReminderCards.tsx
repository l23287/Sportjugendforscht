// C19: Neue Komponente – Erinnerungen oben auf der Startseite (über alle Sportarten).
// Design: Farbe und Ton von „Heute“ (C6a, accent) – leicht getönte Karte mit feinem Rand, kein Rot, keine Animation,
// kein Ton. Sporticon mit dem dezenten Leuchten aus C15. Buttons wie überall: „Plan öffnen“ als runder Primär-Button,
// ✕ als kleiner runder Sekundär-Button. Am Handy rutscht „Plan öffnen“ in eine eigene, volle Zeile.
// Live: Die Zeit wird alle 30 s und beim Zurückwechseln zur App neu geprüft – die Karte erscheint/verschwindet von selbst.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlarmClock, CalendarCheck, ChevronRight, HardDriveDownload, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useSport } from '../context/SportContext';
import { SportBadge } from './SportBadge';
import { computeReminders, pruneDismissed, type DayPlan, type TimedReminder } from '../lib/reminders';
import { loadJSON, saveJSON } from '../lib/storage';
import { toDateKey } from '../lib/dateKey';
import type { Sport, SportId } from '../types';
// C20: Backup-Hinweis nach 30 Tagen ohne Backup.
import { backupReminderDue, snoozeBackupReminder } from '../lib/backup';

const DISMISSED_KEY = 'reminderDismissed';

/** C19: Aktuelle Zeit, die sich alle 30 s und beim Zurückkehren zur App aktualisiert. */
function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', tick);
    };
  }, [intervalMs]);
  return now;
}

const cardClass = 'flex flex-wrap items-center gap-3 rounded-3xl border border-accent/30 bg-accent/10 p-4 sm:flex-nowrap';
const iconClass = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-[#04263f]';
const closeClass =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:text-ink sm:order-last';

export function ReminderCards() {
  const { allPlans, allExerciseLog } = useAppData();
  const { sport, sports, setSport } = useSport();
  const navigate = useNavigate();
  const now = useNow();
  const [dismissed, setDismissed] = useState<string[]>(() =>
    pruneDismissed(loadJSON<string[]>(DISMISSED_KEY, []).filter((k) => typeof k === 'string'), toDateKey(new Date())),
  );
  useEffect(() => saveJSON(DISMISSED_KEY, dismissed), [dismissed]);

  const reminders = useMemo(
    () => computeReminders(allPlans, allExerciseLog, now, new Set(dismissed)),
    [allPlans, allExerciseLog, now, dismissed],
  );
  const dismiss = (key: string) => setDismissed((prev) => pruneDismissed([...prev, key], toDateKey(new Date())));
  const sportOf = (id: SportId) => sports.find((s) => s.id === id);
  // C19: Plan öffnen – gehört er zu einer anderen Sportart, wird zuerst dorthin gewechselt.
  const open = (planId: string, sportId: SportId) => {
    if (sportId !== sport.id) setSport(sportId);
    navigate(`/plaene/${planId}`);
  };

  // C20: Backup-Hinweis („Später“ verschiebt ihn um 7 Tage). Neu geprüft bei jedem Zeit-Takt.
  const [backupSnoozed, setBackupSnoozed] = useState(false);
  const backup = useMemo(() => backupReminderDue(now), [now]);
  const showBackup = backup.due && !backupSnoozed;

  if (reminders.timed.length === 0 && reminders.today.length === 0 && !showBackup) return null;
  // Für Screenreader nur beim Erscheinen ansagen – nicht bei jedem Minuten-Update.
  const announce = reminders.timed.map((r) => `Erinnerung: ${r.planName} um ${r.time}`).join('. ');

  return (
    <section aria-label="Erinnerungen" className="flex flex-col gap-3">
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {reminders.timed.map((r) => (
        <TimedCard key={r.key} reminder={r} sportName={sportOf(r.sportId)} onOpen={() => open(r.planId, r.sportId)} onDismiss={() => dismiss(r.key)} />
      ))}
      {reminders.today.length > 0 && (
        <DayCard plans={reminders.today} sportOf={sportOf} onOpen={open} onDismiss={() => dismiss(reminders.todayKey)} />
      )}
      {showBackup && (
        <BackupCard
          daysSince={backup.daysSince}
          onOpen={() => navigate('/einstellungen#backup')}
          onDismiss={() => {
            snoozeBackupReminder();
            setBackupSnoozed(true);
          }}
        />
      )}
    </section>
  );
}

function TimedCard({
  reminder,
  sportName,
  onOpen,
  onDismiss,
}: {
  reminder: TimedReminder;
  sportName: Sport | undefined;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  const soon = reminder.phase === 'soon';
  return (
    <div className={cardClass}>
      <span className={iconClass} aria-hidden="true">
        <AlarmClock size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{soon ? "Gleich geht's los" : 'Hat gerade begonnen'}</p>
        <p className="flex min-w-0 items-center gap-2 font-semibold text-ink">
          {sportName && <SportBadge sport={sportName} size="xs" />}
          <span className="truncate">{reminder.planName}</span>
        </p>
        <p className="text-sm text-muted">
          {reminder.time} Uhr ·{' '}
          <span className="whitespace-nowrap font-semibold text-ink">
            {soon ? `in ${reminder.minutes} Min.` : reminder.minutes === 0 ? 'gerade eben' : `seit ${reminder.minutes} Min.`}
          </span>
        </p>
      </div>
      <button type="button" onClick={onDismiss} aria-label={`Erinnerung an ${reminder.planName} ausblenden`} title="Ausblenden" className={closeClass}>
        <X size={16} />
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-primary to-primary-dark px-5 text-sm font-semibold text-white transition hover:brightness-110 sm:w-auto"
      >
        Plan öffnen
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

function DayCard({
  plans,
  sportOf,
  onOpen,
  onDismiss,
}: {
  plans: DayPlan[];
  sportOf: (id: SportId) => Sport | undefined;
  onOpen: (planId: string, sportId: SportId) => void;
  onDismiss: () => void;
}) {
  return (
    <div className={cardClass}>
      <span className={iconClass} aria-hidden="true">
        <CalendarCheck size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">Heute steht an</p>
        {/* C19: Allgemeiner Hinweis für heutige Pläne ohne Uhrzeit – jeder Plan als Chip zum Öffnen. */}
        <ul className="mt-1.5 flex flex-wrap gap-2">
          {plans.map((p) => {
            const s = sportOf(p.sportId);
            return (
              <li key={p.planId} className="min-w-0 max-w-full">
                <button
                  type="button"
                  onClick={() => onOpen(p.planId, p.sportId)}
                  className="flex h-9 max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm font-semibold text-ink transition hover:bg-surface-2"
                >
                  {s && <SportBadge sport={s} size="xs" />}
                  <span className="truncate">{p.planName}</span>
                  <ChevronRight size={14} className="shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <button type="button" onClick={onDismiss} aria-label="Hinweis für heute ausblenden" title="Ausblenden" className={`${closeClass} self-start sm:self-center`}>
        <X size={16} />
      </button>
    </div>
  );
}

// C20: Hinweis „Zeit für ein Backup“ – gleiche Kartenform wie die Erinnerungen, aber NEUTRAL (Fläche/Rand der App,
// Symbol in Primär-Blau), weil er nicht dringend ist. ✕ = „Später erinnern“ (in 7 Tagen).
function BackupCard({ daysSince, onOpen, onDismiss }: { daysSince: number | null; onOpen: () => void; onDismiss: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-border bg-surface p-4 sm:flex-nowrap">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-accent" aria-hidden="true">
        <HardDriveDownload size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-2">Zeit für ein Backup</p>
        {/* Kurz gehalten – am Handy ohne lange Umbrüche (im Test nachgebessert). */}
        <p className="font-semibold text-ink">{daysSince === null ? 'Noch kein Backup' : `Letztes Backup vor ${daysSince} Tagen`}</p>
        <p className="text-sm text-muted">Sichere deine Daten als Datei.</p>
      </div>
      <button type="button" onClick={onDismiss} aria-label="Später an das Backup erinnern" title="Später erinnern" className={closeClass}>
        <X size={16} />
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-br from-primary to-primary-dark px-5 text-sm font-semibold text-white transition hover:brightness-110 sm:w-auto"
      >
        Zum Backup
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
