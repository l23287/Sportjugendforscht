// ====================================================================================================
// Dateiname: BackupSettings.tsx (Ordner: src/components)
// Chunks:    C20
// Aufgabe:   Einstellungs-Karte „Daten & Backup“: Daten als Datei sichern und wiederherstellen.
// Erklärung: Diese Karte ist die Bedienung für das Backup. Ein Knopf lädt die Daten als Datei
//            herunter, ein anderer liest eine Datei wieder ein. Vor dem Einlesen warnt ein Dialog,
//            weil die aktuellen Daten ersetzt werden. Die eigentliche Arbeit macht lib/backup.ts.
// ====================================================================================================

// [C20] Neue Komponente – Bereich „Daten & Backup“ in den Einstellungen (Klapp-Karte aus C15, anfangs zu).
// Kopf: „Letztes Backup: …“. Aufgeklappt: was enthalten ist, „Backup herunterladen“ (Primär) und
// „Backup wiederherstellen“ (Kontur), Datenschutz-Hinweis in Grau. Wiederherstellen ERSETZT die aktuellen Daten –
// das steht im Bestätigungsdialog deutlich; vorher werden die aktuellen Daten standardmäßig als Backup gesichert.
// [C20] React-Bausteine und Symbole.
import { useRef, useState, type ChangeEvent } from 'react';
import { Download, ShieldCheck, TriangleAlert, Upload } from 'lucide-react';
// [C20] Bausteine für Karte, Dialog und Knöpfe.
import { CollapsibleSection } from './Collapsible';
import { Modal } from './Modal';
import { PrimaryButton } from './PrimaryButton';
// [C20] App-Daten und Backup-Funktionen.
import { useAppData } from '../context/AppDataContext';
import {
  describeCounts,
  downloadBackup,
  lastBackupAt,
  parseBackup,
  restoreBackup,
  type BackupCounts,
  type BackupFile,
} from '../lib/backup';
import { formatDateTime } from '../lib/time';

/** „heute“, „gestern“, „vor 12 Tagen“ – kurz, damit der Kopf einzeilig bleibt. */
function relativeDays(iso: string, now = new Date()): string {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(now) - day(new Date(iso))) / 86_400_000);
  if (days <= 0) return 'heute';
  if (days === 1) return 'gestern';
  return `vor ${days} Tagen`;
}

