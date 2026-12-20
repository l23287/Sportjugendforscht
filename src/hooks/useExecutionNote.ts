// ====================================================================================================
// Dateiname: useExecutionNote.ts (Ordner: src/hooks)
// Chunks:    C13
// Aufgabe:   Zustand und Speichern einer Notiz während der Ausführung einer Übung (Timer,
//            Satzansicht).
// Erklärung: Beim Training kann man eine Notiz schreiben. Dieser Hook merkt sich den angefangenen
//            Text und speichert ihn beim Schließen, damit nichts verloren geht. Timer und
//            Satz-Ansicht benutzen beide denselben Hook und verhalten sich deshalb gleich.
// ====================================================================================================

// [C13] Zustand einer Notiz während der Ausführung (Timer / Satz-Ansicht).
// save() wird von den Dialogen bei JEDEM Schließen aufgerufen (✕, Tipp daneben, Escape, „Schließen“, „Fertig“ …),
// damit ein angefangener Text nie verloren geht (Abstimmung im Team: automatisch speichern).
// [C13] React-Zustand, App-Daten und Textbereinigung.
import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { cleanNoteText } from '../lib/notes';

// [C13] Was der Hook zurückgibt.
export interface ExecutionNoteState {
  /** false, wenn die Übung nicht aus einem Plan gestartet wurde (dann gibt es keine Plan-Ansicht für die Notiz). */
  available: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  draft: string;
  setDraft: (text: string) => void;
  error: string;
  savedCount: number;
  /** Speichert den Entwurf, falls Text vorhanden ist. Liefert false nur bei einem Fehler. */
  save: () => boolean;
}

// [C13] Hook: verwaltet Entwurf, Fehlermeldung und Zahl der gespeicherten Notizen.
export function useExecutionNote(planId: string | null, exerciseId: string): ExecutionNoteState {
  const { addExerciseNote } = useAppData();
  const [open, setOpen] = useState(false);
  const [draft, setDraftState] = useState('');
  const [error, setError] = useState('');
  const [savedCount, setSavedCount] = useState(0);

  // [C13] Speichert den Entwurf; leerer Text oder Übung ohne Plan → nichts zu tun.
  function save(): boolean {
    if (!planId || !cleanNoteText(draft)) return true;
    const result = addExerciseNote(planId, exerciseId, draft);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    // [C13] Gespeichert: Feld leeren und mitzählen.
    setDraftState('');
    setError('');
    setSavedCount((count) => count + 1);
    return true;
  }

  // [C13] Werte und Funktionen für den Notiz-Baustein; beim Tippen verschwindet eine alte Fehlermeldung.
  return {
    available: planId !== null,
    open,
    setOpen,
    draft,
    setDraft: (text) => {
      setDraftState(text);
      if (error) setError('');
    },
    error,
    savedCount,
    save,
  };
}
