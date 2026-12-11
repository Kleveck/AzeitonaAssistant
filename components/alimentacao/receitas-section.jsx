import { useMemo, useState } from "react"
import { Pencil, Plus, Search, Trash2, Utensils, X } from "lucide-react"
import { Card, Field, PrimaryButton, SecondaryButton, SectionTitle, Sheet, fieldClass } from "@/components/ui"
import { initialMealPlan, initialShopping } from "@/lib/data/azeitona-data"
import { useSharedStorage } from "@/lib/hooks/use-shared-storage"
import { ingredientUnits } from "@/lib/nutrition"
import { addToBasket, ingredientsToBuy } from "@/lib/shopping"
import { knownProducts } from "@/lib/shopping"
import { CategoryField, NameSuggestions, smallAction, useIngredientLibrary, useMealCategories } from "./shared"

function RecipeForm({ meal, onSubmit, onCancel, categories, onRemoveCategory, suggestions }) {
  const [values, setValues] = useState(() => ({
    meal: meal?.meal ?? "",
    time: meal?.time ?? "",
    servings: String(meal?.servings ?? 1),
    ingredients: (meal?.ingredients ?? []).map((ingredient) => ({ ...ingredient, quantity: String(ingredient.quantity) })),
  }))
  const [error, setError] = useState("")

  const update = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }))
  const updateIngredient = (index, field, value) => setValues((current) => ({ ...current, ingredients: current.ingredients.map((ingredient, position) => (position === index ? { ...ingredient, [field]: value } : ingredient)) }))
  const addIngredient = () => setValues((current) => ({ ...current, ingredients: [...current.ingredients, { name: "", quantity: "100", unit: "g" }] }))
  const removeIngredient = (index) => setValues((current) => ({ ...current, ingredients: current.ingredients.filter((_, position) => position !== index) }))

  const submit = (event) => {
    event.preventDefault()
    if (!values.meal.trim()) return setError("Indica o nome da receita.")
    const ingredients = values.ingredients
      .filter((ingredient) => ingredient.name.trim())
      .map((ingredient) => ({ name: ingredient.name.trim(), quantity: Math.max(0, Number(ingredient.quantity) || 0), unit: ingredient.unit }))
    onSubmit({ meal: values.meal.trim(), time: values.time.trim(), servings: Math.max(1, Math.round(Number(values.servings) || 1)), ingredients })
  }

  const small = `${fieldClass} px-2.5`

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <Field label="Nome" htmlFor="recipe-name"><input id="recipe-name" value={values.meal} onChange={update("meal")} placeholder="Ex.: Frango com arroz" className={fieldClass} /></Field>
      <CategoryField id="recipe-time" value={values.time} onChange={(time) => setValues((current) => ({ ...current, time }))} categories={categories} onRemove={onRemoveCategory} />
      <Field label="Doses" htmlFor="recipe-servings"><input id="recipe-servings" type="number" min="1" step="1" value={values.servings} onChange={update("servings")} className={small} /></Field>

      <div className="rounded-2xl bg-cream p-3">
        <p className="text-xs font-bold text-olive-dark/75">Ingredientes (receita completa)</p>
        <NameSuggestions id="recipe-foods" names={suggestions} />
        <ul className="mt-2 space-y-2">
          {values.ingredients.map((ingredient, index) => {
            return (
              <li key={index} className="space-y-1">
                <div className="grid grid-cols-[minmax(0,1fr)_3.75rem_5rem_2.25rem] gap-1.5">
                  <input value={ingredient.name} onChange={(event) => updateIngredient(index, "name", event.target.value)} list="recipe-foods" placeholder="Ingrediente" aria-label="Nome do ingrediente" className={`${small} h-10 bg-cream-card`} />
                  <input type="number" min="0" step="any" value={ingredient.quantity} onChange={(event) => updateIngredient(index, "quantity", event.target.value)} aria-label="Quantidade" className={`${small} h-10 bg-cream-card`} />
                  <select value={ingredient.unit} onChange={(event) => updateIngredient(index, "unit", event.target.value)} aria-label="Unidade" className={`${small} h-10 bg-cream-card`}>
                    {(ingredientUnits.includes(ingredient.unit) ? ingredientUnits : [...ingredientUnits, ingredient.unit]).map((unit) => <option key={unit}>{unit}</option>)}
                  </select>
                  <button type="button" onClick={() => removeIngredient(index)} aria-label={`Remover ${ingredient.name || "ingrediente"}`} className="grid place-items-center rounded-full text-danger-text hover:bg-danger-bg"><X className="size-4" /></button>
                </div>
              </li>
            )
          })}
        </ul>
        <button type="button" onClick={addIngredient} className="mt-2 flex min-h-9 items-center gap-1.5 text-[13px] font-bold text-active"><Plus className="size-4" />Adicionar ingrediente</button>
      </div>

      {error && <p className="text-xs font-bold text-danger-text">{error}</p>}
      <div className="flex gap-2.5">
        <SecondaryButton onClick={onCancel} className="h-[52px] flex-1 rounded-2xl text-[15px] font-bold">Cancelar</SecondaryButton>
        <button type="submit" className="h-[52px] flex-[2] rounded-2xl bg-olive text-[15px] font-extrabold text-cream-soft">Guardar receita</button>
      </div>
    </form>
  )
}

