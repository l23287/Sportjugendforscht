// ====================================================================================================
// Dateiname: RouteGuards.tsx (Ordner: src/components)
// Chunks:    Basis · C3 · C10
// Aufgabe:   Weichen beim Aufruf einer Adresse: Einführung zuerst, Startadresse, Schutz des
//            Aufschlagtrainings.
// Erklärung: Diese Bausteine sind wie Türsteher. Bevor eine Seite erscheint, prüfen sie eine
//            Bedingung, z. B. ob die Einführung schon gesehen wurde. Ist die Bedingung nicht
//            erfüllt, leiten sie auf eine andere Seite um.
// ====================================================================================================

// [Basis · C3 · C10] Typen, Router-Weiterleitung, Einführungs-Status und Sportart-Prüfung.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { hasSeenOnboarding } from '../lib/onboarding';
// [C3] Für den Sportart-Schutz des Aufschlagtrainings.
import { useSport } from '../context/SportContext';
import { hasServeTraining } from '../lib/sport';

// [C10] Einführung für JEDEN Einstieg in die App – nicht nur über die Startadresse „/“. Wer direkt z. B. /kalender
// öffnet und die (neue) Einführung noch nicht gesehen hat, landet erst dort und danach auf der gewünschten Seite.
export function RequireOnboarding({ children }: { children: ReactNode }) {
  // [C10] Einführung noch nicht gesehen → dorthin umleiten und die gewünschte Adresse merken.
  const location = useLocation();
  if (!hasSeenOnboarding()) {
    return <Navigate to="/onboarding" replace state={{ from: location.pathname + location.search + location.hash }} />;
  }
  // [C10] Sonst die gewünschte Seite anzeigen.
  return <>{children}</>;
}

// [Basis · C3] Startadresse „/“: zur Einführung oder direkt zu den Plänen.
export function RootRedirect() {
  return <Navigate to={hasSeenOnboarding() ? '/plaene' : '/onboarding'} replace />;
}

// [C3] Schutz der Aufschlagtraining-Route. Nicht nur der Reiter wird ausgeblendet – auch ein direkter Aufruf
// (Lesezeichen, alte Adresse) führt bei anderen Sportarten zurück in den Übungsbereich.
// Gespeicherte Sessions (auch eine laufende) bleiben dabei unangetastet und sind nach dem Zurückwechseln
// zu Tischtennis wieder da.
export function ServeTrainingGuard({ children }: { children: ReactNode }) {
  // [C3] Nur bei Tischtennis anzeigen, sonst zurück in den Übungsbereich.
  const { sport } = useSport();
  if (!hasServeTraining(sport)) return <Navigate to="/uebungen" replace />;
  return <>{children}</>;
}
