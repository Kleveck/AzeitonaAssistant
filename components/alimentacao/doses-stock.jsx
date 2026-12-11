import { useState } from "react"
import { Minus, Plus, Trash2, Utensils } from "lucide-react"
import { Card, Field, PrimaryButton, SecondaryButton, SectionTitle, Sheet, fieldClass } from "@/components/ui"
import { useCalories } from "@/lib/hooks/use-calories"
import { CategoryField, useMealCategories } from "./shared"

function StockForm({ onSubmit, onCancel, categories, onRemoveCategory }) {
  const [values, setValues] = useState({ name: "", servings: "1", kcal: "", category: "" })
  const [error, setError] = useState("")
  const update = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    if (!values.name.trim()) return setError("Indica o nome da refeição.")
    onSubmit({ name: values.name.trim(), category: values.category.trim(), servings: Math.max(1, Math.round(Number(values.servings) || 1)), kcal: Math.max(0, Math.round(Number(values.kcal) || 0)) })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <Field label="Nome" htmlFor="stock-name"><input id="stock-name" value={values.name} onChange={update("name")} placeholder="Ex.: Lasanha" className={fieldClass} /></Field>
      <CategoryField id="stock-category" value={values.category} onChange={(category) => setValues((current) => ({ ...current, category }))} categories={categories} onRemove={onRemoveCategory} />
      <div className="grid grid-cols-2 gap-2">
        <Field label="Doses" htmlFor="stock-servings"><input id="stock-servings" type="number" min="1" step="1" value={values.servings} onChange={update("servings")} className={fieldClass} /></Field>
        <Field label="kcal por dose (opcional)" htmlFor="stock-kcal"><input id="stock-kcal" type="number" min="0" step="1" value={values.kcal} onChange={update("kcal")} className={fieldClass} /></Field>
      </div>
      {error && <p className="text-xs font-bold text-danger-text">{error}</p>}
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Guardar</button>
      </div>
    </form>
  )
}

// Refeições feitas sem receita: só se controla quantas doses restam.
export function DosesStock({ stock, setStock, adding, setAdding, actionClass }) {
  const { addEntry } = useCalories()
  const { categories, save, remove: removeCategory } = useMealCategories()

  const add = (values) => {
    save(values.category)
    setStock((items) => [...items, { id: `stock-${Date.now()}`, createdAt: Date.now(), ...values }])
    setAdding(false)
  }
  const change = (id, delta) => setStock((items) => items.map((item) => (item.id === id ? { ...item, servings: Math.max(0, item.servings + delta) } : item)))
  const remove = (item) => {
    if (window.confirm(`Apagar "${item.name}"?`)) setStock((items) => items.filter((entry) => entry.id !== item.id))
  }
  const eat = (item) => {
    if (item.servings < 1) return
    change(item.id, -1)
    if (item.kcal > 0) addEntry({ name: item.name, calories: item.kcal, protein: 0, carbs: 0, fat: 0, type: item.category || "Refeição", portion: "1 dose" })
  }

  return (
    <section className="space-y-2.5">
      <SectionTitle right={<button type="button" onClick={() => setAdding(true)} className={actionClass}><Plus className="size-3.5" strokeWidth={3} />Refeição</button>}>Refeições Prontas</SectionTitle>
      {stock.length === 0 ? (
        <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Sem refeições prontas. Adiciona uma comida sem receita para controlares as doses.</p>
      ) : (
        <Card className="px-3.5">
          <ul>
            {stock.map((item, index) => (
              <li key={item.id} className={`flex items-center gap-2.5 py-2.5 ${index < stock.length - 1 ? "border-b border-sand" : ""}`}>
                <span className={`grid size-11 shrink-0 place-items-center rounded-[14px] text-olive-deep ${index % 2 ? "bg-warm-block" : "bg-green-block"}`}><Utensils className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-olive-deep">{item.name}</span>
                  <span className="block text-xs text-olive-dark/75">{item.category ? `${item.category} · ` : ""}{item.servings} {item.servings === 1 ? "dose" : "doses"}{item.kcal > 0 ? ` · ${item.kcal} kcal/dose` : ""}</span>
                </span>
                <button type="button" onClick={() => change(item.id, -1)} disabled={item.servings < 1} aria-label={`Menos uma dose de ${item.name}`} className="grid size-9 place-items-center rounded-full border border-sand text-olive-deep disabled:opacity-40"><Minus className="size-4" /></button>
                <button type="button" onClick={() => change(item.id, 1)} aria-label={`Mais uma dose de ${item.name}`} className="grid size-9 place-items-center rounded-full border border-sand text-olive-deep"><Plus className="size-4" /></button>
                <PrimaryButton onClick={() => eat(item)} disabled={item.servings < 1} className="!px-3">Comi 1</PrimaryButton>
                <button type="button" onClick={() => remove(item)} aria-label={`Apagar ${item.name}`} className="grid size-9 place-items-center rounded-full text-danger-text hover:bg-danger-bg"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {adding && <Sheet title="Nova refeição" onClose={() => setAdding(false)}><StockForm onSubmit={add} onCancel={() => setAdding(false)} categories={categories} onRemoveCategory={removeCategory} /></Sheet>}
    </section>
  )
}
