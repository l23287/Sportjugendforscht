// ====================================================================================================
// Dateiname: CoreGoalsSettings.tsx (Ordner: src/components)
// Chunks:    C8 · C15
// Aufgabe:   Einstellungs-Karte „Kernziele“: bis zu drei Ziele je Sportart anlegen, sortieren,
//            abhaken, bearbeiten, löschen.
// Erklärung: Hier legt man Kernziele an, ändert sie, sortiert sie und löscht sie. Sind schon drei
//            vorhanden, erscheint statt des Formulars ein Hinweis. Die Regeln dafür stehen in
//            lib/coreGoals.ts, angezeigt werden die Ziele auf der Startseite in CoreGoalsPanel.tsx.
// ====================================================================================================

// [C8] Neue Komponente – Kernziele in den Einstellungen festlegen (bis zu drei je Sportart).
// Gleicher Kartenstil wie „Sportart“; Liste wie „Ausgewählte Übungen“ im Planformular (Nummer, ↑/↓);
// Bearbeiten im Dialog wie beim Übungsformular; Löschen mit Bestätigung wie überall in der App.
// [C8] React-Bausteine und Symbole.
import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2 } from 'lucide-react';
// [C8] App-Daten und aktive Sportart.
import { useAppData } from '../context/AppDataContext';
import { useSport } from '../context/SportContext';
// [C8 · C15] Bausteine für Knöpfe, Dialoge und Abzeichen.
import { IconButton } from './IconButton';
import { PrimaryButton } from './PrimaryButton';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';
import { CoreGoalBadge } from './CoreGoalBadge';
// [C15] Einheitliche Klapp-Karte.
import { CollapsibleSection } from './Collapsible';
// [C8 · C15] Formular-Stile, Grenzen und Helfer.
import { inputClass, labelClass } from '../lib/formStyles';
import { CORE_GOAL_MAX_LENGTH, MAX_CORE_GOALS } from '../lib/coreGoals';
import { isDateKey } from '../lib/dateKey';
import type { CoreGoal } from '../types';

