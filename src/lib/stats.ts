// ====================================================================================================
// Datei: src/lib/stats.ts
// Zweck: Rechenregeln für die Statistik: Nutzung der Übungen und durchschnittliche Plandauer.
// Chunks in dieser Datei: Basis · C4
// ====================================================================================================

// [Basis] Datentypen für Übungen und Pläne.
import type { Exercise, TrainingPlan } from '../types';

// [Basis] Eine Übung mit der Zahl ihrer Verwendungen.
export interface ExerciseUsage {
  exercise: Exercise;
  count: number;
}

// [Basis · C4] Zählt, in wie vielen Plänen jede Übung vorkommt – sortiert nach Häufigkeit, dann Name.
export function computeExerciseUsage(plans: TrainingPlan[], exercises: Exercise[]): ExerciseUsage[] {
  const counts = new Map<string, number>();
  for (const plan of plans) {
    for (const exerciseId of plan.exerciseIds) {
      counts.set(exerciseId, (counts.get(exerciseId) ?? 0) + 1);
    }
  }
  return exercises
    .map((exercise) => ({ exercise, count: counts.get(exercise.id) ?? 0 }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || a.exercise.name.localeCompare(b.exercise.name));
}

// [C4] Liefert die durchschnittliche Plandauer in SEKUNDEN. Erst alle Sekunden aufsummieren, dann einmal auf
// ganze Sekunden runden – nicht pro Übung runden, sonst wird die Summe ungenau.
export function computeAverageDuration(plans: TrainingPlan[], exercises: Exercise[]): number {
  if (plans.length === 0) return 0;
  const total = plans.reduce((sum, plan) => {
    const planSeconds = plan.exerciseIds.reduce((planSum, exerciseId) => {
      const exercise = exercises.find((e) => e.id === exerciseId);
      return planSum + (exercise?.durationSeconds ?? 0);
    }, 0);
    return sum + planSeconds;
  }, 0);
  return Math.round(total / plans.length);
}
