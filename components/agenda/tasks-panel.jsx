import { useState } from "react"
import { ChevronDown, Plus, Users } from "lucide-react"
import { Mascot } from "@/components/ui/mascot"
import { Card, CheckCircle, Chip, PrimaryButton, SecondaryButton, SectionTitle, Tag } from "@/components/ui"
import { isRecurring, recurrenceOptions } from "@/lib/recurrence"
import { PERSONAL_LABEL, PERSONAL_SCOPE, compareTasks, isCarriedOver, isOverdue } from "@/lib/tasks"
import { addDays, formatDayLabel, toDateKey } from "@/lib/utils/dates"

function groupTasks(tasks, todayKey) {
  return tasks.reduce((groups, task) => {
    const key = !task.date ? "none" : isCarriedOver(task, todayKey) ? todayKey : task.date < todayKey ? "overdue" : task.date
    const last = groups.at(-1)
    if (last?.key === key) last.tasks.push(task)
    else groups.push({ key, title: key === "none" ? "Sem data" : key === "overdue" ? "Em atraso" : formatDayLabel(key), tasks: [task] })
    return groups
  }, [])
}

// Próximo horário razoável para reagendar uma tarefa em atraso.
function rescheduleSlot(now = new Date()) {
  const hour = now.getHours() + 1
  if (hour <= 21) return { date: toDateKey(now), time: `${String(hour).padStart(2, "0")}:00`, label: `hoje às ${hour}:00` }
  return { date: toDateKey(addDays(now, 1)), time: "09:00", label: "amanhã às 9:00" }
}

function TaskRow({ task, last, onToggle, onOpen, showDate }) {
  const repeats = isRecurring(task) ? recurrenceOptions.find((option) => option.id === task.recurrence)?.label : null
  const subtitle = [showDate && task.date ? formatDayLabel(task.date) : null, task.time || (task.date ? null : "Sem data"), repeats && `Repete: ${repeats.toLowerCase()}`, task.detail].filter(Boolean).join(" · ")
  return (
    <li className={`flex min-h-[56px] items-center gap-3 ${last ? "" : "border-b border-sand"}`}>
      <CheckCircle done={task.done} label={`${task.done ? "Reabrir" : "Concluir"} ${task.title}`} onClick={() => onToggle(task)} />
      <button type="button" onClick={() => onOpen(task)} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left" aria-label={`Abrir ${task.title}`}>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-semibold ${task.done ? "text-olive-dark/60 line-through" : "text-olive-deep"}`}>{task.title}</span>
          {(subtitle || (task.scope !== PERSONAL_SCOPE && task.createdByName)) && (
            <span className="block truncate text-xs text-olive-dark/75">{subtitle}{task.scope !== PERSONAL_SCOPE && task.createdByName ? `${subtitle ? " · " : ""}por ${task.createdByName}` : ""}</span>
          )}
        </span>
        <Tag tone={task.scope === PERSONAL_SCOPE ? "warm" : "neutral"}>{task.label}</Tag>
      </button>
    </li>
  )
}

