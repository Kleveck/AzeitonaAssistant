import { PERSONAL_SCOPE, DEFAULT_TASK_DURATION, isCarriedOver } from "./tasks"
import { features } from "./features"
import { googleCalendarAvailable } from "./google/client"
import { isRecurring, occursOn, tasksOnDate } from "./recurrence"
import { isWorkoutDone, normalizeWorkout, workoutOccursOn } from "./workouts"
import { fromDateKey, timeToMinutes, toDateKey, weekDays, weekdayIndex } from "@/lib/utils/dates"

export const calendarKinds = [
  { id: "task", label: "Tarefas", dot: "bg-highlight" },
  { id: "event", label: "Eventos", dot: "bg-olive" },
  { id: "workout", label: "Treinos", dot: "bg-olive-soft" },
  { id: "google", label: "Google", dot: "bg-calm-text" },
]

// Treinos só entram no calendário quando a respetiva área está ativa.
const kindEnabled = { workout: features.exercicio, google: googleCalendarAvailable }
export const activeCalendarKinds = calendarKinds.filter((kind) => kindEnabled[kind.id] ?? true)

export function eventOccursOn(event, dateKey) {
  // Eventos semanais antigos guardavam só o dia da semana.
  if (event.recurrence === "weekly" && !event.date) return weekDays[weekdayIndex(fromDateKey(dateKey))].short === event.day
  return occursOn(event.recurrence, event.date, dateKey)
}

function withTime(item, time, duration) {
  const start = timeToMinutes(time)
  if (start === null) return { ...item, time: "", start: null, duration: 0 }
  return { ...item, time, start, duration: Math.max(15, Number(duration) || DEFAULT_TASK_DURATION) }
}

// Eventos (próprios e do Google) não ficam em atraso: terminam sozinhos no fim do horário.
function withEnded(item, dateKey, todayKey, nowMinutes) {
  const over = dateKey < todayKey || (dateKey === todayKey && item.start !== null && item.start + item.duration <= nowMinutes)
  return over ? { ...item, done: true, ended: true } : item
}

// Devolve tudo o que acontece num dia. Itens com `start === null` são "dia inteiro".
// As tarefas sem hora entram também, no fim do dia.
export function getItemsForDate({ tasks = [], events = [], workouts = [], google = [] }, dateKey, today = new Date()) {
  const items = []
  const todayKey = toDateKey(today)
  const nowMinutes = today.getHours() * 60 + today.getMinutes()
  const addTask = (task, carried = false) => items.push(withTime({ key: `task-${task.scope ?? ""}-${task.id}`, kind: "task", title: task.title, label: task.label, done: task.done, carried, source: task }, task.time, task.duration))

  tasksOnDate(tasks, dateKey).forEach((task) => addTask(task))
  // Tarefas sem hora que ficaram por fazer transitam para hoje até serem concluídas.
  if (dateKey === todayKey) tasks.filter((task) => !isRecurring(task) && isCarriedOver(task, todayKey)).forEach((task) => addTask(task, true))

  events.forEach((event) => {
    if (!eventOccursOn(event, dateKey)) return
    items.push(withEnded(withTime({ key: `event-${event.id}-${dateKey}`, kind: "event", title: event.title, label: event.type ?? "Evento", done: false, source: event }, event.time, event.duration), dateKey, todayKey, nowMinutes))
  })

  ;(features.exercicio ? workouts : []).forEach((raw) => {
    const workout = normalizeWorkout(raw)
    if (!workoutOccursOn(workout, dateKey)) return
    items.push({ key: `workout-${workout.id}-${dateKey}`, kind: "workout", title: workout.title, label: `${workout.duration} min`, done: isWorkoutDone(workout, dateKey), source: raw, time: "", start: null, duration: 0 })
  })

  google.forEach((event) => {
    if (event.date !== dateKey) return
    items.push(withEnded(withTime({ key: `google-${event.id}`, kind: "google", title: event.title, label: event.calendar ?? "Google", done: false, source: event }, event.time, event.duration), dateKey, todayKey, nowMinutes))
  })

  return items
}

export function itemDot(item) {
  if (item.kind === "task" && item.source.scope !== PERSONAL_SCOPE) return "bg-active"
  return calendarKinds.find((kind) => kind.id === item.kind)?.dot ?? "bg-olive"
}
