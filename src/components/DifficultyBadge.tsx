// ====================================================================================================
// Dateiname: DifficultyBadge.tsx (Ordner: src/components)
// Chunks:    Basis · C9
// Aufgabe:   Abzeichen „Anfänger“ / „Fortgeschritten“ an Übungen.
// Erklärung: Das kleine Schild mit dem Schwierigkeitsgrad einer Übung. Ist die Funktion in den
//            Einstellungen ausgeschaltet oder kein Grad gewählt, zeigt der Baustein einfach nichts.
//            Weil er das selbst prüft, müssen die Seiten sich nicht darum kümmern.
// ====================================================================================================

// [Basis · C9] Typ des Schwierigkeitsgrads.
import type { Difficulty } from '../types';
// [C9] Badge respektiert den Schalter „Schwierigkeitsgrad“ zentral – alle Verwendungsstellen (Übungskarte, Übungspool,
// ausgewählte Übungen, Plandetail) blenden ihn dadurch automatisch aus.
import { useTrainerFeatures } from '../context/TrainerFeaturesContext';

// [C9] `difficulty` kann null sein („ohne Angabe“) – dann wird kein Badge angezeigt.
export function DifficultyBadge({ difficulty }: { difficulty: Difficulty | null }) {
  // [C9] Ausblenden, wenn der Schalter aus ist oder kein Grad gewählt ist.
  const { features } = useTrainerFeatures();
  if (!features.difficulty || !difficulty) return null;
  // [Basis] „Fortgeschritten“ blau hervorheben, „Anfänger“ grau.
  const isAdvanced = difficulty === 'Fortgeschritten';
  return (
    <span
      className={`inline-flex items-center rounded-2xl px-3 py-1 text-xs font-semibold whitespace-nowrap ${
        isAdvanced ? 'bg-primary-soft text-accent' : 'bg-surface-2 text-muted'
      }`}
    >
      {difficulty}
    </span>
  );
}