export function TasksPanel({ tasks, organizations, organizationsStatus, error, onSave, onToggle, onOpenTask, onNewTask, onOpenSettings }) {
  const [filter, setFilter] = useState("all")
  const [showDone, setShowDone] = useState(false)
  const [dismissed, setDismissed] = useState([])
  const todayKey = toDateKey()

  const filters = [
    { id: "all", label: "Todas" },
    { id: PERSONAL_SCOPE, label: PERSONAL_LABEL },
    ...organizations.map((organization) => ({ id: organization.id, label: organization.name })),
  ]
  const activeFilter = filters.some((item) => item.id === filter) ? filter : "all"
  const visible = tasks.filter((task) => activeFilter === "all" || task.scope === activeFilter).sort(compareTasks)
  const pending = visible.filter((task) => !task.done)
  const done = visible.filter((task) => task.done)
  const groups = groupTasks(pending, todayKey)
  const todayAll = visible.filter((task) => task.date === todayKey || isCarriedOver(task, todayKey))

  const overdue = pending.find((task) => !isRecurring(task) && isOverdue(task, todayKey) && !dismissed.includes(task.id))
  const slot = rescheduleSlot()

  return (
    <div className="relative space-y-3.5 pb-24">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Filtrar tarefas">
        {filters.map((item) => <Chip key={item.id} selected={activeFilter === item.id} onClick={() => setFilter(item.id)}>{item.label}</Chip>)}
      </div>

      {overdue && (
        <Mascot pose="tarefas" message={`"${overdue.title}" ficou para trás. Queres que a passe para ${slot.label}?`}>
          <div className="flex gap-2">
            <PrimaryButton className="flex-1" onClick={() => onSave({ ...overdue, date: slot.date, time: slot.time })}>Sim, passa</PrimaryButton>
            <SecondaryButton className="flex-1" onClick={() => setDismissed((ids) => [...ids, overdue.id])}>Deixa estar</SecondaryButton>
          </div>
        </Mascot>
      )}

      {error && <p className="rounded-2xl bg-danger-bg p-3 text-xs font-semibold text-danger-text">{error}</p>}

      {pending.length === 0 && (
        <Mascot pose="tarefas" message="Não tens tarefas por fazer aqui." detail="Aproveita, ou cria uma nova tarefa." />
      )}

      {groups.map((group) => {
        const right = group.key === "overdue"
          ? <span className="text-xs font-bold text-danger-text">{group.tasks.length}</span>
          : group.key === todayKey
            ? <span className="text-xs font-bold text-olive-dark/75">{todayAll.filter((task) => task.done).length} de {todayAll.length} feitas</span>
            : null
        return (
          <section key={group.key} className="space-y-2">
            <SectionTitle right={right}>{group.title}</SectionTitle>
            <Card className="px-3.5">
              <ul>{group.tasks.map((task, index) => <TaskRow key={`${task.scope}-${task.id}`} task={task} last={index === group.tasks.length - 1} onToggle={onToggle} onOpen={onOpenTask} showDate={group.key === "overdue"} />)}</ul>
            </Card>
          </section>
        )
      })}

      {done.length > 0 && (
        <section className="space-y-2">
          <button type="button" onClick={() => setShowDone((value) => !value)} aria-expanded={showDone} className="flex min-h-11 w-full items-center justify-between">
            <span className="font-display text-lg font-bold text-olive-deep">Concluídas ({done.length})</span>
            <ChevronDown className={`size-5 text-olive-dark/75 transition-transform ${showDone ? "rotate-180" : ""}`} />
          </button>
          {showDone && <Card className="px-3.5"><ul>{done.map((task, index) => <TaskRow key={`${task.scope}-${task.id}`} task={task} last={index === done.length - 1} onToggle={onToggle} onOpen={onOpenTask} showDate />)}</ul></Card>}
        </section>
      )}

      {organizations.length === 0 && (
        <div className="flex items-start gap-3 rounded-[22px] border-[1.5px] border-dashed border-sand p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-block text-green-text"><Users className="size-5" /></span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-olive-deep">Partilha tarefas com outras pessoas</p>
            <p className="mt-0.5 text-xs leading-relaxed text-olive-dark/75">
              {organizationsStatus === "unavailable" ? "As organizações precisam do Firebase configurado no ficheiro .env." : "Cria uma organização (por exemplo, Casa) nas Definições e partilha o código."}
            </p>
            {organizationsStatus !== "unavailable" && onOpenSettings && <button type="button" onClick={onOpenSettings} className="mt-1 min-h-9 text-[13px] font-bold text-active">Abrir definições</button>}
          </div>
        </div>
      )}

      <div className="pointer-events-none sticky bottom-4 flex justify-end">
        <button type="button" onClick={() => onNewTask(activeFilter === "all" ? PERSONAL_SCOPE : activeFilter)} className="pointer-events-auto flex h-[52px] items-center gap-2 rounded-full bg-olive pl-4 pr-5 text-sm font-extrabold text-cream-soft shadow-[0_10px_24px_rgb(var(--c-accent)/0.35)]">
          <Plus className="size-5" strokeWidth={2.6} />Nova tarefa
        </button>
      </div>
    </div>
  )
}
