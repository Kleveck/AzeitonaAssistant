import { useEffect, useMemo, useState } from "react"
import { Check, ChevronDown, Plus, Sparkles, Trash2 } from "lucide-react"
import { MascotImage } from "@/components/ui/mascot"
import { Card, CheckCircle, Chip, Field, PrimaryButton, SecondaryButton, Sheet, Tag, fieldClass } from "@/components/ui"
import { initialShopping } from "@/lib/data/azeitona-data"
import { useSharedStorage } from "@/lib/hooks/use-shared-storage"
import { addToBasket, categoryOf, finishBasket, knownProducts, newBasket, normalizeShopping, shoppingCategories } from "@/lib/shopping"
import { useIngredientLibrary } from "./shared"

const isFromPlan = (item) => String(item.id).startsWith("generated-")
const formatDate = (iso) => new Date(iso).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" })
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

function ItemRow({ item, last, onToggle, onRemove }) {
  return (
    <li className={`flex min-h-[56px] items-center gap-3 ${last ? "" : "border-b border-sand"}`}>
      <CheckCircle done={item.checked} label={`${item.checked ? "Desmarcar" : "Marcar"} ${item.name}`} onClick={() => onToggle(item.id)} />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${item.checked ? "text-olive-dark/60 line-through" : "text-olive-deep"}`}>{item.name}</p>
        {item.detail && <p className="truncate text-xs text-olive-dark/75">{item.detail}</p>}
      </div>
      {isFromPlan(item)
        ? <Tag tone="warm">Plano</Tag>
        : item.price && item.price !== "A calcular" && <span className={`shrink-0 text-xs font-bold ${item.checked ? "text-olive-dark/60" : "text-olive-dark"}`}>{item.price}</span>}
      <button type="button" onClick={() => onRemove(item.id)} aria-label={`Remover ${item.name}`} className="grid size-9 shrink-0 place-items-center rounded-full text-olive-dark/60"><Trash2 className="size-4" /></button>
    </li>
  )
}

// Os produtos do cesto, separados em Supermercado e Outros quando há dos dois.
function ItemList({ items, onToggle, onRemove }) {
  const groups = shoppingCategories.map((category) => ({ ...category, items: items.filter((item) => categoryOf(item) === category.id) })).filter((group) => group.items.length > 0)
  return (
    <div>
      {groups.map((group) => (
        <div key={group.id}>
          {groups.length > 1 && <p className="pt-2.5 text-[11px] font-extrabold uppercase tracking-wide text-olive-dark/65">{group.label}</p>}
          <ul>{group.items.map((item, index) => <ItemRow key={item.id} item={item} last={index === group.items.length - 1} onToggle={onToggle} onRemove={onRemove} />)}</ul>
        </div>
      ))}
    </div>
  )
}

// Janela para juntar um produto novo ou escolher um já comprado/adicionado antes.
function AddProductSheet({ baskets, products, onAdd, onClose }) {
  const [name, setName] = useState("")
  const [detail, setDetail] = useState("")
  const [query, setQuery] = useState("")
  const [basketId, setBasketId] = useState(baskets[0]?.id ?? "")
  const [justAdded, setJustAdded] = useState([])
  const [category, setCategory] = useState("supermercado")
  const target = baskets.find((basket) => basket.id === basketId)
  const inTarget = new Set((target?.items ?? []).map((item) => item.name.trim().toLowerCase()))
  const visible = products.filter((product) => product.name.toLowerCase().includes(query.trim().toLowerCase()))

  const add = (product) => {
    const key = product.name.trim().toLowerCase()
    if (inTarget.has(key) || justAdded.includes(key)) return
    onAdd({ id: `new-${Date.now()}-${key}`, name: product.name.trim(), detail: product.detail || "1 unidade", price: product.price ?? "", category: product.category ?? category, checked: false }, basketId)
    setJustAdded((list) => [...list, key])
  }

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    add({ name, detail: detail.trim(), price: "", category })
    setName("")
    setDetail("")
  }

  return (
    <Sheet title="Adicionar produto" onClose={onClose}>
      <div className="space-y-4">
        {baskets.length > 1 && (
          <Field label="Cesto" htmlFor="add-basket">
            <select id="add-basket" value={basketId} onChange={(event) => { setBasketId(event.target.value); setJustAdded([]) }} className={fieldClass}>
              {baskets.map((basket) => <option key={basket.id} value={basket.id}>{basket.title}</option>)}
            </select>
          </Field>
        )}
        <form onSubmit={submit} className="space-y-2.5">
          <Field label="Produto novo" htmlFor="add-name"><input id="add-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Leite" className={fieldClass} /></Field>
          <div role="group" aria-label="Categoria" className="flex gap-2">
            {shoppingCategories.map((option) => <Chip key={option.id} selected={category === option.id} onClick={() => setCategory(option.id)} className="flex-1">{option.label}</Chip>)}
          </div>
          <Field label="Quantidade (opcional)" htmlFor="add-detail"><input id="add-detail" value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="Ex.: 2 l" className={fieldClass} /></Field>
          <PrimaryButton type="submit" disabled={!name.trim()} className="w-full">Adicionar ao cesto</PrimaryButton>
        </form>

        <section className="space-y-2">
          <h3 className="font-display text-lg font-bold text-olive-deep">Já comprados ou adicionados</h3>
          {products.length === 0 ? (
            <p className="rounded-2xl border border-sand p-3 text-sm text-olive-dark/75">Os produtos que adicionares ou comprares aparecem aqui.</p>
          ) : (
            <>
              <label htmlFor="add-search" className="sr-only">Procurar produto</label>
              <input id="add-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Procurar…" className={fieldClass} />
              <ul className="max-h-60 overflow-y-auto">
                {visible.map((product) => {
                  const key = product.name.trim().toLowerCase()
                  const done = inTarget.has(key) || justAdded.includes(key)
                  return (
                    <li key={key} className="border-b border-sand last:border-0">
                      <button type="button" onClick={() => add(product)} disabled={done} className="flex min-h-[48px] w-full items-center gap-3 text-left disabled:opacity-60">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-olive-deep">{product.name}</span>
                          <span className="block truncate text-xs text-olive-dark/75">{shoppingCategories.find((option) => option.id === product.category)?.label}{product.detail ? ` · ${product.detail}` : ""}</span>
                        </span>
                        {done ? <Check className="size-5 text-active" aria-label="Já no cesto" /> : <Plus className="size-5 text-olive" />}
                      </button>
                    </li>
                  )
                })}
                {visible.length === 0 && <li className="py-3 text-sm text-olive-dark/75">Nenhum produto encontrado.</li>}
              </ul>
            </>
          )}
        </section>
      </div>
    </Sheet>
  )
}

// Cestos de compras já terminadas.
function History({ history }) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(null)
  if (history.length === 0) return null
  const records = [...history].reverse()

  return (
    <section className="space-y-2">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex min-h-9 w-full items-center justify-between">
        <h2 className="font-display text-lg font-bold text-olive-deep">Compras anteriores</h2>
        <span className="flex items-center gap-1.5 text-xs font-bold text-olive-dark/75">{history.length}<ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} /></span>
      </button>
      {open && (
        <Card className="px-3.5">
          <ul>
            {records.map((record, index) => (
              <li key={record.id} className={index < records.length - 1 ? "border-b border-sand" : ""}>
                <button type="button" onClick={() => setExpanded(expanded === record.id ? null : record.id)} aria-expanded={expanded === record.id} className="flex min-h-[56px] w-full items-center gap-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-olive-deep">{record.title}</span>
                    <span className="block text-xs text-olive-dark/75">{formatDate(record.date)} · {count(record.items.length, "produto", "produtos")}</span>
                  </span>
                  <ChevronDown className={`size-4 shrink-0 text-olive-dark/60 transition-transform ${expanded === record.id ? "rotate-180" : ""}`} />
                </button>
                {expanded === record.id && (
                  <ul className="pb-3 pl-1 text-sm text-olive-deep">
                    {record.items.map((item) => <li key={item.id} className="flex justify-between gap-3 py-0.5"><span className="truncate">{item.name}</span><span className="shrink-0 text-xs text-olive-dark/75">{item.detail}</span></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  )
}

function FinishSheet({ basket, onConfirm, onClose }) {
  const bought = basket.items.filter((item) => item.checked).length
  const left = basket.items.length - bought
  return (
    <Sheet title="Terminar compra?" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-olive-dark">
          {count(bought, "produto comprado sai", "produtos comprados saem")} de «{basket.title}» e fica nas compras anteriores.{" "}
          {left > 0 ? `${count(left, "produto que ficou", "produtos que ficaram")} por comprar passa${left === 1 ? "" : "m"} para um cesto novo.` : "Como compraste tudo, o cesto desaparece."}
        </p>
        <div className="flex gap-2">
          <SecondaryButton onClick={onClose} className="flex-1">Cancelar</SecondaryButton>
          <PrimaryButton onClick={onConfirm} className="flex-1">Terminar compra</PrimaryButton>
        </div>
      </div>
    </Sheet>
  )
}

export function ComprasSection() {
  const [baskets, setBaskets] = useSharedStorage("shopping", initialShopping, "shopping")
  const [history, setHistory] = useSharedStorage("shopping-history", [], "shopping")
  const [closed, setClosed] = useState({})
  const [sheet, setSheet] = useState(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const normalized = normalizeShopping(baskets)
    if (normalized !== baskets) setBaskets(normalized)
  }, [baskets, setBaskets])

  const items = baskets.flatMap((basket) => basket.items)
  const pending = items.filter((item) => !item.checked).length
  const inCart = items.length - pending
  const fromPlan = items.filter((item) => isFromPlan(item) && !item.checked).length
  const { library, save: saveIngredient } = useIngredientLibrary()
  const products = useMemo(() => {
    const known = knownProducts(baskets, history)
    const seen = new Set(known.map((product) => product.name.trim().toLowerCase()))
    const extra = library.filter((name) => !seen.has(name.trim().toLowerCase())).map((name) => ({ name, detail: "", price: "", category: "supermercado" }))
    return [...known, ...extra]
  }, [baskets, history, library])
  const finishing = sheet?.type === "finish" ? baskets.find((basket) => basket.id === sheet.id) : null

  const updateItems = (basketId, change) => setBaskets((list) => list.map((basket) => (basket.id === basketId ? { ...basket, items: change(basket.items) } : basket)))
  const toggleItem = (basketId, itemId) => updateItems(basketId, (list) => list.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item)))
  const removeItem = (basketId, itemId) => updateItems(basketId, (list) => list.filter((item) => item.id !== itemId))
  const addItem = (item, basketId) => {
    saveIngredient([item.name])
    setBaskets((list) => addToBasket(list, [item], basketId))
  }
  const createBasket = () => setBaskets((list) => [...list, newBasket(list)])
  const deleteBasket = (basketId) => setBaskets((list) => list.filter((basket) => basket.id !== basketId))

  const confirmFinish = () => {
    const result = finishBasket(baskets, finishing.id)
    if (!result) return
    setBaskets(result.baskets)
    setHistory((list) => [...list, result.record])
    setMessage(result.leftCount > 0 ? `Compra terminada. ${count(result.leftCount, "produto passou", "produtos passaram")} para um cesto novo.` : "Compra terminada. Tudo comprado!")
    setSheet(null)
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 space-y-3 px-5 pb-4 pt-3.5">
        <div className="flex items-center gap-3">
          <MascotImage pose="compras" alt="Azeitona com o cesto das compras" className="h-[98px] w-[76px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold text-olive-deep">{pending === 0 ? "Nada por comprar" : `${pending} por comprar`}</p>
            <p className="text-[13px] text-olive-dark/75">{inCart} já no cesto{fromPlan > 0 ? ` · ${fromPlan} ${fromPlan === 1 ? "vindo" : "vindos"} do plano` : ""}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-beige">
              <div className="h-full rounded-full bg-olive transition-all duration-700" style={{ width: `${items.length ? (inCart / items.length) * 100 : 0}%` }} />
            </div>
          </div>
        </div>

        {message && <p role="status" className="rounded-2xl bg-green-block px-3 py-2.5 text-[13px] font-semibold text-green-text">{message}</p>}

        {fromPlan > 0 && (
          <div className="flex items-center gap-2.5 rounded-2xl bg-green-block px-3 py-2.5 text-[13px] font-semibold text-green-text">
            <Sparkles className="size-[18px] shrink-0" />
            <span>Juntei {fromPlan} {fromPlan === 1 ? "ingrediente" : "ingredientes"} das refeições planeadas.</span>
          </div>
        )}

        {baskets.length === 0 && <p className="rounded-[22px] border border-sand bg-cream-card p-4 text-sm text-olive-dark/75">Ainda não tens nenhum cesto. Adiciona um produto para começar.</p>}

        {baskets.map((basket) => {
          const open = !closed[basket.id]
          const basketPending = basket.items.filter((item) => !item.checked).length
          const bought = basket.items.length - basketPending
          return (
            <section key={basket.id} className="space-y-2">
              <button type="button" onClick={() => setClosed((current) => ({ ...current, [basket.id]: open }))} aria-expanded={open} className="flex min-h-9 w-full items-center justify-between">
                <h2 className="font-display text-lg font-bold text-olive-deep">{basket.title}</h2>
                <span className="flex items-center gap-1.5 text-xs font-bold text-olive-dark/75">
                  {basketPending > 0 ? `${basketPending} por comprar` : basket.items.length > 0 ? "Completo" : "Vazio"}
                  <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
                </span>
              </button>
              {open && (
                <>
                  {basket.items.length > 0 && <Card className="px-3.5"><ItemList items={basket.items} onToggle={(itemId) => toggleItem(basket.id, itemId)} onRemove={(itemId) => removeItem(basket.id, itemId)} /></Card>}
                  <div className="flex gap-2">
                    <PrimaryButton onClick={() => setSheet({ type: "finish", id: basket.id })} disabled={bought === 0} className="flex-1">Terminar compra</PrimaryButton>
                    {basket.items.length === 0 && <SecondaryButton onClick={() => deleteBasket(basket.id)} className="flex items-center gap-1.5"><Trash2 className="size-4" />Apagar</SecondaryButton>}
                  </div>
                </>
              )}
            </section>
          )
        })}

        <SecondaryButton onClick={createBasket} className="flex w-full items-center justify-center gap-1.5"><Plus className="size-4" />Novo cesto</SecondaryButton>

        <History history={history} />
      </div>

      <div className="sticky bottom-0 bg-cream px-5 pb-3 pt-2">
        <PrimaryButton onClick={() => { setMessage(""); setSheet({ type: "add" }) }} className="flex w-full items-center justify-center gap-1.5"><Plus className="size-5" strokeWidth={2.6} />Adicionar produto</PrimaryButton>
      </div>

      {sheet?.type === "add" && <AddProductSheet baskets={baskets} products={products} onAdd={addItem} onClose={() => setSheet(null)} />}
      {finishing && <FinishSheet basket={finishing} onConfirm={confirmFinish} onClose={() => setSheet(null)} />}
    </div>
  )
}
