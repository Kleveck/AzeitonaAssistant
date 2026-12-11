import { Check } from "lucide-react"

// Escolhe exercícios da biblioteca (vários). A ordem de seleção é a ordem do treino.
export function ExercisePicker({ exercises, selectedIds, onChange, emptyMessage = "Ainda não tens exercícios. Cria-os no separador Exercícios." }) {
  if (exercises.length === 0) {
    return <p className="rounded-2xl bg-cream p-3 text-sm text-olive-dark/75">{emptyMessage}</p>
  }
  const toggle = (id) => onChange(selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id])
  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto">
      {exercises.map((exercise) => {
        const position = selectedIds.indexOf(exercise.id)
        const selected = position >= 0
        return (
          <li key={exercise.id}>
            <button
              type="button"
              onClick={() => toggle(exercise.id)}
              aria-pressed={selected}
              className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-3 text-left ${selected ? "border-olive bg-green-block" : "border-sand bg-cream"}`}
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${selected ? "bg-olive text-cream-soft" : "border-2 border-sand"}`}>
                {selected ? position + 1 : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-olive-deep">{exercise.name}</span>
                <span className="block truncate text-xs text-olive-dark/75">{(exercise.groups ?? [exercise.group]).join(" · ")}</span>
              </span>
              {selected && <Check className="size-4 shrink-0 text-olive" strokeWidth={3} />}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
