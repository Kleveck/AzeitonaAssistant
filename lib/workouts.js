import { fromDateKey, weekDays, weekdayIndex } from "@/lib/utils/dates"

export const DEFAULT_WORKOUT_MINUTES = 30
export const DEFAULT_SETS = 3
export const DEFAULT_REPS = 10
const MAX_DONE_DATES = 120

const clampCount = (value, fallback, max) => {
  const number = Math.round(Number(value))
  return Number.isFinite(number) && number > 0 ? Math.min(number, max) : fallback
}

// Plano do treino: [{ exerciseId, sets, reps }] pela ordem de execução. Treinos antigos só tinham
// `exerciseIds`; passam a ter séries e repetições por omissão.
export function normalizeItems(workout) {
  const seen = new Set()
  const source = Array.isArray(workout.items)
    ? workout.items
    : (Array.isArray(workout.exerciseIds) ? workout.exerciseIds : []).map((exerciseId) => ({ exerciseId }))
  return source
    .filter((item) => item && item.exerciseId && !seen.has(item.exerciseId) && seen.add(item.exerciseId))
    .map((item) => ({ exerciseId: item.exerciseId, sets: clampCount(item.sets, DEFAULT_SETS, 20), reps: clampCount(item.reps, DEFAULT_REPS, 100) }))
}

// Os treinos são um plano semanal (um dia da semana cada). O "feito" é guardado por data,
// por isso volta a estar por fazer na semana seguinte.
export function normalizeWorkout(workout) {
  const minutes = parseInt(workout.duration, 10)
  const items = normalizeItems(workout)
  return {
    id: workout.id,
    day: workout.day,
    title: workout.title ?? "Treino",
    detail: workout.detail ?? "",
    duration: Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_WORKOUT_MINUTES,
    doneDates: Array.isArray(workout.doneDates) ? workout.doneDates : [],
    items,
    exerciseIds: items.map((item) => item.exerciseId),
  }
}

export function workoutOccursOn(workout, dateKey) {
  return weekDays[weekdayIndex(fromDateKey(dateKey))].short === workout.day
}

export function isWorkoutDone(workout, dateKey) {
  return (workout.doneDates ?? []).includes(dateKey)
}

export function toggleWorkoutDone(workout, dateKey) {
  const done = workout.doneDates ?? []
  const next = done.includes(dateKey) ? done.filter((key) => key !== dateKey) : [...done, dateKey].sort()
  return { ...workout, doneDates: next.slice(-MAX_DONE_DATES) }
}

const dayOrder = (workout) => weekDays.findIndex((item) => item.short === workout.day)

export const sortWorkouts = (workouts) =>
  [...workouts].sort((a, b) => dayOrder(a) - dayOrder(b) || a.title.localeCompare(b.title, "pt-PT"))

// Planos de exemplo antigos (ids workout-1 a workout-5).
const SAMPLE_WORKOUT = /^workout-[1-5]$/
export function removeSampleWorkouts(workouts) {
  return workouts.some((item) => SAMPLE_WORKOUT.test(String(item.id))) ? workouts.filter((item) => !SAMPLE_WORKOUT.test(String(item.id))) : workouts
}

// Cronómetro do treino: guarda a hora de início e não os segundos, por isso sobrevive
// à mudança de ecrã e não acumula desvios do setInterval.
// `free` guarda o treino improvisado em curso ({ exerciseIds }); `exerciseId` é o exercício em execução.
// `run` guarda o treino guiado em curso (ver buildRun).
export const initialTimer = { startedAt: null, accumulated: 0, sets: 0, restUntil: null, free: null, exerciseId: null, run: null }

export const elapsedSeconds = (timer, nowMs) =>
  Math.max(0, Math.floor(timer.accumulated + (timer.startedAt ? (nowMs - timer.startedAt) / 1000 : 0)))

