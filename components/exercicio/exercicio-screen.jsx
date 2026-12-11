import { useEffect, useState } from "react"
import { Check, Pause, Pencil, Play, Plus, RotateCcw, Shuffle, Trash2, X } from "lucide-react"
import { MascotImage } from "@/components/ui/mascot"
import { RoundButton, ScreenHeader } from "@/components/layout/screen-header"
import { Segmented } from "@/components/ui/segmented"
import { ExercisePicker } from "./exercise-picker"
import { ExerciciosSection } from "./exercicios-section"
import { WorkoutPlanEditor } from "./workout-plan-editor"
import { RunSummary, WorkoutRunCard } from "./workout-run"
import { Card, Chip, Field, SecondaryButton, SectionTitle, Sheet, Tag, fieldClass } from "@/components/ui"
import { initialExercises, initialWorkoutPlan, initialWorkoutSessions } from "@/lib/data/azeitona-data"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { useLocalStorage } from "@/lib/hooks/use-local-storage"
import { formatDayLabel, toDateKey, weekDates, weekDays, weekdayIndex } from "@/lib/utils/dates"
import {
  DEFAULT_WORKOUT_MINUTES,
  buildRun,
  currentStepIndex,
  elapsedSeconds,
  exercisesByIds,
  initialTimer,
  isWorkoutDone,
  lastSetFor,
  normalizeExercise,
  normalizeItems,
  normalizeWorkout,
  recordStep,
  restRemaining,
  runProgress,
  runSteps,
  sortExercises,
  sortWorkouts,
  toggleTimer,
  toggleWorkoutDone,
  withoutExercise,
  workoutOccursOn,
} from "@/lib/workouts"

const sections = [
  { id: "treino", label: "Treino" },
  { id: "exercicios", label: "Exercícios" },
]

