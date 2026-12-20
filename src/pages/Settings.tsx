// ====================================================================================================
// Dateiname: Settings.tsx (Ordner: src/pages)
// Chunks:    Basis · C1 · C8 · C9 · C10 · C15 · C20
// Aufgabe:   Seite „Einstellungen“: Kernziele, Trainer-Funktionen, Sportart, Backup, Einführung und
//            Rechtstexte.
// Erklärung: Diese Seite ist vor allem ein Behälter. Sie reiht aufklappbare Karten untereinander,
//            und jede Karte ist ein eigener Baustein, z. B. SportPicker oder BackupSettings. Ein
//            Link auf der Startseite kann eine bestimmte Karte gleich geöffnet anzeigen.
// ====================================================================================================

// [C1 · C8 · C9 · C10] React-Zustand und Router (Adresse lesen, Seite wechseln).
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// [C10] Symbol für „Einführung erneut ansehen“.
import { PlayCircle } from 'lucide-react';
// [C8] Kernziele festlegen.
import { CoreGoalsSettings } from '../components/CoreGoalsSettings';
// [C9] Trainer-Funktionen ein-/ausschalten.
import { TrainerFeaturesSettings } from '../components/TrainerFeaturesSettings';
// [C1] SportPicker ersetzt die PillSelect-Auswahl (25 Sportarten + eigene).
import { SportPicker } from '../components/SportPicker';
// [Basis · C15] Dialoge für Impressum und Datenschutz.
import { ImpressumDialog } from '../components/ImpressumDialog';
import { DatenschutzDialog } from '../components/DatenschutzDialog';
// [C15] Einheitliche Klapp-Karte; Sporticon als Zusammenfassung im Kopf.
import { CollapsibleSection } from '../components/Collapsible';
import { SportBadge } from '../components/SportBadge';
// [C15 · C20] Aktive Sportart.
import { useSport } from '../context/SportContext';
// [C20] Daten & Backup.
import { BackupSettings } from '../components/BackupSettings';
import { takeRestoredNotice } from '../lib/backup';
import { formatDateTime } from '../lib/time';
import { CheckCircle2 } from 'lucide-react';

// [Basis] Die Einstellungsseite.
export function Settings() {
  // [Basis · C8 · C10 · C15 · C20] Offene Dialoge, Sprungmarke aus der Adresse (#…) und aktive Sportart.
  const [impressumOpen, setImpressumOpen] = useState(false);
  const [datenschutzOpen, setDatenschutzOpen] = useState(false);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { sport } = useSport();
  // [C20] Nach dem Wiederherstellen (Neuladen) einmalig bestätigen, aus welchem Backup die Daten stammen.
  const [restoredFrom] = useState(() => takeRestoredNotice());

  // [C8] Link „Kernziele festlegen/Bearbeiten“ von der Startseite (#kernziele) springt direkt zur Karte.
  useEffect(() => {
    if (hash === '#kernziele') document.getElementById('kernziele')?.scrollIntoView({ behavior: 'smooth' });
    // [C20] Hinweis „Zeit für ein Backup“ auf der Startseite springt zum Bereich „Daten & Backup“.
    if (hash === '#backup') document.getElementById('backup')?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <div className="flex flex-col gap-6">
      {/* [Basis] Seitenkopf. */}
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold text-ink">Einstellungen</h1>
        <p className="text-sm text-muted">Passe TrainerPro an deine Bedürfnisse an.</p>
      </header>

      {/* [C1 · C9 · C10 · C15 · C20] Bestätigung nach einem wiederhergestellten Backup. */}
      {restoredFrom && (
        <p role="status" className="-mt-3 flex items-center gap-2 text-sm text-muted">
          <CheckCircle2 size={16} className="shrink-0 text-accent" aria-hidden="true" />
          Backup vom {formatDateTime(restoredFrom)} wiederhergestellt.
        </p>
      )}

      {/* [C8] Kernziele über „Sportart“, weil die Sportart-Auswahl sehr lang ist (Abstimmung im Team). */}
      {/* [C15] Alle Bereiche anfangs geschlossen – nur der Sprung von der Startseite öffnet die Kernziele. */}
      <CoreGoalsSettings defaultOpen={hash === '#kernziele'} />

      {/* [C9] Zwischen „Kernziele“ und „Sportart“, damit die Karte nicht unter der langen Sportart-Liste verschwindet. */}
      <TrainerFeaturesSettings />

      {/* [C15] Ein-/ausklappbar, anfangs geschlossen; im Kopf die aktive Sportart. */}
      <CollapsibleSection
        title="Sportart"
        summary={
          <>
            <SportBadge sport={sport} size="xs" /> <span className="truncate">{sport.name}</span>
          </>
        }
      >
        {/* [C1] Auswahl aus 25 Sportarten plus eigene Sportarten hinzufügen/löschen. */}
        <SportPicker />
      </CollapsibleSection>

      {/* [C20] Daten & Backup – als letzte Klapp-Karte, anfangs zu (wie alle Bereiche, C15). Offen, wenn man über den
          Backup-Hinweis der Startseite (#backup) oder direkt nach dem Wiederherstellen kommt. */}
      <BackupSettings defaultOpen={hash === '#backup' || Boolean(restoredFrom)} />

      {/* [C10] Einführung erneut ansehen – runder Sekundär-Button im Stil von „Heute“ im Kalender (C6). */}
      <button
        type="button"
        onClick={() => navigate('/onboarding', { state: { replay: true } })}
        className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
      >
        <PlayCircle size={16} className="text-accent" aria-hidden="true" />
        Einführung erneut ansehen
      </button>

      {/* [Basis] Links zu Datenschutz und Impressum. */}
      <div className="flex items-center gap-3 text-sm font-medium text-muted">
        <button
          type="button"
          onClick={() => setDatenschutzOpen(true)}
          className="underline-offset-2 transition hover:text-ink hover:underline"
        >
          Datenschutz
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => setImpressumOpen(true)}
          className="underline-offset-2 transition hover:text-ink hover:underline"
        >
          Impressum
        </button>
      </div>

      {/* [Basis] Die beiden Rechtstext-Dialoge. */}
      <DatenschutzDialog open={datenschutzOpen} onClose={() => setDatenschutzOpen(false)} />
      <ImpressumDialog open={impressumOpen} onClose={() => setImpressumOpen(false)} />
    </div>
  );
}
