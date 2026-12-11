import { itemDot } from "@/lib/calendar-items"
import { toDateKey } from "@/lib/utils/dates"

const weekLetters = ["S", "T", "Q", "Q", "S", "S", "D"]

export function MonthView({ monthDate, itemsForDate, selectedKey, onSelectDate }) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const trailing = (7 - ((offset + daysInMonth) % 7)) % 7
  const todayKey = toDateKey()
  const cells = Array.from({ length: offset + daysInMonth + trailing }, (_, index) => new Date(year, month, index - offset + 1))

  return (
    <div className="rounded-[22px] border border-sand bg-cream-card px-2.5 py-3">
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {weekLetters.map((letter, index) => <div key={index} className="pb-1 text-[11px] font-bold text-olive-dark/75">{letter}</div>)}
        {cells.map((date) => {
          const dateKey = toDateKey(date)
          const inMonth = date.getMonth() === month
          const selected = dateKey === selectedKey
          const today = dateKey === todayKey
          const dots = inMonth ? [...new Set(itemsForDate(dateKey).map(itemDot))].slice(0, 3) : []
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              aria-pressed={selected}
              aria-current={today ? "date" : undefined}
              aria-label={date.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}
              className={`flex h-[46px] flex-col items-center justify-center gap-[3px] rounded-xl text-sm ${selected ? "bg-olive font-extrabold text-cream-soft" : inMonth ? `font-semibold text-olive-deep hover:bg-cream-soft ${today ? "ring-2 ring-inset ring-olive" : ""}` : "font-medium text-olive-dark/50"}`}
            >
              {date.getDate()}
              <span className="flex h-[5px] gap-0.5">
                {dots.map((dot) => <span key={dot} className={`size-[5px] rounded-full ${selected ? "bg-cream-soft" : dot}`} />)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
