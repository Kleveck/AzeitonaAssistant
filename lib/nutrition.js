import { toDateKey } from "@/lib/utils/dates"

// Valores aproximados por 100 g (alimento cru, salvo indicação). `unitGrams` converte
// unidades caseiras em gramas para o cálculo das receitas.
export const foods = [
  { id: "arroz", name: "Arroz (cru)", aliases: ["arroz", "arroz agulha", "arroz carolino"], per100g: { kcal: 360, protein: 7, carbs: 79, fat: 0.6 } },
  { id: "arroz-cozido", name: "Arroz cozido", aliases: ["arroz cozido"], per100g: { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 } },
  { id: "massa", name: "Massa (crua)", aliases: ["massa", "esparguete", "macarrão", "penne"], per100g: { kcal: 360, protein: 12.5, carbs: 72, fat: 1.5 } },
  { id: "massa-cozida", name: "Massa cozida", aliases: ["massa cozida"], per100g: { kcal: 158, protein: 5.8, carbs: 31, fat: 0.9 } },
  { id: "batata", name: "Batata", aliases: ["batata", "batatas"], per100g: { kcal: 77, protein: 2, carbs: 17, fat: 0.1 }, unitGrams: { unidade: 150 } },
  { id: "batata-cozida", name: "Batata cozida", aliases: ["batata cozida"], per100g: { kcal: 87, protein: 1.9, carbs: 20, fat: 0.1 } },
  { id: "batata-doce", name: "Batata-doce", aliases: ["batata-doce", "batata doce"], per100g: { kcal: 86, protein: 1.6, carbs: 20, fat: 0.1 }, unitGrams: { unidade: 200 } },
  { id: "pao", name: "Pão", aliases: ["pão", "pao", "pão alentejano", "papo-seco"], per100g: { kcal: 265, protein: 9, carbs: 49, fat: 3.2 }, unitGrams: { unidade: 50, fatia: 30 } },
  { id: "aveia", name: "Flocos de aveia", aliases: ["aveia", "flocos de aveia"], per100g: { kcal: 389, protein: 16.9, carbs: 66, fat: 6.9 }, unitGrams: { colher: 10 } },
  { id: "farinha", name: "Farinha de trigo", aliases: ["farinha"], per100g: { kcal: 364, protein: 10, carbs: 76, fat: 1 }, unitGrams: { colher: 10 } },
  { id: "acucar", name: "Açúcar", aliases: ["açúcar", "acucar"], per100g: { kcal: 387, protein: 0, carbs: 100, fat: 0 }, unitGrams: { colher: 12 } },
  { id: "bacalhau", name: "Bacalhau demolhado", aliases: ["bacalhau"], per100g: { kcal: 82, protein: 18, carbs: 0, fat: 0.7 }, unitGrams: { posta: 200 } },
  { id: "salmao", name: "Salmão", aliases: ["salmão", "salmao"], per100g: { kcal: 208, protein: 20, carbs: 0, fat: 13 }, unitGrams: { posta: 150 } },
  { id: "pescada", name: "Pescada", aliases: ["pescada", "peixe branco"], per100g: { kcal: 73, protein: 17, carbs: 0, fat: 0.6 }, unitGrams: { posta: 150 } },
  { id: "atum", name: "Atum em lata (escorrido)", aliases: ["atum"], per100g: { kcal: 198, protein: 29, carbs: 0, fat: 8 }, unitGrams: { lata: 80 } },
  { id: "frango", name: "Frango (peito cru)", aliases: ["frango", "peito de frango"], per100g: { kcal: 120, protein: 22.5, carbs: 0, fat: 2.6 }, unitGrams: { unidade: 180 } },
  { id: "frango-grelhado", name: "Frango grelhado", aliases: ["frango grelhado"], per100g: { kcal: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { id: "carne-picada", name: "Carne picada de vaca", aliases: ["carne picada", "carne de vaca", "vaca"], per100g: { kcal: 215, protein: 19, carbs: 0, fat: 15 } },
  { id: "porco", name: "Lombo de porco", aliases: ["porco", "lombo"], per100g: { kcal: 143, protein: 21, carbs: 0, fat: 6 } },
  { id: "ovo", name: "Ovo", aliases: ["ovo", "ovos"], per100g: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 }, unitGrams: { unidade: 55 } },
  { id: "leite", name: "Leite meio-gordo", aliases: ["leite"], per100g: { kcal: 47, protein: 3.3, carbs: 4.8, fat: 1.6 }, unitGrams: { ml: 1.03 } },
  { id: "iogurte", name: "Iogurte natural", aliases: ["iogurte"], per100g: { kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3 }, unitGrams: { unidade: 125 } },
  { id: "queijo", name: "Queijo flamengo", aliases: ["queijo"], per100g: { kcal: 350, protein: 25, carbs: 1.3, fat: 27 }, unitGrams: { fatia: 20 } },
  { id: "manteiga", name: "Manteiga", aliases: ["manteiga"], per100g: { kcal: 717, protein: 0.9, carbs: 0.1, fat: 81 }, unitGrams: { colher: 14 } },
  { id: "natas", name: "Natas para culinária", aliases: ["natas"], per100g: { kcal: 195, protein: 2.5, carbs: 3.6, fat: 18 }, unitGrams: { ml: 1 } },
  { id: "azeite", name: "Azeite", aliases: ["azeite", "óleo"], per100g: { kcal: 884, protein: 0, carbs: 0, fat: 100 }, unitGrams: { colher: 13, ml: 0.91 } },
  { id: "grao", name: "Grão-de-bico cozido", aliases: ["grão-de-bico", "grão", "grao"], per100g: { kcal: 164, protein: 8.9, carbs: 27, fat: 2.6 }, unitGrams: { lata: 240 } },
  { id: "feijao", name: "Feijão cozido", aliases: ["feijão", "feijao"], per100g: { kcal: 127, protein: 8.7, carbs: 22.8, fat: 0.5 }, unitGrams: { lata: 250 } },
  { id: "lentilhas", name: "Lentilhas cozidas", aliases: ["lentilhas", "lentilha"], per100g: { kcal: 116, protein: 9, carbs: 20, fat: 0.4 } },
  { id: "cenoura", name: "Cenoura", aliases: ["cenoura", "cenouras"], per100g: { kcal: 41, protein: 0.9, carbs: 9.6, fat: 0.2 }, unitGrams: { unidade: 70 } },
  { id: "cebola", name: "Cebola", aliases: ["cebola", "cebolas"], per100g: { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 }, unitGrams: { unidade: 110 } },
  { id: "alho", name: "Alho", aliases: ["alho"], per100g: { kcal: 149, protein: 6.4, carbs: 33, fat: 0.5 }, unitGrams: { dente: 5, unidade: 5 } },
  { id: "tomate", name: "Tomate", aliases: ["tomate", "tomate-cereja", "tomates"], per100g: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 }, unitGrams: { unidade: 120 } },
  { id: "curgete", name: "Curgete", aliases: ["curgete", "courgette"], per100g: { kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3 }, unitGrams: { unidade: 250 } },
  { id: "pimento", name: "Pimento", aliases: ["pimento", "pimentos"], per100g: { kcal: 26, protein: 1, carbs: 6, fat: 0.3 }, unitGrams: { unidade: 150 } },
  { id: "brocolos", name: "Brócolos", aliases: ["brócolos", "brocolos"], per100g: { kcal: 34, protein: 2.8, carbs: 7, fat: 0.4 }, unitGrams: { unidade: 300 } },
  { id: "espinafres", name: "Espinafres", aliases: ["espinafres", "espinafre"], per100g: { kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4 } },
  { id: "alface", name: "Alface", aliases: ["alface"], per100g: { kcal: 15, protein: 1.4, carbs: 2.9, fat: 0.2 }, unitGrams: { unidade: 300 } },
  { id: "cogumelos", name: "Cogumelos", aliases: ["cogumelos", "cogumelo"], per100g: { kcal: 22, protein: 3.1, carbs: 3.3, fat: 0.3 } },
  { id: "banana", name: "Banana", aliases: ["banana", "bananas"], per100g: { kcal: 89, protein: 1.1, carbs: 23, fat: 0.3 }, unitGrams: { unidade: 120 } },
  { id: "maca", name: "Maçã", aliases: ["maçã", "maca", "maçãs"], per100g: { kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 }, unitGrams: { unidade: 150 } },
  { id: "laranja", name: "Laranja", aliases: ["laranja", "laranjas"], per100g: { kcal: 47, protein: 0.9, carbs: 12, fat: 0.1 }, unitGrams: { unidade: 180 } },
]

