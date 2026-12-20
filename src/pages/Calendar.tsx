// ====================================================================================================
// Dateiname: Calendar.tsx (Ordner: src/pages)
// Chunks:    C6 · C6a · C7 · C7a
// Aufgabe:   Seite „Kalender“: Monatsansicht, gewählter Tag mit Plänen, Pläne auf Tage legen und
//            Serien- Termine austragen.
// Erklärung: Die Seite zeigt einen Monat und darunter oder daneben den gewählten Tag. Sie hat keine
//            eigene Terminliste, sondern zeigt die Pläne an ihrem Datum. Dadurch passen Kalender
//            und Pläne immer zusammen. Man kann Pläne auf einen Tag legen und einzelne Termine
//            einer Serie austragen. Die Berechnungen kommen aus lib/calendar.ts und
//            lib/recurrence.ts.
// ====================================================================================================

// [C6] Neue Seite – Kalender mit Monatsansicht, um Trainings konkret zu planen.
// Termine sind die Pläne der aktiven Sportart an ihrem Datum (`plan.date`) – keine zweite Terminliste,
// damit Kalender und Plan nie voneinander abweichen. Planen im Kalender: neuen Plan für einen Tag anlegen
// oder einen vorhandenen Plan auf den Tag legen (Abstimmung im Team).
// [C7a] Termine von Serien austragen (nur dieser / dieser und folgende / ganze Serie) und wiederherstellen.
// [C7] Uhrzeit vor dem Plannamen, Serien-Termine (Wiederholungen) und passende Aktionen für Serien.
// [C6a] Neues Design – Tage nur als Zahlen ohne Kästchen/Rahmen; Status „Heute / Ausstehend / Vergangen“ statt „Überfällig“.
// [C6 · C7a] React-Bausteine, Router und Symbole.
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, CalendarX, ChevronLeft, ChevronRight, ClipboardList, Clock, MoveRight, Pencil, Repeat, Undo2 } from 'lucide-react';
// [C6] App-Daten, Sportart und Bausteine.
import { useAppData } from '../context/AppDataContext';
import { useSport } from '../context/SportContext';
import { IconButton } from '../components/IconButton';
import { PrimaryButton } from '../components/PrimaryButton';
import { Modal } from '../components/Modal';
// [C6] Kalender-Helfer: Wochentage, Monatsraster, Termine je Tag.
import {
  WEEKDAY_LABELS,
  formatLongDay,
  formatMonthTitle,
  getCalendarEntries,
  getMonthGrid,
  shiftMonth,
  type CalendarDay,
} from '../lib/calendar';
// [C6 · C6a · C7a] Datums- und Zeit-Helfer.
import { parseDateKey, todayKey, type DateKey } from '../lib/dateKey';
import { formatDate, formatDuration } from '../lib/time';
// [C6a] Plan-Status statt isOverdue().
import { PLAN_STATUS_META, PLAN_STATUS_ORDER, getPlanStatus } from '../lib/planStatus';
import { PlanStatusBadge } from '../components/PlanStatusBadge';
// [C7] Wiederholungen.
import { addDays, describeRecurrence, weekdayOf, withException, withoutException } from '../lib/recurrence';
// [C6 · C7a] Datentypen.
import type { Recurrence } from '../types';
import type { Exercise, TrainingPlan } from '../types';

