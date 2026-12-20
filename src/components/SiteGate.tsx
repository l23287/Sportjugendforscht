// ====================================================================================================
// Dateiname: SiteGate.tsx (Ordner: src/components)
// Chunks:    Basis
// Aufgabe:   Passwort-Sperre vor der ganzen App: erst nach richtigem Passwort wird die App gezeigt.
// Erklärung: Die Datei zeigt zuerst nur ein Passwortfeld. Die Eingabe wird in einen Prüfwert
//            umgerechnet und mit dem gespeicherten verglichen. Stimmen beide, erscheint die App.
//            Das merkt sie sich nur bis zum Neuladen, danach muss man das Passwort wieder eingeben.
// ====================================================================================================

// [Basis] React-Bausteine und Symbol.
import { useState, type FormEvent, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
// [Basis] Bausteine der Anmeldeseite.
import { PrimaryButton } from './PrimaryButton';
import { BlobBackground } from './BlobBackground';
import { TrainerProLockup } from './Logo';
import { ImpressumDialog } from './ImpressumDialog';
import { DatenschutzDialog } from './DatenschutzDialog';
// [Basis] Formular-Stile, Hash-Funktion und der gespeicherte Passwort-Hash.
import { inputClass, labelClass } from '../lib/formStyles';
import { hashPassword } from '../lib/password';
import { SITE_PASSWORD_HASH } from '../lib/siteGate';

// [Basis] Sperre: zeigt `children` (die App) erst nach Freischaltung.
export function SiteGate({ children }: { children: ReactNode }) {
  // [Basis] Zustände: freigeschaltet, Eingabe, Fehlertext, Prüfung läuft, offene Dialoge.
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [impressumOpen, setImpressumOpen] = useState(false);
  const [datenschutzOpen, setDatenschutzOpen] = useState(false);

  // [Basis] Schon freigeschaltet → direkt die App.
  if (unlocked) return <>{children}</>;

  // [Basis] Formular absenden: Passwort hashen und mit dem gespeicherten Hash vergleichen.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!password) {
      setError('Bitte Passwort eingeben.');
      return;
    }
    setChecking(true);
    const hash = await hashPassword(password);
    setChecking(false);
    if (hash !== SITE_PASSWORD_HASH) {
      setError('Falsches Passwort.');
      return;
    }
    setUnlocked(true);
  }

  // [Basis] Anmeldeseite.
  return (
    <div className="relative flex min-h-dvh flex-col px-6 py-6">
      <BlobBackground />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        {/* [Basis] Logo, Schloss-Symbol, Überschrift und Hinweis. */}
        <div className="mb-8">
          <TrainerProLockup />
        </div>
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Lock size={20} />
        </div>
        <h1 className="font-display text-3xl font-extrabold text-ink">Zugang geschützt</h1>
        <p className="mt-2 text-sm text-muted">
          Dies ist eine private Website. Bitte gib das Zugangspasswort ein.
        </p>

        {/* [Basis] Passwort-Formular. */}
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <div>
            <label className={labelClass} htmlFor="site-gate-password">
              Zugangspasswort
            </label>
            <input
              id="site-gate-password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="off"
              autoFocus
            />
          </div>

          {/* [Basis] Fehlermeldung (leer oder falsch). */}
          {error && <p className="text-sm font-medium text-danger">{error}</p>}

          <PrimaryButton type="submit" fullWidth className="mt-2" disabled={checking}>
            {checking ? 'Prüfe…' : 'Weiter'}
          </PrimaryButton>
        </form>

        {/* [Basis] Links zu Datenschutz und Impressum. */}
        <div className="mt-6 flex items-center justify-center gap-3 text-[11px] text-muted-2">
          <button type="button" onClick={() => setDatenschutzOpen(true)} className="underline-offset-2 hover:underline">
            Datenschutz
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={() => setImpressumOpen(true)} className="underline-offset-2 hover:underline">
            Impressum
          </button>
        </div>
      </div>

      {/* [Basis] Die beiden Rechtstext-Dialoge. */}
      <DatenschutzDialog open={datenschutzOpen} onClose={() => setDatenschutzOpen(false)} />
      <ImpressumDialog open={impressumOpen} onClose={() => setImpressumOpen(false)} />
    </div>
  );
}
