// ====================================================================================================
// Datei: src/components/AppShell.tsx
// Zweck: Grundgerüst jeder App-Seite: Hintergrund, Menü, Kopfzeile, Inhaltsbereich.
// Chunks in dieser Datei: Basis · C2a · Nachtrag
// ====================================================================================================

// [Basis · C2a] Platzhalter für die jeweilige Seite und die Rahmen-Bausteine.
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { MobileTopBar } from './MobileTopBar';
import { BlobBackground } from './BlobBackground';
// [C2a] Sportart-Anzeige oben rechts auch am Desktop.
import { SportPill } from './SportPill';

// [Basis] Am Computer nebeneinander (Seitenleiste + Inhalt), am Handy untereinander.
export function AppShell() {
  return (
    <div className="relative min-h-dvh md:flex">
      {/* [Basis] Hintergrund und Seitenleiste (nur Computer). */}
      <BlobBackground />
      <Sidebar />
      <div className="min-w-0 flex-1">
        {/* [Basis · C2a · Nachtrag] Kopfzeile am Handy. */}
        <MobileTopBar />
        {/* [C2a] Desktop-Kopfzeile mit Sporticon oben rechts (am Handy übernimmt das die MobileTopBar). */}
        <header className="mx-auto hidden max-w-6xl justify-end px-8 pt-6 md:flex">
          <SportPill />
        </header>
        {/* [C2a] Oberer Abstand am Desktop von pt-8 auf pt-2 reduziert, da die Kopfzeile darüber liegt. */}
        <main className="mx-auto max-w-6xl px-4 pt-2 pb-32 md:px-8 md:pb-12 md:pt-2">
          {/* [Basis] Hier erscheint die Seite der aktuellen Adresse (z. B. Kalender). */}
          <Outlet />
        </main>
      </div>
      {/* [Basis] Untere Menüleiste am Handy. */}
      <MobileBottomNav />
    </div>
  );
}
