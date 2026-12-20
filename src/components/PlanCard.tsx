// ====================================================================================================
// Dateiname: PlanCard.tsx (Ordner: src/components)
// Chunks:    Basis · C4 · C6a · C7 · C9 · C17
// Aufgabe:   Karte eines Trainingsplans in der Pläne-Übersicht: Status, Name, Kennzahlen und
//            Aktionen.
// Erklärung: Die Karte zeigt einen Plan in Kurzform. Im Plan stehen nur die IDs der Übungen,
//            deshalb sucht die Karte die echten Übungen dazu und zählt ihre Dauer zusammen. Klicks
//            auf Bearbeiten, Duplizieren oder Löschen meldet sie an die Startseite.
// ====================================================================================================

// [Basis · C17] Link zur Detailseite und Symbole.
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, Copy, ListChecks, Pencil, Repeat, Trash2, Users } from 'lucide-react';
// [Basis · C6a · C7 · C9] Datentypen und Formatierung der Dauer.
import type { Exercise, TrainingPlan } from '../types';
import { formatDuration } from '../lib/time';
// [C6a] Status „Heute / Ausstehend / Vergangen“ statt „Überfällig“.
import { getPlanSchedule } from '../lib/planStatus';
// [C7] Serien-Beschreibung.
import { describeRecurrence } from '../lib/recurrence';
// [C9] Schalter „Zielgruppe“.
import { useTrainerFeatures } from '../context/TrainerFeaturesContext';
// [Basis · C6a] Bausteine für Status-Abzeichen und Symbol-Knöpfe.
import { PlanStatusBadge } from './PlanStatusBadge';
import { IconButton } from './IconButton';

// [Basis · C17] Eingaben der Karte: Plan, alle Übungen und die Aktionen.
interface PlanCardProps {
  plan: TrainingPlan;
  exercises: Exercise[];
  onEdit: () => void;
  onDelete: () => void;
  /** [C17] Öffnet den Dialog „Plan duplizieren“. */
  onDuplicate: () => void;
}

// [C17] Die Plankarte.
export function PlanCard({ plan, exercises, onEdit, onDelete, onDuplicate }: PlanCardProps) {
  // [Basis · C4 · C7 · C9] Übungs-IDs des Plans in echte Übungen umwandeln; gelöschte fallen weg.
  const planExercises = plan.exerciseIds
    .map((exerciseId) => exercises.find((e) => e.id === exerciseId))
    .filter((e): e is Exercise => Boolean(e));
  // [C4] Summe in Sekunden, erst danach formatieren.
  const totalSeconds = planExercises.reduce((sum, e) => sum + e.durationSeconds, 0);
  // [C7] Bei Serien zählt der nächste (bzw. letzte) Termin – nicht das Startdatum.
  const schedule = getPlanSchedule(plan);
  const { features } = useTrainerFeatures();
  const status = schedule?.status ?? null;

  // [Basis · C6a] Kartenrahmen; Rahmenfarbe hängt vom Status ab.
  return (
    <div
      className={`flex flex-col gap-4 rounded-3xl border bg-surface p-5 ${
        // [C6a] Pläne des Tages heben sich mit Akzent-Rahmen hervor; vergangene sind neutral (nicht mehr rot).
        status === 'heute' ? 'border-accent/60' : 'border-border'
      }`}
    >
      {/* [Basis · C7] Kopfzeile: Plansymbol links, Status rechts. */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_8px_18px_rgba(37,99,235,0.3)]">
          <ClipboardList size={22} />
        </div>
        {/* [C6a] Status-Badge mit Datum (ersetzt das rote Datum bei überfälligen Plänen). */}
        {/* [C7] Datum = nächster Termin der Serie, plus Uhrzeit. */}
        {schedule && <PlanStatusBadge status={schedule.status} date={schedule.date} time={plan.time} />}
      </div>

      {/* [Basis] Name und Beschreibung (höchstens zwei Zeilen). */}
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-display text-lg font-bold text-ink">{plan.name}</h3>
        {plan.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{plan.description}</p>}
      </div>

      {/* [Basis · C4 · C7 · C9] Kennzahlen: Anzahl Übungen, Gesamtdauer, Zielgruppe, Wiederholung. */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-2">
        <span className="inline-flex items-center gap-1">
          <ListChecks size={14} /> {planExercises.length} Übungen
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={14} /> {formatDuration(totalSeconds)}
        </span>
        {/* [C9] Zielgruppe nur, wenn die Trainer-Funktion eingeschaltet ist. */}
        {features.targetGroup && plan.targetGroup && (
          <span className="inline-flex items-center gap-1">
            <Users size={14} /> {plan.targetGroup}
          </span>
        )}
        {/* [C7] Wiederholung in derselben Meta-Zeile wie Übungen/Dauer/Zielgruppe. */}
        {plan.recurrence && (
          <span className="inline-flex items-center gap-1">
            <Repeat size={14} /> {describeRecurrence(plan.recurrence, plan.date)}
          </span>
        )}
      </div>

      {/* [Basis · C17] Aktionen: Anzeigen, Bearbeiten, Duplizieren, Löschen. */}
      <div className="mt-1 flex items-center gap-2">
        <Link
          to={`/plaene/${plan.id}`}
          className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-sm font-semibold text-white transition hover:brightness-110"
        >
          Anzeigen
        </Link>
        <IconButton icon={<Pencil size={16} />} label="Plan bearbeiten" onClick={onEdit} />
        {/* [C17] Duplizieren zwischen Bearbeiten und Löschen – Löschen bleibt immer ganz rechts. */}
        <IconButton icon={<Copy size={16} />} label="Plan duplizieren" onClick={onDuplicate} />
        <IconButton icon={<Trash2 size={16} />} label="Plan löschen" onClick={onDelete} />
      </div>
    </div>
  );
}