export function toggleTimer(timer, nowMs) {
  if (timer.startedAt) return { ...timer, accumulated: timer.accumulated + (nowMs - timer.startedAt) / 1000, startedAt: null }
  return { ...timer, startedAt: nowMs }
}

export const restRemaining = (timer, nowMs) => (timer.restUntil ? Math.max(0, Math.ceil((timer.restUntil - nowMs) / 1000)) : 0)

// Biblioteca de exercícios: o utilizador cria os seus e usa-os nos planos e nos treinos improvisados.
export const muscleGroups = ["Peito", "Costas", "Pernas", "Ombros", "Braços", "Abdominais", "Joelhos", "Cardio", "Outro"]

// Um exercício pode trabalhar vários grupos musculares (`groups`); `group` é o primeiro, por compatibilidade.
export function normalizeExercise(exercise) {
  const groups = Array.isArray(exercise.groups) && exercise.groups.length > 0 ? exercise.groups : [exercise.group ?? "Outro"]
  return { id: exercise.id, name: exercise.name ?? "Exercício", group: groups[0], groups, notes: exercise.notes ?? "" }
}

export const sortExercises = (exercises) => [...exercises].sort((a, b) => a.name.localeCompare(b.name, "pt-PT"))

// Devolve os exercícios pela ordem dos ids, ignorando os que já foram apagados.
export function exercisesByIds(exercises, ids = []) {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  return ids.map((id) => byId.get(id)).filter(Boolean)
}

// Ao apagar um exercício, sai também dos planos.
export function withoutExercise(workouts, exerciseId) {
  return workouts.map((workout) => {
    if (!workout.exerciseIds?.includes(exerciseId) && !workout.items?.some((item) => item.exerciseId === exerciseId)) return workout
    const next = { ...workout, exerciseIds: (workout.exerciseIds ?? []).filter((id) => id !== exerciseId) }
    if (workout.items) next.items = workout.items.filter((item) => item.exerciseId !== exerciseId)
    return next
  })
}

// Treino guiado: percorre as séries planeadas (exercício a exercício), cada uma feita ou saltada.
// `run.results` guarda, por índice da série, "done" ou "skipped".
export function buildRun(workout, dateKey, nowMs) {
  return { id: `run-${nowMs}`, workoutId: workout.id, title: workout.title, dateKey, plan: normalizeItems(workout), results: {} }
}

export const runSteps = (run) =>
  run.plan.flatMap((item) => Array.from({ length: item.sets }, (_, index) => ({ exerciseId: item.exerciseId, setNo: index + 1, of: item.sets, reps: item.reps })))

export function runProgress(run) {
  const steps = runSteps(run)
  const done = steps.filter((_, index) => run.results[index] === "done").length
  const skipped = steps.filter((_, index) => run.results[index] === "skipped").length
  const total = steps.length
  return { total, done, skipped, pending: total - done - skipped, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

// Próxima série por resolver; se o exercício em foco ainda tiver séries pendentes, começa por aí.
export function currentStepIndex(run, focusExerciseId = null) {
  const steps = runSteps(run)
  const pending = (index) => !run.results[index]
  const focused = focusExerciseId ? steps.findIndex((step, index) => step.exerciseId === focusExerciseId && pending(index)) : -1
  return focused >= 0 ? focused : steps.findIndex((_, index) => pending(index))
}

export const recordStep = (run, index, result) => ({ ...run, results: { ...run.results, [index]: result } })

// Pontuação = percentagem das séries planeadas que foram feitas (saltadas e por fazer não contam).
export function scoreLabel(percent) {
  if (percent >= 90) return "Excelente"
  if (percent >= 70) return "Muito bom"
  if (percent >= 40) return "Bom começo"
  return "Fica para a próxima"
}

// Última série registada de um exercício (para sugerir a carga).
export function lastSetFor(sessions, exerciseId) {
  for (let index = sessions.length - 1; index >= 0; index -= 1) {
    if (sessions[index].exerciseId === exerciseId) return sessions[index]
  }
  return null
}
