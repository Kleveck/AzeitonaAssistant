import { useState } from "react"
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react"
import { DEFAULT_REPS, DEFAULT_SETS } from "@/lib/workouts"

const counter = "h-10 w-full min-w-0 rounded-xl border border-sand bg-cream-card px-1 text-center text-sm font-bold text-olive-deep outline-none focus:border-olive"

// Monta o treino fixo: escolhe exercícios da biblioteca e define séries e repetições de cada um.
export function WorkoutPlanEditor({ exercises, items, onChange }) {
  const [adding, setAdding] = useState(false)
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const available = exercises.filter((exercise) => !items.some((item) => item.exerciseId === exercise.id))

  const update = (index, field, value) => onChange(items.map((item, position) => (position === index ? { ...item, [field]: value } : item)))
  const remove = (index) => onChange(items.filter((_, position) => position !== index))
  const move = (index, delta) => {
    const target = index + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }
  const add = (exerciseId) => {
    onChange([...items, { exerciseId, sets: DEFAULT_SETS, reps: DEFAULT_REPS }])
    setAdding(false)
  }

  return (
    <div className="space-y-2.5">
      {items.length === 0 && <p className="rounded-2xl bg-cream p-3 text-sm text-olive-dark/75">Ainda sem exercícios. Adiciona os que queres neste treino.</p>}
      <ul className="space-y-2">
        {items.map((item, index) => {
          const exercise = byId.get(item.exerciseId)
          return (
            <li key={item.exerciseId} className="rounded-2xl bg-cream p-2.5">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-olive text-[11px] font-extrabold text-cream-soft">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-olive-deep">{exercise?.name ?? "Exercício apagado"}</span>
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Subir" className="grid size-8 place-items-center rounded-full text-olive-deep disabled:opacity-30"><ArrowUp className="size-4" /></button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Descer" className="grid size-8 place-items-center rounded-full text-olive-deep disabled:opacity-30"><ArrowDown className="size-4" /></button>
                <button type="button" onClick={() => remove(index)} aria-label={`Tirar ${exercise?.name ?? "exercício"}`} className="grid size-8 place-items-center rounded-full text-danger-text"><X className="size-4" /></button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 text-xs font-bold text-olive-dark/75">
                  <span className="shrink-0">Séries</span>
                  <input type="number" min="1" max="20" step="1" inputMode="numeric" value={item.sets} onChange={(event) => update(index, "sets", event.target.value)} className={counter} />
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-olive-dark/75">
                  <span className="shrink-0">Repetições</span>
                  <input type="number" min="1" max="100" step="1" inputMode="numeric" value={item.reps} onChange={(event) => update(index, "reps", event.target.value)} className={counter} />
                </label>
              </div>
            </li>
          )
        })}
      </ul>

      {exercises.length === 0 ? (
        <p className="rounded-2xl bg-cream p-3 text-xs text-olive-dark/75">Ainda não tens exercícios. Cria-os no separador Exercícios.</p>
      ) : adding ? (
        <div className="rounded-2xl border border-sand p-2">
          {available.length === 0 ? (
            <p className="p-2 text-xs text-olive-dark/75">Já adicionaste todos os exercícios da biblioteca.</p>
          ) : (
            <ul className="max-h-52 space-y-1 overflow-y-auto">
              {available.map((exercise) => (
                <li key={exercise.id}>
                  <button type="button" onClick={() => add(exercise.id)} className="flex min-h-11 w-full items-center gap-2 rounded-xl px-2 text-left hover:bg-cream">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-olive-deep">{exercise.name}</span>
                      <span className="block truncate text-xs text-olive-dark/75">{(exercise.groups ?? [exercise.group]).join(" · ")}</span>
                    </span>
                    <Plus className="size-4 shrink-0 text-olive" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => setAdding(false)} className="mt-1 px-2 text-xs font-bold text-olive-dark/75">Fechar</button>
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-sand text-[13px] font-bold text-olive-deep"><Plus className="size-4" />Adicionar exercício</button>
      )}
    </div>
  )
}
