import { useCallback, useEffect, useMemo, useState } from "react"
import { Bell, Check, ChevronLeft, ChevronRight, ExternalLink, Pencil, Plus, RefreshCw, RotateCcw, Trash2 } from "lucide-react"
import { RoundButton, ScreenHeader } from "@/components/layout/screen-header"
import { Segmented } from "@/components/ui/segmented"
import { Card, Chip, PrimaryButton, SecondaryButton, SectionTitle, Sheet, Tag } from "@/components/ui"
import { DayTimeline, freeGaps } from "./day-timeline"
import { ItemForm } from "./item-form"
import { MonthView } from "./month-view"
import { TasksPanel } from "./tasks-panel"
import { WeekStrip } from "./week-strip"
import { activeCalendarKinds, calendarKinds, getItemsForDate, itemDot } from "@/lib/calendar-items"
import { initialCalendarEvents, initialMealPlan, initialProfile, initialShopping, initialWorkoutPlan } from "@/lib/data/azeitona-data"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { useSharedStorage } from "@/lib/hooks/use-shared-storage"
import { useTasks } from "@/lib/hooks/use-tasks"
import { preloadGoogle } from "@/lib/google/client"
import { authorizeGoogleCalendar, syncGoogleCalendar, useGoogleCalendarState } from "@/lib/google/sync"
import { isRecurring, recurrenceOptions, tasksOnDate } from "@/lib/recurrence"
import { isRestTime } from "@/lib/rest-mode"
import { PERSONAL_SCOPE } from "@/lib/tasks"
import { addDays, formatDayLabel, fromDateKey, minutesToTime, toDateKey, weekDates, weekdayIndex } from "@/lib/utils/dates"
import { createId } from "@/lib/utils/ids"

const sectionTabs = [
  { id: "calendario", label: "Calendário" },
  { id: "tarefas", label: "Tarefas" },
]

const sourceNotes = {
  meal: "Esta refeição é gerida na área de Alimentação.",
  workout: "Este treino é gerido na área de Exercício.",
  google: "Este evento vem do Google Calendar. Para o mudar, abre-o no Google.",
}

function GoogleStatus({ google, onSync }) {
  if (!google.enabled) return null
  const time = google.lastSync ? new Date(google.lastSync).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) : null
  const text = google.status === "syncing"
    ? "A sincronizar com o Google…"
    : google.status === "needs-auth"
      ? "Toca em Sincronizar para atualizar o Google Calendar."
      : google.status === "error"
        ? google.error
        : time ? `Google Calendar sincronizado às ${time}.` : "Google Calendar ligado."
  return (
    <div className={`mb-3 flex items-center gap-2 rounded-2xl px-3 py-2 text-xs ${google.status === "error" ? "bg-danger-bg text-danger-text" : "bg-calm text-calm-text"}`}>
      <span className="min-w-0 flex-1">{text}</span>
      <button type="button" onClick={onSync} disabled={google.status === "syncing"} className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl px-2 font-bold text-active disabled:opacity-50">
        <RefreshCw className={`size-3.5 ${google.status === "syncing" ? "animate-spin" : ""}`} />Sincronizar
      </button>
    </div>
  )
}

const SHOPPING_TASK = "Ir às compras"

