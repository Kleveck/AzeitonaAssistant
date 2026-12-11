import { Layers } from "lucide-react"
import { Mascot, MascotImage } from "@/components/ui/mascot"
import { PrimaryButton, SecondaryButton, Tag } from "@/components/ui"
import { PERSONAL_SCOPE } from "@/lib/tasks"
import { minutesToTime } from "@/lib/utils/dates"

const DAY_START = 8 * 60
const DAY_END = 22 * 60
const MIN_GAP = 60

// Espaços livres (≥ 1 h) entre os itens com hora, dentro do dia útil.
export function freeGaps(timedItems, fromMinutes = DAY_START) {
  const gaps = []
  let cursor = Math.max(DAY_START, fromMinutes)
  ;[...timedItems].sort((a, b) => a.start - b.start).forEach((item) => {
    if (item.start - cursor >= MIN_GAP) gaps.push({ start: cursor, end: item.start })
    cursor = Math.max(cursor, item.start + item.duration)
  })
  if (DAY_END - cursor >= MIN_GAP) gaps.push({ start: cursor, end: DAY_END })
  return gaps
}

// Períodos em que pelo menos dois itens decorrem ao mesmo tempo.
export function overlapRanges(items) {
  const points = [...new Set(items.flatMap((item) => [item.start, item.start + item.duration]))].sort((a, b) => a - b)
  const ranges = []
  points.slice(0, -1).forEach((from, index) => {
    const to = points[index + 1]
    const active = items.filter((item) => item.start <= from && item.start + item.duration >= to).length
    if (active < 2) return
    if (ranges.at(-1)?.end === from) ranges.at(-1).end = to
    else ranges.push({ start: from, end: to })
  })
  return ranges
}

// Junta os itens que se sobrepõem no tempo. Cada grupo tem colunas; numa coluna os itens não se sobrepõem.
export function groupOverlaps(timedItems) {
  const groups = []
  ;[...timedItems].sort((a, b) => a.start - b.start || a.duration - b.duration).forEach((item) => {
    const end = item.start + item.duration
    const group = groups.at(-1)
    if (group && item.start < group.end) {
      group.end = Math.max(group.end, end)
      const column = group.columns.find((entry) => entry.at(-1).start + entry.at(-1).duration <= item.start)
      if (column) column.push(item)
      else group.columns.push([item])
    } else {
      groups.push({ start: item.start, end, columns: [[item]] })
    }
  })
  return groups
}

const PX_PER_MINUTE = 1.2
const MIN_BOX = 42

const boxTone = (item) => {
  if (item.kind === "task") return `border-[1.5px] border-dashed ${item.source.scope !== PERSONAL_SCOPE ? "border-highlight" : "border-sand"} bg-cream-card text-olive-deep`
  if (item.kind === "meal") return "bg-warm-block text-olive-deep"
  if (item.kind === "google") return "bg-calm text-olive-deep"
  return "bg-green-block text-olive-deep"
}

