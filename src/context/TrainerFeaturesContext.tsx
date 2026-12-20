// ====================================================================================================
// Dateiname: TrainerFeaturesContext.tsx (Ordner: src/context)
// Chunks:    C9 · C9a
// Aufgabe:   Stellt allen Seiten die Schalter der Trainer-Funktionen bereit und speichert sie.
// Erklärung: Nicht jeder braucht Angaben wie Zielgruppe oder Schwierigkeitsgrad. Diese Datei merkt
//            sich, welche davon eingeschaltet sind, und sagt es allen Seiten. Ausschalten versteckt
//            die Angaben nur, gelöscht wird nichts.
// ====================================================================================================

// [C9] Neuer Context – Trainer-Funktionen (Zielgruppe, Schwierigkeitsgrad) app-weit ein-/ausschalten.
// Gilt für die ganze App, nicht je Sportart (Abstimmung im Team): Die Schalter beschreiben, wie jemand als
// Trainer:in arbeitet, nicht die Sportart. Ausschalten blendet nur aus – gespeicherte Werte bleiben erhalten.
// [C9 · C9a] React-Bausteine, Speicherfunktionen und die Liste der Schalter.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadJSON, saveJSON } from '../lib/storage';
import { TRAINER_FEATURES, sanitizeTrainerFeatures, type TrainerFeatureKey, type TrainerFeatures } from '../lib/trainerFeatures';

// [C9 · C9a] Was der Context anbietet: aktuelle Schalter und Funktionen zum Umschalten.
interface TrainerFeaturesContextValue {
  features: TrainerFeatures;
  setFeature: (key: TrainerFeatureKey, enabled: boolean) => void;
  /** [C9a] Alle Trainer-Funktionen gleichzeitig ein- oder ausschalten (Hauptschalter). */
  setAllFeatures: (enabled: boolean) => void;
}

// [C9] Der Context selbst (leer, bis der Provider ihn füllt).
const TrainerFeaturesContext = createContext<TrainerFeaturesContextValue | null>(null);

// [C9] Provider: lädt die Schalter beim Start aus dem Speicher.
export function TrainerFeaturesProvider({ children }: { children: ReactNode }) {
  const [features, setFeatures] = useState<TrainerFeatures>(() =>
    sanitizeTrainerFeatures(loadJSON<unknown>('trainerFeatures', null)),
  );

  // [C9] Bei jeder Änderung speichern.
  useEffect(() => saveJSON('trainerFeatures', features), [features]);

  // [C9] Werte und Funktionen bündeln (nur neu, wenn sich die Schalter ändern).
  const value = useMemo<TrainerFeaturesContextValue>(
    () => ({
      features,
      // [C9 · C9a] Einen Schalter setzen.
      setFeature: (key, enabled) => setFeatures((prev) => ({ ...prev, [key]: enabled })),
      // [C9a] Über die zentrale Liste – künftige Schalter sind automatisch eingeschlossen.
      setAllFeatures: (enabled) =>
        setFeatures(Object.fromEntries(TRAINER_FEATURES.map(({ key }) => [key, enabled])) as TrainerFeatures),
    }),
    [features],
  );

  // [C9] Alle Bausteine darunter bekommen Zugriff.
  return <TrainerFeaturesContext.Provider value={value}>{children}</TrainerFeaturesContext.Provider>;
}

// [C9] Zugriff auf den Context aus einem Baustein; Fehler, wenn der Provider fehlt.
export function useTrainerFeatures(): TrainerFeaturesContextValue {
  const ctx = useContext(TrainerFeaturesContext);
  if (!ctx) throw new Error('useTrainerFeatures must be used within TrainerFeaturesProvider');
  return ctx;
}
