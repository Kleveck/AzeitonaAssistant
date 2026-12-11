export const weekDays = [
  { short: "Seg", label: "Segunda-feira" },
  { short: "Ter", label: "Terça-feira" },
  { short: "Qua", label: "Quarta-feira" },
  { short: "Qui", label: "Quinta-feira" },
  { short: "Sex", label: "Sexta-feira" },
  { short: "Sáb", label: "Sábado" },
  { short: "Dom", label: "Domingo" },
]

const legacyDayIndex = {
  Seg: 0, Segunda: 0,
  Ter: 1, Terça: 1,
  Qua: 2, Quarta: 2,
  Qui: 3, Quinta: 3,
  Sex: 4, Sexta: 4,
  Sáb: 5, Sábado: 5,
  Dom: 6, Domingo: 6,
}

// Usa a data local (e não UTC) para evitar datas com um dia de atraso.
export function toDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date, amount) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

export function weekdayIndex(date) {
  return (date.getDay() + 6) % 7
}

export function startOfWeek(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  monday.setDate(monday.getDate() - weekdayIndex(monday))
  return monday
}

export function weekDates(anchor) {
  const monday = startOfWeek(anchor)
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

export function timeToMinutes(time) {
  if (!/^\d{1,2}:\d{2}$/.test(time ?? "")) return null
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function minutesToTime(totalMinutes) {
  const minutes = Math.max(0, Math.min(totalMinutes, 24 * 60 - 1))
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${rest}` : `${hours} h`
}

// Converte rótulos antigos ("Hoje", "Amanhã", "Ter", "Terça") numa data da semana atual.
export function legacyDayToDateKey(day, today = new Date()) {
  if (!day || day === "Hoje") return toDateKey(today)
  if (day === "Amanhã") return toDateKey(addDays(today, 1))
  const index = legacyDayIndex[day]
  return index === undefined ? null : toDateKey(addDays(startOfWeek(today), index))
}

export function formatDayLabel(dateKey, today = new Date()) {
  if (!dateKey) return "Sem data"
  if (dateKey === toDateKey(today)) return "Hoje"
  if (dateKey === toDateKey(addDays(today, 1))) return "Amanhã"
  if (dateKey === toDateKey(addDays(today, -1))) return "Ontem"
  return fromDateKey(dateKey).toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short" })
}
