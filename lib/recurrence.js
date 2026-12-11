import { addDays, fromDateKey, toDateKey, weekdayIndex } from "@/lib/utils/dates"

export const recurrenceOptions = [
  { id: "none", label: "Não" },
  { id: "daily", label: "Diária" },
  { id: "weekly", label: "Semanal" },
  { id: "monthly", label: "Mensal" },
]

const MAX_DONE_DATES = 60

export function isRecurring(item) {
  return Boolean(item.recurrence) && item.recurrence !== "none"
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

// Diz se uma repetição que começa em `startKey` cai no dia `dateKey`.
// Nas repetições mensais, o dia 31 passa para o último dia dos meses mais curtos.
export function occursOn(recurrence, startKey, dateKey) {
  if (!startKey) return false
  if (!recurrence || recurrence === "none") return startKey === dateKey
  if (dateKey < startKey) return false
  if (recurrence === "daily") return true
  const start = fromDateKey(startKey)
  const date = fromDateKey(dateKey)
  if (recurrence === "weekly") return weekdayIndex(start) === weekdayIndex(date)
  if (recurrence === "monthly") {
    return date.getDate() === Math.min(start.getDate(), daysInMonth(date.getFullYear(), date.getMonth()))
  }
  return false
}

export function taskOccursOn(task, dateKey) {
  return occursOn(task.recurrence, task.date, dateKey)
}

// Uma ocorrência é a tarefa com a data do dia e o estado "feito" desse dia.
export function occurrenceOn(task, dateKey) {
  if (!isRecurring(task)) return task
  return { ...task, date: dateKey, startDate: task.date, done: (task.doneDates ?? []).includes(dateKey), isOccurrence: true }
}

export function tasksOnDate(tasks, dateKey) {
  return tasks.filter((task) => taskOccursOn(task, dateKey)).map((task) => occurrenceOn(task, dateKey))
}

function previousOrSameOccurrence(task, todayKey) {
  if (todayKey < task.date) return null
  const today = fromDateKey(todayKey)
  const limit = task.recurrence === "monthly" ? 62 : 8
  for (let back = 0; back <= limit; back += 1) {
    const key = toDateKey(addDays(today, -back))
    if (key < task.date) return null
    if (occursOn(task.recurrence, task.date, key)) return key
  }
  return null
}

function nextOccurrence(task, todayKey) {
  const today = fromDateKey(todayKey)
  for (let ahead = 1; ahead <= 62; ahead += 1) {
    const key = toDateKey(addDays(today, ahead))
    if (occursOn(task.recurrence, task.date, key)) return key
  }
  return task.date
}

// A lista de tarefas mostra uma só entrada por tarefa repetida: a ocorrência mais recente
// que ainda não foi feita (em atraso ou de hoje) ou, se estiver tudo feito, a seguinte.
export function currentOccurrence(task, todayKey) {
  if (!isRecurring(task)) return task
  if (todayKey < task.date) return occurrenceOn(task, task.date)
  const latest = previousOrSameOccurrence(task, todayKey)
  const done = task.doneDates ?? []
  if (latest && !done.includes(latest)) return occurrenceOn(task, latest)
  if (latest === todayKey) return occurrenceOn(task, latest)
  return occurrenceOn(task, nextOccurrence(task, todayKey))
}

export function toggleOccurrenceDone(task, dateKey) {
  const done = task.doneDates ?? []
  const next = done.includes(dateKey) ? done.filter((key) => key !== dateKey) : [...done, dateKey].sort()
  return next.slice(-MAX_DONE_DATES)
}
