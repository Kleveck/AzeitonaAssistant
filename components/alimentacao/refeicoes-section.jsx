import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Mascot, MascotImage } from "@/components/ui/mascot"
import { Card, SecondaryButton, SectionTitle, Tag } from "@/components/ui"
import { useCalories } from "@/lib/hooks/use-calories"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { addDays, formatDayLabel, toDateKey, weekDates, weekDays } from "@/lib/utils/dates"
import { DosesStock } from "./doses-stock"
import { PlanSheet, PlannedItem } from "./plan-extras"
import { smallAction, useMealCategories } from "./shared"

// Plano de refeições da semana, dia a dia.
export function RefeicoesSection({ onOpenRecipes }) {
  const { addEntry } = useCalories()
  const [stock, setStock] = useFirebaseStorage("meal-stock", [])
  const [plan, setPlan] = useFirebaseStorage("meal-plan", [])
  const { categories, save: saveCategory, remove: removeCategory } = useMealCategories()
  const [planning, setPlanning] = useState(false)
  const [adding, setAdding] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedKey, setSelectedKey] = useState(() => toDateKey())
  const days = useMemo(() => weekDates(addDays(new Date(), weekOffset * 7)), [weekOffset])
  const todayKey = toDateKey()
  const weekLabel = weekOffset === 0 ? "Esta semana" : `${formatDayLabel(toDateKey(days[0]))} – ${formatDayLabel(toDateKey(days[6]))}`

  // Sugestão: a refeição pronta mais antiga que ainda tem doses por comer.
  const stockAge = (item) => item.createdAt ?? (Number(String(item.id).replace("stock-", "")) || 0)
  const suggested = stock.filter((item) => item.servings > 0).sort((a, b) => stockAge(a) - stockAge(b))[0]
  const dayPlan = plan.filter((item) => item.dateKey === selectedKey)
  const upcomingPlan = plan
    .filter((item) => item.dateKey > selectedKey && item.status !== "preparada")
    .map((item) => ({ id: item.id, meal: item.name, time: item.category || "Refeição", servings: 1, dateKey: item.dateKey }))
  const upcomingAll = upcomingPlan.sort((a, b) => a.dateKey.localeCompare(b.dateKey)).slice(0, 4)

  const addPlanned = (values) => {
    if (values.category) saveCategory(values.category)
    setPlan((items) => [...items, { id: `plan-${Date.now()}`, dateKey: selectedKey, status: "planeada", ...values }])
    setPlanning(false)
  }
  const removePlanned = (id) => setPlan((items) => items.filter((item) => item.id !== id))
  // Marcar como comida tira 1 dose do stock (e regista as calorias, se houver); desmarcar devolve-a.
  const togglePlanned = (item) => {
    const eating = item.status !== "preparada"
    setPlan((items) => items.map((entry) => (entry.id === item.id ? { ...entry, status: eating ? "preparada" : "planeada" } : entry)))
    if (!item.stockId) return
    const stockItem = stock.find((entry) => entry.id === item.stockId)
    if (!stockItem) return
    if (eating && stockItem.servings < 1) return
    setStock((items) => items.map((entry) => (entry.id === item.stockId ? { ...entry, servings: Math.max(0, entry.servings + (eating ? -1 : 1)) } : entry)))
    if (eating && stockItem.kcal > 0) addEntry({ name: stockItem.name, calories: stockItem.kcal, protein: 0, carbs: 0, fat: 0, type: item.category || "Refeição", portion: "1 dose" })
  }

  return (
    <div className="space-y-3 px-5 pb-8 pt-3.5">
      {suggested && (
        <div className="relative min-h-[150px] overflow-hidden rounded-3xl bg-strong p-4 text-on-strong">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-on-strong-soft">Sugestão da Azeitona</p>
          <p className="mt-1.5 w-[200px] font-display text-2xl font-bold leading-[1.1]">{suggested.name}</p>
          <p className="mt-1.5 w-[190px] text-xs leading-relaxed text-on-strong-soft">
            {suggested.category ? `${suggested.category} · ` : ""}{suggested.servings} {suggested.servings === 1 ? "dose" : "doses"}<br />
            Pronta há mais tempo
          </p>
          <button type="button" onClick={() => addPlanned({ name: suggested.name, category: suggested.category ?? "", stockId: suggested.id })} className="mt-3 h-[38px] rounded-full bg-on-strong px-3.5 text-[13px] font-extrabold text-strong">
            Planear {selectedKey === todayKey ? "para hoje" : "neste dia"}
          </button>
          <MascotImage pose="refeicoes" alt="Azeitona" className="absolute -bottom-1 -right-1.5 h-[138px] w-[124px]" />
        </div>
      )}

      <DosesStock stock={stock} setStock={setStock} adding={adding} setAdding={setAdding} actionClass={smallAction} />
      <SectionTitle>{selectedKey === todayKey ? "Planeado para hoje" : `Planeado · ${formatDayLabel(selectedKey)}`}</SectionTitle>

      {dayPlan.length > 0 && (
        <ul className="space-y-2.5">
          {dayPlan.map((item) => <PlannedItem key={item.id} item={item} stockItem={stock.find((entry) => entry.id === item.stockId)} onToggle={() => togglePlanned(item)} onRemove={() => removePlanned(item.id)} />)}
        </ul>
      )}

      {dayPlan.length === 0 && (
        <Mascot pose="refeicoes" message="Não há nada planeado para este dia." detail="Planeia uma refeição pronta ou uma nova.">
          <SecondaryButton onClick={onOpenRecipes}>Ver receitas</SecondaryButton>
        </Mascot>
      )}

      {upcomingAll.length > 0 && (
        <>
          <SectionTitle>Próximos dias</SectionTitle>
          <Card className="px-3.5">
            <ul>
              {upcomingAll.map((meal, index) => (
                <li key={meal.id} className={index < upcomingAll.length - 1 ? "border-b border-sand" : ""}>
                  <button type="button" onClick={() => setSelectedKey(meal.dateKey)} className="flex min-h-[56px] w-full items-center gap-3 text-left">
                    <Tag tone={index % 2 ? "neutral" : "warm"}>{formatDayLabel(meal.dateKey)}</Tag>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-olive-deep">{meal.meal}</span>
                      <span className="block text-xs text-olive-dark/75">{meal.time} · {meal.servings} {meal.servings === 1 ? "dose" : "doses"}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-olive-dark/50" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <section className="space-y-2" aria-label="Semana">
        <SectionTitle right={<button type="button" onClick={() => setPlanning(true)} className={smallAction}><Plus className="size-3.5" strokeWidth={3} />Planear</button>}>Calendário</SectionTitle>
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => setWeekOffset((value) => value - 1)} aria-label="Semana anterior" className="grid size-10 place-items-center rounded-full border border-sand bg-cream-card text-olive-deep"><ChevronLeft className="size-5" /></button>
          <div className="text-center">
            <p className="text-sm font-bold text-olive-deep">{weekLabel}</p>
            {weekOffset !== 0 && <button type="button" onClick={() => { setWeekOffset(0); setSelectedKey(todayKey) }} className="text-xs font-bold text-active">Voltar a hoje</button>}
          </div>
          <button type="button" onClick={() => setWeekOffset((value) => value + 1)} aria-label="Semana seguinte" className="grid size-10 place-items-center rounded-full border border-sand bg-cream-card text-olive-deep"><ChevronRight className="size-5" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
        {days.map((date, index) => {
          const key = toDateKey(date)
          const selected = key === selectedKey
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedKey(key)}
              aria-pressed={selected}
              aria-label={`${weekDays[index].label}${key === todayKey ? " (hoje)" : ""}`}
              className={`rounded-[14px] py-2 text-[11px] ${selected ? "bg-olive font-bold text-cream-soft" : `bg-cream-card text-olive-dark/75 ${key === todayKey ? "ring-2 ring-inset ring-olive" : ""}`}`}
            >
              <span className="block">{weekDays[index].short}</span>
              <span className={`block text-base font-bold ${selected ? "" : "text-olive-deep"}`}>{date.getDate()}</span>
            </button>
          )
        })}
        </div>
      </section>

      {planning && <PlanSheet dayLabel={selectedKey === todayKey ? "hoje" : formatDayLabel(selectedKey)} stock={stock} categories={categories} onRemoveCategory={removeCategory} onAdd={addPlanned} onClose={() => setPlanning(false)} />}
    </div>
  )
}
