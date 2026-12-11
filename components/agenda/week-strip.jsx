import { toDateKey, weekDays, weekdayIndex } from "@/lib/utils/dates"

// Fila com os 7 dias da semana; o dia escolhido fica destacado.
export function WeekStrip({ days, selectedKey, todayKey, onSelect, hasItems }) {
  return (
    <div className="grid grid-cols-7 gap-1.5 text-center">
      {days.map((day) => {
        const key = toDateKey(day)
        const selected = key === selectedKey
        const today = key === todayKey
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            aria-pressed={selected}
            aria-current={today ? "date" : undefined}
            aria-label={day.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}
            className={`relative rounded-[14px] py-2 text-[11px] ${selected ? "bg-olive font-bold text-cream-soft" : `bg-cream-card text-olive-dark/75 ${today ? "ring-2 ring-inset ring-olive" : ""}`}`}
          >
            <span className="block">{weekDays[weekdayIndex(day)].short}</span>
            <span className={`block text-base font-bold ${selected ? "" : "text-olive-deep"}`}>{day.getDate()}</span>
            {hasItems?.(key) && <span className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full ${selected ? "bg-cream-soft" : "bg-olive"}`} />}
          </button>
        )
      })}
    </div>
  )
}
