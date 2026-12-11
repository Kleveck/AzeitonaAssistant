import { Check, SkipForward } from "lucide-react"
import { Card, Chip, Field, SecondaryButton, Sheet, fieldClass } from "@/components/ui"
import { runProgress, runSteps, scoreLabel } from "@/lib/workouts"

// Barra com a percentagem de séries já feitas.
function ProgressBar({ percent }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <div className="h-full rounded-full bg-olive" style={{ width: `${percent}%` }} />
    </div>
  )
}

// Cartão do treino guiado: série atual, alvo de repetições, feita / saltar.
export function WorkoutRunCard({ run, exercises, stepIndex, focusId, onFocus, lastSet, reps, weight, onReps, onWeight, onDone, onSkip, onFinish, timerBlock }) {
  const steps = runSteps(run)
  const progress = runProgress(run)
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const step = stepIndex >= 0 ? steps[stepIndex] : null
  const exercise = step ? byId.get(step.exerciseId) : null

  return (
    <Card className="space-y-3 p-3.5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Exercícios do treino">
        {run.plan.map((item) => {
          const resolved = steps.filter((entry, index) => entry.exerciseId === item.exerciseId && run.results[index]).length
          const name = byId.get(item.exerciseId)?.name ?? "Exercício"
          return (
            <Chip key={item.exerciseId} selected={step?.exerciseId === item.exerciseId} onClick={() => onFocus(item.exerciseId)}>
              {name} · {resolved}/{item.sets}
            </Chip>
          )
        })}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-olive-dark/75">
          <span>{progress.done} de {progress.total} séries feitas{progress.skipped > 0 ? ` · ${progress.skipped} ${progress.skipped === 1 ? "saltada" : "saltadas"}` : ""}</span>
          <span>{progress.percent}%</span>
        </div>
        <ProgressBar percent={progress.percent} />
      </div>

      {timerBlock}

      {step ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-cream p-3">
            <p className="truncate text-sm font-bold text-olive-deep">{exercise?.name ?? "Exercício"}</p>
            <p className="text-xs text-olive-dark/75">Série {step.setNo} de {step.of} · alvo {step.reps} repetições</p>
          </div>
          <div className="flex items-end gap-2">
            <Field label="Repetições" htmlFor="run-reps" className="flex-1"><input id="run-reps" type="number" min="1" step="1" inputMode="numeric" value={reps} onChange={(event) => onReps(event.target.value)} placeholder={String(step.reps)} className={fieldClass} /></Field>
            <Field label="Carga (kg)" htmlFor="run-weight" className="flex-1"><input id="run-weight" type="number" min="0" step="0.5" inputMode="decimal" value={weight} onChange={(event) => onWeight(event.target.value)} placeholder={lastSet ? String(lastSet.weight) : "0"} className={fieldClass} /></Field>
          </div>
          <div className="flex gap-2">
            <SecondaryButton onClick={onSkip} className="flex h-11 flex-1 items-center justify-center gap-1.5"><SkipForward className="size-4" />Saltar série</SecondaryButton>
            <button type="button" onClick={onDone} className="flex h-11 flex-[1.4] items-center justify-center gap-1.5 rounded-xl bg-olive text-[13px] font-extrabold text-cream-soft"><Check className="size-4" strokeWidth={3} />Série feita</button>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl bg-green-block p-3 text-sm font-semibold text-green-text">Todas as séries estão resolvidas.</p>
      )}

      <button type="button" onClick={onFinish} className="h-10 w-full rounded-xl border border-sand text-[13px] font-bold text-olive-deep">Terminar treino</button>
    </Card>
  )
}

// Resumo no fim do treino, com a pontuação.
export function RunSummary({ result, onSave, onContinue }) {
  return (
    <Sheet title="Treino terminado" onClose={onContinue}>
      <div className="space-y-4">
        <div className="rounded-3xl bg-strong p-5 text-center text-on-strong">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-on-strong-soft">Pontuação</p>
          <p className="font-display text-[56px] font-bold leading-none tabular-nums">{result.score}%</p>
          <p className="mt-1 text-sm font-bold">{scoreLabel(result.score)}</p>
        </div>
        <p className="text-center text-sm text-olive-dark">
          {result.done} de {result.total} séries feitas
          {result.skipped > 0 ? ` · ${result.skipped} ${result.skipped === 1 ? "saltada" : "saltadas"}` : ""}
          {result.pending > 0 ? ` · ${result.pending} por fazer` : ""}
        </p>
        <div className="flex gap-2.5">
          <SecondaryButton onClick={onContinue} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Continuar</SecondaryButton>
          <button type="button" onClick={onSave} className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Guardar resultado</button>
        </div>
      </div>
    </Sheet>
  )
}
