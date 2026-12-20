// ====================================================================================================
// Dateiname: PlanStatusBadge.tsx (Ordner: src/components)
// Chunks:    C6a · C7
// Aufgabe:   Status-Abzeichen eines Plans: „Heute“, „Ausstehend“ oder „Vergangen“, optional mit
//            Datum und Uhrzeit.
// Erklärung: Das kleine Schild, das „Heute“, „Ausstehend“ oder „Vergangen“ anzeigt. Welcher Status
//            gilt und welche Farbe dazu gehört, steht in lib/planStatus.ts. Das Schild zeigt das
//            Ergebnis nur an.
// ====================================================================================================

// [C6a] Neue Komponente – einheitliches Status-Badge für Pläne mit Datum („Heute“ / „Ausstehend“ / „Vergangen“).
// Ersetzt die rote „Überfällig“-Markierung in Plankarte, Plandetail und Kalender.
// [C6a] Kalender-Symbol, Statusfarben und Datumsformatierung.
import { Calendar } from 'lucide-react';
import { PLAN_STATUS_META, type PlanStatus } from '../lib/planStatus';
import { formatDate } from '../lib/time';

// [C6a · C7] Eingaben: Status sowie optional Datum und Uhrzeit.
interface PlanStatusBadgeProps {
  status: PlanStatus;
  /** Optional: Datum im Badge anzeigen („Ausstehend · 20.11.2026“). */
  date?: string;
  /** [C7] Optional: Uhrzeit anhängen („Ausstehend · 20.11.2026 · 18:00“). */
  time?: string | null;
}

// [C6a · C7] Baustein für das Abzeichen; Farbe und Text kommen aus PLAN_STATUS_META.
export function PlanStatusBadge({ status, date, time }: PlanStatusBadgeProps) {
  const meta = PLAN_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-2xl px-3 py-1 text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
    >
      {/* [C6a · C7] Symbol, Statuswort, dann optional Datum und Uhrzeit. */}
      <Calendar size={12} aria-hidden="true" />
      {meta.label}
      {date && <span className="font-medium opacity-90">· {formatDate(date)}</span>}
      {time && <span className="font-medium tabular-nums opacity-90">· {time}</span>}
    </span>
  );
}
