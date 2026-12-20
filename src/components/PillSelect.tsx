// ====================================================================================================
// Dateiname: PillSelect.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Auswahl aus wenigen Möglichkeiten als Reihe runder Knöpfe (z. B. Wiederholung, Länge,
//            Platzierung).
// Erklärung: Wenn es nur wenige Möglichkeiten gibt, sind Knöpfe nebeneinander einfacher als eine
//            Aufklappliste. Der Baustein bekommt die Möglichkeiten und den gewählten Wert. Bei
//            einem Klick meldet er die neue Auswahl an die Seite zurück.
// ====================================================================================================

// [Basis] Gemeinsames Aussehen der Beschriftung.
import { labelClass } from '../lib/formStyles';

// [Basis] Eingaben: Beschriftung, Möglichkeiten, aktueller Wert, Rückmeldung bei Auswahl.
interface PillSelectProps<T extends string> {
  label: string;
  options: T[];
  value: T | null;
  onChange: (value: T) => void;
}

// [Basis] Baustein für die Auswahl.
export function PillSelect<T extends string>({ label, options, value, onChange }: PillSelectProps<T>) {
  return (
    <div>
      {/* [Basis] Beschriftung über den Knöpfen. */}
      <p className={labelClass}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {/* [Basis] Ein Knopf je Möglichkeit; der gewählte bekommt den blauen Verlauf. */}
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={value === option}
            className={`h-11 rounded-2xl border px-5 text-sm font-semibold transition ${
              value === option
                ? 'border-transparent bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_8px_18px_rgba(37,99,235,0.3)]'
                : 'border-border bg-bg-soft text-muted hover:text-ink'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
