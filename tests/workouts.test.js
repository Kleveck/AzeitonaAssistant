import { describe, expect, it } from "vitest"
import { getItemsForDate } from "@/lib/calendar-items"
import { elapsedSeconds, initialTimer, isWorkoutDone, normalizeWorkout, removeSampleWorkouts, restRemaining, toggleTimer, toggleWorkoutDone, workoutOccursOn } from "@/lib/workouts"

describe("treinos", () => {
  it("normaliza treinos antigos: duração em minutos e sem 'feito' fixo", () => {
    const workout = normalizeWorkout({ id: "w", day: "Seg", title: "Força", duration: "35 min", done: true })
    expect(workout.duration).toBe(35)
    expect(workout.doneDates).toEqual([])
  })

  it("o 'feito' é por data e não passa para a semana seguinte", () => {
    const monday = "2026-10-12"
    const nextMonday = "2026-10-19"
    const workout = toggleWorkoutDone(normalizeWorkout({ id: "w", day: "Seg", title: "Força" }), monday)
    expect(workoutOccursOn(workout, nextMonday)).toBe(true)
    expect(isWorkoutDone(workout, monday)).toBe(true)
    expect(isWorkoutDone(workout, nextMonday)).toBe(false)
    expect(isWorkoutDone(toggleWorkoutDone(workout, monday), monday)).toBe(false)
  })

  it("repete todas as semanas no calendário", () => {
    const workouts = [{ id: "w", day: "Seg", title: "Força", duration: 30 }]
    const now = new Date(2026, 9, 13)
    expect(getItemsForDate({ workouts }, "2026-10-26", now).filter((item) => item.kind === "workout")).toHaveLength(1)
    expect(getItemsForDate({ workouts }, "2026-10-27", now).filter((item) => item.kind === "workout")).toHaveLength(0)
  })

  it("remove só o plano de exemplo", () => {
    const plan = [{ id: "workout-1" }, { id: "workout-1760000000000" }]
    expect(removeSampleWorkouts(plan)).toEqual([{ id: "workout-1760000000000" }])
  })

  it("cronómetro continua a contar a partir da hora de início", () => {
    const started = toggleTimer(initialTimer, 1000)
    expect(elapsedSeconds(started, 11000)).toBe(10)
    const paused = toggleTimer(started, 11000)
    expect(elapsedSeconds(paused, 99000)).toBe(10)
    expect(restRemaining({ ...initialTimer, restUntil: 61000 }, 1000)).toBe(60)
  })
})

import { exercisesByIds, lastSetFor, withoutExercise } from "@/lib/workouts"

describe("exercícios", () => {
  const library = [{ id: "a", name: "Agachamento" }, { id: "b", name: "Remada" }]

  it("devolve os exercícios pela ordem do treino e ignora os apagados", () => {
    expect(exercisesByIds(library, ["b", "x", "a"]).map((item) => item.id)).toEqual(["b", "a"])
  })

  it("apagar um exercício tira-o dos planos", () => {
    const plans = [{ id: "w1", exerciseIds: ["a", "b"] }, { id: "w2", exerciseIds: ["b"] }]
    expect(withoutExercise(plans, "a").map((plan) => plan.exerciseIds)).toEqual([["b"], ["b"]])
  })

  it("encontra a última série de um exercício", () => {
    const sessions = [{ exerciseId: "a", weight: 20 }, { exerciseId: "b", weight: 30 }, { exerciseId: "a", weight: 25 }]
    expect(lastSetFor(sessions, "a").weight).toBe(25)
    expect(lastSetFor(sessions, "z")).toBeNull()
  })

  it("treinos antigos ficam sem exercícios", () => {
    expect(normalizeWorkout({ id: "w", day: "Seg", title: "x" }).exerciseIds).toEqual([])
  })
})

import { buildRun, currentStepIndex, normalizeItems, recordStep, runProgress, runSteps, scoreLabel } from "@/lib/workouts"

describe("treino guiado", () => {
  const workout = normalizeWorkout({ id: "w", day: "Seg", title: "Força", items: [{ exerciseId: "a", sets: 3, reps: 8 }, { exerciseId: "b", sets: 2, reps: 12 }] })

  it("treinos antigos ganham séries e repetições por omissão", () => {
    expect(normalizeItems({ exerciseIds: ["a", "a", "b"] })).toEqual([
      { exerciseId: "a", sets: 3, reps: 10 },
      { exerciseId: "b", sets: 3, reps: 10 },
    ])
    expect(workout.exerciseIds).toEqual(["a", "b"])
  })

  it("apagar um exercício tira-o também do plano de séries", () => {
    const next = withoutExercise([workout], "a")[0]
    expect(next.items.map((item) => item.exerciseId)).toEqual(["b"])
    expect(next.exerciseIds).toEqual(["b"])
  })

  it("percorre as séries e calcula a pontuação pelas séries feitas", () => {
    let run = buildRun(workout, "2026-10-12", 1)
    expect(runSteps(run)).toHaveLength(5)
    expect(currentStepIndex(run)).toBe(0)
    run = recordStep(run, 0, "done")
    run = recordStep(run, 1, "skipped")
    run = recordStep(run, 2, "done")
    expect(runProgress(run)).toMatchObject({ total: 5, done: 2, skipped: 1, pending: 2, percent: 40 })
    expect(currentStepIndex(run)).toBe(3)
    expect(currentStepIndex(run, "b")).toBe(3)
    expect(scoreLabel(100)).toBe("Excelente")
    expect(scoreLabel(40)).toBe("Bom começo")
  })
})
