const idOf = (entry) => entry?.id

// Quando se acrescenta algo a dados partilhados com uma organização, devolve a cópia pessoal
// com o que é novo (entradas ou itens dentro de cestos). Não remove nem altera o que já existe.
export function mirrorAdditions(before, after, personal) {
  if (!Array.isArray(before) || !Array.isArray(after) || !Array.isArray(personal)) return personal
  const beforeById = new Map(before.map((entry) => [idOf(entry), entry]))
  let result = personal

  after.forEach((entry) => {
    if (entry?.id === undefined) return
    const previous = beforeById.get(entry.id)
    const inPersonal = result.find((candidate) => idOf(candidate) === entry.id)

    if (!previous) {
      // Entrada nova (refeição, cesto, compra terminada…).
      if (!inPersonal) result = [...result, entry]
      return
    }
    if (!Array.isArray(entry.items) || !Array.isArray(previous.items)) return
    const known = new Set(previous.items.map(idOf))
    const added = entry.items.filter((item) => !known.has(idOf(item)))
    if (added.length === 0) return
    if (!inPersonal) {
      result = [...result, { ...entry, items: added }]
      return
    }
    const have = new Set((inPersonal.items ?? []).map(idOf))
    const fresh = added.filter((item) => !have.has(idOf(item)))
    if (fresh.length === 0) return
    result = result.map((candidate) => (candidate === inPersonal ? { ...candidate, items: [...(candidate.items ?? []), ...fresh] } : candidate))
  })
  return result
}
