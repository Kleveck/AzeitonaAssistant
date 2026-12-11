import { useEffect, useMemo, useState } from "react"
import { Bell, CalendarDays, Check, ChevronRight, Settings } from "lucide-react"
import { MascotImage } from "@/components/ui/mascot"
import { RoundButton } from "@/components/layout/screen-header"
import { ScopeLabel } from "@/components/agenda/scope-label"
import { getItemsForDate, itemDot } from "@/lib/calendar-items"
import { initialCalendarEvents, initialMealPlan, initialProfile, initialShopping, initialWorkoutPlan } from "@/lib/data/azeitona-data"
import { useCalories } from "@/lib/hooks/use-calories"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { useSharedStorage } from "@/lib/hooks/use-shared-storage"
import { useTasks } from "@/lib/hooks/use-tasks"
import { useGoogleCalendarState } from "@/lib/google/sync"
import { isRecurring, tasksOnDate } from "@/lib/recurrence"
import { compareTasks, isCarriedOver, isOverdue } from "@/lib/tasks"
import { addDays, formatDayLabel, toDateKey } from "@/lib/utils/dates"

const VISIBLE_REMINDERS = 5

function relativeTime(minutes) {
  const abs = Math.abs(minutes)
  const text = abs < 60 ? `${abs} min` : `${Math.floor(abs / 60)} h${abs % 60 ? ` ${abs % 60} min` : ""}`
  return minutes >= 0 ? `daqui a ${text}` : `há ${text}`
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`
}

function StatTile({ label, value, percent, barClass, onClick }) {
  return (
    <button type="button" onClick={onClick} className="rounded-[18px] border border-sand bg-cream-card p-3 text-left">
      <span className="block text-[11px] font-semibold text-olive-dark/75">{label}</span>
      <span className="mt-1 block truncate font-display text-[22px] font-bold leading-tight text-olive-deep">{value}</span>
      <span className="mt-2 block h-1 overflow-hidden rounded-full bg-beige">
        <span className={`block h-full rounded-full transition-all duration-700 ${barClass}`} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
      </span>
    </button>
  )
}

const NO_EVENTS = []

export function InicioScreen({ onOpenSettings, onNavigate }) {
  const [now, setNow] = useState(() => new Date())
  const [showAll, setShowAll] = useState(false)
  const { tasks, listTasks, toggleTask } = useTasks()
  const { calories, todayTotals } = useCalories()
  const [profile] = useFirebaseStorage("profile", initialProfile)
  const [meals] = useSharedStorage("meals", initialMealPlan, "meals")
  const [workouts] = useFirebaseStorage("workouts", initialWorkoutPlan)
  const [shopping] = useSharedStorage("shopping", initialShopping, "shopping")
  const [events] = useFirebaseStorage("calendar-events", initialCalendarEvents)
  const googleState = useGoogleCalendarState()
  const google = googleState.enabled ? googleState.events : NO_EVENTS

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(interval)
  }, [])

  const todayKey = toDateKey(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const reminders = useMemo(() => {
    const items = getItemsForDate({ tasks, events, meals, workouts, google }, todayKey, now)
    return items.sort((a, b) => (a.start ?? 24 * 60) - (b.start ?? 24 * 60) || a.duration - b.duration || a.title.localeCompare(b.title, "pt-PT"))
  }, [events, google, meals, now, tasks, todayKey, workouts])

  const nextItem = reminders.find((item) => !item.done && item.start !== null && item.start + (item.duration || 0) >= nowMinutes)
  const pendingReminders = reminders.filter((item) => !item.done)
  const visibleReminders = showAll ? reminders : reminders.slice(0, VISIBLE_REMINDERS)

  const todayTasks = [...tasksOnDate(tasks, todayKey), ...tasks.filter((task) => !isRecurring(task) && isCarriedOver(task, todayKey))]
  const tasksDone = todayTasks.filter((task) => task.done).length
  const overdueTasks = listTasks.filter((task) => isOverdue(task, todayKey)).sort(compareTasks)
  const shoppingItems = shopping.flatMap((category) => category.items)
  const shoppingPending = shoppingItems.filter((item) => !item.checked).length
  const consumed = Math.round(todayTotals.kcal)

  // O que pede atenção: atrasos, compras e o próximo compromisso.
  const attention = [
    overdueTasks.length > 0 && {
      key: "overdue",
      dot: "bg-terracotta",
      tab: "agenda",
      title: overdueTasks.length === 1 ? overdueTasks[0].title : plural(overdueTasks.length, "tarefa em atraso", "tarefas em atraso"),
      detail: overdueTasks.length === 1 ? `Em atraso desde ${formatDayLabel(overdueTasks[0].date, now).toLowerCase()}` : overdueTasks.slice(0, 2).map((task) => task.title).join(", "),
    },
    shoppingPending > 0 && { key: "shopping", dot: "bg-highlight", tab: "alimentacao", title: plural(shoppingPending, "item por comprar", "itens por comprar"), detail: "Compras · lista de compras" },
    nextItem && { key: "next", dot: "bg-olive", tab: "agenda", title: `${nextItem.title} às ${nextItem.time}`, detail: `${nextItem.label} · ${relativeTime(nextItem.start - nowMinutes)}` },
  ].filter(Boolean)

  const firstName = (profile.name ?? "").trim().split(/\s+/)[0]
  const hasName = firstName && firstName !== "[Nome]"
  const dateLabel = now.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })

  return (
    <div className="min-h-full space-y-4 bg-cream px-5 pb-8 pt-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-olive-dark/75 first-letter:uppercase">{dateLabel}</p>
        <div className="flex gap-2">
          <RoundButton label="Abrir agenda" onClick={() => onNavigate("agenda")}><Bell className="size-5" /></RoundButton>
          <RoundButton label="Definições" onClick={onOpenSettings}><Settings className="size-5" /></RoundButton>
        </div>
      </div>

      <div className="flex items-end gap-3">
        <MascotImage pose="inicio" alt="Azeitona a acenar" className="-ml-2 -mt-2 h-[120px] w-[112px] shrink-0" />
        <div className="min-w-0 pb-1">
          <h1 className="font-display text-[30px] font-bold leading-[1.05] text-olive-deep">Olá{hasName ? `, ${firstName}` : ""}.</h1>
          <p className="mt-1.5 text-sm leading-snug text-olive-dark">
            {attention.length > 0
              ? <>Estou de olho no teu dia. <strong className="font-bold text-highlight-text">{plural(attention.length, "coisa", "coisas")}</strong> {attention.length === 1 ? "pede" : "pedem"} atenção.</>
              : "Está tudo em dia. Aproveita!"}
          </p>
        </div>
      </div>

      {attention.length > 0 && (
        <ul className="rounded-[22px] border border-sand bg-cream-card px-3.5 py-1.5">
          {attention.map((item, index) => (
            <li key={item.key} className={index < attention.length - 1 ? "border-b border-sand" : ""}>
              <button type="button" onClick={() => onNavigate(item.tab)} className="flex min-h-[52px] w-full items-center gap-3 text-left">
                <span className={`size-2.5 shrink-0 rounded-full ${item.dot}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-olive-deep">{item.title}</span>
                  <span className="block truncate text-xs text-olive-dark/75">{item.detail}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-olive-dark/50" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <StatTile label="Calorias" value={consumed.toLocaleString("pt-PT")} percent={calories.goal ? (consumed / calories.goal) * 100 : 0} barClass="bg-olive" onClick={() => onNavigate("alimentacao")} />
        <StatTile label="Tarefas" value={`${tasksDone}/${todayTasks.length}`} percent={todayTasks.length ? (tasksDone / todayTasks.length) * 100 : 0} barClass="bg-highlight" onClick={() => onNavigate("agenda")} />
        <StatTile label="Compras" value={shoppingPending} percent={shoppingItems.length ? ((shoppingItems.length - shoppingPending) / shoppingItems.length) * 100 : 0} barClass="bg-olive-soft" onClick={() => onNavigate("alimentacao")} />
      </div>

      <section className="space-y-2">
        <div className="flex items-baseline justify-between pt-1">
          <h2 className="font-display text-lg font-bold text-olive-deep">Planeado para hoje</h2>
          <span className="text-xs font-bold text-olive-dark/75">{pendingReminders.length} por fazer</span>
        </div>
        {reminders.length === 0 ? (
          <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Não tens nada planeado para hoje.</p>
        ) : (
          <ul className="rounded-[22px] border border-sand bg-cream-card px-3.5 py-1">
            {visibleReminders.map((item, index) => {
              const isNext = nextItem?.key === item.key
              const late = item.kind === "task" && !item.done && item.start !== null && item.start + (item.duration || 0) < nowMinutes
              return (
                <li key={item.key} className={`flex min-h-[56px] items-center gap-3 ${index < visibleReminders.length - 1 ? "border-b border-sand" : ""}`}>
                  {item.kind === "task" ? (
                    <button type="button" onClick={() => toggleTask(item.source)} aria-pressed={item.done} aria-label={`${item.done ? "Reabrir" : "Concluir"} ${item.title}`} className="-mx-2.5 grid size-11 shrink-0 place-items-center">
                      <span className={`grid size-[26px] place-items-center rounded-full ${item.done ? "bg-olive text-cream-soft" : "border-2 border-sand"}`}>
                        {item.done && <Check className="size-3.5" strokeWidth={3.2} />}
                      </span>
                    </button>
                  ) : (
                    <span className={`mx-2 size-2.5 shrink-0 rounded-full ${itemDot(item)}`} />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-semibold ${item.done ? "text-olive-dark/60 line-through" : "text-olive-deep"}`}>{item.title}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-olive-dark/75">
                      {item.kind === "task" ? <ScopeLabel task={item.source} /> : <span>{item.label}</span>}
                      {isNext && <span className="font-semibold text-olive">A seguir</span>}
                      {late && <span className="font-semibold text-danger-text">Em atraso</span>}
                      {item.ended && <span className="font-semibold">Terminado</span>}
                    </div>
                  </div>
                  <span className="shrink-0 text-[13px] font-bold tabular-nums text-olive-deep">{item.time || "Hoje"}</span>
                </li>
              )
            })}
          </ul>
        )}
        <div className="flex items-center justify-between px-1">
          {reminders.length > VISIBLE_REMINDERS
            ? <button type="button" onClick={() => setShowAll((value) => !value)} className="min-h-11 text-[13px] font-bold text-active">{showAll ? "Mostrar menos" : `Ver todos (${reminders.length})`}</button>
            : <span />}
          <button type="button" onClick={() => onNavigate("agenda")} className="flex min-h-11 items-center gap-1.5 text-[13px] font-bold text-active">
            <CalendarDays className="size-4" />Abrir agenda
          </button>
        </div>
      </section>

      <TomorrowPreview tasks={tasks} events={events} meals={meals} workouts={workouts} google={google} now={now} onNavigate={onNavigate} />
    </div>
  )
}

function TomorrowPreview({ tasks, events, meals, workouts, google, now, onNavigate }) {
  const tomorrowKey = toDateKey(addDays(now, 1))
  const items = getItemsForDate({ tasks, events, meals, workouts, google }, tomorrowKey, now)
  const total = items.filter((item) => !(item.kind === "task" && item.start === null && item.done)).length
  if (total === 0) return null
  const first = items.filter((item) => item.start !== null).sort((a, b) => a.start - b.start)[0]

  return (
    <button type="button" onClick={() => onNavigate("agenda")} className="flex w-full items-center gap-3 rounded-[22px] border-[1.5px] border-dashed border-sand p-4 text-left">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-block text-green-text"><CalendarDays className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-olive-deep">{formatDayLabel(tomorrowKey, now)}: {plural(total, "coisa planeada", "coisas planeadas")}</span>
        {first && <span className="block truncate text-xs text-olive-dark/75">Começa com {first.title} às {first.time}</span>}
      </span>
      <ChevronRight className="size-4 shrink-0 text-olive-dark/50" />
    </button>
  )
}
