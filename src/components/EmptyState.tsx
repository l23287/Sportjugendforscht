// ====================================================================================================
// Dateiname: EmptyState.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Platzhalter für leere Listen: Symbol, Titel, Text und optional ein Button.
// Erklärung: Eine leere Seite wirkt schnell wie ein Fehler. Deshalb zeigt dieser Baustein ein
//            Symbol, einen Text und auf Wunsch einen Knopf, z. B. wenn es noch keine Übungen gibt.
//            Die Texte kommen von der Seite, die ihn benutzt.
// ====================================================================================================

// [Basis] Typ für beliebigen anzeigbaren Inhalt.
import type { ReactNode } from 'react';

// [Basis] Eingaben des Bausteins.
interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

// [Basis] Baustein für den Platzhalter.
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
      {/* [Basis] Symbol in grauer Kachel. */}
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-muted">
        {icon}
      </div>
      {/* [Basis] Titel, optionaler Text und optionaler Button. */}
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-1 max-w-xs text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
