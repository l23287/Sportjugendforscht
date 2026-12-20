// ====================================================================================================
// Dateiname: StrengthSummary.tsx (Ordner: src/components)
// Chunks:    C11
// Aufgabe:   Kurzbeschreibung der Sätze einer Gym-Übung, z. B. „3 Sätze · 8–12 Wdh. · 30–40 kg“.
// Erklärung: Zeigt die Sätze einer Kraftübung als kurze Zeile an. Den Text dafür baut
//            lib/strength.ts. Dieser Baustein sorgt nur dafür, dass die Zeile auf dem Handy an
//            einer passenden Stelle umbricht.
// ====================================================================================================

// [C11] Kurzbeschreibung der Sätze („3 Sätze · 8–12 Wdh. · 30–40 kg · Pause 1:30 Min.“) als gemeinsamer Baustein für
// Übungskarte und Plandetail. Jeder Teil bleibt zusammen (kein Umbruch mitten in „30–40 kg“), umbrochen wird nur
// zwischen den Teilen; das Symbol schrumpft nicht (im Handy-Test gefunden).
// [C11] React-Fragment, Symbol, Datentyp und Textaufbereitung.
import { Fragment } from 'react';
import { Layers } from 'lucide-react';
import type { StrengthSpec } from '../types';
import { summarizeStrength } from '../lib/strength';

// [C11] Text in Teile zerlegen, damit nur zwischen den Teilen umbrochen wird.
export function StrengthSummary({ spec, className = '' }: { spec: StrengthSpec; className?: string }) {
  const parts = summarizeStrength(spec).split(' · ');
  return (
    <span className={`inline-flex items-start gap-1 text-xs text-muted-2 ${className}`}>
      {/* [C11] Symbol für Sätze. */}
      <Layers size={13} className="mt-px shrink-0" aria-hidden="true" />
      <span>
        {/* Teil + „ ·“ bleiben zusammen; das Leerzeichen danach steht AUSSERHALB → dort darf umbrochen werden. */}
        {parts.map((part, i) => (
          <Fragment key={i}>
            <span className="whitespace-nowrap">
              {part}
              {i < parts.length - 1 && ' ·'}
            </span>
            {i < parts.length - 1 && ' '}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
