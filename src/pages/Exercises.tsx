// ====================================================================================================
// Dateiname: Exercises.tsx (Ordner: src/pages)
// Chunks:    Basis · C3 · C5
// Aufgabe:   Reiter „Übungen“: Liste aller Übungen der Sportart mit Suche, Anlegen, Bearbeiten und
//            Löschen.
// Erklärung: Die Seite holt die Übungen aus dem AppDataContext, filtert sie nach dem Suchtext und
//            zeigt für jede eine Karte. Für Anlegen und Bearbeiten öffnet sie dasselbe Formular,
//            einmal leer und einmal ausgefüllt. Vor dem Löschen fragt sie nach.
// ====================================================================================================

// [Basis · C5] React-Bausteine, Symbole und App-Daten.
import { useMemo, useState } from 'react';
import { Dumbbell, Plus } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
// [C5] Sportname für den leeren Zustand.
import { useSport } from '../context/SportContext';
// [Basis] Bausteine der Seite und Datentypen.
import { PrimaryButton } from '../components/PrimaryButton';
import { SearchInput } from '../components/SearchInput';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExerciseFormModal } from '../components/ExerciseFormModal';
import type { Exercise, ExerciseInput } from '../types';

// [Basis] Die Übungsliste.
export function Exercises() {
  // [Basis · C5] Übungen und Funktionen zum Ändern aus dem App-Speicher.
  const { exercises, addExercise, updateExercise, deleteExercise } = useAppData();
  const { sport } = useSport();
  // [Basis] Zustände: Suchtext, bearbeitete Übung, Formular offen, Übung zum Löschen.
  const [query, setQuery] = useState('');
  const [modalExercise, setModalExercise] = useState<Exercise | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // [Basis] Übungen nach Suchtext filtern (nur neu rechnen, wenn sich etwas ändert).
  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter((exercise) => exercise.name.toLowerCase().includes(q));
  }, [exercises, query]);

  // [Basis] Die Übung, deren Löschen gerade bestätigt werden soll.
  const pendingDeleteExercise = exercises.find((exercise) => exercise.id === pendingDeleteId);

  // [Basis] Formular leer öffnen (neue Übung).
  function openCreateModal() {
    setModalExercise(null);
    setModalOpen(true);
  }

  // [Basis] Formular mit einer bestehenden Übung öffnen.
  function openEditModal(exercise: Exercise) {
    setModalExercise(exercise);
    setModalOpen(true);
  }

  // [Basis · C3] Formular absenden: bearbeiten oder neu anlegen, dann schließen.
  function handleSubmit(input: ExerciseInput) {
    if (modalExercise) {
      updateExercise(modalExercise.id, input);
    } else {
      addExercise(input);
    }
    setModalOpen(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* [C3] Die Überschrift „Übungen“ kommt jetzt aus ExercisesLayout (über den Reitern).
          Suche und „Neue Übung“ stehen dafür gemeinsam in einer Werkzeugzeile. */}
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={query} onChange={setQuery} placeholder="Übungen durchsuchen…" className="w-full sm:max-w-md" />
        <PrimaryButton icon={<Plus size={18} />} onClick={openCreateModal} className="shrink-0">
          Neue Übung
        </PrimaryButton>
      </div>

      {/* [Basis · C5] Keine Übungen bzw. keine Treffer → Hinweis, sonst Kartenraster. */}
      {filteredExercises.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={28} />}
          // [C5] Sportart im leeren Zustand nennen (Übungen sind je Sportart getrennt).
          title={exercises.length === 0 ? `Noch keine Übungen für ${sport.name}` : 'Keine Treffer'}
          description={
            exercises.length === 0
              ? `Lege deine erste ${sport.name}-Übung an und baue dir eine eigene Übungsdatenbank auf.`
              : 'Für deine Suche wurden keine Übungen gefunden.'
          }
          action={
            exercises.length === 0 ? (
              <PrimaryButton icon={<Plus size={18} />} onClick={openCreateModal}>
                Übung erstellen
              </PrimaryButton>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onEdit={() => openEditModal(exercise)}
              onDelete={() => setPendingDeleteId(exercise.id)}
            />
          ))}
        </div>
      )}

      {/* [Basis] Formular zum Anlegen/Bearbeiten. */}
      <ExerciseFormModal
        open={modalOpen}
        exercise={modalExercise}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      {/* [Basis] Sicherheitsabfrage vor dem Löschen. */}
      <ConfirmDialog
        open={Boolean(pendingDeleteExercise)}
        title="Übung löschen?"
        description={
          pendingDeleteExercise
            ? `„${pendingDeleteExercise.name}“ wird unwiderruflich gelöscht und aus allen Plänen entfernt.`
            : undefined
        }
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) deleteExercise(pendingDeleteId);
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
