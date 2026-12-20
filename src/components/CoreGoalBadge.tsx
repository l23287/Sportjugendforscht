// ====================================================================================================
// Dateiname: CoreGoalBadge.tsx (Ordner: src/components)
// Chunks:    C8
// Aufgabe:   Abzeichen an einem Kernziel: „Erreicht“ oder das Zieldatum.
// Erklärung: Das kleine Schild neben einem Kernziel. Ist das Ziel geschafft, steht dort „Erreicht“,
//            sonst das Zieldatum. Ohne Datum wird nichts angezeigt.
// ====================================================================================================

// [C8] Badge für ein Kernziel – „Erreicht“ oder das Zieldatum in den Statusfarben aus C6a
// (heute = Akzent, ausstehend = Primär, vergangen = neutral grau – bewusst nicht rot, wie bei den Plänen).
// [C8] Symbole, Datentyp und Hilfsfunktionen für Status und Datum.
import { Calendar, Check } from 'lucide-react';
import type { CoreGoal } from '../types';
import { PLAN_STATUS_META, getPlanStatus } from '../lib/planStatus';
import { formatDate } from '../lib/time';

// [C8] Baustein für das Abzeichen.
export function CoreGoalBadge({ goal }: { goal: CoreGoal }) {
  // [C8] Gemeinsame Grundform des Abzeichens.
  const base = 'inline-flex items-center gap-1 rounded-2xl px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap';
  // [C8] Erreichte Ziele zeigen „Erreicht“.
  if (goal.achieved) {
    return (
      <span className={`${base} ${PLAN_STATUS_META.heute.badgeClass}`}>
        <Check size={12} aria-hidden="true" /> Erreicht
      </span>
    );
  }
  // [C8] Sonst das Zieldatum in der Statusfarbe; ohne Datum kein Abzeichen.
  const status = getPlanStatus(goal.dueDate);
  if (!status || !goal.dueDate) return null;
  return (
    <span className={`${base} ${PLAN_STATUS_META[status].badgeClass}`}>
      <Calendar size={12} aria-hidden="true" />
      {status === 'heute' ? 'Heute fällig' : `bis ${formatDate(goal.dueDate)}`}
    </span>
  );
}
