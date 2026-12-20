// ====================================================================================================
// Dateiname: ExecutionNote.tsx (Ordner: src/components)
// Chunks:    C13 · C14
// Aufgabe:   Notizfeld während der Ausführung einer Übung (zugeklappt nur ein kleiner Knopf).
// Erklärung: Während einer Übung kann man sich etwas notieren. Zuerst sieht man nur einen kleinen
//            Knopf, nach dem Klick ein Textfeld. Der Baustein zeigt nur das Feld an. Text merken
//            und speichern übernimmt hooks/useExecutionNote.ts.
// ====================================================================================================

// [C13] Notiz-Bereich in der Ausführung (Timer und Satz-Ansicht). Zugeklappt nur ein dezenter, runder Button „Notiz“
// (Stil wie „Satz hinzufügen“), damit die Hauptaktionen des Trainings im Vordergrund bleiben. Timer bzw. Satzpause
// laufen beim Schreiben weiter. Escape im Textfeld speichert und klappt zu – es schließt NICHT die ganze Übung.
import type { KeyboardEvent, ReactNode } from 'react';
import { Check, StickyNote } from 'lucide-react';
import type { ExecutionNoteState } from '../hooks/useExecutionNote';
import { labelClass, textareaClass } from '../lib/formStyles';
import { MAX_NOTE_LENGTH } from '../lib/notes';

// [C14] `leading` – optionale weitere runde Aktion (z. B. „Als erledigt markieren“), die in DERSELBEN Reihe vor „Notiz“
// steht, damit die Nebenaktionen nicht untereinander stapeln.
// [C14] Baustein: bekommt den Notiz-Zustand und optional eine weitere Aktion.
export function ExecutionNote({ note, leading }: { note: ExecutionNoteState; leading?: ReactNode }) {
  // [C14] Notizen nicht möglich → höchstens die weitere Aktion zeigen.
  if (!note.available) return leading ? <div className="mt-4 flex justify-center">{leading}</div> : null;

  // [C13] Speichern und bei Erfolg zuklappen.
  function saveAndCollapse() {
    if (note.save()) note.setOpen(false);
  }

  // [C13] Tastendruck im Textfeld: Escape speichert und klappt zu.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Escape') {
      // Nur das Textfeld schließen – der Dialog hört auf Escape am Fenster, das hier nicht ankommen soll.
      event.stopPropagation();
      event.preventDefault();
      saveAndCollapse();
    }
  }

  // [C13 · C14] Zugeklappt: Knopf „Notiz“ und ggf. Hinweis auf gespeicherte Notizen.
  if (!note.open) {
    return (
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        {leading}
        <button
          type="button"
          onClick={() => note.setOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-bg-soft px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
        >
          <StickyNote size={16} className="text-accent" aria-hidden="true" />
          Notiz
        </button>
        {/* [C13] Zähler der bereits gespeicherten Notizen. */}
        {note.savedCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-2" role="status">
            <Check size={12} aria-hidden="true" />
            {note.savedCount === 1 ? 'Notiz gespeichert' : `${note.savedCount} Notizen gespeichert`}
          </span>
        )}
      </div>
    );
  }

  // [C13 · C14] Aufgeklappt: Textfeld mit Zeichenzähler und Speichern-Knopf.
  return (
    <>
    {/* [C14] Bei offener Notiz bleibt die weitere Aktion darüber erreichbar. */}
    {leading && <div className="mt-4 flex justify-center">{leading}</div>}
    <div className="mt-4 flex flex-col gap-2 text-left">
      <label className={labelClass} htmlFor="execution-note">
        Notiz zu dieser Übung
      </label>
      {/* [C13] Eingabefeld (begrenzt auf die Höchstlänge). */}
      <textarea
        id="execution-note"
        autoFocus
        rows={3}
        maxLength={MAX_NOTE_LENGTH}
        className={textareaClass}
        value={note.draft}
        onChange={(event) => note.setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="z. B. Rückhand noch unsauber, nächstes Mal langsamer starten"
      />
      {/* [C13] Fehlermeldung, falls das Speichern scheitert. */}
      {note.error && (
        <p className="text-sm font-medium text-danger" role="alert">
          {note.error}
        </p>
      )}
      {/* [C13 · C14] Zeichenzähler und Speichern-Knopf. */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs tabular-nums text-muted-2">
          {note.draft.length}/{MAX_NOTE_LENGTH} · wird beim Schließen gespeichert
        </span>
        <button
          type="button"
          onClick={saveAndCollapse}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-bg-soft px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
        >
          <Check size={16} className="text-accent" aria-hidden="true" />
          Speichern
        </button>
      </div>
    </div>
    </>
  );
}