// [C15] `defaultOpen` – geöffnet, wenn man über den Link der Startseite kommt.
export function CoreGoalsSettings({ defaultOpen = false }: { defaultOpen?: boolean }) {
  // [C8] Kernziele und Funktionen zum Ändern aus dem App-Speicher.
  const { goals, addGoal, updateGoal, toggleGoalAchieved, deleteGoal, moveGoal } = useAppData();
  const { sport } = useSport();
  // [C8] Zustände: neues Ziel (Text, Datum, Fehler), bearbeitetes Ziel, Ziel zum Löschen.
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<{ goal: CoreGoal; text: string; dueDate: string; error: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CoreGoal | null>(null);

  // [C8] Höchstzahl erreicht?
  const isFull = goals.length >= MAX_CORE_GOALS;

  // [C8] Neues Kernziel anlegen; Felder danach leeren.
  function handleAdd(event: FormEvent) {
    event.preventDefault();
    const result = addGoal({ text, dueDate: isDateKey(dueDate) ? dueDate : null });
    if (!result.ok) return setError(result.error);
    setText('');
    setDueDate('');
    setError('');
  }

  // [C8 · C15] Bearbeitetes Kernziel speichern; bei Fehler Meldung im Dialog.
  function handleSaveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const result = updateGoal(editing.goal.id, {
      text: editing.text,
      dueDate: isDateKey(editing.dueDate) ? editing.dueDate : null,
    });
    if (!result.ok) return setEditing({ ...editing, error: result.error });
    setEditing(null);
  }

  return (
    <>
    {/* [C15] Karte ein-/ausklappbar, anfangs geschlossen (Abstimmung im Team). Ausnahme: Sprung von der Startseite
        („Kernziele festlegen/Bearbeiten“, #kernziele) öffnet sie direkt. Dialoge liegen außerhalb des Klappbereichs. */}
    <CollapsibleSection
      id="kernziele"
      title={`Kernziele für ${sport.name}`}
      summary={goals.length === 0 ? 'Noch keine Kernziele' : `${goals.filter((g) => g.achieved).length} von ${goals.length} erreicht`}
      description="Bis zu drei Ziele, die auf deiner Startseite erscheinen. Ziel 1 ist das wichtigste."
      defaultOpen={defaultOpen}
    >

      {/* [C8] Liste der vorhandenen Kernziele. */}
      {goals.length > 0 && (
        <ol className="flex flex-col gap-2">
          {goals.map((goal, index) => (
            <li
              key={goal.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-bg-soft p-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                {/* [C8] Nummer wie bei „Ausgewählte Übungen“; erreichte Ziele mit Häkchen. */}
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    goal.achieved ? 'bg-accent text-[#04263f]' : 'bg-primary-soft text-accent'
                  }`}
                  aria-hidden="true"
                >
                  {goal.achieved ? <Check size={16} strokeWidth={3} /> : index + 1}
                </span>
                {/* [C8] Text und Datums-Abzeichen. */}
                <div className="min-w-0 flex-1">
                  <p className={`break-words font-semibold ${goal.achieved ? 'text-muted' : 'text-ink'}`}>{goal.text}</p>
                  <div className="mt-1 empty:hidden">
                    <CoreGoalBadge goal={goal} />
                  </div>
                </div>
              </div>
              {/* [C8] Knöpfe: hoch, runter, erreicht, bearbeiten, löschen. */}
              <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
                <IconButton
                  icon={<ArrowUp size={16} />}
                  label={`„${goal.text}“ nach oben`}
                  disabled={index === 0}
                  className="disabled:opacity-30"
                  onClick={() => moveGoal(goal.id, -1)}
                />
                <IconButton
                  icon={<ArrowDown size={16} />}
                  label={`„${goal.text}“ nach unten`}
                  disabled={index === goals.length - 1}
                  className="disabled:opacity-30"
                  onClick={() => moveGoal(goal.id, 1)}
                />
                <IconButton
                  icon={<Check size={16} />}
                  label={goal.achieved ? `„${goal.text}“ als offen markieren` : `„${goal.text}“ als erreicht markieren`}
                  active={goal.achieved}
                  aria-pressed={goal.achieved}
                  onClick={() => toggleGoalAchieved(goal.id)}
                />
                <IconButton
                  icon={<Pencil size={16} />}
                  label={`„${goal.text}“ bearbeiten`}
                  onClick={() => setEditing({ goal, text: goal.text, dueDate: goal.dueDate ?? '', error: '' })}
                />
                <IconButton icon={<Trash2 size={16} />} label={`„${goal.text}“ löschen`} onClick={() => setPendingDelete(goal)} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* [C8] Voll → Hinweis, sonst Formular für ein neues Ziel. */}
      {isFull ? (
        // [C8] Obergrenze sichtbar machen statt den Button kommentarlos zu verstecken.
        <p className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm text-muted">
          Maximal drei Kernziele. Entferne oder ändere eines, um ein neues festzulegen.
        </p>
      ) : (
        <form onSubmit={handleAdd} noValidate className="flex flex-col gap-3">
          {/* [C8 · C15] Felder Text und Zieldatum. */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_200px]">
            <div>
              <label className={labelClass} htmlFor="core-goal-text">
                Neues Kernziel
              </label>
              <input
                id="core-goal-text"
                className={inputClass}
                value={text}
                maxLength={CORE_GOAL_MAX_LENGTH + 20}
                onChange={(event) => {
                  setText(event.target.value);
                  if (error) setError('');
                }}
                placeholder="z. B. Aufschlagquote auf 70 % steigern"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="core-goal-date">
                Zieldatum (optional)
              </label>
              <input
                id="core-goal-date"
                type="date"
                className={`${inputClass} [color-scheme:dark]`}
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>
          </div>
          {error && (
            <p className="text-sm font-medium text-danger" role="alert">
              {error}
            </p>
          )}
          <PrimaryButton type="submit" icon={<Plus size={18} />} className="self-start">
            Kernziel hinzufügen
          </PrimaryButton>
        </form>
      )}

    </CollapsibleSection>

      {/* [C8] Dialog „Kernziel bearbeiten“. */}
      <Modal open={editing !== null} title="Kernziel bearbeiten" onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleSaveEdit} noValidate className="flex flex-col gap-4">
            <div>
              <label className={labelClass} htmlFor="core-goal-edit-text">
                Kernziel
              </label>
              <input
                id="core-goal-edit-text"
                className={inputClass}
                value={editing.text}
                maxLength={CORE_GOAL_MAX_LENGTH + 20}
                onChange={(event) => setEditing({ ...editing, text: event.target.value, error: '' })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="core-goal-edit-date">
                Zieldatum (optional)
              </label>
              <input
                id="core-goal-edit-date"
                type="date"
                className={`${inputClass} [color-scheme:dark]`}
                value={editing.dueDate}
                onChange={(event) => setEditing({ ...editing, dueDate: event.target.value })}
              />
            </div>
            {editing.error && (
              <p className="text-sm font-medium text-danger" role="alert">
                {editing.error}
              </p>
            )}
            <div className="flex gap-3">
              <PrimaryButton variant="ghost" className="h-12 flex-1 border border-border" onClick={() => setEditing(null)}>
                Abbrechen
              </PrimaryButton>
              <PrimaryButton type="submit" className="h-12 flex-1">
                Speichern
              </PrimaryButton>
            </div>
          </form>
        )}
      </Modal>

      {/* [C8 · C15] Sicherheitsabfrage vor dem Löschen. */}
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Kernziel löschen?"
        description={pendingDelete ? `„${pendingDelete.text}“ wird entfernt.` : undefined}
        onConfirm={() => {
          if (pendingDelete) deleteGoal(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
