// ====================================================================================================
// Dateiname: StatTile.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Kennzahl-Kachel (z. B. in den Statistiken): Symbol, großer Wert, Beschriftung.
// Erklärung: Eine Kachel für eine einzelne Zahl, z. B. die Anzahl der Pläne. Sie bekommt Symbol,
//            Wert und Beschriftung fertig geliefert und rechnet nichts selbst.
// ====================================================================================================

// [Basis] Typ für beliebigen anzeigbaren Inhalt.
import type { ReactNode } from 'react';

// [Basis] Eingaben der Kachel.
interface StatTileProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}

// [Basis] Baustein für die Kachel.
export function StatTile({ icon, label, value }: StatTileProps) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border bg-surface p-5">
      {/* [Basis] Symbol. */}
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-accent">
        {icon}
      </div>
      {/* [Basis] Wert und Beschriftung. */}
      <div>
        <p className="font-display text-2xl font-extrabold text-ink break-words">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </div>
    </div>
  );
}
