// ====================================================================================================
// Dateiname: ConfirmDialog.tsx (Ordner: src/components)
// Chunks:    Basis · C20a
// Aufgabe:   Bestätigungsdialog für Löschen und ähnliche Aktionen („Wirklich …?“).
// Erklärung: Vor dem Löschen soll die App nachfragen. Dieser Dialog bekommt Titel und Text von der
//            Seite und zeigt zwei Knöpfe. Was beim Bestätigen passiert, entscheidet die Seite, die
//            ihn benutzt. Deshalb passt er für Pläne, Übungen und alles andere.
// ====================================================================================================

// [Basis · C20a] Typen, Escape-Taste und Knopf-Baustein.
import type { ReactNode } from 'react';
// [C20a] Escape schließt den Dialog.
import { useEscapeKey } from '../hooks/useEscapeKey';
import { PrimaryButton } from './PrimaryButton';

// [Basis] Eingaben: offen ja/nein, Titel, Text, Beschriftungen und die beiden Rückmeldungen.
interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// [Basis · C20a] Baustein für den Dialog; Standard-Beschriftungen „Löschen“ und „Abbrechen“.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Löschen',
  cancelLabel = 'Abbrechen',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // [C20a] Escape wirkt wie „Schließen“ bzw. „Abbrechen“ (vor dem frühen return – Hook-Regeln).
  useEscapeKey(open, onCancel);
  // [Basis] Geschlossen → nichts anzeigen.
  if (!open) return null;

  // [Basis] Klick auf den dunklen Hintergrund bricht ab.
  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-border bg-surface p-6"
        onClick={(event) => event.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        {/* [Basis] Titel und optionaler Erklärtext. */}
        <h3 id="confirm-dialog-title" className="font-display text-xl font-bold text-ink">
          {title}
        </h3>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
        {/* [Basis] Abbrechen (schlicht) und Bestätigen (rot). */}
        <div className="mt-6 flex gap-3">
          <PrimaryButton variant="ghost" className="h-12 flex-1 border border-border" onClick={onCancel}>
            {cancelLabel}
          </PrimaryButton>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 flex-1 rounded-2xl bg-danger font-semibold text-white transition hover:brightness-110"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
