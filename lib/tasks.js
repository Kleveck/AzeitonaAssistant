import { legacyDayToDateKey, timeToMinutes, toDateKey } from "@/lib/utils/dates"

export const DEFAULT_TASK_DURATION = 60
export const PERSONAL_SCOPE = "personal"
export const PERSONAL_LABEL = "Pessoal"

// Tarefas antigas guardavam "Hoje"/"Ter" em vez de uma data real.
export function normalizeTask(task) {
  if (typeof task.date === "string") return task
  const { day, scope, ...rest } = task
  const legacyDetail = !rest.detail || rest.detail === day || /hoje|amanhã/i.test(rest.detail)
  const legacyDay = day ?? (/amanhã/i.test(rest.detail ?? "") ? "Amanhã" : "Hoje")
  return {
    ...rest,
    detail: legacyDetail ? "" : rest.detail,
    date: legacyDayToDateKey(legacyDay) ?? toDateKey(),
    time: rest.time ?? "",
    duration: rest.duration ?? DEFAULT_TASK_DURATION,
  }
}

// Minutos em que a tarefa acaba (sem hora, vai para o fim).
const endMinutes = (task) => {
  const start = timeToMinutes(task.time)
  return start === null ? Infinity : start + (Number(task.duration) || DEFAULT_TASK_DURATION)
}

// Por data e hora; se começam à mesma hora, a que acaba primeiro fica primeiro.
export function compareTasks(a, b) {
  return (a.date || "9999-99-99").localeCompare(b.date || "9999-99-99")
    || (a.time || "99:99").localeCompare(b.time || "99:99")
    || (endMinutes(a) === endMinutes(b) ? 0 : endMinutes(a) < endMinutes(b) ? -1 : 1)
    || a.title.localeCompare(b.title, "pt-PT")
}

// Sem hora e por fazer, depois do seu dia: transita para hoje em vez de ficar em atraso.
export function isCarriedOver(task, todayKey) {
  return !task.done && Boolean(task.date) && task.date < todayKey && timeToMinutes(task.time) === null
}

// Com hora e por fazer, depois do seu dia: fica em atraso até ser concluída.
export function isOverdue(task, todayKey) {
  return !task.done && Boolean(task.date) && task.date < todayKey && timeToMinutes(task.time) !== null
}
