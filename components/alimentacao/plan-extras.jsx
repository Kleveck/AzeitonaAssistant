import { useState } from "react"
import { Check, Utensils, X } from "lucide-react"
import { Chip, Field, PrimaryButton, SecondaryButton, Sheet, fieldClass } from "@/components/ui"
import { CategoryField } from "./shared"

// Folha para planear uma refeição num dia: das doses em stock ou uma nova ainda não planeada.
export function PlanSheet({ dayLabel, stock, categories, onRemoveCategory, onAdd, onClose }) {
  const [mode, setMode] = useState(stock.length > 0 ? "stock" : "new")
  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [error, setError] = useState("")

  const submitNew = (event) => {
    event.preventDefault()
    if (!name.trim()) return setError("Indica o nome da refeição.")
    onAdd({ name: name.trim(), category: category.trim() })
  }

  return (
    <Sheet title={`Planear · ${dayLabel}`} onClose={onClose}>
      <div className="space-y-3.5">
        <div className="flex gap-2" role="group" aria-label="Origem da refeição">
          <Chip selected={mode === "stock"} onClick={() => setMode("stock")}>Refeições prontas</Chip>
          <Chip selected={mode === "new"} onClick={() => setMode("new")}>Nova refeição</Chip>
        </div>

        {mode === "stock" ? (
          stock.length === 0 ? (
            <p className="rounded-2xl bg-cream p-3 text-sm text-olive-dark/75">Não tens refeições prontas. Usa "Nova refeição".</p>
          ) : (
            <ul className="space-y-2">
              {stock.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => onAdd({ name: item.name, category: item.category ?? "", stockId: item.id })} className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-sand bg-cream-card px-3 text-left">
                    <Utensils className="size-5 shrink-0 text-olive-deep" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-olive-deep">{item.name}</span>
                      <span className="block text-xs text-olive-dark/75">{item.category ? `${item.category} · ` : ""}{item.servings} {item.servings === 1 ? "dose" : "doses"} prontas</span>
                    </span>
                    <span className="shrink-0 text-[13px] font-bold text-active">Planear</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : (
          <form onSubmit={submitNew} className="flex flex-col gap-3.5">
            <Field label="Nome" htmlFor="plan-name"><input id="plan-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Massa com atum" autoFocus className={fieldClass} /></Field>
            <CategoryField id="plan-category" value={category} onChange={setCategory} categories={categories} onRemove={onRemoveCategory} />
            {error && <p className="text-xs font-bold text-danger-text">{error}</p>}
            <div className="flex gap-2.5">
              <SecondaryButton onClick={onClose} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
              <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Planear</button>
            </div>
          </form>
        )}
      </div>
    </Sheet>
  )
}

// Refeição planeada sem receita (do stock ou nova) dentro do plano do dia.
export function PlannedItem({ item, stockItem, onToggle, onRemove }) {
  const done = item.status === "preparada"
  return (
    <li className="rounded-[22px] border border-sand bg-cream-card p-3.5">
      <div className="flex items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-warm-block text-olive-deep"><Utensils className="size-5" /></div>
        <div className="min-w-0 flex-1">
          {item.category && <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-olive-dark/75">{item.category}</p>}
          <p className="truncate text-[15px] font-bold text-olive-deep">{item.name}</p>
          <p className="truncate text-xs text-olive-dark/75">
            {item.stockId ? (stockItem ? `${stockItem.servings} ${stockItem.servings === 1 ? "dose" : "doses"} em stock` : "Já não está em stock") : "Sem stock"}
          </p>
        </div>
        <button type="button" onClick={onRemove} aria-label={`Tirar ${item.name} do plano`} className="grid size-9 shrink-0 place-items-center rounded-full text-danger-text hover:bg-danger-bg"><X className="size-4" /></button>
      </div>
      <div className="mt-3">
        <button type="button" onClick={onToggle} aria-pressed={done} className={`flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl text-[13px] font-bold ${done ? "bg-green-block text-green-text" : "border border-sand text-olive-deep"}`}>
          {done && <Check className="size-4" strokeWidth={3} />}{done ? "Comida" : item.stockId ? "Comi 1 dose" : "Marcar como comida"}
        </button>
      </div>
    </li>
  )
}
