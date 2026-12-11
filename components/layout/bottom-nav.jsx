import { BriefcaseBusiness, CalendarDays, Dumbbell, House, Utensils } from "lucide-react"
import { features } from "@/lib/features"

const tabs = [
  { id: "inicio", label: "Início", icon: House },
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  { id: "alimentacao", label: "Comida", icon: Utensils },
  { id: "exercicio", label: "Treino", icon: Dumbbell },
  { id: "emprego", label: "Emprego", icon: BriefcaseBusiness, enabled: features.emprego },
].filter((tab) => tab.enabled !== false)

export function BottomNav({ active, onChange }) {
  return (
    <nav aria-label="Menu principal" className="shrink-0 border-t border-sand bg-cream-card pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2">
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2.5">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 min-w-14 flex-col items-center gap-[3px] px-1 py-1 text-[11px] transition-colors ${isActive ? "font-bold text-active" : "font-medium text-olive-dark/75"}`}
              >
                <Icon className="size-[22px]" strokeWidth={isActive ? 2.2 : 2} />
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
