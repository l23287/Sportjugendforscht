// ====================================================================================================
// Dateiname: nav.ts (Ordner: src/lib)
// Chunks:    Basis · C6 · C6a
// Aufgabe:   Menüpunkte der Hauptnavigation, gemeinsam genutzt von Seitenleiste (Computer) und
//            unterer Leiste (Handy).
// Erklärung: Eine einfache Liste der Menüpunkte mit Adresse, Name und Symbol. Das Menü am Computer
//            und das am Handy lesen beide diese Liste. Ein neuer Menüpunkt muss deshalb nur hier
//            eingetragen werden.
// ====================================================================================================

// [Basis · C6] Symbole für die Menüpunkte.
// [C6] CalendarDays für den neuen Menüpunkt „Kalender“.
import { BarChart3, CalendarDays, ClipboardList, Dumbbell, Settings } from 'lucide-react';
import type { ComponentType } from 'react';

// [Basis] Aufbau eines Menüpunkts: Adresse, Beschriftung, Symbol.
export interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

// [Basis · C6a] Die Menüpunkte in ihrer Reihenfolge.
export const NAV_ITEMS: NavItem[] = [
  { to: '/plaene', label: 'Trainingspläne', icon: ClipboardList },
  { to: '/uebungen', label: 'Übungen', icon: Dumbbell },
  // [C6] Kalender als eigener Menüpunkt.
  // [C6a] Position rechts neben bzw. unter „Übungen“ (vorher direkt nach „Trainingspläne“).
  { to: '/kalender', label: 'Kalender', icon: CalendarDays },
  { to: '/statistiken', label: 'Statistiken', icon: BarChart3 },
  // [C3] Eigener Menüpunkt „Aufschlagtraining“ entfernt – das Aufschlagtraining ist jetzt ein Reiter im
  // Übungsbereich (/uebungen/aufschlagtraining) und nur bei Tischtennis sichtbar.
  { to: '/einstellungen', label: 'Einstellungen', icon: Settings },
];
