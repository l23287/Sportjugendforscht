// ====================================================================================================
// Dateiname: App.tsx (Ordner: src)
// Chunks:    Basis · C3 · C6 · C9 · C10 · C12
// Aufgabe:   Wurzel der App: Provider (Datenquellen) und alle Routen (Adressen → Seiten).
// Erklärung: Hier wird alles zusammengesteckt. Außen liegen die Provider: Das sind Datenquellen,
//            aus denen sich alle Seiten darin bedienen können. Dazwischen sitzt die
//            Passwort-Sperre. Innen steht die Liste der Routen, also welche Adresse welche Seite
//            zeigt (z. B. /kalender → Calendar.tsx).
// ====================================================================================================

// [Basis] Router-Bausteine.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
// [Basis · C9 · C12] App-Daten und aktive Sportart.
import { AppDataProvider } from './context/AppDataContext';
import { SportProvider } from './context/SportContext';
// [C9] Trainer-Funktionen (app-weit).
import { TrainerFeaturesProvider } from './context/TrainerFeaturesContext';
// [C12] Eine Stoppuhr für die ganze App (läuft bei Seitenwechsel weiter).
import { StopwatchProvider } from './context/StopwatchContext';
// [C12] Stoppuhr-Seite im Übungsbereich.
import { Stopwatch } from './pages/Stopwatch';
// [Basis · C10] Rahmen, Hinweis, Passwort-Sperre und Scroll-Verhalten.
import { AppShell } from './components/AppShell';
import { Disclaimer } from './components/Disclaimer';
import { SiteGate } from './components/SiteGate';
import { ScrollToTop } from './components/ScrollToTop';
// [C3] ServeTrainingGuard sperrt das Aufschlagtraining für andere Sportarten als Tischtennis.
// [C10] RequireOnboarding – Einführung vor jedem Einstieg in die App.
import { RequireOnboarding, RootRedirect, ServeTrainingGuard } from './components/RouteGuards';
// [Basis · C3 · C6] Alle Seiten der App.
import { Onboarding } from './pages/Onboarding';
import { PlansOverview } from './pages/PlansOverview';
import { PlanForm } from './pages/PlanForm';
import { PlanDetail } from './pages/PlanDetail';
import { Exercises } from './pages/Exercises';
// [C3] Übungsbereich mit Reitern.
import { ExercisesLayout } from './pages/ExercisesLayout';
import { Settings } from './pages/Settings';
import { Statistics } from './pages/Statistics';
import { ServeTraining } from './pages/ServeTraining';
// [C6] Kalender mit Monatsansicht.
import { Calendar } from './pages/Calendar';

// [Basis · C9 · C12] Aufbau von außen nach innen: Sportart → Passwort-Sperre → Daten → Funktionen →
// Stoppuhr → Router.
export default function App() {
  return (
    <SportProvider>
      <SiteGate>
        <AppDataProvider>
          {/* [C9] Schalter für Zielgruppe/Schwierigkeitsgrad – für alle Seiten verfügbar. */}
          <TrainerFeaturesProvider>
          <StopwatchProvider>
          <BrowserRouter>
            {/* [Basis] Beim Seitenwechsel nach oben scrollen. */}
            <ScrollToTop />
            <Routes>
              {/* [Basis · C10] Startadresse leitet passend weiter; Einführung ohne App-Rahmen. */}
              <Route path="/" element={<RootRedirect />} />
              <Route path="/onboarding" element={<Onboarding />} />

              {/* [C10] Alle App-Seiten setzen die (aktuelle) Einführung voraus. */}
              <Route
                element={
                  <RequireOnboarding>
                    <AppShell />
                  </RequireOnboarding>
                }
              >
                {/* [Basis · C3 · C6 · C12] Pläne: Übersicht, neu, Detail, bearbeiten. */}
                <Route path="/plaene" element={<PlansOverview />} />
                <Route path="/plaene/neu" element={<PlanForm />} />
                <Route path="/plaene/:id" element={<PlanDetail />} />
                <Route path="/plaene/:id/bearbeiten" element={<PlanForm />} />
                {/* [C3] Übungsbereich mit Reitern; Aufschlagtraining als Unterseite, nur für Tischtennis. */}
                <Route path="/uebungen" element={<ExercisesLayout />}>
                  <Route index element={<Exercises />} />
                  {/* [C12] Stoppuhr für alle Sportarten. */}
                  <Route path="stoppuhr" element={<Stopwatch />} />
                  <Route
                    path="aufschlagtraining"
                    element={
                      <ServeTrainingGuard>
                        <ServeTraining />
                      </ServeTrainingGuard>
                    }
                  />
                </Route>
                {/* [C6] Kalender */}
                <Route path="/kalender" element={<Calendar />} />
                {/* [Basis · C3] Statistiken. */}
                <Route path="/statistiken" element={<Statistics />} />
                {/* [C3] Alte Adresse bleibt für Lesezeichen erhalten und leitet in den Übungsbereich weiter. */}
                <Route path="/aufschlagtraining" element={<Navigate to="/uebungen/aufschlagtraining" replace />} />
                {/* [Basis] Einstellungen. */}
                <Route path="/einstellungen" element={<Settings />} />
              </Route>

              {/* [Basis · C9 · C12] Unbekannte Adresse → zurück zum Start. */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          </StopwatchProvider>
          </TrainerFeaturesProvider>
        </AppDataProvider>
      </SiteGate>
      {/* [Basis] Hinweis-Banner, unabhängig von der Sperre. */}
      <Disclaimer />
    </SportProvider>
  );
}
