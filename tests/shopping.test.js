import { describe, expect, it } from "vitest"
import { addToBasket, finishBasket, knownProducts, normalizeShopping } from "@/lib/shopping"

const item = (id, name, checked = false) => ({ id, name, detail: "1 unidade", price: "", checked })
const NOW = new Date(2026, 9, 10, 12, 0, 0)

describe("cestos de compras", () => {
  it("cria um cesto ao adicionar o primeiro produto", () => {
    const baskets = addToBasket([], [item("a", "Leite")], undefined, NOW)
    expect(baskets).toHaveLength(1)
    expect(baskets[0].items).toHaveLength(1)
  })

  it("comprar tudo faz o cesto desaparecer e guarda a compra", () => {
    const baskets = [{ id: "cesto-1", title: "Cesto de 10 out", items: [item("a", "Leite", true), item("b", "Pão", true)] }]
    const result = finishBasket(baskets, "cesto-1", NOW)
    expect(result.baskets).toHaveLength(0)
    expect(result.record.items).toHaveLength(2)
  })

  it("comprar só parte cria um cesto novo com o que faltou", () => {
    const baskets = [{ id: "cesto-1", title: "Cesto de 10 out", items: [item("a", "Leite", true), item("b", "Pão")] }]
    const result = finishBasket(baskets, "cesto-1", NOW)
    expect(result.baskets).toHaveLength(1)
    expect(result.baskets[0].id).not.toBe("cesto-1")
    expect(result.baskets[0].items.map((entry) => entry.name)).toEqual(["Pão"])
    expect(result.record.items.map((entry) => entry.name)).toEqual(["Leite"])
  })

  it("sem nada comprado não termina a compra", () => {
    expect(finishBasket([{ id: "cesto-1", title: "x", items: [item("a", "Leite")] }], "cesto-1", NOW)).toBeNull()
  })

  it("converte a lista antiga por categorias num cesto", () => {
    const old = [{ id: "frescos", title: "Frescos", items: [item("a", "Azeite")] }, { id: "higiene", title: "Higiene", items: [item("b", "Sabonete")] }]
    const result = normalizeShopping(old)
    expect(result).toHaveLength(1)
    expect(result[0].items).toHaveLength(2)
    expect(normalizeShopping(result)).toBe(result)
  })

  it("lista os produtos conhecidos sem repetir", () => {
    const baskets = [{ id: "cesto-1", title: "x", items: [item("a", "Leite")] }]
    const history = [{ id: "compra-1", title: "y", date: NOW.toISOString(), items: [item("b", "leite"), item("c", "Pão")] }]
    expect(knownProducts(baskets, history).map((product) => product.name)).toEqual(["Leite", "Pão"])
  })
})

describe("dados de exemplo antigos", () => {
  it("remove só os exemplos e mantém o que o utilizador criou", async () => {
    const { removeSampleMeals, removeSampleShopping, removeSampleHistory } = await import("@/lib/sample-data")
    const meals = [{ id: "meal-1", meal: "Bacalhau com batata" }, { id: "meal-1760000000000", meal: "Bacalhau com batata" }]
    expect(removeSampleMeals(meals)).toEqual([meals[1]])
    const baskets = [{ id: "cesto-1", title: "x", items: [{ id: "f1", name: "Azeite" }, { id: "new-1", name: "Leite" }] }, { id: "cesto-2", title: "y", items: [{ id: "h1", name: "Detergente" }] }]
    const cleaned = removeSampleShopping(baskets)
    expect(cleaned).toHaveLength(1)
    expect(cleaned[0].items.map((item) => item.name)).toEqual(["Leite"])
    expect(removeSampleHistory([{ weight: 70 }])).toEqual([{ weight: 70 }])
  })
})

import { mirrorAdditions } from "@/lib/shared-mirror"

describe("duplicar para os dados pessoais", () => {
  it("copia entradas novas e itens novos, sem tocar no resto", () => {
    const before = [{ id: "cesto-1", title: "A", items: [{ id: "i1" }] }]
    const after = [{ id: "cesto-1", title: "A", items: [{ id: "i1" }, { id: "i2" }] }, { id: "cesto-2", title: "B", items: [] }]
    const personal = [{ id: "cesto-1", title: "A", items: [{ id: "i1" }, { id: "meu" }] }]
    const result = mirrorAdditions(before, after, personal)
    expect(result[0].items.map((item) => item.id)).toEqual(["i1", "meu", "i2"])
    expect(result.map((basket) => basket.id)).toEqual(["cesto-1", "cesto-2"])
  })

  it("não duplica nem apaga quando se remove na organização", () => {
    const before = [{ id: "a" }, { id: "b" }]
    expect(mirrorAdditions(before, [{ id: "a" }], before)).toEqual(before)
  })
})