const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`

function WorkoutForm({ workout, exercises, onSave, onCancel }) {
  const [day, setDay] = useState(workout.day)
  const [title, setTitle] = useState(workout.title)
  const [detail, setDetail] = useState(workout.detail)
  const [duration, setDuration] = useState(String(workout.duration))
  const [items, setItems] = useState(() => normalizeWorkout(workout).items)
  const submit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    const minutes = parseInt(duration, 10)
    onSave({ ...workout, day, title: title.trim(), detail: detail.trim(), duration: Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_WORKOUT_MINUTES, items: normalizeItems({ items }), exerciseIds: items.map((item) => item.exerciseId) })
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold text-olive-dark/75">Dia da semana</span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dia da semana">
          {weekDays.map((item) => <Chip key={item.short} selected={day === item.short} onClick={() => setDay(item.short)}>{item.short}</Chip>)}
        </div>
      </div>
      <Field label="Nome" htmlFor="workout-title"><input id="workout-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Força" autoComplete="off" className={fieldClass} /></Field>
      <Field label="Descrição" htmlFor="workout-detail"><input id="workout-detail" value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="Ex.: Pernas e zona abdominal" autoComplete="off" className={fieldClass} /></Field>
      <Field label="Duração (minutos)" htmlFor="workout-duration"><input id="workout-duration" type="number" min="5" step="5" inputMode="numeric" value={duration} onChange={(event) => setDuration(event.target.value)} className={fieldClass} /></Field>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-bold text-olive-dark/75">Exercícios, séries e repetições</span>
        <WorkoutPlanEditor exercises={exercises} items={items} onChange={setItems} />
      </div>
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Guardar</button>
      </div>
    </form>
  )
}

// Treino improvisado: escolhe exercícios da biblioteca e começa.
function FreeWorkoutForm({ exercises, onStart, onCancel }) {
  const [ids, setIds] = useState([])
  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-sm text-olive-dark">Escolhe os exercícios pela ordem em que os vais fazer.</p>
      <ExercisePicker exercises={exercises} selectedIds={ids} onChange={setIds} />
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="button" disabled={ids.length === 0} onClick={() => onStart(ids)} className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft disabled:opacity-50">Começar treino</button>
      </div>
    </div>
  )
}

export function ExercicioScreen() {
  const [storedWorkouts, setWorkouts] = useFirebaseStorage("workouts", initialWorkoutPlan)
  const [sessions, setSessions] = useFirebaseStorage("workout-sessions", initialWorkoutSessions)
  // O cronómetro vive no armazenamento local para sobreviver à mudança de ecrã.
  const [storedExercises, setExercises] = useFirebaseStorage("exercises", initialExercises)
  const [section, setSection] = useState("treino")
  const [showFree, setShowFree] = useState(false)
  const [timer, setTimer] = useLocalStorage("azeitona-workout-timer", initialTimer)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [weight, setWeight] = useState("")
  const [reps, setReps] = useState("")
  const [editing, setEditing] = useState(null)
  const [showPlan, setShowPlan] = useState(false)
  const [summary, setSummary] = useState(null)
  const [results, setResults] = useFirebaseStorage("workout-results", [])

  const started = Boolean(timer.startedAt)
  const resting = Boolean(timer.restUntil) && timer.restUntil > nowMs

  useEffect(() => {
    if (!started && !resting) return undefined
    setNowMs(Date.now())
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [started, resting])

  const elapsed = elapsedSeconds(timer, nowMs)
  const restSeconds = restRemaining(timer, nowMs)
  const sessionSets = timer.sets

  const workouts = sortWorkouts(storedWorkouts.map(normalizeWorkout))
  const todayKey = toDateKey()
  const todays = workouts.filter((workout) => workoutOccursOn(workout, todayKey))
  const plannedToday = todays.find((workout) => !isWorkoutDone(workout, todayKey)) ?? todays[0]
  const exercises = sortExercises(storedExercises.map(normalizeExercise))
  // Treino improvisado em curso tem prioridade sobre o plano de hoje.
  const free = timer.free ?? null
  const today = free ? { id: null, title: "Treino improvisado", detail: "", duration: null, exerciseIds: free.exerciseIds, isFree: true } : plannedToday
  const run = timer.run ?? null
  const sessionExercises = exercisesByIds(exercises, run ? run.plan.map((item) => item.exerciseId) : today?.exerciseIds)
  const runStepIndex = run ? currentStepIndex(run, timer.exerciseId) : -1
  const runStep = run && runStepIndex >= 0 ? runSteps(run)[runStepIndex] : null
  const currentExercise = (runStep ? exercises.find((exercise) => exercise.id === runStep.exerciseId) : null)
    ?? sessionExercises.find((exercise) => exercise.id === timer.exerciseId) ?? sessionExercises[0] ?? null
  const lastSet = currentExercise ? lastSetFor(sessions, currentExercise.id) : null
  const weekKeys = weekDates(new Date()).map((date) => toDateKey(date))
  // Cada treino do plano tem a sua data nesta semana.
  const dateThisWeek = (workout) => weekKeys[weekDays.findIndex((item) => item.short === workout.day)]
  const completed = workouts.filter((workout) => isWorkoutDone(workout, dateThisWeek(workout))).length

  const toggleStart = () => {
    const guided = !free && !run && plannedToday && normalizeWorkout(plannedToday).items.length > 0
    if (guided) {
      const newRun = buildRun(normalizeWorkout(plannedToday), todayKey, Date.now())
      setTimer({ ...initialTimer, run: newRun, exerciseId: newRun.plan[0]?.exerciseId ?? null, startedAt: Date.now() })
      return
    }
    setTimer((current) => toggleTimer(current, Date.now()))
  }
  const resetTimer = () => {
    if (run && !window.confirm("Reiniciar? O progresso deste treino será perdido.")) return
    setTimer(initialTimer)
  }

  const logSet = () => {
    const parsedWeight = Number(weight || 0)
    const parsedReps = Number(reps)
    if (!Number.isFinite(parsedWeight) || !Number.isFinite(parsedReps) || parsedWeight < 0 || parsedReps <= 0) return
    setSessions((items) => [...items, { id: `set-${Date.now()}`, date: new Date().toISOString(), workoutId: today?.id ?? null, exercise: today?.title ?? "Treino livre", exerciseId: currentExercise?.id ?? null, exerciseName: currentExercise?.name ?? null, weight: parsedWeight, reps: parsedReps }])
    setWeight("")
    setReps("")
    setTimer((current) => ({ ...current, sets: current.sets + 1, restUntil: Date.now() + 60000 }))
  }

  // Treino guiado: regista a série atual como feita (repetições por omissão = alvo) ou salta-a.
  const runDone = () => {
    if (!run || !runStep) return
    const parsedReps = reps === "" ? runStep.reps : Number(reps)
    const parsedWeight = Number(weight || 0)
    if (!Number.isFinite(parsedReps) || parsedReps <= 0 || !Number.isFinite(parsedWeight) || parsedWeight < 0) return
    setSessions((items) => [...items, { id: `set-${Date.now()}`, date: new Date().toISOString(), workoutId: run.workoutId, runId: run.id, exercise: run.title, exerciseId: runStep.exerciseId, exerciseName: currentExercise?.name ?? null, weight: parsedWeight, reps: parsedReps, targetReps: runStep.reps }])
    setWeight("")
    setReps("")
    advanceRun(recordStep(run, runStepIndex, "done"), { rest: true })
  }
  const runSkip = () => {
    if (!run || !runStep) return
    setWeight("")
    setReps("")
    advanceRun(recordStep(run, runStepIndex, "skipped"), { rest: false })
  }
  const advanceRun = (nextRun, { rest }) => {
    const progress = runProgress(nextRun)
    setTimer((current) => ({ ...current, run: nextRun, sets: current.sets + (rest ? 1 : 0), restUntil: rest ? Date.now() + 60000 : current.restUntil }))
    if (progress.pending === 0) openSummary(nextRun)
  }
  const openSummary = (finishedRun) => {
    const progress = runProgress(finishedRun)
    setSummary({ run: finishedRun, ...progress, score: progress.percent, seconds: elapsedSeconds(timer, Date.now()) })
  }
  const saveSummary = () => {
    const { run: finishedRun, total, done, skipped, pending, score, seconds } = summary
    setResults((items) => [...items, { id: finishedRun.id, date: new Date().toISOString(), dateKey: finishedRun.dateKey, workoutId: finishedRun.workoutId, title: finishedRun.title, total, done, skipped, pending, score, seconds: Math.round(seconds) }].slice(-200))
    if (done > 0) {
      setWorkouts((items) => items.map((item) => {
        if (item.id !== finishedRun.workoutId) return item
        const workout = normalizeWorkout(item)
        return isWorkoutDone(workout, finishedRun.dateKey) ? item : toggleWorkoutDone(workout, finishedRun.dateKey)
      }))
    }
    setSummary(null)
    setTimer(initialTimer)
  }

  const toggleWorkout = (workout, dateKey) => {
    setWorkouts((items) => items.map((item) => (item.id === workout.id ? toggleWorkoutDone(normalizeWorkout(item), dateKey) : item)))
  }
  const saveWorkout = ({ isNew, ...values }) => {
    setWorkouts((items) => (items.some((item) => item.id === values.id)
      ? items.map((item) => (item.id === values.id ? values : item))
      : [...items, values]))
    setEditing(null)
  }
  const deleteWorkout = (workout) => {
    if (!window.confirm(`Apagar o treino "${workout.title}"?`)) return
    setWorkouts((items) => items.filter((item) => item.id !== workout.id))
  }
  const saveExercise = (values) => {
    setExercises((items) => (items.some((item) => item.id === values.id) ? items.map((item) => (item.id === values.id ? values : item)) : [...items, values]))
  }
  const deleteExercise = (exercise) => {
    if (!window.confirm(`Apagar o exercício "${exercise.name}"?\n\nSai também dos planos onde estiver.`)) return
    setExercises((items) => items.filter((item) => item.id !== exercise.id))
    setWorkouts((items) => withoutExercise(items, exercise.id))
    setTimer((current) => ({
      ...current,
      exerciseId: current.exerciseId === exercise.id ? null : current.exerciseId,
      free: current.free ? { ...current.free, exerciseIds: current.free.exerciseIds.filter((id) => id !== exercise.id) } : null,
    }))
  }
  const startFree = (exerciseIds) => {
    setTimer({ ...initialTimer, free: { exerciseIds }, exerciseId: exerciseIds[0] ?? null, startedAt: Date.now() })
    setShowFree(false)
  }
  const endFree = () => setTimer(initialTimer)
  const newWorkout = () => setEditing({ id: `workout-${Date.now()}`, day: weekDays[weekdayIndex(new Date())].short, title: "", detail: "", duration: DEFAULT_WORKOUT_MINUTES, doneDates: [], exerciseIds: [], isNew: true })

  // Histórico real: séries registadas, agrupadas por dia e treino.
  const history = [...Object.values(sessions.filter((set) => !set.runId).reduce((groups, set) => {
    const dateKey = toDateKey(new Date(set.date))
    const key = `${dateKey}-${set.workoutId ?? set.exercise}`
    groups[key] ??= { key, dateKey, exercise: set.exercise, sets: 0, maxWeight: 0 }
    groups[key].sets += 1
    groups[key].maxWeight = Math.max(groups[key].maxWeight, Number(set.weight) || 0)
    return groups
  }, {})), ...results.map((result) => ({ key: result.id, dateKey: result.dateKey, exercise: result.title, score: result.score, doneSets: result.done, totalSets: result.total }))]
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey)).slice(0, 5)

  const todayDone = today ? isWorkoutDone(today, todayKey) : false

  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader title="Exercício" actions={section === "treino" && <button type="button" onClick={() => setShowPlan(true)} className="min-h-11 text-[13px] font-bold text-active underline-offset-2 hover:underline">Plano semanal</button>} />
      <Segmented options={sections} value={section} onChange={setSection} label="Secções de exercício" className="mx-5 mb-2" />
      {section === "exercicios" && <ExerciciosSection exercises={exercises} onSave={saveExercise} onDelete={deleteExercise} />}
      {section === "treino" && <div className="flex-1 space-y-3 px-5 pb-8 pt-1">
        <div className="relative min-h-[176px] overflow-hidden rounded-[26px] bg-strong p-[18px] text-on-strong">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-on-strong-soft">{today?.isFree ? "Treino improvisado" : today ? "Treino de hoje" : "Hoje"}</p>
          <p className="mt-1.5 w-[180px] font-display text-[26px] font-bold leading-[1.05]">{today ? today.title : "Dia de descanso"}</p>
          <p className="mt-1.5 w-[170px] text-xs leading-relaxed text-on-strong-soft">{today ? (today.isFree ? `${sessionExercises.length} ${sessionExercises.length === 1 ? "exercício" : "exercícios"}` : [`${today.duration} min`, today.detail].filter(Boolean).join(" · ")) : "Alonga um pouco e descansa. Amanhã há mais."}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={toggleStart} className="flex h-10 items-center gap-1.5 rounded-full bg-on-strong px-4 text-[13px] font-extrabold text-strong">
              {started ? <Pause className="size-4" /> : <Play className="size-4" fill="currentColor" />}{started ? "Pausar" : "Começar"}
            </button>
            {today && !today.isFree && (
              <button type="button" onClick={() => toggleWorkout(today, todayKey)} aria-pressed={todayDone} className="flex h-10 items-center gap-1.5 rounded-full border border-on-strong/40 px-3.5 text-[13px] font-bold">
                {todayDone && <Check className="size-4" strokeWidth={3} />}{todayDone ? "Feito" : "Marcar feito"}
              </button>
            )}
          </div>
          {today?.isFree && (
            <button type="button" onClick={endFree} className="mt-2 flex h-9 items-center gap-1.5 rounded-full border border-on-strong/40 px-3 text-xs font-bold"><X className="size-3.5" />Terminar treino</button>
          )}
          <MascotImage pose="exercicio" alt="Azeitona a levantar o haltere" className="absolute -bottom-1.5 right-2 h-[168px] w-[104px]" />
        </div>

        {!free && (
          <button type="button" onClick={() => setShowFree(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-sand text-sm font-bold text-olive-deep">
            <Shuffle className="size-4" />Treino improvisado
          </button>
        )}

        {run ? (
          <WorkoutRunCard
            run={run}
            exercises={exercises}
            stepIndex={runStepIndex}
            onFocus={(exerciseId) => setTimer((current) => ({ ...current, exerciseId }))}
            lastSet={currentExercise ? lastSetFor(sessions, currentExercise.id) : null}
            reps={reps}
            weight={weight}
            onReps={setReps}
            onWeight={setWeight}
            onDone={runDone}
            onSkip={runSkip}
            onFinish={() => openSummary(run)}
            timerBlock={
              <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-olive-dark/75">{run ? "Tempo de treino" : `${currentExercise ? `${currentExercise.name} · ` : "Sessão atual · "}série ${sessionSets + 1}`}</p>
              <p className="font-display text-[34px] font-bold tabular-nums text-olive-deep">{formatTime(elapsed)}</p>
              <p className={`text-xs font-bold ${restSeconds > 0 ? "text-highlight-text" : "text-olive-dark/75"}`}>{restSeconds > 0 ? `Descanso: ${formatTime(restSeconds)}` : "Descanso de 60 s após cada série"}</p>
            </div>
            <div className="flex gap-2">
              <RoundButton label="Reiniciar cronómetro" onClick={resetTimer}><RotateCcw className="size-5" /></RoundButton>
              <RoundButton label={started ? "Pausar" : "Começar"} primary onClick={toggleStart}>{started ? <Pause className="size-5" /> : <Play className="size-5" fill="currentColor" />}</RoundButton>
            </div>
          </div>
            }
          />
        ) : (
        <Card className="p-3.5">
          {sessionExercises.length > 0 && (
            <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Exercício em execução">
              {sessionExercises.map((exercise) => <Chip key={exercise.id} selected={currentExercise?.id === exercise.id} onClick={() => setTimer((current) => ({ ...current, exerciseId: exercise.id }))}>{exercise.name}</Chip>)}
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-olive-dark/75">{currentExercise ? `${currentExercise.name} · ` : "Sessão atual · "}série {sessionSets + 1}</p>
              <p className="font-display text-[34px] font-bold tabular-nums text-olive-deep">{formatTime(elapsed)}</p>
              <p className={`text-xs font-bold ${restSeconds > 0 ? "text-highlight-text" : "text-olive-dark/75"}`}>{restSeconds > 0 ? `Descanso: ${formatTime(restSeconds)}` : "Descanso de 60 s após cada série"}</p>
            </div>
            <div className="flex gap-2">
              <RoundButton label="Reiniciar cronómetro" onClick={resetTimer}><RotateCcw className="size-5" /></RoundButton>
              <RoundButton label={started ? "Pausar" : "Começar"} primary onClick={toggleStart}>{started ? <Pause className="size-5" /> : <Play className="size-5" fill="currentColor" />}</RoundButton>
            </div>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <Field label="Repetições" htmlFor="set-reps" className="flex-1"><input id="set-reps" type="number" min="1" step="1" value={reps} onChange={(event) => setReps(event.target.value)} placeholder={lastSet ? String(lastSet.reps) : "12"} className={fieldClass} /></Field>
            <Field label="Carga (kg)" htmlFor="set-weight" className="flex-1"><input id="set-weight" type="number" min="0" step="0.5" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder={lastSet ? String(lastSet.weight) : "20"} className={fieldClass} /></Field>
            <button type="button" onClick={logSet} className="h-[46px] shrink-0 rounded-[14px] bg-olive px-3.5 text-[13px] font-extrabold text-cream-soft">Registar série</button>
          </div>
        </Card>
        )}

        <SectionTitle right={<span className="text-xs font-bold text-olive-dark/75">{completed} de {workouts.length} {workouts.length === 1 ? "treino" : "treinos"}</span>}>Esta semana</SectionTitle>
        <div className="grid grid-cols-7 gap-1.5">
          {weekKeys.map((key, index) => {
            const planned = workouts.filter((workout) => workoutOccursOn(workout, key))
            const done = planned.length > 0 && planned.every((workout) => isWorkoutDone(workout, key))
            const fill = done ? 100 : planned.length ? 40 : 0
            return (
              <div key={key} className="flex flex-col items-center gap-1.5 text-[11px] font-bold text-olive-dark/75" title={planned.map((workout) => workout.title).join(", ") || "Sem treino"}>
                <div className={`flex h-[54px] w-full items-end overflow-hidden rounded-[10px] border border-sand bg-cream-card ${key === todayKey ? "ring-2 ring-olive" : ""}`}>
                  <div className={`w-full ${done ? "bg-olive" : "bg-highlight"}`} style={{ height: `${fill}%` }} />
                </div>
                {weekDays[index].short.charAt(0)}
              </div>
            )
          })}
        </div>

        <SectionTitle>Treinos passados</SectionTitle>
        {history.length === 0 ? (
          <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Ainda não registaste séries. Começa o treino e regista a primeira.</p>
        ) : (
          <Card className="px-3.5">
            <ul>
              {history.map((item, index) => (
                <li key={item.key} className={`flex min-h-[56px] items-center gap-3 ${index < history.length - 1 ? "border-b border-sand" : ""}`}>
                  <Tag>{formatDayLabel(item.dateKey)}</Tag>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-olive-deep">{item.exercise}</p>
                    <p className="truncate text-xs text-olive-dark/75">
                      {item.score !== undefined
                        ? `${item.doneSets} de ${item.totalSets} séries`
                        : `${item.sets} ${item.sets === 1 ? "série" : "séries"}${item.maxWeight ? ` · até ${item.maxWeight} kg` : ""}`}
                    </p>
                  </div>
                  {item.score !== undefined
                    ? <span className="shrink-0 text-sm font-extrabold text-olive-deep">{item.score}%</span>
                    : <Check className="size-[18px] shrink-0 text-olive" strokeWidth={2.6} />}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>}

      {summary && <RunSummary result={summary} onSave={saveSummary} onContinue={() => setSummary(null)} />}

      {showFree && (
        <Sheet title="Treino improvisado" onClose={() => setShowFree(false)}>
          <FreeWorkoutForm exercises={exercises} onStart={startFree} onCancel={() => setShowFree(false)} />
        </Sheet>
      )}

      {showPlan && !editing && (
        <Sheet title="Plano semanal" onClose={() => setShowPlan(false)}>
          {workouts.length === 0 && <p className="mb-3 rounded-2xl bg-cream p-3 text-sm text-olive-dark/75">Ainda não tens treinos no plano. Adiciona o primeiro.</p>}
          <ul className="space-y-2">
            {workouts.map((item) => {
              const date = dateThisWeek(item)
              const done = isWorkoutDone(item, date)
              return (
                <li key={item.id} className="flex items-center gap-2 rounded-2xl bg-cream px-3 py-2">
                  <button type="button" onClick={() => toggleWorkout(item, date)} aria-pressed={done} aria-label={`${done ? "Desmarcar" : "Marcar"} ${item.title}`} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left">
                    <span className="w-9 text-xs font-bold text-olive-dark/75">{item.day}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-olive-deep">{item.title}</span>
                      <span className="block truncate text-xs text-olive-dark/75">{[item.detail, `${item.duration} min`, item.exerciseIds.length > 0 && `${item.exerciseIds.length} exerc.`].filter(Boolean).join(" · ")}</span>
                    </span>
                    {done && <Check className="size-4 shrink-0 text-olive" strokeWidth={3} />}
                  </button>
                  <button type="button" onClick={() => setEditing(item)} aria-label={`Editar ${item.title}`} className="grid size-10 shrink-0 place-items-center rounded-full text-olive-deep hover:bg-cream-card"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => deleteWorkout(item)} aria-label={`Apagar ${item.title}`} className="grid size-10 shrink-0 place-items-center rounded-full text-danger-text hover:bg-cream-card"><Trash2 className="size-4" /></button>
                </li>
              )
            })}
          </ul>
          <button type="button" onClick={newWorkout} className="mt-3 flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft"><Plus className="size-5" strokeWidth={2.6} />Adicionar treino</button>
        </Sheet>
      )}
      {editing && (
        <Sheet title={editing.isNew ? "Novo treino" : "Editar treino"} onClose={() => setEditing(null)}>
          <WorkoutForm workout={editing} exercises={exercises} onSave={saveWorkout} onCancel={() => setEditing(null)} />
        </Sheet>
      )}
    </div>
  )
}