// [C20] Die Backup-Karte.
export function BackupSettings({ defaultOpen = false }: { defaultOpen?: boolean }) {
  // Zähler aus dem aktuellen App-Zustand (alle Sportarten).
  const { backupCounts: current } = useAppData();
  // [C20] Zustände: letztes Backup, gewählte Datei zur Bestätigung, vorher sichern ja/nein, Meldung.
  const [last, setLast] = useState(() => lastBackupAt());
  const [pending, setPending] = useState<{ backup: BackupFile; counts: BackupCounts; fileName: string } | null>(null);
  const [saveFirst, setSaveFirst] = useState(true);
  const [message, setMessage] = useState('');
  // [C20] Verstecktes Datei-Auswahlfeld (wird per Knopf geöffnet).
  const fileInput = useRef<HTMLInputElement>(null);

  // [C20] Backup herunterladen und Anzeige „Letztes Backup“ aktualisieren.
  function handleDownload() {
    downloadBackup();
    setLast(lastBackupAt());
    setMessage('');
  }

  // [C20] Gewählte Datei einlesen und prüfen; bei Erfolg Bestätigungsdialog öffnen.
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // dieselbe Datei erneut wählbar
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) return setMessage(result.error);
    setMessage('');
    setSaveFirst(true);
    setPending({ backup: result.backup, counts: result.counts, fileName: file.name });
  }

  // [C20] Wiederherstellen: ggf. vorher sichern, Daten ersetzen, Seite neu laden.
  function handleRestore() {
    if (!pending) return;
    if (saveFirst) downloadBackup();
    restoreBackup(pending.backup);
    // Kurz warten, damit der Download der Sicherung sicher startet; dann neu laden (Daten werden frisch eingelesen).
    window.setTimeout(() => window.location.reload(), saveFirst ? 700 : 50);
  }

  return (
    <>
      {/* [C20] Die Klapp-Karte selbst. */}
      <CollapsibleSection
        id="backup"
        title="Daten & Backup"
        summary={last ? `Letztes Backup: ${relativeDays(last)}` : 'Noch kein Backup'}
        description="Sichere alle Daten aller Sportarten als Datei – zum Beispiel vor einem Handywechsel."
        defaultOpen={defaultOpen}
      >
        {/* [C20] Was ein Backup enthält. */}
        <div className="rounded-2xl border border-border bg-bg-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-2">Enthalten</p>
          <p className="mt-1 text-sm text-ink">{describeCounts(current)}</p>
          <p className="mt-1 text-xs text-muted-2">dazu deine eigenen Sportarten und Einstellungen</p>
        </div>

        {/* [C20] Knöpfe Herunterladen / Wiederherstellen und das versteckte Dateifeld. */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <PrimaryButton icon={<Download size={18} />} onClick={handleDownload} className="h-12 sm:flex-1">
            Backup herunterladen
          </PrimaryButton>
          <PrimaryButton
            variant="ghost"
            icon={<Upload size={18} />}
            onClick={() => fileInput.current?.click()}
            className="h-12 border border-border sm:flex-1"
          >
            Backup wiederherstellen
          </PrimaryButton>
          <input ref={fileInput} type="file" accept=".json,application/json" className="hidden" onChange={handleFile} aria-hidden="true" tabIndex={-1} />
        </div>

        {/* Ruhige Meldung bei ungültigen Dateien – es wurde nichts verändert. */}
        {message && (
          <p role="status" className="text-sm text-muted">
            {message}
          </p>
        )}

        {/* [C20] Datenschutz-Hinweis. */}
        <p className="flex items-start gap-2 text-xs text-muted-2">
          <ShieldCheck size={14} className="mt-px shrink-0 text-accent" aria-hidden="true" />
          Die Datei wird nur auf deinem Gerät gespeichert. Sie enthält alle deine Daten inklusive Notizen – gib sie nur
          weiter, wenn du das möchtest.
        </p>
      </CollapsibleSection>

      {/* [C20] Bestätigungsdialog vor dem Wiederherstellen. */}
      <Modal open={pending !== null} title="Backup wiederherstellen?" onClose={() => setPending(null)}>
        {pending && (
          <div className="flex flex-col gap-4">
            {/* [C20] Angaben zum gewählten Backup: Datum, Inhalt, Dateiname. */}
            <div className="rounded-2xl border border-border bg-bg-soft p-4">
              <p className="text-sm font-semibold text-ink">Backup vom {formatDateTime(pending.backup.exportedAt)}</p>
              <p className="mt-1 text-sm text-muted">{describeCounts(pending.counts)}</p>
              <p className="mt-1 truncate text-xs text-muted-2">{pending.fileName}</p>
            </div>
            {/* [C20] Der wichtigste Hinweis – deutlich, aber ohne Alarm-Rot (Stil der App). */}
            <p className="flex items-start gap-2 rounded-2xl border border-accent/30 bg-accent/10 p-3 text-sm text-ink">
              <TriangleAlert size={18} className="mt-px shrink-0 text-accent" aria-hidden="true" />
              <span>
                <strong>Deine aktuellen Daten werden ersetzt.</strong> Alles, was du seit diesem Backup geändert hast, geht
                verloren.
              </span>
            </p>
            {/* [C20] Häkchen: aktuelle Daten vorher sichern. */}
            <label className="flex items-center gap-3 text-sm text-ink">
              <input
                type="checkbox"
                checked={saveFirst}
                onChange={(event) => setSaveFirst(event.target.checked)}
                className="h-5 w-5 shrink-0 accent-[var(--color-primary)]"
              />
              Aktuelle Daten vorher als Backup herunterladen
            </label>
            {/* [C20] Abbrechen oder Wiederherstellen. */}
            <div className="flex gap-3">
              <PrimaryButton variant="ghost" className="h-12 flex-1 border border-border" onClick={() => setPending(null)}>
                Abbrechen
              </PrimaryButton>
              {/* Ohne Symbol wie die Hauptaktion der übrigen Dialoge – mit Symbol ragte der Button am Handy über den Rand. */}
              <PrimaryButton className="h-12 flex-1" onClick={handleRestore}>
                Wiederherstellen
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
