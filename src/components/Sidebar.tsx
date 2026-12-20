// ====================================================================================================
// Dateiname: Sidebar.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Seitenleiste mit Logo und Menü am Computer (am Handy ausgeblendet).
// Erklärung: Das Menü am linken Rand, sichtbar am Computer. Die Menüpunkte kommen aus lib/nav.ts.
//            Der Punkt der gerade geöffneten Seite wird blau hervorgehoben.
// ====================================================================================================

// [Basis] Router-Link, Menüpunkte und Logo.
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../lib/nav';
import { TrainerProMark } from './Logo';

// [C2a] Sporticon wird nicht mehr unter dem Logo angezeigt, sondern oben rechts (siehe AppShell/SportPill).
export function Sidebar() {
  return (
    <aside className="hidden shrink-0 py-6 pl-6 md:block md:w-64 lg:w-72">
      <div className="sticky top-6 flex h-[calc(100dvh-3rem)] flex-col gap-8 rounded-3xl border border-border bg-surface p-5">
        {/* [Basis] Logo-Kachel und App-Name. */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_8px_20px_rgba(37,99,235,0.35)]">
            <TrainerProMark mono className="h-6 w-auto" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold leading-none text-ink">TrainerPro</p>
            {/* [C2a] Sportart-Zeile unter dem Logo entfernt – das Sporticon sitzt jetzt oben rechts. */}
          </div>
        </div>

        {/* [Basis] Menüpunkte; der aktive wird blau hervorgehoben. */}
        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex h-12 items-center gap-3 rounded-2xl px-4 font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)]'
                    : 'text-muted hover:bg-surface-2 hover:text-ink'
                }`
              }
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* [Basis] Fußzeile der Seitenleiste. */}
        <p className="text-xs text-muted-2">TrainerPro · Trainingsplanung</p>
      </div>
    </aside>
  );
}
