// ====================================================================================================
// Dateiname: trainerFeatures.ts (Ordner: src/lib)
// Chunks:    C9
// Aufgabe:   Liste der abschaltbaren Trainer-Funktionen (Zielgruppe, Schwierigkeitsgrad) mit
//            Standardwerten.
// Erklärung: Eine Liste der Funktionen, die man ein- und ausschalten kann, mit Titel, Erklärung und
//            Symbol. Am Anfang ist alles eingeschaltet. Die Einstellungen lesen diese Liste, ein
//            neuer Schalter muss also nur hier ergänzt werden.
// ====================================================================================================

// [C9] Ein-/ausschaltbare Trainer-Funktionen. Eine zentrale Liste – neue Schalter werden nur hier ergänzt,
// Einstellungs-Karte und Speicherung übernehmen sie automatisch.
// [C9] Symbole und Typ für Symbole.
import { Gauge, Users } from 'lucide-react';
import type { ComponentType } from 'react';

// [C9] Namen der Schalter und ihr Zustand (ein/aus).
export type TrainerFeatureKey = 'targetGroup' | 'difficulty';

export type TrainerFeatures = Record<TrainerFeatureKey, boolean>;

// [C9] Beschreibung eines Schalters für die Einstellungen.
export interface TrainerFeatureDefinition {
  key: TrainerFeatureKey;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

// [C9] Die Schalter mit Text und Symbol.
export const TRAINER_FEATURES: TrainerFeatureDefinition[] = [
  {
    key: 'targetGroup',
    label: 'Zielgruppe',
    description: 'Zielgruppe bei Trainingsplänen erfassen und anzeigen.',
    icon: Users,
  },
  {
    key: 'difficulty',
    label: 'Schwierigkeitsgrad',
    description: 'Schwierigkeitsgrad bei Übungen erfassen, anzeigen und in den Statistiken auswerten.',
    icon: Gauge,
  },
];

// [C9] Standard = alles eingeschaltet → für bestehende Nutzer:innen sieht die App unverändert aus.
export const DEFAULT_TRAINER_FEATURES: TrainerFeatures = { targetGroup: true, difficulty: true };

/** [C9] Gespeicherte Schalter defensiv einlesen; fehlende/ungültige Werte → Standard (eingeschaltet). */
export function sanitizeTrainerFeatures(value: unknown): TrainerFeatures {
  const result = { ...DEFAULT_TRAINER_FEATURES };
  if (!value || typeof value !== 'object') return result;
  for (const { key } of TRAINER_FEATURES) {
    const v = (value as Record<string, unknown>)[key];
    if (typeof v === 'boolean') result[key] = v;
  }
  return result;
}
