import { isRecurring } from "@/lib/recurrence"
import { DEFAULT_TASK_DURATION, PERSONAL_SCOPE } from "@/lib/tasks"
import { addDays, fromDateKey, minutesToTime, timeToMinutes, toDateKey } from "@/lib/utils/dates"

// Conversão entre os itens da Azeitona e os eventos do Google Calendar.
// Os eventos criados pela Azeitona levam uma marca privada (azeitona=1) e a chave do item,
// para a sincronização os reconhecer, atualizar ou apagar sem mexer nos restantes eventos.

export const AZEITONA_MARK = "azeitona"
const KEEP_PAST_DAYS = 30

export function localTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Lisbon"
  } catch {
    return "Europe/Lisbon"
  }
}

function hashString(text) {
  let hash = 5381
  for (let index = 0; index < text.length; index += 1) hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0
  return hash.toString(36)
}

export function recurrenceRule(recurrence, dateKey) {
  if (recurrence === "daily") return ["RRULE:FREQ=DAILY"]
  if (recurrence === "weekly") return ["RRULE:FREQ=WEEKLY"]
  if (recurrence === "monthly") {
    const day = fromDateKey(dateKey).getDate()
    if (day <= 28) return [`RRULE:FREQ=MONTHLY;BYMONTHDAY=${day}`]
    // Dia 29–31: como na Azeitona, cai no último dia dos meses mais curtos.
    const days = Array.from({ length: day - 27 }, (_, index) => 28 + index).join(",")
    return [`RRULE:FREQ=MONTHLY;BYMONTHDAY=${days};BYSETPOS=-1`]
  }
  return null
}

function endOf(dateKey, startMinutes, duration) {
  const total = startMinutes + (Number(duration) || DEFAULT_TASK_DURATION)
  return { date: toDateKey(addDays(fromDateKey(dateKey), Math.floor(total / 1440))), time: minutesToTime(total % 1440) }
}

export function eventBody({ key, title, detail, label, date, time, duration, recurrence, done }, timeZone = localTimeZone()) {
  const startMinutes = timeToMinutes(time)
  const timed = startMinutes !== null
  const end = timed ? endOf(date, startMinutes, duration) : null
  const body = {
    summary: done ? `✓ ${title}` : title,
    description: [detail, label ? `Azeitona · ${label}` : "Azeitona"].filter(Boolean).join("\n"),
    start: timed ? { dateTime: `${date}T${minutesToTime(startMinutes)}:00`, timeZone } : { date },
    end: timed ? { dateTime: `${end.date}T${end.time}:00`, timeZone } : { date: toDateKey(addDays(fromDateKey(date), 1)) },
  }
  const rule = recurrenceRule(recurrence, date)
  if (rule) body.recurrence = rule
  const hash = hashString(JSON.stringify(body))
  body.extendedProperties = { private: { [AZEITONA_MARK]: "1", azeitonaKey: key, azeitonaHash: hash } }
  return body
}

// O que a Azeitona quer ter no Google: eventos e tarefas com hora (pessoais e partilhadas).
export function buildDesiredEvents({ tasks = [], events = [] }, todayKey = toDateKey(), timeZone = localTimeZone()) {
  const cutoff = toDateKey(addDays(fromDateKey(todayKey), -KEEP_PAST_DAYS))
  const recent = (item) => isRecurring(item) || item.date >= cutoff
  const desired = []

  events.forEach((event) => {
    if (!event.date || !recent(event)) return
    const key = `event:${event.id}`
    desired.push({ key, body: eventBody({ key, title: event.title, label: event.type ?? "Evento", date: event.date, time: event.time, duration: event.duration, recurrence: event.recurrence }, timeZone) })
  })

  tasks.forEach((task) => {
    if (!task.date || timeToMinutes(task.time) === null || !recent(task)) return
    const key = `task:${task.scope ?? PERSONAL_SCOPE}:${task.id}`
    desired.push({
      key,
      body: eventBody({ key, title: task.title, detail: task.detail, label: task.label, date: task.date, time: task.time, duration: task.duration, recurrence: task.recurrence, done: !isRecurring(task) && task.done }, timeZone),
    })
  })

  return desired
}

export function isAzeitonaEvent(event) {
  return event.extendedProperties?.private?.[AZEITONA_MARK] === "1"
}

// Evento do Google → item simples para a Agenda (só os que não vieram da Azeitona).
export function googleEventToItem(event) {
  if (event.status === "cancelled" || isAzeitonaEvent(event)) return null
  if (event.start?.dateTime) {
    const start = new Date(event.start.dateTime)
    const end = event.end?.dateTime ? new Date(event.end.dateTime) : start
    return {
      id: event.id,
      title: event.summary || "(Sem título)",
      date: toDateKey(start),
      time: minutesToTime(start.getHours() * 60 + start.getMinutes()),
      duration: Math.max(15, Math.round((end - start) / 60000)),
      link: event.htmlLink ?? "",
      location: event.location ?? "",
    }
  }
  if (event.start?.date) {
    return { id: event.id, title: event.summary || "(Sem título)", date: event.start.date, time: "", duration: 0, link: event.htmlLink ?? "", location: event.location ?? "" }
  }
  return null
}
