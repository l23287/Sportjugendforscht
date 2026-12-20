// ====================================================================================================
// Dateiname: StreakBadge.tsx (Ordner: src/components)
// Chunks:    C14 · C14a
// Aufgabe:   Kleine Flamme mit der Zahl der Tage in Folge auf der Startseite; führt zur Statistik.
// Erklärung: Die kleine Flamme auf der Startseite. Sie zeigt, wie viele Tage in Folge man aktiv
//            war. Läuft eine Serie, ist sie orange, sonst grau. Ein Klick führt zur Statistik.
//            Gezählt wird in lib/streak.ts.
// ====================================================================================================

// [C14a] Zahl = Tage in Folge.
// [C14] Kleine Flamme mit Zahl für die Startseite (Begrüßungszeile). Gleiche Farbregel wie die Streak-Karte:
// orange nur bei laufender Serie, sonst grau. Führt zur Statistik-Seite.
// [C14] Router-Link, Flammen-Symbol, App-Daten und Streak-Berechnung.
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { computeStreak } from '../lib/streak';
import { todayKey } from '../lib/dateKey';

// [C14] Aktuelle Serie aus dem Trainingsprotokoll berechnen; orange nur, wenn sie läuft.
export function StreakBadge() {
  const { streakActivity } = useAppData();
  const { current } = computeStreak(streakActivity, todayKey());
  const active = current > 0;
  // [C14 · C14a] Link zur Statistik-Seite mit verständlicher Beschriftung für Screenreader.
  return (
    <Link
      to="/statistiken"
      aria-label={active ? `Flammenstreak: ${current} ${current === 1 ? 'Tag' : 'Tage'} in Folge – zur Statistik` : 'Noch keine Serie – zur Statistik'}
      title="Flammenstreak"
      className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-bold tabular-nums transition hover:brightness-125 ${
        active ? 'bg-flame/15 text-flame' : 'bg-surface-2 text-muted-2'
      }`}
    >
      {/* [C14] Flamme (gefüllt bei laufender Serie) und Zahl der Tage. */}
      <Flame size={14} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
      {current}
    </Link>
  );
}
