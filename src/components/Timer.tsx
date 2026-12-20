// ====================================================================================================
// Dateiname: Timer.tsx (Ordner: src/components)
// Chunks:    Basis · C4 · C11 · C13 · C14
// Aufgabe:   Countdown-Timer für eine Übung (Vollbild-Dialog) mit Pause, Neustart, „Als erledigt“
//            und Notiz.
// Erklärung: Der Timer startet mit der Dauer der Übung und zieht jede Sekunde eins ab. Der Ring
//            zeigt, wie viel Zeit noch übrig ist. Bei 0 wird die Übung als erledigt ins Protokoll
//            geschrieben. Für Kraftübungen mit Sätzen gibt es stattdessen StrengthSession.tsx.
// ====================================================================================================

// [C4 · C11 · C14] React-Bausteine und Symbole.
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, X } from 'lucide-react';
// [C4] formatDuration für die Gesamtdauer in Uhrform.
import { formatCountdown, formatDuration } from '../lib/time';
// [Basis · C11 · C13] App-Daten (für das Protokoll).
import { useAppData } from '../context/AppDataContext';
// [C13] Notiz während der Ausführung (wird bei jedem Schließen automatisch gespeichert).
import { useExecutionNote } from '../hooks/useExecutionNote';
import { ExecutionNote } from './ExecutionNote';
import type { Exercise } from '../types';

// [Basis · C11] Eingaben: Übung, Plan und Schließen-Funktion.
interface TimerProps {
  exercise: Exercise;
  /** [C11] Plan, aus dem die Übung gestartet wurde (für das Protokoll). */
  planId?: string | null;
  onClose: () => void;
}

// [C11 · C13] Der Timer.
export function Timer({ exercise, planId = null, onClose }: TimerProps) {
  // [C11] Abgelaufene Übung als beendet protokollieren – Grundlage für den Flammenstreak (C14).
  const { logExerciseCompleted } = useAppData();
  // [C13] Notiz-Entwurf; handleClose speichert ihn auf JEDEM Schließweg, bevor der Dialog schließt.
  const note = useExecutionNote(planId, exercise.id);
  // [C4 · C13] Schließen: Notiz speichern, dann Dialog zu.
  const handleClose = () => {
    note.save();
    onClose();
  };
  // [C13] Escape am Fenster ruft immer die AKTUELLE Schließ-Funktion (mit aktuellem Notiz-Entwurf) auf,
  //      ohne die Tastatur-Abfrage bei jedem Neuzeichnen neu anzumelden.
  const closeRef = useRef(handleClose);
  useEffect(() => {
    closeRef.current = handleClose;
  });
  // [C4] Dauer liegt bereits sekundengenau vor (vorher Minuten × 60).
  const totalSeconds = exercise.durationSeconds;
  // [Basis] Restzeit in Sekunden und ob der Timer läuft.
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(true);

  // [Basis] Neue Übung → Timer zurücksetzen und starten.
  useEffect(() => {
    setRemaining(totalSeconds);
    setRunning(true);
  }, [exercise.id, totalSeconds]);

  // [Basis] Jede Sekunde herunterzählen; bei 0 anhalten.
  useEffect(() => {
    if (!running) return undefined;
    const intervalId = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [running]);

  // [Basis · C11 · C13] Escape schließt den Timer.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeRef.current();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isDone = remaining === 0;

  // [C11] Genau ein Eintrag pro abgelaufenem Durchlauf (nach „Neu starten“ wieder möglich). Die Merk-Variable
  //      verhindert Doppeleinträge, wenn sich andere Abhängigkeiten ändern.
  const loggedRun = useRef(false);
  useEffect(() => {
    if (!isDone) {
      loggedRun.current = false;
      return;
    }
    if (!loggedRun.current && totalSeconds > 0) {
      loggedRun.current = true;
      logExerciseCompleted(exercise.id, planId, null);
    }
  }, [isDone, totalSeconds, exercise.id, planId, logExerciseCompleted]);
  // [Basis] Fortschritt (0–1) und Umfang des Kreises für den Ring.
  const progress = totalSeconds === 0 ? 1 : 1 - remaining / totalSeconds;
  const circumference = 2 * Math.PI * 45;

  return (
    // [Basis · C13] Dunkler Hintergrund; Klick daneben schließt.
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={handleClose}
      role="presentation"
    >
      {/* [Basis] Dialogkarte (Klicks darin schließen nicht). */}
      <div
        className="relative w-full max-w-sm rounded-3xl border border-border bg-surface p-8 text-center"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Timer für ${exercise.name}`}
      >
        {/* [Basis · C13] Schließen-Kreuz. */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Schließen"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg-soft text-muted transition hover:text-ink"
        >
          <X size={16} />
        </button>

        {/* [Basis] Name der Übung. */}
        <p className="text-sm font-medium text-muted-2">Übung</p>
        <h3 className="mt-1 px-6 font-display text-xl font-bold text-ink">{exercise.name}</h3>

        {/* [Basis] Fortschrittsring mit Restzeit in der Mitte. */}
        <div className="relative mx-auto my-8 flex h-56 w-56 items-center justify-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-surface-2)" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={isDone ? 'var(--color-accent)' : 'url(#timer-gradient)'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
            <defs>
              <linearGradient id="timer-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" />
                <stop offset="100%" stopColor="var(--color-primary-dark)" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-4xl font-extrabold tabular-nums text-ink">
            {formatCountdown(remaining)}
          </span>
        </div>

        {/* [Basis · C4] Fertig-Meldung oder Gesamtdauer. */}
        {isDone ? (
          <p className="mb-6 font-semibold text-accent">Übung abgeschlossen! 🎉</p>
        ) : (
          <p className="mb-6 text-sm text-muted">Gesamtdauer: {formatDuration(exercise.durationSeconds) /* C4 */}</p>
        )}

        {/* [Basis · C13 · C14] Neu starten bzw. Pause/Fortsetzen, daneben Schließen. */}
        <div className="flex gap-3">
          {isDone ? (
            <button
              type="button"
              onClick={() => {
                setRemaining(totalSeconds);
                setRunning(true);
              }}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-primary to-primary-dark font-semibold text-white shadow-[0_10px_25px_rgba(37,99,235,0.35)] transition hover:brightness-110"
            >
              <RotateCcw size={18} />
              Neu starten
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setRunning((prev) => !prev)}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-primary to-primary-dark font-semibold text-white shadow-[0_10px_25px_rgba(37,99,235,0.35)] transition hover:brightness-110"
            >
              {running ? <Pause size={18} /> : <Play size={18} />}
              {running ? 'Pause' : 'Fortsetzen'}
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            className="h-14 flex-1 rounded-2xl border border-border font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
          >
            Schließen
          </button>
        </div>

        {/* [C13] Notiz zur Übung – erscheint später im Plandetail.
            C14: Davor „Als erledigt markieren“ in derselben Reihe – im Training endet eine Übung oft vor dem Countdown.
            Setzt den Timer auf 0; dadurch wird die Übung genau wie bei Ablauf einmal protokolliert (zählt für den Streak). */}
        <ExecutionNote
          note={note}
          leading={
            !isDone && (
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRemaining(0);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-bg-soft px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
              >
                <CheckCircle2 size={16} className="text-accent" aria-hidden="true" />
                Als erledigt
              </button>
            )
          }
        />
      </div>
    </div>
  );
}