function RecipeDetails({ recipe, onEdit, onDelete }) {
  const ingredients = recipe.ingredients ?? []
  return (
    <div className="space-y-3">
      <p className="text-sm text-olive-dark">{recipe.servings} {recipe.servings === 1 ? "dose" : "doses"}{recipe.time ? ` · ${recipe.time}` : ""}</p>
      <ul className="space-y-1.5 rounded-2xl bg-cream p-3 text-[13px]">
        {ingredients.map((item, index) => (
          <li key={`${item.name}-${index}`} className="truncate text-olive-deep">{item.name} · {item.quantity} {item.unit}</li>
        ))}
        {ingredients.length === 0 && <li className="text-olive-dark/75">Sem ingredientes. Toca em Editar para os adicionar.</li>}
      </ul>
      <div className="flex flex-wrap gap-2">
        <SecondaryButton onClick={onEdit} className="flex items-center gap-1.5"><Pencil className="size-4" />Editar</SecondaryButton>
        <SecondaryButton onClick={onDelete} className="flex items-center gap-1.5 text-danger-text"><Trash2 className="size-4" />Apagar</SecondaryButton>
      </div>
    </div>
  )
}

export function ReceitasSection() {
  const [meals, setMeals] = useSharedStorage("meals", initialMealPlan, "meals")
  const [shopping, setShopping] = useSharedStorage("shopping", initialShopping, "shopping")
  const { categories, save: saveCategory, remove: removeCategory } = useMealCategories()
  const { library, save: saveIngredients } = useIngredientLibrary()
  const [baskets] = useSharedStorage("shopping", initialShopping, "shopping")
  const [history] = useSharedStorage("shopping-history", [], "shopping")
  const suggestions = useMemo(() => {
    const names = [...library, ...knownProducts(baskets, history).map((product) => product.name), ...meals.flatMap((meal) => (meal.ingredients ?? []).map((ingredient) => ingredient.name))]
    const seen = new Set()
    return names.map((name) => String(name).trim()).filter((name) => {
      const key = name.toLowerCase()
      if (!name || seen.has(key)) return false
      seen.add(key)
      return true
    }).sort((a, b) => a.localeCompare(b, "pt"))
  }, [library, baskets, history, meals])
  const [query, setQuery] = useState("")
  const [excluded, setExcluded] = useState([])
  const [sheet, setSheet] = useState(null)
  const [multiplier, setMultiplier] = useState("1")
  const [generatedCount, setGeneratedCount] = useState(null)

  const recipes = meals
  const visible = recipes.filter((recipe) => recipe.meal.toLowerCase().includes(query.trim().toLowerCase()))

  const current = sheet?.id ? recipes.find((recipe) => recipe.id === sheet.id) : null

  const saveRecipe = (values) => {
    saveCategory(values.time)
    saveIngredients(values.ingredients.map((ingredient) => ingredient.name))
    if (sheet.mode === "new") setMeals((items) => [...items, { id: `meal-${Date.now()}`, status: "planeada", ...values }])
    else setMeals((items) => items.map((item) => (item.id === sheet.id ? { ...item, ...values } : item)))
    setSheet(null)
  }

  const deleteRecipe = (recipe) => {
    if (!window.confirm(`Apagar "${recipe.meal}"?`)) return
    setMeals((items) => items.filter((item) => item.id !== recipe.id))
    setSheet(null)
  }

  const chosenCount = meals.length - meals.filter((meal) => excluded.includes(meal.id)).length
  const toggleChosen = (id) => {
    setGeneratedCount(null)
    setExcluded((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))
  }

  const generateShoppingList = () => {
    const chosen = meals.filter((meal) => !excluded.includes(meal.id)).map((meal) => ({ ...meal, status: "planeada" }))
    const newItems = ingredientsToBuy(chosen, shopping, multiplier)
    setShopping((baskets) => addToBasket(baskets, newItems))
    setGeneratedCount(newItems.length)
  }

  return (
    <div className="space-y-3 px-5 pb-8 pt-3.5">
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Procurar receitas</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-olive-dark/60" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Procurar receitas…" className={`${fieldClass} rounded-full bg-cream-card pl-10`} />
        </label>
      </div>

      <SectionTitle right={<button type="button" onClick={() => setSheet({ mode: "new" })} className={smallAction}><Plus className="size-3.5" strokeWidth={3} />Receita</button>}>{`As tuas receitas · ${visible.length}`}</SectionTitle>
      {visible.length === 0 ? (
        <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Nenhuma receita encontrada.</p>
      ) : (
        <Card className="px-3.5">
          <ul>
            {visible.map((recipe, index) => (
              <li key={recipe.id} className={index < visible.length - 1 ? "border-b border-sand" : ""}>
                <button type="button" onClick={() => setSheet({ mode: "view", id: recipe.id })} className="flex min-h-[64px] w-full items-center gap-3 py-2 text-left">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-[14px] text-olive-deep ${index % 2 ? "bg-warm-block" : "bg-green-block"}`}><Utensils className="size-[22px]" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-olive-deep">{recipe.meal}</span>
                    <span className="block truncate text-xs text-olive-dark/75">
                      {recipe.servings} {recipe.servings === 1 ? "dose" : "doses"} · {(recipe.ingredients ?? []).length} {(recipe.ingredients ?? []).length === 1 ? "ingrediente" : "ingredientes"}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section className="space-y-2.5 rounded-[22px] border-[1.5px] border-dashed border-sand p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-olive-deep">Gerar lista de compras</p>
            <p className="text-xs text-olive-dark/75">Escolhe as receitas de que queres os ingredientes.</p>
          </div>
          <label className="flex shrink-0 items-center gap-1 text-xs text-olive-dark/75">
            <input type="number" min="1" step="1" value={multiplier} onChange={(event) => setMultiplier(event.target.value)} aria-label="Multiplicar receitas" className="h-10 w-14 rounded-xl border border-sand bg-cream-card text-center text-sm text-olive-deep" />×
          </label>
        </div>
        {meals.length === 0 ? (
          <p className="text-xs text-olive-dark/75">Ainda não tens receitas.</p>
        ) : (
          <ul className="rounded-2xl bg-cream px-3">
            {meals.map((meal, index) => {
              const checked = !excluded.includes(meal.id)
              return (
                <li key={meal.id} className={index < meals.length - 1 ? "border-b border-sand" : ""}>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                    <input type="checkbox" checked={checked} onChange={() => toggleChosen(meal.id)} className="size-5 shrink-0 accent-olive" />
                    <span className="min-w-0 flex-1 truncate text-sm text-olive-deep">{meal.meal}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
        <PrimaryButton onClick={generateShoppingList} disabled={chosenCount === 0} className="w-full">{chosenCount === 0 ? "Escolhe pelo menos uma receita" : `Gerar ingredientes (${chosenCount} ${chosenCount === 1 ? "receita" : "receitas"})`}</PrimaryButton>
        {generatedCount !== null && <p className="text-center text-xs font-bold text-active">{generatedCount > 0 ? `${generatedCount} ingrediente(s) adicionado(s) às compras.` : "A lista de compras já tem tudo o que precisas."}</p>}
      </section>

      {sheet?.mode === "new" && <Sheet title="Nova receita" onClose={() => setSheet(null)}><RecipeForm onSubmit={saveRecipe} onCancel={() => setSheet(null)} categories={categories} onRemoveCategory={removeCategory} suggestions={suggestions} /></Sheet>}
      {sheet?.mode === "edit" && current && <Sheet title="Editar receita" onClose={() => setSheet(null)}><RecipeForm meal={current} onSubmit={saveRecipe} onCancel={() => setSheet(null)} categories={categories} onRemoveCategory={removeCategory} suggestions={suggestions} /></Sheet>}
      {sheet?.mode === "view" && current && (
        <Sheet title={current.meal} onClose={() => setSheet(null)}>
          <RecipeDetails recipe={current} onEdit={() => setSheet({ mode: "edit", id: current.id })} onDelete={() => deleteRecipe(current)} />
        </Sheet>
      )}
    </div>
  )
}