// Caixa de um item dentro de um grupo sobreposto: a altura segue a duração e mostra só o intervalo de horas.
function OverlapBox({ item, offset, onSelect }) {
  const range = `${item.time} – ${minutesToTime(item.start + item.duration)}`
  const height = Math.max(MIN_BOX, Math.round(item.duration * PX_PER_MINUTE))
  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${item.title} · ${range}`}
      aria-label={`${item.title}, ${range}`}
      style={{ height, marginTop: offset }}
      className={`flex w-full min-w-0 flex-col justify-center overflow-hidden rounded-xl px-2.5 text-left ${boxTone(item)} ${item.done ? "opacity-60" : ""}`}
    >
      <span className={`block truncate text-xs font-bold leading-tight ${item.done ? "line-through" : ""}`}>{item.title}</span>
      <span className="block truncate text-[11px] leading-tight">{range}</span>
    </button>
  )
}

function Block({ item, onSelect, compact = false }) {
  const sharedTask = item.kind === "task" && item.source.scope !== PERSONAL_SCOPE
  const done = item.done ? "opacity-60" : ""
  const title = <span className={`block truncate text-sm font-semibold ${item.done ? "line-through" : ""}`}>{item.title}</span>
  const range = item.start !== null ? `${item.time} – ${minutesToTime(item.start + item.duration)}` : "Dia inteiro"
  // Nos grupos sobrepostos cada caixa mostra a sua hora.
  const withRange = (text) => (compact ? `${range} · ${text}` : text)

  if (item.kind === "workout") {
    return (
      <button type="button" onClick={onSelect} className={`flex min-w-0 flex-1 items-center justify-between rounded-2xl bg-strong px-3.5 py-3 text-left text-on-strong ${done}`}>
        <span className="min-w-0"><span className={`block truncate text-sm font-bold ${item.done ? "line-through" : ""}`}>{item.title}</span><span className="block truncate text-xs text-on-strong-soft">{item.label}</span></span>
        <MascotImage pose="exercicio" alt="" className="-my-2.5 h-[58px] w-10 shrink-0" />
      </button>
    )
  }
  if (item.kind === "task") {
    return (
      <button type="button" onClick={onSelect} className={`min-w-0 flex-1 rounded-2xl border-[1.5px] border-dashed px-3.5 py-3 text-left ${sharedTask ? "border-highlight" : "border-sand"} ${done}`}>
        {title}
        <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-olive-dark/75">{withRange(`Tarefa · ${item.label}`)}{sharedTask && <Tag tone="warm">Partilhada</Tag>}</span>
      </button>
    )
  }
  const tone = item.kind === "meal" ? "bg-warm-block text-olive-deep" : item.kind === "google" ? "bg-calm text-olive-deep" : "bg-green-block text-olive-deep"
  const sub = item.kind === "meal" ? "text-warm-text" : item.kind === "google" ? "text-calm-text" : "text-green-text"
  return (
    <button type="button" onClick={onSelect} className={`min-w-0 flex-1 rounded-2xl px-3.5 py-3 text-left ${tone} ${done}`}>
      {title}
      <span className={`block truncate text-xs ${sub}`}>{item.kind === "meal" ? withRange(`${item.label} · refeição`) : `${range} · ${item.label}`}</span>
    </button>
  )
}

function Row({ time, children }) {
  return (
    <div className="flex gap-3">
      <div className="w-11 shrink-0 pt-3.5 text-xs text-olive-dark/75">{time}</div>
      {children}
    </div>
  )
}

// Agenda de um dia: itens por hora e a sugestão da Azeitona.
export function DayTimeline({ items, onSelectItem, suggestion }) {
  const allDay = items.filter((item) => item.start === null && item.kind !== "task")
  const untimedTasks = items.filter((item) => item.start === null && item.kind === "task")
  const timed = items.filter((item) => item.start !== null).sort((a, b) => a.start - b.start || a.duration - b.duration)
  const rows = groupOverlaps(timed).map((group) => ({ at: group.start, type: "group", group }))

  return (
    <div className="flex flex-col gap-2.5">
      {suggestion && (
        <Mascot pose="agenda" message={suggestion.message}>
          <div className="flex gap-2">
            <PrimaryButton onClick={suggestion.onAccept} className="flex-1">{suggestion.acceptLabel}</PrimaryButton>
            <SecondaryButton onClick={suggestion.onDismiss} className="flex-1">Agora não</SecondaryButton>
          </div>
        </Mascot>
      )}
      {allDay.length > 0 && (
        <Row time="Dia">
          <div className="flex min-w-0 flex-1 flex-col gap-2">{allDay.map((item) => <Block key={item.key} item={item} onSelect={() => onSelectItem(item)} />)}</div>
        </Row>
      )}
      {rows.length === 0 && allDay.length === 0 && untimedTasks.length === 0 && <p className="rounded-2xl border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Nada marcado para este dia.</p>}
      {rows.map((row) => {
        if (row.type === "group") {
          const { group } = row
          if (group.columns.length === 1 && group.columns[0].length === 1) {
            const item = group.columns[0][0]
            return <Row key={item.key} time={item.time}><Block item={item} onSelect={() => onSelectItem(item)} /></Row>
          }
          const overlapping = group.columns.length > 1
          return (
            <Row key={`group-${group.start}`} time={minutesToTime(group.start)}>
              <div className={`min-w-0 flex-1 space-y-1.5 ${overlapping ? "rounded-[20px] border-[1.5px] border-terracotta/70 bg-terracotta/5 p-2" : ""}`}>
                {overlapping && <p className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide text-terracotta"><Layers className="size-3.5" />Sobreposição · {overlapRanges(group.columns.flat()).map((range) => `${minutesToTime(range.start)} – ${minutesToTime(range.end)}`).join(", ")}</p>}
                <div className="flex items-start gap-1.5">
                  {group.columns.map((column) => (
                    <div key={column[0].key} className="flex min-w-0 flex-1 flex-col">
                      {column.map((item, index) => {
                        const previousEnd = index === 0 ? group.start : column[index - 1].start + column[index - 1].duration
                        return <OverlapBox key={item.key} item={item} offset={Math.round((item.start - previousEnd) * PX_PER_MINUTE)} onSelect={() => onSelectItem(item)} />
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </Row>
          )
        }
      })}
      {untimedTasks.length > 0 && (
        <Row time="Sem hora">
          <div className="flex min-w-0 flex-1 flex-col gap-2">{untimedTasks.map((item) => <Block key={item.key} item={item} onSelect={() => onSelectItem(item)} />)}</div>
        </Row>
      )}
    </div>
  )
}
