// ====================================================================================================
// Dateiname: SearchInput.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Suchfeld mit Lupe und Knopf zum Leeren.
// Erklärung: Das Suchfeld zeigt nur die Eingabe an und meldet jeden Buchstaben an die Seite. Das
//            eigentliche Suchen macht die Seite selbst. Deshalb passt das Feld für Pläne, Übungen
//            und Sportarten.
// ====================================================================================================

// [Basis] Symbole Lupe und Kreuz.
import { Search, X } from 'lucide-react';

// [Basis] Eingaben: Suchtext, Rückmeldung bei Änderung, Platzhalter, zusätzliche Klassen.
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// [Basis] Baustein für das Suchfeld.
export function SearchInput({ value, onChange, placeholder = 'Suchen…', className = '' }: SearchInputProps) {
  return (
    <div
      className={`flex h-12 items-center gap-2 rounded-2xl border border-border bg-surface px-4 ${className}`}
    >
      {/* [Basis] Lupe und Eingabefeld. */}
      <Search size={18} className="shrink-0 text-muted-2" />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted-2"
      />
      {/* [Basis] Kreuz zum Leeren – nur, wenn etwas eingegeben ist. */}
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Suche löschen"
          className="shrink-0 text-muted-2 transition hover:text-ink"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