function isoWeek(date) {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  target.setDate(target.getDate() + 3 - weekdayIndex(target))
  const firstThursday = new Date(target.getFullYear(), 0, 4)
  return 1 + Math.round(((target - firstThursday) / 86400000 - 3 + weekdayIndex(firstThursday)) / 7)
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function AgendaScreen({ onOpenSettings }) {
  const [section, setSection] = useState("calendario")
  const [view, setView] = useState("week")
  const [selectedKey, setSelectedKey] = useState(() => toDateKey())
  const [monthDate, setMonthDate] = useState(() => new Date())
  const [visibleKinds, setVisibleKinds] = useState(() => activeCalendarKinds.map((kind) => kind.id))
  const [sheet, setSheet] = useState(null)
  const [suggestionDismissed, setSuggestionDismissed] = useState(false)
  const [notificationStatus, setNotificationStatus] = useState(() => (typeof Notification === "undefined" ? "unsupported" : Notification.permission))
  const [now, setNow] = useState(() => new Date())

  const { tasks, listTasks, findBase, loaded, organizations, organizationsStatus, error, saveTask, deleteTask, toggleTask } = useTasks()
  const google = useGoogleCalendarState()
  const [meals] = useSharedStorage("meals", initialMealPlan, "meals")
  const [workouts] = useFirebaseStorage("workouts", initialWorkoutPlan)
  const [customEvents, setCustomEvents] = useFirebaseStorage("calendar-events", initialCalendarEvents)
  const [shopping] = useSharedStorage("shopping", initialShopping, "shopping")
  const [profile] = useFirebaseStorage("profile", initialProfile)

  const todayKey = toDateKey(now)
  const googleEvents = google.enabled ? google.events : null
  const sources = useMemo(() => ({ tasks, events: customEvents, meals, workouts, google: googleEvents ?? [] }), [customEvents, googleEvents, meals, tasks, workouts])

  // Google Calendar: sincroniza sozinho depois de cada alteração, enquanto a autorização for válida.
  const googleEnabled = google.enabled
  const googleToken = google.token?.accessToken
  useEffect(() => {
    if (googleEnabled) preloadGoogle().catch(() => {})
  }, [googleEnabled])
  useEffect(() => {
    if (!googleEnabled || !loaded) return undefined
    const timeout = window.setTimeout(() => syncGoogleCalendar({ tasks, events: customEvents }), 1500)
    return () => window.clearTimeout(timeout)
  }, [customEvents, googleEnabled, googleToken, loaded, tasks])

  const syncGoogleNow = () => {
    if (!loaded) return
    if (google.token && google.token.expiresAt > Date.now()) syncGoogleCalendar({ tasks, events: customEvents })
    else authorizeGoogleCalendar({ tasks, events: customEvents })
  }
  const itemsForDate = useCallback(
    (dateKey) => getItemsForDate(sources, dateKey).filter((item) => visibleKinds.includes(item.kind)),
    [sources, visibleKinds],
  )
  const days = useMemo(() => weekDates(fromDateKey(selectedKey)), [selectedKey])
  const dayItems = useMemo(() => itemsForDate(selectedKey).sort((a, b) => (a.start ?? -1) - (b.start ?? -1) || a.duration - b.duration), [itemsForDate, selectedKey])
  const sheetItem = sheet?.type === "details" ? getItemsForDate(sources, sheet.date).find((item) => item.key === sheet.key) : null

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(interval)
  }, [])

  // Notificações: à hora marcada e, se pedido, 15 minutos antes. Nada durante o modo descanso.
  useEffect(() => {
    if (notificationStatus !== "granted") return undefined
    const checkItems = () => {
      const current = new Date()
      if (isRestTime(profile, current)) return
      const dateKey = toDateKey(current)
      const minutes = current.getHours() * 60 + current.getMinutes()
      getItemsForDate(sources, dateKey)
        .filter((item) => (item.kind === "task" || item.kind === "event") && !item.done && item.start !== null)
        .forEach((item) => {
          const early = item.source.remind && item.start - 15 === minutes
          if (item.start !== minutes && !early) return
          const notificationKey = `azeitona-notified-${item.key}-${dateKey}-${minutes}`
          if (window.localStorage.getItem(notificationKey)) return
          new Notification(item.title, { body: early ? `Daqui a 15 min · ${item.time}` : `${item.label} · ${item.time}` })
          window.localStorage.setItem(notificationKey, "true")
        })
    }
    checkItems()
    const interval = window.setInterval(checkItems, 30000)
    return () => window.clearInterval(interval)
  }, [sources, notificationStatus, profile])

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") return
    setNotificationStatus(await Notification.requestPermission())
  }

  const openForm = (kind, values = {}, mode = "create") => setSheet({ type: "form", kind, mode, values, token: Date.now() })
  const openDetails = (item, dateKey) => setSheet({ type: "details", key: item.key, date: dateKey })
  const closeSheet = useCallback(() => setSheet(null), [])

  const saveEvent = (values) => {
    const event = { id: values.id ?? createId("event"), title: values.title, type: values.type, date: values.date, time: values.time, duration: values.duration, recurrence: values.recurrence, remind: Boolean(values.remind && values.time) }
    setCustomEvents((current) => (current.some((item) => item.id === event.id)
      ? current.map((item) => (item.id === event.id ? { ...item, ...event } : item))
      : [...current, event]))
    setSheet(null)
  }

  const saveFormTask = (values) => {
    saveTask({ ...values, remind: Boolean(values.remind && values.time) })
    setSheet(null)
  }

  const deleteItem = (item) => {
    if (item.kind === "task") {
      const shared = item.source.scope !== PERSONAL_SCOPE ? ` Vai ser apagada para todos os membros de ${item.label}.` : ""
      const repeats = isRecurring(item.source) ? " Todas as repetições serão apagadas." : ""
      if (!window.confirm(`Apagar "${item.title}"?${repeats}${shared}`)) return
      deleteTask(item.source)
    } else {
      const repeats = item.source.recurrence && item.source.recurrence !== "none" ? " Todas as repetições serão apagadas." : ""
      if (!window.confirm(`Apagar "${item.title}"?${repeats}`)) return
      setCustomEvents((current) => current.filter((event) => event.id !== item.source.id))
    }
    setSheet(null)
  }

  const shiftWeek = (direction) => setSelectedKey((key) => toDateKey(addDays(fromDateKey(key), direction * 7)))
  const shiftMonth = (direction) => setMonthDate((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1))
  const toggleKind = (kindId) => setVisibleKinds((current) => (current.includes(kindId) ? current.filter((id) => id !== kindId) : [...current, kindId]))

  // Sugestão da Azeitona: usar um bloco livre de 2 h hoje para as compras pendentes.
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const gapFrom = selectedKey === todayKey ? Math.ceil(nowMinutes / 30) * 30 : selectedKey < todayKey ? 24 * 60 : undefined
  const shoppingPending = shopping.flatMap((category) => category.items).filter((item) => !item.checked).length
  const hasShoppingTask = tasksOnDate(tasks, todayKey).some((task) => task.title === SHOPPING_TASK)
  const suggestionGap = selectedKey === todayKey && shoppingPending > 0 && !hasShoppingTask && !suggestionDismissed
    ? freeGaps(dayItems.filter((item) => item.start !== null), gapFrom).find((gap) => gap.end - gap.start >= 120)
    : null
  const suggestion = suggestionGap && {
    start: suggestionGap.start,
    message: `Tens compras por fazer. Queres que as marque hoje às ${minutesToTime(suggestionGap.start)}?`,
    acceptLabel: "Sim, marca",
    onAccept: () => saveTask({ title: SHOPPING_TASK, detail: `${shoppingPending} itens na lista`, date: todayKey, time: minutesToTime(suggestionGap.start), duration: 60, scope: PERSONAL_SCOPE, remind: true }),
    onDismiss: () => setSuggestionDismissed(true),
  }

  const selectedDate = fromDateKey(selectedKey)
  const weekLabel = `Semana ${isoWeek(days[3])} · ${days[3].toLocaleDateString("pt-PT", { month: "short" }).replace(".", "")}`
  const monthLabel = `${capitalize(monthDate.toLocaleDateString("pt-PT", { month: "long" }))} ${monthDate.getFullYear()}`
  const viewChips = (
    <div className="flex gap-1">
      <Chip selected={view === "week"} onClick={() => { setView("week") }}>Semana</Chip>
      <Chip selected={view === "month"} onClick={() => { setMonthDate(selectedDate); setView("month") }}>Mês</Chip>
    </div>
  )

  return (
    <div className="flex min-h-full flex-col bg-cream">
      <ScreenHeader
        title="Agenda"
        actions={
          <div className="flex gap-2">
            {notificationStatus === "default" && <RoundButton label="Ativar notificações" onClick={requestNotifications}><Bell className="size-5" /></RoundButton>}
            <RoundButton label="Criar tarefa ou evento" primary onClick={() => openForm("task", { date: section === "calendario" ? selectedKey : todayKey })}><Plus className="size-5" strokeWidth={2.4} /></RoundButton>
          </div>
        }
      />
      <Segmented options={sectionTabs} value={section} onChange={setSection} label="Secções da Agenda" className="mx-5" />

      <div className="flex-1 px-5 pb-8 pt-3.5">
        <GoogleStatus google={google} onSync={syncGoogleNow} />
        {section === "tarefas" && (
          <TasksPanel
            tasks={listTasks}
            organizations={organizations}
            organizationsStatus={organizationsStatus}
            error={error}
            onSave={saveTask}
            onToggle={toggleTask}
            onOpenTask={(task) => openForm("task", findBase(task), "edit")}
            onNewTask={(scope) => openForm("task", { scope, date: todayKey })}
            onOpenSettings={onOpenSettings}
          />
        )}

        {section === "calendario" && view === "week" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-0.5">
                <button type="button" onClick={() => shiftWeek(-1)} aria-label="Semana anterior" className="grid size-9 place-items-center rounded-full text-olive-deep hover:bg-cream-card"><ChevronLeft className="size-5" /></button>
                <p className="truncate text-[15px] font-bold text-olive-deep first-letter:uppercase">{weekLabel}</p>
                <button type="button" onClick={() => shiftWeek(1)} aria-label="Semana seguinte" className="grid size-9 place-items-center rounded-full text-olive-deep hover:bg-cream-card"><ChevronRight className="size-5" /></button>
              </div>
              {viewChips}
            </div>
            <WeekStrip days={days} selectedKey={selectedKey} todayKey={todayKey} onSelect={setSelectedKey} hasItems={(key) => itemsForDate(key).length > 0} />
            {!days.some((day) => toDateKey(day) === todayKey) && (
              <button type="button" onClick={() => setSelectedKey(todayKey)} className="min-h-9 text-[13px] font-bold text-active">Voltar a hoje</button>
            )}
            <div className="pt-1">
              <DayTimeline
                items={dayItems}
                onSelectItem={(item) => openDetails(item, selectedKey)}
                suggestion={suggestion}
              />
            </div>
          </div>
        )}

        {section === "calendario" && view === "month" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1">
                <button type="button" onClick={() => shiftMonth(-1)} aria-label="Mês anterior" className="grid size-9 place-items-center rounded-full text-olive-deep hover:bg-cream-card"><ChevronLeft className="size-5" /></button>
                <p className="truncate text-[15px] font-bold text-olive-deep">{monthLabel}</p>
                <button type="button" onClick={() => shiftMonth(1)} aria-label="Mês seguinte" className="grid size-9 place-items-center rounded-full text-olive-deep hover:bg-cream-card"><ChevronRight className="size-5" /></button>
              </div>
              {viewChips}
            </div>
            <MonthView monthDate={monthDate} itemsForDate={itemsForDate} selectedKey={selectedKey} onSelectDate={setSelectedKey} />
            <div className="flex flex-wrap gap-x-3.5 gap-y-1" role="group" aria-label="Mostrar no calendário">
              {activeCalendarKinds.map((kind) => {
                const active = visibleKinds.includes(kind.id)
                return (
                  <button key={kind.id} type="button" onClick={() => toggleKind(kind.id)} aria-pressed={active} className={`flex min-h-9 items-center gap-1.5 text-xs ${active ? "text-olive-dark" : "text-olive-dark/50 line-through"}`}>
                    <span className={`size-2 rounded-full ${active ? kind.dot : "bg-sand"}`} />{kind.label}
                  </button>
                )
              })}
            </div>
            <SectionTitle right={<button type="button" onClick={() => setView("week")} className="text-[13px] font-bold text-active">Ver na semana</button>}>
              {capitalize(selectedDate.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" }))}
            </SectionTitle>
            {dayItems.length === 0 ? (
              <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Nada marcado para este dia.</p>
            ) : (
              <Card className="px-3.5">
                <ul>
                  {dayItems.map((item, index) => {
                    const late = item.kind === "task" && !item.done && item.start !== null && (selectedKey < todayKey || (selectedKey === todayKey && item.start + item.duration < nowMinutes))
                    return (
                      <li key={item.key} className={index < dayItems.length - 1 ? "border-b border-sand" : ""}>
                        <button type="button" onClick={() => openDetails(item, selectedKey)} className="flex min-h-[56px] w-full items-center gap-3 text-left">
                          <span className="w-11 shrink-0 text-[13px] font-bold text-olive-deep">{item.time || "Dia"}</span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm font-semibold ${item.done ? "text-olive-dark/60 line-through" : "text-olive-deep"}`}>{item.title}</span>
                            <span className="flex items-center gap-1.5 text-xs text-olive-dark/75"><span className={`size-2 rounded-full ${itemDot(item)}`} />{calendarKinds.find((kind) => kind.id === item.kind)?.label.replace(/s$/, "")} · {item.label}</span>
                          </span>
                          {late && <Tag tone="danger">Em atraso</Tag>}
                          {item.ended && <Tag>Terminado</Tag>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </Card>
            )}
          </div>
        )}
      </div>

      {sheet?.type === "form" && (
        <Sheet title={sheet.mode === "edit" ? (sheet.kind === "task" ? "Editar tarefa" : "Editar evento") : sheet.kind === "task" ? "Nova tarefa" : "Novo evento"} onClose={closeSheet}>
          <ItemForm
            key={sheet.token}
            kind={sheet.kind}
            mode={sheet.mode}
            onKindChange={(kind) => setSheet((current) => ({ ...current, kind, token: Date.now() }))}
            initialValues={sheet.values}
            organizations={organizations}
            onSubmit={sheet.kind === "task" ? saveFormTask : saveEvent}
            onCancel={closeSheet}
          />
          {sheet.mode === "edit" && sheet.kind === "task" && (
            <button type="button" onClick={() => deleteItem({ kind: "task", title: sheet.values.title, label: sheet.values.label, source: sheet.values })} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 text-[13px] font-bold text-danger-text">
              <Trash2 className="size-4" />Apagar tarefa
            </button>
          )}
        </Sheet>
      )}

      {sheet?.type === "details" && sheetItem && (
        <Sheet title={sheetItem.title} onClose={closeSheet}>
          <div className="space-y-3">
            <p className="text-sm text-olive-dark">
              {formatDayLabel(sheet.date, now)}{sheetItem.start !== null ? ` · ${sheetItem.time} – ${minutesToTime(sheetItem.start + sheetItem.duration)}` : " · Dia inteiro"}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag tone={sheetItem.kind === "task" && sheetItem.source.scope === PERSONAL_SCOPE ? "warm" : "neutral"}>{sheetItem.label}</Tag>
              {sheetItem.ended ? <Tag>Terminado</Tag> : sheetItem.done && <Tag tone="accent">Feito</Tag>}
              {sheetItem.source.remind && <Tag>Aviso 15 min antes</Tag>}
              {isRecurring(sheetItem.source) && <Tag>{recurrenceOptions.find((option) => option.id === sheetItem.source.recurrence)?.label ?? "Repete"}</Tag>}
              {sheetItem.kind === "task" && sheetItem.source.createdByName && sheetItem.source.scope !== PERSONAL_SCOPE && <span className="text-xs text-olive-dark/75">Criada por {sheetItem.source.createdByName}</span>}
            </div>
            {sheetItem.kind === "task" && sheetItem.source.detail && <p className="text-sm text-olive-deep">{sheetItem.source.detail}</p>}
            {sourceNotes[sheetItem.kind] && <p className="text-[13px] text-olive-dark/75">{sourceNotes[sheetItem.kind]}</p>}
            {sheetItem.kind === "google" && sheetItem.source.location && <p className="text-sm text-olive-deep">{sheetItem.source.location}</p>}
            {sheetItem.kind === "google" && sheetItem.source.link && (
              <a href={sheetItem.source.link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-bold text-active">
                <ExternalLink className="size-4" />Abrir no Google Calendar
              </a>
            )}
            {(sheetItem.kind === "task" || sheetItem.kind === "event") && (
              <div className="flex flex-wrap gap-2 pt-1">
                {sheetItem.kind === "task" && (
                  <PrimaryButton onClick={() => toggleTask(sheetItem.source)} className="flex items-center gap-1.5">
                    {sheetItem.done ? <RotateCcw className="size-4" /> : <Check className="size-4" strokeWidth={3} />}{sheetItem.done ? "Reabrir" : "Concluir"}
                  </PrimaryButton>
                )}
                <SecondaryButton onClick={() => openForm(sheetItem.kind, sheetItem.kind === "task" ? findBase(sheetItem.source) : sheetItem.source, "edit")} className="flex items-center gap-1.5"><Pencil className="size-4" />Editar</SecondaryButton>
                <SecondaryButton onClick={() => deleteItem(sheetItem)} className="flex items-center gap-1.5 text-danger-text"><Trash2 className="size-4" />Apagar</SecondaryButton>
              </div>
            )}
          </div>
        </Sheet>
      )}
    </div>
  )
}
