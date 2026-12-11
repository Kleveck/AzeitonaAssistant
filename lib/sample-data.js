// Dados de exemplo que versões antigas da app guardavam em Alimentação.
// São removidos das contas que ainda os têm; o que o utilizador criou nunca é tocado.
// Os exemplos tinham ids curtos e sequenciais; o que o utilizador cria usa ids com a hora (meal-1760…, new-…, generated-…).
// Comparar só o id apanha também as versões antigas dos exemplos, mesmo com nomes diferentes.
const SAMPLE_MEALS = /^meal-\d{1,3}$/
const SAMPLE_CALORIES = /^cal-\d{1,3}$/
const SAMPLE_SHOPPING = /^[fdh]\d{1,2}$/
const SAMPLE_WEIGHTS = [72.4, 72.2, 72.1, 71.9, 71.8, 71.7, 71.6]

const isSample = (pattern, item) => pattern.test(String(item.id))

export function removeSampleMeals(meals) {
  return meals.some((meal) => isSample(SAMPLE_MEALS, meal)) ? meals.filter((meal) => !isSample(SAMPLE_MEALS, meal)) : meals
}

export function removeSampleCalories(calories) {
  if (!calories.entries.some((entry) => isSample(SAMPLE_CALORIES, entry))) return calories
  return { ...calories, entries: calories.entries.filter((entry) => !isSample(SAMPLE_CALORIES, entry)) }
}

// Tira os produtos de exemplo e os cestos que ficam vazios por causa disso.
export function removeSampleShopping(baskets) {
  const hasSample = (basket) => basket.items.some((item) => isSample(SAMPLE_SHOPPING, item))
  if (!baskets.some(hasSample)) return baskets
  return baskets
    .map((basket) => (hasSample(basket) ? { ...basket, items: basket.items.filter((item) => !isSample(SAMPLE_SHOPPING, item)) } : basket))
    .filter((basket) => basket.items.length > 0)
}

// O histórico de peso e proteína de exemplo era sempre este (Seg a Dom).
export function removeSampleHistory(history) {
  const weights = history.map((entry) => entry.weight)
  return weights.length === SAMPLE_WEIGHTS.length && weights.every((weight, index) => weight === SAMPLE_WEIGHTS[index]) ? [] : history
}