export const ingredientUnits = ["g", "kg", "ml", "l", "unidade", "lata", "posta", "dente", "colher", "fatia"]

const emptyNutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

function normalizeText(text) {
  return (text ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim()
}

function normalizeUnit(unit) {
  const value = normalizeText(unit)
  if (value === "colheres") return "colher"
  if (value === "unidades" || value === "un") return "unidade"
  return value.length > 3 && value.endsWith("s") ? value.slice(0, -1) : value
}

// Procura primeiro uma correspondência exata e depois o nome mais longo contido no ingrediente.
export function findFood(name) {
  const target = normalizeText(name)
  if (!target) return null
  const candidates = foods.flatMap((food) => [food.name, ...food.aliases].map((alias) => ({ food, alias: normalizeText(alias) })))
  const exact = candidates.find((candidate) => candidate.alias === target)
  if (exact) return exact.food
  const partial = candidates
    .filter((candidate) => target.includes(candidate.alias))
    .sort((a, b) => b.alias.length - a.alias.length)[0]
  return partial?.food ?? null
}

export function ingredientGrams(ingredient, food) {
  const quantity = Number(ingredient.quantity)
  if (!Number.isFinite(quantity) || quantity <= 0) return null
  const unit = normalizeUnit(ingredient.unit)
  if (unit === "g") return quantity
  if (unit === "kg") return quantity * 1000
  if (unit === "ml") return quantity * (food?.unitGrams?.ml ?? 1)
  if (unit === "l") return quantity * 1000 * (food?.unitGrams?.ml ?? 1)
  const unitGrams = food?.unitGrams?.[unit]
  return unitGrams ? quantity * unitGrams : null
}

export function nutritionForGrams(food, grams) {
  const factor = grams / 100
  return {
    kcal: food.per100g.kcal * factor,
    protein: food.per100g.protein * factor,
    carbs: food.per100g.carbs * factor,
    fat: food.per100g.fat * factor,
  }
}

export function sumNutrition(items) {
  return items.reduce((total, item) => ({
    kcal: total.kcal + (Number(item.kcal) || 0),
    protein: total.protein + (Number(item.protein) || 0),
    carbs: total.carbs + (Number(item.carbs) || 0),
    fat: total.fat + (Number(item.fat) || 0),
  }), emptyNutrition)
}

export function roundNutrition(nutrition) {
  return {
    kcal: Math.round(nutrition.kcal),
    protein: Math.round(nutrition.protein),
    carbs: Math.round(nutrition.carbs),
    fat: Math.round(nutrition.fat),
  }
}

export function scaleNutrition(nutrition, factor) {
  return { kcal: nutrition.kcal * factor, protein: nutrition.protein * factor, carbs: nutrition.carbs * factor, fat: nutrition.fat * factor }
}

// Calcula o valor nutricional de uma receita a partir dos ingredientes e do número de doses.
export function calculateRecipeNutrition(ingredients = [], servings = 1) {
  const doses = Math.max(1, Number(servings) || 1)
  const items = ingredients.map((ingredient) => {
    const food = findFood(ingredient.name)
    const grams = food ? ingredientGrams(ingredient, food) : null
    return {
      ...ingredient,
      food,
      grams,
      nutrition: food && grams !== null ? nutritionForGrams(food, grams) : null,
    }
  })
  const total = sumNutrition(items.filter((item) => item.nutrition).map((item) => item.nutrition))
  return {
    items,
    total,
    perServing: scaleNutrition(total, 1 / doses),
    servings: doses,
    missing: items.filter((item) => !item.nutrition),
  }
}

// Divide o objetivo calórico em 20 % proteína, 50 % hidratos e 30 % gordura.
export function macroGoals(calorieGoal) {
  return {
    protein: Math.round((calorieGoal * 0.2) / 4),
    carbs: Math.round((calorieGoal * 0.5) / 4),
    fat: Math.round((calorieGoal * 0.3) / 9),
  }
}

export function entriesForDate(entries, dateKey = toDateKey()) {
  return entries.filter((entry) => (entry.date ?? dateKey) === dateKey)
}

export function entryNutrition(entry) {
  return { kcal: Number(entry.calories) || 0, protein: Number(entry.protein) || 0, carbs: Number(entry.carbs) || 0, fat: Number(entry.fat) || 0 }
}