// [C6] Die Kalenderseite.
export function Calendar() {
  // [C6] Pläne, Übungen, Sportart und Seitenwechsel.
  const { plans, exercises, updatePlan } = useAppData();
  const { sport } = useSport();
  const navigate = useNavigate();

  // [C6 · C7a] Heute, angezeigter Monat, gewählter Tag und offene Dialoge.
  const today = todayKey();
  const [view, setView] = useState(() => {
    const now = parseDateKey(today);
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedKey, setSelectedKey] = useState<DateKey>(today);
  const [assignOpen, setAssignOpen] = useState(false);
  // [C7a] Serie, deren Termin gerade ausgetragen werden soll (öffnet den Auswahldialog).
  const [removeTarget, setRemoveTarget] = useState<TrainingPlan | null>(null);

  // [C6 · C7a] Tage des angezeigten Monats (6 Wochen, inkl. Nachbarmonate).
  const grid = useMemo(() => getMonthGrid(view.year, view.month), [view]);
  // [C6] Termine für das gesamte sichtbare Raster (inkl. angedeuteter Tage aus Vor-/Folgemonat).
  const entries = useMemo(
    () => getCalendarEntries(plans, grid[0].key, grid[grid.length - 1].key),
    [plans, grid],
  );
  // [C6] Der gewählte Tag kann außerhalb des Rasters liegen (z. B. nach dem Blättern) – eigene Abfrage.
  const selectedPlans = useMemo(
    () => getCalendarEntries(plans, selectedKey, selectedKey).get(selectedKey) ?? [],
    [plans, selectedKey],
  );

  // [C7a] Am gewählten Tag ausgetragene Serien-Termine – werden gedimmt mit „Wiederherstellen“ angezeigt.
  const skippedPlans = useMemo(
    () => plans.filter((plan) => plan.recurrence?.exceptions.includes(selectedKey)),
    [plans, selectedKey],
  );

  // [C6] Tag anklicken.
  function selectDay(day: CalendarDay) {
    setSelectedKey(day.key);
    // [C6] Klick auf einen angedeuteten Tag aus dem Nachbarmonat wechselt in diesen Monat.
    if (!day.inMonth) {
      const date = parseDateKey(day.key);
      setView({ year: date.getFullYear(), month: date.getMonth() });
    }
  }

  // [C6 · C7 · C7a] Knopf „Heute“: zum aktuellen Monat und Tag springen.
  function goToToday() {
    const now = parseDateKey(today);
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedKey(today);
  }

  // [C6] Datum eines Plans setzen/entfernen. Bis C7 hat ein Plan genau ein Datum – „hierher legen“ verschiebt ihn.
  // [C7] Bei Serien setzt „hierher legen“ den STARTTERMIN neu. Bei wöchentlichen Serien wird der Wochentag des
  //     gewählten Tages ergänzt, falls er fehlt – sonst läge auf dem gewählten Tag gar kein Termin.
  //     „Datum entfernen“ gibt es nur für Einzeltermine (bei Serien: „Serie bearbeiten“).
  // [C7a] Bei Serien gibt es „Austragen“ jetzt auch – mit Auswahl im Dialog (siehe removeOccurrence).
  function setPlanDate(plan: TrainingPlan, date: DateKey | null) {
    let recurrence = date ? plan.recurrence : null;
    if (date && recurrence?.freq === 'weekly' && !recurrence.weekdays.includes(weekdayOf(date))) {
      recurrence = { ...recurrence, weekdays: [...recurrence.weekdays, weekdayOf(date)].sort() };
    }
    if (date && recurrence?.until && recurrence.until < date) recurrence = { ...recurrence, until: null };
    savePlan(plan, date, recurrence);
  }

  // [C7a] Gemeinsamer Speicherweg für Datum/Regel (alle übrigen Planfelder bleiben unverändert).
  function savePlan(plan: TrainingPlan, date: DateKey | null, recurrence: Recurrence | null) {
    updatePlan(plan.id, {
      name: plan.name,
      description: plan.description,
      targetGroup: plan.targetGroup,
      date,
      exerciseIds: plan.exerciseIds,
      time: plan.time,
      recurrence,
    });
  }

  // [C7a] Termin einer Serie austragen.
  //   'single'    → nur dieser Termin (wird als Ausnahme gespeichert, wiederherstellbar)
  //   'following' → dieser und alle folgenden (Serie endet am Vortag; liegt das vor dem Start, wird alles ausgetragen)
  //   'all'       → ganze Serie (Plan behält Inhalt, hat danach weder Datum noch Wiederholung)
  function removeOccurrence(plan: TrainingPlan, day: DateKey, scope: 'single' | 'following' | 'all') {
    const rule = plan.recurrence;
    if (!rule || scope === 'all') return savePlan(plan, null, null);
    if (scope === 'single') return savePlan(plan, plan.date, withException(rule, day));
    const lastDay = addDays(day, -1);
    if (!plan.date || lastDay < plan.date) return savePlan(plan, null, null);
    savePlan(plan, plan.date, { ...rule, until: rule.until && rule.until < lastDay ? rule.until : lastDay });
  }

  // [C7] Pläne, die am gewählten Tag ohnehin einen Termin haben, stehen nicht zur Auswahl.
  // [C7a] Ebenso Serien, deren Termin hier ausgetragen ist – die werden direkt am Tag wiederhergestellt.
  // [C6 · C7a] Pläne, die man auf den gewählten Tag legen kann (alphabetisch).
  const assignablePlans = plans
    .filter((plan) => !selectedPlans.some((p) => p.id === plan.id) && !skippedPlans.some((p) => p.id === plan.id))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  return (
    <div className="flex flex-col gap-6 pb-10">
      {/* [C6] Kopfbereich im gleichen Stil wie Statistiken/Einstellungen. */}
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold text-ink">Kalender</h1>
        <p className="text-sm text-muted">Trainings für {sport.name} planen</p>
      </header>

      {/* [C6] Tagesspalte erst ab 2xl neben dem Raster – darunter bleibt das Raster breit genug für Plannamen. */}
      <div className="flex flex-col gap-6 2xl:grid 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:items-start">
        {/* [C6] Monatsansicht */}
        <section aria-label="Monatsansicht" className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-3 sm:p-5">
          {/* [C6 · C6a] Monat zurück, Monatsname, Monat vor, Heute. */}
          <div className="flex items-center gap-2">
            <IconButton
              icon={<ChevronLeft size={18} />}
              label="Vorheriger Monat"
              onClick={() => setView((v) => shiftMonth(v.year, v.month, -1))}
            />
            <h2 className="min-w-0 flex-1 text-center font-display text-lg font-bold text-ink sm:flex-none sm:px-2" aria-live="polite">
              {formatMonthTitle(view.year, view.month)}
            </h2>
            <IconButton
              icon={<ChevronRight size={18} />}
              label="Nächster Monat"
              onClick={() => setView((v) => shiftMonth(v.year, v.month, 1))}
            />
            {/* [C6] Gleicher runder Stil wie die Pfeil-Buttons (IconButton), damit die Leiste einheitlich wirkt. */}
            <button
              type="button"
              onClick={goToToday}
              className="ml-auto inline-flex h-10 shrink-0 items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-surface-2"
            >
              Heute
            </button>
          </div>

          {/* [C6a] Raster ohne Zellrahmen – nur Wochentage und Tageszahlen. */}
          <div className="grid grid-cols-7" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label} className="text-center text-xs font-semibold text-muted-2">
                {label}
              </span>
            ))}
          </div>

          {/* [C6 · C6a] Ein Feld pro Tag. */}
          <div className="grid grid-cols-7 gap-y-1">
            {grid.map((day) => (
              <DayCell
                key={day.key}
                day={day}
                plans={entries.get(day.key) ?? []}
                isToday={day.key === today}
                isSelected={day.key === selectedKey}
                onSelect={() => selectDay(day)}
              />
            ))}
          </div>

          {/* [C6a] Legende der drei Zustände – Farbe ist nie die einzige Information (auch im Screenreader-Text). */}
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted">
            {PLAN_STATUS_ORDER.map((status) => (
              <li key={status} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${PLAN_STATUS_META[status].dotClass}`} aria-hidden="true" />
                {PLAN_STATUS_META[status].label}
              </li>
            ))}
          </ul>
        </section>

        {/* [C6] Gewählter Tag – Liste der Pläne und Aktionen zum Planen. */}
        <section aria-label="Gewählter Tag" className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5">
          {/* [C6] Überschrift des gewählten Tags. */}
          <div>
            <p className="text-xs text-muted-2">{selectedKey === today ? 'Heute' : 'Gewählter Tag'}</p>
            <h2 className="font-display text-lg font-bold text-ink">{formatLongDay(selectedKey)}</h2>
          </div>

          {/* [C6 · C7a] Kein Training → Hinweis, sonst Liste der Pläne. */}
          {selectedPlans.length === 0 && skippedPlans.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
              Kein Training geplant.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {/* [C6 · C7 · C7a] Geplante Pläne dieses Tages. */}
              {selectedPlans.map((plan) => (
                <PlanRow
                  key={plan.id}
                  plan={plan}
                  dayKey={selectedKey}
                  exercises={exercises}
                  onUnschedule={() => (plan.recurrence ? setRemoveTarget(plan) : setPlanDate(plan, null))}
                  onEditSeries={() => navigate(`/plaene/${plan.id}/bearbeiten`)}
                />
              ))}
              {/* [C7a] Ausgetragene Serien-Termine – gedimmt, durchgestrichen, mit „Wiederherstellen“. */}
              {skippedPlans.map((plan) => (
                <li
                  key={`skipped-${plan.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-dashed border-border p-3"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-muted line-through decoration-muted-2">
                      {plan.time && <span className="mr-1.5 tabular-nums">{plan.time}</span>}
                      {plan.name}
                    </span>
                    <span className="mt-1 flex items-center gap-1 text-xs text-muted-2">
                      <CalendarX size={12} aria-hidden="true" /> Ausgetragen
                    </span>
                  </span>
                  <IconButton
                    icon={<Undo2 size={16} />}
                    label={`Termin von „${plan.name}“ wiederherstellen`}
                    onClick={() => plan.recurrence && savePlan(plan, plan.date, withoutException(plan.recurrence, selectedKey))}
                  />
                </li>
              ))}
            </ul>
          )}

          {/* [C6] Neuer Plan für diesen Tag / vorhandenen Plan hierher legen. */}
          <div className="flex flex-col gap-2">
            <PrimaryButton
              icon={<CalendarPlus size={18} />}
              className="h-12"
              onClick={() => navigate(`/plaene/neu?datum=${selectedKey}`)}
            >
              Neuer Plan für diesen Tag
            </PrimaryButton>
            <PrimaryButton
              variant="ghost"
              icon={<MoveRight size={18} />}
              className="h-12 border border-border"
              onClick={() => setAssignOpen(true)}
            >
              Plan hierher legen
            </PrimaryButton>
          </div>
        </section>
      </div>

      {/* [C6] Vorhandenen Plan auf den gewählten Tag legen. */}
      <Modal open={assignOpen} title="Plan hierher legen" onClose={() => setAssignOpen(false)}>
        {/* [C6 · C7] Erklärung. */}
        <p className="mb-4 text-sm text-muted">
          Wähle einen {sport.name}-Plan für {formatLongDay(selectedKey)}. Ein Einzeltermin wird auf diesen Tag
          verschoben; bei einer Serie beginnt sie neu an diesem Tag.
        </p>
        {/* [C6] Keine weiteren Pläne → Hinweis, sonst Auswahlliste. */}
        {assignablePlans.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            Keine weiteren {sport.name}-Pläne vorhanden.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {/* [C6 · C6a · C7 · C7a] Ein Knopf je Plan; Klick legt ihn auf den Tag. */}
            {assignablePlans.map((plan) => (
              <li key={plan.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPlanDate(plan, selectedKey);
                    setAssignOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl border border-border bg-bg-soft px-4 py-3 text-left transition hover:border-primary"
                >
                  <ClipboardList size={18} className="shrink-0 text-muted-2" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{plan.name}</span>
                    {/* [C6a] Bisheriges Datum mit Status statt roter „Überfällig“-Farbe. */}
                    <span className="block text-xs text-muted-2">
                      {/* [C7] Serien zeigen ihre Regel statt eines einzelnen Datums. */}
                      {plan.recurrence
                        ? `Serie: ${describeRecurrence(plan.recurrence, plan.date)}`
                        : plan.date
                          ? `Bisher: ${formatDate(plan.date)}${statusSuffix(plan.date)}`
                          : 'Noch ohne Datum'}
                    </span>
                  </span>
                  <MoveRight size={16} className="shrink-0 text-muted-2" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* [C7a] Austragen bei Serien – Auswahl wie in gängigen Kalender-Apps. Gleicher Dialog-Rahmen (Modal) und
          Listen-Buttons wie „Plan hierher legen“, damit beide Kalender-Dialoge zusammenpassen. */}
      <Modal open={removeTarget !== null} title="Training austragen" onClose={() => setRemoveTarget(null)}>
        {removeTarget && (
          <>
            <p className="mb-4 text-sm text-muted">
              „{removeTarget.name}“ ist ein wiederkehrendes Training. Was soll ab {formatLongDay(selectedKey)} ausgetragen
              werden?
            </p>
            {/* [C6 · C6a · C7a] Drei Möglichkeiten zum Austragen. */}
            <ul className="flex flex-col gap-2">
              {(
                [
                  ['single', 'Nur diesen Termin', 'Die Serie läuft weiter. Wiederherstellen ist jederzeit möglich.'],
                  ['following', 'Diesen und alle folgenden', 'Die Serie endet am Vortag.'],
                  ['all', 'Ganze Serie', 'Der Plan bleibt erhalten, hat aber keinen Termin mehr.'],
                ] as const
              ).map(([scope, title, hint]) => (
                <li key={scope}>
                  <button
                    type="button"
                    onClick={() => {
                      removeOccurrence(removeTarget, selectedKey, scope);
                      setRemoveTarget(null);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-border bg-bg-soft px-4 py-3 text-left transition hover:border-primary"
                  >
                    <CalendarX size={18} className="shrink-0 text-muted-2" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{title}</span>
                      <span className="block text-xs text-muted-2">{hint}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>
    </div>
  );
}

// [C6a] Status-Text für die Planauswahl, z. B. „ · Vergangen“.
function statusSuffix(date: string): string {
  const status = getPlanStatus(date);
  return status ? ` · ${PLAN_STATUS_META[status].label}` : '';
}

// [C6] Ein Tag im Raster. Handy: Tageszahl + Punkte; ab md: Tageszahl + Plannamen.
// [C6a] Ohne Kästchen und Rahmen – der Tag ist nur seine Zahl. Hervorhebungen sitzen als Kreis direkt um die Zahl:
//      gewählt = gefüllter Kreis im blauen Verlauf (wie aktive Navigation), heute = zart getönter Kreis in Akzentfarbe.
//      Termine als Punkte bzw. Namen in der Farbe ihres Status (Heute / Ausstehend / Vergangen).
function DayCell({
  day,
  plans,
  isToday,
  isSelected,
  onSelect,
}: {
  day: CalendarDay;
  plans: TrainingPlan[];
  isToday: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  // [C6 · C6a · C7] Status des Tages, Ansagetext und Höchstzahl sichtbarer Namen.
  // [C6a] Alle Pläne eines Tages teilen sich den Status des Tages.
  const status = plans.length > 0 ? getPlanStatus(day.key) : null;
  const meta = status ? PLAN_STATUS_META[status] : null;
  const countLabel = plans.length === 0 ? 'kein Training' : plans.length === 1 ? '1 Plan' : `${plans.length} Pläne`;
  const MAX_NAMES = 2;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      // [C6] Vollständige Ansage für Screenreader, z. B. „Montag, 16. November 2026, 2 Pläne, heute“.
      // [C6a] Status statt „überfällig“ („…, 1 Plan, vergangen“).
      aria-label={`${formatLongDay(day.key)}, ${countLabel}${isToday ? ', heute' : status ? `, ${meta!.label.toLowerCase()}` : ''}`}
      className={`group flex h-14 min-w-0 flex-col items-center gap-1 rounded-xl pt-1 outline-none focus-visible:ring-2 focus-visible:ring-primary md:h-28 md:pt-2 ${
        day.inMonth ? '' : 'opacity-40'
      }`}
    >
      {/* [C6a] Die Tageszahl selbst – Kreis nur bei „gewählt“ und „heute“, sonst schlicht. */}
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm leading-none transition ${
          isSelected
            ? 'bg-gradient-to-br from-primary to-primary-dark font-bold text-white shadow-[0_6px_16px_rgba(37,99,235,0.35)]'
            : isToday
              ? 'bg-accent/15 font-extrabold text-accent group-hover:bg-accent/25'
              : `font-semibold group-hover:bg-surface-2 ${day.inMonth ? 'text-ink' : 'text-muted-2'}`
        }`}
      >
        {day.dayOfMonth}
      </span>

      {/* [C6] Handy – bis zu 3 Punkte. [C6a] in der Farbe des Status. */}
      {meta && (
        <span className="flex gap-0.5 md:hidden" aria-hidden="true">
          {plans.slice(0, 3).map((plan) => (
            <span key={plan.id} className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
          ))}
        </span>
      )}

      {/* [C6] Desktop – Plannamen (max. 2) + „+n“. [C6a] schlichte Textzeilen mit Status-Punkt statt farbiger Kästchen. */}
      {meta && (
        <span className="hidden w-full min-w-0 flex-col items-center gap-0.5 px-1 md:flex" aria-hidden="true">
          {plans.slice(0, MAX_NAMES).map((plan) => (
            <span key={plan.id} className={`flex max-w-full min-w-0 items-center gap-1 text-[11px] font-semibold ${meta.textClass}`}>
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
              {/* [C7] Uhrzeit vor dem Namen. */}
              <span className="truncate">
                {plan.time && <span className="tabular-nums opacity-80">{plan.time} </span>}
                {plan.name}
              </span>
            </span>
          ))}
          {plans.length > MAX_NAMES && <span className="text-[11px] text-muted">+{plans.length - MAX_NAMES} weitere</span>}
        </span>
      )}
    </button>
  );
}

// [C6] Plan in der Tagesliste – Anzeigen-Link und „Datum entfernen“.
// [C6a] Status-Badge statt „Überfällig“; Pläne des Tages mit Akzent-Rahmen wie in der Plankarte.
// [C7] Uhrzeit, Serien-Hinweis mit Regel; bei Serien „Serie bearbeiten“ statt „Datum entfernen“.
//     Der Status bezieht sich auf DIESEN Termin (dayKey), nicht auf die ganze Serie.
function PlanRow({
  plan,
  dayKey,
  exercises,
  onUnschedule,
  onEditSeries,
}: {
  plan: TrainingPlan;
  dayKey: DateKey;
  exercises: Exercise[];
  onUnschedule: () => void;
  onEditSeries: () => void;
}) {
  // [C6] Gesamtdauer des Plans.
  const totalSeconds = plan.exerciseIds
    .map((id) => exercises.find((e) => e.id === id))
    .filter((e): e is Exercise => Boolean(e))
    .reduce((sum, e) => sum + e.durationSeconds, 0);
  // [C6 · C6a · C7] Status dieses Termins.
  const status = getPlanStatus(dayKey);

  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border bg-bg-soft p-3 ${status === 'heute' ? 'border-accent/60' : 'border-border'}`}
    >
      {/* [C6 · C6a · C7 · C7a] Link zum Plan: Uhrzeit, Name, Dauer, Status und ggf. Serie. */}
      <Link to={`/plaene/${plan.id}`} className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink hover:underline">
          {plan.time && <span className="mr-1.5 tabular-nums text-accent">{plan.time}</span>}
          {plan.name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-2">
          <span className="inline-flex items-center gap-1">
            <Clock size={12} /> {formatDuration(totalSeconds)}
          </span>
          {status && <PlanStatusBadge status={status} />}
        </span>
        {plan.recurrence && (
          <span className="mt-1 flex items-center gap-1 text-xs text-muted">
            <Repeat size={12} aria-hidden="true" /> {describeRecurrence(plan.recurrence, plan.date)}
          </span>
        )}
      </Link>
      {/* [C7a] Bei Serien zusätzlich „Austragen“ (öffnet die Auswahl), daneben weiterhin „Serie bearbeiten“. */}
      {plan.recurrence && (
        <IconButton icon={<Pencil size={16} />} label={`Serie „${plan.name}“ bearbeiten`} onClick={onEditSeries} />
      )}
      {/* [C6 · C7a] Austragen bzw. Datum entfernen. */}
      <IconButton
        icon={<CalendarX size={16} />}
        label={plan.recurrence ? `Termin von „${plan.name}“ austragen` : `Datum von „${plan.name}“ entfernen`}
        onClick={onUnschedule}
      />
    </li>
  );
}
