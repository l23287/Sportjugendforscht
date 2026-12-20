// ====================================================================================================
// Dateiname: MobileTopBar.tsx (Ordner: src/components)
// Chunks:    Basis · C2a
// Aufgabe:   Kopfzeile am Handy: Logo, App-Name und Sportart-Anzeige.
// Erklärung: Die Kopfzeile auf dem Handy. Sie zeigt links das Logo und rechts die gewählte
//            Sportart. Am Computer wird sie ausgeblendet, dort gibt es die Seitenleiste.
// ====================================================================================================

// [Basis · C2a] Logo und Sportart-Anzeige einbinden.
import { TrainerProMark } from './Logo';
// [C2a] Sportart-Anzeige oben rechts in eigene Komponente ausgelagert (gemeinsam mit Desktop).
import { SportPill } from './SportPill';

// [Basis] Kopfzeile, am Computer ausgeblendet (md:hidden).
export function MobileTopBar() {
  return (
    <header className="flex items-center gap-3 px-4 pt-4 pb-2 md:hidden">
      {/* [Basis] Logo-Kachel. */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white">
        <TrainerProMark mono className="h-5 w-auto" />
      </div>
      {/* [Basis · C2a] App-Name. */}
      <p className="font-display text-base font-extrabold leading-none text-ink">TrainerPro</p>
      {/* [C2] Sporticon oben rechts mit Umrandung in der Farbe der Sportart. */}
      {/* [C2a] Jetzt über die gemeinsame Komponente SportPill. */}
      <SportPill className="ml-auto" />
    </header>
  );
}
