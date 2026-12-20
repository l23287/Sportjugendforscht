// ====================================================================================================
// Dateiname: Modal.tsx (Ordner: src/components)
// Chunks:    Basis · C20a
// Aufgabe:   Grundform aller Dialogfenster: dunkler Hintergrund, Karte mit Titel und
//            Schließen-Knopf.
// Erklärung: Ein Modal ist ein Fenster, das über der Seite liegt. Dieser Baustein liefert nur die
//            Hülle: dunkler Hintergrund, Titel und Kreuz zum Schließen. Was darin steht, gibt die
//            jeweilige Seite mit. So sehen fast alle Fenster der App gleich aus.
// ====================================================================================================

// [Basis · C20a] Typen, Escape-Taste und Kreuz-Symbol.
import type { ReactNode } from 'react';
// [C20a] Escape schließt den Dialog.
import { useEscapeKey } from '../hooks/useEscapeKey';
import { X } from 'lucide-react';

// [Basis] Eingaben: offen ja/nein, Titel, Schließen-Funktion und Inhalt.
interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// [Basis · C20a] Baustein für den Dialog.
export function Modal({ open, title, onClose, children }: ModalProps) {
  // [C20a] Escape wirkt wie „Schließen“ bzw. „Abbrechen“ (vor dem frühen return – Hook-Regeln).
  useEscapeKey(open, onClose);
  // [Basis] Geschlossen → nichts anzeigen.
  if (!open) return null;

  // [Basis] Klick auf den dunklen Hintergrund schließt den Dialog.
  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border bg-surface p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* [Basis] Kopfzeile: Titel und Schließen-Knopf. */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 id="modal-title" className="font-display text-xl font-bold text-ink">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-bg-soft text-muted transition hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
        {/* [Basis] Inhalt des Dialogs. */}
        {children}
      </div>
    </div>
  );
}
