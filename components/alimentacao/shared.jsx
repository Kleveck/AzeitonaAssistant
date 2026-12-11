import { useFirebaseStorage } from "@/lib/hooks/use-firebase-storage"

export const mealTypes = ["Pequeno-almoço", "Almoço", "Lanche", "Jantar", "Ceia"]

export function defaultMealType(date = new Date()) {
  const hour = date.getHours()
  if (hour < 11) return "Pequeno-almoço"
  if (hour < 15) return "Almoço"
  if (hour < 18) return "Lanche"
  if (hour < 22) return "Jantar"
  return "Ceia"
}

export function NutritionBadges({ nutrition, className = "" }) {
  const values = [
    { label: "P", title: "Proteína", value: nutrition.protein },
    { label: "H", title: "Hidratos de carbono", value: nutrition.carbs },
    { label: "G", title: "Gordura", value: nutrition.fat },
  ]
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 text-[11px] text-olive-dark/65 ${className}`}>
      <strong className="font-semibold text-olive-deep">{Math.round(nutrition.kcal)} kcal</strong>
      {values.map((item) => (
        <span key={item.label} title={item.title} className="rounded-full bg-beige/70 px-1.5 py-px">{item.label} {Math.round(item.value)} g</span>
      ))}
    </span>
  )
}

// Ingredientes e produtos que já usaste (receitas e compras), guardados para reutilizar.
export function useIngredientLibrary() {
  const [library, setLibrary] = useFirebaseStorage("ingredient-library", [])
  const save = (names) => {
    const clean = names.map((name) => String(name ?? "").trim()).filter(Boolean)
    if (clean.length === 0) return
    setLibrary((list) => {
      const known = new Set(list.map((item) => item.toLowerCase()))
      const added = clean.filter((name, index) => {
        const key = name.toLowerCase()
        if (known.has(key) || clean.findIndex((other) => other.toLowerCase() === key) !== index) return false
        return true
      })
      return added.length > 0 ? [...list, ...added] : list
    })
  }
  return { library, save }
}

// Lista de sugestões (datalist) com os nomes dados.
export function NameSuggestions({ id, names }) {
  return <datalist id={id}>{names.map((name) => <option key={name} value={name} />)}</datalist>
}

export const MAX_CATEGORIES = 8

// Categorias escritas à mão, guardadas para reutilizar (máximo MAX_CATEGORIES; depois deixa de guardar novas).
export function useMealCategories() {
  const [categories, setCategories] = useFirebaseStorage("meal-categories", [])
  const save = (name) => {
    const clean = String(name ?? "").trim()
    if (!clean) return
    setCategories((list) => (list.length >= MAX_CATEGORIES || list.some((item) => item.toLowerCase() === clean.toLowerCase()) ? list : [...list, clean]))
  }
  const remove = (name) => setCategories((list) => list.filter((item) => item !== name))
  return { categories, save, remove }
}

// Campo de texto livre + as categorias já guardadas como atalhos.
export function CategoryField({ id, value, onChange, categories, onRemove, label = "Categoria" }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-bold text-olive-dark/75">{label}</label>
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ex.: Almoço" maxLength={30} className="h-[46px] w-full min-w-0 rounded-[14px] border border-sand bg-cream px-3 text-sm text-olive-deep outline-none placeholder:text-olive-dark/60 focus:border-olive" />
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categorias guardadas">
          {categories.map((name) => (
            <span key={name} className={`inline-flex items-center rounded-full border text-[13px] ${value === name ? "border-olive bg-olive font-bold text-cream-soft" : "border-sand bg-cream-card text-olive-deep"}`}>
              <button type="button" onClick={() => onChange(name)} className="h-8 pl-3 pr-2">{name}</button>
              <button type="button" onClick={() => onRemove(name)} aria-label={`Esquecer categoria ${name}`} className="h-8 pr-2.5 opacity-60">×</button>
            </span>
          ))}
        </div>
      )}
      {categories.length >= MAX_CATEGORIES && <p className="text-[11px] text-olive-dark/65">Lista cheia ({MAX_CATEGORIES}): novas categorias não ficam guardadas. Remove uma com ×.</p>}
    </div>
  )
}

// Botão de ação pequeno, em forma de pílula, usado nos títulos das secções.
export const smallAction = "flex h-7 shrink-0 items-center gap-1 rounded-full bg-olive px-3 text-xs font-extrabold text-cream-soft"
