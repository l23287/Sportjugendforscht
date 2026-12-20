// ====================================================================================================
// Dateiname: IconButton.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Runder Knopf nur mit Symbol (z. B. Bearbeiten, Löschen).
// Erklärung: Ein runder Knopf, auf dem nur ein Symbol ist. Weil dort kein Text steht, muss man
//            immer eine Beschriftung mitgeben. Sie erscheint beim Darüberfahren und wird von
//            Vorleseprogrammen gelesen.
// ====================================================================================================

// [Basis] Typen für Button-Eigenschaften und Inhalt.
import type { ButtonHTMLAttributes, ReactNode } from 'react';

// [Basis] Eingaben: Symbol, Beschriftung (für Tooltip und Screenreader), optional „aktiv“ und alle
// üblichen Button-Eigenschaften.
interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  active?: boolean;
}

// [Basis] Baustein für den Knopf; aktiv = blauer Verlauf, sonst neutral.
export function IconButton({ icon, label, active, className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition shrink-0 ${
        active
          ? 'bg-gradient-to-br from-primary to-primary-dark border-transparent text-white'
          : 'bg-surface border-border text-ink hover:bg-surface-2'
      } ${className}`}
      {...rest}
    >
      {icon}
    </button>
  );
}
