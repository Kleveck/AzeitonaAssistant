import { useState } from "react"
import { Camera, Trash2 } from "lucide-react"
import { CalorieRing } from "@/components/ui/calorie-ring"
import { MascotImage } from "@/components/ui/mascot"
import { Card, Field, SecondaryButton, SectionTitle, Sheet, Tag, fieldClass } from "@/components/ui"
import { initialNutritionHistory } from "@/lib/data/azeitona-data"
import { useCalories } from "@/lib/hooks/use-calories"
import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"
import { foods, macroGoals, nutritionForGrams, roundNutrition } from "@/lib/nutrition"
import { AnaliseFoto } from "./analise-foto"
import { CategoryField, NutritionBadges, useMealCategories } from "./shared"

function MacroBar({ label, value, goal, barClass }) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="font-semibold text-olive-deep">{label}</span>
        <span className="text-olive-dark/75"><strong className="text-olive-deep">{Math.round(value)} g</strong> / {goal} g</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-beige">
        <div className={`h-full rounded-full transition-all duration-700 ${barClass}`} style={{ width: `${Math.min((value / goal) * 100, 100)}%` }} />
      </div>
    </div>
  )
}

function NutritionTrends() {
  const [nutritionHistory] = useFirebaseStorage("nutrition-history", initialNutritionHistory)
  if (nutritionHistory.length === 0) return null

  const weights = nutritionHistory.map((entry) => entry.weight)
  const maxWeight = Math.max(...weights)
  const minWeight = Math.min(...weights)
  const consistentDays = nutritionHistory.filter((entry) => Math.abs(entry.calories - entry.goal) <= entry.goal * 0.1).length
  const averageProtein = Math.round(nutritionHistory.reduce((total, entry) => total + entry.protein, 0) / nutritionHistory.length)

  return (
    <section className="space-y-2">
      <SectionTitle right={<Tag>{consistentDays}/{nutritionHistory.length} dias no objetivo</Tag>}>Tendências</SectionTitle>
      <Card className="space-y-5 p-4">
        <div>
          <div className="mb-2 flex justify-between text-xs"><span className="font-bold text-olive-dark/75">Peso</span><span className="text-olive-dark/75">{nutritionHistory.at(-1)?.weight} kg</span></div>
          <div className="flex h-24 items-end gap-1.5">
            {nutritionHistory.map((entry) => (
              <div key={entry.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div className="w-full rounded-t-lg bg-highlight/80" style={{ height: `${Math.max(18, ((entry.weight - minWeight + 0.2) / (maxWeight - minWeight + 0.2)) * 82)}%` }} title={`${entry.weight} kg`} />
                <span className="text-[10px] text-olive-dark/75">{entry.date}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 flex justify-between text-xs"><span className="font-bold text-olive-dark/75">Proteína diária</span><span className="text-olive-dark/75">Média {averageProtein} g</span></div>
          <div className="flex h-16 items-end gap-1.5">
            {nutritionHistory.map((entry) => <div key={`${entry.date}-protein`} className="flex h-full flex-1 items-end"><div className="w-full rounded-t-lg bg-olive" style={{ height: `${Math.min((entry.protein / 120) * 100, 100)}%` }} title={`${entry.protein} g`} /></div>)}
          </div>
        </div>
      </Card>
    </section>
  )
}

function RegisterForm({ onAdd, onDone }) {
  const [mealName, setMealName] = useState("")
  const [mealCalories, setMealCalories] = useState("")
  const [foodId, setFoodId] = useState("")
  const [foodAmount, setFoodAmount] = useState("")
  const [mealType, setMealType] = useState("")
  const { categories, save: saveCategory, remove: removeCategory } = useMealCategories()
  const [portion, setPortion] = useState("")
  const [error, setError] = useState("")

  const selectedFood = foods.find((food) => food.id === foodId)
  const estimate = selectedFood && Number(foodAmount) > 0 ? roundNutrition(nutritionForGrams(selectedFood, Number(foodAmount))) : null

  const submit = (event) => {
    event.preventDefault()
    const amount = Number(mealCalories || estimate?.kcal)
    if (!mealName.trim() && !selectedFood) return setError("Indica o nome da refeição ou escolhe um alimento.")
    if (!Number.isFinite(amount) || amount <= 0) return setError("Indica as calorias ou escolhe um alimento e a dose em gramas.")
    // Os macros da estimativa só se aplicam quando as calorias não foram alteradas à mão.
    const useEstimate = estimate && (!mealCalories || Number(mealCalories) === estimate.kcal)
    saveCategory(mealType)
    onAdd({
      name: mealName.trim() || selectedFood.name,
      calories: Math.round(amount),
      protein: useEstimate ? estimate.protein : 0,
      carbs: useEstimate ? estimate.carbs : 0,
      fat: useEstimate ? estimate.fat : 0,
      type: mealType.trim() || "Refeição",
      portion: portion.trim() || (estimate ? `${foodAmount} g` : "1 porção"),
    })
    onDone()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <Field label="Nome da refeição" htmlFor="meal-name"><input id="meal-name" value={mealName} onChange={(event) => setMealName(event.target.value)} placeholder="Ex.: Jantar" autoFocus className={fieldClass} /></Field>
      <CategoryField id="meal-category" value={mealType} onChange={setMealType} categories={categories} onRemove={removeCategory} />
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-2">
        <Field label="Estimar a partir de um alimento" htmlFor="food-preset">
          <select id="food-preset" value={foodId} onChange={(event) => setFoodId(event.target.value)} className={`${fieldClass} px-2.5`}>
            <option value="">Opcional</option>
            {[...foods].sort((a, b) => a.name.localeCompare(b.name, "pt-PT")).map((food) => <option key={food.id} value={food.id}>{food.name}</option>)}
          </select>
        </Field>
        <Field label="Dose (g)" htmlFor="food-amount"><input id="food-amount" type="number" min="1" step="1" value={foodAmount} onChange={(event) => setFoodAmount(event.target.value)} placeholder="150" className={fieldClass} /></Field>
      </div>
      {estimate && <NutritionBadges nutrition={estimate} />}
      <div className="grid grid-cols-2 gap-2">
        <Field label="Calorias" htmlFor="meal-calories"><input id="meal-calories" type="number" min="1" step="1" value={mealCalories || estimate?.kcal || ""} onChange={(event) => setMealCalories(event.target.value)} placeholder="Ex.: 550" className={fieldClass} /></Field>
        <Field label="Dose" htmlFor="meal-portion"><input id="meal-portion" value={portion} onChange={(event) => setPortion(event.target.value)} placeholder="Ex.: 1 prato" className={fieldClass} /></Field>
      </div>
      {error && <p className="text-xs font-bold text-danger-text">{error}</p>}
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onDone} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Registar</button>
      </div>
    </form>
  )
}

export function CaloriasSection() {
  const { calories, todayEntries, todayTotals, addEntry, removeEntry } = useCalories()
  const [registering, setRegistering] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  const goals = macroGoals(calories.goal)
  const consumed = Math.round(todayTotals.kcal)
  const remaining = calories.goal - consumed
  const entries = [...todayEntries].sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))

  return (
    <div className="space-y-3 px-5 pb-8 pt-3.5">
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <CalorieRing consumed={consumed} goal={calories.goal} />
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <MacroBar label="Proteína" value={todayTotals.protein} goal={goals.protein} barClass="bg-olive" />
            <MacroBar label="Hidratos" value={todayTotals.carbs} goal={goals.carbs} barClass="bg-highlight" />
            <MacroBar label="Gordura" value={todayTotals.fat} goal={goals.fat} barClass="bg-olive-soft" />
          </div>
        </div>
        <p className="mt-3 text-xs text-olive-dark/75">
          {remaining >= 0 ? `Faltam ${remaining.toLocaleString("pt-PT")} kcal para o objetivo.` : `Passaste o objetivo em ${Math.abs(remaining).toLocaleString("pt-PT")} kcal.`} Macros: 20 % proteína, 50 % hidratos, 30 % gordura.
        </p>
      </Card>

      <div className="relative min-h-[112px] overflow-hidden rounded-[22px] bg-strong p-4 text-on-strong">
        <div className="w-[200px]">
          <p className="text-[15px] font-bold leading-snug">Fotografa o prato, eu faço as contas.</p>
          <button type="button" onClick={() => setAnalyzing(true)} className="mt-3 flex h-10 items-center gap-2 rounded-full bg-on-strong px-3.5 text-[13px] font-extrabold text-strong">
            <Camera className="size-[18px]" />Analisar foto
          </button>
        </div>
        <MascotImage pose="calorias" alt="Azeitona com uma maçã" className="absolute -bottom-1 right-1.5 h-[126px] w-[104px]" />
      </div>

      <SectionTitle right={<button type="button" onClick={() => setRegistering(true)} className="min-h-9 text-[13px] font-bold text-active">+ Registar</button>}>Registos de hoje</SectionTitle>
      {entries.length === 0 ? (
        <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Ainda não registaste refeições hoje.</p>
      ) : (
        <Card className="px-3.5">
          <ul>
            {entries.map((entry, index) => (
              <li key={entry.id} className={`flex min-h-[56px] items-center gap-3 ${index < entries.length - 1 ? "border-b border-sand" : ""}`}>
                {entry.time && <Tag tone="warm" className="w-[3.2rem] justify-center">{entry.time}</Tag>}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate text-sm font-semibold text-olive-deep">
                    {entry.source === "photo" && <Camera className="size-3.5 shrink-0 text-active" aria-label="Estimado por fotografia" />}
                    {entry.type && entry.type !== entry.name ? entry.type : entry.name}
                  </p>
                  <p className="truncate text-xs text-olive-dark/75">{entry.type && entry.type !== entry.name ? entry.name : entry.portion ?? "1 porção"}</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-olive-deep">{entry.calories}</span>
                <button type="button" onClick={() => removeEntry(entry.id)} aria-label={`Remover ${entry.name}`} className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full text-olive-dark/60 hover:bg-danger-bg hover:text-danger-text"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <NutritionTrends />

      {registering && <Sheet title="Registar refeição" onClose={() => setRegistering(false)}><RegisterForm onAdd={addEntry} onDone={() => setRegistering(false)} /></Sheet>}
      {analyzing && <AnaliseFoto onAddEntry={addEntry} onClose={() => setAnalyzing(false)} />}
    </div>
  )
}
