// Junta os ingredientes das refeições ainda por preparar e devolve os que faltam na lista de compras.
export function ingredientsToBuy(meals, shopping, factor = 1) {
  const multiplier = Math.max(1, Number(factor) || 1)
  const grouped = meals
    .filter((meal) => meal.status !== "preparada")
    .flatMap((meal) => meal.ingredients ?? [])
    .reduce((items, ingredient) => {
      const key = ingredient.name.toLowerCase()
      const existing = items.find((item) => item.key === key && item.unit === ingredient.unit)
      if (existing) existing.quantity += ingredient.quantity * multiplier
      else items.push({ key, name: ingredient.name, quantity: ingredient.quantity * multiplier, unit: ingredient.unit })
      return items
    }, [])
  const alreadyListed = new Set(shopping.flatMap((category) => category.items.map((item) => item.name.toLowerCase())))
  const stamp = Date.now()
  return grouped
    .filter((ingredient) => !alreadyListed.has(ingredient.key))
    .map((ingredient) => ({ id: `generated-${stamp}-${ingredient.key}`, name: ingredient.name, detail: `${ingredient.quantity} ${ingredient.unit}`, price: "A calcular", checked: false }))
}

// Cada produto é do "Supermercado" ou de "Outros"; os dois podem estar no mesmo cesto.
export const shoppingCategories = [
  { id: "supermercado", label: "Supermercado" },
  { id: "outros", label: "Outros" },
]
export const categoryOf = (item) => (item.category === "outros" ? "outros" : "supermercado")

// Cestos: cada cesto é uma lista { id, title, items } do que se vai comprar de uma vez.
const isBasket = (basket) => String(basket.id).startsWith("cesto-")

function basketTitle(baskets, date = new Date()) {
  const base = `Cesto de ${date.toLocaleDateString("pt-PT", { day: "numeric", month: "short" }).replace(".", "")}`
  const taken = new Set(baskets.map((basket) => basket.title))
  if (!taken.has(base)) return base
  let number = 2
  while (taken.has(`${base} (${number})`)) number += 1
  return `${base} (${number})`
}

export function newBasket(baskets, items = [], date = new Date()) {
  return { id: `cesto-${date.getTime()}`, title: basketTitle(baskets, date), items }
}

// A lista antiga era dividida em categorias (Frescos, Despensa…); os itens passam todos para um cesto.
export function normalizeShopping(baskets) {
  if (baskets.every(isBasket)) return baskets
  const kept = baskets.filter(isBasket)
  const legacyItems = baskets.filter((basket) => !isBasket(basket)).flatMap((basket) => basket.items)
  return legacyItems.length > 0 ? [...kept, newBasket(kept, legacyItems)] : kept
}

// Acrescenta itens ao cesto indicado (ou ao primeiro); cria um cesto se ainda não houver nenhum.
export function addToBasket(baskets, items, basketId, date = new Date()) {
  if (baskets.length === 0) return [newBasket(baskets, items, date)]
  const targetId = baskets.some((basket) => basket.id === basketId) ? basketId : baskets[0].id
  return baskets.map((basket) => (basket.id === targetId ? { ...basket, items: [...basket.items, ...items] } : basket))
}

// Termina a compra de um cesto: o que foi comprado vai para o histórico e o resto passa para um cesto novo.
// Devolve null se nada estiver marcado como comprado.
export function finishBasket(baskets, basketId, date = new Date()) {
  const basket = baskets.find((entry) => entry.id === basketId)
  const bought = basket?.items.filter((item) => item.checked) ?? []
  if (!basket || bought.length === 0) return null
  const left = basket.items.filter((item) => !item.checked)
  const others = baskets.filter((entry) => entry.id !== basketId)
  const next = left.length > 0 ? newBasket(others, left, date) : null
  return {
    baskets: baskets.flatMap((entry) => (entry.id !== basketId ? [entry] : next ? [next] : [])),
    record: { id: `compra-${date.getTime()}`, title: basket.title, date: date.toISOString(), items: bought },
    leftCount: left.length,
  }
}

// Produtos já comprados ou adicionados, sem repetir nomes (os mais recentes primeiro).
export function knownProducts(baskets, history) {
  const all = [...baskets.flatMap((basket) => basket.items), ...[...history].reverse().flatMap((record) => [...record.items].reverse())]
  const seen = new Set()
  return all
    .filter((item) => {
      const key = item.name.trim().toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .map((item) => ({ name: item.name, detail: item.detail ?? "", price: item.price ?? "", category: categoryOf(item) }))
}
